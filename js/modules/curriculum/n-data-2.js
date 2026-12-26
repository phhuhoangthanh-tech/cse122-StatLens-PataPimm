/** V10 §4A — ví dụ CH03–CH05 (định dạng như n-data-1.js). */
import { T, B, R, D, P, I, F } from '../visual-lens/examples.js';

export default {
  '3.1': {
    c: ['Một tác vụ cloud tốn 100 nghìn đồng với xác suất 0,7 và 400 nghìn đồng với xác suất 0,3. Ngân sách trung bình mỗi tác vụ? (giả định)',
      T(['Chi phí (nghìn)', 'Xác suất', 'Đóng góp p × giá'], [['100', '0,7', '=70'], ['400', '0,3', '=120'], ['Tổng', '1', '=190']]),
      [['Mức rẻ góp 100 × 0,7 = 70.', 'r0'], ['Mức đắt góp 400 × 0,3 = 120.', 'r1'], ['Kỳ vọng 190 nghìn đồng, không phải trung bình hai giá 250.', '2.2'], ['Không tác vụ nào tốn đúng 190; 30% số tác vụ tốn 400.', '1.0 1.1']],
      'Kỳ vọng là trung bình có trọng số, không bảo đảm cho từng lần. Cùng kỳ vọng 190 nhưng giá cố định có rủi ro bằng 0.'],
    w: [[B([['Tải thấp 100k × 0,7', 70, true], ['Tải cao 400k × 0,3', 120, true]]), '0|0 1', 'Chiều dài là phần đóng góp, không phải giá.'],
      [T(['Trường hợp', 'Đền bù (nghìn)', 'Xác suất', 'Đóng góp'], [['đúng hạn', '0', '0,95', '=0'], ['trễ', '200', '0,05', '=10']]), 'c1 c2|c3|1.3|1.1', 'Sự kiện hiếm vẫn đóng góp vào kỳ vọng.']],
    g: [T(['x', '0', '1', '4'], [['p', '0,5', '0,25', '0,25']]), 'Mỗi cột là một giá trị và trọng số của nó.']
  },
  '3.2': {
    c: ['Dịch vụ A phản hồi 2 s hoặc 8 s, B 4 s hoặc 6 s, mỗi mức xác suất 0,5. Cùng trung bình 5 s, chọn ai? (giả định)',
      I([[2, 8, 'A: 2 s và 8 s', 5], [4, 6, 'B: 4 s và 6 s', 5]], [[5, 'μ = 5 s']], 'thời gian phản hồi (giây)'),
      [['Cả hai có trung bình 5 s.', 'v0'], ['A lệch ±3 s: Var = 9 s², σ = 3 s.', '0'], ['B lệch ±1 s: Var = 1 s², σ = 1 s.', '1'], ['Nếu hạn là 7 s: A vượt hạn với xác suất 0,5, B là 0.', '0 1']],
      'Var(X) = E[X²] − (E X)². Cùng trung bình chưa đủ để chọn, và phương sai không mô tả hết đuôi phân phối.'],
    w: [[T(['x (s)', 'p', 'x²·p'], [['2', '0,5', '=2'], ['8', '0,5', '=32'], ['E(X²)', '', '=34']]), 'r0 r1|2.2|r2', 'Var = E(X²) − μ² = 34 − 25.'],
      [B([['x = −2', 0.25], ['x = 0', 0.5], ['x = +2', 0.25]]), '0 1 2|1|0|0 2', 'Đối xứng quanh 0 nên E(X) = 0.']],
    g: [B([['x = 0', 0.25], ['x = 1', 0.5], ['x = 2', 0.25]]), 'Khoảng cách của mỗi cột tới E(X) = 1.']
  },
  '3.3': {
    c: ['Thời gian X có trung bình 5 s, độ lệch chuẩn 3 s. Đổi sang Y = 1000X + 30 (ms) thì sao? (giả định)',
      T(['Đại lượng', 'X (s)', 'Y = 1000X + 30 (ms)'], [['Trung bình', '5', '=5.030'], ['Độ lệch chuẩn', '3', '=3.000'], ['Phương sai', '9', '=9.000.000']]),
      [['Trung bình chịu cả nhân và cộng: 1000 × 5 + 30.', 'r0'], ['Độ lệch chuẩn chỉ nhân 1000; cộng 30 không đổi độ tản.', 'r1'], ['Phương sai nhân 1000².', 'r2']],
      'Tổng hai module: Var(U+V) = Var U + Var V + 2Cov(U,V). Độc lập thì Cov = 0, chiều ngược lại không đúng.'],
    w: [[B([['σ₁ (ms)', 3], ['σ₂ (ms)', 4], ['σ tổng (ms)', 5, true]]), '0|0 1|2', 'σ tổng nhỏ hơn 3 + 4.'],
      [T(['Đại lượng', '°C', '°F = 1,8C + 32'], [['Trung bình', '25', '=77'], ['Phương sai', '4', '=12,96'], ['Độ lệch chuẩn', '2', '=3,6']]), 'c1|r0|r1|r2', 'Hằng số 32 chỉ có tác dụng ở hàng trung bình.']],
    g: [T(['Biến', 'Phương sai'], [['X', '4'], ['−3X + 10', '?']]), 'Hệ số −3 và hằng số 10 tác động khác nhau.']
  },
  '3.4': {
    c: ['Ba lần đo: kích thước đầu vào x = 1, 2, 3 và thời gian y = 2, 4, 6. Chúng liên hệ mạnh cỡ nào? (dữ liệu giả lập)',
      P([[1, 2], [2, 4], [3, 6]], [], { x: 'đầu vào', y: 'thời gian (s)' }),
      [['Tâm dữ liệu: x̄ = 2, ȳ = 4.', 'p1'], ['Điểm dưới–trái và trên–phải cho tích độ lệch dương.', 'p0 p2'], ['Cov mẫu = 4/2 = 2.', 'p0 p1'], ['r = 4/√(2 × 8) = 1.', 'pts']],
      'Đổi đơn vị làm Cov đổi nhưng r giữ nguyên (hệ số dương). x = −1,0,1 và y = 1,0,1 cho r = 0 dù y phụ thuộc hoàn toàn vào x.'],
    w: [[T(['', 'Y = 0', 'Y = 1', 'p_X'], [['X = 0', '0,4', '0,1', '0,5'], ['X = 1', '0,2', '0,3', '0,5'], ['p_Y', '0,6', '0,4', '1']]), '1.3 2.2 1.2|1.2', 'Chỉ ô (1,1) góp vào E(XY).'],
      [B([['SD(X)', 0.1], ['SD(Y)', 0.2], ['|Cov(X,Y)|', 0.01], ['|ρ|', 0.5, true]]), '0 1|2|0 1 2|3', 'ρ chia Cov cho tích hai SD; dấu của Cov là âm.']],
    g: [T(['Đại lượng', 'Giá trị'], [['Cov(X,Y)', '−6'], ['Var(X)', '9'], ['Var(Y)', '16']]), 'Công thức cần độ lệch chuẩn, không phải phương sai.']
  },
  '4.1': {
    c: ['Chạy 5 phép kiểm độc lập, mỗi phép lỗi với xác suất 0,1. Xác suất có ít nhất một lỗi? (giả định)',
      B([['k = 0', 0.59049], ['k = 1', 0.32805], ['k = 2', 0.0729], ['k = 3', 0.0081], ['k = 4', 0.00045], ['k = 5', 0.00001]]),
      [['X = số phép lỗi theo B(5; 0,1).', '0 1 2 3 4 5'], ['Biến cố “không lỗi” là cột k = 0: 0,9⁵ = 0,59049.', '0'], ['Ít nhất một lỗi là phần bù: 1 − 0,59049 = 0,40951.', '1 2 3 4 5']],
      'Cần n cố định, hai kết quả, độc lập và cùng p. Sự cố chung nguồn phá giả định độc lập.'],
    w: [[B([['k = 0', 0.59049], ['k = 1', 0.32805], ['k = 2', 0.0729], ['k ≥ 3', 0.00856]]), '1 2 3|0', 'Phần bù của cột đầu là ba cột còn lại.'],
      [B([['0', 0.32768], ['1', 0.4096], ['2', 0.2048], ['3', 0.0512], ['4', 0.0064], ['5', 0.00032]]), '0 1 2 3 4 5|2|0 1 2|1', 'Cột 2 là xác suất đúng hai người mua.']],
    g: [B([['0 ngửa', 0.0625], ['1', 0.25], ['2', 0.375, true], ['3', 0.25], ['4', 0.0625]]), 'Cột cần tìm đang che.']
  },
  '4.2': {
    c: ['Lô 10 linh kiện có 4 lỗi, lấy 3 không hoàn lại. Xác suất đúng 2 lỗi? (giả định)',
      T(['Số lỗi k', 'Cách chọn lỗi', 'Cách chọn tốt', 'Xác suất'], [['0', 'C(4,0)=1', 'C(6,3)=20', '=20/120'], ['1', 'C(4,1)=4', 'C(6,2)=15', '=60/120'], ['2', 'C(4,2)=6', 'C(6,1)=6', '=36/120'], ['3', 'C(4,3)=4', 'C(6,0)=1', '=4/120']]),
      [['Mọi cách chọn 3 trong 10: C(10,3) = 120.', 'c3'], ['Đúng 2 lỗi: chọn 2 trong 4 lỗi, 6 cách.', '2.1'], ['và 1 trong 6 tốt, 6 cách.', '2.2'], ['P(X = 2) = 36/120 = 0,3.', 'r2']],
      'Nếu trả lại thì là nhị thức p = 0,4 cho 0,288. Miền giá trị bị chặn bởi số lỗi, số tốt và cỡ mẫu.'],
    w: [[B([['P(X = 0)', 0.2545, true], ['P(X ≥ 1)', 0.7455, true]]), '0|1', 'Hai cột cộng bằng 1.'],
      [T(['Phần', 'Số cách'], [['Mọi mẫu 3 chiếc', '=C(10,3) = 120'], ['1 lỗi và 2 tốt', '=3 × 21 = 63'], ['Xác suất', '=63/120 = 0,525']]), 'c0|r0|r1|r2', 'Tử là nhóm cần đếm, mẫu là mọi mẫu.']],
    g: [F([['Kho', 'N = 10, trong đó K = 4 lỗi'], ['Lấy', 'n = 3 không hoàn lại']]), 'Tỷ lệ lỗi của kho và cỡ mẫu.']
  },
  '4.3': {
    c: ['Khối lượng gói cà phê X ~ N(250 g; 4²). Tỷ lệ gói nặng hơn 255 g? (giả định)',
      D('normal', [250, 4], 'khối lượng (g)'),
      [['Tâm 250 g, độ lệch chuẩn 4 g.', '250:254'], ['Ngưỡng 255 g cách tâm 5 g, tức z = 1,25.', '250:255'], ['Đuôi phải: 1 − Φ(1,25) ≈ 0,1056.', '255:']],
      'Chuẩn hóa đổi trục chứ không đổi diện tích. Chia cho σ, không chia σ². Dữ liệu lệch mạnh thì mô hình chuẩn không phù hợp.'],
    w: [[D('normal', [6.8, 1.2], 'điểm số'), '6.8:8.77|8.77:', 'Đuôi phải có diện tích 0,05.'],
      [D('normal', [70, 10], 'điểm thi'), '85:|70:85|:85|85:', 'Trái ngưỡng là 93,32%, phải ngưỡng là phần còn lại.']],
    g: [D('normal', [250, 4], 'khối lượng (g)'), 'Vị trí của 255 so với tâm, tính theo σ.']
  },
  '4.4': {
    c: ['Ba tình huống: rút 2 trong 20 linh kiện có 3 lỗi; 2 truy vấn độc lập lỗi 0,15; yêu cầu đến 5/giờ ổn định. Mỗi cái dùng mô hình nào? (giả định)',
      F([['Kho hữu hạn, không trả lại', '=Siêu bội: P(X ≥ 1) = 27/95 ≈ 0,284'], ['n cố định, độc lập, cùng p', '=Nhị thức: 1 − 0,85² = 0,2775'], ['Đếm theo thời gian, tốc độ ổn định', '=Poisson: không yêu cầu trong 0,7 giờ là e^(−3,5) ≈ 0,030'], ['Thiếu cơ chế', 'chưa chọn được, phải hỏi thêm']]),
      [['Rút không trả lại từ kho hữu hạn.', '0'], ['Các lần thử độc lập với p cố định.', '1'], ['Đếm lượt đến theo quá trình Poisson.', '2'], ['Không biết cơ chế thì trả lời “chưa đủ dữ kiện”.', '3']],
      'Đại lượng liên tục không mặc định là chuẩn; thời gian chờ không mặc định là mũ. Mô hình theo cơ chế sinh dữ liệu.'],
    w: [[F([['20 thẻ, rút 5 không trả', '=H(20, 6, 5)'], ['50 truy vấn độc lập', '=B(50; 0,04)']]), '0|1', 'Chú ý chữ “không hoàn lại” và “độc lập”.'],
      [F([['50 gói độc lập', '=B(50, p)'], ['Lượt đến λ = 6/phút', '=Poisson(6)'], ['Thời gian giữa hai lượt', '=Mũ(6): P(T > 0,5) ≈ 4,98%'], ['Chờ đều trên [0; 4]', '=Đều(0, 4), không phải chuẩn']]), '0|1|2|3', 'Mỗi ô một cơ chế khác nhau.']],
    g: [F([['Phép thử', 'tung đồng xu'], ['Số lần', '15, độc lập'], ['Đại lượng', 'số lần ngửa']]), 'n có cố định không, p có đổi không.']
  },
  '5.1': {
    c: ['Ba ca sản xuất chiếm 60%, 30%, 10% sản lượng, tỷ lệ lỗi 2%, 4%, 10%. Tỷ lệ lỗi của cả ngày? (dữ liệu giả lập)',
      T(['Ca', 'Tỷ trọng', 'Lỗi', 'Đóng góp'], [['A', '0,6', '0,02', '=0,012'], ['B', '0,3', '0,04', '=0,012'], ['C', '0,1', '0,10', '=0,010'], ['Tổng', '1', '', '=0,034']]),
      [['Mỗi ca góp tỷ trọng × tỷ lệ lỗi.', 'r0 r1 r2'], ['Cộng lại: 0,034.', '3.3'], ['Trung bình thô (2% + 4% + 10%)/3 = 5,33% là sai đích.', 'c2']],
      'Lấy số mẫu bằng nhau mỗi ca thì phải cân lại theo tỷ trọng. Tăng cỡ mẫu không sửa được khung mẫu lệch.'],
    w: [[F([['Tổng thể', 'mọi gói trong ngày, 3 ca'], ['Thiết kế', 'phân tầng theo sản lượng ca, chọn ngẫu nhiên trong ca']]), '0|1', 'Từ tổng thể tới cách chọn mẫu.'],
      [T(['Năm', 'W_h', 'Hài lòng', 'Đóng góp'], [['1', '0,6', '0,8', '=0,48'], ['2', '0,3', '0,6', '=0,18'], ['3', '0,1', '0,4', '=0,04'], ['Tổng', '1', '', '=0,70']]), 'c1 c2|c2|c3|3.3', 'Cột trọng số quyết định kết quả.']],
    g: [F([['Bộ dữ liệu', 'ds-quality, 16 gói'], ['Cần tính', 'trung bình mẫu x̄']]), 'x̄ là thống kê tính từ mẫu, không phải tham số.']
  },
  '5.2': {
    c: ['Năm lần đo độ trễ: 10, 12, 12, 14, 17 ms. Giá trị nào mô tả “độ trễ điển hình”? (dữ liệu giả lập)',
      T(['x (ms)', '10', '12', '12', '14', '17'], [['x − x̄', '=−3', '=−1', '=−1', '=1', '=4'], ['(x − x̄)²', '=9', '=1', '=1', '=1', '=16']]),
      [['Trung bình 13 ms, trung vị 12 ms.', 'c2 c3'], ['Độ lệch quanh trung bình có tổng 0.', 'r0'], ['Tổng bình phương SS = 28.', 'r1'], ['Phương sai mẫu s² = 28/4 = 7 ms²; chia n = 5 (5,6) chỉ để mô tả chính bộ số này.', 'r0 r1']],
      'n − 1 hiệu chỉnh độ chệch khi ước lượng phương sai tổng thể từ mẫu độc lập cùng phân phối. Đừng tự xóa điểm ngoại lai.'],
    w: [[T(['x', '2', '4', '6'], [['(x − 4)²', '=4', '=0', '=4']]), '0.0|0.1 0.2 0.3|r0', 'SS = 8 chia cho 2.'],
      [T(['x (g)', '246', '248', '250', '256'], [['x − x̄', '=−4', '=−2', '=0', '=6'], ['(x − x̄)²', '=16', '=4', '=0', '=36']]), 'r0|1.4|r1|c1 c2 c3 c4', 'Gói 256 g góp nhiều nhất vào SS.']],
    g: [T(['Đại lượng', 'Giá trị'], [['n', '5'], ['Σ(x − x̄)²', '20']]), 'Chọn đúng số chia.']
  },
  '5.3': {
    c: ['Độ trễ tổng thể có σ = 12 ms. Trung bình của 16 và của 64 quan sát độc lập dao động cỡ nào? (mô hình giả định)',
      T(['Đại lượng', 'Một quan sát', 'TB n = 16', 'TB n = 64'], [['Độ lệch chuẩn (ms)', '12', '=3', '=1,5']]),
      [['Một quan sát dao động với σ = 12 ms.', 'c1'], ['Trung bình 16 quan sát: SE = 12/√16 = 3 ms.', 'c2'], ['Trung bình 64 quan sát: SE = 12/√64 = 1,5 ms; gấp 4 lần dữ liệu, chỉ hẹp đi một nửa.', 'c3']],
      'n = 30 không phải số ma thuật. Các request chung máy chủ có thể tương quan, khi đó còn số hạng hiệp phương sai.'],
    w: [[D('normal', [50, 2], 'phân phối của trung bình mẫu'), '50:52|48:52 S', 'Trục là trung bình mẫu, không phải từng quan sát.'],
      [D('normal', [12, 1], 'trung bình mẫu (phút), n = 36'), '12:13|11:13|12:14|14:', 'Đuôi phải ngoài 14 rất nhỏ.']],
    g: [T(['Đại lượng', 'Giá trị'], [['μ', '250'], ['σ', '2,2'], ['n', '16']]), 'SE phụ thuộc σ và n, không phụ thuộc μ.']
  },
  '5.4': {
    c: ['Cùng 3 laptop, thời gian khởi động sau trừ trước là −2, −1, −1 giây. Cải thiện trung bình và sai số chuẩn? (dữ liệu giả lập)',
      T(['Laptop', '1', '2', '3'], [['D = sau − trước', '−2', '−1', '−1'], ['D − D̄', '=−2/3', '=1/3', '=1/3']]),
      [['Đơn vị phân tích là hiệu của từng máy.', 'r0'], ['D̄ = −4/3 s; độ lệch quanh D̄.', 'r1'], ['s_D² = 1/3 s², SE = s_D/√3 = 1/3 s.', 'r0 r1']],
      'Hai nhóm máy khác nhau thì không được tự ghép cặp: SE = √(s₁²/n₁ + s₂²/n₂).'],
    w: [[B([['σ₁²/n₁', 1, true], ['σ₂²/n₂', 1, true], ['SE', 1.4142, true]]), '0 1|2', 'Cộng phương sai rồi mới lấy căn.'],
      [B([['SE hai nhóm độc lập (s)', 1, true], ['SE ghép cặp (s)', 0.3, true]]), '|0|1|0 1', 'Ghép cặp bỏ được biến thiên giữa các ảnh.']],
    g: [T(['Cặp', '1', '2', '3'], [['D', '2', '4', '0']]), 'Phân tích trên hàng D.']
  },
  '5.5': {
    c: ['Ba phép đo, sau khi trừ trung bình còn hai độ lệch 2 và −1. Độ lệch thứ ba và s²? (dữ liệu giả lập)',
      T(['Độ lệch', 'd₁', 'd₂', 'd₃'], [['Giá trị', '2', '−1', '=−1'], ['Bình phương', '=4', '=1', '=1']]),
      [['Tổng độ lệch phải bằng 0, nên d₃ bị ép bằng −1.', '0.3'], ['Chỉ còn 2 độ lệch tự do: df = 2.', '0.1 0.2'], ['SS = 6, s² = 6/2 = 3.', 'r1']],
      'Q = (n−1)S²/σ² theo χ²(n−1) chỉ khi tổng thể chuẩn và quan sát độc lập.'],
    w: [[D('chi', [9], 'χ² với df = 9'), '0:18|18:', 'Vị trí giá trị 18 trên trục χ².'],
      [D('chi', [9], 'χ² với df = 9'), '0:16.92|0:9|0:13.5|16.92:', 'Đuôi phải sau 16,92 có diện tích 0,05.']],
    g: [D('chi', [14], 'χ² với df = 14'), 'Tâm và độ rộng phụ thuộc df.']
  }
};
