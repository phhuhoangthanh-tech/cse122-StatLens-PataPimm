# 04H · Ma trận 42 bài (sinh từ dữ liệu trong mã và kết quả chạy)

Ký hiệu: P = đã chạy trên trình duyệt headless và đạt; P* = chỉ đạt một phần tiêu chí (xem chú thích); NR = chưa chạy.

- H01 tình huống và lợi ích trước nội dung phụ, ôn nền đóng sẵn: hooks.mjs (G01).
- H02 câu hỏi mở riêng vẫn đủ dữ kiện, một đáp án: P* = máy kiểm không lộ trước dự đoán và một phương án đúng; đủ dữ kiện/đơn vị do đọc soát, chưa có người thứ hai duyệt.
- H03 hai ngộ nhận, đổi lựa chọn không còn phản hồi cũ: hooks.mjs (G03, G04).
- H04 “chưa biết”, giải thích thêm, đi tiếp E: hooks.mjs (G05, G08). Riêng 1.1 có thêm nghỉ và mở lại.
- H05 dữ liệu đổi/biên/đặt lại: P* = kéo thanh trượt E tới hai đầu không ra giá trị hỏng; giá trị đúng được đối chiếu độc lập ở 1.1, 1.2 (trình duyệt) và trong tests/cases*.test.mjs.
- H06 tải lại, L→E→N→L, hồ sơ khác: hooks.mjs (G07, G08) và lessons-04h.mjs.
- H07 sai nhiều lần rồi đúng ở S: chains.mjs (S1–S3).
- H08 360×800, 683×384 (tương đương phóng 200%), 1366×768, bàn phím, tràn ngang: hooks.mjs và lessons-04h.mjs. P* vì câu hỏi ở 360px nằm dưới màn hình đầu do header chung.

| Bài | H01 | H02 | H03 | H04 | H05 | H06 | H07 | H08 |
|---|---|---|---|---|---|---|---|---|
| 1.1 ch01-sample-space | P | P* | P | P | P* | P | P | P* |
| 1.2 ch01-event-algebra | P | P* | P | P | P* | P | P | P* |
| 1.3 ch01-counting | P | P* | P | P | P* | P | P | P* |
| 1.4 ch01-probability-model | P | P* | P | P | P* | P | P | P* |
| 1.5 ch01-addition | P | P* | P | P | P* | P | P | P* |
| 1.6 ch01-conditional | P | P* | P | P | P* | P | P | P* |
| 1.7 ch01-independence | P | P* | P | P | P* | P | P | P* |
| 1.8 ch01-total-prob-bridge | P | P* | P | P | P* | P | P | P* |
| 2.1 ch02-bayes | P | P* | P | P | P* | P | P | P* |
| 2.2 ch02-discrete | P | P* | P | P | P* | P | P | P* |
| 2.3 ch02-continuous | P | P* | P | P | P* | P | P | P* |
| 2.4 ch02-joint | P | P* | P | P | P* | P | P | P* |
| 2.5 ch02-conditional-rv | P | P* | P | P | P* | P | P | P* |
| 3.1 ch03-expectation | P | P* | P | P | P* | P | P | P* |
| 3.2 ch03-variance | P | P* | P | P | P* | P | P | P* |
| 3.3 ch03-linear-transform | P | P* | P | P | P* | P | P | P* |
| 3.4 ch03-correlation | P | P* | P | P | P* | P | P | P* |
| 4.1 ch04-binomial | P | P* | P | P | P* | P | P | P* |
| 4.2 ch04-hypergeometric | P | P* | P | P | P* | P | P | P* |
| 4.3 ch04-normal | P | P* | P | P | P* | P | P | P* |
| 4.4 ch04-select-model | P | P* | P | P | P* | P | P | P* |
| 5.1 ch05-sampling | P | P* | P | P | P* | P | P | P* |
| 5.2 ch05-descriptive | P | P* | P | P | P* | P | P | P* |
| 5.3 ch05-clt | P | P* | P | P | P* | P | P | P* |
| 5.4 ch05-difference | P | P* | P | P | P* | P | P | P* |
| 5.5 ch05-chi-square | P | P* | P | P | P* | P | P | P* |
| 6.1 ch06-point-estimate | P | P* | P | P | P* | P | P | P* |
| 6.2 ch06-mean-ci | P | P* | P | P | P* | P | P | P* |
| 6.3 ch06-proportion-ci | P | P* | P | P | P* | P | P | P* |
| 6.4 ch06-difference-ci | P | P* | P | P | P* | P | P | P* |
| 6.5 ch06-sample-size | P | P* | P | P | P* | P | P | P* |
| 7.1 ch07-hypothesis-logic | P | P* | P | P | P* | P | P | P* |
| 7.2 ch07-one-mean | P | P* | P | P | P* | P | P | P* |
| 7.3 ch07-two-means | P | P* | P | P | P* | P | P | P* |
| 7.4 ch07-one-proportion | P | P* | P | P | P* | P | P | P* |
| 7.5 ch07-ab | P | P* | P | P | P* | P | P | P* |
| 8.1 ch08-scatter | P | P* | P | P | P* | P | P | P* |
| 8.2 ch08-ols | P | P* | P | P | P* | P | P | P* |
| 8.3 ch08-diagnostics | P | P* | P | P | P* | P | P | P* |
| 8.4 ch08-transform | P | P* | P | P | P* | P | P | P* |
| 8.5 ch08-coefficient-inference | P | P* | P | P | P* | P | P | P* |
| 8.6 ch08-intervals | P | P* | P | P | P* | P | P | P* |

Tổng 336 ca: P 210, P* 126, FAIL 0, NR 0.

## Hồ sơ từng bài

### 1.1 · Phép thử ngẫu nhiên, không gian mẫu Ω và sơ đồ cây
- ID/URL: ch01-sample-space · #curriculum/1/lens/ch01-sample-space/L
- Mục tiêu: Xác định phép thử ngẫu nhiên, liệt kê đầy đủ Ω bằng sơ đồ cây và nhận diện khi các điểm mẫu không đồng khả năng.
- Quyết định ở L: Cách phân nhóm nào giữ đủ hai thông tin và xếp mỗi đơn vào đúng một nhóm?
- Dữ liệu: Dữ liệu giả lập. Tháng này cửa hàng có 1.000 đơn, gồm 700 đơn trả trước và 300 đơn trả khi nhận. Mỗi đơn có đúng một cách thanh toán và một trạng thái cuối tháng, hủy hoặc không hủy. Ở mỗi hình thức thanh toán đều có đơn hủy và đơn không hủy. Khi chọn ngẫu nhiên một đơn, bạn cần biết cả cách thanh toán lẫn trạng thái.
- Hình và cách đọc: bảng “Dữ kiện đã cho / Số đơn”; thao tác “Mở nhánh”.
- Ngộ nhận 1: Chỉ chia theo hình thức thanh toán → phản ví dụ/gợi ý: Đơn DH001 và DH002 cùng trả trước, DH001 bị hủy, DH002 không. Thông tin nào phân biệt hai đơn này?
- Ngộ nhận 2: Chỉ chia theo trạng thái hủy → phản ví dụ/gợi ý: Đơn DH003 trả trước và DH004 trả khi nhận đều bị hủy. Bản ghi chỉ ghi “hủy” có phân biệt được hai đơn không?
- Hỗ trợ khi chưa biết: Ví dụ: DH001 (trả trước, bị hủy) và DH002 (trả trước, không hủy). Mở nhánh trả trước bên dưới để xem hai đơn cùng cách thanh toán khác nhau ở đâu.
- Thao tác E: Đơn trả trước chiếm 90% đơn thay vì 70%, hai tỷ lệ hủy giữ nguyên. Vẫn 1.000 đơn: tổng số đơn bị hủy thay đổi thế nào?
- Kết luận N: Xác định Ω trước, rồi mới đếm biến cố A ⊆ Ω.
- Đề mới ở S: Dữ liệu giả lập: kiểm tra một linh kiện tối đa 3 lần, dừng ngay khi đạt. Mỗi lần đạt với xác suất 0,8, độc lập. Kết quả là chuỗi đạt/hỏng đã quan sát.
- Đáp án (lấy từ mã, có test riêng): Số điểm mẫu của Ω = 4; P(dừng đúng ở lần thứ 2) = 0.16; P(hỏng cả 3 lần) = 0.008; P(cuối cùng đạt) = 0.992; Các điểm mẫu có đồng khả năng không? = Không

