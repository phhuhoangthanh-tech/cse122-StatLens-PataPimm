// Chạy: node --test tests/mentor-dna.test.mjs — chất lượng Mentor theo từng bài và lỗi phối hợp trong Error DNA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSTRUCTED_TASKS } from '../js/modules/curriculum/constructed-tasks.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { evaluateMentorRequest } from '../js/modules/student/tutor.js';
import { diagnoses, repairTarget } from '../js/modules/curriculum/s-rubric.js';

const lessons = Object.keys(CONSTRUCTED_TASKS).map(getMicroLesson);

/**
 * Mỗi bài: ba câu hỏi [dữ kiện cụ thể, sai tiền đề, cách nói khác], ý toán bắt buộc,
 * kết quả phép tính ở case mở đầu, và một câu sai toán mà bộ chấm phải bắt được.
 */
const CASES = {
  '1.1': [['Cây có 4 lá thì hủy là 2/4 phải không?', 'Các lá luôn đồng khả năng nên chỉ cần đếm lá?', 'Sao không lấy số điểm mẫu chia nhau?'], /tích các xác suất trên đường/, '0,145', 'Mọi lá đồng khả năng nên P = 2/4.'],
  '1.2': [['30 bạn CLB AI, 25 bạn CLB Web thì A hoặc B là 55?', 'Phủ định của hợp là hợp các phủ định đúng không?', 'Khi nào dùng giao, khi nào dùng hợp?'], /Phủ định của hợp là giao/, '43', 'A hoặc B là 30 + 25 = 55.'],
  '1.3': [['Mã 4 chữ số được lặp sao không là A(10,4)?', 'Có thứ tự thì luôn dùng chỉnh hợp?', 'Chọn 3 người cùng vai thì tổ hợp hay gì?'], /KHÔNG lặp[\s\S]*n\^k/, '56', 'Có thứ tự thì luôn dùng A(n,k), kể cả được lặp.'],
  '1.4': [['Trọng số 5 : 3 : 2 mà log ra 480 thì mô hình sai?', 'Ba máy thì luôn chia đều 1/3?', 'Tần suất khác xác suất chỗ nào?'], /chuẩn hóa trọng số/, '0,5; 0,3; 0,2', 'Ba máy nên mỗi máy 1/3.'],
  '1.5': [['0,12 cộng 0,08 bằng 0,20 đúng chưa?', 'Cứ cộng hai xác suất là được P(ít nhất một)?', 'Sao phải trừ giao?'], /trừ một lần/, '0,17', 'P(ít nhất một) = 0,12 + 0,08 = 0,20.'],
  '1.6': [['40 ảnh lỗi thiếu sáng chia mẫu số 1000 đúng không?', 'P(A|B) và P(B|A) luôn bằng nhau?', 'Đảo điều kiện thì chia cho nhóm nào?'], /cùng tử nhưng khác mẫu/, 'từng nhóm', 'P(A|B) = P(B|A) vì cùng tử số.'],
  '1.7': [['Hai máy hỏng 0,1 và 0,2 thì nhân được không?', 'Xung khắc nghĩa là độc lập phải không?', 'Lấy hoàn lại ảnh hưởng gì?'], /KHÔNG độc lập/, '0,02', 'Xung khắc nghĩa là độc lập.'],
  '1.8': [['C lỗi 10% thì đóng góp nhiều nhất?', 'Cứ cộng tỷ lệ 2% + 4% + 10% là ra tỷ lệ chung?', 'Trọng số của từng nhánh dùng làm gì?'], /nhân tỷ trọng nhánh trước khi cộng/, '0,034', 'Tỷ lệ chung = 0,02 + 0,04 + 0,10 = 0,16.'],
  '2.1': [['TPR 90% thì email bị cờ có 90% là rác?', 'Precision bằng TPR phải không?', 'Tỷ lệ nền thấp ảnh hưởng thế nào?'], /TP \+ FP/, '90/585', 'Precision = TPR = 90%.'],
  '2.2': [['P(X ≥ 1) bằng 1 − F(1) từ CDF đúng không?', 'CDF chính là P(X = k)?', 'Cộng dồn tích lũy để làm gì?'], /1 − F\(k−1\)/, '0,80', 'P(X ≥ k) = 1 − F(k), không cần lùi.'],
  '2.3': [['Mật độ bằng 2 thì xác suất bằng 2?', 'Mật độ không bao giờ lớn hơn 1?', 'P(X = 0,35) bằng 0 thì có xảy ra được không? diện tích là gì'], /DIỆN TÍCH/, '0,30', 'Chiều cao mật độ là xác suất.'],
  '2.4': [['Biên 0,5 và 0,3 thì ô đồng thời là 0,15?', 'Hai biên xác định duy nhất bảng đồng thời?', 'Cộng hàng cộng cột ra cái gì?'], /nhiều bảng đồng thời khác nhau/, '20/100', 'Ô giao luôn bằng tích hai biên.'],
  '2.5': [['WiFi lỗi 28%, di động 52% thì độc lập không?', 'Phụ thuộc trong bảng chứng minh nguyên nhân, còn độc lập thì sao?', 'Chuẩn hóa theo hàng để làm gì?'], /giống nhau \(bằng biên\)/, '0,52', 'Hai nhóm có tỷ lệ khác nhau vẫn độc lập.'],
  '3.1': [['Chi phí kỳ vọng 0,95 thì request nào cũng tốn 0,95?', 'Kỳ vọng là giá trị chắc chắn xảy ra?', 'Trung bình có trọng số nghĩa là sao?'], /không nhất thiết bằng E\(X\)/, '0,95', 'Mỗi request luôn tốn đúng E(X).'],
  '3.2': [['Cùng trung bình 100 ms thì ổn định như nhau?', 'Độ lệch cộng lại đo được phân tán?', 'Bình phương để làm gì?'], /BÌNH PHƯƠNG độ lệch/, 's² = 4 (A) và 400 (B)', 'Cùng trung bình thì ổn định như nhau.'],
  '3.3': [['Y = 2X + 3 thì phương sai là 2·4 + 3 = 11?', 'Cộng hằng số làm tăng phương sai?', 'Var của tổng tính sao?'], /a²Var\(X\)/, 'nhân a²', 'Var(aX + b) = aVar(X) + b.'],
  '3.4': [['r = 0 thì X, Y độc lập phải không?', 'Tương quan 0,99 chứng minh nhân quả?', 'Tương quan đo cái gì?'], /r = 0 không suy ra độc lập/, '0,9899', 'r = 0 nghĩa là độc lập.'],
  '4.1': [['10 request p = 0,1 thì ít nhất một lỗi là 10 × 0,1 = 1?', 'Nhị thức không cần độc lập?', 'C(n,k) để làm gì?'], /1 − \(1−p\)ⁿ/, '0,6513', 'P(ít nhất một) = n·p = 1.'],
  '4.2': [['Lô 20 có 5 lỗi, rút 4 không hoàn lại thì dùng 0,75^4?', 'Kỳ vọng nK/N là một xác suất?', 'Lấy mẫu từ lô nhỏ khác gì?'], /siêu bội, không phải nhị thức/, '0,2817', 'P(X = 0) = 0,75⁴ vì nhị thức vẫn đúng.'],
  '4.3': [['N(250; 16) thì z = (246 − 250)/16?', 'Độ cao đường chuẩn là xác suất?', 'Lấy đuôi nào?'], /chia cho độ lệch chuẩn/, '0,1587', 'z = (x − μ)/σ², chia cho phương sai.'],
  '4.4': [['λ = 3 mỗi phút thì 2 phút Poisson vẫn dùng 3?', 'Thời gian chờ đợi tuân theo Poisson?', 'Chọn phân phối nào khi có cường độ?'], /λ phải đổi theo độ dài khoảng/, '0,0498', 'Khoảng dài gấp đôi vẫn dùng λ = 3.'],
  '5.1': [['Mẫu 50/50 mà người dùng 70/30 thì sao?', 'Mẫu rất lớn thì tự đại diện?', 'Trọng số sửa được mọi thiên lệch không?'], /không tự đại diện/, '3,1%', 'Mẫu đủ lớn thì tự đại diện.'],
  '5.2': [['1, 2, 3, 4, 10 thì mean hay median?', 'Phương sai mẫu chia cho n?', 'Ngoại lai kéo số nào?'], /chia n−1/, '12,5', 's² chia cho n nên bằng 10.'],
  '5.3': [['σ = 12, n = 16 thì SE của trung bình là 12?', 'n ≥ 30 là CLT luôn đúng?', 'Sai số chuẩn khác độ lệch chuẩn chỗ nào?'], /SE = σ\/√n[\s\S]*không có mốc n = 30/, '3 ms', 'SE bằng SD của từng quan sát.'],
  '5.4': [['Cùng 4 thiết bị trước sau thì dùng hai mẫu độc lập?', 'Ghép cặp hay độc lập đều cho kết quả như nhau?', 'Tính hiệu từng cặp để làm gì?'], /cùng đối tượng thì dùng hiệu từng cặp/, '−1,25', 'Cùng thiết bị vẫn dùng hai mẫu độc lập.'],
  '5.5': [['n = 10, s² = 4, σ₀² = 3 thì bậc tự do là 10?', 'Chi bình phương dùng được cho mọi tổng thể?', 'Phương sai mẫu liên quan gì ở đây?'], /CHỈ khi tổng thể chuẩn/, 'χ² = 9 · 4 / 3 = 12', 'Không cần tổng thể chuẩn, df = n.'],
  '6.1': [['80/100 và 800/1000 thì ước lượng tốt như nhau?', 'Tham số p thay đổi theo mẫu?', 'Biến thiên của p̂ đến từ đâu?'], /CỐ ĐỊNH/, '0,0126', 'Tham số p thay đổi từ mẫu này sang mẫu khác.'],
  '6.2': [['Khoảng [248,37; 252,63] có 95% chứa μ?', '95% nghĩa là xác suất μ nằm trong khoảng này?', 'σ chưa biết thì z hay t?'], /không phải xác suất μ nằm trong khoảng/, '2,1314', 'Có 95% xác suất μ nằm trong khoảng vừa tính.'],
  '6.3': [['8/10 thì Wald cho [0,552; 1,048] có dùng được?', '0 lỗi chứng minh tỷ lệ lỗi bằng 0?', 'Gần biên 0 hoặc 1 thì làm sao?'], /Wald[\s\S]*hỏng khi n nhỏ/, '[0,490; 0,943]', '0 lỗi chứng minh p = 0.'],
  '6.4': [['Hai khoảng chồng nhau thì hai bản như nhau?', 'Overlap nghĩa là không khác biệt?', 'Cải thiện bao nhiêu thì đáng?'], /khoảng của HIỆU/, '[0,116; 0,684]', 'Hai khoảng chồng nhau nên không khác biệt.'],
  '6.5': [['Ra 1067,1 thì làm tròn thành 1067?', 'Tăng cỡ mẫu sửa được bias?', 'Sai số biên và chi phí liên hệ ra sao?'], /làm tròn LÊN[\s\S]*không sửa chệch/, '1068', 'Làm tròn xuống 1067 là đủ.'],
  '7.1': [['p-value 0,0668 là xác suất H₀ đúng?', 'Không bác bỏ thì H₀ được chứng minh?', 'Lực kiểm định và sai lầm loại II là gì?'], /không phải P\(H₀ đúng\)/, '0,0668', 'p-value là xác suất H₀ đúng.'],
  '7.2': [['t = −2 với 16 gói thì một phía hay hai phía?', 'Xem dữ liệu rồi mới chọn đuôi được không?', 'Sigma chưa biết dùng gì?'], /trước khi xem dữ liệu/, 'df = 15', 'Chọn đuôi sau khi xem dữ liệu cũng được.'],
  '7.3': [['Hai nhóm n = 10 thì bậc tự do 18 hay 19?', 'Luôn gộp phương sai được?', 'Welch dùng lúc nào?'], /chỉ khi giả định hai phương sai bằng nhau/, '2,236', 'Luôn gộp phương sai với mọi dữ liệu.'],
  '7.4': [['30/200 thì sai số chuẩn dùng 0,15?', 'Tỷ lệ nào cũng xấp xỉ chuẩn được?', 'Vì sao dùng p0?'], /SE tính bằng p₀/, '2,357', 'SE tính bằng p̂ khi kiểm định.'],
  '7.5': [['A 100, B 130 chuyển đổi: dừng sớm khi p < 0,05 được không?', 'p nhỏ trong A/B nghĩa là hiệu ứng lớn?', 'Gộp tỷ lệ dùng ở đâu?'], /làm tăng sai lầm loại I/, '0,0355', 'Xem p mỗi ngày rồi dừng vẫn giữ α = 5%.'],
  '8.1': [['Điểm (4;6) có phần dư đo vuông góc với đường?', 'Độ dốc lớn nghĩa là tương quan mạnh?', 'Scatter cho biết gì?'], /khoảng cách DỌC/, '0,9899', 'Phần dư là khoảng cách vuông góc tới đường.'],
  '8.2': [['Ba điểm này sao không chọn đường có tổng phần dư bằng 0, cần SSE?', 'OLS tối thiểu tổng phần dư?', 'Hệ số góc tính từ Sxx thế nào?'], /BÌNH PHƯƠNG phần dư/, '1,5', 'OLS chỉ cần tổng phần dư bằng 0.'],
  '8.3': [['R² = 0,964 thì mô hình chắc đúng?', 'R2 cao chứng minh quan hệ thẳng?', 'Nhìn phần dư để làm gì?'], /R² cao không chứng minh/, '0,9643', 'R² cao chứng minh mô hình đúng.'],
  '8.4': [['100; 120; 144 thì lấy log để làm gì?', 'Log dùng được cho mọi y kể cả số âm?', 'Biến đổi ngược về thang gốc cần nhớ gì?'], /miền dương/, '0,1823', 'Lấy ln được cả khi y ≤ 0.'],
  '8.5': [['p = 0,124 nghĩa là beta bằng 0?', 'Hệ số góc có ý nghĩa là chứng minh nhân quả?', 'Bậc tự do ở đây là mấy?'], /chưa đủ bằng chứng, không phải β₁ = 0/, '0,124', 'p = 0,124 chứng minh β₁ = 0.'],
  '8.6': [['Một request mới tại x0 = 3 dùng CI hay PI?', 'Khoảng dự đoán hẹp hơn khoảng tin cậy?', 'Ngoại suy tới x = 9 được không?'], /số 1 trong căn và rộng hơn/, '[0,882; 7,118]', 'PI hẹp hơn CI vì chỉ cho một điểm.']
};

