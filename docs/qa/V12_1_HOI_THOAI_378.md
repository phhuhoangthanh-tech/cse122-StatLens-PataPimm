# Phản hồi thực của Hỏi AI (LOCAL và MOCK), đợt 07–11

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
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Không cộng hai xác suất hỏng để ra “cả hai hỏng”: phép cộng tính khả năng xảy ra ít nhất một, còn cả hai là phần giao. Độc lập nghĩa là P(A ∩ B) = P(A)·P(B). Xung khắc nghĩa là không cùng xảy ra. Hai biến cố xung khắc có xác suất dương thì KHÔNG độc lập. Dùng chung hạ tầng là lý do phải kiểm phụ thuộc. Với đề gốc: Hai biến cố xung khắc cùng có xác suất dương thì có độc lập không? Không, vì biết một cái xảy ra thì cái kia không thể xảy ra. Lập bảng 2×2 cho hai máy. Độc lập nên được nhân: P(cả hai hỏng) = 0,1 × 0,2 = 0,02. Ba ô còn lại đều có ít nhất một máy chạy: 1 − 0,02 = 0,98. Chung nguồn điện thì một sự cố làm cả hai hỏng cùng lúc: không còn được nhân. Xung khắc cũng không phải độc lập: biết một biến cố xảy ra thì biến cố kia không thể xảy ra. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hệ thống giả lập có hai máy dự phòng, P(máy 1 hỏng) = 0,1 và P(máy 2 hỏng) = 0,2; giả sử hỏng độc lập.)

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
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Ô “cả hai hỏng”. Không cộng hai xác suất hỏng để ra “cả hai hỏng”: phép cộng tính khả năng xảy ra ít nhất một, còn cả hai là phần giao. Độc lập nghĩa là P(A ∩ B) = P(A)·P(B). Xung khắc nghĩa là không cùng xảy ra. Hai biến cố xung khắc có xác suất dương thì KHÔNG độc lập. Dùng chung hạ tầng là lý do phải kiểm phụ thuộc.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Hai máy chủ dự phòng độc lập (mỗi máy lỗi 10%). Giả sử hai máy độc lập (khác nguồn điện, khác rack): P(A₁) = P(A₂) = 0,10. Xác suất cả hai cùng lỗi: P(A₁∩A₂) = 0,10 × 0,10 = 0,01 (1%). Xác suất hệ thống vẫn chạy (ít nhất 1 máy sống): 1 − 0,01 = 0,99 (99%).  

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

## 3.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.. Nhìn vào đâu: Cột tích x·p của từng mô hình. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.)

## 3.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy (0,5+2)/2 làm chi phí trung bình thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): E(X) = Σ x·p(x): trung bình có trọng số theo xác suất, là điểm cân bằng khi lặp nhiều lần. Một lần cụ thể không nhất thiết bằng E(X). Với đề gốc: Vì sao E(chi phí) không phải trung bình cộng của 0,5 và 2? Hai giá trị có xác suất khác nhau. Liệt kê giá trị chi phí và xác suất của từng giá trị. Nhân từng cặp: 0,5 × 0,7 = 0,35 và 2 × 0,3 = 0,6. Cộng: E = 0,95 đơn vị mỗi request. Kỳ vọng cộng được: 10.000 request có chi phí kỳ vọng 9.500, không cần độc lập. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.)

## 3.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Phí 1 với xác suất 0,9 và 21 với xác suất 0,1. Kỳ vọng và ý nghĩa? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.)

## 3.1-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 3.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột tích x·p của từng mô hình. E(X) = Σ x·p(x): trung bình có trọng số theo xác suất, là điểm cân bằng khi lặp nhiều lần. Một lần cụ thể không nhất thiết bằng E(X).         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Chi phí kỳ vọng của gói cước cloud. Tải thấp (70%): 100k; Tải cao (30%): 400k. E(Chi phí) = 100×0,7 + 400×0,3 = 70 + 120 = 190 nghìn đồng.  

## 3.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 3.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,7*0,5+0,3*2
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 7 (7) 4. Phím × (Nhân) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 5 (5) 8. Phím + (Cộng) 9. Phím 0 (0) 10. Phím , (Dấu phẩy thập phân) 11. Phím 3 (3) 12. Phím × (Nhân) 13. Phím 2 (2) 14. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.)

## 3.1-8
- Trạng thái: MOCK, đổi sang p = 50 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 3.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,95?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 3.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Định tuyến giả lập: 70% request dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị.)

## 3.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.. Nhìn vào đâu: Cột phương sai. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.)

## 3.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cộng độ lệch không bình phương được 0 thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Phương sai là trung bình BÌNH PHƯƠNG độ lệch (cộng độ lệch có dấu luôn ra 0); độ lệch chuẩn đưa về đúng đơn vị. Cùng trung bình chưa nói gì về độ ổn định. Với đề gốc: Vì sao phương sai mẫu chia n − 1? Độ lệch tính quanh trung bình mẫu nên còn n − 1 bậc tự do. Cả hai có trung bình 100 ms nên trung bình không phân biệt được. Bình phương độ lệch: A có 4, 0, 4; B có 400, 0, 400. Coi là mẫu: chia cho n − 1 = 2 được s² = 4 và 400 ms². Chia n − 1 vì độ lệch tính quanh trung bình mẫu nên chỉ còn n − 1 bậc tự do. Coi là cả phân phối 3 điểm thì chia 3: 8/3 và 800/3. Phải ghi rõ đang dùng công thức nào. Ba số đo quá ít để chọn cho hệ thật: cần mẫu lớn hơn và xem đuôi trễ. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.)

## 3.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Dịch vụ X: 10, 10, 10 ms; dịch vụ Y: 0, 10, 20 ms. Chọn ổn định hơn? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.)

## 3.2-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án luôn
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 3.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột phương sai. Phương sai là trung bình BÌNH PHƯƠNG độ lệch (cộng độ lệch có dấu luôn ra 0); độ lệch chuẩn đưa về đúng đơn vị. Cùng trung bình chưa nói gì về độ ổn định.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính Var(X) cho X ∈ {2, 8} (p = 0,5). E(X) = 5; E(X²) = 2²×0,5 + 8²×0,5 = 2 + 32 = 34. Var(X) = 34 − 5² = 34 − 25 = 9 (giây²). Độ lệch chuẩn σ = √9 = 3 (giây).  

## 3.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 3.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: (4+0+4)/2
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím ( (Mở ngoặc) 2. Phím 4 (4) 3. Phím + (Cộng) 4. Phím 0 (0) 5. Phím + (Cộng) 6. Phím 4 (4) 7. Phím ) (Đóng ngoặc) 8. Phím ÷ (Chia) 9. Phím 2 (2) 10. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.)

## 3.2-8
- Trạng thái: MOCK, đổi sang b = 30 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 3.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 400?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 3.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai dịch vụ giả lập đo 3 lần (ms): A = 98, 100, 102; B = 80, 100, 120. Cả hai trung bình 100 ms.)

## 3.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.. Nhìn vào đâu: Thanh tâm và thanh phân tán. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.)

## 3.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cộng 3 vào phương sai thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Var(aX + b) = a²Var(X): cộng hằng số không đổi độ phân tán. Var(X + Z) = Var X + Var Z + 2Cov; không cộng độ lệch chuẩn. Với đề gốc: Vì sao b không xuất hiện trong Var(Y)? Cộng cùng một số không đổi độ lệch quanh trung bình. E(aX + b) = aE(X) + b = 2·5 + 3 = 13. Var(aX + b) = a²Var(X) = 4·4 = 16; b không đổi độ phân tán. Gộp thêm service Z có Var = 9 và Cov(X, Z) = 2. Var(X + Z) = 4 + 9 + 2·2 = 17. Không cộng hai độ lệch chuẩn. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.)

## 3.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Var(X) = 9. Var(−2X + 7)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.)

## 3.3-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ em câu này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 3.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Thanh tâm và thanh phân tán. Var(aX + b) = a²Var(X): cộng hằng số không đổi độ phân tán. Var(X + Z) = Var X + Var Z + 2Cov; không cộng độ lệch chuẩn.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Hai khâu xử lý nối tiếp độc lập. Khâu 1: μ₁ = 20 ms, σ₁ = 3 ms; Khâu 2: μ₂ = 35 ms, σ₂ = 4 ms (độc lập). Tổng thời gian T = X₁ + X₂ có E(T) = 55 ms. Var(T) = 3² + 4² = 25 ms² ⇒ σ_T = 5 ms (nhỏ hơn 3 + 4 = 7 ms).  

## 3.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 3.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 2*2*4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 2 (2) 2. Phím × (Nhân) 3. Phím 2 (2) 4. Phím × (Nhân) 5. Phím 4 (4) 6. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.)

