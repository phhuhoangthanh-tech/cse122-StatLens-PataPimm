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
  Array.from({ length: 8 }, (_, n) => n + 1).forEach((i) => {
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
  });
  return map;
}

const RENAMED_OBJECTIVES = { 'ch5.difference': 'ch5.two-sample-diff', 'ch7.hypothesis-logic': 'ch7.logic' };

export function normalizeLensState(rawLens) {
  const src = rawLens && typeof rawLens === 'object' ? rawLens : {};
  const lessons = src.lessons && typeof src.lessons === 'object' && !Array.isArray(src.lessons)
    ? { ...src.lessons }
    : {};
  const attempts = Array.isArray(src.attempts) ? [...src.attempts] : [];
  const reviewQueue = Array.isArray(src.reviewQueue) ? [...src.reviewQueue] : [];
  const exposures = src.exposures && typeof src.exposures === 'object' && !Array.isArray(src.exposures)
    ? { ...src.exposures }
    : {};
  const chapterModes = src.chapterModes && typeof src.chapterModes === 'object' && !Array.isArray(src.chapterModes)
    ? { ...src.chapterModes }
    : {};
  // Lượt ôn đã gán đề nào: tải lại hoặc mở thẻ thứ hai vẫn ra đúng đề đó.
  const reviews = src.reviews && typeof src.reviews === 'object' && !Array.isArray(src.reviews)
    ? Object.fromEntries(Object.entries(src.reviews).slice(-60))
    : {};
  const lastLocation = src.lastLocation && typeof src.lastLocation === 'object' && !Array.isArray(src.lastLocation)
    ? { ...src.lastLocation }
    : {};
  // Adaptive Solve: trạng thái luyện từng câu theo bài. Hồ sơ cũ chưa có thì là đối tượng rỗng.
  const adaptive = src.adaptive && typeof src.adaptive === 'object' && !Array.isArray(src.adaptive)
    ? { ...src.adaptive }
    : {};
  const schedules = src.schedules && typeof src.schedules === 'object' && !Array.isArray(src.schedules)
    ? { ...src.schedules }
    : {};
  // Hai câu checkpoint từng ghi mã mục tiêu không thuộc bài nào: chuyển lịch cũ sang mã đúng, không bỏ.
  Object.entries(RENAMED_OBJECTIVES).filter(([old]) => schedules[old]).forEach(([old, id]) => {
    const pair = [schedules[id], schedules[old]].filter(Boolean);
    schedules[id] = { ...(pair.find((s) => s.needsRepair) || pair[0]), objectiveId: id };
    delete schedules[old];
  });
  return {
    version: 2,
    reviewPolicyVersion: V6_REVIEW_POLICY_VERSION,
    lessons,
    attempts: attempts.slice(0, 400),
    reviewQueue: reviewQueue.slice(0, 120),
    exposures,
    chapterModes,
    lastLocation,
    reviews,
    adaptive,
    schedules
  };
}

function hydrateSeedProgress(rawSeed, chapters = []) {
  const baseMap = createEmptyChapterMap(chapters);
  const cp = {};
  Array.from({ length: 8 }, (_, n) => n + 1).forEach((i) => {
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
  });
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
      // Bản lưu cũ còn thẻ thiếu điều kiện “không lặp”: chỉ sửa đúng câu chữ cũ của bộ mẫu.
      const card = db.flashcards?.find((f) => f.id === 'fc-1-6');
      if (card?.back.startsWith('Chỉnh hợp A(n,k)')) {
        const fresh = (await fetchSeedJson()).flashcards.find((f) => f.id === card.id);
        Object.assign(card, fresh);
        saveDBSync(db);
      }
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
  localStorage.removeItem('statlens_drafts_v1');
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
  const raw = localStorage.getItem(PROGRESS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // fall through
    }
  }
  return ensureProgressSeeded(getDBSync() || {});
}

/** Trả false khi trình duyệt từ chối ghi (đầy bộ nhớ, bị chặn) để nơi gọi báo cho người học. */
function saveProgressMap(map) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    return true;
  } catch (error) {
    console.error('Không lưu được tiến độ:', error);
    return false;
  }
}

