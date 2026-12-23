# Trạng thái triển khai MASTER PROMPT V8.1

Cập nhật: 2026-12-23 · nhánh `dev` · nền trước đợt CH03–CH07: `1ccd51a`

## Tổng quan

| Phạm vi | Trạng thái | Ghi chú |
|---|---|---|
| FULL_PRODUCT | chưa đạt | Còn nhiều cổng 12/12.1/12.2 chưa kiểm |
| LOCAL_CURRICULUM (42 bài) | chưa đạt | S2/S3 tự dựng có ở 26/42 bài; kiểm toán N theo rubric 8 trục: 0/42 |
| COMPETITION_RELEASE | NOT_RUN | |
| REMOTE_AI + BENCHMARK | NOT_RUN | Chưa được cấp quyền dùng API trả phí |
| HUMAN_PILOT | NOT_RUN | |
| PUBLIC_DEPLOYMENT | NOT_RUN | Chỉ làm việc trên `dev` |

## Kiểm thử đã chạy

- `node --test tests/`: 39/39 pass. Phần lớn test cũ kiểm tra cấu trúc; không chứng minh chất lượng sư phạm.
- `tests/constructed-tasks.test.mjs` và `tests/constructed-ch03-ch07.test.mjs`: đáp án S2/S3 của 26 bài được tính lại từ dữ liệu đề (mô men, tổ hợp, tích phân số cho Φ). Giá trị tới hạn t và z lấy từ đề, không tính lại.
- Trình duyệt (local, tự động): 52/52 nhiệm vụ của 26 bài hiển thị, nộp đúng và không tràn ngang ở 375px; console không lỗi. Lượt này dùng đáp án của đề nên chỉ kiểm hiển thị và chấm, không kiểm toán học.
- Chưa kiểm: đường nộp sai của từng bài, thao tác bằng bàn phím, L/E/N.

## Thay đổi nội dung

- 1.6, 2.1, 8.2 và toàn bộ CH03–CH07: S2 và S3 là nhiệm vụ tự dựng, bắt buộc viết lý do (chưa chấm tự động).
- Test `v8-salc-ai.test.mjs` từng cố định đáp án đơn 0,36 / 0,2 của 1.6; cập nhật vì nội dung đổi có chủ đích.

## Giới hạn đã biết

- Nhiều ô chưa gắn mã ngộ nhận cụ thể, nên Error DNA chỉ ghi lỗi chung, chưa dẫn đến đúng khối bài cần học lại.
- Mỗi bài chỉ có một đề S2 và một đề S3; chưa đủ họ đề cho ôn D+1/3/7/14/30.
- Đề và đáp án nằm trong mã phía trình duyệt; không phải hệ thống thi bảo mật.
- Chưa có giảng viên duyệt học thuật.

## 42 bài

"PARTIAL" = đã có S2/S3 tự dựng nhưng N chưa được kiểm toán. "FAIL" = S2 hoặc S3 chưa đạt hợp đồng 3.13 (trắc nghiệm hoặc chỉ nhập một số). Số ví dụ và số bước lập luận chỉ là số đếm. Ánh xạ NS81 theo thứ tự và chủ đề, chưa đối chiếu PDF.

| ID | lesson | ví dụ mẫu | bước lập luận | S2 | S3 | S | N rubric |
|---|---|---:|---:|---|---|---|---|
| NS81-1.1 | ch01-sample-space | 2 | 4 | nhập 1 số | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.2 | ch01-event-algebra | 2 | 3 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.3 | ch01-counting | 2 | 3 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.4 | ch01-probability-model | 2 | 3 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.5 | ch01-addition | 2 | 3 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.6 | ch01-conditional | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.7 | ch01-independence | 2 | 2 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-1.8 | ch01-total-prob-bridge | 2 | 2 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-2.1 | ch02-bayes | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.2 | ch02-discrete | 2 | 3 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-2.3 | ch02-continuous | 2 | 2 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-2.4 | ch02-joint | 2 | 2 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-2.5 | ch02-conditional-rv | 2 | 2 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-3.1 | ch03-expectation | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-3.2 | ch03-variance | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-3.3 | ch03-linear-transform | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-3.4 | ch03-correlation | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-4.1 | ch04-binomial | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-4.2 | ch04-hypergeometric | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-4.3 | ch04-normal | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-4.4 | ch04-select-model | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-5.1 | ch05-sampling | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-5.2 | ch05-descriptive | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-5.3 | ch05-clt | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-5.4 | ch05-difference | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-5.5 | ch05-chi-square | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-6.1 | ch06-point-estimate | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-6.2 | ch06-mean-ci | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-6.3 | ch06-proportion-ci | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-6.4 | ch06-difference-ci | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-6.5 | ch06-sample-size | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-7.1 | ch07-hypothesis-logic | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-7.2 | ch07-one-mean | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-7.3 | ch07-two-means | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-7.4 | ch07-one-proportion | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-7.5 | ch07-ab | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.1 | ch08-scatter | 2 | 1 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-8.2 | ch08-ols | 2 | 4 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.3 | ch08-diagnostics | 2 | 1 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-8.4 | ch08-transform | 2 | 1 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-8.5 | ch08-coefficient-inference | 2 | 1 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |
| NS81-8.6 | ch08-intervals | 2 | 1 | trắc nghiệm | trắc nghiệm | FAIL | NOT_RUN |

## Các phát hiện audit

| ID | Trạng thái | Ghi chú |
|---|---|---|
| RC81-03 / A81-02 (1.6) | PARTIAL | S2/S3 tự dựng; E và We-do chưa rà lại, gợi ý S1 còn nêu sẵn 120/150 |
| RC81-04 / A81-03 (2.1) | PARTIAL | S2/S3 tự dựng; N chưa rà; Ôn thi CH02 chưa sửa |
| RC81-10 / A81-09 (8.2) | PARTIAL | S2/S3 từ dữ liệu thô; lab E chưa cho tự chỉnh a, b |
| Các A81 / RC81 còn lại | NOT_RUN | Chưa kiểm chứng lại trong đợt này (một số có test cấu trúc từ trước) |

## Việc tiếp theo

1. S2/S3 tự dựng cho 16 bài còn lại (CH01: 7, CH02: 4, CH08: 5).
2. Rà N từng bài theo rubric 8 trục (9.7) và đối chiếu PDF.
3. Checkpoint 8 chương và Ôn thi: thay câu trắc nghiệm lộ phép tính.
4. Gắn mã ngộ nhận và đường học lại chính xác cho từng ô.
5. Cần giảng viên duyệt học thuật.
