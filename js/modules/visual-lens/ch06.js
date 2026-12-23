/** Visual Lens — Chương 6 (5 bài). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, note, table, plot } from './svg.js';
import { normalQuantile, studentTQuantile } from '../distribution.js';
import { computeProportionCI } from '../lens-math.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const meanOf = (v) => sum(v) / v.length;
const gaussian = (rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
const LEVELS = select('level', 'Độ tin cậy', [['0.95', '95%'], ['0.90', '90%'], ['0.99', '99%']]);
/** Vẽ nhiều khoảng theo hàng; đường cam là giá trị tham chiếu. */
const intervals = (rows, ref, { x, label }) => plot({ x, y: [0, rows.length + 1], label, xlabel: 'giá trị', ylabel: 'khoảng',
  segments: [...rows.map((row, i) => ({ x1: row.lo, y1: i + 1, x2: row.hi, y2: i + 1, cls: row.cls })), { x1: ref, y1: 0, x2: ref, y2: rows.length + 1, cls: 'c' }],
  points: rows.map((row, i) => ({ x: row.mid, y: i + 1, cls: row.cls, r: 3 })) });

const pointEstimate = {
  id: 'ch06-point-estimate',
  title: 'Ước lượng lệch nhưng ổn định, hay đúng tâm nhưng dao động?',
  intro: 'Tâm thật μ = 0. Ước lượng T = x̄ + c (c là độ chệch cố ý). Mỗi chấm là một lần lấy mẫu.',
  controls: [range('bias', 'Độ chệch c', -3, 3, 0.5, 1), range('sigma', 'σ tổng thể', 1, 8, 1, 4), range('n', 'Cỡ mẫu n', 1, 100, 1, 16)],
  model: ({ bias, sigma, n }) => {
    const variance = (sigma * sigma) / n;
    return { variance, se: Math.sqrt(variance), bias, mse: variance + bias * bias, draws: simulateTrials(60, (rng) => bias + gaussian(rng) * Math.sqrt(variance), createSeededRng(5)) };
  },
  view: (r, p, shown) => `${plot({ x: [-8, 8], y: [0, 61], label: '60 ước lượng quanh tâm thật 0', xlabel: 'giá trị ước lượng', ylabel: 'lần', points: r.draws.map((x, i) => ({ x: Math.max(-8, Math.min(8, x)), y: i + 1, r: 3 })), segments: [{ x1: 0, y1: 0, x2: 0, y2: 61, cls: 'c' }] })}
    ${shown ? table(['Bias', 'Var(T)', 'MSE = Var + Bias²'], [[num(r.bias), num(r.variance, 4), num(r.mse, 4)]]) : note('Đường cam là giá trị thật.')}`,
  fields: [
    { key: 'var', label: 'Var(T) = ?', answer: (r) => r.variance },
    { key: 'mse', label: 'MSE(T) = ?', answer: (r) => r.mse }
  ],
  explain: (r) => `Var = σ²/n = ${num(r.variance, 4)}, MSE = Var + Bias² = ${num(r.mse, 4)}. Tăng n giảm phương sai nhưng không chạm vào bias.`,
  observe: 'Tăng n đến 100: đám chấm co quanh đâu? Có tới được tâm thật nếu c ≠ 0 không?'
};

