/**
 * Lenzy AI: nút nổi “Hỏi Lenzy” và cửa sổ của nó. Chỉ lo vỏ ngoài; hội thoại vẫn là mountAskAi.
 * Gắn thẳng vào body để không bị khung giáo trình cắt hay đổi mốc `position: fixed`, và tự gỡ khi rời trang bài.
 */
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="28" height="28" fill="none" aria-hidden="true" focusable="false">
  <g stroke="currentColor" stroke-linecap="round" stroke-width="2.6">
    <circle cx="16.5" cy="19" r="12.5"/>
    <path d="M25.5 28 34 36" stroke-width="4"/>
    <path d="M7.8 23C13 23 12.2 13 16.5 13S20 23 25.2 23" stroke-width="2.2"/>
  </g>
  <path class="lenzy-spark" fill="currentColor" d="M32 1Q33 7 39 8Q33 9 32 15Q31 9 25 8Q31 7 32 1Z"/>
</svg>`;

let current = null;

/**
 * @param anchor phần tử của trang bài: nó rời tài liệu thì Lenzy được gỡ
 * @param render (body, { onState }) => { sync, destroy, clear }
 * @param beforeOpen đóng công cụ khác đang mở
 */
export function mountLenzy({ anchor, render, beforeOpen }) {
  current?.destroy();
  let live = null;
  let opener = null;
  let settle = 0;

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'lenzy-fab';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'lenzy-window');
  fab.innerHTML = `<span class="lenzy-icon">${ICON}</span><span>Hỏi Lenzy</span>`;

  const box = document.createElement('section');
  box.id = 'lenzy-window';
  box.className = 'lenzy-window';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-labelledby', 'lenzy-title');
  box.hidden = true;
  document.body.append(box, fab);
  document.body.classList.add('lenzy-on');

  /** Trạng thái thật do hội thoại báo: busy, receiving, done, error. */
  const onState = (state) => {
    clearTimeout(settle);
    fab.dataset.state = state;
    if (state === 'done') settle = setTimeout(() => { fab.dataset.state = ''; }, 4000);
  };

  const hide = (focus) => {
    box.hidden = true;
    document.body.classList.remove('lenzy-open');
    fab.setAttribute('aria-expanded', 'false');
    if (focus) (opener?.isConnected ? opener : fab).focus();
    opener = null;
  };
  /** Thu gọn: giữ nguyên hội thoại, câu đang gõ và câu trả lời đang chờ. */
  const collapse = ({ focus = true } = {}) => { if (!box.hidden) hide(focus); };
  const close = ({ focus = true } = {}) => {
    if (!live) return;
    live.destroy?.();
    live = null;
    box.innerHTML = '';
    onState('');
    hide(focus);
  };

  const open = (from = null) => {
    beforeOpen?.();
    opener = from;
    box.hidden = false;
    document.body.classList.add('lenzy-open');
    fab.setAttribute('aria-expanded', 'true');
    if (fab.dataset.state === 'done' || fab.dataset.state === 'error') onState('');
    if (live) {
      live.sync?.();
      box.querySelector('#qm-q')?.focus({ preventScroll: true });
      return;
    }
    box.innerHTML = `<div class="lenzy-head">
        <span class="lenzy-avatar">${ICON}</span>
        <div class="lenzy-name"><h4 id="lenzy-title">Lenzy AI</h4><p>Trợ giảng của bạn</p></div>
        <button type="button" class="btn btn-soft btn-sm lenzy-side" data-lenzy-side aria-pressed="${box.classList.contains('is-left')}" title="Đổi bên để không che hình của bài">Đổi bên</button>
        <button type="button" class="btn btn-soft btn-sm" data-new title="Xóa đoạn chat này, bắt đầu đoạn mới (gõ clear cũng được)">Đoạn mới</button>
        <button type="button" class="btn btn-soft btn-sm" data-collapse>Thu gọn</button>
        <button type="button" class="btn btn-secondary btn-sm" data-close>Đóng</button>
      </div><div class="lenzy-body" data-body></div>`;
    // Màn hẹp hơn 1024px khung vẫn nổi trên bài: khi che hình thì người học chuyển nó sang bên kia.
    box.querySelector('[data-lenzy-side]').addEventListener('click', ({ currentTarget }) => currentTarget.setAttribute('aria-pressed', String(box.classList.toggle('is-left'))));
    box.querySelector('[data-new]').addEventListener('click', () => live?.clear?.());
    box.querySelector('[data-collapse]').addEventListener('click', () => collapse());
    box.querySelector('[data-close]').addEventListener('click', () => close());
    live = render(box.querySelector('[data-body]'), { onState });
  };

  fab.addEventListener('click', () => (box.hidden ? open() : collapse()));
  const onKey = (e) => {
    if (e.key !== 'Escape' || e.isComposing) return;
    e.stopPropagation();
    close();
  };
  box.addEventListener('keydown', onKey);
  fab.addEventListener('keydown', (e) => { if (!box.hidden) onKey(e); });

  // Bàn phím ảo che mất đáy: đẩy khung lên đúng phần bị che.
  const viewport = window.visualViewport;
  const onViewport = () => box.style.setProperty('--lenzy-kb', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
  viewport?.addEventListener('resize', onViewport);
  viewport?.addEventListener('scroll', onViewport);

  const watch = new MutationObserver(() => { if (!anchor.isConnected) destroy(); });
  watch.observe(document.body, { childList: true, subtree: true });

  function destroy() {
    close({ focus: false });
    watch.disconnect();
    viewport?.removeEventListener('resize', onViewport);
    viewport?.removeEventListener('scroll', onViewport);
    fab.remove();
    box.remove();
    document.body.classList.remove('lenzy-on');
    current = null;
  }

  current = { open, close, collapse, destroy, isOpen: () => !box.hidden, sync: () => live?.sync?.() };
  return current;
}
