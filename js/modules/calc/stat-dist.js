/** Chế độ STAT và DIST: mỗi mục là dữ liệu { nhãn, công thức, đơn vị, hàm tính }. Thuần, không DOM. */
import { computeDescriptiveStats } from '../calculator.js';
import { computeSimpleOLS } from '../lens-math.js';
import { binomialPMF, binomialCDF, normalPDF, normalCDF, normalQuantile } from '../distribution.js';

const need = (ok, message) => { if (!ok) throw new RangeError(message); };

/** Một biến. value = null nghĩa là không xác định, kèm lý do. */
export function oneVariable(values) {
  need(values.length, 'Chưa có số liệu.');
  const s = computeDescriptiveStats(values);
  const sample = (v) => (s.n > 1 ? v : null);
  const why = 'cần n ≥ 2 vì phải chia cho n − 1';
  return [
    { key: 'n', label: 'n', value: s.n, formula: 'số quan sát', unit: '' },
    { key: 'sum', label: 'Σx', value: s.sum, formula: 'tổng các giá trị', unit: 'đơn vị của x' },
    { key: 'mean', label: 'Trung bình x̄', value: s.mean, formula: 'Σx / n', unit: 'đơn vị của x' },
    { key: 'median', label: 'Trung vị', value: s.median, formula: 'giá trị giữa khi xếp tăng dần', unit: 'đơn vị của x' },
    { key: 'varP', label: 'Phương sai tổng thể σ²', value: s.populationVariance, formula: 'Σ(x − x̄)² / n', unit: 'đơn vị²' },
    { key: 'sdP', label: 'Độ lệch chuẩn tổng thể σ', value: Math.sqrt(s.populationVariance), formula: '√σ²', unit: 'đơn vị của x' },
    { key: 'varS', label: 'Phương sai mẫu s²', value: sample(s.sampleVariance), why, formula: 'Σ(x − x̄)² / (n − 1)', unit: 'đơn vị²' },
    { key: 'sdS', label: 'Độ lệch chuẩn mẫu s', value: sample(s.sampleSD), why, formula: '√s²', unit: 'đơn vị của x' }
  ];
}

/** Dữ liệu cặp và hồi quy ŷ = a + bx. */
export function twoVariables(pairs) {
  const m = computeSimpleOLS(pairs.map(([x, y]) => ({ x, y })));
  const flat = m.syy === 0;
  return [
    { key: 'n', label: 'n', value: m.n, formula: 'số cặp', unit: '' },
    { key: 'xbar', label: 'x̄', value: m.meanX, formula: 'Σx / n', unit: 'đơn vị của x' },
    { key: 'ybar', label: 'ȳ', value: m.meanY, formula: 'Σy / n', unit: 'đơn vị của y' },
    { key: 'sxx', label: 'Sxx', value: m.sxx, formula: 'Σ(x − x̄)²', unit: 'đơn vị x²' },
    { key: 'sxy', label: 'Sxy', value: m.sxy, formula: 'Σ(x − x̄)(y − ȳ)', unit: 'đơn vị x · y' },
    { key: 'r', label: 'Tương quan r', value: flat ? null : m.r, why: 'y không đổi nên Syy = 0', formula: 'Sxy / √(Sxx·Syy)', unit: 'không có, từ −1 đến 1' },
    { key: 'b', label: 'Hệ số góc b', value: m.slope, formula: 'Sxy / Sxx', unit: 'đơn vị y trên một đơn vị x' },
    { key: 'a', label: 'Hệ số chặn a', value: m.intercept, formula: 'ȳ − b·x̄', unit: 'đơn vị của y' },
    { key: 's', label: 'Sai số chuẩn hồi quy s', value: m.s, formula: '√(SSE / (n − 2))', unit: 'đơn vị của y' }
  ];
}

