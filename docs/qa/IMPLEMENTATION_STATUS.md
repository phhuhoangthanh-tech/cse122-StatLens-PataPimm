# Đợt V9 Visual LENS (2026-12-23, nhánh `dev`)

| Hạng mục V9 | Trạng thái | Ghi chú |
|---|---|---|
| Hình tương tác bước E | Đã làm 42/42 | `js/modules/visual-lens/`, kiểm kê ở `CURRICULUM_VISUAL_AUDIT.md`. Chưa phải nghiệm thu sư phạm |
| Lỗi lý thuyết A1–A11, mục D | Đã sửa | Theo `THEORY_REVIEW.md`; mục B (chủ đề thiếu) và C (chờ quyết định) chưa làm |
| V10 bước N hai cột + thẻ mục tiêu (42 bài) | PARTIAL | `V10_MIGRATION_AND_LEARNING_AUDIT.md` |
| V10.1 lớp học trực quan (rộng, tập trung, mở rộng, t đúng df) | PARTIAL | `V10_1_VISUAL_CLASSROOM_ACCEPTANCE.md` |
| §6A sơ đồ (8 MAP, 42 bài × C/F/E/A/R) | PARTIAL | Chi tiết và phần chưa đạt ở `VISUAL_DIAGRAM_EVIDENCE.md` |
| V9-A01 (nhãn mở khóa) | Đã sửa | |
| V9-A02, A03 (cây 1.1, 100 biểu tượng 1.6) | Đã làm | |
| V9-A06 (cây chọn mô hình 4.4) | Một phần | Mới có câu hỏi dẫn đường dạng chữ |
| V9-A07 (7.1 phân phối null) | Một phần | Có miền bác bỏ, α, β, lực; β hiện ở bảng, chưa tô trên hình |
| V9-A08 (bảng sửa lỗi), A09 (mentor), A10 | Chưa làm | |
| N 3 tầng, S1 dạng tự dựng, Error DNA theo khối, đồ thị tri thức, AI mentor, hồ sơ thi | Chưa làm | |
| Trình đọc màn hình, bàn phím toàn tuyến, giảng viên, sinh viên thử | NOT_RUN | |

# Trạng thái triển khai MASTER PROMPT V8.1

Cập nhật: 2026-12-23 · nhánh `dev` · nền trước đợt checkpoint: `7b3657b`

## Tổng quan

| Phạm vi | Trạng thái | Ghi chú |
|---|---|---|
| FULL_PRODUCT | chưa đạt | Còn nhiều cổng 12/12.1/12.2 chưa kiểm |
| LOCAL_CURRICULUM (42 bài) | chưa đạt | S2/S3 tự dựng có ở 42/42 bài; kiểm toán N theo rubric 8 trục: 0/42 |
| COMPETITION_RELEASE | NOT_RUN | |
| REMOTE_AI + BENCHMARK | NOT_RUN | Chưa được cấp quyền dùng API trả phí |
| HUMAN_PILOT | NOT_RUN | |
| PUBLIC_DEPLOYMENT | NOT_RUN | Chỉ làm việc trên `dev` |

## Kiểm thử đã chạy

- `node --test tests/`: 42/42 pass. Phần lớn test cũ kiểm tra cấu trúc; không chứng minh chất lượng sư phạm.
- `tests/constructed-*.test.mjs`: đáp án S2/S3 của 42 bài được tính lại từ dữ liệu đề (liệt kê, tổ hợp, mô men, tích phân số, OLS từ định nghĩa). Giá trị tới hạn t, z và một số giá trị mũ lấy từ đề.
- Trình duyệt (local, tự động, 375px): 84/84 nhiệm vụ hiển thị; nộp sai một ô chỉ báo đúng ô đó; luyện lại rồi nộp đúng được chấm đúng; không tràn ngang; console không lỗi.
- Chưa kiểm: thao tác bằng bàn phím, trình đọc màn hình, các bước L/E/N.

## Thay đổi nội dung

