# StatLens — Học thống kê bằng cách nhìn, thực hành và khám phá (LENS × Error DNA)

Ứng dụng web giáo dục tương tác cho môn **Xác suất Thống kê** (dành cho sinh viên năm 2, giảng viên, quản trị viên và khách tham quan), tích hợp phương pháp học 4 bước **LENS (Locate – Explore – Navigate – Solve & Transfer)** và vòng sửa lỗi **Error DNA** trên nền 8 chương giáo trình tiếng Việt.

## Cách chạy nhanh (Không cần cài thêm phần mềm)

Vì dự án sử dụng **HTML5 + CSS3 + JavaScript ES Modules** thuần (kèm KaTeX qua CDN và lưu trữ demo bằng `LocalStorage` + `db.json`), bạn chỉ cần mở qua một HTTP server cục bộ:

- **Cách 1 (VS Code Live Server):** Chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 2 (Python có sẵn):** Chạy lệnh sau tại thư mục gốc `project-root`:
  ```bash
  python -m http.server 5500
  ```
  Sau đó mở trình duyệt tại `http://localhost:5500`.

## Chạy bộ kiểm thử tự động (Node.js ≥ 18)

```bash
node --test tests/
```

## Tài liệu đi kèm

- Hướng dẫn cho người và trợ lý AI sửa mã: `AGENTS.md`
- Trạng thái nghiệm thu giáo trình: `docs/CURRICULUM_AUDIT.md`
- Đặc tả hiện hành: `docs/MASTER_PROMPT.md` (kèm đợt Learning Workspace về bố cục một trang và case mở đầu)
- Ma trận 42 bài của đợt Learning Workspace: `docs/lw_lesson_matrix.json`
- Học mã nguồn và chuẩn bị vấn đáp: `docs/DEVELOPER_LEARNING_GUIDE.md`

- Cơ sở sư phạm & bản đồ 8 chương: `docs/archive/LENS_PEDAGOGY.md` và trang `pages/visitor/methodology.html`
- An toàn AI & Guardrails: `docs/archive/AI_SAFETY.md`
- Đề cương thực nghiệm (Pilot): `docs/RESEARCH.md`
- Kịch bản demo 2–3 phút: `docs/archive/DEMO_SCRIPT.md`

## Tài khoản Demo 4 vai trò (`login.html`)

| Vai trò | Thông tin đăng nhập mẫu |
| --- | --- |
| **Sinh viên** | Mã SV: `23110123`, Lớp: `23CT1` |
| **Giảng viên** | Mã GV: `GV001`, SĐT: `0912345678` |
| **Quản trị viên** | GitHub Demo: `statlens-admin-demo` |
| **Khách** | Truy cập trực tiếp `index.html` (có thể học thử LENS 16 gói cà phê & Bayes Lab không cần đăng nhập) |

> **Lưu ý bảo mật & trạng thái AI:** Phân quyền và bảo vệ route trong phiên bản này chạy ở tầng Frontend (`localStorage`) nhằm phục vụ minh họa đồ án. LENS Mentor hiện chạy chế độ **gợi ý theo quy tắc (offline demo)**, chưa kết nối LLM server-side và không lưu khóa API ở frontend.
