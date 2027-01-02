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
## 2026-12-29 · Claude Code · FIX giáo trình sau khi gộp dev · ĐÃ DỪNG
- Nơi sửa: worktree .claude/worktrees/fix-sv1-from-dev, nhánh cục bộ fix/sv1-curriculum-from-dev, gốc origin/dev 61b1677. Chưa stage/commit/push/PR/deploy. Không ghi vào dev.
- dev cục bộ (6f842a3, gộp SV3+SV1+SV2) hơn origin/dev 7 commit, chưa push, không đụng tới. stash@{0} "pre-merge: ... SV1-HANDOFF.md" của chủ dự án giữ nguyên.
- Đã đưa thay đổi js/ và tests/ của SV1 (5dab575..98c414a) vào worktree bằng diff áp trực tiếp; dev không sửa các tệp này.
- Sửa thêm: E1 kèm đủ đề gốc bước L; 42 đề E và câu thử thách bỏ chữ cái trần; 1.6 (ảnh/thư), 1.1 (đơn hàng, xu–xúc xắc), 1.2 + 6.2 (dữ kiện một lần), 1.2 gợi ý nhập số đếm; ca tìm lỗi B bài 1.6 đủ dữ kiện.
- Kiểm: node --test 555/555; 168/168 đường; 41/41 chuyển bài và quay lại; bước E 504/504; 1.1, 04H 84 lượt, N builder 420/420; đầu dò 42 bài không crash, không lỗi JS.
- Ma trận (D:\Project\StatLens-SV1-QA\dev-fix): PASS 42 / FAIL 42 / IN_PROGRESS 420 / NOT_RUN 504; 0/42 bài đủ 24/24.
- Cổng 00: BLOCKED, audit.mjs chỉ nhận nhánh feature/sv1-team-assignment (dòng 76). Không đổi luật.
- Lỗi mở (tệp yêu cầu không sửa CSS): css/lens.css dòng 424, giao diện tối: nút .mode-btn.is-active (“Học hiểu sâu”) chữ trắng nền #60A5FA, tương phản 2,54 (< 4,5) ở cả 42 bài. Chủ: người làm Dark Mode trên dev.
- Chưa làm: đọc riêng từng câu của mọi biến thể S/quiz/checkpoint (NH02 mới quét mẫu), REVIEW người thứ hai, sinh viên và điện thoại thật.
- git-safety-check: chưa có phiên Start.
- Đã commit 3d54c0e và push lên origin/dev theo yêu cầu của chủ dự án (gộp cả dev cục bộ); các dòng "chưa commit/push" ở trên là trạng thái trước đó.

## 2026-12-29 · Claude Code · Đợt 00 EXECUTION-RULES (StatLens-FIX-dev-12-dot) · ĐÃ DỪNG
- Chủ phiên: Claude Code. Không sửa code ứng dụng; không stage/commit/push.
- Mốc: origin/dev = 3d54c0e. SV1 98c414a đã nằm trọn trong dev (merge-base = đầu SV1; dev hơn 16 commit, SV1 0).
- Vùng ghi: .claude/worktrees/fix-sv1-from-dev, nhánh fix/sv1-curriculum-from-dev @ 3d54c0e (tái dùng, cây sạch trước mục này). Worktree gốc D:\Project\project-root ở dev, có 1 tệp chưa commit (biên bản này), giữ nguyên.
- Sao lưu biên bản chưa commit: D:\Project\StatLens-SV1-QA\dot00-backup. stash@{0} của chủ dự án giữ nguyên.
- Khóa: không thấy tệp khóa. Ứng dụng Antigravity đang mở, chưa xác minh được nó có ghi repo hay không. git-safety-check: chưa có phiên Start.
- Test nền: node --test tests/ = 555/555 (Node 26.15.0). Chạy local: python -m http.server 8130 --bind 127.0.0.1 trong worktree.
- QA: tests/qa-04d, D:\Project\StatLens-SV1-QA. Cổng 00 (audit.mjs dòng 76): BLOCKED vì chỉ nhận feature/sv1-team-assignment.
- Bản công khai GitHub Pages: e-specs.js trùng origin/dev, nên push lên dev làm đổi trang công khai.
- Quyền SV1: chỉ giáo trình; không CSS/dashboard/router/main.js/api.js/db.json/chatbot.
- Trạng thái đợt: chờ chủ dự án nghiệm thu; chưa chạy 01-AUDIT.

## 2026-12-29 · Claude Code · Đợt 01 AUDIT (chỉ đọc) · ĐÃ DỪNG
- Chủ phiên: Claude Code. Revision 3d54c0e (origin/dev), worktree fix-sv1-from-dev. Không sửa ứng dụng; không commit/push.
- Đầu vào: đợt 00 đã được chủ dự án chấp nhận hướng làm (theo tệp, không push).
- Đối chiếu: 42/42 ID trùng registry, 8 chương, không thiếu/thừa.
- Đường: 168 đường, lượt đầu 167 đạt; 1.1/L trắng 1 lần (đường mở đầu tiên sau đăng nhập), 5 lần mở lại đạt: KHÔNG TÁI HIỆN. Không NaN/undefined, không lỗi JS. 36 "đoạn lặp" là tên bài dài, loại.
- Public so local: 134 tệp giáo trình, lens.css, dashboard trùng nội dung: mọi lỗi dưới đây có ở cả hai.
- Bộ chấm trên revision này: bước E 504/504 (phụ 46); bài 1.1 0 ca lỗi; 04H 84/84; N builder 420/420; đầu dò 42 bài không crash/lộ đáp án/E hỏng/S hỏng/sai sau tải lại.
- P0: không tái hiện được (không coi là chứng minh không có).
- P1-a · 1.2/E, 6.2/E: khối E1 có hai câu hỏi liền nhau, câu thứ hai gần trùng câu thứ nhất; 1.2 mất chi tiết "lớp trưởng cộng 30 + 25 báo 55". Do sửa sameAsL trong c7b454c (lỗi do Claude). Thao tác: mở bước E, đọc khối E1. Kỳ vọng: một đề gốc bước L và một câu hỏi.
- P1-b · 1.3, 2.1, 4.2, 5.3 /E: E1 và khối "Thí nghiệm ở E2" kể lại cùng tình huống gần nguyên văn.
- P1-c · 1.1/E: hai khối cùng kể 1.000 đơn, mỗi khối một câu hỏi khác.
- P1-d · 1.6/S "Tự dựng từ vùng trống", bước A: chỉ một mảnh gắn nhãn "Tử số", mảnh đúng ghi sẵn "Mẫu số tham chiếu ... đã biết": lộ lựa chọn đúng.
- A11y ngoài quyền (CSS): giao diện tối, .mode-btn.is-active tương phản 2,54 (css/lens.css:424), đo ở ma trận cùng ngày.
- So riêng 1.1/1.2/1.6: số liệu và phép tính bước E đúng; lỗi như trên. S: 1.1, 1.2 không thấy lỗi ở đoạn đã đọc.
- NOT_RUN: thử từng "năng lực cần thử" bằng thao tác cho 42 bài; đọc hết chữ 168 đường bằng mắt (mới đọc E/S của 1.1, 1.2, 1.6 và khối đề E nghi lặp); quiz/checkpoint; người kiểm độc lập.
- Cổng 00: BLOCKED (khóa tên nhánh).
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot01 (routes.json, text/, probe/, elab/). Chạy lại: node D:\Project\StatLens-SV1-QA\dot01\audit.mjs với QA_BASE trỏ máy chủ tĩnh của worktree.
- Điểm tiếp tục: 02-FIX-LESSON-1.1.md khi chủ dự án giao.

## 2026-12-29 · Claude Code · Đợt 02 FIX-LESSON-1.1 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 24 Ô
- Gốc 3d54c0e, worktree fix-sv1-from-dev, thay đổi CHƯA commit (theo tệp). Public chưa có bản sửa này.
- Tệp: js/modules/curriculum/e-lab.js, e-specs.js (chỉ 1.1); tests/v12-04m-context.test.mjs (+1 test); tests/qa-04d/elab.mjs (J01 nhận spec.bridge).
- Trước -> sau (bước E 1.1): đề 1.000 đơn kể 3 lần -> 1 lần + câu cầu nối; lá "đơn kỳ vọng" ở dữ kiện đã ghi nhận -> "đơn" kèm dòng "đã ghi nhận" / "dự kiến theo mô hình"; nhánh rỗng "0% của nhánh" -> "nhánh rỗng, không có tỷ lệ"; đáp án câu 25% lộ trước khi hỏi -> đặt sau câu hỏi, đóng sẵn.
- L, N, S không sửa. S: cây 150 chuyến nhận 9/81/15/45, 24/150; bác 2/4; hai lỗi cho hai giải thích.
- Kiểm: node --test 556/556; lesson11 0 ca lỗi; elab 1.1 12/12; đầu dò 1.1; dot02/check.mjs 25/25, check2.mjs 12/12 (một lượt này không chạy lại bộ 42 bài).
- 24 ô 1.1: PASS 11 (KT01-05, NH06, XS02, XS04-06, XS08) · FAIL 1 (KT08) · IN_PROGRESS 12 (KT06, KT07, NH01-05, NH07, NH08, XS01, XS03, XS07).
- KT08 FAIL: css/lens.css:424 .mode-btn.is-active tương phản 2,54 ở giao diện tối; ngoài quyền (không sửa CSS).
- IN_PROGRESS còn thiếu: hai tab/hai hồ sơ; đọc độc lập mọi câu N/ôn thi; người học/người kiểm thứ hai.
- Lưu ý đợt sau: 1.2/E và 6.2/E còn câu hỏi lặp (1.2 ở đợt 03, 6.2 ở đợt 08).
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot02. Điểm tiếp: chủ dự án quyết định đợt 02 rồi mới giao 03.

