/**
 * Bài 1.2: sau khi chốt sai, hỏi cách làm rồi gợi ý từng nấc để người học tự sửa.
 * Toán, đáp án và điểm do bộ chấm giữ; phần này không ghi lượt làm, không ghi Error DNA.
 * Dịch vụ AI chỉ được chọn một trong các mã lỗi đã khai báo, và mã đó vẫn phải qua `decide`.
 */
import { escapeHtml as esc } from '../../main.js';
import { parseNumericAnswer } from '../visual-lens/core.js';
import { withinTolerance } from './grade.js';
import { evaluate } from '../student/tutor-verify.js';
import { buildSafeRemotePayload } from '../student/tutor-remote.js';
import { hasPrivateData } from '../curriculum/ask-reason.js';

/** Tên hai nhóm của từng mẫu có đủ N, a, b, ab. Mẫu ngoài bảng này giữ phản hồi cũ. */
const GROUPS = {
  '1.2-S1-a': ['học tiếng Anh', 'học tiếng Nhật'], '1.2-S3-a': ['bộ 1 báo', 'bộ 2 báo'], '1.2-S3-b': ['đã mua', 'đăng ký tin'],
  '1.2-S3-c': ['thiếu tuổi', 'thiếu thu nhập'], '1.2-S3-d': ['bị mờ', 'thiếu sáng']
};

/** Câu đang hỏi vùng nào: suy từ đáp số của bộ chấm, không từ chữ trong đề. */
export function repairFor(task, step) {
  const names = GROUPS[task?.template.id];
  if (!names || !step || step.options || step.pct) return null;
  const { N, a, b, ab } = task.params;
  const target = { [a + b - ab]: 'union', [N - a - b + ab]: 'none' }[step.answer];
  return target ? { N, a, b, ab, names, target, unit: step.unit || 'phần tử', answer: step.answer, prompt: `${task.prompt} ${step.ask}` } : null;
}

/* ---------- Đọc lời giải thích ---------- */

const flat = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' ').trim()
  .replace(/cong thuc|tong quat/g, '') // “công thức” không phải “cộng”
  .replace(/(\d)[a-z ]{0,8}? (?:bot|tru|giam)(?: di| bot)? (?=\d)/g, '$1-').replace(/(\d) (?:them|cong|voi)(?: them)? (?=\d)/g, '$1+');
const SHARED = '(?:ca (?:hai|2)|chung|trung|giao|lap)';
const READ = {
  add: /\b(cong|gop|tong)\b|\d\s*\+\s*\d/,
  onceOff: new RegExp(`\\btru\\b.*${SHARED}|\\btru .*(1|mot) lan`),
  twiceOff: new RegExp(`\\btru\\b.*\\b(2|hai) lan|dung (mot|1)\\b|\\bchi (o|vao|thuoc|tham gia|lay)? ?.*\\b(mot|1) (clb|cau lac bo|nhom)|\\b(bo|loai|gach|khong tinh|k tinh|ko tinh)\\b.*${SHARED}|${SHARED}.*(gach|bo ra|bo luon|bo het|(khong|ko|k) (can|tinh|duoc))`),
  allNames: /(bao nhieu|moi) (ten|danh sach).*bay nhieu/,
  notBoth: new RegExp(`(khong|ko|k)\\b.*(ca hai|ca 2|cung luc|dong thoi)|phu dinh.*ca (hai|2)|(tru|bo)\\b.*${SHARED}`),
  vague: /gi do|dai khai|hinh nhu|doan/,
  keeps: /nhung van (giu|tinh|lay)|cung khong tru|nhung khong cong/
};

/**
 * @returns mã lỗi có trong bài, hoặc '' khi lời viết chưa đủ rõ hay tự mâu thuẫn.
 * shortcut: nhận theo từ khóa và phép tính viết ra; câu diễn đạt lạ sẽ ra '', khi đó hỏi lại chứ không đoán.
 */
export function readReason(text, { N, a, b, ab, target }) {
  const t = flat(text);
  if (!t || READ.keeps.test(t) || READ.vague.test(t)) return '';
  const sums = (t.match(/\d+(?:\s*[-+]\s*\d+)+/g) || []).map((s) => s.replace(/\s/g, ''));
  const made = sums.map((s) => evaluate(s));
  const union = a + b - ab;
  if (target === 'none') {
    if (made.includes(N - ab) || READ.notBoth.test(t)) return 'demorgan';
    return made.includes(N - a - b) ? 'double-count' : made.includes(N - union) ? 'arith' : '';
  }
  if (made.includes(a + b - 2 * ab)) return 'exactly-one';
  if (made.includes(union)) return 'arith';
  if (made.includes(a + b)) return 'double-count';
  if (READ.twiceOff.test(t)) return 'exactly-one';
  if (READ.onceOff.test(t)) return 'arith';
  return READ.add.test(t) || READ.allNames.test(t) ? 'double-count' : '';
}

