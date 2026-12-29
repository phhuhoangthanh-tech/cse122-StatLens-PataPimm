/** Bài 2.3 · Mật độ và xác suất là diện tích. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, D, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, apart, pc, n4 } from './steps.js';

export const errors = {
  'height-as-prob': { dim: 'C', label: 'Đọc chiều cao mật độ như xác suất' },
  'length-only': { dim: 'K', label: 'Quên nhân chiều cao với bề rộng' },
  'point-prob': { dim: 'C', label: 'Gán xác suất dương cho một điểm' },
  'tail-flip': { dim: 'C', label: 'Lấy nhầm phía của mốc' },
  'outside-support': { dim: 'K', label: 'Tính cả đoạn nằm ngoài miền' },
  'model-unchecked': { dim: 'T', label: 'Tin mô hình ở vùng dữ liệu đã bác bỏ' }
};
const DATA = 'Dữ liệu giả lập. ';
const r4 = (v) => Number(v.toFixed(4));

const templates = [
  {
    id: '2.3-S1-a', level: 'S1', context: 'độ trễ phản hồi', structure: 'uniform-zero', skills: ['height-as-prob', 'length-only', 'point-prob'],
    sample: { b: 0.8, c: 0.6 },
    draw: drawFrom({ b: [0.4, 0.5, 0.8, 0.2, 0.25], c: span(0.05, 0.75, 0.05) }),
    valid: ({ b, c }) => c < b - 0.03 && c > 0.04 && apart([(b - c) / b, c / b, b - c, 1 / b, c, 0], 0.012),
    build: ({ b, c }) => ({
      prompt: `${DATA}Độ trễ X (giây) phân phối đều trên đoạn từ 0 đến ${n4(b)}.`,
      fig: D('unif', [0, b], 'Mật độ của X (1/giây)'),
      steps: [
        numQ('height', 'K', 'Chiều cao mật độ f(x) trên đoạn này là bao nhiêu (1/giây)?', 1 / b, `0:${b}`, 'Diện tích cả hình phải bằng 1.',
          [`Đoạn dài ${n4(b)} giây.`, 'Cả hình chữ nhật.', 'Diện tích = rộng × cao = 1.', `1/${n4(b)} = ${n4(1 / b)}`, `${n4(b)} × ${n4(1 / b)} = 1.`],
          { tol: 0.0051, wrongs: [['height-as-prob', 1, 'Cho chiều cao bằng 1', 'Diện tích bằng 1, không phải chiều cao.'], ['length-only', b, 'Lấy bề rộng', 'Chiều cao là nghịch đảo của bề rộng.']] }),
        numQ('tail', 'K', `P(X > ${n4(c)}) bằng bao nhiêu?`, (b - c) / b, `${c}:${b}`, 'Tính diện tích phần bên phải mốc.',
          [`Phần bên phải rộng ${n4(r4(b - c))} giây, cao ${n4(1 / b)}.`, 'Hình chữ nhật được tô.', 'Xác suất = diện tích.', `${n4(r4(b - c))} × ${n4(1 / b)} = ${pc((b - c) / b)}`, 'Nằm giữa 0% và 100%.'],
          { pct: true, wrongs: [['tail-flip', c / b, 'Lấy phần bên trái', 'Đề hỏi lớn hơn mốc.'], ['length-only', b - c, 'Chỉ lấy bề rộng', 'Phải nhân với chiều cao.'], ['height-as-prob', 1 / b, 'Lấy chiều cao', 'Chiều cao không phải xác suất, và có thể lớn hơn 1.']] }),
        pickQ('point', 'C', `P(X = ${n4(c)}) bằng bao nhiêu, và vì sao?`, [['Bằng 0, vì một điểm không có bề rộng', null, 'Đúng: diện tích của một đường thẳng bằng 0.'], [`Bằng ${n4(1 / b)}, vì đó là f(${n4(c)})`, 'height-as-prob', 'Đó là mật độ, đơn vị 1/giây.'], ['Rất nhỏ nhưng lớn hơn 0', 'point-prob', 'Nếu mỗi điểm đều dương thì tổng sẽ vô hạn.']],
          `${c}:${c}`, 'Hình chữ nhật rộng 0 có diện tích bao nhiêu?',
          [`Đoạn từ ${n4(c)} tới ${n4(c)} rộng 0.`, 'Chỉ còn một đường thẳng đứng.', 'Xác suất = diện tích.', `0 × ${n4(1 / b)} = 0.`, 'Nếu đồng hồ làm tròn tới 0,01 giây thì “ghi đúng số này” lại có xác suất dương.', 'Thu hẹp đoạn dần về một điểm.', 'Vì vậy P(X > c) và P(X ≥ c) bằng nhau.'])
      ]
    })
  },
  {
    id: '2.3-S1-b', level: 'S1', context: 'giờ xe buýt tới', structure: 'uniform-clipped', skills: ['outside-support', 'length-only', 'tail-flip'],
    sample: { a: 5, b: 25, c: 20, d: 32 },
    draw: drawFrom({ a: span(2, 12), b: span(18, 40), c: span(8, 34), d: span(24, 55) }),
    valid: ({ a, b, c, d }) => c > a + 2 && c < b - 2 && d > b + 2 && b - a >= 10 && apart([(b - c) / (b - a), (d - c) / (b - a), (c - a) / (b - a), (b - c) / b, (d - c) / (d - a)], 0.02),
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Xe tới vào thời điểm X phút sau 7 giờ, phân phối đều từ phút ${a} đến phút ${b}. Bạn đứng ở bến từ phút ${c} đến phút ${d}.`,
      fig: D('unif', [a, b], 'Phút sau 7 giờ'),
      steps: [
        numQ('overlap', 'K', 'Khoảng bạn đứng trùng với khoảng xe có thể tới bao nhiêu phút?', b - c, `${c}:${b}`, `Sau phút ${b} xe còn tới không?`,
          [`Xe chỉ tới trong [${a}; ${b}].`, 'Phần tô dừng ở cuối miền.', 'Mật độ bằng 0 ngoài miền.', `${b} − ${c} = ${b - c}`, `Nhỏ hơn ${d - c} phút bạn đứng.`],
          { unit: 'phút', wrongs: [['outside-support', d - c, 'Lấy cả thời gian đứng', `Sau phút ${b} mật độ bằng 0.`], ['tail-flip', c - a, 'Lấy phần trước khi bạn tới', 'Đó là lúc bạn chưa có mặt.']] }),
        numQ('prob', 'K', 'Xác suất bạn gặp xe trong lúc đứng ở bến?', (b - c) / (b - a), `${c}:${b} ${a}:${b}`, 'Chia cho độ dài cả miền.',
          [`Trùng ${b - c} phút, miền dài ${b - a} phút.`, 'Phần tô so với cả hình.', 'Đều: xác suất = độ dài / độ dài miền.', `${b - c}/${b - a} = ${pc((b - c) / (b - a))}`, 'Không vượt 100%.', 'Luôn cắt khoảng hỏi theo miền trước khi tính.'],
          { pct: true, wrongs: [['outside-support', (d - c) / (b - a), 'Tính cả đoạn ngoài miền', 'Có thể ra số quá lớn.'], ['tail-flip', (c - a) / (b - a), 'Tính xe tới trước bạn', 'Đó là lỡ xe.'], ['length-only', (b - c) / b, `Chia cho ${b}`, `Miền bắt đầu từ phút ${a}, dài ${b - a} phút.`]] })
      ]
    })
  },
  {
    id: '2.3-S1-c', level: 'S1', context: 'phi tiêu lệch tâm', structure: 'triangle', skills: ['height-as-prob', 'length-only', 'tail-flip'],
    sample: { b: 10, c: 6 },
    draw: drawFrom({ b: [5, 8, 10, 20], c: span(1, 19) }),
    valid: ({ b, c }) => c < b && c / b > 0.15 && c / b < 0.9 && apart([(c / b) ** 2, c / b, 1 - (c / b) ** 2, 2 * c / b / b, c * c * 2 / b / b], 0.012),
    build: ({ b, c }) => ({
      prompt: `${DATA}Khoảng cách X (cm) từ tâm tới chỗ phi tiêu có mật độ f(x) = ${n4(2 / b / b)}x trên đoạn từ 0 đến ${b}.`,
      fig: D('pow', [2 / b / b, 1, b], 'Khoảng cách tới tâm (cm)'),
      steps: [
        numQ('height', 'K', `f(${c}) bằng bao nhiêu (1/cm)?`, 2 * c / b / b, `${c}:${c}`, 'Thay x vào công thức mật độ.',
          [`f(x) = ${n4(2 / b / b)}x.`, `Chiều cao tại x = ${c}.`, 'Thay số.', `${n4(2 / b / b)} × ${c} = ${n4(2 * c / b / b)}`, `Cao nhất là ${n4(2 / b)} tại x = ${b}.`],
          { tol: 0.0011, wrongs: [['length-only', 2 / b / b, 'Quên nhân x', 'Mật độ tăng theo x.']] }),
        numQ('prob', 'K', `P(X < ${c}) bằng bao nhiêu?`, (c / b) ** 2, `0:${c}`, 'Diện tích tam giác = đáy × cao / 2.',
          [`Đáy ${c}, cao ${n4(2 * c / b / b)}.`, 'Tam giác được tô.', 'Xác suất = diện tích dưới đường mật độ.', `${c} × ${n4(2 * c / b / b)} / 2 = ${pc((c / b) ** 2)}`, `Cả tam giác lớn có diện tích 1.`],
          { pct: true, wrongs: [['height-as-prob', 2 * c / b / b, 'Lấy chiều cao', 'Đó là mật độ, không phải xác suất.'], ['length-only', c / b, 'Lấy tỷ lệ độ dài', 'Chỉ đúng khi mật độ bằng phẳng.'], ['length-only', 2 * c * c / b / b, 'Quên chia 2', 'Đây là tam giác, không phải chữ nhật.'], ['tail-flip', 1 - (c / b) ** 2, 'Lấy phần bên phải', 'Đề hỏi nhỏ hơn mốc.']] }),
        pickQ('why', 'C', 'Vì sao nửa đầu của đoạn chứa ít hơn một nửa xác suất?', [['Vì mật độ ở gần 0 thấp hơn', null, 'Đúng: cùng bề rộng nhưng thấp hơn thì diện tích nhỏ hơn.'], ['Vì nửa đầu ngắn hơn', 'length-only', 'Hai nửa dài bằng nhau.'], ['Vì mật độ ở nửa sau vượt 1', 'height-as-prob', 'So diện tích, không so chiều cao với 1.']],
          `0:${b / 2}`, 'Hai phần rộng bằng nhau, phần nào cao hơn?',
          [`Nửa đầu là đoạn từ 0 đến ${n4(b / 2)}.`, 'Phần tô là tam giác nhỏ.', 'Xác suất phụ thuộc cả bề rộng lẫn chiều cao.', 'Diện tích nửa đầu chỉ bằng 25%.', 'Với mật độ đều thì hai nửa bằng nhau.', 'Đếm ô vuông trên giấy kẻ.', 'Nhìn đồ thị mật độ phải nhìn diện tích.'])
      ]
    })
  },
  {
    id: '2.3-S2-a', level: 'S2', context: 'thời lượng pin', structure: 'quantile', skills: ['tail-flip', 'length-only', 'height-as-prob'],
    sample: { a: 6, w: 10, q: 30 },
    draw: drawFrom({ a: span(4, 12), w: [5, 8, 10, 20], q: [10, 20, 25, 30, 40] }),
    valid: ({ a, w, q }) => q * w % 50 === 0 && apart([a + w * (100 - q) / 100, a + w * q / 100, (a + w) * (100 - q) / 100, w * (100 - q) / 100], 0.3) && apart([2 / w, 2, 1 / w, 1 - 2 / w], 0.02),
    build: ({ a, w, q }) => {
      const b = a + w; const cut = a + w * (100 - q) / 100;
      return {
        prompt: `${DATA}Pin dùng được X giờ, coi như phân phối đều từ ${a} đến ${b} giờ.`,
        fig: D('unif', [a, b], 'Số giờ dùng được'),
        steps: [
          numQ('early', 'K', `Xác suất pin hết trước giờ thứ ${a + 2}?`, 2 / w, `${a}:${a + 2}`, 'Phần đầu của đoạn.',
            [`Miền dài ${w} giờ, đoạn hỏi dài 2 giờ.`, 'Phần tô bên trái.', 'Đều: tỷ lệ độ dài.', `2/${w} = ${pc(2 / w)}`, 'Mật độ × 2 cũng cho kết quả này.'],
            { pct: true, wrongs: [['height-as-prob', 1 / w, 'Lấy chiều cao mật độ', 'Còn phải nhân với bề rộng 2 giờ.'], ['tail-flip', 1 - 2 / w, 'Lấy phần còn lại', 'Đề hỏi hết sớm.'], ['length-only', (a + 2) / b, `Lấy ${a + 2}/${b}`, `Miền bắt đầu từ ${a}, không phải 0.`]] }),
          numQ('cut', 'K', `Chọn mốc c để chỉ ${q}% pin dùng được lâu hơn c giờ. c bằng bao nhiêu?`, cut, `${cut}:${b}`, `Phần bên phải mốc phải chiếm ${q}% độ dài.`,
            [`Bên phải mốc chiếm ${q}%.`, 'Phần tô bên phải.', 'Đều: diện tích tỷ lệ với độ dài.', `${b} − ${q}% × ${w} = ${n4(cut)}`, `Đoạn từ mốc tới ${b} dài ${n4(b - cut)} giờ.`, `Quảng cáo “dùng ${n4(cut)} giờ” thì chỉ ${q}% máy đạt được.`],
            { unit: 'giờ', wrongs: [['tail-flip', a + w * q / 100, `Đo ${q}% từ bên trái`, 'Phần đuôi nằm bên phải.'], ['length-only', b * (100 - q) / 100, `Lấy ${100 - q}% của ${b}`, `Miền bắt đầu từ ${a}, không phải 0.`]] })
        ]
      };
    }
  },
  {
    id: '2.3-S2-b', level: 'S2', context: 'bảng CDF giờ chờ khám', structure: 'cdf-table', skills: ['tail-flip', 'height-as-prob', 'length-only'],
    sample: { f1: 25, f2: 70, f3: 85 },
    draw: drawFrom({ f1: span(15, 40, 5), f2: span(45, 75, 5), f3: span(80, 95, 5) }),
    valid: ({ f1, f2, f3 }) => f2 - f1 !== f1 && f2 - f1 !== f3 - f2 && apart([(f2 - f1) / 100, f2 / 100, f1 / 100, 1 - f2 / 100, (f3 - f2) / 100], 0.02) && apart([(f3 - f2) / 1000, f3 / 1000, (f3 - f2) / 100], 0.002),
    build: ({ f1, f2, f3 }) => ({
      prompt: `${DATA}Thời gian chờ X (phút) là biến liên tục. F(10) = ${f1}%, F(20) = ${f2}%, F(30) = ${f3}%.`,
      fig: T(['Mốc (phút)', 'F(mốc)', 'Xác suất trong 10 phút trước mốc'], [['10', `${f1}%`, `=${f1}%`], ['20', `${f2}%`, `=${f2 - f1}%`], ['30', `${f3}%`, `=${f3 - f2}%`]]),
      steps: [
        numQ('mid', 'K', 'P(10 < X ≤ 20) bằng bao nhiêu?', (f2 - f1) / 100, '0.1 1.1 1.2', 'CDF tăng thêm bao nhiêu trong khoảng đó?',
          [`F(20) = ${f2}%, F(10) = ${f1}%.`, 'Hai hàng đầu.', 'P(a < X ≤ b) = F(b) − F(a).', `${f2}% − ${f1}% = ${f2 - f1}%`, 'Không âm vì F không giảm.'],
          { pct: true, wrongs: [['tail-flip', f2 / 100, 'Lấy F(20)', 'F(20) gồm cả 10 phút đầu.'], ['tail-flip', 1 - f2 / 100, 'Lấy phần sau 20', 'Đề hỏi giữa 10 và 20.']] }),
        numQ('dens', 'K', 'Mật độ trung bình trên đoạn từ 20 đến 30 phút là bao nhiêu (mỗi phút)?', (f3 - f2) / 1000, '1.1 2.1 2.2', 'Xác suất của đoạn chia cho bề rộng.',
          [`Xác suất đoạn này: ${f3}% − ${f2}% = ${f3 - f2}%.`, 'Hai hàng cuối.', 'Mật độ = xác suất / bề rộng.', `${n4((f3 - f2) / 100)} / 10 = ${n4((f3 - f2) / 1000)}`, `Nhân lại với 10 phút được ${f3 - f2}%.`, 'Mật độ cho biết chỗ nào F tăng nhanh.'],
          { tol: 0.0003, wrongs: [['height-as-prob', (f3 - f2) / 100, 'Quên chia bề rộng', 'Đó là xác suất, chưa phải mật độ.'], ['tail-flip', f3 / 1000, 'Dùng F(30)', 'Phải lấy phần tăng thêm.']] })
      ]
    })
  },
  {
    id: '2.3-S2-c', level: 'S2', context: 'mật độ chưa chuẩn hóa', structure: 'find-constant', skills: ['length-only', 'height-as-prob', 'tail-flip'],
    sample: { b: 4, c: 3 },
    draw: drawFrom({ b: [2, 4, 5, 10], c: span(1, 9) }),
    valid: ({ b, c }) => c < b && c / b >= 0.2 && apart([2 / b / b, 1 / b, 1 / b / b, 2 / b], 0.004) && apart([1 - (c / b) ** 2, (c / b) ** 2, 1 - c / b, 2 * c / b / b], 0.015),
    build: ({ b, c }) => ({
      prompt: `${DATA}Mật độ của X có dạng f(x) = kx trên đoạn từ 0 đến ${b}, bằng 0 ở ngoài. k là hằng số chưa biết.`,
      fig: D('pow', [2 / b / b, 1, b], 'f(x) = kx'),
      steps: [
        numQ('k', 'K', 'k bằng bao nhiêu?', 2 / b / b, `0:${b}`, 'Diện tích cả tam giác bằng 1.',
          [`Đáy ${b}, cao ${b}k.`, 'Cả tam giác.', 'Diện tích dưới mật độ bằng 1.', `${b} × ${b}k / 2 = 1 nên k = 2/${b * b} = ${n4(2 / b / b)}`, `Thế lại: ${b} × ${n4(2 / b)} / 2 = 1.`],
          { tol: 0.0006, wrongs: [['length-only', 1 / b / b, 'Quên chia 2 trong diện tích tam giác', 'Diện tích tam giác = đáy × cao / 2.'], ['height-as-prob', 1 / b, 'Cho như phân phối đều', 'Mật độ này dốc, không phẳng.']] }),
        numQ('tail', 'K', `P(X > ${c}) bằng bao nhiêu?`, 1 - (c / b) ** 2, `${c}:${b}`, 'Tính tam giác bên trái rồi lấy phần bù.',
          [`Bên trái: ${c} × ${n4(2 * c / b / b)} / 2 = ${pc((c / b) ** 2)}.`, 'Phần tô bên phải.', 'P(X > c) = 1 − P(X ≤ c).', `100% − ${pc((c / b) ** 2)} = ${pc(1 - (c / b) ** 2)}`, 'Bên phải cao hơn nên chiếm nhiều.', 'Tìm hằng số trước, tính xác suất sau.'],
          { pct: true, wrongs: [['tail-flip', (c / b) ** 2, 'Lấy phần bên trái', 'Đề hỏi lớn hơn.'], ['length-only', 1 - c / b, 'Lấy tỷ lệ độ dài', 'Mật độ không phẳng.'], ['height-as-prob', 2 * c / b / b, `Lấy f(${c})`, 'Đó là chiều cao.']] })
      ]
    })
  },
  {
    id: '2.3-S3-a', level: 'S3', transfer: true, context: 'hai máy chủ, cùng ngưỡng', structure: 'compare-tails', skills: ['tail-flip', 'model-unchecked', 'height-as-prob'],
    sample: { a: 100, b: 550, c: 250, d: 450, t: 425 },
    draw: drawFrom({ a: span(0, 100, 50), b: span(500, 600, 50), c: span(200, 300, 50), d: span(400, 500, 50), t: span(350, 450, 25) }),
    valid: ({ a, b, c, d, t }) => { const p = (b - t) / (b - a); const q = (d - t) / (d - c); return d < b && t < d && t > c && p > q + 0.04 && a + b < c + d && apart([p, q, 1 - p, 1 - q, (b - t) / b, (d - t) / d], 0.012); },
    build: ({ a, b, c, d, t }) => {
      const p = (b - t) / (b - a); const q = (d - t) / (d - c);
      return {
        prompt: `${DATA}Thời gian đáp ứng (ms): máy A đều từ ${a} đến ${b}, máy B đều từ ${c} đến ${d}. Yêu cầu vượt ${t} ms bị coi là chậm.`,
        fig: B([['A: trung bình (ms)', (a + b) / 2], ['B: trung bình (ms)', (c + d) / 2], ['A: vượt ngưỡng (%)', r4(p * 100), true], ['B: vượt ngưỡng (%)', r4(q * 100), true]]),
        steps: [
          numQ('tailA', 'K', 'Máy A: xác suất một yêu cầu bị chậm?', p, '2', 'Độ dài phần vượt chia độ dài miền.',
            [`Miền dài ${b - a} ms, phần vượt dài ${b - t} ms.`, 'Thanh thứ ba.', 'Đều: tỷ lệ độ dài.', `${b - t}/${b - a} = ${pc(p)}`, 'Ngưỡng nằm trong miền.'],
            { pct: true, wrongs: [['tail-flip', 1 - p, 'Lấy phần nhanh', 'Đề hỏi phần vượt ngưỡng.'], ['length-only', (b - t) / b, `Chia cho ${b}`, `Miền bắt đầu từ ${a}.`]] }),
          numQ('tailB', 'K', 'Máy B: xác suất một yêu cầu bị chậm?', q, '3', 'Làm tương tự.',
            [`Miền dài ${d - c} ms, phần vượt dài ${d - t} ms.`, 'Thanh thứ tư.', 'Đều: tỷ lệ độ dài.', `${d - t}/${d - c} = ${pc(q)}`, 'So với máy A.'],
            { pct: true, wrongs: [['tail-flip', 1 - q, 'Lấy phần nhanh', 'Đề hỏi phần vượt ngưỡng.'], ['length-only', (d - t) / d, `Chia cho ${d}`, `Miền bắt đầu từ ${c}.`]] }),
          pickQ('act', 'T', `Cam kết với khách tính theo tỷ lệ vượt ${t} ms. Chọn máy nào?`, [['Máy B, vì ít vượt ngưỡng hơn', null, 'Đúng: chọn theo đuôi, vì cam kết nói về đuôi.'], ['Máy A, vì trung bình thấp hơn', 'model-unchecked', 'Trung bình thấp không bảo đảm đuôi nhỏ.'], ['Máy A, vì mật độ của A thấp hơn', 'height-as-prob', 'Mật độ thấp chỉ vì miền rộng hơn.']],
            '2 3', 'Cam kết nói về trung bình hay về phần vượt ngưỡng?',
            [`A vượt ${pc(p)}, B vượt ${pc(q)}.`, 'Hai thanh cuối.', 'So đúng đại lượng mà quyết định dựa vào.', 'Máy A nhanh hơn về trung bình nhưng trải rộng hơn.', 'Nếu cam kết theo thời gian trung bình thì máy A thắng.', 'Vẽ hai hình chữ nhật và ngưỡng.', 'Phân phối đều chỉ là giả định; nên kiểm bằng nhật ký thật.'])
        ]
      };
    }
  },
  {
    id: '2.3-S3-b', level: 'S3', transfer: true, context: 'kiểm giả định phân phối đều', structure: 'model-check', skills: ['model-unchecked', 'outside-support', 'tail-flip'],
    sample: { b: 40, c: 30, n: 200, x: 14 },
    draw: drawFrom({ b: [30, 40, 50, 60], c: [24, 30, 35, 40, 45, 48], n: [200, 300, 400], x: span(8, 28) }),
    valid: ({ b, c, n, x }) => c < b - 4 && c > b * 0.55 && x / n >= 0.03 && x / n <= 0.09 && apart([(b - c) / b, c / b, x / n, 0], 0.012),
    build: ({ b, c, n, x }) => ({
      prompt: `${DATA}Nhóm vận hành giả định thời gian xử lý đều từ 0 đến ${b} giây. Nhật ký ${n} yêu cầu có ${x} yêu cầu mất hơn ${b} giây.`,
      fig: B([[`Mô hình: vượt ${c} giây (%)`, r4((b - c) / b * 100), true], [`Mô hình: vượt ${b} giây (%)`, 0], [`Nhật ký: vượt ${b} giây (%)`, r4(x / n * 100), true]]),
      steps: [
        numQ('model', 'K', `Theo mô hình, xác suất vượt ${c} giây là bao nhiêu?`, (b - c) / b, '0', 'Phần đuôi của hình chữ nhật.',
          [`Miền dài ${b}, phần vượt dài ${b - c}.`, 'Thanh đầu.', 'Đều: tỷ lệ độ dài.', `${b - c}/${b} = ${pc((b - c) / b)}`, 'Đây là con số của mô hình.'],
          { pct: true, wrongs: [['tail-flip', c / b, 'Lấy phần bên trái', 'Đề hỏi vượt mốc.']] }),
        numQ('log', 'K', `Nhật ký có bao nhiêu phần trăm yêu cầu vượt ${b} giây?`, x / n, '1 2', 'Đếm trong nhật ký, không dùng mô hình.',
          [`${x} trong ${n} yêu cầu.`, 'Thanh cuối so với thanh giữa.', 'Tần suất = số lần / n.', `${x}/${n} = ${pc(x / n)}`, 'Mô hình nói con số này phải bằng 0.'],
          { pct: true, wrongs: [['model-unchecked', 0, 'Trả lời 0 theo mô hình', 'Câu hỏi về nhật ký thật.']] }),
        pickQ('act', 'T', 'Nên dùng mô hình này để cam kết với khách không?', [['Không, vì nó cho xác suất 0 ở nơi thực tế vẫn xảy ra', null, 'Đúng: mô hình thiếu đuôi đúng chỗ quan trọng nhất.'], ['Có, vì phép tính theo mô hình không sai', 'model-unchecked', 'Tính đúng trên một giả định sai vẫn cho kết luận sai.'], [`Có, chỉ cần bỏ ${x} yêu cầu lạ khỏi nhật ký`, 'outside-support', 'Đó là dữ liệu thật, và là thứ khách than phiền.']],
          '1 2', 'So thanh giữa với thanh cuối.',
          [`Mô hình: 0%. Nhật ký: ${pc(x / n)}.`, 'Hai thanh cuối.', 'Mô hình bị bác bỏ khi điều nó cho là không thể lại xảy ra.', 'Dữ liệu có đuôi dài, còn phân phối đều bị cắt cụt.', `Nếu nhật ký không có yêu cầu nào vượt ${b} giây thì chưa có lý do bác bỏ.`, 'Vẽ biểu đồ nhật ký rồi đặt mô hình chồng lên.', 'Chọn mô hình có đuôi, ví dụ phân phối mũ ở bài sau, rồi kiểm lại.'])
      ]
    })
  },
  {
    id: '2.3-S3-c', level: 'S3', transfer: true, context: 'đồng hồ làm tròn', structure: 'rounding', skills: ['point-prob', 'height-as-prob', 'length-only'],
    sample: { b: 2, w: 0.1, c: 0.7 },
    draw: drawFrom({ b: [2, 4, 5, 8], w: [0.1, 0.2, 0.5], c: [0.6, 1, 1.4, 1.5, 0.7, 0.9] }),
    valid: ({ b, w, c }) => { const k = c / w; return Math.abs(k - Math.round(k)) < 1e-9 && c + w / 2 < b && apart([w / b, 1 / b, w, 0, c / b], 0.012); },
    build: ({ b, w, c }) => {
      const lo = r4(c - w / 2); const hi = r4(c + w / 2);
      return {
        prompt: `${DATA}Thời gian phản xạ X (giây) phân phối đều từ 0 đến ${b}. Đồng hồ chỉ hiện số làm tròn tới ${n4(w)} giây gần nhất.`,
        fig: D('unif', [0, b], 'Thời gian phản xạ (giây)'),
        steps: [
          numQ('exact', 'K', `Xác suất X bằng đúng ${n4(c)} giây?`, 0, `${c}:${c}`, 'Một điểm rộng bao nhiêu?',
            [`Đoạn từ ${n4(c)} tới ${n4(c)} rộng 0.`, 'Một đường thẳng đứng.', 'Xác suất = diện tích.', `0 × ${n4(1 / b)} = 0`, 'Đúng cho mọi biến liên tục.'],
            { pct: true, wrongs: [['height-as-prob', 1 / b, 'Lấy mật độ', 'Mật độ không phải xác suất.'], ['point-prob', w / b, `Tính cho đoạn rộng ${n4(w)}`, 'Đó là xác suất đồng hồ hiện số này, không phải X bằng đúng số này.']] }),
          numQ('shown', 'K', `Xác suất đồng hồ hiện ${n4(c)}?`, w / b, `${lo}:${hi}`, `Những giá trị nào được làm tròn thành ${n4(c)}?`,
            [`Các X từ ${n4(lo)} đến ${n4(hi)}.`, 'Dải hẹp được tô.', 'Làm tròn gom cả một đoạn vào một số.', `${n4(w)} × ${n4(1 / b)} = ${pc(w / b)}`, `Đoạn rộng ${n4(w)} trong ${b} giây.`],
            { pct: true, wrongs: [['point-prob', 0, 'Vẫn trả lời 0', 'Đồng hồ hiện số này cho cả một đoạn giá trị.'], ['height-as-prob', 1 / b, 'Lấy mật độ', 'Còn phải nhân bề rộng đoạn.'], ['length-only', w, 'Chỉ lấy bề rộng', 'Còn phải nhân mật độ.']] }),
          pickQ('act', 'T', 'Một bạn nói: “Hai lần đo cùng hiện một số nên hai thời gian bằng hệt nhau.” Đúng không?', [['Không, chúng chỉ rơi vào cùng một đoạn làm tròn', null, 'Đúng: đồng hồ mịn hơn sẽ tách được hai số.'], ['Đúng, vì đồng hồ hiện cùng số', 'point-prob', 'Số hiện ra đại diện cho cả một đoạn.'], ['Không thể có hai lần hiện cùng số, vì xác suất một điểm bằng 0', 'height-as-prob', 'Đồng hồ hiện một đoạn, không phải một điểm.']],
            `${lo}:${hi}`, 'Số trên đồng hồ là một điểm hay một đoạn?',
            [`Mỗi số hiện ra ứng với đoạn rộng ${n4(w)} giây.`, 'Dải được tô.', 'Dữ liệu ghi lại luôn bị làm tròn.', 'Hai thời gian khác nhau vẫn cho cùng một số.', 'Nếu đại lượng vốn đếm được, như số khách, thì trùng nhau là bằng thật.', 'Tưởng tượng đồng hồ mịn gấp mười.', 'Khi thấy nhiều số trùng, hãy hỏi dụng cụ đo làm tròn tới đâu.'])
        ]
      };
    }
  },
  {
    id: '2.3-F-a', level: 'F', context: 'diện tích hình chữ nhật', structure: 'base-area', skills: ['length-only', 'unsure', 'height-as-prob'],
    sample: { w: 3, h: 0.2 },
    draw: drawFrom({ w: [2, 3, 4, 5, 6], h: [0.05, 0.1, 0.15, 0.2, 0.25] }),
    valid: ({ w, h }) => w * h < 0.95 && apart([w * h, w + h, h, w / 10], 0.02),
    build: ({ w, h }) => ({
      prompt: `Một hình chữ nhật rộng ${w}, cao ${n4(h)}.`,
      fig: F([['Bề rộng', String(w)], ['Chiều cao', n4(h)], ['Diện tích', `=${n4(w * h)}`]]),
      steps: [numQ('area', 'K', 'Diện tích là bao nhiêu?', r4(w * h), '0 1 2', 'Rộng nhân cao.',
        [`Rộng ${w}, cao ${n4(h)}.`, 'Hai ô đầu ghép thành ô cuối.', 'Diện tích = rộng × cao.', `${w} × ${n4(h)} = ${n4(w * h)}`, 'Đổi chiều cao thì diện tích đổi theo.', 'Xác suất của biến liên tục chính là diện tích như thế này.'],
        { tol: 0.0011, wrongs: [['height-as-prob', h, 'Lấy chiều cao', 'Chưa nhân bề rộng.'], ['length-only', w + h, 'Cộng hai cạnh', 'Diện tích là tích.']] })]
    })
  },
  {
    id: '2.3-F-b', level: 'F', context: 'đoạn đường đi bộ', structure: 'base-length', skills: ['tail-flip', 'unsure', 'length-only'],
    sample: { b: 20, c: 14 },
    draw: drawFrom({ b: [10, 20, 25, 40, 50], c: span(3, 45) }),
    valid: ({ b, c }) => c < b - 1 && apart([(b - c) / b, c / b, (b - c) / c], 0.02),
    build: ({ b, c }) => ({
      prompt: `${DATA}Đường dài ${b} km. Một chiếc ví rơi ở chỗ ngẫu nhiên, chỗ nào cũng như nhau. Bạn đã tìm ${c} km đầu.`,
      fig: B([['Cả đường (km)', b], ['Đã tìm (km)', c], ['Chưa tìm (km)', b - c, true]]),
      steps: [numQ('left', 'K', 'Xác suất ví nằm ở phần chưa tìm (tính từ lúc đầu)?', (b - c) / b, '0 1 2', 'Phần chưa tìm chiếm bao nhiêu cả đường?',
        [`Còn ${b - c} km trong ${b} km.`, 'Thanh cuối so với thanh đầu.', 'Đều: xác suất tỷ lệ với độ dài.', `${b - c}/${b} = ${pc((b - c) / b)}`, 'Hai phần cộng lại 100%.', 'Phân phối đều là phép chia độ dài.'],
        { pct: true, wrongs: [['tail-flip', c / b, 'Lấy phần đã tìm', 'Đề hỏi phần còn lại.'], ['length-only', (b - c) / c, 'Chia cho phần đã tìm', 'Mẫu số là cả đường.']] })]
    })
  },
  {
    id: '2.3-F-c', level: 'F', context: 'mật độ đều của độ trễ', structure: 'base-inverse', skills: ['height-as-prob', 'length-only', 'unsure'],
    sample: { b: 4 },
    draw: drawFrom({ b: [2, 4, 5, 8, 10, 16, 20, 25] }),
    valid: ({ b }) => b >= 2,
    build: ({ b }) => ({
      prompt: `Độ trễ phân phối đều trên một khoảng dài ${b} ms, tổng xác suất bằng 1.`,
      fig: F([['Tổng xác suất', '1'], ['Độ dài khoảng', `${b} ms`], ['Mỗi ms', `=${n4(1 / b)}`]]),
      steps: [numQ('rate', 'K', 'Mật độ xác suất trên mỗi ms là bao nhiêu?', 1 / b, '0 1 2', 'Chia đều cho chiều dài.',
        [`Xác suất 1 trên ${b} ms.`, 'Ba ô từ trái sang phải.', 'Phân phối đều: xác suất / độ dài.', `1/${b} = ${n4(1 / b)}`, `${b} × ${n4(1 / b)} = 1.`, 'Mật độ không phải xác suất: phải nhân với độ dài đoạn.'],
        { tol: 0.0006, wrongs: [['length-only', b, `Trả lời ${b}`, 'Đó là độ dài khoảng.'], ['height-as-prob', 1, 'Trả lời 1', 'Cả khoảng mới có xác suất 1.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'height-as-prob': {
    title: 'Chiều cao không phải xác suất', cases: [
      { name: 'Đoạn hẹp', fig: D('unif', [0, 0.5], 'Mật độ bằng 2'), hl: '0:0.1', text: 'Cao 2, rộng 0,1: xác suất 0,2.' },
      { name: 'Đoạn rộng', fig: D('unif', [0, 5], 'Mật độ bằng 0,2'), hl: '0:1', text: 'Cao 0,2, rộng 1: xác suất cũng 0,2.' }],
    ask: 'Đã nhân chiều cao với bề rộng chưa?'
  },
  'tail-flip': {
    title: 'Trái và phải của cùng một mốc', cases: [
      { name: 'Nhỏ hơn 3', fig: D('unif', [0, 10], 'Phút'), hl: '0:3', text: '3/10 = 30%.' },
      { name: 'Lớn hơn 3', fig: D('unif', [0, 10], 'Phút'), hl: '3:10', text: '7/10 = 70%.' }],
    ask: 'Tô thử phần được hỏi rồi mới tính.'
  },
  'point-prob': {
    title: 'Một điểm và một đoạn', cases: [
      { name: 'Đúng bằng 4', fig: D('unif', [0, 10], 'Phút'), hl: '4:4', text: 'Rộng 0 nên xác suất 0.' },
      { name: 'Từ 3,5 đến 4,5', fig: D('unif', [0, 10], 'Phút'), hl: '3.5:4.5', text: 'Rộng 1 nên xác suất 10%.' }],
    ask: 'Đề hỏi một điểm hay một đoạn?'
  }
};
contrasts['length-only'] = contrasts['height-as-prob'];
contrasts['outside-support'] = contrasts['tail-flip'];
contrasts['model-unchecked'] = contrasts['tail-flip'];
contrasts.default = contrasts['height-as-prob'];