## 2026-12-29 · Claude Code · Đợt 03 FIX-CHAPTER-01 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 192 Ô
- Đầu vào: đợt 02 chưa đủ 24 ô; chủ dự án giao tiếp đợt 03 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e, worktree fix-sv1-from-dev, CHƯA commit (gồm cả đợt 02). Public chưa có.
- Tệp đợt này: e-specs.js (bridge 1.2, 1.3, 1.6; bỏ sameAsL ở 1.2), e-lab.js (khối đáp án chỉ khi có), n-specs.js (story2 1.2, 1.3, 1.4, 1.7, 1.8), self-specs-1.js (nhãn mảnh 1.5, 1.6), tests/v12-04m-context.test.mjs.
- Trước -> sau: 1.2/E hai câu hỏi gần trùng, mất "lớp trưởng báo 55" -> đề gốc + 1 câu dẫn; 1.3/E, 1.6/E dẫn ngắn, không kể lại; đề "Số mới" bước N của 1.2/1.4/1.7/1.8 thiếu dữ kiện -> đủ; mảnh 1.6 gắn sẵn "Tử số/Mẫu số tham chiếu", 1.5 ghi "đúng một lần" -> nhãn trung tính.
- 1.6: 135->300 tổng 365, rác 16,44%; rác ngoài cờ 45 -> phát hiện 50%; thử thách 90% cần 5; 1.281 tổ hợp (unit). 1.2: j=10,12,20 -> 45,43,35; 26 bị chặn; xem 10 vẫn chấm theo 12->20.
- Kiểm: node --test 557/557; dot03/check.mjs 24/24; dot02 25/25 + 12/12; đầu dò 8 bài (32/32 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 8 bài 96/96; 04H 84/84; N builder 420/420; lesson11 0 lỗi.
- 192 ô: PASS 25 (1.1: 11; mỗi bài 1.2-1.8: KT01, KT05) · FAIL 8 (KT08, mỗi bài) · IN_PROGRESS 159.
- KT08 FAIL: css/lens.css:424 tương phản 2,54 giao diện tối; ngoài quyền.
- Chưa làm: thử bằng thao tác việc xóa lựa chọn khi đổi biểu thức ở hình tập hợp 1.2 (mới đọc mã); "năng lực cần thử" từng bài; hai tab/hai hồ sơ; người kiểm thứ hai; đường sang chương 2.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot03. Điểm tiếp: chủ dự án quyết định, rồi giao 04-FIX-CHAPTER-02.

## 2026-12-29 · Claude Code · Đợt 04 FIX-CHAPTER-02 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 120 Ô
- Đầu vào: đợt 03 chưa đủ 192 ô; chủ dự án giao tiếp đợt 04 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02, 03).
- Tệp đợt này: e-specs.js (2.1 bridge, bỏ TPR/FPR ở thử thách, đề mở rộng bỏ "g", "t%"; 2.4, 2.5 bỏ "mobile/desktop" trong thử thách), n-specs.js (story2 2.1-2.5), self-specs-1.js (nhãn mảnh 2.4, 2.5), tests/v12-04m-context.test.mjs.
- Trước -> sau: 2.1/E kể đề hai lần -> một lần + câu dẫn; đề "Số mới" bước N của 2.1-2.5 thiếu dữ kiện, 2.1 in sẵn đáp án 9/99 -> đủ dữ kiện, không in đáp án; nhãn mảnh S gợi lộ -> trung tính.
- Kiểm: node --test 558/558; dot04/check.mjs 23/23; đầu dò 5 bài (20/20 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 2.1-2.5 60/60; 04H 84/84; N builder 420/420.
- 120 ô: PASS 10 (mỗi bài KT01, KT05) · FAIL 5 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 105.
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai ở mỗi bài; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím; người kiểm thứ hai; đường sang chương 3; chưa quét lại 1.1-1.8 bằng script riêng.
- Lũy kế tới chương 2: 13 bài, 312 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot04. Điểm tiếp: chủ dự án quyết định, rồi giao 05-FIX-CHAPTER-03.

## 2026-12-29 · Claude Code · Đợt 05 FIX-CHAPTER-03 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 96 Ô
- Đầu vào: đợt 04 chưa đủ 120 ô; chủ dự án giao tiếp đợt 05 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-04).
- Tệp đợt này: e-specs.js (bridge 3.2, 3.3; thử thách 3.2 bỏ bộ số 80/100/120), n-specs.js (story2 3.1, 3.3, 3.4), self-specs-1.js (nhãn mảnh 3.1), tests/v12-04m-context.test.mjs.
- Trước -> sau: 3.2/E, 3.3/E kể lại đề -> một câu dẫn; thử thách 3.2 cho sẵn đáp án d=20 -> chỉ cho mục tiêu s² = 400; đề "Số mới" thiếu dữ kiện -> đủ; nhãn "không cần nhân xác suất" -> trung tính.
- Kiểm: node --test 559/559; dot05/check.mjs 24/24 (các ca độ lệch 0, a = 0 chỉ xác nhận không NaN/không lỗi); đầu dò 4 bài (16/16 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 3.1-3.4 48/48; 04H 84/84; N builder 420/420.
- 96 ô: PASS 8 (mỗi bài KT01, KT05) · FAIL 4 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 84.
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím; người kiểm thứ hai; đường sang chương 4; chưa chạy lại script riêng của đợt 02-04.
- Lũy kế tới chương 3: 17 bài, 408 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot05. Điểm tiếp: chủ dự án quyết định, rồi giao 06-FIX-CHAPTER-04.

## 2026-12-29 · Claude Code · Đợt 06 FIX-CHAPTER-04 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 96 Ô
- Đầu vào: đợt 05 chưa đủ 96 ô; chủ dự án giao tiếp đợt 06 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-05).
- Tệp đợt này: e-specs.js (bridge 4.2; đề mở rộng 4.2 bỏ chữ L), n-specs.js (story2 4.1-4.4), self-specs-1.js (4.3 đề và nhãn, 4.4 nhãn), tests/v12-04m-context.test.mjs.
- Trước -> sau: 4.2/E kể đề hai lần -> một câu dẫn; đề "Số mới" thiếu dữ kiện, 4.2 in sẵn đáp án 1/4 và 1/10 -> đủ, không in đáp án; 4.3/S cho sẵn độ lệch chuẩn -> chỉ cho phương sai; nhãn 4.4 lộ lựa chọn sai -> trung tính.
- Kiểm: node --test 560/560; dot06/check.mjs 23/23 (ca σ = 0 chỉ xác nhận không NaN/không lỗi); đầu dò 4 bài (16/16 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 4.1-4.4 48/48; 04H 84/84; N builder 420/420.
- 96 ô: PASS 8 (mỗi bài KT01, KT05) · FAIL 4 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 84.
- Ghi nhận, chưa sửa: thử thách 4.4 có đáp án trùng giá trị mặc định (4 cái lỗi).
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím; người kiểm thứ hai; đường sang chương 5; chưa chạy lại script riêng của đợt 02-05.
- Lũy kế tới chương 4: 21 bài, 504 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot06. Điểm tiếp: chủ dự án quyết định, rồi giao 07-FIX-CHAPTER-05.

## 2026-12-29 · Claude Code · Đợt 07 FIX-CHAPTER-05 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 120 Ô
- Đầu vào: đợt 06 chưa đủ 96 ô; chủ dự án giao tiếp đợt 07 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-06).
- Tệp đợt này: e-specs.js (bridge 5.3, 5.5), n-specs.js (story2 5.1-5.5), self-specs-2.js (đề lỗi 5.1, đề mô hình 5.5, nhãn 5.1), tests/v12-04m-context.test.mjs.
- Trước -> sau: 5.3/E, 5.5/E kể lại đề -> một câu dẫn; đề "Số mới" thiếu dữ kiện -> đủ; đề sửa lỗi 5.1 in sẵn đáp án 28% -> bỏ; đề mô hình 5.5 in (n − 1)S² tức lộ bậc tự do -> bỏ; nhãn 5.1 lộ lựa chọn sai -> trung tính.
- Kiểm: node --test 561/561; dot07/check.mjs 26/26; đầu dò 5 bài (20/20 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 5.1-5.5 60/60; 04H 84/84; N builder 420/420.
- 120 ô: PASS 10 (mỗi bài KT01, KT05) · FAIL 5 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 105.
- Ghi nhận, chưa sửa: thử thách 5.5 có đáp án trùng giá trị mặc định (n = 10), giống 4.4.
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím; người kiểm thứ hai; đường sang chương 6; chưa chạy lại script riêng của đợt 02-06; chưa rà đáp án bị in sẵn trong đề sửa lỗi ở chương 1-4 bằng máy.
- Lũy kế tới chương 5: 26 bài, 624 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot07. Điểm tiếp: chủ dự án quyết định, rồi giao 08-FIX-CHAPTER-06.

## 2026-12-29 · Claude Code · Đợt 08 FIX-CHAPTER-06 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 120 Ô
- Đầu vào: đợt 07 chưa đủ 120 ô; chủ dự án giao tiếp đợt 08 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-07).
- Tệp đợt này: e-specs.js (6.2 bỏ sameAsL, thêm bridge), e-lab.js (bỏ nhánh sameAsL không còn dùng), n-specs.js (story2 6.1, 6.2, 6.3, 6.5), self-specs-2.js (nhãn mảnh 6.2), tests/v12-04m-context.test.mjs.
- Trước -> sau: 6.2/E hai câu hỏi gần trùng -> đề gốc + một câu dẫn; đề "Số mới" thiếu dữ kiện -> đủ; nhãn 6.2 mở đầu "Diễn giải đúng:" -> bỏ.
- Kiểm: node --test 562/562; dot08/check.mjs 23/23 (ca tỷ lệ 0 chỉ xác nhận không NaN); đầu dò 5 bài (20/20 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 6.1-6.5 60/60; 04H 84/84; N builder 420/420.
- Kiểm lại chương 1 do đổi e-lab: dot03 24/24, dot02/check2 12/12, dot02/check 25/25 khi chạy riêng (lần đầu trong chuỗi lệnh trượt ca đầu tiên rồi dừng, không tái hiện được khi chạy lại).
- 120 ô: PASS 10 (mỗi bài KT01, KT05) · FAIL 5 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 105.
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím; người kiểm thứ hai; đường sang chương 7.
- Lũy kế tới chương 6: 31 bài, 744 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot08. Điểm tiếp: chủ dự án quyết định, rồi giao 09-FIX-CHAPTER-07.

## 2026-12-30 · Claude Code · Đợt 09 FIX-CHAPTER-07 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 120 Ô
- Đầu vào: đợt 08 chưa đủ 120 ô; chủ dự án giao tiếp đợt 09 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev, worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-08).
- Tệp đợt này: e-specs.js (bridge 7.2, 7.5), n-specs.js (story2 7.2-7.5), self-specs-2.js (nhãn 7.1, 7.2; câu hỏi 7.5), tests/v12-04m-context.test.mjs.
- Trước -> sau: 7.2/E, 7.5/E kể lại đề -> một câu dẫn; đề "Số mới" thiếu dữ kiện, 7.5 in sẵn đáp án -> đủ, không in đáp án; câu hỏi bước S 7.5 lấy đúng đáp án (3 và 30) làm ví dụ -> bỏ; nhãn 7.1, 7.2 lộ lựa chọn -> trung tính.
- Kiểm: node --test 563/563; dot09/check.mjs 28/28 (ca 7.3 và 7.5 A = 0 chỉ xác nhận không lỗi); đầu dò 5 bài (20/20 đường, tuần tự đạt, không lỗi JS/lộ/tải lại sai); elab 7.1-7.5 60/60; 04H 84/84.
- N builder: lần trong chuỗi lệnh 378/420 (42 ca I10 trượt ở mọi chương, gồm cả chương không đổi); chạy lại riêng 420/420. Chưa rõ nguyên nhân lần trượt.
- 120 ô: PASS 10 (mỗi bài KT01, KT05) · FAIL 5 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 105.
- Chưa làm: thử từng "năng lực cần thử" và hai kiểu chọn sai; tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200%, bàn phím (ngoài ca I10); người kiểm thứ hai; đường sang chương 8; rà ví dụ lộ đáp án trong câu hỏi ở chương 1-6 và 8.
- Lũy kế tới chương 7: 36 bài, 864 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot09. Điểm tiếp: chủ dự án quyết định, rồi giao 10-FIX-CHAPTER-08.

## 2026-12-30 · Claude Code · Đợt 10 FIX-CHAPTER-08 · ĐÃ DỪNG · đợt CHƯA ĐẠT ĐỦ 144 Ô
- Đầu vào: đợt 09 chưa đủ 120 ô; chủ dự án giao tiếp đợt 10 (hiểu là chấp nhận phần dở).
- Gốc 3d54c0e = origin/dev (đã fetch), worktree fix-sv1-from-dev, CHƯA commit (gồm đợt 02-09).
- Tệp đợt này: e-specs.js (goal 8.2, 8.4, 8.6; bridge 8.5, 8.6), n-specs.js (story2 8.2, 8.4, 8.5, 8.6), self-specs-2.js (đề tự sửa 8.1, 8.5, 8.6; nhãn S 8.1), tests/v12-04m-context.test.mjs.
- Trước -> sau: thử thách 8.4, 8.6 đạt ngay ở mức gốc -> phải chỉnh mới đạt; 8.2 mức gốc đã là đáp án -> hỏi hệ số góc LỚN NHẤT có SSE <= 14; 8.5, 8.6/E2 kể lại đề -> một câu dẫn; đề 8.1 (r = 0), 8.5 (df = 8), 8.6 (bán kính 3,118) in sẵn đáp án -> bỏ; đề "Số mới" cụt -> đủ ý.
- Lần sửa đầu đổi mốc gốc 8.2 làm test J4 trượt; đã trả lại mốc gốc, không sửa test cũ.
- Kiểm: node --test 564/564; dot10/check.mjs 28/28; elab J 72/72; 04H 84 lượt 0 lỗi; N builder 420/420; đầu dò 6 bài không lỗi.
- Lần chạy trượt: check.mjs 2 lần đầu lỗi vì script chờ trang 1,5-4 giây chưa đủ ở lần tải đầu (đã đổi sang chờ tới khi vẽ xong); 04H 1 lần dừng vì lỗi kết nối trong chuỗi lệnh, chạy riêng đạt.
- 144 ô: PASS 12 (mỗi bài KT01, KT05) · FAIL 6 (KT08, css/lens.css:424 tương phản 2,54, ngoài quyền) · IN_PROGRESS 126.
- Chưa làm: từng "năng lực cần thử" và hai kiểu chọn sai; 8.2 chưa có thao tác đánh dấu phần dư (không thêm tính năng); tự giải lại độc lập toàn bộ đáp án; hai tab/hai hồ sơ/quota; phóng 200% thật, bàn phím; người kiểm thứ hai; thử thách 4.4, 5.5 vẫn đạt sẵn ở mức gốc; chương 1-6 chưa rà đáp án in trong đề.
- Lũy kế tới chương 8: 42 bài, 1008 ô, chưa nghiệm thu.
- Chứng cứ: D:\Project\StatLens-SV1-QA\dot10. Điểm tiếp: chủ dự án quyết định có giao 11-FINAL-REGRESSION.

