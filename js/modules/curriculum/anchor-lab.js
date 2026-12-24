/** Bước E: thay đổi đúng dữ kiện của case mở đầu; bảng số và hình đọc từ cùng một mô hình. */
import { drawFigure } from '../visual-lens/examples.js';
import { escapeHtml } from '../../main.js';
import { runCase, defaults, caseSteps, vi } from './cases/index.js';

export function mountAnchorLab(host, lesson, { saved, storage = globalThis.sessionStorage, onObservation = () => {} } = {}) {
  const c = lesson.anchor;
  const key = `statlens_anchor:${lesson.id}`;
  const stored = saved || JSON.parse(storage?.getItem(key) || 'null');
  // Chỉ nhận giá trị nằm trong miền của thanh trượt, phần còn lại lấy mặc định.
  let params = c.in.reduce((all, s) => (Number.isFinite(stored?.[s.key]) && stored[s.key] >= s.min && stored[s.key] <= s.max
    ? { ...all, [s.key]: stored[s.key] } : all), defaults(c));
  let changes = 0;

  host.innerHTML = `
    <section class="lab" aria-label="Thí nghiệm trên case mở đầu">
      <div class="s-cols">
        <div>
          <p class="mb-1">${escapeHtml(c.s)}</p>
          <p class="sv-hint">Dự đoán trước: khi đổi một đại lượng, kết quả nào đổi, kết quả nào giữ nguyên?</p>
          ${c.in.map((s) => `<label class="lab-row"><span>${escapeHtml(s.label)}: <output data-out="${s.key}"></output></span>
            <input type="range" data-param="${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" value="${params[s.key]}"></label>`).join('')}
          <button type="button" class="btn btn-secondary btn-sm" data-reset>Đặt lại dữ kiện gốc</button>
          <label class="lab-row mt-2"><span>Quan sát của bạn (ít nhất 20 ký tự)</span>
            <textarea class="form-control" rows="2" data-note></textarea></label>
          <button type="button" class="btn btn-soft btn-sm" data-observe>Ghi nhận quan sát</button>
          <p class="sv-hint" data-msg aria-live="polite"></p>
        </div>
        <div>
          <p class="form-error" data-error role="alert" hidden></p>
          <div data-fig></div>
          <dl class="facts" data-values aria-live="polite"></dl>
        </div>
      </div>
    </section>`;
  const root = host.firstElementChild;
  const find = (s) => root.querySelector(s);

  const draw = () => {
    c.in.forEach((s) => { find(`[data-out="${s.key}"]`).textContent = vi(params[s.key]); });
    const error = find('[data-error]');
    try {
      const result = runCase(c, params);
      find('[data-fig]').innerHTML = drawFigure(result.fig, { current: result.cut || '', steps: caseSteps(c), all: true });
      find('[data-values]').innerHTML = result.out.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${vi(value)}</dd></div>`).join('');
      error.hidden = true;
    } catch (e) {
      find('[data-fig]').innerHTML = '';
      find('[data-values]').innerHTML = '';
      error.hidden = false;
      error.textContent = e.message;
    }
  };

  root.addEventListener('input', (e) => {
    const name = e.target.dataset.param;
    if (!name) return;
    params = { ...params, [name]: Number(e.target.value) };
    changes += 1;
    storage?.setItem(key, JSON.stringify(params));
    draw();
  });
  find('[data-reset]').addEventListener('click', () => {
    params = defaults(c);
    storage?.removeItem(key);
    root.querySelectorAll('[data-param]').forEach((el) => { el.value = params[el.dataset.param]; });
    draw();
  });
  find('[data-observe]').addEventListener('click', () => {
    const text = find('[data-note]').value.trim();
    const msg = find('[data-msg]');
    if (!changes) { msg.textContent = 'Hãy đổi ít nhất một dữ kiện trước.'; return; }
    if (text.length < 20) { msg.textContent = 'Viết ít nhất 20 ký tự: điều gì đổi, điều gì giữ nguyên, vì sao?'; return; }
    msg.textContent = 'Đã ghi nhận quan sát (bằng chứng khám phá, chưa phải đánh giá thành thạo).';
    onObservation({ params: { ...params }, observation: text.slice(0, 600), checks: changes });
  });
  draw();
}
