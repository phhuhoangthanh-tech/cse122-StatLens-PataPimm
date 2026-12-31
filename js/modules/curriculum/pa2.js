/**
 * Phương án 2 · Cấu hình theo mã bài: bước E là một luồng khám phá duy nhất, thử thách nằm ở bước S.
 * Bài chưa có trong PA2 giữ nguyên ba chế độ cũ.
 */
const fmt = (v) => v.toLocaleString('vi-VN', { maximumFractionDigits: 4 });

export const PA2 = {
  '1.1': {
    same: true,
    tidy: true, /* E mặc định chỉ một thanh chính; thông số phụ, lưu tình huống, đồ thị nằm trong mục mở rộng */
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
    extCheck: {
      at: 'Câu này xét ví dụ gian lận ở dữ liệu gốc.',
      q: 'Cùng 9 vụ gian lận bị bắt, vì sao 9/99 cảnh báo lại khác 9/10 vụ gian lận?',
      options: [
        ['Một bên chia cho mọi cảnh báo, một bên chia cho vụ gian lận', 'Đúng. 9/99 cảnh báo (9 đúng, 90 nhầm) là precision; 9/10 vụ gian lận là recall.'],
        ['Hai tỷ số phải bằng nhau vì cùng 9 vụ bị bắt', 'Chưa đúng. Cùng tử số 9 nhưng tỷ số đầu chia cho mọi cảnh báo, gồm cả 90 báo nhầm.'],
        ['Chưa biết, cho xem giải thích', 'Precision: trong 99 cảnh báo có 9 đúng (≈ 9,09%). Recall: trong 10 vụ gian lận bắt được 9 (90%).']
      ]
    },
    same: true,
    q: 'Một email đã bị gắn cờ thì khả năng nó thật sự là thư rác là bao nhiêu?',
    data: '10.000 email (giả lập), 1% là thư rác. Bộ lọc gắn cờ đúng 90% thư rác và gắn nhầm 5% thư thường.',
    read: 'Xác định nhóm đang xét trước: mọi email bị gắn cờ, hay mọi thư rác.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Cùng 90 thư rác bị bắt, vì sao 90/585 lại khác 90/100?',
      options: [
        ['Một bên chia cho thư bị gắn cờ, một bên chia cho thư rác', 'Đúng. 90/585 ≈ 15,38% là precision (trong thư bị gắn cờ, bao nhiêu đúng là rác); 90/100 = 90% là recall, hay độ nhạy (trong thư rác, bắt được bao nhiêu). Chọn mẫu số như bài 1.6; 585 = 90 + 495 cộng theo hai nhóm thư như bài 1.8.'],
        ['Hai tỷ số phải bằng nhau vì cùng 90 thư rác bị bắt', 'Chưa đúng. Cùng tử số 90 nhưng mẫu số khác: 585 thư bị gắn cờ và 100 thư rác.'],
        ['Chưa biết, cho xem giải thích', 'Precision xét 585 thư bị gắn cờ: 90/585 ≈ 15,38% (mẫu số 90 + 495, cộng theo hai nhóm thư như bài 1.8). Recall xét 100 thư rác: 90/100 = 90%. Cách chọn mẫu số là của bài 1.6.']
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
      q: 'Khi giữ nguyên tổng hàng và cột, ô mua bằng điện thoại có thể đổi không? Khi nào tỷ lệ mua của nhóm này bằng tỷ lệ chung?',
      options: [
        ['Đổi được; bằng nhau khi số mua ở nhóm này đúng 40% của 30', 'Đúng. Ba ô còn lại đổi theo ô này. Tỷ lệ của nhóm điện thoại bằng tỷ lệ chung 40/100 khi ô chung bằng 0,4 × 30.'],
        ['Không, các tổng đã cố định mọi ô', 'Chưa đúng. Thử tăng ô này một người: hai ô cạnh giảm một và ô chéo tăng một, mọi tổng vẫn như cũ.'],
        ['Chưa biết, cho xem giải thích', 'Bảng 2×2 còn một ô tự do khi đã biết các tổng. Tỷ lệ mua của nhóm điện thoại bằng tỷ lệ chung khi ô chung chiếm đúng 40% của 30 khách.']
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
      q: 'Nếu mỗi lượt chỉ có thể nhận 0 hoặc 100 nghìn đồng, trung bình dài hạn có thể là 40 nghìn đồng không?',
      options: [
        ['Được, khi xác suất nhận 100 nghìn là 40%', 'Đúng. 0,4 × 100 + 0,6 × 0 = 40 nghìn. Đó là trung bình nhiều lượt, không phải mức nhận của một lượt.'],
        ['Không, vì không lượt nào nhận 40 nghìn', 'Chưa đúng. Trung bình không cần là một giá trị nhận được: 40 lượt trúng trong 100 lượt cho trung bình 40 nghìn.'],
        ['Chưa biết, cho xem giải thích', 'Kỳ vọng bằng 100 nghìn nhân xác suất nhận. Xác suất 40% cho 40 nghìn, dù từng lượt chỉ ra 0 hoặc 100.']
      ]
    }
  },
  '3.2': {
    q: 'Các số đo cách xa trung bình hơn thì phương sai đổi ra sao?',
    data: 'Ba lần đo độ trễ (giả lập): 98, 100, 102 ms, đối xứng quanh 100 ms.',
    read: 'Trung bình nằm ở giữa; độ lệch là khoảng cách từ mỗi điểm tới đó.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Các giá trị cùng cách đều một tâm. Khi đẩy chúng ra xa hơn, trung bình và phương sai thay đổi thế nào?',
      options: [
        ['Trung bình giữ nguyên, phương sai tăng', 'Đúng. Hai phía lệch như nhau nên tâm không đổi; bình phương độ lệch lớn hơn nên phương sai tăng. Trong mẫu này bộ 98, 100, 102 ms ổn định hơn bộ 80, 100, 120 ms; ba lần đo chưa đủ để kết luận cho mọi lúc.'],
        ['Cả hai cùng tăng', 'Chưa đúng. Một phía tăng bao nhiêu thì phía kia giảm bấy nhiêu, nên trung bình đứng yên.'],
        ['Chưa biết, cho xem giải thích', 'Với 98, 100, 102 ms: trung bình 100, phương sai mẫu 4. Đẩy ra 80, 100, 120: trung bình vẫn 100, phương sai mẫu 400. Trong mẫu này bộ 98, 100, 102 ms ổn định hơn bộ 80, 100, 120 ms; ba lần đo chưa đủ để kết luận cho mọi lúc.']
      ]
    }
  },
  '3.3': {
    q: 'Đổi phí cố định hay hệ số nhân thì độ phân tán của hóa đơn đổi ra sao?',
    data: 'Phí X có trung bình 10, phương sai 4. Hóa đơn Y = 2X + 3, trong đó 3 là phí cố định (giả lập).',
    read: 'So hàng E(Y) với hàng Var(Y) sau mỗi lần đổi a hoặc b.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Cộng một khoản cố định vào mọi giá trị có làm độ phân tán tăng không? Nếu nhân đôi thì sao?',
      options: [
        ['Cộng thì không; nhân đôi thì phương sai gấp 4', 'Đúng. Cộng chỉ dời tâm. Nhân đôi làm mọi khoảng cách gấp 2, nên bình phương gấp 4.'],
        ['Cộng thì không; nhân đôi thì phương sai gấp 2', 'Chưa đúng. Độ lệch chuẩn gấp 2, còn phương sai là bình phương nên gấp 4: từ 4 thành 16.'],
        ['Chưa biết, cho xem giải thích', 'Var(aX + b) = a² Var(X): b không xuất hiện, a = 2 cho gấp 4.']
      ]
    }
  },
  '3.4': {
    q: 'Kéo điểm thì hệ số tương quan r đổi ra sao?',
    data: 'Ba điểm (x; y) giả lập: (−1; 1), (0; 0) và (1; 3).',
    read: 'r đo mức các điểm nằm sát một đường thẳng, không đo mọi kiểu liên hệ.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Nếu các điểm nằm trên một đường cong rõ ràng, tương quan tuyến tính có thể bằng 0 không?',
      options: [
        ['Có, ví dụ (−1; 1), (0; 0), (1; 1)', 'Đúng. y = x² ở ba điểm này là quan hệ rõ ràng nhưng r = 0, vì hai phía triệt tiêu nhau.'],
        ['Không, có đường cong thì r phải khác 0', 'Chưa đúng. r chỉ đo xu hướng theo đường thẳng; đường cong đối xứng có thể cho r = 0.'],
        ['Chưa biết, cho xem giải thích', 'r đo liên hệ theo đường thẳng. Với ba điểm đối xứng, tích lệch hai phía trái dấu nên r = 0 dù biết x là biết y.']
      ]
    }
  },
  '4.1': {
    q: 'Đổi xác suất thành công thì khả năng “đúng hai lần” đổi ra sao?',
    data: 'Ba lần thử độc lập, mỗi lần thành công với xác suất 50% (giả lập). So “đúng hai trong ba lần” với “hai lần đầu đều thành công”.',
    read: 'Mỗi đường trên cây là một chuỗi kết quả; cộng các đường thỏa điều kiện.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Vì sao đúng hai lần thành công trong ba lượt khác với hai lượt đầu đều thành công?',
      options: [
        ['“Đúng hai” nhận ba đường và đòi lượt còn lại trượt', 'Đúng. Ghi T là thành công, B là không thành công. Với p = 0,5: đúng hai lần là TTB, TBT, BTT = 3/8; hai lượt đầu thành công là TTT, TTB = 1/4.'],
        ['Hai cách nói là một biến cố', 'Chưa đúng. BTT có đúng hai lần thành công nhưng lượt đầu trượt; TTT có hai lượt đầu thành công nhưng tới ba lần.'],
        ['Chưa biết, cho xem giải thích', 'T là thành công, B là không thành công. Đúng hai lần: ba đường (số cách chọn 2 trong 3 lượt là 3, như đếm nhóm ở bài 1.3), mỗi đường 1/8, tổng 3/8. Hai lượt đầu thành công: lượt ba tùy ý, được 1/4.']
      ]
    }
  },
  '4.2': {
    same: true,
    q: 'Rút có hoàn lại hay không thì xác suất chiếc thứ hai lỗi đổi ra sao?',
    data: 'Lô 20 linh kiện (giả lập), 5 chiếc lỗi. Lần rút đầu đã ra chiếc lỗi và không bỏ lại.',
    read: 'Đọc số chiếc còn lại và số chiếc lỗi còn lại trước lần rút thứ hai.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Sau khi rút được một sản phẩm lỗi, việc trả nó lại hộp ảnh hưởng thế nào đến lượt sau?',
      options: [
        ['Trả lại thì giữ 5/20; không trả thì còn 4/19', 'Đúng. Trả lại làm lô như cũ; không trả thì lô còn 19 chiếc với 4 chiếc lỗi.'],
        ['Không ảnh hưởng, lượt nào cũng là 5/20', 'Chưa đúng. Chỉ đúng khi trả lại. Không trả thì cả số chiếc lẫn số lỗi đều bớt một.'],
        ['Chưa biết, cho xem giải thích', 'Có hoàn lại: 5/20 = 1/4. Không hoàn lại: 4/19.']
      ]
    }
  },
  '4.3': {
    q: 'Dời ngưỡng hoặc đổi độ lệch chuẩn thì phần điểm vượt ngưỡng đổi ra sao?',
    data: 'Điểm kiểm tra theo phân phối chuẩn (giả định), trung bình 70, độ lệch chuẩn 10. Xét bài được điểm cao hơn 80.',
    read: 'Phần tô dưới đường cong là xác suất; độ cao của đường thì không.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Với đường chuẩn có tâm 70, vì sao hai vùng dưới 60 và trên 80 có diện tích bằng nhau?',
      options: [
        ['60 và 80 cách tâm như nhau, đường cong đối xứng', 'Đúng. Cả hai cách 70 một độ lệch chuẩn; mỗi đuôi khoảng 15,87%.'],
        ['Vì hai vùng dài bằng nhau trên trục điểm', 'Chưa đúng. Hai đuôi kéo dài vô hạn; lý do là đối xứng qua tâm 70.'],
        ['Chưa biết, cho xem giải thích', 'Đường chuẩn đối xứng quanh trung bình. 60 = 70 − 10 và 80 = 70 + 10 nên hai đuôi là ảnh gương của nhau.']
      ]
    }
  },
  '4.4': {
    q: 'Bỏ lại hay không bỏ lại linh kiện thì khả năng không gặp chiếc lỗi đổi ra sao?',
    data: 'Lô 20 linh kiện (giả lập), 4 chiếc lỗi. Lấy 3 lần, sau mỗi lần bỏ lại vào lô.',
    read: 'Xem thành phần lô trước mỗi lần lấy: có giữ nguyên hay không.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Cùng lấy ba sản phẩm, khi nào xác suất gặp lỗi ở lượt sau phụ thuộc lượt trước?',
      options: [
        ['Khi không bỏ lại sản phẩm đã lấy', 'Đúng. Thành phần lô đổi nên dùng siêu bội; bỏ lại thì mỗi lượt như nhau, dùng nhị thức.'],
        ['Khi lấy đúng ba sản phẩm', 'Chưa đúng. Số lượt không quyết định; cách lấy có bỏ lại hay không mới quyết định.'],
        ['Chưa biết, cho xem giải thích', 'Bỏ lại: xác suất không lỗi là 0,8³ = 0,512. Không bỏ lại: C(16,3)/C(20,3) ≈ 0,491.']
      ]
    }
  },
  '5.1': {
    q: 'Lấy thêm lượt ban ngày có giúp ta biết tỷ lệ lỗi của ca tối không?',
    data: 'Một ngày (giả lập): 700 lượt ban ngày lỗi 2%, 300 lượt ca tối lỗi 5%. Mẫu kiểm tra lấy 500 lượt, chỉ từ ban ngày.',
    read: 'So hàng ước lượng với hàng tỷ lệ lỗi thật sau mỗi thay đổi.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Mẫu đang chỉ lấy ban ngày. Thêm thật nhiều lượt ban ngày thì độ lệch so với cả ngày có hết không?',
      options: [
        ['Không, ca tối vẫn không có cơ hội vào mẫu', 'Đúng. Ước lượng vẫn quanh 2%, trong khi cả ngày là 2,9%. Đó là sai lệch bao phủ.'],
        ['Có, mẫu đủ lớn thì tự đại diện cho cả ngày', 'Chưa đúng. Cỡ mẫu lớn làm ước lượng ổn định hơn, nhưng ổn định quanh tỷ lệ của ban ngày.'],
        ['Chưa biết, cho xem giải thích', 'Lấy thêm chỉ giảm dao động. Muốn hết lệch phải lấy cả hai ca, với giả định mẫu trong mỗi ca đại diện cho ca đó.']
      ]
    }
  },
  '5.2': {
    q: 'Mức lương cao nhất tăng thì trung bình và trung vị đổi ra sao?',
    data: 'Ba mức lương (triệu đồng, giả lập): 5, 6 và 7.',
    read: 'Trung vị là số đứng giữa; trung bình chia đều tổng cho ba người.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi một mức lương tăng rất cao, vì sao trung bình thay đổi mạnh hơn trung vị trong mẫu này?',
      options: [
        ['Trung bình cộng mọi giá trị, trung vị chỉ xét vị trí giữa', 'Đúng. Lương cao nhất từ 7 lên 70: trung bình từ 6 lên 27, trung vị vẫn 6. Ở mẫu này 6 triệu mô tả người đứng giữa sát hơn 27 triệu; ba mức lương không đủ để nói về cả công ty.'],
        ['Vì trung vị bỏ hẳn giá trị cao nhất khỏi dữ liệu', 'Chưa đúng. Giá trị đó vẫn được đếm để xác định vị trí giữa; độ lớn của nó không làm số đứng giữa đổi.'],
        ['Chưa biết, cho xem giải thích', 'Tổng tăng 63 triệu chia cho 3 làm trung bình tăng 21. Số đứng giữa vẫn là 6. Ở mẫu này 6 triệu mô tả người đứng giữa sát hơn 27 triệu; ba mức lương không đủ để nói về cả công ty.']
      ]
    }
  },
  '5.3': {
    same: true,
    q: 'Đổi cỡ mỗi mẫu thì trung bình đợt dao động ra sao?',
    data: 'Tổng thể (giả lập) có trung bình 60 ms, độ lệch chuẩn 12 ms. Mỗi đợt lấy 16 quan sát độc lập rồi tính trung bình.',
    read: 'n là số quan sát trong một đợt, không phải số đợt.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Tăng số quan sát trong mỗi mẫu khác gì với lặp lại thí nghiệm nhiều lần hơn?',
      options: [
        ['Tăng n làm trung bình đợt co lại; lặp thêm chỉ cho thấy rõ hình phân phối', 'Đúng. SE = σ/√n chỉ phụ thuộc n. Số đợt không xuất hiện trong công thức.'],
        ['Giống nhau, vì đều là thu thêm số liệu', 'Chưa đúng. 1.000 đợt cỡ 16 vẫn có SE 3 ms; một đợt cỡ 64 có SE 1,5 ms.'],
        ['Chưa biết, cho xem giải thích', 'Từ n = 16 lên 64 (gấp 4), SE giảm một nửa: 3 ms còn 1,5 ms. Lặp nhiều đợt hơn không đổi SE.']
      ]
    }
  },
  '5.4': {
    q: 'Đổi chiều hiệu hoặc đổi cỡ nhóm thì hiệu và sai số chuẩn đổi ra sao?',
    data: 'Hai nhóm độc lập (giả lập): A có 16 quan sát, trung bình 8, độ lệch chuẩn 4; B có 9 quan sát, trung bình 6, độ lệch chuẩn 3.',
    read: 'So hàng hiệu trung bình với hàng SE sau mỗi thay đổi.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Đổi từ nhóm A trừ B sang B trừ A thì hiệu và sai số chuẩn thay đổi thế nào?',
      options: [
        ['Hiệu đổi dấu, sai số chuẩn giữ nguyên', 'Đúng. 8 − 6 = 2 thành −2; phương sai hai phần vẫn cộng với nhau nên SE không đổi.'],
        ['Cả hiệu lẫn sai số chuẩn đều đổi dấu', 'Chưa đúng. Sai số chuẩn là độ phân tán, không âm; phương sai của hai nhóm được cộng theo cả hai chiều.'],
        ['Chưa biết, cho xem giải thích', 'Hiệu thành −2. SE = √(16/16 + 9/9) ≈ 1,41 không phụ thuộc chiều trừ.']
      ]
    }
  },
  '5.5': {
    same: true,
    q: 'Biết hay không biết trung bình thật thì số bậc tự do khác nhau ra sao?',
    data: '10 phép đo độc lập từ tổng thể giả định chuẩn. Độ lệch được tính quanh trung bình của chính mẫu.',
    read: 'Đọc hàng bậc tự do khi bật hoặc tắt “biết trung bình thật”.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi dùng trung bình mẫu làm tâm, vì sao biết các độ lệch còn lại thì suy ra được độ lệch cuối?',
      options: [
        ['Vì tổng các độ lệch quanh trung bình mẫu luôn bằng 0', 'Đúng. Chín độ lệch đã biết quyết định độ lệch thứ 10, nên còn 9 bậc tự do.'],
        ['Vì các phép đo phụ thuộc lẫn nhau', 'Chưa đúng. Các phép đo vẫn độc lập; ràng buộc đến từ việc trung bình được tính từ chính chúng.'],
        ['Chưa biết, cho xem giải thích', 'Tổng các độ lệch quanh trung bình mẫu bằng 0. Nếu dùng trung bình thật thì không có ràng buộc đó: còn đủ 10 bậc.']
      ]
    }
  },
  '6.1': {
    q: 'Lấy mẫu khác thì con số nào đổi, con số nào đứng yên?',
    data: 'Mô phỏng thời gian xử lý (giả lập): trung bình thật 5 giây, độ lệch chuẩn 2 giây. Mẫu gốc gồm 2, 4, 6 giây.',
    read: 'μ là trung bình thật; x̄ là trung bình của mẫu đang xem.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Nếu lấy mẫu mới từ cùng tổng thể, trung bình mẫu và trung bình tổng thể có cùng thay đổi không?',
      options: [
        ['Không, chỉ trung bình mẫu đổi', 'Đúng. μ = 5 là tham số cố định; x̄ tính từ mẫu nên mỗi mẫu có thể cho một giá trị.'],
        ['Có, vì cả hai đều là trung bình', 'Chưa đúng. Đổi mẫu không đổi tổng thể: μ vẫn 5, chỉ x̄ đổi.'],
        ['Chưa biết, cho xem giải thích', 'Mẫu 2, 4, 6 cho x̄ = 4 còn μ vẫn 5. x̄ ước lượng μ, không phải lời đoán chắc chắn cho lần đo tiếp theo.']
      ]
    }
  },
  '6.2': {
    same: true,
    q: 'Đổi mức tin cậy thì độ rộng khoảng đổi ra sao?',
    data: '16 gói cà phê (giả lập) từ tổng thể gần chuẩn: trung bình mẫu 250,5 g, độ lệch chuẩn mẫu 4 g. Chưa biết độ lệch chuẩn thật nên dùng t với 15 bậc tự do.',
    read: 'Khoảng này nói về trung bình thật của mọi gói, không phải từng gói.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Với cùng một mẫu, tại sao muốn mức tin cậy cao hơn thường cần khoảng rộng hơn?',
      options: [
        ['Muốn phương pháp bắt trúng μ thường hơn thì phải chừa rộng hơn', 'Đúng. Giá trị t tới hạn lớn hơn trong khi x̄ và s giữ nguyên, nên khoảng rộng ra.'],
        ['Vì mức tin cậy cao làm dữ liệu phân tán hơn', 'Chưa đúng. Mẫu không đổi: s vẫn 4 g. Chỉ hệ số t tới hạn đổi.'],
        ['Chưa biết, cho xem giải thích', 'Độ rộng = 2 × t × SE. SE = 1 g giữ nguyên; mức tin cậy cao hơn cần t lớn hơn.']
      ]
    }
  },
  '6.3': {
    q: 'Tỷ lệ mẫu giữ nguyên mà cỡ mẫu tăng thì sai số chuẩn đổi ra sao?',
    data: '100 quan sát độc lập (giả lập) có 40 thành công. Khoảng tin cậy 95% lập theo phương pháp Wilson.',
    read: 'So hàng SE ước lượng với hai cận của khoảng.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Giữ tỷ lệ mẫu 40%, tăng số quan sát từ 100 lên 400 làm sai số chuẩn thay đổi thế nào?',
      options: [
        ['Giảm còn một nửa', 'Đúng. SE = √(0,4 × 0,6 / n): n gấp 4 thì SE chia 2.'],
        ['Giảm còn một phần tư', 'Chưa đúng. n nằm dưới dấu căn nên gấp 4 chỉ làm SE giảm một nửa.'],
        ['Chưa biết, cho xem giải thích', 'SE từ khoảng 0,049 còn khoảng 0,0245 vì √4 = 2.']
      ]
    }
  },
  '6.4': {
    q: 'Đổi chiều phép trừ thì khoảng của hiệu đổi ra sao?',
    data: 'Khoảng tin cậy cho hiệu thời gian “cũ − mới” từ 1 đến 3 giây (giả lập).',
    read: 'Mốc 0 trên trục nghĩa là hai phiên bản không chênh nhau.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Đảo thứ tự hai nhóm thì khoảng ước lượng đổi ra sao? Kết luận về việc chứa 0 có đổi không?',
      options: [
        ['Thành [−3; −1], vẫn không chứa 0', 'Đúng. Hai cận đổi dấu và đổi chỗ; khoảng đối xứng qua 0 nên kết luận chứa 0 giữ nguyên.'],
        ['Thành [−1; −3], và nay chứa 0', 'Chưa đúng. Cận dưới phải nhỏ hơn cận trên: [−3; −1]. Khoảng này vẫn nằm hẳn một phía của 0.'],
        ['Chưa biết, cho xem giải thích', 'Lấy đối của [1; 3] được [−3; −1]. Chiều trừ chỉ đổi dấu, không đổi việc 0 nằm trong hay ngoài.']
      ]
    }
  },
  '6.5': {
    q: 'Muốn sai số biên nhỏ hơn thì cần thêm bao nhiêu quan sát?',
    data: 'Độ lệch chuẩn đã biết là 10, quy ước z = 2 (giả lập). Sai số biên mong muốn là 2.',
    read: 'Cỡ mẫu luôn làm tròn lên số nguyên.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi giữ độ tin cậy và độ lệch chuẩn, muốn giảm một nửa biên sai số cần tăng cỡ mẫu thế nào?',
      options: [
        ['Gấp bốn lần', 'Đúng. n = (zσ/E)²: E chia 2 thì n nhân 4, từ 100 thành 400.'],
        ['Gấp đôi', 'Chưa đúng. Gấp đôi n chỉ giảm biên sai số còn khoảng 0,71 lần vì n nằm dưới dấu căn.'],
        ['Chưa biết, cho xem giải thích', 'E = zσ/√n. Muốn E còn một nửa thì √n gấp đôi, tức n gấp bốn.']
      ]
    }
  },
  '7.1': {
    q: 'Cùng một p-value, đổi mức α đã chọn thì quyết định đổi ra sao?',
    data: 'Một kiểm định (giả lập) cho p-value = 0,04. Mức ý nghĩa 5% được chọn trước khi xem dữ liệu.',
    read: 'So p-value với α: p không lớn hơn α thì bác bỏ H₀.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Cùng kết quả p = 0,04, hai kế hoạch đặt ngưỡng 5% và 1% trước khi thu dữ liệu có cùng quyết định không?',
      options: [
        ['Không: ở 5% bác bỏ H₀, ở 1% chưa bác bỏ', 'Đúng. 0,04 ≤ 0,05 nhưng 0,04 > 0,01. Ngưỡng phải chọn trước khi xem dữ liệu.'],
        ['Có, vì cùng dữ liệu thì phải cùng quyết định', 'Chưa đúng. Quyết định còn phụ thuộc ngưỡng đã định: 0,04 không vượt 0,05 nhưng vượt 0,01.'],
        ['Chưa biết, cho xem giải thích', 'Bác bỏ khi p ≤ α. Với 5% thì bác bỏ, với 1% thì chưa. p không phải xác suất H₀ đúng.']
      ]
    }
  },
  '7.2': {
    q: 'Trung bình mẫu dịch đi thì thống kê t và quyết định đổi ra sao?',
    data: 'Gói hàng công bố 250 g (giả lập). Cân 16 gói: trung bình 248 g, độ lệch chuẩn mẫu 4 g. Kế hoạch đặt trước: một phía (thiếu cân), α = 5%.',
    read: 'So t với giá trị tới hạn của kế hoạch đã chọn trước.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Kiểm tra đóng thiếu so với 250 g khác gì kiểm tra đóng lệch theo cả hai hướng?',
      options: [
        ['Một phía chỉ tìm bằng chứng ở phía thấp hơn 250 g', 'Đúng. Toàn bộ 5% đặt ở một đuôi (tới hạn −1,753); hai phía chia 2,5% mỗi đuôi nên ngưỡng xa hơn.'],
        ['Hai cách luôn cho cùng vùng bác bỏ', 'Chưa đúng. Cùng α nhưng hai phía chia đôi cho hai đuôi, nên giá trị tới hạn khác nhau.'],
        ['Chưa biết, cho xem giải thích', 'Câu hỏi thiếu cân có H₁: μ < 250. Câu hỏi đóng lệch có H₁: μ ≠ 250. Chọn trước khi cân.']
      ]
    }
  },
  '7.3': {
    q: 'Ghép sai người thì sai số chuẩn của hiệu đổi ra sao?',
    data: '20 người được đo trước và sau (giả lập), hiệu trung bình 2. Ghép sai nghĩa là số đo sau bị hoán vòng giữa một số người.',
    read: 'Mỗi hiệu lấy số đo trước và sau của một người.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Tại sao phải ghép kết quả trước và sau của đúng cùng một người?',
      options: [
        ['Để khác biệt giữa người với người bị trừ đi trong từng hiệu', 'Đúng. Ghép đúng cho các hiệu ít dao động; ghép sai giữ trung bình nhưng làm SE phình ra.'],
        ['Vì ghép sai làm hiệu trung bình thay đổi', 'Chưa đúng. Hoán vị số đo sau không đổi tổng nên hiệu trung bình giữ nguyên; thứ đổi là SE.'],
        ['Chưa biết, cho xem giải thích', 'Kết luận chỉ dùng cặp đúng ID. Ghép sai trộn khác biệt giữa người vào hiệu nên SE lớn hơn.']
      ]
    }
  },
  '7.4': {
    q: 'Số thành công đổi thì thống kê z so với giả thuyết đổi ra sao?',
    data: 'H₀: tỷ lệ thành công bằng 0,5. Trong 100 quan sát độc lập có 60 thành công (giả lập).',
    read: 'So hàng SE dưới H₀ với hàng SE ước lượng.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi kiểm tra giả thuyết tỷ lệ bằng 50%, tại sao tính độ lệch chuẩn của tỷ lệ mẫu theo giả thuyết đó?',
      options: [
        ['Vì phép kiểm hỏi: nếu H₀ đúng thì kết quả này lạ đến đâu', 'Đúng. SE = √(0,5 × 0,5 / 100) = 0,05 nên z = 2. Cần n·p₀ và n·(1 − p₀) đủ lớn để xấp xỉ chuẩn.'],
        ['Vì tỷ lệ mẫu 60% đã bị tính sai', 'Chưa đúng. Tỷ lệ mẫu vẫn đúng; nó nằm ở tử số. Mẫu số mô tả dao động khi giả định H₀.'],
        ['Chưa biết, cho xem giải thích', 'Mọi tính toán của phép kiểm đặt trong giả định H₀, nên dùng p₀ = 0,5. SE ước lượng 0,049 dùng cho khoảng tin cậy.']
      ]
    }
  },
  '7.5': {
    extCheck: {
      at: 'Câu này xét ví dụ mở rộng 10% và 15%.',
      q: 'Tỷ lệ nhấp từ 10% lên 15% tăng bao nhiêu điểm phần trăm và bao nhiêu phần trăm so với ban đầu?',
      options: [
        ['5 điểm phần trăm, tăng 50%', 'Đúng. 15 − 10 = 5 điểm phần trăm; 5/10 = 50% so với ban đầu.'],
        ['Tăng 5%', 'Chưa đúng. 5 là chênh tuyệt đối, tính bằng điểm phần trăm; so với mức 10% là tăng 50%.'],
        ['Chưa biết, cho xem giải thích', 'Chênh tuyệt đối 5 điểm phần trăm, tăng tương đối 50%.']
      ]
    },
    q: 'Đổi cỡ mẫu mỗi bản thì độ bất định của hiệu đổi ra sao?',
    data: 'Thử nghiệm A/B chia ngẫu nhiên (giả lập), mỗi bản 1.000 người: A có 100 người chuyển đổi, B có 130 người.',
    read: 'So chênh tuyệt đối, tăng tương đối và khoảng tin cậy.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Tỷ lệ chuyển đổi từ 10% lên 13% tăng bao nhiêu điểm phần trăm và bao nhiêu phần trăm so với ban đầu?',
      options: [
        ['3 điểm phần trăm, tăng 30%', 'Đúng. 13 − 10 = 3 điểm phần trăm; 3/10 = 30% so với ban đầu.'],
        ['Tăng 3%', 'Chưa đúng. 3 là chênh tuyệt đối, tính bằng điểm phần trăm. So với mức 10% ban đầu là tăng 30%.'],
        ['Chưa biết, cho xem giải thích', 'Chênh tuyệt đối 3 điểm phần trăm, tăng tương đối 30%. Độ bất định xem ở khoảng tin cậy, không suy ra chỉ từ hai tỷ lệ.']
      ]
    }
  },
  '8.1': {
    q: 'Kéo điểm ngoại lệ thì hệ số tương quan đổi ra sao?',
    data: 'Năm điểm (1; 2), (2; 3), (3; 5), (4; 4), (5; 6) và một điểm xa (10; 10) (giả lập).',
    read: 'So r của cả sáu điểm với r khi bỏ điểm xa.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Một điểm nằm xa các điểm còn lại có thể làm thay đổi hướng đường xu thế ra sao?',
      options: [
        ['Có thể làm r yếu đi hoặc đổi cả dấu', 'Đúng. Hạ tung độ điểm xa đủ thấp thì r chuyển từ dương sang âm. Một đám điểm đi lên có thể do x làm y tăng, hoặc do một biến nền kéo cả hai cùng tăng; riêng r không phân biệt được.'],
        ['Không đáng kể, vì chỉ là một trong sáu điểm', 'Chưa đúng. Điểm xa về hoành độ có sức kéo lớn; thử đặt tung độ của nó bằng 0.'],
        ['Chưa biết, cho xem giải thích', 'Điểm ở xa x̄ góp tích lệch lớn. Tương quan còn lại cũng có thể do một biến nền; riêng r không chứng minh nhân quả.']
      ]
    }
  },
  '8.2': {
    q: 'Dời đường dự báo thì phần dư và tổng bình phương đổi ra sao?',
    data: 'Ba điểm (1; 3), (2; 5), (3; 7) (giả lập) và đường ŷ = 2x + 1.',
    read: 'Phần dư là khoảng cách theo phương đứng từ điểm tới đường.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Hai sai số bằng nhau nhưng trái dấu cộng lại bằng 0. Điều đó có chứng tỏ đường thẳng khớp hoàn hảo không?',
      options: [
        ['Không, phải xét tổng bình phương', 'Đúng. +2 và −2 cộng bằng 0 nhưng tổng bình phương là 8.'],
        ['Có, tổng sai số bằng 0 là không còn sai số', 'Chưa đúng. Sai số dương và âm triệt tiêu nhau; từng điểm vẫn lệch khỏi đường.'],
        ['Chưa biết, cho xem giải thích', 'Với ba điểm này, ŷ = 2x + 1 cho SSE = 0. Dịch đường lên 1 thì SSE = 3.']
      ]
    }
  },
  '8.3': {
    q: 'Độ nhiễu tăng dần thì hình phần dư đổi ra sao?',
    data: 'Tám phần dư (giả lập) xếp theo giá trị dự đoán, từng cặp đối nhau nên trung bình bằng 0.',
    read: 'Nhìn độ rộng của đám phần dư từ trái sang phải, không chỉ trung bình.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Nếu phần dư xòe rộng khi giá trị dự đoán tăng, giả định nào cần xem lại?',
      options: [
        ['Phương sai sai số không đổi', 'Đúng. Hình phễu gợi nghi vấn phương sai thay đổi, dù trung bình phần dư vẫn 0.'],
        ['Trung bình sai số bằng 0', 'Chưa đúng. Từng cặp đối nhau nên trung bình vẫn 0; thứ đổi là độ phân tán.'],
        ['Chưa biết, cho xem giải thích', 'Đồ thị chỉ gợi nghi vấn phương sai không đều; cần kiểm thêm trước khi kết luận.']
      ]
    }
  },
  '8.4': {
    q: 'Đổi hệ số tăng thì bước trên thang log đổi ra sao?',
    data: 'Số người dùng (giả lập) ngày đầu là 100, mỗi kỳ nhân 2: 100, 200, 400, 800.',
    read: 'Trên thang log, mỗi bước là ln của hệ số nhân.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Vì sao dãy 100, 200, 400, 800 có khoảng cách đều nhau khi chuyển sang log tự nhiên?',
      options: [
        ['Mỗi số bằng số trước nhân 2, nên log tăng thêm ln 2', 'Đúng. ln(2v) = ln v + ln 2 ≈ ln v + 0,693.'],
        ['Vì log biến mọi dãy tăng thành đường thẳng', 'Chưa đúng. Chỉ dãy nhân đều mới thành cộng đều; dãy cộng đều sau log thì không.'],
        ['Chưa biết, cho xem giải thích', 'Nhân đều thành cộng đều sau khi lấy log. Số 0 hoặc số âm không có ln.']
      ]
    }
  },
  '8.5': {
    q: 'Sai số chuẩn đổi thì khoảng tin cậy của hệ số dốc đổi ra sao?',
    data: 'Hệ số dốc ước lượng 0,6 với sai số chuẩn 0,283, bậc tự do 3, t tới hạn 3,182 (giả lập).',
    read: 'Xem mốc 0 nằm trong hay ngoài khoảng.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Khi giữ hệ số dốc và bậc tự do, tăng sai số chuẩn có thể làm khoảng tin cậy chứa 0 không?',
      options: [
        ['Có, khoảng rộng ra quanh 0,6', 'Đúng. Khoảng là 0,6 ± 3,182 × SE; SE đủ lớn thì cận dưới xuống dưới 0.'],
        ['Không, vì ước lượng vẫn là 0,6', 'Chưa đúng. Tâm giữ nguyên nhưng nửa độ rộng tỷ lệ với SE.'],
        ['Chưa biết, cho xem giải thích', 'Khoảng chứa 0 khi 3,182 × SE ≥ 0,6. Lúc đó kiểm định hai phía ở mức 5% chưa bác bỏ hệ số bằng 0; không phải đã chứng minh bằng 0.']
      ]
    }
  },
  '8.6': {
    q: 'Dời x₀ thì hai khoảng quanh đường hồi quy đổi ra sao?',
    data: 'Đường ŷ = 2,2 + 0,6x khớp từ 5 điểm (1; 2), (2; 4), (3; 5), (4; 4), (5; 5) (giả lập), mức tin cậy 95%.',
    read: 'So nửa rộng khoảng cho trung bình với khoảng cho một quan sát mới tại cùng x₀.',
    check: {
      at: 'Câu này xét dữ liệu gốc của bài.',
      q: 'Với cùng một giá trị đầu vào, vì sao dự đoán một cá nhân thường kém chính xác hơn ước lượng trung bình nhóm?',
      options: [
        ['Cá nhân còn có dao động riêng quanh trung bình', 'Đúng. Khoảng cá nhân cộng thêm s² nên rộng hơn khi sai số dương.'],
        ['Vì mỗi cá nhân có một đường hồi quy khác', 'Chưa đúng. Cùng một đường được dùng; khác ở chỗ quan sát mới còn lệch khỏi trung bình.'],
        ['Chưa biết, cho xem giải thích', 'Khoảng cho trung bình chỉ gồm bất định của đường; khoảng cá nhân cộng thêm biến thiên của quan sát mới. Ngoài [1; 5] là ngoại suy.']
      ]
    }
  }
};

