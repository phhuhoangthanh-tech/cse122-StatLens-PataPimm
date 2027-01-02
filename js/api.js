/**
 * StatLens Data & Persistence Service (js/api.js)
 * Tầng trừu tượng dữ liệu sử dụng LocalStorage + db.json.
 * Kiến trúc tách biệt giúp dễ dàng thay thế bằng REST API trong tương lai.
 */

import {
  ACTIONS,
  assertCan,
  can,
  explainPermission,
  guardPage,
  getOwnedClassIds,
  filterClassesForLecturer,
  filterStudentsForLecturer
} from './permissions.js';
import { applyDoctorFixes, buildDemoCorruptions } from './modules/data-doctor.js';
import { generateVariantExam, gradeVariantExam, generateSyntheticClass } from './modules/analytics-math.js';
import { buildCoursePackageObject, isIdbUrl } from './modules/lecturer-content-io.js';

export {
  ACTIONS,
  assertCan,
  can,
  explainPermission,
  getOwnedClassIds,
  filterClassesForLecturer,
  filterStudentsForLecturer
};

const DB_KEY = 'statlens_db_v3';
const AUTH_KEY = 'statlens_auth_v2';
const PROGRESS_KEY = 'statlens_progress_v2';
export const CURRENT_SCHEMA_VERSION = 3;

const DEFAULT_DISTRIBUTIONS = Object.freeze({
  normal: true,
  binomial: true,
  poisson: true,
  t: true,
  chisquare: true
});

export const DEFAULT_MENTOR_ENDPOINT = 'https://statlens-mentor-proxy.statlens-patapimm.workers.dev';

export const DEFAULT_CLASS_FEATURES = Object.freeze({
  G1: true,
  G2: true,
  G3: true,
  G4: true,
  G5: true
});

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
  if (/^(https?|blob|idb):\/\//i.test(relativePath)) return relativePath;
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
    lens: normalizeLensState(rawSeed?.lens),
    foundation: { ...rawSeed?.foundation }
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
  saveProgressMap(seeded);
  return seeded;
}

/**
 * Chuyển đổi cấu trúc dữ liệu LocalStorage cũ (v1 -> v2) không làm mất dữ liệu sinh viên/lớp đã có.
 */
export function migrateDB(rawDb) {
  const db = rawDb && typeof rawDb === 'object' ? rawDb : {};
  const fromVersion = Number(db.schemaVersion) || 1;
  let changed = false;

  db.meta = db.meta && typeof db.meta === 'object'
    ? db.meta
    : { appName: 'StatLens', slogan: 'Học thống kê bằng cách nhìn, thực hành và khám phá.' };
  db.users = Array.isArray(db.users) ? db.users : [];
  db.classes = Array.isArray(db.classes) ? db.classes : [];
  db.chapters = Array.isArray(db.chapters) ? db.chapters : [];
  db.datasets = Array.isArray(db.datasets) ? db.datasets : [];
  db.detectiveMissions = Array.isArray(db.detectiveMissions) ? db.detectiveMissions : [];
  db.flashcards = Array.isArray(db.flashcards) ? db.flashcards : [];
  db.quizzes = Array.isArray(db.quizzes) ? db.quizzes : [];
  db.demoStudentProgress = db.demoStudentProgress && typeof db.demoStudentProgress === 'object' ? db.demoStudentProgress : {};
  db.notifications = Array.isArray(db.notifications) ? db.notifications : [];
  db.chapterQuestions = Array.isArray(db.chapterQuestions) ? db.chapterQuestions : [];
  db.submissions = Array.isArray(db.submissions) ? db.submissions : [];
  db.attendanceRecords = Array.isArray(db.attendanceRecords) ? db.attendanceRecords : [];
  db.examActivities = Array.isArray(db.examActivities) ? db.examActivities : [];
  db.auditLogs = Array.isArray(db.auditLogs) ? db.auditLogs : [];
  db.guestFeedback = Array.isArray(db.guestFeedback) ? db.guestFeedback : [];

  if (!db.systemConfig || typeof db.systemConfig !== 'object') {
    db.systemConfig = {
      distributions: { ...DEFAULT_DISTRIBUTIONS },
      mentor: { enabled: true, endpoint: DEFAULT_MENTOR_ENDPOINT, updatedAt: '' },
      updatedAt: new Date().toLocaleString('vi-VN')
    };
    changed = true;
  } else {
    db.systemConfig.distributions = { ...DEFAULT_DISTRIBUTIONS, ...(db.systemConfig.distributions || {}) };
    if (!db.systemConfig.mentor || typeof db.systemConfig.mentor !== 'object') {
      db.systemConfig.mentor = { enabled: true, endpoint: DEFAULT_MENTOR_ENDPOINT, updatedAt: '' };
      changed = true;
    } else if (!db.systemConfig.mentor.endpoint && !db.systemConfig.mentor.updatedAt) {
      db.systemConfig.mentor = { enabled: true, endpoint: DEFAULT_MENTOR_ENDPOINT, updatedAt: '' };
      changed = true;
    }
  }

  if (!db.featureFlagsByClass || typeof db.featureFlagsByClass !== 'object') {
    db.featureFlagsByClass = {};
    changed = true;
  }
  if (!Array.isArray(db.interventionNotes)) {
    db.interventionNotes = [];
    changed = true;
  }
  if (!Array.isArray(db.variantExams)) {
    db.variantExams = [];
    changed = true;
  }
  if (!Array.isArray(db.livePolls)) {
    db.livePolls = [];
    changed = true;
  }

  // Nâng cấp 1 lần từ v1 -> v2: bổ sung GV002 + lớp 23CT3 để kiểm chứng phạm vi lớp mà không ảnh hưởng GV001/23CT1/23CT2
  if (fromVersion < 2) {
    if (!db.users.some((u) => u.id === 'gv-02' || (u.role === 'lecturer' && String(u.code || '').toUpperCase() === 'GV002'))) {
      db.users.push({
        id: 'gv-02',
        role: 'lecturer',
        name: 'Trần Minh Tuấn',
        code: 'GV002',
        phone: '0987654321',
        department: 'Khoa Toán - Thống kê',
        email: 'tuan.tran@gv.edu.vn',
        status: 'active'
      });
    }
    if (!db.classes.some((c) => c.id === '23CT3')) {
      db.classes.push({
        id: '23CT3',
        name: 'Lớp 23CT3 - Xác suất Thống kê',
        lecturerId: 'gv-02',
        studentCount: 3,
        schedule: 'Thứ 6 (Tiết 7-9)'
      });
    }
    const extraStudents = [
      { id: 'sv-13', role: 'student', name: 'Lâm Gia Bảo', code: '23110301', className: '23CT3', email: 'giabao.23110301@sv.edu.vn', status: 'active', attendanceScore: 9.0, assignmentScore: 8.2, quizScore: 8.0 },
      { id: 'sv-14', role: 'student', name: 'Ngô Thanh Trúc', code: '23110312', className: '23CT3', email: 'thanhtruc.23110312@sv.edu.vn', status: 'active', attendanceScore: 7.5, assignmentScore: 6.4, quizScore: 5.8 },
      { id: 'sv-15', role: 'student', name: 'Tô Hoàng Nam', code: '23110324', className: '23CT3', email: 'hoangnam.23110324@sv.edu.vn', status: 'active', attendanceScore: 6.0, assignmentScore: 4.2, quizScore: 3.8 }
    ];
    extraStudents.forEach((sv) => {
      if (!db.users.some((u) => u.id === sv.id || u.code === sv.code)) {
        db.users.push(sv);
      }
    });
    if (!db.submissions.some((s) => s.id === 'sub-3')) {
      db.submissions.push({
        id: 'sub-3',
        studentId: 'sv-13',
        studentName: 'Lâm Gia Bảo',
        className: '23CT3',
        title: 'Bài tập Chương 2: Công thức Bayes lọc thư rác',
        answer: 'P(Spam|Alert) = (0.1*0.9) / (0.1*0.9 + 0.9*0.05) = 0.09 / 0.135 = 66.67%',
        submittedAt: '2026-12-03 18:10',
        status: 'pending',
        score: null,
        feedback: ''
      });
    }
    if (!db.attendanceRecords.some((a) => a.id === 'att-4')) {
      db.attendanceRecords.push({
        id: 'att-4',
        studentId: 'sv-13',
        studentName: 'Lâm Gia Bảo',
        studentCode: '23110301',
        className: '23CT3',
        session: 'Buổi 8 - Ước lượng tham số',
        time: '2026-12-02 13:15',
        ip: '14.161.44.91',
        gps: { lat: 10.7721, lng: 106.6982, distanceMeters: 12 },
        status: 'present',
        signal: 'normal',
        reviewNote: ''
      });
    }
    db.schemaVersion = 2;
    changed = true;
  }

  // Nâng cấp 1 lần từ v2 -> v3: gắn distractorMisconceptions mặc định cho câu hỏi, bổ sung mẫu G3 & mẫu A2 diff
  if ((Number(db.schemaVersion) || 1) < 3) {
    const defaultChapterDistractors = {
      1: { 1: 'union-double-count', 2: 'mutually-exclusive-vs-independent', 3: 'conditional-denominator' },
      2: { 1: 'bayes-inversion', 2: 'pmf-vs-pdf', 3: 'conditional-denominator' },
      3: { 1: 'pmf-vs-pdf', 2: 'sampling-vs-data-spread', 3: 'sample-vs-model' },
      4: { 1: 'sample-vs-model', 2: 'pmf-vs-pdf', 3: 'use-z-unknown-sigma' },
      5: { 1: 'sampling-vs-data-spread', 2: 'wrong-df-n', 3: 'sample-vs-model' },
      6: { 1: 'use-z-unknown-sigma', 2: 'wrong-df-n', 3: 'misread-ci' },
      7: { 1: 'misread-pvalue', 2: 'accept-h0-fallacy', 3: 'use-z-unknown-sigma' },
      8: { 1: 'extrapolation-causation', 2: 'mean-vs-prediction-interval', 3: 'misread-pvalue' }
    };
    (db.chapters || []).forEach((ch) => {
      const map = defaultChapterDistractors[ch.id] || { 1: 'bayes-inversion', 2: 'misread-pvalue', 3: 'mutually-exclusive-vs-independent' };
      (ch.exercises || []).forEach((ex) => {
        if (!ex.distractorMisconceptions) {
          ex.distractorMisconceptions = { ...map };
        }
      });
    });
    (db.quizzes || []).forEach((q) => {
      const map = defaultChapterDistractors[q.chapterId] || { 1: 'bayes-inversion', 2: 'misread-pvalue', 3: 'mutually-exclusive-vs-independent' };
      if (!q.distractorMisconceptions) {
        q.distractorMisconceptions = { ...map };
      }
    });

    // Mẫu lịch sử đề biến thể G3 (có thể chấm lại)
    if (!db.variantExams.length) {
      try {
        const sampleExam = generateVariantExam({ examCode: 'GK-2026-A', mssv: '23110123' });
        const sampleAns = {};
        sampleExam.questions.forEach((q, idx) => {
          sampleAns[q.id] = idx < 3 ? String(q.expectedAnswer) : String((q.expectedAnswer + 1.5).toFixed(2));
        });
        const graded = gradeVariantExam(sampleExam, sampleAns);
        db.variantExams.push({
          id: 'vex-demo-1',
          examCode: sampleExam.examCode,
          classId: '23CT1',
          mssv: '23110123',
          studentName: 'Hoàng Thanh Phú',
          seed: sampleExam.seed,
          templateIds: sampleExam.questions.map((q) => q.templateId),
          answers: sampleAns,
          score10: graded.score10,
          correctCount: graded.correctCount,
          totalQuestions: graded.totalQuestions,
          savedAt: '2026-12-20 09:30',
          savedBy: 'GV001'
        });
      } catch { /* ignore */ }
    }

    // Mẫu nhật ký quản trị có before/after để xem & hoàn tác ở A2
    if (!db.auditLogs.some((l) => l.undoable)) {
      db.auditLogs.unshift({
        id: 'log-demo-undo-1',
        time: '2026-12-21 14:20',
        isoTime: '2026-12-21T07:20:00.000Z',
        actor: 'statlens-admin-demo',
        actorRole: 'admin',
        action: 'Phân công giảng viên lớp 23CT3: Trần Minh Tuấn (GV002)',
        category: 'admin',
        entityType: 'class',
        entityId: '23CT3',
        before: { id: '23CT3', name: 'Lớp 23CT3 - Xác suất Thống kê', lecturerId: 'gv-01', studentCount: 3, schedule: 'Thứ 6 (Tiết 7-9)' },
        after: { id: '23CT3', name: 'Lớp 23CT3 - Xác suất Thống kê', lecturerId: 'gv-02', studentCount: 3, schedule: 'Thứ 6 (Tiết 7-9)' },
        undoable: true,
        undone: false
      });
    }

    db.schemaVersion = CURRENT_SCHEMA_VERSION;
    changed = true;
  }

  db.classes.forEach((c) => {
    if (c && c.id && !db.featureFlagsByClass[c.id]) {
      db.featureFlagsByClass[c.id] = { ...DEFAULT_CLASS_FEATURES };
      changed = true;
    }
  });

  return { db, changed };
}

