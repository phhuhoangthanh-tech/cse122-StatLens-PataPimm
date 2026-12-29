/**
 * Nhiệm vụ S2/S3 tự dựng (V8.1 mục 3.13): người học tự nhập nhóm, tử/mẫu, kết quả và lý do.
 * Thay cho transferQuestion/freshVariant của bài tương ứng. S2 = chuyển giao gần, S3 = chuyển giao xa.
 * Dữ liệu là dữ liệu giả lập (synthetic).
 */
const task = (id, variantId, level, prompt, fields, explanation, extra = {}) => ({
  id, variantId, level, kind: 'constructed', isTransfer: true, prompt, fields, explanation, ...extra
});
/** Câu nhắc lại kết luận của câu chọn trước nó: chỉ mở sau khi câu trước đã chốt. */
const after = (field) => ({ ...field, after: true });
const num = (id, label, answer, tolerance, misconceptionId) => ({ id, label, answer, tolerance, misconceptionId });
const pick = (id, label, options, answer, misconceptionId) => ({ id, label, options, answer, misconceptionId });

export const CONSTRUCTED_TASKS = {
  'ch01-conditional': {
    transferQuestion: task('s16-s2', 'v1', 'S2',
      'Dữ liệu giả lập: theo dõi 800 chuyến xe buýt, có 200 chuyến chạy lúc mưa, 96 chuyến đến trễ và 70 chuyến vừa mưa vừa trễ. Hãy tự xác định nhóm điều kiện rồi tính xác suất một chuyến CHẠY LÚC MƯA bị trễ; sau đó tính chiều ngược lại.',
      [
        num('den', 'Số chuyến trong nhóm điều kiện (mẫu số của P(trễ | mưa))', 200, 0, 'conditional-denominator'),
        num('numr', 'Số chuyến thỏa cả hai (tử số)', 70, 0, 'conditional-denominator'),
        num('p', 'P(trễ | mưa)', 0.35, 0.005, 'conditional-denominator'),
        num('rev', 'P(mưa | trễ)', 70 / 96, 0.005, 'conditional-denominator')
      ],
      'Điều kiện “chạy lúc mưa” thu hẹp mẫu số còn 200: P(trễ | mưa) = 70/200 = 0,35. Chiều ngược đổi mẫu số sang 96 chuyến trễ: P(mưa | trễ) = 70/96 ≈ 0,7292. Hai xác suất cùng tử số nhưng khác mẫu số.'),
    freshVariant: task('s16-s3', 'v2', 'S3',
      'Dữ liệu giả lập, trong một kho, 10% linh kiện bị máy quét báo đỏ, 5% linh kiện hỏng thật, 4% vừa bị báo đỏ vừa hỏng. Tự dựng bảng 2×2 rồi trả lời.',
      [
        num('a', 'P(hỏng | báo đỏ)', 0.4, 0.005, 'conditional-denominator'),
        num('b', 'P(không báo đỏ | hỏng)', 0.2, 0.005, 'conditional-denominator'),
        num('c', 'P(hỏng | không báo đỏ)', 0.01 / 0.9, 0.001, 'conditional-denominator')
      ],
      'P(hỏng | đỏ) = 0,04/0,10 = 0,4. Phần hỏng nhưng không báo đỏ là 0,05 − 0,04 = 0,01, nên P(không đỏ | hỏng) = 0,01/0,05 = 0,2 và P(hỏng | không đỏ) = 0,01/0,90 ≈ 0,0111.')
  },

  'ch02-bayes': {
    transferQuestion: task('s21-s2', 'v1', 'S2',
      'Dữ liệu giả lập: một mô hình sàng lọc được chạy trên 20.000 hồ sơ. Tỷ lệ gian lận thật 1,5%, TPR = 90%, FPR = 4%. Tự lập bảng 2×2 (số kỳ vọng) rồi tính độ chính xác của cảnh báo (precision).',
      [
        num('tp', 'TP — gian lận bị cảnh báo', 270, 0, 'bayes-inversion'),
        num('fp', 'FP — hồ sơ sạch bị cảnh báo', 788, 0, 'bayes-inversion'),
        num('fn', 'FN — gian lận bị bỏ sót', 30, 0, 'bayes-inversion'),
        num('tn', 'TN — hồ sơ sạch không bị cảnh báo', 18912, 0, 'bayes-inversion'),
        num('prec', 'P(gian lận | bị cảnh báo)', 270 / 1058, 0.005, 'bayes-inversion')
      ],
      'Gian lận: 20.000 × 0,015 = 300 ⇒ TP = 270, FN = 30. Sạch: 19.700 ⇒ FP = 788, TN = 18.912. Precision = 270/(270+788) ≈ 0,2552: đa số cảnh báo vẫn là hồ sơ sạch.'),
    freshVariant: task('s21-s3', 'v2', 'S3',
      'Dữ liệu giả lập: 20.000 giao dịch, tỷ lệ gian lận 1%. Mô hình A: TPR 95%, FPR 3%. Mô hình B: TPR 80%, FPR 0,5%. Bỏ sót một giao dịch gian lận tốn 500 nghìn đồng, báo nhầm một giao dịch sạch tốn 20 nghìn đồng. So sánh precision và tổng chi phí kỳ vọng rồi chọn mô hình theo chi phí.',
      [
        num('pa', 'Precision của A', 190 / 784, 0.005, 'bayes-inversion'),
        num('pb', 'Precision của B', 160 / 259, 0.005, 'bayes-inversion'),
        num('ca', 'Chi phí kỳ vọng của A (nghìn đồng)', 16880, 1, 'bayes-inversion'),
        num('cb', 'Chi phí kỳ vọng của B (nghìn đồng)', 21980, 1, 'bayes-inversion'),
        pick('choice', 'Theo chi phí đã cho, chọn mô hình', ['A', 'B'], 'A', 'bayes-inversion')
      ],
      'A: TP = 190, FN = 10, FP = 594 ⇒ precision ≈ 0,2423; chi phí 10×500 + 594×20 = 16.880. B: TP = 160, FN = 40, FP = 99 ⇒ precision ≈ 0,6178; chi phí 40×500 + 99×20 = 21.980. B chính xác hơn khi cảnh báo nhưng A rẻ hơn vì bỏ sót đắt. Đổi chi phí thì quyết định có thể đổi.')
  },

  'ch08-ols': {
    transferQuestion: task('s82-s2', 'v1', 'S2',
      'Dữ liệu giả lập: số mẫu huấn luyện x (nghìn) và thời gian huấn luyện y (phút): (2; 5), (3; 6), (5; 10), (6; 11). Tự tính đường hồi quy OLS từ dữ liệu thô.',
      [
        num('sxx', 'Sxx', 10, 0.01, 'extrapolation-causation'),
        num('sxy', 'Sxy', 16, 0.01, 'extrapolation-causation'),
        num('b', 'Hệ số góc b', 1.6, 0.01, 'extrapolation-causation'),
        num('a', 'Tung độ gốc a', 1.6, 0.01, 'extrapolation-causation'),
        num('sse', 'SSE (tổng bình phương phần dư)', 0.4, 0.01, 'extrapolation-causation')
      ],
      'x̄ = 4, ȳ = 8; Sxx = 4+1+1+4 = 10; Sxy = 6+2+2+6 = 16. b = 16/10 = 1,6; a = 8 − 1,6×4 = 1,6. Phần dư 0,2; −0,4; 0,4; −0,2 ⇒ SSE = 0,4.'),
    freshVariant: task('s82-s3', 'v2', 'S3',
      'Dữ liệu giả lập: số giờ máy đã chạy x và độ chính xác còn lại y (đơn vị tùy ý): (1; 12), (2; 9), (3; 8), (4; 5), (5; 1). Fit đường OLS, dự đoán tại x = 4,5 và đánh giá có nên dùng đường này để dự đoán tại x = 10 không.',
      [
        num('b', 'Hệ số góc b', -2.6, 0.01, 'extrapolation-causation'),
        num('a', 'Tung độ gốc a', 14.8, 0.01, 'extrapolation-causation'),
        num('y45', 'Dự đoán tại x = 4,5', 3.1, 0.02, 'extrapolation-causation'),
        num('sse', 'SSE', 2.4, 0.02, 'extrapolation-causation'),
        pick('far', 'Dự đoán tại x = 10 bằng đường này', ['Dùng được vì SSE nhỏ', 'Không nên: ngoại suy ngoài miền dữ liệu'], 'Không nên: ngoại suy ngoài miền dữ liệu', 'extrapolation-causation')
      ],
      'x̄ = 3, ȳ = 7, Sxx = 10, Sxy = −26 ⇒ b = −2,6; a = 14,8. Tại x = 4,5: ŷ = 3,1. SSE = 2,4. x = 10 nằm ngoài miền [1; 5] (đường còn cho y âm), nên đó là ngoại suy.')
  }
};

/* ---------- CH03–CH07 ---------- */
// pair(id bài, mã ngắn, [đề, ô, giải thích] cho S2, tương tự cho S3)
const pair = (lessonId, code, s2, s3) => {
  CONSTRUCTED_TASKS[lessonId] = {
    transferQuestion: task(`${code}-s2`, 'v1', 'S2', `Dữ liệu giả lập: ${s2[0]}`, s2[1], s2[2]),
    freshVariant: task(`${code}-s3`, 'v2', 'S3', `Dữ liệu giả lập: ${s3[0]}`, s3[1], s3[2])
  };
};
const n4 = (id, label, answer, tol = 0.001, m = '') => num(id, label, answer, tol, m);

