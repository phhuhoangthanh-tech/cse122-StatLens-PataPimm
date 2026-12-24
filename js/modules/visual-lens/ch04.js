/** Visual Lens — Chương 4 (4 bài). */
import { range, select } from './core.js';
import { num, pct, note, table, bars, plot } from './svg.js';
import { combinations, hypergeometricPMF } from '../lens-math.js';
import { binomialPMF, normalPDF, normalCDF, poissonPMF } from '../distribution.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const upTo = (n) => Array.from({ length: n + 1 }, (_, i) => i);
const EVENTS = { eq: ['X = k', (x, k) => x === k], le: ['X ≤ k', (x, k) => x <= k], ge: ['X ≥ k', (x, k) => x >= k] };
const eventControl = select('event', 'Biến cố', Object.entries(EVENTS).map(([v, [t]]) => [v, t]), 'ge');
const pmfBars = (pmf, params, shown, label) => bars(pmf.map((v, x) => ({ label: String(x), value: v, cls: EVENTS[params.event][1](x, params.k) ? 'a' : 'd', text: shown ? num(v, 3) : '' })), { label });

const binomial = {
  id: 'ch04-binomial',
  title: 'Đếm số lỗi trong n kiểm thử độc lập',
  intro: 'Giả thiết: n cố định, mỗi lần lỗi với cùng xác suất p, độc lập. Cột đậm là phần thuộc biến cố.',
  controls: [range('n', 'Số phép thử n', 1, 15, 1, 5), range('p', 'Xác suất p', 0, 1, 0.05, 0.1), range('k', 'Ngưỡng k', 0, 15, 1, 1), eventControl],
  model: ({ n, p, k, event }) => {
    const pmf = upTo(n).map((x) => binomialPMF(x, n, p));
    return { pmf, mean: n * p, variance: n * p * (1 - p), value: sum(pmf.filter((_, x) => EVENTS[event][1](x, k))) };
  },
  view: (r, p, shown) => `${pmfBars(r.pmf, p, shown, `PMF nhị thức B(${p.n}; ${num(p.p)})`)}${note(shown ? `E(X) = ${num(r.mean)}, Var(X) = ${num(r.variance)}.` : 'Tính xác suất phần cột đậm.')}`,
  fields: [{ key: 'v', label: 'Xác suất của biến cố = ?', answer: (r) => r.value }],
  explain: (r, p) => `${EVENTS[p.event][0].replace('k', p.k)}: cộng các cột đậm = ${num(r.value, 5)}. Nếu các lần thử chung một nguyên nhân hỏng thì không còn là nhị thức.`,
  observe: 'Vì sao “ít nhất 1” nên tính bằng biến cố đối? Điều kiện nào bị phá nếu mọi máy chung một nguồn điện?'
};

const hypergeom = {
  id: 'ch04-hypergeometric',
  title: 'Rút không hoàn lại từ lô hữu hạn',
  intro: 'Lô N sản phẩm có K lỗi, rút n. Cột xám nhạt là mô hình nhị thức (có hoàn lại) để so sánh.',
  controls: [range('N', 'Cỡ lô N', 5, 40, 1, 15), range('K', 'Số lỗi K', 0, 20, 1, 5), range('n', 'Số rút n', 1, 10, 1, 3), range('k', 'Ngưỡng k', 0, 10, 1, 0), eventControl],
  model: ({ N, K, n, k, event }) => {
    guard(K <= N && n <= N, 'Cần K ≤ N và n ≤ N.');
    const pmf = upTo(n).map((x) => hypergeometricPMF(x, N, K, n));
    const iid = upTo(n).map((x) => binomialPMF(x, n, K / N));
    const pick = (list) => sum(list.filter((_, x) => EVENTS[event][1](x, k)));
    return { pmf, iid, support: [Math.max(0, n - (N - K)), Math.min(n, K)], value: pick(pmf), iidValue: pick(iid), ways: combinations(N, n) };
  },
  view: (r, p, shown) => `${pmfBars(r.pmf, p, shown, 'PMF siêu bội')}
    ${table(['k', 'Không hoàn lại', 'Có hoàn lại'], r.pmf.map((v, x) => [x, shown ? num(v, 4) : '?', shown ? num(r.iid[x], 4) : '?']))}`,
  fields: [
    { key: 'v', label: 'Xác suất của biến cố (không hoàn lại) = ?', answer: (r) => r.value },
    { key: 'min', label: 'Giá trị nhỏ nhất X có thể nhận', answer: (r) => r.support[0] },
    { key: 'max', label: 'Giá trị lớn nhất X có thể nhận', answer: (r) => r.support[1] }
  ],
  explain: (r) => `Miền giá trị [${r.support[0]}; ${r.support[1]}]; xác suất ${num(r.value, 4)} (nhị thức cho ${num(r.iidValue, 4)}).`,
  observe: 'Khi nào hai mô hình gần nhau? Thử tăng N mà giữ tỷ lệ lỗi.'
};

