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
  funnel: { label: 'Hình phễu (phương sai tăng theo x)', points: [[1, 2], [2, 5], [3, 2.5], [4, 9.5], [5, 1.5], [6, 14]] },
  constant: { label: 'x không đổi', points: [[2, 1], [2, 4], [2, 7]] }
};
const setControl = (keys) => select('set', 'Bộ dữ liệu', keys.map((k) => [k, SETS[k].label]));
const levelControl = () => select('level', 'Độ tin cậy', [['0.90', '90%'], ['0.95', '95%'], ['0.99', '99%']], '0.95');
const corrOf = (points, fit) => {
  const syy = sum(points.map(([, y]) => (y - fit.my) ** 2));
  const sse = sseOf(points, fit.a, fit.b);
  const r2 = syy > 0 ? Math.max(0, 1 - sse / syy) : 0;
  return (fit.b >= 0 ? 1 : -1) * Math.sqrt(r2);
};

const scatter = {
  id: 'ch08-scatter',
  title: 'Dự đoán được trong miền nào?',
  intro: 'x = số mẫu huấn luyện (nghìn), y = thời gian (phút). Kéo điểm cuối hoặc đổi dạng dữ liệu xem đường OLS, phần dư và tương quan đổi thế nào.',
  controls: [
    range('x0', 'Điểm cần dự đoán x₀', 0, 200, 5, 50),
    range('dy8', 'Kéo điểm cuối x = 80 (± phút)', -15, 20, 1, 0),
    select('view', 'Quan hệ dữ liệu', [['linear', 'Gần thẳng'], ['curve', 'Cong']])
  ],
  model: ({ x0, dy8 = 0, view }) => {
    const xs = [10, 20, 30, 40, 50, 60, 70, 80];
    const noise = [0.3, -0.4, 0.2, -0.1, 0.4, -0.3, 0.1, -0.2];
    const points = xs.map((x, i) => [x, (view === 'linear' ? 1.1 + 0.312 * x : 0.004 * x * x + 2) + noise[i] + (i === 7 ? dy8 : 0)]);
    const fit = fitLine(points);
    const rCorr = corrOf(points, fit);
    const sse = sseOf(points, fit.a, fit.b);
    return { points, fit, rCorr, sse, x0, dy8, prediction: fit.a + fit.b * x0, extrapolation: x0 < 10 || x0 > 80 };
  },
  view: (r, p, shown) => `${plot({ x: [0, 200], y: [0, 70], points: [...dots(r.points), ...(shown ? [{ x: r.x0, y: r.prediction, cls: 'c', r: 7 }] : [])], curves: [{ f: (v) => r.fit.a + r.fit.b * v, cls: 'b' }], segments: [...r.points.map(([x, y]) => ({ x1: x, y1: y, x2: x, y2: r.fit.a + r.fit.b * x, cls: 'a' })), { x1: r.x0, y1: 0, x2: r.x0, y2: 70, cls: 'c' }, { x1: 10, y1: 0, x2: 10, y2: 70 }, { x1: 80, y1: 0, x2: 80, y2: 70, label: 'hết dữ liệu' }], xlabel: 'nghìn mẫu (miền [10; 80])', ylabel: 'phút', label: 'Phân tán, đường OLS, phần dư và biên miền dữ liệu' })}
    ${shown ? note(`Đường OLS cập nhật: ŷ = ${num(r.fit.a, 3)} + ${num(r.fit.b, 3)}x · r = ${num(r.rCorr, 4)} · R² = ${num(r.rCorr ** 2, 4)} · điểm cuối (80; ${num(r.points[7][1], 2)}).`) : ''}`,
  fields: [
    { key: 'y', label: 'ŷ(x₀) = ?', share: false, answer: (r) => r.prediction },
    { key: 'ex', type: 'choice', label: 'Dự đoán này là', options: [['in', 'Nội suy (trong miền dữ liệu)'], ['out', 'Ngoại suy (ngoài miền dữ liệu)']], answer: (r) => (r.extrapolation ? 'out' : 'in') }
  ],
  explain: (r) => `ŷ = ${num(r.prediction)} phút${r.extrapolation ? '. Ngoài miền [10; 80] không có dữ liệu nào bảo chứng.' : '.'} Tương quan và đường hồi quy không chứng minh nhân quả.`,
  observe: 'Ở chế độ cong hoặc khi kéo điểm cuối x = 80, đường OLS, phần dư và r thay đổi thế nào?',
  lab: {
    same: ['x0', 'dy8', 'view'],
    good: (r, p) => p.x0 !== 0,
    say: (r, p, before, key) => ({
      did: before && key === 'x0' ? `x₀ ${num(before.p.x0)} → ${num(p.x0)}: ŷ(x₀) từ ${num(before.r.prediction, 2)} thành ${num(r.prediction, 2)}; đường OLS giữ nguyên.` : before ? `Đường OLS: b ${num(before.r.fit.b, 3)} → ${num(r.fit.b, 3)}, r ${num(before.r.rCorr, 3)} → ${num(r.rCorr, 3)}, ŷ(${num(p.x0)}) = ${num(r.prediction, 2)}.` : `Miền quan sát [10; 80]; OLS b = ${num(r.fit.b, 3)}, r = ${num(r.rCorr, 3)}, ŷ(${p.x0}) = ${num(r.prediction, 2)}.`,
      why: r.extrapolation ? 'x₀ nằm ngoài [10; 80] nên là ngoại suy không có dữ liệu bảo chứng.' : 'Nội suy trong miền [10; 80] nhưng vẫn cần xem dạng phân tán (thẳng hay cong).',
      mean: 'Quan hệ dạng cong hoặc điểm đòn bẩy x = 80 kéo đường OLS và r; tương quan không chứng minh nhân quả.'
    }),
    track: (r, p) => [['Hệ số góc b', num(r.fit.b, 3)], ['Tương quan r', num(r.rCorr, 4)], ['Dự đoán ŷ(x₀)', `${num(r.prediction, 2)} phút`], ['Vùng dự đoán', r.extrapolation ? 'Ngoại suy (nguy cơ)' : 'Nội suy [10; 80]']],
    task: (r, p) => `Với đường OLS ŷ = ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)}x (r = ${num(r.rCorr, 4)}), tính ŷ tại x₀ = ${num(p.x0)} và xác định nội suy hay ngoại suy.`,
    solve: (r, p) => [`Thay x₀ = ${num(p.x0)} vào đường OLS: ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)} × ${num(p.x0)} = ${num(r.prediction, 3)}.`, `So x₀ = ${num(p.x0)} với [10; 80] → ${r.extrapolation ? 'Ngoại suy' : 'Nội suy'}.`]
  }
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
    { key: 'sse', label: 'SSE của đường đang đặt = ?', share: false, answer: (r) => r.sse },
    { key: 'b', label: 'Hệ số góc OLS tối ưu (gõ “không xác định” nếu không có)', share: false, answer: (r) => r.best.b },
    { key: 'a', label: 'Hệ số chặn OLS tối ưu (gõ “không xác định” nếu không có)', share: false, answer: (r) => r.best.a }
  ],
  explain: (r) => (r.best.b === null ? 'Sxx = 0 nên không xác định được đường duy nhất.' : `b = Sxy/Sxx = ${num(r.best.b)}, a = ȳ − b·x̄ = ${num(r.best.a)}. Tại nghiệm, cả hai đạo hàm riêng bằng 0.`),
  observe: 'Kéo tới gần đường tối ưu: hai đạo hàm riêng tiến về đâu? Vì sao bình phương chứ không cộng phần dư?',
  lab: {
    same: ['set', 'a', 'b'],
    say: (r) => ({
      did: r.best.b === null ? 'Sxx = 0 nên mọi đường đi qua x = 2 đều suy biến, hệ số góc b vô định.' : `Đường thử cho SSE = ${num(r.sse, 3)}, Σe = ${num(sum(r.points.map(([x, y]) => y - r.a - r.b * x)), 3)}, gradient (${num(r.grad[0], 2)}; ${num(r.grad[1], 2)}).`,
      why: 'OLS tìm (a, b) cực tiểu hóa tổng diện tích ô vuông SSE chứ không chỉ làm Σeᵢ = 0.',
      mean: 'Có vô số đường qua (x̄, ȳ) có Σeᵢ = 0; chỉ đường OLS có hai đạo hàm riêng đều bằng 0.'
    }),
    track: (r) => [['SSE đang đặt', num(r.sse, 4)], ['Gradient (∂a, ∂b)', `${num(r.grad[0], 2)}; ${num(r.grad[1], 2)}`], ['b tối ưu', r.best.b === null ? 'kxđ (Sxx=0)' : num(r.best.b, 3)], ['SSE cực tiểu', r.minSse === null ? '—' : num(r.minSse, 4)]],
    task: (r, p) => `Với đường thử ŷ = ${num(p.a)} + ${num(p.b)}x trên bộ ${SETS[p.set].label}, tính SSE đang đặt và tìm (b, a) tối ưu (gõ “không xác định” nếu Sxx = 0).`,
    solve: (r) => [`Cộng các (yᵢ − ŷᵢ)² ở từng điểm: SSE = ${num(r.sse, 4)}.`, r.best.b === null ? 'Mọi xᵢ bằng nhau ⇒ Sxx = 0 ⇒ không xác định được (b, a) duy nhất.' : `Sxx = ${num(r.best.sxx, 3)}, b = ${num(r.best.b, 3)}, a = ȳ − b·x̄ = ${num(r.best.a, 3)}.`]
  }
};

