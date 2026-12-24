/** Visual Lens — Chương 2 (5 bài). */
import { range, select } from './core.js';
import { num, pct, note, table, bars, cells, plot } from './svg.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };

const bayes = {
  id: 'ch02-bayes',
  title: 'Bộ lọc bắt 90% spam — cảnh báo có đáng tin?',
  intro: '10.000 email kỳ vọng. Đổi tỷ lệ spam (tỷ lệ nền), độ nhạy và tỷ lệ báo nhầm; tự đếm trước khi xem precision.',
  controls: [
    range('prev', 'Tỷ lệ spam (%)', 0, 50, 1, 10),
    range('tpr', 'Bắt đúng spam — TPR (%)', 0, 100, 1, 90),
    range('fpr', 'Báo nhầm thư thường — FPR (%)', 0, 50, 1, 5)
  ],
  model: ({ prev, tpr, fpr, population = 10000 }) => {
    const spam = (population * prev) / 100; const ham = population - spam;
    const tp = (spam * tpr) / 100; const fp = (ham * fpr) / 100;
    const flagged = tp + fp;
    return { spam, ham, tp, fp, fn: spam - tp, tn: ham - fp, flagged, precision: flagged > 0 ? tp / flagged : null, accuracy: (tp + ham - fp) / population };
  },
  view: (r, p, shown) => {
    const curve = (x) => { const d = x * p.tpr + (1 - x) * p.fpr; return d > 0 ? (x * p.tpr) / d : 0; };
    return `${cells([
      { count: Math.round(r.tp / 100), cls: 'a', mark: '●', label: 'spam bị gắn cờ (TP)' },
      { count: Math.round(r.fn / 100), cls: 'c', mark: 'S', label: 'spam lọt (FN)' },
      { count: Math.round(r.fp / 100), cls: 'b', mark: '!', label: 'thư thường bị gắn cờ (FP)' },
      { count: 100 - Math.round(r.tp / 100) - Math.round(r.fn / 100) - Math.round(r.fp / 100), cls: 'd', mark: '·', label: 'thư thường lọt đúng (TN)' }
    ], { cols: 20, unit: 'ô (×100 email, đã làm tròn để vẽ)' })}
      ${table(['', 'Bị gắn cờ', 'Không gắn cờ', 'Tổng'], [['Spam', shown ? num(r.tp, 1) : '?', shown ? num(r.fn, 1) : '?', num(r.spam, 0)], ['Thường', shown ? num(r.fp, 1) : '?', shown ? num(r.tn, 1) : '?', num(r.ham, 0)]])}
      ${shown ? `${plot({ x: [0, 0.5], y: [0, 1], curves: [{ f: curve }], points: r.precision === null ? [] : [{ x: p.prev / 100, y: r.precision, cls: 'c' }], xlabel: 'tỷ lệ spam', ylabel: 'precision', label: 'Precision theo tỷ lệ nền' })}
      ${note(`Precision = ${num(r.precision, 4)} · Accuracy = ${pct(r.accuracy, 2)}. Accuracy cao không có nghĩa cảnh báo đáng tin.`)}` : ''}`;
  },
  fields: [
    { key: 'tp', label: 'Số spam bị gắn cờ (TP)', answer: (r) => r.tp },
    { key: 'fp', label: 'Số thư thường bị gắn cờ (FP)', answer: (r) => r.fp },
    { key: 'precision', label: 'P(spam | bị gắn cờ) (gõ “không xác định” nếu không ai bị gắn cờ)', answer: (r) => r.precision }
  ],
  explain: (r) => (r.precision === null ? 'Không email nào bị gắn cờ: mẫu số bằng 0.' : `Precision = TP/(TP+FP) = ${num(r.tp, 1)}/${num(r.flagged, 1)} = ${num(r.precision, 4)}.`),
  observe: 'Giảm tỷ lệ spam mà giữ TPR, FPR: điều gì xảy ra với precision? Vì sao?'
};

