# Rà soát lý thuyết 42 bài StatLens

Ngày rà: 23/12/2026 · Nhánh `dev` · **Chưa sửa nội dung bài học.** Bạn duyệt mục nào thì mới sửa mục đó.

## Phạm vi và cách làm

- Đã đọc: mục tiêu, trực giác, định nghĩa, ký hiệu, giả định, suy diễn, phản ví dụ, công thức, ví dụ mẫu, We-do, ghi nhớ, teach-back, câu S1 và E của đủ 42 bài.
- Đã đối chiếu chủ đề với 8 file PDF giáo trình (bản trích chữ, công thức trong PDF trích ra không đầy đủ).
- Đã tính lại bằng code các số ở mục A1, A2; các phép tính khác kiểm bằng tay.
- Không rà ở đợt này: phần Hook/kịch bản Explore và các câu tự luận S2/S3.
- Đây là rà soát biên tập của AI, **chưa có giảng viên thẩm định**, chưa chấm điểm rubric 9.7.

## Kết quả chính

Phần lớn công thức và phép tính đúng. Có **2 lỗi số liệu/khẳng định sai** (A1, A2), **9 lỗi nội dung** (A3–A11), một số chủ đề giáo trình chưa có (mục B) và 2 điểm cần bạn hoặc thầy cô quyết định (mục C).

## A. Lỗi nên sửa

### A1. Bài 7.5 — phản ví dụ sai số
- Hiện tại: "Với n = 1.000.000/nhóm, chênh lệch +0,05% vẫn có thể p < 0,001".
- Sai: ở mức nền 23,5% như ví dụ của bài, 23,5% → 23,55% cho z ≈ 0,83, **p ≈ 0,41**. Ở nền 20% hay 50% cũng không có ý nghĩa.
- Đề xuất: "Với n = 1.000.000/nhóm, chênh lệch chỉ +0,2 điểm phần trăm (20,0% → 20,2%) đã cho p < 0,001, nhưng có thể không đáng để sửa giao diện." (z ≈ 3,5; p ≈ 0,0004)

### A2. Bài 7.4 — kết luận đảo chiều khi tính chính xác
- Bài mẫu: n = 100, x = 85, H₀: p = 0,90, H₁: p < 0,90. Xấp xỉ Z cho p ≈ 0,0478 ⇒ "bác bỏ H₀".
- Tính bằng nhị thức chính xác: P(X ≤ 85) = **0,0726 > 0,05** ⇒ không bác bỏ. Hiệu chỉnh liên tục cho ≈ 0,067.
- Phép tính Z không sai và đúng cách làm trong giáo trình, nhưng người học không được biết kết luận nằm sát ngưỡng.
- Đề xuất: giữ số liệu, thêm một đoạn "Lưu ý: xấp xỉ Z cho 0,048, tính chính xác cho 0,073; khi p-value sát α phải kiểm tra bằng nhị thức chính xác". Bài tập và đáp án liên quan giữ "theo xấp xỉ Z".

### A3. Bài 6.4 — câu ghi nhớ sai
- Hiện tại: "KTC hiệu không chứa 0 ⇒ khác biệt có ý nghĩa; độ rộng đo mức thực tiễn."
- Độ rộng đo độ chính xác của ước lượng. Ý nghĩa thực tiễn nhìn vào độ lớn của hiệu.
- Đề xuất: "KTC hiệu không chứa 0 ⇒ có ý nghĩa thống kê; độ lớn của Δ cho biết có đáng làm không; độ rộng cho biết ước lượng chính xác đến đâu."

### A4. Bài 2.4 — We-do bị lộ đáp án
- We-do hỏi f_X(x) của mật độ tam giác, đáp án 2x đã có nguyên văn trong phần suy diễn và bài mẫu.
- Đề xuất: đổi We-do sang miền khác, ví dụ f(x,y) = 8xy trên 0 < y < x < 1 ⇒ f_X(x) = 4x³.

