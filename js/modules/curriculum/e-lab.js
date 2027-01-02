/**
 * 04J · Bộ máy What-if Lab cho bước E: có hướng dẫn, tự do, thử thách.
 * createExperiment (higher-order) giữ trạng thái số; mountLab chỉ vẽ lại và gắn một bộ listener cho host.
 * Không chấm thành thạo, không ghi Error DNA, không gọi mạng.
 */
import { esc, venn } from '../visual-lens/svg.js';
import { createSeededRng } from '../lens-math.js';
import { E_SPECS, normal } from './e-specs.js';
import { HOOKS, hookOptions } from './hooks.js';
import { glossaryHtml as symbolList } from './glossary.js';
import { PA2 } from './pa2.js';
import { labSnapshot } from './ask-reason.js';

export const VERSION = 1;
const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('vi-VN', { maximumFractionDigits: 4 }) : v);
const near = (a, b) => Math.abs(a - b) < 1e-9;
const round = (v) => Math.round(v * 1e6) / 1e6;

export const baseParams = (spec) => Object.fromEntries(spec.controls.map((k) => [k.k, k.value]));
export const grid = (control, step = control.step) => Array.from({ length: Math.floor((control.max - control.min) / step + 1e-9) + 1 }, (_, i) => round(control.min + i * step));

/** Nhận “0,5” hoặc “0.5”; trả { value } hoặc { error }. Không kẹp âm thầm. */
export function parseParam(control, raw, stepOverride) {
  const step = stepOverride || control.step;
  const text = String(raw).trim().replace('−', '-').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(text)) return { error: `“${raw}” không phải một số.` };
  const value = Number(text);
  if (value < control.min || value > control.max) return { error: `${control.label}: chỉ nhận từ ${fmt(control.min)} đến ${fmt(control.max)}.` };
  const steps = (value - control.min) / step;
  return Math.abs(steps - Math.round(steps)) > 1e-6 ? { error: `${control.label}: theo bước ${fmt(step)}.` } : { value };
}

/** validate + calculate + render: một thay đổi hợp lệ = đúng một lượt vẽ; sai hoặc bị khóa thì giữ trạng thái cũ. */
export function createExperiment(spec, render, start = {}) {
  const legal = (k, v) => !('error' in parseParam(k, v));
  let params = spec.controls.reduce((all, k) => (legal(k, start[k.k]) ? { ...all, [k.k]: Number(start[k.k]) } : all), baseParams(spec));
  const apply = (changes, { locked = [], stepOverrides = {} } = {}) => {
    for (const [key] of Object.entries(changes)) {
      if (locked.includes(key)) {
        const ctrl = spec.controls.find((k) => k.k === key);
        return { error: `${ctrl?.label || key}: đang được khóa cố định trong chế độ này.` };
      }
    }
    const failed = Object.entries(changes).map(([key, raw]) => {
      const ctrl = spec.controls.find((k) => k.k === key);
      if (!ctrl) return { error: `Tham số không hợp lệ: ${key}` };
      return parseParam(ctrl, raw, stepOverrides[key]);
    }).find((r) => r.error);
    if (failed) return failed;
    params = { ...params, ...Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, Number(String(v).replace('−', '-').replace(',', '.'))])) };
    render(params, spec.calc(params));
    return {};
  };
  return { apply, get params() { return { ...params }; }, reset: () => apply(baseParams(spec)) };
}

/** Hướng thay đổi của đại lượng chính: đáp án dự đoán tính từ mô hình, không viết tay. */
export function direction(spec) {
  const [k, v] = spec.predict;
  const before = spec.calc(baseParams(spec)).y;
  const after = spec.calc({ ...baseParams(spec), [k]: v }).y;
  return near(before, after) ? 'same' : after > before ? 'up' : 'down';
}

/** Thử mọi mức của biến mục tiêu (biến khác ở gốc) để biết mức nào đạt và mức tối ưu. */
export function solveGoal(spec, step) {
  const control = spec.controls.find((k) => k.k === spec.goal.k);
  const hits = grid(control, step || control.step).filter((v) => {
    const p = { ...baseParams(spec), [control.k]: v };
    const r = spec.calc(p);
    return !r.err && spec.goal.ok(r, p);
  });
  return { hits, best: !hits.length || !spec.goal.best ? null : spec.goal.best === 'min' ? hits[0] : hits.at(-1) };
}

/** Dữ kiện lúc vào thử thách: nếu mức gốc đã đạt sẵn thì đặt biến cần chỉnh ra mức không đạt, xa mức gốc nhất. */
export function goalStart(spec, base = baseParams(spec)) {
  const control = spec.controls.find((k) => k.k === spec.goal.k);
  const { hits } = solveGoal(spec);
  if (!hits.includes(base[control.k])) return base;
  const misses = grid(control, control.step).filter((v) => !hits.includes(v) && !spec.calc({ ...base, [control.k]: v }).err);
  const far = misses.reduce((a, v) => (Math.abs(v - base[control.k]) > Math.abs(a - base[control.k]) ? v : a), base[control.k]);
  return { ...base, [control.k]: far };
}

/** n lượt độc lập cùng seed: chuỗi n lớn giữ nguyên phần đầu của chuỗi n nhỏ. */
export function simulate(p, n, seed) {
  const rng = createSeededRng(seed);
  let hits = 0;
  const path = Array.from({ length: n }, (_, i) => { hits += rng() < p ? 1 : 0; return hits / (i + 1); });
  return { hits, freq: hits / n, path };
}

/** 1.1: mỗi đơn chọn cách trả theo x rồi hủy theo a hoặc b; bốn số đếm nguyên. */
export function simulateOrders({ x, a, b }, n, seed) {
  const rng = createSeededRng(seed);
  const counts = [0, 0, 0, 0];
  let cancel = 0;
  const path = Array.from({ length: n }, (_, i) => {
    const pre = rng() * 100 < x;
    const hit = rng() * 100 < (pre ? a : b);
    counts[(pre ? 0 : 2) + (hit ? 0 : 1)] += 1;
    cancel += hit ? 1 : 0;
    return cancel / (i + 1);
  });
  return { counts, hits: cancel, freq: cancel / n, path };
}

/** Xu đầu ra Sấp với q; Sấp thì tung xu cân đối, Ngửa thì gieo xúc xắc. Tám đường, kể cả đường trọng số 0. */
export const coinDie = (q) => [...['SS', 'SN'].map((id) => [id, q / 2]), ...[1, 2, 3, 4, 5, 6].map((i) => [`N${i}`, (1 - q) / 6])];

