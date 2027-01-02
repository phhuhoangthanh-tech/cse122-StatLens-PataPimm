/**
 * StatLens Lecturer Content I/O (js/modules/lecturer-content-io.js)
 * - Kho lưu file PDF cục bộ trên trình duyệt bằng IndexedDB (`idb://<fileId>`) giúp Giảng viên
 *   chọn file PDF trực tiếp từ máy tính mà không phải sửa code hay chạm giới hạn 5MB của LocalStorage.
 * - Bộ phân tích nhập đề thi / bài tập hàng loạt từ file CSV, JSON hoặc văn bản TXT dán từ Word.
 * - Bộ xuất / nhập gói giáo trình & đề thi (`statlens-course-package-v1`) để bàn giao không cần sửa code.
 */

export const IDB_PREFIX = 'idb://';
export const MAX_LOCAL_PDF_BYTES = 15 * 1024 * 1024; // 15 MB mỗi file PDF
export const COURSE_PACKAGE_SCHEMA = 'statlens-course-package-v1';

const IDB_NAME = 'statlens_files_v1';
const IDB_STORE = 'files';

export function isIdbUrl(url) {
  return /^idb:\/\/[a-zA-Z0-9._-]+$/.test(String(url || '').trim());
}

export function extractIdbFileId(url) {
  const s = String(url || '').trim();
  return isIdbUrl(s) ? s.slice(IDB_PREFIX.length) : '';
}

export function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function openFileDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB để lưu file PDF cục bộ.'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Không mở được kho lưu file trình duyệt.'));
  });
}

/**
 * Lưu file PDF tải từ máy tính vào IndexedDB và trả về đường dẫn `idb://<id>`.
 */