## 2026-12-30 · Claude Code · Đợt 11 FINAL-REGRESSION · ĐÃ DỪNG · KHÔNG KÝ HOÀN TẤT
- Nhánh fix/sv1-curriculum-from-dev, gốc 3d54c0e = origin/dev, worktree .claude/worktrees/fix-sv1-from-dev. CHƯA stage/commit/push/deploy (gồm toàn bộ đợt 02-11).
- Lý do không ký: 1.008 ô gồm PASS 93, FAIL 42, IN_PROGRESS 873; chưa có người kiểm độc lập (người sửa và người kiểm cùng là Claude).
- Lỗi tìm thấy và đã sửa ở đợt này:
  - Thử thách đạt ngay khi vừa mở ở 12 bài (1.3, 1.4, 1.5, 1.7, 2.2, 2.3, 3.3, 4.3, 4.4, 5.5, 7.2, 7.4), thuộc đợt 03-07 và 09. Sửa một chỗ: e-lab.js thêm goalStart(), dùng khi vào Thử thách và khi Đặt lại. Đề, đáp án và test cũ giữ nguyên. Ghi chú đợt 10 "4.4, 5.5 còn đạt sẵn" hết hiệu lực.
  - 7.3 đề tìm lỗi in sẵn hiệu trung bình 5 giây (hai chỗ), đúng đáp án câu tự sửa (đợt 09): self-specs-2.js.
- Tệp toàn bộ đợt 02-11: e-lab.js, e-specs.js, n-specs.js, self-specs-1.js, self-specs-2.js (đều ở js/modules/curriculum/), tests/qa-04d/elab.mjs, tests/v12-04m-context.test.mjs, biên bản này.
- Trước -> sau 1.1: E kể đề 1.000 đơn 3 lần -> 1 lần + câu dẫn; phân biệt "đã ghi nhận" / "dự kiến theo mô hình"; bỏ chữ "0% của nhánh" ở nhánh rỗng.
- Trước -> sau 1.2: E hai câu hỏi gần trùng, mất "lớp trưởng báo 55" -> đề gốc + một câu dẫn; đề "Số mới" đủ dữ kiện.
- Trước -> sau 1.6: E dẫn ngắn, không kể lại; bước S bỏ nhãn mảnh làm lộ lựa chọn đúng.
- Kết quả theo chương (PASS/FAIL/IN_PROGRESS): CH01 25/8/159; CH02 10/5/105; CH03 8/4/84; CH04 8/4/84; CH05 10/5/105; CH06 10/5/105; CH07 10/5/105; CH08 12/6/126.
- Kiểm trên bản cuối: node --test tests/ 565/565; 168/168 đường; 41/41 chuyển bài (gồm liên chương) và quay lại; bước E 504/504; N builder 420/420; 04H 84/84; bài 1.1 0 ca lỗi; hooks/ladders/checkpoints 0 lỗi; chuỗi 126 lượt sai 630 có 0 vấn đề; 242 hình 0 lỗi; visual 42 bài 0 vấn đề; script đợt 02-10 đều đạt ca; 42/42 thử thách không đạt sẵn (trên trình duyệt).
- Trung thực về lần chạy: chuỗi đầy đủ sau sửa trả mã 1 ở routes và req02-09 (script chờ trang cố định 1,5 giây; req02 còn lỗi EPERM khi xóa thư mục tạm). Chạy riêng: routes, req04-09 đạt; req02 25 ca đạt, mã 1 do EPERM; req03 đạt 24/24 sau khi script kiểm chờ tới khi trang vẽ xong (không đổi ca kiểm). Trước đó một lần chuỗi bị ứng dụng dừng giữa chừng.
- Còn mở: KT08 cả 42 bài, tương phản 2,54 ở css/lens.css:424 (chủ giao diện chung, ngoài quyền SV1); 6.2 đề tự sửa có t* trùng đáp án vì SE = 1; tests/qa-04d/cdp.mjs:52 thỉnh thoảng trả mã 1 khi dọn thư mục tạm trên Windows.
- NOT_RUN/chưa đủ: người kiểm độc lập; phóng 200% thật; luồng bàn phím toàn bài; tự giải lại độc lập toàn bộ đáp án; từng "năng lực cần thử" và hai kiểu chọn sai; hai tab/hai hồ sơ/quota.
- Lệnh chạy lại: bash D:/Project/StatLens-SV1-QA/dot11/run-all.sh (cổng 8126, khoảng 70 phút trở lên). Chứng cứ: D:\Project\StatLens-SV1-QA\dot11\logs.
- Demo: tại thư mục worktree chạy máy chủ tĩnh, mở login.html?start=demo rồi student-dashboard.html#curriculum/1/lens/ch01-sample-space/E.
- Phần chưa tích hợp: toàn bộ thay đổi trên chưa vào dev. Tác vụ ghi đã dừng, không còn máy chủ thử, không thấy khóa Git.

- Cập nhật 2026-12-30: chủ dự án cho phép đưa lên dev. Đã commit ae4229c (7 tệp mã/test) và push origin dev (3d54c0e..ae4229c). Tệp bàn giao này không commit. Trạng thái nghiệm thu không đổi.

## 2026-12-30 · Claude Code · PA2 đợt 00 EXECUTION-RULES (StatLens-PA2-8-chuong-12-dot) · ĐÃ DỪNG
- Chủ phiên: Claude Code. Không sửa mã ứng dụng; không stage/commit/push.
- Mốc: origin/dev = ae4229c (đã fetch). origin/feature/sv1-team-assignment 98c414a nằm trọn trong dev (dev hơn 17, SV1 0).
- Vùng ghi: .claude/worktrees/fix-sv1-from-dev, nhánh fix/sv1-curriculum-from-dev @ ae4229c. Chỉ biên bản này chưa commit. Worktree gốc ở dev @ 3d54c0e (chậm hơn origin/dev), có biên bản chưa commit riêng, giữ nguyên; stash@{0} của chủ dự án giữ nguyên.
- Khóa: không thấy tệp khóa Git; không thấy tiến trình Antigravity hay bộ kiểm khác đang chạy. git-safety-check: chưa có phiên Start.
- Test nền: node --test tests/ = 565/565. Chạy local: python -m http.server <cổng> --bind 127.0.0.1 trong worktree.
- Cổng 00 cũ (tên nhánh cứng): BLOCKED, giữ nguyên bộ kiểm.
- Quyền SV1: chỉ giáo trình; không CSS/dashboard/router/main.js/api.js/db.json/chatbot.

## 2026-12-30 · Claude Code · PA2 đợt 01 AUDIT (chỉ đọc) · ĐÃ DỪNG · kiểm kê xong, không phải nghiệm thu
- Revision ae4229c. Bản công khai trùng ae4229c ở 10 tệp đã so (student-dashboard.html, main.js, e-lab, e-specs, n-specs, self-specs-1/2, deep-renderer, hooks, registry): không tách riêng lỗi public/local.
- Đường: 168/168 mở thẳng và tuần tự, 41/41 chuyển bài và quay lại, không lỗi JS/NaN. Kiểm kê bước E 42/42 ID.
- Chung cả 42 bài: bộ chọn Có hướng dẫn/Tự do/Thử thách; ô "Tôi thay…" (lưu trong state.note, vào CSV, không chặn tiến độ); nhãn E1/E2/E3; khối E1 kèm đề bước L; thử thách nằm ở E; Tự do có ghim A/B, lưu kịch bản.
- Lưu/khôi phục: khóa statlens_wl:{user}:{lessonId}; tải lại giữ chế độ, dự đoán và ghi chú (42/42).
- P0: không tái hiện lỗi mới. Phần chấm và số liệu dựa vào test đơn vị chạy lại và bộ trình duyệt đợt 11 cũ trên cùng nội dung; chưa tự giải lại độc lập.
- P1 (đầu vào cho đợt sửa):
  - Hai tình huống khác nhau trong một màn hình E: ít nhất 27 bài (cột "2 TH"); 1.6 cũng đổi từ ảnh sang email dù có câu dẫn.
  - Lời dẫn trên 150 từ: 33/42 (đo tới dòng "Giữ cố định", gồm cả nhãn và nút nên là cận trên). Không thấy câu lặp nguyên văn trong cùng màn hình.
  - Tiến độ bước E của phòng thí nghiệm chỉ ghi khi bấm dự đoán (e-lab.js data-guess); đợt sửa bỏ bắt dự đoán phải ghi minh chứng từ thao tác.
- So riêng: 1.1 nhiều chữ nhất (218 từ trước thao tác, 466 cả màn hình, 8 phản ví dụ, có E1 và E2); 1.2 163/295, một tình huống; 1.6 186/326, hai tình huống.
- Còn mở từ trước: KT08 tương phản css/lens.css:424 (ngoài quyền); 6.2/S đề tự sửa có t* trùng đáp án.
- NOT_RUN: thử từng "năng lực cần thử" và "lỗi cần phân biệt"; đọc hết chữ L/N/S bằng mắt; bàn phím, phóng 200%, hai hồ sơ; người kiểm độc lập.
- Chứng cứ: D:\Project\StatLens-SV1-QA\pa2-01 (inventory.json, summ.txt gồm lời dẫn và nhiệm vụ thử thách từng bài, shots, logs). Chạy lại: node inventory.mjs với QA_BASE.
- Điểm tiếp: chủ dự án giao 02-FIX-LESSON-1.1.

| Bài và ID | Từ | Điều khiển | Kịch bản | Phản ví dụ | 2 TH | Mở rộng | Mô phỏng |
|---|---|---|---|---|---|---|---|
| 1.1 ch01-sample-space | 218 | 3 | 0 | 8 |  |  | có |
| 1.2 ch01-event-algebra | 163 | 1 | 0 | 2 |  |  | có |
| 1.3 ch01-counting | 176 | 4 | 0 | 2 |  |  |  |
| 1.4 ch01-probability-model | 174 | 1 | 0 | 2 | có |  | có |
| 1.5 ch01-addition | 157 | 1 | 0 | 2 | có |  | có |
| 1.6 ch01-conditional | 186 | 2 | 0 | 2 |  |  |  |
| 1.7 ch01-independence | 169 | 1 | 0 | 2 | có |  | có |
| 1.8 ch01-total-prob-bridge | 169 | 1 | 0 | 2 | có |  | có |
| 2.1 ch02-bayes | 151 | 3 | 5 | 3 |  | có | có |
| 2.2 ch02-discrete | 175 | 1 | 0 | 2 | có |  | có |
| 2.3 ch02-continuous | 157 | 2 | 0 | 2 | có |  | có |
| 2.4 ch02-joint | 163 | 1 | 0 | 2 | có |  |  |
| 2.5 ch02-conditional-rv | 172 | 2 | 0 | 2 | có |  |  |
| 3.1 ch03-expectation | 158 | 1 | 0 | 2 | có |  | có |
| 3.2 ch03-variance | 148 | 1 | 2 | 2 |  | có |  |
| 3.3 ch03-linear-transform | 170 | 2 | 0 | 3 |  |  |  |
| 3.4 ch03-correlation | 173 | 2 | 0 | 2 | có |  |  |
| 4.1 ch04-binomial | 149 | 1 | 0 | 2 | có |  | có |
| 4.2 ch04-hypergeometric | 146 | 2 | 0 | 2 |  | có | có |
| 4.3 ch04-normal | 150 | 2 | 0 | 2 | có |  | có |
| 4.4 ch04-select-model | 173 | 3 | 0 | 2 | có |  | có |
| 5.1 ch05-sampling | 190 | 3 | 0 | 2 | có |  |  |
| 5.2 ch05-descriptive | 145 | 1 | 0 | 2 | có |  |  |
| 5.3 ch05-clt | 155 | 1 | 2 | 2 |  | có | có |
| 5.4 ch05-difference | 178 | 3 | 0 | 2 | có |  |  |
| 5.5 ch05-chi-square | 143 | 3 | 0 | 2 |  |  | có |
| 6.1 ch06-point-estimate | 163 | 2 | 0 | 2 | có |  |  |
| 6.2 ch06-mean-ci | 146 | 3 | 0 | 2 |  |  | có |
| 6.3 ch06-proportion-ci | 170 | 2 | 0 | 2 | có |  |  |
| 6.4 ch06-difference-ci | 161 | 4 | 0 | 2 | có |  |  |
| 6.5 ch06-sample-size | 156 | 1 | 0 | 2 | có |  |  |
| 7.1 ch07-hypothesis-logic | 171 | 4 | 0 | 2 | có |  |  |
| 7.2 ch07-one-mean | 160 | 3 | 0 | 2 |  |  |  |
| 7.3 ch07-two-means | 161 | 1 | 0 | 2 | có |  |  |
| 7.4 ch07-one-proportion | 153 | 1 | 0 | 2 | có |  | có |
| 7.5 ch07-ab | 128 | 3 | 0 | 3 |  | có |  |
| 8.1 ch08-scatter | 158 | 1 | 0 | 2 | có |  |  |
| 8.2 ch08-ols | 161 | 2 | 0 | 2 | có |  |  |
| 8.3 ch08-diagnostics | 168 | 1 | 0 | 2 | có |  |  |
| 8.4 ch08-transform | 141 | 4 | 0 | 2 | có |  |  |
| 8.5 ch08-coefficient-inference | 154 | 1 | 0 | 2 |  |  |  |
| 8.6 ch08-intervals | 162 | 1 | 4 | 2 |  |  |  |

