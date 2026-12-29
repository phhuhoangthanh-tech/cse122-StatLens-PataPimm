# AGENTS.md

StatLens: trang học Xác suất Thống kê, HTML/CSS và JavaScript ES Modules thuần, không build. Dữ liệu mẫu ở `db.json`, trạng thái người dùng ở LocalStorage.

## Chạy và kiểm thử
- Mở bằng một máy chủ tĩnh bất kỳ tại thư mục gốc (ES Modules không chạy qua `file://`).
- `node --test tests/`

## Quy tắc
- Làm việc trên nhánh `dev`; chỉ push khi chủ dự án cho phép.
- Không đổi framework; giữ route, khóa LocalStorage và dữ liệu cũ của người học.
- JavaScript ưu tiên higher-order function và callback.
- Escape mọi nội dung người dùng; không đưa khóa bí mật vào mã; không giả lập AI/API thành thật.
- Ghi nghiệm thu trung thực: PASS chỉ khi đã chạy thật.

## Tài liệu
- `docs/MASTER_PROMPT.md`: đặc tả hiện hành (V10.1).
- `docs/CURRICULUM_AUDIT.md`: trạng thái từng gate.
- `docs/DEVELOPER_LEARNING_GUIDE.md`: tài liệu học mã cho sinh viên.
- `docs/RESEARCH.md`: đề cương thực nghiệm (chưa chạy).
- `docs/archive/`: tài liệu các đợt trước.

<!-- STATLENS-SV1-RULES:START -->
# StatLens · Quy tắc chung cho SV1

Chỉ áp dụng khi được giao việc SV1 trên nhánh feature/sv1-team-assignment của phhuhoangthanh-tech/cse122-StatLens-PataPimm. Không thay thế quy định nhóm, không tự chạy toàn bộ 04D hay 04E. Chủ dự án quyết định phạm vi. Đọc docs/agent/SV1-HANDOFF.md và nhiệm vụ hiện tại. Nếu chỉ được yêu cầu review, không ghi tệp, không chạy lệnh làm đổi dự án.

## Bàn giao một người ghi

- Một worktree chỉ có một Agent ghi. Nếu Agent cũ còn chạy hoặc trạng thái không rõ, kiểm tra chỉ đọc và yêu cầu xác nhận đã dừng. “Đang làm” có thể do phiên hết token. Không tự xóa trạng thái hoặc dừng tiến trình người khác.
- Trước mỗi phiên ghi, Phú chạy PowerShell từ gốc repo: ./git-safety-check.ps1 -Mode Start -Session claude01 (hoặc anti01, dùng tên mới). Phải thấy START OK. Không thay phiên gốc bằng ảnh chụp sau khi sửa. Không được tự sửa script hoặc bản sao. Ghi tên phiên vào bàn giao. Nếu thiếu PowerShell, yêu cầu Phú lưu bản sao an toàn trước khi ghi.
- Sau mỗi nhóm nhỏ và trước khi chuyển người, chạy ./git-safety-check.ps1 -Mode Check -Session claude01 với đúng tên lúc Start. Mã 0 là không thấy cảnh báo trong phạm vi quét, 2 cần review, 1 là chưa kiểm được. Đối chiếu mọi dòng bị bỏ. Không dùng mã 0 thay cho test.
- Phú dừng Agent trước, chạy Check của phiên cũ, kiểm tra diff rồi mới tạo Start mới. Nếu Agent hết token, so Git và tệp thực với bản đầu phiên trước khi làm tiếp. Không có bàn giao thì dựng lại từ chứng cứ, không giả định đã xong.
- Snapshot nằm ngoài repo, đường dẫn in lúc chạy. Chỉ lưu cục bộ. Bản sao chọn lọc có thể chứa dữ liệu trong mã. Không gửi ra ngoài. Script không bảo vệ tệp bị ignore, không khôi phục tự động và không khóa ghi. Giữ thêm bản sao độc lập trước thay đổi quan trọng.
## 1. Trước khi sửa — bắt buộc với cả hai Agent

Đọc hướng dẫn repo và thư mục liên quan, nhiệm vụ hiện tại, biên bản mới nhất tại `docs/agent/SV1-HANDOFF.md` nếu có. Không tự tạo bộ tài liệu khác. Chạy tại gốc repo:

```bash
git rev-parse --show-toplevel
git branch --show-current
git status --short --branch --untracked-files=all
git rev-parse HEAD
git log -5 --oneline
git diff --stat
git diff --cached --stat
git diff --name-status HEAD
```

