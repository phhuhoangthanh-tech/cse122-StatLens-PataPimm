/**
 * Bàn phím: dữ liệu phím và các phép sửa văn bản thuần (text, caret) → { text, caret }.
 * `ins` chèn chữ; `act` là tên thao tác do panel cung cấp callback. `shift` là chức năng thứ hai.
 */
const key = (id, label, name, does, shift) => ({ id, label, name, ...does, ...(shift ? { shift } : {}) });
const ins = (text) => ({ ins: text });
const act = (name) => ({ act: name });
const alt = (label, name, does) => ({ label, name, ...does });

export const KEY_GROUPS = [
  { name: 'Điều khiển', cols: 6, keys: [
    key('shift', 'SHIFT', 'SHIFT: chọn chức năng thứ hai của phím kế tiếp', act('shift')),
    key('angle', 'DEG', 'Đổi đơn vị góc độ và radian', act('angle')),
    key('left', '◀', 'Con trỏ sang trái', act('left')), key('right', '▶', 'Con trỏ sang phải', act('right')),
    key('del', 'DEL', 'Xóa một ký hiệu trước con trỏ', act('del')), key('ac', 'AC', 'Xóa phép tính đang nhập', act('ac'))
  ] },
  { name: 'Hàm', cols: 6, keys: [
    key('sqrt', '√', 'Căn bậc hai', ins('√('), alt('∛', 'Căn bậc ba', ins('∛('))),
    key('square', 'x²', 'Bình phương', ins('²'), alt('x³', 'Lập phương', ins('³'))),
    key('power', 'xʸ', 'Lũy thừa', ins('^'), alt('ⁿ√', 'Căn bậc n, viết bậc trước dấu chấm phẩy', ins('ⁿ√('))),
    key('inverse', 'x⁻¹', 'Nghịch đảo', ins('⁻¹'), alt('|x|', 'Giá trị tuyệt đối', ins('abs('))),
    key('fraction', 'a/b', 'Phân số', ins('/')),
    key('convert', 'S⇔D', 'Đổi kết quả giữa phân số và thập phân', act('convert')),
    key('ln', 'ln', 'Logarit tự nhiên', ins('ln('), alt('eˣ', 'e mũ x', ins('e^'))),
    key('log', 'log', 'Logarit cơ số 10', ins('log('), alt('10ˣ', '10 mũ x', ins('10^'))),
    key('sin', 'sin', 'sin', ins('sin('), alt('sin⁻¹', 'Hàm ngược của sin', ins('sin⁻¹('))),
    key('cos', 'cos', 'cos', ins('cos('), alt('cos⁻¹', 'Hàm ngược của cos', ins('cos⁻¹('))),
    key('tan', 'tan', 'tan', ins('tan('), alt('tan⁻¹', 'Hàm ngược của tan', ins('tan⁻¹('))),
    key('pi', 'π', 'Số pi', ins('π'), alt('e', 'Số e', ins('e'))),
    key('factorial', 'n!', 'Giai thừa', ins('!')),
    key('ncr', 'nCr', 'Tổ hợp', ins('C'), alt('nPr', 'Chỉnh hợp', ins('P'))),
    key('phi', 'Φ', 'Diện tích bên trái của phân phối chuẩn tắc', ins('Φ('), alt('t(;)', 'Mật độ Student t: t(x;ν)', ins('t('))),
    key('semicolon', ';', 'Dấu chấm phẩy ngăn đối số', ins(';')),
    key('exp', 'EXP', 'Nhân 10 mũ', ins('E')),
    key('ans', 'Ans', 'Kết quả gần nhất, chưa làm tròn', ins('Ans'))
  ] },
  { name: 'Bộ nhớ', cols: 4, keys: [
    key('mplus', 'M+', 'Cộng kết quả vào bộ nhớ', act('mplus')), key('mminus', 'M−', 'Trừ kết quả khỏi bộ nhớ', act('mminus')),
    key('mr', 'MR', 'Gọi bộ nhớ', ins('M')), key('mc', 'MC', 'Xóa bộ nhớ', act('mc'))
  ] },
  { name: 'Số và phép tính', cols: 5, big: true, keys: [
    ...['7', '8', '9'].map((d) => key(`d${d}`, d, d, ins(d))), key('divide', '÷', 'Chia', ins('÷')), key('percent', '%', 'Phần trăm: chia cho 100', ins('%')),
    ...['4', '5', '6'].map((d) => key(`d${d}`, d, d, ins(d))), key('times', '×', 'Nhân', ins('×')), key('open', '(', 'Mở ngoặc', ins('(')),
    ...['1', '2', '3'].map((d) => key(`d${d}`, d, d, ins(d))), key('minus', '−', 'Trừ hoặc dấu âm', ins('−')), key('close', ')', 'Đóng ngoặc', ins(')')),
    key('d0', '0', '0', ins('0')), key('comma', ',', 'Dấu phẩy thập phân', ins(',')), key('sign', '±', 'Đổi dấu số ở con trỏ', act('sign')), key('plus', '+', 'Cộng', ins('+')), key('equals', '=', 'Tính', act('equals'))
  ] }
];
export const KEYS = Object.fromEntries(KEY_GROUPS.flatMap((g) => g.keys).map((k) => [k.id, k]));

