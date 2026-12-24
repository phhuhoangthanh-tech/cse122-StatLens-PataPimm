# Bảng kiểm kê màn hình StatLens (Đối chiếu BTL-25 CSE122)

Tổng cộng mã nguồn hiện có **29 màn hình HTML**, được phân nhóm rõ ràng thành **16 màn hình nền tảng bắt buộc (khớp 100% Mục 08 BTL-25)**, **8 màn hình dùng chung / xác thực / lỗi** và **5 màn hình bổ sung mở rộng nghiệp vụ**.

> **Quyết định phạm vi (Giữ hay bỏ màn hình ngoài danh sách 16 màn hình gốc):**
> Giữ nguyên 5 màn hình bổ sung trong mã nguồn để bảo toàn điều hướng hiện có của Giảng viên/Quản trị viên và chiều sâu nghiệp vụ, nhưng tách riêng mục bên dưới để nhóm **ưu tiên quay video OBS giảng giải đúng 16 màn hình nền tảng đã duyệt** trước.

## 1. 16 Màn hình nền tảng bắt buộc theo BTL-25 (Mục 08 — Ưu tiên video OBS)

| # | Vai trò | Tệp thực tế | Giao diện | CRUD / Trạng thái | Phụ trách gợi ý |
|---:|---|---|---|---|---|
| 1 | Khách | `index.html` | Trang chủ giới thiệu khóa học | R | SV1 |
| 2 | Khách | `pages/visitor/visitor-distribution-preview.html` | Xem biểu đồ phân phối mẫu | R | SV1 |
| 3 | Khách | `pages/visitor/visitor-topic-feedback.html` | Góp ý chủ đề cần bổ sung | C/R | SV1 |
| 4 | Sinh viên | `student-dashboard.html` | Bảng điều khiển SV & Giáo trình LENS 8 chương | R/U | SV1/SV2 |
| 5 | Sinh viên | `student-distribution-explorer.html` | Distribution Explorer (SVG tương tác) | C/R/U | SV1 |
| 6 | Sinh viên | `student-stats-calculator.html` | Stats Calculator + Lưu lịch sử (`calculations`) | C/R/U/Archive | SV1 |
| 7 | Sinh viên | `pages/student/student-hypothesis-test.html` | Hypothesis Testing từng bước (Z/t) | C/R/U | SV2 |
| 8 | Sinh viên | `pages/student/student-formula-reference.html` | Công thức 8 chương + Flashcard + Bảng Z/t/χ² | R | SV1 |
| 9 | Giảng viên | `teacher-dashboard.html` | Bảng điều khiển Giảng viên | R | SV2/SV3 |
| 10 | Giảng viên | `pages/teacher/teacher-dataset-builder.html` | Xây bộ dữ liệu mẫu (`datasets`) | C/R/U | SV2 |
| 11 | Giảng viên | `pages/teacher/teacher-exercise-build.html` | Xây bài tập & ngân hàng câu hỏi | C/R/U/D | SV2 |
| 12 | Giảng viên | `pages/teacher/teacher-grading.html` | Chấm bài nộp & phản hồi (`submissions`) | R/U | SV2 |
| 13 | Giảng viên | `pages/teacher/teacher-class-analysis.html` | Phân tích năng lực lớp theo chương | R | SV3 |
| 14 | Quản trị | `admin-dashboard.html` | Bảng điều khiển Quản trị hệ thống | R | SV3 |
| 15 | Quản trị | `pages/admin/admin-user-management.html` | Quản lý người dùng & phân quyền (`users`) | C/R/U/Vô hiệu hóa | SV3 |
| 16 | Quản trị | `pages/admin/admin-distribution-config.html` | Cấu hình phân phối (`distributions`) & 8 chương | C/R/U | SV3 |

## 2. 8 Màn hình dùng chung, xác thực & trạng thái lỗi (100% có sẵn)
- Xác thực: `login.html`, `register.html`, `forgot-password.html`
- Tài khoản & Hệ thống: `profile.html`, `settings.html`, `notifications.html`
- Trang lỗi: `403.html`, `404.html`

## 3. 5 Màn hình bổ sung mở rộng nghiệp vụ (Giữ lại — không bắt buộc tách video OBS riêng)
- Khách / Học thuật: `pages/visitor/methodology.html` (Phương pháp sư phạm LENS × Error DNA)
- Giảng viên: `pages/teacher/teacher-materials.html`, `pages/teacher/teacher-progress.html`, `pages/teacher/teacher-attendance.html`
- Quản trị: `pages/admin/admin-audit-logs.html`

## Ghi chú đợt Learning Workspace

Màn giáo trình nay là một không gian học: lộ trình 8 chương ở đầu trang (Ẩn/Hiện); sidebar danh sách bài; khung L/E/N/S; thẻ cặp ví dụ (N) và S1/S2/S3; drawer Công thức, Máy tính nhanh, Error DNA, LENS Mentor. Không thêm route mới.
