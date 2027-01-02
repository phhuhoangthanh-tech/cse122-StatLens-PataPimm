/**
 * 30 lời giải thích MÔ PHỎNG cho bài 1.2, không phải lời của sinh viên thật.
 * Nhãn do Claude đặt trước khi viết bộ quy tắc; cần một người dạy xác suất kiểm lại độc lập.
 * [câu, nhãn kỳ vọng, đề hỏi gì, 'giu' = câu viết cùng lúc, không chạy khi chỉnh nhưng người viết quy tắc đã nhìn thấy]
 * Đề chung: 60 người, CLB AI 30, CLB Web 25, cả hai 12. `union`: ít nhất một; `none`: không CLB nào.
 */
export const DATA = { N: 60, a: 30, b: 25, ab: 12 };
export const SENTENCES = [
  ['em cộng hai danh sách vì ai cũng tham gia', 'double-count', 'union'],
  ['lấy 30 + 25 = 55 ạ', 'double-count', 'union'],
  ['Cong het ten trong 2 danh sach lai la ra', 'double-count', 'union'],
  ['thì 30 người bên AI với 25 người bên Web, gộp lại thôi', 'double-count', 'union'],
  ['em tính tổng 2 clb', 'double-count', 'union', 'giu'],
  ['mỗi danh sách bao nhiêu tên thì đặt bấy nhiêu suất', 'double-count', 'union', 'giu'],

  ['em bỏ mấy bạn ở cả hai ra vì đã tính rồi', 'exactly-one', 'union'],
  ['30 - 12 = 18, 25 - 12 = 13, 18 + 13 = 31', 'exactly-one', 'union'],
  ['chỉ lấy người ở đúng một clb thôi', 'exactly-one', 'union'],
  ['cộng lại rồi trừ 12 hai lần vì trùng ở cả hai bên', 'exactly-one', 'union'],
  ['loại hết người trùng, còn lại thì cộng', 'exactly-one', 'union', 'giu'],
  ['k tính nhóm chung vì họ thuộc cả 2', 'exactly-one', 'union', 'giu'],

  ['không tham gia cả hai nên em lấy 60 trừ 12', 'demorgan', 'none'],
  ['60 - 12 = 48', 'demorgan', 'none'],
  ['trừ đi những bạn ở cả hai là ra bạn ko ở clb nào', 'demorgan', 'none'],
  ['ai không ở cùng lúc hai câu lạc bộ thì là không tham gia', 'demorgan', 'none'],
  ['lấy cả lớp bỏ nhóm chung ra', 'demorgan', 'none', 'giu'],
  ['phủ định của cả hai nên em lấy tổng trừ phần giao', 'demorgan', 'none', 'giu'],

  ['30 + 25 - 12 nhưng em tính nhầm', 'arith', 'union'],
  ['cộng hai danh sách rồi trừ phần chung một lần', 'arith', 'union'],
  ['30+25-12=33', 'arith', 'union'],
  ['trừ bớt 12 bạn bị đếm trùng, em bấm nhầm máy', 'arith', 'union'],
  ['18 + 12 + 13 = 42', 'arith', 'union', 'giu'],
  ['e trừ phần bị trùng đi 1 lần r mà', 'arith', 'union', 'giu'],

  ['không biết', 'unclear', 'union'],
  ['em đoán đại', 'unclear', 'union'],
  ['cộng hết nhưng không cộng ai trùng, cũng không trừ gì', 'unclear', 'union'],
  ['em thấy số đó hợp lý', 'unclear', 'union'],
  ['em vừa cộng hai danh sách vừa bỏ nhóm chung nhưng vẫn giữ họ', 'unclear', 'union', 'giu'],
  ['hình như là vậy ạ', 'unclear', 'union', 'giu']
];

/** 15 câu viết sau bản quy tắc đầu. Lần chạy đầu chỉ đúng 3/15. Các chỗ sai đã được dùng để sửa quy tắc, nên bộ này không còn là bộ giữ riêng. */
export const FRESH = [
  ['bên AI 30 suất, bên Web 25 suất là đủ', 'double-count', 'union'],
  ['em lấy số bên này thêm số bên kia', 'double-count', 'union'],
  ['55 vì có 55 bạn đăng ký', 'double-count', 'union'],
  ['mấy đứa trùng em gạch tên luôn', 'exactly-one', 'union'],
  ['18 với 13', 'exactly-one', 'union'],
  ['em nghĩ chung thì ko cần suất', 'exactly-one', 'union'],
  ['12 bạn ở cả 2 là nhóm có, còn lại là không', 'demorgan', 'none'],
  ['60 bớt đi 12', 'demorgan', 'none'],
  ['em tưởng không cả hai là không ai', 'demorgan', 'none'],
  ['em lấy 55 bớt 12 mà cộng lộn', 'arith', 'union'],
  ['18 thêm 13 thêm 12', 'arith', 'union'],
  ['đúng công thức rồi chắc sai số', 'arith', 'union'],
  ['cô chỉ vậy', 'unclear', 'union'],
  ['em chọn đại số ở giữa', 'unclear', 'union'],
  ['cộng với trừ gì đó', 'unclear', 'union']
];

/** 15 câu viết sau bản quy tắc thứ hai, KHÔNG dùng để sửa quy tắc. Đây là con số để báo cáo. */
export const UNSEEN = [
  ['em đếm hết tên trên hai tờ giấy', 'double-count', 'union'],
  ['ba mươi cộng hai lăm', 'double-count', 'union'],
  ['có bao nhiêu đăng ký thì bấy nhiêu suất', 'double-count', 'union'],
  ['cộng 2 cột lại', 'double-count', 'union'],
  ['ai ở hai nơi thì em không lấy', 'exactly-one', 'union'],
  ['55 trừ 24', 'exactly-one', 'union'],
  ['lấy phần riêng của mỗi bên thôi', 'exactly-one', 'union'],
  ['trừ nhóm chung ở cả hai phía rồi mới cộng', 'exactly-one', 'union'],
  ['lớp 60 mà 12 bạn tham gia cả hai nên trừ ra', 'demorgan', 'none'],
  ['ngoài vùng giữa ra là không tham gia', 'demorgan', 'none'],
  ['60-12', 'demorgan', 'none'],
  ['43 mới đúng mà em gõ lộn', 'arith', 'union'],
  ['30 với 25 rồi trừ người trùng', 'arith', 'union'],
  ['tại em thấy bạn em chọn vậy', 'unclear', 'union'],
  ['trừ hay cộng em cũng không chắc', 'unclear', 'union']
];
