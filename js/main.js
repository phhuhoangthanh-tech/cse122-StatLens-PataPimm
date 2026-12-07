/**
 * StatLens Shared UI Shell & Utilities (js/main.js)
 */

import { getCurrentUser, logout, resetDemoData, resolvePath } from './api.js';

export const BELL_CURVE_SVG = `
<svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <rect width="36" height="36" rx="10" fill="#E8EDFF"/>
  <path d="M5 27C10 27 12.5 10 18 10C23.5 10 26 27 31 27" stroke="#1D4ED8" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="18" y1="8" x2="18" y2="28" stroke="#7A5AF8" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>
  <line x1="5" y1="27" x2="31" y2="27" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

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
  const raw = (url || '').trim();
  if (!raw) return '#';
  if (/^(javascript|data|vbscript):/i.test(raw)) return '#';
  if (/^(https?:\/\/|\/|\.\/|\.\.\/|assets\/)/i.test(raw)) return raw;
  return raw;
}

const ROLE_MENUS = {
  student: [
    { section: 'Học tập' },
    { id: 'dashboard', label: 'Trang chủ & Tiến độ', href: 'student-dashboard.html', icon: '🏠' },
    { id: 'attendance', label: 'Điểm danh (Mã & QR)', href: 'student-dashboard.html#attendance', icon: '📍' },
    { id: 'curriculum', label: 'Giáo trình 8 chương', href: 'student-dashboard.html#curriculum', icon: '📘' },
    { id: 'formula', label: 'Công thức tham khảo', href: 'pages/student/student-formula-reference.html', icon: '📐' },
    { section: 'Phòng thực hành' },
    { id: 'lab', label: 'Visual Lab (Phân phối)', href: 'student-distribution-explorer.html', icon: '📊' },
    { id: 'calculator', label: 'Máy tính thống kê', href: 'student-stats-calculator.html', icon: '🧮' },
    { id: 'hypothesis', label: 'Kiểm định giả thuyết', href: 'pages/student/student-hypothesis-test.html', icon: '⚖️' },
    { section: 'Thông minh & Luyện tập' },
    { id: 'aitutor', label: 'AI Tutor (Demo)', href: 'student-dashboard.html#aitutor', icon: '🤖' },
    { id: 'errordna', label: 'Error DNA', href: 'student-dashboard.html#errordna', icon: '🧬' },
    { id: 'detective', label: 'Statistical Detective', href: 'student-dashboard.html#detective', icon: '🕵️' },
    { id: 'quiz', label: 'Quiz & Thi trắc nghiệm', href: 'student-dashboard.html#quiz', icon: '📝' },
    { section: 'Cá nhân' },
    { id: 'profile', label: 'Hồ sơ cá nhân', href: 'profile.html', icon: '👤' },
    { id: 'notifications', label: 'Thông báo', href: 'notifications.html', icon: '🔔' }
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
  const span = document.createElement('span');
  span.textContent = String(message ?? '');
  toast.appendChild(span);
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3400);
}

export function renderAppShell({ role, activeId, title, subtitle }) {
  const user = getCurrentUser();
  const menu = ROLE_MENUS[role] || [];
  const root = document.getElementById('app-shell');
  if (!root) return;

  const existingContent = document.getElementById('page-content');
  const navHtml = menu
    .map((item) => {
      if (item.section) {
        return `<div class="nav-section-label">${escapeHtml(item.section)}</div>`;
      }
      const isActive = item.id === activeId ? 'active' : '';
      return `<a class="nav-item ${isActive}" href="${resolvePath(item.href)}"><span>${escapeHtml(item.icon)}</span><span>${escapeHtml(item.label)}</span></a>`;
    })
    .join('');

  const safeName = escapeHtml(user ? user.name : 'Người dùng Demo');
  const safeRole = escapeHtml(ROLE_LABELS[role] || role);
  const safeClass = user?.className ? ' • ' + escapeHtml(user.className) : '';
  const safeTitle = escapeHtml(title);
  const safeSubtitle = subtitle ? escapeHtml(subtitle) : '';

  const shellHtml = `
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <aside class="app-sidebar" id="app-sidebar">
      <div class="sidebar-brand">
        ${BELL_CURVE_SVG}
        <div>
          <div class="brand-title">StatLens</div>
          <div class="brand-subtitle">Modern Statistics Notebook</div>
        </div>
      </div>
      <nav class="sidebar-nav">${navHtml}</nav>
      <div class="sidebar-footer">
        <div style="font-size:0.82rem;">
          <div style="font-weight:700;">${safeName}</div>
          <div style="color:var(--muted);">${safeRole}${safeClass}</div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-secondary btn-sm" id="btn-reset-demo" style="flex:1;" title="Khôi phục dữ liệu mẫu mặc định">Reset Demo</button>
          <button class="btn btn-soft btn-sm" id="btn-logout" style="flex:1;">Đăng xuất</button>
        </div>
      </div>
    </aside>
    <div class="app-main">
      <header class="app-header">
        <div class="header-left">
          <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Mở menu">☰ Menu</button>
          <div>
            <h1 class="header-title">${safeTitle}</h1>
            ${safeSubtitle ? `<div style="font-size:0.78rem;color:var(--muted);">${safeSubtitle}</div>` : ''}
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

  root.className = 'app-shell';
  root.innerHTML = shellHtml;
  const outlet = document.getElementById('main-outlet');
  if (existingContent && outlet) {
    outlet.appendChild(existingContent);
    existingContent.style.display = 'block';
  }

  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const toggleMenu = (open) => {
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
  };
  menuBtn?.addEventListener('click', () => toggleMenu(true));
  backdrop?.addEventListener('click', () => toggleMenu(false));
  document.querySelectorAll('.sidebar-nav .nav-item').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  document.getElementById('btn-logout')?.addEventListener('click', () => logout());
  document.getElementById('btn-reset-demo')?.addEventListener('click', async () => {
    await resetDemoData();
    showToast('Đã khôi phục dữ liệu mẫu mặc định!', 'success');
    setTimeout(() => window.location.reload(), 600);
  });
}