const normal = {
  id: 'ch04-normal',
  title: 'Gói cà phê nặng x gam có hiếm không?',
  intro: 'Mô hình giả định X ~ N(μ, σ²). Vùng tô là đuôi bên phải x.',
  controls: [range('mu', 'Trung bình μ (g)', 240, 260, 0.5, 250), range('sigma', 'Độ lệch chuẩn σ (g)', 0.5, 8, 0.5, 4), range('x', 'Ngưỡng x (g)', 230, 270, 0.5, 255)],
  model: ({ mu, sigma, x }) => {
    guard(sigma > 0, 'σ phải dương.');
    return { z: (x - mu) / sigma, tail: 1 - normalCDF(x, mu, sigma), within: normalCDF(1, 0, 1) - normalCDF(-1, 0, 1) };
  },
  view: (r, { mu, sigma, x }, shown) => `${plot({ x: [mu - 4 * sigma, mu + 4 * sigma], y: [0, normalPDF(mu, mu, sigma) * 1.1], curves: [{ f: (v) => normalPDF(v, mu, sigma), shade: [[Math.max(x, mu - 4 * sigma), mu + 4 * sigma]] }], xlabel: 'gam', ylabel: 'mật độ', label: `Đường chuẩn, tô phần lớn hơn ${num(x)} g` })}
    ${note(`Trục chuẩn hóa: z = (x − μ)/σ.${shown ? ` z = ${num(r.z)}; P(X > x) = ${num(r.tail, 5)}.` : ''}`)}`,
  fields: [{ key: 'z', label: 'z = ?', answer: (r) => r.z }, { key: 'tail', label: 'P(X > x) = ? (tra bảng Φ)', answer: (r) => r.tail }],
  explain: (r) => `z = ${num(r.z)}, P(X > x) = 1 − Φ(z) = ${num(r.tail, 5)}. Chia cho σ, không chia cho σ².`,
  observe: 'Tăng σ: cùng một ngưỡng x trở nên hiếm hơn hay bớt hiếm? Vì sao?'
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
const selectModel = {
  id: 'ch04-select-model',
  title: 'Cơ chế sinh dữ liệu nào, mô hình ấy',
  intro: 'Đọc tình huống, tự chọn mô hình và giả định quyết định. “Chưa đủ thông tin” là một câu trả lời hợp lệ.',
  controls: [select('case', 'Tình huống', Object.entries(SCENARIOS).map(([k], i) => [k, `Tình huống ${i + 1}`]))],
  model: (p) => SCENARIOS[p.case],
  view: (r, p, shown) => `<p class="vl-scenario">${r.text}</p>
    <ol class="vl-path">
      <li>Biến là số đếm hay số đo?</li><li>Có n cố định / có cơ chế thời gian không?</li><li>Giả định nào được đề bài cho?</li>
    </ol>${shown ? `<p class="vl-note">Đường đi: ${r.path.join(' → ')}.</p>` : ''}`,
  fields: [
    { key: 'model', type: 'choice', label: 'Mô hình', options: MODEL_OPTIONS, answer: (r) => r.model },
    { key: 'need', type: 'choice', label: 'Giả định quyết định', options: NEED_OPTIONS, answer: (r) => r.need },
    { key: 'v', label: 'Xác suất (gõ “không xác định” nếu chưa đủ thông tin)', answer: (r) => r.value }
  ],
  explain: (r) => (r.value === null ? 'Không được tự gán phân phối Chuẩn chỉ vì biến liên tục.' : `Kết quả ${pct(r.value, 3)} theo đúng giả định đã nêu; đổi cơ chế thì đổi mô hình.`),
  observe: 'Ở tình huống cuối, bạn cần thu thập thêm điều gì để chọn được mô hình?'
};

export const CH04_SPECS = [binomial, hypergeom, normal, selectModel];
