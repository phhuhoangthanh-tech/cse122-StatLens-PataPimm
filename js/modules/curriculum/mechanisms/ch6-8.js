/** Hình cơ chế chương 6–8. */
import { cells, bars, plot, table, num, range, sum, g, bar, vline, once, rng, gauss, histogram, dots, residuals, fit, spans, normalPDF, normalCDF } from './kit.js';
import { binomialPMF, studentTPDF, studentTCDF, studentTQuantile } from '../../distribution.js';

const pdf = (mu, sd) => (x) => normalPDF(x, mu, sd);
const tPdf = (df) => (x) => studentTPDF(x, df);
const twoSided = (t, df) => 2 * (1 - studentTCDF(Math.abs(t), df));

/** 2.000 tỷ lệ đúng quan sát được khi chấm n ảnh, mỗi ảnh đúng với xác suất p. */
const phats = (n, p, seed) => once(() => {
  const next = rng(seed);
  return range(2000, () => sum(range(n, () => (next() < p ? 1 : 0))) / n);
});
const p100 = phats(100, 0.8, 21);
const p1000 = phats(1000, 0.8, 22);
const pBiased = phats(1000, 0.9, 23);

/** 40 khoảng t 95% từ 40 mẫu cỡ 16 lấy từ N(250; 4²). */
const intervals40 = once(() => {
  const next = rng(31);
  const tq = studentTQuantile(0.975, 15);
  return range(40, () => {
    const list = range(16, () => 250 + 4 * gauss(next));
    const m = sum(list) / 16;
    const half = tq * Math.sqrt(sum(list.map((v) => (v - m) ** 2)) / 15 / 16);
    return [m - half, m + half];
  });
});

const wald = (x, n) => { const p = x / n; const h = 1.96 * Math.sqrt((p * (1 - p)) / n); return [p - h, p + h]; };
export const wilson = (x, n) => {
  const [p, z] = [x / n, 1.96];
  const d = 1 + z * z / n;
  const mid = (p + z * z / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + z * z / (4 * n * n))) / d;
  return [mid - h, mid + h];
};
/** Tỷ lệ bao phủ chính xác tại p: cộng xác suất mọi x mà khoảng chứa p. */
export const coverage = (method, n) => (p) => sum(range(n + 1, (x) => {
  const [a, b] = method(x, n);
  return p >= a && p <= b ? binomialPMF(x, n, p) : 0;
}));

/** Tỷ lệ báo động giả khi A = B và được nhìn kết quả `looks` lần, dừng ngay khi |z| > 1,96 (mô phỏng). */
const falseAlarms = once(() => {
  const next = rng(41);
  const runs = range(4000, () => {
    let total = 0;
    return range(10, (i) => { total += gauss(next); return Math.abs(total / Math.sqrt(i + 1)) > 1.96; });
  });
  return [1, 2, 5, 10].map((looks) => [looks, runs.filter((r) => r.some((hit, i) => hit && (i + 1) % (10 / looks) === 0)).length / runs.length]);
});
export const alarms = falseAlarms;

/** Welch: SE, df và p hai phía. */
export const welch = (d, s1, n1, s2, n2) => {
  const [a, b] = [s1 * s1 / n1, s2 * s2 / n2];
  const se = Math.sqrt(a + b);
  const df = (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1));
  return { se, df, t: d / se, p: twoSided(d / se, df) };
};

const three = [[1, 2], [2, 4], [3, 5]];
const five = [[1, 2], [2, 4], [3, 5], [4, 4], [5, 5]];
const load = [[1, 2], [2, 3], [3, 5], [4, 6]];
const loadBad = [[1, 2], [2, 3], [3, 5], [4, 1]];
const square = range(8, (i) => [i + 1, (i + 1) ** 2]);
const visits = range(4, (i) => [i, 100 * 1.2 ** i]);
const saturated = range(8, (i) => [i, 1000 / (1 + 9 * Math.exp(-0.8 * i))]);
const lineOf = (f, cls, name) => ({ f: (x) => f.a + f.b * x, cls, name });

/**
 * Hai khoảng 95% tại x0 từ đường hồi quy đơn; null khi không tính được (n ≤ 2 hoặc Sxx = 0).
 * CI cho giá trị trung bình tại x0, PI cho một quan sát mới tại x0.
 */
export function regressionIntervals({ a, b, s2, n, xbar, sxx, x0 }) {
  if (n <= 2 || !(sxx > 0) || !(s2 >= 0)) return null;
  const tq = studentTQuantile(0.975, n - 2);
  const y = a + b * x0;
  const lever = 1 / n + (x0 - xbar) ** 2 / sxx;
  const [ci, pi] = [Math.sqrt(s2 * lever), Math.sqrt(s2 * (1 + lever))].map((se) => ({ se, lo: y - tq * se, hi: y + tq * se }));
  return { y, ci, pi };
}
const model86 = { a: 2.2, b: 0.6, s2: 0.8, n: 5, xbar: 3, sxx: 10 };
const bounds = (key, side) => (x) => regressionIntervals({ ...model86, x0: x })[key][side];

