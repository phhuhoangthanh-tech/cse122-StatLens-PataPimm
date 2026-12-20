/**
 * StatLens Data & Persistence Service (js/api.js)
 * Tầng trừu tượng dữ liệu sử dụng LocalStorage + db.json.
 * Kiến trúc tách biệt giúp dễ dàng thay thế bằng REST API trong tương lai.
 */

const DB_KEY = 'statlens_db_v3';
const AUTH_KEY = 'statlens_auth_v2';
const PROGRESS_KEY = 'statlens_progress_v2';

// Xóa cache phiên bản cũ để tự động nạp dữ liệu 8 chương & 12 sinh viên mới từ db.json
if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
  window.localStorage.removeItem('statlens_db_v1');
  window.localStorage.removeItem('statlens_db_v2');
  window.localStorage.removeItem('statlens_auth_v1');
  window.localStorage.removeItem('statlens_progress_v1');
}

let memorySeedCache = null;

function getRootPrefix() {
  const path = window.location.pathname.replace(/\\/g, '/');
  if (path.includes('/pages/')) {
    return '../../';
  }
  return './';
}

export function resolvePath(relativePath) {
  if (!relativePath) return '';
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  return getRootPrefix() + relativePath.replace(/^\.\//, '');
}

async function fetchSeedJson() {
  if (memorySeedCache) return JSON.parse(JSON.stringify(memorySeedCache));
  try {
    const res = await fetch(resolvePath('db.json'));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    memorySeedCache = await res.json();
    return JSON.parse(JSON.stringify(memorySeedCache));
  } catch (err) {
    console.warn('Không thể tải db.json qua fetch, sử dụng dữ liệu dự phòng tối thiểu:', err);
    return {
      meta: { appName: 'StatLens', slogan: 'Học thống kê bằng cách nhìn, thực hành và khám phá.' },
      users: [
        { id: 'sv-01', role: 'student', name: 'Hoàng Thanh Phú', code: '23110123', className: '23CT1', email: 'thanhphu.23110123@sv.edu.vn', status: 'active', attendanceScore: 9.5, assignmentScore: 8.8, quizScore: 9.0 },
        { id: 'gv-01', role: 'lecturer', name: 'Nguyễn Quang Huy', code: 'GV001', phone: '0912345678', department: 'Khoa Toán - Thống kê', email: 'huy.nguyen@gv.edu.vn', status: 'active' },
        { id: 'ad-01', role: 'admin', name: 'Nguyễn Việt Hoàn', githubHandle: 'statlens-admin-demo', email: 'admin@statlens.edu.vn', status: 'active' }
      ],
      classes: [{ id: '23CT1', name: 'Lớp 23CT1 - Xác suất Thống kê', lecturerId: 'gv-01', studentCount: 6, schedule: 'Thứ 2 (Tiết 1-3)' }],
      chapters: [],
      datasets: [],
      detectiveMissions: [],
      flashcards: [],
      quizzes: [],
      demoStudentProgress: {},
      notifications: [],
      chapterQuestions: [],
      submissions: [],
      attendanceRecords: [],
      examActivities: [],
      auditLogs: [],
      guestFeedback: []
    };
  }
}

function isoDaysAgo(daysAgo) {
  if (daysAgo === null || daysAgo === undefined) return null;
  const d = new Date(Date.now() - daysAgo * 86400000);
  return d.toISOString();
}

function createEmptyChapterMap(chapters = []) {
  const map = {};
  for (let i = 1; i <= 8; i++) {
    const ch = chapters.find((c) => c.id === i);
    const pdfMat = ch?.materials?.find((m) => m.type === 'pdf' && m.pages > 0);
    map[String(i)] = {
      viewedPages: [],
      totalPages: pdfMat ? pdfMat.pages : 0,
      readingSeconds: 0,
      lastStudiedAt: null,
      quizScore: null,
      completedExercises: [],
      completed: false
    };
  }
  return map;
}

export function normalizeLensState(rawLens) {
  const src = rawLens && typeof rawLens === 'object' ? rawLens : {};
  const lessons = src.lessons && typeof src.lessons === 'object' && !Array.isArray(src.lessons)
    ? { ...src.lessons }
    : {};
  const attempts = Array.isArray(src.attempts) ? [...src.attempts] : [];
  const reviewQueue = Array.isArray(src.reviewQueue) ? [...src.reviewQueue] : [];
  return {
    version: 1,
    lessons,
    attempts: attempts.slice(0, 300),
    reviewQueue: reviewQueue.slice(0, 100)
  };
}

function hydrateSeedProgress(rawSeed, chapters = []) {
  const baseMap = createEmptyChapterMap(chapters);
  const cp = {};
  for (let i = 1; i <= 8; i++) {
    const k = String(i);
    const src = rawSeed?.chapterProgress?.[k] || {};
    cp[k] = {
      viewedPages: Array.isArray(src.viewedPages) ? [...src.viewedPages] : [],
      totalPages: src.totalPages ?? baseMap[k].totalPages,
      readingSeconds: Number(src.readingSeconds) || 0,
      lastStudiedAt: src.lastStudiedAt || isoDaysAgo(src.daysAgo),
      quizScore: src.quizScore !== undefined ? src.quizScore : null,
      completedExercises: Array.isArray(src.completedExercises) ? [...src.completedExercises] : [],
      completed: Boolean(src.completed)
    };
  }
  return {
    unlockedChapter: rawSeed?.unlockedChapter || 1,
    completedChapters: Array.isArray(rawSeed?.completedChapters) ? [...rawSeed.completedChapters] : [],
    completedExercises: Array.isArray(rawSeed?.completedExercises) ? [...rawSeed.completedExercises] : [],
    recentLessons: Array.isArray(rawSeed?.recentLessons) ? [...rawSeed.recentLessons] : [],
    lastStudiedAt: rawSeed?.lastStudiedAt || isoDaysAgo(rawSeed?.daysAgo),
    errorRecords: Array.isArray(rawSeed?.errorRecords) ? [...rawSeed.errorRecords] : [],
    detectiveCompleted: Array.isArray(rawSeed?.detectiveCompleted) ? [...rawSeed.detectiveCompleted] : [],
    detectivePoints: Number(rawSeed?.detectivePoints) || 0,
    quizHistory: Array.isArray(rawSeed?.quizHistory) ? [...rawSeed.quizHistory] : [],
    attendanceCheckedToday: Boolean(rawSeed?.attendanceCheckedToday),
    attendanceCheckedOn: rawSeed?.attendanceCheckedOn || null,
    flashcardKnown: Array.isArray(rawSeed?.flashcardKnown) ? [...rawSeed.flashcardKnown] : [],
    chapterProgress: cp,
    lens: normalizeLensState(rawSeed?.lens)
  };
}

function ensureProgressSeeded(db) {
  const raw = localStorage.getItem(PROGRESS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      localStorage.removeItem(PROGRESS_KEY);
    }
  }
  const seeded = {};
  const demoMap = db?.demoStudentProgress || {};
  const students = (db?.users || []).filter((u) => u.role === 'student');
  students.forEach((sv) => {
    seeded[sv.id] = hydrateSeedProgress(demoMap[sv.id] || {}, db?.chapters || []);
  });
  Object.keys(demoMap).forEach((sid) => {
    if (!seeded[sid]) {
      seeded[sid] = hydrateSeedProgress(demoMap[sid], db?.chapters || []);
    }
  });
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(seeded));
  return seeded;
}

