# StatLens V8.0 — Bản thảo Hồ sơ Sản phẩm (5–7 trang A4), Kịch bản Video & Phản biện

> **Trạng thái:** `DRAFT / NEEDS EXPORT` — Chủ dự án rà soát, điền thông tin đội thi và xuất PDF/Poster/MP4 trước hạn nộp dự kiến **23:59 ngày 10/01/2027** (xác minh lại thông báo chính thức của Đại học Thủy lợi trước khi nộp).

## 1. Cấu trúc Bản mô tả sản phẩm (Mục tiêu 6 trang A4)
- **Trang 1 — Vấn đề & Mục tiêu:** Sinh viên năm 1–2 học XSTK thường nhớ công thức rời rạc, nhầm mẫu số điều kiện/p-value/CI và không biết áp dụng vào bài toán AI/kỹ thuật. StatLens đề xuất **LENS Deep Curriculum × Error DNA 4.0 × SALC** giúp học để hiểu, tự sửa lỗi đúng chỗ và ôn nhớ lại.
- **Trang 2 — Phương pháp SALC & Định vị:** Chu trình khép kín `CH00 → L/E/N/S → Nộp độc lập → Error DNA → Repair đúng bài N → Bài mới chưa thấy → Ôn D+1/3/7/14/30 → Knowledge Graph`. Giữ đầy đủ 3 tab (**Học hiểu sâu · Ôn thi · Đọc tài liệu PDF tùy chọn**) để bảo toàn tính chặt chẽ toán học.
- **Trang 3 — Kiến trúc AI Learning Diagnosis & Guardrails:** Tách rõ tầng quy tắc xác định (Knowledge Graph DAG 42 nodes, Scheduler, Math Tools) với tầng phân tích lập luận (`diagnosis.v1`, phân biệt `120/1000` vs `120/200`, hỏi làm rõ khi mơ hồ, khóa gợi ý khi active assessment). Trung thực nêu rõ trạng thái **Local Verified** và điều kiện nối LLM server-side.
- **Trang 4 — Giáo trình 8 chương & TLU Signature Case:** 42 micro-lessons + 48 câu checkpoint tự nhập số/chọn phương pháp + 4 đường dự án (`P-SPAM`, `P-QUALITY`, `P-AI`, `P-COMMUTE`) tích hợp **TLU Signature Case** (T1–T6 dữ liệu giả lập học tập về chất lượng cảm biến mực nước, kèm cảnh báo không dùng vận hành công trình).
- **Trang 5 — Kiểm thử 3 tầng & Giới hạn:** Tầng 1: **26/26 unit tests PASS** (toán học, zero-leak, DAG 0 chu trình, fake-clock D+1/3/7/14/30, T1–T6 oracles) + kiểm thử trình duyệt (0 console error, 0 PDF requests). Tầng 2 (AI Ablation B0–B3): `BLOCKED` chờ cấp quyền/ngân sách LLM. Tầng 3 (Pilot SV D0→D7): `NOT RUN`, đã chuẩn bị protocol ẩn danh.
- **Trang 6 — Khả thi, Chi phí, Đạo đức & Lộ trình:** Chạy tĩnh trên GitHub Pages, không thu PII, CSV ẩn danh, mô hình chi phí ước tính N=50/200/1000 và kế hoạch thử nghiệm tự nguyện.

## 2. Kịch bản Video / Demo Giám khảo (2–3 phút)
1. **0:00–0:25 — Mở bài & CH00 (`#curriculum/intro`):** Vào trang chủ sinh viên, mở CH00 tung 10 vs 1.000 xu để thấy Xác suất vs Thống kê và 3 tab rõ ràng ở đầu chương.
2. **0:25–1:05 — Học hiểu sâu Bài 1.6 (`#curriculum/1/lens/ch01-conditional/E` → `N` → `S`):** Thử `B = 0` trên bảng 2×2 (hiển thị *Xung khắc đồng thời Độc lập*), xem 2 ví dụ mẫu + Mỏ neo ghi nhớ + Teach-back ở bước N, rồi làm câu tự nhập số không lộ đáp án ở bước S (`0,36` và biến thể v2 `0,20`).
3. **1:05–1:50 — AI Learning Diagnosis (`#aitutor`) & Error DNA 4.0 (`#errordna`):** Chọn chế độ *Kiểm tra bài làm & Chẩn đoán lỗi*, nhập hai lập luận cùng sai: (A) *"120 chia toàn bộ 1000 email"* và (B) *"120 chia 200 thư spam"* → hệ thống phân biệt 2 cơ chế lỗi khác nhau, kiểm chứng toán và dẫn về đúng bài N; xem Timeline tiến bộ & lịch D+1/3/7/14/30 ở `#errordna`.
4. **1:50–2:30 — Knowledge Graph (`#overview`), TLU Case & Minh chứng:** Xem thẻ *Đề xuất SALC tiếp theo* kèm lý do minh bạch, thẻ *TLU Signature Case (T1–T6)* trong cột trái chương, và tổng kết 26/26 bài test tự động + nguyên tắc không giải hộ bài kiểm tra.

## 3. Hỏi – Đáp Phản biện nhanh (5 phút)
- **"Có phải chỉ là rule-based?"** → Trả lời trung thực: Knowledge Graph, lịch ôn và công cụ toán cố ý là xác định (deterministic) để kiểm chứng được 100%; tầng phân tích lập luận hiện chạy **Local Verified** và có sẵn contract server-side cho LLM khi được cấp quyền/ngân sách — không giả danh LLM khi chưa kết nối.
- **"Bằng chứng học tốt hơn đâu?"** → Trả lời trung thực: Hiện đã nghiệm thu hoàn chỉnh kỹ thuật, toán học và độ phủ 8 chương (26/26 tests), đã có protocol pilot D0→D7 nhưng **chưa chạy pilot người học thật**, nên không tuyên bố hiệu quả thực nghiệm vượt trội.
- **"TLU Signature Case có dùng dự báo lũ thật không?"** → Không; đây là bộ số liệu tổng hợp (`synthetic: true`) dạy kiểm định chất lượng dữ liệu đo lường và bất định, có ghi rõ giới hạn ngay trên giao diện.