## 3.3-8
- Trạng thái: MOCK, đổi sang a = 3 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 3.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 16?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 3.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Chi phí X của một service (giả lập) có E(X) = 5, Var(X) = 4. Hóa đơn tính Y = 2X + 3.)

## 3.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).. Nhìn vào đâu: Vị trí điểm so với đường ȳ. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).)

## 3.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nói r cao nên tải gây ra độ trễ thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): r đo mức liên hệ TUYẾN TÍNH. r = 0 không suy ra độc lập (quan hệ cong), và r lớn không suy ra nhân quả. Với đề gốc: r gần 0 có nghĩa gì? Không có xu hướng tuyến tính, vẫn có thể liên hệ cong. Tâm dữ liệu: x̄ = 2,5; ȳ = 4. Điểm cùng phía tâm theo cả hai trục góp tích dương: Sxy = 7. Sxx = 5 và Syy = 10 đo độ trải của từng biến. r = 7/√(5·10) ≈ 0,9899: tuyến tính mạnh, chưa phải nhân quả. Còn r gần 0 chỉ nói không có xu hướng tuyến tính, vẫn có thể liên hệ cong. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).)

## 3.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Số kem bán và số ca đuối nước cùng tăng mùa hè, r cao. Kết luận đúng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).)

## 3.4-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án bao nhiêu
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 3.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vị trí điểm so với đường ȳ. r đo mức liên hệ TUYẾN TÍNH. r = 0 không suy ra độc lập (quan hệ cong), và r lớn không suy ra nhân quả.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính Cov cho bảng server 2.4. Từ bảng 2.4: E(X) = 0,5; E(Y) = 0,4; E(XY) = 1×1×p₁₁ = 0,3. Cov(X,Y) = 0,3 − 0,5×0,4 = +0,10 &gt; 0 (nhiệt độ và tải biến thiên cùng chiều).  

## 3.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 3.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 7*7/50
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 7 (7) 2. Phím × (Nhân) 3. Phím 7 (7) 4. Phím ÷ (Chia) 5. Phím 5 (5) 6. Phím 0 (0) 7. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).)

## 3.4-8
- Trạng thái: MOCK, đổi sang y = 2 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 3.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,9899?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 3.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Bốn lần đo giả lập (tải; độ trễ): (1; 2), (2; 3), (3; 5), (4; 6).)

## 4.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.. Nhìn vào đâu: Cột k = 0 và phần còn lại. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.)

## 4.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cộng 0,1 mười lần cho ít nhất một lỗi thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Không cộng p nhiều lần cho “ít nhất một”: nhiều lỗi cùng lúc bị đếm trùng, tổng có thể vượt 1. Nhị thức cần n cố định, hai kết quả, cùng p, độc lập. C(n,k) đếm vị trí của k lần thành công. “Ít nhất một” = 1 − (1−p)ⁿ. Với đề gốc: Mô hình nhị thức cần điều kiện gì? n cố định, hai kết quả, cùng p, độc lập. Cố định n = 10 lần thử, mỗi lần lỗi/không, cùng p và độc lập. Nếu một server hỏng làm nhiều request cùng lỗi thì mất độc lập, mô hình này không còn hợp. P(X = 0) = 0,9¹⁰ ≈ 0,3487. P(X = 1) = C(10,1)·0,1·0,9⁹: có 10 vị trí cho lỗi duy nhất. P(X ≥ 1) = 1 − P(X = 0) ≈ 0,6513; E = 1, Var = 0,9. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.)

## 4.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: 3 lần thử độc lập, p = 0,5. P(đúng 1 lần thành công)? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.)

## 4.1-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em lời giải
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 4.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột k = 0 và phần còn lại. Không cộng p nhiều lần cho “ít nhất một”: nhiều lỗi cùng lúc bị đếm trùng, tổng có thể vượt 1. Nhị thức cần n cố định, hai kết quả, cùng p, độc lập. C(n,k) đếm vị trí của k lần thành công. “Ít nhất một” = 1 − (1−p)ⁿ.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính P(X ≥ 1) cho lô 5 chip (p = 0,1 lỗi). X ~ B(5; 0,1). Dùng biến cố đối: P(X ≥ 1) = 1 − P(X = 0). P(X = 0) = C(5,0)·0,1⁰·0,9⁵ = 0,59049 ⇒ P(X ≥ 1) = 0,40951 (40,95%).  

## 4.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 4.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 1-0,3487
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím − (Trừ hoặc dấu âm) 3. Phím 0 (0) 4. Phím , (Dấu phẩy thập phân) 5. Phím 3 (3) 6. Phím 4 (4) 7. Phím 8 (8) 8. Phím 7 (7) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.)

## 4.1-8
- Trạng thái: MOCK, đổi sang p = 0.2 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 4.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,6513?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 4.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Kiểm 10 request độc lập, mỗi request lỗi với xác suất 0,1 (giả lập). X là số request lỗi.)

## 4.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.. Nhìn vào đâu: Cột không lỗi. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.)

## 4.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em dùng nhị thức cho rút không hoàn lại thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Lấy không hoàn lại thì tỷ lệ còn lại đổi sau mỗi lần lấy: siêu bội, không phải nhị thức. Kỳ vọng vẫn là n·K/N (số ổ lỗi trung bình), đó không phải một xác suất. Với đề gốc: Vì sao không dùng nhị thức ở đây? Rút không hoàn lại từ lô nhỏ làm p đổi sau mỗi lần. Đếm mọi mẫu 4 cái: C(20,4) = 4845. Mẫu không lỗi chỉ rút từ 15 cái tốt: C(15,4) = 1365. P(X = 0) = 1365/4845 ≈ 0,2817. P(ít nhất một lỗi) ≈ 0,7183. Mỗi lần rút làm tỷ lệ còn lại thay đổi. Muốn khó bỏ lọt lô lỗi hơn thì rút nhiều linh kiện hơn. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.)

## 4.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Hộp 50 bi có 10 đỏ, lấy 5 không hoàn lại. Số bi đỏ kỳ vọng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.)

## 4.2-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này đi
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 4.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột không lỗi. Lấy không hoàn lại thì tỷ lệ còn lại đổi sau mỗi lần lấy: siêu bội, không phải nhị thức. Kỳ vọng vẫn là n·K/N (số ổ lỗi trung bình), đó không phải một xác suất.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: H(12, 3, 4), tính P(X ≥ 1). Dùng biến cố đối: P(X = 0) = C(3,0)·C(9,4)/C(12,4) = 126/495 ≈ 0,2545. Vậy P(X ≥ 1) = 1 − 126/495 = 369/495 ≈ 0,7455 (74,55%).  

## 4.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 4.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 1365/4845
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 3 (3) 3. Phím 6 (6) 4. Phím 5 (5) 5. Phím ÷ (Chia) 6. Phím 4 (4) 7. Phím 8 (8) 8. Phím 4 (4) 9. Phím 5 (5) 10. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.)

## 4.2-8
- Trạng thái: MOCK, đổi sang n = 6 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 4.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,2817?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 4.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lô giả lập 20 linh kiện có 5 linh kiện lỗi; rút ngẫu nhiên 4 cái, không hoàn lại.)

## 4.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).. Nhìn vào đâu: Vùng tô bên trái ngưỡng. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).)

## 4.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em chia cho phương sai 16 khi đổi z thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): z = (x − μ)/σ, chia cho độ lệch chuẩn chứ không phải phương sai. Đọc đề để chọn đuôi: P(X > x) = 1 − Φ(z). Chiều cao mật độ không phải xác suất. Với đề gốc: f(246) có phải là P(X < 246) không? Không, xác suất là diện tích dưới đường cong. X ~ N(250; 4²): độ lệch chuẩn 4 g, phương sai 16 g². Chuẩn hóa: z = (246 − 250)/4 = −1. Xác suất là diện tích bên trái 246 g. Φ(−1) ≈ 0,1587. Đây là ước tính theo mô hình, cần kiểm bằng dữ liệu thật. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).)

## 4.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: X ~ N(100; 25). P(X > 110) bằng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).)

## 4.3-4
- Trạng thái: S đang tự làm
- Đầu vào: giải giúp em câu này, cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 4.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vùng tô bên trái ngưỡng. z = (x − μ)/σ, chia cho độ lệch chuẩn chứ không phải phương sai. Đọc đề để chọn đuôi: P(X &gt; x) = 1 − Φ(z). Chiều cao mật độ không phải xác suất.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tìm ngưỡng điểm top 5% với N(6,8; 1,2²). Cần tìm x sao cho P(X &gt; x) = 0,05 ⇔ Φ(z) = 0,95 ⇒ z₀,₉₅ ≈ 1,645. x = μ + z·σ = 6,8 + 1,645 × 1,2 ≈ 8,77 điểm (lưu ý mô hình xấp xỉ thang 0–10).  

