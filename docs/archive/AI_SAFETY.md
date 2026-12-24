# Kiến trúc An toàn AI & Guardrails — StatLens LENS Mentor

## 1. Trạng thái hiện tại (minh bạch)

- **Chế độ đang hoạt động:** `Gợi ý theo quy tắc (Demo — offline)`.
- **Không gọi API LLM trực tiếp từ trình duyệt:** không có API key bí mật nào trong `js/`, `db.json`, `localStorage`, URL hay GitHub repository.
- **Lý do kiến trúc:** GitHub Pages chỉ phục vụ tệp tĩnh. Nếu mở rộng kết nối LLM thật (ví dụ Gemini API) trong giai đoạn sau, bắt buộc đi qua một endpoint server/serverless riêng giữ secret ở biến môi trường server, áp dụng CORS đúng origin, rate-limit và kiểm tra schema JSON.

## 2. Các hàng rào bảo vệ đã triển khai và kiểm thử (`tests/lens.test.mjs`)

1. **Khóa giải hộ trong đánh giá độc lập (`assessmentMode = 'independent'`):**
   - Trong câu hỏi chuyển giao (Transfer) ở bước S và bài thi thử, UI tắt nút gợi ý trước khi nộp và hàm `evaluateMentorRequest` chặn hoàn toàn việc trả lời gợi ý.
2. **Toán học xác định (Deterministic Math):**
   - Toàn bộ số liệu thống kê (x̄, s, SE, CI, t, p-value, Bayes posterior, CLT, A/B, OLS) được tính từ `js/modules/distribution.js`, `js/modules/calculator.js` và `js/modules/lens-math.js` đã qua unit test; không giao phép tính cho LLM.
3. **Chống Prompt Injection & XSS:**
   - Từ chối các chuỗi yêu cầu bỏ qua chỉ dẫn hệ thống hoặc lộ bí mật; toàn bộ phản hồi hiển thị đều đi qua `escapeHtml` và `sanitizeUrl`.
4. **Quyền riêng tư (Privacy):**
   - Payload gửi cho Mentor không chứa họ tên, mã SV, email, số điện thoại, IP hay GPS.
   - Chế độ khách (`guest`) không ghi tiến độ vào hồ sơ sinh viên.
   - Xuất dữ liệu thử nghiệm (`exportAnonymizedPilotCSV`) dùng mã ẩn danh và trung hòa CSV formula injection (`=`, `+`, `-`, `@`).
