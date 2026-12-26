# Phân công nhóm 3 thành viên — StatLens (BTL-25 CSE122)

Tài liệu này cụ thể hóa **Mục 15, 16, 17, 18 và 24** của Đề tài 25 trên cấu trúc mã nguồn thực tế trong `docs/screen-list.md`.

> **Thành viên & tài khoản GitHub ghi nhận trong repo:** `Phu Hoang Thanh` (`phhuhoangthanh-tech`), `Quang Huy` (`ngquanghuy8907`), `NguyenVietHoan`. Nhóm chốt và điền tên đầy đủ tương ứng `SV1 / SV2 / SV3` vào bảng dưới trước khi nộp.

## 1. Bảng phân công vai trò & trách nhiệm chéo

| Mã | Thành viên *(điền họ tên)* | Vai trò chính (Mục 15) | Trách nhiệm chéo & kỹ thuật | Màn hình nền tảng phụ trách (16 màn ưu tiên OBS) | Màn dùng chung & mở rộng kèm theo |
|---|---|---|---|---|---|
| **SV1** | *Hoàng Thanh Phú - 2551261067* | **Khách + Sinh viên** | Distribution Explorer & Stats Calculator (`js/modules/distribution.js`, `calculator.js`), DOM/SVG/Canvas tương tác, một phần giao diện dùng chung, responsive mobile cho luồng Khách/SV | 1. `index.html`<br>2. `pages/visitor/visitor-distribution-preview.html`<br>3. `pages/visitor/visitor-topic-feedback.html`<br>4. `student-dashboard.html`<br>5. `student-distribution-explorer.html`<br>6. `student-stats-calculator.html`<br>7. `pages/student/student-hypothesis-test.html`<br>8. `pages/student/student-formula-reference.html` | `login.html`, `register.html`, `forgot-password.html`, `pages/visitor/methodology.html` |
| **SV2** | *Nguyễn Quang Huy - 2551261037* | **Giảng viên** | Chuẩn hóa `db.json` & mock API (`js/api.js`), luồng tạo bộ dữ liệu, soạn bài tập, chấm điểm & lọc theo lớp phụ trách (`GV001`/`GV002`), `js/modules/analytics-math.js`; **review PR chéo** | 9. `teacher-dashboard.html`<br>10. `pages/teacher/teacher-dataset-builder.html`<br>11. `pages/teacher/teacher-exercise-build.html`<br>12. `pages/teacher/teacher-grading.html`<br>13. `pages/teacher/teacher-class-analysis.html` | `profile.html`, `notifications.html`, `pages/teacher/teacher-materials.html`, `teacher-progress.html`, `teacher-attendance.html`, `teacher-exam-sandbox.html`, `teacher-live-sim.html`, `teacher-variant-exam.html` |
| **SV3** | *Nguyễn Việt Hoàn - 2551261030* | **Quản trị viên + Tích hợp hệ thống** | Tích hợp bố cục, thanh điều hướng chung (`js/main.js`, `css/style.css`, `css/responsive.css`), RBAC (`js/permissions.js` + `403.html`), thư viện vẽ SVG/Canvas dùng chung (`js/modules/plots.js`), bao phủ trạng thái (`empty/loading/error`), nhất quán toàn dự án & phát hành (`dev -> main`) | 14. `admin-dashboard.html`<br>15. `pages/admin/admin-user-management.html`<br>16. `pages/admin/admin-distribution-config.html` | `settings.html`, `403.html`, `404.html`, `pages/admin/admin-audit-logs.html`, `admin-data-doctor.html`, `admin-rbac-sandbox.html`, `admin-synthetic-data.html` |

*(Ghi chú: 5 màn bổ sung nghiệp vụ gồm `methodology.html`, `teacher-materials.html`, `teacher-progress.html`, `teacher-attendance.html`, `admin-audit-logs.html` cùng các màn sandbox nâng cao được giữ lại theo `docs/screen-list.md`, không bắt buộc tách video OBS riêng ngoài 16 màn chính.)*

