/** Visual Lens — Chương 7 (5 bài). */
import { range, select } from './core.js';
import { num, note, table, bars, plot } from './svg.js';
import { binomialPMF, normalPDF, normalCDF, studentTPDF, studentTCDF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const upTo = (n) => Array.from({ length: n + 1 }, (_, i) => i);
const TAILS = [['left', 'H₁: nhỏ hơn (đuôi trái)'], ['right', 'H₁: lớn hơn (đuôi phải)'], ['two', 'H₁: khác (hai phía)']];
const tailP = (stat, cdf, tail) => ({ left: cdf(stat), right: 1 - cdf(stat), two: 2 * Math.min(cdf(stat), 1 - cdf(stat)) }[tail]);
const tailShade = (stat, tail, lim) => ({ left: [[-lim, stat]], right: [[stat, lim]], two: [[-lim, -Math.abs(stat)], [Math.abs(stat), lim]] }[tail]);
const DECIDE = { key: 'd', type: 'choice', label: 'Quyết định ở α = 0,05', options: [['reject', 'Bác bỏ H₀'], ['keep', 'Chưa đủ bằng chứng bác bỏ H₀']], answer: (r) => (r.pValue <= 0.05 ? 'reject' : 'keep') };
const curvePlot = (pdf, stat, tail, shown, label) => {
  const lim = Math.max(4, Math.abs(stat) * 1.15);
  return plot({ x: [-lim, lim], y: [0, 0.45], label, xlabel: 'thống kê kiểm định', ylabel: 'mật độ khi H₀ đúng',
    curves: [{ f: pdf, shade: shown ? tailShade(stat, tail, lim) : [] }], segments: shown ? [{ x1: stat, y1: 0, x2: stat, y2: 0.4, cls: 'c' }] : [] });
};

const logic = {
  id: 'ch07-hypothesis-logic',
  title: 'Hiếm đến mức nào nếu H₀ đúng?',
  intro: 'Tung đồng xu n lần, H₀: p = 0,5 và H₁: p > 0,5 (chọn trước khi xem). Cột đậm: kết quả cực đoan ít nhất bằng quan sát.',
  controls: [range('n', 'Số lần tung n', 3, 20, 1, 5), range('k', 'Số lần ra ngửa quan sát', 0, 20, 1, 5), range('p1', 'p thật giả định để tính lực kiểm định', 0.5, 0.95, 0.05, 0.8)],
  model: ({ n, k, p1, alpha = 0.05 }) => {
    guard(k <= n, 'Số lần ngửa không vượt số lần tung.');
    const pmf = upTo(n).map((x) => binomialPMF(x, n, 0.5));
    const tail = (list, from) => sum(list.filter((_, x) => x >= from));
    const critical = upTo(n).find((c) => tail(pmf, c) <= alpha);
    const alt = upTo(n).map((x) => binomialPMF(x, n, p1));
    const typeI = critical === undefined ? 0 : tail(pmf, critical);
    const power = critical === undefined ? 0 : tail(alt, critical);
    return { pmf, pValue: tail(pmf, k), critical: critical ?? null, typeI, power, beta: 1 - power };
  },
  view: (r, { n, k, p1 }, shown) => `${note(`Quan sát ${k}/${n} mặt ngửa. p thật giả định cho lực kiểm định: ${num(p1)}.`)}${bars(r.pmf.map((v, x) => ({ label: String(x), value: v, cls: x >= k ? 'a' : 'd', text: shown ? num(v, 3) : '' })), { label: `Phân phối số lần ngửa khi H₀ đúng, n = ${n}` })}
    ${shown ? table(['Miền bác bỏ (α = 0,05)', 'P(sai lầm loại I)', 'Lực kiểm định', 'β'], [[r.critical === null ? 'rỗng' : `X ≥ ${r.critical}`, num(r.typeI, 5), num(r.power, 4), num(r.beta, 4)]]) : note('p-value là diện tích cột đậm; miền bác bỏ được định trước theo α.')}`,
  fields: [{ key: 'p', label: 'p-value = ?', answer: (r) => r.pValue }, DECIDE],
  explain: (r) => `p-value = ${num(r.pValue, 5)}. P(sai lầm loại I) thực tế ${num(r.typeI, 5)} ≤ α. p-value không phải P(H₀ đúng).`,
  observe: 'Tăng n hoặc tăng p thật: lực kiểm định đổi thế nào? α và β khác nhau ở điều kiện nào?'
};

const oneMean = {
  id: 'ch07-one-mean',
  title: 'Máy đóng gói thiếu, hay chỉ là dao động mẫu?',
  intro: 'H₀: μ = 250 g. Đổi số liệu mẫu và hướng đối thuyết (phải chọn trước khi xem dữ liệu).',
  controls: [range('mean', 'x̄ (g)', 247, 253, 0.125, 248.625), range('s', 's (g)', 0.25, 4, 0.001, 0.831), range('n', 'n', 2, 60, 1, 16), select('tail', 'Đối thuyết', TAILS)],
  model: ({ mean, s, n, tail, mu0 = 250 }) => {
    guard(n > 1 && s > 0, 'Cần n ≥ 2 và s > 0.');
    const se = s / Math.sqrt(n); const t = (mean - mu0) / se; const df = n - 1;
    return { se, t, df, pValue: tailP(t, (v) => studentTCDF(v, df), tail) };
  },
  view: (r, { tail, mean, s, n }, shown) => `${note(`x̄ = ${num(mean)} g, s = ${num(s)} g, n = ${n}. ${TAILS.find(([v]) => v === tail)[1]}.`)}${curvePlot((v) => studentTPDF(v, r.df), r.t, tail, shown, `Phân phối t, df = ${r.df}`)}${note(shown ? `t = ${num(r.t)}, p-value = ${r.pValue < 0.0001 ? r.pValue.toExponential(2) : num(r.pValue, 4)}.` : 'Tính SE và t trước.')}`,
  fields: [{ key: 'se', label: 'SE = ?', answer: (r) => r.se }, { key: 't', label: 't = ?', answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } }, DECIDE],
  explain: (r) => `t = (x̄ − 250)/SE = ${num(r.t)} với df = ${r.df}.`,
  observe: 'Giữ x̄, tăng s hoặc giảm n: kết luận có đổi không? Ý nghĩa thống kê khác thực tiễn ở đâu?'
};

