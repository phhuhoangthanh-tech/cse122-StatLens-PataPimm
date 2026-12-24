/** Hình cơ chế chương 3–5. */
import { cells, bars, plot, num, range, sum, mean, variance, g, bar, vline, once, rng, gauss, histogram, dots, normalPDF } from './kit.js';
import { binomialPMF, poissonPMF, chiSquarePDF } from '../../distribution.js';

const pdf = (mu, sd) => (x) => normalPDF(x, mu, sd);
/** Trung bình của n quan sát từ tổng thể lệch phải có μ = 60, σ = 12; `block` quan sát liền nhau giống hệt nhau. */
const sampleMeans = (n, block, seed) => once(() => {
  const next = rng(seed);
  return range(3000, () => mean(range(n / block, () => 48 - 12 * Math.log(1 - next()))));
});
const means16 = sampleMeans(16, 1, 5);
const means64 = sampleMeans(64, 1, 6);
const meansBlock = sampleMeans(16, 4, 7);
/** (n − 1)s²/σ² của mẫu n = 10; `draw` sinh một quan sát có phương sai 1. */
const chiStats = (draw, seed) => once(() => {
  const next = rng(seed);
  return range(3000, () => 9 * variance(range(10, () => draw(next))));
});
const chiNormal = chiStats(gauss, 8);
const chiSkewed = chiStats((next) => -Math.log(1 - next()), 9);
export const shareAbove = (list, c) => list.filter((v) => v > c).length / list.length;
export const simulations = { means16, means64, meansBlock, chiNormal, chiSkewed };

const before = [12, 10, 14, 11];
const after = [10, 9, 12, 11];
const sse = (list, c) => sum(list.map((v) => (v - c) ** 2));

