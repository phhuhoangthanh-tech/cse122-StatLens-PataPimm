/** Visual Lens — Chương 8 (6 bài). */
import { range, select } from './core.js';
import { num, note, table, plot } from './svg.js';
import { studentTQuantile, studentTCDF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const meanOf = (v) => sum(v) / v.length;

/** OLS thuần; slope/intercept = null khi mọi x bằng nhau. */
export const fitLine = (points) => {
  const mx = meanOf(points.map(([x]) => x)); const my = meanOf(points.map(([, y]) => y));
  const sxx = sum(points.map(([x]) => (x - mx) ** 2));
  const sxy = sum(points.map(([x, y]) => (x - mx) * (y - my)));
  const b = sxx > 0 ? sxy / sxx : null;
  return { mx, my, sxx, b, a: b === null ? null : my - b * mx };
};
const sseOf = (points, a, b) => sum(points.map(([x, y]) => (y - a - b * x) ** 2));
const bounds = (values, pad = 1) => [Math.min(...values) - pad, Math.max(...values) + pad];
const dots = (points, cls) => points.map(([x, y]) => ({ x, y, cls }));
const SETS = {
  four: { label: '(1,2) (2,4) (3,5) (4,7)', points: [[1, 2], [2, 4], [3, 5], [4, 7]] },
  three: { label: '(1,3) (2,5) (3,7)', points: [[1, 3], [2, 5], [3, 7]] },
  curve: { label: 'Cong hình chữ U', points: [[1, 8], [2, 4], [3, 3], [4, 4], [5, 8]] },
  outlier: { label: 'Có một điểm ngoại lai', points: [[1, 2], [2, 3], [3, 4], [4, 5], [5, 14]] },
  constant: { label: 'x không đổi', points: [[2, 1], [2, 4], [2, 7]] }
};
const setControl = (keys) => select('set', 'Bộ dữ liệu', keys.map((k) => [k, SETS[k].label]));

const scatter = {
  id: 'ch08-scatter',
  title: 'Dự đoán được trong miền nào?',
  intro: 'x = số mẫu huấn luyện (nghìn), y = thời gian (phút). Đường cho sẵn ŷ = 1,10 + 0,312x, dữ liệu chỉ có x từ 10 đến 80.',
  controls: [range('x0', 'Điểm cần dự đoán x₀', 0, 200, 5, 50), select('view', 'Quan hệ dữ liệu', [['linear', 'Gần thẳng'], ['curve', 'Cong']])],
  model: ({ x0, view }) => {
    const xs = [10, 20, 30, 40, 50, 60, 70, 80];
    const noise = [0.3, -0.4, 0.2, -0.1, 0.4, -0.3, 0.1, -0.2];
    const points = xs.map((x, i) => [x, view === 'linear' ? 1.1 + 0.312 * x + noise[i] : 0.004 * x * x + 2 + noise[i]]);
    return { points, x0, prediction: 1.1 + 0.312 * x0, extrapolation: x0 < 10 || x0 > 80 };
  },
  view: (r, p, shown) => plot({ x: [0, 200], y: [0, 70], points: [...dots(r.points), ...(shown ? [{ x: r.x0, y: r.prediction, cls: 'c', r: 7 }] : [])], curves: [{ f: (v) => 1.1 + 0.312 * v, cls: 'b' }], segments: [{ x1: r.x0, y1: 0, x2: r.x0, y2: 70, cls: 'c' }, { x1: 10, y1: 0, x2: 10, y2: 70 }, { x1: 80, y1: 0, x2: 80, y2: 70, label: 'hết dữ liệu' }], xlabel: 'nghìn mẫu', ylabel: 'phút', label: 'Phân tán, đường dự đoán và biên miền dữ liệu' }),
  fields: [
    { key: 'y', label: 'ŷ(x₀) = ?', answer: (r) => r.prediction },
    { key: 'ex', type: 'choice', label: 'Dự đoán này là', options: [['in', 'Nội suy (trong miền dữ liệu)'], ['out', 'Ngoại suy (ngoài miền dữ liệu)']], answer: (r) => (r.extrapolation ? 'out' : 'in') }
  ],
  explain: (r) => `ŷ = ${num(r.prediction)} phút${r.extrapolation ? '. Ngoài miền [10; 80] không có dữ liệu nào bảo chứng.' : '.'} Đường hồi quy không chứng minh nhân quả.`,
  observe: 'Ở chế độ cong, đường thẳng sai ở vùng nào? Vì sao phải vẽ dữ liệu trước khi khớp?'
};

const ols = {
  id: 'ch08-ols',
  title: 'Tự kéo đường thẳng: thế nào là “tốt nhất”?',
  intro: 'Đổi a và b. Mỗi hình vuông là một phần dư bình phương; tổng diện tích là SSE.',
  controls: [setControl(['four', 'three', 'constant']), range('a', 'Hệ số chặn a', -2, 4, 0.25, 2), range('b', 'Hệ số góc b', -1, 4, 0.1, 1)],
  model: ({ set, a, b }) => {
    const { points } = SETS[set]; const best = fitLine(points);
    return { points, a, b, sse: sseOf(points, a, b), best, minSse: best.b === null ? null : sseOf(points, best.a, best.b), grad: [-2 * sum(points.map(([x, y]) => y - a - b * x)), -2 * sum(points.map(([x, y]) => x * (y - a - b * x)))] };
  },
  view: (r, p, shown) => `${plot({ x: [0, 8], y: [-2, 12], label: 'Điểm, đường thử và hình vuông phần dư', points: dots(r.points),
    squares: r.points.map(([x, y]) => ({ x, y1: y, y2: r.a + r.b * x })),
    curves: [{ f: (v) => r.a + r.b * v }, ...(shown && r.best.b !== null ? [{ f: (v) => r.best.a + r.best.b * v, cls: 'b' }] : [])] })}
    ${table(['x', 'y', 'ŷ = a + bx', 'e = y − ŷ'], r.points.map(([x, y]) => [x, y, num(r.a + r.b * x), shown ? num(y - r.a - r.b * x) : '?']))}
    ${shown ? note(`SSE hiện tại = ${num(r.sse, 4)} · ∂SSE/∂a = ${num(r.grad[0])}, ∂SSE/∂b = ${num(r.grad[1])}.${r.best.b === null ? ' Mọi x bằng nhau: không có nghiệm duy nhất.' : ` Tối ưu (đường xanh): b = ${num(r.best.b)}, a = ${num(r.best.a)}, SSE = ${num(r.minSse, 4)}.`}`) : ''}`,
  fields: [
    { key: 'sse', label: 'SSE của đường đang đặt = ?', answer: (r) => r.sse },
    { key: 'b', label: 'Hệ số góc OLS tối ưu (gõ “không xác định” nếu không có)', answer: (r) => r.best.b },
    { key: 'a', label: 'Hệ số chặn OLS tối ưu', answer: (r) => r.best.a }
  ],
  explain: (r) => (r.best.b === null ? 'Sxx = 0 nên không xác định được đường duy nhất.' : `b = Sxy/Sxx = ${num(r.best.b)}, a = ȳ − b·x̄ = ${num(r.best.a)}. Tại nghiệm, cả hai đạo hàm riêng bằng 0.`),
  observe: 'Kéo tới gần đường tối ưu: hai đạo hàm riêng tiến về đâu? Vì sao bình phương chứ không cộng phần dư?'
};

const diagnostics = {
  id: 'ch08-diagnostics',
  title: 'R² cao đã đủ tin mô hình chưa?',
  intro: 'Đường OLS và đồ thị phần dư cạnh nhau. Đổi bộ dữ liệu để thấy hình dạng còn sót.',
  controls: [setControl(['four', 'curve', 'outlier'])],
  model: ({ set }) => {
    const { points } = SETS[set]; const fit = fitLine(points);
    const residuals = points.map(([x, y]) => [x, y - fit.a - fit.b * x]);
    const sse = sum(residuals.map(([, e]) => e * e)); const sst = sum(points.map(([, y]) => (y - fit.my) ** 2));
    return { points, fit, residuals, sse, sst, r2: sst > 0 ? 1 - sse / sst : null, s2: points.length > 2 ? sse / (points.length - 2) : null };
  },
  view: (r, p, shown) => `${plot({ x: [0, 6], y: bounds(r.points.map(([, y]) => y), 2), points: dots(r.points), curves: [{ f: (v) => r.fit.a + r.fit.b * v }], label: 'Dữ liệu và đường OLS' })}
    ${plot({ x: [0, 6], y: bounds(r.residuals.map(([, e]) => e), 1), points: dots(r.residuals, 'c'), segments: [{ x1: 0, y1: 0, x2: 6, y2: 0 }], ylabel: 'phần dư', label: 'Phần dư theo x' })}
    ${shown ? table(['SSE', 'SST', 'R²', 's² = SSE/(n−2)'], [[num(r.sse, 4), num(r.sst, 4), num(r.r2, 4), num(r.s2, 4)]]) : ''}`,
  fields: [
    { key: 'sse', label: 'SSE = ?', answer: (r) => r.sse },
    { key: 'r2', label: 'R² = 1 − SSE/SST = ?', answer: (r) => r.r2 },
    { key: 's2', label: 's² = ?', answer: (r) => r.s2 }
  ],
  explain: (r) => `R² = ${num(r.r2, 4)}, s² = ${num(r.s2, 4)}. R² đo trên dữ liệu đã khớp, không phải độ chính xác trên dữ liệu mới.`,
  observe: 'Mẫu phần dư nào cho thấy đường thẳng chưa đủ, dù R² trông ổn?'
};

const transform = {
  id: 'ch08-transform',
  title: 'Tăng theo cấp số nhân: nhìn trên thang log',
  intro: 'Dữ liệu y = 2·e^(0,5x). Đổi thang trục để thấy đường cong thành đường thẳng. Thử cho một y bằng 0.',
  controls: [select('scale', 'Thang trục tung', [['raw', 'y gốc'], ['log', 'ln y']]), range('x0', 'Dự đoán tại x₀', 0, 8, 1, 4), select('zero', 'Dữ liệu', [['ok', 'Mọi y dương'], ['bad', 'Có một y = 0']])],
  model: ({ scale, x0, zero }) => {
    const points = [0, 1, 2, 3, 4, 5].map((x) => [x, zero === 'bad' && x === 0 ? 0 : 2 * Math.exp(0.5 * x)]);
    guard(points.every(([, y]) => y > 0), 'Có y ≤ 0: không lấy được ln y. Không được lặng lẽ bỏ điểm đó.');
    const fit = fitLine(points.map(([x, y]) => [x, Math.log(y)]));
    const lnY = fit.a + fit.b * x0;
    return { points, scale, fit, x0, lnY, y: Math.exp(lnY) };
  },
  view: (r, p, shown) => {
    const log = r.scale === 'log';
    const pts = r.points.map(([x, y]) => [x, log ? Math.log(y) : y]);
    return `${plot({ x: [0, 8], y: log ? [0, 5] : [0, 115], points: dots(pts), segments: [{ x1: r.x0, y1: 0, x2: r.x0, y2: log ? 5 : 115, cls: 'c' }], curves: [{ f: (v) => (log ? r.fit.a + r.fit.b * v : Math.exp(r.fit.a + r.fit.b * v)) }], ylabel: log ? 'ln y' : 'y', label: log ? 'Dữ liệu trên thang log' : 'Dữ liệu trên thang gốc' })}
      ${note(shown ? `ln ŷ = ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)}x.` : 'Khớp đường thẳng cho (x, ln y), rồi đổi ngược.')}`;
  },
  fields: [{ key: 'ln', label: 'ln ŷ(x₀) = ?', answer: (r) => r.lnY, tolerance: { abs: 0.01, rel: 0.005 } }, { key: 'y', label: 'ŷ(x₀) = ?', answer: (r) => r.y, tolerance: { abs: 0.05, rel: 0.005 } }],
  explain: (r) => `ln ŷ = ${num(r.lnY, 4)} ⇒ ŷ = e^(ln ŷ) = ${num(r.y, 3)}. Với dữ liệu nhiễu, sai số nhỏ nhất trên thang log không phải nhỏ nhất trên thang gốc.`,
  observe: 'Vì sao phải kiểm y > 0 trước? Đường thẳng trên thang log nghĩa là gì trên thang gốc?'
};

