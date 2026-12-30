/**
 * Phương án 2 · Cấu hình theo mã bài: bước E là một luồng khám phá duy nhất, thử thách nằm ở bước S.
 * Bài chưa có trong PA2 giữ nguyên ba chế độ cũ.
 */
const fmt = (v) => v.toLocaleString('vi-VN', { maximumFractionDigits: 4 });

export const PA2 = {
  '1.1': {
    same: true,
    q: 'Bốn nhóm đơn hàng có cùng cơ hội được chọn không?',
    data: 'Cửa hàng có 1.000 đơn (giả lập): 700 trả trước, trong đó 70 đơn hủy; 300 trả khi nhận, trong đó 75 đơn hủy.',
    read: 'Đi từ gốc đến cuối một nhánh để biết cách trả tiền và tình trạng hủy.',
    note: 'Khi đổi số, đó là dự kiến theo mô hình, không phải đơn đã ghi nhận.',
    delta: (now, base) => (now === base ? 'So với mốc 70%, tổng đơn hủy dự kiến không đổi.' : `So với mốc 70%, dự kiến ${now > base ? 'tăng' : 'giảm'} ${fmt(Math.abs(now - base))} đơn hủy.`),
    goalData: 'Cửa hàng mô hình có 1.000 đơn, mỗi đơn trả trước hoặc trả khi nhận.',
    check: {
      at: 'Câu này xét dữ liệu gốc: 70% đơn trả trước.',
      q: 'Chọn đều một trong 1.000 đơn. Vì sao bốn nhóm không cùng chiếm 25%?',
      options: [
        ['Số đơn trong mỗi nhóm khác nhau', 'Đúng. Mỗi mã đơn có cùng cơ hội. Nhóm 630 đơn dễ được chọn hơn nhóm 70 đơn.'],
        ['Có bốn nhóm nên chia đều', 'Chưa đúng. Nhìn hai lá 70 đơn và 630 đơn: mỗi mã đơn có cùng cơ hội, nên nhóm 630 đơn dễ được chọn hơn nhóm 70 đơn.'],
        ['Chưa biết, cho xem giải thích', 'Bốn nhóm có 70, 630, 75 và 225 đơn, tức 7%, 63%, 7,5% và 22,5%. Mỗi mã đơn có cùng cơ hội; mỗi nhóm thì không.']
      ]
    }
  },
  '1.2': {
    same: true,
    q: 'Số bạn ở cả hai CLB đổi thì số bạn ở ít nhất một CLB đổi ra sao?',
    data: 'Lớp 60 bạn (giả lập): 30 ở CLB AI, 25 ở CLB Web, 12 ở cả hai.',
    read: 'Phần hai vòng chồng lên nhau là các bạn ở cả hai CLB; chỉ đếm họ một lần.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Lớp 60 bạn, 30 ở AI, 25 ở Web. Vì sao số bạn ở ít nhất một CLB giảm khi số ở cả hai tăng từ 12 lên 20?',
      options: [
        ['Phần trùng lớn hơn nên còn ít người khác nhau hơn', 'Đúng. Số người khác nhau là 30 + 25 trừ phần trùng: từ 43 xuống 35.'],
        ['Vì số bạn ngoài hai CLB tăng nên phải trừ họ', 'Chưa đúng. Nhóm ngoài tăng là hệ quả. Hãy nhìn phần chồng: bạn ở cả hai chỉ được đếm một lần.'],
        ['Chưa biết, cho xem giải thích', 'Trùng 12 bạn thì 30 + 25 − 12 = 43; trùng 20 bạn thì 35.']
      ]
    }
  },
  '1.3': {
    q: 'Đổi vai trong cùng một nhóm người có tạo phương án mới không?',
    data: 'Đội có 8 người (giả lập), chọn 3 người khác nhau.',
    read: 'So số nhóm C(n, k) với số phương án phân vai trong bảng.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Đội 8 người chọn 3 người. Nếu đổi việc của hai người thì khi nào được một phương án mới?',
      options: [
        ['Khi mỗi người nhận một vai riêng', 'Đúng. Không phân vai có 56 nhóm; ba vai khác nhau có 336 cách.'],
        ['Cả khi không phân vai', 'Chưa đúng. Không phân vai thì vẫn đúng ba người đó, tức cùng một nhóm trong 56 nhóm.'],
        ['Chưa biết, cho xem giải thích', 'Mỗi nhóm 3 người xếp được 6 cách vào ba vai khác nhau, nên 56 nhóm cho 336 cách phân vai.']
      ]
    }
  },
  '1.4': {
    q: 'Đổi số ô ghi A thì xác suất trúng A đổi thế nào?',
    data: 'Vòng quay có 10 ô đều nhau, 5 ô ghi A (giả lập). Mỗi lượt quay độc lập.',
    read: 'Mỗi ô là một phần mười vòng; cộng các ô ghi A.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Vòng quay có 10 ô đều nhau, 5 ô A. Vì sao quay độc lập 10 lần không nhất thiết có 5 lần A?',
      options: [
        ['Mỗi lượt có xác suất 1/2, tần suất của ít lượt có thể khác', 'Đúng. 1/2 là xác suất của từng lượt, không phải lời hứa cho 10 lượt.'],
        ['Lượt sau tự bù cho lượt trước', 'Chưa đúng. Các lượt độc lập nên vòng quay không nhớ kết quả cũ. Chạy vài seed để thấy tần suất dao động.'],
        ['Chưa biết, cho xem giải thích', 'Mỗi lượt đều có xác suất 1/2 và không phụ thuộc lượt trước, nên 10 lượt có thể ra 3, 5 hay 8 lần A.']
      ]
    }
  },
  '1.5': {
    q: 'Yêu cầu bị cả hai lỗi nhiều hơn thì số yêu cầu gặp ít nhất một lỗi đổi ra sao?',
    data: '100 yêu cầu (giả lập): 30 bị chậm, 20 sai dữ liệu, 8 bị cả hai. Chọn đều một yêu cầu.',
    read: 'Vùng chồng nhau là yêu cầu bị cả hai lỗi.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Trong 100 yêu cầu có 30 chậm, 20 sai dữ liệu, 8 bị cả hai. Vì sao cộng 30 với 20 lại thừa?',
      options: [
        ['8 yêu cầu ở phần chồng bị tính hai lần', 'Đúng. 30 + 20 − 8 = 42, nên 42/100 gặp ít nhất một lỗi.'],
        ['Vì 100 yêu cầu không chứa nổi 50 lỗi', 'Chưa đúng. 50 vẫn nhỏ hơn 100. Chỗ thừa là vùng chồng: 8 yêu cầu được đếm ở cả hai phía.'],
        ['Chưa biết, cho xem giải thích', 'Vùng chồng có 8 yêu cầu. Cộng 30 + 20 đếm chúng hai lần, nên trừ đi một lần: 42.']
      ]
    }
  },
  '1.6': {
    q: 'Chỉ đổi số thư thường không bị gắn cờ thì tỷ lệ thư rác trong nhóm bị gắn cờ đổi thế nào?',
    data: 'Giờ áp dụng cách chọn mẫu số vào bộ lọc email (giả lập). Bị gắn cờ: 45 thư rác, 5 thư thường. Không bị gắn cờ: 15 thư rác, 135 thư thường.',
    read: 'Trước khi chia, chọn đúng nhóm đang xét: thư bị gắn cờ, hay thư rác.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Trong 50 thư gắn cờ có 45 thư rác. Thêm thư thường ngoài nhóm có cờ có làm tỷ lệ này đổi không?',
      options: [
        ['Không, nhóm bị gắn cờ vẫn như cũ', 'Đúng. Tỷ lệ vẫn là 45/50 = 90%.'],
        ['Có, vì tổng số thư tăng', 'Chưa đúng. Tỷ lệ này chỉ chia cho 50 thư bị gắn cờ; thư ngoài nhóm không nằm trong mẫu số.'],
        ['Chưa biết, cho xem giải thích', 'Mẫu số là 50 thư bị gắn cờ. Thư thường không bị gắn cờ không thuộc nhóm đó.']
      ]
    }
  },
  '1.7': {
    q: 'Biết một người dùng điện thoại có làm xác suất người đó đã mua thay đổi không?',
    data: '100 người (giả lập): 50 dùng điện thoại, 40 đã mua, 20 vừa dùng điện thoại vừa mua.',
    read: 'So tỷ lệ mua trong nhóm dùng điện thoại với tỷ lệ mua của cả 100 người.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Trong 100 người, 50 dùng điện thoại, 40 mua và 20 vừa dùng điện thoại vừa mua. Biết dùng điện thoại có làm đổi tỷ lệ mua không?',
      options: [
        ['Không, 20/50 bằng 40/100', 'Đúng. Hai tỷ lệ cùng là 40% nên hai việc độc lập trong bảng này, dù vẫn có 20 người làm cả hai.'],
        ['Có, vì có người làm cả hai việc', 'Chưa đúng. Có phần chung không có nghĩa là phụ thuộc: 20/50 = 40% đúng bằng tỷ lệ chung. Nếu phần chung là 30 thì 60% mới khác 40%.'],
        ['Chưa biết, cho xem giải thích', 'Giữ nguyên hai tổng 50 và 40. Phần chung 20 cho 40%, bằng tỷ lệ chung; phần chung 30 cho 60%, khác 40%.']
      ]
    }
  },
  '1.8': {
    q: 'Đổi tỷ trọng hai xưởng thì tỷ lệ lỗi chung đổi ra sao?',
    data: 'Xưởng thứ nhất làm 60% sản phẩm, lỗi 2%; xưởng thứ hai làm 40%, lỗi 5% (giả lập).',
    read: 'Mỗi xưởng góp vào lỗi chung bằng tỷ trọng nhân tỷ lệ lỗi của chính nó.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Hai xưởng làm 60% và 40% sản lượng, tỷ lệ lỗi lần lượt 2% và 5%. Vì sao không lấy trung bình đơn giản?',
      options: [
        ['Hai xưởng làm số sản phẩm khác nhau', 'Đúng. 0,6 × 2% + 0,4 × 5% = 3,2%, không phải 3,5%.'],
        ['Vì không được cộng hai tỷ lệ phần trăm', 'Chưa đúng. Vẫn cộng được, sau khi mỗi tỷ lệ lỗi đã nhân với tỷ trọng của xưởng đó.'],
        ['Chưa biết, cho xem giải thích', 'Xưởng lỗi 2% làm nhiều hơn nên kéo tỷ lệ chung về gần 2%: được 3,2%. Chỉ khi hai xưởng làm ngang nhau mới là 3,5%.']
      ]
    }
  },
  '2.1': {
    same: true,
    q: 'Một email đã bị gắn cờ thì khả năng nó thật sự là thư rác là bao nhiêu?',
    data: '10.000 email (giả lập), 1% là thư rác. Bộ lọc gắn cờ đúng 90% thư rác và gắn nhầm 5% thư thường.',
    read: 'Xác định nhóm đang xét trước: mọi email bị gắn cờ, hay mọi thư rác.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Trong các email bị gắn cờ, bao nhiêu là thư rác thật? Vì sao mẫu số khác khi hỏi bộ lọc bắt được bao nhiêu thư rác?',
      options: [
        ['Một bên chia cho thư bị gắn cờ, một bên chia cho thư rác', 'Đúng. 90/585 ≈ 15,38% thư bị gắn cờ là rác, còn 90/100 = 90% thư rác bị bắt.'],
        ['Cả hai đều là 90% vì cùng 90 thư rác bị bắt', 'Chưa đúng. Cùng tử số 90 nhưng mẫu số khác: 585 thư bị gắn cờ và 100 thư rác.'],
        ['Chưa biết, cho xem giải thích', 'Có 90 thư rác trong 585 thư bị gắn cờ (≈ 15,38%). Câu “bắt được bao nhiêu” xét 100 thư rác (90%).']
      ]
    }
  },
  '2.2': {
    q: 'Đổi xác suất thành công thì xác suất đúng một lần thành công đổi ra sao?',
    data: 'Gửi một yêu cầu hai lần độc lập, mỗi lần thành công với xác suất 50% (giả lập). X là số lần thành công: 0, 1 hoặc 2.',
    read: 'Mỗi cột gom các chuỗi có cùng số lần thành công.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Với hai lượt độc lập cùng xác suất thành công 50%, vì sao đúng một lần thành công dễ xảy ra hơn hai lần?',
      options: [
        ['Vì có hai thứ tự cho đúng một lần', 'Đúng. “Được rồi trượt” và “trượt rồi được” mỗi chuỗi 0,25, cộng thành 0,5; hai lần thành công chỉ có một chuỗi.'],
        ['Vì X có ba giá trị nên mỗi giá trị 1/3', 'Chưa đúng. Ba giá trị không đồng khả năng: 0,25, 0,5 và 0,25.'],
        ['Chưa biết, cho xem giải thích', 'Bốn chuỗi đều 0,25. X = 1 gom hai chuỗi nên được 0,5; X = 2 chỉ có một chuỗi.']
      ]
    }
  },
  '2.3': {
    q: 'Dịch khoảng chờ trên trục thì xác suất có đổi không?',
    data: 'Thời gian chờ phân phối đều từ 0 đến 10 phút (giả lập). Xét khoảng bắt đầu ở phút 2, dài 3 phút; phần quá phút 10 bị cắt.',
    read: 'Xác suất là diện tích phần tô, không phải độ cao của đường mật độ.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Trên đoạn từ 0 đến 10 có mật độ đều, hai khoảng dài bằng nhau có xác suất khác nhau khi dịch chuyển trong đoạn không?',
      options: [
        ['Không, khi cả khoảng còn nằm trong đoạn', 'Đúng. Độ cao mật độ như nhau nên cùng độ dài cho cùng diện tích.'],
        ['Có, khoảng càng gần phút 10 càng dễ xảy ra', 'Chưa đúng. Mật độ đều là 0,1 ở mọi điểm; chỉ độ dài phần nằm trong đoạn quyết định diện tích.'],
        ['Chưa biết, cho xem giải thích', 'Diện tích = 0,1 × độ dài phần nằm trong [0, 10]. Dịch mà không vượt biên thì độ dài giữ nguyên.']
      ]
    }
  },
  '2.4': {
    q: 'Giữ nguyên các tổng thì ô “điện thoại và mua” còn đổi được không?',
    data: '100 khách (giả lập): 30 dùng điện thoại, 70 dùng máy tính bàn; 40 người mua, trong đó 10 người dùng điện thoại.',
    read: 'Đọc một ô là số khách có đủ cả hai đặc điểm; tổng hàng và cột nằm ở lề.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi giữ nguyên tổng hàng và cột, ô mua bằng điện thoại có thể đổi không?',
      options: [
        ['Có, và ba ô còn lại đổi theo', 'Đúng. Tổng giữ nguyên nhưng bốn ô chia lại được, nên chỉ biết các tổng chưa đủ để biết ô chung.'],
        ['Không, các tổng đã cố định mọi ô', 'Chưa đúng. Thử tăng ô này một người: hai ô cạnh giảm một và ô chéo tăng một, mọi tổng vẫn như cũ.'],
        ['Chưa biết, cho xem giải thích', 'Bảng 2×2 còn một ô tự do khi đã biết các tổng. Chọn ô đó thì ba ô kia được xác định.']
      ]
    }
  },
  '2.5': {
    q: 'Đổi số người mua trên máy tính bàn thì tỷ lệ mua của nhóm điện thoại đổi ra sao?',
    data: '30 khách dùng điện thoại, 10 người mua; 70 khách dùng máy tính bàn, 30 người mua (giả lập).',
    read: 'Khi đã biết khách dùng điện thoại, chỉ nhìn hàng điện thoại.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Nếu chỉ số người mua trên máy tính bàn thay đổi, tỷ lệ mua trong nhóm điện thoại có đổi không?',
      options: [
        ['Không, hàng điện thoại giữ nguyên', 'Đúng. Vẫn là 10/30, dù xác suất mua chung thay đổi.'],
        ['Có, vì tổng số người mua đổi', 'Chưa đúng. Mẫu số ở đây là 30 khách điện thoại, không phải cả 100 khách.'],
        ['Chưa biết, cho xem giải thích', 'Xác suất mua khi biết dùng điện thoại = 10/30. Hàng máy tính bàn không nằm trong phép chia này.']
      ]
    }
  },
  '3.1': {
    q: 'Đổi xác suất nhận thưởng thì trung bình mỗi lượt đổi ra sao?',
    data: 'Mỗi lượt nhận 100 nghìn đồng với xác suất 30%, còn lại nhận 0 đồng (giả lập).',
    read: 'Mỗi cột là một giá trị nhận được; điểm cân bằng là kỳ vọng.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Vì sao kỳ vọng 30 nghìn không có nghĩa mỗi lượt nhận đúng 30 nghìn?',
      options: [
        ['Mỗi lượt chỉ nhận 0 hoặc 100; 30 là mức trung bình dài hạn', 'Đúng. 0,3 × 100 + 0,7 × 0 = 30 nghìn, tính trên rất nhiều lượt.'],
        ['Vì 30 nghìn là giá trị hay gặp nhất', 'Chưa đúng. Giá trị hay gặp nhất là 0 đồng (70% số lượt); 30 còn không phải giá trị có thể nhận.'],
        ['Chưa biết, cho xem giải thích', 'Kỳ vọng là tổng giá trị nhân xác suất: 100 × 0,3 = 30. Từng lượt vẫn chỉ ra 0 hoặc 100.']
      ]
    }
  },
  '3.2': {
    q: 'Các số đo cách xa trung bình hơn thì phương sai đổi ra sao?',
    data: 'Ba lần đo độ trễ (giả lập): 98, 100, 102 ms, đối xứng quanh 100 ms.',
    read: 'Trung bình nằm ở giữa; độ lệch là khoảng cách từ mỗi điểm tới đó.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Hai bộ số cùng trung bình: vì sao bộ xa trung bình hơn có phương sai lớn hơn?',
      options: [
        ['Phương sai trung bình hóa bình phương khoảng lệch', 'Đúng. Lệch xa hơn thì bình phương lớn hơn; trung bình giống nhau không che được độ phân tán.'],
        ['Vì tổng các độ lệch của bộ đó lớn hơn', 'Chưa đúng. Tổng các độ lệch có dấu quanh trung bình luôn bằng 0; phải bình phương rồi mới cộng.'],
        ['Chưa biết, cho xem giải thích', 'Bình phương từng độ lệch 2, 0, 2 được tổng 8 ms²; chia n − 1 = 2 được 4 ms². Lệch càng xa, tổng này càng lớn.']
      ]
    }
  },
  '3.3': {
    q: 'Đổi phí cố định hay hệ số nhân thì độ phân tán của hóa đơn đổi ra sao?',
    data: 'Phí X có trung bình 10, phương sai 4. Hóa đơn Y = 2X + 3, trong đó 3 là phí cố định (giả lập).',
    read: 'So hàng E(Y) với hàng Var(Y) sau mỗi lần đổi a hoặc b.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Đổi Y = 2X + 3 thành Y = 2X + 10 thì độ phân tán có đổi không?',
      options: [
        ['Không, chỉ dời tâm', 'Đúng. Mọi hóa đơn cùng tăng 7 nên khoảng cách giữa chúng giữ nguyên: Var(Y) vẫn 16.'],
        ['Có, vì hóa đơn trung bình tăng thêm 7', 'Chưa đúng. Trung bình tăng nhưng mọi giá trị dời cùng nhau, nên độ phân tán không đổi.'],
        ['Chưa biết, cho xem giải thích', 'Var(aX + b) = a² Var(X). Số b không xuất hiện ở vế phải; chỉ hệ số a làm đổi phân tán.']
      ]
    }
  },
  '3.4': {
    q: 'Kéo điểm thì hệ số tương quan r đổi ra sao?',
    data: 'Ba điểm (x; y) giả lập: (−1; 1), (0; 0) và (1; 3).',
    read: 'r đo mức các điểm nằm sát một đường thẳng, không đo mọi kiểu liên hệ.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Ba điểm (−1; 1), (0; 0), (1; 1) nằm trên một đường cong. r bằng 0 có nghĩa là không có quan hệ không?',
      options: [
        ['Không, chỉ là không có xu hướng theo đường thẳng', 'Đúng. y = x² ở ba điểm này là quan hệ rõ ràng nhưng r = 0.'],
        ['Có, r bằng 0 thì hai đại lượng độc lập', 'Chưa đúng. Ở đây biết x là biết y, nên chúng không độc lập dù r = 0.'],
        ['Chưa biết, cho xem giải thích', 'Hai phía x âm và x dương cho tích lệch trái dấu, triệt tiêu nhau nên r = 0. Quan hệ cong vẫn còn đó.']
      ]
    }
  }
};
