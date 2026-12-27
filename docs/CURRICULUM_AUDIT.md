# V11 đợt 07: nghiệm thu tích hợp (26/12/2026)

Nhánh `dev`, chưa commit. Bắt đầu trên `d312d1d`; giữa đợt, `dev` được kéo lên `1f0112d` (gộp PR #4: phân quyền giảng viên và quản trị). Quét tương tác 42 bài và quét 360 px chạy trước lần kéo; trên `1f0112d` đã chạy lại toàn bộ test và kiểm lại 4 bài ở 360 px, còn phần mới của PR #4 chưa nghiệm thu. Kết luận: **PARTIAL**. Không tuyên bố hoàn thành V11. Ma trận: `docs/lw_lesson_matrix.json` (khóa `v11_07`, `batch07`).

| Phép kiểm | Đạt/tổng | Ghi chú |
|---|---|---|
| `node --test tests/` | 254/254 | trên `1f0112d`; gồm 168 + 126 + 84 ca Mentor |
| ID trùng khớp registry, hình, ngân hàng S, ma trận | 42/42 | |
| Ít nhất 3 mẫu cho mỗi S1/S2/S3 | 126/126 | |
| 5 lần sai liên tiếp, còn lời giải và có đề khác | 630/630 lượt | ở lõi, chưa bấm trên giao diện |
| Bài 1.2: 7 biểu thức × t = 0…25 | 182/182 | 3 góc nhìn và 2 chế độ: test đợt 02 và quét giao diện, không đủ 126 tổ hợp bấm tay |
| Trình duyệt: E, N, S, mở máy | 42/42 bài | mọi điều khiển đổi hình; 210 thẻ N, 126 thẻ S; 0 lỗi console |
| Không tràn ngang ở 360×800 và 1366×768 | 42/42 sau sửa | trước sửa 40/42 ở 360 px |
| Máy tính: 24 phép chuẩn trong bài; 2+3×4 ở cả 42 bài | đạt | trang riêng: phép tính, STAT, nhị thức, Φ(0) |
| 8 checkpoint mở được, không tràn ở 360 px | 8/8 | chưa làm và nộp |
| 13 trang khác ở 360 px | 13/13 sau sửa | trang chủ từng tràn 7 px khi đã đăng nhập |

Đã sửa: một test escape của trang cấu hình phân phối còn đòi cách viết cũ sau PR #4 (mã vẫn escape); bảng trong cặp ví dụ N đẩy tràn trang (`css/lens.css`, `.ex-right`); nút đầu trang chủ tràn khi đã đăng nhập (`css/guest.css`).

Còn mở và NOT_RUN:

- Trình đọc màn hình, zoom 200% thật, điện thoại và cảm ứng thật, 1440/1920.
- Nộp đủ S1/S2/S3, 8 checkpoint và 8 dự án qua giao diện; vai giảng viên và quản trị (chỉ thấy bị chuyển về 403 với tài khoản sinh viên); PDF; hồ sơ trắng và hồ sơ nâng cấp.
- URL bài hoặc chương không tồn tại hiện trang chương, không báo “không tìm thấy”.
- Thời gian đổi bài trong tab ẩn dao động 90–360 ms qua 270 lần, không tăng đều; khung bài được thay mới mỗi lần nên listener cũ bị bỏ theo. Chưa đo bộ nhớ dài hạn.
- Rà soát của giảng viên, thử nghiệm người học (RESEARCH_NOT_RUN), bản public (PUBLIC_UNVERIFIED).

---

# V11 đợt 06: Mentor theo từng bài (26/12/2026)

Nhánh `dev`, làm trên cây đang có thay đổi đợt 03–05 chưa commit (HEAD `dbe7cbc`). Kết luận: **PARTIAL**. Máy kiểm và trình duyệt cục bộ đạt cho 42/42 bài; còn mục chưa thử ở cuối, và chưa có giảng viên rà câu chữ. Mentor vẫn là **theo quy tắc, chạy offline**, không gọi mô hình hay dịch vụ. Ma trận: `docs/lw_lesson_matrix.json` (khóa `v11_06` từng bài, `batch06`).

Trước khi sửa: `node --test tests/` 228/228 trên cây hiện tại. Đợt này không xác nhận lại nội dung đợt 03–05.

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Hội thoại cơ sở V11 (`tests/v11-quality.test.mjs`) | 168/168 | PASS |
| Câu dữ kiện cụ thể, sai tiền đề, nói khác (`tests/mentor-dna.test.mjs`) | 126/126 | PASS |
| Đồng bộ: đổi dữ kiện đọc số mới; Tự kiểm tra chỉ hướng dẫn đọc (`tests/v11-06-mentor.test.mjs`, số tính tay) | 84/84 | PASS |
| Nhiều lượt: sai lặp đổi ví dụ; đúng sau gợi ý thì rút hỗ trợ; hỏi máy khi đang làm bài | 126/126 | PASS |
| Trình duyệt: E trước/sau dự đoán, thanh trượt chính, thí nghiệm mở rộng hai chế độ, N đổi bước, câu tự kiểm, S khóa | 42/42 | PASS |
| 20 vòng đổi bài/bước/ngăn: mỗi lần hỏi 1 câu trả lời, 0 lần ghi lưu trữ, 0 yêu cầu mạng, 1 form | 20/20 | PASS |
| Toàn bộ test | 237/237 | PASS |

Lỗi đo được trước khi sửa và đã sửa:

1. Hỏi cách bấm máy trả về “Mình chưa rõ ý bạn”.
2. Hỏi số đang hiện trên hình chỉ nhận câu soạn sẵn, không đổi khi kéo thanh trượt.
3. “Vì sao chọn hợp vẫn thấy giao?” không trả lời đúng điều hỏi; ở bài 1.6 lạc sang chứng minh.
4. Tự kiểm tra bị khóa hoàn toàn thay vì hướng dẫn cách đọc.
5. Câu trả lời cũ nằm nguyên sau khi đổi dữ kiện hoặc chế độ.
6. Trang AI Tutor mở theo bài không khóa khi đang làm dở bài luyện thích ứng (chỉ khóa với bản nháp kiểu cũ).
7. Ở bước L, câu trả lời kèm lời giải của case mở đầu trong lúc đang dự đoán.

Giới hạn: Mentor trả lời theo mẫu nhận diện câu hỏi, câu ngoài mẫu sẽ được hỏi lại. Câu trả lời tính ngay nên không có khoảng “đang chờ”; việc bỏ câu cũ dựa trên so khóa ngữ cảnh. Trang AI Tutor chưa đọc hình của bài.

NOT_RUN: trình đọc màn hình, zoom 200% thật, điện thoại thật, ngắt mạng thật, rà soát của giảng viên. Điều kiện sang đợt 07: chờ chủ dự án duyệt.

---

# V11 đợt 05: đồng bộ trực quan và luyện thích ứng chương 7–8 (25/12/2026)

Nhánh `dev`. Kết luận: **PASS phạm vi máy kiểm và trình duyệt cục bộ cho 11 bài 7.1–8.6 (hoàn tất toàn khóa 42/42 bài với 378 mẫu S và 126 bài nền F); dừng đúng mốc Đợt 5/8 (không chuyển Đợt 6).** Ma trận từng bài: `docs/lw_lesson_matrix.json` (khóa `v11_05`).

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Bài trong phạm vi (7.1–7.5, 8.1–8.6) | 11/11 (cộng dồn 42/42) | PASS |
| Mẫu S soạn riêng + bài nền F (bảo tồn `8.6 ch08-intervals`) | 99 S (cộng dồn 378/378) + 33 F (126/126) | PASS |
| Oracle toán học độc lập cho 10 bài mới CH07–08 (`tests/oracles-ch7-8.mjs`) + 8.6 (`v11b`) | 132/132 mẫu | PASS |
| Chuyển đề theo lỗi / đường lỗi / ca trộn | 165/165, 33/33, 11/11 (`tests/v11-05-adaptive.test.mjs`) | PASS |
| Cặp ví dụ N, bước nào cũng đổi hình | 44/44 (`tests/v11-05-labs.test.mjs`) | PASS |
| Thí nghiệm chính (E `QUIZ_CH7_8`) và mở rộng 2 chế độ | 11/11 và 11/11 (không lộ đáp án ở Tự kiểm tra) | PASS |
| Checkpoint & Dự án chương 7–8 | 2/2, 2/2 (0 lỗi console trên trình duyệt) | PASS |
| Toàn bộ test (bao gồm `tests/v11b-templates.test.mjs` 504/504 mẫu không lộ) | 228/228 | PASS (`node --test tests/`) |

Ca kiểm chuẩn trọng tâm đã xác minh: đổi `α` chỉ đổi miền bác bỏ/sai lầm loại I còn `p-value` bất biến tại `7.1`; chọn hướng đuôi `H₁` trước dữ liệu và phân phối Student `t` thật `df = n − 1` tại `7.2`; ghép cặp `SE = s_D/√n` (`df = 4`) vs Welch vs Pooled tại `7.3`; `SE₀ = √[p₀(1−p₀)/n]` dùng `p₀` dưới `H₀` và cảnh báo `np₀ < 5` dùng nhị thức chính xác tại `7.4`; đảo chiều A/B giữ nguyên `p_pool`, `SE_pool` và `p-value` hai phía tại `7.5`; kéo điểm đòn bẩy `x = 80` cập nhật OLS/phần dư/`r` và cảnh báo ngoại suy/nhân quả tại `8.1`; bình phương tối thiểu OLS và trường hợp suy biến `Sxx = 0` tại `8.2`; thêm bộ `funnel` phân biệt cong/hình phễu/ngoại lai và `R²`, `s² = SSE/(n − 2)` tại `8.3`; biến đổi `ln y` chặn `y ≤ 0` bằng `RangeError` tại `8.4`; đổi độ tin cậy chỉ đổi `t*` và bề rộng KTC còn `SE(b)`, `t`, `df = n − 2` và `p-value` bất biến tại `8.5`; dải dự đoán `PI` (`√(1 + h)`) luôn rộng hơn `CI` (`√h`) và cả hai mở rộng khi kéo `x₀` ra xa `x̄` tại `8.6` (xác nhận không còn giới hạn độ dài 20 ký tự ở E).

Lỗi thực tế tìm thấy qua kiểm thử và đã sửa trong Đợt 5: 30 bước trùng khóa tô hình trong `n-data-3.js` và `cases/ch6-8.js`; 32 phương án sai E/N dùng chung lời giải thích trong `ch05-ch08.js`; bổ sung toàn bộ `QUIZ_CH7_8` cho 11 bài; `ch08.js` từng gắn chuỗi mô tả vào khóa hàm `lab.adjust` (`lab-widget.js` gọi như hàm) và trả chuỗi ở `say` thay vì `{ did, why, mean }`; `ch07-one-mean.view` chưa hiện giá trị `α` nên đổi `α` không làm đổi hình; `ch07-ab.lab.good` giới hạn `n ≤ 500` trong dải `50..2000` khiến `drawTask` khó rút đủ 25 đề không lặp; `quiz-ch7-8` `8.2`/`8.3` tại `y = 7`/`8` đối xứng làm SSE/R² không đổi (đã chỉnh về `y = 8`/`3`); một số mẫu Adaptive mới ban đầu thiếu khóa `sample` khớp `draw`, thiếu chặng `calc`/`check`/`meaning`, để chuỗi prefix trước `=` trong bảng/hình hoặc chữ `không xác định` trong `explain`, hoặc chọn khoảng `apart` làm `sePool`/`seCi` quá sát nhau — tất cả đã được sửa và xác nhận PASS sau sửa.

Giới hạn ghi nhận khi kiểm duyệt trình duyệt thật: hồi quy `1.2` và cả 11 bài `7.1–8.6` chạy với 0 lỗi console, 0 HTTP ≥ 400 và không `NaN`/`undefined`; ở `360x780`, nội dung và SVG lọt gọn `345px` không tràn ngang nhưng thẻ `<h1>` đầu trang bọc dòng hẹp và các hàng chip phụ cuộn ngang nội bộ; trên trình duyệt, `Sang bước S` ở cuối `N` có thể bị bỏ lỡ nếu không cuộn/điều hướng hash `#.../S/1` (kiểm mã `deep-renderer.js` xác nhận không chặn bước); screen-reader, zoom 200%, điện thoại thật và giảng viên/người học nghiệm thu thực địa chưa chạy (`NOT_RUN`).

---

# V11 đợt 04: đồng bộ trực quan và luyện thích ứng chương 5–6 (25/12/2026)

Nhánh `dev`. Kết luận: **PASS phạm vi máy kiểm và trình duyệt cục bộ cho 10 bài 5.1–6.5; dừng đúng mốc Đợt 4/8 (chưa sang Đợt 5).** Ma trận từng bài: `docs/lw_lesson_matrix.json` (khóa `v11_04`).

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Bài trong phạm vi (5.1–5.5, 6.1–6.5) | 10/10 (cộng dồn 31/42) | PASS |
| Mẫu S soạn riêng + bài nền F | 90 S (cộng dồn 279/378) + 30 F | PASS |
| Oracle toán học độc lập cho toàn bộ mẫu CH05–06 | 120/120 mẫu (`tests/oracles-ch5-6.mjs`) | PASS |
| Chuyển đề theo lỗi / đường lỗi / ca trộn | 150/150, 30/30, 10/10 (`tests/v11-04-adaptive.test.mjs`) | PASS |
| Cặp ví dụ N, bước nào cũng đổi hình | 40/40 (`tests/v11-04-labs.test.mjs`) | PASS |
| Thí nghiệm chính (E quiz-lab) và mở rộng 2 chế độ | 10/10 và 10/10 (không lộ đáp án ở Tự kiểm tra) | PASS |
| Checkpoint & Dự án chương 5–6 | 2/2, 2/2 (0 lỗi console trên trình duyệt) | PASS |
| Toàn bộ test | 218/218 | PASS (`node --test tests/`) |

Ca kiểm chuẩn trọng tâm đã xác minh: phân tầng có trọng số `W_h` vs lấy đều ở `5.1`; ngoại lệ kéo lệch trung bình & `s²` (`n − 1`) trong khi trung vị giữ nguyên ở `5.2`; `n` vs `reps` và `12/√64 = 1,5` vs `12/√16 = 3` ở `5.3`; đảo chiều hiệu giữ bất biến `SE > 0` và ghép cặp ở `5.4`; `df = n − 1` trên trục χ² ở `5.5`; trung bình mô phỏng vs tham số cố định `θ = 0` ở `6.1`; `SE = 12/√64 = 1,5`, tăng mức tin cậy làm KTC rộng hơn và tỷ lệ phủ không bị ép 95% ở `6.2`; Wald vs Wilson ở `x = 0` / `x = n` kèm cảnh báo biên ở `6.3`; đảo hiệu `[L, U] → [−U, −L]` và chứa 0 ở `6.4`; làm tròn lên `⌈n⌉` và `1/E²` ở `6.5`.

Lỗi thực tế tìm thấy qua kiểm thử và đã sửa trong Đợt 4: 17 lỗi trùng khóa tô bước N và 14 phương án sai E/N dùng chung lời giải thích; `6.5-F-a` lỗi cú pháp ngoặc `})`; `5.3-S1-a` và `6.2-S2-c` trùng tên tham số che mất helper (`n2`, `B`); `6.4-S1-c` thiếu tham số mẫu `n2`; `ch06-mean-ci` trong chế độ Tự kiểm tra bốc sai tham số `s` bước `0.001` kết hợp bộ lọc `0.5` khiến không rút được đề; `ch05-chi-square` (`df`) và `ch06-sample-size` (`n`) truyền số thay hàm `max()`; nhiều mẫu S khai báo mã lỗi ngoài bộ bước hoặc để `=` không ở đầu ô làm lộ đáp số / dẫn nhầm `focus`; `ch05-descriptive` và `ch05-clt` thiếu mẫu thứ hai cho `sample-vs-model-prop` / `dependent-se`.

Giới hạn nhỏ ghi nhận khi kiểm duyệt trình duyệt thật: ở bề rộng 360px, `main` và toàn bộ SVG nằm gọn ≤ 345px không tràn ngang nhưng thẻ `<h1>` đầu trang bị bẻ dòng hẹp và các dải nút phụ cuộn ngang nội bộ; kiểm tra screen-reader, zoom thật, điện thoại thật và giảng viên/sinh viên nghiệm thu thực địa chưa chạy (`NOT_RUN`).

---

# V11 đợt 03: đồng bộ trực quan và luyện thích ứng chương 3–4 (25/12/2026)

Nhánh `dev`, làm trên `dbe7cbc`. Kết luận: **PASS phạm vi máy kiểm và trình duyệt cục bộ cho 8 bài 3.1–4.4; dừng đúng mốc Đợt 3/8 (chưa sang Đợt 4).** Ma trận từng bài: `docs/lw_lesson_matrix.json` (khóa `v11_03`).

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Bài trong phạm vi (3.1–3.4, 4.1–4.4) | 8/8 (cộng dồn 21/42) | PASS |
| Mẫu S soạn riêng + bài nền F | 72 S (cộng dồn 189/378) + 24 F | PASS |
| Oracle toán học độc lập cho toàn bộ mẫu CH03–04 | 96/96 mẫu (`tests/oracles-ch3-4.mjs`) | PASS |
| Chuyển đề theo lỗi / đường lỗi / ca trộn | 120/120, 24/24, 8/8 (`tests/v11-03-adaptive.test.mjs`) | PASS |
| Cặp ví dụ N, bước nào cũng đổi hình | 32/32 (`tests/v11-03-labs.test.mjs`) | PASS |
| Thí nghiệm chính (E quiz-lab) và mở rộng 2 chế độ | 8/8 và 8/8 (không lộ đáp án ở Tự kiểm tra) | PASS |
| Checkpoint & Dự án chương 3–4 | 2/2, 2/2 (0 lỗi console trên trình duyệt) | PASS |
| Toàn bộ test | 208/208 | PASS (`node --test tests/`) |

Ca kiểm chuẩn trọng tâm đã xác minh: `[4, 5, 6]` (Var = 2/3) vs `[1, 5, 9]` (Var = 32/3) ở bài 3.2; biến đổi tuyến tính `a` vs `a²` và `2·Cov` ở bài 3.3; ngoại lệ kéo lệch `r`, hình chữ U `r = 0`, `x` hằng (`r` không xác định) và bất biến theo đơn vị ở bài 3.4; Siêu bội `H(5, 2, 2)` = `0,10` vs Nhị thức `B(2; 0,4)` = `0,16` ở bài 4.1–4.2; đuôi trái/phải Chuẩn và `z` ở bài 4.3; tình huống `"Chưa đủ thông tin"` ở bài 4.4.

Lỗi tìm thấy và đã sửa: 13 cặp ví dụ N có bước trùng khóa tô hình; 13 phương án sai ở E/N dùng chung lời giải thích; 6 mẫu S ban đầu làm lộ số đáp án trung gian trong `fig` hoặc văn bản bước trước (đã che bằng tiền tố `=` và đảo thứ tự bước ở `4.2-S3-a`); `ch04-normal` bổ sung lại `tail` và `within` để giữ tương thích 100% với bộ test cũ.

Giới hạn nhỏ ghi nhận khi kiểm duyệt trình duyệt thật: ở bề rộng 360px, thẻ `<h1>` đầu trang bị bẻ dòng hẹp (không gây tràn ngang `scrollWidth = 344.8 <= 360`); bài `4.4` dùng sơ đồ đường đi quyết định dạng bảng HTML (không có `<svg>`); truy cập trực tiếp `#curriculum/3/checkpoint` chuyển về bài học và cần mở Checkpoint qua thanh bên `#curriculum/3/lens/checkpoint`.

**NOT_RUN:** trình đọc màn hình, zoom 200% bằng nút trình duyệt, thiết bị điện thoại thật, giảng viên và người học đánh giá thực tế.

# V11 đợt 02: đồng bộ trực quan và luyện thích ứng chương 1–2 (25/12/2026)

Nhánh `dev`, làm trên `d59f3a9`. Kết luận: **PASS phạm vi máy kiểm tại máy cục bộ cho 13 bài 1.1–2.5; V11 chưa hoàn thành.** Ma trận từng bài: `docs/lw_lesson_matrix.json` (khóa `v11_02`). Ảnh trước/sau bài 1.2: `docs/evidence/v11-02/`.

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Bài trong phạm vi (12 đào sâu + 1.3 hồi quy) | 13/13 (cộng dồn 13/42) | PASS |
| Mẫu S soạn riêng | 117 (cộng dồn 117/378), thêm 39 bài nền | PASS |
| Chuyển đề theo lỗi / đường lỗi / ca trộn | 195/195, 39/39, 13/13 | PASS |
| Cặp ví dụ N, bước nào cũng đổi hình | 52/52 | PASS |
| Thí nghiệm chính và mở rộng | 13/13 và 13/13 | PASS |
| Checkpoint, dự án chương 1–2 | 2/2, 2/2 | PASS (bỏ trống, sai, nộp) |
| Toàn bộ test | 196/196 | PASS (`node --test tests/`) |

Lỗi tìm thấy và đã sửa: bài 1.2 và thí nghiệm mở rộng chưa đồng bộ; thang cột tự đổi làm số không đổi mà cột đổi cỡ; 16 cặp ví dụ có bước không đổi hình; nhãn đè/cắt trong cây và CDF; phương án sai nhận lời giải thích chung hoặc lạc chủ đề; mã lần làm trùng khi mất trạng thái luyện (câu trả lời bị bỏ im lặng); phân số lớn hơn 1 bị hỏi lại thay vì chấm sai.

Giới hạn: một số bộ số làm hai mã lỗi cho cùng giá trị, khi đó lõi hỏi câu phân biệt. Nháp S cũ chưa nộp vẫn giữ dạng cũ.

**NOT_RUN:** trình đọc màn hình, zoom 200% thật (mới thử khung 640×400), điện thoại thật, giảng viên và người học đánh giá.

# V11 đợt 01B: luyện từng câu theo lỗi và máy tính khoa học (24/12/2026)

Nhánh `dev`, làm trên `e36c93f`. Kết luận: **PASS phạm vi 01B ở mức máy kiểm, tại máy cục bộ**: lõi cho 42 ID, máy tính, hai bài 1.6 và 8.6. **40 bài còn lại chưa có bộ 9 mẫu** nên không được tính là đạt; chúng chạy lõi bằng 5–7 đề đã kiểm sẵn mỗi bài. Từng bài: trường `v11b` trong [lw_lesson_matrix.json](lw_lesson_matrix.json).

| Hạng mục | Đạt/tổng | Trạng thái | Bằng chứng |
|---|---|---|---|
| Kế thừa đợt 01 | 141/141 lúc bắt đầu | PASS | Chạy lại trước khi sửa; không thấy lỗi mở |
| Lõi thích ứng, hợp đồng 42 ID | 42/42 | PASS | `tests/v11b-adaptive.test.mjs`; trình duyệt 360px: 42 bài mở được, không tràn, không lỗi JS |
| Bộ mẫu 1.6 và 8.6 | 18/18, thêm 6 bài nền | PASS | `tests/v11b-templates.test.mjs`: 12 bộ số × 2 mức hỗ trợ, đáp số tính lại bằng cách khác |
| Mẫu soạn riêng cho giáo trình | 18/378 | PARTIAL | 360 mẫu còn lại thuộc đợt 02–05 |
| Máy tính khoa học | 13/13 test | PASS | `tests/v11b-calculator.test.mjs`; trang riêng và ngăn trong bài dùng chung lõi |
| Đề kiểm tra hoãn lời giải | chương 1 và 3 | PASS | Trình duyệt; các chương khác dùng chung mã, chưa thử tay |
| Toàn bộ test | 178/178 | PASS | `node --test tests/` |

## Ca thử chính

| Ca | Kỳ vọng độc lập | Thực tế |
|---|---|---|
| 1.6: 30 trong 40 trên tổng 100; 12 trong 80 trên 200; 45 trong 50 trên 300 | 75%, 15%, 90% (đếm lại từng người) | Khớp |
| 8.6: h = 0,25, s = 2 | 1 và √5 (tổng phương sai hai nguồn, ma trận (XᵀX)⁻¹) | Khớp |
| Sai 5 lần liên tiếp cùng lỗi, 1.6 và 8.6 | 5 đề khác nội dung; ngang sức → đối chiếu → chia nhỏ → về N → bài nền | Khớp; 1.6 thử cả trên trình duyệt |
| Sai ở câu nhỏ của bài chia bước | Đổi cách luyện, không thêm lỗi vào Error DNA | 5 lần sai, 4 bản ghi |
| Sai không rõ nguyên nhân | Hỏi một câu phân biệt, chỉ lưu giả thuyết | Khớp |
| Nhấn đúp, hai thẻ, tải lại | Ghi một lượt; đúng đề đang làm và đề đang chờ | Khớp |
| Đúng độc lập 2 lượt, hai bối cảnh, có S3 | Tạm đạt, nhớ lại sau 1, 3, 7 ngày | Khớp; 8.6 trên trình duyệt, đồng hồ giả +1 ngày đẩy lịch sang mốc 3 ngày |
| Ôn sai | Mở lại lỗi, chỉ xếp lịch mới sau khi đạt lại | Khớp |
| Cạn đề | Báo đã hết, không lặp | Khớp ở cả 42 bài |
| Hai hồ sơ trên một máy | Không thấy bài làm và lịch sử tính của nhau | Khớp |
| Bản nháp S2 viết trước đợt này | Mở lại đúng đề cũ | Khớp |

## Lỗi tìm thấy và đã sửa

| Lỗi | Sau |
|---|---|
| Hồi quy với x là hằng 0,1 ra phương sai giả do làm tròn | Trừ tâm chính xác, báo lỗi x không đổi |
| Sai số của hàm phân phối cũ lớn hơn 1e−9 | Φ, t, χ² đạt độ chính xác máy |
| Đề kiểm tra hiện lời giải ngay từng câu | Chỉ mở sau khi nộp cả đề; câu bỏ trống bị khóa và không ghi lỗi; luyện lại ở bài riêng |
| Hình của câu trước ghi sẵn cận trên của câu sau (8.6) | Phần đó chỉ hiện khi đã trả lời |
| Bộ số có hai cách sai cho cùng một đáp số | Loại khi sinh đề, để chẩn đoán không mơ hồ |

## Còn lại

- NOT_RUN: trình đọc màn hình, zoom 200% bằng nút của trình duyệt (chỉ thử bề rộng tương đương 640px), điện thoại thật, giảng viên duyệt, người học thử.
- Ở 40 bài chưa có mẫu riêng, S1–S3 giữ cách nộp cũ; thẻ “Luyện từng câu” mới có vòng phản hồi mới, và chẩn đoán dừng ở mức K/C/T.
- Lời giải thích nằm trong mã chạy ở trình duyệt, người mở DevTools vẫn đọc được.
- Không deploy; bản công khai chưa có đợt này.

# V11 đợt 1/8: đánh giá, Error DNA, điều hướng (24/12/2026)

Nhánh `dev`, làm trên `c73bd0b`. Kết luận: **đạt chốt đợt ở mức máy kiểm, tại máy cục bộ**. Đợt này không ghi công cho chiều sâu N và không phải là hoàn thành V11. Từng bài: trường `v11p0` trong [lw_lesson_matrix.json](lw_lesson_matrix.json).

| Hạng mục | Đạt/tổng | Trạng thái |
|---|---|---|
| Bài có dòng nghiệm thu | 42/42 | PASS (cục bộ) |
| Nhiệm vụ S1–S3 không lộ câu sau và đáp số | 126/126 | PASS (cục bộ) |
| Đề ôn sinh từ mô hình | 159/159 | PASS (cục bộ) |
| Lỗi S1 → đề ôn chưa làm → ghi một lượt, lịch sang ngày mai | 42/42 | PASS (cục bộ) |
| Checkpoint: câu nhiều lớp làm trên trình duyệt | 15/15 | PASS; 33 câu còn lại chỉ kiểm bằng test |
| MC-01, MC-02 máy tính thống kê | | KEEP_FIXED |
| RM-01, RM-02 lộ trình 8 chương | | ALREADY_FIXED_VERIFIED |

Mười chỗ nghi lộ ở S1 (1.6, 1.7, 2.3, 2.5, 3.1, 3.4, 4.3, 7.1, 7.3, 8.3): ALREADY_FIXED_VERIFIED, vì đợt trước đã tách phần tính.

## Lỗi tìm thấy và đã sửa

| Lỗi | Trước | Sau |
|---|---|---|
| Lộ kết luận | Câu vì sao nhắc lại kết luận của câu chọn ngay trên nó | Tối đa 4 lớp, lớp sau chỉ vào DOM khi lớp trước đã chốt; phần “Tình huống áp dụng” và truy hồi mở sau khi nộp |
| Đáp số nằm trong đề | 4.4, 6.1, 8.3, 8.4 hỏi lại số đã cho | Đổi câu hỏi hoặc dữ kiện |
| Đề không đủ dữ kiện | 12 bài cần z, p-value hoặc phân vị t mà không có bảng | Thêm bảng tra kèm giá trị nhiễu vào S1 và đề sinh |
| Đề sinh lặp câu cũ | Dùng lại câu phân biệt lúc sửa lỗi | Hai câu C, T riêng cho từng đề, đáp án tính lại từ mô hình |
| Củng cố bị tính là độc lập | S1, N, E đúng thì vào lịch ôn | Chỉ đề ở tình huống mới mới được tính |
| Đếm bài đến hạn | Dừng ở 5, hai trang khác nhau | Đếm đủ, Tổng quan và Error DNA dùng chung một hàm |
| “Để hôm khác” | Không có tác dụng với bài cần sửa | Ẩn tới ngày mai; sai lại thì hiện lại |
| Lịch từ checkpoint | Trỏ sai bài, 2 mục tiêu mồ côi | Trỏ đúng bài; lịch cũ tự chuyển, không mất |
| Chương chưa mở | Nút ôn dẫn tới trang bị chặn | Ghi rõ ôn được khi vào chương nào |
| Máy tính | Dữ liệu hằng cho p-value giả; n = 1 có s² = 0; “1 5” đọc thành 15; dấu phẩy mơ hồ | Báo lỗi rõ tại ô; thêm phương sai chia n; kết quả cũ ẩn khi đang sửa dữ liệu |

## Minh chứng

- `node --test tests/`: baseline 122/122. Test mới viết trước khi sửa: 14 đỏ, 2 xanh. Sau khi sửa: 141/141.
- Trình duyệt, bản mã cuối: S1–S3 của 42 bài, 159 đề sinh, 15 câu checkpoint; không lỗi JS. Bảy lần bộ dò thấy số trùng đáp số đều ở chỗ khác của trang (mã bài 5.4, ví dụ cách nhập 0,25, hình của bước khác).
- Trước khi thêm bảng tra: tải lại ở từng lớp của 126 nhiệm vụ, nháp còn đủ; 42 đường ôn; 84 đề ở 360px không tràn ngang.
- Hồ sơ rỗng, hòa 1–1, quá hạn, chưa đến hạn, chương chưa mở, lịch cũ: hai trang cùng số.
- Máy tính: 17 ca nhập, lưu, nạp, lưu trữ, tải lại, Back/Forward, mở từ menu và từ bài học, 6 bề rộng.
- Lộ trình: mở, đóng ở 9 bề rộng từ 360 đến 1920px; Enter, Space, Tab; bấm chương chưa mở; nháp còn khi đổi chế độ, bước, tập trung, Back, tải lại.
- 31 trang theo 4 vai ở 375px: không lỗi JS, không `NaN`.

## Còn lại

- NOT_RUN: trình đọc màn hình, zoom 200% bằng nút của trình duyệt (chỉ thử bề rộng tương đương 682px), giảng viên duyệt, sinh viên thử.
- Phần giải thích bằng lời không được chấm tự động.
- Bảng tra có một ô dùng được; người học vẫn có thể đoán một trong ba ô.
- `teacher-progress.html` tràn ngang 1px ở 375px, chưa sửa vì ngoài phạm vi.
- Bản công khai chưa có V11: `review.js` trả 404 và `student-dashboard.html` trùng commit `a5d59e3`. Không deploy trong đợt này.

# Đợt thực thi V11 trên 42 bài (24/12/2026)

Nền: nhánh `dev`, trên commit `7b54c42`; đã commit `c73bd0b`. Kết luận tách riêng: kỹ thuật cục bộ **PARTIAL** (còn các mục NOT_RUN bên dưới), bản công khai **PUBLIC_UNVERIFIED**, chuyên môn **NOT_RUN**, nghiên cứu **RESEARCH_NOT_RUN**. Từng bài: [lw_lesson_matrix.json](lw_lesson_matrix.json).

## Lỗi A–D

| Lỗi | Trước | Sau | Kiểm bằng |
|---|---|---|---|
| A. Error DNA mở sai bài ôn (P0) | Nút ôn mở phần chung của bài | Mở đúng mục tiêu với một đề chưa làm; tải lại, Back, hai thẻ vẫn cùng đề; nộp ở hai thẻ chỉ ghi một lượt | test 42 đường ôn; trình duyệt 1.6 và 42 bài |
| B. Bài 1.6 lộ đáp án chéo (P0) | Phương án câu sau ghi sẵn “20% lỗi” | Câu lý do và vận dụng chỉ mở sau khi chốt phần tính, áp dụng cho mọi bài | test và quét 42 bài |
| C. Tổng quan và Error DNA kết luận khác nhau (P1) | Mỗi trang tự tính | Dùng chung `errorSummary`; ít dữ liệu thì nói rõ là chưa đủ | test hòa, ít, dẫn đầu |
| D. Tổng quan không rõ bước tiếp theo (P1) | Nhiều lối ngang hàng | Một việc chính, một lối phụ, có lý do | test thứ tự ưu tiên; xem trên trình duyệt |

Lịch ôn dùng ngày trên máy người học: D+1, 3, 7, 14, 30 tính từ ngày đạt lần đầu; ôn trễ thì vẫn đến hạn, không mất mốc.

## Kết quả theo chương

Đạt nghĩa là qua kiểm máy: phép tính, 4 bước hình, S1–S3 đúng và sai, sửa K/C/T, lỗi phối hợp, lượt ôn, trợ giảng, không tràn ngang. Chưa có người chuyên môn duyệt.

| Chương | Đạt/tổng |
|---|---|
| 1 | 8/8 |
| 2 | 5/5 |
| 3 | 4/4 |
| 4 | 4/4 |
| 5 | 5/5 |
| 6 | 5/5 |
| 7 | 5/5 |
| 8 | 6/6 |

Đếm riêng: 41 bài có hình cơ chế mới (164 bước), 1 bài kiểm hồi quy (1.3), 168 cặp N, 126 nhiệm vụ S, 84 đáp án S2/S3 khớp lời giải độc lập, 126 đường sửa, 42 ca sai phối hợp, 42 đường ôn, 168 câu trợ giảng cũ và 126 câu mới.

## Lỗi tìm thêm khi nghiệm thu

- Mở bài chậm dần theo lịch sử học: mỗi lần đọc tiến độ đều đọc lại cả kho dữ liệu mẫu, và mở bài ghi lại chế độ dù không đổi. Với 285 lượt làm, hai lần đo trước khi sửa là 445 và 537 ms; sáu bài đo sau khi sửa từ 156 đến 651 ms, trung bình khoảng 320 ms.
- Trang cấu hình phân phối của quản trị viên chèn thẳng HTML ở ô Tham số. Đã escape, có test.
- Tổng quan nói “đã đạt mọi chương” khi mới đạt 7/8. Đã sửa, có test.
- Nháp bài làm bị xóa cả khi lưu thất bại. Đã sửa.
- Đề S2 của 1.1 và 4.2 dùng lại số liệu của case mở đầu. Đã đổi số.
- Bài 8.6 tính lại phân vị t quá nhiều lần. Đã lưu kết quả đã tính.
- Hình: nhãn bị đường dọc gạch qua, số cuối trục bị cắt, chú giải sai màu ở 3.4, “3 + −0,1x” ở 8.1. Đã sửa.
- 8 dự án chương trước đây chỉ để đọc. Nay làm được, chấm K/C/T và lưu, nằm dưới checkpoint.

## Minh chứng đã chạy

- `node --test tests/`: 122/122.
- Trình duyệt: 42 bài × L/E/N/S cùng 4 bước hình và S1–S3 (458 màn hình mỗi cỡ) ở 360, 375, 682 (tương đương zoom 200%) và 1440px, không tràn ngang. Hai lần quét 360 và 1440px chạy sau các sửa cuối, cũng không có lỗi JS hay `NaN`.
- 8 checkpoint (48 câu) và 8 dự án: nộp sai rồi nộp đúng, đều lưu.
- 47 lượt mở trang theo 4 vai ở 375px, 5 lượt vào sai vai bị chặn đúng. 7 biểu mẫu giảng viên, quản trị, khách được điền và nộp thật với dữ liệu thử.
- 24 vòng đổi bài, bước và công cụ: không còn sót trình xử lý trên `window`/`document`; đổi bước hình ghi 0 lần vào kho tiến độ và cập nhật chữ đúng 1 lần.
- Bàn phím: Tab và Enter trên các bước của hình 8.6, viền focus nhìn thấy được.

## Gate

| Gate | Kết quả | Còn thiếu |
|---|---|---|
| LQ-01 Phạm vi | PARTIAL | Chưa đối chiếu lại mục tiêu với PDF đề cương |
| LQ-02 Toán | PASS (máy) | Người chuyên môn chưa duyệt (LQ-14) |
| LQ-03 L/E | PARTIAL | Đủ dự đoán, thử, đối chiếu; vẫn là thanh trượt, chưa có kéo điểm như atlas |
| LQ-04 N | PARTIAL | Đã xem tận mắt ít nhất một bước ở hình của cả 41 bài, không phải đủ 164 bước; Mẫu 1, Mẫu 2 giữ nội dung cũ |
| LQ-05 S | PARTIAL | 84 hình đề có test không lộ đáp án, chưa xem tận mắt đủ 84; phần viết tự do không chấm |
| LQ-06 Error DNA | PASS (cục bộ) | |
| LQ-07 Trợ giảng | PASS (cục bộ) | Chạy theo luật, không phải AI; câu lạ thì hỏi lại |
| LQ-08 Giao diện, tiếp cận | PARTIAL | Trình đọc màn hình, zoom 200% bằng nút của trình duyệt, in trang và 768px: NOT_RUN |
| LQ-09 JS | PASS (cục bộ) | |
| LQ-10 Hệ thống | PARTIAL | Đã mở mọi trang và thử 7 biểu mẫu, chưa bấm mọi nút |
| LQ-11 Dự án, checkpoint | PASS (cục bộ) | Dữ liệu dự án là giả lập |
| LQ-12 CSE122 | PARTIAL | Tài liệu đã cập nhật; phần tự làm và vấn đáp NOT_RUN |
| LQ-13 Phiên bản | PARTIAL | Chưa commit; PUBLIC_UNVERIFIED |
| LQ-14 Người rà | NOT_RUN | Cần giảng viên |
| LQ-15 Nghiên cứu | NOT_RUN | Kế hoạch thử 1.3, 2.1, 8.2 ở `RESEARCH.md` |

Gate cũ thay đổi trong đợt này: LW-08 và V101-09 nay có K/C/T ở cả S1, S2, S3; LW-11 đã đo trình xử lý sự kiện; LW-13 và V101-12 đã mở lại mọi trang; LW-14 có dự án chương làm được. Các gate LW, FINAL và V101 còn lại giữ nguyên trạng thái ở các mục dưới, không nâng khi chưa kiểm lại.

## Ba rủi ro lớn nhất

1. Nội dung toán mới do AI viết và máy kiểm, chưa giảng viên nào đọc.
2. Dữ liệu học chỉ nằm trong trình duyệt: xóa dữ liệu trình duyệt là mất.
3. Chưa biết sinh viên có học tốt hơn không, vì chưa thử với người thật.

# Đợt V11 “chất lượng học” (24/12/2026) — LQ-01…15

Nền: nhánh `dev`, sau `967d869`; thay đổi của đợt này đã push lên `dev` (commit `33a708f`). Bản công khai: **PUBLIC_UNVERIFIED**. `PRODUCT_LOCAL_FULL`: **chưa đạt**. `MATH_HUMAN_REVIEW`: **NOT_RUN**. `RESEARCH_STATUS`: **RESEARCH_NOT_RUN**. `STUDENT_ORAL_STATUS`: **NOT_RUN**. Ma trận từng bài: [lw_lesson_matrix.json](lw_lesson_matrix.json).

## Lỗi P0/P1 đã xử lý

| Mã | Đã sửa | Kiểm bằng |
|---|---|---|
| Q-MATH-01 | Quy tắc đếm hỏi cả “thứ tự?” và “được lặp?”; thẻ `fc-1-6` sửa cả ở bản đã lưu trên máy người học | đọc lại, `v11-quality` (1.3) |
| Q-MATH-02 | Bỏ câu “sai lệch đúng k! lần” | đọc lại |
| Q-S-01 | 84 bài S2, S3 có hình chỉ chứa dữ kiện đề (`s-figures.js`) | test không lộ đáp số; quét 42 bài |
| Q-S-02 | Bỏ rào 20 ký tự; lý do tự viết ghi `PENDING_REVIEW`, có ô tự đối chiếu | thử trên trình duyệt ở 1.3 |
| Q-ASSESS-01 | Ở bước S máy tính chỉ làm số học; khóa thống kê dữ liệu và nút sửa lỗi trong drawer | test và trình duyệt |
| Q-REPAIR-01 | Câu phân biệt 3 phương án cho 42 bài; hình riêng cho 4.2, 6.1, 7.3, 8.1 | test; xem 4 hình trên trình duyệt |
| Q-MENTOR-01 | Mentor theo luật đọc nội dung của đúng bài | 168 câu + đúng câu hỏi trong đặc tả |
| Q-VIS-01 | 1.3: 2 nhóm × 6 cách phân vai, công tắc bỏ vai | test và ảnh chụp lúc kiểm |
| Q-E-01 | Bước E: dự đoán trước, nhãn “Đang thử” so với dữ kiện gốc, báo rõ khi n < k | trình duyệt ở 1.3 |
| Q-UX-01 | Menu sinh viên còn 5 mục chính, 6 công cụ gom vào “Công cụ khác”; sửa menu điện thoại bị tách hai cột và tiêu đề bị cắt | 375 và 1363px |

## Minh chứng đã chạy

- `node --test tests/`: 91/91, trong đó `tests/v11-quality.test.mjs` 9 test.
- Trình duyệt: 42 bài × L, E, N, S ở 1363×936 và 375px, không lỗi JS, không `NaN`, không tràn ngang. Ở 1363px có bấm hết thẻ, bước ví dụ và kéo thanh trượt tới biên.
- 15 trang giảng viên, quản trị, khách mở được, không ghi nhận lỗi (chỉ mở trang, không thao tác).
- Đáp án 84 bài S2, S3: **AI rà tay**, chưa có oracle độc lập tự động.

## Gate

| Gate | Kết quả | Còn thiếu |
|---|---|---|
| LQ-01 Phạm vi | PARTIAL | 42 ID, route, khóa lưu trữ giữ nguyên; chưa đối chiếu lại mục tiêu với đề cương |
| LQ-02 Toán P0 | PARTIAL | P0 đã biết đã sửa; S2, S3 chưa có oracle độc lập; chưa có người chuyên môn rà |
| LQ-03 L/E | PARTIAL | Khung dự đoán→thử→đối chiếu dùng chung; chưa làm thao tác riêng từng bài theo §4; chỉ 1.3 được thử kỹ thủ công |
| LQ-04 N | PARTIAL | Cơ chế hình chỉ nâng cho 1.3; bảng quyết định chỉ có ở 1.3; 41 bài giữ nội dung cũ |
| LQ-05 S | PARTIAL | Đề S2, S3 không viết lại; chưa xem tận mắt đủ 84 hình |
| LQ-06 DNA | PARTIAL | 126 đường K/C/T có test; 42 ca lỗi trộn và lịch ôn với đồng hồ giả lập chưa thêm test mới |
| LQ-07 Mentor | PARTIAL | Nhận ý định bằng từ khóa, offline; bộ thử rò đáp án còn mỏng |
| LQ-08 UX/A11y | PARTIAL | Zoom 200% thật, trình đọc màn hình, in trang: NOT_RUN |
| LQ-09 JS | PARTIAL | Test HOF, callback đạt; chưa đo rò trình xử lý sự kiện khi đổi bài |
| LQ-10 Hệ thống | PARTIAL | Trang các vai khác chỉ mở, chưa thao tác |
| LQ-11 Dự án, checkpoint | NOT_RUN | 8 dự án chương và checkpoint không đổi, không kiểm lại đợt này |
| LQ-12 CSE122 | PARTIAL | Tài liệu cập nhật; năng lực sinh viên chưa thử |
| LQ-13 Phiên bản | NOT_RUN | Đã push `dev`; chưa kiểm bản công khai |
| LQ-14 Người rà | NOT_RUN | Cần giảng viên |
| LQ-15 Nghiên cứu | NOT_RUN | RESEARCH_NOT_RUN |

Quyết định: **Máy tính KEEP_FIXED** (bị giới hạn ở bước S); lộ trình giữ ở đầu trang có nút ẩn/hiện.

## Việc chủ dự án cần tự làm

1. Tự chạy test, đọc `tutor.js` (`answerForLesson`) và `s-rubric.js` (`diagnoses`), giải thích lại bằng lời.
2. Mời giảng viên rà công thức, hình và câu C, T.
3. Nếu muốn chứng minh hiệu quả: chạy pilot có đồng thuận theo `RESEARCH.md`.

# Đợt Learning Workspace (24/12/2026) — LW-01…15

Nền: nhánh `dev`, commit ngay sau `078ddc1` (đã push `dev`). Bản công khai: **PUBLIC_UNVERIFIED** (vẫn là giao diện cũ). Kết luận: **PARTIAL**, chưa đạt PRODUCT_FULL. Nghiên cứu người học: **RESEARCH_NOT_RUN**. Ma trận từng bài: [lw_lesson_matrix.json](lw_lesson_matrix.json).

## Số đo trước và sau (bước N, 1363×936)

| Bài | Chiều cao trang trước → sau (px) | Đỉnh hình đầu tiên trước → sau (px) |
|---|---|---|
| 1.1 | 5648 → 1122 | 1048 → 656 |
| 1.6 | 4775 → 1172 | 1024 → 656 |
| 2.1 | 5410 → 1125 | 1647 → 656 |
| 3.2 | 5156 → 1145 | 1739 → 656 |
| 7.2 | 5068 → 1134 | 1432 → 631 |
| 7.3 | 4548 → 1158 | 1024 → 656 |
| 8.2 | 6399 → 1207 | 1955 → 631 |
| 8.6 | 4539 → 1102 | 1048 → 656 |

Sau thay đổi, ở 1440×900 trang cao 1094–1233px và ở 1920×1080 là 1098–1244px (hai cỡ này không đo trước khi sửa). Ở 640×450 (xấp xỉ zoom 200% của 1280) là 1603–1734px. Không chụp và lưu ảnh trước/sau thành tệp.

## Đã làm

- Một sidebar: lộ trình 8 chương (chevron, khóa) và danh sách bài của chương có ô tìm; màn hẹp là ngăn kéo.
- Bước N hiện một cặp ví dụ; thẻ Case mở đầu, Mẫu 1, Mẫu 2, Cùng làm, Đào sâu; có “Xem toàn bài”.
- Bước S có thẻ S1, S2, S3; S1 chấm K, C, T.
- Drawer Công thức (khóa ở bước S), Máy tính nhanh, Error DNA của bài, LENS Mentor theo luật.
- 42 case mở đầu dùng chung cho L, E, N, S1; ví dụ neo cũ giữ ở phần Đào sâu; thí nghiệm E cũ giữ ở mục “Thí nghiệm mở rộng”.
- Bản đồ chương nay mặc định thu gọn (đổi so với V10 §6A).

## Minh chứng đã chạy

- `node --test tests/`: 82/82. `cases.test.mjs` đối chiếu 42 case với số trong đặc tả và thử biên mọi thanh trượt.
- Trình duyệt: 42 bài mở L, E (đổi và đặt lại), 168 cặp ví dụ, 42 phần Đào sâu, nộp 42 bài S1 bằng đáp án mô hình (đạt cả K, C, T), mở S2, S3 và 4 drawer; không lỗi JS.
- Không tràn ngang ở 360 và 768px (42 bài × 4 bước); 8 checkpoint mỗi cái 6 câu; đề ôn chương 8 dựng được.
- Lịch sử: chọn bài, Back, Forward đúng bài. Ngăn kéo: mở, Escape, trả focus. Sửa lỗi từ S và từ DNA tới đúng thẻ và bước.

## Gate

| Gate | Kết quả | Bằng chứng / còn thiếu |
|---|---|---|
| LW-01 Kiểm kê, bảo toàn | PARTIAL | 42 ID, route, khóa lưu trữ giữ nguyên; lượt làm S1 cũ vẫn còn nhưng S1 mới có mã câu mới. Chưa soát lại phần mở rộng theo PDF |
| LW-02 Gọn | PARTIAL | Bảng số đo trên. Thanh menu 11 mục chưa gom; không lưu ảnh |
| LW-03 Một trang | PASS cục bộ | Không tải lại khi đổi bài, bước; Back/Forward; 42 link bài |
| LW-04 Lộ trình, tập trung | PARTIAL | Chuột, Escape, focus; chưa thử lại fixture chương bị khóa và Enter/Space sau khi chuyển vào sidebar |
| LW-05 Liền mạch case | PASS cho L, E, N, S1 | S2, S3 giữ đề cũ, chưa viết lại theo hướng trong atlas |
| LW-06 E tương tác | PARTIAL | Thanh trượt trên đúng dữ kiện, có đặt lại và kiểm biên. Chưa đủ thao tác riêng mà atlas mô tả (kéo điểm, kéo đường, mô phỏng theo seed cho từng case) |
| LW-07 168 cặp | PARTIAL | Đủ 168 cặp và 42 Đào sâu. Mẫu 1, Mẫu 2, Cùng làm giữ nội dung cũ, chưa đổi theo biến thể atlas; Đào sâu là một trang dài, chưa chia accordion |
| LW-08 126 nhiệm vụ S | PARTIAL | S1 mới có K, C, T; S2, S3 như V10.1; bên phải S2, S3 chưa có hình; phần giải thích chữ không chấm |
| LW-09 Sửa lỗi, truy hồi | PARTIAL | Đã rà điểm sửa K, C, T của 42 bài (xem mục dưới). Lịch D+ không đổi |
| LW-10 Công cụ tại chỗ | PARTIAL | 4 drawer mở ở 42 bài. Máy tính nhanh dùng chung, chưa tinh chỉnh theo bài; Mentor chỉ trả lời theo luật |
| LW-11 HOF, callback | PARTIAL | Có test cho thẻ, máy tính, ghép ví dụ; chưa đo rò trình xử lý khi đổi bài liên tục |
| LW-12 Tiếp cận, đáp ứng | PARTIAL | Bề rộng trên; thẻ có phím mũi tên. Trình đọc màn hình, zoom 200% thật, in trang: NOT_RUN |
| LW-13 Hồi quy mọi vai | PARTIAL | Test tự động đạt; chưa quét lại trang giảng viên, quản trị, khách sau đợt này |
| LW-14 Bàn giao | PARTIAL | Tài liệu cập nhật; mini-project 8 chương giữ bản cũ; RESEARCH_NOT_RUN |
| LW-15 Phiên bản | PARTIAL | Đã commit và push `dev`; chưa thao tác thử bản công khai |

## Rà điểm sửa lỗi (24/12/2026)

- K, C, T của bài S nay trỏ về case mở đầu (cùng dữ kiện với S1), bước chọn theo nội dung từng bài. 26 bước được thêm một câu để giải thích đúng điều câu C hoặc T hỏi. Vì các câu này đứng ở N, trước S1, nên câu C, T của S1 dễ hơn trước.
- Lỗi ở S2, S3 cũng về case mở đầu: cùng phương pháp nhưng khác bối cảnh.
- Bài cùng làm trỏ về Mẫu 1 hoặc Mẫu 2. Bốn bài chưa có bước thật khớp, chỉ có bước gần nhất: 4.2 (kỳ vọng siêu bội), 6.1 (tham số cố định), 7.3 (df của pooled t), 8.1 (tính phần dư).
- Đã sửa hai lỗi: ba nút K, C, T cùng mở điểm của lỗi đầu tiên; nộp S1 sai không hiện nút sửa.
- Trình duyệt: 42 bài nộp S1 sai, bấm một nút ở S và ba nút ở drawer Error DNA: 168/168 đúng thẻ, bước và ghi chú. Người rà là trợ lý AI; giảng viên chưa duyệt.

## Lỗi lộ trình trong sidebar (24/12/2026)

Chủ dự án báo thẻ chương 5–8 chồng lên nhau khi mở lộ trình: cách xếp hình rắn 4 cột của `student.css` vẫn áp dụng trong sidebar một cột. Lượt kiểm trước không mở lộ trình nên bỏ sót. Đã sửa trong `lens.css`; 8 thẻ không chồng ở 1920, 1280, 1024 và 375px.

Sau đó chủ dự án yêu cầu đưa lộ trình về đầu trang như giao diện cũ: lộ trình nay là khối riêng có nút Ẩn/Hiện, sidebar chỉ còn danh sách bài (thay cho mục “một sidebar” ở trên). Kiểm ở 1920, 1280, 768, 375px: không chồng, không tràn ngang.

## Việc còn lại

1. Soạn bước riêng cho bài cùng làm 4.2, 6.1, 7.3, 8.1.
2. Viết S2, S3 và hai ví dụ mẫu theo hướng trong atlas, kèm hình chưa giải.
3. Thêm thao tác riêng ở E cho các bài cần kéo điểm hoặc mô phỏng.

---

# V10.1 — nghiệm thu

Trạng thái: **PARTIAL** (chưa đạt PRODUCT_LOCAL_FULL). Public: **NOT_RUN** (chưa push). Nghiên cứu người học: **RESEARCH_NOT_RUN**.

Nền: nhánh `dev`, đợt 1 là commit `9784050`; đợt 2 (nghiệm thu) là commit `efb6fd2`. Chi tiết từng bài và từng ô: [v10_1_lesson_matrix.json](archive/qa/v10_1_lesson_matrix.json).

## Đợt "final fix V10.1" — FINAL-01…08

Nền: nhánh `dev`, commit `b093f54` (đã push). Bản công khai: đã kiểm ba tệp trên GitHub Pages là bản mới (trang máy tính, `lens.css`, tài liệu học); **chưa thao tác thử trên trình duyệt ở bản công khai**.

**Máy tính: KEEP_FIXED** (ở bản cục bộ).

| Lỗi | Nguyên nhân gốc | Sửa | Kiểm lại |
|---|---|---|---|
| Máy tính trắng trang | `import { saveDB }` nhưng `js/api.js` chỉ xuất `saveDBSync` | `student-stats-calculator.html` | `tests/imports.test.mjs`, trình duyệt |
| Trang cấu hình phân phối (quản trị) không chạy | cùng nguyên nhân | `admin-distribution-config.html` | như trên |
| Lưu được kết quả cũ sau khi nhập sai | `lastCalcSnapshot` không xóa | trang máy tính | trình duyệt |
| σ nhập chữ bị coi là "chưa biết σ"; số quá lớn cho ra vô hạn; σ vô hạn được nhận | thiếu kiểm biên | trang máy tính, `calculator.js` | `tests/calculator.test.mjs` |
| s = 0 cho khoảng một điểm mà không cảnh báo | thiếu giải thích | trang máy tính | trình duyệt |
| Lịch sử lẫn phép tính của người dùng khác | không lọc `userId` | trang máy tính | đọc mã, chưa thử hai tài khoản |
| Không rõ lộ trình mở được | `summary` không có mũi tên | chevron CSS, nhớ lựa chọn | click, Enter, Space, 375px |
| Chữ trạng thái chương tràn thẻ | `.road-top` không xuống dòng | `lens.css` | chưa chụp lại |
| Quiz và ba trang giảng viên tràn ngang ở 375px | ô lưới không co | `responsive.css` | quét lại: không tràn |
| Bài 5.1, 7.1 phát biểu quá mạnh | "chỉ… khi"; p-value luôn đều | `n-deep.js` | đọc lại |

| Gate | Kết quả | Bằng chứng / còn thiếu |
|---|---|---|
| FINAL-01 Máy tính | PASS cục bộ | Đối chiếu tính tay và bảng tra; public chưa thao tác thử |
| FINAL-02 Lộ trình | PARTIAL | 8 chương, chuột và phím, giữ trạng thái; chưa thử đủ mọi bề rộng, zoom 200% và trạng thái khóa sau khi sửa |
| FINAL-03 Lỗi toàn hệ thống | PARTIAL | 40 lượt trang/vai trò ở 1280 và 375px; bấm 174 nút và form, không lỗi JS. Không phải mọi tổ hợp dữ liệu; điểm danh bằng camera NOT_RUN |
| FINAL-04 42 bài | PARTIAL | 419 đẳng thức số tính lại đúng (`tests/arithmetic.test.mjs`); số liệu trong hình chưa có oracle riêng; S1 chưa chấm K/C/T; đề cương bổ sung NOT_RUN |
| FINAL-05 HOF/callback | PASS | 4 HOF, 4 callback trong tài liệu học; `tests/callbacks.test.mjs` chạy `renderGuided` và `onStepChange`, hai callback còn lại kiểm trên trình duyệt |
| FINAL-06 Vai trò, PDF, storage | PARTIAL | 4 vai trò; PDF mở được, 8 tệp tải 200; chưa thử trình đọc màn hình |
| FINAL-07 Tài liệu học | PASS tài liệu | `docs/DEVELOPER_LEARNING_GUIDE.md`; năng lực tự làm của sinh viên NOT_RUN |
| FINAL-08 Hồ sơ | PASS | Mục này; RESEARCH_NOT_RUN |

Cảnh báo KaTeX "No character metrics" là do font không có số đo cho chữ Việt trong `\text{}`, không làm sai công thức.

## Ba giá trị khác biệt: đã chứng minh được gì
| Giá trị | Minh chứng kỹ thuật đã chạy | Chưa chứng minh |
|---|---|---|
| Học bằng hình mà vẫn sâu | 168 ví dụ có hình riêng và 3 nhịp đọc hình; 42 bài có lập luận/chứng minh ở "Đào sâu"; mọi hình nằm trong khung, không đè nhãn ở mọi bước | Chưa giảng viên nào rà hình và chứng minh |
| Học để giải quyết vấn đề | 42 bài có ứng dụng riêng kèm giới hạn; S2/S3 chấm K (tính), C (hiểu), T (dùng/quyết định) | Ứng dụng là tình huống minh họa, không phải dữ liệu thật |
| Sửa lỗi cá nhân, nhớ bằng hiểu | 42/42 bài: sai S2 → đúng ví dụ và bước theo loại lỗi → bài mới S3 → lỗi đóng, lịch D+ được xếp | **Hiệu quả ghi nhớ và học tập chưa đo trên người học** |

## Đã làm
| Việc | Tệp |
|---|---|
| Đợt 1: sửa hình t ở 7.2/7.3, ba nhịp đọc hình, hai cột theo khối, mở rộng hình, Tập trung học | commit `9784050` |
| Câu C và T cho S2, S3 (168 câu); hiện kết quả K/C/T; lưu kèm lượt làm và Error DNA | `curriculum/s-rubric*.js`, `deep-renderer.js`, `api.js` |
| Sửa lỗi theo loại: nút tới đúng ví dụ và bước, còn hiệu lực sau tải lại; S tự mở bài chưa xem | `deep-renderer.js`, `s-rubric.js` |
| Mentor nhận ngữ cảnh bài và bước (vẫn là luật cục bộ, không LLM) | `student/tutor.js` |
| Chứng minh và ứng dụng riêng cho 42 bài, thay đoạn lặp theo chương (GAP-05) | `curriculum/n-deep.js` |
| Sửa hình: dải PI 8.6 và đường 8.1/8.2 tràn khung; nhãn đè nhau; phần dư bị phóng to ở bài cùng làm 8.1 | `visual-lens/examples.js` |
| Vùng chạm 44px trên màn hẹp/cảm ứng | `css/lens.css` |

## Minh chứng đã chạy
- `node --test tests/`: 77/77 (đợt final fix).
- Trình duyệt cục bộ, cả 42 bài: thao tác ở E làm hình đổi; chuỗi sai → sửa → bài mới → lịch ôn ở S; không lỗi JS.
- Bố cục 42 bài: hai cột 168/168 ở 1280, 1440, 1920; xếp dọc, không tràn ở 360, 640 (mô phỏng zoom 200% của 1280) và 1024; đợt 1 đã thử 375, 768, 1366.
- 168 hình, mọi bước, ở 1280: không phần tử nào ra ngoài viewBox, không nhãn chữ đè nhau (nhãn trùng y hệt tại cùng chỗ được bỏ qua).
- Bàn phím: Tab có viền focus, Enter bật Tập trung học, Esc thoát và trả focus.
- Error DNA → N hiện đúng ghi chú sửa lỗi; Mentor mở đúng ví dụ; Ôn thi, Quiz, Detective mở không lỗi; chế độ PDF hiện danh sách tài liệu.

## Gate
| Gate | Kết quả | Ghi chú |
|---|---|---|
| V101-01 Baseline | PASS | Giữ V10, không reset |
| V101-02 Coverage | PARTIAL | 42 bài, 168 ô; **mục tiêu bổ sung của đề cương NOT_RUN** (cần đối chiếu PDF) |
| V101-03 Visual mặc định | PASS (máy) | |
| V101-04 Focus | PARTIAL | Chưa thử zoom thật của trình duyệt và trình đọc màn hình |
| V101-05 Expand | PASS (máy, đợt 1) | |
| V101-06 Interaction | PARTIAL | Đổi tham số nằm ở bước E; chưa đối chiếu từng thao tác theo atlas D |
| V101-07 Math | PARTIAL | Oracle cho số neo và bài cùng làm; số trong hình ví dụ mẫu chưa có oracle riêng cho từng ô; chưa có giảng viên |
| V101-08 Theory/N3 | PARTIAL | Đã thêm, chưa rà chuyên môn; vài chứng minh dẫn định lý (CLT, Cochran) thay vì chứng minh đầy đủ |
| V101-09 Rubric K/C/T | PARTIAL | S2/S3 có; S1 chưa có; phần giải thích tự luận không chấm tự động |
| V101-10 Targeted repair | PASS (máy) | Mỗi bài thử một loại lỗi; điểm đích của cả ba loại được test đơn vị |
| V101-11 JS HOF/callback | PASS (trình duyệt) | `mountExample`, `mountNExamples`, `renderV4Question`, `createVisualWidget` với `onStepChange`, `onRegionSelect`, `renderGuided`, `onAnswered`, `onObservation` |
| V101-12 Regression | PARTIAL | Trình xem PDF chưa mở tài liệu; Attendance, giảng viên, quản trị chưa thử lại |
| V101-13 Version | PARTIAL | Chỉ bản cục bộ; PUBLIC_UNVERIFIED |
| V101-14 Learning proof | NOT_RUN | Chưa có người học thật |

## Việc cần người làm để đạt đủ
1. Giảng viên rà 84 cặp câu C/T, 42 chứng minh và hình.
2. Đối chiếu mục tiêu bổ sung với PDF đề cương.
3. Thử với người học thật (có đồng ý) trước khi nói về hiệu quả.
4. Cho phép push rồi đối chiếu bản GitHub Pages.

## Chạy lại
```
node --test tests/
```

## V12 • Người mới học (2026-12-26, nhánh dev; một phần đã commit cục bộ, chưa push)

Kết luận chung: **PARTIAL**. Phần mã chạy được; chưa có bằng chứng từ người học thật.

| Nhóm | Trạng thái | Đã làm và đã kiểm | Còn thiếu |
|---|---|---|---|
| Đợt A: lối vào, hồ sơ trắng, 10 bài nền, kiểm tra nền | PASS (máy) | Trình duyệt 360px: hồ sơ trắng không có tên/điểm mẫu; 10/10 bài nền đổi được hình, chọn được đáp án, lưu kết quả; quay lại đúng bài với đề tương đương | Chuyển tab, lỗi storage, đổi hồ sơ qua lại chưa thử tay; trình đọc màn hình |
| Đợt B: 1.1, 1.2, 1.6 | PARTIAL | Thang túi bi, đếm đơn, 10 bạn, 300 email có nhánh 10 thư; 1.2 dùng 60 sinh viên ở L, E, case mở đầu; câu N5/N6 nằm trong đúng thí nghiệm | Bước N và một số đề S của 1.2 vẫn dùng ngữ cảnh email; chưa có bảng ký hiệu bấm-để-đọc trong bước N |
| Đợt C: Adaptive, Recall | PARTIAL | Đang sửa lỗi thì giữ bối cảnh (cạn đề mới đổi); ôn 1/3/7/14/30; nút “Vì sao hệ thống gợi ý bài này?” | Chưa có kiểm tự động “câu hỏi dựa vào phần đang ẩn”; lần sai 1 chưa giảm cỡ số riêng |
| Đợt D: quan sát người học | NOT_RUN | Kịch bản và phiếu ở docs/V12_PILOT.md | Cần người thật |
| Đợt E: 39 bài còn lại | PARTIAL | 42/42 có điểm vào (1.2 dùng case CLB) và kiểm tra nền; quét UI 42/42 bước L ở 360px, hoàn thành mọi thang, không tràn ngang, không lỗi console; 5.1 và 7.1 có phương án cân bằng, không lộ số | Chỉ thêm tầng đời thường; chưa viết lại N/S theo 3 tầng; chưa đổi case mở đầu chương 2–8 sang tình huống trong bảng V12; chưa chạy lại toàn bộ cổng LQ |

Lệnh: `node --test tests/` → 259/259. Số test xanh không chứng minh người học hiểu bài. Chưa kiểm: zoom 200%, điện thoại thật, bản public, vai trò giảng viên/quản trị. Chưa deploy.

Kiểm thử đổi theo V12: mốc nhớ lại 1/3/7 → 1/3/7/14/30; bỏ yêu cầu “mỗi lần sai phải đổi bối cảnh”; oracle bài 1.2 từ 100 ticket sang 60 sinh viên.

## V12.1 • Đợt 01/12: nhánh SV1 và hiện trạng (2026-12-26)

Nhánh được giao: `feature/sv1-team-assignment` (chủ dự án xác nhận; không có ref `sv1` ở local và GitHub). Upstream `origin/feature/sv1-team-assignment`. SHA khi kiểm: `0a5ddd6`, cây sạch. Hơn `origin/dev` (`18a15eb`) 1 commit, chỉ đổi `README.md` và `docs/archive/team-assignment.md`. Đợt này không đổi tính năng.

| Yêu cầu | Lệnh / input | Kỳ vọng | Thực tế | Kết quả |
|---|---|---|---|---|
| Nhánh SV1 | `git ls-remote --heads origin`, `git branch -vv` | Xác định một nhánh | Không có `sv1`; chủ dự án xác nhận tên dài | PASS |
| Test gốc | `node --test tests/` (Node v26.15.0) | Không lỗi | 270/270 | PASS |
| Tập ID | đối chiếu registry với bảng ID trong 01_Git.md | 42 ID, 8/5/4/4/5/5/5/6 | Khớp, không trùng, không thiếu; 10 bài nền | PASS |
| Route | 42 bài × L/E/N/S, hồ sơ demo, 1366×768 | Mở được, không lỗi console, không tràn ngang | 168/168 | PASS |
| Điều khiển | đếm `button,input,select,textarea,summary` trong bài | Kiểm kê | L 648, E 1092, N 2503, S 891 (đếm, chưa thao tác) | PARTIAL |
| Bản public | so 5 tệp trên GitHub Pages với các ref | Biết public đang chạy gì | Trùng `dev` và nhánh SV1 | PASS |
| Tái hiện lỗi | giao diện local và public | Ghi lỗi nền | B01, B02 dưới đây; đồng bộ 12 → 43 bài 1.2 chưa thử | PARTIAL |

Lỗi nền (xử lý ở đợt 05):
- **B01:** nhiều lối vào trợ giảng: “AI Tutor” trên thanh điều hướng, hai nút “LENS Mentor” trong bài, nút nổi “Hỏi AI”. V12.1 yêu cầu một.
- **B02:** 360×800, bài 1.2 bước E: hàng nút công cụ bị cắt, tiêu đề đầu trang bị rút gọn, nút nổi “Hỏi AI” che tab bước E.

Chưa thử: chat AI thật, vai trò giảng viên và quản trị, điện thoại thật. Điều kiện sang đợt 02: đạt.

### V12.1 đợt 01, bổ sung (SHA `c2c1c55`, 270/270 test)

| Yêu cầu | Input | Kỳ vọng độc lập | Thực tế | Kết quả |
|---|---|---|---|---|
| Đồng bộ bài 1.2 bước E | chọn A ∩ B rồi A ∪ B ở Sơ đồ Venn, Lưới ô, Bảng 2×2 (60 SV: 30, 25, chung 12) | 12 rồi 18+12+13 = 43 | Lưới: 12 ô rồi 43 ô sáng; bảng: ô 12 rồi 12, 18, 13; Venn: 1 rồi 3 vùng được tính | PASS |
| Kiểm kê điều khiển | 42 bài × L/E/N/S | đủ 168 dòng | `docs/evidence/v12.1-01-inventory.csv`; tổng L 648, E 1092, N 2503, S 891; không lỗi console | PASS |

Hai mục PARTIAL “Điều khiển” và đồng bộ 12 → 43 ở trên được đóng. Đợt 01 chỉ kiểm kê; thao tác từng điều khiển thuộc đợt 12.
- **B03:** ở cách nhìn “Lưới ô”, nhãn cho trình đọc màn hình không nói ô nào đang được tính (sơ đồ Venn thì có). Xử lý ở đợt 05.

## V12.1 • Đợt 02/12: trang đầu và 10 bài CH00 (2026-12-26)

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `8ce9e07` (biên bản đợt 01 đủ). CH00 không tính vào 42 bài, không đổi `docs/lw_lesson_matrix.json`. Tệp sửa: `foundation.js`, `api.js`, `main.js`, `overview.js`, `tests/v12-foundation.test.mjs`. `node --test tests/` → 272/272.

Đã sửa: 0.1 cho chọn mang/không mang ô; 0.2 kiểm ¼ và chia không đều; 0.3 nối phân số tối giản và đổi chiều; 0.9 nêu tỷ lệ không gần 50% hơn sau từng lần; Σ ở 0.10 gắn với nhóm đang tô; học bài nền xong về đúng câu, đề tương đương (cả khi reload); 39 bài có tiền đề riêng thay câu chung theo chương; đổi hồ sơ xóa nháp phiên dùng chung; thẻ khác đổi hồ sơ sinh viên thì tải lại; kho đầy không còn văng lỗi và báo chưa lưu.

| Yêu cầu | Input | Kỳ vọng độc lập | Thực tế (360×800, localhost) | Kết quả |
|---|---|---|---|---|
| Hồ sơ mới tách hồ sơ mẫu | xóa kho QA, `?start=new` | không tên Phú, không điểm mẫu, không hạn ôn, không đề xuất chương 8 | “Đến hạn ôn 0 bài”, việc nên làm là CH00 | PASS |
| Năm lối vào | bấm từng lối | đúng đích; “Tiếp tục” chỉ khi có bài dở | 4 lối ở hồ sơ trắng, lối thứ 5 sau khi có bài dở; đúng đích | PASS |
| “Chương 1” sau khi ở S 1.6 | bấm lối theo trường | mở L của 1.1 | `.../ch01-sample-space/L`; “Tiếp tục” về S 1.6 | PASS |
| 10 bài nền | đổi mọi điều khiển, “chưa biết”, sai rồi đúng | hình đổi, giải thích theo lựa chọn, lưu `helped` | 10/10 | PASS |
| Tiền đề trước bài chính | 42 bài, nhập đáp số; bỏ trống/sai định dạng | 1–3 câu; không phạt | 42/42 (hồ sơ mẫu mở đủ chương) | PASS |
| Khôi phục đúng câu | “chưa biết” → bài nền → reload → quay lại | về đúng câu, dữ kiện tương đương, được focus | L 1.6, câu 0.4 đổi 40/15 → 50/18, focus `fd-pre-1` | PASS |
| Reload, Back, link sâu | `#curriculum/intro/0.99`, Back | không lỗi | hiện danh sách; Back đúng | PASS |
| Đổi hồ sơ, hai thẻ | đổi sang demo ở khung cùng origin | thẻ cũ tải lại, không lộ nháp, giữ hồ sơ mới | đúng | PASS |
| Lỗi storage | `setItem` ném QuotaExceededError | không văng, báo người học | có thông báo | PASS |
| Bàn phím, 1366×768 | mũi tên, Tab, Enter; 11 trang CH00 | thao tác được, không tràn ngang | đúng | PASS |
| Thời lượng 3–5 phút mỗi bài | người học thật | đo được | chưa đo | NOT_RUN |
| Zoom 200%, trình đọc màn hình, điện thoại thật | | | chưa thử | NOT_RUN |

Điều kiện sang đợt 03: đạt về kỹ thuật.

### V12.1 đợt 02, bổ sung sau soát lại (từ `644f0d6`, 274/274 test)

Lần chốt trước bỏ sót ba yêu cầu: sai thì có đề khác, hình đọc được bằng trình đọc màn hình và ma trận từng điều khiển. Đã bổ sung.

| Yêu cầu | Input | Kỳ vọng độc lập | Thực tế | Kết quả |
|---|---|---|---|---|
| Sai thì có đề khác, giữ lời giải tới khi chọn tiếp | 10 bài: chọn sai → “Làm đề khác” → chọn đúng | đề mới khác dữ kiện, một đáp án đúng, focus vào đề | 10/10 | PASS |
| Ma trận điều khiển CH00 | mọi giá trị, mọi tổ hợp điều khiển | công thức tính riêng trong test | `docs/evidence/v12.1-02-controls.csv` (273 dòng) | PASS |
| Đổi A→B→A | mỗi điều khiển trên trình duyệt | hình đổi rồi về đúng như cũ | 10/10 | PASS |
| Khung 683×384 (tương đương zoom 200% của 1366×768) và 360×800 | 10 bài | không tràn ngang, nút ≥ 44px | 10/10 | PASS |
| Nhãn đọc màn hình nói vùng đang tô | 0.2, 0.7, 0.10 | nhãn đổi theo điều khiển | đã bổ sung, kiểm bằng test/DOM; chưa nghe bằng trình đọc thật | PARTIAL |

Ma trận `lw_lesson_matrix.json` dành cho 42 bài nên CH00 ghi ở tệp CSV riêng. Vẫn NOT_RUN: thời lượng 3–5 phút với người thật, zoom thật của trình duyệt, trình đọc màn hình thật, điện thoại thật.

## V12.1 đợt 03: ba bài mẫu 1.1, 1.2, 1.6

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `f600e57`; SHA sau đợt xem `git log`. Lệnh: `node --test tests/` → 277/277. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ demo. Oracle 1.2: t, 30−t, 25−t, 5+t, tính riêng trong test và trong kịch bản DOM.

**Sửa:** thang “đếm hai CLB” ở bước L của 1.2; bảng An/Bình/Chi/Dũng khi sai S1; “Tôi chưa biết” ở bước E không còn công bố hết kết quả; lời giải theo trạng thái, dự đoán cũ thu vào lịch sử; Tự kiểm tra 1.2 lấy dữ kiện đang xem, giữ bản chụp đề, có nút về dữ kiện gốc; miền phần chung theo bối cảnh (80 máy nhận t=28); Hỏi AI nổi đọc trạng thái đang mở; tên bước N bằng tiếng Việt; bỏ phép tính cài trong đáp án câu kiểm 1.2; ô nhập cao 44px.

| Yêu cầu | Thực tế | Kết quả |
|---|---|---|
| 126 tổ hợp ở 360×800 và 1366×768 | 126/126 mỗi cỡ, không lộ đáp án trước khi chốt, không chọn sẵn miền | PASS |
| 182 cặp biểu thức–t | test `v11-07-qa` | PASS |
| 12 → 20 → 0 → 25 → đặt lại | số 43, 35, 55, 30 đúng ở Venn, lưới, bảng | PASS |
| Nhập trống, −1, 61, 1/4, 25%, 0,25, 12abc | bị từ chối, không tính lần sai | PASS |
| VS01, VS02 (lời giải, bản chụp đề, Hỏi AI ngoại tuyến) | đúng ở t=20, t=0 | PASS |
| VS03, VS08 | đã chạy trên trình duyệt | PASS |
| VS04, VS05, VS07 | dựa vào cơ chế Error DNA và thang hỗ trợ có sẵn, chỉ chạy test | PARTIAL |
| VS06 cân bằng độ dài đáp án | chỉ sửa câu kiểm E của 1.2, chưa rà toàn bộ 1.1, 1.6 | PARTIAL |
| VS10 L, E, N, S và Hỏi AI từng ID | 3/3 ID mở đủ 4 bước; Hỏi AI chỉ thử sâu ở 1.2 | PARTIAL |
| Thang 1.1 (túi bi, 1.000 đơn) và 1.6 (10 bạn, 300 email, nhánh 10 thư) | chạy hết từng màn | PASS |
| Khung 683×384 (zoom 200%) | 1.2 E đúng số, không tràn | PASS |
| Ảnh trước/sau, trình đọc màn hình, điện thoại, zoom thật, người học thật | chưa làm | NOT_RUN |
| Hỏi AI dịch vụ thật có nhận trạng thái | thuộc đợt 07 | NOT_RUN |

Còn mở: B02 (thanh công cụ bị cắt ở 360px) thuộc đợt 05. Theo yêu cầu file 03, kiểm lại ba bài sau khi đổi lõi ở đợt 04.

## V12.1 đợt 04: Adaptive Solve, Error DNA, nhớ lại và máy tính

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `275c0cb`; SHA sau đợt xem `git log`. Lệnh: `node --test tests/`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mới.

**Sửa:** sai lần đầu lấy bộ số nhỏ hơn của cùng mẫu; nút “Vì sao gợi ý” nêu câu trả lời gần nhất và đường về (bài nền CH00, bước E, bước N); câu phân biệt chương 1 hỏi “đang xét ai”; 1.1 và 1.6 sai lặp được đếm lại trên nhóm nhỏ; lượt ôn ghi `delayedRecall`; mốc ôn cấu hình được, bỏ trùng.

**Bàn giao cho đợt nội dung**
- `linkOf(lesson, engine.view(slot))` trong `js/modules/adaptive/link.js`: 13 trường lessonId, skillId, contextId, prerequisites, introducedSymbols, visualId, taskId, seed, attemptId, stepId, supportLevel, errorEvidence, nextAction.
- `createAdaptive({ ..., recallDays })`; mặc định 1, 3, 7, 14, 30.
- Test chuẩn: `tests/v12-adaptive.test.mjs`, dùng `tests/adaptive-kit.mjs`.

| Yêu cầu | Bằng chứng | Kết quả |
|---|---|---|
| Liên kết 13 trường | test trên 3 bài mẫu; mới là API, giao diện chưa dùng | PARTIAL |
| Không hỏi nội dung đang ẩn | quét đề 42 bài theo cụm từ; chưa kiểm ký hiệu chưa giới thiệu | PARTIAL |
| Không chẩn đoán từ một số, có câu phân biệt | test và trình duyệt | PASS |
| Sai 5 lần liên tiếp, đề mới, không lặp | test và trình duyệt 3 bài mẫu | PASS |
| Thang 1 giảm số | test | PASS |
| Thang 2 chọn nhóm, 3 tô trực tiếp, 4 tách đếm và chia | đang là đối chiếu hình, chia nhỏ, về N; chưa đúng từng nấc đặc tả | PARTIAL |
| Đúng có hỗ trợ thì rút gợi ý; hai lượt độc lập khác bối cảnh và S3 | test sẵn có | PASS |
| Ôn trễ trước, đúng, sau mốc | đồng hồ giả | PASS (không phải bằng chứng nhớ thật) |
| Tải lại giữ đề, nháp máy tính, lịch sử | trình duyệt | PASS |
| Máy tính: panel và trang riêng, bảng MC, bộ nhớ, lỗi, Esc trả focus | test và trình duyệt | PASS |
| 360×800, 683×384 của máy tính | không tràn, phím ≥ 44px | PASS |
| Trình đọc màn hình, điện thoại, zoom thật, người học thật, Hỏi AI dịch vụ thật | chưa làm | NOT_RUN |

Chưa kết luận chất lượng 39 bài còn lại. Theo đợt 03, ba bài mẫu đã chạy lại toàn bộ test sau khi đổi lõi.

## V12.1 đợt 05: giãn bố cục và hợp nhất Hỏi AI (VS08, AI-01, AI-02)

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `8df640a`; SHA sau đợt xem `git log`. Lệnh: `node --test tests/`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ QA.

**Sửa:** bỏ trang AI Tutor, nút nổi, ngăn LENS Mentor và các liên kết cũ; một công cụ “Hỏi AI” (`js/modules/curriculum/ask-ai.js`) trong LENS và CH00; `#aitutor` chuyển về bài gần nhất hoặc CH00 bằng `location.replace`; lịch sử theo bài ở khóa mới `statlens_chat:<mã người dùng>` (khôi phục dữ liệu mẫu cũng xóa); hội thoại cũ trong `sessionStorage` giữ nguyên, chỉ xem, không nạp làm ngữ cảnh.

**Bỏ theo đợt này:** danh sách câu hỏi mẫu và bộ chọn bốn chế độ của trang cũ. Bộ trả lời theo quy tắc vẫn dùng cho câu hỏi tự do.

| Yêu cầu | Bằng chứng | Kết quả |
|---|---|---|
| Một điểm vào, không còn nút nổi, menu AI Tutor, nhãn LENS Mentor | test tĩnh; đếm trên trình duyệt ở bài 1.2 và CH00 | PASS (chưa đếm lại theo vai giảng viên, quản trị) |
| URL cũ, không lặp chuyển hướng | test; `#aitutor` về bài 1.2 | PASS |
| Lịch sử theo bài, tải lại còn, xóa có xác nhận | test và trình duyệt | PASS |
| Enter gửi, Shift+Enter, không gửi khi đang gõ tiếng Việt, Escape trả focus | sự kiện giả lập trên trình duyệt | PASS (chưa gõ bằng bộ gõ thật) |
| Cạnh bài khi đủ rộng, dưới bài khi hẹp, khung dưới trên điện thoại, mở rộng | 360×800, 683×384, 768×1024, 1366×768, 1440×900, 1920×1080; không tràn ngang | PASS (ảnh chụp chỉ ở 360 và 1440) |
| Nút chạm ≥ 44 px trong khung | đo trên trình duyệt | PASS |
| VS08: nhãn tiếng Việt | đổi nốt chuỗi còn lại, ID và đường dẫn giữ nguyên | PASS |
| Khóa gợi ý ở bước S và khi chưa chốt | test và trình duyệt | PASS |
| “Chỉ trên hình” | viền và cuộn tới hình đầu tiên đang hiện, chưa chỉ đúng từng chi tiết | PARTIAL |
| Gửi, dừng, thử lại với dịch vụ AI thật | chưa cấu hình dịch vụ | NOT_RUN |
| Trình đọc màn hình, điện thoại và bàn phím ảo thật, zoom thật, độ tương phản | chưa đo | NOT_RUN |

Không đổi quyền thi.

## V12.1 đợt 06: Hỏi AI theo ngữ cảnh và lỗi sai (AI-03, AI-04, AI-05)

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `ea90c12`; SHA sau đợt xem `git log`. Lệnh: `node --test tests/`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ QA. Bộ trả lời là **quy tắc offline**; đường gọi dịch vụ ngoài chỉ thử bằng **adapter giả** trong test.

**Lỗi đã tái hiện và sửa:** kéo thanh trượt ở bước E bài 1.2 thì trợ giảng vẫn đọc đề gốc (30, 25, 12). Nay đọc dữ kiện đang xem và giữ lịch sử trong phiên để phân biệt số cũ.

**Thêm:** `js/modules/student/tutor-teach.js` (`buildTutorContext`, `numberReply`, `needOf`, `keySteps`, `fullExplanation`, câu hỏi nhỏ cho 1.1, 1.2, 1.6); nút trong khung cho viền vùng hình, xem lại bước N rồi quay lại, luyện đề mới, từng phím bấm, gợi mở có xác nhận ở bước S.

| Yêu cầu | Đầu vào, kỳ vọng | Kết quả |
|---|---|---|
| Ca 1.2: t = 12, 20, 0, 25 | trình duyệt và test: 43, 35, 55, 30; 0 ở “chỉ B” không bị coi là thiếu | PASS |
| “Vì sao lúc trước là 35?” khi đang t = 0 | nêu 35 thuộc t = 20 và 55 hiện tại | PASS (lịch sử mất khi tải lại, khi đó trợ giảng nói không đoán) |
| Ngữ cảnh chỉ gồm phần được phép | test: không mã người dùng, chưa chốt thì không kèm kết quả | PASS |
| Bỏ phản hồi đến muộn | adapter giả đổi dữ kiện giữa lúc chờ | PASS (mock); dịch vụ thật NOT_RUN |
| Câu hỏi nhỏ, sai thì gợi ý, đúng thì quay về mục tiêu | 1.2 (An, Bình, Dũng), 1.1, 1.6 | PASS |
| Viền đúng vùng, xem lại N và quay lại, luyện thêm, bấm máy, gợi mở ở S | trình duyệt | PASS cho ba bài mẫu |
| Khung 360 px | không tràn, nút ≥ 44 px | PASS |
| Đủ tám loại nhu cầu, khác nhau theo từng bước L/E/N/S | nhận diện bằng cụm từ; đọc đề, kiểm bước tính, vận dụng, ôn lại chưa có mẫu trả lời riêng | PARTIAL |
| Lời giải đầy đủ có đủ dữ kiện, hình, nguyên lý, điều kiện, tính, đơn vị, ý nghĩa | ghép từ nội dung sẵn có; đơn vị chưa tách riêng | PARTIAL |
| Viền vùng ở ngoài thí nghiệm bước E và ở 39 bài còn lại | chỉ viền cả hình | NOT_RUN |
| Tab mới, hai câu gửi liên tiếp với mạng chậm thật, người học thật, trình đọc màn hình | chưa làm | NOT_RUN |

Không thay đổi ngưỡng mở khóa; trợ giảng không ghi điểm hay năng lực.

## V12.1 đợt 07: dịch vụ AI, kiểm số và bộ hội thoại (AI-06, AI-07, AI-08)

Nhánh `feature/sv1-team-assignment`, bắt đầu từ `20d42bd`; SHA sau đợt xem `git log`. Lệnh: `node --test tests/` (309 test đạt), `CONV_OUT=docs/qa/V12_1_HOI_THOAI_27.md node --test tests/v12-conversation.test.mjs`. **LOCAL** đã chạy trên trình duyệt; **MOCK** chạy trong test và qua mã worker thật với mô hình giả trên máy cục bộ; **LIVE = NOT_RUN** (không có khóa, không gọi dịch vụ tính phí).

**Lỗi đã tái hiện và sửa**
- Chọn “Hỏi chung, không đính dữ liệu bài” vẫn gửi dữ kiện đang xem và lịch sử của bài cho dịch vụ. Nay không gửi.
- Đọc hình, hỏi chỗ sai, xin vận dụng mới trả câu “Mình chưa rõ ý bạn”. Nay có câu trả lời theo bài.
- Enter hai lần khi đang chờ thì hủy rồi gửi lại cùng câu. Nay không gửi trùng.

**Thêm:** `js/modules/student/tutor-verify.js` (tính lại phép tính, bỏ câu có số không có căn cứ hoặc xác suất ngoài miền, rồi hiện số của bộ tính trong trang); nhãn LOCAL, MOCK, LIVE; dặn mô hình không bịa số, nguồn; `tests/v12-conversation.test.mjs`; [phản hồi 27 ca](qa/V12_1_HOI_THOAI_27.md); [phiếu quan sát](qa/V12_1_PHIEU_QUAN_SAT.md).

| Yêu cầu | Bằng chứng | Kết quả |
|---|---|---|
| AI-06: số lấy từ bộ tính, mâu thuẫn thì bỏ phần số | test số lạ, phép tính sai, số của đề cũ, đổi đơn vị; trình duyệt với mô hình giả | PASS (mock) |
| AI-06: tra nội dung theo lessonId, mục tiêu, phiên bản; kiểm đơn vị, miền giá trị, làm tròn | theo lessonId; nội dung chưa có số phiên bản; đơn vị chưa kiểm riêng | PARTIAL |
| AI-06: lý giải sai dùng đúng số | không bắt được tự động, có test ghi rõ giới hạn | FAIL ở bộ kiểm tự động, cần người chấm |
| AI-07: adapter tách, không khóa trong client, dữ liệu tối thiểu, xóa lịch sử, hủy, chống trùng, lỗi mạng, hành động cố định | test và trình duyệt | PASS (LOCAL, MOCK) |
| AI-07: xác thực quyền và quy chế thi ở server | chưa có đăng nhập thật; worker tin `assessmentMode` do trang gửi | PARTIAL |
| AI-07: `wrangler dev`, khóa thật, 429 thật, lưu giữ dữ liệu phía nhà cung cấp, tên mô hình và giá | chưa chạy | NOT_RUN |
| AI-08: 27 ca ba bài mẫu | 27 đạt theo chấm của trợ lý; chưa có chuyên gia | PASS phần tự động và tự chấm |
| AI-08: 378 ca cho 42 ID, ca bổ sung CH00 | còn 39 ID (351 ca) và CH00 | NOT_RUN |
| §6: thử với người học | có phiếu, chưa mời ai | NOT_RUN |

**Giới hạn:** nhãn LIVE nghĩa là máy chủ đã cấu hình có trả lời; trang không biết phía sau máy chủ đó là mô hình thật hay giả. Bộ kiểm số có thể bỏ nhầm câu đúng nhưng dùng số giáo trình không có.

## V12.1 đợt 08: Chương 1–2, 13 bài

Ngày 2026-12-26. Nhánh `feature/sv1-team-assignment`, SHA đầu đợt `cfd053b`. Kết luận chung: **PARTIAL**.

**Tệp sửa:** `starters.js` (ô chạm–đếm cho 10 bài, hạ số câu tính về 4–10 đối tượng), `warmups.js`, `css/lens.css` (ô chạm; nút L/E/N/S cao 44px thay 40px), `ch01-ch04.js` (thêm `cp1-q7`, `cp1-q8` cho hai mục tiêu chưa có câu), `project-tasks.js` (dự án chương 1 và 2 thêm ô và lời giải, `variantId` v2), `drills.js` (chỗ hay nhầm của 1.3), tests, `docs/qa/V12_1_HOI_THOAI_117.md`.

**Lệnh:** `node --test tests/` (343/343 đạt); `CONV_OUT=docs/qa/V12_1_HOI_THOAI_117.md node --test tests/v12-conversation.test.mjs`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mẫu `sv-01`.

| Yêu cầu | Trạng thái | Bằng chứng, phần thiếu |
| --- | --- | --- |
| 13 bài × bất biến Phụ lục A | PASS | `tests/v12-ch12.test.mjs`, số kỳ vọng viết tay. |
| Số chuẩn Phụ lục B ở tình huống đầu bài | PASS | Cùng tệp. Ngữ cảnh S1/S2/S3 theo Phụ lục B từng bài: NOT_RUN. |
| 52 cặp N, 39 cấp S, 195 lượt chuyển sau sai | PASS (tự động) | `v11-02-labs`, `v11-02-adaptive`, chạy lại trong bộ 343. "13 N3": chưa đối chiếu riêng. |
| 117 mẫu đề S × ít nhất 3 seed | PASS | `v11b-templates` + `oracles-ch1-2`: 12 seed, mỗi mẫu ít nhất 10 biến thể. |
| 117 hội thoại (9 × 13) | PARTIAL | Tự động 117/117 ở LOCAL và MOCK. Chấm tay mới đọc một phần 10 bài mới (bảng cuối tệp hội thoại). LIVE: NOT_RUN. |
| 2 checkpoint đủ mục tiêu | PASS | Mọi `objectiveId` có ít nhất một câu; CH01 8 câu, CH02 6 câu. |
| 2 dự án theo Phụ lục B | PARTIAL | Đã có cây/biến cố/đếm/tổng xác suất và retry/SLA, nhưng còn ghép bối cảnh cảm biến với bối cảnh dịch vụ, chưa phải một bản đồ dịch vụ thống nhất. |
| 13 bài L, E, N, S và Hỏi AI trên UI | PASS | 52 màn ở 360×800 và 1366×768: không màn trống, không tràn ngang, không lỗi console; Hỏi AI mở và trả lời ở cả 13 bài (360×800). |
| VS09 chạm–đếm | PASS cho 10 bài mới | Đánh dấu và bỏ đánh dấu chạy thật; ô cao 44px. |
| VS03 "Tôi chưa biết" ở 10 bài mới | PARTIAL | Có "giải thích đơn giản hơn"; chưa có đủ "Thử lại", "Lưu và nghỉ" ở bước L. |
| Ba tầng đời sống, học đường, chuyên ngành | PARTIAL | Có đời sống và chuyên ngành; tầng học đường chưa rà từng bài. |
| Bàn phím, trình đọc màn hình, zoom 200%, 126 tổ hợp 1.2 bằng tay | NOT_RUN | Để đợt 12. |

**ID còn thiếu:** không bài nào vắng; các dòng PARTIAL/NOT_RUN ở trên áp cho 10 bài ngoài 1.1, 1.2, 1.6.

## V12.1 đợt 09: Chương 3–4, 8 bài

Ngày 2026-12-26. Nhánh `feature/sv1-team-assignment`, SHA đầu đợt `b2b3210` (đợt 09–11 làm chung một lượt theo yêu cầu). Kết luận: **PARTIAL**.

**Tệp sửa (chung 09–11):** `starters.js` (ô chạm–đếm 4–10 đối tượng cho 29 bài; hạ số ở các câu tính lớn hơn 10), `ch05-ch08.js` (thêm `cp6-q7`, `cp6-q8`, `cp8-q7`), `project-tasks.js` (dự án chương 3–8 thêm ô và lời giải), `drills.js` (chỗ hay nhầm của 1.7, 4.1, 4.4, 5.1), `tests/v12-ch38.test.mjs`, `tests/v12-conversation.test.mjs`, `docs/qa/V12_1_HOI_THOAI_378.md`.

**Lệnh:** `node --test tests/` (432/432 đạt); `CONV_OUT=docs/qa/V12_1_HOI_THOAI_378.md node --test tests/v12-conversation.test.mjs`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mẫu `sv-01`.

| Yêu cầu | Trạng thái | Bằng chứng, phần thiếu |
| --- | --- | --- |
| 8 bài × thao tác và bất biến Phụ lục A | PASS | `v12-ch38`, số kỳ vọng viết tay, chạy trên mô hình của thí nghiệm (chưa bấm tay từng điều khiển trên UI). |
| Số chuẩn Phụ lục B ở tình huống đầu bài | PASS | Cùng tệp.  |
| 32 cặp N, 72 mẫu đề S × ít nhất 3 seed, 120 lượt chuyển sau sai | PASS (tự động) | Test V11 và `oracles-ch*` chạy lại trong bộ 432; mỗi mẫu ít nhất 7 biến thể. "N3": chưa đối chiếu riêng. |
| 72 hội thoại | PARTIAL | Tự động đạt ở LOCAL và MOCK. Chấm tay mới đọc ca "sai ở đâu". LIVE: NOT_RUN. |
| Checkpoint đủ mục tiêu | PASS | Mọi `objectiveId` có ít nhất một câu. |
| Dự án chương theo Phụ lục B | PARTIAL | Đã có chi phí, biến thiên, tương quan, chọn phân phối và kiểm bằng mô phỏng. Bối cảnh trong một dự án còn ghép từ nhiều nguồn, chưa thành một báo cáo thống nhất. |
| L, E, N, S và Hỏi AI trên UI | PASS | 360×800 và 1366×768: không màn trống, không tràn ngang, không lỗi console; chạm–đếm và Hỏi AI (360×800) chạy ở mọi bài. |
| VS03 "Thử lại", "Lưu và nghỉ" ở bước L; ba tầng đời sống, học đường, chuyên ngành | PARTIAL | Chưa rà từng bài. |
| Ngữ cảnh S1/S2/S3 theo Phụ lục B | NOT_RUN | Chưa đối chiếu nội dung từng đề. |
| Bàn phím, trình đọc màn hình, zoom 200% | NOT_RUN | Để đợt 12. |

## V12.1 đợt 10: Chương 5–6, 10 bài

Ngày 2026-12-26. Nhánh `feature/sv1-team-assignment`, SHA đầu đợt `b2b3210` (đợt 09–11 làm chung một lượt theo yêu cầu). Kết luận: **PARTIAL**.

**Tệp sửa (chung 09–11):** `starters.js` (ô chạm–đếm 4–10 đối tượng cho 29 bài; hạ số ở các câu tính lớn hơn 10), `ch05-ch08.js` (thêm `cp6-q7`, `cp6-q8`, `cp8-q7`), `project-tasks.js` (dự án chương 3–8 thêm ô và lời giải), `drills.js` (chỗ hay nhầm của 1.7, 4.1, 4.4, 5.1), `tests/v12-ch38.test.mjs`, `tests/v12-conversation.test.mjs`, `docs/qa/V12_1_HOI_THOAI_378.md`.

**Lệnh:** `node --test tests/` (432/432 đạt); `CONV_OUT=docs/qa/V12_1_HOI_THOAI_378.md node --test tests/v12-conversation.test.mjs`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mẫu `sv-01`.

| Yêu cầu | Trạng thái | Bằng chứng, phần thiếu |
| --- | --- | --- |
| 10 bài × thao tác và bất biến Phụ lục A | PASS | `v12-ch38`, số kỳ vọng viết tay, chạy trên mô hình của thí nghiệm (chưa bấm tay từng điều khiển trên UI). |
| Số chuẩn Phụ lục B ở tình huống đầu bài | PASS | Cùng tệp.  |
| 40 cặp N, 90 mẫu đề S × ít nhất 3 seed, 150 lượt chuyển sau sai | PASS (tự động) | Test V11 và `oracles-ch*` chạy lại trong bộ 432; mỗi mẫu ít nhất 7 biến thể. "N3": chưa đối chiếu riêng. |
| 90 hội thoại | PARTIAL | Tự động đạt ở LOCAL và MOCK. Chấm tay mới đọc ca "sai ở đâu". LIVE: NOT_RUN. |
| Checkpoint đủ mục tiêu | PASS | Mọi `objectiveId` có ít nhất một câu. |
| Dự án chương theo Phụ lục B | PARTIAL | Đã có trọng số chọn mẫu, mô tả, ghép cặp, χ², sai số chuẩn, khoảng tin cậy và cỡ mẫu. Bối cảnh trong một dự án còn ghép từ nhiều nguồn, chưa thành một báo cáo thống nhất. |
| L, E, N, S và Hỏi AI trên UI | PASS | 360×800 và 1366×768: không màn trống, không tràn ngang, không lỗi console; chạm–đếm và Hỏi AI (360×800) chạy ở mọi bài. |
| VS03 "Thử lại", "Lưu và nghỉ" ở bước L; ba tầng đời sống, học đường, chuyên ngành | PARTIAL | Chưa rà từng bài. |
| Ngữ cảnh S1/S2/S3 theo Phụ lục B | NOT_RUN | Chưa đối chiếu nội dung từng đề. |
| Bàn phím, trình đọc màn hình, zoom 200% | NOT_RUN | Để đợt 12. |

## V12.1 đợt 11: Chương 7–8, 11 bài

Ngày 2026-12-26. Nhánh `feature/sv1-team-assignment`, SHA đầu đợt `b2b3210` (đợt 09–11 làm chung một lượt theo yêu cầu). Kết luận: **PARTIAL**.

**Tệp sửa (chung 09–11):** `starters.js` (ô chạm–đếm 4–10 đối tượng cho 29 bài; hạ số ở các câu tính lớn hơn 10), `ch05-ch08.js` (thêm `cp6-q7`, `cp6-q8`, `cp8-q7`), `project-tasks.js` (dự án chương 3–8 thêm ô và lời giải), `drills.js` (chỗ hay nhầm của 1.7, 4.1, 4.4, 5.1), `tests/v12-ch38.test.mjs`, `tests/v12-conversation.test.mjs`, `docs/qa/V12_1_HOI_THOAI_378.md`.

**Lệnh:** `node --test tests/` (432/432 đạt); `CONV_OUT=docs/qa/V12_1_HOI_THOAI_378.md node --test tests/v12-conversation.test.mjs`. Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mẫu `sv-01`.

| Yêu cầu | Trạng thái | Bằng chứng, phần thiếu |
| --- | --- | --- |
| 11 bài × thao tác và bất biến Phụ lục A | PASS | `v12-ch38`, số kỳ vọng viết tay, chạy trên mô hình của thí nghiệm (chưa bấm tay từng điều khiển trên UI). |
| Số chuẩn Phụ lục B ở tình huống đầu bài | PASS | Cùng tệp.  |
| 44 cặp N, 99 mẫu đề S × ít nhất 3 seed, 165 lượt chuyển sau sai | PASS (tự động) | Test V11 và `oracles-ch*` chạy lại trong bộ 432; mỗi mẫu ít nhất 7 biến thể. "N3": chưa đối chiếu riêng. |
| 99 hội thoại | PARTIAL | Tự động đạt ở LOCAL và MOCK. Chấm tay mới đọc ca "sai ở đâu". LIVE: NOT_RUN. |
| Checkpoint đủ mục tiêu | PASS | Mọi `objectiveId` có ít nhất một câu. |
| Dự án chương theo Phụ lục B | PARTIAL | Đã có kế hoạch chốt trước, A/B, không dừng tùy ý, KTC hệ số góc và biến đổi log. Bối cảnh trong một dự án còn ghép từ nhiều nguồn, chưa thành một báo cáo thống nhất. |
| L, E, N, S và Hỏi AI trên UI | PASS | 360×800 và 1366×768: không màn trống, không tràn ngang, không lỗi console; chạm–đếm và Hỏi AI (360×800) chạy ở mọi bài. |
| VS03 "Thử lại", "Lưu và nghỉ" ở bước L; ba tầng đời sống, học đường, chuyên ngành | PARTIAL | Chưa rà từng bài. |
| Ngữ cảnh S1/S2/S3 theo Phụ lục B | NOT_RUN | Chưa đối chiếu nội dung từng đề. |
| Bàn phím, trình đọc màn hình, zoom 200% | NOT_RUN | Để đợt 12. |

## V12.1 đợt 12: nghiệm thu cuối

Ngày 2026-12-27. Nhánh `feature/sv1-team-assignment` (tên `sv1` không có trên GitHub), SHA đầu đợt `664cdf1`; SHA sau đợt xem `git log`. Kết luận chung: **PARTIAL**. Không mục nào FAIL sau khi sửa.

**Lỗi tìm thấy và đã sửa:** đáp án đúng dài hẳn hơn phương án sai ở 22 câu dự đoán và 12 câu làm quen (VS06); bước L thiếu “Thử lại”, “Lưu và nghỉ” (VS03); “Lưu và nghỉ” ở phần luyện quay lại đúng trang cũ; câu hỏi ngoài phạm vi ở CH00 và “hỏi chung” bị trả lời bằng bảng email của bài 1.6; chương 6 thiếu tình huống quán ăn 10 và 1.000 đánh giá; chương 7 thiếu dự đoán bốn lựa chọn z 1,5 → 2; Hỏi AI không nhận √, lũy thừa, tổ hợp, ln khi xin bấm máy.

**Tệp sửa:** `cases/ch1-2.js`, `ch3-5.js`, `ch6-8.js` (câu dự đoán), `starters.js`, `warmups.js`, `deep-renderer.js`, `adaptive/panel.js`, `ask-ai.js`, `student/tutor-teach.js`, `tests/v12-qa.test.mjs`, hướng dẫn học mã, đề cương nghiên cứu, `docs/qa/V12_1_MA_TRAN_42.csv`.

**Lệnh:** `node --test tests/` (437/437); `CONV_OUT=docs/qa/V12_1_HOI_THOAI_378.md node --test tests/v12-conversation.test.mjs` (132/132). Trình duyệt: máy chủ tĩnh cục bộ, hồ sơ mẫu `sv-01`, kích thước giả lập.

### Phép kiểm

| Phép kiểm, kỳ vọng độc lập | Thực tế | Kết quả |
| --- | --- | --- |
| 1.2: 7 biểu thức × t 0, 12, 25 × 3 cách nhìn × 2 chế độ; số theo bảng đặc tả | 126/126 ở 360×800 và 126/126 ở 1366×768; chưa chốt thì không tô | PASS |
| 1.2: 182 cặp biểu thức–t, tổng 60 | test | PASS |
| 1.2: nhận 0, 60; từ chối trống, −1, 61, 1/4, 25%, 0,25, 12abc, không cộng lần sai; nhập 12 và 55 cho hợp được giải thích đúng | trình duyệt | PASS |
| 42 bài ở 360×800: L, E, N, S, “chưa biết”, đổi điều khiển, đổi cách nhìn, đặt lại, tự kiểm đề mới, Hỏi AI | 42/42; 211/211 điều khiển; xem `V12_1_MA_TRAN_42.csv` | PASS |
| Máy tính, bảng MC, cả panel và trang riêng | 18 phép đúng, các ca lỗi báo lỗi; STAT [2,4,6] và DIST B(4; 0,5), Φ(0) trên panel | PASS (thư viện DIST/STAT chưa lặp lại trên trang riêng) |
| Bố cục và Hỏi AI: 360, 768, 1440, 1920, 683×384 (tương đương zoom 200% của 1366) | không tràn ngang, Escape trả focus; mở rộng rồi thu về giữ chữ đang gõ (đo ở 1440) | PASS; zoom thật của trình duyệt NOT_RUN |
| Nút chạm khoảng 44 px toàn vùng bài | có nút 35 px ở bề rộng 683 | PARTIAL |
| Ảnh đại diện lưu theo chương; chụp trước/sau 12 → 20 → 0 | chỉ đo DOM, không lưu ảnh | NOT_RUN |
| CH00: 10 bài nền ở 360×800; Hỏi AI ở trang danh sách | 10/10 có nội dung, không tràn ngang; trả lời đúng sau sửa. Trang từng bài nền không có nút Hỏi AI | PARTIAL |
| Ba chế độ học, PDF, vai giảng viên và quản trị trên trình duyệt | chỉ test tự động | NOT_RUN |
| Hỏi AI trong lượt quét 42 bài | chỉ xác nhận mở khung, gửi được, có nhãn ngoại tuyến; nội dung trả lời do bộ 378 ca kiểm | PASS |

### Số đạt theo chương (L, E, N, S và Hỏi AI trên UI)

CH01 8/8 · CH02 5/5 · CH03 4/4 · CH04 4/4 · CH05 5/5 · CH06 5/5 · CH07 5/5 · CH08 6/6. CH00 (10 bài, tính riêng): 10/10 mở được.

### VS và AI

| Mã | Kết quả | Còn thiếu |
| --- | --- | --- |
| VS01, VS02 | PARTIAL | Chưa rà từng bài rằng mô tả trợ năng và lời giải đổi theo trạng thái. |
| VS03 | PASS | “Lưu và nghỉ” nhớ câu đang làm theo bài trên máy này, không theo từng tài khoản. |
| VS04 | PARTIAL | Ngộ nhận và câu xác nhận mới đối chiếu kỹ ở bài mẫu. |
| VS05, VS07 | PASS (tự động) | Chưa thử người học. |
| VS06 | PARTIAL | Đã cân dự đoán và câu làm quen; phương án của đề luyện thích ứng chưa đo. |
| VS08, VS09, VS10 | PASS | CH00 tính riêng. |
| AI-01, AI-02 | PARTIAL | Vai giảng viên, quản trị; bộ gõ tiếng Việt thật. |
| AI-03, AI-04, AI-05 | PARTIAL | Đủ tám nhu cầu theo bước; viền đúng chi tiết hình ở 39 bài. |
| AI-06, AI-07 | PARTIAL | Kiểm đơn vị riêng; xác thực ở server; LIVE NOT_RUN. |
| AI-08 | PARTIAL | 378 ca tự động đạt ở LOCAL, MOCK; chấm tay một phần; ca bổ sung CH00 NOT_RUN; chưa có chuyên gia. |

### LQ

| Cổng | Kết quả | Ghi chú |
| --- | --- | --- |
| LQ-01 | PARTIAL | 42/42 ID, 168 bước N, 378 mẫu S, 8 checkpoint, 8 dự án; “42 N3” chưa đối chiếu riêng. |
| LQ-02 | PASS (tự động) | Đáp số đối chiếu oracle; duyệt chuyên gia ở LQ-14. |
| LQ-03 | PARTIAL | Điều khiển 42/42; chưa rà trạng thái ARIA từng bài. |
| LQ-04, LQ-05 | PARTIAL | Đúng số bằng test; hình và việc lộ qua hình chưa xem bằng mắt từng bài. |
| LQ-06 | PARTIAL | Luồng K/C/T, 630 lượt chuyển, mốc ôn bằng test; hình/bước của 4.2, 6.1, 7.3, 8.1 chưa xem lại. |
| LQ-07 | PARTIAL | Xem AI-08. |
| LQ-08 | PARTIAL | Trình đọc màn hình, bàn phím thật, điện thoại thật NOT_RUN. |
| LQ-09 | PASS | Test HOF/callback; quét không thấy khóa API trong mã và tài liệu. |
| LQ-10, LQ-11 | PARTIAL | Vai khác, PDF, báo cáo dự án thống nhất. |
| LQ-12 | PARTIAL | Đã có 42 câu vấn đáp và 8 demo; năng lực sinh viên NOT_RUN. |
| LQ-13 | NOT_RUN | PUBLIC_UNVERIFIED, không deploy. |
| LQ-14 | NOT_RUN | MATH_HUMAN_REVIEW chưa có. |
| LQ-15 | NOT_RUN | RESEARCH_NOT_RUN. |

PRODUCT_LOCAL_FULL: chưa đạt. PRODUCT_PUBLIC_VERIFIED: không. STUDENT_ORAL_STATUS: NOT_RUN.

**Điều kiện chuyển đợt:** đây là đợt cuối. Nộp thi hay công bố “hoàn tất” còn cần người duyệt toán, thử với người học và các mục PARTIAL ở trên.

## V12.1 · 04C: sửa lỗi và nghiệm thu (2026-12-27)

Nhánh `feature/sv1-team-assignment`, mốc đầu `cdc453f`. Ma trận máy đọc được: `docs/qa/V12_1_MA_TRAN_04C.csv`.

**Kết luận kỹ thuật local: PARTIAL. Nghiệm thu toàn diện 04C: CHƯA ĐẠT.**

Lỗi tái hiện và đã sửa:

| Mã | Trước | Sau | Tệp |
|---|---|---|---|
| B04-02 | Trang từng bài nền không có Hỏi AI | Có, đọc đúng hình, không chọn hộ câu tự làm, hội thoại riêng từng bài | `ch00-intro.js`, `ask-ai.js` |
| B04-03 | “Vào Chương 1” mở lại lượt dở 1.6 S | Mở 1.1 L; lượt dở vẫn ở “Tiếp tục” | `progress.js`, `overview.js` |
| B04-04, B04-07 | Ba bài mẫu bày nhiều nhiệm vụ cùng lúc | Hiện lần lượt, có nút bỏ qua không ghi thành tích | `warmups.js`, `deep-renderer.js` |
| Giao diện | Nút cao 28–38px trong trang học | Tối thiểu 44px ở các nút đã đo | `lens.css` |

Đã chạy: `node --test tests/` 440/440; 42/42 bài (L, E, N, S, Hỏi AI) ở 360×800 và 1366×768; 10/10 bài nền ở 360×800.
Sau lần quét chỉ thêm `.cur-road .btn` vào quy tắc 44px, đã đo lại nút đó.

| Chương | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Quét giao diện đạt/tổng | 8/8 | 5/5 | 4/4 | 4/4 | 5/5 | 5/5 | 5/5 | 6/6 |

NOT_RUN trong đợt này: 630 lượt chuyển sau sai; 252 ca UI bài 1.2; phép thử riêng từng bài ở mục 2 của 04C trên UI; Error DNA và lịch ôn trên UI; máy tính MC trên UI; checkpoint và dự án trên UI; 768, 1440, 1920, zoom 200%; ảnh trước/sau; trình đọc màn hình; điện thoại thật; Hỏi AI LIVE và MOCK trên UI; bản công khai.
Cần người thật: duyệt toán (MATH_HUMAN_REVIEW), thử với sinh viên (RESEARCH_NOT_RUN), vấn đáp (STUDENT_ORAL_STATUS).

### 04C, lượt chạy tiếp (2026-12-27)

| Phạm vi | Kết quả | Trạng thái |
|---|---|---|
| 3 mức × 5 lần sai, 42 bài (tầng logic) | 630/630 lượt, đề không lặp | PASS |
| Bài 1.2 trên giao diện, 360×800 và 1366×768 | 252/252; chuỗi 12→20→0→25→12 và đặt lại đúng | PASS |
| Máy tính trên bảng phụ và trang riêng | phép tính, ca lỗi, MR/MC, STAT, DIST đúng | PARTIAL: chưa thử từng phím, lịch sử, hai hồ sơ |
| 8 checkpoint ở 360px | sửa nút 33–38px, sau sửa 0 nút dưới 44px | PARTIAL: chưa nộp và chấm trên giao diện |
| 42 bài bước E ở 768, 1440, 1920 | không tràn ngang | PASS |

Thay các mục NOT_RUN tương ứng ở phần trên. Vẫn NOT_RUN: phép thử riêng từng bài (mục 2 của 04C) trên giao diện, Error DNA và lịch ôn trên giao diện, dự án trên giao diện, ảnh trước/sau, zoom 200%, trình đọc màn hình, điện thoại thật, Hỏi AI LIVE, bản công khai, duyệt toán, người học.
**Kết luận không đổi: kỹ thuật local PARTIAL, nghiệm thu toàn diện CHƯA ĐẠT.**
