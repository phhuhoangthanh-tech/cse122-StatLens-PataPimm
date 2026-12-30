import { T, B, D, P, I, Phi, tCDF, tQ, C, vi, q, sum, mean, need, slide } from './kit.js';

const Z = 1.959963985;
const ols = (xs, ys) => {
  const [mx, my] = [mean(xs), mean(ys)];
  const sxx = sum(xs.map((v) => (v - mx) ** 2));
  const sxy = sum(xs.map((v, i) => (v - mx) * (ys[i] - my)));
  const b1 = sxy / sxx; const b0 = my - b1 * mx;
  const res = xs.map((v, i) => ys[i] - b0 - b1 * v);
  const sse = sum(res.map((e) => e * e));
  const sst = sum(ys.map((v) => (v - my) ** 2));
  return { mx, my, sxx, sxy, sst, b0, b1, res, sse };
};
const points = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
const wilson = (x, n) => {
  const p = x / n; const d = 1 + Z * Z / n;
  const c = (p + Z * Z / (2 * n)) / d; const h = Z * Math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)) / d;
  return [c - h, c + h];
};
const twoSidedT = (t, df) => 2 * (1 - tCDF(Math.abs(t), df));

export default {
  '6.1': {
    s: 'Hai bộ test giả lập: bộ 1 đúng 80/100, bộ 2 đúng 800/1000.',
    ask: 'Hai tỷ lệ đúng đều 0,8 thì hai báo cáo có đáng tin như nhau không?',
    pred: ['Không: bộ 1.000 ít dao động hơn', 'Có: cùng 0,8', 'Bộ 100 đáng tin hơn vì dễ kiểm'],
    reveal: 'SE ≈ 0,04 khi n = 100 và ≈ 0,0126 khi n = 1000 (mô hình Bernoulli p = 0,8).',
    in: [slide('n', 'Cỡ bộ test n', 10, 1000, 10, 100), slide('p', 'p giả định khi mô phỏng', 0.05, 0.95, 0.05, 0.8)],
    run: ({ n, p }) => {
      const se = (m) => Math.sqrt(p * (1 - p) / m);
      return { fig: B([['SE với n đang chọn', se(n), true], ['SE với n = 1000', se(1000), true]]), out: [['p̂ quan sát', 0.8], ['SE của p̂', se(n)], ['SE khi n = 1000', se(1000)]] };
    },
    nfig: B([['p̂ quan sát', 0.8], ['SE với n = 100', 0.04, true], ['SE với n = 1000', Math.sqrt(0.16 / 1000), true]]),
    nsteps: [['Ước lượng điểm p̂ = số đúng / n = 0,8 ở cả hai bộ.', '0'], ['Var(p̂) = p(1 − p)/n = 0,16/n.', ''], ['n = 100: SE = 0,04.', '1'], ['n = 1000: SE ≈ 0,0126. Mẫu lệch thì tăng n không sửa được. Không chệch nghĩa là trung bình của p̂ qua nhiều mẫu bằng p, không phải mọi mẫu đều đúng.', '2']],
    steps: [['Ước lượng điểm p̂ = số đúng / n = 0,8 ở cả hai bộ.', ''], ['Var(p̂) = p(1 − p)/n = 0,16/n.', ''], ['n = 100: SE = 0,04.', '0'], ['n = 1000: SE ≈ 0,0126. Mẫu lệch thì tăng n không sửa được. Không chệch nghĩa là trung bình của p̂ qua nhiều mẫu bằng p, không phải mọi mẫu đều đúng.', '1']],
    guide: ['Hai thanh sai số chuẩn', 'Cùng ước lượng điểm, độ bất định khác nhau', 'Báo p̂ kèm n và SE'],
    k: [1, 2],
    c: ['Ước lượng không chệch nghĩa là gì?', 'Trung bình của ước lượng qua nhiều mẫu bằng tham số', 'Mỗi mẫu đều cho đúng p', 'Phương sai bằng 0'],
    t: ['Tăng n có khử được thiên lệch chọn mẫu không?', 'Không', 'Có, khi n > 1000', 'Có, luôn luôn'],
    limit: 'Không coi p giả định là p thật; sai lệch mẫu không tự giảm theo n.'
  },
  '6.2': {
    s: 'Cân 16 gói cà phê (giả lập): x̄ = 250,5 g, s = 4 g, σ chưa biết; mẫu độc lập, gần chuẩn.',
    ask: 'Trung bình khối lượng của quy trình nằm trong khoảng nào, với độ tin cậy 95%?',
    pred: ['Một khoảng quanh 250,5 g', 'Đúng bằng 250,5 g', 'Khoảng 250,5 ± 4 g'],
    reveal: 'SE = 1 g; t* = 2,1314; khoảng [248,37; 252,63] g.',
    in: [slide('n', 'Cỡ mẫu n', 4, 64, 1, 16), slide('s', 's (g)', 1, 10, 0.5, 4)],
    run: ({ n, s }) => {
      const se = s / Math.sqrt(n); const t = tQ(0.975, n - 1); const [lo, hi] = [250.5 - t * se, 250.5 + t * se];
      return { fig: I([[lo, hi, 'KTC 95% cho μ', 250.5]], [[250, 'mốc 250 g']], 'Khối lượng (g)'), out: [['SE (g)', se], ['t* (df = n − 1)', t], ['Cận dưới (g)', lo], ['Cận trên (g)', hi]] };
    },
    steps: [['σ chưa biết nên dùng pivot t với df = 15.', 'm0'], ['SE = s/√n = 4/4 = 1 g.', 'v0'], ['t* = 2,1314 cho 95% hai phía.', 'e0'], ['Khoảng 250,5 ± 2,1314 = [248,37; 252,63] g: đây là khoảng cho μ, không phải cho từng gói. 95% nói về quy trình: lặp lại nhiều lần thì khoảng 95% số khoảng chứa μ.', '0 v0']],
    guide: ['Hai đầu khoảng và tâm', '95% là độ tin cậy của phương pháp khi lặp lại', 'Báo trung bình kèm khoảng'],
    k: [2, 3],
    c: ['“95% tin cậy” nghĩa là gì?', 'Lặp quy trình nhiều lần, khoảng 95% khoảng chứa μ', 'μ có 95% xác suất nằm trong khoảng vừa tính', '95% gói nằm trong khoảng'],
    t: ['Dùng khoảng này để bảo đảm mỗi gói ≥ 248 g được không?', 'Không, khoảng nói về trung bình', 'Được', 'Được nếu n = 16'],
    limit: 'Cần mẫu độc lập và gần chuẩn hoặc xấp xỉ phù hợp.'
  },
  '6.3': {
    s: 'Mô hình dự đoán đúng 8/10 ảnh ở một miền hiếm (giả lập).',
    ask: 'Độ chính xác thật có thể nằm trong khoảng nào?',
    pred: ['Khoảng 0,49 đến 0,94', 'Đúng 0,8', '0,75 đến 0,85'],
    reveal: 'Wilson 95% ≈ [0,490; 0,943]; Wald thô ≈ [0,552; 1,048].',
    in: [slide('n', 'Số lần thử n', 5, 100, 5, 10), slide('p', 'Tỷ lệ đúng quan sát (%)', 0, 100, 10, 80)],
    run: ({ n, p }) => {
      const x = Math.round(n * p / 100); const ph = x / n; const [lo, hi] = wilson(x, n); const h = Z * Math.sqrt(ph * (1 - ph) / n);
      return { fig: I([[lo, hi, 'Wilson 95%', ph], [ph - h, ph + h, 'Wald 95%', ph]], [[1, 'p = 1']], 'Tỷ lệ'), out: [['p̂', ph], ['Wilson dưới', lo], ['Wilson trên', hi], ['Wald trên', ph + h]] };
    },
    steps: [['p̂ = 8/10 = 0,8.', ''], ['Wald lấy p̂ ± 1,96·SE: cận trên 1,048 vượt 1.', '1'], ['Wilson giải bất phương trình score theo p.', '0'], ['Wilson ≈ [0,490; 0,943]; cắt Wald về 1 không sửa được phương pháp.', '0 1 v0']],
    guide: ['Hai khoảng trên cùng trục', 'Mẫu nhỏ làm khoảng rất rộng', 'Thu thêm mẫu trước khi tuyên bố mô hình tốt'],
    k: [1, 2],
    c: ['Vì sao Wald vượt quá 1?', 'Xấp xỉ chuẩn đối xứng kém khi n nhỏ và p gần biên', 'Vì tính sai p̂', 'Vì độ tin cậy 95%'],
    t: ['Với 8/10 có nên công bố “độ chính xác 80%, tốt nhất” không?', 'Không, khoảng còn quá rộng', 'Nên', 'Nên nếu cắt khoảng về [0; 1]'],
    limit: 'Cần các lần thử Bernoulli độc lập và đại diện.'
  },
  '6.4': {
    s: 'Độ trễ hai phiên bản (giả lập), hai mẫu độc lập mỗi bên n = 25: cũ 3,0 s, mới 2,6 s, SD đều 0,5 s.',
    ask: 'Bản mới nhanh hơn bao nhiêu, và khoảng 95% của mức cải thiện là gì?',
    pred: ['Khoảng 0,12 đến 0,68 s', 'Đúng 0,4 s không sai số', 'Không thể ước lượng'],
    reveal: 'Hiệu cũ − mới = 0,4 s; SE ≈ 0,1414; df = 48; khoảng ≈ [0,116; 0,684] s.',
    in: [slide('n', 'n mỗi nhóm', 5, 100, 5, 25), slide('m', 'Trung bình bản mới (s)', 2, 3.5, 0.1, 2.6), slide('s', 'SD mỗi nhóm (s)', 0.1, 1.5, 0.1, 0.5)],
    run: ({ n, m, s }) => {
      const d = 3 - m; const se = s * Math.sqrt(2 / n); const t = tQ(0.975, 2 * n - 2); const [lo, hi] = [d - t * se, d + t * se];
      return { fig: I([[lo, hi, 'KTC 95% của (cũ − mới)', d]], [[0, 'không đổi']], 'Chênh (s)'), out: [['Hiệu cũ − mới (s)', d], ['SE (s)', se], ['Cận dưới (s)', lo], ['Cận trên (s)', hi]] };
    },
    steps: [['Hai nhóm request khác nhau nên là hai mẫu độc lập.', 'v0'], ['Hiệu = 3,0 − 2,6 = 0,4 s; SE = √(0,25/25 + 0,25/25) ≈ 0,1414.', 'm0'], ['Welch df = 48, t* ≈ 2,0106.', 'e0'], ['Khoảng [0,116; 0,684] s không chứa 0; so với ngưỡng cải thiện có ý nghĩa thực tế. Nếu khoảng chứa 0 thì chỉ là chưa đủ bằng chứng khác nhau, không chứng minh bằng nhau.', '0 v0']],
    guide: ['Vị trí khoảng so với 0', 'Dấu của hiệu phụ thuộc thứ tự trừ', 'So với ngưỡng đã định trước, không chỉ so với 0'],
    k: [2, 3],
    c: ['Khoảng chứa 0 có chứng minh hai phiên bản bằng nhau không?', 'Không, chỉ chưa đủ bằng chứng khác nhau', 'Có', 'Có khi n lớn hơn 25'],
    t: ['Cùng một bộ prompt chạy trên hai bản thì tính thế nào?', 'Ghép cặp và lấy hiệu từng prompt', 'Vẫn như hai mẫu độc lập', 'Gộp 50 số làm một mẫu'],
    limit: 'Để ý so sánh nhiều lần, biến gây nhiễu và ghép cặp.'
  },
  '6.5': {
    s: 'Muốn ước lượng tỷ lệ với sai số biên không quá 3 điểm phần trăm, độ tin cậy 95%, chưa biết p.',
    ask: 'Cần gán nhãn ít nhất bao nhiêu mẫu?',
    pred: ['Khoảng 1.068 mẫu', 'Khoảng 100 mẫu', 'Phụ thuộc hoàn toàn cỡ tổng thể, không tính được'],
    reveal: 'n ≥ 1,96²·0,25/0,03² ≈ 1067,1 nên n = 1068.',
    in: [slide('e', 'Sai số biên E (điểm %)', 1, 10, 0.5, 3), slide('p', 'p dự kiến', 0.05, 0.95, 0.05, 0.5)],
    run: ({ e, p }) => {
      const raw = 1.96 ** 2 * p * (1 - p) / (e / 100) ** 2; const n = Math.ceil(raw - 1e-9);
      return { fig: B([['n cần cho E đang chọn', n, true], ['n nếu E giảm một nửa', Math.ceil(raw * 4 - 1e-9), true]]), out: [['Giá trị trước làm tròn', raw], ['n tối thiểu', n]] };
    },
    nfig: B([['Sai số mục tiêu E (%)', 3], ['n cần cho E đang chọn', 1068, true], ['n nếu E giảm một nửa', 4269, true]]),
    nsteps: [['Đặt E = 0,03 và z = 1,96.', '0'], ['Chưa biết p thì chọn p = 0,5 vì p(1 − p) lớn nhất.', ''], ['n ≥ 1,96²·0,25/0,03² ≈ 1067,11.', '1'], ['Làm tròn LÊN: n = 1068. Muốn E còn một nửa cần khoảng gấp bốn mẫu. Làm tròn lên vì n nhỏ hơn không đạt sai số; mẫu lớn cũng không bù được việc chỉ chọn dữ liệu dễ.', '1 2']],
    steps: [['Đặt E = 0,03 và z = 1,96.', ''], ['Chưa biết p thì chọn p = 0,5 vì p(1 − p) lớn nhất.', ''], ['n ≥ 1,96²·0,25/0,03² ≈ 1067,11.', '0'], ['Làm tròn LÊN: n = 1068. Muốn E còn một nửa cần khoảng gấp bốn mẫu. Làm tròn lên vì n nhỏ hơn không đạt sai số; mẫu lớn cũng không bù được việc chỉ chọn dữ liệu dễ.', '0 1']],
    guide: ['Hai thanh cỡ mẫu', 'n tỉ lệ nghịch với E²', 'Cân ngân sách gán nhãn với độ chính xác'],
    k: [0, 1],
    c: ['Vì sao làm tròn lên?', 'n nhỏ hơn giá trị đó không đạt sai số yêu cầu', 'Theo quy tắc làm tròn thường', 'Vì p = 0,5'],
    t: ['Cỡ mẫu lớn có bù được việc chỉ chọn dữ liệu dễ không?', 'Không', 'Có', 'Có nếu n > 1068'],
    limit: 'Công thức xấp xỉ chuẩn để lập kế hoạch, không tính người không phản hồi hay thiết kế phức tạp.'
  },
  '7.1': {
    s: 'Thử phiên bản web mới: thống kê Z chuẩn tắc dưới H₀, H₀: bản mới không cải thiện; H₁: bản mới cải thiện (một phía phải); đo được z = 1,5; α = 0,05 định trước.',
    ask: 'Có bác bỏ H₀ không, và không bác bỏ có nghĩa gì?',
    pred: ['Chưa đủ để bác bỏ H₀', 'Bác bỏ vì z > 0', 'Chấp nhận chắc chắn H₀ đúng'],
    reveal: 'p = P(Z > 1,5) ≈ 0,0668 > 0,05.',
    in: [slide('z', 'z quan sát', -3, 3, 0.1, 1.5)],
    run: ({ z }) => ({ fig: D('normal', [0, 1], 'Phân phối của Z khi H₀ đúng'), cut: `${z}:`, out: [['p-value (phía phải)', 1 - Phi(z)], ['z tới hạn với α = 0,05', 1.644854]] }),
    steps: [['Đặt H₀, H₁ và α = 0,05 trước khi nhìn dữ liệu.', ''], ['Vùng bác bỏ là z > 1,645.', '1.645:'], ['p-value là diện tích bên phải z = 1,5: ≈ 0,0668.', '1.5:'], ['p > α (1,5 nằm bên trái ngưỡng 1,645) nên không bác bỏ H₀; không đổi α sau khi thấy kết quả.', '1.5:1.645']],
    guide: ['Diện tích đuôi so với vùng bác bỏ', 'p-value tính khi giả sử H₀ đúng', 'Báo kèm mức cải thiện quan sát được'],
    k: [0],
    c: ['p-value của kiểm định phiên bản web này nghĩa là gì?', 'Khi H₀ đúng, khoảng 6,7% lần cho z từ 1,5 trở lên', 'Xác suất H₀ đúng là 6,7%', 'Xác suất kết quả do ngẫu nhiên đã chứng minh'],
    t: ['Sau khi thấy p-value lớn hơn 0,05, đổi α thành 0,10 được không?', 'Không, α phải định trước', 'Được', 'Được nếu muốn phát hành'],
    limit: 'p-value không phải P(H₀ đúng).'
  },
  '7.2': {
    s: '16 gói: x̄ = 246 g, s = 8 g. H₀: μ ≥ 250 g; H₁: μ < 250 g; mẫu độc lập gần chuẩn.',
    ask: 'Có bằng chứng trung bình thấp hơn 250 g ở mức 0,05 không?',
    pred: ['Có, t = −2 và p ≈ 0,032', 'Không, vì chỉ thiếu 4 g', 'Có nên mọi gói đều thiếu'],
    reveal: 't = (246 − 250)/(8/4) = −2, df = 15, p trái ≈ 0,0320.',
    in: [slide('m', 'x̄ (g)', 242, 254, 0.5, 246), slide('s', 's (g)', 2, 16, 0.5, 8), slide('n', 'n', 4, 64, 1, 16)],
    run: ({ m, s, n }) => {
      const t = (m - 250) / (s / Math.sqrt(n)); const crit = -tQ(0.95, n - 1);
      return { fig: D('t', [n - 1], `Student t, df = ${n - 1}`), cut: `:${Number(t.toFixed(3))}`, out: [['t', t], ['df', n - 1], ['p-value (trái)', tCDF(t, n - 1)], ['Giá trị tới hạn', crit]] };
    },
    steps: [['σ chưa biết: dùng t với df = 15.', ''], ['t = (246 − 250)/(8/√16) = −2.', '-2:0'], ['p trái ≈ 0,0320 là diện tích bên trái −2.', ':-2'], ['p < 0,05: bác bỏ H₀ ở ranh giới μ = 250.', ':-1.753']],
    guide: ['Đuôi trái của đường t', 'Bằng chứng nói về trung bình, không về từng gói', 'Xem thêm mức thiếu có đáng xử lý không'],
    k: [0, 2],
    c: ['Vì sao dùng t chứ không dùng Z?', 'σ chưa biết và được thay bằng s', 'Vì n lẻ', 'Vì H₁ một phía'],
    t: ['Kết luận nào đúng?', 'Có bằng chứng trung bình thấp hơn 250 g', 'Mọi gói đều dưới 250 g', 'Chắc chắn μ = 246 g'],
    limit: 'Kiểm giả định mẫu; xét cả ý nghĩa thực tiễn.'
  },
  '7.3': {
    s: 'Hai mẫu độc lập (giả lập) mỗi n = 10: thời gian trung bình của phiên bản A là 12 s, của phiên bản B là 10 s, s = 2 s mỗi nhóm.',
    ask: 'Chênh 2 s có phải bằng chứng hai phiên bản khác nhau (hai phía)?',
    pred: ['Có bằng chứng ở mức 0,05, p ≈ 0,038', 'Không thể vì n = 10', 'Chắc chắn luôn khác nhau'],
    reveal: 'SE = √0,8 ≈ 0,8944; t ≈ 2,236; df = 18; p ≈ 0,0382.',
    in: [slide('d', 'Chênh trung bình (s)', 0, 5, 0.5, 2), slide('s', 's mỗi nhóm (s)', 0.5, 5, 0.5, 2), slide('n', 'n mỗi nhóm', 3, 40, 1, 10)],
    run: ({ d, s, n }) => {
      const se = s * Math.sqrt(2 / n); const t = d / se; const df = 2 * n - 2;
      return { fig: D('t', [df], `Student t, df = ${df}`), cut: `${Number(t.toFixed(3))}:`, out: [['SE (s)', se], ['t', t], ['df (Welch)', df], ['p-value hai phía', twoSidedT(t, df)]] };
    },
    steps: [['Hai nhóm không ghép cặp: dùng Welch.', ''], ['SE = √(4/10 + 4/10) ≈ 0,8944.', '-0.8944:0.8944'], ['t = 2/0,8944 ≈ 2,236 với df = 18.', '2.236:'], ['p hai phía ≈ 0,0382: gồm cả đuôi trái đối xứng.', '2.236: :-2.236']],
    guide: ['Hai đuôi của đường t', 'Hai phía nhân đôi diện tích một đuôi', 'Báo kèm khoảng tin cậy của hiệu'],
    k: [1, 3],
    c: ['Khi nào phải dùng kiểm định ghép cặp?', 'Khi hai số đo đến từ cùng đơn vị', 'Khi hai nhóm có cùng n', 'Khi p nhỏ'],
    t: ['Với p-value hai phía của hai phiên bản này ở α = 0,05, kết luận thế nào?', 'Có bằng chứng khác biệt trong thiết kế này', 'Hai bản luôn khác ở mọi điều kiện', 'Xác suất bằng nhau là 3,8%'],
    limit: 'Cần độc lập; n nhỏ nên nhạy với phi chuẩn.'
  },
  '7.4': {
    s: '30 trong 200 request bị lỗi (giả lập). H₀: p ≤ 0,10; H₁: p > 0,10.',
    ask: 'Có bằng chứng tỷ lệ lỗi vượt chuẩn 10% không?',
    pred: ['Có, p-value khoảng 0,009', 'Không, vì 15% gần 10%', 'Không kiểm được tỷ lệ'],
    reveal: 'z = (0,15 − 0,10)/√(0,1·0,9/200) ≈ 2,357; p ≈ 0,0092.',
    in: [slide('x', 'Số lỗi trong 200', 0, 60, 1, 30), slide('p', 'p₀', 0.05, 0.5, 0.05, 0.1)],
    run: ({ x, p }) => {
      const z = (x / 200 - p) / Math.sqrt(p * (1 - p) / 200);
      return { fig: D('normal', [0, 1], 'Phân phối xấp xỉ của Z khi p = p₀'), cut: `${Number(z.toFixed(3))}:`, out: [['p̂', x / 200], ['z', z], ['p-value (phải)', 1 - Phi(z)], ['Số lỗi kỳ vọng khi H₀', 200 * p]] };
    },
    steps: [['Kiểm điều kiện: 200·0,1 = 20 và 200·0,9 = 180 đủ lớn. Còn cần các lượt độc lập: lỗi dồn cụm trong một giờ sự cố làm kết luận yếu đi.', ''], ['Sai số chuẩn tính dưới p₀, không dùng p̂.', '0:2.357'], ['z = (0,15 − 0,10)/0,02121 ≈ 2,357.', '2.357:'], ['p ≈ 0,0092 < 0,05: có bằng chứng p > 0,10.', '1.645:']],
    guide: ['Đuôi phải sau z', 'Kiểm định dùng SE theo giả thuyết', 'Rà soát lỗi và xem mức vượt có đáng kể'],
    k: [1, 2],
    c: ['Vì sao SE dùng p₀?', 'p-value tính trong thế giới H₀ đúng', 'Vì p₀ luôn đúng', 'Vì p̂ quá nhỏ'],
    t: ['Lỗi dồn thành cụm trong một giờ sự cố thì sao?', 'Giả định độc lập bị vi phạm, kết luận yếu đi', 'Không ảnh hưởng', 'Chỉ cần đổi α'],
    limit: 'Mẫu cụm hoặc không đại diện làm kết luận sai.'
  },
  '7.5': {
    s: 'Thử nghiệm ngẫu nhiên (giả lập): bản A 100/1000 chuyển đổi, bản B 130/1000; kiểm định hai phía định trước.',
    ask: 'Có nên phát hành B?',
    pred: ['Có khác biệt, còn xét chi phí', 'Phát hành ngay vì 130 > 100', 'Không, vì 3 điểm % không đo được'],
    reveal: 'Gộp p = 0,115; SE ≈ 0,01427; z ≈ 2,103; p ≈ 0,0355.',
    in: [slide('a', 'Chuyển đổi A trên 1000', 50, 200, 5, 100), slide('b', 'Chuyển đổi B trên 1000', 50, 200, 5, 130)],
    run: ({ a, b }) => {
      const [pa, pb] = [a / 1000, b / 1000]; const pool = (a + b) / 2000;
      const se = Math.sqrt(pool * (1 - pool) * 2 / 1000); const z = (pb - pa) / se;
      return { fig: B([['Tỷ lệ A', pa], ['Tỷ lệ B', pb], ['Gộp (dùng cho H₀)', pool, true]]), out: [['Hiệu B − A', pb - pa], ['SE gộp', se], ['z', z], ['p-value hai phía', 2 * (1 - Phi(Math.abs(z)))]] };
    },
    steps: [['Người dùng được chia ngẫu nhiên nên so sánh được theo nhóm. Nếu người dùng tự chọn bản thì không được kết luận nhân quả.', '0 1'], ['H₀: hai tỷ lệ bằng nhau, gộp p = 230/2000 = 0,115.', '2'], ['SE ≈ 0,01427; z = 0,03/0,01427 ≈ 2,103.', '1'], ['p ≈ 0,0355; quyết định phát hành còn xét mức cải thiện, chi phí và guardrail.', '0 1']],
    guide: ['Chênh giữa hai thanh', 'Kiểm định dùng SE gộp, khoảng ước lượng dùng SE riêng', 'Quyết định theo tiêu chí đặt trước, không dừng tùy ý'],
    k: [2, 3],
    c: ['Vì sao gộp tỷ lệ khi kiểm định?', 'Dưới H₀ hai nhóm cùng một p', 'Vì n bằng nhau', 'Để z lớn hơn'],
    t: ['Người dùng tự chọn bản A hoặc B thì sao?', 'Không được kết luận nhân quả', 'Vẫn kết luận như A/B', 'Chỉ cần tăng n'],
    limit: 'Chú ý hiệu ứng mới lạ, dừng sớm và so sánh nhiều lần.'
  },
  '8.1': {
    s: 'Đo độ trễ (giây) theo số nhóm tải (giả lập): (1; 2), (2; 3), (3; 5), (4; 6).',
    ask: 'Có hợp lý khi thử mô hình đường thẳng để dự đoán độ trễ theo tải không?',
    pred: ['Hợp lý trong miền tải 1–4, chưa kết luận nhân quả', 'Dùng được cho mọi mức tải', 'Tải là nguyên nhân duy nhất của độ trễ'],
    reveal: 'x̄ = 2,5; ȳ = 4; r ≈ 0,9899.',
    in: [slide('y', 'Độ trễ tại tải 4 (s)', 0, 12, 1, 6)],
    run: ({ y }) => {
      const xs = [1, 2, 3, 4]; const ys = [2, 3, 5, y]; const m = ols(xs, ys);
      return { fig: P(points(xs, ys), [[m.my, 0, 'ȳ'], [m.b0, m.b1, 'xu hướng']], { x: 'tải', y: 'độ trễ (s)' }), out: [['x̄', m.mx], ['ȳ', m.my], ['r', m.sxy / Math.sqrt(m.sxx * m.sst)]] };
    },
    steps: [['Vẽ điểm: x là biến giải thích, y là đại lượng cần dự đoán.', 'pts'], ['Đường ngang ȳ = 4 là dự đoán khi không biết tải.', 'l0'], ['Điểm đi lên theo tải gợi ý đường thẳng; r ≈ 0,9899.', 'l1'], ['Chỉ dùng trong miền tải đã đo và chưa suy ra nguyên nhân.', 'p0 p3']],
    guide: ['Hình dạng đám điểm', 'Hồi quy dự đoán y từ x, không đối xứng', 'Đo thêm mức tải trước khi ngoại suy'],
    k: [0, 2],
    c: ['Hồi quy y theo x khác tương quan ở đâu?', 'Hồi quy chọn hướng dự đoán y từ x', 'Hai thứ hoàn toàn giống', 'Tương quan có đơn vị'],
    t: ['Dự đoán độ trễ ở tải 20 từ dữ liệu này?', 'Không nên, ngoài miền đo', 'Được, kéo dài đường thẳng', 'Được vì r gần 1'],
    limit: 'Dữ liệu rất ít; có thể có biến gây nhiễu.'
  },
  '8.2': {
    s: 'Ba điểm minh họa: x = 1, 2, 3; y = 2, 4, 5 (giây).',
    ask: 'Đường thẳng nào làm tổng bình phương phần dư nhỏ nhất, và độ dốc nói gì?',
    pred: ['Đường có b₁ = 1,5 đi qua (x̄; ȳ)', 'Đường nối điểm đầu và cuối', 'Đường y = 2x'],
    reveal: 'Sxx = 2, Sxy = 3 nên b₁ = 1,5, b₀ = 2/3; SSE = 1/6.',
    in: [slide('y', 'y tại x = 3', 2, 9, 1, 5)],
    run: ({ y }) => {
      const xs = [1, 2, 3]; const ys = [2, 4, y]; const m = ols(xs, ys);
      return { fig: P(points(xs, ys), [[m.b0, m.b1, `ŷ = ${vi(m.b0, 3)} + ${vi(m.b1, 3)}x`]], { x: 'x', y: 'y (s)' }), out: [['b₁', m.b1], ['b₀', m.b0], ['SSE', m.sse]] };
    },
    steps: [['Tâm dữ liệu x̄ = 2, ȳ = 11/3.', 'pts'], ['Sxx = 2, Sxy = 3 nên b₁ = 1,5.', 'l0'], ['b₀ = ȳ − b₁x̄ = 2/3: đường đi qua tâm.', 'p1 l0'], ['Phần dư −1/6, 1/3, −1/6; bình phương cộng lại SSE = 1/6. Bình phương để sai số hai phía không triệt tiêu; ba điểm chỉ minh họa cách tính, chưa đủ để tin mô hình bền vững.', 'q0 l0']],
    guide: ['Đoạn thẳng đứng và ô vuông phần dư', 'OLS cân bằng phần dư quanh đường', 'Đọc b₁ theo đơn vị: y đổi 1,5 s khi x tăng 1'],
    k: [0, 2],
    c: ['Vì sao bình phương phần dư?', 'Để sai số hai phía không triệt tiêu và phạt lệch lớn', 'Để luôn bằng 0', 'Để đổi đơn vị'],
    t: ['Ba điểm này đủ để tin mô hình bền vững không?', 'Không, chỉ minh họa cách tính', 'Đủ vì SSE nhỏ', 'Đủ vì có b₁'],
    limit: 'Ngoại lai và ngoại suy có thể làm đường sai; SSE nhỏ không chứng minh nhân quả.'
  },
  '8.3': {
    s: 'Tiếp đường OLS của x = 1, 2, 3 và y = 2, 4, 5: ŷ = 2/3 + 1,5x.',
    ask: 'R² của đường này là bao nhiêu, và riêng R² đã đủ để kết luận mô hình tốt chưa?',
    pred: ['Chưa, phải xem phần dư', 'Rồi, vì R² trên 0,9', 'R² = 1'],
    reveal: 'R² = 27/28 ≈ 0,9643; df = 1; s² = 1/6.',
    in: [slide('y', 'y tại x = 3', 2, 9, 1, 5)],
    run: ({ y }) => {
      const xs = [1, 2, 3]; const ys = [2, 4, y]; const m = ols(xs, ys);
      return {
        fig: T(['x', 'y', 'ŷ', 'e = y − ŷ'], xs.map((x, i) => [vi(x), vi(ys[i]), q(m.b0 + m.b1 * x), q(m.res[i])])),
        out: [['SSE', m.sse], ['R²', m.sst ? 1 - m.sse / m.sst : NaN], ['s² = SSE/(n − 2)', m.sse]]
      };
    },
    steps: [['Tính giá trị khớp ŷ tại từng x.', 'c2'], ['Phần dư e = y − ŷ, tổng bằng 0 khi có hệ số chặn. Phần dư xếp hình chữ U gợi ý quan hệ cong, đường thẳng chưa phù hợp.', 'c3'], ['SSE = 1/6, SST = 14/3 nên R² = 27/28.', 'r1 c3'], ['df = n − 2 = 1, s² = 1/6: quá ít để kiểm giả định.', 'r0']],
    guide: ['Cột phần dư', 'R² đo phần biến thiên được giải thích, không kiểm mô hình đúng', 'Vẽ phần dư theo x khi có thêm dữ liệu'],
    k: [0, 1],
    c: ['Phần dư có hình chữ U gợi ý điều gì?', 'Quan hệ cong, đường thẳng chưa phù hợp', 'Mô hình rất tốt', 'R² bằng 0'],
    t: ['R² cao nhưng chỉ có 3 điểm: nên dùng thế nào?', 'Chỉ là mô tả, cần thêm dữ liệu', 'Đủ để triển khai', 'Chứng minh giả định đúng'],
    limit: 'Một biểu đồ phần dư không chứng minh được mọi giả định.'
  },
  '8.4': {
    s: 'Lượt truy cập theo ngày (giả lập): ngày 0, 1, 2, 3 có 100; 120; 144; 172,8. Cần dự đoán ngày 4.',
    ask: 'Quan hệ này nên khớp bằng đường thẳng trên y hay trên ln y?',
    pred: ['Trên ln y', 'Trên y, vì luôn tăng', 'Trên x²'],
    reveal: 'ln y = ln 100 + x·ln 1,2, độ dốc ≈ 0,1823.',
    in: [slide('g', 'Hệ số tăng mỗi ngày', 1.05, 1.5, 0.05, 1.2), slide('x', 'Ngày muốn xem', 0, 3, 1, 2)],
    run: ({ g, x }) => {
      const days = [0, 1, 2, 3];
      return {
        fig: T(['Ngày x', 'y', 'ln y', 'Tỷ số y(x)/y(x−1)'], days.map((d) => [vi(d), vi(100 * g ** d, 2), q(Math.log(100 * g ** d)), d ? q(g) : '—'])),
        out: [['Độ dốc của ln y', Math.log(g)], [`ŷ ngày ${x}`, 100 * g ** x], ['Dự đoán ngày 4', 100 * g ** 4]]
      };
    },
    steps: [['Tỷ số liên tiếp không đổi bằng 1,2: dấu hiệu dạng mũ.', 'c3'], ['Lấy ln: biến y dương thành ln y.', 'c2'], ['ln y tăng đều 0,1823 mỗi ngày.', '1.2 2.2 3.2'], ['Đổi ngược: ngày 2 là 100·1,2² = 144, khớp dữ liệu; ngày 4 dự đoán 100·1,2⁴ = 207,36. Không ngoại suy tăng mãi.', '2.1']],
    guide: ['Cột tỷ số và cột ln y', 'Tăng theo cấp số nhân thành đường thẳng sau khi lấy ln', 'Kiểm miền y > 0 và phần dư trước khi dùng'],
    k: [0, 2],
    c: ['Khi nào không lấy được ln y?', 'Khi y ≤ 0', 'Khi y > 100', 'Khi x = 0'],
    t: ['Dịch vụ sắp chạm trần người dùng thì mô hình mũ còn hợp không?', 'Không, cần mô hình có bão hòa', 'Vẫn hợp', 'Hợp hơn'],
    limit: 'Đổi ngược từ thang log có thể gây chệch khi có nhiễu.'
  },
  '8.5': {
    s: 'x = 1, 2, 3, 4, 5; y = 2, 4, 5, 4, 5 (giả lập). Cần suy luận về độ dốc β₁.',
    ask: 'Độ dốc mẫu dương 0,6 đã đủ bằng chứng β₁ khác 0 chưa?',
    pred: ['Chưa đủ bằng chứng', 'Rồi vì b₁ dương', 'Chứng minh được β₁ = 0'],
    reveal: 'b₁ = 0,6; SE ≈ 0,2828; t ≈ 2,121; df = 3; p ≈ 0,124; KTC [−0,30; 1,50].',
    in: [slide('y', 'y tại x = 5', 1, 10, 1, 5)],
    run: ({ y }) => {
      const xs = [1, 2, 3, 4, 5]; const ys = [2, 4, 5, 4, y]; const m = ols(xs, ys);
      const se = Math.sqrt(m.sse / 3 / m.sxx); const t = m.b1 / se; const h = tQ(0.975, 3) * se;
      return { fig: I([[m.b1 - h, m.b1 + h, 'KTC 95% cho β₁', m.b1]], [[0, 'β₁ = 0']], 'Độ dốc'), out: [['b₁', m.b1], ['SE(b₁)', se], ['t', t], ['p-value hai phía', twoSidedT(t, 3)]] };
    },
    steps: [['Khớp OLS: b₁ = 6/10 = 0,6; b₀ = 2,2. Suy luận này cần: tuyến tính, sai số độc lập, phương sai đều và gần chuẩn.', 'm0'], ['SSE = 2,4; s² = 2,4/3 = 0,8.', 'e0'], ['SE(b₁) = √(0,8/10) ≈ 0,2828; t ≈ 2,121 với df = 3.', '0'], ['KTC [−0,30; 1,50] chứa 0: chưa đủ bằng chứng. Chưa đủ bằng chứng không có nghĩa β₁ chắc chắn bằng 0.', '0 v0']],
    guide: ['Vị trí khoảng so với 0', 'Độ dốc mẫu có sai số riêng', 'Thu thêm dữ liệu thay vì kết luận'],
    k: [2, 3],
    c: ['Không bác bỏ β₁ = 0 nghĩa là gì?', 'Chưa đủ bằng chứng, không phải β₁ chắc bằng 0', 'β₁ bằng 0', 'x không bao giờ liên quan y'],
    t: ['Suy luận này dựa trên giả định nào?', 'Tuyến tính, sai số độc lập, phương sai đều, gần chuẩn', 'Chỉ cần x dương', 'Không cần giả định'],
    limit: 'Không suy nhân quả; mẫu nhỏ phụ thuộc giả định sai số.'
  },
  '8.6': {
    s: 'Cùng dữ liệu 8.5 (ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, Sxx = 10); xét x₀ = 3.',
    ask: 'Dự đoán trung bình tại x₀ và dự đoán một quan sát mới khác nhau thế nào?',
    pred: ['Khoảng cho một đơn rộng hơn', 'Hai khoảng như nhau', 'Khoảng cho trung bình rộng hơn'],
    reveal: 'ŷ = 4; KTC trung bình ≈ [2,727; 5,273]; khoảng dự đoán ≈ [0,882; 7,118].',
    watch: 1,
    watch: 1,
    in: [slide('x', 'x₀', 1, 5, 0.5, 3)],
    run: ({ x }) => {
      const yh = 2.2 + 0.6 * x; const t = tQ(0.975, 3);
      const seM = Math.sqrt(0.8 * (1 / 5 + (x - 3) ** 2 / 10)); const seP = Math.sqrt(0.8 + seM ** 2);
      return {
        fig: I([[yh - t * seM, yh + t * seM, 'KTC 95% cho trung bình', yh], [yh - t * seP, yh + t * seP, 'Khoảng dự đoán 95% cho một quan sát', yh]], [], 'y'),
        out: [['ŷ', yh], ['SE trung bình', seM], ['SE dự đoán', seP], ['KTC trung bình: cận trên', yh + t * seM], ['Khoảng dự đoán: cận trên', yh + t * seP]]
      };
    },
    steps: [['ŷ(3) = 2,2 + 0,6·3 = 4.', ''], ['SE trung bình = √(0,8·(1/5 + 0)) = 0,4.', '0'], ['SE dự đoán = √(0,8·(1 + 1/5)) ≈ 0,9798 vì thêm dao động của cá thể.', '1'], ['Với t* = 3,182: [2,727; 5,273] so với [0,882; 7,118].', '0 1']],
    guide: ['Độ rộng hai khoảng', 'Xa x̄ thì cả hai khoảng rộng ra', 'Một request dùng khoảng dự đoán; trung bình dùng khoảng tin cậy'],
    k: [3, 4],
    c: ['Vì sao khoảng dự đoán rộng hơn?', 'Có thêm sai số ngẫu nhiên của một quan sát mới', 'Vì dùng t lớn hơn', 'Vì n nhỏ hơn'],
    t: ['Muốn hứa thời gian cho một request cụ thể thì dùng khoảng nào?', 'Khoảng dự đoán', 'Khoảng tin cậy trung bình', 'Chỉ con số ŷ'],
    limit: 'Chỉ dùng trong miền dữ liệu; không bảo đảm mọi quan sát nằm trong khoảng.'
  }
};