const discrete = {
  id: 'ch02-discrete',
  title: 'Số mô-đun lỗi: từ kết quả sang biến ngẫu nhiên',
  intro: 'Hai mô-đun lỗi độc lập (giả thiết). X = số mô-đun lỗi. Nhiều kết quả khác nhau cho cùng một giá trị X.',
  controls: [
    range('p1', 'P(mô-đun 1 lỗi)', 0, 1, 0.05, 0.5),
    range('p2', 'P(mô-đun 2 lỗi)', 0, 1, 0.05, 0.5),
    range('t', 'Ngưỡng t', -0.5, 2.5, 0.5, 1)
  ],
  model: ({ p1, p2, t }) => {
    const pmf = [(1 - p1) * (1 - p2), p1 * (1 - p2) + (1 - p1) * p2, p1 * p2];
    const below = (test) => sum(pmf.filter((_, x) => test(x)));
    return { pmf, cdfAt: below((x) => x <= t), strict: below((x) => x < t), outcomes: [['00', 0, (1 - p1) * (1 - p2)], ['10', 1, p1 * (1 - p2)], ['01', 1, (1 - p1) * p2], ['11', 2, p1 * p2]] };
  },
  view: (r, { t }, shown) => `${table(['Kết quả (mô-đun 1, 2)', 'X', 'Xác suất'], r.outcomes.map(([o, x, p]) => [o, x, num(p, 4)]))}
    ${bars(r.pmf.map((p, x) => ({ label: `X=${x}`, value: p, cls: x <= t ? 'a' : 'd', text: shown ? num(p, 4) : '?' })), { label: 'PMF', max: 1 })}
    ${shown ? plot({ x: [-0.5, 2.5], y: [0, 1.05], curves: [{ f: (v) => sum(r.pmf.filter((_, x) => x <= v)) }], points: r.pmf.map((_, x) => ({ x, y: sum(r.pmf.slice(0, x + 1)) })), xlabel: 't', ylabel: 'F(t)', label: 'CDF bậc thang' }) : ''}`,
  fields: [
    { key: 'F', label: 'F(t) = P(X ≤ t) = ?', answer: (r) => r.cdfAt },
    { key: 'S', label: 'P(X < t) = ?', answer: (r) => r.strict }
  ],
  explain: (r, { t }) => `F(${num(t)}) = ${num(r.cdfAt, 4)}, P(X < ${num(t)}) = ${num(r.strict, 4)}. Hai số chỉ khác nhau khi t trùng một giá trị của X.`,
  observe: 'Khi nào P(X ≤ t) khác P(X < t)? Vì sao CDF đi ngang giữa hai giá trị?'
};

