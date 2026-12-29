/**
 * Thí nghiệm hai chế độ. Mỗi chế độ giữ bộ tham số riêng; một lần tính mô hình cấp số cho hình, bảng, lời và phần chấm.
 * Khám phá: đổi gì thấy ngay. Tự kiểm tra: che đáp án tới khi chốt, sai thì có đề khác.
 */
import { defaultParams, restoreParams } from './core.js';
import { createLabGrader, drawTask, taskKey } from './lab.js';
import { controlHtml, fieldHtml } from './widget.js';
import { esc, num } from './svg.js';

const noop = () => {};
const MODES = [['explore', 'Khám phá'], ['check', 'Tự kiểm tra']];
const optionText = (field, id) => field.options.find(([v]) => v === id)?.[1] || id;
const show = (field, value) => (field.type === 'set' ? value.map((v) => optionText(field, v)).join(', ') : field.type === 'choice' ? optionText(field, value) : num(value, 4));

/** Trạng thái đang hiển thị cho Mentor. Chưa chốt ở Tự kiểm tra thì chỉ có dữ kiện và lựa chọn của người học. */
export function labSnapshot(spec, { mode, view, params, result, before, key, task, tries = 0 }) {
  const open = mode === 'explore' || Boolean(task?.done);
  const base = { title: spec.title, mode, view, open, params: { ...params }, tries, picked: [], rows: [], say: null, given: '', text: '' };
  if (!result) return { ...base, open: false };
  const given = spec.lab.task(result, params);
  const picked = mode === 'check'
    ? spec.fields.map((f) => [f, task.responses[f.key]]).filter(([, v]) => v?.length).map(([f, v]) => show(f, v))
    : [];
  if (!open) return { ...base, given, picked, text: given };
  const say = mode === 'explore' ? spec.lab.say(result, params, before, key) : null;
  return { ...base, given, picked, say, rows: spec.lab.track(result, params), text: say?.did || given };
}

