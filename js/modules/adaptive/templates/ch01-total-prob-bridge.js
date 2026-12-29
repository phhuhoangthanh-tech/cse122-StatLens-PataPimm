/** Bài 1.8 · Xác suất đầy đủ, cầu sang Bayes. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, R, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc, n4 } from './steps.js';

export const errors = {
  unweighted: { dim: 'C', label: 'Cộng hoặc lấy trung bình tỷ lệ mà quên trọng số nhóm' },
  'reverse-condition': { dim: 'C', label: 'Đảo chiều P(lỗi | nhóm) và P(nhóm | lỗi)' },
  'partition-gap': { dim: 'C', label: 'Phân hoạch thiếu hoặc chồng nhau' },
  'rate-vs-share': { dim: 'T', label: 'Coi nhóm có tỷ lệ cao là nhóm góp nhiều nhất', root: 'unweighted' },
  'path-add': { dim: 'K', label: 'Cộng dọc nhánh thay vì nhân' },
  'mix-ignored': { dim: 'T', label: 'So hai tổng mà quên cơ cấu nhóm khác nhau', root: 'unweighted' }
};
const DATA = 'Dữ liệu giả lập. ';
const pw = (v) => `=${n4(v)}`;
const sum = (list) => list.reduce((s, v) => s + v, 0);

const templates = [
  {
    id: '1.8-S1-a', level: 'S1', context: 'ba người soạn đề', structure: 'three-branches', skills: ['unweighted', 'rate-vs-share', 'path-add'],
    sample: { a: 55, b: 30, x: 4, y: 6, z: 12 },
    draw: drawFrom({ a: span(45, 65, 5), b: span(15, 35, 5), x: [3, 4, 5, 6], y: [5, 6, 7, 8], z: [10, 12, 14, 16] }),
    valid: ({ a, b, x, y, z }) => { const c = 100 - a - b; const p = [a * x, b * y, c * z]; return c >= 5 && c < b && p[0] > p[1] + 15 && p[0] > p[2] + 15 && apart([sum(p) / 1e4, (x + y + z) / 300, (x + y + z) / 100, p[0] / 1e4, (p[0] + p[1]) / 1e4], 0.0035); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const p = [a * x, b * y, c * z].map((v) => v / 1e4);
      return {
        prompt: `${DATA}Ngân hàng câu hỏi do ba người soạn: An ${a}%, Bình ${b}%, Chi ${c}%. Tỷ lệ câu có lỗi chính tả lần lượt là ${x}%, ${y}%, ${z}%.`,
        fig: R([['An', `${a}%`, [['có lỗi', `${x}%`, pw(p[0])]]], ['Bình', `${b}%`, [['có lỗi', `${y}%`, pw(p[1])]]], ['Chi', `${c}%`, [['có lỗi', `${z}%`, pw(p[2])]]]]),
        steps: [
          numQ('total', 'K', 'Xác suất một câu hỏi bất kỳ có lỗi?', sum(p), '0.0 1.0 2.0', 'Nhân từng nhánh rồi cộng ba lá.',
            ['Ba người soạn hết ngân hàng, mỗi câu một người.', 'Ba lá “có lỗi”.', 'P(lỗi) = Σ P(nhóm) × P(lỗi | nhóm).', `${p.map((v) => pc(v)).join(' + ')} = ${pc(sum(p))}`, `Nằm giữa ${x}% và ${z}%.`],
            { pct: true, wrongs: [['unweighted', (x + y + z) / 300, 'Lấy trung bình ba tỷ lệ', 'Ba người không soạn số câu bằng nhau.'], ['unweighted', (x + y + z) / 100, 'Cộng ba tỷ lệ', 'Ba tỷ lệ có ba mẫu số khác nhau.'], ['partition-gap', p[0] + p[1], 'Bỏ sót một người', 'Chi cũng góp câu lỗi.']],
              split: [numQ('leafA', 'K', 'Câu do An soạn và có lỗi chiếm bao nhiêu trên toàn bộ?', p[0], '0.0', 'Nhân dọc nhánh của An.', [`${a}% số câu, ${x}% có lỗi.`, 'Lá đầu.', 'Dọc nhánh thì nhân.', `${a}% × ${x}% = ${pc(p[0])}`, `Nhỏ hơn ${x}%.`], { pct: true, tol: 0.0005, wrongs: [['path-add', (a + x) / 100, 'Cộng hai số', 'Phần của một phần thì nhân.'], ['unweighted', x / 100, 'Chỉ lấy tỷ lệ lỗi', 'Chưa nhân phần câu của An.']] })] }),
          pickQ('most', 'T', 'Ai góp nhiều câu lỗi nhất vào ngân hàng?', [['An, vì phần đóng góp lớn nhất', null, 'Đúng: so tích, không so tỷ lệ.'], [`Chi, vì tỷ lệ lỗi ${z}% cao nhất`, 'rate-vs-share', `Chi chỉ soạn ${c}% số câu.`], ['Ba người như nhau, vì mỗi người một nhánh', 'unweighted', 'Ba lá có độ lớn khác nhau.']],
            '0.0 1.0 2.0', 'So ba lá.',
            [`Ba lá: ${p.map((v) => pc(v)).join('; ')}.`, 'Lá của An lớn nhất.', 'Đóng góp = trọng số × tỷ lệ.', 'Soạn nhiều nên dù ít lỗi vẫn góp nhiều câu lỗi.', `Nếu Chi soạn ${a}% số câu thì Chi góp nhiều nhất.`, 'Lấy 1.000 câu rồi đếm.', 'Nói “An cẩu thả nhất” là sai: tỷ lệ lỗi của An thấp nhất.'])
        ]
      };
    }
  },
  {
    id: '1.8-S1-b', level: 'S1', context: 'hai cổng soát vé', structure: 'solve-weight', skills: ['unweighted', 'path-add', 'partition-gap'],
    sample: { w: 70, x: 10, y: 30, v: 40 },
    draw: drawFrom({ w: span(20, 80, 10), x: [5, 10, 15, 20], y: [25, 30, 35, 40, 45], v: span(20, 80, 10) }),
    valid: ({ w, x, y, v }) => w !== v && w !== 50 && v !== 50 && v !== 100 - w && apart([(w * x + (100 - w) * y) / 1e4, (x + y) / 200, (x + y) / 100, (v * x + (100 - v) * y) / 1e4], 0.012),
    build: ({ w, x, y, v }) => {
      const now = (w * x + (100 - w) * y) / 1e4; const want = (v * x + (100 - v) * y) / 1e4;
      return {
        prompt: `${DATA}Khách vào bằng hai cổng. Cổng 1 đón ${w}% khách, ${x}% phải chờ lâu. Cổng 2 đón phần còn lại, ${y}% phải chờ lâu. Ban tổ chức muốn tỷ lệ chờ lâu chung là ${pc(want)}.`,
        fig: B([['Cổng 1: chờ lâu (%)', x], ['Cổng 2: chờ lâu (%)', y], ['Chung hiện nay (%)', now * 100, true], ['Mục tiêu (%)', want * 100]]),
        steps: [
          numQ('now', 'K', 'Hiện nay bao nhiêu phần trăm khách phải chờ lâu?', now, '0 1 2', 'Trung bình có trọng số.',
            [`Trọng số ${w}% và ${100 - w}%.`, 'Thanh “Chung” nằm giữa hai cổng.', 'Tổng theo hai nhóm rời nhau, phủ hết.', `${w}% × ${x}% + ${100 - w}% × ${y}% = ${pc(now)}`, `Gần ${w > 50 ? x : y}% hơn vì cổng đó đông hơn.`],
            { pct: true, wrongs: [['unweighted', (x + y) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai cổng không đón số khách bằng nhau.'], ['unweighted', (x + y) / 100, 'Cộng hai tỷ lệ', 'Kết quả lớn hơn cả cổng tệ nhất.']] }),
          numQ('weight', 'K', 'Cần cho bao nhiêu phần trăm khách qua cổng 1 để đạt mục tiêu?', v / 100, '0 1 3', 'Gọi w là phần qua cổng 1 rồi giải.',
            [`Mục tiêu ${pc(want)}, hai cổng ${x}% và ${y}%.`, 'Vị trí của mục tiêu giữa hai thanh đầu.', `w × ${x}% + (1 − w) × ${y}% = mục tiêu.`, `w = (${y}% − ${pc(want)}) / (${y}% − ${x}%) = ${v}%`, `Thế lại: ${v}% × ${x}% + ${100 - v}% × ${y}% = ${pc(want)}.`, 'Đổi cơ cấu khách làm đổi tỷ lệ chung dù mỗi cổng vẫn như cũ.'],
            { pct: true, wrongs: [['partition-gap', 1 - v / 100, 'Lấy phần của cổng 2', 'Câu hỏi là cổng 1.'], ['unweighted', 0.5, 'Chia đều hai cổng', 'Chia đều cho trung bình cộng, không phải mục tiêu này.']] })
        ]
      };
    }
  },
  {
    id: '1.8-S1-c', level: 'S1', context: 'lớp sáng và lớp tối', structure: 'natural-counts', skills: ['unweighted', 'reverse-condition', 'path-add'],
    sample: { a: 120, b: 60, x: 75, y: 45 },
    draw: drawFrom({ a: [60, 80, 120, 140, 160], b: [40, 60, 80, 100], x: [60, 65, 70, 75, 80, 90], y: [30, 40, 45, 50, 55] }),
    valid: ({ a, b, x, y }) => { const p = a * x / 100; const q = b * y / 100; return a !== b && a + b !== 200 && [p, q].every(Number.isInteger) && p !== q && apart([(p + q) / (a + b), (x + y) / 200, p / (p + q), p / (a + b), x / 100], 0.012); },
    build: ({ a, b, x, y }) => {
      const p = a * x / 100; const q = b * y / 100; const n = a + b;
      return {
        prompt: `${DATA}Lớp sáng có ${a} bạn, ${x}% qua môn. Lớp tối có ${b} bạn, ${y}% qua môn.`,
        fig: T(['', 'Qua môn', 'Chưa qua', 'Tổng'], [['Sáng', `=${p}`, `=${a - p}`, a], ['Tối', `=${q}`, `=${b - q}`, b], ['Chung', `=${p + q}`, `=${n - p - q}`, n]]),
        steps: [
          numQ('count', 'K', 'Có tất cả bao nhiêu bạn qua môn?', p + q, '0.1 1.1 2.1', 'Đổi từng tỷ lệ ra số bạn.',
            [`${x}% của ${a}, ${y}% của ${b}.`, 'Cột “Qua môn”.', 'Đổi ra số đếm rồi cộng.', `${p} + ${q} = ${p + q}`, `Không vượt ${n}.`],
            { unit: 'bạn', wrongs: [['unweighted', n * (x + y) / 200, 'Dùng trung bình hai tỷ lệ', 'Hai lớp có sĩ số khác nhau.'], ['path-add', x + y, `Cộng ${x} và ${y}`, 'Đó là hai phần trăm, không phải số bạn.']] }),
          numQ('rate', 'K', 'Tỷ lệ qua môn chung của hai lớp?', (p + q) / n, '2.1 2.3', 'Số bạn qua chia mọi bạn.',
            [`${p + q} trong ${n} bạn.`, 'Hàng “Chung”.', 'Tổng số đạt / tổng số người.', `${p + q}/${n} = ${pc((p + q) / n)}`, `Nằm giữa ${y}% và ${x}%.`],
            { pct: true, wrongs: [['unweighted', (x + y) / 200, 'Lấy trung bình hai tỷ lệ', 'Lớp đông hơn phải nặng hơn.']] }),
          numQ('from', 'K', 'Chọn một bạn đã qua môn. Xác suất bạn đó học lớp sáng?', p / (p + q), '0.1 2.1', 'Nhóm đang xét là những bạn đã qua.',
            [`${p + q} bạn đã qua, ${p} bạn lớp sáng.`, 'Chỉ cột “Qua môn”.', 'Điều kiện là cột thì mẫu số là tổng cột.', `${p}/${p + q} = ${pc(p / (p + q))}`, `Khác ${x}%, vốn tính trong lớp sáng.`, 'Đây là câu hỏi ngược, cầu nối sang Bayes.'],
            { pct: true, wrongs: [['reverse-condition', x / 100, `Trả lời ${x}%`, `${x}% là tỷ lệ qua môn trong lớp sáng.`], ['path-add', p / n, 'Chia cho mọi bạn', 'Chỉ xét bạn đã qua môn.']] })
        ]
      };
    }
  },
  {
    id: '1.8-S2-a', level: 'S2', context: 'đổi trả theo loại hàng', structure: 'mix-change', skills: ['mix-ignored', 'unweighted', 'rate-vs-share'],
    sample: { x: 20, y: 5, w: 30, v: 60 },
    draw: drawFrom({ x: [15, 18, 20, 24, 30], y: [4, 5, 6, 8], w: [20, 25, 30, 40], v: [55, 60, 65, 70, 75] }),
    valid: ({ x, y, w, v }) => apart([(w * x + (100 - w) * y) / 1e4, (v * x + (100 - v) * y) / 1e4, (x + y) / 200, (x + y) / 100], 0.008),
    build: ({ x, y, w, v }) => {
      const p = (w * x + (100 - w) * y) / 1e4; const q = (v * x + (100 - v) * y) / 1e4;
      return {
        prompt: `${DATA}Quần áo bị đổi trả ${x}%, sách ${y}%. Tháng 1 quần áo chiếm ${w}% đơn, tháng 2 chiếm ${v}%, còn lại là sách. Tỷ lệ đổi trả của từng loại không đổi.`,
        fig: T(['', 'Tháng 1', 'Tháng 2', 'Đổi trả'], [['Quần áo', `${w}%`, `${v}%`, `${x}%`], ['Sách', `${100 - w}%`, `${100 - v}%`, `${y}%`], ['Chung', `=${pc(p)}`, `=${pc(q)}`, '']]),
        steps: [
          numQ('jan', 'K', 'Tỷ lệ đổi trả chung của tháng 1?', p, '0.1 1.1 2.1 0.3 1.3', 'Nhân cột tháng 1 với cột đổi trả.',
            [`Cơ cấu ${w}% và ${100 - w}%.`, 'Cột “Tháng 1” và cột cuối.', 'Xác suất đầy đủ.', `${w}% × ${x}% + ${100 - w}% × ${y}% = ${pc(p)}`, `Nằm giữa ${y}% và ${x}%.`],
            { pct: true, wrongs: [['unweighted', (x + y) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai loại không chiếm bằng nhau.'], ['unweighted', (x + y) / 100, 'Cộng hai tỷ lệ', 'Lớn hơn cả loại bị đổi nhiều nhất.']] }),
          numQ('feb', 'K', 'Tỷ lệ đổi trả chung của tháng 2?', q, '0.2 1.2 2.2 0.3 1.3', 'Chỉ đổi trọng số.',
            [`Cơ cấu ${v}% và ${100 - v}%.`, 'Cột “Tháng 2” và cột cuối.', 'Cùng công thức, trọng số mới.', `${v}% × ${x}% + ${100 - v}% × ${y}% = ${pc(q)}`, 'Quần áo nhiều hơn nên con số tăng.'],
            { pct: true, wrongs: [['mix-ignored', p, 'Giữ con số tháng 1', 'Cơ cấu đơn đã đổi.'], ['unweighted', (x + y) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai loại không chiếm bằng nhau.']] }),
          pickQ('why', 'C', 'Vì sao tỷ lệ chung tăng?', [['Vì bán nhiều quần áo hơn, loại hay bị đổi', null, 'Đúng: cơ cấu đổi, từng loại không đổi.'], ['Vì chất lượng cả hai loại kém đi', 'mix-ignored', 'Tỷ lệ của từng loại vẫn như cũ.'], ['Vì có nhiều đơn hơn', 'rate-vs-share', 'Số đơn tăng không tự làm tỷ lệ tăng.']],
            '0.1 0.2', 'Cột nào không đổi giữa hai tháng?',
            [`Quần áo từ ${w}% lên ${v}%.`, 'Hàng “Quần áo”, hai cột tháng.', 'Tỷ lệ chung = trung bình theo cơ cấu.', 'Chỉ có trọng số thay đổi.', 'Nếu cơ cấu giữ nguyên mà tỷ lệ chung tăng thì mới nghi chất lượng.', 'Tính lại tháng 2 với cơ cấu tháng 1.', 'Trước khi trách chất lượng, hãy kiểm cơ cấu.'])
        ]
      };
    }
  },
  {
    id: '1.8-S2-b', level: 'S2', context: 'khách dùng nhiều kênh', structure: 'overlapping-groups', skills: ['partition-gap', 'unweighted', 'path-add'],
    sample: { a: 45, b: 25, x: 5, y: 15, z: 25 },
    draw: drawFrom({ a: span(30, 55, 5), b: span(20, 40, 5), x: [5, 10, 12], y: [15, 18, 20], z: [25, 30, 35, 40] }),
    valid: ({ a, b, x, y, z }) => { const k = 100 - a - b; return k >= 10 && a !== b && apart([(a * x + b * y + k * z) / 1e4, ((a + k) * x + (b + k) * y) / 1e4, (x + y + z) / 300, (a * x + b * y) / 1e4], 0.006); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const all = (a * x + b * y + c * z) / 1e4;
      return {
        prompt: `${DATA}Mọi khách đều dùng web hoặc app. ${a + c}% dùng web, ${b + c}% dùng app, ${c}% dùng cả hai. Tỷ lệ mua hàng: chỉ web ${x}%, chỉ app ${y}%, cả hai ${z}%.`,
        fig: T(['Nhóm', 'Tỷ trọng', 'Mua hàng'], [['Chỉ web', `=${a}%`, `${x}%`], ['Chỉ app', `=${b}%`, `${y}%`], ['Cả hai', `${c}%`, `${z}%`], ['Chung', '100%', `=${pc(all)}`]]),
        steps: [
          pickQ('split', 'C', 'Chia khách thế nào để dùng được công thức xác suất đầy đủ?', [['Chỉ web, chỉ app, cả hai', null, 'Đúng: rời nhau và phủ hết khách.'], ['Dùng web, dùng app', 'partition-gap', `Hai nhóm chồng nhau ${c}%, tổng vượt 100%.`], ['Chỉ web, chỉ app', 'partition-gap', 'Bỏ sót khách dùng cả hai.']],
            'c0', 'Mỗi khách phải nằm trong đúng một nhóm.',
            [`Web ${a + c}%, app ${b + c}%, cả hai ${c}%.`, 'Cột “Nhóm”.', 'Phân hoạch: rời nhau và phủ hết.', 'Khách dùng cả hai phải có nhóm riêng.', 'Nếu không ai dùng cả hai thì chia web/app là đủ.', 'Cộng tỷ trọng các nhóm: phải đúng 100%.']),
          numQ('total', 'K', 'Tỷ lệ mua hàng chung?', all, '0.1 1.1 2.1 0.2 1.2 2.2 3.2', 'Tính tỷ trọng “chỉ web” và “chỉ app” trước.',
            [`Chỉ web ${a}%, chỉ app ${b}%, cả hai ${c}%.`, 'Ba hàng đầu.', 'Nhân từng hàng rồi cộng.', `${a}% × ${x}% + ${b}% × ${y}% + ${c}% × ${z}% = ${pc(all)}`, `Nằm giữa ${x}% và ${z}%.`, 'Chia nhóm đúng quan trọng hơn bấm máy đúng.'],
            { pct: true, wrongs: [['partition-gap', ((a + c) * x + (b + c) * y) / 1e4, 'Dùng tỷ trọng web và app chồng nhau', `${c}% khách bị tính hai lần, với tỷ lệ mua sai.`], ['unweighted', (x + y + z) / 300, 'Lấy trung bình ba tỷ lệ', 'Ba nhóm không bằng nhau.'], ['partition-gap', (a * x + b * y) / 1e4, 'Bỏ sót nhóm cả hai', `Còn ${c}% khách chưa tính.`]] })
        ]
      };
    }
  },
  {
    id: '1.8-S2-c', level: 'S2', context: 'chi nhánh quên báo cáo', structure: 'missing-rate', skills: ['unweighted', 'path-add', 'partition-gap'],
    sample: { a: 50, b: 30, x: 6, y: 10, z: 15 },
    draw: drawFrom({ a: [40, 45, 50, 55], b: [25, 30, 35], x: [4, 6, 8], y: [9, 10, 12], z: [14, 15, 18, 20, 24, 25] }),
    valid: ({ a, b, x, y, z }) => { const c = 100 - a - b; const t = (a * x + b * y + c * z) / 1e4; const left = t - (a * x + b * y) / 1e4; return c >= 15 && c !== z && apart([z / 100, left, 3 * t - (x + y) / 100, t, t - (x + y) / 100], 0.01); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const t = (a * x + b * y + c * z) / 1e4; const left = c * z / 1e4;
      return {
        prompt: `${DATA}Ba chi nhánh xử lý ${a}%, ${b}%, ${c}% số đơn. Tỷ lệ giao trễ chung là ${pc(t)}. Chi nhánh 1 trễ ${x}%, chi nhánh 2 trễ ${y}%, chi nhánh 3 quên báo cáo.`,
        fig: T(['Chi nhánh', 'Tỷ trọng', 'Tỷ lệ trễ', 'Đóng góp'], [['1', `${a}%`, `${x}%`, `=${pc(a * x / 1e4)}`], ['2', `${b}%`, `${y}%`, `=${pc(b * y / 1e4)}`], ['3', `${c}%`, `=${z}%`, `=${pc(left)}`], ['Chung', '100%', '', pc(t)]]),
        steps: [
          numQ('left', 'K', 'Đơn trễ của chi nhánh 3 chiếm bao nhiêu trên mọi đơn?', left, '0.3 1.3 2.3 3.3', 'Lấy tổng trừ hai đóng góp đã biết.',
            [`Tổng ${pc(t)}; hai đóng góp ${pc(a * x / 1e4)} và ${pc(b * y / 1e4)}.`, 'Cột “Đóng góp”.', 'Ba đóng góp cộng lại bằng tỷ lệ chung.', `${pc(t)} − ${pc(a * x / 1e4)} − ${pc(b * y / 1e4)} = ${pc(left)}`, 'Phải dương và nhỏ hơn tổng.'],
            { pct: true, wrongs: [['unweighted', t - (x + y) / 100, `Trừ thẳng ${x}% và ${y}%`, 'Phải nhân tỷ trọng trước khi trừ.'], ['partition-gap', t - a * x / 1e4, 'Quên chi nhánh 2', 'Còn một chi nhánh đã báo cáo.']] }),
          numQ('rate', 'K', 'Tỷ lệ giao trễ của riêng chi nhánh 3?', z / 100, '2.1 2.2 2.3', 'Chia cho tỷ trọng của chi nhánh 3.',
            [`Đóng góp ${pc(left)}, tỷ trọng ${c}%.`, 'Hàng của chi nhánh 3.', 'P(trễ | nhóm) = đóng góp / P(nhóm).', `${pc(left)} / ${c}% = ${z}%`, `Thế lại: ${c}% × ${z}% = ${pc(left)}.`, 'Chi nhánh không báo cáo lại là nơi trễ nhiều nhất.'],
            { pct: true, wrongs: [['unweighted', left, 'Dừng ở đóng góp', 'Đó là phần trên mọi đơn, chưa phải trên đơn của chi nhánh 3.'], ['unweighted', 3 * t - (x + y) / 100, 'Coi ba chi nhánh ngang nhau', 'Tỷ trọng khác nhau.']] })
        ]
      };
    }
  },
  {
    id: '1.8-S3-a', level: 'S3', transfer: true, context: 'dây chuyền đóng gói', structure: 'fix-choice', skills: ['rate-vs-share', 'unweighted', 'path-add'],
    sample: { a: 60, b: 30, x: 5, y: 7, z: 15 },
    draw: drawFrom({ a: [55, 60, 65, 70], b: [20, 25, 30], x: [4, 5, 6], y: [5, 6, 7, 8], z: [12, 14, 15, 18] }),
    valid: ({ a, b, x, y, z }) => { const c = 100 - a - b; const g = [a * (x - 2), b * (y - 2), c * (z - 2)]; return c >= 5 && g[0] > g[1] + 20 && g[0] > g[2] + 20 && apart([(a * x + b * y + c * z) / 1e4, (x + y + z) / 300, (a * 2 + b * y + c * z) / 1e4, (a * x + b * y + c * 2) / 1e4], 0.004); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const now = (a * x + b * y + c * z) / 1e4; const one = (a * 2 + b * y + c * z) / 1e4; const three = (a * x + b * y + c * 2) / 1e4;
      return {
        prompt: `${DATA}Ba dây chuyền làm ${a}%, ${b}%, ${c}% sản lượng, tỷ lệ gói hở ${x}%, ${y}%, ${z}%. Có tiền sửa một dây chuyền, sửa xong tỷ lệ của nó còn 2%.`,
        fig: B([['Hiện nay', now, true], ['Sau khi sửa dây chuyền 1', one, true], ['Sau khi sửa dây chuyền 3', three, true]]),
        steps: [
          numQ('now', 'K', 'Tỷ lệ gói hở chung hiện nay?', now, '0', 'Nhân từng dây chuyền rồi cộng.',
            [`Sản lượng ${a}%, ${b}%, ${c}%.`, 'Thanh đầu.', 'Xác suất đầy đủ.', `${a}% × ${x}% + ${b}% × ${y}% + ${c}% × ${z}% = ${pc(now)}`, `Nằm giữa ${x}% và ${z}%.`],
            { pct: true, wrongs: [['unweighted', (x + y + z) / 300, 'Lấy trung bình ba tỷ lệ', 'Sản lượng không bằng nhau.']] }),
          numQ('fix1', 'K', 'Sửa dây chuyền 1 thì tỷ lệ chung còn bao nhiêu?', one, '0 1', `Thay ${x}% bằng 2%.`,
            [`Dây chuyền 1 còn 2%.`, 'Thanh thứ hai.', 'Chỉ một nhánh đổi.', `${a}% × 2% + ${b}% × ${y}% + ${c}% × ${z}% = ${pc(one)}`, `Giảm ${a}% × ${x - 2}% = ${pc(a * (x - 2) / 1e4)}.`],
            { pct: true, wrongs: [['path-add', now - (x - 2) / 100, `Trừ thẳng ${x - 2} điểm`, `Mức giảm phải nhân với ${a}% sản lượng.`], ['unweighted', (2 + y + z) / 300, 'Lấy trung bình ba tỷ lệ mới', 'Sản lượng không bằng nhau.']] }),
          pickQ('act', 'T', 'Chi phí như nhau, nên sửa dây chuyền nào?', [['Dây chuyền 1, vì tỷ lệ chung giảm nhiều nhất', null, 'Đúng: mức giảm nhân với sản lượng.'], [`Dây chuyền 3, vì tỷ lệ hở ${z}% cao nhất`, 'rate-vs-share', `Nó chỉ làm ${c}% sản lượng, tỷ lệ chung còn ${pc(three)}.`], ['Dây chuyền nào cũng vậy, vì đều còn 2%', 'unweighted', 'Mức giảm phụ thuộc sản lượng.']],
            '0 1 2', 'So hai thanh dưới.',
            [`Sửa 1: ${pc(one)}. Sửa 3: ${pc(three)}.`, 'Hai thanh dưới, cùng thang với hiện nay.', 'Lợi ích = sản lượng × mức giảm.', 'Dây chuyền 1 làm nhiều nên cải thiện nhỏ cũng đáng kể.', 'Nếu gói của dây chuyền 3 là thuốc, hậu quả nặng hơn có thể đảo quyết định.', 'Tính cho 10.000 gói.', 'Kết luận dựa vào chi phí bằng nhau và sản lượng giữ nguyên.'])
        ]
      };
    }
  },
  {
    id: '1.8-S3-b', level: 'S3', transfer: true, context: 'truy nguồn khiếu nại', structure: 'bridge-bayes', skills: ['reverse-condition', 'rate-vs-share', 'path-add'],
    sample: { a: 60, b: 25, x: 2, y: 4, z: 10 },
    draw: drawFrom({ a: [50, 55, 60, 65], b: [25, 30], x: [2, 3], y: [4, 5, 6], z: [10, 12, 15, 20] }),
    valid: ({ a, b, x, y, z }) => { const c = 100 - a - b; const t = a * x + b * y + c * z; return c >= 5 && c * z / t < 0.5 && apart([t / 1e4, c * z / 1e4, (x + y + z) / 300], 0.004) && apart([c * z / t, z / 100, c / 100, c * z / 1e4, 1 / 3], 0.02); },
    build: ({ a, b, x, y, z }) => {
      const c = 100 - a - b; const p = [a * x, b * y, c * z].map((v) => v / 1e4); const t = sum(p);
      return {
        prompt: `${DATA}Tổng đài A, B, C nhận ${a}%, ${b}%, ${c}% cuộc gọi. Tỷ lệ bị khiếu nại lần lượt ${x}%, ${y}%, ${z}%. Có một khiếu nại nhưng không ghi tổng đài.`,
        fig: B([['A và khiếu nại', p[0], true], ['B và khiếu nại', p[1], true], ['C và khiếu nại', p[2], true]]),
        steps: [
          numQ('total', 'K', 'Tỷ lệ cuộc gọi bị khiếu nại nói chung?', t, '0 1 2', 'Cộng ba phần.',
            ['Ba tổng đài rời nhau, phủ hết cuộc gọi.', 'Cả ba thanh.', 'Xác suất đầy đủ.', `${p.map((v) => pc(v)).join(' + ')} = ${pc(t)}`, `Nằm giữa ${x}% và ${z}%.`],
            { pct: true, wrongs: [['unweighted', (x + y + z) / 300, 'Lấy trung bình', 'Số cuộc gọi khác nhau.'], ['path-add', p[2], 'Chỉ tính tổng đài C', 'A và B cũng có khiếu nại.']] }),
          numQ('from', 'K', 'Xác suất khiếu nại này đến từ tổng đài C?', p[2] / t, '0 1 2', 'Nhóm đang xét là các khiếu nại.',
            [`Khiếu nại từ C: ${pc(p[2])}; mọi khiếu nại: ${pc(t)}.`, 'Thanh C so với cả ba thanh.', 'P(C | khiếu nại) = P(C và khiếu nại) / P(khiếu nại).', `${pc(p[2])} / ${pc(t)} = ${pc(p[2] / t)}`, `Khác ${z}%, vốn tính trong cuộc gọi của C.`],
            { pct: true, wrongs: [['reverse-condition', z / 100, `Trả lời ${z}%`, `${z}% là P(khiếu nại | C), chiều ngược lại.`], ['path-add', p[2], 'Quên chia', 'Đã biết là khiếu nại, mẫu số phải là mọi khiếu nại.'], ['rate-vs-share', c / 100, `Trả lời ${c}%`, 'Đó là tỷ trọng cuộc gọi, chưa dùng thông tin có khiếu nại.']] }),
          pickQ('act', 'T', 'Quản lý muốn kết luận ngay là lỗi của tổng đài C. Nên trả lời thế nào?', [['Chưa: hơn nửa khả năng đến từ A hoặc B', null, 'Đúng: cần thêm thông tin về cuộc gọi.'], [`Đúng, vì C bị khiếu nại nhiều nhất: ${z}%`, 'reverse-condition', 'Tỷ lệ cao trong C không có nghĩa là đa số khiếu nại từ C.'], ['Đúng, vì C là khả năng lớn nhất nên coi như chắc chắn', 'rate-vs-share', 'Khả năng lớn nhất chưa chắc quá một nửa.']],
            '0 1 2', 'Cộng thanh A và thanh B.',
            [`C: ${pc(p[2] / t)}; A hoặc B: ${pc(1 - p[2] / t)}.`, 'Hai thanh đầu so với thanh cuối.', 'Xác suất ngược cho biết mức tin, không cho kết luận chắc chắn.', 'Kết luận ngay sẽ sai hơn một nửa số lần.', 'Nếu biết thêm cuộc gọi vào giờ chỉ C trực thì kết luận sẽ khác.', 'Hỏi: trong 100 khiếu nại, bao nhiêu từ C?', 'Tra nhật ký cuộc gọi trước khi quy trách nhiệm.'])
        ]
      };
    }
  },
  {
    id: '1.8-S3-c', level: 'S3', transfer: true, context: 'so hai đội hỗ trợ', structure: 'simpson', skills: ['mix-ignored', 'unweighted', 'rate-vs-share'],
    sample: { d: 5, a: 90, b: 60, w: 20, v: 80 },
    draw: drawFrom({ d: [3, 4, 5], a: [85, 88, 90, 92], b: [50, 55, 60], w: [10, 20, 25, 30], v: [70, 75, 80, 90] }),
    valid: ({ d, a, b, w, v }) => { const one = (w * a + (100 - w) * b) / 1e4; const two = (v * (a - d) + (100 - v) * (b - d)) / 1e4; return two > one + 0.05 && apart([one, two, (a + b) / 200, (a + b - 2 * d) / 200], 0.012); },
    build: ({ d, a, b, w, v }) => {
      const one = (w * a + (100 - w) * b) / 1e4; const two = (v * (a - d) + (100 - v) * (b - d)) / 1e4;
      return {
        prompt: `${DATA}Tỷ lệ xử lý xong trong ngày. Đội 1: việc dễ ${a}%, việc khó ${b}%. Đội 2: việc dễ ${a - d}%, việc khó ${b - d}%. Việc dễ chiếm ${w}% ở đội 1 và ${v}% ở đội 2.`,
        fig: T(['', 'Việc dễ', 'Việc khó', 'Phần việc dễ', 'Chung'], [['Đội 1', `${a}%`, `${b}%`, `${w}%`, `=${pc(one)}`], ['Đội 2', `${a - d}%`, `${b - d}%`, `${v}%`, `=${pc(two)}`]]),
        steps: [
          numQ('team1', 'K', 'Tỷ lệ xong trong ngày chung của đội 1?', one, 'r0', 'Nhân theo cơ cấu việc của đội 1.',
            [`Việc dễ ${w}%, việc khó ${100 - w}%.`, 'Hàng “Đội 1”.', 'Xác suất đầy đủ theo loại việc.', `${w}% × ${a}% + ${100 - w}% × ${b}% = ${pc(one)}`, `Gần ${b}% hơn vì đội 1 nhận nhiều việc khó.`],
            { pct: true, wrongs: [['unweighted', (a + b) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai loại việc không bằng nhau.']] }),
          numQ('team2', 'K', 'Tỷ lệ chung của đội 2?', two, 'r1', 'Làm tương tự với cơ cấu của đội 2.',
            [`Việc dễ ${v}%, việc khó ${100 - v}%.`, 'Hàng “Đội 2”.', 'Cùng công thức, trọng số khác.', `${v}% × ${a - d}% + ${100 - v}% × ${b - d}% = ${pc(two)}`, `Gần ${a - d}% hơn.`],
            { pct: true, wrongs: [['unweighted', (a + b - 2 * d) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai loại việc không bằng nhau.'], ['mix-ignored', (w * (a - d) + (100 - w) * (b - d)) / 1e4, 'Dùng cơ cấu của đội 1', 'Đội 2 nhận nhiều việc dễ hơn.']] }),
          pickQ('act', 'T', 'Đội nào làm tốt hơn, theo dữ liệu này?', [['Đội 1, vì tốt hơn ở cả hai loại việc', null, 'Đúng: con số chung bị cơ cấu việc che mất.'], ['Đội 2, vì tỷ lệ chung cao hơn', 'mix-ignored', 'Đội 2 chỉ nhận nhiều việc dễ hơn.'], ['Bằng nhau, vì mỗi đội hơn ở một con số', 'rate-vs-share', 'Khi so cùng loại việc, đội 1 luôn cao hơn.']],
            '0.1 0.2 1.1 1.2 0.3 1.3', 'So trong từng loại việc.',
            [`Việc dễ: ${a}% so với ${a - d}%. Việc khó: ${b}% so với ${b - d}%.`, 'Hai cột đầu, rồi cột “Phần việc dễ”.', 'So công bằng là so trong cùng một nhóm.', `Đội 2 có tỷ lệ chung cao hơn chỉ vì ${v}% việc của họ là việc dễ.`, 'Nếu hai đội nhận cùng cơ cấu việc thì con số chung so được.', 'Tính lại đội 2 với cơ cấu của đội 1.', 'Hai tổng khác cơ cấu thì đừng so thẳng.'])
        ]
      };
    }
  },
  {
    id: '1.8-F-a', level: 'F', context: 'gộp hai lô hàng', structure: 'base-weighted', skills: ['unweighted', 'path-add', 'unsure'],
    sample: { a: 30, b: 10, x: 6, y: 5 },
    draw: drawFrom({ a: span(20, 60, 10), b: span(10, 30, 10), x: span(2, 14), y: span(2, 9) }),
    valid: ({ a, b, x, y }) => a !== b && x < a && y < b && apart([(x + y) / (a + b), (x / a + y / b) / 2, x / a + y / b, x / a, y / b], 0.015),
    build: ({ a, b, x, y }) => ({
      prompt: `${DATA}Lô lớn có ${a} linh kiện, ${x} chiếc lỗi. Lô nhỏ có ${b} linh kiện, ${y} chiếc lỗi. Gộp hai lô lại.`,
      fig: T(['', 'Lỗi', 'Tổng'], [['Lô lớn', x, a], ['Lô nhỏ', y, b]]),
      steps: [numQ('mix', 'K', 'Tỷ lệ linh kiện lỗi sau khi gộp?', (x + y) / (a + b), 'c1 c2', 'Tính lại trên lô đã gộp.',
        [`${x} + ${y} chiếc lỗi, ${a} + ${b} chiếc.`, 'Cộng từng cột.', 'Cộng tử với tử, tổng với tổng.', `${x + y}/${a + b} = ${pc((x + y) / (a + b))}`, 'Nằm giữa hai tỷ lệ riêng.', 'Lô lớn nặng hơn trong kết quả chung.'],
        { pct: true, wrongs: [['unweighted', (x / a + y / b) / 2, 'Lấy trung bình hai tỷ lệ', 'Hai lô không cùng cỡ.'], ['path-add', x / a + y / b, 'Cộng hai tỷ lệ', 'Hai tỷ lệ có mẫu số khác nhau.']] })]
    })
  },
  {
    id: '1.8-F-b', level: 'F', context: 'phần của mỗi nhóm trong tổng', structure: 'base-share', skills: ['reverse-condition', 'unsure', 'rate-vs-share'],
    sample: { a: 18, b: 12, c: 6 },
    draw: drawFrom({ a: span(6, 30), b: span(5, 25), c: span(3, 20) }),
    valid: ({ a, b, c }) => new Set([a, b, c]).size === 3 && apart([c / (a + b + c), c / (a + b), 1 / 3, c / 100], 0.015),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}Thùng thư góp ý có ${a} thư từ khối 10, ${b} thư từ khối 11, ${c} thư từ khối 12.`,
      fig: B([['Khối 10', a], ['Khối 11', b], ['Khối 12', c]]),
      steps: [numQ('share', 'K', 'Rút một lá thư. Xác suất là thư của khối 12?', c / (a + b + c), '0 1 2', 'Chia cho mọi lá thư trong thùng.',
        [`${c} thư khối 12 trong ${a + b + c} thư.`, 'Thanh cuối so với cả ba thanh.', 'Phần của nhóm = số của nhóm / tổng.', `${c}/${a + b + c} = ${pc(c / (a + b + c))}`, 'Ba phần cộng lại 100%.', 'Câu này là “biết là thư góp ý, thuộc khối nào”, không phải “khối 12 có bao nhiêu bạn góp ý”.'],
        { pct: true, wrongs: [['reverse-condition', c / (a + b), 'Chia cho thư hai khối kia', 'Mẫu số gồm cả thư khối 12.'], ['rate-vs-share', 1 / 3, 'Chia đều ba khối', 'Số thư khác nhau.']] })]
    })
  },
  {
    id: '1.8-F-c', level: 'F', context: 'chia ca làm việc', structure: 'base-partition', skills: ['partition-gap', 'unsure', 'unweighted'],
    sample: { a: 45, b: 30 },
    draw: drawFrom({ a: span(25, 60, 5), b: span(15, 35, 5) }),
    valid: ({ a, b }) => a + b < 95 && a !== b && 100 - a - b !== a && 100 - a - b !== b && Math.abs(100 - a - b - 100 / 3) > 1.5,
    build: ({ a, b }) => ({
      prompt: `${DATA}Mỗi nhân viên làm đúng một ca. Ca sáng ${a}%, ca chiều ${b}%, còn lại ca đêm.`,
      fig: B([['Sáng (%)', a], ['Chiều (%)', b], ['Đêm (%)', 100 - a - b, true]]),
      steps: [numQ('rest', 'K', 'Bao nhiêu phần trăm làm ca đêm?', (100 - a - b) / 100, '0 1 2', 'Ba ca phủ hết mọi người.',
        [`Sáng ${a}%, chiều ${b}%.`, 'Thanh cuối bù cho đủ 100.', 'Phân hoạch: rời nhau, cộng đủ 100%.', `100% − ${a}% − ${b}% = ${100 - a - b}%`, 'Cộng lại ba ca.', 'Trước khi dùng xác suất đầy đủ, kiểm các nhóm cộng đủ 100%.'],
        { pct: true, wrongs: [['partition-gap', (100 - a) / 100, 'Quên trừ ca chiều', 'Ca chiều là nhóm riêng.'], ['unweighted', 1 / 3, 'Chia đều ba ca', 'Các ca không bằng nhau.']] })]
    })
  }
];
export default templates;

const TREE = (p, q) => R([['Nhóm 1', p, [['lỗi', '2%', '']]], ['Nhóm 2', q, [['lỗi', '10%', '']]]]);
export const contrasts = {
  unweighted: {
    title: 'Cùng hai tỷ lệ, khác trọng số', cases: [
      { name: 'Hai nhóm bằng nhau', fig: TREE('50%', '50%'), hl: '0 1 0.0 1.0', text: '50% × 2% + 50% × 10% = 6%: đúng bằng trung bình cộng.' },
      { name: 'Nhóm 1 đông hơn', fig: TREE('90%', '10%'), hl: '0 1 0.0 1.0', text: '90% × 2% + 10% × 10% = 2,8%: kéo về phía nhóm đông.' }],
    ask: 'Nhóm nào đông hơn? Kết quả phải nghiêng về nhóm đó.'
  },
  'reverse-condition': {
    title: 'Hai chiều hỏi trên cùng một bảng', cases: [
      { name: 'Trong nhóm 2, bao nhiêu lỗi?', fig: T(['', 'Lỗi', 'Tốt', 'Tổng'], [['Nhóm 1', 18, 882, 900], ['Nhóm 2', 10, 90, 100]]), hl: 'r1', text: '10/100 = 10%.' },
      { name: 'Trong các lỗi, bao nhiêu từ nhóm 2?', fig: T(['', 'Lỗi', 'Tốt', 'Tổng'], [['Nhóm 1', 18, 882, 900], ['Nhóm 2', 10, 90, 100]]), hl: 'c1', text: '10/28 ≈ 35,7%.' }],
    ask: 'Điều đã biết là nhóm hay là lỗi?'
  },
  'partition-gap': {
    title: 'Phân hoạch đúng và sai', cases: [
      { name: 'Chồng nhau', fig: B([['Dùng web (%)', 70], ['Dùng app (%)', 50]]), hl: '0 1', text: 'Tổng 120%: có khách bị tính hai lần.' },
      { name: 'Rời nhau', fig: B([['Chỉ web (%)', 50], ['Cả hai (%)', 20], ['Chỉ app (%)', 30]]), hl: '0 1 2', text: 'Tổng đúng 100%.' }],
    ask: 'Các nhóm cộng lại có đúng 100% không?'
  }
};
contrasts['rate-vs-share'] = contrasts.unweighted;
contrasts['mix-ignored'] = contrasts.unweighted;
contrasts['path-add'] = contrasts.unweighted;
contrasts.default = contrasts.unweighted;