export async function ensureDB() {
  const existing = localStorage.getItem(DB_KEY);
  if (existing) {
    try {
      const db = JSON.parse(existing);
      ensureProgressSeeded(db);
      return db;
    } catch {
      localStorage.removeItem(DB_KEY);
    }
  }
  const seed = await fetchSeedJson();
  localStorage.setItem(DB_KEY, JSON.stringify(seed));
  ensureProgressSeeded(seed);
  return seed;
}

export function getDBSync() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveDBSync(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export async function resetDemoData() {
  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(PROGRESS_KEY);
  memorySeedCache = null;
  const seed = await fetchSeedJson();
  localStorage.setItem(DB_KEY, JSON.stringify(seed));
  ensureProgressSeeded(seed);
  return seed;
}

/* ---------- Student Learning Progress & Error DNA (Per StudentId) ---------- */
function resolveTargetStudentId(studentId) {
  if (studentId) return studentId;
  const user = getCurrentUser();
  return user?.id || 'guest';
}

function getProgressMap() {
  const db = getDBSync();
  const raw = localStorage.getItem(PROGRESS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // fall through
    }
  }
  return ensureProgressSeeded(db || {});
}

function saveProgressMap(map) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
}

export function getStudentProgress(studentId) {
  const sid = resolveTargetStudentId(studentId);
  const map = getProgressMap();
  const db = getDBSync();
  if (!map[sid]) {
    const demoSeed = db?.demoStudentProgress?.[sid];
    map[sid] = hydrateSeedProgress(demoSeed || { unlockedChapter: 1 }, db?.chapters || []);
    saveProgressMap(map);
  } else if (!map[sid].chapterProgress || !map[sid].lens) {
    map[sid] = hydrateSeedProgress(map[sid], db?.chapters || []);
    saveProgressMap(map);
  }
  return map[sid];
}