pair('ch03-expectation', 's31',
  ['Chi phí sửa một thiết bị trong năm, X (triệu đồng), nhận 0; 1; 4; 10 với xác suất 0,6; 0,25; 0,1; 0,05. Gói bảo hành chi trả phần vượt quá 2 triệu và thu phí 0,9 triệu.',
    [n4('ex', 'E(X) (triệu)', 1.15), n4('pay', 'Kỳ vọng số tiền bảo hành phải chi (triệu)', 0.6), n4('profit', 'Lãi kỳ vọng của bên bán bảo hành mỗi gói (triệu)', 0.3),
      pick('one', 'Một thiết bị cụ thể có thể tốn đúng E(X) không?', ['Có', 'Không'], 'Không', '')],
    'E(X) = 0,25 + 0,4 + 0,5 = 1,15. Số chi trả là max(X − 2; 0) nhận 0; 0; 2; 8 nên kỳ vọng 0,6; lãi kỳ vọng 0,9 − 0,6 = 0,3. 1,15 không nằm trong các giá trị của X.'],
  ['Tỷ lệ công suất sử dụng X có mật độ f(x) = 3x² trên [0; 1]. Phương án A trả phí cố định 125 nghìn; phương án B trả 200X² nghìn. Tự lập tích phân.',
    [n4('ex', 'E(X)', 0.75), n4('ex2', 'E(X²)', 0.6), n4('b', 'Chi phí kỳ vọng của B (nghìn)', 120, 0.1),
      pick('choose', 'Phương án có chi phí kỳ vọng thấp hơn', ['A', 'B'], 'B', ''),
      after(pick('risk', 'Vậy B có chắc chắn rẻ hơn A trong mỗi lần dùng?', ['Có', 'Không'], 'Không', ''))],
    'E(X) = ∫3x³dx = 3/4; E(X²) = ∫3x⁴dx = 3/5; E(200X²) = 120 < 125. Khi X gần 1, B tốn gần 200 nghìn: kỳ vọng thấp hơn không có nghĩa lần nào cũng rẻ hơn.']);

pair('ch03-variance', 's32',
  ['Thời gian trễ X (phút) của một chuyến hàng nhận 0; 5; 20 với xác suất 0,7; 0,2; 0,1.',
    [n4('ex', 'E(X)', 3), n4('ex2', 'E(X²)', 45), n4('v', 'Var(X) (phút²)', 36), n4('sd', 'Độ lệch chuẩn (phút)', 6)],
    'E(X) = 1 + 2 = 3; E(X²) = 5 + 40 = 45; Var = 45 − 9 = 36 phút²; SD = 6 phút.'],
  ['Nhà cung cấp A giao trong 8 hoặc 12 ngày, mỗi khả năng 0,5. Nhà cung cấp B giao trong 6; 10; 14 ngày với xác suất 0,25; 0,5; 0,25. Riêng B còn có một mẫu quan sát {6; 10; 14}.',
    [n4('va', 'Var của A theo mô hình', 4), n4('vb', 'Var của B theo mô hình', 8), n4('s2', 's² của mẫu {6; 10; 14}', 16),
      pick('choose', 'Cùng trung bình 10 ngày, chọn bên ít rủi ro hơn', ['A', 'B'], 'A', '')],
    'Var A = 4; Var B = 0,25·16 + 0,25·16 = 8. s² mẫu chia cho n − 1 = 2: (16 + 0 + 16)/2 = 16, khác phương sai của mô hình.']);

pair('ch03-linear-transform', 's33',
  ['Nhu cầu hai cửa hàng X, Y có Var(X) = 16, Var(Y) = 9, Cov(X, Y) = −6.',
    [n4('sum', 'Var(X + Y)', 13), n4('diff', 'Var(X − Y)', 37), n4('w', 'Var(3X + 50)', 144), n4('sd', 'SD(3X + 50)', 12)],
    'Var(X+Y) = 16 + 9 − 12 = 13; Var(X−Y) = 25 + 12 = 37; Var(3X+50) = 9·16 = 144, hằng số cộng không đổi phương sai.'],
  ['Chi phí C = 2X + 5Y + 100 với E(X) = 40, SD(X) = 4, E(Y) = 10, SD(Y) = 3. Đề chưa cho biết quan hệ giữa X và Y.',
    [n4('e', 'E(C)', 230), pick('know', 'Với dữ kiện trên đã tính được Var(C) chưa?', ['Được', 'Chưa đủ dữ kiện'], 'Chưa đủ dữ kiện', ''),
      n4('ind', 'Var(C) nếu X, Y độc lập', 289), n4('rho', 'Var(C) nếu ρ(X, Y) = 0,5', 409)],
    'E(C) = 80 + 50 + 100 = 230, không cần độc lập. Var(C) = 4·16 + 25·9 + 20·Cov: độc lập cho 289; ρ = 0,5 cho Cov = 6 và Var = 409.']);

pair('ch03-correlation', 's34',
  ['X = 1 nếu máy quá nhiệt, Y = 1 nếu có lỗi. P(0,0) = 0,4; P(0,1) = 0,1; P(1,0) = 0,2; P(1,1) = 0,3.',
    [n4('ex', 'E(X)', 0.5), n4('ey', 'E(Y)', 0.4), n4('cov', 'Cov(X, Y)', 0.1), n4('rho', 'ρ(X, Y)', 0.1 / Math.sqrt(0.25 * 0.24), 0.005)],
    'E(XY) = 0,3 nên Cov = 0,3 − 0,5·0,4 = 0,1; σX = 0,5, σY = √0,24 ⇒ ρ ≈ 0,408.'],
  ['X nhận −2; −1; 0; 1; 2 đồng khả năng và Y = X².',
    [n4('cov', 'Cov(X, Y)', 0), n4('py', 'P(Y = 4)', 0.4), n4('pyx', 'P(Y = 4 | X = 2)', 1),
      pick('ind', 'Kết luận về X và Y', ['Độc lập vì Cov = 0', 'Phụ thuộc dù Cov = 0'], 'Phụ thuộc dù Cov = 0', '')],
    'E(X) = 0 và E(X³) = 0 nên Cov = 0, nhưng P(Y=4 | X=2) = 1 khác P(Y=4) = 0,4: Y hoàn toàn do X quyết định.']);

pair('ch04-binomial', 's41',
  ['một dịch vụ gọi API 8 lần độc lập, mỗi lần lỗi với xác suất 0,15.',
    [n4('p0', 'P(không lần nào lỗi)', 0.85 ** 8), n4('p1', 'P(đúng 1 lần lỗi)', 8 * 0.15 * 0.85 ** 7), n4('p2', 'P(ít nhất 2 lần lỗi)', 1 - 0.85 ** 8 - 8 * 0.15 * 0.85 ** 7),
      n4('e', 'E(số lần lỗi)', 1.2), n4('v', 'Var(số lần lỗi)', 1.02)],
    'X ~ B(8; 0,15): P(0) ≈ 0,2725; P(1) ≈ 0,3847; P(X≥2) = 1 − P(0) − P(1) ≈ 0,3428; E = 1,2; Var = 1,02.'],
  ['mỗi cảm biến hoạt động độc lập với xác suất 0,9. Thiết kế M dùng 5 cảm biến và cần ít nhất 4 hoạt động; thiết kế N dùng 3 và cần ít nhất 2.',
    [n4('m', 'P(M hoạt động)', 0.91854), n4('nn', 'P(N hoạt động)', 0.972),
      pick('choose', 'Thiết kế đáng tin hơn', ['M', 'N'], 'N', ''),
      pick('dep', 'Nếu tất cả cảm biến dùng chung một nguồn điện hay mất, mô hình Nhị thức trên còn đúng?', ['Còn đúng', 'Không: các phép thử không còn độc lập'], 'Không: các phép thử không còn độc lập', '')],
    'M: 5·0,9⁴·0,1 + 0,9⁵ = 0,91854. N: 3·0,81·0,1 + 0,729 = 0,972. Nguồn điện chung làm các hỏng hóc phụ thuộc nhau.']);

pair('ch04-hypergeometric', 's42',
  ['một lô 16 ổ đĩa có 4 ổ lỗi, lấy ngẫu nhiên 3 ổ không hoàn lại.',
    [n4('p0', 'P(không có ổ lỗi)', 220 / 560), n4('p1', 'P(đúng 1 ổ lỗi)', 264 / 560), n4('p2', 'P(ít nhất 2 ổ lỗi)', 76 / 560), n4('e', 'E(số ổ lỗi)', 0.75)],
    'C(16,3) = 560; P(0) = C(12,3)/560 = 220/560 ≈ 0,3929; P(1) = 4·C(12,2)/560 ≈ 0,4714; P(X≥2) ≈ 0,1357; E = 3·4/16 = 0,75.'],
  ['một hộp 10 thẻ có 4 thẻ đỏ, rút 3 thẻ. So sánh rút không hoàn lại với rút có hoàn lại, cùng tìm P(đúng 2 đỏ).',
    [n4('h', 'Không hoàn lại', 0.3), n4('b', 'Có hoàn lại', 0.288), n4('e', 'E(số thẻ đỏ) khi không hoàn lại', 1.2),
      pick('big', 'Khi nào hai cách cho kết quả gần nhau?', ['Khi tổng thể rất lớn so với mẫu', 'Khi mẫu gần bằng tổng thể'], 'Khi tổng thể rất lớn so với mẫu', '')],
    'Siêu bội: C(4,2)·C(6,1)/C(10,3) = 0,3. Nhị thức p = 0,4: 3·0,16·0,6 = 0,288. Tổng thể lớn thì một lần rút gần như không đổi tỷ lệ.']);

pair('ch04-normal', 's43',
  ['thời gian phản hồi X ~ N(45; 6²) ms. Cho Φ(1) = 0,8413; Φ(1,5) = 0,9332; Φ(2) = 0,9772; z₀,₉₅ = 1,645; z₀,₉₇₅ = 1,96.',
    [n4('z', 'z ứng với 54 ms', 1.5), n4('tail', 'P(X > 54)', 0.0668, 0.0006), n4('mid', 'P(39 ≤ X ≤ 57)', 0.8186, 0.0006), n4('q', 'Ngưỡng 95% số phản hồi không vượt quá (ms)', 54.87, 0.05)],
    'z = 1,5 ⇒ P(X>54) = 1 − 0,9332 = 0,0668. P(39≤X≤57) = Φ(2) − (1 − Φ(1)) = 0,8185. Phân vị 95% = 45 + 1,645·6 = 54,87.'],
  ['khối lượng gói hàng X ~ N(μ; σ²) gam, yêu cầu P(X < 500) = 0,025. Cho z₀,₉₇₅ = 1,96.',
    [n4('m4', 'μ cần đặt khi σ = 4 (g)', 507.84, 0.05), n4('m2', 'μ cần đặt khi σ = 2 (g)', 503.92, 0.05), n4('save', 'Khối lượng tiết kiệm trên 10.000 gói nhờ giảm σ (kg)', 39.2, 0.1),
      pick('skew', 'Thời gian chờ không âm, lệch phải mạnh: có nên mặc định dùng phân phối Chuẩn?', ['Có, vì là biến liên tục', 'Không, phải kiểm tra dạng phân phối'], 'Không, phải kiểm tra dạng phân phối', '')],
    'μ = 500 + 1,96σ: 507,84 và 503,92. Chênh 3,92 g × 10.000 = 39,2 kg. Biến liên tục không mặc định là Chuẩn.']);