const inference = {
  id: 'ch08-coefficient-inference',
  title: 'Độ dốc quan sát được là thật hay do nhiễu?',
  intro: 'SE(b) = s/√Sxx. x trải càng rộng, đường càng vững. Giả thiết đủ điều kiện suy luận hồi quy.',
  controls: [range('b', 'Hệ số góc b', -2, 3, 0.1, 1.6), range('s', 'Độ lệch chuẩn phần dư s', 0.1, 5, 0.1, 0.3), range('sxx', 'Sxx (độ trải của x)', 1, 50, 1, 5), range('n', 'n', 3, 40, 1, 4)],
  model: ({ b, s, sxx, n }) => {
    guard(n > 2 && sxx > 0 && s > 0, 'Cần n > 2, Sxx > 0 và s > 0.');
    const df = n - 2; const se = s / Math.sqrt(sxx); const t = b / se; const critical = studentTQuantile(0.975, df);
    return { df, se, t, critical, lower: b - critical * se, upper: b + critical * se, pValue: 2 * (1 - studentTCDF(Math.abs(t), df)) };
  },
  view: (r, p, shown) => `${plot({ x: [-3, 4], y: [0, 4], label: 'Khoảng tin cậy của độ dốc so với 0', xlabel: 'độ dốc', ylabel: '', segments: [{ x1: 0, y1: 0, x2: 0, y2: 4, cls: 'c' }, ...(shown ? [{ x1: r.lower, y1: 2, x2: r.upper, y2: 2, cls: 'a' }] : [])], points: [{ x: p.b, y: 2 }] })}
    ${note(`b = ${num(p.b)}, s = ${num(p.s)}, Sxx = ${num(p.sxx)}, n = ${p.n}.`)}
    ${note(shown ? `KTC 95%: [${num(r.lower, 4)}; ${num(r.upper, 4)}], p = ${num(r.pValue, 4)}.` : 'Đường cam là độ dốc bằng 0.')}`,
  fields: [{ key: 'se', label: 'SE(b) = ?', answer: (r) => r.se }, { key: 'df', label: 'Bậc tự do = ?', answer: (r) => r.df }, { key: 't', label: 't (H₀: β₁ = 0) = ?', answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } }],
  explain: (r) => `SE = ${num(r.se, 5)}, df = n − 2 = ${r.df}, t = ${num(r.t, 4)}; t₀,₀₂₅ = ${num(r.critical, 4)}. Bác bỏ β₁ = 0 không chứng minh x gây ra y.`,
  observe: 'Giữ b, thu hẹp Sxx: khoảng tin cậy đổi ra sao? Vì sao?'
};

