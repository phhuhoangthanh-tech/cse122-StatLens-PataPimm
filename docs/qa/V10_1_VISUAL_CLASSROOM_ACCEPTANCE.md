# V10.1 — nghiệm thu

Trạng thái: **PARTIAL**. Không phải PRODUCT_LOCAL_FULL. Public: **NOT_RUN** (chưa push, chưa so bản GitHub Pages). Nghiên cứu người học: **RESEARCH_NOT_RUN**.

Nền: nhánh `dev`, trước thay đổi ở `020508a`. Chi tiết 42 bài × 4 ô: [v10_1_lesson_matrix.json](v10_1_lesson_matrix.json).

## Đã làm trong đợt này
| Việc | Tệp |
|---|---|
| Sửa GAP-06: 5 hình 7.2/7.3 dùng mật độ Normal thay Student t → dùng t đúng df; trục nới để vẽ t = −6,6; sửa vùng tô ±3,5 thành ±4,24 | `visual-lens/examples.js`, `curriculum/n-data-3.js` |
| Ba nhịp đọc hình cho đủ 168 ô (bài cùng làm không nêu đáp án) | `curriculum/n-guides.js`, `n-stage.js` |
| Sai bài cùng làm → đúng ví dụ và bước của bài đó (không còn luôn về ví dụ 1) | `n-guides.js`, `n-stage.js` |
| Hai cột theo bề rộng khối (≥720px), mở rộng/thu hình, Esc; vùng giáo trình bỏ giới hạn 1320px | `examples.js`, `css/lens.css` |
| Nút Ẩn lộ trình, Tập trung học | `curriculum/focus-mode.js`, `deep-renderer.js` |
| Bốn ví dụ đứng trước khối định nghĩa | `deep-renderer.js` |
| Oracle toán độc lập | `tests/v101-math.test.mjs`, `tests/v101-lesson-audit.test.mjs` |

HOF/callback: tạo nút qua `TOOLS.map` trong `mountLayoutTools`; callback `onStepChange`, `onRegionSelect`, `renderGuided(slot, onResult)`, mở rộng/Esc.

## Minh chứng đã chạy
- `node --test tests/`: 65/65.
- Trình duyệt cục bộ, 42 bài × L/E/N/S = 168 lượt, ở 1280px (thường và tập trung) và 375px: không lỗi JS, không tràn ngang; 168 ô đủ 3 nhịp; bấm hết bước không NaN, chữ SVG không bị cắt; mở rộng và Esc chạy; 1280px cả 168 ô hai cột.
- Thử tay: Tập trung học giữ nguyên route, Esc trả focus về nút; sai bài cùng làm 1.6 đưa focus tới VD1 bước 3.
- Xem bằng mắt: chỉ vài hình. Phần lớn 168 hình chưa người nào đọc lại.

## Gate
| Gate | Kết quả | Ghi chú |
|---|---|---|
| V101-01 Baseline | PASS | Giữ V10, không reset |
| V101-02 Coverage | PARTIAL | 168 ô; chưa rà mục tiêu bổ sung của đề cương |
| V101-03 Visual mặc định | PASS (tự động) | 1280, 375; xem mắt 768, 1366 |
| V101-04 Focus | PARTIAL | Chưa thử 1440/1920/1024/360, zoom 200%, bàn phím thật |
| V101-05 Expand | PASS (tự động) | |
| V101-06 Interaction | PARTIAL | Đổi tham số, reset theo atlas D chưa làm trong N; chỉ có bước ↔ vùng |
| V101-07 Math | PARTIAL | Tính lại số neo và đáp án cùng làm; chưa tính lại mọi ô trong hình của ví dụ mẫu; chưa có giảng viên rà |
| V101-08 Theory/N3 | NOT_RUN | Chưa viết thêm chứng minh; ứng dụng AI vẫn lặp theo chương (GAP-05) |
| V101-09 Rubric K/C/T | FAIL | Chưa làm |
| V101-10 Targeted repair | PARTIAL | Có trỏ đúng bước; chưa phân loại lỗi K/C/T, bài mới, lịch ôn theo lỗi |
| V101-11 JS HOF/callback | PARTIAL | Có dùng; chưa lập lại bảng đếm ≥4 HOF có test riêng |
| V101-12 Regression | PARTIAL | Test và route giáo trình không lỗi; PDF, mentor, ôn thi chưa thử thao tác |
| V101-13 Version | PARTIAL | Chỉ bản cục bộ; PUBLIC_UNVERIFIED |
| V101-14 Learning proof | NOT_RUN | |

