/** Bước E: thay đổi đúng dữ kiện của case mở đầu; bảng số và hình đọc từ cùng một mô hình. */
import { drawFigure } from '../visual-lens/examples.js';
import { escapeHtml } from '../../main.js';
import { runCase, defaults, caseSteps, vi } from './cases/index.js';

/** Từng đại lượng của dữ kiện gốc có đổi không khi dùng bộ dữ kiện mới; null khi mô hình từ chối dữ kiện. */
export function changedRows(c, params) {
  try {
    const now = new Map(runCase(c, params).out);
    return runCase(c).out.map(([label, before]) => {
      const after = now.has(label) ? now.get(label) : null;
      return { label, before, after, changed: after === null || Math.abs(after - before) > 1e-9 };
    });
  } catch { return null; }
}

export function mountAnchorLab(host, lesson, { saved, storage = globalThis.sessionStorage, onObservation = () => {} } = {}) {
  const c = lesson.anchor;
  const key = `statlens_anchor:${lesson.id}`;
  const stored = saved || JSON.parse(storage?.getItem(key) || 'null');
  // Chỉ nhận giá trị nằm trong miền của thanh trượt, phần còn lại lấy mặc định.
  let params = c.in.reduce((all, s) => (Number.isFinite(stored?.[s.key]) && stored[s.key] >= s.min && stored[s.key] <= s.max
    ? { ...all, [s.key]: stored[s.key] } : all), defaults(c));
  let changes = 0;
  const watch = c.watch ?? 0;
  const base = runCase(c).out;
  const watched = base[watch][0];
  const list = (values) => c.in.map((s) => `${s.label}: ${vi(values[s.key])}`).join('; ');

  host.innerHTML = `
    <section class="lab" aria-label="Thí nghiệm trên case mở đầu">
      <div class="s-cols">
        <div>
          <p class="mb-1">${escapeHtml(c.s)}</p>
          <label class="lab-row"><span>Dự đoán trước khi đổi: “${escapeHtml(watched)}” sẽ</span>
            <select class="form-control" data-predict><option value="">— Chọn —</option><option>tăng</option><option>giảm</option><option>giữ nguyên</option><option>tôi chưa biết</option></select></label>
          <p class="sv-hint" data-verdict aria-live="polite"></p>
          ${c.in.map((s) => `<label class="lab-row"><span>${escapeHtml(s.label)}: <output data-out="${s.key}"></output></span>
            <input type="range" data-param="${s.key}" aria-label="${escapeHtml(s.label)}" min="${s.min}" max="${s.max}" step="${s.step}" value="${params[s.key]}"></label>`).join('')}
          <button type="button" class="btn btn-secondary btn-sm" data-reset>Đặt lại dữ kiện gốc</button>
          <fieldset class="lab-changed mt-2"><legend>So với dữ kiện gốc, đại lượng nào đã đổi?</legend>
            ${base.map(([label], i) => `<label class="lens-radio"><input type="checkbox" data-changed="${i}"> ${escapeHtml(label)}</label>`).join('')}</fieldset>
          <label class="lab-row mt-2"><span>Vì sao? (không bắt buộc)</span>
            <textarea class="form-control" rows="2" data-note></textarea></label>
          <button type="button" class="btn btn-soft btn-sm" data-observe>Kiểm tra quan sát</button>
          <p class="sv-hint" data-msg aria-live="polite"></p>
        </div>
        <div>
          <p class="sv-hint" data-now aria-live="polite"></p>
          <p class="form-error" data-error role="alert" hidden></p>
          <div data-fig></div>
          <dl class="facts" data-values aria-live="polite"></dl>
        </div>
      </div>
    </section>`;
  const root = host.firstElementChild;
  const find = (s) => root.querySelector(s);

  /** So dự đoán với giá trị thật; chỉ so được khi đã đổi dữ kiện và đại lượng theo dõi còn nguyên nghĩa. */
  const verdict = (out) => {
    const guess = find('[data-predict]').value;
    if (!changes || !guess || guess === 'tôi chưa biết' || out?.[watch]?.[0] !== watched) return '';
    const delta = out[watch][1] - base[watch][1];
    const actual = Math.abs(delta) < 1e-9 ? 'giữ nguyên' : delta > 0 ? 'tăng' : 'giảm';
    return `Bạn dự đoán “${guess}”, lần thử này “${actual}” (${vi(base[watch][1])} → ${vi(out[watch][1])}). Hãy giải thích vì sao.`;
  };

  const draw = () => {
    c.in.forEach((s) => { find(`[data-out="${s.key}"]`).textContent = vi(params[s.key]); });
    const same = c.in.every((s) => params[s.key] === s.value);
    find('[data-now]').textContent = same ? `Đang xem dữ kiện gốc (${list(params)}).` : `Đang thử ${list(params)}. Dữ kiện gốc: ${list(defaults(c))}.`;
    // Đổi dữ kiện thì thông báo ghi nhận cũ không còn đúng nữa.
    find('[data-msg]').textContent = '';
    const error = find('[data-error]');
    try {
      const result = runCase(c, params);
      find('[data-fig]').innerHTML = drawFigure(result.fig, { current: result.cut || '', steps: caseSteps(c), all: true });
      find('[data-values]').innerHTML = result.out.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${vi(value)}</dd></div>`).join('');
      find('[data-verdict]').textContent = verdict(result.out);
      error.hidden = true;
    } catch (e) {
      find('[data-fig]').innerHTML = '';
      find('[data-values]').innerHTML = '';
      find('[data-verdict]').textContent = '';
      error.hidden = false;
      error.textContent = e.message;
    }
  };

  root.addEventListener('input', (e) => {
    const name = e.target.dataset.param;
    if (!name) return;
    params = { ...params, [name]: Number(e.target.value) };
    changes += 1;
    try { storage?.setItem(key, JSON.stringify(params)); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
    draw();
  });
  find('[data-predict]').addEventListener('change', draw);
  find('[data-reset]').addEventListener('click', () => {
    params = defaults(c);
    changes = 0;
    storage?.removeItem(key);
    root.querySelectorAll('[data-param]').forEach((el) => { el.value = params[el.dataset.param]; });
    draw();
  });
  find('[data-observe]').addEventListener('click', () => {
    const text = find('[data-note]').value.trim();
    const msg = find('[data-msg]');
    if (c.in.every((s) => params[s.key] === s.value)) { msg.textContent = 'Hãy đổi ít nhất một dữ kiện trước.'; return; }
    const rows = changedRows(c, params);
    if (!rows) { msg.textContent = 'Dữ kiện này chưa tính được. Hãy chọn giá trị khác.'; return; }
    const wrong = rows.filter((r, i) => find(`[data-changed="${i}"]`).checked !== r.changed);
    if (wrong.length) { msg.textContent = `Chưa khớp ở ${wrong.length}/${rows.length} đại lượng. So lại từng dòng với dữ kiện gốc rồi kiểm tra lần nữa.`; return; }
    const say = rows.map((r) => `${r.label}: ${r.changed ? `${vi(r.before)} → ${r.after === null ? 'không còn trong mô hình này' : vi(r.after)}` : `giữ nguyên ${vi(r.before)}`}`).join('; ');
    msg.textContent = `Đúng. ${say}. Đã ghi nhận bước khám phá, chưa phải đánh giá thành thạo.`;
    onObservation({ params: { ...params }, observation: `${say}${text ? ` | ${text}` : ''}`.slice(0, 600), checks: changes });
  });
  draw();
}
