/** V10 §4A — ví dụ CH06–CH08 (định dạng như n-data-1.js). */
import { T, B, R, D, P, I, F } from '../visual-lens/examples.js';

const fit = [[1, 2], [2, 4], [3, 4], [4, 6]];

export default {
  '6.1': {
    c: ['Giá trị thật θ = 10. Cách đo 1 cho 8, 10, 12; cách 2 cho 10, 12, 14, mỗi giá trị đồng khả năng. Cách nào tốt hơn? (mô phỏng giả định)',
      I([[8, 12, 'Cách 1: 8, 10, 12', 10], [10, 14, 'Cách 2: 10, 12, 14', 12]], [[10, 'θ = 10']], 'giá trị ước lượng'),
      [['Cách 1 có tâm đúng θ: bias 0.', '0'], ['Cách 2 lệch tâm: bias 2.', '1'], ['Hai cách cùng phương sai 8/3.', '0 1'], ['MSE = phương sai + bias²: 8/3 so với 20/3.', 'v0 0 1']],
      'Bias thấp chưa bảo đảm MSE thấp nếu phương sai lớn. Ngoài mô phỏng ta không biết θ.'],
    w: [[B([['SE khi n = 20', 0.08], ['SE khi n = 2000', 0.008]]), '0|1', 'Cùng ước lượng 0,85, độ bất định khác nhau.'],
      [B([['SE khi n = 20', 0.0798, true], ['SE khi n = 80', 0.0399, true]]), '|0|1|0 1', 'n gấp 4 thì SE còn một nửa.']],
    g: [F([['Tổng thể', 'có tham số'], ['Mẫu', 'thay đổi mỗi lần lấy'], ['Thống kê', 'tính từ mẫu'], ['Khoảng tin cậy', 'tính từ mẫu']]), 'Cái nào đổi theo mẫu.']
  },
  '6.2': {
    c: ['16 gói cà phê: x̄ = 250 g, s = 8 g. Khoảng tin cậy 95% cho khối lượng trung bình? (dữ liệu giả lập, giả định gần chuẩn)',
      I([[245.738, 254.262, '95%: 250 ± 4,262', 250]], [[250, 'x̄']], 'khối lượng trung bình (g)'),
      [['SE = 8/√16 = 2 g.', 'm0'], ['Chưa biết σ: t* với df = 15 ≈ 2,131.', 'v0'], ['Sai số biên 2,131 × 2 = 4,262 g, khoảng [245,74; 254,26].', '0']],
      '95% là độ bao phủ của quy trình lặp, không phải xác suất μ nằm trong khoảng vừa tính. Đây không phải khoảng cho từng gói.'],
    w: [[I([[78.38, 89.62, '95%', 84]], [], 'mili giây'), 'm0|e0|0', 'Tâm khoảng và nửa độ rộng.'],
      [I([[115.87, 124.13, '95% cho μ', 120]], [], 'mili giây'), 'm0||e0|0', 'Khoảng đối xứng quanh x̄ = 120.']],
    g: [I([[248.18, 249.07, '95%']], [], 'gam'), 'Hai đầu khoảng và ý nghĩa của con số 95%.']
  },
  '6.3': {
    c: ['Mô hình đúng 17/20 ảnh. Độ chính xác thật nằm trong khoảng nào? (dữ liệu giả lập, giả định các ảnh độc lập)',
      I([[0.6935, 1.0065, 'Wald', 0.85], [0.6396, 0.9476, 'Wilson', 0.85]], [[1, 'giới hạn 1']], 'tỷ lệ'),
      [['p̂ = 17/20 = 0,85.', 'v0'], ['Wald: 0,85 ± 0,156, đầu trên vượt 1.', '0 v0'], ['Wilson: [0,640; 0,948], nằm trong [0; 1].', '1']],
      'x = n làm Wald rộng bằng 0 dù vẫn còn bất định. Wilson cũng không bảo đảm bao phủ chính xác; tập đánh giá lệch thì khoảng vẫn lệch.'],
    w: [[I([[0.6102, 0.7898, '95%', 0.7]], [], 'tỷ lệ'), '|0', 'Kiểm điều kiện trước khi đọc khoảng.'],
      [I([[0, 0.0001, 'Wald: [0; 0]', 0], [0, 0.2775, 'Wilson', 0.1388]], [], 'tỷ lệ lỗi'), '|0|1|0 1', 'Wald co thành một điểm.']],
    g: [T(['n', 'x', 'p̂'], [['400', '200', '0,5']]), 'SE của tỷ lệ cần p̂ và n.']
  },
  '6.4': {
    c: ['Ba laptop có hiệu thời gian D = −2, −1, −1 s. Khoảng 95% cho cải thiện trung bình? (dữ liệu giả lập)',
      I([[-2.768, 0.101, '95% ghép cặp', -1.333]], [[0, 'không đổi']], 'hiệu sau − trước (giây)'),
      [['D̄ = −4/3 s, SE = 1/3 s.', 'm0'], ['df = 2 nên t* ≈ 4,303.', 'v0'], ['Khoảng [−2,77; 0,10] còn chứa 0.', '0 v0']],
      'Chứa 0 không chứng minh hai bên bằng nhau. Ý nghĩa thống kê khác ngưỡng cải thiện đáng làm.'],
    w: [[I([[-0.0128, 0.1528, '95%', 0.07]], [[0, '0']], 'hiệu tỷ lệ'), '0|0 v0', 'Khoảng cắt mốc 0.'],
      [I([[0.0107, 0.1893, '95%', 0.1]], [[0, '0']], 'hiệu tỷ lệ'), 'v0||0|0 v0', 'Cả khoảng nằm bên phải 0.']],
    g: [I([[-4.5, -1.2, '95% cho μ_A − μ_B']], [[0, '0']], 'mili giây'), 'Vị trí khoảng so với 0.']
  },
  '6.5': {
    c: ['Biết σ = 10 s, muốn sai số biên không quá 2 s ở độ tin cậy 95%. Cần bao nhiêu lần đo? (giả định)',
      T(['n', '25', '64', '96', '97'], [['Sai số biên (s)', '=3,92', '=2,45', '=2,0004', '=1,9901']]),
      [['Sai số biên 1,96 × 10/√n giảm theo √n.', 'c1 c2'], ['Giải bất đẳng thức: n ≥ 96,04.', 'c3'], ['n = 96 chưa đạt, n = 97 đạt: luôn làm tròn lên.', 'c3 c4']],
      'n lớn không chữa được thiên lệch. Ngân sách không đủ thì báo sai số đạt được, đừng bịa n.'],
    w: [[T(['Bước', 'Giá trị'], [['p(1−p) lớn nhất', '0,25'], ['n chưa làm tròn', '=384,16'], ['n', '=385']]), 'r0|r1 r2', 'Làm tròn lên ở hàng cuối.'],
      [T(['Bước', 'Giá trị'], [['z*, e', '1,96 và 0,04'], ['n chưa làm tròn', '=600,25'], ['n', '=601']]), 'r0|r1|r2|r1 r2', 'So 600 với 601.']],
    g: [B([['p = 0,1', 0.09], ['p = 0,3', 0.21], ['p = 0,5', 0.25], ['p = 0,7', 0.21], ['p = 0,9', 0.09]]), 'Cột là p(1−p) theo p.']
  },
  '7.1': {
    c: ['Nghi đồng xu lệch ngửa: H₀: p = 0,5; H₁: p > 0,5; chốt α = 0,05. Tung 5 lần được 5 ngửa. (giả định)',
      B([['0', 0.03125], ['1', 0.15625], ['2', 0.3125], ['3', 0.3125], ['4', 0.15625], ['5', 0.03125]]),
      [['Cột là xác suất số ngửa nếu H₀ đúng.', '0 1 2 3 4 5'], ['Quan sát 5 ngửa: đuôi phải chỉ có cột 5.', '5'], ['p-value = 1/32 ≈ 0,031 ≤ 0,05 nên bác bỏ H₀.', '0 5'], ['Nếu p thật là 0,8, lực kiểm định = 0,8⁵ ≈ 0,33.', '3 4 5']],
      'p-value không phải xác suất H₀ đúng. α chốt trước; β phụ thuộc giá trị cụ thể của H₁.'],
    w: [[F([['Loại I', 'máy đúng 250 g nhưng bị dừng sửa'], ['Loại II', 'máy đóng thiếu nhưng không phát hiện'], ['p-value ví dụ', '=P(X ≥ 9 | n = 10) ≈ 0,011']]), '0|1|2', 'Hai loại sai lầm ứng với hai quyết định.'],
      [B([['0', 0.03125], ['1', 0.15625], ['2', 0.3125], ['3', 0.3125], ['4', 0.15625], ['5', 0.03125]]), '0 1 2 3 4 5|5|4 5|3 4 5', 'Miền bác bỏ rộng thêm thì diện tích vượt α.']],
    g: [F([['α = 0,05', 'ngưỡng bác bỏ hiện tại'], ['α = 0,01', 'ngưỡng khắt khe hơn'], ['β', 'bỏ sót khi H₁ đúng']]), 'Miền bác bỏ hẹp lại thì chuyện gì xảy ra với bỏ sót.']
  },
  '7.2': {
    c: ['H₀: μ ≥ 250 g, H₁: μ < 250 g, α = 0,05. 16 gói: x̄ = 246 g, s = 8 g. Máy có đóng thiếu? (dữ liệu giả lập)',
      D('t', [15], 'thống kê t, df = 15'),
      [['Thiếu 4 g so với mốc 250.', ''], ['SE = 8/√16 = 2 g nên t = −2.', '-2:0'], ['Đuôi trái với df = 15: p ≈ 0,032 < 0,05, bác bỏ H₀.', ':-2']],
      'Hướng đuôi chốt theo H₁ trước khi xem số liệu. Không bác bỏ cũng không chứng minh máy đạt. Thiếu 4 g có đáng sửa hay không là quyết định vận hành.'],
    w: [[D('t', [15], 'thống kê t, df = 15'), '|-6.615:0|:-6.615', 't = −6,6 nằm rất xa bên trái, đuôi gần như bằng 0.'],
      [D('t', [24], 'thống kê t, df = 24'), '0:2.4|1.711:2.4|1.711:|2.4:', 'Vị trí 2,4 so với ngưỡng 1,711.']],
    g: [T(['n', 'x̄', 's', 'μ₀'], [['16', '248,625', '0,8315', '248,5']]), 't đo khoảng cách theo số SE.']
  },
  '7.3': {
    c: ['Cùng 3 ca kiểm tra, thời gian mô hình mới trừ cũ là −2, −1, −1 s. H₁: hiệu trung bình < 0, chốt trước. (dữ liệu giả lập)',
      T(['Ca', '1', '2', '3'], [['D = sau − trước', '−2', '−1', '−1']]),
      [['Cùng ca kiểm tra nên ghép cặp.', '0.0'], ['D̄ = −4/3, SE = 1/3, t = −4, df = 2.', 'r0'], ['p một phía ≈ 0,029; hai phía ≈ 0,057. Không đổi phía sau khi xem số liệu.', '0.1 0.2 0.3']],
      'Hai nhóm độc lập thì dùng Welch trừ khi có căn cứ phương sai bằng nhau. Nên kèm khoảng tin cậy và ngưỡng thực tiễn.'],
    w: [[D('t', [4], 'thống kê t, df = 4'), '|:-4.2426 4.2426:', 'Hai phía: cả hai đuôi ngoài ±4,24.'],
      [D('t', [8], 'thống kê t, df = 8'), '0:2.4|0:1.86|1.86:|2.4:', 'Ngưỡng 1,86 và giá trị 2,4.']],
    g: [T(['Lớp', 'Cỡ mẫu'], [['23CT1', '15'], ['23CT2', '15']]), 'Pooled t dùng tổng bậc tự do hai nhóm.']
  },
  '7.4': {
    c: ['20 request độc lập có 5 lỗi. H₀: p ≤ 0,1; H₁: p > 0,1; α = 0,05. Tỷ lệ lỗi đã vượt cam kết? (giả định)',
      B([['0', 0.1216], ['1', 0.2702], ['2', 0.2852], ['3', 0.1901], ['4', 0.0898], ['≥5', 0.0432]]),
      [['Dưới H₀ biên p = 0,1, kỳ vọng 2 lỗi.', '2'], ['Quan sát 5: cộng mọi cột từ 5 trở lên.', '5'], ['p-value ≈ 0,043 < 0,05, bác bỏ H₀.', '2 5']],
      'Cỡ mẫu nhỏ nên không dùng xấp xỉ z. Lỗi cùng một sự cố thì các request không độc lập.'],
    w: [[D('normal', [0, 1], 'thống kê z'), '|-1.667:0|:-1.667', 'Đuôi trái sát ngưỡng α.'],
      [D('normal', [0, 1], 'thống kê z'), '0:1|0:2|1:2|2:', 'Đuôi phải sau 2 có diện tích 0,0228.']],
    g: [D('normal', [0, 1], 'thống kê z'), 'Hai phía thì tính cả hai đuôi đối xứng.']
  },
  '7.5': {
    c: ['Giao diện A: 40/200 người bấm; B: 60/200. Có nên triển khai B? (dữ liệu giả lập, phân nhóm ngẫu nhiên)',
      T(['Nhóm', 'bấm', 'không', 'tỷ lệ'], [['A', '40', '160', '=20%'], ['B', '60', '140', '=30%'], ['Gộp', '100', '300', '=25%']]),
      [['Hiệu tuyệt đối 10 điểm phần trăm, tăng tương đối 50%.', '0.3 1.3'], ['Dưới H₀ dùng tỷ lệ gộp 0,25: SE ≈ 0,0433.', 'r2'], ['z ≈ 2,31, p hai phía ≈ 0,021.', '0.1 1.1'], ['Khoảng 95% cho hiệu (không gộp) ≈ [0,016; 0,184].', '0.3 1.3']],
      'p nhỏ chưa đủ để triển khai: xét lợi ích tối thiểu, chi phí, người dùng lặp lại. Không ngẫu nhiên thì không kết luận nhân quả.'],
    w: [[T(['Nhóm', 'bấm', 'n', 'tỷ lệ'], [['1', '40', '200', '=0,20'], ['2', '54', '200', '=0,27'], ['Gộp', '94', '400', '=0,235']]), '0.3 1.3|2.3|0.3 1.3', 'Tỷ lệ gộp nằm giữa hai nhóm.'],
      [T(['Nhóm', 'thành công', 'n', 'tỷ lệ'], [['A', '30', '300', '=0,10'], ['B', '45', '300', '=0,15'], ['Gộp', '75', '600', '=0,125']]), '0.3 1.3|2.3|0.1 1.1|0.3 1.3', 'Chênh 5 điểm phần trăm.']],
    g: [T(['Nhóm', 'bấm', 'n'], [['A', '40', '200'], ['B', '54', '200']]), 'Gộp tử với tử, mẫu với mẫu.']
  },
  '8.1': {
    c: ['Bốn lần chạy: đầu vào 1, 2, 3, 4 khối; thời gian 2, 4, 4, 6 s. Dự đoán thời gian ra sao? (dữ liệu giả lập)',
      P(fit, [[1, 1.2, 'ŷ = 1 + 1,2x']], { x: 'đầu vào (khối)', y: 'giây' }),
      [['x là biến dự đoán, y là biến đáp ứng.', 'pts'], ['Đường thẳng mô tả trung bình của y theo x.', 'l0'], ['Khoảng cách đứng từ điểm tới đường là phần còn lại.', 'e0'], ['Chỉ dự đoán trong miền x từ 1 đến 4.', 'p0 p3']],
      'Đường hồi quy không chứng minh nhân quả. Ngoài miền dữ liệu là ngoại suy.'],
    w: [[P([[10, 4.22], [45, 15.14], [80, 26.06]], [[1.1, 0.312, 'ŷ = 1,10 + 0,312x']], { x: 'nghìn mẫu', y: 'phút' }), 'p0 p2|l0', 'Miền quan sát từ 10 đến 80.'],
      [P([[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]], [[2, 0, 'đường thẳng tốt nhất: ŷ = 2']]), 'pts|p0 p4|l0|pts', 'Hình parabol nhưng đường khớp nằm ngang.']],
    g: [P([[50, 16.9]], [[1.1, 0.312, 'ŷ = 1,10 + 0,312x']], { x: 'nghìn mẫu', y: 'phút' }), 'Phần dư là quan sát trừ giá trị trên đường.']
  },
  '8.2': {
    c: ['Cùng bốn điểm (1,2), (2,4), (3,4), (4,6). Đường nào có tổng bình phương sai số nhỏ nhất? (dữ liệu giả lập)',
      P(fit, [[1, 1.2, 'ŷ = 1 + 1,2x']], { x: 'đầu vào', y: 'giây' }),
      [['Thử đường ŷ = 1 + 1,2x.', 'l0'], ['Phần dư: −0,2; 0,6; −0,6; 0,2.', 'e0'], ['Mỗi ô vuông là một phần dư bình phương; SSE = 0,8.', 'q0'], ['x̄ = 2,5, ȳ = 4, Sxx = 5, Sxy = 6 nên b = 1,2, a = 1: đây chính là đường OLS.', 'l0 pts']],
      'Nghiệm duy nhất khi Sxx > 0. Sai số nhỏ trên dữ liệu khớp chưa nói gì về dữ liệu mới.'],
    w: [[P([[1, 2], [2, 4], [3, 5], [4, 7]], [[0, 2, 'y = 2x'], [1, 1, 'y = 1 + x'], [-0.5, 2, 'y = −0,5 + 2x'], [0.5, 1.6, 'OLS']]), 'l0 q0|l1 q1|l2 q2|l3 q3', 'Tổng diện tích ô vuông của mỗi đường.'],
      [P([[1, 2], [2, 4], [3, 5], [4, 7]], [[0.5, 1.6, 'ŷ = 0,5 + 1,6x']]), 'pts|p0 p3|e0|l0', 'Đường đi qua tâm (2,5; 4,5).']],
    g: [P([[1, 2], [2, 3], [3, 6]]), 'Ba điểm; tính trung bình trước.']
  },
  '8.3': {
    c: ['Bốn điểm (x, y): (1,2), (2,4), (3,4), (4,6). Đường khớp ŷ = 1 + 1,2x cho R² bao nhiêu, và đã đủ tin chưa? (dữ liệu giả lập)',
      T(['Phần', 'Giá trị'], [['SST', '8'], ['SSE', '=0,8'], ['SSR', '=7,2'], ['R²', '=0,9']]),
      [['Tổng biến thiên của y: SST = 8.', 'r0'], ['Phần còn lại sau khi khớp: SSE = 0,8.', 'r1'], ['R² = 1 − 0,8/8 = 0,9.', 'r2 r3'], ['s² = 0,8/2 = 0,4. Vẫn phải xem hình phần dư.', 'r1']],
      'R² không phải độ chính xác hay xác suất. y không đổi thì R² không xác định; trên dữ liệu mới R² có thể âm.'],
    w: [[B([['SST', 13], ['SSR', 12.8, true], ['SSE', 0.2]]), '0 2|1 2', 'Phần SSE rất nhỏ so với SST.'],
      [B([['SST', 100], ['SSE', 19], ['SSR', 81, true]]), '0 1|2|0 2|1', 'R² là tỷ phần của SSR.']],
    g: [B([['SST', 100], ['SSE', 20]]), 'R² và s² cần thêm n.']
  },
  '8.4': {
    c: ['Thời gian chạy đo được 2, 4, 8 s khi x = 0, 1, 2. Mô hình nào? (dữ liệu giả lập)',
      T(['x', '0', '1', '2'], [['y (s)', '2', '4', '8'], ['ln y', '=0,693', '=1,386', '=2,079']]),
      [['y tăng gấp đôi mỗi bước, không tăng đều.', 'r0'], ['Lấy ln: các giá trị tăng đều 0,693.', 'r1'], ['ln y = ln 2 + (ln 2)x nên y = 2e^((ln 2)x).', '0.1 1.1']],
      'Log cần y > 0; mô hình lũy thừa cần cả x > 0. Ba điểm chưa đủ kết luận quy luật mũ.'],
    w: [[P([[0, 1.099], [2, 2.099], [4, 3.099]], [[1.099, 0.5, 'ln y = 1,099 + 0,5x']], { y: 'ln y' }), 'l0|pts', 'Trên trục ln y quan hệ là đường thẳng.'],
      [P([[0, 0.693], [2, 1.693], [4, 2.693]], [[0.693, 0.5, 'ln y = 0,693 + 0,5x']], { y: 'ln y' }), 'l0|pts|e0|p2', 'Đọc giá trị tại x = 4 rồi lấy mũ.']],
    g: [P([[0, 1], [2, 2], [4, 3]], [[1, 0.5, 'ln y = 1,0 + 0,5x']], { y: 'ln y' }), 'Trục tung đang là ln y, đáp án cần y.']
  },
  '8.5': {
    c: ['Độ dốc khớp được là b = 1,2 với n = 4, Sxx = 5, SSE = 0,8. Có chắc độ dốc khác 0? (dữ liệu giả lập)',
      I([[-0.017, 2.417, '95% cho β₁', 1.2]], [[0, 'β₁ = 0']], 'độ dốc (s mỗi khối)'),
      [['s = √(0,8/2) và SE(b) = s/√5 ≈ 0,283.', 'v0'], ['t = 1,2/0,283 ≈ 4,24, p hai phía ≈ 0,051.', '0'], ['Khoảng 95% [−0,02; 2,42] còn chứa 0: chỉ có 2 bậc tự do nên rất rộng.', '0 v0']],
      'Cần sai số chuẩn, độc lập, cùng phương sai. Khớp hoàn hảo thì suy biến. Quan hệ không phải nhân quả.'],
    w: [[I([[0.9915, 2.2085, '95%', 1.6]], [[0, '0']], 'độ dốc'), 'v0|0 v0', 'Khoảng không chạm 0.'],
      [I([[0.86, 2.74, '95%', 1.8]], [[0, '0']], 'độ dốc'), '|v0|0|0 v0', 'Cả khoảng bên phải 0.']],
    g: [T(['n', 'b', 's', 'Sxx'], [['12', '2,0', '3,0', '36']]), 'SE(b) dùng s và Sxx.']
  },
  '8.6': {
    c: ['Bốn tác vụ (đầu vào, giây): (1,2), (2,4), (3,4), (4,6), đường khớp ŷ = 1 + 1,2x. Tại x₀ = 2,5: trung bình của mọi tác vụ và thời gian của một tác vụ mới nằm đâu? (dữ liệu giả lập)',
      P(fit, [[1, 1.2, 'ŷ = 1 + 1,2x']], { x: 'đầu vào', y: 'giây', band: { t: 4.303, s: Math.sqrt(0.4), n: 4, xbar: 2.5, sxx: 5 } }),
      [['ŷ₀ = 4 s tại x₀ = 2,5.', 'l0'], ['CI cho trung bình: 4 ± 1,36 s.', 'ci'], ['PI cho một tác vụ mới: 4 ± 3,04 s.', 'pi'], ['PI thêm nhiễu của chính tác vụ đó nên luôn rộng hơn.', 'ci pi']],
      'Cả hai dải hẹp nhất tại x̄. Ra ngoài miền dữ liệu thì không còn bảo đảm.'],
    w: [[I([[3.8197, 5.1803, 'CI', 4.5], [2.9788, 6.0212, 'PI', 4.5]], [], 'y tại x₀'), '0|1', 'Cùng tâm, khác độ rộng.'],
      [I([[47.86, 52.14, 'CI', 50], [41.16, 58.84, 'PI', 50]], [], 'y tại x₀ = x̄'), '|0|1|0 1', 'PI rộng hơn CI hơn 4 lần.']],
    g: [F([['CI', 'bất định của trung bình'], ['PI', 'bất định của trung bình + nhiễu cá thể'], ['n → ∞', 'xét từng phần']]), 'Phần nào giảm được khi có thêm dữ liệu.']
  }
};