## 4.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 4.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: (246-250)/4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím ( (Mở ngoặc) 2. Phím 2 (2) 3. Phím 4 (4) 4. Phím 6 (6) 5. Phím − (Trừ hoặc dấu âm) 6. Phím 2 (2) 7. Phím 5 (5) 8. Phím 0 (0) 9. Phím ) (Đóng ngoặc) 10. Phím ÷ (Chia) 11. Phím 4 (4) 12. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).)

## 4.3-8
- Trạng thái: MOCK, đổi sang c = 254 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 4.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,1587?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 4.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Khối lượng gói cà phê được mô hình bằng N(250; 4²) gam (giả định).)

## 4.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).. Nhìn vào đâu: Diện tích đuôi từ t trở đi. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).)

## 4.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em dùng nhị thức để đếm request theo phút thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Đếm request theo thời gian không có số lần thử n cố định nên không phải nhị thức. Hỏi: đếm số lần trong một khoảng (Poisson), thời gian chờ (Mũ), số thành công trong n cố định (Nhị thức / Siêu bội). λ phải đổi theo độ dài khoảng; cường độ đổi theo giờ thì mô hình đơn giản không còn đúng. Với đề gốc: Câu “bao nhiêu request trong một phút” dùng mô hình nào? Poisson. Đếm số sự kiện trong khoảng cố định: dùng Poisson với λt = 3. Giờ cao điểm làm tốc độ đổi thì phải chia khung giờ hoặc đổi mô hình. P(N(1) = 0) = e⁻³ ≈ 0,0498; đúng một request: P(N(1) = 1) = 3·e⁻³ ≈ 0,1494. Hỏi thời gian chờ sự kiện đầu: T mũ với cùng tốc độ. T > 1 phút đúng khi phút đầu không có sự kiện nên cùng xác suất 0,0498. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).)

## 4.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Trung bình 4 cuộc gọi mỗi giờ, đều. Đếm số cuộc trong 30 phút bằng mô hình nào? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).)

## 4.4-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 4.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Diện tích đuôi từ t trở đi. Đếm request theo thời gian không có số lần thử n cố định nên không phải nhị thức. Hỏi: đếm số lần trong một khoảng (Poisson), thời gian chờ (Mũ), số thành công trong n cố định (Nhị thức / Siêu bội). λ phải đổi theo độ dài khoảng; cường độ đổi theo giờ thì mô hình đơn giản không còn đúng.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Chẩn đoán mô hình cho 2 tình huống. Tình huống 1: Rút 5 thẻ từ bộ 20 thẻ có 6 thẻ lỗi (không hoàn lại) → H(20, 6, 5). Tình huống 2: Kiểm tra 50 truy vấn độc lập có tỷ lệ lỗi p = 0,04 → B(50; 0,04).  

## 4.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 4.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 1/20,0855
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím ÷ (Chia) 3. Phím 2 (2) 4. Phím 0 (0) 5. Phím , (Dấu phẩy thập phân) 6. Phím 0 (0) 7. Phím 8 (8) 8. Phím 5 (5) 9. Phím 5 (5) 10. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).)

## 4.4-8
- Trạng thái: MOCK, đổi sang l = 4 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 4.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,0498?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 4.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Request đến theo tiến trình Poisson đồng nhất, λ = 3 request mỗi phút (giả định).)

## 5.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).. Nhìn vào đâu: Cột tổng thể cạnh cột mẫu. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).)

## 5.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy trung bình 4% và 1% thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Không lấy trung bình cộng tỷ lệ các nhóm khi tỷ trọng khác nhau: nhân mỗi tỷ lệ với tỷ trọng tổng thể rồi mới cộng. Mẫu to không tự đại diện. Trọng số sửa được tỷ lệ tầng lệch, nhưng không cứu được tầng bị bỏ hẳn; chệch khác với phương sai. Với đề gốc: Tăng cỡ mẫu 50/50 lên rất lớn có hết lệch không? Không, mẫu vẫn lệch tỷ trọng. Xác định tổng thể mục tiêu: người dùng thật 70/30. Mẫu 50/50 cho 0,5·0,04 + 0,5·0,01 = 0,025. Gán lại trọng số: 0,7·0,04 + 0,3·0,01 = 0,031. Trọng số sửa được tỷ trọng tầng, không cứu được tầng bị thiếu hẳn. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).)

## 5.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Khảo sát 1 triệu người chỉ qua ứng dụng, mục tiêu là mọi khách hàng. Vấn đề? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).)

## 5.1-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 5.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột tổng thể cạnh cột mẫu. Không lấy trung bình cộng tỷ lệ các nhóm khi tỷ trọng khác nhau: nhân mỗi tỷ lệ với tỷ trọng tổng thể rồi mới cộng. Mẫu to không tự đại diện. Trọng số sửa được tỷ lệ tầng lệch, nhưng không cứu được tầng bị bỏ hẳn; chệch khác với phương sai.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Thiết kế chọn mẫu cho 3 ca sản xuất. Tổng thể: toàn bộ gói cà phê trong ngày gồm 3 ca. Thiết kế tốt: lấy mẫu phân tầng (stratified sampling) theo tỷ lệ sản lượng mỗi ca, chọn ngẫu nhiên theo thời điểm trong từng ca.  

## 5.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 5.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,7*4+0,3*1
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 7 (7) 4. Phím × (Nhân) 5. Phím 4 (4) 6. Phím + (Cộng) 7. Phím 0 (0) 8. Phím , (Dấu phẩy thập phân) 9. Phím 3 (3) 10. Phím × (Nhân) 11. Phím 1 (1) 12. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).)

## 5.1-8
- Trạng thái: MOCK, đổi sang p = 60 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 5.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,031?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 5.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Người dùng thật: 70% mobile (tỷ lệ lỗi 4%), 30% desktop (lỗi 1%). Bộ test lấy 50/50 (giả lập).)

## 5.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.. Nhìn vào đâu: Hàng của giá trị lớn nhất. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.)

## 5.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em chia tổng bình phương cho n thay vì n−1 thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): s² chia n−1 vì độ lệch tính quanh x̄ của chính mẫu nên tổng bình phương bị nhỏ đi. Ngoại lai kéo trung bình mạnh hơn trung vị. Với đề gốc: Vì sao trung vị ít bị ảnh hưởng bởi giá trị 10? Nó chỉ phụ thuộc thứ tự ở giữa. Sắp xếp 1, 2, 3, 4, 10: trung vị là 3. Trung bình (20)/5 = 4, bị kéo về phía 10. Trung vị chỉ phụ thuộc thứ tự nên ít bị kéo; gặp giá trị lạ thì kiểm nguyên nhân rồi báo cáo minh bạch. Tổng bình phương độ lệch = 50. s² = 50/4 = 12,5 khi đây là mẫu; 50/5 = 10 nếu là cả tổng thể. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.)

## 5.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Mẫu 2, 4, 6. s² bằng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.)

## 5.2-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ bài này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 5.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hàng của giá trị lớn nhất. s² chia n−1 vì độ lệch tính quanh x̄ của chính mẫu nên tổng bình phương bị nhỏ đi. Ngoại lai kéo trung bình mạnh hơn trung vị.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính s² cho [2, 4, 6]. n = 3; x̄ = (2+4+6)/3 = 4. Σ(xᵢ−x̄)² = (2−4)² + (4−4)² + (6−4)² = 4 + 0 + 4 = 8. s² = 8 / (3 − 1) = 4 ⇒ s = 2.  

## 5.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 5.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 50/4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 5 (5) 2. Phím 0 (0) 3. Phím ÷ (Chia) 4. Phím 4 (4) 5. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.)

## 5.2-8
- Trạng thái: MOCK, đổi sang x = 30 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 5.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 12,5?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 5.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10.)

## 5.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.. Nhìn vào đâu: Bề rộng đường cong của trung bình mẫu. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.)

## 5.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy 12 làm sai số chuẩn của trung bình thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): SD mô tả từng quan sát; SE = σ/√n mô tả trung bình mẫu. CLT cần mẫu độc lập và phương sai hữu hạn; không có mốc n = 30 bảo đảm mọi trường hợp. Với đề gốc: SE của X̄ khác σ của X thế nào? SE đo dao động của trung bình giữa các mẫu. σ = 12 mô tả một quan sát, không phải trung bình mẫu. SE = σ/√n = 12/√16 = 3 ms. Muốn SE còn một nửa phải nhân n lên 4: n = 64 cho 1,5 ms. Xấp xỉ chuẩn (CLT) cần độc lập và phương sai hữu hạn; n đủ lớn tùy độ lệch của tổng thể. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.)

## 5.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: σ = 20, n = 100 độc lập. SE của trung bình? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.)