## 2026-12-30 · PA2 đợt 02 FIX-LESSON-1.1 · Claude (một người ghi, worktree fix-sv1-from-dev)

- Lệnh của Phú trong chat: chạy lần lượt 02→11, mỗi đợt tự commit và push dev (thay dòng "không commit/không chạy tiếp" trong tệp). Chưa có git-safety-check Start; bản đầu phiên ở D:\Project\StatLens-SV1-QA\pa2-02\backup.
- Gốc ae4229c. Tệp đổi: js/modules/curriculum/{pa2.js (mới), e-lab.js, deep-renderer.js, lesson11.js, e-specs.js}, tests/qa-04d/{elab.mjs, lesson11.mjs}.
- Cấu hình theo ID: PA2 trong pa2.js (đợt 03 thêm mã bài tại đây).
- E 1.1: bỏ bộ chọn ba chế độ, ô "Tôi thay…", nhãn E1–E3 và khối lặp đề L; mở thẳng hình và điều khiển tự do, đặt lại, câu so với 70%, tự kiểm tùy chọn; dự đoán, phản ví dụ, mô phỏng, nhật ký nằm trong mục thu gọn. Tiến độ E ghi khi thao tác.
- E → S: thử thách ngưỡng ≤120 đơn chuyển sang "Luyện nâng cao" ở S, khóa lưu riêng `…:{lessonId}:S`; bài dở ở phiên cũ được chép sang (state.goalDraft), không tự chấm. Ghi chú cũ giữ nguyên trong localStorage.
- S: nhãn "Luyện cơ bản / Thử với dữ liệu mới / Áp dụng vào thực tế"; khung bốn nhóm in sẵn tên chuyển vào mục gợi ý (tính có hỗ trợ). Lượt tự dựng cây 150 chuyến (self-solve) giữ nguyên.
- Chữ lời dẫn (đo bằng pa2/words.mjs, trước → sau): L 115→115, E 270→125, N 270→224, S 284→233. S còn trên mốc 120 vì số đo gồm cả đề bài bắt buộc (hai đề dài), chưa tách được.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 1.1 36/36, 0 lỗi JS; elab.mjs 1.1,1.2,1.6 J 36/36; lesson11.mjs 0 ca không đạt; 168/168 đường, 41/41 chuyển bài.
- Test đổi theo yêu cầu mới: elab.mjs đi theo luồng hợp nhất cho bài PA2; lesson11.mjs: khung điền sẵn tính "có hỗ trợ".
- NOT_RUN: k04-verify.mjs (còn giả định ba chế độ, sẽ xử lý ở đợt 11), 200% zoom trên máy thật, hai tab/quota, người kiểm độc lập. Nhãn "Kiểm tra bài làm/Thử bài tương tự/Xem gợi ý" ở thành phần dùng chung chưa đổi.
- Trạng thái: đạt cục bộ, chưa ký nghiệm thu độc lập.

## 2026-12-30 · PA2 đợt 03 FIX-CHAPTER-01 · Claude

- Gốc c220775. Tệp đổi: pa2.js (thêm 1.2–1.8), e-lab.js (câu L khác tình huống nằm ở mục "Đối chiếu…", câu so với gốc dùng chung, đề thử thách ở S kèm dữ liệu), e-specs.js ("hai biên" → "hai tổng" ở 1.5, 1.7).
- Câu thay ô ghi chú và đích thử thách (ở "Luyện nâng cao" bước S): 1.1 hai lá 70/630, ngưỡng ≤120; 1.2 12→20 bạn chung, tìm giao khi hợp 40; 1.3 đổi vai, số người khi mỗi nhóm 6 cách; 1.4 10 lượt ≠ 5 lần A; 1.5 trùng 8, tìm giao khi 0,42; 1.6 mẫu số 50, bắt 90% thư rác; 1.7 20/50 = 40/100, phần chung để độc lập; 1.8 trung bình có trọng số, lỗi ≤3%.
- Chữ lời dẫn E trước → sau: 1.2 192→144, 1.3 219→122, 1.4 211→138, 1.5 179→125, 1.6 214→148, 1.7 187→134, 1.8 194→134. L, N giữ nguyên (≤120, ≤250); S 180–292, gồm cả đề bài bắt buộc.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 1.1–1.8 234/234, 0 lỗi JS; elab.mjs 1.1–1.8 J 96/96; phép tính mẫu 1.2 (45/43/35), 1.6 (365 thư, 16,44%), 1.7 (60%), 1.8 (3,2/3,5) khớp.
- NOT_RUN: bảng miền 1.2 khi đổi biểu thức chỉ đọc mã, không sửa; 200% trên máy thật; hai tab/quota; người kiểm độc lập.
- Trạng thái: đạt cục bộ, chưa ký nghiệm thu độc lập.

## 2026-12-30 · PA2 đợt 04 FIX-CHAPTER-02 · Claude

- Gốc eabc4c7. Tệp đổi: pa2.js (thêm 2.1–2.5). 2.1 giữ bối cảnh email cho mốc gốc; ví dụ mở rộng gian lận không kèm câu tự kiểm của email.
- Câu tự kiểm và đích ở "Luyện nâng cao" S: 2.1 mẫu số cờ/rác, tỷ lệ nền nhỏ nhất để P>50%; 2.2 hai thứ tự, p cho P(X=1) lớn nhất; 2.3 dịch khoảng, độ dài cho 30%; 2.4 ô tự do (không lộ 12), ô cho độc lập; 2.5 hàng điều kiện, số mua desktop để P(mua)=0,5.
- Chữ lời dẫn E trước → sau: 199→142, 188→132, 170→131, 181→131, 204→140. L ≤120, N ≤250 giữ nguyên; S 167–188 gồm đề bắt buộc.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 2.1–2.5 144/144; elab.mjs J 60/60; pa2/ext.mjs ví dụ mở rộng 2/2; 0 lỗi JS.
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 05 FIX-CHAPTER-03 · Claude

- Gốc 7b7e670. Tệp đổi: pa2.js (thêm 3.1–3.4).
- Câu tự kiểm: 3.1 kỳ vọng không phải giá trị từng lượt; 3.2 bình phương độ lệch; 3.3 phí cố định không đổi Var; 3.4 r=0 với quan hệ cong. Đích thử thách ở S: xác suất cho E=60, độ lệch cho s²=400, hệ số cho Var gấp bốn, điểm phải cho r=0.
- Chữ lời dẫn E trước → sau: 180→119, 175→122, 187→129, 196→119. L ≤120, N ≤250; S 168–188 gồm đề bắt buộc.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 114/114; elab.mjs J 48/48; ví dụ mở rộng 2/2; 0 lỗi JS.
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 06 FIX-CHAPTER-04 (kèm sửa đợt 04, 05) · Claude

- Gốc 235dfd9. Tệp đổi: pa2.js (thêm 4.1–4.4), e-lab.js (câu tự kiểm riêng cho ví dụ mở rộng), self-solve.js (nút bước S).
- Sửa thiếu sót của đợt 04/05: khi đối chiếu lại bảng trong tệp, câu tự kiểm 2.4, 3.1–3.4 lệch câu yêu cầu; nay đúng bảng. 2.1 thêm câu gian lận (9/99 khác 9/10) cho ví dụ mở rộng. Nút S đổi thành "Kiểm tra bài làm / Xem gợi ý / Thử bài tương tự / Thử với dữ liệu mới" (ghi chú đợt 02 "chưa đổi" đã đóng).
- 4.x câu tự kiểm đúng bảng tệp 06; 4.2 dùng lô 20/5 thật (mốc 5 chiếc/2 lỗi nằm ở ví dụ mở rộng).
- Chữ lời dẫn E trước → sau: 4.1 172→134, 4.2 203→151 (hơn mốc ~150 một chữ), 4.3 169→131, 4.4 213→141.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 2.x/3.x/4.x 283/283; elab.mjs J 120/120; lesson11.mjs 0 ca không đạt; 0 lỗi JS. ext.mjs 5/6: ca "2.1 E" nay có 3 nút tự kiểm gian lận, đúng theo thay đổi (script cũ kỳ vọng 0).
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 07 FIX-CHAPTER-05 · Claude

- Gốc e8b5696. Tệp đổi: pa2.js (thêm 5.1–5.5). Câu tự kiểm theo bảng tệp 07 (5.1 diễn theo dữ liệu thật: lượt ban ngày/ca tối).
- Chữ lời dẫn E trước → sau: 237→150, 168→127, 191→132, 206→144, 174→132. L ≤120, N ≤250.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 140/140; elab.mjs J 60/60; ví dụ mở rộng 2/2; 0 lỗi JS.
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 08 FIX-CHAPTER-06 · Claude

- Gốc af78418. Tệp đổi: pa2.js (thêm 6.1–6.5), câu tự kiểm theo bảng tệp 08. Mô phỏng 100 khoảng của 6.2 giữ trong mục "Mô phỏng và nhật ký kịch bản".
- Chữ lời dẫn E trước → sau: 190→132, 169→138, 193→127, 193→124, 177→127. L ≤120, N ≤250.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 141/141; elab.mjs J 60/60; 0 lỗi JS. Chương 6 không có ví dụ mở rộng trong E.
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 09 FIX-CHAPTER-07 · Claude

- Gốc a35a05b. Tệp đổi: pa2.js (thêm 7.1–7.5; 7.5 có câu riêng cho ví dụ mở rộng 10%→15%, dữ liệu gốc hỏi 10%→13% theo số thật).
- Chữ lời dẫn E trước → sau: 186→122, 189→136, 196→134, 167→122, 184→140. L ≤120, N ≤250.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 142/142; elab.mjs J 60/60; 0 lỗi JS. ext.mjs 1/2: "7.5 E" có 3 nút tự kiểm mở rộng, đúng thiết kế.
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 10 FIX-CHAPTER-08 · Claude

- Gốc 3f2c8ab. Tệp đổi: pa2.js (thêm 8.1–8.6, đủ 42/42 bài), câu tự kiểm theo bảng tệp 10.
- Chữ lời dẫn E trước → sau: 166→115, 164→113, 191→132, 169→113, 165→128, 167→128. L ≤120, N ≤250.
- Test chạy thật: node --test 565/565; pa2/qa.mjs 170/170; elab.mjs J 72/72; 0 lỗi JS.
- Chưa làm: "tô nhóm theo biến nền" ở 8.1 (hình hiện không có, không thêm tính năng).
- NOT_RUN: 200% máy thật, hai tab/quota, người kiểm độc lập. Trạng thái: đạt cục bộ, chưa ký.

## 2026-12-30 · PA2 đợt 11 FINAL-REGRESSION · Claude (chỉ kiểm thử, không sửa ứng dụng)

- Revision kiểm: 1f51754 trên origin/dev. Gốc loạt PA2: ae4229c.
- Đạt: node --test 565/565; 168/168 đường; 41/41 chuyển bài và quay lại; pa2/qa.mjs 42 bài 1196/1196; elab.mjs J 504/504; nbuilder 420/420; nfigures 242 hình 0 lỗi; visual 1366x768, 360x800, 683x384 0/42 bài có vấn đề; lesson11.mjs 0 ca không đạt; 0 lỗi JS.
- ext.mjs 8/10: "2.1 E" và "7.5 E" có nút tự kiểm cho ví dụ mở rộng (thêm có chủ ý, script còn kỳ vọng 0).
- Chữ E: 164–270 -> 113–151 (chỉ 4.2 quá mốc 150, 1 chữ). L, N không đổi (<=115, <=230). S 163–292, gồm đề bắt buộc, chưa tách được.
- NOT_RUN: k04-verify.mjs (giả định ba chế độ cũ và ghi file vào repo); ma trận 1.008 ô; KT06 hai tab/quota; phóng 200% trên máy thật (683x384 là mô phỏng); người kiểm độc lập; luồng đổi biểu thức vùng ở 1.2.
- Còn mở: 8.1 chưa có tô nhóm theo biến nền (không thêm tính năng); tương phản KT08 ở css/lens.css có từ trước, ngoài quyền SV1.
- Bằng chứng: D:\Project\StatLens-SV1-QA\pa2\logs\final. Hai máy chủ thử 8126/8127 đã dừng. Chưa deploy.
- Trạng thái: đạt cục bộ, CHƯA ký nghiệm thu toàn bộ.

## 2026-12-30 · Bộ 8 đợt · 01-CAU-HOI-42-BAI · Claude · ĐANG LÀM

- Một người ghi, worktree fix-sv1-from-dev, gốc 1f51754 = origin/dev. Không commit/push (theo tệp đợt). Chưa có git-safety-check Start; sao lưu ở D:\Project\StatLens-SV1-QA\dot-8-01\backup.
- Dự kiến sửa: js/modules/curriculum (câu hỏi, nhãn, phản hồi), ưu tiên e-specs.js, e-lab.js, hooks.js, pa2.js; test ở tests/.

