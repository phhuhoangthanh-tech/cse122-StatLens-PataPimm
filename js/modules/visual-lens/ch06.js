/** Visual Lens — Chương 6 (5 bài) · Đồng bộ hai chế độ (Khám phá / Tự kiểm tra). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, pct, note, table, plot } from './svg.js';
import { normalQuantile, studentTQuantile } from '../distribution.js';
import { computeProportionCI } from '../lens-math.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const meanOf = (v) => sum(v) / v.length;
const gaussian = (rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
const n3 = (v) => num(v, 3);
const n4 = (v) => num(v, 4);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const move = (from, to, d = 3) => (same(from, to) ? `giữ nguyên ${num(to, d)}` : `${num(from, d)} → ${num(to, d)}`);
const LEVELS = select('level', 'Độ tin cậy', [['0.95', '95%'], ['0.90', '90%'], ['0.99', '99%']]);

/** Vẽ nhiều khoảng theo hàng; đường cam là giá trị tham chiếu. */
const intervals = (rows, ref, { x, label }) => plot({
  x, y: [0, rows.length + 1], label, xlabel: 'giá trị', ylabel: 'khoảng',
  segments: [...rows.map((row, i) => ({ x1: row.lo, y1: i + 1, x2: row.hi, y2: i + 1, cls: row.cls })), { x1: ref, y1: 0, x2: ref, y2: rows.length + 1, cls: 'c' }],
  points: rows.map((row, i) => ({ x: row.mid, y: i + 1, cls: row.cls, r: 3 }))
});