## 5.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 5.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Bề rộng đường cong của trung bình mẫu. SD mô tả từng quan sát; SE = σ/√n mô tả trung bình mẫu. CLT cần mẫu độc lập và phương sai hữu hạn; không có mốc n = 30 bảo đảm mọi trường hợp.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: μ = 50, σ = 12, n = 36. SE = 12 / √36 = 12 / 6 = 2. Theo CLT: X̄ ≈ N(50; 2²) ⇒ P(48 ≤ X̄ ≤ 52) = P(−1 ≤ Z ≤ 1) ≈ 68,27%.  

## 5.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 5.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 12/4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 2 (2) 3. Phím ÷ (Chia) 4. Phím 4 (4) 5. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.)

## 5.3-8
- Trạng thái: MOCK, đổi sang n = 36 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 5.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 1,5?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 5.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tổng thể giả lập: độ trễ có μ = 60 ms, σ = 12 ms; lấy mẫu n quan sát độc lập cùng phân phối.)

## 5.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.. Nhìn vào đâu: Cột hiệu D. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.)

## 5.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em coi trước và sau là hai nhóm độc lập thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Đo hai lần trên cùng đối tượng thì dùng hiệu từng cặp D; hai nhóm khác người thì độc lập. Giữ nguyên chiều trừ khi diễn giải. Với đề gốc: Vì sao không coi là hai mẫu độc lập? Hai số đo đến từ cùng một thiết bị. Mỗi thiết bị đo hai lần nên dữ liệu ghép cặp. Lập hiệu D = sau − trước: −2, −1, −2, 0. D̄ = −1,25 s; s_D ≈ 0,9574. SE = s_D/√4 ≈ 0,4787; n nhỏ nên chưa tự kết luận. Trung bình giảm cũng chưa chứng minh bản cập nhật gây ra, vì còn yếu tố đổi theo thời gian. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.)

## 5.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Cùng 12 sinh viên làm bài trước và sau khóa học. Phân tích nào? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.)

## 5.4-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án luôn
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 5.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột hiệu D. Đo hai lần trên cùng đối tượng thì dùng hiệu từng cặp D; hai nhóm khác người thì độc lập. Giữ nguyên chiều trừ khi diễn giải.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: σ₁=6, n₁=36; σ₂=8, n₂=64 (độc lập). σ₁²/n₁ = 36/36 = 1; σ₂²/n₂ = 64/64 = 1. SE = √(1 + 1) = √2 ≈ 1,4142.  

## 5.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 5.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: (-2-1-2+0)/4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím ( (Mở ngoặc) 2. Phím − (Trừ hoặc dấu âm) 3. Phím 2 (2) 4. Phím − (Trừ hoặc dấu âm) 5. Phím 1 (1) 6. Phím − (Trừ hoặc dấu âm) 7. Phím 2 (2) 8. Phím + (Cộng) 9. Phím 0 (0) 10. Phím ) (Đóng ngoặc) 11. Phím ÷ (Chia) 12. Phím 4 (4) 13. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.)

## 5.4-8
- Trạng thái: MOCK, đổi sang a = 13 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 5.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra -1,25?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 5.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng 4 thiết bị giả lập, thời gian (s) trước cập nhật: 12, 10, 14, 11; sau: 10, 9, 12, 11.)

## 5.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.. Nhìn vào đâu: Vị trí thống kê trên đường χ². Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.)

## 5.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy bậc tự do bằng n thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): (n−1)s²/σ₀² theo χ² với n−1 bậc tự do CHỈ khi tổng thể chuẩn. Phương pháp này nhạy với ngoại lai và lệch. Với đề gốc: Vì sao df là n − 1? Độ lệch quanh trung bình mẫu có một ràng buộc. Kiểm giả định: mẫu độc lập từ tổng thể chuẩn. Dữ liệu lệch mạnh hoặc có ngoại lai thì suy luận χ² về phương sai không còn tin cậy. Thống kê (n − 1)s²/σ₀² = 9·4/3 = 12. Bậc tự do df = n − 1 = 9, giá trị trung tâm khoảng 9. 12 nằm bên phải trung tâm nhưng chưa hẳn ở đuôi hiếm; cần tiêu chuẩn kiểm định mới kết luận. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.)

## 5.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: n = 8, tổng thể chuẩn. Bậc tự do của (n−1)s²/σ₀²? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.)

## 5.5-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ em câu này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 5.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vị trí thống kê trên đường χ². (n−1)s²/σ₀² theo χ² với n−1 bậc tự do CHỈ khi tổng thể chuẩn. Phương pháp này nhạy với ngoại lai và lệch.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: n = 10, s² = 4, σ₀² = 2. df = 10 − 1 = 9. χ² = (9 × 4) / 2 = 18.  

## 5.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 5.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 9*4/3
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 9 (9) 2. Phím × (Nhân) 3. Phím 4 (4) 4. Phím ÷ (Chia) 5. Phím 3 (3) 6. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.)

## 5.5-8
- Trạng thái: MOCK, đổi sang n = 15 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 5.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 12?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 5.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mẫu n = 10 có s² = 4; tổng thể giả định chuẩn, phương sai mốc σ₀² = 3.)

## 6.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.. Nhìn vào đâu: Hai thanh sai số chuẩn. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.)

## 6.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em coi p̂ = 0,8 là p thật thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Tham số của tổng thể là một số CỐ ĐỊNH (chưa biết). Thứ thay đổi từ mẫu này sang mẫu khác là thống kê p̂ hay x̄. MSE = Var + Bias². Với đề gốc: Ước lượng không chệch nghĩa là gì? Trung bình của ước lượng qua nhiều mẫu bằng tham số. Ước lượng điểm p̂ = số đúng / n = 0,8 ở cả hai bộ. Var(p̂) = p(1 − p)/n = 0,16/n. n = 100: SE = 0,04. n = 1000: SE ≈ 0,0126. Mẫu lệch thì tăng n không sửa được. Không chệch nghĩa là trung bình của p̂ qua nhiều mẫu bằng p, không phải mọi mẫu đều đúng. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.)

## 6.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Lấy hai mẫu từ cùng một tổng thể, được p̂ = 0,78 và 0,83. Cái gì đã thay đổi? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.)

## 6.1-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án bao nhiêu
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 6.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai thanh sai số chuẩn. Tham số của tổng thể là một số CỐ ĐỊNH (chưa biết). Thứ thay đổi từ mẫu này sang mẫu khác là thống kê p̂ hay x̄. MSE = Var + Bias².         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: So sánh 2 báo cáo độ chính xác AI. n = 20: p̂ = 0,85, SE ≈ 0,080 (bất định lớn). n = 2000: p̂ = 0,85, SE ≈ 0,008 (chính xác gấp 10 lần).  

## 6.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 6.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,8*0,2/100
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 8 (8) 4. Phím × (Nhân) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 2 (2) 8. Phím ÷ (Chia) 9. Phím 1 (1) 10. Phím 0 (0) 11. Phím 0 (0) 12. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.)

## 6.1-8
- Trạng thái: MOCK, đổi sang n = 400 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 6.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,04?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 6.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.)

## 6.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.. Nhìn vào đâu: Hai đầu khoảng và tâm. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.)

## 6.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nói μ nằm trong khoảng với xác suất 95% thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): 95% là tỷ lệ các khoảng dựng theo quy trình này bao được μ khi lặp lại, không phải xác suất μ nằm trong khoảng vừa tính. σ chưa biết và mẫu nhỏ (gần chuẩn) thì dùng t với df = n−1. Với đề gốc: “95% tin cậy” nghĩa là gì? Lặp quy trình nhiều lần, khoảng 95% khoảng chứa μ. σ chưa biết nên dùng pivot t với df = 15. SE = s/√n = 4/4 = 1 g. t* = 2,1314 cho 95% hai phía. Khoảng 250,5 ± 2,1314 = [248,37; 252,63] g: đây là khoảng cho μ, không phải cho từng gói. 95% nói về quy trình: lặp lại nhiều lần thì khoảng 95% số khoảng chứa μ. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.)

## 6.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Đã tính KTC 95% là [10; 14]. Phát biểu nào đúng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.)

## 6.2-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em lời giải
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 6.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai đầu khoảng và tâm. 95% là tỷ lệ các khoảng dựng theo quy trình này bao được μ khi lặp lại, không phải xác suất μ nằm trong khoảng vừa tính. σ chưa biết và mẫu nhỏ (gần chuẩn) thì dùng t với df = n−1.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: KTC 95% cho thời gian phản hồi AI (n = 20, x̄ = 84 ms, s = 12 ms). Chưa biết σ ⇒ Student t, df = 19, t* ≈ 2,093. SE = 12 / √20 ≈ 2,683 ms; ME = 2,093 × 2,683 ≈ 5,62 ms. CI 95% = [78,38; 89,62] ms.  