/** Ghép hai nguồn. Đáp số khớp một cách sai đã biết thì giữ cách sai đó; lời giải thích trái với nó chỉ làm giảm độ chắc. */
export function decide(byValue, byText) {
  if (!byText) return { code: byValue, sure: false, conflict: false };
  if (!byValue) return { code: byText, sure: false, conflict: false };
  return { code: byValue, sure: byValue === byText, conflict: byValue !== byText };
}

/* ---------- Gợi ý ---------- */

const GUESS = {
  'double-count': 'bạn cộng hoặc trừ cả hai nhóm mà chưa để ý phần chung', 'exactly-one': 'bạn bỏ hẳn phần chung, chỉ còn đúng một nhóm',
  'union-as-intersection': 'bạn lấy riêng phần chung', demorgan: 'bạn mới bỏ phần chung, chưa bỏ người chỉ ở một nhóm', arith: 'cách làm đúng nhưng phép tính bị lệch'
};
GUESS['disjoint-assumed'] = GUESS['double-count'];
GUESS['only-part'] = 'bạn mới xét một nhóm';

/** Ba nấc, mỗi nấc một cách nhìn khác: vùng chung → bảng bốn vùng → công thức. Không nấc nào ghi đáp số. */
export function hintFor(level, r, { code = '', explained = false } = {}) {
  const { N, a, b, ab, names: [x, y], unit, target } = r;
  if (level === 1) {
    if (code === 'arith') return `Cách làm của bạn đúng. Đáp số lệch ở phép tính: tính lại ${target === 'union' ? `${a} + ${b} trước, rồi bớt ${ab}` : 'số ở ít nhất một nhóm trước, rồi lấy tổng trừ đi'}.`;
    const twice = `Có ${ab} ${unit} vừa ${x} vừa ${y}.`;
    if (target === 'none') return code === 'demorgan'
      ? `${twice} Bỏ riêng chúng thì vẫn còn ${unit} chỉ ${x}. Những ${unit} đó có thuộc nhóm “không cái nào” không?`
      : `${twice} Khi trừ ${a} rồi trừ ${b}, mỗi ${unit} này bị trừ mấy lần?`;
    if (code === 'exactly-one') return `${twice} Đáp số của bạn không còn ${unit} nào trong số này. Câu hỏi có cần tính chúng không?`;
    if (code === 'union-as-intersection') return `${twice} Một ${unit} chỉ ${x} có thỏa “ít nhất một” không?`;
    return explained ? `${twice} Bạn đã thấy chúng bị tính hai lần. Vậy phải bỏ bớt mấy lần để mỗi ${unit} còn đúng một lần?` : `${twice} Một ${unit} như vậy xuất hiện mấy lần khi cộng ${a} với ${b}?`;
  }
  if (level === 2) return 'Đổi cách nhìn: chia thành bốn vùng không trùng nhau. Tính hai ô có phép trừ, rồi chọn những ô mà câu hỏi cần.';
  return target === 'union'
    ? `Viết thành lời trước: nhóm thứ nhất + nhóm thứ hai − phần chung (bớt đúng một lần). Viết gọn: |A ∪ B| = |A| + |B| − |A ∩ B|. Thay số: ${a} + ${b} − ${ab}.`
    : `Viết thành lời trước: tất cả − số ở ít nhất một nhóm. Viết gọn: N − (|A| + |B| − |A ∩ B|). Thay số: ${N} − (${a} + ${b} − ${ab}).`;
}
/** Nhóm đối chiếu: cùng ba nấc, cùng lời cho mọi người, không đọc đáp số hay lời giải thích. */
export const fixedHint = (level, r) => hintFor(level, r, { code: r.target === 'none' ? '' : 'double-count' });

const regions = ({ N, a, b, ab, names: [x, y] }) => [[`Chỉ ${x}`, `${a} − ${ab}`], ['Cả hai', String(ab)], [`Chỉ ${y}`, `${b} − ${ab}`], ['Không nhóm nào', `phần còn lại của ${N}`]];

/* ---------- Nhóm thử và nhật ký trong phiên ---------- */