GAP-08 (Mentor): không thay đổi, vẫn là luật cục bộ.

## 42 bài
| Bài | 4 hình | Bố cục/bước (máy) | Số neo | Đáp án cùng làm | Điểm sửa lỗi | Người rà | K/C/T | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| 1.1 | R T R R | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 1.2 | T T T T | PASS | PASS | NOT_RUN | VD1 b4 | NOT_RUN | FAIL | PARTIAL |
| 1.3 | F F F F | PASS | PASS | PASS | VD1 b1 | NOT_RUN | FAIL | PARTIAL |
| 1.4 | T B B B | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 1.5 | T T B B | PASS | PASS | PASS | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 1.6 | T T T T | PASS | PASS | PASS | VD1 b3 | NOT_RUN | FAIL | PARTIAL |
| 1.7 | R F R B | PASS | PASS | PASS | VD1 b4 | NOT_RUN | FAIL | PARTIAL |
| 1.8 | R R R R | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 2.1 | T T B T | PASS | PASS | NOT_RUN | VD1 b4 | NOT_RUN | FAIL | PARTIAL |
| 2.2 | T B T B | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 2.3 | D D D D | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 2.4 | T D T D | PASS | PASS | PASS | VD2 b2 | NOT_RUN | FAIL | PARTIAL |
| 2.5 | T T T T | PASS | PASS | PASS | VD2 b2 | NOT_RUN | FAIL | PARTIAL |
| 3.1 | T B T T | PASS | PASS | PASS | VD1 b3 | NOT_RUN | FAIL | PARTIAL |
| 3.2 | I T B B | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 3.3 | T B T T | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 3.4 | P T B T | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 4.1 | B B B B | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 4.2 | T B T F | PASS | PASS | PASS | VD1 b1 | NOT_RUN | FAIL | PARTIAL |
| 4.3 | D D D D | PASS | PASS | PASS | VD1 b2 | NOT_RUN | FAIL | PARTIAL |
| 4.4 | F F F F | PASS | NOT_RUN | PASS | VD1 b2 | NOT_RUN | FAIL | PARTIAL |
| 5.1 | T F T F | PASS | PASS | NOT_RUN | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 5.2 | T T T T | PASS | PASS | PASS | VD3 b3 | NOT_RUN | FAIL | PARTIAL |
| 5.3 | T D D T | PASS | PASS | PASS | VD2 b1 | NOT_RUN | FAIL | PARTIAL |
| 5.4 | T B B T | PASS | PASS | PASS | VD1 b3 | NOT_RUN | FAIL | PARTIAL |
| 5.5 | T D D D | PASS | PASS | PASS | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 6.1 | I B B F | PASS | PASS | NOT_RUN | VD1 b1 | NOT_RUN | FAIL | PARTIAL |
| 6.2 | I I I I | PASS | PASS | NOT_RUN | VD1 b3 | NOT_RUN | FAIL | PARTIAL |
| 6.3 | I I I T | PASS | PASS | PASS | VD2 b2 | NOT_RUN | FAIL | PARTIAL |
| 6.4 | I I I I | PASS | PASS | NOT_RUN | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 6.5 | T T T B | PASS | PASS | NOT_RUN | VD2 b1 | NOT_RUN | FAIL | PARTIAL |
| 7.1 | B F B F | PASS | PASS | NOT_RUN | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 7.2 | D D D T | PASS | PASS | PASS | VD1 b2 | NOT_RUN | FAIL | PARTIAL |
| 7.3 | T D D T | PASS | PASS | PASS | VD1 b1 | NOT_RUN | FAIL | PARTIAL |
| 7.4 | B D D D | PASS | PASS | PASS | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 7.5 | T T T T | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 8.1 | P P P P | PASS | NOT_RUN | PASS | VD1 b3 | NOT_RUN | FAIL | PARTIAL |
| 8.2 | P P P P | PASS | PASS | PASS | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 8.3 | T B B B | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 8.4 | T P P P | PASS | PASS | PASS | VD3 b4 | NOT_RUN | FAIL | PARTIAL |
| 8.5 | I I I T | PASS | PASS | PASS | VD3 b2 | NOT_RUN | FAIL | PARTIAL |
| 8.6 | P I I F | PASS | PASS | NOT_RUN | VD3 b3 | NOT_RUN | FAIL | PARTIAL |

## Chạy lại
```
node --test tests/
```