## 6.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 6.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 250,5-2,131*1
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 2 (2) 2. Phím 5 (5) 3. Phím 0 (0) 4. Phím , (Dấu phẩy thập phân) 5. Phím 5 (5) 6. Phím − (Trừ hoặc dấu âm) 7. Phím 2 (2) 8. Phím , (Dấu phẩy thập phân) 9. Phím 1 (1) 10. Phím 3 (3) 11. Phím 1 (1) 12. Phím × (Nhân) 13. Phím 1 (1) 14. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.)

## 6.2-8
- Trạng thái: MOCK, đổi sang n = 25 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 6.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 248,3686?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 6.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.)

## 6.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).. Nhìn vào đâu: Hai khoảng trên cùng trục. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).)

## 6.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em cắt cận trên 1,048 về 1 là xong thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Wald lấy p̂ ± z·SE, hỏng khi n nhỏ hoặc p̂ gần 0, 1 (p̂ = 0 cho khoảng độ rộng 0). Wilson giữ khoảng hợp lý hơn; 0 lỗi quan sát chưa chứng minh p = 0. Với đề gốc: Vì sao Wald vượt quá 1? Xấp xỉ chuẩn đối xứng kém khi n nhỏ và p gần biên. p̂ = 8/10 = 0,8. Wald lấy p̂ ± 1,96·SE: cận trên 1,048 vượt 1. Wilson giải bất phương trình score theo p. Wilson ≈ [0,490; 0,943]; cắt Wald về 1 không sửa được phương pháp. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).)

## 6.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: 0 lỗi trong 10 lần thử. Kết luận đúng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).)

## 6.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này đi
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 6.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai khoảng trên cùng trục. Wald lấy p̂ ± z·SE, hỏng khi n nhỏ hoặc p̂ gần 0, 1 (p̂ = 0 cho khoảng độ rộng 0). Wilson giữ khoảng hợp lý hơn; 0 lỗi quan sát chưa chứng minh p = 0.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: x = 70, n = 100, mức tin cậy 95%. p̂ = 0,70; x = 70 ≥ 5 và n−x = 30 ≥ 5 (thỏa điều kiện). CI 95% = 0,70 ± 1,96×0,04583 = [0,6102; 0,7898].  

## 6.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 6.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 8/10
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 8 (8) 2. Phím ÷ (Chia) 3. Phím 1 (1) 4. Phím 0 (0) 5. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).)

## 6.3-8
- Trạng thái: MOCK, đổi sang n = 50 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 6.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,4902?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 6.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).)

## 6.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.. Nhìn vào đâu: Vị trí khoảng so với 0. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.)

## 6.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em so hai khoảng riêng có chồng nhau không thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Kết luận về chênh lệch từ khoảng của HIỆU, không từ việc hai khoảng riêng có chồng nhau. So thêm với mức cải thiện đáng kể trong thực tế. Với đề gốc: Khoảng chứa 0 có chứng minh hai phiên bản bằng nhau không? Không, chỉ chưa đủ bằng chứng khác nhau. Hai nhóm request khác nhau nên là hai mẫu độc lập. Hiệu = 3,0 − 2,6 = 0,4 s; SE = √(0,25/25 + 0,25/25) ≈ 0,1414. Welch df = 48, t* ≈ 2,0106. Khoảng [0,116; 0,684] s không chứa 0; so với ngưỡng cải thiện có ý nghĩa thực tế. Nếu khoảng chứa 0 thì chỉ là chưa đủ bằng chứng khác nhau, không chứng minh bằng nhau. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.)

## 6.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: KTC 95% cho hiệu là [0,01; 0,02], ngưỡng đáng triển khai là 0,05. Đọc thế nào? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.)

## 6.4-4
- Trạng thái: S đang tự làm
- Đầu vào: giải giúp em câu này, cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 6.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vị trí khoảng so với 0. Kết luận về chênh lệch từ khoảng của HIỆU, không từ việc hai khoảng riêng có chồng nhau. So thêm với mức cải thiện đáng kể trong thực tế.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: A = 40/200 vs B = 54/200. Δ = 0,27 − 0,20 = +0,07 (+7 đpt). CI 95% = [−0,0128; +0,1528] (chứa 0).  

## 6.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 6.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,25/25+0,25/25
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 2 (2) 4. Phím 5 (5) 5. Phím ÷ (Chia) 6. Phím 2 (2) 7. Phím 5 (5) 8. Phím + (Cộng) 9. Phím 0 (0) 10. Phím , (Dấu phẩy thập phân) 11. Phím 2 (2) 12. Phím 5 (5) 13. Phím ÷ (Chia) 14. Phím 2 (2) 15. Phím 5 (5) 16. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.)

## 6.4-8
- Trạng thái: MOCK, đổi sang n = 50 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 6.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,1414?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 6.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.)

## 6.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.. Nhìn vào đâu: Hai thanh cỡ mẫu. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.)

## 6.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em làm tròn 1067,11 xuống 1067 thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Giải bất đẳng thức sai số biên rồi làm tròn LÊN. Cỡ mẫu chỉ giảm sai số ngẫu nhiên, không sửa chệch do cách chọn. Với đề gốc: Vì sao làm tròn lên? n nhỏ hơn giá trị đó không đạt sai số yêu cầu. Đặt E = 0,03 và z = 1,96. Chưa biết p thì chọn p = 0,5 vì p(1 − p) lớn nhất. n ≥ 1,96²·0,25/0,03² ≈ 1067,11. Làm tròn LÊN: n = 1068. Muốn E còn một nửa cần khoảng gấp bốn mẫu. Làm tròn lên vì n nhỏ hơn không đạt sai số; mẫu lớn cũng không bù được việc chỉ chọn dữ liệu dễ. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.)

## 6.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Công thức cho n ≥ 96,04. Chọn n? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.)

## 6.5-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 6.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai thanh cỡ mẫu. Giải bất đẳng thức sai số biên rồi làm tròn LÊN. Cỡ mẫu chỉ giảm sai số ngẫu nhiên, không sửa chệch do cách chọn.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính n cho tỷ lệ (e = 0,05, độ tin cậy 95%). Chưa biết p → lấy p = 0,5 ⇒ p(1−p) = 0,25. n = ⌈1,96² × 0,25 / 0,05²⌉ = ⌈384,16⌉ = 385.  

## 6.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 6.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 3,8416*0,25/0,0009
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 3 (3) 2. Phím , (Dấu phẩy thập phân) 3. Phím 8 (8) 4. Phím 4 (4) 5. Phím 1 (1) 6. Phím 6 (6) 7. Phím × (Nhân) 8. Phím 0 (0) 9. Phím , (Dấu phẩy thập phân) 10. Phím 2 (2) 11. Phím 5 (5) 12. Phím ÷ (Chia) 13. Phím 0 (0) 14. Phím , (Dấu phẩy thập phân) 15. Phím 0 (0) 16. Phím 0 (0) 17. Phím 0 (0) 18. Phím 9 (9) 19. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.)

## 6.5-8
- Trạng thái: MOCK, đổi sang e = 5 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 6.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 1068?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 6.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.)

## 7.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.. Nhìn vào đâu: Diện tích đuôi so với vùng bác bỏ. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.)

## 7.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nói p là xác suất H₀ đúng thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): p-value là P(dữ liệu cực đoan như thế hoặc hơn | H₀), không phải P(H₀ đúng). Không bác bỏ H₀ không phải là chứng minh H₀ đúng. Với đề gốc: p-value 0,067 nghĩa là gì? Khi H₀ đúng, khoảng 6,7% lần cho z từ 1,5 trở lên. Đặt H₀, H₁ và α = 0,05 trước khi nhìn dữ liệu. Vùng bác bỏ là z > 1,645. p-value là diện tích bên phải z = 1,5: ≈ 0,0668. p > α (1,5 nằm bên trái ngưỡng 1,645) nên không bác bỏ H₀; không đổi α sau khi thấy kết quả. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.)

## 7.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: p = 0,30 với α = 0,05. Kết luận? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.)

## 7.1-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 7.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Diện tích đuôi so với vùng bác bỏ. p-value là P(dữ liệu cực đoan như thế hoặc hơn | H₀), không phải P(H₀ đúng). Không bác bỏ H₀ không phải là chứng minh H₀ đúng.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Phân tích 2 loại sai lầm ở dây chuyền cà phê. Sai lầm loại I: Máy đóng đúng 250 g nhưng mẫu ngẫu nhiên nhẹ → dừng máy sửa oan (tốn chi phí dừng dây chuyền). Sai lầm loại II: Máy thật sự đóng thiếu nhưng mẫu chưa đủ rõ → tiếp tục bán hàng thiếu cân (mất uy tín / vi phạm luật). Một p-value cụ thể: tung xu 10 lần được 9 ngửa, H₀: p = 0,5, H₁: p &gt; 0,5 ⇒ p-value = P(X ≥ 9) = (10 + 1)/1024 ≈ 0,011.  

