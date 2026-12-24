/**
 * StatLens Shared UI Shell & Utilities (js/main.js)
 */

import { getCurrentUser, getNotificationsForUser, logout, resetDemoData, resolvePath } from './api.js';

export const BELL_CURVE_SVG = `
<svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="10" fill="#E8EDFF"/>
  <path d="M5 27C10 27 12.5 10 18 10C23.5 10 26 27 31 27" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="18" y1="8" x2="18" y2="28" stroke="#7A5AF8" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>
  <line x1="5" y1="27" x2="31" y2="27" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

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
  bell: '<path d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};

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

const ROLE_MENUS = {
  student: [
    { section: 'Học tập' },
    { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', href: 'student-dashboard.html', icon: 'home' },
    { id: 'attendance', label: 'Điểm danh', shortLabel: 'Điểm danh', href: 'student-dashboard.html#attendance', icon: 'pin', more: true },
    { id: 'curriculum', label: 'Giáo trình 8 chương', shortLabel: 'Giáo trình', href: 'student-dashboard.html#curriculum', icon: 'book' },
    { id: 'formula', label: 'Công thức tham khảo', shortLabel: 'Công thức', href: 'pages/student/student-formula-reference.html', icon: 'sigma', more: true },
    { section: 'Phòng thực hành' },
    { id: 'lab', label: 'Phòng thí nghiệm phân phối', shortLabel: 'Phân phối', href: 'student-distribution-explorer.html', icon: 'curve', more: true },
    { id: 'calculator', label: 'Máy tính thống kê', shortLabel: 'Máy tính', href: 'student-stats-calculator.html', icon: 'calc', more: true },
    { id: 'hypothesis', label: 'Kiểm định giả thuyết', shortLabel: 'Kiểm định', href: 'pages/student/student-hypothesis-test.html', icon: 'scale', more: true },
    { section: 'Luyện tập & Sửa lỗi' },
    { id: 'aitutor', label: 'AI Tutor (Demo)', shortLabel: 'AI Tutor', href: 'student-dashboard.html#aitutor', icon: 'chat' },
    { id: 'errordna', label: 'Error DNA', shortLabel: 'Error DNA', href: 'student-dashboard.html#errordna', icon: 'dna' },
    { id: 'detective', label: 'Statistical Detective', shortLabel: 'Detective', href: 'student-dashboard.html#detective', icon: 'search', more: true },
    { id: 'quiz', label: 'Flashcard & Thi thử', shortLabel: 'Flashcard & Thi', href: 'student-dashboard.html#quiz', icon: 'cards' },
    { section: 'Cá nhân', mobileOnly: true },
    { id: 'profile', label: 'Hồ sơ cá nhân', shortLabel: 'Hồ sơ', href: 'profile.html', icon: 'user', mobileOnly: true },
    { id: 'notifications', label: 'Thông báo', shortLabel: 'Thông báo', href: 'notifications.html', icon: 'bell', mobileOnly: true }
  ],
  lecturer: [
    { section: 'Giảng dạy' },
    { id: 'dashboard', label: 'Bảng điều khiển GV', href: 'teacher-dashboard.html', icon: '📊' },
    { id: 'materials', label: 'Quản lý tài liệu', href: 'pages/teacher/teacher-materials.html', icon: '📚' },
    { id: 'progress', label: 'Theo dõi tiến độ SV', href: 'pages/teacher/teacher-progress.html', icon: '📉' },
    { id: 'attendance', label: 'Điểm danh & IP/GPS', href: 'pages/teacher/teacher-attendance.html', icon: '📍' },
    { id: 'dataset', label: 'Xây bộ dữ liệu mẫu', href: 'pages/teacher/teacher-dataset-builder.html', icon: '🗄️' },
    { id: 'exercise', label: 'Xây bài tập & Quiz', href: 'pages/teacher/teacher-exercise-build.html', icon: '✍️' },
    { id: 'grading', label: 'Chấm bài & Phản hồi', href: 'pages/teacher/teacher-grading.html', icon: '✅' },
    { id: 'analysis', label: 'Phân tích năng lực lớp', href: 'pages/teacher/teacher-class-analysis.html', icon: '📈' },
    { section: 'Cá nhân' },
    { id: 'notifications', label: 'Thông báo & Nhắc nhở', href: 'notifications.html', icon: '🔔' },
    { id: 'profile', label: 'Hồ sơ giảng viên', href: 'profile.html', icon: '👤' },
    { id: 'settings', label: 'Cài đặt', href: 'settings.html', icon: '⚙️' }
  ],
  admin: [
    { section: 'Quản trị hệ thống' },
    { id: 'dashboard', label: 'Tổng quan Admin', href: 'admin-dashboard.html', icon: '🛡️' },
    { id: 'users', label: 'Quản lý người dùng', href: 'pages/admin/admin-user-management.html', icon: '👥' },
    { id: 'config', label: 'Cấu hình phân phối', href: 'pages/admin/admin-distribution-config.html', icon: '🎛️' },
    { id: 'materials', label: 'Quản lý tài liệu', href: 'pages/teacher/teacher-materials.html', icon: '📚' },
    { id: 'progress', label: 'Theo dõi tiến độ SV', href: 'pages/teacher/teacher-progress.html', icon: '📉' },
    { section: 'Cá nhân' },
    { id: 'notifications', label: 'Thông báo', href: 'notifications.html', icon: '🔔' },
    { id: 'profile', label: 'Hồ sơ quản trị', href: 'profile.html', icon: '👤' },
    { id: 'settings', label: 'Cài đặt', href: 'settings.html', icon: '⚙️' }
  ]
};

const ROLE_LABELS = {
  student: 'Sinh viên',
  lecturer: 'Giảng viên',
  admin: 'Quản trị viên',
  guest: 'Khách'
};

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
export function setShellPage(activeId, title) {
  const titleEl = document.querySelector('.header-title');
  if (titleEl) titleEl.textContent = title;
  const crumb = document.getElementById('header-crumb');
  if (!crumb) return; // giảng viên / quản trị xem trang sinh viên: giữ nguyên menu của họ
  document.querySelectorAll('.sidebar-nav .nav-item, .student-topnav .nav-item').forEach((link) => {
    const isActive = link.dataset.nav === activeId;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const menu = ROLE_MENUS.student;
  const idx = menu.findIndex((m) => m.id === activeId);
  crumb.textContent = menu.slice(0, idx + 1).reverse().find((m) => m.section)?.section || 'StatLens';
}

function studentHeaderTools(user) {
  const unread = getNotificationsForUser(user).filter((n) => !n.read).length;
  const name = user?.name || 'Sinh viên';
  const initials = name.trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
  return `
    <span class="badge badge-muted hide-mobile" title="Đăng nhập và dữ liệu chỉ chạy trên trình duyệt này">Bản demo</span>
    <a class="icon-btn" href="${resolvePath('notifications.html')}" aria-label="Thông báo${unread ? `, ${unread} chưa đọc` : ''}">
      ${icon('bell', 20)}${unread ? `<span class="icon-dot">${unread}</span>` : ''}
    </a>
    <details class="profile-menu" id="profile-menu">
      <summary aria-label="Menu tài khoản"><span class="avatar">${escapeHtml(initials)}</span></summary>
      <div class="profile-pop">
        <div class="profile-id">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml([user?.code, user?.className].filter(Boolean).join(' • '))}</span>
        </div>
        <a href="${resolvePath('profile.html')}">Hồ sơ cá nhân</a>
        <a href="${resolvePath('index.html')}">Trang công khai</a>
        <button type="button" id="btn-reset-demo">Khôi phục dữ liệu mẫu</button>
        <button type="button" id="btn-logout">Đăng xuất</button>
      </div>
    </details>`;
}

export function renderAppShell({ role, activeId, title, subtitle }) {
  const user = getCurrentUser();
  const menu = ROLE_MENUS[role] || [];
  const root = document.getElementById('app-shell');
  if (!root) return;

  const existingContent = document.getElementById('page-content');
  const isStudent = role === 'student';
  let seenSection = false;
  const linkHtml = (item) => {
      if (item.section) {
        const sep = isStudent && seenSection && !item.mobileOnly
          ? '<span class="topnav-divider" aria-hidden="true"></span>'
          : '';
        seenSection = true;
        return `${sep}<div class="nav-section-label${item.mobileOnly ? ' is-mobile-only' : ''}">${escapeHtml(item.section)}</div>`;
      }
      const isActive = item.id === activeId ? 'active' : '';
      const mobileCls = item.mobileOnly ? ' is-mobile-only' : '';
      const glyph = ICON_PATHS[item.icon] ? icon(item.icon, isStudent ? 16 : 18) : escapeHtml(item.icon);
      const textLabel = isStudent ? (item.shortLabel || item.label) : item.label;
      return `<a class="nav-item ${isActive}${mobileCls}" data-nav="${item.id}" title="${escapeHtml(item.label)}" ${isActive ? 'aria-current="page"' : ''} href="${resolvePath(item.href)}"><span>${glyph}</span><span>${escapeHtml(textLabel)}</span></a>`;
  };
  // Sinh viên: chỉ mục học chính nằm trên thanh; công cụ phụ gom vào một nút.
  const extra = isStudent ? menu.filter((item) => item.more) : [];
  // Bỏ luôn nhãn nhóm không còn mục nào.
  const main = menu.filter((item) => !extra.includes(item))
    .filter((item, i, list) => !item.section || (list[i + 1] && !list[i + 1].section));
  const navHtml = main.map(linkHtml).join('')
    + (extra.length ? `<details class="nav-more"><summary>Công cụ khác</summary><div>${extra.map(linkHtml).join('')}</div></details>` : '');

  const safeName = escapeHtml(user ? user.name : 'Người dùng Demo');
  const safeRole = escapeHtml(ROLE_LABELS[role] || role);
  const safeClass = user?.className ? ' • ' + escapeHtml(user.className) : '';
  const safeTitle = escapeHtml(title);
  const safeSubtitle = subtitle ? escapeHtml(subtitle) : '';

  const shellHtml = isStudent ? `
    <header class="student-top-shell" id="student-top-shell">
      <div class="student-topbar">
        <div class="student-topbar-left">
          <a class="student-brand" href="${resolvePath('student-dashboard.html')}">
            ${BELL_CURVE_SVG}
            <div class="student-brand-copy">
              <div class="brand-title">StatLens</div>
              <div class="brand-subtitle">Không gian Sinh viên</div>
            </div>
          </a>
          <span class="student-head-sep" aria-hidden="true"></span>
          <div class="header-titles">
            <div class="header-crumb" id="header-crumb"></div>
            <h1 class="header-title">${safeTitle}</h1>
          </div>
        </div>
        <div class="header-right">
          ${studentHeaderTools(user)}
          <button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-label="Mở menu điều hướng" aria-controls="student-topnav" aria-expanded="false">${icon('menu', 20)}</button>
        </div>
      </div>
      <div class="student-topnav-wrap">
        <nav class="student-topnav" id="student-topnav" aria-label="Điều hướng chính sinh viên">${navHtml}</nav>
      </div>
    </header>
    <div class="app-main">
      <main class="app-content" id="main-outlet"></main>
    </div>
  ` : `
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <aside class="app-sidebar" id="app-sidebar">
      <div class="sidebar-brand">
        ${BELL_CURVE_SVG}
        <div>
          <div class="brand-title">StatLens</div>
          <div class="brand-subtitle">Modern Statistics Notebook</div>
        </div>
      </div>
      <nav class="sidebar-nav" aria-label="Điều hướng chính">${navHtml}</nav>
      <div class="sidebar-footer">
        <div class="sidebar-user-meta">
          <div class="sidebar-user-name">${safeName}</div>
          <div class="sidebar-user-role">${safeRole}${safeClass}</div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-secondary btn-sm flex-1" id="btn-reset-demo" title="Khôi phục dữ liệu mẫu mặc định">Reset Demo</button>
          <button class="btn btn-soft btn-sm flex-1" id="btn-logout">Đăng xuất</button>
        </div>
      </div>
    </aside>
    <div class="app-main">
      <header class="app-header">
        <div class="header-left">
          <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Mở menu" aria-controls="app-sidebar" aria-expanded="false">☰ Menu</button>
          <div class="header-titles">
            <h1 class="header-title">${safeTitle}</h1>
            ${safeSubtitle ? `<div class="header-subtitle">${safeSubtitle}</div>` : ''}
          </div>
        </div>
        <div class="header-right">
          <span class="badge badge-primary hide-mobile">${safeRole} (Demo)</span>
          <a href="${resolvePath('index.html')}" class="btn btn-secondary btn-sm hide-mobile">Trang công khai</a>
        </div>
      </header>
      <main class="app-content" id="main-outlet"></main>
    </div>
  `;

  root.className = `app-shell${isStudent ? ' is-student' : ''}`;
  root.innerHTML = shellHtml;
  const outlet = document.getElementById('main-outlet');
  if (existingContent && outlet) {
    outlet.appendChild(existingContent);
    existingContent.hidden = false;
  }

  const menuBtn = document.getElementById('mobile-menu-btn');
  if (isStudent) {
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

    setShellPage(activeId, title);
    const popups = [document.getElementById('profile-menu'), topNav?.querySelector('.nav-more')].filter(Boolean);
    document.addEventListener('click', (e) => popups.forEach((menuEl) => {
      if (!menuEl.contains(e.target) || e.target.closest('.nav-more a')) menuEl.open = false;
    }));
    popups.forEach((menuEl) => menuEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !menuEl.open) return;
      menuEl.open = false;
      menuEl.querySelector('summary').focus();
    }));
  } else {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const toggleMenu = (open) => {
      sidebar?.classList.toggle('open', open);
      backdrop?.classList.toggle('open', open);
      menuBtn?.setAttribute('aria-expanded', String(open));
    };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleMenu(false);
    });
    menuBtn?.addEventListener('click', () => toggleMenu(true));
    backdrop?.addEventListener('click', () => toggleMenu(false));
    document.querySelectorAll('.sidebar-nav .nav-item').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });
  }

  document.getElementById('btn-logout')?.addEventListener('click', () => logout());
  document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
    if (!window.confirm('Xóa toàn bộ tiến độ và dữ liệu đã nhập trên trình duyệt này, rồi nạp lại dữ liệu mẫu?')) return;
    await resetDemoData();
    showToast('Đã khôi phục dữ liệu mẫu mặc định!', 'success');
    setTimeout(() => window.location.reload(), 600);
  });
}

const PUBLIC_LINKS = [
  { id: 'home', label: 'Trang chủ', href: 'index.html' },
  { id: 'preview', label: 'Xem biểu đồ mẫu', href: 'pages/visitor/visitor-distribution-preview.html' },
  { id: 'methodology', label: 'Phương pháp & Nguồn', href: 'pages/visitor/methodology.html' },
  { id: 'feedback', label: 'Góp ý chủ đề', href: 'pages/visitor/visitor-topic-feedback.html' }
];

const ROLE_HOME = {
  student: 'student-dashboard.html',
  lecturer: 'teacher-dashboard.html',
  admin: 'admin-dashboard.html'
};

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
