# StatLens · Nhật ký bàn giao SV1

**Khởi tạo** · Chưa xác minh tiến độ. Không coi mục mẫu là trạng thái thật. Đọc mục có thời gian mới nhất và đối chiếu Git. Phú xác nhận ai đang được ghi. Nhật ký không khóa tệp.

Thêm mục mới ở cuối, không thay lịch sử. Cập nhật trước khi sửa, sau mỗi nhóm nhỏ và khi dừng. Không ghi token, đường dẫn riêng tư hoặc dữ liệu sinh viên. Nếu hết token, Agent sau ghi rõ phần đã tự xác minh. Nếu đang review chỉ đọc thì trả nhận xét trong chat.

## Mẫu để sao chép

- Ngày giờ, múi giờ • Claude Code / Anti • ĐANG LÀM / TẠM DỪNG / ĐÃ DỪNG / CẦN REVIEW
- Nhiệm vụ, đường dẫn prompt, nhánh, HEAD và tên phiên Start:
- Thay đổi có sẵn, gồm staged, unstaged và file mới:
- Mục tiêu đang làm, tệp, hàm, thay đổi thuộc phiên này:
- Mã bài đã kiểm / chưa kiểm nếu có (CH01…08 lần lượt 8,5,4,4,5,5,5,6, CH00 riêng):
- Phần bị bỏ và lý do, chức năng cần giữ:
- Lệnh test, kết quả thực tế, ca chưa chạy, lỗi có sẵn:
- Kết quả Check gần nhất, cảnh báo chưa xử lý, phần cần chuyển UI/AI:
- Tác vụ còn ghi file, Agent đã dừng chưa:
- Bước tiếp theo cụ thể, tệp, ca tái hiện và điều kiện hoàn thành:

## Nhật ký thực tế

### 2026-12-27 · Claude Code · ĐANG LÀM
- Nhiệm vụ: 04E (Downloads/04E.md). Nhánh feature/sv1-team-assignment, HEAD 581d420, phiên Start claude01 (START OK). Phú xác nhận đã dừng Antigravity.
- Thay đổi có sẵn, không đụng: AGENTS.md (chưa stage), CLAUDE.md, git-safety-check.ps1, docs/agent/ (chưa theo dõi). Test nền 491/491.
- Mục tiêu đầu: bài 1.1 và 1.2 theo E2. Dự kiến: js/modules/curriculum/{warmups,foundation,starters,ch01-ch04}.js, js/modules/adaptive/templates/ch01-{sample-space,addition}.js, tests/.
- Giữ: ID câu, deep link, tiến độ, nháp, chấm, ba chế độ.

### 2026-12-27 · Claude Code · TẠM DỪNG (04E chưa xong)
- Đã sửa: thang làm quen 1.1, 1.2 (ch01-event-algebra), 1.6 (ch01-conditional); câu thứ hai của 39 thang còn lại (bỏ nhập số và chạm đếm, thay bằng câu phán đoán đủ dữ kiện); 2 câu kiểm tra nền của 1.1. Tệp: warmups.js, starters.js, foundation.js.
- Bỏ: bảng bi/ô/thư để đếm, STARTER_ITEMS. Test khóa hành vi cũ đã thay trong v12-foundation, v12-ch12; mới: tests/qa-04d/ladders.mjs.
- Test: node --test 491/491; ladders.mjs 360 và 1366: 43 thang, 87 bước, 0 lỗi.
- Check claude01: mã 2 (dòng thay thế ở 5 tệp trên + tệp mới), đã đối chiếu, đúng chủ ý.
- Chưa làm: kiểm kê Q01–Q06; câu đầu của 39 thang (còn giọng đời thường); CH00 (kể cả bài 0.2 chia bánh); kiểm tra nền các bài khác; đề thích ứng (ch01-probability-model 1.4-F-a chia bánh); L/E/N/S, checkpoint, dự án, ôn tập, quiz; E2 phần E/N/S của 1.1 và Venn của 1.2; 294 mục 04D còn mở.
- Bước tiếp: CH00 rồi js/modules/adaptive/templates, mỗi chương một lượt, chạy test và ghi mã câu.

### 2026-12-27 · Claude Code · ĐANG LÀM (tiếp)
- Phiên claude01, HEAD c0e7a31. Rà CH00 (foundation.js, ch00-intro.js) và adaptive/templates; test: node --test tests/, trình duyệt CH00 và chuỗi S.

### 2026-12-27 · Claude Code · TẠM DỪNG (04E chưa xong)
- CH00: viết lại câu kiểm tra và đề khác của 0.2, 0.5, 0.7; bỏ bánh/sô-cô-la. Chưa rà 0.1, 0.3, 0.4, 0.6, 0.8–0.10 sâu hơn ngoài đọc đề.
- Đề hỗ trợ (mức F): đổi ngữ cảnh 1.1-F-c, 1.3-F-a/b, 1.4-F-a, 1.5-F-b/c, 1.6-F-c, 1.7-F-b/c, 1.8-F-a, 2.3-F-c; giữ ID, tham số, đáp án.
- Lỗi do phiên này gây ra ở c0e7a31: panel.js còn gọi thang 'glasses' đã bỏ, 1.6 sai lặp thì văng TypeError. Đã sửa và thêm test.
- Test 492/492; chuỗi sai 5 lần: 8 bài đã sửa đề + 1.2 đạt. CH00 3 trang mở ở 360px, không tràn, không lỗi JS.
- Chưa làm: đề S1–S3, F các chương khác (mới đọc danh sách), 2.4-F-a; L/E/N, checkpoint, dự án, ôn tập, quiz; Q01–Q06; 294 mục 04D.
- Check claude01: mã 2 (HEAD đổi do commit, dòng thay thế có chủ ý). Agent ngừng ghi sau commit này.

