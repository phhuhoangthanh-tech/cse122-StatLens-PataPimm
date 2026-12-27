/**
 * StatLens Deep Curriculum V4.0 — Chương 5 đến Chương 8 (js/modules/curriculum/ch05-ch08.js)
 * Giáo trình web tự đủ kiến thức (PDF-free), gồm:
 * - CH05: 5 micro-lessons + 1 checkpoint (6 đơn vị)
 * - CH06: 5 micro-lessons + 1 checkpoint (6 đơn vị)
 * - CH07: 5 micro-lessons + 1 checkpoint (6 đơn vị)
 * - CH08: 6 micro-lessons + 1 capstone (7 đơn vị)
 * Kèm ngân hàng Ôn thi & đề tích hợp toàn khóa.
 */

export const CH05_TO_CH08 = {
  5: {
    chapterId: 5,
    code: 'CH05',
    title: 'Mẫu và thống kê mẫu',
    coreQuestion: 'Khi chỉ đo một mẫu hữu hạn (như 16 gói cà phê), trung bình mẫu x̄ dao động thế nào và tăng n chữa được gì, không chữa được gì?',
    legacyLessonId: 'ch05-coffee-sampling-clt',
    aiConnection: {
      problem: 'Đánh giá sai số chuẩn (SE) của metric trên tập test, phát hiện thiên lệch chọn mẫu (selection bias) và data leakage.',
      mathObject: 'Thống kê mẫu (x̄, s², p̂), Định lý Giới hạn Trung tâm (CLT), thiết kế ghép cặp và phân phối χ² của S².',
      limit: 'Cỡ mẫu n lớn làm giảm SE = σ/√n nhưng KHÔNG bao giờ sửa được thiên lệch chọn mẫu hay rò rỉ dữ liệu.'
    },
    reference: { materialId: 'mat-5-1', file: 'assets/materials/chuong-5.pdf', physicalPages: 4, printedRange: '24–27' },
    lessons: [
      {
        id: 'ch05-sampling', code: '5.1', chapterId: 5, durationMin: 8,
        title: 'Tổng thể, mẫu ngẫu nhiên và thiên lệch chọn mẫu (Selection Bias)',
        objectiveId: 'ch5.sampling-bias',
        objectiveText: 'Phân biệt tổng thể–mẫu, mẫu ngẫu nhiên–mẫu thuận tiện và giải thích vì sao n lớn không tự chữa được selection bias.',
        prerequisiteIds: ['ch4.select-model'], dataStatus: 'demo',
        dataNote: 'Tình huống dây chuyền đóng gói cà phê nhiều ca sản xuất.',
        refPages: { start: 1, end: 1 },
        locate: {
          scenario: 'Nhà máy có 3 ca sản xuất (sáng, chiều, đêm). Thay vì lấy ngẫu nhiên đều cả 3 ca, kỹ sư chỉ đứng đầu ca sáng lấy liên tiếp 200 gói cho tiện.',
          decisionQuestion: 'Lấy hẳn n = 200 gói (rất lớn) ở riêng đầu ca sáng có đảm bảo mẫu đại diện cho cả ngày không?',
          predictionPrompt: 'Dự đoán: Tăng n từ 16 lên 200 nhưng vẫn chỉ lấy ở đầu ca sáng sẽ:',
          predictionOptions: [
            { id: 'p51-a', label: 'Làm giảm dao động ngẫu nhiên nhưng KHÔNG loại được thiên lệch chọn mẫu (selection bias) của ca sáng', isCorrect: true },
            { id: 'p51-b', label: 'Chắc chắn đại diện cả ngày vì n = 200 > 30', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
            { id: 'p51-c', label: 'Làm s² tiến về 0', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'Cỡ mẫu lớn chỉ thu hẹp sai số ngẫu nhiên (SE = σ/√n), KHÔNG chữa được lỗi thiết kế chọn mẫu lệch khung (sampling frame bias)!'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-stats-calculator.html?ds=ds-quality&lesson=ch05-sampling',
          toolLabel: 'Xem 16 quan sát mẫu ds-quality trong Máy tính',
          intro: 'Quan sát bộ dữ liệu ds-quality (16 gói cà phê minh họa) và kiểm tra khung mẫu: tổng thể là toàn bộ gói sản xuất, mẫu là 16 gói được cân.',
          check: {
            id: 'e51-check',
            prompt: 'Trong đánh giá mô hình AI, việc tập kiểm thử (test set) chỉ gồm ảnh chụp ban ngày nhưng triển khai cả ban đêm là ví dụ của:',
            options: [
              { id: 'e51-1', label: 'Thiên lệch chọn mẫu / lệch khung mẫu (selection / domain bias)', isCorrect: true },
              { id: 'e51-2', label: 'Sai số chuẩn SE nhỏ', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'SE nhỏ chỉ nói về dao động ngẫu nhiên nhỏ trên tập ban ngày, không sửa được việc thiếu hoàn toàn dữ liệu ban đêm.' },
              { id: 'e51-3', label: 'Định lý Giới hạn Trung tâm', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'CLT mô tả hình dạng phân phối của trung bình mẫu i.i.d., không liên quan tới lệch miền dữ liệu triển khai.' }
            ],
            explanation: 'Mẫu test không bao phủ phân bố thực tế ban đêm nên dù test set có 10.000 ảnh ban ngày vẫn bị lệch.'
          }
        },
        navigate: {
          intuition: 'Một cái cân bị lệch 2 g thì dù bạn cân 1.000 lần rồi lấy trung bình vẫn lệch 2 g — sai số hệ thống khác hoàn toàn sai số ngẫu nhiên.',
          definition: 'Tổng thể (Population) là tập toàn bộ đối tượng quan tâm có tham số cố định (μ, σ, p). Mẫu (Sample) là tập con cỡ n trích ra để tính thống kê mẫu (x̄, s, p̂). Trong lấy mẫu phân tầng (Stratified Sampling), phân bổ tỷ lệ (n_h ∝ N_h) tự cân bằng trọng số, còn phân bổ đều (cỡ mẫu mỗi tầng bằng nhau) BẮT BUỘC phải dùng ước lượng có trọng số tầng p̂_st = Σ W_h·p̂_h (với W_h = N_h/N).',
          symbols: ['μ, σ, p: tham số tổng thể (thường chưa biết)', 'x̄, s, p̂: thống kê mẫu (tính từ dữ liệu)', 'W_h = N_h/N: trọng số tầng trong lấy mẫu phân tầng'],
          assumptions: ['Suy luận thống kê chuẩn đòi hỏi lấy mẫu ngẫu nhiên độc lập (i.i.d.) hoặc thiết kế phân tầng có trọng số W_h phù hợp.'],
          derivationSteps: [
            'Xác định rõ: Tổng thể mục tiêu → Khung mẫu → Phương pháp chọn (ngẫu nhiên đơn / phân tầng tỷ lệ hay phân tầng đều) → Đơn vị đo.',
            'Khi dùng phân tầng đều trên các tầng có tỷ trọng khác nhau (ví dụ 60% / 30% / 10%), lấy trung bình cộng thô sẽ gây lệch; phải nhân trọng số W_h = N_h/N.'
          ],
          counterexample: 'Khảo sát ý kiến sinh viên toàn trường nhưng chỉ gửi link vào nhóm CLB AI → mẫu thuận tiện, không đại diện toàn trường.',
          keyFormulas: ['\\text{Tham số tổng thể: } (\\mu, \\sigma, p) \\quad\\longleftarrow\\quad \\text{Thống kê mẫu: } (\\bar{x}, s, \\hat{p})'],
          workedExample: {
            title: 'Bài mẫu (I do): Thiết kế chọn mẫu cho 3 ca sản xuất',
            steps: [
              'Tổng thể: toàn bộ gói cà phê trong ngày gồm 3 ca.',
              'Thiết kế tốt: lấy mẫu phân tầng (stratified sampling) theo tỷ lệ sản lượng mỗi ca, chọn ngẫu nhiên theo thời điểm trong từng ca.'
            ]
          },
          guidedCheck: {
            id: 'n51-guided',
            prompt: 'Bài cùng làm (We do): Trong bộ ds-quality gồm 16 gói, giá trị x̄ = 248,625 g là:',
            neutralHints: ['x̄ tính từ 16 gói mẫu hay từ cả triệu gói của dây chuyền?'],
            options: [
              { id: 'n51-1', label: 'Thống kê mẫu (ước lượng cho tham số chưa biết μ)', isCorrect: true },
              { id: 'n51-2', label: 'Tham số tổng thể μ', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'μ là trung bình thật chưa biết của toàn bộ dây chuyền, còn 248,625 g chỉ tính từ 16 gói mẫu.' },
              { id: 'n51-3', label: 'Độ lệch chuẩn tổng thể σ', isCorrect: false, misconceptionId: 'sample-vs-model', why: '248,625 g là giá trị trung bình của mẫu, không phải thước đo độ phân tán σ.' }
            ],
            explanation: 'x̄ là thống kê tính từ mẫu hữu hạn n = 16.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's51-case', variantId: 'v1',
            prompt: 'Nếu muốn kiểm tra chất lượng cả ngày sản xuất với ngân sách 30 gói, cách lấy mẫu nào đáng tin nhất?',
            neutralHints: ['Tránh lấy dồn vào một thời điểm duy nhất.'],
            options: [
              { id: 's51-1', label: 'Chia đều 3 ca (10 gói/ca), mỗi ca chọn ngẫu nhiên theo thời điểm', isCorrect: true },
              { id: 's51-2', label: 'Lấy 30 gói liên tiếp ngay khi vừa khởi động máy', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's51-3', label: 'Chỉ chọn 30 gói nhìn bề ngoài có vẻ nhẹ', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Lấy mẫu phân tầng ngẫu nhiên theo ca tránh thiên lệch khởi động máy và bao phủ cả ngày.'
          },
          transferQuestion: {
            id: 's51-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Một nhóm chia tập dữ liệu khách hàng nhưng vô tình để cùng một người dùng xuất hiện ở cả tập Train và Test. Vấn đề chính là:',
            options: [
              { id: 's51t-1', label: 'Rò rỉ dữ liệu (data leakage) làm đánh giá bị lạc quan giả tạo; tăng thêm mẫu lặp không sửa được', isCorrect: true },
              { id: 's51t-2', label: 'Không ảnh hưởng miễn là cỡ mẫu lớn hơn 1.000', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's51t-3', label: 'Chỉ làm tăng phương sai s²', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Data leakage phá vỡ tính độc lập giữa Train và Test.'
          },
          freshVariant: {
            id: 's51-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Phỏng vấn 500 khách hàng tự nguyện để lại đánh giá 1 sao hoặc 5 sao để ước lượng độ hài lòng chung sẽ gặp:',
            options: [
              { id: 's51t2-1', label: 'Thiên lệch tự chọn (self-selection bias), vì người cực đoan hay đánh giá hơn nhóm trung lập', isCorrect: true },
              { id: 's51t2-2', label: 'Không có bias vì n = 500 rất lớn', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's51t2-3', label: 'Sai số chuẩn bằng 0', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Self-selection bias là thiên lệch hệ thống không biến mất khi tăng n.'
          }
        }
      },
      {
        id: 'ch05-descriptive', code: '5.2', chapterId: 5, durationMin: 10,
        title: 'Thống kê mô tả mẫu (x̄, trung vị, s², p̂) và vì sao chia n − 1',
        objectiveId: 'ch5.descriptive',
        objectiveText: 'Tính x̄, trung vị, s², p̂ trên mẫu thực tế (ds-quality 16 gói) và giải thích vì sao phương sai mẫu chia cho n − 1.',
        prerequisiteIds: ['ch5.sampling-bias', 'ch3.variance'], dataStatus: 'demo',
        dataNote: 'Bộ 16 gói ds-quality: x̄ = 248,625 g, s ≈ 0,8315 g, p̂(<250g) = 15/16 = 93,75%.',
        refPages: { start: 1, end: 2 },
        locate: {
          scenario: 'Cân mẫu 16 gói cà phê (ds-quality): x̄ = 248,625 g, s ≈ 0,831 g, có 15/16 gói (93,75%) nhẹ hơn 250 g.',
          decisionQuestion: 'Vì sao công thức phương sai mẫu s² = Σ(xᵢ − x̄)² / (n − 1) lại chia cho (n − 1) thay vì n?',
          predictionPrompt: 'Dự đoán: Với mẫu nhỏ [2, 4, 6] (x̄ = 4), phương sai MẪU s² (chia n−1) và phương sai TỔNG THỂ (chia n) lần lượt là:',
          predictionOptions: [
            { id: 'p52-a', label: 's² = 8/2 = 4 và σ² = 8/3 ≈ 2,667', isCorrect: true },
            { id: 'p52-b', label: 'Cả hai đều bằng 8/3 ≈ 2,667', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p52-c', label: 's² = 2 và σ² = 4', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'Σ(xᵢ − 4)² = (−2)² + 0² + 2² = 8. Chia (n−1) = 2 cho s² = 4 (ước lượng không chệch của σ²); chia n = 3 cho 8/3.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-stats-calculator.html?ds=ds-quality&lesson=ch05-descriptive',
          toolLabel: 'Mở bảng tính s từng dòng của 16 gói (ds-quality)',
          intro: 'Mở Máy tính thống kê với ds-quality, xem dot plot, bảng tính (xᵢ − x̄)² và đối chiếu tỷ lệ quan sát 15/16 = 93,75% với mô hình chuẩn (~95,1%).',
          check: {
            id: 'e52-check',
            prompt: 'Nếu một mẫu thu nhập có 1 giá trị ngoại lai (outlier) cực lớn, đại lượng nào phản ánh tâm dữ liệu ổn định hơn?',
            options: [
              { id: 'e52-1', label: 'Trung vị (Median), vì ít bị kéo lệch bởi giá trị ngoại lai hơn trung bình x̄', isCorrect: true },
              { id: 'e52-2', label: 'Trung bình mẫu x̄ luôn tốt hơn', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'x̄ cộng trực tiếp giá trị ngoại lai vào tổng nên bị kéo lệch rất mạnh về phía ngoại lai.' },
              { id: 'e52-3', label: 'Khoảng biến thiên (Max − Min)', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Max − Min là thước đo độ phân tán (và cực kỳ nhạy với ngoại lai), không phải đại lượng đo tâm dữ liệu.' }
            ],
            explanation: 'Trung vị chỉ phụ thuộc thứ tự giữa, không bị kéo mạnh bởi một outlier.'
          }
        },
        navigate: {
          intuition: 'Vì x̄ nằm ở chính giữa mẫu nên tổng bình phương độ lệch quanh x̄ luôn nhỏ hơn quanh μ thật; chia cho (n − 1) bù lại phần hụt đó (và do ràng buộc Σ(xᵢ − x̄) = 0 chỉ còn n − 1 bậc tự do).',
          definition: 'x̄ = (1/n)Σxᵢ; s² = Σ(xᵢ−x̄)²/(n−1) (với n ≥ 2); p̂ = x/n. Trung vị là giá trị đứng giữa dãy đã sắp xếp (n chẵn: trung bình hai giá trị giữa); mode là giá trị xuất hiện nhiều nhất. Ví dụ [10, 12, 12, 14, 100]: trung vị 12, mode 12, còn x̄ = 29,6 bị ngoại lai kéo lên. Dưới mẫu i.i.d., E(s²) = σ² (không chệch).',
          symbols: ['x̄: trung bình mẫu', 's²: phương sai mẫu (df = n−1)', 'p̂ = x/n: tỷ lệ mẫu'],
          assumptions: ['Cần n ≥ 2 để tính s²; nếu mọi xᵢ giống hệt nhau thì s = 0.'],
          derivationSteps: [
            'Tổng các độ lệch Σ(xᵢ − x̄) = 0 ⇒ biết n − 1 độ lệch sẽ xác định duy nhất độ lệch cuối.',
            'Khai triển cho thấy E[Σ(xᵢ − x̄)²] = (n − 1)σ² ⇒ chia cho (n − 1) được ước lượng không chệch của σ².'
          ],
          counterexample: 'Với mẫu 16 gói ds-quality, 15/16 = 93,75% là tỷ lệ quan sát thực tế, KHÔNG đồng nhất với 95,1% từ đường cong chuẩn khớp mẫu.',
          keyFormulas: ['\\bar{x} = \\frac{1}{n}\\sum_{i=1}^n x_i,\\qquad s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (x_i - \\bar{x})^2'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính s² cho [2, 4, 6]',
            steps: [
              'n = 3; x̄ = (2+4+6)/3 = 4.',
              'Σ(xᵢ−x̄)² = (2−4)² + (4−4)² + (6−4)² = 4 + 0 + 4 = 8.',
              's² = 8 / (3 − 1) = 4 ⇒ s = 2.'
            ]
          },
          guidedCheck: {
            id: 'n52-guided',
            prompt: 'Bài cùng làm (We do): Cho mẫu n = 5 có Σ(xᵢ − x̄)² = 20. Phương sai mẫu s² bằng:',
            neutralHints: ['Chia 20 cho n − 1 = 4.'],
            options: [
              { id: 'n52-1', label: '20 / 4 = 5', isCorrect: true },
              { id: 'n52-2', label: '20 / 5 = 4', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Bạn đã chia cho n = 5; phương sai mẫu không chệch phải chia cho n − 1 = 4.' },
              { id: 'n52-3', label: '√5 ≈ 2,236', isCorrect: false, misconceptionId: 'wrong-df-n', why: '√5 là độ lệch chuẩn mẫu s, trong khi đề hỏi phương sai mẫu s².' }
            ],
            explanation: 's² = 20 / (5 − 1) = 5.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's52-case', variantId: 'v1',
            prompt: 'Trong 16 gói ds-quality, tỷ lệ quan sát nhẹ hơn 250 g là 15/16 = 93,75% còn mô hình chuẩn N(248,625; 0,831²) cho ~95,1%. Phát biểu nào đúng?',
            neutralHints: ['Phân biệt kết quả đếm mẫu thực tế với ước lượng từ mô hình khớp mẫu.'],
            options: [
              { id: 's52-1', label: '93,75% là tỷ lệ mẫu p̂ quan sát được; 95,1% chỉ là xác suất xấp xỉ theo mô hình chuẩn khớp mẫu', isCorrect: true },
              { id: 's52-2', label: '95,1% là tỷ lệ chắc chắn của mọi lô tương lai', isCorrect: false, misconceptionId: 'sample-vs-model' },
              { id: 's52-3', label: 'Hai số khác nhau chứng tỏ tính s sai', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: 'Luôn tách bạch thống kê quan sát từ mẫu và mô hình phân phối xấp xỉ.'
          },
          transferQuestion: {
            id: 's52-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Đo thời gian chạy (ms) của 4 lần thử: [10, 12, 14, 16]. Tính trung bình x̄ và phương sai mẫu s²:',
            options: [
              { id: 's52t-1', label: 'x̄ = 13 và s² = 20/3 ≈ 6,667', isCorrect: true },
              { id: 's52t-2', label: 'x̄ = 13 và s² = 20/4 = 5,000', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's52t-3', label: 'x̄ = 13 và s² = 4,000', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Độ lệch: −3, −1, +1, +3 ⇒ tổng bình phương = 9+1+1+9 = 20 ⇒ s² = 20/(4−1) = 20/3 ≈ 6,667.'
          },
          freshVariant: {
            id: 's52-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Mẫu 5 số [10, 11, 12, 13, 100]. Trung bình x̄ và trung vị lần lượt là:',
            options: [
              { id: 's52t2-1', label: 'x̄ = 29,2 và trung vị = 12', isCorrect: true },
              { id: 's52t2-2', label: 'x̄ = 12 và trung vị = 29,2', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's52t2-3', label: 'Đều bằng 12', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Outlier 100 kéo x̄ lên 29,2 trong khi trung vị vẫn là 12.'
          }
        }
      },
      {
        id: 'ch05-clt', code: '5.3', chapterId: 5, durationMin: 12,
        title: 'Phân phối lấy mẫu của X̄, Sai số chuẩn SE và Định lý CLT',
        objectiveId: 'ch5.clt',
        objectiveText: 'Phân biệt độ phân tán tổng thể σ với sai số chuẩn SE = σ/√n và giải thích Định lý Giới hạn Trung tâm qua mô phỏng.',
        prerequisiteIds: ['ch5.descriptive'], dataStatus: 'synthetic',
        dataNote: 'Hành trình vàng 2/4 + CLT Lab trên tổng thể lệch phải Exponential(λ = 0,5) có μ = 2, σ = 2.',
        refPages: { start: 2, end: 3 },
        locate: {
          scenario: 'Tổng thể gốc bị lệch phải mạnh (Exponential, μ = 2, σ = 2). Ta rút lặp lại 400 mẫu cỡ n = 1, 5, 30, 100 và vẽ histogram của TRUNG BÌNH MẪU X̄.',
          decisionQuestion: 'Khi tăng cỡ mẫu n, cái gì co hẹp lại: phân phối của từng cá thể X trong tổng thể hay phân phối của trung bình mẫu X̄?',
          predictionPrompt: 'Dự đoán: Khi tăng n từ 5 lên 100, điều nào xảy ra với phân phối của X̄?',
          predictionOptions: [
            { id: 'p53-a', label: 'Histogram của X̄ thu hẹp quanh μ = 2 theo SE = σ/√n và cân đối dần hình chuông', isCorrect: true },
            { id: 'p53-b', label: 'Bản thân tổng thể gốc biến thành phân phối chuẩn', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
            { id: 'p53-c', label: 'SE giảm theo tỷ lệ σ/n', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'Tổng thể gốc không hề đổi! Chính phân phối của trung bình mẫu X̄ mới co hẹp theo 1/√n và tiến dần về phân phối chuẩn.'
        },
        explore: {
          widget: 'clt-lab',
          preset: { n: 5, trials: 400, seed: 2026 },
          intro: 'Bấm lần lượt n = 1 → 5 → 30 → 100 trên cùng trục ngang [0; 8] và đối chiếu SE lý thuyết σ/√n với SE thực nghiệm.',
          check: {
            id: 'e53-check',
            prompt: 'Muốn giảm sai số chuẩn SE = σ/√n đi 2 lần, cần tăng cỡ mẫu n lên bao nhiêu lần?',
            options: [
              { id: 'e53-1', label: 'Tăng gấp 4 lần (vì √4 = 2)', isCorrect: true },
              { id: 'e53-2', label: 'Tăng gấp 2 lần', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Tăng n gấp 2 lần chỉ làm SE giảm √2 ≈ 1,414 lần vì mẫu số chứa căn bậc hai √n.' },
              { id: 'e53-3', label: 'Tăng thêm 30 quan sát', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Tỷ lệ giảm SE phụ thuộc tỷ số nhân của n (cần nhân 4), không phải cộng thêm một hằng số 30.' }
            ],
            explanation: 'SE tỷ lệ nghịch với √n ⇒ giảm SE đi k lần đòi hỏi tăng n lên k² lần.'
          }
        },
        navigate: {
          intuition: 'Khi lấy trung bình của nhiều quan sát độc lập, các giá trị quá cao và quá thấp triệt tiêu bớt nhau nên X̄ ổn định hơn từng X đơn lẻ.',
          definition: 'Với mẫu i.i.d. (μ, σ² hữu hạn): E(X̄) = μ, Var(X̄) = σ²/n, SE(X̄) = σ/√n. Theo CLT, (X̄ − μ)/(σ/√n) hội tụ về N(0,1) khi n đủ lớn.',
          symbols: ['X̄: biến ngẫu nhiên trung bình mẫu', 'SE = σ/√n: sai số chuẩn của X̄'],
          assumptions: ['Các quan sát phải độc lập và có phương sai hữu hạn.', 'Mốc n = 30 chỉ là quy tắc kinh nghiệm, không phải định lý phổ quát cho mọi phân phối lệch cực mạnh.'],
          derivationSteps: [
            'Var(X̄) = Var((1/n)ΣXᵢ) = (1/n²)·(nσ²) = σ²/n ⇒ SE = σ/√n.'
          ],
          counterexample: 'Nhầm “mẫu n = 100 sẽ có hình chuông chuẩn”: sai! Chính phân phối của X̄ (khi lặp lấy mẫu) mới hình chuông, còn 100 điểm dữ liệu vẫn lệch phải như tổng thể.',
          keyFormulas: ['E(\\bar{X}) = \\mu,\\qquad \\text{SE}(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}},\\qquad \\frac{\\bar{X}-\\mu}{\\sigma/\\sqrt{n}} \\xrightarrow{d} N(0,1)'],
          workedExample: {
            title: 'Bài mẫu (I do): μ = 50, σ = 12, n = 36',
            steps: [
              'SE = 12 / √36 = 12 / 6 = 2.',
              'Theo CLT: X̄ ≈ N(50; 2²) ⇒ P(48 ≤ X̄ ≤ 52) = P(−1 ≤ Z ≤ 1) ≈ 68,27%.'
            ]
          },
          guidedCheck: {
            id: 'n53-guided',
            prompt: 'Bài cùng làm (We do): Tổng thể có μ = 250, σ = 2,2. Nếu lấy mẫu n = 16 độc lập, SE(X̄) bằng:',
            neutralHints: ['Chia 2,2 cho √16 = 4.'],
            options: [
              { id: 'n53-1', label: '2,2 / 4 = 0,55 g', isCorrect: true },
              { id: 'n53-2', label: '2,2 / 16 = 0,1375 g', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Bạn đã chia cho n = 16 thay vì √n = √16 = 4; phương sai mới chia n, còn SE chia √n.' },
              { id: 'n53-3', label: '2,2 g', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: '2,2 g là độ lệch chuẩn σ của từng gói đơn lẻ, chưa chia cho √16 để ra sai số chuẩn của trung bình mẫu.' }
            ],
            explanation: 'SE = 2,2 / √16 = 0,55 g.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's53-case', variantId: 'v1',
            prompt: 'Trong CLT Lab, với tổng thể Exponential (σ = 2) và n = 100, giá trị SE lý thuyết của X̄ bằng:',
            neutralHints: ['Tính 2 / √100.'],
            options: [
              { id: 's53-1', label: '2 / 10 = 0,20', isCorrect: true },
              { id: 's53-2', label: '2 / 100 = 0,02', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's53-3', label: '2,00', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'SE = 2 / √100 = 0,20.'
          },
          transferQuestion: {
            id: 's53-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Thời gian chạy trung bình một tác vụ có μ = 100 ms, σ = 20 ms. Đo trung bình trên n = 25 lần chạy độc lập, xác suất trung bình mẫu X̄ vượt 108 ms xấp xỉ:',
            options: [
              { id: 's53t-1', label: 'SE = 4 ⇒ Z = (108−100)/4 = 2 ⇒ P ≈ 2,28%', isCorrect: true },
              { id: 's53t-2', label: 'Z = (108−100)/20 = 0,4 ⇒ P ≈ 34,46%', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's53t-3', label: 'SE = 0,8 ⇒ Z = 10 ⇒ P ≈ 0', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'SE = 20/√25 = 4 ms ⇒ Z = +2 ⇒ 1 − Φ(2) ≈ 2,28%.'
          },
          freshVariant: {
            id: 's53-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một nhóm đo 400 mẫu thay vì 100 mẫu từ cùng tổng thể. Sai số chuẩn SE(X̄) sẽ:',
            options: [
              { id: 's53t2-1', label: 'Giảm đi một nửa (chia 2)', isCorrect: true },
              { id: 's53t2-2', label: 'Giảm đi 4 lần', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's53t2-3', label: 'Không đổi vì tổng thể giữ nguyên', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: '√400 / √100 = 20/10 = 2 ⇒ SE giảm 2 lần.'
          }
        }
      },
      {
        id: 'ch05-difference', code: '5.4', chapterId: 5, durationMin: 9,
        title: 'Phân phối hiệu hai trung bình (độc lập vs ghép cặp)',
        objectiveId: 'ch5.two-sample-diff',
        objectiveText: 'Phân biệt hai mẫu độc lập với mẫu ghép cặp và tính SE(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂).',
        prerequisiteIds: ['ch5.clt', 'ch3.linear-transform'], dataStatus: 'synthetic',
        dataNote: 'So sánh thời gian phản hồi hai mô hình AI trên 2 tập độc lập vs trên cùng 1 bộ test ghép cặp.',
        refPages: { start: 3, end: 3 },
        locate: {
          scenario: 'Đánh giá tốc độ mô hình A và mô hình B. Nhóm 1 chạy A và B trên CÙNG 30 câu hỏi giống nhau (ghép cặp); nhóm 2 chạy trên 2 tập câu hỏi tách biệt độc lập.',
          decisionQuestion: 'Hai thiết kế này có dùng chung công thức SE = √(σ₁²/n₁ + σ₂²/n₂) không?',
          predictionPrompt: 'Dự đoán: Với 2 mẫu ĐỘC LẬP có σ₁ = 6 (n₁ = 36) và σ₂ = 8 (n₂ = 64), giá trị SE(X̄₁ − X̄₂) bằng:',
          predictionOptions: [
            { id: 'p54-a', label: '√(36/36 + 64/64) = √2 ≈ 1,414', isCorrect: true },
            { id: 'p54-b', label: '6/6 − 8/8 = 0', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p54-c', label: '1 + 1 = 2', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'Với 2 mẫu độc lập: Var(X̄₁ − X̄₂) = σ₁²/n₁ + σ₂²/n₂ = 1 + 1 = 2 ⇒ SE = √2 ≈ 1,414. Còn thiết kế ghép cặp phải tính hiệu từng cặp Dᵢ = Xᵢ − Yᵢ trước!'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-stats-calculator.html?ds=ds-scores-a&lesson=ch05-difference',
          toolLabel: 'Xem tập điểm lớp A & B trong Máy tính',
          intro: 'Đối chiếu 2 lớp độc lập (ds-scores-a, ds-scores-b) với bài toán ghép cặp (cùng sinh viên đo trước–sau).',
          check: {
            id: 'e54-check',
            prompt: 'Khi chạy mô hình A và B trên CÙNG 50 bài kiểm tra để so sánh độ trễ từng bài, ta nên dùng thiết kế nào?',
            options: [
              { id: 'e54-1', label: 'Ghép cặp: lập hiệu Dᵢ = Aᵢ − Bᵢ cho từng bài rồi dùng x̄_D và s_D/√n', isCorrect: true },
              { id: 'e54-2', label: 'Hai mẫu độc lập, bỏ qua việc chạy trên cùng bài', isCorrect: false, misconceptionId: 'paired-vs-independent', why: 'Hai mô hình chạy trên cùng 50 bài nên kết quả từng bài liên quan nhau. Coi là độc lập sẽ để độ khó từng bài lẫn vào sai số.' },
              { id: 'e54-3', label: 'Trừ hai độ lệch chuẩn |s_A − s_B|', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hiệu hai độ lệch chuẩn không đo chênh lệch độ trễ. Cần lấy hiệu từng bài rồi phân tích dãy hiệu đó.' }
            ],
            explanation: 'Cùng câu hỏi tạo tương quan dương giữa Aᵢ và Bᵢ nên ghép cặp loại trừ độ khó từng câu và giảm nhiễu rõ rệt.'
          }
        },
        navigate: {
          intuition: 'Hiệu hai biến độc lập VẪN CỘNG phương sai; còn ghép cặp đưa bài toán 2 mẫu về 1 mẫu các hiệu Dᵢ.',
          definition: 'Độc lập: E(X̄₁−X̄₂) = μ₁−μ₂, SE = √(σ₁²/n₁ + σ₂²/n₂). Ghép cặp: Dᵢ = Xᵢ − Yᵢ ⇒ SE = s_D / √n.',
          symbols: ['SE(X̄₁ − X̄₂)', 'Dᵢ = Xᵢ − Yᵢ: hiệu ghép cặp'],
          assumptions: ['Không áp công thức độc lập cho dữ liệu ghép cặp (và ngược lại).'],
          derivationSteps: [
            'Var(X̄₁ − X̄₂) = Var(X̄₁) + (−1)²Var(X̄₂) = σ₁²/n₁ + σ₂²/n₂ (khi độc lập).'
          ],
          counterexample: 'Lỗi hay gặp: đo trước–sau trên cùng một người nhưng lại tính SE như hai mẫu độc lập. Hai cột phụ thuộc nhau, phải lấy hiệu D của từng người rồi tính SE = s_D/√n.',
          keyFormulas: ['\\text{SE}(\\bar{X}_1 - \\bar{X}_2) = \\sqrt{\\frac{\\sigma_1^2}{n_1} + \\frac{\\sigma_2^2}{n_2}}'],
          workedExample: {
            title: 'Bài mẫu (I do): σ₁=6, n₁=36; σ₂=8, n₂=64 (độc lập)',
            steps: [
              'σ₁²/n₁ = 36/36 = 1; σ₂²/n₂ = 64/64 = 1.',
              'SE = √(1 + 1) = √2 ≈ 1,4142.'
            ]
          },
          guidedCheck: {
            id: 'n54-guided',
            prompt: 'Bài cùng làm (We do): Cho 3 hiệu ghép cặp D = [2, 4, 0] (x̄_D = 2, s_D = 2). Tính SE(x̄_D):',
            neutralHints: ['Chia s_D = 2 cho √3.'],
            options: [
              { id: 'n54-1', label: '2 / √3 ≈ 1,155', isCorrect: true },
              { id: 'n54-2', label: '2 / 3 ≈ 0,667', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Bạn chia s_D cho n = 3 thay vì √n = √3.' },
              { id: 'n54-3', label: '2', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: '2 là độ lệch chuẩn s_D của từng hiệu, chưa chia √3 để ra SE của trung bình hiệu.' }
            ],
            explanation: 'SE = s_D / √n = 2 / √3 ≈ 1,155.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's54-case', variantId: 'v1',
            prompt: 'Hai mẫu độc lập có bắt buộc cỡ mẫu n₁ phải bằng n₂ không?',
            neutralHints: ['Nhìn mẫu số n₁ và n₂ trong công thức SE.'],
            options: [
              { id: 's54-1', label: 'Không: n₁ và n₂ có thể khác nhau; chỉ thiết kế ghép cặp mới đòi hỏi số cặp n bằng nhau', isCorrect: true },
              { id: 's54-2', label: 'Có: luôn bắt buộc n₁ = n₂', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's54-3', label: 'Chỉ khi n₁ + n₂ ≥ 30', isCorrect: false, misconceptionId: 'paired-vs-independent' }
            ],
            explanation: 'Hai mẫu độc lập cho phép n₁ ≠ n₂.'
          },
          transferQuestion: {
            id: 's54-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hai nhóm độc lập có σ₁ = 10 (n₁ = 25) và σ₂ = 12 (n₂ = 16). Tính SE(X̄₁ − X̄₂):',
            options: [
              { id: 's54t-1', label: '√(100/25 + 144/16) = √(4 + 9) = √13 ≈ 3,606', isCorrect: true },
              { id: 's54t-2', label: '10/5 + 12/4 = 5,000', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's54t-3', label: '|2 − 3| = 1,000', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: '√(4 + 9) = √13 ≈ 3,606.'
          },
          freshVariant: {
            id: 's54-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Đo thời gian làm bài của 20 sinh viên TRƯỚC và SAU khi học LENS. Đây là thiết kế:',
            options: [
              { id: 's54t2-1', label: 'Ghép cặp (paired), vì cùng 20 sinh viên được đo hai lần', isCorrect: true },
              { id: 's54t2-2', label: 'Hai mẫu độc lập với n₁ = n₂ = 20', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's54t2-3', label: 'Phân phối Siêu bội', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
            ],
            explanation: 'Hai phép đo trên cùng một sinh viên phụ thuộc theo cặp ⇒ paired design.'
          }
        }
      },
      {
        id: 'ch05-chi-square', code: '5.5', chapterId: 5, durationMin: 8,
        title: 'Phân phối mẫu của phương sai S² và phân phối Chi bình phương χ²',
        objectiveId: 'ch5.chi-square',
        objectiveText: 'Tính thống kê (n−1)S²/σ² ~ χ²(n−1) dưới giả định tổng thể chuẩn và nhận biết bậc tự do df = n − 1.',
        prerequisiteIds: ['ch5.descriptive'], dataStatus: 'synthetic',
        dataNote: 'Kiểm soát độ ổn định phương sai quy trình với n = 10, s² = 4, σ₀² = 2.',
        refPages: { start: 4, end: 4 },
        locate: {
          scenario: 'Một dây chuyền chuẩn hóa có phương sai thiết kế σ₀² = 2. Đo mẫu n = 10 quan sát độc lập từ tổng thể chuẩn thu được s² = 4.',
          decisionQuestion: 'Thống kê (n−1)S²/σ₀² tuân theo phân phối nào và nhận giá trị bao nhiêu?',
          predictionPrompt: 'Dự đoán: Với n = 10, s² = 4, σ₀² = 2, giá trị thống kê χ² và bậc tự do df bằng:',
          predictionOptions: [
            { id: 'p55-a', label: 'χ² = 9 × 4 / 2 = 18 với df = 9', isCorrect: true },
            { id: 'p55-b', label: 'χ² = 10 × 4 / 2 = 20 với df = 10', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p55-c', label: 'χ² = 4 / 2 = 2 với df = 9', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: '(n − 1)s² / σ₀² = (10 − 1)×4 / 2 = 18 với bậc tự do df = n − 1 = 9.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-distribution-explorer.html?dist=chisquare&scenario=2&lesson=ch05-chi-square',
          toolLabel: 'Mở Lab Chi bình phương χ²(ν)',
          intro: 'Mở Lab χ², kéo bậc tự do ν tăng dần để thấy đồ thị luôn dương (x > 0), lệch phải và cân đối dần quanh E(χ²) = ν.',
          check: {
            id: 'e55-check',
            prompt: 'Giả định quan trọng nào cần thiết để (n−1)S²/σ² tuân theo phân phối χ²(n−1)?',
            options: [
              { id: 'e55-1', label: 'Mẫu i.i.d. rút từ tổng thể có phân phối CHUẨN', isCorrect: true },
              { id: 'e55-2', label: 'Đúng với mọi tổng thể bất kỳ dù lệch cực mạnh', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Phân phối χ² của (n−1)S²/σ² cần tổng thể Chuẩn. Tổng thể lệch mạnh làm kết quả sai đáng kể, kể cả khi n khá lớn.' },
              { id: 'e55-3', label: 'Chỉ cần biết x̄', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Biết x̄ không cho biết hình dạng tổng thể. Giả định cần có là tổng thể Chuẩn và các quan sát độc lập.' }
            ],
            explanation: 'Khác với CLT cho X̄, phân phối χ² của S² nhạy với giả định tổng thể chuẩn.'
          }
        },
        navigate: {
          intuition: 'Vì S² là tổng bình phương các độ lệch, nó không bao giờ âm và phân phối của nó lệch phải theo họ χ²(n−1).',
          definition: 'Nếu X₁,…,Xₙ i.i.d. ~ N(μ, σ²) thì (n−1)S²/σ² ~ χ²(n−1), có kỳ vọng df = n−1 và phương sai 2(n−1).',
          symbols: ['χ²(df): phân phối chi bình phương với bậc tự do df = n − 1'],
          assumptions: ['χ² luôn không âm (x > 0) và đòi hỏi giả định tổng thể chuẩn.'],
          derivationSteps: [
            'Chuẩn hóa từng độ lệch tạo tổng bình phương biến chuẩn tắc, mất 1 bậc tự do do ước lượng μ bằng x̄ ⇒ df = n − 1.'
          ],
          counterexample: 'Không bao giờ lấy df = n hoặc viết giá trị χ² âm.',
          keyFormulas: ['\\chi^2 = \\frac{(n-1)S^2}{\\sigma^2} \\sim \\chi^2(n-1)'],
          workedExample: {
            title: 'Bài mẫu (I do): n = 10, s² = 4, σ₀² = 2',
            steps: ['df = 10 − 1 = 9.', 'χ² = (9 × 4) / 2 = 18.']
          },
          guidedCheck: {
            id: 'n55-guided',
            prompt: 'Bài cùng làm (We do): Với χ²(df = 14), kỳ vọng và phương sai của phân phối này là:',
            neutralHints: ['E = df và Var = 2·df.'],
            options: [
              { id: 'n55-1', label: 'E = 14 và Var = 28', isCorrect: true },
              { id: 'n55-2', label: 'E = 14 và Var = 14', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Phương sai của χ²(ν) bằng 2ν = 28, không bằng ν (Poisson mới có Var = E).' },
              { id: 'n55-3', label: 'E = 0 và Var = 14', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'χ² luôn dương nên kỳ vọng bằng ν = 14 chứ không bằng 0, và phương sai là 2ν = 28.' }
            ],
            explanation: 'Phân phối χ²(ν) có E = ν = 14 và Var = 2ν = 28.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's55-case', variantId: 'v1',
            prompt: 'Trong ví dụ n = 10, χ² = 18 (df = 9), so với giá trị tới hạn đuôi phải 5% là χ²₀,₀₅(9) ≈ 16,919, nhận xét nào đúng?',
            neutralHints: ['18 > 16,919 nằm ở vùng đuôi phải hiếm gặp.'],
            options: [
              { id: 's55-1', label: '18 > 16,919: rơi vào đuôi phải 5%, gợi ý độ biến động mẫu lớn hơn mức σ₀² = 2 (dưới giả định chuẩn)', isCorrect: true },
              { id: 's55-2', label: 'Không có ý nghĩa gì vì χ² luôn lớn hơn 10', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's55-3', label: 'Chứng minh σ² chắc chắn bằng 4', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: 'Giá trị 18 vượt ngưỡng phân vị 95% (16,919) của χ²(9).'
          },
          transferQuestion: {
            id: 's55-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Mẫu n = 16 từ tổng thể chuẩn có σ² = 1, thu được s² = 1,4. Thống kê χ² và df bằng:',
            options: [
              { id: 's55t-1', label: 'χ² = 15 × 1,4 / 1 = 21 với df = 15', isCorrect: true },
              { id: 's55t-2', label: 'χ² = 16 × 1,4 = 22,4 với df = 16', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's55t-3', label: 'χ² = 1,4 với df = 15', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'df = 15; χ² = 15 × 1,4 / 1 = 21.'
          },
          freshVariant: {
            id: 's55-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Mẫu n = 6 từ tổng thể chuẩn có σ² = 4, s² = 8. Tính thống kê χ²:',
            options: [
              { id: 's55t2-1', label: '(5 × 8)/4 = 10 (df = 5)', isCorrect: true },
              { id: 's55t2-2', label: '(6 × 8)/4 = 12 (df = 6)', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's55t2-3', label: '8/4 = 2 (df = 5)', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: '(6 − 1)×8 / 4 = 10.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch05-checkpoint',
      title: 'Checkpoint tổng hợp Chương 5 (Mẫu, CLT, Ghép cặp & χ²)',
      items: [
        {
          id: 'cp5-q1', variantId: 'v1', objectiveId: 'ch5.clt', isTransfer: true,
          prompt: 'Tăng cỡ mẫu n từ 16 lên 64 làm sai số chuẩn SE(X̄) thay đổi thế nào?',
          options: [
            { id: 'cp5-1a', label: 'Giảm một nửa (vì √64 / √16 = 2), còn σ tổng thể không đổi', isCorrect: true },
            { id: 'cp5-1b', label: 'Giảm 4 lần', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
            { id: 'cp5-1c', label: 'Làm độ lệch chuẩn tổng thể σ giảm một nửa', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          explanation: 'SE = σ/√n giảm 2 lần; σ là tính chất tổng thể không phụ thuộc n.'
        },
        {
          id: 'cp5-q2', variantId: 'v1', objectiveId: 'ch5.chi-square', isTransfer: true,
          prompt: 'Với mẫu n = 10 từ tổng thể chuẩn có σ² = 2 và s² = 4, thống kê χ² bằng:',
          options: [
            { id: 'cp5-2a', label: '18 (df = 9)', isCorrect: true },
            { id: 'cp5-2b', label: '20 (df = 10)', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'cp5-2c', label: '2 (df = 9)', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          explanation: '(10 − 1)×4 / 2 = 18.'
        },
        {
          id: 'cp5-q3', variantId: 'v1', objectiveId: 'ch5.descriptive', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Cho mẫu 3 quan sát [2, 4, 6]. Tính phương sai mẫu hiệu chỉnh s² (chia n − 1):',
          answer: 4, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'wrong-df-n',
          explanation: 'x̄ = 4; Σ(xᵢ−x̄)² = 4 + 0 + 4 = 8 ⇒ s² = 8 / (3 − 1) = 4.'
        },
        {
          id: 'cp5-q4', variantId: 'v1', objectiveId: 'ch5.clt', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Tổng thể có σ = 12. Lấy mẫu ngẫu nhiên độc lập cỡ n = 36. Tính sai số chuẩn SE(X̄):',
          answer: 2, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sampling-vs-data-spread',
          explanation: 'SE(X̄) = σ / √n = 12 / √36 = 12 / 6 = 2.'
        },
        {
          id: 'cp5-q5', variantId: 'v1', objectiveId: 'ch5.sampling-bias', isTransfer: true,
          prompt: 'Phản biện thiết kế: Một khảo sát chỉ hỏi 500 bạn thân cùng khoa AI về thói quen học tập của sinh viên toàn trường. Cỡ mẫu n = 500 lớn có khắc phục được sai lệch chọn mẫu không?',
          options: [
            { id: 'cp5-5a', label: 'Không: cỡ mẫu lớn giảm sai số ngẫu nhiên SE nhưng không sửa được thiên lệch chọn mẫu (selection bias)', isCorrect: true },
            { id: 'cp5-5b', label: 'Có, vì n = 500 > 30 nên theo CLT mẫu tự đại diện toàn trường', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'CLT nói trung bình mẫu dao động quanh trung bình của nhóm được lấy mẫu. Mẫu chỉ gồm bạn thân cùng khoa thì vẫn không đại diện toàn trường.' },
            { id: 'cp5-5c', label: 'Có, chỉ cần tăng thêm lên 1.000 bạn cùng khoa', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Thêm người cùng khoa chỉ làm ước lượng ổn định hơn quanh giá trị đã lệch. Phải đổi cách chọn mẫu.' }
          ],
          explanation: 'Tăng n thu hẹp phương sai quanh trung bình của nhóm bị lệch chứ không đưa ước lượng về đúng tổng thể.'
        },
        {
          id: 'cp5-q6', variantId: 'v1', objectiveId: 'ch5.two-sample-diff', isTransfer: true,
          prompt: 'Chọn thiết kế: Để so sánh tốc độ 2 thuật toán A và B, nhóm chạy CẢ HAI thuật toán trên cùng 20 bộ dữ liệu giống hệt nhau. Đây là thiết kế nào?',
          options: [
            { id: 'cp5-6a', label: 'Mẫu ghép cặp (paired): phân tích chênh lệch từng cặp Dᵢ = Aᵢ − Bᵢ', isCorrect: true },
            { id: 'cp5-6b', label: 'Hai mẫu độc lập với n₁ = 20, n₂ = 20', isCorrect: false, misconceptionId: 'paired-vs-independent', why: 'Cả hai thuật toán chạy trên đúng 20 bộ dữ liệu, nên mỗi bộ cho một cặp kết quả liên quan nhau.' },
            { id: 'cp5-6c', label: 'Phân phối χ² với df = 39', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'χ² dùng cho suy luận về phương sai. Đề hỏi thiết kế so sánh tốc độ trên cùng bộ dữ liệu.' }
          ],
          explanation: 'Cùng đối tượng/bộ dữ liệu tạo ghép cặp tự nhiên, cần dùng sai phân từng cặp Dᵢ.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Tính phương sai mẫu → luôn chia (n − 1).',
        'Hỏi xác suất của TRUNG BÌNH MẪU X̄ → dùng SE = σ/√n (nhớ căn bậc hai của n).',
        'So sánh 2 nhóm → cùng đối tượng/bộ đề là ghép cặp (Dᵢ); tách biệt là hai mẫu độc lập (SE = √(σ₁²/n₁ + σ₂²/n₂)).',
        'Phân phối của S² (tổng thể chuẩn) → (n−1)S²/σ² ~ χ²(n−1).'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH05: Phân phối mẫu của trung bình X̄',
        prompt: 'Tổng thể có μ = 50, σ = 12. Lấy mẫu ngẫu nhiên cỡ n = 36. Tính E(X̄), SE(X̄) và ước lượng P(48 ≤ X̄ ≤ 52).',
        solutionSteps: [
          'E(X̄) = μ = 50; SE(X̄) = σ/√n = 12/√36 = 2.',
          'Theo CLT (n = 36), X̄ ≈ N(50; 2²).',
          'z₁ = (48−50)/2 = −1; z₂ = (52−50)/2 = +1 ⇒ P ≈ Φ(1) − Φ(−1) = 68,27%.'
        ]
      }
    }
  },

  6: {
    chapterId: 6,
    code: 'CH06',
    title: 'Ước lượng tham số',
    coreQuestion: 'Báo cáo khoảng bất định cho trung bình, tỷ lệ, hiệu hai nhóm như thế nào và cần lấy cỡ mẫu bao nhiêu để đạt sai số mong muốn?',
    legacyLessonId: 'ch06-coffee-ci',
    aiConnection: {
      problem: 'Báo cáo khoảng tin cậy 95% cho độ chính xác/độ trễ mô hình AI và tính cỡ mẫu tập đánh giá trước khi chạy thí nghiệm.',
      mathObject: 'Ước lượng điểm, KTC Z/t (df = n−1), KTC tỷ lệ Wald, KTC hiệu hai nhóm và công thức cỡ mẫu n.',
      limit: '95% là tần suất bao phủ của quy trình lặp lại, không phải xác suất μ tự dịch chuyển vào một khoảng đã quan sát.'
    },
    reference: { materialId: 'mat-6-1', file: 'assets/materials/chuong-6.pdf', physicalPages: 6, printedRange: '28–33' },
    lessons: [
      {
        id: 'ch06-point-estimate', code: '6.1', chapterId: 6, durationMin: 8,
        title: 'Ước lượng điểm và bất định lấy mẫu',
        objectiveId: 'ch6.point-estimate',
        objectiveText: 'Phân biệt tham số cố định θ với ước lượng ngẫu nhiên T(X) và giải thích vì sao cần báo cáo khoảng tin cậy thay vì chỉ 1 con số.',
        prerequisiteIds: ['ch5.clt'], dataStatus: 'demo',
        dataNote: '16 gói cà phê ds-quality có x̄ = 248,625 g nhưng mỗi lần lấy 16 gói khác lại cho x̄ khác.',
        refPages: { start: 1, end: 1 },
        locate: {
          scenario: 'Từ 16 gói cà phê ta tính được x̄ = 248,625 g.',
          decisionQuestion: 'Liệu trung bình thật μ của cả dây chuyền có bằng chính xác 248,625 g không?',
          predictionPrompt: 'Dự đoán: Nếu chỉ báo cáo một con số ước lượng điểm x̄ = 248,625 g thì thiếu thông tin gì?',
          predictionOptions: [
            { id: 'p61-a', label: 'Thiếu mức độ bất định (biên sai số phụ thuộc SE và cỡ mẫu n)', isCorrect: true },
            { id: 'p61-b', label: 'Không thiếu gì vì x̄ là ước lượng không chệch nên luôn bằng đúng μ', isCorrect: false, misconceptionId: 'misread-ci' },
            { id: 'p61-c', label: 'Thiếu giá trị lớn nhất của mẫu', isCorrect: false, misconceptionId: 'misread-ci' }
          ],
          predictionReveal: 'Ước lượng không chệch nghĩa là E(X̄) = μ trên trung bình rất nhiều mẫu, KHÔNG có nghĩa một mẫu đơn lẻ cho đúng khít μ!'
        },
        explore: {
          widget: 'coffee-ci-live',
          preset: { datasetId: 'ds-quality' },
          intro: 'Quan sát ước lượng điểm x̄ = 248,625 g cùng biên sai số ±0,443 g của 16 gói cà phê.',
          check: {
            id: 'e61-check',
            prompt: 'Phát biểu nào phân biệt đúng giữa “ước lượng không chệch” và “chính xác ở mọi mẫu”?',
            options: [
              { id: 'e61-1', label: 'Không chệch nghĩa là E(T) = θ khi lặp lấy mẫu vô hạn; từng mẫu cụ thể vẫn có sai số ngẫu nhiên', isCorrect: true },
              { id: 'e61-2', label: 'Ước lượng không chệch luôn có sai số bằng 0 trên mọi mẫu', isCorrect: false, misconceptionId: 'misread-ci', why: 'Không chệch chỉ nói trung bình qua vô hạn mẫu bằng θ; từng mẫu riêng lẻ vẫn lệch ngẫu nhiên quanh θ.' },
              { id: 'e61-3', label: 'Chỉ cần n ≥ 30 thì x̄ = μ tuyệt đối', isCorrect: false, misconceptionId: 'misread-ci', why: 'Với mọi cỡ mẫu hữu hạn (kể cả n = 30 hay 1.000), SE = σ/√n vẫn dương nên x̄ không trùng khít μ.' }
            ],
            explanation: 'Sai số ngẫu nhiên chỉ giảm dần theo SE, không bằng 0 ở mẫu hữu hạn.'
          }
        },
        navigate: {
          intuition: 'Ước lượng điểm giống như bắn 1 mũi tên; khoảng tin cậy giống như quăng một chiếc lưới có kích thước hợp lý quanh điểm bắn.',
          definition: 'Ước lượng điểm dùng một thống kê (x̄, p̂, s²) để ước lượng tham số (μ, p, σ²). Độ chệch Bias(T) = E(T) − θ.',
          symbols: ['θ: tham số cố định', 'θ̂: ước lượng điểm', 'ME: biên sai số (Margin of Error)'],
          assumptions: [
            'Cần đi kèm khoảng bất định và cỡ mẫu để ra quyết định đáng tin cậy.',
            'Quy tắc SE giảm theo 1/√n (ví dụ n = 100 vs n = 25 giảm 2 lần) chỉ đúng khi lấy mẫu độc lập i.i.d. từ cùng một tổng thể có cùng phương sai σ².'
          ],
          derivationSteps: [
            'Dạng đối xứng phổ biến (ví dụ trung bình, tỷ lệ Wald): Ước lượng điểm ± (Giá trị tới hạn × SE). Lưu ý đây chỉ là MỘT dạng KTC — các KTC như phương sai (χ²) hay tỷ lệ Wilson là bất đối xứng.'
          ],
          counterexample: 'Báo cáo “Mô hình đạt Accuracy 85%” trên n = 20 ảnh (17/20 ảnh đúng) có biên sai số rất rộng (~±15,6%), khác hẳn trên n = 2.000 ảnh (~±1,6%).',
          keyFormulas: ['\\text{CI} = \\hat{\\theta} \\pm (\\text{giá trị tới hạn}) \\times \\text{SE}(\\hat{\\theta})'],
          workedExample: {
            title: 'Bài mẫu (I do): So sánh 2 báo cáo độ chính xác AI',
            steps: ['n = 20: p̂ = 0,85, SE ≈ 0,080 (bất định lớn).', 'n = 2000: p̂ = 0,85, SE ≈ 0,008 (chính xác gấp 10 lần).']
          },
          guidedCheck: {
            id: 'n61-guided',
            prompt: 'Bài cùng làm (We do): Đại lượng nào sau đây là THAM SỐ CỐ ĐỊNH (chưa biết) trong cách tiếp cận tần suất?',
            neutralHints: ['Tham số thuộc tổng thể, thống kê thuộc mẫu.'],
            options: [
              { id: 'n61-1', label: 'Trung bình tổng thể μ', isCorrect: true },
              { id: 'n61-2', label: 'Trung bình mẫu x̄', isCorrect: false, misconceptionId: 'misread-ci', why: 'x̄ là thống kê tính từ mẫu nên nhảy sang giá trị khác mỗi khi lấy một mẫu mới.' },
              { id: 'n61-3', label: 'Hai đầu mút [L, U] của khoảng tin cậy vừa tính', isCorrect: false, misconceptionId: 'misread-ci', why: 'Hai đầu mút khoảng tin cậy phụ thuộc mẫu quan sát nên là đại lượng ngẫu nhiên trước khi lấy mẫu, không phải tham số tổng thể.' }
            ],
            explanation: 'μ là hằng số của tổng thể; x̄ và khoảng [L, U] thay đổi theo từng lần lấy mẫu.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's61-case', variantId: 'v1',
            prompt: 'Một báo cáo chỉ ghi “trung bình 16 gói là 248,63 g” mà không kèm s hay CI. Thiếu sót lớn nhất là gì?',
            neutralHints: ['Làm sao biết độ lệch −1,37 g là đáng kể hay chỉ là nhiễu ngẫu nhiên?'],
            options: [
              { id: 's61-1', label: 'Không đánh giá được độ bất định SE nên không biết khoảng chứa μ có chạm tới 250 g hay không', isCorrect: true },
              { id: 's61-2', label: 'Không biết tên hãng cà phê', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's61-3', label: 'Không tính được trung vị', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'Chỉ khi biết SE và CI mới đánh giá được độ lệch so với 250 g có vượt nhiễu chọn mẫu không.'
          },
          transferQuestion: {
            id: 's61-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hai nhóm cùng dùng ước lượng không chệch X̄ nhưng nhóm A có n = 100, nhóm B có n = 25. Nhóm nào có độ bất định nhỏ hơn và nhỏ hơn bao nhiêu lần?',
            options: [
              { id: 's61t-1', label: 'Nhóm A có SE nhỏ hơn 2 lần (vì √100/√25 = 2)', isCorrect: true },
              { id: 's61t-2', label: 'Nhóm A nhỏ hơn 4 lần', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's61t-3', label: 'Như nhau vì cùng không chệch', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'SE tỷ lệ nghịch với √n ⇒ n gấp 4 lần thì SE giảm 2 lần.'
          },
          freshVariant: {
            id: 's61-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Thống kê T = X̄ + 2 dùng để ước lượng μ có độ chệch (bias) bằng:',
            options: [
              { id: 's61t2-1', label: 'E(X̄ + 2) − μ = +2 (ước lượng chệch)', isCorrect: true },
              { id: 's61t2-2', label: '0 (không chệch)', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's61t2-3', label: '2 / √n', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Bias(T) = E(T) − μ = (μ + 2) − μ = +2.'
          }
        }
      },
      {
        id: 'ch06-mean-ci', code: '6.2', chapterId: 6, durationMin: 12,
        title: 'Khoảng tin cậy cho trung bình μ (chọn Z vs Student t) & 16 gói cà phê',
        objectiveId: 'ch6.mean-ci',
        objectiveText: 'Chọn đúng Student t (df = n−1) khi chưa biết σ, tính CI 95% trên ds-quality và diễn giải đúng nghĩa tần suất lặp.',
        prerequisiteIds: ['ch6.point-estimate'], dataStatus: 'demo',
        dataNote: 'Hành trình vàng 3/4: ds-quality (n=16, x̄=248,625, s≈0,8315, SE≈0,2079, df=15, t*≈2,1315, CI95≈[248,18; 249,07] g).',
        refPages: { start: 1, end: 3 },
        locate: {
          scenario: 'Từ mẫu n = 16 gói cà phê (ds-quality, x̄ = 248,625 g, s ≈ 0,831 g), ta CHƯA BIẾT độ lệch chuẩn tổng thể σ.',
          decisionQuestion: 'Phải dùng Z (1,96) hay Student t (df = 15, t* ≈ 2,131)? Và khoảng [248,18; 249,07] g có nghĩa là gì?',
          predictionPrompt: 'Dự đoán: Với n = 16 và CHƯA biết σ, dùng giá trị tới hạn nào cho KTC 95%?',
          predictionOptions: [
            { id: 'p62-a', label: 'Student t với df = 15 (t* ≈ 2,131)', isCorrect: true },
            { id: 'p62-b', label: 'Chuẩn Z (z* = 1,96)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
            { id: 'p62-c', label: 'Student t với df = 16', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'Chưa biết σ ⇒ dùng Student t với df = n − 1 = 15 (t* ≈ 2,1315) ⇒ CI 95% = [248,18; 249,07] g.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-stats-calculator.html?ds=ds-quality&lesson=ch06-mean-ci',
          toolLabel: 'Mở Máy tính thống kê với 16 gói cà phê (ds-quality)',
          intro: 'Mở Máy tính với ds-quality (để trống ô σ), quan sát 7 bước tính t* và thử đổi độ tin cậy 90% → 95% → 99% để thấy độ rộng khoảng tăng lên.',
          check: {
            id: 'e62-check',
            prompt: 'Khi tăng độ tin cậy từ 95% lên 99% (giữ nguyên dữ liệu 16 gói), khoảng tin cậy sẽ:',
            options: [
              { id: 'e62-1', label: 'Rộng hơn (vì t* tăng từ 2,131 lên 2,947 để đạt tỷ lệ bao phủ cao hơn)', isCorrect: true },
              { id: 'e62-2', label: 'Hẹp hơn vì chính xác hơn', isCorrect: false, misconceptionId: 'misread-ci', why: 'Độ tin cậy cao hơn không làm dữ liệu chính xác hơn; muốn ít trượt μ hơn trên cùng một mẫu thì khoảng buộc phải nới rộng ra.' },
              { id: 'e62-3', label: 'Giữ nguyên độ rộng', isCorrect: false, misconceptionId: 'misread-ci', why: 'Đổi mức tin cậy từ 95% lên 99% làm hệ số tới hạn t* tăng từ 2,131 lên 2,947 nên độ rộng khoảng phải tăng.' }
            ],
            explanation: 'Đánh đổi kinh điển: muốn độ tin cậy cao hơn thì lưới ước lượng phải rộng hơn.'
          }
        },
        navigate: {
          intuition: 'Thay σ chưa biết bằng s từ mẫu làm tăng bất định nên hai đuôi của phân phối Student t dày hơn Z, khiến khoảng tin cậy rộng hơn một chút.',
          definition: 'Biết σ: x̄ ± z_{α/2}·(σ/√n). Chưa biết σ: x̄ ± t_{α/2, n−1}·(s/√n).',
          symbols: ['t_{α/2, n−1}: phân vị hai phía Student t', 'df = n − 1: bậc tự do'],
          assumptions: ['Mẫu độc lập; tổng thể gần chuẩn (đặc biệt quan trọng khi n nhỏ).', '95% là tỷ lệ các khoảng chứa μ khi lặp lại quy trình lấy mẫu nhiều lần.'],
          derivationSteps: [
            'SE = s / √16 = 0,83146 / 4 = 0,20787 g.',
            'ME = 2,13145 × 0,20787 = 0,44306 g.',
            'CI 95% = 248,625 ± 0,443 = [248,18; 249,07] g.'
          ],
          counterexample: 'Nói “có 95% số gói cà phê nằm trong [248,18; 249,07] g” là SAI — đây là khoảng cho TRUNG BÌNH μ, không phải cho từng gói đơn lẻ!',
          keyFormulas: ['\\bar{x} \\pm t_{\\alpha/2,\\,n-1}\\,\\frac{s}{\\sqrt{n}}'],
          workedExample: {
            title: 'Bài mẫu (I do): KTC 95% cho thời gian phản hồi AI (n = 20, x̄ = 84 ms, s = 12 ms)',
            steps: [
              'Chưa biết σ ⇒ Student t, df = 19, t* ≈ 2,093.',
              'SE = 12 / √20 ≈ 2,683 ms; ME = 2,093 × 2,683 ≈ 5,62 ms.',
              'CI 95% = [78,38; 89,62] ms.'
            ]
          },
          guidedCheck: {
            id: 'n62-guided',
            prompt: 'Bài cùng làm (We do): Diễn giải nào ĐÚNG về CI 95% = [248,18; 249,07] g?',
            neutralHints: ['μ là hằng số, quy trình dựng khoảng mới là thứ ngẫu nhiên.'],
            options: [
              { id: 'n62-1', label: 'Nếu lặp lại quy trình lấy mẫu 16 gói và dựng CI 95% nhiều lần, khoảng 95% số khoảng sẽ chứa μ; khoảng này không chứa 250 g', isCorrect: true },
              { id: 'n62-2', label: '95% số gói cà phê nặng từ 248,18 g đến 249,07 g', isCorrect: false, misconceptionId: 'misread-ci', why: 'Khoảng tin cậy ước lượng TRUNG BÌNH μ của quy trình, không phải khoảng chứa 95% từng gói cà phê riêng lẻ.' },
              { id: 'n62-3', label: 'Xác suất để μ nhảy vào [248,18; 249,07] là 95%', isCorrect: false, misconceptionId: 'misread-ci', why: 'μ là hằng số cố định không nhảy đi đâu; sau khi đã tính ra hai số cụ thể, khoảng đó hoặc đã chứa μ hoặc không.' }
            ],
            explanation: 'Diễn giải tần suất gắn với độ tin cậy của phương pháp ước lượng.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's62-case', variantId: 'v1',
            prompt: 'Vì khoảng tin cậy 95% cho μ là [248,18; 249,07] g nằm hoàn toàn dưới 250 g, ta có nhận định ban đầu gì?',
            neutralHints: ['250 g nằm ngoài khoảng ước lượng 95%.'],
            options: [
              { id: 's62-1', label: 'Dữ liệu gợi ý trung bình thực μ thấp hơn định mức 250 g (cần kiểm định chính thức ở CH07)', isCorrect: true },
              { id: 's62-2', label: 'Mọi gói cà phê đều nhẹ hơn 249,07 g', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's62-3', label: 'Nên đổi sang dùng Z để khoảng hẹp hơn', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
            ],
            explanation: '250 g nằm hẳn bên phải cận trên 249,07 g là tín hiệu mạnh về trung bình thấp hơn 250 g.'
          },
          transferQuestion: {
            id: 's62-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Đo n = 25 truy vấn độc lập (gần chuẩn), x̄ = 120 ms, s = 10 ms (chưa biết σ). Để dựng CI 95%, cần dùng:',
            options: [
              { id: 's62t-1', label: 'Student t với df = 24 và SE = 10 / √25 = 2 ms', isCorrect: true },
              { id: 's62t-2', label: 'Chuẩn Z (1,96) và SE = 2 ms', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
              { id: 's62t-3', label: 'Student t với df = 25 và SE = 10/25 = 0,4 ms', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Chưa biết σ ⇒ Student t, df = 25 − 1 = 24, SE = 10/5 = 2 ms.'
          },
          freshVariant: {
            id: 's62-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một nhà máy ĐÃ BIẾT chắc chắn σ = 5 g từ lịch sử dài hạn, đo n = 25 gói cho x̄ = 251 g. Biên sai số ME của CI 95% là:',
            options: [
              { id: 's62t2-1', label: '1,96 × (5 / √25) = 1,96 g (dùng Z vì đã biết σ)', isCorrect: true },
              { id: 's62t2-2', label: '1,96 × 5 = 9,80 g', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's62t2-3', label: '1,96 × (5 / 25) = 0,392 g', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Biết σ ⇒ dùng z* = 1,96 và SE = 5/5 = 1 ⇒ ME = 1,96 g.'
          }
        }
      },
      {
        id: 'ch06-proportion-ci', code: '6.3', chapterId: 6, durationMin: 9,
        title: 'Khoảng tin cậy cho tỷ lệ tổng thể p',
        objectiveId: 'ch6.proportion-ci',
        objectiveText: 'Tính KTC Wald cho tỷ lệ p̂ ± z*√(p̂(1−p̂)/n) và nhận diện điều kiện xấp xỉ chuẩn khi x quá nhỏ hoặc gần biên 0/1.',
        prerequisiteIds: ['ch6.mean-ci'], dataStatus: 'synthetic',
        dataNote: 'Khảo sát 100 người dùng có 70 người hoàn thành nhiệm vụ: p̂ = 0,70, CI95 ≈ [0,6102; 0,7898].',
        refPages: { start: 3, end: 4 },
        locate: {
          scenario: 'Thử nghiệm giao diện mới trên n = 100 người dùng độc lập thấy x = 70 người hoàn thành (p̂ = 70%).',
          decisionQuestion: 'Khoảng tin cậy 95% cho tỷ lệ hoàn thành thật p là bao nhiêu? Và điều gì xảy ra nếu x = 0/10?',
          predictionPrompt: 'Dự đoán: Với x = 70, n = 100 (p̂ = 0,70), KTC 95% xấp xỉ:',
          predictionOptions: [
            { id: 'p63-a', label: '[61,0%; 79,0%] (SE ≈ 0,0458, ME ≈ 9,0%)', isCorrect: true },
            { id: 'p63-b', label: '[68,0%; 72,0%]', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p63-c', label: '[70,0%; 70,0%]', isCorrect: false, misconceptionId: 'misread-ci' }
          ],
          predictionReveal: 'SE = √(0,7×0,3/100) ≈ 0,04583 ⇒ ME = 1,96 × 0,04583 ≈ 0,0898 ⇒ [0,6102; 0,7898].'
        },
        explore: {
          widget: 'proportion-ci-lab',
          preset: { x: 70, n: 100, confidence: 0.95 },
          intro: 'Thay đổi x và n để xem KTC tỷ lệ Wald và cảnh báo khi x < 5 hoặc n − x < 5 (như x = 0 làm SE = 0 vô lý).',
          check: {
            id: 'e63-check',
            prompt: 'Nếu thử n = 10 mẫu và thấy x = 0 lỗi (p̂ = 0), vì sao công thức Wald p̂ ± z*√(p̂(1−p̂)/n) không phù hợp?',
            options: [
              { id: 'e63-1', label: 'Vì cho SE = 0 và khoảng [0; 0], giả vờ chắc chắn tỷ lệ lỗi bằng 0% (vi phạm điều kiện x ≥ 5)', isCorrect: true },
              { id: 'e63-2', label: 'Vì phải dùng Student t', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Vấn đề không phải Z hay t. Khi p̂ = 0 thì p̂(1 − p̂) = 0 nên khoảng Wald co thành một điểm.' },
              { id: 'e63-3', label: 'Vì p̂ = 0 luôn là kết quả chính xác tuyệt đối', isCorrect: false, misconceptionId: 'misread-ci', why: '0 lỗi trong 10 lần thử chưa chứng minh tỷ lệ lỗi thật bằng 0. Mẫu nhỏ vẫn có thể không gặp lỗi.' }
            ],
            explanation: 'Ở biên x = 0 hoặc x = n, Wald sụp đổ thành độ rộng 0; cần tăng cỡ mẫu hoặc dùng khoảng Wilson/chính xác.'
          }
        },
        navigate: {
          intuition: 'Tỷ lệ mẫu p̂ chính là trung bình của n biến Bernoulli (0/1) có phương sai p(1−p) ⇒ SE = √(p̂(1−p̂)/n).',
          definition: 'KTC Wald (xấp xỉ chuẩn): p̂ ± z_{α/2}·√(p̂(1−p̂)/n) chỉ dùng khi n·p̂ ≥ 5 và n(1−p̂) ≥ 5. Khi cỡ mẫu nhỏ hoặc p̂ sát biên 0/1, dùng KTC Wilson score: [p̂ + z²/(2n) ± z√(p̂(1−p̂)/n + z²/(4n²))] / (1 + z²/n).',
          symbols: ['p̂ = x/n: tỷ lệ mẫu', 'SE = √(p̂(1−p̂)/n)', 'Wilson score: KTC tin cậy hơn tại cỡ mẫu nhỏ / biên 0 hoặc 1'],
          assumptions: ['Mẫu Bernoulli độc lập; Wald đòi hỏi x ≥ 5 và n − x ≥ 5, ngược lại phải dùng Wilson score hoặc Clopper–Pearson.'],
          derivationSteps: [
            'Ví dụ đạt điều kiện: p̂ = 0,70, n = 100 ⇒ SE = √(0,21/100) = 0,04583 ⇒ ME = 1,96×0,04583 = 0,0898 ⇒ Wald [0,6102; 0,7898].',
            'Ví dụ tại biên (x = 0, n = 10, 95%): Wald cho SE = 0 ⇒ [0; 0] (sai lệch nguy hiểm!), còn Wilson score cho [0; 0,2775] phản ánh đúng độ bất định.'
          ],
          counterexample: 'Với x = 0 trên n = 10 mẫu, KTC Wald cho [0; 0] khiến người dùng tin nhầm tỷ lệ lỗi bằng 0 tuyệt đối; KTC Wilson 95% là [0; 0,2775]. Ngoài ra, không nhập p̂ = 70 thay vì 0,70!',
          keyFormulas: [
            '\\text{Wald: } \\hat{p} \\pm z_{\\alpha/2}\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}',
            '\\text{Wilson: } \\frac{\\hat{p} + \\frac{z^2}{2n} \\pm z\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n} + \\frac{z^2}{4n^2}}}{1 + \\frac{z^2}{n}}'
          ],
          workedExample: {
            title: 'Bài mẫu (I do): x = 70, n = 100, mức tin cậy 95%',
            steps: ['p̂ = 0,70; x = 70 ≥ 5 và n−x = 30 ≥ 5 (thỏa điều kiện).', 'CI 95% = 0,70 ± 1,96×0,04583 = [0,6102; 0,7898].']
          },
          guidedCheck: {
            id: 'n63-guided',
            prompt: 'Bài cùng làm (We do): Khảo sát n = 400 sinh viên thấy 200 bạn thích học tương tác (p̂ = 0,5). SE bằng:',
            neutralHints: ['Tính √(0,5 × 0,5 / 400).'],
            options: [
              { id: 'n63-1', label: '0,025 (2,5%)', isCorrect: true },
              { id: 'n63-2', label: '0,000625', isCorrect: false, misconceptionId: 'wrong-df-n', why: '0,000625 là phương sai p̂(1−p̂)/n, bạn quên lấy căn bậc hai để ra sai số chuẩn SE.' },
              { id: 'n63-3', label: '0,25', isCorrect: false, misconceptionId: 'wrong-df-n', why: '0,25 mới là p̂(1−p̂) của một quan sát Bernoulli, chưa chia cho cỡ mẫu n = 400 và lấy căn.' }
            ],
            explanation: '√(0,25/400) = 0,5/20 = 0,025.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's63-case', variantId: 'v1',
            prompt: 'Với CI 95% = [61,0%; 79,0%] cho tỷ lệ hoàn thành, có hợp lý khi tuyên bố tỷ lệ thật chắc chắn vượt 75% không?',
            neutralHints: ['75% nằm trong khoảng nhưng nhiều giá trị dưới 75% (từ 61% đến 75%) cũng tương thích với dữ liệu.'],
            options: [
              { id: 's63-1', label: 'Không, vì khoảng tin cậy kéo xuống tận 61,0%', isCorrect: true },
              { id: 's63-2', label: 'Có, vì cận trên 79% > 75%', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's63-3', label: 'Có, vì 70% gần 75%', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'Khoảng ước lượng chứa cả vùng dưới 75% nên chưa đủ căn cứ khẳng định p > 75%.'
          },
          transferQuestion: {
            id: 's63-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Kiểm tra 400 câu trả lời của chatbot thấy 320 câu đúng (p̂ = 0,80). Biên sai số ME ở độ tin cậy 95% xấp xỉ:',
            options: [
              { id: 's63t-1', label: '1,96 × √(0,8×0,2/400) = 1,96 × 0,02 ≈ 0,0392 (±3,92%)', isCorrect: true },
              { id: 's63t-2', label: '1,96 × 0,0004 ≈ 0,0008', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's63t-3', label: '0,80 / 400 = 0,002', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'SE = √(0,16/400) = 0,4/20 = 0,02 ⇒ ME = 1,96 × 0,02 = 0,0392.'
          },
          freshVariant: {
            id: 's63-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Thử nghiệm n = 250 thấy p̂ = 0,40. Điều kiện xấp xỉ chuẩn n·p̂ ≥ 5 và n(1−p̂) ≥ 5 có thỏa không?',
            options: [
              { id: 's63t2-1', label: 'Thỏa (100 ≥ 5 và 150 ≥ 5)', isCorrect: true },
              { id: 's63t2-2', label: 'Không thỏa vì p̂ < 0,5', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
              { id: 's63t2-3', label: 'Không thỏa vì cần n ≥ 1.000', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
            ],
            explanation: 'n·p̂ = 100 và n(1−p̂) = 150 đều lớn hơn nhiều so với 5.'
          }
        }
      },
      {
        id: 'ch06-difference-ci', code: '6.4', chapterId: 6, durationMin: 9,
        title: 'Khoảng tin cậy cho hiệu hai trung bình và hiệu hai tỷ lệ',
        objectiveId: 'ch6.difference-ci',
        objectiveText: 'Tính KTC cho (p₂ − p₁) bằng SE không gộp (unpooled) và giải thích ý nghĩa khi KTC hiệu chứa số 0.',
        prerequisiteIds: ['ch5.two-sample-diff', 'ch6.proportion-ci'], dataStatus: 'synthetic',
        dataNote: 'A/B demo: A = 40/200 (20%) vs B = 54/200 (27%), Δ = +7 đpt, CI 95% ≈ [−1,28%; +15,28%].',
        refPages: { start: 4, end: 5 },
        locate: {
          scenario: 'Giao diện A có 40/200 (20%) người hoàn thành; giao diện B có 54/200 (27%) người hoàn thành (phân bổ ngẫu nhiên độc lập).',
          decisionQuestion: 'Chênh lệch +7 điểm phần trăm có đủ chắc chắn rằng B tốt hơn A không khi nhìn vào KTC 95% của (p_B − p_A)?',
          predictionPrompt: 'Dự đoán: KTC 95% cho (p_B − p_A) xấp xỉ [−1,28%; +15,28%]. Vì khoảng chứa 0 nên:',
          predictionOptions: [
            { id: 'p64-a', label: 'Chưa loại trừ khả năng không có chênh lệch thật (p_B − p_A = 0) ở mức tin cậy 95%', isCorrect: true },
            { id: 'p64-b', label: 'Chứng minh chắc chắn A và B giống hệt nhau', isCorrect: false, misconceptionId: 'accept-h0-fallacy' },
            { id: 'p64-c', label: 'Chắc chắn B tốt hơn A đúng 7%', isCorrect: false, misconceptionId: 'misread-ci' }
          ],
          predictionReveal: 'SE_unpooled = √(0,2×0,8/200 + 0,27×0,73/200) ≈ 0,04226 ⇒ CI 95% = 0,07 ± 0,0828 = [−1,28%; +15,28%]. Khoảng chứa 0 nên chưa đủ chắc chắn B vượt A!'
        },
        explore: {
          widget: 'coffee-ht-and-ab',
          preset: { abOnly: true },
          intro: 'Thay đổi số liệu nhóm A/B (40/200 vs 54/200, rồi thử nhân đôi cỡ mẫu lên 80/400 vs 108/400) để thấy KTC hiệu co hẹp lại thế nào.',
          check: {
            id: 'e64-check',
            prompt: 'Khi dựng KTC cho hiệu hai tỷ lệ (p₂ − p₁), ta dùng sai số chuẩn gộp (pooled) hay không gộp (unpooled)?',
            options: [
              { id: 'e64-1', label: 'Không gộp (unpooled): √(p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂), vì KTC không giả định p₁ = p₂', isCorrect: true },
              { id: 'e64-2', label: 'Luôn dùng pooled', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Pooled SE dựa trên giả thiết p₁ = p₂ của H₀. Khi ước lượng khoảng cho p₂ − p₁ ta không giả sử hai tỷ lệ bằng nhau.' },
              { id: 'e64-3', label: 'Lấy hiệu hai SE riêng', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Độ bất định của một hiệu không trừ nhau. Với hai mẫu độc lập phải cộng hai phương sai rồi lấy căn.' }
            ],
            explanation: 'Kiểm định H₀: p₁ = p₂ dùng pooled SE, còn dựng KTC cho (p₂ − p₁) dùng unpooled SE.'
          }
        },
        navigate: {
          intuition: 'Để so sánh hai nhóm, hãy dựng trực tiếp một KTC cho HIỆU (μ₁ − μ₂ hoặc p₂ − p₁) thay vì nhìn xem 2 KTC riêng có chạm nhau không.',
          definition: 'KTC hiệu hai tỷ lệ: (p̂₂ − p̂₁) ± z*·√(p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂). KTC hiệu hai trung bình độc lập (Welch): (x̄₁−x̄₂) ± t*·√(s₁²/n₁ + s₂²/n₂).',
          symbols: ['Δ = p₂ − p₁ (đơn vị: điểm phần trăm — percentage points)'],
          assumptions: ['Hai nhóm phải độc lập; nếu cùng đối tượng phải dùng KTC ghép cặp trên hiệu Dᵢ.'],
          derivationSteps: ['p̂₁ = 0,20; p̂₂ = 0,27; SE = √(0,0008 + 0,0009855) ≈ 0,04226 ⇒ 0,07 ± 1,96×0,04226.'],
          counterexample: 'Hai KTC 95% riêng hơi chồng lấn nhau đôi khi VẪN có thể khác biệt có ý nghĩa thống kê ở mức 5% — luôn tính KTC cho hiệu!',
          keyFormulas: ['(\\hat{p}_2 - \\hat{p}_1) \\pm z_{\\alpha/2}\\sqrt{\\frac{\\hat{p}_1(1-\\hat{p}_1)}{n_1} + \\frac{\\hat{p}_2(1-\\hat{p}_2)}{n_2}}'],
          workedExample: {
            title: 'Bài mẫu (I do): A = 40/200 vs B = 54/200',
            steps: ['Δ = 0,27 − 0,20 = +0,07 (+7 đpt).', 'CI 95% = [−0,0128; +0,1528] (chứa 0).']
          },
          guidedCheck: {
            id: 'n64-guided',
            prompt: 'Bài cùng làm (We do): KTC 95% cho hiệu (μ_A − μ_B) là [−4,5; −1,2] ms. Kết luận nào đúng?',
            neutralHints: ['Cả hai đầu mút đều âm ⇒ μ_A − μ_B < 0.'],
            options: [
              { id: 'n64-1', label: 'Khoảng hoàn toàn âm (không chứa 0): có bằng chứng ở mức 95% rằng μ_A nhỏ hơn μ_B', isCorrect: true },
              { id: 'n64-2', label: 'μ_A lớn hơn μ_B', isCorrect: false, misconceptionId: 'misread-ci', why: 'Ngược dấu: hiệu được định nghĩa là μ_A − μ_B, cả khoảng đều âm nghĩa là μ_A < μ_B.' },
              { id: 'n64-3', label: 'Chưa có khác biệt vì số âm', isCorrect: false, misconceptionId: 'misread-ci', why: 'Chưa có khác biệt khi khoảng CHỨA số 0; ở đây cả hai đầu mút đều âm (không chứa 0) nên có khác biệt rõ.' }
            ],
            explanation: 'μ_A − μ_B < 0 nghĩa là trung bình nhóm A thấp hơn nhóm B.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's64-case', variantId: 'v1',
            prompt: 'Nếu giữ nguyên tỷ lệ 20% vs 27% nhưng tăng cỡ mẫu mỗi nhóm từ 200 lên 800 (gấp 4 lần), biên sai số của CI hiệu sẽ:',
            neutralHints: ['n tăng 4 lần ⇒ SE giảm 2 lần.'],
            options: [
              { id: 's64-1', label: 'Giảm một nửa còn ±4,14%, khi đó CI 95% = [+2,86%; +11,14%] không còn chứa 0', isCorrect: true },
              { id: 's64-2', label: 'Giữ nguyên ±8,28%', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's64-3', label: 'Tăng gấp đôi', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Cỡ mẫu lớn hơn giúp thu hẹp biên sai số để phát hiện hiệu ứng +7 đpt.'
          },
          transferQuestion: {
            id: 's64-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: KTC 95% cho hiệu thời gian phản hồi (Mới − Cũ) là [−12 ms; +2 ms]. Kết luận hợp lý nhất:',
            options: [
              { id: 's64t-1', label: 'Chưa đủ bằng chứng ở mức 95% để kết luận mô hình mới nhanh hơn vì khoảng chứa 0 (nhưng cũng không chứng minh hai mô hình bằng nhau)', isCorrect: true },
              { id: 's64t-2', label: 'Chứng minh hai mô hình có tốc độ bằng nhau tuyệt đối', isCorrect: false, misconceptionId: 'accept-h0-fallacy' },
              { id: 's64t-3', label: 'Mô hình mới chắc chắn nhanh hơn 12 ms', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'Khoảng chứa 0 cho thấy chưa loại trừ khả năng chênh lệch bằng 0.'
          },
          freshVariant: {
            id: 's64-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Tỷ lệ hoàn thành tăng từ 20% lên 27%. Mức tăng này là:',
            options: [
              { id: 's64t2-1', label: '+7 điểm phần trăm (hoặc +35% tương đối)', isCorrect: true },
              { id: 's64t2-2', label: '+7% tương đối', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's64t2-3', label: '+35 điểm phần trăm', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'Hiệu tuyệt đối là 7 điểm phần trăm (pp); tỷ lệ tương đối là 7/20 = +35%.'
          }
        }
      },
      {
        id: 'ch06-sample-size', code: '6.5', chapterId: 6, durationMin: 9,
        title: 'Xác định cỡ mẫu tối thiểu n theo sai số biên e',
        objectiveId: 'ch6.sample-size',
        objectiveText: 'Tính cỡ mẫu n = ceil((z*σ/e)²) cho trung bình và n = ceil(z*²p(1−p)/e²) cho tỷ lệ (dùng p = 0,5 khi chưa có ước lượng sơ bộ).',
        prerequisiteIds: ['ch6.mean-ci', 'ch6.proportion-ci'], dataStatus: 'synthetic',
        dataNote: 'Bài toán lập kế hoạch thu mẫu với σ = 12, e = 2 (n = 139) và tỷ lệ e = 5% (n = 385).',
        refPages: { start: 5, end: 6 },
        locate: {
          scenario: 'Trước khi khảo sát sinh viên, nhóm cần sai số biên e ≤ ±5% ở độ tin cậy 95% nhưng chưa biết trước tỷ lệ p.',
          decisionQuestion: 'Cần khảo sát tối thiểu bao nhiêu sinh viên, và vì sao luôn phải làm tròn LÊN (ceil)?',
          predictionPrompt: 'Dự đoán: Với e = 0,05, độ tin cậy 95% (z* ≈ 1,96) và chưa biết p (dùng p = 0,5 bảo thủ), n tối thiểu là:',
          predictionOptions: [
            { id: 'p65-a', label: 'ceil(384,16) = 385 sinh viên', isCorrect: true },
            { id: 'p65-b', label: '384 sinh viên (làm tròn gần nhất)', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p65-c', label: '100 sinh viên', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'n ≥ 1,96² × 0,25 / 0,05² = 384,16 ⇒ phải làm tròn LÊN thành 385 để đảm bảo sai số ≤ 5%!'
        },
        explore: {
          widget: 'sample-size-lab',
          preset: { margin: 2, sigma: 12, confidence: 0.95 },
          intro: 'Thay đổi sai số biên e trên công cụ cỡ mẫu: giảm e đi 2 lần làm chi phí lấy mẫu tăng gấp 4 lần (quan hệ bậc hai 1/e²).',
          check: {
            id: 'e65-check',
            prompt: 'Với σ = 12 ms, muốn sai số biên e ≤ 2 ms ở độ tin cậy 95% (z* ≈ 1,96), cỡ mẫu tối thiểu là:',
            options: [
              { id: 'e65-1', label: 'ceil((1,96 × 12 / 2)²) = ceil(138,3) = 139', isCorrect: true },
              { id: 'e65-2', label: '138', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'n = 138 chưa đạt e ≤ 2 ms vì giá trị cần là 138,2976. Cỡ mẫu tối thiểu phải làm tròn lên.' },
              { id: 'e65-3', label: '12', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: '12 là độ lệch chuẩn σ, không phải cỡ mẫu. Thay vào n ≥ (z* σ / e)².' }
            ],
            explanation: '(1,96 × 6)² = 138,2976 ⇒ làm tròn lên thành 139.'
          }
        },
        navigate: {
          intuition: 'Giải ngược bất đẳng thức z*·SE ≤ e theo n ta được công thức cỡ mẫu; luôn lấy số nguyên trần (ceil) để không vi phạm ngưỡng sai số.',
          definition: 'Trung bình: n = ⌈(z_{α/2}·σ / e)²⌉. Tỷ lệ: n = ⌈z_{α/2}²·p(1−p) / e²⌉ (khi chưa biết p, chọn p = 0,5 vì p(1−p) đạt cực đại 0,25).',
          symbols: ['e: bán độ rộng khoảng tin cậy (sai số biên)', '⌈·⌉: hàm làm tròn lên'],
          assumptions: ['Chú ý e là NỬA độ rộng khoảng tin cậy (không phải toàn bộ độ rộng 2e).'],
          derivationSteps: ['z*·σ/√n ≤ e ⇔ √n ≥ z*·σ/e ⇔ n ≥ (z*·σ/e)².'],
          counterexample: 'Nếu đề yêu cầu “toàn bộ độ rộng khoảng ≤ 4” thì sai số biên e = 4/2 = 2, KHÔNG thay e = 4!',
          keyFormulas: ['n = \\left\\lceil \\left(\\frac{z_{\\alpha/2}\\,\\sigma}{e}\\right)^2 \\right\\rceil,\\qquad n = \\left\\lceil \\frac{z_{\\alpha/2}^2\\,p(1-p)}{e^2} \\right\\rceil'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính n cho tỷ lệ (e = 0,05, độ tin cậy 95%)',
            steps: ['Chưa biết p → lấy p = 0,5 ⇒ p(1−p) = 0,25.', 'n = ⌈1,96² × 0,25 / 0,05²⌉ = ⌈384,16⌉ = 385.']
          },
          guidedCheck: {
            id: 'n65-guided',
            prompt: 'Bài cùng làm (We do): Tại sao khi chưa biết p người ta chọn p = 0,5 để tính cỡ mẫu?',
            neutralHints: ['Xét giá trị lớn nhất của hàm f(p) = p(1−p) trên [0, 1].'],
            options: [
              { id: 'n65-1', label: 'Vì p(1−p) đạt cực đại = 0,25 tại p = 0,5, cho cỡ mẫu an toàn (bảo thủ) nhất', isCorrect: true },
              { id: 'n65-2', label: 'Vì mọi tỷ lệ ngoài đời đều bằng 50%', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'Chọn p = 0,5 không khẳng định tỷ lệ thật là 50%. Đó là giá trị làm p(1 − p) lớn nhất nên cỡ mẫu đủ cho mọi p.' },
              { id: 'n65-3', label: 'Để làm cỡ mẫu nhỏ nhất có thể', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: 'Ngược lại: p = 0,5 cho cỡ mẫu lớn nhất, vì p(1 − p) đạt cực đại 0,25.' }
            ],
            explanation: 'p(1−p) ≤ 0,25 với mọi p ∈ [0, 1] nên chọn p = 0,5 đảm bảo đủ mẫu trong trường hợp bất định lớn nhất.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's65-case', variantId: 'v1',
            prompt: 'Nếu muốn giảm sai số biên khảo sát từ ±5% xuống ±2,5% (giảm một nửa), cỡ mẫu tối thiểu từ 385 sẽ tăng lên:',
            neutralHints: ['e giảm 2 lần ⇒ 1/e² tăng 4 lần.'],
            options: [
              { id: 's65-1', label: 'Gấp 4 lần (≈ 1.537 sinh viên)', isCorrect: true },
              { id: 's65-2', label: 'Gấp 2 lần (770 sinh viên)', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's65-3', label: 'Giữ nguyên 385', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Chi phí cỡ mẫu tăng theo bình phương độ chính xác yêu cầu.'
          },
          transferQuestion: {
            id: 's65-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Muốn ước lượng trung bình điểm thi (σ = 1,2) với toàn bộ độ rộng khoảng tin cậy 95% KHÔNG VƯỢT QUÁ 0,8 điểm (tức e = 0,4). Cỡ mẫu tối thiểu là:',
            options: [
              { id: 's65t-1', label: '⌈(1,96 × 1,2 / 0,4)²⌉ = ⌈34,57⌉ = 35', isCorrect: true },
              { id: 's65t-2', label: '⌈(1,96 × 1,2 / 0,8)²⌉ = 9', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's65t-3', label: '34', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Toàn bộ độ rộng = 2e = 0,8 ⇒ e = 0,4 ⇒ (1,96 × 3)² = 34,57 ⇒ n = 35.'
          },
          freshVariant: {
            id: 's65-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Biết sơ bộ tỷ lệ lỗi p ≈ 0,10, muốn e = 0,03 ở mức tin cậy 95% (z* ≈ 1,96). Cỡ mẫu tối thiểu là:',
            options: [
              { id: 's65t2-1', label: '⌈1,96² × 0,09 / 0,0009⌉ = ⌈384,16⌉ = 385', isCorrect: true },
              { id: 's65t2-2', label: '⌈1,96² × 0,25 / 0,0009⌉ = 1068', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's65t2-3', label: '100', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: '0,10×0,90 = 0,09; 0,09 / 0,0009 = 100 ⇒ 1,96² × 100 = 384,16 ⇒ 385.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch06-checkpoint',
      title: 'Checkpoint tổng hợp Chương 6 (KTC Z/t, Tỷ lệ, Hiệu & Cỡ mẫu)',
      items: [
        {
          id: 'cp6-q1', variantId: 'v1', objectiveId: 'ch6.mean-ci', isTransfer: true,
          prompt: 'Đo n = 20 yêu cầu AI (chưa biết σ, gần chuẩn): x̄ = 84 ms, s = 12 ms (t*₀,₀₂₅,₁₉ ≈ 2,093). KTC 95% cho μ là:',
          options: [
            { id: 'cp6-1a', label: '[78,38; 89,62] ms', isCorrect: true },
            { id: 'cp6-1b', label: '[78,74; 89,26] ms (dùng Z)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
            { id: 'cp6-1c', label: '[82,74; 85,26] ms (chia s cho n)', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          explanation: 'SE = 12/√20 ≈ 2,683 ⇒ ME = 2,093 × 2,683 ≈ 5,62 ⇒ [78,38; 89,62] ms.'
        },
        {
          id: 'cp6-q2', variantId: 'v1', objectiveId: 'ch6.sample-size', isTransfer: true,
          prompt: 'Tính cỡ mẫu tối thiểu ước lượng trung bình với σ = 12, e = 2, độ tin cậy 95%:',
          options: [
            { id: 'cp6-2a', label: '139', isCorrect: true },
            { id: 'cp6-2b', label: '138', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'cp6-2c', label: '35', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          explanation: '⌈(1,96 × 12 / 2)²⌉ = ⌈138,3⌉ = 139.'
        },
        {
          id: 'cp6-q3', variantId: 'v1', objectiveId: 'ch6.proportion-ci', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Khảo sát n = 100 người dùng thấy x = 64 người hài lòng. Tính sai số chuẩn SE(p̂) = √(p̂(1−p̂)/n):',
          answer: 0.048, tolerance: 0.002, placeholder: 'Nhập số thập phân hoặc %', misconceptionId: 'sampling-vs-data-spread',
          explanation: 'p̂ = 0,64 ⇒ SE = √(0,64 × 0,36 / 100) = √(0,2304 / 100) = 0,48 / 10 = 0,048.'
        },
        {
          id: 'cp6-q4', variantId: 'v1', objectiveId: 'ch6.mean-ci', isTransfer: true,
          prompt: 'Chọn phương pháp: Mẫu n = 18 quan sát từ tổng thể gần chuẩn, CHƯA biết σ, chỉ có s từ mẫu. Nên dùng phân phối nào để lập KTC 95% cho μ?',
          options: [
            { id: 'cp6-4a', label: 'Student t với bậc tự do df = 17', isCorrect: true },
            { id: 'cp6-4b', label: 'Chuẩn tắc Z (z* = 1,96)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Z dùng khi σ đã biết. Ở đây chỉ có s ước lượng từ 18 quan sát nên phải tính thêm độ bất định đó bằng Student t.' },
            { id: 'cp6-4c', label: 'Student t với bậc tự do df = 18', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Một bậc tự do đã dùng để ước lượng x̄, nên df = n − 1 = 17.' }
          ],
          explanation: 'Chưa biết σ ⇒ dùng Student t với df = n − 1 = 17.'
        },
        {
          id: 'cp6-q5', variantId: 'v1', objectiveId: 'ch6.proportion-ci', isTransfer: true,
          prompt: 'Kiểm tra điều kiện biên: Thử nghiệm n = 12 mẫu thấy x = 0 lỗi (p̂ = 0). Vì sao không dùng KTC Wald p̂ ± z*√(p̂(1−p̂)/n)?',
          options: [
            { id: 'cp6-5a', label: 'Vì SE = 0 cho khoảng [0; 0] vô lý, vi phạm điều kiện x ≥ 5 và n − x ≥ 5 của xấp xỉ chuẩn Wald', isCorrect: true },
            { id: 'cp6-5b', label: 'Vì khi x = 0 thì tỷ lệ lỗi thực tế chắc chắn bằng 0%', isCorrect: false, misconceptionId: 'misread-ci', why: 'Không thấy lỗi trong 12 lần thử chưa cho phép kết luận tỷ lệ lỗi thật bằng 0%.' },
            { id: 'cp6-5c', label: 'Vì phải đổi sang dùng Z = 2,58', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Đổi Z = 1,96 thành 2,58 vẫn cho độ rộng 0, vì p̂(1 − p̂) = 0.' }
          ],
          explanation: 'Tại biên x = 0 hoặc x = n, công thức Wald sụp đổ thành độ rộng 0.'
        },
        {
          id: 'cp6-q6', variantId: 'v1', objectiveId: 'ch6.sample-size', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Muốn ước lượng tỷ lệ tổng thể (chưa biết p, dùng mức bảo thủ p = 0,5) với sai số biên e = 0,05 ở độ tin cậy 95% (z* ≈ 1,96). Nhập cỡ mẫu tối thiểu (làm tròn lên):',
          answer: 385, tolerance: 1, placeholder: 'Nhập số nguyên', misconceptionId: 'wrong-df-n',
          explanation: '⌈1,96² × 0,25 / 0,05²⌉ = ⌈384,16⌉ = 385.'
        },
        {
          id: 'cp6-q7', variantId: 'v1', objectiveId: 'ch6.point-estimate', isTransfer: true, kind: 'numeric',
          prompt: 'Dữ liệu giả lập: mô hình đúng 320 trên 400 ảnh độc lập. Tính sai số chuẩn ước lượng của p̂:',
          answer: 0.02, tolerance: 0.001, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'sampling-vs-data-spread',
          explanation: 'p̂ = 0,8 nên SE = √(0,8 × 0,2 / 400) = 0,02. Đây là độ dao động của p̂, không phải tỷ lệ lỗi.'
        },
        {
          id: 'cp6-q8', variantId: 'v1', objectiveId: 'ch6.difference-ci', isTransfer: true, kind: 'numeric',
          prompt: 'Dữ liệu giả lập: hai mẫu độc lập, mỗi mẫu n = 50, độ lệch chuẩn mỗi mẫu 1 giây. Tính sai số chuẩn của hiệu hai trung bình (giây):',
          answer: 0.2, tolerance: 0.001, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'paired-vs-independent',
          explanation: 'SE = √(1²/50 + 1²/50) = √0,04 = 0,2 giây. Cộng phương sai, không cộng sai số chuẩn.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'KTC cho μ: biết σ → Z; chưa biết σ → Student t với df = n − 1.',
        'KTC cho tỷ lệ p: kiểm tra x ≥ 5 và n−x ≥ 5 → p̂ ± z*√(p̂(1−p̂)/n).',
        'KTC hiệu hai tỷ lệ → dùng SE không gộp (unpooled).',
        'Tìm cỡ mẫu n → luôn làm tròn LÊN (ceil); nhớ e là nửa độ rộng khoảng.'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH06: Ước lượng khoảng tin cậy 95% cho 16 gói cà phê',
        prompt: 'Cân ngẫu nhiên 16 gói cà phê (giả sử khối lượng gần chuẩn, chưa biết σ) thu được x̄ = 248,625 g, s = 0,8315 g. Dựng KTC 95% cho μ và diễn giải.',
        solutionSteps: [
          'Chưa biết σ, n = 16 ⇒ dùng Student t với df = 15, t_{0,025; 15} = 2,1315.',
          'SE = 0,8315 / √16 = 0,2079 g; ME = 2,1315 × 0,2079 = 0,443 g.',
          'CI 95% = [248,18; 249,07] g.',
          'Diễn giải: quy trình ước lượng 95% cho khoảng [248,18; 249,07] g không chứa định mức 250 g.'
        ]
      }
    }
  },

  7: {
    chapterId: 7,
    code: 'CH07',
    title: 'Kiểm định giả thuyết',
    coreQuestion: 'Khi dữ liệu mẫu lệch khỏi kỳ vọng, bằng chứng có đủ mạnh để bác bỏ H₀ hay chỉ là nhiễu ngẫu nhiên?',
    legacyLessonId: 'ch07-coffee-hypothesis',
    aiConnection: {
      problem: 'Kiểm định cải tiến mô hình AI (paired t-test trên cùng tập test) và thử nghiệm A/B trực tuyến hai tỷ lệ.',
      mathObject: 'Giả thuyết H₀/H₁, sai lầm loại I/II, p-value, kiểm định 1–2 trung bình, 1–2 tỷ lệ.',
      limit: 'p-value KHÔNG phải xác suất H₀ đúng; không bác bỏ H₀ KHÔNG chứng minh H₀ đúng; ý nghĩa thống kê khác ý nghĩa thực tiễn.'
    },
    reference: { materialId: 'mat-7-1', file: 'assets/materials/chuong-7.pdf', physicalPages: 7, printedRange: '34–40' },
    lessons: [
      {
        id: 'ch07-hypothesis-logic', code: '7.1', chapterId: 7, durationMin: 10,
        title: 'Logic kiểm định H₀/H₁, sai lầm loại I/II và ý nghĩa của p-value',
        objectiveId: 'ch7.logic',
        objectiveText: 'Thiết lập đúng cặp giả thuyết H₀/H₁ trước khi xem dữ liệu, phân biệt sai lầm loại I (α), loại II (β) và diễn giải đúng p-value.',
        prerequisiteIds: ['ch6.mean-ci'], dataStatus: 'demo',
        dataNote: 'Thiết lập giả thuyết cho dây chuyền cà phê 250 g trước khi chạy số liệu.',
        refPages: { start: 1, end: 2 },
        locate: {
          scenario: 'Dây chuyền cam kết trung bình μ₀ = 250 g. Khách hàng phản ánh gói bị đóng THIẾU.',
          decisionQuestion: 'Phải đặt cặp giả thuyết H₀, H₁ như thế nào trước khi nhìn số liệu, và sai lầm loại I ở đây gây hậu quả gì?',
          predictionPrompt: 'Dự đoán: Cặp giả thuyết đúng cho câu hỏi “máy có đang đóng THIẾU không?” là:',
          predictionOptions: [
            { id: 'p71-a', label: 'H₀: μ = 250 g và H₁: μ < 250 g (kiểm định 1 phía trái)', isCorrect: true },
            { id: 'p71-b', label: 'H₀: μ < 250 g và H₁: μ = 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' },
            { id: 'p71-c', label: 'H₀: x̄ = 250 g và H₁: x̄ < 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' }
          ],
          predictionReveal: 'H₀ luôn gắn dấu bằng (=) về tham số tổng thể μ; H₁ mang dấu câu hỏi nghiên cứu (< 250 g). Sai lầm loại I (α) là dừng máy kiểm tra oan khi máy vẫn đóng đủ 250 g.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'pages/student/student-hypothesis-test.html?ds=ds-quality&mu0=250&tail=left&alpha=0.05&lesson=ch07-hypothesis-logic',
          toolLabel: 'Mở công cụ Kiểm định giả thuyết (xem miền bác bỏ α)',
          intro: 'Mở công cụ Kiểm định, đổi mức ý nghĩa α giữa 0,01 – 0,05 – 0,10 và đổi hướng kiểm định để thấy miền bác bỏ tô màu thay đổi.',
          check: {
            id: 'e71-check',
            prompt: 'Phát biểu nào diễn giải ĐÚNG ý nghĩa của p-value = 0,02?',
            options: [
              { id: 'e71-1', label: 'Nếu H₀ thực sự đúng, xác suất gặp mẫu lệch ít nhất bằng mẫu hiện tại là 2%', isCorrect: true },
              { id: 'e71-2', label: 'Xác suất để H₀ đúng là 2%', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'p-value được tính trên giả định H₀ đang ĐÚNG, không phải xác suất hậu nghiệm P(H₀ đúng | dữ liệu).' },
              { id: 'e71-3', label: 'Xác suất để H₁ đúng là 98%', isCorrect: false, misconceptionId: 'misread-pvalue', why: '1 − p = 0,98 không phải P(H₁ đúng); muốn tính xác suất H₀ hay H₁ cần định lý Bayes kèm tiên nghiệm P(H₀).' }
            ],
            explanation: 'p-value luôn là xác suất có điều kiện P(dữ liệu cực đoan ≥ quan sát | H₀ đúng).'
          }
        },
        navigate: {
          intuition: 'Kiểm định giả thuyết giống phiên tòa: giả định “vô tội” (H₀), chỉ kết luận ngược lại khi bằng chứng dưới H₀ quá hiếm gặp (p-value ≤ α).',
          definition: 'p-value là xác suất (tính dưới mô hình H₀) để thống kê kiểm định nhận giá trị cực đoan bằng hoặc hơn mức quan sát theo hướng đối thuyết H₁ đã ấn định trước. Mức ý nghĩa α là CẬN TRÊN của xác suất sai lầm loại I (P(bác bỏ H₀ | H₀ đúng) ≤ α). Sai lầm loại II β = P(không bác bỏ H₀ | H₁ đúng tại một giá trị cụ thể θ₁) và Lực kiểm định Power = 1 − β.',
          symbols: ['H₀: giả thuyết gốc', 'H₁: đối thuyết', 'α: cận trên mức ý nghĩa loại I', 'β(θ₁): sai lầm loại II tại θ₁ cụ thể'],
          assumptions: [
            'Phải ấn định H₀, hướng H₁ (1 phía hay 2 phía) và cận trên α TRƯỚC khi xem dữ liệu (tránh p-hacking).',
            'Sai lầm loại II (β) phụ thuộc vào một giá trị thay thế cụ thể (ví dụ μ₁) và cỡ mẫu n; p-value 2 phía không phải lúc nào cũng bằng 2 × p-value 1 phía (chỉ đúng khi phân phối đối xứng).'
          ],
          derivationSteps: [
            'Quy tắc quyết định: nếu p-value ≤ α ⇒ Bác bỏ H₀; nếu p-value > α ⇒ Chưa đủ bằng chứng bác bỏ H₀ (KHÔNG kết luận “H₀ đúng”).',
            'Với kiểm định rời rạc (ví dụ tung xu n = 5, H₀: p = 0,5, H₁: p > 0,5, α = 0,05): miền bác bỏ X = 5 có P(X=5|H₀) = 1/32 = 0,03125 ≤ 0,05 — minh họa α là cận trên.'
          ],
          counterexample: 'Nhìn thấy x̄ < 250 rồi mới đổi từ 2 phía sang 1 phía trái làm giảm giả tạo p-value — vi phạm nguyên tắc kiểm định! Đồng thời không được đọc p = 0,03 thành “xác suất H₀ đúng là 3%”.',
          keyFormulas: ['P(\\text{Bác bỏ } H_0 \\mid H_0\\text{ đúng}) \\le \\alpha,\\qquad \\text{Power}(\\theta_1) = 1 - \\beta(\\theta_1)'],
          workedExample: {
            title: 'Bài mẫu (I do): Phân tích 2 loại sai lầm ở dây chuyền cà phê',
            steps: [
              'Sai lầm loại I: Máy đóng đúng 250 g nhưng mẫu ngẫu nhiên nhẹ → dừng máy sửa oan (tốn chi phí dừng dây chuyền).',
              'Sai lầm loại II: Máy thật sự đóng thiếu nhưng mẫu chưa đủ rõ → tiếp tục bán hàng thiếu cân (mất uy tín / vi phạm luật).',
              'Một p-value cụ thể: tung xu 10 lần được 9 ngửa, H₀: p = 0,5, H₁: p > 0,5 ⇒ p-value = P(X ≥ 9) = (10 + 1)/1024 ≈ 0,011.'
            ]
          },
          guidedCheck: {
            id: 'n71-guided',
            prompt: 'Bài cùng làm (We do): Nếu giữ nguyên n nhưng giảm α từ 0,05 xuống 0,01 (khắt khe hơn), sai lầm loại II (β) thường:',
            neutralHints: ['Khó bác bỏ H₀ hơn thì khả năng bỏ sót H₁ thật thay đổi thế nào?'],
            options: [
              { id: 'n71-1', label: 'Tăng lên (đánh đổi giữa α và β; muốn giảm cả hai phải tăng cỡ mẫu n)', isCorrect: true },
              { id: 'n71-2', label: 'Giảm theo xuống 0,01', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Giảm α làm vùng bác bỏ thu hẹp, nên tỷ lệ bỏ sót H₁ (sai lầm loại II β) phải TĂNG chứ không giảm.' },
              { id: 'n71-3', label: 'Bằng 0', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Với cỡ mẫu n hữu hạn, β chỉ tiến về 0 khi n rất lớn hoặc hiệu ứng cực lớn; siết α xuống 0,01 càng đẩy β cao hơn.' }
            ],
            explanation: 'Với n cố định, giảm α làm tăng β (giảm Power).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's71-case', variantId: 'v1',
            prompt: 'Khi kết quả kiểm định cho p-value = 0,24 > α = 0,05, cách viết kết luận nào đúng?',
            neutralHints: ['Không bác bỏ H₀ khác với chứng minh H₀ đúng.'],
            options: [
              { id: 's71-1', label: 'Ở mức ý nghĩa α = 0,05, chưa đủ bằng chứng thống kê để bác bỏ H₀', isCorrect: true },
              { id: 's71-2', label: 'Chấp nhận và chứng minh H₀ đúng 100%', isCorrect: false, misconceptionId: 'accept-h0-fallacy' },
              { id: 's71-3', label: 'H₀ có 24% khả năng đúng', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Thiếu bằng chứng chống lại H₀ không chứng minh H₀ tuyệt đối đúng.'
          },
          transferQuestion: {
            id: 's71-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Một kỹ sư muốn kiểm tra xem phiên bản mô hình AI mới có THAY ĐỔI thời gian phản hồi (có thể nhanh hơn hoặc chậm hơn) so với 100 ms không. Phải đặt H₁ là:',
            options: [
              { id: 's71t-1', label: 'H₁: μ ≠ 100 ms (kiểm định hai phía)', isCorrect: true },
              { id: 's71t-2', label: 'H₁: μ < 100 ms (chọn một phía cho dễ có p nhỏ)', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's71t-3', label: 'H₁: x̄ ≠ 100 ms', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Câu hỏi “thay đổi” (khác 100 ms) bắt buộc dùng kiểm định hai phía.'
          },
          freshVariant: {
            id: 's71-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một kiểm định cho p-value = 0,03. Quyết định ở α = 0,05 và α = 0,01 lần lượt là:',
            options: [
              { id: 's71t2-1', label: 'Bác bỏ H₀ ở α = 0,05; chưa đủ bằng chứng bác bỏ ở α = 0,01', isCorrect: true },
              { id: 's71t2-2', label: 'Bác bỏ ở cả hai mức', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's71t2-3', label: 'Không bác bỏ ở cả hai mức', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: '0,01 < 0,03 ≤ 0,05.'
          }
        }
      },
      {
        id: 'ch07-one-mean', code: '7.2', chapterId: 7, durationMin: 12,
        title: 'Kiểm định một trung bình (Z/t) & quyết định 16 gói cà phê',
        objectiveId: 'ch7.one-mean',
        objectiveText: 'Thực hiện đủ 5 bước kiểm định t một mẫu trên ds-quality và bài chuyển giao không bác bỏ H₀ (dây chuyền B).',
        prerequisiteIds: ['ch7.logic', 'ch6.mean-ci'], dataStatus: 'demo',
        dataNote: 'Hành trình vàng 4/4: ds-quality (t ≈ −6,615, df = 15, p < 0,0001) + dây chuyền B không bác bỏ (p ≈ 0,315).',
        refPages: { start: 2, end: 4 },
        locate: {
          scenario: '16 gói cà phê (ds-quality) có x̄ = 248,625 g, s = 0,8315 g, H₀: μ = 250, H₁: μ < 250, α = 0,05.',
          decisionQuestion: 'Thống kê t ≈ −6,615 và p < 0,0001 cho phép ta kết luận chính xác điều gì — và KHÔNG được kết luận điều gì?',
          predictionPrompt: 'Dự đoán: Với t ≈ −6,615 (df = 15, 1 phía trái), p-value nằm ở mức nào?',
          predictionOptions: [
            { id: 'p72-a', label: 'p < 0,0001 ⇒ Bác bỏ H₀ (có bằng chứng trung bình μ < 250 g)', isCorrect: true },
            { id: 'p72-b', label: 'p > 0,05 ⇒ Chưa đủ bằng chứng', isCorrect: false, misconceptionId: 'misread-pvalue' },
            { id: 'p72-c', label: 'Chứng minh 100% mọi gói cà phê đều nhẹ hơn 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' }
          ],
          predictionReveal: 'x̄ cách 250 g tới 6,61 sai số chuẩn ⇒ p ≈ 0,00000411 < 0,0001 ⇒ Bác bỏ H₀. Tuy nhiên chỉ kết luận về trung bình μ và đề xuất kiểm tra máy, không kết luận mọi gói đều thiếu!'
        },
        explore: {
          widget: 'coffee-ht-and-ab',
          preset: { htOnly: true },
          intro: 'Quan sát kết quả kiểm định động trên ds-quality và bấm mở trang Kiểm định giả thuyết để thử thay μ₀ = 249 g hoặc đổi dữ liệu.',
          check: {
            id: 'e72-check',
            prompt: 'Vì sao bài toán 16 gói cà phê dùng kiểm định Student t (df = 15) thay vì kiểm định Z?',
            options: [
              { id: 'e72-1', label: 'Vì chưa biết độ lệch chuẩn tổng thể σ nên phải ước lượng bằng s từ mẫu', isCorrect: true },
              { id: 'e72-2', label: 'Vì đây là kiểm định 1 phía trái', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Kiểm định Z cũng làm được một phía trái; lý do dùng Student t nằm ở chỗ chưa biết σ tổng thể.' },
              { id: 'e72-3', label: 'Vì t luôn lớn hơn Z', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Cùng dữ liệu thì giá trị thống kê t = (x̄−μ₀)/(s/√n) có cùng công thức tính; phân phối t có đuôi dày hơn để bù bất định khi thay σ bằng s.' }
            ],
            explanation: 'Tiêu chí cốt lõi phân biệt Z và t là đã biết σ tổng thể hay chưa.'
          }
        },
        navigate: {
          intuition: 'Thống kê t = (x̄ − μ₀)/(s/√n) đo khoảng cách từ trung bình mẫu tới giả thuyết μ₀ tính bằng đơn vị “sai số chuẩn”.',
          definition: 'Quy trình 5 bước: (1) H₀, H₁, α & giả định → (2) Chọn Z/t → (3) Tính thống kê & p-value → (4) So sánh với α → (5) Kết luận theo ngữ cảnh và giới hạn.',
          symbols: ['t = (x̄ − μ₀)/(s/√n)', 'df = n − 1'],
          assumptions: ['Mẫu độc lập, tổng thể gần chuẩn; kết luận phải nêu cả ý nghĩa thực tiễn (thiếu trung bình ~1,38 g/gói).'],
          derivationSteps: [
            'SE = 0,83146 / √16 = 0,20787 g.',
            't = (248,625 − 250) / 0,20787 = −6,6148 (df = 15).',
            'p-value (1 phía trái) ≈ 4,11 × 10⁻⁶ < 0,05 ⇒ Bác bỏ H₀.'
          ],
          counterexample: 'Ở dây chuyền B (n = 10, x̄ = 249,90 g, s = 0,636 g), t = −0,497, p = 0,315 > 0,05 ⇒ KHÔNG bác bỏ H₀!',
          keyFormulas: ['t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} \\sim t(n-1)'],
          workedExample: {
            title: 'Bài mẫu (I do): Kiểm định 5 bước trên 16 gói ds-quality',
            steps: [
              'B1: H₀: μ = 250, H₁: μ < 250, α = 0,05 (giả định mẫu độc lập, gần chuẩn).',
              'B2–3: Chưa biết σ ⇒ Student t (df = 15), t = −6,615, p < 0,0001.',
              'B4–5: Bác bỏ H₀; đề xuất hiệu chỉnh máy đóng gói và lấy mẫu xác nhận.'
            ]
          },
          guidedCheck: {
            id: 'n72-guided',
            prompt: 'Bài cùng làm (We do): Với n = 16, x̄ = 248,625, s = 0,8315, nếu kiểm định H₀: μ = 248,5 thì t bằng:',
            neutralHints: ['Tính (248,625 − 248,5) / 0,2079.'],
            options: [
              { id: 'n72-1', label: '+0,60 (không bác bỏ H₀)', isCorrect: true },
              { id: 'n72-2', label: '−6,61', isCorrect: false, misconceptionId: 'misread-pvalue', why: '−6,61 là khi so với μ₀ = 250 g; ở đây đề đổi giả thuyết sang μ₀ = 248,5 g (nhỏ hơn x̄ = 248,625 g) nên t dương nhỏ.' },
              { id: 'n72-3', label: '+6,61', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Tử số mới là 248,625 − 248,5 = +0,125 g, chia SE ≈ 0,2079 chỉ ra +0,60 chứ không tới 6,61.' }
            ],
            explanation: '+0,125 / 0,2079 ≈ +0,60, rất gần 0 nên chưa có bằng chứng bác bỏ.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's72-case', variantId: 'v1',
            prompt: 'Hành động kỹ thuật phù hợp nhất sau khi bác bỏ H₀ (p < 0,0001) trên mẫu 16 gói cà phê là:',
            neutralHints: ['Thống kê phát hiện bất thường, không tự thay thế kiểm tra kỹ thuật hiện trường.'],
            options: [
              { id: 's72-1', label: 'Kiểm tra/hiệu chỉnh cân định lượng của máy và lấy thêm mẫu xác nhận sau hiệu chỉnh', isCorrect: true },
              { id: 's72-2', label: 'Kết luận nguyên nhân chắc chắn do công nhân cố tình gian lận', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's72-3', label: 'Kết luận mọi gói cà phê đều thiếu đúng 1,375 g', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Kiểm định xác nhận sự lệch trung bình μ < 250 g, cần kiểm tra kỹ thuật để tìm nguyên nhân.'
          },
          transferQuestion: {
            id: 's72-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập (dây chuyền B): Cân n = 10 gói thu x̄ = 249,90 g, s ≈ 0,636 g. Kiểm định H₀: μ = 250, H₁: μ < 250 (α = 0,05) cho t ≈ −0,497, p ≈ 0,315. Kết luận đúng là:',
            options: [
              { id: 's72t-1', label: 'Chưa đủ bằng chứng bác bỏ H₀ (p = 0,315 > 0,05), nhưng không chứng minh μ chắc chắn bằng đúng 250 g', isCorrect: true },
              { id: 's72t-2', label: 'Chứng minh 100% dây chuyền B đóng đúng 250 g', isCorrect: false, misconceptionId: 'accept-h0-fallacy' },
              { id: 's72t-3', label: 'Bác bỏ H₀ vì x̄ < 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'p = 0,315 > 0,05 ⇒ chưa đủ bằng chứng bác bỏ H₀.'
          },
          freshVariant: {
            id: 's72-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Đo n = 9 lần chạy (gần chuẩn), x̄ = 106 ms, s = 9 ms. Kiểm định H₀: μ = 100 ms, H₁: μ > 100 ms. Tính thống kê t và df:',
            options: [
              { id: 's72t2-1', label: 't = (106 − 100)/(9/√9) = +2,00 với df = 8', isCorrect: true },
              { id: 's72t2-2', label: 't = +2,00 với df = 9', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's72t2-3', label: 't = +6,00 với df = 8', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'SE = 9/3 = 3 ⇒ t = 6/3 = +2,00, df = 9 − 1 = 8.'
          }
        }
      },
      {
        id: 'ch07-two-means', code: '7.3', chapterId: 7, durationMin: 10,
        title: 'Kiểm định hai trung bình (độc lập vs ghép cặp)',
        objectiveId: 'ch7.two-means',
        objectiveText: 'Chọn đúng kiểm định t ghép cặp trên hiệu Dᵢ = Xᵢ − Yᵢ vs kiểm định t hai mẫu độc lập (Welch/pooled).',
        prerequisiteIds: ['ch5.two-sample-diff', 'ch7.one-mean'], dataStatus: 'synthetic',
        dataNote: 'So sánh cải thiện thời gian chạy trên 5 bài test giống nhau: D = [1, 2, 3, 4, 5] ms (t ≈ 4,2426, df = 4).',
        refPages: { start: 4, end: 5 },
        locate: {
          scenario: 'Chạy 2 mô hình AI trên cùng 5 bài test chuẩn; chênh lệch thời gian (Cũ − Mới) là D = [1, 2, 3, 4, 5] ms.',
          decisionQuestion: 'Phải dùng kiểm định t ghép cặp (df = 4) hay hai mẫu độc lập (df = 8)?',
          predictionPrompt: 'Dự đoán: Với D = [1, 2, 3, 4, 5] (x̄_D = 3, s_D = √2,5 ≈ 1,581), thống kê t ghép cặp (H₀: μ_D = 0) bằng:',
          predictionOptions: [
            { id: 'p73-a', label: 't = 3 / (√2,5 / √5) = 3√2 ≈ 4,243 (df = 4)', isCorrect: true },
            { id: 'p73-b', label: 't = 4,243 (df = 8)', isCorrect: false, misconceptionId: 'paired-vs-independent' },
            { id: 'p73-c', label: 't = 3 / 1,581 ≈ 1,897', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'SE_D = √2,5 / √5 = 1/√2 ≈ 0,7071 ⇒ t = 3 / 0,7071 ≈ 4,2426 với df = n − 1 = 4.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-dashboard.html#detective',
          toolLabel: 'Thực hành so sánh 2 nhóm điểm trong Statistical Detective',
          intro: 'So sánh vụ án điểm 2 lớp độc lập (n₁ + n₂ − 2 = 28) với bài toán ghép cặp (df = n − 1).',
          check: {
            id: 'e73-check',
            prompt: 'Trong kiểm định hai mẫu ĐỘC LẬP, khi chưa chắc hai tổng thể có cùng phương sai σ₁² = σ₂², lựa chọn an toàn hơn là:',
            options: [
              { id: 'e73-1', label: 'Kiểm định Welch t (không giả định phương sai bằng nhau)', isCorrect: true },
              { id: 'e73-2', label: 'Luôn gộp phương sai (pooled t)', isCorrect: false, misconceptionId: 'paired-vs-independent', why: 'Gộp phương sai khi hai nhóm có phương sai thật rất khác nhau và cỡ mẫu lệch dễ làm sai lệch tỷ lệ báo động giả α.' },
              { id: 'e73-3', label: 'Dùng kiểm định ghép cặp', isCorrect: false, misconceptionId: 'paired-vs-independent', why: 'Hai mẫu độc lập đến từ các đối tượng khác nhau, không tồn tại cặp ghép tự nhiên để tính hiệu từng cặp.' }
            ],
            explanation: 'Pooled t chỉ nên dùng khi giả định phương sai bằng nhau hợp lý; Welch t an toàn hơn khi phương sai khác nhau.'
          }
        },
        navigate: {
          intuition: 'Ghép cặp biến 2 cột số thành 1 cột hiệu Dᵢ để loại nhiễu giữa từng bài test; hai mẫu độc lập so hai nhóm đối tượng tách biệt.',
          definition: 'Ghép cặp: t = x̄_D / (s_D/√n), df = n−1. Độc lập pooled (khi σ₁=σ₂): s_p² = ((n₁−1)s₁²+(n₂−1)s₂²)/(n₁+n₂−2), df = n₁+n₂−2. Độc lập Welch (không giả định phương sai bằng nhau): SE = √(s₁²/n₁ + s₂²/n₂), df theo Welch–Satterthwaite (tính tay có thể lấy an toàn min(n₁, n₂) − 1).',
          symbols: ['t_paired (df = n−1)', 's_p²: phương sai gộp'],
          assumptions: ['Kiểm tra cấu trúc dữ liệu trước khi chọn công thức: ghép cặp ≠ độc lập.'],
          derivationSteps: ['Với D = [1,2,3,4,5]: x̄_D = 3; Σ(Dᵢ−3)² = 10 ⇒ s_D² = 10/4 = 2,5 ⇒ t = 3 / √(2,5/5) = 3√2 ≈ 4,2426.'],
          counterexample: 'Lấy 2 lớp độc lập 15 và 15 SV rồi ghép bừa từng cặp SV số 1 với nhau là vô nghĩa!',
          keyFormulas: ['t_{\\text{paired}} = \\frac{\\bar{x}_D}{s_D/\\sqrt{n}},\\qquad t_{\\text{ind}} = \\frac{\\bar{x}_1 - \\bar{x}_2}{\\text{SE}}'],
          workedExample: {
            title: 'Bài mẫu (I do): Paired t trên D = [1, 2, 3, 4, 5]',
            steps: ['n = 5, df = 4, x̄_D = 3, s_D = 1,5811.', 't = 4,2426, p (2 phía) ≈ 0,0132 < 0,05 ⇒ bác bỏ H₀: μ_D = 0.']
          },
          guidedCheck: {
            id: 'n73-guided',
            prompt: 'Bài cùng làm (We do): So sánh điểm trung bình lớp 23CT1 (n₁ = 15) và lớp 23CT2 (n₂ = 15) bằng pooled t. Bậc tự do df bằng:',
            neutralHints: ['df = n₁ + n₂ − 2.'],
            options: [
              { id: 'n73-1', label: '15 + 15 − 2 = 28', isCorrect: true },
              { id: 'n73-2', label: '14', isCorrect: false, misconceptionId: 'paired-vs-independent', why: '14 = 15 − 1 là df của bài ghép cặp hoặc một mẫu. Hai lớp độc lập dùng n₁ + n₂ − 2.' },
              { id: 'n73-3', label: '30', isCorrect: false, misconceptionId: 'wrong-df-n', why: '30 là tổng số sinh viên. Đã ước lượng hai trung bình nên df = 30 − 2 = 28.' }
            ],
            explanation: 'Hai lớp độc lập dùng df = n₁ + n₂ − 2 = 28.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's73-case', variantId: 'v1',
            prompt: 'Nếu chạy 2 mô hình LLM trên cùng 40 câu hỏi benchmark, dùng kiểm định ghép cặp lợi hơn hai mẫu độc lập ở điểm nào?',
            neutralHints: ['Độ khó giữa các câu hỏi biến động rất lớn.'],
            options: [
              { id: 's73-1', label: 'Triệt tiêu độ khó khác nhau giữa từng câu hỏi nên SE nhỏ hơn và lực kiểm định (Power) cao hơn', isCorrect: true },
              { id: 's73-2', label: 'Cho bậc tự do lớn gấp đôi', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's73-3', label: 'Không cần kiểm tra giả định nào', isCorrect: false, misconceptionId: 'paired-vs-independent' }
            ],
            explanation: 'Ghép cặp loại bỏ phương sai giữa các câu hỏi.'
          },
          transferQuestion: {
            id: 's73-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Đo thời gian tải trang của 20 người dùng TRƯỚC và SAU khi nén ảnh (cùng 20 người). Chọn kiểm định đúng:',
            options: [
              { id: 's73t-1', label: 'Kiểm định t ghép cặp với df = 19', isCorrect: true },
              { id: 's73t-2', label: 'Kiểm định t hai mẫu độc lập với df = 38', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's73t-3', label: 'Kiểm định χ² phương sai', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
            ],
            explanation: 'Càng đo trước–sau trên cùng 20 đối tượng ⇒ ghép cặp, df = 19.'
          },
          freshVariant: {
            id: 's73-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Phân ngẫu nhiên 24 sinh viên vào nhóm A (12 SV) và nhóm B (12 SV) học 2 phương pháp khác nhau. Chọn kiểm định đúng:',
            options: [
              { id: 's73t2-1', label: 'Kiểm định t hai mẫu độc lập (Welch hoặc pooled nếu phương sai tương đương)', isCorrect: true },
              { id: 's73t2-2', label: 'Kiểm định t ghép cặp với df = 11', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's73t2-3', label: 'Kiểm định 1 mẫu', isCorrect: false, misconceptionId: 'paired-vs-independent' }
            ],
            explanation: 'Hai nhóm người hoàn toàn tách biệt ⇒ hai mẫu độc lập.'
          }
        }
      },
      {
        id: 'ch07-one-proportion', code: '7.4', chapterId: 7, durationMin: 8,
        title: 'Kiểm định một tỷ lệ tổng thể p',
        objectiveId: 'ch7.one-proportion',
        objectiveText: 'Tính thống kê Z = (p̂ − p₀)/√(p₀(1−p₀)/n) dùng SE theo p₀ (giả thuyết H₀), không dùng p̂.',
        prerequisiteIds: ['ch6.proportion-ci', 'ch7.logic'], dataStatus: 'synthetic',
        dataNote: 'SLA cam kết p₀ = 90%, đo 100 request chỉ đạt 85 (z ≈ −1,667, p 1 phía ≈ 0,0478).',
        refPages: { start: 5, end: 6 },
        locate: {
          scenario: 'SLA cam kết tối thiểu 90% request thành công (p₀ = 0,90). Kiểm tra n = 100 request độc lập thấy 85 thành công (p̂ = 0,85).',
          decisionQuestion: 'Ở mẫu số SE của thống kê Z, ta thay p₀ = 0,90 hay p̂ = 0,85?',
          predictionPrompt: 'Dự đoán: Kiểm định H₀: p = 0,90, H₁: p < 0,90 (α = 0,05) cho z và quyết định nào?',
          predictionOptions: [
            { id: 'p74-a', label: 'z = (0,85 − 0,90)/√(0,9×0,1/100) ≈ −1,667, p ≈ 0,0478 ≤ 0,05 ⇒ Bác bỏ H₀', isCorrect: true },
            { id: 'p74-b', label: 'z ≈ −1,40, không bác bỏ H₀', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p74-c', label: 'p-value > 0,50', isCorrect: false, misconceptionId: 'misread-pvalue' }
          ],
          predictionReveal: 'Dưới H₀, p = 0,90 nên SE₀ = √(0,9×0,1/100) = 0,03 ⇒ z = −0,05/0,03 ≈ −1,6667 ⇒ p 1 phía ≈ 0,0478.'
        },
        explore: {
          widget: 'proportion-ci-lab',
          preset: { x: 85, n: 100, confidence: 0.95 },
          intro: 'Đối chiếu tỷ lệ mẫu 85/100 với ngưỡng cam kết p₀ = 90%; kiểm tra điều kiện n·p₀ = 90 ≥ 5 và n(1−p₀) = 10 ≥ 5.',
          check: {
            id: 'e74-check',
            prompt: 'Tại sao kiểm định tỷ lệ dùng SE₀ = √(p₀(1−p₀)/n) thay vì √(p̂(1−p̂)/n)?',
            options: [
              { id: 'e74-1', label: 'Vì phân phối kiểm định được tính dưới giả định H₀: p = p₀ đang đúng', isCorrect: true },
              { id: 'e74-2', label: 'Vì p₀ luôn lớn hơn p̂', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'p₀ có thể nhỏ hơn p̂ (như khi kiểm lỗi vượt chuẩn 10% với p̂ = 15%); dùng p₀ là do giả định H₀ đang đúng.' },
              { id: 'e74-3', label: 'Vì p̂ không tính được phương sai', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'KTC ở Chương 6 vẫn dùng p̂(1−p̂)/n, nhưng khi kiểm định giả thuyết H₀ thì phải gán đúng phương sai theo p₀ của H₀.' }
            ],
            explanation: 'Trong kiểm định giả thuyết, mọi phân phối chuẩn hóa đều xây dựng dưới điều kiện H₀ đúng.'
          }
        },
        navigate: {
          intuition: 'Ta kiểm tra xem p̂ cách p₀ bao nhiêu lần sai số chuẩn kỳ vọng dưới H₀.',
          definition: 'z = (p̂ − p₀) / √(p₀(1−p₀)/n) khi n·p₀ ≥ 5 và n(1−p₀) ≥ 5.',
          symbols: ['p₀: tỷ lệ giả thuyết H₀', 'SE₀ = √(p₀(1−p₀)/n)'],
          assumptions: ['Cần 0 < p₀ < 1 và số thành công/thất bại kỳ vọng dưới H₀ ≥ 5.'],
          derivationSteps: ['SE₀ = √(0,09/100) = 0,03 ⇒ z = −0,05/0,03 = −1,6667 ⇒ Φ(−1,6667) ≈ 0,04779.'],
          counterexample: 'Với n = 10, p₀ = 0,90 thì n(1−p₀) = 1 < 5 ⇒ không được dùng xấp xỉ Z mà phải dùng kiểm định Nhị thức chính xác.',
          keyFormulas: ['z = \\frac{\\hat{p} - p_0}{\\sqrt{p_0(1-p_0)/n}}'],
          workedExample: {
            title: 'Bài mẫu (I do): SLA 90% với 85/100 thành công',
            steps: ['n·p₀ = 90 ≥ 5, n(1−p₀) = 10 ≥ 5.', 'z = −1,6667, p (1 phía trái) ≈ 0,0478 ≤ 0,05 ⇒ theo xấp xỉ Z thì bác bỏ H₀.', 'Lưu ý: p sát ngưỡng α. Tính bằng nhị thức chính xác, P(X ≤ 85 | n = 100, p = 0,9) ≈ 0,0726 > 0,05 ⇒ chưa bác bỏ. Khi p-value sát α phải kiểm tra lại bằng phép tính chính xác và nói rõ phương pháp trong kết luận.']
          },
          guidedCheck: {
            id: 'n74-guided',
            prompt: 'Bài cùng làm (We do): Nếu n = 100, x = 85 nhưng ta đặt kiểm định HAI PHÍA (H₁: p ≠ 0,90), p-value sẽ là:',
            neutralHints: ['Nhân đôi p-value một phía 0,0478.'],
            options: [
              { id: 'n74-1', label: '≈ 0,0956 (> 0,05 → chưa bác bỏ H₀ ở α = 0,05)', isCorrect: true },
              { id: 'n74-2', label: 'Vẫn là 0,0478', isCorrect: false, misconceptionId: 'misread-pvalue', why: '0,0478 chỉ là diện tích MỘT đuôi trái; kiểm định hai phía H₁: p ≠ 0,90 phải cộng cả đuôi phải đối xứng (≥ +1,667).' },
              { id: 'n74-3', label: '0,0239', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Từ 1 phía sang 2 phía phải NHÂN ĐÔI (2 × 0,0478 ≈ 0,0956), không phải chia đôi.' }
            ],
            explanation: '2 × 0,04779 ≈ 0,0956.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's74-case', variantId: 'v1',
            prompt: 'Nhìn sự khác biệt giữa p = 0,0478 (1 phía) và p = 0,0956 (2 phía), vì sao không được xem số liệu xong mới chọn kiểm định 1 phía?',
            neutralHints: ['Đổi hướng sau khi thấy dấu của (p̂ − p₀) làm tăng gấp đôi tỷ lệ báo động giả α.'],
            options: [
              { id: 's74-1', label: 'Sẽ làm sai lệch mức ý nghĩa α thực tế (p-hacking); hướng kiểm định phải xác định trước khi thu dữ liệu', isCorrect: true },
              { id: 's74-2', label: 'Không ảnh hưởng gì', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's74-3', label: 'Vì kiểm định 1 phía luôn sai', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Chọn tail sau khi xem dữ liệu là lỗi p-hacking kinh điển.'
          },
          transferQuestion: {
            id: 's74-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Kiểm tra đồng xu có cân đối không (H₀: p = 0,5, H₁: p ≠ 0,5) qua 100 lần tung thấy 60 mặt ngửa. Tính z:',
            options: [
              { id: 's74t-1', label: '(0,60 − 0,50) / √(0,25/100) = +2,00 (p 2 phía ≈ 0,0455)', isCorrect: true },
              { id: 's74t-2', label: '+1,00', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's74t-3', label: '+4,00', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'SE₀ = 0,5/10 = 0,05 ⇒ z = 0,10/0,05 = +2,00.'
          },
          freshVariant: {
            id: 's74-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: n = 200, p₀ = 0,5, thu được 100 thành công (p̂ = 0,5). Giá trị z và p-value hai phía là:',
            options: [
              { id: 's74t2-1', label: 'z = 0 và p-value = 1,0', isCorrect: true },
              { id: 's74t2-2', label: 'z = 0 và p-value = 0', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's74t2-3', label: 'Không xác định', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'p̂ = p₀ ⇒ z = 0 ⇒ p-value hai phía = 1.'
          }
        }
      },
      {
        id: 'ch07-ab', code: '7.5', chapterId: 7, durationMin: 10,
        title: 'Kiểm định hai tỷ lệ & Thực nghiệm A/B trực tuyến',
        objectiveId: 'ch7.ab-test',
        objectiveText: 'Tính Z gộp hai tỷ lệ cho A/B test (40/200 vs 54/200), phân biệt ý nghĩa thống kê với thực tiễn và nêu rủi ro peeking.',
        prerequisiteIds: ['ch6.difference-ci', 'ch7.one-proportion'], dataStatus: 'synthetic',
        dataNote: 'A/B demo: 40/200 (20%) vs 54/200 (27%), Z gộp ≈ 1,651, p (2 phía) ≈ 0,0987.',
        refPages: { start: 6, end: 7 },
        locate: {
          scenario: 'Thử nghiệm A/B phân bổ ngẫu nhiên: giao diện A đạt 40/200 (20%), giao diện B đạt 54/200 (27%).',
          decisionQuestion: 'B cao hơn A tới +7 điểm phần trăm — kiểm định 2 phía ở α = 0,05 có bác bỏ H₀: p_A = p_B không?',
          predictionPrompt: 'Dự đoán: Với 40/200 vs 54/200, Z gộp ≈ 1,651 và p-value hai phía ≈ 0,0987. Kết luận ở α = 0,05:',
          predictionOptions: [
            { id: 'p75-a', label: 'Chưa đủ bằng chứng bác bỏ H₀ (0,0987 > 0,05); cần tăng cỡ mẫu nếu hiệu ứng +7 đpt có giá trị thực tiễn', isCorrect: true },
            { id: 'p75-b', label: 'Bác bỏ H₀ ngay vì 27% > 20%', isCorrect: false, misconceptionId: 'misread-pvalue' },
            { id: 'p75-c', label: 'Chứng minh giao diện B vô dụng', isCorrect: false, misconceptionId: 'accept-h0-fallacy' }
          ],
          predictionReveal: 'p_pool = 94/400 = 0,235; SE_pool ≈ 0,04240; Z ≈ 1,651 ⇒ p 2 phía ≈ 0,0987 > 0,05. Chưa đủ bằng chứng ở n = 200/nhóm.'
        },
        explore: {
          widget: 'coffee-ht-and-ab',
          preset: { abOnly: true },
          intro: 'Thử trực tiếp trên công cụ A/B: 40/200 vs 54/200 (chưa bác bỏ), sau đó thử 80/400 vs 108/400 để quan sát Z tăng lên ~2,33 (bác bỏ).',
          check: {
            id: 'e75-check',
            prompt: 'Khi chạy A/B test, việc mỗi ngày mở xem p-value rồi hễ thấy p < 0,05 là dừng sớm ngay (peeking / multiple testing) gây ra vấn đề gì?',
            options: [
              { id: 'e75-1', label: 'Thổi phồng tỷ lệ báo động giả (sai lầm loại I thực tế vượt xa 5%)', isCorrect: true },
              { id: 'e75-2', label: 'Làm kết quả chính xác hơn', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Xem và dừng mỗi khi vừa chạm p < 0,05 tạo thiên lệch chọn thời điểm may mắn, không làm tăng độ chính xác.' },
              { id: 'e75-3', label: 'Không ảnh hưởng gì tới α', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Thử lại mỗi ngày nhiều lần làm xác suất ít nhất một lần ngẫu nhiên vượt ngưỡng α = 5% tăng lên 20–40%.' }
            ],
            explanation: 'Kiểm tra lặp nhiều lần không hiệu chỉnh làm α thực tế tăng vọt.'
          }
        },
        navigate: {
          intuition: 'Dưới H₀: p₁ = p₂, ta gộp hai nhóm để ước lượng tỷ lệ chung p_pool = (x₁+x₂)/(n₁+n₂) rồi tính Z.',
          definition: 'p_pool = (x₁+x₂)/(n₁+n₂); SE_pool = √(p_pool(1−p_pool)(1/n₁ + 1/n₂)); Z = (p̂₂ − p̂₁)/SE_pool.',
          symbols: ['p_pool: tỷ lệ gộp dưới H₀', 'Z: thống kê kiểm định hai tỷ lệ'],
          assumptions: ['Phân bổ ngẫu nhiên độc lập; không đổi hướng kiểm định sau khi xem dữ liệu; không peeking tùy tiện.'],
          derivationSteps: ['p_pool = 94/400 = 0,235; SE_pool = √(0,235×0,765×0,01) ≈ 0,04240; Z = 0,07/0,04240 ≈ 1,651.'],
          counterexample: 'Với n = 1.000.000/nhóm, chênh lệch chỉ +0,2 điểm phần trăm (20,0% → 20,2%) đã cho z ≈ 3,5 và p ≈ 0,0004 (ý nghĩa thống kê), nhưng có thể không đáng để sửa giao diện (ý nghĩa thực tiễn là câu hỏi khác).',
          keyFormulas: ['\\hat{p}_{\\text{pool}} = \\frac{x_1+x_2}{n_1+n_2},\\qquad Z = \\frac{\\hat{p}_2 - \\hat{p}_1}{\\sqrt{\\hat{p}_{\\text{pool}}(1-\\hat{p}_{\\text{pool}})(\\frac{1}{n_1}+\\frac{1}{n_2})}}'],
          workedExample: {
            title: 'Bài mẫu (I do): A/B 40/200 vs 54/200 (kiểm định 2 phía, α = 0,05)',
            steps: [
              'Tỷ lệ từng nhóm: p̂₁ = 40/200 = 0,20; p̂₂ = 54/200 = 0,27; chênh lệch Δ = +0,07 (+7 đpt).',
              'Tỷ lệ gộp dưới H₀: p_pool = (40 + 54)/(200 + 200) = 0,235 ⇒ SE_pool = √(0,235×0,765×0,01) ≈ 0,0424.',
              'Thống kê Z = 0,07 / 0,0424 ≈ 1,651 ⇒ p-value (2 phía) ≈ 0,0987 > 0,05 → chưa đủ bằng chứng bác bỏ H₀.'
            ]
          },
          guidedCheck: {
            id: 'n75-guided',
            prompt: 'Bài cùng làm (We do): Tỷ lệ gộp p_pool của nhóm A (40/200) và nhóm B (54/200) bằng:',
            neutralHints: ['Lấy (40 + 54) / (200 + 200).'],
            options: [
              { id: 'n75-1', label: '94 / 400 = 0,235 (23,5%)', isCorrect: true },
              { id: 'n75-2', label: '0,27', isCorrect: false, misconceptionId: 'wrong-df-n', why: '0,27 là tỷ lệ riêng của nhóm B (54/200); tỷ lệ gộp p_pool phải nằm giữa 0,20 và 0,27.' },
              { id: 'n75-3', label: '0,07', isCorrect: false, misconceptionId: 'wrong-df-n', why: '0,07 là hiệu hai tỷ lệ p̂_B − p̂_A; còn tỷ lệ gộp là tổng tử chia tổng mẫu (40 + 54)/(200 + 200).' }
            ],
            explanation: '(40 + 54) / 400 = 0,235.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's75-case', variantId: 'v1',
            prompt: 'Nếu so sánh Accuracy của 2 mô hình AI trên CÙNG 500 ảnh test (mỗi ảnh chấm đúng/sai cho cả hai mô hình), có nên dùng kiểm định Z hai tỷ lệ độc lập không?',
            neutralHints: ['Cả hai mô hình đều chấm trên cùng 500 ảnh → dữ liệu ghép cặp!'],
            options: [
              { id: 's75-1', label: 'Không: dữ liệu ghép cặp theo từng ảnh nên cần phương pháp ghép cặp (như kiểm định McNemar), không dùng test độc lập', isCorrect: true },
              { id: 's75-2', label: 'Có: cứ 2 tỷ lệ là dùng Z hai tỷ lệ độc lập', isCorrect: false, misconceptionId: 'paired-vs-independent' },
              { id: 's75-3', label: 'Chỉ cần nhìn Accuracy nào lớn hơn', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Đánh giá trên cùng tập test là dữ liệu phụ thuộc theo cặp.'
          },
          transferQuestion: {
            id: 's75-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Một A/B test trên 500.000 người dùng cho thấy nút mới tăng tỷ lệ click từ 2,00% lên 2,03% (p = 0,002). Nhận định nào sắc bén nhất?',
            options: [
              { id: 's75t-1', label: 'Có ý nghĩa thống kê (p < 0,05) nhờ cỡ mẫu rất lớn, nhưng cần cân nhắc ý nghĩa thực tiễn (+0,03 đpt) so với chi phí triển khai', isCorrect: true },
              { id: 's75t-2', label: 'p = 0,002 chứng tỏ hiệu ứng cải thiện rất lớn', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's75t-3', label: 'Không có ý nghĩa thống kê vì 0,03% quá nhỏ', isCorrect: false, misconceptionId: 'misread-pvalue' }
            ],
            explanation: 'Luôn phân biệt ý nghĩa thống kê (p-value) với độ lớn hiệu ứng thực tiễn (effect size).'
          },
          freshVariant: {
            id: 's75-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Hai nhóm độc lập có x₁ = 50/100 và x₂ = 50/100. Giá trị Z gộp bằng:',
            options: [
              { id: 's75t2-1', label: '0 (p-value = 1)', isCorrect: true },
              { id: 's75t2-2', label: '1,96', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's75t2-3', label: '0,50', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'p̂₁ = p̂₂ ⇒ tử số = 0 ⇒ Z = 0.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch07-checkpoint',
      title: 'Checkpoint tổng hợp Chương 7 (Kiểm định giả thuyết & Detective)',
      items: [
        {
          id: 'cp7-q1', variantId: 'v1', objectiveId: 'ch7.one-mean', isTransfer: true,
          prompt: 'Kiểm tra khối lượng 16 gói cà phê: H₀: μ ≥ 250 g, H₁: μ < 250 g (μ là khối lượng trung bình mọi gói của dây chuyền), α = 0,05. Mẫu cho t ≈ −6,615 và p < 0,0001. Kết luận ĐÚNG là:',
          options: [
            { id: 'cp7-1a', label: 'Bác bỏ H₀: có bằng chứng mạnh rằng trung bình μ < 250 g (dưới giả định mẫu độc lập, gần chuẩn)', isCorrect: true },
            { id: 'cp7-1b', label: 'Xác suất H₀ đúng nhỏ hơn 0,01%', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'p-value được tính khi giả sử H₀ đúng. Nó không phải xác suất H₀ đúng.' },
            { id: 'cp7-1c', label: 'Mọi gói cà phê đều nhẹ hơn 250 g', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Kiểm định kết luận về khối lượng trung bình μ, không về từng gói. Nhiều gói vẫn có thể nặng hơn 250 g.' }
          ],
          explanation: 'p-value không phải xác suất H₀ đúng và kiểm định kết luận về trung bình μ.'
        },
        {
          id: 'cp7-q2', variantId: 'v1', objectiveId: 'ch7.two-means', isTransfer: true,
          prompt: 'Chênh lệch thời gian chạy trên cùng 5 bài test D = [1,2,3,4,5] ms cho thống kê t ghép cặp:',
          options: [
            { id: 'cp7-2a', label: 't ≈ 4,243 với df = 4', isCorrect: true },
            { id: 'cp7-2b', label: 't ≈ 4,243 với df = 8', isCorrect: false, misconceptionId: 'paired-vs-independent' },
            { id: 'cp7-2c', label: 't ≈ 1,897 với df = 4', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          explanation: 'x̄_D = 3, s_D = √2,5, SE = 1/√2 ⇒ t = 3√2 ≈ 4,243, df = 4.'
        },
        {
          id: 'cp7-q3', variantId: 'v1', objectiveId: 'ch7.one-proportion', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Kiểm định H₀: p = 0,90 trên n = 100 mẫu thấy x = 85 thành công. Tính thống kê kiểm định z = (p̂ − p₀)/√(p₀(1−p₀)/n):',
          answer: -1.667, tolerance: 0.02, placeholder: 'Nhập số thập phân (có dấu âm nếu cần)', misconceptionId: 'wrong-df-n',
          explanation: 'p̂ = 0,85; SE₀ = √(0,9×0,1/100) = 0,03 ⇒ z = (0,85 − 0,90)/0,03 = −5/3 ≈ −1,667.'
        },
        {
          id: 'cp7-q4', variantId: 'v1', objectiveId: 'ch7.logic', isTransfer: true,
          prompt: 'Diễn giải kết quả: Kiểm định thu được p-value = 0,18 với mức ý nghĩa α = 0,05. Kết luận nào ĐÚNG?',
          options: [
            { id: 'cp7-4a', label: 'Chưa đủ bằng chứng bác bỏ H₀ ở mức α = 0,05 (KHÔNG kết luận H₀ chắc chắn đúng)', isCorrect: true },
            { id: 'cp7-4b', label: 'Chấp nhận H₀ và chứng minh hiệu ứng bằng đúng 0', isCorrect: false, misconceptionId: 'accept-h0-fallacy', why: 'p = 0,18 chỉ cho thấy chưa đủ bằng chứng để bác bỏ H₀. Nó không chứng minh hiệu ứng bằng 0.' },
            { id: 'cp7-4c', label: 'Xác suất H₀ đúng là 18%', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'p-value = 0,18 là xác suất gặp dữ liệu cực đoan như vậy hoặc hơn khi H₀ đúng, không phải xác suất của H₀.' }
          ],
          explanation: 'Không bác bỏ H₀ chỉ nghĩa là dữ liệu hiện tại chưa đủ mạnh để phản bác H₀.'
        },
        {
          id: 'cp7-q5', variantId: 'v1', objectiveId: 'ch7.ab-test', isTransfer: true,
          prompt: 'Kiểm tra đạo đức thống kê: Sau khi kiểm định 2 phía cho p = 0,08 (> 0,05), nhóm tự đổi sang kiểm định 1 phía để p giảm còn 0,04 rồi công bố “có ý nghĩa thống kê”. Lỗi này là gì?',
          options: [
            { id: 'cp7-5a', label: 'Chọn hướng kiểm định sau khi nhìn dữ liệu (p-hacking / làm sai lệch mức sai lầm loại I α)', isCorrect: true },
            { id: 'cp7-5b', label: 'Hoàn toàn hợp lệ vì 0,04 < 0,05', isCorrect: false, misconceptionId: 'misread-pvalue', why: 'Đổi hướng kiểm định sau khi đã thấy dữ liệu làm xác suất sai lầm loại I lớn hơn mức α đã công bố.' },
            { id: 'cp7-5c', label: 'Chỉ sai nếu cỡ mẫu nhỏ hơn 30', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Chọn hướng sau khi xem dữ liệu là sai ở mọi cỡ mẫu.' }
          ],
          explanation: 'Hướng của H₁ (1 phía hay 2 phía) phải được xác định TRƯỚC khi thu thập/xem dữ liệu.'
        },
        {
          id: 'cp7-q6', variantId: 'v1', objectiveId: 'ch7.one-mean', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Mẫu n = 25 có x̄ = 104, s = 10, kiểm định H₀: μ = 100. Tính giá trị thống kê Student t:',
          answer: 2, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sampling-vs-data-spread',
          explanation: 'SE = 10 / √25 = 2 ⇒ t = (104 − 100) / 2 = 2,0 (với df = 24).'
        }
      ]
    },
    exam: {
      decisionTree: [
        'B1: Đặt H₀ (=) và H₁ (≠, <, >) về tham số tổng thể TRƯỚC khi xem dữ liệu.',
        '1 trung bình: biết σ → Z; chưa biết σ → t (df = n − 1).',
        '2 trung bình: cùng đối tượng → paired t (df = n − 1); tách biệt → Welch / pooled t.',
        '1 tỷ lệ → Z dùng SE₀ theo p₀; 2 tỷ lệ độc lập → Z gộp dùng p_pool.'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH07: Kiểm định 1 phía trái cho 16 gói cà phê',
        prompt: 'Kiểm định H₀: μ = 250 g với H₁: μ < 250 g ở α = 0,05 biết n = 16, x̄ = 248,625 g, s = 0,8315 g.',
        solutionSteps: [
          'B1: H₀: μ = 250, H₁: μ < 250, α = 0,05 (giả định mẫu độc lập, gần chuẩn).',
          'B2: Chưa biết σ ⇒ dùng Student t một mẫu, df = 15, giá trị tới hạn t_{0,05;15} = −1,753.',
          'B3: t = (248,625 − 250) / (0,8315/√16) = −6,615 (p < 0,0001).',
          'B4–5: Vì t = −6,615 < −1,753 (p ≤ 0,05) ⇒ Bác bỏ H₀. Có bằng chứng trung bình khối lượng thấp hơn 250 g.'
        ]
      }
    }
  },

  8: {
    chapterId: 8,
    code: 'CH08',
    title: 'Hồi quy tuyến tính đơn',
    coreQuestion: 'Làm sao khớp đường thẳng tối ưu (OLS), kiểm tra phần dư, suy luận hệ số và dự đoán có kiểm soát rủi ro ngoại suy?',
    legacyLessonId: 'ch08-ols-training-time',
    aiConnection: {
      problem: 'Mô hình hồi quy tuyến tính cơ bản trong Machine Learning, hàm mất mát bình phương tối thiểu (MSE/SSE) và bất định dự đoán.',
      mathObject: 'Phương trình OLS ŷ = a + bx, phân tích SSE/SST/R², tuyến tính hóa, suy luận hệ số (df = n−2) và phân biệt CI vs PI.',
      limit: 'Ngoại suy ngoài miền dữ liệu quan sát rất rủi ro; R² cao không chứng minh nhân quả và có thể che giấu mẫu cong trong phần dư.'
    },
    reference: { materialId: 'mat-8-1', file: 'assets/materials/chuong-8.pdf', physicalPages: 7, printedRange: '41–47' },
    lessons: [
      {
        id: 'ch08-scatter', code: '8.1', chapterId: 8, durationMin: 8,
        title: 'Biểu đồ phân tán (Scatter) và câu hỏi hồi quy',
        objectiveId: 'ch8.scatter',
        objectiveText: 'Xác định biến giải thích x và biến phản hồi y, đọc xu hướng tuyến tính/ngoại lai trên scatter và phân biệt dự đoán với nhân quả.',
        prerequisiteIds: ['ch3.correlation'], dataStatus: 'synthetic',
        dataNote: 'Dữ liệu giả lập thời gian huấn luyện (phút) theo kích thước tập huấn luyện (10–80 nghìn mẫu).',
        refPages: { start: 1, end: 1 },
        locate: {
          scenario: 'Ghi nhận thời gian huấn luyện mô hình AI (y, phút) theo kích thước tập dữ liệu (x, từ 10 đến 80 nghìn mẫu).',
          decisionQuestion: 'Trước khi chạy công thức hồi quy, vì sao bước đầu tiên luôn phải vẽ biểu đồ phân tán (scatter plot)?',
          predictionPrompt: 'Dự đoán: Nếu chỉ tính công thức hồi quy mà không vẽ scatter plot, bạn dễ bỏ sót rủi ro nào?',
          predictionOptions: [
            { id: 'p81-a', label: 'Quan hệ thực tế bị cong (phi tuyến) hoặc có điểm ngoại lai kéo lệch cả đường thẳng', isCorrect: true },
            { id: 'p81-b', label: 'Không tính được trung bình x̄', isCorrect: false, misconceptionId: 'extrapolation-causation' },
            { id: 'p81-c', label: 'Đường thẳng sẽ không đi qua điểm (x̄, ȳ)', isCorrect: false, misconceptionId: 'extrapolation-causation' }
          ],
          predictionReveal: 'Bộ tứ Anscombe nổi tiếng chứng minh 4 tập dữ liệu có cùng phương trình hồi quy và R² nhưng hình dáng hoàn toàn khác nhau!'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 10, y: 4.2 }, { x: 20, y: 7.5 }, { x: 30, y: 10.8 }, { x: 40, y: 13.4 }, { x: 50, y: 16.9 }, { x: 60, y: 19.8 }, { x: 70, y: 23.1 }, { x: 80, y: 26.0 }] },
          intro: 'Quan sát scatter plot và thử nhập x = 45 (trong miền) vs x = 200 (ngoài miền) để xem cảnh báo ngoại suy.',
          check: {
            id: 'e81-check',
            prompt: 'Trong mô hình ŷ = a + bx, đại lượng eᵢ = yᵢ − ŷᵢ được gọi là gì?',
            options: [
              { id: 'e81-1', label: 'Phần dư (residual) — sai lệch theo phương thẳng đứng giữa giá trị quan sát và giá trị dự đoán', isCorrect: true },
              { id: 'e81-2', label: 'Hệ số góc b', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'b là độ dốc chung của đường thẳng (Δŷ/Δx), còn eᵢ = yᵢ − ŷᵢ là sai lệch riêng tại từng điểm dữ liệu.' },
              { id: 'e81-3', label: 'Hệ số tương quan r', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'r đo mức liên kết tuyến tính chung không đơn vị của toàn bộ đám điểm, không phải độ lệch tại một điểm i.' }
            ],
            explanation: 'Phần dư eᵢ = yᵢ − ŷᵢ đo sai số tại từng điểm quan sát.'
          }
        },
        navigate: {
          intuition: 'Hồi quy tuyến tính đơn mô hình hóa trung bình của y như một hàm bậc nhất theo x: Y = β₀ + β₁X + ε.',
          definition: 'Đường hồi quy mẫu: ŷ = a + bx, với a là tung độ gốc (intercept), b là hệ số góc (slope), phần dư eᵢ = yᵢ − ŷᵢ.',
          symbols: ['x: biến độc lập / đặc trưng', 'y: biến phụ thuộc / mục tiêu', 'ŷ: giá trị dự đoán'],
          assumptions: ['Không đảo vai trò x và y tùy tiện vì hồi quy tối thiểu sai số theo phương y.'],
          derivationSteps: ['Đường hồi quy luôn đi qua trọng tâm (x̄, ȳ) và tổng phần dư Σeᵢ = 0.'],
          counterexample: 'Tung độ gốc a (tại x = 0) thường không có ý nghĩa vật lý nếu x = 0 nằm ngoài miền quan sát.',
          keyFormulas: ['\\hat{y} = a + bx,\\qquad e_i = y_i - \\hat{y}_i'],
          workedExample: {
            title: 'Bài mẫu (I do): Đọc ý nghĩa đường hồi quy ŷ = 1,10 + 0,312x',
            steps: [
              'Miền dữ liệu quan sát là [10; 80] nghìn mẫu; chỉ diễn giải và dự đoán trong miền này.',
              'Hệ số góc b = 0,312: khi tăng thêm 1 nghìn mẫu, thời gian huấn luyện dự đoán tăng trung bình ~0,312 phút.'
            ]
          },
          guidedCheck: {
            id: 'n81-guided',
            prompt: 'Bài cùng làm (We do): Nếu ŷ = 1,10 + 0,312x và tại x = 50 ta quan sát y = 16,9 phút, phần dư e bằng:',
            neutralHints: ['Tính ŷ = 1,10 + 0,312×50 = 16,70 rồi lấy y − ŷ.'],
            options: [
              { id: 'n81-1', label: '16,9 − 16,7 = +0,2 phút', isCorrect: true },
              { id: 'n81-2', label: '−0,2 phút', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Chú ý thứ tự trừ của phần dư: e = quan sát y trừ dự đoán ŷ = 16,9 − 16,7 = +0,2 (điểm nằm PHÍA TRÊN đường).' },
              { id: 'n81-3', label: '16,7 phút', isCorrect: false, misconceptionId: 'extrapolation-causation', why: '16,7 phút mới là giá trị dự đoán ŷ trên đường thẳng, chưa trừ đi khỏi quan sát thật y = 16,9.' }
            ],
            explanation: 'e = y − ŷ = 16,9 − 16,7 = +0,2 phút.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's81-case', variantId: 'v1',
            prompt: 'Dữ liệu chỉ đo từ 10k đến 80k mẫu. Dự đoán tại x = 500k mẫu gặp rủi ro gì?',
            neutralHints: ['Ngoài miền quan sát, phần cứng có thể hết RAM/VRAM làm thời gian tăng phi tuyến.'],
            options: [
              { id: 's81-1', label: 'Ngoại suy xa ngoài miền [10k; 80k] — xu hướng tuyến tính có thể bị phá vỡ hoàn toàn', isCorrect: true },
              { id: 's81-2', label: 'Không có rủi ro vì R² > 0,99', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's81-3', label: 'Chỉ sai dấu của a', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'R² cao trong miền không bao giờ bảo chứng cho ngoại suy ngoài miền.'
          },
          transferQuestion: {
            id: 's81-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Đường hồi quy mẫu ŷ = a + bx LUÔN đi qua điểm đặc biệt nào sau đây?',
            options: [
              { id: 's81t-1', label: 'Trọng tâm dữ liệu (x̄, ȳ)', isCorrect: true },
              { id: 's81t-2', label: 'Gốc tọa độ (0, 0)', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's81t-3', label: 'Điểm (x_max, y_max)', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Vì a = ȳ − b·x̄ nên tại x = x̄ ta luôn có ŷ = ȳ.'
          },
          freshVariant: {
            id: 's81-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Với mọi đường OLS có hệ số chặn a, tổng các phần dư Σ(yᵢ − ŷᵢ) luôn bằng:',
            options: [
              { id: 's81t2-1', label: '0', isCorrect: true },
              { id: 's81t2-2', label: 'SSE', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's81t2-3', label: 'n − 2', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Từ phương trình chuẩn ∂SSE/∂a = 0 suy ra Σ(yᵢ − ŷᵢ) = 0.'
          }
        }
      },
      {
        id: 'ch08-ols', code: '8.2', chapterId: 8, durationMin: 10,
        title: 'Phương pháp bình phương tối thiểu (OLS) từ Giải tích đến công thức',
        objectiveId: 'ch8.ols',
        objectiveText: 'Hiểu nguồn gốc OLS (cực tiểu hóa SSE bằng đạo hàm) và tính tay chính xác b = S_{xy}/S_{xx}, a = ȳ − bx̄.',
        prerequisiteIds: ['ch8.scatter'], dataStatus: 'synthetic',
        dataNote: 'Bộ benchmark chuẩn x = [1, 2, 3, 4], y = [2, 4, 5, 7] ⇒ b = 1,6; a = 0,5; SSE = 0,2.',
        refPages: { start: 1, end: 3 },
        locate: {
          scenario: 'Cho 4 điểm dữ liệu: (1, 2), (2, 4), (3, 5), (4, 7). Bạn vẽ thử 3 đường thẳng đi ngang qua đám điểm: (1) ŷ = 2x, (2) ŷ = 1 + x, và (3) ŷ = −0,5 + 2x.',
          decisionQuestion: 'Làm sao định nghĩa khách quan “đường thẳng khớp tốt nhất” thay vì chỉ nhìn bằng mắt, và vì sao chỉ yêu cầu tổng sai số Σ(yᵢ − ŷᵢ) = 0 là chưa đủ?',
          predictionPrompt: 'Dự đoán trước khi tính: Nếu chỉ chọn đường có tổng sai số thường Σ(yᵢ − ŷᵢ) = 0, điều gì sẽ xảy ra?',
          predictionOptions: [
            { id: 'p82-a', label: 'Có vô số đường cùng có Σeᵢ = 0 (sai số dương và âm triệt tiêu nhau), nên cần cực tiểu hóa tổng BÌNH PHƯƠNG sai số SSE', isCorrect: true },
            { id: 'p82-b', label: 'Chỉ có đúng một đường duy nhất thỏa Σeᵢ = 0', isCorrect: false, misconceptionId: 'extrapolation-causation' },
            { id: 'p82-c', label: 'Tổng sai số thường luôn dương nên không thể bằng 0', isCorrect: false, misconceptionId: 'extrapolation-causation' }
          ],
          predictionReveal: 'Đường ŷ = −0,5 + 2x có tổng sai số Σeᵢ = 0 nhưng SSE = 1,0; trong khi đường OLS duy nhất ŷ = 0,5 + 1,6x có SSE = 0,20 nhỏ hơn gấp 5 lần!'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }] },
          intro: 'Tự kéo thanh trượt hệ số chặn a và độ dốc b trên bộ 4 điểm benchmark (1,2), (2,4), (3,5), (4,7) để thấy Σeᵢ có thể bằng 0 khi SSE vẫn lớn, rồi mở nghiệm OLS tối ưu (duy nhất khi S_{xx} > 0).',
          check: {
            id: 'e82-check',
            prompt: 'Điều kiện bắt buộc để tồn tại công thức b = S_{xy}/S_{xx} là:',
            options: [
              { id: 'e82-1', label: 'S_{xx} > 0 (các giá trị x không được giống hệt nhau toàn bộ)', isCorrect: true },
              { id: 'e82-2', label: 'n phải ≥ 30', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'OLS tính được với ít hơn 30 điểm. Điều kiện cần cho công thức b là S_xx > 0, tức x không bằng nhau hết.' },
              { id: 'e82-3', label: 'Tất cả y phải dương', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'y âm vẫn hồi quy bình thường. Công thức b chỉ cần mẫu số S_xx khác 0.' }
            ],
            explanation: 'Nếu mọi xᵢ bằng nhau thì S_{xx} = 0, không xác định được hệ số góc.'
          }
        },
        navigate: {
          whyItMatters: 'Hồi quy bình phương tối thiểu (OLS) là bài toán tối ưu hàm mất mát bậc hai đầu tiên bạn gặp — cùng một tư duy cực tiểu hóa sai số bình phương dùng xuyên suốt Machine Learning và Deep Learning (MSE loss).',
          intuition: 'Bình phương phần dư eᵢ² vừa chặn sai số dương–âm triệt tiêu nhau, vừa phạt nặng điểm lệch xa, vừa tạo hàm bậc hai lồi chặt (khi S_{xx} > 0) có đúng một cực tiểu toàn cục giải được bằng đạo hàm.',
          definition: 'Đường thẳng OLS ŷ = a + bx tối thiểu hóa SSE(a, b) = Σ(yᵢ − a − bxᵢ)²; khi S_{xx} > 0 nghiệm đóng là duy nhất: b = S_{xy}/S_{xx} và a = ȳ − b·x̄ (tương đương nghiệm phương trình chuẩn XᵀXβ = Xᵀy của min ||y − Xβ||₂² trong Đại số tuyến tính).',
          glossary: [
            { term: 'Phần dư eᵢ = yᵢ − ŷᵢ', meaning: 'Độ lệch theo phương thẳng đứng từ điểm quan sát thật yᵢ tới đường thẳng dự đoán ŷᵢ.' },
            { term: 'SSE = Σ eᵢ²', meaning: 'Tổng bình phương phần dư (Sum of Squared Errors) — thước đo độ lệch tổng thể cần cực tiểu hóa.' },
            { term: 'S_{xx} và S_{xy}', meaning: 'S_{xx} = Σ(xᵢ − x̄)² đo độ trải của x; S_{xy} = Σ(xᵢ − x̄)(yᵢ − ȳ) đo mức đồng biến của x và y.' }
          ],
          symbols: ['SSE = Σ(yᵢ − ŷᵢ)²', 'S_{xx} = Σ(xᵢ−x̄)²', 'S_{xy} = Σ(xᵢ−x̄)(yᵢ−ȳ)', 'min ||y − Xβ||₂²'],
          assumptions: ['Bắt buộc S_{xx} > 0 (các xᵢ không đồng nhất) để hàm SSE lồi chặt theo (a, b) và có nghiệm duy nhất.', 'Cần n > 2 (ít nhất 3 điểm) để ước lượng phương sai phần dư s² = SSE/(n − 2).'],
          derivationSteps: [
            'Áp dụng quy tắc đạo hàm hàm hợp cho SSE(a, b) = Σ(yᵢ − a − bxᵢ)²: ∂SSE/∂a = −2Σ(yᵢ − a − bxᵢ) = 0 ⇒ Σeᵢ = 0 ⇒ a = ȳ − b·x̄.',
            'Lấy ∂SSE/∂b = −2Σxᵢ(yᵢ − a − bxᵢ) = 0, thay a = ȳ − b·x̄ vào rút gọn thu được b = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)² = S_{xy} / S_{xx}.',
            'Kiểm tra cực tiểu (ma trận Hessian dương xác định khi S_{xx} > 0): điểm dừng (a, b) là cực tiểu toàn cục duy nhất.',
            'Liên hệ Đại số tuyến tính: viết y ≈ Xβ với X = [1, x], bài toán min ||y − Xβ||₂² cho phương trình chuẩn XᵀXβ = Xᵀy.'
          ],
          counterexample: 'Đường ŷ = −0,5 + 2x đi qua (x̄, ȳ) = (2,5; 4,5) nên có Σeᵢ = 0, nhưng SSE = 1,0 lớn gấp 5 lần đường OLS (SSE = 0,2) — chỉ Σeᵢ = 0 là KHÔNG đủ để tối ưu!',
          keyFormulas: ['b = \\frac{S_{xy}}{S_{xx}},\\qquad a = \\bar{y} - b\\bar{x},\\qquad \\text{SSE} = \\sum_{i=1}^n (y_i - \\hat{y}_i)^2'],
          workedExamples: [
            {
              title: 'Bài mẫu 1 (So sánh 3 đường thử trên (1,2), (2,4), (3,5), (4,7))',
              steps: [
                'Thử đường ŷ = 2x: ŷ = [2, 4, 6, 8], phần dư e = [0, 0, −1, −1] ⇒ SSE = 0 + 0 + 1 + 1 = 2,0.',
                'Thử đường ŷ = 1 + x: ŷ = [2, 3, 4, 5], phần dư e = [0, 1, 1, 2] ⇒ SSE = 0 + 1 + 1 + 4 = 6,0.',
                'Thử đường ŷ = −0,5 + 2x: ŷ = [1,5; 3,5; 5,5; 7,5], e = [+0,5; +0,5; −0,5; −0,5] ⇒ Σe = 0 nhưng SSE = 1,0.',
                'Đường OLS ŷ = 0,5 + 1,6x có e = [−0,1; +0,3; −0,3; +0,1] ⇒ Σe = 0 và SSE = 0,20 (nhỏ nhất có thể).'
              ]
            },
            {
              title: 'Bài mẫu 2 (Lập bảng tính tay đầy đủ x̄, ȳ, S_{xx}, S_{xy}, b, a)',
              steps: [
                'Tính trung bình: x̄ = (1+2+3+4)/4 = 2,5; ȳ = (2+4+5+7)/4 = 4,5.',
                'Độ lệch xᵢ−x̄ = [−1,5; −0,5; +0,5; +1,5] ⇒ S_{xx} = 2,25 + 0,25 + 0,25 + 2,25 = 5.',
                'Độ lệch yᵢ−ȳ = [−2,5; −0,5; +0,5; +2,5] ⇒ S_{xy} = (−1,5)(−2,5) + (−0,5)(−0,5) + (0,5)(0,5) + (1,5)(2,5) = 8.',
                'Nghiệm OLS: b = 8/5 = 1,6; a = 4,5 − 1,6×2,5 = 0,5 ⇒ ŷ = 0,5 + 1,6x.'
              ]
            }
          ],
          workedExample: {
            title: 'Bài mẫu (I do): Khớp OLS cho (1,2), (2,4), (3,5), (4,7)',
            steps: [
              'x̄ = 2,5; ȳ = 4,5; S_{xx} = 2,25+0,25+0,25+2,25 = 5; S_{xy} = 8.',
              'b = 8/5 = 1,6; a = 4,5 − 1,6×2,5 = 0,5.',
              'Phần dư: [−0,1; +0,3; −0,3; +0,1] ⇒ SSE = 0,01 + 0,09 + 0,09 + 0,01 = 0,20.'
            ]
          },
          guidedCheck: {
            id: 'n82-guided', kind: 'numeric',
            prompt: 'Bài cùng làm (We do — tự tính số): Cho 3 điểm (1, 2), (2, 3), (3, 6). Tự tính x̄, ȳ, S_{xx}, S_{xy} rồi nhập hệ số góc OLS b:',
            answer: 2, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'extrapolation-causation',
            neutralHints: ['Tính x̄ = (1+2+3)/3 và S_{xx} = Σ(xᵢ − x̄)².', 'Tính S_{xy} = Σ(xᵢ − x̄)(yᵢ − ȳ) rồi lấy b = S_{xy} / S_{xx}.'],
            explanation: 'S_{xx} = 2, S_{xy} = 4 ⇒ b = 4/2 = 2 (và a = 11/3 − 4 = −1/3).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's82-case', variantId: 'v1',
            prompt: 'Từ kết quả ŷ = 0,5 + 1,6x trên (x ∈ [1; 4]), dự đoán tại x = 2,5 là:',
            neutralHints: ['x = 2,5 chính là x̄.'],
            options: [
              { id: 's82-1', label: 'ŷ = 0,5 + 1,6×2,5 = 4,5 (= ȳ)', isCorrect: true },
              { id: 's82-2', label: '4,0', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's82-3', label: '5,0', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Tại x = x̄ = 2,5 luôn cho ŷ = ȳ = 4,5.'
          },
          transferQuestion: {
            id: 's82-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Biết x̄ = 10, ȳ = 30, S_{xx} = 20, S_{xy} = 50. Hệ số góc b và tung độ gốc a lần lượt là:',
            options: [
              { id: 's82t-1', label: 'b = 2,5 và a = 5', isCorrect: true },
              { id: 's82t-2', label: 'b = 0,4 và a = 26', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's82t-3', label: 'b = 2,5 và a = 30', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'b = 50/20 = 2,5 ⇒ a = 30 − 2,5×10 = 5.'
          },
          freshVariant: {
            id: 's82-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Biết S_{xx} = 10, S_{xy} = −15, x̄ = 4, ȳ = 10. Phương trình OLS là:',
            options: [
              { id: 's82t2-1', label: 'ŷ = 16 − 1,5x', isCorrect: true },
              { id: 's82t2-2', label: 'ŷ = 4 − 1,5x', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's82t2-3', label: 'ŷ = 16 + 1,5x', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'b = −15/10 = −1,5; a = 10 − (−1,5)×4 = 16.'
          }
        }
      },
      {
        id: 'ch08-diagnostics', code: '8.3', chapterId: 8, durationMin: 9,
        title: 'Phân tích phần dư, phương sai s² (df = n − 2) và hệ số R²',
        objectiveId: 'ch8.diagnostics',
        objectiveText: 'Tính s² = SSE/(n−2) và R² = 1 − SSE/SST, đồng thời nhận diện hạn chế của R² khi dữ liệu cong hoặc có ngoại lai.',
        prerequisiteIds: ['ch8.ols'], dataStatus: 'synthetic',
        dataNote: 'Tiếp nối bộ 4 điểm 8.2: SST = 13, SSE = 0,2 ⇒ R² ≈ 0,9846, s² = 0,1 (df = 2).',
        refPages: { start: 3, end: 4 },
        locate: {
          scenario: 'Ở bộ 4 điểm 8.2, ta có SST = 13 và SSE = 0,2 ⇒ R² = 1 − 0,2/13 ≈ 98,46%, s² = 0,2 / (4 − 2) = 0,1.',
          decisionQuestion: 'Vì sao phương sai phần dư s² chia cho (n − 2) chứ không phải (n − 1)? Và R² = 98% có chứng minh x gây ra y không?',
          predictionPrompt: 'Dự đoán: Bậc tự do của s² trong hồi quy tuyến tính đơn bằng:',
          predictionOptions: [
            { id: 'p83-a', label: 'n − 2 (vì đã ước lượng 2 tham số a và b từ dữ liệu)', isCorrect: true },
            { id: 'p83-b', label: 'n − 1', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p83-c', label: 'n', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'Mỗi tham số ước lượng (a và b) dùng mất 1 bậc tự do ⇒ df = n − 2.'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }] },
          intro: 'Quan sát giá trị R² = 0,9846 và s² = 0,100 (df = 2) trên biểu đồ OLS.',
          check: {
            id: 'e83-check',
            prompt: 'Nếu biểu đồ phần dư eᵢ theo x hiện rõ hình chữ U (cong rõ rệt) dù R² = 0,88, kết luận nào đúng?',
            options: [
              { id: 'e83-1', label: 'Giả định tuyến tính bị vi phạm — nên xem xét biến đổi/mô hình phi tuyến thay vì tin mù quáng vào R²', isCorrect: true },
              { id: 'e83-2', label: 'Mô hình tuyến tính hoàn hảo vì R² > 0,85', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'R² cao không loại trừ dạng cong. Phần dư hình chữ U cho thấy đường thẳng bỏ sót một quy luật.' },
              { id: 'e83-3', label: 'Chỉ cần đổi df thành n − 1', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Đổi df không làm đường thẳng bớt sai dạng. Cần xem lại mô hình, ví dụ thêm số hạng bậc hai hoặc biến đổi biến.' }
            ],
            explanation: 'Biểu đồ phần dư giúp phát hiện tính phi tuyến và phương sai không đồng nhất mà R² có thể che lấp.'
          }
        },
        navigate: {
          intuition: 'R² cho biết đường thẳng giải thích được bao nhiêu phần trăm biến thiên của y trong mẫu huấn luyện, còn s² đo độ nhiễu trung bình quanh đường thẳng.',
          definition: 'SST = Σ(yᵢ−ȳ)², SSE = Σ(yᵢ−ŷᵢ)², R² = 1 − SSE/SST (với SST > 0), s² = SSE/(n−2) (với n > 2).',
          symbols: ['R² ∈ [0, 1]', 's² = SSE/(n−2)', 's = √s²: sai số chuẩn của hồi quy'],
          assumptions: ['4 giả định LINE cho suy luận: Linearity (tuyến tính), Independence (độc lập), Normality (sai số gần chuẩn), Equal variance (phương sai đồng nhất).'],
          derivationSteps: ['Bộ 8.2: SST = (2−4,5)²+(4−4,5)²+(5−4,5)²+(7−4,5)² = 13; SSE = 0,2 ⇒ R² = 1 − 0,2/13 ≈ 0,9846.'],
          counterexample: 'R² = 0,95 KHÔNG có nghĩa mô hình dự đoán chính xác 95% trên dữ liệu mới ngoài miền!',
          keyFormulas: ['R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}},\\qquad s^2 = \\frac{\\text{SSE}}{n - 2}'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính R² và s² cho bộ 8.2',
            steps: ['SST = 13, SSE = 0,2, n = 4 ⇒ df = 2.', 'R² = 12,8/13 ≈ 0,9846; s² = 0,2/2 = 0,10 ⇒ s ≈ 0,3162.']
          },
          guidedCheck: {
            id: 'n83-guided',
            prompt: 'Bài cùng làm (We do): Cho n = 12, SST = 100, SSE = 20. Tính R² và s²:',
            neutralHints: ['R² = 1 − 20/100; s² = 20 / (12 − 2).'],
            options: [
              { id: 'n83-1', label: 'R² = 0,80 và s² = 2,0', isCorrect: true },
              { id: 'n83-2', label: 'R² = 0,20 và s² = 2,0', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'SSE/SST = 0,20 là phần chưa giải thích được. R² = 1 − 0,20 = 0,80.' },
              { id: 'n83-3', label: 'R² = 0,80 và s² = 20/11', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hồi quy đơn đã ước lượng hai hệ số nên s² = SSE/(n − 2) = 20/10, không chia cho n − 1.' }
            ],
            explanation: 'R² = 0,80; df = 10 ⇒ s² = 20/10 = 2,0.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's83-case', variantId: 'v1',
            prompt: 'Nếu muốn đánh giá khả năng dự đoán thực sự của mô hình hồi quy trên dữ liệu chưa thấy, bước nào quan trọng hơn nhìn mỗi R² trên tập train?',
            neutralHints: ['Tách riêng tập đánh giá chưa dùng để khớp hệ số.'],
            options: [
              { id: 's83-1', label: 'Chia tập Train/Test và đo sai số dự đoán (MAE/RMSE) trên tập Test', isCorrect: true },
              { id: 's83-2', label: 'Thêm thật nhiều điểm ngoại lai', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's83-3', label: 'Chỉ cần R²_train > 0,9 là đủ', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Sai số trên tập Test phản ánh năng lực tổng quát hóa thực tế.'
          },
          transferQuestion: {
            id: 's83-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Khớp OLS trên n = 22 điểm thu được SSE = 40 và SST = 200. Giá trị R² và sai số chuẩn s bằng:',
            options: [
              { id: 's83t-1', label: 'R² = 0,80 và s = √(40/20) = √2 ≈ 1,414', isCorrect: true },
              { id: 's83t-2', label: 'R² = 0,80 và s = 2,000', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's83t-3', label: 'R² = 0,20 và s = 1,414', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'df = 20 ⇒ s² = 40/20 = 2 ⇒ s = √2 ≈ 1,414.'
          },
          freshVariant: {
            id: 's83-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Trong hồi quy tuyến tính đơn có hệ số chặn, nếu hệ số tương quan mẫu r = −0,8 thì R² bằng:',
            options: [
              { id: 's83t2-1', label: '(−0,8)² = 0,64 (64%)', isCorrect: true },
              { id: 's83t2-2', label: '−0,64', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's83t2-3', label: '0,80', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Với hồi quy đơn có intercept, R² = r² = 0,64.'
          }
        }
      },
      {
        id: 'ch08-transform', code: '8.4', chapterId: 8, durationMin: 8,
        title: 'Tuyến tính hóa đường cong phi tuyến (log / hàm mũ / lũy thừa)',
        objectiveId: 'ch8.transform',
        objectiveText: 'Biến đổi mô hình hàm lũy thừa y = A·xᵇ và hàm mũ y = A·eᵇˣ về dạng tuyến tính bằng logarit kèm kiểm tra miền dương.',
        prerequisiteIds: ['ch8.diagnostics'], dataStatus: 'synthetic',
        dataNote: 'Mô hình thời gian thuật toán O(n²): y = 2x² (x > 0) biến đổi thành ln(y) = ln(2) + 2·ln(x).',
        refPages: { start: 4, end: 5 },
        locate: {
          scenario: 'Thời gian chạy một thuật toán bậc hai tăng theo dạng cong y = 2x² (x > 0). Khớp thẳng đường tuyến tính cho phần dư hình chữ U rõ rệt.',
          decisionQuestion: 'Lấy logarit hai vế ln(y) = ln(2) + 2·ln(x) giúp ích gì và đòi hỏi điều kiện miền nào?',
          predictionPrompt: 'Dự đoán: Khi đặt Y\' = ln(y) và X\' = ln(x) cho quan hệ y = 2x² (x, y > 0), hệ số góc mới là:',
          predictionOptions: [
            { id: 'p84-a', label: 'Hệ số góc = 2 và tung độ gốc = ln(2) ≈ 0,693', isCorrect: true },
            { id: 'p84-b', label: 'Hệ số góc = ln(2) và tung độ gốc = 2', isCorrect: false, misconceptionId: 'extrapolation-causation' },
            { id: 'p84-c', label: 'Áp dụng được cả khi x ≤ 0 hoặc y = 0', isCorrect: false, misconceptionId: 'extrapolation-causation' }
          ],
          predictionReveal: 'ln(2x²) = ln(2) + 2·ln(x) là đường thẳng trên hệ trục (ln x, ln y) với điều kiện bắt buộc x > 0 và y > 0.'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 1, y: 2 }, { x: 2, y: 8 }, { x: 3, y: 18 }, { x: 4, y: 32 }] },
          intro: 'Quan sát 4 điểm y = 2x²: đường thẳng OLS trên thang gốc lệch rõ rệt ở giữa, minh họa vì sao cần tuyến tính hóa log-log.',
          check: {
            id: 'e84-check',
            prompt: 'Điều kiện miền bắt buộc khi dùng phép biến đổi log-log (ln x, ln y) là gì?',
            options: [
              { id: 'e84-1', label: 'Tất cả giá trị x và y phải dương hẳn (x > 0, y > 0)', isCorrect: true },
              { id: 'e84-2', label: 'Chỉ cần x ≥ 0', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Thứ nhất ln(0) không xác định (phải > 0 hẳn); thứ hai biến đổi log-log lấy ln của CẢ x lẫn y nên y cũng phải > 0.' },
              { id: 'e84-3', label: 'Không cần điều kiện miền', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Logarit tự nhiên ln(t) vô nghĩa với mọi giá trị 0 hoặc âm — gặp y = 0 là công thức hỏng ngay.' }
            ],
            explanation: 'Hàm ln(t) không xác định tại t ≤ 0.'
          }
        },
        navigate: {
          intuition: 'Biến đổi thang đo (như log) “duỗi thẳng” đường cong lũy thừa/hàm mũ để tái sử dụng toàn bộ công cụ OLS.',
          definition: 'Lũy thừa y = A·xᵇ ⇒ ln y = ln A + b·ln x (x, y > 0). Hàm mũ y = A·eᵇˣ ⇒ ln y = ln A + b·x (y > 0).',
          symbols: ['X\' = ln(x), Y\' = ln(y)', 'A = exp(a)'],
          assumptions: ['Kiểm tra điều kiện dương trước khi lấy log; lưu ý tối ưu sai số trên thang log khác thang gốc.'],
          derivationSteps: ['ln(A·xᵇ) = ln(A) + b·ln(x) ⇒ khớp OLS theo (ln x, ln y) rồi suy ngược A = eᵃ.'],
          counterexample: 'Sai lầm đại số: viết ln(x + y) = ln x + ln y (chỉ đúng cho phép NHÂN!).',
          keyFormulas: ['y = A x^b \\iff \\ln y = \\ln A + b\\ln x \\quad (x, y > 0)'],
          workedExample: {
            title: 'Bài mẫu (I do): Tuyến tính hóa y = 3·e^{0,5x}',
            steps: ['Lấy ln hai vế (với y > 0): ln y = ln(3) + 0,5x ≈ 1,099 + 0,5x.', 'Khớp OLS giữa x và ln y để tìm a ≈ ln(3), b ≈ 0,5.']
          },
          guidedCheck: {
            id: 'n84-guided',
            prompt: 'Bài cùng làm (We do): Nếu khớp OLS cho ln(y) = 1,0 + 0,5x, giá trị dự đoán y tại x = 2 theo phép nghịch đảo cơ bản là:',
            neutralHints: ['Tính ln(y) = 1,0 + 0,5×2 = 2,0 rồi lấy e².'],
            options: [
              { id: 'n84-1', label: 'e² ≈ 7,389', isCorrect: true },
              { id: 'n84-2', label: '2,000', isCorrect: false, misconceptionId: 'extrapolation-causation', why: '2,0 là giá trị của ln(ŷ) trên trục biến đổi; bắt buộc lấy hàm mũ e² ≈ 7,389 mới quay về thang đo gốc của y.' },
              { id: 'n84-3', label: 'ln(2) ≈ 0,693', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Phép nghịch đảo của ln(ŷ) = 2 là hàm mũ exp(2) = e², không phải lấy thêm ln(2).' }
            ],
            explanation: 'ln(ŷ) = 2 ⇒ ŷ = e² ≈ 7,389 (lưu ý có độ chệch nhẹ khi đổi ngược thang log sang trung bình gốc).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's84-case', variantId: 'v1',
            prompt: 'Có nên so sánh trực tiếp R² của mô hình trên thang y gốc với R² của mô hình trên thang ln(y) để chọn mô hình tốt hơn không?',
            neutralHints: ['Hai biến mục tiêu y và ln(y) có đơn vị và SST khác nhau.'],
            options: [
              { id: 's84-1', label: 'Không: cần quy về cùng thang đo gốc hoặc kiểm tra đồ thị phần dư và lỗi dự đoán trên tập Test', isCorrect: true },
              { id: 's84-2', label: 'Có: R² nào lớn hơn thì chắc chắn tốt hơn', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's84-3', label: 'Luôn chọn mô hình log', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'R² trên hai biến phụ thuộc khác nhau không so sánh trực tiếp được.'
          },
          transferQuestion: {
            id: 's84-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Mô hình hàm mũ y = A·e^{bx} (y > 0) khi tuyến tính hóa sẽ hồi quy tuyến tính giữa cặp biến nào?',
            options: [
              { id: 's84t-1', label: 'x (giữ nguyên) và ln(y)', isCorrect: true },
              { id: 's84t-2', label: 'ln(x) và y (giữ nguyên)', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's84t-3', label: 'x² và y²', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'ln(y) = ln(A) + b·x tuyến tính theo x và ln(y).'
          },
          freshVariant: {
            id: 's84-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một cột dữ liệu y có chứa vài giá trị bằng 0 và số âm. Phép biến đổi nào KHÔNG áp dụng trực tiếp được?',
            options: [
              { id: 's84t2-1', label: 'ln(y) (không xác định tại y ≤ 0)', isCorrect: true },
              { id: 's84t2-2', label: 'y + 10', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's84t2-3', label: '2y', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Logarit chỉ xác định trên miền dương hẳn.'
          }
        }
      },
      {
        id: 'ch08-coefficient-inference', code: '8.5', chapterId: 8, durationMin: 10,
        title: 'Suy luận (KTC & Kiểm định) cho hệ số góc β₁',
        objectiveId: 'ch8.coef-inference',
        objectiveText: 'Tính SE(b) = s/√S_{xx}, kiểm định H₀: β₁ = 0 với Student t (df = n − 2) và dựng KTC cho β₁.',
        prerequisiteIds: ['ch8.diagnostics', 'ch7.one-mean'], dataStatus: 'synthetic',
        dataNote: 'Bộ 8.2: b = 1,6; s ≈ 0,3162; S_{xx} = 5 ⇒ SE(b) ≈ 0,1414; t ≈ 11,314 (df = 2); CI 95% ≈ [0,992; 2,208].',
        refPages: { start: 5, end: 6 },
        locate: {
          scenario: 'Ở bộ 4 điểm 8.2, ta ước lượng được hệ số góc b = 1,6, s ≈ 0,3162 và S_{xx} = 5.',
          decisionQuestion: 'Liệu có đủ bằng chứng thống kê rằng hệ số góc thực β₁ ≠ 0 (x thực sự có liên hệ tuyến tính với y)?',
          predictionPrompt: 'Dự đoán: Với b = 1,6, SE(b) = s/√S_{xx} ≈ 0,1414 (df = 2), thống kê t kiểm định H₀: β₁ = 0 bằng:',
          predictionOptions: [
            { id: 'p85-a', label: 't = 1,6 / 0,1414 ≈ 11,314 (df = 2)', isCorrect: true },
            { id: 'p85-b', label: 't = 11,314 (df = 3)', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p85-c', label: 't = 1,6 / 0,3162 ≈ 5,06', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'SE(b) = √(0,1/5) ≈ 0,14142 ⇒ t = 1,6 / 0,14142 ≈ 11,3137 (df = n − 2 = 2); CI 95% = 1,6 ± 4,3027×0,14142 ≈ [0,992; 2,208].'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }] },
          intro: 'Quan sát sai số chuẩn hệ số góc SE(b) trên OLS Mini-Lab; lưu ý khi SSE = 0 (3 điểm thẳng hàng tuyệt đối) thì SE(b) = 0 và không chia cho 0.',
          check: {
            id: 'e85-check',
            prompt: 'Khi muốn kiểm định xem x có liên hệ tuyến tính với y không, ta kiểm định giả thuyết nào?',
            options: [
              { id: 'e85-1', label: 'H₀: β₁ = 0 đối với H₁: β₁ ≠ 0 (dùng Student t với df = n − 2)', isCorrect: true },
              { id: 'e85-2', label: 'H₀: b = 0 với df = n − 1', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'b tính được từ mẫu nên không cần kiểm định nó. Giả thuyết đặt cho β₁ của tổng thể, với df = n − 2.' },
              { id: 'e85-3', label: 'H₀: a = 0 với phân phối χ²', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'a là hệ số chặn, không nói x có liên hệ với y hay không. Câu hỏi này nằm ở độ dốc β₁.' }
            ],
            explanation: 'Giả thuyết luôn đặt về tham số tổng thể β₁ với df = n − 2.'
          }
        },
        navigate: {
          intuition: 'Càng nhiều điểm và x trải càng rộng (S_{xx} lớn), đường thẳng càng vững nên SE(b) = s/√S_{xx} càng nhỏ.',
          definition: 'SE(b) = s / √S_{xx}; t = (b − β₁₀) / SE(b) ~ t(n − 2); KTC cho β₁: b ± t_{α/2, n−2}·SE(b).',
          symbols: ['SE(b) = s/√S_{xx}', 'df = n − 2'],
          assumptions: ['Thỏa các giả định LINE của hồi quy tuyến tính; bác bỏ β₁ = 0 vẫn không tự chứng minh x gây ra y!'],
          derivationSteps: ['s = √(0,2/2) = 0,31623; SE(b) = 0,31623 / √5 = 0,14142; t = 1,6 / 0,14142 = 11,3137.'],
          counterexample: 'Dùng df = n − 1 là lỗi hay gặp nhất ở Chương 8.',
          keyFormulas: ['\\text{SE}(b) = \\frac{s}{\\sqrt{S_{xx}}},\\qquad t = \\frac{b - \\beta_{10}}{\\text{SE}(b)} \\sim t(n-2)'],
          workedExample: {
            title: 'Bài mẫu (I do): KTC 95% cho β₁ trên bộ 8.2',
            steps: ['df = 2, t*_{0,025; 2} = 4,3027.', 'CI 95% = 1,6 ± 4,3027 × 0,14142 = [0,9915; 2,2085] (không chứa 0).']
          },
          guidedCheck: {
            id: 'n85-guided',
            prompt: 'Bài cùng làm (We do): Cho n = 12, b = 2,0, s = 3,0, S_{xx} = 36. Tính SE(b) và t (H₀: β₁ = 0):',
            neutralHints: ['SE(b) = 3 / √36 = 0,5; df = 10.'],
            options: [
              { id: 'n85-1', label: 'SE(b) = 0,5 và t = +4,0 (df = 10)', isCorrect: true },
              { id: 'n85-2', label: 'SE(b) = 0,5 và t = +4,0 (df = 11)', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hồi quy đơn ước lượng 2 tham số (a và b) nên bậc tự do là df = n − 2 = 12 − 2 = 10, không phải n − 1 = 11.' },
              { id: 'n85-3', label: 'SE(b) = 3/36 và t = 24', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Công thức SE(b) = s/√S_{xx} phải LẤY CĂN bậc hai của S_{xx} = 36 (ra 3/6 = 0,5), không chia thẳng cho 36.' }
            ],
            explanation: 'SE(b) = 3/6 = 0,5 ⇒ t = 2,0/0,5 = 4,0 với df = 12 − 2 = 10.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's85-case', variantId: 'v1',
            prompt: 'Vì KTC 95% cho β₁ là [0,99; 2,21] không chứa 0, ta có kết luận gì về kiểm định 2 phía H₀: β₁ = 0 ở α = 0,05?',
            neutralHints: ['KTC 95% không chứa giá trị 0 tương đương bác bỏ H₀ hai phía ở α = 0,05.'],
            options: [
              { id: 's85-1', label: 'Bác bỏ H₀: β₁ = 0 ở mức α = 0,05 (có bằng chứng liên hệ tuyến tính dương, dưới giả định mô hình)', isCorrect: true },
              { id: 's85-2', label: 'Chưa bác bỏ H₀', isCorrect: false, misconceptionId: 'misread-pvalue' },
              { id: 's85-3', label: 'Chứng minh x là nguyên nhân trực tiếp gây ra y', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'KTC 95% không chứa 0 ⇔ bác bỏ H₀ hai phía ở α = 0,05.'
          },
          transferQuestion: {
            id: 's85-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hồi quy trên n = 18 quan sát cho b = 0,8, SE(b) = 0,2. Kiểm định H₀: β₁ = 0 có thống kê t và bậc tự do là:',
            options: [
              { id: 's85t-1', label: 't = 4,0 với df = 16', isCorrect: true },
              { id: 's85t-2', label: 't = 4,0 với df = 17', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's85t-3', label: 't = 0,16 với df = 16', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 't = 0,8 / 0,2 = 4,0; df = 18 − 2 = 16.'
          },
          freshVariant: {
            id: 's85-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Nếu KTC 95% cho hệ số góc β₁ là [−0,15; +0,42], kết luận đúng ở α = 0,05 là:',
            options: [
              { id: 's85t2-1', label: 'Chưa đủ bằng chứng bác bỏ H₀: β₁ = 0 vì khoảng chứa 0', isCorrect: true },
              { id: 's85t2-2', label: 'Bác bỏ H₀ vì cận trên dương', isCorrect: false, misconceptionId: 'misread-ci' },
              { id: 's85t2-3', label: 'Chứng minh β₁ chắc chắn bằng 0', isCorrect: false, misconceptionId: 'accept-h0-fallacy' }
            ],
            explanation: 'Khoảng tin cậy chứa 0 ⇒ chưa đủ bằng chứng bác bỏ H₀.'
          }
        }
      },
      {
        id: 'ch08-intervals', code: '8.6', chapterId: 8, durationMin: 10,
        title: 'Khoảng tin cậy trung bình (CI) vs Khoảng dự đoán cá thể (PI)',
        objectiveId: 'ch8.intervals',
        objectiveText: 'Phân biệt công thức và độ rộng của CI cho E(Y|x₀) với PI cho một quan sát mới Y₀ (thêm số hạng +1 dưới căn).',
        prerequisiteIds: ['ch8.coef-inference'], dataStatus: 'synthetic',
        dataNote: 'Bộ 8.2 tại x₀ = 2,5: ŷ = 4,5; CI 95% ≈ [3,82; 5,18]; PI 95% ≈ [2,98; 6,02].',
        refPages: { start: 6, end: 7 },
        locate: {
          scenario: 'Cùng tại x₀ = 2,5, hai câu hỏi khác nhau: (A) ước lượng thời gian TRUNG BÌNH của nhiều lần chạy tại x₀ = 2,5; (B) dự đoán thời gian của MỘT lần chạy mới cụ thể.',
          decisionQuestion: 'Khoảng nào rộng hơn — CI trung bình hay PI dự đoán cá thể — và vì sao?',
          predictionPrompt: 'Dự đoán: Tại cùng x₀ = 2,5 trên bộ 8.2 (ŷ = 4,5), cặp khoảng 95% nào đúng?',
          predictionOptions: [
            { id: 'p86-a', label: 'PI [2,98; 6,02] rộng hơn hẳn CI [3,82; 5,18] vì có thêm nhiễu cá thể (+1 dưới căn)', isCorrect: true },
            { id: 'p86-b', label: 'CI và PI giống hệt nhau vì cùng tại x₀ = 2,5', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' },
            { id: 'p86-c', label: 'CI rộng hơn PI', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' }
          ],
          predictionReveal: 'SE_CI = s√(1/4) ≈ 0,1581 ⇒ CI [3,82; 5,18]; SE_PI = s√(1 + 1/4) ≈ 0,3536 ⇒ PI [2,98; 6,02].'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }], showIntervals: true },
          intro: 'Nhập các giá trị x₀ khác nhau (gần x̄ = 2,5 vs gần biên vs ngoài miền) để thấy cả CI và PI mở rộng dần khi xa x̄, và PI luôn rộng hơn CI.',
          check: {
            id: 'e86-check',
            prompt: 'Tại giá trị x₀ nào thì cả CI và PI đều HẸP NHẤT?',
            options: [
              { id: 'e86-1', label: 'Tại x₀ = x̄ (vì số hạng (x₀ − x̄)²/S_{xx} bằng 0)', isCorrect: true },
              { id: 'e86-2', label: 'Tại x₀ = 0', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval', why: 'Khi x₀ = 0 khác x̄, số hạng (0 − x̄)²/S_{xx} > 0 làm cả hai khoảng phình rộng thêm so với tại tâm x̄.' },
              { id: 'e86-3', label: 'Tại x₀ = x_max', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval', why: 'Tại rìa x_max khoảng cách |x_max − x̄| đạt cực đại trong mẫu khiến hai dải mở rộng nhất chứ không hẹp nhất.' }
            ],
            explanation: 'Càng xa tâm x̄, bất định của độ dốc b càng khuếch đại sai số dự đoán.'
          }
        },
        navigate: {
          intuition: 'Dự đoán một lần chạy mới chịu hai nguồn bất định: (1) bất định vị trí đường thẳng trung bình, CỘNG THÊM (2) nhiễu ngẫu nhiên riêng của lần chạy đó (σ²).',
          definition: 'CI cho E(Y|x₀): ŷ₀ ± t*·s√(1/n + (x₀−x̄)²/S_{xx}). PI cho Y₀ mới: ŷ₀ ± t*·s√(1 + 1/n + (x₀−x̄)²/S_{xx}).',
          symbols: ['CI: khoảng tin cậy trung bình', 'PI: khoảng dự đoán cá thể (luôn rộng hơn CI)'],
          assumptions: ['Chỉ đáng tin trong miền [x_min; x_max]; ngoại suy không được bảo chứng.'],
          derivationSteps: ['Tại x₀ = 2,5 (= x̄): SE_CI = 0,31623 × 0,5 = 0,1581; SE_PI = 0,31623 × √1,25 = 0,3536.'],
          counterexample: 'Dùng CI trung bình hẹp để cam kết SLA cho MỘT yêu cầu đơn lẻ sẽ khiến tỷ lệ vi phạm SLA cao hơn nhiều so với 5%!',
          keyFormulas: ['\\text{SE}_{\\text{CI}} = s\\sqrt{\\frac{1}{n} + \\frac{(x_0-\\bar{x})^2}{S_{xx}}},\\qquad \\text{SE}_{\\text{PI}} = s\\sqrt{1 + \\frac{1}{n} + \\frac{(x_0-\\bar{x})^2}{S_{xx}}}'],
          workedExample: {
            title: 'Bài mẫu (I do): Bộ 8.2 tại x₀ = 2,5 (df = 2, t* = 4,3027)',
            steps: [
              'CI 95%: 4,5 ± 4,3027×0,1581 = [3,8197; 5,1803].',
              'PI 95%: 4,5 ± 4,3027×0,3536 = [2,9788; 6,0212].'
            ]
          },
          guidedCheck: {
            id: 'n86-guided',
            prompt: 'Bài cùng làm (We do): Nếu n tiến tới vô cùng (n → ∞), độ rộng của CI và PI lần lượt tiến tới:',
            neutralHints: ['1/n → 0 nhưng số hạng “+ 1” trong PI không mất đi!'],
            options: [
              { id: 'n86-1', label: 'CI co về 0, còn PI vẫn giữ độ rộng tối thiểu ±z*·σ do nhiễu cá thể', isCorrect: true },
              { id: 'n86-2', label: 'Cả hai đều co về 0', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval', why: 'Khi n → ∞ chỉ đường hồi quy chính xác hơn (CI → 0), nhưng nhiễu cá thể s vẫn còn nên PI dừng ở ±z*·σ chứ không về 0.' },
              { id: 'n86-3', label: 'Cả hai đều không đổi', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval', why: 'Trong CI không có số 1 nên khi n → ∞ thì 1/n + (x₀−x̄)²/S_{xx} → 0 làm CI hẹp dần về 0.' }
            ],
            explanation: 'Nhiễu không thể khử ε của một quan sát cá thể luôn tồn tại ngay cả khi biết chính xác đường thẳng thật.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's86-case', variantId: 'v1',
            prompt: 'Khi khách hàng hỏi: “Lô dữ liệu 45k mẫu tiếp theo của tôi sẽ chạy hết bao lâu (độ tin cậy 95%)?”, ta phải gửi khoảng nào?',
            neutralHints: ['Đây là MỘT lần chạy cá thể mới.'],
            options: [
              { id: 's86-1', label: 'Khoảng dự đoán PI 95% (vì hỏi thời gian của một lần chạy đơn lẻ mới)', isCorrect: true },
              { id: 's86-2', label: 'Khoảng tin cậy trung bình CI 95%', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' },
              { id: 's86-3', label: 'Chỉ gửi đúng một số ŷ₀', isCorrect: false, misconceptionId: 'misread-ci' }
            ],
            explanation: 'Dự đoán một trường hợp mới phải dùng PI.'
          },
          transferQuestion: {
            id: 's86-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Cho n = 10, x̄ = 5, S_{xx} = 100, s = 2. Tại x₀ = 5, tỷ số SE_PI / SE_CI bằng:',
            options: [
              { id: 's86t-1', label: '√(1 + 0,1) / √(0,1) = √11 ≈ 3,317 lần', isCorrect: true },
              { id: 's86t-2', label: '1,0 lần', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' },
              { id: 's86t-3', label: '2,0 lần', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' }
            ],
            explanation: 'SE_CI = 2√0,1; SE_PI = 2√1,1 ⇒ tỷ số = √11 ≈ 3,317.'
          },
          freshVariant: {
            id: 's86-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Càng dự đoán ở x₀ xa trung bình x̄ hơn (nhưng vẫn trong miền), khoảng dự đoán PI sẽ:',
            options: [
              { id: 's86t2-1', label: 'Rộng dần ra do số hạng (x₀ − x̄)²/S_{xx} tăng', isCorrect: true },
              { id: 's86t2-2', label: 'Hẹp dần lại', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' },
              { id: 's86t2-3', label: 'Giữ nguyên độ rộng ở mọi x₀', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval' }
            ],
            explanation: 'Độ rộng cả CI và PI đều tăng theo khoảng cách |x₀ − x̄|.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch08-capstone',
      title: 'Capstone Chương 8 (Khớp OLS, Phần dư, Suy luận & Dự đoán có giới hạn)',
      items: [
        {
          id: 'cp8-q1', variantId: 'v1', objectiveId: 'ch8.ols', isTransfer: true,
          prompt: 'Trên tập benchmark x = [1, 2, 3, 4], y = [2, 4, 5, 7], bộ kết quả (b, a, R², df) đúng là:',
          options: [
            { id: 'cp8-1a', label: 'b = 1,6; a = 0,5; R² ≈ 0,9846; df = 2', isCorrect: true },
            { id: 'cp8-1b', label: 'b = 1,6; a = 0,5; R² ≈ 0,9846; df = 3', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'cp8-1c', label: 'b = 0,5; a = 1,6; R² ≈ 0,9846; df = 2', isCorrect: false, misconceptionId: 'extrapolation-causation' }
          ],
          explanation: 'S_{xx}=5, S_{xy}=8 ⇒ b=1,6; a=0,5; R²=12,8/13≈0,9846; df=4−2=2.'
        },
        {
          id: 'cp8-q2', variantId: 'v1', objectiveId: 'ch8.intervals', isTransfer: true,
          prompt: 'Khi dự đoán thời gian chạy của MỘT tác vụ mới tại x₀ nằm ngoài miền dữ liệu huấn luyện, phát biểu đúng là:',
          options: [
            { id: 'cp8-2a', label: 'Cần dùng PI (không phải CI) và phải cảnh báo rủi ro ngoại suy ngoài miền quan sát', isCorrect: true },
            { id: 'cp8-2b', label: 'Dùng CI và khẳng định chắc chắn đúng nếu R² > 0,95', isCorrect: false, misconceptionId: 'mean-vs-prediction-interval', why: 'CI nói về trung bình tại x₀, không phải một tác vụ mới. R² cao trong miền cũ cũng không bảo đảm ngoài miền.' },
            { id: 'cp8-2c', label: 'Ngoại suy luôn an toàn với OLS', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Ngoài miền dữ liệu không có quan sát để kiểm tra quan hệ còn giữ dạng đường thẳng hay không.' }
          ],
          explanation: 'Quan sát cá thể dùng PI và luôn cảnh báo ngoại suy khi x₀ ngoài [x_min; x_max].'
        },
        {
          id: 'cp8-q3', variantId: 'v1', objectiveId: 'ch8.ols', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số (không cho sẵn S_{xx}, S_{xy}): Cho 4 điểm (1, 3), (2, 4), (3, 6), (4, 7). Tự tính hệ số góc OLS b:',
          answer: 1.4, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'extrapolation-causation',
          explanation: 'x̄ = 2,5; ȳ = 5; S_{xx} = 5; S_{xy} = (−1,5)(−2)+(−0,5)(−1)+(0,5)(1)+(1,5)(2) = 7 ⇒ b = 7/5 = 1,4 (a = 1,5).'
        },
        {
          id: 'cp8-q4', variantId: 'v1', objectiveId: 'ch8.coef-inference', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Hồi quy tuyến tính đơn trên n = 22 quan sát cho b = 1,5 và SE(b) = 0,5. Tính giá trị thống kê t kiểm định H₀: β₁ = 0:',
          answer: 3, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'wrong-df-n',
          explanation: 't = (b − 0) / SE(b) = 1,5 / 0,5 = 3,0 (với bậc tự do df = n − 2 = 20).'
        },
        {
          id: 'cp8-q5', variantId: 'v1', objectiveId: 'ch8.transform', isTransfer: true,
          prompt: 'Chọn phương pháp: Đồ thị phần dư cho thấy đường cong hình chữ U rõ rệt với x > 0, y > 0 tuân theo dạng y ≈ A·xᵇ. Nên xử lý thế nào?',
          options: [
            { id: 'cp8-5a', label: 'Tuyến tính hóa bằng ln(y) theo ln(x) (log-log), sau đó kiểm tra lại đồ thị phần dư', isCorrect: true },
            { id: 'cp8-5b', label: 'Giữ nguyên đường thẳng cũ vì R² đã trên 0,85', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'R² trên 0,85 không sửa được việc sai dạng. Phần dư còn hình chữ U thì dự đoán lệch có hệ thống.' },
            { id: 'cp8-5c', label: 'Xóa bớt các điểm ở giữa để đường thẳng khớp hơn', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Xóa dữ liệu để đường khớp hơn là làm sai lệch bằng chứng. Cần đổi mô hình, ví dụ biến đổi log-log.' }
          ],
          explanation: 'Khi quan hệ là lũy thừa y = A·xᵇ (x, y > 0), biến đổi log-log đưa về ln(y) = ln(A) + b·ln(x).'
        },
        {
          id: 'cp8-q6', variantId: 'v1', objectiveId: 'ch8.diagnostics', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Mô hình hồi quy tuyến tính đơn trên n = 12 quan sát có SST = 50 và SSE = 10. Tính hệ số xác định R²:',
          answer: 0.8, tolerance: 0.01, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'extrapolation-causation',
          explanation: 'R² = 1 − SSE / SST = 1 − 10 / 50 = 0,80 (80%).'
        },
        {
          id: 'cp8-q7', variantId: 'v1', objectiveId: 'ch8.scatter', isTransfer: true, kind: 'numeric',
          prompt: 'Dữ liệu giả lập: ba điểm (1; 3), (2; 4), (3; 8). Tính tổng tích độ lệch Sxy = Σ(x − x̄)(y − ȳ):',
          answer: 5, tolerance: 0.001, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'extrapolation-causation',
          explanation: 'x̄ = 2, ȳ = 5: (−1)(−2) + 0·(−1) + 1·3 = 5. Dấu dương cho biết xu hướng đi lên, không chứng minh nhân quả.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Khớp đường thẳng OLS → b = S_{xy}/S_{xx}, a = ȳ − bx̄ (kiểm tra S_{xx} > 0).',
        'Đánh giá fit → s² = SSE/(n − 2), R² = 1 − SSE/SST; vẽ phần dư kiểm tra dạng cong.',
        'Suy luận β₁ → t = b / (s/√S_{xx}) với df = n − 2.',
        'Dự đoán tại x₀ → trung bình dùng CI; một cá thể mới dùng PI (có +1 dưới căn); cảnh báo nếu x₀ ngoài miền.'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH08: Hồi quy tuyến tính đơn và kiểm định hệ số góc',
        prompt: 'Cho 4 cặp (1,2), (2,4), (3,5), (4,7). Tìm đường OLS, tính R², s², SE(b) và kiểm định H₀: β₁ = 0 (α = 0,05).',
        solutionSteps: [
          'x̄ = 2,5; ȳ = 4,5; S_{xx} = 5; S_{xy} = 8; SST = 13.',
          'b = 8/5 = 1,6; a = 4,5 − 1,6×2,5 = 0,5 ⇒ ŷ = 0,5 + 1,6x.',
          'SSE = 0,2; R² = 1 − 0,2/13 ≈ 0,9846; df = 2; s² = 0,1 ⇒ s ≈ 0,3162.',
          'SE(b) = 0,3162/√5 ≈ 0,1414 ⇒ t = 1,6/0,1414 ≈ 11,314 > t_{0,025; 2} = 4,303 ⇒ Bác bỏ H₀.'
        ]
      }
    }
  }
};
