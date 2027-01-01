/** Visual Lens — Chương 7 (5 bài) với thí nghiệm hai chế độ Khám phá / Tự kiểm tra. */
import { range, select } from './core.js';
import { num, note, table, bars, plot } from './svg.js';
import { binomialPMF, normalPDF, normalCDF, studentTPDF, studentTCDF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const upTo = (n) => Array.from({ length: n + 1 }, (_, i) => i);
const n3 = (v) => num(v, 3);
const n4 = (v) => num(v, 4);
const move = (from, to, digits = 4) => (Math.abs(from - to) < 1e-12 ? `giữ nguyên ${num(to, digits)}` : `đổi ${num(from, digits)} → ${num(to, digits)}`);
const ALPHAS = [['0.01', '0,01'], ['0.05', '0,05'], ['0.10', '0,10']];
const DESIGNS = { paired: 'Ghép cặp', welch: 'Welch (hai mẫu độc lập)', pooled: 'Pooled (hai mẫu độc lập)' };
const pv = (v) => (v < 0.0001 ? v.toExponential(2).replace('.', ',').replace(/e-(\d+)/, (_, k) => ` × 10⁻${[...k].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`) : num(v, 4));
const TAILS = [['left', 'H₁: nhỏ hơn (đuôi trái)'], ['right', 'H₁: lớn hơn (đuôi phải)'], ['two', 'H₁: khác (hai phía)']];
const tailP = (stat, cdf, tail) => ({ left: cdf(stat), right: 1 - cdf(stat), two: 2 * Math.min(cdf(stat), 1 - cdf(stat)) }[tail]);
const tailShade = (stat, tail, lim) => ({ left: [[-lim, stat]], right: [[stat, lim]], two: [[-lim, -Math.abs(stat)], [Math.abs(stat), lim]] }[tail]);
const DECIDE = {
  key: 'd', type: 'choice', label: 'Quyết định theo α đã định trước',
  options: [['reject', 'Bác bỏ H₀'], ['keep', 'Chưa đủ bằng chứng bác bỏ H₀']],
  answer: (r, p) => (r.pValue <= Number(p.alpha || 0.05) ? 'reject' : 'keep')
};
const curvePlot = (pdf, stat, tail, shown, label) => {
  const lim = Math.max(4, Math.abs(stat) * 1.15);
  return plot({
    x: [-lim, lim], y: [0, 0.45], label, xlabel: 'thống kê kiểm định', ylabel: 'mật độ khi H₀ đúng',
    curves: [{ f: pdf, shade: shown ? tailShade(stat, tail, lim) : [] }],
    segments: shown ? [{ x1: stat, y1: 0, x2: stat, y2: 0.4, cls: 'c' }] : []
  });
};

const logic = {
  id: 'ch07-hypothesis-logic',
  title: 'Hiếm đến mức nào nếu H₀ đúng?',
  intro: 'Tung đồng xu n lần, H₀: p = 0,5 và H₁: p > 0,5 (chọn α trước khi xem dữ liệu).',
  controls: [
    range('n', 'Số lần tung n', 3, 20, 1, 5),
    range('k', 'Số lần ra ngửa quan sát', 0, 20, 1, 5),
    select('alpha', 'Mức ý nghĩa α (định trước)', ALPHAS, '0.05'),
    range('p1', 'p thật giả định cho lực kiểm định', 0.5, 0.95, 0.05, 0.8)
  ],
  model: ({ n, k, alpha = '0.05', p1 }) => {
    guard(k <= n, 'Số lần ngửa không vượt số lần tung.');
    const a = Number(alpha);
    const pmf = upTo(n).map((x) => binomialPMF(x, n, 0.5));
    const tail = (list, from) => sum(list.filter((_, x) => x >= from));
    const critical = upTo(n).find((c) => tail(pmf, c) <= a);
    const alt = upTo(n).map((x) => binomialPMF(x, n, p1));
    const typeI = critical === undefined ? 0 : tail(pmf, critical);
    const power = critical === undefined ? 0 : tail(alt, critical);
    return { pmf, alpha: a, pValue: tail(pmf, k), critical: critical ?? null, typeI, power, beta: 1 - power };
  },
  view: (r, { n, k, p1 }, shown, opts = {}) => {
    if (opts.view === 'table') {
      return table(['Số ngửa x', 'P(X = x | H₀)', 'Đuôi P(X ≥ x | H₀)'],
        r.pmf.map((v, x) => [String(x), shown ? num(v, 5) : '?', shown && x >= k ? n4(sum(r.pmf.slice(x))) : '?']));
    }
    return `${note(`Quan sát ${k}/${n} mặt ngửa · α = ${num(r.alpha, 2)} · p thật giả định = ${num(p1, 2)}.`)}
      ${bars(r.pmf.map((v, x) => ({ label: String(x), value: v, cls: shown && x >= k ? 'a' : 'd', text: shown ? n3(v) : '' })), { label: `Phân phối số lần ngửa khi H₀ đúng, n = ${n}` })}
      ${shown ? table(['Miền bác bỏ', 'P(sai lầm loại I)', 'Lực kiểm định', 'β', 'p-value'],
        [[r.critical === null ? 'rỗng' : `X ≥ ${r.critical}`, num(r.typeI, 5), n4(r.power), n4(r.beta), num(r.pValue, 5)]])
        : note('p-value = tổng xác suất P(X ≥ k | H₀ đúng), tính theo số quan sát và độc lập với α.')}`;
  },
  fields: [{ key: 'p', label: 'p-value = ?', answer: (r) => r.pValue }, DECIDE],
  explain: (r) => `p-value = ${num(r.pValue, 5)}. Miền bác bỏ cho P(sai lầm loại I) = ${num(r.typeI, 5)} ≤ α. p-value không phải P(H₀ đúng).`,
  observe: 'Đổi α giữa 0,01 – 0,05 – 0,10: miền bác bỏ đổi thế nào trong khi p-value giữ nguyên?',
  lab: {
    views: [['pmf', 'Biểu đồ cột H₀'], ['table', 'Bảng phân phối']],
    adjust: (p, key) => (key === 'n' && p.k > p.n ? { ...p, k: p.n } : p),
    say: (r, p, before, key) => {
      const line = `p-value = ${num(r.pValue, 5)} (miền bác bỏ ${r.critical === null ? 'rỗng' : `X ≥ ${r.critical}`}).`;
      if (!before) return { did: line, why: 'Đặt α trước để chốt miền bác bỏ; p-value đo độ hiếm của mẫu dưới H₀.', mean: '' };
      if (key === 'alpha') {
        return {
          did: `Đổi α → ${num(r.alpha, 2)}: miền bác bỏ đổi thành ${r.critical === null ? 'rỗng' : `X ≥ ${r.critical}`}, còn p-value vẫn giữ nguyên ${num(r.pValue, 5)}.`,
          why: 'α chỉ dời ngưỡng quyết định và xác suất sai lầm loại I/II; cùng bộ (n, k) dưới H₀ thì p-value không đổi.',
          mean: 'Không bao giờ được nâng α sau khi nhìn thấy p-value.'
        };
      }
      return {
        did: `${line} (p-value ${move(before.r.pValue, r.pValue, 5)}).`,
        why: key === 'p1' ? 'p thật giả định chỉ đổi lực kiểm định (1 − β) chứ không ảnh hưởng p-value dưới H₀.' : 'Khi tăng n hoặc giảm p₁, đánh đổi α và β thay đổi tương ứng.',
        mean: 'p-value là P(dữ liệu cực đoan ≥ quan sát | H₀ đúng), KHÔNG phải xác suất H₀ đúng.'
      };
    },
    track: (r, p) => [
      ['Quan sát k / n', `${p.k} / ${p.n}`],
      ['Mức ý nghĩa α', num(r.alpha, 2)],
      ['p-value (H₀ đúng)', num(r.pValue, 5)],
      ['Miền bác bỏ', r.critical === null ? 'rỗng' : `X ≥ ${r.critical}`],
      ['Lực kiểm định (1 − β)', n4(r.power)]
    ],
    task: (r, p) => `Tung đồng xu n = ${p.n} lần, H₀: p = 0,5, H₁: p > 0,5, đã chốt α = ${num(r.alpha, 2)}. Quan sát k = ${p.k} ngửa. Tính p-value và quyết định.`,
    solve: (r, p) => [
      `p-value = Σ_{x=${p.k}}^{${p.n}} C(${p.n}, x)·0,5^${p.n} = ${num(r.pValue, 5)}`,
      `So p-value với α = ${num(r.alpha, 2)} (p-value độc lập với α) → ${r.pValue <= r.alpha ? 'Bác bỏ H₀' : 'Chưa đủ bằng chứng bác bỏ H₀'}`
    ],
    good: (r, p) => p.k <= p.n && p.n >= 4 && p.n <= 10 && p.k >= Math.ceil(p.n * 0.6),
    same: ['n', 'k', 'alpha']
  }
};

const oneMean = {
  id: 'ch07-one-mean',
  title: 'Máy đóng gói thiếu, hay chỉ là dao động mẫu?',
  intro: 'H₀: μ = 250 g. Đổi số liệu mẫu và hướng đối thuyết (phải chọn trước khi xem dữ liệu).',
  controls: [
    range('mean', 'x̄ (g)', 247, 253, 0.125, 248.625),
    range('s', 's (g)', 0.25, 4, 0.001, 0.831),
    range('n', 'n', 2, 60, 1, 16),
    select('tail', 'Đối thuyết H₁', TAILS, 'left'),
    select('alpha', 'Mức ý nghĩa α', ALPHAS, '0.05')
  ],
  model: ({ mean, s, n, tail, alpha = '0.05', mu0 = 250 }) => {
    guard(n > 1 && s > 0, 'Cần n ≥ 2 và s > 0.');
    const se = s / Math.sqrt(n); const t = (mean - mu0) / se; const df = n - 1;
    return { se, t, df, alpha: Number(alpha), pValue: tailP(t, (v) => studentTCDF(v, df), tail) };
  },
  view: (r, { tail, mean, s, n }, shown) => `${note(`x̄ = ${num(mean)} g, s = ${num(s)} g, n = ${n}, df = ${r.df}, α = ${num(r.alpha, 2)}. ${TAILS.find(([v]) => v === tail)[1]}.`)}
    ${curvePlot((v) => studentTPDF(v, r.df), r.t, tail, shown, `Phân phối Student t thật, df = ${r.df}`)}
    ${note(shown ? `SE = ${n4(r.se)} g, t = ${num(r.t, 4)}, p-value = ${pv(r.pValue)}.` : 'Tính SE = s/√n và thống kê t theo đối thuyết đã chọn.')}`,
  fields: [
    { key: 'se', label: 'SE = s/√n = ?', share: false, answer: (r) => r.se },
    { key: 't', label: 't = (x̄ − 250)/SE = ?', share: false, answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } },
    DECIDE
  ],
  explain: (r) => `t = (x̄ − 250)/SE = ${num(r.t)} với Student t (df = ${r.df}).`,
  observe: 'Đổi đối thuyết H₁ giữa trái/phải/hai phía: vùng đuôi tô trên đường cong t và p-value đổi thế nào?',
  lab: {
    say: (r, p, before, key) => {
      const line = `t = ${n3(r.t)} (df = ${r.df}), p = ${pv(r.pValue)}.`;
      if (!before) return { did: line, why: 'Đường cong dùng phân phối Student t thật với df = n − 1, không thay bằng chuẩn tắc.', mean: '' };
      if (key === 'tail') {
        return {
          did: `Đổi đối thuyết H₁: thống kê t giữ nguyên ${n3(r.t)}, nhưng p-value ${move(before.r.pValue, r.pValue, 4)}.`,
          why: 'Cùng giá trị t quan sát nhưng vùng đuôi được tô phụ thuộc hướng đối thuyết định trước (trái, phải hoặc cả hai phía).',
          mean: 'Không được nhìn dấu của t rồi mới đổi sang kiểm định một phía.'
        };
      }
      return {
        did: `${line} (SE ${move(before.r.se, r.se, 4)}).`,
        why: 'Chưa biết σ tổng thể nên mẫu dùng s/√n và phân phối t(n − 1).',
        mean: 'Bác bỏ μ = 250 chỉ nói trung bình quy trình lệch 250, không nói mọi gói đều thiếu.'
      };
    },
    track: (r, p) => [
      ['SE = s / √n', `${n4(r.se)} g`],
      ['Thống kê t', `${num(r.t, 4)} (df = ${r.df})`],
      ['Hướng đối thuyết', { left: 'nhỏ hơn (đuôi trái)', right: 'lớn hơn (đuôi phải)', two: 'khác (hai phía)' }[p.tail]],
      ['p-value (t-distribution)', pv(r.pValue)],
      ['Quyết định', r.pValue <= r.alpha ? `Bác bỏ (α=${num(r.alpha, 2)})` : `Chưa bác bỏ (α=${num(r.alpha, 2)})`]
    ],
    task: (r, p) => `Kiểm định H₀: μ = 250 g với ${TAILS.find(([v]) => v === p.tail)[1]} ở α = ${num(r.alpha, 2)}. Mẫu n = ${p.n} gói có x̄ = ${num(p.mean, 3)} g, s = ${num(p.s, 3)} g.`,
    solve: (r, p) => [
      `SE = ${num(p.s, 3)} / √${p.n} = ${n4(r.se)} g`,
      `t = (${num(p.mean, 3)} − 250) / ${n4(r.se)} = ${num(r.t, 4)} (df = ${r.df})`,
      `p-value (${p.tail}) = ${n4(r.pValue)} → ${r.pValue <= r.alpha ? 'Bác bỏ H₀' : 'Chưa đủ bằng chứng bác bỏ H₀'}`
    ],
    good: (r, p) => [4, 9, 16, 25].includes(p.n) && p.s >= 0.5 && Math.abs(r.t) >= 0.4 && Math.abs(r.t) <= 6,
    same: ['mean', 's', 'n', 'tail', 'alpha']
  }
};