const DENSITIES = {
  uniform: { label: 'Đều trên [0, 10]', lo: 0, hi: 10, f: () => 0.1, F: (x) => x / 10, top: 0.2 },
  linear: { label: 'f(x) = x/2 trên [0, 2]', lo: 0, hi: 2, f: (x) => x / 2, F: (x) => (x * x) / 4, top: 1.1 },
  steep: { label: 'f(x) = 2x trên [0, 1]', lo: 0, hi: 1, f: (x) => 2 * x, F: (x) => x * x, top: 2.2 }
};
const continuous = {
  id: 'ch02-continuous',
  title: 'Xác suất là diện tích, không phải chiều cao',
  intro: 'Kéo hai cận (tính theo % miền giá trị) và xem phần diện tích được tô.',
  controls: [
    select('shape', 'Mật độ', Object.entries(DENSITIES).map(([k, d]) => [k, d.label])),
    range('from', 'Cận dưới (% miền)', 0, 100, 5, 20),
    range('to', 'Cận trên (% miền)', 0, 100, 5, 50)
  ],
  model: ({ shape, from, to }) => {
    guard(from <= to, 'Cận dưới phải không lớn hơn cận trên.');
    const d = DENSITIES[shape];
    const at = (share) => d.lo + ((d.hi - d.lo) * share) / 100;
    const a = at(from); const b = at(to);
    return { d, a, b, area: d.F(b) - d.F(a), height: d.f(b) };
  },
  view: (r, p, shown) => `${plot({ x: [r.d.lo, r.d.hi], y: [0, r.d.top], curves: [{ f: r.d.f, shade: [[r.a, r.b]] }], ylabel: 'f(x)', label: `Mật độ, vùng tô từ ${num(r.a)} đến ${num(r.b)}` })}
    ${note(`a = <strong>${num(r.a)}</strong>, b = <strong>${num(r.b)}</strong>.${shown ? ` Diện tích tô = ${num(r.area, 4)}.` : ''}`)}`,
  fields: [
    { key: 'area', label: 'P(a ≤ X ≤ b) = ?', answer: (r) => r.area },
    { key: 'height', label: 'Chiều cao f(b) = ?', answer: (r) => r.height },
    { key: 'point', label: 'P(X = b) = ?', answer: () => 0 }
  ],
  explain: (r) => `P = F(b) − F(a) = ${num(r.area, 4)}. f(b) = ${num(r.height, 4)} là mật độ, có thể lớn hơn 1; xác suất tại một điểm bằng 0.`,
  observe: 'Vì sao chiều cao đường cong không phải xác suất? Điều gì xảy ra khi hai cận trùng nhau?'
};

const jointCells = ({ p00, p01, p10 }) => {
  const p11 = Math.round((1 - p00 - p01 - p10) * 1e6) / 1e6;
  guard(p11 >= 0, 'Tổng p00 + p01 + p10 không được vượt 1.');
  return [[p00, p01], [p10, p11]];
};
const margins = (m) => ({ x: m.map(sum), y: [m[0][0] + m[1][0], m[0][1] + m[1][1]] });
const jointControls = (values) => [
  range('p00', 'p(X=0, Y=0)', 0, 1, 0.05, values[0]),
  range('p01', 'p(X=0, Y=1)', 0, 1, 0.05, values[1]),
  range('p10', 'p(X=1, Y=0)', 0, 1, 0.05, values[2])
];
const jointTable = (m, mg, shown) => table(['', 'Y=0', 'Y=1', 'Biên p_X'], [
  ['X=0', num(m[0][0]), num(m[0][1]), shown ? num(mg.x[0]) : '?'],
  ['X=1', num(m[1][0]), num(m[1][1]), shown ? num(mg.x[1]) : '?'],
  ['Biên p_Y', shown ? num(mg.y[0]) : '?', shown ? num(mg.y[1]) : '?', '1']
]);

