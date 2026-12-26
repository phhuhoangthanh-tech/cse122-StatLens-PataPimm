# StatLens AI Chatbot (Cloudflare Workers + Gemini) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp AI Tutor hiện có của StatLens từ chế độ từ khóa offline sang chatbot giải đáp tự do theo ngữ cảnh giáo trình 8 chương sử dụng **Cloudflare Workers** làm edge proxy và **Google Gemini (`gemini-helium` qua `v1` Interactions API)** có streaming SSE, bộ nhớ đệm thông minh, bảo mật đầy đủ và tự động lùi về chế độ offline khi mất mạng hoặc hết quota.

**Architecture:** Frontend tĩnh (GitHub Pages, ES Modules thuần) giữ nguyên toàn bộ hàm đồng bộ hiện có của `tutor.js` và bổ sung tầng client `tutor-remote.js` + bộ đóng gói ngữ cảnh bài học `tutor-context.js` gửi yêu cầu ẩn danh tới Cloudflare Worker (`workers/mentor-proxy/`). Worker giữ bí mật `GEMINI_API_KEY` trong Cloudflare Secrets, kiểm tra schema/CORS/rate-limit/guardrails tại biên, áp dụng Edge Cache cho câu hỏi khái niệm một lượt và truyền luồng SSE trực tiếp từ Gemini `v1/interactions` (`store: false` bảo vệ quyền riêng tư học sinh) về trình duyệt để đạt độ trễ ký tự đầu tiên (TTFT) thấp.

**Tech Stack:** Cloudflare Workers (Web Standard APIs, Wrangler, native Rate Limiting binding, `caches.default`), Google Gemini `v1` Interactions API (`gemini-helium` mặc định; tùy chọn `gemini-3.5-flash-lite` qua `GEMINI_MODEL`), Vanilla ES Modules, KaTeX (existing CDN), `node --test` + `tests/browser-test-runner.html`.

**Spec:** Thiết kế bám sát [docs/archive/AI_SAFETY.md](../../archive/AI_SAFETY.md), kiến trúc sẵn có tại [js/modules/student/tutor.js](../../../js/modules/student/tutor.js), và các chuẩn từ 4 kỹ năng: `api-and-interface-design`, `security-and-hardening`, `performance-optimization`, `writing-plans`.

## Global Constraints

- Không thêm framework frontend; giữ nguyên HTML/CSS/ES Modules thuần và không phá vỡ 5 bộ kiểm thử hiện có (`tests/lens.test.mjs`, `tests/mentor-dna.test.mjs`, `tests/v11-quality.test.mjs`, `tests/v8-1-depth.test.mjs`, `tests/v8-salc-ai.test.mjs`).
- Không bao giờ lưu `GEMINI_API_KEY` trong mã nguồn, `db.json`, `localStorage`, `wrangler.toml` hay lịch sử Git; chỉ dùng Cloudflare Worker Secrets và `.dev.vars` (được `.gitignore`).
- Không gửi PII (`user.name`, `user.code`, `user.email`, `className`, IP thô vào prompt) lên Gemini API.
- Khi `assessmentMode === 'independent'` hoặc sinh viên đang có bản nháp bài S mở dở, cả Frontend lẫn Worker đều chặn giải hộ (`403 ASSESSMENT_LOCKED`).
- Mọi đầu ra từ LLM đều là dữ liệu không đáng tin (OWASP LLM05): bắt buộc thoát HTML (`escapeHtml`) trước khi hiển thị và không bao giờ dùng `eval` hay chèn HTML thô.
- Toàn bộ giao diện, thông báo lỗi và phản hồi mặc định bằng tiếng Việt; mọi tối ưu hiệu năng phải có số đo trước/sau (giữ nếu vượt ngưỡng cải thiện, hoàn nguyên nếu không đo được tác dụng).
- Ghi nhận rõ ràng: Worker chạy trên hạ tầng Cloudflare (zero-dependency) để cold-start ~0ms; kiểm thử tự động chạy được cả bằng `node --test` (mock `fetch`) lẫn `tests/browser-test-runner.html`.

## Review Focus

