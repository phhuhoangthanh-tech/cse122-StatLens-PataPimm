/**
 * StatLens Data & Persistence Service (js/api.js)
 * Tầng trừu tượng dữ liệu sử dụng LocalStorage + db.json.
 * Kiến trúc tách biệt giúp dễ dàng thay thế bằng REST API trong tương lai.
 */

const DB_KEY = 'statlens_db_v2';
const AUTH_KEY = 'statlens_auth_v2';
const PROGRESS_KEY = 'statlens_progress_v1';

// Xóa cache phiên bản cũ để tự động nạp tên mới từ db.json
localStorage.removeItem('statlens_db_v1');
localStorage.removeItem('statlens_auth_v1');

let memorySeedCache = null;

function getRootPrefix() {
  const path = window.location.pathname.replace(/\\/g, '/');
  if (path.includes('/pages/')) {
    return '../../';
  }
  return './';
}

export function resolvePath(relativePath) {
  return getRootPrefix() + relativePath.replace(/^\.\//, '');
}

async function fetchSeedJson() {
  if (memorySeedCache) return memorySeedCache;
  try {
    const res = await fetch(resolvePath('db.json'));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    memorySeedCache = await res.json();
    return memorySeedCache;
  } catch (err) {
    console.warn('Không thể tải db.json qua fetch, sử dụng dữ liệu dự phòng tối thiểu:', err);
    return {
      meta: { appName: 'StatLens', slogan: 'Học thống kê bằng cách nhìn, thực hành và khám phá.' },
      users: [
        { id: 'sv-01', role: 'student', name: 'Hoàng Thanh Phú', code: '23110123', className: '23CT1', email: 'thanhphu.23110123@sv.edu.vn', status: 'active', attendanceScore: 9.5, assignmentScore: 8.6, quizScore: 8.8 },
        { id: 'gv-01', role: 'lecturer', name: 'Nguyễn Quang Huy', code: 'GV001', phone: '0912345678', department: 'Khoa Toán - Thống kê', email: 'huy.nguyen@gv.edu.vn', status: 'active' },
        { id: 'ad-01', role: 'admin', name: 'Nguyễn Việt Hoàn', githubHandle: 'statlens-admin-demo', email: 'admin@statlens.edu.vn', status: 'active' }
      ],
      classes: [{ id: '23CT1', name: 'Lớp 23CT1 - Xác suất Thống kê', lecturerId: 'gv-01', studentCount: 42, schedule: 'Thứ 2 (Tiết 1-3)' }],
      chapters: [],
      datasets: [],
      detectiveMissions: [],
      flashcards: [],
      quizzes: [],
      submissions: [],
      attendanceRecords: [],
      examActivities: [],
      auditLogs: [],
      guestFeedback: []
    };
  }
}

export async function ensureDB() {
  const existing = localStorage.getItem(DB_KEY);
  if (existing) {
    try {
      return JSON.parse(existing);
    } catch {
      localStorage.removeItem(DB_KEY);
    }
  }
  const seed = await fetchSeedJson();
  localStorage.setItem(DB_KEY, JSON.stringify(seed));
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
  const seed = await fetchSeedJson();
  localStorage.setItem(DB_KEY, JSON.stringify(seed));
  initDefaultProgress();
  return seed;
}

/* ---------- Student Learning Progress & Error DNA ---------- */
function initDefaultProgress() {
  const defaultProgress = {
    unlockedChapter: 1,
    completedChapters: [],
    completedExercises: [],
    recentLessons: [1],
    errorRecords: [
      { id: 'err-init-1', chapterId: 4, topic: 'Phân phối Chuẩn', type: 'Sai phép tính', detail: 'Quên lấy căn phương sai σ² khi tính Z-score', timestamp: '2026-11-28 09:15' },
      { id: 'err-init-2', chapterId: 6, topic: 'Khoảng tin cậy', type: 'Sai điều kiện áp dụng', detail: 'Dùng phân phối Z thay cho t khi chưa biết σ', timestamp: '2026-11-29 15:40' }
    ],
    detectiveCompleted: [],
    detectivePoints: 0,
    quizHistory: [],
    attendanceCheckedToday: false
  };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(defaultProgress));
  return defaultProgress;
}

export function getStudentProgress() {
  const raw = localStorage.getItem(PROGRESS_KEY);
  if (!raw) return initDefaultProgress();
  try {
    return JSON.parse(raw);
  } catch {
    return initDefaultProgress();
  }
}

export function saveStudentProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function markLessonViewed(chapterId) {
  const p = getStudentProgress();
  p.recentLessons = [chapterId, ...p.recentLessons.filter((id) => id !== chapterId)].slice(0, 4);
  saveStudentProgress(p);
}

export function recordExerciseResult({ chapterId, topic, exerciseId, isCorrect, errorType, detail }) {
  const p = getStudentProgress();
  if (isCorrect) {
    if (!p.completedExercises.includes(exerciseId)) {
      p.completedExercises.push(exerciseId);
    }
    if (!p.completedChapters.includes(chapterId)) {
      p.completedChapters.push(chapterId);
    }
    if (chapterId >= p.unlockedChapter && chapterId < 8) {
      p.unlockedChapter = chapterId + 1;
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
  saveStudentProgress(p);
  return p;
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
    id: 'sv-custom-' + Date.now(),
    role: 'student',
    name: 'Sinh viên ' + code.trim(),
    code: code.trim(),
    className: className.trim() || '23CT1',
    email: `${code.trim().toLowerCase()}@sv.edu.vn`,
    status: 'active',
    attendanceScore: 9.0,
    assignmentScore: 8.2,
    quizScore: 8.5
  };
  if (className.trim()) user.className = className.trim();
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
