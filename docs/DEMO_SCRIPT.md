# Kịch bản Demo 2–3 phút (TLU AI CHALLENGE 2027)

## Kịch bản trình diễn (180 giây)

- **0:00 – 0:20 (Vấn đề):** Sinh viên AI học công thức Xác suất Thống kê nhưng khó nối với bài toán thực tế (kiểm soát chất lượng, đánh giá độ tin cậy cảnh báo AI). StatLens tích hợp **LENS × Error DNA** trên nền 8 chương giáo trình tiếng Việt.
- **0:20 – 1:35 (Hành trình vàng 16 gói cà phê — `index.html#lens-trial` & `student-dashboard.html#curriculum/6/lens`):**
  1. Mở **Học thử LENS: 16 gói cà phê** ngay trên trang chủ (không cần đăng nhập) hoặc đăng nhập SV mẫu `23110123 / 23CT1`.
  2. Đi qua 4 bước **L → E → N → S**: dự đoán trước khi xem kết quả; đối chiếu tỷ lệ quan sát 15/16 (93,75%) với mô hình chuẩn; mở Máy tính (`ds-quality`) xem `x̄ = 248,625`, `s ≈ 0,831`, `df = 15`, `CI 95% = [248,18; 249,07] g` và nút **← Quay lại bài học LENS**; sang CH07 kiểm định 1 phía trái (`t ≈ −6,61`, `p < 0,0001`).
- **1:35 – 2:10 (Vòng sửa lỗi Error DNA × LENS Mentor):**
  1. Cố ý chọn sai phương án dùng Z khi chưa biết σ → Error DNA chẩn đoán đúng ngộ nhận `use-z-unknown-sigma`, gợi ý theo tầng (tách bạch với lần làm độc lập).
  2. Làm câu **Transfer độc lập** (dây chuyền B, `p ≈ 0,315 > 0,05` → không bác bỏ H₀) với gợi ý bị khóa trước khi nộp.
  3. Mở tab **Error DNA** xem minh chứng độc lập vs có gợi ý, lịch ôn 1–3–7 ngày và nút hỏi **LENS Mentor** theo ngữ cảnh.
- **2:10 – 2:45 (Bayes Lab — CH02):**
  - Mở CH02 → Bayes Lab 1.000 email giả lập (`π = 10%`, `TPR = 90%`, `FPR = 5%` → `Precision = 66,67%`), bấm preset **Spam hiếm (π = 1%)** để thấy Precision rơi xuống **15,38%**, giải thích nghịch lý tỷ lệ nền trong AI.
- **2:45 – 3:00 (Trung thực & Lộ trình):**
  - Nêu rõ Mentor hiện chạy **gợi ý theo quy tắc (offline demo)**, không giấu API key ở frontend; đã chuẩn bị sẵn đề cương pilot (`docs/RESEARCH_PROTOCOL.md`) và chưa thực nghiệm trên người dùng thật.

## Hướng dẫn giám khảo tự kiểm tra nhanh (2 phút)

1. Chạy `python -m http.server 5500` tại thư mục gốc và mở `http://localhost:5500`.
2. Trên `index.html`, bấm **Học thử LENS: 16 gói cà phê** (thử cả tab Bayes Lab) và mở **Phương pháp & Nguồn**.
3. Đăng nhập `login.html` với SV `23110123` / lớp `23CT1` → vào **Giáo trình 8 chương** → chọn tab **Học theo LENS** ở CH02 (Bayes Lab), CH05 (CLT Lab), CH06–07 (16 gói cà phê), sau đó xem **Error DNA** và **LENS Mentor**.
4. Chạy `node --test tests/stats.test.mjs tests/lens.test.mjs` để xác minh toàn bộ phép toán và guardrails.