### 1.2 · Phép toán biến cố, xung khắc và luật De Morgan
- ID/URL: ch01-event-algebra · #curriculum/1/lens/ch01-event-algebra/L
- Mục tiêu: Diễn đạt mệnh đề tự nhiên sang phép toán tập hợp (hợp, giao, phần bù, đúng một) và áp dụng đúng luật De Morgan.
- Quyết định ở L: Thực tế có bao nhiêu bạn khác nhau tham gia ít nhất một câu lạc bộ?
- Dữ liệu: Lớp 60 sinh viên (giả lập): 30 bạn ở CLB AI, 25 bạn ở CLB Web, 12 bạn ở cả hai. Lớp trưởng cộng 30 + 25 và báo có 55 bạn tham gia ít nhất một câu lạc bộ.
- Hình và cách đọc: bảng “Danh sách / Số tên”; thao tác “Tách thành các nhóm không trùng nhau”.
- Ngộ nhận 1: 55 bạn, báo cáo đúng → phản ví dụ/gợi ý: 55 là số lượt có tên trong hai danh sách, chưa phải số người.
- Ngộ nhận 2: 31 bạn → phản ví dụ/gợi ý: 31 mới là số bạn chỉ ở đúng một câu lạc bộ.
- Hỗ trợ khi chưa biết: Đề hỏi số người, không hỏi số lượt đăng ký. Một người có thể đăng ký hai nơi.
- Thao tác E: Số bạn ở cả hai CLB tăng từ 12 lên 20, còn \|A\| = 30 và \|B\| = 25 giữ nguyên. Bốn ô của bảng đổi thế nào?
- Kết luận N: “Hoặc” là hợp A ∪ B; “không thuộc cái nào” là (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.
- Đề mới ở S: Dữ liệu giả lập: 200 người dùng và ba tính năng: \|A\| = 90, \|B\| = 80, \|C\| = 70, \|AB\| = 30, \|AC\| = 25, \|BC\| = 20, \|ABC\| = 10.
- Đáp án (lấy từ mã, có test riêng): Số người dùng ít nhất một tính năng = 175; Số người không dùng tính năng nào = 25; Số người chỉ dùng A = 45; Số người KHÔNG dùng đồng thời cả ba = 190; Phủ định của "dùng cả ba" là = Thiếu ít nhất một trong ba

### 1.3 · Quy tắc đếm, chỉnh hợp, tổ hợp và phân hoạch
- ID/URL: ch01-counting · #curriculum/1/lens/ch01-counting/L
- Mục tiêu: Chọn đúng công thức đếm (quy tắc nhân/cộng, hoán vị, chỉnh hợp, tổ hợp, phân hoạch có nhãn) theo 2 tiêu chí: thứ tự và hoàn lại.
- Quyết định ở L: Nếu đảo thứ tự ghi tên An và Bình ở A, đồng thời đổi nhiệm vụ của họ ở B, phương án nào thực sự thay đổi?
- Dữ liệu: StatLens có 8 thành viên, ai cũng có thể làm mọi nhiệm vụ. Bạn chọn 3 người khác nhau để kiểm thử. Ở phương án A, cả ba cùng kiểm thử, không phân vai. Ở phương án B, mỗi người nhận một vai riêng. An, Bình và Chi đang được chọn.
- Hình và cách đọc: bảng “Phương án / Hiện tại”; thao tác “Đổi An và Bình”.
- Ngộ nhận 1: Chỉ A → phản ví dụ/gợi ý: Ở A chỉ có thứ tự viết tên đổi, không ai làm việc khác đi.
- Ngộ nhận 2: Cả hai → phản ví dụ/gợi ý: Hãy xét riêng A: sau khi đổi, có ai vào, ra hoặc đổi việc không?
- Hỗ trợ khi chưa biết: “Phân vai” nghĩa là mỗi người chịu một trách nhiệm khác nhau. “Không phân vai” nghĩa là chỉ cần biết ai có trong nhóm.
- Thao tác E: Nhóm có 9 người thay vì 8, vẫn chọn 3. Số nhóm và số cách phân vai đổi thế nào so với nhau?
- Kết luận N: Hỏi đủ hai câu: đổi thứ tự có thành phương án mới? Có được lặp không?
- Đề mới ở S: Dữ liệu giả lập: nhóm gồm 4 nam và 3 nữ. Lập ban 3 người; câu hỏi thứ hai xét riêng một tập thể 6 người, chia vào 3 nhóm, mỗi nhóm 2 người.
- Đáp án (lấy từ mã, có test riêng): Số ban có ít nhất 1 nữ = 31; Số ban có đúng 1 nữ = 18; Số cách chia 6 người vào 3 nhóm CÓ tên = 90; Số cách chia khi 3 nhóm KHÔNG có tên = 15

### 1.4 · Mô hình xác suất có trọng số và tần suất thực nghiệm
- ID/URL: ch01-probability-model · #curriculum/1/lens/ch01-probability-model/L
- Mục tiêu: Tính xác suất trong mô hình không đồng khả năng theo trọng số và phân biệt xác suất lý thuyết với tần suất mẫu.
- Quyết định ở L: Xác suất một yêu cầu được gửi tới máy A là bao nhiêu?
- Dữ liệu: Bộ điều phối giả lập chọn máy A, B hoặc C cho mỗi yêu cầu theo trọng số 5 : 3 : 2. Một báo cáo viết: “có 3 máy nên mỗi máy nhận với xác suất 1/3”.
- Hình và cách đọc: bảng “Máy / Trọng số”; thao tác “So với log 1.000 yêu cầu”.
- Ngộ nhận 1: 1/3 → phản ví dụ/gợi ý: Ba kết quả chưa chắc có cơ hội bằng nhau. Hãy nhìn trọng số.
- Ngộ nhận 2: 1 → phản ví dụ/gợi ý: Trọng số lớn nhất không có nghĩa máy luôn được chọn: B và C vẫn nhận yêu cầu.
- Hỗ trợ khi chưa biết: Trọng số cho biết mỗi máy được bao nhiêu phần trong tổng số phần.
- Thao tác E: Tăng trọng số của A từ 5 lên 8, B và C vẫn là 3 và 2. Ba ô xác suất đổi thế nào?
- Kết luận N: Xác suất luôn ∈ [0, 1], tổng bằng 1; chỉ chia đều khi các kết quả đồng khả năng.
- Đề mới ở S: Dữ liệu giả lập: một con xúc xắc lệch có xác suất mỗi mặt tỷ lệ với số trên mặt đó (mặt k có xác suất ck).
- Đáp án (lấy từ mã, có test riêng): Hằng số c = 0.047619047619047616; P(mặt chẵn) = 0.5714285714285714; P(mặt ≥ 5) = 0.5238095238095238; Có được dùng "số trường hợp thuận lợi / 6"? = Không

### 1.5 · Quy tắc cộng xác suất và biến cố đối
- ID/URL: ch01-addition · #curriculum/1/lens/ch01-addition/L
- Mục tiêu: Áp dụng quy tắc cộng tổng quát P(A∪B) = P(A)+P(B)−P(A∩B), phân biệt “ít nhất một” với “đúng một” và dùng biến cố đối.
- Quyết định ở L: Bao nhiêu phần trăm phiên gặp ít nhất một trong hai lỗi?
- Dữ liệu: Ứng dụng giả lập: 12% phiên gặp lỗi giao diện, 8% gặp lỗi API, 3% gặp cả hai lỗi.
- Hình và cách đọc: bảng “Trong 100 phiên / Số phiên”; thao tác “Tách nhóm gặp cả hai”.
- Ngộ nhận 1: 20% → phản ví dụ/gợi ý: Nhóm gặp cả hai lỗi đang được tính hai lần.
- Ngộ nhận 2: 23% → phản ví dụ/gợi ý: Phần chung đang được tính thêm, trong khi nó đã nằm sẵn trong hai tỷ lệ.
- Hỗ trợ khi chưa biết: Đề hỏi số phiên có lỗi, mỗi phiên chỉ tính một lần dù gặp mấy lỗi.
- Thao tác E: P(cả hai) tăng từ 3% lên 8%, tức mọi lỗi API đều đi kèm lỗi giao diện. P(ít nhất một lỗi) đổi ra sao?
- Kết luận N: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); “ít nhất một” = 1 − P(không có).
- Đề mới ở S: Dữ liệu giả lập: chỉ biết P(A) = 0,7 và P(B) = 0,6. Sau đó bổ sung P(A ∪ B) = 0,9.
- Đáp án (lấy từ mã, có test riêng): Với riêng P(A), P(B) có tính được P(A ∪ B)? = Chưa đủ dữ kiện; Giá trị nhỏ nhất có thể của P(A ∩ B) = 0.3; Giá trị lớn nhất có thể của P(A ∩ B) = 0.6; P(A ∩ B) sau khi bổ sung = 0.4; P(đúng một) sau khi bổ sung = 0.5

### 1.6 · Xác suất có điều kiện P(A\|B) qua bảng tần số tự nhiên
- ID/URL: ch01-conditional · #curriculum/1/lens/ch01-conditional/L
- Mục tiêu: Thu hẹp không gian mẫu theo điều kiện, tính đúng cả hai chiều P(A\|B) và P(B\|A) và xử lý điều kiện mẫu số bằng 0.
- Quyết định ở L: Xác suất ảnh đó là ảnh thiếu sáng là bao nhiêu?
- Dữ liệu: Bộ 1.000 ảnh giả lập: 200 ảnh thiếu sáng có 40 ảnh lỗi; 800 ảnh đủ sáng có 40 ảnh lỗi. Bạn lấy đều một ảnh trong nhóm ảnh LỖI.
- Hình và cách đọc: bảng “Nhóm ảnh / Tổng số / Số ảnh lỗi”; thao tác “Chỉ giữ các ảnh lỗi”.
- Ngộ nhận 1: 20% → phản ví dụ/gợi ý: 20% là tỷ lệ lỗi trong nhóm ảnh thiếu sáng, tức câu hỏi theo chiều ngược lại.
- Ngộ nhận 2: 4% → phản ví dụ/gợi ý: 4% là số ảnh vừa thiếu sáng vừa lỗi trên toàn bộ 1.000 ảnh.
- Hỗ trợ khi chưa biết: “Đã biết ảnh bị lỗi” nghĩa là từ đây chỉ xét các ảnh lỗi.
- Thao tác E: Số ảnh đủ sáng bị lỗi tăng từ 40 lên 200, hàng thiếu sáng giữ nguyên. Tỷ lệ nào đứng yên?
- Kết luận N: Sau gạch dọc “\| B” là vũ trụ mới — B trở thành mẫu số.
- Đề mới ở S: Dữ liệu giả lập, trong một kho, 10% linh kiện bị máy quét báo đỏ, 5% linh kiện hỏng thật, 4% vừa bị báo đỏ vừa hỏng. Tự dựng bảng 2×2 rồi trả lời.
- Đáp án (lấy từ mã, có test riêng): P(hỏng \| báo đỏ) = 0.4; P(không báo đỏ \| hỏng) = 0.2; P(hỏng \| không báo đỏ) = 0.011111111111111112

### 1.7 · Quy tắc nhân, độc lập vs xung khắc và lấy có/không hoàn lại
- ID/URL: ch01-independence · #curriculum/1/lens/ch01-independence/L
- Mục tiêu: Phân biệt độc lập với xung khắc, kiểm tra độc lập bằng P(A∩B) = P(A)P(B) và tính xác suất chuỗi lấy có/không hoàn lại.
- Quyết định ở L: Khi đã biết máy 1 hỏng, xác suất máy 2 hỏng là bao nhiêu?
- Dữ liệu: Hệ thống giả lập có hai máy. Xét trong một ngày: máy 1 hỏng với xác suất 0,1, máy 2 hỏng với xác suất 0,2. Giả sử hai máy hỏng độc lập.
- Hình và cách đọc: bảng “Trong 1.000 ngày giả định / Số ngày”; thao tác “Chia theo tình trạng máy 1”.
- Ngộ nhận 1: 0 → phản ví dụ/gợi ý: Độc lập không phải xung khắc: hai máy vẫn có thể cùng hỏng.
- Ngộ nhận 2: 0,02 → phản ví dụ/gợi ý: 0,02 là xác suất cả hai cùng hỏng trước khi biết gì về máy 1.
- Hỗ trợ khi chưa biết: “Độc lập” nghĩa là việc máy này hỏng hay không chẳng cho thêm thông tin gì về máy kia.
- Thao tác E: P(máy 2 hỏng) tăng gấp đôi, từ 20% lên 40%. Nhánh “cả hai hỏng” đổi thế nào?
- Kết luận N: Xung khắc là không cùng xảy ra; độc lập là P(A ∩ B) = P(A)P(B).
- Đề mới ở S: Dữ liệu giả lập: (1) P(A) = 0,4; P(B) = 0,5; P(A∩B) = 0,2. (2) P(C) = 0,3; P(D) = 0,4; C, D không thể cùng xảy ra. (3) Ba máy chủ hỏng độc lập với xác suất 0,05; 0,1; 0,2.
- Đáp án (lấy từ mã, có test riêng): A và B = Độc lập; C và D = Xung khắc và không độc lập; P(ít nhất một máy hoạt động) = 0.999; P(cả ba hoạt động) = 0.684

### 1.8 · Phân hoạch không gian mẫu, xác suất đầy đủ & cầu nối Bayes
- ID/URL: ch01-total-prob-bridge · #curriculum/1/lens/ch01-total-prob-bridge/L
- Mục tiêu: Tổng hợp xác suất qua hệ biến cố đầy đủ (phân hoạch) và tạo trực giác đảo chiều điều kiện nối sang Chương 2.
- Quyết định ở L: Chọn đều một yêu cầu bất kỳ, xác suất nó bị lỗi là bao nhiêu?
- Dữ liệu: Hệ thống giả lập: 60% yêu cầu dùng mô hình A (lỗi 2%), 30% dùng B (lỗi 4%), 10% dùng C (lỗi 10%). Mỗi yêu cầu chỉ qua một mô hình.
- Hình và cách đọc: bảng “Mô hình / Phần yêu cầu / Tỷ lệ lỗi”; thao tác “Đổi sang 1.000 yêu cầu”.
- Ngộ nhận 1: Khoảng 5,3% → phản ví dụ/gợi ý: Ba mô hình không nhận số yêu cầu bằng nhau.
- Ngộ nhận 2: 16% → phản ví dụ/gợi ý: Một yêu cầu chỉ đi qua một mô hình, nên không cộng thẳng ba tỷ lệ.
- Hỗ trợ khi chưa biết: Hãy hình dung 1.000 yêu cầu chia vào ba mô hình rồi đếm số lỗi.
- Thao tác E: Chuyển 20% request từ mô hình A sang mô hình C. Ba tỷ lệ lỗi giữ nguyên. Tỷ lệ lỗi chung đổi ra sao?
- Kết luận N: Chia nhỏ Ω thành phân hoạch Bᵢ, nhân dọc nhánh rồi cộng ngang.
- Đề mới ở S: Dữ liệu giả lập: báo cáo đầu chia khách thành ba nhóm 40%, 35%, 30%. Sau khi sửa còn 40%, 35%, 25%. Tỷ lệ phàn nàn chung là 8%, hai nhóm đầu là 6% và 10%.
- Đáp án (lấy từ mã, có test riêng): Ba nhóm 40%, 35%, 30% có là phân hoạch không? = Không; Phần xác suất chung do hai nhóm đầu đóng góp = 0.059; Tỷ lệ phàn nàn của nhóm thứ ba = 0.084

### 2.1 · Định lý Bayes và nghịch lý tỷ lệ nền trong AI
- ID/URL: ch02-bayes · #curriculum/2/lens/ch02-bayes/L
- Mục tiêu: Tính xác suất hậu nghiệm P(Bᵢ\|A) bằng định lý Bayes, phân biệt Recall với Precision và giải thích tác động của base rate.
- Quyết định ở L: Một email bị gắn cờ có khả năng là thư rác khoảng bao nhiêu?
- Dữ liệu: Bộ lọc giả lập chạy trên 10.000 email, trong đó 1% là thư rác. Nó gắn cờ đúng 90% thư rác và gắn nhầm 5% thư thường.
- Hình và cách đọc: bảng “Nhóm / Số email / Tỷ lệ bị gắn cờ”; thao tác “Gom các thư bị gắn cờ”.
- Ngộ nhận 1: Khoảng 90% → phản ví dụ/gợi ý: 90% là phần thư rác bị bắt, không phải phần thư rác trong số thư bị gắn cờ.
- Ngộ nhận 2: Khoảng 95% → phản ví dụ/gợi ý: 95% là phần thư thường được cho qua, chưa trả lời câu hỏi về thư bị gắn cờ.
- Hỗ trợ khi chưa biết: Câu hỏi chỉ xét những email đã bị gắn cờ, rồi hỏi trong đó có bao nhiêu thư rác.
- Thao tác E: Đem cùng bộ lọc sang nơi có 10% thư rác thay vì 1%. TPR và FPR giữ nguyên. Cột “Gắn cờ” đổi thế nào?
- Kết luận N: Hậu nghiệm ∝ Tiên nghiệm × Khả năng; luôn kiểm tra tỷ lệ nền.
- Đề mới ở S: Dữ liệu giả lập: 20.000 giao dịch, tỷ lệ gian lận 1%. Mô hình A: TPR 95%, FPR 3%. Mô hình B: TPR 80%, FPR 0,5%. Bỏ sót một giao dịch gian lận tốn 500 nghìn đồng, báo nhầm một giao dịch sạch tốn 20 nghìn đồng. So sánh precision và tổng chi phí kỳ vọng rồi chọn mô hình theo chi phí.
- Đáp án (lấy từ mã, có test riêng): Precision của A = 0.2423469387755102; Precision của B = 0.6177606177606177; Chi phí kỳ vọng của A (nghìn đồng) = 16880; Chi phí kỳ vọng của B (nghìn đồng) = 21980; Theo chi phí đã cho, chọn mô hình = A