const meanCi = {
  id: 'ch06-mean-ci',
  title: '95% là tính chất của quy trình, không của một khoảng',
  intro: 'Một khoảng từ dữ liệu của bạn, rồi 30 khoảng mô phỏng quanh tâm thật 0.',
  controls: [
    range('mean', 'x̄ (g)', 240, 260, 0.125, 248.625), range('s', 'Độ lệch chuẩn (g)', 0.5, 5, 0.001, 0.831), range('n', 'Cỡ mẫu n', 2, 60, 1, 16),
    select('known', 'Độ lệch chuẩn là', [['s', 's của mẫu (dùng t)'], ['sigma', 'σ đã biết (dùng z)']]), LEVELS
  ],
  model: ({ mean, s, n, known, level }) => {
    guard(n > 1 && s > 0, 'Cần n ≥ 2 và độ lệch chuẩn dương.');
    const q = 1 - (1 - Number(level)) / 2;
    const critical = known === 'sigma' ? normalQuantile(q) : studentTQuantile(q, n - 1);
    const margin = (critical * s) / Math.sqrt(n);
    const sims = simulateTrials(30, (rng) => {
      const sample = Array.from({ length: n }, () => gaussian(rng) * s);
      const m = meanOf(sample);
      const sd = known === 'sigma' ? s : Math.sqrt(sum(sample.map((v) => (v - m) ** 2)) / (n - 1));
      const e = (critical * sd) / Math.sqrt(n);
      return { mid: m, lo: m - e, hi: m + e, cls: m - e <= 0 && m + e >= 0 ? 'a' : 'e' };
    }, createSeededRng(3));
    return { critical, margin, lower: mean - margin, upper: mean + margin, sims, covered: sims.filter((v) => v.cls === 'a').length, df: n - 1 };
  },
  view: (r, p, shown) => {
    const reach = Math.max(...r.sims.map((v) => Math.max(Math.abs(v.lo), Math.abs(v.hi))));
    return `${note(`Dữ liệu của bạn: x̄ = ${num(p.mean)} g, độ lệch chuẩn ${num(p.s)} g, n = ${p.n}.`)}${intervals(r.sims, 0, { x: [-reach, reach], label: `30 khoảng mô phỏng, ${r.covered} khoảng chứa tâm thật` })}
      ${note(`${r.covered}/30 khoảng mô phỏng chứa tâm thật (khoảng trượt tô đỏ).${shown ? ` Khoảng của bạn: [${num(r.lower)}; ${num(r.upper)}].` : ''}`)}`;
  },
  fields: [
    { key: 'crit', label: 'Giá trị tới hạn (z hoặc t) = ?', answer: (r) => r.critical, tolerance: { abs: 0.006, rel: 0 } },
    { key: 'margin', label: 'Sai số biên = ?', answer: (r) => r.margin, tolerance: { abs: 0.003, rel: 0.005 } }
  ],
  explain: (r, p) => `${p.known === 'sigma' ? 'z' : `t với df = ${r.df}`} = ${num(r.critical)}, biên = ${num(r.margin, 4)}. Khoảng đã tính không “có 95% xác suất chứa μ”.`,
  observe: 'Đổi 95% thành 99%, và tăng n: độ rộng và số khoảng trượt đổi thế nào?'
};

const wilson = (x, n, z) => {
  const p = x / n; const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
};
const proportionCi = {
  id: 'ch06-proportion-ci',
  title: '17/20 đúng có nghĩa độ chính xác chắc chắn 85%?',
  intro: 'So hai khoảng: Wald (xấp xỉ đơn giản) và Wilson. Kéo tới x = n hoặc x = 0.',
  controls: [range('n', 'Số ảnh thử n', 5, 200, 1, 20), range('x', 'Số dự đoán đúng x', 0, 200, 1, 17), LEVELS],
  model: ({ n, x, level }) => {
    guard(x <= n, 'x không được lớn hơn n.');
    const ci = computeProportionCI({ x, n, confidence: Number(level) });
    return { ...ci, wilson: wilson(x, n, ci.zCrit) };
  },
  view: (r, p, shown) => `${intervals([{ lo: r.lower, hi: r.upper, mid: r.pHat, cls: 'd' }, { lo: r.wilson[0], hi: r.wilson[1], mid: r.pHat, cls: 'a' }], r.pHat, { x: [Math.min(0, r.lower), Math.max(1, r.upper)], label: 'Hàng 1: Wald. Hàng 2: Wilson' })}
    ${table(['Phương pháp', 'Cận dưới', 'Cận trên'], [['Wald (xấp xỉ)', shown ? num(r.lower, 4) : '?', shown ? num(r.upper, 4) : '?'], ['Wilson', shown ? num(r.wilson[0], 4) : '?', shown ? num(r.wilson[1], 4) : '?']])}
    ${r.adequateNormalApprox ? '' : note('x hoặc n − x nhỏ hơn 5: không đủ điều kiện dùng Wald.')}`,
  fields: [
    { key: 'p', label: 'p̂ = ?', answer: (r) => r.pHat },
    { key: 'm', label: 'Sai số biên Wald = ?', answer: (r) => r.margin },
    { key: 'ok', type: 'choice', label: 'Nên báo cáo khoảng nào?', options: [['wald', 'Wald dùng được (đủ điều kiện)'], ['wilson', 'Phải dùng Wilson hoặc khoảng chính xác']], answer: (r) => (r.adequateNormalApprox ? 'wald' : 'wilson') }
  ],
  explain: (r) => `p̂ = ${num(r.pHat, 4)}, Wald ± ${num(r.margin, 4)}; Wilson [${num(r.wilson[0], 4)}; ${num(r.wilson[1], 4)}].`,
  observe: 'Khi x = n, khoảng Wald có độ rộng bao nhiêu? Vì sao điều đó không đáng tin?'
};

