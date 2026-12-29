/** V10.1 — ẩn/hiện lộ trình và chế độ tập trung. Chỉ đổi lớp trên body: không đổi route, bài làm hay tiến độ. */
const TOOLS = [
  { key: 'lens-norail', off: 'Ẩn danh sách bài', on: 'Hiện danh sách bài' },
  { key: 'lens-focus', off: 'Tập trung học', on: 'Thoát tập trung' }
];

export function mountLayoutTools(host, { root = document.body, storage = globalThis.sessionStorage } = {}) {
  const buttons = TOOLS.map(({ key, off, on }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-soft btn-sm';
    const set = (active) => {
      root.classList.toggle(key, active);
      button.textContent = active ? on : off;
      button.setAttribute('aria-pressed', String(active));
      try { storage?.setItem(`statlens_${key}`, active ? '1' : ''); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
    };
    set(storage?.getItem(`statlens_${key}`) === '1');
    button.addEventListener('click', () => set(!root.classList.contains(key)));
    host.appendChild(button);
    return { key, button, set };
  });
  // Gán một lần cho cả trang, dựng lại bài không nhân đôi trình xử lý.
  root.ownerDocument.onkeydown = (event) => {
    if (event.key !== 'Escape' || !root.classList.contains('lens-focus')) return;
    const focus = buttons.find((b) => b.key === 'lens-focus');
    focus.set(false);
    focus.button.focus();
  };
  return buttons;
}
