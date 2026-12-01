# StatLens — Học thống kê bằng cách nhìn, thực hành và khám phá

Ứng dụng web giáo dục tương tác cho môn **Xác suất Thống kê** (dành cho sinh viên năm 2, giảng viên, quản trị viên và khách tham quan).

## Cách chạy nhanh (Không cần cài thêm phần mềm)

Vì dự án sử dụng **HTML5 + CSS3 + JavaScript ES Modules** thuần (kèm KaTeX qua CDN và lưu trữ demo bằng `LocalStorage` + `db.json`), bạn chỉ cần mở qua một HTTP server cục bộ:

- **Cách 1 (VS Code Live Server):** Chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 2 (Python có sẵn):** Chạy lệnh sau tại thư mục gốc `project-root`:
  ```bash
  python -m http.server 5500
  ```
  Sau đó mở trình duyệt tại `http://localhost:5500`.

## Tài khoản Demo 4 vai trò (`login.html`)

| Vai trò | Thông tin đăng nhập mẫu |
| --- | --- |
| **Sinh viên** | Mã SV: `23110123`, Lớp: `23CT1` |
| **Giảng viên** | Mã GV: `GV001`, SĐT: `0912345678` |
| **Quản trị viên** | GitHub Demo: `statlens-admin-demo` |
| **Khách** | Truy cập trực tiếp `index.html` hoặc nút "Vào chế độ Khách" |

> **Lưu ý bảo mật:** Phân quyền và bảo vệ route trong phiên bản này được thực hiện ở tầng Frontend (`localStorage`) nhằm phục vụ minh họa đồ án, không thay thế xác thực production trên backend.