- Kiểm tra origin cục bộ, che token và thông tin riêng tư. Nếu sai repo, sai nhánh, detached HEAD hoặc đang có xung đột, không sửa phần liên quan. Không tự chuyển nhánh, pull hay giải quyết xung đột bằng cách chọn toàn bộ một phía.
- Đọc cả `git diff -- <tệp>` và `git diff --cached -- <tệp>` cho từng tệp sẽ chạm. Đọc riêng tệp mới liên quan vì Git diff có thể bỏ sót chúng. HEAD, vùng staged và nội dung đang mở có thể là ba bản khác nhau.
- Nếu Claude hoặc Anti hết token đột ngột, coi bàn giao là thông tin cần đối chiếu. Kiểm tra mã thật, test và diff để tìm bước cuối. Không tự dọn code dở, không chạy lại cả đợt theo quán tính. Nếu chưa biết nhiệm vụ, chỉ tóm tắt và hỏi đúng phần thiếu.
- Ghi kế hoạch ngắn gồm phạm vi, đường dẫn dự kiến, chức năng phải giữ, test nền và cách phát hiện hồi quy. Chạy các test liên quan trước khi sửa nếu khả thi. Phân biệt lỗi có sẵn và lỗi mới.

## 2. Bảo toàn công việc trước đó

**Một thư mục chỉ có một Agent được ghi tại một thời điểm.** Nếu phát hiện tiến trình khác đang sửa cùng tệp, dừng ghi tệp đó và đối chiếu lại. Không tự tắt tiến trình của đồng đội. Khi làm song song phải có worktree, nhánh và phạm vi riêng do chủ dự án bố trí.

1. Trước lần ghi đầu tiên, lưu bản sao nguyên trạng của từng tệp nguồn dự kiến sửa vào thư mục cục bộ riêng ngoài repo, theo phiên và đường dẫn tương đối. Ghi đường dẫn bản sao, danh sách tệp mới và dấu kiểm nội dung. Bao gồm tệp nguồn đang sửa dở hoặc chưa được Git theo dõi. Giữ bản sao cũ, không đưa lên mạng, không sao chép .env, khóa, dữ liệu cá nhân hay toàn bộ repo. Nếu không thể bảo toàn một tệp đang có thay đổi chưa commit, giữ nguyên tệp đó cho đến khi có phương án an toàn.
2. Trước mỗi lần ghi, đọc lại vùng liên quan. Nếu nội dung thay đổi ngoài dự kiến từ lần đọc trước, đối chiếu với phiên bản mới nhất. Sửa bằng bản vá nhỏ, một mục tiêu mỗi lần. Không thay cả tệp chỉ để chữa một hàm. Kiểm tra diff ngay sau mỗi bản vá.
3. So với **bản đầu phiên** để biết Agent vừa thay đổi gì. So với HEAD để biết tổng thay đổi trên máy. Không nhận công hoặc hoàn tác phần của người khác. Không lưu đè lên phiên bản mới hơn bằng bản sao cũ.
4. Không tự stage, commit, stash, push, merge, rebase, deploy, đổi nhánh hay tạo worktree. Nếu chủ dự án cho phép checkpoint Git, chỉ chọn đúng thay đổi được giao. Không dùng git add . hoặc commit kèm phần đã stage sẵn của người khác. Bản sao tệp và biên bản không thay thế lịch sử Git.

### Quy tắc chống mất code

- Cấm tự chạy git reset --hard, git clean, git restore hàng loạt, git checkout -- ., git push --force hoặc thao tác tương đương qua trình soạn thảo, script hay công cụ đồng bộ.
- Không tự xóa, đổi tên, di chuyển tệp, loại bỏ chức năng, thay cả module, đổi framework, format toàn repo, cập nhật dependency hoặc lockfile ngoài nhiệm vụ. Không thay code bằng dấu ba chấm, TODO, mock hay đoạn rút gọn.
- Không kết luận “code thừa” chỉ vì tìm kiếm không thấy import. Kiểm tra router, chuỗi ID, callback, listener, tải động, CSS, dữ liệu lưu cũ và nơi gọi từ HTML.
- Được thay dòng sai hoặc bỏ nội dung đã được chủ dự án yêu cầu rõ trong phạm vi. Ví dụ thay câu đếm ô bằng câu phân tích tình huống, giữ ID, chấm điểm, lưu tiến độ và luồng học. Không xóa cả bài hoặc cơ chế minh họa.
- Nếu cần loại bỏ ngoài yêu cầu, nêu tệp, hàm, lý do, phần phụ thuộc, phương án thay thế và cách phục hồi. Chờ xác nhận cho phần đó, tiếp tục các việc độc lập. Không xóa test, giảm độ chặt của kiểm tra, bỏ qua trường hợp lỗi hoặc sửa số liệu báo cáo để đạt PASS.

