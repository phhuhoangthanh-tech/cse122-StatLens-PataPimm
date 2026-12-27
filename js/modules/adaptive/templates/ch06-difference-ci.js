/** Bài 6.4 · Khoảng tin cậy cho hiệu hai trung bình / hai tỷ lệ: đảo hiệu [L, U] → [−U, −L], mốc 0 và ý nghĩa thực tiễn. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F, I } from '../../visual-lens/examples.js';
import { normalQuantile } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'reverse-ci-bounds': { dim: 'K', label: 'Đảo chiều hiệu (A − B sang B − A) nhưng chỉ đổi dấu mà quên đảo vị trí cận trên/dưới: [L, U] phải thành [−U, −L]' },
  'zero-means-equal': { dim: 'C', label: 'Thấy KTC của hiệu chứa 0 liền kết luận hai nhóm chắc chắn bằng nhau tuyệt đối (hoặc đọc sai dấu âm/dương)' },
  'overlap-two-cis': { dim: 'C', label: 'So hai KTC riêng lẻ có chồng lấn nhau không thay vì lập trực tiếp KTC cho hiệu (hoặc dùng pooled SE cho KTC tỷ lệ)' },
  'stat-vs-practical': { dim: 'T', label: 'Chỉ nhìn KTC không chứa 0 để triển khai mà bỏ qua ngưỡng cải thiện có ý nghĩa thực tiễn và thiết kế ghép cặp' }
};
const DATA = 'Dữ liệu giả lập. ';
const Z95 = normalQuantile(0.975);
const n3 = (v) => num(v, 3);
const n4 = (v) => num(v, 4);

const templates = [
  {
    id: '6.4-S1-a', level: 'S1', context: 'đảo chiều hiệu làm khoảng [L; U] biến thành [−U; −L]', structure: 'invert-difference-interval', skills: ['reverse-ci-bounds'],
    sample: { lo: 1.2, hi: 4.8 },
    draw: drawFrom({ lo: [1.2, 1.5, -1.5, -2.0], hi: [4.8, 5.5, 3.5] }),
    valid: ({ lo, hi }) => hi > lo + 2 && Math.abs(lo) !== Math.abs(hi),
    build: ({ lo, hi }) => ({
      prompt: `${DATA}Khoảng tin cậy 95% cho hiệu độ trễ theo chiều (Bản Cũ − Bản Mới) là [L; U] = [${num(lo)}; ${num(hi)}] ms. Nay báo cáo yêu cầu viết lại theo chiều (Bản Mới − Bản Cũ).`,
      fig: I([[lo, hi, 'Cũ − Mới: [L; U]', (lo + hi) / 2], [-hi, -lo, 'Mới − Cũ: [−U; −L]', -(lo + hi) / 2]], [[0, 'Mốc 0']], 'Hiệu độ trễ (ms)'),
      steps: [
        numQ('newLo', 'K', 'Cận dưới MỚI (số nhỏ hơn) của khoảng 95% cho (Bản Mới − Bản Cũ) bằng bao nhiêu ms?', -hi, '1', 'Nhân cả đoạn với −1 đảo ngược thứ tự bất đẳng thức: L ≤ Δ ≤ U ⇔ −U ≤ −Δ ≤ −L!',
          [`L = ${num(lo)}, U = ${num(hi)}.`, 'Đầu mút trái của đoạn Mới − Cũ.', 'Cận dưới mới = −U (âm của cận trên cũ!).', `−(${num(hi)}) = ${num(-hi)} ms`, `Nhỏ hơn cận trên mới (${num(-lo)} ms).`],
          { tol: 0.01, unit: 'ms', wrongs: [['reverse-ci-bounds', -lo, `Lấy −L = ${num(-lo)} làm cận dưới`, `−L lớn hơn −U! Khi đổi dấu bất đẳng thức, cận trên cũ U mới lật xuống thành cận dưới mới −U.`], ['reverse-ci-bounds', lo, 'Giữ nguyên cận cũ', 'Đảo chiều hiệu phải đổi dấu và đảo đầu mút.']] }),
        numQ('newHi', 'K', 'Cận trên MỚI (số lớn hơn) của khoảng 95% cho (Bản Mới − Bản Cũ) bằng bao nhiêu ms?', -lo, '0 1 v0', 'Cận trên mới bằng −L.',
          [`L = ${num(lo)}.`, 'Hai đoạn đối xứng gương qua mốc 0.', 'Cận trên mới = −L.', `−(${num(lo)}) = ${num(-lo)} ms`, `Khoảng mới [${num(-hi)}; ${num(-lo)}] có đúng cùng độ rộng ${num(hi - lo)} ms.`, 'Quy tắc đối xứng gương [L; U] → [−U; −L] bảo đảm mọi kết luận về việc chứa 0 hay độ lớn cải thiện hoàn toàn nhất quán dù viết chiều nào.'],
          { tol: 0.01, unit: 'ms', wrongs: [['reverse-ci-bounds', -hi, 'Lấy −U làm cận trên', '−U là số nhỏ hơn (cận dưới mới), còn −L mới là cận trên mới!']] })
      ]
    })
  },
  {
    id: '6.4-S1-b', level: 'S1', context: 'lập KTC 95% cho hiệu hai trung bình độc lập và đối chiếu mốc 0', structure: 'two-means-diff-ci', skills: ['overlap-two-cis', 'reverse-ci-bounds'],
    sample: { m1: 30, m2: 26, s1: 5, s2: 5, n: 25 },
    draw: drawFrom({ m1: [30, 32], m2: [26, 25], s1: [5], s2: [5], n: [25] }),
    valid: ({ m1, m2 }) => m1 > m2 + 2,
    build: ({ m1, m2, s1, s2, n }) => {
      const d = m1 - m2; const se = Math.sqrt((s1 * s1 + s2 * s2) / n);
      const tCrit = 2.0106; const lo = d - tCrit * se; const hi = d + tCrit * se;
      return {
        prompt: `${DATA}Hai mẫu độc lập mỗi nhóm n = ${n}: Bản Cũ có x̄₁ = ${m1} (s₁ = ${s1}), Bản Mới có x̄₂ = ${m2} (s₂ = ${s2}). Biết df = 48 có t*₀,₉₇₅ ≈ 2,0106.`,
        fig: I([[lo, hi, 'KTC 95% cho (μ_cũ − μ_mới)', d]], [[0, 'Không đổi (0)']], 'Mức giảm (đơn vị)'),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn SE = √(s₁²/n₁ + s₂²/n₂) bằng bao nhiêu?', se, 'm0', 'Cộng hai phương sai trung bình rồi lấy căn.',
            [`s₁ = ${s1}, s₂ = ${s2}, n = ${n}.`, 'Tâm khoảng hiệu.', 'SE = √(s₁²/n + s₂²/n).', `√((${s1 * s1} + ${s2 * s2})/${n}) = ${n4(se)}`, 'Dương.'],
            { tol: 0.005, wrongs: [['overlap-two-cis', 0, 'Trừ hai phương sai bằng nhau ra 0', 'Hiệu hai mẫu độc lập luôn CỘNG hai phương sai!'], ['overlap-two-cis', (s1 * s1 + s2 * s2) / n, 'Quên lấy căn bậc hai', 'Đó là phương sai của hiệu.']] }),
          numQ('lo', 'K', 'Cận dưới L = (x̄₁ − x̄₂) − t*·SE của KTC 95% bằng bao nhiêu?', lo, '0 v0', 'Lấy hiệu dương trừ đi t*·SE.',
            [`Δ = ${d}, ME = 2,0106 × ${n4(se)} = ${n3(tCrit * se)}.`, 'Đoạn KTC nằm hẳn bên phải mốc 0.', 'L = Δ − t*·SE.', `${d} − ${n3(tCrit * se)} = ${n3(lo)}`, 'L > 0 nên cả khoảng dương (không chứa 0): có bằng chứng Bản Cũ chậm hơn Bản Mới!', 'Đặt mốc 0 làm tham chiếu trên KTC của hiệu cho thấy ngay cả chiều hướng lẫn biên độ chênh lệch.'],
            { tol: 0.02, wrongs: [['reverse-ci-bounds', -hi, 'Tính theo chiều ngược lại Mới − Cũ', 'Đề hỏi chiều (μ_cũ − μ_mới).']] })
        ]
      };
    }
  },
  {
    id: '6.4-S1-c', level: 'S1', context: 'KTC không gộp (unpooled) cho hiệu hai tỷ lệ và ý nghĩa khi chứa 0', structure: 'two-proportions-unpooled-ci', skills: ['zero-means-equal', 'overlap-two-cis', 'reverse-ci-bounds'],
    sample: { p1: 20, p2: 27, n: 200, n2: 200 },
    draw: drawFrom({ p1: [20], p2: [26, 27], n: [200], n2: [200, 250] }),
    valid: ({ p1, p2, n, n2 }) => { const a = p1 / 100; const b = p2 / 100; const se = Math.sqrt(a * (1 - a) / n + b * (1 - b) / n2); return b - a - Z95 * se < -0.003; },
    build: ({ p1, p2, n, n2 }) => {
      const a = p1 / 100; const b = p2 / 100; const d = b - a;
      const se = Math.sqrt(a * (1 - a) / n + b * (1 - b) / n2);
      const lo = d - Z95 * se; const hi = d + Z95 * se;
      const pPool = (a * n + b * n2) / (n + n2);
      const sePool = Math.sqrt(pPool * (1 - pPool) * (1 / n + 1 / n2));
      return {
        prompt: `${DATA}Thử nghiệm A/B độc lập: Nhóm A (n₁ = ${n}) đạt p̂₁ = ${p1}%; Nhóm B (n₂ = ${n2}) đạt p̂₂ = ${p2}%. Dựng KTC 95% cho hiệu (p_B − p_A).`,
        fig: I([[lo, hi, `KTC 95% (p_B − p_A)`, d]], [[0, 'Mốc 0']], 'Hiệu tỷ lệ'),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn KHÔNG GỘP (unpooled) SE = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂] bằng bao nhiêu?', se, 'm0', 'Khi lập KTC cho hiệu hai tỷ lệ, dùng riêng p̂₁ và p̂₂ của từng nhóm (không gộp!).',
            [`p̂₁ = ${num(a, 2)} (n₁=${n}), p̂₂ = ${num(b, 2)} (n₂=${n2}).`, 'Tâm khoảng.', 'SE_unpooled = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂].', `=${n4(se)}`, 'Dùng unpooled vì KTC không đặt giả thuyết H₀: p₁ = p₂.'],
            { tol: 0.0004, wrongs: [['overlap-two-cis', a * (1 - a) / n + b * (1 - b) / n2, 'Quên lấy căn bậc hai', 'Phải lấy căn tổng hai phương sai.']] }),
          pickQ('zero', 'C', `Khoảng tin cậy 95% tính ra là [${num(lo * 100, 2)}%; +${num(hi * 100, 2)}%] (cắt qua số 0). Kết luận nào ĐÚNG?`, [
            ['Ở mức 95%, dữ liệu chưa đủ bằng chứng để loại trừ khả năng p_B = p_A, nhưng KHÔNG chứng minh A và B giống hệt nhau (hiệu thật vẫn có thể lên tới +15 đpt!)', null, 'Đúng: chứa 0 là “chưa đủ bằng chứng khác nhau”, tuyệt đối không phải “chứng minh bằng nhau”!'],
            ['Chứng minh chắc chắn 95% rằng giao diện B và A có tỷ lệ chuyển đổi bằng nhau tuyệt đối (hiệu = 0)', 'zero-means-equal', `0 chỉ là một điểm trong khoảng rất rộng từ ${num(lo * 100, 1)}% đến +${num(hi * 100, 1)}%!`],
            ['Vì tâm +7% dương nên chắc chắn B tốt hơn A ở mức tin cậy 95%', 'reverse-ci-bounds', 'Cận dưới âm nghĩa là khả năng B kém hơn A đôi chút vẫn chưa bị loại trừ.']
          ], '0 v0', 'Nhìn cả hai đầu khoảng: ngoài điểm 0, khoảng còn chứa những mức chênh nào?',
          [`Khoảng trải từ ${num(lo * 100, 2)}% tới +${num(hi * 100, 2)}%.`, 'Đoạn KTC cắt vạch 0.', '“Không bác bỏ khác 0” ≠ “Chứng minh bằng 0”!', 'Nếu muốn biết có thật sự tương đương không, cần thu thêm mẫu để khoảng đủ hẹp quanh 0 (kiểm định tương đương TOST).', 'Ghi nhớ: KTC dùng SE unpooled, còn kiểm định H₀: p₁ = p₂ ở Chương 7 mới dùng SE pooled (' + n4(sePool) + ').', 'Kiểm đơn vị: hiệu tỷ lệ đọc là “điểm phần trăm”.', 'Phân biệt “khoảng rộng chứa 0 (thiếu mẫu)” với “hai nhóm bằng nhau” cứu các dự án A/B khỏi việc bỏ oan tính năng tiềm năng.'])
        ]
      };
    }
  },
  {
    id: '6.4-S2-a', level: 'S2', context: 'sai lầm khi nhìn hai KTC 95% riêng lẻ chồng lấn nhau', structure: 'overlapping-individual-cis-fallacy', skills: ['overlap-two-cis', 'zero-means-equal'],
    sample: { m1: 100, m2: 106, se: 2 },
    draw: drawFrom({ m1: [100], m2: [106, 107], se: [2] }),
    valid: ({ m1, m2, se }) => m1 + 1.96 * se > m2 - 1.96 * se && (m2 - m1) - 1.96 * Math.sqrt(2) * se > 0.2,
    build: ({ m1, m2, se }) => {
      const me1 = Z95 * se; const seDiff = Math.sqrt(2) * se; const meDiff = Z95 * seDiff;
      const d = m2 - m1; const loD = d - meDiff; const hiD = d + meDiff;
      return {
        prompt: `${DATA}Hai nhóm độc lập lớn cùng có SE riêng = ${se}: KTC 95% riêng của Nhóm 1 là [${n3(m1 - me1)}; ${n3(m1 + me1)}], của Nhóm 2 là [${n3(m2 - me1)}; ${n3(m2 + me1)}] — hai khoảng riêng này CÓ CHỒNG LẤN NHAU!`,
        fig: I([[m1 - me1, m1 + me1, 'KTC 95% Nhóm 1', m1], [m2 - me1, m2 + me1, 'KTC 95% Nhóm 2 (chồng lấn)', m2]], [], 'Giá trị từng nhóm'),
        steps: [
          numQ('loD', 'K', 'Nếu lập trực tiếp KTC 95% cho HIỆU (μ₂ − μ₁) với SE_hiệu = √(SE₁² + SE₂²), cận dưới L_hiệu bằng bao nhiêu?', loD, '0 1', 'Tính (x̄₂ − x̄₁) − 1,96 × √(SE² + SE²).',
            [`Δ = ${d}, SE_hiệu = √(${se * se} + ${se * se}) = ${n3(seDiff)}.`, 'Hai khoảng riêng.', 'L_hiệu = Δ − 1,96·SE_hiệu.', `${d} − ${n3(meDiff)} = ${n3(loD)}`, 'DƯƠNG (> 0)! Tức KTC 95% của hiệu KHÔNG HỀ chứa 0!'],
            { tol: 0.03, wrongs: [['overlap-two-cis', d - 2 * me1, 'Trừ tổng hai biên ME₁ + ME₂', 'Sai số biên của hiệu dùng √(ME₁² + ME₂²) = √2·ME ≈ 1,414·ME, nhỏ hơn 2·ME rất nhiều!']] }),
          pickQ('rule', 'C', 'Ví dụ số học trên chứng minh quy tắc quan trọng nào khi đọc biểu đồ có hai thanh sai số 95%?', [
            ['Hai KTC 95% riêng lẻ hơi chồng lấn nhau VẪN CÓ THỂ khác biệt có ý nghĩa thống kê (KTC 95% của hiệu không chứa 0); muốn so hai nhóm bắt buộc phải tính KTC cho HIỆU!', null, 'Đúng: ME₁ + ME₂ = 2·ME lớn hơn biên của hiệu √2·ME tới ~41%!'],
            ['Hễ hai KTC 95% riêng lẻ chạm nhau là KTC 95% của hiệu bắt buộc phải chứa 0', 'overlap-two-cis', `Phép tính vừa rồi cho thấy hai khoảng riêng chồng nhau nhưng L_hiệu = +${n3(loD)} > 0!`],
            ['Chứng tỏ hai nhóm chắc chắn bằng nhau', 'zero-means-equal', 'Cả khoảng hiệu nằm hẳn phía trên 0.']
          ], '0 1', 'Vì sao √(ME₁² + ME₂²) nhỏ hơn ME₁ + ME₂?',
          [`2·ME = ${n3(2 * me1)} > √2·ME = ${n3(meDiff)}.`, 'Vùng chồng lấn nhỏ ở giữa.', 'Hai nhóm độc lập hiếm khi cùng lúc lệch cực đại ngược chiều nhau.', 'Nhìn bằng mắt sự chồng lấn của 2 KTC 95% tương ứng kiểm định quá khắt khe (α ≈ 0,6% thay vì 5%!).', 'Ngược lại, nếu 2 KTC 95% độc lập KHÔNG chồng lấn thì chắc chắn KTC 95% của hiệu không chứa 0.', 'Luôn vẽ thêm biểu đồ KTC của chính hiệu Δ.', 'Đây là một trong những bẫy trực quan phổ biến nhất ngay cả trong các bài báo khoa học có bình duyệt.'])
        ]
      };
    }
  },
  {
    id: '6.4-S2-b', level: 'S2', context: 'lập KTC cho hiệu ghép cặp trên cùng tập prompt đánh giá hai mô hình', structure: 'paired-difference-ci', skills: ['overlap-two-cis', 'reverse-ci-bounds'],
    sample: { dm: -1.5, sd: 1.2, n: 16 },
    draw: drawFrom({ dm: [-1.5, -2.0], sd: [1.2, 1.6], n: [16, 25] }),
    valid: ({ dm, sd, n }) => dm + 2.13145 * sd / Math.sqrt(n) < -0.2,
    build: ({ dm, sd, n }) => {
      const df = n - 1; const t = n === 16 ? 2.13145 : 2.0639;
      const se = sd / Math.sqrt(n); const lo = dm - t * se; const hi = dm + t * se;
      return {
        prompt: `${DATA}Chạy Mô hình Mới và Cũ trên CÙNG n = ${n} prompt (ghép cặp). Hiệu Dᵢ = Mới − Cũ có trung bình D̄ = ${num(dm)} s và độ lệch chuẩn các hiệu s_D = ${num(sd)} s. Biết t*₀,₉₇₅(${df}) = ${n4(t)}.`,
        fig: I([[lo, hi, 'KTC 95% ghép cặp (Mới − Cũ)', dm]], [[0, 'Mốc 0']], 'Hiệu thời gian (s)'),
        steps: [
          numQ('hi', 'K', 'Cận trên U = D̄ + t*·(s_D / √n) của KTC 95% cho (Mới − Cũ) bằng bao nhiêu giây?', hi, 'e0', 'Dùng công thức t một mẫu trên dãy hiệu Dᵢ với df = n − 1!',
            [`D̄ = ${num(dm)}, SE = ${num(sd)}/${Math.sqrt(n)} = ${n3(se)}, t*(${df}) = ${n4(t)}.`, 'Đầu phải đoạn KTC.', 'U = D̄ + t_{n−1}·(s_D / √n).', `${num(dm)} + ${n4(t)}×${n3(se)} = ${n3(hi)} s`, 'Cả cận dưới lẫn cận trên đều âm (< 0)!'],
            { tol: 0.02, unit: 's', wrongs: [['reverse-ci-bounds', -lo, 'Đổi dấu thành số dương', 'D̄ âm và |D̄| > ME nên cả hai cận của (Mới − Cũ) đều mang dấu âm!'], ['overlap-two-cis', dm + t * sd, 'Quên chia s_D cho √n', 'Phải chia s_D cho √n để ra SE(D̄).']] }),
          pickQ('dfcheck', 'C', `Vì sao bài toán so hai mô hình này dùng bậc tự do df = ${n - 1} thay vì Welch df ≈ ${2 * n - 2}?`, [
            [`Vì hai mô hình chạy trên CÙNG ${n} prompt nên quy về 1 mẫu gồm ${n} giá trị hiệu ghép cặp Dᵢ (bậc tự do n − 1 = ${df})`, null, 'Đúng: ghép cặp rút gọn 2 cột phụ thuộc thành bài toán KTC trung bình 1 mẫu trên D!'],
            ['Vì Welch luôn dùng df = n − 1 cho hai mẫu độc lập', 'overlap-two-cis', 'Hai mẫu độc lập cỡ n mỗi bên có df ≈ 2n − 2, khác hẳn ghép cặp.'],
            ['Vì khoảng mang dấu âm nên bậc tự do giảm một nửa', 'reverse-ci-bounds', 'Dấu của hiệu không liên quan gì tới bậc tự do.']
          ], '0 v0', 'Có bao nhiêu prompt độc lập trong thí nghiệm này?',
          [`Chỉ có ${n} prompt độc lập ⇒ df = ${df}.`, 'Đoạn KTC hoàn toàn bên trái mốc 0.', 'Cả khoảng âm [< 0] nghĩa là Mới nhanh hơn Cũ (thời gian giảm).', 'Nếu lỡ dùng Welch độc lập trên s_Mới và s_Cũ, nhiễu độ dài prompt sẽ làm khoảng phình rộng và có thể trùm qua cả 0!', 'Giữ đúng thiết kế từ khâu tính SE đến bậc tự do t*.', 'Nếu đổi thành (Cũ − Mới), khoảng lật sang dương [+${n3(-hi)}; +${n3(-lo)}].', 'Nhận ra cấu trúc ghép cặp giúp chọn đúng ngay công thức KTC một mẫu trên cột hiệu D.'])
        ]
      };
    }
  },
  {
    id: '6.4-S2-c', level: 'S2', context: 'đọc đúng điểm phần trăm vs phần trăm tương đối trong KTC hiệu tỷ lệ', structure: 'pp-vs-relative-lift', skills: ['zero-means-equal', 'reverse-ci-bounds', 'stat-vs-practical'],
    sample: { pA: 20, lo: 2, hi: 8 },
    draw: drawFrom({ pA: [20, 25], lo: [2, 3], hi: [8, 10] }),
    valid: () => true,
    build: ({ pA, lo, hi }) => ({
      prompt: `${DATA}Nhóm gốc A có tỷ lệ mua hàng ${pA}%. Thử nghiệm nhóm mới B cho KTC 95% của hiệu tuyệt đối Δ = p_B − p_A là [+${lo} điểm %; +${hi} điểm %].`,
      fig: F([['Nền nhóm A', `${pA}%`], ['KTC 95% hiệu tuyệt đối (p_B − p_A)', `[+${lo}; +${hi}] điểm phần trăm`], ['Mức tăng tương đối ở cận dưới (+lo / p_A)', `=+${num(100 * lo / pA, 1)}%`]]),
      steps: [
        numQ('relLo', 'K', `Mức cải thiện ở cận dưới (+${lo} điểm phần trăm trên nền ${pA}%) tương ứng tăng tương đối bao nhiêu phần trăm (tính lo / p_A)?`, lo / pA, '0 1 2', 'Chia mức tăng điểm phần trăm cho tỷ lệ nền p_A.',
          [`Tăng thêm ${lo} trên nền ${pA}.`, 'Cả ba ô.', 'Tăng tương đối = (p_B − p_A) / p_A.', `${lo} / ${pA} = ${num(100 * lo / pA, 1)}%`, `Khác hẳn con số ${lo} điểm phần trăm!`],
          { pct: true, tol: 0.002, wrongs: [['stat-vs-practical', lo / 100, `Trả lời ${lo}%`, `${lo}% là số điểm phần trăm cộng thêm tuyệt đối, chưa chia cho nền ${pA}%.`]] }),
        pickQ('dir', 'C', `Khoảng [+${lo}; +${hi}] điểm phần trăm cho (p_B − p_A) cho phép kết luận gì ở mức tin cậy 95%?`, [
          [`Cả hai đầu mút đều dương (không chứa 0): có bằng chứng B có tỷ lệ mua cao hơn A từ ${lo} đến ${hi} điểm phần trăm`, null, 'Đúng: dấu dương của cả khoảng (p_B − p_A) khẳng định p_B > p_A.'],
          ['A cao hơn B vì A là nhóm gốc', 'reverse-ci-bounds', 'p_B − p_A > 0 nghĩa là p_B > p_A!'],
          ['Chưa có khác biệt đáng kể vì cận dưới nhỏ hơn 5 điểm %', 'zero-means-equal', 'Về ý nghĩa thống kê 95% là đã khác 0; còn có đủ lớn để đáng chi phí hay không là bài toán ngưỡng thực tiễn riêng.']
        ], '1', 'Kiểm dấu của cả hai đầu mút khoảng (p_B − p_A).',
        [`+${lo} > 0 và +${hi} > 0.`, 'Ô thứ hai.', 'Luôn ghi rõ “điểm phần trăm” (percentage points) để người đọc không nhầm với % tăng tương đối.', 'Báo cáo mập mờ giữa hai khái niệm này là nguồn gây hiểu nhầm hàng đầu trong truyền thông kinh doanh.', 'Nếu viết cho (p_A − p_B) thì khoảng là [−${hi}; −${lo}] điểm %.', 'Kiểm lại: ${pA}% + ${lo} đpt = ${pA + lo}%.', 'Sự chính xác trong đơn vị “điểm phần trăm” giúp kết nối KTC thống kê với bài toán doanh thu thực tế.'])
      ]
    })
  },
  {
    id: '6.4-S3-a', level: 'S3', transfer: true, context: 'khác biệt có ý nghĩa thống kê (không chứa 0) nhưng quá nhỏ về ý nghĩa thực tiễn', structure: 'statistical-vs-practical-significance', skills: ['stat-vs-practical', 'zero-means-equal'],
    sample: { lo: 1, hi: 5, minNeed: 15 },
    draw: drawFrom({ lo: [1, 2], hi: [5, 6], minNeed: [15, 20] }),
    valid: ({ hi, minNeed }) => hi < minNeed - 5,
    build: ({ lo, hi, minNeed }) => ({
      prompt: `${DATA}Trên tập log cực lớn (n = 500.000 lượt mỗi nhánh), thuật toán mới giảm độ trễ với KTC 95% cho (Cũ − Mới) là [+${lo} ms; +${hi} ms]. Tuy nhiên, chi phí viết lại kiến trúc chỉ đáng bỏ ra nếu giảm được ÍT NHẤT ${minNeed} ms.`,
      fig: I([[lo, hi, `KTC 95%: [+${lo}; +${hi}] ms`, (lo + hi) / 2]], [[0, '0 ms'], [minNeed, `Ngưỡng đáng làm ${minNeed} ms`]], 'Mức giảm độ trễ (ms)'),
      steps: [
        numQ('gap', 'K', `Ngay cả ở kịch bản lạc quan nhất (cận trên U = ${hi} ms), mức giảm vẫn còn thiếu bao nhiêu ms so với ngưỡng đáng làm ${minNeed} ms?`, minNeed - hi, '0 v1', 'Lấy ngưỡng thực tiễn trừ cận trên U.',
          [`Ngưỡng = ${minNeed} ms, cận trên U = ${hi} ms.`, 'Đoạn KTC và vạch ngưỡng phải.', 'Thiếu = Ngưỡng − U.', `${minNeed} − ${hi} = ${minNeed - hi} ms`, 'Toàn bộ khoảng nằm rất xa bên trái ngưỡng thực tiễn!'],
          { unit: 'ms', wrongs: [['stat-vs-practical', hi, `Lấy luôn ${hi} ms`, 'Đề hỏi khoảng thiếu hụt so với ngưỡng thực tiễn.']] }),
        pickQ('go', 'T', 'Khoảng [+1; +5] ms hoàn toàn dương (không chứa 0, p-value < 0,0001). Có nên chi ngân sách lớn triển khai thuật toán mới không?', [
          [`Không triển khai: hiệu ứng thật có khác 0 về thống kê nhưng chắc chắn nhỏ hơn nhiều so với ngưỡng thiết thực ${minNeed} ms`, null, 'Đúng: với n cực lớn, khác biệt li ti vô nghĩa cũng “không chứa 0” — KTC vượt trội ở chỗ chỉ rõ cả ĐỘ LỚN hiệu ứng!'],
          ['Triển khai ngay vì KTC 95% không chứa 0 nên đã đạt ý nghĩa thống kê', 'stat-vs-practical', 'Ý nghĩa thống kê chỉ nói hiệu ≠ 0, không nói hiệu đủ lớn để bù chi phí!'],
          ['Cần thu thêm lên 5 triệu mẫu để hiệu ứng lớn lên vượt ngưỡng', 'zero-means-equal', 'Thu thêm mẫu chỉ làm khoảng co hẹp thêm quanh 3 ms, không làm hiệu ứng thật to ra!']
        ], '0 v0 v1', 'Nhìn vị trí đoạn KTC giữa vạch 0 ms và vạch Ngưỡng đáng làm.',
        [`0 < [${lo}; ${hi}] << ${minNeed} ms.`, 'Đoạn KTC kẹp sát vạch 0, cách xa ngưỡng.', 'Đây là lý do KTC hữu ích hơn nhiều so với việc chỉ nhìn “có ý nghĩa thống kê hay không”.', '4 trường hợp kinh điển của KTC so với [0, Ngưỡng]: ở đây ta biết rất chắc chắn rằng hiệu ứng quá nhỏ.', 'Tăng n thu hẹp bất định chứ không phóng đại kích thước hiệu ứng (effect size).', 'Luôn chốt ngưỡng cải thiện tối thiểu (MCID / MDE) trước thí nghiệm.', 'Đặt cả mốc 0 lẫn mốc ý nghĩa thực tiễn lên biểu đồ KTC là chuẩn vàng của ra quyết định dựa trên dữ liệu.'])
      ]
    })
  },
  {
    id: '6.4-S3-b', level: 'S3', transfer: true, context: 'hiệu ứng hứa hẹn nhưng KTC quá rộng trùm qua cả 0 lẫn ngưỡng thực tiễn', structure: 'underpowered-wide-diff-ci', skills: ['zero-means-equal', 'stat-vs-practical', 'reverse-ci-bounds'],
    sample: { lo: -4, hi: 28, minNeed: 15 },
    draw: drawFrom({ lo: [-4, -6], hi: [26, 28, 30], minNeed: [15] }),
    valid: () => true,
    build: ({ lo, hi, minNeed }) => ({
      prompt: `${DATA}Thử nghiệm pilot nhỏ (n = 12 mỗi nhóm) cho KTC 95% mức cải thiện (Cũ − Mới) là [${lo} ms; +${hi} ms], trong khi ngưỡng cải thiện đáng triển khai là +${minNeed} ms.`,
      fig: I([[lo, hi, `KTC pilot rất rộng [${lo}; +${hi}]`, (lo + hi) / 2]], [[0, '0 ms'], [minNeed, `Ngưỡng +${minNeed} ms`]], 'Mức cải thiện (ms)'),
      steps: [
        numQ('w', 'K', 'Độ rộng toàn phần (U − L) của khoảng tin cậy pilot này bằng bao nhiêu ms?', hi - lo, '0', 'Tính U − L = hi − (lo) (chú ý trừ số âm thành cộng!).',
          [`U = ${hi}, L = ${lo}.`, 'Toàn đoạn KTC.', 'Độ rộng = U − L.', `${hi} − (${lo}) = ${hi - lo} ms`, 'Quá rộng nên trùm qua cả mốc 0 lẫn mốc ngưỡng!'],
          { unit: 'ms', wrongs: [['reverse-ci-bounds', hi + lo, `Cộng ${hi} + (${lo}) = ${hi + lo}`, 'Độ rộng là hiệu U − L, trừ số âm phải thành cộng!']] }),
        pickQ('next', 'T', `Vì khoảng trùm qua cả số 0 lẫn ngưỡng +${minNeed} ms (lên tới +${hi} ms), hành động tiếp theo hợp lý nhất là gì?`, [
          ['Chưa vội hủy bỏ ý tưởng và cũng chưa triển khai toàn diện: thí nghiệm pilot thiếu cỡ mẫu (underpowered), nên mở rộng cỡ mẫu để thu hẹp khoảng rồi mới quyết định', null, 'Đúng: dữ liệu hiện tại vừa chưa loại trừ 0, vừa rất tương thích với mức cải thiện lớn > 15 ms!'],
          ['Hủy bỏ vĩnh viễn ý tưởng vì khoảng chứa 0 đã chứng minh thuật toán mới vô tác dụng', 'zero-means-equal', `Tâm khoảng ở +${(lo + hi) / 2} ms rất hứa hẹn; chứa 0 ở đây chỉ vì mẫu n = 12 quá nhỏ!`],
          ['Triển khai toàn hệ thống ngay vì cận trên vượt ngưỡng 15 ms', 'stat-vs-practical', 'Cận dưới âm nghĩa là rủi ro không cải thiện hoặc tệ đi vẫn còn đó.']
        ], '0 v0 v1', 'Khoảng rộng trùm lên cả hai vạch nói gì về lượng thông tin hiện có?',
        [`Độ rộng ${hi - lo} ms lớn hơn cả ngưỡng ${minNeed} ms.`, 'Đoạn KTC phủ trùm cả vạch 0 và vạch ngưỡng.', 'Phân biệt rõ: “khoảng hẹp dưới ngưỡng” (dừng dự án) với “khoảng quá rộng trùm cả 0 và ngưỡng” (cần thêm mẫu)!', 'Nếu chỉ nhìn p > 0,05 rồi vứt bỏ mọi pilot nhỏ, doanh nghiệp sẽ giết chết hầu hết sáng kiến tốt.', 'Dùng bài 6.5 tính cỡ mẫu cần thiết để ME nhỏ hơn nửa ngưỡng 15 ms.', 'Cân nhắc chuyển sang thiết kế ghép cặp để co hẹp SE nhanh hơn.', 'Đọc cả hai đầu KTC giúp tách rạch ròi giữa “bằng chứng không có hiệu ứng” và “thiếu bằng chứng”.'])
      ]
    })
  },
  {
    id: '6.4-S3-c', level: 'S3', transfer: true, context: 'cạm bẫy so sánh nhiều cặp KTC 95% cùng lúc (multiplicity)', structure: 'multiple-comparisons-ci', skills: ['stat-vs-practical', 'zero-means-equal', 'overlap-two-cis'],
    sample: { m: 20 },
    draw: drawFrom({ m: [10, 20, 40] }),
    valid: () => true,
    build: ({ m }) => {
      const expFalse = m * 0.05;
      return {
        prompt: `${DATA}Một đội chạy thử ${m} biến thể màu nút bấm hoàn toàn vô thưởng vô phạt (hiệu thật với bản gốc đều bằng 0), lập ${m} khoảng tin cậy 95% độc lập rồi chỉ chọn báo cáo duy nhất 1 biến thể có khoảng tình cờ không chứa 0!`,
        fig: F([[`Số phép so sánh độc lập`, `${m} khoảng KTC 95%`], ['Tỷ lệ trượt mốc 0 mỗi khoảng khi Δ = 0', '5% (0,05)'], ['Số khoảng báo nhầm kỳ vọng', `=${num(expFalse, 2)} khoảng`]]),
        steps: [
          numQ('fp', 'K', `Khi cả ${m} biến thể đều có hiệu thật bằng 0, kỳ vọng có bao nhiêu khoảng KTC 95% sẽ tình cờ KHÔNG chứa số 0?`, expFalse, '0 1 2', 'Nhân số khoảng m với xác suất trượt 5% = 0,05.',
            [`m = ${m}, mỗi khoảng có 5% cơ hội không phủ 0.`, 'Cả ba ô.', 'E(số khoảng trượt) = m × 0,05.', `${m} × 0,05 = ${num(expFalse, 2)}`, 'Gần như chắc chắn tìm được ít nhất 1 “chiến thắng giả” nếu thử 20–40 lần!'],
            { wrongs: [['zero-means-equal', 0, 'Nghĩ hiệu thật bằng 0 thì không khoảng nào trượt 0', 'KTC 95% theo định nghĩa có 5% xác suất không chứa giá trị thật (ở đây là 0)!']] }),
          pickQ('guard', 'T', 'Để tránh tự lừa mình bằng việc “săn” khoảng tin cậy không chứa 0 qua hàng chục biến thể (cherry-picking), cần nguyên tắc nào?', [
            ['Báo cáo đầy đủ mọi biến thể đã thử, điều chỉnh mức tin cậy khi so sánh bội (như Bonferroni) hoặc kiểm chứng lại biến thể thắng trên một mẫu độc lập mới', null, 'Đúng: kiểm chứng lặp lại trên mẫu mới hoặc hiệu chỉnh bội ngăn chặn phát hiện giả!'],
            ['Chỉ cần giấu 19 biến thể thất bại đi là KTC 95% của biến thể còn lại vẫn hợp lệ 95%', 'stat-vs-practical', 'Chọn lọc sau khi nhìn kết quả phá hỏng hoàn toàn độ bao phủ danh nghĩa 95%!'],
            ['Hạ mức tin cậy xuống 90% để ít báo nhầm hơn', 'overlap-two-cis', 'Hạ xuống 90% làm tỷ lệ trượt mỗi khoảng tăng lên 10% (càng báo nhầm gấp đôi!).']
          ], '1 2', 'Nếu tung xúc xắc 20 mặt thì cơ hội ra mặt hiếm 5% ít nhất một lần lớn thế nào?',
          [`P(ít nhất 1 báo nhầm) = 1 − 0,95^${m} = ${num((1 - 0.95 ** m) * 100, 1)}%!`, 'Hai ô cuối.', 'So sánh bội (multiplicity) là giới hạn bắt buộc phải nêu khi dùng KTC hiệu trong A/B testing.', 'Muốn giữ độ tin cậy đồng thời ≥ 95% cho m khoảng, mỗi khoảng phải nâng lên mức 1 − 0,05/m (khoảng rộng hơn).', 'Cách thực hành sạch nhất trong công nghiệp: chạy 1 vòng xác nhận độc lập cho ứng viên thắng.', 'Ghi rõ tổng số phép thử đã chạy trong biên bản.', 'Trung thực với số lượng phép so sánh đã chạy là ranh giới giữa khoa học dữ liệu và ngụy biện số liệu.'])
        ]
      };
    }
  },
  {
    id: '6.4-F-a', level: 'F', context: 'lật dấu hai đầu khoảng khi đảo thứ tự hiệu', structure: 'base-flip-bounds', skills: ['reverse-ci-bounds', 'unsure'],
    sample: { lo: -5, hi: 2 },
    draw: drawFrom({ lo: [-6, -5, -4], hi: [1, 2, 3] }),
    valid: ({ lo, hi }) => Math.abs(lo) !== Math.abs(hi),
    build: ({ lo, hi }) => ({
      prompt: `${DATA}Khoảng tin cậy cho (μ₂ − μ₁) là [${lo}; +${hi}]. Đổi sang viết cho (μ₁ − μ₂).`,
      fig: F([['μ₂ − μ₁', `[${lo}; +${hi}]`], ['μ₁ − μ₂ = [−U; −L]', `=[${-hi}; +${-lo}]`]]),
      steps: [numQ('lo12', 'K', 'Cận dưới (đầu bên trái, nhỏ hơn) của khoảng cho (μ₁ − μ₂) bằng bao nhiêu?', -hi, '0 1', 'Lấy −U (âm của cận trên cũ).',
        [`U cũ = +${hi}.`, 'Hai ô.', '[L; U] → [−U; −L].', `−(${hi}) = ${-hi}`, `Nhỏ hơn cận trên mới (+${-lo}).`, 'Nhân −1 luôn đảo cận trên thành cận dưới và cận dưới thành cận trên.'],
        { wrongs: [['reverse-ci-bounds', -lo, `Lấy −L = +${-lo} làm cận dưới`, `+${-lo} là số lớn hơn nên phải đứng ở cận trên mới!`]] })]
    })
  },
  {
    id: '6.4-F-b', level: 'F', context: 'kiểm tra khoảng hiệu có chứa số 0 hay không', structure: 'base-contains-zero', skills: ['reverse-ci-bounds', 'unsure'],
    sample: { d: 3, me: 5 },
    draw: drawFrom({ d: [2, 3, 4], me: [5, 6] }),
    valid: ({ d, me }) => d < me,
    build: ({ d, me }) => ({
      prompt: `${DATA}Hiệu trung bình mẫu là Δ = +${d}, sai số biên KTC 95% là ME = ${me}.`,
      fig: I([[d - me, d + me, 'KTC 95% (Δ ± ME)', d]], [[0, '0']], 'Hiệu'),
      steps: [
        numQ('lo', 'K', 'Cận dưới L = Δ − ME bằng bao nhiêu?', d - me, 'e0', 'Lấy Δ trừ ME.',
          [`Δ = ${d}, ME = ${me}.`, 'Đầu trái.', 'L = Δ − ME.', `${d} − ${me} = ${d - me}`, 'Cận dưới âm còn cận trên dương ⇒ khoảng cắt qua số 0!', 'Một khoảng [L; U] chứa số 0 khi và chỉ khi L ≤ 0 ≤ U (hai đầu trái dấu hoặc chạm 0).'],
          { wrongs: [['reverse-ci-bounds', me - d, 'Bỏ dấu âm của cận dưới', 'Δ < ME nên Δ − ME phải mang dấu âm.']] })
      ]
    })
  },
  {
    id: '6.4-F-c', level: 'F', context: 'tính SE không gộp của hiệu hai trung bình độc lập', structure: 'base-se-diff', skills: ['overlap-two-cis', 'unsure'],
    sample: { se1: 3, se2: 4 },
    draw: drawFrom({ se1: [3, 6], se2: [4, 8] }),
    valid: ({ se1, se2 }) => apart([Math.hypot(se1, se2), se1 + se2, Math.abs(se1 - se2)], 0.5),
    build: ({ se1, se2 }) => ({
      prompt: `${DATA}Hai nhóm độc lập có sai số chuẩn riêng lần lượt là SE₁ = ${se1} và SE₂ = ${se2}.`,
      fig: F([['SE₁² + SE₂²', `${se1}² + ${se2}² =${se1 * se1 + se2 * se2}`], ['SE(hiệu) = √(SE₁² + SE₂²)', `=${Math.hypot(se1, se2)}`]]),
      steps: [numQ('se', 'K', 'Sai số chuẩn của hiệu SE(X̄₁ − X̄₂) bằng bao nhiêu?', Math.hypot(se1, se2), '0 1', 'Tính √(SE₁² + SE₂²).',
        [`SE₁ = ${se1}, SE₂ = ${se2}.`, 'Hai ô.', 'SE_hiệu = √(SE₁² + SE₂²).', `√(${se1 * se1 + se2 * se2}) = ${Math.hypot(se1, se2)}`, `Nhỏ hơn SE₁ + SE₂ = ${se1 + se2}.`, 'Quy tắc Pythagoras √(SE₁² + SE₂²) là lý do hai KTC hơi chồng nhau vẫn có thể khác biệt rõ.'],
        { wrongs: [['overlap-two-cis', se1 + se2, 'Cộng thẳng SE₁ + SE₂', 'Phải bình phương từng SE, cộng lại rồi lấy căn.'], ['overlap-two-cis', Math.abs(se1 - se2), 'Lấy hiệu |SE₁ − SE₂|', 'Phương sai của hiệu hai biến độc lập luôn cộng.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'reverse-ci-bounds': {
    title: 'Đảo hiệu: [L; U] biến thành [−U; −L] (không phải [−L; −U])', cases: [
      { name: 'Cũ − Mới', fig: F([['[+1,2; +4,8] ms', 'Cũ lớn hơn Mới từ 1,2 đến 4,8']]), hl: '0', text: 'L = +1,2 < U = +4,8.' },
      { name: 'Mới − Cũ', fig: F([['[−4,8; −1,2] ms', 'Cận trên +4,8 lật thành cận dưới −4,8!']]), hl: '0', text: 'Luôn đảm bảo cận dưới ≤ cận trên.' }],
    ask: 'Sau khi đổi dấu hai đầu mút, số nào nhỏ hơn để đặt ở cận dưới?'
  },
  'zero-means-equal': {
    title: 'Khoảng hiệu chứa 0 vs Không chứa 0', cases: [
      { name: 'Chứa 0: [−2; +15]', fig: F([['Chưa đủ bằng chứng khác 0', 'KHÔNG chứng minh bằng 0!']]), hl: '0', text: 'Hiệu thật +10 hay +14 vẫn hoàn toàn nằm trong khoảng.' },
      { name: 'Không chứa 0: [+2; +6]', fig: F([['Khác 0 ở mức 95%', 'Vẫn phải so tiếp với ngưỡng thực tiễn!']]), hl: '0', text: 'Có ý nghĩa thống kê chưa chắc đủ lớn để đáng triển khai.' }],
    ask: 'Khoảng đang chứa những giá trị hợp lý nào khác ngoài số 0?'
  },
  'overlap-two-cis': {
    title: 'Đừng so bằng mắt 2 KTC riêng — Hãy lập KTC cho HIỆU', cases: [
      { name: '2 KTC riêng lẻ', fig: F([['Cộng biên ME₁ + ME₂ = 2·ME', 'Quá khắt khe, dễ bỏ sót chênh lệch']]), hl: '0', text: 'Hai khoảng chạm nhẹ vẫn có thể khác nhau ở mức 5%.' },
      { name: '1 KTC trực tiếp cho Hiệu', fig: F([['Biên √(ME₁² + ME₂²) = 1,41·ME', 'So duy nhất với vạch 0']]), hl: '0', text: 'Chuẩn xác cho cả mẫu độc lập lẫn ghép cặp.' }],
    ask: 'Bạn đã lập trực tiếp một khoảng tin cậy cho hiệu Δ chưa?'
  }
};
contrasts['stat-vs-practical'] = contrasts['zero-means-equal'];
contrasts.default = contrasts['reverse-ci-bounds'];