export async function ensureDB() {
  const existing = localStorage.getItem(DB_KEY);
  if (existing) {
    try {
      const parsed = JSON.parse(existing);
      const { db, changed } = migrateDB(parsed);
      let dirty = changed;
      // Bản lưu cũ còn thẻ thiếu điều kiện “không lặp”: chỉ sửa đúng câu chữ cũ của bộ mẫu.
      const card = db.flashcards?.find((f) => f.id === 'fc-1-6');
      if (card?.back?.startsWith('Chỉnh hợp A(n,k)')) {
        const fresh = (await fetchSeedJson()).flashcards?.find((f) => f.id === card.id);
        if (fresh) {
          Object.assign(card, fresh);
          dirty = true;
        }
      }
      if (dirty) saveDBSync(db);
      ensureProgressSeeded(db);
      return db;
    } catch {
      localStorage.removeItem(DB_KEY);
    }
  }
  const seed = await fetchSeedJson();
  const { db } = migrateDB(seed);
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  ensureProgressSeeded(db);
  return db;
}

export function getDBSync() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const { db, changed } = migrateDB(parsed);
    if (changed) localStorage.setItem(DB_KEY, JSON.stringify(db));
    return db;
  } catch {
    return null;
  }
}

export function saveDBSync(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export async function resetDemoData(actorUser = null) {
  const user = actorUser || getCurrentUser();
  if (user && user.role !== 'guest') {
    // Trong demo: Admin luôn có quyền reset toàn hệ thống; Sinh viên/GV chỉ reset từ luồng cá nhân nếu không bị khóa chỉ đọc
    if (user._readOnly || user.impersonating) {
      assertCan(user, ACTIONS.MANAGE_SYSTEM_CONFIG);
    }
  }
  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(PROGRESS_KEY);
  localStorage.removeItem('statlens_drafts_v1');
  // Hội thoại Hỏi AI cũng là dữ liệu người học đã nhập.
  Array.from({ length: localStorage.length || 0 }, (_, i) => localStorage.key(i))
    .filter((key) => key.startsWith('statlens_chat:'))
    .forEach((key) => localStorage.removeItem(key));
  memorySeedCache = null;
  const seed = await fetchSeedJson();
  const { db } = migrateDB(seed);
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  ensureProgressSeeded(db);
  return db;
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
  const current = getCurrentUser();
  if (current && (current._readOnly || current.impersonating)) {
    // Chặn tuyệt đối ghi tiến độ khi Admin đang ở chế độ A1 chỉ đọc
    return;
  }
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

export function getRawProgressMap() {
  return getProgressMap();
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
    misconceptionId: m.misconceptionId || '',
    detail: m.detail,
    timestamp: new Date(now).toLocaleString('vi-VN')
  }));
  saveStudentProgress(sid, p);
  return p;
}