/** Chỉ đặt trên máy thử: localStorage.statlens_thu08_nhom = 'co-dinh'. Mặc định là nhóm có chẩn đoán. */
export const trialGroup = (store = globalThis.localStorage) => { try { return store?.getItem('statlens_thu08_nhom') === 'co-dinh' ? 'co-dinh' : 'chan-doan'; } catch { return 'chan-doan'; } };
export const trialKey = (userId) => `statlens_thu08:${userId || 'guest'}`;
export const readTrial = (userId, store = globalThis.sessionStorage) => { try { return JSON.parse(store.getItem(trialKey(userId))) || {}; } catch { return {}; } };
/** Không lưu nguyên văn lời người học, chỉ lưu cách hệ thống đọc nó. */
const writeTrial = (userId, id, record, store = globalThis.sessionStorage) => {
  try { store.setItem(trialKey(userId), JSON.stringify(Object.fromEntries([...Object.entries(readTrial(userId, store)).filter(([k]) => k !== id), [id, record]].slice(-40)))); } catch { /* bộ nhớ đầy: vẫn học tiếp được */ }
};

/* ---------- AI đọc lời giải thích ---------- */

const CODES = ['double-count', 'exactly-one', 'demorgan', 'arith'];
/** Chỉ nhận câu trả lời chứa đúng một mã; nhiều mã hoặc không có mã là chưa rõ. */
export const codeIn = (text) => { const hits = CODES.filter((c) => String(text).toLowerCase().includes(c)); return hits.length === 1 ? hits[0] : ''; };
export const aiRequest = (r, shown, text) => buildSafeRemotePayload({
  question: `Phân loại lời giải thích của người học, không giải bài, không chấm điểm. Đề: ${r.prompt} Người học trả lời: ${shown}. Họ viết: “${text}”. Chỉ trả về đúng một mã: double-count (cộng hoặc trừ trùng phần chung), exactly-one (bỏ hẳn phần chung), demorgan (nhầm “không cái nào” với “không cả hai”), arith (cách làm đúng, tính nhầm), unclear (chưa đủ căn cứ).`,
  mode: 'diagnose', chapterId: 1, lessonId: 'ch01-event-algebra', stream: false
});

/**
 * @param service { enabled, endpoint, adapter } dịch vụ AI; bỏ trống thì chỉ dùng quy tắc
 * @param stillHere () => lượt này còn đang mở cho đúng tài khoản; sai thì bỏ kết quả về trễ
 */
