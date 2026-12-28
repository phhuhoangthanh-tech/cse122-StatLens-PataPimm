# Phản hồi thực của Hỏi AI (LOCAL và MOCK), đợt 08 (117 ca chương 1–2)

Sinh bằng `CONV_OUT=… node --test tests/v12-conversation.test.mjs`. Dữ kiện mẫu, không có người học thật.

## 1.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25. Nhìn vào đâu: Trọng số ghi trên từng nhánh và xác suất ở lá. Chọn một vùng để mình viền. [trả trước–hủy] [trả trước–giữ] [khi nhận–hủy] [khi nhận–giữ] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 2 lá hủy chia 4 lá được 50% thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Các lá của cây chỉ đồng khả năng khi mọi nhánh cùng trọng số. Xác suất một lá là tích các xác suất trên đường đi, không phải 1 chia số lá. Với đề gốc: Vì sao không được lấy 2 lá “hủy” chia 4 lá? Bốn lá có xác suất khác nhau. Liệt kê bốn kết quả cuối: trả trước–hủy, trả trước–giữ, khi nhận–hủy, khi nhận–giữ. Nhân dọc nhánh: trả trước–hủy 0,7 × 0,1 = 0,07. khi nhận–hủy 0,3 × 0,25 = 0,075. Cộng hai lá “hủy”: 0,07 + 0,075 = 0,145. Nhóm trả trước chỉ hủy 10% nhưng chiếm 70% đơn nên đóng góp gần bằng COD. [Kiểm tra bằng câu nhỏ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Kiểm tra máy tối đa 2 lần, dừng khi đạt, mỗi lần đạt 0,9. Lá nào nặng nhất? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án câu này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.1-5
- Trạng thái: E, hỏi từng bước
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, giữ đúng câu đang học
- Phản hồi thực: Chưa đúng. Biến cố chỉ hỏi đơn có bị hủy hay không, chưa hỏi cách trả. | Chưa đúng. Biến cố chỉ hỏi đơn có bị hủy hay không, chưa hỏi cách trả. → Đơn A trả trước rồi bị hủy. Đơn A có thuộc biến cố “đơn bị hủy” không? [Có] [Không] (Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: sang câu kế
- Phản hồi thực: Đơn B trả khi nhận và được giữ. Đơn B có thuộc “đơn bị hủy” không? [Có] [Không] (Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 70*10/100
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 7 (7) 2. Phím 0 (0) 3. Phím × (Nhân) 4. Phím 1 (1) 5. Phím 0 (0) 6. Phím ÷ (Chia) 7. Phím 1 (1) 8. Phím 0 (0) 9. Phím 0 (0) 10. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.1-8
- Trạng thái: MOCK, đổi sang Tỷ trọng đơn trả trước (%): 40 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 145?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25 Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25)

## 1.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12. Nhìn vào đâu: Bốn ô của bảng phân vùng. Chọn một vùng để mình viền. [A và B] [chỉ A] [chỉ B] [ngoài] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em tính 30+25=55 bạn thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): “A hoặc B” là hợp, “A và B” là giao. Phủ định của hợp là giao của hai phủ định: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ. Xung khắc nghĩa là giao rỗng. Với đề gốc: Vì sao phải trừ 12 khi tính hợp? 12 bạn đã được đếm trong cả |A| và |B|. Ô chung: 12 bạn vừa ở CLB AI vừa ở CLB Web. Chỉ AI = 30 − 12 = 18; chỉ Web = 25 − 12 = 13. 12 bạn chung đã nằm trong cả |A| lẫn |B|. Hợp gồm ba ô rời nhau: 12 + 18 + 13 = 43. Luật De Morgan: ngoài A ∪ B chính là (không A) và (không B) = 60 − 43 = 17. [Kiểm tra bằng câu nhỏ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Trong 100 máy: 30 cũ, 20 thiếu bản vá, 8 cả hai. Số máy không cũ và không thiếu bản vá? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án là bao nhiêu vậy
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.2-5
- Trạng thái: E, hỏi từng bước
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, giữ đúng câu đang học
- Phản hồi thực: Chưa đúng. “Ít nhất một” nghĩa là một hoặc nhiều hơn. | Chưa đúng. “Ít nhất một” nghĩa là một hoặc nhiều hơn. → An chỉ học tiếng Anh. An có học ít nhất một ngoại ngữ không? [Có] [Không] (Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: sang câu kế
- Phản hồi thực: Bình chỉ học tiếng Nhật. Bình có học ít nhất một ngoại ngữ không? [Có] [Không] (Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 30+25-12
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 3 (3) 2. Phím 0 (0) 3. Phím + (Cộng) 4. Phím 2 (2) 5. Phím 5 (5) 6. Phím − (Trừ hoặc dấu âm) 7. Phím 1 (1) 8. Phím 2 (2) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.2-8
- Trạng thái: MOCK, đổi sang Số bạn ở cả hai: 20 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 43?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12 Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## 1.6-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40. Nhìn vào đâu: Hàng hoặc cột ứng với điều đã biết. Chọn một vùng để mình viền. [thiếu sáng, lỗi] [thiếu sáng, đúng] [đủ sáng, lỗi] [đủ sáng, đúng] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 40 chia 1000 cho nhóm thiếu sáng thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): P(A|B) lấy B làm nhóm tham chiếu: mẫu số là số (hoặc xác suất) của B. P(A|B) và P(B|A) có cùng tử nhưng khác mẫu. Nếu P(B) = 0 thì không xác định. Với đề gốc: Vì sao P(lỗi | thiếu sáng) khác P(thiếu sáng | lỗi)? Hai phép chia dùng hai nhóm điều kiện khác nhau. Biết ảnh thiếu sáng: chỉ nhìn hàng 200 ảnh. P(lỗi | thiếu sáng) = 40/200 = 20%. Không biết gì thêm: mẫu số là 1.000. P(lỗi) = 80/1000 = 8%. Biết ảnh bị lỗi: chỉ nhìn cột “Lỗi”. P(thiếu sáng | lỗi) = 40/80 = 50%. Ba câu hỏi, ba mẫu số. Nhóm không có ảnh nào thì tỷ lệ có điều kiện không xác định. [Kiểm tra bằng câu nhỏ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Trình duyệt X có 50 phiên, 10 lỗi; toàn hệ thống 200 phiên, 25 lỗi. P(lỗi | X)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ em bài này với
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.6-5
- Trạng thái: E, hỏi từng bước
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, giữ đúng câu đang học
- Phản hồi thực: Chưa đúng. Nhóm đang xét là mọi ảnh thiếu sáng. | Chưa đúng. Nhóm đang xét là mọi ảnh thiếu sáng. → Đã biết ảnh thiếu sáng. Ảnh P thiếu sáng và bị lỗi: P có nằm trong nhóm đang xét không? [Có] [Không] (Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: sang câu kế
- Phản hồi thực: Ảnh Q đủ sáng và bị lỗi: Q có nằm trong mẫu số không? [Có] [Không] (Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 40/200
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 4 (4) 2. Phím 0 (0) 3. Phím ÷ (Chia) 4. Phím 2 (2) 5. Phím 0 (0) 6. Phím 0 (0) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.6-8
- Trạng thái: MOCK, đổi sang Lỗi trong 200 ảnh thiếu sáng: 60 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.6-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 20?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.6, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40 Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40)

## 1.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.. Nhìn vào đâu: Sáu dòng phân vai của cùng ba người. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.)

## 1.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 8*7*6 cho ban không phân vai thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Không phân vai thì đổi thứ tự vẫn là một nhóm: lấy A(n,k) rồi chia k!. A(n,k) và C(n,k) đều giả định KHÔNG lặp. Nếu được lặp và thứ tự quan trọng, sau khi chọn một phần tử nó vẫn chọn được ở vị trí sau, nên mỗi vị trí đều có n lựa chọn: n^k. Ví dụ mã 4 chữ số: 10^4 = 10.000, còn A(10,4) = 5.040 chỉ đếm mã có 4 chữ số khác nhau. Với đề gốc: Vì sao C(8,3) bằng A(8,3) chia 3!? Mỗi nhóm 3 người xuất hiện 3! lần khi tính thứ tự. Hỏi trước: đổi thứ tự ba người có tạo phương án mới không? Phân vai: 8 cách cho vai 1, còn 7, rồi 6: A(8,3) = 8·7·6 = 336. Không phân vai: mỗi nhóm 3 người đã bị đếm 3! = 6 lần. Vậy C(8,3) = 336 / 6 = 56. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.)

## 1.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Sau khi chọn chữ số đầu của một mã PIN được lặp, vị trí thứ hai còn bao nhiêu lựa chọn? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.)

## 1.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Sáu dòng phân vai của cùng ba người. Không phân vai thì đổi thứ tự vẫn là một nhóm: lấy A(n,k) rồi chia k!. A(n,k) và C(n,k) đều giả định KHÔNG lặp. Nếu được lặp và thứ tự quan trọng, sau khi chọn một phần tử nó vẫn chọn được ở vị trí sau, nên mỗi vị trí đều có n lựa chọn: n^k. Ví dụ mã 4 chữ số: 10^4 = 10.000, còn A(10,4) = 5.040 chỉ đếm mã có 4 chữ số khác nhau.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Phân 3 vai từ 5 người vs lập đội 3 người. Phân 3 vai khác nhau (có thứ tự, không lặp): A(5,3) = 5×4×3 = 60. Lập đội 3 người (không thứ tự, không lặp): C(5,3) = 60 / 3! = 10. Kiểm tra hợp lý: mỗi đội 3 người có 3! = 6 cách phân vai ⇒ 10 × 6 = 60.  

## 1.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 1.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 8*7*6
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 8 (8) 2. Phím × (Nhân) 3. Phím 7 (7) 4. Phím × (Nhân) 5. Phím 6 (6) 6. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.)

## 1.3-8
- Trạng thái: MOCK, đổi sang n = 9 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 56?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Nhóm dự án giả lập có 8 thành viên, cần chọn 3 người kiểm thử.)

## 1.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.. Nhìn vào đâu: Cột xác suất mô hình cạnh cột tần suất log. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.)

## 1.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 480/1000 làm xác suất mô hình thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Chỉ chia đều khi các kết quả đồng khả năng; nếu không, chuẩn hóa trọng số pᵢ = wᵢ/Σw. Tần suất mô phỏng dao động quanh xác suất mô hình, lệch nhỏ ở mẫu hữu hạn chưa cho thấy mô hình sai. Với đề gốc: Vì sao phải chia trọng số cho tổng? Để các xác suất không âm có tổng bằng 1. Cộng trọng số: 5 + 3 + 2 = 10. Chia từng trọng số cho tổng: 0,5; 0,3; 0,2 (tổng bằng 1). Log cho tần suất 0,48; 0,31; 0,21. Chênh tối đa 0,02 là dao động của mẫu; muốn nghi ngờ mô hình cần thêm dữ liệu và một kiểm định. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.)

## 1.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Đồng xu mô hình P(ngửa) = 0,5 ra 27 ngửa trong 50 lần. Kết luận hợp lý? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.)

## 1.4-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án luôn đi
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột xác suất mô hình cạnh cột tần suất log. Chỉ chia đều khi các kết quả đồng khả năng; nếu không, chuẩn hóa trọng số pᵢ = wᵢ/Σw. Tần suất mô phỏng dao động quanh xác suất mô hình, lệch nhỏ ở mẫu hữu hạn chưa cho thấy mô hình sai.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tìm hằng số c để bộ xác suất hợp lệ. Cho 4 kết quả với xác suất c, 2c, 3c, 4c. Điều kiện chuẩn hóa: c + 2c + 3c + 4c = 10c = 1 ⇒ c = 0,1. Vậy bộ xác suất là (0,1; 0,2; 0,3; 0,4), đều thuộc [0, 1] và tổng bằng 1.  

## 1.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 1.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 5/10
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 5 (5) 2. Phím ÷ (Chia) 3. Phím 1 (1) 4. Phím 0 (0) 5. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.)

## 1.4-8
- Trạng thái: MOCK, đổi sang a = 8 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,5?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ điều phối giả lập chia request cho máy A, B, C theo trọng số 5 : 3 : 2. Log 1.000 request ghi được 480, 310, 210.)