const DIFFS = [1, 2, 3, 4, 5];
const twoMeans = {
  id: 'ch07-two-means',
  title: 'Ghép cặp hay độc lập: cùng hiệu trung bình, kết luận khác',
  intro: 'Ghép cặp: 5 đối tượng đo hiệu D = [1, 2, 3, 4, 5]. Độc lập: chọn Welch (an toàn) hoặc Pooled (khi phương sai bằng nhau).',
  controls: [
    select('design', 'Thiết kế & công thức', [['paired', 'Ghép cặp (5 cặp D)'], ['welch', 'Hai mẫu độc lập (Welch)'], ['pooled', 'Hai mẫu độc lập (Pooled σ₁ = σ₂)']]),
    select('tail', 'Đối thuyết H₁', TAILS, 'two'),
    range('s1', 's nhóm 1 (độc lập)', 1, 20, 1, 8),
    range('s2', 's nhóm 2 (độc lập)', 1, 20, 1, 9),
    range('n', 'n mỗi nhóm (độc lập)', 2, 60, 1, 5)
  ],
  model: ({ design, tail = 'two', s1, s2, n }) => {
    const mean = sum(DIFFS) / DIFFS.length;
    if (design === 'paired') {
      const variance = sum(DIFFS.map((d) => (d - mean) ** 2)) / (DIFFS.length - 1);
      const se = Math.sqrt(variance / DIFFS.length); const t = mean / se; const df = DIFFS.length - 1;
      return { design, mean, se, t, df, pValue: tailP(t, (v) => studentTCDF(v, df), tail) };
    }
    const v1 = (s1 * s1) / n; const v2 = (s2 * s2) / n;
    if (design === 'pooled') {
      const sp2 = ((n - 1) * s1 * s1 + (n - 1) * s2 * s2) / (2 * n - 2);
      const se = Math.sqrt(sp2 * (2 / n));
      const df = 2 * n - 2;
      const t = mean / se;
      return { design, mean, se, t, df, pValue: tailP(t, (v) => studentTCDF(v, df), tail) };
    }
    const se = Math.sqrt(v1 + v2);
    const df = (v1 + v2) ** 2 / (v1 ** 2 / (n - 1) + v2 ** 2 / (n - 1));
    const t = mean / se;
    return { design, mean, se, t, df, pValue: tailP(t, (v) => studentTCDF(v, df), tail) };
  },
  view: (r, p, shown) => `${r.design === 'paired'
    ? table(['Bài', ...DIFFS.map((_, i) => i + 1)], [['D', ...DIFFS]])
    : note(`Hiệu trung bình = ${num(r.mean)}; ${r.design === 'pooled' ? `Pooled df = ${r.df}` : `Welch df = ${num(r.df, 1)}`}; s₁ = ${p.s1}, s₂ = ${p.s2}, n = ${p.n}.`)}
    ${curvePlot((v) => studentTPDF(v, r.df), r.t, p.tail || 'two', shown, `Phân phối t thật (df = ${num(r.df, 1)}) dưới H₀`)}
    ${note(shown ? `SE = ${n4(r.se)}, df = ${num(r.df, 1)}, t = ${num(r.t, 4)}, p = ${n4(r.pValue)}.` : 'Chọn đúng công thức SE và bậc tự do theo thiết kế thu mẫu.')}`,
  fields: [
    { key: 'se', label: 'SE của hiệu = ?', share: false, answer: (r) => r.se },
    { key: 't', label: 't = ?', share: false, answer: (r) => r.t, tolerance: { abs: 0.02, rel: 0.005 } },
    DECIDE
  ],
  explain: (r) => `SE = ${n4(r.se)}, df = ${num(r.df, 1)}, t = ${n4(r.t)}, p = ${n4(r.pValue)}. Thiết kế quyết định công thức, không đổi để lấy p nhỏ hơn.`,
  observe: 'Chuyển giữa Ghép cặp và Độc lập: vì sao ghép cặp tính SE trực tiếp từ hiệu D và cho df = 4?',
  lab: {
    adjust: (p) => p,
    say: (r, p, before, key) => {
      const line = `SE = ${n4(r.se)}, t = ${n3(r.t)}, df = ${num(r.df, 1)}, p = ${n4(r.pValue)}.`;
      if (!before) return { did: line, why: 'Ghép cặp dùng s_D/√n từ hiệu cùng đối tượng; hai nhóm độc lập cộng hai phương sai.', mean: '' };
      if (key === 'design') {
        return {
          did: `Đổi thiết kế sang ${DESIGNS[p.design]}: SE ${move(before.r.se, r.se, 4)}, df ${move(before.r.df, r.df, 1)}.`,
          why: p.design === 'paired' ? 'Ghép cặp khử chênh lệch nền giữa từng đối tượng nên SE lấy trực tiếp từ dãy hiệu D.' : p.design === 'pooled' ? 'Pooled gộp phương sai với df = n₁ + n₂ − 2 chỉ an toàn khi σ₁ ≈ σ₂.' : 'Welch không đòi hỏi phương sai bằng nhau và chỉnh df xuống tương ứng.',
          mean: 'Phải chọn thiết kế từ khâu thu thập dữ liệu, không đổi công thức theo p-value.'
        };
      }
      return { did: line, why: 'Tăng n hoặc giảm độ phân tán từng nhóm thu hẹp SE và đẩy |t| ra xa 0.', mean: 'Kiểm định mẫu độc lập không ghép cặp giả tạo giữa hai nhóm người lạ.' };
    },
    track: (r, p) => [
      ['Thiết kế', DESIGNS[p.design]],
      ['Hiệu trung bình', num(r.mean, 2)],
      ['SE của hiệu', n4(r.se)],
      ['Bậc tự do df', num(r.df, 1)],
      ['t & p-value', `${n3(r.t)} · p = ${n4(r.pValue)}`]
    ],
    task: (r, p) => p.design === 'paired'
      ? `Cùng 5 đối tượng đo hiệu D = [1, 2, 3, 4, 5]. Kiểm định ghép cặp (${TAILS.find(([v]) => v === p.tail)[1]}) ở α = 0,05.`
      : `Hai mẫu độc lập (${p.design === 'welch' ? 'Welch' : 'Pooled'}) mỗi nhóm n = ${p.n} có hiệu trung bình = 3, s₁ = ${p.s1}, s₂ = ${p.s2}. Kiểm định ${TAILS.find(([v]) => v === p.tail)[1]} ở α = 0,05.`,
    solve: (r, p) => p.design === 'paired'
      ? [`D̄ = 3, s_D = √2,5 ≈ 1,5811 ⇒ SE = s_D / √5 = ${n4(r.se)}`, `t = 3 / ${n4(r.se)} = ${n4(r.t)} (df = 4), p = ${n4(r.pValue)}`]
      : [`SE = ${n4(r.se)} (df = ${num(r.df, 1)})`, `t = 3 / ${n4(r.se)} = ${n4(r.t)}, p = ${n4(r.pValue)}`],
    good: (r, p) => (p.design === 'paired' ? true : [5, 10, 16, 25].includes(p.n)),
    same: ['design', 'tail', 's1', 's2', 'n']
  }
};