/** CSV cục bộ: bọc ngoặc kép, chặn chuỗi mà bảng tính có thể hiểu là công thức. */
export function toCsv(rows) {
  const cell = (v) => {
    const text = String(v ?? '');
    const safe = typeof v === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return rows.map((row) => row.map(cell).join(',')).join('\r\n');
}

/* ---------- Hình ---------- */

const W = 360;
const svg = (h, label, body) => `<svg class="vl-svg" viewBox="0 0 ${W} ${h}" width="100%" style="max-width:520px" role="img" aria-label="${esc(label)}">${body}</svg>`;
const txt = (x, y, value, anchor = 'start', size = 13) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" style="fill:var(--text)">${esc(value)}</text>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" ${extra}></line>`;
const scale = (values, a, b) => { const lo = Math.min(...values); const hi = Math.max(...values); return (v) => (hi - lo < 1e-9 ? (a + b) / 2 : a + ((v - lo) / (hi - lo)) * (b - a)); };

const barFig = (list) => { const top = Math.max(1e-9, ...list.map(([, v]) => Math.abs(v))); return svg(list.length * 34 + 4, 'Biểu đồ cột ngang', list.map(([label, v], i) => `${txt(2, i * 34 + 13, `${label}: ${fmt(v)}`)}<rect x="2" y="${i * 34 + 18}" width="${Math.max(1, (Math.abs(v) / top) * (W - 4))}" height="12" class="vl-fill-a"></rect>`).join('')); };
const intervalFig = (list) => { const all = list.flatMap(([, lo, hi]) => [lo, hi]); const x = scale([...all, Math.min(...all) - 1e-9], 12, W - 12); return svg(list.length * 36 + 6, 'Các đoạn trên cùng một trục số', list.map(([label, lo, hi], i) => `${txt(2, i * 36 + 13, `${label}: ${near(lo, hi) ? fmt(lo) : `${fmt(lo)} đến ${fmt(hi)}`}`)}${line(8, i * 36 + 26, W - 8, i * 36 + 26, 'opacity="0.25"')}<rect x="${x(lo)}" y="${i * 36 + 20}" width="${Math.max(4, x(hi) - x(lo))}" height="12" rx="3" class="vl-fill-${i % 2 ? 'c' : 'a'}"></rect>`).join('')); };
const pointFig = ({ pts, line: fit, zero }) => {
  const x = scale(pts.map((p) => p[0]), 24, W - 16);
  const ys = [...pts.map((p) => p[1]), ...(fit ? pts.map(([v]) => fit[0] * v + fit[1]) : []), ...(zero ? [0] : [])];
  const y = scale(ys, 170, 16);
  return svg(196, `Đám điểm: ${pts.map(([a, b]) => `(${fmt(a)}; ${fmt(b)})`).join(', ')}`, `${line(20, 180, W - 4, 180)}${line(20, 8, 20, 180)}${txt(W - 4, 194, `x: ${fmt(pts.at(-1)[0])}`, 'end')}${txt(24, 194, fmt(pts[0][0]))}${txt(24, 12, `y: ${fmt(Math.max(...ys))}`)}${txt(18, 180, fmt(Math.min(...ys)), 'end', 11)}${zero ? line(20, y(0), W - 4, y(0), 'stroke-dasharray="4 3"') : ''}${fit ? line(x(pts[0][0]), y(fit[0] * pts[0][0] + fit[1]), x(pts.at(-1)[0]), y(fit[0] * pts.at(-1)[0] + fit[1])) + pts.map(([a, b]) => line(x(a), y(b), x(a), y(fit[0] * a + fit[1]), 'stroke-dasharray="3 2"')).join('') : ''}${pts.map(([a, b]) => `<rect x="${x(a) - 5}" y="${y(b) - 5}" width="10" height="10" rx="5" class="vl-fill-c"></rect>`).join('')}`);
};
const bell = ({ mu, s, cut }) => {
  const xs = Array.from({ length: 121 }, (_, i) => mu - 4 * s + (i * 8 * s) / 120);
  const x = (v) => 8 + ((v - (mu - 4 * s)) / (8 * s)) * (W - 16);
  const y = (v) => 110 - Math.exp(-((v - mu) ** 2) / (2 * s * s)) * 92;
  const tail = xs.filter((v) => v >= cut);
  return svg(130, `Đường chuẩn trung bình ${mu}, độ lệch chuẩn ${fmt(s)}, tô phần lớn hơn ${fmt(cut)}`, `${tail.length ? `<path d="M${x(tail[0])},110 ${tail.map((v) => `L${x(v)},${y(v)}`).join(' ')} L${x(tail.at(-1))},110Z" class="vl-fill-c" opacity="0.6"></path>` : ''}<path d="${xs.map((v, i) => `${i ? 'L' : 'M'}${x(v)},${y(v)}`).join(' ')}" fill="none" stroke="currentColor"></path>${line(8, 110, W - 8, 110)}${txt(Math.max(30, Math.min(W - 30, x(cut))), 126, `c = ${fmt(cut)}`, 'middle')}`);
};

/** 1.1: cây bốn lá bấm được; nhãn nằm ngoài đường nối. */
const treeFig = (p, r, chosen, ratio, recorded) => {
  const show = (v, parent) => (ratio ? `${parent ? `${fmt((v / parent) * 100)}% của nhánh` : 'nhánh rỗng, không có tỷ lệ'} · ${fmt(v / 10)}% chung` : `${fmt(v)} đơn`);
  const parents = [10 * p.x, 10 * p.x, 1000 - 10 * p.x, 1000 - 10 * p.x];
  const names = ['Trả trước · hủy', 'Trả trước · không hủy', 'Khi nhận · hủy', 'Khi nhận · không hủy'];
  return `<p class="sv-hint mb-1">${recorded ? `${fmt(r.y)} đơn đã hủy trong dữ liệu giả lập.` : 'Đang xem số dự kiến: trung bình theo mô hình qua nhiều đợt, không phải đơn đã ghi nhận.'}</p><p class="mb-1"><strong>1.000 đơn</strong> → Trả trước ${fmt(p.x)}% hoặc Trả khi nhận ${fmt(100 - p.x)}%</p>
    <div class="choices" role="group" aria-label="Bấm các lá thuộc biến cố hủy">${names.map((n, i) => `<button type="button" class="choice" data-leaf="${i}" aria-pressed="${chosen.includes(i)}">${chosen.includes(i) ? '● ' : '○ '}${n}: ${esc(show(r.leaves[i], parents[i]))}</button>`).join('')}</div>`;
};

const figure = (spec, r, hot = false) => (r.venn ? `${venn([{ id: 'a', cls: 'a', text: fmt(r.venn[0]) }, { id: 'b', cls: 'b', text: fmt(r.venn[1]) }, { id: 'ab', cls: 'c', text: fmt(r.venn[2]), hot }, { id: 'none', cls: 'd', text: fmt(r.venn[3]) }], { nameA: r.names[0], nameB: r.names[1], label: `Venn: chỉ ${r.names[0]} ${r.venn[0]}, chỉ ${r.names[1]} ${r.venn[1]}, cả hai ${r.venn[2]}, ngoài ${r.venn[3]}` })}`
  : r.curve ? bell(r.curve) : r.pts ? pointFig(r) : r.iv ? intervalFig(r.iv) : barFig(r.bars || []));

/** Đồ thị đại lượng chính theo biến quét; mỗi điểm bấm được. */
function sweepFig(spec, params, step, alt) {
  const f = alt ? alt.f : (v) => v;
  const label = alt ? alt.y : spec.y;
  const mark = alt ? alt.line : spec.line;
  const control = spec.controls.find((k) => k.k === spec.sweep);
  const all = grid(control, step);
  const every = Math.ceil(all.length / 101);
  const points = all.filter((v, i) => i % every === 0 || near(v, params[control.k])).map((v) => [v, spec.calc({ ...params, [control.k]: v })]).filter(([, r]) => !r.err).map(([v, r]) => [v, f(r.y)]);
  if (!points.length) return '';
  const ys = [...points.map((p) => p[1]), ...(mark === undefined ? [] : [mark])];
  const x = scale([control.min, control.max], 34, W - 10);
  const y = scale(ys, 140, 22);
  const base = baseParams(spec)[control.k];
  return `${svg(184, `Đồ thị ${label} theo ${control.label}. Bảng số nằm bên dưới.`, `${txt(4, 13, label)}${line(30, 150, W - 6, 150)}${line(30, 20, 30, 150)}${txt(28, y(Math.max(...ys)) + 4, fmt(Math.round(Math.max(...ys) * 100) / 100), 'end', 10)}${txt(28, y(Math.min(...ys)) + 4, fmt(Math.round(Math.min(...ys) * 100) / 100), 'end', 10)}${txt(34, 164, fmt(control.min), 'start', 11)}${txt(W - 10, 164, fmt(control.max), 'end', 11)}${txt(W / 2, 180, `${control.label}${control.unit ? ` (${control.unit})` : ''}`, 'middle', 11)}${mark === undefined ? '' : `${line(30, y(mark), W - 6, y(mark), 'stroke-dasharray="6 4"')}${txt(W - 8, y(mark) - 4, `mốc ${fmt(mark)}`, 'end', 11)}`}<polyline points="${points.map(([v, val]) => `${x(v)},${y(val)}`).join(' ')}" fill="none" stroke="currentColor"></polyline>${points.map(([v, val]) => `<rect x="${x(v) - (near(v, params[control.k]) || near(v, base) ? 5 : 2.5)}" y="${y(val) - (near(v, params[control.k]) || near(v, base) ? 5 : 2.5)}" width="${near(v, params[control.k]) || near(v, base) ? 10 : 5}" height="${near(v, params[control.k]) || near(v, base) ? 10 : 5}" rx="${near(v, base) ? 0 : 5}" class="vl-fill-${near(v, params[control.k]) ? 'c' : near(v, base) ? 'b' : 'a'}" data-x="${v}" style="cursor:pointer"><title>${esc(`${control.label} ${fmt(v)}: ${fmt(val)}`)}</title></rect>`).join('')}`)}
    <p class="sv-hint">Điểm to là đang chọn, điểm vuông là mức gốc. Bấm một điểm để chọn.</p>
    <details><summary>Bảng số của đồ thị</summary><div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">${esc(control.label)}</th><th scope="col">${esc(label)}</th></tr></thead><tbody>${points.map(([v, val]) => `<tr><td>${fmt(v)}</td><td>${fmt(val)}</td></tr>`).join('')}</tbody></table></div></details>`;
}

const pathFig = (path, p) => {
  const x = (i) => 30 + (path.length < 2 ? 0 : (i / (path.length - 1)) * (W - 40));
  const top = Math.min(1, Math.max(0.05, p, ...path.slice(Math.min(9, path.length - 1))) * 1.3);
  const y = (v) => 110 - (Math.min(v, top) / top) * 96;
  const every = Math.ceil(path.length / 200);
  const shown = path.map((v, i) => [i, v]).filter(([i]) => i % every === 0 || i === path.length - 1);
  return svg(132, 'Tần suất tích lũy theo số lượt thử, nét đứt là xác suất lý thuyết', `${line(30, 110, W - 6, 110)}${line(30, 10, 30, 110)}${txt(28, 18, fmt(Math.round(top * 100) / 100), 'end', 11)}${txt(28, 112, '0', 'end', 11)}${txt(30, 126, '1', 'start', 11)}${txt(W - 8, 126, `${path.length} lượt`, 'end', 11)}${line(30, y(p), W - 6, y(p), 'stroke-dasharray="6 4"')}<polyline points="${shown.map(([i, v]) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2"></polyline>`);
};

