/**
 * StatLens Shared UI Shell & Utilities (js/main.js)
 */

import { getCurrentUser, getNotificationsForUser, logout, resetDemoData, resolvePath, adminStopImpersonation } from './api.js';
import { ACTIONS, ROLE_HOME_PAGES, ROLE_LABELS, can } from './permissions.js';

export const BELL_CURVE_SVG = `
<svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="10" fill="#E8EDFF"/>
  <path d="M5 27C10 27 12.5 10 18 10C23.5 10 26 27 31 27" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="18" y1="8" x2="18" y2="28" stroke="#7A5AF8" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>
  <line x1="5" y1="27" x2="31" y2="27" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

function brandSvgForRole(role) {
  const palette = {
    student: { bg: '#E8EDFF', stroke: '#1D4ED8', axis: '#7A5AF8' },
    lecturer: { bg: '#CCFBF1', stroke: '#0F766E', axis: '#0E9384' },
    admin: { bg: '#EDE9FE', stroke: '#5B21B6', axis: '#7A5AF8' }
  }[role] || { bg: '#E8EDFF', stroke: '#1D4ED8', axis: '#7A5AF8' };
  return `
<svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="10" fill="${palette.bg}"/>
  <path d="M5 27C10 27 12.5 10 18 10C23.5 10 26 27 31 27" stroke="${palette.stroke}" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="18" y1="8" x2="18" y2="28" stroke="${palette.axis}" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>
  <line x1="5" y1="27" x2="31" y2="27" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;
}

const ICON_PATHS = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  book: '<path d="M5 4h6a2 2 0 011 .5A2 2 0 0113 4h6v15h-6a1 1 0 00-1 1 1 1 0 00-1-1H5zM12 5v14"/>',
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  curve: '<path d="M3 19c5 0 5-13 9-13s4 13 9 13M3 21h18"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  dna: '<path d="M7 3c0 9 10 9 10 18M17 3c0 9-10 9-10 18M8.5 7h7M8.5 17h7"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  cards: '<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 012 2v11"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
  bell: '<path d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
  sliders: '<path d="M4 7h16M4 17h16M9 4v6M15 14v6"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  database: '<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v14c0 1.66 3.13 3 7 3s7-1.34 7-3V5"/><path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>'
};

const THEME_KEY = 'statlens_theme_v1';

function getStoredTheme() {
  try {
    const val = window.localStorage?.getItem(THEME_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function getTheme() {
  if (typeof document === 'undefined') return 'light';
  const current = document.documentElement?.dataset?.theme;
  if (current === 'dark' || current === 'light') return current;
  return getStoredTheme() || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function themeToggleLabel(isDark) {
  return {
    aria: isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối',
    short: isDark ? 'Sáng' : 'Tối'
  };
}

function syncThemeButtons(theme) {
  const isDark = theme === 'dark';
  const lbl = themeToggleLabel(isDark);
  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', lbl.aria);
    btn.title = lbl.aria;
    btn.innerHTML = `${icon(isDark ? 'sun' : 'moon', 16)}<span class="theme-toggle-text">${lbl.short}</span>`;
  });
}

export function applyTheme(theme, { persist = false } = {}) {
  const next = theme === 'dark' ? 'dark' : 'light';
  if (typeof document === 'undefined') return next;
  document.documentElement.dataset.theme = next;
  if (persist) {
    try {
      window.localStorage?.setItem(THEME_KEY, next);
    } catch { /* ignore storage quota / privacy mode */ }
  }
  syncThemeButtons(next);
  return next;
}

function themeToggleHtml() {
  const isDark = getTheme() === 'dark';
  const lbl = themeToggleLabel(isDark);
  return `<button type="button" class="theme-toggle" aria-label="${lbl.aria}" aria-pressed="${isDark}" title="${lbl.aria}">${icon(isDark ? 'sun' : 'moon', 16)}<span class="theme-toggle-text">${lbl.short}</span></button>`;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  applyTheme(getTheme());
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.theme-toggle')) return;
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark', { persist: true });
  });
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    if (!getStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
  });
}

