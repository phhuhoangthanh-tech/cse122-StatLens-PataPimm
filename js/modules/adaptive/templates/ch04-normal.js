/** Bài 4.3 · Phân phối Chuẩn N(μ, σ²) và chuẩn hóa Z. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { normalCDF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'wrong-tail': { dim: 'C', label: 'Đọc nhầm đuôi trái Φ(z) thành đuôi phải 1 − Φ(z) (hoặc ngược lại)' },
  'z-formula': { dim: 'K', label: 'Đảo dấu (μ − x)/σ hoặc chia cho σ² thay vì σ khi chuẩn hóa Z' },
  'point-vs-interval': { dim: 'C', label: 'Nghĩ xác suất tại một điểm P(X = x) của biến liên tục > 0' },
  'normal-assumed': { dim: 'T', label: 'Mặc định mọi dữ liệu đều tuân theo phân phối Chuẩn mà không kiểm tra hình dạng' }
};
const DATA = 'Dữ liệu giả lập. ';
const n4 = (v) => num(v, 4);
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '4.3-S1-a', level: 'S1', context: 'khối lượng gói hàng vượt ngưỡng trên', structure: 'right-tail-z', skills: ['wrong-tail', 'z-formula', 'point-vs-interval'],
    sample: { mu: 250, sd: 4, x: 254 },
    draw: drawFrom({ mu: [200, 250, 300], sd: [4, 5, 10], x: [205, 254, 255, 260, 310] }),
    valid: ({ mu, sd, x }) => { const z = (x - mu) / sd; return z >= 0.5 && z <= 2.5 && apart([1 - normalCDF(z, 0, 1), normalCDF(z, 0, 1)], 0.1); },
    build: ({ mu, sd, x }) => {
      const z = (x - mu) / sd; const left = normalCDF(z, 0, 1); const right = 1 - left;
      return {
        prompt: `${DATA}Giả sử khối lượng gói hàng X ~ N(${mu}; ${sd}²). Tính xác suất một gói nặng HƠN ${x} g.`,
        fig: F([['Tham số', `μ = ${mu}, σ = ${sd}`], ['Điểm chuẩn Z', `=(${x}−${mu})/${sd} = ${n2(z)}`], ['Đuôi trái Φ(z)', n4(left)], ['Đuôi phải P(X > x)', `=${n4(right)}`]]),
        steps: [
          numQ('z', 'K', `Tính điểm chuẩn hóa z = (${x} − ${mu}) / ${sd}?`, z, '0 1', 'Trừ trung bình μ rồi chia cho độ lệch chuẩn σ (không phải σ²).',
            [`x = ${x}, μ = ${mu}, σ = ${sd}.`, 'Hai ô đầu.', 'z = (x − μ) / σ.', `(${x} − ${mu}) / ${sd} = ${n2(z)}`, 'Dương vì x > μ.'],
            { tol: 0.02, wrongs: [['z-formula', -z, 'Tính (μ − x)/σ', 'x > μ nên z phải dương.'], ['z-formula', (x - mu) / (sd * sd), 'Chia cho σ²', 'Phải chia cho độ lệch chuẩn σ.']] }),
          numQ('prob', 'K', `Biết Φ(${n2(z)}) = ${n4(left)}. Tính xác suất đuôi phải P(X > ${x})?`, right, '2 3', 'Đuôi phải bằng 1 − Φ(z).',
            [`Φ(z) = ${n4(left)} là diện tích bên trái.`, 'Hai ô cuối.', 'P(X > x) = 1 − Φ(z).', `1 − ${n4(left)} = ${n4(right)}`, 'Nhỏ hơn 0,5 vì x > μ.', 'Luôn đối chiếu dấu > hay < với hình vẽ để tránh đọc nhầm đuôi.'],
            { pct: true, tol: 0.002, wrongs: [['wrong-tail', left, 'Lấy luôn Φ(z)', 'Φ(z) là diện tích bên TRÁI; đề hỏi lớn hơn (đuôi phải).']] })
        ]
      };
    }
  },
  {
    id: '4.3-S1-b', level: 'S1', context: 'thời gian chạy dưới ngưỡng bên trái trung bình', structure: 'left-tail-neg-z', skills: ['wrong-tail', 'z-formula', 'point-vs-interval'],
    sample: { mu: 50, sd: 5, x: 45 },
    draw: drawFrom({ mu: [50, 60, 100], sd: [5, 10], x: [40, 45, 50, 55, 85, 90] }),
    valid: ({ mu, sd, x }) => { const z = (x - mu) / sd; return z <= -0.5 && z >= -2.5 && apart([normalCDF(z, 0, 1), 1 - normalCDF(z, 0, 1)], 0.1); },
    build: ({ mu, sd, x }) => {
      const z = (x - mu) / sd; const left = normalCDF(z, 0, 1); const right = 1 - left;
      return {
        prompt: `${DATA}Giả sử X ~ N(${mu}; ${sd}²). Tính xác suất P(X < ${x}).`,
        fig: F([['z = (x − μ)/σ', `=${n2(z)}`], ['Đuôi trái P(X < x)', `=${n4(left)}`], ['Đuôi phải P(X > x)', n4(right)]]),
        steps: [
          numQ('z', 'K', 'Điểm chuẩn hóa z bằng bao nhiêu?', z, '0', 'Vì x < μ nên z mang dấu âm.',
            [`x = ${x} < μ = ${mu}, σ = ${sd}.`, 'Ô đầu.', 'z = (x − μ)/σ.', `(${x} − ${mu})/${sd} = ${n2(z)}`, 'Âm vì nằm bên trái tâm.'],
            { tol: 0.02, wrongs: [['z-formula', -z, 'Bỏ dấu trừ', 'x < μ phải cho z âm.'], ['z-formula', (x - mu) / (sd * sd), 'Chia cho σ²', 'Phải chia cho σ.']] }),
          numQ('prob', 'K', `Biết Φ(${n2(-z)}) = ${n4(right)}. Tính P(X < ${x}) = Φ(${n2(z)})?`, left, '1 2', 'Nhờ đối xứng: Φ(−|z|) = 1 − Φ(|z|).',
            [`Φ(${n2(-z)}) = ${n4(right)}.`, 'Hai ô cuối.', 'Đuôi trái bên dưới μ phải < 0,5.', `1 − ${n4(right)} = ${n4(left)}`, 'Khớp trực giác: nhỏ hơn 0,5.', 'Tính đối xứng quanh μ giúp tính mọi xác suất đuôi âm chỉ từ một bảng Φ dương.'],
            { pct: true, tol: 0.002, wrongs: [['wrong-tail', right, 'Lấy luôn Φ(|z|)', 'x < μ nên diện tích bên trái phải nhỏ hơn 0,5.']] })
        ]
      };
    }
  },
  {
    id: '4.3-S1-c', level: 'S1', context: 'xác suất tại đúng một điểm của biến Chuẩn', structure: 'point-prob-zero', skills: ['point-vs-interval', 'wrong-tail', 'z-formula'],
    sample: { mu: 100, sd: 10, x: 100 },
    draw: drawFrom({ mu: [50, 100, 250], sd: [5, 10], x: [50, 100, 250] }),
    valid: ({ mu, x }) => mu === x,
    build: ({ mu, sd, x }) => ({
      prompt: `${DATA}Biến liên tục X ~ N(${mu}; ${sd}²). Xét xác suất P(X = ${x}) tại đúng tâm phân phối.`,
      fig: F([['Tại một điểm', `P(X = ${x}) = 0`], ['Dấu ≤ và <', `P(X ≤ ${x}) = P(X < ${x}) = 0,5`]]),
      steps: [
        numQ('p0', 'K', `Xác suất P(X = ${x}) bằng bao nhiêu?`, 0, '0', 'Một đoạn thẳng bề rộng 0 có diện tích bằng 0.',
          ['X là biến liên tục.', 'Ô đầu.', 'Với mọi biến liên tục, P(X = a) = 0.', 'Diện tích tại một điểm = 0', 'Dù mật độ f(μ) cao nhất, xác suất tại đúng 1 điểm vẫn là 0.'],
          { wrongs: [['point-vs-interval', 0.5, 'Trả lời 0,5', '0,5 là P(X ≤ μ), không phải P(X = μ).']] }),
        pickQ('eq', 'C', `So sánh P(X ≤ ${x}) và P(X < ${x}) đối với biến Chuẩn:`, [
          ['Bằng nhau (đều bằng 0,5) vì P(X = x) = 0', null, 'Đúng: dấu bằng ở biên không thêm diện tích cho biến liên tục.'],
          ['P(X ≤ x) lớn hơn vì có thêm điểm x', 'point-vs-interval', 'Điểm đơn lẻ có xác suất 0.'],
          ['Cả hai đều bằng 0', 'wrong-tail', 'Nửa bên trái của đường cong Chuẩn có diện tích 0,5.']
        ], '0 1', 'Cộng thêm 0 có làm đổi kết quả không?',
        [`P(X ≤ ${x}) = P(X < ${x}) + P(X = ${x}) = 0,5 + 0.`, 'Hai ô.', 'Biến liên tục không phân biệt < và ≤.', 'Trái ngược với Nhị thức hay Siêu bội (biến rời rạc).', 'Luôn kiểm biến đang xét là rời rạc hay liên tục.', 'Diện tích là xác suất, chiều cao là mật độ.', 'Hiểu P(X = x) = 0 giúp tránh nhầm lẫn giữa giá trị mật độ f(x) và xác suất.'])
      ]
    })
  },
  {
    id: '4.3-S2-a', level: 'S2', context: 'tính xác suất rơi trong khoảng [a; b]', structure: 'interval-prob', skills: ['wrong-tail', 'z-formula', 'point-vs-interval'],
    sample: { mu: 100, sd: 10, a: 90, b: 110 },
    draw: drawFrom({ mu: [100, 200], sd: [10, 20], a: [90, 180], b: [110, 220] }),
    valid: ({ mu, sd, a, b }) => a < mu && b > mu && (b - mu) / sd === 1 && (mu - a) / sd === 1,
    build: ({ mu, sd, a, b }) => {
      const p1 = normalCDF(1, 0, 1); const p_1 = normalCDF(-1, 0, 1); const mid = p1 - p_1;
      return {
        prompt: `${DATA}Điểm số X ~ N(${mu}; ${sd}²). Tính xác suất rơi vào khoảng [${a}; ${b}] (tức μ ± 1σ).`,
        fig: F([['z của hai biên', `z₁ = −1, z₂ = +1`], ['Φ(1) và Φ(−1)', `${n4(p1)} và ${n4(p_1)}`], ['P(a ≤ X ≤ b)', `=${n4(mid)}`]]),
        steps: [
          numQ('mid', 'K', `Biết Φ(1) = ${n4(p1)} và Φ(−1) = ${n4(p_1)}. Tính P(${a} ≤ X ≤ ${b})?`, mid, '1 2', 'Lấy diện tích trái tới biên trên trừ diện tích trái tới biên dưới: Φ(z₂) − Φ(z₁).',
            [`z₁ = −1, z₂ = +1.`, 'Hai ô cuối.', 'P(a ≤ X ≤ b) = Φ(z₂) − Φ(z₁).', `${n4(p1)} − ${n4(p_1)} = ${n4(mid)}`, 'Khớp quy tắc 68% trong ±1σ.'],
            { pct: true, tol: 0.002, wrongs: [['wrong-tail', p1, 'Chỉ lấy Φ(1)', 'Còn phải trừ phần đuôi trái bên dưới z₁ = −1.'], ['wrong-tail', 1 - mid, 'Tính phần ngoài khoảng', 'Đề hỏi nằm TRONG khoảng.']] }),
          numQ('out', 'K', `Xác suất nằm NGOÀI khoảng [${a}; ${b}] là bao nhiêu?`, 1 - mid, '2', 'Lấy 1 trừ phần trong khoảng.',
            [`Phần trong khoảng = ${n4(mid)}.`, 'Ô cuối.', 'P(ngoài) = 1 − P(trong).', `1 − ${n4(mid)} = ${n4(1 - mid)}`, 'Chia đều hai đuôi, mỗi đuôi ≈ 15,87%.', 'Xác suất trên một khoảng luôn bằng hiệu hai diện tích tích lũy Φ(z₂) − Φ(z₁).'],
            { pct: true, tol: 0.002, wrongs: [['wrong-tail', p_1, 'Chỉ lấy một đuôi', 'Nằm ngoài gồm cả đuôi trái lẫn đuôi phải.']] })
        ]
      };
    }
  },
  {
    id: '4.3-S2-b', level: 'S2', context: 'so sánh hai thí sinh ở hai kỳ thi khác thang điểm', structure: 'compare-z-scores', skills: ['z-formula', 'wrong-tail', 'normal-assumed'],
    sample: { xA: 82, muA: 70, sdA: 6, xB: 85, muB: 75, sdB: 10 },
    draw: drawFrom({ xA: [82, 85], muA: [70], sdA: [6, 5], xB: [85, 88], muB: [75], sdB: [10] }),
    valid: ({ xA, muA, sdA, xB, muB, sdB }) => (xA - muA) / sdA > (xB - muB) / sdB + 0.3 && xB > xA,
    build: ({ xA, muA, sdA, xB, muB, sdB }) => {
      const zA = (xA - muA) / sdA; const zB = (xB - muB) / sdB;
      return {
        prompt: `${DATA}An thi môn A được ${xA} điểm (lớp N(${muA}; ${sdA}²)). Bình thi môn B được ${xB} điểm (lớp N(${muB}; ${sdB}²)).`,
        fig: T(['Thí sinh', 'Điểm x', 'μ và σ', 'Điểm Z'], [['An (môn A)', xA, `${muA}; ${sdA}`, `=${n2(zA)}`], ['Bình (môn B)', xB, `${muB}; ${sdB}`, `=${n2(zB)}`]]),
        steps: [
          numQ('zA', 'K', 'Điểm chuẩn hóa Z của An là bao nhiêu?', zA, 'r0', 'Tính (xA − μA) / σA.',
            [`xA = ${xA}, μA = ${muA}, σA = ${sdA}.`, 'Hàng An.', 'Z = (x − μ)/σ.', `(${xA} − ${muA})/${sdA} = ${n2(zA)}`, 'Cao hơn trung bình lớp 2 độ lệch chuẩn.'],
            { tol: 0.02, wrongs: [['z-formula', xA - muA, 'Quên chia σA', 'Phải chia σ để đổi sang đơn vị độ lệch chuẩn.']] }),
          pickQ('who', 'T', `Dù điểm thô của Bình (${xB}) cao hơn An (${xA}), ai đứng ở vị trí tương đối cao hơn trong lớp mình?`, [
            [`An, vì Z(An) = ${n2(zA)} > Z(Bình) = ${n2(zB)}`, null, 'Đúng: Z cho phép so sánh vị trí trên hai thang đo khác nhau.'],
            ['Bình, vì điểm thô cao hơn', 'z-formula', 'Môn B có trung bình và độ lệch chuẩn lớn hơn.'],
            ['Không so được dù đã có μ và σ', 'normal-assumed', 'Khi cả hai gần Chuẩn, điểm Z đặt hai bạn về cùng một thước đo.']
          ], 'c3', 'So cột Điểm Z.',
          [`Z(An) = ${n2(zA)} > Z(Bình) = ${n2(zB)}.`, 'Cột Z.', 'Z đo khoảng cách tới trung bình theo đơn vị σ.', 'An nằm ở phân vị cao hơn hẳn trong môn A.', 'Lưu ý: so sánh phân vị này dựa trên giả định hai phân phối cùng dạng (gần Chuẩn).', 'Luôn kiểm tra phân phối có bị lệch mạnh không.', 'Chuẩn hóa Z đặt các thang đo khác nhau về cùng một hệ quy chiếu chuẩn.'])
        ]
      };
    }
  },
  {
    id: '4.3-S2-c', level: 'S2', context: 'tìm ngưỡng ngược từ phân vị z', structure: 'inverse-normal', skills: ['z-formula', 'wrong-tail', 'point-vs-interval'],
    sample: { mu: 500, sd: 20 },
    draw: drawFrom({ mu: [250, 500, 600], sd: [10, 20, 25] }),
    valid: () => true,
    build: ({ mu, sd }) => {
      const z = 1.645; const x = mu + z * sd;
      return {
        prompt: `${DATA}Dung lượng pin X ~ N(${mu}; ${sd}²). Muốn tìm ngưỡng x sao cho chỉ có 5% pin vượt trên x (biết z₀,₉₅ ≈ 1,645).`,
        fig: F([['Đuôi phải 5%', 'Đuôi trái = 95% ⇒ z = +1,645'], ['Công thức ngược', `x = μ + z·σ = ${mu} + 1,645×${sd}`], ['Ngưỡng x', `=${n2(x)}`]]),
        steps: [
          numQ('x', 'K', 'Ngưỡng x bằng bao nhiêu?', x, '1 2', 'Đảo công thức z = (x − μ)/σ thành x = μ + z·σ.',
            [`μ = ${mu}, σ = ${sd}, z = +1,645.`, 'Hai ô cuối.', 'x = μ + z·σ.', `${mu} + 1,645 × ${sd} = ${n2(x)}`, `Lớn hơn μ vì chỉ 5% nằm phía trên.`],
            { tol: 0.2, wrongs: [['wrong-tail', mu - z * sd, 'Dùng dấu trừ μ − z·σ', '5% ở đuôi PHẢI ⇒ x nằm phía trên μ (+z).'], ['z-formula', mu + z * sd * sd, 'Nhân σ² thay vì σ', 'Phải nhân độ lệch chuẩn σ.']] }),
          pickQ('sign', 'C', 'Nếu đổi đề thành “chỉ có 5% pin THẤP HƠN ngưỡng x”, ta đổi dấu z thế nào?', [
            ['Đổi thành z = −1,645 nên x = μ − 1,645·σ', null, 'Đúng: đuôi trái 5% nằm đối xứng phía dưới μ.'],
            ['Giữ nguyên z = +1,645', 'wrong-tail', 'Bên dưới trung bình thì z phải âm.'],
            ['Chia z cho 2', 'z-formula', 'Tính đối xứng chỉ đổi dấu, giữ nguyên độ lớn |z|.']
          ], '0 1', 'Nhớ tính đối xứng quanh μ.',
          ['Đuôi trái 5% đối xứng với đuôi phải 5%.', 'Hai ô đầu.', 'z₀,₀₅ = −z₀,₉₅ = −1,645.', 'Ngưỡng mới nhỏ hơn μ đúng 1,645σ.', 'Vẽ phác đường cong để không bao giờ nhầm dấu z.', 'Kiểm lại: x < μ khi đuôi trái < 50%.', 'Tìm ngưỡng ngược x = μ + z·σ là thao tác cốt lõi khi thiết lập chuẩn chất lượng.'])
        ]
      };
    }
  },
  {
    id: '4.3-S3-a', level: 'S3', transfer: true, context: 'dữ liệu thu nhập lệch phải mạnh không theo Chuẩn', structure: 'skewed-non-normal', skills: ['normal-assumed', 'wrong-tail', 'z-formula'],
    sample: { mu: 15, sd: 12 },
    draw: drawFrom({ mu: [12, 15, 20], sd: [10, 12, 15] }),
    valid: ({ mu, sd }) => mu - 2 * sd < 0,
    build: ({ mu, sd }) => ({
      prompt: `${DATA}Thu nhập tháng (triệu đồng, luôn ≥ 0) của một nhóm có trung bình μ = ${mu}, SD = ${sd} (nhiều người lương 8–10 triệu, vài người lương 80 triệu). Một bạn dùng N(${mu}; ${sd}²) để ước lượng phân vị.`,
      fig: F([['Trung bình − 2σ', `=${mu - 2 * sd} < 0 (vô lý cho thu nhập)`], ['Hình dạng thực', 'Lệch phải mạnh, bị chặn ở 0']]),
      steps: [
        numQ('lo2', 'K', 'Theo mô hình Chuẩn, mốc μ − 2σ bằng bao nhiêu triệu đồng?', mu - 2 * sd, '0', 'Tính μ − 2·σ.',
          [`μ = ${mu}, σ = ${sd}.`, 'Ô đầu.', 'μ − 2σ.', `${mu} − 2×${sd} = ${mu - 2 * sd}`, 'Số âm — vô lý cho thu nhập!'],
          { unit: 'triệu', wrongs: [['z-formula', mu + 2 * sd, 'Cộng 2σ thay vì trừ', 'Mốc dưới là μ − 2σ.']] }),
        pickQ('diag', 'T', 'Tại sao không nên áp dụng phân phối Chuẩn cho dữ liệu thu nhập này?', [
          ['Dữ liệu bị chặn ở 0 và lệch phải mạnh; mô hình Chuẩn còn gán xác suất dương cho thu nhập âm', null, 'Đúng: Chuẩn là đối xứng trên (−∞; +∞), không khớp dữ liệu lệch mạnh.'],
          ['Vì độ lệch chuẩn lớn hơn 5', 'z-formula', 'Chuẩn cho phép σ bất kỳ > 0; vấn đề là hình dạng lệch và chặn 0.'],
          ['Vì thu nhập là số rời rạc', 'normal-assumed', 'Vấn đề cốt lõi là tính bất đối xứng nặng; không thể mặc định Chuẩn.']
        ], '0 1', 'Nhìn giá trị μ − 2σ.',
        [`μ − 2σ = ${mu - 2 * sd} < 0.`, 'Cả hai ô.', 'Kiểm tra tính đối xứng và miền giá trị trước khi giả định Chuẩn.', 'Dữ liệu thu nhập thường hợp với phân phối Lognormal hơn.', 'Dùng Chuẩn cho dữ liệu lệch làm sai nghiêm trọng xác suất đuôi.', 'Luôn vẽ histogram trước khi dùng bảng Z.', 'Kiểm tra miền giá trị và độ lệch là chốt chặn chống lạm dụng phân phối Chuẩn.'])
      ]
    })
  },
  {
    id: '4.3-S3-b', level: 'S3', transfer: true, context: 'giảm độ lệch chuẩn để giảm tỷ lệ phế phẩm', structure: 'six-sigma-quality', skills: ['z-formula', 'wrong-tail', 'normal-assumed'],
    sample: { mu: 250, tol: 8, sd1: 4, sd2: 2 },
    draw: drawFrom({ mu: [250], tol: [8, 10], sd1: [4, 5], sd2: [2] }),
    valid: ({ tol, sd1, sd2 }) => sd1 > sd2 && tol / sd1 === 2,
    build: ({ mu, tol, sd1, sd2 }) => {
      const z1 = tol / sd1; const z2 = tol / sd2;
      return {
        prompt: `${DATA}Gói hàng đạt chuẩn nếu khối lượng nằm trong [${mu - tol}; ${mu + tol}] g (giả sử X ~ N(${mu}; σ²)). Ban đầu σ₁ = ${sd1} g; sau cải tiến máy σ₂ = ${sd2} g.`,
        fig: T(['Giai đoạn', 'σ (g)', 'Biên theo Z', 'Ngoài chuẩn'], [['Trước', sd1, `±${n2(z1)}`, `${num(200 * (1 - normalCDF(z1, 0, 1)), 2)}%`], ['Sau cải tiến', sd2, `±${n2(z2)}`, `${num(200 * (1 - normalCDF(z2, 0, 1)), 4)}%`]]),
        steps: [
          numQ('z2', 'K', `Sau cải tiến (σ₂ = ${sd2} g), biên trên ${mu + tol} g tương ứng điểm Z bằng bao nhiêu?`, z2, 'r1', 'Tính (x − μ) / σ₂.',
            [`x − μ = ${tol}, σ₂ = ${sd2}.`, 'Hàng Sau cải tiến.', 'z = tol / σ₂.', `${tol} / ${sd2} = ${n2(z2)}`, 'Tăng gấp đôi so với trước.'],
            { tol: 0.02, wrongs: [['z-formula', z1, 'Vẫn chia cho σ₁ cũ', 'Độ lệch chuẩn mới đã giảm còn σ₂.']] }),
          pickQ('eff', 'T', 'Giảm σ một nửa làm tỷ lệ phế phẩm thay đổi thế nào?', [
            ['Giảm mạnh hơn nhiều lần (không chỉ giảm một nửa) vì đuôi Chuẩn rơi cực nhanh theo z', null, 'Đúng: từ ±2σ (~4,55%) sang ±4σ (~0,006%).'],
            ['Giảm đúng một nửa', 'z-formula', 'Hàm diện tích đuôi Chuẩn phi tuyến, rơi theo hàm mũ của −z²/2.'],
            ['Không đổi vì trung bình μ vẫn bằng 250 g', 'normal-assumed', 'Giảm σ gom dữ liệu sát tâm hơn rất nhiều.']
          ], 'c3', 'So hai ô cột Ngoài chuẩn.',
          ['Đuôi Chuẩn giảm siêu nhanh khi |z| tăng.', 'Cột cuối.', 'Cải tiến giảm phương sai hiệu quả vượt bậc trong kiểm soát chất lượng.', 'Đây là nền tảng của tư duy Six Sigma.', 'Cần giữ tâm μ không bị trôi khỏi 250 g.', 'Luôn kiểm tra lại giả định Chuẩn sau khi chỉnh máy.', 'Thu hẹp σ là đòn bẩy mạnh nhất để giảm tỷ lệ phế phẩm ngoài chuẩn.'])
        ]
      };
    }
  },
  {
    id: '4.3-S3-c', level: 'S3', transfer: true, context: 'tổng hai biến Chuẩn độc lập', structure: 'sum-normals', skills: ['z-formula', 'wrong-tail', 'normal-assumed'],
    sample: { m1: 20, s1: 3, m2: 30, s2: 4 },
    draw: drawFrom({ m1: [20, 25], s1: [3], m2: [30, 35], s2: [4] }),
    valid: () => true,
    build: ({ m1, s1, m2, s2 }) => {
      const mt = m1 + m2; const sdt = Math.sqrt(s1 * s1 + s2 * s2);
      return {
        prompt: `${DATA}Hai chặng độc lập T₁ ~ N(${m1}; ${s1}²) và T₂ ~ N(${m2}; ${s2}²). Tổng thời gian T = T₁ + T₂ cũng tuân theo phân phối Chuẩn.`,
        fig: F([['Trung bình tổng', `${m1} + ${m2} = ${mt}`], ['Phương sai tổng', `${s1}² + ${s2}² = ${s1 * s1 + s2 * s2}`], ['Độ lệch chuẩn tổng', `=${sdt}`]]),
        steps: [
          numQ('sdt', 'K', 'Độ lệch chuẩn SD(T₁ + T₂) bằng bao nhiêu?', sdt, '1 2', 'Cộng PHƯƠNG SAI trước rồi mới lấy căn: √(σ₁² + σ₂²).',
            [`σ₁ = ${s1}, σ₂ = ${s2}, độc lập.`, 'Hai ô cuối.', 'SD(T) = √(σ₁² + σ₂²).', `√(${s1 * s1} + ${s2 * s2}) = ${sdt}`, `Nhỏ hơn ${s1 + s2}.`],
            { tol: 0.02, wrongs: [['z-formula', s1 + s2, 'Cộng thẳng hai độ lệch chuẩn', 'Chỉ phương sai mới cộng được khi độc lập; độ lệch chuẩn thì không.'], ['z-formula', s1 * s1 + s2 * s2, 'Quên lấy căn bậc hai', 'Đề hỏi độ lệch chuẩn, không phải phương sai.']] }),
          numQ('z', 'K', `Điểm chuẩn hóa Z ứng với tổng thời gian ${mt + sdt} phút là bao nhiêu?`, 1, '0 2', 'Tính (x − μ_tổng) / SD_tổng.',
            [`x = ${mt + sdt}, μ = ${mt}, SD = ${sdt}.`, 'Ô đầu và ô cuối.', 'Z = (x − μ) / SD.', `${sdt} / ${sdt} = 1`, 'Tương ứng đuôi phải ≈ 15,87%.', 'Tổng các biến Chuẩn độc lập vẫn là Chuẩn với phương sai bằng tổng các phương sai.'],
            { tol: 0.02, wrongs: [['z-formula', sdt / (s1 + s2), 'Chia cho σ₁ + σ₂', 'Phải chia cho SD tổng = √(σ₁² + σ₂²).']] })
        ]
      };
    }
  },
  {
    id: '4.3-F-a', level: 'F', context: 'tính điểm Z cơ bản', structure: 'base-z', skills: ['z-formula', 'unsure'],
    sample: { mu: 50, sd: 5, x: 60 },
    draw: drawFrom({ mu: [40, 50, 100], sd: [5, 10], x: [50, 60, 120] }),
    valid: ({ mu, sd, x }) => x > mu && (x - mu) / sd >= 1,
    build: ({ mu, sd, x }) => ({
      prompt: `${DATA}Cho μ = ${mu}, σ = ${sd}, giá trị quan sát x = ${x}.`,
      fig: F([['x − μ', x - mu], ['z = (x − μ)/σ', `=${n2((x - mu) / sd)}`]]),
      steps: [numQ('z', 'K', 'Điểm chuẩn hóa z bằng bao nhiêu?', (x - mu) / sd, '0 1', 'Chia (x − μ) cho σ.',
        [`(${x} − ${mu}) / ${sd}.`, 'Hai ô.', 'z = (x − μ)/σ.', `=${n2((x - mu) / sd)}`, 'Cho biết x cách μ bao nhiêu lần σ.', 'Điểm Z quy mọi phân phối Chuẩn về cùng thước đo N(0, 1).'],
        { tol: 0.02, wrongs: [['z-formula', (mu - x) / sd, 'Đảo dấu thành (μ − x)/σ', 'x > μ nên z dương.']] })]
    })
  },
  {
    id: '4.3-F-b', level: 'F', context: 'đổi giữa đuôi trái và đuôi phải', structure: 'base-tail', skills: ['wrong-tail', 'unsure'],
    sample: { left: 84 },
    draw: drawFrom({ left: [70, 80, 84, 90] }),
    valid: () => true,
    build: ({ left }) => ({
      prompt: `${DATA}Biết diện tích bên trái điểm x dưới đường cong Chuẩn là Φ(z) = ${left}%.`,
      fig: B([['Bên trái P(X < x)', left / 100], ['Bên phải P(X > x)', (100 - left) / 100, true]]),
      steps: [numQ('r', 'K', 'Diện tích đuôi phải P(X > x) là bao nhiêu?', (100 - left) / 100, '0 1', 'Tổng diện tích bằng 1.',
        [`Φ(z) = ${left}%.`, 'Hai thanh.', 'P(X > x) = 1 − Φ(z).', `100% − ${left}% = ${100 - left}%`, 'Hai bên cộng lại 100%.', 'Hai đuôi trái và phải luôn bù nhau thành đúng 1.'],
        { pct: true, wrongs: [['wrong-tail', left / 100, 'Lấy luôn đuôi trái', 'Phải lấy 1 trừ diện tích trái.']] })]
    })
  },
  {
    id: '4.3-F-c', level: 'F', context: 'biến liên tục không có xác suất điểm', structure: 'base-point', skills: ['point-vs-interval', 'normal-assumed', 'unsure'],
    sample: { x: 170 },
    draw: drawFrom({ x: [165, 170] }),
    valid: () => true,
    build: ({ x }) => ({
      prompt: `${DATA}Chiều cao X là biến liên tục có phân phối Chuẩn.`,
      fig: F([['Biến cố 1 điểm', `X = ${x} (bề rộng 0)`], ['Biến cố khoảng', `${x - 1} ≤ X ≤ ${x + 1}`]]),
      steps: [numQ('p', 'K', `Xác suất P(X = ${x}) bằng bao nhiêu?`, 0, '0', 'Diện tích trên 1 điểm luôn bằng 0.',
        ['X liên tục.', 'Ô đầu.', 'P(X = a) = 0 với mọi số thực a.', 'Bằng 0', 'Chỉ khoảng mới có xác suất dương.', 'Với biến liên tục, chỉ có xác suất trên khoảng chứ không có xác suất tại một điểm.'],
        { wrongs: [['point-vs-interval', 0.5, 'Nghĩ bằng 0,5', '0,5 là diện tích cả một nửa trục.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'wrong-tail': {
    title: 'Đuôi trái Φ(z) vs Đuôi phải 1 − Φ(z)', cases: [
      { name: 'P(X < x)', fig: B([['Trái (tô)', 0.84, true], ['Phải', 0.16]]), hl: '0', text: 'Đọc trực tiếp Φ(z).' },
      { name: 'P(X > x)', fig: B([['Trái', 0.84], ['Phải (tô)', 0.16, true]]), hl: '1', text: 'Lấy 1 − Φ(z).' }],
    ask: 'Đề đang hỏi lớn hơn (bên phải) hay nhỏ hơn (bên trái)?'
  },
  'z-formula': {
    title: 'Chia σ (độ lệch chuẩn), không chia σ²', cases: [
      { name: 'Sai: chia σ²', fig: F([['N(250, 4²), x=254', '(254−250)/16 = 0,25']]), hl: '0', text: 'Sai đơn vị vì σ² là g².' },
      { name: 'Đúng: chia σ', fig: F([['N(250, 4²), x=254', '(254−250)/4 = 1,00']]), hl: '0', text: 'Cùng đơn vị g nên z không đơn vị.' }],
    ask: 'Đề cho σ hay σ²? Bạn đã chia đúng cho σ chưa?'
  },
  'point-vs-interval': {
    title: 'Xác suất điểm = 0 ở biến liên tục', cases: [
      { name: 'Một điểm', fig: F([['P(X = 250)', '0']]), hl: '0', text: 'Đoạn bề rộng 0 có diện tích 0.' },
      { name: 'Một khoảng', fig: F([['P(246 ≤ X ≤ 254)', '0,6827']]), hl: '0', text: 'Diện tích trên khoảng mới dương.' }],
    ask: 'Biến cố là một điểm đơn lẻ hay một khoảng?'
  }
};
contrasts['normal-assumed'] = contrasts['point-vs-interval'];
contrasts.default = contrasts['wrong-tail'];