twoMeans.controls = twoMeans.controls.map((c) => (['s1', 's2', 'n'].includes(c.key) ? { ...c, when: (p) => p.design !== 'paired' } : c));

const oneProportion = {
  id: 'ch07-one-proportion',
  title: 'Đạt cam kết 90% chưa? Xấp xỉ và tính chính xác',
  intro: 'H₀: p = p₀. Tính SE dưới giả thuyết gốc p₀, rồi đối chiếu z chuẩn với kiểm định nhị thức chính xác.',
  controls: [
    range('n', 'Số yêu cầu n', 10, 300, 5, 100),
    range('x', 'Số thành công x', 0, 300, 1, 85),
    range('p0', 'Cam kết p₀', 0.1, 0.95, 0.05, 0.9),
    select('tail', 'Đối thuyết H₁', TAILS, 'left')
  ],
  model: ({ n, x, p0, tail = 'left' }) => {
    guard(x <= n, 'x không vượt n.');
    guard(p0 > 0 && p0 < 1, 'p₀ phải nằm trong (0, 1).');
    const se0 = Math.sqrt((p0 * (1 - p0)) / n);
    const z = (x / n - p0) / se0;
    const exactLeft = sum(upTo(x).map((k) => binomialPMF(k, n, p0)));
    const exactRight = sum(upTo(n).filter((k) => k >= x).map((k) => binomialPMF(k, n, p0)));
    const exact = tail === 'left' ? exactLeft : tail === 'right' ? exactRight : Math.min(1, 2 * Math.min(exactLeft, exactRight));
    return { se0, z, pValue: tailP(z, normalCDF, tail), exact, adequate: n * p0 >= 5 && n * (1 - p0) >= 5 };
  },
  view: (r, p, shown) => `${note(`Quan sát p̂ = ${p.x}/${p.n} (${n4(p.x / p.n)}) · H₀: p = ${num(p.p0, 2)} · SE₀ = ${shown ? n4(r.se0) : '?'}.`)}
    ${curvePlot((v) => normalPDF(v, 0, 1), r.z, p.tail || 'left', shown, 'Xấp xỉ chuẩn dưới H₀')}
    ${shown ? table(['SE₀ = √[p₀(1−p₀)/n]', 'z', 'p xấp xỉ chuẩn', 'p nhị thức chính xác'], [[n4(r.se0), n4(r.z), n4(r.pValue), n4(r.exact)]])
      : note('Tính sai số chuẩn theo p₀ (giả thuyết H₀), không dùng p̂.')}
    ${r.adequate ? '' : note('n·p₀ hoặc n(1−p₀) < 5: điều kiện xấp xỉ chuẩn chưa đạt, phải ưu tiên p nhị thức chính xác.')}
    ${shown && (r.pValue <= 0.05) !== (r.exact <= 0.05) ? note('<strong>Hai cách cho kết luận khác nhau:</strong> p sát ngưỡng α = 0,05, cần báo cáo kiểm định chính xác.') : ''}`,
  fields: [
    { key: 'z', label: 'z = (p̂ − p₀)/√[p₀(1−p₀)/n] = ?', share: false, answer: (r) => r.z, tolerance: { abs: 0.01, rel: 0.005 } },
    { ...DECIDE, label: 'Quyết định ở α = 0,05 theo xấp xỉ chuẩn' }
  ],
  explain: (r) => `SE₀ = ${n4(r.se0)}, z = ${n4(r.z)}; p chuẩn = ${n4(r.pValue)}, p nhị thức = ${n4(r.exact)}.`,
  observe: 'Đổi cam kết p₀: SE dưới giả thuyết gốc SE₀ = √[p₀(1−p₀)/n] thay đổi thế nào?',
  lab: {
    adjust: (p, key) => (key === 'n' && p.x > p.n ? { ...p, x: p.n } : p),
    say: (r, p, before, key) => {
      const line = `SE₀ = ${n4(r.se0)}, z = ${n3(r.z)}, p (chuẩn) = ${n4(r.pValue)}.`;
      if (!before) return { did: line, why: 'Kiểm định H₀ đặt p = p₀ vào mẫu số SE₀ vì giả sử H₀ đúng.', mean: '' };
      if (key === 'p0') {
        return {
          did: `Đổi p₀ → ${num(p.p0, 2)}: SE₀ dưới H₀ ${move(before.r.se0, r.se0, 4)}, z ${move(before.r.z, r.z, 3)}.`,
          why: 'p₀ nằm ở cả tử số (p̂ − p₀) lẫn mẫu số SE₀ = √[p₀(1−p₀)/n], khác với KTC dùng p̂.',
          mean: 'Luôn kiểm n·p₀ ≥ 5 và n(1 − p₀) ≥ 5 trước khi tin xấp xỉ z.'
        };
      }
      return { did: line, why: r.adequate ? 'Điều kiện xấp xỉ chuẩn đạt.' : 'Cỡ kỳ vọng < 5: cần dùng kiểm định nhị thức chính xác.', mean: 'Các lượt dồn cụm trong một sự cố làm mất tính độc lập.' };
    },
    track: (r, p) => [
      ['Tỷ lệ mẫu p̂', `${p.x}/${p.n} = ${n4(p.x / p.n)}`],
      ['SE dưới H₀ (SE₀)', n4(r.se0)],
      ['Thống kê z', n4(r.z)],
      ['p chuẩn vs chính xác', `${n4(r.pValue)} vs ${n4(r.exact)}`],
      ['Điều kiện np₀, n(1−p₀) ≥ 5', r.adequate ? 'Đạt' : 'Cảnh báo: dùng chính xác']
    ],
    task: (r, p) => `Kiểm định tỷ lệ trên n = ${p.n} lượt độc lập thấy x = ${p.x} thành công, H₀: p = ${num(p.p0, 2)}, ${TAILS.find(([v]) => v === p.tail)[1]} ở α = 0,05.`,
    solve: (r, p) => [
      `SE₀ = √[${num(p.p0, 2)}×${num(1 - p.p0, 2)}/${p.n}] = ${n4(r.se0)}`,
      `z = (${n4(p.x / p.n)} − ${num(p.p0, 2)}) / ${n4(r.se0)} = ${n4(r.z)} ⇒ ${r.pValue <= 0.05 ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀'}`
    ],
    good: (r, p) => p.x <= p.n && p.n >= 20 && p.n <= 200 && p.n * p.p0 >= 5 && p.n * (1 - p.p0) >= 5 && Math.abs(p.x / p.n - p.p0) <= 0.25,
    same: ['n', 'x', 'p0', 'tail']
  }
};

