/**
 * StatLens V8.1 Deep N/S Enrichment for All 42 Micro-Lessons
 * Bổ sung đồng đều cho 42/42 bài học:
 * - whyItMatters: câu hỏi quyết định thực tế của từng bài
 * - memoryAnchor: mỏ neo ghi nhớ ngắn (<= 20 từ, khác hoàn toàn intuition)
 * - secondWorkedExample: ví dụ mẫu thứ 2 có tính toán số từng bước (tổng >= 2 ví dụ/bài = 84 ví dụ)
 * - teachBackPrompt: câu hỏi dạy lại bằng lời riêng cho từng bài (D0 self-check)
 */

export const NS81_ENRICHMENT = {
  /* ==================== CHƯƠNG 1 (8 bài) ==================== */
  'ch01-sample-space': {
    whyItMatters: 'Định nghĩa đúng không gian mẫu Ω quyết định toàn bộ mẫu số của mọi phép tính xác suất phía sau.',
    memoryAnchor: 'Xác định Ω trước, rồi mới đếm biến cố A ⊆ Ω.',
    teachBackPrompt: 'Giải thích bằng lời sự khác nhau giữa phép thử, một kết quả sơ cấp ω và một biến cố A ⊆ Ω.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Liệt kê nhanh kích thước Ω bằng sơ đồ cây (cấu hình sản phẩm)',
      steps: [
        'Một cửa hàng bán 3 màu áo, 2 kiểu quần và 2 loại giày.',
        'Mỗi bộ trang phục là 1 nhánh từ gốc đến lá trên sơ đồ cây 3 tầng.',
        'Tổng số kết quả sơ cấp |Ω| = 3 × 2 × 2 = 12 bộ khác nhau.',
        'Biến cố A = “chọn áo trắng” là tập con gồm 1 × 2 × 2 = 4 nhánh ⊆ Ω.'
      ]
    }
  },
  'ch01-event-algebra': {
    whyItMatters: 'Mọi điều kiện lọc dữ liệu (“và”, “hoặc”, “không thuộc cái nào”) đều tương ứng trực tiếp với phép toán tập hợp trên biến cố.',
    memoryAnchor: '“Hoặc” là hợp A ∪ B; “không thuộc cái nào” là (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.',
    teachBackPrompt: 'Dùng ví dụ đời thực giải thích vì sao “không dùng cả Python lẫn SQL” bằng (A ∪ B)ᶜ chứ không phải Aᶜ ∪ Bᶜ.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Áp dụng luật De Morgan cho khảo sát kỹ năng 200 sinh viên',
      steps: [
        'Trong 200 sinh viên: 110 dùng Python (A), 80 dùng SQL (B), 40 dùng cả hai (|A ∩ B| = 40).',
        'Số sinh viên dùng ít nhất một công cụ: |A ∪ B| = 110 + 80 − 40 = 150.',
        'Biến cố “không dùng Python VÀ không dùng SQL” là Aᶜ ∩ Bᶜ = (A ∪ B)ᶜ.',
        'Số sinh viên này là 200 − 150 = 50 sinh viên (chiếm 25%).'
      ]
    }
  },
  'ch01-counting': {
    whyItMatters: 'Chọn sai mô hình đếm (bỏ qua thứ tự hoặc điều kiện lặp) làm sai số phương án, và có thể làm sai xác suất.',
    memoryAnchor: 'Hỏi đủ hai câu: đổi thứ tự có thành phương án mới? Có được lặp không?',
    teachBackPrompt: 'Trả lời ba câu ngắn: (1) Khi nào đổi vai tạo ra phương án mới? (2) Vì sao cùng ba người có 3 × 2 × 1 = 6 cách phân vai? (3) Nêu một tình huống dùng tổ hợp: đối tượng, số chọn, không lặp, vì sao không xét thứ tự.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Được lặp hay không (mã 4 chữ số và phiếu chọn loại)',
      steps: [
        'Mã 4 chữ số 0–9, được lặp và được bắt đầu bằng 0: mỗi ô vẫn 10 lựa chọn nên có 10⁴ = 10.000 mã.',
        'Nếu 4 chữ số phải khác nhau: A(10, 4) = 10 × 9 × 8 × 7 = 5.040 mã.',
        'Được lặp mà không xét thứ tự: lấy 4 phiếu từ 3 loại chỉ cần biết mỗi loại mấy phiếu, ví dụ ★★|★|★.',
        'Đặt 2 vạch ngăn trong 6 ô (4 sao, 2 vạch): C(3+4−1, 4) = C(6, 4) = 15 cách.'
      ]
    }
  },
  'ch01-probability-model': {
    whyItMatters: 'Ngoài đời thực hầu hết các kết quả không đồng khả năng; dùng công thức chia đều |A|/|Ω| sẽ cho xác suất sai.',
    memoryAnchor: 'Xác suất luôn ∈ [0, 1], tổng bằng 1; chỉ chia đều khi các kết quả đồng khả năng.',
    teachBackPrompt: 'Giải thích khi nào không được dùng công thức |A|/|Ω| và cách gán xác suất bằng trọng số.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Mô hình trọng số không đồng khả năng cho trạng thái cảm biến',
      steps: [
        'Cảm biến có 3 trạng thái {Bình thường, Cảnh báo, Lỗi} với tỷ lệ trọng số 7 : 2 : 1.',
        'Tổng trọng số = 7 + 2 + 1 = 10 (chuẩn hóa để tổng xác suất bằng 1).',
        'Ta có P(Bình thường) = 7/10 = 0,7; P(Cảnh báo) = 0,2; P(Lỗi) = 0,1.',
        'Xác suất cần kiểm tra (Cảnh báo hoặc Lỗi) = 0,2 + 0,1 = 0,3 (không phải 2/3).'
      ]
    }
  },
  'ch01-addition': {
    whyItMatters: 'Khi cộng hai nguồn rủi ro có thể xảy ra đồng thời, quên trừ phần giao sẽ đếm trùng và thổi phồng xác suất (thậm chí vượt quá 1).',
    memoryAnchor: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B); “ít nhất một” = 1 − P(không có).',
    teachBackPrompt: 'Giải thích bằng lời vì sao phải trừ P(A ∩ B) và khi nào dùng biến cố đối nhanh hơn cộng trực tiếp.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Quy tắc cộng và biến cố đối trong kiểm tra 500 gói tin mạng',
      steps: [
        'Biết P(có đính kèm) = P(A) = 0,30; P(gửi ngoài giờ) = P(B) = 0,25; P(cả hai) = P(A ∩ B) = 0,10.',
        'Xác suất gói tin thuộc diện cảnh báo (A hoặc B): P(A ∪ B) = 0,30 + 0,25 − 0,10 = 0,45.',
        'Nếu quên trừ phần giao sẽ tính nhầm thành 0,55 (đếm trùng 10% gói tin thỏa cả hai).',
        'Xác suất gói tin an toàn (không thỏa cả hai) = 1 − P(A ∪ B) = 1 − 0,45 = 0,55.'
      ]
    }
  },
  'ch01-conditional': {
    whyItMatters: 'Mọi bài toán chẩn đoán y tế, lọc spam và đánh giá mô hình AI đều là xác suất có điều kiện: thông tin mới thu hẹp mẫu số.',
    memoryAnchor: 'Sau gạch dọc “| B” là vũ trụ mới — B trở thành mẫu số.',
    teachBackPrompt: 'Giải thích vì sao P(Spam | Link) và P(Link | Spam) thường khác hẳn nhau bằng bảng tần số 1000 email.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Đọc nhanh bảng 2×2 — thu hẹp mẫu số theo cột điều kiện',
      steps: [
        'Khảo sát 1000 email: 200 spam, 150 có link, và 120 email vừa spam vừa có link.',
        'Tính P(Spam | Link): biết email có link ⇒ thu hẹp vũ trụ về đúng 150 email có link.',
        'Trong 150 email đó có 120 email spam ⇒ P(Spam | Link) = 120 / 150 = 0,80 (80%).',
        'Ngược lại, P(Link | Spam) = 120 / 200 = 0,60 (60%) — đổi điều kiện làm đổi mẫu số.'
      ]
    }
  },
  'ch01-independence': {
    whyItMatters: 'Nhầm “xung khắc” với “độc lập” hoặc áp dụng quy tắc nhân khi lấy mẫu không hoàn lại là lỗi phổ biến nhất trong xác suất cơ bản.',
    memoryAnchor: 'Xung khắc là không cùng xảy ra; độc lập là P(A ∩ B) = P(A)P(B).',
    teachBackPrompt: 'Giải thích vì sao hai biến cố xung khắc có xác suất dương thì KHÔNG thể độc lập.',
    secondWorkedExample: {
      title: 'Ví dụ 2: So sánh lấy không hoàn lại vs có hoàn lại trên lô 10 linh kiện',
      steps: [
        'Lô có 10 linh kiện (2 lỗi, 8 tốt). Lấy ngẫu nhiên liên tiếp 2 chiếc.',
        'Không hoàn lại (phụ thuộc): P(cả 2 lỗi) = (2/10) × (1/9) = 2/90 = 1/45 ≈ 2,22%.',
        'Có hoàn lại (độc lập): P(cả 2 lỗi) = (2/10) × (2/10) = 4/100 = 4,00%.',
        'Kết luận: Lấy không hoàn lại làm mẫu số và xác suất lần 2 thay đổi, không được nhân (2/10)².'
      ]
    }
  },
  'ch01-total-prob-bridge': {
    whyItMatters: 'Khi một sự cố đến từ nhiều dây chuyền hoặc nhiều phân khúc người dùng, công thức xác suất đầy đủ tính trung bình có trọng số chính xác.',
    memoryAnchor: 'Chia nhỏ Ω thành phân hoạch Bᵢ, nhân dọc nhánh rồi cộng ngang.',
    teachBackPrompt: 'Trình bày 2 điều kiện để {B₁, B₂, ..., Bₖ} là một phân hoạch hợp lệ của Ω và cách tính P(A).',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính tỷ lệ sản phẩm lỗi chung từ 2 dây chuyền sản xuất',
      steps: [
        'Dây chuyền A sản xuất 60% tổng lượng (tỷ lệ lỗi 2%); dây B sản xuất 40% (tỷ lệ lỗi 5%).',
        '{A, B} là phân hoạch của Ω vì xung khắc và 60% + 40% = 100%.',
        'Áp dụng xác suất đầy đủ: P(Lỗi) = 0,60 × 0,02 + 0,40 × 0,05 = 0,012 + 0,020 = 0,032.',
        'Tỷ lệ lỗi chung là 3,2% (không phải trung bình cộng thô (2% + 5%)/2 = 3,5%).'
      ]
    }
  },

  /* ==================== CHƯƠNG 2 (5 bài) ==================== */
  'ch02-bayes': {
    whyItMatters: 'Định lý Bayes ngăn bạn bị đánh lừa bởi bài kiểm tra có độ chính xác 99% khi bệnh hoặc gian lận rất hiếm (nghịch lý tỷ lệ nền).',
    memoryAnchor: 'Hậu nghiệm ∝ Tiên nghiệm × Khả năng; luôn kiểm tra tỷ lệ nền.',
    teachBackPrompt: 'Giải thích vì sao một bộ lọc có độ nhạy 95% vẫn có thể báo động giả nhiều hơn báo đúng khi tỷ lệ nền rất thấp.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Quy ngược từ lỗi về dây chuyền (tiếp nối Bài 1.8)',
      steps: [
        'Từ Bài 1.8: dây A chiếm 60% (lỗi 2%), dây B chiếm 40% (lỗi 5%), tổng P(Lỗi) = 0,032.',
        'Chọn ngẫu nhiên 1 sản phẩm bị lỗi, hỏi xác suất nó đến từ dây B: P(B | Lỗi).',
        'Tử số là nhánh (B và Lỗi): 0,40 × 0,05 = 0,020.',
        'P(B | Lỗi) = 0,020 / 0,032 = 0,625 (62,5%) — dù dây B chỉ làm 40% sản lượng.'
      ]
    }
  },
  'ch02-discrete': {
    whyItMatters: 'Biến ngẫu nhiên rời rạc biến các kết quả chữ (lỗi/đạt, số đơn hàng) thành con số có phân phối PMF và CDF để mô hình hóa.',
    memoryAnchor: 'PMF là xác suất tại từng điểm p(x); CDF là tổng tích lũy F(x) = P(X ≤ x).',
    teachBackPrompt: 'Phân biệt hàm khối PMF p(x) và hàm phân phối tích lũy CDF F(x) của biến ngẫu nhiên rời rạc.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Lập bảng PMF và CDF bậc thang cho số lỗi trên 1 trang in',
      steps: [
        'Gọi X là số lỗi in trên 1 trang với PMF: p(0) = 0,6; p(1) = 0,3; p(2) = 0,1.',
        'Kiểm tra hợp lệ: mọi p(x) ≥ 0 và 0,6 + 0,3 + 0,1 = 1,0.',
        'CDF tích lũy: F(0) = 0,6; F(1) = 0,6 + 0,3 = 0,9; F(2) = 1,0.',
        'Từ đó P(X ≤ 1) = F(1) = 0,9 và P(X ≥ 1) = 1 − p(0) = 0,4.'
      ]
    }
  },
  'ch02-continuous': {
    whyItMatters: 'Với đại lượng đo liên tục (thời gian, khối lượng, nhiệt độ), xác suất là diện tích trên một khoảng chứ không phải giá trị f(x) tại một điểm.',
    memoryAnchor: 'Liên tục: P(X = c) = 0; xác suất là diện tích ∫ f(x)dx trên khoảng.',
    teachBackPrompt: 'Giải thích vì sao hàm mật độ f(x) có thể lớn hơn 1 mà không vi phạm tiên đề xác suất.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính xác suất theo diện tích hình chữ nhật cho phân phối Đều Uniform(0, 4)',
      steps: [
        'Thời gian chờ thang máy X ~ Uniform(0, 4) phút ⇒ mật độ f(x) = 1/(4 − 0) = 0,25 trên [0, 4].',
        'Kiểm tra diện tích toàn miền: (4 − 0) × 0,25 = 1.',
        'Xác suất chờ từ 1 đến 3 phút: P(1 ≤ X ≤ 3) = (3 − 1) × 0,25 = 0,50 (50%).',
        'Xác suất chờ đúng tròn 2,0000... phút: P(X = 2) = 0 (độ rộng khoảng bằng 0).'
      ]
    }
  },
  'ch02-joint': {
    whyItMatters: 'Dữ liệu thực tế luôn có nhiều biến đo cùng lúc; phân phối đồng thời cho biết hai biến đi cùng nhau hay tách rời.',
    memoryAnchor: 'Cộng theo hàng/cột ra phân phối biên; độc lập khi mọi ô p(x,y) = p_X(x)p_Y(y).',
    teachBackPrompt: 'Giải thích cách tìm phân phối biên p_X(x) từ bảng đồng thời và cách kiểm tra hai BNN có độc lập không.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm tra độc lập từ bảng đồng thời lỗi phần cứng (X) và phần mềm (Y)',
      steps: [
        'Bảng xác suất đồng thời: p(0,0)=0,50; p(0,1)=0,20; p(1,0)=0,15; p(1,1)=0,15 (tổng = 1,00).',
        'Tính phân phối biên: p_X(1) = 0,15 + 0,15 = 0,30; p_Y(1) = 0,20 + 0,15 = 0,35.',
        'Tích hai biên tại (1,1): p_X(1)·p_Y(1) = 0,30 × 0,35 = 0,105.',
        'Vì p(1,1) = 0,15 ≠ 0,105 nên X và Y KHÔNG độc lập (có xu hướng lỗi đi kèm nhau).'
      ]
    }
  },
  'ch02-conditional-rv': {
    whyItMatters: 'Học máy có giám sát (dự đoán Y khi biết đặc trưng X) chính là ước lượng phân phối có điều kiện P(Y | X = x).',
    memoryAnchor: 'Cố định một hàng/cột X = x rồi chia từng ô cho tổng biên p_X(x).',
    teachBackPrompt: 'Giải thích vì sao tổng các xác suất có điều kiện Σ_y P(Y = y | X = x) luôn phải bằng 1.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính phân phối có điều kiện P(Y | X = 1) từ bảng lỗi thiết bị',
      steps: [
        'Dùng lại bảng Ví dụ 2 bài 2.4: khi X = 1, p(1,0) = 0,15 và p(1,1) = 0,15; biên p_X(1) = 0,30.',
        'P(Y = 1 | X = 1) = p(1,1) / p_X(1) = 0,15 / 0,30 = 0,50.',
        'P(Y = 0 | X = 1) = p(1,0) / p_X(1) = 0,15 / 0,30 = 0,50.',
        'Tổng 0,50 + 0,50 = 1,00; xác suất lỗi phần mềm tăng từ 35% (biên) lên 50% khi đã có lỗi phần cứng.'
      ]
    }
  },

  /* ==================== CHƯƠNG 3 (4 bài) ==================== */
  'ch03-expectation': {
    whyItMatters: 'Kỳ vọng E(X) là cơ sở định giá bảo hiểm, tính chi phí vận hành trung bình dài hạn và chọn phương án tối ưu dưới rủi ro.',
    memoryAnchor: 'E(X) là trọng tâm cân bằng theo xác suất, không cần là giá trị X có thể nhận.',
    teachBackPrompt: 'Giải thích vì sao E(X) của xúc xắc là 3,5 dù không mặt nào ghi 3,5 và cách dùng E(X) ra quyết định.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Định giá gói bảo hiểm giao hàng trễ bằng kỳ vọng E(C)',
      steps: [
        'Đơn hàng có 95% đúng hạn (chi phí đền bù = 0) và 5% trễ hạn (đền bù 200 nghìn đồng).',
        'Chi phí kỳ vọng mỗi đơn: E(C) = 0,95 × 0 + 0,05 × 200 = 10 nghìn đồng.',
        'Nếu sàn thu phí bảo hiểm 15 nghìn đồng/đơn, lợi nhuận kỳ vọng = 15 − 10 = +5 nghìn đồng/đơn.',
        'Lưu ý: E(C) = 10k chỉ đúng cho số lượng lớn đơn hàng, không phải số tiền xảy ra trên 1 đơn lẻ.'
      ]
    }
  },
  'ch03-variance': {
    whyItMatters: 'Hai chiến lược có cùng lợi nhuận kỳ vọng nhưng phương sai khác nhau mang mức rủi ro hoàn toàn khác nhau.',
    memoryAnchor: 'Var(X) = E(X²) − [E(X)]² (đơn vị bình phương); SD = √Var (cùng đơn vị X).',
    teachBackPrompt: 'Giải thích vì sao ta bình phương độ lệch (X − μ)² thay vì cộng trực tiếp (X − μ), và vì sao cần lấy căn ra σ.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính nhanh Var(X) và SD(X) bằng công thức E(X²) − [E(X)]²',
      steps: [
        'Cho sai số dự báo X ∈ {−2, 0, +2} với xác suất tương ứng {0,25; 0,50; 0,25}.',
        'Tính kỳ vọng: E(X) = (−2)(0,25) + 0(0,50) + 2(0,25) = 0.',
        'Tính E(X²) = (−2)²(0,25) + 0²(0,50) + 2²(0,25) = 1 + 0 + 1 = 2.',
        'Suy ra Var(X) = 2 − 0² = 2 và độ lệch chuẩn σ = √2 ≈ 1,414 (cùng đơn vị với X).'
      ]
    }
  },
  'ch03-linear-transform': {
    whyItMatters: 'Khi đổi đơn vị (°C sang °F, USD sang VND) hoặc cộng nhiều thành phần chi phí, ta tính ngay được trung bình và rủi ro mới mà không cần làm lại phân phối.',
    memoryAnchor: 'Cộng b dịch E(X), không đổi Var; nhân a kéo Var lên a² lần.',
    teachBackPrompt: 'Giải thích vì sao hằng số cộng b biến mất trong Var(aX + b) và vì sao a trở thành a².',
    secondWorkedExample: {
      title: 'Ví dụ 2: Chuyển đổi đơn vị nhiệt độ F = 1,8C + 32',
      steps: [
        'Nhiệt độ phòng máy C có trung bình E(C) = 25°C và độ lệch chuẩn SD(C) = 2°C (Var(C) = 4).',
        'Kỳ vọng theo độ F: E(F) = 1,8 × 25 + 32 = 77°F.',
        'Phương sai theo độ F: Var(F) = 1,8² × Var(C) = 3,24 × 4 = 12,96 (hằng số +32 không ảnh hưởng độ phân tán).',
        'Độ lệch chuẩn: SD(F) = |1,8| × 2 = 3,6°F.'
      ]
    }
  },
  'ch03-correlation': {
    whyItMatters: 'Hệ số tương quan ρ đo mức độ đi cùng tuyến tính giữa hai biến (dùng trong đa dạng hóa danh mục và chọn đặc trưng ML), nhưng không chứng minh quan hệ nhân quả.',
    memoryAnchor: 'ρ ∈ [−1, 1] không phụ thuộc đơn vị; ρ = 0 chỉ là không tuyến tính, không chắc độc lập.',
    teachBackPrompt: 'Phân biệt hiệp phương sai Cov(X,Y) với tương quan ρ, và nêu 1 ví dụ ρ = 0 nhưng X, Y vẫn phụ thuộc.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính hệ số tương quan ρ của hai cổ phiếu trong danh mục',
      steps: [
        'Cổ phiếu X có SD(X) = 0,10 (10%), cổ phiếu Y có SD(Y) = 0,20 (20%), Cov(X,Y) = −0,01.',
        'Áp dụng công thức chuẩn hóa: ρ = Cov(X,Y) / [SD(X)·SD(Y)].',
        'Thay số: ρ = −0,01 / (0,10 × 0,20) = −0,01 / 0,02 = −0,50.',
        'Ý nghĩa: Hai cổ phiếu biến động ngược chiều ở mức trung bình — kết hợp chúng giúp giảm phương sai danh mục.'
      ]
    }
  },

  /* ==================== CHƯƠNG 4 (4 bài) ==================== */
  'ch04-binomial': {
    whyItMatters: 'Phân phối Nhị thức B(n,p) là mô hình chuẩn để đếm số thành công/lỗi trong n thử nghiệm độc lập có cùng xác suất p.',
    memoryAnchor: 'B(n,p) cần 4 điều kiện BINS: Nhị phân, Độc lập, cố định n, cố định p.',
    teachBackPrompt: 'Nêu 4 điều kiện để một bài toán đếm được phép dùng Nhị thức B(n,p) và công thức E(X), Var(X).',
    secondWorkedExample: {
      title: 'Ví dụ 2: Đếm số người mua hàng trong 5 lượt truy cập độc lập B(5; 0,2)',
      steps: [
        'Mỗi lượt truy cập độc lập có xác suất mua p = 0,2; xét n = 5 lượt ⇒ X ~ B(5; 0,2).',
        'Xác suất có đúng 2 người mua: P(X = 2) = C(5,2) × 0,2² × 0,8³.',
        'Tính số: 10 × 0,04 × 0,512 = 0,2048 (20,48%).',
        'Kỳ vọng E(X) = 5 × 0,2 = 1 người; phương sai Var(X) = 5 × 0,2 × 0,8 = 0,8.'
      ]
    }
  },
  'ch04-hypergeometric': {
    whyItMatters: 'Khi kiểm tra chất lượng theo lô nhỏ không hoàn lại (n/N > 5%), xác suất thay đổi sau mỗi lần lấy nên phải dùng Siêu bội thay vì Nhị thức.',
    memoryAnchor: 'Không hoàn lại từ lô hữu hạn N → Siêu bội C(K,k)·C(N−K,n−k) / C(N,n).',
    teachBackPrompt: 'Giải thích khi nào bắt buộc dùng Siêu bội và khi nào được phép xấp xỉ bằng Nhị thức.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm tra lô 10 cảm biến (3 lỗi, 7 tốt) lấy không hoàn lại 3 chiếc',
      steps: [
        'Tham số: N = 10, K = 3 (lỗi), n = 3; tỷ lệ lấy mẫu n/N = 30% > 5% ⇒ dùng Siêu bội.',
        'Số cách chọn 3 chiếc bất kỳ: C(10, 3) = 120.',
        'Số cách chọn đúng 1 lỗi và 2 tốt: C(3, 1) × C(7, 2) = 3 × 21 = 63.',
        'P(X = 1) = 63 / 120 = 0,525 (52,5%).'
      ]
    }
  },
  'ch04-normal': {
    whyItMatters: 'Chuẩn hóa Z đưa mọi đại lượng phân phối Chuẩn về chung một thước đo để tra xác suất và so sánh giữa các thang điểm khác nhau.',
    memoryAnchor: 'Z = (X − μ)/σ cho biết X lệch khỏi trung bình bao nhiêu độ lệch chuẩn.',
    teachBackPrompt: 'Giải thích ý nghĩa trực quan của điểm Z = +1,5 và quy tắc 68–95–99,7.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Xếp hạng điểm thi bằng chuẩn hóa Z cho N(70, 10²)',
      steps: [
        'Điểm thi X ~ N(70, 10²), tức μ = 70 và σ = 10. Thí sinh đạt x = 85.',
        'Chuẩn hóa: Z = (85 − 70) / 10 = +1,5.',
        'Tra bảng chuẩn tắc: P(X ≤ 85) = Φ(1,5) ≈ 0,9332 (93,32%).',
        'Suy ra thí sinh thuộc nhóm trên cùng 1 − 0,9332 = 6,68%.'
      ]
    }
  },
  'ch04-select-model': {
    whyItMatters: 'Chọn đúng mô hình xác suất dựa trên cơ chế sinh dữ liệu (chứ không đoán theo mẹo “liên tục = Chuẩn”) giúp tránh sai lệch nghiêm trọng ở đuôi phân phối.',
    memoryAnchor: 'Chọn phân phối theo cơ chế sinh dữ liệu & giả định, không chọn theo mẹo ngắn.',
    teachBackPrompt: 'Giải thích vì sao biến liên tục không tự động là Chuẩn, và phân biệt khi nào dùng Nhị thức, Siêu bội, Poisson, Mũ.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Đối chiếu 3 tình huống chọn mô hình (Nhị thức vs Poisson vs Mũ)',
      steps: [
        'Tình huống A: 50 gói tin độc lập, mỗi gói có xác suất lỗi p cố định → Nhị thức B(50, p).',
        'Tình huống B: Số yêu cầu API đến trong 1 phút theo quá trình Poisson tốc độ không đổi λ = 6/phút → Poisson P(X=k) = e^{−6}·6^k/k!.',
        'Tình huống C: Thời gian chờ T giữa 2 yêu cầu liên tiếp của quá trình Poisson đó → Mũ Exp(λ=6), P(T > 0,5) = e^{−3} ≈ 4,98%.',
        'Chú ý: Nếu thời gian chờ nằm đều trên [0, 4] phút thì là Đều liên tục Uniform(0, 4), KHÔNG phải Chuẩn.'
      ]
    }
  },

  /* ==================== CHƯƠNG 5 (5 bài) ==================== */
  'ch05-sampling': {
    whyItMatters: 'Mẫu bị thiên lệch chọn mẫu (Selection Bias) sẽ cho kết quả sai hệ thống dù bạn tăng cỡ mẫu lên hàng trăm nghìn người.',
    memoryAnchor: 'Cỡ mẫu lớn không chữa được mẫu lệch; mẫu phân tầng đều phải nhân trọng số W_h.',
    teachBackPrompt: 'Giải thích sự khác nhau giữa sai số chọn mẫu ngẫu nhiên và thiên lệch chọn mẫu, kèm ví dụ phân tầng có trọng số.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Ước lượng phân tầng có trọng số vs trung bình thô (60% / 30% / 10%)',
      steps: [
        'Trường có 3 tầng: Năm 1 (W₁=60%, hài lòng 80%), Năm 2 (W₂=30%, hài lòng 60%), Năm 3 (W₃=10%, hài lòng 40%).',
        'Nếu lấy mẫu phân tầng đều (100 SV mỗi tầng) rồi lấy trung bình thô: (80% + 60% + 40%)/3 = 60% (BỊ LỆCH!).',
        'Ước lượng đúng phải nhân trọng số tầng W_h = N_h/N: p̂_st = 0,6(0,8) + 0,3(0,6) + 0,1(0,4).',
        'Kết quả: 0,48 + 0,18 + 0,04 = 0,70 (70%) — phản ánh đúng tỷ lệ thật của toàn trường.'
      ]
    }
  },
  'ch05-descriptive': {
    whyItMatters: 'Biết khi nào dùng trung bình vs trung vị và vì sao phương sai mẫu chia (n − 1) giúp tóm tắt dữ liệu không bị lệch bởi ngoại lai.',
    memoryAnchor: 'Có ngoại lai mạnh → xem thêm trung vị; phương sai mẫu chia (n − 1) để không chệch.',
    teachBackPrompt: 'Giải thích bằng lời vì sao mẫu chia (n − 1) thay vì n khi tính phương sai mẫu s².',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính s² với mẫu 4 gói cà phê {246, 248, 250, 256} g',
      steps: [
        'Trung bình mẫu: x̄ = (246 + 248 + 250 + 256) / 4 = 250 g.',
        'Tổng bình phương độ lệch: (−4)² + (−2)² + 0² + 6² = 16 + 4 + 0 + 36 = 56.',
        'Phương sai mẫu không chệch (df = n − 1 = 3): s² = 56 / 3 ≈ 18,67 ⇒ s ≈ 4,32 g.',
        'Nếu chia cho n = 4 sẽ ra 14,0 (ước lượng thấp có hệ thống vì đã dùng x̄ ước lượng μ).'
      ]
    }
  },
  'ch05-clt': {
    whyItMatters: 'Định lý Giới hạn Trung tâm (CLT) là cầu nối giúp ta suy luận về trung bình tổng thể ngay cả khi dữ liệu gốc bị lệch.',
    memoryAnchor: 'X̄ tập trung quanh μ với SE = σ/√n và tiến dần về Chuẩn khi n đủ lớn.',
    teachBackPrompt: 'Phân biệt độ lệch chuẩn tổng thể σ với sai số chuẩn SE = σ/√n, và nêu điều kiện để áp dụng CLT.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Áp dụng CLT cho thời gian xử lý đơn hàng lệch phải (μ = 12, σ = 6, n = 36)',
      steps: [
        'Thời gian xử lý đơn lẻ bị lệch phải với μ = 12 phút, σ = 6 phút. Lấy mẫu độc lập n = 36.',
        'Theo CLT: X̄ ≈ N(12, SE²) với SE = σ/√n = 6 / √36 = 1 phút.',
        'Tính P(X̄ > 14): Z = (14 − 12) / 1 = +2,0.',
        'P(X̄ > 14) ≈ P(Z > 2) ≈ 0,0228 (2,28%).'
      ]
    }
  },
  'ch05-difference': {
    whyItMatters: 'Chọn đúng mô hình độc lập hay ghép cặp quyết định sai số chuẩn SE lớn hay nhỏ và khả năng phát hiện khác biệt thật.',
    memoryAnchor: 'Độc lập: cộng phương sai SE = √(s₁²/n₁ + s₂²/n₂); Ghép cặp: trừ trước rồi tính trên D.',
    teachBackPrompt: 'Giải thích khi nào hai mẫu là ghép cặp và vì sao thiết kế ghép cặp thường cho SE nhỏ hơn thiết kế độc lập.',
    secondWorkedExample: {
      title: 'Ví dụ 2: So sánh SE khi đo 2 thuật toán độc lập vs ghép cặp trên cùng 25 ảnh',
      steps: [
        'Hai tập độc lập (n₁ = n₂ = 25, s₁ = 4s, s₂ = 3s): SE = √(16/25 + 9/25) = √1 = 1,00 giây.',
        'Ghép cặp trên cùng 25 ảnh (độ lệch chuẩn của hiệu s_D = 1,5s): SE(D̄) = 1,5 / √25 = 0,30 giây.',
        'SE ghép cặp nhỏ hơn hơn 3 lần vì loại bỏ được độ biến thiên giữa các ảnh dễ và ảnh khó.',
        'Tuyệt đối không gộp mẫu ghép cặp như hai mẫu độc lập.'
      ]
    }
  },
  'ch05-chi-square': {
    whyItMatters: 'Phân phối Chi bình phương χ²(n−1) mô tả biến thiên của phương sai mẫu S², là nền tảng để kiểm soát độ ổn định chất lượng dây chuyền.',
    memoryAnchor: 'χ² = (n − 1)S²/σ² > 0, lệch phải, kỳ vọng bằng bậc tự do df = n − 1.',
    teachBackPrompt: 'Giải thích vì sao χ² luôn không âm, có hình dạng lệch phải và điều kiện chuẩn của tổng thể quan trọng thế nào.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính thống kê χ² đánh giá độ ổn định phương sai (n = 10)',
      steps: [
        'Tiêu chuẩn thiết kế yêu cầu σ² = 4 (tổng thể xấp xỉ Chuẩn). Đo mẫu n = 10 thu được s² = 6.',
        'Bậc tự do df = n − 1 = 9.',
        'Tính thống kê: χ² = (9 × 6) / 4 = 13,5.',
        'Giá trị 13,5 lớn hơn trung bình kỳ vọng df = 9 nhưng vẫn nhỏ hơn ngưỡng tới hạn phải χ²_{0,05; 9} ≈ 16,92.'
      ]
    }
  },

  /* ==================== CHƯƠNG 6 (5 bài) ==================== */
  'ch06-point-estimate': {
    whyItMatters: 'Một con số ước lượng điểm duy nhất (như 85%) che giấu độ bất định của mẫu nhỏ; luôn phải đi kèm cỡ mẫu và sai số chuẩn SE.',
    memoryAnchor: 'Ước lượng điểm thay đổi theo mẫu; luôn báo cáo kèm SE và cỡ mẫu n.',
    teachBackPrompt: 'Giải thích vì sao báo cáo “mô hình đạt 85% trên 20 ảnh” chưa đủ tin cậy nếu thiếu SE hoặc khoảng tin cậy.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Ước lượng độ chính xác mô hình AI trên 20 ảnh (17/20 = 85%)',
      steps: [
        'Mô hình phân loại đúng 17 trên 20 ảnh kiểm thử độc lập ⇒ ước lượng điểm p̂ = 17/20 = 0,85 (85%).',
        'Sai số chuẩn ước lượng: SE = √(0,85 × 0,15 / 20) ≈ 0,0798 (~8,0 điểm phần trăm).',
        'Nếu giữ nguyên tổng thể (cùng σ²) và tăng cỡ mẫu độc lập từ n = 20 lên n = 80, SE giảm đúng √(80/20) = 2 lần.',
        'Lưu ý: KTC đối xứng (ước lượng ± giá trị tới hạn × SE) chỉ là một dạng phổ biến; nhiều tham số (như phương sai hay Wilson) có KTC bất đối xứng.'
      ]
    }
  },
  'ch06-mean-ci': {
    whyItMatters: 'Khoảng tin cậy 95% cho biết miền giá trị hợp lý của trung bình tổng thể μ, giúp ra quyết định sản xuất đáng tin cậy hơn một con số đơn lẻ.',
    memoryAnchor: 'Chưa biết σ → dùng Student t(n−1); 95% là độ tin cậy của quy trình tạo khoảng.',
    teachBackPrompt: 'Giải thích sự khác nhau giữa phát biểu đúng và sai về “khoảng tin cậy 95%” và khi nào dùng t thay vì Z.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Lập KTC 95% cho thời gian phản hồi trung bình (n = 25, chưa biết σ)',
      steps: [
        'Đo 25 phiên độc lập: x̄ = 120 ms, s = 10 ms ⇒ SE = 10 / √25 = 2 ms.',
        'Vì chưa biết σ, dùng phân phối t với df = 25 − 1 = 24 ⇒ t_{0,025; 24} ≈ 2,064.',
        'Sai số biên: e = 2,064 × 2 = 4,13 ms.',
        'KTC 95% cho μ là [115,87; 124,13] ms.'
      ]
    }
  },
  'ch06-proportion-ci': {
    whyItMatters: 'Ước lượng tỷ lệ lỗi hay tỷ lệ chuyển đổi rất hay gặp cỡ mẫu nhỏ hoặc p̂ sát 0/1 — nơi công thức Wald sụp đổ và cần Wilson score.',
    memoryAnchor: 'Kiểm tra x ≥ 5 và n−x ≥ 5 trước khi dùng Wald; mẫu nhỏ/biên dùng Wilson.',
    teachBackPrompt: 'Giải thích vì sao KTC Wald bị hỏng tại x = 0, n = 10 và KTC Wilson khắc phục điều đó như thế nào.',
    secondWorkedExample: {
      title: 'Ví dụ 2: So sánh Wald vs Wilson tại biên x = 0, n = 10 (95%, z = 1,96)',
      steps: [
        'Kiểm tra 10 sản phẩm không thấy lỗi nào (x = 0, n = 10 ⇒ p̂ = 0).',
        'Wald: SE = √(0·1/10) = 0 ⇒ KTC Wald = [0; 0] — kết luận phi lý rằng tỷ lệ lỗi chắc chắn bằng 0!',
        'Wilson score: tâm = (0 + 1,96²/20) / (1 + 1,96²/10) ≈ 0,1388; bán kính ≈ 0,1388.',
        'KTC Wilson 95% = [0; 0,2775] — phản ánh trung thực rằng tỷ lệ lỗi thực tế vẫn có thể lên tới ~27,8%.'
      ]
    }
  },
  'ch06-difference-ci': {
    whyItMatters: 'KTC cho hiệu hai trung bình/tỷ lệ không chỉ cho biết có khác biệt hay không (chứa 0?) mà còn đo độ lớn thực tế của khác biệt.',
    memoryAnchor: 'KTC hiệu không chứa 0 ⇒ khác biệt có ý nghĩa thống kê; độ lớn của Δ cho biết có đáng làm không; độ rộng cho biết ước lượng chính xác đến đâu.',
    teachBackPrompt: 'Giải thích cách đọc ý nghĩa của con số 0 nằm trong hay ngoài khoảng tin cậy cho hiệu (p₂ − p₁).',
    secondWorkedExample: {
      title: 'Ví dụ 2: KTC 95% cho hiệu tỷ lệ click giữa giao diện B và A',
      steps: [
        'Nhóm A: 50/200 (25%); Nhóm B: 70/200 (35%) ⇒ hiệu điểm Δ = +10% (+0,10).',
        'Sai số chuẩn hiệu: SE = √(0,25×0,75/200 + 0,35×0,65/200) ≈ 0,0456.',
        'KTC 95% = 0,10 ± 1,96 × 0,0456 = [0,0107; 0,1893] (tức [+1,07%; +18,93%]).',
        'Vì cả khoảng đều > 0 (không chứa 0), B vượt trội hơn A có ý nghĩa thống kê ở mức 5%.'
      ]
    }
  },
  'ch06-sample-size': {
    whyItMatters: 'Tính trước cỡ mẫu tối thiểu n giúp khảo sát hoặc thí nghiệm A/B đạt sai số biên mong muốn mà không lãng phí ngân sách.',
    memoryAnchor: 'Muốn giảm sai số biên e đi 2 lần phải tăng cỡ mẫu n lên 4 lần; luôn làm tròn lên ⌈n⌉.',
    teachBackPrompt: 'Giải thích vì sao n tỷ lệ nghịch với e² và vì sao chọn p = 0,5 là phương án an toàn nhất khi chưa biết p.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính cỡ mẫu tối thiểu ước lượng tỷ lệ hài lòng (95%, e = 4%)',
      steps: [
        'Yêu cầu: độ tin cậy 95% (z* = 1,96), sai số biên e = 0,04, chưa biết p ⇒ dùng p = 0,5 (p(1−p) lớn nhất = 0,25).',
        'Áp dụng công thức: n ≥ (1,96² × 0,25) / 0,04² = 0,9604 / 0,0016 = 600,25.',
        'Luôn làm tròn LÊN để đảm bảo sai số không vượt 4%: n = 601 người.',
        'Nếu làm tròn xuống 600, sai số biên thực tế sẽ nhỉnh hơn 4%.'
      ]
    }
  },

  /* ==================== CHƯƠNG 7 (5 bài) ==================== */
  'ch07-hypothesis-logic': {
    whyItMatters: 'Hiểu đúng p-value và sai lầm loại I/II giúp bạn không đọc nhầm “p = 0,03 nghĩa là H₀ đúng 3%” hay nhầm “chưa bác bỏ” thành “H₀ đúng”.',
    memoryAnchor: 'p-value là P(dữ liệu cực đoan ≥ quan sát | H₀ đúng), KHÔNG phải P(H₀ đúng).',
    teachBackPrompt: 'Phân biệt sai lầm loại I (α) với sai lầm loại II (β) và giải thích vì sao p-value không phải xác suất H₀ đúng.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Mức ý nghĩa α là cận trên của sai lầm loại I (kiểm định rời rạc n = 5)',
      steps: [
        'Tung đồng xu 5 lần kiểm định H₀: p = 0,5 vs H₁: p > 0,5 ở mức danh nghĩa α = 0,05.',
        'Dưới H₀, xác suất cực đoan nhất là P(X = 5 | p = 0,5) = (0,5)⁵ = 1/32 = 0,03125.',
        'Nếu mở rộng miền bác bỏ sang X ≥ 4 thì P(X ≥ 4) = 6/32 = 0,1875 > 0,05 (vi phạm α).',
        'Vậy xác suất sai lầm loại I thực tế là 0,03125 ≤ 0,05 — α là CẬN TRÊN, còn β phụ thuộc vào một giá trị p₁ cụ thể trong H₁.'
      ]
    }
  },
  'ch07-one-mean': {
    whyItMatters: 'Kiểm định một trung bình giúp xác minh xem dây chuyền sản xuất hay thời gian phản hồi hệ thống có vi phạm cam kết SLA hay không.',
    memoryAnchor: 't = (x̄ − μ₀)/(s/√n), df = n − 1; đối chiếu chiều H₁ trước khi đọc p-value.',
    teachBackPrompt: 'Trình bày 5 bước kiểm định một trung bình khi chưa biết σ và cách xác định bài toán 1 phía hay 2 phía.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm định thời gian tải trang SLA (H₀: μ = 2,0 s vs H₁: μ > 2,0 s)',
      steps: [
        'Đo n = 25 lượt tải trang độc lập: x̄ = 2,24 s, s = 0,50 s ⇒ SE = 0,50 / √25 = 0,10 s.',
        'Thống kê kiểm định: t = (2,24 − 2,00) / 0,10 = 2,40 với df = 24.',
        'Ngưỡng tới hạn 1 phía phải ở α = 0,05 là t_{0,05; 24} ≈ 1,711 (p-value ≈ 0,012).',
        'Vì t = 2,40 > 1,711 (p < 0,05), bác bỏ H₀: có bằng chứng thời gian tải vượt SLA 2,0 s.'
      ]
    }
  },
  'ch07-two-means': {
    whyItMatters: 'So sánh hiệu quả trước–sau trên cùng người dùng (ghép cặp) hay giữa hai nhóm độc lập (Welch t) đòi hỏi đúng công thức SE và bậc tự do.',
    memoryAnchor: 'Cùng đối tượng trước–sau → t ghép cặp trên D; hai nhóm tách biệt → Welch t.',
    teachBackPrompt: 'Giải thích vì sao phải kiểm tra xem dữ liệu có ghép cặp không trước khi chạy kiểm định hai trung bình.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm định t ghép cặp điểm trước–sau của 9 sinh viên',
      steps: [
        'Tính hiệu Dᵢ = Sau − Trước cho từng sinh viên: d̄ = +1,2 điểm, s_D = 1,5 điểm (n = 9, df = 8).',
        'Sai số chuẩn hiệu: SE(D̄) = 1,5 / √9 = 0,5 điểm.',
        'Thống kê kiểm định H₀: μ_D = 0 vs H₁: μ_D > 0 là t = 1,2 / 0,5 = 2,40.',
        'Vì t = 2,40 > t_{0,05; 8} ≈ 1,860, bác bỏ H₀: điểm trung bình tăng có ý nghĩa ở mức 5%.'
      ]
    }
  },
  'ch07-one-proportion': {
    whyItMatters: 'Kiểm định tỷ lệ dùng để kiểm chứng cam kết tỷ lệ lỗi tối đa hoặc tỷ lệ đạt chuẩn — với lỗi kinh điển là dùng p̂ thay vì p₀ ở mẫu số SE.',
    memoryAnchor: 'Kiểm định tỷ lệ dùng SE₀ = √(p₀(1−p₀)/n) theo H₀, không dùng p̂.',
    teachBackPrompt: 'Giải thích vì sao mẫu số của Z-test một tỷ lệ dùng p₀ còn khoảng tin cậy lại dùng p̂.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm định tỷ lệ sản phẩm lỗi H₀: p = 0,10 vs H₁: p > 0,10 (n = 100)',
      steps: [
        'Quan sát x = 16 lỗi trong n = 100 sản phẩm ⇒ p̂ = 0,16.',
        'Tính SE dưới giả thuyết H₀ (p₀ = 0,10): SE₀ = √(0,10 × 0,90 / 100) = 0,03.',
        'Thống kê Z = (0,16 − 0,10) / 0,03 = 2,00.',
        'p-value (1 phía phải) = P(Z ≥ 2,00) ≈ 0,0228 < 0,05 ⇒ bác bỏ H₀.'
      ]
    }
  },
  'ch07-ab': {
    whyItMatters: 'Thử nghiệm A/B trực tuyến quyết định ra mắt tính năng sản phẩm; cần gộp p_pool khi kiểm định H₀: p₁ = p₂ và tránh dừng sớm theo cảm tính.',
    memoryAnchor: 'H₀: p₁ = p₂ → dùng p_pool cho Z-test; luôn đối chiếu cả p-value lẫn độ lớn Δ.',
    teachBackPrompt: 'Giải thích vì sao kiểm định A/B dùng tỷ lệ gộp p_pool và phân biệt ý nghĩa thống kê với ý nghĩa thực tiễn.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Đánh giá A/B test trang đăng ký (A: 30/300 vs B: 45/300)',
      steps: [
        'p̂_A = 0,10; p̂_B = 0,15 ⇒ chênh lệch Δ = +0,05 (+5 điểm phần trăm).',
        'Tỷ lệ gộp dưới H₀: p_pool = (30 + 45) / (300 + 300) = 75/600 = 0,125.',
        'SE_pool = √(0,125 × 0,875 × (1/300 + 1/300)) ≈ 0,0270 ⇒ Z = 0,05 / 0,0270 ≈ 1,852.',
        'p-value (2 phía) ≈ 0,064 > 0,05 ⇒ chưa đủ bằng chứng bác bỏ H₀ ở mức 5% (cần thêm mẫu nếu muốn kiểm chứng Δ = 5%).'
      ]
    }
  },

  /* ==================== CHƯƠNG 8 (6 bài) ==================== */
  'ch08-scatter': {
    whyItMatters: 'Vẽ biểu đồ phân tán trước khi khớp đường thẳng ngăn bạn áp dụng hồi quy tuyến tính lên dữ liệu cong hoặc bị 1 điểm ngoại lai bẻ lệch.',
    memoryAnchor: 'Luôn vẽ Scatter trước khi tính r hay OLS — nhìn hình dạng, xu hướng, ngoại lai.',
    teachBackPrompt: 'Giải thích vì sao hệ số tương quan r = 0 không có nghĩa là X và Y không có mối liên hệ nào.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Bẫy quan hệ parabol y = x² trên x ∈ {−2, −1, 0, 1, 2}',
      steps: [
        'Dữ liệu (x, y): (−2, 4), (−1, 1), (0, 0), (1, 1), (2, 4).',
        'Ta có x̄ = 0 và Σ(xᵢ − x̄)(yᵢ − ȳ) = (−2)(2) + (−1)(−1) + 0 + (1)(−1) + (2)(2) = 0.',
        'Hệ số tương quan tuyến tính r = 0 dù y phụ thuộc hoàn toàn vào x theo hàm bậc hai!',
        'Bài học: Luôn kiểm tra biểu đồ phân tán trước khi kết luận không có quan hệ.'
      ]
    }
  },
  'ch08-ols': {
    whyItMatters: 'Bình phương tối thiểu (OLS) tìm đường thẳng duy nhất (khi S_{xx} > 0) tối thiểu hóa tổng bình phương sai số thẳng đứng SSE.',
    memoryAnchor: 'OLS tối thiểu hóa SSE = Σ(yᵢ − ŷᵢ)²; nghiệm duy nhất khi S_{xx} > 0.',
    teachBackPrompt: 'Giải thích vì sao OLS tối thiểu hóa Σeᵢ² thay vì Σeᵢ và điều kiện S_{xx} > 0 có ý nghĩa hình học gì.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Kiểm tra trực tiếp vì sao Σeᵢ = 0 chưa đủ để chọn đường thẳng tốt nhất',
      steps: [
        'Với 4 điểm (1,2), (2,4), (3,5), (4,7): trung bình x̄ = 2,5, ȳ = 4,5.',
        'Đường ngang ŷ = 4,5 cũng có tổng phần dư Σeᵢ = (−2,5) + (−0,5) + 0,5 + 2,5 = 0, nhưng SSE = 13,0 rất lớn.',
        'Nghiệm OLS (vì S_{xx} = 5 > 0) cho b₁ = 8/5 = 1,6; b₀ = 4,5 − 1,6(2,5) = 0,5 ⇒ ŷ = 0,5 + 1,6x.',
        'Tại đường OLS, Σeᵢ = 0 đồng thời SSE giảm mạnh xuống chỉ còn 0,20.'
      ]
    }
  },
  'ch08-diagnostics': {
    whyItMatters: 'R² cao không đảm bảo mô hình tuyến tính là đúng; biểu đồ phần dư và phương sai s² = SSE/(n−2) giúp phát hiện đường cong sót lại hoặc phương sai không đều.',
    memoryAnchor: 'Kiểm tra đồ thị phần dư (ngẫu nhiên quanh 0); s² chia (n − 2) vì ước lượng 2 tham số.',
    teachBackPrompt: 'Giải thích vì sao s² trong hồi quy đơn chia cho (n − 2) và R² cao một mình có đủ khẳng định mô hình tốt không.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tính R² và sai số chuẩn hồi quy s từ bảng phân rã SST và SSE',
      steps: [
        'Một mô hình hồi quy đơn trên n = 12 điểm dữ liệu có SST = 100 và SSE = 19.',
        'Hệ số xác định: R² = 1 − SSE/SST = 1 − 19/100 = 0,81 (81% biến thiên của y được mô hình giải thích).',
        'Bậc tự do phần dư: df = n − 2 = 10 (mất 2 bậc cho b₀ và b₁).',
        'Phương sai phần dư: s² = 19 / 10 = 1,90 ⇒ sai số chuẩn hồi quy s = √1,90 ≈ 1,38.'
      ]
    }
  },
  'ch08-transform': {
    whyItMatters: 'Nhiều quy luật tăng trưởng (độ trễ hệ thống, số lượng tế bào, tải mạng) có dạng hàm mũ hoặc lũy thừa; biến đổi log đưa chúng về đường thẳng để dùng OLS.',
    memoryAnchor: 'Biến đổi log tuyến tính hóa đường cong, rồi biến đổi ngược lại về đơn vị gốc.',
    teachBackPrompt: 'Trình bày cách đưa hàm mũ y = a·e^{bx} về dạng tuyến tính và lưu ý khi diễn giải sai số sau khi lấy log.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Tuyến tính hóa mô hình độ trễ hàm mũ y = 2·e^{0,5x}',
      steps: [
        'Lấy log tự nhiên hai vế: ln(y) = ln(2) + 0,5x ≈ 0,693 + 0,5x.',
        'Đặt Y* = ln(y): bài toán trở thành hồi quy tuyến tính Y* = B₀ + B₁x với B₀ ≈ 0,693, B₁ = 0,5.',
        'Tại x = 4: Ŷ* = 0,693 + 0,5(4) = 2,693.',
        'Biến đổi ngược về đơn vị gốc: ŷ = e^{2,693} ≈ 14,78.'
      ]
    }
  },
  'ch08-coefficient-inference': {
    whyItMatters: 'Kiểm định H₀: β₁ = 0 kiểm tra xem xu hướng tuyến tính quan sát được trên mẫu là thật hay chỉ do nhiễu ngẫu nhiên.',
    memoryAnchor: 't = b₁ / SE(b₁) theo t(n − 2); KTC cho β₁ không chứa 0 ⇔ bác bỏ H₀: β₁ = 0.',
    teachBackPrompt: 'Giải thích ý nghĩa của giả thuyết H₀: β₁ = 0 và vì sao bậc tự do của kiểm định độ dốc là n − 2.',
    secondWorkedExample: {
      title: 'Ví dụ 2: Lập KTC 95% và kiểm định cho hệ số góc β₁ (n = 22)',
      steps: [
        'Từ n = 22 điểm dữ liệu (df = 20), ước lượng được b₁ = 1,80 với SE(b₁) = 0,45.',
        'Thống kê kiểm định H₀: β₁ = 0: t = 1,80 / 0,45 = 4,00.',
        'Với t_{0,025; 20} ≈ 2,086, KTC 95% cho β₁ = 1,80 ± 2,086 × 0,45 = [0,86; 2,74].',
        'Vì khoảng không chứa 0 (và |t| = 4,00 > 2,086), độ dốc khác 0 có ý nghĩa thống kê ở mức 5%.'
      ]
    }
  },
  'ch08-intervals': {
    whyItMatters: 'Nhầm khoảng tin cậy cho giá trị trung bình (CI) với khoảng dự đoán cho một cá thể mới (PI) khiến dự báo rủi ro bị hẹp quá mức nguy hiểm.',
    memoryAnchor: 'PI cho 1 cá thể luôn rộng hơn CI cho trung bình vì cộng thêm nhiễu cá thể (+1 trong căn).',
    teachBackPrompt: 'Giải thích vì sao PI luôn rộng hơn CI tại cùng một x₀ và vì sao cả hai đều phình rộng khi x₀ xa x̄ (ngoại suy).',
    secondWorkedExample: {
      title: 'Ví dụ 2: So sánh CI 95% và PI 95% tại tâm x₀ = x̄ (n = 16, s = 4, ŷ = 50)',
      steps: [
        'Với n = 16, df = 14, t_{0,025; 14} ≈ 2,145. Tại x₀ = x̄, thành phần (x₀ − x̄)²/S_{xx} = 0.',
        'CI 95% cho trung bình E(Y | x₀): SE_mean = s/√n = 4/4 = 1,0 ⇒ 50 ± 2,145(1) = [47,86; 52,14].',
        'PI 95% cho 1 cá thể mới: SE_pred = s√(1 + 1/n) = 4√(17/16) ≈ 4,123 ⇒ 50 ± 2,145(4,123) = [41,16; 58,84].',
        'PI rộng hơn CI hơn 4 lần vì còn phải gánh thêm độ phân tán ngẫu nhiên của riêng cá thể mới.'
      ]
    }
  }
};
