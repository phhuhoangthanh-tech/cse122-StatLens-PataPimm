/** Bước E của case mở đầu, bản có câu hỏi gắn với hình: dự đoán → thử → đọc trước/sau → phản ví dụ. */
import { drawFigure } from '../visual-lens/examples.js';
import { escapeHtml } from '../../main.js';
import { runCase, defaults, caseSteps, vi } from './cases/index.js';
import { signsOf, fits } from './cases/quiz-ch1-2.js';
import { compare } from './ask-reason.js';

const WORD = { '+': '↑ tăng', '-': '↓ giảm', 0: '= giữ nguyên', '?': 'không so được' };
const UNKNOWN = 'x';

export function mountQuizLab(host, lesson, quiz, { saved, storage = globalThis.sessionStorage, onObservation = () => {} } = {}) {
  const c = lesson.anchor;
  const key = `statlens_anchor:${lesson.id}`;
  let stored = null;
  try { stored = JSON.parse(storage?.getItem(key) || 'null'); } catch { /* bản nháp hỏng: bắt đầu lại */ }
  stored = saved || stored;
  let params = c.in.reduce((all, s) => (Number.isFinite(stored?.[s.key]) && stored[s.key] >= s.min && stored[s.key] <= s.max
    ? { ...all, [s.key]: stored[s.key] } : all), defaults(c));
  let guess = stored?.guess ?? '';
  let chosen = [];
  let changes = 0;
  let simple = false;
  let pointed = '';
  /** Các trạng thái đã xem trong phiên, để Hỏi AI phân biệt số của lần trước. */
  const past = [];
  const base = runCase(c).out;
  const tested = runCase(c, { ...defaults(c), ...quiz.test }).out;
  const truth = signsOf(base, tested);
  // Xoay thứ tự theo mã bài: cố định giữa các lần mở, phương án đúng không luôn đứng đầu.
  const turn = [...lesson.code].reduce((s, ch) => s + ch.charCodeAt(0), 0) % quiz.options.length;
  const options = quiz.options.map((_, i) => (i + turn) % quiz.options.length).map((i) => [String(i), quiz.options[i][0]]);
  const list = (values) => c.in.map((s) => `${s.label}: ${vi(values[s.key])}`).join('; ');
  const isAt = (set) => c.in.every((s) => params[s.key] === (set[s.key] ?? s.value));

  host.innerHTML = `
    <section class="lab" aria-label="Thí nghiệm trên case mở đầu">
      <div class="s-cols">
        <div>
          <p class="mb-1">${escapeHtml(c.s)}</p>
          <fieldset class="lab-changed"><legend>Dự đoán trước khi thử: ${escapeHtml(quiz.ask)}</legend>
            ${[...options, [UNKNOWN, 'Tôi chưa biết']].map(([id, text]) => `<label class="lens-radio"><input type="radio" name="quiz-${lesson.id}" value="${id}"> ${escapeHtml(text)}</label>`).join('')}</fieldset>
          <div class="lab-verdict" data-verdict aria-live="polite"></div>
          <div data-tools>
            ${c.in.map((s) => `<label class="lab-row"><span>${escapeHtml(s.label)}: <output data-out="${s.key}"></output></span>
              <input type="range" data-param="${s.key}" aria-label="${escapeHtml(s.label)}" min="${s.min}" max="${s.max}" step="${s.step}"></label>`).join('')}
            <div class="lab-buttons">
              <button type="button" class="btn btn-secondary btn-sm" data-go="reset">Đặt lại dữ kiện gốc</button>
              <button type="button" class="btn btn-secondary btn-sm" data-go="test">Thử tình huống dự đoán</button>
              <button type="button" class="btn btn-secondary btn-sm" data-go="counter">Xem phản ví dụ</button>
            </div>
          </div>
        </div>
        <div>
          <p class="sv-hint" data-now aria-live="polite"></p>
          <p class="form-error" data-error role="alert" hidden></p>
          <div data-fig></div>
          <div data-values></div>
          <p data-say aria-live="polite"></p>
          ${quiz.pick ? `<fieldset class="lab-changed" data-pickbox><legend>${escapeHtml(quiz.pick.ask)}</legend><div class="vl-chips" data-parts></div><p data-sum aria-live="polite"></p>
            <button type="button" class="btn btn-soft btn-sm" data-go="sum">Kiểm tra lựa chọn</button><p data-sum-msg aria-live="polite"></p></fieldset>` : ''}
        </div>
      </div>
    </section>`;
  const root = host.firstElementChild;
  const find = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const save = () => { try { storage?.setItem(key, JSON.stringify({ ...params, guess })); } catch { /* bộ nhớ phiên đầy: vẫn học tiếp được */ } };

  const parts = () => quiz.pick.parts(params);
  const drawPick = () => {
    if (!quiz.pick) return;
    const items = parts();
    find('[data-parts]').innerHTML = items.map(([label], i) => `<button type="button" class="vl-chip" data-part="${i}" aria-pressed="${chosen.includes(i)}">${escapeHtml(label)}</button>`).join('');
    const values = chosen.map((i) => items[i][1]);
    find('[data-sum]').textContent = values.length ? `Bạn đang chọn: ${values.map((v) => vi(v)).join(' + ')} = ${vi(values.reduce((s, v) => s + v, 0))}/${quiz.pick.total.toLocaleString('vi-VN')} ${quiz.pick.unit}.` : 'Bạn chưa chọn phần nào.';
  };

  const draw = () => {
    const open = guess !== '';
    c.in.forEach((s) => { find(`[data-out="${s.key}"]`).textContent = vi(params[s.key]); find(`[data-param="${s.key}"]`).value = params[s.key]; });
    all('[data-param], [data-go="reset"], [data-go="test"], [data-go="counter"]').forEach((el) => { el.disabled = !open; });
    all('[type="radio"]').forEach((el) => { el.checked = el.value === guess; el.disabled = open; });
    const atBase = isAt({});
    const atCounter = open && isAt(quiz.counter.set);
    find('[data-now]').textContent = !open ? 'Đang xem dữ kiện gốc. Chọn một dự đoán để mở thanh trượt.' : atBase ? `Đang xem dữ kiện gốc (${list(params)}).` : `Đang thử ${list(params)}.`;
    // Chưa dự đoán thì chỉ nhắc phải chọn; đã dự đoán thì đối chiếu bằng dấu của hai lần chạy mô hình.
    const right = guess !== UNKNOWN && open && fits(quiz.options[Number(guess)][1], truth);
    const unknown = guess === UNKNOWN;
    const answer = () => `<p><strong class="${right ? 'ok' : 'bad'}">${right ? '✓ Dự đoán khớp với mô hình.' : '✗ Mô hình cho kết quả khác.'}</strong> ${base.map(([label, v], i) => `${escapeHtml(label)}: ${vi(v)} → ${vi(tested[i][1])}`).join('; ')}.</p><p>${escapeHtml(quiz.why)}</p>`;
    find('[data-verdict]').innerHTML = !open ? '<p class="sv-hint">Kết quả sau khi đổi được che tới lúc bạn chọn.</p>'
      // Chưa biết thì không công bố kết quả: cho một việc nhỏ rồi để tự thử.
      : unknown ? `<p><strong>Đã ghi nhận là chưa biết.</strong> Thử một việc nhỏ: kéo một thanh trượt, rồi đọc dòng nào đổi.</p>${simple ? `<p>${escapeHtml(quiz.simpler || 'Chỉ nhìn một ô của hình và một dòng của bảng. Số đó tăng, giảm hay đứng yên?')}</p>` : ''}
        <div class="lab-buttons"><button type="button" class="btn btn-soft btn-sm" data-go="simpler">Giải thích đơn giản hơn</button><button type="button" class="btn btn-soft btn-sm" data-go="retry">Thử lại</button><a class="btn btn-soft btn-sm" href="#dashboard">Lưu và nghỉ</a></div>`
        // Dữ kiện đã khác mốc dự đoán: lời giải cũ thu vào lịch sử, không đứng cạnh kết quả mới.
        : isAt(quiz.test) ? answer() : `<details><summary>Lịch sử dự đoán (mốc: ${escapeHtml(list({ ...defaults(c), ...quiz.test }))})</summary>${answer()}</details>`;
    find('[data-say]').textContent = atCounter ? quiz.counter.say : open && !atBase && quiz.say ? quiz.say(params) : '';
    const error = find('[data-error]');
    try {
      const result = runCase(c, params);
      const signs = signsOf(base, result.out);
      const on = pointed || (quiz.on ? quiz.on(params) : atCounter ? quiz.counter.hl : isAt(quiz.test) ? quiz.hl : chosen.length ? chosen.map((i) => parts()[i][2]).join(' ') : result.cut || '');
      find('[data-fig]').innerHTML = drawFigure(result.fig, { current: on, steps: caseSteps(c), all: true });
      find('[data-values]').innerHTML = `<div class="table-wrap"><table class="data-table vl-table vl-track"><thead><tr><th scope="col">Đại lượng</th><th scope="col">Dữ kiện gốc</th>${atBase ? '' : '<th scope="col">Đang thử</th>'}</tr></thead>
        <tbody>${result.out.map(([label, value], i) => { const same = result.out.length === base.length; return `<tr class="${same && signs[i] !== '0' ? 'is-changed' : ''}"><th scope="row">${escapeHtml(label)}</th><td>${same ? vi(base[i][1]) : '—'}</td>${atBase ? '' : `<td>${vi(value)}<small>${same ? WORD[signs[i]] : ''}</small></td>`}</tr>`; }).join('')}</tbody></table></div>`;
      error.hidden = true;
    } catch (e) {
      find('[data-fig]').innerHTML = '';
      find('[data-values]').innerHTML = '';
      error.hidden = false;
      error.textContent = e.message;
    }
    if (quiz.pick) { find('[data-pickbox]').hidden = !error.hidden; if (error.hidden) drawPick(); }
  };

  const totalOf = (set) => (quiz.pick ? quiz.pick.right.reduce((s, i) => s + quiz.pick.parts(set)[i][1], 0) : null);
  /** Ghi trạng thái sắp bỏ đi. */
  const remember = () => {
    pointed = '';
    if (guess === '') return;
    try {
      const entry = { label: list(params), total: totalOf(params), rows: runCase(c, params).out.map(([k, v]) => [k, vi(v)]) };
      if (past.at(-1)?.label !== entry.label) past.push(entry);
      if (past.length > 40) past.shift();
    } catch { /* ngoài miền: không có số để nhớ */ }
  };
  const move = (next) => { remember(); params = { ...defaults(c), ...next }; changes += 1; save(); draw(); };
  const record = (what) => onObservation({ params: { ...params }, observation: what.slice(0, 600), checks: changes });
  const summary = (out) => base.map(([label, v], i) => `${label}: ${vi(v)} → ${vi(out[i]?.[1])}`).join('; ');

  const GO = {
    simpler: () => { simple = true; draw(); },
    retry: () => { guess = ''; simple = false; move({}); find('[type="radio"]').focus(); },
    reset: () => move({}),
    test: () => move(quiz.test),
    counter: () => { move(quiz.counter.set); record(`Phản ví dụ (${list(params)}): ${quiz.counter.say}`); },
    sum: () => {
      const items = parts();
      const missing = quiz.pick.right.filter((i) => !chosen.includes(i));
      const extra = chosen.filter((i) => !quiz.pick.right.includes(i));
      const name = (ids) => ids.map((i) => items[i][0]).join(', ');
      find('[data-sum-msg]').textContent = !chosen.length ? 'Hãy chọn ít nhất một phần.'
        : !missing.length && !extra.length ? `✓ Đúng các phần cần cộng: ${quiz.pick.right.map((i) => vi(items[i][1])).join(' + ')} = ${vi(quiz.pick.right.reduce((s, i) => s + items[i][1], 0))}/${quiz.pick.total.toLocaleString('vi-VN')}.`
          : `✗ ${[missing.length ? `Còn thiếu: ${name(missing)}` : '', extra.length ? `Chọn thừa: ${name(extra)}` : ''].filter(Boolean).join('. ')}. Đọc lại điều kiện của câu hỏi rồi chọn lại.`;
    }
  };

  root.addEventListener('input', ({ target }) => {
    if (!target.dataset.param) return;
    remember();
    params = { ...params, [target.dataset.param]: Number(target.value) };
    changes += 1;
    save();
    draw();
    if (quiz.pick) find('[data-sum-msg]').textContent = '';
  });
  root.addEventListener('change', ({ target }) => {
    if (target.type !== 'radio') return;
    guess = target.value;
    move(guess === UNKNOWN ? {} : quiz.test);
    record(`Dự đoán: ${guess === UNKNOWN ? 'chưa biết' : quiz.options[Number(guess)][0]}. ${guess === UNKNOWN ? '' : ` Kết quả: ${summary(tested)}`}`);
  });
  root.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (button?.dataset.go) GO[button.dataset.go]();
    if (button?.dataset.part) {
      const i = Number(button.dataset.part);
      chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i].sort((a, b) => a - b);
      find('[data-sum-msg]').textContent = '';
      draw();
      find(`[data-part="${i}"]`).focus();
    }
  });
  draw();
  return {
    /** Viền đúng một vùng trên hình; đổi dữ kiện thì bỏ viền. */
    point: (region) => {
      pointed = region;
      draw();
      find('[data-fig]').scrollIntoView?.({ block: 'nearest' });
    },
    /** Cho Mentor: chưa chọn dự đoán thì chỉ có đề, không có kết quả. */
    getSnapshot: () => {
      const open = guess !== '';
      let out = [];
      try { if (open) out = runCase(c, params).out; } catch { /* dữ kiện ngoài miền: không có số để đọc */ }
      return {
        title: 'Thí nghiệm trên case mở đầu', mode: open ? 'explore' : 'check', open, params: { ...params }, text: '',
        // Đã kéo khỏi đề gốc thì đọc số đang xem, không đọc lại câu chuyện ban đầu.
        given: isAt({}) ? c.s : `Đã đổi so với đề gốc. ${list(params)}.`,
        label: list(params), atBase: isAt({}), past: past.map((p) => ({ ...p })),
        parts: quiz.pick ? parts().map(([label, value, region]) => [label, open ? value : null, region]) : [],
        right: open && quiz.pick ? quiz.pick.right : [],
        outOf: quiz.pick ? `${quiz.pick.total.toLocaleString('vi-VN')} ${quiz.pick.unit}` : '',
        picked: quiz.pick ? chosen.map((i) => parts()[i][0]) : [],
        say: open ? { did: find('[data-now]').textContent, why: find('[data-say]').textContent, mean: '' } : null,
        rows: out.map(([label, value]) => [label, vi(value)]),
        // Bài 1.2 cần gốc và hiện tại để giải thích “sao lại giảm”; chưa chốt dự đoán thì không có.
        change: open && lesson.code === '1.2' ? compare({
          controls: c.in.map((s) => ({ k: s.key, label: s.label })), base: defaults(c), now: params, yName: 'Số bạn ở ít nhất một CLB',
          calc: (p) => { try { const rows = runCase(c, p).out; return { rows, y: rows[2][1] }; } catch (e) { return { err: e.message }; } }
        }) : null
      };
    }
  };
}
