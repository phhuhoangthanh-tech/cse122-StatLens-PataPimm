/**
 * Bước L (04G): mỗi bài mở bằng một quyết định, một dự đoán không tính điểm rồi mới cho thao tác.
 * Dữ kiện lấy đúng từ tình huống bước E của bài. Phương án đúng viết đầu; vị trí hiển thị xoay theo mã bài.
 */

/* right: [lời, vì sao]; wrong: [lời, gợi ý lần đầu, giải thích đơn giản hơn]; a: hàng hiện trước dự đoán
   (hàng đầu là tiêu đề cột); b: {label, rows} đổi qua lại, hoặc b: {label, min, max, step, value, rows(v)}. */
import { mountOrderTree } from './lesson11.js';

const h = (title, s, ask, right, wrong, start, look, a, b, go) => ({ title, s, ask, right, wrong, start, look, a, b, go });
const n = (x, d = 2) => x.toLocaleString('vi-VN', { maximumFractionDigits: d });

export const HOOKS = {
  '1.1': h('Bạn lập báo cáo hủy đơn. Cần lưu những nhóm nào để không bỏ sót thông tin?',
    'Dữ liệu giả lập. Tháng này cửa hàng có 1.000 đơn, gồm 700 đơn trả trước và 300 đơn trả khi nhận. Mỗi đơn có đúng một cách thanh toán và một trạng thái cuối tháng, hủy hoặc không hủy. Ở mỗi hình thức thanh toán đều có đơn hủy và đơn không hủy. Khi chọn ngẫu nhiên một đơn, bạn cần biết cả cách thanh toán lẫn trạng thái.',
    'Cách phân nhóm nào giữ đủ hai thông tin và xếp mỗi đơn vào đúng một nhóm?',
    ['Trong từng hình thức thanh toán, chia tiếp theo trạng thái hủy', 'Mỗi đơn đi theo đúng một đường: cách trả tiền rồi trạng thái.'],
    [['Chỉ chia theo hình thức thanh toán', 'Đơn DH001 và DH002 cùng trả trước, DH001 bị hủy, DH002 không. Thông tin nào phân biệt hai đơn này?', 'Nếu báo cáo chỉ ghi “trả trước”, bạn có biết DH001 đã bị hủy không?'],
      ['Chỉ chia theo trạng thái hủy', 'Đơn DH003 trả trước và DH004 trả khi nhận đều bị hủy. Bản ghi chỉ ghi “hủy” có phân biệt được hai đơn không?', 'Muốn biết nhóm thanh toán nào hủy nhiều, bản ghi còn thiếu gì?']],
    'Ví dụ: DH001 (trả trước, bị hủy) và DH002 (trả trước, không hủy). Mở nhánh trả trước bên dưới để xem hai đơn cùng cách thanh toán khác nhau ở đâu.',
    'Mở cả hai nhánh bằng nút bên dưới rồi đọc một đường từ gốc đến lá.',
    [['Dữ kiện đã cho', 'Số đơn'], ['Tất cả', '1.000'], ['Trả trước', '700'], ['Trả khi nhận', '300']],
    { label: 'Mở nhánh', rows: [['Lá', 'Cách ghi'], ['1', 'Trả trước · hủy'], ['2', 'Trả trước · không hủy'], ['3', 'Trả khi nhận · hủy'], ['4', 'Trả khi nhận · không hủy']] },
    'Bốn nhóm có cùng chiếm 25% không? Kiểm ở bước E'),

  '1.2': h('“55 bạn tham gia câu lạc bộ”: báo cáo này có tin được không?',
    'Lớp 60 sinh viên (giả lập): 30 bạn ở CLB AI, 25 bạn ở CLB Web, 12 bạn ở cả hai. Lớp trưởng cộng 30 + 25 và báo có 55 bạn tham gia ít nhất một câu lạc bộ.',
    'Thực tế có bao nhiêu bạn khác nhau tham gia ít nhất một câu lạc bộ?',
    ['43 bạn', '12 bạn ở cả hai đã nằm trong cả 30 lẫn 25, nên chỉ được tính một lần.'],
    [['55 bạn, báo cáo đúng', '55 là số lượt có tên trong hai danh sách, chưa phải số người.', 'Một bạn ở cả hai câu lạc bộ xuất hiện trong mấy danh sách?'],
      ['31 bạn', '31 mới là số bạn chỉ ở đúng một câu lạc bộ.', '“Ít nhất một” có gồm cả bạn tham gia cả hai không?']],
    'Đề hỏi số người, không hỏi số lượt đăng ký. Một người có thể đăng ký hai nơi.',
    'Ba vùng không chồng lên nhau cộng lại mới là số người.',
    [['Danh sách', 'Số tên'], ['CLB AI', '30'], ['CLB Web', '25'], ['Có tên ở cả hai', '12']],
    { label: 'Tách thành các nhóm không trùng nhau', rows: [['Nhóm người', 'Số bạn'], ['Chỉ CLB AI', '18'], ['Cả hai', '12'], ['Chỉ CLB Web', '13'], ['Không câu lạc bộ nào', '17']] },
    'Xem sơ đồ Venn ở bước E'),

  '1.3': h('Đổi người phụ trách có làm thay đổi đội kiểm thử?',
    'StatLens có 8 thành viên, ai cũng có thể làm mọi nhiệm vụ. Bạn chọn 3 người khác nhau để kiểm thử. Ở phương án A, cả ba cùng kiểm thử, không phân vai. Ở phương án B, mỗi người nhận một vai riêng. An, Bình và Chi đang được chọn.',
    'Nếu đảo thứ tự ghi tên An và Bình ở A, đồng thời đổi nhiệm vụ của họ ở B, phương án nào thực sự thay đổi?',
    ['Chỉ B', 'Ở A vẫn đúng ba người đó làm cùng một việc. Ở B, người chịu trách nhiệm từng việc đã khác.'],
    [['Chỉ A', 'Ở A chỉ có thứ tự viết tên đổi, không ai làm việc khác đi.', 'Viết “An, Bình, Chi” rồi viết “Bình, An, Chi” lên bảng. Người đi kiểm thử có khác không?'],
      ['Cả hai', 'Hãy xét riêng A: sau khi đổi, có ai vào, ra hoặc đổi việc không?', 'A không có vai, nên chỉ cần hỏi: tập người được chọn có đổi không?'],
      ['Không phương án nào', 'Hãy xét riêng B: ai làm trưởng nhóm trước và sau khi đổi?', 'Trước khi đổi, An làm trưởng nhóm. Sau khi đổi, ai nhận việc đó?']],
    '“Phân vai” nghĩa là mỗi người chịu một trách nhiệm khác nhau. “Không phân vai” nghĩa là chỉ cần biết ai có trong nhóm.',
    'So hai dòng: dòng nào chỉ đổi cách viết, dòng nào đổi trách nhiệm của người.',
    [['Phương án', 'Hiện tại'], ['A · Cùng nhiệm vụ', 'An, Bình, Chi'], ['B · Phân vai', 'An trưởng nhóm, Bình ghi lỗi, Chi xác nhận']],
    { label: 'Đổi An và Bình', rows: [['Phương án', 'Sau khi đổi'], ['A · Cùng nhiệm vụ', 'Bình, An, Chi'], ['B · Phân vai', 'Bình trưởng nhóm, An ghi lỗi, Chi xác nhận']] },
    'Đếm số đội và số cách phân vai ở bước E'),

  '1.4': h('Có ba máy, mỗi máy có nhận một phần ba số yêu cầu?',
    'Bộ điều phối giả lập chọn máy A, B hoặc C cho mỗi yêu cầu theo trọng số 5 : 3 : 2. Một báo cáo viết: “có 3 máy nên mỗi máy nhận với xác suất 1/3”.',
    'Xác suất một yêu cầu được gửi tới máy A là bao nhiêu?',
    ['0,5', 'Cơ chế chọn đi theo trọng số: A chiếm 5 trong tổng 10 phần.'],
    [['1/3', 'Ba kết quả chưa chắc có cơ hội bằng nhau. Hãy nhìn trọng số.', 'Trọng số 5 : 3 : 2 nghĩa là trong 10 phần, A, B, C được mấy phần?'],
      ['1', 'Trọng số lớn nhất không có nghĩa máy luôn được chọn: B và C vẫn nhận yêu cầu.', 'Tổng số phần là bao nhiêu? A chỉ chiếm một phần của tổng đó.']],
    'Trọng số cho biết mỗi máy được bao nhiêu phần trong tổng số phần.',
    'Phân chia là 5, 3, 2 phần trên 10. Số đếm trong log thật có thể lệch quanh tỷ lệ này.',
    [['Máy', 'Trọng số'], ['A', '5'], ['B', '3'], ['C', '2']],
    { label: 'So với log 1.000 yêu cầu', rows: [['Máy', 'Theo trọng số', 'Log ghi được'], ['A', '500', '480'], ['B', '300', '310'], ['C', '200', '210']] },
    'So mô hình với log ở bước E'),

  '1.5': h('Cộng hai tỷ lệ lỗi có ra tỷ lệ phiên bị lỗi?',
    'Ứng dụng giả lập: 12% phiên gặp lỗi giao diện, 8% gặp lỗi API, 3% gặp cả hai lỗi.',
    'Bao nhiêu phần trăm phiên gặp ít nhất một trong hai lỗi?',
    ['17%', 'Phiên gặp cả hai nằm trong cả 12% lẫn 8%, nên bớt đi một lần.'],
    [['20%', 'Nhóm gặp cả hai lỗi đang được tính hai lần.', 'Một phiên vừa lỗi giao diện vừa lỗi API có nằm trong cả hai con số 12% và 8% không?'],
      ['23%', 'Phần chung đang được tính thêm, trong khi nó đã nằm sẵn trong hai tỷ lệ.', 'Cộng 12% và 8% đã đếm nhóm chung mấy lần rồi?']],
    'Đề hỏi số phiên có lỗi, mỗi phiên chỉ tính một lần dù gặp mấy lỗi.',
    'Ba nhóm rời nhau cộng lại thành phần có lỗi. Khi không phiên nào gặp cả hai thì cộng thẳng mới đúng.',
    [['Trong 100 phiên', 'Số phiên'], ['Lỗi giao diện', '12'], ['Lỗi API', '8'], ['Gặp cả hai', '3']],
    { label: 'Tách nhóm gặp cả hai', rows: [['Nhóm phiên', 'Số phiên trên 100'], ['Chỉ lỗi giao diện', '9'], ['Cả hai', '3'], ['Chỉ lỗi API', '5'], ['Không lỗi', '83']] },
    'Bật lớp chung trên hình ở bước E'),

  '1.6': h('Ảnh đã bị nhận dạng sai: nó có chủ yếu là ảnh thiếu sáng?',
    'Bộ 1.000 ảnh giả lập: trong 200 ảnh thiếu sáng có 40 ảnh nhận dạng sai; trong 800 ảnh đủ sáng cũng có 40 ảnh nhận dạng sai. Bạn chọn ngẫu nhiên đều một ảnh trong nhóm ảnh nhận dạng sai.',
    'Xác suất ảnh đó là ảnh thiếu sáng là bao nhiêu?',
    ['50%', 'Chỉ xét 80 ảnh lỗi, trong đó 40 ảnh thiếu sáng.'],
    [['20%', '20% là tỷ lệ lỗi trong nhóm ảnh thiếu sáng, tức câu hỏi theo chiều ngược lại.', 'Đề đã cho biết điều gì về ảnh được lấy: nó thiếu sáng, hay nó bị lỗi?'],
      ['4%', '4% là số ảnh vừa thiếu sáng vừa lỗi trên toàn bộ 1.000 ảnh.', 'Ảnh được lấy trong nhóm ảnh lỗi. Nhóm đó có bao nhiêu ảnh?']],
    '“Đã biết ảnh bị lỗi” nghĩa là từ đây chỉ xét các ảnh lỗi.',
    'Đổi nhóm đang xét thì mẫu số đổi: hỏi trong ảnh lỗi khác với hỏi trong ảnh thiếu sáng.',
    [['Nhóm ảnh', 'Tổng số', 'Số ảnh lỗi'], ['Thiếu sáng', '200', '40'], ['Đủ sáng', '800', '40']],
    { label: 'Chỉ giữ các ảnh lỗi', rows: [['Trong 80 ảnh lỗi', 'Số ảnh'], ['Thiếu sáng', '40'], ['Đủ sáng', '40']] },
    'Kiểm chứng ở bước E'),

  '1.7': h('Máy thứ nhất vừa hỏng, máy dự phòng có nguy hiểm hơn không?',
    'Hệ thống giả lập có hai máy. Xét trong một ngày: máy 1 hỏng với xác suất 0,1, máy 2 hỏng với xác suất 0,2. Giả sử hai máy hỏng độc lập.',
    'Khi đã biết máy 1 hỏng, xác suất máy 2 hỏng là bao nhiêu?',
    ['0,2', 'Độc lập nghĩa là biết chuyện của máy này không đổi xác suất của máy kia.'],
    [['0', 'Độc lập không phải xung khắc: hai máy vẫn có thể cùng hỏng.', 'Có điều gì trong đề cấm hai máy hỏng cùng một ngày không?'],
      ['0,02', '0,02 là xác suất cả hai cùng hỏng trước khi biết gì về máy 1.', 'Đã chắc máy 1 hỏng rồi. Còn cần nhân thêm xác suất máy 1 hỏng nữa không?']],
    '“Độc lập” nghĩa là việc máy này hỏng hay không chẳng cho thêm thông tin gì về máy kia.',
    'Tỷ lệ máy 2 hỏng trong hàng “máy 1 hỏng” bằng tỷ lệ trong hàng “máy 1 chạy”.',
    [['Trong 1.000 ngày giả định', 'Số ngày'], ['Máy 1 hỏng', '100'], ['Máy 2 hỏng', '200']],
    { label: 'Chia theo tình trạng máy 1', rows: [['Hàng', 'Máy 2 hỏng', 'Máy 2 chạy'], ['Máy 1 hỏng (100 ngày)', '20', '80'], ['Máy 1 chạy (900 ngày)', '180', '720']] },
    'Đổi hai xác suất hỏng ở bước E'),

  '1.8': h('Ba mô hình lỗi 2%, 4%, 10%: cả hệ thống lỗi bao nhiêu?',
    'Hệ thống giả lập: 60% yêu cầu dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%). Mỗi yêu cầu chỉ qua một mô hình.',
    'Chọn đều một yêu cầu bất kỳ, xác suất nó bị lỗi là bao nhiêu?',
    ['3,4%', 'Mỗi nhánh góp theo đúng phần yêu cầu nó nhận: 1,2% + 1,2% + 1%.'],
    [['Khoảng 5,3%', 'Ba mô hình không nhận số yêu cầu bằng nhau.', 'Mô hình C lỗi nhiều nhất nhưng nhận bao nhiêu trong 100 yêu cầu?'],
      ['16%', 'Một yêu cầu chỉ đi qua một mô hình, nên không cộng thẳng ba tỷ lệ.', 'Trong 100 yêu cầu có thể có tới 16 lỗi không, nếu 60 yêu cầu đi nhánh chỉ lỗi 2%?']],
    'Hãy hình dung 1.000 yêu cầu chia vào ba mô hình rồi đếm số lỗi.',
    'Nhánh C có tỷ lệ lỗi cao gấp nhiều lần nhưng phần góp vẫn nhỏ vì ít yêu cầu đi qua.',
    [['Mô hình', 'Phần yêu cầu', 'Tỷ lệ lỗi'], ['A', '60%', '2%'], ['B', '30%', '4%'], ['C', '10%', '10%']],
    { label: 'Đổi sang 1.000 yêu cầu', rows: [['Mô hình', 'Số yêu cầu', 'Số lỗi'], ['A', '600', '12'], ['B', '300', '12'], ['C', '100', '10'], ['Cả hệ thống', '1.000', '34']] },
    'Đổi tỷ trọng trên cây ở bước E'),

  '2.1': h('Thư đã bị gắn cờ: chắc là thư rác chưa?',
    'Bộ lọc giả lập chạy trên 10.000 email, trong đó 100 thư là thư rác (1%). Nó gắn cờ đúng 90% thư rác và gắn nhầm 5% thư thường.',
    'Trong nhóm email bị gắn cờ, tỷ lệ thư rác là bao nhiêu?',
    ['15,38%', 'Mẫu số là 585 thư bị gắn cờ (90 thư rác + 495 thư thường): 90/585 ≈ 15,38%.'],
    [['90%', '90% = 90/100, mẫu số là 100 thư rác: đó là phần thư rác bị bắt, không phải phần thư rác trong số thư bị gắn cờ.', 'Trong các thư bị gắn cờ còn có thư nào khác ngoài thư rác?'],
      ['5%', '5% = 495/9.900, mẫu số là 9.900 thư thường: đó là tỷ lệ gắn nhầm.', 'Hãy đếm trên 10.000 thư: có mấy thư thường bị gắn cờ?', 'w3'],
      ['1%', '1% = 100/10.000, mẫu số là mọi email: đó là tỷ lệ thư rác khi chưa biết thư có bị gắn cờ hay không.', 'Đề đã cho biết thư được xét bị gắn cờ. Mẫu số còn là cả 10.000 thư không?', 'w4']],
    'Câu hỏi chỉ xét những email đã bị gắn cờ, rồi hỏi trong đó có bao nhiêu thư rác.',
    'Gom mọi thư bị gắn cờ lại rồi nhìn chúng đến từ đâu.',
    [['Nhóm', 'Số email', 'Tỷ lệ bị gắn cờ'], ['Thư rác', '100', '90%'], ['Thư thường', '9.900', '5%']],
    { label: 'Gom các thư bị gắn cờ', rows: [['Trong thư bị gắn cờ', 'Số email'], ['Thư rác', '90'], ['Thư thường', '495'], ['Cộng', '585']] },
    'Đổi tỷ lệ thư rác ở bước E'),

  '2.2': h('Cho thử lại một lần thì còn bao nhiêu yêu cầu thất bại?',
    'X là số lần API phải thử lại trong một yêu cầu (giả lập): P(X=0) = 0,50; P(X=1) = 0,30; P(X=2) = 0,15; P(X=3) = 0,05. Hệ thống chỉ cho thử lại tối đa 1 lần.',
    'Bao nhiêu phần trăm yêu cầu cần thử lại nhiều hơn mức cho phép?',
    ['20%', 'Cần hơn 1 lần gồm X = 2 và X = 3: 0,15 + 0,05.'],
    [['50%', '50% là mọi yêu cầu cần ít nhất 1 lần, gồm cả những yêu cầu được đáp ứng bằng đúng 1 lần.', 'Yêu cầu cần đúng 1 lần thử lại có vượt giới hạn 1 lần không?'],
      ['80%', '80% là phần được đáp ứng trong giới hạn, không phải phần vượt.', 'Đề hỏi phần cần NHIỀU HƠN giới hạn.']],
    'X chỉ nhận các giá trị 0, 1, 2, 3. Mỗi giá trị có một xác suất riêng, không bằng nhau.',
    'Kéo giới hạn: phần còn vượt là tổng các cột bên phải giới hạn.',
    [['Số lần thử lại cần', 'Xác suất'], ['0', '0,50'], ['1', '0,30'], ['2', '0,15'], ['3', '0,05']],
    { label: 'Giới hạn số lần thử lại', min: 0, max: 3, step: 1, value: 1, rows: (k) => [['Giới hạn', 'Đáp ứng được', 'Còn vượt'], [n(k), `${n([50, 80, 95, 100][k])}%`, `${n([50, 20, 5, 0][k])}%`]] },
    'Đọc hàm tích lũy ở bước E'),

  '2.3': h('Độ trễ “đúng 0,35 giây” và “không quá 0,35 giây” khác nhau ra sao?',
    'Mô hình giả định: độ trễ X (giây) phân phối đều liên tục trên đoạn từ 0 đến 0,5.',
    'Hai xác suất P(X = 0,35) và P(X ≤ 0,35) bằng bao nhiêu?',
    ['Đúng 0,35: bằng 0. Không quá 0,35: bằng 0,7', 'Một điểm không có bề rộng nên diện tích bằng 0; đoạn 0 đến 0,35 chiếm 0,35/0,5.'],
    [['Cả hai đều bằng 0,7', '0,7 là xác suất của cả một đoạn, còn “đúng 0,35” chỉ là một điểm.', 'Xác suất ở đây là diện tích. Một đoạn thẳng đứng không có bề rộng có diện tích bao nhiêu?'],
      ['Đúng 0,35: bằng 2. Không quá 0,35: bằng 0,7', '2 là chiều cao của đường mật độ, không phải xác suất.', 'Một xác suất có thể lớn hơn 1 không?']],
    'Với biến liên tục, xác suất là diện tích dưới đường mật độ trên một khoảng.',
    'Thu hẹp khoảng quanh 0,35: xác suất co về 0 trong khi chiều cao mật độ giữ nguyên.',
    [['Dữ kiện', 'Giá trị'], ['Độ trễ nhỏ nhất', '0 giây'], ['Độ trễ lớn nhất', '0,5 giây'], ['Mật độ trên đoạn', 'như nhau']],
    { label: 'Bề rộng khoảng kết thúc tại 0,35 giây', min: 0, max: 0.1, step: 0.01, value: 0.1, rows: (w) => [['Khoảng', 'Xác suất'], [`từ ${n(0.35 - w)} đến 0,35`, n(2 * w)]] },
    'Kéo ngưỡng trên trục thời gian ở bước E'),

  '2.4': h('Tỷ lệ lỗi của cả hệ thống nằm ở số nào trong bảng?',
    '100 yêu cầu giả lập: nhóm nhanh có 40 thành công, 10 lỗi; nhóm chậm có 30 thành công, 20 lỗi. Trưởng nhóm cần “tỷ lệ yêu cầu lỗi của cả hệ thống”.',
    'Con số đó là bao nhiêu?',
    ['30%', 'Lỗi ở cả hai tốc độ: (10 + 20) trên 100 yêu cầu.'],
    [['20%', '20% là yêu cầu vừa chậm vừa lỗi, bỏ sót lỗi của nhóm nhanh.', '“Cả hệ thống” gồm những hàng nào của bảng?'],
      ['40%', '40% là tỷ lệ lỗi riêng trong nhóm chậm.', 'Mẫu số của câu hỏi là 50 yêu cầu chậm hay cả 100 yêu cầu?']],
    'Đề hỏi về mọi yêu cầu lỗi, bất kể nhanh hay chậm.',
    'Cộng cả cột lỗi rồi mới chia cho toàn bộ.',
    [['Tốc độ', 'Thành công', 'Lỗi'], ['Nhanh', '40', '10'], ['Chậm', '30', '20']],
    { label: 'Cộng theo cột', rows: [['Kết quả', 'Trên 100 yêu cầu'], ['Thành công', '70'], ['Lỗi', '30']] },
    'Đổi số lỗi trong bảng ở bước E'),

  '2.5': h('Đang dùng mạng di động thì khả năng gặp lỗi là bao nhiêu?',
    '100 yêu cầu giả lập: qua WiFi có 36 thành công và 14 lỗi; qua mạng di động có 24 thành công và 26 lỗi.',
    'Chọn đều một yêu cầu trong số đi qua mạng di động, xác suất nó lỗi là bao nhiêu?',
    ['26/50', 'Chỉ xét 50 yêu cầu di động, trong đó 26 lỗi.'],
    [['26/100', '26/100 là vừa di động vừa lỗi trên toàn bộ yêu cầu.', 'Yêu cầu được chọn trong nhóm nào: mọi yêu cầu, hay chỉ yêu cầu di động?'],
      ['26/40', '26/40 là trong các yêu cầu lỗi có bao nhiêu đi qua di động, tức chiều ngược lại.', 'Đề đã biết yêu cầu đi qua di động, chưa biết nó có lỗi hay không.']],
    'Lọc bảng theo điều đã biết trước, rồi mới đếm.',
    'Sau khi lọc một hàng, hai ô trong hàng phải cộng lại thành 100%.',
    [['Mạng', 'Thành công', 'Lỗi'], ['WiFi', '36', '14'], ['Di động', '24', '26']],
    { label: 'Lọc riêng hàng di động', rows: [['Trong 50 yêu cầu di động', 'Tỷ lệ'], ['Thành công', '48%'], ['Lỗi', '52%']] },
    'So hai hàng ở bước E'),

  '3.1': h('Lập ngân sách 0,95 đơn vị mỗi yêu cầu: có yêu cầu nào tốn đúng 0,95?',
    'Định tuyến giả lập: 70% yêu cầu dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị. Bạn cần dự trù cho 10.000 yêu cầu.',
    'Cách hiểu nào về “chi phí trung bình một yêu cầu” là đúng?',
    ['0,95 là mức bình quân khi có rất nhiều yêu cầu', 'Mỗi yêu cầu chỉ tốn 0,5 hoặc 2, không yêu cầu nào tốn đúng 0,95.'],
    [['1,25 là mức bình quân khi có rất nhiều yêu cầu', 'Hai mức giá không xảy ra thường xuyên như nhau.', 'Trong 10 yêu cầu có mấy cái tốn 0,5 và mấy cái tốn 2?'],
      ['Mỗi yêu cầu sẽ tốn đúng 0,95 đơn vị', 'Đề chỉ cho hai mức chi phí có thể xảy ra.', 'Một yêu cầu dùng mô hình nhỏ tốn bao nhiêu?']],
    'Hãy tính tổng tiền của 10 yêu cầu gồm 7 cái rẻ và 3 cái đắt, rồi chia đều.',
    'Trung bình của nhiều yêu cầu tiến gần một mức, dù từng yêu cầu không bao giờ bằng mức đó.',
    [['Mô hình', 'Tỷ trọng', 'Chi phí'], ['Nhỏ', '70%', '0,5'], ['Lớn', '30%', '2']],
    { label: 'Đổi sang 10.000 yêu cầu', rows: [['Nhóm', 'Số yêu cầu', 'Tổng chi phí'], ['Nhỏ', '7.000', '3.500'], ['Lớn', '3.000', '6.000'], ['Cả hai', '10.000', '9.500']] },
    'Đổi tỷ trọng và giá ở bước E'),

  '3.2': h('Hai dịch vụ cùng trung bình 100 ms: chọn dịch vụ nào cho ổn định?',
    'Đo giả lập 3 lần: dịch vụ A mất 98, 100, 102 ms; dịch vụ B mất 80, 100, 120 ms. Cả hai có trung bình 100 ms.',
    'Dịch vụ nào có thời gian phản hồi ổn định hơn?',
    ['Dịch vụ A', 'Các lần đo của A nằm sát trung bình hơn nhiều.'],
    [['Hai dịch vụ như nhau', 'Trung bình không cho biết các lần đo cách xa nó bao nhiêu.', 'Lần chậm nhất của mỗi dịch vụ là bao nhiêu?'],
      ['Dịch vụ B', 'Một lần nhanh đi kèm một lần chậm hơn hẳn. Ổn định nói về mức dao động.', 'Khoảng cách từ 80 và 120 tới 100 là bao nhiêu? So với 98 và 102.']],
    '“Ổn định” nghĩa là các lần đo ít khác nhau.',
    'Bình phương khoảng lệch làm chênh lệch giữa A và B lộ rõ hơn nhiều.',
    [['Lần đo', 'A (ms)', 'B (ms)'], ['1', '98', '80'], ['2', '100', '100'], ['3', '102', '120']],
    { label: 'Xem khoảng lệch quanh 100', rows: [['Lần đo', 'Lệch của A', 'Lệch của B'], ['1', '−2', '−20'], ['2', '0', '0'], ['3', '+2', '+20']] },
    'Đổi độ lệch của hai dịch vụ ở bước E'),

  '3.3': h('Tăng phí cố định, hóa đơn có thất thường hơn không?',
    'Chi phí X của một dịch vụ (giả lập) có trung bình 5 và phương sai 4. Hóa đơn hiện tính Y = 2X + 3, trong đó 3 là phí cố định.',
    'Nếu chỉ đổi phí cố định từ 3 thành 13, phương sai của hóa đơn Y thay đổi thế nào?',
    ['Không đổi', 'Mọi hóa đơn cùng cộng thêm 10, khoảng cách giữa chúng giữ nguyên.'],
    [['Tăng thêm 10', '10 được cộng vào mức hóa đơn, không vào độ chênh giữa các hóa đơn.', 'Hai hóa đơn 9 và 17 cùng cộng 10 thành 19 và 27. Hiệu giữa chúng đổi không?'],
      ['Tăng gấp nhiều lần vì hóa đơn lớn hơn', 'Số tiền lớn hơn chưa chắc dao động hơn.', 'Phương sai đo khoảng cách tới trung bình. Trung bình cũng tăng 10 thì khoảng cách đó ra sao?']],
    'Phương sai đo các giá trị cách trung bình xa đến đâu, không đo chúng lớn đến đâu.',
    'Cả cụm hóa đơn trượt đi cùng nhau. Đổi đơn giá mới làm cụm giãn ra.',
    [['Chi phí X', 'Hóa đơn 2X + 3'], ['3', '9'], ['5', '13'], ['7', '17']],
    { label: 'Đổi phí cố định thành 13', rows: [['Chi phí X', 'Hóa đơn 2X + 13'], ['3', '19'], ['5', '23'], ['7', '27']] },
    'Đổi đơn giá và phí cố định ở bước E'),

  '3.4': h('Đổi đơn vị độ trễ, mức liên hệ với tải có mạnh lên không?',
    'Bốn lần đo giả lập (mức tải; độ trễ tính bằng giây): (1; 2), (2; 3), (3; 5), (4; 6). Hệ số tương quan r đang gần bằng 1. Đồng đội đổi độ trễ sang mili-giây.',
    'Hệ số tương quan r sau khi đổi đơn vị sẽ thế nào?',
    ['Giữ nguyên', 'r đã chia cho độ lệch chuẩn của từng biến nên không còn đơn vị.'],
    [['Tăng 1.000 lần', 'Số đo độ trễ tăng 1.000 lần, nhưng r không lớn theo. Nó luôn nằm từ −1 đến 1.', 'r có thể lớn hơn 1 không?'],
      ['Giảm 1.000 lần', 'Đổi đơn vị không làm các điểm xếp thẳng hàng hơn hay kém đi.', 'Vẽ lại bốn điểm với trục mili-giây: hình dạng đám điểm có đổi không?']],
    'r đo mức các điểm bám quanh một đường thẳng.',
    'Số trên trục đổi nhưng hình dạng bốn điểm giữ nguyên.',
    [['Tải', 'Độ trễ (giây)'], ['1', '2'], ['2', '3'], ['3', '5'], ['4', '6']],
    { label: 'Đổi sang mili-giây', rows: [['Tải', 'Độ trễ (ms)'], ['1', '2.000'], ['2', '3.000'], ['3', '5.000'], ['4', '6.000']] },
    'Đổi một điểm đo ở bước E'),

  '4.1': h('“Đúng một lỗi” có giống “lỗi ở yêu cầu đầu, chín cái sau ổn”?',
    'Kiểm 10 yêu cầu độc lập, mỗi yêu cầu lỗi với xác suất 0,1 (giả lập).',
    'So với khả năng “chỉ yêu cầu đầu tiên lỗi”, khả năng “có đúng một yêu cầu lỗi” thế nào?',
    ['Gấp 10 lần', 'Một lỗi duy nhất có thể rơi vào bất kỳ vị trí nào trong 10 vị trí.'],
    [['Bằng nhau', '“Đúng một lỗi” không nói lỗi nằm ở yêu cầu nào.', 'Lỗi chỉ ở yêu cầu thứ hai có được tính là “đúng một lỗi” không?'],
      ['Nhỏ hơn', '“Chỉ yêu cầu đầu lỗi” là một trường hợp nằm trong “đúng một lỗi”.', 'Một tập lớn hơn có thể có xác suất nhỏ hơn phần nằm trong nó không?']],
    'Hãy viết kết quả thành dãy 10 chữ L (lỗi) và O (ổn).',
    'Mỗi vị trí đặt lỗi là một đường khác nhau nhưng cùng xác suất.',
    [['Dãy kết quả', 'Nghĩa'], ['LOOOOOOOOO', 'chỉ yêu cầu đầu lỗi'], ['OLOOOOOOOO', 'chỉ yêu cầu thứ hai lỗi']],
    { label: 'Đếm mọi vị trí của lỗi', rows: [['Biến cố', 'Số dãy', 'Xác suất'], ['Chỉ yêu cầu đầu lỗi', '1', '≈ 0,0387'], ['Đúng một lỗi', '10', '≈ 0,3874']] },
    'Đổi n và p ở bước E'),

  '4.2': h('Vừa rút trúng linh kiện lỗi, chiếc tiếp theo còn “1 phần 4” không?',
    'Lô giả lập có 20 linh kiện, trong đó 5 chiếc lỗi. Rút ngẫu nhiên lần lượt, không bỏ lại vào lô. Chiếc đầu tiên rút được là chiếc lỗi.',
    'Xác suất chiếc thứ hai cũng lỗi là bao nhiêu?',
    ['4/19', 'Trong lô còn 19 chiếc, còn 4 chiếc lỗi.'],
    [['5/20', 'Chiếc lỗi vừa rút không còn trong lô.', 'Sau lần rút đầu, lô còn bao nhiêu chiếc và bao nhiêu chiếc lỗi?'],
      ['4/20', 'Số chiếc lỗi đã giảm, nhưng tổng số chiếc trong lô cũng giảm.', 'Đếm lại toàn bộ lô sau khi lấy một chiếc ra.']],
    '“Không bỏ lại” nghĩa là chiếc đã rút ra khỏi lô hẳn.',
    'Cả số lỗi lẫn tổng số đều giảm, nên tỷ lệ đổi sau mỗi lần rút.',
    [['Trong lô', 'Trước khi rút'], ['Linh kiện lỗi', '5'], ['Linh kiện tốt', '15']],
    { label: 'Lấy chiếc lỗi ra khỏi lô', rows: [['Trong lô', 'Sau lần rút đầu'], ['Linh kiện lỗi', '4'], ['Linh kiện tốt', '15']] },
    'Đổi số lỗi và số rút ở bước E'),

  '4.3': h('Gói cà phê thiếu hơn 4 gam và dư hơn 4 gam: bên nào hay gặp hơn?',
    'Khối lượng gói cà phê (gam) được mô hình bằng phân phối chuẩn, trung bình 250, độ lệch chuẩn 4 (giả định). Loại 1: nhẹ hơn 246 g. Loại 2: nặng hơn 254 g.',
    'Loại nào có xác suất lớn hơn?',
    ['Hai loại bằng nhau', 'Đường chuẩn đối xứng quanh 250, hai mốc cách tâm cùng 4 g.'],
    [['Nhẹ hơn 246 g', 'Hai mốc cách trung bình như nhau về hai phía.', 'So khoảng cách từ 246 đến 250 với từ 250 đến 254.'],
      ['Nặng hơn 254 g', 'Số gam lớn hơn không làm vùng đó rộng hơn.', 'Gập đường chuông tại 250, hai phần đuôi có trùng nhau không?']],
    'Đường phân phối chuẩn cao nhất ở trung bình và giống nhau ở hai phía.',
    'Kéo hai mốc ra xa đều nhau: hai đuôi cùng nhỏ đi và vẫn bằng nhau.',
    [['Mốc', 'Cách trung bình 250 g'], ['246 g', 'thấp hơn 4 g'], ['254 g', 'cao hơn 4 g']],
    { label: 'Khoảng cách từ mốc đến 250 g', min: 4, max: 12, step: 4, value: 4, rows: (d) => { const p = { 4: '≈ 15,87%', 8: '≈ 2,28%', 12: '≈ 0,13%' }[d]; return [['Đuôi', 'Xác suất'], [`nhẹ hơn ${250 - d} g`, p], [`nặng hơn ${250 + d} g`, p]]; } },
    'Đổi trung bình và độ lệch chuẩn ở bước E'),

  '4.4': h('Chờ gấp đôi thời gian, khả năng “im lặng” giảm một nửa?',
    'Yêu cầu đến theo tiến trình Poisson đều đặn, trung bình 3 yêu cầu mỗi phút (giả định). Trong 1 phút, xác suất không có yêu cầu nào là khoảng 0,0498.',
    'Trong 2 phút liên tiếp, xác suất không có yêu cầu nào là khoảng bao nhiêu?',
    ['0,0025', 'Cả hai phút rời nhau đều phải im lặng: 0,0498 × 0,0498.'],
    [['0,025', 'Muốn im lặng 2 phút thì phút đầu và phút sau đều phải im lặng.', 'Hai việc độc lập cùng phải xảy ra thì ghép xác suất bằng phép nào?'],
      ['0,0498', 'Khoảng chờ dài hơn cho nhiều cơ hội có yêu cầu đến hơn.', 'Chờ cả ngày thì còn khả năng không có yêu cầu nào đáng kể không?']],
    'Chia 2 phút thành hai đoạn 1 phút không chồng nhau.',
    'Xác suất im lặng nhân dồn theo từng phút, nên giảm rất nhanh.',
    [['Khoảng quan sát', 'Xác suất không có yêu cầu'], ['1 phút', '≈ 0,0498']],
    { label: 'Số phút quan sát', min: 1, max: 3, step: 1, value: 2, rows: (t) => [['Số phút', 'Xác suất không có yêu cầu'], [n(t), `≈ ${n(Math.exp(-3 * t), 5)}`]] },
    'Đổi tốc độ đến ở bước E'),

  '5.1': h('Lấy thật nhiều mẫu thì sai lệch có tự hết không?',
    'Người dùng thật: 70% dùng điện thoại (tỷ lệ lỗi 4%), 30% dùng máy tính (lỗi 1%). Bộ kiểm thử lấy một nửa từ điện thoại, một nửa từ máy tính (giả lập), rồi tính tỷ lệ lỗi gộp thẳng.',
    'Giữ cách lấy 50/50 và tăng mẫu lên rất lớn, tỷ lệ lỗi gộp sẽ tiến gần mức nào?',
    ['2,5%', 'Mẫu lớn chỉ làm kết quả ổn định quanh tỷ lệ của chính cách lấy mẫu đó.'],
    [['3,1%', 'Tăng cỡ mẫu không đổi tỷ trọng điện thoại trong mẫu.', 'Trong mẫu một triệu lượt lấy kiểu này, điện thoại chiếm bao nhiêu phần trăm?'],
      ['4%', 'Mẫu vẫn có một nửa là máy tính, lỗi ít hơn.', 'Gộp hai nửa bằng nhau có tỷ lệ 4% và 1% thì được gì?']],
    'Hãy phân biệt tỷ trọng của hai nhóm trong người dùng thật và trong mẫu.',
    'Cách lấy mẫu quyết định đích đến; muốn đúng 3,1% phải đổi trọng số.',
    [['Nhóm', 'Trong người dùng', 'Trong mẫu', 'Tỷ lệ lỗi'], ['Điện thoại', '70%', '50%', '4%'], ['Máy tính', '30%', '50%', '1%']],
    { label: 'Gộp theo đúng tỷ trọng người dùng', rows: [['Cách gộp', 'Tỷ lệ lỗi'], ['Theo tỷ trọng trong mẫu', '2,5%'], ['Theo tỷ trọng người dùng', '3,1%']] },
    'Đổi tỷ trọng mẫu ở bước E'),

  '5.2': h('Một lần đo chậm bất thường: nên báo số trung bình hay số ở giữa?',
    'Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10. Trung bình đang là 4, trung vị là 3.',
    'Nếu lần đo 10 thành 100, chỉ số nào thay đổi?',
    ['Chỉ trung bình', 'Trung vị chỉ nhìn giá trị đứng giữa sau khi sắp xếp.'],
    [['Cả trung bình và trung vị', 'Sắp xếp lại 1, 2, 3, 4, 100: số đứng giữa là số nào?', 'Trung vị là giá trị thứ ba trong năm giá trị đã sắp xếp.'],
      ['Chỉ trung vị', 'Trung bình cộng mọi giá trị, nên giá trị nào đổi nó cũng đổi.', 'Tổng năm số mới là bao nhiêu?']],
    'Trung bình là tổng chia đều. Trung vị là giá trị đứng giữa khi xếp từ nhỏ đến lớn.',
    'Kéo giá trị lớn nhất: một chỉ số chạy theo, chỉ số kia đứng yên.',
    [['Giá trị đã sắp xếp', 'Trung bình', 'Trung vị'], ['1, 2, 3, 4, 10', '4', '3']],
    { label: 'Giá trị lớn nhất', min: 10, max: 100, step: 10, value: 10, rows: (m) => [['Giá trị đã sắp xếp', 'Trung bình', 'Trung vị'], [`1, 2, 3, 4, ${m}`, n((10 + m) / 5), '3']] },
    'Kéo điểm ngoại lai ở bước E'),

  '5.3': h('Đo gấp bốn lần thì trung bình bớt dao động bao nhiêu?',
    'Tổng thể giả lập: độ trễ có trung bình 60 ms, độ lệch chuẩn 12 ms. Mỗi đợt lấy các quan sát độc lập rồi tính trung bình đợt. Đang lấy 16 quan sát mỗi đợt.',
    'Khi lấy 64 quan sát mỗi đợt, độ dao động của trung bình đợt thay đổi thế nào?',
    ['Còn một nửa', 'Sai số chuẩn chia cho căn bậc hai của cỡ mẫu: từ 3 ms còn 1,5 ms.'],
    [['Còn một phần tư', 'Cỡ mẫu gấp 4 nhưng độ dao động giảm theo căn bậc hai.', 'Căn bậc hai của 4 là bao nhiêu?'],
      ['Không đổi, vì độ lệch chuẩn vẫn là 12 ms', '12 ms là dao động của từng quan sát, không phải của trung bình đợt.', 'Trung bình của 64 số có dễ lệch xa 60 như một số riêng lẻ không?']],
    'Hãy phân biệt dao động của một lần đo với dao động của trung bình nhiều lần đo.',
    'Trung bình đợt co lại quanh 60; từng quan sát vẫn dao động như cũ.',
    [['Cỡ mỗi đợt', 'Độ lệch chuẩn của một quan sát', 'Độ dao động của trung bình đợt'], ['16', '12 ms', '3 ms']],
    { label: 'So hai cỡ mẫu', rows: [['Cỡ mỗi đợt', 'Độ lệch chuẩn của một quan sát', 'Độ dao động của trung bình đợt'], ['64', '12 ms', '1,5 ms']] },
    'Đổi cỡ mẫu ở bước E'),

  '5.4': h('Tính “trước − sau” thay cho “sau − trước”: độ bất định có đổi?',
    'Cùng 4 thiết bị giả lập, thời gian (giây) trước cập nhật: 12, 10, 14, 11; sau cập nhật: 10, 9, 12, 11. Hiệu “sau − trước” trung bình là −1,25 giây, sai số chuẩn khoảng 0,479 giây.',
    'Đổi sang hiệu “trước − sau”, kết quả nào đúng?',
    ['Trung bình thành +1,25, sai số chuẩn giữ nguyên', 'Mọi hiệu đổi dấu, khoảng cách giữa chúng không đổi.'],
    [['Cả hai đổi dấu', 'Sai số chuẩn đo độ phân tán nên không bao giờ âm.', 'Độ phân tán có thể là số âm không?'],
      ['Trung bình giữ −1,25, sai số chuẩn đổi', 'Từng hiệu đổi dấu thì trung bình của chúng cũng đổi dấu.', 'Với thiết bị 1, “trước − sau” bằng bao nhiêu?']],
    'Đây là cùng bốn thiết bị, nên lấy hiệu trên từng thiết bị.',
    'Đảo chiều trừ giống lật trục qua số 0: vị trí đổi phía, độ rộng giữ.',
    [['Thiết bị', 'Sau − trước'], ['1', '−2'], ['2', '−1'], ['3', '−2'], ['4', '0']],
    { label: 'Đảo chiều lấy hiệu', rows: [['Thiết bị', 'Trước − sau'], ['1', '2'], ['2', '1'], ['3', '2'], ['4', '0']] },
    'Đổi một số đo ở bước E'),

  '5.5': h('Biết 9 độ lệch rồi, độ lệch thứ 10 còn “tự do” không?',
    'Lấy 10 phép đo độc lập từ tổng thể giả định chuẩn. Bạn tính trung bình từ chính 10 số đó, rồi ghi độ lệch của từng số so với trung bình.',
    'Khi đã biết 9 độ lệch, độ lệch thứ 10 thế nào?',
    ['Bị xác định hoàn toàn', 'Tổng các độ lệch quanh trung bình mẫu luôn bằng 0.'],
    [['Vẫn có thể là bất kỳ số nào', 'Trung bình được tính từ chính mẫu nên các độ lệch bị ràng buộc với nhau.', 'Ba số 2, 4, 6 có trung bình 4. Cộng ba độ lệch lại được mấy?'],
      ['Chắc chắn bằng 0', 'Tổng cả mười độ lệch bằng 0, không phải riêng độ lệch cuối.', 'Nếu chín độ lệch cộng lại bằng 3 thì độ lệch cuối là bao nhiêu?']],
    'Độ lệch bằng số đo trừ trung bình mẫu.',
    'Mất một quyền chọn vì đã dùng mẫu để tính trung bình: còn 9 bậc tự do.',
    [['Ví dụ nhỏ: ba số 2, 4, 6', 'Độ lệch so với 4'], ['Số 2', '−2'], ['Số 4', '0']],
    { label: 'Khóa tổng độ lệch bằng 0', rows: [['Ví dụ nhỏ: ba số 2, 4, 6', 'Độ lệch so với 4'], ['Số 2', '−2'], ['Số 4', '0'], ['Số 6 (bị ép)', '+2']] },
    'Đổi cỡ mẫu ở bước E'),

  '6.1': h('Mô hình đúng 80/100 câu: 100 câu mới sẽ đúng đúng 80?',
    'Bộ kiểm thử giả lập gồm 100 câu độc lập, mô hình trả lời đúng 80. Đội dùng 80% để ước lượng khả năng trả lời đúng.',
    'Với 100 câu mới cùng loại, phát biểu nào hợp lý?',
    ['Số câu đúng có thể khác 80', '80% là ước lượng cho khả năng đúng; mỗi bộ câu mới vẫn cho số khác nhau.'],
    [['Chắc chắn đúng 80 câu', 'Ước lượng không phải lời hứa về mẫu tiếp theo.', 'Tung đồng xu 10 lần được 6 ngửa. Lần sau có chắc lại 6 ngửa không?'],
      ['Khả năng đúng thật chắc chắn là 80%', 'Con số 80% đến từ một mẫu, khả năng thật chưa được biết chính xác.', 'Một bộ 100 câu khác ra 77% thì khả năng thật đã đổi chưa?']],
    'Ước lượng điểm là một con số đoán tốt nhất từ mẫu đang có.',
    'Các bộ mới dao động quanh một mức; bộ lớn dao động ít hơn.',
    [['Bộ câu', 'Số câu đúng'], ['Bộ đang có', '80 trên 100']],
    { label: 'Xem năm bộ mô phỏng (giả sử khả năng đúng 0,8)', rows: [['Bộ mô phỏng', 'Số câu đúng trên 100'], ['1', '77'], ['2', '83'], ['3', '80'], ['4', '75'], ['5', '82']] },
    'So bộ 100 câu và 1.000 câu ở bước E'),

  '6.2': h('Muốn “chắc hơn”, khoảng ước lượng hẹp lại hay rộng ra?',
    'Cân 16 gói cà phê (giả lập): trung bình 250,5 g, độ lệch chuẩn mẫu 4 g; các gói độc lập, khối lượng gần phân phối chuẩn. Bạn lập khoảng tin cậy hai phía cho khối lượng trung bình.',
    'Giữ nguyên mẫu, tăng độ tin cậy từ 95% lên 99% thì khoảng thế nào?',
    ['Rộng ra', 'Muốn phương pháp bắt trúng trung bình thật thường xuyên hơn thì khoảng phải dài hơn.'],
    [['Hẹp lại', 'Khoảng hẹp hơn bắt trúng giá trị thật ít thường xuyên hơn.', 'Đoán tuổi ai đó: “20 đến 21” hay “10 đến 40” dễ đúng hơn?'],
      ['Không đổi, vì mẫu không đổi', 'Mẫu không đổi nhưng yêu cầu về độ chắc chắn đã đổi.', 'Cùng dữ liệu, hệ số nhân ở mức 99% có giống mức 95% không?']],
    'Độ tin cậy nói về phương pháp: lặp nhiều lần thì bao nhiêu phần khoảng chứa giá trị thật.',
    'Tâm khoảng giữ ở 250,5 g; chỉ hai đầu dịch ra.',
    [['Mức tin cậy', 'Khoảng (g)'], ['95%', 'từ 248,37 đến 252,63']],
    { label: 'So ba mức tin cậy', rows: [['Mức tin cậy', 'Khoảng (g)'], ['90%', 'từ 248,75 đến 252,25'], ['95%', 'từ 248,37 đến 252,63'], ['99%', 'từ 247,55 đến 253,45']] },
    'Đổi cỡ mẫu và độ phân tán ở bước E'),

  '6.3': h('80% từ 10 ảnh và 80% từ 100 ảnh: tin như nhau không?',
    'Mô hình đúng 8 trong 10 ảnh độc lập của một miền hiếm (giả lập). Đội đang cân nhắc lấy thêm ảnh để có 100 ảnh.',
    'Nếu với 100 ảnh mô hình cũng đúng 80%, khoảng tin cậy 95% (cùng phương pháp) so với khi có 10 ảnh sẽ thế nào?',
    ['Hẹp hơn nhiều', 'Cùng tỷ lệ nhưng nhiều ảnh hơn nên ước lượng ít dao động.'],
    [['Giống hệt, vì cùng 80%', 'Độ rộng phụ thuộc cả số ảnh, không chỉ tỷ lệ.', 'Chỉ cần một ảnh đổi kết quả thì tỷ lệ trên 10 ảnh và trên 100 ảnh đổi bao nhiêu?'],
      ['Rộng hơn, vì có nhiều ảnh sai hơn', 'Số ảnh sai tăng nhưng tổng số ảnh cũng tăng.', 'Điều cần xem là tỷ lệ dao động, không phải số ảnh sai.']],
    'Khoảng tin cậy cho biết dữ liệu còn để ngỏ tỷ lệ thật trong phạm vi nào.',
    'Cùng tâm gần 0,8 nhưng khoảng của 100 ảnh ngắn hơn rõ.',
    [['Số ảnh', 'Tỷ lệ đúng', 'Khoảng Wilson 95%'], ['10', '80%', 'từ 49% đến 94%']],
    { label: 'Thêm trường hợp 100 ảnh', rows: [['Số ảnh', 'Tỷ lệ đúng', 'Khoảng Wilson 95%'], ['10', '80%', 'từ 49% đến 94%'], ['100', '80%', 'từ 71% đến 87%']] },
    'Đổi số lần thử ở bước E'),

  '6.4': h('Đảo “cũ − mới” thành “mới − cũ”, khoảng ước lượng ra sao?',
    'Độ trễ hai phiên bản (giả lập, hai mẫu độc lập mỗi bên 25). Khoảng tin cậy 95% cho hiệu trung bình “cũ − mới” là khoảng từ 0,12 đến 0,68 giây.',
    'Khoảng cho hiệu “mới − cũ” là khoảng nào?',
    ['Từ −0,68 đến −0,12 giây', 'Đổi dấu cả hai đầu và viết đầu nhỏ trước.'],
    [['Từ 0,12 đến 0,68 giây, giữ nguyên', 'Đảo chiều trừ làm hiệu đổi dấu.', 'Nếu bản cũ chậm hơn thì “mới trừ cũ” là số dương hay âm?'],
      ['Từ −0,12 đến −0,68 giây', 'Đầu dưới của khoảng phải là số nhỏ hơn.', 'Trong −0,12 và −0,68, số nào nhỏ hơn?']],
    'Hiệu dương nghĩa là số đứng trước lớn hơn.',
    'Cả khoảng lật qua số 0, độ rộng giữ nguyên.',
    [['Hiệu', 'Khoảng 95% (giây)'], ['cũ − mới', 'từ 0,12 đến 0,68']],
    { label: 'Lật trục qua số 0', rows: [['Hiệu', 'Khoảng 95% (giây)'], ['mới − cũ', 'từ −0,68 đến −0,12']] },
    'Đổi cỡ mẫu và độ phân tán ở bước E'),

  '6.5': h('Muốn sai số còn một nửa, khảo sát thêm gấp đôi người là đủ?',
    'Ước lượng một tỷ lệ, độ tin cậy 95%, chưa biết tỷ lệ thật (lấy 0,5 để an toàn). Sai số biên 3 điểm phần trăm cần ít nhất 1.068 người.',
    'Muốn sai số biên còn 1,5 điểm phần trăm, cần số người gấp khoảng mấy lần?',
    ['Khoảng 4 lần', 'Sai số giảm theo căn bậc hai của cỡ mẫu nên phải tăng cỡ mẫu gấp 4.'],
    [['Khoảng 2 lần', 'Sai số không giảm tỷ lệ thẳng với số người.', 'Gấp đôi số người thì căn bậc hai của số người tăng bao nhiêu lần?'],
      ['Khoảng 16 lần', '16 lần sẽ làm sai số còn một phần tư.', 'Căn bậc hai của 16 là 4. Đề chỉ cần giảm còn một nửa.']],
    'Sai số biên tỷ lệ với một chia cho căn bậc hai của số người.',
    'Đường cỡ mẫu dốc rất nhanh khi đòi sai số nhỏ.',
    [['Sai số biên (điểm %)', 'Số người tối thiểu'], ['3', '1.068']],
    { label: 'Sai số biên mục tiêu (điểm %)', min: 1.5, max: 6, step: 1.5, value: 3, rows: (e) => [['Sai số biên (điểm %)', 'Số người tối thiểu'], [n(e), n(Math.ceil((1.959964 * 0.5 / (e / 100)) ** 2), 0)]] },
    'Đổi sai số và tỷ lệ dự kiến ở bước E'),

  '7.1': h('Cùng một kết quả, hai nhóm có thể quyết định khác nhau không?',
    'Thử bản web mới. H₀: bản mới không cải thiện; H₁: bản mới cải thiện. p-value đo được khoảng 0,067 (p-value là xác suất thấy kết quả mạnh cỡ này trở lên nếu H₀ đúng). Trước khi xem dữ liệu, nhóm 1 chọn ngưỡng 10%, nhóm 2 chọn 5%.',
    'Hai nhóm kết luận thế nào?',
    ['Nhóm 1 bác bỏ H₀, nhóm 2 chưa đủ bằng chứng', '0,067 nhỏ hơn 0,10 nhưng lớn hơn 0,05.'],
    [['Cả hai bác bỏ H₀ vì kết quả nghiêng về bản mới', 'Quyết định dựa vào so p-value với ngưỡng đã định.', '0,067 có nhỏ hơn 0,05 không?'],
      ['Nhóm 2 chứng minh được H₀ đúng', 'Không bác bỏ chỉ nghĩa là bằng chứng chưa đủ.', 'Không tìm thấy chìa khóa trong một ngăn kéo có chứng minh nhà không có chìa khóa không?']],
    'Ngưỡng là mức rủi ro bác bỏ nhầm mà nhóm chấp nhận, chọn trước khi xem dữ liệu.',
    'p-value không đổi; chỉ vạch so sánh của mỗi nhóm khác nhau.',
    [['Nhóm', 'Ngưỡng chọn trước', 'p-value'], ['1', '0,10', '0,067'], ['2', '0,05', '0,067']],
    { label: 'So p-value với từng ngưỡng', rows: [['Nhóm', 'So sánh', 'Quyết định'], ['1', '0,067 < 0,10', 'bác bỏ H₀'], ['2', '0,067 > 0,05', 'chưa bác bỏ H₀']] },
    'Đổi giá trị quan sát ở bước E'),

  '7.2': h('Sợ gói hàng thiếu cân thì kết quả nào mới đáng lo?',
    'Gói hàng công bố 250 g. Người mua chỉ lo trung bình thật thấp hơn 250 g. Trước khi cân, bạn phải chọn phía nào của trung bình mẫu sẽ làm bằng chứng chống lại công bố.',
    'Phía nào?',
    ['Trung bình mẫu thấp hơn 250 g đáng kể', 'Mối lo là thiếu cân nên chỉ độ lệch xuống dưới mới ủng hộ mối lo.'],
    [['Trung bình mẫu cao hơn 250 g đáng kể', 'Gói nặng hơn không cho thấy người mua bị thiếu.', 'Nếu mọi gói đều dư cân, người mua có lý do khiếu nại thiếu cân không?'],
      ['Lệch phía nào cũng được', 'Câu hỏi chỉ quan tâm một phía; chọn hai phía là trả lời câu hỏi khác.', 'Công ty kiểm tra máy đóng gói “sai cân” mới cần hai phía. Người mua ở đây lo điều gì?']],
    'Giả thuyết đối là điều bạn đang nghi ngờ và muốn tìm bằng chứng.',
    'Phía được chọn trước khi xem số liệu, rồi mới nhìn mẫu rơi vào đâu.',
    [['Giả thuyết', 'Nội dung'], ['H₀', 'trung bình ít nhất 250 g'], ['H₁', 'trung bình dưới 250 g']],
    { label: 'Mở kết quả cân 16 gói', rows: [['Đại lượng', 'Giá trị'], ['Trung bình mẫu', '246 g'], ['Độ lệch chuẩn mẫu', '8 g'], ['Thống kê t', '−2'], ['p-value phía trái', '≈ 0,032']] },
    'Đổi số liệu cân ở bước E'),

  '7.3': h('Hai nhóm người khác nhau: có lấy hiệu từng cặp được không?',
    'Phiên bản A được thử bởi 10 người, trung bình 12 giây. Phiên bản B được thử bởi 10 người KHÁC, trung bình 10 giây; độ lệch chuẩn mỗi nhóm 2 giây (giả lập).',
    'Phân tích nào phù hợp?',
    ['So hai trung bình của hai mẫu độc lập', 'Không người nào xuất hiện ở cả hai nhóm, nên không có cặp tự nhiên.'],
    [['Ghép người thứ 1 của A với người thứ 1 của B rồi lấy hiệu', 'Số thứ tự trong danh sách không nối hai con người khác nhau.', 'Xáo lại danh sách B thì các hiệu đổi. Kết luận có nên phụ thuộc cách xếp danh sách không?'],
      ['Ghép cặp được vì hai nhóm cùng 10 người', 'Cùng cỡ mẫu không tạo ra liên hệ giữa từng người.', 'Muốn ghép cặp, mỗi cặp phải có điểm gì chung?']],
    'Ghép cặp dùng khi hai số đo cùng thuộc một người hoặc một đối tượng.',
    'Chênh 2 giây được so với sai số chuẩn tính từ cả hai nhóm riêng.',
    [['Nhóm', 'Số người', 'Trung bình', 'Độ lệch chuẩn'], ['A', '10', '12 s', '2 s'], ['B', '10 người khác', '10 s', '2 s']],
    { label: 'Xem sai số chuẩn của hiệu', rows: [['Đại lượng', 'Giá trị'], ['Hiệu trung bình', '2 s'], ['Sai số chuẩn', '≈ 0,894 s'], ['Thống kê t', '≈ 2,24']] },
    'Đổi chênh lệch và cỡ nhóm ở bước E'),

  '7.4': h('Kiểm tra cam kết “lỗi không quá 10%”: lấy số nào làm mốc dao động?',
    '30 trong 200 yêu cầu độc lập bị lỗi (giả lập), tức 15%. Cam kết H₀: tỷ lệ lỗi không quá 10%; H₁: trên 10%. Bạn dùng kiểm định z.',
    'Khi tính sai số chuẩn của kiểm định, dùng tỷ lệ nào?',
    ['0,10', 'p-value được tính trong tình huống giả sử cam kết đúng ở mức biên.'],
    [['0,15', '0,15 phù hợp khi ước lượng khoảng; kiểm định thì đang giả sử H₀ đúng.', 'Câu hỏi là: nếu tỷ lệ thật là 10% thì thấy 15% có lạ không. Dao động được tính trong thế giới nào?'],
      ['0,50', '0,5 chỉ dùng khi lập cỡ mẫu mà chưa biết tỷ lệ.', 'Đề đã nêu rõ một mức tỷ lệ để so sánh.']],
    'Kiểm định đặt câu hỏi: nếu H₀ đúng, dữ liệu này hiếm đến đâu.',
    'Mốc giả thuyết đứng yên; tỷ lệ quan sát chỉ nằm ở tử số.',
    [['Đại lượng', 'Giá trị'], ['Tỷ lệ cam kết', '10%'], ['Tỷ lệ quan sát', '15%'], ['Số yêu cầu', '200']],
    { label: 'Tính z theo mốc cam kết', rows: [['Đại lượng', 'Giá trị'], ['Sai số chuẩn theo 0,10', '≈ 0,0212'], ['z = (0,15 − 0,10) / sai số chuẩn', '≈ 2,36']] },
    'Đổi số lỗi quan sát ở bước E'),

  '7.5': h('“Bản B tăng 3%”: tăng 3% của cái gì?',
    'Thử nghiệm ngẫu nhiên (giả lập): bản A có 100/1000 người chuyển đổi, bản B có 130/1000.',
    'Câu mô tả nào chính xác?',
    ['Thêm 3 điểm phần trăm; tăng tương đối 30%', '13% trừ 10% là 3 điểm; 3 so với mức cũ 10 là 30%.'],
    [['Thêm 3 điểm phần trăm; tăng tương đối 3%', '3% của mức cũ 10% chỉ là 0,3 điểm phần trăm.', 'Một nghìn người: A được 100, B được 130. 30 người so với 100 là bao nhiêu phần?'],
      ['Thêm 30 điểm phần trăm; tăng tương đối 30%', '30 điểm phần trăm nghĩa là từ 10% lên 40%.', 'Tỷ lệ của B là bao nhiêu phần trăm?']],
    'Điểm phần trăm là hiệu của hai tỷ lệ. Tăng tương đối là hiệu đó chia cho mức cũ.',
    'Cùng một thay đổi có hai cách nói, nên báo cáo phải ghi rõ đơn vị. Có chênh lệch chưa đủ để kết luận hiệu quả.',
    [['Bản', 'Số người', 'Chuyển đổi'], ['A', '1.000', '100'], ['B', '1.000', '130']],
    { label: 'So hai cách nói', rows: [['Cách nói', 'Giá trị'], ['Hiệu (điểm phần trăm)', '3'], ['Tăng tương đối', '30%']] },
    'Đổi số chuyển đổi ở bước E'),

  '8.1': h('Tải tăng đi cùng độ trễ tăng: đã đủ để đổ lỗi cho tải?',
    'Đo giả lập theo số nhóm tải và độ trễ (giây): (1; 2), (2; 3), (3; 5), (4; 6). Hệ số tương quan khoảng 0,99.',
    'Từ bốn điểm này, kết luận nào chắc chắn được?',
    ['Trong dữ liệu này, tải cao thường đi cùng trễ cao', 'Quan sát cho thấy xu hướng, chưa loại được nguyên nhân khác.'],
    [['Tăng một nhóm tải chắc chắn gây thêm một lượng trễ cố định', 'Đây là dữ liệu quan sát, chưa phải thí nghiệm kiểm soát.', 'Nếu các lần tải cao đều đo vào giờ mạng nghẽn thì nguyên nhân còn chắc là tải không?'],
      ['99% độ trễ là do tải gây ra', 'Hệ số tương quan không phải phần trăm nguyên nhân.', 'r đo các điểm bám đường thẳng, không đo ai gây ra ai.']],
    'Hai đại lượng cùng tăng chưa nói cái nào làm cái nào tăng.',
    'Chỉ một điểm lạ đã đổi mạnh độ tương quan.',
    [['Nhóm tải', 'Độ trễ (s)'], ['1', '2'], ['2', '3'], ['3', '5'], ['4', '6']],
    { label: 'Thêm một lần đo lạ (5; 2)', rows: [['Nhóm tải', 'Độ trễ (s)'], ['1', '2'], ['2', '3'], ['3', '5'], ['4', '6'], ['5', '2'], ['r mới', '≈ 0,26']] },
    'Kéo điểm đo trên biểu đồ ở bước E'),

  '8.2': h('Đường đi qua đúng nhiều điểm hơn có phải đường khớp hơn?',
    'Ba điểm (x; y giây): (1; 2), (2; 4), (3; 5). Đường 1 dự đoán y = 2x. Đường 2 dự đoán y = 1 + 1,5x.',
    'Đường nào có tổng bình phương sai số dọc nhỏ hơn?',
    ['Đường 2', 'Đường 2 lệch nhỏ ở hai điểm (0,25 + 0 + 0,25 = 0,5), còn đường 1 lệch 1 ở một điểm (tổng 1).'],
    [['Đường 1', 'Số điểm đi qua không phải tiêu chí; một lệch lớn bị phạt nặng khi bình phương.', 'Đường 1 dự đoán bao nhiêu tại x = 3, và lệch bao nhiêu so với 5?'],
      ['Hai đường như nhau', 'Hãy cộng bình phương các khoảng lệch dọc của từng đường.', 'Tính dự đoán của mỗi đường tại x = 1, 2, 3 rồi so với y.']],
    'Sai số dọc là y đo được trừ y dự đoán tại cùng x.',
    'Bình phương làm một lệch lớn nặng hơn nhiều lệch nhỏ.',
    [['x', 'y đo được', 'Đường 1: 2x', 'Đường 2: 1 + 1,5x'], ['1', '2', '2', '2,5'], ['2', '4', '4', '4'], ['3', '5', '6', '5,5']],
    { label: 'Hiện bình phương sai số', rows: [['x', 'Đường 1', 'Đường 2'], ['1', '0', '0,25'], ['2', '0', '0'], ['3', '1', '0,25'], ['Tổng', '1', '0,5']] },
    'Tìm đường bình phương tối thiểu ở bước E'),

  '8.3': h('Phần dư cộng lại bằng 0: mô hình đã ổn chưa?',
    'Đường bình phương tối thiểu có hệ số chặn cho ba điểm (1; 2), (2; 4), (3; 5) là ŷ = 2/3 + 1,5x. Ba phần dư cộng lại đúng bằng 0.',
    'Chỉ riêng tổng bằng 0 đã đủ để kết luận mô hình phù hợp chưa?',
    ['Chưa đủ, vì tổng này luôn bằng 0', 'Đường loại này luôn có tổng phần dư bằng 0, kể cả khi dạng đường sai.'],
    [['Đủ, vì sai số đã triệt tiêu', 'Phần dư dương và âm bù nhau không nói gì về hình dạng của chúng.', 'Phần dư +10 và −10 có tổng 0. Mô hình đó dự đoán có tốt không?'],
      ['Đủ, vì đường đã là khớp nhất', '“Khớp nhất trong các đường thẳng” chưa chắc là đủ khớp.', 'Nếu dữ liệu cong, đường thẳng tốt nhất vẫn bỏ sót điều gì?']],
    'Phần dư là y đo được trừ y dự đoán.',
    'Nhìn phần dư theo x: có cong hay loe rộng dần không.',
    [['x', 'Phần dư'], ['1', '−1/6'], ['2', '+1/3'], ['3', '−1/6']],
    { label: 'Đối chiếu với một ví dụ phần dư loe rộng (số khác)', rows: [['x', 'Phần dư, ví dụ đối chiếu'], ['1', '+0,1'], ['2', '−0,1'], ['3', '+1'], ['4', '−1'], ['Tổng', '0']] },
    'Xem đồ thị phần dư ở bước E'),

  '8.4': h('Lượt truy cập đang tăng đều hay tăng “lãi kép”?',
    'Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 lần lượt là 100; 120; 144; 172,8.',
    'Quy luật nào đúng với bốn ngày này?',
    ['Mỗi ngày tăng cùng một tỷ lệ', 'Ngày sau bằng ngày trước nhân 1,2.'],
    [['Mỗi ngày tăng cùng một số lượt', 'Hãy trừ từng cặp ngày liền nhau.', 'Ngày 1 tăng 20 lượt. Ngày 3 tăng bao nhiêu?'],
      ['Tăng ngẫu nhiên, không có quy luật', 'Hãy thử chia ngày sau cho ngày trước.', '120/100, 144/120 và 172,8/144 bằng bao nhiêu?']],
    'So hai kiểu: lấy hiệu (cộng thêm bao nhiêu) và lấy thương (gấp mấy lần).',
    'Cùng tỷ lệ thì logarit của số lượt tăng đều, vẽ ra gần đường thẳng. Log chỉ dùng cho số dương.',
    [['Ngày', 'Lượt'], ['0', '100'], ['1', '120'], ['2', '144'], ['3', '172,8']],
    { label: 'Đổi sang thang ln', rows: [['Ngày', 'ln(lượt)', 'Tăng so với ngày trước'], ['0', '4,605', '—'], ['1', '4,787', '0,182'], ['2', '4,970', '0,182'], ['3', '5,152', '0,182']] },
    'Đổi hệ số tăng ở bước E'),

  '8.5': h('Độ dốc đo được là 0,6: có chắc x thật sự liên quan tới y?',
    'Dữ liệu giả lập x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5. Độ dốc ước lượng 0,6 và khoảng tin cậy 95% cho độ dốc là khoảng từ −0,30 đến 1,50.',
    'Ở mức ý nghĩa 5% (kiểm định hai phía tương ứng), kết luận nào đúng?',
    ['Chưa bác bỏ được độ dốc bằng 0', 'Khoảng còn chứa 0 nên dữ liệu chưa loại được giá trị đó.'],
    [['Chắc chắn có liên hệ vì 0,6 lớn hơn 0', 'Ước lượng từ 5 điểm còn dao động mạnh.', 'Khoảng từ −0,30 đến 1,50 có gồm số 0 không?'],
      ['Đã chứng minh độ dốc bằng 0', 'Khoảng cũng chứa 0,6 và 1,2; chứa 0 không chứng minh bằng 0.', 'Trong khoảng còn những giá trị nào khác?']],
    'Khoảng tin cậy liệt kê các giá trị độ dốc còn phù hợp với dữ liệu.',
    'Số 0 nằm trong khoảng; mẫu lớn hơn mới có thể thu hẹp nó.',
    [['Đại lượng', 'Giá trị'], ['Độ dốc ước lượng', '0,6'], ['Khoảng 95%', 'từ −0,30 đến 1,50']],
    { label: 'Đánh dấu số 0 trên trục hệ số', rows: [['Vị trí trên trục', 'Giá trị'], ['Đầu dưới', '−0,30'], ['Số 0 (nằm trong khoảng)', '0'], ['Ước lượng', '0,6'], ['Đầu trên', '1,50']] },
    'Đổi một điểm dữ liệu ở bước E'),

  '8.6': h('Đoán cho một trường hợp mới khó hơn đoán mức trung bình?',
    'Đường khớp ŷ = 2,2 + 0,6x từ 5 điểm (giả lập), phần dư có phương sai dương. Tại x = 3, bạn cần hai khoảng 95%: cho giá trị TRUNG BÌNH của mọi trường hợp x = 3, và cho MỘT trường hợp mới có x = 3.',
    'Khoảng nào rộng hơn?',
    ['Khoảng cho một trường hợp mới', 'Ngoài sai số của đường, một trường hợp riêng còn dao động quanh trung bình.'],
    [['Khoảng cho giá trị trung bình', 'Trung bình bù trừ dao động riêng nên ổn định hơn.', 'Đoán chiều cao một bạn hay chiều cao trung bình cả lớp dễ lệch hơn?'],
      ['Hai khoảng bằng nhau', 'Cùng tâm ŷ = 4 nhưng nguồn bất định khác nhau.', 'Một trường hợp mới có thêm nguồn dao động nào mà trung bình không có?']],
    'Phân biệt: đoán mức trung bình của một nhóm, và đoán đúng một cá thể.',
    'Hai dải cùng tâm; dải dự đoán rộng hơn rõ.',
    [['Tại x = 3', 'Giá trị'], ['Dự đoán ŷ', '4']],
    { label: 'Bật hai dải', rows: [['Loại khoảng 95%', 'Từ', 'Đến'], ['Trung bình tại x = 3', '2,73', '5,27'], ['Một trường hợp mới', '0,88', '7,12']] },
    'Đổi vị trí x₀ ở bước E')
};