const CELL = 'style="padding:6px 5px"';
const table = (spec, before, after) => `<div class="table-wrap"><table class="data-table" style="font-size:.8rem"><thead><tr><th ${CELL} scope="col">Đại lượng</th>${before ? `<th ${CELL} scope="col">Gốc</th>` : ''}<th ${CELL} scope="col">Đang thử</th>${before ? `<th ${CELL} scope="col">Chênh</th>` : ''}</tr></thead><tbody>${after.rows.map(([label, v], i) => {
  const old = before?.rows[i]?.[1];
  return `<tr><th ${CELL} scope="row">${esc(label)}</th>${before ? `<td ${CELL}>${esc(fmt(old ?? '—'))}</td>` : ''}<td ${CELL}>${esc(fmt(v))}</td>${before ? `<td ${CELL}>${typeof v === 'number' && typeof old === 'number' ? (near(v, old) ? 'giữ nguyên' : `${v > old ? '+' : '−'}${fmt(Math.abs(v - old))}`) : old === v ? 'giữ nguyên' : 'đã đổi'}</td>` : ''}</tr>`;
}).join('')}</tbody></table></div>`;

/* ---------- Giao diện ---------- */

const MODES = [['guide', 'Có hướng dẫn'], ['free', 'Tự do'], ['goal', 'Thử thách']];
const fresh = (spec) => ({ version: VERSION, ext: false, mode: 'guide', e1Open: false, params: baseParams(spec), guess: '', note: '', saves: [], pins: {}, locks: {}, checked: false, step: null, seed: 1, trials: 100, ran: null, q: 0.5, leaves: [], checkedLeaves: null, ratio: false, errAt: null, unit: false, history: [], total: '', totalMsg: '' });

