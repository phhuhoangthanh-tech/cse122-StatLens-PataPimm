/**
 * Visual Lens — widget DOM: điều khiển → mô hình toán → hình → tự tính → quan sát.
 * Mọi tác động ra ngoài đi qua callback (onChange / onObservation / onError).
 */
import { defaultParams, restoreParams, createFieldEvaluator } from './core.js';
import { esc, num } from './svg.js';
import { createLabWidget } from './lab-widget.js';

const noop = () => {};

export function controlHtml(c, value, uid) {
  const id = `${uid}-${c.key}`;
  if (c.type === 'select') {
    return `<label class="vl-ctl" for="${id}"><span>${esc(c.label)}</span>
      <select id="${id}" class="form-control" data-ctl="${c.key}">${c.options.map(([v, t]) =>
    `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  }
  if (c.type === 'pick') {
    return `<fieldset class="vl-ctl vl-pick"><legend>${esc(c.label)}</legend>${c.options.map(([v, t]) =>
      `<button type="button" class="vl-chip" data-pick="${c.key}" data-value="${esc(v)}" aria-pressed="${value.includes(v)}">${esc(t)}</button>`).join('')}</fieldset>`;
  }
  return `<label class="vl-ctl" for="${id}"><span>${esc(c.label)}: <output data-out="${c.key}">${num(value)}</output></span>
    <input id="${id}" type="range" data-ctl="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${value}"></label>`;
}