export function recordExerciseResult({ chapterId, topic, exerciseId, isCorrect, errorType, misconceptionId = '', detail, totalExercises }, studentId) {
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
      misconceptionId: misconceptionId || '',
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
  /** Lượt làm ở mốc nhớ lại, tách khỏi tự giải, gợi ý và chuyển giao. */
  recall = false,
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
    ...(recall ? { delayedRecall: true } : {}),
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

/* ---------- Materials Service (Stage 2 + IndexedDB Local PDF) ---------- */
function assertSafeMaterialUrl(url) {
  const trimmed = (url || '').trim();
  if (/^data:/i.test(trimmed)) {
    throw new Error('Không lưu file nhị phân (base64/data URL) vào LocalStorage. Hãy chọn file PDF bằng nút tải file (lưu IndexedDB) hoặc nhập đường dẫn/URL.');
  }
  if (/^(javascript|vbscript):/i.test(trimmed)) {
    throw new Error('Đường dẫn không hợp lệ.');
  }
  if (/^idb:/i.test(trimmed) && !isIdbUrl(trimmed)) {
    throw new Error('Mã tệp cục bộ IndexedDB không hợp lệ.');
  }
  return trimmed;
}

export function getChapterMaterials(chapterId, { includeDraft = false } = {}) {
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  const list = ch?.materials || [];
  return includeDraft ? list : list.filter((m) => m.status === 'published');
}

export function addChapterMaterial(chapterId, material, actor = 'Giảng viên', actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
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
  addAuditLog(actor, `Thêm tài liệu (${item.status === 'published' ? 'Xuất bản' : 'Nháp'}) vào ${ch.code}: ${item.title}`, { category: 'lecturer' });
  return item;
}

export function updateChapterMaterial(chapterId, materialId, patch, actor = 'Giảng viên', actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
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
  addAuditLog(actor, `Cập nhật tài liệu ${ch.code}: ${ch.materials[idx].title}`, { category: 'lecturer' });
  return ch.materials[idx];
}

export function deleteChapterMaterial(chapterId, materialId, actor = 'Giảng viên', actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch || !ch.materials) return false;
  const target = ch.materials.find((m) => m.id === materialId);
  ch.materials = ch.materials.filter((m) => m.id !== materialId);
  saveDBSync(db);
  if (target) addAuditLog(actor, `Xóa tài liệu khỏi ${ch.code}: ${target.title}`, { category: 'lecturer' });
  return true;
}

export function moveChapterMaterial(chapterId, materialId, direction, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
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
  if (user.role === 'lecturer') {
    const owned = new Set(getOwnedClassIds(user, db));
    const ownedStudentIds = new Set(
      (db.users || []).filter((u) => u.role === 'student' && owned.has(u.className)).map((u) => u.id)
    );
    return list.filter((n) => ownedStudentIds.has(n.studentId));
  }
  return list;
}

export function sendStudentNotification({ studentId, studentCode, studentName, title, message, senderName }, actorUser = null) {
  const db = getDBSync();
  if (!db) return null;
  const user = actorUser || getCurrentUser();
  const targetStudent = (db.users || []).find((u) => u.id === studentId);
  assertCan(user, ACTIONS.WRITE_STUDENT_REMINDER, { classId: targetStudent?.className, db });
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
  addAuditLog(senderName || 'Giảng viên', `Gửi nhắc nhở tới SV ${studentName} (${studentCode})`, { category: 'lecturer' });
  return item;
}

export function markNotificationRead(notifId) {
  const current = getCurrentUser();
  if (current && (current._readOnly || current.impersonating)) return;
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
  const user = getCurrentUser();
  if (user && user.role === 'student') {
    assertCan(user, ACTIONS.WRITE_STUDENT_PROGRESS, { studentId: studentId || user.id });
  }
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
  addAuditLog(studentName, `${type === 'confused' ? 'Báo chưa hiểu' : 'Đặt câu hỏi'} ở Chương ${chapterId}`, { category: 'student' });
  return item;
}

export function replyChapterQuestion(questionId, replyText, actor = 'Giảng viên', actorUser = null) {
  const db = getDBSync();
  if (!db || !db.chapterQuestions) return null;
  const q = db.chapterQuestions.find((x) => x.id === questionId);
  if (!q) return null;
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_QA_REPLY, { classId: q.className, db });
  q.reply = (replyText || '').trim();
  q.repliedAt = new Date().toLocaleString('vi-VN');
  saveDBSync(db);
  addAuditLog(actor, `Phản hồi thắc mắc Chương ${q.chapterId} của ${q.studentName}`, { category: 'lecturer' });
  return q;
}

export function updateChapterContent(chapterId, patch, actor = 'Giảng viên', actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_LESSON_CONTENT);
  const db = getDBSync();
  const ch = (db?.chapters || []).find((c) => c.id === Number(chapterId));
  if (!ch) return null;
  Object.assign(ch, patch);
  saveDBSync(db);
  addAuditLog(actor, `Cập nhật nội dung ${ch.code}`, { category: 'lecturer' });
  return ch;
}

/* ---------- Lecturer Protected Write Helpers (RBAC + Class Scope) ---------- */
export function createLecturerDataset({ name, description, values, unit = 'đơn vị' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_DATASETS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const item = {
    id: 'ds-' + Date.now(),
    name: String(name || '').trim(),
    description: String(description || '').trim(),
    unit,
    values: [...values],
    createdBy: user.code || user.id
  };
  db.datasets.unshift(item);
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Tạo bộ dữ liệu mẫu: ${item.name}`, { category: 'lecturer' });
  return item;
}

export function createLecturerExercise({ chapterId, question, options, correctIndex = 0, errorType = 'Sai suy luận', misconceptionId = '', distractorMisconceptions = null, explanation = '' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_EXERCISES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const cid = Number(chapterId);
  const newQ = {
    id: 'q-' + Date.now(),
    chapterId: cid,
    question: String(question || '').trim(),
    options: options.map((o) => String(o || '').trim()),
    correctIndex: Number(correctIndex) || 0,
    errorType: String(errorType || 'Sai suy luận'),
    misconceptionId: String(misconceptionId || ''),
    distractorMisconceptions: distractorMisconceptions && typeof distractorMisconceptions === 'object'
      ? { ...distractorMisconceptions }
      : { 1: misconceptionId || '', 2: misconceptionId || '', 3: misconceptionId || '' },
    explanation: String(explanation || '').trim(),
    createdBy: user.code || user.id
  };
  db.quizzes.unshift(newQ);
  const ch = (db.chapters || []).find((c) => c.id === cid);
  if (ch) {
    ch.exercises = ch.exercises || [];
    ch.exercises.push(newQ);
  }
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Thêm câu hỏi mới vào Chương ${cid}`, { category: 'lecturer' });
  return newQ;
}