const MODELS = ['Nhị thức', 'Siêu bội', 'Chuẩn', 'Poisson', 'Chưa đủ dữ kiện'];
pair('ch04-select-model', 's44',
  ['yêu cầu đến máy chủ độc lập nhau với cường độ không đổi, trung bình 3 yêu cầu/phút. Cho e^(−1,5) ≈ 0,2231; e^(−3) ≈ 0,0498; e^(−6) ≈ 0,0025.',
    [pick('model', 'Mô hình cho số yêu cầu trong một phút', MODELS, 'Poisson', ''), n4('p0', 'P(không có yêu cầu nào trong 1 phút)', 0.0498),
      n4('lam', 'λ cho khoảng 2 phút', 6), n4('wait', 'P(chờ hơn 0,5 phút mới có yêu cầu kế tiếp)', 0.2231)],
    'Cường độ không đổi và độc lập ⇒ Poisson(3); P(0) = e^(−3). Hai phút: λ = 6. Thời gian chờ T ~ Mũ(3): P(T>0,5) = e^(−1,5).'],
  ['phân loại ba tình huống. (1) Một khoa có 30 hồ sơ, 9 hồ sơ sai; rút 5 hồ sơ không hoàn lại, đếm số hồ sơ sai. (2) 50 lượt xem độc lập, mỗi lượt bấm với xác suất 0,04, đếm số lượt bấm. (3) Thời gian hoàn thành một công việc, chỉ biết đó là biến liên tục.',
    [pick('a', 'Tình huống 1', MODELS, 'Siêu bội', ''), pick('b', 'Tình huống 2', MODELS, 'Nhị thức', ''), pick('c', 'Tình huống 3', MODELS, 'Chưa đủ dữ kiện', ''), n4('e', 'Kỳ vọng ở tình huống 1', 1.5)],
    '(1) không hoàn lại từ tổng thể hữu hạn ⇒ siêu bội, E = 5·9/30 = 1,5. (2) n cố định, độc lập, p không đổi ⇒ nhị thức. (3) "liên tục" chưa đủ để chọn phân phối.']);

pair('ch05-sampling', 's51',
  ['một trường có 3 khối với 5000; 3000; 2000 sinh viên. Lấy đều 50 người mỗi khối, giờ tự học trung bình mẫu lần lượt 12; 20; 30 giờ.',
    [n4('w1', 'Trọng số của khối 1', 0.5), n4('wm', 'Ước lượng trung bình toàn trường (có trọng số)', 18, 0.01), n4('um', 'Trung bình không trọng số', 62 / 3, 0.01), n4('n1', 'Nếu phân bổ tỷ lệ với tổng n = 150, cỡ mẫu khối 1', 75, 0)],
    'W = 0,5; 0,3; 0,2 ⇒ 0,5·12 + 0,3·20 + 0,2·30 = 18. Trung bình thô 20,67 lệch vì khối nhỏ bị đại diện quá mức. Phân bổ tỷ lệ: 75; 45; 30.'],
  ['khảo sát tự nguyện trên ứng dụng thu 100.000 phản hồi, 82% hài lòng. Mẫu ngẫu nhiên 400 người từ danh sách người dùng ứng dụng cho 61%. Công ty còn nhiều khách chỉ mua tại quầy.',
    [pick('which', 'Ước lượng đáng tin hơn cho người dùng ứng dụng', ['Phản hồi tự nguyện (100.000)', 'Mẫu ngẫu nhiên (400)'], 'Mẫu ngẫu nhiên (400)', ''),
      after(pick('bias', 'Vấn đề của khảo sát tự nguyện', ['Thiên lệch tự chọn', 'Sai số chuẩn quá lớn'], 'Thiên lệch tự chọn', '')),
      pick('pop', 'Mẫu 400 người suy rộng được cho ai?', ['Mọi khách hàng', 'Chỉ người dùng ứng dụng'], 'Chỉ người dùng ứng dụng', ''),
      n4('se', 'Sai số chuẩn của tỷ lệ từ mẫu ngẫu nhiên', Math.sqrt(0.61 * 0.39 / 400), 0.001)],
    'n lớn không chữa thiên lệch tự chọn. Khung mẫu chỉ gồm người dùng ứng dụng. SE = √(0,61·0,39/400) ≈ 0,0244.']);

pair('ch05-descriptive', 's52',
  ['thời gian xử lý (phút) của 5 hồ sơ: 7; 9; 10; 12; 22.',
    [n4('mean', 'x̄', 12), n4('med', 'Trung vị', 10), n4('s2', 's²', 34.5, 0.01), n4('s', 's', Math.sqrt(34.5), 0.01)],
    'x̄ = 60/5 = 12; trung vị 10; tổng bình phương độ lệch 138 ⇒ s² = 138/4 = 34,5; s ≈ 5,87.'],
  ['thời gian giao (giờ) của TOÀN BỘ 5 đơn trong một ca: 3; 4; 4; 5; 34.',
    [n4('mean', 'Trung bình', 10), n4('med', 'Trung vị', 4), n4('sig', 'Phương sai khi coi 5 đơn là cả tổng thể', 144.4, 0.05), n4('s2', 'Phương sai khi coi 5 đơn là một mẫu', 180.5, 0.05),
      pick('typ', 'Số mô tả "đơn điển hình" tốt hơn ở đây', ['Trung bình', 'Trung vị'], 'Trung vị', '')],
    'Tổng bình phương độ lệch 722: chia 5 được 144,4 (σ²), chia 4 được 180,5 (s²). Giá trị 34 kéo trung bình lên 10 trong khi đơn điển hình chỉ 4 giờ.']);

pair('ch05-clt', 's53',
  ['thời lượng phiên có μ = 200 giây, σ = 40 giây; lấy mẫu ngẫu nhiên n = 64 phiên độc lập. Cho Φ(1) = 0,8413; Φ(2) = 0,9772.',
    [n4('se', 'SE(X̄) (giây)', 5), n4('tail', 'P(X̄ > 210)', 0.0228, 0.0006), n4('mid', 'P(195 < X̄ < 205)', 0.6826, 0.0006)],
    'SE = 40/8 = 5. P(X̄>210) = 1 − Φ(2) = 0,0228. P(195<X̄<205) = 2Φ(1) − 1 = 0,6826 (xấp xỉ theo CLT).'],
  ['thời lượng một phiên dùng ứng dụng có độ lệch chuẩn tổng thể σ = 40 giây; các phiên được lấy ngẫu nhiên, độc lập. Cần thiết kế mẫu sao cho SE(X̄) = 2 giây.',
    [n4('n', 'Cỡ mẫu cần thiết', 400, 0), n4('se', 'SE khi n = 256', 2.5),
      pick('sd', 'Tăng n làm giảm đại lượng nào?', ['Độ lệch chuẩn của từng phiên', 'Sai số chuẩn của trung bình mẫu'], 'Sai số chuẩn của trung bình mẫu', 'sampling-vs-data-spread'),
      pick('norm', 'n lớn có làm dữ liệu gốc trở thành phân phối Chuẩn không?', ['Có', 'Không'], 'Không', '')],
    'n = (40/2)² = 400; n = 256 cho SE = 2,5. CLT nói về phân phối của X̄, không đổi hình dạng dữ liệu gốc.']);

pair('ch05-difference', 's54',
  ['hai nhóm độc lập có σ₁ = 9, n₁ = 81 và σ₂ = 12, n₂ = 64.',
    [n4('v1', 'σ₁²/n₁', 1), n4('v2', 'σ₂²/n₂', 2.25), n4('se', 'SE(X̄₁ − X̄₂)', Math.sqrt(3.25), 0.005)],
    'Phương sai của hiệu = 1 + 2,25 = 3,25 ⇒ SE ≈ 1,803. Cộng phương sai, không cộng độ lệch chuẩn.'],
  ['5 người (mã 1–5) làm việc trước và sau khi đổi công cụ, thời gian (phút). Trước: 20; 25; 22; 30; 28. Sau (cùng thứ tự): 18; 22; 21; 25; 24. D = sau − trước.',
    [pick('design', 'Thiết kế', ['Hai mẫu độc lập', 'Ghép cặp'], 'Ghép cặp', 'paired-vs-independent'), n4('d', 'Trung bình D', -3), n4('s2', 's² của D', 2.5), n4('se', 'SE của D trung bình', Math.sqrt(0.5), 0.005),
      after(pick('noid', 'Nếu mất mã người và thứ tự, còn ghép cặp được không?', ['Được', 'Không: thiếu thông tin ghép cặp'], 'Không: thiếu thông tin ghép cặp', 'paired-vs-independent'))],
    'D = −2; −3; −1; −5; −4 ⇒ trung bình −3, s² = 2,5, SE = √(2,5/5) ≈ 0,707.']);

pair('ch05-chi-square', 's55',
  ['mẫu n = 21 từ tổng thể chuẩn, phương sai thiết kế σ₀² = 5, đo được s² = 8. Cho χ²₀,₉₅(20) = 31,41; χ²₀,₉₅(21) = 32,67.',
    [n4('df', 'Bậc tự do', 20, 0, 'wrong-df-n'), n4('chi', 'Thống kê χ²', 32, 0.01, 'wrong-df-n'), pick('over', 'χ² có vượt phân vị 95% không?', ['Có', 'Không'], 'Có', '')],
    'df = 20; χ² = 20·8/5 = 32 > 31,41.'],
  ['năm số đo 4; 6; 8; 10; 12, giá trị đối chiếu σ₀² = 4.',
    [n4('s2', 's²', 10), n4('df', 'Bậc tự do', 4, 0, 'wrong-df-n'), n4('chi', 'Thống kê χ²', 10, 0.01, 'wrong-df-n'),
      pick('cond', 'Nếu tổng thể lệch mạnh, không chuẩn thì sao?', ['Vẫn dùng χ² chính xác', 'Không dùng kết luận χ² chính xác'], 'Không dùng kết luận χ² chính xác', '')],
    'x̄ = 8, s² = 40/4 = 10, χ² = 4·10/4 = 10 với df = 4. Kết quả χ² đòi hỏi tổng thể chuẩn.']);