### 2.2 · Biến ngẫu nhiên rời rạc, hàm khối PMF và CDF bậc thang
- ID/URL: ch02-discrete · #curriculum/2/lens/ch02-discrete/L
- Mục tiêu: Xây dựng bảng phân bố PMF từ không gian mẫu, kiểm tra tính hợp lệ (pᵢ ≥ 0, Σpᵢ = 1) và tính CDF bậc thang F(x) = P(X ≤ x).
- Quyết định ở L: Bao nhiêu phần trăm yêu cầu cần thử lại nhiều hơn mức cho phép?
- Dữ liệu: X là số lần API phải thử lại trong một yêu cầu (giả lập): P(X=0) = 0,50; P(X=1) = 0,30; P(X=2) = 0,15; P(X=3) = 0,05. Hệ thống chỉ cho thử lại tối đa 1 lần.
- Hình và cách đọc: bảng “Số lần thử lại cần / Xác suất”; thao tác “Giới hạn số lần thử lại”.
- Ngộ nhận 1: 50% → phản ví dụ/gợi ý: 50% là mọi yêu cầu cần ít nhất 1 lần, gồm cả những yêu cầu được đáp ứng bằng đúng 1 lần.
- Ngộ nhận 2: 80% → phản ví dụ/gợi ý: 80% là phần được đáp ứng trong giới hạn, không phải phần vượt.
- Hỗ trợ khi chưa biết: X chỉ nhận các giá trị 0, 1, 2, 3. Mỗi giá trị có một xác suất riêng, không bằng nhau.
- Thao tác E: Dời giới hạn từ k = 1 sang k = 2. F và phần đuôi đổi bao nhiêu?
- Kết luận N: PMF là xác suất tại từng điểm p(x); CDF là tổng tích lũy F(x) = P(X ≤ x).
- Đề mới ở S: Dữ liệu giả lập: CDF của X: F(x) = 0 khi x < 1; 0,2 khi 1 ≤ x < 3; 0,7 khi 3 ≤ x < 6; 1 khi x ≥ 6. Tự khôi phục PMF.
- Đáp án (lấy từ mã, có test riêng): P(X = 3) = 0.5; P(X = 6) = 0.3; P(X = 4) = 0; P(1 < X ≤ 6) = 0.8; F(5) = 0.7

### 2.3 · Biến ngẫu nhiên liên tục, hàm mật độ PDF và tích phân xác suất
- ID/URL: ch02-continuous · #curriculum/2/lens/ch02-continuous/L
- Mục tiêu: Phân biệt hàm mật độ f(x) với xác suất, tính xác suất khoảng qua tích phân ∫f(x)dx = F(b) − F(a) và tìm hằng số chuẩn hóa.
- Quyết định ở L: Hai xác suất P(X = 0,35) và P(X ≤ 0,35) bằng bao nhiêu?
- Dữ liệu: Mô hình giả định: độ trễ X (giây) phân phối đều liên tục trên đoạn từ 0 đến 0,5.
- Hình và cách đọc: bảng “Dữ kiện / Giá trị”; thao tác “Bề rộng khoảng kết thúc tại 0,35 giây”.
- Ngộ nhận 1: Cả hai đều bằng 0,7 → phản ví dụ/gợi ý: 0,7 là xác suất của cả một đoạn, còn “đúng 0,35” chỉ là một điểm.
- Ngộ nhận 2: Đúng 0,35: bằng 2. Không quá 0,35: bằng 0,7 → phản ví dụ/gợi ý: 2 là chiều cao của đường mật độ, không phải xác suất.
- Hỗ trợ khi chưa biết: Với biến liên tục, xác suất là diện tích dưới đường mật độ trên một khoảng.
- Thao tác E: Kéo ngưỡng từ 0,35 lên 0,45 giây. Diện tích hai bên và chiều cao đường mật độ đổi thế nào?
- Kết luận N: Liên tục: P(X = c) = 0; xác suất là diện tích ∫ f(x)dx trên khoảng.
- Đề mới ở S: Dữ liệu giả lập: thời gian chờ T (phút) có mật độ f(t) = 2e^(−2t), t ≥ 0. Cho e^(−2) ≈ 0,1353; ln 2 ≈ 0,6931.
- Đáp án (lấy từ mã, có test riêng): f(0) = 2 > 1: mật độ này có hợp lệ? = Hợp lệ; P(T > 1) = 0.1353; Trung vị của T (phút) = 0.3466

### 2.4 · Biến ngẫu nhiên hai chiều: phân phối đồng thời và biên duyên
- ID/URL: ch02-joint · #curriculum/2/lens/ch02-joint/L
- Mục tiêu: Đọc bảng phân phối đồng thời p(x,y), suy ra phân phối biên bằng tổng hàng/cột và hiểu miền tích phân của cặp liên tục.
- Quyết định ở L: Con số đó là bao nhiêu?
- Dữ liệu: 100 yêu cầu giả lập: nhóm nhanh có 40 thành công, 10 lỗi; nhóm chậm có 30 thành công, 20 lỗi. Trưởng nhóm cần “tỷ lệ yêu cầu lỗi của cả hệ thống”.
- Hình và cách đọc: bảng “Tốc độ / Thành công / Lỗi”; thao tác “Cộng theo cột”.
- Ngộ nhận 1: 20% → phản ví dụ/gợi ý: 20% là yêu cầu vừa chậm vừa lỗi, bỏ sót lỗi của nhóm nhanh.
- Ngộ nhận 2: 40% → phản ví dụ/gợi ý: 40% là tỷ lệ lỗi riêng trong nhóm chậm.
- Hỗ trợ khi chưa biết: Đề hỏi về mọi yêu cầu lỗi, bất kể nhanh hay chậm.
- Thao tác E: Số request vừa chậm vừa lỗi tăng từ 20 lên 30, hàng “Chậm” vẫn đủ 50. Ô chung và tích hai biên đổi thế nào?
- Kết luận N: Cộng theo hàng/cột ra phân phối biên; độc lập khi mọi ô p(x,y) = p_X(x)p_Y(y).
- Đề mới ở S: Dữ liệu giả lập: (X, Y) có mật độ đều f = c trên tam giác x ≥ 0, y ≥ 0, x + y ≤ 2.
- Đáp án (lấy từ mã, có test riêng): c = 0.5; Mật độ biên f_X(1) = 0.5; P(X ≤ 1) = 0.75; X và Y có độc lập không? = Không

### 2.5 · Phân phối có điều kiện và tính độc lập của hai BNN
- ID/URL: ch02-conditional-rv · #curriculum/2/lens/ch02-conditional-rv/L
- Mục tiêu: Tính phân phối có điều kiện p_{X\|Y} và kiểm tra tính độc lập của hai BNN bằng điều kiện p_{XY}(x,y) = p_X(x)·p_Y(y) trên mọi cặp.
- Quyết định ở L: Chọn đều một yêu cầu trong số đi qua mạng di động, xác suất nó lỗi là bao nhiêu?
- Dữ liệu: 100 yêu cầu giả lập: qua WiFi có 36 thành công và 14 lỗi; qua mạng di động có 24 thành công và 26 lỗi.
- Hình và cách đọc: bảng “Mạng / Thành công / Lỗi”; thao tác “Lọc riêng hàng di động”.
- Ngộ nhận 1: 26/100 → phản ví dụ/gợi ý: 26/100 là vừa di động vừa lỗi trên toàn bộ yêu cầu.
- Ngộ nhận 2: 26/40 → phản ví dụ/gợi ý: 26/40 là trong các yêu cầu lỗi có bao nhiêu đi qua di động, tức chiều ngược lại.
- Hỗ trợ khi chưa biết: Lọc bảng theo điều đã biết trước, rồi mới đếm.
- Thao tác E: Lỗi mạng di động giảm từ 26 xuống 14, bằng đúng WiFi. So thanh của hai mạng với thanh chung thì thấy gì?
- Kết luận N: Cố định một hàng/cột X = x rồi chia từng ô cho tổng biên p_X(x).
- Đề mới ở S: Dữ liệu giả lập: (X, Y) có mật độ f(x, y) = 4xy trên hình vuông [0;1] × [0;1].
- Đáp án (lấy từ mã, có test riêng): Mật độ biên f_X(0,5) = 1; Mật độ có điều kiện f_{Y\|X}(0,5 \| 0,3) = 1; P(X ≤ 0,5 và Y ≤ 0,5) = 0.0625; X và Y = Độc lập

### 3.1 · Kỳ vọng E(X) — trung bình có trọng số và quyết định chi phí
- ID/URL: ch03-expectation · #curriculum/3/lens/ch03-expectation/L
- Mục tiêu: Tính E(X) cho BNN rời rạc/liên tục và hiểu kỳ vọng là điểm cân bằng dài hạn, không nhất thiết là giá trị quan sát được.
- Quyết định ở L: Cách hiểu nào về “chi phí trung bình một yêu cầu” là đúng?
- Dữ liệu: Định tuyến giả lập: 70% yêu cầu dùng mô hình nhỏ tốn 0,5 đơn vị; 30% dùng mô hình lớn tốn 2 đơn vị. Bạn cần dự trù cho 10.000 yêu cầu.
- Hình và cách đọc: bảng “Mô hình / Tỷ trọng / Chi phí”; thao tác “Đổi sang 10.000 yêu cầu”.
- Ngộ nhận 1: 1,25 là mức bình quân khi có rất nhiều yêu cầu → phản ví dụ/gợi ý: Hai mức giá không xảy ra thường xuyên như nhau.
- Ngộ nhận 2: Mỗi yêu cầu sẽ tốn đúng 0,95 đơn vị → phản ví dụ/gợi ý: Đề chỉ cho hai mức chi phí có thể xảy ra.
- Hỗ trợ khi chưa biết: Hãy tính tổng tiền của 10 yêu cầu gồm 7 cái rẻ và 3 cái đắt, rồi chia đều.
- Thao tác E: Tăng tỷ trọng mô hình nhỏ từ 70% lên 90% (hai mức phí giữ nguyên). E(chi phí) và ngân sách 10.000 request đổi thế nào?
- Kết luận N: E(X) là trọng tâm cân bằng theo xác suất, không cần là giá trị X có thể nhận.
- Đề mới ở S: Dữ liệu giả lập: Tỷ lệ công suất sử dụng X có mật độ f(x) = 3x² trên [0; 1]. Phương án A trả phí cố định 125 nghìn; phương án B trả 200X² nghìn. Tự lập tích phân.
- Đáp án (lấy từ mã, có test riêng): E(X) = 0.75; E(X²) = 0.6; Chi phí kỳ vọng của B (nghìn) = 120; Phương án có chi phí kỳ vọng thấp hơn = B; Vậy B có chắc chắn rẻ hơn A trong mỗi lần dùng? = Không