export function saveStudentProgress(progressOrStudentId, maybeProgress) {
  let sid;
  let progress;
  if (typeof progressOrStudentId === 'string') {
    sid = progressOrStudentId;
    progress = maybeProgress;
  } else {
    sid = resolveTargetStudentId(maybeProgress);
    progress = progressOrStudentId;
  }
  const map = getProgressMap();
  map[sid] = progress;
  saveProgressMap(map);
}

export function getAllStudentProgress() {
  const db = getDBSync() || {};
  const map = getProgressMap();
  const students = (db.users || []).filter((u) => u.role === 'student');
  const result = {};
  students.forEach((sv) => {
    result[sv.id] = map[sv.id]
      ? hydrateSeedProgress(map[sv.id], db.chapters || [])
      : hydrateSeedProgress(db.demoStudentProgress?.[sv.id] || {}, db.chapters || []);
  });
  return result;
}

export function markLessonViewed(chapterId, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const p = getStudentProgress(sid);
  const nowIso = new Date().toISOString();
  p.recentLessons = [chapterId, ...(p.recentLessons || []).filter((id) => id !== chapterId)].slice(0, 4);
  p.lastStudiedAt = nowIso;
  const ck = String(chapterId);
  p.chapterProgress[ck] = p.chapterProgress[ck] || {
    viewedPages: [],
    totalPages: 0,
    readingSeconds: 0,
    lastStudiedAt: null,
    quizScore: null,
    completedExercises: [],
    completed: false
  };
  p.chapterProgress[ck].lastStudiedAt = nowIso;
  saveStudentProgress(sid, p);
  return p;
}

export function recordPageViewed(chapterId, pageNumber, totalPages, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const p = getStudentProgress(sid);
  const ck = String(chapterId);
  const nowIso = new Date().toISOString();
  if (!p.chapterProgress[ck]) {
    p.chapterProgress[ck] = {
      viewedPages: [],
      totalPages: totalPages || 0,
      readingSeconds: 0,
      lastStudiedAt: null,
      quizScore: null,
      completedExercises: [],
      completed: false
    };
  }
  const cp = p.chapterProgress[ck];
  if (totalPages && totalPages > 0) {
    cp.totalPages = totalPages;
  }
  if (pageNumber && !cp.viewedPages.includes(pageNumber)) {
    cp.viewedPages.push(pageNumber);
    cp.viewedPages.sort((a, b) => a - b);
  }
  cp.lastStudiedAt = nowIso;
  p.lastStudiedAt = nowIso;
  saveStudentProgress(sid, p);
  return p;
}

export function recordReadingTime(chapterId, deltaSeconds, studentId) {
  if (!deltaSeconds || deltaSeconds <= 0) return null;
  const sid = resolveTargetStudentId(studentId);
  const p = getStudentProgress(sid);
  const ck = String(chapterId);
  const nowIso = new Date().toISOString();
  if (!p.chapterProgress[ck]) {
    p.chapterProgress[ck] = {
      viewedPages: [],
      totalPages: 0,
      readingSeconds: 0,
      lastStudiedAt: null,
      quizScore: null,
      completedExercises: [],
      completed: false
    };
  }
  p.chapterProgress[ck].readingSeconds = (p.chapterProgress[ck].readingSeconds || 0) + deltaSeconds;
  p.chapterProgress[ck].lastStudiedAt = nowIso;
  p.lastStudiedAt = nowIso;
  saveStudentProgress(sid, p);
  return p;
}