export function renderPublicHeader(activeId = 'home') {
  const header = document.getElementById('public-header');
  if (!header) return;
  header.className = 'public-header';
  header.innerHTML = `
    <div class="public-header-inner">
      <a href="${resolvePath('index.html')}" class="flex items-center gap-2" style="text-decoration:none;">
        ${BELL_CURVE_SVG}
        <div>
          <div class="brand-title">StatLens</div>
          <div class="brand-subtitle">Học thống kê bằng cách nhìn &amp; khám phá</div>
        </div>
      </a>
      <nav class="public-nav">
        <a href="${resolvePath('index.html')}" class="${activeId === 'home' ? 'active' : ''}">Trang chủ</a>
        <a href="${resolvePath('pages/visitor/visitor-distribution-preview.html')}" class="${activeId === 'preview' ? 'active' : ''}">Biểu đồ mẫu</a>
        <a href="${resolvePath('pages/visitor/visitor-topic-feedback.html')}" class="${activeId === 'feedback' ? 'active' : ''}">Góp ý chủ đề</a>
      </nav>
      <div class="flex items-center gap-2">
        <a href="${resolvePath('login.html')}" class="btn btn-primary btn-sm">Đăng nhập Demo</a>
      </div>
    </div>
  `;
}

export function renderPublicFooter() {
  const footer = document.getElementById('public-footer');
  if (!footer) return;
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="site-footer-inner">
      <a class="foot-brand" href="${resolvePath('index.html')}">
        <img src="${resolvePath('assets/images/icons/logo-bell-curve.svg')}" alt="" width="26" height="26" />
        <span>StatLens</span>
      </a>
      <nav aria-label="Liên kết chân trang">
        <a href="${resolvePath('index.html')}">Trang chủ</a>
        <a href="${resolvePath('pages/visitor/visitor-distribution-preview.html')}">Biểu đồ mẫu</a>
        <a href="${resolvePath('pages/visitor/visitor-topic-feedback.html')}">Góp ý chủ đề</a>
        <a href="${resolvePath('login.html')}">Đăng nhập</a>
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