const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const table = ([head, ...rows]) => `<div style="overflow-x:auto"><table class="worked-table"><thead><tr>${head.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

export const UNKNOWN = 'unknown';

/** Lợi ích sau bài, hiện cùng tình huống. */
export const GAINS = {
  "1.1":"đọc được cây và phát hiện cách chia nhóm làm mất thông tin",
  "1.2":"kiểm được một báo cáo có đếm trùng người hay không",
  "1.3":"biết khi nào đổi thứ tự tạo ra phương án mới",
  "1.4":"biết khi nào không được chia đều xác suất",
  "1.5":"báo đúng tỷ lệ gặp ít nhất một sự cố",
  "1.6":"biết phải đọc tỷ lệ trên nhóm nào",
  "1.7":"biết thông tin mới có đổi dự đoán hay không",
  "1.8":"gộp đúng tỷ lệ của nhiều nguồn không đều nhau",
  "2.1":"đánh giá một cảnh báo đáng tin đến đâu",
  "2.2":"đặt giới hạn thử lại dựa trên phân phối",
  "2.3":"đọc đúng xác suất của thời gian chờ",
  "2.4":"lấy đúng con số từ bảng hai chiều",
  "2.5":"tính rủi ro trong đúng nhóm người dùng",
  "3.1":"dự trù chi phí mà không hiểu nhầm số trung bình",
  "3.2":"chọn hệ thống ổn định chứ không chỉ nhanh trung bình",
  "3.3":"biết đổi giá nào làm chi phí thất thường hơn",
  "3.4":"đọc hệ số tương quan mà không bị đơn vị đánh lừa",
  "4.1":"phân biệt một trường hợp cụ thể với một số lần lỗi",
  "4.2":"biết khi nào lần rút trước làm đổi lần sau",
  "4.3":"đọc hai đuôi của phân phối chuẩn",
  "4.4":"ước lượng khả năng hệ thống không nhận yêu cầu",
  "5.1":"phát hiện mẫu lệch mà tăng cỡ mẫu không chữa được",
  "5.2":"chọn số đại diện khi có giá trị bất thường",
  "5.3":"biết đo thêm bao nhiêu thì trung bình ổn định hơn",
  "5.4":"đọc đúng dấu và độ bất định của một hiệu",
  "5.5":"hiểu vì sao mất một bậc tự do",
  "6.1":"không coi một ước lượng là lời hứa cho lần sau",
  "6.2":"cân giữa độ chắc chắn và độ hẹp của khoảng",
  "6.3":"đánh giá tỷ lệ đến từ mẫu nhỏ",
  "6.4":"đọc đúng chiều của khoảng chênh lệch",
  "6.5":"ước tính cỡ khảo sát trước khi tốn công",
  "7.1":"đọc p-value theo ngưỡng đã chọn trước",
  "7.2":"chọn đúng phía cần kiểm định",
  "7.3":"chọn phân tích ghép cặp hay độc lập",
  "7.4":"lấy đúng mốc khi kiểm một cam kết",
  "7.5":"viết đúng mức tăng của thử nghiệm A/B",
  "8.1":"không kết luận nhân quả từ một đám điểm",
  "8.2":"so hai đường dự đoán bằng cùng một tiêu chí",
  "8.3":"phát hiện mô hình sai dạng dù tổng sai số bằng 0",
  "8.4":"nhận ra tăng trưởng theo tỷ lệ",
  "8.5":"biết dữ liệu đã đủ kết luận có liên hệ chưa",
  "8.6":"đưa ra đúng khoảng khi dự đoán cho một trường hợp"
};

/** Phương án theo thứ tự hiển thị; id đi theo nội dung nên gợi ý không phụ thuộc vị trí nút. */
export function hookOptions(code) {
  const { right, wrong } = HOOKS[code];
  const all = [{ id: `h${code}-r`, label: right[0], ok: true, why: right[1] },
    ...wrong.map(([label, hint, simpler, tag], i) => ({ id: `h${code}-${tag || `w${i + 1}`}`, label, ok: false, hint, simpler }))];
  const turn = [...code].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % all.length;
  return [...all.slice(turn), ...all.slice(0, turn)];
}

/* Nhánh hỗ trợ riêng của 1.3: phân công trưởng nhóm và thư ký từ n người, phản hồi theo từng kiểu nhầm. */
export function supportOptions(people) {
  return [
    { id: 'square', value: people * people, hint: 'Có thể bạn đã cho một người giữ hai vai.', simpler: `Giả sử An đã làm trưởng nhóm. An có được làm thư ký nữa không? Trong ${people} người, người đã nhận vai phải gạch ra trước khi chọn thư ký.` },
    { id: 'pairs', value: (people * (people - 1)) / 2, hint: 'Có thể bạn mới chọn cặp người mà chưa phân công.', simpler: 'So “An trưởng nhóm, Bình thư ký” với “Bình trưởng nhóm, An thư ký”. Ai chịu trách nhiệm ở hai phương án?' },
    { id: 'ordered', value: people * (people - 1), ok: true, why: `${people} người có thể làm trưởng nhóm, sau đó còn ${people - 1} người đủ điều kiện làm thư ký. Vì sao vị trí thứ hai không còn ${people} lựa chọn?` }
  ];
}

function mountSupport(host) {
  let people = 5;
  let pick = '';
  let simpler = false;
  host.innerHTML = '<details class="worked-box mt-3"><summary><strong>Thử đổi vai trên đội nhỏ (không bắt buộc)</strong></summary><div data-body></div></details>';
  const body = host.querySelector('[data-body]');
  const draw = () => {
    const options = [...supportOptions(people)].sort((a, b) => ((a.value * 7) % 11) - ((b.value * 7) % 11));
    const chosen = options.find((o) => o.id === pick);
    body.innerHTML = `
      <p>Có ${people} thành viên đủ điều kiện. Cần một trưởng nhóm và một thư ký, hai người phải khác nhau. Có bao nhiêu cách phân công?</p>
      <div class="choices">${options.map((o) => `<button type="button" class="choice${pick === o.id ? (o.ok ? ' is-right' : ' is-wrong') : ''}" data-sup="${o.id}" aria-pressed="${pick === o.id}">${o.value} cách</button>`).join('')}
        <button type="button" class="choice" data-sup="${UNKNOWN}" aria-pressed="${pick === UNKNOWN}">Tôi chưa biết</button></div>
      <div class="exercise-fb" aria-live="polite">${!pick ? '' : pick === UNKNOWN ? '<p>Hãy chọn người làm trưởng nhóm trước, rồi đếm những người còn có thể làm thư ký.</p>'
    : `<p>${esc(simpler && !chosen.ok ? chosen.simpler : chosen.ok ? chosen.why : chosen.hint)}</p>${chosen.ok || simpler ? '' : '<button type="button" class="btn btn-soft btn-sm" data-simple>Giải thích đơn giản hơn</button>'}`}</div>
      <button type="button" class="btn btn-soft btn-sm mt-2" data-size>Đổi sang đội ${people === 5 ? 6 : 5} người</button>`;
  };
  body.addEventListener('click', (e) => {
    const option = e.target.closest('[data-sup]');
    if (option) { pick = option.dataset.sup; simpler = false; } else if (e.target.closest('[data-simple]')) simpler = true;
    else if (e.target.closest('[data-size]')) { people = people === 5 ? 6 : 5; pick = ''; simpler = false; } else return;
    draw();
  });
  draw();
}

/** Dựng bước L. `onPredict` chỉ ghi nhận dự đoán, không tính điểm. */
export function mountHook(host, lesson, { user, storage = globalThis.localStorage, onPredict = () => {} } = {}) {
  const hook = HOOKS[lesson.code];
  if (!hook) return false;
  const key = `statlens_hook:${user?.id || 'guest'}:${lesson.id}`;
  const options = hookOptions(lesson.code);
  let state = {};
  try { state = JSON.parse(storage?.getItem(key) || '{}') || {}; } catch { state = {}; }
  const save = () => { try { storage?.setItem(key, JSON.stringify(state)); } catch { /* bộ nhớ đầy: vẫn học tiếp được */ } };
  const range = typeof hook.b.rows === 'function' ? hook.b : null;
  let shown = false;
  let value = range?.value;

  host.innerHTML = `
    <section class="hook" aria-labelledby="hook-title">
      <h3 id="hook-title">${esc(hook.title)}</h3>
      <div class="s-cols">
        <p>${esc(hook.s)}</p>
        <figure class="s-fig">${table(hook.a)}</figure>
      </div>
      <p id="hook-ask" class="mt-2"><strong>${esc(hook.ask)}</strong></p>
      <p class="sv-hint">Đoán trước khi học công thức, không tính điểm. Học xong bạn ${GAINS[lesson.code]}.</p>
      <div class="choices" role="group" aria-labelledby="hook-ask">
        ${options.map((o) => `<button type="button" class="choice" data-hook="${o.id}">${esc(o.label)}</button>`).join('')}
        <button type="button" class="choice" data-hook="${UNKNOWN}">${lesson.code === '1.1' ? 'Tôi chưa biết, cho tôi xem một ví dụ' : 'Tôi chưa biết'}</button>
      </div>
      <div class="exercise-fb" data-fb aria-live="polite"></div>
      <div data-move></div>
    </section>
    <div data-support></div>`;
  const find = (s) => host.querySelector(s);

  /* Thao tác nằm sau dự đoán; kết quả hiện ngay dưới nút, bảng ban đầu giữ nguyên để so. */
  const result = () => (range ? table(range.rows(value)) : shown ? table(hook.b.rows) : '');
  const drawMove = () => {
    if (!state.pick) return;
    if (lesson.code === '1.1') { mountOrderTree(find('[data-move]'), state, save); return; }
    find('[data-move]').innerHTML = (range
      ? `<label class="lab-row"><span>${esc(range.label)}: <output>${n(value)}</output></span><input type="range" data-range min="${range.min}" max="${range.max}" step="${range.step}" value="${value}"></label>`
      : `<button type="button" class="btn btn-secondary btn-sm" data-toggle aria-expanded="${shown}">${esc(shown ? 'Ẩn kết quả' : hook.b.label)}</button>`) + `<div data-result aria-live="polite">${result()}</div>`;
  };
  const drawFeedback = () => {
    const chosen = options.find((o) => o.id === state.pick);
    host.querySelectorAll('[data-hook]').forEach((b) => {
      const on = b.dataset.hook === state.pick;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-right', on && Boolean(chosen?.ok));
      b.classList.toggle('is-wrong', on && Boolean(chosen) && !chosen.ok);
    });
    if (!state.pick) return;
    const body = !chosen ? `<p><strong>Chưa biết cũng không sao.</strong> ${esc(hook.start)}</p>`
      : chosen.ok ? `<p><strong class="ok">Dự đoán của bạn khớp.</strong> ${esc(chosen.why)}</p>`
        : `<p><strong>Thử nhìn lại một điểm.</strong> ${esc(state.more ? chosen.simpler : chosen.hint)}</p>${state.more ? '' : '<button type="button" class="btn btn-soft btn-sm" data-more>Giải thích đơn giản hơn</button>'}`;
    find('[data-fb]').innerHTML = `${body}<p><strong>Quan sát:</strong> ${esc(hook.look)}</p>`;
  };

  host.addEventListener('click', (e) => {
    const option = e.target.closest('[data-hook]');
    if (option) {
      const pick = option.dataset.hook;
      const chosen = options.find((o) => o.id === pick);
      state = { open: state.open, pick, assisted: Boolean(state.assisted || state.more || state.pick === UNKNOWN), more: false };
      save();
      onPredict(chosen ? { predicted: pick, correct: chosen.ok, assisted: state.assisted } : { predicted: UNKNOWN });
      drawFeedback(); drawMove();
    } else if (e.target.closest('[data-more]')) {
      state = { ...state, more: true };
      save(); drawFeedback();
    } else if (e.target.closest('[data-toggle]')) {
      shown = !shown;
      drawMove();
      find('[data-toggle]').focus({ preventScroll: true });
    }
  });
  host.addEventListener('input', (e) => {
    if (!e.target.matches('[data-range]')) return;
    value = Number(e.target.value);
    e.target.closest('label').querySelector('output').textContent = n(value);
    find('[data-result]').innerHTML = result();
  });
  if (state.pick && state.pick !== UNKNOWN && !options.some((o) => o.id === state.pick)) state = {};
  drawFeedback(); drawMove();
  if (lesson.code === '1.3') mountSupport(find('[data-support]'));
  return true;
}
