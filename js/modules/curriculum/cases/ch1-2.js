import { T, B, R, D, F, G, C, vi, q, sum, need, slide } from './kit.js';

/** Số đơn kỳ vọng trong 1.000 đơn ứng với một xác suất. */
const don = (share) => `${vi(1000 * share, 1)} đơn`;

export default {
  '1.1': {
    s: 'Cửa hàng giả lập: 70% đơn thanh toán trước, trong đó 10% bị hủy; 30% đơn thanh toán khi nhận hàng, trong đó 25% bị hủy.',
    ask: 'Nhóm nào đóng góp nhiều đơn hủy hơn, và tỷ lệ đơn bị hủy chung là bao nhiêu?',
    pred: ['Phải nhân tỷ trọng nhánh với tỷ lệ hủy rồi mới cộng', 'Hủy chiếm 2 trên 4 kết quả nên là 50%', 'Lấy trung bình 10% và 25%'],
    reveal: 'Bốn kết quả cuối không đồng khả năng: 0,07 + 0,075 = 0,145.',
    in: [slide('w', 'Tỷ trọng đơn trả trước (%)', 0, 100, 5, 70), slide('a', 'Tỷ lệ hủy đơn trả trước (%)', 0, 100, 5, 10), slide('b', 'Tỷ lệ hủy đơn trả khi nhận (%)', 0, 100, 5, 25)],
    run: ({ w, a, b }) => {
      const [p, x, y] = [w / 100, a / 100, b / 100];
      const [oh, ch] = [p * x, (1 - p) * y];
      return {
        fig: R([['Trả trước', `${vi(p)} · ${don(p)}`, [['hủy', vi(x), `${q(oh)} · ${don(oh)}`], ['không hủy', vi(1 - x), `${q(p - oh)} · ${don(p - oh)}`]]], ['Trả khi nhận', `${vi(1 - p)} · ${don(1 - p)}`, [['hủy', vi(y), `${q(ch)} · ${don(ch)}`], ['không hủy', vi(1 - y), `${q(1 - p - ch)} · ${don(1 - p - ch)}`]]]]),
        out: [['P(trả trước và hủy)', oh], ['P(khi nhận và hủy)', ch], ['P(hủy)', oh + ch]]
      };
    },
    steps: [['Liệt kê bốn kết quả cuối: trả trước–hủy, trả trước–không hủy, khi nhận–hủy, khi nhận–không hủy.', '0 1'], ['Nhân dọc nhánh: trả trước–hủy 0,7 × 0,1 = 0,07.', '0.0 0.1'], ['khi nhận–hủy 0,3 × 0,25 = 0,075.', '1.0 1.1'], ['Cộng hai lá “hủy”: 0,07 + 0,075 = 0,145. Nhóm trả trước chỉ hủy 10% nhưng chiếm 70% đơn nên đóng góp gần bằng COD.', '0.0 1.0']],
    guide: ['Trọng số ghi trên từng nhánh và xác suất ở lá', 'Lá không đồng khả năng nên không đếm lá', 'Cộng đúng các lá thuộc biến cố “đơn bị hủy”'],
    k: [0, 2],
    c: ['Vì sao không được lấy 2 lá “hủy” chia 4 lá?', 'Bốn lá có xác suất khác nhau', 'Vì thiếu lá thứ năm', 'Vì tỷ lệ hủy đã tính bằng %'],
    t: ['Muốn giảm nhiều đơn hủy nhất, cần so con số nào?', 'Tỷ trọng nhánh nhân tỷ lệ hủy', 'Chỉ tỷ lệ hủy trong nhánh', 'Chỉ số đơn của nhánh'],
    limit: 'Tỷ lệ là giả lập; hai nhóm đơn phải phủ hết và không chồng nhau.'
  },
  '1.2': {
    s: 'Đặt suất ăn cho lớp 60 người (giả lập): danh sách CLB AI (A) có 30 tên, CLB Web (B) có 25 tên, 12 người có tên ở cả hai. Mỗi thành viên nhận một suất.',
    ask: 'Cần đặt vừa đủ bao nhiêu suất?',
    pred: ['Ít hơn 55 bạn', 'Đúng 55 bạn', 'Đúng 12 bạn'],
    reveal: 'Hợp = 30 + 25 − 12 = 43; không CLB nào còn 17.',
    in: [slide('a', 'Số bạn CLB AI |A|', 0, 60, 1, 30), slide('b', 'Số bạn CLB Web |B|', 0, 60, 1, 25), slide('j', 'Số bạn ở cả hai', 0, 60, 1, 12)],
    run: ({ a, b, j }) => {
      need(j <= Math.min(a, b) && a + b - j <= 60, 'Số bạn ở cả hai phải ≤ mỗi CLB, và tổng không vượt sĩ số 60.');
      const or = a + b - j;
      return {
        fig: T(['', 'B', 'không B', 'Tổng'], [['A', vi(j), q(a - j), vi(a)], ['không A', q(b - j), q(60 - or), vi(60 - a)], ['Tổng', vi(b), vi(60 - b), '60']]),
        out: [['Chỉ A', a - j], ['Chỉ B', b - j], ['A ∪ B', or], ['Ngoài cả hai', 60 - or]]
      };
    },
    steps: [['12 người có tên ở cả hai danh sách. Đây là ô chung, viết gọn A ∩ B.', '0.1'], ['Chỉ ở AI: 30 − 12 = 18. Chỉ ở Web: 25 − 12 = 13.', '0.2 1.1'], ['Cách 1, cộng ba nhóm không trùng: 18 + 12 + 13 = 43 người ở ít nhất một CLB, viết gọn A ∪ B.', '0.1 0.2 1.1'], ['Cách 2, cộng hai danh sách rồi bỏ tên lặp: 30 + 25 − 12 = 43. 12 người này được tính hai lần, bỏ bớt một lần thì mỗi người còn đúng một lần. Trừ hai lần là bỏ hẳn họ.', '0.3 2.1 0.1'], ['Chọn ngẫu nhiên đều một người trong lớp: xác suất người đó ở ít nhất một CLB là 43/60. Mẫu số là cả lớp 60 người.', '0.1 0.2 1.1 2.3'], ['Còn lại 60 − 43 = 17 người không ở CLB nào: không ở A và cũng không ở B.', '1.2']],
    guide: ['Bốn ô của bảng phân vùng', 'Mỗi bạn nằm đúng một ô nên cộng ô không trùng', 'Chọn ô theo câu hỏi “hoặc”, “chỉ”, “không”'],
    k: [2, 3],
    c: ['Vì sao phải trừ 12 khi tính hợp?', '12 bạn đã được đếm trong cả |A| và |B|', 'Vì A và B xung khắc', 'Vì 12 bạn không hợp lệ'],
    t: ['Gửi thư cho mọi bạn ở ít nhất một CLB thì lọc điều kiện nào?', 'CLB AI HOẶC CLB Web', 'CLB AI VÀ CLB Web', 'Chỉ CLB AI'],
    limit: 'Các số đếm phải cùng một lớp và cùng thời điểm.'
  },
  '1.3': {
    s: 'Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.',
    ask: 'Có bao nhiêu cách nếu ba người làm cùng việc? Nếu mỗi người một vai khác nhau thì sao?',
    pred: ['Phân vai cho nhiều cách hơn', 'Hai trường hợp bằng nhau', 'Đều bằng 8 × 3 = 24'],
    reveal: 'C(8,3) = 56; A(8,3) = 336 = 56 × 3!.',
    in: [slide('n', 'Số thành viên n', 0, 12, 1, 8), slide('k', 'Số người chọn k', 0, 6, 1, 3), slide('r', 'Được chọn lặp lại? (0 = không, 1 = có)', 0, 1, 1, 0)],
    watch: 2,
    run: ({ n, k, r = 0 }) => {
      if (r) {
        need(n >= 1, 'Được lặp: cần ít nhất 1 loại để chọn (n ≥ 1).');
        const bag = C(n + k - 1, k);
        return { fig: B([['Không xét thứ tự C(n+k−1,k)', bag, true], ['Có thứ tự n^k', n ** k, true]]), out: [['Không thứ tự, được lặp', bag], ['Có thứ tự, được lặp', n ** k]] };
      }
      need(k <= n, `Không lặp thì không thể chọn ${k} người khác nhau từ ${n} người.`);
      const comb = C(n, k);
      const fact = Array.from({ length: k }, (_, i) => i + 1).reduce((s, v) => s * v, 1);
      return { fig: B([['Không phân vai C(n,k)', comb, true], ['Phân vai A(n,k)', comb * fact, true]]), out: [['C(n,k)', comb], ['A(n,k)', comb * fact], ['Số cách đổi vai k! = A/C', fact]] };
    },
    nfig: G(['Trưởng', 'Ghi lỗi', 'Xác nhận'], [['An', 'Bình', 'Chi'], ['An', 'Bình', 'Dung']], [['Phân vai A(8,3)', '=8·7·6 = 336'], ['Không phân vai C(8,3)', '=336 / 3! = 56']]),
    nsteps: [['Hỏi trước: đổi thứ tự ba người có tạo phương án mới không?', '0'], ['Phân vai: 8 cách cho vai 1, còn 7, rồi 6: A(8,3) = 8·7·6 = 336.', 'c0'], ['Không phân vai: sáu dòng của cùng ba người chỉ là một nhóm; nhóm nào cũng bị đếm đúng 3! = 6 lần.', '0 1'], ['Vậy C(8,3) = 336 / 6 = 56.', 'c1']],
    steps: [['Hỏi trước: đổi thứ tự ba người có tạo phương án mới không?', ''], ['Phân vai: 8 cách cho vai 1, còn 7, rồi 6: A(8,3) = 8·7·6 = 336.', '1'], ['Không phân vai: mỗi nhóm 3 người đã bị đếm 3! = 6 lần.', '1'], ['Vậy C(8,3) = 336 / 6 = 56.', '0']],
    guide: ['Sáu dòng phân vai của cùng ba người', 'Mỗi nhóm bị đếm đúng 3! lần vì tính thứ tự', 'Dùng tổ hợp khi vai không phân biệt và không lặp'],
    k: [0, 1],
    c: ['Vì sao C(8,3) bằng A(8,3) chia 3!?', 'Mỗi nhóm 3 người xuất hiện 3! lần khi tính thứ tự', 'Vì có 3 người không được chọn', 'Vì 8 chia hết cho 6'],
    t: ['Chọn trưởng nhóm kiểm thử, người ghi lỗi và người xác nhận thì dùng công thức nào?', 'Chỉnh hợp A(8,3)', 'Tổ hợp C(8,3)', '8³ cách'],
    limit: 'Giả định mọi thành viên đều đủ điều kiện và một người không giữ hai vai.'
  },
  '1.4': {
    s: 'Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.',
    ask: 'Xác suất mô hình của mỗi máy là bao nhiêu, và log lệch như vậy đã đủ kết luận bộ điều phối sai chưa?',
    pred: ['Chưa thể kết luận là sai', 'Sai rồi vì 480 khác 500', 'Mỗi máy có xác suất 1/3'],
    reveal: 'P = (0,5; 0,3; 0,2); tần suất (0,48; 0,31; 0,21) là dữ liệu quan sát, không phải mô hình.',
    in: [slide('a', 'Trọng số A', 0, 10, 1, 5), slide('b', 'Trọng số B', 0, 10, 1, 3), slide('c', 'Trọng số C', 0, 10, 1, 2)],
    run: ({ a, b, c }) => {
      const total = a + b + c;
      need(total > 0, 'Tổng trọng số bằng 0 thì không chuẩn hóa được.');
      return {
        fig: T(['Máy', 'Trọng số', 'Xác suất mô hình', 'Tần suất log'], [['A', vi(a), q(a / total), '0,48'], ['B', vi(b), q(b / total), '0,31'], ['C', vi(c), q(c / total), '0,21']]),
        out: [['P(A)', a / total], ['P(B)', b / total], ['P(C)', c / total]]
      };
    },
    steps: [['Cộng trọng số: 5 + 3 + 2 = 10.', 'c1'], ['Chia từng trọng số cho tổng: 0,5; 0,3; 0,2 (tổng bằng 1).', 'c2'], ['Log cho tần suất 0,48; 0,31; 0,21.', 'c3'], ['Chênh tối đa 0,02 là dao động của mẫu; muốn nghi ngờ mô hình cần thêm dữ liệu và một kiểm định.', 'r0']],
    guide: ['Cột xác suất mô hình cạnh cột tần suất log', 'Mô hình cho trước, tần suất đến từ quan sát', 'Theo dõi thêm trước khi đổi bộ điều phối'],
    k: [0, 2],
    c: ['Vì sao phải chia trọng số cho tổng?', 'Để các xác suất không âm có tổng bằng 1', 'Để ba máy bằng nhau', 'Để khớp đúng log'],
    t: ['Log 480/1000 cho máy A nên được hiểu thế nào?', 'Quan sát gần 0,5, chưa đủ để nói mô hình sai', 'Chứng minh P(A) = 0,48', 'Chứng minh bộ điều phối hỏng'],
    limit: 'Mô hình và log là hai thứ; một log không xác lập được xác suất thật.'
  },
  '1.5': {
    s: 'Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.',
    ask: 'Tỷ lệ phiên gặp ít nhất một lỗi là bao nhiêu, và bao nhiêu phiên không lỗi?',
    pred: ['Nhỏ hơn 0,20', 'Đúng 0,20', 'Đúng 0,23'],
    reveal: '0,12 + 0,08 − 0,03 = 0,17; không lỗi nào 0,83.',
    in: [slide('a', 'P(lỗi giao diện) (%)', 0, 100, 1, 12), slide('b', 'P(lỗi API) (%)', 0, 100, 1, 8), slide('j', 'P(cả hai) (%)', 0, 100, 1, 3)],
    run: ({ a, b, j }) => {
      need(j <= Math.min(a, b) && j >= a + b - 100, 'Giao phải nằm trong [max(0, a+b−100%), min(a, b)].');
      const [pa, pb, pj] = [a / 100, b / 100, j / 100];
      const or = pa + pb - pj;
      return { fig: B([['Chỉ giao diện', pa - pj, true], ['Cả hai', pj, true], ['Chỉ API', pb - pj, true], ['Không lỗi', 1 - or, true]], 1), out: [['P(ít nhất một lỗi)', or], ['P(không lỗi)', 1 - or]] };
    },
    steps: [['Tách thành các phần rời nhau, bắt đầu từ phần chung 0,03.', '1'], ['Chỉ giao diện 0,09; chỉ API 0,05.', '0 2'], ['Ít nhất một lỗi = 0,09 + 0,03 + 0,05 = 0,17.', '0 1 2'], ['Biến cố đối: không lỗi = 1 − 0,17 = 0,83.', '3']],
    guide: ['Ba phần lỗi và phần không lỗi', 'Cộng phần rời nhau thì không đếm trùng', 'Dùng biến cố đối khi hỏi “không có lỗi nào”'],
    k: [0, 1],
    c: ['Khi nào được cộng thẳng P(A) + P(B)?', 'Khi A và B xung khắc', 'Khi A và B độc lập', 'Luôn luôn'],
    t: ['Dự kiến tỷ lệ phiên cần hỗ trợ vì có lỗi nên dùng số nào?', '0,17', '0,20', '0,03'],
    limit: 'Không cộng thẳng khi phần giao khác rỗng.'
  },
  '1.6': {
    s: 'Bộ 1.000 ảnh giả lập: 200 ảnh thiếu sáng có 40 ảnh lỗi nhận dạng; 800 ảnh đủ sáng có 40 ảnh lỗi.',
    ask: 'Mục tiêu là cải thiện nhóm có tỷ lệ lỗi cao nhất. Nhóm nào được ưu tiên, và tỷ lệ của nhóm đó tính trên bao nhiêu ảnh?',
    pred: ['Thiếu sáng, vì tỷ lệ lỗi cao hơn', 'Hai nhóm như nhau vì cùng 40 lỗi', 'Đủ sáng vì có nhiều ảnh hơn'],
    reveal: 'Đổi mẫu số thì câu trả lời đổi: so tỷ lệ lỗi trong từng nhóm.',
    in: [slide('a', 'Lỗi trong 200 ảnh thiếu sáng', 0, 200, 5, 40), slide('b', 'Lỗi trong 800 ảnh đủ sáng', 0, 800, 5, 40)],
    run: ({ a, b }) => ({
      fig: T(['', 'Lỗi', 'Đúng', 'Tổng'], [['Thiếu sáng', vi(a), vi(200 - a), '200'], ['Đủ sáng', vi(b), vi(800 - b), '800'], ['Tổng', vi(a + b), vi(1000 - a - b), '1000']]),
      out: [['P(lỗi | thiếu sáng)', a / 200], ['P(lỗi)', (a + b) / 1000], ['P(thiếu sáng | lỗi)', a + b ? a / (a + b) : NaN]]
    }),
    steps: [['Biết ảnh thiếu sáng: chỉ nhìn hàng 200 ảnh. P(lỗi | thiếu sáng) = 40/200 = 20%.', 'r0'], ['Không biết gì thêm: mẫu số là 1.000. P(lỗi) = 80/1000 = 8%.', 'r2'], ['Biết ảnh bị lỗi: chỉ nhìn cột “Lỗi”. P(thiếu sáng | lỗi) = 40/80 = 50%.', 'c1'], ['Ba câu hỏi, ba mẫu số. Nhóm không có ảnh nào thì tỷ lệ có điều kiện không xác định.', '2.3']],
    guide: ['Hàng hoặc cột ứng với điều đã biết', 'Mẫu số là nhóm điều kiện, không phải luôn là 1.000', 'Xác định nhóm tham chiếu trước khi chia'],
    k: [0, 2],
    c: ['Vì sao P(lỗi | thiếu sáng) khác P(thiếu sáng | lỗi)?', 'Hai phép chia dùng hai nhóm điều kiện khác nhau', 'Vì tử số khác nhau', 'Vì 1.000 ảnh là mẫu nhỏ'],
    t: ['Đổi mục tiêu thành giảm nhiều lỗi nhất trong 1.000 ảnh. Cần biết thêm gì để chọn nhóm?', 'Chi phí và số lỗi giảm được khi cải thiện từng nhóm, vì hai nhóm có cùng số lỗi', 'Không cần gì thêm, nhóm có tỷ lệ cao hơn luôn giảm được nhiều lỗi hơn', 'Không cần gì thêm, nhóm có nhiều ảnh hơn luôn giảm được nhiều lỗi hơn'],
    limit: 'Điều kiện thống kê không tự chứng minh thiếu sáng là nguyên nhân.'
  },
  '1.7': {
    s: 'Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.',
    ask: 'Xác suất vẫn còn ít nhất một máy hoạt động là bao nhiêu? Nếu hai máy chung nguồn điện thì còn tính vậy được không?',
    pred: ['0,98, và chỉ đúng khi giả định độc lập còn đúng', '0,70 vì lấy 1 trừ 0,1 rồi trừ 0,2', '0,98 bất kể hai máy liên quan thế nào'],
    reveal: 'P(cả hai hỏng) = 0,1 × 0,2 = 0,02 nên còn ít nhất một máy: 0,98.',
    in: [slide('a', 'P(máy 1 hỏng) (%)', 0, 100, 5, 10), slide('b', 'P(máy 2 hỏng) (%)', 0, 100, 5, 20)],
    run: ({ a, b }) => {
      const [x, y] = [a / 100, b / 100];
      return {
        fig: T(['', 'Máy 2 hỏng', 'Máy 2 chạy'], [['Máy 1 hỏng', q(x * y), q(x * (1 - y))], ['Máy 1 chạy', q((1 - x) * y), q((1 - x) * (1 - y))]]),
        out: [['P(cả hai hỏng)', x * y], ['P(ít nhất một chạy)', 1 - x * y]]
      };
    },
    steps: [['Lập bảng 2×2 cho hai máy.', ''], ['Độc lập nên được nhân: P(cả hai hỏng) = 0,1 × 0,2 = 0,02.', '0.1'], ['Ba ô còn lại đều có ít nhất một máy chạy: 1 − 0,02 = 0,98.', '0.2 1.1 1.2'], ['Chung nguồn điện thì một sự cố làm cả hai hỏng cùng lúc: không còn được nhân. Xung khắc cũng không phải độc lập: biết một biến cố xảy ra thì biến cố kia không thể xảy ra.', '0.1']],
    guide: ['Ô “cả hai hỏng”', 'Nhân chỉ hợp lệ khi độc lập', 'Kiểm tra nguồn chung trước khi tin con số dự phòng'],
    k: [0, 1],
    c: ['Hai biến cố xung khắc cùng có xác suất dương thì có độc lập không?', 'Không, vì biết một cái xảy ra thì cái kia không thể xảy ra', 'Có, vì chúng không giao nhau', 'Tùy giá trị xác suất'],
    t: ['Trước khi công bố xác suất còn ít nhất một máy hoạt động, cần kiểm tra gì?', 'Hai máy có nguyên nhân hỏng chung không', 'Máy nào mua trước', 'Tổng hai xác suất hỏng'],
    limit: 'Không suy ra rủi ro an toàn thật từ giả định giả lập.'
  },
  '1.8': {
    s: 'Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).',
    ask: 'Tỷ lệ lỗi chung là bao nhiêu và mô hình nào đóng góp nhiều lỗi?',
    pred: ['3,4%; C lỗi cao nhất nhưng đóng góp ít nhất', 'Khoảng 5,3%, là trung bình cộng của ba tỷ lệ lỗi', 'C đóng góp phần lớn lỗi vì tỷ lệ 10%'],
    reveal: '0,012 + 0,012 + 0,010 = 0,034.',
    in: [slide('a', 'Tỷ trọng A (%)', 0, 100, 5, 60), slide('b', 'Tỷ trọng B (%)', 0, 100, 5, 30)],
    run: ({ a, b }) => {
      need(a + b <= 100, 'Tỷ trọng A + B không vượt 100% (phần còn lại là C).');
      const w = [a / 100, b / 100, (100 - a - b) / 100];
      const r = [0.02, 0.04, 0.1];
      const part = w.map((v, i) => v * r[i]);
      const total = sum(part);
      return {
        fig: T(['Mô hình', 'Tỷ trọng', 'Tỷ lệ lỗi', 'Đóng góp'], ['A', 'B', 'C'].map((n, i) => [n, vi(w[i]), vi(r[i]), q(part[i])]).concat([['Tổng', '1', '', q(total)]])),
        out: [['Đóng góp của C', part[2]], ['P(lỗi)', total], ['P(C | lỗi)', part[2] / total]]
      };
    },
    steps: [['Ba mô hình chia toàn bộ request thành ba phần rời nhau.', 'c1'], ['Đóng góp = tỷ trọng × tỷ lệ lỗi: 0,012; 0,012; 0,010. Chọn sửa mô hình nào trước còn cần chi phí sửa và mức lỗi giảm được.', '0.3 1.3 2.3'], ['Cộng theo phân hoạch: P(lỗi) = 0,034.', '3.3'], ['Đảo điều kiện: P(C | lỗi) = 0,010/0,034 ≈ 0,294, khác P(lỗi | C) = 0,10.', '2.2 2.3']],
    guide: ['Cột đóng góp chứ không chỉ cột tỷ lệ lỗi', 'Tổng lỗi là trung bình có trọng số', 'Ưu tiên sửa còn phụ thuộc chi phí và khả năng giảm lỗi'],
    k: [1, 2],
    c: ['Vì sao không lấy trung bình cộng ba tỷ lệ lỗi?', 'Ba mô hình nhận lượng request khác nhau', 'Vì tỷ lệ lỗi không cộng được bao giờ', 'Vì C quá cao'],
    t: ['Chọn mô hình để sửa trước cần thêm thông tin gì?', 'Chi phí sửa và mức lỗi giảm được', 'Tên mô hình', 'Chỉ tỷ lệ lỗi cao nhất'],
    limit: 'Đóng góp đổi khi tỷ trọng traffic đổi.'
  },
  '2.1': {
    s: 'Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).',
    ask: 'Một email bị gắn cờ thì khả năng thật sự là thư rác bao nhiêu?',
    pred: ['Khoảng 15%', 'Khoảng 90%', 'Khoảng 95%'],
    reveal: 'TP = 90, FP = 495 nên precision = 90/585 ≈ 15,38%.',
    in: [slide('r', 'Tỷ lệ nền (%)', 0, 100, 1, 1), slide('t', 'TPR (%)', 0, 100, 1, 90), slide('f', 'FPR (%)', 0, 100, 1, 5)],
    run: ({ r, t, f }) => {
      const spam = 100 * r; const ham = 10000 - spam;
      const tp = spam * t / 100; const fp = ham * f / 100;
      return {
        fig: T(['', 'Gắn cờ', 'Không gắn cờ', 'Tổng'], [['Rác', q(tp), q(spam - tp), vi(spam)], ['Thường', q(fp), q(ham - fp), vi(ham)], ['Tổng', q(tp + fp), q(10000 - tp - fp), '10000']]),
        out: [['TP', tp], ['FP', fp], ['Precision P(rác | cờ)', tp + fp ? tp / (tp + fp) : NaN], ['Accuracy', (tp + ham - fp) / 10000]]
      };
    },
    steps: [['Đếm theo tỷ lệ nền: 100 thư rác, 9.900 thư thường.', '0.3 1.3'], ['TPR 90% cho TP = 90, bỏ sót FN = 10.', '0.1 0.2'], ['FPR 5% trên 9.900 cho FP = 495, TN = 9.405.', '1.1 1.2'], ['Nhìn cột “Gắn cờ”: 90/(90 + 495) ≈ 15,38%, dù accuracy là 94,95%. Email bị gắn cờ cần được kiểm tra thêm trước khi xóa.', '2.1 0.1']],
    guide: ['Cột email bị gắn cờ', 'Tỷ lệ nền thấp làm cảnh báo giả áp đảo', 'Giảm FPR hoặc kiểm tra vòng hai trước khi xử lý'],
    k: [2, 3],
    c: ['Vì sao accuracy cao mà precision vẫn thấp?', 'Phần lớn accuracy đến từ thư thường được giữ đúng', 'Vì TPR thấp', 'Vì mẫu chỉ có 10.000 email'],
    t: ['Nên làm gì với email bị gắn cờ?', 'Kiểm tra thêm trước khi xóa', 'Xóa ngay vì bộ lọc đúng 90%', 'Bỏ bộ lọc vì precision thấp'],
    limit: 'Số giả lập; một cờ không kết luận được về một email cụ thể.'
  },
  '2.2': {
    s: 'X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.',
    ask: 'Đặt giới hạn retry bằng mấy thì ít nhất 80% request được phục vụ?',
    pred: ['Giới hạn 1', 'Giới hạn 0', 'Phải là 3'],
    reveal: 'F(1) = 0,50 + 0,30 = 0,80; P(X > 1) = 0,20.',
    in: [slide('k', 'Giới hạn retry k', 0, 3, 1, 1)],
    run: ({ k }) => {
      const p = [0.5, 0.3, 0.15, 0.05];
      const cdf = p.map((_, i) => sum(p.slice(0, i + 1)));
      return { fig: T(['x', 'P(X = x)', 'F(x) = P(X ≤ x)'], p.map((v, i) => [String(i), vi(v), q(cdf[i])])), out: [[`F(${k})`, cdf[k]], [`P(X > ${k})`, 1 - cdf[k]]] };
    },
    steps: [['PMF không âm và có tổng 1.', 'c1'], ['F(0) = 0,50: chưa đạt 80%.', '0.2'], ['F(1) = 0,50 + 0,30 = 0,80: vừa đạt.', '1.2'], ['Phần vượt ngưỡng P(X > 1) = 1 − F(1) = 0,20.', '2.1 3.1']],
    guide: ['Cột F cộng dồn', 'F nhảy đúng bằng P tại mỗi giá trị', 'Chọn k nhỏ nhất có F(k) đạt mục tiêu'],
    k: [0, 1],
    c: ['F(x) có giảm được khi x tăng không?', 'Không, vì chỉ cộng thêm xác suất không âm', 'Có, khi P nhỏ dần', 'Có, ở đuôi phân phối'],
    t: ['Mục tiêu phục vụ ít nhất 80% request thì chọn k nào nhỏ nhất?', 'k = 1', 'k = 0', 'k = 3'],
    limit: 'PMF ước lượng từ mẫu nhỏ dễ bỏ sót đuôi.'
  },
  '2.3': {
    s: 'Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].',
    ask: 'Tỷ lệ request vượt ngưỡng SLA 0,35 giây là bao nhiêu?',
    pred: ['Bằng 0,30', 'Bằng f(0,35) = 2', 'Bằng 0,35'],
    reveal: 'f = 2 trên miền; diện tích (0,5 − 0,35) × 2 = 0,30. P(X = 0,35) = 0.',
    in: [slide('c', 'Ngưỡng (giây)', 0, 0.5, 0.01, 0.35)],
    run: ({ c }) => ({
      fig: D('unif', [0, 0.5], 'Mật độ f(x) = 2 (1/giây)'),
      cut: `${c}:0.5`,
      out: [['Mật độ f', 2], [`P(X > ${vi(c)})`, (0.5 - c) / 0.5], [`F(${vi(c)})`, c / 0.5]]
    }),
    steps: [['Đều trên [0; 0,5] nên f = 1/0,5 = 2: mật độ lớn hơn 1 vẫn hợp lệ. Mọi kết quả phía sau đều dựa trên giả định phân phối đều này.', '0:0.5 f'], ['Toàn bộ diện tích = 0,5 × 2 = 1.', '0:0.5 S'], ['P(X > 0,35) = diện tích từ 0,35 đến 0,5 = 0,15 × 2 = 0,30.', '0.35:0.5 S'], ['Tại đúng một điểm diện tích bằng 0 nên P(X = 0,35) = 0.', '0.35:0.35']],
    guide: ['Vùng tô bên phải ngưỡng', 'Xác suất là diện tích, không phải chiều cao', 'So diện tích đuôi với mức SLA cho phép'],
    k: [1, 2],
    c: ['Vì sao f = 2 không vi phạm xác suất ≤ 1?', 'f là mật độ; xác suất là diện tích và tổng bằng 1', 'Vì đơn vị là giây', 'Vì x nhỏ hơn 1'],
    t: ['Kết luận về tỷ lệ request vượt ngưỡng SLA phụ thuộc điều gì?', 'Giả định phân phối đều khớp dữ liệu', 'Số chữ số thập phân', 'Đơn vị của trục y'],
    limit: 'Không áp phân phối đều cho hệ thật khi chưa kiểm độ phù hợp.'
  },
  '2.4': {
    s: '100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.',
    ask: 'Có nên theo dõi độ trễ và lỗi cùng nhau không? Tỷ lệ vừa chậm vừa lỗi là bao nhiêu?',
    pred: ['P(chậm và lỗi) = 0,2, phải đọc từ ô chung', 'Chỉ cần nhân hai biên 0,5 × 0,3', 'Bằng P(lỗi) = 0,3'],
    reveal: 'Ô (chậm, lỗi) = 20/100 = 0,2; 0,5 × 0,3 = 0,15 khác 0,2.',
    in: [slide('e', 'Số lỗi trong 50 request chậm', 0, 50, 1, 20)],
    run: ({ e }) => ({
      fig: T(['', 'Thành công', 'Lỗi', 'Biên hàng'], [['Nhanh', '40', '10', q(0.5)], ['Chậm', vi(50 - e), vi(e), q(0.5)], ['Biên cột', q((90 - e) / 100), q((10 + e) / 100), '1']]),
      out: [['P(chậm, lỗi)', e / 100], ['P(lỗi)', (10 + e) / 100], ['P(chậm)·P(lỗi)', 0.5 * (10 + e) / 100]]
    }),
    steps: [['Mỗi request nằm đúng một ô.', '0.1 0.2 1.1 1.2'], ['Cộng hàng cho biên tốc độ: 0,5 và 0,5.', '0.3 1.3'], ['Cộng cột cho biên kết quả: 0,7 và 0,3.', '2.1 2.2'], ['Ô chung P(chậm, lỗi) = 0,2, lớn hơn tích hai biên 0,15. Hai báo cáo biên riêng lẻ không cho biết ô này; cần dữ liệu ghép theo từng request.', '1.2']],
    guide: ['Ô giao và hai biên', 'Hai biên không đủ để suy ra ô giao', 'Ghi độ trễ và lỗi trên cùng một request'],
    k: [0, 1],
    c: ['Hai bảng có cùng biên thì ô giao có chắc giống nhau không?', 'Không, ô giao còn phụ thuộc mối liên hệ', 'Có, biên quyết định mọi ô', 'Có, nếu tổng là 100'],
    t: ['Hai báo cáo riêng về độ trễ và về lỗi có đủ để biết liên hệ không?', 'Không, cần dữ liệu ghép theo từng request', 'Đủ, chỉ cần nhân', 'Đủ, chỉ cần cộng'],
    limit: 'Không suy liên hệ từ hai báo cáo riêng.'
  },
  '2.5': {
    s: '100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.',
    ask: 'Có đáng phân nhóm theo loại mạng để điều tra lỗi không?',
    pred: ['Có: tỷ lệ lỗi di động cao hơn hẳn WiFi', 'Không: tỷ lệ lỗi chung 0,4 đã đủ', 'Không: hai nhóm cùng 50 request'],
    reveal: 'P(lỗi | WiFi) = 0,28; P(lỗi | di động) = 0,52.',
    in: [slide('w', 'Lỗi trong 50 request WiFi', 0, 50, 1, 14), slide('m', 'Lỗi trong 50 request di động', 0, 50, 1, 26)],
    run: ({ w, m }) => ({
      fig: B([['P(lỗi | WiFi)', w / 50, true], ['P(lỗi | di động)', m / 50, true], ['P(lỗi) chung', (w + m) / 100, true]], 1),
      out: [['P(lỗi | WiFi)', w / 50], ['P(lỗi | di động)', m / 50], ['P(di động, lỗi)', m / 100], ['P(di động)·P(lỗi)', 0.5 * (w + m) / 100]]
    }),
    steps: [['Trong riêng nhóm WiFi: 14/50 = 0,28.', '0'], ['Trong riêng nhóm di động: 26/50 = 0,52.', '1'], ['Gộp lại: P(lỗi) = 40/100 = 0,40.', '2'], ['P(di động, lỗi) = 0,26 khác 0,5 × 0,4 = 0,20: trong mẫu này hai biến không độc lập.', '1 2']],
    guide: ['Hai thanh theo điều kiện so với thanh chung', 'Độc lập thì ba thanh bằng nhau', 'Điều tra mạng di động trước, chưa kết luận nguyên nhân'],
    k: [0, 1],
    c: ['Biến độc lập thì phân phối có điều kiện thế nào?', 'Bằng phân phối biên ở mọi điều kiện', 'Bằng 0,5', 'Khác nhau giữa các nhóm'],
    t: ['Tỷ lệ lỗi của hai loại mạng chênh nhau rõ. Nên làm gì tiếp?', 'Khảo sát thêm theo loại mạng', 'Kết luận mạng di động gây lỗi', 'Bỏ request di động khỏi dữ liệu'],
    limit: 'Mẫu quan sát không chứng minh độc lập hay nhân quả ở tổng thể.'
  }
};
