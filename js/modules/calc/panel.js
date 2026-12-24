/**
 * Giao diện máy tính khoa học, dùng chung cho ngăn “Tính nhanh” trong bài và trang Máy tính.
 * Mọi thao tác phím đi qua một listener trên khung; vẽ lại chỉ đổi nội dung, không gắn thêm listener.
 */
import { escapeHtml } from '../../main.js';
import { CalcError, formatNumber, fullText, unpack } from './engine.js';
import { describe } from './session.js';
import { KEY_GROUPS, KEYS, insertText, moveLeft, moveRight, deleteBack, toggleSign } from './keys.js';
import { oneVariable, twoVariables, DISTRIBUTIONS, DIST_BY_KEY } from './stat-dist.js';

const MODES = [['calc', 'Tính'], ['stat', 'STAT'], ['dist', 'DIST']];
const ROWS = 6;
let serial = 0;

const keyHtml = (k, related) => `<button type="button" class="calc-key ${k.id === 'equals' ? 'is-equals' : ''} ${related.includes(k.id) ? 'is-related' : ''}" data-key="${k.id}" aria-label="${escapeHtml(k.name)}${k.shift ? `. SHIFT: ${escapeHtml(k.shift.name)}` : ''}">
  ${k.shift ? `<small aria-hidden="true">${escapeHtml(k.shift.label)}</small>` : ''}<span aria-hidden="true">${escapeHtml(k.label)}</span></button>`;

/**
 * @param session  kết quả createCalcSession
 * @param related  mã phím hay dùng ở chương này
 * @param facts    () => chuỗi số có trong đề; chỉ chép khi người học chọn và bấm
 * @param targets  () => [{ label, set(text) }] ô số đang mở của bài; chỉ ghi sau khi xác nhận
 */