export function icon(name, size = 18) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url) {
  // Trình duyệt bỏ qua ký tự điều khiển trong URL, nên "java\\tscript:" vẫn là javascript:
  const raw = (url || '').replace(/[\u0000-\u001F]/g, '').trim();
  if (!raw) return '#';
  if (/^(javascript|data|vbscript):/i.test(raw)) return '#';
  return raw;
}

/**
 * Thứ tự hiển thị đáp án: xáo trộn cố định theo id câu hỏi.
 * Trong db.json mọi đáp án đúng đều ở vị trí đầu, nên không được hiển thị nguyên thứ tự.
 * Trả về mảng chỉ số gốc; nơi gọi vẫn chấm theo chỉ số gốc.
 */
export function optionOrder(id, count) {
  let seed = 2166136261;
  Array.from(String(id)).forEach((ch) => { seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0; });
  const order = Array.from({ length: count }, (_, i) => i);
  Array.from({ length: count - 1 }, (_, k) => count - 1 - k).forEach((i) => {
    seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 1) >>> 0;
    const j = (seed >>> 8) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  });
  return order;
}

const ROLE_SPACE_META = {
  student: {
    spaceName: 'Không gian Sinh viên',
    badgeLabel: 'Bản demo',
    navAria: 'Điều hướng chính sinh viên',
    homeHref: 'student-dashboard.html'
  },
  lecturer: {
    spaceName: 'Không gian Giảng dạy',
    badgeLabel: 'Giảng viên · Demo',
    navAria: 'Điều hướng chính giảng viên',
    homeHref: 'teacher-dashboard.html'
  },
  admin: {
    spaceName: 'Trung tâm Quản trị',
    badgeLabel: 'Quản trị viên · Demo',
    navAria: 'Điều hướng chính quản trị viên',
    homeHref: 'admin-dashboard.html'
  }
};