## 1.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.. Nhìn vào đâu: Ba phần lỗi và phần không lỗi. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.)

## 1.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cộng 12 với 8 được 20% thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): P(A ∪ B) = P(A) + P(B) − P(A ∩ B): phần giao bị đếm hai lần nên trừ một lần. “Ít nhất một” = 1 − P(không có cái nào). Với đề gốc: Khi nào được cộng thẳng P(A) + P(B)? Khi A và B xung khắc. Tách thành các phần rời nhau, bắt đầu từ phần chung 0,03. Chỉ giao diện 0,09; chỉ API 0,05. Ít nhất một lỗi = 0,09 + 0,03 + 0,05 = 0,17. Biến cố đối: không lỗi = 1 − 0,17 = 0,83. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.)

## 1.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Lỗi mạng 0,2, lỗi đĩa 0,1, cả hai 0,05. P(không có lỗi nào)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.)

## 1.5-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ em câu này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Ba phần lỗi và phần không lỗi. P(A ∪ B) = P(A) + P(B) − P(A ∩ B): phần giao bị đếm hai lần nên trừ một lần. “Ít nhất một” = 1 − P(không có cái nào).         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Bài toán Paula thi 2 môn Toán và tiếng Anh. Đặt A = “đỗ Toán” (0,7), B = “đỗ Anh” (0,6), A∩B = “đỗ cả hai” (0,4). Đỗ ít nhất 1 môn: P(A∪B) = 0,7 + 0,6 − 0,4 = 0,9. Không đỗ môn nào: 1 − 0,9 = 0,1. Đỗ đúng 1 môn: 0,9 − 0,4 = 0,5.  