### 3.2 · Phương sai Var(X) và độ lệch chuẩn σ
- ID/URL: ch03-variance · #curriculum/3/lens/ch03-variance/L
- Mục tiêu: Tính Var(X) = E(X²) − [E(X)]², phân biệt đơn vị của phương sai với độ lệch chuẩn và phân biệt σ² tổng thể với s² mẫu.
- Quyết định ở L: Dịch vụ nào có thời gian phản hồi ổn định hơn?
- Dữ liệu: Đo giả lập 3 lần: dịch vụ A mất 98, 100, 102 ms; dịch vụ B mất 80, 100, 120 ms. Cả hai có trung bình 100 ms.
- Hình và cách đọc: bảng “Lần đo / A (ms) / B (ms)”; thao tác “Xem khoảng lệch quanh 100”.
- Ngộ nhận 1: Hai dịch vụ như nhau → phản ví dụ/gợi ý: Trung bình không cho biết các lần đo cách xa nó bao nhiêu.
- Ngộ nhận 2: Dịch vụ B → phản ví dụ/gợi ý: Một lần nhanh đi kèm một lần chậm hơn hẳn. Ổn định nói về mức dao động.
- Hỗ trợ khi chưa biết: “Ổn định” nghĩa là các lần đo ít khác nhau.
- Thao tác E: Tăng độ lệch của dịch vụ A từ 2 ms lên 10 ms quanh 100 ms (B giữ nguyên lệch 20 ms). Phương sai của A và B đổi thế nào?
- Kết luận N: Var(X) = E(X²) − [E(X)]² (đơn vị bình phương); SD = √Var (cùng đơn vị X).
- Đề mới ở S: Dữ liệu giả lập: Nhà cung cấp A giao trong 8 hoặc 12 ngày, mỗi khả năng 0,5. Nhà cung cấp B giao trong 6; 10; 14 ngày với xác suất 0,25; 0,5; 0,25. Riêng B còn có một mẫu quan sát {6; 10; 14}.
- Đáp án (lấy từ mã, có test riêng): Var của A theo mô hình = 4; Var của B theo mô hình = 8; s² của mẫu {6; 10; 14} = 16; Cùng trung bình 10 ngày, chọn bên ít rủi ro hơn = A

### 3.3 · Biến đổi tuyến tính Y = aX + b và phương sai tổng hai BNN
- ID/URL: ch03-linear-transform · #curriculum/3/lens/ch03-linear-transform/L
- Mục tiêu: Áp dụng E(aX+b) = aE(X)+b, Var(aX+b) = a²Var(X) và Var(X±Y) = Var(X)+Var(Y)±2Cov(X,Y).
- Quyết định ở L: Nếu chỉ đổi phí cố định từ 3 thành 13, phương sai của hóa đơn Y thay đổi thế nào?
- Dữ liệu: Chi phí X của một dịch vụ (giả lập) có trung bình 5 và phương sai 4. Hóa đơn hiện tính Y = 2X + 3, trong đó 3 là phí cố định.
- Hình và cách đọc: bảng “Chi phí X / Hóa đơn 2X + 3”; thao tác “Đổi phí cố định thành 13”.
- Ngộ nhận 1: Tăng thêm 10 → phản ví dụ/gợi ý: 10 được cộng vào mức hóa đơn, không vào độ chênh giữa các hóa đơn.
- Ngộ nhận 2: Tăng gấp nhiều lần vì hóa đơn lớn hơn → phản ví dụ/gợi ý: Số tiền lớn hơn chưa chắc dao động hơn.
- Hỗ trợ khi chưa biết: Phương sai đo các giá trị cách trung bình xa đến đâu, không đo chúng lớn đến đâu.
- Thao tác E: Xét thêm chi phí Z của một service khác, với Var(Z) = 9 và Cov(X, Z) = 2. Đổi hệ số a trong Y = aX + b từ 2 sang −2 (giữ b = 3). E(Y), Var(Y) và Var(X + Z) đổi ra sao?
- Kết luận N: Cộng b dịch E(X), không đổi Var; nhân a kéo Var lên a² lần.
- Đề mới ở S: Dữ liệu giả lập: Chi phí C = 2X + 5Y + 100 với E(X) = 40, SD(X) = 4, E(Y) = 10, SD(Y) = 3. Đề chưa cho biết quan hệ giữa X và Y.
- Đáp án (lấy từ mã, có test riêng): E(C) = 230; Với dữ kiện trên đã tính được Var(C) chưa? = Chưa đủ dữ kiện; Var(C) nếu X, Y độc lập = 289; Var(C) nếu ρ(X, Y) = 0,5 = 409

### 3.4 · Hiệp phương sai Cov(X,Y) và hệ số tương quan ρ
- ID/URL: ch03-correlation · #curriculum/3/lens/ch03-correlation/L
- Mục tiêu: Tính Cov(X,Y) và ρ, diễn giải dấu/độ lớn trong [−1, 1] và nêu phản ví dụ Cov = 0 nhưng vẫn phụ thuộc.
- Quyết định ở L: Hệ số tương quan r sau khi đổi đơn vị sẽ thế nào?
- Dữ liệu: Bốn lần đo giả lập (mức tải; độ trễ tính bằng giây): (1; 2), (2; 3), (3; 5), (4; 6). Hệ số tương quan r đang gần bằng 1. Đồng đội đổi độ trễ sang mili-giây.
- Hình và cách đọc: bảng “Tải / Độ trễ (giây)”; thao tác “Đổi sang mili-giây”.
- Ngộ nhận 1: Tăng 1.000 lần → phản ví dụ/gợi ý: Số đo độ trễ tăng 1.000 lần, nhưng r không lớn theo. Nó luôn nằm từ −1 đến 1.
- Ngộ nhận 2: Giảm 1.000 lần → phản ví dụ/gợi ý: Đổi đơn vị không làm các điểm xếp thẳng hàng hơn hay kém đi.
- Hỗ trợ khi chưa biết: r đo mức các điểm bám quanh một đường thẳng.
- Thao tác E: Kéo độ trễ tại tải 4 từ 6 xuống 0 (ba điểm đầu giữ nguyên). Sxy và hệ số tương quan r đổi thế nào?
- Kết luận N: ρ ∈ [−1, 1] không phụ thuộc đơn vị; ρ = 0 chỉ là không tuyến tính, không chắc độc lập.
- Đề mới ở S: Dữ liệu giả lập: X nhận −2; −1; 0; 1; 2 đồng khả năng và Y = X².
- Đáp án (lấy từ mã, có test riêng): Cov(X, Y) = 0; P(Y = 4) = 0.4; P(Y = 4 \| X = 2) = 1; Kết luận về X và Y = Phụ thuộc dù Cov = 0

### 4.1 · Phân phối Bernoulli và Nhị thức B(n, p)
- ID/URL: ch04-binomial · #curriculum/4/lens/ch04-binomial/L
- Mục tiêu: Kiểm tra 4 điều kiện phân phối Nhị thức và tính xác suất điểm / đuôi P(X ≥ k) bằng PMF và CDF.
- Quyết định ở L: So với khả năng “chỉ yêu cầu đầu tiên lỗi”, khả năng “có đúng một yêu cầu lỗi” thế nào?
- Dữ liệu: Kiểm 10 yêu cầu độc lập, mỗi yêu cầu lỗi với xác suất 0,1 (giả lập).
- Hình và cách đọc: bảng “Dãy kết quả / Nghĩa”; thao tác “Đếm mọi vị trí của lỗi”.
- Ngộ nhận 1: Bằng nhau → phản ví dụ/gợi ý: “Đúng một lỗi” không nói lỗi nằm ở yêu cầu nào.
- Ngộ nhận 2: Nhỏ hơn → phản ví dụ/gợi ý: “Chỉ yêu cầu đầu lỗi” là một trường hợp nằm trong “đúng một lỗi”.
- Hỗ trợ khi chưa biết: Hãy viết kết quả thành dãy 10 chữ L (lỗi) và O (ổn).
- Thao tác E: Tăng số request n từ 10 lên 20 (giữ p = 0,1). P(X = 0), P(X ≥ 1), E(X) và Var(X) đổi thế nào?
- Kết luận N: B(n,p) cần 4 điều kiện BINS: Nhị phân, Độc lập, cố định n, cố định p.
- Đề mới ở S: Dữ liệu giả lập: mỗi cảm biến hoạt động độc lập với xác suất 0,9. Thiết kế M dùng 5 cảm biến và cần ít nhất 4 hoạt động; thiết kế N dùng 3 và cần ít nhất 2.
- Đáp án (lấy từ mã, có test riêng): P(M hoạt động) = 0.91854; P(N hoạt động) = 0.972; Thiết kế đáng tin hơn = N; Nếu tất cả cảm biến dùng chung một nguồn điện hay mất, mô hình Nhị thức trên còn đúng? = Không: các phép thử không còn độc lập

### 4.2 · Phân phối Siêu bội (lấy mẫu không hoàn lại từ lô hữu hạn)
- ID/URL: ch04-hypergeometric · #curriculum/4/lens/ch04-hypergeometric/L
- Mục tiêu: Nhận diện bài toán lấy không hoàn lại từ tổng thể nhỏ N và tính P(X = k) = C(K,k)C(N−K,n−k)/C(N,n).
- Quyết định ở L: Xác suất chiếc thứ hai cũng lỗi là bao nhiêu?
- Dữ liệu: Lô giả lập có 20 linh kiện, trong đó 5 chiếc lỗi. Rút ngẫu nhiên lần lượt, không bỏ lại vào lô. Chiếc đầu tiên rút được là chiếc lỗi.
- Hình và cách đọc: bảng “Trong lô / Trước khi rút”; thao tác “Lấy chiếc lỗi ra khỏi lô”.
- Ngộ nhận 1: 5/20 → phản ví dụ/gợi ý: Chiếc lỗi vừa rút không còn trong lô.
- Ngộ nhận 2: 4/20 → phản ví dụ/gợi ý: Số chiếc lỗi đã giảm, nhưng tổng số chiếc trong lô cũng giảm.
- Hỗ trợ khi chưa biết: “Không bỏ lại” nghĩa là chiếc đã rút ra khỏi lô hẳn.
- Thao tác E: Tăng số linh kiện rút n từ 4 lên 8 trong lô 20 cái có 5 lỗi. P(không lỗi), P(ít nhất 1 lỗi) và xấp xỉ nhị thức P(0) đổi ra sao?
- Kết luận N: Không hoàn lại từ lô hữu hạn N → Siêu bội C(K,k)·C(N−K,n−k) / C(N,n).
- Đề mới ở S: Dữ liệu giả lập: một hộp 10 thẻ có 4 thẻ đỏ, rút 3 thẻ. So sánh rút không hoàn lại với rút có hoàn lại, cùng tìm P(đúng 2 đỏ).
- Đáp án (lấy từ mã, có test riêng): Không hoàn lại = 0.3; Có hoàn lại = 0.288; E(số thẻ đỏ) khi không hoàn lại = 1.2; Khi nào hai cách cho kết quả gần nhau? = Khi tổng thể rất lớn so với mẫu

### 4.3 · Phân phối Chuẩn N(μ, σ²), chuẩn hóa Z và bài toán cà phê 250g
- ID/URL: ch04-normal · #curriculum/4/lens/ch04-normal/L
- Mục tiêu: Chuẩn hóa Z = (X−μ)/σ để tính xác suất khoảng và phân biệt mô hình thiết kế N(250, 2.2²) với mẫu đo thực tế.
- Quyết định ở L: Loại nào có xác suất lớn hơn?
- Dữ liệu: Khối lượng gói cà phê (gam) được mô hình bằng phân phối chuẩn, trung bình 250, độ lệch chuẩn 4 (giả định). Loại 1: nhẹ hơn 246 g. Loại 2: nặng hơn 254 g.
- Hình và cách đọc: bảng “Mốc / Cách trung bình 250 g”; thao tác “Khoảng cách từ mốc đến 250 g”.
- Ngộ nhận 1: Nhẹ hơn 246 g → phản ví dụ/gợi ý: Hai mốc cách trung bình như nhau về hai phía.
- Ngộ nhận 2: Nặng hơn 254 g → phản ví dụ/gợi ý: Số gam lớn hơn không làm vùng đó rộng hơn.
- Hỗ trợ khi chưa biết: Đường phân phối chuẩn cao nhất ở trung bình và giống nhau ở hai phía.
- Thao tác E: Tăng độ lệch chuẩn σ từ 4 g lên 8 g (giữ μ = 250 g và ngưỡng 246 g). Điểm z, xác suất đuôi trái P(X < 246) và phương sai đổi thế nào?
- Kết luận N: Z = (X − μ)/σ cho biết X lệch khỏi trung bình bao nhiêu độ lệch chuẩn.
- Đề mới ở S: Dữ liệu giả lập: khối lượng gói hàng X ~ N(μ; σ²) gam, yêu cầu P(X < 500) = 0,025. Cho z₀,₉₇₅ = 1,96.
- Đáp án (lấy từ mã, có test riêng): μ cần đặt khi σ = 4 (g) = 507.84; μ cần đặt khi σ = 2 (g) = 503.92; Khối lượng tiết kiệm trên 10.000 gói nhờ giảm σ (kg) = 39.2; Thời gian chờ không âm, lệch phải mạnh: có nên mặc định dùng phân phối Chuẩn? = Không, phải kiểm tra dạng phân phối

