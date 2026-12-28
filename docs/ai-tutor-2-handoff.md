# Giai đoạn 5 — Bàn giao StatLens AI Tutor 2.0

## 1. Tổng hợp chức năng đã hoàn thành (đủ 8/8 Module)

| Module | Trạng thái | Chi tiết thực tế đã kiểm thử |
|---|---|---|
| **M1. AI Giảng viên** | Hoàn thành | Giải thích bản chất 7 phần dễ hiểu + LaTeX KaTeX + ví dụ thực tế + câu hỏi tự kiểm cho các chủ đề cốt lõi (Phương sai/Độ lệch chuẩn, Xác suất có điều kiện, Bayes, Chuẩn, Nhị thức, Poisson, Z vs t, Khoảng tin cậy, Kiểm định & p-value, Hồi quy). |
| **M2. Giải bài tập 9 bước** | Hoàn thành | Giải đủ Bước 1 → Bước 9 với kết quả tính xác định từ `distribution.js`, `calculator.js`, `lens-math.js` (Nhị thức, Poisson, Chuẩn Z, Bayes/Điều kiện, KTC & Kiểm định Z/t, Thống kê mô tả từ dãy số); phát hiện & hỏi lại khi thiếu dữ kiện. |
| **M3. Error Detector** | Hoàn thành | Phân loại đủ **6 nhóm lỗi** (khái niệm, công thức, điều kiện áp dụng, tính toán, suy luận/kết luận, đọc bảng/biểu đồ), tích hợp `diagnoseLearnerRationale` và nút **Ghi vào hồ sơ Error DNA** đồng bộ thẳng `studentProgress.errorRecords`. |
| **M4. Luyện tập cá nhân hóa** | Hoàn thành | Tạo `1–10` bài tập theo chủ đề & 3 cấp độ (Cơ bản/Trung bình/Nâng cao), có nút **Gợi ý từng bước**, **Kiểm tra đáp án**, **Xem lời giải**, và cảnh báo quay lại lý thuyết chương nền tảng khi sai liên tiếp ≥ 2 lần. |
| **M5. RAG Giáo trình 8 chương** | Hoàn thành | Truy xuất thực tế trên 8 chương (`db.chapters`) + 42 micro-lessons (`registry.js`), gắn link trích dẫn `#curriculum/<ch>/lens/...` và cảnh báo trung thực khi câu hỏi nằm ngoài giáo trình (0 trích dẫn bịa). |
| **M6. Trực quan hóa kiến thức** | Hoàn thành | Vẽ biểu đồ SVG trực tiếp trong khung chat (Chuẩn, Nhị thức, Poisson, DotPlot độ phân tán phương sai, Scatter + đường hồi quy OLS, miền bác bỏ kiểm định) kèm nút mở Phòng thí nghiệm tương ứng. |
| **M7. Ghi nhớ ngữ cảnh & Lịch sử** | Hoàn thành | Lưu nhiều hội thoại, chủ đề đã học, câu hỏi đã lưu tách biệt hoàn toàn theo `user.id` (`statlens_tutor2_<userId>`); nối ngữ cảnh chủ đề giữa các lượt hỏi liên tiếp. |
| **M8. Cố vấn học tập** | Hoàn thành | Lập kế hoạch ôn thi N ngày (mặc định 7 ngày) đọc trực tiếp từ tiến độ hoàn thành chương và lỗi Error DNA của sinh viên. |

## 2. Danh sách tệp đã tạo & chỉnh sửa

- **Tài liệu:** `docs/ai-tutor-2-analysis.md`, `docs/ai-tutor-2-design.md`, `docs/ai-tutor-2-handoff.md`.
- **Module lõi AI Tutor 2.0:** `js/modules/student/tutor2-store.js`, `js/modules/student/tutor2-rag.js`, `js/modules/student/tutor2-engine.js`.
- **Giao diện & điều hướng:** `student-ai-tutor.html`, `js/main.js` (thêm mục menu `Trợ giảng AI 2.0` tương thích 100% kiểm thử V12 của SV1), `css/student.css`.
- **Kiểm thử:** `tests/ai-tutor-2.test.mjs`, `tests/browser-test-runner.html` (**24/24 PASS, 0 FAIL, 0 lỗi console**; đã kiểm thử đủ TEST 1–TEST 8 kể cả màn hình điện thoại `390×844`).

## 3. Hướng dẫn cấu hình API, chạy cục bộ & triển khai

1. **Chạy cục bộ không cần cài đặt:** Mở thư mục gốc bằng VS Code Live Server hoặc `python -m http.server 5500` → đăng nhập Sinh viên (`23110123`, lớp `23CT1`) → bấm **Trợ giảng AI** (`student-ai-tutor.html`).
2. **Chạy kiểm thử:**
   - Trình duyệt: mở `/tests/browser-test-runner.html` (kỳ vọng `24/24 PASS`).
   - Node.js ≥ 18: `node --test tests/ai-tutor-2.test.mjs tests/v12-ask.test.mjs tests/chatbot-worker.test.mjs`.
3. **Bật AI Gemini trực tuyến (Cloudflare Workers):** Làm theo 3 lệnh trong `docs/CHATBOT_DEPLOY.md` (`wrangler login` → `wrangler secret put GEMINI_API_KEY` → `wrangler deploy` tại `workers/mentor-proxy/`), sau đó dán URL `*.workers.dev` vào **Quản trị viên → Cấu hình & Công tắc → Cấu hình Chatbot AI**.
4. **Triển khai GitHub Pages:** Merge nhánh `feature/sv2-team-assignment` vào nhánh phát hành (`dev` / `main`) của repo `phhuhoangthanh-tech/cse122-StatLens-PataPimm`.

## 4. Hạng mục chưa triển khai & lý do minh bạch

- **Nhập đề bài bằng hình ảnh (OCR):** Không dựng nút tải ảnh giả trên giao diện vì StatLens là web tĩnh trên GitHub Pages và chưa triển khai dịch vụ OCR/multimodal upload trên Cloudflare Worker. Khi deploy Worker có hỗ trợ gửi ảnh base64 lên Gemini `v1/interactions` ở giai đoạn sau, có thể bật thêm nút đính kèm ảnh thật.
- **Lưu trữ CSDL đám mây liên thiết bị:** Lịch sử hội thoại và hồ sơ Error DNA hiện lưu bằng `LocalStorage` theo trình duyệt (tách sạch theo tài khoản `user.id`), phù hợp với ràng buộc web tĩnh không server của đồ án CSE122.