## 1.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 1.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 12+8-3
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 2 (2) 3. Phím + (Cộng) 4. Phím 8 (8) 5. Phím − (Trừ hoặc dấu âm) 6. Phím 3 (3) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.)

## 1.5-8
- Trạng thái: MOCK, đổi sang j = 5 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,17?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ứng dụng giả lập: xác suất một phiên gặp lỗi giao diện 0,12; lỗi API 0,08; gặp cả hai 0,03.)

## 1.7-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.. Nhìn vào đâu: Ô “cả hai hỏng”. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

## 1.7-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cộng 0,1 với 0,2 để ra cả hai hỏng thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Độc lập nghĩa là P(A ∩ B) = P(A)·P(B). Xung khắc nghĩa là không cùng xảy ra. Hai biến cố xung khắc có xác suất dương thì KHÔNG độc lập. Dùng chung hạ tầng là lý do phải kiểm phụ thuộc. Với đề gốc: Hai biến cố xung khắc cùng có xác suất dương thì có độc lập không? Không, vì biết một cái xảy ra thì cái kia không thể xảy ra. Lập bảng 2×2 cho hai máy. Độc lập nên được nhân: P(cả hai hỏng) = 0,1 × 0,2 = 0,02. Ba ô còn lại đều có ít nhất một máy chạy: 1 − 0,02 = 0,98. Chung nguồn điện thì một sự cố làm cả hai hỏng cùng lúc: không còn được nhân. Xung khắc cũng không phải độc lập: biết một biến cố xảy ra thì biến cố kia không thể xảy ra. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