/** Số câu đúng tối thiểu để mở chương kế tiếp (quy tắc 2/3, ít nhất 2 câu). */
export function requiredExercises(total) {
  return Math.min(total, Math.max(2, Math.ceil((total * 2) / 3)));
}

/** Lưu một lượt thi thử và đưa các câu làm sai vào Error DNA. */
export function recordExamResult({ correct, total, mistakes }, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const p = getStudentProgress(sid);
  const now = Date.now();
  p.quizHistory = p.quizHistory || [];
  p.quizHistory.unshift({
    id: 'exam-' + now,
    takenAt: new Date(now).toISOString(),
    correct,
    total,
    score: Math.round((correct / Math.max(1, total)) * 100) / 10
  });
  mistakes.forEach((m, i) => p.errorRecords.unshift({
    id: `err-${now}-${i}`,
    chapterId: m.chapterId,
    topic: m.topic,
    type: m.type || 'Sai suy luận',
    detail: m.detail,
    timestamp: new Date(now).toLocaleString('vi-VN')
  }));
  saveStudentProgress(sid, p);
  return p;
}

export function recordExerciseResult({ chapterId, topic, exerciseId, isCorrect, errorType, detail, totalExercises }, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const p = getStudentProgress(sid);
  const db = getDBSync();
  const ch = db?.chapters?.find((c) => c.id === chapterId);
  const totalInChap = totalExercises || ch?.exercises?.length || 3;
  const requiredCount = requiredExercises(totalInChap);
  const ck = String(chapterId);
  const nowIso = new Date().toISOString();

  if (!p.chapterProgress[ck]) {
    p.chapterProgress[ck] = {
      viewedPages: [],
      totalPages: 0,
      readingSeconds: 0,
      lastStudiedAt: null,
      quizScore: null,
      completedExercises: [],
      completed: false
    };
  }
  const cp = p.chapterProgress[ck];
  cp.lastStudiedAt = nowIso;
  p.lastStudiedAt = nowIso;

  let newlyCompleted = false;
  if (isCorrect) {
    if (!p.completedExercises.includes(exerciseId)) {
      p.completedExercises.push(exerciseId);
    }
    if (!cp.completedExercises.includes(exerciseId)) {
      cp.completedExercises.push(exerciseId);
    }
  } else {
    p.errorRecords.unshift({
      id: 'err-' + Date.now(),
      chapterId,
      topic,
      type: errorType || 'Sai suy luận',
      detail: detail || 'Chọn đáp án chưa chính xác trong bài tập.',
      timestamp: new Date().toLocaleString('vi-VN')
    });
  }

  const chapterCorrectCount = cp.completedExercises.length;
  cp.quizScore = Math.round((chapterCorrectCount / Math.max(1, totalInChap)) * 100) / 10;

  if (chapterCorrectCount >= requiredCount) {
    if (!cp.completed) {
      cp.completed = true;
      newlyCompleted = true;
    }
    if (!p.completedChapters.includes(chapterId)) {
      p.completedChapters.push(chapterId);
    }
    if (chapterId >= p.unlockedChapter && chapterId < 8) {
      p.unlockedChapter = chapterId + 1;
    }
  }

  saveStudentProgress(sid, p);
  return { progress: p, chapterCorrectCount, requiredCount, newlyCompleted };
}

/* ---------- LENS Progress, Error DNA & Pilot Export ---------- */

const REVIEW_INTERVAL_DAYS = [1, 3, 7];

