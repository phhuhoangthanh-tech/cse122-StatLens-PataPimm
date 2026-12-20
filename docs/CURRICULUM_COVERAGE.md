# Ma trận Độ phủ Giáo trình Số V4.0 (PDF-Free Deep Curriculum)

**Ngày đối chiếu:** 20/12/2026 | **Tổng số đơn vị nội dung:** **50** (42 micro-lessons + 8 checkpoints/capstones) trải đều 8 chương.
**Chính sách PDF-free:** Toàn bộ 8 chương đều có 2 chế độ **Học hiểu sâu** (mặc định) và **Ôn thi** tự đủ 100% kiến thức trên web. Không tải PDF.js hay file `.pdf` trong cả hai luồng học chính; tài liệu PDF gốc (`mat-1-1` … `mat-8-1`) chỉ mở khi người dùng bấm chủ động tại mục phụ **Tài liệu tham khảo**.

## Bảng tổng hợp 8 chương

| Chương | PDF vật lý (trang in) | Số micro-lesson | Checkpoint / Capstone | Tổng đơn vị | Chế độ Học hiểu sâu | Chế độ Ôn thi | PDF-free | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| **CH01** Xác suất cơ bản & định lý | `chuong-1.pdf` · 7 trang (1–7) | 8 (`1.1`–`1.8`) | `ch01-checkpoint` | **9** | Đủ L/E/N/S + cây, bảng 2×2, bộ đếm, xúc xắc lệch | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH02** BNN 1 chiều & 2 chiều | `chuong-2.pdf` · 8 trang (8–15) | 5 (`2.1`–`2.5`) | `ch02-checkpoint` | **6** | Đủ L/E/N/S + Bayes Lab, PMF/CDF, diện tích PDF, bảng joint | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH03** Số đặc trưng BNN | `chuong-3.pdf` · 6 trang (15–20) | 4 (`3.1`–`3.4`) | `ch03-checkpoint` | **5** | Đủ L/E/N/S + cân bằng kỳ vọng/phương sai, phản ví dụ `Y=X²` | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH04** Các phân phối thông dụng | `chuong-4.pdf` · 4 trang (20–23) | 4 (`4.1`–`4.4`) | `ch04-checkpoint` | **5** | Đủ L/E/N/S + Nhị thức, Siêu bội Lab, Chuẩn cà phê 250g | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH05** Mẫu & thống kê mẫu | `chuong-5.pdf` · 4 trang (24–27) | 5 (`5.1`–`5.5`) | `ch05-checkpoint` | **6** | Đủ L/E/N/S + Bias, `ds-quality`, CLT Lab, ghép cặp, χ² | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH06** Ước lượng tham số | `chuong-6.pdf` · 6 trang (28–33) | 5 (`6.1`–`6.5`) | `ch06-checkpoint` | **6** | Đủ L/E/N/S + KTC Z/t 16 gói, Wald CI Lab, Hiệu, Cỡ mẫu Lab | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH07** Kiểm định giả thuyết | `chuong-7.pdf` · 7 trang (34–40) | 5 (`7.1`–`7.5`) | `ch07-checkpoint` | **6** | Đủ L/E/N/S + Logic α/β, 16 gói + dây chuyền B, Paired t, 1 tỷ lệ, A/B | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + checkpoint | **PASS** | `ready` |
| **CH08** Hồi quy tuyến tính đơn | `chuong-8.pdf` · 7 trang (41–47) | 6 (`8.1`–`8.6`) | `ch08-capstone` | **7** | Đủ L/E/N/S + Scatter, OLS, Phần dư/`R²`, Log-transform, Suy luận β₁, CI vs PI | Đủ công thức, cây chọn dạng, bài tự luận, 3 câu gốc + đề toàn khóa | **PASS** | `ready` |

## Checklist kiểm duyệt nội dung (Content Review Checklist)

- [x] Mỗi micro-lesson có `objectiveId` duy nhất, `locate` (dự đoán trước khi mở đáp án), `explore` (widget thật + câu kiểm tra quan sát), `navigate` (trực giác → định nghĩa → ký hiệu → dẫn xuất → điều kiện → phản ví dụ → bài mẫu I-do → bài cùng làm We-do có gợi ý trung lập), `solve` (case + transfer v1 + fresh variant v2).
- [x] Không có bất kỳ chuỗi `"xem trang PDF để hiểu"` nào làm fallback nội dung trong cả 42 micro-lessons.
- [x] Toàn bộ 50 đơn vị nội dung và toàn bộ benchmark toán mục 5.3 / 9.1 / 9.2 được xác minh bằng unit test tự động trong `tests/deep-curriculum.test.mjs`.
- [x] `student-dashboard.html` không nạp sẵn `pdf.min.js`; `pdf-reader.js` chỉ lazy-load khi người học chủ động bấm mở vùng tham khảo.