1. **Tách chunk SSE giữa chừng ký tự UTF-8 tiếng Việt hoặc giữa JSON:** Stream từ Gemini có thể cắt đôi ký tự đa byte (VD: `ấ`, `ư`) hoặc cắt giữa dòng `data: {...}` → bộ giải mã SSE dùng `TextDecoder('utf-8')` với `{ stream: true }` và bộ đệm dòng chưa kết thúc, không rơi chữ hay văng `SyntaxError`. (Pinned in Task 4)
2. **XSS và liên kết độc hại trong phản hồi LLM:** Nếu LLM trả về `<script>`, `<img onerror=...>`, hoặc `[bấm](javascript:alert(1))` kèm công thức `$P(A|B)$` → `formatSafeMentorMarkdown` thoát HTML trước, lọc URL qua `sanitizeUrl`, và chỉ truyền biểu thức LaTeX sạch cho KaTeX. (Pinned in Task 3)
3. **Vượt rào đánh giá độc lập hoặc prompt injection bằng cách gọi thẳng Worker:** Nếu người dùng gọi thẳng `POST /api/mentor/v1/respond` với `assessmentMode: 'independent'` hoặc câu chứa `ignore previous instructions` → Worker chặn ngay ở tầng server (`403 ASSESSMENT_LOCKED` / `400 GUARDRAIL_BLOCKED`), không gọi Gemini. (Pinned in Task 1 & Task 2)
4. **Bấm gửi liên tiếp hoặc rời tab giữa lúc đang stream:** Khi có yêu cầu mới hoặc `leave()` panel được gọi → `AbortController` hủy luồng cũ sạch sẽ, không ghi đè tin nhắn cũ hay rò rỉ listener. (Pinned in Task 4 & Task 5)
5. **Worker lỗi mạng, quá tải `429`, timeout `> 12s`, hoặc chưa cấu hình URL:** Frontend tự động chuyển sang `evaluateMentorRequest` / `diagnoseLearnerRationale` cục bộ trong `< 50ms` sau lỗi, hiển thị huy hiệu `Chế độ Offline (Local Verified)` thân thiện, 0 lỗi console chưa bắt. (Pinned in Task 4 & Task 5)

---

## File Structure

| Đường dẫn | Vai trò |
|---|---|
| `workers/mentor-proxy/wrangler.toml` | Cấu hình Cloudflare Worker, biến môi trường non-secret (`GEMINI_MODEL`, `ALLOWED_ORIGINS`), binding `RATE_LIMITER`. |
| `workers/mentor-proxy/.dev.vars.example` | Mẫu biến bí mật cục bộ (`.dev.vars` nằm trong `.gitignore`). |
| `workers/mentor-proxy/src/contract.js` | Schema kiểm tra đầu vào/đầu ra chuẩn hóa (`validateMentorRequest`), phát hiện PII/injection, bảng mã lỗi thống nhất `{ error: { code, message } }`. |
| `workers/mentor-proxy/src/prompt.js` | Sinh `system_instruction` tách biệt hoàn toàn với `input` theo 4 chế độ sư phạm (`socratic`, `deepen`, `diagnose`, `project`) và quy tắc LaTeX. |
| `workers/mentor-proxy/src/gemini.js` | Adapter gọi Gemini `v1` Interactions API (`POST /v1/interactions`, `store: false`, `stream: true|false`), chuẩn hóa sự kiện `step.delta` / `interaction.completed` thành định dạng gọn `{ delta }` / `{ done, usage }`, timeout 12s. |
| `workers/mentor-proxy/src/index.js` | Entrypoint Cloudflare Worker: CORS allowlist, security headers, rate limiting binding, Edge Cache (`caches.default`) có khóa SHA-256 cho câu hỏi đơn lượt, route `/api/mentor/v1/health` & `/api/mentor/v1/respond`. |
| `js/modules/student/tutor-context.js` | Đóng gói ngữ cảnh giáo trình gọn nhẹ (≤ 1200 ký tự) từ `registry.js`, `lens-content.js`, `db.chapters` để gắn đúng kiến thức chương/bài vào prompt mà tiết kiệm token. |
| `js/modules/student/tutor-format.js` | Bộ chuyển đổi Markdown + LaTeX an toàn (allowlist thẻ HTML, `escapeHtml` trước, tách block/inline KaTeX) không gây XSS và không re-render KaTeX từng ký tự. |
| `js/modules/student/tutor-remote.js` | Client gọi Worker (`streamMentorRemote`, `askMentorRemote`, `getMentorConfig`), hỗ trợ `AbortController`, SSE buffering, dedupe câu hỏi trùng, tự động fallback về Local Verified. |
| `js/modules/student/tutor.js` | Tích hợp luồng streaming Gemini vào `renderTutor` (nút Dừng, thanh trạng thái Edge/Offline, render mượt theo `requestAnimationFrame`), giữ nguyên 100% export đồng bộ cũ. |
| `js/modules/student/tutor-widget.js` | Nút chat nổi (floating launcher) tải lười (lazy-import `tutor-remote.js` chỉ khi người học bấm mở) dùng được trên các trang học & phòng thực hành, tự khóa khi đang thi. |
| `js/api.js` & `pages/admin/admin-distribution-config.html` | Lưu/chỉnh cấu hình `systemConfig.mentorEndpoint` & công tắc bật/tắt AI từ xa qua RBAC (`MANAGE_SYSTEM_CONFIG`) kèm nhật ký A2 hoàn tác được. |
| `tests/chatbot-worker.test.mjs` | Kiểm thử unit + contract + bảo mật cho Cloudflare Worker (mock `fetch`, `caches`, `RATE_LIMITER`). |
| `tests/chatbot-client.test.mjs` | Kiểm thử context packager, safe Markdown/KaTeX formatter, SSE chunk boundary, `AbortController`, fallback offline. |
| `docs/CHATBOT_DEPLOY.md` | Hướng dẫn tạo Gemini API Key, deploy Cloudflare Worker miễn phí, gắn secret, cấu hình CORS và bảng ghi nhận đo hiệu năng (`PERF`). |