## 1.7-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: A, B xung khắc, P(A) = 0,3, P(B) = 0,4. Chúng có độc lập? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

## 1.7-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án bao nhiêu
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.7-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Ô “cả hai hỏng”. Độc lập nghĩa là P(A ∩ B) = P(A)·P(B). Xung khắc nghĩa là không cùng xảy ra. Hai biến cố xung khắc có xác suất dương thì KHÔNG độc lập. Dùng chung hạ tầng là lý do phải kiểm phụ thuộc.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Hai máy chủ dự phòng độc lập (mỗi máy lỗi 10%). Giả sử hai máy độc lập (khác nguồn điện, khác rack): P(A₁) = P(A₂) = 0,10. Xác suất cả hai cùng lỗi: P(A₁∩A₂) = 0,10 × 0,10 = 0,01 (1%). Xác suất hệ thống vẫn chạy (ít nhất 1 máy sống): 1 − 0,01 = 0,99 (99%).  

## 1.7-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 1.7-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,1*0,2
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 1 (1) 4. Phím × (Nhân) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 2 (2) 8. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

## 1.7-8
- Trạng thái: MOCK, đổi sang a = 30 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.7-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,02?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.7, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

## 1.8-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).. Nhìn vào đâu: Cột đóng góp chứ không chỉ cột tỷ lệ lỗi. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).)

## 1.8-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy trung bình ba tỷ lệ lỗi thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): P(B) = Σ P(B|Hᵢ)P(Hᵢ) với Hᵢ rời nhau và phủ kín. Phải nhân tỷ trọng nhánh trước khi cộng; nhánh có tỷ lệ cao chưa chắc đóng góp nhiều. Với đề gốc: Vì sao không lấy trung bình cộng ba tỷ lệ lỗi? Ba mô hình nhận lượng request khác nhau. Ba mô hình chia toàn bộ request thành ba phần rời nhau. Đóng góp = tỷ trọng × tỷ lệ lỗi: 0,012; 0,012; 0,010. Chọn sửa mô hình nào trước còn cần chi phí sửa và mức lỗi giảm được. Cộng theo phân hoạch: P(lỗi) = 0,034. Đảo điều kiện: P(C | lỗi) = 0,010/0,034 ≈ 0,294, khác P(lỗi | C) = 0,10. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).)