- Checkpoint và Ôn thi: 15 câu trắc nghiệm có in sẵn phép tính hoặc chỉ cần chọn con số được thay bằng nhiệm vụ tự dựng (`variantId` `cv2`, đề tích hợp `mock-v2`). Kiểm trên trình duyệt 375px: 15/15 ở checkpoint, 15/15 ở Ôn thi, 7/7 ở đề tích hợp, cả nộp sai và nộp đúng.
- Sửa lỗi có sẵn: trang Ôn thi tràn ngang ở 375px do thẻ công thức.
- Còn 14 câu trắc nghiệm khái niệm trong checkpoint; phương án đúng thường dài hơn phương án sai nên vẫn có thể đoán theo hình thức.
- Cả 42 bài: S2 và S3 là nhiệm vụ tự dựng, bắt buộc viết lý do (chưa chấm tự động).
- Test `v8-salc-ai.test.mjs` từng cố định đáp án đơn 0,36 / 0,2 của 1.6; cập nhật vì nội dung đổi có chủ đích.

## Giới hạn đã biết

- Nhiều ô ở CH03–CH07 chưa gắn mã ngộ nhận cụ thể, nên Error DNA chỉ ghi lỗi chung. Đường học lại dẫn tới bài, chưa tới đúng khối trong bài.
- Mỗi bài chỉ có một đề S2 và một đề S3; chưa đủ họ đề cho ôn D+1/3/7/14/30.
- Đề và đáp án nằm trong mã phía trình duyệt; không phải hệ thống thi bảo mật.
- Chưa có giảng viên duyệt học thuật.

## 42 bài

"PARTIAL" = đã có S2/S3 tự dựng nhưng N chưa được kiểm toán. "FAIL" = S2 hoặc S3 chưa đạt hợp đồng 3.13 (trắc nghiệm hoặc chỉ nhập một số). Số ví dụ và số bước lập luận chỉ là số đếm. Ánh xạ NS81 theo thứ tự và chủ đề, chưa đối chiếu PDF.

| ID | lesson | ví dụ mẫu | bước lập luận | S2 | S3 | S | N rubric |
|---|---|---:|---:|---|---|---|---|
| NS81-1.1 | ch01-sample-space | 2 | 4 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.2 | ch01-event-algebra | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.3 | ch01-counting | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.4 | ch01-probability-model | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.5 | ch01-addition | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.6 | ch01-conditional | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.7 | ch01-independence | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-1.8 | ch01-total-prob-bridge | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.1 | ch02-bayes | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.2 | ch02-discrete | 2 | 3 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.3 | ch02-continuous | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.4 | ch02-joint | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-2.5 | ch02-conditional-rv | 2 | 2 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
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
| NS81-8.1 | ch08-scatter | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.2 | ch08-ols | 2 | 4 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.3 | ch08-diagnostics | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.4 | ch08-transform | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.5 | ch08-coefficient-inference | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |
| NS81-8.6 | ch08-intervals | 2 | 1 | tự dựng | tự dựng | PARTIAL | NOT_RUN |

## Các phát hiện audit

| ID | Trạng thái | Ghi chú |
|---|---|---|
| RC81-03 / A81-02 (1.6) | PARTIAL | S2/S3 tự dựng; E và We-do chưa rà lại, gợi ý S1 còn nêu sẵn 120/150 |
| RC81-04 / A81-03 (2.1) | PARTIAL | S2/S3 tự dựng; N chưa rà |
| RC81-10 / A81-09 (8.2) | PARTIAL | S2/S3 từ dữ liệu thô; lab E chưa cho tự chỉnh a, b |
| Các A81 / RC81 còn lại | NOT_RUN | Chưa kiểm chứng lại trong đợt này (một số có test cấu trúc từ trước) |

## Việc tiếp theo

1. Rà N từng bài theo rubric 8 trục (9.7) và đối chiếu PDF.
2. Viết lại 14 câu trắc nghiệm khái niệm còn lại để không đoán được theo độ dài phương án.
3. Gắn mã ngộ nhận cho các ô còn thiếu và đường học lại đúng khối.
4. Thêm đề mới cho các kỳ ôn giãn cách.
5. Giảng viên duyệt học thuật.
