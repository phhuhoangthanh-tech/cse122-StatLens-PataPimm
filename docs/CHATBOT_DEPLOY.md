# Hướng dẫn triển khai Chatbot AI StatLens (Cloudflare Workers + Gemini)

Tài liệu này hướng dẫn từng bước đưa proxy `workers/mentor-proxy/` lên **Cloudflare Workers** kết nối **Google Gemini (`gemini-helium` qua `v1` Interactions API)** và bật kết nối ngay trên giao diện Quản trị viên của StatLens.

## 1. Chuẩn bị tài khoản & khóa API (Miễn phí cho đồ án)

1. **Google AI Studio:** Truy cập `https://aistudio.google.com/apikey` → tạo 1 API Key (`GEMINI_API_KEY`).
2. **Cloudflare:** Tạo tài khoản miễn phí tại `https://dash.cloudflare.com/` (gói Workers Free hỗ trợ 100.000 lượt gọi/ngày).
3. **Node.js ≥ 18** (chỉ cần trên máy triển khai Worker; người học mở web tĩnh trên GitHub Pages không cần cài gì).

## 2. Chạy thử cục bộ (Local Dev)

```bash
cd workers/mentor-proxy
cp .dev.vars.example .dev.vars
# Mở .dev.vars và dán GEMINI_API_KEY thật của bạn (tệp này đã được .gitignore)
npx wrangler dev --port 8787
```

Kiểm tra nhanh endpoint sức khỏe:

```bash
curl http://127.0.0.1:8787/api/mentor/v1/health
```

Kết quả mong đợi: `{"ok":true,"service":"statlens-mentor-proxy","model":"gemini-helium","streaming":true,"configured":true}`.

## 3. Triển khai lên Cloudflare Workers (Production)

1. Kiểm tra danh sách tên miền được phép trong `workers/mentor-proxy/wrangler.toml` mục `ALLOWED_ORIGINS` (đảm bảo đã có URL GitHub Pages của bạn, ví dụ `https://phhuhoangthanh-tech.github.io` và/hoặc `https://ngquanghuy8907.github.io`).
2. Đăng nhập Cloudflare và nạp khóa bí mật vào **Cloudflare Secrets** (tuyệt đối không ghi key vào `wrangler.toml`):

```bash
cd workers/mentor-proxy
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

3. Sao chép URL Worker được in ra sau lệnh `deploy` (dạng `https://statlens-mentor-proxy.<subdomain>.workers.dev`).

## 4. Kết nối vào giao diện StatLens

1. Đăng nhập StatLens bằng vai trò **Quản trị viên (`statlens-admin-demo`)**.
2. Vào **Cấu hình & Công tắc** (`pages/admin/admin-distribution-config.html`) → mục **Cấu hình Chatbot AI (Cloudflare Workers + Gemini)**.
3. Dán URL Worker vừa deploy → bấm **Kiểm tra kết nối** để xác nhận độ trễ và `API Key trên Worker: Đã cấu hình`.
4. Tích chọn **Kích hoạt Gemini AI** → bấm **Lưu cấu hình AI** (mọi thay đổi được ghi nhật ký và có thể hoàn tác tại **Cỗ máy thời gian A2**).

## 5. Bảo mật & Quyền riêng tư đã áp dụng

- **Không lộ API Key:** `GEMINI_API_KEY` chỉ tồn tại trong Cloudflare Secrets và gửi tới Gemini qua HTTP header `x-goog-api-key` (không đặt trên URL query string).
- **Bảo vệ dữ liệu học sinh:** Frontend lọc allowlist tuyệt đối trước khi gửi (không gửi tên, MSSV, email, lớp học); Worker đặt `store: false` trên Gemini `v1/interactions` để máy chủ AI không lưu hội thoại.
- **Khóa đánh giá độc lập 2 lớp:** Cả trình duyệt (khóa khi có bài S đang mở nháp hoặc đang ở màn hình thi `#quiz` / `#curriculum/.../exam`) lẫn Worker (`403 ASSESSMENT_LOCKED`, `400 GUARDRAIL_BLOCKED` kể cả trên lịch sử và ngữ cảnh) đều chặn giải hộ. *(Lưu ý kiến trúc: ở bản web tĩnh không máy chủ xác thực, trạng thái thi được client gửi kèm; khi nâng lên hệ thống có backend đăng nhập thật cần gắn token đánh giá do server ký để chống gọi API trực tiếp.)*
- **Chống XSS từ đầu ra AI (OWASP LLM05):** Toàn bộ câu trả lời đi qua `formatSafeMentorMarkdown` (thoát HTML trước, lọc giao thức URL, chỉ cho phép thẻ allowlist + `data-katex`).
- **Rate Limiting & CORS chặt:** Giới hạn 20 lượt/60 giây bằng Cloudflare native `RATE_LIMITER` binding khóa theo SHA-256 IP (`CF-Connecting-IP`) chạy trước khi đọc/parse JSON; từ chối mọi `Origin` ngoài danh sách với HTTP `403`. *(Lưu ý: `caches.default` chỉ kích hoạt sau khi deploy lên Cloudflare Edge; ở `wrangler dev` cục bộ cache là no-op.)*