export async function saveLocalPdfFile(file) {
  if (!file) throw new Error('Chưa chọn file PDF.');
  const name = String(file.name || 'tai-lieu.pdf').trim();
  const isPdfType = file.type === 'application/pdf' || /\.pdf$/i.test(name);
  if (!isPdfType) {
    throw new Error('Chỉ hỗ trợ file định dạng .pdf.');
  }
  if (file.size > MAX_LOCAL_PDF_BYTES) {
    throw new Error(`File PDF vượt quá giới hạn ${formatFileSize(MAX_LOCAL_PDF_BYTES)}.`);
  }
  const db = await openFileDb();
  const id = `pdf-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const record = {
    id,
    name,
    type: 'application/pdf',
    size: file.size,
    blob: file,
    savedAt: new Date().toISOString()
  };
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Không lưu được file PDF vào trình duyệt.'));
  });
  db.close();
  return {
    id,
    url: `${IDB_PREFIX}${id}`,
    name,
    size: file.size
  };
}

export async function getLocalPdfFile(urlOrId) {
  const id = isIdbUrl(urlOrId) ? extractIdbFileId(urlOrId) : String(urlOrId || '').trim();
  if (!id) return null;
  const db = await openFileDb();
  const record = await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('Không đọc được file PDF từ trình duyệt.'));
  });
  db.close();
  return record;
}

export async function deleteLocalPdfFile(urlOrId) {
  const id = isIdbUrl(urlOrId) ? extractIdbFileId(urlOrId) : String(urlOrId || '').trim();
  if (!id) return false;
  try {
    const db = await openFileDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return true;
  } catch {
    return false;
  }
}

export async function resolveIdbBlobUrl(rawUrl) {
  const rec = await getLocalPdfFile(rawUrl);
  if (!rec || !rec.blob) return null;
  return {
    objectUrl: URL.createObjectURL(rec.blob),
    name: rec.name || 'tai-lieu.pdf',
    size: rec.size || rec.blob.size || 0
  };
}

/* ==========================================================================
 * BỘ PHÂN TÍCH NHẬP ĐỀ THI / BÀI TẬP HÀNG LOẠT (CSV / JSON / TXT)
 * ========================================================================== */

function parseCorrectIndex(raw) {
  const s = String(raw ?? '').trim().toUpperCase();
  if (s === 'A' || s === '0') return 0;
  if (s === 'B' || s === '1') return 1;
  if (s === 'C' || s === '2') return 2;
  if (s === 'D' || s === '3') return 3;
  return -1;
}

function parseChapterId(raw, fallbackChapter = 1) {
  const s = String(raw ?? '').trim();
  if (!s) return Math.max(1, Math.min(8, Number(fallbackChapter) || 1));
  const m = s.match(/(\d+)/);
  const n = m ? Number(m[1]) : Number(s);
  if (Number.isInteger(n) && n >= 1 && n <= 8) return n;
  return null;
}

/**
 * Tách dòng CSV chuẩn RFC-4180 (hỗ trợ dấu phẩy trong ngoặc kép và UTF-8 BOM).
 */
export function parseCsvRows(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function normalizeQuizItem(raw, { defaultChapterId = 1, rowLabel = '' } = {}) {
  const prefix = rowLabel ? `${rowLabel}: ` : '';
  const chapterId = parseChapterId(raw.chapterId ?? raw.chapter ?? raw.chuong, defaultChapterId);
  if (!chapterId) {
    return { error: `${prefix}Số chương không hợp lệ (chỉ nhận từ 1 đến 8).` };
  }
  const question = String(raw.question ?? raw.cauHoi ?? '').trim();
  if (!question) {
    return { error: `${prefix}Thiếu nội dung câu hỏi.` };
  }
  const opts = Array.isArray(raw.options)
    ? raw.options.map((o) => String(o ?? '').trim())
    : [raw.a, raw.b, raw.c, raw.d].map((o) => String(o ?? '').trim());
  if (opts.length !== 4 || opts.some((o) => !o)) {
    return { error: `${prefix}Cần đủ 4 đáp án A, B, C, D không để trống.` };
  }
  const correctIndex = parseCorrectIndex(raw.correctIndex ?? raw.correct ?? raw.dapAn);
  if (correctIndex < 0 || correctIndex > 3) {
    return { error: `${prefix}Đáp án đúng phải là A, B, C, D (hoặc 0–3).` };
  }
  const explanation = String(raw.explanation ?? raw.giaiThich ?? '').trim() || 'Xem lại định nghĩa và công thức trong chương tương ứng.';
  const misconceptionId = String(raw.misconceptionId ?? raw.ngoNhan ?? '').trim();
  const errorType = String(raw.errorType ?? '').trim() || 'Sai suy luận';

  return {
    item: {
      chapterId,
      question,
      options: opts,
      correctIndex,
      explanation,
      misconceptionId,
      errorType
    }
  };
}

function parseTxtQuizzes(text, defaultChapterId) {
  const normalized = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return { ok: false, format: 'txt', items: [], errors: ['Nội dung trống.'] };

  // Tách từng khối bắt đầu bằng "Câu <số>" hoặc phân tách bởi dòng trống
  const blocks = normalized
    .split(/\n(?=(?:C[âa]u|Question|Q)\s*\d*\s*(?:\([^)]*\))?\s*[:.])/i)
    .flatMap((chunk) => {
      if (/(?:^|\n)\s*A[.)]\s+/i.test(chunk)) return [chunk.trim()];
      return chunk.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    })
    .filter(Boolean);

  const items = [];
  const errors = [];

  blocks.forEach((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;

    let chId = defaultChapterId;
    const firstLine = lines[0];
    const chapMatch = firstLine.match(/(?:Ch[uư][oơ]ng|CH)\s*0?([1-8])/i);
    if (chapMatch) chId = Number(chapMatch[1]);

    const questionLines = [];
    const optMap = {};
    let correctRaw = '';
    let explanation = '';

    for (const line of lines) {
      const optMatch = line.match(/^([ABCD])\s*[.):\-]\s*(.+)$/i);
      const ansMatch = line.match(/^(?:Đáp\s*án|Dap\s*an|Answer|Key)\s*[:\-]\s*([ABCD0-3])/i);
      const expMatch = line.match(/^(?:Giải\s*thích|Giai\s*thich|Explanation)\s*[:\-]\s*(.+)$/i);
      if (ansMatch) {
        correctRaw = ansMatch[1];
      } else if (expMatch) {
        explanation = expMatch[1].trim();
      } else if (optMatch && !optMap[optMatch[1].toUpperCase()]) {
        optMap[optMatch[1].toUpperCase()] = optMatch[2].trim();
      } else if (Object.keys(optMap).length === 0) {
        const cleaned = line.replace(/^(?:C[âa]u|Question|Q)\s*\d*\s*(?:\([^)]*\))?\s*[:.\-]\s*/i, '').trim();
        if (cleaned) questionLines.push(cleaned);
      }
    }

    const res = normalizeQuizItem(
      {
        chapterId: chId,
        question: questionLines.join(' '),
        a: optMap.A || '',
        b: optMap.B || '',
        c: optMap.C || '',
        d: optMap.D || '',
        correct: correctRaw,
        explanation
      },
      { defaultChapterId, rowLabel: `Câu #${idx + 1}` }
    );
    if (res.error) errors.push(res.error);
    else items.push(res.item);
  });

  return { ok: items.length > 0 && errors.length === 0, format: 'txt', items, errors };
}