const joint = {
  id: 'ch02-joint',
  title: 'Phân phối đồng thời và hình chiếu biên',
  intro: 'X = độ trễ cao (0/1), Y = có lỗi (0/1). Đổi các ô, rồi tự cộng để ra biên. Chế độ tam giác: lát cắt tại x cho cận tích phân.',
  controls: [
    select('mode', 'Loại biến', [['table', 'Rời rạc: bảng 2×2'], ['triangle', 'Liên tục: f = 2 trên 0<y<x<1']]),
    ...jointControls([0.4, 0.1, 0.2]),
    range('x', 'Lát cắt x (chế độ tam giác)', 0.05, 0.95, 0.05, 0.5)
  ],
  model: (p) => {
    if (p.mode === 'triangle') return { mode: p.mode, x: p.x, fx: 2 * p.x, upper: p.x };
    const m = jointCells(p);
    return { mode: p.mode, m, mg: margins(m) };
  },
  view: (r, p, shown) => (r.mode === 'triangle'
    ? `${plot({ x: [0, 1], y: [0, 1], curves: [{ f: (v) => v, shade: [[0, 1]], cls: 'b' }], segments: [{ x1: r.x, y1: 0, x2: r.x, y2: r.x, cls: 'c' }], xlabel: 'x', ylabel: 'y', label: 'Miền tam giác 0<y<x<1 và lát cắt dọc' })}
       ${note(`Tại x = ${num(r.x)}, biến y chạy từ 0 đến ${num(r.upper)}.${shown ? ` f_X(x) = ∫₀ˣ 2 dy = 2x = ${num(r.fx, 4)}.` : ''}`)}`
    : `${jointTable(r.m, r.mg, shown)}${bars([...r.mg.x.map((v, i) => ({ label: `X=${i}`, value: v, text: shown ? num(v) : '?' })), ...r.mg.y.map((v, i) => ({ label: `Y=${i}`, value: v, cls: 'c', text: shown ? num(v) : '?' }))], { label: 'Hai phân phối biên', max: 1 })}`),
  fields: [{ key: 'v', label: 'Bảng: P(X=1) = ? · Tam giác: f_X(x) tại lát cắt = ?', answer: (r) => (r.mode === 'triangle' ? r.fx : r.mg.x[1]) }],
  explain: (r) => (r.mode === 'triangle' ? `Khử y bằng tích phân theo lát cắt: f_X = 2x = ${num(r.fx, 4)}; cắt ngang tại y cho f_Y = 2(1 − y).` : `Cộng theo hàng: P(X=1) = ${num(r.m[1][0])} + ${num(r.m[1][1])} = ${num(r.mg.x[1])}.`),
  observe: 'Có thể đổi các ô mà vẫn giữ nguyên hai biên không? Điều đó nói gì về việc suy ngược từ biên?'
};

const conditionalRv = {
  id: 'ch02-conditional-rv',
  title: 'Biết Y rồi, phân phối của X có đổi không?',
  intro: 'Chọn cột Y để điều kiện hóa: cột đó được chia lại cho tổng của chính nó.',
  controls: [...jointControls([0.4, 0.1, 0.2]), select('y', 'Điều kiện', [['1', 'Y = 1'], ['0', 'Y = 0']])],
  model: (p) => {
    const m = jointCells(p); const mg = margins(m); const j = Number(p.y);
    const cond = mg.y[j] > 0 ? [m[0][j] / mg.y[j], m[1][j] / mg.y[j]] : null;
    const independent = m.every((row, i) => row.every((v, k) => Math.abs(v - mg.x[i] * mg.y[k]) < 1e-9));
    return { m, mg, cond, independent };
  },
  view: (r, { y }, shown) => `${jointTable(r.m, r.mg, true)}
    ${bars([0, 1].flatMap((i) => [{ label: `P(X=${i})`, value: r.mg.x[i], cls: 'd', text: num(r.mg.x[i]) }, { label: `P(X=${i}|Y=${y})`, value: r.cond ? r.cond[i] : 0, text: shown ? num(r.cond ? r.cond[i] : null) : '?' }]), { label: 'So phân phối biên với phân phối có điều kiện', max: 1 })}`,
  fields: [
    { key: 'c', label: 'P(X=1 | Y đã chọn) (gõ “không xác định” nếu cột bằng 0)', answer: (r) => (r.cond ? r.cond[1] : null) },
    { key: 'ind', type: 'choice', label: 'X và Y độc lập?', options: [['yes', 'Độc lập'], ['no', 'Không độc lập']], answer: (r) => (r.independent ? 'yes' : 'no') }
  ],
  explain: (r) => `Độc lập đòi hỏi MỌI ô bằng tích hai biên: ${r.independent ? 'đúng ở cả 4 ô' : 'có ô không thỏa'}.`,
  observe: 'Vì sao chỉ cần một ô sai là kết luận không độc lập, còn một ô đúng thì chưa kết luận được?'
};

export const CH02_SPECS = [bayes, discrete, continuous, joint, conditionalRv];
