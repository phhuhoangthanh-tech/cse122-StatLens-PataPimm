/**
 * Bước L (04G): mỗi bài mở bằng một quyết định, một dự đoán không tính điểm rồi mới cho thao tác.
 * Dữ kiện lấy đúng từ tình huống bước E của bài. Phương án đúng viết đầu; vị trí hiển thị xoay theo mã bài.
 */

/* right: [lời, vì sao]; wrong: [lời, gợi ý lần đầu, giải thích đơn giản hơn]; a: hàng hiện trước dự đoán
   (hàng đầu là tiêu đề cột); b: {label, rows} đổi qua lại, hoặc b: {label, min, max, step, value, rows(v)}. */
import { mountOrderTree } from './lesson11.js';
import { venn } from '../visual-lens/svg.js';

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

  '1.2': h('Hai danh sách có 55 cái tên: đặt 55 suất ăn có vừa đủ không?',
    'Em phụ trách đặt suất ăn cho buổi gặp mặt hai câu lạc bộ (dữ liệu giả lập). Lớp có 60 người. Danh sách AI có 30 tên, danh sách Web có 25 tên, trong đó 12 người có tên ở cả hai. Tất cả thành viên đều dự, mỗi người nhận một suất.',
    'Cần đặt vừa đủ bao nhiêu suất?',
    ['43 suất', '12 người ở giữa có tên ở cả hai danh sách nhưng mỗi người chỉ ăn một suất, nên 12 cái tên bị lặp phải bỏ đi một lần.'],
    [['55 suất', '55 là số cái tên, chưa phải số người. Nhìn vùng giữa hai vòng: ai đang được đặt hai suất?', 'Giả sử An có tên ở cả hai danh sách. Cộng 30 với 25 thì An được tính mấy lần?'],
      ['31 suất', 'Với 31 suất, 12 người ở vùng giữa không có suất nào. Họ cũng đến dự.', 'Bỏ tên bị lặp khác với bỏ cả người đó. Mỗi người ở vùng giữa vẫn cần mấy suất?']],
    'Đếm người, không đếm tên. Thử hỏi: một người có tên ở cả hai danh sách cần mấy suất?',
    'Cộng ba nhóm không trùng nhau thì mỗi người được tính đúng một lần.',
    [['Danh sách', 'Số tên'], ['CLB AI', '30'], ['CLB Web', '25'], ['Có tên ở cả hai', '12']],
    { label: 'Tách thành các nhóm không trùng nhau', rows: [['Nhóm người', 'Số bạn'], ['Chỉ CLB AI', '18'], ['Cả hai', '12'], ['Chỉ CLB Web', '13'], ['Không câu lạc bộ nào', '17']] },
    'Bấm vào vùng chung ở bước E'),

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

  '1.4': h('Vòng quay ghi ba chữ, mỗi chữ có được một phần ba?',
    'Vòng quay có 10 ô đều nhau (giả lập): 5 ô ghi A, 5 ô còn lại ghi B hoặc C. Mỗi lượt quay độc lập. Một báo cáo viết: “vòng quay có 3 chữ nên P(A) = 1/3”.',
    'Xác suất một lượt quay ra A là bao nhiêu?',
    ['0,5', 'Cơ hội đi theo số ô: A chiếm 5 trong 10 ô đều nhau.'],
    [['1/3', 'Ba chữ chưa chắc có cơ hội bằng nhau. Hãy nhìn số ô của mỗi chữ.', 'Trong 10 ô, chữ A được ghi trên mấy ô?'], ['Không biết được nếu chưa quay thử nhiều lượt', 'Mô hình đã cho đủ: số ô và việc các ô đều nhau. Quay thử chỉ để đối chiếu.', 'Đề đã nói có bao nhiêu ô, bao nhiêu ô ghi A?']],
    'Khi các ô đều nhau, xác suất của một chữ bằng số ô mang chữ đó chia cho tổng số ô.',
    'P(A) là 5 trên 10 ô. Số lần ra A trong một đợt quay ngắn có thể lệch quanh mức này.',
    [['Chữ trên ô', 'Số ô'], ['A', '5'], ['B hoặc C', '5']],
    { label: 'So với một đợt 10 lượt', rows: [['Chữ', 'Theo mô hình', 'Một đợt ghi được'], ['A', '5', '6'], ['B hoặc C', '5', '4']] },
    'Đổi số ô ghi A ở bước E'),

  '1.5': h('Cộng số yêu cầu chậm với số yêu cầu sai có ra số yêu cầu bị lỗi?',
    '100 yêu cầu (giả lập): 30 bị chậm, 20 sai dữ liệu, 8 bị cả hai.',
    'Có bao nhiêu yêu cầu gặp ít nhất một trong hai lỗi?',
    ['42', 'Yêu cầu bị cả hai nằm trong cả 30 lẫn 20, nên chỉ được đếm một lần.'],
    [['50', 'Nhóm bị cả hai lỗi đang được đếm hai lần.', 'Một yêu cầu vừa chậm vừa sai có nằm trong cả hai con số 30 và 20 không?'], ['58', 'Phần chung đang được cộng thêm, trong khi nó đã nằm sẵn trong hai con số.', 'Cộng 30 và 20 đã đếm nhóm chung mấy lần rồi?']],
    'Đề hỏi số yêu cầu có lỗi, mỗi yêu cầu chỉ tính một lần dù gặp mấy lỗi.',
    'Ba nhóm rời nhau cộng lại thành số có lỗi. Phần còn lại trong 100 là không lỗi.',
    [['Trong 100 yêu cầu', 'Số yêu cầu'], ['Bị chậm', '30'], ['Sai dữ liệu', '20'], ['Bị cả hai', '8']],
    { label: 'Tách nhóm bị cả hai', rows: [['Nhóm yêu cầu', 'Số yêu cầu'], ['Chỉ chậm', '22'], ['Cả hai', '8'], ['Chỉ sai', '12'], ['Không lỗi', '58']] },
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

  '1.7': h('Có người vừa dùng điện thoại vừa mua thì hai việc đó có phụ thuộc nhau?',
    '100 người (giả lập): 50 dùng điện thoại, 40 đã mua, 20 vừa dùng điện thoại vừa mua. Chọn đều một người.',
    'Hai biến cố “dùng điện thoại” và “đã mua” quan hệ thế nào?',
    ['Có phần chung mà vẫn độc lập', 'Trong người dùng điện thoại, 20/50 đã mua, đúng bằng tỷ lệ chung 40/100.'],
    [['Xung khắc, nên độc lập', 'Xung khắc nghĩa là không ai thuộc cả hai nhóm. Ở đây có bao nhiêu người như vậy?', '20 người vừa dùng điện thoại vừa mua có cho phép gọi là xung khắc không?'], ['Phụ thuộc, vì có 20 người chung', 'Có phần chung chưa nói gì về phụ thuộc. So tỷ lệ mua trong nhóm điện thoại với tỷ lệ mua chung.', 'Trong 50 người dùng điện thoại, mấy phần trăm đã mua? Trong cả 100 người thì sao?']],
    'Độc lập nghĩa là biết một việc đã xảy ra không làm đổi tỷ lệ của việc kia.',
    'Tỷ lệ mua trong nhóm điện thoại bằng tỷ lệ mua chung, dù hai nhóm có người chung.',
    [['Trong 100 người', 'Số người'], ['Dùng điện thoại', '50'], ['Đã mua', '40'], ['Cả hai', '20']],
    { label: 'So hai tỷ lệ mua', rows: [['Nhóm', 'Đã mua', 'Tỷ lệ'], ['Dùng điện thoại', '20/50', '40%'], ['Tất cả', '40/100', '40%']] },
    'Đổi số người ở phần chung tại bước E'),

  '1.8': h('Hai xưởng lỗi 2% và 5% thì cả lô lỗi bao nhiêu?',
    'Xưởng thứ nhất làm 60% sản phẩm, lỗi 2%; xưởng thứ hai làm 40%, lỗi 5% (giả lập). Mỗi sản phẩm thuộc đúng một xưởng.',
    'Chọn đều một sản phẩm bất kỳ, xác suất nó bị lỗi là bao nhiêu?',
    ['3,2%', 'Mỗi xưởng góp phần lỗi theo đúng tỷ trọng sản lượng của mình.'],
    [['3,5%', 'Trung bình cộng coi hai xưởng làm số sản phẩm bằng nhau.', 'Xưởng nào làm nhiều sản phẩm hơn? Tỷ lệ chung sẽ gần xưởng nào hơn?'], ['7%', 'Cộng thẳng hai tỷ lệ là cộng hai tỷ lệ tính trên hai tổng khác nhau.', 'Tỷ lệ chung có thể cao hơn cả xưởng lỗi nhiều nhất không?']],
    'Quy về 1.000 sản phẩm rồi đếm số lỗi của từng xưởng.',
    'Cộng số sản phẩm lỗi của hai xưởng rồi chia cho tổng sản phẩm.',
    [['Xưởng', 'Sản lượng', 'Tỷ lệ lỗi'], ['Thứ nhất', '60%', '2%'], ['Thứ hai', '40%', '5%']],
    { label: 'Đổi sang 1.000 sản phẩm', rows: [['Xưởng', 'Sản phẩm', 'Số lỗi'], ['Thứ nhất', '600', '12'], ['Thứ hai', '400', '20'], ['Cả lô', '1.000', '32']] },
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

  '2.2': h('Số lần gửi thành công: ba giá trị có chia đều cơ hội?',
    'Gửi một yêu cầu hai lần độc lập, mỗi lần thành công với xác suất 50% (giả lập). X là số lần thành công: 0, 1 hoặc 2.',
    'Cách chia xác suất nào đúng cho X?',
    ['X = 1 được 50%, X = 0 và X = 2 mỗi giá trị 25%', 'Có hai thứ tự cho đúng một lần thành công, còn hai đầu chỉ có một.'],
    [['Mỗi giá trị được 1/3', 'Ba giá trị của X không phải ba kết quả đều nhau. Hãy liệt kê kết quả của hai lần gửi.', 'Lần 1 và lần 2 có thể cho những cặp kết quả nào?'], ['Mỗi giá trị được 50%, vì mỗi lần gửi là 50%', 'Ba xác suất của X phải cộng lại bằng 100%.', 'Cộng 50%, 50% và 50% được bao nhiêu? Có thể vượt 100% không?']],
    'Liệt kê các chuỗi kết quả của hai lần gửi rồi gom theo số lần thành công.',
    'Bốn chuỗi đều nhau. Gom theo số lần thành công thì được ba giá trị không đều nhau.',
    [['Lần gửi', 'Xác suất thành công'], ['Lần 1', '50%'], ['Lần 2', '50%']],
    { label: 'Liệt kê bốn chuỗi kết quả', rows: [['Chuỗi', 'X', 'Xác suất'], ['Lỗi, lỗi', '0', '25%'], ['Lỗi, được', '1', '25%'], ['Được, lỗi', '1', '25%'], ['Được, được', '2', '25%']] },
    'Đổi xác suất thành công ở bước E'),

  '2.3': h('Chờ đúng phút thứ 5 và chờ từ phút 2 đến phút 5 có giống nhau?',
    'Mô hình giả định: thời gian chờ X (phút) phân phối đều liên tục trên đoạn từ 0 đến 10. Xét khoảng bắt đầu ở phút 2, dài 3 phút.',
    'Hai xác suất P(X = 5) và P(2 ≤ X ≤ 5) bằng bao nhiêu?',
    ['Đúng 5: bằng 0. Từ 2 đến 5: bằng 0,3', 'Một điểm không có bề rộng nên diện tích bằng 0; đoạn từ 2 đến 5 chiếm 3 trong 10.'],
    [['Đúng 5: bằng 0,1. Từ 2 đến 5: bằng 0,4', '0,1 là độ cao của đường mật độ, không phải xác suất của một điểm.', 'Xác suất là diện tích. Một vạch không có bề rộng thì diện tích bao nhiêu?'], ['Đúng 5: bằng 0. Từ 2 đến 5: bằng 0,5', 'Phần tại một điểm hợp lý. Đo lại bề rộng của khoảng cần tính.', 'Khoảng từ phút 2 đến phút 5 dài mấy phút, trên tổng 10 phút?']],
    'Với biến liên tục, xác suất là diện tích dưới đường mật độ trên một khoảng.',
    'Khoảng kết thúc tại phút 5 càng hẹp thì xác suất càng nhỏ.',
    [['Đại lượng', 'Giá trị'], ['Miền của X', '0 đến 10 phút'], ['Mật độ', '0,1 mỗi phút']],
    { label: 'Bề rộng khoảng kết thúc tại phút 5', min: 0, max: 3, step: 0.5, value: 3,
      rows: (w) => [['Khoảng', 'Xác suất'], [w ? `Từ phút ${n(5 - w)} đến phút 5` : 'Đúng phút 5', n(w / 10)]] },
    'Kéo khoảng trên trục thời gian ở bước E'),

  '2.4': h('Bảng mua hàng thiếu ô thì khôi phục từ đâu?',
    '100 khách (giả lập): 30 dùng điện thoại, 70 dùng máy tính bàn; 40 người mua, trong đó 10 người dùng điện thoại.',
    'Có bao nhiêu khách dùng máy tính bàn mà không mua?',
    ['40 khách', '70 khách máy tính bàn trừ 30 người mua trong nhóm đó.'],
    [['60 khách', '60 là tất cả khách không mua, gồm cả nhóm điện thoại.', 'Trong 60 người không mua, có bao nhiêu người dùng điện thoại?'], ['70 khách', '70 là cả hàng máy tính bàn, gồm cả người đã mua.', 'Trong 70 khách máy tính bàn, bao nhiêu người đã mua?']],
    'Mỗi ô trong bảng thuộc một hàng và một cột. Tổng hàng, tổng cột đã biết giúp tìm ô thiếu.',
    'Tìm số người mua trên máy tính bàn trước, rồi lấy tổng hàng trừ đi.',
    [['Nhóm', 'Mua', 'Không mua', 'Tổng'], ['Điện thoại', '10', '?', '30'], ['Máy tính bàn', '?', '?', '70'], ['Tổng', '40', '?', '100']],
    { label: 'Điền các ô còn thiếu', rows: [['Nhóm', 'Mua', 'Không mua', 'Tổng'], ['Điện thoại', '10', '20', '30'], ['Máy tính bàn', '30', '40', '70'], ['Tổng', '40', '60', '100']] },
    'Đổi ô mua bằng điện thoại ở bước E'),

  '2.5': h('Tỷ lệ mua của khách điện thoại tính trên bao nhiêu người?',
    '30 khách dùng điện thoại, 10 người mua; 70 khách dùng máy tính bàn, 30 người mua (giả lập).',
    'Chọn đều một khách trong số dùng điện thoại, xác suất người đó đã mua là bao nhiêu?',
    ['10/30', 'Chỉ xét trong 30 khách dùng điện thoại, có 10 người mua.'],
    [['10/100', '10/100 là tỷ lệ vừa dùng điện thoại vừa mua trên toàn bộ khách.', 'Đề chỉ chọn trong nhóm nào? Nhóm đó có bao nhiêu người?'], ['10/40', '10/40 trả lời câu ngược: trong người mua, bao nhiêu người dùng điện thoại.', 'Điều đã biết là “dùng điện thoại” hay “đã mua”?']],
    '“Trong số dùng điện thoại” cho biết mẫu số là nhóm điện thoại.',
    'Lọc riêng hàng điện thoại rồi đọc tỷ lệ trong hàng đó.',
    [['Nhóm', 'Số khách', 'Số người mua'], ['Điện thoại', '30', '10'], ['Máy tính bàn', '70', '30']],
    { label: 'Lọc riêng hàng điện thoại', rows: [['Trong khách điện thoại', 'Số khách', 'Tỷ lệ'], ['Mua', '10', '10/30'], ['Không mua', '20', '20/30']] },
    'So hai hàng ở bước E'),

  '3.1': h('“Trung bình 30 nghìn mỗi lượt” nghĩa là gì?',
    'Mỗi lượt nhận 100 nghìn đồng với xác suất 30%, còn lại nhận 0 đồng (giả lập). Ban tổ chức dự trù cho 10.000 lượt.',
    'Cách hiểu nào về mức thưởng trung bình một lượt là đúng?',
    ['30 nghìn là mức bình quân khi có rất nhiều lượt', 'Tổng thưởng chia cho số lượt tiến gần 30 nghìn, dù không lượt nào nhận đúng số đó.'],
    [['Mỗi lượt nhận đúng 30 nghìn', 'Một lượt chỉ có hai kết quả. 30 nghìn có phải một trong hai không?', 'Một người quay một lượt có thể cầm về những số tiền nào?'], ['50 nghìn là mức bình quân khi có rất nhiều lượt', '50 nghìn coi hai kết quả có cơ hội bằng nhau.', 'Trong 10 lượt, khoảng mấy lượt nhận 100 nghìn?']],
    'Quy về 10.000 lượt: đếm số lượt nhận thưởng rồi cộng tiền.',
    'Trung bình là tổng thưởng chia cho tổng số lượt.',
    [['Kết quả một lượt', 'Xác suất'], ['100 nghìn đồng', '30%'], ['0 đồng', '70%']],
    { label: 'Đổi sang 10.000 lượt', rows: [['Kết quả', 'Số lượt', 'Tổng tiền (nghìn)'], ['100 nghìn', '3.000', '300.000'], ['0 đồng', '7.000', '0'], ['Tất cả', '10.000', '300.000']] },
    'Đổi xác suất nhận thưởng ở bước E'),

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

  '3.3': h('Tăng phí cố định có làm hóa đơn thất thường hơn?',
    'Phí X của một dịch vụ có trung bình 10, phương sai 4. Hóa đơn Y = 2X + 3, trong đó 3 là phí cố định (giả lập).',
    'Nếu chỉ đổi phí cố định từ 3 thành 13, phương sai của hóa đơn Y thay đổi thế nào?',
    ['Không đổi', 'Mọi hóa đơn cùng tăng 10 nên khoảng cách giữa chúng giữ nguyên.'],
    [['Tăng thêm 10', 'Cộng cùng một số vào mọi hóa đơn làm trung bình đổi. Khoảng cách giữa hai hóa đơn có đổi không?', 'Hai hóa đơn chênh nhau 4, cùng cộng thêm 10 thì chênh bao nhiêu?'], ['Tăng thêm 100', 'Bình phương của hằng số không đi vào phương sai, vì hằng số không tạo ra dao động.', 'Nếu mọi hóa đơn đều đúng 13, chúng có dao động không?']],
    'Phương sai đo mức các giá trị cách nhau quanh trung bình.',
    'Trung bình tăng đúng bằng phần phí thêm, phương sai giữ nguyên.',
    [['Đại lượng', 'Giá trị'], ['E(X)', '10'], ['Var(X)', '4'], ['Hóa đơn', 'Y = 2X + 3']],
    { label: 'Đổi phí cố định thành 13', rows: [['Phí cố định', 'E(Y)', 'Var(Y)'], ['3', '23', '16'], ['13', '33', '16']] },
    'Đổi đơn giá và phí cố định ở bước E'),

  '3.4': h('Đổi đơn vị có làm quan hệ chặt hơn?',
    'Ba điểm (x; y) giả lập: (−1; 1), (0; 0) và (1; 3). Hệ số tương quan r khoảng 0,65. Đồng đội ghi lại y bằng đơn vị nhỏ hơn 1.000 lần, nên mọi giá trị y được nhân 1.000.',
    'Hệ số tương quan r sau khi đổi đơn vị sẽ thế nào?',
    ['Giữ nguyên', 'r đã chia cho độ phân tán của từng biến nên đơn vị triệt tiêu.'],
    [['Tăng 1.000 lần', 'r không thể vượt quá 1.', 'Giá trị lớn nhất r có thể đạt là bao nhiêu?'], ['Giảm vì y trải rộng hơn', 'Các điểm trải rộng hơn theo trục, nhưng hình dạng tương đối không đổi.', 'Vẽ lại đồ thị với trục y ghi đơn vị mới, đám điểm có đổi dáng không?']],
    'r cho biết hai biến đi cùng nhau theo đường thẳng chặt đến đâu.',
    'Hiệp phương sai đổi theo đơn vị, còn r thì không.',
    [['x', 'y'], ['−1', '1'], ['0', '0'], ['1', '3']],
    { label: 'Nhân y với 1.000', rows: [['Cách ghi y', 'Tổng tích lệch tâm', 'r'], ['Đơn vị gốc', '2', '≈ 0,65'], ['Nhân 1.000', '2.000', '≈ 0,65']] },
    'Đổi một điểm ở bước E'),

  '4.1': h('“Đúng hai lần thành công” và “hai lần đầu thành công”: cái nào dễ hơn?',
    'Ba lần thử độc lập, mỗi lần thành công với xác suất 50% (giả lập).',
    'So với biến cố “hai lần đầu đều thành công”, biến cố “đúng hai trong ba lần thành công” có xác suất thế nào?',
    ['Lớn hơn: 3/8 so với 2/8', '“Đúng hai” có ba chỗ đặt lần trượt; “hai lần đầu” gồm hai chuỗi, lần ba ra sao cũng được.'],
    [['Bằng nhau, vì đều nói về hai lần thành công', 'Hai câu chọn những chuỗi khác nhau. Hãy liệt kê chuỗi của từng câu.', 'Chuỗi trượt, được, được có thuộc “hai lần đầu đều thành công” không?'],
      ['Nhỏ hơn, vì “đúng hai” đòi chặt hơn', '“Đúng hai” cấm cả ba cùng thành công nhưng cho đổi vị trí lần trượt.', 'Lần trượt có thể nằm ở mấy vị trí?']],
    'Liệt kê 8 chuỗi kết quả của ba lần thử rồi đánh dấu chuỗi thuộc từng biến cố.',
    'Đếm chuỗi thỏa mỗi điều kiện, mỗi chuỗi có xác suất 1/8.',
    [['Đại lượng', 'Giá trị'], ['Số lần thử', '3'], ['P(thành công) mỗi lần', '50%']],
    { label: 'Liệt kê chuỗi của hai biến cố', rows: [['Biến cố', 'Chuỗi (✓ được, ✗ trượt)', 'Xác suất'], ['Đúng hai lần', '✓✓✗, ✓✗✓, ✗✓✓', '3/8'], ['Hai lần đầu được', '✓✓✓, ✓✓✗', '2/8']] },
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

  '4.3': h('Mốc cách trung bình xa gấp đôi thì tỷ lệ vượt mốc còn một nửa?',
    'Điểm kiểm tra theo phân phối chuẩn (giả định), trung bình 70, độ lệch chuẩn 10. Xét bài được điểm cao hơn 80, rồi bài được điểm cao hơn 90.',
    'So với tỷ lệ bài trên 80 điểm, tỷ lệ bài trên 90 điểm thế nào?',
    ['Nhỏ hơn một nửa rất nhiều', 'Đuôi của đường chuẩn mỏng đi rất nhanh khi ra xa trung bình.'],
    [['Bằng đúng một nửa', 'Diện tích đuôi không giảm đều theo khoảng cách tới trung bình.', 'Đường cong ở quanh 90 cao hay thấp hơn nhiều so với quanh 80?'], ['Gần như bằng nhau', 'Vùng trên 80 chứa cả vùng trên 90 và còn thêm phần từ 80 đến 90.', 'Phần từ 80 đến 90 có đáng kể không?']],
    'Tỷ lệ bài vượt mốc là diện tích dưới đường chuẩn ở bên phải mốc.',
    'Mốc 90 cách trung bình 2 độ lệch chuẩn, diện tích đuôi còn rất nhỏ.',
    [['Đại lượng', 'Giá trị'], ['Trung bình', '70'], ['Độ lệch chuẩn', '10'], ['Hai mốc', '80 và 90']],
    { label: 'Đọc hai diện tích đuôi', rows: [['Mốc', 'z', 'Tỷ lệ cao hơn mốc'], ['80', '1', '≈ 0,1587'], ['90', '2', '≈ 0,0228']] },
    'Đổi ngưỡng và độ lệch chuẩn ở bước E'),

  '4.4': h('Lượt đầu lấy phải chiếc lỗi thì lượt sau có dễ lỗi ít đi?',
    'Lô 20 linh kiện (giả lập), 4 chiếc lỗi. Đội kiểm tra lấy 3 lần, sau mỗi lần bỏ lại chiếc vừa lấy vào lô.',
    'Biết chiếc đầu lỗi, xác suất chiếc thứ hai lỗi là bao nhiêu?',
    ['4/20', 'Chiếc đã lấy được bỏ lại nên lô trở về đúng như ban đầu.'],
    [['3/19', '3/19 là tình huống chiếc đầu bị giữ lại bên ngoài.', 'Sau mỗi lần lấy, chiếc đó được đặt ở đâu?'], ['3/20', 'Số chiếc lỗi và tổng số chiếc phải đếm trên cùng một lô, ngay trước lượt lấy.', 'Trước lượt thứ hai, trong lô có mấy chiếc và mấy chiếc lỗi?']],
    'Đếm lại lô ngay trước lượt lấy thứ hai.',
    'Cách lấy quyết định mô hình: có bỏ lại thì tỷ lệ giữ nguyên, không bỏ lại thì đổi.',
    [['Lô ban đầu', 'Số chiếc'], ['Tổng', '20'], ['Lỗi', '4']],
    { label: 'Số lượt lấy', min: 1, max: 3, step: 1, value: 1,
      rows: (k) => [['Số lượt', 'Không chiếc lỗi nếu có bỏ lại', 'Không chiếc lỗi nếu không bỏ lại'],
        [n(k), n(0.8 ** k, 3), `≈ ${n([0, 1, 2].slice(0, k).reduce((p, i) => p * (16 - i) / (20 - i), 1), 3)}`]] },
    'Đổi cách lấy và số chiếc lỗi ở bước E'),

  '5.1': h('Chỉ kiểm lượt ban ngày thì mẫu đang đo điều gì?',
    'Một ngày (giả lập): 700 lượt ban ngày lỗi 2%, 300 lượt ca tối lỗi 5%. Mẫu kiểm tra lấy 500 lượt, chỉ từ ban ngày.',
    'Tỷ lệ lỗi của cả ngày và tỷ lệ mà mẫu này nhắm đến là bao nhiêu?',
    ['Cả ngày 2,9%; mẫu nhắm đến 2%', 'Ca tối không có cơ hội vào mẫu nên mẫu chỉ phản ánh ban ngày.'],
    [['Cả hai đều 3,5%', '3,5% là trung bình cộng hai ca, coi hai ca có số lượt bằng nhau và mẫu có cả ca tối.', 'Mẫu có lượt nào của ca tối không? Hai ca có số lượt bằng nhau không?'], ['Cả hai đều 2,9%, vì mẫu 500 lượt đã đủ lớn', 'Cỡ mẫu lớn không đưa được lượt ca tối vào mẫu.', 'Trong 500 lượt chỉ lấy ban ngày, tỷ lệ lỗi sẽ quanh mức nào?']],
    'Tách hai câu hỏi: tổng thể là ai, và ai có cơ hội được chọn vào mẫu.',
    'Số lỗi cả ngày gộp cả hai ca, còn mẫu chỉ lấy từ một ca.',
    [['Ca', 'Số lượt', 'Tỷ lệ lỗi'], ['Ban ngày', '700', '2%'], ['Ca tối', '300', '5%']],
    { label: 'Đếm số lỗi cả ngày', rows: [['Ca', 'Số lượt', 'Số lỗi', 'Có trong mẫu?'], ['Ban ngày', '700', '14', 'Có'], ['Ca tối', '300', '15', 'Không'], ['Cả ngày', '1.000', '29', 'Một phần']] },
    'Đổi cách lấy mẫu ở bước E'),

  '5.2': h('Một mức lương rất cao: nên báo số trung bình hay số ở giữa?',
    'Ba mức lương (triệu đồng, giả lập): 5, 6 và 7. Trung bình là 6, trung vị là 6.',
    'Nếu mức 7 thành 70, chỉ số nào thay đổi?',
    ['Chỉ trung bình', 'Trung vị chỉ phụ thuộc giá trị đứng giữa, còn trung bình cộng mọi giá trị.'],
    [['Cả hai cùng đổi', 'Hãy xếp lại ba số sau khi đổi và tìm số đứng giữa.', 'Trong 5, 6, 70, số nào đứng giữa?'],
      ['Không chỉ số nào đổi, vì vẫn là ba người', 'Số người không đổi nhưng tổng lương đã đổi.', 'Tổng của 5, 6, 70 là bao nhiêu? Chia ba được gì?']],
    'Trung vị nhìn vào vị trí; trung bình nhìn vào giá trị.',
    'Kéo mức cao nhất: trung bình chạy theo, trung vị đứng yên.',
    [['Người', 'Lương (triệu)'], ['Thứ nhất', '5'], ['Thứ hai', '6'], ['Thứ ba', '7']],
    { label: 'Mức lương cao nhất', min: 7, max: 70, step: 1, value: 7,
      rows: (c) => [['Mức cao nhất', 'Trung bình', 'Trung vị'], [n(c), n((11 + c) / 3), '6']] },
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

  '5.4': h('Lấy hiệu hai trung bình thì sai số có triệt tiêu?',
    'Hai nhóm độc lập (giả lập): A có 16 quan sát, trung bình 8, độ lệch chuẩn 4; B có 9 quan sát, trung bình 6, độ lệch chuẩn 3. Sai số chuẩn của mỗi trung bình đều bằng 1.',
    'Sai số chuẩn của hiệu A − B là bao nhiêu?',
    ['Khoảng 1,41', 'Hai nhóm độc lập thì phương sai cộng lại: 1 + 1 = 2, căn bậc hai khoảng 1,41.'],
    [['0', 'Trừ hai trung bình không trừ được sai số: mỗi bên vẫn dao động riêng.', 'Hai nhóm dao động độc lập, hiệu của chúng có đứng yên được không?'], ['2', 'Cộng thẳng hai sai số chuẩn coi hai nhóm luôn lệch ngược chiều cùng lúc.', 'Đại lượng nào cộng được khi hai biến độc lập: độ lệch chuẩn hay phương sai?']],
    'Hiệu của hai đại lượng độc lập dao động nhiều hơn từng đại lượng.',
    'Cộng phương sai rồi mới lấy căn.',
    [['Nhóm', 'n', 'Trung bình', 'Độ lệch chuẩn'], ['A', '16', '8', '4'], ['B', '9', '6', '3']],
    { label: 'Cộng hai phương sai', rows: [['Nguồn', 'Phương sai của trung bình'], ['A: 16/16', '1'], ['B: 9/9', '1'], ['Hiệu A − B', '2']] },
    'Đổi cỡ nhóm và chiều so sánh ở bước E'),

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

  '6.1': h('Trung bình mẫu bằng 4 thì lần đo sau cũng bằng 4?',
    'Mô phỏng thời gian xử lý (giả lập): trung bình thật 5 giây, độ lệch chuẩn 2 giây. Mẫu gốc gồm 2, 4, 6 giây, trung bình mẫu 4 giây.',
    'Phát biểu nào hợp lý?',
    ['4 giây là một ước lượng; lần đo tiếp có thể khác 4', 'Trung bình mẫu ước lượng trung bình thật, không phải giá trị của một lần đo.'],
    [['Lần đo tiếp theo sẽ là 4 giây', 'Ngay trong mẫu, ba lần đo đã khác nhau.', 'Ba số 2, 4, 6 có giống nhau không?'], ['Trung bình thật đã đổi từ 5 thành 4 giây', 'Trung bình thật thuộc về tổng thể, không đổi theo mẫu bạn rút.', 'Nếu rút mẫu khác được trung bình 6, trung bình thật có đổi lần nữa không?']],
    'Phân biệt ba thứ: con số cố định của tổng thể, con số tính từ mẫu, và một lần đo riêng.',
    'Trung bình thật đứng yên, trung bình mẫu đổi theo mẫu, lần đo mới đổi theo từng lần.',
    [['Đại lượng', 'Giá trị'], ['Trung bình thật (giả lập)', '5'], ['Mẫu gốc', '2, 4, 6'], ['Trung bình mẫu', '4']],
    { label: 'Xem thêm một lần đo mới', rows: [['Đại lượng', 'Giá trị', 'Đổi khi lấy mẫu khác?'], ['Trung bình thật', '5', 'Không'], ['Trung bình mẫu', '4', 'Có'], ['Một lần đo mới', '5,6', 'Có']] },
    'Đổi mẫu và cỡ mẫu ở bước E'),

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

  '6.3': h('Cùng tỷ lệ 40% nhưng ít quan sát hơn thì khoảng tin cậy ra sao?',
    '100 quan sát độc lập (giả lập) có 40 thành công; khoảng tin cậy 95% lập theo phương pháp Wilson. Một nhóm khác chỉ có 10 quan sát, trong đó 4 thành công.',
    'Khoảng 95% của nhóm 10 quan sát so với nhóm 100 quan sát thế nào?',
    ['Rộng hơn nhiều', 'Ít quan sát thì tỷ lệ mẫu dao động mạnh hơn nên khoảng phải rộng.'],
    [['Bằng nhau, vì cùng tỷ lệ 40%', 'Cùng tỷ lệ mẫu nhưng lượng thông tin khác nhau.', 'Đổi 1 quan sát trong 10 và trong 100 làm tỷ lệ đổi bao nhiêu điểm?'], ['Hẹp hơn, vì ít dữ liệu ít nhiễu', 'Ít dữ liệu làm ước lượng kém ổn định hơn.', 'Tin một tỷ lệ từ 10 lần thử hay 100 lần thử hơn?']],
    'Khoảng tin cậy cho biết ước lượng còn lỏng đến đâu.',
    'Cùng 40% nhưng khoảng từ 10 quan sát rộng hơn hẳn.',
    [['Nhóm', 'Số quan sát', 'Thành công'], ['Thứ nhất', '100', '40'], ['Thứ hai', '10', '4']],
    { label: 'So hai khoảng Wilson', rows: [['Số quan sát', 'Khoảng 95%'], ['100', '0,31 đến 0,50'], ['10', '0,17 đến 0,69']] },
    'Đổi cỡ mẫu và tỷ lệ ở bước E'),

  '6.4': h('Khoảng “cũ − mới” từ 1 đến 3 giây nói gì?',
    'Khoảng tin cậy 95% cho hiệu thời gian trung bình “cũ − mới” từ 1 đến 3 giây (giả lập).',
    'Đọc khoảng này thế nào là đúng?',
    ['Trung bình bản cũ lâu hơn, mức chênh ước lượng từ 1 đến 3 giây', 'Khoảng nói về hiệu hai trung bình và nằm hẳn phía dương.'],
    [['Mọi yêu cầu ở bản mới đều nhanh hơn từ 1 đến 3 giây', 'Khoảng nói về trung bình, không về từng yêu cầu.', 'Một yêu cầu cá biệt của bản mới có thể chậm không?'], ['Bản mới lâu hơn từ 1 đến 3 giây', 'Xem phép trừ: hiệu dương nghĩa là số đứng trước lớn hơn.', '“cũ − mới” dương thì thời gian nào lớn hơn?']],
    'Đọc chiều phép trừ trước, rồi mới đọc dấu của hai đầu khoảng.',
    'Số 0 nằm ngoài khoảng, nên dữ liệu nghiêng hẳn về một chiều.',
    [['Đại lượng', 'Giá trị'], ['Hiệu', 'cũ − mới'], ['Khoảng 95%', '1 đến 3 giây']],
    { label: 'Kiểm vị trí số 0', rows: [['Giá trị của hiệu', 'Nằm trong khoảng?'], ['0', 'Không'], ['1', 'Có'], ['3', 'Có']] },
    'Đổi hai cận và chiều so sánh ở bước E'),

  '6.5': h('Gấp đôi số quan sát thì sai số biên còn một nửa?',
    'Độ lệch chuẩn đã biết là 10, quy ước z = 2 (giả lập). Với 25 quan sát, sai số biên là 4.',
    'Tăng lên 50 quan sát thì sai số biên còn khoảng bao nhiêu?',
    ['Khoảng 2,83', 'Sai số biên chia cho căn của cỡ mẫu nên giảm chậm hơn cỡ mẫu tăng.'],
    [['2', 'Sai số biên không giảm cùng tốc độ với số quan sát.', 'Trong công thức, n nằm ngoài hay trong dấu căn?'], ['Vẫn là 4', 'Thêm quan sát làm trung bình mẫu ổn định hơn.', 'Trung bình của 50 số dao động nhiều hay ít hơn trung bình của 25 số?']],
    'Sai số biên bằng z nhân độ lệch chuẩn chia cho căn của cỡ mẫu.',
    'Cỡ mẫu gấp 2 thì sai số biên chia cho căn của 2.',
    [['Đại lượng', 'Giá trị'], ['Độ lệch chuẩn', '10'], ['z', '2'], ['25 quan sát', 'sai số biên 4']],
    { label: 'Số quan sát', min: 25, max: 100, step: 25, value: 25,
      rows: (m) => [['Số quan sát', 'Sai số biên'], [n(m), `${Number.isInteger(20 / Math.sqrt(m)) ? '' : '≈ '}${n(20 / Math.sqrt(m))}`]] },
    'Đổi sai số biên mong muốn ở bước E'),

  '7.1': h('p-value 0,04 có nghĩa H₀ chỉ đúng 4%?',
    'Một kiểm định (giả lập) cho p-value = 0,04. Mức ý nghĩa 5% được chọn trước khi xem dữ liệu.',
    'Con số 0,04 nói điều gì?',
    ['Nếu H₀ đúng, kết quả mạnh cỡ này trở lên xảy ra khoảng 4%', 'p-value được tính với giả định H₀ đúng.'],
    [['H₀ đúng với xác suất 4%', 'p-value giả định H₀ đúng rồi mới tính, nên không thể là xác suất của H₀.', 'Phép tính p-value bắt đầu bằng giả định nào?'], ['H₁ đúng với xác suất 96%', 'Lấy 1 trừ p-value không cho xác suất của giả thuyết.', 'p-value nói về dữ liệu hay về giả thuyết?']],
    'p-value đo mức lạ của dữ liệu khi H₀ đúng.',
    'p-value nhỏ hơn ngưỡng đã chọn thì bác bỏ H₀; nó không phải xác suất H₀ đúng.',
    [['Đại lượng', 'Giá trị'], ['p-value', '0,04'], ['Ngưỡng chọn trước', '5%']],
    { label: 'So với ngưỡng đã chọn', rows: [['p-value', 'Ngưỡng', 'Quyết định'], ['0,04', '0,05', 'Bác bỏ H₀']] },
    'Đổi p-value và ngưỡng ở bước E'),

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

  '7.3': h('Đo cùng một người hai lần thì so sánh thế nào?',
    '20 người được đo trước và sau (giả lập), hiệu trung bình 2.',
    'Phân tích nào phù hợp?',
    ['Lấy hiệu của từng người rồi phân tích 20 hiệu', 'Hai số đo của cùng một người đi thành cặp.'],
    [['So hai trung bình như hai nhóm 20 người khác nhau', 'Ở đây chỉ có 20 người, mỗi người góp hai số đo.', 'Số đo trước và sau của một người có liên quan nhau không?'], ['Xếp hai cột số từ nhỏ đến lớn rồi ghép', 'Sắp xếp làm mất việc số đo nào thuộc người nào.', 'Sau khi xếp, hai số cùng hàng còn của cùng một người không?']],
    'Hỏi trước: hai số đo nào thuộc cùng một người?',
    'Ghép đúng người thì khác biệt riêng của mỗi người được trừ đi trong hiệu.',
    [['Đại lượng', 'Giá trị'], ['Số người', '20'], ['Số đo mỗi người', '2 (trước và sau)'], ['Hiệu trung bình', '2']],
    { label: 'Thử ghép nhầm người', rows: [['Cách ghép', 'Hiệu trung bình', 'Sai số chuẩn'], ['Đúng người', '2', 'Tính từ hiệu của từng người'], ['Hoán số đo sau giữa vài người', '2', 'Đổi']] },
    'Đổi số người bị ghép sai ở bước E'),

  '7.4': h('Kiểm một cam kết thì độ lệch chuẩn tính theo tỷ lệ nào?',
    'H₀: tỷ lệ thành công bằng 0,5. Trong 100 quan sát độc lập có 60 thành công (giả lập).',
    'Khi tính sai số chuẩn của kiểm định z, dùng tỷ lệ nào?',
    ['0,5', 'Kiểm định hỏi: nếu H₀ đúng thì kết quả này lạ đến đâu.'],
    [['0,6', '0,6 là kết quả quan sát, dùng khi ước lượng khoảng tin cậy.', 'Phép kiểm đang giả sử điều gì đúng?'], ['0,55, trung bình của hai số', 'Không có bước nào trộn tỷ lệ giả thuyết với tỷ lệ quan sát.', 'Phân phối dùng để so sánh được dựng từ giả thuyết nào?']],
    'Tính mọi thứ của phân phối tham chiếu trong thế giới mà H₀ đúng.',
    'Với p₀ = 0,5 và n = 100, sai số chuẩn là 0,05.',
    [['Đại lượng', 'Giá trị'], ['Tỷ lệ theo H₀', '0,5'], ['Số quan sát', '100'], ['Số thành công', '60']],
    { label: 'Tính z theo mốc giả thuyết', rows: [['Đại lượng', 'Giá trị'], ['Sai số chuẩn dưới H₀', '0,05'], ['z = (0,6 − 0,5) / 0,05', '2']] },
    'Đổi số thành công quan sát ở bước E'),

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

  '8.1': h('Đám điểm đi lên chắc chắn cho kết luận gì?',
    'Năm điểm (x; y): (1; 2), (2; 3), (3; 5), (4; 4), (5; 6) và một điểm xa (10; 10) (giả lập). Hệ số tương quan khoảng 0,98.',
    'Từ sáu điểm này, kết luận nào chắc chắn được?',
    ['Trong dữ liệu này, x lớn thường đi cùng y lớn', 'Đó là điều đọc được trực tiếp từ các điểm đã đo.'],
    [['Tăng x chắc chắn làm y tăng thêm một lượng cố định', 'Đi cùng nhau chưa nói x gây ra y.', 'Có thể có yếu tố thứ ba làm cả x và y cùng tăng không?'], ['98% của y là do x gây ra', 'r không phải tỷ phần nguyên nhân.', 'r đo độ thẳng hàng hay đo nguyên nhân?']],
    'Tách điều dữ liệu cho thấy khỏi điều bạn suy đoán về nguyên nhân.',
    'Bỏ điểm xa thì r giảm: một điểm có thể làm quan hệ trông chặt hơn.',
    [['x', 'y'], ['1', '2'], ['2', '3'], ['3', '5'], ['4', '4'], ['5', '6'], ['10', '10']],
    { label: 'Bỏ điểm xa', rows: [['Dữ liệu', 'r'], ['Cả sáu điểm', '≈ 0,98'], ['Bỏ (10; 10)', '≈ 0,90']] },
    'Kéo điểm xa trên biểu đồ ở bước E'),

  '8.2': h('Tổng sai số bằng 0 có nghĩa đường khớp tốt?',
    'Ba điểm (x; y): (1; 3), (2; 5), (3; 7) (giả lập). Đường 1: ŷ = 2x + 1. Đường 2: ŷ = 3x − 1. Cả hai đường đều có tổng phần dư bằng 0.',
    'Đường nào khớp ba điểm hơn?',
    ['Đường 1', 'Đường 1 đi qua cả ba điểm, đường 2 lệch ở hai điểm.'],
    [['Như nhau, vì tổng phần dư đều bằng 0', 'Sai số âm và dương đã triệt tiêu nhau trong tổng.', 'Hai sai số 1 và −1 cộng lại bằng 0, nhưng đường có trúng điểm nào ở đó không?'], ['Đường 2, vì dốc hơn', 'Độ dốc lớn không có nghĩa đường gần điểm hơn.', 'Thay x = 1 vào đường 2, được y bằng bao nhiêu so với điểm đã đo?']],
    'Phần dư là khoảng cách dọc từ điểm đến đường: y đo được trừ y dự đoán.',
    'Bình phương từng phần dư trước khi cộng thì sai số không còn triệt tiêu.',
    [['x', 'y đo được', 'Đường 1', 'Đường 2'], ['1', '3', '3', '2'], ['2', '5', '5', '5'], ['3', '7', '7', '8']],
    { label: 'Hiện bình phương sai số', rows: [['Đường', 'Phần dư', 'Tổng bình phương'], ['1', '0; 0; 0', '0'], ['2', '1; 0; −1', '2']] },
    'Đổi hệ số của đường ở bước E'),

  '8.3': h('Trung bình phần dư bằng 0 đã đủ chưa?',
    'Tám phần dư (giả lập) xếp theo giá trị dự đoán, từng cặp đối nhau nên trung bình bằng 0.',
    'Chỉ riêng trung bình bằng 0 đã đủ để kết luận mô hình phù hợp chưa?',
    ['Chưa đủ, còn phải xem độ rộng và hình dạng', 'Phần dư có thể trung bình 0 mà vẫn loe rộng hoặc cong.'],
    [['Đủ, vì sai số đã triệt tiêu', 'Triệt tiêu trong tổng không nói gì về độ lớn từng sai số.', 'Cặp −1, 1 và cặp −10, 10 có cùng trung bình không? Có tốt như nhau không?'], ['Đủ, vì các phần dư đối nhau từng cặp', 'Đối nhau từng cặp vẫn cho phép cặp sau rộng hơn cặp trước.', 'Nếu cặp cuối lệch gấp ba cặp đầu, giả định nào bị đụng tới?']],
    'Nhìn phần dư theo giá trị dự đoán: độ rộng có đều không, có uốn cong không.',
    'Hai bộ phần dư cùng trung bình 0 vẫn có thể khác hẳn về độ rộng.',
    [['Đại lượng', 'Giá trị'], ['Số phần dư', '8'], ['Trung bình', '0']],
    { label: 'So hai kiểu phần dư', rows: [['Kiểu', 'Trung bình', 'Độ rộng cuối so với đầu'], ['Đều', '0', 'bằng nhau'], ['Loe rộng', '0', 'lớn hơn']] },
    'Đổi mức tăng nhiễu ở bước E'),

  '8.4': h('Số người dùng tăng theo quy luật nào?',
    'Số người dùng (giả lập) ngày đầu là 100; các kỳ tiếp theo là 200, 400, 800.',
    'Quy luật nào đúng với bốn giá trị này?',
    ['Mỗi kỳ tăng cùng một tỷ lệ', 'Mỗi giá trị bằng giá trị trước nhân 2.'],
    [['Mỗi kỳ thêm cùng một số người', 'Lấy hiệu hai giá trị liền nhau: các hiệu có bằng nhau không?', 'Từ 100 lên 200 thêm bao nhiêu? Từ 400 lên 800 thêm bao nhiêu?'], ['Tỷ lệ tăng ngày càng lớn', 'Số người thêm vào lớn dần, còn tỷ lệ thì hãy tính riêng.', 'Chia mỗi giá trị cho giá trị liền trước được gì?']],
    'So cả hiệu lẫn thương của hai giá trị liền nhau.',
    'Trên thang ln, bốn điểm cách đều nhau.',
    [['Kỳ', 'Số người dùng'], ['1', '100'], ['2', '200'], ['3', '400'], ['4', '800']],
    { label: 'Đổi sang thang ln', rows: [['Kỳ', 'ln(số người)'], ['1', '≈ 4,61'], ['2', '≈ 5,30'], ['3', '≈ 5,99'], ['4', '≈ 6,68']] },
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
  "4.3":"biết đuôi phân phối chuẩn mỏng đi nhanh thế nào",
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

/* Hình chỉ ghi dữ kiện của đề; ba vùng còn lại để “?” nên không lộ đáp án trước khi chọn. */
HOOKS['1.2'].fig = venn([['a', 'a', '?'], ['b', 'b', '?'], ['ab', 'c', '12'], ['none', 'd', '?']].map(([id, cls, text]) => ({ id, cls, text })),
  { nameA: 'AI: 30 tên', nameB: 'Web: 25 tên', label: 'Hai vòng tròn chồng nhau: danh sách AI 30 tên, danh sách Web 25 tên, vùng chung 12 người, cả khung là lớp 60 người' });

/** Phương án theo thứ tự hiển thị; id đi theo nội dung nên gợi ý không phụ thuộc vị trí nút. */
/* Bài đã đổi câu L cho khớp tình huống bước E: id mới để lựa chọn đã lưu cho câu cũ không bị gán sang. */
const REWRITTEN = '4.1 5.2 1.4 1.5 1.7 1.8 2.2 2.3 2.4 2.5 3.1 3.3 3.4 4.3 4.4 5.1 5.4 6.1 6.3 6.4 6.5 7.1 7.3 7.4 8.1 8.2 8.3 8.4'.split(' ');

export function hookOptions(code) {
  const { right, wrong } = HOOKS[code];
  const key = REWRITTEN.includes(code) ? `${code}e` : code;
  const all = [{ id: `h${key}-r`, label: right[0], ok: true, why: right[1] },
    ...wrong.map(([label, hint, simpler, tag], i) => ({ id: `h${key}-${tag || `w${i + 1}`}`, label, ok: false, hint, simpler }))];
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
        <figure class="s-fig">${hook.fig || table(hook.a)}</figure>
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