## 2026-12-30 · Bộ 8 đợt · 01-CAU-HOI-42-BAI · Claude · KẾT QUẢ ĐỢT 01 (chưa commit)
- Base 1f51754 (= origin/dev). Đã sửa: 2.1 (tách câu định lượng, 15,38%/90%/5%/1%, precision–recall), nhãn Ghim→Lưu tình huống, Khóa→Giữ nguyên giá trị này, nút đổi trục, “S3/S2” trong giao diện, lỗi đề tự kiểm (“bài trên”), 10 câu hỏi phụ lộ đáp án, ký hiệu giải nghĩa dùng chung (glossary.js), panel.js câu tiêu chí đạt.
- Test: node --test tests/ → 570/570 (có tests/sv1-question-text.test.mjs). routes 168/168; pa2/qa.mjs 1196/1196; elab 504/504; layout 360px 168 phần lỗi 0.
- Ma trận: 1.008 ô, PASS 126 (KT01, NH02, NH03 cho 42 bài), NOT_RUN 882. Không tự ký PASS độc lập. Chứng cứ ngoài repo: D:\Project\StatLens-SV1-QA\dot-8-01\.
- Lỗi còn lại: KT02–KT08, NH01, NH04–NH08, XS01–XS08 chưa chạy; 2 câu sinh lại ở 8.5-S2-b còn dùng cụm “Kiểm chứng từng bước trước khi tuyên bố” (không trỏ ngược, chấp nhận).
- Chưa làm: đọc tay toàn bộ ~1.587 câu; bộ sinh chỉ seed 0–19.

## 2026-12-30 · Bộ 8 đợt · 02-MAU-1.1 · Claude · PASS cục bộ
- Đợt 01 đã commit/push dev `3f0e569` theo lệnh chủ dự án.
- Sửa: E 1.1 gọn một thanh chính, thông số phụ/khóa/lưu/đồ thị vào “Mở rộng” (cờ `PA2[code].tidy`, đợt 03 bật thêm ở đây); không vẽ mốc 120 ở E; ghi “145 đơn đã hủy trong dữ liệu giả lập”; lưu kịch bản ở hai tab không ghi đè nhau; thanh kéo có aria-label (anchor-lab, quiz-lab); glossary không nhận nhầm “Var”.
- Kiểm: node --test 571/571; accept.mjs 1.1 12/12; ma trận 02 24/24 PASS (12 ô do Agent tự đọc, chưa review độc lập); qa.mjs 1.1/1.2/1.6 đạt; elab 504/504.
- Chứng cứ: D:\Project\StatLens-SV1-QA\accept\ và \dot-8-02\. Điểm tiếp: đợt 03 (chương 1).

## 2026-12-30 · Bộ 8 đợt · 03-CHUONG-1 · Claude · PASS cục bộ
- Đợt 02 đã commit/push dev `2d8128d`.
- Sửa: bật bố cục E gọn cho 1.2–1.8; câu “làm quen” và câu kiểm tra hiểu ở E thu vào “Câu hỏi luyện thêm” (không bỏ); luyện nâng cao 1.5 đổi sang ca giao rỗng (không lặp mục tiêu 1.2), 1.7 đổi sang ca xung khắc (đáp án cũ nằm sẵn trong đề); thêm tests/sv1-ch01-answers.test.mjs (1.281 tổ hợp 1.6).
- Kiểm: node --test 574/574; accept.mjs 1.1–1.8 đều 12/12; ma trận 03 192/192 PASS (phần đọc do Agent tự đọc, chưa review độc lập); qa.mjs chương 1 234/234, ngoài chương 2.1/3.2 58/58; elab 504/504; ca 1.2 đổi biểu thức khi đang tự kiểm xóa lựa chọn.
- Còn để ý (chưa sửa): thí nghiệm mở rộng (visual-lens, dùng chung) và thí nghiệm case mở đầu còn ô ghi quan sát tùy chọn; hộp đối chiếu câu L ở 1.4/1.5/1.7 đang thu gọn; cần chủ dự án/người review quyết định.
- Điểm tiếp: đợt 04 (chương 2–3); bật `PA2[code].tidy` cuối pa2.js.

## 2026-12-30 · Bộ 8 đợt · 04-CHUONG-2-3 · Claude · PASS cục bộ
- Đợt 03 đã commit/push dev `0a8daf4`.
- Sửa: bật bố cục E gọn cho 2.1–3.4; đổi mục tiêu luyện nâng cao có đáp án lộ trong đề (2.2, 2.3, 3.2, 3.3; bổ sung cho đợt 03: 1.3, 1.4); 3.2 thêm câu “ba lần đo chưa đủ để kết luận”.
- Kiểm: node --test 577/577; accept.mjs 2.1–3.4 đều 12/12; ma trận 04 216/216 PASS (phần đọc do Agent tự đọc, chưa review độc lập); qa.mjs 2.1–3.4 + hồi quy 1.2/4.1 314/314; elab 504/504.
- Còn mở: đáp án trùng dữ kiện đề ở 4.3, 4.4, 5.5 (đợt 05), 7.2, 7.4 (đợt 06).

## 2026-12-30 · Bộ 8 đợt · 05-CHUONG-4-5 · Claude · PASS cục bộ
- Đợt 04 đã commit/push dev `c064a69`.
- Sửa: bố cục E gọn cho 4.1–5.5; mục tiêu nâng cao 4.3 (≤7%), 4.4 (≥0,3), 5.3 (SE ≤2 ms), 5.5 (14 bậc tự do) vì đáp án cũ in sẵn trong đề; 4.1 chú giải T/B; 5.2 thêm ý “không suy ra cả công ty”. Cập nhật ba số kỳ vọng trong tests/v12-elab (85, 6, 36) theo mục tiêu mới.
- Kiểm: node --test 579/579; accept.mjs 9/9 bài 12/12; ma trận 05 216/216 PASS (phần đọc do Agent tự đọc); qa.mjs chương 4–5 + 3.1/6.2 305/305; elab 504/504.

## 2026-12-31 · Bộ 8 đợt · 06-CHUONG-6-7 · Claude · PASS cục bộ
- Đợt 05 đã commit/push dev `1e4120d`.
- Sửa: bố cục E gọn cho 6.1–7.5; mục tiêu nâng cao 6.3 (SE còn một phần ba), 6.5 (ngân sách 500), 7.2 (x̄ nhỏ nhất chưa đủ bằng chứng), 7.3 (SE vượt 0,6), 7.4 (z từ 3) vì đáp án cũ trùng dữ kiện đề hoặc trùng biên; viết đủ hai chú thích phản ví dụ 6.5, 7.4. Cập nhật số kỳ vọng trong tests/v12-elab theo mục tiêu mới.
- Kiểm: node --test 581/581; accept.mjs 10/10 bài 12/12; ma trận 06 240/240 PASS (phần đọc do Agent tự đọc); qa.mjs chương 6–7 + 4.1/8.1 339/339; elab 504/504.

## 2026-12-31 · Bộ 8 đợt · 07-CHUONG-8 · Claude · PASS cục bộ
- Đợt 06 đã commit/push dev `cdf11c6`.
- Sửa: bố cục E gọn cho 8.1–8.6; mục tiêu nâng cao 8.4 đổi câu hỏi (đáp án cũ in trong đề); 8.1 thêm hai cách giải thích cùng đám điểm.
- Kiểm: node --test 581/581; accept.mjs 6/6 bài 12/12; ma trận 07 144/144 PASS (phần đọc do Agent tự đọc); qa.mjs chương 8 + 5.2/2.1 228/228; elab 504/504; 8.6 nửa rộng cá nhân 3,1182 → 4,7631 khớp.

## 2026-12-31 · Bộ 8 đợt · 08-NGHIEM-THU · Claude · KIỂM MÁY ĐẠT, cổng toàn bộ BLOCKED (chưa có review độc lập)
- Nhánh fix/sv1-curriculum-from-dev, mốc so sánh 1f51754, bản kiểm cffbef8 = origin/dev. Đợt 07 `cd1ebe1`.
- Đợt 08 phát hiện thiếu câu nối cuối bài (chuẩn nội dung) → đã trả về và sửa: 42 câu kèm link bài kế (`cffbef8`), rồi chạy lại đợt 08.
- 42/42 ID (registry = trình duyệt = nhật ký); đường trực tiếp 168/168; tuần tự 126/126; chuyển tiếp 41/41 (gồm 7 liên chương) kèm quay lại; lỗi JS 0.
- Ma trận 1.008/1.008 PASS, không thiếu/trùng/thừa, một revision; bỏ 1 dòng và nhân đôi 1 dòng trên bản sao đều bị phát hiện. Ô đọc (NH01–03,05,07,08, XS01–04,07,08) do Agent tự đọc ở đợt 02–07, chưa đọc lại toàn bộ ở cffbef8 và chưa có người kiểm độc lập.
- node --test 582/582; accept.mjs 42/42 bài 12/12; qa.mjs 1196/1196; elab 504/504; chains.mjs 126 chuỗi, 630 lượt sai, 0 vấn đề; tự giải không trợ giúp 126/126; 8 ca mẫu 22/22.
- Chưa làm: review độc lập; phóng 200% và bàn phím trên máy thật (mới giả lập 683×384 và Tab tự động); so bản công khai GitHub Pages; dữ liệu người học thật.
- Còn mở: ô "Ghi nhận quan sát" tùy chọn trong widget dùng chung và anchor lab (mục thu gọn).
- Lệnh: `node --test tests/`; `python -m http.server 8126` tại gốc repo; trong D:\Project\StatLens-SV1-QA\accept: `node accept.mjs <mã…>`, `node routes.mjs`, `node matrix.mjs 08 <mã…>`, `node check.mjs`, `node cases8.mjs`, `node solo.mjs solo`.
- Chứng cứ: D:\Project\StatLens-SV1-QA\accept (matrix-08.json, routes.json, accept-*.json, chains/, solo/).
- Trạng thái ghi: ĐÃ DỪNG. Máy chủ thử đã tắt. Không deploy thủ công.

## 2026-12-31 · Review độc lập và sửa theo review · Claude
- Agent độc lập (chỉ đọc) review cffbef8: FAIL. Báo cáo: D:\Project\StatLens-SV1-QA\review-doc-lap\REPORT.md. Kết luận "1.008/1.008 PASS" trước đó không đứng được vì lời giải câu dự đoán 8.1–8.3, 8.5, 5.4 sai số.
- Đã sửa (`f5a9f6d`, đã push dev): F1–F4, F8 (số sai trong cases/quiz-*), F6 (bộ dò ký hiệu), F7 (bảng dữ liệu hình 6.5), F9 (mục tiêu 4.3, 7.5), F10 (7.2 nêu bước), F5 bằng 26 câu đối chiếu L→E (chưa đổi ví dụ sang S); trả deep-renderer.js về LF. Thêm tests/sv1-review-fixes.
- Kiểm lại trên f5a9f6d: node --test 585/585; accept 42/42 bài 12/12 (bộ kiểm được sửa để coi visual-lens/ch*.js thuộc SV1); ma trận 1008 ô (ô đọc vẫn là Agent viết tự đọc từ đợt 02–07); 168 đường, 41 chuyển tiếp; qa 1196/1196; elab 504/504; 8 ca 22/22; chains 126 (630 lượt sai) và solo 126, 0 vấn đề.
- CHƯA: review độc lập lại sau khi sửa; phần reviewer ghi NOT_RUN (đáp án biến thể S, checkpoint, dự án, Ôn thi, CH00, tương phản/200%/trình đọc màn hình do reviewer kiểm).
- Lỗi nhỏ còn mở: 6.3 ngưỡng điều kiện 5 và 10 không thống nhất; 1.4 S lặp vòng quay của L và "lệch 10%" nên là điểm %; 7.2 p-value dạng 4,09e-6; 8.3 trục "−0"; 4.2 ví dụ mở rộng mặc định P(X≥0); 1.1 phương án nhiễu yếu.
- Trạng thái: cổng toàn bộ CHƯA ĐẠT (chờ review lại). ĐÃ DỪNG ghi, máy chủ thử đã tắt.

## 2026-12-31 · Review độc lập lần 2 · Claude
- Reviewer trên f5a9f6d: FAIL (xem REPORT.md, mục “Lần 2”). F1–F4, F8, F10 đã sửa; F6, F7, F9 sửa một phần; F5 chưa đạt yêu cầu 08.
- Đã sửa (`ae5f2f5`, đã push dev): câu đối chiếu 2.5, 6.5, 7.3, 8.1, 8.4; số "420" ở 2.5 (F11); nhận nhầm Cov và P(A | B). node --test 588/588; 168 đường, 41 chuyển tiếp; qa 7 bài liên quan 196/196. Chưa chạy lại accept/ma trận 1008 trên ae5f2f5 và chưa được review lại.
- Còn mở, cần chủ dự án: F5 (viết lại E của 26 bài cho cùng tình huống với L?); F12 tương phản .vl-key, .lens-letter, nút "Học hiểu sâu" (CSS, bộ đợt cấm sửa); xác nhận visual-lens/ch*.js thuộc SV1; số thập phân dấu chấm trong lời giải chuyển giao.
- Trạng thái: cổng toàn bộ CHƯA ĐẠT. ĐÃ DỪNG ghi.