const F = {
  k: ['k', 'k (số lần thành công)'], n: ['n', 'n (số phép thử)'], p: ['p', 'p (xác suất thành công)'],
  x: ['x', 'x'], a: ['a', 'a (cận dưới)'], b: ['b', 'b (cận trên)'], mu: ['mu', 'μ (trung bình)'], sigma: ['sigma', 'σ (độ lệch chuẩn)'], area: ['area', 'p (diện tích bên trái)']
};
const binomial = ({ n, p, ...rest }) => {
  need(Number.isInteger(n) && n >= 1 && n <= 5000, 'n phải là số nguyên từ 1 đến 5000.');
  need(p >= 0 && p <= 1, 'p phải nằm từ 0 đến 1.');
  Object.values(rest).forEach((v) => need(Number.isInteger(v) && v >= 0 && v <= n, `Số lần thành công phải là số nguyên từ 0 đến ${n}.`));
};
const normal = ({ sigma }) => need(sigma > 0, 'σ phải là số dương.');

/** kind: 'xác suất' | 'mật độ' | 'giá trị'. Mật độ không phải xác suất nên ghi rõ ở kết quả. */
export const DISTRIBUTIONS = [
  { key: 'binom-pmf', label: 'Nhị thức: P(X = k)', fields: [F.k, F.n, F.p], kind: 'xác suất', formula: 'nCk · pᵏ · (1 − p)ⁿ⁻ᵏ', tail: 'đúng một giá trị k', run: (v) => { binomial(v); return binomialPMF(v.k, v.n, v.p); } },
  { key: 'binom-cdf', label: 'Nhị thức: P(X ≤ k)', fields: [F.k, F.n, F.p], kind: 'xác suất', formula: 'Σ P(X = i), i = 0…k', tail: 'đuôi trái, gồm cả k', run: (v) => { binomial(v); return binomialCDF(v.k, v.n, v.p); } },
  { key: 'binom-upper', label: 'Nhị thức: P(X ≥ k)', fields: [F.k, F.n, F.p], kind: 'xác suất', formula: 'Σ P(X = i), i = k…n', tail: 'đuôi phải, gồm cả k', run: (v) => { binomial(v); return binomialCDF(v.n - v.k, v.n, 1 - v.p); } },
  { key: 'norm-pdf', label: 'Chuẩn: mật độ f(x)', fields: [F.x, F.mu, F.sigma], kind: 'mật độ', formula: 'e^(−(x − μ)²/(2σ²)) / (σ√(2π))', tail: 'chiều cao đường cong tại x, không phải xác suất; P(X = x) = 0', run: (v) => { normal(v); return normalPDF(v.x, v.mu, v.sigma); } },
  { key: 'norm-cdf', label: 'Chuẩn: P(X ≤ x)', fields: [F.x, F.mu, F.sigma], kind: 'xác suất', formula: 'Φ((x − μ)/σ)', tail: 'đuôi trái', run: (v) => { normal(v); return normalCDF(v.x, v.mu, v.sigma); } },
  { key: 'norm-upper', label: 'Chuẩn: P(X ≥ x)', fields: [F.x, F.mu, F.sigma], kind: 'xác suất', formula: 'Φ((μ − x)/σ)', tail: 'đuôi phải', run: (v) => { normal(v); return normalCDF(2 * v.mu - v.x, v.mu, v.sigma); } },
  { key: 'norm-between', label: 'Chuẩn: P(a ≤ X ≤ b)', fields: [F.a, F.b, F.mu, F.sigma], kind: 'xác suất', formula: 'Φ((b − μ)/σ) − Φ((a − μ)/σ)', tail: 'phần giữa a và b', run: (v) => { normal(v); need(v.a <= v.b, 'Cận dưới a phải nhỏ hơn hoặc bằng cận trên b.'); return normalCDF(v.b, v.mu, v.sigma) - normalCDF(v.a, v.mu, v.sigma); } },
  { key: 'norm-inv', label: 'Chuẩn: phân vị (tìm x khi biết diện tích)', fields: [F.area, F.mu, F.sigma], kind: 'giá trị', formula: 'x = μ + σ·Φ⁻¹(p)', tail: 'p là diện tích bên trái x; miền 0 < p < 1', run: (v) => { normal(v); need(v.area > 0 && v.area < 1, 'Diện tích p phải lớn hơn 0 và nhỏ hơn 1.'); return v.mu + v.sigma * normalQuantile(v.area); } }
];
export const DIST_BY_KEY = Object.fromEntries(DISTRIBUTIONS.map((d) => [d.key, d]));
