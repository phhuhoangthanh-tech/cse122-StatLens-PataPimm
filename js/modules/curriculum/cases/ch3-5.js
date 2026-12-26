import { T, B, D, P, F, C, Phi, vi, q, sum, mean, need, slide } from './kit.js';

const variance = (xs, sample) => sum(xs.map((v) => (v - mean(xs)) ** 2)) / (xs.length - (sample ? 1 : 0));
const corr = (xs, ys) => {
  const [mx, my] = [mean(xs), mean(ys)];
  const sxy = sum(xs.map((v, i) => (v - mx) * (ys[i] - my)));
  const sxx = sum(xs.map((v) => (v - mx) ** 2));
  const syy = sum(ys.map((v) => (v - my) ** 2));
  return { mx, my, sxy, sxx, syy, r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN };
};

export default {
  '3.1': {
    s: 'Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.',
    ask: 'Ngân sách kỳ vọng cho 10.000 request là bao nhiêu?',
    pred: ['9.500 đơn vị, vì trung bình có trọng số là 0,95', '12.500 đơn vị, vì trung bình (0,5 + 2)/2', '20.000 đơn vị'],
    reveal: 'E(chi phí) = 0,7·0,5 + 0,3·2 = 0,95 đơn vị mỗi request.',
    in: [slide('p', 'Tỷ trọng mô hình nhỏ (%)', 0, 100, 5, 70), slide('a', 'Chi phí mô hình nhỏ', 0, 2, 0.1, 0.5), slide('b', 'Chi phí mô hình lớn', 0, 5, 0.5, 2)],
    run: ({ p, a, b }) => {
      const w = p / 100; const e = w * a + (1 - w) * b;
      return {
        fig: T(['Mô hình', 'Chi phí x', 'Xác suất p', 'x·p'], [['Nhỏ', vi(a), vi(w), q(w * a)], ['Lớn', vi(b), vi(1 - w), q((1 - w) * b)], ['Tổng', '', '1', q(e)]]),
        out: [['E(chi phí) mỗi request', e], ['Chi phí kỳ vọng 10.000 request', 10000 * e]]
      };
    },
    steps: [['Liệt kê giá trị chi phí và xác suất của từng giá trị.', 'c1 c2'], ['Nhân từng cặp: 0,5 × 0,7 = 0,35 và 2 × 0,3 = 0,6.', '0.3 1.3'], ['Cộng: E = 0,95 đơn vị mỗi request.', '2.3'], ['Kỳ vọng cộng được: 10.000 request có chi phí kỳ vọng 9.500, không cần độc lập.', 'r2']],
    guide: ['Cột tích x·p của từng mô hình', 'Kỳ vọng là điểm cân bằng theo trọng số', 'Lập ngân sách, còn chất lượng kiểm tra riêng'],
    k: [0, 1],
    c: ['Vì sao E(chi phí) không phải trung bình cộng của 0,5 và 2?', 'Hai giá trị có xác suất khác nhau', 'Vì đơn vị không phải tiền', 'Vì có 10.000 request'],
    t: ['Con số 9.500 nên được dùng thế nào?', 'Dự toán trung bình, chi phí thực có thể lệch', 'Cam kết hóa đơn đúng từng ngày', 'Chứng minh mô hình nhỏ đủ tốt'],
    limit: 'Kỳ vọng không bảo đảm chi phí thực của từng ngày.'
  },
  '3.2': {
    s: 'Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.',
    ask: 'Cần độ trễ ổn định thì chọn dịch vụ nào, và chênh mức biến động ra sao?',
    pred: ['Chọn A: cùng trung bình nhưng dao động nhỏ hơn nhiều', 'Như nhau vì cùng trung bình', 'Chọn B vì có lần chỉ 80 ms'],
    reveal: 'Coi 3 điểm là mẫu: s² = 4 (A) và 400 (B) ms².',
    in: [slide('a', 'Độ lệch của A quanh 100 (ms)', 0, 40, 1, 2), slide('b', 'Độ lệch của B quanh 100 (ms)', 0, 40, 1, 20)],
    run: ({ a, b }) => {
      const A = [100 - a, 100, 100 + a]; const Bs = [100 - b, 100, 100 + b];
      return {
        fig: T(['Dịch vụ', 'Dữ liệu (ms)', 'Trung bình', 'Phương sai tổng thể', 's² (mẫu)'], [['A', A.join(', '), '100', q(variance(A, false)), q(variance(A, true))], ['B', Bs.join(', '), '100', q(variance(Bs, false)), q(variance(Bs, true))]]),
        out: [['s² của A (ms²)', variance(A, true)], ['s² của B (ms²)', variance(Bs, true)], ['Var A nếu coi là phân phối 3 điểm', variance(A, false)]]
      };
    },
    steps: [['Cả hai có trung bình 100 ms nên trung bình không phân biệt được.', 'c2'], ['Bình phương độ lệch: A có 4, 0, 4; B có 400, 0, 400.', 'c1'], ['Coi là mẫu: chia cho n − 1 = 2 được s² = 4 và 400 ms². Chia n − 1 vì độ lệch tính quanh trung bình mẫu nên chỉ còn n − 1 bậc tự do.', 'c4'], ['Coi là cả phân phối 3 điểm thì chia 3: 8/3 và 800/3. Phải ghi rõ đang dùng công thức nào. Ba số đo quá ít để chọn cho hệ thật: cần mẫu lớn hơn và xem đuôi trễ.', 'c3']],
    guide: ['Cột phương sai', 'Đơn vị phương sai là ms², lấy căn mới về ms', 'Chọn A khi ưu tiên ổn định, đo thêm trước khi chốt'],
    k: [0, 1],
    c: ['Vì sao phương sai mẫu chia n − 1?', 'Độ lệch tính quanh trung bình mẫu nên còn n − 1 bậc tự do', 'Vì bỏ một lần đo lỗi', 'Để kết quả nhỏ hơn'],
    t: ['Trước khi chọn A cho hệ thật cần gì?', 'Mẫu lớn hơn và xem đuôi trễ', 'Không cần gì thêm', 'Chỉ cần so trung bình lần nữa'],
    limit: 'Phương sai không mô tả riêng đuôi độ trễ.'
  },
  '3.3': {
    s: 'Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.',
    ask: 'Trung bình và độ biến động của hóa đơn là bao nhiêu?',
    pred: ['E(Y) = 13 và Var(Y) = 16', 'E(Y) = 13 và Var(Y) = 11', 'E(Y) = 10 và Var(Y) = 8'],
    reveal: 'Cộng hằng số chỉ dịch tâm; nhân hằng số a làm phương sai nhân a².',
    in: [slide('a', 'Hệ số a', -3, 3, 1, 2), slide('b', 'Hằng số b', 0, 10, 1, 3), slide('c', 'Cov(X, Z), với Var Z = 9', -6, 6, 1, 2)],
    run: ({ a, b, c }) => ({
      fig: B([['E(X)', 5], ['E(Y)', a * 5 + b, true], ['Var(X)', 4], ['Var(Y)', a * a * 4, true], ['Var(X + Z)', 4 + 9 + 2 * c, true]]),
      out: [['E(Y)', a * 5 + b], ['Var(Y)', a * a * 4], ['Var(X + Z)', 4 + 9 + 2 * c]]
    }),
    steps: [['E(aX + b) = aE(X) + b = 2·5 + 3 = 13.', '1'], ['Var(aX + b) = a²Var(X) = 4·4 = 16; b không đổi độ phân tán.', '3'], ['Gộp thêm service Z có Var = 9 và Cov(X, Z) = 2.', '2'], ['Var(X + Z) = 4 + 9 + 2·2 = 17. Không cộng hai độ lệch chuẩn.', '4']],
    guide: ['Thanh tâm và thanh phân tán', 'Dịch chuyển không đổi độ phân tán', 'Dự toán biến động gộp phải có hiệp phương sai'],
    k: [1, 2],
    c: ['Vì sao b không xuất hiện trong Var(Y)?', 'Cộng cùng một số không đổi độ lệch quanh trung bình', 'Vì b nhỏ', 'Vì b luôn bằng 0'],
    t: ['Khi nào Var(X + Z) = Var X + Var Z?', 'Khi Cov(X, Z) = 0', 'Luôn luôn', 'Khi E(X) = E(Z)'],
    limit: 'Độc lập đủ để Cov = 0, nhưng Cov = 0 chưa suy ra độc lập.'
  },
  '3.4': {
    s: 'Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).',
    ask: 'Tải và độ trễ liên hệ tuyến tính mạnh đến đâu?',
    pred: ['Tương quan dương rất mạnh, gần 1, nhưng chưa nói được nhân quả', 'r = 1 vì độ trễ luôn tăng', 'Tải chắc chắn gây ra độ trễ'],
    reveal: 'Sxy = 7, Sxx = 5, Syy = 10 nên r = 7/√50 ≈ 0,9899.',
    in: [slide('y', 'Độ trễ tại tải 4', 0, 12, 1, 6)],
    run: ({ y }) => {
      const xs = [1, 2, 3, 4]; const ys = [2, 3, 5, y]; const c = corr(xs, ys);
      return { fig: P(xs.map((x, i) => [x, ys[i]]), [[c.my, 0, 'ȳ']], { x: 'tải', y: 'độ trễ' }), out: [['Sxy', c.sxy], ['Sxx', c.sxx], ['Syy', c.syy], ['r', c.r]] };
    },
    steps: [['Tâm dữ liệu: x̄ = 2,5; ȳ = 4.', 'l0'], ['Điểm cùng phía tâm theo cả hai trục góp tích dương: Sxy = 7.', 'p0 p3'], ['Sxx = 5 và Syy = 10 đo độ trải của từng biến.', 'p1 p2'], ['r = 7/√(5·10) ≈ 0,9899: tuyến tính mạnh, chưa phải nhân quả. Còn r gần 0 chỉ nói không có xu hướng tuyến tính, vẫn có thể liên hệ cong.', 'pts']],
    guide: ['Vị trí điểm so với đường ȳ', 'r đo mức thẳng hàng, không đo độ dốc', 'Đo thêm và tìm biến gây nhiễu trước khi kết luận'],
    k: [0, 3],
    c: ['r gần 0 có nghĩa gì?', 'Không có xu hướng tuyến tính, vẫn có thể liên hệ cong', 'Chắc chắn không liên hệ', 'Dữ liệu sai'],
    t: ['Từ r ≈ 0,99 nên làm gì?', 'Dùng làm manh mối và đo thêm', 'Kết luận tải gây ra độ trễ', 'Ngoại suy tới tải 100'],
    limit: 'r nhạy với ngoại lai; bốn điểm là quá ít.'
  },
  '4.1': {
    s: 'Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.',
    ask: 'Xác suất lô 10 request có ít nhất một lỗi là bao nhiêu?',
    pred: ['Khoảng 0,65, không phải 1', '10 × 0,1 = 1 nên chắc chắn có lỗi', '0,1'],
    reveal: 'P(X = 0) = 0,9¹⁰ ≈ 0,3487 nên P(X ≥ 1) ≈ 0,6513.',
    in: [slide('n', 'Số request n', 1, 30, 1, 10), slide('p', 'Xác suất lỗi p', 0, 1, 0.05, 0.1)],
    run: ({ n, p }) => {
      const pmf = (k) => C(n, k) * p ** k * (1 - p) ** (n - k);
      return {
        fig: B(Array.from({ length: Math.min(n, 5) + 1 }, (_, k) => [`P(X = ${k})`, pmf(k), true])),
        out: [['P(X = 0)', pmf(0)], ['P(X ≥ 1)', 1 - pmf(0)], ['E(X)', n * p], ['Var(X)', n * p * (1 - p)]]
      };
    },
    steps: [['Cố định n = 10 lần thử, mỗi lần lỗi/không, cùng p và độc lập. Nếu một server hỏng làm nhiều request cùng lỗi thì mất độc lập, mô hình này không còn hợp.', ''], ['P(X = 0) = 0,9¹⁰ ≈ 0,3487.', '0'], ['P(X = 1) = C(10,1)·0,1·0,9⁹: có 10 vị trí cho lỗi duy nhất.', '1'], ['P(X ≥ 1) = 1 − P(X = 0) ≈ 0,6513; E = 1, Var = 0,9.', '1 2 3 4 5']],
    guide: ['Cột k = 0 và phần còn lại', 'C(n,k) đếm vị trí xảy ra lỗi', 'Quyết định có cần thêm vòng kiểm cho lô'],
    k: [1, 3],
    c: ['Mô hình nhị thức cần điều kiện gì?', 'n cố định, hai kết quả, cùng p, độc lập', 'Rút không hoàn lại từ lô nhỏ', 'Đếm sự kiện theo thời gian'],
    t: ['Nếu các request cùng phụ thuộc một server hỏng thì sao?', 'Mô hình nhị thức không còn phù hợp', 'Vẫn dùng như cũ', 'Chỉ cần tăng n'],
    limit: 'Cần cùng p, độc lập và số lần thử cố định.'
  },
  '4.2': {
    s: 'Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.',
    ask: 'Khả năng mẫu 4 cái không phát hiện lỗi nào là bao nhiêu?',
    pred: ['Khoảng 0,28, thấp hơn khi rút có hoàn lại', 'Đúng 0,75⁴ ≈ 0,32', '0,75'],
    reveal: 'C(15,4)/C(20,4) = 1365/4845 ≈ 0,2817.',
    in: [slide('K', 'Số lỗi K trong lô 20', 0, 20, 1, 5), slide('n', 'Số rút n', 1, 10, 1, 4)],
    run: ({ K, n }) => {
      const pmf = (k) => C(K, k) * C(20 - K, n - k) / C(20, n);
      return {
        fig: B(Array.from({ length: Math.min(n, K, 4) + 1 }, (_, k) => [`P(X = ${k})`, pmf(k), true])),
        out: [['P(không lỗi)', pmf(0)], ['P(ít nhất một lỗi)', 1 - pmf(0)], ['Nhị thức xấp xỉ P(0)', (1 - K / 20) ** n]]
      };
    },
    steps: [['Đếm mọi mẫu 4 cái: C(20,4) = 4845.', '0 1 2 3 4'], ['Mẫu không lỗi chỉ rút từ 15 cái tốt: C(15,4) = 1365.', ''], ['P(X = 0) = 1365/4845 ≈ 0,2817.', '0'], ['P(ít nhất một lỗi) ≈ 0,7183. Mỗi lần rút làm tỷ lệ còn lại thay đổi. Muốn khó bỏ lọt lô lỗi hơn thì rút nhiều linh kiện hơn.', '1 2 3 4']],
    guide: ['Cột không lỗi', 'Không hoàn lại nên các lần rút phụ thuộc', 'Thiết kế cỡ mẫu kiểm lô'],
    k: [0, 1],
    c: ['Vì sao không dùng nhị thức ở đây?', 'Rút không hoàn lại từ lô nhỏ làm p đổi sau mỗi lần', 'Vì có nhiều hơn hai kết quả', 'Vì n quá lớn'],
    t: ['Muốn giảm khả năng bỏ lọt lô lỗi thì làm gì?', 'Rút nhiều linh kiện hơn', 'Rút có hoàn lại', 'Giảm cỡ lô trên giấy'],
    limit: 'Mẫu phải rút ngẫu nhiên; N, K, n nguyên.'
  },
  '4.3': {
    s: 'Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).',
    ask: 'Tỷ lệ gói nhẹ hơn 246 g theo mô hình là bao nhiêu?',
    pred: ['Khoảng 16%', 'Khoảng 5%', '50%'],
    reveal: 'z = (246 − 250)/4 = −1 nên P(X < 246) = Φ(−1) ≈ 0,1587.',
    in: [slide('m', 'Trung bình μ (g)', 245, 255, 0.5, 250), slide('s', 'Độ lệch chuẩn σ (g)', 1, 8, 0.5, 4), slide('c', 'Ngưỡng (g)', 236, 264, 1, 246)],
    run: ({ m, s, c }) => ({
      fig: D('normal', [m, s], 'Khối lượng (g)'),
      cut: `:${c}`,
      out: [['z', (c - m) / s], [`P(X < ${c})`, Phi((c - m) / s)], ['Phương sai (g²)', s * s]]
    }),
    steps: [['X ~ N(250; 4²): độ lệch chuẩn 4 g, phương sai 16 g².', '246:254'], ['Chuẩn hóa: z = (246 − 250)/4 = −1.', '246:250'], ['Xác suất là diện tích bên trái 246 g.', ':246'], ['Φ(−1) ≈ 0,1587. Đây là ước tính theo mô hình, cần kiểm bằng dữ liệu thật.', '']],
    guide: ['Vùng tô bên trái ngưỡng', 'z đếm số độ lệch chuẩn so với trung bình', 'Kiểm độ khớp dữ liệu trước khi đổi quy trình đóng gói'],
    k: [0, 1],
    c: ['f(246) có phải là P(X < 246) không?', 'Không, xác suất là diện tích dưới đường cong', 'Đúng', 'Đúng khi σ = 4'],
    t: ['Con số 15,9% dùng để làm gì?', 'Ước tính theo mô hình, cần kiểm bằng dữ liệu thật', 'Khẳng định đúng 15,9% gói thiếu', 'Chứng minh máy đóng gói hỏng'],
    limit: 'Không kết luận từ giả định phân phối chuẩn chưa kiểm.'
  },
  '4.4': {
    s: 'Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).',
    ask: 'Khả năng cả một phút không có request nào là bao nhiêu? Câu hỏi về thời gian chờ liên hệ thế nào?',
    pred: ['e⁻³ ≈ 0,05 cho cả hai cách hỏi', '1/3', '0'],
    reveal: 'P(N(1) = 0) = e⁻³ ≈ 0,0498 = P(T > 1 phút).',
    in: [slide('l', 'Tốc độ λ (request/phút)', 0.5, 8, 0.5, 3), slide('t', 'Khoảng thời gian t (phút)', 0.5, 3, 0.5, 1)],
    run: ({ l, t }) => ({
      fig: D('exp', [l], 'Thời gian chờ T (phút)'),
      cut: `${t}:`,
      out: [['P(N(t) = 0)', Math.exp(-l * t)], ['P(T > t)', Math.exp(-l * t)], ['Số request kỳ vọng λt', l * t], ['P(N(t) = 1)', l * t * Math.exp(-l * t)]]
    }),
    steps: [['Đếm số sự kiện trong khoảng cố định: dùng Poisson với λt = 3. Giờ cao điểm làm tốc độ đổi thì phải chia khung giờ hoặc đổi mô hình.', ''], ['P(N(1) = 0) = e⁻³ ≈ 0,0498; đúng một request: P(N(1) = 1) = 3·e⁻³ ≈ 0,1494.', '1:'], ['Hỏi thời gian chờ sự kiện đầu: T mũ với cùng tốc độ.', ''], ['T > 1 phút đúng khi phút đầu không có sự kiện nên cùng xác suất 0,0498.', '1:']],
    guide: ['Diện tích đuôi từ t trở đi', 'Đếm và chờ là hai cách nhìn cùng một tiến trình', 'Xem giả định tốc độ không đổi trước khi đặt SLA'],
    k: [0, 3],
    c: ['Câu “bao nhiêu request trong một phút” dùng mô hình nào?', 'Poisson', 'Mũ', 'Siêu bội'],
    t: ['Traffic dồn theo giờ cao điểm thì sao?', 'Tốc độ không còn cố định, phải chia khung giờ hoặc đổi mô hình', 'Vẫn dùng λ trung bình cho mọi giờ', 'Đổi sang nhị thức với n = 3'],
    limit: 'Cần sự kiện độc lập và tốc độ ổn định; không suy e⁻³ thành SLA thật.'
  },
  '5.1': {
    s: 'Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).',
    ask: 'Tỷ lệ lỗi của toàn bộ người dùng là bao nhiêu nếu đo bằng bộ test lệch này?',
    pred: ['Phải gán trọng số theo tổng thể: 3,1%', 'Lấy thẳng trung bình bộ test: 2,5%', 'Lấy lỗi mobile: 4%'],
    reveal: 'Ngây thơ 2,5%; có trọng số 0,7·4% + 0,3·1% = 3,1%.',
    in: [slide('p', 'Tỷ trọng mobile ở tổng thể (%)', 0, 100, 5, 70), slide('s', 'Tỷ trọng mobile trong mẫu (%)', 0, 100, 5, 50)],
    run: ({ p, s }) => {
      const at = (w) => w * 0.04 + (1 - w) * 0.01;
      return {
        fig: T(['Nhóm', 'Tổng thể', 'Mẫu test', 'Tỷ lệ lỗi'], [['Mobile', vi(p / 100), vi(s / 100), '0,04'], ['Desktop', vi(1 - p / 100), vi(1 - s / 100), '0,01'], ['Lỗi chung', q(at(p / 100)), q(at(s / 100)), '']]),
        out: [['Ước lượng ngây thơ từ mẫu', at(s / 100)], ['Ước lượng theo trọng số tổng thể', at(p / 100)]]
      };
    },
    steps: [['Xác định tổng thể mục tiêu: người dùng thật 70/30.', 'c1'], ['Mẫu 50/50 cho 0,5·0,04 + 0,5·0,01 = 0,025.', '2.2 c2'], ['Gán lại trọng số: 0,7·0,04 + 0,3·0,01 = 0,031.', '2.1'], ['Trọng số sửa được tỷ trọng tầng, không cứu được tầng bị thiếu hẳn.', 'c3']],
    guide: ['Cột tổng thể cạnh cột mẫu', 'Mẫu lệch tầng cho trung bình lệch', 'Lấy mẫu phân tầng và ghi trọng số'],
    k: [0, 1],
    c: ['Tăng cỡ mẫu 50/50 lên rất lớn có hết lệch không?', 'Không, mẫu vẫn lệch tỷ trọng', 'Có, sai số biến mất', 'Có, nếu trên 30'],
    t: ['Bộ test không có thiết bị desktop nào thì gán trọng số được không?', 'Không, phải thu thêm dữ liệu desktop', 'Được, đặt trọng số 0,3', 'Được, lấy lỗi mobile thay'],
    limit: 'Trọng số không thay thế lấy mẫu ngẫu nhiên; sai số mẫu vẫn còn.'
  },
  '5.2': {
    s: 'Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.',
    ask: 'Nên báo cáo độ trễ điển hình và độ phân tán thế nào khi có giá trị 10?',
    pred: ['Báo cả trung bình 4 và trung vị 3 kèm độ phân tán', 'Chỉ báo trung bình 4', 'Xóa giá trị 10'],
    reveal: 'Trung bình 4, trung vị 3, s² = 12,5.',
    in: [slide('x', 'Giá trị lớn nhất', 4, 40, 1, 10)],
    run: ({ x }) => {
      const xs = [1, 2, 3, 4, x]; const m = mean(xs);
      return {
        fig: T(['x', 'x − x̄', '(x − x̄)²'], xs.map((v) => [vi(v), q(v - m), q((v - m) ** 2)])),
        out: [['Trung bình', m], ['Trung vị', 3], ['s² (chia n − 1)', variance(xs, true)], ['σ² nếu coi là cả tổng thể', variance(xs, false)]]
      };
    },
    steps: [['Sắp xếp 1, 2, 3, 4, 10: trung vị là 3.', 'c0'], ['Trung bình (20)/5 = 4, bị kéo về phía 10. Trung vị chỉ phụ thuộc thứ tự nên ít bị kéo; gặp giá trị lạ thì kiểm nguyên nhân rồi báo cáo minh bạch.', 'c1'], ['Tổng bình phương độ lệch = 50.', 'c2'], ['s² = 50/4 = 12,5 khi đây là mẫu; 50/5 = 10 nếu là cả tổng thể.', 'r4']],
    guide: ['Hàng của giá trị lớn nhất', 'Trung vị ít đổi còn trung bình đổi mạnh', 'Báo cáo cả hai và điều tra giá trị 10'],
    k: [0, 2],
    c: ['Vì sao trung vị ít bị ảnh hưởng bởi giá trị 10?', 'Nó chỉ phụ thuộc thứ tự ở giữa', 'Nó bỏ số lớn nhất', 'Nó luôn nhỏ hơn trung bình'],
    t: ['Gặp giá trị bất thường nên làm gì?', 'Kiểm nguyên nhân rồi báo cáo minh bạch', 'Xóa để số đẹp hơn', 'Chỉ báo trung bình'],
    limit: 'Vài con số tóm tắt không thay được hình dạng phân phối.'
  },
  '5.3': {
    s: 'Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.',
    ask: 'Cần n bao nhiêu để trung bình mẫu dao động ít hơn một nửa so với n = 16?',
    pred: ['n = 64: tăng gấp bốn lần', 'n = 32: tăng gấp đôi', 'n không ảnh hưởng'],
    reveal: 'SE = σ/√n: n = 16 cho 3 ms, n = 64 cho 1,5 ms.',
    in: [slide('n', 'Cỡ mẫu n', 4, 144, 4, 16), slide('s', 'σ của tổng thể (ms)', 4, 24, 2, 12)],
    run: ({ n, s }) => {
      const se = s / Math.sqrt(n);
      return { fig: D('normal', [60, se], 'Phân phối xấp xỉ của trung bình mẫu (ms)'), cut: `${60 - se}:${60 + se}`, out: [['SE = σ/√n (ms)', se], ['SE khi n gấp bốn', se / 2], ['σ của một quan sát', s]] };
    },
    steps: [['σ = 12 mô tả một quan sát, không phải trung bình mẫu.', ''], ['SE = σ/√n = 12/√16 = 3 ms.', '57:63'], ['Muốn SE còn một nửa phải nhân n lên 4: n = 64 cho 1,5 ms.', '58.5:61.5'], ['Xấp xỉ chuẩn (CLT) cần độc lập và phương sai hữu hạn; n đủ lớn tùy độ lệch của tổng thể.', '57:63']],
    guide: ['Bề rộng đường cong của trung bình mẫu', 'Sai số chuẩn giảm theo căn n', 'Đặt ngân sách đo theo SE mong muốn'],
    k: [0, 1],
    c: ['SE của X̄ khác σ của X thế nào?', 'SE đo dao động của trung bình giữa các mẫu', 'Hai đại lượng là một', 'SE luôn lớn hơn σ'],
    t: ['Các lần đo liên tiếp phụ thuộc nhau thì σ/√n còn đúng không?', 'Không chắc, thường đánh giá thấp sai số', 'Vẫn đúng', 'Đúng nếu n > 30'],
    limit: 'Dữ liệu phụ thuộc làm công thức SE sai.'
  },
  '5.4': {
    s: 'Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.',
    ask: 'Cập nhật giảm thời gian trung bình bao nhiêu và độ không chắc của hiệu là bao nhiêu?',
    pred: ['Phân tích hiệu từng thiết bị: giảm trung bình 1,25 s', 'So hai trung bình như hai nhóm độc lập', 'Lấy thiết bị giảm nhiều nhất'],
    reveal: 'D = sau − trước = −2, −1, −2, 0; D̄ = −1,25; SE ≈ 0,4787.',
    in: [slide('a', 'Thời gian sau của thiết bị 4 (s)', 8, 14, 1, 11)],
    run: ({ a }) => {
      const before = [12, 10, 14, 11]; const after = [10, 9, 12, a];
      const d = after.map((v, i) => v - before[i]);
      const sd = Math.sqrt(variance(d, true));
      return {
        fig: T(['Thiết bị', 'Trước', 'Sau', 'D = sau − trước'], d.map((v, i) => [String(i + 1), vi(before[i]), vi(after[i]), q(v)])),
        out: [['D̄ (s)', mean(d)], ['s_D (s)', sd], ['SE của D̄ (s)', sd / 2]]
      };
    },
    steps: [['Mỗi thiết bị đo hai lần nên dữ liệu ghép cặp.', 'c0'], ['Lập hiệu D = sau − trước: −2, −1, −2, 0.', 'c1 c2'], ['D̄ = −1,25 s; s_D ≈ 0,9574.', 'c3'], ['SE = s_D/√4 ≈ 0,4787; n nhỏ nên chưa tự kết luận. Trung bình giảm cũng chưa chứng minh bản cập nhật gây ra, vì còn yếu tố đổi theo thời gian.', 'c0 c3']],
    guide: ['Cột hiệu D', 'Ghép cặp loại bỏ khác biệt giữa các thiết bị', 'Giữ thiết kế đo cùng thiết bị, thêm thiết bị trước khi chốt'],
    k: [0, 2],
    c: ['Vì sao không coi là hai mẫu độc lập?', 'Hai số đo đến từ cùng một thiết bị', 'Vì n bằng nhau', 'Vì đơn vị là giây'],
    t: ['Trung bình giảm có chứng minh cập nhật gây ra không?', 'Chưa, còn yếu tố thay đổi theo thời gian', 'Có, chắc chắn', 'Có vì D̄ âm'],
    limit: 'Cần loại trừ biến gây nhiễu và giữ đúng thiết kế ghép.'
  },
  '5.5': {
    s: 'Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.',
    ask: 'Độ phân tán quan sát có lớn bất thường so với mốc không, và đo bằng thống kê nào?',
    pred: ['So (n−1)s²/σ₀² với phân phối χ² bậc 9', 'Chỉ cần thấy 4 > 3', 'Dùng Z với 4 − 3'],
    reveal: 'χ² = 9 · 4 / 3 = 12 với df = 9.',
    in: [slide('n', 'Cỡ mẫu n', 3, 40, 1, 10), slide('v', 's²', 1, 12, 0.5, 4), slide('v0', 'σ₀²', 1, 12, 0.5, 3)],
    run: ({ n, v, v0 }) => {
      const stat = (n - 1) * v / v0;
      return { fig: D('chi', [n - 1], `Phân phối χ² với df = ${n - 1}`), cut: `${Number(stat.toFixed(3))}:`, out: [['Thống kê χ²', stat], ['Bậc tự do', n - 1], ['Trung bình của χ²', n - 1]] };
    },
    steps: [['Kiểm giả định: mẫu độc lập từ tổng thể chuẩn. Dữ liệu lệch mạnh hoặc có ngoại lai thì suy luận χ² về phương sai không còn tin cậy.', ''], ['Thống kê (n − 1)s²/σ₀² = 9·4/3 = 12.', '12:'], ['Bậc tự do df = n − 1 = 9, giá trị trung tâm khoảng 9.', ''], ['12 nằm bên phải trung tâm nhưng chưa hẳn ở đuôi hiếm; cần tiêu chuẩn kiểm định mới kết luận.', '12:']],
    guide: ['Vị trí thống kê trên đường χ²', 's² dao động quanh σ² theo χ²', 'Kiểm tính chuẩn trước khi suy luận về phương sai'],
    k: [0, 1],
    c: ['Vì sao df là n − 1?', 'Độ lệch quanh trung bình mẫu có một ràng buộc', 'Vì bỏ một quan sát', 'Vì σ₀² = 3'],
    t: ['Dữ liệu lệch nhiều và có ngoại lai thì sao?', 'Suy luận χ² về phương sai không còn tin cậy', 'Vẫn chính xác', 'Chỉ cần làm tròn'],
    limit: 'Suy luận phương sai rất nhạy với phi chuẩn và ngoại lai.'
  }
};
