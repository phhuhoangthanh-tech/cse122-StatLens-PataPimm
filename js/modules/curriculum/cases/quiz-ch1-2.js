/**
 * Câu dự đoán gắn với hình của case mở đầu (13 bài chương 1 và 2).
 * options: [lời, dấu]; dấu thứ i nói kết quả thứ i của case: + tăng, - giảm, 0 giữ nguyên, . không bàn tới.
 * Phần chấm so dấu với hai lần chạy mô hình thật, không có đáp án viết sẵn.
 * hl: khóa tô ở tình huống dự đoán; on(p): khóa tô ở mọi giá trị, dùng khi chính vùng tô là điều đang đổi.
 * pick: chọn các phần của hình rồi cộng; `right` là chỉ số các phần cần chọn.
 */
import { vi } from './kit.js';

export const QUIZ = {
  '1.1': {
    say: ({ w, a, b }) => `${w * 10} đơn trả trước, hủy ${vi(w * a / 10)}; ${(100 - w) * 10} đơn trả khi nhận, hủy ${vi((100 - w) * b / 10)}. Tổng ${vi((w * a + (100 - w) * b) / 10)}/1.000 đơn.`,
    simpler: 'Một nhánh một lần: lấy số đơn của nhánh, rồi lấy phần bị hủy trong đúng số đó.',
    ask: 'Đơn trả trước chiếm 90% đơn thay vì 70%, hai tỷ lệ hủy giữ nguyên. Vẫn 1.000 đơn: tổng số đơn bị hủy thay đổi thế nào?',
    options: [['Tổng số đơn hủy giảm', '..-'], ['Tổng số đơn hủy tăng', '..+'], ['Tổng số đơn hủy giữ nguyên', '..0']],
    test: { w: 90 }, hl: '0.0 1.0',
    why: 'Thêm 20 đơn hủy bên trả trước (70 thành 90) nhưng bớt 50 bên trả khi nhận (75 thành 25), nên tổng giảm 30, từ 145 còn 115. Mỗi lá bằng trọng số nhánh nhân tỷ lệ hủy. Đơn chuyển từ nhánh trả khi nhận (hủy 25%) sang nhánh trả trước (hủy 10%), nên phần mất lớn hơn phần thêm.',
    counter: { set: { w: 50, a: 50, b: 50 }, hl: '0.0 1.0', say: 'Ở bộ số này bốn lá cùng nặng 0,25, nên đếm 2 lá trên 4 lá cho đúng 0,5. Đếm lá chỉ đúng khi các lá đồng khả năng.' },
    pick: { ask: 'Trong 1.000 đơn có bao nhiêu đơn bị hủy? Chọn các lá thuộc biến cố “đơn bị hủy”.', total: 1000, unit: 'đơn', right: [0, 2],
      parts: ({ w, a, b }) => [['trả trước–hủy', w * a / 10, '0.0'], ['trả trước–không hủy', w * (100 - a) / 10, '0.1'], ['khi nhận–hủy', (100 - w) * b / 10, '1.0'], ['khi nhận–không hủy', (100 - w) * (100 - b) / 10, '1.1']] }
  },
  '1.2': {
    say: ({ a, b, j }) => (j > Math.min(a, b) || a + b - j > 60 ? '' : j === 0 ? `Hai CLB không có bạn chung nên cộng ${a} và ${b} được ${a + b}.`
      : `Chung ${j}: chỉ A còn ${a - j}, chỉ B còn ${b - j}, ít nhất một là ${a} + ${b} − ${j} = ${a + b - j}.${j === b ? ' Mọi bạn CLB Web đều ở CLB AI, nên chỉ riêng “chỉ B” bằng 0.' : ''}`),
    simpler: 'Chỉ nhìn hàng CLB AI: hai ô trong hàng phải cộng lại đúng bằng số bạn CLB AI.',
    ask: 'Số bạn ở cả hai CLB tăng từ 12 lên 20, còn |A| = 30 và |B| = 25 giữ nguyên. Bốn ô của bảng đổi thế nào?',
    options: [['Hai ô “chỉ A”, “chỉ B” giảm, hợp giảm, ô ngoài tăng', '---+'], ['Hợp tăng vì thêm người vào câu lạc bộ', '..+.'], ['Chỉ ô chung đổi, ba ô còn lại giữ nguyên', '00.0']],
    test: { j: 20 }, hl: '0.1 0.2 1.1 1.2',
    why: 'Hàng A phải cộng lại 30, cột B phải cộng lại 25. Ô chung thêm 8 thì mỗi ô “chỉ” mất 8, hợp mất 8 và ô ngoài thêm 8.',
    counter: { set: { j: 0 }, hl: '0.1', say: 'Hai CLB không có bạn chung nên cộng 30 và 25 được 55. Chỉ lúc xung khắc như vậy mới được cộng thẳng.' },
    pick: { ask: 'Chọn các ô của “ở ít nhất một câu lạc bộ”.', total: 60, unit: 'bạn', right: [0, 1, 2],
      parts: ({ a, b, j }) => [['A và B', j, '0.1'], ['chỉ A', a - j, '0.2'], ['chỉ B', b - j, '1.1'], ['ngoài cả hai', 60 - a - b + j, '1.2']] }
  },
  '1.3': {
    ask: 'Nhóm có 9 người thay vì 8, vẫn chọn 3. Số nhóm và số cách phân vai đổi thế nào so với nhau?',
    options: [['Cả hai tăng, nhưng mỗi nhóm vẫn ứng với đúng 6 cách phân vai', '++0'], ['Cả hai tăng và mỗi nhóm ứng với nhiều cách phân vai hơn', '+++'], ['Chỉ số cách phân vai tăng', '0+.']],
    test: { n: 9 }, hl: '0 1',
    why: 'Ba người được chọn luôn đổi vai cho nhau theo 3! = 6 cách. Con số 6 chỉ phụ thuộc k, không phụ thuộc n.',
    counter: { set: { n: 1, k: 3 }, hl: '', say: 'Một người thì không chọn được ba người khác nhau: có 0 cách, và tỷ số A/C là 0/0 nên không có nghĩa. Công thức tổ hợp cần k ≤ n khi không cho lặp.' }
  },
  '1.4': {
    ask: 'Tăng trọng số của A từ 5 lên 8, B và C vẫn là 3 và 2. Ba ô xác suất đổi thế nào?',
    options: [['P(A) tăng, P(B) và P(C) cùng giảm', '+--'], ['P(A) tăng, P(B) và P(C) đứng yên', '+00'], ['Ba ô đứng yên vì vẫn là ba máy', '000']],
    test: { a: 8 }, hl: 'c2',
    why: 'Mẫu số là tổng trọng số, đổi từ 10 thành 13. Trọng số B vẫn là 3 nhưng 3/13 nhỏ hơn 3/10.',
    counter: { set: { a: 0, b: 0, c: 0 }, hl: '', say: 'Cả ba trọng số bằng 0 thì tổng bằng 0, không chuẩn hóa được. Trọng số không âm vẫn chưa đủ: tổng phải dương.' }
  },
  '1.5': {
    ask: 'P(cả hai) tăng từ 3% lên 8%, tức mọi lỗi API đều đi kèm lỗi giao diện. P(ít nhất một lỗi) đổi ra sao?',
    options: [['Giảm, vì phần đếm trùng lớn hơn', '-+'], ['Tăng, vì có nhiều lỗi chung hơn', '+-'], ['Giữ nguyên, vì hai xác suất riêng không đổi', '00']],
    test: { j: 8 }, hl: '0 1 2',
    why: 'P(A) và P(B) giữ nguyên, nên phần giao thêm 0,05 thì hợp bớt đúng 0,05. Lúc này B nằm trọn trong A và hợp bằng P(A) = 0,12.',
    counter: { set: { j: 0 }, hl: '0 1 2', say: 'Phần giao bằng 0 thì P(A ∪ B) = 0,12 + 0,08 = 0,20. Phép cộng thẳng chỉ đúng ở trường hợp xung khắc này.' }
  },
  '1.6': {
    say: ({ a, b }) => `Trong 200 ảnh thiếu sáng có ${a} lỗi. Trong ${a + b} ảnh lỗi có ${a} ảnh thiếu sáng. Hai câu dùng hai mẫu số khác nhau.${a + b ? '' : ' Không có ảnh lỗi nên câu thứ hai không xác định.'}`,
    simpler: 'Đọc điều đã biết trước, chỉ tay vào đúng hàng hoặc cột đó, rồi mới đếm.',
    ask: 'Số ảnh đủ sáng bị lỗi tăng từ 40 lên 200, hàng thiếu sáng giữ nguyên. Tỷ lệ nào đứng yên?',
    options: [['P(lỗi | thiếu sáng) đứng yên, còn P(thiếu sáng | lỗi) giảm', '0+-'], ['P(thiếu sáng | lỗi) đứng yên vì ảnh thiếu sáng không đổi', '..0'], ['Cả ba cùng tăng vì có nhiều lỗi hơn', '+++']],
    test: { b: 200 }, hl: 'c1',
    why: 'P(lỗi | thiếu sáng) chỉ nhìn hàng 200 ảnh thiếu sáng. P(thiếu sáng | lỗi) lấy cột “Lỗi” làm mẫu số, và cột đó vừa đầy thêm từ 80 lên 240.',
    counter: { set: { a: 0, b: 0 }, hl: 'c1', say: 'Không ảnh nào lỗi thì P(thiếu sáng | lỗi) = 0/0, không xác định. Hai tỷ lệ kia vẫn tính được và bằng 0 vì mẫu số của chúng khác 0.' },
    pick: { ask: 'Biết ảnh bị lỗi. Chọn các ô tạo thành mẫu số.', total: 1000, unit: 'ảnh', right: [0, 2],
      parts: ({ a, b }) => [['thiếu sáng, lỗi', a, '0.1'], ['thiếu sáng, đúng', 200 - a, '0.2'], ['đủ sáng, lỗi', b, '1.1'], ['đủ sáng, đúng', 800 - b, '1.2']] }
  },
  '1.7': {
    ask: 'P(máy 2 hỏng) tăng gấp đôi, từ 20% lên 40%. Nhánh “cả hai hỏng” đổi thế nào?',
    options: [['Tăng gấp đôi, nên P(ít nhất một chạy) giảm nhẹ', '+-'], ['Đứng yên vì máy 1 không đổi', '00'], ['Tăng, và P(ít nhất một chạy) cũng tăng', '++']],
    test: { b: 40 }, hl: '0.1',
    why: 'Khi độc lập, nhánh sau có cùng xác suất dù máy 1 ra sao, nên P(cả hai hỏng) = 0,1 × P(máy 2 hỏng). Hai kết quả là biến cố đối nên một tăng thì một giảm.',
    counter: { set: { a: 0, b: 20 }, hl: '0.1', say: 'Máy 1 không bao giờ hỏng thì P(cả hai hỏng) = 0 dù máy 2 vẫn hỏng 20%. Nhưng nếu hai máy chung nguồn điện, phép nhân này không còn dùng được.' }
  },
  '1.8': {
    ask: 'Chuyển 20% request từ mô hình A sang mô hình C. Ba tỷ lệ lỗi giữ nguyên. Tỷ lệ lỗi chung đổi ra sao?',
    options: [['Tăng, vì C lỗi nhiều hơn A và giờ nhận nhiều request hơn', '+++'], ['Giữ nguyên, vì không mô hình nào kém đi', '.0.'], ['Tăng, nhưng phần C trong số lỗi vẫn như cũ', '.+0']],
    test: { a: 40, b: 30 }, hl: '2.3 3.3',
    why: 'Đóng góp = tỷ trọng × tỷ lệ lỗi. C từ 10% lên 30% nên góp 0,03 thay vì 0,01.',
    counter: { set: { a: 60, b: 60 }, hl: '', say: 'A và B cộng lại 120% thì không còn là phân hoạch, nên mô hình từ chối tính. Công thức xác suất đầy đủ cần các phần rời nhau và cộng đúng 100%.' }
  },
  '2.1': {
    ask: 'Đem cùng bộ lọc sang nơi có 10% thư rác thay vì 1%. TPR và FPR giữ nguyên. Cột “Gắn cờ” đổi thế nào?',
    options: [['TP tăng, FP giảm nhẹ, nên cảnh báo đáng tin hơn', '+-+.'], ['Precision giữ nguyên vì bộ lọc không đổi', '..0.'], ['TP và FP cùng tăng, precision giảm', '++-.']],
    test: { r: 10 }, hl: '0.1 1.1 2.1',
    why: 'Thư rác đông gấp 10 nên TP từ 90 lên 900; thư thường bớt đi nên FP từ 495 xuống 450. Precision đi theo tỷ lệ nền, dù TPR và FPR đứng yên.',
    counter: { set: { t: 0, f: 0 }, hl: '2.1', say: 'Không gắn cờ email nào: precision là 0/0 nên không xác định, trong khi accuracy vẫn 99%. Accuracy cao không nói gì về giá trị của cảnh báo.' }
  },
  '2.2': {
    ask: 'Dời giới hạn từ k = 1 sang k = 2. F và phần đuôi đổi bao nhiêu?',
    options: [['F tăng đúng bằng P(X = 2), phần đuôi giảm đúng bằng thế', '+-'], ['F giảm vì P(X = 2) nhỏ hơn P(X = 1)', '-.'], ['Cả F và phần đuôi cùng tăng', '++']],
    test: { k: 2 }, hl: '',
    on: ({ k }) => [0, 1, 2, 3].filter((x) => x <= k).map((x) => `${x}.1`).concat(`${k}.2`).join(' '),
    why: 'F(k) cộng dồn từ trái sang. Qua mốc 2 thì cộng thêm cột P(X = 2) = 0,15: từ 0,80 lên 0,95, và đuôi còn 0,05.',
    counter: { set: { k: 3 }, hl: '', say: 'k = 3 là giá trị lớn nhất nên F(3) = 1 và P(X > 3) = 0. Cột P(X = 3) = 0,05 thấp nhất mà F lại lớn nhất: chiều cao cột và giá trị F là hai chuyện khác nhau.' }
  },
  '2.3': {
    ask: 'Kéo ngưỡng từ 0,35 lên 0,45 giây. Diện tích hai bên và chiều cao đường mật độ đổi thế nào?',
    options: [['Diện tích bên phải giảm, bên trái tăng, chiều cao đứng yên', '0-+'], ['Chiều cao giảm theo ngưỡng', '-..'], ['Diện tích bên phải tăng vì ngưỡng lớn hơn', '.+.']],
    test: { c: 0.45 }, hl: '0.45:',
    why: 'Mật độ đều luôn cao 2, kể cả khi lớn hơn 1. Kéo ngưỡng 0,1 giây chuyển đúng 0,1 × 2 = 0,2 diện tích từ phải sang trái.',
    counter: { set: { c: 0.5 }, hl: '0.5:', say: 'Ngưỡng ở mép phải: bề rộng còn lại bằng 0 nên diện tích bằng 0, dù mật độ tại đó vẫn là 2. Chiều cao không phải xác suất.' }
  },
  '2.4': {
    ask: 'Số request vừa chậm vừa lỗi tăng từ 20 lên 30, hàng “Chậm” vẫn đủ 50. Ô chung và tích hai biên đổi thế nào?',
    options: [['Cả hai tăng, nhưng ô chung tăng nhiều hơn tích hai biên', '+++'], ['Chỉ ô chung tăng, các biên đứng yên', '+00'], ['Ô chung tăng, tích hai biên giảm', '+.-']],
    test: { e: 30 }, hl: '1.2 2.2 1.3',
    why: 'Ô chung thêm 0,10. Cột “Lỗi” cũng thêm 0,10 nhưng hàng “Chậm” vẫn 0,5, nên tích hai biên chỉ thêm 0,05.',
    counter: { set: { e: 10 }, hl: '1.2 2.2 1.3', say: 'Ở e = 10, ô chung bằng đúng tích hai biên: 0,10 = 0,5 × 0,2. Khớp một bộ số không có nghĩa là luôn nhân được: chỉ dịch thanh trượt một nấc là lệch.' },
    pick: { ask: 'Chọn các ô cộng lại thành biên P(lỗi).', total: 100, unit: 'request', right: [1, 3],
      parts: ({ e }) => [['nhanh, thành công', 40, '0.1'], ['nhanh, lỗi', 10, '0.2'], ['chậm, thành công', 50 - e, '1.1'], ['chậm, lỗi', e, '1.2']] }
  },
  '2.5': {
    ask: 'Lỗi mạng di động giảm từ 26 xuống 14, bằng đúng WiFi. So thanh của hai mạng với thanh chung thì thấy gì?',
    options: [['Thanh WiFi đứng yên, thanh di động hạ xuống, ba thanh bằng nhau', '0---'], ['Cả hai thanh cùng hạ vì tổng lỗi giảm', '--..'], ['Thanh di động đứng yên vì vẫn 50 request', '.0..']],
    test: { m: 14 }, hl: '0 1 2',
    why: 'Mỗi thanh chia cho 50 request của riêng mạng đó. Khi ba thanh cùng bằng 0,28, biết loại mạng không giúp đoán lỗi nữa: ô chung bằng tích hai biên.',
    counter: { set: { w: 20, m: 20 }, hl: '0 1 2', say: 'Hai mạng cùng 0,4: P(di động, lỗi) = 0,2 = 0,5 × 0,4 nên trong bảng này hai biến độc lập. Dữ liệu gốc 0,28 và 0,52 thì không.' }
  }
};

/** Dấu thay đổi của từng kết quả giữa hai lần chạy; '?' khi một bên không xác định. */
export const signsOf = (before, after) => before.map(([, v], i) => {
  const now = after[i]?.[1];
  if (!Number.isFinite(v) || !Number.isFinite(now)) return '?';
  return Math.abs(now - v) < 1e-9 ? '0' : now > v ? '+' : '-';
}).join('');
export const fits = (pattern, signs) => [...pattern].every((ch, i) => ch === '.' || ch === signs[i]);