const DIFFS = [1, 2, 3, 4, 5];
const twoMeans = {
  id: 'ch07-two-means',
  title: 'Ghép cặp hay độc lập: cùng hiệu trung bình, kết luận khác',
  intro: 'Ghép cặp: 5 bài kiểm thử có hiệu D = 1, 2, 3, 4, 5. Độc lập: coi hai cột là hai nhóm khác nhau (Welch).',
  controls: [
    select('design', 'Thiết kế', [['paired', 'Ghép cặp'], ['welch', 'Hai mẫu độc lập (Welch)']]),
    range('s1', 's nhóm 1 (độc lập)', 1, 20, 1, 8), range('s2', 's nhóm 2 (độc lập)', 1, 20, 1, 9), range('n', 'n mỗi nhóm (độc lập)', 2, 60, 1, 5)
  ],
  model: ({ design, s1, s2, n }) => {
    const mean = sum(DIFFS) / DIFFS.length;
    if (design === 'paired') {
      const variance = sum(DIFFS.map((d) => (d - mean) ** 2)) / (DIFFS.length - 1);
      const se = Math.sqrt(variance / DIFFS.length); const t = mean / se; const df = DIFFS.length - 1;
      return { design, mean, se, t, df, pValue: tailP(t, (v) => studentTCDF(v, df), 'two') };
    }
    const v1 = (s1 * s1) / n; const v2 = (s2 * s2) / n; const se = Math.sqrt(v1 + v2);
    const df = (v1 + v2) ** 2 / (v1 ** 2 / (n - 1) + v2 ** 2 / (n - 1));
    return { design, mean, se, t: mean / se, df, pValue: tailP(mean / se, (v) => studentTCDF(v, df), 'two') };
  },
  view: (r, p, shown) => `${r.design === 'paired' ? table(['Bài', ...DIFFS.map((_, i) => i + 1)], [['D', ...DIFFS]]) : note(`Hiệu trung bình vẫn là ${num(r.mean)}; SE = √(s₁²/n + s₂²/n).`)}
    ${curvePlot((v) => studentTPDF(v, r.df), r.t, 'two', shown, 'Phân phối t dưới H₀: hiệu bằng 0')}
    ${note(shown ? `df = ${num(r.df, 1)}, t = ${num(r.t)}, p (hai phía) = ${num(r.pValue, 4)}.` : 'H₁: hiệu khác 0.')}`,
  fields: [{ key: 'se', label: 'SE của hiệu = ?', answer: (r) => r.se }, { key: 't', label: 't = ?', answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } }, DECIDE],
  explain: (r) => `SE = ${num(r.se, 4)}, t = ${num(r.t, 4)}, p = ${num(r.pValue, 4)}. Thiết kế quyết định công thức, không chọn theo p đẹp hơn.`,
  observe: 'Vì sao ghép cặp thường cho SE nhỏ hơn? Điều gì sai nếu ghép ngẫu nhiên hai nhóm độc lập?'
};