const diagnostics = {
  id: 'ch08-diagnostics',
  title: 'R² cao đã đủ tin mô hình chưa?',
  intro: 'Đường OLS và đồ thị phần dư cạnh nhau. Đổi bộ dữ liệu (tốt, cong, ngoại lai, hình phễu) để nhận diện cấu trúc còn sót.',
  controls: [setControl(['four', 'curve', 'outlier', 'funnel'])],
  model: ({ set }) => {
    const { points } = SETS[set]; const fit = fitLine(points);
    const residuals = points.map(([x, y]) => [x, y - fit.a - fit.b * x]);
    const sse = sum(residuals.map(([, e]) => e * e)); const sst = sum(points.map(([, y]) => (y - fit.my) ** 2));
    return { points, fit, residuals, sse, sst, r2: sst > 0 ? 1 - sse / sst : null, s2: points.length > 2 ? sse / (points.length - 2) : null };
  },
  view: (r, p, shown) => `${plot({ x: [0, 7], y: bounds(r.points.map(([, y]) => y), 2), points: dots(r.points), curves: [{ f: (v) => r.fit.a + r.fit.b * v }], label: 'Dữ liệu và đường OLS' })}
    ${plot({ x: [0, 7], y: bounds(r.residuals.map(([, e]) => e), 1), points: dots(r.residuals, 'c'), segments: [{ x1: 0, y1: 0, x2: 7, y2: 0 }], ylabel: 'phần dư', label: 'Phần dư theo x' })}
    ${shown ? table(['SSE', 'SST', 'R²', 's² = SSE/(n−2)'], [[num(r.sse, 4), num(r.sst, 4), num(r.r2, 4), num(r.s2, 4)]]) : ''}`,
  fields: [
    { key: 'sse', label: 'SSE = ?', share: false, answer: (r) => r.sse },
    { key: 'r2', label: 'R² = 1 − SSE/SST = ?', share: false, answer: (r) => r.r2 },
    { key: 's2', label: 's² = ?', share: false, answer: (r) => r.s2 }
  ],
  explain: (r) => `R² = ${num(r.r2, 4)}, s² = ${num(r.s2, 4)}. R² đo trên dữ liệu đã khớp, không chứng minh giả định tuyến tính hay đồng phương sai.`,
  observe: 'Mẫu phần dư nào báo cong chữ U, ngoại lai, hay phương sai hình phễu?',
  lab: {
    same: ['set'],
    say: (r, p) => ({
      did: `Bộ ${SETS[p.set].label}: R² = ${num(r.r2, 4)}, SSE = ${num(r.sse, 4)}, s² = ${num(r.s2, 4)}.`,
      why: p.set === 'funnel' ? 'Phần dư loe rộng hình phễu khi x tăng: vi phạm đồng phương sai.' : p.set === 'curve' ? 'Phần dư cong hình chữ U dù vẫn khớp đường OLS.' : p.set === 'outlier' ? 'Một điểm ngoại lai lệch hẳn phần dư và kéo đường OLS.' : 'Phần dư tản đều hai phía trục 0, không lộ mẫu hình có cấu trúc.',
      mean: 'Luôn soi đồ thị phần dư trước khi tin R².'
    }),
    track: (r, p) => [['Bộ dữ liệu', SETS[p.set].label], ['R²', num(r.r2, 4)], ['SSE', num(r.sse, 4)], ['s² = SSE/(n−2)', num(r.s2, 4)]],
    task: (r, p) => `Từ bộ ${SETS[p.set].label} và đường OLS ŷ = ${num(r.fit.a, 3)} + ${num(r.fit.b, 3)}x (ȳ = ${num(r.fit.my, 3)}), tính SSE, R² và s².`,
    solve: (r) => [`SSE = Σ(y − ŷ)² = ${num(r.sse, 4)}; SST = Σ(y − ȳ)² = ${num(r.sst, 4)}.`, `R² = 1 − SSE/SST = ${num(r.r2, 4)}; s² = SSE/(n − 2) = ${num(r.s2, 4)}.`]
  }
};