export function getStudentProgress(studentId) {
  const sid = resolveTargetStudentId(studentId);
  const map = getProgressMap();
  // Chỉ đọc kho dữ liệu mẫu khi phải khởi tạo: hàm này chạy hàng chục lần mỗi lần mở bài.
  if (map[sid]?.chapterProgress && map[sid].lens) return map[sid];
  const db = getDBSync();
  if (!map[sid]) {
    const demoSeed = db?.demoStudentProgress?.[sid];
    map[sid] = hydrateSeedProgress(demoSeed || { unlockedChapter: 1 }, db?.chapters || []);
    saveProgressMap(map);
  } else {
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
  return saveProgressMap(map);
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

/**
 * V6 Spaced Retention Scheduler (D0 → D+1 → D+3 → D+7 → D+14 → D+30).
 * Khoảng nhảy giữa các mốc: [1, 2, 4, 7, 16] ngày theo lịch địa phương (local calendar day).
 * Có thể truyền `now` giả lập trong unit test (không bao giờ sửa đồng hồ thiết bị người dùng).
 */
export const V6_REVIEW_POLICY_VERSION = 'v6-1-3-7-14-30';
export const V6_REVIEW_INTERVALS = [1, 2, 4, 7, 16];
export const V6_MILESTONE_LABELS = ['D+1', 'D+3', 'D+7', 'D+14', 'D+30'];

export function toLocalDateKey(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addLocalDays(dateKey, days) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const dt = new Date(y, m - 1, d + Number(days || 0));
  return toLocalDateKey(dt);
}

/**
 * Cập nhật lịch ôn tập cho 1 objective (pure function, deterministic).
 * - Luyện tập trước ngày đến hạn không tăng stage / không đẩy dueDate.
 * - Trễ hạn vẫn chỉ tăng đúng 1 stage, mốc tiếp theo tính từ ngày ôn đạt thực tế.
 * - Không tăng 2 stage trong cùng một ngày dương lịch.
 * - Sai ở kỳ đến hạn mở trạng thái needsRepair, giữ lịch sử và reset stage = 0 khi re-verify độc lập.
 * - Khi đang paused không tạo tiến độ giả.
 */
export function updateObjectiveSchedule(prevState, {
  isCorrect,
  wasIndependent,
  now = new Date(),
  objectiveId = '',
  lessonId = '',
  chapterId = 0,
  misconceptionId = ''
} = {}) {
  const today = toLocalDateKey(now);
  const base = prevState ? { ...prevState } : null;
  if (base?.paused) return base;

  const meta = {
    objectiveId: objectiveId || base?.objectiveId || '',
    lessonId: lessonId || base?.lessonId || '',
    chapterId: Number(chapterId) || base?.chapterId || 0,
    reviewPolicyVersion: V6_REVIEW_POLICY_VERSION
  };

  if (!isCorrect) {
    return {
      ...base,
      ...meta,
      reviewStage: base ? (base.reviewStage || 0) : 0,
      enrolledAt: base?.enrolledAt || null,
      lastQualifiedSuccessAt: base?.lastQualifiedSuccessAt || null,
      lastReviewedAt: today,
      nextDueDate: base?.nextDueDate || today,
      deferredUntil: null,
      paused: false,
      needsRepair: true,
      resetOnNextIndependent: true,
      misconceptionId: misconceptionId || base?.misconceptionId || '',
      status: 'needsRepair'
    };
  }

  if (!wasIndependent) {
    if (!base) {
      return {
        ...meta,
        reviewStage: 0,
        enrolledAt: null,
        lastQualifiedSuccessAt: null,
        lastPracticedAt: today,
        lastReviewedAt: today,
        nextDueDate: null,
        paused: false,
        needsRepair: false,
        resetOnNextIndependent: false,
        status: 'guided'
      };
    }
    return {
      ...base,
      ...meta,
      lastPracticedAt: today,
      lastReviewedAt: today
    };
  }

  // Đúng ĐỘC LẬP: lần đầu ghi danh hoặc xác nhận lại sau khi sửa lỗi (needsRepair)
  if (!base || !base.enrolledAt || base.resetOnNextIndependent) {
    return {
      ...base,
      ...meta,
      reviewStage: 0,
      enrolledAt: base?.enrolledAt || today,
      lastQualifiedSuccessAt: today,
      lastReviewedAt: today,
      lastAdvancedDate: today,
      nextDueDate: addLocalDays(today, V6_REVIEW_INTERVALS[0]),
      paused: false,
      needsRepair: false,
      resetOnNextIndependent: false,
      misconceptionId: '',
      status: 'scheduled'
    };
  }

  // Đã đạt duy trì D+30 hoặc luyện sớm trước ngày đến hạn hoặc đã tăng bậc trong cùng ngày
  if (base.status === 'retained' || !base.nextDueDate || today < base.nextDueDate || base.lastAdvancedDate === today) {
    return {
      ...base,
      ...meta,
      lastPracticedAt: today
    };
  }

  // Đúng độc lập vào hoặc sau ngày đến hạn -> tăng đúng 1 bậc
  const nextStage = Math.min(V6_REVIEW_INTERVALS.length, (base.reviewStage || 0) + 1);
  const retained = nextStage >= V6_REVIEW_INTERVALS.length;
  return {
    ...base,
    ...meta,
    reviewStage: nextStage,
    lastQualifiedSuccessAt: today,
    lastReviewedAt: today,
    lastAdvancedDate: today,
    nextDueDate: retained ? null : addLocalDays(today, V6_REVIEW_INTERVALS[nextStage]),
    retainedAt: retained ? today : (base.retainedAt || null),
    paused: false,
    needsRepair: false,
    resetOnNextIndependent: false,
    misconceptionId: '',
    status: retained ? 'retained' : 'scheduled'
  };
}

/** Hàng đợi ôn hôm nay: mục needsRepair và quá hạn lâu nhất trước. Mặc định 5 mục; `limit: Infinity` để đếm đủ. */
export function getDueReviewQueue(progress, { now = new Date(), limit = 5 } = {}) {
  const lens = normalizeLensState(progress?.lens);
  const today = toLocalDateKey(now);
  const cap = Math.max(1, Number(limit) || 5);
  const due = Object.values(lens.schedules || {})
    .filter((s) => s && !s.paused && s.status !== 'retained' && (s.needsRepair || (s.nextDueDate && s.nextDueDate <= today)))
    .filter((s) => !(s.deferredUntil > today))
    .sort((a, b) => {
      if (Boolean(b.needsRepair) !== Boolean(a.needsRepair)) return a.needsRepair ? -1 : 1;
      const da = a.nextDueDate || '9999-12-31';
      const db = b.nextDueDate || '9999-12-31';
      if (da !== db) return da.localeCompare(db);
      return (a.chapterId || 0) - (b.chapterId || 0);
    });
  return due.slice(0, cap);
}

export function setObjectiveReviewPaused(objectiveId, paused, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' || !objectiveId) return null;
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  if (!p.lens.schedules[objectiveId]) return null;
  p.lens.schedules[objectiveId].paused = Boolean(paused);
  saveStudentProgress(sid, p);
  return p.lens.schedules[objectiveId];
}

export function deferObjectiveReview(objectiveId, days = 1, studentId, now = new Date()) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' || !objectiveId) return null;
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const rec = p.lens.schedules[objectiveId];
  if (!rec) return null;
  rec.nextDueDate = addLocalDays(toLocalDateKey(now), Math.max(1, Number(days) || 1));
  // Bài cần sửa luôn nằm trong hàng đợi, nên phải ghi riêng ngày hoãn.
  rec.deferredUntil = rec.nextDueDate;
  saveStudentProgress(sid, p);
  return rec;
}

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

/** Ghi trạng thái chế độ học ('deep' | 'exam') và vị trí bài đang học theo chương. */
export function getCurriculumMode(chapterId, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return 'deep';
  const p = getStudentProgress(sid);
  const mode = p?.lens?.chapterModes?.[String(chapterId)];
  return mode === 'exam' ? 'exam' : 'deep';
}

export function setCurriculumMode(chapterId, mode, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return 'deep';
  const safe = mode === 'exam' ? 'exam' : 'deep';
  const p = getStudentProgress(sid);
  if (p.lens.chapterModes?.[String(chapterId)] === safe) return safe;
  p.lens = normalizeLensState(p.lens);
  p.lens.chapterModes[String(chapterId)] = safe;
  saveStudentProgress(sid, p);
  return safe;
}

export function getLastMicroLesson(chapterId, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return null;
  const p = getStudentProgress(sid);
  return p?.lens?.lastLocation?.[String(chapterId)] || null;
}

export function setLastMicroLesson(chapterId, lessonId, step = 'L', studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return null;
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  p.lens.lastLocation[String(chapterId)] = {
    lessonId: String(lessonId || ''),
    step: ['L', 'E', 'N', 'S'].includes(step) ? step : 'L',
    updatedAt: new Date().toISOString()
  };
  saveStudentProgress(sid, p);
  return p.lens.lastLocation[String(chapterId)];
}

/** Ghi nhận chỉ lượt mở xem (visitedAt) — KHÔNG bao giờ tự đánh dấu hoàn thành hay hiểu. */
export function recordLensVisit(lessonId, step, studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;
  if (!lessonId || !['L', 'E', 'N', 'S'].includes(step)) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const prev = p.lens.lessons[lessonId] || { steps: {}, updatedAt: null };
  const curStep = prev.steps?.[step] || {};
  prev.steps = {
    ...(prev.steps || {}),
    [step]: {
      ...curStep,
      status: curStep.status || 'visited',
      visitedAt: curStep.visitedAt || new Date().toISOString()
    }
  };
  prev.updatedAt = new Date().toISOString();
  p.lens.lessons[lessonId] = prev;
  saveStudentProgress(sid, p);
  return prev;
}

/** Ghi nhận đã tiếp xúc (mở gợi ý / xem lời giải / đã nộp trước đó) — bền vững qua reload & đổi chế độ. */
export function recordItemExposure(itemId, variantId = 'v1', reason = 'hint', studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;
  if (!itemId) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const key = `${itemId}::${variantId || 'v1'}`;
  const cur = p.lens.exposures[key] || { reasons: [], firstExposedAt: new Date().toISOString() };
  if (!cur.reasons.includes(reason)) cur.reasons.push(reason);
  cur.lastExposedAt = new Date().toISOString();
  p.lens.exposures[key] = cur;
  saveStudentProgress(sid, p);
  return cur;
}

export function getItemExposure(itemId, variantId = 'v1', studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return null;
  const p = getStudentProgress(sid);
  return p?.lens?.exposures?.[`${itemId}::${variantId || 'v1'}`] || null;
}

/** Ghi bằng chứng thực sự cho từng bước L/E/N/S (chỉ gọi khi người học nộp sản phẩm/quan sát/kiểm tra). */
export function recordLensStep(lessonId, step, payload = {}, studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;
  if (!lessonId || !['L', 'E', 'N', 'S'].includes(step)) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const prev = p.lens.lessons[lessonId] || { steps: {}, updatedAt: null };
  const nowIso = new Date().toISOString();
  prev.steps = {
    ...(prev.steps || {}),
    [step]: {
      ...(prev.steps?.[step] || {}),
      ...payload,
      status: payload.status || 'evidence_submitted',
      evidenceSubmittedAt: nowIso
    }
  };
  prev.updatedAt = nowIso;
  p.lens.lessons[lessonId] = prev;
  p.lastStudiedAt = nowIso;
  saveStudentProgress(sid, p);
  return p.lens.lessons[lessonId];
}

/**
 * Ghi một lượt làm câu hỏi LENS / Ôn thi / Chuyển giao theo state machine V4:
 * - Tách firstSubmission, exposureBeforeSubmit, variantId, assistanceFlags.
 * - wasIndependent chỉ true khi: firstSubmission && !exposureBeforeSubmit && hintCount === 0 && không có assistanceFlags.
 * - Khi sai, ghi Error DNA có misconceptionId và xếp lịch ôn 1-3-7 ngày.
 * - Không cho phép tự tăng bậc review nếu lần đúng không độc lập (ví dụ bấm lại sau khi xem lời giải).
 */
export function recordLensAttempt({
  attemptId = '',
  lessonId,
  /** Bài mà lịch ôn trỏ tới, khi lượt làm thuộc checkpoint hoặc đề thi chứ không thuộc một bài. */
  scheduleLessonId = '',
  chapterId,
  objectiveId = '',
  questionId,
  variantId = 'v1',
  choiceId = '',
  isCorrect,
  misconceptionId = '',
  errorType = 'Sai suy luận',
  hintCount = 0,
  assistanceFlags = [],
  wasIndependent = null,
  isTransfer = false,
  mode = 'deep',
  detail = '',
  topic = '',
  rubric = null,
  reasoning = null,
  /** Mã lỗi của Adaptive Solve; trống khi chưa đủ căn cứ. */
  errorCode = '',
  /** Đúng nhưng chưa tạm đạt: ghi lượt làm, chưa đưa vào lịch nhớ lại. */
  holdSchedule = false,
  /** Trạng thái Adaptive Solve của bài, ghi cùng một lần với lượt làm để không lệch nhau. */
  adaptive = null,
  nowOverride = null
}, studentId, { allowGuestPersist = false } = {}) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest' && !allowGuestPersist) return null;

  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  if (attemptId && p.lens.attempts.some((a) => a.id === attemptId)) {
    return p.lens.attempts.find((a) => a.id === attemptId);
  }

  const now = nowOverride ? new Date(nowOverride).getTime() : Date.now();
  const nowIso = new Date(now).toISOString();
  const expKey = `${questionId}::${variantId || 'v1'}`;
  const priorExposure = p.lens.exposures[expKey] || null;
  const priorOnVariant = p.lens.attempts.some((a) => a.questionId === questionId && (a.variantId || 'v1') === (variantId || 'v1'));
  const firstSubmission = !priorOnVariant;
  const exposureBeforeSubmit = Boolean(priorExposure);
  const hints = Math.max(0, Number(hintCount) || 0);
  const flags = Array.isArray(assistanceFlags) ? [...assistanceFlags] : [];
  if (hints > 0 && !flags.includes('hint')) flags.push('hint');
  if (exposureBeforeSubmit && !flags.includes('exposed')) flags.push('exposed');

  // Quy tắc độc lập V4: bắt buộc lần đầu nộp biến thể này, chưa lộ gợi ý/lời giải trước đó
  const computedIndependent = firstSubmission && !exposureBeforeSubmit && hints === 0 && flags.length === 0;
  const independent = wasIndependent === false ? false : computedIndependent;

  const attempt = {
    id: attemptId || `att-${now}-${Math.floor(Math.random() * 10000)}`,
    schemaVersion: 2,
    lessonId: String(lessonId || ''),
    chapterId: Number(chapterId) || 0,
    objectiveId: String(objectiveId || ''),
    questionId: String(questionId || ''),
    variantId: String(variantId || 'v1'),
    choiceId: String(choiceId || ''),
    mode: mode === 'exam' ? 'exam' : 'deep',
    isCorrect: Boolean(isCorrect),
    misconceptionId: isCorrect ? '' : String(misconceptionId || ''),
    errorType: isCorrect ? '' : String(errorType || 'Sai suy luận'),
    hintCount: hints,
    assistanceFlags: flags,
    firstSubmission,
    exposureBeforeSubmit,
    wasIndependent: independent,
    isTransfer: Boolean(isTransfer),
    ...(rubric ? { rubric } : {}),
    ...(errorCode ? { errorCode: String(errorCode) } : {}),
    // Lời giải thích tự do chưa được ai chấm: lưu riêng, không tham gia tính độc lập hay mastery.
    ...(reasoning ? { reasoning: { status: reasoning.status, text: String(reasoning.text || '').slice(0, 600) } } : {}),
    timestamp: nowIso
  };
  p.lens.attempts.unshift(attempt);
  p.lens.attempts = p.lens.attempts.slice(0, 400);

  // Sau khi đã nộp biến thể này một lần, đánh dấu đã tiếp xúc để lần bấm thứ hai không bị tính là độc lập
  const expRec = p.lens.exposures[expKey] || { reasons: [], firstExposedAt: nowIso };
  if (!expRec.reasons.includes('submitted')) expRec.reasons.push('submitted');
  expRec.lastExposedAt = nowIso;
  p.lens.exposures[expKey] = expRec;

  if (!isCorrect) {
    p.errorRecords = p.errorRecords || [];
    // Một lượt sai nhiều loại (nối bằng ' · ') thành nhiều bản ghi để thống kê từng loại.
    attempt.errorType.split(' · ').forEach((type, i) => p.errorRecords.unshift({
      id: i ? `err-${now}-${i}` : `err-${now}`,
      chapterId: attempt.chapterId,
      topic: topic || `Chương ${attempt.chapterId}`,
      type,
      misconceptionId: attempt.misconceptionId,
      questionId: attempt.questionId,
      variantId: attempt.variantId,
      lessonId: attempt.lessonId,
      detail: detail || 'Chọn phương án chưa chính xác trong hoạt động LENS.',
      timestamp: new Date(now).toLocaleString('vi-VN')
    }));

    const existing = p.lens.reviewQueue.find((r) => r.questionId === attempt.questionId || (attempt.misconceptionId && r.misconceptionId === attempt.misconceptionId));
    const stage = existing ? Math.min(REVIEW_INTERVAL_DAYS.length - 1, (existing.stage || 0)) : 0;
    const dueAt = new Date(now + REVIEW_INTERVAL_DAYS[stage] * 86400000).toISOString();
    if (existing) {
      existing.dueAt = dueAt;
      existing.chapterId = attempt.chapterId;
      existing.lessonId = attempt.lessonId;
      existing.resolved = false;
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
        resolved: false,
        updatedAt: nowIso
      });
    }
  } else if (independent) {
    // Chỉ nâng bậc review khi đúng ĐỘC LẬP trên biến thể chưa tiếp xúc
    const item = p.lens.reviewQueue.find((r) => !r.resolved && (r.questionId === attempt.questionId || (attempt.objectiveId && r.objectiveId === attempt.objectiveId)));
    if (item) {
      item.stage = (item.stage || 0) + 1;
      if (item.stage >= REVIEW_INTERVAL_DAYS.length) {
        item.resolved = true;
      } else {
        item.dueAt = new Date(now + REVIEW_INTERVAL_DAYS[item.stage] * 86400000).toISOString();
      }
      item.updatedAt = nowIso;
    }
  }

  if (adaptive) p.lens.adaptive[attempt.lessonId] = adaptive;
  if (attempt.objectiveId && !holdSchedule) {
    p.lens.schedules[attempt.objectiveId] = updateObjectiveSchedule(p.lens.schedules[attempt.objectiveId], {
      isCorrect: attempt.isCorrect,
      wasIndependent: attempt.wasIndependent,
      now: new Date(now),
      objectiveId: attempt.objectiveId,
      lessonId: scheduleLessonId || attempt.lessonId,
      chapterId: attempt.chapterId,
      misconceptionId: attempt.misconceptionId
    });
  }

  p.lastStudiedAt = nowIso;
  return saveStudentProgress(sid, p) ? attempt : null;
}

