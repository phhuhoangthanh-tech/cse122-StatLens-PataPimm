# V10 — đối chiếu và nghiệm thu

Trạng thái chung: **PARTIAL**. Không phải PRODUCT_LOCAL_FULL.

## Giữ từ V9
Lộ trình 8 chương, hình tương tác bước E, sơ đồ §6A (bản đồ chương, C/F/A/R), bài S2/S3, checkpoint, Error DNA, chế độ ôn thi và đọc PDF. V10 không xóa phần nào; hai ví dụ mẫu cũ giữ nguyên chữ, đổi sang bố cục hai cột.

## Thêm ở V10
- Bước N: 4 cặp chữ–hình mỗi bài (ví dụ từ tình huống thật, 2 ví dụ mẫu, bài cùng làm): 168 cặp. Mã: `visual-lens/examples.js`, `curriculum/n-stage.js`, `curriculum/n-data-1..3.js`.
- Thẻ “Học được gì / Hiểu được gì / Dùng ra sao” và mục tiêu 8 chương (`curriculum/v10-atlas.js`, sinh từ prompt).
- Sai bài cùng làm → nút quay lại Ví dụ 1.
- HOF/callback: `lessonExamples` (map), `mountNExamples`; callback `onStepChange` (nhớ bước), `onRegionSelect` (đưa focus về bước), `renderGuided(slot, onResult)`.

## Đã kiểm
- `node --test tests/`: 59 test đạt, gồm khóa tô trỏ đúng phần tử, số bước khớp bài mẫu, ô kết quả bị che trước bước, tính lại độc lập các số chính của ví dụ tình huống 1.1, 1.6, 2.1, 4.1, 4.2, 6.2–6.5, 7.4, 7.5, 8.2, 8.6.
- Trình duyệt, tự động 42 bài ở 1280px và 375px: 168 cặp; 1280px cả 168 nằm hai cột; bấm hết các bước không lỗi, không NaN, chữ trong SVG không bị cắt, trang không tràn ngang.
- Xem bằng mắt chỉ một số hình (1.1, 1.6, 4.3, 8.2). Phần lớn 168 hình **chưa được người nào đọc lại**.

## Chưa đạt
| Gate | Trạng thái | Còn thiếu |
|---|---|---|
| V10-LO01 | một phần | Có K/C/T riêng 42 bài; chưa nối objective → rubric S → repair |
| V10-LO02 | một phần | Chưa thử 768/360px, zoom, bàn phím |
| V10-LO03 | một phần | Hình chỉ đổi theo bước; chọn vùng chỉ nhảy bước, chưa đổi tham số trong N |
| V10-LO04 | NOT_RUN | Chưa có người mới học hoặc giảng viên đọc |
| V10-LO05 | chưa đạt | Rubric chưa tách kiến thức / hiểu / vận dụng |
| V10-LO06 | chưa đạt | Error DNA chưa gắn lỗi với đúng hình ngoài nút quay lại Ví dụ 1 |
| V10-LO07 | NOT_RUN | Chưa rà độc lập từng câu ứng dụng |
| V10-LO08 | một phần | Chỉ chạy test tự động; PDF, mentor, graph, ôn thi chưa thử tay |

- AI Mentor không thay đổi.
- Hướng dẫn đọc: ví dụ 1 đủ 3 ý theo prompt; ví dụ 2–3 dùng “Nhìn đâu” riêng và “Hiểu gì” chung của bài; bài cùng làm chỉ có “Nhìn đâu”. Một số câu “Dùng thế nào” gợi thao tác mà hình N không làm được, phải sang bước E và chưa chắc E có đúng thao tác đó.
- N3 của ví dụ 1 là đoạn điều kiện/giới hạn ngắn; chưa viết thêm chứng minh mới.

## 42 bài
Loại hình: T bảng, B cột, R cây, D mật độ, P điểm–đường, I khoảng, F sơ đồ ô.

| Bài | lessonId | 4 hình | Số bước | Kiểm bố cục và bước | Người rà toán/lý thuyết | K/C/T | Hướng dẫn đọc | Error DNA | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| 1.1 | ch01-sample-space | R T R R | 4/3/3/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.2 | ch01-event-algebra | T T T T | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.3 | ch01-counting | F F F F | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.4 | ch01-probability-model | T B B B | 3/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.5 | ch01-addition | T T B B | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.6 | ch01-conditional | T T T T | 4/3/3/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.7 | ch01-independence | R F R B | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 1.8 | ch01-total-prob-bridge | R R R R | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 2.1 | ch02-bayes | T T B T | 4/3/2/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 2.2 | ch02-discrete | T B T B | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 2.3 | ch02-continuous | D D D D | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 2.4 | ch02-joint | T D T D | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 2.5 | ch02-conditional-rv | T T T T | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 3.1 | ch03-expectation | T B T T | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 3.2 | ch03-variance | I T B B | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 3.3 | ch03-linear-transform | T B T T | 3/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 3.4 | ch03-correlation | P T B T | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 4.1 | ch04-binomial | B B B B | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 4.2 | ch04-hypergeometric | T B T F | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 4.3 | ch04-normal | D D D D | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 4.4 | ch04-select-model | F F F F | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 5.1 | ch05-sampling | T F T F | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 5.2 | ch05-descriptive | T T T T | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 5.3 | ch05-clt | T D D T | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 5.4 | ch05-difference | T B B T | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 5.5 | ch05-chi-square | T D D D | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 6.1 | ch06-point-estimate | I B B F | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 6.2 | ch06-mean-ci | I I I I | 3/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 6.3 | ch06-proportion-ci | I I I T | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 6.4 | ch06-difference-ci | I I I I | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 6.5 | ch06-sample-size | T T T B | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 7.1 | ch07-hypothesis-logic | B F B F | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 7.2 | ch07-one-mean | D D D T | 3/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 7.3 | ch07-two-means | T D D T | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 7.4 | ch07-one-proportion | B D D D | 3/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 7.5 | ch07-ab | T T T T | 4/3/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.1 | ch08-scatter | P P P P | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.2 | ch08-ols | P P P P | 4/4/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.3 | ch08-diagnostics | T B B B | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.4 | ch08-transform | T P P P | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.5 | ch08-coefficient-inference | I I I T | 3/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |
| 8.6 | ch08-intervals | P I I F | 4/2/4/0 | ĐẠT (tự động) | CHƯA | có | có (chung) | một phần | PARTIAL |

> Đợt sau: xem [V10_1_VISUAL_CLASSROOM_ACCEPTANCE.md](V10_1_VISUAL_CLASSROOM_ACCEPTANCE.md). Bảng trên mô tả trạng thái ở `020508a`.
