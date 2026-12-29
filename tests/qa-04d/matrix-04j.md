# 04J · What-if Lab bước E — ma trận QA

Nguồn: `node tests/qa-04d/elab.mjs <thư-mục>` trên Edge headless, máy chủ tĩnh cục bộ, ngày 2026-12-28, nền HEAD c10cafa + thay đổi 04J.
Route mỗi bài: `student-dashboard.html#curriculum/<chương>/lens/<ID>/E`. Phiên bản thí nghiệm: 1. Ảnh và log JSON nằm ngoài repo.
360×800 và 683×384 là giả lập khung nhìn; **chưa thử trên thiết bị thật**. Lỗi JS ghi nhận: 0.

## Theo chương

| Chương | Số bài | Ca J PASS |
|---|---:|---:|
| CH01 | 8 | 96/96 |
| CH02 | 5 | 60/60 |
| CH03 | 4 | 48/48 |
| CH04 | 4 | 48/48 |
| CH05 | 5 | 60/60 |
| CH06 | 5 | 60/60 |
| CH07 | 5 | 60/60 |
| CH08 | 6 | 72/72 |

## Theo bài và ca

| Bài | ID | Kịch bản dự đoán → kỳ vọng | Thử thách: mức đạt đầu/tối ưu | J01 | J02 | J03 | J04 | J05 | J06 | J07 | J08 | J09 | J10 | J11 | J12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.1 | `ch01-sample-space` | x: 70→90, down | x=87 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.2 | `ch01-event-algebra` | j: 12→20, down | j=15 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.3 | `ch01-counting` | roles: 0→1, up | k=3 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.4 | `ch01-probability-model` | a: 5→7, up | a=5 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.5 | `ch01-addition` | j: 8→0, up | j=8 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.6 | `ch01-conditional` | v: 135→300, same | u=5 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.7 | `ch01-independence` | j: 20→30, up | j=20 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1.8 | `ch01-total-prob-bridge` | w: 60→80, down | w=67 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2.1 | `ch02-bayes` | g: 10→50, up | g=92 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2.2 | `ch02-discrete` | p: 50→90, down | p=50 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2.3 | `ch02-continuous` | a: 2→4, same | L=3 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2.4 | `ch02-joint` | m: 10→12, up | m=12 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2.5 | `ch02-conditional-rv` | d: 30→50, same | d=40 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 3.1 | `ch03-expectation` | p: 30→60, up | p=60 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 3.2 | `ch03-variance` | d: 1→5, up | d=5 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 3.3 | `ch03-linear-transform` | b: 3→10, same | a=-2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 3.4 | `ch03-correlation` | e: 3→1, down | e=1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 4.1 | `ch04-binomial` | p: 50→90, down | p=65 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 4.2 | `ch04-hypergeometric` | back: 0→1, up | L=65 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 4.3 | `ch04-normal` | s: 10→5, down | c=80 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 4.4 | `ch04-select-model` | back: 1→0, down | D=4 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5.1 | `ch05-sampling` | more: 0→200, same | both=1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5.2 | `ch05-descriptive` | x: 7→70, up | x=19 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5.3 | `ch05-clt` | n: 4→16, down | n=16 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5.4 | `ch05-difference` | swap: 0→1, down | m=32 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5.5 | `ch05-chi-square` | known: 0→1, up | n=10 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6.1 | `ch06-point-estimate` | n: 3→12, down | seed=2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6.2 | `ch06-mean-ci` | level: 1→2, up | level=2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6.3 | `ch06-proportion-ci` | n: 100→400, down | n=400 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6.4 | `ch06-difference-ci` | swap: 0→1, down | a=-3 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6.5 | `ch06-sample-size` | E: 2→1, up | E=1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7.1 | `ch07-hypothesis-logic` | alpha: 1→0, down | p=0.05 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7.2 | `ch07-one-mean` | x: 248→247, down | x=248 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7.3 | `ch07-two-means` | k: 0→10, up | k=20 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7.4 | `ch07-one-proportion` | x: 60→70, up | x=60 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7.5 | `ch07-ab` | n: 200→800, down | n=350 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.1 | `ch08-scatter` | y: 10→0, down | y=2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.2 | `ch08-ols` | b0: 1→2, up | b1=2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.3 | `ch08-diagnostics` | f: 0→3, same | f=1 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.4 | `ch08-transform` | g: 2→3, up | g=2 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.5 | `ch08-coefficient-inference` | e: 0.283→0.1, up | e=0.189 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8.6 | `ch08-intervals` | x: 3→5, up | x=3 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

## Cổng bài 1.1 và ca phụ

- G-lá: PASS — phản hồi cũ bị bỏ, hiện 137,5
- G-bảng: PASS — 10 mốc J2 
- G-bước: PASS — 90% ở bước 5% và 1%
- G-xu: PASS — xu–xúc xắc và hai nút đặt lại riêng
- J04a (kịch bản dự đoán đặt đúng tham số, 42 bài): 42/42 PASS.

## Lỗi đã thấy và đã sửa trong đợt

- Vẽ lại làm tự gập khối đang mở (xu–xúc xắc).
- Đồ thị 101 điểm chồng thành dải; đám điểm thiếu số trên trục; bảng cắt cột ở 360px.
- Bài 6.1 bắt đoán chiều của kết quả ngẫu nhiên; bài 3.4 có thử thách đã đạt sẵn.
- Thử thách 1.1 lộ mức nhỏ nhất khi mới đạt chưa tối ưu.

## Giới hạn

- Kỳ vọng của J02–J06 lấy từ cùng mô hình `e-specs.js`; kiểm độc lập nằm ở `tests/v12-elab.test.mjs` (bảng J2 của 1.1, mốc J4 tính tay). Chưa có người thứ hai rà toán.
- J12 kiểm đổi nhanh và chuyển bài; không đo số listener trực tiếp (dùng gán `host.onclick` nên không cộng dồn).
- Không ghi Error DNA từ What-if Lab (dự đoán chỉ là tín hiệu tạm thời); chưa dùng mã lỗi Error DNA thật như J3 yêu cầu.
- Kéo điểm trực tiếp trên Venn/đám điểm chưa có; thay bằng thanh trượt và ô nhập.
- Mô phỏng chạy đồng bộ, tối đa 10.000 lượt, không có nút dừng.
- Liên kết dự đoán từ bước L sang E (J2) chưa làm.
