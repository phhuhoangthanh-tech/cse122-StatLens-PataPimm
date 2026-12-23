# Bằng chứng sơ đồ V9 §6A

Trạng thái chung: **PARTIAL**. Đã có 8 bản đồ và đủ năm vai trò cho 42 bài; chưa đạt trọn V9-DQ01…08.

## Mã và chỗ gọi

| Vai trò | visualId | Nơi hiển thị | Mã | Callback |
|---|---|---|---|---|
| C khái niệm | C-<lessonId> | bước L | roles.js `conceptHtml`, dữ liệu diagrams.js | không |
| F dựng công thức | F-<lessonId> | bước N | roles.js `mountFormula` | `onSubmit` → `markStepEvidence('N')` |
| E khám phá | E-<lessonId> | bước E | widget.js `createVisualWidget` | `onObservation` → bằng chứng E |
| A ứng dụng | A-<lessonId> | bước S | roles.js `applyHtml` | không |
| R truy hồi | R-<lessonId> | bước S (thu gọn) | roles.js `recallSpec`, `mountRecall` | `onObservation` → lưu recall, không đổi trạng thái S |
| Bản đồ | MAP-CH0n | đầu mục Học hiểu sâu | maps.js, roles.js `mapHtml` | link tới route bài |

## Đã kiểm

- `node --test tests/`: nút canonical, không chu trình tiên quyết, đủ C/F/A/R cho 42 bài, R dùng dữ kiện mới, ô trước kết quả không lộ đáp số đang hỏi, 5 oracle tính tay (1.5, 2.1, 4.2, 5.4, 7.5).
- Trình duyệt 375px, tự động cho 42 bài: C, F, A, R hiển thị; F và R chấm đúng đáp án solver; lưu recall không đổi trạng thái S; không tràn ngang.
- Đáp số trong bảng 42 bài bên dưới lấy từ solver (trừ 5 oracle nói trên), không phải kiểm toán độc lập.

## Chưa đạt hoặc chưa kiểm

- C và A là sơ đồ ô chữ dùng chung bố cục, chưa phải hình toán riêng từng bài như DQ02 đòi.
- Hình E chưa được rà lại theo wireframe và fixture từng DIA trong §6A.3.
- F là chuỗi ô tính ngắn, chưa có chứng minh, phản ví dụ và đủ điều kiện từng bước (DQ04).
- DQ05: Error DNA chưa dẫn về đúng sơ đồ; A chưa yêu cầu người học tự dựng.
- DQ06: chưa chạy 360/768px, bàn phím toàn tuyến, trình đọc màn hình, reduced-motion.
- Cầu nối chương trên bản đồ mới là chữ, chưa là link. Chưa có zoom/pan.
- Chưa lưu ảnh chụp bàn giao; chưa có giảng viên hay sinh viên thử.

## Bản đồ

| MAP | Số nút | Cạnh cần trước | Cạnh đối chiếu | Trình duyệt |
|---|---|---|---|---|
| MAP-CH01 | 8 | 9 | 1 | đủ nút và link ở 375px; hình xem bằng mắt: có |
| MAP-CH02 | 5 | 4 | 1 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH03 | 4 | 4 | 0 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH04 | 4 | 3 | 0 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH05 | 5 | 4 | 0 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH06 | 5 | 6 | 0 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH07 | 5 | 4 | 2 | đủ nút và link ở 375px; hình xem bằng mắt: không |
| MAP-CH08 | 6 | 6 | 0 | đủ nút và link ở 375px; hình xem bằng mắt: không |

## 42 bài (dữ kiện truy hồi)