### 4.4 · Cây quyết định chọn phân phối phù hợp theo giả định
- ID/URL: ch04-select-model · #curriculum/4/lens/ch04-select-model/L
- Mục tiêu: Lựa chọn đúng mô hình phân phối (Nhị thức, Siêu bội, Chuẩn, hoặc mở rộng Poisson) từ bản chất dữ liệu và giả định.
- Quyết định ở L: Trong 2 phút liên tiếp, xác suất không có yêu cầu nào là khoảng bao nhiêu?
- Dữ liệu: Yêu cầu đến theo tiến trình Poisson đều đặn, trung bình 3 yêu cầu mỗi phút (giả định). Trong 1 phút, xác suất không có yêu cầu nào là khoảng 0,0498.
- Hình và cách đọc: bảng “Khoảng quan sát / Xác suất không có yêu cầu”; thao tác “Số phút quan sát”.
- Ngộ nhận 1: 0,025 → phản ví dụ/gợi ý: Muốn im lặng 2 phút thì phút đầu và phút sau đều phải im lặng.
- Ngộ nhận 2: 0,0498 → phản ví dụ/gợi ý: Khoảng chờ dài hơn cho nhiều cơ hội có yêu cầu đến hơn.
- Hỗ trợ khi chưa biết: Chia 2 phút thành hai đoạn 1 phút không chồng nhau.
- Thao tác E: Gọi N(t) là số request đến trong t phút và T là số phút chờ tới request đầu tiên. Tăng t từ 1 phút lên 2 phút (giữ tốc độ λ = 3/phút). P(N(t) = 0), P(T > t) và số request kỳ vọng λt đổi ra sao?
- Kết luận N: Chọn phân phối theo cơ chế sinh dữ liệu & giả định, không chọn theo mẹo ngắn.
- Đề mới ở S: Dữ liệu giả lập: phân loại ba tình huống. (1) Một khoa có 30 hồ sơ, 9 hồ sơ sai; rút 5 hồ sơ không hoàn lại, đếm số hồ sơ sai. (2) 50 lượt xem độc lập, mỗi lượt bấm với xác suất 0,04, đếm số lượt bấm. (3) Thời gian hoàn thành một công việc, chỉ biết đó là biến liên tục.
- Đáp án (lấy từ mã, có test riêng): Tình huống 1 = Siêu bội; Tình huống 2 = Nhị thức; Tình huống 3 = Chưa đủ dữ kiện; Kỳ vọng ở tình huống 1 = 1.5

### 5.1 · Tổng thể, mẫu ngẫu nhiên và thiên lệch chọn mẫu (Selection Bias)
- ID/URL: ch05-sampling · #curriculum/5/lens/ch05-sampling/L
- Mục tiêu: Phân biệt tổng thể–mẫu, mẫu ngẫu nhiên–mẫu thuận tiện và giải thích vì sao n lớn không tự chữa được selection bias.
- Quyết định ở L: Giữ cách lấy 50/50 và tăng mẫu lên rất lớn, tỷ lệ lỗi gộp sẽ tiến gần mức nào?
- Dữ liệu: Người dùng thật: 70% dùng điện thoại (tỷ lệ lỗi 4%), 30% dùng máy tính (lỗi 1%). Bộ kiểm thử lấy một nửa từ điện thoại, một nửa từ máy tính (giả lập), rồi tính tỷ lệ lỗi gộp thẳng.
- Hình và cách đọc: bảng “Nhóm / Trong người dùng / Trong mẫu / Tỷ lệ lỗi”; thao tác “Gộp theo đúng tỷ trọng người dùng”.
- Ngộ nhận 1: 3,1% → phản ví dụ/gợi ý: Tăng cỡ mẫu không đổi tỷ trọng điện thoại trong mẫu.
- Ngộ nhận 2: 4% → phản ví dụ/gợi ý: Mẫu vẫn có một nửa là máy tính, lỗi ít hơn.
- Hỗ trợ khi chưa biết: Hãy phân biệt tỷ trọng của hai nhóm trong người dùng thật và trong mẫu.
- Thao tác E: Giảm tỷ trọng mobile trong MẪU test từ 50% xuống 10% (trong khi tổng thể người dùng thật vẫn là 70% mobile). Ước lượng ngây thơ từ mẫu và ước lượng theo trọng số tổng thể đổi thế nào?
- Kết luận N: Cỡ mẫu lớn không chữa được mẫu lệch; mẫu phân tầng đều phải nhân trọng số W_h.
- Đề mới ở S: Dữ liệu giả lập: khảo sát tự nguyện trên ứng dụng thu 100.000 phản hồi, 82% hài lòng. Mẫu ngẫu nhiên 400 người từ danh sách người dùng ứng dụng cho 61%. Công ty còn nhiều khách chỉ mua tại quầy.
- Đáp án (lấy từ mã, có test riêng): Ước lượng đáng tin hơn cho người dùng ứng dụng = Mẫu ngẫu nhiên (400); Vấn đề của khảo sát tự nguyện = Thiên lệch tự chọn; Mẫu 400 người suy rộng được cho ai? = Chỉ người dùng ứng dụng; Sai số chuẩn của tỷ lệ từ mẫu ngẫu nhiên = 0.024387496796514398

### 5.2 · Thống kê mô tả mẫu (x̄, trung vị, s², p̂) và vì sao chia n − 1
- ID/URL: ch05-descriptive · #curriculum/5/lens/ch05-descriptive/L
- Mục tiêu: Tính x̄, trung vị, s², p̂ trên mẫu thực tế (ds-quality 16 gói) và giải thích vì sao phương sai mẫu chia cho n − 1.
- Quyết định ở L: Nếu lần đo 10 thành 100, chỉ số nào thay đổi?
- Dữ liệu: Năm lần đo độ trễ (giả lập, đơn vị 10 ms): 1, 2, 3, 4, 10. Trung bình đang là 4, trung vị là 3.
- Hình và cách đọc: bảng “Giá trị đã sắp xếp / Trung bình / Trung vị”; thao tác “Giá trị lớn nhất”.
- Ngộ nhận 1: Cả trung bình và trung vị → phản ví dụ/gợi ý: Sắp xếp lại 1, 2, 3, 4, 100: số đứng giữa là số nào?
- Ngộ nhận 2: Chỉ trung vị → phản ví dụ/gợi ý: Trung bình cộng mọi giá trị, nên giá trị nào đổi nó cũng đổi.
- Hỗ trợ khi chưa biết: Trung bình là tổng chia đều. Trung vị là giá trị đứng giữa khi xếp từ nhỏ đến lớn.
- Thao tác E: Kéo giá trị thứ năm (ngoại lai) từ 10 lên 30 (bốn số đầu 1, 2, 3, 4 giữ nguyên). Trung bình, trung vị, s² và σ² đổi ra sao?
- Kết luận N: Có ngoại lai mạnh → xem thêm trung vị; phương sai mẫu chia (n − 1) để không chệch.
- Đề mới ở S: Dữ liệu giả lập: thời gian giao (giờ) của TOÀN BỘ 5 đơn trong một ca: 3; 4; 4; 5; 34.
- Đáp án (lấy từ mã, có test riêng): Trung bình = 10; Trung vị = 4; Phương sai khi coi 5 đơn là cả tổng thể = 144.4; Phương sai khi coi 5 đơn là một mẫu = 180.5; Số mô tả "đơn điển hình" tốt hơn ở đây = Trung vị

### 5.3 · Phân phối lấy mẫu của X̄, Sai số chuẩn SE và Định lý CLT
- ID/URL: ch05-clt · #curriculum/5/lens/ch05-clt/L
- Mục tiêu: Phân biệt độ phân tán tổng thể σ với sai số chuẩn SE = σ/√n và giải thích Định lý Giới hạn Trung tâm qua mô phỏng.
- Quyết định ở L: Khi lấy 64 quan sát mỗi đợt, độ dao động của trung bình đợt thay đổi thế nào?
- Dữ liệu: Tổng thể giả lập: độ trễ có trung bình 60 ms, độ lệch chuẩn 12 ms. Mỗi đợt lấy các quan sát độc lập rồi tính trung bình đợt. Đang lấy 16 quan sát mỗi đợt.
- Hình và cách đọc: bảng “Cỡ mỗi đợt / Độ lệch chuẩn của một quan sát / Độ dao động của trung bình đợt”; thao tác “So hai cỡ mẫu”.
- Ngộ nhận 1: Còn một phần tư → phản ví dụ/gợi ý: Cỡ mẫu gấp 4 nhưng độ dao động giảm theo căn bậc hai.
- Ngộ nhận 2: Không đổi, vì độ lệch chuẩn vẫn là 12 ms → phản ví dụ/gợi ý: 12 ms là dao động của từng quan sát, không phải của trung bình đợt.
- Hỗ trợ khi chưa biết: Hãy phân biệt dao động của một lần đo với dao động của trung bình nhiều lần đo.
- Thao tác E: Tăng cỡ mẫu n gấp 4 lần từ 16 lên 64 (giữ σ tổng thể = 12 ms). SE(X̄), SE khi nhân bốn tiếp và σ của một quan sát đổi thế nào?
- Kết luận N: X̄ tập trung quanh μ với SE = σ/√n và tiến dần về Chuẩn khi n đủ lớn.
- Đề mới ở S: Dữ liệu giả lập: thời lượng một phiên dùng ứng dụng có độ lệch chuẩn tổng thể σ = 40 giây; các phiên được lấy ngẫu nhiên, độc lập. Cần thiết kế mẫu sao cho SE(X̄) = 2 giây.
- Đáp án (lấy từ mã, có test riêng): Cỡ mẫu cần thiết = 400; SE khi n = 256 = 2.5; Tăng n làm giảm đại lượng nào? = Sai số chuẩn của trung bình mẫu; n lớn có làm dữ liệu gốc trở thành phân phối Chuẩn không? = Không

### 5.4 · Phân phối hiệu hai trung bình (độc lập vs ghép cặp)
- ID/URL: ch05-difference · #curriculum/5/lens/ch05-difference/L
- Mục tiêu: Phân biệt hai mẫu độc lập với mẫu ghép cặp và tính SE(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂).
- Quyết định ở L: Đổi sang hiệu “trước − sau”, kết quả nào đúng?
- Dữ liệu: Cùng 4 thiết bị giả lập, thời gian (giây) trước cập nhật: 12, 10, 14, 11; sau cập nhật: 10, 9, 12, 11. Hiệu “sau − trước” trung bình là −1,25 giây, sai số chuẩn khoảng 0,479 giây.
- Hình và cách đọc: bảng “Thiết bị / Sau − trước”; thao tác “Đảo chiều lấy hiệu”.
- Ngộ nhận 1: Cả hai đổi dấu → phản ví dụ/gợi ý: Sai số chuẩn đo độ phân tán nên không bao giờ âm.
- Ngộ nhận 2: Trung bình giữ −1,25, sai số chuẩn đổi → phản ví dụ/gợi ý: Từng hiệu đổi dấu thì trung bình của chúng cũng đổi dấu.
- Hỗ trợ khi chưa biết: Đây là cùng bốn thiết bị, nên lấy hiệu trên từng thiết bị.
- Thao tác E: Cho thời gian sau của thiết bị 4 giảm từ 11 s xuống 9 s (tức D₄ từ 0 thành −2 s, đồng đều với các máy kia). D̄, s_D và SE(D̄) đổi thế nào?
- Kết luận N: Độc lập: cộng phương sai SE = √(s₁²/n₁ + s₂²/n₂); Ghép cặp: trừ trước rồi tính trên D.
- Đề mới ở S: Dữ liệu giả lập: 5 người (mã 1–5) làm việc trước và sau khi đổi công cụ, thời gian (phút). Trước: 20; 25; 22; 30; 28. Sau (cùng thứ tự): 18; 22; 21; 25; 24. D = sau − trước.
- Đáp án (lấy từ mã, có test riêng): Thiết kế = Ghép cặp; Trung bình D = -3; s² của D = 2.5; SE của D trung bình = 0.7071067811865476; Nếu mất mã người và thứ tự, còn ghép cặp được không? = Không: thiếu thông tin ghép cặp