export const ROLE_MENUS = {
  student: [
    { section: 'Học tập' },
    { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', href: 'student-dashboard.html', icon: 'home', permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'attendance', label: 'Điểm danh', shortLabel: 'Điểm danh', href: 'student-dashboard.html#attendance', icon: 'pin', more: true, permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'curriculum', label: 'Giáo trình 8 chương', shortLabel: 'Giáo trình', href: 'student-dashboard.html#curriculum', icon: 'book', permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'formula', label: 'Công thức tham khảo', shortLabel: 'Công thức', href: 'pages/student/student-formula-reference.html', icon: 'sigma', more: true, permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { section: 'Phòng thực hành' },
    { id: 'lab', label: 'Phòng thí nghiệm phân phối', shortLabel: 'Phân phối', href: 'student-distribution-explorer.html', icon: 'curve', more: true, permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { id: 'calculator', label: 'Máy tính thống kê', shortLabel: 'Máy tính', href: 'student-stats-calculator.html', icon: 'calc', more: true, permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { id: 'hypothesis', label: 'Kiểm định giả thuyết', shortLabel: 'Kiểm định', href: 'pages/student/student-hypothesis-test.html', icon: 'scale', more: true, permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { section: 'Luyện tập & Sửa lỗi' },
    { id: 'aitutor', label: 'AI Tutor (Demo)', shortLabel: 'AI Tutor', href: 'student-dashboard.html#aitutor', icon: 'chat', permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'errordna', label: 'Error DNA', shortLabel: 'Error DNA', href: 'student-dashboard.html#errordna', icon: 'dna', permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'detective', label: 'Statistical Detective', shortLabel: 'Detective', href: 'student-dashboard.html#detective', icon: 'search', more: true, permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { id: 'quiz', label: 'Flashcard & Thi thử', shortLabel: 'Flashcard & Thi', href: 'student-dashboard.html#quiz', icon: 'cards', permission: ACTIONS.VIEW_STUDENT_DASHBOARD },
    { section: 'Cá nhân', mobileOnly: true },
    { id: 'profile', label: 'Hồ sơ cá nhân', shortLabel: 'Hồ sơ', href: 'profile.html', icon: 'user', mobileOnly: true, permission: ACTIONS.VIEW_PROFILE },
    { id: 'notifications', label: 'Thông báo', shortLabel: 'Thông báo', href: 'notifications.html', icon: 'bell', mobileOnly: true, permission: ACTIONS.VIEW_NOTIFICATIONS }
  ],
  lecturer: [
    { section: 'Lớp của tôi' },
    { id: 'dashboard', label: 'Tổng quan lớp dạy', shortLabel: 'Tổng quan', href: 'teacher-dashboard.html', icon: 'home', permission: ACTIONS.VIEW_TEACHER_SPACE },
    { id: 'progress', label: 'Tiến độ & Cảnh báo', shortLabel: 'Tiến độ & Cảnh báo', href: 'pages/teacher/teacher-progress.html', icon: 'activity', permission: ACTIONS.VIEW_CLASS_DATA },
    { id: 'analysis', label: 'Bản đồ ngộ nhận & Phân tích lớp (G1)', shortLabel: 'Bản đồ ngộ nhận', href: 'pages/teacher/teacher-class-analysis.html', icon: 'dna', permission: ACTIONS.VIEW_CLASS_DATA },
    { id: 'livesim', label: 'Dự đoán rồi mô phỏng (G2)', shortLabel: 'Dự đoán & Mô phỏng', href: 'pages/teacher/teacher-live-sim.html', icon: 'flag', permission: ACTIONS.USE_TEACHER_G2 },
    { id: 'attendance', label: 'Điểm danh lớp', shortLabel: 'Điểm danh', href: 'pages/teacher/teacher-attendance.html', icon: 'pin', permission: ACTIONS.WRITE_ATTENDANCE },
    { section: 'Học liệu & Đánh giá' },
    { id: 'materials', label: 'Tài liệu & Lịch mở', shortLabel: 'Tài liệu', href: 'pages/teacher/teacher-materials.html', icon: 'book', permission: ACTIONS.WRITE_MATERIALS },
    { id: 'dataset', label: 'Bộ dữ liệu mẫu', shortLabel: 'Dữ liệu mẫu', href: 'pages/teacher/teacher-dataset-builder.html', icon: 'database', permission: ACTIONS.WRITE_DATASETS },
    { id: 'exercise', label: 'Bài tập & Ngân hàng', shortLabel: 'Bài tập & Quiz', href: 'pages/teacher/teacher-exercise-build.html', icon: 'edit', permission: ACTIONS.WRITE_EXERCISES },
    { id: 'variant', label: 'Đề biến thể theo MSSV (G3)', shortLabel: 'Đề biến thể MSSV', href: 'pages/teacher/teacher-variant-exam.html', icon: 'cards', permission: ACTIONS.USE_TEACHER_G3 },
    { id: 'examsandbox', label: 'Phòng thử đề (G4)', shortLabel: 'Phòng thử đề', href: 'pages/teacher/teacher-exam-sandbox.html', icon: 'scale', permission: ACTIONS.USE_TEACHER_G4 },
    { id: 'grading', label: 'Chấm bài & Phản hồi', shortLabel: 'Chấm bài', href: 'pages/teacher/teacher-grading.html', icon: 'check', permission: ACTIONS.WRITE_GRADING },
    { section: 'Minh họa giảng dạy' },
    { id: 'lab', label: 'Phòng thí nghiệm phân phối', shortLabel: 'Phân phối', href: 'student-distribution-explorer.html', icon: 'curve', permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { id: 'calculator', label: 'Máy tính thống kê', shortLabel: 'Máy tính', href: 'student-stats-calculator.html', icon: 'calc', permission: ACTIONS.VIEW_STUDENT_TOOLS },
    { section: 'Cá nhân', mobileOnly: true },
    { id: 'profile', label: 'Hồ sơ giảng viên', shortLabel: 'Hồ sơ', href: 'profile.html', icon: 'user', mobileOnly: true, permission: ACTIONS.VIEW_PROFILE },
    { id: 'notifications', label: 'Nhắc nhở đã gửi', shortLabel: 'Thông báo', href: 'notifications.html', icon: 'bell', mobileOnly: true, permission: ACTIONS.VIEW_NOTIFICATIONS },
    { id: 'settings', label: 'Cài đặt', shortLabel: 'Cài đặt', href: 'settings.html', icon: 'settings', mobileOnly: true, permission: ACTIONS.VIEW_SETTINGS }
  ],
  admin: [
    { section: 'Vận hành hệ thống' },
    { id: 'dashboard', label: 'Tổng quan hệ thống', shortLabel: 'Tổng quan hệ thống', href: 'admin-dashboard.html', icon: 'shield', permission: ACTIONS.VIEW_ADMIN_SPACE },
    { id: 'users', label: 'Quản lý người dùng & Lớp học', shortLabel: 'Quản lý người dùng & Lớp học', href: 'pages/admin/admin-user-management.html', icon: 'users', permission: ACTIONS.MANAGE_USERS },
    { id: 'config', label: 'Cấu hình hệ thống', shortLabel: 'Cấu hình hệ thống', href: 'pages/admin/admin-distribution-config.html', icon: 'sliders', permission: ACTIONS.MANAGE_SYSTEM_CONFIG },
    { id: 'logs', label: 'Lịch sử & Khôi phục dữ liệu', shortLabel: 'Lịch sử & Khôi phục dữ liệu', href: 'pages/admin/admin-audit-logs.html', icon: 'clock', permission: ACTIONS.VIEW_AUDIT_LOGS },
    { id: 'doctor', label: 'Kiểm tra dữ liệu', shortLabel: 'Kiểm tra dữ liệu', href: 'pages/admin/admin-data-doctor.html', icon: 'activity', permission: ACTIONS.MANAGE_DATA_DOCTOR },
    { id: 'rbac', label: 'Kiểm tra phân quyền', shortLabel: 'Kiểm tra phân quyền', href: 'pages/admin/admin-rbac-sandbox.html', icon: 'lock', permission: ACTIONS.USE_RBAC_SANDBOX },
    { id: 'synthetic', label: 'Quản lý dữ liệu mẫu', shortLabel: 'Quản lý dữ liệu mẫu', href: 'pages/admin/admin-synthetic-data.html', icon: 'database', permission: ACTIONS.MANAGE_SYNTHETIC_DATA },
    { section: 'Cá nhân', mobileOnly: true },
    { id: 'profile', label: 'Hồ sơ quản trị', shortLabel: 'Hồ sơ', href: 'profile.html', icon: 'user', mobileOnly: true, permission: ACTIONS.VIEW_PROFILE },
    { id: 'notifications', label: 'Cảnh báo vận hành', shortLabel: 'Thông báo', href: 'notifications.html', icon: 'bell', mobileOnly: true, permission: ACTIONS.VIEW_NOTIFICATIONS },
    { id: 'settings', label: 'Cài đặt quản trị', shortLabel: 'Cài đặt', href: 'settings.html', icon: 'settings', mobileOnly: true, permission: ACTIONS.VIEW_SETTINGS }
  ]
};

/** Lọc menu theo permissions.js — bỏ cả tiêu đề mục nếu không có mục con nào được phép */
export function getAuthorizedMenu(role, user) {
  const raw = ROLE_MENUS[role] || [];
  const filtered = [];
  let pendingSection = null;
  for (const item of raw) {
    if (item.section) {
      pendingSection = item;
      continue;
    }
    if (item.permission && user && !can(user, item.permission, { allowReadOnlyView: true })) {
      continue;
    }
    if (pendingSection) {
      filtered.push(pendingSection);
      pendingSection = null;
    }
    filtered.push(item);
  }
  return filtered;
}

export function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', type === 'danger' ? 'alert' : 'status');
  const span = document.createElement('span');
  span.textContent = String(message ?? '');
  toast.appendChild(span);
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3400);
}

export function stateBoxHtml(kind, message) {
  const safeMsg = escapeHtml(message);
  if (kind === 'loading') {
    return `<div class="state-box is-loading" role="status" aria-live="polite"><span class="state-spinner" aria-hidden="true"></span><span>${safeMsg}</span></div>`;
  }
  const roleAttr = kind === 'error' ? ' role="alert"' : '';
  const cls = ['empty', 'error', 'success'].includes(kind) ? ` is-${kind}` : '';
  return `<div class="state-box${cls}"${roleAttr}>${safeMsg}</div>`;
}

/** Cập nhật mục đang mở, breadcrumb và tiêu đề khi trang đổi mục mà không tải lại. */
export function setShellPage(activeId, title, roleOverride = null) {
  const titleEl = document.querySelector('.header-title');
  if (titleEl) titleEl.textContent = title;
  const crumb = document.getElementById('header-crumb');
  if (!crumb) return;
  const shell = document.getElementById('app-shell');
  const activeRole = roleOverride || shell?.dataset?.role || 'student';
  document.querySelectorAll('.sidebar-nav .nav-item, .student-topnav .nav-item').forEach((link) => {
    const isActive = link.dataset.nav === activeId;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const menu = ROLE_MENUS[activeRole] || [];
  const idx = menu.findIndex((m) => m.id === activeId);
  const foundSection = idx >= 0
    ? menu.slice(0, idx + 1).reverse().find((m) => m.section)?.section
    : null;
  crumb.textContent = foundSection || ROLE_SPACE_META[activeRole]?.spaceName || 'StatLens';
}

function headerToolsForRole(user, role) {
  const unread = getNotificationsForUser(user).filter((n) => !n.read).length;
  const name = user?.name || ROLE_LABELS[role] || 'Người dùng Demo';
  const initials = name.trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase() || 'SL';
  const space = ROLE_SPACE_META[role] || ROLE_SPACE_META.student;
  const metaLine = role === 'student'
    ? [user?.code, user?.className].filter(Boolean).join(' • ')
    : (role === 'lecturer'
      ? [user?.code, user?.department || 'Giảng viên'].filter(Boolean).join(' • ')
      : [user?.githubHandle || 'admin', 'Quản trị hệ thống'].filter(Boolean).join(' • '));
  const canResetDemo = role === 'admin' || role === 'student';

  return `
    <span class="role-pill-badge hide-mobile" title="Đăng nhập và phân quyền chạy trên trình duyệt này (chỉ minh họa)">${escapeHtml(space.badgeLabel)}</span>
    ${themeToggleHtml()}
    <a class="icon-btn" href="${resolvePath('notifications.html')}" aria-label="Thông báo${unread ? `, ${unread} chưa đọc` : ''}">
      ${icon('bell', 20)}${unread ? `<span class="icon-dot">${unread}</span>` : ''}
    </a>
    <details class="profile-menu" id="profile-menu">
      <summary aria-label="Menu tài khoản"><span class="avatar">${escapeHtml(initials)}</span></summary>
      <div class="profile-pop">
        <div class="profile-id">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(metaLine)}</span>
        </div>
        <a href="${resolvePath('profile.html')}">Hồ sơ cá nhân</a>
        ${role !== 'student' ? `<a href="${resolvePath('settings.html')}">Cài đặt</a>` : ''}
        <a href="${resolvePath('index.html')}">Trang công khai</a>
        ${canResetDemo ? '<button type="button" id="btn-reset-demo">Khôi phục dữ liệu mẫu</button>' : ''}
        <button type="button" id="btn-logout">Đăng xuất</button>
      </div>
    </details>`;
}

export function renderAppShell({ role, activeId, title, subtitle }) {
  const rawSession = getCurrentUser();
  const user = rawSession?.impersonating && rawSession.role === 'admin'
    ? { ...rawSession.impersonating, _readOnly: true, _impersonatedBy: { id: rawSession.id, name: rawSession.name, githubHandle: rawSession.githubHandle } }
    : rawSession;
  const effectiveRole = role || user?.role || 'student';
  const menu = getAuthorizedMenu(effectiveRole, rawSession);
  const root = document.getElementById('app-shell');
  if (!root) return;

  const existingContent = document.getElementById('page-content');
  const space = ROLE_SPACE_META[effectiveRole] || ROLE_SPACE_META.student;
  let seenSection = false;
  const linkHtml = (item) => {
      if (item.section) {
        const sep = seenSection && !item.mobileOnly
          ? '<span class="topnav-divider" aria-hidden="true"></span>'
          : '';
        seenSection = true;
        return `${sep}<div class="nav-section-label${item.mobileOnly ? ' is-mobile-only' : ''}">${escapeHtml(item.section)}</div>`;
      }
      const isActive = item.id === activeId ? 'active' : '';
      const mobileCls = item.mobileOnly ? ' is-mobile-only' : '';
      const glyph = ICON_PATHS[item.icon] ? icon(item.icon, 16) : escapeHtml(item.icon);
      const textLabel = item.shortLabel || item.label;
      return `<a class="nav-item ${isActive}${mobileCls}" data-nav="${item.id}" title="${escapeHtml(item.label)}" ${isActive ? 'aria-current="page"' : ''} href="${resolvePath(item.href)}"><span>${glyph}</span><span>${escapeHtml(textLabel)}</span></a>`;
  };
  // Sinh viên: chỉ mục học chính nằm trên thanh; công cụ phụ gom vào một nút.
  const extra = effectiveRole === 'student' ? menu.filter((item) => item.more) : [];
  // Bỏ luôn nhãn nhóm không còn mục nào.
  const main = menu.filter((item) => !extra.includes(item))
    .filter((item, i, list) => !item.section || (list[i + 1] && !list[i + 1].section));
  const navHtml = main.map(linkHtml).join('')
    + (extra.length ? `<details class="nav-more"><summary>Công cụ khác</summary><div>${extra.map(linkHtml).join('')}</div></details>` : '');

  const safeTitle = escapeHtml(title);
  const safeSubtitle = subtitle ? escapeHtml(subtitle) : '';
  const impBy = user?._impersonatedBy || null;

  const shellHtml = `
    <header class="student-top-shell" id="student-top-shell">
      <div class="student-topbar">
        <div class="student-topbar-left">
          <a class="student-brand" href="${resolvePath(space.homeHref)}">
            ${brandSvgForRole(effectiveRole)}
            <div class="student-brand-copy">
              <div class="brand-title">StatLens</div>
              <div class="brand-subtitle">${escapeHtml(space.spaceName)}</div>
            </div>
          </a>
          <span class="student-head-sep" aria-hidden="true"></span>
          <div class="header-titles">
            <div class="header-crumb" id="header-crumb"></div>
            <h1 class="header-title" title="${safeSubtitle}">${safeTitle}</h1>
          </div>
        </div>
        <div class="header-right">
          ${headerToolsForRole(user, effectiveRole)}
          <button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-label="Mở menu điều hướng" aria-controls="student-topnav" aria-expanded="false">${icon('menu', 20)}</button>
        </div>
      </div>
      <div class="student-topnav-wrap">
        <nav class="student-topnav" id="student-topnav" aria-label="${escapeHtml(space.navAria)}">${navHtml}</nav>
      </div>
    </header>
    ${impBy ? `
      <div class="impersonation-banner" role="status" aria-live="polite">
        <div class="impersonation-banner-inner">
          <div><strong>Chế độ Xem với tư cách người dùng (Chỉ đọc):</strong> Bạn đang xem giao diện với tư cách <strong>${escapeHtml(user?.name || '')}</strong>. Mọi thao tác ghi đều bị khóa.</div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-exit-impersonation">Thoát chế độ xem</button>
        </div>
      </div>` : ''}
    <div class="app-main">
      <main class="app-content" id="main-outlet"></main>
    </div>
  `;

  root.dataset.role = effectiveRole;
  root.className = `app-shell is-${effectiveRole} role-shell-active`;
  root.innerHTML = shellHtml;
  const outlet = document.getElementById('main-outlet');
  if (existingContent && outlet) {
    outlet.appendChild(existingContent);
    existingContent.hidden = false;
  }

  const menuBtn = document.getElementById('mobile-menu-btn');
  const topNav = document.getElementById('student-topnav');
  const toggleTopMenu = (open) => {
    topNav?.classList.toggle('open', open);
    menuBtn?.setAttribute('aria-expanded', String(open));
    menuBtn?.setAttribute('aria-label', open ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
    if (menuBtn) menuBtn.innerHTML = icon(open ? 'close' : 'menu', 20);
  };
  menuBtn?.addEventListener('click', () => toggleTopMenu(!topNav?.classList.contains('open')));
  topNav?.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggleTopMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleTopMenu(false);
  });

  setShellPage(activeId, title, effectiveRole);
  const popups = [document.getElementById('profile-menu'), topNav?.querySelector('.nav-more')].filter(Boolean);
  document.addEventListener('click', (e) => popups.forEach((menuEl) => {
    if (!menuEl.contains(e.target) || e.target.closest('.nav-more a')) menuEl.open = false;
  }));
  popups.forEach((menuEl) => menuEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menuEl.open) return;
    menuEl.open = false;
    menuEl.querySelector('summary')?.focus();
  }));

  document.getElementById('btn-exit-impersonation')?.addEventListener('click', () => {
    adminStopImpersonation();
    showToast('Đã thoát chế độ Xem với tư cách người dùng.', 'info');
    window.location.href = resolvePath('pages/admin/admin-user-management.html');
  });

  document.getElementById('btn-logout')?.addEventListener('click', () => logout());
  document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
    if (!window.confirm('Xóa toàn bộ tiến độ và dữ liệu đã nhập trên trình duyệt này, rồi nạp lại dữ liệu mẫu?')) return;
    try {
      await resetDemoData();
      showToast('Đã khôi phục dữ liệu mẫu mặc định!', 'success');
      setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      showToast(err.message || 'Không có quyền khôi phục dữ liệu.', 'danger');
    }
  });

  // Nút Trợ giảng AI nổi (tải lười tutor-widget.js chỉ khi sinh viên bấm mở → 0KB lúc tải trang)
  if (effectiveRole === 'student' && !user?._readOnly && !document.getElementById('floating-tutor-btn')) {
    const floatBtn = document.createElement('button');
    floatBtn.id = 'floating-tutor-btn';
    floatBtn.type = 'button';
    floatBtn.className = 'floating-tutor-btn';
    floatBtn.setAttribute('aria-label', 'Mở Trợ giảng AI StatLens');
    floatBtn.setAttribute('aria-expanded', 'false');
    floatBtn.innerHTML = `${icon('chat', 18)}<span>Hỏi AI</span>`;
    floatBtn.addEventListener('click', async () => {
      try {
        const mod = await import('./modules/student/tutor-widget.js');
        mod.toggleFloatingTutor({ user, triggerButton: floatBtn });
      } catch {
        showToast('Không mở được khung Trợ giảng AI.', 'danger');
      }
    });
    document.body.appendChild(floatBtn);
  }
}