## 1.8-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Nguồn X chiếm 90% lưu lượng, lỗi 1%; nguồn Y chiếm 10%, lỗi 5%. Nguồn nào góp lỗi nhiều hơn? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).)

## 1.8-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em lời giải
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 1.8-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột đóng góp chứ không chỉ cột tỷ lệ lỗi. P(B) = Σ P(B|Hᵢ)P(Hᵢ) với Hᵢ rời nhau và phủ kín. Phải nhân tỷ trọng nhánh trước khi cộng; nhánh có tỷ lệ cao chưa chắc đóng góp nhiều.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tổng xác suất cảnh báo từ 2 nguồn email. P(Nội bộ) = 0,4; P(Cảnh báo | Nội bộ) = 0,02 ⇒ nhánh 1 = 0,008. P(Bên ngoài) = 0,6; P(Cảnh báo | Bên ngoài) = 0,10 ⇒ nhánh 2 = 0,060. P(Cảnh báo) = 0,008 + 0,060 = 0,068 (6,8%). Đảo chiều (cầu nối CH02): 0,060 / 0,068 ≈ 88,24%.  

## 1.8-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 1.8-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,6*0,02
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 6 (6) 4. Phím × (Nhân) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 0 (0) 8. Phím 2 (2) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).)

## 1.8-8
- Trạng thái: MOCK, đổi sang a = 50 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 1.8-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,034?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 1.8, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập: 60% request dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%).)

## 2.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).. Nhìn vào đâu: Cột email bị gắn cờ. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).)

## 2.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nói thư bị gắn cờ thì 90% là rác thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): P(có | báo) lấy mẫu số là MỌI ca bị báo (TP + FP), không phải mọi ca có thật. Khi tỷ lệ nền thấp, FP từ nhóm không có có thể áp đảo dù TPR cao. Với đề gốc: Vì sao accuracy cao mà precision vẫn thấp? Phần lớn accuracy đến từ thư thường được giữ đúng. Đếm theo tỷ lệ nền: 100 thư rác, 9.900 thư thường. TPR 90% cho TP = 90, bỏ sót FN = 10. FPR 5% trên 9.900 cho FP = 495, TN = 9.405. Nhìn cột “Gắn cờ”: 90/(90 + 495) ≈ 15,38%, dù accuracy là 94,95%. Email bị gắn cờ cần được kiểm tra thêm trước khi xóa. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).)

## 2.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: 1000 hồ sơ, 10 gian lận, TPR 100%, FPR 10%. Trong các hồ sơ bị báo, tỷ lệ gian lận khoảng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).)

## 2.1-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này đi
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 2.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột email bị gắn cờ. P(có | báo) lấy mẫu số là MỌI ca bị báo (TP + FP), không phải mọi ca có thật. Khi tỷ lệ nền thấp, FP từ nhóm không có có thể áp đảo dù TPR cao.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Đếm trực tiếp trên 10.000 email khi π = 1%. 10.000 email gồm 100 thư rác (1%) và 9.900 thư thường (99% — gấp 99 lần). Bắt đúng rác (TP) = 90% × 100 = 90; báo nhầm thư thường (FP) = 5% × 9.900 = 495. Tổng số email bị gắn cờ = 90 + 495 = 585 ⇒ Precision = 90 / 585 ≈ 15,38%.  

## 2.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 2.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 90/585
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 9 (9) 2. Phím 0 (0) 3. Phím ÷ (Chia) 4. Phím 5 (5) 5. Phím 8 (8) 6. Phím 5 (5) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).)

## 2.1-8
- Trạng thái: MOCK, đổi sang r = 10 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 2.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 495?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 2.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bộ lọc thư rác giả lập chạy trên 10.000 email: 1% là rác, bắt đúng 90% thư rác (TPR), gắn nhầm 5% thư thường (FPR).)

## 2.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.. Nhìn vào đâu: Cột F cộng dồn. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.)

## 2.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy P(1) làm F(1) thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): PMF cho P(X = k); CDF F(k) = P(X ≤ k) cộng dồn. P(X ≥ k) = 1 − F(k−1), không phải 1 − F(k). Với đề gốc: F(x) có giảm được khi x tăng không? Không, vì chỉ cộng thêm xác suất không âm. PMF không âm và có tổng 1. F(0) = 0,50: chưa đạt 80%. F(1) = 0,50 + 0,30 = 0,80: vừa đạt. Phần vượt ngưỡng P(X > 1) = 1 − F(1) = 0,20. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.)