## 2. Quy trình Git & Review chéo bắt buộc

- **Nhánh:** `main` (bản chạy ổn định để nộp) ← `dev` (tích hợp) ← `feature/sv1-...`, `feature/sv2-...`, `feature/sv3-...`.
- **Luồng chuẩn:** `Task (Trello) → Branch feature/... → Code + Responsive → Commit nhỏ rõ nghĩa → Push → Pull Request vào dev → Thành viên khác Review & Approve → Merge dev → Kiểm thử → PR dev vào main`.
- **Phân công review chéo:**
  - PR của **SV1** do **SV2** (hoặc **SV3**) review logic, dữ liệu & responsive.
  - PR của **SV2** do **SV3** (hoặc **SV1**) review UI & tính nhất quán điều hướng.
  - PR của **SV3** do **SV1** & **SV2** review trước khi merge `dev → main`.
- **Quy tắc tài khoản commit:** Mỗi thành viên tự cấu hình `git config user.name` và `user.email` trùng với tài khoản GitHub của mình trước khi commit trên nhánh `feature/...`. Không push trực tiếp lên `main`.

## 3. Tiêu chí Done cho từng màn hình (Vertical Slice)

Mỗi màn hình trong 16 màn ưu tiên chỉ được tính là hoàn thành khi đạt đủ:
1. Có HTML + CSS + JavaScript + dữ liệu (`db.json` / `LocalStorage`) + responsive (Desktop + Mobile 375px) và các trạng thái rỗng/tải/lỗi cơ bản.
2. Nằm trên PR đã được thành viên khác review và merge vào `dev`.
3. Có video OBS giảng giải đúng quy ước đặt tên (`SV1-01-ten-man.mp4`, `SV2-01-ten-man.mp4`, `SV3-01-ten-man.mp4`) gồm: mặt + giọng nói, lý do thiết kế từ mockup Figma/Canva, mở file HTML/CSS/JS thật, **sửa trực tiếp 1 chi tiết nhỏ → chạy lại → commit trên GitHub (nêu task/branch/commit)** và **thao tác lại 1 chức năng tương tác**.
4. Hoàn thành phần kiểm kê trong `README.md`, `design/figma-link.txt` và thẻ tương ứng trên bảng công việc (5 cột: `TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`).

## 4. Gợi ý bài "Làm lại được" (5–10 phút khi bảo vệ)

- **SV1:** Mở `js/modules/distribution.js` hoặc `js/modules/calculator.js`, thêm/đổi một preset tham số hoặc mức ý nghĩa $\alpha$, cập nhật nhãn giải thích trên SVG và chạy lại kiểm thử/giao diện.
- **SV2:** Mở `db.json` và `pages/teacher/teacher-grading.html`, thêm một bản ghi mẫu hoặc thêm một điều kiện kiểm tra hợp lệ điểm nhập/bộ lọc lớp rồi lưu `LocalStorage` và tải lại trang để chứng minh dữ liệu được giữ.
- **SV3:** Mở `js/modules/plots.js` chỉnh trực tiếp màu/lưới/nhãn trục đồ thị SVG dùng chung, hoặc mở `js/permissions.js` thêm một rule phân quyền route rồi kiểm chứng điều hướng sang `403.html`.

## 5. Trạng thái hiện tại của hồ sơ nhóm

- Mã nguồn 29 màn hình HTML, giáo trình LENS 42 bài học và bộ test tự động: **Đã triển khai trên `dev`**.
- `design/figma-link.txt` (URL Figma/Canva, Trello/Jira/Notion) và thư mục ảnh `design/mockups/`: **Cần nhóm điền link thật**.
- Vòng nhánh `feature/sv2-...`, `feature/sv3-...` + PR cân bằng commit giữa 3 thành viên + PR `dev → main`: **Cần SV2 và SV3 thực hiện thật trước khi quay video**.
- 16 video OBS (`SVx-01-...mp4`): **Cần nhóm quay sau khi chốt xong các bước trên**.
