/**
 * 04I · Dữ liệu phần tự dựng của 42 bài. Phương án đầu tiên của mỗi câu chọn là phương án đúng.
 * `v` là đại lượng [tên, giá trị]; `f` là một cách làm chuẩn; `wrongs` là hai ngộ nhận [biểu thức, phản hồi].
 */
const MATH = 'Suy luận toán học từ giả thiết của đề.';
const MODEL = 'Suy luận trong mô hình giả định; công thức chỉ đúng khi giả định đúng.';
const RULE = 'Dựng quy tắc quyết định, không có công thức để thay số.';

const pick = (t, ask, right, wrong1, wrong2, hint, story) => ({ t, ask, options: [right, wrong1, wrong2].filter(Boolean), hint, ...(story ? { story } : {}) });
const build = (t, ask, v, f, wrongs, hint, why, extra = {}) => ({ t, ask, v, f, wrongs, hint, why, ...extra });

/** Khung chung: gọi tên → dựng → đổi điều kiện → dựng lại số mới (giấu cách làm cho tới khi thử). */
const lesson = ({ title, kind = MATH, story, name, ask, v, f, wrongs, hint, why, change, story2, v2, k, req, recall }) => ({
  title, kind, story,
  recall: recall || build('Nhớ lại', `${ask} (dựng độc lập trên tình huống mới, không nhìn công thức)`, v2, f, wrongs, hint, why, { k, req, story: story2 }),
  steps: [
    pick('Gọi tên', ...name, hint),
    build('Dựng', ask, v, f, wrongs, hint, why, { k, req }),
    pick('Đổi điều kiện', ...change, hint),
    build('Số mới', `${ask} (tự dựng lại, không nhìn bước trước)`, v2, f, wrongs, hint, why, { k, req, story: story2 })
  ]
});
/** Bài khái niệm: ba quyết định rồi áp dụng ở tình huống mới. */
const rule = ({ title, story, name, act, change, story2, again, recall }) => ({
  title, kind: RULE, story,
  recall: recall || pick('Nhớ lại', ...again, story2),
  steps: [pick('Gọi tên', ...name), pick('Dựng quy tắc', ...act), pick('Đổi điều kiện', ...change), pick('Tình huống mới', ...again, story2)]
});

const orders = 'Cửa hàng có 1.000 đơn: 700 trả trước (10% hủy) và 300 trả khi nhận (25% hủy). Chọn đều một đơn, gọi T là trả trước, H là hủy.';
const counts = { n: ['tổng số đơn', 1000], t: ['đơn trả trước', 700], h: ['đơn trả trước và hủy', 70], c: ['đơn trả khi nhận', 300], d: ['đơn khi nhận và hủy', 75] };