/** Chống CSV formula injection khi xuất dữ liệu pilot ẩn danh. */
export function csvEscapeCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  if (/[",\r\n]/.test(s)) {
    s = '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/** Ghi tiến độ từng bước L/E/N/S của bài học. Khách (guest) không lưu trừ khi opt-in. */
export function recordLensStep(lessonId, step, payload = {}, studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;
  if (!lessonId || !['L', 'E', 'N', 'S'].includes(step)) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const prev = p.lens.lessons[lessonId] || { steps: {}, updatedAt: null };
  prev.steps = {
    ...(prev.steps || {}),
    [step]: {
      ...(prev.steps?.[step] || {}),
      ...payload,
      completedAt: new Date().toISOString()
    }
  };
  prev.updatedAt = new Date().toISOString();
  p.lens.lessons[lessonId] = prev;
  p.lastStudiedAt = prev.updatedAt;
  saveStudentProgress(sid, p);
  return p.lens.lessons[lessonId];
}

/**
 * Ghi một lượt làm câu hỏi LENS / chuyển giao / bài tập kèm phân biệt độc lập vs có gợi ý.
 * Khi sai, tự động ghi Error DNA có misconceptionId và xếp lịch ôn 1-3-7 ngày.
 */
export function recordLensAttempt({
  lessonId,
  chapterId,
  objectiveId = '',
  questionId,
  choiceId = '',
  isCorrect,
  misconceptionId = '',
  errorType = 'Sai suy luận',
  hintCount = 0,
  wasIndependent = null,
  isTransfer = false,
  detail = '',
  topic = ''
}, studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const independent = wasIndependent !== null ? Boolean(wasIndependent) : Number(hintCount) === 0;

  const attempt = {
    id: `att-${now}-${Math.floor(Math.random() * 1000)}`,
    lessonId: String(lessonId || ''),
    chapterId: Number(chapterId) || 0,
    objectiveId: String(objectiveId || ''),
    questionId: String(questionId || ''),
    choiceId: String(choiceId || ''),
    isCorrect: Boolean(isCorrect),
    misconceptionId: isCorrect ? '' : String(misconceptionId || ''),
    errorType: isCorrect ? '' : String(errorType || 'Sai suy luận'),
    hintCount: Math.max(0, Number(hintCount) || 0),
    wasIndependent: independent,
    isTransfer: Boolean(isTransfer),
    timestamp: nowIso
  };
  p.lens.attempts.unshift(attempt);
  p.lens.attempts = p.lens.attempts.slice(0, 300);

  if (!isCorrect) {
    p.errorRecords = p.errorRecords || [];
    p.errorRecords.unshift({
      id: `err-${now}`,
      chapterId: attempt.chapterId,
      topic: topic || `Chương ${attempt.chapterId}`,
      type: attempt.errorType,
      misconceptionId: attempt.misconceptionId,
      questionId: attempt.questionId,
      lessonId: attempt.lessonId,
      detail: detail || 'Chọn phương án chưa chính xác trong hoạt động LENS.',
      timestamp: new Date(now).toLocaleString('vi-VN')
    });

    // Xếp lịch ôn tập 1 → 3 → 7 ngày cho mục tiêu/ngộ nhận này
    const existing = p.lens.reviewQueue.find((r) => r.questionId === attempt.questionId || (attempt.misconceptionId && r.misconceptionId === attempt.misconceptionId));
    const stage = existing ? Math.min(REVIEW_INTERVAL_DAYS.length - 1, (existing.stage || 0)) : 0;
    const dueAt = new Date(now + REVIEW_INTERVAL_DAYS[stage] * 86400000).toISOString();
    if (existing) {
      existing.dueAt = dueAt;
      existing.chapterId = attempt.chapterId;
      existing.lessonId = attempt.lessonId;
      existing.updatedAt = nowIso;
    } else {
      p.lens.reviewQueue.unshift({
        id: `rev-${now}`,
        chapterId: attempt.chapterId,
        lessonId: attempt.lessonId,
        objectiveId: attempt.objectiveId,
        questionId: attempt.questionId,
        misconceptionId: attempt.misconceptionId,
        errorType: attempt.errorType,
        stage: 0,
        dueAt,
        updatedAt: nowIso
      });
    }
  } else {
    // Nếu đã làm đúng độc lập ở lần sau, nâng bậc lịch ôn (1→3→7 ngày) hoặc đánh dấu đã cải thiện
    const item = p.lens.reviewQueue.find((r) => r.questionId === attempt.questionId || (attempt.objectiveId && r.objectiveId === attempt.objectiveId));
    if (item && independent) {
      item.stage = (item.stage || 0) + 1;
      if (item.stage >= REVIEW_INTERVAL_DAYS.length) {
        item.resolved = true;
      } else {
        item.dueAt = new Date(now + REVIEW_INTERVAL_DAYS[item.stage] * 86400000).toISOString();
      }
      item.updatedAt = nowIso;
    }
  }

  p.lastStudiedAt = nowIso;
  saveStudentProgress(sid, p);
  return attempt;
}

/** Tổng hợp minh chứng năng lực dựa trên số liệu thực, không tự bịa % mastery. */
export function getLensEvidenceSummary(progress) {
  const lens = normalizeLensState(progress?.lens);
  const attempts = lens.attempts;
  const byQuestion = new Map();
  // Duyệt từ cũ đến mới để ghi nhận trạng thái mới nhất + lần đầu
  [...attempts].reverse().forEach((a) => {
    if (!a.questionId) return;
    const prev = byQuestion.get(a.questionId);
    byQuestion.set(a.questionId, {
      questionId: a.questionId,
      chapterId: a.chapterId,
      isTransfer: a.isTransfer,
      firstIndependentCorrect: prev ? prev.firstIndependentCorrect : (a.isCorrect && a.wasIndependent),
      latestCorrect: a.isCorrect,
      latestIndependent: a.wasIndependent,
      everHinted: (prev?.everHinted || false) || a.hintCount > 0,
      attempts: (prev?.attempts || 0) + 1
    });
  });

  let independentCorrect = 0;
  let hintedCorrect = 0;
  let needsSupport = 0;
  let transferPassed = 0;

  byQuestion.forEach((q) => {
    if (q.latestCorrect) {
      if (q.latestIndependent) independentCorrect++;
      else hintedCorrect++;
      if (q.isTransfer) transferPassed++;
    } else {
      needsSupport++;
    }
  });

  const activeReviews = lens.reviewQueue.filter((r) => !r.resolved);
  const lessonsStarted = Object.keys(lens.lessons).length;
  const lessonsCompleted = Object.values(lens.lessons).filter((l) => l.steps?.L && l.steps?.E && l.steps?.N && l.steps?.S).length;

  return {
    evaluatedQuestions: byQuestion.size,
    totalAttempts: attempts.length,
    independentCorrect,
    hintedCorrect,
    needsSupport,
    transferPassed,
    lessonsStarted,
    lessonsCompleted,
    activeReviews
  };
}

/** Xuất nhật ký thử nghiệm LENS ẩn danh (không PII) dạng CSV an toàn. */
export function exportAnonymizedPilotCSV(progress, anonCode = 'ANON-001') {
  const lens = normalizeLensState(progress?.lens);
  const headers = [
    'anon_id', 'timestamp', 'lesson_id', 'chapter_id', 'objective_id',
    'question_id', 'is_correct', 'was_independent', 'hint_count',
    'is_transfer', 'misconception_id', 'error_type'
  ];
  const rows = lens.attempts.map((a) => [
    anonCode, a.timestamp, a.lessonId, a.chapterId, a.objectiveId,
    a.questionId, a.isCorrect ? 1 : 0, a.wasIndependent ? 1 : 0, a.hintCount,
    a.isTransfer ? 1 : 0, a.misconceptionId, a.errorType
  ].map(csvEscapeCell).join(','));
  return [headers.join(','), ...rows].join('\r\n');
}

/* ---------- Materials Service (Stage 2) ---------- */
function assertSafeMaterialUrl(url) {
  const trimmed = (url || '').trim();
  if (/^data:/i.test(trimmed)) {
    throw new Error('Không lưu file nhị phân (base64/data URL) vào LocalStorage. Hãy dùng đường dẫn file (vd: assets/materials/chuong-1.pdf) hoặc liên kết URL.');
  }
  if (/^javascript:/i.test(trimmed)) {
    throw new Error('Đường dẫn không hợp lệ.');
  }
  return trimmed;
}

export function getChapterMaterials(chapterId, { includeDraft = false } = {}) {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  const list = ch?.materials || [];
  return includeDraft ? list : list.filter((m) => m.status === 'published');
}

export function addChapterMaterial(chapterId, material, actor = 'Giảng viên') {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch) throw new Error('Không tìm thấy chương.');
  ch.materials = ch.materials || [];
  const safeUrl = material.type === 'note' ? (material.url || '').trim() : assertSafeMaterialUrl(material.url);
  const item = {
    id: 'mat-' + Date.now() + '-' + Math.floor(Math.random() * 100),
    title: (material.title || '').trim(),
    type: material.type || 'pdf',
    url: safeUrl,
    pages: Number(material.pages) || 0,
    status: material.status === 'draft' ? 'draft' : 'published',
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  ch.materials.push(item);
  saveDBSync(db);
  addAuditLog(actor, `Thêm tài liệu (${item.status === 'published' ? 'Xuất bản' : 'Nháp'}) vào ${ch.code}: ${item.title}`);
  return item;
}

export function updateChapterMaterial(chapterId, materialId, patch, actor = 'Giảng viên') {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch) throw new Error('Không tìm thấy chương.');
  const idx = (ch.materials || []).findIndex((m) => m.id === materialId);
  if (idx === -1) throw new Error('Không tìm thấy tài liệu.');
  const nextType = patch.type ?? ch.materials[idx].type;
  const nextUrl = patch.url !== undefined
    ? (nextType === 'note' ? patch.url.trim() : assertSafeMaterialUrl(patch.url))
    : ch.materials[idx].url;

  ch.materials[idx] = {
    ...ch.materials[idx],
    ...patch,
    url: nextUrl,
    pages: patch.pages !== undefined ? (Number(patch.pages) || 0) : ch.materials[idx].pages,
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  saveDBSync(db);
  addAuditLog(actor, `Cập nhật tài liệu ${ch.code}: ${ch.materials[idx].title}`);
  return ch.materials[idx];
}

export function deleteChapterMaterial(chapterId, materialId, actor = 'Giảng viên') {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch || !ch.materials) return false;
  const target = ch.materials.find((m) => m.id === materialId);
  ch.materials = ch.materials.filter((m) => m.id !== materialId);
  saveDBSync(db);
  if (target) addAuditLog(actor, `Xóa tài liệu khỏi ${ch.code}: ${target.title}`);
  return true;
}

export function moveChapterMaterial(chapterId, materialId, direction) {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch || !ch.materials) return false;
  const idx = ch.materials.findIndex((m) => m.id === materialId);
  if (idx === -1) return false;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= ch.materials.length) return false;
  const [item] = ch.materials.splice(idx, 1);
  ch.materials.splice(targetIdx, 0, item);
  saveDBSync(db);
  return true;
}