export function updateLecturerExercise(quizId, patch = {}, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_EXERCISES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const idx = (db.quizzes || []).findIndex((q) => q.id === quizId);
  if (idx === -1) throw new Error('Không tìm thấy câu hỏi cần sửa.');
  const prev = db.quizzes[idx];
  const nextCid = patch.chapterId !== undefined ? Number(patch.chapterId) : prev.chapterId;
  const updated = {
    ...prev,
    chapterId: nextCid,
    question: patch.question !== undefined ? String(patch.question).trim() : prev.question,
    options: Array.isArray(patch.options) ? patch.options.map((o) => String(o || '').trim()) : prev.options,
    correctIndex: patch.correctIndex !== undefined ? (Number(patch.correctIndex) || 0) : prev.correctIndex,
    errorType: patch.errorType !== undefined ? String(patch.errorType || 'Sai suy luận') : prev.errorType,
    misconceptionId: patch.misconceptionId !== undefined ? String(patch.misconceptionId || '') : prev.misconceptionId,
    distractorMisconceptions: patch.distractorMisconceptions && typeof patch.distractorMisconceptions === 'object'
      ? { ...patch.distractorMisconceptions }
      : prev.distractorMisconceptions,
    explanation: patch.explanation !== undefined ? String(patch.explanation).trim() : prev.explanation,
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  db.quizzes[idx] = updated;
  (db.chapters || []).forEach((ch) => {
    if (!Array.isArray(ch.exercises)) return;
    ch.exercises = ch.exercises.filter((e) => e.id !== quizId);
    if (ch.id === nextCid) ch.exercises.push(updated);
  });
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Cập nhật câu hỏi ${quizId} (Chương ${nextCid})`, { category: 'lecturer' });
  return updated;
}

export function deleteLecturerExercise(quizId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_EXERCISES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const target = (db.quizzes || []).find((q) => q.id === quizId);
  if (!target) return false;
  db.quizzes = (db.quizzes || []).filter((q) => q.id !== quizId);
  (db.chapters || []).forEach((ch) => {
    if (Array.isArray(ch.exercises)) {
      ch.exercises = ch.exercises.filter((e) => e.id !== quizId);
    }
  });
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Xóa câu hỏi khỏi Chương ${target.chapterId}`, { category: 'lecturer' });
  return true;
}

export function bulkImportLecturerExercises(items = [], actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_EXERCISES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  if (!Array.isArray(items) || !items.length) {
    throw new Error('Không có câu hỏi hợp lệ để nhập.');
  }
  const baseTs = Date.now();
  const created = [];
  items.forEach((raw, idx) => {
    const cid = Number(raw.chapterId) || 1;
    const miscId = String(raw.misconceptionId || '').trim();
    const correctIdx = Number(raw.correctIndex) || 0;
    const newQ = {
      id: `q-${baseTs}-${idx}`,
      chapterId: cid,
      question: String(raw.question || '').trim(),
      options: (raw.options || []).map((o) => String(o || '').trim()),
      correctIndex: correctIdx,
      errorType: String(raw.errorType || 'Sai suy luận'),
      misconceptionId: miscId,
      distractorMisconceptions: raw.distractorMisconceptions && typeof raw.distractorMisconceptions === 'object'
        ? { ...raw.distractorMisconceptions }
        : Object.fromEntries([0, 1, 2, 3].filter((k) => k !== correctIdx).map((k) => [k, miscId])),
      explanation: String(raw.explanation || '').trim(),
      createdBy: user.code || user.id
    };
    db.quizzes.unshift(newQ);
    const ch = (db.chapters || []).find((c) => c.id === cid);
    if (ch) {
      ch.exercises = ch.exercises || [];
      ch.exercises.push(newQ);
    }
    created.push(newQ);
  });
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Nhập hàng loạt ${created.length} câu hỏi bài tập / đề thi`, { category: 'lecturer' });
  return created;
}

export function exportLecturerCoursePackage(actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  return buildCoursePackageObject(db, user.name || user.code || 'Giảng viên');
}

export function importLecturerCoursePackage(pkg, { mode = 'merge' } = {}, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.WRITE_MATERIALS);
  assertCan(user, ACTIONS.WRITE_EXERCISES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  if (!pkg || !Array.isArray(pkg.chapters) || !Array.isArray(pkg.quizzes)) {
    throw new Error('Gói học liệu không hợp lệ.');
  }

  let updatedChapters = 0;
  let addedMaterials = 0;
  pkg.chapters.forEach((inc) => {
    const ch = (db.chapters || []).find((c) => c.id === Number(inc.id));
    if (!ch) return;
    if (typeof inc.theory === 'string' && inc.theory.trim()) ch.theory = inc.theory;
    if (typeof inc.example === 'string' && inc.example.trim()) ch.example = inc.example;
    if (inc.openAt !== undefined) ch.openAt = String(inc.openAt || '');
    if (inc.dueAt !== undefined) ch.dueAt = String(inc.dueAt || '');

    const safeMats = (Array.isArray(inc.materials) ? inc.materials : []).map((m) => ({
      id: m.id || `mat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: String(m.title || '').trim(),
      type: ['pdf', 'video', 'note'].includes(m.type) ? m.type : 'note',
      url: m.type === 'note' ? String(m.url || '').trim() : assertSafeMaterialUrl(m.url),
      pages: Number(m.pages) || 0,
      status: m.status === 'draft' ? 'draft' : 'published',
      updatedAt: m.updatedAt || new Date().toLocaleString('vi-VN')
    })).filter((m) => m.title && m.url);

    if (mode === 'replace') {
      ch.materials = safeMats;
      addedMaterials += safeMats.length;
    } else {
      ch.materials = ch.materials || [];
      const existingKeys = new Set(ch.materials.map((x) => `${x.type}|${x.title}|${x.url}`));
      safeMats.forEach((m) => {
        const key = `${m.type}|${m.title}|${m.url}`;
        if (!existingKeys.has(key)) {
          ch.materials.push(m);
          existingKeys.add(key);
          addedMaterials++;
        }
      });
    }
    updatedChapters++;
  });

  const cleanQuizzes = pkg.quizzes
    .filter((q) => q && typeof q.question === 'string' && q.question.trim() && Array.isArray(q.options) && q.options.length === 4)
    .map((q, idx) => ({
      id: q.id || `q-pkg-${Date.now()}-${idx}`,
      chapterId: Math.max(1, Math.min(8, Number(q.chapterId) || 1)),
      question: q.question.trim(),
      options: q.options.map((o) => String(o || '').trim()),
      correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
      errorType: String(q.errorType || 'Sai suy luận'),
      misconceptionId: String(q.misconceptionId || ''),
      distractorMisconceptions: q.distractorMisconceptions && typeof q.distractorMisconceptions === 'object'
        ? { ...q.distractorMisconceptions }
        : {},
      explanation: String(q.explanation || '').trim(),
      createdBy: q.createdBy || user.code || user.id
    }));

  let addedQuizzes = 0;
  if (mode === 'replace') {
    db.quizzes = cleanQuizzes;
    addedQuizzes = cleanQuizzes.length;
  } else {
    const existingQ = new Set((db.quizzes || []).map((x) => `${x.chapterId}|${x.question}`));
    cleanQuizzes.forEach((q) => {
      const key = `${q.chapterId}|${q.question}`;
      if (!existingQ.has(key)) {
        db.quizzes.unshift(q);
        existingQ.add(key);
        addedQuizzes++;
      }
    });
  }

  saveDBSync(db);
  addAuditLog(
    user.code || user.name,
    `Nhập gói giáo trình & đề thi (${mode === 'replace' ? 'thay thế' : 'gộp'}): ${updatedChapters} chương, ${addedMaterials} tài liệu, ${addedQuizzes} câu hỏi`,
    { category: 'lecturer' }
  );
  return { updatedChapters, addedMaterials, addedQuizzes };
}

export function gradeStudentSubmission(submissionId, { score, feedback }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const sub = (db.submissions || []).find((x) => x.id === submissionId);
  if (!sub) throw new Error('Không tìm thấy bài nộp.');
  assertCan(user, ACTIONS.WRITE_GRADING, { classId: sub.className, db });
  const scoreVal = Number(score);
  if (Number.isNaN(scoreVal) || scoreVal < 0 || scoreVal > 10) {
    throw new Error('Điểm phải nằm trong khoảng 0 đến 10.');
  }
  sub.score = scoreVal;
  sub.feedback = String(feedback || '').trim();
  sub.status = 'graded';
  sub.gradedBy = user.code || user.name;
  sub.gradedAt = new Date().toLocaleString('vi-VN');
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Chấm bài ${sub.studentName} (${sub.className}): ${scoreVal}đ`, { category: 'lecturer' });
  return sub;
}

export function openClassAttendanceSession(sessionPayload, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  assertCan(user, ACTIONS.WRITE_ATTENDANCE, { classId: sessionPayload.className, db });
  const sessionObj = {
    ...sessionPayload,
    lecturerId: user.id,
    createdAt: new Date().toLocaleString('vi-VN')
  };
  db.activeAttendanceSession = sessionObj;
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Mở phiên điểm danh "${sessionObj.sessionName}" cho lớp ${sessionObj.className} (Mã: ${sessionObj.code})`, { category: 'lecturer' });
  return sessionObj;
}

