/**
 * Phương án 2 · Cấu hình theo mã bài: bước E là một luồng khám phá duy nhất, thử thách nằm ở bước S.
 * Bài chưa có trong PA2 giữ nguyên ba chế độ cũ.
 */
const fmt = (v) => v.toLocaleString('vi-VN', { maximumFractionDigits: 4 });

export const PA2 = {
  '1.1': {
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
  }
};
