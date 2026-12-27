/** Visual Lens — Chương 5 (5 bài) · Đồng bộ hai chế độ (Khám phá / Tự kiểm tra). */
import { range, select, simulateTrials, createSeededRng } from './core.js';
import { num, pct, note, table, bars, plot } from './svg.js';
import { chiSquarePDF, chiSquareCDF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const meanOf = (v) => sum(v) / v.length;
const sampleVar = (v) => sum(v.map((x) => (x - meanOf(v)) ** 2)) / (v.length - 1);
const n3 = (v) => num(v, 3);
const n4 = (v) => num(v, 4);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const move = (from, to, d = 3) => (same(from, to) ? `giữ nguyên ${num(to, d)}` : `${num(from, d)} → ${num(to, d)}`);

const SCHEMES = {
  equal: ['Phân tầng đều (mỗi ca lấy số mẫu bằng nhau)', () => [1 / 3, 1 / 3, 1 / 3]],
  prop: ['Phân tầng tỷ lệ (lấy mẫu theo đúng W_h)', (W) => W],
  morning: ['Mẫu thuận tiện (chỉ đứng lấy ở ca sáng)', () => [1, 0, 0]]
};

const sampling = {
  id: 'ch05-sampling',
  title: 'Đổi cách lấy mẫu: phân biệt mẫu được chọn với tổng thể',
  intro: 'Ba ca có tỷ trọng tổng thể W_h và tỷ lệ lỗi p_h khác nhau. Đổi cách lấy mẫu để so tỷ trọng trong mẫu với tổng thể.',
  controls: [
    select('scheme', 'Cách lấy mẫu', Object.entries(SCHEMES).map(([k, [t]]) => [k, t]), 'equal'),
    range('w1', 'Tỷ trọng ca sáng (%)', 0, 100, 5, 60),
    range('w2', 'Tỷ trọng ca chiều (%)', 0, 100, 5, 30),
    range('r1', 'Lỗi ca sáng (%)', 0, 20, 1, 2),
    range('r2', 'Lỗi ca chiều (%)', 0, 20, 1, 4),
    range('r3', 'Lỗi ca đêm (%)', 0, 20, 1, 10)
  ],
  model: ({ scheme = 'equal', w1, w2, r1, r2, r3 }) => {
    const w3 = 100 - w1 - w2;
    guard(w3 >= 0, 'Tỷ trọng ca sáng + chiều không vượt 100%.');
    const W = [w1, w2, w3].map((v) => v / 100);
    const rates = [r1, r2, r3].map((v) => v / 100);
    const sw = (SCHEMES[scheme] || SCHEMES.equal)[1](W);
    const weighted = sum(W.map((w, i) => w * rates[i]));
    const raw = meanOf(rates);
    const sampleMean = sum(sw.map((w, i) => w * rates[i]));
    return { W, sw, rates, weighted, raw, sampleMean, bias: sampleMean - weighted };
  },
  view: (r, p, shown) => `${bars(['Sáng', 'Chiều', 'Đêm'].map((l, i) => ({
    label: l,
    value: r.rates[i],
    text: `${pct(r.rates[i], 0)} lỗi`
  })), { label: 'Tỷ lệ lỗi từng ca (kèm tỷ trọng tổng thể vs mẫu được chọn)', max: 0.2 })}
    ${note(`Tỷ trọng tổng thể → trong mẫu: ${['Sáng', 'Chiều', 'Đêm'].map((l, i) => `${l} ${pct(r.W[i], 0)} → ${pct(r.sw[i], 0)}`).join('; ')}.`)}
    ${table(['Ca', 'Tổng thể W_h', 'Trong mẫu', 'Lỗi p_h', 'Đóng góp W_h·p_h'], ['Sáng', 'Chiều', 'Đêm'].map((l, i) => [
      l, num(r.W[i], 2), num(r.sw[i], 2), num(r.rates[i], 2), shown ? n4(r.W[i] * r.rates[i]) : '?'
    ]))}`,
  fields: [
    { key: 'w', label: 'Tỷ lệ lỗi đúng của tổng thể cả ngày (Σ W_h·p_h) = ?', placeholder: 'Ví dụ 0,034 hoặc 3,4%', answer: (r) => r.weighted,
      near: (r) => [[r.sampleMean, 'Đây là trung bình thô trên mẫu đang chọn (bị lệch khi tỷ trọng mẫu khác tổng thể).'], [r.raw, 'Đây là trung bình cộng không trọng số của 3 ca.']] },
    { key: 'raw', label: 'Trung bình thô của mẫu đang chọn = ?', placeholder: 'Ví dụ 0,0533', answer: (r, p) => ((p.scheme || 'equal') === 'equal' ? r.raw : r.sampleMean),
      near: (r) => [[r.weighted, 'Đây là giá trị đã hiệu chỉnh trọng số theo tổng thể.']] }
  ],
  explain: (r) => `Tổng thể Σ W_h·p_h = ${n4(r.weighted)}; trung bình thô trên mẫu = ${n4(r.sampleMean)} (độ chệch ${n4(r.bias)}).`,
  observe: 'Khi đổi sang phân tầng tỷ lệ, độ chệch bằng bao nhiêu? Nếu chỉ lấy ca sáng (mất hẳn 2 ca kia), có gán lại trọng số được không?',
  lab: {
    adjust: (p, key) => {
      if (key === 'w1' && p.w1 + p.w2 > 100) return { ...p, w2: 100 - p.w1 };
      if (key === 'w2' && p.w1 + p.w2 > 100) return { ...p, w1: 100 - p.w2 };
      return p;
    },
    good: (r, p) => p.w1 + p.w2 <= 95 && p.w1 >= 10 && p.r1 !== p.r3 && Math.abs(r.weighted - r.sampleMean) > 0.002,
    task: (r, p) => `Ba ca có tỷ trọng tổng thể (${p.w1}%, ${p.w2}%, ${100 - p.w1 - p.w2}%) và lỗi (${p.r1}%, ${p.r2}%, ${p.r3}%). Đang dùng: ${SCHEMES[p.scheme][0]}.`,
    track: (r) => [
      ['Đúng tổng thể ΣW·p', pct(r.weighted, 2)],
      ['Trung bình mẫu chọn', pct(r.sampleMean, 2)],
      ['Độ chệch chọn mẫu', pct(r.bias, 2)],
      ['TB cộng 3 ca', pct(r.raw, 2)]
    ],
    say: (r, p, before, key) => {
      const line = `Tổng thể = ${pct(r.weighted, 2)}; mẫu (${SCHEMES[p.scheme][0]}) cho ${pct(r.sampleMean, 2)}.`;
      if (!before) return { did: line, why: 'So cột “Tổng thể W_h” với “Trong mẫu” để thấy mẫu có đại diện đúng tỷ trọng không.', mean: '' };
      if (key === 'scheme') return { did: `Đổi cách lấy mẫu: trung bình mẫu ${move(before.r.sampleMean, r.sampleMean, 4)}, còn tham số tổng thể giữ nguyên ${n4(r.weighted)}.`, why: p.scheme === 'prop' ? 'Phân tầng tỷ lệ khớp W_h nên không chệch.' : p.scheme === 'morning' ? 'Mẫu thuận tiện bỏ sót hoàn toàn ca chiều và đêm: không thể cứu bằng trọng số!' : 'Lấy đều 1/3 mỗi ca làm ca đêm (ít sản lượng) bị tính quá nặng.', mean: 'Tăng cỡ mẫu n không khử được thiên lệch do sai khung lấy mẫu.' };
      return { did: `${line} (tổng thể ${move(before.r.weighted, r.weighted, 4)}).`, why: `Đóng góp ba ca: ${r.W.map((w, i) => n4(w * r.rates[i])).join(' + ')} = ${n4(r.weighted)}.`, mean: 'Khi dùng phân tầng đều, bắt buộc nhân lại trọng số W_h của tổng thể.' };
    },
    solve: (r, p) => [
      `Tỷ trọng tổng thể ba ca: W = (${r.W.map((w) => num(w, 2)).join('; ')}).`,
      `Tỷ lệ lỗi tổng thể: Σ W_h·p_h = ${n4(r.weighted)} (${pct(r.weighted, 2)}).`,
      `Trung bình thô trên mẫu (${SCHEMES[p.scheme][0]}): ${n4(r.sampleMean)} (lệch ${n4(r.bias)}).`
    ]
  }
};

const descriptive = {
  id: 'ch05-descriptive',
  title: 'Thêm ngoại lệ: trung bình bị kéo, trung vị đứng vững, s² chia n − 1',
  intro: 'Độ trễ (ms) của 5 lần đo: 10, 12, 12, 14 và giá trị thứ năm bạn kéo để tạo ngoại lệ.',
  controls: [range('x', 'Giá trị thứ năm (ms)', 0, 100, 1, 17)],
  model: ({ x }) => {
    const data = [10, 12, 12, 14, x];
    const sorted = [...data].sort((a, b) => a - b);
    const mean = meanOf(data);
    const ss = sum(data.map((v) => (v - mean) ** 2));
    return { data, sorted, mean, median: sorted[2], ss, s2: sampleVar(data), popVar: ss / data.length };
  },
  view: (r, p, shown) => `${plot({
    x: [0, 100], y: [0, 6], label: 'Dãy 5 điểm đo độ trễ (ms)', xlabel: 'ms', ylabel: 'lần đo',
    points: r.data.map((v, i) => ({ x: v, y: i + 1, cls: i === 4 ? 'c' : 'a' })),
    segments: shown ? [{ x1: r.mean, y1: 0, x2: r.mean, y2: 6, cls: 'c' }, { x1: r.median, y1: 0, x2: r.median, y2: 6, cls: 'a' }] : []
  })}
    ${table(['Đã sắp xếp', ...r.sorted.map((_, i) => `#${i + 1}`)], [
      ['Giá trị (ms)', ...r.sorted],
      ['xᵢ − x̄', ...r.sorted.map((v) => (shown ? num(v - r.mean, 2) : '?'))],
      ['(xᵢ − x̄)²', ...r.sorted.map((v) => (shown ? num((v - r.mean) ** 2, 2) : '?'))]
    ])}
    ${note(shown ? `Đường cam: x̄ = ${num(r.mean, 2)} ms; đường xanh: trung vị = ${num(r.median)} ms. Tổng độ lệch = 0 nên chỉ còn n − 1 = 4 bậc tự do.` : 'Sắp xếp 5 giá trị để tìm số đứng giữa (trung vị), tính x̄ rồi chia SS cho n − 1 = 4.')}`,
  fields: [
    { key: 'mean', share: false, label: 'Trung bình mẫu x̄ (ms) = ?', placeholder: 'Nhập số', answer: (r) => r.mean,
      near: (r) => [[r.median, 'Đây là trung vị (số đứng giữa), không phải trung bình cộng x̄.']] },
    { key: 'median', share: false, label: 'Trung vị (ms) = ?', placeholder: 'Số đứng thứ 3 sau khi sắp xếp', answer: (r) => r.median,
      near: (r) => [[r.mean, 'Đây là trung bình cộng x̄; trung vị là giá trị đứng giữa dãy đã sắp xếp.']] },
    { key: 's2', share: false, label: 'Phương sai mẫu s² (chia n − 1) = ?', placeholder: 'Nhập số (ms²)', answer: (r) => r.s2,
      near: (r) => [[r.popVar, 'Bạn đã chia cho n = 5 (phương sai mô tả tổng thể); phương sai mẫu không chệch phải chia cho n − 1 = 4.'], [Math.sqrt(r.s2), 'Đây là độ lệch chuẩn s = √s², đề đang hỏi phương sai mẫu s².']] }
  ],
  explain: (r) => `x̄ = ${num(r.mean, 2)}, trung vị = ${num(r.median)}, SS = ${num(r.ss, 2)}, s² = SS/4 = ${n3(r.s2)} (chia 5 cho ${n3(r.popVar)}).`,
  observe: 'Kéo điểm thứ năm từ 17 lên 100: trung vị đổi bao nhiêu, còn x̄ và s² tăng gấp mấy lần?',
  lab: {
    good: (r, { x }) => x >= 5 && x <= 90 && x !== 12,
    task: (r, { x }) => `Mẫu 5 quan sát độ trễ (ms): 10, 12, 12, 14, ${x}. Tính x̄, trung vị và s² (chia n − 1).`,
    track: (r) => [['Trung bình x̄', `${num(r.mean, 2)} ms`], ['Trung vị', `${num(r.median)} ms`], ['Tổng bình phương SS', num(r.ss, 2)], ['s² = SS/4', n3(r.s2)]],
    say: (r, p, before) => {
      const line = `Với điểm cuối ${p.x} ms: x̄ = ${num(r.mean, 2)} ms, trung vị = ${num(r.median)} ms, s² = ${n3(r.s2)} ms².`;
      if (!before) return { did: line, why: 'Sắp xếp dãy số để đọc trung vị ở vị trí #3; chia SS cho 4 vì Σ(xᵢ − x̄) = 0 làm mất 1 bậc tự do.', mean: '' };
      return { did: `Đổi điểm thứ năm → x̄ ${move(before.r.mean, r.mean, 2)}, trung vị ${move(before.r.median, r.median, 1)}, s² ${move(before.r.s2, r.s2, 2)}.`, why: 'Trung vị chỉ nhìn thứ tự ở giữa nên kháng ngoại lệ, còn x̄ và s² nhạy mạnh với độ lệch lớn.', mean: 'Khi dữ liệu có ngoại lệ, hãy báo cáo cả trung vị lẫn trung bình kèm giải thích.' };
    },
    solve: (r) => [
      `Dãy sắp xếp: [${r.sorted.join('; ')}] ⇒ trung vị (vị trí #3) = ${num(r.median)} ms.`,
      `Trung bình: x̄ = (${r.data.join(' + ')}) / 5 = ${num(r.mean, 2)} ms.`,
      `SS = Σ(xᵢ − x̄)² = ${num(r.ss, 2)} ⇒ s² = ${num(r.ss, 2)} / (5 − 1) = ${n3(r.s2)} ms².`
    ]
  }
};

