/** Visual Lens — Chương 3 (4 bài). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, note, table, bars, plot } from './svg.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const moments = (pairs) => {
  const mean = sum(pairs.map(([x, p]) => x * p));
  const variance = sum(pairs.map(([x, p]) => p * (x - mean) ** 2));
  return { mean, variance, sd: Math.sqrt(variance) };
};

const expectation = {
  id: 'ch03-expectation',
  title: 'Gói cloud: chi phí kỳ vọng là điểm cân bằng',
  intro: 'Mỗi tháng chi phí là mức thấp hoặc mức cao. Đổi xác suất và mức phí; chạy thử nhiều tháng.',
  controls: [
    range('low', 'Mức thấp (nghìn đồng)', 0, 500, 10, 100),
    range('high', 'Mức cao (nghìn đồng)', 0, 1000, 10, 400),
    range('p', 'P(mức thấp)', 0, 1, 0.05, 0.7),
    range('months', 'Số tháng mô phỏng', 10, 1000, 10, 100)
  ],
  model: ({ low, high, p, months }) => {
    const draws = simulateTrials(months, (rng) => (rng() < p ? low : high), createSeededRng(7));
    let total = 0;
    return { ...moments([[low, p], [high, 1 - p]]), running: draws.map((d, i) => { total += d; return total / (i + 1); }) };
  },
  view: (r, { low, high, p, months }, shown) => `${bars([{ label: `${num(low)}k`, value: p, text: num(p) }, { label: `${num(high)}k`, value: 1 - p, text: num(1 - p), cls: 'c' }], { label: 'Khối lượng xác suất trên trục chi phí', max: 1 })}
    ${plot({ x: [1, months], y: [Math.min(low, high), Math.max(low, high) || 1], curves: [{ f: (t) => r.running[Math.min(months - 1, Math.max(0, Math.round(t) - 1))] }, ...(shown ? [{ f: () => r.mean, cls: 'c' }] : [])], xlabel: 'tháng', ylabel: 'trung bình cộng dồn', label: 'Trung bình chi phí cộng dồn' })}`,
  fields: [{ key: 'e', label: 'E(chi phí) (nghìn đồng) = ?', answer: (r) => r.mean }],
  explain: (r) => `E = Σ x·p = ${num(r.mean, 2)} nghìn đồng. Không tháng nào bắt buộc phải trả đúng số này.`,
  observe: 'Trung bình cộng dồn tiến về đâu? Vì sao kỳ vọng không phải số tiền chắc chắn mỗi tháng?'
};

const variance = {
  id: 'ch03-variance',
  title: 'Cùng trung bình 5 giây, trải nghiệm có như nhau?',
  intro: 'Độ trễ nhận ba giá trị. Mỗi hình vuông có cạnh bằng độ lệch so với trung bình.',
  controls: [
    range('x1', 'Giá trị 1 (giây)', 0, 10, 1, 2), range('x2', 'Giá trị 2 (giây)', 0, 10, 1, 8), range('x3', 'Giá trị 3 (giây)', 0, 10, 1, 5),
    range('p1', 'P(giá trị 1)', 0, 1, 0.1, 0.5), range('p2', 'P(giá trị 2)', 0, 1, 0.1, 0.5)
  ],
  model: ({ x1, x2, x3, p1, p2 }) => {
    const p3 = Math.round((1 - p1 - p2) * 1e6) / 1e6;
    guard(p3 >= 0, 'P1 + P2 không được vượt 1.');
    const pairs = [[x1, p1], [x2, p2], [x3, p3]];
    return { pairs, ...moments(pairs) };
  },
  view: (r, p, shown) => `${plot({ x: [0, 14], y: [0, 10], label: 'Độ lệch và hình vuông độ lệch', xlabel: 'giá trị (giây)', ylabel: 'độ lệch',
    squares: r.pairs.filter(([, q]) => q > 0).map(([x]) => ({ x: Math.min(x, r.mean), y1: 0, y2: Math.abs(x - r.mean) })),
    segments: [{ x1: r.mean, y1: 0, x2: r.mean, y2: 10, cls: 'c' }], points: r.pairs.filter(([, q]) => q > 0).map(([x, q]) => ({ x, y: 0, r: 4 + q * 8 })) })}
    ${table(['x', 'p', 'x − μ', '(x − μ)²'], r.pairs.map(([x, q]) => [x, num(q), shown ? num(x - r.mean, 2) : '?', shown ? num((x - r.mean) ** 2, 2) : '?']))}`,
  fields: [
    { key: 'mean', label: 'E(X) = ?', answer: (r) => r.mean },
    { key: 'var', label: 'Var(X) (giây²) = ?', answer: (r) => r.variance },
    { key: 'sd', label: 'Độ lệch chuẩn (giây) = ?', answer: (r) => r.sd }
  ],
  explain: (r) => `μ = ${num(r.mean, 2)}, Var = Σ p(x−μ)² = ${num(r.variance, 3)}, σ = ${num(r.sd, 3)} giây.`,
  observe: 'Vì sao cộng thẳng độ lệch không đo được độ phân tán? Kéo hai giá trị lại gần trung bình thì sao?'
};

const linear = {
  id: 'ch03-linear-transform',
  title: 'Đổi đơn vị và cộng thời gian: trung bình và phương sai đổi thế nào?',
  intro: 'X = thời gian mô-đun 1, nhận 2 hoặc 8 giây (mỗi giá trị 0,5). Y = aX + b. Phần dưới: tổng hai mô-đun có hiệp phương sai.',
  controls: [
    select('a', 'Hệ số a', [['1000', '1000 (giây → mili giây)'], ['2', '2'], ['1', '1'], ['0', '0'], ['-1', '−1']]),
    range('b', 'Cộng thêm b', 0, 100, 5, 30),
    range('sy', 'σ của mô-đun 2 (giây)', 0, 6, 1, 4),
    range('rho', 'Tương quan giữa hai mô-đun ρ', -1, 1, 0.25, 0)
  ],
  model: ({ a, b, sy, rho }) => {
    const k = Number(a); const base = moments([[2, 0.5], [8, 0.5]]);
    const cov = rho * base.sd * sy;
    return { base, k, meanY: k * base.mean + b, varY: k * k * base.variance, sdY: Math.abs(k) * base.sd, cov, varSum: base.variance + sy * sy + 2 * cov };
  },
  view: (r, p, shown) => `${table(['', 'X', 'Y = aX + b'], [['Hai giá trị', '2 ; 8', `${num(r.k * 2 + p.b)} ; ${num(r.k * 8 + p.b)}`], ['Trung bình', num(r.base.mean), shown ? num(r.meanY) : '?'], ['Độ lệch chuẩn', num(r.base.sd), shown ? num(r.sdY) : '?']])}
    ${note(`Mô-đun 2: σ = ${num(p.sy)} giây, ρ = ${num(p.rho)} ⇒ Cov = ${num(r.cov)}.`)}`,
  fields: [
    { key: 'mean', label: 'E(aX + b) = ?', answer: (r) => r.meanY },
    { key: 'var', label: 'Var(aX + b) = ?', answer: (r) => r.varY },
    { key: 'sum', label: 'Var(X + mô-đun 2) = ?', answer: (r) => r.varSum }
  ],
  explain: (r) => `E = aμ + b = ${num(r.meanY)}; Var = a²Var(X) = ${num(r.varY)}; Var tổng = ${num(r.base.variance)} + σ₂² + 2·Cov = ${num(r.varSum)}.`,
  observe: 'Vì sao b không làm đổi phương sai còn a bị bình phương? Khi nào phương sai của tổng nhỏ hơn tổng phương sai?'
};

const DATASETS = {
  linear: { label: 'Cùng tăng', points: [[1, 2], [2, 4], [3, 6]] },
  negative: { label: 'Ngược chiều', points: [[1, 8], [2, 6], [3, 5], [4, 2]] },
  ushape: { label: 'Hình chữ U', points: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]] },
  outlier: { label: 'Một điểm ngoại lai', points: [[1, 3], [2, 2], [3, 3], [4, 2], [9, 10]] },
  constant: { label: 'x không đổi', points: [[2, 1], [2, 4], [2, 7]] }
};
const correlation = {
  id: 'ch03-correlation',
  title: 'Cùng tăng có nghĩa là gây ra nhau?',
  intro: 'Chọn bộ dữ liệu. Dấu gạch chia mặt phẳng tại (x̄, ȳ): điểm ở góc nào cho tích độ lệch dấu nào?',
  controls: [
    select('set', 'Bộ dữ liệu', Object.entries(DATASETS).map(([k, d]) => [k, d.label])),
    select('unit', 'Đơn vị x', [['1', 'mét'], ['100', 'xăng-ti-mét']])
  ],
  model: ({ set, unit }) => {
    const points = DATASETS[set].points.map(([x, y]) => [x * Number(unit), y]);
    const n = points.length;
    const mx = sum(points.map(([x]) => x)) / n; const my = sum(points.map(([, y]) => y)) / n;
    const sxy = sum(points.map(([x, y]) => (x - mx) * (y - my)));
    const sxx = sum(points.map(([x]) => (x - mx) ** 2)); const syy = sum(points.map(([, y]) => (y - my) ** 2));
    return { points, mx, my, cov: sxy / (n - 1), r: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null };
  },
  view: (r, p, shown) => {
    const xs = r.points.map(([x]) => x); const ys = r.points.map(([, y]) => y);
    const x = [Math.min(...xs) - 1, Math.max(...xs) + 1]; const y = [Math.min(...ys) - 1, Math.max(...ys) + 1];
    return `${plot({ x, y, label: 'Biểu đồ phân tán', points: r.points.map(([px, py]) => ({ x: px, y: py, cls: (px - r.mx) * (py - r.my) >= 0 ? 'a' : 'c' })),
      segments: [{ x1: r.mx, y1: y[0], x2: r.mx, y2: y[1] }, { x1: x[0], y1: r.my, x2: x[1], y2: r.my }] })}
      ${table(['x', 'y', 'tích (x−x̄)(y−ȳ)'], r.points.map(([px, py]) => [num(px), num(py), shown ? num((px - r.mx) * (py - r.my), 2) : '?']))}`;
  },
  fields: [
    { key: 'cov', label: 'Hiệp phương sai mẫu (chia n−1) = ?', answer: (r) => r.cov },
    { key: 'r', label: 'Hệ số tương quan r (gõ “không xác định” nếu cần)', answer: (r) => r.r }
  ],
  explain: (r) => (r.r === null ? 'Một biến không đổi nên độ lệch chuẩn bằng 0: r không xác định.' : `Cov = ${num(r.cov)}, r = Sxy/√(Sxx·Syy) = ${num(r.r)}. r chỉ đo quan hệ tuyến tính và không chứng minh nhân quả.`),
  observe: 'Đổi mét sang cm: đại lượng nào đổi, đại lượng nào giữ? Bộ chữ U cho r bằng bao nhiêu, vì sao vẫn phụ thuộc?'
};

export const CH03_SPECS = [expectation, variance, linear, correlation];