const PUBLIC_LINKS = [
  { id: 'home', label: 'Trang chủ', href: 'index.html' },
  { id: 'preview', label: 'Xem biểu đồ mẫu', href: 'pages/visitor/visitor-distribution-preview.html' },
  { id: 'methodology', label: 'Phương pháp & Nguồn', href: 'pages/visitor/methodology.html' },
  { id: 'feedback', label: 'Góp ý chủ đề', href: 'pages/visitor/visitor-topic-feedback.html' }
];

const ROLE_HOME = ROLE_HOME_PAGES;

function detectPublicActiveId(explicitId) {
  const path = window.location.pathname.replace(/\\/g, '/').toLowerCase();
  if (path.includes('visitor-distribution-preview')) return 'preview';
  if (path.includes('methodology')) return 'methodology';
  if (path.includes('visitor-topic-feedback')) return 'feedback';
  if (path.includes('login.html')) return 'login';
  if (path.includes('register.html')) return 'register';
  if (path.includes('forgot-password')) return '';
  if (explicitId !== undefined) return explicitId;
  return 'home';
}

export function renderPublicHeader(activeId) {
  const header = document.getElementById('public-header');
  if (!header) return;
  const resolvedActive = detectPublicActiveId(activeId);
  const home = ROLE_HOME[getCurrentUser()?.role];
  header.className = 'public-header';
  header.innerHTML = `
    <div class="public-header-inner">
      <a href="${resolvePath('index.html')}" class="public-brand">
        ${BELL_CURVE_SVG}
        <div>
          <div class="brand-title">StatLens</div>
          <div class="brand-subtitle">Sổ tay thống kê tương tác</div>
        </div>
      </a>
      <nav class="public-nav" id="public-nav" aria-label="Điều hướng khách">
        ${PUBLIC_LINKS.map((l) => `<a href="${resolvePath(l.href)}" class="${resolvedActive === l.id ? 'active' : ''}" ${resolvedActive === l.id ? 'aria-current="page"' : ''}>${l.label}</a>`).join('')}
      </nav>
      <div class="public-actions">
        ${themeToggleHtml()}
        ${home
          ? `<a href="${resolvePath(home)}" class="btn btn-primary btn-sm">Vào không gian của tôi</a>`
          : `<a href="${resolvePath('login.html')}" class="btn btn-auth-login btn-sm public-login ${resolvedActive === 'login' ? 'is-current' : ''}" ${resolvedActive === 'login' ? 'aria-current="page"' : ''}>Đăng nhập</a>
             <a href="${resolvePath('register.html')}" class="btn btn-auth-register btn-sm public-register ${resolvedActive === 'register' ? 'is-current' : ''}" ${resolvedActive === 'register' ? 'aria-current="page"' : ''}>Đăng ký</a>`}
        <button type="button" class="public-menu-btn" id="public-menu-btn" aria-label="Mở menu" aria-controls="public-nav" aria-expanded="false">${icon('menu', 20)}</button>
      </div>
    </div>
  `;
  const nav = header.querySelector('#public-nav');
  const btn = header.querySelector('#public-menu-btn');
  if (!home) {
    nav.insertAdjacentHTML(
      'beforeend',
      `<div class="nav-auth-mobile">
        <a class="btn btn-auth-login btn-sm ${resolvedActive === 'login' ? 'is-current' : ''}" href="${resolvePath('login.html')}">Đăng nhập</a>
        <a class="btn btn-auth-register btn-sm ${resolvedActive === 'register' ? 'is-current' : ''}" href="${resolvePath('register.html')}">Đăng ký</a>
      </div>`
    );
  }
  const toggle = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    btn.innerHTML = icon(open ? 'close' : 'menu', 20);
  };
  btn.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggle(false);
  });
  header.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggle(false);
  });
}