### 5.5 · Phân phối mẫu của phương sai S² và phân phối Chi bình phương χ²
- ID/URL: ch05-chi-square · #curriculum/5/lens/ch05-chi-square/L
- Mục tiêu: Tính thống kê (n−1)S²/σ² ~ χ²(n−1) dưới giả định tổng thể chuẩn và nhận biết bậc tự do df = n − 1.
- Quyết định ở L: Khi đã biết 9 độ lệch, độ lệch thứ 10 thế nào?
- Dữ liệu: Lấy 10 phép đo độc lập từ tổng thể giả định chuẩn. Bạn tính trung bình từ chính 10 số đó, rồi ghi độ lệch của từng số so với trung bình.
- Hình và cách đọc: bảng “Ví dụ nhỏ: ba số 2, 4, 6 / Độ lệch so với 4”; thao tác “Khóa tổng độ lệch bằng 0”.
- Ngộ nhận 1: Vẫn có thể là bất kỳ số nào → phản ví dụ/gợi ý: Trung bình được tính từ chính mẫu nên các độ lệch bị ràng buộc với nhau.
- Ngộ nhận 2: Chắc chắn bằng 0 → phản ví dụ/gợi ý: Tổng cả mười độ lệch bằng 0, không phải riêng độ lệch cuối.
- Hỗ trợ khi chưa biết: Độ lệch bằng số đo trừ trung bình mẫu.
- Thao tác E: Tăng phương sai mẫu s² từ 4 lên 6 (giữ cỡ mẫu n = 10 và mốc σ₀² = 3). Thống kê χ², bậc tự do df và trung bình của phân phối χ² đổi thế nào?
- Kết luận N: χ² = (n − 1)S²/σ² > 0, lệch phải, kỳ vọng bằng bậc tự do df = n − 1.
- Đề mới ở S: Dữ liệu giả lập: năm số đo 4; 6; 8; 10; 12, giá trị đối chiếu σ₀² = 4.
- Đáp án (lấy từ mã, có test riêng): s² = 10; Bậc tự do = 4; Thống kê χ² = 10; Nếu tổng thể lệch mạnh, không chuẩn thì sao? = Không dùng kết luận χ² chính xác

### 6.1 · Ước lượng điểm và bất định lấy mẫu
- ID/URL: ch06-point-estimate · #curriculum/6/lens/ch06-point-estimate/L
- Mục tiêu: Phân biệt tham số cố định θ với ước lượng ngẫu nhiên T(X) và giải thích vì sao cần báo cáo khoảng tin cậy thay vì chỉ 1 con số.
- Quyết định ở L: Với 100 câu mới cùng loại, phát biểu nào hợp lý?
- Dữ liệu: Bộ kiểm thử giả lập gồm 100 câu độc lập, mô hình trả lời đúng 80. Đội dùng 80% để ước lượng khả năng trả lời đúng.
- Hình và cách đọc: bảng “Bộ câu / Số câu đúng”; thao tác “Xem năm bộ mô phỏng (giả sử khả năng đúng 0,8)”.
- Ngộ nhận 1: Chắc chắn đúng 80 câu → phản ví dụ/gợi ý: Ước lượng không phải lời hứa về mẫu tiếp theo.
- Ngộ nhận 2: Khả năng đúng thật chắc chắn là 80% → phản ví dụ/gợi ý: Con số 80% đến từ một mẫu, khả năng thật chưa được biết chính xác.
- Hỗ trợ khi chưa biết: Ước lượng điểm là một con số đoán tốt nhất từ mẫu đang có.
- Thao tác E: Tăng cỡ bộ test n gấp 4 lần từ 100 lên 400 (giữ p = 0,8). Giá trị p̂ = 0,8, SE(p̂) ở n đang chọn và SE ở n = 1000 đổi thế nào?
- Kết luận N: Ước lượng điểm thay đổi theo mẫu; luôn báo cáo kèm SE và cỡ mẫu n.
- Đề mới ở S: Dữ liệu giả lập: khảo sát A: σ = 12, n = 144. Khảo sát B: tổng thể khác, σ = 6, n = 25. Cả hai lấy mẫu ngẫu nhiên độc lập. Riêng B có 45/60 phản hồi "đạt" ở một câu hỏi phụ.
- Đáp án (lấy từ mã, có test riêng): SE của A = 1; SE của B = 1.2; Trung bình mẫu nào bất định ít hơn? = A; Ước lượng điểm p̂ của câu hỏi phụ = 0.75; Tăng n có tự chữa được cách chọn mẫu bị chệch? = Không

### 6.2 · Khoảng tin cậy cho trung bình μ (chọn Z vs Student t) & 16 gói cà phê
- ID/URL: ch06-mean-ci · #curriculum/6/lens/ch06-mean-ci/L
- Mục tiêu: Chọn đúng Student t (df = n−1) khi chưa biết σ, tính CI 95% trên ds-quality và diễn giải đúng nghĩa tần suất lặp.
- Quyết định ở L: Giữ nguyên mẫu, tăng độ tin cậy từ 95% lên 99% thì khoảng thế nào?
- Dữ liệu: Cân 16 gói cà phê (giả lập): trung bình 250,5 g, độ lệch chuẩn mẫu 4 g; các gói độc lập, khối lượng gần phân phối chuẩn. Bạn lập khoảng tin cậy hai phía cho khối lượng trung bình.
- Hình và cách đọc: bảng “Mức tin cậy / Khoảng (g)”; thao tác “So ba mức tin cậy”.
- Ngộ nhận 1: Hẹp lại → phản ví dụ/gợi ý: Khoảng hẹp hơn bắt trúng giá trị thật ít thường xuyên hơn.
- Ngộ nhận 2: Không đổi, vì mẫu không đổi → phản ví dụ/gợi ý: Mẫu không đổi nhưng yêu cầu về độ chắc chắn đã đổi.
- Hỗ trợ khi chưa biết: Độ tin cậy nói về phương pháp: lặp nhiều lần thì bao nhiêu phần khoảng chứa giá trị thật.
- Thao tác E: Tăng cỡ mẫu n từ 16 lên 64 gói (giữ x̄ = 250,5 g và s = 4 g). SE, hệ số t*, cận dưới và cận trên của KTC 95% đổi thế nào?
- Kết luận N: Chưa biết σ → dùng Student t(n−1); 95% là độ tin cậy của quy trình tạo khoảng.
- Đề mới ở S: Dữ liệu giả lập: biết σ = 15 từ lịch sử dài hạn; n = 36, x̄ = 310. Cho z₀,₉₇₅ = 1,96; z₀,₉₉₅ = 2,576; t₀,₉₇₅(35) = 2,030.
- Đáp án (lấy từ mã, có test riêng): Cận dưới 95% = 305.1; Cận trên 95% = 314.9; Biên sai số ở mức 99% = 6.44; Ý nghĩa của "tin cậy 95%" = Quy trình lặp lại cho khoảng chứa μ khoảng 95% số lần

### 6.3 · Khoảng tin cậy cho tỷ lệ tổng thể p
- ID/URL: ch06-proportion-ci · #curriculum/6/lens/ch06-proportion-ci/L
- Mục tiêu: Tính KTC Wald cho tỷ lệ p̂ ± z*√(p̂(1−p̂)/n) và nhận diện điều kiện xấp xỉ chuẩn khi x quá nhỏ hoặc gần biên 0/1.
- Quyết định ở L: Nếu với 100 ảnh mô hình cũng đúng 80%, khoảng tin cậy 95% (cùng phương pháp) so với khi có 10 ảnh sẽ thế nào?
- Dữ liệu: Mô hình đúng 8 trong 10 ảnh độc lập của một miền hiếm (giả lập). Đội đang cân nhắc lấy thêm ảnh để có 100 ảnh.
- Hình và cách đọc: bảng “Số ảnh / Tỷ lệ đúng / Khoảng Wilson 95%”; thao tác “Thêm trường hợp 100 ảnh”.
- Ngộ nhận 1: Giống hệt, vì cùng 80% → phản ví dụ/gợi ý: Độ rộng phụ thuộc cả số ảnh, không chỉ tỷ lệ.
- Ngộ nhận 2: Rộng hơn, vì có nhiều ảnh sai hơn → phản ví dụ/gợi ý: Số ảnh sai tăng nhưng tổng số ảnh cũng tăng.
- Hỗ trợ khi chưa biết: Khoảng tin cậy cho biết dữ liệu còn để ngỏ tỷ lệ thật trong phạm vi nào.
- Thao tác E: Kéo tỷ lệ đúng quan sát từ 80% lên sát biên 100% (10/10 đúng, n = 10). p̂, cận dưới Wilson, cận trên Wilson và cận trên Wald đổi ra sao?
- Kết luận N: Kiểm tra x ≥ 5 và n−x ≥ 5 trước khi dùng Wald; mẫu nhỏ/biên dùng Wilson.
- Đề mới ở S: Dữ liệu giả lập: 0 lỗi trong 25 lần thử. Cần khoảng 95% (z = 1,96).
- Đáp án (lấy từ mã, có test riêng): p̂ = 0; Phương pháp phù hợp = Wilson; Cận trên của khoảng tin cậy theo phương pháp phù hợp = 0.13319649395317873; Có thể kết luận tỷ lệ lỗi thật bằng 0? = Không

### 6.4 · Khoảng tin cậy cho hiệu hai trung bình và hiệu hai tỷ lệ
- ID/URL: ch06-difference-ci · #curriculum/6/lens/ch06-difference-ci/L
- Mục tiêu: Tính KTC cho (p₂ − p₁) bằng SE không gộp (unpooled) và giải thích ý nghĩa khi KTC hiệu chứa số 0.
- Quyết định ở L: Khoảng cho hiệu “mới − cũ” là khoảng nào?
- Dữ liệu: Độ trễ hai phiên bản (giả lập, hai mẫu độc lập mỗi bên 25). Khoảng tin cậy 95% cho hiệu trung bình “cũ − mới” là khoảng từ 0,12 đến 0,68 giây.
- Hình và cách đọc: bảng “Hiệu / Khoảng 95% (giây)”; thao tác “Lật trục qua số 0”.
- Ngộ nhận 1: Từ 0,12 đến 0,68 giây, giữ nguyên → phản ví dụ/gợi ý: Đảo chiều trừ làm hiệu đổi dấu.
- Ngộ nhận 2: Từ −0,12 đến −0,68 giây → phản ví dụ/gợi ý: Đầu dưới của khoảng phải là số nhỏ hơn.
- Hỗ trợ khi chưa biết: Hiệu dương nghĩa là số đứng trước lớn hơn.
- Thao tác E: Tăng trung bình bản mới từ 2,6 s lên 3,4 s (chậm hơn bản cũ 3,0 s; giữ n = 25, SD = 0,5 s). Hiệu (cũ − mới), SE, cận dưới và cận trên đổi thế nào?
- Kết luận N: KTC hiệu không chứa 0 ⇒ khác biệt có ý nghĩa thống kê; độ lớn của Δ cho biết có đáng làm không; độ rộng cho biết ước lượng chính xác đến đâu.
- Đề mới ở S: Dữ liệu giả lập: hai mẫu độc lập lớn. Nhóm 1: x̄ = 50, s = 8, n = 64. Nhóm 2: x̄ = 47, s = 6, n = 36. Khoảng riêng của từng nhóm là [48,04; 51,96] và [45,04; 48,96]. Dùng z = 1,96.
- Đáp án (lấy từ mã, có test riêng): SE của hiệu = 1.4142135623730951; Cận dưới của hiệu (nhóm 1 − nhóm 2) = 0.22814141774873375; Cận trên của hiệu = 5.771858582251266; Hai khoảng riêng chồng nhau, nên kết luận thế nào? = Phải xét khoảng của hiệu, khoảng này không chứa 0

### 6.5 · Xác định cỡ mẫu tối thiểu n theo sai số biên e
- ID/URL: ch06-sample-size · #curriculum/6/lens/ch06-sample-size/L
- Mục tiêu: Tính cỡ mẫu n = ceil((z*σ/e)²) cho trung bình và n = ceil(z*²p(1−p)/e²) cho tỷ lệ (dùng p = 0,5 khi chưa có ước lượng sơ bộ).
- Quyết định ở L: Muốn sai số biên còn 1,5 điểm phần trăm, cần số người gấp khoảng mấy lần?
- Dữ liệu: Ước lượng một tỷ lệ, độ tin cậy 95%, chưa biết tỷ lệ thật (lấy 0,5 để an toàn). Sai số biên 3 điểm phần trăm cần ít nhất 1.068 người.
- Hình và cách đọc: bảng “Sai số biên (điểm %) / Số người tối thiểu”; thao tác “Sai số biên mục tiêu (điểm %)”.
- Ngộ nhận 1: Khoảng 2 lần → phản ví dụ/gợi ý: Sai số không giảm tỷ lệ thẳng với số người.
- Ngộ nhận 2: Khoảng 16 lần → phản ví dụ/gợi ý: 16 lần sẽ làm sai số còn một phần tư.
- Hỗ trợ khi chưa biết: Sai số biên tỷ lệ với một chia cho căn bậc hai của số người.
- Thao tác E: Siết sai số biên mục tiêu E giảm một nửa từ 3 điểm % xuống 1,5 điểm % (giữ p = 0,5). Giá trị trước làm tròn và cỡ mẫu tối thiểu n đổi thế nào?
- Kết luận N: Muốn giảm sai số biên e đi 2 lần phải tăng cỡ mẫu n lên 4 lần; luôn làm tròn lên ⌈n⌉.
- Đề mới ở S: Dữ liệu giả lập: khảo sát tỷ lệ, mỗi phiếu tốn 15 nghìn đồng, e = 0,05, z = 1,96. Nghiên cứu cũ gợi ý p ≈ 0,2.
- Đáp án (lấy từ mã, có test riêng): n khi dùng p = 0,2 = 246; Chi phí tương ứng (nghìn) = 3690; n khi không tin số cũ = 385; Chi phí tương ứng (nghìn) = 5775; Giảm e một nửa thì n xấp xỉ = Gấp 4