### A5. Bài 3.4 — thiếu phản ví dụ mà mục tiêu yêu cầu
- Mục tiêu: nêu phản ví dụ Cov = 0 nhưng vẫn phụ thuộc. Ô phản ví dụ lại nói về nhân quả (điều hòa và kem).
- Đề xuất thêm: X đều trên {−1, 0, 1}, Y = X². E(X) = 0, E(XY) = E(X³) = 0 ⇒ Cov = 0, dù Y được xác định hoàn toàn bởi X.

### A6. Bài 1.1 — Bài mẫu 2 không đúng tiêu đề
- Tiêu đề "đồng xu–xúc xắc" nhưng chỉ tính {SS, SN}, không dùng xúc xắc; phần lý thuyết cũng chưa mô tả phép thử này trước khi dùng.
- Đề xuất: mở đầu bằng mô tả "ra S thì tung đồng xu lần hai, ra N thì tung xúc xắc"; tính biến cố D = {SS, N6} = 1/4 + 1/12 = 1/3 (nếu đổi, phải đổi câu S1 đang hỏi đúng biến cố này) hoặc C = {SN, N1, N3, N5} = 1/2.

### A7. Bài 1.8 — câu S1 dẫn chiếu gây nhầm
- "Trong ví dụ 2 dây chuyền trên (P(lỗi) = 1,9%)": Ví dụ 2 của bài ra 3,2%; 1,9% là bài We-do.
- Đề xuất: "Trong bài cùng làm ở trên (Dây 1: 70%, lỗi 1%; Dây 2: 30%, lỗi 4%)…".

### A8. Bài 7.3 — thiếu công thức Welch
- Câu ghi nhớ khuyên dùng Welch t, nhưng công thức chỉ ghi t = (x̄₁ − x̄₂)/SE, không định nghĩa SE.
- Đề xuất thêm: SE = √(s₁²/n₁ + s₂²/n₂), df theo Welch–Satterthwaite (hoặc min(n₁, n₂) − 1 để tính tay).

### A9. Bài 5.2 — mục tiêu có trung vị nhưng không định nghĩa
- Đề xuất thêm cách tính trung vị (n lẻ, n chẵn) và mode (giáo trình chương 5 có), kèm một ví dụ có ngoại lai.

### A10. Bài 7.2 — số bước không thống nhất
- Định nghĩa ghi quy trình 5 bước, teach-back hỏi 4 bước. Đề xuất: sửa teach-back thành 5 bước.

### A11. Ô "phản ví dụ" không phải phản ví dụ
- 1.5 (lặp lại bài Paula ở bài mẫu 1), 1.6 (lặp bài chuyến bay), 5.4 (phép tính SE ghép cặp).
- Đề xuất: thay bằng lỗi sai thường gặp, ví dụ 5.4: "Tính SE độc lập cho dữ liệu trước–sau của cùng một người".

## B. Giáo trình PDF có, web chưa có

| Bài nên bổ sung | Nội dung thiếu |
|---|---|
| 1.3 | Hoán vị vòng tròn (n − 1)!; chưa dẫn giải công thức phân hoạch n!/(n₁!…nᵣ!) |
| 3.1 / 3.4 | E[g(X,Y)]; X, Y độc lập ⇒ E(XY) = E(X)E(Y) |
| 4.2 | Phương sai siêu bội: n·(K/N)(1 − K/N)·(N − n)/(N − 1) |
| 4.3 | Hàm mật độ của phân phối chuẩn |
| 5.2 | Mode |
| 5.4, 5.5 | Ví dụ tính xác suất cho X̄₁ − X̄₂ và cho S² |
| 6.4 | KTC dùng phương sai gộp; KTC ghép cặp |
| 7.3 | Kiểm định z khi biết σ₁, σ₂; giả thuyết μ₁ − μ₂ = d₀ ≠ 0 |
| 8.1 / 8.2 | Công thức hệ số tương quan mẫu r (bài 8.1 nhắc "tính r" nhưng không đâu định nghĩa); hồi quy X theo Y |
| 8.5 | KTC và kiểm định cho tung độ gốc |