const predictionIntervals = {
  id: 'ch08-intervals',
  title: 'Dự đoán trung bình hay một lần chạy đơn lẻ?',
  intro: 'Bộ (1,2), (2,4), (3,5), (4,7). Đổi x₀ và so hai dải 95%.',
  controls: [range('x0', 'x₀', -2, 8, 0.5, 2.5)],
  model: ({ x0 }) => {
    const { points } = SETS.four; const fit = fitLine(points); const n = points.length;
    const s = Math.sqrt(sseOf(points, fit.a, fit.b) / (n - 2)); const t = studentTQuantile(0.975, n - 2);
    const halfAt = (v, extra) => t * s * Math.sqrt(extra + 1 / n + (v - fit.mx) ** 2 / fit.sxx);
    const y = fit.a + fit.b * x0;
    return { points, fit, x0, y, ciHalf: halfAt(x0, 0), piHalf: halfAt(x0, 1), halfAt, extrapolation: x0 < 1 || x0 > 4 };
  },
  view: (r, p, shown) => {
    const line = (v) => r.fit.a + r.fit.b * v;
    return `${plot({ x: [-2, 8], y: [-8, 20], points: dots(r.points), curves: [{ f: line }, ...(shown ? [0, 1].flatMap((extra) => [-1, 1].map((sign) => ({ f: (v) => line(v) + sign * r.halfAt(v, extra), cls: extra ? 'c' : 'b' }))) : [])], segments: [{ x1: r.x0, y1: -8, x2: r.x0, y2: 20 }], label: 'Đường hồi quy, dải tin cậy (xanh) và dải dự đoán (cam)' })}
      ${r.extrapolation ? note('x₀ nằm ngoài miền dữ liệu [1; 4]: công thức vẫn ra số nhưng không có dữ liệu bảo chứng.') : ''}
      ${shown ? table(['ŷ₀', 'CI 95% cho trung bình', 'PI 95% cho một quan sát'], [[num(r.y), `[${num(r.y - r.ciHalf, 4)}; ${num(r.y + r.ciHalf, 4)}]`, `[${num(r.y - r.piHalf, 4)}; ${num(r.y + r.piHalf, 4)}]`]]) : ''}`;
  },
  fields: [
    { key: 'y', label: 'ŷ₀ = ?', answer: (r) => r.y },
    { key: 'wide', type: 'choice', label: 'Khoảng nào rộng hơn tại x₀ này?', options: [['ci', 'CI cho trung bình'], ['pi', 'PI cho một quan sát']], answer: () => 'pi' }
  ],
  explain: (r) => `Nửa độ rộng CI = ${num(r.ciHalf, 4)}, PI = ${num(r.piHalf, 4)}; PI có thêm số 1 trong căn cho nhiễu cá thể.`,
  observe: 'Kéo x₀ xa x̄: hai dải thay đổi thế nào? Khi nào phải gửi khách hàng PI?'
};

export const CH08_SPECS = [scatter, ols, diagnostics, transform, inference, predictionIntervals];