const transform = {
  id: 'ch08-transform',
  title: 'Tăng theo cấp số nhân: nhìn trên thang log',
  intro: 'Dữ liệu y = 2·e^(0,5x) (đơn vị: giây). Đổi thang trục tung để thấy đường cong thành đường thẳng. Thử cho một y = 0 để xem miền log từ chối thế nào.',
  controls: [select('scale', 'Thang trục tung', [['raw', 'y gốc (giây)'], ['log', 'ln y (ln giây)']]), range('x0', 'Dự đoán tại x₀', 0, 8, 1, 4), select('zero', 'Dữ liệu', [['ok', 'Mọi y dương (> 0)'], ['bad', 'Có một y = 0']])],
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
    return `${plot({ x: [0, 8], y: log ? [0, 5] : [0, 115], points: dots(pts), segments: [{ x1: r.x0, y1: 0, x2: r.x0, y2: log ? 5 : 115, cls: 'c' }], curves: [{ f: (v) => (log ? r.fit.a + r.fit.b * v : Math.exp(r.fit.a + r.fit.b * v)) }], xlabel: 'x', ylabel: log ? 'ln y (ln giây)' : 'y (giây)', label: log ? 'Dữ liệu trên thang log (đơn vị ln giây)' : 'Dữ liệu trên thang gốc (đơn vị giây)' })}
      ${note(shown ? `ln ŷ = ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)}x ⇒ ŷ(${r.x0}) = ${num(r.y, 3)} giây.` : 'Khớp đường thẳng cho (x, ln y), rồi đổi ngược về đơn vị gốc bằng hàm mũ.')}`;
  },
  fields: [{ key: 'ln', label: 'ln ŷ(x₀) = ?', share: false, answer: (r) => r.lnY, tolerance: { abs: 0.01, rel: 0.005 } }, { key: 'y', label: 'ŷ(x₀) = ? (giây)', share: false, answer: (r) => r.y, tolerance: { abs: 0.05, rel: 0.005 } }],
  explain: (r) => `ln ŷ = ${num(r.lnY, 4)} ⇒ ŷ = e^(ln ŷ) = ${num(r.y, 3)} giây. Khi có nhiễu trên ln y, e^(E[ln y]) ước lượng trung vị chứ không phải trung bình không chệch của y.`,
  observe: 'Vì sao phải kiểm y > 0 trước khi lấy log? Đọc nhầm ln ŷ thành ŷ sẽ lệch cỡ nào?',
  lab: {
    same: ['x0'],
    good: (r, p) => p.zero === 'ok',
    say: (r, p) => ({
      did: `Thang ${p.scale === 'log' ? 'ln y' : 'y gốc'}: ln ŷ(${p.x0}) = ${num(r.lnY, 4)} ⇒ ŷ(${p.x0}) = ${num(r.y, 3)} giây.`,
      why: p.scale === 'log' ? 'Lấy ln y biến tăng trưởng mũ thành đường thẳng với phần dư đồng đều hơn.' : 'Trên thang gốc, y tăng theo cấp số nhân và dốc mạnh khi x lớn.',
      mean: 'Phải kiểm y > 0 trước khi lấy log, phân biệt đơn vị thang log với gốc và tránh ngoại suy hàm mũ bất tận.'
    }),
    track: (r, p) => [['Thang trục', p.scale === 'log' ? 'ln y (ln giây)' : 'y (giây)'], ['Phương trình log', `ln ŷ = ${num(r.fit.a, 3)} + ${num(r.fit.b, 3)}x`], ['ln ŷ(x₀)', num(r.lnY, 4)], ['ŷ(x₀) đổi ngược', `${num(r.y, 3)} giây`]],
    task: (r, p) => `Biết ln ŷ = ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)}x, hãy tính ln ŷ(${p.x0}) rồi đổi ngược về ŷ(${p.x0}) theo đơn vị giây.`,
    solve: (r, p) => [`ln ŷ(${p.x0}) = ${num(r.fit.a, 4)} + ${num(r.fit.b, 4)}×${p.x0} = ${num(r.lnY, 4)}.`, `ŷ(${p.x0}) = e^(${num(r.lnY, 4)}) = ${num(r.y, 3)} giây.`]
  }
};