export function mountRepair(host, { r, cur, last, user, service = null, seen = false, stillHere = () => true, onFixed = () => {} }) {
  const group = trialGroup();
  const byValue = last.certain ? last.code : '';
  const wrongValues = [last.shown];
  let state = { group, first: last.shown, level: 0, tries: 0, read: '', source: group === 'co-dinh' ? 'gợi ý cố định' : 'quy tắc', fixed: false, ...readTrial(user?.id)[cur.id] };
  let note = '';
  let waiting = null;
  let typed = '';
  const save = (part) => { state = { ...state, ...part }; writeTrial(user?.id, cur.id, state); };
  const found = () => decide(byValue, state.read);
  save(seen ? { seen: true } : {});

  const askHtml = () => `<form data-rp-why><label for="rp-why-${cur.id}"><strong>Bạn tính như thế nào?</strong> (không bắt buộc)</label>
      <textarea id="rp-why-${cur.id}" class="form-control" rows="2" maxlength="300" placeholder="Ví dụ: mình lấy số nào, cộng hay trừ số nào">${esc(typed)}</textarea>
      <div class="flex wrap gap-2 mt-2"><button type="submit" class="btn btn-primary">Gửi cách làm</button>
        <button type="button" class="btn btn-secondary" data-rp="skip">Không biết, cho tôi gợi ý</button>
        ${state.unclear && service?.enabled ? '<button type="button" class="btn btn-soft" data-rp="ai">Nhờ AI đọc lời này</button>' : ''}</div></form>`;
  const guessHtml = () => {
    const { code, sure, conflict } = found();
    if (group === 'co-dinh' || !GUESS[code]) return '';
    if (conflict) return `<p>Lời bạn viết và đáp số ${esc(state.first)} chưa khớp nhau, nên mình dựa vào đáp số: có thể ${GUESS[code]}.</p>`;
    return `<p>${sure ? `Đáp số và lời bạn viết cùng cho thấy ${GUESS[code]}.` : `Có thể ${GUESS[code]}. Đây mới là phỏng đoán.`}</p>`;
  };
  const hintHtml = () => {
    const { code } = found();
    const text = group === 'co-dinh' ? fixedHint(state.level, r) : hintFor(state.level, r, { code, explained: Boolean(state.explained) });
    return `${state.level === 1 ? guessHtml() : ''}<p class="lens-callout-box m-0" data-rp-hint><strong>Gợi ý ${state.level}/3:</strong> ${esc(text)}</p>
      ${state.level === 2 ? `<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Vùng</th><th scope="col">Số ${esc(r.unit)}</th></tr></thead><tbody>${regions(r).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <form data-rp-fix class="mt-2"><label for="rp-fix-${cur.id}"><strong>Sửa lại đáp số của bạn</strong></label>
        <div class="flex wrap gap-2 items-center"><input id="rp-fix-${cur.id}" class="form-control font-mono ad-input" type="text" inputmode="decimal" autocomplete="off"><span>${esc(r.unit)}</span>
        <button type="submit" class="btn btn-primary">Kiểm tra</button></div></form>`;
  };
  const draw = (focus) => {
    const body = state.fixed ? `<p data-rp-done><strong class="ok">${state.seen ? 'Bạn đã sửa đúng sau khi xem lời giải' : `Bạn đã tự sửa đúng sau ${state.level} gợi ý`}: ${esc(String(r.answer))} ${esc(r.unit)}.</strong> Lượt này vẫn tính là sai ở lần đầu. Làm một bài khác để xem bạn tự làm được chưa.</p>`
      : waiting ? '<p role="status">Đang chờ AI đọc lời bạn viết.</p><button type="button" class="btn btn-secondary" data-rp="stop">Dừng, dùng gợi ý có sẵn</button>'
        : state.level > 3 ? '<p data-rp-open>Ba gợi ý chưa giúp được. Mở lời giải từng bước bên dưới, rồi làm bài khác.</p>'
          : state.level ? hintHtml() : askHtml();
    host.innerHTML = `<section class="worked-box" data-rp-box aria-label="Tự sửa từng bước"><p class="sv-hint m-0">Gợi ý có sẵn, tính theo quy tắc${state.source === 'AI' ? ' (AI đã đọc lời bạn viết để chọn gợi ý)' : ''}.</p>
      ${body}<p class="form-error m-0" role="alert">${esc(note)}</p></section>`;
    note = '';
    if (focus) host.querySelector(focus)?.focus({ preventScroll: true });
  };
  const start = (part = {}) => { save({ level: 1, ...part }); draw('[data-rp-fix] input'); };

  async function askAi() {
    const own = new AbortController();
    waiting = own;
    draw('[data-rp="stop"]');
    let result = null;
    try {
      result = await service.adapter({ endpoint: service.endpoint, payload: aiRequest(r, state.first, typed), signal: own.signal, localFallback: () => ({ text: '' }) });
    } catch { /* lỗi mạng: dùng quy tắc */ }
    if (own.signal.aborted || !host.isConnected || !stillHere()) return;
    waiting = null;
    const read = result?.source === 'gemini' ? codeIn(result.text) : '';
    if (read) start({ read, source: 'AI', unclear: false });
    else { note = 'AI chưa đọc được lời này, mình dùng gợi ý có sẵn.'; start({ source: 'quy tắc (AI không trả lời được)', unclear: false }); }
  }

  const CLICK = {
    skip: () => start(),
    stop: () => { waiting?.abort(); waiting = null; start(); },
    ai: () => { typed = host.querySelector('textarea').value.trim(); if (hasPrivateData(typed, user?.name)) { note = 'Lời này có vẻ chứa thông tin cá nhân. Bỏ phần đó rồi gửi lại.'; draw('textarea'); } else if (typed) askAi(); }
  };
  host.onclick = (e) => { const b = e.target.closest('[data-rp]'); if (b) { e.stopPropagation(); CLICK[b.dataset.rp](); } };
  host.onsubmit = (e) => {
    e.preventDefault();
    e.stopPropagation(); // khung làm bài cũng nghe submit: đây không phải lượt chốt mới
    if (e.target.matches('[data-rp-why]')) {
      typed = e.target.querySelector('textarea').value.trim();
      if (!typed || /^(khong|ko|k|chua) (biet|ro|nho)/.test(flat(typed))) { start(); return; }
      if (group === 'co-dinh') { start(); return; }
      const read = readReason(typed, r);
      const explained = /(hai|2) lan|trung/.test(flat(typed));
      if (read) start({ read, explained });
      else if (state.unclear) start();
      else { save({ unclear: true }); note = 'Mình chưa rõ cách bạn làm. Viết thêm: bạn lấy số nào, cộng hay trừ số nào? Gửi lại hoặc bấm xin gợi ý.'; draw('textarea'); }
      return;
    }
    const raw = e.target.querySelector('input').value;
    const value = parseNumericAnswer(raw);
    if (value === null) { note = 'Hãy nhập một số. Chưa tính là sai.'; draw('[data-rp-fix] input'); return; }
    const tries = state.tries + 1;
    if (withinTolerance(value, r.answer, { answer: r.answer })) { save({ tries, fixed: true }); draw(); onFixed(); return; }
    note = wrongValues.includes(raw.trim()) ? 'Vẫn là đáp số cũ.' : `${raw.trim()} chưa đúng.`;
    wrongValues.push(raw.trim());
    save({ tries, level: state.level + 1 });
    draw('[data-rp-fix] input');
    if (state.level > 3) onFixed();
  };
  draw();
  return { stop: () => waiting?.abort(), get state() { return state; } };
}
