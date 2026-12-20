# Báo cáo Kiểm thử Kỹ thuật — StatLens V4.0 Digital Deep Curriculum (PDF-Free)

**Ngày kiểm thử:** 20/12/2026 | **Nhánh:** `dev`

## 1. Kiểm thử đơn vị tự động (Node.js built-in test runner)

**Lệnh chạy:**
```bash
node --test tests/stats.test.mjs tests/lens.test.mjs tests/deep-curriculum.test.mjs
```

**Kết quả thực tế:** **20/20 PASS**, `0 FAIL`, không có warning.

| Bộ kiểm thử | Nội dung đã xác minh | Kết quả |
|---|---|---|
| `tests/stats.test.mjs` (8 test) | Normal Z, Binomial, Poisson, Student t, χ², khoảng mở, `parseDatasetInput`, thống kê mô tả CH05, KTC & biên, 3 nhiệm vụ Detective | **PASS (8/8)** |
| `tests/lens.test.mjs` (7 test) | Chuẩn/Nhị thức tham chiếu, 16 gói cà phê (`ds-quality`) + dây chuyền B không bác bỏ, Bayes (`66,67%`, `15,38%`, mẫu số `0`), CLT seed, A/B & OLS ngoại suy, schema 8 chương, CSV formula-injection escape & Mentor guardrails | **PASS (7/7)** |
| `tests/deep-curriculum.test.mjs` (5 test) | Toàn vẹn **50 đơn vị nội dung V4.0** (42 micro-lessons + 8 checkpoints/capstones, 8/8 chương, 0 placeholder, biến thể v1/v2, đề tích hợp 8 chương), toàn bộ benchmark toán mục 5.3 (`C(12,2)=66`, `5!/(2!2!1!)=30`, `4/9`, `108/495`, `χ²=18`, `Wald 70/100`, `ceil 139/385`, `paired t=4,2426`, `1-prop z=-1,6667`, `OLS b=1,6/a=0,5/SSE=0,2/CI/PI/exact-fit`), Evidence State Machine (chống bấm lại thành độc lập, tách legacy, không auto-complete khi mới visited) và kiểm tra tĩnh **PDF-free** (`student-dashboard.html` không preload `pdf.min.js`, `pdf-reader.js` lazy-load) | **PASS (5/5)** |

## 2. Kiểm thử máy chủ HTTP tĩnh cục bộ

**Lệnh chạy:** `python -m http.server 5500` và kiểm tra HTTP status cho các trang chính và toàn bộ module V4 (`index.html`, `student-dashboard.html`, `js/modules/curriculum/registry.js`, `ch01-ch04.js`, `ch05-ch08.js`, `deep-renderer.js`, `curriculum.js`, `pdf-reader.js`, `pages/visitor/methodology.html`, `css/lens.css`).

**Kết quả thực tế:** Tất cả **10/10** tuyến & module V4 trả về `HTTP 200 OK`.

## 3. Phạm vi chưa kiểm thử tự động (ghi nhận trung thực)

- Chưa chạy kiểm thử trình duyệt E2E tự động có ảnh chụp màn hình đầy đủ trên cả desktop và mobile 360px cho 4 vai trò đăng nhập; cần kiểm tra trực tiếp trên `http://localhost:5500` theo `docs/DEMO_SCRIPT.md`.
- Chưa thực nghiệm trên nhóm sinh viên thật (xem `docs/RESEARCH_PROTOCOL.md`).