pair('ch06-point-estimate', 's61',
  ['T1 và T2 là hai cách ước lượng cùng một tham số θ. T1 không chệch, phương sai 9. T2 chệch 1 đơn vị, phương sai 4.',
    [n4('m1', 'MSE của T1', 9), n4('m2', 'MSE của T2', 5), pick('choose', 'Chọn theo MSE', ['T1', 'T2'], 'T2', '')],
    'MSE = phương sai + chệch²: 9 so với 4 + 1 = 5. Không chệch chưa chắc tốt hơn.'],
  ['khảo sát A: σ = 12, n = 144. Khảo sát B: tổng thể khác, σ = 6, n = 25. Cả hai lấy mẫu ngẫu nhiên độc lập. Riêng B có 45/60 phản hồi "đạt" ở một câu hỏi phụ.',
    [n4('a', 'SE của A', 1, 0.001, 'sampling-vs-data-spread'), n4('b', 'SE của B', 1.2, 0.001, 'sampling-vs-data-spread'), pick('choose', 'Trung bình mẫu nào bất định ít hơn?', ['A', 'B'], 'A', ''),
      n4('p', 'Ước lượng điểm p̂ của câu hỏi phụ', 0.75), pick('bias', 'Tăng n có tự chữa được cách chọn mẫu bị chệch?', ['Có', 'Không'], 'Không', '')],
    'SE_A = 12/12 = 1; SE_B = 6/5 = 1,2 — phải xét cả σ và n. p̂ = 45/60 = 0,75. n lớn không sửa chệch.']);

pair('ch06-mean-ci', 's62',
  ['16 lần đo độc lập (tổng thể gần chuẩn): x̄ = 52,4; s = 4; chưa biết σ. Cho t₀,₉₇₅(15) = 2,131; t₀,₉₇₅(16) = 2,120; z₀,₉₇₅ = 1,96. Dựng khoảng tin cậy 95%.',
    [pick('dist', 'Phân phối dùng để lấy giá trị tới hạn', ['Z', 't với df = 15', 't với df = 16'], 't với df = 15', 'use-z-unknown-sigma'), n4('se', 'SE', 1), n4('me', 'Biên sai số', 2.131, 0.005, 'use-z-unknown-sigma'),
      n4('lo', 'Cận dưới', 50.269, 0.01, 'use-z-unknown-sigma'), n4('hi', 'Cận trên', 54.531, 0.01, 'use-z-unknown-sigma')],
    'Chưa biết σ ⇒ t(15). SE = 4/4 = 1; khoảng 52,4 ± 2,131 = [50,269; 54,531].'],
  ['biết σ = 15 từ lịch sử dài hạn; n = 36, x̄ = 310. Cho z₀,₉₇₅ = 1,96; z₀,₉₉₅ = 2,576; t₀,₉₇₅(35) = 2,030.',
    [n4('lo', 'Cận dưới 95%', 305.1, 0.01, 'use-z-unknown-sigma'), n4('hi', 'Cận trên 95%', 314.9, 0.01, 'use-z-unknown-sigma'), n4('me99', 'Biên sai số ở mức 99%', 6.44, 0.01),
      pick('mean', 'Ý nghĩa của "tin cậy 95%"', ['μ có xác suất 95% nằm trong khoảng vừa tính', 'Quy trình lặp lại cho khoảng chứa μ khoảng 95% số lần'], 'Quy trình lặp lại cho khoảng chứa μ khoảng 95% số lần', 'misread-ci')],
    'Đã biết σ ⇒ Z. SE = 2,5; 310 ± 4,9 = [305,1; 314,9]; mức 99%: 2,576·2,5 = 6,44.']);

pair('ch06-proportion-ci', 's63',
  ['168 trên 240 người dùng hoàn thành đăng ký. Dựng khoảng Wald 95% (z = 1,96).',
    [n4('p', 'p̂', 0.7), n4('se', 'SE', Math.sqrt(0.21 / 240)), n4('lo', 'Cận dưới', 0.7 - 1.96 * Math.sqrt(0.21 / 240), 0.002), n4('hi', 'Cận trên', 0.7 + 1.96 * Math.sqrt(0.21 / 240), 0.002)],
    'p̂ = 0,7; SE ≈ 0,0296; khoảng ≈ [0,642; 0,758].'],
  ['0 lỗi trong 25 lần thử. Cần khoảng 95% (z = 1,96).',
    [n4('p', 'p̂', 0), pick('method', 'Phương pháp phù hợp', ['Wald', 'Wilson'], 'Wilson', ''), n4('hi', 'Cận trên của khoảng tin cậy theo phương pháp phù hợp', (1.96 ** 2 / 25) / (1 + 1.96 ** 2 / 25), 0.002),
      pick('zero', 'Có thể kết luận tỷ lệ lỗi thật bằng 0?', ['Có', 'Không'], 'Không', '')],
    'Wald cho khoảng rộng 0 nên vô nghĩa. Wilson tại x = 0: cận trên = (z²/n)/(1 + z²/n) ≈ 0,133.']);

pair('ch06-difference-ci', 's64',
  ['bản cũ 90/300 người bấm, bản mới 120/300 (hai nhóm độc lập). Dựng khoảng 95% cho p_mới − p_cũ (z = 1,96).',
    [n4('d', 'Hiệu p̂', 0.1), n4('se', 'SE không gộp', Math.sqrt(0.0015)), n4('lo', 'Cận dưới', 0.1 - 1.96 * Math.sqrt(0.0015), 0.002), n4('hi', 'Cận trên', 0.1 + 1.96 * Math.sqrt(0.0015), 0.002),
      pick('zero', 'Khoảng có chứa 0?', ['Có', 'Không'], 'Không', '')],
    'Hiệu 0,1; SE = √(0,21/300 + 0,24/300) ≈ 0,0387; khoảng ≈ [0,024; 0,176].'],
  ['hai mẫu độc lập lớn. Nhóm 1: x̄ = 50, s = 8, n = 64. Nhóm 2: x̄ = 47, s = 6, n = 36. Khoảng riêng của từng nhóm là [48,04; 51,96] và [45,04; 48,96]. Dùng z = 1,96.',
    [n4('se', 'SE của hiệu', Math.SQRT2, 0.005), n4('lo', 'Cận dưới của hiệu (nhóm 1 − nhóm 2)', 3 - 1.96 * Math.SQRT2, 0.01), n4('hi', 'Cận trên của hiệu', 3 + 1.96 * Math.SQRT2, 0.01),
      pick('read', 'Hai khoảng riêng chồng nhau, nên kết luận thế nào?', ['Không có khác biệt', 'Phải xét khoảng của hiệu, khoảng này không chứa 0'], 'Phải xét khoảng của hiệu, khoảng này không chứa 0', '')],
    'SE = √(64/64 + 36/36) = 1,414; 3 ± 2,772 = [0,228; 5,772]. Hai khoảng riêng chồng nhau không chứng minh hiệu bằng 0.']);

pair('ch06-sample-size', 's65',
  ['mức tin cậy 95% (z = 1,96). (a) Ước lượng trung bình với σ = 18, sai số biên tối đa 3. (b) Ước lượng tỷ lệ, chưa có thông tin sơ bộ, sai số biên tối đa 0,04.',
    [n4('a', 'n tối thiểu cho (a)', 139, 0), n4('b', 'n tối thiểu cho (b)', 601, 0)],
    '(a) (1,96·18/3)² = 138,30 ⇒ 139. (b) dùng p = 0,5: 600,25 ⇒ 601. Luôn làm tròn lên.'],
  ['khảo sát tỷ lệ, mỗi phiếu tốn 15 nghìn đồng, e = 0,05, z = 1,96. Nghiên cứu cũ gợi ý p ≈ 0,2.',
    [n4('n1', 'n khi dùng p = 0,2', 246, 0), n4('c1', 'Chi phí tương ứng (nghìn)', 3690, 0), n4('n2', 'n khi không tin số cũ', 385, 0), n4('c2', 'Chi phí tương ứng (nghìn)', 5775, 0),
      pick('half', 'Giảm e một nửa thì n xấp xỉ', ['Gấp 2', 'Gấp 4'], 'Gấp 4', '')],
    'p = 0,2: 245,86 ⇒ 246 (3.690 nghìn). p = 0,5: 384,16 ⇒ 385 (5.775 nghìn). n tỷ lệ với 1/e².']);

const REJ = ['Bác bỏ H₀', 'Chưa bác bỏ H₀'];
pair('ch07-hypothesis-logic', 's71',
  ['nhà cung cấp cam kết tỷ lệ lỗi không quá 3%. Bên mua muốn tìm bằng chứng tỷ lệ lỗi CAO HƠN cam kết và thu được p-value = 0,012.',
    [pick('h1', 'Đối thuyết H₁', ['p < 0,03', 'p > 0,03', 'p ≠ 0,03'], 'p > 0,03', ''), { ...pick('d1', 'Quyết định ở α = 0,01', REJ, 'Chưa bác bỏ H₀', 'accept-h0-fallacy'), dim: 'K' }, { ...pick('d5', 'Quyết định ở α = 0,05', REJ, 'Bác bỏ H₀', ''), dim: 'K' },
      pick('p', 'p-value = 0,012 nghĩa là', ['Xác suất H₀ đúng là 0,012', 'Nếu H₀ đúng (tại biên), xác suất thấy kết quả ít nhất cực đoan như vậy là 0,012'], 'Nếu H₀ đúng (tại biên), xác suất thấy kết quả ít nhất cực đoan như vậy là 0,012', 'misread-pvalue')],
    'H₁ theo điều muốn chứng minh: p > 0,03. 0,012 > 0,01 nên chưa bác bỏ; 0,012 ≤ 0,05 nên bác bỏ. p-value tính dưới giả định H₀.'],
  ['tung đồng xu 6 lần độc lập, H₀: p = 0,5, H₁: p > 0,5. Xét hai luật: R1 bác bỏ khi X = 6; R2 bác bỏ khi X ≥ 5.',
    [n4('a1', 'Xác suất sai lầm loại I của R1', 1 / 64, 0.0005), n4('a2', 'Xác suất sai lầm loại I của R2', 7 / 64, 0.0005),
      pick('use', 'Luật giữ được α = 0,05', ['R1', 'R2'], 'R1', ''), n4('pow', 'Lực kiểm định của R1 khi p thật = 0,8', 0.8 ** 6, 0.002), n4('beta', 'β của R1 khi p = 0,8', 1 - 0.8 ** 6, 0.002)],
    'R1: 1/64 ≈ 0,0156 ≤ 0,05; R2: 7/64 ≈ 0,109 > 0,05. Lực của R1 tại p = 0,8 là 0,8⁶ ≈ 0,262, β ≈ 0,738.']);