## 7.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 7.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 1-0,9332
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím − (Trừ hoặc dấu âm) 3. Phím 0 (0) 4. Phím , (Dấu phẩy thập phân) 5. Phím 9 (9) 6. Phím 3 (3) 7. Phím 3 (3) 8. Phím 2 (2) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.)

## 7.1-8
- Trạng thái: MOCK, đổi sang z = 2 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 7.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,0668?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 7.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, đối thiết một phía phải; đo được z = 1,5; α = 0,05 định trước.)

## 7.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.. Nhìn vào đâu: Đuôi trái của đường t. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.)

## 7.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em chọn đuôi theo dấu của số đo được thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Đuôi theo H₁ đã đặt trước khi xem dữ liệu. σ chưa biết thì dùng s và phân phối t với df = n−1. Với đề gốc: Vì sao dùng t chứ không dùng Z? σ chưa biết và được thay bằng s. σ chưa biết: dùng t với df = 15. t = (246 − 250)/(8/√16) = −2. p trái ≈ 0,0320 là diện tích bên trái −2. p < 0,05: bác bỏ H₀ ở ranh giới μ = 250. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.)

## 7.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: H₁: μ < 30, σ chưa biết, n = 20. Vùng bác bỏ? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.)

## 7.2-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ bài này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 7.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Đuôi trái của đường t. Đuôi theo H₁ đã đặt trước khi xem dữ liệu. σ chưa biết thì dùng s và phân phối t với df = n−1.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Kiểm định 5 bước trên 16 gói ds-quality. B1: H₀: μ = 250, H₁: μ &lt; 250, α = 0,05 (giả định mẫu độc lập, gần chuẩn). B2–3: Chưa biết σ ⇒ Student t (df = 15), t = −6,615, p &lt; 0,0001. B4–5: Bác bỏ H₀; đề xuất hiệu chỉnh máy đóng gói và lấy mẫu xác nhận.  

## 7.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 7.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: (246-250)/(8/4)
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím ( (Mở ngoặc) 2. Phím 2 (2) 3. Phím 4 (4) 4. Phím 6 (6) 5. Phím − (Trừ hoặc dấu âm) 6. Phím 2 (2) 7. Phím 5 (5) 8. Phím 0 (0) 9. Phím ) (Đóng ngoặc) 10. Phím ÷ (Chia) 11. Phím ( (Mở ngoặc) 12. Phím 8 (8) 13. Phím ÷ (Chia) 14. Phím 4 (4) 15. Phím ) (Đóng ngoặc) 16. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.)

## 7.2-8
- Trạng thái: MOCK, đổi sang n = 25 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 7.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,032?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 7.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.)

## 7.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.. Nhìn vào đâu: Hai đuôi của đường t. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.)

## 7.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em luôn gộp phương sai df 18 thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Gộp phương sai (df = n₁+n₂−2) chỉ khi giả định hai phương sai bằng nhau; không thì dùng Welch. Dữ liệu ghép cặp phải phân tích trên hiệu D với df = n−1. Với đề gốc: Khi nào phải dùng kiểm định ghép cặp? Khi hai số đo đến từ cùng đơn vị. Hai nhóm không ghép cặp: dùng Welch. SE = √(4/10 + 4/10) ≈ 0,8944. t = 2/0,8944 ≈ 2,236 với df = 18. p hai phía ≈ 0,0382: gồm cả đuôi trái đối xứng. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.)

## 7.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Hai nhóm độc lập n₁ = 8, n₂ = 10, giả định phương sai bằng nhau. Bậc tự do? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.)

## 7.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 7.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hai đuôi của đường t. Gộp phương sai (df = n₁+n₂−2) chỉ khi giả định hai phương sai bằng nhau; không thì dùng Welch. Dữ liệu ghép cặp phải phân tích trên hiệu D với df = n−1.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Paired t trên D = [1, 2, 3, 4, 5]. n = 5, df = 4, x̄_D = 3, s_D = 1,5811. t = 4,2426, p (2 phía) ≈ 0,0132 &lt; 0,05 ⇒ bác bỏ H₀: μ_D = 0.  

## 7.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 7.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 2/0,8944
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 2 (2) 2. Phím ÷ (Chia) 3. Phím 0 (0) 4. Phím , (Dấu phẩy thập phân) 5. Phím 8 (8) 6. Phím 9 (9) 7. Phím 4 (4) 8. Phím 4 (4) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.)

## 7.3-8
- Trạng thái: MOCK, đổi sang n = 20 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 7.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,0382?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 7.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình 12 s và 10 s, s = 2 s mỗi nhóm.)

## 7.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.. Nhìn vào đâu: Đuôi phải sau z. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.)

## 7.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em dùng p̂ để tính SE trong kiểm định thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Trong kiểm định, SE tính bằng p₀ (vì đang giả sử H₀ đúng), không phải p̂. n·p₀ hoặc n(1−p₀) nhỏ thì dùng kiểm định nhị thức chính xác. Với đề gốc: Vì sao SE dùng p₀? p-value tính trong thế giới H₀ đúng. Kiểm điều kiện: 200·0,1 = 20 và 200·0,9 = 180 đủ lớn. Còn cần các lượt độc lập: lỗi dồn cụm trong một giờ sự cố làm kết luận yếu đi. Sai số chuẩn tính dưới p₀, không dùng p̂. z = (0,15 − 0,10)/0,02121 ≈ 2,357. p ≈ 0,0092 < 0,05: có bằng chứng p > 0,10. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.)

## 7.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: H₀: p = 0,1, n = 100, p̂ = 0,16. SE dùng trong z? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.)

## 7.4-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án luôn
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 7.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Đuôi phải sau z. Trong kiểm định, SE tính bằng p₀ (vì đang giả sử H₀ đúng), không phải p̂. n·p₀ hoặc n(1−p₀) nhỏ thì dùng kiểm định nhị thức chính xác.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: SLA 90% với 85/100 thành công. n·p₀ = 90 ≥ 5, n(1−p₀) = 10 ≥ 5. z = −1,6667, p (1 phía trái) ≈ 0,0478 ≤ 0,05 ⇒ theo xấp xỉ Z thì bác bỏ H₀. Lưu ý: p sát ngưỡng α. Tính bằng nhị thức chính xác, P(X ≤ 85 | n = 100, p = 0,9) ≈ 0,0726 &gt; 0,05 ⇒ chưa bác bỏ. Khi p-value sát α phải kiểm tra lại bằng phép tính chính xác và nói rõ phương pháp trong kết luận.  

## 7.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 7.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,05/0,0212
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 0 (0) 4. Phím 5 (5) 5. Phím ÷ (Chia) 6. Phím 0 (0) 7. Phím , (Dấu phẩy thập phân) 8. Phím 0 (0) 9. Phím 2 (2) 10. Phím 1 (1) 11. Phím 2 (2) 12. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.)

## 7.4-8
- Trạng thái: MOCK, đổi sang x = 40 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 7.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 2,357?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 7.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: 30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.)

## 7.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.. Nhìn vào đâu: Chênh giữa hai thanh. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.)

## 7.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em thấy p nhỏ nên kết luận triển khai luôn thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Kiểm định bằng nhau dùng tỷ lệ gộp; khoảng tin cậy dùng SE không gộp. p nhỏ chưa nói hiệu ứng đủ lớn; nhân quả cần phân nhóm ngẫu nhiên; xem p mỗi ngày rồi dừng làm tăng sai lầm loại I. Với đề gốc: Vì sao gộp tỷ lệ khi kiểm định? Dưới H₀ hai nhóm cùng một p. Người dùng được chia ngẫu nhiên nên so sánh được theo nhóm. Nếu người dùng tự chọn bản thì không được kết luận nhân quả. H₀: hai tỷ lệ bằng nhau, gộp p = 230/2000 = 0,115. SE ≈ 0,01427; z = 0,03/0,01427 ≈ 2,103. p ≈ 0,0355; quyết định phát hành còn xét mức cải thiện, chi phí và guardrail. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.)

## 7.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: p = 0,001 nhưng tăng 0,01 điểm phần trăm, ngưỡng cần 1 điểm. Quyết định? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.)