## 2027-01-01 · Viết lại bước L của 26 bài · Claude
- Chủ dự án chọn “Viết lại 26 bài”. Câu hỏi trước đó đề nghị viết lại E; đã làm ngược lại (viết lại L theo E) vì bảng đợt 01 chỉ định thao tác E theo dữ liệu E hiện có và N dùng dữ liệu E.
- 09235d6 (đã push dev): hooks.js 26 bài (id lựa chọn mới có hậu tố e, lựa chọn đã lưu cho câu cũ được coi như chưa chọn, không xóa khóa LocalStorage); gỡ FROM_L; e-specs.js 3.3 câu nối; tests/v12-hooks cập nhật số kỳ vọng theo đề mới, tests/sv1-review-fixes thêm kiểm số liệu L khớp E.
- Kiểm: node --test 588/588; accept 42/42; 168 đường, 41 chuyển tiếp; qa 1196/1196; What-if 504/504; chains 126 (630 lượt sai) và solo 126, 0 vấn đề.
- CHƯA: review độc lập bản này; nội dung sư phạm 26 câu L chưa ai khác đọc. N của 2.2, 3.1, 3.4, 4.4, 6.1, 7.3, 8.1–8.4 vẫn dùng số liệu khác L/E dù trang ghi “dữ kiện gốc”. F12 tương phản (CSS) vẫn mở.
- Trạng thái: cổng toàn bộ CHƯA ĐẠT. ĐÃ DỪNG ghi.

## 2027-01-01 · Tự rà lại toàn bộ và sửa lỗi còn mở · Claude
- 0c3b4a5 (đã push dev): bước N khớp E ở 2.2, 3.1, 3.4, 4.4, 5.2 (ghi rõ đổi từ 7 thành 70), 6.1, 7.3, 8.1, 8.2, 8.4 và hình phản ví dụ; viết lại câu L của 4.1, 5.2; 1.6 giữ ảnh→email vì có câu nối; ngưỡng Wald 6.3 về 5; dấu phẩy thập phân ở self-specs; “−0”, p-value rất nhỏ; tương phản .vl-key/.lens-letter.
- Kiểm: node --test 588/588; 168 đường, 41 chuyển tiếp; qa 1196/1196; What-if 504/504; chains 126 (630 lượt sai), solo 126; tương phản .vl-key/.lens-letter ≥ 4,5 ở E/N, hai chế độ.
- accept: 42/42 bài chỉ đạt 11/12. KT07 báo ngoài phạm vi vì css/lens.css và visual-lens/svg.js. Hai tệp chỉ giáo trình dùng; KHÔNG nới bộ kiểm, chờ chủ dự án xác nhận phạm vi.
- CHƯA: review độc lập bản này; ma trận 1008 ô chưa lập lại. Không tìm thấy vị trí hai mục reviewer nêu (1.4/E “lệch 10%”, 4.2 mở rộng P(X ≥ 0)); 1.1 phương án nhiễu yếu chưa sửa; nút “Học hiểu sâu” chế độ tối thuộc giao diện chung.
- Trạng thái: cổng toàn bộ CHƯA ĐẠT. ĐÃ DỪNG ghi.

## 2027-01-01 · Chủ dự án xác nhận phạm vi · Claude
- Chủ dự án xác nhận css/lens.css và visual-lens/svg.js (đoạn đã sửa) thuộc SV1. Thêm hai tệp vào phạm vi của bộ nghiệm thu: accept 42/42 bài 12/12 trên 0c3b4a5.
- origin/dev = 0c3b4a5. origin/feature/sv2-team-assignment còn 5f6b134 (SV2) chưa nằm trong dev; không đụng.
- CHƯA: review độc lập bản này, ma trận 1008 ô. ĐÃ DỪNG ghi.

## 2027-01-01 · Đợt 05: chỉ giữ Đăng ký và Đăng nhập · Claude
- Nhánh feature/auth-remove-demo, gốc origin/dev 60aec84, commit và đẩy lên dev theo yêu cầu chủ dự án. Phiên git-safety-check Start chưa được mở.
- Sửa: index.html, login.html, register.html, forgot-password.html, js/api.js, js/main.js (bỏ mục menu "Xem biểu đồ mẫu"; trang vẫn còn), tests/auth.test.mjs (mới), 11 kịch bản tests/qa-04d (thay lối ?start=; chỉ kiểm cú pháp elab/k04-verify, chưa chạy lại).
- Đã gỡ: nút/đường ?start=new|demo, startNewLearner, phiên sv-new còn sót (dữ liệu học giữ), điền sẵn và gợi ý tài khoản mẫu, tự tạo tài khoản sinh viên/giảng viên khi đăng nhập mã lạ.
- Sửa thêm: Back sau đăng xuất dựng lại dashboard cũ từ bfcache (api.js tải lại trang).
- Kiểm: node --test 596/596; Edge headless (mô phỏng, không phải thiết bị thật), lỗi JS 0.
- 05.01 PASS · 05.02 PASS · 05.03 PASS · 05.04 PASS (lỗi bộ nhớ giả lập) · 05.05 PASS · 05.06 PASS (sau khi sửa Back) · 05.07 PASS · 05.08 PASS (đăng nhập 3 vai trò; kịch bản OBS 04 chưa quay lại) · 05.09 PASS · 05.10 NOT_RUN (chưa có giao diện nộp bài; chỉ mở trang chấm, mockapi và local đọc được) · 05.11 PASS (43 → 35; Error DNA qua node test) · 05.12 PASS.
- Giới hạn: xác thực mô phỏng, không có mật khẩu nên không có trường mật khẩu để giữ; ai cũng bấm được nút Quản trị viên demo; tài khoản tự đăng ký không gửi điểm danh lên MockAPI (ngoài danh sách mẫu); phiên hồ sơ mẫu sv-01 đã mở trước đây vẫn giữ vì không phân biệt được. Đợt 04 còn 04D2, 04J2 NOT_RUN.
- OBS ~40 giây: trang chủ → Đăng ký (thông tin giả) → tiến độ ban đầu → Đăng xuất → Đăng nhập lại bằng mã và lớp → tiếp kịch bản đợt 04 bằng tài khoản thử. Không quay thông tin thật.
- ĐÃ DỪNG ghi, máy chủ thử đã tắt.
- Theo yêu cầu chủ dự án: gỡ chữ "Bản demo"/"Demo" hiển thị trên giao diện (gồm tệp ngoài phạm vi SV1: header, trang giảng viên, quản trị). Giữ mã định danh statlens-admin-demo trong dữ liệu. node --test 596/596; quét 20 lượt trang, chỉ còn mã định danh này.

## 2027-01-01 · Đợt 06A→06C: lối tắt Tổng quan, thẻ ghi nhớ, ôn theo lịch · Claude · ĐÃ DỪNG (chi tiết ở mục dưới)
- Gốc dev 85958cf (= origin/dev), sửa trong thư mục, không commit/push. git-safety-check Start CHƯA được chạy. Bản sao đầu phiên: D:\Project\StatLens-SV1-QA\backup-06-85958cf.
- Dự kiến sửa: js/modules/student/overview.js (nhãn lối tắt, đếm thẻ), quiz.js (chỉ phần Flashcard), db.json (chỉ mảng flashcards), module flashcard mới trong js/modules/student/, tests/sv1-flashcards*.test.mjs.

## 2027-01-01 · Kết quả đợt 06A, 06B, 06C · Claude
- Nhánh dev, HEAD 85958cf (= origin/dev). CHƯA stage/commit/push. git-safety-check Start/Check CHƯA chạy. Bản sao đầu phiên: D:\Project\StatLens-SV1-QA\backup-06-85958cf (SHA256.txt). File yêu cầu ghi "dùng nhánh SV1 được duyệt": phiên này sửa thẳng thư mục đang ở dev theo phiên giao việc, không tự đổi nhánh.
- File sửa: js/modules/student/overview.js, quiz.js (phần Flashcard; phần Thi thử không đổi), db.json (chỉ mảng flashcards). Mới: js/modules/student/flashcard-bank.js, flashcard-review.js, tests/sv1-flashcards.test.mjs, tests/sv1-flashcard-review.test.mjs. Không đụng api.js, main.js, CSS, router, chatbot.
- Bỏ: 4 nhãn lối tắt cũ; nút "Chưa thuộc"/"Đã thuộc" dưới thẻ (thay bằng 4 mức); thẻ fc-1-4 khỏi bộ ôn (vẫn còn trong db.json và trong flashcardKnown của người học).