/** Trả danh sách lý do trượt; rỗng là đạt. */
const judge = (text, [, must, calc, wrong]) => [
  !must.test(text) && 'thiếu ý toán bắt buộc',
  !text.includes(calc) && 'thiếu hoặc sai phép tính ở case mở đầu',
  text.includes(wrong) && 'có ý sai bị cấm'
].filter(Boolean);

test('Mentor: 126 câu (dữ kiện cụ thể, sai tiền đề, nói khác) có đủ ý toán, phép tính và chỗ nhìn trên hình', () => {
  assert.equal(Object.keys(CASES).length, 42);
  const bad = lessons.flatMap((l) => CASES[l.code][0].flatMap((question) => {
    const r = evaluateMentorRequest({ question, lessonId: l.id, step: 'N' });
    const faults = [r.mode !== 'rule-based-lesson' && r.mode, ...judge(r.nextQuestion, CASES[l.code]),
      !r.feedback.includes(l.anchor.guide[0]) && 'không chỉ chỗ nhìn trên hình'].filter(Boolean);
    return faults.map((f) => `${l.code} “${question}”: ${f}`);
  }));
  assert.deepEqual(bad, []);
});

test('Mentor: bộ chấm bắt được câu sai toán dù đúng mã bài và có “Tự kiểm”', () => {
  lessons.forEach((l) => {
    const spec = CASES[l.code];
    const good = evaluateMentorRequest({ question: spec[0][0], lessonId: l.id, step: 'N' }).nextQuestion;
    assert.deepEqual(judge(good, spec), [], l.code);
    assert.ok(judge(`Bài ${l.code}: ${spec[3]} Tự kiểm: ${spec[0][0]}`, spec).length, `${l.code}: để lọt câu sai`);
    assert.ok(judge(`${good} ${spec[3]}`, spec).length, `${l.code}: để lọt câu mâu thuẫn`);
    assert.ok(judge(good.replaceAll(spec[2], '999'), spec).length, `${l.code}: để lọt phép tính sai`);
  });
});