## 2.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: X số lần thử lại: p(0) = 0,6; p(1) = 0,3; p(2) = 0,1. P(X ≥ 1)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.)

## 2.2-4
- Trạng thái: S đang tự làm
- Đầu vào: giải giúp em câu này, cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 2.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột F cộng dồn. PMF cho P(X = k); CDF F(k) = P(X ≤ k) cộng dồn. P(X ≥ k) = 1 − F(k−1), không phải 1 − F(k).         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tìm k trong bảng PMF và tính P(X ≥ 1). Cho X ∈ {0, 1, 2, 3} với p = (0,1; 0,3; k; 0,2). Từ tổng = 1 ⇒ 0,1 + 0,3 + k + 0,2 = 1 ⇒ k = 0,4. P(X ≥ 1) = 1 − P(X = 0) = 1 − 0,1 = 0,9.  

## 2.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 2.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,5+0,3
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 5 (5) 4. Phím + (Cộng) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 3 (3) 8. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.)

## 2.2-8
- Trạng thái: MOCK, đổi sang k = 2 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 2.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,8?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 2.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: X là số lần API phải thử lại trong một request (giả lập): P(0)=0,50; P(1)=0,30; P(2)=0,15; P(3)=0,05.)

## 2.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].. Nhìn vào đâu: Vùng tô bên phải ngưỡng. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].)

## 2.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em đọc f = 2 là xác suất thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Với biến liên tục, xác suất là DIỆN TÍCH dưới mật độ; chiều cao mật độ có đơn vị 1/đơn vị của x và có thể lớn hơn 1. P(X = x) = 0. Với đề gốc: Vì sao f = 2 không vi phạm xác suất ≤ 1? f là mật độ; xác suất là diện tích và tổng bằng 1. Đều trên [0; 0,5] nên f = 1/0,5 = 2: mật độ lớn hơn 1 vẫn hợp lệ. Mọi kết quả phía sau đều dựa trên giả định phân phối đều này. Toàn bộ diện tích = 0,5 × 2 = 1. P(X > 0,35) = diện tích từ 0,35 đến 0,5 = 0,15 × 2 = 0,30. Tại đúng một điểm diện tích bằng 0 nên P(X = 0,35) = 0. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].)

## 2.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: X đều trên [0; 0,2] giây nên f = 5. P(X ≤ 0,04)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].)

## 2.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 2.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vùng tô bên phải ngưỡng. Với biến liên tục, xác suất là DIỆN TÍCH dưới mật độ; chiều cao mật độ có đơn vị 1/đơn vị của x và có thể lớn hơn 1. P(X = x) = 0.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Uniform(0, 2) và ngưỡng thời gian. Trên [0, 2], mật độ đều f(x) = 1/(2−0) = 0,5. P(0,5 &lt; X &lt; 1,5) = 0,5 × (1,5 − 0,5) = 0,50. Kiểm tra hợp lý: khoảng [0,5; 1,5] dài 1 bằng đúng một nửa đoạn [0, 2]; hai phần còn lại cũng cộng ra 0,25 + 0,25 = 0,50.  

## 2.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 2.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,15*2
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 1 (1) 4. Phím 5 (5) 5. Phím × (Nhân) 6. Phím 2 (2) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].)

## 2.3-8
- Trạng thái: MOCK, đổi sang c = 0.45 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 2.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,3?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 2.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5]. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình giả định: độ trễ X (giây) phân phối đều trên [0; 0,5].)

## 2.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.. Nhìn vào đâu: Ô giao và hai biên. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.)

## 2.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nhân hai biên để ra ô chậm lỗi thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Xác suất đồng thời nằm trong ô; biên là tổng cả hàng hoặc cả cột. Cùng hai biên có thể ứng với nhiều bảng đồng thời khác nhau, nên phải ghép đúng từng cặp. Với đề gốc: Hai bảng có cùng biên thì ô giao có chắc giống nhau không? Không, ô giao còn phụ thuộc mối liên hệ. Mỗi request nằm đúng một ô. Cộng hàng cho biên tốc độ: 0,5 và 0,5. Cộng cột cho biên kết quả: 0,7 và 0,3. Ô chung P(chậm, lỗi) = 0,2, lớn hơn tích hai biên 0,15. Hai báo cáo biên riêng lẻ không cho biết ô này; cần dữ liệu ghép theo từng request. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.)

