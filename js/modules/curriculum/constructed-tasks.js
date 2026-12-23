/**
 * Nhiệm vụ S2/S3 tự dựng (V8.1 mục 3.13): người học tự nhập nhóm, tử/mẫu, kết quả và lý do.
 * Thay cho transferQuestion/freshVariant của bài tương ứng. S2 = chuyển giao gần, S3 = chuyển giao xa.
 * Dữ liệu là dữ liệu giả lập (synthetic).
 */
const task = (id, variantId, level, prompt, fields, explanation, extra = {}) => ({
  id, variantId, level, kind: 'constructed', isTransfer: true, prompt, fields, explanation, ...extra
});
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
      'Dữ liệu giả lập, lần này cho tỷ lệ chứ không cho số đếm: trong một kho, 10% linh kiện bị máy quét báo đỏ, 5% linh kiện hỏng thật, 4% vừa bị báo đỏ vừa hỏng. Tự dựng bảng 2×2 rồi trả lời.',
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
