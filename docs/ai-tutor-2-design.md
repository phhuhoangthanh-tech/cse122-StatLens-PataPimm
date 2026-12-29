# Giai đoạn 2 — Thiết kế StatLens AI Tutor 2.0

## 1. Kiến trúc tổng thể (Hybrid: Deterministic Local Engine + Cloudflare Worker Gemini Edge)

```text
student-ai-tutor.html (UI 2 cột: Header + Sidebar + Chat Area + Quick Actions + Input)
        │
        ├── tutor2-store.js     ──▶ LocalStorage tách riêng theo user.id (lịch sử, đã lưu, chủ đề, lỗi lặp)
        ├── tutor2-rag.js       ──▶ Truy xuất 8 chương + 42 bài (registry.js) + flashcards + Error DNA
        │                           + chọn & vẽ biểu đồ SVG trực tiếp (distribution.js, plots.js)
        ├── tutor2-engine.js    ──▶ Điều phối 8 module (Giải thích · Giải 9 bước · Error Detector 6 nhóm
        │                           · Sinh bài tập N câu · RAG · Trực quan · Ngữ cảnh · Cố vấn N ngày)
        │                           tính số bằng distribution.js, calculator.js, lens-math.js
        └── tutor-remote.js     ──▶ (Khi Admin bật Gemini Edge) Stream SSE qua workers/mentor-proxy/
                                    kèm ngữ cảnh RAG đã trích xuất + kiểm chứng số học; lỗi mạng tự lùi Offline
```

## 2. Cấu trúc giao diện `student-ai-tutor.html`

- Tích hợp trong `renderAppShell` (Top Navigation 2 tầng đồng bộ màu xanh dương Sinh viên `#1D4ED8`, hỗ trợ cả chế độ Sáng/Tối và Responsive Mobile/Tablet).
- **Lối vào:** Mục menu `Trợ giảng AI 2.0` → `student-ai-tutor.html` (giữ nguyên hoàn toàn khung "Hỏi AI" của SV1 trong `#curriculum` và `tutor-redirect.js`, không phá `tests/v12-ask.test.mjs`).
- **Bố cục 2 cột (Desktop) / Drawer thu gọn (Mobile ≤ 860px):**
  1. **Header khung Tutor:** Biểu tượng StatLens AI Tutor 2.0, trạng thái hoạt động (`Gemini Edge` hoặc `Local Verified · 8 Chương`), nút **+ Hội thoại mới**, nút mở Sidebar trên điện thoại.
  2. **Sidebar trái (280px):**
     - **Lịch sử hội thoại** (tạo mới, chuyển phiên, xóa phiên / xóa toàn bộ).
     - **Góc nhìn học tập (Learning Insights):** chủ đề đang trao đổi, lỗi hay gặp từ **Error DNA**, chương gợi ý ôn tiếp từ `getStudentProgress(user.id)`.
     - **Chủ đề đã học** & **Câu hỏi đã lưu** (bấm để xem/hỏi lại ngay).
  3. **Vùng Chat chính:**
     - Bong bóng sinh viên & bong bóng AI có cấu trúc rõ (nhãn Module, văn bản Markdown an toàn, công thức KaTeX, hộp lưu ý, biểu đồ SVG trực quan + nút mở Phòng thí nghiệm tương ứng, bài tập tương tác có nút *Gợi ý từng bước* / *Chấm bài* / *Xem lời giải*, khối **Nguồn tham khảo** liên kết thẳng `#curriculum/<ch>/lens/...` và nút **Lưu câu hỏi**).
  4. **Thanh Quick Actions (5 nút):** `Giải thích khái niệm`, `Giải bài tập`, `Tạo bài tập`, `Kiểm tra lỗi sai`, `Ôn tập 7 ngày`.
  5. **Vùng nhập liệu:** Ô nhập câu hỏi (hỗ trợ `Enter` gửi, `Shift+Enter` xuống dòng), nút **Xóa nội dung**, nút **Gửi** / **Dừng** khi streaming. *(Ghi chú đính kèm ảnh: web tĩnh không có OCR máy chủ nên không dựng nút tải ảnh giả; hiển thị gợi ý dán nhanh đề bài/dãy số trực tiếp).*

## 3. Phân rã 8 Module & Dữ liệu tái sử dụng

| Module | Hàm chính | Dữ liệu & Thư viện tái sử dụng |
|---|---|---|
| M1. AI Giảng viên | `buildConceptExplanation` | `db.chapters`, `MICRO_LESSONS_BY_ID`, `TOPICS`, mẫu 7 phần thân thiện người mới |
| M2. Giải bài tập 9 bước | `solveExerciseStepByStep` | `distribution.js` (`normalCDF`, `binomialPMF`, `poissonPMF`, `studentTQuantile`), `calculator.js`, `lens-math.js` (`computeBayes`) |
| M3. Error Detector (6 loại) | `detectAndClassifyError` | `diagnoseLearnerRationale` (`tutor.js`), `MISCONCEPTIONS` (`lens-content.js`), ghi nhận đồng bộ vào Error DNA (`api.js`) |
| M4. Luyện tập cá nhân hóa | `generatePracticeSet` | Sinh 1–10 câu theo chủ đề & 3 cấp độ (`basic`/`medium`/`advanced`), chấm tương tác + đếm lỗi lặp để nhắc ôn nền tảng |
| M5. RAG Giáo trình 8 chương | `retrieveCurriculumChunks` | Chỉ mục 8 chương + 42 bài + flashcards; trả nguồn thật, thông báo rõ khi ngoài giáo trình |
| M6. Trực quan hóa kiến thức | `pickVisualSpec`, `renderInlineVisualSvg` | `renderDistributionSVG` (`distribution.js`), `renderDotPlot` (`plots.js`), SVG hồi quy & miền bác bỏ + nút sang Lab |
| M7. Ghi nhớ ngữ cảnh & Lịch sử | `tutor2-store.js`, `resolveTopicCarryOver` | `localStorage` khóa `statlens_tutor2_<userId>` tách biệt hoàn toàn theo tài khoản, giữ `activeTopic` qua các lượt hỏi nối tiếp |
| M8. Cố vấn học tập | `buildStudyPlan` | `getStudentProgress(user.id)` (`completedChapters`, `errorRecords`, `quizHistory`) → kế hoạch ôn thi N ngày |

## 4. Hợp đồng kiểm thử nghiệm thu (8 Test bắt buộc)

Mọi test trong mục 7 của đặc tả sẽ được viết thành bộ kiểm thử tự động tại `tests/ai-tutor-2.test.mjs` và tích hợp chạy trực tiếp trên trình duyệt tại `tests/browser-test-runner.html` (kèm kiểm tra responsive trên màn hình điện thoại `390×844`).