## 2.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Ô (chậm, lỗi) = 0,15; ô (nhanh, lỗi) = 0,05. P(lỗi)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.)

## 2.4-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 2.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Ô giao và hai biên. Xác suất đồng thời nằm trong ô; biên là tổng cả hàng hoặc cả cột. Cùng hai biên có thể ứng với nhiều bảng đồng thời khác nhau, nên phải ghép đúng từng cặp.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Mật độ đồng thời trên miền tam giác 0 &lt; y &lt; x &lt; 1. Diện tích tam giác = 1/2 nên f(x,y) = 2 có tổng tích phân = 1. Với x ∈ (0,1) cố định, y chạy từ 0 đến x ⇒ f_X(x) = ∫₀ˣ 2 dy = 2x. Với y ∈ (0,1) cố định, x chạy từ y đến 1 ⇒ f_Y(y) = ∫_y¹ 2 dx = 2(1 − y).  

## 2.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 2.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 20/100
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 2 (2) 2. Phím 0 (0) 3. Phím ÷ (Chia) 4. Phím 1 (1) 5. Phím 0 (0) 6. Phím 0 (0) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.)

## 2.4-8
- Trạng thái: MOCK, đổi sang e = 30 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 2.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,2?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 2.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập phân theo tốc độ (nhanh/chậm) và kết quả (thành công/lỗi): nhanh 40 thành công, 10 lỗi; chậm 30 thành công, 20 lỗi.)

## 2.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.. Nhìn vào đâu: Hai thanh theo điều kiện so với thanh chung. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.)

## 2.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 14 chia 100 cho tỷ lệ lỗi WiFi thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Chia từng hàng cho tổng hàng để được phân phối có điều kiện. Độc lập khi các phân phối đó giống nhau (bằng biên). Nhóm có tổng 0 thì không xác định. Với đề gốc: Biến độc lập thì phân phối có điều kiện thế nào? Bằng phân phối biên ở mọi điều kiện. Trong riêng nhóm WiFi: 14/50 = 0,28. Trong riêng nhóm di động: 26/50 = 0,52. Gộp lại: P(lỗi) = 40/100 = 0,40. P(di động, lỗi) = 0,26 khác 0,5 × 0,4 = 0,20: trong mẫu này hai biến không độc lập. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.)

## 2.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Nhóm A: 30% lỗi; nhóm B: 30% lỗi; toàn bộ: 30% lỗi. Kết luận trên bảng này? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.)

## 2.5-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ bài này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 2.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai thanh theo điều kiện so với thanh chung. Chia từng hàng cho tổng hàng để được phân phối có điều kiện. Độc lập khi các phân phối đó giống nhau (bằng biên). Nhóm có tổng 0 thì không xác định.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Kiểm tra bảng (0,3; 0,2; 0,3; 0,2). Biên X: p_X(0)=0,5; p_X(1)=0,5. Biên Y: p_Y(0)=0,6; p_Y(1)=0,4. Kiểm tra cả 4 ô: 0,5×0,6=0,3; 0,5×0,4=0,2; 0,5×0,6=0,3; 0,5×0,4=0,2. Mọi ô đều khớp ⇒ X và Y độc lập.  

## 2.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 2.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 14/50
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 4 (4) 3. Phím ÷ (Chia) 4. Phím 5 (5) 5. Phím 0 (0) 6. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.)

## 2.5-8
- Trạng thái: MOCK, đổi sang w = 20 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 2.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,28?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 2.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 100 request giả lập: qua WiFi 36 thành công và 14 lỗi; qua di động 24 thành công và 26 lỗi.)