export function mountLab(host, lesson, { user, storage = globalThis.localStorage, onObservation = () => {}, confirm = (m) => globalThis.confirm(m), part = 'explore' } = {}) {
  const rootSpec = E_SPECS[lesson.code];
  if (!rootSpec) { host.hidden = true; return null; }
  const pa = PA2[lesson.code];
  /* PA2: thử thách ở bước S giữ trạng thái riêng, không lấy đáp án đang thử ở E. */
  const baseKey = `statlens_wl:${user?.id || 'guest'}:${lesson.id}`;
  const key = part === 'goal' ? `${baseKey}:S` : baseKey;
  let state = fresh(rootSpec);
  let stale = '';
  try {
    const old = JSON.parse(storage?.getItem(key) || 'null');
    if (old?.version === VERSION) state = { ...state, ...old };
    else if (old) { state.saves = old.saves || []; stale = 'Phiên bản thí nghiệm đã đổi: bản lưu cũ được giữ nhưng có thể không tái lập đúng.'; }
  } catch { /* bản lưu hỏng: bắt đầu lại */ }
  if (pa && part === 'goal') {
    let stored = null;
    let draft = null;
    try {
      stored = storage?.getItem(key);
      draft = stored ? null : JSON.parse(storage?.getItem(baseKey) || 'null');
    } catch { draft = null; }
    const unfinished = draft?.goalDraft || (draft?.mode === 'goal' ? draft.params : null);
    if (!stored) Object.assign(state, { params: unfinished || goalStart(rootSpec), step: draft?.step || null, checked: false });
    state.mode = 'goal';
  } else if (pa) {
    /* Phiên cũ: hướng dẫn và tự do vào luồng hợp nhất; thử thách dở được chuyển sang S. */
    if (state.mode === 'goal') state.goalDraft = { ...state.params };
    state.mode = 'free';
  }
  const activeSpec = () => (state.ext && rootSpec.ext ? rootSpec.ext : rootSpec);
  let message = '';
  const save = () => { try { storage?.setItem(key, JSON.stringify(state)); } catch { message = 'Bộ nhớ trình duyệt đầy: chưa lưu được.'; } };
  /* Tab khác có thể vừa lưu kịch bản: lấy danh sách mới nhất trước mỗi thao tác để không ghi đè. */
  const syncSaves = () => { try { const other = JSON.parse(storage?.getItem(key) || 'null'); if (Array.isArray(other?.saves)) state.saves = other.saves; } catch { /* bản lưu hỏng: giữ danh sách đang có */ } };
  let renders = 0;
  let engine = null;
  const initEngine = (startParams) => {
    const sp = activeSpec();
    engine = createExperiment(sp, (params) => {
      if (JSON.stringify(params) !== JSON.stringify(state.params)) Object.assign(state, { checkedLeaves: null, totalMsg: '' });
      state.params = params;
      state.checked = false;
    }, startParams);
    state.params = engine.params;
  };
  initEngine(state.params);
  const baseOf = () => baseParams(activeSpec());
  const control = (k) => activeSpec().controls.find((item) => item.k === k);
  const goalStep = () => { const sp = activeSpec(); return state.step || control(sp.goal.k).step; };
  const goalLockedKeys = () => {
    const sp = activeSpec();
    return state.mode === 'goal' ? sp.controls.filter((k) => k.k !== sp.goal.k).map((k) => k.k) : [];
  };
  const stepOverrides = () => {
    const sp = activeSpec();
    return state.mode === 'goal' ? { [sp.goal.k]: goalStep() } : {};
  };
  const effectiveStep = (k) => (state.mode === 'goal' && k.k === activeSpec().goal.k ? goalStep() : k.step);
  const offGridInfo = () => {
    const sp = activeSpec();
    if (state.mode !== 'goal') return null;
    const gCtrl = control(sp.goal.k);
    const step = goalStep();
    const val = state.params[gCtrl.k];
    if (!('error' in parseParam(gCtrl, val, step))) return null;
    const pts = grid(gCtrl, step);
    const lo = [...pts].reverse().find((v) => v <= val) ?? pts[0];
    const hi = pts.find((v) => v >= val) ?? pts.at(-1);
    return { ctrl: gCtrl, val, step, lo, hi };
  };
  const shown = (k, v) => (control(k).choices ? control(k).choices[v] : `${fmt(v)}${control(k).unit ? `${control(k).unit === '%' ? '' : ' '}${control(k).unit}` : ''}`);
  const list = (p) => activeSpec().controls.map((k) => `${k.label}: ${shown(k.k, p[k.k])}`).join('; ');
  const changed = () => { const b = baseOf(); return activeSpec().controls.filter((k) => !near(state.params[k.k], b[k.k])); };

  const lockBox = (key, label = 'Giữ nguyên giá trị này') => `<label class="lens-radio"><input type="checkbox" data-lock="${key}"${state.locks[key] ? ' checked' : ''}> ${label}</label>`;
  const inputs = (keys, lockable) => keys.map((k) => {
    const id = `wl-${lesson.id}-${k.k}`;
    const v = state.params[k.k];
    const isGoalLock = state.mode === 'goal' && k.k !== activeSpec().goal.k;
    const locked = Boolean(state.locks[k.k]) || isGoalLock;
    const step = effectiveStep(k);
    const off = locked ? ' disabled' : '';
    const body = k.choices
      ? `<span role="group" aria-label="${esc(k.label)}">${k.choices.map((name, i) => `<button type="button" class="sc-chip${v === i ? ' is-active' : ''}" data-set="${k.k}" data-v="${i}" aria-pressed="${v === i}"${off}>${esc(name)}</button>`).join('')}</span>`
      : `<span style="display:flex;flex-wrap:wrap;align-items:center;gap:8px"><button type="button" class="btn btn-soft btn-sm" data-nudge="${k.k}" data-v="-1" aria-label="Giảm ${esc(k.label)}"${off}>−</button>
          <input type="range" style="flex:1 1 120px;min-width:0" data-range="${k.k}" min="${k.min}" max="${k.max}" step="${step}" value="${v}" aria-label="${esc(k.label)}"${off}>
          <button type="button" class="btn btn-soft btn-sm" data-nudge="${k.k}" data-v="1" aria-label="Tăng ${esc(k.label)}"${off}>+</button>
          <input id="${id}" class="form-control" style="width:6.5em" inputmode="decimal" data-num="${k.k}" value="${esc(String(v).replace('.', ','))}"${off}></span>`;
    return `<div class="mb-3"><label for="${id}" style="display:block">${esc(k.label)}${k.unit ? ` (${esc(k.unit)})` : ''}${isGoalLock ? ' <span class="sv-hint">(giữ nguyên ở mức gốc trong Thử thách)</span>' : ''}</label>${body}${lockable ? lockBox(k.k) : ''}</div>`;
  }).join('');

  const result = () => activeSpec().calc(state.params);
  const picture = (r) => (lesson.code === '1.1' && !state.ext ? `${treeFig(state.params, r, state.leaves, state.ratio, Object.entries(baseOf()).every(([k, v]) => near(state.params[k], v)))}<button type="button" class="btn btn-soft btn-sm mb-2" data-ratio aria-pressed="${state.ratio}">${state.ratio ? 'Chuyển sang xem số đơn' : 'Chuyển sang xem tỷ lệ (%)'}</button>` : `${figure(activeSpec(), r, Boolean(state.shared))}${sharedHtml()}`);
  /* 1.2: vùng chung được tính mấy lần? Bấm vùng (hoặc nút) thì thấy nó nằm ở cả hai danh sách. */
  const sharedHtml = () => {
    const sp = activeSpec();
    if (!sp.shared || part === 'goal') return '';
    const j = state.params[sp.sweep];
    const ask = `<p class="mb-1"><strong>${fmt(j)} người giữa hai vòng được tính mấy lần khi cộng hai danh sách?</strong></p>`;
    if (!state.shared) return `${ask}<button type="button" class="btn btn-primary btn-sm mb-2" data-shared>Xem vùng chung trong hai danh sách</button>`;
    const { lists, say } = sp.shared(state.params);
    return `${ask}<div class="table-wrap" data-shared-view><table class="data-table"><thead><tr><th scope="col">Danh sách</th><th scope="col">Chỉ ở đây</th><th scope="col">Người chung</th><th scope="col">Số tên</th></tr></thead><tbody>${lists.map(([name, only, both, all]) => `<tr><th scope="row">${esc(name)}</th><td>${fmt(only)}</td><td><strong>${fmt(both)}</strong></td><td>${fmt(all)}</td></tr>`).join('')}</tbody></table></div><p role="status"><strong>${esc(say)}</strong></p>`;
  };
  const view = (r, compare) => {
    const sp = activeSpec(); const b = baseOf();
    return (r.err ? `<p class="form-error" role="alert">${esc(r.err)}</p>` : `<p><strong>${esc(sp.y)}: ${fmt(r.y)}</strong>${compare ? ` (gốc ${fmt(sp.calc(b).y)})` : ''}</p>
    ${picture(r)}
    ${table(sp, compare ? sp.calc(b) : null, r)}`);
  };

  const presetsHtml = () => {
    const sp = activeSpec();
    if (!sp.presets?.length) return '';
    return `<div class="vl-chips mb-2" role="group" aria-label="Mốc thử nhanh">${sp.presets.map(([label, over], i) => {
      const active = Object.entries(over).every(([k, v]) => near(state.params[k], v));
      return `<button type="button" class="sc-chip${active ? ' is-active' : ''}" data-preset="${i}" aria-pressed="${active}">${esc(label)}</button>`;
    }).join('')}</div>`;
  };

  const e1Html = () => {
    if (state.ext || !HOOKS[lesson.code]) return '';
    const hook = HOOKS[lesson.code];
    const hookKey = `statlens_hook:${user?.id || 'guest'}:${lesson.id}`;
    let hookState = {};
    try { hookState = JSON.parse(storage?.getItem(hookKey) || '{}') || {}; } catch { hookState = {}; }
    const opts = hookOptions(lesson.code);
    const chosen = hookState.pick ? opts.find((o) => o.id === hookState.pick) : null;
    const hasPick = Boolean(chosen) || hookState.pick === 'unknown';
    const openE1 = hasPick || Boolean(state.e1Open);
    const verifyNote = lesson.code === '1.6'
        ? 'Kiểm chứng: chỉ xét 40 + 40 = 80 ảnh nhận dạng sai, trong đó 40 ảnh thiếu sáng, nên xác suất là 40/80 = 50%. Đừng lẫn với 40/200 = 20% (tỷ lệ sai trong ảnh thiếu sáng, chiều ngược lại) và 40/1.000 = 4% (vừa thiếu sáng vừa sai, trên toàn bộ ảnh).'
        : lesson.code === '2.1'
        ? 'Kiểm chứng trên 10.000 email gốc (1% rác = 100 thư, bắt đúng 90% = 90 thư, gắn nhầm 5% trên 9.900 thư thường = 495 thư): có 90 thư rác trong 585 thư có cờ, tức 90/585 ≈ 15,38%. Chọn 90% là giữ tử 90 nhưng chia nhầm cho 100 thư rác (đảo điều kiện); 5% = 495/9.900 là tỷ lệ gắn nhầm thư thường; 1% = 100/10.000 là tỷ lệ thư rác khi chưa biết có cờ.'
        : `${hook.right[0]} — ${hook.right[1]}`;
    const pickSummary = !hasPick ? ''
      : hookState.pick === 'unknown' ? 'Ở bước L bạn đã chọn “Tôi chưa biết” (không cần chọn lại).'
        : chosen ? `Ở bước L bạn đã dự đoán: “${chosen.label}” (${chosen.ok ? 'khớp với dữ kiện gốc' : 'cần đối chiếu lại mẫu số/điều kiện'}).` : '';
    return `<div class="worked-box mb-2" data-e1>
      <p class="mb-1"><strong>${pa ? '' : 'E1 · '}Kiểm chứng câu hỏi từ bước L.</strong> ${esc(hook.s)}</p>
      <p class="mb-1"><strong>${esc(hook.ask)}</strong></p>
      ${pickSummary ? `<p class="mb-1">${esc(pickSummary)}</p>` : `<button type="button" class="btn btn-soft btn-sm" data-e1-toggle="${state.e1Open ? 0 : 1}" aria-expanded="${Boolean(state.e1Open)}">${state.e1Open ? 'Ẩn kiểm chứng bước L' : 'Kiểm chứng câu hỏi bước L trên dữ kiện gốc'}</button>`}
      ${openE1 ? `<p class="mt-1 mb-0" role="status">${esc(verifyNote)}${chosen && !chosen.ok ? ` <em>Lưu ý lựa chọn ở L:</em> ${esc(chosen.hint)}` : ''}</p>` : ''}
    </div>`;
  };

  const guide = () => {
    const sp = activeSpec(); const b = baseOf();
    const [k, v] = sp.predict;
    const truth = direction(sp);
    const said = { up: 'tăng', down: 'giảm', same: 'giữ nguyên' };
    const r = result();
    const open = state.guess !== '';
    const verdict = !open ? '' : state.guess === 'x' ? `Chưa biết cũng được. Kết quả thật: ${said[truth]}.` : `Bạn đoán ${said[state.guess]}; thí nghiệm cho thấy ${said[truth]}${state.guess === truth ? ' (khớp)' : ' (khác dự đoán, hãy xem cột Chênh)'}.`;
    return `${e1Html()}${!state.ext && HOOKS[lesson.code] ? (sp.bridge ? `<p data-e-case>${esc(sp.bridge)}</p>${sp.bridgeAnswer ? `<details class="mb-2" data-e-answer><summary>Đối chiếu bốn nhóm (nghĩ trước khi mở)</summary><p>${esc(sp.bridgeAnswer)}</p></details>` : ''}` : `<p data-e-case><strong>Thí nghiệm ở E2 dùng tình huống sau.</strong> ${esc(sp.q)}</p>`) : ''}<fieldset class="lab-changed" data-e2><legend>E2 · Thay một biến — Dự đoán (không bắt buộc, có thể đổi số ngay): đổi “${esc(control(k).label)}” từ ${esc(shown(k, b[k]))} sang ${esc(shown(k, v))} thì ${esc(sp.y[0].toLowerCase() === sp.y[0] ? sp.y : `“${sp.y}”`)} sẽ thế nào?</legend>
        ${[['up', 'Tăng'], ['down', 'Giảm'], ['same', 'Giữ nguyên'], ['x', 'Tôi chưa biết']].map(([id, name]) => `<button type="button" class="sc-chip${state.guess === id ? ' is-active' : ''}" data-guess="${id}" aria-pressed="${state.guess === id}">${name}</button>`).join('')}</fieldset>
      <p class="sv-hint">Giữ cố định: ${esc(sp.holds)}</p>
      ${open ? `<p role="status"><strong>${esc(verdict)}</strong></p>` : ''}
      <p><strong>Dữ kiện đang xem:</strong> ${esc(list(state.params))}.</p>
      ${presetsHtml()}<div class="s-cols"><div>${inputs([control(k)])}</div><div>${view(r, true)}</div></div>
        <label for="wl-note-${lesson.id}">Tôi thay… / Tôi giữ nguyên… / Tôi quan sát… / Quy luật này đúng khi…</label><textarea id="wl-note-${lesson.id}" class="form-control" rows="3" data-note>${esc(state.note)}</textarea>
      ${state.history.length ? `<details><summary>Các dự đoán đã ghi</summary><ul>${state.history.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></details>` : ''}
      <details class="worked-box mt-2" data-e3${state.errAt !== null ? ' open' : ''}><summary><strong>E3 · Thử phản ví dụ &amp; trường hợp phá quy luật</strong></summary>
        <div class="mt-2">${sp.errs.map(([name], i) => `<button type="button" class="sc-chip${state.errAt === i ? ' is-active' : ''}" data-err="${i}" aria-pressed="${state.errAt === i}">${esc(name)}</button>`).join('')}
        ${state.errAt === null ? '' : `<p class="mt-1 mb-0" role="status">${esc(sp.errs[state.errAt][2])} <em>Đang đặt: ${esc(list(state.params))}.</em></p>`}</div></details>`;
  };

  const simHtml = () => {
    const sp = activeSpec();
    if (lesson.code !== '1.1' && !sp.sim && !sp.means && !sp.cover && !sp.chi) return '';
    const r = result();
    if (r.err) return '';
    const head = `<h5 class="mt-3">Kỳ vọng và thực nghiệm</h5><p class="sv-hint">Phía trên là mô hình lý thuyết. Phần này chạy mô phỏng có seed: cùng seed và dữ kiện cho cùng chuỗi.</p>
      <div class="flex wrap gap-2"><label>Seed <input class="form-control" style="width:6em" inputmode="numeric" data-seed value="${state.seed}"></label>
      <span role="group" aria-label="Số lượt">${[10, 100, 1000, 10000].map((n) => `<button type="button" class="sc-chip${state.trials === n ? ' is-active' : ''}" data-trials="${n}" aria-pressed="${state.trials === n}">${fmt(n)} lượt</button>`).join('')}</span>
      <button type="button" class="btn btn-secondary btn-sm" data-run>Chạy mô phỏng</button></div>`;
    const ran = state.ran;
    if (!ran || ran.key !== JSON.stringify(state.params)) return `${head}<p class="sv-hint">${ran ? 'Dữ kiện đã đổi: kết quả cũ đã bỏ, hãy chạy lại.' : 'Chưa chạy.'}</p>`;
    const { n, seed } = ran;
    if (lesson.code === '1.1' && !state.ext) {
      const s = simulateOrders(state.params, n, seed);
      return `${head}<p>Seed ${seed}, ${fmt(n)} đơn: trả trước·hủy ${s.counts[0]}, trả trước·không ${s.counts[1]}, khi nhận·hủy ${s.counts[2]}, khi nhận·không ${s.counts[3]}. Hủy ${s.hits} đơn, tần suất ${fmt(s.freq * 100)}%; kỳ vọng với ${fmt(n)} đơn là ${fmt((r.y / 1000) * n)} đơn (${fmt(r.y / 10)}%).${s.counts[0] + s.counts[1] ? '' : ' Nhóm trả trước: Không có dữ liệu.'}${s.counts[2] + s.counts[3] ? '' : ' Nhóm trả khi nhận: Không có dữ liệu.'}</p>${pathFig(s.path, r.y / 1000)}<p class="sv-hint">Một lượt có thể vượt 120 dù kỳ vọng thấp hơn vì ngẫu nhiên; tăng số lượt không làm sai số giảm ở mọi bước.</p>`;
    }
    const rng = createSeededRng(seed);
    if (sp.means) {
      const shift = sp.meansShift || 0;
      const scaleExp = sp.meansScale || 10;
      const means = Array.from({ length: n }, () => Array.from({ length: state.params.n }, () => shift - scaleExp * Math.log(1 - rng())).reduce((a, b) => a + b, 0) / state.params.n);
      const lo = shift;
      const w = scaleExp * 0.3;
      const bins = Array.from({ length: 10 }, (_, i) => [`${fmt(Math.round((lo + i * w) * 10) / 10)}–${fmt(Math.round((lo + (i + 1) * w) * 10) / 10)} ms`, means.filter((m) => Math.min(9, Math.max(0, Math.floor((m - lo) / w))) === i).length]);
      return `${head}<p>Số lượt mô phỏng M = ${fmt(n)} (riêng với cỡ mẫu n = ${state.params.n}). Mô phỏng từ phân phối giả định ${shift ? `${shift} + Mũ(${scaleExp} ms)` : `Mũ(${scaleExp} ms)`} (ô cuối gồm cả giá trị lớn hơn).</p>${barFig(bins)}`;
    }
    if (sp.chi) {
      const sums = Array.from({ length: n }, () => { const xs = Array.from({ length: state.params.n }, () => normal(rng)); const m = xs.reduce((a, b) => a + b, 0) / xs.length; return [xs.reduce((s, x) => s + x * x, 0), xs.reduce((s, x) => s + (x - m) ** 2, 0)]; });
      return `${head}<p>Trung bình qua ${fmt(n)} mẫu: biết μ ${fmt(sums.reduce((s, v) => s + v[0], 0) / n)} (lý thuyết ${state.params.n}); ước lượng μ ${fmt(sums.reduce((s, v) => s + v[1], 0) / n)} (lý thuyết ${state.params.n - 1}).</p>`;
    }
    if (sp.cover) {
      const t = [1.75305, 2.13145, 2.94671][state.params.level];
      const hits = Array.from({ length: 100 }, () => { const xs = Array.from({ length: 16 }, () => 250 + 4 * normal(rng)); const m = xs.reduce((a, b) => a + b, 0) / 16; const sd = Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / 15); return Math.abs(m - 250) <= (t * sd) / 4; }).filter(Boolean).length;
      return `${head}<p>100 khoảng từ 100 mẫu 16 gói, μ thật = 250 g (chỉ biết vì đang mô phỏng): <strong>${hits}/100</strong> khoảng chứa μ. Không bắt buộc đúng bằng mức tin cậy.</p>`;
    }
    const p = sp.sim(r, state.params);
    const s = simulate(p, n, seed);
    return `${head}<p>Seed ${seed}: ${s.hits}/${fmt(n)} lượt xảy ra, tần suất ${fmt(s.freq)}; xác suất lý thuyết ${fmt(p)}.</p>${pathFig(s.path, p)}`;
  };

  const coinHtml = () => {
    const leaves = coinDie(state.q);
    const p = leaves.filter(([id]) => id === 'N5' || id === 'N6').reduce((s, [, w]) => s + w, 0);
    return `<details class="worked-box mt-3"><summary><strong>Thí nghiệm xu – xúc xắc: khi nào tám kết quả đồng khả năng?</strong></summary>
      <p>Đồng xu đầu ra Sấp với xác suất q. Thiết bị ở lần hai tùy kết quả lần đầu: ra Sấp (S) thì tung tiếp một đồng xu khác, cân đối; ra Ngửa (N) thì gieo một xúc xắc cân đối.</p>
      <span role="group" aria-label="q">${[0, 0.25, 0.5, 0.75, 1].map((q) => `<button type="button" class="sc-chip${state.q === q ? ' is-active' : ''}" data-q="${q}" aria-pressed="${state.q === q}">q = ${fmt(q)}</button>`).join('')}</span>
      ${barFig(leaves)}<p role="status">Với q = ${fmt(state.q)}: P(N5 hoặc N6) = (1 − q) × 2/6 = <strong>${fmt(p)}</strong>.${state.q > 0 && state.q < 1 ? ` Mỗi kết quả bắt đầu bằng S có xác suất q/2 = ${fmt(state.q / 2)}; mỗi kết quả bắt đầu bằng N có (1 − q)/6 = ${fmt((1 - state.q) / 6)}. ${state.q === 0.25 ? 'Cả tám bằng 1/8 nên đồng khả năng.' : 'Hai nhóm khác nhau nên tám kết quả không đồng khả năng.'}` : ` Một nhóm có xác suất 0 nên tám kết quả không đồng khả năng.`}</p>
      <button type="button" class="btn btn-soft btn-sm" data-qreset>Đặt lại riêng thí nghiệm này</button></details>`;
  };

  const unitButton = () => { const sp = activeSpec(); return (sp.alt ? `<button type="button" class="btn btn-soft btn-sm" data-unit aria-pressed="${state.unit}">${state.unit ? 'Trục y: số đơn (mốc 120)' : 'Trục y: tỷ lệ % (mốc 12%)'}</button>` : ''); };
  const free = () => {
    const sp = activeSpec(); const b = baseOf();
    const r = result();
    const pins = ['A', 'B'].filter((id) => state.pins[id]);
    /* shortcut: chỉ bật theo cờ từng bài (pa.tidy); bài chưa bật giữ nguyên bố cục cũ. */
    const tidy = Boolean(pa?.tidy) && !state.ext;
    const main = tidy ? sp.controls.filter((k) => k.k === sp.predict[0]) : sp.controls;
    const changedNote = changed().length > 1 ? `<p class="sv-hint" role="status">Đang đổi ${changed().length} biến cùng lúc: khó quy kết thay đổi cho riêng biến nào.</p>` : '';
    const reset = '<button type="button" class="btn btn-soft btn-sm" data-reset>Đặt lại dữ kiện gốc</button>';
    const pinButtons = `<button type="button" class="btn btn-secondary btn-sm" data-pin="A">Lưu tình huống 1</button> <button type="button" class="btn btn-secondary btn-sm" data-pin="B">Lưu tình huống 2</button>
        ${pins.length ? '<button type="button" class="btn btn-soft btn-sm" data-unpin>Bỏ tình huống đã lưu</button>' : ''}`;
    /* Ở E không vẽ sẵn mốc của bài luyện nâng cao: mục tiêu chỉ nêu ở S. */
    const shownSpec = tidy ? { ...sp, line: undefined, alt: sp.alt && { ...sp.alt, line: undefined } } : sp;
    const unit = tidy && sp.alt ? `<button type="button" class="btn btn-soft btn-sm" data-unit aria-pressed="${state.unit}">${state.unit ? 'Trục y: số đơn' : 'Trục y: tỷ lệ %'}</button>` : unitButton();
    const graph = r.err ? '' : `${unit}${sweepFig(shownSpec, state.params, undefined, state.unit && shownSpec.alt)}`;
    const compare = pins.length ? `<div class="table-wrap"><table class="data-table" data-compare><thead><tr><th scope="col">Tình huống</th><th scope="col">Đầu vào</th><th scope="col">${esc(sp.y)}</th></tr></thead><tbody>${pins.map((id) => { const out = sp.calc(state.pins[id]); return `<tr><th scope="row">${id === 'A' ? 1 : 2}</th><td>${esc(list(state.pins[id]))}</td><td>${out.err ? esc(out.err) : fmt(out.y)}</td></tr>`; }).join('')}</tbody></table></div>` : '';
    const body = tidy
      ? `<div class="s-cols"><div>${inputs(main)}${changedNote}${reset}</div><div>${view(r, true)}</div></div>
    <details class="worked-box mt-3" data-extra><summary><strong>Mở rộng: thông số phụ, lưu tình huống, đồ thị dự kiến</strong></summary>
      <div class="s-cols mt-2"><div>${inputs(sp.controls.filter((k) => !main.includes(k)), true)}${main.map((k) => lockBox(k.k, `Giữ nguyên “${esc(k.label)}”`)).join('')}${pinButtons}</div><div>${graph}</div></div>${compare}</details>`
      : `<div class="s-cols"><div>${inputs(sp.controls, true)}${changedNote}
        ${reset}
        ${pinButtons}</div>
      <div>${view(r, true)}${graph}</div></div>
    ${compare}`;
    return `${presetsHtml()}${body}
    ${pa ? '<details class="worked-box mt-3" data-more><summary><strong>Mô phỏng và nhật ký kịch bản</strong></summary>' : ''}${simHtml()}
    <h5 class="mt-3">Nhật ký thí nghiệm (chỉ lưu trên máy này)</h5>
    <div class="flex wrap gap-2"><label>Tên bản lưu <input class="form-control" data-name maxlength="60" placeholder="Ví dụ: mốc 90%"></label>
      <button type="button" class="btn btn-primary btn-sm" data-save>Lưu kịch bản</button>${state.saves.length ? '<button type="button" class="btn btn-soft btn-sm" data-csv>Xuất CSV</button>' : ''}</div>
    <ul>${state.saves.map((s, i) => `<li><strong>${esc(s.name)}</strong>: ${esc(list({ ...b, ...s.params }))} → ${fmt(s.y)}
      <button type="button" class="btn btn-soft btn-sm" data-restore="${i}">Khôi phục</button> <button type="button" class="btn btn-soft btn-sm" data-rename="${i}">Đổi tên theo ô trên</button> <button type="button" class="btn btn-soft btn-sm" data-delete="${i}">Xóa</button></li>`).join('')}</ul>${pa ? '</details>' : ''}`;
  };

  const goal = () => {
    const sp = activeSpec(); const b = baseOf();
    const g = sp.goal;
    const r = result();
    const step = goalStep();
    const offGrid = offGridInfo();
    const askText = typeof g.ask === 'function' ? g.ask(step) : g.ask;
    let verdict = '';
    if (offGrid) {
      verdict = `Giá trị hiện tại ${fmt(offGrid.val)}${offGrid.ctrl.unit ? offGrid.ctrl.unit : ''} không nằm trên lưới bước ${fmt(step)}${offGrid.ctrl.unit ? offGrid.ctrl.unit : ''}. Chọn mốc hợp lệ (${fmt(offGrid.lo)} hoặc ${fmt(offGrid.hi)}) trước khi kiểm tra.`;
    } else if (state.checked) {
      const solved = solveGoal(sp, step);
      const ok = !r.err && g.ok(r, state.params);
      const others = sp.controls.filter((k) => k.k !== g.k && !near(state.params[k.k], b[k.k]));
      verdict = others.length ? `Đề yêu cầu giữ ${others.map((k) => k.label).join(', ')} ở mức gốc. Đặt lại rồi thử.`
        : !ok ? `Chưa đạt mục tiêu.${solved.hits.length ? ' Xem đại lượng chính còn cách mốc bao xa rồi chỉnh tiếp.' : ' Ở bước này không mức nào đạt được.'}`
          : solved.best === null ? '✓ Đạt mục tiêu.' : near(state.params[g.k], solved.best) ? `✓ Đạt mục tiêu và đúng mức ${g.best === 'min' ? 'nhỏ' : 'lớn'} nhất (mức kế bên không đạt).`
            : `✓ Đạt mục tiêu, nhưng chưa phải mức ${g.best === 'min' ? 'nhỏ' : 'lớn'} nhất. Thử ${g.best === 'min' ? 'giảm' : 'tăng'} tiếp.`;
    }
    const steps = lesson.code === '1.1' && !state.ext ? `<p>Bước thử: ${[1, 5].map((s) => `<button type="button" class="sc-chip${step === s ? ' is-active' : ''}" data-step="${s}" aria-pressed="${step === s}">${s}%</button>`).join('')}</p>` : '';
    const snapButtons = offGrid ? `<p class="mb-2"><button type="button" class="btn btn-secondary btn-sm" data-snap="${offGrid.lo}">Đưa về mốc ${fmt(offGrid.lo)}${offGrid.ctrl.unit || ''}</button> <button type="button" class="btn btn-secondary btn-sm" data-snap="${offGrid.hi}">Đưa về mốc ${fmt(offGrid.hi)}${offGrid.ctrl.unit || ''}</button></p>` : '';
    if (!offGrid && verdict.startsWith('✓') && !verdict.includes('chưa phải')) { const { hits } = solveGoal(sp, step); verdict += ` Các mức đạt ở bước này: từ ${fmt(hits[0])} đến ${fmt(hits.at(-1))}.`; }
    return `<p><strong>${esc(askText)}</strong></p>${steps}${snapButtons}<div class="s-cols"><div>${inputs(sp.controls)}<button type="button" class="btn btn-primary btn-sm" data-check${offGrid ? ' disabled' : ''}>Kiểm tra mục tiêu</button> <button type="button" class="btn btn-soft btn-sm" data-reset>Đặt lại dữ kiện gốc</button></div>
      <div>${view(r, false)}${state.checked && !offGrid && !r.err ? `${unitButton()}${sweepFig(sp, state.params, sp.sweep === g.k ? step : undefined, state.unit && sp.alt)}` : ''}</div></div>
      <p data-verdict role="status"><strong>${esc(verdict)}</strong></p>
      ${state.checked && !offGrid && verdict.startsWith('✓') ? `<p>${esc(sp.rule)} Phản ví dụ để tự hỏi: khi nào kết luận này không còn đúng?</p>` : ''}`;
  };

  const unified = () => {
    const sp = activeSpec(); const r = result(); const b = sp.calc(baseOf());
    const [k, v] = sp.predict;
    const said = { up: 'tăng', down: 'giảm', same: 'giữ nguyên' };
    const truth = direction(sp);
    const onTarget = Object.entries({ ...baseOf(), [k]: v }).every(([key2, val]) => near(state.params[key2], val));
    const verdict = !state.guess || !onTarget ? '' : state.guess === 'x' ? `Kết quả thật: ${said[truth]}.` : `Bạn đoán ${said[state.guess]}; thí nghiệm cho thấy ${said[truth]}${state.guess === truth ? ' (khớp)' : ' (khác dự đoán)'}.`;
    const check = state.ext ? pa.extCheck : pa.check;
    /* Câu dự đoán ở bước L dùng đúng dữ liệu này: đối chiếu trước, rồi mới làm thí nghiệm. */
    const before = !state.ext && !pa.same && e1Html();
    return `${before ? `<details class="mb-2" data-pa2-l${state.e1Open ? ' open' : ''}><summary>Đối chiếu câu đã hỏi ở bước L</summary>${before}</details>` : ''}${state.ext ? `<p>${esc(sp.q)}</p>` : `<p class="mb-1"><strong>${esc(pa.q)}</strong></p><p class="mb-1" data-e-case>${esc(pa.data)}</p><p class="mb-2">${esc(pa.read)}</p>`}
      ${free()}
      ${!state.ext && !r.err && changed().length ? `<p role="status" data-delta><strong>${esc(pa.delta ? pa.delta(r.y, b.y) : `So với dữ liệu gốc, ${sp.y}: ${r.y === b.y ? 'không đổi' : `${r.y > b.y ? 'tăng' : 'giảm'} từ ${fmt(b.y)} thành ${fmt(r.y)}`}.`)}</strong>${pa.note ? ` <span class="sv-hint">${esc(pa.note)}</span>` : ''}</p>` : ''}
      ${check ? `<div class="worked-box mt-3" data-pa2-check><p class="sv-hint mb-1">Tự kiểm (tùy chọn, không tính điểm). ${esc(check.at)}</p><p class="mb-1"><strong>${esc(check.q)}</strong></p>
        <div class="vl-chips">${check.options.map(([name], i) => `<button type="button" class="sc-chip${state.pa2 === i ? ' is-active' : ''}" data-pa2="${i}" aria-pressed="${state.pa2 === i}">${esc(name)}</button>`).join('')}</div>
        ${check.options[state.pa2] ? `<p class="mt-1 mb-0" role="status">${esc(check.options[state.pa2][1])}</p>` : ''}</div>` : ''}
      <details class="worked-box mt-3" data-pa2-guess><summary><strong>Dự đoán trước khi đổi số (tùy chọn)</strong></summary>
        <fieldset class="mt-2"><legend>Đổi “${esc(control(k).label)}” thành ${esc(shown(k, v))}: ${esc(sp.y)} sẽ thế nào?</legend>
        ${[['up', 'Tăng'], ['down', 'Giảm'], ['same', 'Giữ nguyên'], ['x', 'Tôi chưa biết']].map(([id, name]) => `<button type="button" class="sc-chip${state.guess === id ? ' is-active' : ''}" data-guess="${id}" aria-pressed="${state.guess === id}">${name}</button>`).join('')}</fieldset>
        <p class="sv-hint">Giữ cố định: ${esc(sp.holds)}</p>${verdict ? `<p role="status"><strong>${esc(verdict)}</strong></p>` : ''}
        ${state.history.length ? `<ul>${state.history.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}</details>
      <details class="worked-box mt-3" data-e3${state.errAt !== null ? ' open' : ''}><summary><strong>Tình huống phản ví dụ</strong></summary>
        <div class="mt-2">${sp.errs.map((_, i) => `<button type="button" class="sc-chip${state.errAt === i ? ' is-active' : ''}" data-err="${i}" aria-pressed="${state.errAt === i}">Tình huống ${i + 1}</button>`).join('')}
        ${state.errAt === null ? '' : `<p class="mt-1 mb-0" role="status">${esc(sp.errs[state.errAt][2])} <em>Đang đặt: ${esc(list(state.params))}.</em></p>`}</div></details>`;
  };

  const extBanner = () => {
    if (!rootSpec.ext) return '';
    if (!state.ext) {
      return `<div class="mt-2"><button type="button" class="btn btn-soft btn-sm" data-ext="1">Mở Ví dụ mở rộng: ${esc(rootSpec.ext.title)}</button></div>`;
    }
    return `<div class="worked-box mb-2" role="region" aria-label="Ví dụ mở rộng"><p class="mb-1"><strong>Ví dụ mở rộng: ${esc(rootSpec.ext.title)}</strong></p>
      <p class="sv-hint mb-1">Lý do đổi mô hình: ${esc(rootSpec.ext.reason)} · Yếu tố giữ nguyên: ${esc(rootSpec.ext.same)}</p>
      <p class="sv-hint mb-1">Kết quả chấm của mô hình mở rộng tách riêng với mô hình gốc.</p>
      <button type="button" class="btn btn-secondary btn-sm" data-ext="0">← Quay về mô hình gốc</button></div>`;
  };

  const glossaryHtml = () => {
    const sp = activeSpec();
    return symbolList([sp.q, sp.y, sp.holds, sp.rule, pa?.q, pa?.data, pa?.read, HOOKS[lesson.code]?.s, ...(sp.controls || []).map((c) => c.label)].join(' '));
  };

  function draw(focus) {
    renders += 1;
    const sp = activeSpec();
    /* Vẽ lại không được tự gập các khối đang mở. */
    const opened = [...host.querySelectorAll('details[open] > summary')].map((el) => el.textContent);
    const head = part === 'goal' ? 'Luyện nâng cao: đạt mục tiêu trên mô hình' : 'Phòng thí nghiệm “Nếu… thì?”';
    const merged = pa && `<section class="fd-pre mb-3" aria-labelledby="wl-${lesson.id}">
      <h4 id="wl-${lesson.id}">${head}${state.ext ? ' · Ví dụ mở rộng' : ''}</h4>
      ${state.ext ? extBanner() : ''}
      <p class="sv-hint">Dữ liệu giả lập, không tính điểm.${stale ? ` ${esc(stale)}` : ''}</p>
      <p class="form-error" data-msg role="alert"${message ? '' : ' hidden'}>${esc(message)}</p>
      ${part === 'goal' ? `${state.ext ? '' : `<p class="mb-1">${esc(pa.goalData || pa.data)}</p>`}${goal()}` : unified()}
      ${!state.ext ? extBanner() : ''}
      ${part === 'goal' ? '' : `${glossaryHtml()}${lesson.code === '1.1' && !state.ext ? `<details class="worked-box mt-3" data-leafbox><summary><strong>Chọn các lá tạo biến cố “đơn bị hủy”</strong></summary>${leafHtml()}</details>${coinHtml()}` : ''}`}
    </section>`;
    host.innerHTML = merged || `<section class="fd-pre mb-3" aria-labelledby="wl-${lesson.id}">
      <h4 id="wl-${lesson.id}">Phòng thí nghiệm “Nếu… thì?”${state.ext ? ' · Ví dụ mở rộng' : ''}</h4>
      ${state.ext ? extBanner() : ''}
      ${state.mode === 'guide' && !state.ext && HOOKS[lesson.code] ? '' : `<p>${esc(sp.q)}</p>`}
      <p class="sv-hint">Dữ liệu giả lập, không tính điểm.${stale ? ` ${esc(stale)}` : ''}</p>
      <div class="vl-chips" role="group" aria-label="Cách khám phá">${MODES.map(([id, name]) => `<button type="button" class="sc-chip${state.mode === id ? ' is-active' : ''}" data-mode="${id}" aria-pressed="${state.mode === id}">${name}</button>`).join('')}</div>
      <p class="form-error" data-msg role="alert"${message ? '' : ' hidden'}>${esc(message)}</p>
      ${state.mode === 'guide' ? guide() : state.mode === 'free' ? free() : goal()}
      ${!state.ext ? extBanner() : ''}
      ${glossaryHtml()}
      ${lesson.code === '1.1' && !state.ext ? `${leafHtml()}${coinHtml()}` : ''}
      <p class="mt-2 sv-hint">Sang bước N phần lý thuyết dùng dữ kiện gốc của bài, không dùng số bạn đang thử.</p>
    </section>`;
    host.querySelectorAll('summary').forEach((el) => { if (opened.includes(el.textContent)) el.parentElement.open = true; });
    if (focus) host.querySelector(focus)?.focus({ preventScroll: true });
  }

  const leafHtml = () => `<div class="mt-2"><p class="mb-1"><strong>Những lá nào tạo thành biến cố “đơn bị hủy”?</strong> Bấm lá trên cây rồi kiểm.</p><button type="button" class="btn btn-soft btn-sm" data-leafcheck>Kiểm tra lá đã chọn</button>
    <p data-leaffb role="status">${state.checkedLeaves === null ? '' : esc(state.checkedLeaves)}</p>
    ${state.checkedLeaves?.startsWith('✓') ? `<label>Tổng số đơn hủy kỳ vọng (đơn) <input class="form-control" style="width:7em" inputmode="decimal" data-totalin value="${esc(state.total)}"></label> <button type="button" class="btn btn-soft btn-sm" data-total>Kiểm tổng</button><p data-totalmsg role="status">${esc(state.totalMsg)}</p>` : ''}</div>`;

  const set = (changes, opts = {}) => {
    const locked = opts.ignoreGoalLock ? [] : goalLockedKeys();
    const steps = opts.ignoreStepOverride ? {} : stepOverrides();
    const { error } = engine.apply(changes, { locked, stepOverrides: steps });
    message = error || '';
  };
  const actions = {
    'data-mode': (v) => {
      state.mode = v;
      state.checked = false;
      if (v === 'goal') {
        const sp = activeSpec(); const b = baseOf();
        const start = goalStart(sp, b);
        const restore = Object.fromEntries(sp.controls.filter((k) => k.k !== sp.goal.k || near(state.params[k.k], b[k.k])).map((k) => [k.k, start[k.k]]));
        if (Object.keys(restore).length) set(restore, { ignoreGoalLock: true, ignoreStepOverride: true });
      }
    },
    'data-pa2': (v) => { state.pa2 = Number(v); },
    'data-e1-toggle': (v) => { state.e1Open = v === '1'; },
    'data-ext': (v) => {
      state.ext = v === '1' && Boolean(rootSpec.ext);
      Object.assign(state, { mode: part === 'goal' ? 'goal' : pa ? 'free' : 'guide', pa2: null, guess: '', checked: false, step: null, errAt: null, ran: null, locks: {}, pins: {}, checkedLeaves: null, totalMsg: '' });
      initEngine(baseOf());
    },
    'data-preset': (v) => {
      const sp = activeSpec();
      const over = sp.presets?.[Number(v)]?.[1];
      if (over) set({ ...baseOf(), ...over }, { ignoreGoalLock: true, ignoreStepOverride: true });
    },
    'data-snap': (v) => {
      const sp = activeSpec();
      set({ [sp.goal.k]: v });
      state.checked = false;
    },
    'data-guess': (v) => {
      const sp = activeSpec();
      state.guess = v;
      state.errAt = null;
      set({ ...baseOf(), [sp.predict[0]]: sp.predict[1] }, { ignoreGoalLock: true, ignoreStepOverride: true });
      state.history = [...state.history, `${list(state.params)} — bạn đoán: ${{ up: 'tăng', down: 'giảm', same: 'giữ nguyên', x: 'chưa biết' }[v]}`].slice(-10);
      onObservation({ params: state.params, observation: `Dự đoán ${v}, kết quả ${direction(sp)}`, checks: 1 });
    },
    'data-err': (v) => { const sp = activeSpec(); state.errAt = Number(v); set({ ...baseOf(), ...sp.errs[state.errAt][1] }, { ignoreGoalLock: true, ignoreStepOverride: true }); },
    'data-set': (v, el) => set({ [el.getAttribute('data-set')]: v }),
    'data-nudge': (v, el) => {
      const k = control(el.getAttribute('data-nudge'));
      const step = effectiveStep(k);
      const next = round(state.params[k.k] + Number(v) * step);
      if (next >= k.min && next <= k.max) set({ [k.k]: next });
    },
    'data-x': (v) => { const sp = activeSpec(); if (!state.locks[sp.sweep]) set({ [sp.sweep]: v }); },
    'data-reset': () => { set(state.mode === 'goal' ? goalStart(activeSpec(), baseOf()) : baseOf(), { ignoreGoalLock: true, ignoreStepOverride: true }); state.errAt = null; state.checked = false; },
    'data-pin': (v) => { state.pins[v] = { ...state.params }; },
    'data-unpin': () => { state.pins = {}; },
    'data-step': (v) => { state.step = Number(v); state.checked = false; },
    'data-check': () => { if (!offGridInfo()) state.checked = true; },
    'data-trials': (v) => { state.trials = Number(v); },
    'data-run': () => { state.ran = { n: state.trials, seed: state.seed, key: JSON.stringify(state.params) }; },
    'data-ratio': () => { state.ratio = !state.ratio; },
    'data-shared': () => { state.shared = true; },
    'data-unit': () => { state.unit = !state.unit; },
    'data-total': () => {
      const typed = Number(state.total.replace(',', '.'));
      const truth = result().y;
      state.totalMsg = !state.total.trim() || !Number.isFinite(typed) ? 'Hãy gõ một số đơn, ví dụ 120.' : near(typed, truth) ? `✓ Đúng: ${fmt(result().leaves[0])} + ${fmt(result().leaves[2])} = ${fmt(truth)} đơn hủy kỳ vọng.` : '✗ Chưa khớp. Cộng số đơn ở đúng hai lá hủy, không cộng hai tỷ lệ.';
    },
    'data-leaf': (v) => { const i = Number(v); state.leaves = state.leaves.includes(i) ? state.leaves.filter((x) => x !== i) : [...state.leaves, i]; state.checkedLeaves = null; state.totalMsg = ''; },
    'data-leafcheck': () => {
      const missing = [0, 2].filter((i) => !state.leaves.includes(i)).length;
      const extra = state.leaves.filter((i) => i === 1 || i === 3).length;
      state.checkedLeaves = !state.leaves.length ? 'Hãy bấm ít nhất một lá trên cây.' : !missing && !extra ? '✓ Đủ hai lá hủy. Hãy tự cộng và gõ tổng số đơn hủy.' : `${missing ? `Còn thiếu ${missing} lá hủy. ` : ''}${extra ? 'Có lá “không hủy” trong lựa chọn.' : ''}`;
    },
    'data-q': (v) => { state.q = Number(v); },
    'data-qreset': () => { state.q = 0.5; },
    'data-save': () => {
      const sp = activeSpec();
      const r = result();
      const name = host.querySelector('[data-name]').value.trim() || `Kịch bản ${state.saves.length + 1}`;
      if (r.err) { message = r.err; return; }
      const askStr = typeof sp.goal.ask === 'function' ? sp.goal.ask(goalStep()) : sp.goal.ask;
      state.saves = [...state.saves, { name, lesson: lesson.id, version: VERSION, ext: state.ext, params: { ...state.params }, locks: { ...state.locks }, seed: state.seed, trials: state.trials, guess: state.guess, goal: askStr, note: state.note, y: r.y, unit: sp.y }].slice(-30);
    },
    'data-restore': (v) => { const s = state.saves[Number(v)]; set({ ...baseOf(), ...s.params }, { ignoreGoalLock: true, ignoreStepOverride: true }); Object.assign(state, { locks: { ...s.locks }, seed: s.seed, trials: s.trials, note: s.note }); },
    'data-rename': (v) => { const name = host.querySelector('[data-name]').value.trim(); if (name) state.saves = state.saves.map((s, i) => (i === Number(v) ? { ...s, name } : s)); else message = 'Gõ tên mới vào ô “Tên bản lưu” trước.'; },
    'data-delete': (v) => { if (confirm(`Xóa bản lưu “${state.saves[Number(v)].name}”?`)) state.saves = state.saves.filter((_, i) => i !== Number(v)); },
    'data-csv': () => {
      const sp = activeSpec();
      const rows = [['Tên', 'Bài', ...sp.controls.map((k) => k.label), sp.y, 'Seed', 'Số lượt', 'Ghi chú'], ...state.saves.map((s) => [s.name, s.lesson, ...sp.controls.map((k) => s.params[k.k]), s.y, s.seed, s.trials, s.note])];
      const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
      Object.assign(document.createElement('a'), { href: url, download: `what-if-${lesson.code}.csv` }).click();
      URL.revokeObjectURL(url);
    }
  };
  const selector = Object.keys(actions).map((a) => `[${a}]`).join(',');
  const again = (el) => { const name = el.getAttributeNames().find((a) => actions[a]); return name ? `[${name}="${el.getAttribute(name)}"]${el.hasAttribute('data-v') ? `[data-v="${el.getAttribute('data-v')}"]` : ''}` : ''; };

  const observe = (before) => {
    if (pa && part === 'explore' && JSON.stringify(state.params) !== before) onObservation({ params: state.params, observation: list(state.params), checks: 1 });
  };
  host.onclick = (e) => {
    syncSaves();
    const inShared = activeSpec().shared && e.target.closest('[data-region="ab"]');
    const el = inShared ? host.querySelector('[data-shared]') : e.target.closest(selector);
    if (!el || el.disabled || el.matches('input')) return;
    const name = el.getAttributeNames().find((a) => actions[a]);
    const focus = again(el);
    message = '';
    const before = JSON.stringify(state.params);
    actions[name](name === 'data-set' || name === 'data-nudge' ? el.getAttribute('data-v') : el.getAttribute(name), el);
    if (name !== 'data-guess') observe(before);
    save();
    draw(focus);
  };
  host.onchange = (e) => {
    syncSaves();
    const t = e.target;
    message = '';
    const before = JSON.stringify(state.params);
    if (t.matches('[data-range]')) set({ [t.dataset.range]: t.value });
    else if (t.matches('[data-num]')) set({ [t.dataset.num]: t.value });
    else if (t.matches('[data-lock]')) state.locks = { ...state.locks, [t.dataset.lock]: t.checked };
    else if (t.matches('[data-seed]')) { if (/^\d{1,9}$/.test(t.value.trim())) state.seed = Number(t.value); else message = 'Seed là số nguyên không âm.'; }
    else return;
    observe(before);
    save();
    draw(t.matches('[data-num]') ? `[data-num="${t.dataset.num}"]` : t.matches('[data-range]') ? `[data-range="${t.dataset.range}"]` : '');
  };
  host.oninput = (e) => {
    syncSaves();
    if (e.target.matches('[data-note]')) { state.note = e.target.value; save(); }
    if (e.target.matches('[data-totalin]')) { state.total = e.target.value; state.totalMsg = ''; }
  };
  draw();
  return {
    get renders() { return renders; },
    /** Cho Hỏi AI: dữ kiện đang thử, đề gốc và kết quả của cùng bộ tính. */
    getSnapshot: () => labSnapshot(activeSpec(), baseOf(), state.params)
  };
}
