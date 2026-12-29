/** Hình cơ chế chương 1–2. Mỗi `view(bước)` trả hình của đúng bước đó; bước 4 phá một điều kiện. Dữ liệu giả lập. */
import { cells, bars, plot, num, range, sum, g, bar, vline, once, rng } from './kit.js';

/** Tần suất cộng dồn của máy A khi xác suất thật là p. */
const running = (p, seed) => once(() => {
  const next = rng(seed);
  let hit = 0;
  return range(1000, (i) => { hit += next() < p ? 1 : 0; return hit / (i + 1); });
});
const goodRun = running(0.5, 11);
const wrongRun = running(0.4, 11);
const trace = (run) => (x) => run()[Math.min(999, Math.max(0, Math.round(x) - 1))];

const pmf = [0.5, 0.3, 0.15, 0.05];
const stepCdf = (p) => (x) => sum(p.filter((_, i) => i <= x));

export default {
  '1.1': {
    title: 'Vì sao không đếm lá mà phải cộng trọng số?',
    ask: ['Nếu coi bốn lá đồng khả năng, P(hủy) sẽ thành bao nhiêu?', '0,5, cao hơn hẳn giá trị thật', 'Vẫn 0,145', '0,25'],
    stages: ['Mỗi ô đại diện 5 đơn (200 ô = 1.000 đơn). Nhánh thứ nhất: 140 ô là 700 đơn trả trước, 60 ô là 300 đơn trả khi nhận.', 'Trong từng nhánh mới tách đơn hủy: 14 ô (70 đơn) là 10% của trả trước, 15 ô (75 đơn) là 25% của trả khi nhận.', 'Biến cố “hủy” gồm hai vùng: 14 + 15 = 29 ô, tức 145 đơn trên 1.000 = 0,07 + 0,075 = 0,145. Nhân dọc nhánh chính là lấy phần của một phần.', 'Đổi điều kiện (giả định, không phải dữ liệu gốc): bốn nhóm bằng nhau, mỗi vùng 50 ô = 250 đơn. Hai vùng hủy chiếm 100/200 = 0,5. Lúc này điều kiện đếm lá được thỏa mãn.'],
    guide: ['So diện tích hai vùng hủy, không so số lá', 'So số ô của bốn vùng ở từng bước', 'Cộng trọng số các lá thuộc biến cố'],
    view: (at) => cells([
      [g('Trả trước', 140, 'a', 'O'), g('Trả khi nhận', 60, 'b', 'C')],
      [g('Trả trước, hủy', 14, 'c', 'H'), g('Trả trước, không hủy', 126, 'a', 'O'), g('Khi nhận, hủy', 15, 'c', 'H'), g('Khi nhận, không hủy', 45, 'b', 'C')],
      [g('Trả trước, hủy', 14, 'c', 'H'), g('Trả trước, không hủy', 126, 'a', 'O', true), g('Khi nhận, hủy', 15, 'c', 'H'), g('Khi nhận, không hủy', 45, 'b', 'C', true)],
      [g('Trả trước, hủy', 50, 'c', 'H'), g('Trả trước, không hủy', 50, 'a', 'O', true), g('Khi nhận, hủy', 50, 'c', 'H'), g('Khi nhận, không hủy', 50, 'b', 'C', true)]
    ][at], { label: at === 3 ? 'Giả định bốn nhóm bằng nhau, 1 ô = 5 đơn' : '1.000 đơn hàng, 1 ô = 5 đơn', unit: 'ô' })
  },
  '1.2': {
    title: 'Vì sao hợp không phải là tổng hai số đếm?',
    ask: ['Cộng thẳng 30 + 25 thì bạn nào bị tính sai?', '12 bạn ở cả hai CLB, mỗi bạn bị tính hai lần', '17 bạn không ở CLB nào', 'Không bạn nào'],
    stages: ['60 sinh viên. Mỗi ô là một bạn, chưa phân nhóm.', 'Hai câu hỏi “có A không”, “có B không” chia bảng thành bốn vùng rời nhau: 18, 12, 13, 17.', 'Vùng mờ là A ∪ B. Phần còn lại vừa không A vừa không B: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ = 17. Đó là luật De Morgan nhìn bằng vùng.', 'Phá điều kiện “hai tập rời nhau”: ghép |A| = 30 với |B| = 25 thành 55 ô. 12 bạn xuất hiện hai lần nên chỉ có 43 bạn thật.'],
    guide: ['Vùng nào được giữ, vùng nào mờ', 'Bốn vùng không chồng nhau', 'Đổi câu “ít nhất một”, “không cái nào” thành vùng trước khi cộng'],
    view: (at) => cells([
      [g('Sinh viên', 60, 'd', '·')],
      [g('Chỉ A', 18, 'a', 'A'), g('Cả A và B', 12, 'c', '2'), g('Chỉ B', 13, 'b', 'B'), g('Không A, không B', 17, 'd', '·')],
      [g('Chỉ A', 18, 'a', 'A', true), g('Cả A và B', 12, 'c', '2', true), g('Chỉ B', 13, 'b', 'B', true), g('Không A, không B', 17, 'd', '·')],
      [g('Chỉ A', 18, 'a', 'A'), g('Cả hai, tính trong |A|', 12, 'c', '1'), g('Cả hai, tính lại trong |B|', 12, 'e', '2'), g('Chỉ B', 13, 'b', 'B')]
    ][at], { label: 'Sinh viên theo vùng', unit: 'ô' })
  },
  '1.4': {
    title: 'Tần suất tiến về đâu khi thử nhiều lần?',
    ask: ['Nếu xác suất thật của máy A là 0,4 chứ không phải 0,5, tần suất sau 1.000 lượt sẽ ở đâu?', 'Quanh 0,4, dù mô hình ghi 0,5', 'Vẫn về 0,5 vì đó là mô hình', 'Không ổn định ở đâu cả'],
    stages: ['Trọng số 5 : 3 : 2 mới chỉ là tỷ lệ so sánh, tổng là 10.', 'Chia cho tổng 10 để ba số không âm có tổng bằng 1: 0,5; 0,3; 0,2.', 'Mô phỏng 1.000 request theo mô hình. Lúc đầu tần suất máy A dao động mạnh, sau đó áp sát P(A) = 0,5.', 'Phá điều kiện “mô hình đúng”: request thật đến A với xác suất 0,4. Đường tần suất ổn định ở chỗ khác. Lệch ít ở vài chục lượt là bình thường; lệch bền ở nhiều lượt mới đáng nghi.'],
    guide: ['Độ dao động ở đầu và cuối đường', 'Mô hình là đường ngang, dữ liệu là đường gấp khúc', 'Xem số lượt thử trước khi kết luận mô hình sai'],
    view: (at) => [
      () => bars([bar('Máy A', 5), bar('Máy B', 3, 'b'), bar('Máy C', 2, 'c')], { label: 'Trọng số' }),
      () => bars([bar('Máy A', 0.5), bar('Máy B', 0.3, 'b'), bar('Máy C', 0.2, 'c')], { label: 'Xác suất sau khi chia cho tổng', max: 1 }),
      () => plot({ x: [1, 1000], y: [0, 1], curves: [{ f: trace(goodRun), name: 'tần suất máy A (mô phỏng)' }, { f: () => 0.5, cls: 'b', name: 'mô hình P(A) = 0,5' }], label: 'Tần suất máy A theo số request', xlabel: 'số request', ylabel: 'tần suất' }),
      () => plot({ x: [1, 1000], y: [0, 1], curves: [{ f: trace(wrongRun), cls: 'e', name: 'tần suất khi xác suất thật là 0,4' }, { f: () => 0.5, cls: 'b', name: 'mô hình P(A) = 0,5' }], label: 'Tần suất máy A khi mô hình sai', xlabel: 'số request', ylabel: 'tần suất' })
    ][at]()
  },
  '1.5': {
    title: 'Phần chung quyết định P(A ∪ B) thế nào?',
    ask: ['P(cả hai lỗi) có thể bằng 0,10 khi P(API) = 0,08 không?', 'Không, phần chung không thể lớn hơn chính P(API)', 'Có, miễn nhỏ hơn 0,12', 'Có, khi hai lỗi độc lập'],
    stages: ['Hai con số được cho riêng: giao diện 0,12, API 0,08. Phần chung 0,03 nằm trong cả hai.', 'Cắt thành ba mảnh rời nhau: 0,09 + 0,03 + 0,05 = 0,17.', 'Cho phần chung j thay đổi: P(A ∪ B) = 0,20 − j. Tại j = 0 (xung khắc) mới được cộng thẳng ra 0,20; tại j = 0,03 ta có 0,17.', 'Phá điều kiện: j = 0,10 vượt P(API) = 0,08 làm mảnh “chỉ API” thành −0,02. Xác suất âm nghĩa là dữ kiện mâu thuẫn, không phải tính sai.'],
    guide: ['Mảnh 0,03 nằm ở đâu', 'Mỗi phần chung chỉ được tính một lần', 'Kiểm tra j nằm từ 0 đến min(P(A), P(B)) trước khi dùng công thức'],
    view: (at) => [
      () => bars([bar('Giao diện (gồm cả hai)', 0.12), bar('API (gồm cả hai)', 0.08, 'b')], { label: 'Xác suất cho riêng', max: 0.2 }),
      () => bars([bar('Chỉ giao diện', 0.09), bar('Cả hai', 0.03, 'c'), bar('Chỉ API', 0.05, 'b')], { label: 'Ba mảnh rời nhau', max: 0.2 }),
      () => plot({ x: [0, 0.08], y: [0, 0.25], curves: [{ f: (j) => 0.2 - j, name: 'P(A ∪ B) = 0,20 − j' }], points: [{ x: 0, y: 0.2, cls: 'b', name: 'xung khắc' }, { x: 0.03, y: 0.17, cls: 'c', name: 'case này' }], label: 'P(ít nhất một lỗi) theo phần chung j', xlabel: 'phần chung j', ylabel: 'P(A ∪ B)' }),
      () => plot({ x: [0, 0.12], y: [-0.05, 0.1], curves: [{ f: (j) => 0.08 - j, cls: 'b', name: 'P(chỉ API) = 0,08 − j' }, { f: () => 0, cls: 'd', name: 'mức 0' }], points: [{ x: 0.1, y: -0.02, cls: 'e', name: 'j = 0,10: xác suất âm' }], label: 'Mảnh chỉ API khi phần chung quá lớn', xlabel: 'phần chung j', ylabel: 'P(chỉ API)' })
    ][at]()
  },
  '1.6': {
    title: 'Điều kiện làm đổi mẫu số ra sao?',
    ask: ['Bộ ảnh không có ảnh hồng ngoại nào. P(lỗi | hồng ngoại) bằng bao nhiêu?', 'Không xác định, vì nhóm điều kiện rỗng', 'Bằng 0, vì không có lỗi nào', 'Bằng P(lỗi) = 0,08'],
    stages: ['1.000 ảnh, mỗi ô là 20 ảnh. Chưa biết gì thêm: 4 ô lỗi trên 50 ô, tức 8%.', 'Biết ảnh thiếu sáng: mọi ô đủ sáng mờ đi. Còn 10 ô, 2 ô lỗi: P(lỗi | thiếu sáng) = 2/10.', 'Đổi điều đã biết thành “ảnh bị lỗi”: chỉ còn 4 ô, 2 ô thiếu sáng: P(thiếu sáng | lỗi) = 2/4. Tử số vẫn là 2 ô đó, mẫu số đã khác.', 'Phá điều kiện P(B) > 0: hỏi về ảnh hồng ngoại, nhóm này không có ảnh nào. Mọi ô đều mờ, phép chia là 0/0 nên không xác định.'],
    guide: ['Những ô còn sáng', 'Mẫu số là số ô còn sáng', 'Gọi tên nhóm điều kiện trước khi chia'],
    view: (at) => {
      const dim = [[0, 0, 0, 0], [0, 0, 1, 1], [0, 1, 0, 1], [1, 1, 1, 1]][at].map(Boolean);
      return cells([g('Thiếu sáng, lỗi', 2, 'c', 'L', dim[0]), g('Thiếu sáng, đúng', 8, 'a', '✓', dim[1]), g('Đủ sáng, lỗi', 2, 'c', 'L', dim[2]), g('Đủ sáng, đúng', 38, 'b', '✓', dim[3])],
        { cols: 10, label: `Mỗi ô 20 ảnh. ${['Tất cả ảnh', 'Chỉ ảnh thiếu sáng', 'Chỉ ảnh lỗi', 'Không ảnh nào thuộc nhóm hồng ngoại'][at]}`, unit: 'ô' });
    }
  },
  '1.7': {
    title: 'Khi nào được nhân hai xác suất?',
    ask: ['Hai máy dùng chung nguồn điện, tỷ lệ hỏng riêng vẫn 10% và 20%. P(cả hai hỏng) thay đổi thế nào?', 'Có thể lớn hơn nhiều so với 0,02', 'Vẫn đúng 0,02 vì hai tỷ lệ riêng không đổi', 'Bằng 0,30'],
    stages: ['100 ngày: máy 1 hỏng 10 ngày.', 'Độc lập nghĩa là máy 2 hỏng với cùng tỷ lệ 20% trong cả hai nhóm ngày: 2 trong 10 ngày, và 18 trong 90 ngày.', 'Vì vậy phần chung là 20% của 10%: 0,2 × 0,1 = 0,02. Phép nhân chỉ là “cùng tỷ lệ trong mọi nhóm”.', 'Phá điều kiện: chung nguồn điện, máy 2 hỏng 8 trong 10 ngày máy 1 hỏng. Tỷ lệ riêng vẫn 10% và 20%, nhưng P(cả hai hỏng) = 0,08, gấp bốn lần con số nhân ra.'],
    guide: ['Tỷ lệ máy 2 hỏng trong từng nhóm ngày', 'Hai tỷ lệ riêng không quyết định phần chung', 'Hỏi về nguyên nhân chung trước khi nhân'],
    view: (at) => cells([
      [g('Máy 1 hỏng', 10, 'c', '1'), g('Máy 1 chạy', 90, 'd', '·')],
      [g('Cả hai hỏng', 2, 'e', 'X'), g('Chỉ máy 1 hỏng', 8, 'c', '1'), g('Chỉ máy 2 hỏng', 18, 'a', '2'), g('Cả hai chạy', 72, 'd', '·')],
      [g('Cả hai hỏng', 2, 'e', 'X'), g('Chỉ máy 1 hỏng', 8, 'c', '1', true), g('Chỉ máy 2 hỏng', 18, 'a', '2', true), g('Cả hai chạy', 72, 'd', '·', true)],
      [g('Cả hai hỏng', 8, 'e', 'X'), g('Chỉ máy 1 hỏng', 2, 'c', '1'), g('Chỉ máy 2 hỏng', 12, 'a', '2'), g('Cả hai chạy', 78, 'd', '·')]
    ][at], { cols: 10, label: '100 ngày của hai máy', unit: 'ngày' })
  },
  '1.8': {
    title: 'Vì sao tổng lỗi là trung bình có trọng số?',
    ask: ['Nếu 5% request đi qua cả B và C mà vẫn cộng ba nhánh, điều gì xảy ra?', 'Tổng tỷ trọng thành 105%, phần chung bị đếm hai lần', 'Không sao, vì tổng lỗi không đổi', 'Tổng tỷ trọng giảm còn 95%'],
    stages: ['1.000 request chia theo mô hình: 600 A, 300 B, 100 C. Ba nhóm rời nhau và phủ hết.', 'Tỷ lệ lỗi trong từng nhóm: 2%, 4%, 10%. Chỉ nhìn cột này dễ tưởng C gây ra phần lớn lỗi.', '34 lỗi xếp theo nguồn: 12 từ A, 12 từ B, 10 từ C. Tỷ lệ lỗi cao nhân với nhóm nhỏ vẫn ra ít lỗi.', 'Phá điều kiện “rời nhau”: 5% request qua cả B và C. Ba tỷ trọng cộng thành 1,05 nên công thức đếm lặp phần chung.'],
    guide: ['Số ô của từng mô hình ở bước 3', 'Đóng góp = tỷ trọng × tỷ lệ lỗi', 'Kiểm tra các nhóm rời nhau và phủ hết trước khi cộng'],
    view: (at) => [
      () => bars([bar('A', 0.6), bar('B', 0.3, 'b'), bar('C', 0.1, 'c')], { label: 'Tỷ trọng request', max: 1 }),
      () => bars([bar('A', 0.02), bar('B', 0.04, 'b'), bar('C', 0.1, 'c')], { label: 'Tỷ lệ lỗi trong từng mô hình' }),
      () => cells([g('Lỗi từ A', 12, 'a', 'A'), g('Lỗi từ B', 12, 'b', 'B'), g('Lỗi từ C', 10, 'c', 'C')], { cols: 12, label: '34 lỗi trong 1.000 request', unit: 'lỗi' }),
      () => bars([bar('A', 0.6), bar('B (gồm 5% chung)', 0.35, 'b'), bar('C (gồm 5% chung)', 0.1, 'c'), bar('Cộng lại', 1.05, 'e')], { label: 'Tỷ trọng khi hai nhóm chồng nhau', max: 1.05 })
    ][at]()
  },
  '2.1': {
    title: 'Vì sao bộ lọc tốt vẫn báo nhầm nhiều?',
    ask: ['Giữ nguyên TPR 90% và FPR 5%, tăng tỷ lệ rác từ 1% lên 10%. Precision thay đổi thế nào?', 'Tăng mạnh, lên khoảng 67%', 'Không đổi, vì bộ lọc không đổi', 'Giảm, vì có nhiều rác hơn'],
    stages: ['10.000 email: chỉ 100 thư rác, 9.900 thư thường. Nhóm thường đông gấp 99 lần.', 'Bộ lọc bắt 90 trong 100 thư rác, và gắn nhầm 5% của 9.900 là 495 thư thường.', 'Đã biết email bị gắn cờ thì chỉ nhìn 585 thư bị cờ. Mỗi ô là 15 thư: 6 ô rác, 33 ô thường. P(rác | cờ) = 6/39 ≈ 0,154.', 'Đổi tỷ lệ nền thành 10%, bộ lọc giữ nguyên: cờ gồm 900 thư rác và 450 thư thường. Precision = 2/3. Precision không phải tính chất riêng của bộ lọc.'],
    guide: ['Chỉ các ô bị gắn cờ', 'Hai nhóm nền chênh nhau làm báo nhầm áp đảo', 'Hỏi tỷ lệ nền nơi sử dụng trước khi tin precision'],
    view: (at) => [
      () => bars([bar('Thư rác', 100, 'c'), bar('Thư thường', 9900)], { label: 'Số email' }),
      () => bars([bar('Rác, bị cờ', 90, 'c'), bar('Rác, bỏ sót', 10, 'd'), bar('Thường, bị cờ', 495, 'e')], { label: 'Số email theo quyết định của bộ lọc' }),
      () => cells([g('Rác bị cờ', 6, 'c', 'R'), g('Thường bị cờ', 33, 'a', 'T')], { cols: 13, label: '585 email bị cờ, mỗi ô 15 email', unit: 'ô' }),
      () => cells([g('Rác bị cờ', 20, 'c', 'R'), g('Thường bị cờ', 10, 'a', 'T')], { cols: 10, label: '1.350 email bị cờ khi tỷ lệ nền 10%, mỗi ô 45 email', unit: 'ô' })
    ][at]()
  },
  '2.2': {
    title: 'CDF bậc thang được dựng từ PMF thế nào?',
    ask: ['Nếu quên ghi P(X = 3) = 0,05, đường F(x) sẽ sai ở đâu?', 'Dừng ở 0,95, không lên tới 1', 'Giảm xuống sau x = 2', 'Vẫn lên tới 1'],
    stages: ['PMF: mỗi cột là xác suất tại đúng một giá trị.', 'Đi từ trái sang phải, tới giá trị nào thì F nhảy lên đúng bằng cột đó. Giữa hai giá trị F nằm ngang.', 'F(1) = 0,50 + 0,30 = 0,80 chạm mức mục tiêu. Khoảng cách còn lại lên 1 là P(X > 1) = 0,20.', 'Phá điều kiện “tổng bằng 1”: bỏ quên giá trị 3 thì F chỉ tới 0,95. Mọi xác suất đuôi tính bằng 1 − F đều thừa 0,05.'],
    guide: ['Độ cao từng bậc nhảy', 'Bậc nhảy tại x chính là P(X = x)', 'Đọc F cho “tối đa k”, đọc 1 − F cho “hơn k”'],
    view: (at) => [
      () => bars(pmf.map((p, i) => bar(`x = ${i}`, p)), { label: 'P(X = x)', max: 1 }),
      () => plot({ x: [-0.5, 4], y: [0, 1.1], curves: [{ f: stepCdf(pmf), name: 'F(x)' }], label: 'CDF bậc thang', xlabel: 'số lần thử lại', ylabel: 'F(x)' }),
      () => plot({ x: [-0.5, 4], y: [0, 1.1], curves: [{ f: stepCdf(pmf), name: 'F(x)' }, { f: () => 0.8, cls: 'b', name: 'mục tiêu 0,80' }], points: [{ x: 1, y: 0.8, cls: 'c', name: 'F(1) = 0,80' }], segments: [{ x1: 1, x2: 1, y1: 0.8, y2: 1, cls: 'e', name: 'P(X > 1) = 0,20' }], label: 'CDF và mục tiêu 80%', xlabel: 'số lần thử lại', ylabel: 'F(x)' }),
      () => plot({ x: [-0.5, 4], y: [0, 1.1], curves: [{ f: stepCdf(pmf.slice(0, 3)), cls: 'e', name: 'F thiếu giá trị 3' }, { f: () => 1, cls: 'b', name: 'mức 1' }], label: 'CDF khi tổng xác suất chỉ 0,95', xlabel: 'số lần thử lại', ylabel: 'F(x)' })
    ][at]()
  },
  '2.3': {
    title: 'Diện tích, không phải chiều cao',
    ask: ['Giữ miền [0; 0,5] nhưng độ trễ dồn về phía nhỏ. Tỷ lệ vượt 0,35 giây thay đổi thế nào?', 'Nhỏ hơn 0,30', 'Vẫn 0,30 vì miền không đổi', 'Lớn hơn 0,30'],
    in: { label: 'Ngưỡng c (giây)', min: 0, max: 0.5, step: 0.05, value: 0.35 },
    stages: ['Mật độ đều cao 2 trên [0; 0,5]. Số 2 có đơn vị 1/giây, không phải xác suất.', 'Toàn bộ diện tích: rộng 0,5 nhân cao 2 bằng 1. Đây là điều kiện để đường này là mật độ.', (c) => `P(X > ${num(c)}) là diện tích bên phải: ${num(0.5 - c)} × 2 = ${num(2 * (0.5 - c))}. Phần bên trái là F(${num(c)}) = ${num(2 * c)}.`, (c) => `Phá điều kiện “đều”: mật độ giảm dần 8(0,5 − x), diện tích vẫn bằng 1. Cùng ngưỡng ${num(c)} nhưng đuôi chỉ còn ${num(4 * (0.5 - c) ** 2)}. Kết luận SLA phụ thuộc hình dạng mật độ.`],
    guide: ['Vùng tô bên phải ngưỡng', 'Xác suất là diện tích; chiều cao có thể vượt 1', 'Kiểm tra hình dạng mật độ trước khi tính đuôi'],
    view: (at, c) => plot({
      x: [0, 0.5], y: [0, 4],
      curves: [at < 3 ? { f: () => 2, shade: [[], [[0, 0.5]], [[c, 0.5]]][at], name: 'mật độ đều f = 2' } : { f: (x) => 8 * (0.5 - x), cls: 'e', shade: [], name: 'mật độ giảm dần' }].map((k) => (at === 3 ? { ...k, cls: 'c', shade: [[c, 0.5]] } : k)),
      segments: at >= 2 ? [vline(c, 4, `c = ${num(c)}`, 'e')] : [],
      label: `Mật độ độ trễ, bước ${at + 1}`, xlabel: 'độ trễ (giây)', ylabel: 'mật độ (1/giây)'
    })
  },
  '2.4': {
    title: 'Hai biên không xác định bảng chung',
    ask: ['Giữ nguyên hai biên (50/50 và 70/30), ô “chậm và lỗi” có bắt buộc bằng 20 không?', 'Không, nhiều bảng khác nhau có cùng hai biên', 'Có, biên quyết định mọi ô', 'Có, nếu tổng vẫn là 100'],
    stages: ['100 request, mỗi request nằm trong đúng một ô: 40, 10, 30, 20.', 'Gom theo hàng: nhanh 40 + 10 = 50, chậm 30 + 20 = 50. Đây là biên của tốc độ.', 'Gom theo cột: lỗi 10 + 20 = 30. Trong 30 lỗi có 20 request chậm: P(chậm, lỗi) = 0,20 còn P(chậm)·P(lỗi) = 0,15.', 'Phá mối liên hệ nhưng giữ hai biên: 35, 15, 35, 15. Vẫn 50/50 và 70/30, nhưng ô chung là 0,15. Hai báo cáo biên giống hệt nhau, câu chuyện khác nhau.'],
    guide: ['Bốn ô và cách gom chúng', 'Biên chỉ là tổng, đã làm mất cách ghép', 'Lưu dữ liệu ghép theo từng request'],
    view: (at) => {
      const [a, b, c, d] = at === 3 ? [35, 15, 35, 15] : [40, 10, 30, 20];
      const dim = at === 2;
      return at === 1
        ? cells([g('Nhanh', 50, 'a', 'N'), g('Chậm', 50, 'c', 'C')], { cols: 10, label: 'Biên hàng: tốc độ', unit: 'request' })
        : cells([g('Nhanh, thành công', a, 'a', 'N', dim), g('Nhanh, lỗi', b, 'd', 'n'), g('Chậm, thành công', c, 'b', 'C', dim), g('Chậm, lỗi', d, 'e', 'c')], { cols: 10, label: 'Bảng chung của 100 request', unit: 'request' });
    }
  },
  '2.5': {
    title: 'Chuẩn hóa trong từng nhóm rồi mới so',
    ask: ['Thêm mạng vệ tinh nhưng chưa có request nào. P(lỗi | vệ tinh) nên ghi thế nào?', 'Không xác định', '0', '0,40 như tỷ lệ chung'],
    stages: ['Số lỗi thô: WiFi 14, di động 26. Chưa so được vì chưa nói đến số request của nhóm.', 'Chia trong từng nhóm 50 request: 0,28 và 0,52. Mỗi nhóm giờ là một phân phối riêng có tổng 1.', 'Nếu loại mạng không liên quan tới lỗi thì P(di động, lỗi) phải bằng 0,5 × 0,4 = 0,20. Bảng cho 0,26 nên trong mẫu này hai biến không độc lập.', 'Phá điều kiện “nhóm có dữ liệu”: mạng vệ tinh 0 request, phép chia 0/0 không xác định. Ghi 0 sẽ biến “chưa biết” thành “không bao giờ lỗi”.'],
    guide: ['Hai cột sau khi chuẩn hóa', 'Độc lập là mọi nhóm có cùng phân phối', 'Ghi rõ cỡ từng nhóm, kể cả nhóm rỗng'],
    view: (at) => [
      () => bars([bar('WiFi', 14), bar('Di động', 26, 'c')], { label: 'Số lỗi' }),
      () => bars([bar('P(lỗi | WiFi)', 0.28), bar('P(lỗi | di động)', 0.52, 'c'), bar('P(lỗi) chung', 0.4, 'd')], { label: 'Tỷ lệ lỗi', max: 1 }),
      () => bars([bar('Ô chung quan sát', 0.26, 'c'), bar('Tích hai biên', 0.2, 'd')], { label: 'P(di động, lỗi)', max: 0.5 }),
      () => bars([bar('WiFi (50)', 0.28), bar('Di động (50)', 0.52, 'c'), bar('Vệ tinh (0)', 0, 'd', 'không xác định')], { label: 'Tỷ lệ lỗi theo nhóm', max: 1 })
    ][at]()
  }
};