### 2026-12-27 · Claude Code · ĐANG LÀM (L/E/N)
- Phiên claude01, HEAD 3815086. Rà câu L/E/N 42 bài (registry, ch01-ch04.js, ch05-ch08.js, cases/, n-stage); test: node --test tests/ và trình duyệt.

### 2026-12-27 · Claude Code · L/E/N đã rà đợt 1 (TẠM DỪNG)
- Đã đọc: câu L (tình huống, câu hỏi, dự đoán), E (câu kiểm), N (câu ví dụ neo) của 42 bài. Chưa đọc: ví dụ mẫu w/g, n-guides, n-deep, lời giải thích.
- Sửa thẻ thiếu dữ kiện: E 1.4, 2.4, 2.5, 3.1, 4.2; N 1.2, 2.5, 8.3, 8.6; L 7.1, 7.3, 8.3.
- Test 492/492; L/E/N của 1.2, 2.5, 7.1, 7.3, 8.2, 8.3, 8.6 mở ở 360px không tràn, không lỗi JS (các bài còn lại đã sửa chỉ kiểm bằng test).
- Còn lại: E 1.1 vẫn dùng cây đồng xu–xúc xắc, 04E yêu cầu cây đơn hàng (phải đổi widget event-tree); checkpoint, dự án, ôn tập, quiz; Q01–Q06; 294 mục 04D.

### 2026-12-27 · Claude Code · Cây đơn hàng 1.1
- Đính chính mục trước: hình chính bước E 1.1 vốn đã là cây đơn hàng; cây đồng xu chỉ ở mục “Thí nghiệm mở rộng” đang đóng. Không đổi widget.
- cases/ch1-2.js: cây ghi thêm số đơn kỳ vọng từ 1.000 (700/300; 70/630; 75/225), theo thanh trượt. Thêm test trong case-params. 493/493.
- Đã xem ảnh 360px: đủ số, chữ trong SVG nhỏ (khó đọc hơn trước một chút); chưa chỉnh vì cỡ chữ do khung hình dùng chung.
- Còn: N và S bài 1.1, Venn 1.2, checkpoint, dự án, ôn tập, quiz, Q01–Q06, 294 mục 04D.

### 2026-12-27 · Claude Code · ĐANG LÀM (checkpoint, quiz)
- HEAD 12eb134. Rà câu checkpoint 8 chương và quiz (cases/quiz-*.js và quiz khác); test: node --test tests/.

### 2026-12-27 · Claude Code · checkpoint, quiz (TẠM DỪNG)
- Đã đọc câu hỏi 8 checkpoint (chương 8 là capstone) và quiz 42 bài.
- Sửa đề: checkpoint ch1 (q2, q3, q5, q6), ch2 (q1–q4), ch3 q1, ch7 (q1, q2), ch8 q1 và bản cp7 cũ trong lens-content.js; quiz 3.1, 3.3, 4.1, 4.4. Không đổi ID, đáp án, cách chấm.
- Test 493/493; 8 trang checkpoint mở ở 360px, không tràn, không lỗi JS. Quiz sửa chỉ kiểm bằng test.
- Một lần ghi constructed-tasks.js bị Errno 22 (khóa tạm); ghi lại được, numstat đúng số dòng đã sửa. Tiến trình Antigravity đang mở trên máy lúc đó.
- Chưa làm: dự án, ôn tập (review.js), lời giải/phản hồi sai của checkpoint; Q01–Q06; N/S 1.1, Venn 1.2; 294 mục 04D.

### 2026-12-27 · Claude Code · ĐANG LÀM (dự án, ôn tập)
- HEAD c66eda7. project-tasks.js, projects-tlu.js, review.js; test: node --test tests/.

### 2026-12-27 · Claude Code · dự án, ôn tập (TẠM DỪNG)
- Đã đọc: đề 8 dự án chương, khung đề ôn tự sinh (review.js), 84 đề S2/S3 viết tay.
- Sửa: đề ôn tự sinh bỏ “Bối cảnh cũ… Nay đổi thành”; S2/S3 1.3, 1.5, 1.6, 5.3, 6.1, 8.6; 3 ô dự án (chương 2, 4). Không đổi ID, đáp án, cách chấm.
- Test 493/493; 8 trang checkpoint/dự án và 3 link ôn (1.3, 5.3, 8.6) mở ở 360px, không lỗi JS.
- Chưa làm: đọc từng đề ôn tự sinh sau khi ghép số; phản hồi sai; đề thích ứng S1–S3; Q01–Q06; N/S 1.1, Venn 1.2; 294 mục 04D.