/* ---------- Notifications & Chapter Q&A (Stage 4 & 5) ---------- */
export function getNotificationsForUser(user) {
  const db = getDBSync() || {};
  const list = db.notifications || [];
  if (!user) return [];
  if (user.role === 'student') {
    return list.filter((n) => n.studentId === user.id || (user.code && n.studentCode === user.code));
  }
  return list;
}

export function sendStudentNotification({ studentId, studentCode, studentName, title, message, senderName }) {
  const db = getDBSync();
  if (!db) return null;
  db.notifications = db.notifications || [];
  const item = {
    id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 100),
    studentId,
    studentCode: studentCode || '',
    studentName: studentName || '',
    title: (title || 'Nhắc nhở học tập').trim(),
    message: (message || '').trim(),
    senderName: senderName || 'Giảng viên',
    createdAt: new Date().toLocaleString('vi-VN'),
    read: false
  };
  db.notifications.unshift(item);
  saveDBSync(db);
  addAuditLog(senderName || 'Giảng viên', `Gửi nhắc nhở tới SV ${studentName} (${studentCode})`);
  return item;
}

export function markNotificationRead(notifId) {
  const db = getDBSync();
  if (!db || !db.notifications) return;
  const item = db.notifications.find((n) => n.id === notifId);
  if (item) {
    item.read = true;
    saveDBSync(db);
  }
}