const pointEstimate = {
  id: 'ch06-point-estimate',
  title: 'Ước lượng điểm quanh tham số cố định: đối chiếu tâm mô phỏng với θ thật',
  intro: 'Tham số thật θ = 0 cố định (vạch cam). Ước lượng T = X̄ + c (c là độ chệch). Mỗi chấm là một mẫu độc lập.',
  controls: [
    range('bias', 'Độ chệch c của ước lượng', -3, 3, 0.5, 1),
    range('sigma', 'σ tổng thể', 1, 8, 1, 4),
    range('n', 'Cỡ mẫu n', 1, 100, 1, 16)
  ],
  model: ({ bias, sigma, n }) => {
    const variance = (sigma * sigma) / n;
    const draws = simulateTrials(60, (rng) => bias + gaussian(rng) * Math.sqrt(variance), createSeededRng(5));
    return { variance, se: Math.sqrt(variance), bias, mse: variance + bias * bias, draws, simMean: meanOf(draws) };
  },
  view: (r, p, shown) => `${plot({
    x: [-8, 8], y: [0, 61], label: '60 lần ước lượng T quanh tham số cố định θ = 0', xlabel: 'giá trị ước lượng T', ylabel: 'mẫu #',
    points: r.draws.map((x, i) => ({ x: Math.max(-8, Math.min(8, x)), y: i + 1, r: 3, cls: 'a' })),
    segments: [{ x1: 0, y1: 0, x2: 0, y2: 61, cls: 'c' }, ...(shown ? [{ x1: r.simMean, y1: 0, x2: r.simMean, y2: 61, cls: 'a' }] : [])]
  })}
    ${shown ? table(['Tham số thật θ', 'Tâm mô phỏng (60 mẫu)', 'Bias = c', 'Var(T) = σ²/n', 'MSE = Var + Bias²'], [['0 (cố định)', n3(r.simMean), num(r.bias), n4(r.variance), n4(r.mse)]]) : note('Vạch cam là tham số thật θ = 0 (cố định). Hãy tính Var(T) và MSE(T) trước khi kiểm chứng.')}`,
  fields: [
    { key: 'var', share: false, label: 'Phương sai của ước lượng Var(T) = σ²/n = ?', placeholder: 'Nhập số', answer: (r) => r.variance,
      near: (r) => [[r.se, 'Đây là sai số chuẩn SE = σ/√n; đề đang hỏi phương sai Var(T) = σ²/n.'], [r.variance + r.bias * r.bias, 'Đây là MSE; hằng số chệch c không làm tăng phương sai Var(X̄ + c).']] },
    { key: 'mse', share: false, label: 'Sai số bình phương trung bình MSE(T) = ?', placeholder: 'Var(T) + Bias²', answer: (r) => r.mse,
      near: (r) => [[r.variance + Math.abs(r.bias), 'Phải cộng Bias² (bình phương độ chệch), không cộng |Bias|.'], [r.variance, 'Bạn quên cộng thêm thành phần Bias² vào MSE.']] }
  ],
  explain: (r) => `Var(T) = σ²/n = ${n4(r.variance)}, MSE = Var + Bias² = ${n4(r.mse)}; tâm 60 mẫu mô phỏng = ${n3(r.simMean)} (quanh E(T) = ${num(r.bias)}).`,
  observe: 'Đặt c = 0 (không chệch) rồi c = 2 (chệch) và kéo n lên 100: đám chấm co sát quanh đâu? Tăng n có xóa được độ chệch c không?',
  lab: {
    good: (r, { n }) => [4, 16, 25, 64, 100].includes(n),
    task: (r, p) => `Tham số thật θ = 0. Dùng ước lượng T = X̄ + (${num(p.bias)}) trên mẫu độc lập cỡ n = ${p.n} từ tổng thể có σ = ${p.sigma}.`,
    track: (r) => [['Tham số thật θ', '0 (cố định)'], ['Tâm 60 mẫu mô phỏng', n3(r.simMean)], ['Var(T) = σ²/n', n4(r.variance)], ['MSE = Var + c²', n4(r.mse)]],
    say: (r, p, before, key) => {
      const line = `c = ${num(p.bias)}, σ = ${p.sigma}, n = ${p.n} ⇒ Var(T) = ${n4(r.variance)}, MSE = ${n4(r.mse)}, tâm mô phỏng = ${n3(r.simMean)}.`;
      if (!before) return { did: line, why: 'Tham số θ = 0 đứng yên; mỗi mẫu cho một chấm T dao động quanh θ + c.', mean: '' };
      if (key === 'bias') return { did: `Đổi ước lượng (c = ${num(p.bias)}): tâm mô phỏng dịch ${move(before.r.simMean, r.simMean)}, Var giữ nguyên ${n4(r.variance)}, MSE ${move(before.r.mse, r.mse)}.`, why: 'Cộng hằng số c dịch toàn bộ đám ước lượng lệch khỏi θ = 0 nhưng không đổi độ tản Var(T).', mean: 'Ước lượng rất ổn định (Var nhỏ) mà bị chệch thì vẫn sai lệch hệ thống!' };
      return { did: `${line} (Var ${move(before.r.variance, r.variance, 4)}).`, why: 'Tăng n thu hẹp phương sai σ²/n quanh θ + c nhưng không kéo tâm về 0 nếu c ≠ 0.', mean: 'MSE = Var + Bias² tách rõ hai nguồn sai số: ngẫu nhiên và hệ thống.' };
    },
    solve: (r, p) => [
      `Phương sai ước lượng: Var(T) = Var(X̄ + c) = σ² / n = ${p.sigma}² / ${p.n} = ${n4(r.variance)}.`,
      `Bình phương độ chệch: Bias² = (${num(p.bias)})² = ${n4(p.bias * p.bias)}.`,
      `MSE(T) = Var(T) + Bias² = ${n4(r.variance)} + ${n4(p.bias * p.bias)} = ${n4(r.mse)}.`
    ]
  }
};