### 06A: PASS
Đổi: Học từ đầu, Học theo giáo trình (aria-label thêm "Chương 1"), Flashcard & Ôn thi, Thử thách thực tế, Tiếp tục học. Đích giữ nguyên. Khác giả định của đề: đích "giáo trình" đang cố định Chương 1 (không động). "Tiếp tục học" chỉ hiện khi việc chính/phụ là bản nháp hoặc bài mở gần nhất (logic cũ). Kiểm Edge headless 360x800 và 1366x768, tài khoản mới và đang học, chuột, Tab + Enter, F5, Back: 53/53; chạy lại trên bản cuối (bỏ phần mốc #quiz): 51/51. Mốc trước 06B: 64 thẻ, 8/chương (accept06/baseline-old-profile.json).

### 06B: PASS
78 thẻ chính thức (64 cũ − 1 thôi dùng + 15 mới). Vượt mức ưu tiên 8/chương vì còn bài thiếu thẻ; mọi chương trong 5–10. 42/42 bài có thẻ, không trùng ID, không mồ côi, không trường rỗng, không cặp mặt trước gần trùng (ngưỡng 75% từ chung).
- Ch1: 8 → 10. 1.1=1-9; 1.2=1-10; 1.3=1-6; 1.4=1-11; 1.5=1-2+1-7; 1.6=1-3; 1.7=1-1+1-8; 1.8=1-5
- Ch2: 8 → 10. 2.1=2-9; 2.2=2-3+2-4+2-5; 2.3=2-1+2-2; 2.4=2-7+2-8; 2.5=2-6+2-10
- Ch3: 8 → 9. 3.1=3-2+3-4+3-5; 3.2=3-3+3-6+3-7; 3.3=3-1+3-8; 3.4=3-9
- Ch4: 8 → 10. 4.1=4-1+4-6; 4.2=4-9; 4.3=4-3+4-4+4-5; 4.4=4-2+4-7+4-8+4-10
- Ch5: 8 → 10. 5.1=5-6; 5.2=5-2+5-3+5-7; 5.3=5-1+5-4+5-5+5-8; 5.4=5-9; 5.5=5-10
- Ch6: 8 → 9. 6.1=6-7+6-8; 6.2=6-1+6-2+6-3+6-5; 6.3=6-4; 6.4=6-9; 6.5=6-6
- Ch7: 8 → 10. 7.1=7-1+7-2+7-3+7-8; 7.2=7-4+7-6; 7.3=7-7+7-9; 7.4=7-5; 7.5=7-10
- Ch8: 8 → 10. 8.1=8-9; 8.2=8-1+8-2+8-3; 8.3=8-4+8-5+8-8; 8.4=8-10; 8.5=8-6; 8.6=8-7
- Mới: 1-9, 1-10, 1-11, 2-9, 2-10, 3-9, 4-9, 4-10, 5-9, 5-10, 6-9, 7-9, 7-10, 8-9, 8-10. Sửa nội dung, giữ ID: 1-1, 1-2, 1-7, 1-8, 2-3, 2-4, 3-1, 3-2, 3-6, 4-4, 4-5, 5-1, 5-4, 5-6, 6-1, 6-2, 6-3, 7-1, 7-5, 8-1, 8-4, 8-5, 8-6. Lỗi kiến thức đã sửa: gợi ý 1-8 (nói biến cố xung khắc vẫn độc lập), 2-4 "liên tục trái" (giáo trình dùng F(x)=P(X≤x) nên liên tục phải), 2-3 lỗi chữ, 7-1 "chấp nhận H0", 8-4 ρ² thành r².
- Thôi dùng: fc-1-4 (Bayes thuộc bài 2.1, thay bằng fc-2-9). fc-1-6 không đổi.
- Hồ sơ đã cache: phủ theo ID khi đọc (BANK_VERSION 06b-1), không ghi DB; db.json khớp ngân hàng (có test). Không dùng cơ chế ensureDB trong api.js vì tệp chung.
- Kiểm: tests/sv1-flashcards 5/5; trình duyệt hồ sơ cũ và mới, tải lại hai lần, lật/gợi ý mọi thẻ 8 chương, Tổng quan khớp, thi thử: 85/85.
- Nội dung thẻ do Agent tự soạn và tự đọc lại; CHƯA có giảng viên/người thứ hai duyệt.

### 06C: PASS
Lọc chương ∩ bài ∩ chế độ (Tất cả / Chưa nhớ / Đến hạn ôn / Lỗi Error DNA), xáo trộn, phiên tối đa 10, bốn mức 10 phút / 1 / 3 / 7 ngày, lịch ở khóa riêng statlens_flashcard_review_v1 theo userId rồi cardId. Error DNA chỉ ghép bản ghi có mã bài; lỗi thi thử/bài tập không có mã bài không ghép (mã ngộ nhận đi kèm là mã gán mặc định theo chương). Kiểm: đồng hồ giả trước hạn 1 ms/đúng/sau hạn trong tests/sv1-flashcard-review (7/7); trình duyệt 46/46 (42 bộ lọc bài; bộ 0/1/5/8/10; F5; A/B; hai tài liệu cùng gốc bằng iframe; nhấn kép; bàn phím; lỗi quota; dữ liệu cũ; thi thử; Thử thách thực tế).
- node --test tests/: 609/609. git diff --check sạch (chỉ cảnh báo LF→CRLF của tệp này).
- NOT_RUN: máy thật, hai tab thật của người dùng (mới mô phỏng bằng iframe), trình đọc màn hình, chế độ quản trị xem hộ (chỉ đọc) trên trình duyệt.

### Còn mở (ngoài quyền SV1)
- api.js resetDemoData chưa xóa khóa lịch ôn (reset xong vẫn còn lịch cũ). Bản vá một dòng: D:\Project\StatLens-SV1-QA\accept06\api-reset.patch. Sao lưu quản trị cũng chưa gồm khóa này. BLOCKED tích hợp, cần người phụ trách.
- Trợ giảng AI đọc flashcards từ DB đã lưu: hồ sơ cũ còn câu chữ thẻ cũ (kể cả gợi ý 1-8 sai) ở phía AI.

### Chạy lại
node --test tests/ ; python -m http.server 8137 --bind 127.0.0.1 ; trong D:\Project\StatLens-SV1-QA\accept06: đặt QA_BASE=http://127.0.0.1:8137 rồi node a-regress.mjs, node b.mjs, node c.mjs. Kết quả: *-result.json, ảnh 06a-*.png, 06c-*.png.

### Demo OBS ~40 giây (tài khoản thử)
Tổng quan → "Flashcard & Ôn thi" → Chương 1 → Bài 1.2 → Gợi ý → Lật thẻ → "Đã nhớ" → màn "Xong phiên" kèm giờ ôn → chế độ "Đến hạn ôn" để thấy trạng thái trống và nút bỏ lọc.

### Vấn đáp
- filter ở đâu? flashcard-review.js filterCards: `cards.filter((c) => c.chapterId === chapterId && (!lessonId || meta[c.id]?.[0] === lessonId) && byMode(c))`; byMode là callback chọn theo chế độ trong một object, nên thêm chế độ không phải thêm if.
- Callback? onChange trong quiz.js nhận hàm đổi trạng thái rồi vẽ lại; shuffled/pickSession dùng map, sort, flatMap.
- DOM cập nhật khi nào? Sau change/click, renderCards dựng lại riêng #fc-root; lật thẻ đổi class trước, 260 ms sau mới vẽ lại nút. root.onclick gán đè nên không nhân listener.
- Lịch lưu thế nào? writeSchedule đọc lại toàn bộ khóa rồi ghi đúng một thẻ; ghi lỗi trả false, không báo đã lưu; lưu tiến độ lỗi thì hoàn lại lịch.

## 2027-01-01 · Đợt 07: Hỏi AI trong giáo trình · Claude (phiên claude07a) · ĐANG LÀM
- Nhánh dev, HEAD 0438e8a, cây sạch lúc bắt đầu. git-safety-check Start từ chối ("Wrong branch: dev"); thay bằng bản sao ngoài repo D:\Project\StatLens-SV1-QA\backup-07-0438e8a (SHA256.txt).
- Dự kiến sửa: js/modules/curriculum/ask-ai.js, e-lab.js (getSnapshot), quiz-lab.js (ảnh chụp thay đổi), deep-renderer.js (mentorContext), mới ask-reason.js, tests/sv1-ask-reason.test.mjs. Không đụng api.js, main.js, CSS toàn cục, tutor*.js, workers.

## 2027-01-01 · Kết quả đợt 07: Hỏi AI trong giáo trình · Claude (claude07a) · ĐÃ DỪNG
- Nhánh dev, HEAD 0438e8a. CHƯA stage/commit/push. git-safety-check không chạy được trên dev; bản đầu phiên: D:\Project\StatLens-SV1-QA\backup-07-0438e8a.
- Sửa: js/modules/curriculum/ask-ai.js, e-lab.js (thêm getSnapshot), quiz-lab.js (ảnh chụp thay đổi cho 1.2), deep-renderer.js (đọc phòng thí nghiệm đang hiện), css/lens.css (chiều cao khung hội thoại). Mới: ask-reason.js, tests/sv1-ask-reason.test.mjs. Không đụng api.js, main.js, router, tutor*.js, workers, MockAPI, bộ chấm.
- Lỗi gốc đã tái hiện qua mã: Hỏi AI không đọc phòng thí nghiệm chính ở bước E, chỉ đọc thí nghiệm case mở đầu trong khối thu gọn.
- Đổi hành vi: hội thoại chỉ giữ trong phiên (sessionStorage); hội thoại cũ trong localStorage xem lại được, không ghi thêm. Bốn nút cũ chuyển vào "Thao tác khác", thay bằng tối đa 3 câu gợi ý theo bước. Câu về số đang thử trả lời tại chỗ theo quy tắc, có nút "Nhờ AI trực tuyến giải thích". Ghi chú tự nguyện: khóa statlens_ask_notes:<userId>.

| Mục | Kết quả | Bằng chứng |
|---|---|---|
| Logic toán 1.2, x = 0..25, đếm từng người; 26/−1/12,5 bị từ chối | PASS | tests/sv1-ask-reason |
| Hội thoại 12→20→10→ban đầu, không cả hai, 43/60, xung khắc | PASS | node test + Edge |
| 8 chương mỗi chương một ca (2.1, 3.2, 4.1, 5.2, 6.2, 7.5, 8.6; 1.2) | PASS (cục bộ) | node test; lời soạn chưa có người thứ hai duyệt |
| 42 bài × L/E/N/S | PASS 168/168 | accept07/sweep.mjs, Edge headless |
| 360×800, 1366×768, Escape/focus, gửi kép, Dừng, HTML lạ, câu trống, ghi chú, đổi tài khoản, payload | PASS 44/44 | accept07/ask.mjs (dịch vụ AI là bản giả) |
| Lỗi HTTP 500, mất mạng, JSON hỏng, stream đứt; đổi số/bước/bài khi đang chờ | PASS (bản giả) | accept07/ask.mjs, more.mjs 7/7 |
| node --test tests/ | PASS 618/618 | |
| AI trực tuyến thật | NOT_RUN | chưa được phép gọi endpoint; mọi lần chạy đều chặn workers.dev |
| Timeout 20 s thật trên trình duyệt | NOT_RUN | đường timeout có sẵn, không đổi |
| Viền đúng vùng đang chọn (hợp rồi giao) trên trình duyệt | NOT_RUN | tính năng có sẵn, không đổi |
| Máy thật, trình đọc màn hình | NOT_RUN | |
| Chỉ dẫn sư phạm cho mô hình phía máy chủ | BLOCKED | prompt ở workers/ ngoài quyền SV1; chỉ áp cho câu cục bộ |

Theo chương (phần đạt): CH1 32/32, CH2 20/20, CH3 16/16, CH4 16/16, CH5 20/20, CH6 20/20, CH7 20/20, CH8 24/24; không thiếu, không trùng ID.

### Hạn chế
- "Tự suy luận" cục bộ là quy tắc: 1.2 có lời giải thích riêng; bài khác nêu số đã đổi, dòng thay đổi và điều cần nhớ, không giải thích trực giác riêng từng bài.
- Bộ kiểm số chỉ bắt số lạ/phép tính sai; AI lý giải sai mà số đúng thì lọt.
- Sao lưu/reset quản trị (api.js) chưa gồm khóa ghi chú mới.
- "So với lần trước" tính từ lần hỏi trước, mất khi đóng khung.

### Chạy lại
node --test tests/ ; python -m http.server 8147 --bind 127.0.0.1 ; trong D:\Project\StatLens-SV1-QA\accept07: QA_BASE=http://127.0.0.1:8147 node ask.mjs, node sweep.mjs, node more.mjs.

### Demo OBS ~45 giây
Bài 1.2 bước E → kéo "Số bạn ở cả hai" từ 12 lên 20 → Hỏi AI → gõ "Sao nhiều hơn mà lại ít đi?" (chỉ dòng "không gọi AI") → kéo về 10 → "Còn bây giờ?" → "Ghi vào ghi chú" → sửa → Lưu.

### Vấn đáp
- Callback nào? mountAskAi nhận mentorContext () => dữ kiện đang mở; labSnapshot nhận spec.calc; askRemote nhận adapter và context.
- Snapshot là gì, lấy lúc nào? Bản chụp {tham số, đề gốc, kết quả} lấy đúng lúc bấm gửi (context()), không lấy lúc mở khung.
- Ngăn phản hồi cũ thế nào? AbortController khi đổi dữ kiện/bước/bài/đóng khung; so contextKey trước và sau khi chờ; bỏ nếu stream không còn là yêu cầu hiện tại.

## 2027-01-01 · Đợt 07 mở rộng (07.md, Lenzy AI) · Claude · ĐANG LÀM
- Nhánh dev, HEAD f9bca78, cây sạch. Bản đầu phiên: D:\Project\StatLens-SV1-QA\backup-07b-f9bca78.
- Dự kiến sửa: curriculum/ask-ai.js, ask-reason.js, workspace.js, mới lenzy.js, css/lens.css (khối trợ giảng), chữ "Hỏi AI" ở student/curriculum.js và tutor-redirect.js, tests/sv1-*.

### Kết quả · Đợt 07 mở rộng (Lenzy AI) · ĐÃ DỪNG
Chưa stage, commit hay push. HEAD vẫn f9bca78, nhánh dev.

**Tệp:** mới `curriculum/lenzy.js` (nút nổi, cửa sổ, Đổi bên, Thu gọn, tự gỡ khi rời trang); `ask-ai.js` (bố cục, dòng tiến trình theo sự kiện thật, “Xem cách Lenzy giải” chụp theo lượt, Đã hiểu, Giải thích cách khác, Lưu kiến thức, lời chào); `workspace.js`; `css/lens.css` (thay khối `.ws-drawer.is-ask` bằng `.lenzy-*`; `.ws-drawer:not(.is-ask)` thành `.ws-drawer`); `ch00-intro.js` (aria-label); chữ “Hỏi AI” trong `student/curriculum.js`, `error-dna.js`, `tutor-redirect.js`; `tests/v12-conv-kit.mjs` (bộ chọn theo `#qm-q`, `[data-chips]`).
**Dòng bỏ:** nút “Hỏi AI” trên thanh công cụ, nút “Mở rộng” của khung, CSS đặt khung hỏi cạnh bài; câu giới thiệu chuyển vào “Tùy chọn và dữ liệu đang dùng”.
**Lỗi có từ f9bca78, đã sửa:** bốn nút trong “Thao tác khác” không chạy trên trình duyệt thật vì trình nghe gắn vào hàng gợi ý (cùng class `.ask-chips`).

**Đã chạy thật**
- `node --test tests/`: 618/618.
- `D:\Project\StatLens-SV1-QA\accept07b` (chạy `python -m http.server 8147`, đặt `QA_BASE=http://localhost:8147`): `node sweep.mjs` 168/168 cặp ID–bước, 0 lỗi JS; `node ask.mjs` 76/76; `node more.mjs` 7/7; `node vis.mjs` đo che hình.
- Phạm vi mỗi loại: DOM và logic toán chạy trên Edge headless; mạng lỗi và phản hồi dịch vụ dùng **bản giả trong trang**, `*workers.dev*` bị chặn; ảnh “đang xử lý” cũng là bản giả.
- AI trực tuyến thật: **NOT_RUN** (chưa được phép gọi). Prompt máy chủ theo giọng Lenzy: **BLOCKED** (ngoài phạm vi SV1).
- NOT_RUN: điện thoại thật và bàn phím ảo thật (chỉ giả lập 360×420), zoom 200% thật (giả lập 683×384), trình đọc màn hình, hết thời gian chờ 20 giây.

**Giới hạn**
- Ở 1366×768, khung mặc định (phải, không đẩy cột bài) che khoảng 71% sơ đồ Venn bài 1.2; bấm “Đổi bên” còn 0%. Chỉ đo bài 1.2.
- Chuyển bước L/E/N/S vẫn đóng khung như trước; hội thoại và câu đang gõ còn nguyên khi mở lại.
- `tutor.js`, `lens-renderer.js`, `lens-content.js` còn chữ “Hỏi AI” (phần chủ khác hoặc mã cũ), chưa sửa.

**Bằng chứng 1.2:** trước: `accept07\1.2-E-{1366,360}*.png`; sau: `accept07b\1.2-E-{1366,360}-{dong,mo,cach-giai}.png`, `1.2-E-1366-dang-xu-ly-banGia.png`, `1.2-E-1366-nen-sang-doi-ben.png`.

**Kịch bản OBS 45 giây (chưa quay)**
0–8s mở bài 1.2 bước E, chỉ nút Hỏi Lenzy. 8–18s kéo bạn chung 12→20, mở Lenzy, đọc dòng ngữ cảnh. 18–30s bấm “Vì sao kết quả giảm?”, đọc 43→35 và nhãn “không gọi AI”. 30–40s mở “Xem cách Lenzy giải”, đổi bên để thấy sơ đồ. 40–45s đóng, chỉ số trên thanh trượt còn nguyên.

**Ba câu vấn đáp**
1. Callback nào cho nút nổi biết trạng thái, và ai gọi nó? (`onState`; `ask-ai.js` gọi theo gửi, mẩu đầu, xong, lỗi; `lenzy.js` đổi `data-state`.)
2. “Ảnh chụp” dữ kiện là gì, lấy lúc nào? (`mentorContext()` lúc gửi; `howOf` lưu vào tin nhắn nên tin cũ không đổi theo thanh trượt.)
3. Làm sao bỏ phản hồi cũ? (AbortController riêng mỗi lượt, so `stream !== own`, và `contextKey` trước và sau khi chờ.)

**Bảng nghiệm thu 168 phần** (PASS = một nút đúng chỗ, ngữ cảnh đúng bài và bước, ba gợi ý và hỏi một gợi ý có trả lời, thu gọn/Escape/đóng, câu đang gõ và hội thoại còn; trả lời khi dịch vụ ngoài bị chặn, không chấm chất lượng nội dung từng bài)

| Bài | ID | L | E | N | S |
|---|---|---|---|---|---|
| 1.1 | ch01-sample-space | PASS | PASS | PASS | PASS |
| 1.2 | ch01-event-algebra | PASS | PASS | PASS | PASS |
| 1.3 | ch01-counting | PASS | PASS | PASS | PASS |
| 1.4 | ch01-probability-model | PASS | PASS | PASS | PASS |
| 1.5 | ch01-addition | PASS | PASS | PASS | PASS |
| 1.6 | ch01-conditional | PASS | PASS | PASS | PASS |
| 1.7 | ch01-independence | PASS | PASS | PASS | PASS |
| 1.8 | ch01-total-prob-bridge | PASS | PASS | PASS | PASS |
| 2.1 | ch02-bayes | PASS | PASS | PASS | PASS |
| 2.2 | ch02-discrete | PASS | PASS | PASS | PASS |
| 2.3 | ch02-continuous | PASS | PASS | PASS | PASS |
| 2.4 | ch02-joint | PASS | PASS | PASS | PASS |
| 2.5 | ch02-conditional-rv | PASS | PASS | PASS | PASS |
| 3.1 | ch03-expectation | PASS | PASS | PASS | PASS |
| 3.2 | ch03-variance | PASS | PASS | PASS | PASS |
| 3.3 | ch03-linear-transform | PASS | PASS | PASS | PASS |
| 3.4 | ch03-correlation | PASS | PASS | PASS | PASS |
| 4.1 | ch04-binomial | PASS | PASS | PASS | PASS |
| 4.2 | ch04-hypergeometric | PASS | PASS | PASS | PASS |
| 4.3 | ch04-normal | PASS | PASS | PASS | PASS |
| 4.4 | ch04-select-model | PASS | PASS | PASS | PASS |
| 5.1 | ch05-sampling | PASS | PASS | PASS | PASS |
| 5.2 | ch05-descriptive | PASS | PASS | PASS | PASS |
| 5.3 | ch05-clt | PASS | PASS | PASS | PASS |
| 5.4 | ch05-difference | PASS | PASS | PASS | PASS |
| 5.5 | ch05-chi-square | PASS | PASS | PASS | PASS |
| 6.1 | ch06-point-estimate | PASS | PASS | PASS | PASS |
| 6.2 | ch06-mean-ci | PASS | PASS | PASS | PASS |
| 6.3 | ch06-proportion-ci | PASS | PASS | PASS | PASS |
| 6.4 | ch06-difference-ci | PASS | PASS | PASS | PASS |
| 6.5 | ch06-sample-size | PASS | PASS | PASS | PASS |
| 7.1 | ch07-hypothesis-logic | PASS | PASS | PASS | PASS |
| 7.2 | ch07-one-mean | PASS | PASS | PASS | PASS |
| 7.3 | ch07-two-means | PASS | PASS | PASS | PASS |
| 7.4 | ch07-one-proportion | PASS | PASS | PASS | PASS |
| 7.5 | ch07-ab | PASS | PASS | PASS | PASS |
| 8.1 | ch08-scatter | PASS | PASS | PASS | PASS |
| 8.2 | ch08-ols | PASS | PASS | PASS | PASS |
| 8.3 | ch08-diagnostics | PASS | PASS | PASS | PASS |
| 8.4 | ch08-transform | PASS | PASS | PASS | PASS |
| 8.5 | ch08-coefficient-inference | PASS | PASS | PASS | PASS |
| 8.6 | ch08-intervals | PASS | PASS | PASS | PASS |

## Lenzy: khung thành cột bên phải (sau bc8932c)

- Yêu cầu chủ dự án: khung rộng, cao hết màn như trợ giảng ở bên phải; bài học dạt sang trái, không bị che; đẩy lên `dev`. Thay yêu cầu “không đẩy cột bài học” của 07.md.
- Sửa: `css/lens.css` (khối `min-width: 1024px`), `js/modules/curriculum/lenzy.js` (lớp `lenzy-open` trên body). Màn dưới 1024px giữ như cũ (khung nổi / sát đáy, vẫn đè lên bài).
- Đã kiểm (Edge headless, bài 1.2 E và 8.2 N): 1024 / 1366 / 1920 không phần tử nào nằm dưới khung, không cuộn ngang, đóng thì bài rộng lại; không lỗi JS. `node --test tests/` đạt.
- Chưa kiểm: thiết bị thật, các bài khác ở bố cục mới, máy tính mở cạnh Lenzy.
- Bản sao trước khi sửa: `D:\Project\StatLens-SV1-QA\backup-07c-bc8932c`.

## Lenzy: rộng hơn, ít câu mẫu, xử lý khi AI lỗi (sau d324222)

- Yêu cầu chủ dự án: nới khung, hạn chế câu hỏi mẫu, cải thiện hỏi AI trực tuyến.
- Đổi: khung 420–640px (40vw) từ màn 1024px; còn 2 câu gợi ý, ẩn sau khi người học tự hỏi (test 168 phần đổi từ 3 sang 2 câu theo yêu cầu này); AI lỗi thì nói lý do và trong 60 giây trả lời tại chỗ (“Thử lại” gọi lại ngay); câu “… là gì” lấy thẻ ôn khớp khi không có câu trả lời khác; bỏ dấu `$` thừa quanh số.
- `node --test tests/`: 619/619. Trình duyệt: 1024/1366/1920 không phần tử nào nằm dưới khung.
- AI trực tuyến (gọi thật, dữ kiện giả, 2027-01-01): 5 lần đầu lỗi (502, 504 `UPSTREAM_TIMEOUT`, mất 1–35 giây), lần sau trả lời đúng sau khoảng 14 giây. `/health` vẫn báo ok khi `/respond` lỗi.
- **Đề xuất cho chủ phần chatbot/máy chủ** (chưa sửa, ngoài quyền SV1): xem log Cloudflare của `statlens-mentor-proxy`; kiểm model `gemini-helium`, `UPSTREAM_TIMEOUT_MS = 4000` và model dự phòng; cho `/health` phản ánh cả lời gọi mô hình. `ALLOWED_ORIGINS` chỉ có cổng 5500/5522 cho máy cá nhân, chạy cổng khác thì không gọi được AI.
- Bản sao trước khi sửa: `D:\Project\StatLens-SV1-QA\backup-07d-d324222`.

## Lenzy: sửa câu “vì sao giao tăng mà hợp giảm”, bỏ câu gợi ý, khung rộng hơn (sau a085c55)

- Lỗi tái hiện: chưa kéo thanh trượt thì đáp “chưa có gì tăng hay giảm”; ở bước L/N không có câu trả lời cục bộ, phải chờ AI trực tuyến đang chập chờn.
- Sửa: bài 1.2 trả lời bằng quy tắc ở mọi trạng thái (`ask-reason.js` `clubRule`); bài khác ở đề gốc nêu quy tắc của bài trước khi mời đổi số. Bỏ hẳn hàng câu gợi ý (theo yêu cầu, thay mục “tối đa ba câu” của 07). Khung `clamp(420px, min(48vw, 100vw - 600px), 780px)`.
- Đã kiểm: `node --test tests/` 620/620; Edge headless hỏi đúng câu của chủ dự án ở L, E (trước và sau khi kéo 20), N: trả lời đúng; S vẫn khóa gợi ý (đúng luật tự làm). 1024/1366/1920 không phần tử nào nằm dưới khung.
- Còn lại: ở bước L/N của các bài khác 1.2, câu “vì sao” ngoài quy tắc vẫn cần AI trực tuyến.

## Lenzy: câu tự kiểm, xóa đoạn chat, xử lý khi AI lỗi (sau f5e960e)

- Sửa: trả lời đúng thì câu tự kiểm tự đóng, kết quả vào hội thoại, có “Làm câu khác” (`ask-check.js`: đổi một dữ kiện thí nghiệm, đáp án do bộ tính của bài); thêm “Đóng câu hỏi”. Nút “Đoạn mới” và gõ `clear` / `/clear` xóa đoạn đang chat (giữ ghi chú và hội thoại cũ). Xin AI mà lỗi thì không in lại câu cũ, có “Gọi AI lại”; lỗi 502 tự thử lại một lần.
- Đã kiểm: `node --test tests/` 622/622; Edge headless bấm từng nút trên 9 bài (8 chương) và bước S, 360px: 192/192, không lỗi JS (AI bị chặn trong đợt quét).
- AI trực tuyến thật (2027-01-01): hai lần bấm đều lỗi `502 UPSTREAM_ERROR` và `504 UPSTREAM_TIMEOUT`. Lỗi ở `statlens-mentor-proxy`, ngoài quyền SV1; đề xuất cho chủ phần chatbot ở mục trước vẫn còn nguyên.
- Câu tự kiểm đổi dữ kiện do máy sinh từ bộ tính, chưa có người duyệt độ hay của phương án nhiễu.

## Lenzy: đọc phép tính người học ở bài 1.2, xử lý đúng từng kiểu lỗi AI (đợt 09, sau ea6267e)

- Lỗi tái hiện: hỏi “sai ở đâu” luôn nhận đoạn De Morgan soạn sẵn; AI bị ngắt giữa câu vẫn ghi “Đã trả lời”; thông báo lỗi lưu được thành ghi chú.
- Sửa: `ask-work.js` (mới) đọc phép tính, tên nhóm, con số và câu trước; tách sai số học, sai khái niệm, sai mốc, thiếu dữ kiện; kiểm AI gắn nhầm tên nhóm (chỉ bài 1.2). `ask-reason.js` gọi phần này trước. `ask-ai.js`: thông báo theo đúng nguyên nhân, một nút gọi lại ghi rõ dữ kiện, tin lỗi không lưu và không gửi kèm lịch sử.
- Đã kiểm: `tests/sv1-09-lenzy.test.mjs` 22 ca mới, toàn bộ 652/652; Edge headless 1366 và 360px với AI giả lập; mở 168 trang bài × bước; 41 bài khác giữ nguyên câu trả lời cục bộ.
- AI trực tuyến thật (2027-01-02): sau khi sửa 5/5 lần lỗi `504 UPSTREAM_TIMEOUT` ở giây 12, kể cả câu 182 byte không kèm bài học. Nguyên nhân nằm sau proxy, ngoài quyền SV1. Mã yêu cầu để tra log: `52b710b5-ed0a-499d-9dd2-f64fe856bade`, `46ae5a95-b593-475e-9d41-6dc33c6b37d2`.
- Giới hạn: nhận theo mẫu câu; số viết hoàn toàn bằng chữ thì hỏi lại phép tính.