export function getChapterQuestions(chapterId) {
  const db = getDBSync() || {};
  const list = db.chapterQuestions || [];
  return chapterId ? list.filter((q) => q.chapterId === Number(chapterId)) : list;
}

export function addChapterQuestion({ chapterId, studentId, studentName, className, type, content }) {
  const db = getDBSync();
  if (!db) return null;
  db.chapterQuestions = db.chapterQuestions || [];
  const item = {
    id: 'cq-' + Date.now(),
    chapterId: Number(chapterId),
    studentId,
    studentName,
    className: className || '',
    type: type || 'question',
    content: (content || '').trim(),
    reply: '',
    createdAt: new Date().toLocaleString('vi-VN')
  };
  db.chapterQuestions.unshift(item);
  saveDBSync(db);
  addAuditLog(studentName, `${type === 'confused' ? 'Báo chưa hiểu' : 'Đặt câu hỏi'} ở Chương ${chapterId}`);
  return item;
}

export function replyChapterQuestion(questionId, replyText, actor = 'Giảng viên') {
  const db = getDBSync();
  if (!db || !db.chapterQuestions) return null;
  const q = db.chapterQuestions.find((x) => x.id === questionId);
  if (q) {
    q.reply = (replyText || '').trim();
    q.repliedAt = new Date().toLocaleString('vi-VN');
    saveDBSync(db);
    addAuditLog(actor, `Phản hồi thắc mắc Chương ${q.chapterId} của ${q.studentName}`);
  }
  return q;
}