/** Trạng thái luyện từng câu của một bài; null khi chưa có. */
export function getAdaptive(lessonId, studentId) {
  const sid = resolveTargetStudentId(studentId);
  return sid === 'guest' ? null : getStudentProgress(sid)?.lens?.adaptive?.[lessonId] || null;
}

export function saveAdaptive(lessonId, state, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return false;
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  p.lens.adaptive[lessonId] = state;
  return saveStudentProgress(sid, p);
}

/** Đề đã gán cho một lượt ôn; lần đầu gọi thì gán bằng `choose()` rồi giữ nguyên. */
export function assignReview(attemptId, choose, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return choose();
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  if (!p.lens.reviews[attemptId]) {
    p.lens.reviews[attemptId] = choose();
    saveStudentProgress(sid, p);
  }
  return p.lens.reviews[attemptId];
}

/* ---------- Bản nháp bài S (chưa nộp nên không phải bằng chứng) ---------- */

const DRAFT_KEY = 'statlens_drafts_v1';
const readDrafts = () => {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; }
};
const writeDrafts = (all) => {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(all)); } catch { /* không lưu được nháp: bài vẫn làm được */ }
};

export function getDrafts(studentId) {
  const own = readDrafts()[resolveTargetStudentId(studentId)];
  return own && typeof own === 'object' ? own : {};
}

