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
  }
};