export function updateChapterContent(chapterId, patch, actor = 'Giảng viên') {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch) return null;
  Object.assign(ch, patch);
  saveDBSync(db);
  addAuditLog(actor, `Cập nhật nội dung ${ch.code}`);
  return ch;
}

export function addAuditLog(actor, action) {
  const db = getDBSync();
  if (!db) return;
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.unshift({
    id: 'log-' + Date.now(),
    time: new Date().toLocaleString('vi-VN'),
    actor,
    action
  });
  saveDBSync(db);
}

/* ---------- Auth Service (Frontend Demo Only) ---------- */
export function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = resolvePath('login.html');
}

export async function loginStudent(code, className) {
  const db = await ensureDB();
  const found = db.users.find(
    (u) => u.role === 'student' && u.code.toLowerCase() === code.trim().toLowerCase()
  );
  const user = found || {
    id: 'sv-custom-' + code.trim().toLowerCase(),
    role: 'student',
    name: 'Sinh viên ' + code.trim(),
    code: code.trim(),
    className: className.trim() || '23CT1',
    email: `${code.trim().toLowerCase()}@sv.edu.vn`,
    status: 'active',
    // Tài khoản tự nhập chưa có điểm, không gán điểm giả
    attendanceScore: null,
    assignmentScore: null,
    quizScore: null
  };
  if (className.trim()) user.className = className.trim();
  if (!found) {
    db.users.push(user);
    saveDBSync(db);
  }
  setCurrentUser(user);
  addAuditLog(`${user.code} (${user.name})`, 'Đăng nhập vai trò Sinh viên (Demo)');
  return user;
}

export async function loginLecturer(code, phone) {
  const db = await ensureDB();
  const found = db.users.find(
    (u) => u.role === 'lecturer' && u.code.toLowerCase() === code.trim().toLowerCase()
  );
  const user = found || {
    id: 'gv-custom-' + Date.now(),
    role: 'lecturer',
    name: 'Giảng viên ' + code.trim(),
    code: code.trim(),
    phone: phone.trim(),
    department: 'Khoa Toán - Thống kê',
    email: `${code.trim().toLowerCase()}@gv.edu.vn`,
    status: 'active'
  };
  setCurrentUser(user);
  addAuditLog(`${user.code} (${user.name})`, 'Đăng nhập vai trò Giảng viên (Demo)');
  return user;
}

export async function loginAdminGithubDemo(githubHandle = 'statlens-admin-demo') {
  const db = await ensureDB();
  const found = db.users.find((u) => u.role === 'admin');
  const user = {
    ...(found || { id: 'ad-01', role: 'admin', name: 'Nguyễn Việt Hoàn', email: 'admin@statlens.edu.vn' }),
    githubHandle
  };
  setCurrentUser(user);
  addAuditLog(githubHandle, 'Đăng nhập Quản trị viên qua GitHub Demo');
  return user;
}

export function loginGuest() {
  const guest = {
    id: 'guest',
    role: 'guest',
    name: 'Khách tham quan'
  };
  setCurrentUser(guest);
  return guest;
}

export function requireRole(allowedRoles) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = resolvePath('login.html');
    return null;
  }
  if (!allowedRoles.includes(user.role)) {
    window.location.href = resolvePath('403.html');
    return null;
  }
  return user;
}