export function createLabWidget(host, spec, { initial, draft, onChange = noop, onDraft = noop, onObservation = noop, onError = noop, rng = Math.random } = {}) {
  const { lab } = spec;
  const uid = `vl-${spec.id}`;
  const grade = createLabGrader(spec);
  const views = lab.views || [];
  const old = draft?.check;
  let mode = draft?.mode === 'check' ? 'check' : 'explore';
  let view = views.some(([v]) => v === draft?.view) ? draft.view : views[0]?.[0];
  let seen = Array.isArray(draft?.seen) ? draft.seen.slice(-200) : [];
  let explore = { params: restoreParams(spec, draft?.params || initial), before: null, key: '' };
  let task = old?.params ? { ...old, params: restoreParams(spec, old.params), responses: old.responses || {} } : null;
  let score = { tries: draft?.score?.tries || 0, wrong: draft?.score?.wrong || 0, row: draft?.score?.row || 0 };
  let note = String(draft?.note || '');
  let changes = 0;
  let dragging = false;
  let result = null;

  host.innerHTML = `
    <section class="vl vl-lab" data-lesson="${esc(spec.id)}">
      <h4 class="vl-title">${esc(spec.title)}</h4>
      <p class="vl-intro">${esc(spec.intro)}</p>
      <div class="vl-modes" role="group" aria-label="Chế độ của thí nghiệm">${MODES.map(([id, label]) => `<button type="button" class="sc-chip" data-mode="${id}">${label}</button>`).join('')}</div>
      <div class="vl-grid-layout">
        <div class="vl-stage">
          <p class="vl-given" data-given></p>
          <div class="vl-controls" data-controls></div>
          ${views.length ? `<div class="vl-modes" role="group" aria-label="Cách nhìn, không đổi dữ kiện">${views.map(([id, label]) => `<button type="button" class="sc-chip" data-view-id="${id}">${esc(label)}</button>`).join('')}</div>` : ''}
          <p class="form-error" data-error role="alert" hidden></p>
          <div class="vl-view" data-view></div>
        </div>
        <div class="vl-task" data-side></div>
      </div>
    </section>`;
  const root = host.firstElementChild;
  const find = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];

  const now = () => (mode === 'explore' ? explore.params : task.params);
  const remember = (params) => { const key = taskKey(spec, params); if (!seen.includes(key)) seen = [...seen, key].slice(-200); };
  const save = () => onDraft({ mode, view, params: { ...explore.params }, check: task, seen, score, note });

  /** Chụp đúng một bộ dữ kiện thành đề; dữ kiện đã xem lời giải thì tính là có hỗ trợ. */
  const taskFrom = (params) => { task = { params: { ...params }, responses: {}, done: false, aided: seen.includes(taskKey(spec, params)) }; };
  const answering = () => Boolean(task && !task.done && Object.values(task.responses).some((v) => v.length));
  /** Đề mới luôn khác mọi đề đã xem lời giải, kể cả đã xem ở Khám phá. */
  const newTask = () => { task = { params: drawTask(spec, rng, seen), responses: {}, done: false, aided: false }; };

  const bounded = (c, params) => { if (!c.bounds) return c; const [min, max] = c.bounds(params); return { ...c, min, max }; };
  const controls = () => {
    const params = now();
    find('[data-controls]').innerHTML = `${spec.controls.filter((c) => c.type !== 'hidden').map((c) => controlHtml(bounded(c, params), params[c.key], uid)).join('')}
      <button type="button" class="btn btn-secondary btn-sm" data-reset>${mode === 'explore' ? 'Đặt lại' : 'Đổi đề khác'}</button>${mode === 'check' && lab.current
  ? '<button type="button" class="btn btn-secondary btn-sm" data-current>Làm bài với dữ kiện hiện tại</button><button type="button" class="btn btn-secondary btn-sm" data-original>Quay về dữ kiện ban đầu</button>' : ''}`;
    syncControls();
  };
  /** Mô hình có thể tự kẹp tham số (đổi bối cảnh): cập nhật ô điều khiển mà không dựng lại, để giữ focus. */
  const syncControls = () => {
    const params = now();
    spec.controls.filter((c) => c.when).forEach((c) => { find(`#${uid}-${c.key}`).closest('.vl-ctl').hidden = !c.when(params); });
    all('[data-ctl]').forEach((el) => { if (el.value !== String(params[el.dataset.ctl])) el.value = params[el.dataset.ctl]; });
    all('[data-out]').forEach((el) => { el.textContent = num(params[el.dataset.out]); });
    spec.controls.filter((c) => c.bounds).forEach((c) => { const el = find(`#${uid}-${c.key}`); if (el) [el.min, el.max] = c.bounds(params); });
    all('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(params[b.dataset.pick].includes(b.dataset.value))));
  };

  const sayHtml = () => {
    const { params, before, key } = explore;
    const say = lab.say(result, params, before, key);
    return `<p><strong>${esc(say.did)}</strong></p>${say.why ? `<p>${esc(say.why)}</p>` : ''}${say.mean ? `<p class="vl-mean">${esc(say.mean)}</p>` : ''}`;
  };
  const trackHtml = () => {
    const { params, before } = explore;
    const rows = lab.track(result, params);
    const past = before ? lab.track(before.r, before.p) : null;
    return `<div class="table-wrap"><table class="data-table vl-table vl-track"><thead><tr><th scope="col">Đại lượng</th>${past ? '<th scope="col">Trước</th>' : ''}<th scope="col">Bây giờ</th></tr></thead>
      <tbody>${rows.map(([label, value]) => {
    const prior = past?.find(([l]) => l === label)?.[1];
    return `<tr class="${past && prior !== value ? 'is-changed' : ''}"><th scope="row">${esc(label)}</th>${past ? `<td>${esc(prior ?? '—')}</td>` : ''}<td>${esc(value)}${past ? `<small>${prior === value ? 'giữ nguyên' : 'đã đổi'}</small>` : ''}</td></tr>`;
  }).join('')}</tbody></table></div>`;
  };

  const picks = () => Object.fromEntries(spec.fields.filter((f) => f.type === 'set').map((f) => [f.key, task?.responses[f.key] || []]));

  function draw() {
    const params = now();
    const error = find('[data-error]');
    const shown = mode === 'explore' || Boolean(task.done);
    try {
      result = spec.model(params);
      find('[data-view]').innerHTML = spec.view(result, params, shown, { view, mode, pick: mode === 'check' ? Object.values(picks()).flat() : [] });
      find('[data-given]').textContent = lab.task(result, params);
      error.hidden = true;
      if (shown) remember(params);
      onChange({ lessonId: spec.id, params: { ...params }, result });
    } catch (e) {
      result = null;
      find('[data-view]').innerHTML = '';
      find('[data-given]').textContent = '';
      error.hidden = false;
      error.textContent = e.message;
      onError(e);
    }
    all('[data-view-id]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.viewId === view)));
    if (mode !== 'explore') return;
    find('[data-say]').innerHTML = result ? sayHtml() : '<p>Bộ số này không hợp lệ nên chưa có kết quả. Kết quả cũ không còn áp dụng.</p>';
    find('[data-track]').innerHTML = result ? trackHtml() : '';
  }

  const drawPicks = () => spec.fields.filter((f) => f.type === 'set').forEach((f) => {
    const chosen = task.responses[f.key] || [];
    all(`[data-set="${f.key}"]`).forEach((b) => b.setAttribute('aria-pressed', String(chosen.includes(b.dataset.value))));
    find(`[data-picked="${f.key}"]`).textContent = `Bạn đang chọn: ${chosen.length ? show(f, chosen) : 'chưa chọn miền nào'}.`;
  });

  const partsHtml = (field, { hit, missing, extra }) => `<ul class="vl-parts">${[[hit, 'ok', '✓', 'chọn đúng'], [missing, 'miss', '＋', 'còn thiếu'], [extra, 'bad', '✗', 'chọn thừa']]
    .flatMap(([ids, cls, mark, text]) => ids.map((id) => `<li class="${cls}"><span aria-hidden="true">${mark}</span> ${esc(optionText(field, id))}: ${text}${lab.part ? ` (${esc(lab.part(id, result, task.params))})` : ''}</li>`)).join('')}</ul>`;

  function drawVerdicts() {
    const { verdicts } = grade(task.responses, result, task.params);
    const right = verdicts.every((v) => v.ok);
    all('[data-side] :is(input, select, [data-set], [data-check])').forEach((el) => { el.disabled = true; });
    find('[data-check]').hidden = true;
    find('[data-feedback]').innerHTML = `
      <p tabindex="-1" data-head><strong class="${right ? 'ok' : 'bad'}">${right ? '✓ Khớp với mô hình.' : `✗ Khớp ${verdicts.filter((v) => v.ok).length}/${verdicts.length} câu.`}</strong>${task.aided ? ' Đề này đã xem lời giải trước đó nên lượt này tính là có hỗ trợ.' : ''}</p>
      ${verdicts.map((v) => {
    const field = spec.fields.find((f) => f.key === v.key);
    return `<div class="vl-verdict"><p class="${v.ok ? 'ok' : 'bad'}">${v.ok ? '✓' : '✗'} ${esc(field.label)}</p>
        ${v.parts ? partsHtml(field, v.parts) : `<p>Bạn trả lời: ${esc(show(field, v.value))}.${v.ok ? '' : ` Mô hình cho: <strong>${esc(show(field, v.expected))}</strong>.`}</p>`}
        ${v.near ? `<p>${esc(v.near)}</p>` : ''}</div>`;
  }).join('')}
      <p><strong>${right ? 'Vì sao đúng' : 'Cách làm'}</strong></p><ol class="vl-solve">${lab.solve(result, task.params).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      ${score.row >= 3 && !right ? '<p>Ba đề liên tiếp chưa khớp. Hãy về Khám phá, đổi từng thứ một rồi đọc cột “Trước” và “Bây giờ”, hoặc mở bước N của bài.</p>' : ''}
      <button type="button" class="btn btn-primary" data-fresh>Thử ví dụ mới</button>`;
  }

  function side() {
    const el = find('[data-side]');
    if (mode === 'explore') {
      el.innerHTML = `<div data-say aria-live="polite" class="vl-say"></div><div data-track></div>
        <label class="vl-field" for="${uid}-note"><span>${esc(spec.observe)}</span>
          <textarea id="${uid}-note" class="form-control" rows="2" data-note></textarea></label>
        <button type="button" class="btn btn-soft" data-observe>Ghi nhận quan sát</button>
        <p class="sv-hint" data-observe-msg aria-live="polite"></p>`;
      find('[data-note]').value = note;
      return;
    }
    el.innerHTML = `<p><strong>Tự làm trước, đáp án hiện sau khi chốt</strong></p>
      ${task.aided ? '<p class="sv-hint">Đề này bạn đã xem lời giải, nên lượt này tính là có hỗ trợ.</p>' : ''}
      ${spec.fields.map((f) => `${fieldHtml(result && f.type === 'count' ? { ...f, placeholder: `Nhập số ${f.unit ? `${f.unit(result, task.params)} ` : ''}từ 0 đến ${f.max(result, task.params)}` } : f, uid)}
        ${f.type === 'set' ? `<p class="sv-hint">Có thể chọn nhiều miền, kể cả miền đang bằng 0. Bấm lại để bỏ chọn.</p><p data-picked="${f.key}" aria-live="polite"></p>` : ''}
        <p class="form-error" data-problem="${f.key}" hidden></p>`).join('')}
      <button type="button" class="btn btn-primary" data-check>Kiểm chứng</button>
      <div class="vl-feedback" data-feedback aria-live="polite"></div>
      <p class="sv-hint" data-score>${score.tries ? `Đã chốt ${score.tries} đề, ${score.wrong} đề chưa khớp. Nhập sai định dạng không tính.` : ''}</p>`;
    all('[data-field]').forEach((input) => {
      input.value = String(task.responses[input.dataset.field] || '');
      input.setAttribute('aria-describedby', `${uid}-p-${input.dataset.field}`);
      find(`[data-problem="${input.dataset.field}"]`).id = `${uid}-p-${input.dataset.field}`;
    });
    drawPicks();
    if (task.done && result) drawVerdicts();
  }

  function enter(next) {
    const from = mode;
    mode = next;
    // Đang trả lời dở thì giữ bản chụp đề cũ; không chấm bằng dữ kiện khác.
    if (mode === 'check' && lab.current && from === 'explore' && !answering()) taskFrom(explore.params);
    else if (mode === 'check' && (!task || (!lab.current && !task.done && seen.includes(taskKey(spec, task.params))))) newTask();
    root.dataset.mode = mode;
    all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    controls();
    // Khám phá: khung lời phải có sẵn để hình vẽ xong thì điền; Tự kiểm tra: khung câu hỏi cần kết quả mô hình.
    (mode === 'explore' ? [side, draw] : [draw, side]).forEach((run) => run());
    save();
  }

  /** Đổi dữ kiện: kết quả và lựa chọn cũ thuộc đề khác nên bỏ đi, không tính sai. */
  function setParam(key, value) {
    const held = now();
    if (JSON.stringify(held[key]) === JSON.stringify(value)) return;
    const next = lab.adjust ? lab.adjust({ ...held, [key]: value }, key) : { ...held, [key]: value };
    if (mode === 'explore') {
      // Kéo một mạch thì “Trước” là lúc bắt đầu kéo, không phải nấc liền kề.
      explore = { params: next, before: dragging ? explore.before : result && { r: result, p: held }, key };
      changes += 1;
      draw();
    } else {
      const touched = task.done || Object.values(task.responses).some((v) => v.length);
      task = { params: next, responses: {}, done: false, aided: seen.includes(taskKey(spec, next)) };
      draw();
      side();
      if (touched) find('[data-feedback]').innerHTML = '<p>Dữ kiện đã đổi nên câu trả lời cũ không còn áp dụng. Lần đổi này không tính sai.</p>';
    }
    syncControls();
    save();
  }

  function check() {
    if (!result || task.done) return;
    const { problems, verdicts } = grade(task.responses, result, task.params);
    spec.fields.forEach((f) => {
      const el = find(`[data-problem="${f.key}"]`);
      const own = problems.find((x) => x.key === f.key);
      el.hidden = !own;
      el.textContent = own?.problem || '';
      find(`[data-field="${f.key}"]`)?.setAttribute('aria-invalid', String(Boolean(own)));
    });
    if (problems.length) {
      find(`[data-field="${problems[0].key}"], [data-set="${problems[0].key}"]`)?.focus();
      return;
    }
    const right = verdicts.every((v) => v.ok);
    score = { tries: score.tries + 1, wrong: score.wrong + Number(!right), row: right ? 0 : score.row + 1 };
    task = { ...task, done: true };
    draw();
    side();
    save();
    find('[data-head]').focus({ preventScroll: true });
    onObservation({ lessonId: spec.id, params: { ...task.params }, observation: `Tự kiểm tra: khớp ${verdicts.filter((v) => v.ok).length}/${verdicts.length} câu${task.aided ? ' (có hỗ trợ)' : ''}`, checks: score.tries });
  }

  const togglePick = (key, value) => {
    if (task.done) return;
    const held = task.responses[key] || [];
    task = { ...task, responses: { ...task.responses, [key]: held.includes(value) ? held.filter((v) => v !== value) : [...held, value] } };
    draw();
    drawPicks();
    save();
  };

  const onInput = ({ target, type }) => {
    if (target.dataset.ctl) {
      const control = spec.controls.find((c) => c.key === target.dataset.ctl);
      setParam(control.key, control.type === 'range' ? Number(target.value) : target.value);
      dragging = type === 'input' && control.type === 'range';
    } else if (target.dataset.field) {
      task = { ...task, responses: { ...task.responses, [target.dataset.field]: target.value } };
      save();
    } else if ('note' in target.dataset) { note = target.value; save(); }
  };

  const ACTIONS = {
    mode: (b) => { if (b.dataset.mode !== mode) enter(b.dataset.mode); },
    viewId: (b) => { view = b.dataset.viewId; draw(); save(); },
    pick: (b) => {
      const held = now()[b.dataset.pick];
      setParam(b.dataset.pick, held.includes(b.dataset.value) ? held.filter((v) => v !== b.dataset.value) : [...held, b.dataset.value]);
    },
    set: (b) => togglePick(b.dataset.set, b.dataset.value),
    check,
    fresh: () => { newTask(); enter('check'); find('[data-side] :is(button, input, select)')?.focus(); },
    current: () => { taskFrom(explore.params); enter('check'); },
    original: () => { const first = defaultParams(spec); taskFrom({ ...task.params, ...Object.fromEntries(lab.current.map((k) => [k, first[k]])) }); enter('check'); },
    reset: () => {
      if (mode === 'check') { newTask(); enter('check'); return; }
      explore = { params: defaultParams(spec), before: null, key: '' };
      changes = 0;
      draw();
      syncControls();
      save();
    },
    observe: () => {
      const msg = find('[data-observe-msg]');
      if (!changes) { msg.textContent = 'Hãy đổi ít nhất một dữ kiện trước.'; return; }
      msg.textContent = 'Đã ghi nhận quan sát. Đây là bằng chứng khám phá, chưa phải đánh giá thành thạo.';
      onObservation({ lessonId: spec.id, params: { ...explore.params }, observation: note.trim().slice(0, 600), checks: changes });
    }
  };
  const onClick = ({ target }) => {
    const region = target.closest('[data-region]');
    const setField = spec.fields.find((f) => f.type === 'set');
    if (region && setField && mode === 'check') { togglePick(setField.key, region.dataset.region); return; }
    const button = target.closest('button');
    const name = button && Object.keys(ACTIONS).find((k) => k in button.dataset);
    if (name) ACTIONS[name](button);
  };

  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);
  root.addEventListener('click', onClick);
  enter(mode);

  return {
    /** Cho Mentor: khi Tự kiểm tra chỉ có dữ kiện của đề, không có đáp án. */
    getSnapshot: () => labSnapshot(spec, { mode, view, params: now(), result, before: explore.before, key: explore.key, task, tries: score.tries }),
    destroy() {
      root.removeEventListener('input', onInput);
      root.removeEventListener('change', onInput);
      root.removeEventListener('click', onClick);
    }
  };
}
