# Đề cương Thực nghiệm Đánh giá Năng lực Học tập (Pilot Protocol)

> **Trạng thái hiện tại:** *Chưa thực nghiệm trên sinh viên thật.* Toàn bộ kết quả kiểm thử hiện có là kiểm thử kỹ thuật (unit test và kiểm thử giao diện cục bộ). Không sử dụng dữ liệu demo/seed làm kết quả pilot.

## 1. Thiết kế thăm dò

- **Đối tượng dự kiến:** 20–40 sinh viên đại học tự nguyện (có đồng thuận tham gia), chia 2 nhóm cùng nội dung và thời lượng:
  - Nhóm A: Học theo giáo trình PDF & bài tập thông thường.
  - Nhóm B: Học theo hành trình LENS × Error DNA (ghi rõ sử dụng Mentor theo quy tắc offline hay có kết nối LLM).
- **Phân bổ:** Ngẫu nhiên hóa nếu điều kiện lớp cho phép; nếu không, báo cáo rõ giới hạn không suy luận nhân quả tuyệt đối.

### Thử nhanh ba bài (chưa chạy)

Trước đợt chính, mời 5–8 người tự nguyện thử ba bài 1.3, 2.1, 8.2. Mỗi bài khoảng 15 phút, không ghi tên, được dừng bất cứ lúc nào.

| Bài | Hỏi trước và sau (cùng mục tiêu, khác số) | Quan sát | Dấu hiệu hình có ích |
|---|---|---|---|
| 1.3 | Vì sao chia cho k!? Khi nào không chia? | Có dùng 6 dòng phân vai để giải thích không | Tự nói được “cùng một nhóm bị đếm k! lần” |
| 2.1 | Tỷ lệ nền giảm 10 lần thì precision đổi hướng nào? | Có chỉ vào nhóm báo nhầm không | Nêu đúng mẫu số TP + FP |
| 8.2 | Vì sao không chọn đường có tổng phần dư bằng 0? | Có kéo độ dốc trước khi trả lời không | Nói được phần dư dương và âm triệt tiêu |

Ghi số người trả lời đúng trước/sau kèm nguyên văn lời giải thích. Mẫu này quá nhỏ để kết luận hiệu quả; chỉ dùng để sửa câu chữ và hình.

## 2. Quy trình đo lường

1. **Pretest** (độc lập, không AI) → đo nền tảng ban đầu.
2. **Can thiệp học tập** → hành trình 16 gói cà phê (CH04–07) và Bayes (CH02).
3. **Posttest độc lập (không gợi ý / không AI)** → câu tương đương độ khó, không trùng số.
4. **Transfer test** → bài toán bối cảnh mới (gồm cả trường hợp không bác bỏ H₀ và thay đổi tỷ lệ nền Bayes).
5. **Delayed retention test** sau 7 ngày.

## 3. Bộ chỉ số & Quản trị dữ liệu

- **Chỉ số năng lực:** Hiểu khái niệm, Chọn phương pháp & điều kiện (Z/t, df, base rate), Tính chính xác, Diễn giải & giới hạn, Vận dụng chuyển giao, Lưu giữ sau 7 ngày.
- **Chỉ số phụ:** Mức độ tham gia (engagement) tách riêng, không đánh đồng với kết quả học.
- **Bảo mật dữ liệu:** Dùng mã ẩn danh (`ANON-xxx`), xuất CSV an toàn từ Error DNA (`exportAnonymizedPilotCSV`), không thu PII, lưu tối đa đến hết kỳ báo cáo và xóa theo yêu cầu người tham gia.

## 4. Bổ sung theo V12.1 đợt 12 (chưa chạy)

- Cỡ mẫu nhắm tới **20–30 sinh viên**; báo cỡ mẫu thực, không làm tròn lên.
- Hai nhóm cùng thời lượng; cân bằng đầu vào bằng điểm pretest; dùng hai đề tương đương, đổi chéo thứ tự.
- Đo: trước, sau, ngày 7, một bài chuyển giao làm độc lập, mức hỗ trợ đã dùng, điểm bỏ cuộc, phản hồi nguyên văn.
- Ghi mọi can thiệp ôn xen giữa hai lần đo và dữ liệu thiếu. Ô chưa đo để trống, không điền số ước đoán.
- Phiếu quan sát 5–10 người: `docs/qa/V12_1_PHIEU_QUAN_SAT.md`.
