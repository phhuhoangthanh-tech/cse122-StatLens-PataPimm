# StatLens V8.0 — Rubric Traceability, Operations & Cost (TLU AI Challenge 2027)

> **Lưu ý:** Bảng dưới ánh xạ minh chứng kỹ thuật hiện có với 5 tiêu chí theo kế hoạch 1445/KH-ĐHTL (khảo sát 20/12/2026). Cột điểm tối đa là thang điểm của ban tổ chức, KHÔNG phải điểm tự chấm hay cam kết đạt giải.

## 1. Ma trận truy vết Rubric (30 / 30 / 20 / 10 / 10)

| Tiêu chí (Điểm tối đa) | Khẳng định trung thực (Actual) | File / Route triển khai | Bằng chứng kiểm thử | Giới hạn / Rủi ro |
|---|---|---|---|---|
| **1. Sáng tạo & Ứng dụng AI (30)** | Vòng học SALC nối LENS → Error DNA 4.0 → Knowledge Graph DAG → AI Learning Diagnosis (`diagnosis.v1`): phân biệt 2 bài cùng sai nhưng khác cơ chế (`120/1000` vs `120/200`), mơ hồ thì hỏi làm rõ (`clarify`), kiểm chứng toán bằng công cụ xác định. | `js/modules/student/tutor.js`, `js/modules/curriculum/knowledge-graph.js` (`#aitutor`, `#overview`) | `tests/v8-salc-ai.test.mjs` (`SALC-02/03/11`, 8 chương diagnosis pairs) — **PASS** | Chế độ hiện tại là **Local Verified** (chưa kết nối LLM server-side / chưa chạy ablation B0–B3 do `REMOTE_AI = BLOCKED`). |
| **2. Hiệu quả & Tác động thực tiễn (30)** | Giáo trình web 8 chương (42 bài + 48 câu checkpoint + CH00) không phụ thuộc PDF; lịch ôn D+1/3/7/14/30 chống bấm lại; 4 đường dự án & TLU Signature Case (T1–T6). | `js/modules/curriculum/ch00-intro.js`, `ch01-ch04.js`, `ch05-ch08.js`, `projects-tlu.js`, `js/api.js` | `tests/deep-curriculum.test.mjs` + `tests/v8-salc-ai.test.mjs` (fake-clock 9.4.5, T1–T6 oracles) — **PASS** | `HUMAN_PILOT = NOT RUN` (chưa thu dữ liệu SV thực tế nên chưa khẳng định vượt phương pháp truyền thống). |
| **3. Khả thi & Mở rộng (20)** | Chạy thuần Vanilla HTML5/CSS3/ES Modules trên GitHub Pages, không cần build tool hay backend bắt buộc; tách rõ Local offline và Remote AI adapter; mở rộng chương/mục tiêu qua schema JSON/JS. | `student-dashboard.html`, `js/modules/curriculum/registry.js`, `knowledge-graph.js` | 26/26 unit tests + live browser 0 console error, 0 PDF requests ở luồng chính. | `localStorage` chỉ lưu cục bộ theo trình duyệt; cần backend nếu triển khai đồng bộ nhiều thiết bị. |
| **4. Đạo đức, Bản quyền & Liêm chính (10)** | Không lộ đáp án (Zero-Leak Sweep 8/8 chương); bảo vệ active assessment & chống prompt injection; gắn nhãn `synthetic` rõ ràng (TLU Case không dùng vận hành lũ); xuất CSV ẩn danh không PII, chống CSV injection. | `js/api.js` (`csvEscapeCell`, `exportAnonymizedPilotCSV`), `tutor.js`, `projects-tlu.js` | `V6.0 Zero-Leak Sweep`, `SALC-11`, `csvEscapeCell` test — **PASS** | Ứng dụng client-side tĩnh không phải môi trường thi bảo mật tuyệt đối (proctored exam). |
| **5. Trình bày, Demo & Phản biện (10)** | Có kịch bản demo 2–3 phút, bản thảo mô tả 5–7 trang A4, kịch bản thuyết trình 5–7 phút + 12 câu hỏi phản biện trung thực. | `docs/competition/PRODUCT_BRIEF_AND_DEMO.md`, `IMPLEMENTATION_STATUS.md` | Live preview local `http://127.0.0.1:5500/student-dashboard.html` | Bản thảo ở dạng Markdown (`DRAFT`), cần chủ dự án xuất PDF/Poster/MP4 trước hạn nộp. |

## 2. Mô hình chi phí ước tính (Kịch bản giả định khi bật Remote AI)

Công thức minh bạch (chỉ mang tính minh họa giả định, không phải báo giá chính thức):
- `monthly_calls = active_learners × sessions_per_month × mentor_calls_per_session`
- `estimated_cost = monthly_calls × (avg_input_tokens × input_rate + avg_output_tokens × output_rate) / 1,000,000`
- **Kịch bản giả định** (`8` buổi/tháng × `4` lượt hỏi Mentor/buổi = `32` lượt/SV/tháng; ~`1.200` input tokens + `400` output tokens/lượt):
  - `N = 50` SV: `1.600` lượt/tháng (~`1,92M` input + `0,64M` output tokens).
  - `N = 200` SV: `6.400` lượt/tháng (~`7,68M` input + `2,56M` output tokens).
  - `N = 1.000` SV: `32.000` lượt/tháng (~`38,4M` input + `12,8M` output tokens).
- **Kiểm soát chi phí & bảo mật:** API key chỉ đặt trong biến môi trường server (`.env`, không bao giờ nằm trên frontend), giới hạn rate-limit/session, timeout 30–60s, và tự động rơi về **Local Verified** khi hết ngân sách hoặc mất mạng.

## 3. Sổ đăng ký rủi ro chính (Risk Register)

1. **Sai toán / giả định:** Kiểm bằng bộ oracle xác định (`tests/stats.test.mjs`, `lens.test.mjs`, `v8-salc-ai.test.mjs`).
2. **Lộ đáp án / lạm phát mastery:** Automated Zero-Leak Sweep + state machine tách `firstSubmission`, `exposureBeforeSubmit`, `wasIndependent`.
3. **Ảo giác AI / chẩn đoán sai:** Chỉ trả `candidate` hoặc `clarify` (không tự ghi `confirmed`/điểm), bắt buộc đính kèm `verificationStatus` từ công cụ toán.
4. **Mất mạng / lỗi PDF / hết quota AI:** Toàn bộ giáo trình 8 chương, phòng thí nghiệm và lịch ôn chạy 100% offline/local.
