# Audit 04L · SETUP + AUDIT (chỉ đọc mã ứng dụng) · 2026-12-29

Bản kiểm: c5093ff, nhánh feature/sv1-team-assignment. Ma trận 1.008 ô, ảnh và log: `D:\Project\StatLens-SV1-QA` (ngoài repo).

## Sau sửa (commit ca8e0c5)
| | PASS | FAIL | Kiểm dở | Chưa chạy |
|---|---:|---:|---:|---:|
| Audit đầu (c5093ff) | 42 | 130 | 334 | 502 |
| Sau sửa (ca8e0c5) | 42 | 0 | 462 | 504 |

Bài đủ 24/24 vẫn **0/42**: hết lỗi đã tái hiện không có nghĩa là đạt, các ô còn lại chưa đủ bằng chứng.

Đã sửa: cảnh báo "chưa lưu" ở N và S; bộ nhớ đầy không còn chặn chuyển bước hay ném lỗi; mã lỗi bước S ánh xạ sang Error DNA có thật (không khớp thì để trống); bước E có điều khiển trước khi đoán; đề 8.1, 1.4 và chữ ở 6.3.
Kiểm: 542/542 test; đầu dò 42 bài không crash, không lỗi JS; bước E 504/504; bài 1.1, 04H (84 lượt), N builder (420/420) đạt.

Các phần dưới đây là kết quả của audit đầu.

## Kết quả
| PASS | FAIL | Kiểm dở (IN_PROGRESS) | Chưa chạy (NOT_RUN) |
|---:|---:|---:|---:|
| 42 | 130 | 334 | 502 |

Bài đủ 24/24: **0/42**. `audit.mjs check` trả mã 1.

42 ô PASS đều là KT01. PASS chỉ được cấp khi đủ mọi kiểm tra con.

## Vì sao không nhận 1.008/1.008 PASS cũ
`tests/qa-04d/k04-verify.mjs` chạy một luồng cho mỗi bài rồi gán cùng trạng thái, cùng câu "thực tế" cho cả 24 tiêu chí.
Lưu/sửa/xóa nhật ký, bộ nhớ đầy, +24 giờ, đọc đề, ký hiệu, giả định đều không được thử.

## Lỗi đã tái hiện
| # | Lỗi | Phạm vi | Ô FAIL | Mức |
|---|---|---|---|---|
| 1 | Bộ nhớ trình duyệt đầy: bước N và S không báo "chưa lưu"; có lỗi JS không bắt `QuotaExceededError`. Bước E có báo. | 42 bài | KT06 | Cao |
| 2 | Bước S ghi 138 mã lỗi tự đặt (ví dụ `wrong_variance_denom`), không mã nào có trong từ điển Error DNA đang dùng (`union-double-count`, `bayes-inversion`…). | 42 bài | KT07 | Cao |
| 3 | Bước E, chế độ Có hướng dẫn: chưa bấm dự đoán thì không có điều khiển nào (`e-lab.js`, hàm `guide`). Trái mục 4 tệp 00. | 42 bài | NH04 | Trung bình |
| 4 | Đề S3 bài 8.1: "5 cặp điểm đối xứng đều ở 4 góc" không dựng được. | 8.1 | NH02 | Trung bình |
| 5 | Chữ Cyrillic "при" trong ca Tìm lỗi (`self-specs-2.js:759`). | 6.3 | NH02 | Trung bình |
| 6 | Đổi đề S3 nhưng đáp án lặp: 1.4 (0,9 ở 3/4 biến thể), 8.1 (luôn 0). | 1.4, 8.1 | XS07 | Trung bình |

Đã kiểm và không thấy lỗi: mở thẳng L/E/N/S và đi tuần tự; tràn ngang 360/683/1366; nhãn điều khiển; tương phản chữ đo được; viền focus; tách hai hồ sơ; không chấm trùng sau tải lại.
Đáp án bước S (Tự dựng, hai ca Tìm lỗi, 2 biến thể S3 mỗi bài) đã giải lại: số học khớp.

## Chưa có bằng chứng
- **Chưa chạy:** KT03; NH01, NH03, NH05, NH07; XS01, XS03, XS04, XS05, XS06, XS08 (cả 42 bài).
- **Mới kiểm một phần:** KT02 (chưa thử thanh trượt, ±, đồ thị, bước, khóa, hai tab S), KT04, KT05, KT08 (chưa kiểm bảng thay thế, bàn phím đầy đủ, máy thật), NH06, NH08, XS02, XS07.
- **Yêu cầu toàn cục chưa đối chiếu:** mục D cho 2.1; C2 (ba mức N) mới đếm đủ nút, chưa thử nội dung; F1 lịch 1/3/7/14/30 ngày chỉ có test đơn vị cũ.
- Biến thể S3 phần lớn chỉ đổi số trong cùng bối cảnh (40/42 bài có một khung đề khi bỏ số).
- Chưa thử sinh viên thật, điện thoại thật, chưa có người thứ hai rà toán, chưa có REVIEW độc lập.

## Theo chương (PASS/FAIL/dở/chưa chạy)
| CH01 | CH02 | CH03 | CH04 | CH05 | CH06 | CH07 | CH08 |
|---|---|---|---|---|---|---|---|
| 8/25/63/96 | 5/15/40/60 | 4/12/32/48 | 4/12/32/48 | 5/15/40/60 | 5/16/40/59 | 5/15/40/60 | 6/20/47/71 |

## Chạy lại
```powershell
python -m http.server 8126
node ../StatLens-SV1-QA/probe.mjs D:/Project/StatLens-SV1-QA
node ../StatLens-SV1-QA/score.mjs (node ../StatLens-SV1-audit.mjs stamp ../StatLens-SV1-QA).Split(' ')[1]
node ../StatLens-SV1-audit.mjs check ../StatLens-SV1-QA
```

## Ghi nhận ngoài 04L
Commit c5093ff đã đưa `AGENTS.md`, `CLAUDE.md`, `docs/agent/`, `git-safety-check.ps1` lên nhánh trên GitHub. Audit này không đổi gì ở đó.