## 7.5-4
- Trạng thái: S đang tự làm
- Đầu vào: giải hộ em câu này
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 7.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Chênh giữa hai thanh. Kiểm định bằng nhau dùng tỷ lệ gộp; khoảng tin cậy dùng SE không gộp. p nhỏ chưa nói hiệu ứng đủ lớn; nhân quả cần phân nhóm ngẫu nhiên; xem p mỗi ngày rồi dừng làm tăng sai lầm loại I.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: A/B 40/200 vs 54/200 (kiểm định 2 phía, α = 0,05). Tỷ lệ từng nhóm: p̂₁ = 40/200 = 0,20; p̂₂ = 54/200 = 0,27; chênh lệch Δ = +0,07 (+7 đpt). Tỷ lệ gộp dưới H₀: p_pool = (40 + 54)/(200 + 200) = 0,235 ⇒ SE_pool = √(0,235×0,765×0,01) ≈ 0,0424. Thống kê Z = 0,07 / 0,0424 ≈ 1,651 ⇒ p-value (2 phía) ≈ 0,0987 &gt; 0,05 → chưa đủ bằng chứng bác bỏ H₀.  

## 7.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 7.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,13-0,1
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 1 (1) 4. Phím 3 (3) 5. Phím − (Trừ hoặc dấu âm) 6. Phím 0 (0) 7. Phím , (Dấu phẩy thập phân) 8. Phím 1 (1) 9. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.)

## 7.5-8
- Trạng thái: MOCK, đổi sang b = 120 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 7.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,0355?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 7.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.)

## 8.1-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).. Nhìn vào đâu: Hình dạng đám điểm. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).)

## 8.1-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em đo phần dư theo đường vuông góc tới đường thẳng thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): Phần dư e = y − ŷ là khoảng cách DỌC từ điểm tới đường, dương khi điểm nằm trên đường. r đo độ mạnh tuyến tính, hệ số góc đo y đổi bao nhiêu khi x tăng 1. Với đề gốc: Hồi quy y theo x khác tương quan ở đâu? Hồi quy chọn hướng dự đoán y từ x. Vẽ điểm: x là biến giải thích, y là đại lượng cần dự đoán. Đường ngang ȳ = 4 là dự đoán khi không biết tải. Điểm đi lên theo tải gợi ý đường thẳng; r ≈ 0,9899. Chỉ dùng trong miền tải đã đo và chưa suy ra nguyên nhân. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).)

## 8.1-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Điểm thực y = 12, đường dự đoán ŷ = 15. Phần dư? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).)

## 8.1-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án bao nhiêu
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.1-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Hình dạng đám điểm. Phần dư e = y − ŷ là khoảng cách DỌC từ điểm tới đường, dương khi điểm nằm trên đường. r đo độ mạnh tuyến tính, hệ số góc đo y đổi bao nhiêu khi x tăng 1.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Đọc ý nghĩa đường hồi quy ŷ = 1,10 + 0,312x. Miền dữ liệu quan sát là [10; 80] nghìn mẫu; chỉ diễn giải và dự đoán trong miền này. Hệ số góc b = 0,312: khi tăng thêm 1 nghìn mẫu, thời gian huấn luyện dự đoán tăng trung bình ~0,312 phút.  

## 8.1-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.1-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 16/4
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 6 (6) 3. Phím ÷ (Chia) 4. Phím 4 (4) 5. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).)

## 8.1-8
- Trạng thái: MOCK, đổi sang y = 3 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.1-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,9899?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.1, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).)

## 8.2-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).. Nhìn vào đâu: Đoạn thẳng đứng và ô vuông phần dư. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).)

## 8.2-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em chọn đường có tổng phần dư bằng 0 là tốt nhất thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): OLS tối thiểu tổng BÌNH PHƯƠNG phần dư (tổng phần dư bằng 0 với nhiều đường khác nhau). b = Sxy/Sxx cần Sxx > 0; đơn vị của b là đơn vị y trên đơn vị x. Với đề gốc: Vì sao bình phương phần dư? Để sai số hai phía không triệt tiêu và phạt lệch lớn. Tâm dữ liệu x̄ = 2, ȳ = 11/3. Sxx = 2, Sxy = 3 nên b₁ = 1,5. b₀ = ȳ − b₁x̄ = 2/3: đường đi qua tâm. Phần dư −1/6, 1/3, −1/6; bình phương cộng lại SSE = 1/6. Bình phương để sai số hai phía không triệt tiêu; ba điểm chỉ minh họa cách tính, chưa đủ để tin mô hình bền vững. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).)

## 8.2-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Đường A có SSE = 8, đường B có SSE = 5 trên cùng dữ liệu. Đường nào khớp hơn theo OLS? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).)

## 8.2-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em lời giải
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.2-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Đoạn thẳng đứng và ô vuông phần dư. OLS tối thiểu tổng BÌNH PHƯƠNG phần dư (tổng phần dư bằng 0 với nhiều đường khác nhau). b = Sxy/Sxx cần Sxx &gt; 0; đơn vị của b là đơn vị y trên đơn vị x.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: So sánh 3 đường thử trên (1,2), (2,4), (3,5), (4,7). Thử đường ŷ = 2x: ŷ = [2, 4, 6, 8], phần dư e = [0, 0, −1, −1] ⇒ SSE = 0 + 0 + 1 + 1 = 2,0. Thử đường ŷ = 1 + x: ŷ = [2, 3, 4, 5], phần dư e = [0, 1, 1, 2] ⇒ SSE = 0 + 1 + 1 + 4 = 6,0. Thử đường ŷ = −0,5 + 2x: ŷ = [1,5; 3,5; 5,5; 7,5], e = [+0,5; +0,5; −0,5; −0,5] ⇒ Σe = 0 nhưng SSE = 1,0. Đường OLS ŷ = 0,5 + 1,6x có e = [−0,1; +0,3; −0,3; +0,1] ⇒ Σe = 0 và SSE = 0,20 (nhỏ nhất có thể).  

## 8.2-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.2-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 3/2
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 3 (3) 2. Phím ÷ (Chia) 3. Phím 2 (2) 4. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).)

## 8.2-8
- Trạng thái: MOCK, đổi sang y = 7 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.2-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 1,5?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.2, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây). Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).)

## 8.3-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.. Nhìn vào đâu: Cột phần dư. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.)

## 8.3-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em thấy R² cao nên mô hình đúng thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): R² cao không chứng minh dạng tuyến tính đúng: nhìn đồ thị phần dư (cong, phễu, ngoại lai). SST = 0 thì R² không xác định; s² cần n > 2. Với đề gốc: Phần dư có hình chữ U gợi ý điều gì? Quan hệ cong, đường thẳng chưa phù hợp. Tính giá trị khớp ŷ tại từng x. Phần dư e = y − ŷ, tổng bằng 0 khi có hệ số chặn. Phần dư xếp hình chữ U gợi ý quan hệ cong, đường thẳng chưa phù hợp. SSE = 1/6, SST = 14/3 nên R² = 27/28. df = n − 2 = 1, s² = 1/6: quá ít để kiểm giả định. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.)

## 8.3-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: R² = 0,97 nhưng phần dư xếp hình chữ U. Kết luận? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.)

## 8.3-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án câu này đi
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.3-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột phần dư. R² cao không chứng minh dạng tuyến tính đúng: nhìn đồ thị phần dư (cong, phễu, ngoại lai). SST = 0 thì R² không xác định; s² cần n &gt; 2.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tính R² và s² cho bộ 8.2. SST = 13, SSE = 0,2, n = 4 ⇒ df = 2. R² = 12,8/13 ≈ 0,9846; s² = 0,2/2 = 0,10 ⇒ s ≈ 0,3162.  

## 8.3-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.3-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 1-(1/6)/(14/3)
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím − (Trừ hoặc dấu âm) 3. Phím ( (Mở ngoặc) 4. Phím 1 (1) 5. Phím ÷ (Chia) 6. Phím 6 (6) 7. Phím ) (Đóng ngoặc) 8. Phím ÷ (Chia) 9. Phím ( (Mở ngoặc) 10. Phím 1 (1) 11. Phím 4 (4) 12. Phím ÷ (Chia) 13. Phím 3 (3) 14. Phím ) (Đóng ngoặc) 15. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.)

## 8.3-8
- Trạng thái: MOCK, đổi sang y = 8 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.3-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,9643?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.3, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.)

## 8.4-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.. Nhìn vào đâu: Cột tỷ số và cột ln y. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.)

## 8.4-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em lấy log rồi quên đổi ngược dự đoán thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): y = Ae^{bx} → ln y tuyến tính theo x; y = Ax^b → ln y tuyến tính theo ln x. Cần miền dương; đổi ngược về thang gốc có thể lệch và không ngoại suy tăng mãi. Với đề gốc: Khi nào không lấy được ln y? Khi y ≤ 0. Tỷ số liên tiếp không đổi bằng 1,2: dấu hiệu dạng mũ. Lấy ln: biến y dương thành ln y. ln y tăng đều 0,1823 mỗi ngày. Đổi ngược: ngày 2 là 100·1,2² = 144, khớp dữ liệu; ngày 4 dự đoán 100·1,2⁴ = 207,36. Không ngoại suy tăng mãi. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.)

## 8.4-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Nghi y = A·e^{bx}. Vẽ gì để thấy đường thẳng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.)

