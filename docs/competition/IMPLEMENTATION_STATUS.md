# StatLens V8.1 — Implementation Status & Release Gates

**Ngày kiểm toán:** 21/12/2026 · **Nhánh làm việc:** `dev` (local workspace, chưa push/deploy công khai theo yêu cầu) · **Bộ test tự động:** `node --test tests/stats.test.mjs tests/lens.test.mjs tests/deep-curriculum.test.mjs tests/v8-salc-ai.test.mjs tests/v8-1-depth.test.mjs` (**33/33 PASS**).

## 1. Bốn cổng nghiệm thu tách biệt (Section 12.1 + V8.1 Audit)

| Cổng nghiệm thu | Trạng thái thực tế | Phạm vi đã xác minh | Blocker / Bước tiếp theo của chủ dự án |
|---|---|---|---|
| **PRODUCT_FULL (Local/Web)** | **PASS (Core Local V8.1)** | 8 chương, **42/42 micro-lessons đào sâu N/S** (`whyItMatters`, `memoryAnchor` tách biệt `intuition`, `teachBackPrompt`, **84 ví dụ mẫu** — xem `CURRICULUM_DEPTH_AUDIT.md`) + 8 checkpoints (48 câu), CH00, 3 tab (Học hiểu sâu / Ôn thi / PDF lazy), sửa chuẩn toán học 6 bài audit (`4.4`, `5.1`, `6.1`, `6.3`, `7.1`, `8.2` + **OLS Lab kéo `a, b` so sánh `Σeᵢ` vs `SSE`**), Knowledge Graph DAG 42 nodes, Spaced Retention D+1/3/7/14/30, Error DNA 4.0 trỏ thẳng micro-lesson N (`#curriculum/<ch>/lens/<lessonId>/N`), 4 Project Tracks & TLU Case T1–T6, Mentor Pro Local Verified chẩn đoán chính xác prompt tự do `120/200` (`bayes-inversion`), 0 PDF request ở luồng chính. | Cần mở rộng thêm ngân hàng 5+ biến thể độc lập/mục tiêu cho đủ 5 kỳ review dài hạn (hiện có `v1/v2` + checkpoint + đề tích hợp). |
| **COMPETITION_RELEASE** | **DRAFT (Local Ready)** | Có đủ bản thảo hồ sơ 5–7 trang A4, kịch bản video 2–3 phút, pitch 5–7 phút + Q&A, bảng truy vết rubric 30/30/20/10/10 và mô hình chi phí/rủi ro trong `docs/competition/`. | Chủ dự án cần duyệt nội dung, tự xuất PDF/Poster/MP4, xác minh thông báo mới nhất của TLU và tự nộp trước 23:59 10/01/2027. |
| **REMOTE_AI + ABLATION** | **BLOCKED** | Đã có schema `diagnosis.v1`, 4 chế độ Mentor, guardrail active assessment/injection và kiểm chứng toán xác định (Local Verified). | Chưa được cấp endpoint backend, API key server-side và ngân sách gọi LLM thật để chạy benchmark B0–B3 trên tập held-out 32–64 câu. Không giả lập AI thật. |
| **HUMAN_PILOT (D0 → D7)** | **NOT RUN** | Đã có `docs/RESEARCH_PROTOCOL.md` (matched time/content, consent, anonymous CSV export không PII). | Chưa tuyển sinh viên tình nguyện và chưa xin đồng thuận/duyệt đơn vị. Không dựng dữ liệu pilot giả. |

## 2. Bảng độ phủ 8 chương (Actual Audited)

| Chương | Micro-lessons | Checkpoint | Knowledge Graph | TLU Case Oracle | PDF-Free Primary | Trạng thái |
|---|---:|---:|---|---|---|---|
| CH01 — Xác suất cơ bản | 8 | 6 (gồm numeric không leak) | 8 nodes · 0 cycle | TLU-T1 (80/170 ≈ 47,06%) | PASS (0 `.pdf`) | Ready (Local) |
| CH02 — BNN 1 & 2 chiều | 5 | 6 | 5 nodes · 0 cycle | TLU-T1 (Bayes/Accuracy) | PASS (0 `.pdf`) | Ready (Local) |
| CH03 — Số đặc trưng BNN | 4 | 6 | 4 nodes · 0 cycle | TLU-T2 (Var 2 vs 1 cm²) | PASS (0 `.pdf`) | Ready (Local) |
| CH04 — Phân phối thông dụng | 4 | 6 | 4 nodes · 0 cycle | TLU-T3 (65,13% vs 76,32%) | PASS (0 `.pdf`) | Ready (Local) |
| CH05 — Mẫu & thống kê mẫu | 5 | 6 | 5 nodes · 0 cycle | TLU-T4 (s ≈ 1,581; SE ≈ 0,707) | PASS (0 `.pdf`) | Ready (Local) |
| CH06 — Ước lượng tham số | 5 | 6 | 5 nodes · 0 cycle | TLU-T4 (CI95 [−1,96; +1,96]) | PASS (0 `.pdf`) | Ready (Local) |
| CH07 — Kiểm định giả thuyết | 5 | 6 | 5 nodes · 0 cycle | TLU-T5 (t ≈ 5,477; p ≈ 0,0028) | PASS (0 `.pdf`) | Ready (Local) |
| CH08 — Hồi quy tuyến tính | 6 | 6 | 6 nodes · 0 cycle | TLU-T6 (ŷ = 1,5+1,5x; R² = 93,75%) | PASS (0 `.pdf`) | Ready (Local) |
| **Tổng cộng** | **42** | **48 (8×6)** | **42/42 valid** | **6/6 verified** | **8/8 PASS** | **26/26 tests PASS** |