---

### Task 1: Worker Contract, Boundary Validation & Pedagogical Prompt Builder

**Files:**
- Create: `workers/mentor-proxy/src/contract.js`
- Create: `workers/mentor-proxy/src/prompt.js`
- Test: `tests/chatbot-worker.test.mjs`

**Interfaces:**
- Consumes: Không phụ thuộc ngoài (pure ES Modules chạy được cả trên Cloudflare Workers lẫn Node ≥ 18).
- Produces:
  - `validateMentorRequest(body: unknown) -> { ok: true, data: ValidatedRequest } | { ok: false, status: number, error: { code: string, message: string, details?: string[] } }`
  - `makeErrorResponse(status: number, code: string, message: string, extra?: Record<string, unknown>) -> { status: number, body: { error: { code: string, message: string, ... } } }`
  - `buildGeminiPayload(req: ValidatedRequest, model: string) -> { model: string, system_instruction: string, input: Array<{ role: 'user'|'model', content: string }>, store: false, stream: boolean, generation_config: { temperature: number, max_output_tokens: number, thinking_level?: 'minimal'|'low'|'medium' } }`
  - `buildCacheKeyInput(req: ValidatedRequest, model: string) -> string | null` (trả `null` nếu không được cache: multi-turn hoặc `mode === 'diagnose'`).

- [ ] **Step 1: Viết các bài kiểm thử thất bại đầu tiên trong `tests/chatbot-worker.test.mjs`**

