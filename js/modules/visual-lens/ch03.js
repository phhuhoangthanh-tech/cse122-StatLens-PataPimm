/** Visual Lens — Chương 3 (4 bài) · Đồng bộ hai chế độ (Khám phá / Tự kiểm tra). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, note, table, bars, plot } from './svg.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const n3 = (v) => num(v, 3);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const move = (from, to) => (same(from, to) ? `giữ nguyên ${n3(to)}` : `${n3(from)} → ${n3(to)}`);
const moments = (pairs) => {
  const mean = sum(pairs.map(([x, p]) => x * p));
  const variance = sum(pairs.map(([x, p]) => p * (x - mean) ** 2));
  return { mean, variance, sd: Math.sqrt(variance) };
};

const expectation = {
  id: 'ch03-expectation',
  title: 'Gói cloud: chi phí kỳ vọng là điểm cân bằng',
  intro: 'Mỗi tháng chi phí là mức thấp hoặc mức cao. Đổi xác suất và mức phí; chạy thử nhiều tháng để so trung bình thực nghiệm với kỳ vọng.',
  controls: [
    range('low', 'Mức thấp (nghìn đồng)', 0, 500, 10, 100),
    range('high', 'Mức cao (nghìn đồng)', 0, 1000, 10, 400),
    range('p', 'P(mức thấp)', 0, 1, 0.05, 0.7),
    range('months', 'Số tháng mô phỏng', 10, 1000, 10, 100)
  ],
  model: ({ low, high, p, months }) => {
    const draws = simulateTrials(months, (rng) => (rng() < p ? low : high), createSeededRng(7));
    let total = 0;
    const running = draws.map((d, i) => { total += d; return total / (i + 1); });
    return { ...moments([[low, p], [high, 1 - p]]), running, empMean: running[running.length - 1], avg2: (low + high) / 2, flipped: low * (1 - p) + high * p };
  },
  view: (r, { low, high, p, months }, shown) => `${bars([
      { label: `${num(low)}k`, value: p, text: num(p, 2) },
      { label: `${num(high)}k`, value: 1 - p, text: num(1 - p, 2), cls: 'c' }
    ], { label: 'Khối lượng xác suất trên trục chi phí', max: 1 })}
    ${shown ? plot({
      x: [1, months], y: [Math.min(low, high), Math.max(low, high) || 1],
      curves: [
        { f: (t) => r.running[Math.min(months - 1, Math.max(0, Math.round(t) - 1))], name: 'trung bình cộng dồn' },
        { f: () => r.mean, cls: 'c', name: `E = ${num(r.mean, 1)}k` }
      ],
      xlabel: 'tháng', ylabel: 'nghìn đồng', label: 'Trung bình chi phí cộng dồn so với E(X)'
    }) : note(`Đề bài: mức thấp ${num(low)}k (xác suất ${num(p, 2)}), mức cao ${num(high)}k (xác suất ${num(1 - p, 2)}).`)}`,
  fields: [{
    key: 'e', share: false, label: 'E(chi phí) (nghìn đồng) = ?', placeholder: 'Nhập số, ví dụ 190',
    answer: (r) => r.mean,
    near: (r) => [
      [r.avg2, 'Đây là trung bình cộng (thấp + cao)/2 khi bỏ qua xác suất khác nhau của hai mức.'],
      [r.flipped, 'Bạn đang nhân nhầm ngược trọng số giữa mức thấp và mức cao.']
    ]
  }],
  explain: (r) => `E = Σ x·p = ${num(r.mean, 2)} nghìn đồng. Không tháng nào bắt buộc phải trả đúng số này.`,
  observe: 'Trung bình cộng dồn tiến về đâu? Vì sao kỳ vọng không phải số tiền chắc chắn mỗi tháng?',
  lab: {
    same: ['low', 'high', 'p'],
    good: (r, { low, high, p }) => low < high && p > 0.1 && p < 0.9 && !same(p, 0.5),
    task: (r, { low, high, p }) => `Chi phí tháng là ${num(low)} nghìn đồng với xác suất ${num(p, 2)}, hoặc ${num(high)} nghìn đồng với xác suất ${num(1 - p, 2)}.`,
    track: (r, { low, high, p }) => [
      ['Đóng góp mức thấp', `${n3(low * p)}k`],
      ['Đóng góp mức cao', `${n3(high * (1 - p))}k`],
      ['Kỳ vọng E(X)', `${n3(r.mean)}k`],
      ['Trung bình cộng thô', `${n3(r.avg2)}k`],
      ['TB mô phỏng', `${n3(r.empMean)}k`]
    ],
    say: (r, p, before, key) => {
      const line = `E(chi phí) = ${num(p.low)}×${num(p.p, 2)} + ${num(p.high)}×${num(1 - p.p, 2)} = ${n3(r.mean)} nghìn đồng.`;
      if (!before) return { did: line, why: 'Mỗi mức chi phí được cân theo xác suất xuất hiện của nó.', mean: '' };
      if (key === 'months') return { did: `Chạy ${p.months} tháng: trung bình thực nghiệm ${move(before.r.empMean, r.empMean)}k.`, why: `Kỳ vọng lý thuyết giữ nguyên ${n3(r.mean)}k; thêm tháng giúp trung bình thực nghiệm bớt dao động.`, mean: 'Kỳ vọng là điểm cân bằng dài hạn, không phải hóa đơn của từng tháng.' };
      return { did: `${line} (E ${move(before.r.mean, r.mean)}k).`, why: `Đóng góp mức thấp = ${n3(p.low * p.p)}k, mức cao = ${n3(p.high * (1 - p.p))}k.`, mean: 'Khi hai xác suất khác 0,5, kỳ vọng lệch hẳn khỏi trung bình cộng.' };
    },
    solve: (r, { low, high, p }) => [
      `Đóng góp mức thấp: ${num(low)} × ${num(p, 2)} = ${n3(low * p)} nghìn đồng.`,
      `Đóng góp mức cao: ${num(high)} × ${num(1 - p, 2)} = ${n3(high * (1 - p))} nghìn đồng.`,
      `Cộng hai đóng góp: E(X) = ${n3(r.mean)} nghìn đồng.`
    ]
  }
};

const VAR_PRESETS = {
  tight: { label: '[4; 5; 6] — cùng tâm 5, ổn định (Var = 2/3)', xs: [4, 5, 6] },
  wide: { label: '[1; 5; 9] — cùng tâm 5, tản rộng (Var = 32/3)', xs: [1, 5, 9] },
  custom: { label: 'Tự kéo 3 giá trị', xs: null }
};
const variance = {
  id: 'ch03-variance',
  title: 'Cùng trung bình 5 giây: [4, 5, 6] và [1, 5, 9] khác nhau ra sao?',
  intro: 'Chọn nhanh hai tập cùng trung bình 5 ([4, 5, 6] vs [1, 5, 9]) hoặc tự kéo 3 giá trị. Mỗi hình vuông có cạnh bằng khoảng cách |x − μ|.',
  controls: [
    select('preset', 'Bộ dữ liệu', Object.entries(VAR_PRESETS).map(([k, v]) => [k, v.label]), 'custom'),
    range('x1', 'Giá trị 1 (giây)', 0, 10, 1, 2),
    range('x2', 'Giá trị 2 (giây)', 0, 10, 1, 8),
    range('x3', 'Giá trị 3 (giây)', 0, 10, 1, 5),
    range('p1', 'P(giá trị 1)', 0, 1, 0.1, 0.5),
    range('p2', 'P(giá trị 2)', 0, 1, 0.1, 0.5)
  ],
  model: ({ preset, x1, x2, x3, p1, p2 }) => {
    const xs = VAR_PRESETS[preset]?.xs || [x1, x2, x3];
    const equal = Boolean(VAR_PRESETS[preset]?.xs);
    const probs = equal ? [1 / 3, 1 / 3, 1 / 3] : [p1, p2, Math.round((1 - p1 - p2) * 1e6) / 1e6];
    guard(probs[2] >= 0, 'P1 + P2 không được vượt 1.');
    const pairs = xs.map((x, i) => [x, probs[i]]);
    const m = moments(pairs);
    const ex2 = sum(pairs.map(([x, q]) => q * x * x));
    return { pairs, ...m, ex2, mad: sum(pairs.map(([x, q]) => q * Math.abs(x - m.mean))) };
  },
  view: (r, p, shown) => `${shown ? plot({
      x: [0, 12], y: [0, 6], label: 'Khoảng cách tới tâm và diện tích bình phương (x − μ)²', xlabel: 'giá trị (giây)', ylabel: '|x − μ|',
      squares: r.pairs.filter(([, q]) => q > 0).map(([x]) => ({ x: Math.min(x, r.mean), y1: 0, y2: Math.abs(x - r.mean) })),
      segments: [{ x1: r.mean, y1: 0, x2: r.mean, y2: 6, cls: 'c', name: `μ = ${num(r.mean, 2)}` }],
      points: r.pairs.filter(([, q]) => q > 0).map(([x, q]) => ({ x, y: 0, r: 4 + q * 8 }))
    }) : ''}
    ${table(['x (giây)', 'p', 'x − μ', '(x − μ)²'], r.pairs.map(([x, q]) => [num(x, 1), num(q, 3), shown ? num(x - r.mean, 2) : '?', shown ? num((x - r.mean) ** 2, 2) : '?']))}`,
  fields: [
    { key: 'mean', share: false, label: 'E(X) (giây) = ?', placeholder: 'Nhập số, ví dụ 5', answer: (r) => r.mean },
    { key: 'var', share: false, label: 'Var(X) (giây²) = ?', placeholder: 'Nhập số hoặc phân số (VD: 32/3)', answer: (r) => r.variance,
      near: (r) => [[r.ex2, 'Đây là E(X²); phải trừ thêm μ² mới ra phương sai.'], [r.sd, 'Đây là độ lệch chuẩn σ = √Var(X), chưa phải phương sai.']] },
    { key: 'sd', share: false, label: 'Độ lệch chuẩn σ (giây) = ?', placeholder: 'Nhập số thập phân', answer: (r) => r.sd,
      near: (r) => [[r.variance, 'Đây là phương sai (đơn vị giây²); lấy căn bậc hai mới ra độ lệch chuẩn (giây).']] }
  ],
  explain: (r) => `μ = ${num(r.mean, 2)}, Var = Σ p(x−μ)² = ${num(r.variance, 4)} giây², σ = ${num(r.sd, 4)} giây.`,
  observe: 'So [4, 5, 6] với [1, 5, 9]: cùng trung bình 5 nhưng diện tích hình vuông độ lệch gấp bao nhiêu lần?',
  lab: {
    adjust: (p, key) => (VAR_PRESETS[p.preset]?.xs && ['x1', 'x2', 'x3', 'p1', 'p2'].includes(key) ? { ...p, preset: 'custom' } : p),
    good: (r, p) => r.variance > 0.1 && (p.preset !== 'custom' || (p.p1 > 0 && p.p2 > 0 && 1 - p.p1 - p.p2 >= 0)),
    task: (r) => `Phân phối rời rạc gồm (${r.pairs.map(([x, q]) => `${num(x)} với p = ${num(q, 3)}`).join('; ')}).`,
    track: (r) => [['Trung bình μ', `${n3(r.mean)} s`], ['E(X²)', `${n3(r.ex2)} s²`], ['Phương sai Var(X)', `${n3(r.variance)} s²`], ['Độ lệch chuẩn σ', `${n3(r.sd)} s`]],
    say: (r, p, before) => {
      const line = `μ = ${n3(r.mean)} s, Var(X) = ${n3(r.variance)} s², σ = ${n3(r.sd)} s.`;
      if (!before) return { did: line, why: 'Tổng độ lệch có dấu luôn bằng 0, nên bình phương diện tích hình vuông đo độ tản.', mean: '' };
      return { did: `${line} (Var ${move(before.r.variance, r.variance)} s²).`, why: 'Khoảng cách tới tâm tăng k lần thì diện tích hình vuông tăng k² lần.', mean: '[4, 5, 6] và [1, 5, 9] cùng tâm 5 nhưng phương sai chênh 16 lần (2/3 vs 32/3).' };
    },
    solve: (r) => [
      `Tính kỳ vọng μ = Σ x·p = ${n3(r.mean)} s.`,
      `Tính từng độ lệch bình phương (x − μ)² nhân với p rồi cộng: Var(X) = ${n3(r.variance)} s².`,
      `Lấy căn bậc hai để về lại đơn vị giây: σ = √(${n3(r.variance)}) = ${n3(r.sd)} s.`
    ]
  }
};

const linear = {
  id: 'ch03-linear-transform',
  title: 'Đổi đơn vị Y = aX + b và cộng thời gian hai mô-đun',
  intro: 'X nhận 2 hoặc 8 giây (mỗi giá trị 0,5 ⇒ E = 5, Var = 9, σ = 3). Đổi a, b và tương quan ρ với mô-đun 2.',
  controls: [
    select('a', 'Hệ số a', [['1000', '1000 (giây → mili giây)'], ['2', '2'], ['1', '1'], ['0', '0'], ['-1', '−1'], ['-2', '−2']]),
    range('b', 'Cộng thêm b', 0, 100, 5, 30),
    range('sy', 'σ của mô-đun 2 (giây)', 0, 6, 1, 4),
    range('rho', 'Tương quan ρ giữa hai mô-đun', -1, 1, 0.25, 0)
  ],
  model: ({ a, b, sy, rho }) => {
    const k = Number(a); const base = moments([[2, 0.5], [8, 0.5]]);
    const cov = rho * base.sd * sy;
    return { base, k, meanY: k * base.mean + b, varY: k * k * base.variance, sdY: Math.abs(k) * base.sd, cov, varSum: base.variance + sy * sy + 2 * cov };
  },
  view: (r, p, shown) => `${table(['Đại lượng', 'X (giây)', 'Y = aX + b'], [
      ['Hai giá trị', '2 ; 8', `${num(r.k * 2 + p.b)} ; ${num(r.k * 8 + p.b)}`],
      ['Trung bình E', num(r.base.mean), shown ? num(r.meanY) : '?'],
      ['Phương sai Var', num(r.base.variance), shown ? num(r.varY) : '?'],
      ['Độ lệch chuẩn σ', num(r.base.sd), shown ? num(r.sdY) : '?']
    ])}
    ${note(`Mô-đun 2: σ₂ = ${num(p.sy)} giây, ρ = ${num(p.rho)} ⇒ Cov = ${shown ? num(r.cov) : '?'}.${shown ? ` Var(X + mô-đun 2) = ${num(r.varSum)}.` : ''}`)}`,
  fields: [
    { key: 'mean', share: false, label: 'E(aX + b) = ?', placeholder: 'Nhập số', answer: (r) => r.meanY },
    { key: 'var', share: false, label: 'Var(aX + b) = ?', placeholder: 'Nhập số không âm', answer: (r) => r.varY,
      near: (r, p) => [[r.k * r.base.variance, 'Hệ số a phải bình phương (a²), không nhân bậc nhất a.'], [r.k * r.k * r.base.variance + p.b, 'Cộng hằng số b không làm thay đổi phương sai.']] },
    { key: 'sum', share: false, label: 'Var(X + mô-đun 2) = ?', placeholder: 'Nhập số', answer: (r) => r.varSum,
      near: (r, p) => [[r.base.variance + p.sy * p.sy, 'Thiếu số hạng + 2·Cov(X, mô-đun 2).'], [(r.base.sd + p.sy) ** 2, 'Không cộng thẳng hai độ lệch chuẩn khi chưa xét tương quan ρ.']] }
  ],
  explain: (r) => `E = aμ + b = ${num(r.meanY)}; Var = a²Var(X) = ${num(r.varY)}; Var tổng = ${num(r.base.variance)} + σ₂² + 2·Cov = ${num(r.varSum)}.`,
  observe: 'Vì sao b không làm đổi phương sai còn a bị bình phương? Khi nào phương sai của tổng nhỏ hơn tổng phương sai?',
  lab: {
    good: (r, p) => Number(p.a) !== 1 && p.sy > 0,
    task: (r, p) => `X có E = 5, Var = 9 (σ = 3). Tính với Y = ${p.a}X + ${p.b}, và tổng với mô-đun 2 (σ₂ = ${p.sy}, ρ = ${num(p.rho)}).`,
    track: (r) => [['E(Y) = aE(X) + b', n3(r.meanY)], ['Var(Y) = a²Var(X)', n3(r.varY)], ['σ(Y) = |a|σ(X)', n3(r.sdY)], ['Cov(X, Z)', n3(r.cov)], ['Var(X + Z)', n3(r.varSum)]],
    say: (r, p, before, key) => {
      const line = `E(Y) = ${n3(r.meanY)}, Var(Y) = ${n3(r.varY)}, Var(X + Z) = ${n3(r.varSum)}.`;
      if (!before) return { did: line, why: 'Cộng b dịch cả phân phối, còn nhân a co giãn độ lệch theo |a| và bình phương lên thành a².', mean: '' };
      if (key === 'b') return { did: `b: ${before.p.b} → ${p.b}. E(Y) ${move(before.r.meanY, r.meanY)}, Var(Y) giữ nguyên ${n3(r.varY)}.`, why: 'Mọi giá trị cùng tăng thêm cùng lượng b nên khoảng cách tới trung bình không đổi.', mean: 'Hằng số cộng biến mất hoàn toàn khỏi phương sai.' };
      if (key === 'rho') return { did: `ρ: ${num(before.p.rho)} → ${num(p.rho)}. Var(X + Z) ${move(before.r.varSum, r.varSum)}.`, why: `Cov = ρ·σ₁·σ₂ = ${n3(r.cov)} góp thêm 2·Cov = ${n3(2 * r.cov)}.`, mean: 'Khi ρ < 0, hai biến bù trừ nhau làm phương sai tổng nhỏ hơn tổng hai phương sai.' };
      return { did: `a = ${p.a}: E(Y) ${move(before.r.meanY, r.meanY)}, Var(Y) ${move(before.r.varY, r.varY)}.`, why: `Hệ số nhân vào phương sai là (${p.a})² = ${r.k * r.k}.`, mean: 'Đổi đơn vị làm phương sai nhân theo bình phương tỷ lệ, kể cả khi a âm.' };
    },
    solve: (r, p) => [
      `E(Y) = ${p.a}×5 + ${p.b} = ${n3(r.meanY)}.`,
      `Var(Y) = (${p.a})²×9 = ${r.k * r.k}×9 = ${n3(r.varY)} (hằng số ${p.b} không ảnh hưởng).`,
      `Cov = ${num(p.rho)}×3×${p.sy} = ${n3(r.cov)} ⇒ Var(X + Z) = 9 + ${p.sy * p.sy} + 2×(${n3(r.cov)}) = ${n3(r.varSum)}.`
    ]
  }
};

const DATASETS = {
  linear: { label: 'Cùng tăng thẳng hàng', points: [[1, 2], [2, 4], [3, 6]] },
  negative: { label: 'Ngược chiều', points: [[1, 8], [2, 6], [3, 5], [4, 2]] },
  ushape: { label: 'Hình chữ U (phi tuyến, r = 0)', points: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]] },
  outlier: { label: 'Có điểm ngoại lai kéo lệch r', points: [[1, 3], [2, 2], [3, 3], [4, 2], [9, 10]] },
  constant: { label: 'x không đổi (r không xác định)', points: [[2, 1], [2, 4], [2, 7]] }
};
const correlation = {
  id: 'ch03-correlation',
  title: 'Cùng tăng có nghĩa là gây ra nhau? Kéo điểm cuối để thấy r đổi',
  intro: 'Chọn bộ dữ liệu, đổi đơn vị x hoặc kéo tung độ điểm cuối. Dấu gạch chia mặt phẳng tại (x̄, ȳ).',
  controls: [
    select('set', 'Bộ dữ liệu', Object.entries(DATASETS).map(([k, d]) => [k, d.label])),
    select('unit', 'Đơn vị x', [['1', 'mét'], ['100', 'xăng-ti-mét']]),
    range('shift', 'Dịch tung độ điểm cuối Δy', -8, 8, 2, 0)
  ],
  model: ({ set, unit, shift }) => {
    const raw = DATASETS[set].points.map(([x, y], i, all) => [x * Number(unit), i === all.length - 1 ? y + shift : y]);
    const n = raw.length;
    const mx = sum(raw.map(([x]) => x)) / n; const my = sum(raw.map(([, y]) => y)) / n;
    const sxy = sum(raw.map(([x, y]) => (x - mx) * (y - my)));
    const sxx = sum(raw.map(([x]) => (x - mx) ** 2)); const syy = sum(raw.map(([, y]) => (y - my) ** 2));
    return { points: raw, mx, my, sxy, sxx, syy, cov: sxy / (n - 1), r: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null };
  },
  view: (r, p, shown) => {
    const xs = r.points.map(([x]) => x); const ys = r.points.map(([, y]) => y);
    const x = [Math.min(...xs) - 1, Math.max(...xs) + 1]; const y = [Math.min(...ys) - 1, Math.max(...ys) + 1];
    return `${plot({
      x, y, label: 'Biểu đồ phân tán quanh tâm (x̄, ȳ)',
      points: r.points.map(([px, py]) => ({ x: px, y: py, cls: shown ? ((px - r.mx) * (py - r.my) >= 0 ? 'a' : 'c') : 'a' })),
      segments: shown ? [{ x1: r.mx, y1: y[0], x2: r.mx, y2: y[1] }, { x1: x[0], y1: r.my, x2: x[1], y2: r.my }] : []
    })}
    ${table(['x', 'y', 'tích (x−x̄)(y−ȳ)'], r.points.map(([px, py]) => [num(px), num(py), shown ? num((px - r.mx) * (py - r.my), 2) : '?']))}`;
  },
  fields: [
    { key: 'cov', share: false, label: 'Hiệp phương sai mẫu (chia n − 1) = ?', placeholder: 'Nhập số', answer: (r) => r.cov,
      near: (r) => [[r.sxy / r.points.length, 'Đây là hiệp phương sai chia n; hiệp phương sai mẫu chia cho n − 1.']] },
    { key: 'r', share: false, label: 'Hệ số tương quan r (gõ “không xác định” nếu cần)', placeholder: 'Từ −1 đến 1 hoặc không xác định', answer: (r) => r.r,
      near: (r) => [[r.sxy / (r.sxx * r.syy || 1), 'Mẫu số của r là √(Sxx·Syy), không phải Sxx·Syy.']] }
  ],
  explain: (r) => (r.r === null ? 'Một biến không đổi nên độ lệch chuẩn bằng 0: r không xác định.' : `Cov = ${num(r.cov)}, r = Sxy/√(Sxx·Syy) = ${num(r.r)}. r chỉ đo quan hệ tuyến tính và không chứng minh nhân quả.`),
  observe: 'Đổi mét sang cm: đại lượng nào đổi, đại lượng nào giữ? Kéo điểm cuối làm r đổi mạnh thế nào?',
  lab: {
    good: (r, p) => p.set !== 'constant' || p.shift === 0,
    task: (r, p) => `Bộ “${DATASETS[p.set].label}” (đơn vị x × ${p.unit}, dịch điểm cuối ${p.shift >= 0 ? `+${p.shift}` : p.shift}).`,
    track: (r) => [['x̄', n3(r.mx)], ['ȳ', n3(r.my)], ['Cov mẫu', n3(r.cov)], ['Tương quan r', r.r === null ? 'không xác định' : n3(r.r)]],
    say: (r, p, before, key) => {
      const rTxt = r.r === null ? 'không xác định (Sxx = 0 hoặc Syy = 0)' : n3(r.r);
      if (!before) return { did: `Cov = ${n3(r.cov)}, r = ${rTxt}.`, why: 'Điểm ở góc phần tư (+,+) hoặc (−,−) góp tích dương; (+,−) hoặc (−,+) góp tích âm.', mean: '' };
      if (key === 'unit') return { did: `Đổi đơn vị x (×${p.unit}): Cov ${move(before.r.cov, r.cov)}, còn r giữ nguyên ${rTxt}.`, why: 'Cov nhân theo đơn vị, còn r đã chia cho tích hai độ lệch chuẩn nên vô thứ nguyên.', mean: 'Đổi đơn vị dương không làm thay đổi hệ số tương quan r.' };
      return { did: `Cov ${move(before.r.cov, r.cov)}, r = ${rTxt}.`, why: `Sxy = ${n3(r.sxy)}, Sxx = ${n3(r.sxx)}, Syy = ${n3(r.syy)}.`, mean: p.set === 'ushape' && p.shift === 0 ? 'Quan hệ chữ U hoàn toàn xác định nhưng r = 0: r chỉ bắt xu hướng thẳng.' : 'Một điểm ngoại lai đủ kéo lệch mạnh cả Cov lẫn r.' };
    },
    solve: (r) => [
      `Tính tâm dữ liệu: x̄ = ${n3(r.mx)}, ȳ = ${n3(r.my)}.`,
      `Tính tổng tích độ lệch Sxy = ${n3(r.sxy)} ⇒ Cov mẫu = Sxy / (${r.points.length} − 1) = ${n3(r.cov)}.`,
      r.r === null ? 'Vì Sxx = 0 hoặc Syy = 0 nên mẫu số bằng 0: r không xác định.' : `Tính r = Sxy / √(Sxx·Syy) = ${n3(r.sxy)} / √(${n3(r.sxx)} × ${n3(r.syy)}) = ${n3(r.r)}.`
    ]
  }
};

export const CH03_SPECS = [expectation, variance, linear, correlation];
