/** Bài 4.4 · Chọn mô hình xác suất theo cơ chế sinh dữ liệu. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { hypergeometricPMF } from '../../lens-math.js';
import { binomialPMF, poissonPMF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'keyword-guessing': { dim: 'C', label: 'Đoán mô hình theo từ khóa bề mặt mà không đọc cơ chế sinh dữ liệu' },
  'missing-info-forced': { dim: 'T', label: 'Ép chọn một phân phối khi đề thiếu thông tin cơ chế bắt buộc' },
  'discrete-vs-continuous': { dim: 'C', label: 'Nhầm biến đếm rời rạc (Nhị thức / Poisson) với biến đo liên tục (Chuẩn / Mũ)' },
  'poisson-vs-binomial': { dim: 'C', label: 'Nhầm đếm trong n cố định (Nhị thức) với đếm theo thời gian không có trần n (Poisson)' }
};
const DATA = 'Dữ liệu giả lập. ';
const n4 = (v) => num(v, 4);

const templates = [
  {
    id: '4.4-S1-a', level: 'S1', context: 'đếm lỗi trong lô hữu hạn rút không hoàn lại', structure: 'pick-hyper', skills: ['keyword-guessing', 'poisson-vs-binomial', 'missing-info-forced'],
    sample: { N: 20, K: 5, n: 4 },
    draw: drawFrom({ N: [15, 20], K: [4, 5], n: [3, 4] }),
    valid: () => true,
    build: ({ N, K, n }) => {
      const p0 = hypergeometricPMF(0, N, K, n);
      return {
        prompt: `${DATA}Lô có N = ${N} sản phẩm gồm K = ${K} sản phẩm lỗi. Rút kiểm tra n = ${n} sản phẩm KHÔNG HOÀN LẠI. Gọi X là số lỗi rút được.`,
        fig: F([['Miền giá trị', `Số nguyên, không hoàn lại từ lô nhỏ (${N})`], ['Tỷ lệ rút n/N', `${num(100 * n / N, 1)}% > 5%`], ['Mô hình', 'Siêu bội H(N, K, n)']]),
        steps: [
          pickQ('model', 'C', 'Mô hình nào khớp cơ chế sinh dữ liệu trên?', [
            ['Phân phối Siêu bội H(N, K, n)', null, 'Đúng: rút không hoàn lại từ lô hữu hạn nhỏ.'],
            ['Phân phối Nhị thức B(n, K/N)', 'keyword-guessing', 'Không hoàn lại từ lô nhỏ làm p đổi sau mỗi lần rút.'],
            ['Phân phối Poisson', 'poisson-vs-binomial', 'Số lần rút bị chặn bởi n và rút từ lô hữu hạn.'],
            ['Phân phối Chuẩn', 'discrete-vs-continuous', 'X là số đếm rời rạc trên tập nhỏ.']
          ], '0 1', 'Kiểm tra: có hoàn lại không? Cỡ lô N lớn hay nhỏ?',
          [`N = ${N}, n = ${n} (n/N > 5%), không hoàn lại.`, 'Hai ô đầu.', 'Rút không hoàn lại lô nhỏ ⇒ Siêu bội.', 'Nhị thức chỉ dùng khi có hoàn lại hoặc n/N ≤ 5%.', 'Luôn đọc cơ chế sinh dữ liệu trước khi tính.', 'Kiểm chặn trên và chặn dưới.']),
          numQ('p0', 'K', 'Theo mô hình vừa chọn, tính xác suất không có lỗi nào P(X = 0)?', p0, '2', 'Tính C(N−K, n) / C(N, n).',
            [`C(${N - K},${n}) / C(${N},${n}).`, 'Ô cuối.', 'PMF Siêu bội tại k = 0.', `=${n4(p0)}`, 'Khác với (1 − K/N)ⁿ.', 'Xác định đúng cơ chế không hoàn lại giúp chọn ngay công thức Siêu bội.'],
            { pct: true, tol: 0.002, wrongs: [['keyword-guessing', binomialPMF(0, n, K / N), 'Dùng Nhị thức', 'Phải tính bằng Siêu bội.']] })
        ]
      };
    }
  },
  {
    id: '4.4-S1-b', level: 'S1', context: 'đếm cuộc gọi đến tổng đài mỗi phút', structure: 'pick-poisson', skills: ['poisson-vs-binomial', 'discrete-vs-continuous', 'keyword-guessing'],
    sample: { lam: 3 },
    draw: drawFrom({ lam: [2, 3, 4] }),
    valid: () => true,
    build: ({ lam }) => {
      const p0 = poissonPMF(0, lam);
      return {
        prompt: `${DATA}Các cuộc gọi đến tổng đài độc lập, ngẫu nhiên với tốc độ ổn định trung bình λ = ${lam} cuộc/phút. Gọi X là số cuộc gọi trong 1 phút.`,
        fig: F([['Đặc trưng', 'Đếm sự kiện trong 1 khoảng thời gian, không có trần n'], ['Tham số', `λ = ${lam} cuộc/phút`], ['Mô hình', `Poisson(${lam})`]]),
        steps: [
          pickQ('model', 'C', 'Mô hình nào phù hợp với biến X?', [
            [`Phân phối Poisson(λ = ${lam})`, null, 'Đúng: đếm sự kiện xảy ra độc lập theo thời gian với tốc độ không đổi.'],
            ['Phân phối Nhị thức B(n, p)', 'poisson-vs-binomial', 'Không có số phép thử tối đa n cố định trước.'],
            ['Phân phối Mũ Exp(λ)', 'discrete-vs-continuous', 'Phân phối Mũ mô hình thời gian chờ (liên tục), còn X là số đếm (rời rạc).']
          ], '0 1', 'X là số đếm hay thời gian chờ? Có trần n không?',
          ['X đếm số cuộc trong 1 phút, không có trần n.', 'Hai ô đầu.', 'Đếm theo thời gian/không gian với tốc độ λ ổn định ⇒ Poisson.', 'Thời gian chờ giữa hai cuộc mới là phân phối Mũ.', 'Không ép thành Nhị thức khi không có n.', 'Kiểm điều kiện các sự kiện độc lập.']),
          numQ('p0', 'K', 'Xác suất không có cuộc gọi nào trong 1 phút P(X = 0) là bao nhiêu?', p0, '1 2', 'Với Poisson(λ), P(X = 0) = e^(−λ).',
            [`λ = ${lam}.`, 'Hai ô cuối.', 'P(X = 0) = e^(−λ).', `e^(−${lam}) = ${n4(p0)}`, 'Thuộc (0; 1).', 'Poisson mô hình hóa số sự kiện xảy ra ngẫu nhiên theo thời gian với tốc độ ổn định.'],
            { pct: true, tol: 0.002, wrongs: [['poisson-vs-binomial', 0, 'Cho rằng bằng 0', 'Ngay cả khi trung bình 3 cuộc/phút, vẫn có phút yên ắng (0 cuộc).']] })
        ]
      };
    }
  },
  {
    id: '4.4-S1-c', level: 'S1', context: 'thời gian chờ giữa hai yêu cầu liên tiếp', structure: 'pick-exponential', skills: ['discrete-vs-continuous', 'poisson-vs-binomial', 'keyword-guessing'],
    sample: { lam: 2, t: 1 },
    draw: drawFrom({ lam: [1, 2, 3], t: [1, 2] }),
    valid: () => true,
    build: ({ lam, t }) => {
      const surv = Math.exp(-lam * t);
      return {
        prompt: `${DATA}Yêu cầu đến máy chủ theo dòng ngẫu nhiên độc lập với tốc độ ổn định λ = ${lam} yêu cầu/phút. Gọi T là THỜI GIAN CHỜ (phút) đến yêu cầu tiếp theo.`,
        fig: F([['Đại lượng T', 'Thời gian chờ liên tục (T ≥ 0)'], ['Liên hệ Poisson', 'T > t ⇔ không có sự kiện nào trong [0; t]'], ['Mô hình', `Mũ Exp(${lam})`]]),
        steps: [
          pickQ('model', 'C', 'Biến thời gian chờ T tuân theo phân phối nào?', [
            [`Phân phối Mũ Exp(λ = ${lam})`, null, 'Đúng: khoảng thời gian chờ giữa các sự kiện Poisson là phân phối Mũ.'],
            [`Phân phối Poisson(${lam})`, 'discrete-vs-continuous', 'Poisson dùng để đếm SỐ sự kiện (rời rạc), không phải thời gian chờ (liên tục).'],
            ['Phân phối Nhị thức', 'keyword-guessing', 'T là đại lượng liên tục không âm.']
          ], '0 2', 'T là số nguyên đếm được hay thời gian liên tục?',
          ['T đo thời gian chờ (liên tục ≥ 0).', 'Ô 1 và ô 3.', 'Đếm số sự kiện ⇒ Poisson; đo thời gian chờ ⇒ Mũ.', 'Hai phân phối này là hai mặt của cùng một quá trình ngẫu nhiên.', 'Phân biệt rõ rời rạc vs liên tục.', 'Kiểm đơn vị của λ và t.']),
          numQ('surv', 'K', `Xác suất phải chờ HƠN ${t} phút P(T > ${t}) là bao nhiêu?`, surv, '1 2', 'P(T > t) = e^(−λt).',
            [`λ = ${lam}, t = ${t}.`, 'Hai ô cuối.', 'P(T > t) = e^(−λt).', `e^(−${lam * t}) = ${n4(surv)}`, 'Đúng bằng P(0 sự kiện trong t phút).', 'Phân phối Mũ và Poisson là hai mặt bổ sung của cùng một dòng sự kiện ngẫu nhiên.'],
            { pct: true, tol: 0.002, wrongs: [['keyword-guessing', 1 - surv, 'Tính P(T ≤ t)', 'Đề hỏi chờ HƠN t phút (đuôi phải).']] })
        ]
      };
    }
  },
  {
    id: '4.4-S2-a', level: 'S2', context: 'đề thiếu thông tin cơ chế sinh dữ liệu', structure: 'insufficient-info', skills: ['missing-info-forced', 'keyword-guessing', 'poisson-vs-binomial'],
    sample: { k: 3, p: 10 },
    draw: drawFrom({ k: [2, 3, 4], p: [10, 20] }),
    valid: () => true,
    build: ({ k, p }) => ({
      prompt: `${DATA}Một đề bài chỉ ghi: “Tỷ lệ lỗi là ${p}%. Tính xác suất có ${k} lỗi.” — không nói số lần thử n, không nói có hoàn lại hay không, cũng không nói khoảng thời gian.`,
      fig: F([['Đã biết', `Tỷ lệ ${p}% và mốc k = ${k}`], ['Thiếu', 'n cố định? Cỡ lô N? Độc lập? Hay khoảng thời gian?'], ['Kết luận đúng', 'Chưa đủ thông tin để chọn mô hình']]),
      steps: [
        numQ('minn', 'K', `Nếu bài toán là đếm số lỗi trong n lần thử, thì cỡ mẫu n tối thiểu phải bằng bao nhiêu để biến cố “${k} lỗi” có thể xảy ra?`, k, '0', 'Không thể có nhiều lỗi hơn tổng số lần thử n.',
          [`Mốc k = ${k} lỗi.`, 'Ô đầu.', 'Phải có n ≥ k.', `n ≥ ${k}`, 'Nhưng đề không hề cho biết n cụ thể.'],
          { unit: 'lần', wrongs: [['missing-info-forced', 100, 'Tự đoán n = 100', 'Không được tự bịa n; đề thiếu giả thiết.']] }),
        pickQ('model', 'T', 'Phản ứng đúng nhất của người làm thống kê trước đề bài này là gì?', [
          ['Kết luận chưa đủ thông tin và yêu cầu làm rõ cơ chế (n, N, độc lập, hay khoảng thời gian)', null, 'Đúng: không đoán mò mô hình khi thiếu giả thiết.'],
          [`Chọn ngay Nhị thức vì thấy tỷ lệ ${p}%`, 'missing-info-forced', 'Không có n thì ngay cả công thức B(n, p) cũng không viết được.'],
          [`Chọn ngay Poisson với λ = ${num(p / 100, 2)}`, 'keyword-guessing', 'Tỷ lệ phần trăm không phải tốc độ sự kiện trên khoảng thời gian.']
        ], '0 1 2', 'Đủ điều kiện để xác định một mô hình duy nhất chưa?',
        ['Thiếu hoàn toàn cơ chế sinh dữ liệu.', 'Cả ba ô.', 'Chọn sai mô hình còn nguy hiểm hơn nói “chưa đủ thông tin”.', 'Cần hỏi rõ: thử bao nhiêu lần? Có hoàn lại không? Độc lập không?', 'Đây là kỹ năng kiểm chứng quan trọng trong dự án thật.', 'Không ép công thức lên dữ liệu mơ hồ.', 'Dám dừng lại hỏi rõ cơ chế là phẩm chất quan trọng nhất khi mô hình hóa thực tế.'])
      ]
    })
  },
  {
    id: '4.4-S2-b', level: 'S2', context: 'đo sai số kích thước linh kiện đối xứng quanh chuẩn', structure: 'pick-normal', skills: ['discrete-vs-continuous', 'keyword-guessing', 'missing-info-forced'],
    sample: { mu: 50, sd: 2 },
    draw: drawFrom({ mu: [50, 100], sd: [2, 5] }),
    valid: () => true,
    build: ({ mu, sd }) => ({
      prompt: `${DATA}Đường kính trục máy X (mm) đo bằng thước kẹp điện tử, biến thiên liên tục, hình chuông đối xứng quanh μ = ${mu} mm với σ = ${sd} mm do tổng hợp nhiều nhiễu nhỏ độc lập.`,
      fig: F([['Loại biến', 'Đo lường liên tục, đối xứng hình chuông'], ['Tham số', `μ = ${mu} mm, σ = ${sd} mm`], ['Mô hình', `Chuẩn N(${mu}; ${sd}²)`]]),
      steps: [
        pickQ('model', 'C', 'Mô hình phù hợp nhất cho đường kính X là gì?', [
          [`Phân phối Chuẩn N(${mu}; ${sd}²)`, null, 'Đúng: đo lường liên tục, đối xứng, tổng nhiều nhiễu nhỏ.'],
          ['Phân phối Poisson', 'discrete-vs-continuous', 'Đường kính là biến liên tục, không phải số đếm nguyên.'],
          ['Phân phối Siêu bội', 'keyword-guessing', 'Không phải bài toán đếm số phần tử lỗi rút từ lô.']
        ], '0 2', 'Chú ý: liên tục, đối xứng, tổng nhiều nhiễu nhỏ.',
        ['Đo kích thước liên tục hình chuông ⇒ Chuẩn.', 'Ô đầu và ô cuối.', 'Biến liên tục không thể dùng mô hình rời rạc.', 'Cần vẫn kiểm tra thực tế không có hai đỉnh hay lệch mạnh.', 'Dùng z = (x−μ)/σ để tính xác suất khoảng.', 'P(X = μ) = 0 vì là biến liên tục.']),
        numQ('hi2', 'K', `Với N(${mu}; ${sd}²), biên trên μ + 2σ bằng bao nhiêu mm?`, mu + 2 * sd, '1 2', 'Tính μ + 2·σ.',
          [`μ = ${mu}, σ = ${sd}.`, 'Hai ô cuối.', 'μ + 2σ.', `${mu} + 2×${sd} = ${mu + 2 * sd} mm`, 'Khoảng μ ± 2σ chứa ~95% sản phẩm nếu thật sự là Chuẩn.'],
          { unit: 'mm', wrongs: [['keyword-guessing', mu + sd, 'Chỉ cộng 1σ', 'Đề hỏi mốc +2σ.']] }),
        pickQ('warn', 'T', 'Nếu xưởng có hai máy tiện chạy ở hai mức tâm khác nhau (48 mm và 52 mm) trộn chung vào một thùng, phân phối Chuẩn đơn còn hợp không?', [
          ['Không: trộn hai nhóm khác tâm tạo phân phối hai đỉnh (bimodal), không còn hình chuông đơn', null, 'Đúng: phải tách theo từng máy trước khi mô hình hóa.'],
          ['Vẫn hợp vì đều là biến liên tục', 'missing-info-forced', 'Liên tục chưa đủ; cần hình chuông một đỉnh đối xứng.'],
          ['Chuyển sang dùng Nhị thức', 'discrete-vs-continuous', 'Vẫn là biến đo liên tục, chỉ là hỗn hợp hai phân phối.']
        ], '0', 'Trộn hai máy lệch tâm sẽ cho hình dạng gì?',
        ['Hai máy lệch tâm ⇒ 2 đỉnh.', 'Ô đầu.', 'Phải vẽ histogram để phát hiện hỗn hợp nhiều nguồn.', 'Tách từng máy rồi mới khớp Chuẩn riêng.', 'Không bao giờ giả định Chuẩn mù quáng.', 'Giả thiết hình dạng quan trọng ngang tham số μ, σ.', 'Luôn tách dữ liệu theo nguồn trước khi khớp phân phối Chuẩn.'])
      ]
    })
  },
  {
    id: '4.4-S2-c', level: 'S2', context: 'đếm số câu truy vấn lỗi trong 100 truy vấn độc lập', structure: 'pick-binomial', skills: ['poisson-vs-binomial', 'keyword-guessing', 'missing-info-forced'],
    sample: { n: 5, p: 20 },
    draw: drawFrom({ n: [4, 5], p: [10, 20] }),
    valid: () => true,
    build: ({ n, p }) => {
      const pr = p / 100; const p1 = binomialPMF(1, n, pr);
      return {
        prompt: `${DATA}Gửi đúng n = ${n} truy vấn độc lập tới dịch vụ, mỗi truy vấn có xác suất timeout không đổi p = ${num(pr, 2)}. Gọi X là số truy vấn bị timeout.`,
        fig: F([['Cơ chế', `n = ${n} cố định, độc lập, p = ${num(pr, 2)} không đổi`], ['Mô hình', `Nhị thức B(${n}; ${num(pr, 2)})`], ['P(X = 1)', `=${n4(p1)}`]]),
        steps: [
          pickQ('model', 'C', 'Mô hình đúng cho X là gì?', [
            [`Phân phối Nhị thức B(${n}; ${num(pr, 2)})`, null, 'Đúng: thỏa đủ 3 điều kiện n cố định, độc lập, p không đổi.'],
            ['Phân phối Siêu bội', 'keyword-guessing', 'Không rút từ lô hữu hạn; p không đổi giữa các lần gửi.'],
            ['Phân phối Mũ', 'discrete-vs-continuous', 'X là số đếm rời rạc trong {0,…,n}.']
          ], '0 1', 'Kiểm tra đủ 3 điều kiện của Nhị thức.',
          [`n = ${n} cố định, độc lập, p = ${num(pr, 2)}.`, 'Hai ô đầu.', 'Khớp hoàn toàn định nghĩa B(n, p).', 'Không nhầm với Poisson vì n nhỏ và cố định.', 'Không nhầm với Siêu bội vì p giữ nguyên.', 'Áp công thức PMF Nhị thức.']),
          numQ('p1', 'K', 'Tính P(X = 1)?', p1, '1 2', 'Tính C(n, 1)·p·(1 − p)ⁿ⁻¹.',
            [`C(${n},1) = ${n}, p = ${num(pr, 2)}.`, 'Hai ô cuối.', 'P(X = 1) = n·p·(1−p)ⁿ⁻¹.', `=${n4(p1)}`, 'Thuộc [0; 1].', 'Đủ 3 điều kiện (n cố định, độc lập, p không đổi) thì Nhị thức là lựa chọn chính xác.'],
            { pct: true, tol: 0.002, wrongs: [['keyword-guessing', pr * ((1 - pr) ** (n - 1)), 'Quên nhân C(n,1) = n', 'Truy vấn lỗi có thể nằm ở bất kỳ vị trí nào.']] })
        ]
      };
    }
  },
  {
    id: '4.4-S3-a', level: 'S3', transfer: true, context: 'tách bốn bài toán thực tế về đúng mô hình', structure: 'four-way-matrix', skills: ['poisson-vs-binomial', 'discrete-vs-continuous', 'keyword-guessing'],
    sample: { lam: 3 },
    draw: drawFrom({ lam: [2, 3, 4, 5] }),
    valid: () => true,
    build: ({ lam }) => ({
      prompt: `${DATA}Một trung tâm dữ liệu theo dõi hai chỉ số cùng lúc: (A) Số yêu cầu đến trong 10 giây (tốc độ đều ${lam} yêu cầu/10 giây); (B) Độ trễ xử lý một yêu cầu (mili-giây, đo liên tục).`,
      fig: T(['Chỉ số', 'Bản chất', 'Mô hình gợi ý'], [['A: Số yêu cầu / 10 giây', 'Đếm rời rạc theo thời gian', `Poisson(${lam})`], ['B: Độ trễ xử lý (ms)', 'Đo lường liên tục', 'Liên tục (kiểm hình dạng)']]),
      steps: [
        numQ('p0', 'K', `Theo mô hình Poisson(${lam}) cho chỉ số A, xác suất không có yêu cầu nào trong 10 giây P(A = 0) = e^(−${lam}) là bao nhiêu?`, poissonPMF(0, lam), 'r0', 'Tính e^(−λ).',
          [`λ = ${lam}.`, 'Hàng A.', 'P(A = 0) = e^(−λ).', `e^(−${lam}) = ${n4(poissonPMF(0, lam))}`, 'Thuộc (0; 1).'],
          { pct: true, tol: 0.002, wrongs: [['poisson-vs-binomial', 0, 'Cho rằng bằng 0', 'Vẫn có khả năng 0 sự kiện trong 10 giây.']] }),
        pickQ('b', 'T', 'Với chỉ số B (độ trễ ms), có nên lập tức giả định phân phối Chuẩn không?', [
          ['Không: độ trễ mạng thường lệch phải (có đuôi dài), cần vẽ dữ liệu kiểm tra trước khi chọn mô hình liên tục', null, 'Đúng: biết là liên tục chưa đủ để kết luận Chuẩn.'],
          ['Có: cứ biến liên tục là dùng phân phối Chuẩn', 'missing-info-forced', 'Có nhiều phân phối liên tục khác như Mũ, Lognormal, Gamma.'],
          ['Chuyển sang dùng Siêu bội', 'discrete-vs-continuous', 'Độ trễ là biến liên tục, không phải đếm từ lô hữu hạn.']
        ], 'r1', 'Độ trễ mạng có đối xứng không?',
        ['Độ trễ bị chặn ở 0 và hay có đuôi phải dài.', 'Hàng B.', 'Liên tục ≠ tự động là Chuẩn.', 'Kiểm histogram trước khi chọn Chuẩn hay Mũ/Lognormal.', 'Báo cáo p95, p99 thường tốt hơn chỉ nhìn trung bình.', 'Cơ chế sinh dữ liệu quyết định mô hình.', 'Không bao giờ mặc định mọi biến liên tục đều tuân theo phân phối Chuẩn.'])
      ]
    })
  },
  {
    id: '4.4-S3-b', level: 'S3', transfer: true, context: 'lưu lượng giờ cao điểm không còn tốc độ ổn định', structure: 'poisson-assumption-break', skills: ['missing-info-forced', 'poisson-vs-binomial', 'keyword-guessing'],
    sample: { lam: 4 },
    draw: drawFrom({ lam: [2, 4, 6, 8] }),
    valid: () => true,
    build: ({ lam }) => ({
      prompt: `${DATA}Một trang web trung bình cả ngày nhận ${lam} đơn/phút (tức ${lam * 60} đơn/giờ), nhưng thực tế 23 giờ gần như 0 đơn và đúng 12h trưa flash-sale dồn 90% số đơn vào 5 phút.`,
      fig: F([['Trung bình cả ngày', `${lam} đơn/phút`], ['Thực tế', 'Tốc độ λ thay đổi cực mạnh theo giờ và dồn cụm']]),
      steps: [
        numQ('hour', 'K', 'Nếu dùng tốc độ trung bình cả ngày, kỳ vọng số đơn trong 1 giờ là bao nhiêu?', lam * 60, '0', 'Nhân tốc độ phút với 60.',
          [`${lam} đơn/phút × 60 phút.`, 'Ô đầu.', 'λ_giờ = 60·λ_phút.', `${lam} × 60 = ${lam * 60}`, 'Con số trung bình này che khuất đỉnh flash-sale.'],
          { unit: 'đơn', wrongs: [['keyword-guessing', lam, 'Quên nhân 60 phút', '1 giờ có 60 phút.']] }),
        pickQ('valid', 'T', `Dùng một phân phối Poisson(${lam}) duy nhất cho mọi phút trong ngày có đúng không?`, [
          ['Sai: vi phạm giả thiết tốc độ λ không đổi và độc lập; cần tách theo khung giờ hoặc dùng mô hình khác', null, 'Đúng: Poisson đồng nhất đòi hỏi λ ổn định.'],
          ['Đúng: miễn có tốc độ trung bình trên phút là dùng được Poisson', 'keyword-guessing', 'Trung bình gộp che mất đỉnh flash-sale.'],
          ['Chỉ cần đổi sang Nhị thức là xong', 'poisson-vs-binomial', 'Nhị thức cũng đòi hỏi p không đổi.']
        ], '0 1', 'Tốc độ λ có ổn định trong cả ngày không?',
        ['Flash-sale làm λ nhảy vọt gấp hàng chục lần.', 'Cả hai ô.', 'Poisson đồng nhất yêu cầu tốc độ ổn định theo thời gian.', 'Nếu dùng Poisson(4) cho 12h trưa sẽ sập máy chủ vì ước lượng quá thấp.', 'Giải pháp: tách mô hình theo từng khung giờ (Poisson không đồng nhất).', 'Luôn kiểm tra tính ổn định theo thời gian.', 'Kiểm tra tính ổn định của tốc độ λ giúp tránh đánh giá quá thấp tải cao điểm.'])
      ]
    })
  },
  {
    id: '4.4-S3-c', level: 'S3', transfer: true, context: 'xấp xỉ Poisson cho Nhị thức khi n lớn p rất nhỏ', structure: 'binom-to-poisson', skills: ['poisson-vs-binomial', 'keyword-guessing', 'missing-info-forced'],
    sample: { n: 1000, lam: 2 },
    draw: drawFrom({ n: [500, 1000], lam: [2, 3] }),
    valid: () => true,
    build: ({ n, lam }) => {
      const p = lam / n; const p0 = poissonPMF(0, lam);
      return {
        prompt: `${DATA}Gửi n = ${n} gói tin độc lập, mỗi gói có xác suất lỗi rất nhỏ p = ${num(p, 4)} (nên λ = np = ${lam}).`,
        fig: F([['Gốc', `Nhị thức B(${n}; ${num(p, 4)})`], ['Xấp xỉ Poisson', `λ = np = ${lam}`], ['P(X = 0) ≈ e^(−λ)', `=${n4(p0)}`]]),
        steps: [
          numQ('lam', 'K', 'Tham số λ = n·p khi xấp xỉ bằng Poisson là bao nhiêu?', lam, '0 1', 'Nhân n với p.',
            [`n = ${n}, p = ${num(p, 4)}.`, 'Hai ô đầu.', 'λ = n·p.', `${n} × ${num(p, 4)} = ${lam}`, 'Đây là số lỗi kỳ vọng.'],
            { wrongs: [['poisson-vs-binomial', p, 'Lấy luôn p', 'Phải nhân p với n để ra số lỗi kỳ vọng λ.']] }),
          numQ('p0', 'K', `Dùng xấp xỉ Poisson(${lam}), tính P(X = 0) = e^(−${lam})?`, p0, '1 2', 'Thay λ vào e^(−λ).',
            [`λ = ${lam}.`, 'Hai ô cuối.', 'P(X = 0) ≈ e^(−λ).', `e^(−${lam}) = ${n4(p0)}`, `Rất sát với (1 − ${num(p, 4)})^${n}.`, 'Khi n lớn và p rất nhỏ, Poisson(np) xấp xỉ cực nhanh cho Nhị thức B(n, p).'],
            { pct: true, tol: 0.002, wrongs: [['keyword-guessing', 1 - p0, 'Tính 1 − e^(−λ)', '1 − e^(−λ) là P(X ≥ 1), không phải P(X = 0).']] })
        ]
      };
    }
  },
  {
    id: '4.4-F-a', level: 'F', context: 'phân biệt biến rời rạc và biến liên tục', structure: 'base-disc-cont', skills: ['discrete-vs-continuous', 'unsure'],
    sample: { lam: 2 },
    draw: drawFrom({ lam: [1, 2, 3, 4] }),
    valid: () => true,
    build: ({ lam }) => ({
      prompt: `${DATA}Xét hai biến của cùng dòng email (tốc độ ${lam} email/giờ): (1) Số email trong 1 giờ; (2) Thời gian chờ (giờ) tới email tiếp theo.`,
      fig: T(['Biến', 'Giá trị có thể nhận', 'Loại'], [['(1) Số email', '0, 1, 2, 3, …', 'Rời rạc'], ['(2) Thời gian chờ', 'Mọi số thực ≥ 0', 'Liên tục']]),
      steps: [
        numQ('p0', 'K', `Với tốc độ λ = ${lam}/giờ, xác suất chờ hơn 1 giờ (cũng là 0 email trong 1 giờ) e^(−${lam}) là bao nhiêu?`, Math.exp(-lam), 'r0 r1', 'Tính e^(−λ).',
          [`λ = ${lam}.`, 'Cả hai hàng.', 'P(T > 1) = P(X = 0) = e^(−λ).', `e^(−${lam}) = ${n4(Math.exp(-lam))}`, 'Liên kết giữa rời rạc Poisson và liên tục Mũ.'],
          { pct: true, tol: 0.002, wrongs: [['discrete-vs-continuous', 1 - Math.exp(-lam), 'Tính 1 − e^(−λ)', 'Đề hỏi chờ HƠN 1 giờ (0 sự kiện).']] }),
        pickQ('type', 'C', 'Cặp phân loại nào đúng?', [
          ['(1) Rời rạc (gợi ý Poisson), (2) Liên tục (gợi ý Mũ)', null, 'Đúng: số đếm là rời rạc, thời gian là liên tục.'],
          ['Cả hai đều là biến rời rạc', 'discrete-vs-continuous', 'Thời gian đo được mọi số thực không âm (như 1,27 giờ).']
        ], 'r0 r1', 'Phân biệt đếm nguyên với đo liên tục.',
        ['Đếm → rời rạc; đo thời gian → liên tục.', 'Hai hàng.', 'Bước đầu tiên khi chọn mô hình là phân loại rời rạc/liên tục.', 'Tách ngay nửa danh sách mô hình.', 'Poisson và Mũ đi cặp với nhau.', 'Kiểm đơn vị của biến.', 'Phân biệt rời rạc với liên tục là bước sàng lọc đầu tiên khi chọn mô hình.'])
      ]
    })
  },
  {
    id: '4.4-F-b', level: 'F', context: 'phân biệt có trần n với không có trần n', structure: 'base-cap-n', skills: ['poisson-vs-binomial', 'unsure'],
    sample: { lam: 3 },
    draw: drawFrom({ lam: [2, 3, 4, 5] }),
    valid: () => true,
    build: ({ lam }) => ({
      prompt: `${DATA}Biến X đếm số khách bước vào cửa hàng trong 1 giờ với tốc độ ổn định ${lam} khách/giờ (không giới hạn trước số khách tối đa).`,
      fig: F([['Có trần n cố định?', 'Không'], ['Kỳ vọng E(X)', `=${lam}`]]),
      steps: [
        numQ('ex', 'K', 'Kỳ vọng số khách trong 1 giờ E(X) bằng bao nhiêu?', lam, '1', 'Với Poisson(λ), E(X) = λ.',
          [`λ = ${lam}.`, 'Ô thứ hai.', 'E(X) = λ.', `${lam}`, 'Không cần biết n.'],
          { unit: 'khách', wrongs: [['poisson-vs-binomial', 0, 'Cho rằng bằng 0', 'Tốc độ trung bình là λ khách/giờ.']] }),
        pickQ('m', 'C', 'Nên ưu tiên xét Nhị thức hay Poisson?', [
          ['Poisson (nếu khách đến độc lập với tốc độ ổn định)', null, 'Đúng: đếm sự kiện theo thời gian không có trần n.'],
          ['Nhị thức vì đếm số khách', 'poisson-vs-binomial', 'Đề không có số phép thử cố định n.']
        ], '0 1', 'Có số lần thử tối đa n nào cố định trước không?',
        ['Không có trần n.', 'Hai ô.', 'Có n cố định → Nhị thức; theo thời gian → Poisson.', 'Không tự bịa tham số n.', 'Kiểm tốc độ khách đến có ổn định không.', 'Đọc kỹ bối cảnh.', 'Kiểm tra xem có số phép thử trần n hay không giúp tách ngay Nhị thức và Poisson.'])
      ]
    })
  },
  {
    id: '4.4-F-c', level: 'F', context: 'dám kết luận chưa đủ thông tin', structure: 'base-missing', skills: ['missing-info-forced', 'keyword-guessing', 'unsure'],
    sample: { k: 2 },
    draw: drawFrom({ k: [2, 3, 4, 5] }),
    valid: () => true,
    build: ({ k }) => ({
      prompt: `${DATA}Đề chỉ nói: “Xác suất hỏng là 5%. Tính xác suất có đúng ${k} cái hỏng.”`,
      fig: F([['Thiếu', 'Không biết kiểm tra bao nhiêu cái (n) hay rút thế nào'], ['Kết luận', 'Chưa đủ thông tin']]),
      steps: [
        numQ('minn', 'K', `Để có thể xảy ra ${k} cái hỏng, số sản phẩm kiểm tra n ít nhất phải bằng bao nhiêu?`, k, '0', 'n không thể nhỏ hơn k.',
          [`k = ${k}.`, 'Ô đầu.', 'Điều kiện cần là n ≥ k.', `${k}`, 'Nhưng đề không cho biết n cụ thể.'],
          { unit: 'cái', wrongs: [['missing-info-forced', 100, 'Tự đặt n = 100', 'Không tự bịa n khi đề không cho.']] }),
        pickQ('m', 'T', 'Có tính được đáp số cụ thể từ đề bài này không?', [
          ['Không: chưa biết số phép thử n hay cơ chế lấy mẫu', null, 'Đúng: phải yêu cầu bổ sung giả thiết.'],
          ['Có: tự đặt n = 10 rồi bấm Nhị thức', 'missing-info-forced', 'Không được tự bịa n khi đề không cho.']
        ], '0 1', 'Kiểm tra đủ tham số chưa.',
        ['Thiếu n và cơ chế.', 'Hai ô.', 'Trả lời “Chưa đủ thông tin” là câu trả lời khoa học khi thiếu giả thiết.', 'Không tự điền số cho đề.', 'Hỏi lại chủ bài toán về quy trình thu thập.', 'Cơ chế trước, công thức sau.', 'Không bao giờ tự bịa tham số để ép một bài toán thiếu dữ kiện ra con số.'])
      ]
    })
  }
];
export default templates;

export const contrasts = {
  'keyword-guessing': {
    title: 'Đọc cơ chế thay vì đoán từ khóa', cases: [
      { name: 'Rút từ lô nhỏ', fig: F([['N=15, không hoàn lại', 'Siêu bội H(N, K, n)']]), hl: '0', text: 'p thay đổi sau mỗi lần rút.' },
      { name: 'Thử độc lập', fig: F([['n cố định, p không đổi', 'Nhị thức B(n, p)']]), hl: '0', text: 'Các lần thử độc lập.' }],
    ask: 'Dữ liệu được sinh ra theo cơ chế nào?'
  },
  'poisson-vs-binomial': {
    title: 'Nhị thức (có n cố định) vs Poisson (theo thời gian)', cases: [
      { name: 'Nhị thức', fig: F([['n = 50 truy vấn', 'X ∈ {0, 1, …, 50}']]), hl: '0', text: 'Bị chặn trên bởi n.' },
      { name: 'Poisson', fig: F([['Trong 1 phút', 'X ∈ {0, 1, 2, …}']]), hl: '0', text: 'Không có trần n cố định.' }],
    ask: 'Có số phép thử tối đa n cố định trước không?'
  },
  'discrete-vs-continuous': {
    title: 'Biến đếm rời rạc vs Biến đo liên tục', cases: [
      { name: 'Rời rạc (đếm)', fig: F([['Số cuộc gọi / phút', 'Poisson(λ)']]), hl: '0', text: 'Giá trị nguyên 0, 1, 2, …' },
      { name: 'Liên tục (đo)', fig: F([['Thời gian chờ (phút)', 'Mũ Exp(λ)']]), hl: '0', text: 'Mọi số thực ≥ 0.' }],
    ask: 'Biến đang xét là số đếm nguyên hay đại lượng đo liên tục?'
  }
};
contrasts['missing-info-forced'] = contrasts['keyword-guessing'];
contrasts.default = contrasts['keyword-guessing'];