Chiều ngược lại: bài 4.4 có Poisson, Đều, Mũ — giáo trình PDF không có. Nên gắn nhãn "mở rộng".

## C. Cần bạn hoặc thầy cô quyết định

1. **Z hay t khi chưa biết σ và n ≥ 30.** Giáo trình chương 6 và 7 dùng Z với s. Web (6.2, 7.2) dạy "chưa biết σ thì dùng t". Cả hai đều chấp nhận được, nhưng sinh viên có thể bị chấm khác. Đề xuất: giữ t, thêm ghi chú "giáo trình cho phép dùng z khi n ≥ 30".
2. **Bài 7.4** (A2): chỉ thêm lưu ý, hay đổi số liệu để hai cách tính cùng kết luận.

## D. Lỗi nhỏ về diễn đạt

| Bài | Vấn đề | Đề xuất |
|---|---|---|
| 1.1 | Câu trong ngoặc ở giả định đọc khó | Tách thành câu riêng |
| 1.2 | "không thuộc cả hai" dễ lẫn với "không cả hai cùng lúc" | "không thuộc cái nào" |
| 1.2 | "2 lỗi độc lập về định nghĩa" dùng sai chữ "độc lập"; ký hiệu △ chưa định nghĩa | "2 loại lỗi khác nhau"; định nghĩa hiệu đối xứng |
| 1.7 | "phụ thuộc dương" chưa định nghĩa; chưa phân biệt độc lập từng đôi và độc lập toàn thể | Thêm 2 câu |
| 2.1 | Trực giác trộn đếm trên 1.000 email (không ghi) và 10.000 email | Ghi cùng một cỡ 10.000: 900 đúng / 450 giả ở π = 10% |
| 6.1 | Ví dụ 2 đang nói 20 ảnh rồi chuyển sang n = 25 → 100 | Dùng 20 → 80 |
| 7.1 | Chưa có bài mẫu tính một p-value cụ thể | Thêm ví dụ tung xu: P(X ≥ 9 \| n = 10) = 11/1024 ≈ 0,011 |

## E. Thiếu có tính hệ thống (theo đặc tả V8.1 §3.13.1)

- 41/42 We-do là trắc nghiệm một bước; chỉ 8.2 bắt tự tính nhiều bước.
- Câu ghi nhớ thường chỉ lặp lại công thức; chưa có câu tự nhớ lại (D0) riêng.
- Teach-back chưa có tiêu chí tự chấm.
- Trong phần lý thuyết đã rà không thấy câu cầu nối sang bài sau ở đa số bài.
- Nhiều câu trắc nghiệm có đáp án đúng dài hơn hẳn phương án nhiễu, dễ đoán.

## F. Trạng thái từng bài

"Đạt" nghĩa là lần rà này không thấy lỗi nội dung riêng của bài; các thiếu sót ở mục E vẫn áp dụng.

| Chương | Cần sửa | Thiếu nội dung / lỗi nhỏ | Đạt |
|---|---|---|---|
| 1 | 1.1, 1.5, 1.6, 1.8 | 1.2, 1.3, 1.7 | 1.4 |
| 2 | 2.4 | 2.1 | 2.2, 2.3, 2.5 |
| 3 | 3.4 | 3.1 | 3.2, 3.3 |
| 4 | — | 4.2, 4.3, 4.4 | 4.1 |
| 5 | 5.2, 5.4 | 5.5 | 5.1, 5.3 |
| 6 | 6.4 | 6.1, 6.2 | 6.3, 6.5 |
| 7 | 7.2, 7.3, 7.4, 7.5 | 7.1 | — |
| 8 | — | 8.1, 8.2, 8.5 | 8.3, 8.4, 8.6 |

## Thứ tự sửa đề xuất

1. A1–A4 (sai hoặc lộ đáp án).
2. A5–A11 và mục D.
3. Mục B theo chương.
4. Mục E (khối lượng lớn nhất, nên làm riêng).