const clt = {
  id: 'ch05-clt',
  title: 'Phân phối của X̄: tăng n gấp 4 làm SE giảm một nửa (khác số lần mô phỏng)',
  intro: 'Tổng thể lệch phải (phân phối Mũ, μ = σ). So sánh tác dụng của cỡ mẫu n với số lần lặp mô phỏng.',
  controls: [
    range('sigma', 'σ tổng thể (ms)', 2, 20, 2, 12),
    range('n', 'Cỡ mỗi mẫu n', 1, 100, 1, 64),
    range('reps', 'Số lần lặp mô phỏng', 100, 1000, 100, 400)
  ],
  model: ({ sigma, n, reps }) => {
    const means = simulateTrials(reps, (rng) => meanOf(Array.from({ length: n }, () => -sigma * Math.log(1 - rng()))), createSeededRng(11));
    const lo = 0; const hi = sigma * 2.5;
    const width = (hi - lo) / 15;
    return {
      se: sigma / Math.sqrt(n),
      empiricalSd: Math.sqrt(sampleVar(means)),
      empMean: meanOf(means),
      bins: Array.from({ length: 15 }, (_, i) => ({
        mid: lo + width * (i + 0.5),
        count: means.filter((m) => m >= lo + width * i && (i === 14 ? m <= hi * 10 : m < lo + width * (i + 1))).length
      }))
    };
  },
  view: (r, p, shown) => `${bars(r.bins.map((b) => ({ label: num(b.mid, 1), value: b.count })), { label: `Histogram của ${p.reps} trung bình mẫu X̄ (trục cố định theo σ)`, max: p.reps })}
    ${note(`Trên ${p.reps} mẫu mô phỏng: trung bình của X̄ = ${n3(r.empMean)} ms; SD thực nghiệm = ${shown ? `<strong>${n3(r.empiricalSd)} ms</strong> (SE lý thuyết = σ/√n = <strong>${n3(r.se)} ms</strong>)` : 'đã ẩn trong chế độ Tự kiểm tra'}.`)}`,
  fields: [
    { key: 'se', share: false, label: 'Sai số chuẩn lý thuyết SE(X̄) = σ/√n (ms) = ?', placeholder: 'Nhập số (VD: 1,5)', answer: (r) => r.se,
      near: (r, p) => [[p.sigma / p.n, 'Bạn đã chia σ cho n thay vì √n.'], [p.sigma, 'Đây là độ lệch chuẩn σ của từng quan sát X, chưa chia cho √n.'], [p.sigma / Math.sqrt(p.reps), 'Bạn chia cho căn của số lần mô phỏng thay vì cỡ mẫu n!']] }
  ],
  explain: (r) => `SE lý thuyết = σ/√n = ${n4(r.se)} ms (mô phỏng ra ${n3(r.empiricalSd)} ms — không ép bằng đúng lý thuyết).`,
  observe: 'Thử n = 16 rồi n = 64 với σ = 12: SE giảm từ 3 xuống 1,5. Giữ n cố định rồi tăng số lần lặp từ 100 lên 1000: SE lý thuyết có giảm không?',
  lab: {
    same: ['sigma', 'n'],
    good: (r, { n }) => [4, 9, 16, 25, 36, 49, 64, 81, 100].includes(n),
    task: (r, { sigma, n, reps }) => `Tổng thể độc lập cùng phân phối có σ = ${sigma} ms. Rút mẫu cỡ n = ${n} (mô phỏng lặp ${reps} lần). Tính SE lý thuyết của X̄.`,
    track: (r, p) => [['σ tổng thể (1 điểm X)', `${p.sigma} ms`], ['Cỡ mẫu n', String(p.n)], ['SE lý thuyết σ/√n', `${n3(r.se)} ms`], ['SD thực nghiệm mô phỏng', `${n3(r.empiricalSd)} ms`]],
    say: (r, p, before, key) => {
      const line = `σ = ${p.sigma}, n = ${p.n} ⇒ SE(X̄) = ${p.sigma}/√${p.n} = ${n3(r.se)} ms (mô phỏng ${p.reps} lần cho ${n3(r.empiricalSd)} ms).`;
      if (!before) return { did: line, why: 'Trục ngang cố định giúp thấy rõ đám trung bình mẫu co hẹp quanh μ khi n tăng.', mean: '' };
      if (key === 'reps') return { did: `Đổi số lần mô phỏng lên ${p.reps}: SE lý thuyết giữ nguyên ${n3(r.se)} ms, SD thực nghiệm ${move(before.r.empiricalSd, r.empiricalSd)} ms.`, why: 'Số lần mô phỏng chỉ giúp xấp xỉ phân phối lấy mẫu mượt hơn, không làm mỗi mẫu cỡ n chính xác hơn.', mean: 'Đừng nhầm số lần lặp thí nghiệm với cỡ mẫu n của một mẫu!' };
      return { did: `${line} (SE ${move(before.r.se, r.se)} ms).`, why: 'Theo Var(X̄) = σ²/n (khi độc lập), muốn SE giảm một nửa phải tăng n gấp 4 lần.', mean: 'Nếu các quan sát phụ thuộc dương, σ/√n sẽ đánh giá thấp sai số thực.' };
    },
    solve: (r, { sigma, n }) => [
      `Xác định cỡ mẫu n = ${n} (không dùng số lần lặp mô phỏng) và σ = ${sigma} ms.`,
      `Tính căn bậc hai: √${n} = ${n3(Math.sqrt(n))}.`,
      `SE(X̄) = σ / √n = ${sigma} / ${n3(Math.sqrt(n))} = ${n4(r.se)} ms.`
    ]
  }
};