pair('ch07-one-mean', 's72',
  ['n = 25 mẫu (gần chuẩn) có x̄ = 495, s = 10. Kiểm định H₀: μ = 500, H₁: μ ≠ 500, α = 0,05. Cho t₀,₉₇₅(24) = 2,064; t₀,₉₇₅(25) = 2,060; z₀,₉₇₅ = 1,96.',
    [n4('t', 'Thống kê kiểm định', -2.5, 0.01, 'use-z-unknown-sigma'), n4('df', 'Bậc tự do', 24, 0, 'wrong-df-n'), pick('d', 'Quyết định', REJ, 'Bác bỏ H₀', '')],
    't = (495 − 500)/(10/5) = −2,5; |t| > 2,064 nên bác bỏ H₀.'],
  ['biết σ = 6; n = 36, x̄ = 81,5. Kiểm định H₀: μ = 80, H₁: μ > 80, α = 0,05. Cho Φ(1,5) = 0,9332.',
    [n4('z', 'Thống kê kiểm định', 1.5, 0.01), n4('p', 'p-value', 0.0668, 0.0006, 'misread-pvalue'), pick('d', 'Quyết định', REJ, 'Chưa bác bỏ H₀', 'accept-h0-fallacy'), n4('eff', 'Chênh lệch quan sát so với 80', 1.5),
      after(pick('meaning', 'Kết luận này có chứng minh μ = 80?', ['Có', 'Không'], 'Không', 'accept-h0-fallacy'))],
    'z = 1,5/(6/6) = 1,5; p = 1 − 0,9332 = 0,0668 > 0,05. Chưa đủ bằng chứng không đồng nghĩa H₀ đúng.']);

pair('ch07-two-means', 's73',
  ['6 người dùng làm cùng tác vụ trên giao diện cũ và mới; D = điểm mới − điểm cũ: 3; 1; 4; 2; 5; 3. Kiểm định H₀: μ_D = 0, H₁: μ_D ≠ 0, α = 0,05. Cho t₀,₉₇₅(5) = 2,571; t₀,₉₇₅(6) = 2,447.',
    [n4('m', 'D trung bình', 3), n4('s2', 's² của D', 2), n4('t', 't', 3 / Math.sqrt(2 / 6), 0.01, 'paired-vs-independent'), n4('df', 'df', 5, 0, 'wrong-df-n'), pick('d', 'Quyết định', REJ, 'Bác bỏ H₀', '')],
    'D̄ = 3, s² = 10/5 = 2, t = 3/√(2/6) ≈ 5,196 > 2,571.'],
  ['hai nhóm KHÁC NGƯỜI, tự chọn lớp học. Lớp 1: x̄ = 72, s = 10, n = 25. Lớp 2: x̄ = 66, s = 12, n = 36. Không giả định phương sai bằng nhau.',
    [pick('test', 'Kiểm định phù hợp', ['t ghép cặp', 't hai mẫu độc lập (Welch)'], 't hai mẫu độc lập (Welch)', 'paired-vs-independent'), n4('se', 'SE của hiệu', Math.sqrt(8), 0.005), n4('t', 't', 6 / Math.sqrt(8), 0.01, 'paired-vs-independent'),
      pick('cause', 'Người học tự chọn lớp: kết luận được cách dạy GÂY RA chênh lệch?', ['Được', 'Không'], 'Không', 'extrapolation-causation')],
    'SE = √(100/25 + 144/36) = √8 ≈ 2,828; t ≈ 2,121. Không phân nhóm ngẫu nhiên thì không suy nhân quả.']);

pair('ch07-one-proportion', 's74',
  ['54 trên 200 khách mở thông báo. Kiểm định H₀: p = 0,2, H₁: p > 0,2, α = 0,05. Cho z₀,₉₅ = 1,645.',
    [n4('p', 'p̂', 0.27), n4('se', 'SE dưới H₀', Math.sqrt(0.16 / 200)), n4('z', 'z', 0.07 / Math.sqrt(0.16 / 200), 0.01), pick('d', 'Quyết định', REJ, 'Bác bỏ H₀', '')],
    'SE theo p₀ = √(0,2·0,8/200) ≈ 0,0283; z ≈ 2,475 > 1,645.'],
  ['chỉ có 8 lượt thử độc lập, 5 lượt thành công. Kiểm định H₀: p = 0,2, H₁: p > 0,2, α = 0,05.',
    [n4('np', 'n·p₀', 1.6), pick('m', 'Phương pháp', ['Xấp xỉ chuẩn', 'Nhị thức chính xác'], 'Nhị thức chính xác', ''), n4('pv', 'p-value theo phương pháp phù hợp', 0.0104064, 0.0003, 'misread-pvalue'), pick('d', 'Quyết định', REJ, 'Bác bỏ H₀', '')],
    'n·p₀ = 1,6 < 5 nên không dùng xấp xỉ chuẩn. P(X≥5) = 0,00918 + 0,00115 + 0,00008 + 0,000003 ≈ 0,0104.']);

pair('ch07-ab', 's75',
  ['A/B ngẫu nhiên: A có 120/1000 chuyển đổi, B có 156/1000. Kiểm định hai phía ở α = 0,05 (z = 1,96).',
    [n4('pool', 'Tỷ lệ gộp', 0.138), n4('se0', 'SE gộp (cho kiểm định)', Math.sqrt(0.138 * 0.862 * 0.002), 0.0002), n4('z', 'z', 0.036 / Math.sqrt(0.138 * 0.862 * 0.002), 0.02),
      n4('se1', 'SE không gộp (cho khoảng tin cậy)', Math.sqrt((0.12 * 0.88 + 0.156 * 0.844) / 1000), 0.0002), pick('d', 'Quyết định', REJ, 'Bác bỏ H₀', '')],
    'p gộp = 276/2000 = 0,138; SE gộp ≈ 0,01542; z ≈ 2,33. Khoảng tin cậy dùng SE không gộp ≈ 0,01540.'],
  ['A/B ngẫu nhiên lớn: A 2.000/100.000, B 2.150/100.000. Nhóm chỉ triển khai nếu tỷ lệ tăng ít nhất 0,3 điểm phần trăm. α = 0,05, hai phía.',
    [n4('d', 'Mức tăng tính bằng điểm phần trăm', 0.15, 0.001), n4('z', 'z gộp', 0.0015 / Math.sqrt(0.02075 * 0.97925 * 0.00002), 0.02),
      pick('read', 'Đánh giá', ['Có ý nghĩa thống kê nhưng dưới ngưỡng thực tiễn', 'Không có ý nghĩa thống kê', 'Đạt ngưỡng triển khai'], 'Có ý nghĩa thống kê nhưng dưới ngưỡng thực tiễn', ''),
      pick('peek', 'Xem p mỗi ngày và dừng ngay khi p < 0,05 (không hiệu chỉnh) sẽ', ['Giữ nguyên sai lầm loại I', 'Làm tăng sai lầm loại I'], 'Làm tăng sai lầm loại I', 'misread-pvalue')],
    'Tăng 0,15 điểm phần trăm, z ≈ 2,35: có ý nghĩa thống kê nhưng nhỏ hơn 0,3 điểm yêu cầu. Dừng sớm tùy ý làm tăng sai lầm loại I.']);

/* ---------- CH01, CH02, CH08 còn lại ---------- */
const tag = (m, fields) => fields.map((f) => ({ ...f, misconceptionId: f.misconceptionId || m }));
const tagged = (lessonId, code, m, s2, s3) => pair(lessonId, code, [s2[0], tag(m, s2[1]), s2[2]], [s3[0], tag(m, s3[1]), s3[2]]);
const YN = ['Có', 'Không'];

tagged('ch01-sample-space', 's11', 'equiprobability-bias',
  ['cửa hàng có 60% đơn trả trực tuyến (trong đó 5% bị hủy) và 40% trả khi nhận (20% bị hủy). Tự lập sơ đồ cây cho một đơn ngẫu nhiên.',
    [n4('leaves', 'Số lá của cây', 4, 0), n4('leaf', 'P(trả khi nhận và bị hủy)', 0.08), n4('cancel', 'P(đơn bị hủy)', 0.11), n4('ok', 'P(trả trực tuyến và không hủy)', 0.57)],
    'Bốn lá: 0,03; 0,57; 0,08; 0,32 (tổng 1). P(hủy) = 0,03 + 0,08 = 0,11.'],
  ['kiểm tra một linh kiện tối đa 3 lần, dừng ngay khi đạt. Mỗi lần đạt với xác suất 0,8, độc lập. Kết quả là chuỗi đạt/hỏng đã quan sát.',
    [n4('size', 'Số điểm mẫu của Ω', 4, 0), n4('second', 'P(dừng đúng ở lần thứ 2)', 0.16), n4('fail', 'P(hỏng cả 3 lần)', 0.008), n4('pass', 'P(cuối cùng đạt)', 0.992),
      pick('eq', 'Các điểm mẫu có đồng khả năng không?', YN, 'Không', '')],
    'Ω = {Đ, HĐ, HHĐ, HHH} với xác suất 0,8; 0,16; 0,032; 0,008: không đồng khả năng nên không được đếm rồi chia 4.']);

tagged('ch01-event-algebra', 's12', 'union-double-count',
  ['600 đơn hàng: 150 giao trễ (T), 90 bị hỏng (H), 30 bị cả hai.',
    [n4('u', 'Số đơn thuộc T ∪ H', 210, 0), n4('none', 'Số đơn không trễ và cũng không hỏng', 390, 0, 'de-morgan-negation'), n4('one', 'Số đơn bị đúng một lỗi', 180, 0),
      pick('dm', '(T ∪ H)ᶜ bằng', ['Tᶜ ∪ Hᶜ', 'Tᶜ ∩ Hᶜ'], 'Tᶜ ∩ Hᶜ', 'de-morgan-negation')],
    'T ∪ H = 150 + 90 − 30 = 210; không lỗi nào 390; đúng một lỗi = 120 + 60 = 180.'],
  ['200 người dùng và ba tính năng: |A| = 90, |B| = 80, |C| = 70, |AB| = 30, |AC| = 25, |BC| = 20, |ABC| = 10.',
    [n4('u', 'Số người dùng ít nhất một tính năng', 175, 0), n4('none', 'Số người không dùng tính năng nào', 25, 0), n4('onlya', 'Số người chỉ dùng A', 45, 0), n4('notall', 'Số người KHÔNG dùng đồng thời cả ba', 190, 0, 'de-morgan-negation'),
      pick('dm', 'Phủ định của "dùng cả ba" là', ['Không dùng tính năng nào', 'Thiếu ít nhất một trong ba'], 'Thiếu ít nhất một trong ba', 'de-morgan-negation')],
    'Bù trừ: 240 − 75 + 10 = 175; không dùng gì 25; chỉ A = 90 − 30 − 25 + 10 = 45; không đồng thời cả ba = 200 − 10 = 190.']);

