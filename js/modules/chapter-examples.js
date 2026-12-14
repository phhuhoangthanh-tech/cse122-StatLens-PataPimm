/**
 * Thư viện ví dụ thực tế bổ trợ cho 8 chương giáo trình StatLens.
 * Kết hợp cùng ch.example (giáo trình / giảng viên chỉnh sửa) và tương thích ngược
 * ngay cả khi trình duyệt đang giữ bản cache LocalStorage cũ (statlens_db_v3).
 */

export const CHAPTER_REAL_EXAMPLES = {
  1: [
    {
      tag: 'Công nghệ & Email',
      title: 'Bộ lọc Email Spam trong hộp thư sinh viên',
      problem: 'Trong 1.000 email gửi tới hộp thư trường, có 200 email quảng cáo/spam (P(A) = 0,20), 150 email chứa đường link rút gọn (P(B) = 0,15), và 120 email vừa là spam vừa chứa link rút gọn (P(AB) = 0,12). Nếu thấy một email có link rút gọn, xác suất nó là spam lên tới P(A|B) = 0,12 / 0,15 = 80%.',
      why: 'Giúp hiểu bản chất xác suất có điều kiện P(A|B): khi đã biết dấu hiệu B xảy ra, không gian mẫu thu hẹp lại từ 1.000 xuống chỉ còn 150 email có link.'
    },
    {
      tag: 'Hệ thống & Độ tin cậy',
      title: 'Dự phòng 2 server đăng ký tín chỉ độc lập',
      problem: 'Giờ cao điểm đăng ký học phần, mỗi máy chủ có xác suất quá tải độc lập là 0,10. Nếu ghép song song 2 máy chủ độc lập, hệ thống chỉ sập khi cả hai cùng quá tải: P(sập) = 0,10 × 0,10 = 0,01 (1%), tức độ sẵn sàng tăng từ 90% lên 99%.',
      why: 'Minh họa quy tắc nhân cho biến cố độc lập và cách dùng biến cố đối P(ít nhất 1 máy chạy) = 1 − P(cả 2 cùng sập).'
    },
    {
      tag: 'Bảo mật & Quy tắc đếm',
      title: 'Độ mạnh của mã OTP 6 chữ số so với mật khẩu không lặp',
      problem: 'Mã OTP ngân hàng gồm 6 chữ số có thể lặp lại có 10⁶ = 1.000.000 khả năng (quy tắc nhân có hoàn lại), trong khi chọn 6 chữ số đôi một khác nhau chỉ có A(10, 6) = 151.200 mã (chỉnh hợp vì thứ tự chữ số tạo ra mã khác nhau).',
      why: 'Phân biệt rõ khi nào thứ tự quan trọng (chỉnh hợp / quy tắc nhân) và khi nào không quan trọng (tổ hợp — ví dụ chọn 3 bạn vào nhóm đồ án).'
    }
  ],
  2: [
    {
      tag: 'Y tế & Sàng lọc (Bayes)',
      title: 'Nghịch lý dương tính giả khi xét nghiệm bệnh hiếm',
      problem: 'Một căn bệnh hiếm chỉ gặp ở 1% dân số. Xét nghiệm có độ nhạy 99% (bệnh thật → báo dương 99%), nhưng có 5% dương tính giả ở người khỏe. Nếu một người nhận kết quả Dương tính, xác suất thật sự mắc bệnh theo Bayes chỉ là (0,01×0,99) / (0,01×0,99 + 0,99×0,05) ≈ 16,7%!',
      why: 'Cho thấy vì sao không được đánh đồng P(Dương | Bệnh) = 99% với P(Bệnh | Dương): nhóm người khỏe chiếm tới 99% nên 5% dương giả tạo ra số ca báo nhầm áp đảo số ca bệnh thật.'
    },
    {
      tag: 'Đời sống sinh viên',
      title: 'Thời gian chờ xe buýt Làng Đại học (BNN liên tục)',
      problem: 'Xe buýt chạy đều mỗi 10 phút, sinh viên ra trạm ngẫu nhiên nên thời gian chờ X liên tục trên [0; 10] với mật độ f(x) = 1/10. Xác suất chờ đúng 3 phút 00 giây là P(X = 3) = 0, nhưng xác suất chờ từ 2 đến 5 phút là diện tích (5 − 2) × 1/10 = 30%.',
      why: 'Giải thích trực quan vì sao biến liên tục tính xác suất bằng diện tích trên một khoảng ∫f(x)dx chứ không phải tại một điểm lẻ.'
    },
    {
      tag: 'Học tập & Dữ liệu 2 chiều',
      title: 'Phân phối đồng thời: Số buổi đi học (X) và Điểm bài tập (Y)',
      problem: 'Lập bảng tần suất chung f(x, y) của 200 sinh viên theo số buổi vắng X và mức điểm Y. Cộng theo từng hàng cho phân phối biên g(x) của riêng việc đi học; nhưng xét riêng hàng "vắng 0 buổi" sẽ ra phân phối có điều kiện f(y | x = 0) với tỷ lệ điểm A cao vượt trội.',
      why: 'Thấy rõ hai biến X và Y phụ thuộc thống kê vì f(x, y) ≠ g(x)·h(y): biết X làm thay đổi phân phối dự đoán của Y.'
    }
  ],
  3: [
    {
      tag: 'Tài chính & Quản trị rủi ro',
      title: 'Cùng lợi nhuận kỳ vọng nhưng rủi ro (σ) hoàn toàn khác nhau',
      problem: 'Gửi tiết kiệm nhận chắc chắn 6%/năm (μ = 6%, σ = 0). Đầu tư cổ phiếu A có xác suất 50% lãi 26% và 50% lỗ 14%: kỳ vọng vẫn là E(X) = 0,5(26) + 0,5(−14) = 6%, nhưng độ lệch chuẩn σ = 20%!',
      why: 'Nếu chỉ nhìn kỳ vọng μ = E(X) sẽ bị đánh lừa rằng hai lựa chọn giống nhau; phương sai σ² và độ lệch chuẩn σ mới đo độ biến động / rủi ro thực tế.'
    },
    {
      tag: 'Chấm điểm & Biến đổi tuyến tính',
      title: 'Cộng điểm thưởng (+b) khác nhân hệ số (×a) như thế nào?',
      problem: 'Đề thi khó nên giảng viên cân nhắc: Cách 1 cộng đều 1 điểm cho cả lớp (Y = X + 1) → trung bình tăng 1 nhưng phương sai giữ nguyên σ²(Y) = σ²(X). Cách 2 nhân hệ số 1,2 (Y = 1,2X) → khoảng cách giỏi–yếu giãn rộng, phương sai tăng 1,2² = 1,44 lần!',
      why: 'Hiểu trọn bản chất công thức σ²(aX + b) = a²σ²(X): tịnh tiến (+b) không làm dữ liệu phân tán thêm, chỉ co giãn (×a) mới đổi độ phân tán.'
    },
    {
      tag: 'Kinh doanh & Tương quan',
      title: 'Nhiệt độ ngoài trời (X) với doanh số trà đá và áo khoác (Y)',
      problem: 'Những ngày nắng nóng X tăng thì số ly trà đá bán ra ở căng-tin tăng theo (ρ_XY ≈ +0,85, tương quan thuận mạnh), còn số áo khoác bán ra giảm (ρ_XY ≈ −0,78, tương quan nghịch). Dù đổi nhiệt độ từ °C sang °F, hệ số ρ_XY vẫn giữ nguyên không đổi.',
      why: 'Giải thích vì sao phải chuẩn hóa Covariance σ_XY bằng tích σ_X·σ_Y để được hệ số tương quan ρ ∈ [−1; 1] phi đơn vị.'
    }
  ],
  4: [
    {
      tag: 'Thi cử & Nhị thức',
      title: 'Khoanh bừa 10 câu trắc nghiệm: cơ hội qua môn là bao nhiêu?',
      problem: 'Đề 10 câu (4 lựa chọn → p = 0,25). Số câu đúng X ~ B(10; 0,25) có kỳ vọng chỉ np = 2,5 câu. Xác suất khoanh bừa đạt từ 5 câu trở lên P(X ≥ 5) chỉ khoảng 7,81% — thấp hơn nhiều so với cảm tính!',
      why: 'Áp dụng trực tiếp phân phối Nhị thức B(n, p) cho n phép thử Bernoulli độc lập có cùng xác suất thành công p.',
      toolHref: 'student-distribution-explorer.html',
      toolLabel: 'Thử ngay ở Phòng thí nghiệm phân phối'
    },
    {
      tag: 'Kiểm định lô hàng (Siêu bội)',
      title: 'Rút 5 laptop từ phòng máy 30 chiếc để kiểm tra lỗi',
      problem: 'Phòng Lab có N = 30 máy, trong đó k = 4 máy hỏng cổng USB. Kỹ thuật viên chọn ngẫu nhiên 5 máy một lúc (không hoàn lại) để kiểm tra. Vì mỗi lần rút làm tỷ lệ máy hỏng còn lại thay đổi đáng kể trên tổng thể nhỏ N = 30, phải dùng phân phối Siêu bội thay vì Nhị thức.',
      why: 'Khắc phục lỗi sai kinh điển Chương 4: nhầm lấy mẫu không hoàn lại trên lô nhỏ (Siêu bội) với lấy mẫu độc lập / lô rất lớn (Nhị thức).'
    },
    {
      tag: 'Vận hành & Phân phối Chuẩn / Poisson',
      title: 'Quy chuẩn chiều cao bàn ghế sinh viên & quá tải quầy pha chế',
      problem: 'Chiều cao nam sinh viên phân phối chuẩn N(168; 6²): thiết kế bàn ghế cho khoảng μ ± 2σ (156–180 cm) sẽ vừa vặn cho 95,45% sinh viên. Trong khi đó, số khách vào quán cà phê mỗi 10 phút (λ = 6) tuân theo Poisson để tính số nhân viên trực quầy.',
      why: 'Phân biệt rõ bài toán đo lường liên tục đối xứng (Chuẩn) với bài toán đếm số sự kiện trong một khoảng thời gian (Poisson).',
      toolHref: 'student-distribution-explorer.html',
      toolLabel: 'Kéo thử μ, σ và λ trên đồ thị'
    }
  ],
  5: [
    {
      tag: 'Khảo sát thực tế (CLT)',
      title: 'Khảo sát chi tiêu KTX: vì sao hỏi 36 bạn đã đại diện được hàng nghìn người?',
      problem: 'Chi tiêu cá nhân có độ lệch chuẩn σ = 1,2 triệu/tháng. Nếu hỏi 1 người bất kỳ, sai lệch rất lớn; nhưng lấy trung bình mẫu n = 36 sinh viên ngẫu nhiên, sai số chuẩn giảm còn σ/√n = 1,2 / √36 = 0,2 triệu, và X̄ xấp xỉ chuẩn nhờ Định lý Giới hạn Trung tâm.',
      why: 'Thấy rõ quy luật √n: cỡ mẫu tăng gấp 4 lần thì độ dao động của trung bình mẫu X̄ thu hẹp đi một nửa.',
      toolHref: 'student-stats-calculator.html?ds=ds-spending',
      toolLabel: 'Xem mẫu 20 SV KTX trên Máy tính'
    },
    {
      tag: 'Thu nhập & Thống kê mô tả',
      title: 'Lương khởi điểm ngành CNTT: Trung bình x̄ hay Trung vị (Median)?',
      problem: 'Khảo sát 9 sinh viên mới ra trường (triệu đồng): 8 bạn nhận 12–16 triệu, riêng 1 bạn làm remote nước ngoài nhận 95 triệu. Trung bình mẫu x̄ vọt lên ~23,1 triệu (gây ảo giác mặt bằng cao), trong khi Trung vị = 14 triệu phản ánh đúng sinh viên điển hình.',
      why: 'Hiểu khi nào dữ liệu có ngoại lai (outlier) hoặc lệch mạnh thì Trung vị đáng tin cậy hơn Trung bình x̄.'
    },
    {
      tag: 'Sản xuất & Phương sai mẫu',
      title: 'Kiểm soát độ đồng đều viên thuốc bằng thống kê χ²',
      problem: 'Một viên thuốc giảm đau không chỉ cần trung bình đúng 500 mg mà phương sai S² phải cực nhỏ để không viên nào quá liều. Từ mẫu n = 25 viên, kỹ sư dùng thống kê (n − 1)S²/σ² ~ χ²(24) để giám sát độ ổn định máy dập viên.',
      why: 'Giải thích vì sao bậc tự do là n − 1 = 24 (mất 1 bậc tự do do dùng x̄ ước lượng cho μ khi tính s²).'
    }
  ],
  6: [
    {
      tag: 'Hạ tầng học đường (Student t)',
      title: 'Đo tốc độ Wi-Fi thư viện trường qua n = 12 lần test',
      problem: 'Đo ngẫu nhiên 12 thời điểm trong ngày được trung bình x̄ = 84 Mbps, độ lệch chuẩn mẫu s = 14 Mbps. Vì chưa biết σ tổng thể và n = 12 < 30, ta dùng t(0,025; 11) = 2,201 → KTC 95% là 84 ± 2,201 × (14/√12) = [75,1; 92,9] Mbps.',
      why: 'Nếu dùng nhầm Z = 1,96 sẽ ra khoảng quá hẹp [76,1; 91,9], đánh giá thấp sự bất định khi mẫu nhỏ chưa biết σ.',
      toolHref: 'student-stats-calculator.html',
      toolLabel: 'Nhập số liệu tính KTC 7 bước'
    },
    {
      tag: 'Thiết kế khảo sát (Cỡ mẫu)',
      title: 'Cần phát bao nhiêu phiếu Google Form cho đề tài nghiên cứu khoa học?',
      problem: 'Nhóm sinh viên muốn ước lượng tỷ lệ sinh viên dùng AI hỗ trợ học tập với sai số tối đa e = ±4% (0,04) ở độ tin cậy 95% (z = 1,96). Khi chưa có khảo sát sơ bộ, dùng cận an toàn p̂q̂ ≤ 0,25 → n = 1,96² / (4 × 0,04²) = 600,25 ⇒ cần thu tối thiểu 601 phiếu!',
      why: 'Giải quyết câu hỏi thực tế nhất khi làm tiểu luận/NCKH: biết cách tính cỡ mẫu trước khi đi khảo sát và nhớ luôn làm tròn LÊN.'
    },
    {
      tag: 'Thương mại điện tử',
      title: 'So sánh tỷ lệ chuyển đổi mua hàng giữa 2 giao diện App',
      problem: 'Thử nghiệm giao diện mới trên n₁ = 400 người có 68 người đặt hàng (p̂₁ = 17%), giao diện cũ n₂ = 400 người có 48 người đặt (p̂₂ = 12%). Khoảng tin cậy 95% cho hiệu (p₁ − p₂) là [0,1%; 9,9%] toàn số dương → giao diện mới hiệu quả hơn thật sự.',
      why: 'Nhận biết ý nghĩa thực hành: khi khoảng tin cậy cho hiệu hai tham số không chứa số 0, sự chênh lệch có ý nghĩa thống kê.'
    }
  ],
  7: [
    {
      tag: 'Bảo vệ người tiêu dùng',
      title: 'Cân thử 16 gói cà phê định mức 250g: máy đóng thiếu hay chỉ là ngẫu nhiên?',
      problem: 'Mẫu 16 gói từ dây chuyền cho x̄ = 248,625g, s = 0,831g. Kiểm định một phía trái H₀: μ = 250 đối với H₁: μ < 250 cho thống kê t = −6,61 (p-value < 0,0001 < α = 0,05) → Bác bỏ H₀, đủ bằng chứng kết luận máy đang đóng thiếu khối lượng.',
      why: 'Minh họa trọn quy trình đặt H₁ một phía trái theo đúng nghi vấn thực tế ("nhẹ hơn cam kết") và đọc p-value.',
      toolHref: 'pages/student/student-hypothesis-test.html?ds=ds-quality',
      toolLabel: 'Chạy kiểm định bộ dữ liệu cà phê'
    },
    {
      tag: 'Giáo dục & A/B Testing',
      title: 'So sánh điểm thi giữa hai lớp 23CT1 và 23CT2 (t hai mẫu độc lập)',
      problem: 'Lớp 23CT1 (n₁ = 15) học với đồ thị tương tác đạt x̄₁ = 7,67; lớp 23CT2 (n₂ = 15) đạt x̄₂ = 6,83. Kiểm định t hai mẫu phương sai gộp với ν = 15 + 15 − 2 = 28 bậc tự do cho t = 2,46, p-value = 0,0205 < 0,05 → chênh lệch điểm không phải do may rủi.',
      why: 'Kết nối trực tiếp với nhiệm vụ Statistical Detective số 2 và công thức bậc tự do n₁ + n₂ − 2.'
    },
    {
      tag: 'Y dược & Sai lầm loại I / II',
      title: 'Cấp phép thuốc mới: đánh đổi giữa Sai lầm loại I (α) và loại II (β)',
      problem: 'Với H₀: "Thuốc mới không tốt hơn giả dược". Sai lầm loại I là duyệt nhầm một thuốc vô tác dụng ra thị trường (nguy hiểm nên phải ép α nhỏ, ví dụ 0,01). Sai lầm loại II là bỏ lỡ một thuốc thực sự cứu được bệnh nhân.',
      why: 'Giúp sinh viên không học vẹt định nghĩa α, β mà hiểu cách chọn mức ý nghĩa α tùy hậu quả thực tế của từng quyết định.'
    }
  ],
  8: [
    {
      tag: 'Học tập & Dự báo',
      title: 'Dự đoán điểm thi cuối kỳ (Y) từ số giờ tự học mỗi tuần (X)',
      problem: 'Từ dữ liệu 15 sinh viên, đường hồi quy bình phương tối thiểu là ŷ = 3,8 + 0,42x. Hệ số góc b = 0,42 cho biết trung bình mỗi giờ tự học thêm mỗi tuần giúp điểm kỳ vọng tăng 0,42 điểm; kiểm định β ≠ 0 dùng phân phối t với ν = n − 2 = 13 bậc tự do.',
      why: 'Hiểu ý nghĩa thực tế của hệ số góc b, điểm chặn a và lý do mất 2 bậc tự do (do ước lượng cả a và b từ mẫu).'
    },
    {
      tag: 'Đời sống sinh viên',
      title: 'Thuê phòng trọ quanh trường theo diện tích (m²): Khoảng tin cậy vs. Khoảng dự đoán',
      problem: 'Mô hình giá thuê (triệu/tháng) theo diện tích x: ŷ = 1,2 + 0,15x. Tại x₀ = 20 m², giá dự báo là 4,2 triệu. Khoảng tin cậy 95% cho giá TRUNG BÌNH mọi phòng 20 m² khá hẹp [3,9; 4,5], nhưng khoảng dự đoán cho MỘT phòng 20 m² cụ thể bạn sắp xem rộng hơn hẳn [3,2; 5,2].',
      why: 'Giải thích trực quan số hạng "+ 1" dưới căn trong công thức khoảng dự đoán y₀: một phòng đơn lẻ còn cộng thêm dao động riêng (nội thất, hẻm, tầng lầu) quanh mức trung bình.'
    },
    {
      tag: 'Kỹ thuật & Tuyến tính hóa',
      title: 'Tốc độ nguội của ly cà phê hoặc hao pin điện thoại theo thời gian',
      problem: 'Độ sụt áp pin Y giảm theo hàm mũ Y = α·e^(βx) chứ không giảm thẳng. Bằng cách lấy logarit tự nhiên ln(Y) = ln(α) + βx, bài toán phi tuyến phức tạp biến ngay thành hồi quy tuyến tính đơn quen thuộc để tìm tốc độ chai pin β.',
      why: 'Thấy sức mạnh ứng dụng của mục "Tuyến tính hóa đường hồi quy phi tuyến" trong giáo trình Chương 8.'
    }
  ]
};

export function getChapterRealExamples(chapter) {
  if (!chapter) return [];
  if (Array.isArray(chapter.realExamples) && chapter.realExamples.length > 0) {
    return chapter.realExamples;
  }
  return CHAPTER_REAL_EXAMPLES[Number(chapter.id)] || [];
}