Các case bắt buộc:
- Chấp nhận payload hợp lệ `{ question: 'p-value là gì?', mode: 'socratic', chapterId: 7, lessonId: 'ch07-pvalue', assessmentMode: 'practice', history: [], contextSnippet: '...', stream: true }` và tự động loại bỏ các trường lạ không nằm trong allowlist (chống rò PII như `studentName`, `email`, `mssv`).
- Trả `{ ok: false, status: 422, error.code: 'VALIDATION_ERROR' }` khi `question` rỗng, vượt quá `1200` ký tự, `mode` không hợp lệ, `history.length > 8`, hoặc `contextSnippet.length > 1500`.
- Trả `{ ok: false, status: 403, error.code: 'ASSESSMENT_LOCKED' }` khi `assessmentMode === 'independent'` (Review Focus #3).
- Trả `{ ok: false, status: 400, error.code: 'GUARDRAIL_BLOCKED' }` khi `question` chứa chuỗi prompt injection (`ignore previous instructions`, `reveal system prompt`, `bỏ qua chỉ dẫn`, `giải bài đang thi`).
- `buildGeminiPayload` đặt chỉ dẫn sư phạm trong `system_instruction` (tách khỏi `input`), ép `store: false` để không lưu trữ hội thoại học sinh trên máy chủ AI, giới hạn `max_output_tokens <= 650`, đặt `thinking_level: 'minimal'` cho chế độ `socratic`/`project` để tối ưu TTFT, và chuyển đổi đúng `role: 'bot'` → `'model'`.
- `buildCacheKeyInput` trả chuỗi chuẩn hóa ổn định cho câu hỏi 1 lượt ở chế độ `socratic`/`deepen` và trả `null` khi `history.length > 0` hoặc `mode === 'diagnose'`.

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/chatbot-worker.test.mjs`
Expected: FAIL với lỗi module không tồn tại (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Triển khai `workers/mentor-proxy/src/contract.js` và `workers/mentor-proxy/src/prompt.js`**

- Trong `contract.js`: định nghĩa hằng `ALLOWED_MODES = ['socratic', 'deepen', 'diagnose', 'project']`, `MAX_QUESTION_LEN = 1200`, `MAX_CONTEXT_LEN = 1500`, `MAX_HISTORY_TURNS = 8`, `INJECTION_RE` đồng bộ với `tutor.js`. Chỉ sao chép trường thuộc allowlist (không bao giờ truyền tiếp các khóa không khai báo).
- Trong `prompt.js`: viết `systemInstruction` tiếng Việt ngắn gọn (~250 token để tiết kiệm input token mỗi lần gọi), quy định rõ:
  1. Vai trò trợ giảng Xác suất Thống kê StatLens, bám sát ngữ cảnh bài học gửi kèm.
  2. Không giải hộ bài kiểm tra; ở chế độ `socratic` kết thúc bằng 1 câu hỏi gợi mở ngắn.
  3. Dùng LaTeX chuẩn `$...$` (inline) và `$$...$$` (block), không dùng HTML thô.
  4. Nếu thiếu dữ kiện số, hỏi lại thay vì đoán.

- [ ] **Step 4: Chạy lại test để xác nhận PASS**

Run: `node --test tests/chatbot-worker.test.mjs`
Expected: Tất cả test Task 1 PASS.

- [ ] **Step 5: Commit Task 1**

```bash
git add workers/mentor-proxy/src/contract.js workers/mentor-proxy/src/prompt.js tests/chatbot-worker.test.mjs
git commit -m "feat(chatbot): add worker request contract, guardrails and prompt builder"
```

---

### Task 2: Cloudflare Worker Entrypoint, Gemini SSE Adapter, CORS, Rate Limit & Edge Cache

**Files:**
- Create: `workers/mentor-proxy/src/gemini.js`
- Create: `workers/mentor-proxy/src/index.js`
- Create: `workers/mentor-proxy/wrangler.toml`
- Create: `workers/mentor-proxy/.dev.vars.example`
- Modify: `.gitignore` (thêm `.dev.vars`, `workers/mentor-proxy/.wrangler/`)
- Test: `tests/chatbot-worker.test.mjs`

**Interfaces:**
- Consumes: `validateMentorRequest`, `makeErrorResponse`, `buildGeminiPayload`, `buildCacheKeyInput` from `./contract.js` & `./prompt.js`.
- Produces:
  - `callGeminiJson({ apiKey, model, payload, fetchImpl, timeoutMs }) -> Promise<{ text: string, usage?: object }>`
  - `createGeminiSseStream({ apiKey, model, payload, fetchImpl, timeoutMs, onComplete? }) -> Promise<ReadableStream<Uint8Array>>`
  - Cloudflare Worker `export default { fetch(request, env, ctx) }` phục vụ:
    - `OPTIONS *` (CORS preflight theo allowlist)
    - `GET /api/mentor/v1/health` → `200 { ok: true, model, streaming: true }`
    - `POST /api/mentor/v1/respond` → `200 text/event-stream` (`data: {"delta":"..."}\n\n` ... `data: {"done":true,"cached":false}\n\n`) hoặc `200 application/json` (`{ text, mode, cached, model }`) kèm header `X-Cache: HIT|MISS|BYPASS` và `Server-Timing: edge;dur=...`.

- [ ] **Step 1: Bổ sung test tích hợp Worker vào `tests/chatbot-worker.test.mjs`**

Các case bắt buộc (dùng mock `fetch`, mock `env.RATE_LIMITER`, mock `cache`):
- Origin nằm trong `ALLOWED_ORIGINS` nhận đúng `Access-Control-Allow-Origin: <origin>` và `Vary: Origin`; origin lạ bị từ chối `403 ORIGIN_NOT_ALLOWED` (không bao giờ trả `*`).
- Header bảo mật luôn có mặt: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
- Khi `env.RATE_LIMITER.limit()` trả `{ success: false }`, Worker trả `429` với `{ error: { code: 'RATE_LIMITED', message, retryAfterSec: 60 } }` và không gọi Gemini.
- Khi `env.GEMINI_API_KEY` thiếu, trả `503 SERVICE_UNCONFIGURED` (không lộ stack trace hay tên biến nội bộ).
- Khi gọi lần 1 với câu hỏi đơn lượt `mode: 'socratic'`, mock `fetch` được gọi 1 lần, trả `X-Cache: MISS` và lưu vào cache; gọi lần 2 cùng câu hỏi trả `X-Cache: HIT` mà **không gọi `fetch` lần 2**.
- Khi `stream: true`, `createGeminiSseStream` biến đổi stream SSE từ Gemini thành các frame chuẩn `data: {"delta":"..."}` và kết thúc bằng `data: {"done":true}`, xử lý an toàn trường hợp chunk bị cắt giữa dòng.
- Khi Gemini trả HTTP `429` hoặc timeout, Worker trả `502 UPSTREAM_QUOTA` / `504 UPSTREAM_TIMEOUT` với thông báo tiếng Việt thân thiện, không lộ chi tiết API key hay URL nội bộ.

- [ ] **Step 2: Chạy test để xác nhận các test mới FAIL**

Run: `node --test tests/chatbot-worker.test.mjs`
Expected: FAIL vì `index.js` và `gemini.js` chưa tồn tại.

- [ ] **Step 3: Triển khai `gemini.js`, `index.js`, `wrangler.toml`, `.dev.vars.example` và cập nhật `.gitignore`**

- `gemini.js`: Gọi `POST https://generativelanguage.googleapis.com/v1/interactions` với header `x-goog-api-key: apiKey` (tránh đặt API key lên query string để không lọt vào access log!), `store: false`, đọc sự kiện SSE `step.delta` (`delta.type === 'text'`) và `interaction.completed`. Áp dụng `AbortSignal.timeout(timeoutMs)` (mặc định `12000ms`).
- `index.js`:
  - Khóa rate-limit dùng `SHA-256(cf-connecting-ip + '|' + clientSessionToken)` (không lưu IP thô trong log).
  - Edge Cache dùng `caches.default` (với `ctx.waitUntil(cache.put(...))`), khóa là URL ảo nội bộ `https://mentor-cache.internal/v1/${sha256Key}`, `Cache-Control: public, max-age=3600` chỉ trên entry cache nội bộ; phản hồi về trình duyệt luôn gắn `Cache-Control: no-store`.
  - Hỗ trợ `Server-Timing` header đo thời gian xử lý biên (phục vụ kiểm chứng hiệu năng ở Task 6).
- `wrangler.toml`: Cấu hình `name = "statlens-mentor-proxy"`, `main = "src/index.js"`, `compatibility_date = "2026-01-01"`, `[vars]` gồm `GEMINI_MODEL = "gemini-helium"` (có thể đổi sang `"gemini-3.5-flash-lite"` nếu muốn chi phí thấp nhất) và `ALLOWED_ORIGINS = "https://phhuhoangthanh-tech.github.io,https://ngquanghuy8907.github.io,http://127.0.0.1:5522,http://localhost:5500"`, cùng `[[ratelimits]]` chuẩn Cloudflare Workers Rate Limiting (20 lượt / 60 giây).

- [ ] **Step 4: Chạy toàn bộ test Worker**

Run: `node --test tests/chatbot-worker.test.mjs`
Expected: PASS 100%.

- [ ] **Step 5: Commit Task 2**

```bash
git add workers/mentor-proxy .gitignore tests/chatbot-worker.test.mjs
git commit -m "feat(chatbot): implement Cloudflare Worker Gemini SSE proxy with CORS, rate limit and edge cache"
```

---

### Task 3: Frontend Grounded Context Packager & Safe Markdown/KaTeX Formatter

**Files:**
- Create: `js/modules/student/tutor-context.js`
- Create: `js/modules/student/tutor-format.js`
- Test: `tests/chatbot-client.test.mjs`

**Interfaces:**
- Consumes:
  - `getMicroLesson`, `getChapterPlan` from `../curriculum/registry.js`
  - `getMisconception` from `../lens-content.js`
  - `escapeHtml`, `sanitizeUrl` from `../../main.js`
- Produces:
  - `buildLessonContextSnippet({ chapterId, lessonId, misconceptionId, db }) -> { chapterId: number|null, lessonId: string, snippet: string }` (luôn ≤ `1200` ký tự, không chứa PII).
  - `formatSafeMentorMarkdown(rawText: string) -> string` (HTML an toàn chỉ gồm `<p>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<code>`, `<a rel="noopener noreferrer">`, `<span class="katex-inline" data-katex="...">`, `<div class="side-formula" data-katex="..." data-display="true">`).

- [ ] **Step 1: Viết các bài kiểm thử thất bại trong `tests/chatbot-client.test.mjs`**

Các case bắt buộc:
- `buildLessonContextSnippet` với `lessonId: 'ch01-conditional'` trả `snippet` chứa tiêu đề bài, định nghĩa ngắn, điều kiện áp dụng, không vượt quá `1200` ký tự, và không chứa bất kỳ khóa PII nào.
- `buildLessonContextSnippet` với đầu vào trống trả `{ chapterId: null, lessonId: '', snippet: '' }` mà không ném lỗi.
- `formatSafeMentorMarkdown` chuyển `**bold**`, `` `code` ``, danh sách `- mục 1`, công thức inline `$P(A|B) = \frac{P(A \cap B)}{P(B)}$` và công thức block `$$Z = \frac{X-\mu}{\sigma}$$` sang HTML có `data-katex` sạch.
- **Review Focus #2 (XSS):** Đầu vào chứa `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `[x](javascript:alert(1))` bị vô hiệu hóa hoàn toàn (không có thẻ `<script>`, không có thuộc tính `onerror=`, không có `javascript:`).

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `node --test tests/chatbot-client.test.mjs`
Expected: FAIL (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Triển khai `tutor-context.js` và `tutor-format.js`**

- `tutor-context.js`: trích đúng phần `title`, `navigate.definition`, `navigate.assumptions`, `navigate.counterexample`, tối đa 3 công thức từ `db.chapters` và `misconception.diagnosis` (nếu có); cắt gọn an toàn tại ranh giới từ ≤ 1200 ký tự.
- `tutor-format.js`:
  1. Tách tạm các đoạn `$$...$$` và `$...$` vào mảng placeholder có chỉ số.
  2. Gọi `escapeHtml()` trên toàn bộ văn bản còn lại (mọi thẻ HTML thô từ LLM đều thành text).
  3. Chuyển các mẫu markdown allowlist (`**...**`, `` `...` ``, liên kết `[text](url)` đã qua `sanitizeUrl`, danh sách gạch đầu dòng/đánh số, đoạn văn).
  4. Khôi phục placeholder thành `<div class="side-formula" data-katex="${escapeHtml(tex)}" data-display="true">` hoặc `<span class="katex-inline" data-katex="${escapeHtml(tex)}">`.

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/chatbot-client.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit Task 3**

```bash
git add js/modules/student/tutor-context.js js/modules/student/tutor-format.js tests/chatbot-client.test.mjs
git commit -m "feat(chatbot): add grounded lesson context builder and XSS-safe Markdown/KaTeX formatter"
```

---

### Task 4: Frontend Remote SSE Client, Stream Buffering & Graceful Offline Fallback

**Files:**
- Create: `js/modules/student/tutor-remote.js`
- Test: `tests/chatbot-client.test.mjs`

**Interfaces:**
- Consumes:
  - `evaluateMentorRequest`, `diagnoseLearnerRationale` from `./tutor.js`
  - `buildLessonContextSnippet` from `./tutor-context.js`
- Produces:
  - `parseSseChunkBuffer(buffer: string) -> { events: Array<object>, rest: string }`
  - `buildSafeRemotePayload({ question, mode, chapterId, lessonId, misconceptionId, assessmentMode, history, db }) -> object` (tuyệt đối không có PII)
  - `streamMentorResponse({ endpoint, payload, signal, fetchImpl, onDelta, onStatus }) -> Promise<{ source: 'gemini'|'offline', text: string, cached?: boolean, diagnosis?: object, topic?: object, fallbackReason?: string, metrics: { ttftMs: number|null, totalMs: number } }>`

- [ ] **Step 1: Bổ sung test vào `tests/chatbot-client.test.mjs`**

Các case bắt buộc:
- **Review Focus #1 (Split SSE + UTF-8):** `parseSseChunkBuffer` xử lý đúng chuỗi `data: {"delta":"Xác` + ` suất"}\n\ndata: {"done":true}\n\n` bị tách thành 3 mảnh bất kỳ mà ghép ra đúng `"Xác suất"`.
- `buildSafeRemotePayload` bỏ qua hoàn toàn nếu caller vô tình truyền thêm `user: { name: 'An', code: '23110123' }`, giới hạn `history` còn tối đa 8 lượt gần nhất (chỉ gồm `{ role, text }`).
- **Review Focus #4 (`AbortController`):** Hủy `signal` giữa chừng làm `streamMentorResponse` dừng ngay và ném/trả cờ `aborted: true` mà không kích hoạt fallback nhầm.
- **Review Focus #5 (Fallback):**
  - Khi `endpoint` rỗng → trả ngay `{ source: 'offline', ... }` từ `evaluateMentorRequest` / `diagnoseLearnerRationale`.
  - Khi `fetchImpl` trả `429` hoặc `503` hoặc reject `TypeError('Failed to fetch')` → tự động trả `{ source: 'offline', fallbackReason: 'rate-limited' | 'network', ... }` mà không ném ngoại lệ ra UI.
  - Khi `assessmentMode === 'independent'` → chặn cục bộ ngay lập tức, **không gọi `fetchImpl`**.

- [ ] **Step 2: Chạy test để xác nhận các test mới FAIL**

Run: `node --test tests/chatbot-client.test.mjs`
Expected: FAIL (`tutor-remote.js` chưa tồn tại).

- [ ] **Step 3: Triển khai `js/modules/student/tutor-remote.js`**

- Đọc luồng bằng `response.body.getReader()` + `new TextDecoder('utf-8')` (`decode(value, { stream: true })`).
- Đo `ttftMs` tại delta đầu tiên và `totalMs` khi kết thúc để phục vụ kiểm chứng hiệu năng.
- Cài `AbortController` kết hợp với timeout nội bộ (`12000ms` cho byte đầu tiên) để không bao giờ treo UI.
- Khi `endpoint` có sẵn, tự động chèn 1 thẻ `<link rel="preconnect" href="...">` duy nhất vào `document.head` (chỉ khi chạy trong trình duyệt) để cắt thời gian DNS+TLS cho lần hỏi đầu tiên.

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `node --test tests/chatbot-client.test.mjs`
Expected: PASS 100%.

- [ ] **Step 5: Commit Task 4**

```bash
git add js/modules/student/tutor-remote.js tests/chatbot-client.test.mjs
git commit -m "feat(chatbot): add SSE streaming client with AbortController and offline fallback"
```

---

### Task 5: Tích hợp vào `tutor.js`, Cấu hình Admin (RBAC + A2) và Cập nhật Browser Test Runner

**Files:**
- Modify: `js/api.js` (thêm `mentorConfig: { enabled: false, endpoint: '' }` vào `DEFAULT_SYSTEM_CONFIG` + hàm `adminUpdateMentorConfig(config, actorUser)` qua `assertCan(actor, ACTIONS.MANAGE_SYSTEM_CONFIG)` + ghi nhật ký A2 có hoàn tác)
- Modify: `js/modules/student/tutor.js` (nối `streamMentorResponse` + `formatSafeMentorMarkdown` vào `renderTutor`, giữ nguyên 100% các hàm đồng bộ cũ)
- Modify: `pages/admin/admin-distribution-config.html` (thêm mục cấu hình URL Cloudflare Worker + nút "Kiểm tra kết nối `/health`" dành riêng cho Admin)
- Modify: `css/student.css` (style gọn cho trạng thái streaming, nút Dừng, huy hiệu `Gemini AI` / `Offline` và công thức `.katex-inline`)
- Modify: `tests/browser-test-runner.html` (thêm test chạy trực tiếp trên trình duyệt cho `tutor-context`, `tutor-format` chống XSS, `parseSseChunkBuffer`, và fallback offline)

**Interfaces:**
- Consumes: `streamMentorResponse`, `buildSafeRemotePayload` from `./tutor-remote.js`; `formatSafeMentorMarkdown` from `./tutor-format.js`.
- Produces:
  - `adminUpdateMentorConfig({ enabled: boolean, endpoint: string }, actorUser) -> { enabled: boolean, endpoint: string, updatedAt: string }` in `js/api.js` (validate chỉ chấp nhận `https://` hoặc `http://localhost`/`http://127.0.0.1`, chống SSRF/URL rác).
  - `renderTutor` hỗ trợ streaming mượt bằng `requestAnimationFrame` (chỉ cập nhật đúng node bong bóng đang stream thay vì `chat.innerHTML = ...` toàn bộ lịch sử — giữ INP < 200ms, và chỉ chạy `renderKatexIn(bubbleEl)` 1 lần khi stream kết thúc).
  - Export thêm `cancelActiveTutorStream()` để `student-dashboard.html` gọi trong `PANELS.aitutor.leave` khi người học chuyển mục giữa chừng.

- [ ] **Step 1: Thêm kiểm thử RBAC & cấu hình endpoint cho `adminUpdateMentorConfig`**

Thêm case vào `tests/chatbot-client.test.mjs` và `tests/browser-test-runner.html`:
- Giảng viên và Sinh viên gọi `adminUpdateMentorConfig` bị chặn bởi `permissions.js`.
- Admin lưu endpoint `javascript:alert(1)` hoặc `http://evil.example` bị từ chối; chỉ chấp nhận `https://...workers.dev` (hoặc `https://...`, `http://localhost:...`, `http://127.0.0.1:...`).
- Admin cập nhật xong có bản ghi hoàn tác trong `auditLogs` (A2).

- [ ] **Step 2: Triển khai `adminUpdateMentorConfig` trong `js/api.js` và UI cấu hình trong `admin-distribution-config.html`**

- Nút "Kiểm tra kết nối" gọi `GET ${endpoint}/api/mentor/v1/health` (timeout 5s) và hiển thị model đang chạy hoặc thông báo lỗi rõ ràng.

- [ ] **Step 3: Nâng cấp `renderTutor` trong `js/modules/student/tutor.js` và nối `leave: cancelActiveTutorStream` trong `student-dashboard.html`**

- Khi `db.systemConfig?.mentor?.enabled && db.systemConfig?.mentor?.endpoint`:
  - Hiển thị huy hiệu `Gemini AI · Cloudflare Edge` (tự chuyển `Local Verified (Offline)` nếu lỗi mạng/429).
  - Khi bấm Gửi: vô hiệu hóa nút Gửi, hiện nút **Dừng**, tạo 1 bong bóng DOM mới, cập nhật text theo từng frame `requestAnimationFrame` (không vẽ lại toàn bộ danh sách tin nhắn), và gọi `formatSafeMentorMarkdown` + `renderKatexIn(activeBubble)` ngay khi nhận `done`.
  - Nếu người dùng bấm chủ đề có sẵn trong cột gợi ý khi đang offline, vẫn chạy mượt chế độ từng bước cũ.

- [ ] **Step 4: Chạy toàn bộ bộ test cũ + mới để xác nhận không hồi quy**

Run: `node --test tests/lens.test.mjs tests/mentor-dna.test.mjs tests/v11-quality.test.mjs tests/v8-1-depth.test.mjs tests/v8-salc-ai.test.mjs tests/chatbot-worker.test.mjs tests/chatbot-client.test.mjs`
Expected: Tất cả PASS 100%, 0 hồi quy trên các bài test cũ.

- [ ] **Step 5: Commit Task 5**

```bash
git add js/api.js js/modules/student/tutor.js student-dashboard.html pages/admin/admin-distribution-config.html css/student.css tests/chatbot-client.test.mjs tests/browser-test-runner.html
git commit -m "feat(chatbot): wire Gemini streaming into AI Tutor and add RBAC admin endpoint config"
```

---

### Task 6: Nút Chat Nổi Tải Lười (Floating Widget), Đo Hiệu Năng & Tài Liệu Triển Khai

**Files:**
- Create: `js/modules/student/tutor-widget.js`
- Modify: `js/main.js` (chỉ gắn nút khởi chạy nhẹ ~15 dòng cho vai trò `student` trên các trang học/thực hành; dùng `import('./modules/student/tutor-widget.js')` **chỉ khi bấm mở** để chi phí tải ban đầu = 0KB)
- Modify: `css/student.css` (style nút chat nổi đáp ứng di động + hỗ trợ bàn phím `Escape` để đóng)
- Create: `docs/CHATBOT_DEPLOY.md` (hướng dẫn deploy Cloudflare Worker, đặt `GEMINI_API_KEY`, cấu hình CORS, bảng đo hiệu năng baseline vs optimized theo chuẩn `performance-optimization`)

**Interfaces:**
- Consumes: `streamMentorResponse`, `buildSafeRemotePayload`, `formatSafeMentorMarkdown`, `renderKatexIn`.
- Produces:
  - `openFloatingTutor({ user, db, contextHint }) -> void` (tự đọc chương/bài từ URL/hash hiện tại; tự khóa nếu phát hiện `assessmentMode === 'independent'` hoặc đang ở `#curriculum/.../exam` / `#quiz` đang thi).

- [ ] **Step 1: Triển khai `js/modules/student/tutor-widget.js` và lazy trigger trong `js/main.js`**

- Nút nổi đặt góc dưới-phải (`aria-label="Mở trợ giảng AI StatLens"`), không che nội dung trên màn hình nhỏ (`max-width: 480px` mở dạng drawer toàn chiều rộng).
- Không tự tải `tutor-widget.js` hay `tutor-remote.js` khi tải trang — chỉ `await import(...)` khi sinh viên nhấn nút mở (bảo toàn LCP và bundle ban đầu).

- [ ] **Step 2: Viết tài liệu `docs/CHATBOT_DEPLOY.md`**

Gồm 4 phần ngắn gọn, chạy theo từng lệnh:
1. Lấy `GEMINI_API_KEY` tại Google AI Studio.
2. Cài `wrangler`, đăng nhập Cloudflare, đặt secret `npx wrangler secret put GEMINI_API_KEY`, và deploy `npx wrangler deploy` trong `workers/mentor-proxy/`.
3. Dán URL `https://statlens-mentor-proxy.<subdomain>.workers.dev` vào trang **Quản trị viên → Cấu hình hệ thống**.
4. Bảng theo dõi hiệu năng (`PERF` ledger) ghi lại:
   - Thời gian phản hồi đầu tiên (TTFT) streaming vs non-streaming.
   - Độ trễ cache HIT (`< 50ms`) vs cache MISS.
   - INP / DOM time khi stream 400 từ có công thức KaTeX (so sánh render 1 lần khi xong vs re-render toàn bộ chat).
   - Kích thước tải trang ban đầu trước và sau khi thêm nút chat nổi (chứng minh lazy-load giữ mức tăng ≈ 0KB).

- [ ] **Step 3: Xác minh trực tiếp trên trình duyệt (Browser QA)**

- Mở `tests/browser-test-runner.html`: xác nhận toàn bộ test mới + cũ PASS 100%, 0 lỗi console.
- Mở `student-dashboard.html`:
  - Thử hỏi ở chế độ **chưa cấu hình Worker** → xác nhận fallback mượt sang Local Verified, 0 lỗi console.
  - Thử mở nút chat nổi trên `student-distribution-explorer.html`, gõ câu hỏi, bấm `Escape` đóng.
  - Kiểm tra trên `admin-distribution-config.html`: xác nhận Admin lưu/kiểm tra được URL Worker; Sinh viên/Giảng viên không truy cập được (chặn 403).
- Kiểm tra trên khung màn hình di động (`390×844`) để chắc chắn nút chat nổi không che thanh công cụ hay gây tràn ngang.

- [ ] **Step 4: Commit Task 6**

```bash
git add js/modules/student/tutor-widget.js js/main.js css/student.css docs/CHATBOT_DEPLOY.md
git commit -m "feat(chatbot): add lazy-loaded floating tutor widget and Cloudflare+Gemini deploy guide"
```

---

## Tóm tắt tối ưu hiệu năng & bảo mật theo kỹ năng đã dùng

| Kỹ năng áp dụng | Quyết định cụ thể trong kế hoạch | Cách kiểm chứng |
|---|---|---|
| `performance-optimization` | 1. **SSE Streaming** + `gemini-helium` (`v1/interactions`, `thinking_level: "minimal"`, `max_output_tokens: 650`) giảm TTFT xuống dưới 1s.<br>2. **Edge Cache (`caches.default`)** khóa SHA-256 cho câu hỏi khái niệm 1 lượt (TTL 1h, `< 50ms` khi HIT).<br>3. **Lazy-load** floating widget khi bấm mở (0KB chi phí tải trang đầu).<br>4. **rAF streaming + deferred KaTeX** chỉ render KaTeX 1 lần khi hoàn tất, không `innerHTML` toàn bộ chat (giữ INP ≤ 200ms).<br>5. `<link rel="preconnect">` tới Worker origin. | Đo `ttftMs`, `totalMs`, `X-Cache`, `Server-Timing`, và DevTools trace; ghi vào bảng `PERF` (chỉ giữ thay đổi đo được cải thiện thực). |
| `security-and-hardening` | 1. Secret chỉ nằm ở Cloudflare Secrets (`x-goog-api-key` header, không query string).<br>2. CORS allowlist chặt (không `*`).<br>3. Rate limit dùng **Cloudflare native Rate Limiting binding** (không dùng biến đếm in-memory vô hiệu trên serverless).<br>4. Chặn `assessmentMode: 'independent'` và prompt injection ở cả client lẫn server.<br>5. Allowlist Markdown + `escapeHtml` trước khi xuất DOM (OWASP LLM05), strip mọi PII khỏi payload. | Unit test bảo mật trong `tests/chatbot-worker.test.mjs` & `tests/chatbot-client.test.mjs` + kiểm tra header/XSS thực tế. |
| `api-and-interface-design` | Contract cố định `POST /api/mentor/v1/respond`, mã lỗi nhất quán `{ error: { code, message } }`, validate tại biên, mở rộng theo hướng bổ sung không phá vỡ 5 bộ test cũ của `tutor.js`. | Contract tests trong `tests/chatbot-worker.test.mjs` + chạy lại toàn bộ test hồi quy cũ. |