const meanCi = {
  id: 'ch06-mean-ci',
  title: 'KTC cho trung bình μ: phân biệt s với SE, đổi mức tin cậy và bao phủ tần suất',
  intro: 'Dựng khoảng tin cậy từ mẫu của bạn và quan sát 30 khoảng mô phỏng quanh tâm thật 0 (không ép đúng 95%).',
  controls: [
    range('mean', 'x̄ (g)', 240, 260, 0.125, 248.625),
    range('s', 'Độ lệch chuẩn (g)', 0.5, 6, 0.001, 0.831),
    range('n', 'Cỡ mẫu n', 2, 64, 1, 16),
    select('known', 'Độ lệch chuẩn là', [['s', 's của mẫu (chưa biết σ → dùng t)'], ['sigma', 'σ đã biết (dùng z)']]),
    LEVELS
  ],
  model: ({ mean, s, n, known, level }) => {
    guard(n > 1 && s > 0, 'Cần n ≥ 2 và độ lệch chuẩn dương.');
    const q = 1 - (1 - Number(level)) / 2;
    const critical = known === 'sigma' ? normalQuantile(q) : studentTQuantile(q, n - 1);
    const se = s / Math.sqrt(n);
    const margin = critical * se;
    const sims = simulateTrials(30, (rng) => {
      const sample = Array.from({ length: n }, () => gaussian(rng) * s);
      const m = meanOf(sample);
      const sd = known === 'sigma' ? s : Math.sqrt(sum(sample.map((v) => (v - m) ** 2)) / (n - 1));
      const e = (critical * sd) / Math.sqrt(n);
      return { mid: m, lo: m - e, hi: m + e, cls: m - e <= 0 && m + e >= 0 ? 'a' : 'e' };
    }, createSeededRng(3));
    return { se, critical, margin, lower: mean - margin, upper: mean + margin, width: 2 * margin, sims, covered: sims.filter((v) => v.cls === 'a').length, df: n - 1 };
  },
  view: (r, p, shown) => {
    const reach = Math.max(...r.sims.map((v) => Math.max(Math.abs(v.lo), Math.abs(v.hi))));
    return `${note(`Mẫu của bạn: x̄ = ${num(p.mean, 3)} g, ${p.known === 'sigma' ? 'σ' : 's'} = ${num(p.s, 3)} g, n = ${p.n}, độ tin cậy ${pct(Number(p.level), 0)}.`)}
      ${intervals(r.sims.map((v) => (shown ? v : { ...v, cls: 'a' })), 0, { x: [-reach, reach], label: shown ? `30 khoảng mô phỏng quanh μ = 0 (${r.covered}/30 khoảng chứa μ)` : '30 khoảng lấy mẫu lặp lại quanh tham số cố định μ = 0' })}
      ${note(shown ? `SE = ${n4(r.se)} g; hệ số tới hạn = ${n4(r.critical)}; KTC của bạn: [${n3(r.lower)}; ${n3(r.upper)}] g (rộng ${n3(r.width)} g). Trong 30 lần mô phỏng có ${r.covered}/30 khoảng phủ tâm thật.` : 'Phân biệt s của mẫu với SE = s/√n, chọn đúng phân vị t (df = n − 1) hoặc z rồi tính sai số biên.')}`;
  },
  fields: [
    { key: 'crit', share: false, label: 'Giá trị tới hạn (t* hoặc z*) = ?', placeholder: 'Ví dụ 2,131 hoặc 1,96', answer: (r) => r.critical, tolerance: { abs: 0.008, rel: 0 },
      near: (r, p) => [
        ...(p.known === 's' ? [[normalQuantile(1 - (1 - Number(p.level)) / 2), 'Bạn dùng z* của phân phối Chuẩn trong khi chưa biết σ (phải dùng Student t với df = n − 1).'], [studentTQuantile(1 - (1 - Number(p.level)) / 2, p.n), 'Bạn tra Student t với df = n thay vì df = n − 1.']] : []),
        [Number(p.level), 'Đây là mức tin cậy (như 0,95), không phải giá trị tới hạn t* hay z*.']
      ] },
    { key: 'margin', share: false, label: 'Sai số biên ME = (tới hạn) × SE = ?', placeholder: 'Nhập số (g)', answer: (r) => r.margin, tolerance: { abs: 0.005, rel: 0.006 },
      near: (r, p) => [[r.critical * p.s, 'Bạn nhân thẳng với độ lệch chuẩn s mà quên chia cho √n để ra SE!'], [r.se, 'Đây mới là SE = s/√n, bạn quên nhân với hệ số tới hạn.'], [2 * r.margin, 'Đây là toàn bộ độ rộng 2·ME; sai số biên chỉ là nửa độ rộng ME.']] }
  ],
  explain: (r, p) => `SE = ${n4(r.se)} g, ${p.known === 'sigma' ? 'z*' : `t*(df=${r.df})`} = ${n4(r.critical)}, ME = ${n4(r.margin)} g ⇒ [${n3(r.lower)}; ${n3(r.upper)}] g.`,
  observe: 'Thử s = 12, n = 64 → SE = 1,5. Giữ nguyên mẫu rồi tăng mức tin cậy 90% → 95% → 99%: độ rộng khoảng đổi ra sao?',
  lab: {
    good: (r, p) => [4, 9, 16, 25, 36, 64].includes(p.n) && p.s >= 1,
    task: (r, p) => `Mẫu cỡ n = ${p.n} có x̄ = ${num(p.mean, 3)} g, ${p.known === 'sigma' ? `σ đã biết = ${num(p.s, 2)}` : `s mẫu = ${num(p.s, 2)}`} g. Lập KTC ${pct(Number(p.level), 0)} cho μ.`,
    track: (r, p) => [['SE = s/√n', `${n4(r.se)} g`], [p.known === 'sigma' ? 'Hệ số z*' : `t* (df = ${r.df})`, n4(r.critical)], ['Sai số biên ME', `${n4(r.margin)} g`], ['Bao phủ 30 mẫu', `${r.covered}/30`]],
    say: (r, p, before, key) => {
      const line = `SE = ${n4(r.se)} g, ME = ${n4(r.margin)} g ⇒ KTC ${pct(Number(p.level), 0)}: [${n3(r.lower)}; ${n3(r.upper)}] g.`;
      if (!before) return { did: line, why: 'Mỗi đoạn ngang là một mẫu ngẫu nhiên; μ = 0 đứng cố định, khoảng nào trượt μ được đánh dấu.', mean: '' };
      if (key === 'level') return { did: `Đổi độ tin cậy sang ${pct(Number(p.level), 0)}: độ rộng khoảng ${move(before.r.width, r.width)} g (${before.r.covered}/30 → ${r.covered}/30 mẫu phủ μ).`, why: 'Tăng mức tin cậy làm hệ số tới hạn lớn hơn khi SE dương và mẫu giữ nguyên, nên khoảng bắt buộc rộng hơn.', mean: '95% là tỷ lệ bao phủ dài hạn của quy trình, không phải xác suất μ nhảy vào một khoảng đã tính.' };
      return { did: `${line} (ME ${move(before.r.margin, r.margin, 4)} g).`, why: p.known === 's' ? `Chưa biết σ nên dùng Student t bậc tự do df = ${r.df} có đuôi dày hơn Chuẩn Z.` : 'Biết σ tổng thể nên dùng phân vị Chuẩn Z.', mean: 'Đừng bao giờ nhầm độ lệch chuẩn s của từng gói với sai số chuẩn SE = s/√n của trung bình!' };
    },
    solve: (r, p) => [
      `Tính sai số chuẩn: SE = ${num(p.s, 3)} / √${p.n} = ${n4(r.se)} g.`,
      `Chọn hệ số tới hạn ${pct(Number(p.level), 0)}: ${p.known === 'sigma' ? `z* = ${n4(r.critical)}` : `t*(df = ${r.df}) = ${n4(r.critical)}`}.`,
      `Sai số biên ME = ${n4(r.critical)} × ${n4(r.se)} = ${n4(r.margin)} g ⇒ [${n3(r.lower)}; ${n3(r.upper)}] g.`
    ]
  }
};