const PAIRS = [[10, 8], [9, 8], [11, 10]];
const ORDERS = {
  after_before: ['Sau − Trước (Mới − Cũ)', 1],
  before_after: ['Trước − Sau (Cũ − Mới)', -1]
};
const difference = {
  id: 'ch05-difference',
  title: 'Hiệu hai nhóm: ghép cặp đúng đối tượng, đảo chiều hiệu và mẫu độc lập',
  intro: 'Ghép cặp: 3 máy đo trước–sau. Đảo thứ tự trừ để thấy dấu đổi nhưng cặp ghép và SE giữ nguyên.',
  controls: [
    select('design', 'Thiết kế', [['paired', 'Ghép cặp đúng (cùng máy)'], ['shuffle', 'Ghép sai cặp (xáo trộn)'], ['independent', 'Hai mẫu độc lập']]),
    select('order', 'Chiều lấy hiệu', Object.entries(ORDERS).map(([k, [t]]) => [k, t]), 'after_before'),
    range('s1', 'σ nhóm 1 (độc lập)', 1, 20, 1, 5),
    range('s2', 'σ nhóm 2 (độc lập)', 1, 20, 1, 10),
    range('n', 'Cỡ mỗi nhóm (độc lập)', 5, 100, 5, 25)
  ],
  model: ({ design, order = 'after_before', s1, s2, n }) => {
    const sign = (ORDERS[order] || ORDERS.after_before)[1];
    if (design === 'independent') {
      const v1 = (s1 * s1) / n; const v2 = (s2 * s2) / n;
      return { design, sign, v1, v2, mean: sign * -1.3333, se: Math.sqrt(v1 + v2) };
    }
    const after = design === 'shuffle' ? [PAIRS[2][1], PAIRS[0][1], PAIRS[1][1]] : PAIRS.map((p) => p[1]);
    const d = after.map((a, i) => sign * (a - PAIRS[i][0]));
    return { design, sign, after, d, mean: meanOf(d), se: Math.sqrt(sampleVar(d) / d.length) };
  },
  view: (r, p, shown) => (r.design === 'independent'
    ? `${bars([
      { label: 'σ₁²/n', value: r.v1, text: shown ? n3(r.v1) : '' },
      { label: 'σ₂²/n', value: r.v2, text: shown ? n3(r.v2) : '' },
      { label: 'Var(hiệu) = tổng', value: r.v1 + r.v2, text: shown ? n3(r.v1 + r.v2) : '' }
    ], { label: `Hai mẫu độc lập (n = ${p.n}, σ₁ = ${p.s1}, σ₂ = ${p.s2}): phương sai hiệu bằng TỔNG hai phương sai` })}
       ${note(shown ? `SE = √(${n3(r.v1)} + ${n3(r.v2)}) = ${n4(r.se)}.` : 'Cộng hai phương sai trung bình mẫu rồi lấy căn bậc hai.')}`
    : `${plot({
      x: [0, 1], y: [6, 12], label: `Nối cặp Trước → Sau (${ORDERS[p.order || 'after_before'][0]})`, xlabel: 'trước → sau', ylabel: 'giây',
      segments: PAIRS.map(([b], i) => ({ x1: 0.15, y1: b, x2: 0.85, y2: r.after[i], cls: 'a' })),
      points: PAIRS.flatMap(([b], i) => [{ x: 0.15, y: b, cls: 'a' }, { x: 0.85, y: r.after[i], cls: 'c' }])
    })}
       ${table(['Máy', 'Trước', 'Sau', `Hiệu D (${ORDERS[p.order || 'after_before'][0]})`], PAIRS.map(([b], i) => [i + 1, b, r.after[i], shown ? r.d[i] : '?']))}`),
  fields: [
    { key: 'se', share: false, label: 'SE của hiệu trung bình = ?', placeholder: 'Nhập số ≥ 0', answer: (r) => r.se,
      near: (r, p) => (r.design === 'independent'
        ? [[Math.abs(p.s1 - p.s2) / Math.sqrt(p.n), 'Hiệu hai biến độc lập vẫn phải CỘNG phương sai σ₁²/n + σ₂²/n, không trừ!'], [r.v1 + r.v2, 'Đây là phương sai của hiệu, bạn quên lấy căn bậc hai để ra SE.']]
        : [[r.se * Math.sqrt(3), 'Đây là độ lệch chuẩn s_D của các hiệu, chưa chia cho √3.'], [-r.se, 'Sai số chuẩn SE luôn không âm dù đảo chiều lấy hiệu.']]) }
  ],
  explain: (r, p) => (r.design === 'independent'
    ? `SE = √(σ₁²/n + σ₂²/n) = ${n4(r.se)} (đảo chiều trừ không đổi SE).`
    : `D (${ORDERS[p.order || 'after_before'][0]}) = [${r.d.join('; ')}], D̄ = ${n3(r.mean)}, SE = ${n4(r.se)}.`),
  observe: 'Đảo chiều “Sau − Trước” ↔ “Trước − Sau”: D̄ và SE cái nào đổi dấu, cái nào bất biến? Xáo trộn cặp làm hỏng điều gì?',
  lab: {
    good: (r, p) => (p.design === 'independent' ? [5, 25, 100].includes(p.n) : true),
    task: (r, p) => (p.design === 'independent'
      ? `Hai mẫu độc lập cỡ n = ${p.n} mỗi nhóm, σ₁ = ${p.s1}, σ₂ = ${p.s2} (${ORDERS[p.order][0]}). Tính SE của hiệu.`
      : `Ba máy đo Trước [10, 9, 11] và Sau [${r.after.join(', ')}] theo thiết kế “${p.design === 'paired' ? 'ghép đúng cặp' : 'xáo trộn cặp'}”, chiều ${ORDERS[p.order][0]}.`),
    track: (r, p) => [
      ['Thiết kế', p.design === 'independent' ? 'Độc lập' : p.design === 'paired' ? 'Ghép đúng cặp' : 'Xáo cặp'],
      ['Chiều hiệu', ORDERS[p.order || 'after_before'][0]],
      ['Trung bình hiệu', r.design === 'independent' ? 'μ₂ − μ₁' : n3(r.mean)],
      ['Sai số chuẩn SE', n4(r.se)]
    ],
    say: (r, p, before, key) => {
      const line = r.design === 'independent' ? `Hai mẫu độc lập: SE = ${n4(r.se)}.` : `D = [${r.d.join('; ')}], D̄ = ${n3(r.mean)}, SE = ${n4(r.se)}.`;
      if (!before) return { did: line, why: 'Ghép cặp khử chênh lệch nền giữa các máy; mẫu độc lập cộng hai phương sai.', mean: '' };
      if (key === 'order') return { did: `Đảo chiều lấy hiệu: trung bình hiệu đổi dấu (${r.design === 'independent' ? 'đảo dấu' : move(before.r.mean, r.mean)}), còn SE giữ nguyên ${n4(r.se)}.`, why: 'Var(−D) = (−1)²Var(D) = Var(D) nên đảo thứ tự trừ chỉ đổi dấu hiệu chứ không đổi độ bất định SE.', mean: 'Giữ nguyên từng cặp đối tượng khi đảo chiều trừ để diễn giải đúng hướng cải thiện.' };
      return { did: `${line} (SE ${move(before.r.se, r.se, 4)}).`, why: p.design === 'shuffle' ? 'Xáo trộn làm mất tương quan dương cùng máy khiến SE phình to.' : 'Cặp đo trên cùng đối tượng loại bỏ nhiễu nền.', mean: 'Chỉ ghép cặp khi hai số đo gắn với cùng một đơn vị thực nghiệm.' };
    },
    solve: (r, p) => (r.design === 'independent'
      ? [`Tính phương sai từng trung bình: σ₁²/n = ${n3(r.v1)}, σ₂²/n = ${n3(r.v2)}.`, `Cộng hai phương sai rồi lấy căn: SE = √(${n3(r.v1 + r.v2)}) = ${n4(r.se)}.`]
      : [`Tính từng hiệu (${ORDERS[p.order || 'after_before'][0]}): D = [${r.d.join('; ')}] ⇒ D̄ = ${n3(r.mean)}.`, `Độ lệch chuẩn hiệu s_D = ${n4(r.se * Math.sqrt(3))} ⇒ SE = s_D / √3 = ${n4(r.se)}.`])
  }
};