## 6. Sổ theo dõi hiệu năng (`PERF` Ledger)

Mọi tối ưu hiệu năng đã được thiết kế theo nguyên tắc đo được mới giữ:

| Hạng mục tối ưu | Cơ chế | Cách đo & ngưỡng mục tiêu |
|---|---|---|
| Giảm độ trễ chữ đầu tiên (TTFT) | SSE streaming trực tiếp từ `v1/interactions` + `gemini-helium` (`thinking_level: "minimal"`, `max_output_tokens: 650`) + `<link rel="preconnect">` | Xem nhãn `TTFT ... ms` trên bong bóng trả lời & header `Server-Timing: edge;dur=...` (mục tiêu TTFT < 1.000 ms). |
| Giảm tải & độ trễ câu hỏi lặp | Edge Cache (`caches.default`) khóa SHA-256 cho câu hỏi khái niệm 1 lượt (TTL 3600s; bỏ qua multi-turn & `diagnose`) | Kiểm tra header `X-Cache: MISS` → `HIT` (mục tiêu HIT < 50 ms, 0 lượt gọi Gemini lặp). |
| Giữ giao diện mượt khi stream (INP) | Cập nhật đúng 1 bong bóng DOM qua `requestAnimationFrame`; chỉ chạy `renderKatexIn(liveEl)` 1 lần khi nhận `done` | Đo Chrome DevTools Performance trace khi stream 400 từ có công thức LaTeX (mục tiêu INP ≤ 200 ms, 0 long task > 50 ms). |
| Không làm nặng tải trang ban đầu (LCP) | Khung `Hỏi AI` chỉ dựng khi người học mở trong thanh công cụ bài | Mở bài mà chưa bấm `Hỏi AI` thì không có yêu cầu mạng tới Worker. |

## 7. Chạy bộ kiểm thử tự động

- **Trên Node.js (≥ 18):**
  ```bash
  node --test tests/chatbot-worker.test.mjs tests/chatbot-client.test.mjs tests/lens.test.mjs tests/mentor-dna.test.mjs tests/v11-quality.test.mjs tests/v8-salc-ai.test.mjs
  ```
- **Trên trình duyệt (không cần Node.js):** Mở `tests/browser-test-runner.html` để chạy trực tiếp toàn bộ kiểm thử Worker (Web Standards), Client SSE, XSS, RBAC Admin và toàn bộ bộ test StatLens.

## 8. Ba trạng thái LOCAL, MOCK, LIVE (V12.1 đợt 07)

| Trạng thái | Khi nào | Nhãn trên câu trả lời |
|---|---|---|
| LOCAL | chưa bật dịch vụ, mất mạng, 429, 5xx, quá giờ, hoặc câu bị bộ kiểm số loại | `Hướng dẫn có sẵn • AI đang ngoại tuyến` |
| MOCK | bộ trả lời giả trong test (`adapter.kind = 'mock'`) | `MOCK • bộ trả lời giả` |
| LIVE | Worker có khóa trả lời thật | `AI trực tuyến (LIVE)` |

LIVE hiện là **NOT_RUN**: chưa có khóa, chưa gọi Gemini lần nào. Mã `gemini-helium` trong cấu hình chưa được đối chiếu với nhà cung cấp; kiểm lại tên mô hình và giá trước khi bật.

Số trong câu trả lời được `js/modules/student/tutor-verify.js` đối chiếu với dữ kiện đang xem và nội dung bài trước khi hiện. Bộ kiểm không phát hiện được lý giải sai dùng đúng số.