const oneProportion = {
  id: 'ch07-one-proportion',
  title: 'Đạt cam kết 90% chưa? Xấp xỉ và tính chính xác',
  intro: 'H₀: p = p₀, H₁: p < p₀. So p-value xấp xỉ chuẩn với p-value nhị thức chính xác.',
  controls: [range('n', 'Số yêu cầu n', 20, 300, 5, 100), range('x', 'Số thành công x', 0, 300, 1, 85), range('p0', 'Cam kết p₀', 0.5, 0.95, 0.05, 0.9)],
  model: ({ n, x, p0 }) => {
    guard(x <= n, 'x không vượt n.');
    guard(p0 > 0 && p0 < 1, 'p₀ phải nằm trong (0, 1).');
    const z = (x / n - p0) / Math.sqrt((p0 * (1 - p0)) / n);
    return { z, pValue: normalCDF(z), exact: sum(upTo(x).map((k) => binomialPMF(k, n, p0))), adequate: n * p0 >= 5 && n * (1 - p0) >= 5 };
  },
  view: (r, p, shown) => `${note(`Quan sát p̂ = ${p.x}/${p.n}; cam kết p₀ = ${num(p.p0)}.`)}${curvePlot((v) => normalPDF(v, 0, 1), r.z, 'left', shown, 'Xấp xỉ chuẩn dưới H₀')}
    ${shown ? table(['z', 'p xấp xỉ chuẩn', 'p nhị thức chính xác'], [[num(r.z, 4), num(r.pValue, 4), num(r.exact, 4)]]) : note('Tính z bằng sai số chuẩn theo p₀.')}
    ${r.adequate ? '' : note('n·p₀ hoặc n(1−p₀) nhỏ hơn 5: không dùng xấp xỉ chuẩn.')}
    ${shown && (r.pValue <= 0.05) !== (r.exact <= 0.05) ? note('<strong>Hai cách cho kết luận khác nhau:</strong> p sát ngưỡng α, cần báo cáo kết quả chính xác.') : ''}`,
  fields: [
    { key: 'z', label: 'z = (p̂ − p₀)/√(p₀(1−p₀)/n) = ?', answer: (r) => r.z, tolerance: { abs: 0.01, rel: 0.005 } },
    { ...DECIDE, label: 'Quyết định ở α = 0,05 theo xấp xỉ chuẩn' }
  ],
  explain: (r) => `z = ${num(r.z, 4)}; p xấp xỉ ${num(r.pValue, 4)}, p chính xác ${num(r.exact, 4)}.`,
  observe: 'Với 85/100 và p₀ = 0,9, hai p-value nằm hai bên α. Bạn sẽ viết kết luận thế nào cho trung thực?'
};

const ab = {
  id: 'ch07-ab',
  title: 'Giao diện B có đáng triển khai?',
  intro: 'Chia ngẫu nhiên người dùng vào A và B. H₀: p_A = p_B, H₁: khác nhau.',
  controls: [range('n1', 'Người dùng A', 50, 2000, 50, 200), range('x1', 'Chuyển đổi A', 0, 600, 1, 40), range('n2', 'Người dùng B', 50, 2000, 50, 200), range('x2', 'Chuyển đổi B', 0, 600, 1, 54)],
  model: ({ n1, x1, n2, x2 }) => {
    guard(x1 <= n1 && x2 <= n2, 'Số chuyển đổi không vượt số người dùng.');
    const p1 = x1 / n1; const p2 = x2 / n2; const pool = (x1 + x2) / (n1 + n2);
    const sePool = Math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2));
    guard(sePool > 0, 'Tỷ lệ gộp bằng 0 hoặc 1: không lập được thống kê z.');
    const z = (p2 - p1) / sePool;
    const seCi = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
    return { p1, p2, pool, diff: p2 - p1, z, pValue: tailP(z, normalCDF, 'two'), ci: [p2 - p1 - 1.96 * seCi, p2 - p1 + 1.96 * seCi] };
  },
  view: (r, p, shown) => `${bars([{ label: 'A', value: r.p1, text: num(r.p1) }, { label: 'B', value: r.p2, text: num(r.p2), cls: 'c' }], { label: 'Tỷ lệ chuyển đổi hai nhóm', max: Math.max(r.p1, r.p2, 0.05) })}
    ${shown ? table(['Δ = p_B − p_A', 'z', 'p (hai phía)', 'KTC 95% của Δ (không gộp)'], [[num(r.diff, 4), num(r.z), num(r.pValue, 4), `[${num(r.ci[0], 4)}; ${num(r.ci[1], 4)}]`]]) : note('Kiểm định dùng tỷ lệ gộp; khoảng tin cậy thì không gộp.')}`,
  fields: [{ key: 'pool', label: 'Tỷ lệ gộp = ?', answer: (r) => r.pool }, { key: 'z', label: 'z = ?', answer: (r) => r.z, tolerance: { abs: 0.01, rel: 0.005 } }, DECIDE],
  explain: (r) => `p_pool = ${num(r.pool, 4)}, z = ${num(r.z)}, p = ${num(r.pValue, 4)}. Ngưỡng hiệu ứng đáng triển khai phải đặt trước.`,
  observe: 'Giữ tỷ lệ, tăng cỡ nhóm lên 2.000: p và độ lớn Δ đổi thế nào? Cái nào quyết định triển khai?'
};

export const CH07_SPECS = [logic, oneMean, twoMeans, oneProportion, ab];