const wilson = (x, n, z) => {
  const p = x / n; const d = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, centre - half), Math.min(1, centre + half)];
};
const proportionCi = {
  id: 'ch06-proportion-ci',
  title: 'KTC cho tỷ lệ p: kéo số thành công tới biên 0 hoặc n để so Wald và Wilson',
  intro: 'So sánh khoảng xấp xỉ đối xứng Wald với khoảng Wilson score, đặc biệt khi mẫu nhỏ hoặc x chạm biên 0, n.',
  controls: [
    range('n', 'Cỡ mẫu n', 5, 200, 1, 20),
    range('x', 'Số thành công x', 0, 200, 1, 17),
    LEVELS
  ],
  model: ({ n, x, level }) => {
    guard(x <= n, 'Số thành công x không được lớn hơn cỡ mẫu n.');
    const ci = computeProportionCI({ x, n, confidence: Number(level) });
    return { ...ci, rawUpper: ci.pHat + ci.margin, rawLower: ci.pHat - ci.margin, wilson: wilson(x, n, ci.zCrit) };
  },
  view: (r, p, shown) => `${shown
    ? intervals([
      { lo: r.rawLower, hi: r.rawUpper, mid: r.pHat, cls: 'd' },
      { lo: r.wilson[0], hi: r.wilson[1], mid: r.pHat, cls: 'a' }
    ], r.pHat, { x: [Math.min(0, r.rawLower - 0.02), Math.max(1, r.rawUpper + 0.02)], label: 'Hàng 1: Wald thô · Hàng 2: Wilson score' })
    : plot({ x: [0, 1], y: [0, 2], label: `Trục tỷ lệ [0; 1] (đã quan sát x = ${p.x} trên n = ${p.n})`, xlabel: 'tỷ lệ p', ylabel: '', segments: [{ x1: 0, y1: 1, x2: 1, y2: 1, cls: 'a' }], points: [] })}
    ${table(['Phương pháp', 'Cận dưới', 'Cận trên', 'Độ rộng'], [
      ['Wald', shown ? n4(r.rawLower) : '?', shown ? n4(r.rawUpper) : '?', shown ? n4(2 * r.margin) : '?'],
      ['Wilson', shown ? n4(r.wilson[0]) : '?', shown ? n4(r.wilson[1]) : '?', shown ? n4(r.wilson[1] - r.wilson[0]) : '?']
    ])}
    ${shown && !r.adequateNormalApprox ? note(`Cảnh báo biên: x = ${p.x}, n − x = ${p.n - p.x} (nhỏ hơn 5) nên xấp xỉ chuẩn Wald không đáng tin; phải báo cáo Wilson!`) : ''}`,
  fields: [
    { key: 'p', label: 'Tỷ lệ mẫu p̂ = x/n = ?', placeholder: 'Ví dụ 0,85', answer: (r) => r.pHat },
    { key: 'm', label: 'Sai số biên Wald z*·√(p̂(1−p̂)/n) = ?', placeholder: 'Ví dụ 0,1565', answer: (r) => r.margin,
      near: (r) => [[r.se, 'Đây mới là SE = √(p̂(1−p̂)/n), chưa nhân với z*.']] },
    { key: 'ok', type: 'choice', label: 'Phương pháp nào phù hợp để báo cáo?', options: [['wald', 'Wald dùng được (x ≥ 5 và n − x ≥ 5)'], ['wilson', 'Cảnh báo: phải dùng Wilson hoặc khoảng chính xác']], answer: (r) => (r.adequateNormalApprox ? 'wald' : 'wilson') }
  ],
  explain: (r) => `p̂ = ${n4(r.pHat)}, Wald ME = ${n4(r.margin)}; Wilson [${n4(r.wilson[0])}; ${n4(r.wilson[1])}].`,
  observe: 'Kéo x về 0 hoặc x = n: vì sao Wald sụp thành độ rộng 0 còn Wilson vẫn giữ khoảng bất định hợp lý?',
  lab: {
    adjust: (p, key) => (key === 'n' && p.x > p.n ? { ...p, x: p.n } : p),
    good: (r, { n, x }) => n >= 10 && n <= 100 && x <= n,
    task: (r, p) => `Quan sát x = ${p.x} thành công trong n = ${p.n} phép thử độc lập. Xét KTC ${pct(Number(p.level), 0)} cho p.`,
    track: (r, p) => [['p̂ = x/n', n4(r.pHat)], ['Điều kiện min(x, n−x)', String(Math.min(p.x, p.n - p.x))], ['Wald [L; U]', `[${n3(r.rawLower)}; ${n3(r.rawUpper)}]`], ['Wilson [L; U]', `[${n3(r.wilson[0])}; ${n3(r.wilson[1])}]`]],
    say: (r, p, before) => {
      const warn = r.adequateNormalApprox ? 'Đủ điều kiện x ≥ 5 và n − x ≥ 5.' : `CẢNH BÁO: min(x, n−x) = ${Math.min(p.x, p.n - p.x)} < 5, Wald bị lệch/vượt biên!`;
      const line = `x = ${p.x}/${p.n} (p̂ = ${n3(r.pHat)}): Wilson [${n3(r.wilson[0])}; ${n3(r.wilson[1])}] vs Wald [${n3(r.rawLower)}; ${n3(r.rawUpper)}].`;
      if (!before) return { did: line, why: warn, mean: '' };
      return { did: `${line} (ME Wald ${move(before.r.margin, r.margin, 4)}).`, why: warn, mean: p.x === 0 || p.x === p.n ? 'Tại biên 0 hoặc 1, p̂ = 0 không chứng minh p = 0 chắc chắn; Wilson phản ánh đúng độ bất định còn lại.' : 'Cắt thủ công cận Wald vượt 1 về 1 không sửa được sai số bao phủ của phương pháp.' };
    },
    solve: (r, p) => [
      `Tỷ lệ mẫu: p̂ = ${p.x}/${p.n} = ${n4(r.pHat)}; kiểm tra x = ${p.x} và n − x = ${p.n - p.x}.`,
      `SE Wald = √(p̂(1−p̂)/n) = ${n4(r.se)} ⇒ ME Wald = ${n4(r.zCrit)} × ${n4(r.se)} = ${n4(r.margin)}.`,
      r.adequateNormalApprox ? 'Cả x và n − x đều ≥ 5 nên Wald chấp nhận được.' : 'Vì x < 5 hoặc n − x < 5 nên bắt buộc dùng Wilson score.'
    ]
  }
};