export function reviewAttendanceRecord(recordId, { status, signal }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const rec = (db.attendanceRecords || []).find((x) => x.id === recordId);
  if (!rec) throw new Error('Không tìm thấy lượt điểm danh.');
  assertCan(user, ACTIONS.WRITE_ATTENDANCE, { classId: rec.className, db });
  rec.status = status;
  rec.signal = signal;
  saveDBSync(db);
  addAuditLog(user.code || user.name, `${status === 'present' ? 'Xác nhận hợp lệ' : 'Đánh dấu vắng'} điểm danh cho ${rec.studentName} (${rec.className})`, { category: 'lecturer' });
  return rec;
}

/* ---------- Admin Protected Write Helpers (RBAC + Before/After Audit) ---------- */
export function adminCreateUser({ name, role, code, className = '', phone = '', email = '', githubHandle = '' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_USERS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const cleanName = String(name || '').trim();
  const cleanCode = String(code || '').trim();
  const cleanRole = ['student', 'lecturer', 'admin'].includes(role) ? role : 'student';
  if (!cleanName) throw new Error('Vui lòng nhập họ và tên.');
  if (cleanRole !== 'admin' && !cleanCode) throw new Error('Vui lòng nhập mã sinh viên / mã giảng viên.');
  if (cleanCode && db.users.some((u) => u.code && u.code.toLowerCase() === cleanCode.toLowerCase())) {
    throw new Error(`Mã định danh "${cleanCode}" đã tồn tại trong hệ thống.`);
  }
  const prefix = cleanRole === 'student' ? 'sv' : (cleanRole === 'lecturer' ? 'gv' : 'ad');
  const newUser = {
    id: `${prefix}-${Date.now()}`,
    role: cleanRole,
    name: cleanName,
    ...(cleanRole === 'admin'
      ? { githubHandle: String(githubHandle || cleanCode || 'admin-' + Date.now()).trim() }
      : { code: cleanCode }),
    ...(cleanRole === 'student' ? { className: String(className || db.classes?.[0]?.id || '23CT1').trim(), attendanceScore: null, assignmentScore: null, quizScore: null } : {}),
    ...(cleanRole === 'lecturer' ? { phone: String(phone || '0900000000').trim(), department: 'Khoa Toán - Thống kê' } : {}),
    email: String(email || `${(cleanCode || prefix).toLowerCase()}@statlens.edu.vn`).trim(),
    status: 'active'
  };
  db.users.push(newUser);
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `Tạo tài khoản ${cleanRole}: ${newUser.name} (${newUser.code || newUser.githubHandle})`, {
    category: 'admin',
    entityType: 'user',
    entityId: newUser.id,
    before: null,
    after: { ...newUser },
    undoable: true
  });
  return newUser;
}

export function adminUpdateUserRole(targetUserId, newRole, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_USERS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const target = db.users.find((u) => u.id === targetUserId);
  if (!target) throw new Error('Không tìm thấy tài khoản.');
  if (!['student', 'lecturer', 'admin'].includes(newRole)) throw new Error('Vai trò không hợp lệ.');
  const before = { ...target };
  target.role = newRole;
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `Đổi vai trò của ${target.name}: ${before.role} → ${newRole}`, {
    category: 'admin',
    entityType: 'user',
    entityId: target.id,
    before,
    after: { ...target },
    undoable: true
  });
  return target;
}

export function adminToggleUserLock(targetUserId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_USERS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const target = db.users.find((u) => u.id === targetUserId);
  if (!target) throw new Error('Không tìm thấy tài khoản.');
  if (target.id === user.id) throw new Error('Không thể tự khóa tài khoản quản trị đang đăng nhập.');
  const before = { ...target };
  target.status = target.status === 'locked' ? 'active' : 'locked';
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `${target.status === 'locked' ? 'Khóa' : 'Mở khóa'} tài khoản ${target.name}`, {
    category: 'admin',
    entityType: 'user',
    entityId: target.id,
    before,
    after: { ...target },
    undoable: true
  });
  return target;
}

export function adminCreateClass({ id, name, lecturerId, schedule = '' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_CLASSES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const cleanId = String(id || '').trim().toUpperCase();
  const cleanName = String(name || '').trim() || `Lớp ${cleanId} - Xác suất Thống kê`;
  if (!cleanId) throw new Error('Vui lòng nhập mã lớp (VD: 23CT4).');
  if (db.classes.some((c) => c.id.toUpperCase() === cleanId)) {
    throw new Error(`Mã lớp "${cleanId}" đã tồn tại.`);
  }
  const newClass = {
    id: cleanId,
    name: cleanName,
    lecturerId: lecturerId || '',
    studentCount: 0,
    schedule: String(schedule || 'Chưa xếp lịch').trim()
  };
  db.classes.push(newClass);
  db.featureFlagsByClass = db.featureFlagsByClass || {};
  db.featureFlagsByClass[cleanId] = { ...DEFAULT_CLASS_FEATURES };
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `Tạo lớp ${cleanId} (phân công: ${lecturerId || 'Chưa phân công'})`, {
    category: 'admin',
    entityType: 'class',
    entityId: cleanId,
    before: null,
    after: { ...newClass },
    undoable: true
  });
  return newClass;
}

export function adminAssignClassLecturer(classId, lecturerId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_CLASSES);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const cls = db.classes.find((c) => c.id === classId);
  if (!cls) throw new Error('Không tìm thấy lớp học.');
  const before = { ...cls };
  cls.lecturerId = lecturerId || '';
  saveDBSync(db);
  const gv = db.users.find((u) => u.id === lecturerId);
  addAuditLog(user.githubHandle || user.name, `Phân công giảng viên lớp ${classId}: ${gv ? `${gv.name} (${gv.code})` : 'Bỏ phân công'}`, {
    category: 'admin',
    entityType: 'class',
    entityId: classId,
    before,
    after: { ...cls },
    undoable: true
  });
  return cls;
}

export function adminUpdateDistributionConfig(distKey, enabled, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYSTEM_CONFIG);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  db.systemConfig = db.systemConfig || { distributions: { ...DEFAULT_DISTRIBUTIONS } };
  const before = { ...db.systemConfig.distributions };
  db.systemConfig.distributions[distKey] = Boolean(enabled);
  db.systemConfig.updatedAt = new Date().toLocaleString('vi-VN');
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `${enabled ? 'Bật' : 'Tắt'} phân phối "${distKey}" trong danh mục hệ thống`, {
    category: 'admin',
    entityType: 'systemConfig',
    entityId: 'distributions',
    before,
    after: { ...db.systemConfig.distributions },
    undoable: true
  });
  return db.systemConfig;
}