export function renderPublicFooter() {
  const footer = document.getElementById('public-footer');
  if (!footer) return;
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="site-footer-inner">
      <div>
        <a class="foot-brand" href="${resolvePath('index.html')}">
          <img src="${resolvePath('assets/images/icons/logo-bell-curve.svg')}" alt="" width="26" height="26" />
          <span>StatLens</span>
        </a>
        <p class="foot-note">Bản demo học tập: đăng nhập, tiến độ và góp ý chỉ lưu trên trình duyệt của bạn.</p>
      </div>
      <nav aria-label="Liên kết chân trang">
        ${PUBLIC_LINKS.map((l) => `<a href="${resolvePath(l.href)}">${l.label}</a>`).join('')}
        <a href="${resolvePath('login.html')}">Đăng nhập</a>
        <a href="${resolvePath('register.html')}">Đăng ký</a>
      </nav>
      <small>Đồ án CSE122 · Nhóm PataPimm</small>
    </div>
  `;
}

export function renderKatexIn(container = document) {
  if (typeof window.katex === 'undefined') return;
  container.querySelectorAll('[data-katex]').forEach((el) => {
    const tex = el.getAttribute('data-katex');
    const displayMode = el.getAttribute('data-display') === 'true';
    try {
      window.katex.render(tex, el, { throwOnError: false, displayMode });
    } catch {
      el.textContent = tex;
    }
  });
}
