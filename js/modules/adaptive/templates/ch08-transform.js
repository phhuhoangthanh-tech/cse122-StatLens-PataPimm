/** Bài 8.4 · Biến đổi logarit trong hồi quy: ln y = a + bx ⇒ ŷ = e^(ln ŷ), chặn y ≤ 0, phân biệt mũ vs lũy thừa và lệch đổi ngược. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { F, P, T } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'forgot-exp-back': { dim: 'K', label: 'Tính xong ln ŷ(x₀) rồi nộp thẳng số log đó mà quên lấy mũ e^(ln ŷ) về đơn vị gốc' },
  'log-nonpositive': { dim: 'C', label: 'Cố lấy ln y hoặc âm thầm xóa điểm khi dữ liệu có giá trị y ≤ 0' },
  'power-vs-exp': { dim: 'K', label: 'Nhầm mô hình hàm mũ (ln y theo x) với mô hình lũy thừa (ln y theo ln x)' },
  'retransform-bias': { dim: 'T', label: 'Tưởng e^(E[ln y]) ước lượng đúng trung bình số học khi có nhiễu, hoặc ngoại suy tăng mũ mãi mãi' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '8.4-S1-a', level: 'S1', context: 'khớp ln y tuyến tính theo x rồi đổi ngược y = e^(ln ŷ) có đơn vị rõ', structure: 'exp-log-predict-back', skills: ['forgot-exp-back', 'power-vs-exp'],
    sample: { a: 0.5, b: 0.5, x0: 4 },
    draw: drawFrom({ a: [0.5, 1.0], b: [0.5], x0: [2, 4, 6] }),
    valid: ({ a, b, x0 }) => {
      const lnY = a + b * x0; const y = Math.exp(lnY);
      return apart([lnY, y], 1);
    },
    build: ({ a, b, x0 }) => {
      const lnY = a + b * x0; const y = Math.exp(lnY);
      return {
        prompt: `${DATA}Biến đổi log cho biến y (đơn vị: giây) thành đường thẳng: ln ŷ = ${num(a, 1)} + ${num(b, 1)}x. Hãy dự đoán tại x₀ = ${x0} trên cả thang log lẫn đơn vị giây gốc.`,
        fig: F([['Phương trình thang log', `ln ŷ = ${num(a, 1)} + ${num(b, 1)}x`], [`ln ŷ(${x0})`, `=${num(lnY, 3)}`], [`ŷ(${x0}) (giây)`, `=${num(y, 3)}`]]),
        steps: [
          numQ('ln', 'K', `Trên thang log, giá trị ln ŷ(${x0}) (đơn vị ln giây) bằng bao nhiêu?`, lnY, '1', 'Thay trực tiếp x₀ vào đường thẳng ln ŷ = a + bx.',
            [`a = ${num(a, 1)}, b = ${num(b, 1)}, x₀ = ${x0}.`, 'Ô thang log.', 'ln ŷ = a + b·x₀.', `${num(a, 1)} + ${num(b, 1)}×${x0} = ${num(lnY, 3)}.`, 'Đây mới là logarit của thời gian, CHƯA phải số giây thật!'],
            { tol: 1e-3, wrongs: [['forgot-exp-back', y, 'Lấy mũ ngay ở câu hỏi thang log', 'Câu này hỏi giá trị trên thang ln y; bước sau mới đổi ngược về giây gốc!']] }),
          numQ('y', 'K', `Đổi ngược về đơn vị gốc (giây): ŷ(${x0}) = e^(ln ŷ) bằng bao nhiêu?`, y, '2', 'Tính e mũ kết quả ln ŷ vừa tìm.',
            [`e^(${num(lnY, 3)}).`, 'Ô đơn vị gốc.', 'ŷ = e^(ln ŷ).', `${num(y, 3)} giây.`, 'Đọc rõ đơn vị giây chứ không nhầm đơn vị log!', 'Luôn đối chiếu đơn vị log và đơn vị gốc trước khi báo cáo kết quả.'],
            { unit: 'giây', tol: 0.05, wrongs: [['forgot-exp-back', lnY, 'Giữ nguyên kết quả thang log mà quên lấy mũ e^(...)', `Số ${num(lnY, 3)} đang ở thang ln y (ln giây)! Đổi về giây gốc phải tính e^(${num(lnY, 3)}) = ${num(y, 3)} giây.`]] })
        ]
      };
    }
  },
  {
    id: '8.4-S1-b', level: 'S1', context: 'cảnh báo dữ liệu có một y = 0 không thể lấy ln y và không được xóa lặng lẽ', structure: 'guard-nonpositive-y', skills: ['log-nonpositive', 'retransform-bias'],
    sample: { zeroCount: 1, yPos: 3.3 },
    draw: drawFrom({ zeroCount: [1, 2], yPos: [3.3, 5.4] }),
    valid: () => true,
    build: ({ zeroCount, yPos = 3.3 }) => ({
      prompt: `${DATA}Thời gian chạy y (giây) được đo tại x = 0, 1, 2, 3, 4 và tăng nhanh theo x. Trong đó ${zeroCount} quan sát ghi y = 0 giây, các quan sát còn lại dương (ví dụ y = ${num(yPos, 1)} giây). Bạn định lấy ln(y) rồi chạy hồi quy tự động.`,
      fig: T(['x', 'y (giây)', 'ln y'], [['0', '0', 'Lỗi: ln(0) vô định (−∞)'], ['1', num(yPos, 1), `=${num(Math.log(yPos), 3)}`], ['2', '8,5', num(Math.log(8.5), 3)]]),
      steps: [
        numQ('lny', 'K', `Với điểm hợp lệ y = ${num(yPos, 1)} > 0, giá trị ln(y) bằng bao nhiêu?`, Math.log(yPos), 'r1', 'Tính logarit tự nhiên ln(y).', [`y = ${num(yPos, 1)} > 0.`, 'Hàng x = 1.', 'Tính ln(y).', `ln(${num(yPos, 1)}) = ${num(Math.log(yPos), 3)}.`, 'Lấy được ln nhờ y dương; còn y = 0 xét bước sau!'], { tol: 1e-2, wrongs: [['log-nonpositive', 0, 'Trả về 0', 'ln(1) mới bằng 0.']] }),
        pickQ('valid', 'C', 'Khi tập dữ liệu có y ≤ 0, nguyên tắc xử lý biến đổi ln y nào đúng?', [
          ['Từ chối lấy ln y trực tiếp và tuyệt đối không xóa lặng lẽ điểm y = 0; phải báo miền xác định y > 0 và xét mô hình phù hợp hơn', null, 'Đúng: log chỉ xác định cho y > 0, lặng lẽ xóa y = 0 làm thiên lệch nghiêm trọng dữ liệu!'],
          ['Lặng lẽ lọc bỏ mọi dòng có y = 0 ra khỏi bảng rồi chạy ln y bình thường', 'log-nonpositive', 'Lọc bỏ lặng lẽ những ca y = 0 (ví dụ khách hàng không mua, lỗi bằng 0) làm méo toàn bộ kết luận!'],
          ['Thay đại y = 0 thành −1 rồi lấy ln như bình thường', 'log-nonpositive', 'Số âm càng không thuộc miền xác định (0; +∞) của hàm logarit!']
        ], 'r0', 'Kiểm tra miền xác định của ln y và đạo đức xử lý điểm biên.',
        ['ln(0) vô định trong số thực.', 'Hàng x = 0.', 'Phải chặn y > 0 trước khi biến đổi log.', 'Tùy bài toán: có thể mô hình phi tuyến trực tiếp (GLM/Poisson) thay vì ép xóa điểm 0.', 'Nếu thử biến đổi ln(y + c), phải giải thích rõ ý nghĩa hằng số dịch c.', 'Kiểm lại dấu y > 0.', 'Không bao giờ âm thầm xóa điểm dữ liệu chỉ để hàm log khỏi báo lỗi.'])
      ]
    })
  },
  {
    id: '8.4-S1-c', level: 'S1', context: 'nhận diện mô hình hàm mũ từ bảng (y tăng gấp bội theo từng bước cộng x)', structure: 'identify-exp-from-table', skills: ['power-vs-exp', 'forgot-exp-back'],
    sample: { y0: 2, ratio: 2 },
    draw: drawFrom({ y0: [2, 3], ratio: [2, 3] }),
    valid: ({ y0, ratio }) => apart([Math.log(ratio), Math.log(y0) + 3 * Math.log(ratio), y0 * ratio ** 3], 0.3),
    build: ({ y0, ratio }) => {
      const slope = Math.log(ratio); const intercept = Math.log(y0);
      const ln3 = intercept + 3 * slope; const y3 = y0 * ratio ** 3;
      return {
        prompt: `${DATA}Đo được (x=0, y=${y0}), (x=1, y=${y0 * ratio}), (x=2, y=${y0 * ratio * ratio}). Khi x tăng 1, y nhân lên ${ratio} lần (ln ${ratio} ≈ ${num(slope, 4)}).`,
        fig: T(['x', 'y gốc', 'ln y'], [['0', String(y0), num(intercept, 4)], ['1', String(y0 * ratio), num(intercept + slope, 4)], ['2', String(y0 * ratio * ratio), num(intercept + 2 * slope, 4)]]),
        steps: [
          numQ('slope', 'K', 'Trên thang (x, ln y), độ dốc b của đường thẳng ln y = a + bx bằng bao nhiêu?', slope, '0.2 1.2', 'Mỗi bước x tăng 1, ln y tăng thêm một lượng cố định.',
            [`ln(y₁) − ln(y₀) = ln(${ratio}).`, 'Cột ln y.', 'b = ln(tỷ số tăng).', `b = ln(${ratio}) = ${num(slope, 4)}.`, 'Nên phương trình gốc là y = ' + y0 + '·e^(b·x).'],
            { tol: 1e-3, wrongs: [['power-vs-exp', ratio, 'Lấy luôn hệ số nhân ' + ratio + ' làm độ dốc b của ln y', `${ratio} là hệ số NHÂN trên thang gốc; trên thang ln y độ dốc là ln(${ratio}) = ${num(slope, 4)}.`]] }),
          numQ('y3', 'K', `Theo mô hình hàm mũ này, dự đoán giá trị y (thang gốc) tại x = 3 bằng bao nhiêu?`, y3, 'r2', 'Mỗi bước tăng x thêm 1 lại nhân y với ' + ratio + ' (hoặc lấy e^(ln ŷ(3))).',
            [`y(2) = ${y0 * ratio * ratio}.`, 'Hàng cuối.', 'y(3) = y(2) · tỷ số.', `y(3) = ${y3}.`, 'Khớp mô hình y = ' + y0 + '·' + ratio + '³.', 'Hàm mũ tăng cấp số nhân quy thành đường thẳng trên trục (x, ln y).'],
            { tol: 0.05, wrongs: [['forgot-exp-back', ln3, 'Quên đổi ngược e^(ln ŷ)', `${num(ln3, 4)} là ln y(3), chưa phải y(3) = ${y3}!`]] })
        ]
      };
    }
  },
  {
    id: '8.4-S2-a', level: 'S2', context: 'phân biệt hàm mũ (ln y ~ x) và hàm lũy thừa (ln y ~ ln x)', structure: 'power-law-vs-exponential', skills: ['power-vs-exp', 'log-nonpositive'],
    sample: { a: 1, b: 2 },
    draw: drawFrom({ a: [0.5, 1], b: [2, 3] }),
    valid: () => true,
    build: ({ b }) => ({
      prompt: `${DATA}Xét mô hình lũy thừa y = c · x^${b} (chỉ dùng khi CẢ x > 0 và y > 0). Khi lấy logarit tự nhiên hai vế thu được ln y = ln c + ${b}·ln x.`,
      fig: F([['Hàm mũ y = A·e^(bx)', 'Thẳng trên (x, ln y) · cần y > 0'], [`Hàm lũy thừa y = c·x^${b}`, `Thẳng trên (ln x, ln y) · cần CẢ x > 0 và y > 0`]]),
      steps: [
        numQ('slope', 'K', 'Trên hệ trục log–log (hoành là ln x, tung là ln y), độ dốc của đường thẳng là bao nhiêu?', b, '1', 'ln y = ln c + b·ln x ⇒ hệ số đứng trước ln x là độ dốc.',
          [`Số mũ của x là ${b}.`, 'Ô hai.', 'Độ dốc log–log chính là số mũ.', `Độ dốc b = ${b}.`, 'Tăng x gấp đôi ⇒ y tăng 2^' + b + ' lần!'],
          { wrongs: [['power-vs-exp', Math.exp(b), 'Lấy e^b', 'Độ dốc trên trục log–log chính là số mũ ' + b + '!']] }),
        pickQ('cond', 'C', 'Mô hình lũy thừa (ln y theo ln x) đòi hỏi điều kiện miền nào chặt hơn mô hình hàm mũ?', [
          ['Cần CẢ x > 0 VÀ y > 0 (hàm mũ chỉ cần y > 0 còn x có thể ≤ 0)', null, 'Chuẩn xác: log–log lấy ln cả x lẫn y nên x = 0 cũng không dùng được trực tiếp!'],
          ['Chỉ cần y > 0, còn x bằng 0 vẫn lấy ln(x) bình thường', 'log-nonpositive', 'ln(0) không xác định! Trong hàm lũy thừa, cả hai biến đều đi qua hàm ln.'],
          ['Hai mô hình y = A·e^(bx) và y = c·x^b giống hệt nhau trên đồ thị (x, ln y)', 'power-vs-exp', 'Trên (x, ln y) chỉ hàm mũ mới thẳng; hàm lũy thừa vẫn cong cho tới khi lấy luôn ln x!']
        ], '0 1', 'Kiểm tra hai vế đẳng thức của hai mô hình xem biến nào bị đặt trong ln(...).',
        ['Hàm mũ chỉ lấy ln y.', 'Cả hai ô.', 'Hàm lũy thừa lấy cả ln y và ln x.', 'Điều kiện hợp lệ luôn đòi hỏi đối số bên trong ln lớn hơn hẳn 0.', 'Đổi nhầm trục (x vs ln x) cho mô hình sai hẳn độ tăng trưởng ở giá trị lớn.', 'Kiểm lại chữ ln x.', 'Chọn đúng cặp trục log (bán log hay log–log) giúp phát hiện quy luật vật lý/hệ thống ngay lập tức.'])
      ]
    })
  },
  {
    id: '8.4-S2-b', level: 'S2', context: 'cảnh báo nhiễu ln y dẫn đến lệch đổi ngược e^(ln ŷ) (trung vị vs trung bình)', structure: 'retransform-smearing-bias', skills: ['retransform-bias', 'forgot-exp-back'],
    sample: { muLog: 2, errLog: 1 },
    draw: drawFrom({ muLog: [2], errLog: [1] }),
    valid: () => true,
    build: ({ muLog }) => {
      const medianY = Math.exp(muLog);
      const meanPaired = 0.5 * (Math.exp(muLog - 1) + Math.exp(muLog + 1));
      return {
        prompt: `${DATA}Biết ln y có hai giá trị cân xứng là ${muLog - 1} và ${muLog + 1}, nên trung bình thang log là E[ln y] = ${muLog}. Tính e^(E[ln y]) và trung bình thật E[y] trên thang gốc.`,
        fig: F([['E[ln y] = 2', `e^(E[ln y]) = e² = ${num(medianY, 3)}`], ['E[y] = (e¹ + e³)/2', `=${num(meanPaired, 3)} (> e²!)`]]),
        steps: [
          numQ('med', 'K', 'Giá trị e^(E[ln y]) = e² bằng bao nhiêu?', medianY, '0', 'Tính e² ≈ 7,389.',
            ['E[ln y] = 2.', 'Ô đầu.', 'Lấy mũ e^(E[ln y]).', `e^${muLog} = ${num(medianY, 3)}.`, 'Nhỏ hơn đáng kể so với (e¹ + e³)/2 ≈ 11,40!'],
            { tol: 0.02, wrongs: [['forgot-exp-back', muLog, 'Quên lấy mũ e²', 'Phải tính e².']] }),
          pickQ('bias', 'T', 'Tại sao E[y] lại lớn hơn e^(E[ln y]) khi dữ liệu có nhiễu?', [
            ['Vì hàm mũ lồi (bất đẳng thức Jensen): e^(ln ŷ) ước lượng trung vị chứ không phải trung bình số học không chệch của y', null, 'Xuất sắc: hiểu sâu lý do kỹ thuật thực tế cần hệ số hiệu chỉnh khi ước lượng tổng/trung bình chi phí sau mô hình log!'],
            ['Vì lỗi bấm sai dấu của phương trình đường thẳng', 'forgot-exp-back', 'Không phải lỗi tính; đây là tính chất toán học bất đẳng thức Jensen của hàm lồi e^z!'],
            ['Chỉ cần lọc bỏ giá trị lớn nhất để ép E[y] = e²', 'log-nonpositive', 'Không xóa dữ liệu thật chỉ để khớp tính chất sai!']
          ], '0 1', 'So e² với trung bình của e¹ và e³.',
          ['e³ tăng vọt lớn hơn nhiều mức giảm của e¹.', 'Cả hai ô.', 'Do độ cong lồi, nhiễu dương nhân mạnh hơn nhiễu âm.', 'Khi dự đoán mức trung bình chi phí/doanh thu (chứ không phải trung vị), phải lưu ý hiệu chỉnh retransformation bias.', 'Ngoài ra mô hình hàm mũ không ngoại suy lên vô tận trước giới hạn bão hòa.', 'Kiểm lại hai số 7,39 và 11,40.', 'Hiểu độ lệch đổi ngược thể hiện trình độ mô hình hóa vững vàng trên dữ liệu lệch phải.'])
        ]
      };
    }
  },
  {
    id: '8.4-S2-c', level: 'S2', context: 'cảnh báo bão hòa ngoại suy hàm mũ (tăng gấp đôi mỗi ngày không kéo dài mãi)', structure: 'exp-saturation-extrapolation', skills: ['retransform-bias', 'forgot-exp-back'],
    sample: { a: 0, b: 0.693, xNext: 5 },
    draw: drawFrom({ xNext: [5, 6] }),
    valid: () => true,
    build: ({ xNext }) => {
      const val = Math.exp(0.693 * xNext);
      return {
        prompt: `${DATA}Từ x = 0, 1, 2 tuần, số người dùng tăng gấp đôi mỗi tuần: ln ŷ = 0,693x (nghìn người). Ngoại suy hàm mũ này dự đoán tại x = ${xNext} và kiểm thực tế.`,
        fig: F([['Phương trình', 'ln ŷ = 0,693x (nghìn người)'], [`Tại x = ${xNext}`, `ln ŷ = ${num(0.693 * xNext, 3)} ⇒ ŷ ≈ ${num(val, 1)} nghìn`]]),
        steps: [
          numQ('y', 'K', `Về mặt công thức, ŷ(${xNext}) = e^(0,693×${xNext}) (nghìn người) bằng xấp xỉ bao nhiêu?`, val, '1', `Tính e^(0,693×${xNext}) ≈ 2^${xNext}.`,
            ['0,693×' + xNext + '.', 'Ô hai.', 'ŷ = e^(0,693·x).', `${num(val, 1)} nghìn.`, 'Nếu x = 30 tuần, số này vượt toàn bộ dân số Trái Đất!'],
            { tol: 0.5, wrongs: [['forgot-exp-back', 0.693 * xNext, 'Trả về giá trị thang log', 'Đó là ln ŷ, phải đổi ngược e^(...).']] }),
          pickQ('sat', 'T', 'Với chỉ 3 điểm đầu (x = 0, 1, 2), ngoại suy đường hàm mũ ra x = 30 tuần có đáng tin không?', [
            ['Không: quy luật thực tế luôn gặp bão hòa (trần thị trường/nguồn lực) nên tăng trưởng mũ không kéo dài vô hạn', null, 'Đúng: cả mẫu n = 3 quá ít để khẳng định hàm mũ lâu dài lẫn giới hạn bão hòa tự nhiên!'],
            ['Tin chắc chắn vì trên thang ln y ba điểm nằm thẳng tuyệt đối', 'retransform-bias', 'Ba điểm đầu giai đoạn bùng nổ chưa chứng minh quy luật mũ vĩnh viễn!'],
            ['Chuyển sang mô hình lũy thừa tại x = 0 để giải quyết', 'power-vs-exp', 'Tại x = 0, hàm lũy thừa dùng ln(0) bị vô định!']
          ], '0 1', 'Nhớ giới hạn bão hòa của mọi hệ thống thực và số điểm quá nhỏ (n = 3).',
          ['n = 3 rất ngắn và tăng mũ bùng nổ cực nhanh.', 'Cả hai ô.', 'Mọi thị trường đều có tổng dung lượng hữu hạn.', 'Đường cong tăng trưởng thật thường có dạng chữ S (logistic) chứ không tăng mũ mãi.', 'Chưa kể ngoại suy xa từ 2 lên 30 là rất liều lĩnh.', 'Kiểm lại thực tế.', 'Trong dữ liệu tăng trưởng, đừng bao giờ tin phép ngoại suy hàm mũ quá xa khỏi miền quan sát.'])
        ]
      };
    }
  },
  {
    id: '8.4-S3-a', level: 'S3', context: 'chuyển giao thời gian giải thuật toán theo kích thước đầu vào trên thang log', structure: 'algo-exp-log-predict', skills: ['forgot-exp-back', 'retransform-bias'], transfer: true,
    sample: { a: 0, b: 0.5, x0: 6 },
    draw: drawFrom({ a: [0, 1], b: [0.5], x0: [4, 6] }),
    valid: () => true,
    build: ({ a, b, x0 }) => {
      const lnY = a + b * x0; const y = Math.exp(lnY);
      return {
        prompt: `${DATA}Đo thời gian chạy (ms) của thuật toán quay lui với x ∈ [1; 8]: trên thang log khớp được ln ŷ = ${a} + ${num(b, 1)}x.`,
        fig: F([['Phương trình thang log', `ln ŷ = ${a} + ${num(b, 1)}x (ln ms)`], [`ln ŷ(${x0})`, `=${num(lnY, 2)}`], [`ŷ(${x0}) (ms)`, `=${num(y, 2)}`]]),
        steps: [
          numQ('ln', 'K', `Tại x = ${x0}, giá trị ln ŷ (đơn vị ln ms) bằng bao nhiêu?`, lnY, '1', 'Thay x vào phương trình.',
            [`a = ${a}, b = ${num(b, 1)}, x₀ = ${x0}.`, 'Ô hai.', 'ln ŷ = a + b·x₀.', `${a} + ${num(b, 1)}×${x0} = ${num(lnY, 2)}.`, 'Đổi sang ms ở bước tiếp theo.'],
            { tol: 1e-2, wrongs: [['forgot-exp-back', y, 'Đưa thẳng giá trị ms', 'Câu hỏi này hỏi giá trị ln ŷ trên thang log.']] }),
          numQ('y', 'K', 'Đổi ngược sang mili-giây: ŷ = e^(ln ŷ) bằng bao nhiêu ms?', y, '2', 'Lấy e mũ kết quả vừa tính.',
            [`e^(${num(lnY, 2)}).`, 'Ô ba.', 'ŷ = e^(ln ŷ).', `${num(y, 2)} ms.`, 'Cẩn thận nếu muốn ngoại suy sang x = 20 vì hàm mũ nổ cực nhanh!', 'Luôn phân biệt giá trị log và giá trị đổi ngược về đơn vị gốc.'],
            { unit: 'ms', tol: 0.1, wrongs: [['forgot-exp-back', lnY, 'Quên lấy mũ e^(ln ŷ)', 'Đọc nhầm ln ms thành ms là sai cực lớn ở thực tế!']] })
        ]
      };
    }
  },
  {
    id: '8.4-S3-b', level: 'S3', context: 'chuyển giao dữ liệu doanh thu có ngày 0 đơn hàng (y = 0) trước phép lấy log', structure: 'sales-zero-log-guard', skills: ['log-nonpositive', 'retransform-bias'], transfer: true,
    sample: { zeros: 3 },
    draw: drawFrom({ zeros: [2, 3] }),
    valid: () => true,
    build: ({ zeros }) => ({
      prompt: `${DATA}Phân tích doanh thu hàng ngày của cửa hàng nhỏ (y triệu đồng): có ${zeros} ngày lễ đóng cửa ghi nhận y = 0. Hệ thống tự động loại các ngày y = 0 để chạy mô hình ln y.`,
      fig: T(['Loại ngày', 'y', 'ln y'], [['Ngày đóng cửa (' + zeros + ' ngày)', '0', 'Vô định!'], ['Ngày mở cửa', '12', num(Math.log(12), 3)]]),
      steps: [
        pickQ('audit', 'T', 'Hệ thống tự động xóa lặng lẽ những ngày y = 0 rồi lấy ln y có sai lầm gì?', [
          ['Làm mất thông tin các ngày không doanh thu và kéo vọt mức trung bình ước lượng lên cao bất thường (selection bias)', null, 'Chuẩn xác: y ≤ 0 không xác định ln y; lặng lẽ bỏ dòng làm lệch báo cáo!'],
          ['Không sai vì 0 triệu đóng góp rất ít nên bỏ qua được', 'log-nonpositive', 'Nếu xóa ngày bằng 0, trung bình doanh thu tính ra chỉ là trung bình của NHỮNG NGÀY CÓ BÁN HÀNG!'],
          ['Cứ đổi thành ln(0) = 0 trong bảng tính', 'log-nonpositive', 'ln(0) không phải bằng 0 (ln 1 mới bằng 0)!']
        ], 'r0', 'Xét hậu quả thống kê của việc xóa lặng lẽ các quan sát y = 0.',
        ['Các dòng y = 0 bị xóa âm thầm.', 'Hàng ngày đóng cửa.', 'Điều kiện hợp lệ của ln y là mọi y > 0.', 'Khi có y = 0 tự nhiên, cần xử lý rõ ràng (mô hình hai phần hoặc chọn mô hình phù hợp) và báo cáo số ca bị loại.', 'Không âm thầm xóa dữ liệu.', 'Kiểm lại giá trị ln(1)=0 vs ln(0).', 'Nguyên tắc vàng tiền xử lý: mọi phép biến đổi phi tuyến phải kiểm tra miền xác định trước.']),
        numQ('ln1', 'K', 'Ghi nhớ nhanh: ln(1) bằng bao nhiêu (để không nhầm ln(0) = 0)?', 0, 'r1', 'e⁰ = 1.',
          ['e⁰ = 1.', 'Hàng mở cửa.', 'ln(1) = 0.', '0.', 'Còn y càng nhỏ từ 1 về 0 thì ln y tiến tới −∞ chứ không tới 0!', 'Biết giá trị mốc ln(1) = 0 giúp nhận ra điểm y = 0 không bao giờ dùng được ln(0).'],
          { tol: 1e-6, wrongs: [['log-nonpositive', 1, 'Trả về 1', 'ln(e) = 1, còn ln(1) = 0!']] })
      ]
    })
  },
  {
    id: '8.4-S3-c', level: 'S3', context: 'chuyển giao quy luật lũy thừa thời gian chạy O(n^b) trên đồ thị log–log', structure: 'complexity-power-law', skills: ['power-vs-exp', 'log-nonpositive'], transfer: true,
    sample: { expP: 2 },
    draw: drawFrom({ expP: [2, 3] }),
    valid: () => true,
    build: ({ expP }) => ({
      prompt: `${DATA}Đo thời gian thuật toán T theo kích thước n (> 0) vẽ trên trục log–log (ln n, ln T) ra đường thẳng dốc ${expP}: ln T = −4 + ${expP}·ln n.`,
      fig: F([['Phương trình log–log', `ln T = −4 + ${expP}·ln n`], ['Dạng hàm gốc', `T = e^(−4) · n^${expP}`]]),
      steps: [
        numQ('pow', 'K', 'Khi tăng kích thước n lên gấp 2 lần, thời gian T dự kiến tăng lên GẤP MẤY LẦN?', 2 ** expP, '1', `Thay n thành 2n vào T ~ n^${expP}.`,
          [`n → 2n.`, 'Ô hai.', '(2n)^' + expP + ' / n^' + expP + ' = 2^' + expP + '.', `${2 ** expP} lần.`, 'Độ dốc b trên log–log chính là bậc đa thức O(n^' + expP + ')!'],
          { wrongs: [['power-vs-exp', expP, 'Trả luôn độ dốc b', 'Độ dốc ' + expP + ' nghĩa là T tỷ lệ với n^' + expP + ', nên gấp đôi n làm T nhân 2^' + expP + ' = ' + (2 ** expP) + ' lần!']] }),
        pickQ('axis', 'C', 'Tại sao bài toán độ phức tạp đa thức O(n^' + expP + ') phải vẽ trên (ln n, ln T) chứ không phải (n, ln T)?', [
          ['Vì hàm lũy thừa n^' + expP + ' chỉ biến thành đường thẳng khi lấy ln ở CẢ hai vế (đòi hỏi n > 0 và T > 0)', null, 'Đúng: (n, ln T) biến hàm mũ thành thẳng; (ln n, ln T) biến hàm lũy thừa thành thẳng!'],
          ['Vì (n, ln T) cũng cho ra đường thẳng độ dốc ' + expP + ' y hệt', 'power-vs-exp', 'Trên (n, ln T), ln(n^' + expP + ') = ' + expP + '·ln n vẫn là đường cong logarit chứ không thẳng!'],
          ['Vì (ln n, ln T) chạy được cả với n = 0', 'log-nonpositive', 'ln(0) vô định nên cả x = n lẫn y = T đều phải dương!']
        ], '0 1', 'Viết lại công thức ln(c·n^b).',
        ['ln(c·n^b) = ln c + b·ln n.', 'Cả hai ô.', 'Biến hoành độ tuyến tính hóa là ln n.', 'Hàm mũ c·e^(bn) mới lấy hoành độ là n.', 'Phân biệt được hai hệ tọa độ này giúp kỹ sư benchmark nhận diện O(n²) vs O(2^n) rất nhanh.', 'Kiểm lại biến bên phải dấu bằng.', 'Khớp đường thẳng trên thang log đúng biến là công cụ đắc lực kiểm chứng độ phức tạp thực nghiệm.'])
      ]
    })
  },
  {
    id: '8.4-F-a', level: 'F', context: 'nền tảng tính e^x đổi ngược thang log về đơn vị gốc', structure: 'foundation-exp-back', skills: ['forgot-exp-back', 'unsure'],
    sample: { lnVal: 2 },
    draw: drawFrom({ lnVal: [1, 2, 3] }),
    valid: () => true,
    build: ({ lnVal }) => {
      const y = Math.exp(lnVal);
      return {
        prompt: `${DATA}Từ đường hồi quy log tính được ln ŷ = ${lnVal}. Đổi ngược về giá trị ŷ gốc.`,
        fig: F([['ln ŷ', String(lnVal)], ['ŷ = e^(ln ŷ)', `=${num(y, 3)}`]]),
        steps: [numQ('y', 'K', `ŷ = e^${lnVal} bằng xấp xỉ bao nhiêu?`, y, '1', 'Dùng hàm mũ cơ số e.', [`e^${lnVal}.`, 'Ô hai.', `${num(y, 3)}.`, 'Luôn thực hiện bước này trước khi đọc kết quả theo đơn vị gốc.', 'Không dừng ở con số log!', 'Phép mũ đưa kết quả từ thang log trở lại đúng đơn vị ban đầu.'], { tol: 0.02, wrongs: [['forgot-exp-back', lnVal, 'Quên lấy mũ', 'Phải tính e^(' + lnVal + ').']] })]
      };
    }
  },
  {
    id: '8.4-F-b', level: 'F', context: 'nền tảng điều kiện y > 0 của hàm ln y', structure: 'foundation-log-domain', skills: ['log-nonpositive', 'unsure'],
    sample: { yVal: 0, nTot: 10, nBad: 2 },
    draw: drawFrom({ yVal: [0, -2], nTot: [10, 12], nBad: [2, 3] }),
    valid: () => true,
    build: ({ yVal, nTot = 10, nBad = 2 }) => ({
      prompt: `${DATA}Trong bộ ${nTot} quan sát có ${nBad} điểm bị y = ${yVal} ≤ 0. Có áp dụng trực tiếp phép biến đổi ln(y) được không?`,
      fig: F([['Miền xác định ln(y)', 'Chỉ nhận y > 0'], [`Số điểm hợp lệ (> 0)`, `=${nTot - nBad} (có ${nBad} điểm y = ${yVal})`]]),
      steps: [
        numQ('validN', 'K', `Còn lại bao nhiêu điểm thỏa mãn điều kiện y > 0 trong ${nTot} quan sát?`, nTot - nBad, '1', 'Lấy tổng số điểm trừ số điểm ≤ 0.', [`${nTot} − ${nBad} = ${nTot - nBad}.`, 'Ô hai.', `${nTot - nBad}.`, 'Nhưng không được lặng lẽ xóa ' + nBad + ' điểm còn lại!', 'Xử lý đúng ở bước sau.'], { wrongs: [['log-nonpositive', nTot, 'Tính cả điểm y ≤ 0', 'Những điểm y ≤ 0 nằm ngoài miền của ln(y)!']] }),
        pickQ('ok', 'C', `Với y = ${yVal}, nhận định nào đúng?`, [
        ['Không: hàm ln(y) chỉ xác định khi y > 0; không lặng lẽ xóa dữ liệu mà phải kiểm tra lý do', null, 'Đúng: cả y = 0 lẫn y < 0 đều ngoài miền log.'],
        ['Có thể tính ln(0) = 0', 'log-nonpositive', 'ln(0) không xác định!'],
        ['Chỉ cần lấy ln(|y|)', 'log-nonpositive', 'Đổi dấu làm sai hoàn toàn bản chất biến đo âm dương.']
      ], '0 1', 'Nhớ miền xác định thực của hàm ln(y).',
      [`y = ${yVal} ≤ 0.`, 'Cả hai ô.', 'Chỉ số dương thực sự mới lấy được ln.', 'Luôn kiểm tra min(y) > 0 trong code.', 'Ghi chú minh bạch nếu dữ liệu chứa 0.', 'Kiểm lại dấu > 0.', 'Kiểm tra miền xác định giúp tránh lỗi sập mô hình hoặc thiên lệch ngầm.'])]
    })
  },
  {
    id: '8.4-F-c', level: 'F', context: 'nền tảng thay x vào phương trình ln ŷ = a + bx', structure: 'foundation-eval-ln', skills: ['power-vs-exp', 'unsure'],
    sample: { a: 1, b: 0.5, x0: 4 },
    draw: drawFrom({ a: [1, 2], b: [0.5], x0: [2, 4] }),
    valid: () => true,
    build: ({ a, b, x0 }) => {
      const lnY = a + b * x0;
      return {
        prompt: `${DATA}Cho phương trình thang log: ln ŷ = ${a} + ${num(b, 1)}x. Tính giá trị ln ŷ tại x = ${x0}.`,
        fig: F([['Phương trình', `ln ŷ = ${a} + ${num(b, 1)}x`], [`Tại x = ${x0}`, `ln ŷ = =${num(lnY, 2)}`]]),
        steps: [numQ('ln', 'K', 'Giá trị ln ŷ bằng bao nhiêu?', lnY, '1', 'Thay x trực tiếp vào biểu thức tuyến tính a + bx.', [`${a} + ${num(b, 1)}×${x0}.`, 'Ô hai.', `${num(lnY, 2)}.`, 'Đây là giá trị trên trục ln y.', 'Bước tiếp mới cần e mũ nếu hỏi y gốc.', 'Đọc giá trị trên thang log là bước trung gian trước khi đổi ngược về đơn vị gốc.'], { tol: 1e-3, wrongs: [['power-vs-exp', a + b * Math.log(x0), 'Lấy ln(x₀)', 'Đề là mô hình mũ (ln y theo x), không lấy ln(x)!']] })]
      };
    }
  }
];

export default templates;

export const contrasts = {
  'forgot-exp-back': {
    title: 'Giá trị trên thang log (ln ŷ) vs Đơn vị gốc (ŷ = e^(ln ŷ))', cases: [
      { name: 'Tính xong ln ŷ(4) = 2,5', fig: F([['Đơn vị mới là ln(giây)', 'Không được trả lời 2,5 giây!']]), hl: '0', text: 'Chỉ là giá trị trung gian trên đường thẳng log.' },
      { name: 'Đổi ngược hàm mũ', fig: F([['ŷ(4) = e^2,5 ≈ 12,18 giây', 'Khớp đúng đơn vị gốc của bài toán']]), hl: '0', text: 'Luôn dùng e^(...) để quay về đơn vị y.' }],
    ask: 'Đề hỏi kết quả trên thang ln y hay hỏi giá trị ŷ ở đơn vị gốc (cần lấy e mũ)?'
  },
  'log-nonpositive': {
    title: 'Kiểm điều kiện y > 0 vs Xóa lặng lẽ hoặc ép ln(0)', cases: [
      { name: 'Có điểm y = 0 trong bảng', fig: F([['ln(0) vô định', 'Tuyệt đối không lặng lẽ xóa dòng y = 0!']]), hl: '0', text: 'Xóa lặng lẽ gây thiên lệch chọn mẫu nghiêm trọng.' },
      { name: 'Quy trình chuẩn', fig: F([['Kiểm tra y > 0 trước', 'Dùng mô hình phù hợp với số 0 và ghi minh bạch']]), hl: '0', text: 'Bảo toàn trung thực dữ liệu.' }],
    ask: 'Mọi quan sát y có dương thực sự (> 0) chưa, hay đang bỏ lặng lẽ điểm 0?'
  },
  'power-vs-exp': {
    title: 'Hàm mũ (ln y theo x) vs Hàm lũy thừa (ln y theo ln x)', cases: [
      { name: 'Tăng gấp bội mỗi +1 x', fig: F([['y = A·e^(bx) ⇒ ln y = ln A + bx', 'Chỉ cần y > 0, hoành là x']]), hl: '0', text: 'Độ dốc b là ln(hệ số nhân).' },
      { name: 'Đa thức lũy thừa O(x^b)', fig: F([['y = c·x^b ⇒ ln y = ln c + b·ln x', 'Cần CẢ x > 0 lẫn y > 0 (log–log)']]), hl: '0', text: 'Độ dốc trên log–log là số mũ b.' }],
    ask: 'Trục hoành tuyến tính hóa ở đây là x gốc (hàm mũ) hay ln x (hàm lũy thừa)?'
  },
  'retransform-bias': {
    title: 'Lệch đổi ngược e^(E[ln y]) < E[y] & Giới hạn bão hòa', cases: [
      { name: 'Nhiễu trên ln y (±1 quanh 2)', fig: F([['e² ≈ 7,39 (trung vị)', 'Trung bình thật (e¹+e³)/2 ≈ 11,40!']]), hl: '0', text: 'Bất đẳng thức Jensen khi đổi ngược mũ.' },
      { name: 'Ngoại suy hàm mũ xa', fig: F([['3 điểm đầu nhân đôi mỗi tuần', 'Ngoại suy xa nổ tung phi thực tế (quên bão hòa)']]), hl: '0', text: 'Tăng trưởng thực luôn gặp trần bão hòa.' }],
    ask: 'Bạn có đang nhầm trung vị đổi ngược thành trung bình hay ngoại suy hàm mũ bỏ qua bão hòa?'
  }
};
contrasts.default = contrasts['forgot-exp-back'];
