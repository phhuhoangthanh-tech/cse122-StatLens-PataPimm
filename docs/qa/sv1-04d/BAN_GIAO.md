# Bàn giao SV1 · V12.1 · 04D (lượt 04D-r1, 2026-12-27)

**Kết luận SV1: CHƯA ĐẠT.** 42/336 hàng PASS (mã D04), phần còn lại PARTIAL hoặc NOT_RUN, không có FAIL.
**Toàn sản phẩm V12.1: CHƯA ĐẠT** (chưa có LIVE, thiết bị thật, duyệt chuyên môn, người học).

## Đã chạy thật

| Việc | Kết quả |
|---|---|
| `node --test tests/` | 491/491 |
| Manifest | 42 ID, chương 8-5-4-4-5-5-5-6 |
| Phép thử mục 4 (`sv1-04d-lessons.test.mjs`) | 42/42; một số là fixture, xem cột `thuc_te` mã D03 |
| Bước E, Edge headless 360×800 và 1366×768 | 252 ảnh trước/sau/đặt lại; quét biên, giữa, cách nhìn; soát mắt tờ ghép |
| Sai 5 lần × S1–S3 trên biểu mẫu | 126 chuỗi, 630 lượt, mỗi chuỗi giải được một đề mới |
| Checkpoint và dự án | 8 chương, nhánh sai và nhánh đúng, mỗi thẻ ghi đúng một lượt |

Ảnh và log cục bộ: `Documents/StatLens-04D-evidence/` (không đưa vào Git).

## Đã sửa (chỉ `js/modules/visual-lens/`)

| Bài | Lỗi nhìn thấy | Sửa |
|---|---|---|
| 5.1 | nhãn cột đè nhau ở 360px | nhãn ngắn, tỷ trọng xuống dòng dưới hình |
| 7.2 | hiện `left`, p-value dấu chấm | tiếng Việt, dấu phẩy |
| 7.3 | hiện `paired`, `welch` | tên thiết kế tiếng Việt |
| 8.1 | đổi x₀ lại nói “b 0,31 → 0,31” | nói đúng đại lượng đã đổi |
| 8.3 | hiện `four`, `curve` | tên bộ dữ liệu |
| 8.1, 8.6 | số thập phân dấu chấm | dấu phẩy |

## Bảng 8 chương

| Chương | Bài đạt/tổng | N3 đọc duyệt | Lượt S logic/UI | Error DNA UI | Checkpoint (UI) | Dự án (UI) | Tồn đọng chính |
|---|---|---|---|---|---|---|---|
| 1 | 0/8 | NOT_RUN | 120/120 | NOT_RUN | sai+đúng | sai+đúng | D01, D05–D08 |
| 2 | 0/5 | NOT_RUN | 75/75 | NOT_RUN | sai+đúng | sai+đúng | như trên |
| 3 | 0/4 | NOT_RUN | 60/60 | NOT_RUN | sai+đúng | sai+đúng | như trên |
| 4 | 0/4 | NOT_RUN | 60/60 | NOT_RUN | sai+đúng | sai+đúng | 4.2 mặc định “X ≥ 0” luôn bằng 1 |
| 5 | 0/5 | NOT_RUN | 75/75 | NOT_RUN | sai+đúng | sai+đúng | như chương 1 |
| 6 | 0/5 | NOT_RUN | 75/75 | NOT_RUN | sai+đúng | sai+đúng | như chương 1 |
| 7 | 0/5 | NOT_RUN | 75/75 | NOT_RUN | sai+đúng | sai+đúng | như chương 1 |
| 8 | 0/6 | NOT_RUN | 90/90 | NOT_RUN | sai+đúng | sai+đúng | như chương 1 |

**CH00:** lượt 04D này NOT_RUN (10 bài, năm đường vào).

## Còn NOT_RUN

Kiểm 168 bước N và 378 mẫu S bằng phép tính độc lập; Error DNA 84 tình huống trên UI; lịch ôn 1/3/7/14/30 trên UI;
hai hồ sơ; lưu dở và khôi phục dự án, tiêu chí K/C/T, quyết định sai riêng; ngưỡng mở khóa; máy tính nhanh trả focus;
chữ 110–130%, giãn dòng, zoom thật 125–200%, sáng/tối, bàn phím, 768/1440/1920 cho lượt này; 1.2 bốn phản hồi 55/12/31/17.
Phiếu quan sát người học có sẵn ở `docs/qa/V12_1_PHIEU_QUAN_SAT.md`; chưa mời ai.

## Chuyển chủ sở hữu

| Mã | Chủ | Mức | Nội dung | Cách kiểm lại |
|---|---|---|---|---|
| X-01 | UI | vừa | `js/modules/visual-lens/svg.js`: chữ trong hình SVG rất nhỏ ở 360px (mọi bài có đồ thị) | xem tờ ghép `sheets/360x800-*.png` |
| X-02 | UI | thấp | bảng rộng phải cuộn ngang ở 360px (6.1, 8.6) | mở bài ở 360px |
| X-03 | Tích hợp/AI | cần duyệt | đợt 04C trước đó đã sửa `ask-ai.js`, `student/overview.js`, `student/progress.js`, `css/lens.css` (commit `b07599a`, `f4a85cd`), nay thuộc vùng 04D cấm sửa; giữ nguyên, không hoàn tác | `git show --stat b07599a f4a85cd` |

## Chạy lại