export default {
  '6.1': {
    title: 'Ước lượng dao động, tham số đứng yên',
    ask: ['Bộ test chỉ gồm ảnh dễ. Tăng từ 100 lên 1.000 ảnh dễ có sửa được không?', 'Không, chỉ làm kết quả sai hội tụ chắc hơn', 'Có, mẫu lớn thì hết lệch', 'Có, vì SE nhỏ hơn'],
    stages: ['Một bộ test cho một con số p̂ = 0,8. Chưa thấy được nó dao động bao nhiêu.', 'Tưởng tượng chấm lại 2.000 bộ 100 ảnh từ cùng một mô hình có p = 0,8 (mô phỏng). p̂ rải quanh 0,8 với độ rộng 0,04. Mốc p không nhúc nhích.', 'Mỗi bộ 1.000 ảnh: vẫn quanh 0,8 nhưng độ rộng chỉ 0,0126. Hai báo cáo cùng 0,8 có độ tin cậy khác nhau.', 'Phá điều kiện “mẫu đại diện”: chỉ chấm ảnh dễ nên p̂ quanh 0,9. Hình rất hẹp nhưng sai chỗ. MSE = phương sai + (độ chệch)², mẫu lớn chỉ giảm phần đầu.'],
    guide: ['Vạch p đứng yên, hình p̂ dao động', 'Độ rộng là phương sai, khoảng cách tới vạch là độ chệch', 'Báo p̂ kèm n và cách lấy mẫu'],
    view: (at) => plot({
      x: [0.6, 1], y: [0, 45],
      curves: [() => [], () => [{ f: histogram(p100(), 0.605, 1.005, 40), name: 'p̂ với n = 100' }], () => [{ f: histogram(p100(), 0.605, 1.005, 40), cls: 'd', name: 'p̂ với n = 100' }, { f: histogram(p1000(), 0.6, 1, 80), cls: 'b', name: 'p̂ với n = 1.000' }], () => [{ f: histogram(pBiased(), 0.6, 1, 80), cls: 'e', name: 'p̂ khi chỉ chấm ảnh dễ, n = 1.000' }]][at](),
      points: at ? [] : [{ x: 0.8, y: 2, name: 'p̂ của một bộ test' }],
      segments: at ? [vline(0.8, 45, 'p = 0,8', 'c')] : [],
      label: ['Một ước lượng', 'Phân phối của p̂, n = 100', 'So n = 100 và n = 1.000', 'Phân phối của p̂ khi mẫu lệch'][at], xlabel: 'p̂', ylabel: 'mật độ'
    })
  },
  '6.2': {
    title: '95% là tỷ lệ trúng của cách làm',
    ask: ['Mẫu chỉ có n = 5, σ chưa biết, nhưng dùng 1,96 thay cho t*. Tỷ lệ khoảng chứa μ còn bao nhiêu?', 'Khoảng 88%', 'Vẫn 95%', 'Khoảng 99%'],
    stages: ['Một mẫu cho một khoảng [248,37; 252,63]. Khoảng này hoặc chứa μ hoặc không.', () => `Lặp lại việc lấy mẫu 40 lần trong mô phỏng biết trước μ = 250. Có ${intervals40().filter(([a, b]) => a <= 250 && b >= 250).length}/40 khoảng chứa μ. μ đứng yên, khoảng nhảy.`, 'Khoảng dựng từ (x̄ − μ)/(s/√n), đại lượng có phân phối t. Lấy 95% ở giữa của t(15), tức ±2,131, rồi giải ngược ra μ thì được x̄ ± t*·s/√n.', 'Phá điều kiện: n = 5 mà vẫn dùng 1,96. Đuôi của t(4) dày hơn nên chỉ khoảng 88% số khoảng chứa μ, không phải 95%.'],
    guide: ['Những đoạn không cắt vạch μ', '95% nói về cách dựng khoảng, trước khi có dữ liệu', 'σ chưa biết thì dùng t với df = n − 1'],
    view: (at) => [
      () => spans([['Khoảng 95%', 248.369, 252.631, 250.5]], [], 'khối lượng trung bình (g)'),
      () => plot({ x: [244, 256], y: [0, 41], segments: [...intervals40().map(([a, b], i) => { const hit = a <= 250 && b >= 250; return { x1: a, x2: b, y1: i + 1, y2: i + 1, cls: hit ? 'b' : 'e', name: hit ? 'chứa μ' : 'không chứa μ' }; }), vline(250, 41, 'μ = 250', 'c')], label: '40 khoảng tin cậy từ 40 mẫu', xlabel: 'khối lượng (g)', ylabel: 'mẫu thứ' }),
      () => plot({ x: [-5, 5], y: [0, 0.42], curves: [{ f: tPdf(15), shade: [[-2.131, 2.131]], name: 't với df = 15, tô 95% ở giữa' }], segments: [vline(-2.131, 0.42, '−2,131'), vline(2.131, 0.42, '2,131')], label: 'Phân phối của (x̄ − μ)/(s/√n)', xlabel: 't', ylabel: 'mật độ' }),
      () => bars([bar('Dùng t* = 2,776', 0.95, 'b'), bar('Dùng 1,96', 1 - twoSided(1.96, 4), 'e')], { label: 'Tỷ lệ khoảng chứa μ, n = 5', max: 1 })
    ][at]()
  },
  '6.3': {
    title: 'Khoảng Wald hỏng ở gần 0 và 1',
    ask: ['Mô hình đúng 10/10 ảnh. Khoảng Wald cho kết quả gì?', 'Khoảng rộng 0 tại 1, như thể chắc chắn 100% đúng', 'Khoảng khá rộng', 'Không tính được'],
    stages: ['10 ảnh, đúng 8. Dữ liệu rất ít.', 'Wald lấy p̂ ± 1,96·SE(p̂) và tràn qua 1. Wilson hỏi ngược: những p nào khiến 8/10 không quá lạ? Nên luôn nằm trong [0; 1].', 'Tính chính xác tỷ lệ bao phủ với n = 10 cho mọi p: Wald tụt xa dưới 95%, nhất là gần 0 và 1. Wilson bám quanh 95%.', 'Trường hợp biên 10/10: Wald cho [1; 1], rộng 0. Wilson cho khoảng [0,72; 1]. Không thấy lỗi trong 10 ảnh chưa phải bằng chứng không có lỗi.'],
    guide: ['Đường bao phủ so với mức 0,95', 'SE tính từ p̂ sụp về 0 khi p̂ ở biên', 'n nhỏ hoặc p̂ gần 0, 1 thì dùng Wilson'],
    view: (at) => [
      () => cells([g('Đúng', 8, 'b', '✓'), g('Sai', 2, 'e', 'X')], { cols: 10, label: '10 ảnh', unit: 'ảnh' }),
      () => spans([['Wald', ...wald(8, 10), 0.8], ['Wilson', ...wilson(8, 10), 0.8]], [[1, 'giới hạn 1']], 'tỷ lệ đúng'),
      () => plot({ x: [0.01, 0.99], y: [0, 1], curves: [{ f: coverage(wald, 10), cls: 'e', name: 'Wald' }, { f: coverage(wilson, 10), cls: 'b', name: 'Wilson' }, { f: () => 0.95, cls: 'd', name: 'mức 0,95' }], label: 'Tỷ lệ bao phủ thật với n = 10', xlabel: 'p thật', ylabel: 'tỷ lệ bao phủ' }),
      () => spans([['Wald 10/10', 1, 1, 1], ['Wilson 10/10', ...wilson(10, 10), 1]], [], 'tỷ lệ đúng')
    ][at]()
  },
  '6.4': {
    title: 'Hai khoảng chồng nhau vẫn có thể khác nhau',
    ask: ['Đo cùng 25 yêu cầu trên cả hai phiên bản, hai kết quả tương quan mạnh. Khoảng cho hiệu nên thế nào?', 'Hẹp hơn, vì phần khác nhau giữa các yêu cầu bị trừ đi', 'Giữ nguyên', 'Rộng hơn'],
    stages: ['Khoảng 95% riêng của từng bản: cũ [2,79; 3,21], mới [2,39; 2,81]. Hai khoảng chạm nhau một chút.', 'Câu hỏi là về hiệu. Hai sai số độc lập cộng theo bình phương: SE = √(0,1² + 0,1²) ≈ 0,141, nhỏ hơn 0,1 + 0,1 = 0,2.', 'Khoảng cho hiệu: [0,116; 0,684], không chứa 0. Nhìn hai khoảng chồng nhau rồi kết luận “như nhau” là sai.', 'Đổi thiết kế: đo ghép trên cùng 25 yêu cầu với tương quan 0,8. SE còn khoảng 0,063 và khoảng hẹp lại. Dùng công thức độc lập ở đây là bỏ phí thông tin.'],
    guide: ['Khoảng của hiệu so với mốc 0', 'Phương sai cộng, độ lệch chuẩn không cộng', 'Chọn công thức theo cách thu dữ liệu, rồi so với mức cải thiện cần thiết'],
    view: (at) => {
      const se = Math.sqrt(0.02 - 2 * 0.8 * 0.01);
      const tq = studentTQuantile(0.975, 24);
      const own = tq * 0.1;
      return [
        () => spans([['Bản cũ', 3 - own, 3 + own, 3], ['Bản mới', 2.6 - own, 2.6 + own, 2.6]], [], 'độ trễ trung bình (s)'),
        () => bars([bar('SE bản cũ', 0.1), bar('SE bản mới', 0.1, 'b'), bar('SE của hiệu', Math.sqrt(0.02), 'c'), bar('Cộng thẳng (sai)', 0.2, 'e')], { label: 'Sai số chuẩn (s)' }),
        () => spans([['Hiệu cũ − mới', 0.1157, 0.6843, 0.4]], [[0, 'không khác']], 'mức cải thiện (s)'),
        () => spans([['Độc lập', 0.1157, 0.6843, 0.4], ['Ghép cặp, tương quan 0,8', 0.4 - tq * se, 0.4 + tq * se, 0.4]], [[0, 'không khác']], 'mức cải thiện (s)')
      ][at]();
    }
  },
  '6.5': {
    title: 'Mẫu lớn giảm dao động, không giảm chệch',
    ask: ['Người gán nhãn bỏ qua ảnh khó nên kết quả lệch 5 điểm phần trăm. Tăng n đủ lớn thì sai số tổng về 0 không?', 'Không, dừng lại quanh 5 điểm phần trăm', 'Có, vì sai số biên về 0', 'Có, khi n vượt 1.068'],
    in: { label: 'Sai số biên mong muốn E (điểm %)', min: 2, max: 10, step: 1, value: 3 },
    stages: ['Sai số biên 1,96·√(0,25/n) giảm theo √n: dốc lúc đầu, rất thoải về sau.', (e) => `Kẻ mức ${num(e)} điểm %: đường cong cắt mức này tại n ≈ ${num((98 / e) ** 2, 1)}.`, (e) => `n phải là số nguyên và sai số không được vượt mức, nên làm tròn lên: n = ${num(Math.ceil((98 / e) ** 2 - 1e-9), 0)}. Muốn E giảm một nửa phải gấp bốn n.`, 'Phá điều kiện “mẫu không chệch”: cộng độ chệch 5 điểm %. Đường sai số không xuống dưới 5 dù n lớn tới đâu.'],
    guide: ['Chỗ đường cong cắt mức E', 'n nằm dưới căn nên lợi ích giảm dần', 'Tính n xong vẫn phải kiểm cách chọn mẫu'],
    view: (at, e) => {
      const n = Math.ceil((98 / e) ** 2 - 1e-9);
      return plot({
        x: [50, 2600], y: [0, 15],
        curves: [{ f: (v) => 98 / Math.sqrt(v), cls: at === 3 ? 'd' : 'a', name: 'sai số biên (điểm %)' }, ...(at === 3 ? [{ f: (v) => 5 + 98 / Math.sqrt(v), cls: 'e', name: 'cộng thêm độ chệch 5 điểm %' }] : [])],
        segments: at === 1 || at === 2 ? [{ x1: 50, x2: 2600, y1: e, y2: e, cls: 'c', name: `mức E = ${num(e)}` }] : [],
        points: at === 2 ? [{ x: n, y: 98 / Math.sqrt(n), cls: 'c', name: `n = ${num(n, 0)}` }] : [],
        label: 'Sai số biên theo cỡ mẫu', xlabel: 'cỡ mẫu n', ylabel: 'điểm %'
      });
    }
  },
  '7.1': {
    title: 'α là ranh giới, p-value là vị trí dữ liệu',
    ask: ['Bản mới thật sự tốt hơn, đủ để tâm của Z dời tới 1,5. Khả năng phép thử phát hiện ra là bao nhiêu?', 'Chỉ khoảng 44%', '95%', 'Khoảng 93%'],
    in: { label: 'z quan sát', min: 0, max: 3, step: 0.1, value: 1.5 },
    stages: ['Nếu H₀ đúng, Z dao động quanh 0 theo đường này.', 'Chọn α = 0,05 trước khi xem dữ liệu: vùng bác bỏ là phần bên phải 1,645.', (z) => `Dữ liệu cho z = ${num(z)}: p-value là diện tích bên phải nó, ${num(1 - normalCDF(z), 4)}. ${1 - normalCDF(z) <= 0.05 ? 'Nhỏ hơn hoặc bằng 0,05 nên bác bỏ H₀.' : 'Lớn hơn 0,05 nên chưa bác bỏ H₀.'} Diện tích này tính khi giả sử H₀ đúng, không phải xác suất H₀ đúng.`, 'Đổi sự thật: H₁ đúng, tâm của Z ở 1,5. Chỉ 44% kết quả rơi vào vùng bác bỏ; 56% còn lại là sai lầm loại II. Vì vậy “không bác bỏ” không có nghĩa “H₀ đúng”.'],
    guide: ['Hai vùng: theo α và theo z quan sát', 'α cố định trước, p-value thay đổi theo dữ liệu', 'Không bác bỏ thì xem lại power trước khi nói “không khác”'],
    view: (at, z) => plot({
      x: [-4, 5], y: [0, 0.42],
      curves: [{ f: pdf(0, 1), cls: at === 3 ? 'd' : 'a', shade: [[], [[1.645, 5]], [[z, 5]], []][at], name: 'Z khi H₀ đúng' }, ...(at === 3 ? [{ f: pdf(1.5, 1), cls: 'c', shade: [[1.645, 5]], name: 'Z khi H₁ đúng, tô power' }] : [])],
      segments: at ? [vline(1.645, 0.42, 'ngưỡng 1,645', 'e'), ...(at === 2 ? [{ ...vline(z, 0.36, `z = ${num(z)}`, 'b'), label: '' }] : [])] : [],
      label: ['Phân phối dưới H₀', 'Vùng bác bỏ α', 'Vùng p-value', 'Power khi H₁ đúng'][at], xlabel: 'z', ylabel: 'mật độ'
    })
  },
  '7.2': {
    title: 'Khoảng cách tính bằng số SE',
    ask: ['Nhìn dữ liệu rồi mới đổi sang kiểm định hai phía. Kết luận ở mức 0,05 thay đổi thế nào?', 'p thành 0,064 nên không còn bác bỏ', 'Vẫn bác bỏ', 'p giảm còn 0,016'],
    stages: ['Mốc 250 g, mẫu cho 246 g. Chênh 4 g là nhiều hay ít?', 'Đo bằng thước SE = 8/√16 = 2 g: t = −4/2 = −2. Vì phải ước lượng s nên t theo phân phối t(15), đuôi dày hơn chuẩn.', 'H₁ là μ < 250 nên chỉ tính đuôi trái: p ≈ 0,032. Điểm −2 nằm trong vùng bác bỏ, bên trái −1,753.', 'Phá quy tắc “chọn phía trước”: hai phía thì tô cả hai đuôi, p ≈ 0,064, không bác bỏ. Cùng dữ liệu, hai kết luận; vì thế H₁ phải ghi trước khi đo.'],
    guide: ['Đuôi được tô và phía của H₁', 'SE là thước đo cho độ chênh', 'Ghi H₁, α và cách tính trước khi xem dữ liệu'],
    view: (at) => (at === 0
      ? spans([['x̄ ± SE', 244, 248, 246]], [[250, 'mốc 250']], 'khối lượng trung bình (g)')
      : plot({ x: [-4.5, 4.5], y: [0, 0.42], curves: [{ f: tPdf(15), cls: at === 3 ? 'c' : 'a', shade: [[], [], [[-4.5, -2]], [[-4.5, -2], [2, 4.5]]][at], name: 't với df = 15' }], segments: [vline(-2, 0.42, 't = −2', 'e'), ...(at === 2 ? [{ ...vline(-1.753, 0.3, 'tới hạn −1,753', 'b'), label: '' }] : [])], label: ['', 'Vị trí của t', 'Đuôi trái', 'Hai đuôi'][at], xlabel: 't', ylabel: 'mật độ' }))
  },
  '7.3': {
    title: 'Độ chênh so với dao động của cả hai nhóm',
    ask: ['Nhóm nhỏ (n = 5) có s = 4, nhóm lớn (n = 20) có s = 1. Dùng công thức gộp phương sai thì sao?', 'SE bị đánh giá thấp, dễ báo khác biệt giả', 'Vẫn đúng', 'SE bị đánh giá cao'],
    stages: ['Hai trung bình 12 và 10 giây, mỗi cái dao động với SE = 2/√10 ≈ 0,632.', 'Hiệu 2 giây có phương sai bằng tổng hai phương sai: SE = √(0,4 + 0,4) ≈ 0,894.', 't = 2/0,894 ≈ 2,236 với df = 10 + 10 − 2 = 18. Hai đuôi cộng lại p ≈ 0,038.', () => { const w = welch(2, 1, 20, 4, 5); return `Phá điều kiện “hai phương sai bằng nhau”: gộp cho SE ≈ 0,950 và p ≈ ${num(twoSided(2 / pooled.se, 23), 3)}. Welch cho SE ≈ ${num(w.se)}, df ≈ ${num(w.df, 1)}, p ≈ ${num(w.p, 2)}. Cùng độ chênh, kết luận ngược nhau.`; }],
    guide: ['Độ rộng của phân phối hiệu', 'Phương sai của hiệu là tổng, không phải hiệu', 'Khi s hoặc n hai nhóm khác xa nhau, dùng Welch'],
    view: (at) => [
      () => plot({ x: [7, 15], y: [0, 0.7], curves: [{ f: pdf(12, 0.632), name: 'trung bình nhóm 1' }, { f: pdf(10, 0.632), cls: 'c', name: 'trung bình nhóm 2' }], label: 'Dao động của hai trung bình', xlabel: 'thời gian (s)', ylabel: 'mật độ' }),
      () => bars([bar('Phương sai TB nhóm 1', 0.4), bar('Phương sai TB nhóm 2', 0.4, 'c'), bar('Phương sai của hiệu', 0.8, 'b')], { label: 'Phương sai (s²)' }),
      () => plot({ x: [-4.5, 4.5], y: [0, 0.42], curves: [{ f: tPdf(18), shade: [[-4.5, -2.236], [2.236, 4.5]], name: 't với df = 18' }], segments: [vline(2.236, 0.42, 't = 2,236', 'e')], label: 'p-value hai phía', xlabel: 't', ylabel: 'mật độ' }),
      () => bars([bar('SE gộp', pooled.se, 'e'), bar('SE Welch', welch(2, 1, 20, 4, 5).se, 'b')], { label: 'SE của hiệu (s)' })
    ][at]()
  },
  '7.4': {
    title: 'SE lấy p₀ vì đang sống trong thế giới H₀',
    ask: ['n = 10, p₀ = 0,1, thấy 3 lỗi. Xấp xỉ chuẩn cho p ≈ 0,018. Giá trị chính xác khoảng bao nhiêu?', '0,07, nên không bác bỏ ở mức 0,05', '0,018, như nhau', '0,001'],
    stages: ['Nếu tỷ lệ lỗi đúng 10%, 200 request cho trung bình 20 lỗi. Ta thấy 30.', 'Vẽ mọi kết quả có thể khi p = p₀: phân phối nhị thức B(200; 0,1), độ lệch chuẩn √(200·0,1·0,9) ≈ 4,24 lỗi. Dùng p₀ vì hình này mô tả H₀.', '30 lỗi cách tâm 10/4,24 ≈ 2,36 độ lệch chuẩn. Phần bên phải rất nhỏ: p ≈ 0,009 theo xấp xỉ chuẩn.', 'Phá điều kiện “số lỗi kỳ vọng đủ lớn”: n = 10 chỉ kỳ vọng 1 lỗi. Phân phối lệch hẳn; P(X ≥ 3) chính xác là 0,070, còn xấp xỉ chuẩn báo 0,018.'],
    guide: ['Đường cong có khớp các cột không', 'Phân phối dưới H₀ được dựng từ p₀, không từ p̂', 'Kiểm n·p₀ và n·(1 − p₀) trước khi dùng z'],
    view: (at) => [
      () => bars([bar('Kỳ vọng khi H₀ đúng', 20, 'd'), bar('Quan sát', 30, 'c')], { label: 'Số lỗi trong 200 request' }),
      () => plot({ x: [0, 45], y: [0, 0.11], curves: [{ f: (x) => binomialPMF(Math.round(x), 200, 0.1), name: 'B(200; 0,1)' }, { f: pdf(20, Math.sqrt(18)), cls: 'c', name: 'xấp xỉ chuẩn' }], label: 'Số lỗi khi H₀ đúng', xlabel: 'số lỗi', ylabel: 'xác suất' }),
      () => plot({ x: [0, 45], y: [0, 0.11], curves: [{ f: pdf(20, Math.sqrt(18)), cls: 'c', shade: [[30, 45]], name: 'xấp xỉ chuẩn, tô p-value' }], segments: [vline(30, 0.11, '30 lỗi', 'e')], label: 'Vùng p-value', xlabel: 'số lỗi', ylabel: 'mật độ' }),
      () => bars(range(7, (k) => bar(`${k}`, binomialPMF(k, 10, 0.1), k >= 3 ? 'e' : 'd')), { label: 'P(X = k), n = 10, p₀ = 0,1; tô k ≥ 3', max: 0.5 })
    ][at]()
  },
  '7.5': {
    title: 'Kế hoạch dừng là một phần của phép thử',
    ask: ['A và B giống hệt nhau. Xem kết quả 10 lần, dừng ngay khi p < 0,05. Tỷ lệ báo nhầm là bao nhiêu?', 'Khoảng 19 đến 20%', 'Vẫn 5%', 'Giảm dưới 5%'],
    stages: ['A 10,0% và B 13,0% chuyển đổi trên 1.000 người mỗi bên. Chênh 3 điểm phần trăm.', 'Nếu hai bản như nhau thì cùng tỷ lệ gộp 11,5%, và chênh lệch dao động với SE ≈ 0,0143. Vùng tô là p ≈ 0,036 (hai phía).', 'Khoảng 95% cho mức cải thiện: khoảng 0,2 đến 5,8 điểm phần trăm. p nhỏ chỉ nói chênh khác 0; cận dưới cho biết có thể chỉ lợi rất ít.', () => `Phá điều kiện “dừng theo kế hoạch”: mô phỏng hai bản giống nhau. Xem một lần thì báo nhầm ${num(falseAlarms()[0][1] * 100, 1)}%; xem 10 lần rồi dừng khi có lợi thì ${num(falseAlarms()[3][1] * 100, 1)}%.`],
    guide: ['Cột tỷ lệ báo nhầm theo số lần xem', 'Mỗi lần xem là thêm một cơ hội báo nhầm', 'Chốt cỡ mẫu, chỉ số chính và chỉ số bảo vệ trước khi chạy'],
    view: (at) => [
      () => bars([bar('A', 0.1), bar('B', 0.13, 'c')], { label: 'Tỷ lệ chuyển đổi', max: 0.2 }),
      () => plot({ x: [-0.06, 0.06], y: [0, 30], curves: [{ f: pdf(0, 0.014266), shade: [[-0.06, -0.03], [0.03, 0.06]], name: 'chênh lệch khi A = B' }], segments: [vline(0.03, 30, '0,03', 'e')], label: 'Phân phối chênh lệch dưới H₀', xlabel: 'B − A', ylabel: 'mật độ' }),
      () => { const h = 1.96 * Math.sqrt((0.1 * 0.9 + 0.13 * 0.87) / 1000); return spans([['Hiệu B − A', 0.03 - h, 0.03 + h, 0.03]], [[0, 'không khác']], 'mức cải thiện'); },
      () => bars(falseAlarms().map(([k, v]) => bar(`${k} lần xem`, v, k === 1 ? 'b' : 'e')), { label: 'Tỷ lệ báo nhầm khi A = B', max: 0.25 })
    ][at]()
  },
  '8.1': {
    title: 'Phần dư đo theo chiều dọc',
    ask: ['Lần đo cuối là 1 giây thay vì 6 giây. Đường hồi quy thay đổi thế nào?', 'Độ dốc đổi dấu, từ dương sang hơi âm', 'Gần như không đổi', 'Dốc hơn'],
    stages: ['Bốn điểm (tải; độ trễ). Ta muốn đoán độ trễ khi biết tải, nên độ trễ nằm trên trục dọc.', 'Đường hồi quy luôn đi qua điểm trung bình (2,5; 4).', 'Sai khi đoán y là khoảng cách dọc e = y − ŷ, không phải khoảng cách vuông góc. Điểm nằm trên đường có e dương, dưới đường có e âm.', 'Đổi một điểm: (4; 6) thành (4; 1). Độ dốc từ 1,4 thành −0,1. Với bốn điểm, một lần đo lạ đủ xoay cả đường.'],
    guide: ['Các đoạn dọc nối điểm với đường', 'Dấu của e: quan sát trừ dự đoán', 'Vẽ điểm và tìm điểm lạ trước khi khớp đường'],
    view: (at) => {
      const pts = at === 3 ? loadBad : load;
      const f = fit(pts);
      return plot({ x: [0, 5], y: [0, 8], curves: at ? [lineOf(f, at === 3 ? 'e' : 'a', `ŷ = ${num(f.a, 2)} ${f.b < 0 ? '−' : '+'} ${num(Math.abs(f.b), 2)}x`)] : [], points: [...dots(pts, 'a', 'lần đo'), ...(at ? [{ x: f.mx, y: f.my, cls: 'c', name: 'điểm trung bình' }] : [])], segments: at >= 2 ? residuals(pts, f) : [], label: 'Độ trễ theo tải', xlabel: 'tải (nhóm)', ylabel: 'độ trễ (s)' });
    }
  },
  '8.2': {
    title: 'Kéo độ dốc để tìm SSE nhỏ nhất',
    ask: ['Thay “tổng bình phương phần dư nhỏ nhất” bằng “tổng phần dư bằng 0”. Có chọn được một đường không?', 'Không, mọi đường qua điểm trung bình đều có tổng bằng 0', 'Có, ra đúng đường OLS', 'Có, ra đường nằm ngang'],
    in: { label: 'Độ dốc thử b', min: 0, max: 3, step: 0.1, value: 0.5 },
    stages: [(b) => `Đường thử đi qua điểm trung bình (2; 3,67) với độ dốc ${num(b)}. Các đoạn dọc là phần dư.`, (b) => `Dựng hình vuông trên mỗi phần dư. Tổng diện tích là SSE = ${num(sseAt(b))}. Kéo độ dốc để tổng này nhỏ nhất.`, (b) => `SSE theo b là parabol 14/3 − 6b + 2b². Đáy ở chỗ đạo hàm −6 + 4b = 0, tức b = Sxy/Sxx = 1,5. Đường thử hiện ở ${num(b)}.`, (b) => `Phá tiêu chuẩn: chỉ đòi tổng phần dư bằng 0. Với b = ${num(b)} tổng đã bằng 0, và với mọi b khác cũng vậy, vì phần dư dương và âm triệt tiêu. Phải bình phương mới phân biệt được các đường.`],
    guide: ['Diện tích các hình vuông khi kéo b', 'Đáy parabol là chỗ đạo hàm bằng 0', 'Nếu mọi x bằng nhau thì Sxx = 0, không có độ dốc nào'],
    view: (at, b) => {
      const f = { a: 11 / 3 - 2 * b, b };
      return at < 2
        ? plot({ x: [0, 4], y: [0, 7], curves: [lineOf(f, 'a', `đường thử, b = ${num(b)}`)], points: dots(three, 'b', 'dữ liệu'), segments: residuals(three, f), squares: at ? three.map(([x, y]) => ({ x, y1: y, y2: f.a + b * x })) : [], label: at ? 'Hình vuông phần dư' : 'Đường thử và phần dư', xlabel: 'x', ylabel: 'y (giây)' })
        : plot({ x: [0, 3], y: at === 2 ? [0, 5] : [-1, 5], curves: [{ f: sseAt, cls: at === 2 ? 'a' : 'd', name: 'SSE(b)' }, ...(at === 3 ? [{ f: () => 0, cls: 'e', name: 'tổng phần dư (luôn 0)' }] : [])], points: [{ x: b, y: at === 2 ? sseAt(b) : 0, cls: 'c', name: 'đường thử hiện tại' }, ...(at === 2 ? [{ x: 1.5, y: 1 / 6, cls: 'b', name: 'nhỏ nhất: b = 1,5' }] : [])], label: at === 2 ? 'SSE theo độ dốc' : 'Tổng phần dư theo độ dốc', xlabel: 'độ dốc b', ylabel: 'giá trị' });
    }
  },
  '8.3': {
    title: 'R² cao vẫn có thể sai dạng',
    ask: ['Dữ liệu là y = x² với x từ 1 đến 8. Khớp đường thẳng thì R² khoảng bao nhiêu?', 'Khoảng 0,95, dù mô hình sai dạng', 'Gần 0', 'Đúng 1'],
    stages: ['Ba điểm và đường OLS: phần dư là −1/6, 1/3, −1/6.', 'Tách biến động của y: SST = 14/3 là tổng quanh trung bình, SSE = 1/6 là phần đường chưa giải thích.', 'R² = 1 − SSE/SST ≈ 0,964. Phương sai sai số s² = SSE/(n − 2) = 1/6 với đúng 1 bậc tự do, nên ba điểm chưa nói được nhiều.', () => `Phá điều kiện “quan hệ thẳng”: y = x². R² = ${num(fit(square).r2)} rất cao, nhưng phần dư tạo hình chữ U: dương ở hai đầu, âm ở giữa. Hình phần dư chỉ ra lỗi mà R² giấu đi.`],
    guide: ['Phần dư có hình dạng gì không', 'R² đo phần giải thích được, không đo đúng dạng', 'Luôn vẽ phần dư theo x sau khi khớp'],
    view: (at) => {
      const [f, q] = [fit(three), fit(square)];
      const rest = (pts, m) => pts.map(([x, y]) => [x, y - m.a - m.b * x]);
      return [
        () => plot({ x: [0, 4], y: [0, 7], curves: [lineOf(f, 'a', 'đường OLS')], points: dots(three, 'b', 'dữ liệu'), segments: residuals(three, f), label: 'Đường OLS và phần dư', xlabel: 'x', ylabel: 'y (giây)' }),
        () => bars([bar('SST', f.sst, 'd'), bar('Đường giải thích', f.sst - f.sse, 'b'), bar('SSE', f.sse, 'e')], { label: 'Tổng bình phương' }),
        () => plot({ x: [0, 4], y: [-0.5, 0.5], curves: [{ f: () => 0, cls: 'd', name: 'mức 0' }], points: dots(rest(three, f), 'e', 'phần dư'), label: 'Phần dư theo x', xlabel: 'x', ylabel: 'phần dư' }),
        () => plot({ x: [0, 9], y: [-8, 8], curves: [{ f: () => 0, cls: 'd', name: 'mức 0' }], points: dots(rest(square, q), 'e', 'phần dư của y = x²'), label: 'Phần dư hình chữ U', xlabel: 'x', ylabel: 'phần dư' })
      ][at]();
    }
  },
  '8.4': {
    title: 'Logarit biến phép nhân thành phép cộng',
    ask: ['Lượt truy cập tăng rồi chững lại ở 1.000. Đồ thị ln y theo ngày có thẳng không?', 'Không, nó cong và nằm ngang dần', 'Có, log luôn làm thẳng', 'Có, vì y vẫn dương'],
    stages: ['Lượt truy cập 100; 120; 144; 172,8. Bước tăng 20; 24; 28,8 lớn dần nên đường cong lên.', 'Tỷ số liên tiếp luôn là 1,2. Lấy ln thì mỗi ngày cộng thêm đúng ln 1,2 ≈ 0,182.', 'ln y = ln 100 + 0,182x là đường thẳng. Quay lại y bằng e^(…): ngày 2 cho 144. Khi có sai số, e của trung bình ln y không phải trung bình của y.', 'Phá điều kiện “tỷ số không đổi”: tăng trưởng chạm trần 1.000. ln y cong xuống; kéo dài đường thẳng ban đầu sẽ dự đoán quá cao. Log cũng không dùng được khi y ≤ 0.'],
    guide: ['Khoảng cách dọc giữa các điểm ln y', 'Tỷ số không đổi thành hiệu không đổi', 'Kiểm ln y có thẳng không trước khi ngoại suy'],
    view: (at) => {
      const start = fit(saturated.slice(0, 3).map(([x, y]) => [x, Math.log(y)]));
      return [
        () => plot({ x: [0, 3.5], y: [80, 200], points: dots(visits, 'a', 'lượt truy cập'), curves: [{ f: (x) => 100 * 1.2 ** x, cls: 'd', name: '100·1,2^x' }], label: 'Lượt truy cập theo ngày', xlabel: 'ngày', ylabel: 'lượt' }),
        () => bars(visits.slice(1).map(([x, y], i) => bar(`ngày ${x} / ngày ${i}`, y / visits[i][1], 'b')), { label: 'Tỷ số liên tiếp', max: 1.5 }),
        () => plot({ x: [0, 3.5], y: [4.4, 5.4], points: dots(visits.map(([x, y]) => [x, Math.log(y)]), 'b', 'ln y'), curves: [{ f: (x) => Math.log(100) + x * Math.log(1.2), name: 'ln 100 + 0,182x' }], label: 'ln y theo ngày', xlabel: 'ngày', ylabel: 'ln y' }),
        () => plot({ x: [0, 7], y: [4, 10], points: dots(saturated.map(([x, y]) => [x, Math.log(y)]), 'e', 'ln y khi có trần'), curves: [lineOf(start, 'd', 'kéo dài ba ngày đầu')], label: 'ln y khi tăng trưởng chững lại', xlabel: 'ngày', ylabel: 'ln y' })
      ][at]();
    }
  },
  '8.5': {
    title: 'Độ dốc mẫu cũng dao động',
    ask: ['Chỉ có 5 điểm nhưng dùng phân phối chuẩn thay cho t(3). Kết luận ở mức 0,05 thay đổi thế nào?', 'p thành 0,034 và bác bỏ nhầm quá sớm', 'Không đổi', 'p tăng lên 0,2'],
    stages: ['Năm điểm cho độ dốc 0,6. Bộ năm điểm khác sẽ cho độ dốc khác.', 'SE(b₁) = √(s²/Sxx) = √(0,8/10) ≈ 0,283. Khoảng 95%: 0,6 ± 3,182 × 0,283 = [−0,30; 1,50], chứa 0.', 't = 0,6/0,283 ≈ 2,12. Với df = 3 đuôi rất dày nên p ≈ 0,124: chưa đủ bằng chứng độ dốc khác 0, cũng chưa chứng minh nó bằng 0.', 'Phá quy tắc df: coi t là chuẩn thì p ≈ 0,034 và ta bác bỏ H₀. Năm điểm mà quên mất 2 bậc tự do sẽ tự tin quá mức.'],
    guide: ['Vùng đuôi của hai đường', 'df nhỏ làm đuôi dày, cần t lớn hơn', 'Báo độ dốc kèm khoảng tin cậy và giả định sai số'],
    view: (at) => [
      () => { const f = fit(five); return plot({ x: [0, 6], y: [0, 7], curves: [lineOf(f, 'a', 'ŷ = 2,2 + 0,6x')], points: dots(five, 'b', 'dữ liệu'), segments: residuals(five, f), label: 'Năm điểm và đường khớp', xlabel: 'x', ylabel: 'y' }); },
      () => spans([['Độ dốc β₁', 0.6 - studentTQuantile(0.975, 3) * Math.sqrt(0.08), 0.6 + studentTQuantile(0.975, 3) * Math.sqrt(0.08), 0.6]], [[0, 'không có xu hướng']], 'độ dốc'),
      () => plot({ x: [-6, 6], y: [0, 0.42], curves: [{ f: tPdf(3), shade: [[-6, -2.1213], [2.1213, 6]], name: 't với df = 3' }], segments: [vline(2.1213, 0.42, 't = 2,12', 'e')], label: 'p-value theo t(3)', xlabel: 't', ylabel: 'mật độ' }),
      () => plot({ x: [-6, 6], y: [0, 0.42], curves: [{ f: tPdf(3), cls: 'd', name: 't với df = 3' }, { f: pdf(0, 1), cls: 'c', shade: [[-6, -2.1213], [2.1213, 6]], name: 'chuẩn (dùng sai)' }], segments: [vline(2.1213, 0.42, '2,12', 'e')], label: 'p-value nếu dùng nhầm phân phối chuẩn', xlabel: 't', ylabel: 'mật độ' })
    ][at]()
  },
  '8.6': {
    title: 'Trung bình nhiều lần đo hay một lần đo mới?',
    ask: ['Cùng x₀, cùng độ tin cậy 95%. Khoảng nào rộng hơn?', 'Khoảng cho một lần đo mới', 'Khoảng cho trung bình nhiều lần đo', 'Hai khoảng bằng nhau'],
    verdictAt: 2,
    in: { label: 'x₀', min: 1, max: 5, step: 0.5, value: 3 },
    stages: [(x) => `Năm điểm và đường ŷ = 2,2 + 0,6x. Tại x₀ = ${num(x)}, dự đoán điểm là ŷ = ${num(2.2 + 0.6 * x)}. Chọn khoảng nào rộng hơn trước khi xem tiếp.`, (x) => { const r = regressionIntervals({ ...model86, x0: x }); return `Trung bình của rất nhiều lần đo tại x₀: chỉ không chắc về vị trí đường. SE = √(s²(1/n + (x₀ − x̄)²/Sxx)) = ${num(r.ci.se)}, khoảng [${num(r.ci.lo)}; ${num(r.ci.hi)}]. Hẹp nhất tại x̄ = 3, vì đường luôn xoay quanh điểm trung bình.`; }, (x) => { const r = regressionIntervals({ ...model86, x0: x }); return `Một lần đo mới còn lệch khỏi đường một lượng có phương sai s². Đó là số 1 thêm trong căn: SE = √(s²(1 + 1/n + …)) = ${num(r.pi.se)}, khoảng [${num(r.pi.lo)}; ${num(r.pi.hi)}].`; }, 'Phá điều kiện “trong miền dữ liệu”: tại x₀ = 9 cả hai dải loe rộng, và công thức không hề biết quan hệ ngoài đoạn [1; 5] còn thẳng hay không. Dải rộng chưa bao gồm rủi ro sai dạng mô hình.'],
    guide: ['Độ rộng hai dải tại x₀ và tại x̄', 'Phần +1 là dao động của chính lần đo mới', 'Hỏi về một ngày cụ thể dùng khoảng dự đoán; hỏi về mức trung bình dùng khoảng tin cậy'],
    view: (at, x) => {
      const x0 = at === 3 ? 9 : x;
      const r = regressionIntervals({ ...model86, x0 });
      const pair = (key, cls, name) => ['lo', 'hi'].map((side) => ({ f: bounds(key, side), cls, name }));
      const edge = regressionIntervals({ ...model86, s2: 0, x0: 3 });
      return plot({
        x: at === 3 ? [0, 10] : [0.5, 5.5], y: at === 3 ? [-4, 18] : [-2, 10],
        curves: [lineOf(model86, 'a', 'ŷ = 2,2 + 0,6x'), ...(at ? pair('ci', 'c', 'dải cho trung bình') : []), ...(at >= 2 ? pair('pi', 'b', 'dải cho một lần đo mới') : [])],
        points: [...dots(five, 'd', 'dữ liệu'), { x: x0, y: r.y, cls: 'c', name: `x₀ = ${num(x0)}` }],
        segments: at === 3 ? [vline(1, 18, 'miền dữ liệu 1', 'd'), { ...vline(5, 18, 'miền dữ liệu 5', 'd'), y1: -4 }] : [{ x1: 3, x2: 3, y1: -2, y2: 10, cls: 'd', name: 'x̄ = 3' }],
        label: ['Đường hồi quy', 'Dải cho giá trị trung bình', 'Hai dải 95%', 'Ngoại suy tới x₀ = 9'][at], xlabel: 'x', ylabel: 'y'
      }) + (at === 3 ? table(['Trường hợp biên', 'Kết quả'], [['s = 0', `hai khoảng cùng rộng ${num(edge.pi.hi - edge.pi.lo)}`], ['mọi x bằng nhau (Sxx = 0)', 'không có độ dốc, không tính được'], ['n ≤ 2', 'không còn bậc tự do để ước lượng s²']]) : '');
    }
  }
};

function sseAt(b) { return 14 / 3 - 6 * b + 2 * b * b; }
const pooled = { se: Math.sqrt(((19 * 1 + 4 * 16) / 23) * (1 / 20 + 1 / 5)) };
