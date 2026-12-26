/**
 * Dự án chương: người học tự tính trên TLU Signature Case (dữ liệu giả lập) rồi ra một quyết định có giới hạn.
 * Dùng chung biểu mẫu, cách chấm K/C/T và cách lưu với bài S tự dựng.
 */
import { getChapterProjectMilestone } from './projects-tlu.js';
import { rotate } from './s-rubric.js';

const num = (id, label, answer, tolerance, misconceptionId = '') => ({ id, label, answer, tolerance, misconceptionId, dim: 'K' });
const why = (id, label, options, answer, misconceptionId = '') => ({ id, label, options, answer, misconceptionId, dim: 'C' });
const act = (id, label, options, answer, misconceptionId = '') => ({ id, label, options, answer, misconceptionId, dim: 'T' });

const TASKS = {
  1: ['Lập bảng 2×2 từ số liệu trên rồi trả lời.',
    [num('joint', 'P(có lỗi và bị gắn cờ)', 0.08, 0.0005, 'conditional-denominator'),
      num('ppv', 'P(có lỗi | bị gắn cờ)', 80 / 170, 0.005, 'conditional-denominator'),
      num('tpr', 'P(bị gắn cờ | có lỗi)', 0.8, 0.005, 'conditional-denominator'),
      why('c', 'Vì sao hai số đầu khác nhau dù cùng tử số 80?', ['Mẫu số khác nhau: cả 1.000 lần hay chỉ những lần bị gắn cờ', 'Một trong hai số bị tính sai', 'Vì lỗi và gắn cờ xung khắc'], 'Mẫu số khác nhau: cả 1.000 lần hay chỉ những lần bị gắn cờ', 'conditional-denominator'),
      act('t', 'Một thiết bị vừa bị gắn cờ. Nên làm gì?', ['Cho người kiểm lại rồi mới thay', 'Thay ngay vì chắc chắn hỏng', 'Bỏ qua vì cờ không có ích'], 'Cho người kiểm lại rồi mới thay', 'bayes-inversion'),
      num('union', 'P(có lỗi hoặc bị gắn cờ)', 0.19, 0.0005, 'union-double-count'),
      num('ways', 'Cử 3 trong 8 người kiểm lại cảnh báo, không phân vai: có mấy nhóm?', 56, 0, 'counting-order'),
      num('total', 'Dịch vụ còn dùng 3 mô hình: A nhận 60% request (lỗi 2%), B 30% (lỗi 4%), C 10% (lỗi 10%). Tỷ lệ lỗi chung?', 0.034, 0.0005),
      act('g', 'Giả định nào phải ghi cạnh con số lỗi chung?', ['Tỷ trọng request của ba mô hình giữ như lúc đo', 'Ba mô hình có tỷ lệ lỗi bằng nhau', 'Mỗi request chạy qua cả ba mô hình'], 'Tỷ trọng request của ba mô hình giữ như lúc đo')],
    'Bảng: 80 lỗi bị gắn cờ trên 1.000 lần nên P = 0,08; trong 170 lần bị gắn cờ có 80 lỗi nên ≈ 0,471; trong 100 lần lỗi có 80 bị gắn cờ nên 0,8. Lỗi hoặc cờ: (100 + 170 − 80)/1.000 = 0,19. Số nhóm: C(8,3) = 56. Lỗi chung: 0,6·0,02 + 0,3·0,04 + 0,1·0,1 = 0,034, chỉ đúng khi tỷ trọng request giữ như lúc đo.'],
  2: ['Giữ nguyên tỷ lệ gắn cờ đúng 80/100 và gắn cờ nhầm, nhưng ở nơi triển khai chỉ 1% lần đo có lỗi.',
    [num('fpr', 'P(bị gắn cờ | bình thường)', 0.1, 0.0005, 'conditional-denominator'),
      num('acc', 'Tỷ lệ phân loại đúng trên 1.000 lần test', 0.89, 0.0005),
      num('post', 'P(có lỗi | bị gắn cờ) khi tỷ lệ lỗi là 1%', 0.008 / (0.008 + 0.099), 0.002, 'bayes-inversion'),
      why('c', 'Vì sao kết quả cuối thấp hơn hẳn so với bộ test?', ['Lỗi hiếm hơn nên cờ nhầm từ nhóm bình thường chiếm đa số', 'Máy phát hiện lỗi kém đi', 'Vì cỡ mẫu nhỏ hơn'], 'Lỗi hiếm hơn nên cờ nhầm từ nhóm bình thường chiếm đa số', 'bayes-inversion'),
      act('t', 'Một mô hình luôn báo “bình thường” đúng 90% trên bộ test. Có nên thay bằng nó?', ['Không, vì nó bỏ sót mọi lỗi', 'Có, vì tỷ lệ đúng cao hơn', 'Hai mô hình như nhau'], 'Không, vì nó bỏ sót mọi lỗi'),
      num('f1', 'Số lần thử lại X có P(0..3) = 0,50; 0,30; 0,15; 0,05. F(1) = P(X ≤ 1)?', 0.8, 0.0005),
      num('tail', 'P(X > 1)?', 0.2, 0.0005),
      num('sla', 'Giả định độ trễ phân phối đều trên [0; 0,5] giây. P(trễ hơn 0,35 giây)?', 0.3, 0.0005),
      why('d', 'Mật độ của độ trễ đó bằng 2. Số 2 nói gì?', ['Là chiều cao mật độ, xác suất là diện tích trên một khoảng', 'Xác suất tại mỗi điểm là 2', 'Mô hình sai vì xác suất không vượt quá 1'], 'Là chiều cao mật độ, xác suất là diện tích trên một khoảng')],
    'P(cờ | bình thường) = 90/900 = 0,1. Tỷ lệ đúng = (80 + 810)/1.000 = 0,89. Khi chỉ 1% có lỗi: 0,01·0,8 / (0,01·0,8 + 0,99·0,1) = 0,008/0,107 ≈ 0,0748. Mô hình luôn báo “bình thường” đúng 90% nhưng không tìm ra lỗi nào. Số lần thử lại: F(1) = 0,50 + 0,30 = 0,8; P(X > 1) = 0,2. Độ trễ đều trên [0; 0,5]: f = 2 là mật độ, P(X > 0,35) = 0,15 · 2 = 0,3.'],
  3: ['Hai thiết bị đều có kỳ vọng sai số bằng 0. So sánh độ ổn định.',
    [num('vx', 'Var(X) (cm²)', 2, 0.005), num('vy', 'Var(Y) (cm²)', 1, 0.005), num('sx', 'Độ lệch chuẩn của X (cm)', Math.SQRT2, 0.005),
      why('c', 'Vì sao không thể so hai thiết bị chỉ bằng kỳ vọng?', ['Kỳ vọng bằng nhau vẫn có thể dao động khác nhau', 'Kỳ vọng bằng 0 nghĩa là không có sai số', 'Kỳ vọng chỉ dùng cho biến liên tục'], 'Kỳ vọng bằng nhau vẫn có thể dao động khác nhau'),
      act('t', 'Cần sai số ít dao động hơn, chọn thiết bị nào?', ['Thiết bị X', 'Thiết bị Y', 'Thiết bị nào cũng được'], 'Thiết bị Y')]],
  4: ['Tính xác suất có ít nhất một lỗi trong 10 lần ở mỗi tình huống.',
    [num('bin', '10 lần test độc lập, p = 0,1', 1 - 0.9 ** 10, 0.002, 'counting-replacement'),
      num('hyp', 'Rút 10 chiếc không hoàn lại từ kho 20 chiếc có 2 lỗi', 29 / 38, 0.002, 'counting-replacement'),
      why('c', 'Vì sao tình huống kho không dùng nhị thức?', ['Rút không hoàn lại nên xác suất đổi sau mỗi lần', 'Vì 10 lớn hơn 2', 'Vì tỷ lệ lỗi khác 0,1'], 'Rút không hoàn lại nên xác suất đổi sau mỗi lần', 'counting-replacement'),
      act('t', 'Rút 10 chiếc đều tốt. Kết luận nào đúng mức?', ['Kho chắc chắn không còn lỗi', 'Kho vẫn có thể còn lỗi, cần kiểm nốt nếu lỗi gây hại', 'Kho chắc chắn còn 2 lỗi'], 'Kho vẫn có thể còn lỗi, cần kiểm nốt nếu lỗi gây hại')]],
  5: ['Tóm tắt mẫu và lập kế hoạch đo thêm.',
    [num('s', 'Độ lệch chuẩn mẫu s (cm)', Math.sqrt(2.5), 0.005, 'wrong-df-n'), num('se', 'Sai số chuẩn của trung bình (cm)', Math.sqrt(0.5), 0.005, 'sampling-vs-data-spread'),
      num('n', 'Cỡ mẫu để sai số chuẩn còn một nửa (s không đổi)', 20, 0, 'sampling-vs-data-spread'),
      why('c', 'Sai số chuẩn đo điều gì?', ['Trung bình mẫu dao động bao nhiêu giữa các lần lấy mẫu', 'Từng lần đo cách trung bình bao xa', 'Thiết bị lệch chuẩn bao nhiêu'], 'Trung bình mẫu dao động bao nhiêu giữa các lần lấy mẫu', 'sampling-vs-data-spread'),
      act('t', 'Cả 5 lần đều đo ở một vị trí. Đo thêm thế nào để nói về cả khu vực?', ['Đo rải ngẫu nhiên ở nhiều vị trí', 'Đo thêm nhiều lần ở vị trí cũ', 'Không cần, chỉ cần n lớn'], 'Đo rải ngẫu nhiên ở nhiều vị trí')],
    's = √(10/4) ≈ 1,581 cm, SE = s/√5 ≈ 0,707 cm. SE giảm một nửa khi n tăng 4 lần: 20 lần đo. Nhiều lần đo ở một chỗ vẫn chỉ nói về chỗ đó.'],
  6: ['Lập khoảng tin cậy 95% cho sai số trung bình, chưa biết σ (t tới hạn 2,776).',
    [num('df', 'Bậc tự do', 4, 0, 'wrong-df-n'), num('lo', 'Cận dưới (cm)', -2.776445 * Math.sqrt(0.5), 0.01, 'use-z-unknown-sigma'), num('hi', 'Cận trên (cm)', 2.776445 * Math.sqrt(0.5), 0.01, 'use-z-unknown-sigma'),
      why('c', 'Khoảng này chứa 0. Điều đó nói gì?', ['Thiết bị hoàn toàn không lệch', 'Chưa đủ bằng chứng là thiết bị lệch', 'Có 95% xác suất sai số bằng 0'], 'Chưa đủ bằng chứng là thiết bị lệch', 'accept-h0-fallacy'),
      act('t', 'Chỉ được dùng nếu sai số trung bình chắc chắn dưới 1 cm. Quyết định?', ['Dùng luôn', 'Đo thêm rồi mới quyết định', 'Loại bỏ vì đã chứng minh lệch'], 'Đo thêm rồi mới quyết định', 'accept-h0-fallacy')]],
  7: ['Kiểm định trung bình chênh lệch A − B bằng 0 hay khác 0, α = 0,05 (hai phía, t tới hạn 2,571).',
    [num('d', 'Trung bình chênh lệch (giây)', 2, 0.005), num('se', 'Sai số chuẩn của trung bình chênh lệch (giây)', Math.sqrt(0.8 / 6), 0.005, 'paired-vs-independent'), num('tstat', 'Thống kê t', Math.sqrt(30), 0.05, 'paired-vs-independent'),
      why('c', 'Vì sao dùng kiểm định ghép cặp?', ['Hai thuật toán chạy trên cùng các bộ test', 'Vì mẫu nhỏ hơn 30', 'Vì hai phương sai bằng nhau'], 'Hai thuật toán chạy trên cùng các bộ test', 'paired-vs-independent'),
      act('t', 'Cần thời gian xử lý ngắn. Bước tiếp theo hợp lý?', ['Giữ A vì chênh lệch dương', 'Thử B trên nhiều bộ test hơn rồi triển khai', 'Kết luận B luôn nhanh hơn trên mọi dữ liệu'], 'Thử B trên nhiều bộ test hơn rồi triển khai')]],
  8: ['Khớp đường ŷ = a + bx, xem phần dư và sai số dự đoán.',
    [num('b', 'Hệ số góc b', 1.5, 0.005), num('a', 'Tung độ gốc a', 1.5, 0.005), num('e', 'Phần dư tại x = 3 (cm)', -1, 0.005), num('se', 'SE dự đoán một lần đo mới tại x = 3,5 (cm)', Math.sqrt(0.5 * (1 + 1 / 5 + 0.25 / 10)), 0.005, 'mean-vs-prediction-interval'),
      why('c', 'Muốn nói về một lần đo mới, dùng khoảng nào?', ['Khoảng tin cậy cho trung bình', 'Khoảng dự đoán, vì còn dao động của chính lần đo đó', 'Khoảng nào cũng như nhau'], 'Khoảng dự đoán, vì còn dao động của chính lần đo đó', 'mean-vs-prediction-interval'),
      act('t', 'Có người muốn dùng đường này cho x = 12 cm.', ['Dùng được vì đường khớp tốt', 'Không dùng, cần đo thêm quanh 12 cm', 'Dùng được nếu làm tròn'], 'Không dùng, cần đo thêm quanh 12 cm', 'extrapolation-causation')],
    'ŷ = 1,5 + 1,5x. Tại x = 3: ŷ = 6, đo được 5 nên phần dư = −1. SSE = 1,5, s² = 1,5/3 = 0,5, Sxx = 10. SE dự đoán = √(0,5·(1 + 1/5 + 0,5²/10)) ≈ 0,783; số 1 là dao động của chính lần đo mới. Dữ liệu chỉ có từ 1 đến 5 cm.']
};

export function getProjectTask(chapterId) {
  const ms = getChapterProjectMilestone(chapterId);
  const [ask, fields, solution] = TASKS[chapterId] || [];
  return ms && fields ? {
    // Chương 1 và 2 đã thêm ô (đợt V12.1-08): đổi variantId để không trộn minh chứng với đề cũ.
    id: `project-${chapterId}`, variantId: chapterId <= 2 ? 'v2' : 'v1', kind: 'constructed', isTransfer: true,
    prompt: `Dữ liệu giả lập: ${ms.fixture.description} ${ask}`,
    fields: fields.map((f, i) => (f.options ? { ...f, options: rotate(f.options, (Number(chapterId) + i) % 3) } : f)),
    explanation: solution || ms.task
  } : null;
}