const inference = {
  id: 'ch08-coefficient-inference',
  title: 'Độ dốc quan sát được là thật hay do nhiễu?',
  intro: 'SE(b) = s/√Sxx. Đổi độ tin cậy xem khoảng tin cậy đổi, còn SE(b), t và p-value giữ nguyên!',
  controls: [range('b', 'Hệ số góc b', -2, 3, 0.1, 1.6), range('s', 'Độ lệch chuẩn phần dư s', 0.1, 5, 0.1, 0.3), range('sxx', 'Sxx (độ trải của x)', 1, 50, 1, 5), range('n', 'n', 3, 40, 1, 4), levelControl()],
  model: ({ b, s, sxx, n, level = '0.95' }) => {
    guard(n > 2 && sxx > 0 && s > 0, 'Cần n > 2, Sxx > 0 và s > 0.');
    const df = n - 2; const se = s / Math.sqrt(sxx); const t = b / se;
    const critical = studentTQuantile((1 + Number(level)) / 2, df);
    return { df, se, t, critical, level, lower: b - critical * se, upper: b + critical * se, pValue: 2 * (1 - studentTCDF(Math.abs(t), df)) };
  },
  view: (r, p, shown) => `${plot({ x: [-3, 4], y: [0, 4], label: 'Khoảng tin cậy của độ dốc so với 0', xlabel: 'độ dốc', ylabel: '', segments: [{ x1: 0, y1: 0, x2: 0, y2: 4, cls: 'c' }, ...(shown ? [{ x1: r.lower, y1: 2, x2: r.upper, y2: 2, cls: 'a' }] : [])], points: [{ x: p.b, y: 2 }] })}
    ${note(`b = ${num(p.b)}, s = ${num(p.s)}, Sxx = ${num(p.sxx)}, n = ${p.n}, độ tin cậy ${Math.round(Number(r.level) * 100)}%.`)}
    ${note(shown ? `KTC ${Math.round(Number(r.level) * 100)}%: [${num(r.lower, 4)}; ${num(r.upper, 4)}], t* = ${num(r.critical, 4)}, p = ${num(r.pValue, 4)}.` : 'Đường cam là độ dốc bằng 0.')}`,
  fields: [{ key: 'se', label: 'SE(b) = ?', share: false, answer: (r) => r.se }, { key: 'df', label: 'Bậc tự do df = ?', share: false, answer: (r) => r.df }, { key: 't', label: 't (H₀: β₁ = 0) = ?', share: false, answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } }],
  explain: (r) => `SE = ${num(r.se, 5)}, df = n − 2 = ${r.df}, t = ${num(r.t, 4)}; t* = ${num(r.critical, 4)}. Bác bỏ β₁ = 0 không chứng minh x gây ra y.`,
  observe: 'Đổi độ tin cậy: SE(b), t và p-value có đổi không? Vì sao?',
  lab: {
    same: ['b', 's', 'sxx', 'n', 'level'],
    good: (r, p) => Math.abs(p.b) > 0.1,
    say: (r) => ({
      did: `Mức ${Math.round(Number(r.level) * 100)}%: SE(b) = ${num(r.se, 4)}, t = ${num(r.t, 3)}, p = ${num(r.pValue, 4)}, KTC [${num(r.lower, 3)}; ${num(r.upper, 3)}].`,
      why: 'Đổi mức tin cậy chỉ đổi hệ số tới hạn t* và bề rộng khoảng tin cậy; SE(b), t, df và p-value hoàn toàn bất biến.',
      mean: 'Bậc tự do hồi quy đơn là n − 2; kiểm định khác 0 không chứng minh nhân quả.'
    }),
    track: (r) => [['df = n − 2', r.df], ['SE(b)', num(r.se, 4)], ['t và p-value', `${num(r.t, 3)} · p=${num(r.pValue, 4)}`], [`KTC ${Math.round(Number(r.level) * 100)}%`, `[${num(r.lower, 3)}; ${num(r.upper, 3)}]`]],
    task: (r, p) => `Với b = ${num(p.b)}, s = ${num(p.s)}, Sxx = ${num(p.sxx)}, n = ${p.n}, hãy tính SE(b), bậc tự do df và thống kê t kiểm định H₀: β₁ = 0.`,
    solve: (r, p) => [`SE(b) = ${num(p.s)}/√${num(p.sxx)} = ${num(r.se, 4)}.`, `df = ${p.n} − 2 = ${r.df}; t = ${num(p.b)}/${num(r.se, 4)} = ${num(r.t, 4)}.`]
  }
};