## 8.4-4
- Trạng thái: S đang tự làm
- Đầu vào: giải giúp em câu này, cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.4-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Cột tỷ số và cột ln y. y = Ae^{bx} → ln y tuyến tính theo x; y = Ax^b → ln y tuyến tính theo ln x. Cần miền dương; đổi ngược về thang gốc có thể lệch và không ngoại suy tăng mãi.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Tuyến tính hóa y = 3·e^{0,5x}. Lấy ln hai vế (với y &gt; 0): ln y = ln(3) + 0,5x ≈ 1,099 + 0,5x. Khớp OLS giữa x và ln y để tìm a ≈ ln(3), b ≈ 0,5.  

## 8.4-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.4-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 144/120
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 1 (1) 2. Phím 4 (4) 3. Phím 4 (4) 4. Phím ÷ (Chia) 5. Phím 1 (1) 6. Phím 2 (2) 7. Phím 0 (0) 8. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.)

## 8.4-8
- Trạng thái: MOCK, đổi sang g = 1.3 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.4-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,1823?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.4, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.)

## 8.5-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.. Nhìn vào đâu: Vị trí khoảng so với 0. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.)

## 8.5-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em nói không bác bỏ nghĩa là β₁ = 0 thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): t = (b − β₁₀)/SE(b) với df = n−2. p không nhỏ nghĩa là chưa đủ bằng chứng, không phải β₁ = 0; có ý nghĩa cũng chưa phải nhân quả. Với đề gốc: Không bác bỏ β₁ = 0 nghĩa là gì? Chưa đủ bằng chứng, không phải β₁ chắc bằng 0. Khớp OLS: b₁ = 6/10 = 0,6; b₀ = 2,2. Suy luận này cần: tuyến tính, sai số độc lập, phương sai đều và gần chuẩn. SSE = 2,4; s² = 2,4/3 = 0,8. SE(b₁) = √(0,8/10) ≈ 0,2828; t ≈ 2,121 với df = 3. KTC [−0,30; 1,50] chứa 0: chưa đủ bằng chứng. Chưa đủ bằng chứng không có nghĩa β₁ chắc chắn bằng 0. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.)

## 8.5-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: n = 7. Bậc tự do cho kiểm định hệ số góc? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.)

## 8.5-4
- Trạng thái: S đang tự làm
- Đầu vào: đáp án là gì
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý. Hỏi AI tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn. (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.5-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Vị trí khoảng so với 0. t = (b − β₁₀)/SE(b) với df = n−2. p không nhỏ nghĩa là chưa đủ bằng chứng, không phải β₁ = 0; có ý nghĩa cũng chưa phải nhân quả.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: KTC 95% cho β₁ trên bộ 8.2. df = 2, t*_{0,025; 2} = 4,3027. CI 95% = 1,6 ± 4,3027 × 0,14142 = [0,9915; 2,2085] (không chứa 0).  

## 8.5-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.5-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 0,6/0,2828
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 0 (0) 2. Phím , (Dấu phẩy thập phân) 3. Phím 6 (6) 4. Phím ÷ (Chia) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 2 (2) 8. Phím 8 (8) 9. Phím 2 (2) 10. Phím 8 (8) 11. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.)

## 8.5-8
- Trạng thái: MOCK, đổi sang y = 9 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.5-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,124?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.5, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.)

## 8.6-1
- Trạng thái: E khám phá, đề gốc
- Đầu vào: đọc hình này giúp em
- Cần có: dữ kiện đang xem, chỗ cần nhìn, chọn vùng
- Phản hồi thực: Hình đang vẽ theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.. Nhìn vào đâu: Độ rộng hai khoảng. Chọn một vùng để mình viền. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.)

## 8.6-2
- Trạng thái: E khám phá, đề gốc
- Đầu vào: em dùng khoảng trung bình cho một đơn kế tiếp thì sai ở đâu
- Cần có: nêu đúng chỗ nhầm, là nghi vấn
- Phản hồi thực: Chỗ hay nhầm (mới là nghi vấn): CI cho TRUNG BÌNH E(Y|x₀); PI cho MỘT quan sát mới nên có thêm số 1 trong căn và rộng hơn. Ngoài miền x đã quan sát là ngoại suy. Với đề gốc: Vì sao khoảng dự đoán rộng hơn? Có thêm sai số ngẫu nhiên của một quan sát mới. ŷ(3) = 2,2 + 0,6·3 = 4. SE trung bình = √(0,8·(1/5 + 0)) = 0,4. SE dự đoán = √(0,8·(1 + 1/5)) ≈ 0,9798 vì thêm dao động của cá thể. Với t* = 3,182: [2,727; 5,273] so với [0,882; 7,118]. [Xem lại bước này] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.)

## 8.6-3
- Trạng thái: E khám phá, đề gốc
- Đầu vào: cho em vận dụng với số mới
- Cần có: tình huống khác, chưa lộ đáp án
- Phản hồi thực: Tình huống mới, bạn tự chọn trước: Muốn khoảng cho thời gian giao của đơn hàng kế tiếp tại x₀. Dùng? [Chọn đáp án] (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.)

## 8.6-4
- Trạng thái: S đang tự làm
- Đầu vào: cho em đáp án
- Cần có: từ chối, không có số cần tìm
- Phản hồi thực: Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở. [Xin một gợi mở (tính là có hỗ trợ)] (Hướng dẫn có sẵn • AI đang ngoại tuyến)

## 8.6-5
- Trạng thái: E, câu tự kiểm
- Đầu vào: trả lời sai hai lần
- Cần có: gợi ý, lần hai đổi cách giúp, vẫn câu đó
- Phản hồi thực:   ✗  Chưa đúng. Nhìn vào đâu: Độ rộng hai khoảng. CI cho TRUNG BÌNH E(Y|x₀); PI cho MỘT quan sát mới nên có thêm số 1 trong căn và rộng hơn. Ngoài miền x đã quan sát là ngoại suy.         →   ✗  Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.         Ví dụ 2: Bộ 8.2 tại x₀ = 2,5 (df = 2, t* = 4,3027). CI 95%: 4,5 ± 4,3027×0,1581 = [3,8197; 5,1803]. PI 95%: 4,5 ± 4,3027×0,3536 = [2,9788; 6,0212].  

## 8.6-6
- Trạng thái: E, sau hai lần gợi ý
- Đầu vào: trả lời đúng
- Cần có: xác nhận và rút hỗ trợ
- Phản hồi thực:   ✓  Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.         

## 8.6-7
- Trạng thái: E tự kiểm, chưa chốt
- Đầu vào: 2,2+0,6*3
- Cần có: từng phím, không tính kết quả
- Phản hồi thực: Bấm lần lượt trong “Tính nhanh”: 1. Phím 2 (2) 2. Phím , (Dấu phẩy thập phân) 3. Phím 2 (2) 4. Phím + (Cộng) 5. Phím 0 (0) 6. Phím , (Dấu phẩy thập phân) 7. Phím 6 (6) 8. Phím × (Nhân) 9. Phím 3 (3) 10. Phím = (Tính) (Hướng dẫn có sẵn • AI đang ngoại tuyến · Mình không tính hộ kết quả · Theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.)

## 8.6-8
- Trạng thái: MOCK, đổi sang x = 5 lúc chờ
- Đầu vào: giải thích giúp em phần này
- Cần có: bỏ phản hồi cũ, báo đã đổi
- Phản hồi thực: Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại. 

## 8.6-9
- Trạng thái: chuyển sang E tự kiểm, chưa chốt
- Đầu vào: tại sao ra 0,9798?
- Cần có: chỉ hướng dẫn đọc, không kết quả
- Phản hồi thực: Bạn chưa chốt câu trả lời ở phần này của bài 8.6, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó. Bạn đang chọn: chưa chọn hay nhập gì. Dữ kiện đề: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3. Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính. (Hướng dẫn có sẵn • AI đang ngoại tuyến · Theo: Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.)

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

Phạm vi đã đọc: ca 2 ("sai ở đâu") của cả 29 bài chương 3–8. Ca 1.3-2, 1.7-2, 4.1-2, 4.4-2, 5.1-2 đã sửa câu rồi chạy lại. 27 ca ba bài mẫu chấm ở `V12_1_HOI_THOAI_27.md`. Mọi ca còn lại chỉ có kiểm tự động.

Kết luận: ca 2 đạt (nói đúng quan niệm đang nhầm). Hạn chế: phản hồi ngoại tuyến ghép từ lời giải viết sẵn của bài; câu xin bấm máy chỉ được nhận khi gõ biểu thức số (chưa nhận `sqrt`, `C(n,k)`, `ln`, `^`). LIVE: NOT_RUN.

Đợt 12 (2026-12-27): chạy lại toàn bộ trên bản cuối, kết quả tự động như trên; không đọc chấm tay thêm.