## 3. Phân quyền SV1

| Được sửa theo nhiệm vụ | Chỉ đọc, kiểm tra và chuyển lỗi |
|---|---|
| Giáo trình CH00, 8 chương, 42 bài, LENS, ví dụ và dữ kiện toán | Header, điều hướng, dashboard chung, font, màu, theme và CSS toàn cục |
| Adaptive Solve, quy tắc Error DNA, trạng thái học và lịch ôn riêng | Chatbot Hỏi AI, prompt, hội thoại, API, model, server, khóa, adapter và fallback |
| Hình, bảng, đồ thị và DOM nội bộ giáo trình | Component dùng chung, máy tính độc lập, xác thực, phân quyền và schema chung |
| Kiểm thử, minh chứng SV1 và biên bản bàn giao | Phần việc của thành viên khác, CI, cấu hình nhóm, quản trị và giảng viên |

Quyền theo **chức năng**. Ví dụ `js/modules/curriculum/ask-ai.js` vẫn thuộc AI. Không sửa `js/main.js`, `js/api.js`, `student-dashboard.html` hoặc giao diện chatbot. Trong tệp nhiều chủ như `css/lens.css` hoặc `deep-renderer.js`, chỉ sửa đoạn chứng minh được thuộc SV1. Không dùng CSS global, !important để ép giao diện chung hay đổi hợp đồng dữ liệu AI. Ngoài quyền, ghi chủ sở hữu, bước tái hiện, kỳ vọng, thực tế và bằng chứng. Không tự gửi tin cho người khác.

## 4. Những chức năng phải giữ khi chuyển Agent

- Kiểm tập ID và phân bố bài 8/5/4/4/5/5/5/6, tổng 42, CH00 có 10 bài tính riêng. Giữ URL sâu, chế độ Học hiểu sâu, Ôn thi, PDF, 8 checkpoint và 8 dự án. Không xóa nội dung để giảm số lỗi.
- Hình và lý thuyết đi cùng ví dụ. Khi đổi dữ liệu, đồng bộ đề, hình, bảng, đơn vị, công thức, đáp án, chấm và giải thích. Không lộ lời giải trước khi chốt ở chế độ tự kiểm.
- Mỗi câu hỏi phải hiểu được khi mở riêng, đổi đề hoặc quay lại sau 24 giờ. Đặt dữ kiện hiện tại, điều kiện, ký hiệu, đơn vị và yêu cầu trước vùng trả lời. Không dựa vào trí nhớ câu trước. Không bắt sinh viên đếm ô hoặc làm số học sơ cấp để mở khóa. Giữ kiến thức quy tắc đếm, tổ hợp và suy luận xác suất.
- Bài 1.2 khi số thành viên AI là 30, Web là 25, giao là 12 thì hợp là 43. Khi chuyển tình huống hãy nêu đầy đủ nhóm nào thay đổi, không trộn số mới và cũ. Kiểm cả sau Lưu và nghỉ.
- Giữ đổi ví dụ sau mỗi lần sai, chẩn đoán lỗi có căn cứ, đường quay lại tự làm, tách dữ liệu từng tài khoản, tích hợp Hỏi AI hiện có và các HOF/callback thực sự dùng trong luồng học. Đây là tiêu chí bảo vệ, không tự mở rộng nhiệm vụ.

## 5. Kiểm thử và bàn giao liên tục

Sau mỗi chức năng nhỏ, chương hoặc trước thao tác rủi ro, chạy test liên quan, xem lại diff và cập nhật bàn giao. Đừng đợi gần hết token. Nếu chưa có biên bản và được phép ghi, tạo duy nhất `docs/agent/SV1-HANDOFF.md`. Thêm mục mới, giữ lịch sử. Nếu không thể ghi, trả khối bàn giao trong chat. Không ghi bí mật hoặc dữ liệu sinh viên thật.


Dùng mẫu ở cuối docs/agent/SV1-HANDOFF.md. Không đưa bí mật vào log. Kiểm tra git diff --check, git diff --cached --check, git status --short --untracked-files=all. Nêu từng file đã sửa, dòng bỏ, test thực chạy và việc còn lại. Không sửa các tệp luật, script hoặc lịch sử bàn giao cũ trong nhiệm vụ giáo trình.
<!-- STATLENS-SV1-RULES:END -->