tagged('ch01-counting', 's13', 'counting-order',
  ['nhóm có 8 người. Đếm: (a) cách chọn 1 trưởng và 1 phó; (b) cách chọn ban 2 người không phân vai; (c) số mã 3 chữ số (0–9, được lặp).',
    [n4('a', '(a) Trưởng và phó', 56, 0), n4('b', '(b) Ban 2 người', 28, 0), n4('c', '(c) Số mã', 1000, 0), pick('ord', 'Trường hợp nào KHÔNG xét thứ tự?', ['(a)', '(b)', '(c)'], '(b)', '')],
    '(a) 8·7 = 56; (b) 56/2 = 28; (c) 10³ = 1000.'],
  ['nhóm gồm 4 nam và 3 nữ. Lập ban 3 người; câu hỏi thứ hai xét riêng một tập thể 6 người, chia vào 3 nhóm, mỗi nhóm 2 người.',
    [n4('atleast', 'Số ban có ít nhất 1 nữ', 31, 0), n4('one', 'Số ban có đúng 1 nữ', 18, 0), n4('lab', 'Số cách chia 6 người vào 3 nhóm CÓ tên', 90, 0), n4('unlab', 'Số cách chia khi 3 nhóm KHÔNG có tên', 15, 0)],
    'C(7,3) − C(4,3) = 31; đúng 1 nữ: 3·C(4,2) = 18; có nhãn 6!/(2!)³ = 90; bỏ nhãn chia 3! được 15.']);

tagged('ch01-probability-model', 's14', 'equiprobability-bias',
  ['250 phiếu hỗ trợ: 150 loại A, 70 loại B, 30 loại C.',
    [n4('a', 'Tần suất loại A', 0.6), n4('b', 'Tần suất loại B', 0.28), n4('notA', 'Tần suất không phải A', 0.4), pick('truth', 'Đây có phải xác suất thật của phiếu tương lai?', ['Đúng là xác suất thật', 'Chỉ là ước lượng từ mẫu'], 'Chỉ là ước lượng từ mẫu', 'sample-vs-model')],
    'Tần suất 0,6; 0,28; 0,12 (tổng 1). Đó là ước lượng, có thể đổi khi dữ liệu đổi.'],
  ['một con xúc xắc lệch có xác suất mỗi mặt tỷ lệ với số trên mặt đó (mặt k có xác suất ck).',
    [n4('c', 'Hằng số c', 1 / 21, 0.0005), n4('even', 'P(mặt chẵn)', 12 / 21), n4('high', 'P(mặt ≥ 5)', 11 / 21), pick('eq', 'Có được dùng "số trường hợp thuận lợi / 6"?', YN, 'Không', '')],
    'Tổng ck = 21c = 1 ⇒ c = 1/21; P(chẵn) = 12/21; P(≥5) = 11/21.']);

tagged('ch01-addition', 's15', 'union-double-count',
  ['A và B là hai biến cố của cùng một phép thử, với P(A) = 0,45; P(B) = 0,30; P(A ∩ B) = 0,12.',
    [n4('u', 'P(ít nhất một)', 0.63), n4('none', 'P(không biến cố nào)', 0.37), n4('one', 'P(đúng một)', 0.51)],
    'P(A∪B) = 0,63; không cái nào 0,37; đúng một = 0,63 − 0,12 = 0,51.'],
  ['chỉ biết P(A) = 0,7 và P(B) = 0,6. Sau đó bổ sung P(A ∪ B) = 0,9.',
    [pick('know', 'Với riêng P(A), P(B) có tính được P(A ∪ B)?', ['Được', 'Chưa đủ dữ kiện'], 'Chưa đủ dữ kiện', ''), n4('min', 'Giá trị nhỏ nhất có thể của P(A ∩ B)', 0.3), n4('max', 'Giá trị lớn nhất có thể của P(A ∩ B)', 0.6),
      n4('both', 'P(A ∩ B) sau khi bổ sung', 0.4), n4('one', 'P(đúng một) sau khi bổ sung', 0.5)],
    'P(A∩B) ≥ 0,7 + 0,6 − 1 = 0,3 và ≤ 0,6. Với hợp 0,9: giao = 0,4, đúng một = 0,5.']);

tagged('ch01-independence', 's17', 'mutually-exclusive-vs-independent',
  ['hộp có 8 chip gồm 5 tốt, 3 lỗi. Lấy 2 chip, xét cả hai cách lấy.',
    [n4('wo', 'P(cả hai tốt), không hoàn lại', 20 / 56, 0.001, 'conditional-denominator'), n4('wr', 'P(cả hai tốt), có hoàn lại', 25 / 64), n4('any', 'P(ít nhất một lỗi), không hoàn lại', 1 - 20 / 56)],
    'Không hoàn lại: 5/8·4/7 ≈ 0,3571; có hoàn lại: (5/8)² ≈ 0,3906; ít nhất một lỗi ≈ 0,6429.'],
  ['(1) P(A) = 0,4; P(B) = 0,5; P(A∩B) = 0,2. (2) P(C) = 0,3; P(D) = 0,4; C, D không thể cùng xảy ra. (3) Ba máy chủ hỏng độc lập với xác suất 0,05; 0,1; 0,2.',
    [pick('ab', 'A và B', ['Độc lập', 'Phụ thuộc'], 'Độc lập', ''), pick('cd', 'C và D', ['Xung khắc nên độc lập', 'Xung khắc và không độc lập'], 'Xung khắc và không độc lập', ''),
      n4('up', 'P(ít nhất một máy hoạt động)', 0.999, 0.0004), n4('all', 'P(cả ba hoạt động)', 0.684)],
    '0,4·0,5 = 0,2 nên độc lập. C∩D = ∅ nhưng P(C)P(D) = 0,12 ≠ 0. 1 − 0,05·0,1·0,2 = 0,999; 0,95·0,9·0,8 = 0,684.']);

tagged('ch01-total-prob-bridge', 's18', 'bayes-inversion',
  ['ba nhà cung cấp giao 50%, 30%, 20% linh kiện với tỷ lệ lỗi 2%, 3%, 5%.',
    [n4('all', 'Tỷ lệ lỗi chung', 0.029, 0.0005), n4('c3', 'P(từ nhà 3 và lỗi)', 0.01, 0.0005), n4('post', 'P(từ nhà 3 | lỗi)', 0.01 / 0.029)],
    'P(lỗi) = 0,01 + 0,009 + 0,01 = 0,029; trong số lỗi, nhà 3 chiếm 0,01/0,029 ≈ 0,345.'],
  ['báo cáo đầu chia khách thành ba nhóm 40%, 35%, 30%. Sau khi sửa còn 40%, 35%, 25%. Tỷ lệ phàn nàn chung là 8%, hai nhóm đầu là 6% và 10%.',
    [pick('part', 'Ba nhóm 40%, 35%, 30% có là phân hoạch không?', YN, 'Không', ''), n4('known', 'Phần xác suất chung do hai nhóm đầu đóng góp', 0.059, 0.0005), n4('third', 'Tỷ lệ phàn nàn của nhóm thứ ba', 0.084)],
    'Tổng 105% nên chồng lấn hoặc sai. 0,4·0,06 + 0,35·0,1 = 0,059; (0,08 − 0,059)/0,25 = 0,084.']);

tagged('ch02-discrete', 's22', 'pmf-vs-pdf',
  ['X ∈ {0, 1, 2, 3} với p(x) = k(x + 1).',
    [n4('k', 'k', 0.1), n4('f1', 'F(1)', 0.3), n4('f25', 'F(2,5)', 0.6), n4('ge', 'P(X ≥ 2)', 0.7)],
    'Tổng k(1+2+3+4) = 1 ⇒ k = 0,1; F(1) = 0,3; F(2,5) = F(2) = 0,6; P(X≥2) = 0,7.'],
  ['CDF của X: F(x) = 0 khi x < 1; 0,2 khi 1 ≤ x < 3; 0,7 khi 3 ≤ x < 6; 1 khi x ≥ 6. Tự khôi phục PMF.',
    [n4('p3', 'P(X = 3)', 0.5), n4('p6', 'P(X = 6)', 0.3), n4('p4', 'P(X = 4)', 0), n4('int', 'P(1 < X ≤ 6)', 0.8), n4('f5', 'F(5)', 0.7)],
    'Bước nhảy: p(1) = 0,2; p(3) = 0,5; p(6) = 0,3. P(1<X≤6) = F(6) − F(1) = 0,8.']);

tagged('ch02-continuous', 's23', 'pmf-vs-pdf',
  ['X có mật độ f(x) = cx trên [0; 4], ngoài đoạn bằng 0.',
    [n4('c', 'c', 0.125), n4('f2', 'F(2)', 0.25), n4('mid', 'P(1 ≤ X ≤ 3)', 0.5), n4('point', 'P(X = 2)', 0)],
    'c·4²/2 = 1 ⇒ c = 1/8; F(x) = x²/16; P(1≤X≤3) = 0,5; xác suất tại một điểm bằng 0.'],
  ['thời gian chờ T (phút) có mật độ f(t) = 2e^(−2t), t ≥ 0. Cho e^(−2) ≈ 0,1353; ln 2 ≈ 0,6931.',
    [pick('big', 'f(0) = 2 > 1: mật độ này có hợp lệ?', ['Hợp lệ', 'Không hợp lệ'], 'Hợp lệ', ''), n4('tail', 'P(T > 1)', 0.1353), n4('med', 'Trung vị của T (phút)', 0.3466, 0.002)],
    'Mật độ không phải xác suất nên được phép lớn hơn 1. P(T>1) = e^(−2); trung vị ln 2/2 ≈ 0,3466.']);

