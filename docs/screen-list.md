# Danh sách màn hình StatLens (Mốc 2 — Giao diện HTML/CSS & Responsive)

Tổng cộng dự án có **28 màn hình HTML** (**14 màn hình** trong `pages/` và **14 màn hình** ở thư mục gốc), dùng chung hệ thống thiết kế `css/style.css` và `css/responsive.css` (kèm `css/guest.css`, `css/student.css`).

## 1. Các màn hình trong `pages/` (14/14 — 100%)

| Nhóm vai trò | Đường dẫn | Mô tả chức năng | Trạng thái |
| --- | --- | --- | --- |
| Khách (Visitor) | `pages/visitor/visitor-distribution-preview.html` | Xem thử đồ thị phân phối Chuẩn & Nhị thức theo tình huống | Hoàn thiện |
| Khách (Visitor) | `pages/visitor/visitor-topic-feedback.html` | Góp ý chủ đề thống kê mới & xem danh sách góp ý | Hoàn thiện |
| Sinh viên (Student) | `pages/student/student-formula-reference.html` | Bảng công thức 8 chương (KaTeX) & bảng giá trị tới hạn t, χ² | Hoàn thiện |
| Sinh viên (Student) | `pages/student/student-hypothesis-test.html` | Kiểm định giả thuyết Z / t từng bước kèm miền bác bỏ | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-materials.html` | Quản lý tài liệu PDF/Video/Ghi chú & lịch mở theo chương | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-progress.html` | Theo dõi tiến độ đọc, bản đồ nhiệt 8 chương, cảnh báo & xuất CSV | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-attendance.html` | Mở phiên điểm danh QR & xem xét tín hiệu IP/GPS | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-dataset-builder.html` | Tạo & quản lý bộ dữ liệu mẫu cho bài thực hành | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-exercise-build.html` | Tạo câu hỏi trắc nghiệm theo chương & ngân hàng Quiz | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-grading.html` | Chấm bài nộp & gửi phản hồi lập luận cho sinh viên | Hoàn thiện |
| Giảng viên (Teacher) | `pages/teacher/teacher-class-analysis.html` | Phân tích tỷ lệ hoàn thành & điểm trung bình theo lớp | Hoàn thiện |
| Quản trị (Admin) | `pages/admin/admin-user-management.html` | Quản lý tài khoản, phân quyền vai trò & khóa/mở khóa | Hoàn thiện |
| Quản trị (Admin) | `pages/admin/admin-distribution-config.html` | Bật/tắt danh mục phân phối & kiểm tra trạng thái 8 chương | Hoàn thiện |
| Quản trị (Admin) | `pages/admin/admin-audit-logs.html` | Tra cứu, lọc, xuất JSON & xóa nhật ký thao tác hệ thống | Hoàn thiện |

## 2. Các màn hình ở thư mục gốc (14/14 — 100%)

- **Công khai & Xác thực:** `index.html`, `login.html`, `register.html`, `forgot-password.html`
- **Không gian Sinh viên:** `student-dashboard.html`, `student-distribution-explorer.html`, `student-stats-calculator.html`
- **Không gian Giảng viên & Quản trị:** `teacher-dashboard.html`, `admin-dashboard.html`
- **Dùng chung & Trạng thái lỗi:** `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`