export function fieldHtml(f, uid) {
  const id = `${uid}-f-${f.key}`;
  if (f.type === 'choice') {
    return `<label class="vl-field" for="${id}"><span>${esc(f.label)}</span>
      <select id="${id}" class="form-control" data-field="${f.key}"><option value="">— chọn —</option>${f.options.map(([v, t]) =>
    `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`;
  }
  if (f.type === 'set') {
    return `<fieldset class="vl-field vl-pick"><legend>${esc(f.label)}</legend>${f.options.map(([v, t]) =>
      `<button type="button" class="vl-chip" data-set="${f.key}" data-value="${esc(v)}" aria-pressed="false">${esc(t)}</button>`).join('')}</fieldset>`;
  }
  return `<label class="vl-field" for="${id}"><span>${esc(f.label)}</span>
    <input id="${id}" class="form-control font-mono" data-field="${f.key}" inputmode="decimal" autocomplete="off" placeholder="${esc(f.placeholder || '0,25 · 1/4 · 25%')}"></label>`;
}

let widgetCount = 0;

/**
 * Gắn widget của một spec vào `host`. Trả `{ destroy, getSnapshot }`.
 * @param {object} callbacks onChange(snapshot) khi đổi tham số; onObservation(record) khi người học
 *   gửi quan sát; onError(error) khi tham số không hợp lệ.
 */
export function createVisualWidget(host, spec, options = {}) {
  if (spec.lab) return createLabWidget(host, spec, options);
  const { initial, draft, onChange = noop, onDraft = noop, onObservation = noop, onError = noop } = options;
  widgetCount += 1;
  const uid = `vl${widgetCount}`;
  const evaluate = createFieldEvaluator(spec.fields);
  let params = restoreParams(spec, draft?.params || initial);
  let checked = false;
  let checks = 0;
  let result = null;

  host.innerHTML = `
    <section class="vl" data-lesson="${esc(spec.id)}">
      <h4 class="vl-title">${esc(spec.title)}</h4>
      <p class="vl-intro">${esc(spec.intro)}</p>
      <div class="vl-grid-layout">
        <div class="vl-stage">
          <div class="vl-controls">${(spec.controls || []).map((c) => controlHtml(c, params[c.key], uid)).join('')}
            <button type="button" class="btn btn-secondary btn-sm" data-reset>Đặt lại</button></div>
          <p class="form-error" data-error role="alert" hidden></p>
          <div class="vl-view" data-view></div>
        </div>
        <div class="vl-task">
          <p><strong>Tự làm trước khi xem đáp số</strong></p>
          ${spec.prompt ? `<p class="sv-hint">${esc(spec.prompt)}</p>` : ''}
          ${spec.fields.map((f) => fieldHtml(f, uid)).join('')}
          <button type="button" class="btn btn-primary" data-check>Kiểm chứng</button>
          <div class="vl-feedback" data-feedback aria-live="polite"></div>
          <label class="vl-field" for="${uid}-note"><span>${esc(spec.observe)}</span>
            <textarea id="${uid}-note" class="form-control" rows="3" data-note></textarea></label>
          <button type="button" class="btn btn-soft" data-observe>Ghi nhận quan sát</button>
          <p class="sv-hint" data-observe-msg aria-live="polite"></p>
        </div>
      </div>
    </section>`;

  const root = host.firstElementChild;
  const find = (selector) => root.querySelector(selector);
  // Khôi phục phần đang làm dở (đổi bước L/E/N/S, quay lại hoặc tải lại trang).
  find('[data-note]').value = String(draft?.note || '');
  root.querySelectorAll('[data-field]').forEach((el) => { el.value = String(draft?.responses?.[el.dataset.field] || ''); });
  const saveDraft = () => onDraft({
    params: { ...params },
    note: find('[data-note]').value,
    responses: Object.fromEntries([...root.querySelectorAll('[data-field]')].map((el) => [el.dataset.field, el.value]))
  });

  function draw() {
    const errorEl = find('[data-error]');
    try {
      result = spec.model(params);
      find('[data-view]').innerHTML = spec.view(result, params, checked);
      errorEl.hidden = true;
      onChange({ lessonId: spec.id, params: { ...params }, result });
    } catch (error) {
      result = null;
      find('[data-view]').innerHTML = '';
      errorEl.hidden = false;
      errorEl.textContent = error.message;
      onError(error);
    }
  }

  const readResponses = () => Object.fromEntries(spec.fields.map((f) => [f.key, f.type === 'set'
    ? [...root.querySelectorAll(`[data-set="${f.key}"][aria-pressed="true"]`)].map((b) => b.dataset.value)
    : find(`[data-field="${f.key}"]`).value]));

  function check() {
    if (!result) return;
    const verdicts = evaluate(readResponses(), result, params);
    checks += 1;
    checked = true;
    const allOk = verdicts.every((v) => v.ok);
    find('[data-feedback]').innerHTML = `
      <ul>${verdicts.map((v) => `<li class="${v.ok ? 'ok' : 'bad'}">${v.ok ? '✓' : '✗'} ${esc(v.label)}</li>`).join('')}</ul>
      <p>${esc(allOk ? 'Khớp với mô hình.' : 'Chưa khớp — đối chiếu lời giải rồi đổi tham số để tự thử lại.')}</p>
      <p>${esc(spec.explain(result, params))}</p>`;
    draw();
  }

  const onInput = (event) => {
    const el = event.target.closest('[data-ctl]');
    if (!el) { saveDraft(); return; }
    const control = spec.controls.find((c) => c.key === el.dataset.ctl);
    params = { ...params, [control.key]: control.type === 'range' ? Number(el.value) : el.value };
    const out = find(`[data-out="${control.key}"]`);
    if (out) out.textContent = num(params[control.key]);
    find('[data-feedback]').innerHTML = checked ? '<p class="sv-hint">Tham số đã đổi — tính lại rồi bấm Kiểm chứng.</p>' : '';
    draw();
    saveDraft();
  };

  const onClick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.pick) {
      const key = button.dataset.pick;
      const value = button.dataset.value;
      const next = params[key].includes(value) ? params[key].filter((v) => v !== value) : [...params[key], value];
      params = { ...params, [key]: next };
      button.setAttribute('aria-pressed', String(next.includes(value)));
      draw();
      saveDraft();
    } else if (button.dataset.set) {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    } else if (button.hasAttribute('data-check')) {
      check();
    } else if (button.hasAttribute('data-reset')) {
      params = defaultParams(spec);
      checked = false;
      root.querySelectorAll('[data-ctl]').forEach((el) => { el.value = params[el.dataset.ctl]; });
      root.querySelectorAll('[data-out]').forEach((el) => { el.textContent = num(params[el.dataset.out]); });
      root.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(params[b.dataset.pick].includes(b.dataset.value))));
      find('[data-feedback]').innerHTML = '';
      draw();
      saveDraft();
    } else if (button.hasAttribute('data-observe')) {
      const text = find('[data-note]').value.trim();
      const msg = find('[data-observe-msg]');
      if (!checks) { msg.textContent = 'Hãy tự tính và bấm Kiểm chứng ít nhất một lần trước.'; return; }
      msg.textContent = 'Đã ghi nhận quan sát (đây là bằng chứng khám phá, chưa phải đánh giá thành thạo).';
      onObservation({ lessonId: spec.id, params: { ...params }, observation: text.slice(0, 600), checks });
    }
  };

  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);
  root.addEventListener('click', onClick);
  draw();

  return {
    getSnapshot: () => ({ params: { ...params }, checked, checks }),
    destroy() {
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onInput);
      root.removeEventListener('click', onClick);
    }
  };
}