export const N_SPECS = {
  '1.1': {
    title: 'bốn kết quả, trọng số và biến cố “hủy”', kind: MODEL, story: orders,
    recall: build('Nhớ lại',
      'Xác suất một đơn được chọn ngẫu nhiên trong 2.000 đơn vừa trả trước vừa bị hủy là bao nhiêu? (Tự dựng từ đại lượng hoặc nhập phân số / số thập phân / phần trăm).',
      { n: ['tổng số đơn', 2000], t: ['đơn trả trước', 1200], h: ['đơn trả trước và hủy', 180], c: ['đơn trả khi nhận', 800], d: ['đơn khi nhận và hủy', 200] },
      't/n*h/t',
      [['h/t', '180/1.200 = 15% là tỷ lệ hủy TRONG nhóm trả trước, không phải trên toàn bộ 2.000 đơn (9%).'], ['(h+d)/n', '380/2.000 = 19% là xác suất hủy chung của cả cửa hàng, không phải riêng lá trả trước và hủy.']],
      'Phân biệt hai mẫu số: 180 đơn vừa trả trước vừa hủy tính trên toàn bộ 2.000 đơn (khác với 180/1.200 = 15% trong nhóm trả trước).',
      '180/2.000 = (1.200/2.000) × (180/1.200) = 0,09 (9%), khác hẳn 15% trong nhóm trả trước.',
      { req: ['t', 'n', 'h'], story: 'Tình huống mới (Nhớ lại): Tháng sau cửa hàng có 2.000 đơn, gồm 1.200 đơn trả trước (trong đó 180 đơn vừa trả trước vừa hủy) và 800 đơn trả khi nhận (200 đơn hủy). Chọn đều một đơn trong 2.000 đơn.' }),
    steps: [
      pick('Phép thử', 'Khi chọn đều một đơn, mỗi lần thử cần ghi gì để trả lời được câu hỏi về cách trả và hủy?',
        ['Cặp (cách trả tiền, trạng thái hủy)', 'Mã đơn chỉ ra đơn nào; kết quả mô hình đang ghi là cặp thuộc tính.'],
        ['Chỉ mã đơn', 'Mã đơn xác định một đơn, nhưng mô hình đang hỏi thuộc tính của đơn đó.'], ['Chỉ trạng thái hủy', 'Bỏ cách trả tiền thì không tách được hai nhóm.'], 'Hai thông tin đề yêu cầu ghi là gì?'),
      pick('Không gian mẫu', 'Danh sách nào là không gian mẫu Ω (tập mọi kết quả ω)?',
        ['{(trước, hủy), (trước, không hủy), (nhận, hủy), (nhận, không hủy)}', 'Đủ bốn cặp, mỗi đơn đi đúng một đường.'],
        ['{(trước, hủy), (nhận, hủy)}', 'Thiếu hai lá “không hủy”: đơn không hủy sẽ không có chỗ.'], ['{(trước, hủy), (trước, hủy), (trước, không hủy), (nhận, hủy), (nhận, không hủy)}', 'Lặp một lá làm đơn đó bị đếm hai lần.'], 'Mỗi nhánh cách trả tách đúng hai trạng thái.'),
      pick('Biến cố', 'Biến cố H “đơn bị hủy” gồm những lá nào?',
        ['(trước, hủy) và (nhận, hủy)', 'Hai lá rời nhau, không sót, không đếm trùng. Hai lá nhưng là 70 + 75 = 145 đơn.'],
        ['Chỉ (trước, hủy)', 'Đơn trả khi nhận bị hủy cũng là đơn hủy.'], ['Cả bốn lá', 'Đó là Ω, gồm cả đơn không hủy.'], 'Lá nào có chữ “hủy” mà không phải “không hủy”?'),
      pick('Trọng số', 'Giữ nguyên 70 đơn trả trước bị hủy. Con số 7% lấy mẫu số nào?',
        ['1.000 đơn toàn cửa hàng', '70/1.000 = 7% là xác suất của lá. 70/700 = 10% là tỷ lệ trong nhóm trả trước.'],
        ['700 đơn trả trước', 'Chia cho 700 ra 10%, là tỷ lệ trong nhóm, không phải 7%.'], ['145 đơn hủy', 'Chia cho 145 là hỏi trong các đơn hủy.'], '70 chia cho số nào thì được 0,07?'),
      build('Tự dựng', 'Dựng xác suất đơn vừa trả trước vừa hủy dọc theo đường trên cây: ghép phần trả trước trong cửa hàng với tỷ lệ hủy trong nhóm đó.', counts, 't/n*h/t',
        [['h/t', 'Đây là tỷ lệ hủy TRONG nhóm trả trước, chưa ghép với tỷ trọng nhóm trả trước trong cửa hàng.'], ['t/n+h/t', 'Hai bước nối tiếp trên cùng một đường không ghép bằng phép cộng.']],
        'P(T) = t/n, P(H|T) = h/t. Ghép hai tỷ số dọc theo một nhánh của cây.', 'Số t = 700 ở tử và mẫu triệt tiêu vì t khác 0, còn h/n = 70/1.000 = 7%. Tổng quát: P(T∩H) = P(T)·P(H|T) khi P(T) > 0.', { req: ['t', 'n', 'h'] }),
      build('Tổng hợp', 'Dựng xác suất một đơn bất kỳ bị hủy từ hai lá hủy.', counts, '(h+d)/n',
        [['h/t+d/c', '10% và 25% thuộc hai mẫu số khác nhau, không cộng thẳng.'], ['(h/t+d/c)/2', 'Trung bình đơn giản coi hai nhóm đông bằng nhau; ở đây là 700 và 300.']],
        'Cộng số đơn (hoặc xác suất) của hai lá rời nhau.', 'Hai lá rời nhau nên cộng được: 0,07 + 0,075 = 0,145. Nhóm trả khi nhận có nhiều hơn 5 đơn hủy.', { req: ['h', 'd', 'n'], k: [2] }),
      pick('Phản ví dụ', 'Giả định khác: bốn nhóm đông bằng nhau, mỗi nhóm 250 đơn. Khi đó xác suất hủy là bao nhiêu và vì sao?',
        ['50%, vì lúc này các kết quả đồng khả năng nên đếm 2 lá trên 4 là đúng', 'Giả định làm điều kiện của công thức đếm được thỏa mãn. Dữ liệu gốc vẫn cho 14,5%.'],
        ['14,5%, vì vẫn là cửa hàng đó', 'Đã đổi giả định thì mô hình khác; 14,5% thuộc dữ liệu gốc.'], ['25%, vì mỗi lá 1/4', '25% là một lá; biến cố hủy còn một lá nữa.'], 'Đếm xem biến cố hủy gồm mấy lá khi mỗi lá 1/4.'),
      build('Dựng lại', 'Đổi trả trước thành 80% (800 đơn), giữ tổng 1.000 và hai tỷ lệ hủy. Dựng xác suất hủy.',
        { w: ['tỷ trọng trả trước', 0.8], a: ['tỷ lệ hủy của đơn trả trước', 0.1], b: ['tỷ lệ hủy của đơn trả khi nhận', 0.25] }, 'w*a+(1-w)*b',
        [['(a+b)/2', 'Trung bình này không dùng tỷ trọng 80% nên không đổi khi cơ cấu đổi.'], ['w*a', 'Mới được một lá; còn đơn trả khi nhận bị hủy.']],
        'Phần trả khi nhận là 1 − w. Mỗi đường một tích, rồi cộng.', '80 + 50 = 130 đơn hủy, tức 13%. Giảm so với 14,5% vì tỷ trọng chuyển sang nhóm ít hủy hơn.', { k: [1, 2], story: 'Dữ liệu đã đổi: trả trước chiếm 80%, tỷ lệ hủy trong từng nhóm giữ 10% và 25%.' })
    ]
  },
  '1.2': lesson({
    title: 'đếm mỗi người đúng một lần', story: 'Lớp 60 người đặt suất ăn: danh sách AI có 30 tên, danh sách Web có 25 tên, 12 người có tên ở cả hai. Mỗi thành viên nhận một suất.',
    name: ['Nhóm nào bị đếm hai lần khi cộng 30 + 25?', ['12 bạn ở cả hai CLB', 'Họ có tên trong cả hai danh sách.'], ['Bạn không ở CLB nào', 'Họ không có trong danh sách nào nên không được đếm lần nào.'], ['30 bạn CLB AI', 'Chỉ phần chung trong đó mới bị lặp.']],
    ask: 'Dựng số suất cần đặt, tức số người ở ít nhất một CLB.', v: { a: ['CLB AI', 30], b: ['CLB Web', 25], j: ['cả hai', 12] }, f: 'a+b-j',
    wrongs: [['a+b', 'Phần chung đang được đếm hai lần.'], ['a+b-2*j', 'Trừ hai lần là bỏ hẳn nhóm chung; đây là số bạn chỉ ở đúng một CLB.']], k: [2],
    hint: 'Cộng hai danh sách rồi trả lại số tên bị lặp.', why: 'Mỗi người trong phần chung bị cộng hai lần nên trừ đúng một lần.',
    change: ['Nếu hai CLB không có bạn chung thì sao?', ['Cộng thẳng được vì phần giao bằng 0', 'Không ai có tên hai lần: 30 + 25 = 55 người. Hai biến cố không thể cùng xảy ra gọi là xung khắc, khi đó P(A∪B) = P(A) + P(B); học kỹ ở bài 1.5. Quay lại đề gốc có 12 người chung thì vẫn phải trừ 12.'], ['Vẫn phải trừ 12', 'Không còn ai ở cả hai thì không có gì để trừ.'], ['Không tính được hợp', 'Vẫn tính được, còn đơn giản hơn.']],
    story2: 'Đổi dữ kiện: lớp 60 người, danh sách AI 30 tên, danh sách Web 25 tên, nhưng có 20 người ở cả hai (đề gốc là 12).', v2: { a: ['CLB AI', 30], b: ['CLB Web', 25], j: ['cả hai', 20] }
  }),
  '1.3': lesson({
    title: 'chọn có vai và không vai', story: 'Đội 8 người, chọn 3 người khác nhau nhận ba vai: trưởng nhóm, ghi lỗi, xác nhận.',
    name: ['Đổi chỗ hai người giữa hai vai thì được gì?', ['Một phương án phân vai khác', 'Ai làm việc gì đã đổi.'], ['Vẫn là phương án cũ', 'Chỉ đúng khi không phân vai.'], ['Một đội khác người', 'Ba người vẫn thế.']],
    ask: 'Dựng số cách phân ba vai.', v: { n: ['số người', 8] }, f: 'n*(n-1)*(n-2)',
    wrongs: [['n*n*n', 'Cách này cho một người nhận nhiều vai.'], ['n*(n-1)*(n-2)/6', 'Chia 6 là bỏ vai: các cách đổi vai bị gộp làm một.']], k: [1, 2, 3, 6],
    hint: 'Vai thứ nhất có n lựa chọn, vai sau bớt đi người đã nhận.', why: 'Quy tắc nhân với số lựa chọn giảm dần: 8 × 7 × 6.',
    change: ['Bỏ vai, chỉ cần biết ba người nào. Làm gì với 8×7×6?', ['Chia cho 3! = 6 vì mỗi nhóm bị tính 6 lần', '336/6 = 56 nhóm.'], ['Chia cho 3', 'Ba người đổi chỗ được 6 kiểu, không phải 3.'], ['Giữ nguyên 336', 'Khi đó mỗi nhóm vẫn bị đếm 6 lần.']],
    story2: 'Một đội khác có 6 người, chọn 3 người khác nhau nhận ba vai: trưởng nhóm, ghi lỗi, xác nhận.', v2: { n: ['số người', 6] }
  }),
  '1.4': lesson({
    title: 'tần suất và trọng số', kind: 'Mô phỏng và quan sát: tần suất hữu hạn không bắt buộc bằng xác suất.', story: 'Vòng quay có ô A chiếm một nửa. Quay 10 lượt, trúng A 5 lượt.',
    name: ['Số 5/10 là gì?', ['Tần suất quan sát của lần thử này', 'Nó đến từ 10 lượt đã quay.'], ['Xác suất do mô hình quy định', 'Mô hình quy định bằng diện tích ô, không phải bằng số lượt vừa quay.'], ['Bảo đảm cho 10 lượt sau', 'Lượt sau có thể ra khác.']],
    ask: 'Dựng tần suất trúng ô A.', v: { h: ['số lượt trúng A', 5], n: ['số lượt quay', 10] }, f: 'h/n',
    wrongs: [['h/(n-h)', 'Đây là tỷ số trúng so với trượt, mẫu số thiếu các lượt trúng.'], ['n/h', 'Bị lật: số lượt trúng phải ở trên.']],
    hint: 'Phần được xét chia cho tất cả lượt.', why: 'Tần suất = số lần biến cố xảy ra chia số lần thử.',
    change: ['Quay 10 lượt được 7 lượt A dù ô A chiếm một nửa. Kết luận nào hợp lý?', ['Vẫn có thể xảy ra; quay nhiều hơn thì tần suất thường gần 0,5 hơn', 'Luật số lớn nói về xu hướng dài hạn.'], ['Vòng quay chắc chắn bị lệch', '10 lượt chưa đủ để kết luận.'], ['Ba lượt sau sẽ bù lại cho B', 'Các lượt không nhớ nhau.']],
    story2: 'Vòng quay có ô A chiếm một nửa. Quay 100 lượt, trúng A 37 lượt.', v2: { h: ['số lượt trúng A', 37], n: ['số lượt quay', 100] }
  }),
  '1.5': lesson({
    title: 'ít nhất một loại lỗi', story: '100 yêu cầu: 30 bị chậm, 20 sai dữ liệu, 8 bị cả hai.',
    name: ['Vùng tô cho “chậm hoặc sai” gồm gì?', ['Chỉ chậm, chỉ sai và cả hai', 'Ba vùng rời nhau.'], ['Chỉ chậm và chỉ sai', 'Yêu cầu bị cả hai cũng thuộc “chậm hoặc sai”.'], ['Chỉ phần cả hai', 'Đó là “chậm và sai”.']],
    ask: 'Dựng xác suất gặp ít nhất một lỗi.', v: { a: ['bị chậm', 30], b: ['sai dữ liệu', 20], j: ['cả hai', 8], n: ['tổng yêu cầu', 100] }, f: '(a+b-j)/n',
    wrongs: [['(a+b)/n', '8 yêu cầu bị cả hai đang được đếm hai lần.'], ['j/n', 'Đây là xác suất bị CẢ HAI.']],
    hint: 'Đếm đúng số yêu cầu có lỗi rồi chia cho tổng.', why: '(30 + 20 − 8)/100 = 0,42.',
    change: ['Xác suất KHÔNG gặp lỗi nào tính thế nào?', ['1 trừ xác suất gặp ít nhất một lỗi', 'Biến cố đối: 1 − 0,42 = 0,58.'], ['1 trừ xác suất gặp cả hai', 'Đối của “cả hai” còn chứa yêu cầu có một lỗi.'], ['Cộng hai tỷ lệ không lỗi', 'Cộng như vậy vượt quá 1.']],
    story2: '100 yêu cầu: 25 bị chậm, 15 sai dữ liệu, 5 bị cả hai.', v2: { a: ['bị chậm', 25], b: ['sai dữ liệu', 15], j: ['cả hai', 5], n: ['tổng yêu cầu', 100] }
  }),
  '1.6': lesson({
    title: 'tỷ lệ trong nhóm đã lọc', story: '200 thư, bộ lọc gắn cờ 50 thư, trong đó 45 thư là rác. Không cho biết tổng số thư rác.',
    name: ['“Trong các thư bị gắn cờ” làm mẫu số là gì?', ['Số thư bị gắn cờ', 'Điều kiện đã biết thu hẹp nhóm xét.'], ['Toàn bộ 200 thư', 'Đã biết thư có cờ thì thư không cờ bị loại.'], ['Số thư rác', 'Đó là chiều ngược lại.']],
    ask: 'Dựng P(rác | có cờ).', v: { j: ['rác và có cờ', 45], c: ['thư có cờ', 50], n: ['tổng thư', 200] }, f: 'j/c',
    wrongs: [['j/n', 'Đây là xác suất vừa rác vừa có cờ trên toàn bộ thư.'], ['c/n', 'Đây là tỷ lệ thư bị gắn cờ.']],
    hint: 'Lọc bảng còn hàng “có cờ” rồi mới tính tỷ lệ.', why: 'P(A|B) = P(A∩B)/P(B), ở dạng số đếm là 45/50.',
    change: ['Có tính được P(có cờ | rác) không?', ['Chưa, vì thiếu tổng số thư rác', 'Muốn đảo chiều phải biết mẫu số của chiều kia.'], ['Có, cũng bằng 45/50', 'Hai chiều có mẫu số khác nhau.'], ['Có, bằng 45/200', '45/200 là xác suất giao.']],
    story2: 'Ngày khác: 30 thư bị gắn cờ, 18 trong đó là rác, tổng 150 thư.', v2: { j: ['rác và có cờ', 18], c: ['thư có cờ', 30], n: ['tổng thư', 150] }
  }),
  '1.7': lesson({
    title: 'biết A có đổi xác suất B không', story: '100 người dùng: 50 dùng điện thoại, 40 đã mua; 20 người vừa dùng điện thoại vừa mua.',
    name: ['Muốn biết “điện thoại” có đổi khả năng mua, so hai số nào?', ['P(mua | điện thoại) với P(mua)', 'So tỷ lệ trong nhóm với tỷ lệ chung.'], ['P(mua) với P(điện thoại)', 'Hai tỷ lệ này không nói gì về liên hệ.'], ['Kiểm xem giao có bằng 0', 'Đó là xung khắc, khác độc lập.']],
    ask: 'Dựng P(mua | điện thoại).', v: { j: ['điện thoại và mua', 20], a: ['dùng điện thoại', 50], b: ['đã mua', 40], n: ['tổng người', 100] }, f: 'j/a',
    wrongs: [['j/n', 'Đây là xác suất vừa điện thoại vừa mua.'], ['j/b', 'Đây là tỷ lệ dùng điện thoại trong người mua, chiều ngược.']],
    hint: 'Nhóm đã biết là người dùng điện thoại.', why: '20/50 = 0,4 bằng 40/100, nên trong dữ liệu này hai biến cố độc lập dù giao khác 0.',
    change: ['Độc lập có nghĩa hai biến cố không thể cùng xảy ra không?', ['Không; giao vẫn dương, bằng tích hai xác suất', '0,5 × 0,4 = 0,2.'], ['Có', 'Đó là xung khắc; biết A thì B chắc chắn không xảy ra, tức là phụ thuộc.'], ['Chỉ khi hai tỷ lệ bằng nhau', 'Không cần hai tỷ lệ bằng nhau.']],
    story2: 'Khảo sát khác, 100 người dùng: 60 người dùng điện thoại, 40 người đã mua; 30 người vừa dùng điện thoại vừa mua.', v2: { j: ['điện thoại và mua', 30], a: ['dùng điện thoại', 60], b: ['đã mua', 40], n: ['tổng người', 100] }
  }),
  '1.8': lesson({
    title: 'gộp lỗi từ hai xưởng', kind: MODEL, story: 'Xưởng A làm 60% sản phẩm (2% lỗi), xưởng B làm 40% (5% lỗi). Mỗi sản phẩm thuộc đúng một xưởng.',
    name: ['Vì sao được cộng hai đường lỗi?', ['Hai xưởng rời nhau và phủ hết sản phẩm', 'Đó là một phân hoạch.'], ['Vì hai tỷ lệ lỗi nhỏ', 'Độ lớn không quyết định.'], ['Vì hai xưởng độc lập', 'Độc lập không phải điều kiện ở đây.']],
    ask: 'Dựng xác suất một sản phẩm bất kỳ bị lỗi.', v: { wa: ['phần của A', 0.6], pa: ['lỗi trong A', 0.02], wb: ['phần của B', 0.4], pb: ['lỗi trong B', 0.05] }, f: 'wa*pa+wb*pb',
    wrongs: [['pa+pb', 'Cộng hai tỷ lệ của hai mẫu số khác nhau.'], ['(pa+pb)/2', 'Trung bình này coi hai xưởng làm bằng nhau.']], k: [2],
    hint: 'Mỗi đường: phần của xưởng nhân tỷ lệ lỗi trong xưởng.', why: 'Trên 1.000 sản phẩm: 12 + 20 = 32 lỗi, tức 3,2%.',
    change: ['Chuyển bớt việc sang xưởng B thì tỷ lệ lỗi chung ra sao?', ['Tăng, vì B lỗi nhiều hơn', 'Trọng số của tỷ lệ cao tăng.'], ['Không đổi vì tỷ lệ từng xưởng giữ nguyên', 'Tỷ lệ chung còn phụ thuộc trọng số.'], ['Giảm', 'B có tỷ lệ lỗi cao hơn A.']],
    story2: 'Xưởng A làm 30% sản phẩm (2% lỗi), xưởng B làm 70% (5% lỗi). Mỗi sản phẩm thuộc đúng một xưởng.', v2: { wa: ['phần của A', 0.3], pa: ['lỗi trong A', 0.02], wb: ['phần của B', 0.7], pb: ['lỗi trong B', 0.05] }
  }),
  '2.1': lesson({
    title: 'đảo chiều một cảnh báo (Bayes từ bảng 10.000 email)', story: '10.000 email giả lập có 1% thư rác (100 thư). Bộ lọc gắn cờ đúng 90% thư rác (90 thư) và gắn cờ nhầm 5% thư thường (495 trong 9.900 thư), tổng 585 thư bị gắn cờ.',
    name: ['Đã thấy email bị gắn cờ, mẫu số là gì?', ['585 email bị gắn cờ (90 rác + 495 thường)', 'Điều đã biết là email có cờ nên chỉ xét cột bị gắn cờ.'], ['100 thư rác (cho ra 90%)', 'Giữ tử số 90 nhưng chia 100 là chiều ngược P(gắn cờ | rác).'], ['9.900 thư thường (cho ra 95% không gắn cờ)', '95% là tỷ lệ thư thường không bị gắn cờ, không trả lời câu hỏi về thư đã bị gắn cờ.']],
    ask: 'Dựng P(rác | bị gắn cờ).', v: { tp: ['rác bị gắn cờ', 90], fp: ['thường bị gắn nhầm', 495], g: ['tổng thư rác', 100], n: ['tổng email', 10000] }, f: 'tp/(tp+fp)',
    wrongs: [['tp/g', 'Đây là tỷ lệ bắt đúng thư rác TPR = 90/100 = 90%, chiều ngược lại.'], ['tp/n', 'Đây là xác suất vừa là rác vừa bị gắn cờ trên toàn bộ 10.000 email.']],
    hint: 'Gom mọi email bị gắn cờ (90 + 495 = 585), rồi lấy phần thư rác chia cho tổng đó.', why: '90/585 ≈ 15,38%, khác xa 90%, vì 9.900 thư thường rất đông nên 5% báo nhầm tạo tới 495 cờ giả.',
    change: ['Tỷ lệ nền thư rác tăng từ 1% lên 10%, TPR = 90% và FPR = 5% giữ nguyên. P(rác | gắn cờ) ra sao?', ['Tăng mạnh lên 66,67% (900/1.350), vì số báo đúng tăng còn số báo nhầm giảm', 'Tỷ lệ nền cao kéo xác suất hậu nghiệm lên nhanh.'], ['Giữ nguyên 15,38% vì bộ lọc không đổi', 'Xác suất hậu nghiệm phụ thuộc cả tỷ lệ nền.'], ['Giảm xuống', 'Nhiều thư rác hơn làm số báo đúng tăng mạnh.']],
    story2: '1.000 giao dịch, trong đó 10 gian lận. Máy báo đúng 9 giao dịch gian lận và báo nhầm 90 giao dịch thường. Chọn đều một giao dịch đã bị báo.', v2: { tp: ['báo đúng', 9], fp: ['báo nhầm', 90], g: ['giao dịch gian lận', 10], n: ['tổng giao dịch', 1000] }
  }),
  '2.2': lesson({
    title: 'từ chuỗi kết quả sang biến ngẫu nhiên', kind: MODEL, story: 'Gửi một yêu cầu hai lần độc lập, mỗi lần thành công với xác suất 0,5. X là số lần thành công.',
    name: ['Những chuỗi nào cho X = 1?', ['Thành–bại và bại–thành', 'Hai chuỗi khác nhau cùng ánh xạ về số 1.'], ['Chỉ thành–bại', 'Thứ tự ngược lại cũng có đúng một lần thành công.'], ['Thành–thành', 'Chuỗi đó cho X = 2.']],
    ask: 'Dựng P(X = 1).', v: { p: ['xác suất thành công', 0.5] }, f: 'p*(1-p)+(1-p)*p', k: [1, 2, 3],
    wrongs: [['p*(1-p)', 'Mới tính một trong hai chuỗi.'], ['1/3', 'X có ba giá trị nhưng chúng không đồng khả năng.']], req: ['p'],
    hint: 'Tính từng chuỗi cho X = 1 rồi cộng.', why: '2 × 0,5 × 0,5 = 0,5.',
    change: ['p = 0,5 thì X = 0, 1, 2 có chia đều không?', ['Không: 0,25; 0,5; 0,25', 'Khối lượng phụ thuộc số chuỗi và p.'], ['Có, mỗi giá trị 1/3', 'Số giá trị không quyết định xác suất.'], ['Có, vì hai lần độc lập', 'Độc lập cho phép nhân, không làm đều.']],
    story2: 'Thử hai lần độc lập, mỗi lần thành công với xác suất 0,3. X là số lần thành công.', v2: { p: ['xác suất thành công', 0.3] }
  }),
  '2.3': lesson({
    title: 'xác suất là diện tích', kind: MODEL, story: 'Thời gian chờ X phân phối đều trên [0, 10] phút.',
    name: ['P(X = 3) bằng bao nhiêu?', ['0, vì một điểm không có bề rộng', 'Diện tích của đoạn rộng 0 bằng 0.'], ['1/10, bằng chiều cao mật độ', 'Mật độ không phải xác suất.'], ['3/10', 'Đó là P(X ≤ 3).']],
    ask: 'Dựng P(a ≤ X ≤ b).', v: { a: ['cận dưới', 0], b: ['cận trên', 3], L: ['độ dài miền', 10] }, f: '(b-a)/L', req: ['b', 'L'],
    wrongs: [['b-a', 'Đây là độ dài đoạn, chưa nhân mật độ 1/L.'], ['1/L', 'Đây là chiều cao mật độ.']], k: [1],
    hint: 'Bề rộng đoạn nhân chiều cao 1/L.', why: 'Diện tích hình chữ nhật: (3 − 0) × 1/10 = 0,3.',
    change: ['Đổi “≤” thành “<” thì xác suất thế nào?', ['Không đổi, vì thêm bớt một điểm không đổi diện tích', 'Đúng cho biến liên tục.'], ['Giảm một chút', 'Một điểm có xác suất 0.'], ['Bằng 0', 'Đoạn vẫn rộng.']],
    story2: 'Thời gian chờ X phân phối đều trên [0, 10] phút. Xét khoảng từ 2 đến 7 phút.', v2: { a: ['cận dưới', 2], b: ['cận trên', 7], L: ['độ dài miền', 10] }
  }),
  '2.4': lesson({
    title: 'cộng ô để ra lề', story: '100 khách: 10 dùng mobile và mua, 30 dùng desktop và mua.',
    name: ['Phân phối biên “mua” lấy từ đâu?', ['Cộng mọi ô có “mua”, qua cả hai thiết bị', 'Lề là tổng theo biến còn lại.'], ['Chỉ ô mobile–mua', 'Đó là một xác suất đồng thời.'], ['Ô lớn nhất', 'Lề là tổng, không phải lớn nhất.']],
    ask: 'Dựng P(mua).', v: { m: ['mobile và mua', 10], d: ['desktop và mua', 30], n: ['tổng khách', 100] }, f: '(m+d)/n',
    wrongs: [['m/n', 'Mới có ô mobile.'], ['m/(m+d)', 'Đây là tỷ lệ mobile trong người mua.']],
    hint: 'Cộng theo cột “mua”, rồi chia cho tổng.', why: '(10 + 30)/100 = 0,4; riêng mobile–mua là 0,1.',
    change: ['Biết hai phân phối lề có suy được từng ô không?', ['Không, nhiều bảng khác nhau có cùng lề', 'Cần thông tin đồng thời.'], ['Có, luôn nhân hai lề', 'Chỉ đúng khi hai biến độc lập.'], ['Có, chia đều', 'Không có lý do chia đều.']],
    story2: 'Khảo sát 100 khách: 15 người dùng điện thoại và mua, 20 người dùng máy tính bàn và mua.', v2: { m: ['mobile và mua', 15], d: ['desktop và mua', 20], n: ['tổng khách', 100] }
  }),
  '2.5': lesson({
    title: 'khóa một hàng rồi chuẩn hóa', story: '100 khách: hàng mobile có 30 người, 10 người trong đó mua; toàn bộ có 40 người mua.',
    name: ['“Trong khách mobile” thì tổng nào bằng 1?', ['Hai ô của hàng mobile sau khi chia cho tổng hàng', 'Chuẩn hóa trong điều kiện.'], ['Cả bốn ô ban đầu', 'Đó là phân phối đồng thời.'], ['Cột “mua”', 'Cột là điều kiện theo “mua”.']],
    ask: 'Dựng P(mua | mobile).', v: { j: ['mobile và mua', 10], r: ['khách mobile', 30], c: ['người mua', 40], n: ['tổng khách', 100] }, f: 'j/r',
    wrongs: [['j/n', 'Đây là xác suất đồng thời.'], ['j/c', 'Đây là P(mobile | mua).']],
    hint: 'Chỉ giữ hàng mobile.', why: '10/30 ≈ 0,333; phần “không mua” 20/30, cộng lại đúng 1.',
    change: ['Nếu P(mua | mobile) = P(mua) thì sao?', ['Thiết bị và việc mua độc lập trong dữ liệu này', 'Điều kiện không đổi phân phối.'], ['Hai biến xung khắc', 'Xung khắc làm xác suất có điều kiện bằng 0.'], ['Bảng sai', 'Hoàn toàn có thể xảy ra.']],
    story2: '100 khách: 48 người dùng điện thoại, trong đó 12 người mua; toàn bộ có 40 người mua.', v2: { j: ['mobile và mua', 12], r: ['khách mobile', 48], c: ['người mua', 40], n: ['tổng khách', 100] }
  }),
  '3.1': lesson({
    title: 'kỳ vọng như điểm cân bằng', kind: MODEL, story: 'Mỗi lượt nhận 100 nghìn đồng với xác suất 0,3, còn lại (xác suất 0,7) nhận 0 đồng.',
    name: ['Kỳ vọng nói lên điều gì?', ['Mức trung bình dài hạn mỗi lượt', 'Là điểm cân bằng theo trọng số.'], ['Số tiền nhận ở lượt tiếp theo', 'Lượt tiếp theo chỉ ra 0 hoặc 100.'], ['Số tiền hay gặp nhất', 'Đó là mốt, ở đây là 0.']],
    ask: 'Dựng E(X) (nghìn đồng).', v: { x: ['mức thấp', 0], p: ['xác suất mức thấp', 0.7], y: ['mức cao', 100], q: ['xác suất mức cao', 0.3] }, f: 'x*p+y*q',
    wrongs: [['(x+y)/2', 'Trung bình hai mức coi chúng đồng khả năng.'], ['x+y', 'Chưa nhân trọng số.']], k: [2],
    hint: 'Mỗi giá trị nhân xác suất của nó rồi cộng.', why: '0 × 0,7 + 100 × 0,3 = 30.',
    change: ['Có lượt nào nhận đúng 30 nghìn không?', ['Không; 30 là trung bình, không phải một giá trị của X', 'Kỳ vọng không cần là giá trị nhận được.'], ['Có, phần lớn lượt', 'X chỉ nhận 0 hoặc 100.'], ['Có, cứ hai lượt một lần', 'Không có lượt nào nhận 30.']],
    story2: 'Một lượt nhận 10 nghìn đồng với xác suất 0,8 hoặc 60 nghìn đồng với xác suất 0,2.', v2: { x: ['mức thấp', 10], p: ['xác suất mức thấp', 0.8], y: ['mức cao', 60], q: ['xác suất mức cao', 0.2] }
  }),
  '3.2': lesson({
    title: 'phương sai và đơn vị ms² (chia n vs chia n − 1)', story: 'Đo 3 lần độ trễ bộ B: 80, 100, 120 ms (cùng tâm 100 ms với bộ A: 98, 100, 102 ms). Điểm giữa 100 có độ lệch 0.',
    name: ['Vì sao bình phương độ lệch trước khi cộng?', ['Để độ lệch âm và dương không triệt tiêu (đơn vị trở thành ms²)', 'Tổng độ lệch quanh trung bình luôn bằng 0.'], ['Để ra đơn vị ms', 'Bình phương cho ms²; lấy căn mới về ms.'], ['Để số lớn hơn', 'Mục đích là đo độ phân tán.']],
    ask: 'Dựng phương sai mẫu hiệu chỉnh s² (chia n − 1 = 2, đơn vị ms²).', v: { a: ['điểm thấp nhất (ms)', 80], b: ['điểm cao nhất (ms)', 120], m: ['trung bình (ms)', 100] }, f: '((a-m)^2+(b-m)^2)/2', k: [2, 3],
    wrongs: [['((a-m)+(b-m))/2', 'Độ lệch âm (−20) và dương (+20) triệt tiêu, luôn ra 0.'], ['((a-m)^2+(b-m)^2)/3', 'Chia n = 3 là phương sai mô tả (800/3 hay 8/3 ms²); phương sai mẫu hiệu chỉnh chia n − 1 = 2.']],
    hint: 'Điểm giữa lệch 0 nên chỉ còn bình phương hai độ lệch đầu cuối, rồi chia n − 1 = 2 (chia n = 3 ra phương sai mô tả 800/3 ms²).', why: '(400 + 400)/2 = 400 ms² (s = 20 ms); chia n = 3 cho 800/3 ms².',
    change: ['So bộ A (98, 100, 102 ms; s² = 4 ms²) và bộ B (80, 100, 120 ms; s² = 400 ms²). Kết luận nào đúng?', ['Trong dữ liệu đã quan sát, bộ A ít biến thiên hơn quanh 100 ms', 'Cùng tâm 100 ms, phương sai nhỏ hơn thể hiện độ phân tán nhỏ hơn.'], ['Bộ A nhanh hơn về trung bình', 'Cả hai đều có trung bình 100 ms.'], ['Bộ A không bao giờ trễ', 'Kết luận chỉ giới hạn ở 3 quan sát đã đo.']],
    story2: 'Bộ A có 3 quan sát: 98, 100, 102 ms (trung bình 100 ms).', v2: { a: ['điểm thấp nhất (ms)', 98], b: ['điểm cao nhất (ms)', 102], m: ['trung bình (ms)', 100] }
  }),
  '3.3': lesson({
    title: 'dịch và co giãn', story: 'Phí X có Var(X) = 4. Hóa đơn Y = 2X + 3.',
    name: ['Cộng phí cố định 3 làm gì với đám giá trị?', ['Dịch cả đám, khoảng cách giữa chúng giữ nguyên', 'Độ lệch quanh tâm không đổi.'], ['Giãn đám ra', 'Cộng không làm giãn.'], ['Co đám lại', 'Cộng không làm co.']],
    ask: 'Dựng Var(Y).', v: { a: ['hệ số nhân', 2], c: ['phí cố định', 3], V: ['phương sai của X', 4] }, f: 'a^2*V',
    wrongs: [['a*V+c', 'Hằng số cộng không vào phương sai, và hệ số phải bình phương.'], ['a*V', 'Độ lệch nhân a nên bình phương độ lệch nhân a².']],
    hint: 'Mỗi độ lệch của Y bằng a lần độ lệch của X.', why: 'Var(aX + c) = a²Var(X) = 16.',
    change: ['Đổi a = 2 thành a = −2 thì phương sai?', ['Không đổi vì a được bình phương', 'Lật chiều không đổi độ phân tán.'], ['Đổi dấu', 'Phương sai không âm.'], ['Bằng 0', 'Đám giá trị vẫn phân tán.']],
    story2: 'Phí X có Var(X) = 2. Hóa đơn tính Y = 3X + 5.', v2: { a: ['hệ số nhân', 3], c: ['phí cố định', 5], V: ['phương sai của X', 2] }
  }),
  '3.4': lesson({
    title: 'chuẩn hóa hiệp phương sai', story: 'Ba điểm (x; y): (−1; 1), (0; 0), (1; 3). Hiệp phương sai mẫu bằng 1; độ lệch chuẩn của x là 1, của y khoảng 1,528.',
    name: ['Vì sao chia cho hai độ lệch chuẩn?', ['Để bỏ đơn vị, đưa về thang từ −1 đến 1', 'Đổi đơn vị không đổi độ mạnh liên hệ.'], ['Để ra phần trăm nguyên nhân', 'r không đo nhân quả.'], ['Để r luôn dương', 'r giữ dấu của hiệp phương sai.']],
    ask: 'Dựng hệ số tương quan r.', v: { c: ['hiệp phương sai', 1], x: ['độ lệch chuẩn của x', 1], y: ['độ lệch chuẩn của y', 1.528] }, f: 'c/(x*y)',
    wrongs: [['c/(x*x)', 'Dùng hai lần độ lệch của một biến.'], ['c/(x+y)', 'Hai độ lệch chuẩn phải nhân với nhau, không cộng.']],
    hint: 'Chia cho tích hai độ lệch chuẩn (đều dương).', why: '1/(1 × 1,528) ≈ 0,65.',
    change: ['Đổi điểm phải thành (1; 1), ba điểm (−1;1), (0;0), (1;1) cho r = 0. Kết luận nào đúng?', ['Không có liên hệ tuyến tính, nhưng vẫn có quan hệ cong y = x²', 'r chỉ đo phần tuyến tính.'], ['x và y không liên quan', 'y xác định hoàn toàn theo x.'], ['Tính sai', 'r = 0 là đúng cho ba điểm này.']],
    story2: 'Hai đại lượng đo được có hiệp phương sai −3; độ lệch chuẩn của chúng là 2 và 3.', v2: { c: ['hiệp phương sai', -3], x: ['độ lệch chuẩn thứ nhất', 2], y: ['độ lệch chuẩn thứ hai', 3] }
  }),
  '4.1': lesson({
    title: 'đếm đường rồi nhân xác suất mỗi đường', kind: MODEL, story: 'Ba lần thử độc lập, mỗi lần thành công 0,5. Có C(3,2) = 3 đường cho đúng hai lần thành công.',
    name: ['“Đúng hai lần thành công” khác “hai lần đầu thành công” thế nào?', ['Đúng hai tính mọi vị trí của lần bại', 'Gồm ba đường.'], ['Hai câu giống nhau', '“Hai lần đầu” không quan tâm lần ba.'], ['Đúng hai chỉ có một đường', 'Lần bại có thể ở ba vị trí.']],
    ask: 'Dựng P(đúng 2 thành công).', v: { c: ['số đường C(3,2)', 3], p: ['xác suất thành công', 0.5] }, f: 'c*p*p*(1-p)', k: [1],
    wrongs: [['p*p*(1-p)', 'Mới là một đường; còn hai vị trí khác của lần bại.'], ['p*p', 'Đây là “hai lần đầu thành công”, không quan tâm lần ba.']],
    hint: 'Xác suất một đường là p·p·(1 − p); nhân số đường.', why: '3 × 1/8 = 3/8.',
    change: ['Nếu xác suất thành công thay đổi sau mỗi lần, còn dùng được công thức này không?', ['Không, nhị thức cần p không đổi và các lần độc lập', 'Phải tính từng đường riêng.'], ['Có, lấy p của lần đầu', 'Các đường sẽ có xác suất khác nhau.'], ['Có, lấy trung bình p', 'Không đúng nói chung.']],
    story2: 'Ba lần thử độc lập, mỗi lần thành công 0,2. Xét biến cố có đúng hai lần thành công.', v2: { c: ['số đường C(3,2)', 3], p: ['xác suất thành công', 0.2] }
  }),
  '4.2': lesson({
    title: 'rút có và không hoàn lại (lô 20 linh kiện, 5 lỗi)', story: 'Lô 20 linh kiện có 5 cái lỗi. Rút lần lượt 2 cái không hoàn lại.',
    name: ['Sau khi cái đầu lỗi, cái thứ hai lỗi với xác suất nào?', ['4/19, vì còn 4 cái lỗi trong 19 cái còn lại', 'Cả tử và mẫu đều giảm 1 so với 5/20.'], ['5/20 như lần đầu', 'Lô đã mất một cái lỗi nên không còn 5/20.'], ['4/20', 'Tổng linh kiện còn lại là 19, không phải 20.']],
    ask: 'Dựng P(cả hai lỗi).', v: { n: ['số linh kiện', 20], k: ['số cái lỗi', 5] }, f: 'k/n*((k-1)/(n-1))', k: [1, 2],
    wrongs: [['(k/n)^2', 'Đây là trường hợp có hoàn lại (5/20 × 5/20).'], ['(k-1)/(n-1)', 'Đây là P(lần hai lỗi | lần đầu lỗi) = 4/19, chưa nhân P(lần đầu lỗi) = 5/20.']],
    hint: 'Nhân P(lần đầu lỗi) = k/n với P(lần hai lỗi | lần đầu lỗi) = (k − 1)/(n − 1).', why: '(5/20) × (4/19) = 1/19 ≈ 0,0526, phân biệt rõ với 4/19.',
    change: ['Nếu hoàn lại chiếc đầu tiên trước khi rút chiếc thứ hai thì xác suất lần hai lỗi là?', ['5/20 = 0,25, giữ nguyên như lần đầu', 'Có hoàn lại làm hai lần rút độc lập.'], ['4/19 như cũ', 'Chiếc đầu đã được trả về lô.'], ['1/19', '1/19 là xác suất cả hai lần lỗi khi không hoàn lại.']],
    story2: 'Lô 5 linh kiện có 2 cái lỗi. Rút lần lượt 2 cái không hoàn lại.', v2: { n: ['số linh kiện', 5], k: ['số cái lỗi', 2] }
  }),
  '4.3': lesson({
    title: 'đổi sang thang z', kind: MODEL, story: 'Điểm kiểm tra theo phân phối chuẩn, trung bình 70, độ lệch chuẩn 10. Xét mốc 80.',
    name: ['z cho biết gì?', ['Mốc cách trung bình bao nhiêu độ lệch chuẩn', 'Có dấu: trên hay dưới.'], ['Xác suất vượt mốc', 'Còn phải tra diện tích đuôi.'], ['Phần trăm điểm', 'z không phải phần trăm.']],
    ask: 'Dựng z của mốc x.', v: { x: ['mốc', 80], m: ['trung bình', 70], s: ['độ lệch chuẩn', 10] }, f: '(x-m)/s',
    wrongs: [['x-m', 'Còn đơn vị điểm; phải đo bằng độ lệch chuẩn.'], ['x/s', 'Chưa lấy khoảng cách tới trung bình.']],
    hint: 'Lấy khoảng cách tới trung bình rồi chia cho độ lệch chuẩn.', why: '(80 − 70)/10 = 1. Mốc 60 cho −1; mỗi đuôi ngoài hai mốc khoảng 15,87%.',
    change: ['Hỏi P(X < 60) thì tô đuôi nào?', ['Đuôi trái của z = −1', 'Bên dưới mốc.'], ['Đuôi phải của z = −1', 'Đó là P(X > 60).'], ['Cả hai đuôi', 'Câu hỏi chỉ một phía.']],
    story2: 'Điểm kiểm tra theo phân phối chuẩn, trung bình 70, độ lệch chuẩn 10. Xét mốc 55 điểm.', v2: { x: ['mốc', 55], m: ['trung bình', 70], s: ['độ lệch chuẩn', 10] }
  }),
  '4.4': lesson({
    title: 'chọn mô hình theo cách rút', kind: MODEL, story: 'Lô 20 linh kiện có 4 chiếc lỗi. Lấy 3 lần, CÓ bỏ lại vào lô sau mỗi lần.',
    name: ['Mô hình nào hợp với có bỏ lại?', ['Nhị thức: xác suất giữ nguyên và các lần độc lập', 'Lô trở lại như cũ.'], ['Siêu bội', 'Siêu bội dành cho lấy không bỏ lại.'], ['Poisson cho mọi trường hợp', 'Ở đây số lần thử cố định là 3.']],
    ask: 'Dựng P(cả ba lần đều không gặp chiếc lỗi).', v: { n: ['số linh kiện', 20], k: ['chiếc lỗi', 4] }, f: '(1-k/n)*(1-k/n)*(1-k/n)', k: [1, 2, 3],
    wrongs: [['(n-k)/n*((n-k-1)/(n-1))*((n-k-2)/(n-2))', 'Cách này coi chiếc đã lấy không quay lại lô.'], ['1-3*k/n', 'Ba lượt có thể cùng gặp chiếc lỗi, nên không trừ cộng dồn; hãy nhân xác suất từng lượt.']],
    hint: 'Ba lần độc lập, mỗi lần gặp chiếc tốt với xác suất 1 − k/n.', why: '0,8 × 0,8 × 0,8 = 0,512.',
    change: ['Đổi thành KHÔNG bỏ lại thì xác suất cả ba không lỗi?', ['Nhỏ hơn một chút: 16/20 × 15/19 × 14/18', 'Chuyển sang siêu bội.'], ['Bằng như cũ', 'Các lượt sau đã đổi.'], ['Lớn hơn', 'Chiếc tốt ít đi sau mỗi lần lấy được chiếc tốt.']],
    story2: 'Lô 10 linh kiện có 3 chiếc lỗi. Lấy 3 lần, có bỏ lại sau mỗi lần.', v2: { n: ['số linh kiện', 10], k: ['chiếc lỗi', 3] }
  }),
  '5.1': lesson({
    title: 'phần bị bỏ sót của khung mẫu', story: 'Có 1.000 lượt dùng, 300 lượt ở ca tối. Đội chỉ lấy 500 lượt buổi sáng và chiều.',
    name: ['Nhóm nào không có cơ hội vào mẫu?', ['Lượt dùng ca tối', 'Khung mẫu không chứa họ.'], ['500 lượt đã lấy', 'Đó là mẫu.'], ['Không ai, vì mẫu lớn', 'Cỡ mẫu không sửa được khung thiếu.']],
    ask: 'Dựng tỷ lệ tổng thể bị bỏ sót.', v: { t: ['lượt ca tối', 300], N: ['tổng thể', 1000], s: ['cỡ mẫu', 500] }, f: 't/N',
    wrongs: [['t/s', 'Mẫu số là tổng thể, không phải mẫu.'], ['s/N', 'Đây là tỷ lệ được lấy mẫu.']],
    hint: 'Phần thiếu so với toàn bộ.', why: '30% tổng thể không thể vào mẫu, dù mẫu lớn đến đâu.',
    change: ['Lấy thêm 500 lượt buổi sáng thì sao?', ['Vẫn thiếu ca tối', 'Thêm cùng nguồn không chữa lệch phủ.'], ['Hết lệch', 'Ca tối vẫn bằng 0 trong mẫu.'], ['Lệch giảm một nửa', 'Phần bị bỏ sót không đổi.']],
    story2: 'Một ứng dụng có 2.000 lượt dùng, trong đó 500 lượt vào cuối tuần. Đội chỉ lấy 800 lượt từ các ngày trong tuần.', v2: { t: ['lượt cuối tuần', 500], N: ['tổng thể', 2000], s: ['cỡ mẫu', 800] }
  }),
  '5.2': lesson({
    title: 'trung bình và trung vị khi có ngoại lệ', story: 'Từ ba mức lương 5, 6, 7 triệu ở bước E, đổi mức cao nhất thành 70: ba mức đã xếp là 5, 6, 70.',
    name: ['Trung vị của 5, 6, 70 là gì?', ['6, giá trị đứng giữa', 'Chỉ cần thứ tự.'], ['27', 'Đó là trung bình.'], ['70', 'Đó là lớn nhất.']],
    ask: 'Dựng trung bình.', v: { a: ['thấp nhất', 5], b: ['ở giữa', 6], c: ['cao nhất', 70] }, f: '(a+b+c)/3', k: [2, 3],
    wrongs: [['b', 'Đây là trung vị.'], ['(a+c)/2', 'Đây là giữa khoảng, bỏ mất một người.']],
    hint: 'Cộng tất cả rồi chia số người.', why: '81/3 = 27, cao hơn lương của hai trong ba người.',
    change: ['Tăng 70 thành 700 thì gì đổi?', ['Trung bình đổi mạnh, trung vị vẫn 6', 'Trung vị chỉ phụ thuộc vị trí giữa.'], ['Cả hai cùng đổi', 'Giá trị giữa không đổi.'], ['Không gì đổi', 'Tổng đã tăng.']],
    story2: 'Ba mức lương (triệu) đã xếp: 5, 8, 32.', v2: { a: ['thấp nhất', 5], b: ['ở giữa', 8], c: ['cao nhất', 32] }
  }),
  '5.3': lesson({
    title: 'sai số chuẩn của trung bình', story: 'Thời gian có độ lệch chuẩn 12 ms, mỗi mẫu 16 quan sát độc lập.',
    name: ['σ/√n mô tả dao động của cái gì?', ['Trung bình mẫu qua các lần lấy mẫu', 'Gọi là sai số chuẩn.'], ['Từng quan sát', 'Từng quan sát vẫn dao động σ.'], ['Tổng thể', 'Tổng thể không đổi theo n.']],
    ask: 'Dựng SE.', v: { s: ['độ lệch chuẩn', 12], n: ['cỡ mẫu', 16] }, f: 's/√n',
    wrongs: [['s/n', 'Dao động giảm theo căn n, không theo n.'], ['s', 'Đây là dao động của từng quan sát.']],
    hint: 'Phương sai của trung bình là σ²/n; lấy căn.', why: '12/4 = 3 ms.',
    change: ['Định lý giới hạn trung tâm có biến dữ liệu gốc thành chuẩn không?', ['Không; chỉ trung bình mẫu gần chuẩn khi n đủ lớn và đủ điều kiện', 'Đây là xấp xỉ.'], ['Có', 'Phân phối gốc giữ nguyên.'], ['Trung bình chuẩn chính xác với mọi n', 'Chỉ chính xác khi gốc đã chuẩn.']],
    story2: 'Thời gian có độ lệch chuẩn 12 ms, mỗi mẫu 64 quan sát độc lập.', v2: { s: ['độ lệch chuẩn', 12], n: ['cỡ mẫu', 64] }
  }),
  '5.4': lesson({
    title: 'dao động của một hiệu', kind: MODEL, story: 'Hai nhóm độc lập: nhóm 1 có độ lệch chuẩn 4, 16 quan sát; nhóm 2 có độ lệch chuẩn 3, 9 quan sát.',
    name: ['Đảo thứ tự hai nhóm thì gì đổi?', ['Dấu của hiệu đổi, sai số chuẩn giữ nguyên', 'Phương sai cộng không phụ thuộc thứ tự.'], ['Cả hai đổi dấu', 'Sai số chuẩn không âm.'], ['Không gì đổi', 'Hiệu đổi dấu.']],
    ask: 'Dựng SE của hiệu hai trung bình.', v: { s: ['độ lệch chuẩn nhóm 1', 4], m: ['cỡ nhóm 1', 16], t: ['độ lệch chuẩn nhóm 2', 3], n: ['cỡ nhóm 2', 9] }, f: '√(s^2/m+t^2/n)',
    wrongs: [['s/√m+t/√n', 'Cộng phương sai rồi mới lấy căn, không cộng hai sai số chuẩn.'], ['s/√m-t/√n', 'Hiệu hai trung bình vẫn CỘNG phương sai.']],
    hint: 'Phương sai mỗi trung bình là s²/n; cộng rồi lấy căn.', why: '√(1 + 1) ≈ 1,414.',
    change: ['Nếu hai lần đo trên cùng người thì công thức này?', ['Không dùng được, vì hai mẫu không độc lập', 'Chuyển sang phân tích hiệu từng cặp.'], ['Vẫn dùng', 'Bỏ mất hiệp phương sai.'], ['Dùng khi n bằng nhau', 'Vấn đề là phụ thuộc, không phải cỡ.']],
    story2: 'Hai nhóm độc lập: nhóm 1 có độ lệch chuẩn 6, 36 quan sát; nhóm 2 có độ lệch chuẩn 8, 64 quan sát.', v2: { s: ['độ lệch chuẩn nhóm 1', 6], m: ['cỡ nhóm 1', 36], t: ['độ lệch chuẩn nhóm 2', 8], n: ['cỡ nhóm 2', 64] }
  }),
  '5.5': lesson({
    title: 'thống kê khi-bình phương', kind: MODEL, story: 'Mẫu 10 phép đo độc lập từ tổng thể chuẩn, phương sai mẫu 6, phương sai giả định 4.',
    name: ['Vì sao còn 9 bậc tự do?', ['Tổng các độ lệch quanh trung bình mẫu buộc bằng 0', 'Biết 9 thì biết cái thứ 10.'], ['Vì bỏ một phép đo', 'Vẫn dùng cả 10.'], ['Vì phương sai là 4', 'Bậc tự do đến từ ràng buộc.']],
    ask: 'Dựng thống kê (n−1)S²/σ².', v: { n: ['cỡ mẫu', 10], S: ['phương sai mẫu', 6], v: ['phương sai giả định', 4] }, f: '(n-1)*S/v', k: [1],
    wrongs: [['n*S/v', 'Dùng n bậc tự do, quên ràng buộc.'], ['(n-1)*S', 'Chưa chia cho phương sai giả định.']],
    hint: '(n − 1) nhân S² rồi chia σ².', why: '9 × 6/4 = 13,5, theo χ² 9 bậc tự do khi tổng thể chuẩn.',
    change: ['Tổng thể lệch mạnh thì thống kê này?', ['Không còn chắc theo phân phối χ²', 'Kết quả nhạy với giả định chuẩn.'], ['Vẫn đúng vì có 9 bậc tự do', 'Ràng buộc không chứng minh phân phối.'], ['Đúng hơn', 'Lệch làm sai giả định.']],
    story2: 'Mẫu 6 phép đo độc lập từ tổng thể chuẩn, phương sai mẫu 10, phương sai giả định 5.', v2: { n: ['cỡ mẫu', 6], S: ['phương sai mẫu', 10], v: ['phương sai giả định', 5] }
  }),
  '6.1': lesson({
    title: 'ước lượng điểm', story: 'Mẫu gốc gồm ba lần đo 2, 4, 6 giây: tổng 12 giây.',
    name: ['Trung bình mẫu khác μ thế nào?', ['Trung bình mẫu ước lượng cho tham số μ chưa biết', 'Mẫu khác cho số khác.'], ['Chúng là một', 'μ là của tổng thể.'], ['μ tính từ mẫu', 'μ cố định, không tính từ mẫu.']],
    ask: 'Dựng ước lượng điểm của μ (giây).', v: { T: ['tổng thời gian', 12], n: ['số lần đo', 3] }, f: 'T/n', k: [1],
    wrongs: [['T', 'Tổng chưa chia số lần.'], ['T/(n-1)', 'n − 1 dùng cho phương sai mẫu, không cho trung bình.']],
    hint: 'Tổng chia số quan sát.', why: '12/3 = 4 giây.',
    change: ['Lần đo tiếp theo có chắc bằng 4 giây không?', ['Không, 4 chỉ là ước lượng của mức trung bình', 'Từng lần vẫn dao động.'], ['Có', 'Ước lượng không phải lời hứa.'], ['Có nếu đo đúng máy', 'Dao động vẫn còn.']],
    story2: 'Đo 12 lần, tổng thời gian 42 giây.', v2: { T: ['tổng thời gian', 42], n: ['số lần đo', 12] }
  }),
  '6.2': lesson({
    title: 'khoảng tin cậy cho trung bình', kind: MODEL, story: '16 gói: trung bình 250,5 g, độ lệch chuẩn mẫu 4 g, chưa biết σ, mức 95% nên dùng t = 2,131.',
    name: ['Vì sao dùng t thay cho z?', ['σ chưa biết, phải ước lượng bằng độ lệch chuẩn mẫu', 'Thêm bất định nên đuôi dày hơn.'], ['Vì n là số chẵn', 'Không liên quan.'], ['Vì trung bình lớn', 'Độ lớn của trung bình không đổi loại phân phối cần dùng.']],
    ask: 'Dựng đầu TRÊN của khoảng.', v: { x: ['trung bình mẫu', 250.5], t: ['giá trị tới hạn', 2.131], s: ['độ lệch chuẩn mẫu', 4], n: ['cỡ mẫu', 16] }, f: 'x+t*s/√n',
    wrongs: [['x+t*s', 'Thiếu chia căn n: đó là dao động của một gói.'], ['x+s/√n', 'Thiếu giá trị tới hạn theo mức tin cậy.']],
    hint: 'Trung bình cộng giá trị tới hạn nhân sai số chuẩn.', why: '250,5 + 2,131 × 1 = 252,631.',
    change: ['Giữ mẫu, tăng mức tin cậy lên 99%?', ['Khoảng rộng ra', 'Giá trị tới hạn lớn hơn.'], ['Hẹp lại', 'Chắc hơn thì phải rộng hơn.'], ['Không đổi', 'Giá trị tới hạn đã đổi.']],
    story2: '25 gói: trung bình 100 g, độ lệch chuẩn mẫu 10 g, chưa biết σ, mức 95% nên dùng t = 2,064.', v2: { x: ['trung bình mẫu', 100], t: ['giá trị tới hạn', 2.064], s: ['độ lệch chuẩn mẫu', 10], n: ['cỡ mẫu', 25] }
  }),
  '6.3': lesson({
    title: 'sai số chuẩn của tỷ lệ', kind: MODEL, story: 'Tỷ lệ mẫu 0,4 từ 100 quan sát độc lập.',
    name: ['Hai mẫu cùng tỷ lệ 0,4, cỡ 100 và 400. Khác gì?', ['Cùng tâm, mẫu lớn dao động ít hơn', 'SE giảm theo căn n.'], ['Tâm khác nhau', 'Cùng p̂.'], ['Giống hệt', 'Cỡ mẫu đổi độ bất định.']],
    ask: 'Dựng SE ước lượng của p̂.', v: { p: ['tỷ lệ mẫu', 0.4], n: ['cỡ mẫu', 100] }, f: '√(p*(1-p)/n)', k: [1],
    wrongs: [['p*(1-p)/n', 'Đây là phương sai, chưa lấy căn.'], ['√(p/n)', 'Thiếu phần (1 − p).']],
    hint: 'Căn của p(1 − p)/n.', why: '√(0,24/100) ≈ 0,049. Khoảng tin cậy còn tùy phương pháp (Wald, Wilson).',
    change: ['n gấp bốn thì mọi độ rộng khoảng đều giảm đúng nửa?', ['Không chắc; SE giảm nửa nhưng khoảng như Wilson không giảm đúng nửa', 'Công thức khoảng quyết định.'], ['Đúng với mọi phương pháp', 'Một số khoảng có thêm số hạng theo n.'], ['Độ rộng tăng', 'n lớn thì bớt bất định.']],
    story2: 'Tỷ lệ mẫu 0,4 từ 400 quan sát độc lập.', v2: { p: ['tỷ lệ mẫu', 0.4], n: ['cỡ mẫu', 400] }
  }),
  '6.4': lesson({
    title: 'đảo chiều khoảng của hiệu', story: 'Khoảng cho hiệu “cũ − mới” là [1; 3] giây.',
    name: ['Đổi sang “mới − cũ” là phép gì trên trục số?', ['Lấy đối xứng qua 0', 'Mỗi giá trị đổi dấu.'], ['Dịch sang trái 1', 'Đổi dấu không phải dịch.'], ['Co lại', 'Độ rộng giữ nguyên.']],
    ask: 'Dựng đầu DƯỚI của khoảng “mới − cũ”.', v: { a: ['đầu dưới cũ − mới', 1], b: ['đầu trên cũ − mới', 3] }, f: '0-b', k: [0],
    wrongs: [['0-a', 'Đây là đầu TRÊN: đổi dấu làm thứ tự hai đầu đảo.'], ['b-a', 'Đây là độ rộng khoảng.']],
    hint: 'Số nhỏ nhất sau đổi dấu đến từ số lớn nhất trước đó.', why: '[a; b] thành [−b; −a], nên [1; 3] thành [−3; −1].',
    change: ['Khoảng không chứa 0 trước khi đảo. Sau khi đảo?', ['Vẫn không chứa 0', 'Đối xứng qua 0 giữ kết luận.'], ['Chứa 0', 'Cả khoảng chuyển sang phía âm.'], ['Không biết', 'Suy ra được từ phép đối xứng.']],
    story2: 'Khoảng “cũ − mới” là [0,12; 0,68] giây.', v2: { a: ['đầu dưới cũ − mới', 0.12], b: ['đầu trên cũ − mới', 0.68] }
  }),
  '6.5': lesson({
    title: 'cỡ mẫu cho sai số mong muốn', story: 'σ = 10, mức 95% (z = 1,96), muốn sai số biên không quá E = 2.',
    name: ['Vì sao làm tròn LÊN?', ['Để sai số biên không vượt mức yêu cầu', 'n là số nguyên và phải đủ.'], ['Vì quy tắc làm tròn thông thường', 'Làm tròn xuống sẽ thiếu.'], ['Cho đẹp số', 'Có lý do từ bất đẳng thức.']],
    ask: 'Dựng cỡ mẫu tối thiểu.', v: { z: ['giá trị z', 1.96], s: ['độ lệch chuẩn', 10], E: ['sai số biên', 2] }, f: '⌈(z*s/E)^2⌉',
    wrongs: [['z*s/E', 'Đây là √n; còn phải bình phương.'], ['(z*s/E)^2', 'Đúng số thực nhưng số người phải là số nguyên làm tròn lên.']],
    hint: 'Giải z·σ/√n ≤ E theo n rồi làm tròn lên.', why: '96,04 → 97 quan sát.',
    change: ['Muốn sai số giảm một nửa thì cỡ mẫu?', ['Khoảng gấp bốn', 'n tỷ lệ với 1/E².'], ['Gấp đôi', 'E nằm trong bình phương.'], ['Giảm nửa', 'Muốn chính xác hơn phải lấy nhiều hơn.']],
    story2: 'σ = 10, mức 95% (z = 1,96), muốn sai số biên không quá E = 1.', v2: { z: ['giá trị z', 1.96], s: ['độ lệch chuẩn', 10], E: ['sai số biên', 1] }
  }),
  '7.1': rule({
    title: 'quy tắc so p-value với α', story: 'Đã chọn α = 0,05 trước khi xem dữ liệu. Kiểm định cho p-value = 0,04.',
    name: ['p-value là gì?', ['Xác suất thấy kết quả cực đoan cỡ này trở lên nếu H₀ đúng', 'Tính dưới giả định H₀.'], ['Xác suất H₀ đúng', 'p-value không gán xác suất cho giả thuyết.'], ['Xác suất kết quả do may rủi', 'Câu này không xác định điều kiện.'], 'p-value được tính khi giả định điều gì?'],
    act: ['Quy tắc quyết định là gì?', ['Bác bỏ H₀ khi p ≤ α', '0,04 ≤ 0,05 nên bác bỏ ở mức 5%.'], ['Bác bỏ H₀ khi p > α', 'Ngược chiều: p nhỏ mới là bằng chứng chống H₀.'], ['Chấp nhận H₀ khi p nhỏ', 'p nhỏ là dữ liệu khó xảy ra dưới H₀.'], 'p càng nhỏ thì dữ liệu càng trái với H₀.'],
    change: ['Nếu đã chọn α = 0,01 từ đầu?', ['Chưa bác bỏ H₀, vì 0,04 > 0,01', 'Ngưỡng chặt hơn đòi bằng chứng mạnh hơn.'], ['Vẫn bác bỏ', '0,04 lớn hơn 0,01.'], ['Đổi α sau cho vừa', 'Ngưỡng phải chọn trước khi xem dữ liệu.'], 'So 0,04 với 0,01.'],
    story2: 'Thử nghiệm khác: α = 0,10 chọn trước, p-value = 0,12.',
    again: ['Kết luận nào đúng?', ['Chưa đủ bằng chứng bác bỏ H₀', 'Không chứng minh H₀ đúng.'], ['H₀ được chứng minh đúng', 'Không bác bỏ khác với chứng minh.'], ['Bác bỏ H₀', '0,12 > 0,10.'], 'So p với α đã chọn.']
  }),
  '7.2': lesson({
    title: 'chuẩn hóa trung bình mẫu', kind: MODEL, story: 'Công bố 250 g. 16 gói có trung bình 248 g, độ lệch chuẩn 4 g. Nghi ngờ thiếu cân (đối thuyết μ < 250).',
    name: ['Tô đuôi nào?', ['Đuôi trái', 'Đối thuyết là nhỏ hơn, chọn trước khi xem số.'], ['Đuôi phải', 'Đó là nghi thừa cân.'], ['Hai đuôi vì cho chắc', 'Câu hỏi chỉ một phía.']],
    ask: 'Dựng thống kê kiểm định.', v: { x: ['trung bình mẫu', 248], m: ['mốc H₀', 250], s: ['độ lệch chuẩn mẫu', 4], n: ['cỡ mẫu', 16] }, f: '(x-m)/(s/√n)',
    wrongs: [['(x-m)/s', 'So với dao động của một gói, không phải của trung bình.'], ['(m-x)/(s/√n)', 'Ngược dấu: trung bình thấp hơn mốc phải cho số âm.']],
    hint: 'Độ lệch so với mốc chia sai số chuẩn.', why: '(248 − 250)/1 = −2.',
    change: ['Chỉ biết trung bình 248 < 250 đã đủ kết luận thiếu cân chưa?', ['Chưa, cần so với dao động của trung bình', 'Cùng chênh lệch, dao động lớn thì chưa đủ.'], ['Đủ', 'Chênh lệch có thể do may rủi.'], ['Đủ nếu n > 1', 'Vẫn cần sai số chuẩn.']],
    story2: 'Công bố 250 g. 64 gói có trung bình 249 g, độ lệch chuẩn mẫu 4 g. Nghi ngờ thiếu cân (đối thuyết μ < 250).', v2: { x: ['trung bình mẫu', 249], m: ['mốc H₀', 250], s: ['độ lệch chuẩn mẫu', 4], n: ['cỡ mẫu', 64] }
  }),
  '7.3': lesson({
    title: 'kiểm định trên hiệu từng cặp', kind: MODEL, story: '20 người đo trước và sau. Hiệu từng người (trước − sau) có trung bình 2, độ lệch chuẩn khoảng 0,513.',
    name: ['Vì sao ghép cặp?', ['Mỗi người có cả hai số đo nên hai cột không độc lập', 'Phân tích trên hiệu.'], ['Vì hai cột cùng 20 số', 'Cùng cỡ chưa phải ghép cặp.'], ['Cho tính nhanh', 'Đó không phải lý do thống kê.']],
    ask: 'Dựng thống kê t của hiệu.', v: { d: ['trung bình hiệu', 2], s: ['độ lệch chuẩn hiệu', 0.513], n: ['số cặp', 20] }, f: 'd/(s/√n)',
    wrongs: [['d/s', 'Thiếu chia căn n cho sai số chuẩn.'], ['d/√n', 'Thiếu độ lệch chuẩn của hiệu.']],
    hint: 'Coi các hiệu là một mẫu, chuẩn hóa trung bình của chúng.', why: '2/(0,513/√20) ≈ 17,4, với 19 bậc tự do khi các hiệu gần chuẩn.',
    change: ['Bậc tự do là bao nhiêu với 20 cặp?', ['19', 'Số hiệu trừ 1.'], ['38', 'Đó là kiểu hai mẫu độc lập.'], ['40', 'Không đếm từng lần đo.']],
    story2: '25 người đo trước và sau. Hiệu từng người có trung bình 2 giây, độ lệch chuẩn 4 giây.', v2: { d: ['trung bình hiệu', 2], s: ['độ lệch chuẩn hiệu', 4], n: ['số cặp', 25] }
  }),
  '7.4': lesson({
    title: 'z cho một tỷ lệ', kind: MODEL, story: 'H₀: p = 0,5. Trong 100 quan sát độc lập, tỷ lệ mẫu 0,6.',
    name: ['Sai số chuẩn khi kiểm định dùng tỷ lệ nào?', ['Tỷ lệ của H₀', 'Thống kê được tính dưới H₀.'], ['Tỷ lệ mẫu', 'Đó là cách dùng cho khoảng ước lượng.'], ['Luôn 0,5', 'Chỉ khi H₀ là 0,5.']],
    ask: 'Dựng z.', v: { p: ['tỷ lệ mẫu', 0.6], q: ['tỷ lệ của H₀', 0.5], n: ['cỡ mẫu', 100] }, f: '(p-q)/√(q*(1-q)/n)', k: [1],
    wrongs: [['(p-q)/√(p*(1-p)/n)', 'Đang dùng tỷ lệ mẫu trong sai số chuẩn; kiểm định dùng tỷ lệ của H₀.'], ['(p-q)/(q*(1-q)/n)', 'Thiếu căn: mẫu số đang là phương sai.']],
    hint: 'Chênh lệch chia căn của q(1 − q)/n.', why: '0,1/0,05 = 2.',
    change: ['Cỡ mẫu nhỏ, n·q chỉ 3 thì sao?', ['Xấp xỉ chuẩn không đáng tin', 'Cần cách khác, ví dụ tính nhị thức.'], ['Vẫn dùng z bình thường', 'Điều kiện xấp xỉ bị vi phạm.'], ['z bằng 0', 'Không liên quan.']],
    story2: 'H₀: p = 0,5. Trong 400 quan sát độc lập, tỷ lệ mẫu 0,55.', v2: { p: ['tỷ lệ mẫu', 0.55], q: ['tỷ lệ của H₀', 0.5], n: ['cỡ mẫu', 400] }
  }),
  '7.5': lesson({
    title: 'chênh tuyệt đối và thay đổi tương đối (A/B 100/1.000 vs 130/1.000)', story: 'Bản A có 100/1.000 (10%) chuyển đổi, bản B có 130/1.000 (13%) chuyển đổi.',
    name: ['13% − 10% gọi là gì?', ['3 điểm phần trăm', 'Chênh lệch tuyệt đối giữa hai tỷ lệ.'], ['Tăng 3% tương đối', 'Tăng tương đối là (13 − 10)/10 = 30%.'], ['Tăng 30 điểm phần trăm', '30% là mức tăng tương đối.']],
    ask: 'Dựng mức tăng tương đối của B so với A.', v: { a: ['tỷ lệ A', 0.1], b: ['tỷ lệ B', 0.13] }, f: '(b-a)/a',
    wrongs: [['b-a', 'Đây là chênh tuyệt đối 3 điểm phần trăm, chưa chia cho mức gốc A.'], ['(b-a)/b', 'Mức gốc để so là A, không phải B.']],
    hint: 'Chênh lệch chia mức gốc A (chỉ xác định khi A > 0).', why: '0,03/0,10 = 0,30, tức tăng tương đối 30% (chênh tuyệt đối 3 điểm phần trăm).',
    change: ['Khi bản A có 0 chuyển đổi (a = 0) thì mức tăng tương đối tính được không?', ['Không xác định vì chia cho 0; chỉ nêu chênh tuyệt đối', 'Phải kiểm mẫu số khác 0.'], ['Bằng 100%', 'Không chia được cho 0.'], ['Bằng đúng tỷ lệ B', 'Đó là chênh tuyệt đối, không phải tương đối.']],
    story2: 'Bản A có tỷ lệ chuyển đổi 10%, bản B có tỷ lệ chuyển đổi 15%.', v2: { a: ['tỷ lệ A', 0.1], b: ['tỷ lệ B', 0.15] }
  }),
  '8.1': rule({
    title: 'đọc đám điểm mà không vội nói nhân quả', story: 'Năm điểm (x; y): (1; 2), (2; 3), (3; 5), (4; 4), (5; 6) và một điểm xa (10; 10). Các điểm đi lên gần thẳng, r ≈ 0,98.',
    name: ['Đồ thị cho thấy trực tiếp điều gì?', ['Hai đại lượng cùng tăng theo dạng gần thẳng', 'Đó là liên hệ.'], ['x làm y tăng', 'Đồ thị không cho biết cơ chế.'], ['Không có gì', 'Dạng liên hệ nhìn thấy được.'], 'Đồ thị chỉ vẽ hai đại lượng.'],
    act: ['Câu kết luận nào dựng đúng?', ['Có liên hệ; muốn nói nhân quả cần thiết kế loại yếu tố khác', 'Ví dụ một yếu tố thứ ba làm cả hai tăng.'], ['Điểm thẳng hàng nên có nhân quả', 'Thẳng đến đâu cũng chưa đủ.'], ['r lớn là phần trăm nguyên nhân', 'r không phải tỷ lệ nguyên nhân.'], 'Có biến nào làm cả hai cùng tăng không?'],
    change: ['Giả sử so trong các quan sát có cùng một yếu tố thứ ba thì liên hệ biến mất. Nghĩa là gì?', ['Yếu tố đó có thể là biến gây nhiễu', 'Liên hệ gộp đến từ biến thứ ba.'], ['Dữ liệu sai', 'Đây là hiện tượng bình thường.'], ['y làm x tăng', 'Đảo chiều không giải quyết được.'], 'Cố định một biến rồi xem.'],
    story2: 'Người dùng bật thông báo có thời gian dùng ứng dụng dài hơn.',
    again: ['Muốn biết thông báo có LÀM người ta dùng lâu hơn?', ['Gán ngẫu nhiên bật/tắt rồi so sánh', 'Ngẫu nhiên hóa cân bằng yếu tố khác.'], ['Thu thêm cùng loại dữ liệu', 'Người thích dùng vẫn tự chọn bật.'], ['Tính r chính xác hơn', 'r không tách được nguyên nhân.'], 'Ai quyết định bật thông báo?']
  }),
  '8.2': lesson({
    title: 'tổng bình phương phần dư', story: 'Ba điểm (1; 3), (2; 5), (3; 7). Đường ŷ = 3x − 1 cho ba phần dư (y − ŷ): 1, 0, −1.',
    name: ['Phần dư là gì?', ['Khoảng cách thẳng đứng y − ŷ từ điểm đến đường', 'Đo theo trục y.'], ['Khoảng cách vuông góc tới đường', 'OLS đo theo phương thẳng đứng.'], ['Giá trị dự báo', 'Đó là ŷ.']],
    ask: 'Dựng SSE.', v: { a: ['phần dư 1', 1], b: ['phần dư 2', 0], c: ['phần dư 3', -1] }, f: 'a^2+b^2+c^2',
    wrongs: [['(a+b+c)^2', 'Bình phương từng phần dư TRƯỚC, rồi mới cộng.'], ['a^2+b^2', 'Còn thiếu phần dư thứ ba: SSE cộng mọi điểm.']],
    hint: 'Mỗi phần dư bình phương riêng rồi cộng.', why: '1 + 0 + 1 = 2. Đường y = 2x + 1 khớp đúng mọi điểm cho SSE = 0.',
    change: ['Đường nào tốt hơn theo OLS?', ['Đường có SSE nhỏ hơn', 'Đó là tiêu chí của OLS.'], ['Đường có tổng phần dư bằng 0', 'Nhiều đường có tổng 0.'], ['Đường đi qua nhiều điểm nhất', 'Không phải tiêu chí.']],
    story2: 'Một đường dự báo khác cho ba phần dư (y − ŷ): 2, −1, −1.', v2: { a: ['phần dư 1', 2], b: ['phần dư 2', -1], c: ['phần dư 3', -1] }
  }),
  '8.3': rule({
    title: 'quy trình đọc đồ thị phần dư', story: 'Sau khi khớp đường thẳng, vẽ phần dư theo giá trị dự báo.',
    name: ['Đồ thị “ổn” trông thế nào?', ['Rải quanh 0, không dạng cong, độ rộng đều', 'Ba điều cần kiểm.'], ['Nằm trên một đường cong', 'Cong nghĩa là mô hình bỏ sót dạng.'], ['Tất cả dương', 'Phần dư OLS dao động quanh 0.'], 'Phần còn lại sau mô hình không nên còn quy luật.'],
    act: ['Thấy độ rộng loe dần (hình phễu), trung bình vẫn 0. Kết luận?', ['Phương sai không đều; suy luận chuẩn cần xem lại', 'Trung bình 0 không loại được phễu.'], ['Mô hình ổn vì trung bình 0', 'OLS có hệ số chặn luôn cho tổng phần dư 0.'], ['Cần thêm số thập phân', 'Vấn đề là cấu trúc.'], 'Nhìn độ phân tán theo trục ngang.'],
    change: ['Phần dư tạo hình chữ U?', ['Quan hệ có dạng cong chưa được mô hình hóa', 'Cân nhắc số hạng khác hoặc biến đổi.'], ['Phương sai đều nên ổn', 'Dạng cong là vấn đề riêng.'], ['Bỏ các điểm ở hai đầu', 'Xóa dữ liệu không chữa mô hình.'], 'Chữ U là một quy luật còn sót.'],
    story2: 'Đồ thị mới: rải đều quanh 0 nhưng có một điểm rất xa.',
    again: ['Nên làm gì trước?', ['Kiểm điểm đó và xem kết quả đổi ra sao khi có và không có', 'Tìm hiểu trước khi quyết định.'], ['Xóa ngay', 'Có thể là dữ liệu thật.'], ['Bỏ qua', 'Điểm xa có thể kéo đường.'], 'Điểm xa có thể là lỗi nhập hoặc trường hợp thật.']
  }),
  '8.4': lesson({
    title: 'log biến tỷ số thành hiệu', story: 'Số người dùng ngày đầu là 100, mỗi kỳ nhân 2: 100, 200, 400, 800. Xét hai kỳ đầu, 100 và 200.',
    name: ['Tăng gấp đôi đều đặn thì trên thang log trông thế nào?', ['Đường thẳng', 'Tỷ số không đổi thành hiệu không đổi.'], ['Cong lên mạnh hơn', 'Đó là thang gốc.'], ['Nằm ngang', 'Vẫn đang tăng.']],
    ask: 'Dựng hiệu ln giữa hai kỳ.', v: { a: ['kỳ trước', 100], b: ['kỳ này', 200] }, f: 'ln(b)-ln(a)',
    wrongs: [['b-a', 'Đây là hiệu trên thang gốc.'], ['ln(a)+ln(b)', 'Cộng hai ln là ln của TÍCH; thay đổi cần hiệu.']],
    hint: 'Lấy ln từng số rồi trừ, hoặc ln của tỷ số.', why: 'ln 200 − ln 100 = ln 2 ≈ 0,693.',
    change: ['Có quan sát bằng 0 thì sao?', ['ln không xác định, phải xử lý hoặc chọn mô hình khác', 'log chỉ nhận số dương.'], ['ln 0 = 0', 'ln 0 không xác định.'], ['Cứ bỏ số 0 đi', 'Bỏ dữ liệu làm lệch kết quả.']],
    story2: 'Một dịch vụ khác: kỳ trước có 100 người dùng, kỳ này có 120.', v2: { a: ['kỳ trước', 100], b: ['kỳ này', 120] }
  }),
  '8.5': lesson({
    title: 'khoảng tin cậy cho hệ số', kind: MODEL, story: 'Hệ số ước lượng 0,6, SE 0,283, giá trị tới hạn t = 3,182.',
    name: ['Khoảng 95% chứa 0 nói gì?', ['Chưa đủ bằng chứng hệ số khác 0 ở mức 5% (hai phía)', 'Khớp với kiểm định hai phía.'], ['Hệ số bằng 0', 'Không bác bỏ khác với chứng minh bằng 0.'], ['Mô hình sai', 'Không suy ra được.']],
    ask: 'Dựng đầu DƯỚI của khoảng.', v: { b: ['hệ số ước lượng', 0.6], t: ['giá trị tới hạn', 3.182], e: ['sai số chuẩn', 0.283] }, f: 'b-t*e',
    wrongs: [['b-e', 'Thiếu giá trị tới hạn.'], ['b+t*e', 'Đây là đầu trên.']],
    hint: 'Ước lượng trừ giá trị tới hạn nhân SE.', why: '0,6 − 3,182 × 0,283 ≈ −0,30, nên khoảng chứa 0.',
    change: ['Kiểm định H₀: β = 0 hai phía ở 5% sẽ?', ['Không bác bỏ, khớp với khoảng chứa 0', 'Hai cách tương ứng.'], ['Bác bỏ', 'Trái với khoảng chứa 0.'], ['Không liên quan', 'Chúng tương ứng khi cùng mức và phương pháp.']],
    story2: 'Hệ số ước lượng 2, SE 0,5, giá trị tới hạn t = 2,101.', v2: { b: ['hệ số ước lượng', 2], t: ['giá trị tới hạn', 2.101], e: ['sai số chuẩn', 0.5] }
  }),
  '8.6': lesson({
    title: 'dải dự đoán rộng hơn dải trung bình (ŷ = 2,2 + 0,6x)', kind: MODEL, story: 'Từ cùng mẫu 5 điểm (x = 1..5, s² = 0,8, s ≈ 0,8944), đường hồi quy là ŷ = 2,2 + 0,6x. Tại x₀ = 3 có ŷ = 4 và SE của trung bình là 0,4.',
    name: ['Ở cùng x₀ và mức tin cậy, dải nào rộng hơn?', ['Dải dự đoán cho một quan sát mới', 'Cộng thêm biến thiên s² của chính quan sát mới đó.'], ['Dải cho trung bình', 'Trung bình ít dao động hơn từng cá thể.'], ['Bằng nhau', 'Quan sát mới còn có sai số riêng.']],
    ask: 'Dựng sai số chuẩn cho dự đoán một quan sát mới.', v: { s: ['độ lệch chuẩn phần dư s (√0,8)', 0.894427], m: ['SE của trung bình tại x₀ = 3', 0.4] }, f: '√(s^2+m^2)',
    wrongs: [['s+m', 'Cộng phương sai rồi mới lấy căn, không cộng thẳng hai độ lệch chuẩn.'], ['m', 'Đây là SE cho trung bình, thiếu biến thiên cá thể s².']],
    hint: 'Hai nguồn bất định độc lập: cộng bình phương rồi lấy căn.', why: '√(0,8 + 0,16) ≈ 0,9798; lớn hơn hẳn 0,4 của trung bình.',
    change: ['Cỡ mẫu tăng rất lớn thì sai số dự đoán cá nhân?', ['Tiến về độ lệch chuẩn sai số, không về 0', 'Dao động cá nhân vẫn còn.'], ['Về 0', 'Chỉ phần SE trung bình về 0.'], ['Tăng', 'Ước lượng tốt hơn.']],
    story2: 'Mô hình khác, tại một giá trị x: độ lệch chuẩn sai số 3, SE của trung bình 4.', v2: { s: ['độ lệch chuẩn sai số', 3], m: ['SE của trung bình', 4] }
  })
};
