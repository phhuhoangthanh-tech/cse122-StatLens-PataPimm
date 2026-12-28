# 04I · Ma trận bước N (42 bài × 10 ca)

Phiên bản: nội dung dựng `VERSION=1`; nền 79b7c54. Trình duyệt headless ở 1366×768, 360×800, 683×384 (giả lập thay cho phóng 200%). Không có thiết bị thật, người học thật hay người thứ hai soát toán.
Chạy lại: mở máy chủ tĩnh rồi `QA_BASE=http://localhost:<cổng> node tests/qa-04d/nbuilder.mjs <thư-mục> [mã bài]`. Route: `student-dashboard.html#curriculum/<chương>/lens/<lessonId>/N`, thẻ thứ tư.

Ký hiệu: **P** ca chạy đạt đủ nội dung nêu dưới; **P\*** đạt phần đã tự động hóa, phần còn lại CHƯA CHẠY; **P†** xem ghi chú.

| Ca | Đã kiểm | Chưa kiểm |
|---|---|---|
| I01 | mở thẳng N và đi từ E, đúng đề đúng bài | |
| I02 | nhảy tới/lui giữa các bước | phóng to/thu nhỏ hình |
| I03 | dựng đúng theo đường chuẩn, chọn đúng | cách viết tương đương chỉ kiểm bằng `node --test` |
| I04 | ngộ nhận A nhận đúng phản hồi của A | |
| I05 | ngộ nhận B, không lặp phản hồi A | |
| I06 | chưa biết, câu sai cú pháp, hoàn tác, xem mẫu, đặt lại | |
| I07 | câu đổi điều kiện | quay về điều kiện gốc, ca biên riêng |
| I08 | không lộ cách làm trước khi thử, dựng số mới, sang S | ô tự giải thích không chấm |
| I09 | tải lại khôi phục; hồ sơ khác không thấy | đổi sang bài khác rồi quay lại |
| I10 | không tràn ngang, không NaN, Enter chọn được, lỗi JS | trình đọc màn hình, phóng 200% thật, thiết bị thật |

| Bài | lessonId | I01 | I02 | I03 | I04 | I05 | I06 | I07 | I08 | I09 | I10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.1 | `ch01-sample-space` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.2 | `ch01-event-algebra` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.3 | `ch01-counting` | P | P* | P* | P | P | P | P* | P* | P* | P† |
| 1.4 | `ch01-probability-model` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.5 | `ch01-addition` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.6 | `ch01-conditional` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.7 | `ch01-independence` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 1.8 | `ch01-total-prob-bridge` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 2.1 | `ch02-bayes` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 2.2 | `ch02-discrete` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 2.3 | `ch02-continuous` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 2.4 | `ch02-joint` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 2.5 | `ch02-conditional-rv` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 3.1 | `ch03-expectation` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 3.2 | `ch03-variance` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 3.3 | `ch03-linear-transform` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 3.4 | `ch03-correlation` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 4.1 | `ch04-binomial` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 4.2 | `ch04-hypergeometric` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 4.3 | `ch04-normal` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 4.4 | `ch04-select-model` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 5.1 | `ch05-sampling` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 5.2 | `ch05-descriptive` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 5.3 | `ch05-clt` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 5.4 | `ch05-difference` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 5.5 | `ch05-chi-square` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 6.1 | `ch06-point-estimate` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 6.2 | `ch06-mean-ci` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 6.3 | `ch06-proportion-ci` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 6.4 | `ch06-difference-ci` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 6.5 | `ch06-sample-size` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 7.1 | `ch07-hypothesis-logic` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 7.2 | `ch07-one-mean` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 7.3 | `ch07-two-means` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 7.4 | `ch07-one-proportion` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 7.5 | `ch07-ab` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.1 | `ch08-scatter` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.2 | `ch08-ols` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.3 | `ch08-diagnostics` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.4 | `ch08-transform` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.5 | `ch08-coefficient-inference` | P | P* | P* | P | P | P | P* | P* | P* | P* |
| 8.6 | `ch08-intervals` | P | P* | P* | P | P | P | P* | P* | P* | P* |

P†: trong lượt chạy đủ, 1.3 ở 360px có một lần I10 báo `Cannot read properties of undefined (reading 'click')` (419/420). Chạy lại riêng 1.3 ba lần đều 10/10, lỗi JS 0. Nguyên nhân chưa chứng minh được.

## Theo chương
| Chương | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Số bài (cộng dồn) | 8 (8) | 5 (13) | 4 (17) | 4 (21) | 5 (26) | 5 (31) | 5 (36) | 6 (42) |

## Bằng chứng khác
- `node --test tests/`: 519/519.
- 168 ảnh bước N (trước và sau câu đổi điều kiện, 1366 và 360), đã xem qua bảng ghép: không thấy tràn hay đè chữ. Phản hồi sai được kiểm bằng nội dung chữ, không lưu ảnh.
- Cây bài 1.1: đo 0 đường đè chữ ở 1366 và 360; ở 360 chữ rất nhỏ, cần “Mở rộng hình”.
- Hồi quy: lesson11 0 ca hỏng; lessons-04h 84 lượt 0 lỗi; hooks 42×2 0 lỗi; ladders 42 thang 0 lỗi; chains 126 chuỗi 630 lượt sai 0 vấn đề.

## Còn thiếu so với I1–I4
- Cả 42 bài đã có hình riêng trong phần tự dựng (n-figures.js): hình dữ kiện ở mọi bước (7.1, 8.1, 8.3 là sơ đồ), bấm vùng để ghép ở bước dựng, hình “sau khi đổi” khi trả lời đúng. `nfigures.mjs`: 242 lượt (121 bước × 2 cỡ) 0 lỗi. Lượt chạy lại đủ sau khi thêm hình: **420/420 ca, 0 lỗi JS** (thay cho 419/420 ở trên). Nhiều hình “sau khi đổi” là sơ đồ không theo tỷ lệ; 2.1 dùng số xấp xỉ.
- Ghép bằng nút, không gõ số tự do. Phần dựng không ghi Error DNA và không tính mức thành thạo.
- Ảnh và phép đo không thay được đánh giá hiệu quả học tập.
