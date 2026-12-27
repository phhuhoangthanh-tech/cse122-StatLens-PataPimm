/**
 * 04I · Tự dựng lý thuyết ở bước N: chọn vai trò, ghép biểu thức từ đại lượng trên hình, đổi điều kiện,
 * dựng lại trên số mới. Chỉ luyện tập: không ghi điểm, không ghi Error DNA.
 */
import { esc } from '../visual-lens/svg.js';
import { N_SPECS } from './n-specs.js';
import { figure } from './n-figures.js';

export const VERSION = 1;
const fmt = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
const SHOW = { '*': '×', '/': '÷', '-': '−', '^2': '²' };
export const OPERATORS = ['+', '-', '*', '/', '(', ')', '^2', '√', 'ln', '⌈', '⌉'];

export const tokenize = (text) => text.match(/\^2|ln|√|⌈|⌉|\d+(?:\.\d+)?|[A-Za-z]\w*|[-+*/()]/g) || [];

/** Tính biểu thức dạng mảng ký hiệu, không dùng eval. Trả null nếu chưa thành câu hoặc ra ngoài miền. */
export function evaluate(tokens, vars) {
  let at = 0;
  const take = (t) => (tokens[at] === t ? (at += 1, true) : false);
  const need = (t) => { if (!take(t)) throw new Error('thiếu'); };
  const primary = () => {
    const t = tokens[at];
    at += 1;
    if (t === '(') { const v = sum(); need(')'); return v; }
    if (t === '⌈') { const v = sum(); need('⌉'); return Math.ceil(v - 1e-9); }
    if (t === '√') return Math.sqrt(power());
    if (t === 'ln') return Math.log(power());
    if (t === '-') return -power();
    if (/^\d/.test(t || '')) return Number(t);
    if (Object.hasOwn(vars, t)) return vars[t];
    throw new Error('lạ');
  };
  const power = () => { let v = primary(); while (take('^2')) v *= v; return v; };
  const product = () => {
    let v = power();
    while (tokens[at] === '*' || tokens[at] === '/') v = take('*') ? v * power() : (at += 1, v / power());
    return v;
  };
  function sum() {
    let v = product();
    while (tokens[at] === '+' || tokens[at] === '-') v = take('+') ? v + product() : (at += 1, v - product());
    return v;
  }
  try {
    const v = sum();
    return at === tokens.length && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

const valuesOf = (step, data = step.v) => Object.fromEntries(Object.entries(data).map(([k, [, value]]) => [k, value]));
const near = (a, b) => a !== null && Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * 1e-4);

/** kind: empty | invalid | ok | roles | wrong (kèm lời của ngộ nhận khớp) | other */
export function judge(step, tokens, data = step.v) {
  if (!tokens.length) return { kind: 'empty' };
  const vars = valuesOf(step, data);
  const value = evaluate(tokens, vars);
  if (value === null) return { kind: 'invalid' };
  const required = step.req || [...new Set(tokenize(step.f).filter((t) => Object.hasOwn(vars, t)))];
  const missing = required.filter((k) => !tokens.includes(k));
  if (near(value, evaluate(tokenize(step.f), vars))) return missing.length ? { kind: 'roles', value, missing } : { kind: 'ok', value };
  const hit = step.wrongs.findIndex(([expr]) => near(value, evaluate(tokenize(expr), vars)));
  return hit >= 0 ? { kind: 'wrong', value, hit, say: step.wrongs[hit][1] } : { kind: 'other', value };
}

/** Thứ tự hiển thị cố định theo khóa; phương án đúng (chỉ số 0 trong dữ liệu) không luôn đứng đầu. */
export const order = (seed, n) => Array.from({ length: n }, (_, i) => (i + [...seed].reduce((s, c) => s + c.charCodeAt(0), 0)) % n);

/** Câu chữ của biểu thức: dùng tên đại lượng để đọc được, không chỉ ký hiệu. */
export const readable = (tokens) => tokens.map((t) => SHOW[t] || t).join(' ');

const load = (storage, key) => {
  try { const s = JSON.parse(storage?.getItem(key)); return s?.version === VERSION ? s : { version: VERSION, at: 0, steps: {} }; } catch { return { version: VERSION, at: 0, steps: {} }; }
};

function bars(step, data, lit) {
  const entries = Object.entries(data);
  const top = Math.max(1, ...entries.map(([, [, v]]) => Math.abs(v)));
  const scale = (v) => Math.max(2, (Math.abs(v) / (Math.abs(v) <= 1 ? 1 : top)) * 100);
  return `<figure class="nb-fig" aria-label="Các đại lượng đã cho">${entries.map(([k, [label, v]]) => `
    <div class="lab-row" data-bar="${k}"${lit === k ? ' style="outline:2px solid currentColor"' : ''}><span><code>${esc(k)}</code> ${esc(label)}: <strong>${fmt(v)}</strong></span>
    <svg viewBox="0 0 100 6" preserveAspectRatio="none" width="100%" height="10" aria-hidden="true"><rect width="${scale(v)}" height="6" fill="currentColor" opacity="${lit === k ? 1 : 0.35}"></rect></svg></div>`).join('')}
    <figcaption class="sv-hint">Thanh có giá trị từ 0 đến 1 vẽ theo thang 1; thanh còn lại theo số lớn nhất. Giá trị âm vẽ theo độ lớn, xem dấu ở số.</figcaption></figure>`;
}

export function mountBuilder(host, lesson, { user, storage = globalThis.localStorage } = {}) {
  const spec = N_SPECS[lesson.code];
  if (!spec) { host.hidden = true; return; }
  const key = `statlens_nb:${user?.id || 'guest'}:${lesson.id}`;
  let state = load(storage, key);
  let lit = null;
  const save = () => { try { storage?.setItem(key, JSON.stringify(state)); } catch { /* bộ nhớ đầy: vẫn học tiếp được */ } };
  const current = () => spec.steps[Math.min(state.at, spec.steps.length - 1)];
  const memo = () => (state.steps[state.at] ||= { pick: null, tokens: [], fails: 0, help: false, done: false, why: '' });

  /* Câu chọn: hình dữ kiện ban đầu; câu đổi điều kiện đã trả lời đúng thì thêm hình sau khi đổi. */
  const pickFigure = (step, m) => {
    const given = spec.steps.find((s) => s.f)?.v || {};
    const changed = (step.t === 'Đổi điều kiện' || step.t === 'Phản ví dụ') && m.done;
    return `${figure(lesson.code, given, null, 'show')}${changed ? figure(lesson.code, given, null, 'after') : ''}`;
  };

  const pickHtml = (step, m) => {
    const chosen = m.pick;
    const options = order(`${lesson.code}-${state.at}`, step.options.length).map((i) => `<button type="button" class="choice${chosen === i ? (i === 0 ? ' is-right' : ' is-wrong') : ''}" data-pick="${i}" aria-pressed="${chosen === i}">${esc(step.options[i][0])}</button>`).join('');
    const say = chosen === null ? '' : chosen === 'x' ? `<strong>Chưa biết cũng được.</strong> ${esc(step.hint)}` : chosen === 0 ? `<strong class="ok">Đúng.</strong> ${esc(step.options[0][1])}` : `<strong>Thử xem lại.</strong> ${esc(step.options[chosen][1])}${m.fails > 1 ? ` ${esc(step.hint)}` : ''}`;
    return `<div class="choices" role="group" aria-label="Phương án">${options}<button type="button" class="choice" data-pick="x" aria-pressed="${chosen === 'x'}">Tôi chưa biết</button></div>
      <div class="exercise-fb" data-fb aria-live="polite">${say ? `<p>${say}</p>` : ''}</div>`;
  };

  const feedback = (step, m, data) => {
    if (!m.checked) return '';
    const r = judge(step, m.tokens, data);
    if (r.kind === 'empty') return 'Chưa có gì để kiểm. Bấm các đại lượng và phép tính để ghép.';
    if (r.kind === 'invalid') return 'Biểu thức chưa thành câu hoặc ra ngoài miền (chia cho 0, căn số âm, ln số không dương). Chưa tính là một lần sai.';
    if (r.kind === 'ok') return `<strong class="ok">Đúng${m.help ? ' (có hỗ trợ)' : ''}.</strong> Giá trị ${fmt(r.value)}. ${esc(step.why)}`;
    if (r.kind === 'roles') return `Số trùng (${fmt(r.value)}) nhưng chưa dùng ${r.missing.map((k) => `<code>${esc(k)}</code>`).join(', ')}. Ghép theo ý nghĩa của từng đại lượng, không ghép cho ra số.`;
    const first = r.kind === 'wrong' ? esc(r.say) : `Biểu thức cho ${fmt(r.value)}. Đọc lại câu hỏi: đại lượng nào là phần được xét, đại lượng nào là phần gốc?`;
    return `<strong>Chưa đúng.</strong> ${first}${m.fails > 1 ? ` <em>Gợi ý:</em> ${esc(step.hint)}` : ''}${m.fails > 2 ? ' Bạn có thể mở cách làm mẫu rồi dựng lại ở bước số mới.' : ''}`;
  };

  const buildHtml = (step, m, data) => {
    const chip = (t, label) => `<button type="button" class="vl-chip" data-token="${esc(t)}">${label}</button>`;
    return `${figure(lesson.code, data, lit) || bars(step, data, lit)}
      <p><strong>Biểu thức của bạn:</strong> <output data-expr aria-live="polite">${m.tokens.length ? esc(readable(m.tokens)) : '(chưa ghép)'}</output></p>
      <div class="vl-chips" role="group" aria-label="Đại lượng">${Object.entries(data).map(([k, [label]]) => chip(k, `<code>${esc(k)}</code> ${esc(label)}`)).join('')}${(step.k || []).map((c) => chip(String(c), c)).join('')}</div>
      <div class="vl-chips mt-2" role="group" aria-label="Phép tính">${OPERATORS.map((o) => chip(o, o === '^2' ? 'bình phương' : SHOW[o] || o)).join('')}</div>
      <div class="flex wrap gap-2 mt-2"><button type="button" class="btn btn-primary btn-sm" data-check>Kiểm tra</button>
        <button type="button" class="btn btn-soft btn-sm" data-undo>Hoàn tác</button><button type="button" class="btn btn-soft btn-sm" data-clear>Xóa</button>
        <button type="button" class="btn btn-soft btn-sm" data-unknown>Tôi chưa biết</button>
        ${m.help || m.fails > 2 ? '<button type="button" class="btn btn-soft btn-sm" data-sample>Xem cách làm mẫu</button>' : ''}</div>
      <div class="exercise-fb" data-fb aria-live="polite"><p>${feedback(step, m, data)}</p>${m.sample ? `<p>Một cách làm: <strong>${esc(readable(tokenize(step.f)))}</strong>. ${esc(step.why)}</p>` : ''}</div>`;
  };

  const draw = (focus) => {
    const step = current();
    const m = memo();
    const data = step.v;
    host.innerHTML = `<section class="fd-pre mb-3" aria-labelledby="nb-${lesson.id}">
      <h4 id="nb-${lesson.id}">Tự dựng: ${esc(spec.title)}</h4>
      <p class="sv-hint">${esc(spec.kind)} Dữ liệu giả lập, không tính điểm.</p>
      <div class="vl-chips" role="group" aria-label="Các bước dựng">${spec.steps.map((s, i) => `<button type="button" class="sc-chip${i === state.at ? ' is-active' : ''}" data-step="${i}" aria-pressed="${i === state.at}">${i + 1}. ${esc(s.t)}${state.steps[i]?.done ? ' ✓' : ''}</button>`).join('')}</div>
      <p class="mt-2">${esc(step.story || spec.story)}</p>
      <p><strong>${esc(step.ask)}</strong></p>
      ${step.options ? `${pickFigure(step, m)}${pickHtml(step, m)}` : buildHtml(step, m, data)}
      ${m.done ? `<label for="nb-why-${lesson.id}">Giải thích một bước bằng lời của bạn (tự đối chiếu, không chấm)</label><textarea id="nb-why-${lesson.id}" class="form-control" rows="2" data-why></textarea>` : ''}
      <div class="flex wrap gap-2 mt-2">${state.at > 0 ? '<button type="button" class="btn btn-secondary btn-sm" data-go="-1">← Bước trước</button>' : ''}
        ${state.at < spec.steps.length - 1 ? '<button type="button" class="btn btn-secondary btn-sm" data-go="1">Bước tiếp →</button>' : ''}
        <button type="button" class="btn btn-soft btn-sm" data-reset>Đặt lại bài dựng</button></div>
    </section>`;
    if (m.done) host.querySelector('[data-why]').value = m.why;
    if (focus) host.querySelector(focus)?.focus({ preventScroll: true });
  };

  const actions = {
    '[data-step]': (el) => { state.at = Number(el.dataset.step); lit = null; return `[data-step="${state.at}"]`; },
    '[data-go]': (el) => { state.at += Number(el.dataset.go); lit = null; return `[data-step="${state.at}"]`; },
    '[data-pick]': (el) => {
      const m = memo();
      m.pick = el.dataset.pick === 'x' ? 'x' : Number(el.dataset.pick);
      if (m.pick === 0) m.done = true; else if (m.pick === 'x') m.help = true; else m.fails += 1;
      return `[data-pick="${el.dataset.pick}"]`;
    },
    '[data-token]': (el) => { const m = memo(); m.tokens.push(el.dataset.token); m.checked = false; lit = current().v[el.dataset.token] ? el.dataset.token : lit; return `[data-token="${el.dataset.token}"]`; },
    '[data-undo]': () => { const m = memo(); m.tokens.pop(); m.checked = false; return '[data-undo]'; },
    '[data-clear]': () => { const m = memo(); m.tokens = []; m.checked = false; return '[data-clear]'; },
    '[data-check]': () => {
      const m = memo();
      const r = judge(current(), m.tokens);
      m.checked = true;
      if (r.kind === 'ok') m.done = true;
      else if (r.kind === 'wrong' || r.kind === 'other') m.fails += 1;
      return '[data-check]';
    },
    '[data-unknown]': () => { const m = memo(); m.help = true; m.checked = false; m.fails = Math.max(m.fails, 3); return '[data-sample]'; },
    '[data-sample]': () => { const m = memo(); m.help = true; m.sample = true; return '[data-sample]'; },
    '[data-reset]': () => { state = { version: VERSION, at: 0, steps: {} }; lit = null; return '[data-step="0"]'; }
  };
  actions['[data-var]'] = (el) => { const k = el.dataset.var; if (!current().f) return null; const m = memo(); m.tokens.push(k); m.checked = false; lit = k; return `[data-token="${k}"]`; };
  host.onclick = (e) => {
    const hit = Object.entries(actions).find(([selector]) => e.target.closest(selector));
    if (!hit) return;
    const focus = hit[1](e.target.closest(hit[0]));
    save();
    draw(focus);
  };
  host.oninput = (e) => { if (e.target.matches('[data-why]')) { memo().why = e.target.value; save(); } };
  draw();
}
