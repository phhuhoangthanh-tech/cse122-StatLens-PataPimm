# StatLens — Học thống kê bằng cách nhìn, thực hành và khám phá (LENS × Error DNA)

Ứng dụng web giáo dục tương tác cho môn **Xác suất Thống kê** (dành cho Sinh viên, Giảng viên, Quản trị viên và Khách tham quan), tích hợp phương pháp học 4 bước **LENS (Locate – Explore – Navigate – Solve & Transfer)**, vòng sửa lỗi **Error DNA** trên nền 8 chương giáo trình tiếng Việt và kiến trúc phân quyền RBAC tập trung (`js/permissions.js`).

## Cách chạy nhanh (Không cần cài thêm phần mềm)

Vì dự án sử dụng **HTML5 + CSS3 + JavaScript ES Modules** thuần (kèm KaTeX qua CDN và lưu trữ demo bằng `LocalStorage` + `db.json`), bạn chỉ cần mở qua một HTTP server cục bộ:

- **Cách 1 (VS Code Live Server):** Chuột phải vào `index.html` → chọn **Open with Live Server**.
- **Cách 2 (Python có sẵn):** Chạy lệnh sau tại thư mục gốc `cse122-StatLens-PataPimm-dev`:
  ```bash
  python -m http.server 5500
  ```
  Sau đó mở trình duyệt tại `http://localhost:5500`.

## Chạy bộ kiểm thử tự động

- **Trên Node.js (≥ 18):**
  ```bash
  node --test tests/
  ```
- **Trực tiếp trên trình duyệt (không cần Node.js):**
  Mở `http://localhost:5500/tests/browser-test-runner.html` để chạy toàn bộ kiểm thử toán thống kê, LENS, phân quyền RBAC, G1–G5, A1–A6 và chuyển đổi dữ liệu (migration).

## Tài liệu đi kèm

- Bảng kiểm kê 29 màn hình (16 màn nền tảng BTL-25): `docs/screen-list.md`
- Phân công nhóm 3 thành viên (`SV1`, `SV2`, `SV3`): `docs/archive/team-assignment.md`
- Khai báo sử dụng AI (AI Usage Disclosure): `docs/ai-usage-report.md`
- Liên kết Figma/Canva & Board công việc: `design/figma-link.txt`
- Hướng dẫn cho người và trợ lý AI sửa mã: `AGENTS.md`
- Trạng thái nghiệm thu giáo trình: `docs/CURRICULUM_AUDIT.md`
- Đặc tả hiện hành: `docs/MASTER_PROMPT.md` (kèm đợt Learning Workspace về bố cục một trang và case mở đầu)
- Ma trận 42 bài của đợt Learning Workspace: `docs/lw_lesson_matrix.json`
- Học mã nguồn và chuẩn bị vấn đáp: `docs/DEVELOPER_LEARNING_GUIDE.md`

- Cơ sở sư phạm & bản đồ 8 chương: `docs/archive/LENS_PEDAGOGY.md` và trang `pages/visitor/methodology.html`
- An toàn AI & Guardrails: `docs/archive/AI_SAFETY.md`
- Đề cương thực nghiệm (Pilot): `docs/RESEARCH.md`
- Kịch bản demo 2–3 phút: `docs/archive/DEMO_SCRIPT.md`

## Tài khoản Demo các vai trò (`login.html`)

| Vai trò | Thông tin đăng nhập mẫu | Phạm vi phân quyền |
| --- | --- | --- |
| **Sinh viên** | Mã SV: `23110123` (hoặc `23110145`), Lớp: `23CT1` | Không gian Sinh viên (màu xanh dương): giáo trình 8 chương, LENS, Error DNA, công cụ thực hành |
| **Giảng viên 1** | Mã GV: `GV001`, SĐT: `0912345678` | Không gian Giảng dạy (màu xanh ngọc): chỉ thấy lớp phụ trách `23CT1`, `23CT2`; soạn bài, tài liệu, chấm điểm, điểm danh, mở công cụ minh họa |
| **Giảng viên 2** | Mã GV: `GV002`, SĐT: `0987654321` | Không gian Giảng dạy (màu xanh ngọc): chỉ thấy lớp phụ trách `23CT3` |
| **Quản trị viên** | GitHub Demo: `statlens-admin-demo` | Trung tâm Quản trị (màu tím chàm): tài khoản, vai trò, lớp học, phân công GV, cấu hình phân phối, sao lưu JSON, nhật ký hệ thống (không soạn bài, không chấm/sửa điểm) |
| **Khách** | Truy cập trực tiếp `index.html` | Xem biểu đồ mẫu, học thử LENS 16 gói cà phê, gửi góp ý |

## Phân công nhóm 3 thành viên & Quy trình Git (BTL-25)

Chi tiết từng màn hình (16 màn nền tảng + 8 dùng chung + 5 mở rộng) xem tại `docs/screen-list.md` và `docs/archive/team-assignment.md`.

| Thành viên | Vai trò chính | Trách nhiệm chéo | Số màn ưu tiên (OBS) |
|---|---|---|---|
| **SV1 — Hoàng Thanh Phú (`2551261067`)** | Khách + Sinh viên | Distribution Explorer & Stats Calculator (JS/DOM, SVG/Canvas), responsive Khách/SV | `SV1-01` → `SV1-08` (8 màn) |
| **SV2 — Nguyễn Quang Huy (`2551261037`)** | Giảng viên | `db.json` & mock API (`js/api.js`), tạo bộ dữ liệu, bài tập, chấm điểm; review PR chéo | `SV2-01` → `SV2-05` (5 màn) |
| **SV3 — Nguyễn Việt Hoàn (`2551261030`)** | Quản trị viên + Tích hợp | Bố cục, điều hướng (`js/main.js`), RBAC (`js/permissions.js`), đồ thị SVG dùng chung (`js/modules/plots.js`), phát hành | `SV3-01` → `SV3-03` (3 màn + hệ thống) |

- **Quy trình Git:** `Task (Board 5 cột) → Branch feature/... → Code + Responsive → Commit → Push → PR vào dev (review chéo) → Test → PR dev vào main`.
- **Thiết kế & Theo dõi công việc:** `design/figma-link.txt` (Figma/Canva, Trello/Jira/Notion) và `docs/ai-usage-report.md`.

> **Cảnh báo bảo mật quan trọng:** Ứng dụng chạy hoàn toàn dạng web tĩnh (GitHub Pages / trình duyệt cục bộ), không có máy chủ xác thực. Mọi cơ chế đăng nhập, lưu trữ (`LocalStorage`) và kiểm tra phân quyền (`js/permissions.js`) **chỉ dùng để minh họa kiến trúc RBAC, KHÔNG có tính bảo mật thật** — bất kỳ ai cũng có thể mở DevTools sửa `LocalStorage`. Không sử dụng thông tin thật hoặc dữ liệu nhạy cảm. LENS Mentor chạy chế độ **gợi ý theo quy tắc (offline demo)**, không lưu khóa API ở frontend.
