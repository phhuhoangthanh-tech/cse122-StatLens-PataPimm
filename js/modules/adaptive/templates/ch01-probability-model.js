/** Bài 1.4 · Mô hình xác suất và tần suất. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc } from './steps.js';

export const errors = {
  'not-normalized': { dim: 'K', label: 'Quên chia trọng số cho tổng trọng số' },
  'equal-share': { dim: 'C', label: 'Chia đều dù trọng số khác nhau' },
  'freq-as-prob': { dim: 'C', label: 'Lẫn tần suất đo được với xác suất của mô hình' },
  'noise-as-error': { dim: 'T', label: 'Coi mọi chênh lệch là mô hình sai' },
  'ignore-n': { dim: 'T', label: 'So hai kết quả mà quên cỡ mẫu', root: 'noise-as-error' },
  'sum-check': { dim: 'K', label: 'Không kiểm tổng xác suất bằng 1' }
};
const DATA = 'Dữ liệu giả lập. ';
const one = (v) => String(Number(v.toFixed(1))).replace('.', ',');

const templates = [
  {
    id: '1.4-S1-a', level: 'S1', context: 'bộ điều phối ba máy chủ', structure: 'normalize', skills: ['not-normalized', 'equal-share', 'freq-as-prob'],
    sample: { a: 4, b: 3, c: 1, n: 800, d: 12 },
    draw: drawFrom({ a: span(3, 9), b: span(2, 6), c: span(1, 4), n: [400, 600, 800, 1000, 1200], d: [-14, -11, 9, 12, 15] }),
    valid: ({ a, b, c, n }) => { const s = a + b + c; return a > b && b > c && n * a % s === 0 && apart([a / s, a / (b + c), 1 / 3, a / 10], 0.012); },
    build: ({ a, b, c, n, d }) => {
      const s = a + b + c; const p = a / s;
      return {
        prompt: `${DATA}Ba máy A, B, C nhận yêu cầu theo trọng số ${a} : ${b} : ${c}. Nhật ký ${n} yêu cầu ghi máy A nhận ${n * p + d} yêu cầu.`,
        fig: B([['Trọng số A', a], ['Trọng số B', b], ['Trọng số C', c]]),
        steps: [
          numQ('prob', 'K', 'Theo mô hình, xác suất một yêu cầu vào máy A?', p, '0 1 2', 'Chia trọng số A cho tổng trọng số.',
            [`Trọng số ${a}, ${b}, ${c}.`, 'Thanh A so với cả ba thanh.', 'Xác suất = trọng số / tổng trọng số.', `${a}/(${a} + ${b} + ${c}) = ${pc(p)}`, 'Ba xác suất cộng lại bằng 100%.'],
            { pct: true, wrongs: [['not-normalized', a / (b + c), `Chia ${a} cho ${b + c}`, 'Mẫu số phải gồm cả trọng số của A.'], ['equal-share', 1 / 3, 'Chia đều cho ba máy', 'Ba trọng số khác nhau.'], ['not-normalized', a / 10, `Đọc ${a} thành ${a * 10}%`, `Chỉ đúng khi tổng trọng số là 10; ở đây là ${s}.`]] }),
          numQ('expect', 'K', `Trong ${n} yêu cầu, mô hình trông đợi máy A nhận bao nhiêu?`, n * p, '0', 'Nhân cỡ mẫu với xác suất.',
            [`${n} yêu cầu, xác suất ${pc(p)}.`, 'Phần của thanh A trong tổng.', 'Số trông đợi = n × p.', `${n} × ${a}/${s} = ${n * p}`, `Nhỏ hơn ${n}.`],
            { unit: 'yêu cầu', wrongs: [['freq-as-prob', n * p + d, 'Lấy số trong nhật ký', 'Nhật ký là điều đã xảy ra, không phải điều mô hình trông đợi.'], ['equal-share', n / 3, 'Chia đều', 'Máy A có trọng số lớn hơn.']] }),
          pickQ('gap', 'C', 'Nhật ký lệch con số trông đợi. Nên hiểu thế nào?', [['Tần suất dao động quanh xác suất là bình thường', null, 'Đúng: lệch ít như vậy hay gặp.'], ['Trọng số đã bị cài sai', 'noise-as-error', 'Một độ lệch nhỏ chưa đủ để nói vậy.'], ['Phải sửa xác suất cho bằng nhật ký', 'freq-as-prob', 'Mỗi nhật ký cho một tần suất khác; xác suất của mô hình vẫn vậy.']],
            '0 1 2', 'Tung 10 đồng xu có luôn ra đúng 5 mặt sấp không?',
            [`Trông đợi ${n * p}, đếm được ${n * p + d}.`, 'Hình chỉ là mô hình, không chứa nhật ký.', 'Xác suất là con số của mô hình; tần suất là con số đo được.', `Lệch ${Math.abs(d)} trong ${n} yêu cầu, chỉ khoảng ${pc(Math.abs(d) / n, 1)}.`, 'Nếu lệch hàng trăm yêu cầu thì mới nghi cấu hình.', 'Lấy thêm một nhật ký và so.', 'Mô hình và nhật ký là hai thứ; so chúng chứ đừng trộn chúng.'])
        ]
      };
    }
  },
  {
    id: '1.4-S1-b', level: 'S1', context: 'máy phát quà ngẫu nhiên', structure: 'solve-weights', skills: ['sum-check', 'equal-share', 'not-normalized'],
    sample: { c: 28, k: 3 },
    draw: drawThen({ b: span(8, 23), k: [3, 4] }, ({ b, k }) => ({ c: 100 - (k + 1) * b, k })),
    valid: ({ c, k }) => c >= 4 && (100 - c) % (k + 1) === 0 && apart([(100 - c) / (k + 1), (100 - c) / 2, (100 - c) / k, c, k * (100 - c) / (k + 1)], 1.5),
    build: ({ c, k }) => {
      const b = (100 - c) / (k + 1);
      return {
        prompt: `${DATA}Máy phát ba loại quà. Xác suất ra gấu bông là ${c}%. Xác suất ra sticker gấp ${k} lần xác suất ra móc khóa.`,
        fig: F([['Gấu bông', `${c}%`], ['Móc khóa', `=${b}%`], ['Sticker', `=${k * b}%`], ['Tổng', '100%']]),
        steps: [
          numQ('small', 'K', 'Xác suất ra móc khóa là bao nhiêu?', b / 100, '0 1 3', `Phần còn lại chia thành ${k + 1} phần bằng nhau.`,
            [`Gấu bông ${c}%, còn lại ${100 - c}%.`, 'Ô “Móc khóa” là một phần.', 'Tổng xác suất bằng 1.', `(100% − ${c}%) / (${k} + 1) = ${b}%`, `Nhân ${k} rồi cộng lại đủ ${100 - c}%.`],
            { pct: true, wrongs: [['equal-share', (100 - c) / 200, 'Chia đôi phần còn lại', `Sticker gấp ${k} lần, không bằng nhau.`], ['sum-check', (100 - c) / (100 * k), `Chia cho ${k}`, `Có tất cả ${k + 1} phần: ${k} phần sticker và một phần móc khóa.`], ['sum-check', 1 / (k + 1), 'Quên trừ gấu bông', 'Tổng sẽ vượt 100%.']] }),
          numQ('large', 'K', 'Xác suất ra sticker?', k * b / 100, '1 2 3', 'Dùng quan hệ gấp mấy lần.',
            [`Móc khóa ${b}%.`, 'Ô “Sticker”.', `Sticker = ${k} × móc khóa.`, `${k} × ${b}% = ${k * b}%`, `${c}% + ${b}% + ${k * b}% = 100%.`, 'Luôn cộng lại để kiểm trước khi dùng mô hình.'],
            { pct: true, wrongs: [['sum-check', (100 - c) / 100, 'Lấy cả phần còn lại', 'Phần đó còn chứa móc khóa.'], ['equal-share', (100 - c) / 200, 'Chia đôi', 'Hai loại quà không ngang nhau.']] })
        ]
      };
    }
  },
  {
    id: '1.4-S1-c', level: 'S1', context: 'xúc xắc bị nghi lệch', structure: 'frequency-gap', skills: ['freq-as-prob', 'noise-as-error', 'equal-share'],
    sample: { n: 60, x: 13 },
    draw: drawFrom({ n: [48, 60, 72, 90], x: span(5, 22) }),
    valid: ({ n, x }) => Math.abs(x - n / 6) >= 1 && Math.abs(x - n / 6) <= 5 && n % 6 === 0 && Math.abs(x / n - 1 / 6) > 0.012,
    build: ({ n, x }) => ({
      prompt: `${DATA}Gieo một xúc xắc sáu mặt ${n} lần, mặt 6 ra ${x} lần. Mô hình xúc xắc cân đối cho mỗi mặt 1/6.`,
      fig: B([['Mặt 6 theo mô hình', 1 / 6], ['Mặt 6 đo được', x / n, true]]),
      steps: [
        numQ('freq', 'K', 'Tần suất ra mặt 6 là bao nhiêu?', x / n, '1', 'Số lần ra chia số lần gieo.',
          [`${x} lần trong ${n} lần gieo.`, 'Thanh “đo được”.', 'Tần suất = số lần xảy ra / số lần thử.', `${x}/${n} = ${pc(x / n)}`, 'Nằm giữa 0% và 100%.'],
          { pct: true, wrongs: [['freq-as-prob', 1 / 6, 'Trả lời 1/6', '1/6 là xác suất của mô hình, không phải số đo.'], ['not-normalized', x / 6, `Chia ${x} cho 6`, 'Mẫu số là số lần gieo.']] }),
        numQ('expect', 'K', 'Mô hình trông đợi bao nhiêu lần ra mặt 6?', n / 6, '0', 'n × 1/6.',
          [`${n} lần gieo.`, 'Thanh “theo mô hình”.', 'Số trông đợi = n × p.', `${n} / 6 = ${n / 6}`, 'Sáu mặt cộng lại đủ số lần gieo.'],
          { unit: 'lần', wrongs: [['freq-as-prob', x, 'Lấy số đếm được', 'Đó là kết quả thật, không phải số trông đợi.'], ['equal-share', n / 2, 'Chia đôi số lần gieo', 'Mặt 6 chỉ là một trong sáu mặt.']] }),
        pickQ('say', 'T', 'Kết luận nào hợp lý nhất?', [['Chưa đủ căn cứ nói xúc xắc lệch', null, 'Đúng: lệch vài lần là thường gặp.'], ['Xúc xắc lệch vì tần suất khác 1/6', 'noise-as-error', 'Tần suất gần như không bao giờ đúng bằng 1/6.'], [`Xác suất mặt 6 của xúc xắc này là ${pc(x / n)}`, 'freq-as-prob', 'Gieo thêm một loạt nữa sẽ ra con số khác.']],
          '0 1', 'Nếu gieo lại, số lần ra có giống hệt không?',
          [`Đếm ${x}, trông đợi ${n / 6}.`, 'Hai thanh chênh nhau một chút.', 'Tần suất dao động quanh xác suất.', `Lệch ${one(Math.abs(x - n / 6))} lần trong ${n} lần gieo là chuyện hay gặp.`, 'Nếu gieo gấp trăm lần mà tần suất vẫn lệch như vậy thì đáng nghi.', 'Gieo thêm rồi so lại.', 'Bằng chứng nằm ở cỡ mẫu và độ lệch, không ở việc có lệch hay không.'])
      ]
    })
  },
  {
    id: '1.4-S2-a', level: 'S2', context: 'túi thẻ màu', structure: 'change-weights', skills: ['not-normalized', 'equal-share', 'sum-check'],
    sample: { r: 6, g: 9, y: 5, add: 4 },
    draw: drawFrom({ r: span(3, 12), g: span(3, 12), y: span(2, 10), add: span(2, 10) }),
    valid: ({ r, g, y, add }) => { const s = r + g + y; return new Set([r, g, y]).size === 3 && apart([r / s, (r + add) / (s + add), (r + add) / s, r / (s + add), 1 / 3, g / (s + add), g / s], 0.012); },
    build: ({ r, g, y, add }) => {
      const s = r + g + y;
      return {
        prompt: `${DATA}Túi có ${r} thẻ đỏ, ${g} thẻ xanh, ${y} thẻ vàng, giống nhau khi sờ. Rút ngẫu nhiên một thẻ. Sau đó người ta bỏ thêm ${add} thẻ đỏ vào túi.`,
        fig: B([['Đỏ', r], ['Xanh', g], ['Vàng', y], ['Đỏ thêm vào', add]]),
        steps: [
          numQ('before', 'K', 'Trước khi thêm, xác suất rút được thẻ đỏ?', r / s, '0 1 2', 'Mọi thẻ đồng khả năng, nhưng ba màu thì không.',
            [`${r} thẻ đỏ trong ${s} thẻ.`, 'Ba thanh đầu.', 'Xác suất = số thẻ đỏ / tổng số thẻ.', `${r}/${s} = ${pc(r / s)}`, 'So với phần của thẻ xanh.'],
            { pct: true, wrongs: [['equal-share', 1 / 3, 'Chia đều cho ba màu', 'Ba màu có số thẻ khác nhau.'], ['not-normalized', r / (g + y), 'Chia cho số thẻ màu khác', 'Mẫu số phải gồm cả thẻ đỏ.']] }),
          numQ('after', 'K', 'Sau khi thêm, xác suất rút được thẻ đỏ?', (r + add) / (s + add), '0 1 2 3', 'Tử và mẫu cùng tăng.',
            [`Đỏ ${r + add}, tổng ${s + add}.`, 'Cả bốn thanh.', 'Đổi một trọng số thì tổng cũng đổi.', `${r + add}/${s + add} = ${pc((r + add) / (s + add))}`, 'Phải lớn hơn lúc trước.'],
            { pct: true, wrongs: [['not-normalized', (r + add) / s, 'Giữ mẫu số cũ', 'Tổng số thẻ cũng tăng.'], ['not-normalized', r / (s + add), 'Chỉ tăng mẫu số', 'Thẻ thêm vào là thẻ đỏ.']] }),
          pickQ('blue', 'C', 'Xác suất rút được thẻ xanh thay đổi thế nào?', [['Giảm, dù số thẻ xanh không đổi', null, 'Đúng: tổng tăng nên phần của xanh nhỏ đi.'], ['Giữ nguyên, vì số thẻ xanh không đổi', 'not-normalized', 'Xác suất phụ thuộc cả tổng số thẻ.'], ['Tăng, vì túi có nhiều thẻ hơn', 'sum-check', 'Tổng xác suất vẫn bằng 1; đỏ tăng thì phần còn lại giảm.']],
            '1 3', 'Tổng ba xác suất luôn bằng bao nhiêu?',
            [`Xanh ${g}/${s} thành ${g}/${s + add}.`, 'Thanh xanh giữ nguyên, tổng dài ra.', 'Các xác suất cộng lại bằng 1.', `${pc(g / s)} giảm còn ${pc(g / (s + add))}.`, 'Nếu thêm mỗi màu theo đúng tỷ lệ cũ thì không xác suất nào đổi.', 'Tính lại cả ba màu rồi cộng.', 'Đổi trọng số một nhánh là đổi xác suất mọi nhánh.'])
        ]
      };
    }
  },
  {
    id: '1.4-S2-b', level: 'S2', context: 'hai loạt quay số', structure: 'two-samples', skills: ['ignore-n', 'noise-as-error', 'freq-as-prob'],
    sample: { p: 20, m: 50, x: 14, n: 5000, y: 1250 },
    draw: drawThen({ p: [20, 25, 30, 40], m: [40, 50, 60, 80], up: [6, 7, 8, 9], n: [4000, 5000, 6000, 8000], more: [3, 4, 5] }, ({ p, m, up, n, more }) => ({ p, m, x: Math.round((m * (p + up)) / 100), n, y: (n * (p + more)) / 100 })),
    valid: ({ p, m, x, n, y }) => { const a = 100 * x / m - p; const b = 100 * y / n - p; const sd = (k) => Math.sqrt(p * (100 - p) / k); return a >= 5 && a <= 9 && a < 1.6 * sd(m) && b >= 3 && b < a - 1 && b > 4 * sd(n); },
    build: ({ p, m, x, n, y }) => ({
      prompt: `${DATA}Nhà sản xuất nói vòng quay trúng ${p}%. Loạt 1: quay ${m} lần, trúng ${x}. Loạt 2: quay ${n} lần, trúng ${y}.`,
      fig: B([['Công bố (%)', p], [`Loạt 1, n = ${m} (%)`, 100 * x / m, true], [`Loạt 2, n = ${n} (%)`, 100 * y / n, true]]),
      steps: [
        numQ('f1', 'K', 'Tần suất trúng ở loạt 1?', x / m, '1', 'Số lần trúng chia số lần quay.',
          [`${x} trúng trong ${m} lần.`, 'Thanh thứ hai.', 'Tần suất = số lần / n.', `${x}/${m} = ${pc(x / m)}`, `Lớn hơn ${p}%.`],
          { pct: true, wrongs: [['freq-as-prob', p / 100, 'Lấy con số công bố', 'Câu này hỏi số đo được.']] }),
        numQ('f2', 'K', 'Tần suất trúng ở loạt 2?', y / n, '2', 'Làm tương tự.',
          [`${y} trúng trong ${n} lần.`, 'Thanh thứ ba.', 'Tần suất = số lần / n.', `${y}/${n} = ${pc(y / n)}`, 'So với loạt 1.'],
          { pct: true, wrongs: [['freq-as-prob', p / 100, 'Lấy con số công bố', 'Câu này hỏi số đo được.'], ['ignore-n', y / m / 100, 'Dùng nhầm cỡ mẫu của loạt 1', `Loạt 2 có ${n} lần quay.`]] }),
        pickQ('which', 'T', 'Loạt nào cho bằng chứng mạnh hơn rằng tỷ lệ thật khác công bố?', [['Loạt 2, vì mẫu lớn dao động ít hơn hẳn', null, 'Đúng: lệch ít nhưng khó do may rủi.'], ['Loạt 1, vì lệch xa công bố hơn', 'ignore-n', `Chỉ ${m} lần quay nên lệch như vậy vẫn hay gặp.`], ['Như nhau, vì cả hai đều lệch', 'noise-as-error', 'Độ lệch nào cũng phải so với mức dao động thường gặp.']],
          '1 2', 'Mẫu lớn hay mẫu nhỏ dễ lệch do may rủi hơn?',
          [`Lệch ${one(100 * x / m - p)} điểm với n = ${m}; ${one(100 * y / n - p)} điểm với n = ${n}.`, 'Hai thanh dưới, kèm cỡ mẫu.', 'Dao động của tần suất giảm theo căn của n.', `Mức dao động thường gặp: khoảng ${one(Math.sqrt(p * (100 - p) / m))} điểm ở loạt 1, chỉ ${one(Math.sqrt(p * (100 - p) / n))} điểm ở loạt 2.`, 'Nếu hai loạt cùng cỡ mẫu thì loạt lệch hơn mới là bằng chứng mạnh hơn.', 'Chia độ lệch cho mức dao động của chính loạt đó.', 'Báo cáo tần suất phải kèm n.'])
      ]
    })
  },
  {
    id: '1.4-S2-c', level: 'S2', context: 'bảng xác suất trong báo cáo', structure: 'validate-model', skills: ['sum-check', 'not-normalized', 'equal-share'],
    sample: { a: 30, b: 45, c: 50 },
    draw: drawFrom({ a: span(20, 60, 5), b: span(20, 60, 5), c: span(20, 60, 5) }),
    valid: ({ a, b, c }) => { const s = a + b + c; return s > 104 && s < 160 && new Set([a, b, c]).size === 3 && apart([a / s, a / 100, 1 / 3, (a - (s - 100) / 3) / 100], 0.012); },
    build: ({ a, b, c }) => {
      const s = a + b + c;
      return {
        prompt: `${DATA}Báo cáo ghi khách chọn đúng một gói: Cơ bản ${a}%, Chuẩn ${b}%, Cao cấp ${c}%. Người viết xác nhận tỷ lệ giữa ba số là đúng, nhưng quên chuẩn hóa.`,
        fig: T(['Gói', 'Ghi trong báo cáo', 'Sau chuẩn hóa'], [['Cơ bản', `${a}%`, `=${pc(a / s)}`], ['Chuẩn', `${b}%`, `=${pc(b / s)}`], ['Cao cấp', `${c}%`, `=${pc(c / s)}`]]),
        steps: [
          pickQ('valid', 'C', 'Vì sao bảng này chưa phải mô hình xác suất?', [['Ba số cộng lại vượt 100%', null, 'Đúng: các kết cục rời nhau phải cộng đúng bằng 1.'], ['Ba số không bằng nhau', 'equal-share', 'Xác suất không cần bằng nhau.'], ['Ba số phải lấy từ nhật ký', 'freq-as-prob', 'Mô hình có thể đặt từ giả định, miễn hợp lệ.']],
            '0.1 1.1 2.1', 'Cộng cột giữa.',
            [`${a}% + ${b}% + ${c}% = ${s}%.`, 'Cột “Ghi trong báo cáo”.', 'Mô hình cần mọi xác suất không âm và tổng bằng 1.', `Mỗi khách chọn đúng một gói nên tổng không thể là ${s}%.`, 'Nếu khách được chọn nhiều gói cùng lúc thì tổng có thể vượt 100%.', 'Cộng cột trước khi dùng.']),
          numQ('fix', 'K', 'Sau khi chuẩn hóa, xác suất chọn gói Cơ bản là bao nhiêu?', a / s, '0.2', 'Chia cho tổng ba số.',
            [`Tỷ lệ ${a} : ${b} : ${c}.`, 'Ô đầu của cột cuối.', 'Chuẩn hóa: chia mỗi số cho tổng.', `${a}/${s} = ${pc(a / s)}`, 'Chia cả ba số rồi cộng: đủ 100%.', 'Chuẩn hóa giữ nguyên tỷ lệ giữa các gói, chỉ đổi thang.'],
            { pct: true, wrongs: [['not-normalized', a / 100, 'Giữ nguyên số trong báo cáo', 'Tổng vẫn vượt 100%.'], ['equal-share', 1 / 3, 'Chia đều', 'Tỷ lệ giữa ba gói sẽ bị mất.'], ['sum-check', (a - (s - 100) / 3) / 100, 'Trừ đều phần thừa', 'Trừ đều làm đổi tỷ lệ giữa ba gói.']] })
        ]
      };
    }
  },
  {
    id: '1.4-S3-a', level: 'S3', transfer: true, context: 'chia tải theo sức máy', structure: 'capacity', skills: ['not-normalized', 'equal-share', 'noise-as-error'],
    sample: { a: 7, b: 6, c: 2, n: 2400, cap: 750 },
    draw: drawThen({ a: span(3, 9), b: span(3, 8), c: span(1, 4), n: [1000, 1500, 1800, 2000, 2400, 3000, 3600], over: [1.15, 1.2, 1.25, 1.3] }, ({ over, ...p }) => ({ ...p, cap: Math.round((p.n * p.b) / (p.a + p.b + p.c) / over / 10) * 10 })),
    valid: ({ a, b, c, n, cap }) => { const s = a + b + c; const load = n * b / s; return a > b && b > c && Number.isInteger(load) && load > cap * 1.05 && load < cap * 1.4 && n / 3 > cap && apart([b / s, 1 / 3, b / 10, b / (a + c)], 0.012); },
    build: ({ a, b, c, n, cap }) => {
      const s = a + b + c; const load = n * b / s;
      return {
        prompt: `${DATA}Ba máy A, B, C nhận traffic theo trọng số ${a} : ${b} : ${c}. Giờ cao điểm có ${n} yêu cầu mỗi phút. Máy B chịu được ${cap} yêu cầu mỗi phút.`,
        fig: B([['Trọng số A', a], ['Trọng số B', b], ['Trọng số C', c]]),
        steps: [
          numQ('share', 'K', 'Máy B nhận bao nhiêu phần trăm traffic?', b / s, '0 1 2', 'Chuẩn hóa trọng số.',
            [`Trọng số ${a}, ${b}, ${c}.`, 'Thanh B trong ba thanh.', 'Chia cho tổng trọng số.', `${b}/${s} = ${pc(b / s)}`, 'Ba phần cộng lại 100%.'],
            { pct: true, wrongs: [['equal-share', 1 / 3, 'Chia đều', 'Trọng số khác nhau.'], ['not-normalized', b / (a + c), 'Chia cho hai máy kia', 'Mẫu số phải gồm cả B.']] }),
          numQ('load', 'K', 'Trung bình máy B nhận bao nhiêu yêu cầu mỗi phút?', load, '1', 'Nhân tổng traffic với phần của B.',
            [`${n} yêu cầu mỗi phút.`, 'Phần của thanh B.', 'Tải trông đợi = n × p.', `${n} × ${b}/${s} = ${load}`, `So với ${cap}.`],
            { unit: 'yêu cầu', wrongs: [['equal-share', n / 3, 'Chia đều cho ba máy', 'Bộ điều phối dùng trọng số.'], ['not-normalized', n * b / 10, `Nhân ${n} với ${b}/10`, `Tổng trọng số là ${s}.`]] }),
          pickQ('act', 'T', 'Nên làm gì trước giờ cao điểm?', [['Giảm trọng số của B, vì trung bình đã vượt sức chịu', null, 'Đúng: đây không còn là dao động.'], ['Giữ nguyên, vì vượt chỉ là dao động ngẫu nhiên', 'noise-as-error', 'Dao động nằm quanh mức trung bình; chính mức trung bình đã vượt.'], ['Chia đều cho ba máy là an toàn nhất', 'equal-share', `Chia đều thì B nhận ${Math.round(n / 3)}, vẫn vượt ${cap}.`]],
            '0 1 2', 'So tải trung bình với sức chịu.',
            [`Tải ${load}, sức chịu ${cap}.`, 'Chỉ có trọng số đổi được.', 'Quyết định dựa vào mức trông đợi, rồi chừa chỗ cho dao động.', `B vượt ${load - cap} yêu cầu mỗi phút, không phải thỉnh thoảng.`, 'Nếu trung bình thấp hơn sức chịu nhiều thì vài phút vượt có thể chấp nhận.', 'Tính lại tải của A và C sau khi đổi trọng số.', 'Đổi một trọng số làm đổi tải cả ba máy.'])
        ]
      };
    }
  },
  {
    id: '1.4-S3-b', level: 'S3', transfer: true, context: 'chia người dùng thử nghiệm', structure: 'split-check', skills: ['noise-as-error', 'freq-as-prob', 'ignore-n'],
    sample: { n: 10000, x: 5200 },
    draw: drawThen({ n: [2500, 3600, 4900, 6400, 8100, 10000], z: span(3.5, 7, 0.5) }, ({ n, z }) => ({ n, x: Math.round(n / 2 + (z * Math.sqrt(n)) / 2) })),
    valid: ({ n, x }) => { const z = (x - n / 2) / (Math.sqrt(n) / 2); return z >= 3.2 && z <= 8; },
    build: ({ n, x }) => {
      const sd = Math.sqrt(n) / 2; const gap = x - n / 2;
      return {
        prompt: `${DATA}Thử nghiệm chia ${n} người dùng vào hai bản với xác suất 50% mỗi bản. Đếm được ${x} người ở bản A. Khi chia đúng, số người ở A thường dao động khoảng √n / 2 quanh mức trông đợi.`,
        fig: F([['Trông đợi ở A', `=${n / 2}`], ['Đếm được', String(x)], ['Dao động thường gặp', `=${sd}`], ['Độ lệch so với dao động', `=${one(gap / sd)} lần`]]),
        steps: [
          numQ('expect', 'K', 'Mô hình trông đợi bao nhiêu người ở bản A?', n / 2, '0', 'n × 50%.',
            [`${n} người, xác suất 50%.`, 'Ô đầu.', 'Số trông đợi = n × p.', `${n} × 0,5 = ${n / 2}`, 'Hai bản cộng lại đủ số người.'],
            { unit: 'người', wrongs: [['freq-as-prob', x, 'Lấy số đếm được', 'Đó là số đo, không phải số trông đợi.']] }),
          numQ('sd', 'K', 'Dao động thường gặp là bao nhiêu người?', sd, '2', 'Tính √n rồi chia 2.',
            [`n = ${n}.`, 'Ô thứ ba.', 'Mức dao động tăng theo căn của n, không theo n.', `√${n} / 2 = ${Math.sqrt(n)} / 2 = ${sd}`, `Rất nhỏ so với ${n}.`],
            { unit: 'người', wrongs: [['ignore-n', Math.sqrt(n), 'Quên chia 2', 'Công thức là √n / 2.'], ['ignore-n', n / 20, `Lấy 5% của ${n}`, 'Dao động không tăng theo n mà theo căn của n.']] }),
          pickQ('act', 'T', 'Có nên đọc kết quả thử nghiệm luôn không?', [['Chưa, vì độ lệch lớn hơn nhiều lần dao động thường gặp', null, 'Đúng: nhiều khả năng bộ chia bị lỗi, phải kiểm trước.'], [`Nên, vì ${pc(x / n, 1)} rất gần 50%`, 'ignore-n', 'Với mẫu lớn, gần như vậy vẫn là lệch quá nhiều.'], ['Nên, vì lệch nào cũng do ngẫu nhiên', 'noise-as-error', 'Ngẫu nhiên có mức thường gặp; vượt xa mức đó thì phải nghi.']],
            '1 2 3', 'Lấy độ lệch chia cho mức dao động.',
            [`Lệch ${gap} người, dao động thường gặp ${sd}.`, 'Ô cuối: tỷ số giữa hai số.', 'So độ lệch với mức dao động của mô hình.', `${gap} / ${sd} ≈ ${one(gap / sd)} lần; quá 3 lần là rất hiếm nếu chia đúng.`, 'Nếu chỉ lệch chừng một lần mức dao động thì đọc kết quả bình thường.', 'Xem nhật ký: có người dùng nào bị loại khỏi một bản không?', 'Bộ chia hỏng thì mọi so sánh phía sau đều không tin được.'])
        ]
      };
    }
  },
  {
    id: '1.4-S3-c', level: 'S3', transfer: true, context: 'khảo sát lệch độ tuổi', structure: 'reweight', skills: ['equal-share', 'freq-as-prob', 'not-normalized'],
    sample: { a: 70, b: 30, m: 80, w: 40 },
    draw: drawFrom({ a: span(50, 90, 5), b: span(10, 45, 5), m: [70, 75, 80, 85, 90], w: [30, 35, 40, 45, 55, 60] }),
    valid: ({ a, b, m, w }) => { const raw = (m * a + (100 - m) * b) / 1e4; const real = (w * a + (100 - w) * b) / 1e4; return raw > 0.52 && real < 0.49 && apart([raw, real, (a + b) / 200], 0.012); },
    build: ({ a, b, m, w }) => {
      const raw = (m * a + (100 - m) * b) / 1e4; const real = (w * a + (100 - w) * b) / 1e4;
      return {
        prompt: `${DATA}Khảo sát trên mạng: người trẻ chiếm ${m}% số trả lời, ${a}% trong họ thích thiết kế mới. Người lớn tuổi chiếm ${100 - m}%, ${b}% trong họ thích. Khách thật có ${w}% người trẻ.`,
        fig: T(['', 'Tỷ trọng khảo sát', 'Tỷ trọng thật', 'Thích'], [['Người trẻ', `${m}%`, `${w}%`, `${a}%`], ['Lớn tuổi', `${100 - m}%`, `${100 - w}%`, `${b}%`], ['Chung', `=${pc(raw)}`, `=${pc(real)}`, '']]),
        steps: [
          numQ('raw', 'K', 'Trong số trả lời, bao nhiêu phần trăm thích?', raw, '0.1 1.1 2.1 0.3 1.3', 'Nhân tỷ trọng khảo sát với tỷ lệ thích rồi cộng.',
            [`Tỷ trọng ${m}% và ${100 - m}%.`, 'Cột “Tỷ trọng khảo sát” nhân cột “Thích”.', 'Trung bình có trọng số.', `${m}% × ${a}% + ${100 - m}% × ${b}% = ${pc(raw)}`, `Nằm giữa ${b}% và ${a}%.`],
            { pct: true, wrongs: [['equal-share', (a + b) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai nhóm không đông bằng nhau.']] }),
          numQ('real', 'K', 'Nếu tính theo tỷ trọng khách thật thì là bao nhiêu?', real, '0.2 1.2 2.2 0.3 1.3', 'Chỉ đổi trọng số, giữ tỷ lệ thích của từng nhóm.',
            [`Tỷ trọng thật ${w}% và ${100 - w}%.`, 'Cột “Tỷ trọng thật” nhân cột “Thích”.', 'Đổi trọng số cho khớp tổng thể.', `${w}% × ${a}% + ${100 - w}% × ${b}% = ${pc(real)}`, 'Ít người trẻ hơn nên con số giảm.'],
            { pct: true, wrongs: [['freq-as-prob', raw, 'Giữ con số của khảo sát', 'Khảo sát có quá nhiều người trẻ.'], ['equal-share', (a + b) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai nhóm khách không đông bằng nhau.']] }),
          pickQ('act', 'T', 'Nên báo cáo với quản lý điều gì?', [['Khoảng dưới một nửa khách thích, đã chỉnh theo tuổi', null, 'Đúng: kèm giả định tỷ lệ trong từng nhóm vẫn đúng.'], ['Đa số khách thích, vì khảo sát cho hơn một nửa', 'freq-as-prob', 'Tần suất trong mẫu lệch không phải tỷ lệ của khách.'], ['Không kết luận được gì, vì khảo sát nào cũng lệch', 'noise-as-error', 'Lệch này biết nguyên nhân nên chỉnh được.']],
            '2.1 2.2', 'Con số nào tính trên khách thật?',
            [`Khảo sát ${pc(raw)}, sau chỉnh ${pc(real)}.`, 'Hàng cuối của bảng.', 'Mẫu lệch tuổi thì phải cân lại theo tổng thể.', 'Người trẻ trả lời nhiều nên ý của họ bị tính quá nặng.', 'Nếu người trẻ trong khảo sát khác người trẻ ngoài đời thì cân lại vẫn sai.', 'Đổi trọng số về giống khảo sát phải ra lại con số cũ.', 'Ghi rõ: đã chỉnh gì và còn giả định gì.'])
        ]
      };
    }
  },
  {
    id: '1.4-F-a', level: 'F', context: 'chia yêu cầu theo trọng số', structure: 'base-share', skills: ['not-normalized', 'equal-share', 'unsure'],
    sample: { a: 2, b: 3 },
    draw: drawFrom({ a: span(1, 9), b: span(1, 9) }),
    valid: ({ a, b }) => a !== b && apart([a / (a + b), a / b, 0.5], 0.012),
    build: ({ a, b }) => ({
      prompt: `Bộ điều phối chia yêu cầu cho máy A và máy B theo trọng số ${a} : ${b}.`,
      fig: B([['Máy A', a], ['Máy B', b]]),
      steps: [numQ('share', 'K', 'Một yêu cầu tới máy A với xác suất bao nhiêu phần trăm?', a / (a + b), '0 1', 'Tổng trọng số là bao nhiêu?',
        [`${a} phần và ${b} phần.`, 'Cả hai thanh là toàn bộ yêu cầu.', 'Lấy trọng số của máy A chia tổng trọng số.', `${a}/(${a} + ${b}) = ${pc(a / (a + b))}`, 'Hai phần trăm cộng lại 100%.', 'Chuẩn hóa trọng số cũng làm y như vậy.'],
        { pct: true, wrongs: [['not-normalized', a / b, `Chia ${a} cho ${b}`, 'Đó là tỷ số giữa hai máy, không phải phần của toàn bộ.'], ['equal-share', 0.5, 'Chia đôi', 'Hai máy có trọng số khác nhau.']] })]
    })
  },
  {
    id: '1.4-F-b', level: 'F', context: 'đếm xe qua cổng', structure: 'base-frequency', skills: ['freq-as-prob', 'not-normalized', 'unsure'],
    sample: { x: 18, n: 40 },
    draw: drawFrom({ x: span(5, 45), n: [20, 25, 40, 50, 80] }),
    valid: ({ x, n }) => x < n && apart([x / n, x / (n - x), 1 - x / n, x / 100], 0.012),
    build: ({ x, n }) => ({
      prompt: `${DATA}${n} xe qua cổng, ${x} xe là xe máy.`,
      fig: B([['Mọi xe', n], ['Xe máy', x]]),
      steps: [numQ('freq', 'K', 'Tần suất xe máy là bao nhiêu?', x / n, '0 1', 'Số lần gặp chia số lần quan sát.',
        [`${x} trong ${n} xe.`, 'Thanh dưới so với thanh trên.', 'Tần suất = số lần xảy ra / số lần quan sát.', `${x}/${n} = ${pc(x / n)}`, 'Không vượt 100%.', 'Ngày khác đếm lại có thể ra con số khác.'],
        { pct: true, wrongs: [['not-normalized', x / (n - x), 'Chia cho số xe còn lại', 'Mẫu số là mọi xe.'], ['freq-as-prob', x / 100, `Đọc ${x} thành ${x}%`, `Chỉ quan sát ${n} xe, không phải 100.`]] })]
    })
  },
  {
    id: '1.4-F-c', level: 'F', context: 'ba giờ trong ngày', structure: 'base-sum', skills: ['sum-check', 'equal-share', 'unsure'],
    sample: { a: 25, b: 35 },
    draw: drawFrom({ a: span(10, 50, 5), b: span(10, 45, 5) }),
    valid: ({ a, b }) => a + b < 90 && a + b !== 50 && Math.abs(100 - a - b - 100 / 3) > 1.5 && a !== b && 100 - a - b !== a && 100 - a - b !== b,
    build: ({ a, b }) => ({
      prompt: `${DATA}Khách đến quán vào đúng một trong ba buổi: sáng ${a}%, trưa ${b}%, còn lại là tối.`,
      fig: B([['Sáng', a / 100], ['Trưa', b / 100], ['Tối', (100 - a - b) / 100, true]]),
      steps: [numQ('rest', 'K', 'Xác suất khách đến buổi tối?', (100 - a - b) / 100, '0 1 2', 'Ba buổi cộng lại đủ 100%.',
        [`Sáng ${a}%, trưa ${b}%.`, 'Thanh cuối bù cho đủ.', 'Tổng xác suất bằng 1.', `100% − ${a}% − ${b}% = ${100 - a - b}%`, 'Cộng lại cả ba.', 'Mô hình nào cộng khác 1 thì chưa dùng được.'],
        { pct: true, wrongs: [['equal-share', 1 / 3, 'Chia đều ba buổi', 'Đề cho ba buổi khác nhau.'], ['sum-check', (a + b) / 100, 'Lấy tổng hai buổi kia', 'Cần phần còn lại.']] })]
    })
  }
];
export default templates;

const RUN = (list) => B(list);
export const contrasts = {
  'not-normalized': {
    title: 'Cùng trọng số 3, khác tổng', cases: [
      { name: 'Tổng 10', fig: RUN([['A', 3], ['Các máy khác', 7]]), hl: '0 1', text: '3/10 = 30%.' },
      { name: 'Tổng 6', fig: RUN([['A', 3], ['Các máy khác', 3]]), hl: '0 1', text: '3/6 = 50%. Trọng số không đổi, xác suất đã đổi.' }],
    ask: 'Đã chia cho tổng của mọi trọng số chưa?'
  },
  'noise-as-error': {
    title: 'Dao động ở mẫu nhỏ và mẫu lớn', cases: [
      { name: '20 lần tung', fig: RUN([['Mô hình (%)', 50], ['Đo được (%)', 60]]), hl: '0 1', text: '12/20 = 60%: chuyện hay gặp.' },
      { name: '2.000 lần tung', fig: RUN([['Mô hình (%)', 50], ['Đo được (%)', 60]]), hl: '0 1', text: '1.200/2.000 = 60%: gần như không thể xảy ra với xu cân đối.' }],
    ask: 'Con số này đo trên bao nhiêu lần?'
  },
  'freq-as-prob': {
    title: 'Con số của mô hình và con số đo được', cases: [
      { name: 'Lần đo thứ nhất', fig: RUN([['Mô hình (%)', 30], ['Đo được (%)', 27]]), hl: '1', text: 'Đo được 27%.' },
      { name: 'Lần đo thứ hai', fig: RUN([['Mô hình (%)', 30], ['Đo được (%)', 32]]), hl: '1', text: 'Đo lại được 32%. Mô hình vẫn là 30%.' }],
    ask: 'Làm lại thì con số này có đổi không?'
  }
};
contrasts['equal-share'] = contrasts['not-normalized'];
contrasts['sum-check'] = contrasts['not-normalized'];
contrasts['ignore-n'] = contrasts['noise-as-error'];
contrasts.default = contrasts['not-normalized'];