/**
 * Tự động nhận diện và phân tích đề thi từ JSON, CSV hoặc TXT.
 */
export function parseQuizImportText(rawText, { defaultChapterId = 1, fileName = '' } = {}) {
  const text = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!text) {
    return { ok: false, format: 'unknown', items: [], errors: ['Nội dung nhập đang trống.'] };
  }

  const lowerName = String(fileName || '').toLowerCase();
  const looksJson = lowerName.endsWith('.json') || text.startsWith('[') || text.startsWith('{');

  if (looksJson) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.quizzes) ? parsed.quizzes : null);
      if (!arr) {
        return { ok: false, format: 'json', items: [], errors: ['File JSON cần là mảng câu hỏi [...] hoặc đối tượng chứa trường "quizzes".'] };
      }
      const items = [];
      const errors = [];
      arr.forEach((raw, idx) => {
        const res = normalizeQuizItem(raw || {}, { defaultChapterId, rowLabel: `Mục #${idx + 1}` });
        if (res.error) errors.push(res.error);
        else items.push(res.item);
      });
      return { ok: items.length > 0 && errors.length === 0, format: 'json', items, errors };
    } catch {
      return { ok: false, format: 'json', items: [], errors: ['File JSON sai cú pháp, không thể đọc được.'] };
    }
  }

  const looksTxt = lowerName.endsWith('.txt') || (/(?:^|\n)\s*A[.)]\s+/i.test(text) && /(?:Đáp\s*án|Dap\s*an|Answer)/i.test(text));
  if (looksTxt) {
    return parseTxtQuizzes(text, defaultChapterId);
  }

  // Mặc định phân tích dạng CSV
  const rows = parseCsvRows(text);
  if (!rows.length) {
    return { ok: false, format: 'csv', items: [], errors: ['Không tìm thấy dòng dữ liệu hợp lệ trong file CSV.'] };
  }

  const first = rows[0].map((c) => c.toLowerCase());
  const hasHeader = first.some((c) => /chapter|chuong|question|cau.?hoi|dap.?an|correct/.test(c));
  const dataRows = hasHeader ? rows.slice(1) : rows;
  if (!dataRows.length) {
    return { ok: false, format: 'csv', items: [], errors: ['File CSV mới chỉ có dòng tiêu đề, chưa có câu hỏi nào.'] };
  }

  const items = [];
  const errors = [];
  dataRows.forEach((cols, i) => {
    const lineNo = hasHeader ? i + 2 : i + 1;
    const res = normalizeQuizItem(
      {
        chapterId: cols[0],
        question: cols[1],
        a: cols[2],
        b: cols[3],
        c: cols[4],
        d: cols[5],
        correct: cols[6],
        explanation: cols[7] || '',
        misconceptionId: cols[8] || ''
      },
      { defaultChapterId, rowLabel: `Dòng ${lineNo}` }
    );
    if (res.error) errors.push(res.error);
    else items.push(res.item);
  });

  return { ok: items.length > 0 && errors.length === 0, format: 'csv', items, errors };
}