### 7.1 · Logic kiểm định H₀/H₁, sai lầm loại I/II và ý nghĩa của p-value
- ID/URL: ch07-hypothesis-logic · #curriculum/7/lens/ch07-hypothesis-logic/L
- Mục tiêu: Thiết lập đúng cặp giả thuyết H₀/H₁ trước khi xem dữ liệu, phân biệt sai lầm loại I (α), loại II (β) và diễn giải đúng p-value.
- Quyết định ở L: Hai nhóm kết luận thế nào?
- Dữ liệu: Thử bản web mới. H₀: bản mới không cải thiện; H₁: bản mới cải thiện. p-value đo được khoảng 0,067 (p-value là xác suất thấy kết quả mạnh cỡ này trở lên nếu H₀ đúng). Trước khi xem dữ liệu, nhóm 1 chọn ngưỡng 10%, nhóm 2 chọn 5%.
- Hình và cách đọc: bảng “Nhóm / Ngưỡng chọn trước / p-value”; thao tác “So p-value với từng ngưỡng”.
- Ngộ nhận 1: Cả hai bác bỏ H₀ vì kết quả nghiêng về bản mới → phản ví dụ/gợi ý: Quyết định dựa vào so p-value với ngưỡng đã định.
- Ngộ nhận 2: Nhóm 2 chứng minh được H₀ đúng → phản ví dụ/gợi ý: Không bác bỏ chỉ nghĩa là bằng chứng chưa đủ.
- Hỗ trợ khi chưa biết: Ngưỡng là mức rủi ro bác bỏ nhầm mà nhóm chấp nhận, chọn trước khi xem dữ liệu.
- Thao tác E: Kéo thống kê z quan sát tăng từ 1,5 lên 2,0 (giữ α = 0,05 cố định). p-value (phía phải) và ngưỡng z tới hạn đổi thế nào?
- Kết luận N: p-value là P(dữ liệu cực đoan ≥ quan sát \| H₀ đúng), KHÔNG phải P(H₀ đúng).
- Đề mới ở S: Dữ liệu giả lập: tung đồng xu 6 lần độc lập, H₀: p = 0,5, H₁: p > 0,5. Xét hai luật: R1 bác bỏ khi X = 6; R2 bác bỏ khi X ≥ 5.
- Đáp án (lấy từ mã, có test riêng): Xác suất sai lầm loại I của R1 = 0.015625; Xác suất sai lầm loại I của R2 = 0.109375; Luật giữ được α = 0,05 = R1; Lực kiểm định của R1 khi p thật = 0,8 = 0.2621440000000001; β của R1 khi p = 0,8 = 0.7378559999999998

### 7.2 · Kiểm định một trung bình (Z/t) & quyết định 16 gói cà phê
- ID/URL: ch07-one-mean · #curriculum/7/lens/ch07-one-mean/L
- Mục tiêu: Thực hiện đủ 5 bước kiểm định t một mẫu trên ds-quality và bài chuyển giao không bác bỏ H₀ (dây chuyền B).
- Quyết định ở L: Phía nào?
- Dữ liệu: Gói hàng công bố 250 g. Người mua chỉ lo trung bình thật thấp hơn 250 g. Trước khi cân, bạn phải chọn phía nào của trung bình mẫu sẽ làm bằng chứng chống lại công bố.
- Hình và cách đọc: bảng “Giả thuyết / Nội dung”; thao tác “Mở kết quả cân 16 gói”.
- Ngộ nhận 1: Trung bình mẫu cao hơn 250 g đáng kể → phản ví dụ/gợi ý: Gói nặng hơn không cho thấy người mua bị thiếu.
- Ngộ nhận 2: Lệch phía nào cũng được → phản ví dụ/gợi ý: Câu hỏi chỉ quan tâm một phía; chọn hai phía là trả lời câu hỏi khác.
- Hỗ trợ khi chưa biết: Giả thuyết đối là điều bạn đang nghi ngờ và muốn tìm bằng chứng.
- Thao tác E: Tăng cỡ mẫu n gấp 4 lần từ 16 lên 64 gói (giữ nguyên x̄ = 246 g và s = 8 g). t, df, p-value (trái) và giá trị tới hạn (âm) đổi ra sao?
- Kết luận N: t = (x̄ − μ₀)/(s/√n), df = n − 1; đối chiếu chiều H₁ trước khi đọc p-value.
- Đề mới ở S: Dữ liệu giả lập: biết σ = 6; n = 36, x̄ = 81,5. Kiểm định H₀: μ = 80, H₁: μ > 80, α = 0,05. Cho Φ(1,5) = 0,9332.
- Đáp án (lấy từ mã, có test riêng): Thống kê kiểm định = 1.5; p-value = 0.0668; Quyết định = Chưa bác bỏ H₀; Chênh lệch quan sát so với 80 = 1.5; Kết luận này có chứng minh μ = 80? = Không

### 7.3 · Kiểm định hai trung bình (độc lập vs ghép cặp)
- ID/URL: ch07-two-means · #curriculum/7/lens/ch07-two-means/L
- Mục tiêu: Chọn đúng kiểm định t ghép cặp trên hiệu Dᵢ = Xᵢ − Yᵢ vs kiểm định t hai mẫu độc lập (Welch/pooled).
- Quyết định ở L: Phân tích nào phù hợp?
- Dữ liệu: Phiên bản A được thử bởi 10 người, trung bình 12 giây. Phiên bản B được thử bởi 10 người KHÁC, trung bình 10 giây; độ lệch chuẩn mỗi nhóm 2 giây (giả lập).
- Hình và cách đọc: bảng “Nhóm / Số người / Trung bình / Độ lệch chuẩn”; thao tác “Xem sai số chuẩn của hiệu”.
- Ngộ nhận 1: Ghép người thứ 1 của A với người thứ 1 của B rồi lấy hiệu → phản ví dụ/gợi ý: Số thứ tự trong danh sách không nối hai con người khác nhau.
- Ngộ nhận 2: Ghép cặp được vì hai nhóm cùng 10 người → phản ví dụ/gợi ý: Cùng cỡ mẫu không tạo ra liên hệ giữa từng người.
- Hỗ trợ khi chưa biết: Ghép cặp dùng khi hai số đo cùng thuộc một người hoặc một đối tượng.
- Thao tác E: Tăng độ lệch chuẩn mỗi nhóm s từ 2 lên 4 s (giữ mức chênh 2 s và n = 10 mỗi nhóm). SE, t, df Welch và p-value hai phía đổi thế nào?
- Kết luận N: Cùng đối tượng trước–sau → t ghép cặp trên D; hai nhóm tách biệt → Welch t.
- Đề mới ở S: Dữ liệu giả lập: hai nhóm KHÁC NGƯỜI, tự chọn lớp học. Lớp 1: x̄ = 72, s = 10, n = 25. Lớp 2: x̄ = 66, s = 12, n = 36. Không giả định phương sai bằng nhau.
- Đáp án (lấy từ mã, có test riêng): Kiểm định phù hợp = t hai mẫu độc lập (Welch); SE của hiệu = 2.8284271247461903; t = 2.1213203435596424; Người học tự chọn lớp: kết luận được cách dạy GÂY RA chênh lệch? = Không

### 7.4 · Kiểm định một tỷ lệ tổng thể p
- ID/URL: ch07-one-proportion · #curriculum/7/lens/ch07-one-proportion/L
- Mục tiêu: Tính thống kê Z = (p̂ − p₀)/√(p₀(1−p₀)/n) dùng SE theo p₀ (giả thuyết H₀), không dùng p̂.
- Quyết định ở L: Khi tính sai số chuẩn của kiểm định, dùng tỷ lệ nào?
- Dữ liệu: 30 trong 200 yêu cầu độc lập bị lỗi (giả lập), tức 15%. Cam kết H₀: tỷ lệ lỗi không quá 10%; H₁: trên 10%. Bạn dùng kiểm định z.
- Hình và cách đọc: bảng “Đại lượng / Giá trị”; thao tác “Tính z theo mốc cam kết”.
- Ngộ nhận 1: 0,15 → phản ví dụ/gợi ý: 0,15 phù hợp khi ước lượng khoảng; kiểm định thì đang giả sử H₀ đúng.
- Ngộ nhận 2: 0,50 → phản ví dụ/gợi ý: 0,5 chỉ dùng khi lập cỡ mẫu mà chưa biết tỷ lệ.
- Hỗ trợ khi chưa biết: Kiểm định đặt câu hỏi: nếu H₀ đúng, dữ liệu này hiếm đến đâu.
- Thao tác E: Đặt giả thuyết gốc khắt khe hơn: nâng p₀ từ 0,10 lên 0,15 (giữ đúng 30/200 lỗi tức p̂ = 0,15). p̂, z, p-value (phải) và số lỗi kỳ vọng đổi ra sao?
- Kết luận N: Kiểm định tỷ lệ dùng SE₀ = √(p₀(1−p₀)/n) theo H₀, không dùng p̂.
- Đề mới ở S: Dữ liệu giả lập: chỉ có 8 lượt thử độc lập, 5 lượt thành công. Kiểm định H₀: p = 0,2, H₁: p > 0,2, α = 0,05.
- Đáp án (lấy từ mã, có test riêng): n·p₀ = 1.6; Phương pháp = Nhị thức chính xác; p-value theo phương pháp phù hợp = 0.0104064; Quyết định = Bác bỏ H₀

### 7.5 · Kiểm định hai tỷ lệ & Thực nghiệm A/B trực tuyến
- ID/URL: ch07-ab · #curriculum/7/lens/ch07-ab/L
- Mục tiêu: Tính Z gộp hai tỷ lệ cho A/B test (40/200 vs 54/200), phân biệt ý nghĩa thống kê với thực tiễn và nêu rủi ro peeking.
- Quyết định ở L: Câu mô tả nào chính xác?
- Dữ liệu: Thử nghiệm ngẫu nhiên (giả lập): bản A có 100/1000 người chuyển đổi, bản B có 130/1000.
- Hình và cách đọc: bảng “Bản / Số người / Chuyển đổi”; thao tác “So hai cách nói”.
- Ngộ nhận 1: Thêm 3 điểm phần trăm; tăng tương đối 3% → phản ví dụ/gợi ý: 3% của mức cũ 10% chỉ là 0,3 điểm phần trăm.
- Ngộ nhận 2: Thêm 30 điểm phần trăm; tăng tương đối 30% → phản ví dụ/gợi ý: 30 điểm phần trăm nghĩa là từ 10% lên 40%.
- Hỗ trợ khi chưa biết: Điểm phần trăm là hiệu của hai tỷ lệ. Tăng tương đối là hiệu đó chia cho mức cũ.
- Thao tác E: Tăng số chuyển đổi nhóm B từ 130 lên 150/1000 (giữ A ở 100/1000). Hiệu B − A, SE gộp, z và p-value hai phía đổi thế nào?
- Kết luận N: H₀: p₁ = p₂ → dùng p_pool cho Z-test; luôn đối chiếu cả p-value lẫn độ lớn Δ.
- Đề mới ở S: Dữ liệu giả lập: A/B ngẫu nhiên lớn: A 2.000/100.000, B 2.150/100.000. Nhóm chỉ triển khai nếu tỷ lệ tăng ít nhất 0,3 điểm phần trăm. α = 0,05, hai phía.
- Đáp án (lấy từ mã, có test riêng): Mức tăng tính bằng điểm phần trăm = 0.15; z gộp = 2.352991837355406; Đánh giá = Có ý nghĩa thống kê nhưng dưới ngưỡng thực tiễn; Xem p mỗi ngày và dừng ngay khi p < 0,05 (không hiệu chỉnh) sẽ = Làm tăng sai lầm loại I

