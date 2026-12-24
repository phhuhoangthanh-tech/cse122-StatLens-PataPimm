/** Visual Lens — Chương 5 (5 bài). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, note, table, bars, plot } from './svg.js';
import { chiSquarePDF, chiSquareCDF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const meanOf = (v) => sum(v) / v.length;
const sampleVar = (v) => sum(v.map((x) => (x - meanOf(v)) ** 2)) / (v.length - 1);

const sampling = {
  id: 'ch05-sampling',
  title: 'Lấy đều mỗi ca rồi lấy trung bình có đúng không?',
  intro: 'Ba ca có sản lượng khác nhau (W) và tỷ lệ lỗi khác nhau. Mẫu lấy bằng nhau ở mỗi ca.',
  controls: [
    range('w1', 'Tỷ trọng ca sáng (%)', 0, 100, 5, 60), range('w2', 'Tỷ trọng ca chiều (%)', 0, 100, 5, 30),
    range('r1', 'Lỗi ca sáng (%)', 0, 20, 1, 2), range('r2', 'Lỗi ca chiều (%)', 0, 20, 1, 4), range('r3', 'Lỗi ca đêm (%)', 0, 20, 1, 10)
  ],
  model: ({ w1, w2, r1, r2, r3 }) => {
    const w3 = 100 - w1 - w2;
    guard(w3 >= 0, 'Tỷ trọng ca sáng + chiều không vượt 100%.');
    const W = [w1, w2, w3].map((v) => v / 100); const rates = [r1, r2, r3].map((v) => v / 100);
    return { W, rates, weighted: sum(W.map((w, i) => w * rates[i])), raw: meanOf(rates) };
  },
  view: (r, p, shown) => `${bars(['Sáng', 'Chiều', 'Đêm'].map((l, i) => ({ label: `${l} (W=${num(r.W[i])})`, value: r.rates[i], text: num(r.rates[i]) })), { label: 'Tỷ lệ lỗi theo ca' })}
    ${table(['Ca', 'W_h', 'p̂_h', 'W_h · p̂_h'], ['Sáng', 'Chiều', 'Đêm'].map((l, i) => [l, num(r.W[i]), num(r.rates[i]), shown ? num(r.W[i] * r.rates[i], 4) : '?']))}`,
  fields: [
    { key: 'w', label: 'Ước lượng đúng cho cả ngày (có trọng số) = ?', answer: (r) => r.weighted },
    { key: 'raw', label: 'Trung bình cộng thô ba ca = ?', answer: (r) => r.raw }
  ],
  explain: (r) => `p̂_st = Σ W_h·p̂_h = ${num(r.weighted, 4)}; trung bình thô ${num(r.raw, 4)}. Tăng cỡ mẫu không sửa được trọng số sai.`,
  observe: 'Khi nào hai con số trùng nhau? Vì sao mẫu lớn hơn không chữa được sai lệch này?'
};

const descriptive = {
  id: 'ch05-descriptive',
  title: 'Một điểm ngoại lai kéo trung bình bao xa?',
  intro: 'Độ trễ (ms) của 5 lần đo: 10, 12, 12, 14 và một giá trị bạn kéo.',
  controls: [range('x', 'Giá trị thứ năm (ms)', 0, 100, 1, 17)],
  model: ({ x }) => {
    const data = [10, 12, 12, 14, x]; const sorted = [...data].sort((a, b) => a - b);
    const mean = meanOf(data);
    return { data, sorted, mean, median: sorted[2], ss: sum(data.map((v) => (v - mean) ** 2)), s2: sampleVar(data) };
  },
  view: (r, p, shown) => `${plot({ x: [0, 100], y: [0, 6], label: 'Dãy điểm số liệu', xlabel: 'ms', ylabel: 'thứ tự đo', points: r.data.map((v, i) => ({ x: v, y: i + 1 })), segments: shown ? [{ x1: r.mean, y1: 0, x2: r.mean, y2: 6, cls: 'c' }] : [] })}
    ${table(['Sắp xếp', ...r.sorted.map((_, i) => `#${i + 1}`)], [['Giá trị', ...r.sorted], ['Độ lệch', ...r.sorted.map((v) => (shown ? num(v - r.mean, 2) : '?'))]])}
    ${shown ? note('Tổng các độ lệch bằng 0 nên chỉ 4 độ lệch là tự do: vì vậy s² chia cho n − 1.') : ''}`,
  fields: [
    { key: 'mean', label: 'Trung bình x̄ = ?', answer: (r) => r.mean },
    { key: 'median', label: 'Trung vị = ?', answer: (r) => r.median },
    { key: 's2', label: 'Phương sai mẫu s² = ?', answer: (r) => r.s2 }
  ],
  explain: (r) => `x̄ = ${num(r.mean, 2)}, trung vị (giá trị đứng giữa dãy đã sắp) = ${num(r.median)}, SS = ${num(r.ss, 2)}, s² = SS/4 = ${num(r.s2, 3)}.`,
  observe: 'Kéo giá trị thứ năm lên 100: trung bình và trung vị phản ứng khác nhau thế nào?'
};

const clt = {
  id: 'ch05-clt',
  title: 'Trung bình của n quan sát ổn định hơn từng quan sát',
  intro: 'Tổng thể lệch phải (phân phối mũ, trung bình = độ lệch chuẩn = σ). Lặp lại việc lấy mẫu nhiều lần và vẽ các trung bình.',
  controls: [range('sigma', 'σ tổng thể', 1, 20, 1, 12), range('n', 'Cỡ mỗi mẫu n', 1, 100, 1, 64), range('reps', 'Số lần lấy mẫu', 100, 1000, 100, 400)],
  model: ({ sigma, n, reps }) => {
    const means = simulateTrials(reps, (rng) => meanOf(Array.from({ length: n }, () => -sigma * Math.log(1 - rng()))), createSeededRng(11));
    const lo = Math.max(0, sigma - (4 * sigma) / Math.sqrt(n)); const hi = sigma + (4 * sigma) / Math.sqrt(n);
    const width = (hi - lo) / 15;
    return { se: sigma / Math.sqrt(n), empiricalSd: Math.sqrt(sampleVar(means)), bins: Array.from({ length: 15 }, (_, i) => ({ mid: lo + width * (i + 0.5), count: means.filter((m) => m >= lo + width * i && m < lo + width * (i + 1)).length })) };
  },
  view: (r, p, shown) => `${bars(r.bins.map((b) => ({ label: num(b.mid, 1), value: b.count })), { label: 'Phân phối các trung bình mẫu' })}
    ${note(`Độ lệch chuẩn của ${p.reps} trung bình mô phỏng: ${shown ? `<strong>${num(r.empiricalSd, 3)}</strong> (lý thuyết SE = ${num(r.se, 3)})` : 'bấm Kiểm chứng để xem'}.`)}`,
  fields: [{ key: 'se', label: 'SE lý thuyết của trung bình mẫu = ?', answer: (r) => r.se }],
  explain: (r) => `SE = σ/√n = ${num(r.se, 4)}. Tăng số lần lặp chỉ làm hình mịn hơn, không làm SE nhỏ đi; chỉ n mới làm được.`,
  observe: 'Phân biệt tác dụng của n và của số lần lấy mẫu. Hình dạng thay đổi ra sao khi n tăng từ 1?'
};

const PAIRS = [[10, 8], [9, 8], [11, 10]];
const difference = {
  id: 'ch05-difference',
  title: 'Cùng máy đo trước–sau, hay hai nhóm khác nhau?',
  intro: 'Ghép cặp: ba máy, đo trước và sau tối ưu. Độc lập: hai nhóm máy khác nhau, có σ riêng.',
  controls: [
    select('design', 'Thiết kế', [['paired', 'Ghép cặp (cùng máy)'], ['shuffle', 'Ghép sai cặp (xáo trộn)'], ['independent', 'Hai mẫu độc lập']]),
    range('s1', 'σ nhóm 1 (độc lập)', 1, 20, 1, 5), range('s2', 'σ nhóm 2 (độc lập)', 1, 20, 1, 10), range('n', 'Cỡ mỗi nhóm (độc lập)', 5, 100, 5, 25)
  ],
  model: ({ design, s1, s2, n }) => {
    if (design === 'independent') return { design, se: Math.sqrt((s1 * s1) / n + (s2 * s2) / n) };
    const after = design === 'shuffle' ? [PAIRS[2][1], PAIRS[0][1], PAIRS[1][1]] : PAIRS.map((p) => p[1]);
    const d = after.map((a, i) => a - PAIRS[i][0]);
    return { design, after, d, mean: meanOf(d), se: Math.sqrt(sampleVar(d) / d.length) };
  },
  view: (r, p, shown) => (r.design === 'independent'
    ? note(`Hai nhóm độc lập, mỗi nhóm n = ${p.n}: σ₁ = ${p.s1}, σ₂ = ${p.s2}. Phương sai của hiệu là TỔNG hai phương sai trung bình.`)
    : `${plot({ x: [0, 1], y: [6, 12], label: 'Nối số đo trước và sau của từng máy', xlabel: 'trước → sau', ylabel: 'thời gian', segments: PAIRS.map(([b], i) => ({ x1: 0.15, y1: b, x2: 0.85, y2: r.after[i] })), points: PAIRS.flatMap(([b], i) => [{ x: 0.15, y: b }, { x: 0.85, y: r.after[i], cls: 'c' }]) })}
       ${table(['Máy', 'Trước', 'Sau', 'D = sau − trước'], PAIRS.map(([b], i) => [i + 1, b, r.after[i], shown ? r.d[i] : '?']))}`),
  fields: [{ key: 'se', label: 'SE của hiệu trung bình = ?', answer: (r) => r.se }],
  explain: (r) => (r.design === 'independent' ? `SE = √(σ₁²/n + σ₂²/n) = ${num(r.se, 4)}.` : `D = [${r.d.join('; ')}], x̄_D = ${num(r.mean, 3)}, SE = s_D/√3 = ${num(r.se, 4)}.`),
  observe: 'Xáo trộn cặp làm SE đổi thế nào? Vì sao chỉ được ghép khi cùng một đối tượng?'
};

const chiSquare = {
  id: 'ch05-chi-square',
  title: 'Độ ổn định của dây chuyền: phân phối χ²',
  intro: 'Giả thiết tổng thể Chuẩn. Q = (n−1)s²/σ₀². Vùng tô là phần lớn hơn Q quan sát.',
  controls: [range('n', 'Cỡ mẫu n', 3, 30, 1, 12), range('s', 'Độ lệch chuẩn mẫu s', 0.5, 8, 0.5, 3), range('sigma0', 'Độ lệch chuẩn thiết kế σ₀', 0.5, 8, 0.5, 2)],
  model: ({ n, s, sigma0 }) => {
    guard(n > 1 && sigma0 > 0, 'Cần n > 1 và σ₀ > 0.');
    const df = n - 1; const q = (df * s * s) / (sigma0 * sigma0);
    return { df, q, tail: 1 - chiSquareCDF(q, df) };
  },
  view: (r, p, shown) => {
    const hi = Math.max(r.df + 4 * Math.sqrt(2 * r.df), r.q * 1.1);
    const peak = chiSquarePDF(Math.max(r.df - 2, 0.5), r.df);
    return `${plot({ x: [0.01, hi], y: [0, peak * 1.15], curves: [{ f: (v) => chiSquarePDF(v, r.df), shade: shown ? [[r.q, hi]] : [] }], xlabel: 'χ²', ylabel: 'mật độ', label: `Phân phối χ² với ${r.df} bậc tự do`, segments: shown ? [{ x1: r.q, y1: 0, x2: r.q, y2: peak, cls: 'c' }] : [] })}
      ${note(shown ? `Đuôi phải P(χ² > Q) = ${num(r.tail, 4)}.` : 'Tính Q và bậc tự do trước.')}`;
  },
  fields: [{ key: 'df', label: 'Bậc tự do = ?', answer: (r) => r.df }, { key: 'q', label: 'Q = (n−1)s²/σ₀² = ?', answer: (r) => r.q }],
  explain: (r) => `df = n − 1 = ${r.df}, Q = ${num(r.q, 3)}. Công thức phân phối này cần tổng thể Chuẩn, không được dùng cho dữ liệu lệch mạnh.`,
  observe: 'Vì sao mất một bậc tự do? Tăng s làm Q dịch về phía nào và đuôi phải thay đổi ra sao?'
};

export const CH05_SPECS = [sampling, descriptive, clt, difference, chiSquare];