export function buildSampleQuizCsv() {
  return [
    'chapterId,question,A,B,C,D,correct,explanation,misconceptionId',
    '1,"Khi biết B đã xảy ra (P(B)>0), xác suất có điều kiện P(A|B) bằng?",P(A∩B)/P(B),P(A∩B)/P(A),P(A)·P(B),P(A)+P(B),A,"Không gian mẫu thu hẹp về B nên mẫu số là P(B).",cond-swap',
    '3,"Với X ~ B(10, 0.4), kỳ vọng E(X) bằng bao nhiêu?",4,2.4,6,10,A,"Phân phối nhị thức có E(X) = n·p = 10 × 0.4 = 4.",'
  ].join('\r\n');
}

export function buildSampleQuizTxt() {
  return [
    'Câu 1 (Chương 1): Khi biết B đã xảy ra (P(B) > 0), xác suất có điều kiện P(A|B) bằng?',
    'A. P(A ∩ B) / P(B)',
    'B. P(A ∩ B) / P(A)',
    'C. P(A) · P(B)',
    'D. P(A) + P(B)',
    'Đáp án: A',
    'Giải thích: Không gian mẫu thu hẹp về B nên mẫu số là P(B).',
    '',
    'Câu 2 (Chương 6): Khi chưa biết độ lệch chuẩn tổng thể σ và cỡ mẫu nhỏ (n = 15), nên dùng phân phối nào?',
    'A. Phân phối Chuẩn tắc Z',
    'B. Phân phối Student t với df = 14',
    'C. Phân phối Poisson',
    'D. Phân phối Nhị thức',
    'Đáp án: B',
    'Giải thích: Chưa biết σ phải dùng độ lệch chuẩn mẫu s và phân phối Student t với df = n - 1 = 14.'
  ].join('\n');
}

/* ==========================================================================
 * XUẤT / NHẬP GÓI GIÁO TRÌNH & ĐỀ THI ĐỂ BÀN GIAO KHÔNG CẦN SỬA CODE
 * ========================================================================== */

export function buildCoursePackageObject(db, actorName = 'Giảng viên') {
  const chapters = (db?.chapters || []).map((ch) => ({
    id: ch.id,
    code: ch.code,
    title: ch.title,
    shortTitle: ch.shortTitle || '',
    theory: ch.theory || '',
    example: ch.example || '',
    openAt: ch.openAt || '',
    dueAt: ch.dueAt || '',
    materials: Array.isArray(ch.materials) ? ch.materials.map((m) => ({ ...m })) : []
  }));
  const quizzes = Array.isArray(db?.quizzes) ? db.quizzes.map((q) => ({ ...q })) : [];
  const localPdfCount = chapters.reduce(
    (sum, ch) => sum + ch.materials.filter((m) => isIdbUrl(m.url)).length,
    0
  );
  return {
    schema: COURSE_PACKAGE_SCHEMA,
    exportedAt: new Date().toISOString(),
    exportedBy: String(actorName || 'Giảng viên'),
    summary: {
      chapterCount: chapters.length,
      materialCount: chapters.reduce((s, c) => s + c.materials.length, 0),
      quizCount: quizzes.length,
      localPdfCount
    },
    chapters,
    quizzes
  };
}

export function parseCoursePackageJson(rawText) {
  let data;
  try {
    data = JSON.parse(String(rawText || '').replace(/^\uFEFF/, ''));
  } catch {
    return { ok: false, error: 'File JSON không đúng định dạng.' };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, error: 'Cấu trúc gói học liệu không hợp lệ.' };
  }
  if (data.schema !== COURSE_PACKAGE_SCHEMA) {
    return { ok: false, error: `Gói không đúng định dạng chuẩn ${COURSE_PACKAGE_SCHEMA}.` };
  }
  if (!Array.isArray(data.chapters) || !Array.isArray(data.quizzes)) {
    return { ok: false, error: 'Gói học liệu thiếu danh sách chapters hoặc quizzes.' };
  }
  return {
    ok: true,
    pkg: {
      schema: data.schema,
      exportedAt: data.exportedAt || '',
      exportedBy: data.exportedBy || '',
      chapters: data.chapters,
      quizzes: data.quizzes
    }
  };
}
