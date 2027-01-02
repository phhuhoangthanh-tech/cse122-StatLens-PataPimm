/** V10 §4A — ví dụ CH01–CH02. c: ví dụ neo [câu hỏi, hình, [[bước, khóa tô]], đào sâu]; w: hình cho 2 ví dụ mẫu [hình, khóa|khóa, nhìn đâu]; g: hình bài cùng làm [hình, nhìn đâu]. */
import { T, B, R, D, P, I, F } from '../visual-lens/examples.js';

const AB = (a, ab, b, none, cols = ['B', 'không B'], rows = ['A', 'không A']) => T(['', ...cols], [[rows[0], ab, a], [rows[1], b, none]]);

export default {
  '1.1': {
    c: ['App thử nghiệm giao nhiệm vụ loại A hoặc B với xác suất 0,5; A có 2 lựa chọn, B có 6 lựa chọn đồng khả năng. Xác suất rơi vào B5 hoặc B6 là bao nhiêu? (dữ liệu giả lập)',
      R([['A', '0,5', [['A1', '1/2', '=1/4'], ['A2', '1/2', '=1/4']]], ['B', '0,5', [['B1', '1/6', '=1/12'], ['B2', '1/6', '=1/12'], ['B3', '1/6', '=1/12'], ['B4', '1/6', '=1/12'], ['B5', '1/6', '=1/12'], ['B6', '1/6', '=1/12']]]]),
      [['Đường tới A1: nhân dọc nhánh, 0,5 × 1/2 = 1/4.', '0 0.0 0.1'], ['Đường tới B5: 0,5 × 1/6 = 1/12. B6 cũng vậy.', '1 1.0 1.1 1.2 1.3 1.4 1.5'], ['Biến cố {B5, B6}: cộng hai lá, 1/12 + 1/12 = 1/6.', '1.4 1.5'], ['Đếm lá sẽ ra 2/8 = 0,25, sai vì 8 lá không đồng khả năng.', '0.0 0.1 1.0 1.1 1.2 1.3 1.4 1.5']],
      'Công thức đếm chỉ dùng khi các kết quả đồng khả năng. Đổi trọng số A/B thành 0,4/0,6 thì P({B5, B6}) = 0,2.'],
    w: [[T(['Kết quả', 'SS', 'SN', 'NS', 'NN'], [['Xác suất', '1/4', '1/4', '1/4', '1/4'], ['Đúng 1 mặt N', 'không', 'có', 'có', 'không']]), 'r0|c2 c3|0.2 0.3', 'Bốn cột đồng khả năng và hai cột thỏa biến cố.'],
      [R([['S', '1/2', [['SS', '1/2', '=1/4'], ['SN', '1/2', '=1/4']]], ['N', '1/2', [['N1', '1/6', '=1/12'], ['N2', '1/6', '=1/12'], ['N3', '1/6', '=1/12'], ['N4', '1/6', '=1/12'], ['N5', '1/6', '=1/12'], ['N6', '1/6', '=1/12']]]]), '0 1|0.0 0.1 1.0 1.1 1.2 1.3 1.4 1.5|0.1 1.0 1.2 1.4', 'Cây hai tầng: nhánh đồng xu rồi tới lá.']],
    g: [R([['S', '1/2', [['SS', '1/2'], ['SN', '1/2']]], ['N', '1/2', [['N1', '1/6'], ['N2', '1/6'], ['N3', '1/6'], ['N4', '1/6'], ['N5', '1/6'], ['N6', '1/6']]]]), 'Đọc xác suất ghi trên từng nhánh và từng lá.']
  },
  '1.2': {
    c: ['Trong 60 sinh viên: 30 vào CLB AI, 25 vào CLB Web, 12 vào cả hai. Cần gửi một thông báo cho mọi sinh viên thuộc ít nhất một CLB, mỗi người đúng một lần. Danh sách nhận có bao nhiêu người? (dữ liệu giả lập)',
      T(['', 'Web', 'không Web', 'Tổng'], [['AI', '12', '=18', '30'], ['không AI', '=13', '=17', '30'], ['Tổng', '25', '35', '60']]),
      [['Giao AI ∩ Web là một ô: 12 người.', '0.1'], ['Điền các miền còn lại từ các tổng: chỉ AI 30 − 12 = 18, chỉ Web 25 − 12 = 13, không CLB nào 17.', '0.2 1.1 1.2 0.3 2.1'], ['Hợp AI ∪ Web = 12 + 18 + 13 = 43; phần bù của hợp là ô 17.', '0.1 0.2 1.1'], ['Chỉ một CLB = 31. “Không đồng thời cả hai” = 60 − 12 = 48, khác “không CLB nào” = 17.', '0.2 1.1 1.2']],
      'OR bao gồm cả giao, XOR thì không. De Morgan: phần bù của hợp bằng giao hai phần bù. Chọn đều một sinh viên thì xác suất là số người chia 60.'],
    w: [[T(['Phần tử', '1', '2', '3', '4', '5', '6'], [['A chẵn', '·', 'A', '·', 'A', '·', 'A'], ['B > 3', '·', '·', '·', 'B', 'B', 'B']]), 'c4 c6|c1 c3|c2 c5', 'Mỗi cột là một phần tử; hàng cho biết thuộc tập nào.'],
      [T(['', 'SQL', 'không SQL', 'Tổng'], [['Python', '40', '=70', '110'], ['không Python', '=40', '=50', '90'], ['Tổng', '80', '120', '200']]), '0.3 2.1 0.1|0.1 0.2 1.1|1.2|1.2 2.3', 'Bốn ô rời nhau cộng đúng 200.']],
    g: [AB('chỉ L₁', 'cả hai', 'chỉ L₂', 'không lỗi', ['L₂', 'không L₂'], ['L₁', 'không L₁']), 'Bốn miền của hai loại lỗi.']
  },
  '1.3': {
    c: ['Có 5 ứng viên, cần 2 người. Ghế “frontend” và “backend” khác gì so với một nhóm hai người không phân vai?',
      F([['Ghế frontend', '5 lựa chọn'], ['Ghế backend', 'còn 4 lựa chọn'], ['Có phân vai', '=5 × 4 = 20'], ['Không phân vai', '=20 / 2! = 10']]),
      [['Xếp lần lượt hai ghế: 5 lựa chọn rồi 4 lựa chọn.', '0 1'], ['Có vai trò: A(5,2) = 20 cách.', '2'], ['Bỏ vai trò: cặp AB và BA là một nhóm, mỗi nhóm bị đếm 2! lần.', '2 3'], ['Số nhóm: C(5,2) = 10.', '3']],
      'Tổng quát A(n,k) = n!/(n−k)!, C(n,k) = n!/[k!(n−k)!]; C(n,0) = 1 và k > n thì bằng 0. Cho phép lặp là cơ chế khác.'],
    w: [[F([['Phân 3 vai', '=5 × 4 × 3 = 60'], ['Lập đội 3', '=60 / 3! = 10'], ['Kiểm tra', '=10 × 6 = 60']]), '0|1|0 1 2', 'So số cách có vai và số đội.'],
      [F([['Được lặp, có thứ tự', '=10 × 10 × 10 × 10 = 10.000'], ['Không lặp, có thứ tự', '=10 × 9 × 8 × 7 = 5.040'], ['Được lặp, không thứ tự', '★★|★|★: loại 1 lấy 2, loại 2 lấy 1, loại 3 lấy 1'], ['Sao và vạch', '=C(6, 4) = 15']]), '0|1|2|3', 'Ô nào cho chọn lại, ô nào phân biệt thứ tự.']],
    g: [F([['Chữ số 1', '0–9'], ['Chữ số 2', '0–9'], ['Chữ số 3', '0–9'], ['Chữ số 4', '0–9']]), 'Mỗi ô là một vị trí; xét xem vị trí sau có bị ô trước loại bớt không.']
  },
  '1.4': {
    c: ['Mỗi request rơi vào một trong 4 trạng thái với trọng số 1, 2, 3, 4. Xác suất rơi vào trạng thái 1 hoặc 4? (dữ liệu giả lập)',
      T(['Trạng thái', '1', '2', '3', '4', 'Tổng'], [['Trọng số', '1', '2', '3', '4', '10'], ['Xác suất', '=0,1', '=0,2', '=0,3', '=0,4', '=1']]),
      [['Cộng trọng số: 1 + 2 + 3 + 4 = 10.', 'r0'], ['Chia từng trọng số cho 10 để được xác suất.', 'r1'], ['Trạng thái 1 hoặc 4 rời nhau: 0,1 + 0,4 = 0,5.', '1.1 1.4']],
      'Tần suất quan sát trong log dao động quanh xác suất mô hình, không hội tụ đơn điệu. Trọng số 0 hợp lệ; âm hoặc toàn 0 thì không.'],
    w: [[T(['Kết quả', '1', '2', '3', '4', 'Tổng'], [['Trọng số', 'c', '2c', '3c', '4c', '=10c'], ['Xác suất', '=0,1', '=0,2', '=0,3', '=0,4', '=1']]), '0.1 0.2 0.3 0.4|0.5|r1', 'Hàng trọng số cộng ra 10c, rồi mỗi ô chia cho tổng đó.'],
      [T(['', 'Trọng số', 'Xác suất'], [['Bình thường', '7', '=0,7'], ['Cảnh báo', '2', '=0,2'], ['Lỗi', '1', '=0,1'], ['Tổng', '=10', '=1']]), '0.1 1.1 2.1|3.1|c2|1.2 2.2', 'Cột trọng số chưa phải xác suất; cột bên phải đã chia cho tổng.']],
    g: [B([['1', 1], ['2', 2], ['3', 1], ['4', 2], ['5', 1], ['6', 2]]), 'Cột là trọng số từng mặt.']
  },
  '1.5': {
    c: ['Trong 100 request: 12 lỗi upload, 7 lỗi download, 3 lỗi cả hai. Bao nhiêu request gặp ít nhất một lỗi? (dữ liệu giả lập)',
      T(['', 'lỗi download', 'không', 'Tổng'], [['lỗi upload', '3', '=9', '12'], ['không', '=4', '=84', '88'], ['Tổng', '7', '93', '100']]),
      [['12 + 7 = 19 nhưng ô “cả hai” được đếm hai lần.', '0.3 2.1 0.1'], ['Tách bốn miền rời: 9, 3, 4, 84.', '0.1 0.2 1.1 1.2'], ['Ít nhất một lỗi: 19 − 3 = 16, tức 0,16.', '0.1 0.2 1.1'], ['Không lỗi nào: 84/100. Đúng một lỗi: 13/100.', '1.2 0.2 1.1']],
      'Không có số “cả hai” thì không xác định được hợp: nó chạy từ 12 đến 19. Công thức cộng không cần giả định độc lập.'],
    w: [[T(['', 'đỗ Anh', 'trượt Anh', 'Tổng'], [['đỗ Toán', '0,4', '=0,3', '0,7'], ['trượt Toán', '=0,2', '=0,1', '0,3'], ['Tổng', '0,6', '0,4', '1']]), '0.3 2.1 0.1|0.1 0.2 1.1|1.2 0.2 1.1', 'Ô 0,4 là phần giao.'],
      [B([['Đính kèm (A)', 0.3], ['Ngoài giờ (B)', 0.25], ['Cả hai', 0.1], ['A hoặc B', 0.45, true], ['An toàn', 0.55, true]]), '0 1 2|3|2 3|4', 'So cột hợp với tổng hai cột đầu.']],
    g: [B([['A', 0.45], ['B', 0.35], ['A và B', 0.15]]), 'Ba số đã cho; phần cần tìm nằm ngoài cả A lẫn B.']
  },
  '1.6': {
    c: ['1.000 email: 200 thư rác, 150 có link, 120 vừa rác vừa có link. Email có link thì khả năng là thư rác bao nhiêu? (dữ liệu giả lập)',
      T(['', 'có link', 'không link', 'Tổng'], [['rác', '120', '=80', '200'], ['thường', '=30', '=770', '800'], ['Tổng', '150', '850', '1000']]),
      [['Chọn nhóm đã biết: chỉ cột “có link”, 150 email.', '2.1 0.1 1.1'], ['Đếm phần giao trong cột đó: 120 email rác.', '0.1'], ['P(rác | link) = 120 / 150 = 0,8.', '0.1 2.1'], ['Đảo điều kiện: P(link | rác) = 120 / 200 = 0,6, mẫu số đổi.', '0.1 0.3']],
      'P(A|B) = P(A∩B)/P(B) với P(B) > 0. Còn 30 thư có link không phải rác nên không nên xóa tất cả; link cũng không phải nguyên nhân.'],
    w: [[T(['', 'có link', 'không link', 'Tổng'], [['spam', '120', '80', '200'], ['thường', '30', '770', '800'], ['Tổng', '150', '850', '1000']]), 'c1|0.1 2.1|0.1 0.3', 'Ô giao 120 giữ nguyên, tổng dùng làm mẫu đổi.'],
      [T(['', 'đến đúng giờ B', 'đến trễ', 'Tổng'], [['khởi hành đúng A', '0,78', '=0,05', '0,83'], ['khởi hành trễ', '=0,04', '=0,13', '0,17'], ['Tổng', '0,82', '0,18', '1']]), '0.3 2.1 0.1|0.1 0.3|1.1 1.3', 'Hàng cho trước là mẫu số.']],
    g: [T(['', 'lỗi thật', 'không lỗi', 'Tổng'], [['gắn tag', '40', '=60', '100'], ['không tag', '=40', '=260', '300'], ['Tổng', '80', '320', '400']]), 'Xác định nhóm “đã biết” trước khi chia.']
  },
  '1.7': {
    c: ['Kho nhỏ có 3 linh kiện lỗi, 2 tốt. Rút hai lần: xác suất cả hai lỗi khi trả lại và không trả lại? (dữ liệu giả lập)',
      R([['Trả lại: lỗi lần 1', '3/5', [['lỗi lần 2', '3/5', '=0,36'], ['tốt', '2/5']]], ['Không trả: lỗi lần 1', '3/5', [['lỗi lần 2', '2/4', '=0,30'], ['tốt', '2/4']]]]),
      [['Lần 1: xác suất lỗi 3/5 ở cả hai cách.', '0 1'], ['Trả lại: kho như cũ, 3/5 × 3/5 = 0,36.', '0 0.0'], ['Không trả: còn 2 lỗi trong 4, 3/5 × 2/4 = 0,30.', '1 1.0'], ['Không trả lại làm điều kiện lần 2 thay đổi nên hai lần rút không độc lập.', '0.0 1.0']],
      'Độc lập khi P(A∩B) = P(A)P(B). Hai biến cố xung khắc có xác suất dương thì không độc lập. Nguyên nhân chung (mất điện) làm hai máy phụ thuộc.'],
    w: [[F([['Máy 1 lỗi', '0,10'], ['Máy 2 lỗi', '0,10'], ['Cả hai lỗi', '=0,10 × 0,10 = 0,01'], ['Còn chạy', '=0,99']]), '0 1|2|3', 'Phép nhân chỉ đúng khi hai máy độc lập.'],
      [R([['Không hoàn lại: lỗi 1', '2/10', [['lỗi 2', '1/9', '=1/45'], ['tốt', '8/9']]], ['Có hoàn lại: lỗi 1', '2/10', [['lỗi 2', '2/10', '=0,04'], ['tốt', '8/10']]]]), '0 1|0.0|1.0|0.0 1.0', 'Mẫu số ở lần 2 khác nhau giữa hai nhánh.']],
    g: [B([['P(A)', 0.3], ['P(B)', 0.4], ['P(A∩B)', 0.24]]), 'So P(A∩B) với tích và với 0.']
  },
  '1.8': {
    c: ['1.000 linh kiện: nguồn A cấp 600 (lỗi 1%), nguồn B cấp 400 (lỗi 4%). Tỷ lệ lỗi chung? (dữ liệu giả lập)',
      R([['A', '0,6', [['lỗi', '1%', '=6 cái'], ['tốt', '99%']]], ['B', '0,4', [['lỗi', '4%', '=16 cái'], ['tốt', '96%']]]]),
      [['Chia theo nguồn: 600 và 400 linh kiện.', '0 1'], ['Nhánh A góp 0,6 × 0,01 = 0,006, tức 6 cái.', '0 0.0'], ['Nhánh B góp 0,4 × 0,04 = 0,016, tức 16 cái.', '1 1.0'], ['Cộng hai nhánh rời nhau: 22/1000 = 0,022, không phải (1% + 4%)/2.', '0.0 1.0']],
      'A và B phải rời nhau và phủ hết. Thiếu tỷ trọng thì không có đáp số chung. Biết linh kiện lỗi, khả năng từ B là 16/22 ≈ 0,727 (cầu nối Bayes).'],
    w: [[R([['Nội bộ', '0,4', [['cảnh báo', '0,02', '=0,008']]], ['Bên ngoài', '0,6', [['cảnh báo', '0,10', '=0,060']]]]), '0.0|1.0|0.0 1.0', 'Hai lá cảnh báo cộng thành P(cảnh báo).'],
      [T(['', 'Tỷ trọng', 'Tỷ lệ lỗi', 'Phần góp'], [['Dây A', '60%', '2%', '=0,012'], ['Dây B', '40%', '5%', '=0,020'], ['Chung', '=100%', '', '=0,032']]), '0.1 0.2 1.1 1.2|0.1 1.1 2.1|0.3 1.3|2.3', 'Phần góp = tỷ trọng × tỷ lệ lỗi của từng dây; cộng cột cuối.']],
    g: [R([['Dây 1', '0,7', [['lỗi', '0,01']]], ['Dây 2', '0,3', [['lỗi', '0,04']]]]), 'Tỷ trọng và tỷ lệ lỗi từng dây.']
  },
  '2.1': {
    c: ['1.000 sản phẩm, 100 lỗi thật. Máy phát hiện 90% hàng lỗi và báo nhầm 5% hàng tốt. Đã bị báo thì khả năng lỗi thật? (dữ liệu giả lập)',
      T(['', 'bị báo', 'không báo', 'Tổng'], [['lỗi', '=90', '=10', '100'], ['tốt', '=45', '=855', '900'], ['Tổng', '=135', '=865', '1000']]),
      [['Hàng lỗi: 90% của 100 bị báo là 90, lọt 10.', 'r0'], ['Hàng tốt: 5% của 900 bị báo nhầm là 45.', 'r1'], ['Nhóm bị báo: 90 + 45 = 135.', 'c1'], ['P(lỗi | báo) = 90/135 = 2/3, khác P(báo | lỗi) = 0,9.', '0.1 2.1']],
      'Khi lỗi chỉ chiếm 1% của 10.000: TP = 90, FP = 495, precision = 2/13 ≈ 0,154. Không có cảnh báo nào thì precision không xác định.'],
    w: [[T(['', 'gắn cờ', 'không cờ', 'Tổng'], [['rác', '=90', '=10', '100'], ['thường', '=495', '=9.405', '9.900'], ['Tổng', '=585', '=9.415', '10.000']]), 'c3|0.1 1.1|2.1 0.1', 'Cột “gắn cờ” gộp cả đúng lẫn nhầm.'],
      [B([['Precision khi π = 0,10', 0.6667, true], ['Precision khi π = 0,01', 0.1538, true]]), '0|1', 'Cùng máy phát hiện, chỉ tỷ lệ nền thay đổi.']],
    g: [T(['', 'cảnh báo', 'không', 'Tỷ lệ'], [['spam', 'TPR = 0', '1', 'π'], ['thường', 'FPR = 0', '1', '1 − π']]), 'Đếm xem nhóm “cảnh báo” có ai không.']
  },
  '2.2': {
    c: ['Hai bài test độc lập, mỗi bài trượt với xác suất 0,5. X là số bài trượt. Phân phối của X? (tình huống giả lập)',
      T(['Kết quả', '00', '01', '10', '11'], [['Xác suất', '0,25', '0,25', '0,25', '0,25'], ['X', '=0', '=1', '=1', '=2']]),
      [['Bốn kết quả, mỗi kết quả 0,25.', 'r0'], ['Gán X = số bài trượt cho từng kết quả.', 'r1'], ['P(X = 1) gộp hai cột 01 và 10 thành 0,5.', 'c2 c3'], ['F(1) = P(X ≤ 1) = 0,75; P(X > 1) = 0,25.', 'c1 c2 c3']],
      'Nếu xác suất trượt là 0,2 thì các kết quả không còn đồng khả năng. CDF không giảm và tăng bậc thang tại các giá trị của X.'],
    w: [[B([['x = 0', 0.1], ['x = 1', 0.3], ['x = 2 (k)', 0.4, true], ['x = 3', 0.2]]), '0 1 2 3|2|1 2 3', 'Tổng bốn cột phải bằng 1.'],
      [T(['x', '0', '1', '2', 'Tổng'], [['p(x)', '0,6', '0,3', '0,1', '=1'], ['F(x)', '=0,6', '=0,9', '=1', '']]), '0.1 0.2 0.3|0.4|1.1 1.2 1.3|1.2 0.2 0.3', 'Hàng F cộng dồn từ trái sang.']],
    g: [B([['x = 1', 0.2], ['x = 2', 0.5], ['x = 3', 0.3]]), 'Khối lượng tại từng điểm; 2,5 nằm giữa 2 và 3.']
  },
  '2.3': {
    c: ['Xe buýt đến đều trong chu kỳ 10 phút, bạn tới bến ở thời điểm ngẫu nhiên. Xác suất chờ từ 2 đến 5 phút? (giả định)',
      D('unif', [0, 10], 'thời gian chờ (phút), mật độ 0,1 mỗi phút'),
      [['Mật độ đều 0,1 mỗi phút trên [0; 10].', '0:10 f'], ['Khoảng cần tìm rộng 5 − 2 = 3 phút.', '2:5'], ['Diện tích = 3 × 0,1 = 0,3.', '2:5 S f'], ['Cũng bằng F(5) − F(2) = 0,5 − 0,2: bỏ đoạn đầu đi.', '0:2 2:5 S']],
      'Trong mô hình liên tục, một điểm có xác suất 0. Mật độ có đơn vị 1/phút, không phải xác suất. Xe chạy theo lịch thì không được tự gán phân phối đều.'],
    w: [[D('unif', [0, 2], 'f(x) = 0,5 trên [0; 2]'), '0:2 f|0.5:1.5 S|0:0.5 1.5:2 S', 'Phần tô dài bằng nửa đoạn.'],
      [D('unif', [0, 4], 'thời gian chờ thang (phút), f = 0,25'), '0:4 f|0:4 S|1:3 S|2:2', 'Khoảng rộng 0 thì không có diện tích.']],
    g: [D('pow', [3, 2], 'dạng f(x) = c·x² trên [0; 1]'), 'Hằng số c làm diện tích dưới đường bằng 1.']
  },
  '2.4': {
    c: ['100 request: X = 1 nếu lỗi, Y = 1 nếu chậm. Số đếm (X,Y): (0,0) 40; (0,1) 10; (1,0) 20; (1,1) 30. Phân phối riêng của X và Y? (dữ liệu giả lập)',
      T(['', 'Y = 0', 'Y = 1', 'p_X'], [['X = 0', '0,4', '0,1', '=0,5'], ['X = 1', '0,2', '0,3', '=0,5'], ['p_Y', '=0,6', '=0,4', '1']]),
      [['Mỗi ô là xác suất đồng thời.', '0.1 0.2 1.1 1.2'], ['Cộng theo hàng để khử Y: p_X = 0,5 và 0,5.', '0.3 1.3'], ['Cộng theo cột để khử X: p_Y = 0,6 và 0,4.', '2.1 2.2'], ['Chỉ biết hai biên thì không dựng lại được bảng.', '0.3 1.3 2.1 2.2']],
      'Với miền liên tục, cộng được thay bằng tích phân theo lát cắt, cận phụ thuộc miền support.'],
    w: [[D('tri', [], 'f = 2'), 'x:1 y:0|x:0.6|y:0.4', 'Lát đứng dài x, lát ngang dài 1 − y.'],
      [T(['', 'Y = 0', 'Y = 1', 'p_X'], [['X = 0', '0,50', '0,20', '=0,70'], ['X = 1', '0,15', '0,15', '=0,30'], ['p_Y', '=0,65', '=0,35', '1']]), '0.1 0.2 1.1 1.2|r1 c2|1.3 2.2|1.2', 'So ô (1,1) với tích hai biên.']],
    g: [D('tri', [], 'f = 8xy'), 'Miền 0 < y < x < 1; giữ x cố định xem y chạy tới đâu.']
  },
  '2.5': {
    c: ['100 request: X = 1 nếu lỗi, Y = 1 nếu chậm. Số đếm (X,Y): (0,0) 40; (0,1) 10; (1,0) 20; (1,1) 30. Đã biết một request bị chậm (Y = 1) thì phân phối lỗi đổi ra sao?',
      T(['', 'Y = 0', 'Y = 1', 'X | Y = 1'], [['X = 0', '0,4', '0,1', '=0,25'], ['X = 1', '0,2', '0,3', '=0,75'], ['Tổng', '0,6', '0,4', '=1']]),
      [['Giữ riêng cột Y = 1.', 'c2'], ['Tổng cột là 0,4, đây là mẫu số mới.', '2.2'], ['Chia cả cột cho 0,4: (0,25; 0,75).', 'c3'], ['Khác biên (0,5; 0,5), và 0,3 ≠ 0,5 × 0,4 nên không độc lập.', '1.2 1.3']],
      'Tổng cột bằng 0 thì phân phối điều kiện không xác định. Biết chậm không chứng minh nguyên nhân gây lỗi.'],
    w: [[T(['', 'Y = 0', 'Y = 1', 'p_X'], [['X = 0', '0,3', '0,2', '0,5'], ['X = 1', '0,3', '0,2', '0,5'], ['p_Y', '0,6', '0,4', '1']]), '0.3 1.3 2.1 2.2|0.1 0.2 1.1 1.2|r0 r1', 'Mỗi ô so với tích hàng × cột; hai hàng giống hệt nhau.'],
      [T(['', 'Y = 0', 'Y = 1', 'p_X'], [['X = 0', '0,50', '0,20', '0,70'], ['X = 1', '0,15', '0,15', '0,30'], ['p_Y', '0,65', '0,35', '1']]), 'r1|1.2 1.3|1.1 1.3|1.2 1.3 2.2', 'Chỉ hàng X = 1 được giữ.']],
    g: [T(['', 'Y = 0', 'Y = 1'], [['X = 0', '0,2', '0,3'], ['X = 1', '0,3', '0,2']]), 'Tính hai biên rồi so một ô với tích.']
  }
};