export function mountCalculator(host, { session, related = [], facts = null, targets = null, prompt = null } = {}) {
  const uid = `calc${serial += 1}`;
  const state = { mode: 'calc', shift: false, value: null, asFraction: false, stat: 'one', pending: null };
  const draft = session.draft;

  host.innerHTML = `
    <div class="calc" data-calc>
      ${prompt?.() ? `<details class="calc-prompt"><summary>Xem lại đề đang làm</summary><p>${escapeHtml(prompt())}</p></details>` : ''}
      <div class="calc-tabs" role="tablist" aria-label="Chế độ máy tính (MODE)">${MODES.map(([m, label]) => `<button type="button" role="tab" class="sc-chip" data-mode="${m}">${label}</button>`).join('')}</div>
      <div class="calc-status" data-status role="status"></div>
      <div data-view="calc">
        <div class="calc-screen">
          <label class="sr-only" for="${uid}-expr">Phép tính</label>
          <input id="${uid}-expr" class="calc-expr" data-expr type="text" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="220" aria-describedby="${uid}-err ${uid}-help" placeholder="Nhập phép tính">
          <output class="calc-out" data-out for="${uid}-expr" aria-live="polite"></output>
        </div>
        <p class="form-error calc-error" id="${uid}-err" data-err role="alert"></p>
        ${related.length ? `<div class="calc-related" role="group" aria-label="Phím hay dùng ở chương này"><span class="sv-hint">Hay dùng ở chương này</span>${related.map((id) => keyHtml(KEYS[id], [])).join('')}</div>` : ''}
        ${KEY_GROUPS.map((g) => `<div class="calc-keys ${g.big ? 'is-big' : ''}" style="--cols:${g.cols}" role="group" aria-label="${g.name}">${g.keys.map((k) => keyHtml(k, related)).join('')}</div>`).join('')}
        <details class="calc-help"><summary>Cách nhập và thứ tự phép tính</summary>
          <ul id="${uid}-help" class="lens-list">
            <li>Dấu phẩy (hoặc chấm) là dấu thập phân: 0,25. Không viết dấu phân cách hàng nghìn. Dấu ; ngăn đối số: ⁿ√(4;81).</li>
            <li>Viết đủ dấu ×: 2×π, 3×(4+1). Máy không tự đoán phép nhân.</li>
            <li>% nghĩa là chia cho 100: 200×15% = 30, còn 200+10% = 200,1.</li>
            <li>Thứ tự: ² ³ ⁻¹ ! % → lũy thừa (từ phải sang) → nCr, nPr → dấu âm → × ÷ → + −. Vì vậy −2² = −4 và (−2)² = 4.</li>
            <li>sin, cos, tan theo đơn vị DEG hoặc RAD ghi trên màn hình.</li>
            <li>Bàn phím: gõ trực tiếp, Enter để tính, Alt+S là SHIFT, Alt+A là AC, Alt+R đổi DEG/RAD. Trong bài học, Alt+K mở hoặc đóng, Esc đóng.</li>
          </ul></details>
      </div>
      <div data-view="stat" hidden></div>
      <div data-view="dist" hidden></div>
      ${facts || targets ? `<details class="calc-link" data-link><summary>Chuyển số với bài đang làm</summary><div data-link-body></div></details>` : ''}
      <details class="calc-history" data-history-box><summary>Lịch sử <span data-count></span></summary><div data-history></div></details>
    </div>`;

  const $ = (sel) => host.querySelector(sel);
  const input = $('[data-expr]');
  const err = $('[data-err]');

  /* ---------- Màn hình ---------- */
  const caret = () => ({ text: input.value, caret: input.selectionStart ?? input.value.length });
  const put = ({ text, caret: at }) => {
    input.value = text;
    input.focus({ preventScroll: true });
    input.setSelectionRange(at, at);
    typed();
  };
  /** Sửa biểu thức thì kết quả cũ biến mất, không nằm cạnh phép tính mới. */
  const typed = () => {
    state.value = null;
    err.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    session.setDraft({ expr: input.value });
    drawOut();
  };
  const drawOut = () => {
    const { decimal, fraction } = state.value ? describe(state.value) : { decimal: '', fraction: '' };
    $('[data-out]').textContent = !decimal ? '' : state.asFraction && fraction ? `= ${fraction}` : `= ${decimal}${fraction ? `  (${fraction})` : ''}`;
  };
  const drawStatus = () => {
    const m = session.memory;
    $('[data-status]').innerHTML = [`<b>${session.angle}</b>`, state.shift && '<b class="is-shift">SHIFT</b>', m.v !== 0 && `<b>M = ${escapeHtml(formatNumber(m.v, 6))}</b>`, session.ans.v !== 0 && `<span>Ans = ${escapeHtml(formatNumber(session.ans.v, 6))}</span>`].filter(Boolean).join(' ');
    host.querySelectorAll('[data-key="shift"]').forEach((b) => b.setAttribute('aria-pressed', String(state.shift)));
    host.querySelectorAll('[data-key="angle"] span').forEach((s) => { s.textContent = session.angle; });
    $('[data-calc]').classList.toggle('is-shift', state.shift);
  };
  const showError = (error) => {
    const at = error instanceof CalcError ? Math.min(error.at, input.value.length) : 0;
    const bad = input.value[at];
    err.textContent = `${error.message}${input.value ? ` (vị trí ${at + 1}${bad ? `, tại “${bad}”` : ', cuối biểu thức'})` : ''}`;
    input.setAttribute('aria-invalid', 'true');
    input.focus({ preventScroll: true });
    // Đặt con trỏ cạnh chỗ lỗi, không bôi đen: gõ tiếp sẽ không ghi đè. Thiếu ngoặc đóng thì bổ sung ở cuối.
    const next = /đóng ngoặc/.test(error.message) ? input.value.length : bad ? at + 1 : at;
    input.setSelectionRange(next, next);
  };
  const attempt = (work) => { try { return work(); } catch (error) { showError(error); return null; } };
  const calculate = () => attempt(() => {
    state.value = session.run(input.value);
    err.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    drawOut(); drawStatus(); drawHistory(); drawLink();
    return state.value;
  });
  /** Phép sửa văn bản thuần → callback của phím. */
  const edits = (change) => () => put(change(caret()));
  const remember = (sign) => () => {
    const value = state.value || (input.value.trim() ? calculate() : session.ans);
    if (value) { attempt(() => session.addMemory(value, sign)); drawStatus(); }
  };
  const ACTIONS = {
    angle: () => { session.toggleAngle(); typed(); },
    left: edits(moveLeft), right: edits(moveRight), del: edits(deleteBack), sign: edits(toggleSign),
    ac: () => put({ text: '', caret: 0 }),
    convert: () => { state.asFraction = !state.asFraction; if (!state.value && input.value.trim()) calculate(); drawOut(); if (state.value && !describe(state.value).fraction) err.textContent = Number.isInteger(state.value.v) ? 'Kết quả là số nguyên.' : 'Kết quả này không viết được thành phân số chính xác.'; },
    mplus: remember(1), mminus: remember(-1),
    mc: () => { session.clearMemory(); drawStatus(); },
    equals: calculate
  };
  const press = (id) => {
    const k = KEYS[id];
    if (k.act === 'shift') { state.shift = !state.shift; drawStatus(); return; }
    const does = state.shift && k.shift ? k.shift : k;
    state.shift = false;
    if (does.ins) {
      const { text, caret: at } = caret();
      const end = input.selectionEnd ?? at;
      // Sau khi có kết quả: phép toán nối tiếp từ Ans, còn số thì bắt đầu phép mới.
      const fresh = state.value && at === text.length;
      const follows = /^[+−×÷^/²³!%⁻CP]/.test(does.ins);
      put(insertText(fresh ? { text: follows ? 'Ans' : '', caret: follows ? 3 : 0 } : { text: text.slice(0, at) + text.slice(end), caret: at }, does.ins));
    } else ACTIONS[does.act]();
    drawStatus();
  };

  /* ---------- STAT ---------- */
  const cell = (col, row, value) => `<td><input class="form-control font-mono" data-cell="${col}" data-row="${row}" inputmode="decimal" autocomplete="off" aria-label="${col} hàng ${row + 1}" value="${escapeHtml(value ?? '')}"></td>`;
  const statRows = () => {
    const rows = session.draft.stat || [];
    return [...rows, ...Array.from({ length: Math.max(1, ROWS - rows.length) }, () => ['', ''])];
  };
  const drawStat = () => {
    const pairs = state.stat === 'two';
    $('[data-view="stat"]').innerHTML = `
      <div class="flex wrap gap-2 mb-2" role="group" aria-label="Loại dữ liệu">${[['one', 'Một biến x'], ['two', 'Dữ liệu cặp (x; y)']].map(([k, l]) => `<button type="button" class="sc-chip ${k === state.stat ? 'is-active' : ''}" data-stat="${k}" aria-pressed="${k === state.stat}">${l}</button>`).join('')}</div>
      <form data-stat-form novalidate>
        <div class="calc-table"><table class="data-table font-mono"><thead><tr><th scope="col">Hàng</th><th scope="col">x</th>${pairs ? '<th scope="col">y</th>' : ''}</tr></thead>
          <tbody>${statRows().map(([x, y], i) => `<tr><th scope="row">${i + 1}</th>${cell('x', i, x)}${pairs ? cell('y', i, y) : ''}</tr>`).join('')}</tbody></table></div>
        <div class="flex wrap gap-2 mt-2"><button type="submit" class="btn btn-primary btn-sm">Tính thống kê</button>
          <button type="button" class="btn btn-secondary btn-sm" data-add-row>Thêm hàng</button><button type="button" class="btn btn-soft btn-sm" data-clear-stat>Xóa bảng</button></div>
        <p class="form-error" data-stat-err role="alert"></p><div data-stat-out aria-live="polite"></div>
      </form>`;
  };
  const readCells = () => {
    const rows = [...host.querySelectorAll('[data-view="stat"] tbody tr')].map((tr) => ['x', 'y'].map((c) => tr.querySelector(`[data-cell="${c}"]`)?.value.trim() ?? ''));
    return rows.map(([x, y], i) => (state.stat === 'one' ? [x, (session.draft.stat || [])[i]?.[1] || ''] : [x, y]));
  };
  const saveCells = () => {
    const rows = readCells();
    session.setDraft({ stat: rows.slice(0, rows.findLastIndex((r) => r.some(Boolean)) + 1) });
  };
  const use = (value) => `<button type="button" class="btn btn-soft btn-sm" data-use="${value}">Dùng làm Ans</button>`;
  const resultRows = (rows) => `<ul class="calc-results">${rows.map((r) => `<li><div><strong>${escapeHtml(r.label)}</strong> <span class="font-mono">${r.value === null ? 'không xác định' : `= ${formatNumber(r.value)}`}</span>
      <small>${escapeHtml(r.value === null ? r.why : `${r.formula}${r.unit ? ` · ${r.unit}` : ''}`)}</small></div>${r.value === null ? '' : use(r.value)}</li>`).join('')}</ul>`;
  const runStat = () => {
    const number = (text, name) => { try { return session.peek(text).v; } catch (e) { throw new Error(`${name}: ${e.message}`); } };
    const errBox = $('[data-stat-err]'); const out = $('[data-stat-out]');
    try {
      const rows = readCells().map(([x, y], i) => ({ x, y, i })).filter((r) => r.x || (state.stat === 'two' && r.y));
      const holes = state.stat === 'two' && rows.find((r) => !r.x || !r.y);
      if (holes) throw new Error(`Hàng ${holes.i + 1} thiếu ${holes.x ? 'y' : 'x'}.`);
      const xs = rows.map((r) => number(r.x, `x hàng ${r.i + 1}`));
      out.innerHTML = resultRows(state.stat === 'one' ? oneVariable(xs) : twoVariables(rows.map((r, i) => [xs[i], number(r.y, `y hàng ${r.i + 1}`)])));
      errBox.textContent = '';
    } catch (error) { out.innerHTML = ''; errBox.textContent = error.message; }
  };

  /* ---------- DIST ---------- */
  const drawDist = () => {
    const saved = session.draft.dist || {};
    const d = DIST_BY_KEY[saved.key] || DISTRIBUTIONS[0];
    $('[data-view="dist"]').innerHTML = `
      <form data-dist-form novalidate>
        <label for="${uid}-dist">Phân phối và đại lượng</label>
        <select id="${uid}-dist" class="form-control" data-dist>${DISTRIBUTIONS.map((x) => `<option value="${x.key}" ${x === d ? 'selected' : ''}>${escapeHtml(x.label)}</option>`).join('')}</select>
        <p class="sv-hint mt-1"><span class="font-mono">${escapeHtml(d.formula)}</span><br>${escapeHtml(d.tail)}</p>
        <div class="calc-fields">${d.fields.map(([name, label]) => `<div><label for="${uid}-${name}">${escapeHtml(label)}</label><input id="${uid}-${name}" name="${name}" class="form-control font-mono" inputmode="decimal" autocomplete="off" value="${escapeHtml(saved.values?.[name] ?? '')}"></div>`).join('')}</div>
        <button type="submit" class="btn btn-primary btn-sm mt-2">Tính ${escapeHtml(d.kind)}</button>
        <p class="form-error" data-dist-err role="alert"></p><div data-dist-out aria-live="polite"></div>
      </form>`;
  };
  const distValues = () => Object.fromEntries([...host.querySelectorAll('[data-dist-form] input')].map((el) => [el.name, el.value.trim()]));
  const saveDist = () => session.setDraft({ dist: { key: $('[data-dist]').value, values: { ...session.draft.dist?.values, ...distValues() } } });
  const runDist = () => {
    const d = DIST_BY_KEY[$('[data-dist]').value];
    const errBox = $('[data-dist-err]'); const out = $('[data-dist-out]');
    try {
      const raw = distValues();
      const values = Object.fromEntries(d.fields.map(([name, label]) => {
        if (!raw[name]) throw new Error(`Hãy nhập ${label}.`);
        try { return [name, session.peek(raw[name]).v]; } catch (e) { throw new Error(`${label}: ${e.message}`); }
      }));
      const value = d.run(values);
      out.innerHTML = resultRows([{ label: d.label, value, formula: `${d.kind}, ${d.tail}`, unit: '' }]);
      errBox.textContent = '';
    } catch (error) { out.innerHTML = ''; errBox.textContent = error.message; }
  };

  /* ---------- Lịch sử và chuyển số ---------- */
  const drawHistory = () => {
    const items = session.history;
    $('[data-count]').textContent = `(${items.length})`;
    $('[data-history]').innerHTML = items.length ? `<ul class="calc-results">${items.map((h) => `<li><div><span class="font-mono">${escapeHtml(h.expr)}</span> <strong class="font-mono">= ${escapeHtml(describe(unpack(h.value)).decimal)}</strong><small>${escapeHtml([h.angle, h.used].filter(Boolean).join(' · '))}</small></div>
      <div class="flex wrap gap-1"><button type="button" class="btn btn-secondary btn-sm" data-h-edit="${escapeHtml(h.id)}">Sửa</button><button type="button" class="btn btn-soft btn-sm" data-h-use="${escapeHtml(h.id)}">Lấy kết quả</button><button type="button" class="btn btn-soft btn-sm" data-h-del="${escapeHtml(h.id)}" aria-label="Xóa ${escapeHtml(h.expr)} khỏi lịch sử">Xóa</button></div></li>`).join('')}</ul>
      <button type="button" class="btn btn-soft btn-sm" data-h-clear>Xóa toàn bộ lịch sử</button>` : '<p class="sv-hint">Chưa có phép tính nào.</p>';
  };
  const drawLink = () => {
    const body = $('[data-link-body]');
    if (!body) return;
    const numbers = facts?.() || [];
    const open = targets?.() || [];
    state.pending = null;
    body.innerHTML = `
      <p class="sv-hint">Máy chỉ chép khi bạn chọn và bấm. Không tự lập công thức, không tự nộp.</p>
      ${numbers.length ? `<label for="${uid}-fact">Số có trong đề</label><div class="flex wrap gap-2"><select id="${uid}-fact" class="form-control" data-fact>${numbers.map((n) => `<option>${escapeHtml(n)}</option>`).join('')}</select><button type="button" class="btn btn-secondary btn-sm" data-take>Đưa vào phép tính</button></div>` : ''}
      ${open.length ? `<label for="${uid}-target" class="mt-2">Chép kết quả vào ô</label><div class="flex wrap gap-2"><select id="${uid}-target" class="form-control" data-target>${open.map((t, i) => `<option value="${i}">${escapeHtml(t.label)}</option>`).join('')}</select><button type="button" class="btn btn-secondary btn-sm" data-give>Chép…</button></div>` : '<p class="sv-hint">Bài đang mở không có ô số nào chờ nhập.</p>'}
      <div data-confirm role="status"></div>`;
  };
  const askGive = () => {
    const value = state.value || (input.value.trim() ? calculate() : session.ans);
    if (!value) return;
    const select = $('[data-target]');
    const target = (targets?.() || [])[Number(select?.value)];
    // Câu đã đổi từ lúc mở danh sách: đọc lại, không chép nhầm ô.
    if (!target || target.label !== select.selectedOptions[0]?.textContent) { drawLink(); return; }
    state.pending = { target, text: formatNumber(value.v).replace('−', '-') };
    $('[data-confirm]').innerHTML = `<p class="mt-2">Chép <strong class="font-mono">${escapeHtml(state.pending.text)}</strong> vào ô “${escapeHtml(target.label)}”? Bạn vẫn phải tự bấm chốt câu trả lời.</p>
      <div class="flex wrap gap-2"><button type="button" class="btn btn-primary btn-sm" data-yes>Xác nhận chép</button><button type="button" class="btn btn-soft btn-sm" data-no>Thôi</button></div>`;
    $('[data-yes]').focus();
  };

  const setMode = (mode) => {
    state.mode = mode;
    host.querySelectorAll('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== mode; });
    host.querySelectorAll('[data-mode]').forEach((b) => { b.classList.toggle('is-active', b.dataset.mode === mode); b.setAttribute('aria-selected', String(b.dataset.mode === mode)); });
    if (mode === 'stat') drawStat();
    if (mode === 'dist') drawDist();
  };
  const entryOf = (id) => session.history.find((h) => h.id === id);

  /** Bộ chọn → callback; một listener duy nhất trên khung. */
  const CLICKS = {
    key: (id) => press(id),
    mode: (m) => setMode(m),
    stat: (k) => { saveCells(); state.stat = k; drawStat(); },
    addRow: () => { saveCells(); session.setDraft({ stat: [...readCells(), ['', '']].slice(0, 200) }); drawStat(); [...host.querySelectorAll('[data-cell="x"]')].at(-1).focus(); },
    clearStat: () => { session.setDraft({ stat: [] }); drawStat(); },
    use: (v) => { state.value = session.keep(Number(v)); input.value = 'Ans'; session.setDraft({ expr: 'Ans' }); setMode('calc'); drawOut(); drawStatus(); drawLink(); input.focus({ preventScroll: true }); },
    hEdit: (id) => { const h = entryOf(id); setMode('calc'); if (h) put({ text: h.expr, caret: h.expr.length }); },
    hUse: (id) => { const h = entryOf(id); setMode('calc'); if (h) put(insertText(caret(), fullText(unpack(h.value).v))); },
    hDel: (id) => { session.removeHistory(id); drawHistory(); $('[data-history-box] summary').focus(); },
    hClear: () => { session.clearHistory(); drawHistory(); $('[data-history-box] summary').focus(); },
    take: () => { setMode('calc'); put(insertText(caret(), $('[data-fact]').value)); },
    give: askGive,
    yes: () => { state.pending?.target.set(state.pending.text); drawLink(); $('[data-confirm]').textContent = 'Đã chép. Kiểm tra lại ô đó trước khi chốt.'; },
    no: () => { state.pending = null; $('[data-confirm]').textContent = ''; $('[data-give]').focus(); }
  };
  const root = $('[data-calc]');
  root.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    const name = button && Object.keys(CLICKS).find((k) => k in button.dataset);
    if (!name) return;
    CLICKS[name](button.dataset[name]);
    // detail = 0: bấm bằng Enter/Space. Giữ focus ở phím để người dùng bàn phím đi tiếp từ đó.
    if (name === 'key' && e.detail === 0 && !err.textContent) button.focus({ preventScroll: true });
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.matches('[data-stat-form]')) runStat(); else runDist();
  });
  root.addEventListener('input', (e) => {
    if (e.target === input) typed();
    else if (e.target.matches('[data-cell]')) { saveCells(); $('[data-stat-out]').innerHTML = ''; } else if (e.target.closest('[data-dist-form]') && !e.target.matches('select')) { saveDist(); $('[data-dist-out]').innerHTML = ''; }
  });
  root.addEventListener('change', (e) => { if (e.target.matches('[data-dist]')) { saveDist(); drawDist(); $('[data-dist]').focus(); } });
  root.addEventListener('toggle', (e) => { if (e.target.matches('[data-link]') && e.target.open) drawLink(); }, true);
  const SHORTCUTS = { KeyS: 'shift', KeyA: 'ac', KeyR: 'angle' };
  root.addEventListener('keydown', (e) => {
    if (e.altKey && SHORTCUTS[e.code]) { e.preventDefault(); setMode('calc'); press(SHORTCUTS[e.code]); } else if (e.key === 'Enter' && e.target === input) { e.preventDefault(); calculate(); drawStatus(); }
  });

  input.value = draft.expr || '';
  setMode('calc');
  drawStatus(); drawHistory();
  if (input.value) {
    // Khôi phục phép tính đang dở của chính bài này; tính lại để hiện, không ghi thêm lịch sử.
    try { if (!/Ans/i.test(input.value)) { state.value = session.peek(input.value); drawOut(); } } catch { /* biểu thức dở dang: để người học sửa tiếp */ }
  }
  return { focus: () => { input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); }, refresh: drawLink };
}
