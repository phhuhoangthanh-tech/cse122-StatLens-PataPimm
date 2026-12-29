/**
 * V10 §4A — ví dụ hai cột: trái là đề và từng bước, phải là hình của đúng ví dụ đó.
 * Hình là dữ liệu [loại, ...]; mỗi bước nêu khóa cần tô. Ô bắt đầu bằng '=' là kết quả:
 * hiện '?' cho tới khi một bước tô tới nó.
 */
import { esc, num, cells } from './svg.js';
import { studentTPDF } from '../distribution.js';

export const T = (head, rows) => ['T', head, rows];
/** `top`: thang đo cố định, để thanh không đổi độ dài khi chỉ thanh khác đổi số. Bỏ trống thì so với thanh dài nhất. */
export const B = (items, top) => (top ? ['B', items, top] : ['B', items]);
export const R = (branches) => ['R', branches];
export const D = (kind, params, label) => ['D', kind, params, label];
export const P = (points, lines = [], extra = {}) => ['P', points, lines, extra];
export const I = (intervals, refs = [], label = '') => ['I', intervals, refs, label];
export const F = (boxes) => ['F', boxes];
/** Lưới người/vật: groups [[nhãn, số lượng, màu]]; nhóm không được tô sẽ mờ đi. */
export const C = (groups, unit) => ['C', groups, unit];
/** Gom hoán vị: mỗi nhóm thành viên sinh ra mọi cách phân vai; `count` là hai ô tổng, '=' thì che. */
export const G = (roles, groups, count) => ['G', roles, groups, count];

const orders = (list) => (list.length < 2 ? [list]
  : list.flatMap((head, i) => orders(list.filter((_, j) => j !== i)).map((tail) => [head, ...tail])));

const tokens = (text) => String(text || '').split(' ').filter(Boolean);
const svg = (w, h, label, body) => `<svg class="vl-svg ex-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const txt = (x, y, value, anchor = 'middle', cls = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(value)}</text>`;

/** ctx: { on: khóa đang tô, seen: khóa đã tô từ bước đầu, reveal: khóa mà bài giải có nhắc tới } */
const mark = (ctx, ...keys) => {
  if (!ctx.on.size) return '';
  return keys.some((k) => ctx.on.has(k)) ? 'ex-on' : 'ex-dim';
};
const cell = (ctx, value, ...keys) => {
  const raw = String(value);
  if (!raw.startsWith('=')) return raw;
  return ctx.all || keys.some((k) => ctx.seen.has(k)) ? raw.slice(1) : '?';
};