### 2026-12-27 · Claude Code · ĐANG LÀM (đề thích ứng S1–S3)
- HEAD 2d0ad1b. js/modules/adaptive/templates/*; test: node --test tests/.

### 2026-12-27 · Claude Code · XONG (đề thích ứng S1–S3)
- Đã đọc đề mẫu (seed 0) và câu hỏi từng bước của S1–S3; sửa câu chữ trong 13 tệp `js/modules/adaptive/templates/` (bayes, correlation, descriptive, difference, point-estimate, ab, one-mean, two-means, coefficient-inference, diagnostics, ols, scatter, transform). Giữ ID, tham số, đáp án, chấm.
- Lỗi chính đã sửa: đề 3.4 nói sẵn Cov = 0 rồi hỏi Cov; 5.2 ghi sai đơn vị đổi; 7.5 bước SE cho sẵn z lạc đề; vài đề trỏ tới "đường cũ", "bài toán chuẩn", "bảng trên" không có.
- Kiểm thật: `node --test tests/` 493/493; chuỗi 5 lượt sai 39 nhiệm vụ của 13 bài: 0 vấn đề; 39 trang S ở 360px: không tràn ngang, không lỗi JS.
- Chưa làm: đề mức F đã rà trước đó một phần; lời phản hồi sai, biến thể số khác seed 0 và người duyệt toán chưa có. SV1: CHƯA ĐẠT.

### 2026-12-27 · Claude Code · ĐANG LÀM (phản hồi sai toàn bộ, biến thể số, phần còn lại 04E)
- HEAD 639f075. Dự kiến sửa: js/modules/adaptive/templates/*, js/modules/curriculum/{starters,warmups,foundation,cases/*,ch0*,constructed-tasks,n-data-*,review,project-tasks}.js, tests/. Chỉ sửa câu chữ; giữ ID, đáp án, chấm.

### 2026-12-27 · Claude Code · XONG (phản hồi sai, biến thể số, bài 1.1/1.2/1.5)
- Phản hồi sai: thêm `why` cho 60 phương án ở ch01-ch04/ch05-ch08; 5 chẩn đoán trong lens-content.js bỏ con số của bài khác; deep-renderer.js không đoán lỗi khi người học tự gõ số (Error DNA vẫn ghi như cũ). Đã đọc phản hồi của đề thích ứng 8 chương, khởi động, case dự đoán.
- Biến thể số: quét 25 seed mỗi mẫu; thay số ghi cứng bằng tham số trong 12 tệp mẫu (3.1, 3.4, 5.3, 5.5, 6.1, 6.3, 6.4, 6.5, 7.2, 7.4, 7.5, 8.1).
- 1.5 thay câu ô/áo mưa bằng câu ticket; 1.1 câu N/L nêu đủ phép thử; 1.2 sơ đồ Venn đã có sẵn ở thẻ E.
- Kiểm thật: `node --test tests/` 493/493; 68 trang L/E/N/S của 17 bài ở 360px: không tràn ngang, không lỗi JS; chuỗi 5 lượt sai 36 nhiệm vụ của 12 bài: 0 vấn đề. Safety Check claude01 mã 2 (HEAD đổi do các commit trong phiên).
- Còn lại: đề ôn tự sinh (review.js) vẫn chép tình huống gốc rồi ghi đè số mới (PARTIAL); 294 mục 04D; chưa có người duyệt toán. SV1: CHƯA ĐẠT.

### 2026-12-27 · Claude Code · ĐANG LÀM (04F)
- HEAD 47a1d78, cây sạch ngoài tệp luật. Bản sao trước sửa: scratchpad/backup-04f (phiên claude01).
- Dự kiến: tệp mới js/modules/curriculum/{depth.js,counting-depth.js}, tests/v12-depth.test.mjs; vá nhỏ deep-renderer.js (gắn khối đào sâu ở bước N), visual-lens/ch01.js (đề đầy đủ cho phòng đếm), ns81-enrichment.js (câu tự giải thích 1.3).
- 04F cấm tự commit/push: giữ thay đổi trên máy cho tới khi được cho phép.

### 2026-12-27 · Claude Code · 04F đợt 1 (CHƯA ĐẠT, chưa commit)
- Tệp mới: js/modules/curriculum/{depth.js, counting-depth.js}, tests/v12-depth.test.mjs.
- Sửa: deep-renderer.js (+mountDepth ở bước N), ns81-enrichment.js (teachBackPrompt 1.3 thành 3 câu), visual-lens/ch01.js (phòng đếm hiện đề đầy đủ), n-stage.js (đổi tiêu đề ví dụ bị lặp).
- Chạy lại: `node --test tests/` 500/500; 42 bài × 360/1366: khối đào sâu mở, chọn và phản hồi được, không tràn ngang, không lỗi JS; 1.3 đã thử công tắc, câu tự gõ, sao và vạch, phân hoạch, phòng cấu hình, reset, giữ chữ đã viết. Ảnh: scratchpad/f04/{before,after}.
- Lỗi/thiếu: chưa lập ma trận 5 cột cho 42 bài; chưa thêm hình/thao tác trọng tâm theo chương (F3) ngoài 1.3; 41 bài mới có một tình huống + câu chọn + giới hạn, không có đề đổi dữ kiện hay mã Error DNA; chưa rà lại 168 bước N, 378 mẫu S, 630 lượt chuyển, 126 chuỗi UI (chuỗi UI không chạy lại đợt này); câu trả lời khối đào sâu không lưu qua tải lại (chỉ trạng thái mở và phần tự giải thích trong phiên tab); chưa có người duyệt toán; phần vấn đáp cho Phú chưa viết.
- Việc kế: F3 theo chương 2 → 8; ma trận F4; hướng dẫn vấn đáp (luồng: change/click → labPlan/partitions → textContent; HOF: reduce trong labPlan).

### 2026-12-27 · Claude Code · ĐANG LÀM (04G, bước L)
- HEAD 8590b56. Phiên bảo vệ claude01. Bản sao trước sửa: scratchpad/backup-04g.
- Dự kiến: tệp mới js/modules/curriculum/hooks.js, tests/v12-hooks.test.mjs; vá bước L trong deep-renderer.js (khối cũ chuyển vào mục đóng, không xóa mã).
- Không commit/push khi chưa được cho phép.

### 2026-12-27 · Claude Code · 04G bước L (CHƯA ĐẠT nghiệm thu, chưa commit)
- Tệp mới: js/modules/curriculum/hooks.js (42 tình huống + mountHook), tests/v12-hooks.test.mjs, tests/qa-04d/hooks.mjs.
- Sửa: deep-renderer.js (bước L); tests/qa-04d/ladders.mjs (1.3 không còn thang trực nhật, chờ lâu hơn).
- Bước L mới: tình huống → dự đoán không tính điểm → gợi ý theo từng phương án → thao tác. Câu nền, khái niệm, thang làm quen chuyển vào mục đóng “Kiến thức nền” (mã cũ còn nguyên). Riêng 1.3 bỏ hiển thị câu trực nhật An–Bình và câu 25 (thay bằng nhánh đổi vai 5/6 người). Câu dự đoán cũ trong dữ liệu bài không còn hiển thị ở L.
- Khóa lưu mới: statlens_hook:<user>:<lessonId>.
- Theo G3 nhưng dùng dữ liệu thật của bước E: 1.4 bộ điều phối 5:3:2; 1.5 lỗi giao diện/API; 1.6 1.000 ảnh; 1.7 hai máy; 3.4 đổi đơn vị (không dùng dữ liệu cong); 4.x, 5.x, 6.x, 7.x, 8.x theo số của case bước E. 7.3 hỏi mẫu độc lập (E không có cặp trước–sau). 8.3 có một bảng đối chiếu ghi rõ “số khác”.
- Đã chạy: `node --test tests/` 507/507; hooks.mjs 42 bài × 360×800 và 1366×768 (G01–G08), 0 lỗi, 0 lỗi JS, 168 ảnh ở scratchpad/g04, đã đọc ảnh tổng hợp và sửa lời phương án, bảng 4.1/5.5, vị trí nút thao tác. ladders.mjs: một lượt 85 bước 0 lỗi; các lượt khác thỉnh thoảng 1 trang trắng ở bài ngẫu nhiên, không lỗi JS (nghi do tải trang trong script, chưa xác định).
- Chưa đạt / chưa kiểm: ở 360px câu hỏi nằm dưới màn hình đầu cả 42 bài (đầu trang cao khoảng 870px do header, tiêu đề bài, thanh bước; chuyển UI); 1366×768 có 18 bài câu hỏi dưới mép. Chưa thử bàn phím/focus, phóng cỡ chữ, thiết bị thật, người học 15 giây; G07 mới tải lại, chưa giả lập 24 giờ; G08 mới kiểm E/N có nội dung và giữ lựa chọn, chưa đối chiếu từng bài N cùng dữ liệu; chưa có người duyệt toán. 04F còn nguyên các mục thiếu của đợt trước.
- Việc kế: rà dữ liệu L ↔ N từng bài; bàn phím/cỡ chữ; hướng dẫn vấn đáp cho Phú (click → hookOptions tìm theo id → drawFeedback; HOF: find/map trong hooks.js).

- 2026-12-27: 04G bước L đã commit và push lên feature/sv1-team-assignment (72e64cf). Trạng thái nghiệm thu không đổi: CHƯA ĐẠT.

### 2026-12-27 · Claude Code · ĐANG LÀM (04H)
- HEAD 72e64cf. Bản sao: scratchpad/backup-04h. Kết quả tìm skill: không có skill đạt ngưỡng cài, không cài.
- Dự kiến: tệp mới curriculum/lesson11.js, tests/v12-lesson11.test.mjs; vá hooks.js, deep-renderer.js, cases/quiz-ch1-2.js (chỉ câu 1.1).

#### 04H · Bài 1.1 (xong phần mẫu)
- Sửa: lesson11.js (mới), hooks.js (tình huống 1.1, cây mở từng nhánh, GAINS cho 42 bài), deep-renderer.js (chỉ nhánh 1.1: ôn tỷ lệ, 3 thẻ E trước thí nghiệm, đường đi ở N, bốn nhóm ở S), quiz-ch1-2.js câu 1.1.
- PASS đã chạy: node --test tests/ 514/514; tests/qa-04d/lesson11.mjs H01–H08 ở 1366x768, 360x800, 683x384: 0 ca không đạt, 0 lỗi JS.
- Giới hạn: S mới của 1.1 không ghi Error DNA/mastery (Adaptive S cũ giữ nguyên); 683x384 chỉ giả lập phóng 200%; chưa thử người thật, thiết bị thật.
- Tiếp: chạy kiểm tra cho 42 bài.

#### 04H · Kết quả 42 bài (2026-12-27)
- Theo chương, số bài cộng dồn: CH01 8, CH02 13, CH03 17, CH04 21, CH05 26, CH06 31, CH07 36, CH08 42. Ngoài 1.1, thay đổi chung là thêm một câu lợi ích ở L cho mỗi bài (GAINS trong hooks.js).
- Ma trận 336 ca: tests/qa-04d/matrix-04h.md. P 210, P* 126, FAIL 0, NR 0. P* = đạt một phần tiêu chí (H02 đủ dữ kiện chưa có người thứ hai duyệt; H05 giá trị chỉ đối chiếu độc lập ở một phần bài; H08 câu hỏi ở 360px dưới màn hình đầu).
- Đã chạy, theo nhóm tiêu chí: node --test 514/514; hooks.mjs (G01–G08) 42 bài x 2 kích thước 0 lỗi, 168 ảnh đã xem; lessons-04h.mjs 84 lượt 0 lỗi (gồm bài 1.2: chỉ-A, chỉ-B, hợp, ngoài ở j = 0/12/20); chains.mjs 126 chuỗi, 630 lượt sai, 0 vấn đề; lesson11.mjs 0 ca không đạt; ladders.mjs 42 thang, 0 lỗi. Bài 1.3 chạy lại nhánh G2 trong hooks.mjs: đạt.
- Lần chạy hooks.mjs đầu có 19 lượt trang không hiện kịp khi đang chạy nhiều bộ kiểm cùng lúc; chạy một mình thì 0 lỗi. Nguyên nhân do tải máy là phỏng đoán, chưa chứng minh.
- Chưa làm: người thật thử (đề xuất: 5 sinh viên làm bài 1.1, ghi câu nào phải đọc lại), thiết bị thật, người thứ hai soát toán; câu hỏi nằm dưới màn hình đầu do header dùng chung (chủ giao diện); các mục 04F còn mở.
- git-safety-check claude01: mã 2 (thay đổi cộng dồn từ đầu phiên, gồm các commit 04E–04G).
- Vấn đáp bài 1.1: orderLeaves là nguồn số cho bảng và kiểm thử; E_CARDS.map dựng thẻ, callback onReady mở thí nghiệm; trạng thái lưu theo user id trong localStorage (statlens_hook, statlens_11e, statlens_11s); một lần sai ở L không tính là lỗi kéo dài vì không ghi Error DNA. Test: v12-lesson11 (lá, đáp án, chẩn đoán), lesson11.mjs (khôi phục, không lộ đáp án).

### 2026-12-27 · Claude Code · ĐANG LÀM (04I, bước N)
- HEAD 79b7c54. Mới: curriculum/n-builder.js, n-specs.js, tests/v12-nbuilder.test.mjs, tests/qa-04d/nbuilder.mjs. Vá: deep-renderer.js (gắn ở thẻ N thứ 4), mechanisms (1.1), cases/ch1-2 + quiz-ch1-2 (“giữ”→“không hủy”), examples.js (nhãn cây), lesson11.js (đối chiếu).
- node --test 519/519. Bài 1.1 đạt I01–I10 (10/10). Đang chạy nbuilder.mjs cho 42 bài. Nếu tiếp quản: chạy lại lệnh đó rồi đọc nbuilder.json.

### 2026-12-27 · Claude Code · 04I bước N — ĐÃ DỪNG
- Xong: phần “Tự dựng” cho 42/42 bài (n-builder.js, n-specs.js) gắn ở thẻ N thứ tư; bài 1.1 có 8 bước; vá nhãn cây (examples.js), “không hủy”, đối chiếu xu/xúc xắc/bộ nhớ đệm (lesson11.js).
- Đã chạy: node --test 519/519; nbuilder 419/420 (1.3@360 một lần, chạy lại 3×10/10, chưa rõ nguyên nhân); các bộ hồi quy 0 lỗi; 168 ảnh.
- Chưa: xem tests/qa-04d/matrix-04i.md (ca P*, hình nối vùng–hạng tử riêng từng bài, Error DNA, thiết bị thật, người soát toán).
- Viva: callback = bảng `actions` trong mountBuilder; đồng bộ hình = thanh và chip cùng đọc `step.v`; chấm tương đương = evaluate() so giá trị và đại lượng bắt buộc (không eval); minh họa ≠ chứng minh = dòng ghi loại ở đầu phần dựng; khôi phục = khóa `statlens_nb:<user>:<lessonId>` có version.
- Bước tiếp: hình riêng có liên kết vùng–hạng tử, ưu tiên CH01.
- Đã commit và push: 924693c trên feature/sv1-team-assignment.

### 2026-12-27 · Claude Code · hình riêng CH01 — ĐÃ DỪNG
- curriculum/n-figures.js (mới), n-builder.js gọi figure() và nhận bấm vùng; tests/qa-04d/nfigures.mjs. node 520/520; nfigures 34 lượt 0 lỗi; nbuilder CH01 80/80.
- Chưa: hình riêng CH02–CH08; hình cho câu đổi điều kiện.

### 2026-12-28 · Claude Code · hình 42 bài — ĐÃ DỪNG
- n-figures.js đủ 42 bài + hình sau khi đổi điều kiện; n-builder.js gọi ở cả bước chọn. node 520/520; nfigures 242 lượt 0 lỗi; nbuilder 420/420.
- Chưa: người soát toán đối chiếu hình; thiết bị thật; Error DNA; gõ số tự do.

### 2026-12-28 · Claude Code · ĐANG LÀM (04J, bước E)
- HEAD c10cafa. Dự kiến mới: curriculum/e-specs.js (42 mô hình), e-lab.js (bộ máy), tests/v12-elab.test.mjs, tests/qa-04d/elab.mjs. Vá: deep-renderer.js (gắn lab ở E, giữ thí nghiệm cũ).

### 2026-12-28 · Claude Code · 04J What-if Lab bước E · HOÀN TẤT PHIÊN SỬA
- Nền c10cafa. Mới: js/modules/curriculum/{e-specs.js (42 mô hình), e-lab.js}, tests/v12-elab.test.mjs, tests/qa-04d/{elab.mjs, matrix-04j.md}. Vá: deep-renderer.js (gắn lab ở E; thí nghiệm case cũ vào khối gập; ba thẻ 1.1 thành tùy chọn, không còn chặn), lesson11.mjs, lessons-04h.mjs (mở khối gập, kiểm checkVisibility).
- Đã chạy: node --test 529/529; elab 504/504 ca J, lỗi JS 0; lesson11 0 lỗi; lessons-04h 84/0; hooks 0; ladders 0; chains 126 lượt (3 lượt 7.4 lỗi tải tệp, chạy lại riêng đạt); nbuilder 420/420; nfigures 242/0. git-safety Check claude01: mã 2 (thay đổi cộng dồn từ đầu phiên, gồm các commit đã đẩy).
- Còn lại (xem "Giới hạn" trong matrix-04j.md): chưa nối dự đoán L→E, chưa dùng mã Error DNA trong lab, chưa kéo điểm trực tiếp, mô phỏng không có nút dừng, chưa thử thiết bị thật, chưa có người rà toán.

### 2026-12-28 20:25 +07:00 · Anti · ĐANG LÀM (04K)
- Nhiệm vụ: 04K (kiểm định và sửa giáo trình LENS theo 3 vai trò: kỹ sư phần mềm, người học yếu toán, chuyên gia XSTK), nhánh `feature/sv1-team-assignment`, HEAD `5dab575`. Lưu ý: chưa nhận tên phiên Start từ PowerShell chủ; đã sao lưu 8 tệp SV1 dự kiến chạm ra ngoài repo tại `scratch/anti-04k-backup-5dab575` kèm SHA256.
- Thay đổi có sẵn trước phiên: `M AGENTS.md`, `?? CLAUDE.md`, `?? docs/agent/SV1-HANDOFF.md`, `?? git-safety-check.ps1` (bộ phối hợp SV1, không đụng). Test nền: `node --test tests/` 529/529 PASS.
- Mục tiêu đợt 1: làm chuẩn bài mẫu kỹ thuật **1.1** (`e-lab.js`, `e-specs.js`: đồng bộ step 1%/5% trên slider/nudge/input/chart/grader, khóa `a, b` ở giao diện + hàm cập nhật + chuyển chế độ từ Tự do + bộ chấm, xử lý ngoài lưới khi đổi 1%→5% tại 87%) và mẫu liên tục sư phạm **2.1** (`e-specs.js`, `n-specs.js`, `n-figures.js`: 10.000 email, 1% rác, TPR 90%, FPR 5%, bảng 4 ô 90/10/495/9.405, 585 gắn cờ, 90/585 ≈ 15,38%, 5 mốc tỷ lệ nền; giữ 1.000 giao dịch 9/99 làm Ví dụ mở rộng & chuyển giao).
- Sau khi 1.1 và 2.1 đạt đủ kiểm định, triển khai tiếp 6 ca K3 còn lại (3.2, 4.2, 5.3, 6.2, 7.5, 8.6) và kiểm định 42 bài × 24 tiêu chí = 1.008 kết quả K. Không sửa giao diện chung hoặc chatbot AI; không tự commit/push.

### 2026-12-28 22:35 +07:00 · Anti · ĐÃ DỪNG (04K · Hoàn tất kỹ thuật cục bộ SV1)
- Nhiệm vụ: 04K (`feature/sv1-team-assignment`, HEAD `5dab575`). Bản sao trước sửa: `scratch/anti-04k-backup-5dab575`. Không tự commit/push/deploy.
- Tệp SV1 đã sửa: `js/modules/curriculum/e-lab.js`, `js/modules/curriculum/e-specs.js`, `js/modules/curriculum/n-specs.js`, `js/modules/curriculum/n-figures.js`, `tests/v12-elab.test.mjs`, `tests/v12-nbuilder.test.mjs`.
- Tệp SV1 tạo mới: `tests/v12-04k-audit.test.mjs`, `tests/qa-04d/k04-verify.mjs`, `tests/qa-04d/matrix-04k.json`, `tests/qa-04d/matrix-04k.md`.
- Xác minh phạm vi: 0 thay đổi ở giao diện chung (`student-dashboard.html`, `js/main.js`, `js/api.js`, `db.json`, CSS global) và 0 thay đổi ở chatbot AI (`ask-ai.js`, prompt, adapter); `git diff --check` trả 0.
- Các lỗi K3 đã sửa tận gốc:
  - **1.1:** đồng bộ `step` (1%/5%) trên 1 nguồn cấu hình (`effectiveStep`/`stepOverrides` dùng chung cho slider, nút `±`, ô nhập, đồ thị và bộ chấm); khóa `a, b` ở giao diện (`disabled`), hàm cập nhật (`createExperiment.apply`), khi chuyển từ Tự do sang Thử thách và bộ kiểm tra cuối; tiêu đề tự đổi `bước 1%`/`bước 5%`; đổi lưới 1%→5% tại 87% xóa phản hồi cũ, chặn chấm ngoài lưới và hiện nút đưa về mốc 85%/90%.
  - **2.1:** khôi phục mạch liên tục 10.000 email (1% rác, TPR 90%, FPR 5%, bảng 4 ô 90/10/495/9.405, 585 gắn cờ, 90/585 ≈ 15,38%, 5 mốc 1%/5%/10%/20%/50%) xuyên L/E/N; tách 1.000 giao dịch (9/99) thành Ví dụ mở rộng (tách trạng thái chấm) và bước chuyển giao N.
  - **3.2, 4.2, 5.3, 6.2, 7.5, 8.6:** đồng bộ đúng dữ kiện K3 (3.2: 3 điểm ms A/B `/n` vs `/(n-1)`; 4.2: lô 20 có 5 lỗi `4/19` vs `5/20`; 5.3: μ=60 ms, σ=12 ms, n=16→64, mô phỏng `48 + Mũ(12)`; 6.2: t*=2,13145 cho `[248,369; 252,631]`; 7.5: A 100/1.000 vs B 130/1.000, tách SE gộp H₀ và SE không gộp KTC, chặn A=0; 8.6: sửa `ŷ = 1+x` thành `ŷ = 2,2 + 0,6x` khớp mẫu 5 điểm `x=1,3,5` → `2,8/4/5,2`); giữ các ví dụ cũ làm Ví dụ mở rộng có test riêng; bổ sung giải nghĩa ký hiệu tại chỗ (`Ω, σ, SE, TPR, FPR, KTC, BNN, df, Sxx, x₀`).
- Kết quả kiểm thử thực chạy:
  - `node --test tests/`: **534/534 PASS** (0 fail, gồm 5 test mới trong `v12-04k-audit.test.mjs`).
  - `node tests/qa-04d/k04-verify.mjs` (Edge headless, máy chủ cục bộ): **42/42 bài**, **1.008/1.008 ca K PASS** (0 fail, 0 lỗi JS, 0 tràn ngang ở 1366×768 & 360×800), `k3_11_pass: true`, `k3_21_pass: true`.
- Giới hạn trung thực còn lại (ngoài tự động hóa kỹ thuật): đánh giá vai trò sinh viên là mô phỏng chuyên môn (chưa thử sinh viên thật); 360×800 là mô phỏng viewport (chưa thử điện thoại thật); chưa có chuyên gia toán thứ hai ký duyệt; chưa chạy `git-safety-check.ps1 -Mode Check` vì chưa có phiên Start từ PowerShell chủ.
- Tác vụ còn ghi file: không còn. Agent đã dừng.
- Bước tiếp theo: Phú chạy kiểm tra diff (hoặc `git-safety-check.ps1 -Mode Check` nếu có phiên Start), rà lại bằng mắt trên trình duyệt thật rồi quyết định commit/push.


### 2026-12-28 23:05 +07:00 · Anti · ĐANG LÀM (04L)
- Nhiệm vụ: 04L (`StatLens · 04L | Từ làm theo đến tự giải`), nhánh `feature/sv1-team-assignment`, HEAD `5dab575`. Đã sao lưu toàn bộ 17 tệp SV1 liên quan trước khi sửa vào `scratch/anti-04l-backup` kèm bảng kiểm `SHA256SUMS.txt`.
- Thay đổi có sẵn trước 04L: bộ phối hợp SV1 + bản sửa 04K đang PASS `534/534` unit test và `1.008/1.008` ca K trình duyệt.
- Kế hoạch & tệp dự kiến:
  1. **C1 (L ↔ E1 → E2 → E3):** vá `js/modules/curriculum/e-lab.js` và `e-specs.js` để đọc dự đoán L từ `statlens_hook:<user>:<lessonId>` ở **E1 (Kiểm chứng dự đoán từ bước L)** mà không bắt trả lời lặp (nêu rõ dữ kiện bổ sung ở 1.1 là hai tỷ lệ hủy 10% và 25% cho 4 lá 70/630/75/225 = 7%/63%/7,5%/22,5%, cùng 70 đơn cho 10% trong nhóm và 7% toàn bộ; 2.1 đối chiếu 90/585 ≈ 15,38%), tách **E2 (Thay một biến)** và **E3 (Thử phản ví dụ)**, giữ nguyên Tự do / Thử thách / CSV / K3.
  2. **C2 (N — Thử tự dựng, 3 mức giảm hỗ trợ, toán tử theo bài, nhập tương đương):** vá `js/modules/curriculum/deep-renderer.js`, `n-builder.js`, `n-specs.js` thêm nút **“Thử tự dựng”** ngay đầu luồng N (đối chiếu kịch bản E nếu vừa thử), 3 mức `Làm cùng` / `Tự dựng` / `Nhớ lại` (với 1.1 có thêm bài nhớ lại 2.000 đơn, 1.200 trả trước, 180 trả trước & hủy → 9% khác 15%; chấp nhận 70/1.000 khi chỉ hỏi xác suất và tách lập luận tích đường), thu gọn toán tử nâng cao (`²`, `√`, `ln`, `⌈ ⌉`) vào “Thêm phép toán” khi bài chưa dùng, hỗ trợ gõ phân số/thập phân/% tương đương không dùng `eval`.
  3. **C3, D, E, F1 (S — Tự dựng từ vùng trống, Tìm lỗi 2 ca/bài, Dạy lại 2–3 câu, Lịch nhớ lại D0/1/3/7/14/30 & chỉ số tử/mẫu cho đủ 42 bài):** cập nhật `js/modules/curriculum/lesson11.js` (giữ chế độ có hướng dẫn + bổ sung vùng trống tự dựng cho 1.1 với 150 chuyến giao 90 ca sáng 9 trễ / 60 ca chiều 15 trễ, không nhắc trước “4 nhóm”, nhận cả tách theo trạng thái trước, báo riêng thiếu/trùng/sai nhánh), thêm module SV1 `js/modules/curriculum/self-specs.js` và `js/modules/curriculum/self-solve.js` (2.1 tự lập bảng sàng lọc gian lận mới hoàn toàn không dùng lại 9/99, chấp nhận đảo hàng/cột; đủ 42 bài theo bảng E của 04L gồm nhiệm vụ rút hỗ trợ + 2 lời giải sai Tìm lỗi + Dạy lại ẩn rubric trước khi nộp + đề S3 biến thể mới + kết nối lịch `RECALL_DAYS = [1,3,7,14,30]` và chỉ số tử/mẫu trung thực), gắn gọn trong `deep-renderer.js` và `adaptive/panel.js`.
  4. **Kiểm thử & Bàn giao (F2):** viết `tests/v12-04l-self.test.mjs` + `tests/qa-04d/l04-verify.mjs` chạy trình duyệt thật hai hồ sơ (Luồng có hỗ trợ vs Luồng tự lực) trên 1.1, 2.1 và đủ 42 bài ở 1366×768 & 360×800, cập nhật ma trận duy nhất `tests/qa-04d/matrix-04k.{json,md}` (1.008 kết quả). Không sửa giao diện chung/chatbot AI, không tự commit/push.

### 2026-12-29 10:20 +07:00 · Anti · ĐÃ DỪNG (04L · Hoàn tất kỹ thuật cục bộ SV1)
- Nhiệm vụ: 04L (`StatLens · 04L | Từ làm theo đến tự giải`), nhánh `feature/sv1-team-assignment`, HEAD `5dab575`, dấu nhận diện diff `5dab575+04K+04L-sv1-local`. Bản sao nguyên trạng trước 04L: `scratch/anti-04l-backup` kèm `SHA256SUMS.txt`. Không stage, không commit, không push, không deploy.
- Tệp SV1 đã sửa trong phiên 04L:
  - `js/modules/curriculum/e-lab.js`: bổ sung **E1 · Kiểm chứng câu hỏi từ bước L** đọc dự đoán từ `statlens_hook:<user>:<lessonId>` không bắt trả lời lặp (với 1.1 nêu rõ hai tỷ lệ hủy 10%/25% cửa hàng mới cấp, 4 lá `70, 630, 75, 225` = `7%, 63%, 7,5%, 22,5%`, đối chiếu `70/700 = 10%` và `70/1.000 = 7%`; với 2.1 đối chiếu `90/585 ≈ 15,38%`), tách rõ **E2 · Thay một biến** và gập **E3 · Thử phản ví dụ** để chỉ mở một nhiệm vụ chính mỗi lần.
  - `js/modules/curriculum/n-builder.js` & `js/modules/curriculum/n-specs.js`: triển khai 3 mức giảm dần hỗ trợ (**Làm cùng** / **Tự dựng** / **Nhớ lại**), thu gọn toán tử nâng cao (`²`, `√`, `ln`, `⌈ ⌉`) vào khối “Thêm phép toán” khi bài chưa dùng, hỗ trợ nhập trực tiếp phân số/dấu phẩy/dấu chấm/% qua `parseDirectTokens` + `parseNumericAnswer` (không `eval`), tách rõ “Giá trị đúng nhưng chưa hiện lập luận” (`roles`) với “Đúng cả giá trị và lập luận” (`ok`), thêm tình huống Nhớ lại 1.1 (`2.000` đơn, `1.200` trả trước, `180` trả trước & hủy → `9%` khác `15%`).
  - `js/modules/curriculum/deep-renderer.js`: gắn hộp cầu nối đầu bước N kèm đối chiếu kịch bản vừa thử ở E và nút **“Thử tự dựng công thức →”** / **“Đi thẳng mức Nhớ lại →”**; gắn `<div data-self-solve></div>` ở bước S cho toàn bộ 42 bài (giữ nguyên `[data-build]` luyện có hướng dẫn của 1.1 và toàn bộ `S1/S2/S3`/Adaptive Solve).
  - `js/modules/adaptive/panel.js`: hiển thị rõ trọng tâm từng mốc nhớ lại (`D+1` dựng lại, `D+3` tìm lỗi, `D+7` chuyển giao, `D+14` phối hợp, `D+30` độc lập) trên dòng tiến độ sẵn có.
  - `tests/qa-04d/k04-verify.mjs`, `tests/qa-04d/matrix-04k.json`, `tests/qa-04d/matrix-04k.md`: nâng cấp bộ kiểm định trình duyệt thành kiểm tra hai luồng cô lập (Có hỗ trợ & Tự lực) trên cả 42 bài ở `1366×768`, `360×800`, `683×384` (phóng 200%) + bàn phím mũi tên K3 `1.1`, xuất vào một ma trận duy nhất `1.008` mục theo đúng F2.2 & F2.5.
- Tệp SV1 tạo mới trong phiên 04L:
  - `js/modules/curriculum/self-specs-1.js` (CH01–CH04, 21 bài), `js/modules/curriculum/self-specs-2.js` (CH05–CH08, 21 bài), `js/modules/curriculum/self-specs.js`, `js/modules/curriculum/self-solve.js`, `tests/v12-04l-self.test.mjs`.
- Dòng bị bỏ & giải trình: chỉ thay hàm `parseDirectTokens` sơ bộ và nâng cấp `n-builder.js` / `k04-verify.mjs` để dùng chung `parseNumericAnswer` chuẩn của repo; không xóa bất kỳ bài học, route, export, test hay chức năng kế thừa nào.
- Xác minh ranh giới quyền hạn: **0 thay đổi** ở giao diện chung (`student-dashboard.html`, `js/main.js`, `js/api.js`, `db.json`, router, header, sidebar, CSS global) và **0 thay đổi** ở chatbot AI (`ask-ai.js`, prompt, adapter, hội thoại); `git diff --check` và `git diff --cached --check` đều sạch (exit 0).
- Kết quả kiểm thử thực chạy trên mã cuối:
  - `node --test tests/`: **540/540 PASS** (0 fail, gồm 6 nhóm kiểm định mới trong `tests/v12-04l-self.test.mjs` quét 42 bài × 4 seed Tự dựng + 84 ca Tìm lỗi + 42 × 4 seed S3 + đồng hồ giả `D0/+1/+3/+7/+14/+30`).
  - `node tests/qa-04d/k04-verify.mjs` (Edge headless trên máy chủ cục bộ): **42/42 bài** (phân bố `8/5/4/4/5/5/5/6`, cộng dồn `8/13/17/21/26/31/36/42`), **1.008/1.008 ca K5+04L PASS** (`0` fail, `0` lỗi JS, `0` tràn ngang ở `1366×768` & `360×800`, `0` điều khiển thiếu nhãn trợ năng), `k3_11_pass: true`, `l04_11_pass: true`, `k3_21_pass: true`, `l04_21_pass: true`.
- Tách bạch trung thực kiểm thử kỹ thuật và hiệu quả người thật:
  - Mọi kết quả PASS ở trên là kiểm thử phần mềm tự động + duyệt trình duyệt thực tế + đánh giá mô phỏng chuyên môn của Agent dưới 3 vai trò.
  - **Chưa** tổ chức thực nghiệm trên sinh viên thật (pre-test / post-test / delayed 7-day test), chưa thử trên điện thoại vật lý, và chưa có giảng viên/chuyên gia XSTK độc lập thứ hai ký duyệt; không phát biểu rằng StatLens đã chứng minh hiệu quả học tập trên người thật.
- Tác vụ còn ghi file: không còn. Agent đã dừng hoàn toàn.
- Bước để Phú / Claude tiếp quản: Phú kiểm tra `git status` và `git diff` (hoặc chạy `./git-safety-check.ps1 -Mode Check` với tên phiên Start tương ứng nếu đã mở phiên), mở trình duyệt kiểm tra trực quan bài `1.1` và `2.1` ở bước E/N/S rồi quyết định checkpoint Git.
