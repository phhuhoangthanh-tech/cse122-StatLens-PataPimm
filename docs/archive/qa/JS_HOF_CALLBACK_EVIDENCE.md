# Bằng chứng higher-order function và callback (CSE122, V9 §7)

Số dòng tính tại thời điểm viết; tất cả chạy thật khi mở bước E của một bài.

## Higher-order function tự viết

| Hàm | Vị trí | Kiểu | Nơi gọi |
|---|---|---|---|
| `simulateTrials(count, runTrial, rng)` | `js/modules/visual-lens/core.js:31-37` | nhận hàm làm tham số | `ch01.js:29`, `ch01.js:151`, `ch03.js:24`, `ch05.js:63`, `ch06.js:49` |
| `countWhere(items, predicate)` | `core.js:40-41` | nhận hàm | mô phỏng ở `ch01.js` |
| `createRatioChecker(tolerance)` | `core.js:44-46` | trả closure giữ dung sai | `FIELD_CHECKS.number`, `core.js:52-58` |
| `createFieldEvaluator(fields)` | `core.js:64-69` | trả hàm chấm, hợp thành từ callback `answer` | `widget.js:50` |
| `buildRegistry(...groups)` | `core.js:72-78` | reducer dựng và kiểm registry | `index.js:12` |
| `restoreParams(spec, saved)` | `core.js:85-93` | chọn bộ kiểm theo loại điều khiển (registry callback) | `widget.js:51` |

## Luồng callback

| Luồng | Nơi phát | Nơi nhận |
|---|---|---|
| Sự kiện DOM bước E | `widget.js:171-173` (gỡ ở `179-181`) | `onInput`, `onClick` |
| Lưu bản nháp | `widget.js:86` (`onDraft`) | `deep-renderer.js:39` (sessionStorage) |
| Nộp quan sát | `widget.js:167` (`onObservation`) | `deep-renderer.js:386` → `recordLensStep` |
| Tham số sai | `widget.js:104` (`onError`) | mặc định không làm gì; dùng được trong test |

## Test

`tests/visual-lens.test.mjs:148` kiểm thứ tự gọi callback, closure, registry. `createSeededRng` làm mô phỏng lặp lại được.

## Chưa có

Luồng callback cho ôn lại (repair/retention) và mentor bất đồng bộ (V9 §7) chưa làm. Widget không dùng `eval`; nội dung người học nhập không được đưa vào `innerHTML`.