/** `draft` = { lessonId, chapterId, href, values, locked }; null để xóa sau khi nộp. */
export function saveDraft(itemKey, draft, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const { [itemKey]: _old, ...rest } = getDrafts(sid);
  writeDrafts({ ...readDrafts(), [sid]: draft ? { ...rest, [itemKey]: { ...draft, at: new Date().toISOString() } } : rest });
}

/** Người học tự khai đã đối chiếu lý do; không phải điểm và không đổi trạng thái nào khác. */
export function recordSelfCheck(attemptId, checked, studentId) {
  const sid = resolveTargetStudentId(studentId);
  if (sid === 'guest') return null;
  const p = getStudentProgress(sid);
  p.lens = normalizeLensState(p.lens);
  const attempt = p.lens.attempts.find((a) => a.id === attemptId);
  if (!attempt) return null;
  attempt.selfCheck = Boolean(checked);
  saveStudentProgress(sid, p);
  return attempt;
}

/** Tổng hợp minh chứng năng lực V4: không nâng cấp bấm lại thành độc lập; tách dữ liệu legacy chưa xác minh. */
export function getLensEvidenceSummary(progress) {
  const lens = normalizeLensState(progress?.lens);
  const attempts = lens.attempts;
  const byQuestion = new Map();
  let legacyUnverified = 0;

  // Duyệt từ cũ đến mới để xác định đúng lần nộp đầu tiên trên từng câu/biến thể
  [...attempts].reverse().forEach((a) => {
    if (!a.questionId) return;
    const isV2 = a.schemaVersion >= 2;
    if (!isV2) legacyUnverified++;
    const key = `${a.questionId}::${a.variantId || 'v1'}`;
    const prev = byQuestion.get(key);
    const qualifiedIndependent = isV2
      ? Boolean(a.isCorrect && a.wasIndependent && a.firstSubmission && !a.exposureBeforeSubmit)
      : false;
    byQuestion.set(key, {
      questionId: a.questionId,
      variantId: a.variantId || 'v1',
      chapterId: a.chapterId,
      isTransfer: Boolean(a.isTransfer),
      everIndependentCorrect: (prev?.everIndependentCorrect || false) || qualifiedIndependent,
      latestCorrect: Boolean(a.isCorrect),
      isLegacy: !isV2,
      attempts: (prev?.attempts || 0) + 1
    });
  });

  let independentCorrect = 0;
  let hintedCorrect = 0;
  let needsSupport = 0;
  let transferPassed = 0;
  let transferTried = 0;

  byQuestion.forEach((q) => {
    if (q.isTransfer) transferTried++;
    if (q.everIndependentCorrect) {
      independentCorrect++;
      if (q.isTransfer) transferPassed++;
    } else if (q.latestCorrect) {
      hintedCorrect++;
    } else {
      needsSupport++;
    }
  });

  const activeReviews = lens.reviewQueue.filter((r) => !r.resolved);
  const dueObjectives = getDueReviewQueue({ lens }, { limit: Infinity });
  const retainedObjectives = Object.values(lens.schedules || {}).filter((s) => s?.status === 'retained').length;
  const lessonsStarted = Object.keys(lens.lessons).length;
  const lessonsCompleted = Object.values(lens.lessons).filter((l) =>
    ['L', 'E', 'N', 'S'].every((st) => l.steps?.[st]?.status === 'evidence_submitted' || l.steps?.[st]?.status === 'verified')
  ).length;

  return {
    evaluatedQuestions: byQuestion.size,
    totalAttempts: attempts.length,
    independentCorrect,
    hintedCorrect,
    needsSupport,
    transferPassed,
    transferTried,
    legacyUnverified,
    lessonsStarted,
    lessonsCompleted,
    activeReviews,
    dueObjectives,
    retainedObjectives,
    schedules: lens.schedules
  };
}

/** Xuất nhật ký thử nghiệm LENS ẩn danh (không PII) dạng CSV V3 an toàn. */
export function exportAnonymizedPilotCSV(progress, anonCode = 'ANON-001') {
  const lens = normalizeLensState(progress?.lens);
  const headers = [
    'anon_id', 'schema_version', 'timestamp', 'mode', 'lesson_id', 'chapter_id', 'objective_id',
    'question_id', 'variant_id', 'is_correct', 'first_submission', 'exposure_before_submit',
    'was_independent', 'hint_count', 'is_transfer', 'misconception_id', 'error_type', 'review_policy'
  ];
  const rows = lens.attempts.map((a) => [
    anonCode, a.schemaVersion || 1, a.timestamp, a.mode || 'deep', a.lessonId, a.chapterId, a.objectiveId,
    a.questionId, a.variantId || 'v1', a.isCorrect ? 1 : 0, a.firstSubmission ? 1 : 0,
    a.exposureBeforeSubmit ? 1 : 0, a.wasIndependent ? 1 : 0, a.hintCount,
    a.isTransfer ? 1 : 0, a.misconceptionId, a.errorType, V6_REVIEW_POLICY_VERSION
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
