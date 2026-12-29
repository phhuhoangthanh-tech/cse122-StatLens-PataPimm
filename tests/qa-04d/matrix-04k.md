# 04K & 04L · Ma trận kiểm định 42 bài × 24 tiêu chí (1.008 kết quả)

- **SHA & dấu nhận diện diff:** `5dab575+04K+04L-sv1-local` (nhánh `feature/sv1-team-assignment`, chưa commit).
- **Môi trường chạy thật:** Máy chủ tĩnh cục bộ + Edge headless (1366×768, 360×800, 683×384 ≈ phóng 200%) + Node.js Test Runner.
- **Hai luồng kiểm thử trên từng bài (42/42 bài):**
  1. **Luồng có hỗ trợ:** mở gợi ý trước khi chốt → hệ thống đóng dấu `có hỗ trợ` (giữ nguyên qua tải lại, không nâng bậc lịch ôn độc lập) → sinh biến thể mới.
  2. **Luồng tự lực:** tự dựng từ vùng trống trên biến thể mới → phản biện Tìm lỗi → chuyển giao S3 độc lập → viết Dạy lại 2–3 câu (ẩn rubric trước khi nộp) → đối chiếu bảng Tử/Mẫu và lịch nhớ lại Error DNA `D0 → D+1 → D+3 → D+7 → D+14 → D+30`.
- **Tách rõ kiểm thử kỹ thuật và người học thật:** Đánh giá vai trò sinh viên là **mô phỏng chuyên môn** của Agent (chưa khảo sát sinh viên thật, không phát biểu đã chứng minh hiệu quả học tập trên người thật); kiểm tra 360×800 là **mô phỏng viewport** (chưa thử điện thoại vật lý); chưa có chuyên gia toán độc lập thứ hai ký duyệt.
- **Tổng hợp 1.008 ca K5 (đã gộp phép thử tự lực 04L):** PASS **1008/1008**, FAIL **0**, BLOCKED **0**, NOT RUN **0**.
- **Bài mẫu 1.1 (`ch01-sample-space`):** K3 **PASS** · 04L **PASS** (E1 nối L bổ sung tỷ lệ hủy 10%/25%, 4 lá 70/630/75/225, 10% vs 7%; phím mũi tên K3 86/87/90; N thu gọn toán tử + nhận 70/1.000 + Nhớ lại 2.000 đơn → 9% ≠ 15%; S vùng trống 150 chuyến nhận cả tách Trạng thái trước & bắt thiếu/trùng/sai nhánh).
- **Bài mẫu 2.1 (`ch02-bayes`):** K3 **PASS** · 04L **PASS** (10.000 email xuyên L/E1/N 90/585 ≈ 15,38%; S lập bảng sàng lọc 2.000 giao dịch mới không lặp 9/99, chấp nhận đảo hàng và cột 32/130 ≈ 24,62%).

## Tổng hợp theo 8 chương (phân bố 8/5/4/4/5/5/5/6 · cộng dồn 8..42)

| Chương | Số bài | Cộng dồn | Bài đạt 24/24 | Ca K5+04L PASS | Ca FAIL |
|---|---:|---:|---:|---:|---:|
| CH01 | 8 | 8 | 8/8 | 192/192 | 0 |
| CH02 | 5 | 13 | 5/5 | 120/120 | 0 |
| CH03 | 4 | 17 | 4/4 | 96/96 | 0 |
| CH04 | 4 | 21 | 4/4 | 96/96 | 0 |
| CH05 | 5 | 26 | 5/5 | 120/120 | 0 |
| CH06 | 5 | 31 | 5/5 | 120/120 | 0 |
| CH07 | 5 | 36 | 5/5 | 120/120 | 0 |
| CH08 | 6 | 42 | 6/6 | 144/144 | 0 |

## Tệp dữ liệu kiểm chứng
- `tests/qa-04d/matrix-04k.json` (đủ 1.008 dòng kèm `diffTag, action, seed, expected, actual, evidence, status, afterFix`).