export default {
  '3.1': {
    title: 'Kỳ vọng là điểm cân bằng',
    ask: ['Đặt điểm tựa ở 1,25 (trung bình cộng của 0,5 và 2) thì đòn cân thế nào?', 'Lệch về phía 0,5, vì phía đó nặng hơn', 'Vẫn cân', 'Lệch về phía 2'],
    stages: ['Hai mức chi phí 0,5 và 2, đặt quả nặng bằng xác suất: 0,7 và 0,3.', 'Mỗi mức góp x × p: 0,35 và 0,60. Cộng lại được 0,95.', 'Tại 0,95 hai phía cân nhau: 0,45 × 0,7 = 1,05 × 0,3 = 0,315. Đó là lý do E(X) là tâm, dù không request nào tốn đúng 0,95.', 'Phá trọng số: lấy trung bình cộng 1,25. Mômen hai phía là 0,525 và 0,225 nên đòn nghiêng. Trung bình cộng chỉ đúng khi hai mức có xác suất bằng nhau.'],
    guide: ['Hai quả nặng và điểm tựa', 'Mức nào hay xảy ra thì kéo tâm về phía nó', 'Dùng E(X) cho tổng dài hạn, không cho một request'],
    view: (at) => [
      () => plot({ x: [0, 2.5], y: [0, 1], points: [{ x: 0.5, y: 0.7, r: 12, name: 'mô hình nhỏ, p = 0,7' }, { x: 2, y: 0.3, r: 8, cls: 'c', name: 'mô hình lớn, p = 0,3' }], segments: [{ x1: 0.5, x2: 0.5, y1: 0, y2: 0.7 }, { x1: 2, x2: 2, y1: 0, y2: 0.3 }], label: 'Xác suất đặt tại từng mức chi phí', xlabel: 'chi phí', ylabel: 'xác suất' }),
      () => bars([bar('0,5 × 0,7', 0.35), bar('2 × 0,3', 0.6, 'c'), bar('E(X)', 0.95, 'b')], { label: 'Đóng góp vào kỳ vọng' }),
      () => bars([bar('Trái: 0,45 × 0,7', 0.315), bar('Phải: 1,05 × 0,3', 0.315, 'c')], { label: 'Mômen quanh 0,95', max: 0.6 }),
      () => bars([bar('Trái: 0,75 × 0,7', 0.525), bar('Phải: 0,75 × 0,3', 0.225, 'c')], { label: 'Mômen quanh 1,25', max: 0.6 })
    ][at]()
  },
  '3.2': {
    title: 'Vì sao phải bình phương độ lệch?',
    ask: ['Đổi một lần đo của A từ 102 thành 162 ms. Phương sai mẫu của A (đang là 4) sẽ thế nào?', 'Tăng hàng trăm lần', 'Tăng khoảng 60', 'Tăng khoảng gấp đôi'],
    stages: ['Hai dịch vụ cùng trung bình 100 ms, đặt trên cùng một thang đo.', 'Độ lệch có dấu: A là −2, 0, 2; B là −20, 0, 20. Cả hai tổng bằng 0, nên cộng thẳng không phân biệt được.', 'Bình phương làm mất dấu và phạt độ lệch lớn: 4 + 0 + 4 = 8 so với 400 + 0 + 400 = 800. Chia n − 1 = 2 được s² = 4 và 400 ms²; căn bậc hai trả về ms.', 'Thêm một giá trị ngoại lai: A = 98, 100, 162. Trung bình thành 120 và s² = 1.324. Phương sai rất nhạy với một điểm.'],
    guide: ['Độ dài đoạn từ điểm tới trung bình', 'Bình phương biến độ lệch thành diện tích', 'So độ ổn định bằng SD cùng đơn vị, và nhìn ngoại lai trước'],
    view: (at) => {
      const a = at === 3 ? [98, 100, 162] : [98, 100, 102];
      const b = [80, 100, 120];
      const lines = (list, y, cls, name) => list.map((v) => ({ x1: mean(list), x2: v, y1: y, y2: y, cls, name }));
      return at === 2
        ? bars([bar('A: tổng bình phương', 8), bar('B: tổng bình phương', 800, 'c')], { label: 'Tổng bình phương độ lệch (ms²)' })
        : plot({ x: [70, 170], y: [0, 3], points: [...dots(a.map((v) => [v, 2]), 'a', 'dịch vụ A'), ...dots(b.map((v) => [v, 1]), 'c', 'dịch vụ B')], segments: at ? [...lines(a, 2, 'a', 'độ lệch của A'), ...lines(b, 1, 'c', 'độ lệch của B')] : [], label: 'Ba lần đo của hai dịch vụ', xlabel: 'độ trễ (ms)', ylabel: 'dịch vụ' });
    }
  },
  '3.3': {
    title: 'Dịch thì giữ độ rộng, nhân thì kéo giãn',
    ask: ['X và Z có hiệp phương sai dương. Bỏ qua nó khi tính Var(X + Z) thì sao?', 'Đánh giá thấp độ biến động', 'Đánh giá cao độ biến động', 'Không ảnh hưởng'],
    stages: ['X có tâm 5 và phương sai 4 (vẽ bằng đường chuẩn để dễ nhìn).', 'Cộng 3: cả đường dịch sang phải, tâm 8, độ rộng giữ nguyên. Vì vậy Var(X + b) = Var(X).', 'Nhân 2 rồi cộng 3: tâm 13. Mọi độ lệch dài gấp 2 nên bình phương gấp 4: Var(Y) = 4 × 4 = 16.', 'Phá giả định “không liên quan”: Var X = 4, Var Z = 9, Cov = 2. Cộng 4 + 9 = 13 bỏ sót 2·Cov = 4; đúng là 17, đường rộng hơn.'],
    guide: ['Tâm và độ rộng của hai đường', 'a tác động lên bình phương độ lệch nên thành a²', 'Hỏi về Cov trước khi cộng phương sai'],
    view: (at) => plot(at < 3 ? {
      x: [-2, 28], y: [0, 0.22],
      curves: [{ f: pdf(5, 2), cls: at ? 'd' : 'a', name: 'X: tâm 5, SD 2' }, ...(at === 1 ? [{ f: pdf(8, 2), cls: 'b', name: 'X + 3: tâm 8, SD 2' }] : []), ...(at === 2 ? [{ f: pdf(13, 4), cls: 'c', name: '2X + 3: tâm 13, SD 4' }] : [])],
      label: 'Biến đổi tuyến tính của X', xlabel: 'chi phí', ylabel: 'mật độ'
    } : {
      x: [-15, 15], y: [0, 0.13],
      curves: [{ f: pdf(0, Math.sqrt(13)), cls: 'd', name: 'bỏ Cov: phương sai 13' }, { f: pdf(0, Math.sqrt(17)), cls: 'e', name: 'có Cov = 2: phương sai 17' }],
      label: 'Độ rộng của X + Z quanh tâm', xlabel: 'độ lệch của X + Z', ylabel: 'mật độ'
    })
  },
  '3.4': {
    title: 'Dấu của tích hai độ lệch',
    ask: ['Dữ liệu nằm trên một đường cong đối xứng. r có thể bằng 0 dù y hoàn toàn do x quyết định không?', 'Có, r chỉ đo phần liên hệ đường thẳng', 'Không, r = 0 nghĩa là độc lập', 'Không, khi đó r = 1'],
    stages: ['Bốn điểm và hai đường trung bình x̄ = 2,5; ȳ = 4 chia mặt phẳng thành bốn góc.', 'Mỗi điểm góp (x − x̄)(y − ȳ): 3; 0,5; 0,5; 3. Điểm ở góc phải trên và trái dưới đều góp dương.', 'Tổng Sxy = 7. Chia cho √(Sxx·Syy) = √50 để bỏ đơn vị: r ≈ 0,99.', 'Phá điều kiện “liên hệ thẳng”: y = (x − 2,5)². Các tích dương và âm triệt tiêu, Sxy = 0 và r = 0, dù biết x là biết y.'],
    guide: ['Điểm nằm ở góc nào', 'Góc cùng chiều góp dương, trái chiều góp âm', 'Luôn vẽ dữ liệu trước khi đọc r'],
    view: (at) => {
      const pts = at === 3 ? [[1, 2.25], [2, 0.25], [3, 0.25], [4, 2.25]] : [[1, 2], [2, 3], [3, 5], [4, 6]];
      const my = mean(pts.map((p) => p[1]));
      return at === 1 || at === 2
        ? bars(pts.map(([x, y]) => bar(`(${x}; ${y})`, (x - 2.5) * (y - my), 'b')).concat(at === 2 ? [bar('Sxy', 7, 'c')] : []), { label: 'Tích hai độ lệch' })
        : plot({ x: [0, 5], y: [0, at ? 3 : 8], points: dots(pts, 'a', 'lần đo'), segments: [{ x1: 2.5, x2: 2.5, y1: 0, y2: 8, name: 'x̄ = 2,5' }, { x1: 0, x2: 5, y1: my, y2: my, cls: 'c', name: `ȳ = ${num(my)}` }], label: 'Dữ liệu và hai đường trung bình', xlabel: 'tải', ylabel: 'độ trễ' });
    }
  },
  '4.1': {
    title: 'Hệ số C(n, k) đếm vị trí',
    ask: ['Mười request cùng dùng một máy chủ: máy chết thì cả mười lỗi. P(không lỗi) thay đổi thế nào?', 'Tăng lên 0,9 dù tỷ lệ lỗi mỗi request vẫn 0,1', 'Vẫn 0,349', 'Giảm về 0'],
    stages: ['Một lô 10 request có đúng 1 lỗi, ở vị trí thứ 3. Xác suất của riêng dãy này: 0,1 × 0,9⁹ ≈ 0,0387.', 'Lỗi có thể nằm ở bất kỳ vị trí nào trong 10 vị trí. Mười dãy, xác suất bằng nhau: C(10, 1) = 10.', 'P(X = 1) = 10 × 0,0387 ≈ 0,387. Làm vậy cho mọi k ta được phân phối nhị thức; P(X = 0) = 0,9¹⁰ ≈ 0,349.', 'Phá điều kiện “độc lập”: cả lô lỗi cùng lúc hoặc không lỗi. P(X = 0) = 0,9 và P(X = 10) = 0,1. Kỳ vọng vẫn là 1 nhưng công thức nhị thức sai hẳn.'],
    guide: ['Vị trí ô lỗi trong mỗi hàng', 'Cùng số lỗi thì mọi dãy có cùng xác suất, nên chỉ cần đếm dãy', 'Kiểm tra độc lập và cùng p trước khi dùng'],
    view: (at) => [
      () => cells([g('Không lỗi', 9, 'b', '✓'), g('Lỗi', 1, 'e', 'L')], { cols: 10, label: 'Một dãy 10 request, lỗi ở vị trí 3', unit: 'request', order: range(10, (i) => (i === 2 ? 1 : 0)) }),
      () => cells([g('Không lỗi', 90, 'b', '✓'), g('Lỗi', 10, 'e', 'L')], { cols: 10, label: 'Mười dãy có đúng một lỗi, mỗi hàng một dãy', unit: 'ô', order: range(100, (i) => (i % 10 === Math.floor(i / 10) ? 1 : 0)) }),
      () => bars(range(6, (k) => bar(`k = ${k}`, binomialPMF(k, 10, 0.1), k ? 'a' : 'b')), { label: 'P(X = k), n = 10, p = 0,1', max: 1 }),
      () => bars(range(11, (k) => bar(`${k}`, k === 0 ? 0.9 : k === 10 ? 0.1 : 0, 'e')), { label: 'P(X = k) khi lỗi cả lô', max: 1 })
    ][at]()
  },
  '4.2': {
    title: 'Mỗi lần rút làm đổi tỷ lệ còn lại',
    ask: ['Nếu trả linh kiện lại sau mỗi lần rút, P(không gặp lỗi) thay đổi thế nào?', 'Lớn hơn một chút: 0,316 thay vì 0,282', 'Không đổi', 'Nhỏ hơn'],
    stages: ['Lô 20 linh kiện, 5 cái lỗi.', 'Rút bốn cái tốt liên tiếp, không trả lại: mẫu số giảm 20, 19, 18, 17 và số cái tốt giảm 15, 14, 13, 12. Xác suất rút được cái tốt giảm dần.', 'Nhân bốn số đó: 15·14·13·12 / (20·19·18·17) ≈ 0,282, đúng bằng C(15,4)/C(20,4). Kỳ vọng số lỗi vẫn là 4 × 5/20 = 1, vì mỗi vị trí rút đều có xác suất lỗi 5/20 khi chưa biết các lần khác.', 'Phá điều kiện “không hoàn lại”: trả lại thì xác suất đứng yên ở 0,75, và 0,75⁴ ≈ 0,316. Khi lô rất lớn hai cách mới gần nhau.'],
    guide: ['Bốn cột giảm dần hay đứng yên', 'Không hoàn lại làm các lần rút phụ thuộc nhau', 'Hỏi “có trả lại không” trước khi chọn nhị thức hay siêu bội'],
    view: (at) => [
      () => cells([g('Lỗi', 5, 'e', 'L'), g('Tốt', 15, 'b', '✓')], { cols: 10, label: 'Lô 20 linh kiện', unit: 'cái' }),
      () => bars(range(4, (i) => bar(`Lần ${i + 1}: ${15 - i}/${20 - i}`, (15 - i) / (20 - i))), { label: 'P(rút được cái tốt), không hoàn lại', max: 1 }),
      () => bars(range(4, (i) => bar(`Sau lần ${i + 1}`, range(i + 1, (j) => (15 - j) / (20 - j)).reduce((a, b) => a * b, 1), i === 3 ? 'c' : 'a')), { label: 'P(chưa gặp lỗi nào)', max: 1 }),
      () => bars([bar('Không hoàn lại', 1365 / 4845), bar('Có hoàn lại', 0.75 ** 4, 'e')], { label: 'P(4 cái đều tốt)', max: 0.5 })
    ][at]()
  },
  '4.3': {
    title: 'Trục x và trục z tô cùng một vùng',
    ask: ['Quy trình đóng gói không bao giờ cho gói dưới 246 g, nhưng vẫn có trung bình 250 và SD 4. Dùng Φ(−1) thì sao?', 'Sai: tỷ lệ thật dưới 246 là 0, không phải 16%', 'Vẫn đúng vì trung bình và SD không đổi', 'Sai, tỷ lệ thật là 50%'],
    in: { label: 'Ngưỡng (g)', min: 240, max: 260, step: 1, value: 246 },
    stages: ['Mô hình N(250; 4²). SD 4 g là đơn vị đo độ xa so với tâm.', (c) => `Tô vùng nhẹ hơn ${num(c)} g.`, (c) => `Đổi sang z = (${num(c)} − 250)/4 = ${num((c - 250) / 4)}. Trục đổi nhãn, vùng tô giữ nguyên diện tích, nên một bảng Φ dùng được cho mọi μ và σ.`, (c) => `Phá điều kiện “chuẩn”: phân phối lệch phải bắt đầu từ 246 g, cùng trung bình 250 và SD 4. Tỷ lệ dưới ${num(c)} g là ${num(c > 246 ? 1 - Math.exp(-(c - 246) / 4) : 0)}, khác con số từ bảng Φ.`],
    guide: ['Vùng tô ở hai trục', 'z đếm số SD tính từ trung bình', 'Kiểm tra dáng dữ liệu trước khi tra Φ'],
    view: (at, c) => {
      const z = (c - 250) / 4;
      if (at === 2) return plot({ x: [-4, 4], y: [0, 0.42], curves: [{ f: pdf(0, 1), shade: [[-4, z]], name: 'N(0; 1)' }], segments: [vline(z, 0.42, `z = ${num(z)}`, 'e')], label: 'Cùng vùng tô trên trục z', xlabel: 'z (số SD)', ylabel: 'mật độ' });
      const f = at === 3 ? (x) => (x >= 246 ? Math.exp(-(x - 246) / 4) / 4 : 0) : pdf(250, 4);
      return plot({ x: [234, 266], y: [0, at === 3 ? 0.27 : 0.11], curves: [{ f, cls: at === 3 ? 'c' : 'a', shade: at ? [[234, c]] : [], name: at === 3 ? 'phân phối lệch, cùng μ và σ' : 'N(250; 4²)' }], segments: at ? [vline(c, 0.3, `${num(c)} g`, 'e')] : [], label: 'Khối lượng gói', xlabel: 'khối lượng (g)', ylabel: 'mật độ' });
    }
  },
  '4.4': {
    title: 'Đếm sự kiện và chờ sự kiện là hai mặt',
    ask: ['Vẫn trung bình 3 request mỗi phút, nhưng request dồn vào 1/3 số phút. Tỷ lệ phút trống thay đổi thế nào?', 'Tăng lên khoảng 67%', 'Vẫn khoảng 5% vì trung bình không đổi', 'Giảm về 0'],
    stages: ['Đếm số request trong mỗi phút khi chúng đến đều đặn về tốc độ, λ = 3: phân phối Poisson.', 'Cột k = 0 là phút trống: P(N = 0) = e⁻³ ≈ 0,0498.', 'Nhìn bằng đồng hồ: “phút đầu trống” chính là “chờ hơn 1 phút”. Diện tích đuôi của phân phối mũ sau t = 1 cũng là e⁻³.', 'Phá điều kiện “tốc độ không đổi”: 1/3 số phút có λ = 9, còn lại λ = 0. Trung bình vẫn 3 nhưng P(N = 0) ≈ 0,667. Poisson với λ = 3 không mô tả được dữ liệu dồn cục.'],
    guide: ['Cột k = 0 và vùng đuôi sau t = 1', 'Cùng một biến cố, hai biến ngẫu nhiên', 'So tỷ lệ phút trống thật với e^(−λ) để phát hiện dồn cục'],
    view: (at) => [
      () => bars(range(10, (k) => bar(`${k}`, poissonPMF(k, 3))), { label: 'P(N = k), λ = 3 mỗi phút', max: 0.7 }),
      () => bars(range(10, (k) => bar(`${k}`, poissonPMF(k, 3), k ? 'd' : 'c')), { label: 'P(N = k), tô phút trống', max: 0.7 }),
      () => plot({ x: [0, 3], y: [0, 3], curves: [{ f: (t) => 3 * Math.exp(-3 * t), cls: 'c', shade: [[1, 3]], name: 'mật độ thời gian chờ' }], segments: [vline(1, 3, '1 phút', 'e')], label: 'Thời gian chờ request đầu tiên', xlabel: 'thời gian (phút)', ylabel: 'mật độ' }),
      () => bars(range(10, (k) => bar(`${k}`, (k ? 0 : 2 / 3) + poissonPMF(k, 9) / 3, k ? 'd' : 'e')), { label: 'P(N = k) khi request dồn cục', max: 0.7 })
    ][at]()
  },
  '5.1': {
    title: 'Trọng số sửa tỷ lệ tầng, không tạo ra dữ liệu',
    ask: ['Bộ test không có người dùng desktop nào. Đặt lại trọng số có cứu được không?', 'Không, vì chưa biết gì về lỗi trên desktop', 'Có, cho desktop trọng số 0,3', 'Có, nếu tăng số mẫu mobile'],
    stages: ['Tổng thể: 70 mobile và 30 desktop trong 100 người dùng.', 'Bộ test lấy 50/50. Mobile bị giảm vai trò, desktop được tăng vai trò.', 'Lấy tỷ lệ lỗi từng tầng rồi ghép theo tỷ trọng thật: 0,7 × 4% + 0,3 × 1% = 3,1%, thay cho 2,5% của bộ test lệch.', 'Phá điều kiện “đủ tầng”: bộ test chỉ có mobile. Tỷ lệ lỗi desktop không có số nào để nhân với 0,3. Thêm bao nhiêu mẫu mobile cũng chỉ cho 4% chính xác hơn.'],
    guide: ['Tỷ lệ hai màu ở tổng thể và ở mẫu', 'Lệch tỷ lệ tầng sửa được, thiếu tầng thì không', 'Kiểm tra từng nhóm có mặt trong mẫu trước khi tính trọng số'],
    view: (at) => [
      () => cells([g('Mobile', 70, 'a', 'M'), g('Desktop', 30, 'b', 'D')], { cols: 20, label: 'Tổng thể', unit: 'người' }),
      () => cells([g('Mobile', 50, 'a', 'M'), g('Desktop', 50, 'b', 'D')], { cols: 20, label: 'Bộ test', unit: 'người' }),
      () => bars([bar('Bộ test 50/50 (%)', 2.5, 'd'), bar('Theo tỷ trọng thật (%)', 3.1, 'b')], { label: 'Ước lượng tỷ lệ lỗi (%)', max: 5 }),
      () => bars([bar('Mobile (%)', 4), bar('Desktop (%)', 0, 'd', 'không có dữ liệu')], { label: 'Tỷ lệ lỗi biết được từng tầng (%)', max: 5 })
    ][at]()
  },
  '5.2': {
    title: 'Vì sao chia cho n − 1?',
    ask: ['Đổi giá trị 10 thành 100. Trung bình và trung vị thay đổi thế nào?', 'Trung bình tăng mạnh, trung vị giữ nguyên', 'Cả hai cùng tăng mạnh', 'Trung bình giữ nguyên, trung vị tăng'],
    stages: ['Năm lần đo 1, 2, 3, 4, 10. Trung vị 3 đứng giữa hàng, trung bình 4 bị kéo về phía 10.', 'Tổng bình phương độ lệch quanh x̄ = 4 là 9 + 4 + 1 + 0 + 36 = 50.', 'Thử mọi tâm c: đường cong thấp nhất đúng tại x̄. Quanh μ thật tổng này chỉ có thể bằng hoặc lớn hơn 50, nên 50/5 có xu hướng thấp hơn σ². Chia n − 1 = 4 để bù: s² = 12,5.', 'Thêm ngoại lai: đổi 10 thành 100. Trung bình nhảy lên 22, trung vị vẫn 3. Khi có ngoại lai, báo cáo cả hai.'],
    guide: ['Đáy của đường cong ở bước 3', 'x̄ được chọn từ chính dữ liệu nên luôn cho tổng nhỏ nhất', 'Dùng n − 1 khi năm số là mẫu, n khi là cả tổng thể'],
    view: (at) => {
      const list = [1, 2, 3, 4, at === 3 ? 100 : 10];
      if (at === 1) return bars(list.map((v) => bar(`${v}`, (v - 4) ** 2)), { label: 'Bình phương độ lệch quanh 4' });
      if (at === 2) return plot({ x: [0, 8], y: [0, 160], curves: [{ f: (c) => sse(list, c), name: 'tổng bình phương quanh c' }], points: [{ x: 4, y: 50, cls: 'c', name: 'thấp nhất tại x̄ = 4' }], label: 'Tổng bình phương độ lệch theo tâm c', xlabel: 'tâm c', ylabel: 'tổng bình phương' });
      return plot({ x: [0, at ? 105 : 12], y: [0, 2], points: dots(list.map((v) => [v, 0.6]), 'a', 'lần đo'), segments: [vline(3, 2, 'trung vị 3', 'b'), { ...vline(mean(list), 1.6, `trung bình ${num(mean(list))}`, 'e'), label: '' }], label: 'Năm lần đo', xlabel: 'độ trễ (10 ms)', ylabel: '' });
    }
  },
  '5.3': {
    title: 'Trung bình mẫu dao động ít hơn từng quan sát',
    ask: ['16 lần đo nhưng cứ 4 lần liền nhau giống hệt nhau. SE thật so với 3 ms thế nào?', 'Lớn gấp đôi, vì chỉ có 4 thông tin độc lập', 'Vẫn 3 ms vì n = 16', 'Nhỏ hơn 3 ms'],
    stages: ['Tổng thể lệch phải, μ = 60 và σ = 12 ms. Một quan sát dao động rộng.', 'Lấy 3.000 mẫu, mỗi mẫu 16 quan sát, vẽ 3.000 trung bình (mô phỏng). Độ rộng còn khoảng 12/√16 = 3 ms.', 'Với n = 64, SE = 1,5 ms và hình đã gần đường chuẩn dù tổng thể lệch. Lệch càng nặng thì càng cần n lớn; không có con số 30 đúng cho mọi trường hợp.', 'Phá điều kiện “độc lập”: 16 lần đo thật ra là 4 giá trị lặp lại. Độ rộng thật là 12/√4 = 6 ms, trong khi công thức vẫn báo 3 ms.'],
    guide: ['Độ rộng của hình, không phải chiều cao', 'σ là dao động của một lần đo, SE là của trung bình', 'Hỏi các lần đo có độc lập không trước khi chia √n'],
    view: (at) => plot({
      x: [40, 100], y: [0, 0.3],
      curves: [
        () => [{ f: (x) => (x >= 48 ? Math.exp(-(x - 48) / 12) / 12 : 0), name: 'một quan sát X' }],
        () => [{ f: histogram(means16(), 40, 100, 60), name: 'trung bình của 16 quan sát' }],
        () => [{ f: histogram(means64(), 40, 100, 60), name: 'trung bình của 64 quan sát' }, { f: pdf(60, 1.5), cls: 'c', name: 'đường chuẩn SE = 1,5' }],
        () => [{ f: histogram(meansBlock(), 40, 100, 60), cls: 'e', name: '16 lần đo phụ thuộc' }, { f: pdf(60, 3), cls: 'd', name: 'công thức báo SE = 3' }]
      ][at](),
      label: ['Phân phối của một quan sát', 'Trung bình mẫu n = 16', 'Trung bình mẫu n = 64', 'Trung bình của 16 lần đo phụ thuộc'][at], xlabel: 'độ trễ (ms)', ylabel: 'mật độ'
    })
  },
  '5.4': {
    title: 'Ghép cặp loại bỏ khác biệt giữa các thiết bị',
    ask: ['Quên rằng cùng 4 thiết bị và tính như hai mẫu độc lập. SE thay đổi thế nào?', 'Lớn hơn gấp đôi', 'Không đổi', 'Nhỏ hơn'],
    stages: ['Bốn thiết bị, trước và sau. Các thiết bị khác nhau nhiều: từ 10 tới 14 giây.', 'Nối đúng cặp: hiệu D = sau − trước là −2, −1, −2, 0. Khác biệt giữa thiết bị đã bị trừ đi.', 'Chỉ còn một mẫu gồm bốn hiệu: D̄ = −1,25; s_D ≈ 0,957; SE = s_D/√4 ≈ 0,479.', 'Phá ghép cặp: coi 8 số là hai mẫu độc lập thì SE ≈ 1,070. Hiệu trung bình vẫn −1,25 nhưng tín hiệu bị chìm trong khác biệt giữa thiết bị.'],
    guide: ['Độ dốc từng đoạn nối', 'Thiết bị tự làm mốc so sánh cho chính nó', 'Ghép cặp chỉ khi hai số đo cùng một đối tượng'],
    view: (at) => [
      () => plot({ x: [-0.3, 1.3], y: [8, 15], points: [...dots(before.map((v) => [0, v]), 'a', 'trước'), ...dots(after.map((v) => [1, v]), 'c', 'sau')], label: 'Thời gian trước và sau, chưa ghép', xlabel: '0 = trước, 1 = sau', ylabel: 'giây' }),
      () => plot({ x: [-0.3, 1.3], y: [8, 15], points: [...dots(before.map((v) => [0, v]), 'a', 'trước'), ...dots(after.map((v) => [1, v]), 'c', 'sau')], segments: before.map((v, i) => ({ x1: 0, x2: 1, y1: v, y2: after[i], cls: 'b', name: `thiết bị ${i + 1}: ${num(after[i] - v)}` })), label: 'Mỗi thiết bị một đoạn nối', xlabel: '0 = trước, 1 = sau', ylabel: 'giây' }),
      () => plot({ x: [-3, 1], y: [0, 2], points: dots(before.map((v, i) => [after[i] - v, 0.5 + 0.2 * i]), 'b', 'hiệu D của từng thiết bị'), segments: [{ ...vline(-1.25, 2, 'D̄ = −1,25', 'e') }, { x1: -1.25 - 0.479, x2: -1.25 + 0.479, y1: 0.2, y2: 0.2, cls: 'c', name: 'D̄ ± SE' }, vline(0, 2, 'không đổi', 'd')], label: 'Bốn hiệu D', xlabel: 'sau − trước (giây)', ylabel: '' }),
      () => bars([bar('Ghép cặp', Math.sqrt(variance(before.map((v, i) => after[i] - v)) / 4), 'b'), bar('Coi là độc lập', Math.sqrt((variance(before) + variance(after)) / 4), 'e')], { label: 'SE của hiệu trung bình (giây)' })
    ][at]()
  },
  '5.5': {
    title: 'Phương sai mẫu dao động theo χ²',
    ask: ['Tổng thể lệch mạnh thay vì chuẩn. Tỷ lệ mẫu có thống kê vượt 12 thay đổi thế nào?', 'Khác hẳn con số tra từ χ²(9)', 'Không đổi vì phương sai vẫn đúng', 'Luôn bằng 0'],
    stages: ['Giả sử σ² đúng bằng mốc. Lấy 3.000 mẫu chuẩn cỡ 10, mỗi mẫu tính 9s²/σ² (mô phỏng). Cùng một σ² mà thống kê dao động từ khoảng 2 tới hơn 20.', 'Đường χ² với 9 bậc tự do khớp hình này: tâm ở 9. Mất một bậc tự do vì x̄ được tính từ chính mẫu.', 'Case này cho 9 × 4/3 = 12. Vùng bên phải 12 chiếm khoảng 21%, nên 12 không hề hiếm khi σ² = 3.', () => `Phá điều kiện “chuẩn”: tổng thể lệch phải, cùng phương sai. Trong mô phỏng, tỷ lệ vượt 12 là ${num(100 * shareAbove(chiSkewed(), 12), 1)}% và vượt 20 là ${num(100 * shareAbove(chiSkewed(), 20), 1)}%, trong khi χ² chỉ cho khoảng 1,8% vượt 20.`],
    guide: ['Hình mô phỏng so với đường cong', 'df = n − 1 vì đã dùng x̄', 'Kiểm tra dữ liệu gần chuẩn trước khi tra χ²'],
    view: (at) => plot({
      x: [0, 32], y: [0, 0.14],
      curves: [{ f: histogram(at === 3 ? chiSkewed() : chiNormal(), 0, 32, 32), cls: at === 3 ? 'e' : 'd', name: at === 3 ? 'mẫu từ tổng thể lệch' : 'mẫu từ tổng thể chuẩn' }, ...(at ? [{ f: (x) => (x > 0 ? chiSquarePDF(x, 9) : 0), cls: 'a', shade: at === 2 ? [[12, 32]] : [], name: 'χ² với df = 9' }] : [])],
      segments: at >= 2 ? [vline(12, 0.14, '12', 'c')] : [], label: 'Phân phối của 9s²/σ²', xlabel: '9s²/σ²', ylabel: 'mật độ'
    })
  }
};