const DIFF_ORDERS = {
  '2_1': ['Nhóm 2 − Nhóm 1 (μ₂ − μ₁)', 1],
  '1_2': ['Nhóm 1 − Nhóm 2 (μ₁ − μ₂)', -1]
};
const differenceCi = {
  id: 'ch06-difference-ci',
  title: 'KTC cho hiệu hai trung bình: đảo hiệu làm [L, U] thành [−U, −L]',
  intro: 'Hai mẫu độc lập (ms). Đổi chiều hiệu để kiểm chứng [L; U] lật đối xứng qua mốc 0 thành [−U; −L].',
  controls: [
    select('order', 'Chiều hiệu cần ước lượng', Object.entries(DIFF_ORDERS).map(([k, [t]]) => [k, t]), '2_1'),
    range('diff', 'x̄₂ − x̄₁ gốc (ms)', -20, 20, 1, -6),
    range('s1', 's₁ (ms)', 1, 30, 1, 10),
    range('s2', 's₂ (ms)', 1, 30, 1, 14),
    range('n1', 'n₁', 5, 100, 5, 25),
    range('n2', 'n₂', 5, 100, 5, 30)
  ],
  model: ({ order = '2_1', diff, s1, s2, n1, n2 }) => {
    const sign = (DIFF_ORDERS[order] || DIFF_ORDERS['2_1'])[1];
    const d = sign * diff;
    const v1 = (s1 * s1) / n1; const v2 = (s2 * s2) / n2; const se = Math.sqrt(v1 + v2);
    const df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1));
    const critical = studentTQuantile(0.975, df);
    return { sign, diff: d, se, df, critical, lower: d - critical * se, upper: d + critical * se };
  },
  view: (r, p, shown) => `${intervals(shown ? [{ lo: r.lower, hi: r.upper, mid: r.diff, cls: 'a' }] : [{ lo: 0, hi: 0, mid: 0, cls: 'a' }], 0, { x: [-40, 40], label: `KTC 95% cho ${DIFF_ORDERS[p.order || '2_1'][0]} so với mốc 0` })}
    ${note(`Nhóm 1: s₁ = ${p.s1}, n₁ = ${p.n1}. Nhóm 2: s₂ = ${p.s2}, n₂ = ${p.n2}. Hiệu ${DIFF_ORDERS[p.order || '2_1'][0]} = ${num(r.diff)} ms.`)}
    ${note(shown ? `df Welch ≈ ${num(r.df, 1)}, t* = ${n3(r.critical)} ⇒ [${num(r.lower, 2)}; ${num(r.upper, 2)}] ms.` : 'Tính SE = √(s₁²/n₁ + s₂²/n₂) và xét xem khoảng 95% có chứa 0 không.')}`,
  fields: [
    { key: 'se', share: false, label: 'Sai số chuẩn SE của hiệu = ?', placeholder: '√(s₁²/n₁ + s₂²/n₂)', answer: (r) => r.se,
      near: (r, p) => [[(p.s1 * p.s1) / p.n1 + (p.s2 * p.s2) / p.n2, 'Đây là phương sai s₁²/n₁ + s₂²/n₂, bạn quên lấy căn bậc hai.'], [Math.sqrt(Math.abs((p.s1 * p.s1) / p.n1 - (p.s2 * p.s2) / p.n2)), 'Phương sai của hiệu hai mẫu độc lập là TỔNG hai phương sai, không phải hiệu!']] },
    { key: 'zero', type: 'choice', label: 'Khoảng tin cậy 95% này có chứa số 0 không?', options: [['yes', 'Có chứa 0 (chưa tách được hai nhóm)'], ['no', 'Không chứa 0 (có chênh lệch rõ ở mức 95%)']], answer: (r) => (r.lower <= 0 && r.upper >= 0 ? 'yes' : 'no') }
  ],
  explain: (r) => `SE = ${n4(r.se)}; khoảng 95%: [${num(r.lower, 2)}; ${num(r.upper, 2)}] ms. Đảo chiều hiệu biến [L; U] thành [−U; −L].`,
  observe: 'Đảo chiều “μ₂ − μ₁” ↔ “μ₁ − μ₂”: kiểm tra cận dưới mới có đúng bằng −(cận trên cũ) không?',
  lab: {
    good: (r) => Math.abs(Math.abs(r.diff) - r.critical * r.se) > 0.4,
    task: (r, p) => `Hai mẫu độc lập: (s₁ = ${p.s1}, n₁ = ${p.n1}) và (s₂ = ${p.s2}, n₂ = ${p.n2}), hiệu ${DIFF_ORDERS[p.order || '2_1'][0]} = ${num(r.diff)} ms.`,
    track: (r, p) => [['Chiều hiệu', DIFF_ORDERS[p.order || '2_1'][0]], ['SE của hiệu', `${n4(r.se)} ms`], ['KTC 95% [L; U]', `[${num(r.lower, 2)}; ${num(r.upper, 2)}]`], ['Chứa mốc 0?', r.lower <= 0 && r.upper >= 0 ? 'Có' : 'Không']],
    say: (r, p, before, key) => {
      const line = `${DIFF_ORDERS[p.order || '2_1'][0]}: [${num(r.lower, 2)}; ${num(r.upper, 2)}] ms (SE = ${n4(r.se)}).`;
      if (!before) return { did: line, why: 'So toàn bộ đoạn KTC với vạch cam tại 0 thay vì nhìn hai KTC riêng lẻ có chồng nhau không.', mean: '' };
      if (key === 'order') return { did: `Đảo chiều hiệu: khoảng [${num(before.r.lower, 2)}; ${num(before.r.upper, 2)}] lật đối xứng thành [${num(r.lower, 2)}; ${num(r.upper, 2)}] ([−U; −L]), SE giữ nguyên ${n4(r.se)}.`, why: 'Đổi μ₂ − μ₁ sang μ₁ − μ₂ nhân toàn bộ khoảng với −1 nên cận trên cũ đổi dấu thành cận dưới mới.', mean: 'Việc khoảng có chứa 0 hay không hoàn toàn bất biến khi đảo thứ tự hai nhóm.' };
      return { did: `${line} (SE ${move(before.r.se, r.se, 4)}).`, why: `df Welch ≈ ${num(r.df, 1)}, biên sai số = ${num(r.critical * r.se, 2)} ms.`, mean: 'Khoảng chứa 0 chỉ nói chưa đủ bằng chứng khác nhau, không chứng minh hai nhóm bằng nhau tuyệt đối.' };
    },
    solve: (r, p) => [
      `Phương sai hiệu trung bình: s₁²/n₁ + s₂²/n₂ = ${n4((p.s1 * p.s1) / p.n1 + (p.s2 * p.s2) / p.n2)} ⇒ SE = ${n4(r.se)} ms.`,
      `Với df Welch ≈ ${num(r.df, 1)}, t* ≈ ${n3(r.critical)} ⇒ biên ME = ${num(r.critical * r.se, 2)} ms.`,
      `KTC 95% = ${num(r.diff)} ± ${num(r.critical * r.se, 2)} = [${num(r.lower, 2)}; ${num(r.upper, 2)}] ms (${r.lower <= 0 && r.upper >= 0 ? 'chứa 0' : 'không chứa 0'}).`
    ]
  }
};