const DRAW = {
  T: ([, head, rows], ctx) => `<div class="table-wrap"><table class="data-table font-mono ex-table">
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row, i) => `<tr>${row.map((value, j) => {
    const keys = [`${i}.${j}`, `r${i}`, `c${j}`];
    return `<td data-k="${keys.join(' ')}" class="${mark(ctx, ...keys)}">${esc(cell(ctx, value, ...keys))}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`,

  B: ([, items, fixed], ctx) => {
    const top = fixed || Math.max(...items.map(([, v]) => Math.abs(v)), 1e-9);
    return `<ul class="ex-bars">${items.map(([label, value, result], i) => {
      const hidden = result && !ctx.all && !ctx.seen.has(String(i));
      return `<li data-k="${i}" class="${mark(ctx, String(i))}"><span>${esc(label)}</span>
        <span class="ex-track"><span style="width:${hidden ? 0 : Math.max(1, (Math.abs(value) / top) * 100)}%"></span></span>
        <b>${hidden ? '?' : num(value, 4)}</b></li>`;
    }).join('')}</ul>`;
  },

  R: ([, branches], ctx) => {
    const leaves = branches.flatMap(([, , kids], i) => kids.map((kid, j) => ({ kid, i, j })));
    const H = leaves.length * 34 + 16;
    const y = (n) => 24 + n * 34;
    const mid = (i) => {
      const own = leaves.map((leaf, n) => [leaf, n]).filter(([leaf]) => leaf.i === i).map(([, n]) => y(n));
      return (own[0] + own.at(-1)) / 2;
    };
    const rootY = (y(0) + y(leaves.length - 1)) / 2;
    // Bề rộng theo nhãn lá dài nhất (kể cả kết quả còn che) để chữ không bị cắt và hình không nhảy cỡ khi hiện số.
    const longest = Math.max(...leaves.map(({ kid: [label, p, result] }) => `${label}  ${p}${result ? ` → ${String(result).replace(/^=/, '')}` : ''}`.length));
    // Nhánh cấp hai bắt đầu sau nhãn cấp một dài nhất, để đường nối không đè lên chữ.
    const fork = Math.max(250, Math.ceil(126 + Math.max(...branches.map(([l, p]) => `${l} (${p})`.length)) * 8.6));
    return svg(Math.max(480, Math.ceil(fork + 72 + longest * 7.8)), H, `Sơ đồ cây: ${branches.map(([l, p]) => `${l} ${p}`).join(', ')}`,
      branches.map(([label, p], i) => `<g data-k="${i}" class="${mark(ctx, String(i))}">
        <line x1="8" y1="${rootY}" x2="110" y2="${mid(i)}" class="vl-axis"/>${txt(114, mid(i) - 6, `${label} (${p})`, 'start')}</g>`).join('')
      + leaves.map(({ kid: [label, p, result], i, j }, n) => `<g data-k="${i}.${j}" class="${mark(ctx, `${i}.${j}`)}">
        <line x1="${fork}" y1="${mid(i)}" x2="${fork + 60}" y2="${y(n)}" class="vl-axis"/>${txt(fork + 66, y(n) + 4, `${label}  ${p}${result ? ` → ${cell(ctx, result, `${i}.${j}`)}` : ''}`, 'start', 'vl-val')}</g>`).join(''));
  },

  D: ([, kind, params, label], ctx) => {
    if (kind === 'tri') {
      const sx = (v) => 60 + v * 300; const sy = (v) => 320 - v * 300;
      const slices = [...ctx.on].map((k) => k.split(':')).map(([axis, raw]) => {
        const v = Number(raw);
        if (axis === 'x') return `<line x1="${sx(v)}" y1="${sy(0)}" x2="${sx(v)}" y2="${sy(v)}" class="vl-line-c ex-thick"/>${txt(sx(v), sy(0) + 16, `x = ${num(v)}`, v > 0.9 ? 'end' : 'middle')}`;
        if (axis === 'y') return `<line x1="${sx(v)}" y1="${sy(v)}" x2="${sx(1)}" y2="${sy(v)}" class="vl-line-c ex-thick"/>${txt(sx(0) - 6, sy(v) + 4, `y = ${num(v)}`, 'end')}`;
        return '';
      }).join('');
      return svg(420, 345, label, `<path d="M${sx(0)},${sy(0)}L${sx(1)},${sy(0)}L${sx(1)},${sy(1)}Z" class="vl-shade-a"/>
        <path d="M${sx(0)},${sy(0)}L${sx(1)},${sy(0)}L${sx(1)},${sy(1)}Z" class="vl-line-a"/>${slices}${txt(sx(1) + 8, sy(0) + 4, 'x', 'start')}${txt(sx(0), 14, 'y')}${txt(sx(0.72), sy(0.25), label)}`);
    }
    const [f, baseLo, baseHi] = density(kind, params);
    // Trục t nới ra để thống kê nằm ngoài khung (vd t = −6,6) vẫn được vẽ đúng chỗ.
    const cuts = kind === 't' ? ctx.all_cuts : [];
    const lo = Math.min(baseLo, ...cuts.map((v) => v - 0.5));
    const hi = Math.max(baseHi, ...cuts.map((v) => v + 0.5));
    const top = Math.max(...Array.from({ length: 201 }, (_, i) => f(lo + ((hi - lo) * i) / 200)).filter(Number.isFinite));
    const sx = (v) => 20 + ((v - lo) / (hi - lo)) * 520; const sy = (v) => 180 - (v / top) * 150;
    const path = (a, b) => Array.from({ length: 161 }, (_, i) => a + ((b - a) * i) / 160)
      .map((v, i) => `${i ? 'L' : 'M'}${sx(v).toFixed(1)},${sy(f(v)).toFixed(1)}`).join('');
    const ranges = [...ctx.on].filter((k) => k.includes(':')).map((k) => k.split(':').map((v, i) => (v === '' ? [lo, hi][i] : Number(v))));
    const inner = [...new Set([...(kind === 'normal' ? [params[0]] : kind === 't' ? [0] : []), ...ranges.flat()])];
    // Bỏ nhãn đầu trục khi quá sát một mốc đang nói tới, tránh chữ đè nhau.
    const marks = [...new Set([...[lo, hi].filter((end) => !inner.some((v) => v !== end && Math.abs(sx(v) - sx(end)) < 48)), ...inner])];
    marks.sort((a, b) => a - b);
    const row = marks.reduce((rows, v, i) => [...rows, i && sx(v) - sx(marks[i - 1]) < 48 && rows[i - 1] === 198 ? 174 : 198], []);
    // Khóa phụ của một bước: `S` ghi diện tích từng phần tô (tổng điểm giữa), `f` ghi chiều cao mật độ đều.
    const areaOf = (a, b) => Array.from({ length: 400 }, (_, i) => f(a + ((b - a) * (i + 0.5)) / 400)).reduce((s, v) => s + v, 0) * ((b - a) / 400);
    const areas = ctx.on.has('S') ? ranges.map(([a, b]) => ({ x: Math.min(500, Math.max(60, sx((a + b) / 2))), value: num(areaOf(a, b)) })) : [];
    const height = kind === 'unif' && ctx.on.has('f') ? num(top) : '';
    const said = [...ranges.map(([a, b]) => `tô từ ${num(a)} đến ${num(b)}`), ...areas.map(({ value }) => `diện tích ${value}`), ...(height ? [`cao ${height}`] : [])];
    return svg(560, 215, [`${label}. Đường mật độ`, ...said].join(', '),
      `${ranges.map(([a, b]) => `<path d="${path(a, b)}L${sx(b)},180L${sx(a)},180Z" class="vl-shade-c"/>`).join('')}
      <path d="${path(lo, hi)}" class="vl-line-a"/><line x1="20" y1="180" x2="540" y2="180" class="vl-axis"/>
      ${marks.map((v, i) => `<line x1="${sx(v)}" y1="180" x2="${sx(v)}" y2="185" class="vl-axis"/>${txt(sx(v), row[i], num(v, 2))}`).join('')}${txt(280, 212, label, 'middle', 'vl-val')}${areas.map(({ x, value }) => txt(x, 120, `= ${value}`, 'middle', 'vl-val')).join('')}${height && txt(280, 22, `cao f = ${height}`, 'middle', 'vl-val')}`);
  },

  P: ([, points, lines, extra], ctx) => {
    const xs = points.map(([x]) => x); const ys = points.map(([, y]) => y);
    const pad = (a, b) => [a - (b - a || 1) * 0.12, b + (b - a || 1) * 0.12];
    // Một giá trị x duy nhất: nới ±20% để đường có độ dốc thật, không phóng to phần dư nhỏ.
    const lone = Math.min(...xs) === Math.max(...xs);
    const [x0, x1] = lone ? [xs[0] * 0.8, xs[0] * 1.2] : pad(Math.min(...xs), Math.max(...xs));
    const band = extra.band;
    // Trục tung chứa trọn mọi đường và dải PI ở hai đầu miền x, giữ nguyên thang khi chuyển bước.
    const reach = [x0, x1].flatMap((v) => lines.flatMap(([a, b]) => {
      const half = band ? band.t * band.s * Math.sqrt(1 + 1 / band.n + (v - band.xbar) ** 2 / band.sxx) : 0;
      return [a + b * v - half, a + b * v + half];
    }));
    const [y0, y1] = pad(Math.min(...ys, ...reach), Math.max(...ys, ...reach));
    const sx = (v) => 50 + ((v - x0) / (x1 - x0)) * 490; const sy = (v) => 250 - ((v - y0) / (y1 - y0)) * 230;
    const shown = lines.map((line, i) => ({ line, i })).filter(({ i }) => ctx.seen.has(`l${i}`) || !ctx.reveal.has(`l${i}`));
    const curve = (fn) => Array.from({ length: 61 }, (_, i) => x0 + ((x1 - x0) * i) / 60).map((v, i) => `${i ? 'L' : 'M'}${sx(v).toFixed(1)},${sy(fn(v)).toFixed(1)}`).join('');
    const bands = band ? ['ci', 'pi'].filter((k) => ctx.seen.has(k)).map((k) => {
      const [a, b] = lines[0];
      const half = (v) => band.t * band.s * Math.sqrt((k === 'pi' ? 1 : 0) + 1 / band.n + (v - band.xbar) ** 2 / band.sxx);
      return [1, -1].map((sign) => `<path data-k="${k}" d="${curve((v) => a + b * v + sign * half(v))}" class="vl-line-${k === 'ci' ? 'c' : 'b'} ${mark(ctx, k)}"/>`).join('');
    }).join('') : '';
    const residuals = shown.filter(({ i }) => ctx.on.has(`e${i}`) || ctx.on.has(`q${i}`)).map(({ line: [a, b], i }) => points.map(([x, y]) => {
      const fit = a + b * x; const side = Math.abs(sy(y) - sy(fit));
      return `${ctx.on.has(`q${i}`) ? `<rect x="${sx(x) + side > 556 ? sx(x) - side : sx(x)}" y="${Math.min(sy(y), sy(fit))}" width="${side}" height="${side}" class="vl-shade-c"/>` : ''}<line x1="${sx(x)}" y1="${sy(y)}" x2="${sx(x)}" y2="${sy(fit)}" class="vl-line-c"/>`;
    }).join('')).join('');
    const crowded = (side) => points.some(([x, y]) => (sx(x) < 295) === (side === 'left') && sy(y) < 40 + lines.length * 19);
    const [keyX, keyAnchor] = !crowded('left') ? [62, 'start'] : !crowded('right') ? [540, 'end'] : [295, 'middle'];
    return svg(560, 290, `Biểu đồ phân tán ${points.map(([x, y]) => `(${x}; ${y})`).join(', ')}`,
      `<line x1="50" y1="250" x2="540" y2="250" class="vl-axis"/><line x1="50" y1="20" x2="50" y2="250" class="vl-axis"/>
      ${residuals}${shown.map(({ line: [a, b, name], i }) => `<g data-k="l${i} e${i} q${i}" class="${mark(ctx, `l${i}`, `e${i}`, `q${i}`)}"><path d="${curve((v) => a + b * v)}" class="vl-line-a"/>${txt(keyX, 34 + i * 19, name || '', keyAnchor, 'vl-val')}</g>`).join('')}${bands}
      ${points.map(([x, y], i) => `<g data-k="p${i}" class="${mark(ctx, `p${i}`, 'pts')}"><circle cx="${sx(x)}" cy="${sy(y)}" r="6" class="vl-fill-b"/>${txt(sx(x), sy(y) - 10, `(${num(x)}; ${num(y)})`)}</g>`).join('')}
      ${[...new Set(xs)].map((v) => txt(sx(v), 265, num(v))).join('')}${txt(295, 283, extra.x || 'x', 'middle', 'vl-val')}${txt(8, 14, extra.y || 'y', 'start', 'vl-val')}`);
  },

  I: ([, intervals, refs, label], ctx) => {
    const all = [...intervals.flatMap(([a, b]) => [a, b]), ...refs.map(([v]) => v)];
    const lo = Math.min(...all); const hi = Math.max(...all); const pad = (hi - lo || 1) * 0.14;
    const sx = (v) => 30 + ((v - lo + pad) / (hi - lo + 2 * pad)) * 500;
    const H = 40 + intervals.length * 46 + 26;
    return svg(560, H, `${label}. ${intervals.map(([a, b, name]) => `${name}`).join('; ')}`,
      refs.map(([v, name], i) => `<g data-k="v${i}" class="${mark(ctx, `v${i}`)}"><line x1="${sx(v)}" y1="18" x2="${sx(v)}" y2="${H - 26}" class="vl-line-d"/>${txt(sx(v), 13, name)}</g>`).join('')
      + intervals.map(([a, b, name, mid], i) => {
        const key = String(i);
        const y = 46 + i * 46;
        const midDot = mid === undefined ? '' : `<g data-k="m${i}" class="${mark(ctx, key, `m${i}`)}"><circle cx="${sx(mid)}" cy="${y}" r="5" class="vl-fill-c"/></g>`;
        const ticks = (ctx.reveal.has(key) && !ctx.seen.has(key) && !ctx.seen.has(`e${i}`)) ? '' : `<g data-k="e${i}" class="${mark(ctx, key, `e${i}`)}">${[a, b].map((v) => `<line x1="${sx(v)}" y1="${y - 7}" x2="${sx(v)}" y2="${y + 7}" class="vl-axis"/>${txt(sx(v), y + 20, num(v, 3))}`).join('')}</g>`;
        if (ctx.reveal.has(key) && !ctx.seen.has(key)) return `${ticks}${midDot}`;
        return `<g data-k="${key}" class="${mark(ctx, key)}"><line x1="${sx(a)}" y1="${y}" x2="${sx(b)}" y2="${y}" class="vl-line-${i % 2 ? 'b' : 'a'} ex-thick"/>
          ${[a, b].map((v) => `<line x1="${sx(v)}" y1="${y - 7}" x2="${sx(v)}" y2="${y + 7}" class="vl-axis"/>${txt(sx(v), y + 20, num(v, 3))}`).join('')}
          ${mid === undefined ? '' : `<circle cx="${sx(mid)}" cy="${y}" r="5" class="vl-fill-c"/>`}${txt(sx((a + b) / 2), y - 10, name, 'middle', 'vl-val vl-halo')}</g>${mid === undefined ? '' : `<g data-k="m${i}" hidden></g>`}<g data-k="e${i}" hidden></g>`;
      }).join('') + txt(280, H - 6, label, 'middle', 'vl-val'));
  },

  G: ([, roles, groups, count], ctx) => `<div class="ex-group">
    <label class="ex-norole"><input type="checkbox"> <span>Bỏ vai: chỉ nhìn ai được chọn</span></label>
    ${groups.map((members, g) => `<section data-k="${g}" class="${mark(ctx, String(g))}">
      <p class="m-0"><strong>Nhóm {${members.map(esc).join(', ')}}</strong> · ${orders(members).length} cách phân vai</p>
      <ol>${orders(members).map((order) => `<li><span class="ex-with">${order.map((name, i) => `${esc(roles[i])}: ${esc(name)}`).join(' · ')}</span><span class="ex-without">{${members.map(esc).join(', ')}}</span></li>`).join('')}</ol>
      <p class="m-0">Bỏ vai: ${orders(members).length} dòng trên chỉ là <strong>một</strong> nhóm.</p></section>`).join('')}
    <dl class="facts">${count.map(([label, value], i) => `<div data-k="c${i}" class="${mark(ctx, `c${i}`)}"><dt>${esc(label)}</dt><dd>${esc(cell(ctx, value, `c${i}`))}</dd></div>`).join('')}</dl>
  </div>`,

  C: ([, groups, unit], ctx) => {
    // Quá 100 ô thì mỗi ô đại diện cho nhiều đối tượng, có ghi chú.
    const total = groups.reduce((s, [, n]) => s + n, 0);
    const per = [1, 2, 5, 10, 20, 50].find((k) => total / k <= 100 && groups.every(([, n]) => n % k === 0)) || 1;
    return `<div data-k="${groups.map((_, i) => i).join(' ')}">${cells(groups.map(([label, n, cls], i) => ({
      count: n / per, cls, mark: String(i + 1), label: per === 1 ? label : `${label}: ${n} ${unit}, số ô`, dim: ctx.on.size > 0 && !ctx.on.has(String(i))
    })), { label: 'Lưới đối tượng', unit: per === 1 ? unit : `(mỗi ô là ${per} ${unit})` })}</div>`;
  },

  F: ([, boxes], ctx) => `<ol class="vl-flow">${boxes.map(([title, body], i) =>
    `<li data-k="${i}" class="vl-box ${mark(ctx, String(i))}"><span class="vl-box-title">${esc(title)}</span><span>${esc(cell(ctx, body, String(i)))}</span></li>`).join('')}</ol>`
};

export function density(kind, p) {
  if (kind === 't') return [(x) => studentTPDF(x, p[0]), -4.5, 4.5];
  if (kind === 'normal') {
    const [mu, sd] = p;
    return [(x) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)), mu - 3.5 * sd, mu + 3.5 * sd];
  }
  if (kind === 'unif') return [(x) => (x >= p[0] && x <= p[1] ? 1 / (p[1] - p[0]) : 0), p[0], p[1]];
  if (kind === 'pow') return [(x) => p[0] * x ** p[1], 0, p[2] || 1];
  if (kind === 'exp') return [(x) => p[0] * Math.exp(-p[0] * x), 0, 4 / p[0]];
  const df = p[0];
  return [(x) => (x > 0 ? x ** (df / 2 - 1) * Math.exp(-x / 2) : 0), 0, df + 4 * Math.sqrt(2 * df)];
}

/** Vẽ hình ở trạng thái: đang tô `current`, đã tô qua `history`. `steps` là mọi khóa tô của bài giải. */
export function drawFigure(fig, { current = '', history = [], steps = [], all = false } = {}) {
  const ctx = {
    all, // bước cuối: mọi ô kết quả đã được giải thích xong
    on: new Set(tokens(current)),
    seen: new Set([...history, current].flatMap(tokens)),
    reveal: new Set(steps.flatMap(tokens)),
    all_cuts: steps.flatMap(tokens).flatMap((k) => k.split(':')).filter(Boolean).map(Number).filter(Number.isFinite)
  };
  return DRAW[fig[0]](fig, ctx);
}

/**
 * Gắn một cặp ví dụ. ex: { title, question, steps: [[chữ, khóa]], fig, guide: [nhìn, hiểu, dùng], deep }
 * onStepChange(i) khi đổi bước; onRegionSelect(khóa) khi chọn một vùng trên hình.
 */
export function mountExample(host, ex, { onStepChange = () => {}, onRegionSelect = () => {} } = {}) {
  let at = -1;
  const steps = ex.steps || [];
  const keys = steps.map(([, hl]) => hl);
  const [look, understand, use] = ex.guide || [];
  host.innerHTML = `
    <article class="ex-pair" data-anchor="${esc(ex.id)}">
      <h5>${esc(ex.title)}</h5>
      ${ex.question ? `<p class="ex-question">${esc(ex.question)}</p>` : ''}
      <div class="ex-cols">
        <div class="ex-left">
          <ol class="ex-steps">${steps.map(([text], i) => `<li hidden><button type="button" data-go="${i}">${esc(text)}</button></li>`).join('')}</ol>
          ${steps.length ? `<div class="flex wrap gap-2">
            <button type="button" class="btn btn-secondary btn-sm" data-move="-1">Bước trước</button>
            <button type="button" class="btn btn-primary btn-sm" data-move="1">Bước tiếp</button></div>` : ''}
          <div data-slot></div>
          ${ex.deep ? `<details class="worked-box mt-3"><summary><strong>Vì sao công thức đúng? Điều kiện và giới hạn</strong></summary><p class="mt-2 mb-0">${esc(ex.deep)}</p></details>` : ''}
        </div>
        <div class="ex-right">
          <button type="button" class="btn btn-soft btn-sm ex-expand" data-expand aria-expanded="false">Mở rộng hình</button>
          <div data-fig aria-live="polite"></div>
          <dl class="ex-guide">${[['Nhìn đâu', look], ['Hiểu gì', understand], ['Dùng thế nào', use]].filter(([, v]) => v)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${ex.tryStep ? `<button type="button" class="btn btn-soft btn-sm" data-next="${esc(ex.tryStep)}">Thử thay đổi ở bước ${esc(ex.tryStep)}</button>` : ''}
        </div>
      </div>
    </article>`;
  const fig = host.querySelector('[data-fig]');
  const draw = () => {
    fig.innerHTML = drawFigure(ex.fig, { current: keys[at] || '', history: keys.slice(0, Math.max(at, 0)), steps: keys, all: steps.length > 0 && at === steps.length - 1 });
    host.querySelectorAll('.ex-steps li').forEach((li, i) => {
      li.hidden = i > Math.max(at, 0);
      li.classList.toggle('is-current', i === at);
    });
    const [prev, next] = host.querySelectorAll('[data-move]');
    if (prev) { prev.disabled = at <= 0; next.disabled = at >= steps.length - 1; }
  };
  const go = (i) => {
    at = Math.min(steps.length - 1, Math.max(0, i));
    draw();
    onStepChange(at);
  };
  host.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => go(at + Number(b.dataset.move))));
  host.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
  const pair = host.querySelector('.ex-pair');
  const expander = host.querySelector('[data-expand]');
  const expand = (on) => {
    pair.classList.toggle('is-expanded', on);
    expander.setAttribute('aria-expanded', String(on));
    expander.textContent = on ? 'Thu gọn hình' : 'Mở rộng hình';
  };
  expander.addEventListener('click', () => {
    const on = !pair.classList.contains('is-expanded');
    // Mỗi bài chỉ mở rộng một cặp; cặp cũ thu lại, không mất bước đang xem.
    host.parentElement?.querySelectorAll('.ex-pair.is-expanded [data-expand]').forEach((b) => b !== expander && b.click());
    expand(on);
  });
  pair.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !pair.classList.contains('is-expanded')) return;
    event.stopPropagation();
    expand(false);
    expander.focus();
  });
  // Chọn vùng trên hình → nhảy tới bước đang nói về vùng đó.
  fig.addEventListener('click', (event) => {
    const region = event.target.closest('[data-k]');
    if (!region) return;
    const own = tokens(region.getAttribute('data-k'));
    const found = keys.findIndex((hl) => tokens(hl).some((k) => own.includes(k)));
    if (found >= 0) go(found);
    onRegionSelect(own[0]);
  });
  draw();
  // Bước đầu hiện sẵn để người mới thấy ngay mối nối chữ–hình.
  if (steps.length) go(0);
  return {
    go,
    slot: host.querySelector('[data-slot]'),
    /** Cho Mentor: cặp và bước đang đọc. */
    snapshot: () => ({ title: ex.title, step: Math.max(at, 0), total: steps.length, text: steps[Math.max(at, 0)]?.[0] || ex.question || '', look })
  };
}
