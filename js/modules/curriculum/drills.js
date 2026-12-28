/**
 * V11 §4: mỗi bài một nhầm lẫn hay gặp.
 * trap: [mẫu nhận diện trên câu hỏi đã bỏ dấu, lời giải thích] — Mentor dùng.
 * check: [câu chẩn đoán với dữ kiện mới, đáp án đúng, sai, sai] — hiện khi sửa lỗi, trước khi làm bài mới.
 * fix: hình và bước riêng cho các kỹ năng mà bốn ví dụ chưa minh họa đủ (4.2, 6.1, 7.3, 8.1).
 */
import { T, F, P } from '../visual-lens/examples.js';

export const DRILLS = {
  '1.1': {
    trap: [/dong kha nang|moi la|\d la\b|dem la|la cay|diem mau/, 'Các lá của cây chỉ đồng khả năng khi mọi nhánh cùng trọng số. Xác suất một lá là tích các xác suất trên đường đi, không phải 1 chia số lá.'],
    check: ['Kiểm tra máy tối đa 2 lần, dừng khi đạt, mỗi lần đạt 0,9. Lá nào nặng nhất?', 'Đạt ngay lần 1 (0,9)', 'Ba lá bằng nhau (1/3 mỗi lá)', 'Hỏng cả hai lần (0,81)']
  },
  '1.2': {
    trap: [/hop va|hop hay|giao|xung khac|phu dinh|de morgan|hoac/, '“A hoặc B” là hợp, “A và B” là giao. Phủ định của hợp là giao của hai phủ định: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ. Xung khắc nghĩa là giao rỗng.'],
    check: ['Trong 100 máy: 30 cũ, 20 thiếu bản vá, 8 cả hai. Số máy không cũ và không thiếu bản vá?', '100 − (30 + 20 − 8) = 58', '100 − 30 − 20 = 50', '100 − 8 = 92']
  },
  '1.3': {
    trap: [/lap|chinh hop|to hop|thu tu|phan hoach|chia nhom/, 'Không phân vai thì đổi thứ tự vẫn là một nhóm: lấy A(n,k) rồi chia k!. A(n,k) và C(n,k) đều giả định KHÔNG lặp. Nếu được lặp và thứ tự quan trọng, sau khi chọn một phần tử nó vẫn chọn được ở vị trí sau, nên mỗi vị trí đều có n lựa chọn: n^k. Ví dụ mã 4 chữ số: 10^4 = 10.000, còn A(10,4) = 5.040 chỉ đếm mã có 4 chữ số khác nhau.'],
    check: ['Sau khi chọn chữ số đầu của một mã PIN được lặp, vị trí thứ hai còn bao nhiêu lựa chọn?', '10, vì chữ số đã chọn vẫn dùng lại được', '9, vì đã dùng mất một chữ số', '1, vì phải giống chữ số đầu']
  },
  '1.4': {
    trap: [/trong so|tan suat|dong kha nang|mo phong|chia deu/, 'Chỉ chia đều khi các kết quả đồng khả năng; nếu không, chuẩn hóa trọng số pᵢ = wᵢ/Σw. Tần suất mô phỏng dao động quanh xác suất mô hình, lệch nhỏ ở mẫu hữu hạn chưa cho thấy mô hình sai.'],
    check: ['Đồng xu mô hình P(ngửa) = 0,5 ra 27 ngửa trong 50 lần. Kết luận hợp lý?', 'Dao động mẫu bình thường; chưa đủ để bác mô hình', 'Mô hình sai vì 27 khác 25', 'P(ngửa) phải đổi thành đúng 0,54']
  },
  '1.5': {
    trap: [/cong|it nhat|tru giao|doi|trung/, 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B): phần giao bị đếm hai lần nên trừ một lần. “Ít nhất một” = 1 − P(không có cái nào).'],
    check: ['Lỗi mạng 0,2, lỗi đĩa 0,1, cả hai 0,05. P(không có lỗi nào)?', '0,75', '0,70', '0,95']
  },
  '1.6': {
    trap: [/mau so|dieu kien|dao|cho truoc|p\(a\|b\)/, 'P(A|B) lấy B làm nhóm tham chiếu: mẫu số là số (hoặc xác suất) của B. P(A|B) và P(B|A) có cùng tử nhưng khác mẫu. Nếu P(B) = 0 thì không xác định.'],
    check: ['Trình duyệt X có 50 phiên, 10 lỗi; toàn hệ thống 200 phiên, 25 lỗi. P(lỗi | X)?', '10/50 = 0,2', '10/200 = 0,05', '10/25 = 0,4']
  },
  '1.7': {
    trap: [/doc lap|xung khac|hoan lai|nhan/, 'Không cộng hai xác suất hỏng để ra “cả hai hỏng”: phép cộng tính khả năng xảy ra ít nhất một, còn cả hai là phần giao. Độc lập nghĩa là P(A ∩ B) = P(A)·P(B). Xung khắc nghĩa là không cùng xảy ra. Hai biến cố xung khắc có xác suất dương thì KHÔNG độc lập. Dùng chung hạ tầng là lý do phải kiểm phụ thuộc.'],
    check: ['A, B xung khắc, P(A) = 0,3, P(B) = 0,4. Chúng có độc lập?', 'Không, vì P(A ∩ B) = 0 khác 0,12', 'Có, vì không cùng xảy ra', 'Chưa đủ dữ kiện']
  },
  '1.8': {
    trap: [/day du|phan hoach|trong so|dong gop|cong ty le|bayes/, 'P(B) = Σ P(B|Hᵢ)P(Hᵢ) với Hᵢ rời nhau và phủ kín. Phải nhân tỷ trọng nhánh trước khi cộng; nhánh có tỷ lệ cao chưa chắc đóng góp nhiều.'],
    check: ['Nguồn X chiếm 90% lưu lượng, lỗi 1%; nguồn Y chiếm 10%, lỗi 5%. Nguồn nào góp lỗi nhiều hơn?', 'X: 0,009 so với 0,005', 'Y, vì tỷ lệ lỗi cao hơn', 'Bằng nhau']
  },
  '2.1': {
    trap: [/bayes|ty le nen|precision|duong tinh gia|fpr|tpr|posterior/, 'P(có | báo) lấy mẫu số là MỌI ca bị báo (TP + FP), không phải mọi ca có thật. Khi tỷ lệ nền thấp, FP từ nhóm không có có thể áp đảo dù TPR cao.'],
    check: ['1000 hồ sơ, 10 gian lận, TPR 100%, FPR 10%. Trong các hồ sơ bị báo, tỷ lệ gian lận khoảng?', '10/109 ≈ 9%', '100%', '90%']
  },
  '2.2': {
    trap: [/pmf|cdf|tich luy|bac thang|nho hon hoac|it nhat/, 'PMF cho P(X = k); CDF F(k) = P(X ≤ k) cộng dồn. P(X ≥ k) = 1 − F(k−1), không phải 1 − F(k).'],
    check: ['X số lần thử lại: p(0) = 0,6; p(1) = 0,3; p(2) = 0,1. P(X ≥ 1)?', '1 − F(0) = 0,4', '1 − F(1) = 0,1', 'p(1) = 0,3']
  },
  '2.3': {
    trap: [/mat do|dien tich|pdf|tich phan|bang 0|lon hon 1/, 'Với biến liên tục, xác suất là DIỆN TÍCH dưới mật độ; chiều cao mật độ có đơn vị 1/đơn vị của x và có thể lớn hơn 1. P(X = x) = 0.'],
    check: ['X đều trên [0; 0,2] giây nên f = 5. P(X ≤ 0,04)?', '5 × 0,04 = 0,2', '5, vì mật độ là 5', '0,04']
  },
  '2.4': {
    trap: [/dong thoi|bien|joint|marginal|cong hang|cong cot/, 'Xác suất đồng thời nằm trong ô; biên là tổng cả hàng hoặc cả cột. Cùng hai biên có thể ứng với nhiều bảng đồng thời khác nhau, nên phải ghép đúng từng cặp.'],
    check: ['Ô (chậm, lỗi) = 0,15; ô (nhanh, lỗi) = 0,05. P(lỗi)?', '0,20 (cộng cả cột lỗi)', '0,15', '0,0075']
  },
  '2.5': {
    trap: [/doc lap|co dieu kien|naive|tuong quan|chuan hoa/, 'Chia từng hàng cho tổng hàng để được phân phối có điều kiện. Độc lập khi các phân phối đó giống nhau (bằng biên). Nhóm có tổng 0 thì không xác định.'],
    check: ['Nhóm A: 30% lỗi; nhóm B: 30% lỗi; toàn bộ: 30% lỗi. Kết luận trên bảng này?', 'Lỗi và nhóm độc lập trong dữ liệu này', 'Lỗi phụ thuộc nhóm', 'Chứng minh nhóm không gây lỗi ngoài đời']
  },
  '3.1': {
    trap: [/ky vong|trung binh|trong so|chac chan|chi phi/, 'E(X) = Σ x·p(x): trung bình có trọng số theo xác suất, là điểm cân bằng khi lặp nhiều lần. Một lần cụ thể không nhất thiết bằng E(X).'],
    check: ['Phí 1 với xác suất 0,9 và 21 với xác suất 0,1. Kỳ vọng và ý nghĩa?', '3; trung bình dài hạn, không lần nào trả đúng 3', '11; lấy trung bình hai mức', '3; lần nào cũng trả 3']
  },
  '3.2': {
    trap: [/phuong sai|do lech|phan tan|binh phuong|on dinh/, 'Phương sai là trung bình BÌNH PHƯƠNG độ lệch (cộng độ lệch có dấu luôn ra 0); độ lệch chuẩn đưa về đúng đơn vị. Cùng trung bình chưa nói gì về độ ổn định.'],
    check: ['Dịch vụ X: 10, 10, 10 ms; dịch vụ Y: 0, 10, 20 ms. Chọn ổn định hơn?', 'X, vì phương sai 0', 'Như nhau vì cùng trung bình 10', 'Y, vì có lần 0 ms']
  },
  '3.3': {
    trap: [/var|phuong sai|a binh|bien doi|cov|cong sd|tong/, 'Var(aX + b) = a²Var(X): cộng hằng số không đổi độ phân tán. Var(X + Z) = Var X + Var Z + 2Cov; không cộng độ lệch chuẩn.'],
    check: ['Var(X) = 9. Var(−2X + 7)?', '36', '−18', '25']
  },
  '3.4': {
    trap: [/tuong quan|nhan qua|r = 0|doc lap|ngoai lai/, 'r đo mức liên hệ TUYẾN TÍNH. r = 0 không suy ra độc lập (quan hệ cong), và r lớn không suy ra nhân quả.'],
    check: ['Số kem bán và số ca đuối nước cùng tăng mùa hè, r cao. Kết luận đúng?', 'Có liên hệ; nhiệt độ có thể là yếu tố chung', 'Ăn kem gây đuối nước', 'Đuối nước làm tăng bán kem']
  },
  '4.1': {
    trap: [/nhi thuc|binomial|c\(n|it nhat|dung k|doc lap/, 'Không cộng p nhiều lần cho “ít nhất một”: nhiều lỗi cùng lúc bị đếm trùng, tổng có thể vượt 1. Nhị thức cần n cố định, hai kết quả, cùng p, độc lập. C(n,k) đếm vị trí của k lần thành công. “Ít nhất một” = 1 − (1−p)ⁿ.'],
    check: ['3 lần thử độc lập, p = 0,5. P(đúng 1 lần thành công)?', '3 × 0,5³ = 0,375', '0,5³ = 0,125', '1 − 0,5³ = 0,875']
  },
  '4.2': {
    trap: [/sieu boi|hoan lai|ky vong|nk\/n|lay mau/, 'Lấy không hoàn lại thì tỷ lệ còn lại đổi sau mỗi lần lấy: siêu bội, không phải nhị thức. Kỳ vọng vẫn là n·K/N (số ổ lỗi trung bình), đó không phải một xác suất.'],
    check: ['Hộp 50 bi có 10 đỏ, lấy 5 không hoàn lại. Số bi đỏ kỳ vọng?', '5 × 10/50 = 1 bi', '10/50 = 0,2 bi', 'P(1 bi đỏ) = 1'],
    fix: {
      fig: F([['Mỗi lần lấy i', 'Iᵢ = 1 nếu lấy trúng ổ lỗi, ngược lại 0'], ['Một lần lấy', 'P(Iᵢ = 1) = K/N = 5/20 (đối xứng giữa các lần)'], ['Cộng 4 lần', 'X = I₁ + I₂ + I₃ + I₄'], ['Kỳ vọng', 'E(X) = 4 × 5/20 = 1 ổ']]),
      steps: ['Các lần lấy phụ thuộc nhau nhưng kỳ vọng vẫn cộng được.', 'E(X) là số ổ lỗi trung bình nếu lặp nhiều lần, không phải P(X = 1).']
    }
  },
  '4.3': {
    trap: [/chuan|\bz\b|duoi|phi|mat do|sigma/, 'z = (x − μ)/σ, chia cho độ lệch chuẩn chứ không phải phương sai. Đọc đề để chọn đuôi: P(X > x) = 1 − Φ(z). Chiều cao mật độ không phải xác suất.'],
    check: ['X ~ N(100; 25). P(X > 110) bằng?', '1 − Φ(2)', '1 − Φ(0,4)', 'Φ(2)']
  },
  '4.4': {
    trap: [/poisson|\bmu\b|chon phan phoi|cuong do|lambda|cho doi/, 'Đếm request theo thời gian không có số lần thử n cố định nên không phải nhị thức. Hỏi: đếm số lần trong một khoảng (Poisson), thời gian chờ (Mũ), số thành công trong n cố định (Nhị thức / Siêu bội). λ phải đổi theo độ dài khoảng; cường độ đổi theo giờ thì mô hình đơn giản không còn đúng.'],
    check: ['Trung bình 4 cuộc gọi mỗi giờ, đều. Đếm số cuộc trong 30 phút bằng mô hình nào?', 'Poisson với λ = 2', 'Poisson với λ = 4', 'Mũ với λ = 30']
  },
  '5.1': {
    trap: [/mau|thien lech|trong so|dai dien|tang/, 'Không lấy trung bình cộng tỷ lệ các nhóm khi tỷ trọng khác nhau: nhân mỗi tỷ lệ với tỷ trọng tổng thể rồi mới cộng. Mẫu to không tự đại diện. Trọng số sửa được tỷ lệ tầng lệch, nhưng không cứu được tầng bị bỏ hẳn; chệch khác với phương sai.'],
    check: ['Khảo sát 1 triệu người chỉ qua ứng dụng, mục tiêu là mọi khách hàng. Vấn đề?', 'Khách không dùng ứng dụng bị loại; cỡ mẫu lớn không sửa được', 'Không vấn đề vì mẫu rất lớn', 'Chỉ cần nhân trọng số là xong']
  },
  '5.2': {
    trap: [/n-1|n − 1|phuong sai mau|trung vi|ngoai lai|mean|median/, 's² chia n−1 vì độ lệch tính quanh x̄ của chính mẫu nên tổng bình phương bị nhỏ đi. Ngoại lai kéo trung bình mạnh hơn trung vị.'],
    check: ['Mẫu 2, 4, 6. s² bằng?', '4 (tổng bình phương 8 chia 2)', '8/3', '2']
  },
  '5.3': {
    trap: [/clt|trung tam|se cua|sai so chuan|n>=30|n ≥ 30|xbar/, 'SD mô tả từng quan sát; SE = σ/√n mô tả trung bình mẫu. CLT cần mẫu độc lập và phương sai hữu hạn; không có mốc n = 30 bảo đảm mọi trường hợp.'],
    check: ['σ = 20, n = 100 độc lập. SE của trung bình?', '2', '20', '0,2']
  },
  '5.4': {
    trap: [/ghep cap|paired|hieu tung|hieu so|doc lap|truoc sau/, 'Đo hai lần trên cùng đối tượng thì dùng hiệu từng cặp D; hai nhóm khác người thì độc lập. Giữ nguyên chiều trừ khi diễn giải.'],
    check: ['Cùng 12 sinh viên làm bài trước và sau khóa học. Phân tích nào?', 'Ghép cặp: tính D cho từng người', 'Hai mẫu độc lập cỡ 12', 'Gộp 24 điểm thành một mẫu']
  },
  '5.5': {
    trap: [/chi binh phuong|khi binh phuong|χ|bac tu do|phuong sai mau/, '(n−1)s²/σ₀² theo χ² với n−1 bậc tự do CHỈ khi tổng thể chuẩn. Phương pháp này nhạy với ngoại lai và lệch.'],
    check: ['n = 8, tổng thể chuẩn. Bậc tự do của (n−1)s²/σ₀²?', '7', '8', '6']
  },
  '6.1': {
    trap: [/tham so|uoc luong|co dinh|mse|chech|statistic|bien thien/, 'Tham số của tổng thể là một số CỐ ĐỊNH (chưa biết). Thứ thay đổi từ mẫu này sang mẫu khác là thống kê p̂ hay x̄. MSE = Var + Bias².'],
    check: ['Lấy hai mẫu từ cùng một tổng thể, được p̂ = 0,78 và 0,83. Cái gì đã thay đổi?', 'Ước lượng p̂; tham số p giữ nguyên', 'Tham số p của tổng thể', 'Cả hai đều phải giống nhau, nên tính sai'],
    fix: {
      fig: T(['Lần lấy mẫu', 'p thật (cố định)', 'p̂ quan sát'], [['1', '0,80', '0,78'], ['2', '0,80', '0,83'], ['3', '0,80', '0,79'], ['4', '0,80', '0,81']]),
      steps: ['Cột p thật giống nhau ở mọi hàng: tổng thể không đổi.', 'Cột p̂ dao động quanh p: đó là bất định của ước lượng, đo bằng sai số chuẩn.']
    }
  },
  '6.2': {
    trap: [/khoang tin cay|95|z hay t|t hay z|bao phu|sigma/, '95% là tỷ lệ các khoảng dựng theo quy trình này bao được μ khi lặp lại, không phải xác suất μ nằm trong khoảng vừa tính. σ chưa biết và mẫu nhỏ (gần chuẩn) thì dùng t với df = n−1.'],
    check: ['Đã tính KTC 95% là [10; 14]. Phát biểu nào đúng?', 'Quy trình này bao đúng μ khoảng 95% số lần lặp', 'Có 95% xác suất μ nằm trong [10; 14]', '95% quan sát nằm trong [10; 14]']
  },
  '6.3': {
    trap: [/wilson|wald|ty le|p = 0|bien/, 'Wald lấy p̂ ± z·SE, hỏng khi n nhỏ hoặc p̂ gần 0, 1 (p̂ = 0 cho khoảng độ rộng 0). Wilson giữ khoảng hợp lý hơn; 0 lỗi quan sát chưa chứng minh p = 0.'],
    check: ['0 lỗi trong 10 lần thử. Kết luận đúng?', 'p có thể vẫn đáng kể; xem cận trên Wilson', 'p chắc chắn bằng 0', 'Khoảng Wald [0; 0] là đủ']
  },
  '6.4': {
    trap: [/hieu hai|hai khoang|chong|overlap|hai nhom|hai ty le|cai thien/, 'Kết luận về chênh lệch từ khoảng của HIỆU, không từ việc hai khoảng riêng có chồng nhau. So thêm với mức cải thiện đáng kể trong thực tế.'],
    check: ['KTC 95% cho hiệu là [0,01; 0,02], ngưỡng đáng triển khai là 0,05. Đọc thế nào?', 'Khác 0 nhưng cải thiện nhỏ hơn ngưỡng cần', 'Không khác 0', 'Chắc chắn đáng triển khai']
  },
  '6.5': {
    trap: [/co mau|lam tron|sai so bien|chi phi|bias/, 'Giải bất đẳng thức sai số biên rồi làm tròn LÊN. Cỡ mẫu chỉ giảm sai số ngẫu nhiên, không sửa chệch do cách chọn.'],
    check: ['Công thức cho n ≥ 96,04. Chọn n?', '97', '96', '96,04']
  },
  '7.1': {
    trap: [/p-value|p value|h0|gia thuyet|loai i|loai ii|bac bo|power|luc/, 'p-value là P(dữ liệu cực đoan như thế hoặc hơn | H₀), không phải P(H₀ đúng). Không bác bỏ H₀ không phải là chứng minh H₀ đúng.'],
    check: ['p = 0,30 với α = 0,05. Kết luận?', 'Chưa đủ bằng chứng bác bỏ H₀', 'H₀ đúng với xác suất 30%', 'Đã chứng minh H₀']
  },
  '7.2': {
    trap: [/mot phia|hai phia|duoi|z hay t|t hay z|sigma|bac tu do/, 'Đuôi theo H₁ đã đặt trước khi xem dữ liệu. σ chưa biết thì dùng s và phân phối t với df = n−1.'],
    check: ['H₁: μ < 30, σ chưa biết, n = 20. Vùng bác bỏ?', 'Đuôi trái của t(19)', 'Hai đuôi của z', 'Đuôi phải của t(20)']
  },
  '7.3': {
    trap: [/pooled|gop|welch|bac tu do|hai mau|ghep cap|phuong sai bang/, 'Gộp phương sai (df = n₁+n₂−2) chỉ khi giả định hai phương sai bằng nhau; không thì dùng Welch. Dữ liệu ghép cặp phải phân tích trên hiệu D với df = n−1.'],
    check: ['Hai nhóm độc lập n₁ = 8, n₂ = 10, giả định phương sai bằng nhau. Bậc tự do?', '16', '18', '7'],
    fix: {
      fig: T(['Nhóm', 'n', 'df góp vào', 'vì đã dùng'], [['1', '8', '7', '1 trung bình nhóm 1'], ['2', '10', '9', '1 trung bình nhóm 2'], ['Gộp', '18', '16', '2 trung bình']]),
      steps: ['Mỗi nhóm mất 1 bậc tự do vì phải ước lượng trung bình của nhóm đó.', 'df gộp = (n₁−1) + (n₂−1) = n₁+n₂−2; chỉ dùng khi hai phương sai được giả định bằng nhau.']
    }
  },
  '7.4': {
    trap: [/ty le|sai so chuan|se dung|p0|p₀|chinh xac|exact|xap xi/, 'Trong kiểm định, SE tính bằng p₀ (vì đang giả sử H₀ đúng), không phải p̂. n·p₀ hoặc n(1−p₀) nhỏ thì dùng kiểm định nhị thức chính xác.'],
    check: ['H₀: p = 0,1, n = 100, p̂ = 0,16. SE dùng trong z?', '√(0,1 × 0,9/100)', '√(0,16 × 0,84/100)', '0,16/100']
  },
  '7.5': {
    trap: [/a\/b|\bab\b|gop|nhan qua|dung som|guardrail|ngau nhien/, 'Kiểm định bằng nhau dùng tỷ lệ gộp; khoảng tin cậy dùng SE không gộp. p nhỏ chưa nói hiệu ứng đủ lớn; nhân quả cần phân nhóm ngẫu nhiên; xem p mỗi ngày rồi dừng làm tăng sai lầm loại I.'],
    check: ['p = 0,001 nhưng tăng 0,01 điểm phần trăm, ngưỡng cần 1 điểm. Quyết định?', 'Chưa triển khai: hiệu ứng quá nhỏ so với ngưỡng', 'Triển khai ngay vì p rất nhỏ', 'Dừng vì chứng minh không có khác biệt']
  },
  '8.1': {
    trap: [/phan du|residual|do doc|nhan qua|scatter|tuong quan/, 'Phần dư e = y − ŷ là khoảng cách DỌC từ điểm tới đường, dương khi điểm nằm trên đường. r đo độ mạnh tuyến tính, hệ số góc đo y đổi bao nhiêu khi x tăng 1.'],
    check: ['Điểm thực y = 12, đường dự đoán ŷ = 15. Phần dư?', '−3 (điểm nằm dưới đường)', '+3', '0 vì cùng x'],
    fix: {
      fig: P([[1, 2], [2, 6], [3, 5]], [[1.333, 1.5, 'ŷ']], { x: 'x', y: 'y' }),
      on: 'e0',
      steps: ['Từ mỗi điểm kẻ đoạn thẳng đứng tới đường: đó là phần dư.', 'Điểm trên đường có e dương, điểm dưới đường có e âm; không đo theo phương vuông góc với đường.']
    }
  },
  '8.2': {
    trap: [/binh phuong|ols|sse|he so goc|sxx|do doc/, 'OLS tối thiểu tổng BÌNH PHƯƠNG phần dư (tổng phần dư bằng 0 với nhiều đường khác nhau). b = Sxy/Sxx cần Sxx > 0; đơn vị của b là đơn vị y trên đơn vị x.'],
    check: ['Đường A có SSE = 8, đường B có SSE = 5 trên cùng dữ liệu. Đường nào khớp hơn theo OLS?', 'B', 'A', 'Như nhau nếu tổng phần dư cùng bằng 0']
  },
  '8.3': {
    trap: [/r\^2|r²|r2|phan du|chan doan|cong|pheu/, 'R² cao không chứng minh dạng tuyến tính đúng: nhìn đồ thị phần dư (cong, phễu, ngoại lai). SST = 0 thì R² không xác định; s² cần n > 2.'],
    check: ['R² = 0,97 nhưng phần dư xếp hình chữ U. Kết luận?', 'Dạng đường thẳng chưa phù hợp; thử mô hình cong', 'Mô hình tốt vì R² cao', 'Chỉ cần xóa các điểm giữa']
  },
  '8.4': {
    trap: [/log|mu|luy thua|tuyen tinh hoa|bien doi|nguoc/, 'y = Ae^{bx} → ln y tuyến tính theo x; y = Ax^b → ln y tuyến tính theo ln x. Cần miền dương; đổi ngược về thang gốc có thể lệch và không ngoại suy tăng mãi.'],
    check: ['Nghi y = A·e^{bx}. Vẽ gì để thấy đường thẳng?', 'ln y theo x', 'y theo ln x', 'ln y theo ln x']
  },
  '8.5': {
    trap: [/beta|he so goc|\bp\b|khong y nghia|nhan qua|bac tu do|\bdf\b/, 't = (b − β₁₀)/SE(b) với df = n−2. p không nhỏ nghĩa là chưa đủ bằng chứng, không phải β₁ = 0; có ý nghĩa cũng chưa phải nhân quả.'],
    check: ['n = 7. Bậc tự do cho kiểm định hệ số góc?', '5', '6', '7']
  },
  '8.6': {
    trap: [/\bci\b|\bpi\b|khoang du doan|khoang tin cay|ngoai suy|x0|x₀/, 'CI cho TRUNG BÌNH E(Y|x₀); PI cho MỘT quan sát mới nên có thêm số 1 trong căn và rộng hơn. Ngoài miền x đã quan sát là ngoại suy.'],
    check: ['Muốn khoảng cho thời gian giao của đơn hàng kế tiếp tại x₀. Dùng?', 'Khoảng dự đoán PI', 'Khoảng tin cậy CI cho trung bình', 'Hai khoảng như nhau']
  }
};