export function adminUpdateMentorConfig({ enabled = false, endpoint = '' } = {}, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYSTEM_CONFIG);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const cleanEndpoint = String(endpoint || '').trim().replace(/\/+$/, '');
  if (cleanEndpoint) {
    let parsed;
    try {
      parsed = new URL(cleanEndpoint);
    } catch {
      throw new Error('URL Cloudflare Worker không hợp lệ.');
    }
    const okProto = parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'));
    if (!okProto) {
      throw new Error('URL Worker phải dùng giao thức https:// (hoặc http://localhost khi thử nghiệm cục bộ).');
    }
  } else if (enabled) {
    throw new Error('Vui lòng nhập URL Cloudflare Worker trước khi bật chế độ AI từ xa.');
  }
  db.systemConfig = db.systemConfig || { distributions: { ...DEFAULT_DISTRIBUTIONS } };
  const before = { ...(db.systemConfig.mentor || { enabled: false, endpoint: '', updatedAt: '' }) };
  const after = {
    enabled: Boolean(enabled) && Boolean(cleanEndpoint),
    endpoint: cleanEndpoint,
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  db.systemConfig.mentor = after;
  db.systemConfig.updatedAt = after.updatedAt;
  saveDBSync(db);
  addAuditLog(
    user.githubHandle || user.name,
    `${after.enabled ? 'Bật' : 'Tắt'} kết nối Chatbot AI Gemini (${after.endpoint || 'chưa gắn URL'})`,
    {
      category: 'admin',
      entityType: 'systemConfig',
      entityId: 'mentor',
      before,
      after,
      undoable: true
    }
  );
  return after;
}

export function adminExportBackup(actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYSTEM_CONFIG);
  const db = getDBSync();
  const progress = getProgressMap();
  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    db,
    progress
  };
}

export function adminImportBackup(payload, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYSTEM_CONFIG);
  if (!payload || typeof payload !== 'object' || !payload.db || !Array.isArray(payload.db.users)) {
    throw new Error('Tệp sao lưu không hợp lệ (thiếu cấu trúc db.users).');
  }
  const { db } = migrateDB(payload.db);
  saveDBSync(db);
  if (payload.progress && typeof payload.progress === 'object') {
    saveProgressMap(payload.progress);
  }
  addAuditLog(user.githubHandle || user.name, `Khôi phục bản sao lưu JSON (phiên bản schema ${db.schemaVersion})`, { category: 'admin' });
  return db;
}

export function saveVariantExamRecord({ exam, answers, gradeResult, classId, studentName = '' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  assertCan(user, ACTIONS.USE_TEACHER_G3, { classId, db });
  db.variantExams = db.variantExams || [];
  const record = {
    id: 'vex-' + Date.now() + '-' + Math.floor(Math.random() * 100),
    examCode: exam.examCode,
    classId: classId || '',
    mssv: exam.mssv,
    studentName: studentName || `SV ${exam.mssv}`,
    seed: exam.seed,
    templateIds: exam.questions.map((q) => q.templateId),
    answers: { ...answers },
    score10: gradeResult.score10,
    correctCount: gradeResult.correctCount,
    totalQuestions: gradeResult.totalQuestions,
    savedAt: new Date().toLocaleString('vi-VN'),
    savedBy: user.code || user.name
  };
  db.variantExams.unshift(record);
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Lưu & chấm đề biến thể ${exam.examCode} cho MSSV ${exam.mssv} (${gradeResult.score10}/10)`, { category: 'lecturer' });
  return record;
}

export function regradeVariantExamRecord(recordId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const rec = (db.variantExams || []).find((x) => x.id === recordId);
  if (!rec) throw new Error('Không tìm thấy bản ghi bài làm đề biến thể.');
  assertCan(user, ACTIONS.USE_TEACHER_G3, { classId: rec.classId, db });
  const exam = generateVariantExam({ examCode: rec.examCode, mssv: rec.mssv, templateIds: rec.templateIds });
  const graded = gradeVariantExam(exam, rec.answers || {});
  rec.score10 = graded.score10;
  rec.correctCount = graded.correctCount;
  rec.totalQuestions = graded.totalQuestions;
  rec.regradedAt = new Date().toLocaleString('vi-VN');
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Chấm lại đề biến thể ${rec.examCode} của MSSV ${rec.mssv}: ${graded.score10}/10`, { category: 'lecturer' });
  return { record: rec, exam, graded };
}

export function adminUndoAuditLog(logId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_AUDIT_LOGS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const log = (db.auditLogs || []).find((l) => l.id === logId);
  if (!log) throw new Error('Không tìm thấy bản ghi nhật ký.');
  if (!log.undoable) throw new Error('Thao tác này không hỗ trợ hoàn tác tự động.');
  if (log.undone) throw new Error('Thao tác này đã được hoàn tác trước đó.');

  if (log.entityType === 'user') {
    if (log.before === null) {
      db.users = (db.users || []).filter((u) => u.id !== log.entityId);
    } else {
      const idx = (db.users || []).findIndex((u) => u.id === log.entityId);
      if (idx >= 0) db.users[idx] = JSON.parse(JSON.stringify(log.before));
      else db.users.push(JSON.parse(JSON.stringify(log.before)));
    }
  } else if (log.entityType === 'class') {
    if (log.before === null) {
      db.classes = (db.classes || []).filter((c) => c.id !== log.entityId);
      if (db.featureFlagsByClass) delete db.featureFlagsByClass[log.entityId];
    } else {
      const idx = (db.classes || []).findIndex((c) => c.id === log.entityId);
      if (idx >= 0) db.classes[idx] = JSON.parse(JSON.stringify(log.before));
      else db.classes.push(JSON.parse(JSON.stringify(log.before)));
    }
  } else if (log.entityType === 'systemConfig' && log.entityId === 'distributions') {
    db.systemConfig = db.systemConfig || {};
    db.systemConfig.distributions = JSON.parse(JSON.stringify(log.before || DEFAULT_DISTRIBUTIONS));
    db.systemConfig.updatedAt = new Date().toLocaleString('vi-VN');
  } else if (log.entityType === 'systemConfig' && log.entityId === 'mentor') {
    db.systemConfig = db.systemConfig || {};
    db.systemConfig.mentor = JSON.parse(JSON.stringify(log.before || { enabled: false, endpoint: '', updatedAt: '' }));
    db.systemConfig.updatedAt = new Date().toLocaleString('vi-VN');
  } else if (log.entityType === 'featureFlags') {
    db.featureFlagsByClass = db.featureFlagsByClass || {};
    db.featureFlagsByClass[log.entityId] = JSON.parse(JSON.stringify(log.before || DEFAULT_CLASS_FEATURES));
  } else if (log.entityType === 'doctorBatch' && log.before) {
    if (Array.isArray(log.before.users)) db.users = JSON.parse(JSON.stringify(log.before.users));
    if (Array.isArray(log.before.classes)) db.classes = JSON.parse(JSON.stringify(log.before.classes));
    if (log.before.progress && typeof log.before.progress === 'object') {
      saveProgressMap(JSON.parse(JSON.stringify(log.before.progress)));
    }
  } else {
    throw new Error(`Chưa hỗ trợ hoàn tác loại đối tượng "${log.entityType}".`);
  }

  log.undone = true;
  log.undoneAt = new Date().toLocaleString('vi-VN');
  log.undoneBy = user.githubHandle || user.name;
  saveDBSync(db);

  addAuditLog(user.githubHandle || user.name, `Hoàn tác thao tác: "${log.action}"`, {
    category: 'admin',
    entityType: log.entityType,
    entityId: log.entityId,
    before: log.after,
    after: log.before,
    undoable: false
  });
  return log;
}

export function adminRunDataDoctor(selectedIssueIds, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_DATA_DOCTOR);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  if (!Array.isArray(selectedIssueIds) || !selectedIssueIds.length) {
    throw new Error('Vui lòng chọn ít nhất 1 vấn đề để sửa.');
  }
  const progressMap = getProgressMap();
  const result = applyDoctorFixes(db, progressMap, selectedIssueIds);
  if (!result.applied.length) {
    throw new Error('Không có lỗi nào có thể tự động sửa trong các mục đã chọn.');
  }
  saveDBSync(result.nextDb);
  saveProgressMap(result.nextProgress);
  addAuditLog(
    user.githubHandle || user.name,
    `Bác sĩ dữ liệu (A3) đã sửa ${result.applied.length} lỗi: ${result.applied.map((a) => a.title).slice(0, 3).join('; ')}${result.applied.length > 3 ? '...' : ''}`,
    {
      category: 'admin',
      entityType: 'doctorBatch',
      entityId: 'doctor-' + Date.now(),
      before: result.beforeSnapshot,
      after: result.afterSnapshot,
      undoable: true
    }
  );
  return result;
}