const differenceCi = {
  id: 'ch06-difference-ci',
  title: 'Mô hình mới nhanh hơn bao nhiêu?',
  intro: 'Hai nhóm yêu cầu độc lập (ms). Khoảng Welch 95% cho hiệu μ₂ − μ₁; đường cam là 0.',
  controls: [range('diff', 'x̄₂ − x̄₁ (ms)', -20, 20, 1, -6), range('s1', 's₁', 1, 30, 1, 10), range('s2', 's₂', 1, 30, 1, 14), range('n1', 'n₁', 5, 100, 5, 25), range('n2', 'n₂', 5, 100, 5, 30)],
  model: ({ diff, s1, s2, n1, n2 }) => {
    const v1 = (s1 * s1) / n1; const v2 = (s2 * s2) / n2; const se = Math.sqrt(v1 + v2);
    const df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1));
    const critical = studentTQuantile(0.975, df);
    return { diff, se, df, critical, lower: diff - critical * se, upper: diff + critical * se };
  },
  view: (r, p, shown) => `${intervals(shown ? [{ lo: r.lower, hi: r.upper, mid: r.diff, cls: 'a' }] : [{ lo: r.diff, hi: r.diff, mid: r.diff, cls: 'a' }], 0, { x: [-40, 40], label: 'Khoảng tin cậy cho hiệu, so với 0' })}
    ${note(`Nhóm 1: s = ${p.s1}, n = ${p.n1}. Nhóm 2: s = ${p.s2}, n = ${p.n2}. Hiệu trung bình ${num(p.diff)} ms.`)}
    ${note(shown ? `df Welch ≈ ${num(r.df, 1)}, t = ${num(r.critical)}: [${num(r.lower, 2)}; ${num(r.upper, 2)}].` : 'Tính hiệu và sai số chuẩn trước.')}`,
  fields: [
    { key: 'se', label: 'SE của hiệu = ?', answer: (r) => r.se },
    { key: 'zero', type: 'choice', label: 'Khoảng 95% có chứa 0 không?', options: [['yes', 'Có chứa 0'], ['no', 'Không chứa 0']], answer: (r) => (r.lower <= 0 && r.upper >= 0 ? 'yes' : 'no') }
  ],
  explain: (r) => `SE = √(s₁²/n₁ + s₂²/n₂) = ${num(r.se, 4)}; khoảng [${num(r.lower, 2)}; ${num(r.upper, 2)}]. Chứa 0 không chứng minh hai nhóm bằng nhau.`,
  observe: 'Tăng cỡ mẫu: khoảng đổi thế nào? Hiệu nhỏ nhưng khoảng không chứa 0 đã đủ đáng triển khai chưa?'
};

const sampleSize = {
  id: 'ch06-sample-size',
  title: 'Cần bao nhiêu kết quả để đủ chính xác?',
  intro: 'Đổi sai số biên mong muốn E và xem cỡ mẫu tối thiểu.',
  controls: [
    select('kind', 'Ước lượng', [['mean', 'Trung bình (biết σ dự kiến)'], ['prop', 'Tỷ lệ']]),
    range('sigma', 'σ dự kiến (trung bình)', 1, 50, 1, 10), range('E', 'Sai số biên E (trung bình)', 0.5, 10, 0.5, 2),
    range('p', 'p dự kiến (tỷ lệ)', 0.05, 0.95, 0.05, 0.5), range('Ep', 'Sai số biên (tỷ lệ)', 0.01, 0.1, 0.01, 0.04), LEVELS
  ],
  model: ({ kind, sigma, E, p, Ep, level }) => {
    const z = normalQuantile(1 - (1 - Number(level)) / 2);
    const exact = (margin) => (kind === 'mean' ? (z * sigma / margin) ** 2 : (z * z * p * (1 - p)) / margin ** 2);
    const margin = kind === 'mean' ? E : Ep;
    return { z, margin, exact: exact(margin), n: Math.ceil(exact(margin) - 1e-9), half: Math.ceil(exact(margin / 2) - 1e-9), curve: exact };
  },
  view: (r, { kind }, shown) => {
    const x = kind === 'mean' ? [0.5, 10] : [0.01, 0.1];
    return `${plot({ x, y: [0, r.curve(x[0])], curves: [{ f: r.curve }], segments: [{ x1: r.margin, y1: 0, x2: r.margin, y2: r.curve(x[0]) }], points: shown ? [{ x: r.margin, y: r.n, cls: 'c' }] : [], xlabel: 'sai số biên E', ylabel: 'n cần', label: 'Cỡ mẫu theo sai số biên' })}
      ${note(shown ? `n chưa làm tròn = ${num(r.exact, 2)} → n = ${r.n}. Muốn E giảm một nửa cần ${r.half}.` : 'Tính n rồi làm tròn LÊN.')}`;
  },
  fields: [{ key: 'n', label: 'Cỡ mẫu tối thiểu n = ?', answer: (r) => r.n }],
  explain: (r) => `z = ${num(r.z)}; n = ⌈${num(r.exact, 3)}⌉ = ${r.n}. E là nửa độ rộng khoảng.`,
  observe: 'Vì sao giảm sai số một nửa tốn khoảng gấp bốn lần dữ liệu?'
};

export const CH06_SPECS = [pointEstimate, meanCi, proportionCi, differenceCi, sampleSize];