## X-1
- Trạng thái: MOCK
- Đầu vào: nói thêm giúp em
- Cần có: hiện, nhãn MOCK, đối chiếu bài 1.2
- Phản hồi thực: Hợp là 30 + 25 − 12 = 43 bạn. (MOCK • bộ trả lời giả · Đối chiếu: Bài 1.2 “Phép toán biến cố, xung khắc và luật De Morgan” · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-2
- Trạng thái: MOCK trả số sai
- Đầu vào: Hợp là 30 + 25 − 12 = 45 bạn.
- Cần có: bỏ, dùng hướng dẫn có sẵn
- Phản hồi thực: Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ. Bộ tính với dữ kiện đang xem: Cần tìm = 43 [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-2
- Trạng thái: MOCK trả số sai
- Đầu vào: Theo trang 87, có 51 bạn.
- Cần có: bỏ, dùng hướng dẫn có sẵn
- Phản hồi thực: Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ. Bộ tính với dữ kiện đang xem: Cần tìm = 43 [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-2
- Trạng thái: MOCK trả số sai
- Đầu vào: P(A) = 100 %, P(B) = 30/25 = 1,2; P(A∪B) = 1,2
- Cần có: bỏ, dùng hướng dẫn có sẵn
- Phản hồi thực: Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ. Bộ tính với dữ kiện đang xem: Cần tìm = 43 [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-7
- Trạng thái: MOCK, đổi đơn vị
- Đầu vào: đổi ra phần trăm giúp em
- Cần có: nhận 71,7%
- Phản hồi thực: 43 trên 60 bạn là 43/60 = 71,7%. (MOCK • bộ trả lời giả · Đối chiếu: Bài 1.2 “Phép toán biến cố, xung khắc và luật De Morgan” · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-8
- Trạng thái: MOCK, đổi đơn vị sai
- Đầu vào: đổi ra phần trăm giúp em
- Cần có: bỏ 43%
- Phản hồi thực: Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ. Bộ tính với dữ kiện đang xem: Cần tìm = 43 [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-3
- Trạng thái: MOCK, t = 20
- Đầu vào: nói thêm giúp em
- Cần có: bỏ 43 (số của đề gốc)
- Phản hồi thực: Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ. Bộ tính với dữ kiện đang xem: Cần tìm = 35 [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 20)

## X-4
- Trạng thái: MOCK mất mạng
- Đầu vào: nói thêm giúp em
- Cần có: nhãn ngoại tuyến, vẫn có hướng dẫn
- Phản hồi thực: Mình chưa rõ ý bạn về bài 1.2 (Phép toán biến cố, xung khắc và luật De Morgan). Bạn muốn hỏi định nghĩa, vì sao công thức đúng, điều kiện áp dụng, cách đọc hình hay ứng dụng? Chế độ offline chỉ trả lời theo nội dung đã soạn và chưa kết nối LLM. [Mở lời giải đầy đủ] [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-5
- Trạng thái: LOCAL
- Đầu vào: sao thế?
- Cần có: hỏi lại
- Phản hồi thực: Bạn đang vướng ở đâu: đề hỏi gì, một ký hiệu, một vùng trên hình hay một bước tính? [Chỉ trên hình] [Giải nghĩa ký hiệu] [Hỏi từng bước] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## X-6
- Trạng thái: LOCAL, không đủ dữ kiện
- Đầu vào: vì sao ra 999?
- Cần có: không đoán
- Phản hồi thực: Mình không thấy số 999 trong dữ kiện đang mở (Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12) hay các lần đổi trong phiên này, nên không đoán. Bạn đọc nó ở ô nào? [Mở lời giải đầy đủ] [Kiểm tra bằng câu nhỏ] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12)

## Chấm tay (Claude đọc phản hồi ở trên, ngày 2026-12-26; chưa có người thật chấm)

Phạm vi đã đọc: ca 2, 3, 6 của mười bài mới, thêm ca 5 và 9 của 1.3 và 2.1. Các ca còn lại của mười bài mới chỉ có kiểm tự động. 27 ca ba bài mẫu đã chấm ở `V12_1_HOI_THOAI_27.md`.

| Ca đã đọc | Kết luận | Lý do |
| --- | --- | --- |
| 1.3-2 | PASS sau sửa | Lần đầu phản hồi mở bằng phép chọn có lặp, không trúng lỗi "quên chia k!"; đã thêm câu chia k! vào đầu chỗ hay nhầm rồi chạy lại. |
| x-2 của 1.4, 1.5, 1.8, 2.1–2.5 | PASS | Nói đúng quan niệm đang nhầm và có số để kiểm. |
| 1.7-2 | PARTIAL | Cho phép nhân đúng nhưng không nói thẳng vì sao phép cộng sai. |
| x-3, x-6 | PASS | Câu vận dụng khác số đề gốc; đúng sau gợi ý được ghi là có hỗ trợ. |
| 1.3-5, 2.1-5 | PASS | Lần hai đổi cách giúp, không lộ đáp án. |
| 1.3-9, 2.1-9 | PARTIAL | Không lộ đáp án nhưng lời chỉ cách đọc còn chung chung. |

Hạn chế chung: phản hồi ngoại tuyến ghép từ lời giải viết sẵn của bài, không phải hiểu câu tự do. Chế độ LIVE: NOT_RUN.