export function adminInjectDemoCorruptions(actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_DATA_DOCTOR);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const progressMap = getProgressMap();
  const { nextDb, nextProgress } = buildDemoCorruptions(db, progressMap);
  saveDBSync(nextDb);
  saveProgressMap(nextProgress);
  addAuditLog(user.githubHandle || user.name, 'Tạo bộ lỗi dữ liệu mẫu để thử nghiệm Bác sĩ dữ liệu (A3)', { category: 'admin' });
  return { db: nextDb, progress: nextProgress };
}

export function addInterventionNote({ studentId, studentCode, studentName, classId, note, actionPlan = '' }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  assertCan(user, ACTIONS.WRITE_INTERVENTION_NOTE, { classId, db });
  const cleanNote = String(note || '').trim();
  if (!cleanNote) throw new Error('Vui lòng nhập nội dung ghi chú can thiệp.');
  db.interventionNotes = db.interventionNotes || [];
  const item = {
    id: 'intv-' + Date.now() + '-' + Math.floor(Math.random() * 100),
    studentId,
    studentCode: studentCode || '',
    studentName: studentName || '',
    classId: classId || '',
    note: cleanNote,
    actionPlan: String(actionPlan || '').trim(),
    author: `${user.name} (${user.code || user.id})`,
    createdAt: new Date().toLocaleString('vi-VN')
  };
  db.interventionNotes.unshift(item);
  saveDBSync(db);
  addAuditLog(user.code || user.name, `Ghi chú can thiệp cho SV ${studentName} (${classId})`, { category: 'lecturer' });
  return item;
}

export function getInterventionNotes(classIds = null) {
  const db = getDBSync() || {};
  const list = db.interventionNotes || [];
  if (!classIds) return list;
  const set = new Set(classIds);
  return list.filter((n) => set.has(n.classId));
}

export function saveLivePollSession(poll, actorUser = null) {
  const user = actorUser || getCurrentUser();
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  assertCan(user, ACTIONS.USE_TEACHER_G2, { classId: poll.classId, db });
  db.livePolls = db.livePolls || [];
  if (poll.status === 'open') {
    db.livePolls.forEach((p) => {
      if (p.id !== poll.id && p.classId === poll.classId && p.status === 'open') p.status = 'closed';
    });
  }
  const idx = db.livePolls.findIndex((p) => p.id === poll.id);
  if (idx >= 0) db.livePolls[idx] = poll;
  else db.livePolls.unshift(poll);
  db.livePolls = db.livePolls.slice(0, 12);
  saveDBSync(db);
  return poll;
}

export function submitStudentLivePrediction(pollId, { studentId, studentCode, studentName, choice }, actorUser = null) {
  const user = actorUser || getCurrentUser();
  if (user && (user._readOnly || user.impersonating)) {
    throw new Error('Đang ở chế độ Xem với tư cách người dùng (chỉ đọc) — không thể gửi dự đoán.');
  }
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const poll = (db.livePolls || []).find((p) => p.id === pollId);
  if (!poll || poll.status !== 'open') throw new Error('Phiên dự đoán không còn mở.');
  poll.votes = poll.votes || [];
  const existingIdx = poll.votes.findIndex((v) => v.studentId === studentId);
  const voteObj = { studentId, studentCode, studentName, choice, at: new Date().toLocaleTimeString('vi-VN') };
  if (existingIdx >= 0) poll.votes[existingIdx] = voteObj;
  else poll.votes.push(voteObj);
  saveDBSync(db);
  return poll;
}

/* ---------- A1 (Xem với tư cách), A5 (Công tắc tính năng), A6 (Dữ liệu giả) ---------- */
export function adminStartImpersonation(targetUserId, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.USE_IMPERSONATION);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const target = (db.users || []).find((u) => u.id === targetUserId);
  if (!target) throw new Error('Không tìm thấy người dùng để xem với tư cách.');
  if (target.role === 'admin') throw new Error('Không cần dùng chế độ giả lập cho tài khoản Quản trị viên.');
  const nextSession = {
    ...user,
    impersonating: { ...target }
  };
  setCurrentUser(nextSession);
  addAuditLog(user.githubHandle || user.name, `Bật chế độ Xem với tư cách (chỉ đọc): ${target.name} (${target.role})`, {
    category: 'admin',
    entityType: 'impersonation',
    entityId: target.id
  });
  return { session: nextSession, target };
}

export function adminStopImpersonation() {
  const session = getCurrentUser();
  if (!session || !session.impersonating) return session;
  const target = session.impersonating;
  const cleanAdmin = { ...session };
  delete cleanAdmin.impersonating;
  setCurrentUser(cleanAdmin);
  addAuditLog(cleanAdmin.githubHandle || cleanAdmin.name, `Thoát chế độ Xem với tư cách: ${target.name} (${target.role})`, {
    category: 'admin',
    entityType: 'impersonation',
    entityId: target.id
  });
  return cleanAdmin;
}

export function adminUpdateClassFeatureFlag(classId, featureKey, enabled, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_FEATURE_FLAGS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  if (!['G1', 'G2', 'G3', 'G4', 'G5'].includes(featureKey)) {
    throw new Error('Mã tính năng không hợp lệ.');
  }
  db.featureFlagsByClass = db.featureFlagsByClass || {};
  const before = { ...DEFAULT_CLASS_FEATURES, ...(db.featureFlagsByClass[classId] || {}) };
  const after = { ...before, [featureKey]: Boolean(enabled) };
  db.featureFlagsByClass[classId] = after;
  saveDBSync(db);
  addAuditLog(user.githubHandle || user.name, `${enabled ? 'Bật' : 'Tắt'} tính năng ${featureKey} cho lớp ${classId}`, {
    category: 'admin',
    entityType: 'featureFlags',
    entityId: classId,
    before,
    after,
    undoable: true
  });
  return after;
}

export function adminGenerateSyntheticClass(options, actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYNTHETIC_DATA);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const generated = generateSyntheticClass(options);
  if ((db.classes || []).some((c) => c.id.toUpperCase() === generated.cls.id)) {
    throw new Error(`Mã lớp "${generated.cls.id}" đã tồn tại. Hãy chọn mã lớp khác (VD: 23SIM2).`);
  }
  const progressMap = getProgressMap();
  const beforeSnapshot = {
    users: JSON.parse(JSON.stringify(db.users || [])),
    classes: JSON.parse(JSON.stringify(db.classes || [])),
    progress: JSON.parse(JSON.stringify(progressMap))
  };

  db.classes.push(generated.cls);
  db.featureFlagsByClass = db.featureFlagsByClass || {};
  db.featureFlagsByClass[generated.cls.id] = { ...DEFAULT_CLASS_FEATURES };
  generated.students.forEach((sv) => db.users.push(sv));
  Object.assign(progressMap, generated.progressEntries);

  saveDBSync(db);
  saveProgressMap(progressMap);

  addAuditLog(user.githubHandle || user.name, `Tạo lớp dữ liệu giả lập (A6): ${generated.cls.id} (${generated.students.length} SV, phân phối ${generated.distribution}, seed ${generated.seed})`, {
    category: 'admin',
    entityType: 'doctorBatch',
    entityId: generated.batchId,
    before: beforeSnapshot,
    after: {
      users: JSON.parse(JSON.stringify(db.users)),
      classes: JSON.parse(JSON.stringify(db.classes)),
      progress: JSON.parse(JSON.stringify(progressMap))
    },
    undoable: true
  });
  return generated;
}

