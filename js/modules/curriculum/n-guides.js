// V10.1 — "Hiểu gì / Dùng thế nào" riêng cho hai ví dụ mẫu và bài cùng làm của từng bài,
// cùng điểm sửa lỗi r = [ví dụ mẫu (1..2), bước] khi trả lời sai bài cùng làm. Câu của bài cùng làm không nêu đáp án.
export default {
  '1.1': { r: [2, 2], g: [
    ['Bốn kết quả đồng khả năng nên đếm cột được', 'Tô đúng cột thuộc biến cố rồi cộng xác suất, không đếm số giá trị “số mặt ngửa”'],
    ['Lá ở hai nhánh có xác suất khác nhau', 'Cộng xác suất từng lá thuộc C; đừng lấy số lá chia cho 8'],
    ['Đường đi quyết định xác suất của lá', 'Chọn các lá thỏa cả hai yêu cầu, rồi nhân dọc từng đường']] },
  '1.2': { r: [2, 2], g: [
    ['Giao là cột có cả hai nhãn, hợp là cột có ít nhất một', 'Lấy các cột trống để đọc phần bù của hợp'],
    ['Ô chung đã nằm trong cả hai tổng Python và SQL', 'Trừ ô chung một lần, rồi lấy 200 trừ hợp để được nhóm không dùng gì'],
    ['“Không cả hai cùng lúc” chỉ loại đúng một ô', 'Tìm ô “cả hai” trên bảng trước, rồi mô tả ba ô còn lại']] },
  '1.3': { r: [2, 0], g: [
    ['Phân vai thì đổi chỗ tạo kết quả mới, lập đội thì không', 'Hỏi “đổi chỗ có khác không” trước khi chọn A hay C'],
    ['Được lặp thì ô sau không bớt lựa chọn; bỏ thứ tự thì chỉ đếm mỗi loại mấy cái', 'Hỏi đủ hai câu “thứ tự?” và “được lặp?” trước khi chọn công thức'],
    ['Mỗi vị trí là một lần chọn riêng, được lặp', 'Đếm số lựa chọn của từng ô rồi mới quyết định phép tính']] },
  '1.4': { r: [2, 1], g: [
    ['Hằng số c bị ép bởi điều kiện tổng bằng 1', 'Cộng mọi trọng số, đặt bằng 1, rồi kiểm tra từng xác suất nằm trong [0; 1]'],
    ['Cột cao là trọng số lớn, chưa phải xác suất', 'Chia cho tổng trọng số trước khi cộng các trạng thái cần cảnh báo'],
    ['Mặt chẵn nặng hơn mặt lẻ nên không thể đếm mặt', 'Tính tổng trọng số cả sáu cột, rồi gom các cột chẵn']] },
  '1.5': { r: [2, 3], g: [
    ['Ô “đỗ cả hai” nằm trong cả hàng đỗ Toán lẫn cột đỗ Anh', 'Trừ ô chung một lần để được “ít nhất một môn”'],
    ['Thanh “A hoặc B” ngắn hơn tổng A và B đúng bằng phần chung', 'Lấy 1 trừ thanh hợp để được tỷ lệ gói tin an toàn'],
    ['“Không A và không B” là phần nằm ngoài hợp', 'Tìm hợp từ ba thanh trước, rồi mới lấy phần bù']] },
  '1.6': { r: [1, 1], g: [
    ['Cùng ô 120 nhưng hai câu hỏi dùng hai mẫu số 150 và 200', 'Gạch dưới nhóm đã biết trong câu hỏi, đó là mẫu số'],
    ['Biết khởi hành đúng hay trễ thì xác suất đến đúng giờ đổi hẳn', 'So hai hàng để thấy B phụ thuộc A'],
    ['Điều kiện “đã gắn tag” chỉ giữ lại một hàng', 'Chọn hàng đó, lấy mẫu số là tổng hàng']] },
  '1.7': { r: [1, 1], g: [
    ['Độc lập cho phép nhân hai xác suất biên', 'Trước khi nhân, kiểm tra hai máy có chung nguồn điện hay rack không'],
    ['Không hoàn lại làm mẫu số lần hai giảm từ 10 xuống 9', 'So hai nhánh để biết quy trình lấy mẫu nào đang được mô tả'],
    ['Độc lập là so P(A∩B) với tích P(A)·P(B)', 'Tính tích từ hai cột đầu rồi đặt cạnh cột thứ ba']] },
  '1.8': { r: [2, 2], g: [
    ['Mỗi nhánh góp bằng tỷ trọng nhân tỷ lệ của nhánh', 'Cộng các lá “cảnh báo”; chia một lá cho tổng để hỏi ngược nguồn'],
    ['Tỷ lệ chung nghiêng về dây A vì A sản xuất nhiều hơn', 'Đổi tỷ trọng trong đầu: dây B tăng thì tỷ lệ chung tiến về 5%'],
    ['Hai dây chuyền phân hoạch toàn bộ sản lượng', 'Tính đóng góp từng nhánh trước khi cộng']] },
  '2.1': { r: [1, 2], g: [
    ['Lỗi hiếm nên báo nhầm áp đảo báo đúng trong nhóm bị gắn cờ', 'Đọc cột “gắn cờ”: tỷ lệ rác thật trong cột là độ chính xác'],
    ['Cùng một bộ lọc, đổi tỷ lệ rác nền thì độ chính xác đổi', 'Hỏi tỷ lệ nền của dữ liệu thật trước khi tin độ chính xác công bố'],
    ['Cột “cảnh báo” quyết định mẫu số của Bayes', 'Tính tổng cột đó và kiểm tra nó có dương không']] },
  '2.2': { r: [2, 2], g: [
    ['Tổng các cột PMF phải bằng 1 nên k bị xác định', 'Dùng phần bù: lấy 1 trừ cột x = 0'],
    ['CDF là tổng dồn của PMF từ trái sang', 'Đọc P(X ≤ k) từ hàng F, đọc P(X = k) từ hàng p'],
    ['F tại số không nguyên bằng F tại mốc nguyên ngay trước', 'Đánh dấu các cột nằm không vượt quá ngưỡng rồi cộng']] },
  '2.3': { r: [2, 1], g: [
    ['Xác suất là diện tích: độ rộng nhân mật độ', 'Đổi hai cận và so độ dài khoảng với độ dài cả đoạn'],
    ['Một điểm đơn lẻ có độ rộng 0 nên diện tích 0', 'Với biến liên tục, chỉ hỏi xác suất của một khoảng'],
    ['Hằng số c chọn sao cho toàn bộ diện tích bằng 1', 'Tích phân cả đường cong trên [0; 1] rồi giải c']] },
  '2.4': { r: [1, 1], g: [
    ['Mật độ biên là tích phân theo biến bị khử', 'Vẽ lát cắt: giữ x cố định rồi xem y chạy từ đâu tới đâu'],
    ['Ô thật 0,15 lệch tích hai biên 0,105', 'So một ô với tích hàng–cột; lệch một ô là đủ kết luận phụ thuộc'],
    ['Miền tam giác quyết định cận của y theo x', 'Đọc cận trên hình trước khi viết tích phân']] },
  '2.5': { r: [1, 1], g: [
    ['Độc lập phải đúng ở mọi ô, không chỉ một ô', 'Nhân biên hàng với biên cột cho từng ô rồi đối chiếu'],
    ['Điều kiện X = 1 chỉ giữ một hàng và chuẩn hóa lại hàng đó', 'Chia mỗi ô trong hàng cho tổng hàng, kiểm tra tổng bằng 1'],
    ['Kết luận độc lập dựa trên biên tính từ bảng', 'Cộng hàng và cột trước, rồi mới so tích']] },
  '3.1': { r: [1, 1], g: [
    ['Mỗi thanh là một phần p × giá trị của trung bình', 'Cộng các thanh để ra ngân sách dài hạn cho một tác vụ'],
    ['Phí thu trừ chi phí kỳ vọng là lãi trung bình, không phải lãi từng đơn', 'Dùng để định giá khi số đơn lớn; xét riêng rủi ro dồn cục'],
    ['Kỳ vọng là tổng giá trị nhân xác suất', 'Lập thêm một hàng tích x·p rồi cộng']] },
  '3.2': { r: [2, 2], g: [
    ['E(X²) 34 lớn hơn (E X)² 25, phần chênh là phương sai', 'Tính E(X²) theo cột rồi trừ bình phương trung bình'],
    ['Khối lượng dồn ở 0, hai đầu ±2 tạo ra độ tản', 'So hai nguồn cùng trung bình bằng độ lệch chuẩn'],
    ['Độ tản đến từ khoảng cách mỗi giá trị tới E(X) = 1', 'Bình phương độ lệch từng cột, nhân xác suất, rồi cộng']] },
  '3.3': { r: [2, 2], g: [
    ['Độ lệch chuẩn tổng 5 ms nhỏ hơn 3 + 4', 'Khi hai khâu độc lập, cộng phương sai rồi mới lấy căn'],
    ['Cộng hằng số dời tâm, nhân hệ số kéo giãn độ tản', 'Đổi đơn vị: trung bình dùng cả công thức, SD chỉ dùng hệ số'],
    ['Phương sai không nhận hằng số cộng', 'Xác định hệ số nhân trước, bình phương nó']] },
  '3.4': { r: [2, 1], g: [
    ['Cov dương: khi X = 1 thì Y = 1 xảy ra nhiều hơn mức độc lập', 'So E(XY) với E(X)·E(Y)'],
    ['Cov nhỏ về số vẫn có thể là tương quan vừa', 'Chia Cov cho tích hai SD trước khi so độ mạnh'],
    ['ρ không có đơn vị và nằm trong [−1; 1]', 'Lấy căn hai phương sai để có SD rồi chia']] },
  '4.1': { r: [2, 1], g: [
    ['Ba cột k ≥ 1 gộp lại bằng phần bù của cột 0', 'Gặp “ít nhất một” thì tính cột 0 rồi lấy 1 trừ'],
    ['Cột cao nhất ở k = 1, gần kỳ vọng n·p', 'Đọc đúng cột cho “đúng k”, cộng nhiều cột cho “ít nhất” hay “tối đa”'],
    ['p = 0,5 làm phân phối đối xứng', 'Đếm số cách chọn vị trí của các lần thành công rồi nhân xác suất']] },
  '4.2': { r: [2, 0], g: [
    ['“Ít nhất một” là phần bù của “không có chiếc lỗi nào”', 'Tính một cột P(X = 0) thay vì cộng nhiều cột'],
    ['Tử số là tích hai cách chọn, mẫu số là mọi mẫu', 'Đổi K hoặc n rồi kiểm tra k còn nằm trong giá trị khả dĩ không'],
    ['Trung bình số lỗi tỷ lệ với phần lỗi trong kho', 'Xác định n, K, N từ đề rồi chọn công thức kỳ vọng']] },
  '4.3': { r: [2, 1], g: [
    ['Ngưỡng top 5% là điểm cắt để đuôi phải còn 0,05', 'Bài ngược: từ diện tích tìm z, rồi x = μ + zσ'],
    ['z = 1,5 nghĩa là cao hơn trung bình 1,5 độ lệch chuẩn', 'Đọc diện tích trái là thứ hạng, diện tích phải là tỷ lệ vượt'],
    ['Chuẩn hóa đổi gram thành số độ lệch chuẩn', 'Đọc μ và σ trên trục trước, chú ý σ không phải σ²']] },
  '4.4': { r: [2, 0], g: [
    ['Cơ chế lấy mẫu quyết định mô hình', 'Hỏi: kho hữu hạn không hoàn lại, hay các lần thử độc lập?'],
    ['Đếm số lượt và đo thời gian chờ là hai đại lượng khác nhau', 'Xác định biến đang đếm hay đang đo trước khi chọn phân phối'],
    ['Số lần thử cố định và độc lập là dấu hiệu cần kiểm', 'Đối chiếu từng giả định với ba ô của đề']] },
  '5.1': { r: [2, 2], g: [
    ['Thiết kế phân tầng giữ đúng tỷ trọng từng ca', 'Liệt kê tổng thể và khung mẫu trước khi nói về số liệu'],
    ['Lấy đều mỗi tầng thì phải nhân trọng số khi gộp', 'Đối chiếu cột W_h với tỷ lệ trong mẫu'],
    ['x̄ là thống kê của đúng 16 gói đã đo', 'Cộng mọi giá trị trong bộ rồi chia cỡ mẫu; không coi đó là μ']] },
  '5.2': { r: [2, 2], g: [
    ['Ba độ lệch bình phương cộng thành 8, chia n − 1', 'Tính x̄ trước, rồi lập hàng bình phương'],
    ['Gói 256 g đóng góp 36 trên 56 của độ tản', 'Kiểm tra giá trị xa trước khi kết luận máy dao động lớn'],
    ['Mẫu số là bậc tự do, không phải cỡ mẫu', 'Lấy n trong bảng rồi trừ 1 trước khi chia']] },
  '5.3': { r: [1, 0], g: [
    ['Trục là trung bình mẫu nên hẹp hơn dữ liệu gốc √n lần', 'Tính SE trước, rồi mới chuẩn hóa hai cận'],
    ['Dữ liệu gốc lệch nhưng trung bình 36 đơn gần chuẩn', 'Chỉ dùng cho X̄, không dùng cho một đơn lẻ'],
    ['SE giảm theo căn của n', 'Lấy σ chia căn cỡ mẫu trong bảng']] },
  '5.4': { r: [2, 1], g: [
    ['Hai nhóm độc lập thì phương sai của hai trung bình cộng lại', 'Tính từng σ²/n rồi mới lấy căn tổng'],
    ['Ghép cặp bỏ được khác biệt giữa các ảnh nên SE nhỏ hơn', 'Có cùng đơn vị đo ở hai lần thì phân tích hiệu'],
    ['Đơn vị phân tích là hiệu của từng cặp', 'Dùng s_D và số cặp, không dùng tổng số phép đo']] },
  '5.5': { r: [2, 3], g: [
    ['χ² = (n − 1)s²/σ₀², đo s² gấp mấy lần σ₀²', 'So vị trí 18 với tâm df = 9'],
    ['13,5 vượt tâm 9 nhưng chưa tới ngưỡng 16,92', 'Ngưỡng tới hạn phải quyết định, không phải việc lớn hơn df'],
    ['Hình dạng χ² phụ thuộc duy nhất vào df', 'Nhớ quan hệ của tâm và độ tản với df, rồi thay 14']] },
  '6.1': { r: [2, 0], g: [
    ['Cỡ mẫu gấp 100 lần làm SE giảm 10 lần', 'Báo ước lượng kèm SE, không chỉ tỷ lệ đúng'],
    ['Gấp 4 lần dữ liệu chỉ giảm một nửa SE', 'Tính trước số ảnh cần thêm khi muốn SE nhỏ đi'],
    ['Tham số thuộc tổng thể, mọi thứ tính từ mẫu thì thay đổi', 'Với mỗi đại lượng, hỏi: lấy mẫu khác nó có đổi không?']] },
  '6.2': { r: [2, 3], g: [
    ['Khoảng rộng ±5,62 ms quanh trung bình mẫu 84 ms', 'So khoảng với ngưỡng cam kết thay vì chỉ so x̄'],
    ['n = 25 cho t* gần 2,06, lớn hơn 1,96', 'Chưa biết σ thì lấy tới hạn t theo df'],
    ['Khoảng nói về tham số μ, không nói về từng gói', 'Kiểm từng phát biểu: đối tượng là μ, từng gói hay xác suất?']] },
  '6.3': { r: [1, 1], g: [
    ['Cả khoảng nằm quanh 0,70 với bán kính khoảng 9 điểm', 'Kiểm x và n − x đủ lớn trước khi dùng Wald'],
    ['Wald co thành một điểm khi x = 0, Wilson vẫn có độ rộng', 'Mẫu nhỏ hoặc tỷ lệ sát 0 thì dùng Wilson'],
    ['SE của tỷ lệ lớn nhất khi p̂ ở giữa', 'Lấy p̂ và n trong bảng, tính căn của p̂(1 − p̂)/n']] },
  '6.4': { r: [2, 3], g: [
    ['Khoảng còn chứa 0 nên chưa khẳng định được chiều tăng', 'Báo cả hiệu +7 điểm và độ bất định, đừng chỉ báo “không ý nghĩa”'],
    ['Cả khoảng nằm bên phải 0', 'Xét thêm đầu dưới 1 điểm có đáng triển khai không'],
    ['Dấu của hiệu cho biết bên nào lớn hơn', 'So vị trí toàn khoảng với đường 0 và thứ tự A − B']] },
  '6.5': { r: [1, 0], g: [
    ['p = 0,5 cho tích p(1 − p) lớn nhất nên n an toàn', 'Luôn làm tròn lên kết quả cỡ mẫu'],
    ['600,25 chưa đủ 601 người thì chưa đạt sai số', 'Đổi e: giảm một nửa e cần gấp bốn mẫu'],
    ['Thanh biểu diễn p(1 − p) tại từng p', 'Tìm thanh cao nhất và nghĩ xem nó ảnh hưởng n thế nào']] },
  '7.1': { r: [2, 1], g: [
    ['Loại I là dừng oan, loại II là bỏ sót', 'Gắn mỗi sai lầm với chi phí thật trước khi chọn α'],
    ['Chỉ cột 5 nằm trong α; thêm cột 4 thì vượt', 'Với phân phối rời rạc, xác suất loại I thật có thể thấp hơn α'],
    ['Siết α thì phải cần bằng chứng mạnh hơn mới bác bỏ', 'Hình dung ngưỡng dịch ra xa rồi hỏi trường hợp H₁ đúng']] },
  '7.2': { r: [2, 1], g: [
    ['t = −6,6 xa tới mức diện tích đuôi gần như không thấy', 'Kết luận kèm mức thiếu cân, không chỉ p-value'],
    ['2,4 nằm ngoài ngưỡng 1,711 nên thuộc miền bác bỏ', 'So t với ngưỡng cùng phía theo H₁'],
    ['t là khoảng cách x̄ tới μ₀ tính bằng số SE', 'Tính SE = s/√n trước, rồi chia hiệu cho SE']] },
  '7.3': { r: [1, 0], g: [
    ['Kiểm định hai phía tính cả hai đuôi ngoài ±|t|', 'Chốt hướng H₁ trước; hai phía thì nhân đôi một đuôi'],
    ['2,40 vượt ngưỡng 1,86 của df = 8', 'Ngưỡng đổi theo df, đừng mượn 1,645 của z'],
    ['Pooled t ước lượng một phương sai chung từ hai nhóm', 'Xem hai nhóm có ghép cặp không, rồi đếm số tham số đã ước lượng']] },
  '7.4': { r: [2, 3], g: [
    ['p sát 0,05 nên xấp xỉ z và phép tính chính xác có thể lệch kết luận', 'Nêu rõ phương pháp khi p-value sát ngưỡng'],
    ['Đuôi phải sau z = 2 chỉ còn khoảng 2%', 'Dùng SE theo p₀ cho kiểm định, không theo p̂'],
    ['Hai phía thì cả hai đuôi đều là bằng chứng chống H₀', 'Tính đuôi một phía rồi xét phía đối xứng']] },
  '7.5': { r: [2, 1], g: [
    ['Chênh 7 điểm nhưng chưa đủ so với SE 4,2 điểm', 'Đọc hiệu cùng SE; chưa bác bỏ không có nghĩa hai bên bằng nhau'],
    ['Cùng hiệu 5 điểm, mẫu 300 vẫn chưa đủ ở mức 5%', 'Định trước cỡ mẫu, đừng dừng khi p vừa đẹp'],
    ['Tỷ lệ gộp là tổng số bấm chia tổng số người', 'Cộng cột rồi chia, không lấy trung bình hai tỷ lệ khi n khác nhau']] },
  '8.1': { r: [1, 1], g: [
    ['Độ dốc là mức tăng dự đoán của y khi x tăng một đơn vị', 'Nhân b với mức tăng x trong miền đã quan sát'],
    ['Đường ngang dù y phụ thuộc x theo parabol', 'Luôn nhìn scatter trước khi tin r = 0'],
    ['Phần dư là quan sát trừ dự đoán, có dấu', 'Tính ŷ tại x = 50 rồi so với điểm quan sát']] },
  '8.2': { r: [2, 3], g: [
    ['Σe = 0 chưa đủ; đường OLS có tổng ô vuông nhỏ nhất', 'So SSE giữa các đường trên cùng bộ điểm'],
    ['b = Sxy/Sxx, đường đi qua (x̄; ȳ)', 'Tính bốn đại lượng theo thứ tự rồi thay vào b và a'],
    ['Ba điểm chưa nằm thẳng hàng nên có phần dư', 'Lập cột x − x̄ và y − ȳ trước khi nhập b']] },
  '8.3': { r: [2, 1], g: [
    ['SSE rất nhỏ so với SST nên R² gần 1', 'R² cao vẫn phải xem hình phần dư'],
    ['81% biến thiên được mô hình giải thích, 19% còn lại', 'Lấy SSE chia df để ước lượng nhiễu, rồi lấy căn'],
    ['R² so phần còn lại với tổng biến thiên', 'Đọc SST, SSE từ hai thanh; df trừ hai hệ số']] },
  '8.4': { r: [2, 3], g: [
    ['ln biến đường cong mũ thành đường thẳng', 'Khớp trên ln y rồi đổi ngược bằng hàm mũ'],
    ['Dự đoán tính trên thang log trước khi quay về y', 'Ghi rõ đơn vị sau khi lấy e mũ'],
    ['Trục đứng là ln y, chưa phải y', 'Thay x vào đường, rồi mới đổi ngược']] },
  '8.5': { r: [2, 1], g: [
    ['df = 2 vẫn cho khoảng không chứa 0 vì dữ liệu khớp rất sát', 'Kiểm khoảng có chứa 0 để quyết định x có ích không'],
    ['n = 22 làm t tới hạn còn 2,086', 'So |t| với tới hạn đúng df n − 2'],
    ['SE của độ dốc giảm khi x trải rộng', 'Tính s/√Sxx trước, rồi chia b cho SE']] },
  '8.6': { r: [2, 2], g: [
    ['Cùng tâm 4,5 nhưng PI rộng hơn CI nhiều', 'Hỏi về trung bình thì dùng CI, về một lần chạy mới thì dùng PI'],
    ['Số hạng 1 trong căn làm PI không co lại như CI', 'Thu thêm mẫu giúp CI nhiều hơn PI'],
    ['Một phần bất định đến từ ước lượng đường, phần kia từ nhiễu cá thể', 'Xét riêng từng số hạng trong căn khi n rất lớn']] }
};