tagged('ch02-joint', 's24', 'conditional-denominator',
  ['bảng đồng thời của X ∈ {0,1} và Y ∈ {0,1,2}. Hàng X = 0: 0,10; 0,20; 0,10. Hàng X = 1: 0,15; 0,25; k.',
    [n4('k', 'k', 0.2), n4('px', 'P(X = 1)', 0.6), n4('py', 'P(Y = 2)', 0.3), n4('sum', 'P(X + Y = 2)', 0.35)],
    'Tổng bằng 1 ⇒ k = 0,2; biên X=1 là 0,6; biên Y=2 là 0,3; X+Y=2 gồm (0,2) và (1,1) = 0,35.'],
  ['(X, Y) có mật độ đều f = c trên tam giác x ≥ 0, y ≥ 0, x + y ≤ 2.',
    [n4('c', 'c', 0.5), n4('fx', 'Mật độ biên f_X(1)', 0.5), n4('p', 'P(X ≤ 1)', 0.75), pick('ind', 'X và Y có độc lập không?', YN, 'Không', '')],
    'Diện tích 2 ⇒ c = 1/2; f_X(x) = (2−x)/2; P(X≤1) = 0,75. Miền tam giác nên biết X giới hạn Y: không độc lập.']);

tagged('ch02-conditional-rv', 's25', 'conditional-denominator',
  ['P(X=0,Y=0) = 0,2; P(0,1) = 0,3; P(1,0) = 0,1; P(1,1) = 0,4.',
    [n4('a', 'P(Y = 1 | X = 1)', 0.8), n4('b', 'P(X = 1 | Y = 1)', 4 / 7), n4('prod', 'P(X=1)·P(Y=1)', 0.35), pick('ind', 'Kết luận', ['Độc lập', 'Phụ thuộc'], 'Phụ thuộc', '')],
    'P(X=1) = 0,5; P(Y=1) = 0,7; tích 0,35 khác P(1,1) = 0,4 nên phụ thuộc.'],
  ['(X, Y) có mật độ f(x, y) = 4xy trên hình vuông [0;1] × [0;1].',
    [n4('fx', 'Mật độ biên f_X(0,5)', 1), n4('cond', 'Mật độ có điều kiện f_{Y|X}(0,5 | 0,3)', 1), n4('p', 'P(X ≤ 0,5 và Y ≤ 0,5)', 0.0625), pick('ind', 'X và Y', ['Độc lập', 'Phụ thuộc'], 'Độc lập', '')],
    'f_X(x) = 2x, f_Y(y) = 2y, tích bằng 4xy trên miền tích nên độc lập; f_{Y|X}(y|x) = 2y.']);

tagged('ch08-scatter', 's81', 'extrapolation-causation',
  ['chi quảng cáo x (triệu) và số đơn y (trăm) của 5 tuần: (1;3), (2;5), (3;7), (4;9), (5;30).',
    [pick('x', 'Biến giải thích trong câu hỏi "chi quảng cáo dự đoán số đơn"', ['Số đơn', 'Chi quảng cáo'], 'Chi quảng cáo', ''), n4('b1', 'Hệ số góc OLS khi giữ cả 5 điểm', 5.8, 0.01), n4('b0', 'Hệ số góc khi bỏ điểm (5;30)', 2, 0.01),
      pick('cause', 'Dữ liệu quan sát này chứng minh quảng cáo gây tăng đơn?', YN, 'Không', '')],
    'Một điểm ngoại lai đổi hệ số góc từ 2 lên 5,8. Cần tìm hiểu tuần đó trước khi giữ hay bỏ; tương quan không chứng minh nhân quả.'],
  ['(1;4), (2;1), (3;0), (4;1), (5;4).',
    [n4('b', 'Hệ số góc OLS', 0), n4('a', 'Tung độ gốc', 2), pick('rel', 'Kết luận đúng', ['x và y không liên quan', 'Có quan hệ rõ nhưng không tuyến tính'], 'Có quan hệ rõ nhưng không tuyến tính', '')],
    'Sxy = 0 nên b = 0, a = ȳ = 2; nhưng y = (x − 3)²: hãy vẽ scatter trước khi fit.']);

tagged('ch08-diagnostics', 's83', 'extrapolation-causation',
  ['dữ liệu (1;2), (2;5), (3;4), (4;7). Tự fit OLS rồi phân tích phần dư.',
    [n4('b', 'b', 1.4), n4('sse', 'SSE', 3.2, 0.01), n4('sst', 'SST', 13, 0.01), n4('r2', 'R²', 1 - 3.2 / 13), n4('s2', 's²', 1.6, 0.01, 'wrong-df-n')],
    'a = 1, b = 1,4; phần dư −0,4; 1,2; −1,2; 0,4 ⇒ SSE = 3,2; SST = 13; R² ≈ 0,754; s² = SSE/2 = 1,6.'],
  ['dữ liệu (1;1), (2;4), (3;9), (4;16), (5;25) được fit bằng đường thẳng.',
    [n4('b', 'b', 6, 0.01), n4('a', 'a', -7, 0.01), n4('sse', 'SSE', 14, 0.01), n4('r2', 'R²', 1 - 14 / 374, 0.002),
      pick('read', 'Phần dư 2; −1; −2; −1; 2 cho thấy', ['Mô hình tốt vì R² cao', 'Dạng đường thẳng sai dù R² cao'], 'Dạng đường thẳng sai dù R² cao', '')],
    'R² ≈ 0,963 nhưng phần dư có hình chữ U: quan hệ cong.']);

tagged('ch08-transform', 's84', 'extrapolation-causation',
  ['ba quan sát (x; y) = (1; 3), (2; 12), (4; 48) nghi theo y = A·x^b.',
    [pick('t', 'Phép biến đổi làm tuyến tính', ['ln y theo x', 'ln y theo ln x', 'y theo ln x'], 'ln y theo ln x', ''), n4('b', 'b', 2, 0.01), n4('a', 'A', 3, 0.01), n4('pred', 'Dự đoán y tại x = 3', 27, 0.1)],
    'ln y = ln A + b ln x; x gấp đôi thì y gấp 4 nên b = 2, A = 3; y(3) = 27.'],
  ['fit được ln ŷ = 0,5 + 0,2t. Cho e^(0,2) ≈ 1,2214; e^(0,5) ≈ 1,6487; e^(1,5) ≈ 4,4817.',
    [n4('pred', 'ŷ tại t = 5 (thang gốc)', 4.4817, 0.01), n4('a', 'Hệ số A trong y = A·e^(bt)', 1.6487, 0.002), n4('g', 'Mức tăng tương đối mỗi đơn vị t', 0.2214, 0.002),
      pick('neg', 'Nếu có quan sát y = 0 thì', ['Vẫn lấy ln bình thường', 'Không lấy ln được, phải xem lại mô hình'], 'Không lấy ln được, phải xem lại mô hình', '')],
    'Trở lại thang gốc bằng mũ: ŷ = e^(1,5); A = e^(0,5); mỗi đơn vị t nhân 1,2214. ln 0 không xác định.']);

tagged('ch08-coefficient-inference', 's85', 'wrong-df-n',
  ['n = 12, b = 1,5, s = 2, Sxx = 100. Cho t₀,₉₇₅(10) = 2,228; t₀,₉₇₅(12) = 2,179.',
    [n4('se', 'SE(b)', 0.2), n4('t', 't cho H₀: β₁ = 0', 7.5, 0.01), n4('df', 'df', 10, 0), n4('lo', 'Cận dưới KTC 95%', 1.0544, 0.002), n4('hi', 'Cận trên KTC 95%', 1.9456, 0.002)],
    'SE = 2/√100 = 0,2; t = 7,5; df = n − 2 = 10; 1,5 ± 0,4456.'],
  ['nghiên cứu quan sát n = 6 cho b = 0,4, SE(b) = 0,25. Cho t₀,₉₇₅(4) = 2,776; t₀,₉₇₅(5) = 2,571.',
    [n4('t', 't', 1.6, 0.01), n4('lo', 'Cận dưới KTC 95%', -0.294, 0.002), n4('hi', 'Cận trên KTC 95%', 1.094, 0.002),
      pick('d', 'Kết luận ở α = 0,05', ['Đã chứng minh β₁ = 0', 'Chưa đủ bằng chứng β₁ ≠ 0'], 'Chưa đủ bằng chứng β₁ ≠ 0', 'accept-h0-fallacy'),
      pick('cause', 'Nếu β₁ có ý nghĩa, có kết luận được x GÂY RA y?', YN, 'Không', 'extrapolation-causation')],
    'df = 4: 0,4 ± 0,694 chứa 0. Không bác bỏ không có nghĩa β₁ = 0; dữ liệu quan sát không cho nhân quả.']);

tagged('ch08-intervals', 's86', 'mean-vs-prediction-interval',
  ['n = 10, x̄ = 5, Sxx = 40, s = 2, ŷ = 3 + 1,2x, x₀ = 7. Cho t₀,₉₇₅(8) = 2,306.',
    [n4('y', 'ŷ tại x₀', 11.4, 0.01), n4('sem', 'SE cho trung bình E(Y|x₀)', 2 * Math.sqrt(0.2), 0.002), n4('sep', 'SE cho một quan sát mới', 2 * Math.sqrt(1.2), 0.002), n4('half', 'Nửa độ rộng khoảng dự đoán 95%', 2.306 * 2 * Math.sqrt(1.2), 0.01)],
    '1/n + (x₀−x̄)²/Sxx = 0,2: SE trung bình = 2√0,2; SE dự đoán = 2√1,2; nửa PI ≈ 5,05.'],
  ['đường hồi quy ŷ = 3 + 1,2x được khớp từ n = 10 quan sát có x̄ = 5, Sxx = 40, s = 2, với x nằm trong [1; 9]; dùng t₀,₉₇₅(8) = 2,306. Khách cần khoảng cho MỘT lô mới tại x = 5; người khác muốn dự đoán tại x = 20.',
    [pick('which', 'Khoảng cần dùng cho một lô mới', ['Khoảng tin cậy trung bình (CI)', 'Khoảng dự đoán (PI)'], 'Khoảng dự đoán (PI)', ''), n4('ci', 'Nửa độ rộng CI tại x = 5', 2.306 * 2 * Math.sqrt(0.1), 0.01), n4('pi', 'Nửa độ rộng PI tại x = 5', 2.306 * 2 * Math.sqrt(1.1), 0.01),
      pick('far', 'Dự đoán tại x = 20', ['Dùng bình thường', 'Là ngoại suy, không đáng tin'], 'Là ngoại suy, không đáng tin', 'extrapolation-causation')],
    'Tại x̄: CI ≈ 1,46, PI ≈ 4,84. PI rộng hơn vì thêm dao động của cá thể; x = 20 ngoài miền dữ liệu.']);