```
python -m http.server 8126
node --test tests/
node tests/qa-04d/visual.mjs <dir> 360 800
node tests/qa-04d/visual.mjs <dir> 1366 768
node tests/qa-04d/chains.mjs <dir>
node tests/qa-04d/checkpoints.mjs <dir>
QA_LOG=<dir>/lessons.json node --test tests/sv1-04d-lessons.test.mjs
node tests/qa-04d/build.mjs <dir> <sha> <runId>
node tests/qa-04d/check.mjs docs/qa/sv1-04d/MA_TRAN.csv <dir>
```

`build.mjs` lấy ảnh chụp lại sau sửa ở `<dir>/../r2` và `<dir>/post`.

## Vấn đáp: bảy nội dung trong mã

| Nội dung | Mã thật | Nói gì |
|---|---|---|
| Adaptive Solve | `adaptive/engine.js:37 createAdaptive`, `:166 answer`, `:212 next`; `adaptive/select.js:54 rankTask` | chấm một bước, đổi mức hỗ trợ, chọn đề chưa thấy. Theo quy tắc, không phải AI |
| Error DNA | `adaptive/diagnose.js:16 createDiagnoser`, `:28 probesFor` | khớp đáp án sai với lỗi đã khai; không chắc thì hỏi lại |
| Đồng bộ hình | `visual-lens/lab-widget.js:112 draw` | một lần `spec.model(params)` cấp số cho hình, bảng, lời |
| Trạng thái | `lab-widget.js:68 save`; `adaptive/schedule.js:4 RECALL_DAYS`; `api.js:819 wasIndependent` | nháp, điểm, lịch ôn 1-3-7-14-30 |
| HOF/callback | `student/progress.js:105 byTime` | `byTime(key)` trả về hàm so sánh; `sort` gọi hàm đó; `filter` bỏ bài không còn tồn tại |
| Dữ liệu vào AI | `lab-widget.js:16 labSnapshot`; `deep-renderer.js:514` | chỉ gửi dữ kiện và lựa chọn; chưa chốt thì không kèm lời giải |
| Đo hiệu quả | `api.js:819`, `:855` | tách đúng độc lập với đúng có gợi ý; chưa có dữ liệu người học |

**Truy vết 55 ở bài 1.2** (Tự kiểm tra, câu hợp, giao 12): bấm Kiểm chứng → `createLabGrader` (`visual-lens/lab.js:52`) so 55 với kết quả `model` là 43 →
`drawVerdicts` trong `lab-widget.js` hiện “Mô hình cho 43” và các bước giải → “Thử ví dụ mới” → `drawTask` (`lab.js:86`) rút đề không nằm trong `seen`.
55 = 30 + 25 là quên trừ phần giao; khi giao bằng 0 thì 55 đúng, nên không suy lỗi chỉ từ con số.

## Tự luyện vấn đáp (mỗi bài một câu)

1.1 Vì sao SN và NS là hai kết quả? · 1.2 Vì sao hợp phải trừ giao một lần? · 1.3 Khi nào 10 thành 20? · 1.4 Vì sao không dùng 1/6? · 1.5 Phần nào bị đếm hai lần? · 1.6 Mẫu số là nhóm nào? · 1.7 Xung khắc có độc lập không? · 1.8 Vì sao không lấy trung bình cộng tỷ lệ lỗi?

2.1 Đảo điều kiện đổi mẫu số ra sao? · 2.2 Bậc nhảy của F là gì? · 2.3 Vì sao P(X = 2) = 0? · 2.4 Biên lấy từ đâu? · 2.5 Lọc hàng rồi chia cho gì?

3.1 Trung bình có phải giá trị sẽ xảy ra? · 3.2 Cùng trung bình khác gì? · 3.3 Vì sao b không đổi phương sai? · 3.4 r = 0 có nghĩa không liên quan?

4.1 Ba giả thiết của nhị thức? · 4.2 Vì sao hoàn lại đổi kết quả? · 4.3 z = 1 nghĩa là gì? · 4.4 Dấu hiệu chọn siêu bội?

5.1 Tăng n có sửa được thiên lệch? · 5.2 Khi nào báo trung vị? · 5.3 Cái gì giảm một nửa? · 5.4 Đảo nhóm đổi gì? · 5.5 Vì sao n − 1?

6.1 Vì sao chia n − 1? · 6.2 Vì sao 95% rộng hơn 90%? · 6.3 Cùng tỷ lệ, khoảng nào hẹp? · 6.4 Mốc 0 cho biết gì? · 6.5 Giảm nửa sai số tốn gì?

7.1 Không bác bỏ có nghĩa H₀ đúng? · 7.2 t = 0 nói gì? · 7.3 Ghép cặp khác độc lập ở đâu? · 7.4 Vì sao dùng p₀ trong SE? · 7.5 Điểm phần trăm khác phần trăm?

8.1 Ngoại lai đổi gì, tương quan có là nhân quả? · 8.2 Phần dư là gì? · 8.3 Hình phễu báo gì? · 8.4 Vì sao không bỏ y ≤ 0? · 8.5 Khoảng chứa 0 kết luận gì? · 8.6 PI rộng hơn CI vì sao?

## Demo mỗi chương (bước E)

CH1 1.2 đổi giao 12→0 · CH2 2.1 hạ tỷ lệ spam · CH3 3.2 chọn [4,5,6] rồi [1,5,9] · CH4 4.3 đổi đuôi trái/phải · CH5 5.1 đổi cách lấy mẫu · CH6 6.4 đảo chiều hiệu · CH7 7.3 ghép cặp so với Welch · CH8 8.3 chọn bộ hình phễu.