test('Mentor: câu mơ hồ thì hỏi lại; mọi câu đều khóa khi làm S độc lập', () => {
  lessons.forEach((l) => {
    const vague = evaluateMentorRequest({ question: 'mình không hiểu lắm', lessonId: l.id, step: 'N' });
    assert.equal(vague.mode, 'rule-based-fallback', l.code);
    assert.ok(vague.nextQuestion.includes(l.code) && vague.nextQuestion.endsWith('?'), l.code);
    CASES[l.code][0].forEach((question) => assert.equal(
      evaluateMentorRequest({ question, lessonId: l.id, step: 'S', assessmentMode: 'independent' }).mode, 'blocked-assessment', l.code));
  });
});

test('Error DNA: 42 bài sai cùng lúc hai loại; sửa K không đóng C, sửa C không mở lại K', () => {
  lessons.forEach((l) => {
    const at = (day, variantId, K, C) => ({ lessonId: l.id, questionId: variantId, variantId, rubric: { K, C, T: true }, wasIndependent: true, timestamp: `2026-01-0${day}` });
    const state = (list) => Object.fromEntries(diagnoses(list).map((d) => [d.dim, d.state]));
    const first = at(1, 'a', false, false);
    assert.deepEqual(state([first]), { K: 'open', C: 'open' }, l.code);
    const second = at(2, 'b', true, false);
    const mid = state([second, first]);
    assert.equal(mid.K, 'fresh_pass', l.code);
    assert.notEqual(mid.C, 'fresh_pass', l.code);
    const end = state([at(3, 'c', true, true), second, first]);
    assert.deepEqual([end.K, end.C], ['fresh_pass', 'fresh_pass'], l.code);
    assert.ok(['K', 'C'].every((d) => Number.isInteger(repairTarget(l.code, d).step)), l.code);
  });
});
