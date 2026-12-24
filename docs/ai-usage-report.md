# Báo cáo khai báo sử dụng công cụ AI (AI Usage Disclosure — BTL-25 CSE122)

Tài liệu này khai báo minh bạch việc sử dụng công cụ AI trong quá trình phát triển sản phẩm **StatLens** (Học phần Phát triển ứng dụng Web cơ bản — CSE122), tuân thủ Mục 14 & Mục 21 của đề tài BTL-25.

## 1. Công cụ hỗ trợ đã sử dụng
- **Trợ lý lập trình AI:** Antigravity (Google DeepMind) dùng để hỗ trợ kiểm toán mã nguồn, chuẩn hóa công thức xác suất thống kê, tạo test tự động và rà soát responsive/accessibility.
- **Công cụ kiểm chứng thủ công & tự động:** Node.js Test Runner (`node --test`), trình duyệt web cục bộ (`http://127.0.0.1:5500`) kiểm tra DOM, console và network.

## 2. Các nhóm prompt chính đã dùng
1. **Đối chiếu giáo trình & sửa chuẩn toán học:** Yêu cầu kiểm tra công thức Xác suất thống kê 8 chương (Bayes, PMF/PDF, Nhị thức/Siêu bội/Poisson/Mũ/Chuẩn, phân tầng có trọng số `W_h`, KTC Wald vs Wilson, p-value & `α` là cận trên, OLS `S_{xx} > 0`).
2. **Xây dựng bộ kiểm thử toán học độc lập:** Sinh unit tests đối chiếu bảng chuẩn Z, Student t, `χ²`, khoảng tin cậy 16 gói cà phê (`ds-quality`), A/B test hai tỷ lệ và hồi quy tuyến tính đơn OLS.
3. **Chuẩn hóa mock API & CRUD Frontend:** Bổ sung đủ các thực thể `courses`, `lessons`, `distributions`, `calculations`, `exercises`, `aiTutorLogs` trong `db.json` và nối lưu trữ LocalStorage (`saveDB`) cho máy tính thống kê và cấu hình phân phối.

## 3. Phần AI hỗ trợ vs Phần nhóm tự kiểm soát & chỉnh sửa
- **Phần AI sinh bản nháp:** Khung nội dung bài học LENS 4 bước, bộ test tự động (`tests/*.test.mjs`), gợi ý bố cục responsive và tái cấu trúc mô-đun JS.
- **Phần nhóm tự kiểm chứng & chỉnh sửa:**
  - Chạy lại từng ví dụ số trong máy tính thống kê (`student-stats-calculator.html`), Distribution Explorer (`student-distribution-explorer.html`) và kiểm định giả thuyết (`pages/student/student-hypothesis-test.html`) để xác minh kết quả khớp toán học.
  - Sửa các lỗi thực tế phát hiện trong quá trình test (ví dụ: dữ liệu `86%` bất khả thi trên `n = 20` ảnh sửa thành `17/20 = 85%`; lỗi khớp mẫu số `120/200` khi đề có `"1000 email"` trong AI Mentor; nâng cấp OLS Lab cho kéo thanh trượt `a, b` thay vì hiện sẵn đáp án).
  - Loại bỏ tải trước PDF ở luồng học chính (`0` request `.pdf` / `pdf.min.js` khi học).

## 4. Phân tách rõ tính năng Mô phỏng (Mock) vs Thực thi xác định (Local Verified)
| Thành phần | Trạng thái thực tế | Ghi chú minh bạch |
|---|---|---|
| **Tính toán thống kê & Đồ thị phân phối (SVG/Canvas)** | **Thật (Deterministic JS)** | Tính trực tiếp bằng toán học thuần trong `js/modules/distribution.js`, `calculator.js`, `lens-math.js`; có 33+ unit tests kiểm chứng. |
| **Lưu trữ dữ liệu (CRUD)** | **Mock API (`db.json` + `LocalStorage`)** | Đúng phạm vi Frontend CSE122; chưa có backend CSDL thật. |
| **StatLens AI Mentor Pro** | **Local Verified (Rule + Math Verification)** | Chưa kết nối LLM API server-side trả phí; không giả lập độ trễ hay bịa kết quả LLM. |
| **Khảo sát người dùng thật (Pilot)** | **Chưa chạy (`NOT RUN`)** | Không tạo số liệu khảo sát giả. |

**Đợt final fix V10.1:** trợ lý AI chẩn đoán và sửa Máy tính, thêm mũi tên lộ trình, viết test và tài liệu học. Sinh viên chưa rà các thay đổi này (NOT_RUN).

## 5. Điều học được & Cam kết bảo vệ
- Nắm vững kiến trúc đa vai trò Frontend (Khách / Sinh viên / Giảng viên / Quản trị viên), cách tổ chức mock API với `db.json` + `LocalStorage`, và cách trực quan hóa toán học bằng SVG + KaTeX.
- Mọi thành viên trong nhóm đều có thể mở trực tiếp tệp HTML/CSS/JS phụ trách, giải thích luồng dữ liệu, chỉnh sửa trực tiếp khi bảo vệ và quay video OBS theo đúng quy tắc đặt tên (`SV1-01-...mp4`, `SV2-01-...mp4`, `SV3-01-...mp4`).

## Đợt Learning Workspace (24/12/2026)

Claude Code soạn mã bố cục một trang, 42 case mở đầu (dữ liệu giả lập) cùng câu C, T, test và tài liệu. Số của case được test đối chiếu với đặc tả do chủ dự án cung cấp. Nội dung chưa được giảng viên duyệt.