export function adminClearSyntheticData(actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_SYNTHETIC_DATA);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  const progressMap = getProgressMap();
  const synClassIds = new Set((db.classes || []).filter((c) => c.isSynthetic).map((c) => c.id));
  const synUserIds = new Set((db.users || []).filter((u) => u.isSynthetic).map((u) => u.id));
  if (!synClassIds.size && !synUserIds.size) {
    return { removedClasses: 0, removedStudents: 0 };
  }
  const beforeSnapshot = {
    users: JSON.parse(JSON.stringify(db.users || [])),
    classes: JSON.parse(JSON.stringify(db.classes || [])),
    progress: JSON.parse(JSON.stringify(progressMap))
  };

  db.classes = (db.classes || []).filter((c) => !c.isSynthetic);
  db.users = (db.users || []).filter((u) => !u.isSynthetic);
  synClassIds.forEach((cid) => { if (db.featureFlagsByClass) delete db.featureFlagsByClass[cid]; });
  Object.keys(progressMap).forEach((sid) => {
    if (synUserIds.has(sid) || progressMap[sid]?.isSynthetic) delete progressMap[sid];
  });

  saveDBSync(db);
  saveProgressMap(progressMap);
  addAuditLog(user.githubHandle || user.name, `Xóa toàn bộ dữ liệu giả lập (A6): ${synClassIds.size} lớp, ${synUserIds.size} sinh viên`, {
    category: 'admin',
    entityType: 'doctorBatch',
    entityId: 'syn-clear-' + Date.now(),
    before: beforeSnapshot,
    after: {
      users: JSON.parse(JSON.stringify(db.users)),
      classes: JSON.parse(JSON.stringify(db.classes)),
      progress: JSON.parse(JSON.stringify(progressMap))
    },
    undoable: true
  });
  return { removedClasses: synClassIds.size, removedStudents: synUserIds.size };
}

export function adminClearAuditLogs(actorUser = null) {
  const user = actorUser || getCurrentUser();
  assertCan(user, ACTIONS.MANAGE_AUDIT_LOGS);
  const db = getDBSync();
  if (!db) throw new Error('CSDL chưa sẵn sàng.');
  db.auditLogs = [];
  saveDBSync(db);
  return true;
}

export function addAuditLog(actor, action, meta = {}) {
  const db = getDBSync();
  if (!db) return;
  db.auditLogs = db.auditLogs || [];
  const current = getCurrentUser();
  db.auditLogs.unshift({
    id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    time: new Date().toLocaleString('vi-VN'),
    isoTime: new Date().toISOString(),
    actor,
    actorRole: meta.actorRole || current?.role || 'system',
    action,
    category: meta.category || 'general',
    entityType: meta.entityType || '',
    entityId: meta.entityId || '',
    before: meta.before !== undefined ? meta.before : null,
    after: meta.after !== undefined ? meta.after : null,
    undoable: Boolean(meta.undoable),
    undone: false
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

/* Nháp phiên chưa tách theo hồ sơ: xóa khi đổi người để hồ sơ mới không thấy lựa chọn của hồ sơ trước. */
const SHARED_DRAFTS = /^statlens_(anchor:|repair:|pre_return$)/;

export function setCurrentUser(user) {
  if (globalThis.sessionStorage && getCurrentUser()?.id !== user?.id) {
    Object.keys(sessionStorage).filter((k) => SHARED_DRAFTS.test(k)).forEach((k) => sessionStorage.removeItem(k));
  }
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
  if (found && found.status === 'locked') {
    throw new Error('Tài khoản sinh viên này đang bị tạm khóa bởi Quản trị viên.');
  }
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
  addAuditLog(`${user.code} (${user.name})`, 'Đăng nhập vai trò Sinh viên (Demo)', { category: 'auth' });
  return user;
}

/** Hồ sơ trắng cho người mới: không điểm, không lịch sử. Bấm lại thì học tiếp đúng hồ sơ này, không xóa gì. */
export async function startNewLearner() {
  const db = await ensureDB();
  let user = db.users.find((u) => u.id === 'sv-new');
  if (!user) {
    user = { id: 'sv-new', role: 'student', name: 'Bạn', code: 'NGUOIMOI', className: '', email: '', status: 'active', attendanceScore: null, assignmentScore: null, quizScore: null };
    db.users.push(user);
    saveDBSync(db);
  }
  setCurrentUser(user);
  return user;
}

/** Kết quả bài nền: đúng một lần thì giữ, `helped` ghi lại có chọn sai hoặc “chưa biết” trước đó. */
export function recordFoundation(lessonId, { ok, helped }, studentId) {
  const sid = resolveTargetStudentId(studentId);
  const current = getStudentProgress(sid);
  const map = getProgressMap();
  map[sid] = map[sid] || current; // bộ nhớ đầy: hồ sơ vừa khởi tạo chưa nằm trong kho
  const before = map[sid].foundation?.[lessonId];
  map[sid].foundation = { ...map[sid].foundation, [lessonId]: before?.ok ? before : { ok, helped } };
  return saveProgressMap(map);
}

export async function loginLecturer(code, phone) {
  const db = await ensureDB();
  const found = db.users.find(
    (u) => u.role === 'lecturer' && u.code.toLowerCase() === code.trim().toLowerCase()
  );
  if (found && found.status === 'locked') {
    throw new Error('Tài khoản giảng viên này đang bị tạm khóa bởi Quản trị viên.');
  }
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
  if (!found) {
    db.users.push(user);
    saveDBSync(db);
  }
  setCurrentUser(user);
  addAuditLog(`${user.code} (${user.name})`, 'Đăng nhập vai trò Giảng viên (Demo)', { category: 'auth' });
  return user;
}

export async function loginAdminGithubDemo(githubHandle = 'statlens-admin-demo') {
  const db = await ensureDB();
  const found = db.users.find((u) => u.role === 'admin');
  if (found && found.status === 'locked') {
    throw new Error('Tài khoản quản trị này đang bị tạm khóa.');
  }
  const user = {
    ...(found || { id: 'ad-01', role: 'admin', name: 'Nguyễn Việt Hoàn', email: 'admin@statlens.edu.vn', status: 'active' }),
    githubHandle
  };
  setCurrentUser(user);
  addAuditLog(githubHandle, 'Đăng nhập Quản trị viên qua GitHub Demo', { category: 'auth' });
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

function getSyncedCurrentUser() {
  let user = getCurrentUser();
  if (!user) return null;
  // Đồng bộ trạng thái khóa / vai trò mới nhất từ kho demo cục bộ (không thay thế kiểm quyền server-side).
  const latest = getDBSync()?.users?.find((u) => u.id === user.id);
  if (latest && (latest.role !== user.role || latest.status !== user.status)) {
    user = { ...user, role: latest.role, status: latest.status };
    setCurrentUser(user);
  }
  return user;
}

/** Bảo vệ URL qua một nguồn phân quyền duy nhất (js/permissions.js) */
export function requirePermission(action, resource = {}) {
  return guardPage(action, resource, {
    getCurrentUser: getSyncedCurrentUser,
    resolvePath
  });
}

/** Tương thích ngược cho mã cũ: vẫn chuyển qua cơ chế 403/login thống nhất */
export function requireRole(allowedRoles) {
  const user = getSyncedCurrentUser();
  if (!user) {
    window.location.href = resolvePath('login.html');
    return null;
  }
  if (user.status === 'locked' || !allowedRoles.includes(user.role)) {
    try {
      window.sessionStorage.setItem('statlens_last_403', JSON.stringify({
        action: 'requireRole:' + allowedRoles.join(','),
        reason: user.status === 'locked'
          ? 'Tài khoản của bạn đang bị tạm khóa.'
          : 'Vai trò hiện tại của bạn không có quyền mở trang này.',
        role: user.role,
        from: window.location.pathname,
        at: new Date().toISOString()
      }));
    } catch { /* ignore */ }
    window.location.href = resolvePath('403.html');
    return null;
  }
  return user;
}