const chiSquare = {
  id: 'ch05-chi-square',
  title: 'Phân phối mẫu của phương sai: Q = (n − 1)s²/σ₀² ~ χ²(n − 1)',
  intro: 'Giả thiết mẫu độc lập từ tổng thể Chuẩn. Đổi n để thấy bậc tự do df = n − 1 và trục χ² cập nhật đồng bộ.',
  controls: [
    range('n', 'Cỡ mẫu n', 3, 30, 1, 12),
    range('s', 'Độ lệch chuẩn mẫu s', 0.5, 8, 0.5, 3),
    range('sigma0', 'Độ lệch chuẩn thiết kế σ₀', 0.5, 8, 0.5, 2)
  ],
  model: ({ n, s, sigma0 }) => {
    guard(n > 1 && sigma0 > 0, 'Cần n > 1 và σ₀ > 0.');
    const df = n - 1;
    const q = (df * s * s) / (sigma0 * sigma0);
    return { df, q, tail: 1 - chiSquareCDF(q, df) };
  },
  view: (r, p, shown) => {
    const hi = Math.max(r.df + 4 * Math.sqrt(2 * r.df), shown ? r.q * 1.15 : r.df * 2.2);
    const peak = chiSquarePDF(Math.max(r.df - 2, 0.5), r.df);
    return `${plot({
      x: [0.01, hi], y: [0, peak * 1.15],
      curves: [{ f: (v) => chiSquarePDF(v, r.df), shade: shown ? [[r.q, hi]] : [] }],
      xlabel: 'χ²', ylabel: 'mật độ',
      label: shown ? `Phân phối χ² với df = ${r.df} (trung bình = ${r.df})` : 'Đường mật độ phân phối χ² theo cỡ mẫu đang chọn',
      segments: shown ? [{ x1: r.q, y1: 0, x2: r.q, y2: peak, cls: 'c' }] : []
    })}
      ${note(shown ? `df = ${r.df}, Q = ${n3(r.q)}, đuôi phải P(χ² > Q) = ${n4(r.tail)}.` : `Cho n = ${p.n}, s = ${num(p.s)}, σ₀ = ${num(p.sigma0)}. Hãy tự tính bậc tự do df và thống kê Q.`)}`;
  },
  fields: [
    { key: 'df', type: 'count', max: () => 30, label: 'Bậc tự do df = ?', placeholder: 'Số nguyên n − 1', answer: (r) => r.df },
    { key: 'q', share: false, label: 'Thống kê Q = (n − 1)s² / σ₀² = ?', placeholder: 'Nhập số', answer: (r) => r.q,
      near: (r, p) => [[(p.n * p.s * p.s) / (p.sigma0 * p.sigma0), 'Bạn đã nhân với n thay vì (n − 1).'], [(r.df * p.s) / p.sigma0, 'Quên bình phương tỷ số (s / σ₀)².']] }
  ],
  explain: (r) => `df = n − 1 = ${r.df}, Q = ${n3(r.q)}. Phân phối χ² cho S² rất nhạy với giả thiết tổng thể Chuẩn.`,
  observe: 'Tăng n khi giữ s = σ₀: cả tâm phân phối χ² (bằng df) và thống kê Q cùng dịch sang phải thế nào?',
  lab: {
    good: (r) => r.q >= 1 && r.q <= 80,
    task: (r, p) => `Mẫu độc lập từ tổng thể Chuẩn: n = ${p.n}, s = ${num(p.s)}, mốc thiết kế σ₀ = ${num(p.sigma0)}. Tính df và Q.`,
    track: (r) => [['Bậc tự do df = n − 1', String(r.df)], ['Tâm E(χ²) = df', String(r.df)], ['Thống kê Q', n3(r.q)], ['Đuôi phải P(χ² > Q)', n4(r.tail)]],
    say: (r, p, before, key) => {
      const line = `n = ${p.n} ⇒ df = ${r.df}; Q = ${r.df}×${num(p.s)}²/${num(p.sigma0)}² = ${n3(r.q)}.`;
      if (!before) return { did: line, why: 'Tổng độ lệch quanh x̄ bằng 0 làm mất 1 bậc tự do nên df = n − 1.', mean: '' };
      if (key === 'n') return { did: `Đổi n → df cập nhật thành ${r.df} (${move(before.r.df, r.df, 0)}), trục χ² và Q (${move(before.r.q, r.q)}) cùng mở rộng.`, why: 'Phân phối χ²(df) có kỳ vọng df và phương sai 2·df nên n tăng làm đường cong dịch phải và bè hơn.', mean: 'Luôn kiểm tra dữ liệu không có ngoại lai nặng trước khi dùng suy luận χ².' };
      return { did: `${line} (Q ${move(before.r.q, r.q)}).`, why: 'Đường cong χ²(df) giữ nguyên vì n không đổi; chỉ vạch thống kê Q dịch chuyển trên trục.', mean: 'Tỷ số phương sai s²/σ₀² được nhân với df = n − 1.' };
    },
    solve: (r, p) => [
      `Bậc tự do: df = n − 1 = ${p.n} − 1 = ${r.df}.`,
      `Thống kê: Q = (n − 1)·s² / σ₀² = ${r.df} × ${num(p.s * p.s, 2)} / ${num(p.sigma0 * p.sigma0, 2)} = ${n3(r.q)}.`
    ]
  }
};

export const CH05_SPECS = [sampling, descriptive, clt, difference, chiSquare];