| DIA | lessonId | Đáp số mong đợi | Trạng thái |
|---|---|---|---|
| DIA-1.1 | ch01-sample-space | p=0.3333 | PARTIAL |
| DIA-1.2 | ch01-event-algebra | regions=a+b; count=45 | PARTIAL |
| DIA-1.3 | ch01-counting | count=6 | PARTIAL |
| DIA-1.4 | ch01-probability-model | p=0.6154 | PARTIAL |
| DIA-1.5 | ch01-addition | union=0.16; one=13; none=84 | PARTIAL |
| DIA-1.6 | ch01-conditional | den=200; num=150; p=0.75 | PARTIAL |
| DIA-1.7 | ch01-independence | cond=0.25; p=0.1; ind=no | PARTIAL |
| DIA-1.8 | ch01-total-prob-bridge | p=0.022; post=0 | PARTIAL |
| DIA-2.1 | ch02-bayes | tp=90; fp=495; precision=0.1538 | PARTIAL |
| DIA-2.2 | ch02-discrete | F=0.6; S=0.1 | PARTIAL |
| DIA-2.3 | ch02-continuous | area=0.75; height=1; point=0 | PARTIAL |
| DIA-2.4 | ch02-joint | v=0.3 | PARTIAL |
| DIA-2.5 | ch02-conditional-rv | c=0.3333; ind=no | PARTIAL |
| DIA-3.1 | ch03-expectation | e=250 | PARTIAL |
| DIA-3.2 | ch03-variance | mean=5; var=1; sd=1 | PARTIAL |
| DIA-3.3 | ch03-linear-transform | mean=20; var=36; sum=25 | PARTIAL |
| DIA-3.4 | ch03-correlation | cov=-3.1667; r=-0.9812 | PARTIAL |
| DIA-4.1 | ch04-binomial | v=0.5 | PARTIAL |
| DIA-4.2 | ch04-hypergeometric | v=0.3; min=0; max=3 | PARTIAL |
| DIA-4.3 | ch04-normal | z=1; tail=0.1587 | PARTIAL |
| DIA-4.4 | ch04-select-model | model=B; need=iid; v=0.2775 | PARTIAL |
| DIA-5.1 | ch05-sampling | w=0.058; raw=0.0533 | PARTIAL |
| DIA-5.2 | ch05-descriptive | mean=21.6; median=12; s2=462.8 | PARTIAL |
| DIA-5.3 | ch05-clt | se=4 | PARTIAL |
| DIA-5.4 | ch05-difference | se=1 | PARTIAL |
| DIA-5.5 | ch05-chi-square | df=9; q=20.25 | PARTIAL |
| DIA-6.1 | ch06-point-estimate | var=0.25; mse=4.25 | PARTIAL |
| DIA-6.2 | ch06-mean-ci | crit=1.96; margin=0.3257 | PARTIAL |
| DIA-6.3 | ch06-proportion-ci | p=0.5; m=0.2191; ok=wald | PARTIAL |
| DIA-6.4 | ch06-difference-ci | se=3.2455; zero=no | PARTIAL |
| DIA-6.5 | ch06-sample-size | n=25 | PARTIAL |
| DIA-7.1 | ch07-hypothesis-logic | p=0.0107; d=reject | PARTIAL |
| DIA-7.2 | ch07-one-mean | se=0.2077; t=-1.8051; d=reject | PARTIAL |
| DIA-7.3 | ch07-two-means | se=1.2649; t=2.3717; d=reject | PARTIAL |
| DIA-7.4 | ch07-one-proportion | z=-3.3333; d=reject | PARTIAL |
| DIA-7.5 | ch07-ab | pool=0.25; z=2.3094; d=reject | PARTIAL |
| DIA-8.1 | ch08-scatter | y=47.9; ex=out | PARTIAL |
| DIA-8.2 | ch08-ols | sse=5; b=2; a=1 | PARTIAL |
| DIA-8.3 | ch08-diagnostics | sse=23.2; r2=0; s2=7.7333 | PARTIAL |
| DIA-8.4 | ch08-transform | ln=3.6931; y=40.1711 | PARTIAL |
| DIA-8.5 | ch08-coefficient-inference | se=0.5367; df=8; t=2.9814 | PARTIAL |
| DIA-8.6 | ch08-intervals | y=6.9; wide=pi | PARTIAL |
