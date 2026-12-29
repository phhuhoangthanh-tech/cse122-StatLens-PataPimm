# Giai đoạn 1 — Phân tích hiện trạng & Phương án nâng cấp StatLens AI Tutor 2.0

## 1. Công nghệ & Kiến trúc hiện tại của dự án StatLens

- **Frontend:** Web tĩnh HTML5 + CSS3 + JavaScript ES Modules thuần (không framework), render công thức toán bằng **KaTeX 0.16.11**, hỗ trợ chế độ Sáng/Tối qua biến CSS (`css/style.css`, `css/student.css`, `css/lens.css`, `css/responsive.css`).
- **Dữ liệu & Phân quyền:** `db.json` (8 chương giáo trình, 42 micro-lessons qua `js/modules/curriculum/registry.js`, flashcards, quizzes, bộ dữ liệu mẫu) + `LocalStorage` (tiến độ sinh viên, `errorRecords` của Error DNA, `schemaVersion` migration trong `js/api.js`) + RBAC tập trung trong `js/permissions.js`.
- **Backend AI Proxy sẵn có:** Cloudflare Worker tại `workers/mentor-proxy/` kết nối Google Gemini (`gemini-helium` qua `v1/interactions` SSE, `store: false`, giữ `GEMINI_API_KEY` trong Cloudflare Secrets, CORS allowlist, Rate Limiter theo IP, Edge Cache).

## 2. Vị trí & Cơ chế hoạt động của Chatbot hiện có

| Thành phần | Vị trí tệp | Vai trò hiện tại |
|---|---|---|
| Trợ giảng trong bài học | `js/modules/curriculum/ask-ai.js` | Khung "Hỏi AI" gắn trong từng bài học LENS, lưu lịch sử theo bài (`statlens_chat:<userId>`). |
| Lõi quy tắc & chẩn đoán | `js/modules/student/tutor.js`, `mentor-context.js`, `tutor-teach.js`, `tutor-verify.js` | Chặn đánh giá độc lập, khớp 8 `TOPICS`, chẩn đoán lỗi theo bài (`diagnoseLearnerRationale`), kiểm chứng số học câu trả lời AI. |
| Tầng gọi Gemini SSE & chống XSS | `js/modules/student/tutor-remote.js`, `tutor-format.js`, `tutor-context.js` | Stream SSE từ Cloudflare Worker, format Markdown + KaTeX an toàn (OWASP LLM05), tự lùi về offline khi chưa cấu hình Worker hoặc lỗi mạng. |
| Điều hướng đường dẫn cũ | `js/modules/student/tutor-redirect.js` | Chuyển `#aitutor` sang đúng bài đang học trong `#curriculum` (được kiểm thử trong `tests/v12-ask.test.mjs`). |

## 3. Các hạn chế so với yêu cầu StatLens AI Tutor 2.0

1. **Thiếu không gian làm việc AI Tutor 2.0 độc lập:** Chưa có giao diện 2 cột đầy đủ (Sidebar lịch sử nhiều hội thoại, chủ đề đã học, câu hỏi đã lưu, Learning Insights + 5 Quick Actions) dành cho sinh viên ôn tổng hợp toàn môn.
2. **Chưa có Module Giải bài tập 9 bước có kiểm chứng toán:** Bản offline hiện mới trả lời theo 8 chủ đề mẫu; chưa tự phân tích dữ kiện bài toán (Chuẩn Z, Nhị thức, Poisson, Bayes, Khoảng tin cậy Z/t, Kiểm định 1 mẫu, Phương sai/Độ lệch chuẩn từ dãy số), kiểm tra thiếu dữ kiện và tính bằng thư viện toán xác định (`distribution.js`, `calculator.js`, `lens-math.js`).
3. **Phân loại lỗi sai chưa chuẩn hóa 6 nhóm & chưa nối sâu hồ sơ Error DNA:** `diagnoseLearnerRationale` chưa phân loại đủ 6 nhóm lỗi (khái niệm, chọn công thức, điều kiện áp dụng, tính toán, suy luận/kết luận, đọc bảng/biểu đồ) và chưa gợi ý bài tập tương tự sau khi sửa lỗi.
4. **Chưa có trình tạo bài tập cá nhân hóa (Module 4):** Chưa tạo được N bài tập theo chủ đề & 3 cấp độ (`Cơ bản`, `Trung bình`, `Nâng cao`) có gợi ý từng bước, chấm tương tác và cảnh báo quay lại nền tảng khi sai nhiều lần.
5. **Chưa có bộ truy xuất RAG toàn giáo trình 8 chương (Module 5):** `tutor-context.js` mới đọc 1 bài khi có sẵn `lessonId`, chưa tự tìm kiếm xuyên 8 chương / 42 bài / flashcards để trích dẫn nguồn thật và phân biệt rõ câu hỏi ngoài giáo trình.
6. **Chưa có trực quan hóa trực tiếp trong khung chat (Module 6):** Chưa vẽ biểu đồ SVG ngay trong tin nhắn AI (đường cong chuẩn, cột nhị thức/Poisson, độ phân tán phương sai, hồi quy tuyến tính, miền bác bỏ kiểm định) kèm nút mở nhanh phòng thí nghiệm tương ứng.
7. **Chưa duy trì ngữ cảnh chủ đề giữa các lượt hỏi nối tiếp & tách sạch theo tài khoản (Module 7):** Khi hỏi *"Phân phối chuẩn là gì?"* rồi hỏi tiếp *"Vậy độ lệch chuẩn có ý nghĩa gì?"*, chế độ offline chưa tự nối chủ đề trước đó.
8. **Chưa có Cố vấn học tập (Module 8):** Chưa dựng kế hoạch ôn thi N ngày (VD: 7 ngày trước thi) dựa trên tiến độ hoàn thành chương và lỗi Error DNA thật của từng sinh viên.

## 4. Phương án nâng cấp (tối giản, không phá vỡ mã cũ)

- **Không sửa phá vỡ `ask-ai.js` hay `tutor-redirect.js`:** Giữ nguyên 100% lối vào bài học của SV1 và toàn bộ kiểm thử `v12-ask.test.mjs`, `v12-tutor.test.mjs`.
- **Tạo trang chuyên dụng `student-ai-tutor.html`** (theo đúng cấu trúc `student-distribution-explorer.html`, `student-stats-calculator.html`) và gắn vào menu Sinh viên trong `js/main.js` với nhãn `Trợ giảng AI 2.0`.
- **Tái sử dụng triệt để công cụ đã có:** `distribution.js`, `calculator.js`, `lens-math.js`, `lens-content.js`, `registry.js`, `tutor.js`, `tutor-format.js`, `tutor-remote.js`, `workers/mentor-proxy/`.
- **Chiến lược Hybrid (Gemini Edge + Local Deterministic Engine):**
  - Mọi phép tính bài tập, truy xuất RAG 8 chương, phân loại 6 lỗi, sinh bài tập & kế hoạch ôn thi đều chạy **xác định, tức thì và kiểm thử được 100% trên trình duyệt** (không phụ thuộc mù quáng vào LLM).
  - Khi Quản trị viên bật Cloudflare Worker + Gemini, kết quả RAG + dữ liệu toán kiểm chứng được gửi kèm để Gemini diễn giải tự nhiên theo chuẩn sư phạm AI Tutor 2.0; khi offline, sinh viên vẫn dùng đầy đủ thực tế cả 8 module.