const sampleSize = {
  id: 'ch06-sample-size',
  title: 'Cỡ mẫu tối thiểu n: giảm sai số mục tiêu E và quy tắc luôn làm tròn LÊN',
  intro: 'Đổi sai số biên mục tiêu E để thấy đường cong cỡ mẫu tăng theo 1/E² và kiểm chứng quy tắc trần ⌈n⌉.',
  controls: [
    select('kind', 'Bài toán ước lượng', [['mean', 'Trung bình (biết σ dự kiến)'], ['prop', 'Tỷ lệ (dùng p dự kiến hoặc 0,5)']]),
    range('sigma', 'σ dự kiến (trung bình)', 2, 40, 2, 10),
    range('E', 'Sai số biên E (trung bình)', 0.5, 10, 0.5, 2),
    range('p', 'p dự kiến (tỷ lệ)', 0.05, 0.95, 0.05, 0.5),
    range('Ep', 'Sai số biên E (tỷ lệ)', 0.01, 0.1, 0.01, 0.04),
    LEVELS
  ],
  model: ({ kind, sigma, E, p, Ep, level }) => {
    const z = normalQuantile(1 - (1 - Number(level)) / 2);
    const exact = (margin) => (kind === 'mean' ? (z * sigma / margin) ** 2 : (z * z * p * (1 - p)) / margin ** 2);
    const margin = kind === 'mean' ? E : Ep;
    const raw = exact(margin);
    return { z, margin, exact: raw, n: Math.ceil(raw - 1e-9), floorN: Math.floor(raw), half: Math.ceil(exact(margin / 2) - 1e-9), curve: exact };
  },
  view: (r, { kind }, shown) => {
    const x = kind === 'mean' ? [0.5, 10] : [0.01, 0.1];
    const yMax = Math.min(r.curve(x[0]), Math.max(r.n * 2.5, 200));
    return `${plot({
      x, y: [0, yMax], curves: [{ f: (v) => Math.min(yMax, r.curve(v)) }],
      segments: [{ x1: r.margin, y1: 0, x2: r.margin, y2: yMax, cls: 'a' }],
      points: shown ? [{ x: r.margin, y: Math.min(yMax, r.n), cls: 'c' }] : [],
      xlabel: 'sai số biên mục tiêu E', ylabel: 'cỡ mẫu n', label: 'Đường cong cỡ mẫu tối thiểu theo sai số biên E'
    })}
      ${note(shown ? `Giá trị chưa làm tròn = ${num(r.exact, 2)} ⇒ làm tròn LÊN: n = <strong>${r.n}</strong> (nếu E giảm một nửa cần n = ${r.half}).` : 'Tính giá trị ngưỡng rồi luôn làm tròn LÊN số nguyên kế tiếp để không vượt sai số mục tiêu.')}`;
  },
  fields: [
    { key: 'n', type: 'count', max: () => 100000, label: 'Cỡ mẫu nguyên tối thiểu n (làm tròn LÊN) = ?', placeholder: 'Nhập số nguyên', answer: (r) => r.n,
      near: (r) => [[r.floorN, `Bạn đã làm tròn xuống ${r.floorN}; với n = ${r.floorN} sai số biên vẫn vượt ngưỡng cho phép, phải làm tròn LÊN ${r.n}!`]] }
  ],
  explain: (r) => `z* = ${n3(r.z)}; n = ⌈${num(r.exact, 3)}⌉ = ${r.n}. E là nửa độ rộng khoảng; cỡ mẫu lớn không khử được thiên lệch chọn mẫu.`,
  observe: 'Giảm E đi một nửa (ví dụ 4% → 2% hoặc 2 → 1): vì sao cỡ mẫu cần thiết tăng gấp khoảng 4 lần?',
  lab: {
    good: (r) => r.n >= 10 && r.n <= 5000 && r.exact - r.floorN > 0.05 && r.exact - r.floorN < 0.48,
    task: (r, p) => (p.kind === 'mean'
      ? `Ước lượng trung bình với σ dự kiến = ${p.sigma}, sai số biên E ≤ ${num(p.E)}, độ tin cậy ${pct(Number(p.level), 0)}. Tìm n tối thiểu.`
      : `Ước lượng tỷ lệ với p dự kiến = ${num(p.p, 2)}, sai số biên E ≤ ${num(p.Ep, 2)}, độ tin cậy ${pct(Number(p.level), 0)}. Tìm n tối thiểu.`),
    track: (r) => [['Hệ số z*', n3(r.z)], ['Sai số mục tiêu E', num(r.margin, 3)], ['Ngưỡng chưa làm tròn', num(r.exact, 2)], ['n tối thiểu ⌈n⌉', String(r.n)]],
    say: (r, p, before) => {
      const line = `E = ${num(r.margin, 3)}, độ tin cậy ${pct(Number(p.level), 0)} ⇒ n ≥ ${num(r.exact, 2)} → chọn n = ${r.n}.`;
      if (!before) return { did: line, why: 'Bất đẳng thức z*·SE ≤ E đòi hỏi n ≥ ngưỡng, nên dù phần lẻ là ,04 vẫn phải làm tròn LÊN.', mean: '' };
      return { did: `${line} (n ${move(before.r.n, r.n, 0)}).`, why: 'n tỷ lệ nghịch với E² nên siết nhỏ sai số biên làm chi phí thu mẫu tăng bậc hai.', mean: 'Công thức cỡ mẫu chỉ kiểm soát sai số ngẫu nhiên, không sửa được mẫu thu lệch đối tượng.' };
    },
    solve: (r, p) => [
      `Tra hệ số chuẩn ${pct(Number(p.level), 0)}: z* = ${n4(r.z)}.`,
      p.kind === 'mean'
        ? `Tính ngưỡng: (z*·σ / E)² = (${n3(r.z)} × ${p.sigma} / ${num(p.E)})² = ${num(r.exact, 3)}.`
        : `Tính ngưỡng: z*²·p(1−p) / E² = ${n3(r.z)}² × ${num(p.p * (1 - p.p), 4)} / ${num(p.Ep)}² = ${num(r.exact, 3)}.`,
      `Làm tròn LÊN số nguyên gần nhất: n = ⌈${num(r.exact, 3)}⌉ = ${r.n}.`
    ]
  }
};

export const CH06_SPECS = [pointEstimate, meanCi, proportionCi, differenceCi, sampleSize];
