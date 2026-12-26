/** Visual Lens — Chương 4 (4 bài) · Đồng bộ hai chế độ (Khám phá / Tự kiểm tra). */
import { range, select } from './core.js';
import { num, pct, note, table, bars, plot } from './svg.js';
import { combinations, hypergeometricPMF } from '../lens-math.js';
import { binomialPMF, normalPDF, normalCDF, poissonPMF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const n4 = (v) => num(v, 4);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const move = (from, to) => (same(from, to) ? `giữ nguyên ${n4(to)}` : `${n4(from)} → ${n4(to)}`);
const upTo = (n) => Array.from({ length: n + 1 }, (_, i) => i);
const EVENTS = { eq: ['X = k', (x, k) => x === k], le: ['X ≤ k', (x, k) => x <= k], ge: ['X ≥ k', (x, k) => x >= k] };
const eventControl = select('event', 'Biến cố', Object.entries(EVENTS).map(([v, [t]]) => [v, t]), 'ge');
const pmfBars = (pmf, params, shown, label) => bars(pmf.map((v, x) => ({
  label: String(x),
  value: v,
  cls: shown ? (EVENTS[params.event][1](x, params.k) ? 'a' : 'd') : 'a',
  dim: shown && !EVENTS[params.event][1](x, params.k),
  text: shown ? num(v, 3) : ''
})), { label, max: 1 });

const binomial = {
  id: 'ch04-binomial',
  title: 'Đếm số lỗi trong n kiểm thử độc lập (B(n, p))',
  intro: 'Giả thiết: n cố định, mỗi lần lỗi với cùng xác suất p, độc lập. Thử n = 2, p = 0,4 (2 lỗi trong 5, có hoàn lại) → P(X = 2) = 0,16.',
  controls: [
    range('n', 'Số phép thử n', 1, 15, 1, 5),
    range('p', 'Xác suất p', 0, 1, 0.05, 0.1),
    range('k', 'Ngưỡng k', 0, 15, 1, 1),
    eventControl
  ],
  model: ({ n, p, k, event }) => {
    guard(k <= n, `Ngưỡng k (${k}) không được vượt quá số phép thử n (${n}).`);
    const pmf = upTo(n).map((x) => binomialPMF(x, n, p));
    return { pmf, mean: n * p, variance: n * p * (1 - p), value: sum(pmf.filter((_, x) => EVENTS[event][1](x, k))), point: pmf[k] };
  },
  view: (r, p, shown) => `${pmfBars(r.pmf, p, shown, `PMF nhị thức B(${p.n}; ${num(p.p)})`)}${note(shown ? `E(X) = ${num(r.mean)}, Var(X) = ${num(r.variance)}, P(${EVENTS[p.event][0].replace('k', p.k)}) = ${n4(r.value)}.` : `Tính P(${EVENTS[p.event][0].replace('k', p.k)}) cho B(${p.n}; ${num(p.p)}).`)}`,
  fields: [{
    key: 'v', label: 'Xác suất của biến cố = ?', placeholder: 'Ví dụ 0,4095 hoặc 40,95%',
    answer: (r) => r.value,
    near: (r, p) => [
      [r.point, `Đây là P(X = ${p.k}), chỉ một cột duy nhất.`],
      [1 - r.value, 'Đây là xác suất biến cố đối (1 − đáp án).'],
      [p.p ** p.k * (1 - p.p) ** (p.n - p.k), `Thiếu hệ số tổ hợp C(${p.n}, ${p.k}) đếm số vị trí xảy ra lỗi.`]
    ]
  }],
  explain: (r, p) => `${EVENTS[p.event][0].replace('k', p.k)}: cộng các cột đậm = ${num(r.value, 5)}. Nếu các lần thử chung một nguyên nhân hỏng thì không còn là nhị thức.`,
  observe: 'Vì sao “ít nhất 1” nên tính bằng biến cố đối? Điều kiện nào bị phá nếu mọi máy chung một nguồn điện?',
  lab: {
    adjust: (p, key) => (key === 'n' && p.k > p.n ? { ...p, k: p.n } : p),
    good: (r, { n, p, k }) => n >= 2 && n <= 8 && p >= 0.1 && p <= 0.85 && k <= n && r.value >= 1e-4,
    task: (r, p) => `B(${p.n}; ${num(p.p)}). Tính xác suất biến cố ${EVENTS[p.event][0].replace('k', p.k)}.`,
    track: (r, p) => [[EVENTS[p.event][0].replace('k', p.k), n4(r.value)], [`P(X = ${p.k})`, n4(r.point)], ['E(X) = np', num(r.mean, 3)], ['Var(X) = np(1−p)', num(r.variance, 3)]],
    say: (r, p, before) => {
      const ev = EVENTS[p.event][0].replace('k', p.k);
      const line = `B(${p.n}; ${num(p.p)}): P(${ev}) = ${n4(r.value)}, E = ${num(r.mean, 2)}.`;
      if (!before) return { did: line, why: 'Các cột đậm là những giá trị k thỏa biến cố đang xét; tổng mọi cột luôn bằng 1.', mean: '' };
      return { did: `${line} (xác suất ${move(before.r.value, r.value)}).`, why: `Với k = ${p.k}, hệ số đếm vị trí là C(${p.n}, ${p.k}) = ${combinations(p.n, p.k)}.`, mean: 'Khi rút có hoàn lại 2 trong 5 có 2 lỗi (p = 0,4): P(cả 2 lỗi) = 0,4² = 0,16.' };
    },
    solve: (r, p) => [
      `Công thức mỗi cột: P(X = x) = C(${p.n}, x)·${num(p.p)}ˣ·${num(1 - p.p)}^(${p.n}−x).`,
      `Cộng các cột thỏa ${EVENTS[p.event][0].replace('k', p.k)}: kết quả = ${n4(r.value)}.`,
      `Kiểm nhanh: E(X) = ${num(r.mean, 2)}, Var(X) = ${num(r.variance, 2)}.`
    ]
  }
};

const hypergeom = {
  id: 'ch04-hypergeometric',
  title: 'Rút không hoàn lại từ lô hữu hạn (Siêu bội vs Nhị thức)',
  intro: 'Lô N linh kiện có K lỗi, rút n không hoàn lại. Thử N = 5, K = 2, n = 2, k = 2: không hoàn lại là 0,10, có hoàn lại là 0,16.',
  controls: [
    range('N', 'Cỡ lô N', 5, 40, 1, 15),
    range('K', 'Số lỗi K', 0, 20, 1, 5),
    range('n', 'Số rút n', 1, 10, 1, 3),
    range('k', 'Ngưỡng k', 0, 10, 1, 0),
    eventControl
  ],
  model: ({ N, K, n, k, event }) => {
    guard(K <= N && n <= N, 'Cần K ≤ N và n ≤ N.');
    guard(k <= n, `Ngưỡng k (${k}) không được vượt quá cỡ mẫu n (${n}).`);
    const pmf = upTo(n).map((x) => hypergeometricPMF(x, N, K, n));
    const iid = upTo(n).map((x) => binomialPMF(x, n, K / N));
    const pick = (list) => sum(list.filter((_, x) => EVENTS[event][1](x, k)));
    return { pmf, iid, support: [Math.max(0, n - (N - K)), Math.min(n, K)], value: pick(pmf), iidValue: pick(iid), ways: combinations(N, n) };
  },
  view: (r, p, shown) => `${pmfBars(r.pmf, p, shown, `PMF siêu bội H(${p.N}, ${p.K}, ${p.n})`)}
    ${table(['k', 'Không hoàn lại (Siêu bội)', 'Có hoàn lại (Nhị thức)'], r.pmf.map((v, x) => [x, shown ? num(v, 4) : '?', shown ? num(r.iid[x], 4) : '?']))}`,
  fields: [
    { key: 'v', label: 'Xác suất của biến cố (không hoàn lại) = ?', placeholder: 'Ví dụ 0,1 hoặc 1/10', answer: (r) => r.value,
      near: (r) => [[r.iidValue, 'Đây là kết quả của Nhị thức (có hoàn lại); rút không hoàn lại làm mẫu số và tỷ lệ thay đổi sau mỗi lần rút.']] },
    { key: 'min', type: 'count', label: 'Giá trị nhỏ nhất X có thể nhận', max: (r, p) => p.n, answer: (r) => r.support[0] },
    { key: 'max', type: 'count', label: 'Giá trị lớn nhất X có thể nhận', max: (r, p) => p.n, answer: (r) => r.support[1] }
  ],
  explain: (r) => `Miền giá trị [${r.support[0]}; ${r.support[1]}]; xác suất ${num(r.value, 4)} (nhị thức cho ${num(r.iidValue, 4)}).`,
  observe: 'So N = 5, K = 2, n = 2 với khi tăng N lên 40 (giữ tỷ lệ lỗi 40%): hai mô hình tiến gần nhau thế nào?',
  lab: {
    adjust: (p, key) => {
      const next = { ...p };
      if (key === 'N') { next.K = Math.min(next.K, next.N); next.n = Math.min(next.n, next.N); }
      if (next.k > next.n) next.k = next.n;
      return next;
    },
    good: (r, { N, K, n, k }) => K > 0 && K < N && n >= 2 && n <= 6 && k <= n && r.value >= 1e-4,
    task: (r, p) => `Lô N = ${p.N} có K = ${p.K} lỗi, rút n = ${p.n} không hoàn lại. Tính P(${EVENTS[p.event][0].replace('k', p.k)}) và miền giá trị của X.`,
    track: (r, p) => [
      ['Không hoàn lại (Siêu bội)', n4(r.value)],
      ['Có hoàn lại (Nhị thức)', n4(r.iidValue)],
      ['Chênh lệch', n4(Math.abs(r.value - r.iidValue))],
      ['Miền giá trị X', `[${r.support[0]}; ${r.support[1]}]`],
      ['Tổng mẫu C(N, n)', num(r.ways, 0)]
    ],
    say: (r, p, before) => {
      const line = `H(${p.N}, ${p.K}, ${p.n}): không hoàn lại = ${n4(r.value)}, có hoàn lại = ${n4(r.iidValue)}.`;
      if (!before) return { did: line, why: `Miền giá trị bị chặn trong [${r.support[0]}; ${r.support[1]}] bởi số lỗi K và số tốt N − K.`, mean: '' };
      return { did: `${line} (Siêu bội ${move(before.r.value, r.value)}).`, why: `Tỷ lệ lấy mẫu n/N = ${pct(p.n / p.N, 1)}; tổng cách rút là C(${p.N}, ${p.n}) = ${num(r.ways, 0)}.`, mean: p.n / p.N > 0.05 ? 'Vì n/N > 5%, không hoàn lại lệch rõ so với Nhị thức.' : 'Khi n/N ≤ 5%, hai mô hình khá sát nhau.' };
    },
    solve: (r, p) => [
      `Tổng số cách rút: C(${p.N}, ${p.n}) = ${num(r.ways, 0)}.`,
      `Miền giá trị: từ max(0, ${p.n} − (${p.N} − ${p.K})) = ${r.support[0]} đến min(${p.n}, ${p.K}) = ${r.support[1]}.`,
      `Cộng P(X = x) = C(${p.K}, x)·C(${p.N - p.K}, ${p.n}−x)/C(${p.N}, ${p.n}) trên ${EVENTS[p.event][0].replace('k', p.k)} được ${n4(r.value)}.`
    ]
  }
};

const TAILS = { left: 'Đuôi trái P(X < x)', right: 'Đuôi phải P(X > x)' };
const normal = {
  id: 'ch04-normal',
  title: 'Phân phối Chuẩn N(μ, σ²): tô đúng đuôi và chuẩn hóa Z',
  intro: 'Mô hình giả định X ~ N(μ, σ²). Chọn đuôi trái hay đuôi phải, kéo μ, σ, x để thấy z và diện tích tô đổi đồng bộ.',
  controls: [
    select('tail', 'Vùng cần tính', Object.entries(TAILS), 'right'),
    range('mu', 'Trung bình μ (g)', 240, 260, 0.5, 250),
    range('sigma', 'Độ lệch chuẩn σ (g)', 0.5, 8, 0.5, 4),
    range('x', 'Ngưỡng x (g)', 230, 270, 0.5, 255)
  ],
  model: ({ tail, mu, sigma, x }) => {
    guard(sigma > 0, 'σ phải dương.');
    const z = (x - mu) / sigma;
    const left = normalCDF(x, mu, sigma);
    const right = 1 - left;
    const within = normalCDF(mu + sigma, mu, sigma) - normalCDF(mu - sigma, mu, sigma);
    return { z, left, right, tail: right, within, area: tail === 'left' ? left : right, pdfAt: normalPDF(x, mu, sigma) };
  },
  view: (r, { tail, mu, sigma, x }, shown) => {
    const lo = mu - 4 * sigma; const hi = mu + 4 * sigma;
    const shade = tail === 'left' ? [[lo, Math.min(x, hi)]] : [[Math.max(x, lo), hi]];
    return `${plot({
      x: [lo, hi], y: [0, normalPDF(mu, mu, sigma) * 1.15],
      curves: [{ f: (v) => normalPDF(v, mu, sigma), shade: shown ? shade : [] }],
      segments: [{ x1: x, y1: 0, x2: x, y2: normalPDF(mu, mu, sigma) * 1.1, cls: 'c', name: `x = ${num(x)}` }],
      xlabel: 'gam', ylabel: 'mật độ', label: `Đường chuẩn N(${num(mu)}, ${num(sigma)}²), ${TAILS[tail]} tại ${num(x)} g`
    })}
    ${note(`Trục chuẩn hóa: z = (x − μ)/σ.${shown ? ` z = ${num(r.z, 3)}; ${TAILS[tail]} = ${num(r.area, 5)}.` : ` Đang hỏi ${TAILS[tail]} tại x = ${num(x)} g.`}`)}`;
  },
  fields: [
    { key: 'z', share: false, label: 'Điểm chuẩn hóa z = ?', placeholder: 'Nhập số có dấu (VD: −1 hoặc 1,25)', answer: (r) => r.z,
      near: (r, p) => [[(p.x - p.mu) / (p.sigma * p.sigma), 'Bạn đang chia cho phương sai σ² thay vì độ lệch chuẩn σ.'], [-r.z, 'Ngược dấu z: công thức là (x − μ)/σ, không phải (μ − x)/σ.']] },
    { key: 'tail', label: 'Xác suất vùng đuôi đã chọn = ?', placeholder: 'Ví dụ 0,1056', answer: (r) => r.area,
      near: (r) => [[1 - r.area, 'Đây là diện tích đuôi phía đối diện (1 − đáp án).'], [r.pdfAt, 'Đây là chiều cao mật độ f(x), không phải diện tích xác suất.']] }
  ],
  explain: (r, p) => `z = ${num(r.z, 3)}, ${TAILS[p.tail]} = ${num(r.area, 5)}. Chia cho σ, không chia cho σ².`,
  observe: 'Đổi đuôi trái ↔ đuôi phải hoặc tăng σ: cùng ngưỡng x trở nên hiếm hơn hay bớt hiếm?',
  lab: {
    good: (r) => Math.abs(r.z) >= 0.25 && Math.abs(r.z) <= 2.5 && r.area >= 1e-4,
    task: (r, p) => `X ~ N(${num(p.mu)}; ${num(p.sigma)}²). Tính z và ${TAILS[p.tail]} tại x = ${num(p.x)} g.`,
    track: (r, p) => [['Điểm z', num(r.z, 3)], [TAILS[p.tail], num(r.area, 5)], ['Đuôi đối diện', num(1 - r.area, 5)], ['Mật độ f(x)', num(r.pdfAt, 4)]],
    say: (r, p, before) => {
      const line = `z = (${num(p.x)} − ${num(p.mu)})/${num(p.sigma)} = ${num(r.z, 3)}; ${TAILS[p.tail]} = ${num(r.area, 5)}.`;
      if (!before) return { did: line, why: 'Xác suất là diện tích phần được tô dưới đường mật độ, không phải chiều cao f(x).', mean: '' };
      return { did: `${line} (diện tích ${move(before.r.area, r.area)}).`, why: p.tail === 'left' ? 'Đuôi trái bằng Φ(z).' : 'Đuôi phải bằng 1 − Φ(z).', mean: 'Đổi σ làm đổi độ trải của x nhưng quy về z thì mọi phân phối chuẩn dùng chung một bảng Φ.' };
    },
    solve: (r, p) => [
      `Chuẩn hóa: z = (${num(p.x)} − ${num(p.mu)}) / ${num(p.sigma)} = ${num(r.z, 3)}.`,
      p.tail === 'left' ? `Đuôi trái: P(X < ${num(p.x)}) = Φ(${num(r.z, 3)}) = ${num(r.area, 5)}.` : `Đuôi phải: P(X > ${num(p.x)}) = 1 − Φ(${num(r.z, 3)}) = ${num(r.area, 5)}.`
    ]
  }
};

const SCENARIOS = {
  batch: { text: 'Rút 2 trong 20 thiết bị (có 3 lỗi), không hoàn lại. P(ít nhất 1 lỗi)?', model: 'H', need: 'finite', value: 1 - combinations(17, 2) / combinations(20, 2), path: ['Đếm số lỗi', 'Cỡ mẫu cố định', 'Lô hữu hạn, không hoàn lại'] },
  queries: { text: '2 truy vấn độc lập, mỗi truy vấn lỗi với xác suất 0,15. P(ít nhất 1 lỗi)?', model: 'B', need: 'iid', value: 1 - 0.85 ** 2, path: ['Đếm số lỗi', 'n cố định', 'Độc lập, p không đổi'] },
  arrivals: { text: 'Yêu cầu đến theo quá trình Poisson thuần nhất 5 yêu cầu/giờ. P(không có yêu cầu trong 0,7 giờ)?', model: 'P', need: 'rate', value: poissonPMF(0, 3.5), path: ['Đếm sự kiện', 'Không có cận n', 'Tốc độ không đổi, gia số độc lập'] },
  wait: { text: 'Cùng quá trình đó (5/giờ). P(phải chờ quá 0,9 giờ tới yêu cầu kế tiếp)?', model: 'E', need: 'rate', value: Math.exp(-4.5), path: ['Đo thời gian', 'Chờ giữa hai sự kiện', 'Của quá trình Poisson thuần nhất'] },
  lift: { text: 'Thang máy đến đúng mỗi 4 phút, bạn tới vào thời điểm ngẫu nhiên đều. P(chờ quá 3 phút)?', model: 'U', need: 'mechanism', value: 0.25, path: ['Đo thời gian', 'Lịch cố định', 'Thời điểm đến đều'] },
  unknown: { text: 'Chỉ biết: “đo thời gian phản hồi của 10 truy vấn”. P(lớn hơn 2 giây)?', model: 'X', need: 'data', value: null, path: ['Đo thời gian', 'Không biết cơ chế', 'Chưa đủ thông tin'] }
};
const MODEL_OPTIONS = [['B', 'Nhị thức'], ['H', 'Siêu bội'], ['P', 'Poisson (mở rộng)'], ['E', 'Mũ (mở rộng)'], ['U', 'Đều (mở rộng)'], ['N', 'Chuẩn'], ['X', 'Chưa đủ thông tin']];
const NEED_OPTIONS = [['iid', 'Độc lập và p không đổi'], ['finite', 'Lô hữu hạn, không hoàn lại'], ['rate', 'Tốc độ không đổi (quá trình Poisson)'], ['mechanism', 'Cơ chế đều đã biết'], ['data', 'Thiếu cơ chế hoặc dữ liệu về hình dạng']];
const labelOf = (list, key) => list.find(([k]) => k === key)?.[1] || key;
const selectModel = {
  id: 'ch04-select-model',
  title: 'Cơ chế sinh dữ liệu nào, mô hình ấy',
  intro: 'Đọc tình huống, tự chọn mô hình và giả định quyết định. “Chưa đủ thông tin” là một câu trả lời hợp lệ.',
  controls: [select('case', 'Tình huống', Object.entries(SCENARIOS).map(([k], i) => [k, `Tình huống ${i + 1}`]))],
  model: (p) => SCENARIOS[p.case],
  view: (r, p, shown) => `<p class="vl-scenario">${r.text}</p>
    <ol class="vl-path">
      <li>Biến là số đếm hay số đo?</li><li>Có n cố định / có cơ chế thời gian không?</li><li>Giả định nào được đề bài cho?</li>
    </ol>${shown ? `<p class="vl-note">Đường đi: ${r.path.join(' → ')} ⇒ <strong>${labelOf(MODEL_OPTIONS, r.model)}</strong> (${r.value === null ? 'không xác định' : pct(r.value, 2)}).</p>` : ''}`,
  fields: [
    { key: 'model', type: 'choice', label: 'Mô hình', options: MODEL_OPTIONS, answer: (r) => r.model },
    { key: 'need', type: 'choice', label: 'Giả định quyết định', options: NEED_OPTIONS, answer: (r) => r.need },
    { key: 'v', label: 'Xác suất (gõ “không xác định” nếu chưa đủ thông tin)', placeholder: 'Ví dụ 0,25 hoặc không xác định', answer: (r) => r.value }
  ],
  explain: (r) => (r.value === null ? 'Không được tự gán phân phối Chuẩn chỉ vì biến liên tục.' : `Kết quả ${pct(r.value, 3)} theo đúng giả định đã nêu; đổi cơ chế thì đổi mô hình.`),
  observe: 'Ở tình huống cuối, bạn cần thu thập thêm điều gì để chọn được mô hình?',
  lab: {
    good: () => true,
    task: (r) => r.text,
    track: (r) => [['Mô hình đúng', labelOf(MODEL_OPTIONS, r.model)], ['Giả định quyết định', labelOf(NEED_OPTIONS, r.need)], ['Xác suất', r.value === null ? 'không xác định' : n4(r.value)]],
    say: (r) => ({
      did: `Mô hình: ${labelOf(MODEL_OPTIONS, r.model)} (${r.value === null ? 'chưa đủ thông tin' : pct(r.value, 2)}).`,
      why: `Chuỗi suy luận: ${r.path.join(' → ')}.`,
      mean: r.value === null ? 'Liên tục không mặc định là Chuẩn; thiếu cơ chế thì phải dừng và hỏi thêm.' : 'Chọn mô hình theo cơ chế lấy mẫu và giả định, không theo từ khóa.'
    }),
    solve: (r) => [
      `Đọc cơ chế: ${r.path.join(' → ')}.`,
      `Chọn mô hình: ${labelOf(MODEL_OPTIONS, r.model)} nhờ giả định “${labelOf(NEED_OPTIONS, r.need)}”.`,
      r.value === null ? 'Vì thiếu phân phối/hình dạng dữ liệu nên xác suất không xác định.' : `Tính theo mô hình đã chọn được ${n4(r.value)} (${pct(r.value, 2)}).`
    ]
  }
};

export const CH04_SPECS = [binomial, hypergeom, normal, selectModel];
