# Kiểm kê hình tương tác bước E (Visual LENS V9)

Sinh từ `js/modules/visual-lens/`. Mỗi bài có: điều khiển đổi mô hình, ô tự tính (đáp số chỉ hiện sau khi bấm Kiểm chứng), ô ghi quan sát, nút đặt lại, giữ bản nháp.

**Đã kiểm:** test Node cho cả 42 spec ở mặc định và các biên điều khiển; trên trình duyệt (một lượt, tài khoản demo) cả 42 bài vẽ được, chấm đúng đáp án mô hình, lưu được quan sát, không tràn ngang ở 375 px.

**Chưa đạt / chưa kiểm:**
- Bảng dữ liệu bằng chữ: các đồ thị, cây, lưới đều có; bài 1.3 và 4.4 bản thân hình đã là chữ (danh sách, tình huống).
- 2 bài chưa có số kiểm chứng riêng trong test.
- Chưa thử bằng trình đọc màn hình thật, chưa duyệt tay toàn bộ bằng bàn phím.
- Chưa có giảng viên thẩm định nội dung; chưa thử với sinh viên.
- Bài 4.4 mới có 3 câu hỏi dẫn đường dạng chữ, chưa phải cây chọn mô hình bấm được (V9-A06).

| Bài | Hình | Điều khiển | Số ô tự tính | Bảng/chú giải chữ | Oracle riêng |
|---|---|---|---|---|---|
| 1.1 | Cây phép thử: 8 lá có đồng khả năng không? | Chọn các lá thuộc biến cố; Số lần mô phỏng; Lượt mô phỏng (seed) | 1 | Có | Có |
| 1.2 | 60 sinh viên: “hoặc”, “chỉ một”, “không cả hai” khác nhau thế nào? | Số bạn ở cả hai CLB; Biểu thức | 2 | Có | Có |
| 1.3 | Cùng những người đó, vì sao số cách lại khác? | Số người n; Số chỗ k; Kiểu chọn; Chọn lại | 1 | Hình đã là chữ | Có |
| 1.4 | Vòng quay 4 vùng không đều | Trọng số vùng 1; Trọng số vùng 2; Trọng số vùng 3; Trọng số vùng 4; Số lần quay; Lượt quay (seed) | 1 | Có | Có |
| 1.5 | Ít nhất một loại lỗi: đếm trùng ở đâu? | Số lỗi A; Số lỗi B; Số lỗi cả A và B | 3 | Có | Có |
| 1.6 | Cùng 120 email, vì sao xác suất khác nhau? | Đang biết điều gì?; Số email có link; Số email vừa spam vừa có link | 3 | Có | Có |
| 1.7 | Rút hai linh kiện: lần 2 có “nhớ” lần 1 không? | Số linh kiện tốt; Số linh kiện lỗi; Cách rút; Biến cố | 3 | Có | Có |
| 1.8 | Tỷ lệ lỗi chung của kho 3 nhà cung cấp | Tỷ trọng nguồn A (%); Tỷ trọng nguồn B (%); Lỗi nguồn A (%); Lỗi nguồn B (%); Lỗi nguồn C (%) | 2 | Có | Có |
| 2.1 | Bộ lọc bắt 90% spam — cảnh báo có đáng tin? | Tỷ lệ spam (%); Bắt đúng spam — TPR (%); Báo nhầm thư thường — FPR (%) | 3 | Có | Có |
| 2.2 | Số mô-đun lỗi: từ kết quả sang biến ngẫu nhiên | P(mô-đun 1 lỗi); P(mô-đun 2 lỗi); Ngưỡng t | 2 | Có | Có |
| 2.3 | Xác suất là diện tích, không phải chiều cao | Mật độ; Cận dưới (% miền); Cận trên (% miền) | 3 | Có | Có |
| 2.4 | Phân phối đồng thời và hình chiếu biên | Loại biến; p(X=0, Y=0); p(X=0, Y=1); p(X=1, Y=0); Lát cắt x (chế độ tam giác) | 1 | Có | Có |
| 2.5 | Biết Y rồi, phân phối của X có đổi không? | p(X=0, Y=0); p(X=0, Y=1); p(X=1, Y=0); Điều kiện | 2 | Có | Có |
| 3.1 | Gói cloud: chi phí kỳ vọng là điểm cân bằng | Mức thấp (nghìn đồng); Mức cao (nghìn đồng); P(mức thấp); Số tháng mô phỏng | 1 | Có | Có |
| 3.2 | Cùng trung bình 5 giây, trải nghiệm có như nhau? | Giá trị 1 (giây); Giá trị 2 (giây); Giá trị 3 (giây); P(giá trị 1); P(giá trị 2) | 3 | Có | Có |
| 3.3 | Đổi đơn vị và cộng thời gian: trung bình và phương sai đổi thế nào? | Hệ số a; Cộng thêm b; σ của mô-đun 2 (giây); Tương quan giữa hai mô-đun ρ | 3 | Có | Có |
| 3.4 | Cùng tăng có nghĩa là gây ra nhau? | Bộ dữ liệu; Đơn vị x | 2 | Có | Có |
| 4.1 | Đếm số lỗi trong n kiểm thử độc lập | Số phép thử n; Xác suất p; Ngưỡng k; Biến cố | 1 | Có | Có |
| 4.2 | Rút không hoàn lại từ lô hữu hạn | Cỡ lô N; Số lỗi K; Số rút n; Ngưỡng k; Biến cố | 3 | Có | Có |
| 4.3 | Gói cà phê nặng x gam có hiếm không? | Trung bình μ (g); Độ lệch chuẩn σ (g); Ngưỡng x (g) | 2 | Có | Có |
| 4.4 | Cơ chế sinh dữ liệu nào, mô hình ấy | Tình huống | 3 | Hình đã là chữ | Có |
| 5.1 | Lấy đều mỗi ca rồi lấy trung bình có đúng không? | Tỷ trọng ca sáng (%); Tỷ trọng ca chiều (%); Lỗi ca sáng (%); Lỗi ca chiều (%); Lỗi ca đêm (%) | 2 | Có | Có |
| 5.2 | Một điểm ngoại lai kéo trung bình bao xa? | Giá trị thứ năm (ms) | 3 | Có | Có |
| 5.3 | Trung bình của n quan sát ổn định hơn từng quan sát | σ tổng thể; Cỡ mỗi mẫu n; Số lần lấy mẫu | 1 | Có | Có |
| 5.4 | Cùng máy đo trước–sau, hay hai nhóm khác nhau? | Thiết kế; σ nhóm 1 (độc lập); σ nhóm 2 (độc lập); Cỡ mỗi nhóm (độc lập) | 1 | Có | Có |
| 5.5 | Độ ổn định của dây chuyền: phân phối χ² | Cỡ mẫu n; Độ lệch chuẩn mẫu s; Độ lệch chuẩn thiết kế σ₀ | 2 | Có | Có |
| 6.1 | Ước lượng lệch nhưng ổn định, hay đúng tâm nhưng dao động? | Độ chệch c; σ tổng thể; Cỡ mẫu n | 2 | Có | Có |
| 6.2 | 95% là tính chất của quy trình, không của một khoảng | x̄ (g); Độ lệch chuẩn (g); Cỡ mẫu n; Độ lệch chuẩn là; Độ tin cậy | 2 | Có | Có |
| 6.3 | 17/20 đúng có nghĩa độ chính xác chắc chắn 85%? | Số ảnh thử n; Số dự đoán đúng x; Độ tin cậy | 3 | Có | Có |
| 6.4 | Mô hình mới nhanh hơn bao nhiêu? | x̄₂ − x̄₁ (ms); s₁; s₂; n₁; n₂ | 2 | Có | Chưa |
| 6.5 | Cần bao nhiêu kết quả để đủ chính xác? | Ước lượng; σ dự kiến (trung bình); Sai số biên E (trung bình); p dự kiến (tỷ lệ); Sai số biên (tỷ lệ); Độ tin cậy | 1 | Có | Có |
| 7.1 | Hiếm đến mức nào nếu H₀ đúng? | Số lần tung n; Số lần ra ngửa quan sát; p thật giả định để tính lực kiểm định | 2 | Có | Có |
| 7.2 | Máy đóng gói thiếu, hay chỉ là dao động mẫu? | x̄ (g); s (g); n; Đối thuyết | 3 | Có | Có |
| 7.3 | Ghép cặp hay độc lập: cùng hiệu trung bình, kết luận khác | Thiết kế; s nhóm 1 (độc lập); s nhóm 2 (độc lập); n mỗi nhóm (độc lập) | 3 | Có | Có |
| 7.4 | Đạt cam kết 90% chưa? Xấp xỉ và tính chính xác | Số yêu cầu n; Số thành công x; Cam kết p₀ | 2 | Có | Có |
| 7.5 | Giao diện B có đáng triển khai? | Người dùng A; Chuyển đổi A; Người dùng B; Chuyển đổi B | 3 | Có | Có |
| 8.1 | Dự đoán được trong miền nào? | Điểm cần dự đoán x₀; Quan hệ dữ liệu | 2 | Có | Chưa |
| 8.2 | Tự kéo đường thẳng: thế nào là “tốt nhất”? | Bộ dữ liệu; Hệ số chặn a; Hệ số góc b | 3 | Có | Có |
| 8.3 | R² cao đã đủ tin mô hình chưa? | Bộ dữ liệu | 3 | Có | Có |
| 8.4 | Tăng theo cấp số nhân: nhìn trên thang log | Thang trục tung; Dự đoán tại x₀; Dữ liệu | 2 | Có | Có |
| 8.5 | Độ dốc quan sát được là thật hay do nhiễu? | Hệ số góc b; Độ lệch chuẩn phần dư s; Sxx (độ trải của x); n | 3 | Có | Có |
| 8.6 | Dự đoán trung bình hay một lần chạy đơn lẻ? | x₀ | 2 | Có | Có |