const AB_ORDERS = [['BA', 'p_B − p_A (Mới − A)'], ['AB', 'p_A − p_B (A − Mới)']];
const ab = {
  id: 'ch07-ab',
  title: 'Giao diện B có đáng triển khai?',
  intro: 'Chia ngẫu nhiên người dùng vào A và B. H₀: p_A = p_B, H₁: hai tỷ lệ khác nhau (hai phía).',
  controls: [
    select('order', 'Chiều so sánh', AB_ORDERS, 'BA'),
    range('n1', 'Người dùng A', 50, 2000, 50, 200),
    range('x1', 'Chuyển đổi A', 0, 600, 1, 40),
    range('n2', 'Người dùng B', 50, 2000, 50, 200),
    range('x2', 'Chuyển đổi B', 0, 600, 1, 54)
  ],
  model: ({ order = 'BA', n1, x1, n2, x2 }) => {
    guard(x1 <= n1 && x2 <= n2, 'Số chuyển đổi không vượt số người dùng.');
    const sign = order === 'AB' ? -1 : 1;
    const p1 = x1 / n1; const p2 = x2 / n2; const pool = (x1 + x2) / (n1 + n2);
    const sePool = Math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2));
    guard(sePool > 0, 'Tỷ lệ gộp bằng 0 hoặc 1: không lập được thống kê z.');
    const diff = sign * (p2 - p1);
    const z = diff / sePool;
    const seCi = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
    return { p1, p2, pool, sePool, diff, z, pValue: tailP(z, normalCDF, 'two'), ci: [diff - 1.96 * seCi, diff + 1.96 * seCi] };
  },
  view: (r, { order = 'BA' }, shown) => `${bars(
    order === 'AB'
      ? [{ label: 'B', value: r.p2, text: num(r.p2) }, { label: 'A', value: r.p1, text: num(r.p1), cls: 'c' }]
      : [{ label: 'A', value: r.p1, text: num(r.p1) }, { label: 'B', value: r.p2, text: num(r.p2), cls: 'c' }],
    { label: 'Tỷ lệ chuyển đổi hai nhóm', max: Math.max(r.p1, r.p2, 0.05) }
  )}
    ${shown ? table([order === 'AB' ? 'Δ = p_A − p_B' : 'Δ = p_B − p_A', 'p_pool', 'z', 'p (hai phía)', 'KTC 95% của Δ'],
      [[n4(r.diff), n4(r.pool), n3(r.z), n4(r.pValue), `[${n4(r.ci[0])}; ${n4(r.ci[1])}]`]])
      : note('Kiểm định dùng SE gộp theo p_pool dưới H₀; khoảng tin cậy dùng SE không gộp.')}`,
  fields: [
    { key: 'pool', label: 'Tỷ lệ gộp p_pool = ?', answer: (r) => r.pool },
    { key: 'z', label: 'z = ?', share: false, answer: (r) => r.z, tolerance: { abs: 0.01, rel: 0.005 } },
    DECIDE
  ],
  explain: (r) => `p_pool = ${n4(r.pool)}, z = ${num(r.z)}, p = ${n4(r.pValue)}. Quyết định phát hành cần cân hiệu ứng tối thiểu và guard metrics.`,
  observe: 'Đảo chiều giữa (p_B − p_A) và (p_A − p_B): dấu của Δ và z đổi ra sao, còn p-value hai phía đổi thế nào?',
  lab: {
    adjust: (p, key) => {
      if (key === 'n1' && p.x1 > p.n1) return { ...p, x1: p.n1 };
      if (key === 'n2' && p.x2 > p.n2) return { ...p, x2: p.n2 };
      return p;
    },
    say: (r, p, before, key) => {
      const line = `p_pool = ${n4(r.pool)}, Δ = ${n4(r.diff)}, z = ${n3(r.z)}, p (2 phía) = ${n4(r.pValue)}.`;
      if (!before) return { did: line, why: 'Kiểm định H₀: p_A = p_B gộp hai nhóm để tính SE dưới H₀; còn KTC không gộp.', mean: '' };
      if (key === 'order') {
        return {
          did: `Đảo chiều so sánh: Δ và z đổi dấu (${num(before.r.z, 3)} → ${n3(r.z)}), còn p-value hai phía giữ nguyên ${n4(r.pValue)}.`,
          why: 'Kiểm định hai phía đối xứng chỉ phụ thuộc |z|; đảo thứ tự A/B đổi dấu hiệu và lật KTC [L; U] → [−U; −L].',
          mean: 'Kết luận khác biệt hai phía bất biến theo cách đặt tên nhóm đối chứng A hay B.'
        };
      }
      return { did: line, why: 'Cỡ mẫu lớn khiến chênh lệch rất nhỏ cũng có thể cho p < 0,05.', mean: 'Luôn kiểm tra đồng thời p-value, độ lớn hiệu ứng thực tế và rủi ro peeking.' };
    },
    track: (r, p) => [
      ['Chiều Δ', p.order === 'AB' ? 'p_A − p_B' : 'p_B − p_A'],
      ['p_pool', n4(r.pool)],
      ['Hiệu Δ', n4(r.diff)],
      ['Thống kê z', n4(r.z)],
      ['p-value (2 phía)', n4(r.pValue)]
    ],
    task: (r, p) => `Thử nghiệm ngẫu nhiên: nhóm A (${p.x1}/${p.n1}), nhóm B (${p.x2}/${p.n2}). Tính p_pool và z theo chiều ${p.order === 'AB' ? 'p_A − p_B' : 'p_B − p_A'} cho kiểm định hai phía (α = 0,05).`,
    solve: (r, p) => [
      `p_pool = (${p.x1} + ${p.x2}) / (${p.n1} + ${p.n2}) = ${n4(r.pool)}, SE_pool = ${n4(r.sePool)}`,
      `z = ${n4(r.diff)} / ${n4(r.sePool)} = ${n4(r.z)} ⇒ p = ${n4(r.pValue)}`
    ],
    good: (r, p) => p.x1 <= p.n1 && p.x2 <= p.n2 && r.pool >= 0.05 && r.pool <= 0.8 && Math.abs(r.diff) >= 0.02,
    same: ['order', 'n1', 'x1', 'n2', 'x2']
  }
};

export const CH07_SPECS = [logic, oneMean, twoMeans, oneProportion, ab];