/** Phím hay dùng theo chương, không theo bài: gợi ý công cụ mà không chỉ ra cách giải của một đề. */
export const CHAPTER_KEYS = {
  1: ['fraction', 'percent', 'factorial', 'ncr'], 2: ['fraction', 'percent', 'square', 'ans'], 3: ['square', 'sqrt', 'fraction', 'mplus'],
  4: ['ncr', 'power', 'ln', 'phi'], 5: ['sqrt', 'square', 'phi', 'ans'], 6: ['sqrt', 'phi', 'ans', 'mplus'],
  7: ['sqrt', 'phi', 'fraction', 'ans'], 8: ['square', 'sqrt', 'fraction', 'mplus']
};

export const insertText = ({ text, caret }, piece) => ({ text: text.slice(0, caret) + piece + text.slice(caret), caret: caret + piece.length });

/** Mỗi lần DEL hoặc ◀ ▶ đi qua trọn một ký hiệu như “sin⁻¹(” thay vì từng chữ. */
const UNITS = ['sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'sin(', 'cos(', 'tan(', 'abs(', 'log(', 'Ans', 'ⁿ√(', 'ln(', 'Φ(', '√(', '∛(', 't(', '⁻¹'];
const unitBefore = (text, caret) => UNITS.find((u) => text.slice(0, caret).endsWith(u))?.length ?? Math.min(1, caret);
const unitAfter = (text, caret) => UNITS.find((u) => text.slice(caret).startsWith(u))?.length ?? Math.min(1, text.length - caret);
export const moveLeft = ({ text, caret }) => ({ text, caret: caret - unitBefore(text, caret) });
export const moveRight = ({ text, caret }) => ({ text, caret: caret + unitAfter(text, caret) });
export const deleteBack = ({ text, caret }) => {
  const from = caret - unitBefore(text, caret);
  return { text: text.slice(0, from) + text.slice(caret), caret: from };
};

/** Đổi dấu số đang ở con trỏ: 5 → (−5) → 5. Luôn có ngoặc để (−2)² không thành −2². */
export function toggleSign({ text, caret }) {
  const wrapped = /\(−([\d.,E]+|Ans|M|π|e)\)$/.exec(text.slice(0, caret));
  if (wrapped) {
    const from = caret - wrapped[0].length;
    return { text: text.slice(0, from) + wrapped[1] + text.slice(caret), caret: from + wrapped[1].length };
  }
  const head = /([\d.,]+(?:E[−+-]?\d+)?|Ans|M|π|e)$/.exec(text.slice(0, caret))?.[0] || '';
  const tail = /^[\d.,]+$/.test(head) ? /^[\d.,]*/.exec(text.slice(caret))[0] : '';
  if (!head) return insertText({ text, caret }, '−');
  const from = caret - head.length;
  const piece = `(−${head}${tail})`;
  return { text: text.slice(0, from) + piece + text.slice(caret + tail.length), caret: from + piece.length };
}
