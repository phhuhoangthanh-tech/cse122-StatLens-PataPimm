/**
 * StatLens Deep Curriculum V4.0 — Chương 1 đến Chương 4 (js/modules/curriculum/ch01-ch04.js)
 * Giáo trình web tự đủ kiến thức (PDF-free), gồm:
 * - CH01: 8 micro-lessons + 1 checkpoint (9 đơn vị)
 * - CH02: 5 micro-lessons + 1 checkpoint (6 đơn vị)
 * - CH03: 4 micro-lessons + 1 checkpoint (5 đơn vị)
 * - CH04: 4 micro-lessons + 1 checkpoint (5 đơn vị)
 * Kèm ngân hàng Ôn thi (tóm tắt có điều kiện, cây nhận dạng, bài mẫu tự luận, biến thể v1/v2).
 */

export const CH01_TO_CH04 = {
  1: {
    chapterId: 1,
    code: 'CH01',
    title: 'Xác suất cơ bản và các định lý',
    coreQuestion: 'Làm sao mô hình hóa đúng không gian khả năng, đếm không trùng và cập nhật xác suất khi có điều kiện mới?',
    legacyLessonId: 'ch01-prob-bayes-intro',
    aiConnection: {
      problem: 'Phân tích độ tin cậy hệ thống nhiều thành phần, lọc cảnh báo sự kiện và thiết lập nền tảng cho suy luận Bayes.',
      mathObject: 'Không gian mẫu Ω, biến cố tập hợp, xác suất có điều kiện P(A|B) và biến cố độc lập.',
      limit: 'Mọi mô hình đếm đồng khả năng hay nhân xác suất độc lập đều đòi hỏi kiểm tra giả định thực tế trước khi áp dụng.'
    },
    reference: { materialId: 'mat-1-1', file: 'assets/materials/chuong-1.pdf', physicalPages: 7, printedRange: '1–7' },
    lessons: [
      {
        id: 'ch01-sample-space', code: '1.1', chapterId: 1, durationMin: 10,
        title: 'Phép thử ngẫu nhiên, không gian mẫu Ω và sơ đồ cây',
        objectiveId: 'ch1.sample-space',
        objectiveText: 'Xác định phép thử ngẫu nhiên, liệt kê đầy đủ Ω bằng sơ đồ cây và nhận diện khi các điểm mẫu không đồng khả năng.',
        prerequisiteIds: [], dataStatus: 'synthetic',
        dataNote: 'Phép thử 2 giai đoạn đồng xu–xúc xắc minh họa trọng số nhánh không đồng khả năng.',
        refPages: { start: 1, end: 1 },
        locate: {
          scenario: 'Một cửa hàng giả lập có 1.000 đơn: 700 đơn thanh toán trước và 300 đơn thanh toán khi nhận hàng. Trong nhóm trả trước có 10% đơn bị hủy, trong nhóm trả khi nhận hàng có 25% bị hủy.',
          decisionQuestion: 'Chọn ngẫu nhiên một đơn. Mỗi đơn rơi vào 1 trong 4 loại (trả trước hay khi nhận, hủy hay giữ). Có 2 loại là “hủy”, vậy khả năng đơn bị hủy có phải 2/4 = 50% không?',
          predictionPrompt: 'Dự đoán trước khi đếm: tỷ lệ đơn bị hủy trong cả 1.000 đơn thế nào?',
          predictionOptions: [
            { id: 'p11-a', label: 'Thấp hơn nhiều so với 50%, vì mỗi loại có số đơn khác nhau', isCorrect: true },
            { id: 'p11-b', label: 'Đúng 50%, vì 2 loại “hủy” trên 4 loại', isCorrect: false, misconceptionId: 'equiprobability-bias' },
            { id: 'p11-c', label: 'Đúng 35%, vì cộng 10% với 25%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          predictionReveal: 'Bốn loại đơn không đông như nhau: 70 + 75 = 145 đơn hủy trên 1.000 đơn, tức 14,5%.'
        },
        explore: {
          widget: 'event-tree',
          preset: { mode: 'coin-die' },
          intro: 'Quan sát sơ đồ cây 2 tầng bên dưới, kiểm tra tổng trọng số 8 lá = 1 và đối chiếu mô phỏng có seed với xác suất lý thuyết.',
          checkIntro: 'Thí nghiệm này: tung đồng xu cân đối (N = ngửa, S = sấp). Ra S thì tung xu lần nữa, được SS hoặc SN. Ra N thì gieo xúc xắc, được N1 đến N6 (N5 nghĩa là ngửa rồi gieo ra mặt 5).',
          check: {
            id: 'e11-check',
            prompt: 'Tung một đồng xu cân đối: ra Sấp thì tung thêm một đồng xu, ra Ngửa thì gieo một xúc xắc cân đối 6 mặt. Cây có 8 kết quả: SS, SN và N1 đến N6. Vì sao công thức cổ điển |A|/|Ω| = 2/8 không dùng được cho biến cố {N5, N6}?',
            options: [
              { id: 'e11-1', label: 'Vì các điểm mẫu có trọng số khác nhau (SS, SN là 1/4 còn N1..N6 là 1/12)', isCorrect: true },
              { id: 'e11-2', label: 'Vì 8 là số chẵn nên không chia hết cho 6', isCorrect: false, why: 'Số chẵn hay lẻ không quyết định gì. Công thức đếm hỏng vì tám lá nặng khác nhau.' },
              { id: 'e11-3', label: 'Vì cây xác suất luôn có tổng lớn hơn 1', isCorrect: false, why: 'Các lá của một cây luôn cộng lại đúng bằng 1.' }
            ],
            explanation: 'Định nghĩa cổ điển P(A) = |A|/|Ω| đòi hỏi mọi điểm mẫu trong Ω phải đồng khả năng.'
          }
        },
        navigate: {
          whyItMatters: 'Mọi bài toán xác suất — từ tung đồng xu đến định tuyến lưu lượng mạng — đều bắt đầu bằng việc liệt kê đủ mọi kịch bản có thể xảy ra mà không bỏ sót hay gán sai trọng số.',
          intuition: 'Trước khi tính bất kỳ xác suất nào, ta phải biết “tập tất cả những gì có thể xảy ra” (Ω) và trọng số của từng kết quả cơ bản.',
          definition: 'Phép thử ngẫu nhiên là quá trình có kết quả không biết trước chắc chắn. Không gian mẫu Ω là tập mọi kết quả sơ cấp ω. Biến cố A là một tập con A ⊆ Ω (kể cả ∅ và Ω). Công thức cộng khối lượng điểm P(A) = Σ_{ω∈A} P(ω) áp dụng cho không gian hữu hạn hoặc đếm được (không dùng cộng điểm cho mô hình liên tục).',
          glossary: [
            { term: 'Phép thử ngẫu nhiên', meaning: 'Hành động lặp lại được nhưng kết quả từng lần không đoán chắc (VD: đi học gặp mưa hay nắng, tung xu, gửi 1 gói tin).' },
            { term: 'Không gian mẫu Ω', meaning: 'Danh sách đầy đủ và không trùng lặp mọi kết quả sơ cấp có thể xảy ra.' },
            { term: 'Biến cố (A ⊆ Ω)', meaning: 'Nhóm các kết quả mà ta quan tâm — một tập con của Ω, bao gồm cả biến cố không thể ∅ và biến cố chắc chắn Ω.' }
          ],
          symbols: ['Ω: không gian mẫu', 'ω ∈ Ω: điểm mẫu (kết quả sơ cấp)', 'A ⊆ Ω: biến cố (gồm cả ∅ và Ω)', 'P(∅) = 0, P(Ω) = 1'],
          assumptions: ['Các nhánh rời khỏi cùng một nút trên sơ đồ cây phải xung khắc và phủ hết mọi khả năng (tổng xác suất = 1).', 'Công thức P(A) = |A|/|Ω| chỉ áp dụng khi Ω hữu hạn và mọi kết quả đều đồng khả năng. Ví dụ tung 2 đồng xu cân đối: 4 kết quả đồng khả năng nếu hai lần tung độc lập.'],
          derivationSteps: [
            'Bước 1: Liệt kê tầng 1 — S (p = 1/2) và N (p = 1/2).',
            'Bước 2: Từ S rẽ SS (1/2×1/2 = 1/4), SN (1/4); từ N rẽ N1..N6 (mỗi lá 1/2×1/6 = 1/12).',
            'Bước 3: Kiểm tra chuẩn hóa: 2×(1/4) + 6×(1/12) = 1/2 + 1/2 = 1.',
            'Bước 4: Cộng trọng số các lá thuộc A = {N5, N6}: P(A) = 1/12 + 1/12 = 1/6.'
          ],
          counterexample: 'Tung 2 đồng xu và đếm số mặt ngửa {0, 1, 2}: 3 giá trị này KHÔNG đồng khả năng (1/4, 1/2, 1/4) vì kết quả 1 ngửa gồm 2 điểm mẫu (SN, NS).',
          keyFormulas: ['\\sum_{\\omega \\in \\Omega} P(\\omega) = 1,\\quad P(A) = \\sum_{\\omega \\in A} P(\\omega)'],
          workedExamples: [
            {
              title: 'Bài mẫu 1 (Cơ bản — Tung 2 đồng xu cân đối)',
              steps: [
                'Liệt kê không gian mẫu đồng khả năng: Ω = {SS, SN, NS, NN} (4 kết quả, mỗi kết quả có xác suất 1/4).',
                'Biến cố A = “ra đúng 1 mặt Ngửa” = {SN, NS} gồm 2 kết quả.',
                'Vì 4 kết quả đồng khả năng nên P(A) = 2/4 = 1/2 (không phải 1/3 khi chỉ đếm số mặt ngửa {0, 1, 2}).'
              ]
            },
            {
              title: 'Bài mẫu 2 (Đầy đủ — Phép thử 2 tầng đồng xu–xúc xắc)',
              steps: [
                'Phép thử: tung đồng xu cân đối; ra S thì tung đồng xu lần hai, ra N thì tung xúc xắc. Ω = {SS, SN, N1, …, N6}.',
                'Trọng số lá: SS, SN mỗi lá 1/2 × 1/2 = 1/4; N1…N6 mỗi lá 1/2 × 1/6 = 1/12. Tổng 8 lá bằng 1.',
                'Biến cố C = {SN, N1, N3, N5}: P(C) = 1/4 + 3 × 1/12 = 1/2 (đếm lá sẽ ra 4/8, trùng kết quả ở đây chỉ là ngẫu nhiên).'
              ]
            }
          ],
          workedExample: {
            title: 'Bài mẫu (I do): Tính xác suất biến cố C = {SN, N1, N3, N5} ở phép thử đồng xu–xúc xắc',
            steps: [
              'Phép thử: tung đồng xu cân đối; ra S thì tung đồng xu lần hai, ra N thì tung xúc xắc.',
              'Trọng số lá: SS, SN mỗi lá 1/4; N1…N6 mỗi lá 1/12.',
              'P(C) = 1/4 + 3 × 1/12 = 1/2.'
            ]
          },
          guidedCheck: {
            id: 'n11-guided',
            prompt: 'Bài cùng làm (We do): Tung một đồng xu cân đối: ra Sấp thì tung thêm một đồng xu, ra Ngửa thì gieo một xúc xắc cân đối 6 mặt. Tính xác suất biến cố C = “ra nhánh Ngửa và mặt xúc xắc là số chẵn {N2, N4, N6}”.',
            neutralHints: ['Xác định mỗi lá N2, N4, N6 có trọng số bao nhiêu?', 'Cộng trọng số của đúng 3 lá thuộc C.'],
            options: [
              { id: 'n11-1', label: '3 × (1/12) = 1/4 (25%)', isCorrect: true },
              { id: 'n11-2', label: '3/8 (37,5%)', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'Bạn đếm 3 lá trên 8 lá, như thể tám lá nặng bằng nhau. Mỗi lá N chỉ nặng 1/12.' },
              { id: 'n11-3', label: '3/6 = 1/2 (50%)', isCorrect: false, why: '1/2 là xác suất ra mặt chẵn khi đã biết đồng xu Ngửa. Còn phải nhân với P(Ngửa) = 1/2.' }
            ],
            explanation: 'C gồm 3 lá, mỗi lá có xác suất 1/12 ⇒ P(C) = 3/12 = 1/4.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's11-case', variantId: 'v1',
            prompt: 'Quay lại tình huống gốc: nếu biến cố D = {SS, N6}, xác suất P(D) bằng bao nhiêu?',
            neutralHints: ['Tính riêng trọng số lá SS và lá N6 trên sơ đồ cây rồi cộng lại.'],
            options: [
              { id: 's11-1', label: '1/4 + 1/12 = 1/3 (≈ 33,33%)', isCorrect: true },
              { id: 's11-2', label: '2/8 = 1/4 (25%)', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's11-3', label: '1/4 × 1/12 = 1/48', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'SS và N6 là hai lá rời nhau với trọng số 1/4 và 1/12 ⇒ P(D) = 3/12 + 1/12 = 4/12 = 1/3.'
          },
          transferQuestion: {
            id: 's11-transfer', variantId: 'v1', isTransfer: true, kind: 'numeric',
            prompt: 'Chuyển giao độc lập (tự tính số): Một pipeline CI chạy test nhanh (80% đạt, 20% lỗi). Nếu đạt thì dừng; nếu lỗi thì chạy thêm test sâu với 2 kết quả: lỗi thật (70%) hoặc lỗi môi trường (30%). Tính xác suất một lần chạy kết thúc ở trạng thái “lỗi thật”:',
            answer: 0.14, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'equiprobability-bias',
            explanation: 'Theo sơ đồ cây 2 tầng: nhánh “lỗi nhanh → lỗi thật” có trọng số 0,20 × 0,70 = 0,14 (14%).'
          },
          freshVariant: {
            id: 's11-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một hệ thống phân loại gửi 60% ảnh vào mô hình nhẹ (10% lỗi) và 40% ảnh vào mô hình nặng (5% lỗi). Xác suất một ảnh đi qua mô hình nặng và bị lỗi là:',
            options: [
              { id: 's11t2-1', label: '0,40 × 0,05 = 0,02 (2%)', isCorrect: true },
              { id: 's11t2-2', label: '0,05 (5%)', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's11t2-3', label: '1/4 = 25%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: 'Trọng số nhánh “mô hình nặng → lỗi” là 0,40 × 0,05 = 0,02 (2%).'
          }
        }
      },
      {
        id: 'ch01-event-algebra', code: '1.2', chapterId: 1, durationMin: 10,
        title: 'Phép toán biến cố, xung khắc và luật De Morgan',
        objectiveId: 'ch1.event-algebra',
        objectiveText: 'Diễn đạt mệnh đề tự nhiên sang phép toán tập hợp (hợp, giao, phần bù, đúng một) và áp dụng đúng luật De Morgan.',
        prerequisiteIds: ['ch1.sample-space'], dataStatus: 'synthetic',
        dataNote: 'Tập 1.000 email minh họa: A = spam (200), B = chứa link rút gọn (150), giao A∩B = 120.',
        refPages: { start: 1, end: 3 },
        locate: {
          scenario: 'Lớp 60 sinh viên: 30 bạn ở CLB AI (A), 25 bạn ở CLB Web (B), 12 bạn ở cả hai.',
          decisionQuestion: 'Những bạn KHÔNG ở CLB AI VÀ KHÔNG ở CLB Web viết bằng ký hiệu nào, và có bao nhiêu bạn?',
          predictionPrompt: 'Dự đoán: phủ định của “ở ít nhất một CLB” (A ∪ B) là biểu thức nào?',
          predictionOptions: [
            { id: 'p12-a', label: 'Aᶜ ∩ Bᶜ (không AI VÀ không Web), gồm 17 bạn', isCorrect: true },
            { id: 'p12-b', label: 'Aᶜ ∪ Bᶜ (không AI HOẶC không Web), gồm 48 bạn', isCorrect: false, misconceptionId: 'de-morgan-negation' },
            { id: 'p12-c', label: '60 − 30 − 25, gồm 5 bạn', isCorrect: false, misconceptionId: 'union-double-count' }
          ],
          predictionReveal: 'Ít nhất một CLB: 30 + 25 − 12 = 43 bạn. Không CLB nào: 60 − 43 = 17 bạn, tức (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.'
        },
        explore: {
          widget: 'conditional-table',
          preset: { total: 1000, countA: 200, countB: 150, joint: 120, focusMode: 'algebra' },
          intro: 'Đổi số bạn ở cả hai CLB và xem bốn nhóm: cả hai, chỉ AI, chỉ Web, không CLB nào. Bốn nhóm luôn cộng đủ sĩ số.',
          check: {
            id: 'e12-check',
            prompt: 'Lớp 60 bạn, 30 ở CLB AI, 25 ở CLB Web, 12 ở cả hai. Bao nhiêu bạn ở ĐÚNG MỘT câu lạc bộ?',
            options: [
              { id: 'e12-1', label: '31 bạn', isCorrect: true },
              { id: 'e12-2', label: '43 bạn', isCorrect: false, why: '43 là số bạn ở ít nhất một CLB, vẫn gồm 12 bạn ở cả hai. Đúng một thì bỏ 12 bạn đó: 43 − 12 = 31.' },
              { id: 'e12-3', label: '12 bạn', isCorrect: false, why: '12 là phần chung. Câu hỏi lấy hai phần nằm ngoài phần chung.' }
            ],
            explanation: 'Chỉ AI = 30 − 12 = 18; chỉ Web = 25 − 12 = 13; đúng một CLB = 31 bạn.'
          }
        },
        navigate: {
          intuition: '12 người có tên ở cả hai danh sách được tính hai lần khi cộng 30 + 25, nên bỏ bớt đúng một lần. Trước khi tính, đọc kỹ đề hỏi “ít nhất một”, “đúng một” hay “không nhóm nào”.',
          definition: 'Với A, B ⊂ Ω: hợp A ∪ B (ít nhất một xảy ra), giao A ∩ B (cả hai cùng xảy ra), phần bù Aᶜ = Ω \\ A. Hai biến cố xung khắc nếu A ∩ B = ∅.',
          symbols: ['A ∪ B (hay A + B): hợp', 'A ∩ B (hay AB): giao', 'Aᶜ (hay Ā): phần bù', 'A ∩ B = ∅: xung khắc'],
          assumptions: ['4 ô của bảng 2×2 (A∩B, A∩Bᶜ, Aᶜ∩B, Aᶜ∩Bᶜ) đôi một xung khắc và cộng đúng bằng N.', 'Số phần tử giao luôn thỏa max(0, |A|+|B|−N) ≤ |A∩B| ≤ min(|A|,|B|).'],
          derivationSteps: [
            'De Morgan 1: ω ∉ (A ∪ B) ⇔ ω ∉ A và ω ∉ B ⇔ ω ∈ Aᶜ ∩ Bᶜ.',
            'De Morgan 2: ω ∉ (A ∩ B) ⇔ ω ∉ A hoặc ω ∉ B ⇔ ω ∈ Aᶜ ∪ Bᶜ.',
            'Biến cố “đúng một” (hiệu đối xứng A △ B: thuộc A hoặc B nhưng không cả hai): |A △ B| = |A ∪ B| − |A ∩ B| = (|A|−|A∩B|) + (|B|−|A∩B|).'
          ],
          counterexample: 'Nhiều sinh viên viết “không xảy ra cả hai cùng lúc” là Aᶜ ∩ Bᶜ — sai! “Không xảy ra cả hai cùng lúc” là (A∩B)ᶜ = Aᶜ ∪ Bᶜ (vẫn cho phép 1 cái xảy ra).',
          keyFormulas: ['(A \\cup B)^c = A^c \\cap B^c,\\qquad (A \\cap B)^c = A^c \\cup B^c'],
          workedExample: {
            title: 'Bài mẫu (I do): Xúc xắc Ω = {1,2,3,4,5,6}, A = {2,4,6}, B = {4,5,6}',
            steps: [
              'Giao A ∩ B = {4, 6}; Hợp A ∪ B = {2, 4, 5, 6}.',
              'Phần bù của hợp: (A ∪ B)ᶜ = {1, 3} = {1,3,5} ∩ {1,2,3} = Aᶜ ∩ Bᶜ (khớp De Morgan).',
              'Đúng một trong hai: {2, 5}. A và B không xung khắc vì A ∩ B ≠ ∅.'
            ]
          },
          guidedCheck: {
            id: 'n12-guided',
            prompt: 'Bài cùng làm (We do): Một request có thể gặp 2 loại lỗi khác nhau: L₁ (timeout) và L₂ (sai schema). Biến cố “request không gặp cả hai lỗi cùng lúc” là:',
            neutralHints: ['Viết biến cố “gặp cả hai lỗi cùng lúc” trước rồi lấy phần bù theo De Morgan.'],
            options: [
              { id: 'n12-1', label: '(L₁ ∩ L₂)ᶜ = L₁ᶜ ∪ L₂ᶜ', isCorrect: true },
              { id: 'n12-2', label: 'L₁ᶜ ∩ L₂ᶜ', isCorrect: false, misconceptionId: 'de-morgan-negation', why: 'Biểu thức này là không gặp lỗi nào. Gặp đúng một lỗi vẫn thỏa “không gặp cả hai cùng lúc”.' },
              { id: 'n12-3', label: 'L₁ ∪ L₂', isCorrect: false, misconceptionId: 'de-morgan-negation', why: 'Biểu thức này là gặp ít nhất một lỗi, kể cả trường hợp gặp cả hai.' }
            ],
            explanation: 'Phủ định của “cả hai cùng xảy ra” (L₁ ∩ L₂) là L₁ᶜ ∪ L₂ᶜ (ít nhất một lỗi không xảy ra).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's12-case', variantId: 'v1',
            prompt: 'Quay lại tập 1.000 email (A=200, B=150, A∩B=120): có bao nhiêu email rơi vào (A ∩ B)ᶜ (“không đồng thời là spam và có link”)?',
            neutralHints: ['Lấy tổng 1.000 trừ đi số email nằm trong phần giao A∩B.'],
            options: [
              { id: 's12-1', label: '1.000 − 120 = 880 email', isCorrect: true },
              { id: 's12-2', label: '770 email', isCorrect: false, misconceptionId: 'de-morgan-negation' },
              { id: 's12-3', label: '110 email', isCorrect: false, misconceptionId: 'de-morgan-negation' }
            ],
            explanation: '|(A ∩ B)ᶜ| = N − |A ∩ B| = 1.000 − 120 = 880 (gồm 80 chỉ A + 30 chỉ B + 770 không A không B).'
          },
          transferQuestion: {
            id: 's12-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Khảo sát 500 request API thấy 80 lỗi mạng (M), 50 lỗi xác thực (K) và 20 request bị cả hai. Số request KHÔNG bị lỗi nào (Mᶜ ∩ Kᶜ) và số request bị ĐÚNG MỘT lỗi lần lượt là:',
            options: [
              { id: 's12t-1', label: '390 và 90', isCorrect: true },
              { id: 's12t-2', label: '370 và 110', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's12t-3', label: '480 và 130', isCorrect: false, misconceptionId: 'de-morgan-negation' }
            ],
            explanation: '|M ∪ K| = 80 + 50 − 20 = 110 ⇒ không lỗi = 500 − 110 = 390; đúng một lỗi = (80−20) + (50−20) = 90.'
          },
          freshVariant: {
            id: 's12-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Trong 400 sinh viên, 160 học Python (P), 140 học SQL (Q) và 60 học cả hai. Có bao nhiêu sinh viên không học cả Python lẫn SQL?',
            options: [
              { id: 's12t2-1', label: '160 sinh viên', isCorrect: true },
              { id: 's12t2-2', label: '100 sinh viên', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's12t2-3', label: '340 sinh viên', isCorrect: false, misconceptionId: 'de-morgan-negation' }
            ],
            explanation: '|P ∪ Q| = 160 + 140 − 60 = 240 ⇒ |Pᶜ ∩ Qᶜ| = 400 − 240 = 160.'
          }
        }
      },
      {
        id: 'ch01-counting', code: '1.3', chapterId: 1, durationMin: 12,
        title: 'Quy tắc đếm, chỉnh hợp, tổ hợp và phân hoạch',
        objectiveId: 'ch1.counting',
        objectiveText: 'Chọn đúng công thức đếm (quy tắc nhân/cộng, hoán vị, chỉnh hợp, tổ hợp, phân hoạch có nhãn) theo 2 tiêu chí: thứ tự và hoàn lại.',
        prerequisiteIds: ['ch1.sample-space'], dataStatus: 'synthetic',
        dataNote: 'Bài toán lập nhóm dự án AI (n = 5, k = 3) và chia ngăn có nhãn.',
        refPages: { start: 3, end: 4 },
        locate: {
          scenario: 'Nhóm AI có 5 sinh viên. Có 3 bài toán đếm khác nhau: (1) chọn 3 bạn vào một đội không phân vai; (2) phân 3 vai Trưởng nhóm / Backend / AI; (3) tạo mã 3 ký tự từ 5 ký hiệu cho phép lặp.',
          decisionQuestion: 'Vì sao cùng là n = 5 và k = 3 nhưng 3 bài toán lại cho ra 3 kết quả hoàn toàn khác nhau (10, 60 và 125)?',
          predictionPrompt: 'Dự đoán: Nếu chọn 3 bạn từ 5 bạn để lập nhóm KHÔNG phân vai, số cách chọn bằng:',
          predictionOptions: [
            { id: 'p13-a', label: 'C(5, 3) = 10 cách', isCorrect: true },
            { id: 'p13-b', label: 'A(5, 3) = 60 cách', isCorrect: false, misconceptionId: 'counting-order' },
            { id: 'p13-c', label: '5³ = 125 cách', isCorrect: false, misconceptionId: 'counting-order' }
          ],
          predictionReveal: 'Không tính thứ tự & không lặp → C(5,3) = 60/3! = 10; có thứ tự & không lặp → A(5,3) = 60; có thứ tự & có lặp → 5³ = 125.'
        },
        explore: {
          widget: 'counting-lab',
          preset: { n: 5, k: 3 },
          intro: 'Bật/tắt 2 công tắc “Thứ tự quan trọng?” và “Cho phép lặp?” trên bộ đếm bên dưới để quan sát công thức và kết quả thay đổi tức thì.',
          check: {
            id: 'e13-check',
            prompt: 'Khi chia 5 sinh viên vào 3 nhóm CÓ NHÃN (Nhóm A: 2 người, Nhóm B: 2 người, Nhóm C: 1 người), số cách phân hoạch bằng:',
            options: [
              { id: 'e13-1', label: '5! / (2! · 2! · 1!) = 30 cách', isCorrect: true },
              { id: 'e13-2', label: '5! = 120 cách', isCorrect: false, misconceptionId: 'counting-order', why: '5! đếm cả thứ tự xếp bên trong từng nhóm. Đổi chỗ hai người trong cùng một nhóm không tạo cách chia mới, nên phải chia tiếp cho 2! × 2! × 1!.' },
              { id: 'e13-3', label: 'C(5, 2) + C(5, 2) + C(5, 1) = 25 cách', isCorrect: false, why: 'Các nhóm được chọn lần lượt nên nhân chứ không cộng, và người đã chọn không còn để chọn lại: C(5,2)·C(3,2)·C(1,1) = 30.' }
            ],
            explanation: 'Công thức phân hoạch vào các ngăn có nhãn: n! / (n₁! n₂! … nᵣ!) = 120 / (2×2×1) = 30.'
          }
        },
        navigate: {
          intuition: 'Đừng học thuộc chữ A, C, P máy móc — luôn hỏi 2 câu: “Đổi chỗ hai phần tử có tạo phương án mới không?” (Thứ tự) và “Một phần tử có được chọn lại không?” (Hoàn lại).',
          definition: 'Quy tắc nhân dùng cho chuỗi bước nối tiếp; quy tắc cộng dùng cho các trường hợp rời nhau. Chỉnh hợp A(n,k) đếm dãy có thứ tự không lặp; tổ hợp C(n,k) chia thêm k! để bỏ thứ tự.',
          symbols: ['n! = 1·2…n (0! = 1)', 'A(n,k) = n!/(n−k)!', 'C(n,k) = n!/(k!(n−k)!)', 'Phân hoạch có nhãn: n!/(n₁!…nᵣ!)'],
          assumptions: ['Cần 0 ≤ k ≤ n đối với chọn không hoàn lại (nếu k > n thì có 0 cách).', 'Quy tắc cộng chỉ cộng trực tiếp khi các trường hợp không trùng nhau.'],
          derivationSteps: [
            'Chọn vị trí 1 có n cách, vị trí 2 có (n−1) cách, …, vị trí k có (n−k+1) cách ⇒ A(n,k) = n!/(n−k)!.',
            'Mỗi tập k phần tử có đúng k! cách sắp thứ tự ⇒ số tập không thứ tự là C(n,k) = A(n,k)/k!.',
            'Nếu cho lặp ở mỗi vị trí: n × n × … × n = nᵏ.'
          ],
          counterexample: 'Xếp 12 đội thi đấu vòng tròn 1 lượt: trận (A gặp B) giống (B gặp A) nên dùng C(12,2) = 66, KHÔNG phải A(12,2) = 132.',
          keyFormulas: ['A_n^k = \\frac{n!}{(n-k)!},\\quad C_n^k = \\frac{n!}{k!(n-k)!},\\quad \\frac{n!}{n_1!\\cdots n_r!}'],
          decisionTable: {
            caption: 'Chọn k từ n loại hoặc phần tử phân biệt: hỏi đủ hai câu trước khi chọn công thức',
            head: ['Thứ tự tạo phương án mới?', 'Được lặp?', 'Số cách'],
            rows: [
              ['Có', 'Không', 'A(n,k) = n!/(n−k)!, 0 ≤ k ≤ n'],
              ['Không', 'Không', 'C(n,k) = n!/[k!(n−k)!], 0 ≤ k ≤ n'],
              ['Có', 'Có', 'n^k'],
              ['Không', 'Có', 'C(n+k−1,k), n ≥ 1, k ≥ 0']
            ],
            note: 'Bảng không phủ mọi bài đếm: chữ số đầu khác 0, giới hạn số lần lặp, chỉ tiêu, điều kiện vị trí, xếp vòng tròn, phân hoạch và trường hợp chồng lấn phải xét riêng. Với xác suất còn phải kiểm các kết quả có đồng khả năng; nếu tử và mẫu cùng đếm có thứ tự thì hệ số k! có thể triệt tiêu.'
          },
          workedExample: {
            title: 'Bài mẫu (I do): Phân 3 vai từ 5 người vs lập đội 3 người',
            steps: [
              'Phân 3 vai khác nhau (có thứ tự, không lặp): A(5,3) = 5×4×3 = 60.',
              'Lập đội 3 người (không thứ tự, không lặp): C(5,3) = 60 / 3! = 10.',
              'Kiểm tra hợp lý: mỗi đội 3 người có 3! = 6 cách phân vai ⇒ 10 × 6 = 60.'
            ]
          },
          guidedCheck: {
            id: 'n13-guided',
            prompt: 'Bài cùng làm (We do): Tạo mã định danh gồm 4 chữ số (0–9), cho phép lặp và số 0 được phép đứng đầu. Số mã khả dĩ là:',
            neutralHints: ['Mỗi vị trí có mấy lựa chọn độc lập? Có cho phép lặp không?'],
            options: [
              { id: 'n13-1', label: '10⁴ = 10.000 mã', isCorrect: true },
              { id: 'n13-2', label: 'A(10, 4) = 5.040 mã', isCorrect: false, misconceptionId: 'counting-replacement', why: 'A(10, 4) là trường hợp bốn chữ số phải khác nhau. Đề cho phép lặp, nên vị trí nào cũng có đủ 10 cách chọn.' },
              { id: 'n13-3', label: 'C(10, 4) = 210 mã', isCorrect: false, misconceptionId: 'counting-order', why: '210 là số nhóm 4 chữ số khác nhau, không xét thứ tự. Mã 0123 và 3210 là hai mã khác nhau, và chữ số được lặp.' }
            ],
            explanation: 'Có thứ tự và có lặp: mỗi trong 4 vị trí có 10 cách chọn ⇒ 10⁴ = 10.000.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's13-case', variantId: 'v1',
            prompt: 'Từ 9 bài test kiểm thử, cần chọn 4 bài chạy song song (không phân thứ tự). Số cách chọn là:',
            neutralHints: ['Chạy song song có phân biệt bài nào đứng trước bài nào không?'],
            options: [
              { id: 's13-1', label: 'C(9, 4) = 126 cách', isCorrect: true },
              { id: 's13-2', label: 'A(9, 4) = 3.024 cách', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's13-3', label: '9⁴ = 6.561 cách', isCorrect: false, misconceptionId: 'counting-replacement' }
            ],
            explanation: 'Chạy song song không tính thứ tự ⇒ C(9,4) = (9×8×7×6)/(4×3×2×1) = 126.'
          },
          transferQuestion: {
            id: 's13-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Cũng 9 bài test đó nhưng giờ xếp thành pipeline tuần tự 4 bước khác nhau (không lặp bài). Số pipeline khả dĩ là:',
            options: [
              { id: 's13t-1', label: 'A(9, 4) = 3.024 pipeline', isCorrect: true },
              { id: 's13t-2', label: 'C(9, 4) = 126 pipeline', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's13t-3', label: '4! = 24 pipeline', isCorrect: false, misconceptionId: 'counting-order' }
            ],
            explanation: 'Pipeline tuần tự tính thứ tự thực hiện và không lặp ⇒ A(9,4) = 9×8×7×6 = 3.024.'
          },
          freshVariant: {
            id: 's13-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Có 6 GPU khác nhau, chia vào 3 tác vụ có nhãn (Train: 3 GPU, Eval: 2 GPU, Serve: 1 GPU). Số cách phân bổ bằng:',
            options: [
              { id: 's13t2-1', label: '6! / (3! · 2! · 1!) = 60 cách', isCorrect: true },
              { id: 's13t2-2', label: 'C(6, 3) = 20 cách', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's13t2-3', label: '6! = 720 cách', isCorrect: false, misconceptionId: 'counting-order' }
            ],
            explanation: 'Phân hoạch 6 phần tử vào 3 ngăn có nhãn kích thước (3, 2, 1): 720 / (6×2×1) = 60.'
          }
        }
      },
      {
        id: 'ch01-probability-model', code: '1.4', chapterId: 1, durationMin: 9,
        title: 'Mô hình xác suất có trọng số và tần suất thực nghiệm',
        objectiveId: 'ch1.probability-model',
        objectiveText: 'Tính xác suất trong mô hình không đồng khả năng theo trọng số và phân biệt xác suất lý thuyết với tần suất mẫu.',
        prerequisiteIds: ['ch1.sample-space'], dataStatus: 'synthetic',
        dataNote: 'Mô phỏng xúc xắc cân đối vs xúc xắc lệch trọng số có seed tái lập.',
        refPages: { start: 4, end: 5 },
        locate: {
          scenario: 'Xét hai con xúc xắc: (A) cân đối; (B) chế tạo lệch sao cho mỗi mặt chẵn {2,4,6} nặng gấp đôi mỗi mặt lẻ {1,3,5}.',
          decisionQuestion: 'Với xúc xắc lệch (B), xác suất ra mặt nhỏ hơn 4 — tức {1, 2, 3} — có còn bằng 3/6 = 50% không?',
          predictionPrompt: 'Dự đoán: Với xúc xắc (B) (trọng số lẻ = 1, chẵn = 2), P(X < 4) bằng bao nhiêu?',
          predictionOptions: [
            { id: 'p14-a', label: '4/9 (≈ 44,44%)', isCorrect: true },
            { id: 'p14-b', label: '3/6 = 50% vì vẫn có 3 mặt nhỏ hơn 4', isCorrect: false, misconceptionId: 'equiprobability-bias' },
            { id: 'p14-c', label: '5/9 (≈ 55,56%)', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          predictionReveal: 'Tổng trọng số = 1+2+1+2+1+2 = 9. Các mặt {1,2,3} có tổng trọng số 1+2+1 = 4 ⇒ P(X < 4) = 4/9 ≈ 44,44%.'
        },
        explore: {
          widget: 'weighted-trials',
          preset: { trials: 600, seed: 2026 },
          intro: 'Chạy mô phỏng 60, 600 và 6.000 lượt tung xúc xắc lệch (có seed) để thấy tần suất thực nghiệm dao động quanh giá trị lý thuyết 4/9 nhưng không bao giờ đảm bảo bằng khít ở mọi mẫu hữu hạn.',
          check: {
            id: 'e14-check',
            prompt: 'Xúc xắc lệch có trọng số 1, 2, 1, 2, 1, 2 cho các mặt 1–6, nên P(mặt nhỏ hơn 4) = 4/9. Sau khi mô phỏng 60 lần và 6.000 lần, phát biểu nào đúng về tần suất thực nghiệm?',
            options: [
              { id: 'e14-1', label: 'Tần suất thực nghiệm là ước lượng ngẫu nhiên từ mẫu; khi số lượt tăng lớn, sai lệch so với 4/9 thường giảm nhưng vẫn có biến thiên mẫu', isCorrect: true },
              { id: 'e14-2', label: 'Tung 90 lần thì chắc chắn có đúng 40 lần ra mặt nhỏ hơn 4', isCorrect: false, misconceptionId: 'sample-vs-model', why: '40 chỉ là số lần trung bình. Mỗi đợt 90 lần tung ra một số khác nhau quanh đó.' },
              { id: 'e14-3', label: 'Tần suất thực nghiệm luôn chính xác hơn mô hình lý thuyết', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Tần suất đổi theo từng mẫu và dao động quanh xác suất của mô hình. Nó là ước lượng, không phải số đúng hơn.' }
            ],
            explanation: 'Xác suất lý thuyết là tính chất của mô hình; tần suất quan sát là kết quả mẫu hữu hạn có dao động ngẫu nhiên.'
          }
        },
        navigate: {
          intuition: 'Xác suất là cách gán “tổng khối lượng bằng 1” cho các khả năng; chỉ khi mọi khả năng nặng như nhau ta mới được chia đều cho N.',
          definition: 'Hàm xác suất P trên Ω thỏa 3 tiên đề Kolmogorov: (1) P(A) ≥ 0, (2) P(Ω) = 1, (3) Cộng đếm được: với mọi dãy biến cố đôi một xung khắc A₁, A₂, … thì P(⋃ Aᵢ) = Σ P(Aᵢ) (cộng hữu hạn P(A ∪ B) = P(A) + P(B) là hệ quả trực tiếp).',
          symbols: ['pᵢ = wᵢ / Σwⱼ: xác suất đã chuẩn hóa', 'fₙ(A) = k/n: tần suất thực nghiệm sau n phép thử'],
          assumptions: ['Mọi trọng số phải không âm và có tổng dương.', 'Tần suất thực nghiệm chỉ xấp xỉ P(A) khi các phép thử độc lập và lặp lại trong cùng điều kiện.'],
          derivationSteps: [
            'Gán trọng số w₁=1, w₂=2, w₃=1, w₄=2, w₅=1, w₆=2 ⇒ Σw = 9.',
            'Chuẩn hóa: p₁=p₃=p₅=1/9; p₂=p₄=p₆=2/9.',
            'Cộng xác suất của {1,2,3}: 1/9 + 2/9 + 1/9 = 4/9.'
          ],
          counterexample: 'Nếu một lớp có 90 SV khoa AI và 10 SV khoa Kinh tế, chọn ngẫu nhiên 1 SV thì xác suất chọn SV khoa AI là 90/100 = 0,9 — KHÔNG phải 1/2 dù chỉ có 2 khoa.',
          keyFormulas: ['0 \\le P(A) \\le 1,\\quad P(A) = \\frac{\\sum_{\\omega \\in A} w_\\omega}{\\sum_{\\omega \\in \\Omega} w_\\omega}'],
          workedExample: {
            title: 'Bài mẫu (I do): Tìm hằng số c để bộ xác suất hợp lệ',
            steps: [
              'Cho 4 kết quả với xác suất c, 2c, 3c, 4c.',
              'Điều kiện chuẩn hóa: c + 2c + 3c + 4c = 10c = 1 ⇒ c = 0,1.',
              'Vậy bộ xác suất là (0,1; 0,2; 0,3; 0,4), đều thuộc [0, 1] và tổng bằng 1.'
            ]
          },
          guidedCheck: {
            id: 'n14-guided',
            prompt: 'Bài cùng làm (We do): Với xúc xắc lệch (trọng số lẻ = 1, chẵn = 2), xác suất ra mặt chẵn {2, 4, 6} bằng:',
            neutralHints: ['Cộng trọng số 3 mặt chẵn rồi chia cho tổng trọng số 9.'],
            options: [
              { id: 'n14-1', label: '6/9 = 2/3 (≈ 66,67%)', isCorrect: true },
              { id: 'n14-2', label: '3/6 = 1/2 (50%)', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'Chia 3 mặt chẵn cho 6 mặt chỉ đúng khi các mặt đồng khả năng. Ở đây mặt chẵn có trọng số 2, mặt lẻ có trọng số 1, nên phải chia tổng trọng số chẵn cho tổng trọng số.' },
              { id: 'n14-3', label: '2/9 (≈ 22,22%)', isCorrect: false, why: '2/9 là xác suất của một mặt chẵn. Cần cộng cả ba mặt 2, 4, 6.' }
            ],
            explanation: '(2 + 2 + 2) / 9 = 6/9 = 2/3.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's14-case', variantId: 'v1',
            prompt: 'Quay lại so sánh hai xúc xắc: hiệu xác suất P_cân đối(X < 4) − P_lệch(X < 4) bằng:',
            neutralHints: ['Lấy 1/2 trừ 4/9.'],
            options: [
              { id: 's14-1', label: '1/2 − 4/9 = 1/18 (≈ 5,56 đpt)', isCorrect: true },
              { id: 's14-2', label: '0 vì cùng là biến cố {1, 2, 3}', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's14-3', label: '1/9 (≈ 11,11 đpt)', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: '1/2 − 4/9 = 9/18 − 8/18 = 1/18.'
          },
          transferQuestion: {
            id: 's14-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Bộ dữ liệu huấn luyện có 3 nhãn với tỷ lệ trọng số 1 : 2 : 5 (tương ứng Nhãn 1, Nhãn 2, Nhãn 3). Lấy ngẫu nhiên 1 mẫu, xác suất rơi vào Nhãn 1 hoặc Nhãn 2 là:',
            options: [
              { id: 's14t-1', label: '3/8 = 0,375 (37,5%)', isCorrect: true },
              { id: 's14t-2', label: '2/3 ≈ 66,67%', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's14t-3', label: '1/5 = 20%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: 'Tổng trọng số = 1 + 2 + 5 = 8 ⇒ P(Nhãn 1 hoặc 2) = (1 + 2)/8 = 3/8 = 37,5%.'
          },
          freshVariant: {
            id: 's14-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một trò chơi có 4 phần thưởng với xác suất c, c, 2c, 6c. Xác suất nhận một trong hai phần thưởng lớn hơn (2c hoặc 6c) là:',
            options: [
              { id: 's14t2-1', label: '0,80 (80%)', isCorrect: true },
              { id: 's14t2-2', label: '0,50 (50%)', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's14t2-3', label: '0,60 (60%)', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: '10c = 1 ⇒ c = 0,1 ⇒ P = 2c + 6c = 8c = 0,80.'
          }
        }
      },
      {
        id: 'ch01-addition', code: '1.5', chapterId: 1, durationMin: 10,
        title: 'Quy tắc cộng xác suất và biến cố đối',
        objectiveId: 'ch1.addition',
        objectiveText: 'Áp dụng quy tắc cộng tổng quát P(A∪B) = P(A)+P(B)−P(A∩B), phân biệt “ít nhất một” với “đúng một” và dùng biến cố đối.',
        prerequisiteIds: ['ch1.event-algebra'], dataStatus: 'synthetic',
        dataNote: 'Tiếp nối bộ 1.000 email minh họa (A=200, B=150, A∩B=120) và bài Paula kinh điển.',
        refPages: { start: 5, end: 6 },
        locate: {
          scenario: 'Một bộ lọc gắn cờ mọi email là spam (P(A) = 0,20) HOẶC chứa link rút gọn (P(B) = 0,15), biết P(A∩B) = 0,12.',
          decisionQuestion: 'Tỷ lệ email bị gắn cờ là 0,35 hay 0,23? Vì sao?',
          predictionPrompt: 'Dự đoán: Tỷ lệ email bị gắn cờ P(A ∪ B) bằng:',
          predictionOptions: [
            { id: 'p15-a', label: '0,23 (23%) vì phải trừ phần giao 0,12 bị đếm hai lần', isCorrect: true },
            { id: 'p15-b', label: '0,35 (35%) vì chỉ cần cộng 0,20 + 0,15', isCorrect: false, misconceptionId: 'union-double-count' },
            { id: 'p15-c', label: '0,11 (11%)', isCorrect: false, misconceptionId: 'union-double-count' }
          ],
          predictionReveal: 'P(A ∪ B) = 0,20 + 0,15 − 0,12 = 0,23. Còn 0,11 là xác suất đúng một trong hai.'
        },
        explore: {
          widget: 'conditional-table',
          preset: { total: 1000, countA: 200, countB: 150, joint: 120, focusMode: 'addition' },
          intro: 'Thử kéo giao A∩B về 0 (xung khắc) rồi tăng lên 150 để quan sát P(A∪B) đổi từ 0,35 xuống 0,20.',
          check: {
            id: 'e15-check',
            prompt: 'Nếu biết P(A) = 0,70 và P(B) = 0,60 nhưng CHƯA biết P(A∩B), khẳng định nào đúng?',
            options: [
              { id: 'e15-1', label: 'A và B không thể xung khắc vì 0,7 + 0,6 = 1,3 > 1; phần giao phải ít nhất 0,30', isCorrect: true },
              { id: 'e15-2', label: 'P(A ∪ B) = 1,30', isCorrect: false, misconceptionId: 'union-double-count', why: 'Xác suất không thể lớn hơn 1. Cộng thẳng 0,70 + 0,60 đã tính phần A∩B hai lần.' },
              { id: 'e15-3', label: 'P(A ∩ B) chắc chắn bằng 0,42', isCorrect: false, why: '0,7 × 0,6 = 0,42 chỉ đúng khi A và B độc lập. Đề chưa cho điều đó.' }
            ],
            explanation: 'Vì P(A ∪ B) ≤ 1 ⇒ P(A ∩ B) = P(A) + P(B) − P(A ∪ B) ≥ 0,7 + 0,6 − 1 = 0,30.'
          }
        },
        navigate: {
          intuition: 'Khi gộp hai tập chồng lấn, vùng chung nằm trong cả hai vòng tròn nên nếu cộng thẳng sẽ đếm gấp đôi — trừ đi một lần giao để khôi phục đúng tổng.',
          definition: 'Quy tắc cộng tổng quát: P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Biến cố đối: P(Aᶜ) = 1 − P(A).',
          symbols: ['P(A ∪ B): xác suất ít nhất một xảy ra', 'P(Aᶜ) = 1 − P(A): xác suất không xảy ra'],
          assumptions: ['Chỉ rút gọn thành P(A) + P(B) khi A và B xung khắc (P(A∩B) = 0).', 'Mọi xác suất phải thuộc [0, 1].'],
          derivationSteps: [
            'Tách A ∪ B thành 3 phần rời nhau: (A∩Bᶜ), (A∩B), (Aᶜ∩B).',
            'P(A) = P(A∩Bᶜ) + P(A∩B) và P(B) = P(Aᶜ∩B) + P(A∩B).',
            'Cộng hai vế sẽ dư 1 lần P(A∩B) ⇒ P(A ∪ B) = P(A) + P(B) − P(A∩B).'
          ],
          counterexample: 'Lỗi hay gặp: P(A) = 0,7, P(B) = 0,6 rồi cộng thẳng ra 1,3 — xác suất không thể lớn hơn 1, vì phần giao đã bị đếm hai lần.',
          keyFormulas: ['P(A \\cup B) = P(A) + P(B) - P(A \\cap B),\\quad P(A^c) = 1 - P(A)'],
          workedExample: {
            title: 'Bài mẫu (I do): Bài toán Paula thi 2 môn Toán và tiếng Anh',
            steps: [
              'Đặt A = “đỗ Toán” (0,7), B = “đỗ Anh” (0,6), A∩B = “đỗ cả hai” (0,4).',
              'Đỗ ít nhất 1 môn: P(A∪B) = 0,7 + 0,6 − 0,4 = 0,9.',
              'Không đỗ môn nào: 1 − 0,9 = 0,1. Đỗ đúng 1 môn: 0,9 − 0,4 = 0,5.'
            ]
          },
          guidedCheck: {
            id: 'n15-guided',
            prompt: 'Bài cùng làm (We do): Nếu P(A) = 0,45; P(B) = 0,35 và P(A∩B) = 0,15 thì xác suất “không xảy ra biến cố nào trong A và B” (Aᶜ ∩ Bᶜ, khác với “không đồng thời cả hai” (A∩B)ᶜ) bằng:',
            neutralHints: ['Tính P(A∪B) trước rồi lấy 1 trừ đi.'],
            options: [
              { id: 'n15-1', label: '0,35', isCorrect: true },
              { id: 'n15-2', label: '0,65', isCorrect: false, why: '0,65 là P(A ∪ B), phần có ít nhất một biến cố. Câu hỏi cần phần còn lại: 1 − 0,65.' },
              { id: 'n15-3', label: '0,20', isCorrect: false, misconceptionId: 'union-double-count', why: '0,20 = 1 − (0,45 + 0,35): phần giao 0,15 đã bị trừ hai lần. Trả lại một lần: 0,20 + 0,15 = 0,35.' }
            ],
            explanation: 'P(A∪B) = 0,45 + 0,35 − 0,15 = 0,65 ⇒ P(Aᶜ∩Bᶜ) = 1 − 0,65 = 0,35.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's15-case', variantId: 'v1',
            prompt: 'Trong 1.000 email (P(A)=0,20; P(B)=0,15; P(A∩B)=0,12), tỷ lệ email chỉ thuộc đúng một trong hai nhóm (spam không link hoặc thư thường có link) là:',
            neutralHints: ['Lấy P(A∪B) trừ P(A∩B).'],
            options: [
              { id: 's15-1', label: '0,11 (11%)', isCorrect: true },
              { id: 's15-2', label: '0,23 (23%)', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's15-3', label: '0,77 (77%)', isCorrect: false, misconceptionId: 'de-morgan-negation' }
            ],
            explanation: 'P(đúng một) = P(A∪B) − P(A∩B) = 0,23 − 0,12 = 0,11.'
          },
          transferQuestion: {
            id: 's15-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hai cảm biến A và B có xác suất báo lỗi trong ngày lần lượt 0,16 và 0,10; xác suất cả hai cùng lỗi là 0,04. Xác suất có ít nhất một cảm biến lỗi là:',
            options: [
              { id: 's15t-1', label: '0,22 (22%)', isCorrect: true },
              { id: 's15t-2', label: '0,26 (26%)', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's15t-3', label: '0,18 (18%)', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'P(A∪B) = 0,16 + 0,10 − 0,04 = 0,22.'
          },
          freshVariant: {
            id: 's15-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một lớp có 60% SV qua môn A, 55% qua môn B và 35% qua cả hai. Tỷ lệ SV không qua môn nào là:',
            options: [
              { id: 's15t2-1', label: '20% (0,20)', isCorrect: true },
              { id: 's15t2-2', label: '80% (0,80)', isCorrect: false, misconceptionId: 'de-morgan-negation' },
              { id: 's15t2-3', label: '15% (0,15)', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'P(A∪B) = 0,60 + 0,55 − 0,35 = 0,80 ⇒ không qua môn nào = 1 − 0,80 = 0,20.'
          }
        }
      },
      {
        id: 'ch01-conditional', code: '1.6', chapterId: 1, durationMin: 12,
        title: 'Xác suất có điều kiện P(A|B) qua bảng tần số tự nhiên',
        objectiveId: 'ch1.conditional',
        objectiveText: 'Thu hẹp không gian mẫu theo điều kiện, tính đúng cả hai chiều P(A|B) và P(B|A) và xử lý điều kiện mẫu số bằng 0.',
        prerequisiteIds: ['ch1.event-algebra'], dataStatus: 'synthetic',
        dataNote: 'Cùng bảng 1.000 email minh họa (A=200, B=150, A∩B=120) và bài chuyến bay giáo trình.',
        refPages: { start: 6, end: 7 },
        locate: {
          scenario: 'Từ bảng 1.000 email (200 spam A, 150 có link B, 120 cả hai): ta đặt hai câu hỏi khác nhau — (1) biết email CÓ LINK, xác suất là spam là bao nhiêu? (2) biết email LÀ SPAM, xác suất có link là bao nhiêu?',
          decisionQuestion: 'Cả hai câu hỏi đều cùng đếm nhóm 120 email vừa là spam vừa có link — liệu xác suất của câu hỏi (1) và câu hỏi (2) có bằng nhau không?',
          predictionPrompt: 'Dự đoán: Biết một email chứa link rút gọn (B), phép chia nào tính đúng xác suất nó là spam P(A|B)?',
          predictionOptions: [
            { id: 'p16-a', label: '120 / 150 (chia cho nhóm email có link)', isCorrect: true },
            { id: 'p16-b', label: '120 / 200 (chia cho nhóm email spam)', isCorrect: false, misconceptionId: 'conditional-denominator' },
            { id: 'p16-c', label: '120 / 1000 (chia cho toàn bộ 1.000 email)', isCorrect: false, misconceptionId: 'conditional-denominator' }
          ],
          predictionReveal: 'Khi đã biết B xảy ra, thế giới thu hẹp chỉ còn 150 email có link ⇒ P(A|B) = 120/150 = 80%. Còn P(B|A) = 120/200 = 60%, và 120/1000 = 12% là xác suất đồng thời P(A∩B).'
        },
        explore: {
          widget: 'conditional-table',
          preset: { total: 1000, countA: 200, countB: 150, joint: 120, focusMode: 'conditional' },
          intro: 'Bấm chuyển giữa “Biết B xảy ra” và “Biết A xảy ra” trên bảng 2×2 để thấy vùng mẫu số thay đổi, và thử kéo B = 0 để thấy P(A|B) không xác định.',
          check: {
            id: 'e16-check',
            prompt: 'Khi điều kiện B có số phần tử bằng 0 (P(B) = 0), giá trị P(A|B) là gì?',
            options: [
              { id: 'e16-1', label: 'Không xác định vì mẫu số P(B) = 0', isCorrect: true },
              { id: 'e16-2', label: 'Luôn bằng 0', isCorrect: false, misconceptionId: 'conditional-denominator', why: 'Không có trường hợp nào thuộc B để tính tỷ lệ. 0/0 không xác định, không phải bằng 0.' },
              { id: 'e16-3', label: 'Bằng P(A)', isCorrect: false, why: 'P(A|B) = P(A) chỉ có nghĩa khi P(B) > 0 và hai biến cố độc lập. Ở đây phép chia cho P(B) không thực hiện được.' }
            ],
            explanation: 'Định nghĩa P(A|B) = P(A∩B)/P(B) bắt buộc yêu cầu P(B) > 0.'
          }
        },
        navigate: {
          whyItMatters: 'Trong thực tế ta hiếm khi đánh giá rủi ro “nói chung” — ta luôn đánh giá rủi ro sau khi đã có một thông tin mới (email có link, bệnh nhân có triệu chứng, giao dịch lúc 3 giờ sáng).',
          intuition: 'Điều kiện “biết B xảy ra” giống như dùng kéo cắt bỏ mọi kết quả nằm ngoài B — biến cố B trở thành không gian mẫu mới.',
          definition: 'Với P(B) > 0, xác suất có điều kiện của A khi biết B là P(A|B) = P(A ∩ B) / P(B). Tỷ số đếm |A ∩ B| / |B| chỉ là trường hợp đặc biệt khi không gian mẫu hữu hạn và đồng khả năng.',
          glossary: [
            { term: 'P(A | B)', meaning: 'Đọc là “xác suất của A khi đã biết B xảy ra”. Mẫu số luôn là biến cố đứng SAU dấu gạch đứng (B).' },
            { term: 'P(A ∩ B)', meaning: 'Xác suất đồng thời cả A và B cùng xảy ra trên toàn bộ không gian mẫu ban đầu Ω.' }
          ],
          symbols: ['P(A|B): xác suất A với mẫu số là B', 'P(B|A): xác suất B với mẫu số là A', 'P(A∩B): xác suất chung trên toàn bộ Ω'],
          assumptions: ['Mẫu số P(B) phải dương (> 0).', 'Nói chung P(A|B) ≠ P(B|A) vì hai mẫu số khác nhau.'],
          derivationSteps: [
            'Minh họa trực quan trên không gian hữu hạn đồng khả năng: trong |B| kết quả thuộc B có |A ∩ B| kết quả thuộc A ⇒ tỷ lệ đếm |A ∩ B| / |B|.',
            'Trong lý thuyết xác suất tổng quát (kể cả không đồng khả năng hoặc liên tục), P(A|B) = P(A∩B) / P(B) với P(B) > 0 là định nghĩa chuẩn hóa xác suất trên tập điều kiện B, không suy ra từ phép đếm phần tử.'
          ],
          counterexample: 'Đảo chiều là sai: P(spam | có link) = 120/150 = 0,8 nhưng P(có link | spam) = 120/200 = 0,6. Cùng tử số, khác mẫu số.',
          keyFormulas: ['P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} \\quad (P(B) > 0)'],
          workedExamples: [
            {
              title: 'Bài mẫu 1 (Cơ bản — Bảng 1.000 email)',
              steps: [
                'Có 150 email chứa link (B), trong đó 120 email là spam (A ∩ B).',
                'P(spam | có link) = 120 / 150 = 0,80 (80%).',
                'Ngược lại, P(có link | spam) = 120 / 200 = 0,60 (60%) — hai chiều cho kết quả khác nhau.'
              ]
            },
            {
              title: 'Bài mẫu 2 (Đầy đủ — Chuyến bay khởi hành & đến đúng giờ)',
              steps: [
                'P(A) = 0,83; P(B) = 0,82; P(AB) = 0,78.',
                'Biết khởi hành đúng giờ, xác suất đến đúng giờ: P(B|A) = 0,78 / 0,83 ≈ 0,9398.',
                'Biết khởi hành TRỄ (Aᶜ), xác suất vẫn đến đúng giờ: P(B|Aᶜ) = (0,82 − 0,78)/(1 − 0,83) = 0,04/0,17 ≈ 0,2353.'
              ]
            }
          ],
          workedExample: {
            title: 'Bài mẫu (I do): Chuyến bay khởi hành & đến đúng giờ',
            steps: [
              'P(A) = 0,83; P(B) = 0,82; P(AB) = 0,78.',
              'Biết khởi hành đúng giờ, xác suất đến đúng giờ: P(B|A) = 0,78 / 0,83 ≈ 0,9398.',
              'Biết khởi hành TRỄ (Aᶜ), xác suất vẫn đến đúng giờ: P(B|Aᶜ) = (0,82 − 0,78)/(1 − 0,83) = 0,04/0,17 ≈ 0,2353.'
            ]
          },
          guidedCheck: {
            id: 'n16-guided', kind: 'numeric',
            prompt: 'Bài cùng làm (We do — tự tính số): Bảng 400 cảnh báo có 100 cảnh báo gắn tag ưu tiên, 80 lỗi thật, và 40 trường hợp vừa gắn tag vừa là lỗi thật. Tính xác suất một cảnh báo ĐÃ GẮN TAG là lỗi thật P(lỗi thật | gắn tag):',
            answer: 0.4, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'conditional-denominator',
            neutralHints: ['Nhóm điều kiện đứng sau dấu gạch đứng là “gắn tag” (100 cảnh báo), không phải 400 hay 80.', 'Chia số giao (40) cho kích thước nhóm điều kiện (100).'],
            explanation: 'P(lỗi thật | gắn tag) = 40 / 100 = 0,40 (40%). Chú ý chiều ngược P(gắn tag | lỗi thật) = 40 / 80 = 50%.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's16-case', variantId: 'v1',
            prompt: 'Nếu dùng luật “cứ có link rút gọn là đánh dấu spam” trên tập 1.000 email minh họa, tỷ lệ báo đúng (P(spam|link)) bằng bao nhiêu và có nên tự động xóa mọi email có link?',
            neutralHints: ['Tính P(A|B) = 120/150 và chú ý vẫn còn 30 thư thường có link.'],
            options: [
              { id: 's16-1', label: '80%; vẫn có 20% (30 email) là thư thường bị báo nhầm nên không nên xóa thẳng', isCorrect: true },
              { id: 's16-2', label: '60%; vì 120/200 = 0,6', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's16-3', label: '12%; vì chỉ có 120/1000', isCorrect: false, misconceptionId: 'conditional-denominator' }
            ],
            explanation: 'P(spam|link) = 120/150 = 80%; 30/150 = 20% thư thường có link sẽ bị xóa nhầm nếu không có bước xác nhận.'
          },
          transferQuestion: {
            id: 's16-transfer', variantId: 'v1', isTransfer: true, kind: 'numeric',
            prompt: 'Chuyển giao độc lập (tự tính số): Hệ thống kiểm thử 500 bản build có 50 bản bị gắn cờ cảnh báo, 80 bản có lỗi thật, và 18 bản vừa bị gắn cờ vừa có lỗi thật. Nếu mở ngẫu nhiên 1 bản build BỊ GẮN CỜ, xác suất nó có lỗi thật bằng bao nhiêu?',
            answer: 0.36, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'conditional-denominator',
            explanation: 'Mẫu số là nhóm bị gắn cờ (50 bản build), tử số là phần giao (18) ⇒ 18 / 50 = 0,36 (36%). Còn chiều ngược P(gắn cờ | lỗi thật) = 18 / 80 = 22,5%.'
          },
          freshVariant: {
            id: 's16-transfer', variantId: 'v2', isTransfer: true, kind: 'numeric',
            prompt: 'Biến thể mới độc lập (tự tính số): Trong 300 lượt kiểm hàng có 45 lượt bị cảnh báo, 60 lượt có lỗi thật và 9 lượt vừa bị cảnh báo vừa có lỗi thật. Tính xác suất một lượt BỊ CẢNH BÁO thực sự có lỗi:',
            answer: 0.20, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'conditional-denominator',
            explanation: 'Điều kiện “bị cảnh báo” thu hẹp mẫu số về 45 ⇒ 9 / 45 = 0,20 (20%).'
          }
        }
      },
      {
        id: 'ch01-independence', code: '1.7', chapterId: 1, durationMin: 12,
        title: 'Quy tắc nhân, độc lập vs xung khắc và lấy có/không hoàn lại',
        objectiveId: 'ch1.independence',
        objectiveText: 'Phân biệt độc lập với xung khắc, kiểm tra độc lập bằng P(A∩B) = P(A)P(B) và tính xác suất chuỗi lấy có/không hoàn lại.',
        prerequisiteIds: ['ch1.conditional'], dataStatus: 'synthetic',
        dataNote: 'Mô phỏng 2 biến cố P(A)=0,3; P(B)=0,4 với giao q thay đổi trong [0; 0,3] và lô 100 linh kiện (80 tốt).',
        refPages: { start: 6, end: 7 },
        locate: {
          scenario: 'Hai ứng dụng A và B có xác suất sự cố lần lượt P(A) = 0,3 và P(B) = 0,4. Ngoài ra, một lô 100 linh kiện có 80 chiếc tốt, lấy ra 3 chiếc.',
          decisionQuestion: 'Nếu A và B KHÔNG THỂ cùng xảy ra (xung khắc, P(AB) = 0), chúng có độc lập không? Và lấy 3 linh kiện không hoàn lại khác gì có hoàn lại?',
          predictionPrompt: 'Dự đoán: Với P(A) = 0,3 và P(B) = 0,4, giá trị giao q = P(A∩B) bằng bao nhiêu thì A và B ĐỘC LẬP?',
          predictionOptions: [
            { id: 'p17-a', label: 'q = 0,3 × 0,4 = 0,12 (khi đó P(B|A) = 0,4 = P(B))', isCorrect: true },
            { id: 'p17-b', label: 'q = 0 (vì không giao nhau nghĩa là độc lập)', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
            { id: 'p17-c', label: 'q = 0,30', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
          ],
          predictionReveal: 'Khi q = 0 (xung khắc), biết A xảy ra thì P(B|A) = 0 ≠ 0,4 nên phụ thuộc chặt! Độc lập chỉ xảy ra đúng tại q = P(A)P(B) = 0,12.'
        },
        explore: {
          widget: 'independence-table',
          preset: { total: 1000, countA: 300, countB: 400, joint: 120 },
          intro: 'Giữ nguyên P(A) = 0,3 và P(B) = 0,4; kéo giao q giữa 0 (xung khắc), 0,12 (độc lập) và 0,24 (phụ thuộc dương) để theo dõi P(B|A).',
          check: {
            id: 'e17-check',
            prompt: 'Từ lô 100 linh kiện (80 tốt), lấy 3 chiếc KHÔNG hoàn lại. Xác suất cả 3 đều tốt bằng:',
            options: [
              { id: 'e17-1', label: '(80/100)·(79/99)·(78/98) ≈ 0,5081', isCorrect: true },
              { id: 'e17-2', label: '0,8³ = 0,5120', isCorrect: false, misconceptionId: 'counting-replacement', why: '0,8³ là trường hợp có hoàn lại. Không hoàn lại thì số chiếc tốt và tổng số đều giảm sau mỗi lần.' },
              { id: 'e17-3', label: '3 × 0,8 = 2,4', isCorrect: false, why: 'Cần cả ba lần đều tốt nên phải nhân dọc nhánh. Một xác suất bằng 2,4 lớn hơn 1 là dấu hiệu chọn sai phép tính.' }
            ],
            explanation: 'Không hoàn lại làm cả tử số lẫn mẫu số giảm 1 sau mỗi lượt rút: (80/100)(79/99)(78/98) ≈ 0,508101.'
          }
        },
        navigate: {
          intuition: 'Xung khắc là khái niệm hình học của tập hợp (không giao nhau); độc lập là khái niệm thông tin (biết A xảy ra không làm đổi xác suất của B).',
          definition: 'Quy tắc nhân: P(A∩B) = P(A)P(B|A) khi P(A) > 0 (nếu P(A) = 0 thì P(A∩B) = 0, không nhân với P(B|A) không xác định). A và B độc lập ⇔ P(A∩B) = P(A)P(B). Phụ thuộc dương: P(B|A) > P(B) (biết A làm B dễ xảy ra hơn). Ba biến cố độc lập từng đôi chưa chắc độc lập toàn thể: còn cần P(A∩B∩C) = P(A)P(B)P(C).',
          symbols: ['P(A∩B) = P(A)P(B): điều kiện độc lập tổng quát', 'P(B|A) = P(B): tương đương khi P(A) > 0'],
          assumptions: ['Hai biến cố có xác suất dương mà xung khắc thì KHÔNG BAO GIỜ độc lập (còn nếu P(B) = 0 thì A và B đồng thời xung khắc và độc lập).', 'Chỉ nhân trực tiếp P(A)P(B) khi đã kiểm chứng hoặc giả định rõ tính độc lập.'],
          derivationSteps: [
            'Nếu P(A) > 0, P(B) > 0 và A ∩ B = ∅ thì P(A∩B) = 0 < P(A)P(B) ⇒ phụ thuộc.',
            'Chuỗi 3 biến cố: P(A₁A₂A₃) = P(A₁)·P(A₂|A₁)·P(A₃|A₁A₂).'
          ],
          counterexample: 'Hai máy chủ cùng dùng một nguồn điện: dù mỗi máy lỗi 10%, không được tự ý nhân 0,1 × 0,1 = 1% vì mất điện làm cả hai lỗi đồng thời.',
          keyFormulas: ['P(AB) = P(A)P(B\\mid A),\\qquad \\text{Độc lập} \\iff P(AB)=P(A)P(B)'],
          workedExample: {
            title: 'Bài mẫu (I do): Hai máy chủ dự phòng độc lập (mỗi máy lỗi 10%)',
            steps: [
              'Giả sử hai máy độc lập (khác nguồn điện, khác rack): P(A₁) = P(A₂) = 0,10.',
              'Xác suất cả hai cùng lỗi: P(A₁∩A₂) = 0,10 × 0,10 = 0,01 (1%).',
              'Xác suất hệ thống vẫn chạy (ít nhất 1 máy sống): 1 − 0,01 = 0,99 (99%).'
            ]
          },
          guidedCheck: {
            id: 'n17-guided',
            prompt: 'Bài cùng làm (We do): Cho P(A) = 0,3; P(B) = 0,4 và P(A∩B) = 0,24. Nhận xét nào đúng?',
            neutralHints: ['So sánh P(A∩B) = 0,24 với tích P(A)·P(B) = 0,12.'],
            options: [
              { id: 'n17-1', label: 'A và B phụ thuộc dương vì P(B|A) = 0,8 > 0,4 = P(B)', isCorrect: true },
              { id: 'n17-2', label: 'A và B độc lập', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: 'Độc lập cần P(A∩B) = 0,3 × 0,4 = 0,12. Ở đây phần giao là 0,24.' },
              { id: 'n17-3', label: 'A và B xung khắc', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: 'Xung khắc cần P(A∩B) = 0. Ở đây phần giao là 0,24.' }
            ],
            explanation: 'P(A∩B) = 0,24 ≠ 0,12 và P(B|A) = 0,24/0,3 = 0,80 gấp đôi P(B).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's17-case', variantId: 'v1',
            prompt: 'Một bạn nói: “Biến cố A và B xung khắc nên chúng hoàn toàn độc lập với nhau”. Với P(A) > 0, P(B) > 0, phát biểu phản biện nào chính xác?',
            neutralHints: ['Dùng định nghĩa P(A∩B) = 0 so với P(A)·P(B) > 0.'],
            options: [
              { id: 's17-1', label: 'Sai: vì xung khắc ⇒ P(AB) = 0, trong khi P(A)P(B) > 0 nên P(AB) ≠ P(A)P(B); biết A xảy ra thì B chắc chắn không xảy ra', isCorrect: true },
              { id: 's17-2', label: 'Đúng: vì không giao nhau nên không liên quan nhau', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
              { id: 's17-3', label: 'Đúng nếu P(A) + P(B) = 1', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
            ],
            explanation: 'Xung khắc với xác suất dương là mức phụ thuộc cực đoan (xảy ra cái này loại trừ hoàn toàn cái kia).'
          },
          transferQuestion: {
            id: 's17-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Một hộp có 5 linh kiện gồm 3 tốt, 2 hỏng. Lấy ngẫu nhiên 2 chiếc KHÔNG hoàn lại. Xác suất cả 2 đều tốt là:',
            options: [
              { id: 's17t-1', label: '(3/5) × (2/4) = 0,30 (30%)', isCorrect: true },
              { id: 's17t-2', label: '(3/5)² = 0,36 (36%)', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's17t-3', label: '3/5 + 2/4 = 1,10', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'Lượt 1 lấy tốt: 3/5; lượt 2 còn 2 tốt trên 4 chiếc ⇒ (3/5)(2/4) = 6/20 = 0,30.'
          },
          freshVariant: {
            id: 's17-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Hai cảm biến hoạt động độc lập, xác suất phát hiện lỗi của từng cảm biến là 0,8 và 0,7. Xác suất ít nhất một cảm biến phát hiện được lỗi là:',
            options: [
              { id: 's17t2-1', label: '1 − (0,2 × 0,3) = 0,94 (94%)', isCorrect: true },
              { id: 's17t2-2', label: '0,8 × 0,7 = 0,56 (56%)', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's17t2-3', label: '0,8 + 0,7 = 1,50', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'Dùng biến cố đối (cả hai cùng bỏ sót): 0,2 × 0,3 = 0,06 ⇒ ít nhất một phát hiện = 1 − 0,06 = 0,94.'
          }
        }
      },
      {
        id: 'ch01-total-prob-bridge', code: '1.8', chapterId: 1, durationMin: 10,
        title: 'Phân hoạch không gian mẫu, xác suất đầy đủ & cầu nối Bayes',
        objectiveId: 'ch1.total-prob',
        objectiveText: 'Tổng hợp xác suất qua hệ biến cố đầy đủ (phân hoạch) và tạo trực giác đảo chiều điều kiện nối sang Chương 2.',
        prerequisiteIds: ['ch1.conditional', 'ch1.independence'], dataStatus: 'synthetic',
        dataNote: '1.000 email từ 2 nguồn (40% nội bộ, 60% bên ngoài) với tỷ lệ cảnh báo 2% và 10%.',
        refPages: { start: 7, end: 7 },
        locate: {
          scenario: 'Hộp thư gồm 40% email nội bộ (tỷ lệ bị cảnh báo 2%) và 60% email bên ngoài (tỷ lệ bị cảnh báo 10%).',
          decisionQuestion: 'Tổng tỷ lệ email bị cảnh báo là bao nhiêu? Và nếu một email bị cảnh báo, khả năng nó đến từ bên ngoài có phải chỉ là 60% không?',
          predictionPrompt: 'Dự đoán: Trong 1.000 email, tổng số email bị cảnh báo và tỷ lệ “bên ngoài | bị cảnh báo” gần với cặp nào?',
          predictionOptions: [
            { id: 'p18-a', label: '68 email (6,8%) và 60/68 ≈ 88,24% đến từ bên ngoài', isCorrect: true },
            { id: 'p18-b', label: '120 email (12%) và 60% đến từ bên ngoài', isCorrect: false, misconceptionId: 'bayes-inversion' },
            { id: 'p18-c', label: '60 email (6%) và 10% đến từ bên ngoài', isCorrect: false, misconceptionId: 'conditional-denominator' }
          ],
          predictionReveal: '400 nội bộ → 8 cảnh báo; 600 bên ngoài → 60 cảnh báo. Tổng 68 email bị cảnh báo (6,8%), trong đó 60/68 ≈ 88,24% là bên ngoài!'
        },
        explore: {
          widget: 'event-tree',
          preset: { mode: 'partition-email' },
          intro: 'Theo dõi cây phân hoạch 2 nhánh (Nội bộ 40% / Bên ngoài 60%) và cộng đóng góp của mọi nhánh vào tổng số cảnh báo.',
          check: {
            id: 'e18-check',
            prompt: 'Điều kiện bắt buộc để một họ biến cố {B₁, B₂, …, Bₙ} là một phân hoạch (hệ đầy đủ) của Ω là gì?',
            options: [
              { id: 'e18-1', label: 'Đôi một xung khắc (Bᵢ∩Bⱼ = ∅) và hợp lại phủ toàn bộ Ω (ΣP(Bᵢ) = 1)', isCorrect: true },
              { id: 'e18-2', label: 'Các biến cố phải độc lập và có xác suất bằng nhau', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: 'Các phần của phân hoạch phải rời nhau, và hai phần rời nhau có xác suất dương thì không độc lập. Chúng cũng không cần bằng nhau.' },
              { id: 'e18-3', label: 'Chỉ cần tổng xác suất nhỏ hơn 1', isCorrect: false, why: 'Phân hoạch phải phủ hết Ω nên tổng đúng bằng 1. Nhỏ hơn 1 là còn sót trường hợp.' }
            ],
            explanation: 'Phân hoạch chia Ω thành các mảnh không chồng lấn và không bỏ sót mảnh nào.'
          }
        },
        navigate: {
          intuition: 'Muốn biết tổng lượng nước chảy vào bể (P(F)), ta cộng phần nước từ từng nhánh nguồn (P(Gᵢ)·P(F|Gᵢ)); muốn biết giọt nước vừa lấy đến từ nhánh nào, lấy nhánh đó chia cho tổng.',
          definition: 'Công thức xác suất đầy đủ: với phân hoạch {B₁,…,Bₙ}, P(A) = Σ P(Bᵢ)·P(A|Bᵢ).',
          symbols: ['B₁,…,Bₙ: phân hoạch của Ω', 'P(A|Bᵢ): xác suất có điều kiện trên từng nhánh'],
          assumptions: ['Các nhóm Bᵢ không được trùng lặp hoặc bỏ sót phần nào của Ω.'],
          derivationSteps: [
            'A = (A∩B₁) ∪ … ∪ (A∩Bₙ) là hợp các phần rời nhau.',
            'Áp dụng quy tắc cộng và quy tắc nhân: P(A) = Σ P(Bᵢ)P(A|Bᵢ).'
          ],
          counterexample: 'Nếu lấy trung bình cộng (2% + 10%)/2 = 6% thay vì trọng số (0,4×2% + 0,6×10% = 6,8%) là sai vì hai nguồn có tỷ trọng khác nhau.',
          keyFormulas: ['P(A) = \\sum_{i=1}^{n} P(B_i)\\,P(A\\mid B_i)'],
          workedExample: {
            title: 'Bài mẫu (I do): Tổng xác suất cảnh báo từ 2 nguồn email',
            steps: [
              'P(Nội bộ) = 0,4; P(Cảnh báo | Nội bộ) = 0,02 ⇒ nhánh 1 = 0,008.',
              'P(Bên ngoài) = 0,6; P(Cảnh báo | Bên ngoài) = 0,10 ⇒ nhánh 2 = 0,060.',
              'P(Cảnh báo) = 0,008 + 0,060 = 0,068 (6,8%). Đảo chiều (cầu nối CH02): 0,060 / 0,068 ≈ 88,24%.'
            ]
          },
          guidedCheck: {
            id: 'n18-guided',
            prompt: 'Bài cùng làm (We do): Nhà máy có 2 dây chuyền: Dây 1 sản xuất 70% (tỷ lệ lỗi 1%), Dây 2 sản xuất 30% (tỷ lệ lỗi 4%). Tỷ lệ sản phẩm lỗi chung là:',
            neutralHints: ['Tính 0,70 × 0,01 + 0,30 × 0,04.'],
            options: [
              { id: 'n18-1', label: '0,019 (1,9%)', isCorrect: true },
              { id: 'n18-2', label: '0,025 (2,5%)', isCorrect: false, why: '0,025 là trung bình cộng của 1% và 4%, như thể hai dây làm số lượng bằng nhau. Phải cân theo 70% và 30%.' },
              { id: 'n18-3', label: '0,050 (5,0%)', isCorrect: false, why: '0,05 là cộng thẳng hai tỷ lệ lỗi. Mỗi tỷ lệ phải nhân với tỷ trọng của dây trước khi cộng.' }
            ],
            explanation: 'P(lỗi) = 0,70×0,01 + 0,30×0,04 = 0,007 + 0,012 = 0,019 (1,9%).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's18-case', variantId: 'v1',
            prompt: 'Nhà máy có 2 dây chuyền: Dây 1 làm 70% sản phẩm (lỗi 1%), Dây 2 làm 30% (lỗi 4%), nên tỷ lệ lỗi chung là 1,9%. Nếu nhặt ra 1 sản phẩm bị lỗi, xác suất nó đến từ Dây 2 bằng:',
            neutralHints: ['Lấy phần đóng góp của Dây 2 (0,012) chia cho tổng lỗi (0,019).'],
            options: [
              { id: 's18-1', label: '0,012 / 0,019 ≈ 63,16%', isCorrect: true },
              { id: 's18-2', label: '30%', isCorrect: false, misconceptionId: 'bayes-inversion' },
              { id: 's18-3', label: '4%', isCorrect: false, misconceptionId: 'conditional-denominator' }
            ],
            explanation: 'Dù Dây 2 chỉ làm 30% sản lượng nhưng do tỷ lệ lỗi cao gấp 4 lần, nó chiếm 12/19 ≈ 63,16% tổng sản phẩm lỗi — mở sang định lý Bayes ở Chương 2.'
          },
          transferQuestion: {
            id: 's18-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Một nhóm chia 3 nguồn truy cập: Web 50% (chuyển đổi 4%), App 30% (chuyển đổi 10%), Đối tác 20% (chuyển đổi 5%). Tỷ lệ chuyển đổi chung là:',
            options: [
              { id: 's18t-1', label: '0,06 (6,0%)', isCorrect: true },
              { id: 's18t-2', label: '0,0633 (6,33%)', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's18t-3', label: '0,19 (19%)', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: '0,5×0,04 + 0,3×0,10 + 0,2×0,05 = 0,02 + 0,03 + 0,01 = 0,06 (6%).'
          },
          freshVariant: {
            id: 's18-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Hai kho A (60% hàng, 2% hư) và B (40% hàng, 5% hư). Tỷ lệ hàng hư chung bằng:',
            options: [
              { id: 's18t2-1', label: '0,032 (3,2%)', isCorrect: true },
              { id: 's18t2-2', label: '0,035 (3,5%)', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's18t2-3', label: '0,070 (7,0%)', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: '0,6×0,02 + 0,4×0,05 = 0,012 + 0,020 = 0,032.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch01-checkpoint',
      title: 'Checkpoint tổng hợp Chương 1 (Đánh giá đa năng lực)',
      items: [
        {
          id: 'cp1-q1', variantId: 'v1', objectiveId: 'ch1.counting', isTransfer: true,
          prompt: 'Chọn 3 đại biểu từ 8 sinh viên vào ban tổ chức không phân vai vs phân 3 chức vụ khác nhau. Hiệu số cách giữa hai bài toán là:',
          options: [
            { id: 'cp1-1a', label: 'A(8,3) − C(8,3) = 336 − 56 = 280', isCorrect: true },
            { id: 'cp1-1b', label: '0 vì cùng chọn 3 từ 8', isCorrect: false, misconceptionId: 'counting-order' },
            { id: 'cp1-1c', label: '8³ − C(8,3) = 456', isCorrect: false, misconceptionId: 'counting-order' }
          ],
          explanation: 'A(8,3) = 8×7×6 = 336; C(8,3) = 336/6 = 56 ⇒ hiệu = 280.'
        },
        {
          id: 'cp1-q2', variantId: 'v1', objectiveId: 'ch1.conditional', isTransfer: true,
          prompt: 'Một bộ lọc báo 15% tin nhắn là rác, và 9% tổng tin nhắn vừa là rác thật vừa bị báo. Tính P(rác thật | bị báo):',
          options: [
            { id: 'cp1-2a', label: '0,09 / 0,15 = 0,60 (60%)', isCorrect: true },
            { id: 'cp1-2b', label: '0,09 (9%)', isCorrect: false, misconceptionId: 'conditional-denominator' },
            { id: 'cp1-2c', label: '0,15 − 0,09 = 0,06 (6%)', isCorrect: false, misconceptionId: 'conditional-denominator' }
          ],
          explanation: 'Mẫu số là nhóm bị báo (0,15), tử số là giao (0,09) ⇒ 0,09/0,15 = 60%.'
        },
        {
          id: 'cp1-q3', variantId: 'v1', objectiveId: 'ch1.independence', isTransfer: true,
          prompt: 'Biết P(A) = 0,4; P(B) = 0,5 và A, B xung khắc. Khẳng định nào ĐÚNG?',
          options: [
            { id: 'cp1-3a', label: 'P(A∪B) = 0,9 và A, B KHÔNG độc lập (vì P(AB) = 0 ≠ 0,2)', isCorrect: true },
            { id: 'cp1-3b', label: 'P(A∪B) = 0,7 và A, B độc lập', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
            { id: 'cp1-3c', label: 'P(A|B) = 0,4', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
          ],
          explanation: 'Xung khắc ⇒ P(AB) = 0 ⇒ P(A∪B) = 0,4 + 0,5 = 0,9 và P(A|B) = 0 ≠ P(A).'
        },
        {
          id: 'cp1-q4', variantId: 'v1', objectiveId: 'ch1.total-prob', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số (không cho sẵn công thức): Hai máy A (60% sản phẩm, 2% lỗi) và B (40% sản phẩm, 5% lỗi) cùng sản xuất. Chọn ngẫu nhiên 1 sản phẩm, tính xác suất nó bị lỗi:',
          answer: 0.032, tolerance: 0.002, placeholder: 'Nhập số thập phân, phân số hoặc %',
          explanation: 'Công thức xác suất đầy đủ: 0,60×0,02 + 0,40×0,05 = 0,012 + 0,020 = 0,032 (3,2%).'
        },
        {
          id: 'cp1-q5', variantId: 'v1', objectiveId: 'ch1.event-algebra', isTransfer: true,
          prompt: 'Chọn phương pháp: Một đề bài cho P(A) = 0,3; P(B) = 0,4; P(A∩B) = 0,1 và hỏi xác suất KHÔNG xảy ra biến cố nào trong A và B (Aᶜ ∩ Bᶜ). Bước làm nào đúng?',
          options: [
            { id: 'cp1-5a', label: 'Tính P(A∪B) = 0,3 + 0,4 − 0,1 = 0,6 rồi lấy phần bù 1 − 0,6 = 0,4', isCorrect: true },
            { id: 'cp1-5b', label: 'Lấy 1 − 0,1 = 0,9', isCorrect: false, misconceptionId: 'de-morgan-negation' },
            { id: 'cp1-5c', label: 'Lấy 1 − (0,3 + 0,4) = 0,3', isCorrect: false, misconceptionId: 'union-double-count' }
          ],
          explanation: 'Theo De Morgan, P(Aᶜ∩Bᶜ) = P((A∪B)ᶜ) = 1 − P(A∪B) = 1 − 0,6 = 0,4.'
        },
        {
          id: 'cp1-q6', variantId: 'v1', objectiveId: 'ch1.probability-model', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Một vòng quay có 4 vùng đánh số 1 đến 4, trọng số lần lượt 1, 2, 3, 4; xác suất dừng ở mỗi vùng tỷ lệ với trọng số của vùng đó. Tính xác suất mũi tên dừng ở vùng thứ 2 hoặc vùng thứ 3:',
          answer: 0.5, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'equiprobability-bias',
          explanation: 'Tổng trọng số = 1 + 2 + 3 + 4 = 10 ⇒ P(vùng 2 hoặc 3) = (2 + 3)/10 = 0,5 (50%).'
        },
        {
          id: 'cp1-q7', variantId: 'v1', objectiveId: 'ch1.sample-space', isTransfer: true, kind: 'numeric',
          prompt: 'Dữ liệu giả lập: kiểm một linh kiện tối đa 2 lần, dừng ngay khi đạt; mỗi lần đạt với xác suất 0,8, hai lần độc lập. Tính xác suất linh kiện được đạt:',
          answer: 0.96, tolerance: 0.002, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'equiprobability-bias',
          explanation: 'Các lá: đạt lần 1 = 0,8; hỏng rồi đạt = 0,2 × 0,8 = 0,16; hỏng cả hai = 0,04. P(đạt) = 0,8 + 0,16 = 0,96, không phải 2/3.'
        },
        {
          id: 'cp1-q8', variantId: 'v1', objectiveId: 'ch1.addition', isTransfer: true, kind: 'numeric',
          prompt: 'Dữ liệu giả lập: một đơn giao trễ với xác suất 0,15, bị hủy với xác suất 0,05, vừa trễ vừa hủy 0,02. Tính xác suất đơn gặp ít nhất một trong hai:',
          answer: 0.18, tolerance: 0.002, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'union-double-count',
          explanation: '0,15 + 0,05 − 0,02 = 0,18. Phần 0,02 nằm trong cả hai nên chỉ tính một lần.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Hỏi “có bao nhiêu cách?” → Kiểm tra Thứ tự (có/không) và Hoàn lại (có/không) → nᵏ / A(n,k) / C(n,k) / phân hoạch.',
        'Hỏi “ít nhất một” → P(A∪B) = P(A)+P(B)−P(A∩B) hoặc dùng biến cố đối 1 − P(Aᶜ∩Bᶜ).',
        'Có từ “biết rằng / nếu đã” → Xác suất có điều kiện P(A|B) = P(A∩B)/P(B) (mẫu số là điều kiện đã biết).',
        'Nhiều nguồn / phân hoạch → Công thức xác suất đầy đủ Σ P(Bᵢ)P(A|Bᵢ).'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH01: Hai phân xưởng sản xuất linh kiện',
        prompt: 'Phân xưởng I làm 60% sản lượng (tỷ lệ chính phẩm 95%), phân xưởng II làm 40% (chính phẩm 90%). Lấy ngẫu nhiên 1 sản phẩm. (a) Tính xác suất lấy được chính phẩm. (b) Biết sản phẩm là phế phẩm, tính xác suất nó do phân xưởng II làm.',
        solutionSteps: [
          'Gọi B₁, B₂ là biến cố sản phẩm thuộc PX I, PX II → hệ đầy đủ với P(B₁)=0,6; P(B₂)=0,4.',
          'Gọi A là biến cố lấy được chính phẩm: P(A|B₁)=0,95; P(A|B₂)=0,90.',
          '(a) Theo công thức xác suất đầy đủ: P(A) = 0,6×0,95 + 0,4×0,90 = 0,57 + 0,36 = 0,93.',
          '(b) Phế phẩm Aᶜ có P(Aᶜ) = 1 − 0,93 = 0,07; P(Aᶜ|B₂) = 0,10 ⇒ P(B₂|Aᶜ) = (0,4×0,10)/0,07 = 4/7 ≈ 57,14%.'
        ]
      }
    }
  },

  2: {
    chapterId: 2,
    code: 'CH02',
    title: 'Biến ngẫu nhiên một chiều và hai chiều',
    coreQuestion: 'Làm sao cập nhật niềm tin bằng định lý Bayes và mô tả toàn bộ phân bố xác suất của một hoặc hai biến ngẫu nhiên?',
    legacyLessonId: 'ch02-ai-spam-bayes',
    aiConnection: {
      problem: 'Đánh giá độ chính xác hậu nghiệm (Precision) của bộ phân loại AI khi sự kiện hiếm và mô hình hóa phân bố đặc trưng đồng thời.',
      mathObject: 'Định lý Bayes, PMF/PDF/CDF và phân phối đồng thời – biên – điều kiện.',
      limit: 'Giá trị mật độ f(x) không phải xác suất; giả định độc lập giữa các đặc trưng (như Naive Bayes) cần kiểm chứng.'
    },
    reference: { materialId: 'mat-2-1', file: 'assets/materials/chuong-2.pdf', physicalPages: 8, printedRange: '8–15' },
    lessons: [
      {
        id: 'ch02-bayes', code: '2.1', chapterId: 2, durationMin: 12,
        title: 'Định lý Bayes và nghịch lý tỷ lệ nền trong AI',
        objectiveId: 'ch2.bayes',
        objectiveText: 'Tính xác suất hậu nghiệm P(Bᵢ|A) bằng định lý Bayes, phân biệt Recall với Precision và giải thích tác động của base rate.',
        prerequisiteIds: ['ch1.total-prob'], dataStatus: 'synthetic',
        dataNote: 'Mô phỏng 1.000 email giả lập (tham khảo bài toán UCI SMS Spam Collection DOI 10.24432/C5CC84, CC BY 4.0).',
        refPages: { start: 1, end: 2 },
        locate: {
          scenario: 'Một bộ lọc thư rác phát hiện đúng 90% thư rác thật, nhưng cũng gắn cờ nhầm 5% thư thường. Trong hộp thư của bạn, thực tế có 10% là thư rác (90% là thư thường).',
          decisionQuestion: 'Trong những email bị bộ lọc gắn cờ cảnh báo, tỷ lệ email THẬT SỰ là thư rác có bằng 90% không?',
          predictionPrompt: 'Dự đoán bằng trực giác trước khi tính: Trong số các email bị gắn cờ, tỷ lệ thư rác thật nằm gần mức nào nhất?',
          predictionOptions: [
            { id: 'p21-a', label: 'Khoảng 2/3 (thấp hơn 90% rõ rệt vì có thêm thư thường bị báo nhầm)', isCorrect: true },
            { id: 'p21-b', label: 'Đúng 90% vì bộ lọc bắt trúng 90% thư rác', isCorrect: false, misconceptionId: 'bayes-inversion' },
            { id: 'p21-c', label: 'Đúng 10% bằng tỷ lệ thư rác ban đầu', isCorrect: false, misconceptionId: 'bayes-inversion' }
          ],
          predictionReveal: 'Trên 1.000 email (100 rác, 900 thường): bộ lọc bắt đúng 90 rác và báo nhầm 45 thư thường ⇒ 90 / (90 + 45) = 66,67%. Khi tỷ lệ thư rác chỉ còn 1%, con số này tụt mạnh xuống 15,38%!'
        },
        explore: {
          widget: 'bayes-lab',
          preset: { prevalence: 0.10, tpr: 0.90, fpr: 0.05, population: 1000 },
          intro: 'Kéo thanh trượt π, TPR, FPR hoặc bấm preset “Spam hiếm (π = 1%)” và “Biên: 0 cảnh báo” để quan sát lưới 1.000 email và bảng 2×2.',
          check: {
            id: 'e21-check',
            prompt: 'Khi giảm tỷ lệ spam π từ 10% xuống 1% (giữ TPR = 90%, FPR = 5%), Precision P(spam | cảnh báo) đổi thành:',
            options: [
              { id: 'e21-1', label: '15,38% (= 9 / 58,5)', isCorrect: true },
              { id: 'e21-2', label: '66,67% (không đổi)', isCorrect: false, misconceptionId: 'bayes-inversion', why: '66,67% là kết quả khi π = 10%. Spam hiếm đi thì báo nhầm từ thư thường chiếm phần lớn hơn trong các cảnh báo.' },
              { id: 'e21-3', label: '90,00%', isCorrect: false, misconceptionId: 'bayes-inversion', why: '90% là TPR, tức phần spam bị bắt. Câu hỏi ngược lại: trong các cảnh báo, bao nhiêu là spam thật?' }
            ],
            explanation: 'TP = 9, FP = 49,5 ⇒ 9 / (9 + 49,5) ≈ 15,38% (số kỳ vọng trên 1.000 email).'
          }
        },
        navigate: {
          whyItMatters: 'Hầu hết sai lầm đắt giá trong chẩn đoán y tế, lọc gian lận ngân hàng và đánh giá mô hình AI đều đến từ việc nhầm P(cảnh báo | có lỗi) với P(có lỗi | cảnh báo).',
          intuition: 'Ở tỷ lệ nền 10%, (trên 10.000 thư) thư thường nhiều gấp 9 lần thư rác nên 5% báo nhầm tạo 450 cảnh báo giả so với 900 cảnh báo đúng. Khi tỷ lệ nền giảm xuống 1%, thư thường nhiều gấp 99 lần thư rác nên 5% báo nhầm tạo tới 495 cảnh báo giả (trên 10.000 thư), áp đảo hoàn toàn 90 thư rác bắt đúng.',
          definition: 'Cho hệ biến cố phân hoạch {B₁, …, Bₖ} (xung khắc từng đôi và hợp bằng Ω, mỗi P(Bᵢ) > 0) và biến cố A có P(A) > 0. Định lý Bayes: P(Bᵢ|A) = P(Bᵢ)P(A|Bᵢ) / Σⱼ P(Bⱼ)P(A|Bⱼ).',
          glossary: [
            { term: 'Tỷ lệ nền π (Base rate / Prior)', meaning: 'Tỷ lệ thư rác có sẵn trước khi chạy bộ lọc: P(spam).' },
            { term: 'Độ nhạy TPR (Recall)', meaning: 'Trong các thư rác thật, bộ lọc bắt được bao nhiêu phần trăm: P(flag | spam).' },
            { term: 'Tỷ lệ báo nhầm FPR', meaning: 'Trong các thư thường, bộ lọc gắn cờ nhầm bao nhiêu phần trăm: P(flag | thường).' },
            { term: 'Hậu nghiệm (Precision)', meaning: 'Trong các thư đã bị gắn cờ, bao nhiêu phần trăm là rác thật: P(spam | flag).' },
            { term: 'Độ đúng tổng thể (Accuracy)', meaning: 'Tỷ lệ phân loại đúng trên toàn bộ hộp thư (dễ gây ảo giác khi lớp rác rất hiếm).' }
          ],
          symbols: ['π = P(spam): xác suất tiền nghiệm', 'TPR = P(flag|spam): Recall', 'FPR = P(flag|thường): báo nhầm', 'P(spam|flag): hậu nghiệm (Precision)'],
          assumptions: ['Các giả thuyết {Bᵢ} phải tạo thành một phân hoạch đầy đủ của Ω.', 'Mẫu số P(A) phải > 0; nếu P(flag) = 0 thì Precision không xác định.'],
          derivationSteps: [
            'Từ quy tắc nhân hai chiều: P(A∩Bᵢ) = P(Bᵢ)P(A|Bᵢ) = P(A)P(Bᵢ|A).',
            'Khai triển mẫu số theo công thức xác suất đầy đủ: P(A) = Σⱼ P(Bⱼ)P(A|Bⱼ) > 0.',
            'Chia hai vế cho P(A) thu được công thức Bayes.'
          ],
          counterexample: 'Trên 10.000 email với π = 1% (100 rác, 9.900 thường), TPR = 90% và FPR = 5%: TP = 90, FP = 495, TN = 9.405. Accuracy = (90 + 9.405)/10.000 = 94,95% rất cao, nhưng Precision chỉ đạt 90/(90 + 495) = 90/585 ≈ 15,38%!',
          keyFormulas: ['P(\\text{spam}\\mid\\text{flag}) = \\frac{\\text{TPR}\\cdot\\pi}{\\text{TPR}\\cdot\\pi + \\text{FPR}\\cdot(1-\\pi)}'],
          workedExamples: [
            {
              title: 'Bài mẫu 1 (Đếm trực tiếp trên 10.000 email khi π = 1%)',
              steps: [
                '10.000 email gồm 100 thư rác (1%) và 9.900 thư thường (99% — gấp 99 lần).',
                'Bắt đúng rác (TP) = 90% × 100 = 90; báo nhầm thư thường (FP) = 5% × 9.900 = 495.',
                'Tổng số email bị gắn cờ = 90 + 495 = 585 ⇒ Precision = 90 / 585 ≈ 15,38%.'
              ]
            },
            {
              title: 'Bài mẫu 2 (Dùng công thức Bayes so sánh π = 10% và π = 1%)',
              steps: [
                'π = 0,10 (tỷ lệ thường:rác = 9:1): tử = 0,9×0,1 = 0,09; mẫu = 0,09 + 0,05×0,9 = 0,135 ⇒ 66,67%.',
                'π = 0,01 (tỷ lệ thường:rác = 99:1): tử = 0,9×0,01 = 0,009; mẫu = 0,009 + 0,05×0,99 = 0,0585 ⇒ 15,38%.'
              ]
            }
          ],
          workedExample: {
            title: 'Bài mẫu (I do): Tính hậu nghiệm ở π = 10% và π = 1%',
            steps: [
              'π = 0,10: tử = 0,9×0,1 = 0,09; mẫu = 0,09 + 0,05×0,9 = 0,135 ⇒ 0,09/0,135 = 66,67%.',
              'π = 0,01: tử = 0,9×0,01 = 0,009; mẫu = 0,009 + 0,05×0,99 = 0,0585 ⇒ 15,38%.'
            ]
          },
          guidedCheck: {
            id: 'n21-guided',
            prompt: 'Bài cùng làm (We do): Nếu TPR = 0 và FPR = 0 (mô hình không bao giờ cảnh báo), P(spam | cảnh báo) bằng:',
            neutralHints: ['Kiểm tra mẫu số P(cảnh báo).'],
            options: [
              { id: 'n21-1', label: 'Không xác định vì mẫu số P(cảnh báo) = 0', isCorrect: true },
              { id: 'n21-2', label: '0%', isCorrect: false, misconceptionId: 'conditional-denominator', why: 'Không có cảnh báo nào nên mẫu số bằng 0. 0/0 không xác định, không phải bằng 0.' },
              { id: 'n21-3', label: '100%', isCorrect: false, why: 'TP cũng bằng 0 nên không có cảnh báo nào để nói là đúng hết.' }
            ],
            explanation: 'Không có email nào bị cảnh báo nên P(flag) = 0, biểu thức Bayes không xác định.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's21-case', variantId: 'v1',
            prompt: 'Tại sao khi triển khai bộ lọc gian lận tài chính (tỷ lệ gian lận thực tế rất thấp ~0,5%), kỹ sư AI phải đặc biệt tối ưu giảm FPR thay vì chỉ khoe Recall 90%?',
            neutralHints: ['Tính xem FPR = 5% trên 99,5% giao dịch sạch tạo ra bao nhiêu cảnh báo giả.'],
            options: [
              { id: 's21-1', label: 'Vì nhóm sạch chiếm 99,5%, FPR lớn sẽ tạo quá nhiều cảnh báo giả làm tụt Precision và khóa nhầm khách hàng', isCorrect: true },
              { id: 's21-2', label: 'Vì Recall không liên quan gì đến công thức Bayes', isCorrect: false, misconceptionId: 'bayes-inversion' },
              { id: 's21-3', label: 'Vì Precision luôn lớn hơn Recall', isCorrect: false, misconceptionId: 'bayes-inversion' }
            ],
            explanation: 'Khi base rate thấp, thành phần FPR·(1−π) chi phối mẫu số của Bayes.'
          },
          transferQuestion: {
            id: 's21-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hệ thống phát hiện giao dịch gian lận có TPR = 80%, FPR = 2%, tỷ lệ gian lận thật π = 0,5%. Tính P(gian lận thật | bị chặn):',
            options: [
              { id: 's21t-1', label: '40 / (40 + 199) ≈ 16,74%', isCorrect: true },
              { id: 's21t-2', label: '80,00%', isCorrect: false, misconceptionId: 'bayes-inversion' },
              { id: 's21t-3', label: '98,00%', isCorrect: false, misconceptionId: 'bayes-inversion' }
            ],
            explanation: 'Trên 10.000 giao dịch: 50 gian lận → TP = 40; 9.950 sạch → FP = 199 ⇒ 40/239 ≈ 16,74%.'
          },
          freshVariant: {
            id: 's21-transfer', variantId: 'v2', isTransfer: true, kind: 'numeric',
            prompt: 'Biến thể mới độc lập (tự tính số): Một xét nghiệm kiểm định chip lỗi có TPR = 95%, FPR = 1%, tỷ lệ chip lỗi thực tế π = 2%. Tính xác suất P(lỗi thật | báo lỗi):',
            answer: 0.6597, tolerance: 0.01, placeholder: 'Nhập số thập phân, phân số hoặc %', misconceptionId: 'bayes-inversion',
            explanation: 'P(lỗi|báo) = (0,95×0,02)/(0,95×0,02 + 0,01×0,98) = 0,019/0,0288 ≈ 0,6597 (65,97%).'
          }
        }
      },
      {
        id: 'ch02-discrete', code: '2.2', chapterId: 2, durationMin: 9,
        title: 'Biến ngẫu nhiên rời rạc, hàm khối PMF và CDF bậc thang',
        objectiveId: 'ch2.discrete-pmf',
        objectiveText: 'Xây dựng bảng phân bố PMF từ không gian mẫu, kiểm tra tính hợp lệ (pᵢ ≥ 0, Σpᵢ = 1) và tính CDF bậc thang F(x) = P(X ≤ x).',
        prerequisiteIds: ['ch1.probability-model'], dataStatus: 'synthetic',
        dataNote: 'Tung 2 đồng xu cân đối và biến X = số mặt ngửa.',
        refPages: { start: 2, end: 4 },
        locate: {
          scenario: 'Kiểm tra 2 module độc lập (mỗi module có xác suất lỗi 0,5). Gọi X là số module bị lỗi (X ∈ {0, 1, 2}).',
          decisionQuestion: 'Phân bố của X có phải là (1/3; 1/3; 1/3) không, và F(1) = P(X ≤ 1) khác gì P(X < 1)?',
          predictionPrompt: 'Dự đoán: Bảng PMF đúng của X = số lỗi trong 2 module độc lập (p = 0,5) là:',
          predictionOptions: [
            { id: 'p22-a', label: 'P(0) = 0,25; P(1) = 0,50; P(2) = 0,25', isCorrect: true },
            { id: 'p22-b', label: 'P(0) = 1/3; P(1) = 1/3; P(2) = 1/3', isCorrect: false, misconceptionId: 'equiprobability-bias' },
            { id: 'p22-c', label: 'P(0) = 0,50; P(1) = 0,25; P(2) = 0,25', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          predictionReveal: 'Không gian mẫu gồm 4 điểm đồng khả năng {00, 01, 10, 11}; giá trị X = 1 gộp 2 điểm {01, 10} nên P(X = 1) = 0,50.'
        },
        explore: {
          widget: 'pmf-explorer',
          preset: { pairs: [{ x: 0, p: 0.25 }, { x: 1, p: 0.5 }, { x: 2, p: 0.25 }] },
          intro: 'Quan sát biểu đồ cột PMF và hàm tích lũy bậc thang CDF của X ∈ {0, 1, 2}. Chú ý bước nhảy tại mỗi điểm nguyên.',
          check: {
            id: 'e22-check',
            prompt: 'Với PMF (0,25; 0,50; 0,25) tại X = {0, 1, 2}, giá trị F(1) = P(X ≤ 1) và P(X < 1) lần lượt bằng:',
            options: [
              { id: 'e22-1', label: '0,75 và 0,25 (khác nhau vì biến rời rạc có khối lượng tại X = 1)', isCorrect: true },
              { id: 'e22-2', label: 'Đều bằng 0,75', isCorrect: false, why: 'P(X < 1) không lấy cột x = 1, nên nhỏ hơn F(1) đúng P(X = 1) = 0,5.' },
              { id: 'e22-3', label: '0,50 và 0,25', isCorrect: false, why: '0,50 là P(X = 1), chỉ một cột. F(1) cộng mọi cột từ trái tới 1.' }
            ],
            explanation: 'P(X ≤ 1) = P(0) + P(1) = 0,75; còn P(X < 1) = P(0) = 0,25.'
          }
        },
        navigate: {
          intuition: 'Biến ngẫu nhiên X gán một con số cho mỗi kết quả trong Ω để ta tính toán, vẽ biểu đồ và so sánh được.',
          definition: 'BNN rời rạc nhận hữu hạn hoặc đếm được giá trị xᵢ với PMF p(xᵢ) = P(X = xᵢ) ≥ 0 và Σ p(xᵢ) = 1. Hàm CDF F(x) = P(X ≤ x) = Σ_{xᵢ ≤ x} p(xᵢ).',
          symbols: ['X: Ω → ℝ', 'p(x) = P(X = x): PMF', 'F(x) = P(X ≤ x): CDF'],
          assumptions: ['Tổng mọi xác suất PMF phải đúng bằng 1 và không có giá trị âm.'],
          derivationSteps: [
            'Liệt kê Ω = {00, 01, 10, 11}, mỗi điểm xác suất 1/4.',
            'Gộp các điểm có cùng giá trị X: X=0 (1 điểm → 0,25), X=1 (2 điểm → 0,50), X=2 (1 điểm → 0,25).',
            'Cộng dồn từ trái sang phải để được CDF bậc thang: F(0)=0,25; F(1)=0,75; F(2)=1.'
          ],
          counterexample: 'Bảng X ∈ {0, 1, 2} với p = (0,4; 0,5; 0,2) có tổng 1,1 > 1 nên KHÔNG phải PMF hợp lệ.',
          keyFormulas: ['p(x_i) \\ge 0,\\quad \\sum_i p(x_i) = 1,\\quad F(x) = \\sum_{x_i \\le x} p(x_i)'],
          workedExample: {
            title: 'Bài mẫu (I do): Tìm k trong bảng PMF và tính P(X ≥ 1)',
            steps: [
              'Cho X ∈ {0, 1, 2, 3} với p = (0,1; 0,3; k; 0,2).',
              'Từ tổng = 1 ⇒ 0,1 + 0,3 + k + 0,2 = 1 ⇒ k = 0,4.',
              'P(X ≥ 1) = 1 − P(X = 0) = 1 − 0,1 = 0,9.'
            ]
          },
          guidedCheck: {
            id: 'n22-guided',
            prompt: 'Bài cùng làm (We do): Với X ∈ {1, 2, 3} có p = (0,2; 0,5; 0,3), giá trị F(2,5) bằng:',
            neutralHints: ['Cộng tất cả các giá trị xᵢ ≤ 2,5.'],
            options: [
              { id: 'n22-1', label: '0,70 (= P(1) + P(2))', isCorrect: true },
              { id: 'n22-2', label: '0 vì X không nhận giá trị 2,5', isCorrect: false, why: 'F(2,5) không phải P(X = 2,5). Nó cộng mọi giá trị không vượt 2,5, nên vẫn có p(1) và p(2).' },
              { id: 'n22-3', label: '0,50', isCorrect: false, why: '0,50 là P(X = 2), chỉ một cột. F(2,5) còn gồm cả p(1) = 0,2.' }
            ],
            explanation: 'F(2,5) = P(X ≤ 2,5) = P(X=1) + P(X=2) = 0,2 + 0,5 = 0,70.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's22-case', variantId: 'v1',
            prompt: 'Với 2 module độc lập (mỗi module lỗi với xác suất 0,5), xác suất có ÍT NHẤT 1 module lỗi P(X ≥ 1) bằng:',
            neutralHints: ['Dùng 1 − P(X = 0) hoặc P(1) + P(2).'],
            options: [
              { id: 's22-1', label: '0,75 (75%)', isCorrect: true },
              { id: 's22-2', label: '0,50 (50%)', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's22-3', label: '0,25 (25%)', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: 'P(X ≥ 1) = 1 − P(X = 0) = 1 − 0,25 = 0,75.'
          },
          transferQuestion: {
            id: 's22-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Số cuộc gọi lỗi mỗi giờ X ∈ {0, 1, 2, 3} có PMF (0,4; 0,3; 0,2; 0,1). Tính P(1 ≤ X < 3):',
            options: [
              { id: 's22t-1', label: '0,50 (= P(1) + P(2))', isCorrect: true },
              { id: 's22t-2', label: '0,60 (= P(1) + P(2) + P(3))', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
              { id: 's22t-3', label: '0,30', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
            ],
            explanation: 'Vì dấu < 3 không lấy X = 3 nên P(1 ≤ X < 3) = P(1) + P(2) = 0,3 + 0,2 = 0,50.'
          },
          freshVariant: {
            id: 's22-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: X ∈ {0, 1, 2} có p(0)=0,2; p(1)=k; p(2)=3k. Tìm k và F(1):',
            options: [
              { id: 's22t2-1', label: 'k = 0,2 và F(1) = 0,4', isCorrect: true },
              { id: 's22t2-2', label: 'k = 0,2 và F(1) = 0,2', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
              { id: 's22t2-3', label: 'k = 0,25 và F(1) = 0,45', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: '0,2 + 4k = 1 ⇒ k = 0,2 ⇒ F(1) = p(0) + p(1) = 0,2 + 0,2 = 0,4.'
          }
        }
      },
      {
        id: 'ch02-continuous', code: '2.3', chapterId: 2, durationMin: 10,
        title: 'Biến ngẫu nhiên liên tục, hàm mật độ PDF và tích phân xác suất',
        objectiveId: 'ch2.continuous-pdf',
        objectiveText: 'Phân biệt hàm mật độ f(x) với xác suất, tính xác suất khoảng qua tích phân ∫f(x)dx = F(b) − F(a) và tìm hằng số chuẩn hóa.',
        prerequisiteIds: ['ch2.discrete-pmf'], dataStatus: 'synthetic',
        dataNote: 'Mô hình thời gian phản hồi Uniform(0, 2) và hàm mật độ f(x) = 2x trên [0, 1].',
        refPages: { start: 4, end: 5 },
        locate: {
          scenario: 'Thời gian phản hồi X của một API (giây) có hàm mật độ f(x) = 2 trên [0; 0,5] và bằng 0 ở ngoài.',
          decisionQuestion: 'Chiều cao f(x) = 2 lớn hơn 1 — liệu đây có phải một hàm mật độ xác suất hợp lệ không?',
          predictionPrompt: 'Dự đoán: Hàm mật độ f(x) có được phép nhận giá trị lớn hơn 1 không?',
          predictionOptions: [
            { id: 'p23-a', label: 'Được phép, miễn f(x) ≥ 0 và tổng DIỆN TÍCH ∫f(x)dx = 1', isCorrect: true },
            { id: 'p23-b', label: 'Không, vì xác suất không bao giờ vượt quá 1', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
            { id: 'p23-c', label: 'Chỉ được phép nếu X là biến rời rạc', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
          ],
          predictionReveal: 'f(x) là MẬT ĐỘ (chiều cao), không phải xác suất! Diện tích hình chữ nhật đáy 0,5 × cao 2 = 1 hoàn toàn hợp lệ.'
        },
        explore: {
          widget: 'pdf-area-mini',
          preset: { kind: 'linear2x', a: 0.25, b: 0.75 },
          intro: 'Quan sát hàm mật độ f(x) = 2x trên [0, 1] và kéo cận a, b để thấy xác suất chính là diện tích hình thang dưới đường cong, còn P(X = a) luôn bằng 0.',
          check: {
            id: 'e23-check',
            prompt: 'Với f(x) = 2x trên [0, 1] (F(x) = x²), xác suất P(0,25 < X ≤ 0,75) bằng:',
            options: [
              { id: 'e23-1', label: '0,75² − 0,25² = 0,5625 − 0,0625 = 0,50', isCorrect: true },
              { id: 'e23-2', label: '2 × (0,75 − 0,25) = 1,00', isCorrect: false, misconceptionId: 'pmf-vs-pdf', why: 'Chiều cao f(x) = 2x đổi theo x nên không thể lấy một chiều cao 2 cho cả khoảng. Dùng F(0,75) − F(0,25).' },
              { id: 'e23-3', label: 'f(0,75) = 1,50', isCorrect: false, misconceptionId: 'pmf-vs-pdf', why: '1,5 là chiều cao của mật độ tại 0,75. Xác suất là diện tích trên khoảng, không thể vượt 1.' }
            ],
            explanation: '∫₀.₂₅⁰.⁷⁵ 2x dx = [x²]₀.₂₅⁰.⁷⁵ = 0,5625 − 0,0625 = 0,50.'
          }
        },
        navigate: {
          intuition: 'Tích phân trong Giải tích chính là tổng diện tích xác suất: mỗi dải hẹp rộng dx có xác suất xấp xỉ f(x)dx.',
          definition: 'BNN liên tục có mật độ f(x) ≥ 0, ∫₋∞^∞ f(x)dx = 1. P(a ≤ X ≤ b) = ∫ₐᵇ f(x)dx = F(b) − F(a), với F\'(x) = f(x) tại điểm liên tục.',
          symbols: ['f(x): hàm mật độ (PDF — Probability Density Function)', 'F(x) = ∫₋∞ˣ f(t)dt: hàm phân phối tích lũy (CDF)'],
          assumptions: ['Với BNN liên tục, P(X = c) = 0 nên P(a < X < b) = P(a ≤ X ≤ b).'],
          derivationSteps: [
            'Kiểm tra f(x) = 2x trên [0, 1]: ∫₀¹ 2x dx = [x²]₀¹ = 1.',
            'Hàm CDF trên [0, 1]: F(x) = ∫₀ˣ 2t dt = x² (bằng 0 khi x < 0, bằng 1 khi x > 1).'
          ],
          counterexample: 'Tại x = 0,8, f(0,8) = 1,6 KHÔNG phải P(X = 0,8); thực tế P(X = 0,8) = 0.',
          keyFormulas: ['P(a \\le X \\le b) = \\int_a^b f(x)\\,dx = F(b) - F(a),\\quad P(X = c) = 0'],
          workedExample: {
            title: 'Bài mẫu (I do): Uniform(0, 2) và ngưỡng thời gian',
            steps: [
              'Trên [0, 2], mật độ đều f(x) = 1/(2−0) = 0,5.',
              'P(0,5 < X < 1,5) = 0,5 × (1,5 − 0,5) = 0,50.',
              'Kiểm tra hợp lý: khoảng [0,5; 1,5] dài 1 bằng đúng một nửa đoạn [0, 2]; hai phần còn lại cũng cộng ra 0,25 + 0,25 = 0,50.'
            ]
          },
          guidedCheck: {
            id: 'n23-guided',
            prompt: 'Bài cùng làm (We do): Cho f(x) = c·x² trên [0, 1] và 0 ở ngoài. Tìm hằng số chuẩn hóa c:',
            neutralHints: ['Giải phương trình ∫₀¹ c·x² dx = c · (1/3) = 1.'],
            options: [
              { id: 'n23-1', label: 'c = 3', isCorrect: true },
              { id: 'n23-2', label: 'c = 1/3', isCorrect: false, why: '1/3 là diện tích dưới đường x². Muốn tổng bằng 1 thì c phải là nghịch đảo của số đó.' },
              { id: 'n23-3', label: 'c = 2', isCorrect: false, why: 'c = 2 cho diện tích 2 × 1/3 = 2/3, chưa bằng 1.' }
            ],
            explanation: '∫₀¹ cx² dx = c/3 = 1 ⇒ c = 3.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's23-case', variantId: 'v1',
            prompt: 'Với API có mật độ đều f(x) = 2 trên [0; 0,5] giây, xác suất phản hồi nhanh hơn 0,2 giây P(X ≤ 0,2) là:',
            neutralHints: ['Tính diện tích hình chữ nhật đáy 0,2 và chiều cao 2.'],
            options: [
              { id: 's23-1', label: '0,2 × 2 = 0,40 (40%)', isCorrect: true },
              { id: 's23-2', label: '0,20 (20%)', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
              { id: 's23-3', label: '2,00', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
            ],
            explanation: '∫₀⁰.² 2 dx = 0,40.'
          },
          transferQuestion: {
            id: 's23-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: BNN liên tục X có CDF F(x) = x³ trên [0, 1]. Tính P(X > 0,5):',
            options: [
              { id: 's23t-1', label: '1 − 0,5³ = 0,875 (87,5%)', isCorrect: true },
              { id: 's23t-2', label: '0,5³ = 0,125 (12,5%)', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
              { id: 's23t-3', label: '3 × 0,5² = 0,75', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
            ],
            explanation: 'P(X > 0,5) = 1 − F(0,5) = 1 − 0,125 = 0,875.'
          },
          freshVariant: {
            id: 's23-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: X ~ Uniform(2, 6). Tính P(3 ≤ X ≤ 5):',
            options: [
              { id: 's23t2-1', label: '(5 − 3)/(6 − 2) = 0,50', isCorrect: true },
              { id: 's23t2-2', label: '0,25', isCorrect: false, misconceptionId: 'pmf-vs-pdf' },
              { id: 's23t2-3', label: '2,00', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
            ],
            explanation: 'Mật độ f(x) = 1/4 trên [2, 6] ⇒ diện tích đoạn dài 2 là 2 × 1/4 = 0,50.'
          }
        }
      },
      {
        id: 'ch02-joint', code: '2.4', chapterId: 2, durationMin: 10,
        title: 'Biến ngẫu nhiên hai chiều: phân phối đồng thời và biên duyên',
        objectiveId: 'ch2.joint-marginal',
        objectiveText: 'Đọc bảng phân phối đồng thời p(x,y), suy ra phân phối biên bằng tổng hàng/cột và hiểu miền tích phân của cặp liên tục.',
        prerequisiteIds: ['ch2.discrete-pmf', 'ch2.continuous-pdf'], dataStatus: 'synthetic',
        dataNote: 'Bảng joint nhị phân (nhiệt độ X, tải CPU Y): p₀₀=0,4; p₀₁=0,1; p₁₀=0,2; p₁₁=0,3.',
        refPages: { start: 5, end: 7 },
        locate: {
          scenario: 'Giám sát server bằng 2 biến nhị phân: X (nhiệt độ cao = 1) và Y (tải cao = 1) với bảng đồng thời p₀₀ = 0,4; p₀₁ = 0,1; p₁₀ = 0,2; p₁₁ = 0,3.',
          decisionQuestion: 'Nếu chỉ báo cáo phân phối biên P(X=1) = 0,5 và P(Y=1) = 0,4, ta bị mất thông tin quan trọng nào?',
          predictionPrompt: 'Dự đoán: Từ bảng trên, xác suất biên P(X = 1) và P(Y = 1) lần lượt bằng:',
          predictionOptions: [
            { id: 'p24-a', label: 'P(X = 1) = 0,5 và P(Y = 1) = 0,4', isCorrect: true },
            { id: 'p24-b', label: 'P(X = 1) = 0,3 và P(Y = 1) = 0,3', isCorrect: false, misconceptionId: 'conditional-denominator' },
            { id: 'p24-c', label: 'P(X = 1) = 0,2 và P(Y = 1) = 0,1', isCorrect: false, misconceptionId: 'conditional-denominator' }
          ],
          predictionReveal: 'Cộng theo hàng X=1: 0,2 + 0,3 = 0,5; cộng theo cột Y=1: 0,1 + 0,3 = 0,4. Chỉ giữ 2 biên sẽ mất thông tin mức độ đi cùng nhau p₁₁ = 0,3.'
        },
        explore: {
          widget: 'joint-table',
          preset: { p00: 0.4, p01: 0.1, p10: 0.2, p11: 0.3 },
          intro: 'Quan sát bảng 2×2 phân phối đồng thời, tổng hàng (phân phối biên p_X) và tổng cột (phân phối biên p_Y).',
          check: {
            id: 'e24-check',
            prompt: 'X và Y nhận 0 hoặc 1, với p₀₀ = 0,4; p₀₁ = 0,1; p₁₀ = 0,2; p₁₁ = 0,3. Xác suất P(X + Y ≥ 1) bằng bao nhiêu?',
            options: [
              { id: 'e24-1', label: '0,1 + 0,2 + 0,3 = 0,60 (= 1 − p₀₀)', isCorrect: true },
              { id: 'e24-2', label: '0,30', isCorrect: false, why: '0,30 chỉ là ô (1,1). Biến cố X + Y ≥ 1 gồm ba ô.' },
              { id: 'e24-3', label: '0,90', isCorrect: false, misconceptionId: 'union-double-count', why: '0,90 = 0,5 + 0,4 là cộng hai biên, nên ô (1,1) bị đếm hai lần.' }
            ],
            explanation: 'X + Y ≥ 1 gồm 3 ô (0,1), (1,0), (1,1) có tổng 0,60.'
          }
        },
        navigate: {
          intuition: 'Phân phối đồng thời là bản đồ 2 chiều đầy đủ; phân phối biên chỉ là “hình chiếu” xuống từng trục X hoặc Y.',
          definition: 'p_{XY}(x,y) = P(X=x, Y=y) ≥ 0, Σ_x Σ_y p_{XY} = 1. Biên: p_X(x) = Σ_y p_{XY}(x,y), p_Y(y) = Σ_x p_{XY}(x,y). Liên tục: f_X(x) = ∫ f_{XY}(x,y) dy.',
          symbols: ['p_{XY}(x,y): PMF đồng thời', 'p_X(x), p_Y(y): PMF biên'],
          assumptions: ['Với BNN 2 chiều liên tục, cận tích phân phụ thuộc vào miền support (ví dụ tam giác 0 < y < x < 1).'],
          derivationSteps: [
            'Rời rạc: cộng tất cả các ô trên cùng hàng x để khử y → được p_X(x).',
            'Liên tục mẫu: f(x,y) = 2 trên miền tam giác 0 < y < x < 1 ⇒ f_X(x) = ∫₀ˣ 2 dy = 2x; f_Y(y) = ∫_y¹ 2 dx = 2(1−y).'
          ],
          counterexample: 'Hai bảng khác nhau hoàn toàn (p₁₁ = 0,3 vs p₁₁ = 0,2) vẫn có thể có CÙNG phân phối biên (0,5 và 0,4).',
          keyFormulas: ['p_X(x) = \\sum_y p_{XY}(x,y),\\qquad f_X(x) = \\int_{-\\infty}^{\\infty} f_{XY}(x,y)\\,dy'],
          workedExample: {
            title: 'Bài mẫu (I do): Mật độ đồng thời trên miền tam giác 0 < y < x < 1',
            steps: [
              'Diện tích tam giác = 1/2 nên f(x,y) = 2 có tổng tích phân = 1.',
              'Với x ∈ (0,1) cố định, y chạy từ 0 đến x ⇒ f_X(x) = ∫₀ˣ 2 dy = 2x.',
              'Với y ∈ (0,1) cố định, x chạy từ y đến 1 ⇒ f_Y(y) = ∫_y¹ 2 dx = 2(1 − y).'
            ]
          },
          guidedCheck: {
            id: 'n24-guided',
            prompt: 'Bài cùng làm (We do): Với f(x,y) = 8xy trên 0 < y < x < 1, hàm mật độ biên f_X(x) trên (0,1) là:',
            neutralHints: ['Tích phân theo y từ 0 đến x.'],
            options: [
              { id: 'n24-1', label: 'f_X(x) = 4x³', isCorrect: true },
              { id: 'n24-2', label: 'f_X(x) = 8x', isCorrect: false, why: 'Biên lấy tích phân theo y trên 0 < y < x, không phải bỏ chữ y khỏi công thức.' },
              { id: 'n24-3', label: 'f_X(x) = 4x(1 − x²)', isCorrect: false, why: 'Bạn cho biến kia chạy từ x tới 1. Khi giữ x, y chỉ chạy từ 0 đến x.' }
            ],
            explanation: '∫₀ˣ 8xy dy = 8x·x²/2 = 4x³.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's24-case', variantId: 'v1',
            prompt: 'Với bảng server (p₀₀=0,4; p₀₁=0,1; p₁₀=0,2; p₁₁=0,3), nếu chỉ giữ 2 biên P(X=1)=0,5 và P(Y=1)=0,4 thì ta có suy ngược ra được p₁₁ = 0,3 không?',
            neutralHints: ['Thử kiểm tra xem bảng (0,3; 0,2; 0,3; 0,2) có cùng 2 biên không.'],
            options: [
              { id: 's24-1', label: 'Không, vì nhiều bảng đồng thời khác nhau có chung phân phối biên (trừ khi biết thêm tính độc lập)', isCorrect: true },
              { id: 's24-2', label: 'Có, luôn bằng 0,5 × 0,4 = 0,2', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
              { id: 's24-3', label: 'Có, luôn bằng min(0,5; 0,4) = 0,4', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
            ],
            explanation: 'Phân phối biên không đủ xác định phân phối đồng thời trừ khi có giả định độc lập.'
          },
          transferQuestion: {
            id: 's24-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Bảng đồng thời (X, Y) ∈ {0,1}² có p₀₀=0,25; p₀₁=0,15; p₁₀=0,35; p₁₁=k. Tìm k và P(Y = 1):',
            options: [
              { id: 's24t-1', label: 'k = 0,25 và P(Y = 1) = 0,40', isCorrect: true },
              { id: 's24t-2', label: 'k = 0,25 và P(Y = 1) = 0,60', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's24t-3', label: 'k = 0,35 và P(Y = 1) = 0,50', isCorrect: false, misconceptionId: 'conditional-denominator' }
            ],
            explanation: 'k = 1 − (0,25+0,15+0,35) = 0,25 ⇒ P(Y=1) = p₀₁ + p₁₁ = 0,15 + 0,25 = 0,40.'
          },
          freshVariant: {
            id: 's24-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Bảng (X,Y) có p₀₀=0,1; p₀₁=0,3; p₁₀=0,4; p₁₁=0,2. Tính P(X = 0) và P(X = Y):',
            options: [
              { id: 's24t2-1', label: '0,40 và 0,30', isCorrect: true },
              { id: 's24t2-2', label: '0,50 và 0,70', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's24t2-3', label: '0,40 và 0,20', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'P(X=0) = 0,1+0,3 = 0,40; P(X=Y) = p₀₀ + p₁₁ = 0,1+0,2 = 0,30.'
          }
        }
      },
      {
        id: 'ch02-conditional-rv', code: '2.5', chapterId: 2, durationMin: 10,
        title: 'Phân phối có điều kiện và tính độc lập của hai BNN',
        objectiveId: 'ch2.conditional-independence',
        objectiveText: 'Tính phân phối có điều kiện p_{X|Y} và kiểm tra tính độc lập của hai BNN bằng điều kiện p_{XY}(x,y) = p_X(x)·p_Y(y) trên mọi cặp.',
        prerequisiteIds: ['ch2.joint-marginal'], dataStatus: 'synthetic',
        dataNote: 'So sánh bảng phụ thuộc (p₁₁=0,3) với bảng độc lập cùng biên (p₁₁=0,2).',
        refPages: { start: 7, end: 8 },
        locate: {
          scenario: 'Ở bảng server 2.4 (p₀₀=0,4; p₀₁=0,1; p₁₀=0,2; p₁₁=0,3), biết P(X=1) = 0,5 và P(Y=1) = 0,4.',
          decisionQuestion: 'Hai biến nhiệt độ (X) và tải CPU (Y) có độc lập với nhau không?',
          predictionPrompt: 'Dự đoán: Tính P(X = 1 | Y = 1) và kết luận về tính độc lập:',
          predictionOptions: [
            { id: 'p25-a', label: 'P(X=1|Y=1) = 0,3/0,4 = 0,75 ≠ 0,5 ⇒ phụ thuộc', isCorrect: true },
            { id: 'p25-b', label: 'Độc lập vì cả hai biên đều nằm trong (0, 1)', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
            { id: 'p25-c', label: 'P(X=1|Y=1) = 0,3', isCorrect: false, misconceptionId: 'conditional-denominator' }
          ],
          predictionReveal: 'Khi tải cao (Y=1), xác suất nhiệt độ cao vọt từ 50% lên 75%, và p₁₁ = 0,3 ≠ 0,5×0,4 = 0,2 ⇒ X và Y phụ thuộc.'
        },
        explore: {
          widget: 'joint-table',
          preset: { p00: 0.4, p01: 0.1, p10: 0.2, p11: 0.3, showIndependence: true },
          intro: 'So sánh trực tiếp từng ô p_{XY} với tích p_X·p_Y trên bảng 2×2; chỉ cần 1 ô lệch nhau là hai BNN không độc lập.',
          check: {
            id: 'e25-check',
            prompt: 'X và Y là hai biến chỉ nhận 0 hoặc 1. Cho P(X=1) = 0,5 và P(Y=1) = 0,4; ô p₁₁ = P(X=1, Y=1) phải bằng bao nhiêu để X và Y độc lập?',
            options: [
              { id: 'e25-1', label: '0,5 × 0,4 = 0,20 (và mọi ô khác đều bằng tích biên)', isCorrect: true },
              { id: 'e25-2', label: '0,30', isCorrect: false, why: '0,30 là ô đang có trong bảng, lớn hơn tích hai biên 0,20, nên hai biến phụ thuộc.' },
              { id: 'e25-3', label: '0,00', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: 'Ô bằng 0 nghĩa là X = 1 và Y = 1 không cùng xảy ra: xung khắc, không phải độc lập.' }
            ],
            explanation: 'Độc lập đòi hỏi p_{XY}(x,y) = p_X(x)·p_Y(y) với MỌI cặp (x,y), tức bảng (0,3; 0,2; 0,3; 0,2).'
          }
        },
        navigate: {
          intuition: 'X và Y độc lập khi và chỉ khi biết giá trị của Y không làm thay đổi phân phối xác suất của X.',
          definition: 'p_{X|Y}(x|y) = p_{XY}(x,y)/p_Y(y) (với p_Y(y) > 0). X, Y độc lập ⇔ p_{XY}(x,y) = p_X(x)p_Y(y) với mọi (x,y).',
          symbols: ['p_{X|Y}(x|y): PMF có điều kiện', 'f_{XY}(x,y) = f_X(x)f_Y(y): độc lập liên tục'],
          assumptions: ['Hai BNN liên tục X, Y độc lập khi và chỉ khi f_{XY}(x,y) = f_X(x)·f_Y(y) hầu khắp nơi (và tập giá trị dương của mật độ tách được thành tích các tập biên theo x và y); miền tam giác 0 < y < x < 1 có cận y phụ thuộc vào x nên không bao giờ độc lập.'],
          derivationSteps: [
            'Kiểm tra độc lập rời rạc: tính p_X, p_Y rồi đối chiếu p_X(x)·p_Y(y) tại mọi ô.',
            'Nếu chỉ 1 ô sai khác ⇒ kết luận ngay không độc lập.'
          ],
          counterexample: 'Miền tam giác 0 < y < x < 1 có f(x,y) = 2 (hằng số!) nhưng X, Y KHÔNG độc lập vì f_X(x)·f_Y(y) = 4x(1−y) ≠ 2.',
          keyFormulas: ['p_{X\\mid Y}(x\\mid y) = \\frac{p_{XY}(x,y)}{p_Y(y)},\\quad X \\perp Y \\iff p_{XY}(x,y)=p_X(x)p_Y(y)'],
          workedExample: {
            title: 'Bài mẫu (I do): Kiểm tra bảng (0,3; 0,2; 0,3; 0,2)',
            steps: [
              'Biên X: p_X(0)=0,5; p_X(1)=0,5. Biên Y: p_Y(0)=0,6; p_Y(1)=0,4.',
              'Kiểm tra cả 4 ô: 0,5×0,6=0,3; 0,5×0,4=0,2; 0,5×0,6=0,3; 0,5×0,4=0,2.',
              'Mọi ô đều khớp ⇒ X và Y độc lập.'
            ]
          },
          guidedCheck: {
            id: 'n25-guided',
            prompt: 'Bài cùng làm (We do): Bảng 2×2 có p₀₀=0,2; p₀₁=0,3; p₁₀=0,3; p₁₁=0,2. Hai biến X, Y có độc lập không?',
            neutralHints: ['Tính biên p_X(0)=0,5; p_Y(0)=0,5 rồi so tích 0,25 với ô p₀₀=0,2.'],
            options: [
              { id: 'n25-1', label: 'Không độc lập vì p₀₀ = 0,2 ≠ 0,5 × 0,5 = 0,25', isCorrect: true },
              { id: 'n25-2', label: 'Độc lập vì bảng đối xứng', isCorrect: false, why: 'Bảng đối xứng chỉ cho biết hai biên giống nhau. Độc lập cần từng ô bằng tích hai biên: 0,5 × 0,5 = 0,25, khác 0,2.' },
              { id: 'n25-3', label: 'Độc lập vì tổng bảng bằng 1', isCorrect: false, why: 'Bảng xác suất nào cũng có tổng 1, kể cả khi hai biến phụ thuộc.' }
            ],
            explanation: 'p_X(0)·p_Y(0) = 0,25 ≠ 0,20 ⇒ không độc lập.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's25-case', variantId: 'v1',
            prompt: 'Trong bảng server (p₀₀=0,4; p₀₁=0,1; p₁₀=0,2; p₁₁=0,3), tính phân phối có điều kiện P(X=0 | Y=0) và P(X=1 | Y=0):',
            neutralHints: ['Cột Y = 0 có tổng p_Y(0) = 0,4 + 0,2 = 0,6.'],
            options: [
              { id: 's25-1', label: '2/3 (≈ 66,67%) và 1/3 (≈ 33,33%)', isCorrect: true },
              { id: 's25-2', label: '0,40 và 0,20', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's25-3', label: '0,50 và 0,50', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
            ],
            explanation: 'P(X=0|Y=0) = 0,4/0,6 = 2/3; P(X=1|Y=0) = 0,2/0,6 = 1/3 (tổng bằng 1).'
          },
          transferQuestion: {
            id: 's25-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Cho mật độ đồng thời f(x,y) = 2 trên miền tam giác 0 < y < x < 1. Hai biến X, Y có độc lập không?',
            options: [
              { id: 's25t-1', label: 'Không độc lập, vì miền support là tam giác (y bị chặn bởi x) và f_X(x)·f_Y(y) = 4x(1−y) ≠ 2', isCorrect: true },
              { id: 's25t-2', label: 'Độc lập vì f(x,y) = 2 là hằng số', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
              { id: 's25t-3', label: 'Độc lập khi x > 0,5', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
            ],
            explanation: 'Miền support không phân tách thành hình chữ nhật ⇒ X và Y phụ thuộc.'
          },
          freshVariant: {
            id: 's25-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Hai biến rời rạc X, Y độc lập với P(X=1) = 0,3 và P(Y=1) = 0,6. Tính P(X=1, Y=0):',
            options: [
              { id: 's25t2-1', label: '0,3 × 0,4 = 0,12', isCorrect: true },
              { id: 's25t2-2', label: '0,3 × 0,6 = 0,18', isCorrect: false, misconceptionId: 'conditional-denominator' },
              { id: 's25t2-3', label: '0,3 + 0,4 = 0,70', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: 'P(Y=0) = 1 − 0,6 = 0,4 ⇒ P(X=1, Y=0) = 0,3 × 0,4 = 0,12.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch02-checkpoint',
      title: 'Checkpoint tổng hợp Chương 2 (Bayes, PMF/PDF/CDF & BNN 2 chiều)',
      items: [
        {
          id: 'cp2-q1', variantId: 'v1', objectiveId: 'ch2.bayes', isTransfer: true,
          prompt: 'Mô hình AI phát hiện mã độc có TPR = 90%, FPR = 4%, tỷ lệ file độc thật π = 5%. Tính Precision P(độc | báo độc):',
          options: [
            { id: 'cp2-1a', label: '0,045 / (0,045 + 0,038) ≈ 54,22%', isCorrect: true },
            { id: 'cp2-1b', label: '90,00%', isCorrect: false, misconceptionId: 'bayes-inversion' },
            { id: 'cp2-1c', label: '5,00%', isCorrect: false, misconceptionId: 'bayes-inversion' }
          ],
          explanation: '0,9×0,05 / (0,9×0,05 + 0,04×0,95) = 0,045 / 0,083 ≈ 54,22%.'
        },
        {
          id: 'cp2-q2', variantId: 'v1', objectiveId: 'ch2.continuous-pdf', isTransfer: true,
          prompt: 'Biến ngẫu nhiên liên tục X có hàm mật độ f(x) = 2x trên [0, 1] (bằng 0 ngoài đoạn này). Khẳng định nào đúng?',
          options: [
            { id: 'cp2-2a', label: 'P(X = 0,5) = 0 và P(X ≤ 0,5) = 0,25', isCorrect: true },
            { id: 'cp2-2b', label: 'P(X = 0,5) = 1,0 vì f(0,5) = 1', isCorrect: false, misconceptionId: 'pmf-vs-pdf', why: 'f(0,5) = 1 là mật độ, không phải xác suất. Với biến liên tục, xác suất tại đúng một điểm bằng 0.' },
            { id: 'cp2-2c', label: 'f(x) không hợp lệ vì f(1) = 2 > 1', isCorrect: false, misconceptionId: 'pmf-vs-pdf', why: 'Mật độ được phép lớn hơn 1. Điều kiện cần là f(x) ≥ 0 và diện tích toàn phần bằng 1.' }
          ],
          explanation: 'BNN liên tục có P(X=0,5)=0 và F(0,5) = 0,5² = 0,25.'
        },
        {
          id: 'cp2-q3', variantId: 'v1', objectiveId: 'ch2.joint-marginal', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: X và Y nhận 0 hoặc 1, pᵢⱼ = P(X = i, Y = j). Bảng đồng thời có p₀₀=0,25; p₀₁=0,15; p₁₀=0,35; p₁₁=k. Tính P(Y = 1):',
          answer: 0.4, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %',
          explanation: 'k = 1 − (0,25+0,15+0,35) = 0,25 ⇒ P(Y=1) = p₀₁ + p₁₁ = 0,15 + 0,25 = 0,40.'
        },
        {
          id: 'cp2-q4', variantId: 'v1', objectiveId: 'ch2.conditional-independence', isTransfer: true,
          prompt: 'Cho mật độ đồng thời f(x,y) = 2 trên miền tam giác 0 < y < x < 1. Hai biến X và Y có độc lập không?',
          options: [
            { id: 'cp2-4a', label: 'Không độc lập vì f_X(x)·f_Y(y) = 4x(1−y) ≠ 2 và cận y phụ thuộc vào x', isCorrect: true },
            { id: 'cp2-4b', label: 'Độc lập vì f(x,y) = 2 là hằng số', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
            { id: 'cp2-4c', label: 'Độc lập vì tổng tích phân bằng 1', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
          ],
          explanation: 'Tiêu chuẩn độc lập liên tục đòi hỏi f_{XY}(x,y) = f_X(x)·f_Y(y) hầu khắp nơi; ở đây 4x(1−y) ≠ 2.'
        },
        {
          id: 'cp2-q5', variantId: 'v1', objectiveId: 'ch2.discrete-pmf', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Biến rời rạc X có PMF p(0)=0,2; p(1)=0,5; p(2)=0,3. Tính giá trị hàm phân phối tích lũy F(1) = P(X ≤ 1):',
          answer: 0.7, tolerance: 0.005, placeholder: 'Nhập số thập phân, phân số hoặc %',
          explanation: 'F(1) = P(X ≤ 1) = p(0) + p(1) = 0,2 + 0,5 = 0,7.'
        },
        {
          id: 'cp2-q6', variantId: 'v1', objectiveId: 'ch2.bayes', isTransfer: true,
          prompt: 'Kiểm tra đủ dữ kiện: Một bộ lọc có Recall = 90% và tỷ lệ nền spam π = 5%, nhưng CHƯA biết tỷ lệ báo nhầm FPR. Ta có tính được Precision P(spam | báo) không?',
          options: [
            { id: 'cp2-6a', label: 'Không đủ dữ kiện: thiếu FPR nên không tính được mẫu số tổng số cảnh báo P(báo)', isCorrect: true },
            { id: 'cp2-6b', label: 'Có, bằng 90% × 5% = 4,5%', isCorrect: false, misconceptionId: 'bayes-inversion', why: '90% × 5% = 4,5% chỉ là phần thư vừa là spam vừa bị báo. Muốn có Precision phải chia cho toàn bộ thư bị báo, gồm cả thư thường bị báo nhầm.' },
            { id: 'cp2-6c', label: 'Có, bằng đúng Recall 90%', isCorrect: false, misconceptionId: 'bayes-inversion', why: 'Recall là P(báo | spam), còn Precision là P(spam | báo). Hai xác suất này có mẫu số khác nhau.' }
          ],
          explanation: 'Mẫu số P(báo) = TPR·π + FPR·(1−π) bắt buộc cần biết FPR.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Biết P(kết quả | nguyên nhân), hỏi P(nguyên nhân | kết quả) → Định lý Bayes.',
        'BNN rời rạc → kiểm tra Σpᵢ = 1, tính tổng theo đúng dấu < hay ≤.',
        'BNN liên tục → tìm c bằng ∫f = 1, tính P(a≤X≤b) = ∫ₐᵇf = F(b)−F(a).',
        'BNN 2 chiều → biên = tổng hàng/cột (hoặc tích phân); độc lập ⇔ mọi ô p_{XY} = p_X·p_Y.'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH02: Mật độ liên tục và hàm CDF',
        prompt: 'Cho BNN liên tục X có hàm mật độ f(x) = c·x trên [0, 2] và bằng 0 ở ngoài. (a) Tìm c. (b) Tìm CDF F(x). (c) Tính P(1 ≤ X ≤ 2).',
        solutionSteps: [
          '(a) Điều kiện ∫₀² c·x dx = c·[x²/2]₀² = 2c = 1 ⇒ c = 0,5.',
          '(b) F(x) = 0 khi x < 0; F(x) = ∫₀ˣ 0,5t dt = x²/4 khi 0 ≤ x ≤ 2; F(x) = 1 khi x > 2.',
          '(c) P(1 ≤ X ≤ 2) = F(2) − F(1) = 1 − 1/4 = 0,75.'
        ]
      }
    }
  },

  3: {
    chapterId: 3,
    code: 'CH03',
    title: 'Các số đặc trưng của biến ngẫu nhiên',
    coreQuestion: 'Cùng một mức trung bình, làm sao đo lường rủi ro biến động và mức độ liên hệ tuyến tính giữa hai biến?',
    legacyLessonId: 'ch03-risk-variance',
    aiConnection: {
      problem: 'Đánh giá kỳ vọng mất mát (Expected Loss), phương sai độ trễ (Latency Variance) và tương quan giữa các đặc trưng đầu vào.',
      mathObject: 'Kỳ vọng E(X), phương sai Var(X), biến đổi tuyến tính và hệ số tương quan ρ.',
      limit: 'Cov(X,Y) = 0 không chứng minh X, Y độc lập; hệ số tương quan cao không suy ra nhân quả.'
    },
    reference: { materialId: 'mat-3-1', file: 'assets/materials/chuong-3.pdf', physicalPages: 6, printedRange: '15–20' },
    lessons: [
      {
        id: 'ch03-expectation', code: '3.1', chapterId: 3, durationMin: 9,
        title: 'Kỳ vọng E(X) — trung bình có trọng số và quyết định chi phí',
        objectiveId: 'ch3.expectation',
        objectiveText: 'Tính E(X) cho BNN rời rạc/liên tục và hiểu kỳ vọng là điểm cân bằng dài hạn, không nhất thiết là giá trị quan sát được.',
        prerequisiteIds: ['ch2.discrete-pmf'], dataStatus: 'synthetic',
        dataNote: 'So sánh thời gian chạy hai thuật toán: X ∈ {2, 8}s (p=0,5) và Y ∈ {4, 6}s (p=0,5).',
        refPages: { start: 1, end: 2 },
        locate: {
          scenario: 'Thuật toán X chạy mất 2 giây (50%) hoặc 8 giây (50%); thuật toán Y mất 4 giây (50%) hoặc 6 giây (50%).',
          decisionQuestion: 'Kỳ vọng E(X) = 5 giây có nghĩa là chạy X sẽ ra đúng 5 giây không?',
          predictionPrompt: 'Dự đoán: E(X) và E(Y) bằng bao nhiêu?',
          predictionOptions: [
            { id: 'p31-a', label: 'Đều bằng 5 giây, dù X không bao giờ nhận đúng giá trị 5', isCorrect: true },
            { id: 'p31-b', label: 'X có kỳ vọng lớn hơn vì có giá trị 8 giây', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
            { id: 'p31-c', label: 'Không tính được vì chỉ có 2 giá trị', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'E(X) = 2×0,5 + 8×0,5 = 5; E(Y) = 4×0,5 + 6×0,5 = 5. Kỳ vọng là tâm khối lượng dài hạn, không phải kết quả chắc chắn của một lần chạy.'
        },
        explore: {
          widget: 'expectation-balance',
          preset: { x: [{ x: 2, p: 0.5 }, { x: 8, p: 0.5 }], y: [{ x: 4, p: 0.5 }, { x: 6, p: 0.5 }] },
          intro: 'Quan sát hai phân bố có cùng điểm cân bằng E = 5 nhưng khoảng dao động rất khác nhau.',
          check: {
            id: 'e31-check',
            prompt: 'Thời gian xử lý X chỉ nhận 2 giây hoặc 8 giây. Nếu P(X=2) = 0,8 và P(X=8) = 0,2 thì E(X) bằng:',
            options: [
              { id: 'e31-1', label: '2×0,8 + 8×0,2 = 3,2 giây', isCorrect: true },
              { id: 'e31-2', label: '(2 + 8)/2 = 5,0 giây', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'Trung bình cộng (2 + 8)/2 chỉ đúng khi hai giá trị cùng xác suất 0,5; ở đây 2 giây chiếm tới 80%.' },
              { id: 'e31-3', label: '6,8 giây', isCorrect: false, misconceptionId: 'equiprobability-bias', why: '6,8 = 2×0,2 + 8×0,8 là kết quả khi đổi ngược hai trọng số 0,8 và 0,2 cho nhau.' }
            ],
            explanation: 'Kỳ vọng là trung bình CÓ TRỌNG SỐ theo xác suất, không phải trung bình cộng giản đơn.'
          }
        },
        navigate: {
          intuition: 'Đặt các quả cân nặng p(xᵢ) tại vị trí xᵢ trên thanh ngang — vị trí đặt điểm tựa để thanh cân bằng chính là E(X).',
          definition: 'E(X) = Σ xᵢ·p(xᵢ) (rời rạc) hoặc ∫ x·f(x)dx (liên tục), khi tổng/tích phân hội tụ tuyệt đối.',
          symbols: ['E(X) hay μ: kỳ vọng (cùng đơn vị với X)', 'E[g(X)] = Σ g(xᵢ)p(xᵢ)'],
          assumptions: ['Không nhầm kỳ vọng tổng thể μ với trung bình mẫu x̄.'],
          derivationSteps: [
            'Nhân mỗi giá trị xᵢ với xác suất tương ứng pᵢ rồi cộng toàn bộ.',
            'Với Uniform(0, 2): E(X) = ∫₀² x·(0,5)dx = [x²/4]₀² = 1.'
          ],
          counterexample: 'Tung xúc xắc công bằng có E(X) = 3,5 — không mặt nào ghi số 3,5!',
          keyFormulas: ['E(X) = \\sum_i x_i p_i,\\qquad E(X) = \\int_{-\\infty}^{\\infty} x f(x)\\,dx'],
          workedExample: {
            title: 'Bài mẫu (I do): Chi phí kỳ vọng của gói cước cloud',
            steps: [
              'Tải thấp (70%): 100k; Tải cao (30%): 400k.',
              'E(Chi phí) = 100×0,7 + 400×0,3 = 70 + 120 = 190 nghìn đồng.'
            ]
          },
          guidedCheck: {
            id: 'n31-guided',
            prompt: 'Bài cùng làm (We do): BNN X nhận {0, 1, 4} với xác suất (0,5; 0,25; 0,25). Tính E(X):',
            neutralHints: ['Tính 0×0,5 + 1×0,25 + 4×0,25.'],
            options: [
              { id: 'n31-1', label: '1,25', isCorrect: true },
              { id: 'n31-2', label: '5/3 ≈ 1,67', isCorrect: false, misconceptionId: 'equiprobability-bias', why: '5/3 = (0 + 1 + 4)/3 là trung bình cộng không nhân xác suất tương ứng của từng giá trị.' },
              { id: 'n31-3', label: '1,00', isCorrect: false, misconceptionId: 'equiprobability-bias', why: '1,00 mới tính riêng phần đóng góp của giá trị 4 (4×0,25 = 1), bỏ sót đóng góp 1×0,25 = 0,25.' }
            ],
            explanation: '0 + 0,25 + 1,00 = 1,25.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's31-case', variantId: 'v1',
            prompt: 'Nếu dịch vụ yêu cầu độ trễ tối đa < 7 giây, có nên chỉ nhìn E(X) = E(Y) = 5 giây để chọn thuật toán X không?',
            neutralHints: ['Xem xác suất X vượt 7 giây so với Y.'],
            options: [
              { id: 's31-1', label: 'Không: X có 50% khả năng chạm 8 giây (vi phạm SLA), trong khi Y tối đa 6 giây', isCorrect: true },
              { id: 's31-2', label: 'Có: vì cùng kỳ vọng 5 giây nên như nhau', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's31-3', label: 'Nên chọn X vì có giá trị nhỏ nhất 2 giây', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Kỳ vọng không phản ánh rủi ro đuôi — cần thêm phương sai/độ lệch chuẩn ở bài 3.2.'
          },
          transferQuestion: {
            id: 's31-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: BNN liên tục X có mật độ f(x) = 2x trên [0, 1]. Tính E(X):',
            options: [
              { id: 's31t-1', label: '∫₀¹ x·(2x)dx = 2/3 (≈ 0,6667)', isCorrect: true },
              { id: 's31t-2', label: '0,50', isCorrect: false, misconceptionId: 'equiprobability-bias' },
              { id: 's31t-3', label: '1,00', isCorrect: false, misconceptionId: 'pmf-vs-pdf' }
            ],
            explanation: 'E(X) = ∫₀¹ 2x² dx = [2x³/3]₀¹ = 2/3.'
          },
          freshVariant: {
            id: 's31-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một trò chơi tốn 10k mỗi lượt; xác suất thắng 50k là 0,15 và thắng 0k là 0,85. Lợi nhuận kỳ vọng mỗi lượt là:',
            options: [
              { id: 's31t2-1', label: '−2,5k (lỗ trung bình 2,5k/lượt)', isCorrect: true },
              { id: 's31t2-2', label: '+7,5k', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's31t2-3', label: '+15k', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: 'Tiền thưởng kỳ vọng = 50×0,15 = 7,5k; trừ vé 10k ⇒ −2,5k.'
          }
        }
      },
      {
        id: 'ch03-variance', code: '3.2', chapterId: 3, durationMin: 10,
        title: 'Phương sai Var(X) và độ lệch chuẩn σ',
        objectiveId: 'ch3.variance',
        objectiveText: 'Tính Var(X) = E(X²) − [E(X)]², phân biệt đơn vị của phương sai với độ lệch chuẩn và phân biệt σ² tổng thể với s² mẫu.',
        prerequisiteIds: ['ch3.expectation'], dataStatus: 'synthetic',
        dataNote: 'So sánh X ∈ {2,8} (Var=9, SD=3) và Y ∈ {4,6} (Var=1, SD=1) cùng E = 5.',
        refPages: { start: 2, end: 3 },
        locate: {
          scenario: 'Tiếp tục hai thuật toán X ∈ {2, 8}s và Y ∈ {4, 6}s (cùng p = 0,5 và cùng E = 5s).',
          decisionQuestion: 'Độ biến động của X gấp mấy lần Y theo phương sai và theo độ lệch chuẩn?',
          predictionPrompt: 'Dự đoán: Var(X), SD(X) và Var(Y), SD(Y) lần lượt bằng:',
          predictionOptions: [
            { id: 'p32-a', label: 'X: Var = 9 s², SD = 3 s; Y: Var = 1 s², SD = 1 s', isCorrect: true },
            { id: 'p32-b', label: 'X: Var = 3 s², SD = 9 s; Y: Var = 1 s², SD = 1 s', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
            { id: 'p32-c', label: 'Cả hai đều có Var = 0 vì đối xứng quanh 5', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
          ],
          predictionReveal: 'Độ lệch của X là ±3 ⇒ bình phương là 9 ⇒ Var(X) = 9 s², σ_X = 3 s (gấp 3 lần σ_Y = 1 s).'
        },
        explore: {
          widget: 'expectation-balance',
          preset: { x: [{ x: 2, p: 0.5 }, { x: 8, p: 0.5 }], y: [{ x: 4, p: 0.5 }, { x: 6, p: 0.5 }], showVariance: true },
          intro: 'So sánh E(X²) − [E(X)]² giữa X và Y; chú ý đơn vị bình phương (s²) của Var và đơn vị gốc (s) của σ.',
          check: {
            id: 'e32-check',
            prompt: 'Với X ~ Uniform(0, 2) có E(X) = 1 và E(X²) = ∫₀² x²·(0,5)dx = 4/3, giá trị Var(X) bằng:',
            options: [
              { id: 'e32-1', label: '4/3 − 1² = 1/3 (≈ 0,3333)', isCorrect: true },
              { id: 'e32-2', label: '4/3 (≈ 1,3333)', isCorrect: false, misconceptionId: 'wrong-df-n', why: '4/3 là E(X²) của Uniform(0,2); muốn ra Var(X) phải trừ thêm [E(X)]² = 1².' },
              { id: 'e32-3', label: '1/12', isCorrect: false, misconceptionId: 'wrong-df-n', why: '1/12 là phương sai của Uniform(0,1) có độ rộng 1; trên [0,2] độ rộng là 2 nên Var = 2²/12 = 1/3.' }
            ],
            explanation: 'Var(X) = E(X²) − [E(X)]² = 4/3 − 1 = 1/3 (khớp công thức (b−a)²/12 = 4/12 = 1/3).'
          }
        },
        navigate: {
          intuition: 'Bình phương độ lệch (X − μ)² giúp các sai lệch âm/dương không triệt tiêu nhau và phạt nặng các biến động lớn.',
          definition: 'Var(X) = E[(X − μ)²] = E(X²) − [E(X)]² ≥ 0. Độ lệch chuẩn σ = √Var(X) có cùng đơn vị với X.',
          symbols: ['Var(X) hay σ²: phương sai tổng thể', 'σ = √Var(X): độ lệch chuẩn tổng thể'],
          assumptions: ['Var(X) = 0 ⇔ X là hằng số với xác suất 1.', 'Không nhầm σ² của phân bố lý thuyết với s² = Σ(xᵢ−x̄)²/(n−1) của mẫu quan sát.'],
          derivationSteps: [
            'E[(X − μ)²] = E[X² − 2μX + μ²] = E(X²) − 2μE(X) + μ² = E(X²) − μ².'
          ],
          counterexample: 'Lỗi kinh điển: viết E(X²) = [E(X)]² ⇒ luôn ra Var(X) = 0 (sai trừ khi X là hằng số).',
          keyFormulas: ['\\text{Var}(X) = E(X^2) - [E(X)]^2,\\qquad \\sigma = \\sqrt{\\text{Var}(X)}'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính Var(X) cho X ∈ {2, 8} (p = 0,5)',
            steps: [
              'E(X) = 5; E(X²) = 2²×0,5 + 8²×0,5 = 2 + 32 = 34.',
              'Var(X) = 34 − 5² = 34 − 25 = 9 (giây²).',
              'Độ lệch chuẩn σ = √9 = 3 (giây).'
            ]
          },
          guidedCheck: {
            id: 'n32-guided',
            prompt: 'Bài cùng làm (We do): Cho X ∈ {0, 1, 2} với PMF (0,25; 0,50; 0,25) có E(X) = 1. Tính Var(X):',
            neutralHints: ['Tính E(X²) = 0×0,25 + 1×0,50 + 4×0,25 = 1,5 rồi trừ 1².'],
            options: [
              { id: 'n32-1', label: '0,50', isCorrect: true },
              { id: 'n32-2', label: '1,50', isCorrect: false, misconceptionId: 'wrong-df-n', why: '1,50 = E(X²) chưa trừ [E(X)]² = 1²; quên trừ bình phương kỳ vọng làm phương sai bị thổi phồng.' },
              { id: 'n32-3', label: '1,00', isCorrect: false, misconceptionId: 'wrong-df-n', why: '1,00 là E(X), chưa phải phương sai; hai giá trị 0 và 2 mỗi cái cách tâm 1 đơn vị với xác suất 0,25 nên Var = 0,50.' }
            ],
            explanation: 'E(X²) = 1,5 ⇒ Var(X) = 1,5 − 1² = 0,50.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's32-case', variantId: 'v1',
            prompt: 'Tại sao khi báo cáo độ biến động thời gian phản hồi cho kỹ sư hệ thống, người ta thường báo σ = 3 giây thay vì chỉ ghi Var = 9 giây²?',
            neutralHints: ['So sánh đơn vị của σ với đơn vị đo của X.'],
            options: [
              { id: 's32-1', label: 'Vì σ có cùng đơn vị (giây) với trung bình 5 giây nên dễ diễn giải trực tiếp', isCorrect: true },
              { id: 's32-2', label: 'Vì σ luôn nhỏ hơn Var với mọi đại lượng', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
              { id: 's32-3', label: 'Vì phương sai có thể nhận giá trị âm', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
            ],
            explanation: 'Độ lệch chuẩn σ khôi phục đơn vị gốc (giây), còn chú ý nếu Var < 1 (vd 0,25) thì σ = 0,5 > Var!'
          },
          transferQuestion: {
            id: 's32-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: BNN X nhận {1, 3} với xác suất (0,6; 0,4). Tính Var(X):',
            options: [
              { id: 's32t-1', label: '0,96', isCorrect: true },
              { id: 's32t-2', label: '1,80', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's32t-3', label: '4,20', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'E(X) = 0,6 + 1,2 = 1,8; E(X²) = 0,6 + 3,6 = 4,2 ⇒ Var(X) = 4,2 − 1,8² = 4,2 − 3,24 = 0,96.'
          },
          freshVariant: {
            id: 's32-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Biết E(X) = 4 và Var(X) = 9. Giá trị E(X²) bằng:',
            options: [
              { id: 's32t2-1', label: '25 (= 9 + 4²)', isCorrect: true },
              { id: 's32t2-2', label: '13 (= 9 + 4)', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's32t2-3', label: '16 (= 4²)', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'E(X²) = Var(X) + [E(X)]² = 9 + 16 = 25.'
          }
        }
      },
      {
        id: 'ch03-linear-transform', code: '3.3', chapterId: 3, durationMin: 9,
        title: 'Biến đổi tuyến tính Y = aX + b và phương sai tổng hai BNN',
        objectiveId: 'ch3.linear-transform',
        objectiveText: 'Áp dụng E(aX+b) = aE(X)+b, Var(aX+b) = a²Var(X) và Var(X±Y) = Var(X)+Var(Y)±2Cov(X,Y).',
        prerequisiteIds: ['ch3.variance'], dataStatus: 'synthetic',
        dataNote: 'Đổi đơn vị độ trễ từ giây sang mili-giây cộng overhead mạng: Y = 1000X + 30.',
        refPages: { start: 3, end: 4 },
        locate: {
          scenario: 'Thời gian chạy X (giây) có E(X) = 5 s, Var(X) = 9 s². Đổi sang mili-giây và cộng cố định 30 ms độ trễ mạng: Y = 1000X + 30.',
          decisionQuestion: 'Cộng thêm 30 ms cố định có làm phương sai tăng thêm 30 không? Và nhân 1.000 làm Var(Y) tăng bao nhiêu lần?',
          predictionPrompt: 'Dự đoán: E(Y) và Var(Y) bằng:',
          predictionOptions: [
            { id: 'p33-a', label: 'E(Y) = 5.030 ms và Var(Y) = 9.000.000 ms² (SD = 3.000 ms)', isCorrect: true },
            { id: 'p33-b', label: 'E(Y) = 5.030 ms và Var(Y) = 9.030 ms²', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'p33-c', label: 'E(Y) = 5.000 ms và Var(Y) = 9.000 ms²', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          predictionReveal: 'Cộng hằng số 30 chỉ dịch tâm, không đổi độ rộng; nhân 1.000 làm độ lệch chuẩn nhân 1.000 và phương sai nhân 1.000² = 1.000.000!'
        },
        explore: {
          widget: 'expectation-balance',
          preset: { x: [{ x: 2030, p: 0.5 }, { x: 8030, p: 0.5 }], y: [{ x: 4030, p: 0.5 }, { x: 6030, p: 0.5 }], showVariance: true },
          intro: 'So sánh sau phép biến đổi Y = 1000X + 30: tâm dịch sang 5.030 ms, độ lệch chuẩn nhân 1.000 còn phương sai nhân 1.000².',
          check: {
            id: 'e33-check',
            prompt: 'Nếu X và Y là hai BNN ĐỘC LẬP với σ_X = 3 và σ_Y = 4, độ lệch chuẩn của hiệu (X − Y) bằng:',
            options: [
              { id: 'e33-1', label: '√(3² + 4²) = 5 (phương sai của hiệu VẪN cộng lại!)', isCorrect: true },
              { id: 'e33-2', label: '|3 − 4| = 1', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hiệu hai biến độc lập không làm triệt tiêu bất định: Var(X − Y) = Var(X) + Var(Y), không trừ phương sai.' },
              { id: 'e33-3', label: '3 + 4 = 7', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Không cộng thẳng độ lệch chuẩn; phải cộng phương sai 3² + 4² = 25 rồi mới lấy căn ra 5.' }
            ],
            explanation: 'Var(X − Y) = Var(X) + (−1)²Var(Y) = 9 + 16 = 25 ⇒ SD = 5 (không bao giờ trừ phương sai hay cộng thẳng SD!).'
          }
        },
        navigate: {
          intuition: 'Dịch cả đám điểm sang phải +b không làm chúng tản ra; phóng đại thang đo lên a lần làm khoảng cách nhân |a| nên diện tích bình phương nhân a².',
          definition: 'E(aX+b) = aE(X)+b; Var(aX+b) = a²Var(X); E(X+Y) = E(X)+E(Y) (luôn đúng); Var(X±Y) = Var(X)+Var(Y)±2Cov(X,Y).',
          symbols: ['a, b: hằng số', 'Cov(X,Y): hiệp phương sai'],
          assumptions: ['Var(X+Y) = Var(X)+Var(Y) chỉ áp dụng khi Cov(X,Y) = 0 (ví dụ khi X, Y độc lập).'],
          derivationSteps: [
            'Var(aX+b) = E[(aX+b − (aμ+b))²] = E[a²(X−μ)²] = a²Var(X).',
            'Var(X−Y) = Var(X) + Var(−Y) − 2Cov(X,Y) = Var(X) + Var(Y) − 2Cov(X,Y).'
          ],
          counterexample: 'Cộng trực tiếp SD(X+Y) = SD(X)+SD(Y) là sai khi X, Y độc lập (phải cộng phương sai rồi mới lấy căn).',
          keyFormulas: ['\\text{Var}(aX+b)=a^2\\text{Var}(X),\\quad \\text{Var}(X\\pm Y)=\\text{Var}(X)+\\text{Var}(Y)\\pm 2\\text{Cov}(X,Y)'],
          workedExample: {
            title: 'Bài mẫu (I do): Hai khâu xử lý nối tiếp độc lập',
            steps: [
              'Khâu 1: μ₁ = 20 ms, σ₁ = 3 ms; Khâu 2: μ₂ = 35 ms, σ₂ = 4 ms (độc lập).',
              'Tổng thời gian T = X₁ + X₂ có E(T) = 55 ms.',
              'Var(T) = 3² + 4² = 25 ms² ⇒ σ_T = 5 ms (nhỏ hơn 3 + 4 = 7 ms).'
            ]
          },
          guidedCheck: {
            id: 'n33-guided',
            prompt: 'Bài cùng làm (We do): Cho Var(X) = 4. Tính Var(−3X + 10):',
            neutralHints: ['(−3)² bằng bao nhiêu? Hằng số +10 có ảnh hưởng không?'],
            options: [
              { id: 'n33-1', label: '36 (= (−3)² × 4)', isCorrect: true },
              { id: 'n33-2', label: '−12', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Phương sai không bao giờ âm: hệ số −3 phải bình phương thành (−3)² = 9 rồi nhân với 4.' },
              { id: 'n33-3', label: '46', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hằng số +10 chỉ dịch tâm chứ không làm thay đổi độ phân tán, nên không cộng thêm 10 vào phương sai.' }
            ],
            explanation: 'Var(−3X + 10) = 9 × 4 = 36.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's33-case', variantId: 'v1',
            prompt: 'Nếu hai tiến trình A và B dùng chung một CPU (tải tăng cùng nhau, Cov(A,B) > 0), phương sai tổng thời gian Var(A + B) sẽ thế nào so với Var(A) + Var(B)?',
            neutralHints: ['Nhìn dấu của +2Cov(A,B).'],
            options: [
              { id: 's33-1', label: 'Lớn hơn Var(A) + Var(B) vì +2Cov(A,B) > 0', isCorrect: true },
              { id: 's33-2', label: 'Bằng đúng Var(A) + Var(B)', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
              { id: 's33-3', label: 'Nhỏ hơn Var(A) + Var(B)', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Tương quan dương làm rủi ro cộng hưởng tăng cao hơn trường hợp độc lập.'
          },
          transferQuestion: {
            id: 's33-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: X và Y độc lập có Var(X) = 5, Var(Y) = 2. Tính Var(2X − 3Y + 7):',
            options: [
              { id: 's33t-1', label: '4×5 + 9×2 = 38', isCorrect: true },
              { id: 's33t-2', label: '4×5 − 9×2 = 2', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's33t-3', label: '2×5 + 3×2 + 7 = 23', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Var(2X − 3Y + 7) = 2²Var(X) + (−3)²Var(Y) = 20 + 18 = 38.'
          },
          freshVariant: {
            id: 's33-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Chi phí C (USD) có E(C) = 20, SD(C) = 5. Quy sang nghìn VND theo công thức V = 25C + 10. Tính E(V) và SD(V):',
            options: [
              { id: 's33t2-1', label: 'E(V) = 510 và SD(V) = 125', isCorrect: true },
              { id: 's33t2-2', label: 'E(V) = 510 và SD(V) = 135', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's33t2-3', label: 'E(V) = 500 và SD(V) = 25', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'E(V) = 25×20 + 10 = 510; SD(V) = 25 × 5 = 125.'
          }
        }
      },
      {
        id: 'ch03-correlation', code: '3.4', chapterId: 3, durationMin: 10,
        title: 'Hiệp phương sai Cov(X,Y) và hệ số tương quan ρ',
        objectiveId: 'ch3.correlation',
        objectiveText: 'Tính Cov(X,Y) và ρ, diễn giải dấu/độ lớn trong [−1, 1] và nêu phản ví dụ Cov = 0 nhưng vẫn phụ thuộc.',
        prerequisiteIds: ['ch2.joint-marginal', 'ch3.variance'], dataStatus: 'synthetic',
        dataNote: 'Phản ví dụ kinh điển X ∈ {−1, 0, 1} đều, Y = X² có Cov(X,Y) = 0 nhưng phụ thuộc hoàn toàn.',
        refPages: { start: 4, end: 6 },
        locate: {
          scenario: 'Xét X ∈ {−1, 0, 1} đồng khả năng (p = 1/3 mỗi giá trị) và đặt Y = X² (biết X là biết chính xác Y!).',
          decisionQuestion: 'Vì Y phụ thuộc tuyệt đối vào X, liệu hệ số tương quan ρ(X, Y) có bằng 1 không?',
          predictionPrompt: 'Dự đoán: Hiệp phương sai Cov(X, X²) với X ∈ {−1, 0, 1} đều bằng:',
          predictionOptions: [
            { id: 'p34-a', label: 'Bằng 0 (vì chỉ đo liên hệ TUYẾN TÍNH, trong khi Y = X² là parabol đối xứng)', isCorrect: true },
            { id: 'p34-b', label: 'Bằng 1 vì biết X suy ra ngay Y', isCorrect: false, misconceptionId: 'extrapolation-causation' },
            { id: 'p34-c', label: 'Bằng −1', isCorrect: false, misconceptionId: 'extrapolation-causation' }
          ],
          predictionReveal: 'E(X) = 0 và E(XY) = E(X³) = (−1+0+1)/3 = 0 ⇒ Cov(X,Y) = 0 − 0 = 0! Vậy ρ = 0 KHÔNG chứng minh độc lập.'
        },
        explore: {
          widget: 'ols-lab',
          preset: { points: [{ x: -1, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 1 }], mode: 'correlation' },
          intro: 'Quan sát 3 điểm (−1,1), (0,0), (1,1): chúng nằm gọn trên parabol Y = X² nhưng đường thẳng hồi quy nằm ngang với r = 0.',
          check: {
            id: 'e34-check',
            prompt: 'Nếu đổi đơn vị X từ mét sang centimet (nhân 100), hệ số tương quan ρ(X,Y) thay đổi thế nào?',
            options: [
              { id: 'e34-1', label: 'Giữ nguyên không đổi vì ρ đã chuẩn hóa theo σ_X·σ_Y', isCorrect: true },
              { id: 'e34-2', label: 'Tăng gấp 100 lần', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Hiệp phương sai tăng gấp 100×100 = 10.000 lần, còn hệ số tương quan r đã chia cho tích hai độ lệch chuẩn nên không đổi.' },
              { id: 'e34-3', label: 'Tăng gấp 10.000 lần', isCorrect: false, misconceptionId: 'wrong-df-n', why: '10.000 là hệ số nhân của Cov(100X, 100Y), nhưng ở mẫu số của r thì σ_X·σ_Y cũng nhân 10.000 nên triệt tiêu hoàn toàn.' }
            ],
            explanation: 'Cov(100X, Y) = 100·Cov(X,Y) và σ_{100X} = 100·σ_X ⇒ tỷ số ρ triệt tiêu hệ số 100.'
          }
        },
        navigate: {
          intuition: 'Covariance cho biết hai biến thường đi cùng chiều (+) hay ngược chiều (−), nhưng bị phụ thuộc đơn vị; chia cho σ_X·σ_Y ra hệ số tương quan ρ không đơn vị nằm trong [−1, 1].',
          definition: 'Cov(X,Y) = E[(X−μ_X)(Y−μ_Y)] = E(XY) − E(X)E(Y). Hệ số tương quan ρ = Cov(X,Y)/(σ_X·σ_Y) (khi σ_X, σ_Y > 0).',
          symbols: ['Cov(X,Y) hay σ_{XY}', 'ρ ∈ [−1, 1]: hệ số tương quan tuyến tính'],
          assumptions: ['Độc lập ⇒ Cov = 0 (khi có moment hữu hạn), nhưng chiều ngược lại KHÔNG đúng.', 'ρ cao không chứng minh quan hệ nhân quả.'],
          derivationSteps: [
            'Khai triển E[(X−μ_X)(Y−μ_Y)] = E(XY) − μ_X E(Y) − μ_Y E(X) + μ_X μ_Y = E(XY) − μ_X μ_Y.',
            'Theo bất đẳng thức Cauchy–Schwarz: |Cov(X,Y)| ≤ σ_X σ_Y ⇒ |ρ| ≤ 1.'
          ],
          counterexample: 'Số lượt bật điều hòa và lượng kem bán ra có r = +0,86 do biến nhiễu nhiệt độ mùa hè, không phải bật điều hòa gây mua kem. Cov = 0 vẫn có thể phụ thuộc: X đều trên {−1, 0, 1}, Y = X². Ta có E(X) = 0 và E(XY) = E(X³) = 0 nên Cov = 0, dù Y được xác định hoàn toàn bởi X.',
          keyFormulas: ['\\text{Cov}(X,Y) = E(XY) - E(X)E(Y),\\qquad \\rho_{XY} = \\frac{\\text{Cov}(X,Y)}{\\sigma_X \\sigma_Y} \\in [-1, 1]'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính Cov cho bảng server 2.4',
            steps: [
              'Từ bảng 2.4: E(X) = 0,5; E(Y) = 0,4; E(XY) = 1×1×p₁₁ = 0,3.',
              'Cov(X,Y) = 0,3 − 0,5×0,4 = +0,10 > 0 (nhiệt độ và tải biến thiên cùng chiều).'
            ]
          },
          guidedCheck: {
            id: 'n34-guided',
            prompt: 'Bài cùng làm (We do): Biết Cov(X,Y) = −6, Var(X) = 9, Var(Y) = 16. Tính hệ số tương quan ρ:',
            neutralHints: ['Lấy căn bậc hai của 9 và 16 trước khi chia!'],
            options: [
              { id: 'n34-1', label: '−6 / (3 × 4) = −0,50', isCorrect: true },
              { id: 'n34-2', label: '−6 / (9 × 16) = −0,0417', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Mẫu số của ρ là tích hai độ lệch chuẩn σ_X·σ_Y = √9 × √16 = 3 × 4 = 12, không phải tích hai phương sai.' },
              { id: 'n34-3', label: '+0,50', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Vì Cov(X,Y) = −6 âm nên hệ số tương quan ρ phải mang dấu âm (−0,50), không đổi sang dấu dương.' }
            ],
            explanation: 'σ_X = 3, σ_Y = 4 ⇒ ρ = −6 / 12 = −0,50.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's34-case', variantId: 'v1',
            prompt: 'Khi trích chọn đặc trưng cho mô hình AI, thấy đặc trưng X và nhãn Y có r = 0,02. Có nên lập tức kết luận X hoàn toàn vô ích (độc lập với Y) và xóa ngay không?',
            neutralHints: ['Nhớ lại phản ví dụ Y = X².'],
            options: [
              { id: 's34-1', label: 'Không: r chỉ đo tương quan TUYẾN TÍNH; cần vẽ biểu đồ phân tán kiểm tra quan hệ phi tuyến trước khi loại bỏ', isCorrect: true },
              { id: 's34-2', label: 'Có: r ≈ 0 chứng minh X và Y độc lập', isCorrect: false, misconceptionId: 'extrapolation-causation' },
              { id: 's34-3', label: 'Không: vì r = 0,02 nghĩa là X gây ra 2% sự biến thiên của Y', isCorrect: false, misconceptionId: 'extrapolation-causation' }
            ],
            explanation: 'Quan hệ phi tuyến mạnh vẫn có thể cho r ≈ 0.'
          },
          transferQuestion: {
            id: 's34-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Hai biến X, Y có E(X) = 2, E(Y) = 5, E(XY) = 13, σ_X = 2, σ_Y = 3. Tính ρ(X, Y):',
            options: [
              { id: 's34t-1', label: '(13 − 10)/(2×3) = +0,50', isCorrect: true },
              { id: 's34t-2', label: '13 / 6 ≈ 2,17', isCorrect: false, misconceptionId: 'wrong-df-n' },
              { id: 's34t-3', label: '3 / 36 ≈ 0,083', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Cov = 13 − 2×5 = 3 ⇒ ρ = 3 / (2×3) = 0,50.'
          },
          freshVariant: {
            id: 's34-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Hai biến X, Y có Var(X) = 4, Var(Y) = 9 và ρ = −0,5. Tính Var(X + Y):',
            options: [
              { id: 's34t2-1', label: '4 + 9 + 2×(−3) = 7', isCorrect: true },
              { id: 's34t2-2', label: '4 + 9 = 13', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
              { id: 's34t2-3', label: '4 + 9 + 2×(−0,5) = 12', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Cov = ρ·σ_X·σ_Y = −0,5×2×3 = −3 ⇒ Var(X+Y) = 4 + 9 − 6 = 7.'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch03-checkpoint',
      title: 'Checkpoint tổng hợp Chương 3 (Kỳ vọng, Phương sai & Tương quan)',
      items: [
        {
          id: 'cp3-q1', variantId: 'v1', objectiveId: 'ch3.linear-transform', isTransfer: true,
          prompt: 'Nếu E(X) = 3, Var(X) = 2 thì E(4X − 5) và Var(4X − 5) lần lượt bằng:',
          options: [
            { id: 'cp3-1a', label: '7 và 32', isCorrect: true },
            { id: 'cp3-1b', label: '7 và 8', isCorrect: false, misconceptionId: 'wrong-df-n' },
            { id: 'cp3-1c', label: '7 và 27', isCorrect: false, misconceptionId: 'wrong-df-n' }
          ],
          explanation: 'E = 4×3 − 5 = 7; Var = 4²×2 = 32.'
        },
        {
          id: 'cp3-q2', variantId: 'v1', objectiveId: 'ch3.correlation', isTransfer: true,
          prompt: 'Phát biểu nào SAI về hệ số tương quan ρ?',
          options: [
            { id: 'cp3-2a', label: 'Nếu ρ(X,Y) = 0 thì X và Y chắc chắn độc lập với nhau', isCorrect: true },
            { id: 'cp3-2b', label: '−1 ≤ ρ(X,Y) ≤ 1', isCorrect: false, misconceptionId: 'extrapolation-causation', why: 'Phát biểu này đúng với mọi cặp biến có ρ xác định, nên không phải phát biểu sai mà đề hỏi.' },
            { id: 'cp3-2c', label: 'Đổi đơn vị dương aX + b không làm đổi ρ', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Phát biểu này đúng: đổi đơn vị với hệ số dương không làm đổi ρ. Đề đang hỏi phát biểu SAI.' }
          ],
          explanation: 'ρ = 0 chỉ nói không tương quan tuyến tính, không chứng minh độc lập.'
        },
        {
          id: 'cp3-q3', variantId: 'v1', objectiveId: 'ch3.expectation', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Một trò chơi cho 0 điểm (50%), 2 điểm (30%) và 10 điểm (20%). Tính kỳ vọng E(X):',
          answer: 2.6, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc phân số', misconceptionId: 'equiprobability-bias',
          explanation: 'E(X) = 0×0,5 + 2×0,3 + 10×0,2 = 0 + 0,6 + 2,0 = 2,6 điểm.'
        },
        {
          id: 'cp3-q4', variantId: 'v1', objectiveId: 'ch3.variance', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Biết E(X) = 3 và E(X²) = 13. Tính độ lệch chuẩn σ = √Var(X):',
          answer: 2, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'wrong-df-n',
          explanation: 'Var(X) = E(X²) − [E(X)]² = 13 − 9 = 4 ⇒ σ = √4 = 2.'
        },
        {
          id: 'cp3-q5', variantId: 'v1', objectiveId: 'ch3.linear-transform', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Hai khâu xử lý độc lập có Var(X) = 9 và Var(Y) = 16. Tính độ lệch chuẩn của tổng X + Y:',
          answer: 5, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sampling-vs-data-spread',
          explanation: 'Vì độc lập nên Var(X+Y) = 9 + 16 = 25 ⇒ SD(X+Y) = √25 = 5 (KHÔNG cộng 3 + 4 = 7).'
        },
        {
          id: 'cp3-q6', variantId: 'v1', objectiveId: 'ch3.linear-transform', isTransfer: true,
          prompt: 'Kiểm tra đủ dữ kiện: Biết Var(X) = 4 và Var(Y) = 9 nhưng KHÔNG biết X, Y có độc lập không và chưa biết Cov(X,Y). Có tính được chính xác Var(X + Y) không?',
          options: [
            { id: 'cp3-6a', label: 'Không đủ dữ kiện: thiếu 2·Cov(X,Y) trong công thức Var(X+Y) = Var(X)+Var(Y)+2Cov(X,Y)', isCorrect: true },
            { id: 'cp3-6b', label: 'Có, luôn bằng 4 + 9 = 13', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: '4 + 9 chỉ đúng khi Cov(X, Y) = 0. Đề không cho biết hai biến có độc lập hay không.' },
            { id: 'cp3-6c', label: 'Có, luôn bằng (2 + 3)² = 25', isCorrect: false, misconceptionId: 'sampling-vs-data-spread', why: '(2 + 3)² chỉ đúng khi hai biến tương quan bằng 1. Đề không cho Cov(X, Y) nên chưa tính được.' }
          ],
          explanation: 'Phương sai tổng chỉ cộng trực tiếp khi Cov(X,Y) = 0 (ví dụ khi độc lập).'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Cần mức trung bình dài hạn → E(X) = Σ xᵢpᵢ hoặc ∫ xf(x)dx.',
        'Cần đo rủi ro/biến động → Var(X) = E(X²) − [E(X)]², báo cáo thêm σ = √Var cùng đơn vị.',
        'Biến đổi aX + b → E đổi theo a, b; Var nhân a² (bỏ b).',
        'Liên hệ 2 biến → Cov = E(XY) − E(X)E(Y); ρ = Cov/(σ_X σ_Y).'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH03: Phương sai và biến đổi tuyến tính',
        prompt: 'Cho X nhận {0, 1, 2} với xác suất (0,2; 0,5; 0,3). Tính E(X), Var(X), σ và Var(3X − 2).',
        solutionSteps: [
          'E(X) = 0×0,2 + 1×0,5 + 2×0,3 = 1,1.',
          'E(X²) = 0×0,2 + 1×0,5 + 4×0,3 = 1,7.',
          'Var(X) = 1,7 − 1,1² = 1,7 − 1,21 = 0,49 ⇒ σ = √0,49 = 0,7.',
          'Var(3X − 2) = 3² × Var(X) = 9 × 0,49 = 4,41.'
        ]
      }
    }
  },

  4: {
    chapterId: 4,
    code: 'CH04',
    title: 'Các phân phối xác suất thông dụng',
    coreQuestion: 'Nhận diện cấu trúc bài toán để chọn đúng phân phối (Nhị thức, Siêu bội, Chuẩn) và tính xác suất chính xác.',
    legacyLessonId: 'ch04-coffee-normal',
    aiConnection: {
      problem: 'Mô hình hóa tỷ lệ lỗi trong batch kiểm thử độc lập, lấy mẫu không hoàn lại từ lô hữu hạn và biến đo lường liên tục.',
      mathObject: 'Phân phối Nhị thức B(n,p), Siêu bội H(N,K,n) và phân phối Chuẩn N(μ, σ²) / chuẩn hóa Z.',
      limit: 'Chuẩn chỉ là xấp xỉ cho đại lượng bị chặn hai đầu (như điểm thi 0–10); lấy không hoàn lại từ lô nhỏ không dùng Nhị thức.'
    },
    reference: { materialId: 'mat-4-1', file: 'assets/materials/chuong-4.pdf', physicalPages: 4, printedRange: '20–23' },
    lessons: [
      {
        id: 'ch04-binomial', code: '4.1', chapterId: 4, durationMin: 10,
        title: 'Phân phối Bernoulli và Nhị thức B(n, p)',
        objectiveId: 'ch4.binomial',
        objectiveText: 'Kiểm tra 4 điều kiện phân phối Nhị thức và tính xác suất điểm / đuôi P(X ≥ k) bằng PMF và CDF.',
        prerequisiteIds: ['ch1.counting', 'ch1.independence'], dataStatus: 'synthetic',
        dataNote: 'Bài toán 10 câu trắc nghiệm (p = 0,25): P(X ≥ 5) ≈ 0,0781269.',
        refPages: { start: 1, end: 2 },
        locate: {
          scenario: 'Một đề trắc nghiệm 10 câu (4 phương án/câu, khoanh ngẫu nhiên độc lập ⇒ p = 0,25). Cần đúng ít nhất 5 câu để qua mức 5 điểm.',
          decisionQuestion: 'Xác suất qua môn nhờ khoanh bừa là bao nhiêu? Có phải 25% không?',
          predictionPrompt: 'Dự đoán: Với X ~ B(10; 0,25), xác suất P(X ≥ 5) gần nhất với:',
          predictionOptions: [
            { id: 'p41-a', label: 'Khoảng 7,81% (rất thấp dù kỳ vọng là 2,5 câu)', isCorrect: true },
            { id: 'p41-b', label: '25,00% vì mỗi câu có cơ hội 1/4', isCorrect: false, misconceptionId: 'equiprobability-bias' },
            { id: 'p41-c', label: '50,00%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          predictionReveal: 'P(X ≥ 5) = Σ_{k=5}^{10} C(10,k)(0,25)^k(0,75)^{10−k} ≈ 0,0781269 (7,81%).'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-distribution-explorer.html?dist=binomial&scenario=1&lesson=ch04-binomial',
          toolLabel: 'Mở Lab Nhị thức (Khoanh bừa 10 câu, n=10, p=0,25)',
          intro: 'Mở Phòng thí nghiệm Nhị thức, đối chiếu P(X = 5) với P(X ≥ 5) và quan sát đỉnh cột tại E(X) = np = 2,5.',
          check: {
            id: 'e41-check',
            prompt: 'Trong X ~ B(10; 0,25), kỳ vọng E(X) và phương sai Var(X) lần lượt bằng:',
            options: [
              { id: 'e41-1', label: 'E(X) = 2,5 và Var(X) = 1,875', isCorrect: true },
              { id: 'e41-2', label: 'E(X) = 2,5 và Var(X) = 2,5', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'np = 2,5 là kỳ vọng. Phương sai nhị thức còn nhân thêm (1 − p): 10 × 0,25 × 0,75 = 1,875.' },
              { id: 'e41-3', label: 'E(X) = 5,0 và Var(X) = 2,5', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'E(X) = np = 10 × 0,25 = 2,5. Con số 5 ứng với p = 0,5, không phải p của đề.' }
            ],
            explanation: 'E(X) = np = 2,5; Var(X) = np(1−p) = 10×0,25×0,75 = 1,875.'
          }
        },
        navigate: {
          intuition: 'Nhị thức đếm số lần “thành công” trong n phép thử Bernoulli giống hệt nhau và độc lập.',
          definition: 'X ~ B(n, p): P(X = k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ với k = 0, 1, …, n. E(X) = np, Var(X) = np(1−p).',
          symbols: ['n: số phép thử cố định', 'p: xác suất thành công không đổi', 'C(n,k): số cách chọn vị trí k lần thành công'],
          assumptions: ['4 điều kiện BINS: Binary (2 kết quả), Independent (độc lập), Number fixed (n cố định), Same p (p không đổi).'],
          derivationSteps: [
            'Một dãy cụ thể có k thành công và n−k thất bại có xác suất pᵏ(1−p)ⁿ⁻ᵏ.',
            'Có C(n,k) dãy rời nhau như vậy ⇒ nhân thêm C(n,k).'
          ],
          counterexample: 'Nếu bài trắc nghiệm câu sau phụ thuộc kết quả câu trước hoặc lấy không hoàn lại từ lô nhỏ ⇒ vi phạm độc lập / không đổi p.',
          keyFormulas: ['P(X=k) = C_n^k\\,p^k(1-p)^{n-k},\\quad E(X)=np,\\quad \\text{Var}(X)=np(1-p)'],
          workedExample: {
            title: 'Bài mẫu (I do): Tính P(X ≥ 1) cho lô 5 chip (p = 0,1 lỗi)',
            steps: [
              'X ~ B(5; 0,1). Dùng biến cố đối: P(X ≥ 1) = 1 − P(X = 0).',
              'P(X = 0) = C(5,0)·0,1⁰·0,9⁵ = 0,59049 ⇒ P(X ≥ 1) = 0,40951 (40,95%).'
            ]
          },
          guidedCheck: {
            id: 'n41-guided',
            prompt: 'Bài cùng làm (We do): Tung đồng xu cân đối 4 lần (X ~ B(4; 0,5)). Tính P(X = 2):',
            neutralHints: ['C(4,2) = 6 và (0,5)⁴ = 1/16.'],
            options: [
              { id: 'n41-1', label: '6/16 = 0,375 (37,5%)', isCorrect: true },
              { id: 'n41-2', label: '1/16 = 0,0625', isCorrect: false, misconceptionId: 'counting-order', why: '1/16 là xác suất của đúng một dãy cụ thể. Có C(4, 2) = 6 dãy cho đúng 2 lần thành công.' },
              { id: 'n41-3', label: '0,50', isCorrect: false, misconceptionId: 'equiprobability-bias', why: 'Hai trên bốn lần là trường hợp hay gặp nhất nhưng không chiếm một nửa: các giá trị 0, 1, 3, 4 vẫn có xác suất dương.' }
            ],
            explanation: 'C(4,2)·(0,5)⁴ = 6/16 = 0,375.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's41-case', variantId: 'v1',
            prompt: 'Vì sao khi tính P(X = 5) ta phải nhân thêm C(10, 5) = 252 vào (0,25)⁵(0,75)⁵?',
            neutralHints: ['Có bao nhiêu cách chọn vị trí của 5 câu đúng trong 10 câu?'],
            options: [
              { id: 's41-1', label: 'Vì có 252 cách bố trí vị trí 5 câu đúng khác nhau trong 10 câu, mỗi cách đều có xác suất (0,25)⁵(0,75)⁵', isCorrect: true },
              { id: 's41-2', label: 'Để đảm bảo xác suất luôn lớn hơn 0,5', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's41-3', label: 'Vì thứ tự chấm bài làm thay đổi p', isCorrect: false, misconceptionId: 'counting-order' }
            ],
            explanation: 'Hệ số tổ hợp C(n,k) đếm tất cả các thứ tự xuất hiện của k thành công.'
          },
          transferQuestion: {
            id: 's41-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: 3 cảm biến độc lập, mỗi cảm biến có xác suất hỏng trong tháng là 0,2. Xác suất có ĐÚNG 1 cảm biến hỏng là:',
            options: [
              { id: 's41t-1', label: 'C(3,1)·(0,2)¹·(0,8)² = 0,384 (38,4%)', isCorrect: true },
              { id: 's41t-2', label: '0,2 × 0,8² = 0,128 (12,8%)', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's41t-3', label: '3 × 0,2 = 0,60', isCorrect: false, misconceptionId: 'union-double-count' }
            ],
            explanation: '3 × 0,2 × 0,64 = 0,384.'
          },
          freshVariant: {
            id: 's41-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một API có tỷ lệ lỗi độc lập p = 0,1 mỗi lượt gọi. Gọi 3 lần, xác suất có ít nhất 1 lần lỗi là:',
            options: [
              { id: 's41t2-1', label: '1 − 0,9³ = 0,271 (27,1%)', isCorrect: true },
              { id: 's41t2-2', label: '3 × 0,1 = 0,30', isCorrect: false, misconceptionId: 'union-double-count' },
              { id: 's41t2-3', label: '0,1³ = 0,001', isCorrect: false, misconceptionId: 'counting-order' }
            ],
            explanation: '1 − P(X=0) = 1 − 0,729 = 0,271.'
          }
        }
      },
      {
        id: 'ch04-hypergeometric', code: '4.2', chapterId: 4, durationMin: 10,
        title: 'Phân phối Siêu bội (lấy mẫu không hoàn lại từ lô hữu hạn)',
        objectiveId: 'ch4.hypergeometric',
        objectiveText: 'Nhận diện bài toán lấy không hoàn lại từ tổng thể nhỏ N và tính P(X = k) = C(K,k)C(N−K,n−k)/C(N,n).',
        prerequisiteIds: ['ch4.binomial'], dataStatus: 'synthetic',
        dataNote: 'Thùng N = 12 gói cà phê có K = 3 gói rách, rút n = 4 gói không hoàn lại.',
        refPages: { start: 2, end: 2 },
        locate: {
          scenario: 'Một thùng chỉ có N = 12 gói cà phê trong đó K = 3 gói rách bao. Rút ngẫu nhiên n = 4 gói KHÔNG hoàn lại.',
          decisionQuestion: 'Xác suất rút được đúng k = 2 gói rách là bao nhiêu? Vì sao không nên dùng Nhị thức B(4; 0,25)?',
          predictionPrompt: 'Dự đoán: P(X = 2) theo phân phối Siêu bội H(12, 3, 4) bằng:',
          predictionOptions: [
            { id: 'p42-a', label: 'C(3,2)·C(9,2)/C(12,4) = 108/495 ≈ 21,82%', isCorrect: true },
            { id: 'p42-b', label: 'C(4,2)·(0,25)²·(0,75)² ≈ 21,09% (Nhị thức)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
            { id: 'p42-c', label: '2/4 = 50%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          predictionReveal: 'C(3,2)=3, C(9,2)=36, C(12,4)=495 ⇒ P(X=2) = 108/495 ≈ 0,21818 (21,82%). Vì n/N = 4/12 = 33% > 10%, xác suất thay đổi đáng kể sau mỗi lượt rút.'
        },
        explore: {
          widget: 'hypergeom-lab',
          preset: { N: 12, K: 3, n: 4, k: 2 },
          intro: 'Thay đổi N, K, n trên công cụ Siêu bội bên dưới để đối chiếu trực tiếp P(X=k) giữa Siêu bội (không hoàn lại) và Nhị thức (có hoàn lại).',
          check: {
            id: 'e42-check',
            prompt: 'Thùng có N = 12 gói hàng, trong đó K = 3 gói rách; lấy n = 4 gói, không hoàn lại. Giá trị lớn nhất mà X (số gói rách lấy được) có thể nhận là:',
            options: [
              { id: 'e42-1', label: 'min(n, K) = 3 (không thể rút được 4 gói rách khi thùng chỉ có 3 gói rách)', isCorrect: true },
              { id: 'e42-2', label: '4 (bằng cỡ mẫu n)', isCorrect: false, misconceptionId: 'counting-order', why: 'Trong cả lô chỉ có K = 3 gói rách nên dù rút 4 gói cũng không thể lấy ra quá 3 gói rách.' },
              { id: 'e42-3', label: '12', isCorrect: false, misconceptionId: 'counting-order', why: '12 là tổng cỡ lô N; số gói rách trong mẫu không thể vượt quá min(n, K) = min(4, 3) = 3.' }
            ],
            explanation: 'Miền giá trị support của Siêu bội là max(0, n − (N−K)) ≤ k ≤ min(n, K).'
          }
        },
        navigate: {
          intuition: 'Đếm số cách chọn k phần tử từ nhóm K và (n−k) phần tử từ nhóm còn lại (N−K), rồi chia cho tổng số cách chọn n từ N.',
          definition: 'X ~ H(N, K, n): P(X = k) = C(K,k)·C(N−K, n−k) / C(N, n). E(X) = n·(K/N).',
          symbols: ['N: kích thước tổng thể', 'K: số phần tử đặc biệt', 'n: cỡ mẫu lấy không hoàn lại'],
          assumptions: ['Lấy KHÔNG hoàn lại từ tổng thể hữu hạn N.', 'Khi N rất lớn so với n (thường n/N < 5–10%), có thể xấp xỉ bằng B(n, K/N).'],
          derivationSteps: [
            'Tổng số mẫu cỡ n đồng khả năng: C(N, n).',
            'Số mẫu chứa đúng k phần tử loại K: C(K, k) × C(N−K, n−k).'
          ],
          counterexample: 'Dùng Nhị thức khi n = 4, N = 12 sẽ cho P(X = 4) = (0,25)⁴ > 0 — vô lý vì thùng chỉ có 3 gói rách!',
          keyFormulas: ['P(X=k) = \\frac{C_K^k\\, C_{N-K}^{n-k}}{C_N^n},\\quad E(X) = n\\frac{K}{N}'],
          workedExample: {
            title: 'Bài mẫu (I do): H(12, 3, 4), tính P(X ≥ 1)',
            steps: [
              'Dùng biến cố đối: P(X = 0) = C(3,0)·C(9,4)/C(12,4) = 126/495 ≈ 0,2545.',
              'Vậy P(X ≥ 1) = 1 − 126/495 = 369/495 ≈ 0,7455 (74,55%).'
            ]
          },
          guidedCheck: {
            id: 'n42-guided',
            prompt: 'Bài cùng làm (We do): Trong hộp có N = 10 linh kiện (K = 4 lỗi), lấy n = 3 không hoàn lại. Tính E(X):',
            neutralHints: ['Dùng E(X) = n · (K/N).'],
            options: [
              { id: 'n42-1', label: '3 × (4/10) = 1,2 linh kiện lỗi', isCorrect: true },
              { id: 'n42-2', label: '4 / 3 ≈ 1,33', isCorrect: false, misconceptionId: 'wrong-df-n', why: '4/3 chia K cho n; kỳ vọng của siêu bội là n·(K/N) = 3 × (4/10) = 1,2.' },
              { id: 'n42-3', label: '0,4', isCorrect: false, misconceptionId: 'wrong-df-n', why: '0,4 = K/N là tỷ lệ lỗi trong lô (cho 1 lần rút), cần nhân thêm cỡ mẫu n = 3 để được kỳ vọng 1,2.' }
            ],
            explanation: 'E(X) = 3 × 0,4 = 1,2.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's42-case', variantId: 'v1',
            prompt: 'Nếu thùng có N = 12.000 gói cà phê (tỷ lệ rách 25%) và rút n = 4 gói không hoàn lại, dùng B(4; 0,25) xấp xỉ có hợp lý không?',
            neutralHints: ['Kiểm tra tỷ số n/N = 4/12.000.'],
            options: [
              { id: 's42-1', label: 'Hợp lý, vì n/N ≈ 0,03% rất nhỏ nên tỷ lệ gói rách gần như không đổi sau 4 lần rút', isCorrect: true },
              { id: 's42-2', label: 'Tuyệt đối không được vì không hoàn lại', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
              { id: 's42-3', label: 'Phải dùng phân phối Chuẩn thay vì Nhị thức', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: 'Khi n/N ≪ 5%, phân phối Siêu bội hội tụ rất sát phân phối Nhị thức.'
          },
          transferQuestion: {
            id: 's42-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Lô 10 sản phẩm có 2 phế phẩm. Lấy ngẫu nhiên 3 sản phẩm không hoàn lại. Tính P(X = 0) (không có phế phẩm nào):',
            options: [
              { id: 's42t-1', label: 'C(8,3)/C(10,3) = 56/120 ≈ 46,67%', isCorrect: true },
              { id: 's42t-2', label: '(0,8)³ = 51,20%', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's42t-3', label: '2/10 = 20%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: 'C(2,0)·C(8,3)/C(10,3) = 56/120 ≈ 46,67%.'
          },
          freshVariant: {
            id: 's42-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Bộ 8 câu hỏi có 3 câu khó. Rút ngẫu nhiên 2 câu không hoàn lại, xác suất rút đúng 1 câu khó là:',
            options: [
              { id: 's42t2-1', label: 'C(3,1)·C(5,1)/C(8,2) = 15/28 ≈ 53,57%', isCorrect: true },
              { id: 's42t2-2', label: '2×(3/8)×(5/8) ≈ 46,88%', isCorrect: false, misconceptionId: 'counting-order' },
              { id: 's42t2-3', label: '3/8 = 37,5%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
            ],
            explanation: '(3 × 5) / 28 = 15/28 ≈ 53,57%.'
          }
        }
      },
      {
        id: 'ch04-normal', code: '4.3', chapterId: 4, durationMin: 12,
        title: 'Phân phối Chuẩn N(μ, σ²), chuẩn hóa Z và bài toán cà phê 250g',
        objectiveId: 'ch4.normal',
        objectiveText: 'Chuẩn hóa Z = (X−μ)/σ để tính xác suất khoảng và phân biệt mô hình thiết kế với mẫu đo thực tế.',
        prerequisiteIds: ['ch2.continuous-pdf', 'ch3.variance'], dataStatus: 'demo',
        dataNote: 'Hành trình vàng 1/4: mô hình thiết kế N(250; 2,2²), quy cách đạt chuẩn [245; 255] g.',
        refPages: { start: 3, end: 4 },
        locate: {
          scenario: 'Dây chuyền đóng gói cà phê thiết kế theo chuẩn N(μ = 250 g; σ = 2,2 g). Gói đạt chuẩn nằm trong [245 g; 255 g].',
          decisionQuestion: 'Tỷ lệ gói đạt chuẩn theo mô hình là bao nhiêu? Và nếu máy bị rung làm σ tăng lên 4,0 g thì tỷ lệ đạt chuẩn thay đổi thế nào?',
          predictionPrompt: 'Dự đoán: Với X ~ N(250; 2,2²), P(245 ≤ X ≤ 255) gần nhất với:',
          predictionOptions: [
            { id: 'p43-a', label: '97,70% (vì ±5 g tương ứng ±2,27σ)', isCorrect: true },
            { id: 'p43-b', label: '68,27% (quy tắc 1σ)', isCorrect: false, misconceptionId: 'sample-vs-model' },
            { id: 'p43-c', label: '50,00%', isCorrect: false, misconceptionId: 'sample-vs-model' }
          ],
          predictionReveal: 'Z = ±5/2,2 = ±2,273 ⇒ P(−2,273 ≤ Z ≤ 2,273) ≈ 97,70%. Khi σ tăng lên 4,0 g, Z = ±1,25 ⇒ tỷ lệ đạt chuẩn tụt xuống 78,87%!'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-distribution-explorer.html?dist=normal&scenario=2&lesson=ch04-normal',
          toolLabel: 'Mở Phòng thí nghiệm Chuẩn (kịch bản Cà phê 250g)',
          intro: 'Mở Lab Chuẩn kịch bản Cà phê 250g, ghim bóng gốc rồi kéo σ từ 2,2 lên 4,0 để thấy diện tích vùng [245; 255] giảm từ 97,70% xuống 78,87%.',
          check: {
            id: 'e43-check',
            prompt: 'Khi kéo σ từ 2,2 g lên 4,0 g (giữ μ = 250 g), điều nào xảy ra với khoảng động μ ± σ?',
            options: [
              { id: 'e43-1', label: 'Diện tích P(μ − σ ≤ X ≤ μ + σ) luôn giữ nguyên 68,27%, còn vùng cố định [245; 255] giảm xuống 78,87%', isCorrect: true },
              { id: 'e43-2', label: 'Cả hai xác suất đều giảm', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Chỉ xác suất nằm trong dải cố định [245; 255] giảm khi σ lớn hơn; xác suất trong μ ± 1σ luôn cố định bằng Φ(1)−Φ(−1) ≈ 68,27%.' },
              { id: 'e43-3', label: 'Cả hai xác suất đều giữ nguyên 97,70%', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Khi σ tăng lên 4 g, khoảng [245; 255] chỉ còn rộng ±1,25σ thay vì ±2,27σ nên xác suất trong [245; 255] giảm xuống 78,87%.' }
            ],
            explanation: 'Khoảng μ ± σ tự giãn theo σ nên luôn 68,27%, còn ngưỡng kỹ thuật cố định [245; 255] bị thu hẹp tương đối theo đơn vị σ.'
          }
        },
        navigate: {
          intuition: 'Chuẩn hóa Z = (X − μ)/σ quy mọi phân phối chuẩn về cùng một thước đo duy nhất N(0, 1): “X cách trung bình bao nhiêu lần độ lệch chuẩn?”.',
          definition: 'Nếu X ~ N(μ, σ²) thì Z = (X−μ)/σ ~ N(0,1). P(a ≤ X ≤ b) = Φ((b−μ)/σ) − Φ((a−μ)/σ).',
          symbols: ['μ: trung bình (vị trí tâm)', 'σ: độ lệch chuẩn (độ rộng)', 'Φ(z) = P(Z ≤ z): CDF chuẩn tắc'],
          assumptions: ['Với đại lượng bị chặn (như điểm thi 0–10), phân phối chuẩn chỉ là mô hình xấp xỉ gần đúng.', 'Không chia cho phương sai σ² khi tính Z!'],
          derivationSteps: [
            'Tính z₁ = (245 − 250)/2,2 = −2,273 và z₂ = +2,273.',
            'Tra bảng chuẩn tắc Φ(2,273) ≈ 0,9885 ⇒ P = 2×0,9885 − 1 = 0,9770 (97,70%).'
          ],
          counterexample: 'Bóng đèn N(800; 40²), x = 834: Z = (834−800)/40 = 0,85 (lỗi hay gặp là chia cho 40² = 1600!).',
          keyFormulas: ['Z = \\frac{X - \\mu}{\\sigma},\\qquad P(a \\le X \\le b) = \\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right) - \\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)'],
          workedExample: {
            title: 'Bài mẫu (I do): Tìm ngưỡng điểm top 5% với N(6,8; 1,2²)',
            steps: [
              'Cần tìm x sao cho P(X > x) = 0,05 ⇔ Φ(z) = 0,95 ⇒ z₀,₉₅ ≈ 1,645.',
              'x = μ + z·σ = 6,8 + 1,645 × 1,2 ≈ 8,77 điểm (lưu ý mô hình xấp xỉ thang 0–10).'
            ]
          },
          guidedCheck: {
            id: 'n43-guided',
            prompt: 'Bài cùng làm (We do): Với X ~ N(250; 4²), chuẩn hóa z tại x = 255 bằng:',
            neutralHints: ['Lấy (255 − 250) chia cho σ = 4 (không chia cho 16!).'],
            options: [
              { id: 'n43-1', label: '+1,25', isCorrect: true },
              { id: 'n43-2', label: '+0,3125 (chia cho 16)', isCorrect: false, misconceptionId: 'wrong-df-n', why: '16 là phương sai σ²; công thức chuẩn hóa Z = (x − μ)/σ phải chia cho độ lệch chuẩn σ = √16 = 4.' },
              { id: 'n43-3', label: '−1,25', isCorrect: false, misconceptionId: 'wrong-df-n', why: 'Vì x = 255 lớn hơn μ = 250 nên độ lệch (255 − 250) mang dấu dương (+1,25), không phải âm.' }
            ],
            explanation: 'z = (255 − 250)/4 = +1,25.'
          }
        },
        solve: {
          caseQuestion: {
            id: 's43-case', variantId: 'v1',
            prompt: 'Với N(250; 2,2²), tỷ lệ gói bị vượt quá 255 g hoặc nhẹ hơn 245 g (không đạt chuẩn) là:',
            neutralHints: ['Lấy 100% trừ tỷ lệ đạt chuẩn 97,70%.'],
            options: [
              { id: 's43-1', label: 'Khoảng 2,30%', isCorrect: true },
              { id: 's43-2', label: 'Khoảng 1,15%', isCorrect: false, misconceptionId: 'sample-vs-model' },
              { id: 's43-3', label: 'Khoảng 5,00%', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: '1 − 0,9770 = 0,0230 (2,30%, mỗi đuôi ~1,15%).'
          },
          transferQuestion: {
            id: 's43-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Thời gian suy luận mô hình AI xấp xỉ N(100 ms; 15² ms²). Xác suất một truy vấn chậm hơn 130 ms là:',
            options: [
              { id: 's43t-1', label: 'P(Z > 2) ≈ 2,28%', isCorrect: true },
              { id: 's43t-2', label: 'P(Z > 2) ≈ 4,55%', isCorrect: false, misconceptionId: 'sample-vs-model' },
              { id: 's43t-3', label: 'P(Z > 1) ≈ 15,87%', isCorrect: false, misconceptionId: 'wrong-df-n' }
            ],
            explanation: 'Z = (130−100)/15 = +2 ⇒ 1 − Φ(2) ≈ 0,02275 (2,28%).'
          },
          freshVariant: {
            id: 's43-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Tuổi thọ linh kiện X ~ N(800; 40²). Tính P(760 ≤ X ≤ 840):',
            options: [
              { id: 's43t2-1', label: 'P(−1 ≤ Z ≤ 1) ≈ 68,27%', isCorrect: true },
              { id: 's43t2-2', label: '95,45%', isCorrect: false, misconceptionId: 'sample-vs-model' },
              { id: 's43t2-3', label: '50,00%', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: '760 và 840 chính là μ ± 1σ ⇒ ≈ 68,27%.'
          }
        }
      },
      {
        id: 'ch04-select-model', code: '4.4', chapterId: 4, durationMin: 9,
        title: 'Cây quyết định chọn phân phối phù hợp theo giả định',
        objectiveId: 'ch4.select-model',
        objectiveText: 'Lựa chọn đúng mô hình phân phối (Nhị thức, Siêu bội, Chuẩn, hoặc mở rộng Poisson) từ bản chất dữ liệu và giả định.',
        prerequisiteIds: ['ch4.binomial', 'ch4.hypergeometric', 'ch4.normal'], dataStatus: 'synthetic',
        dataNote: 'Tổng hợp 3 tình huống phân loại mô hình trước khi tính.',
        refPages: { start: 1, end: 4 },
        locate: {
          scenario: 'Có 3 bài toán: (A) đếm số gói lỗi khi rút 4 từ thùng 12 gói không hoàn lại; (B) đếm số câu đúng khi khoanh 20 câu độc lập; (C) đo khối lượng gói cà phê liên tục.',
          decisionQuestion: 'Dấu hiệu nào giúp chọn đúng mô hình trước khi đụng vào công thức?',
          predictionPrompt: 'Dự đoán: Ghép đúng thứ tự (A) – (B) – (C):',
          predictionOptions: [
            { id: 'p44-a', label: 'Siêu bội – Nhị thức – Chuẩn', isCorrect: true },
            { id: 'p44-b', label: 'Nhị thức – Siêu bội – Chuẩn', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
            { id: 'p44-c', label: 'Cả ba đều dùng Chuẩn', isCorrect: false, misconceptionId: 'sample-vs-model' }
          ],
          predictionReveal: 'Rời rạc không hoàn lại lô nhỏ → Siêu bội; rời rạc độc lập p không đổi → Nhị thức; đo lường liên tục hình chuông → Chuẩn.'
        },
        explore: {
          widget: 'tool-link',
          toolHref: 'student-distribution-explorer.html?dist=poisson&scenario=1&lesson=ch04-select-model',
          toolLabel: 'Xem thêm phân phối mở rộng (Poisson, Student t, χ²) trong Lab',
          intro: 'Lưu ý: Trong đề cương cốt lõi Chương 4 có Nhị thức, Siêu bội, Chuẩn; còn Poisson (đếm sự kiện theo tốc độ λ), Student t và χ² là các phân phối mở rộng / liên kết CH05–CH07.',
          check: {
            id: 'e44-check',
            prompt: 'Nếu đề chỉ nói “đo thời gian phản hồi của 10 truy vấn” mà không nói hình dạng phân phối, ta có được tự khẳng định X ~ Chuẩn không?',
            options: [
              { id: 'e44-1', label: 'Không: cần kiểm tra dữ liệu/giả định (thời gian phản hồi thường lệch phải mạnh)', isCorrect: true },
              { id: 'e44-2', label: 'Có: mọi biến liên tục đều là phân phối chuẩn', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Biến liên tục có thể là Đều, Mũ hoặc lệch phải mạnh (như thời gian phản hồi); không bao giờ mặc định là Chuẩn.' },
              { id: 'e44-3', label: 'Có: miễn n ≥ 5', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Cỡ mẫu n ≥ 5 không biến phân phối của từng quan sát X thành phân phối Chuẩn.' }
            ],
            explanation: 'Không bao giờ mặc định mọi đại lượng liên tục đều tuân theo phân phối chuẩn.'
          }
        },
        navigate: {
          intuition: 'Chọn sai mô hình thì tính chính xác tới 6 chữ số thập phân vẫn cho kết quả vô nghĩa.',
          definition: 'Chọn phân phối theo cơ chế sinh dữ liệu và giả định — KHÔNG dùng mẹo “rời rạc độc lập = Nhị thức” hay “liên tục = Chuẩn”. Rời rạc: Nhị thức B(n,p) (n cố định, độc lập, p không đổi), Siêu bội H(N,K,n) (không hoàn lại từ lô hữu hạn), Poisson P(X=k)=e^{-λ}λ^k/k! (đếm sự kiện độc lập tốc độ λ không đổi trên khoảng cố định). Liên tục: Đều Uniform(a,b) (mật độ phẳng trên [a,b]), Mũ Exp(λ) (P(T>t)=e^{-λt}, thời gian chờ giữa hai sự kiện của quá trình Poisson thuần nhất — KHÔNG phải mọi thời gian chờ), Chuẩn N(μ,σ²) (đối xứng hình chuông, tổng hợp nhiều yếu tố độc lập nhỏ).',
          symbols: ['B(n,p)', 'H(N,K,n)', 'Poisson(λ)', 'Uniform(a,b)', 'Exp(λ)', 'N(μ, σ²)'],
          assumptions: [
            'Luôn đối chiếu giả định thực tế: rời rạc hay liên tục? Có cận trên n cố định hay không? Độc lập, p hay λ có không đổi không?',
            'Biến liên tục KHÔNG tự động là Chuẩn (ví dụ thời gian chờ thang máy là Đều, thời gian chờ giữa 2 yêu cầu Poisson là Mũ).'
          ],
          derivationSteps: [
            'Bước 1: Xác định biến X đếm (rời rạc) hay đo trên khoảng thực (liên tục).',
            'Bước 2 (Rời rạc): Có số phép thử n cố định không? Nếu có: độc lập & p cố định → B(n,p); không hoàn lại lô hữu hạn → H(N,K,n). Nếu đếm trong khoảng cố định với tốc độ λ không đổi & gia số độc lập → Poisson(λ).',
            'Bước 3 (Liên tục): Mật độ đều trên [a,b] → Uniform(a,b); thời gian chờ không nhớ giữa 2 sự kiện Poisson tốc độ λ → Exp(λ); đối xứng hình chuông quanh μ → N(μ,σ²).'
          ],
          counterexample: 'Dùng Nhị thức cho số khách đến quán mỗi 10 phút là sai vì không có cận trên n cố định (dùng Poisson(λ)). Dùng phân phối Mũ cho mọi thời gian chờ cũng sai nếu tốc độ đến thay đổi theo giờ cao điểm hoặc có thời gian chờ tối thiểu cố định.',
          keyFormulas: [
            '\\text{Poisson}(\\lambda): P(X=k)=\\frac{e^{-\\lambda}\\lambda^k}{k!};\\qquad \\text{Exp}(\\lambda): P(T>t)=e^{-\\lambda t}',
            'B(n,p)\\;(\\text{cố định }n,\\text{ độc lập}) \\neq H(N,K,n)\\;(\\text{không hoàn lại});\\quad \\text{Uniform}(a,b) \\neq N(\\mu,\\sigma^2)'
          ],
          workedExample: {
            title: 'Bài mẫu (I do): Chẩn đoán mô hình cho 2 tình huống',
            steps: [
              'Tình huống 1: Rút 5 thẻ từ bộ 20 thẻ có 6 thẻ lỗi (không hoàn lại) → H(20, 6, 5).',
              'Tình huống 2: Kiểm tra 50 truy vấn độc lập có tỷ lệ lỗi p = 0,04 → B(50; 0,04).'
            ]
          },
          guidedCheck: {
            id: 'n44-guided',
            prompt: 'Bài cùng làm (We do): Chọn mô hình cho số lần tung đồng xu ngửa trong 15 lần tung độc lập:',
            neutralHints: ['Biến đếm rời rạc, n = 15 cố định, độc lập, p = 0,5.'],
            options: [
              { id: 'n44-1', label: 'Nhị thức B(15; 0,5)', isCorrect: true },
              { id: 'n44-2', label: 'Siêu bội', isCorrect: false, misconceptionId: 'use-z-unknown-sigma', why: 'Siêu bội dùng khi rút không hoàn lại từ một tập hữu hạn. Tung đồng xu các lần độc lập với p không đổi.' },
              { id: 'n44-3', label: 'Chuẩn chính xác', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Số lần ngửa là số nguyên nên phân phối chính xác là rời rạc. Chuẩn chỉ là xấp xỉ.' }
            ],
            explanation: 'Thỏa đủ 4 điều kiện BINS ⇒ B(15; 0,5).'
          }
        },
        solve: {
          caseQuestion: {
            id: 's44-case', variantId: 'v1',
            prompt: 'Điểm thi cuối kỳ nằm trong thang [0; 10]. Khi dùng N(6,8; 1,2²) để tính tỷ lệ điểm > 5, cần lưu ý giới hạn nào?',
            neutralHints: ['Phân phối chuẩn có miền (−∞, +∞).'],
            options: [
              { id: 's44-1', label: 'Chuẩn chỉ là mô hình xấp xỉ vì điểm thật bị chặn trong [0; 10], phần đuôi ngoài [0; 10] không có nghĩa thực tế', isCorrect: true },
              { id: 's44-2', label: 'Không có giới hạn nào vì mọi điểm thi đều chuẩn tuyệt đối', isCorrect: false, misconceptionId: 'sample-vs-model' },
              { id: 's44-3', label: 'Phải dùng Siêu bội cho điểm thi', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
            ],
            explanation: 'Luôn ghi rõ chuẩn chỉ là xấp xỉ khi biến thực tế có biên hữu hạn.'
          },
          transferQuestion: {
            id: 's44-transfer', variantId: 'v1', isTransfer: true,
            prompt: 'Chuyển giao độc lập: Rút 3 file từ thư mục 10 file (có 4 file hỏng) để kiểm tra không hoàn lại. Chọn mô hình đúng:',
            options: [
              { id: 's44t-1', label: 'Siêu bội H(10, 4, 3)', isCorrect: true },
              { id: 's44t-2', label: 'Nhị thức B(3; 0,4)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
              { id: 's44t-3', label: 'Chuẩn N(1,2; 1)', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: 'Lấy không hoàn lại từ lô nhỏ (n/N = 30%) ⇒ H(10, 4, 3).'
          },
          freshVariant: {
            id: 's44-transfer', variantId: 'v2', isTransfer: true,
            prompt: 'Biến thể mới độc lập: Một hệ thống gửi 100 request độc lập, mỗi request có xác suất thành công 0,98. Mô hình chính xác cho số request thành công là:',
            options: [
              { id: 's44t2-1', label: 'Nhị thức B(100; 0,98)', isCorrect: true },
              { id: 's44t2-2', label: 'Siêu bội', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
              { id: 's44t2-3', label: 'Đều liên tục Uniform(0, 100)', isCorrect: false, misconceptionId: 'sample-vs-model' }
            ],
            explanation: 'Đếm số thành công trong 100 phép thử độc lập cùng p = 0,98 ⇒ B(100; 0,98).'
          }
        }
      }
    ],
    checkpoint: {
      id: 'ch04-checkpoint',
      title: 'Checkpoint tổng hợp Chương 4 (Chọn phân phối & tính xác suất)',
      items: [
        {
          id: 'cp4-q1', variantId: 'v1', objectiveId: 'ch4.hypergeometric', isTransfer: true,
          prompt: 'Hộp 12 gói cà phê có 3 gói rách, rút 4 gói không hoàn lại. Xác suất rút được đúng 2 gói rách bằng:',
          options: [
            { id: 'cp4-1a', label: '108/495 ≈ 21,82%', isCorrect: true },
            { id: 'cp4-1b', label: '21,09% (dùng Nhị thức)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
            { id: 'cp4-1c', label: '50,00%', isCorrect: false, misconceptionId: 'equiprobability-bias' }
          ],
          explanation: 'C(3,2)C(9,2)/C(12,4) = 108/495 ≈ 21,82%.'
        },
        {
          id: 'cp4-q2', variantId: 'v1', objectiveId: 'ch4.normal', isTransfer: true,
          prompt: 'Với X ~ N(250; 2,2²), tăng σ lên 4,0 g (giữ μ = 250) làm tỷ lệ đạt chuẩn [245; 255] g:',
          options: [
            { id: 'cp4-2a', label: 'Giảm từ 97,70% xuống 78,87%', isCorrect: true },
            { id: 'cp4-2b', label: 'Giữ nguyên 97,70%', isCorrect: false, misconceptionId: 'sample-vs-model' },
            { id: 'cp4-2c', label: 'Tăng lên 99,73%', isCorrect: false, misconceptionId: 'sample-vs-model' }
          ],
          explanation: 'Z đổi từ ±2,273 sang ±1,25 ⇒ diện tích giảm còn 78,87%.'
        },
        {
          id: 'cp4-q3', variantId: 'v1', objectiveId: 'ch4.binomial', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Biến X ~ B(n = 20; p = 0,3). Tính kỳ vọng E(X):',
          answer: 6, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sample-vs-model',
          explanation: 'Với Nhị thức B(n, p), E(X) = n·p = 20 × 0,3 = 6.'
        },
        {
          id: 'cp4-q4', variantId: 'v1', objectiveId: 'ch4.normal', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Điểm thi mô hình hóa theo N(μ = 7; σ = 1,5). Tính điểm chuẩn hóa Z của sinh viên đạt 8,5 điểm:',
          answer: 1, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sample-vs-model',
          explanation: 'Z = (x − μ) / σ = (8,5 − 7) / 1,5 = 1,0.'
        },
        {
          id: 'cp4-q5', variantId: 'v1', objectiveId: 'ch4.select-model', isTransfer: true,
          prompt: 'Chọn phương pháp: Một máy chủ gặp sự cố mất điện chung khiến 50 request gửi cùng lúc đều thất bại đồng loạt. Có áp dụng được phân phối Nhị thức B(50, p) không?',
          options: [
            { id: 'cp4-5a', label: 'Không: vi phạm giả định độc lập giữa các phép thử vì chung sự cố mất điện', isCorrect: true },
            { id: 'cp4-5b', label: 'Có, vì mỗi request chỉ có 2 kết quả thành công/thất bại', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent', why: 'Hai kết quả mỗi phép thử chưa đủ. Sự cố điện chung làm 50 request cùng hỏng, nên chúng không độc lập.' },
            { id: 'cp4-5c', label: 'Có, chỉ cần đổi sang Siêu bội', isCorrect: false, misconceptionId: 'sample-vs-model', why: 'Siêu bội mô tả rút không hoàn lại, không mô tả một nguyên nhân chung làm mọi request cùng hỏng.' }
          ],
          explanation: 'Nhị thức đòi hỏi các phép thử phải độc lập và cùng xác suất p.'
        },
        {
          id: 'cp4-q6', variantId: 'v1', objectiveId: 'ch4.hypergeometric', isTransfer: true, kind: 'numeric',
          prompt: 'Tự tính số: Trong 10 linh kiện có 4 chiếc hỏng, rút ngẫu nhiên 5 chiếc không hoàn lại. Tính số chiếc hỏng kỳ vọng E(X) trong mẫu 5 chiếc:',
          answer: 2, tolerance: 0.02, placeholder: 'Nhập số thập phân hoặc số nguyên', misconceptionId: 'sample-vs-model',
          explanation: 'Với Siêu bội H(N, K, n), E(X) = n·(K/N) = 5 × (4/10) = 2.'
        }
      ]
    },
    exam: {
      decisionTree: [
        'Đếm số thành công trong n phép thử độc lập, p cố định → Nhị thức B(n, p).',
        'Rút không hoàn lại từ lô hữu hạn N có K phần tử đặc biệt → Siêu bội H(N, K, n).',
        'Đo lường liên tục đối xứng hình chuông → Chuẩn N(μ, σ²), chuẩn hóa Z = (X−μ)/σ (CHÚ Ý chia σ, không chia σ²).'
      ],
      essayExample: {
        title: 'Đề tự luận mẫu CH04: Chuẩn hóa Z và xác suất khoảng',
        prompt: 'Tuổi thọ bóng đèn X ~ N(800; 40²) giờ. (a) Tính P(778 ≤ X ≤ 834). (b) Tìm thời gian bảo hành t sao cho tối đa 5% bóng đèn hỏng trước t.',
        solutionSteps: [
          '(a) z₁ = (778−800)/40 = −0,55; z₂ = (834−800)/40 = +0,85.',
          'P = Φ(0,85) − Φ(−0,55) ≈ 0,8023 − 0,2912 = 0,5111 (51,11%).',
          '(b) P(X < t) = 0,05 ⇒ z = −1,645 ⇒ t = 800 − 1,645×40 ≈ 734,2 giờ.'
        ]
      }
    }
  }
};