/* ---------- Checkpoint & Ôn thi: thay trắc nghiệm lộ phép tính. variantId mới để không trộn minh chứng với câu cũ. ---------- */
const cp = (m, prompt, fields, explanation) => ({ kind: 'constructed', variantId: 'cv2', prompt: `Dữ liệu giả lập: ${prompt}`, fields: tag(m, fields), explanation });

export const CHECKPOINT_TASKS = {
  'cp1-q1': cp('counting-order', 'từ 10 sinh viên, (a) lập ban 4 người không phân vai; (b) phân 4 chức vụ khác nhau cho 4 người.',
    [n4('a', 'Số cách ở (a)', 210, 0), n4('b', 'Số cách ở (b)', 5040, 0), n4('r', 'Một ban ở (a) ứng với bao nhiêu cách phân chức vụ?', 24, 0)],
    '(a) C(10,4) = 210; (b) 10·9·8·7 = 5040; mỗi ban xếp được 4! = 24 cách.'),
  'cp1-q2': cp('conditional-denominator', '1000 tin nhắn: 100 tin rác thật; bộ lọc báo rác 120 tin, trong đó 84 tin rác thật. Chọn ngẫu nhiên một tin. Tính ba xác suất dưới đây.',
    [n4('both', 'P(rác thật và bị báo)', 0.084, 0.0005), n4('prec', 'P(rác thật | bị báo)', 0.7), n4('rec', 'P(bị báo | rác thật)', 0.84, 0.001, 'bayes-inversion')],
    '84/1000 = 0,084; 84/120 = 0,7; 84/100 = 0,84. Hai xác suất có điều kiện khác mẫu số.'),
  'cp1-q3': cp('mutually-exclusive-vs-independent', 'A và B là hai biến cố của cùng một phép thử, xung khắc, với P(A) = 0,3 và P(B) = 0,45. Tính ba xác suất dưới đây, rồi cho biết A và B có độc lập không.',
    [n4('u', 'P(A ∪ B)', 0.75), n4('i', 'P(A ∩ B)', 0), n4('c', 'P(A | B)', 0), pick('ind', 'A và B có độc lập không?', YN, 'Không')],
    'Xung khắc nên giao bằng 0, hợp 0,75, P(A|B) = 0 ≠ 0,3: không độc lập.'),
  'cp1-q5': cp('union-double-count', 'A và B là hai biến cố của cùng một phép thử, với P(A) = 0,55; P(B) = 0,25; P(A ∩ B) = 0,1. Tính ba xác suất dưới đây.',
    [n4('u', 'P(ít nhất một)', 0.7), n4('none', 'P(không biến cố nào)', 0.3), n4('one', 'P(đúng một)', 0.6)],
    'Hợp 0,7; không cái nào 0,3; đúng một 0,7 − 0,1 = 0,6.'),
  'cp2-q1': cp('bayes-inversion', 'bộ phát hiện mã độc có TPR = 95%, FPR = 8%; tỷ lệ file độc trong luồng là 2%. Lấy ngẫu nhiên một file. Tính ba xác suất dưới đây.',
    [n4('alarm', 'P(báo độc)', 0.0974, 0.0005), n4('prec', 'P(độc | báo độc)', 0.019 / 0.0974, 0.002), n4('miss', 'P(độc | KHÔNG báo)', 0.001 / 0.9026, 0.0002)],
    'P(báo) = 0,019 + 0,0784 = 0,0974; precision ≈ 0,195; P(độc | không báo) = 0,001/0,9026 ≈ 0,0011.'),
  'cp2-q4': cp('', 'mật độ đồng thời f(x, y) = 8xy trên miền 0 < y < x < 1. Tính hai mật độ biên và tích của chúng, rồi xét X, Y có độc lập không.',
    [n4('fx', 'f_X(0,5)', 0.5), n4('fy', 'f_Y(0,5)', 1.5), n4('prod', 'Tích f_X(0,5) · f_Y(0,25)', 0.46875), pick('ind', 'X và Y có độc lập không?', YN, 'Không')],
    'f_X(x) = 4x³; f_Y(y) = 4y(1 − y²). f(0,5; 0,25) = 1 khác tích 0,469, và miền của y phụ thuộc x.'),
  'cp3-q1': cp('', 'biến X có E(X) = 5, Var(X) = 4; đặt Y = 3 − 2X. Tính bốn đại lượng dưới đây.',
    [n4('ey', 'E(Y)', -7), n4('vy', 'Var(Y)', 16), n4('sd', 'Độ lệch chuẩn của Y', 4), n4('ex2', 'E(X²)', 29)],
    'E(Y) = 3 − 2·5; Var(Y) = (−2)²·4 = 16; σ = 4; E(X²) = 4 + 25 = 29.'),
  'cp4-q1': cp('', 'lô 15 chip có 5 chip lỗi, rút 4 chip không hoàn lại; X là số chip lỗi rút được.',
    [pick('model', 'Mô hình của X', ['Nhị thức', 'Siêu bội', 'Poisson'], 'Siêu bội'), n4('p2', 'P(X = 2)', 450 / 1365), n4('e', 'E(X)', 4 / 3, 0.005), n4('ge1', 'P(X ≥ 1)', 1 - 210 / 1365)],
    'Không hoàn lại nên là Siêu bội: C(5,2)C(10,2)/C(15,4) ≈ 0,3297; E = 4·5/15; P(X≥1) = 1 − C(10,4)/C(15,4) ≈ 0,8462.'),
  'cp4-q2': cp('', 'khối lượng gói X ~ N(500; 4²) g, chuẩn đạt [494; 506] g. Sau đó máy lỏng làm σ = 6 g (μ giữ nguyên). Cho Φ(1) = 0,8413; Φ(1,5) = 0,9332.',
    [n4('z', 'z của cận trên khi σ = 4', 1.5), n4('p1', 'Tỷ lệ đạt khi σ = 4', 0.8664), n4('p2', 'Tỷ lệ đạt khi σ = 6', 0.6826), n4('drop', 'Tỷ lệ đạt giảm bao nhiêu (dạng thập phân)?', 0.1838, 0.002)],
    'P = 2Φ(z) − 1: z = 1,5 cho 0,8664; z = 1 cho 0,6826; giảm 0,1838.'),
  'cp5-q1': cp('sampling-vs-data-spread', 'tổng thể có σ = 20. So sánh trung bình mẫu khi n = 25 và n = 100.',
    [n4('a', 'SE khi n = 25', 4), n4('b', 'SE khi n = 100', 2), pick('sig', 'Khi tăng n, độ lệch chuẩn tổng thể σ', ['Giảm một nửa', 'Không đổi', 'Tăng'], 'Không đổi')],
    'SE = σ/√n: 4 rồi 2. σ là đặc điểm tổng thể nên không đổi.'),
  'cp5-q2': cp('wrong-df-n', 'mẫu n = 15 từ tổng thể chuẩn có σ² = 9 cho s² = 12.',
    [n4('chi', 'Giá trị (n−1)s²/σ²', 56 / 3, 0.01), n4('df', 'Bậc tự do', 14, 0), n4('e', 'Kỳ vọng của phân phối χ² tương ứng', 14, 0)],
    '14·12/9 ≈ 18,667; df = 14; E(χ²) = df.'),
  'cp6-q1': cp('use-z-unknown-sigma', 'đo n = 16 yêu cầu (gần chuẩn, chưa biết σ): x̄ = 120 ms, s = 8 ms. Cho t₀,₉₇₅(15) = 2,131; t₀,₉₇₅(16) = 2,120; z₀,₉₇₅ = 1,96.',
    [pick('dist', 'Phân phối cần dùng', ['Z', 'Student t, df = 15', 'Student t, df = 16'], 'Student t, df = 15'), n4('se', 'Sai số chuẩn', 2), n4('lo', 'Cận dưới KTC 95%', 115.738, 0.01), n4('hi', 'Cận trên KTC 95%', 124.262, 0.01)],
    'SE = 8/4 = 2; 120 ± 2,131·2.'),
  'cp6-q2': cp('', 'cần ước lượng trung bình với σ = 15, sai số biên tối đa 3. Cho z(95%) = 1,96; z(99%) = 2,576.',
    [n4('n95', 'Cỡ mẫu tối thiểu ở 95%', 97, 0), n4('n99', 'Cỡ mẫu tối thiểu ở 99%', 166, 0)],
    'n ≥ (z·σ/e)²: 96,04 → 97; 165,9 → 166. Luôn làm tròn lên.'),
  'cp7-q2': cp('paired-vs-independent', 'thời gian chạy trên cùng 6 bài test, hiệu D = trước − sau (ms): 4, 6, 2, 7, 1, 4. Kiểm định H₀: μ_D = 0, với μ_D là hiệu trung bình thật.',
    [n4('mean', 'D̄', 4), n4('s', 'Độ lệch chuẩn mẫu của D', Math.sqrt(5.2), 0.005), n4('t', 't cho H₀: μ_D = 0', 4 / Math.sqrt(5.2 / 6), 0.01), n4('df', 'df', 5, 0)],
    'D̄ = 4; s² = 26/5 = 5,2; t = 4/√(5,2/6) ≈ 4,297; df = n − 1 = 5 vì dữ liệu ghép cặp.'),
  'cp8-q1': cp('wrong-df-n', 'bốn điểm (x; y): (1; 3), (2; 4), (4; 8), (5; 9). Khớp đường ŷ = a + bx bằng bình phương tối thiểu rồi tính các đại lượng dưới đây.',
    [n4('b', 'b', 1.6), n4('a', 'a', 1.2), n4('sse', 'SSE', 0.4), n4('r2', 'R²', 1 - 0.4 / 26, 0.001), n4('df', 'df của phần dư', 2, 0)],
    'Sxx = 10, Sxy = 16 ⇒ b = 1,6; a = 1,2; SSE = 0,4; SST = 26; R² ≈ 0,9846; df = n − 2.')
};