/* Bố cục E gọn (xem e-lab.js, pa.tidy) bật theo từng đợt nghiệm thu; thêm mã bài vào đây khi mở rộng. */
for (const code of ['1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8']) PA2[code].tidy = true;
for (const code of ['2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '3.3', '3.4']) PA2[code].tidy = true;
for (const code of ['4.1', '4.2', '4.3', '4.4', '5.1', '5.2', '5.3', '5.4', '5.5']) PA2[code].tidy = true;
for (const code of ['6.1', '6.2', '6.3', '6.4', '6.5', '7.1', '7.2', '7.3', '7.4', '7.5']) PA2[code].tidy = true;
for (const code of ['8.1', '8.2', '8.3', '8.4', '8.5', '8.6']) PA2[code].tidy = true;

/** Câu nối cuối bài: ý vừa biết và điều học tiếp. */
export const BRIDGE = {
  '1.1': 'Bạn đã biết liệt kê kết quả và dùng trọng số của từng nhánh. Tiếp theo: gộp các kết quả thành biến cố và ghép chúng bằng hợp, giao, phần bù.',
  '1.2': 'Bạn đã tách được các miền của hai biến cố. Tiếp theo: đếm số kết quả trong một biến cố khi không thể liệt kê hết.',
  '1.3': 'Bạn đã biết khi nào thứ tự được tính. Tiếp theo: gán xác suất cho kết quả, kể cả khi chúng không đồng khả năng.',
  '1.4': 'Bạn đã phân biệt mô hình xác suất với tần suất quan sát. Tiếp theo: tính xác suất “ít nhất một” mà không đếm trùng.',
  '1.5': 'Bạn đã trừ phần giao một lần. Tiếp theo: khi đã biết một điều xảy ra, mẫu số thay đổi ra sao.',
  '1.6': 'Bạn đã chọn đúng nhóm tham chiếu. Tiếp theo: khi nào biết điều này không làm đổi xác suất điều kia.',
  '1.7': 'Bạn đã phân biệt độc lập với xung khắc. Tiếp theo: ghép nhiều nguồn khác quy mô thành một xác suất chung.',
  '1.8': 'Bạn đã cộng đóng góp của từng nguồn. Tiếp theo: đảo chiều câu hỏi, từ kết quả suy ra nguồn bằng định lý Bayes.',
  '2.1': 'Bạn đã cập nhật xác suất khi có cảnh báo. Tiếp theo: gán số cho kết quả để có biến ngẫu nhiên rời rạc.',
  '2.2': 'Bạn đã lập được phân phối của số lần thành công. Tiếp theo: đại lượng liên tục như thời gian chờ, nơi xác suất là diện tích.',
  '2.3': 'Bạn đã đọc xác suất bằng diện tích. Tiếp theo: theo dõi hai biến cùng lúc.',
  '2.4': 'Bạn đã đọc ô chung và tổng biên. Tiếp theo: cố định một biến rồi xem phân phối của biến còn lại.',
  '2.5': 'Bạn đã chuẩn hóa phân phối trong một nhóm. Tiếp theo: tóm tắt một phân phối bằng giá trị trung bình dài hạn.',
  '3.1': 'Bạn đã tính được kỳ vọng. Tiếp theo: hai phương án cùng kỳ vọng có thể dao động khác nhau, đo bằng phương sai.',
  '3.2': 'Bạn đã đo được độ phân tán. Tiếp theo: đổi đơn vị hoặc cộng phí cố định thì trung bình và phương sai đổi ra sao.',
  '3.3': 'Bạn đã biến đổi một biến. Tiếp theo: đo hai biến cùng biến thiên bằng hiệp phương sai và tương quan.',
  '3.4': 'Bạn đã đọc được tương quan và giới hạn của nó. Tiếp theo: các mô hình đếm số lần thành công, bắt đầu từ nhị thức.',
  '4.1': 'Bạn đã đếm số đường trong phép thử độc lập. Tiếp theo: rút không hoàn lại thì xác suất đổi sau mỗi lượt.',
  '4.2': 'Bạn đã cập nhật lô sau mỗi lượt rút. Tiếp theo: mô hình cho đại lượng liên tục hình chuông.',
  '4.3': 'Bạn đã chuẩn hóa và tính xác suất đuôi. Tiếp theo: chọn mô hình từ cơ chế sinh dữ liệu.',
  '4.4': 'Bạn đã chọn được mô hình theo giả định. Tiếp theo: dữ liệu lấy từ ai, và cách lấy có thể làm lệch thế nào.',
  '5.1': 'Bạn đã nhận ra sai lệch do khung lấy mẫu. Tiếp theo: tóm tắt một mẫu đã lấy bằng trung bình, trung vị và phương sai.',
  '5.2': 'Bạn đã tóm tắt được một mẫu. Tiếp theo: trung bình của nhiều mẫu khác nhau dao động ra sao.',
  '5.3': 'Bạn đã biết sai số chuẩn giảm theo căn của cỡ mẫu. Tiếp theo: độ bất định khi so hai trung bình.',
  '5.4': 'Bạn đã tính được độ bất định của một hiệu. Tiếp theo: chính phương sai mẫu cũng dao động.',
  '5.5': 'Bạn đã xác định được bậc tự do. Tiếp theo: dùng một mẫu để ước lượng tham số chưa biết.',
  '6.1': 'Bạn đã phân biệt tham số với số ước lượng. Tiếp theo: kèm một khoảng để nói độ bất định của trung bình.',
  '6.2': 'Bạn đã lập khoảng cho trung bình. Tiếp theo: khoảng cho một tỷ lệ.',
  '6.3': 'Bạn đã lập khoảng cho một tỷ lệ. Tiếp theo: khoảng cho chênh lệch giữa hai nhóm.',
  '6.4': 'Bạn đã đọc khoảng của một hiệu quanh mốc 0. Tiếp theo: cần bao nhiêu quan sát để khoảng đủ hẹp.',
  '6.5': 'Bạn đã tính được cỡ mẫu theo sai số biên. Tiếp theo: từ ước lượng sang quyết định bằng kiểm định giả thuyết.',
  '7.1': 'Bạn đã đặt giả thuyết và ngưỡng trước khi xem dữ liệu. Tiếp theo: áp dụng cho một trung bình.',
  '7.2': 'Bạn đã kiểm định một trung bình. Tiếp theo: so hai trung bình, độc lập hoặc ghép cặp.',
  '7.3': 'Bạn đã chọn đúng cách ghép khi so trung bình. Tiếp theo: kiểm định một tỷ lệ.',
  '7.4': 'Bạn đã kiểm định một tỷ lệ theo giá trị cam kết. Tiếp theo: so hai tỷ lệ trong thử nghiệm A/B.',
  '7.5': 'Bạn đã so hai tỷ lệ và đọc độ bất định. Tiếp theo: khi biến giải thích là số, bắt đầu từ biểu đồ phân tán.',
  '8.1': 'Bạn đã đọc đám điểm mà không vội kết luận nhân quả. Tiếp theo: chọn đường thẳng khớp nhất bằng bình phương tối thiểu.',
  '8.2': 'Bạn đã khớp được đường thẳng. Tiếp theo: xem phần dư để biết đường thẳng có hợp lý không.',
  '8.3': 'Bạn đã chẩn đoán được phần dư. Tiếp theo: khi quan hệ cong, đổi thang đo rồi mới khớp.',
  '8.4': 'Bạn đã tuyến tính hóa được một quan hệ cong. Tiếp theo: độ dốc ước lượng chắc đến mức nào.',
  '8.5': 'Bạn đã đọc khoảng cho hệ số góc. Tiếp theo: dự đoán cho trung bình và cho một trường hợp mới.',
  '8.6': 'Bạn đã đi từ đếm kết quả đến ước lượng, kiểm định và dự báo. Ôn lại bằng chế độ Ôn thi & Kiểm tra chương.'
};

/** Bài mà bước E đổi tình huống: nêu đại lượng tương ứng với bước L. */
export const FROM_L = {
  '1.4': 'Ở bước L là ba máy trọng số 5 : 3 : 2. Vòng quay 10 ô giữ đúng ý đó: ô ghi A ứng với phần trọng số của máy A, mỗi lượt quay ứng với một yêu cầu.',
  '1.5': 'Ở bước L là phiên gặp lỗi giao diện hoặc lỗi API. Ở đây “bị chậm” và “sai dữ liệu” đóng vai hai loại lỗi đó, “bị cả hai” là phần giao; số liệu mới.',
  '1.7': 'Ở bước L là hai máy hỏng hay không. Ở đây “dùng điện thoại” và “đã mua” đóng vai hai biến cố, đếm trên 100 người để thấy được phần giao.',
  '1.8': 'Ở bước L là ba mô hình chia nhau yêu cầu. Ở đây hai xưởng đóng vai các nguồn: tỷ lệ sản lượng là trọng số, tỷ lệ sản phẩm lỗi là tỷ lệ lỗi của từng nguồn.',
  '2.2': 'Ở bước L, X là số lần thử lại. Ở đây X là số lần gửi thành công trong hai lần: vẫn là biến đếm, mỗi giá trị có một xác suất.',
  '2.3': 'Ở bước L là độ trễ đều trên đoạn từ 0 đến 0,5 giây. Ở đây là thời gian chờ đều từ 0 đến 10 phút: cùng mô hình, đổi thang để kéo được khoảng.',
  '2.4': 'Ở bước L chia theo nhóm nhanh, chậm và thành công, lỗi. Ở đây chia theo thiết bị và mua, không mua: vẫn là bảng hai chiều có tổng biên.',
  '2.5': 'Ở bước L là yêu cầu qua WiFi hoặc mạng di động, thành công hoặc lỗi. Ở đây loại thiết bị đóng vai loại mạng, còn mua hay không đóng vai kết quả của yêu cầu.',
  '3.1': 'Ở bước L là chi phí 0,5 hoặc 2 đơn vị theo mô hình được chọn. Ở đây tiền nhận 100 hoặc 0 nghìn đồng đóng vai giá trị của X, xác suất đóng vai tỷ lệ định tuyến.',
  '3.3': 'Cùng công thức Y = 2X + 3 như bước L. Riêng trung bình của X đổi từ 5 thành 10; phương sai vẫn là 4.',
  '3.4': 'Ở bước L là tải và độ trễ gần như thẳng hàng. Ở đây là ba điểm x, y không đơn vị, chọn để thấy quan hệ cong mà r có thể bằng 0.',
  '4.3': 'Ở bước L là khối lượng gói cà phê. Ở đây điểm kiểm tra đóng vai đại lượng chuẩn: trung bình 70 và độ lệch chuẩn 10 thay cho 250 g và 4 g.',
  '4.4': 'Ở bước L là đếm yêu cầu đến theo thời gian. Ở đây là đếm linh kiện lỗi khi lấy từ một lô: cơ chế sinh dữ liệu khác nên mô hình khác.',
  '5.1': 'Ở bước L mẫu lệch giữa điện thoại và máy tính. Ở đây mẫu lệch giữa ca ngày và ca tối: nhóm bị lấy thiếu là ca tối.',
  '5.4': 'Ở bước L đo hai lần trên cùng thiết bị (ghép cặp). Ở đây là hai nhóm độc lập, nên phương sai của hiệu cộng từ hai nhóm.',
  '6.1': 'Ở bước L ước lượng một tỷ lệ đúng từ 100 câu. Ở đây ước lượng một trung bình từ vài lần đo: tham số thật vẫn cố định, ước lượng đổi theo mẫu.',
  '6.3': 'Ở bước L mô hình đúng 8 trong 10 ảnh. Ở đây là 40 thành công trong 100 quan sát: cùng bài toán khoảng cho một tỷ lệ, số khác.',
  '6.4': 'Cùng hiệu thời gian “cũ − mới” như bước L, nhưng cận đổi thành 1 và 3 giây để dịch được qua mốc 0.',
  '6.5': 'Ở bước L là sai số biên của một tỷ lệ. Ở đây là sai số biên của một trung bình có σ = 10: cùng câu hỏi cần bao nhiêu quan sát, đại lượng ước lượng khác.',
  '7.1': 'Ở bước L p-value khoảng 0,067 với hai ngưỡng 10% và 5%. Ở đây p-value 0,04 và bạn tự đổi ngưỡng.',
  '7.3': 'Ở bước L là thời gian thử hai phiên bản A và B. Ở đây là số đo trước và sau của 20 người: xem kỹ ai được đo ở mỗi điều kiện.',
  '7.4': 'Ở bước L cam kết tỷ lệ lỗi 10% trên 200 yêu cầu. Ở đây mốc là 50% trên 100 quan sát; vẫn lấy sai số chuẩn theo tỷ lệ trong H₀.',
  '8.1': 'Ở bước L là bốn điểm tải và độ trễ. Ở đây là một tập điểm khác, gồm năm điểm gần nhau và một điểm xa, để xem điểm xa kéo r ra sao.',
  '8.2': 'Ở bước L so hai đường cho ba điểm. Ở đây là ba điểm khác nằm đúng trên y = 2x + 1, rồi bạn dời đường đi.',
  '8.3': 'Ở bước L là ba phần dư có tổng bằng 0. Ở đây là tám phần dư, tổng vẫn bằng 0 nhưng độ rộng đổi được.',
  '8.4': 'Ở bước L là lượt truy cập theo ngày. Ở đây là số người dùng theo kỳ: vẫn là một đại lượng ban đầu 100 đổi qua từng mốc thời gian, số liệu khác.'
};