### 8.1 · Biểu đồ phân tán (Scatter) và câu hỏi hồi quy
- ID/URL: ch08-scatter · #curriculum/8/lens/ch08-scatter/L
- Mục tiêu: Xác định biến giải thích x và biến phản hồi y, đọc xu hướng tuyến tính/ngoại lai trên scatter và phân biệt dự đoán với nhân quả.
- Quyết định ở L: Từ bốn điểm này, kết luận nào chắc chắn được?
- Dữ liệu: Đo giả lập theo số nhóm tải và độ trễ (giây): (1; 2), (2; 3), (3; 5), (4; 6). Hệ số tương quan khoảng 0,99.
- Hình và cách đọc: bảng “Nhóm tải / Độ trễ (s)”; thao tác “Thêm một lần đo lạ (5; 2)”.
- Ngộ nhận 1: Tăng một nhóm tải chắc chắn gây thêm một lượng trễ cố định → phản ví dụ/gợi ý: Đây là dữ liệu quan sát, chưa phải thí nghiệm kiểm soát.
- Ngộ nhận 2: 99% độ trễ là do tải gây ra → phản ví dụ/gợi ý: Hệ số tương quan không phải phần trăm nguyên nhân.
- Hỗ trợ khi chưa biết: Hai đại lượng cùng tăng chưa nói cái nào làm cái nào tăng.
- Thao tác E: Kéo độ trễ tại tải 4 từ 6 s lên 10 s (ba điểm đầu giữ nguyên). x̄, ȳ và hệ số tương quan r đổi thế nào?
- Kết luận N: Luôn vẽ Scatter trước khi tính r hay OLS — nhìn hình dạng, xu hướng, ngoại lai.
- Đề mới ở S: Dữ liệu giả lập: (1;4), (2;1), (3;0), (4;1), (5;4).
- Đáp án (lấy từ mã, có test riêng): Hệ số góc OLS = 0; Tung độ gốc = 2; Kết luận đúng = Có quan hệ rõ nhưng không tuyến tính

### 8.2 · Phương pháp bình phương tối thiểu (OLS) từ Giải tích đến công thức
- ID/URL: ch08-ols · #curriculum/8/lens/ch08-ols/L
- Mục tiêu: Hiểu nguồn gốc OLS (cực tiểu hóa SSE bằng đạo hàm) và tính tay chính xác b = S_{xy}/S_{xx}, a = ȳ − bx̄.
- Quyết định ở L: Đường nào có tổng bình phương sai số dọc nhỏ hơn?
- Dữ liệu: Ba điểm (x; y giây): (1; 2), (2; 4), (3; 5). Đường 1 dự đoán y = 2x. Đường 2 dự đoán y = 1 + 1,5x.
- Hình và cách đọc: bảng “x / y đo được / Đường 1: 2x / Đường 2: 1 + 1,5x”; thao tác “Hiện bình phương sai số”.
- Ngộ nhận 1: Đường 1 → phản ví dụ/gợi ý: Số điểm đi qua không phải tiêu chí; một lệch lớn bị phạt nặng khi bình phương.
- Ngộ nhận 2: Hai đường như nhau → phản ví dụ/gợi ý: Hãy cộng bình phương các khoảng lệch dọc của từng đường.
- Hỗ trợ khi chưa biết: Sai số dọc là y đo được trừ y dự đoán tại cùng x.
- Thao tác E: Nâng y tại x = 3 từ 5 s lên 8 s (hai điểm đầu (1,2) và (2,4) giữ nguyên). Hệ số góc b₁, hệ số chặn b₀ và SSE đổi thế nào?
- Kết luận N: OLS tối thiểu hóa SSE = Σ(yᵢ − ŷᵢ)²; nghiệm duy nhất khi S_{xx} > 0.
- Đề mới ở S: Dữ liệu giả lập: số giờ máy đã chạy x và độ chính xác còn lại y (đơn vị tùy ý): (1; 12), (2; 9), (3; 8), (4; 5), (5; 1). Fit đường OLS, dự đoán tại x = 4,5 và đánh giá có nên dùng đường này để dự đoán tại x = 10 không.
- Đáp án (lấy từ mã, có test riêng): Hệ số góc b = -2.6; Tung độ gốc a = 14.8; Dự đoán tại x = 4,5 = 3.1; SSE = 2.4; Dự đoán tại x = 10 bằng đường này = Không nên: ngoại suy ngoài miền dữ liệu

### 8.3 · Phân tích phần dư, phương sai s² (df = n − 2) và hệ số R²
- ID/URL: ch08-diagnostics · #curriculum/8/lens/ch08-diagnostics/L
- Mục tiêu: Tính s² = SSE/(n−2) và R² = 1 − SSE/SST, đồng thời nhận diện hạn chế của R² khi dữ liệu cong hoặc có ngoại lai.
- Quyết định ở L: Chỉ riêng tổng bằng 0 đã đủ để kết luận mô hình phù hợp chưa?
- Dữ liệu: Đường bình phương tối thiểu có hệ số chặn cho ba điểm (1; 2), (2; 4), (3; 5) là ŷ = 2/3 + 1,5x. Ba phần dư cộng lại đúng bằng 0.
- Hình và cách đọc: bảng “x / Phần dư”; thao tác “Đối chiếu với một ví dụ phần dư loe rộng (số khác)”.
- Ngộ nhận 1: Đủ, vì sai số đã triệt tiêu → phản ví dụ/gợi ý: Phần dư dương và âm bù nhau không nói gì về hình dạng của chúng.
- Ngộ nhận 2: Đủ, vì đường đã là khớp nhất → phản ví dụ/gợi ý: “Khớp nhất trong các đường thẳng” chưa chắc là đủ khớp.
- Hỗ trợ khi chưa biết: Phần dư là y đo được trừ y dự đoán.
- Thao tác E: Kéo y tại x = 3 từ 5 xuống còn 3 s (giữ (1,2) và (2,4)). SSE, R² và phương sai phần dư s² đổi thế nào?
- Kết luận N: Kiểm tra đồ thị phần dư (ngẫu nhiên quanh 0); s² chia (n − 2) vì ước lượng 2 tham số.
- Đề mới ở S: Dữ liệu giả lập: dữ liệu (1;1), (2;4), (3;9), (4;16), (5;25) được fit bằng đường thẳng.
- Đáp án (lấy từ mã, có test riêng): b = 6; a = -7; SSE = 14; R² = 0.9625668449197861; Phần dư 2; −1; −2; −1; 2 cho thấy = Dạng đường thẳng sai dù R² cao

### 8.4 · Tuyến tính hóa đường cong phi tuyến (log / hàm mũ / lũy thừa)
- ID/URL: ch08-transform · #curriculum/8/lens/ch08-transform/L
- Mục tiêu: Biến đổi mô hình hàm lũy thừa y = A·xᵇ và hàm mũ y = A·eᵇˣ về dạng tuyến tính bằng logarit kèm kiểm tra miền dương.
- Quyết định ở L: Quy luật nào đúng với bốn ngày này?
- Dữ liệu: Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 lần lượt là 100; 120; 144; 172,8.
- Hình và cách đọc: bảng “Ngày / Lượt”; thao tác “Đổi sang thang ln”.
- Ngộ nhận 1: Mỗi ngày tăng cùng một số lượt → phản ví dụ/gợi ý: Hãy trừ từng cặp ngày liền nhau.
- Ngộ nhận 2: Tăng ngẫu nhiên, không có quy luật → phản ví dụ/gợi ý: Hãy thử chia ngày sau cho ngày trước.
- Hỗ trợ khi chưa biết: So hai kiểu: lấy hiệu (cộng thêm bao nhiêu) và lấy thương (gấp mấy lần).
- Thao tác E: Tăng hệ số nhân mỗi ngày g từ 1,2 lên 1,4 (giữ xem tại ngày x = 2). Độ dốc của ln y, dự đoán ngày 2 và dự đoán ngày 4 đổi thế nào?
- Kết luận N: Biến đổi log tuyến tính hóa đường cong, rồi biến đổi ngược lại về đơn vị gốc.
- Đề mới ở S: Dữ liệu giả lập: fit được ln ŷ = 0,5 + 0,2t. Cho e^(0,2) ≈ 1,2214; e^(0,5) ≈ 1,6487; e^(1,5) ≈ 4,4817.
- Đáp án (lấy từ mã, có test riêng): ŷ tại t = 5 (thang gốc) = 4.4817; Hệ số A trong y = A·e^(bt) = 1.6487; Mức tăng tương đối mỗi đơn vị t = 0.2214; Nếu có quan sát y = 0 thì = Không lấy ln được, phải xem lại mô hình

### 8.5 · Suy luận (KTC & Kiểm định) cho hệ số góc β₁
- ID/URL: ch08-coefficient-inference · #curriculum/8/lens/ch08-coefficient-inference/L
- Mục tiêu: Tính SE(b) = s/√S_{xx}, kiểm định H₀: β₁ = 0 với Student t (df = n − 2) và dựng KTC cho β₁.
- Quyết định ở L: Ở mức ý nghĩa 5% (kiểm định hai phía tương ứng), kết luận nào đúng?
- Dữ liệu: Dữ liệu giả lập x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5. Độ dốc ước lượng 0,6 và khoảng tin cậy 95% cho độ dốc là khoảng từ −0,30 đến 1,50.
- Hình và cách đọc: bảng “Đại lượng / Giá trị”; thao tác “Đánh dấu số 0 trên trục hệ số”.
- Ngộ nhận 1: Chắc chắn có liên hệ vì 0,6 lớn hơn 0 → phản ví dụ/gợi ý: Ước lượng từ 5 điểm còn dao động mạnh.
- Ngộ nhận 2: Đã chứng minh độ dốc bằng 0 → phản ví dụ/gợi ý: Khoảng cũng chứa 0,6 và 1,2; chứa 0 không chứng minh bằng 0.
- Hỗ trợ khi chưa biết: Khoảng tin cậy liệt kê các giá trị độ dốc còn phù hợp với dữ liệu.
- Thao tác E: Kéo điểm cuối tại x = 5 từ y = 5 xuống y = 3 (giữ 4 điểm đầu). b₁, SE(b₁), t và p-value hai phía đổi thế nào?
- Kết luận N: t = b₁ / SE(b₁) theo t(n − 2); KTC cho β₁ không chứa 0 ⇔ bác bỏ H₀: β₁ = 0.
- Đề mới ở S: Dữ liệu giả lập: nghiên cứu quan sát n = 6 cho b = 0,4, SE(b) = 0,25. Cho t₀,₉₇₅(4) = 2,776; t₀,₉₇₅(5) = 2,571.
- Đáp án (lấy từ mã, có test riêng): t = 1.6; Cận dưới KTC 95% = -0.294; Cận trên KTC 95% = 1.094; Kết luận ở α = 0,05 = Chưa đủ bằng chứng β₁ ≠ 0; Nếu β₁ có ý nghĩa, có kết luận được x GÂY RA y? = Không

### 8.6 · Khoảng tin cậy trung bình (CI) vs Khoảng dự đoán cá thể (PI)
- ID/URL: ch08-intervals · #curriculum/8/lens/ch08-intervals/L
- Mục tiêu: Phân biệt công thức và độ rộng của CI cho E(Y\|x₀) với PI cho một quan sát mới Y₀ (thêm số hạng +1 dưới căn).
- Quyết định ở L: Khoảng nào rộng hơn?
- Dữ liệu: Đường khớp ŷ = 2,2 + 0,6x từ 5 điểm (giả lập), phần dư có phương sai dương. Tại x = 3, bạn cần hai khoảng 95%: cho giá trị TRUNG BÌNH của mọi trường hợp x = 3, và cho MỘT trường hợp mới có x = 3.
- Hình và cách đọc: bảng “Tại x = 3 / Giá trị”; thao tác “Bật hai dải”.
- Ngộ nhận 1: Khoảng cho giá trị trung bình → phản ví dụ/gợi ý: Trung bình bù trừ dao động riêng nên ổn định hơn.
- Ngộ nhận 2: Hai khoảng bằng nhau → phản ví dụ/gợi ý: Cùng tâm ŷ = 4 nhưng nguồn bất định khác nhau.
- Hỗ trợ khi chưa biết: Phân biệt: đoán mức trung bình của một nhóm, và đoán đúng một cá thể.
- Thao tác E: Dịch điểm cần dự đoán x₀ từ tâm x̄ = 3 ra sát rìa x₀ = 5 (trong miền [1; 5]). ŷ, SE trung bình, SE dự đoán và hai cận trên đổi thế nào?
- Kết luận N: PI cho 1 cá thể luôn rộng hơn CI cho trung bình vì cộng thêm nhiễu cá thể (+1 trong căn).
- Đề mới ở S: Dữ liệu giả lập: đường hồi quy ŷ = 3 + 1,2x được khớp từ n = 10 quan sát có x̄ = 5, Sxx = 40, s = 2, với x nằm trong [1; 9]; dùng t₀,₉₇₅(8) = 2,306. Khách cần khoảng cho MỘT lô mới tại x = 5; người khác muốn dự đoán tại x = 20.
- Đáp án (lấy từ mã, có test riêng): Khoảng cần dùng cho một lô mới = Khoảng dự đoán (PI); Nửa độ rộng CI tại x = 5 = 1.4584424568696566; Nửa độ rộng PI tại x = 5 = 4.837106407760739; Dự đoán tại x = 20 = Là ngoại suy, không đáng tin