const predictionIntervals = {
  id: 'ch08-intervals',
  title: 'Dự đoán trung bình hay một lần chạy đơn lẻ?',
  intro: 'Bộ (1,2), (2,4), (3,5), (4,7). Kéo x₀ ra xa x̄ = 2,5, đổi độ tin cậy hoặc đối tượng cần dự đoán.',
  controls: [
    range('x0', 'x₀', -2, 8, 0.5, 2.5),
    levelControl(),
    select('target', 'Mục tiêu dự đoán', [['both', 'Cả CI & PI'], ['mean', 'CI cho trung bình E(Y|x₀)'], ['one', 'PI cho một quan sát Y₀']], 'both')
  ],
  model: ({ x0, level = '0.95', target = 'both' }) => {
    const { points } = SETS.four; const fit = fitLine(points); const n = points.length;
    const s = Math.sqrt(sseOf(points, fit.a, fit.b) / (n - 2));
    const t = studentTQuantile((1 + Number(level)) / 2, n - 2);
    const halfAt = (v, extra) => t * s * Math.sqrt(extra + 1 / n + (v - fit.mx) ** 2 / fit.sxx);
    const y = fit.a + fit.b * x0;
    return { points, fit, x0, y, s, level, target, ciHalf: halfAt(x0, 0), piHalf: halfAt(x0, 1), halfAt, extrapolation: x0 < 1 || x0 > 4 };
  },
  view: (r, p, shown) => {
    const line = (v) => r.fit.a + r.fit.b * v;
    const showCi = r.target === 'both' || r.target === 'mean';
    const showPi = r.target === 'both' || r.target === 'one';
    const extras = [...(showCi ? [0] : []), ...(showPi ? [1] : [])];
    return `${plot({ x: [-2, 8], y: [-8, 20], points: dots(r.points), curves: [{ f: line }, ...(shown ? extras.flatMap((extra) => [-1, 1].map((sign) => ({ f: (v) => line(v) + sign * r.halfAt(v, extra), cls: extra ? 'c' : 'b' }))) : [])], segments: [{ x1: r.x0, y1: -8, x2: r.x0, y2: 20 }], label: 'Đường hồi quy, dải tin cậy (xanh) và dải dự đoán (cam)' })}
      ${r.extrapolation ? note('x₀ nằm ngoài miền dữ liệu [1; 4]: công thức vẫn ra số nhưng không có dữ liệu bảo chứng.') : ''}
      ${shown ? table(['ŷ₀', `CI ${Math.round(Number(r.level) * 100)}% (trung bình)`, `PI ${Math.round(Number(r.level) * 100)}% (cá thể)`], [[num(r.y), `[${num(r.y - r.ciHalf, 4)}; ${num(r.y + r.ciHalf, 4)}]`, `[${num(r.y - r.piHalf, 4)}; ${num(r.y + r.piHalf, 4)}]`]]) : ''}`;
  },
  fields: [
    { key: 'y', label: 'ŷ₀ = ?', share: false, answer: (r) => r.y },
    { key: 'wide', type: 'choice', label: 'Tại cùng (x₀, độ tin cậy), khoảng nào rộng hơn?', options: [['ci', 'CI cho trung bình E(Y|x₀)'], ['pi', 'PI cho một quan sát Y₀']], answer: () => 'pi' }
  ],
  explain: (r) => `Nửa độ rộng CI = ${num(r.ciHalf, 4)}, PI = ${num(r.piHalf, 4)}; PI luôn rộng hơn vì thêm 1 + h (nhiễu cá thể s = ${num(r.s, 4)} > 0).`,
  observe: 'Kéo x₀ xa x̄ = 2,5: hai dải loe rộng thế nào? Khi nào phải báo PI cho khách hàng?',
  lab: {
    same: ['x0', 'level', 'target'],
    say: (r) => ({
      did: `Tại x₀ = ${num(r.x0)} (mức ${Math.round(Number(r.level) * 100)}%): nửa rộng PI = ${num(r.piHalf, 3)} > CI = ${num(r.ciHalf, 3)}.`,
      why: 'Khoảng dự đoán PI mang hệ số √(1 + h) cho nhiễu cá thể s > 0, còn CI chỉ mang √h.',
      mean: 'Càng xa x̄ = 2,5 cả hai dải càng loe; báo một quan sát mới dùng PI, báo trung bình tổng thể dùng CI.'
    }),
    track: (r) => [['ŷ₀', num(r.y, 3)], ['CI nửa rộng (√h)', num(r.ciHalf, 4)], ['PI nửa rộng (√(1+h))', num(r.piHalf, 4)], ['Miền [1; 4]', r.extrapolation ? 'Ngoại suy' : 'Nội suy']],
    task: (r, p) => `Tại x₀ = ${num(p.x0)} với đường ŷ = ${num(r.fit.a, 3)} + ${num(r.fit.b, 3)}x, tính giá trị dự đoán điểm ŷ₀ và chọn khoảng rộng hơn giữa CI và PI.`,
    solve: (r, p) => [`ŷ₀ = ${num(r.fit.a, 3)} + ${num(r.fit.b, 3)}×${p.x0} = ${num(r.y, 3)}.`, `Vì s = ${num(r.s, 3)} > 0 nên √(1 + h) > √h ⇒ PI luôn rộng hơn CI.`]
  }
};

export const CH08_SPECS = [scatter, ols, diagnostics, transform, inference, predictionIntervals];
