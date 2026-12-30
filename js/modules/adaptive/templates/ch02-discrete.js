/** Bài 2.2 · PMF và CDF rời rạc. 9 mẫu S và 3 bài nền. Xác suất khai báo bằng phần trăm nguyên. */
import { T, B, C } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc } from './steps.js';

export const errors = {
  'pmf-vs-cdf': { dim: 'C', label: 'Nhầm P(X = k) với P(X ≤ k)' },
  'strict-bound': { dim: 'K', label: 'Nhầm dấu ≥ với >, hoặc ≤ với <' },
  'tail-flip': { dim: 'C', label: 'Lấy nhầm đuôi trái, đuôi phải', root: 'pmf-vs-cdf' },
  'sum-check': { dim: 'K', label: 'Không dùng điều kiện tổng xác suất bằng 1' },
  'equal-steps': { dim: 'K', label: 'Coi mọi giá trị đồng khả năng' },
  'small-sample': { dim: 'T', label: 'Coi điều chưa gặp trong mẫu nhỏ là không thể' }
};
const DATA = 'Dữ liệu giả lập. ';
const sum = (list) => list.reduce((s, v) => s + v, 0);
const upto = (p, k) => sum(p.slice(0, k + 1));
/** Tham số p0, p1, … rút riêng; giá trị cuối bù cho đủ 100. */
const pmf = (q) => { const p = [q.a, q.b, q.c]; return [...p, 100 - sum(p)]; };
const bars = (p, hide = []) => B(p.map((v, k) => [`X = ${k}`, v / 100, hide.includes(k)]));
const list = (p, name = 'X') => p.map((v, k) => `P(${name} = ${k}) = ${v}%`).join('; ');
const keys = (from, to) => span(from, to).join(' ');
const gap = (values) => apart(values.map((v) => v / 100), 0.012);

const templates = [
  {
    id: '2.2-S1-a', level: 'S1', context: 'số lần gọi lại', structure: 'read-both', skills: ['pmf-vs-cdf', 'strict-bound', 'tail-flip'],
    sample: { a: 45, b: 30, c: 18 },
    draw: drawFrom({ a: span(30, 55, 5), b: span(18, 34, 2), c: span(9, 24, 3) }),
    valid: (q) => { const p = pmf(q); return p[3] >= 4 && new Set(p).size === 4 && gap([upto(p, 1), p[1], p[0], 100 - upto(p, 1), 100 - p[0]]); },
    build: (q) => {
      const p = pmf(q); const f1 = upto(p, 1);
      return {
        prompt: `${DATA}X là số lần phải gọi lại khách. ${list(p)}.`,
        fig: bars(p),
        steps: [
          numQ('cdf', 'K', 'F(1) = P(X ≤ 1) bằng bao nhiêu?', f1 / 100, '0 1', '“Nhiều nhất một lần” gồm những giá trị nào?',
            [`P(X = 0) = ${p[0]}%, P(X = 1) = ${p[1]}%.`, 'Hai cột đầu.', 'F(k) cộng mọi cột tới k.', `${p[0]}% + ${p[1]}% = ${f1}%`, 'F không bao giờ giảm khi k tăng.'],
            { pct: true, wrongs: [['pmf-vs-cdf', p[1] / 100, 'Chỉ lấy cột X = 1', 'F(1) còn gồm X = 0.'], ['strict-bound', p[0] / 100, 'Chỉ lấy X < 1', 'Dấu ≤ gồm cả X = 1.']] }),
          numQ('tail', 'K', 'P(X ≥ 1) bằng bao nhiêu?', (100 - p[0]) / 100, '1 2 3', 'Đối của “không phải gọi lại”.',
            [`P(X = 0) = ${p[0]}%.`, 'Mọi cột trừ cột đầu.', 'P(X ≥ 1) = 1 − P(X = 0).', `100% − ${p[0]}% = ${100 - p[0]}%`, `Cộng ba cột: ${p[1]} + ${p[2]} + ${p[3]}.`, 'Cứ 100 khách thì từng ấy khách phải gọi lại ít nhất một lần.'],
            { pct: true, wrongs: [['strict-bound', (100 - f1) / 100, 'Tính 1 − F(1)', 'Đó là P(X > 1), bỏ mất X = 1.'], ['tail-flip', f1 / 100, 'Lấy F(1)', 'F(1) là đuôi bên trái.'], ['pmf-vs-cdf', p[1] / 100, 'Chỉ lấy X = 1', '“Ít nhất một” gồm cả 2 và 3.']] })
        ]
      };
    }
  },
  {
    id: '2.2-S1-b', level: 'S1', context: 'số sách mượn', structure: 'normalize', skills: ['sum-check', 'equal-steps', 'pmf-vs-cdf'],
    sample: { a: 4, b: 3, c: 2, d: 1 },
    draw: drawThen({ s: [10, 20, 25], a: span(2, 9), b: span(2, 9), c: span(1, 8) }, ({ s, ...w }) => ({ ...w, d: s - w.a - w.b - w.c })),
    valid: ({ a, b, c, d }) => { const s = a + b + c + d; return d >= 1 && new Set([a, b, c, d]).size >= 3 && apart([(c + d) / s, c / s, (b + c + d) / s, (a + b + c) / s, 0.5], 0.015); },
    build: ({ a, b, c, d }) => {
      const s = a + b + c + d; const w = [a, b, c, d];
      return {
        prompt: `${DATA}X là số sách một bạn mượn, P(X = k) tỷ lệ với trọng số: k = 0, 1, 2, 3 có trọng số ${w.join(', ')}. Viết P(X = k) = c × trọng số.`,
        fig: T(['k', 'Trọng số', 'P(X = k)'], w.map((v, k) => [String(k), v, `=${pc(v / s)}`])),
        steps: [
          numQ('c', 'K', 'Hằng số c bằng bao nhiêu?', 1 / s, 'c1', 'Mọi xác suất cộng lại bằng 1.',
            [`Trọng số ${w.join(', ')}.`, 'Cột “Trọng số”.', 'Σ P(X = k) = 1 nên c = 1 / tổng trọng số.', `c = 1/(${w.join(' + ')}) = 1/${s} = ${String(1 / s).replace('.', ',')}`, `${s} × c = 1.`],
            { tol: 0.0005, wrongs: [['equal-steps', 0.25, 'Chia đều cho bốn giá trị', 'Trọng số khác nhau.'], ['sum-check', s, 'Lấy tổng trọng số', 'c là nghịch đảo của tổng.']] }),
          numQ('tail', 'K', 'P(X ≥ 2) bằng bao nhiêu?', (c + d) / s, '2.2 3.2', 'Cộng hai hàng cuối.',
            [`Trọng số của 2 và 3 là ${c} và ${d}.`, 'Hai ô cuối của cột xác suất.', 'Cộng xác suất các giá trị thỏa điều kiện.', `(${c} + ${d})/${s} = ${pc((c + d) / s)}`, 'Bù với P(X ≤ 1).', 'Có chuẩn hóa rồi mới được cộng xác suất.'],
            { pct: true, wrongs: [['pmf-vs-cdf', c / s, 'Chỉ lấy X = 2', '“Từ 2 trở lên” gồm cả 3.'], ['tail-flip', (a + b + c) / s, 'Lấy P(X ≤ 2)', 'Đó là đuôi bên trái.'], ['equal-steps', 0.5, 'Lấy 2 trên 4 giá trị', 'Bốn giá trị không đồng khả năng.']] })
        ]
      };
    }
  },
  {
    id: '2.2-S1-c', level: 'S1', context: 'số thư mỗi giờ', structure: 'from-cdf', skills: ['pmf-vs-cdf', 'strict-bound', 'tail-flip'],
    sample: { a: 25, b: 35, c: 24 },
    draw: drawFrom({ a: span(15, 40, 5), b: span(20, 40, 4), c: span(12, 27, 3) }),
    valid: (q) => { const p = pmf(q); return p[3] >= 5 && gap([p[2], upto(p, 2), upto(p, 1), p[2] + p[3], 100 - upto(p, 2)]) && gap([p[2] + p[3], p[1] + p[2] + p[3], p[3], p[2]]); },
    build: (q) => {
      const p = pmf(q); const F = p.map((_, k) => upto(p, k));
      return {
        prompt: `${DATA}X là số thư đến trong một giờ, nhiều nhất 3 thư. Chỉ có bảng CDF: F(0) = ${F[0]}%, F(1) = ${F[1]}%, F(2) = ${F[2]}%, F(3) = 100%.`,
        fig: T(['k', 'F(k)', 'Bước nhảy P(X = k)'], F.map((v, k) => [String(k), `${v}%`, `=${p[k]}%`])),
        steps: [
          numQ('jump', 'K', 'P(X = 2) bằng bao nhiêu?', p[2] / 100, '1.1 2.1 2.2', 'CDF nhảy lên bao nhiêu tại 2?',
            [`F(2) = ${F[2]}%, F(1) = ${F[1]}%.`, 'Hai hàng k = 1 và k = 2.', 'P(X = k) = F(k) − F(k − 1).', `${F[2]}% − ${F[1]}% = ${p[2]}%`, 'Bước nhảy không bao giờ âm.'],
            { pct: true, wrongs: [['pmf-vs-cdf', F[2] / 100, 'Lấy F(2)', 'F(2) còn gồm 0 và 1.'], ['tail-flip', (100 - F[2]) / 100, 'Lấy 1 − F(2)', 'Đó là P(X > 2).']] }),
          numQ('range', 'K', 'P(1 < X ≤ 3) bằng bao nhiêu?', (p[2] + p[3]) / 100, '1.1 3.1 2.2 3.2', 'Giá trị 1 có được tính không?',
            [`F(3) = 100%, F(1) = ${F[1]}%.`, 'Hai bước nhảy cuối.', 'P(a < X ≤ b) = F(b) − F(a).', `100% − ${F[1]}% = ${p[2] + p[3]}%`, `Cộng P(X = 2) và P(X = 3): ${p[2]} + ${p[3]}.`, 'Đầu mở bên trái khớp đúng với phép trừ F(b) − F(a).'],
            { pct: true, wrongs: [['strict-bound', (p[1] + p[2] + p[3]) / 100, 'Tính cả X = 1', 'Dấu < loại giá trị 1.'], ['strict-bound', p[2] / 100, 'Bỏ X = 3', 'Dấu ≤ giữ giá trị 3.']] })
        ]
      };
    }
  },
  {
    id: '2.2-S2-a', level: 'S2', context: 'số lỗi mỗi lần chạy thử', structure: 'threshold', skills: ['pmf-vs-cdf', 'tail-flip', 'strict-bound'],
    sample: { a: 45, b: 25, c: 17, g: 85 },
    draw: drawFrom({ a: span(35, 55, 5), b: span(18, 30, 3), c: span(10, 20, 2), g: [80, 85, 90] }),
    valid: (q) => { const p = pmf(q); return p[3] >= 4 && upto(p, 1) < q.g - 1 && upto(p, 2) > q.g && gap([upto(p, 2), p[2], 100 - upto(p, 2), upto(p, 1), q.g, p[2] + p[3]]); },
    build: (q) => {
      const p = pmf(q); const F = p.map((_, k) => upto(p, k));
      return {
        prompt: `${DATA}X là số lỗi gặp trong một lần chạy bộ kiểm thử. ${list(p)}. Đội muốn chọn mức “chấp nhận tối đa k lỗi” nhỏ nhất sao cho ít nhất ${q.g}% lần chạy qua được.`,
        fig: T(['k', 'P(X = k)', 'F(k)'], p.map((v, k) => [String(k), `${v}%`, `=${F[k]}%`])),
        steps: [
          numQ('f2', 'K', 'Nếu chấp nhận tối đa 2 lỗi, bao nhiêu phần trăm lần chạy qua?', F[2] / 100, '0.1 1.1 2.1 2.2', 'Cộng dồn tới 2.',
            [`${p[0]}%, ${p[1]}%, ${p[2]}%.`, 'Ba hàng đầu.', 'F(2) = P(X ≤ 2).', `${p[0]}% + ${p[1]}% + ${p[2]}% = ${F[2]}%`, `Bằng 100% − ${p[3]}%.`],
            { pct: true, wrongs: [['pmf-vs-cdf', p[2] / 100, 'Lấy P(X = 2)', 'Lần chạy có 0 hay 1 lỗi cũng qua.'], ['tail-flip', p[3] / 100, 'Lấy phần vượt 2 lỗi', 'Đó là phần không qua.'], ['strict-bound', F[1] / 100, 'Dừng ở 1 lỗi', 'Mức “tối đa 2” gồm cả 2 lỗi.']] }),
          numQ('k', 'C', 'Mức k nhỏ nhất đạt yêu cầu là bao nhiêu?', 2, '1.2 2.2', `Tìm chỗ F(k) lần đầu chạm ${q.g}%.`,
            [`F(1) = ${F[1]}%, F(2) = ${F[2]}%.`, 'Cột F(k), so hai hàng liền nhau.', 'Lấy k nhỏ nhất có F(k) ≥ mục tiêu.', `${F[1]}% < ${q.g}% ≤ ${F[2]}% nên k = 2`, 'Lùi một bậc thì không đạt.', 'Ngưỡng luôn chọn bằng CDF, không bằng cột cao nhất.'],
            { unit: 'lỗi', wrongs: [['pmf-vs-cdf', 0, 'Chọn giá trị hay gặp nhất', `Chỉ ${p[0]}% lần chạy không có lỗi.`], ['strict-bound', 3, 'Chọn mức chắc chắn đạt', 'k = 2 đã đủ, đề cần mức nhỏ nhất.'], ['strict-bound', 1, `Dừng ở ${F[1]}%`, `Chưa tới ${q.g}%.`]] })
        ]
      };
    }
  },
  {
    id: '2.2-S2-b', level: 'S2', context: 'số mặt sấp', structure: 'count-to-pmf', skills: ['equal-steps', 'strict-bound', 'pmf-vs-cdf'],
    sample: { n: 4, k: 2 },
    draw: drawFrom({ n: [3, 4, 5, 6], k: [1, 2, 3, 4] }),
    valid: ({ n, k }) => { const r = row(n); return k < n && apart([r[k] / 2 ** n, 1 / (n + 1), k / n, upto(r, k) / 2 ** n, 1 / 2 ** n], 0.012); },
    build: ({ n, k }) => {
      const r = row(n); const all = 2 ** n;
      return {
        prompt: `Tung ${n} đồng xu cân đối. X là số mặt sấp.`,
        fig: T(['Số mặt sấp', 'Số dãy', 'P(X = k)'], r.map((v, i) => [String(i), v, `=${pc(v / all)}`])),
        steps: [
          numQ('pmf', 'K', `P(X = ${k}) bằng bao nhiêu?`, r[k] / all, `${k}.0 ${k}.1 ${k}.2`, 'Mọi dãy sấp ngửa đồng khả năng, còn số mặt sấp thì không.',
            [`Có ${all} dãy, ${r[k]} dãy có ${k} mặt sấp.`, `Hàng ${k}.`, 'Gộp các dãy có cùng số mặt sấp.', `${r[k]}/${all} = ${pc(r[k] / all)}`, 'Cả cột cộng lại 100%.'],
            { pct: true, wrongs: [['equal-steps', 1 / (n + 1), `Chia đều cho ${n + 1} giá trị`, 'Các giá trị của X không đồng khả năng.'], ['pmf-vs-cdf', upto(r, k) / all, `Lấy P(X ≤ ${k})`, `Chỉ tính đúng ${k} mặt sấp.`], ['equal-steps', 1 / all, 'Chỉ tính một dãy', `Có ${r[k]} dãy cho ${k} mặt sấp.`]] }),
          numQ('least', 'K', 'P(X ≥ 1) bằng bao nhiêu?', 1 - 1 / all, span(1, n).map((i) => `${i}.2`).join(' '), 'Chỉ một dãy không có mặt sấp nào.',
            [`Một dãy toàn ngửa trong ${all} dãy.`, 'Mọi hàng trừ hàng 0.', 'P(X ≥ 1) = 1 − P(X = 0).', `1 − 1/${all} = ${pc(1 - 1 / all)}`, 'Rất gần 100%.', 'Từ phép thử tới bảng PMF: đếm, gộp, chia.'],
            { pct: true, wrongs: [['strict-bound', 1 - (1 + n) / all, 'Tính P(X > 1)', 'X = 1 cũng được tính.'], ['equal-steps', n / (n + 1), 'Chia đều các giá trị', 'Giá trị 0 hiếm hơn nhiều.']] })
        ]
      };
    }
  },
  {
    id: '2.2-S2-c', level: 'S2', context: 'khách vào quầy', structure: 'endpoints', skills: ['strict-bound', 'pmf-vs-cdf', 'tail-flip'],
    sample: { a: 10, b: 20, c: 30, d: 25 },
    draw: drawFrom({ a: span(5, 20), b: span(12, 28), c: span(18, 36), d: span(12, 28) }),
    valid: ({ a, b, c, d }) => { const e = 100 - a - b - c - d; return e >= 5 && new Set([a, b, c, d, e]).size === 5 && gap([b + c + d, c + d, b + c, c, a + b + c + d]); },
    build: ({ a, b, c, d }) => {
      const p = [a, b, c, d, 100 - a - b - c - d];
      return {
        prompt: `${DATA}X là số khách vào quầy trong một phút. ${list(p)}.`,
        fig: bars(p),
        steps: [
          numQ('closed', 'K', 'P(1 ≤ X ≤ 3) bằng bao nhiêu?', (b + c + d) / 100, keys(1, 3), 'Cả hai đầu đều có dấu bằng.',
            ['Các giá trị 1, 2, 3.', 'Ba cột giữa.', 'Liệt kê giá trị rồi cộng.', `${b}% + ${c}% + ${d}% = ${b + c + d}%`, `Bằng F(3) − F(0).`],
            { pct: true, wrongs: [['strict-bound', (c + d) / 100, 'Bỏ X = 1', 'Dấu ≤ giữ lại 1. F(3) − F(1) làm mất nó.'], ['strict-bound', c / 100, 'Bỏ cả hai đầu', 'Cả hai đầu đều được tính.']] }),
          numQ('open', 'K', 'P(1 < X ≤ 3) bằng bao nhiêu?', (c + d) / 100, keys(2, 3), 'Bên trái giờ là dấu <.',
            ['Các giá trị 2, 3.', 'Hai cột.', 'Đầu mở thì bỏ giá trị đó.', `${c}% + ${d}% = ${c + d}%`, `Ít hơn P(1 ≤ X ≤ 3) đúng P(X = 1) = ${b}%.`],
            { pct: true, wrongs: [['strict-bound', (b + c + d) / 100, 'Vẫn tính X = 1', 'Dấu < loại nó.'], ['strict-bound', c / 100, 'Bỏ luôn X = 3', 'Dấu ≤ giữ lại 3.']] }),
          pickQ('why', 'C', 'Vì sao phải để ý dấu bằng ở đây?', [['Vì mỗi giá trị có xác suất riêng khác 0', null, 'Đúng: thêm hay bớt một cột là đổi đáp số.'], ['Vì F(k) giảm khi k tăng', 'tail-flip', 'F không bao giờ giảm.'], ['Vì X có thể nhận giá trị 1,5', 'pmf-vs-cdf', 'Số khách là số nguyên.']],
            '1', 'Bỏ một cột thì đáp số đổi bao nhiêu?',
            [`P(X = 1) = ${b}%.`, 'Cột X = 1.', 'Biến rời rạc có xác suất dồn tại từng điểm.', `Hai đáp số chênh nhau đúng ${b}%.`, 'Với biến liên tục như thời gian, một điểm có xác suất 0 nên dấu bằng không đổi gì.', 'Viết ra danh sách giá trị trước khi cộng.', 'Cách an toàn nhất: liệt kê giá trị, đừng nhớ công thức.'])
        ]
      };
    }
  },
  {
    id: '2.2-S3-a', level: 'S3', transfer: true, context: 'yêu cầu rớt trong ca trực', structure: 'sample-tail', skills: ['small-sample', 'tail-flip', 'strict-bound'],
    sample: { a: 24, b: 9, c: 5 },
    draw: drawFrom({ a: span(18, 28), b: span(6, 14), c: span(2, 8) }),
    valid: ({ a, b, c }) => { const n = 40; const d = n - a - b - c; return d >= 1 && d <= 5 && c !== d && apart([(c + d) / n, d / n, c / n, (a + b) / n, (b + c + d) / n], 0.012); },
    build: ({ a, b, c }) => {
      const n = 40; const d = n - a - b - c;
      return {
        prompt: `${DATA}Ghi ${n} ca trực: ${a} ca không rớt yêu cầu nào, ${b} ca rớt 1, ${c} ca rớt 2, ${d} ca rớt 3. Chưa ca nào rớt từ 4 trở lên.`,
        fig: C([['Rớt 0', a, 'a'], ['Rớt 1', b, 'c'], ['Rớt 2', c, 'b'], ['Rớt 3', d, 'd']], 'ca'),
        steps: [
          numQ('two', 'K', 'Theo nhật ký, tỷ lệ ca rớt từ 2 yêu cầu trở lên?', (c + d) / n, '2 3', 'Gồm cả ca rớt 2 và ca rớt 3.',
            [`${c} ca rớt 2, ${d} ca rớt 3.`, 'Hai nhóm ô cuối.', 'Cộng các giá trị thỏa X ≥ 2.', `(${c} + ${d})/${n} = ${pc((c + d) / n)}`, 'Bù với tỷ lệ rớt 0 hoặc 1.'],
            { pct: true, wrongs: [['strict-bound', d / n, 'Chỉ tính X > 2', '“Từ 2 trở lên” gồm cả 2.'], ['tail-flip', (a + b) / n, 'Tính X < 2', 'Lấy nhầm đuôi.'], ['pmf-vs-cdf', c / n, 'Chỉ tính X = 2', 'Còn ca rớt 3.']] }),
          pickQ('zero', 'C', 'Nhật ký cho P(X ≥ 4) = 0/40. Con số 0 này nghĩa là gì?', [['Chưa gặp trong 40 ca, không phải không thể', null, 'Đúng: mẫu nhỏ hay bỏ sót chuyện hiếm.'], ['Không bao giờ rớt từ 4 yêu cầu', 'small-sample', 'Ngày mai vẫn có thể gặp lần đầu.'], ['Bảng ghi sai, vì xác suất phải lớn hơn 0', 'sum-check', 'Tỷ lệ mẫu bằng 0 là bình thường.']],
            '3', 'Một chuyện xảy ra 1 lần trong 100 ca dễ bị bỏ sót không?',
            ['40 ca, 0 ca rớt từ 4.', 'Không có ô nào cho giá trị 4.', 'Tỷ lệ mẫu ước lượng xác suất, với sai số.', 'Nếu xác suất thật là 1%, khả năng không gặp trong 40 ca vẫn khoảng 67%.', 'Nếu ghi 40.000 ca mà vẫn không gặp, ta mới tin nó cực hiếm.', 'Tính 0,99 lũy thừa 40.']),
          pickQ('act', 'T', 'Đội viết quy trình chỉ cho tối đa 3 yêu cầu rớt. Nên bổ sung gì?', [['Thêm bước xử lý khi rớt từ 4 trở lên', null, 'Đúng: chuẩn bị cho đuôi chưa quan sát được.'], ['Không cần, vì xác suất bằng 0', 'small-sample', 'Số 0 đến từ mẫu nhỏ.'], ['Bỏ luôn mức 3, vì cũng hiếm', 'tail-flip', `Mức 3 đã xảy ra ${d} lần.`]],
            '2 3', 'Quy trình im lặng khi gặp chuyện lạ thì sao?',
            [`Đã gặp ${d} ca rớt 3.`, 'Hai nhóm cuối cho thấy đuôi chưa tắt.', 'PMF từ mẫu nhỏ thường thiếu đuôi.', 'Chi phí viết thêm một bước rất nhỏ so với lúng túng khi sự cố xảy ra.', 'Nếu hệ thống chặn cứng ở 3 yêu cầu thì mức 4 không thể xảy ra.', 'Hỏi: có lý do kỹ thuật nào chặn mức 4 không?', 'Ghi rõ PMF này dựng từ 40 ca.'])
        ]
      };
    }
  },
  {
    id: '2.2-S3-b', level: 'S3', transfer: true, context: 'chuẩn bị máy dự phòng', structure: 'stock-cost', skills: ['tail-flip', 'strict-bound', 'pmf-vs-cdf'],
    sample: { a: 50, b: 28, c: 14, s: 100, h: 5 },
    draw: drawFrom({ a: span(40, 60, 5), b: span(20, 30, 2), c: span(9, 18, 3), s: [80, 100, 120], h: [4, 5, 6] }),
    valid: ({ s, h, ...q }) => { const p = pmf(q); const t1 = p[2] + p[3]; return p[3] >= 4 && s * p[2] / 100 > h * 1.3 && s * p[3] / 100 > h * 1.3 && ![h, 2 * h, 3 * h].includes(s * p[2] / 100) && gap([t1, p[1], p[1] + t1, p[0] + p[1], p[3], p[2]]); },
    build: ({ s, h, ...q }) => {
      const p = pmf(q); const t1 = p[2] + p[3];
      return {
        prompt: `${DATA}X là số máy hỏng trong ngày. ${list(p)}. Nếu số máy hỏng nhiều hơn số máy dự phòng thì hôm đó mất ${s} triệu. Giữ một máy dự phòng tốn ${h} triệu mỗi ngày.`,
        fig: T(['Số dự phòng', 'P(thiếu máy)', 'Mất kỳ vọng (triệu)', 'Phí giữ (triệu)'], [['1', `=${t1}%`, `=${s * t1 / 100}`.replace('.', ','), h], ['2', `=${p[3]}%`, `=${s * p[3] / 100}`.replace('.', ','), 2 * h], ['3', '0%', 0, 3 * h]]),
        steps: [
          numQ('short1', 'K', 'Có 1 máy dự phòng. Xác suất bị thiếu?', t1 / 100, '0.1', 'Thiếu khi hỏng nhiều hơn 1 máy.',
            [`P(X = 2) = ${p[2]}%, P(X = 3) = ${p[3]}%.`, 'Ô “P(thiếu máy)” của hàng 1.', 'P(X > 1) = 1 − F(1).', `${p[2]}% + ${p[3]}% = ${t1}%`, `Bằng 100% − ${p[0] + p[1]}%.`],
            { pct: true, wrongs: [['strict-bound', (p[1] + t1) / 100, 'Tính P(X ≥ 1)', 'Hỏng đúng 1 máy thì vẫn đủ.'], ['tail-flip', (p[0] + p[1]) / 100, 'Lấy F(1)', 'Đó là xác suất đủ máy.'], ['pmf-vs-cdf', p[2] / 100, 'Chỉ tính X = 2', 'Hỏng 3 máy cũng thiếu.']] }),
          numQ('gain', 'K', 'Thêm máy dự phòng thứ hai thì giảm được bao nhiêu triệu mất kỳ vọng mỗi ngày?', s * p[2] / 100, '0.1 1.1 0.2 1.2', 'Xác suất thiếu giảm bao nhiêu?',
            [`Xác suất thiếu từ ${t1}% còn ${p[3]}%.`, 'Hai hàng đầu.', 'Mất kỳ vọng = số tiền mất × xác suất thiếu.', `${s} × (${t1}% − ${p[3]}%) = ${String(s * p[2] / 100).replace('.', ',')}`, `Đúng bằng ${s} × P(X = 2).`],
            { unit: 'triệu', wrongs: [['tail-flip', s * t1 / 100, 'Lấy toàn bộ mất kỳ vọng ở mức 1', 'Mức 2 vẫn còn thiếu khi hỏng 3 máy.'], ['strict-bound', s * p[3] / 100, 'Lấy phần còn thiếu ở mức 2', 'Đó là phần chưa giảm được.']] }),
          pickQ('act', 'T', 'Theo cách tính này, nên giữ mấy máy dự phòng?', [['3 máy, vì mỗi máy thêm đều lợi hơn phí giữ', null, `Đúng: máy thứ ba giảm ${String(s * p[3] / 100).replace('.', ',')} triệu, tốn ${h} triệu.`], ['1 máy, vì đa số ngày không hỏng quá 1 máy', 'pmf-vs-cdf', 'Phải so phần giảm mất mát với phí giữ.'], ['2 máy, vì hỏng 3 máy quá hiếm', 'small-sample', `Hiếm nhưng mất ${s} triệu mỗi lần.`]],
            'c2 c3', 'So từng máy thêm: lợi bao nhiêu, tốn bao nhiêu?',
            [`Máy 2 lợi ${String(s * p[2] / 100).replace('.', ',')}, máy 3 lợi ${String(s * p[3] / 100).replace('.', ',')}; phí ${h}.`, 'Hai cột cuối.', 'Thêm khi lợi ích thêm lớn hơn chi phí thêm.', 'Cả hai lần thêm đều có lợi.', `Nếu phí giữ là ${Math.ceil(s * p[3] / 100) + 2} triệu thì chỉ nên giữ 2 máy.`, 'Cộng mất kỳ vọng với phí giữ ở mỗi hàng.', 'Kết luận dựa vào PMF đúng và mức mất như nhau mỗi lần thiếu.'])
        ]
      };
    }
  },
  {
    id: '2.2-S3-c', level: 'S3', transfer: true, context: 'so hai nhà giao hàng', structure: 'compare-tails', skills: ['pmf-vs-cdf', 'tail-flip', 'small-sample'],
    sample: { a: 60, b: 10, c: 12, d: 50, e: 38, f: 9 },
    draw: drawFrom({ a: span(56, 70, 2), b: span(6, 14, 2), c: span(8, 14, 2), d: span(44, 54, 2), e: span(30, 42, 2), f: span(6, 12, 2) }),
    valid: ({ a, b, c, d, e, f }) => { const g = 100 - a - b - c; const h = 100 - d - e - f; return g >= 10 && h >= 1 && h <= 5 && c + g >= f + h + 9 && gap([c + g, c, g, a + b, b + c + g]) && gap([f + h, f, h, d + e, e + f + h]); },
    build: ({ a, b, c, d, e, f }) => {
      const p = [a, b, c, 100 - a - b - c]; const r = [d, e, f, 100 - d - e - f];
      return {
        prompt: `${DATA}Số ngày giao trễ. Hãng 1: ${list(p)}. Hãng 2: ${list(r, 'Y')}. Trễ từ 2 ngày trở lên là hỏng kế hoạch.`,
        fig: T(['Số ngày trễ', 'Hãng 1', 'Hãng 2'], [...span(0, 3).map((k) => [String(k), `${p[k]}%`, `${r[k]}%`]), ['Từ 2 trở lên', `=${p[2] + p[3]}%`, `=${r[2] + r[3]}%`]]),
        steps: [
          numQ('one', 'K', 'Hãng 1: xác suất hỏng kế hoạch?', (p[2] + p[3]) / 100, '2.1 3.1 4.1', 'Cộng đuôi từ 2.',
            [`${p[2]}% và ${p[3]}%.`, 'Cột “Hãng 1”, hai hàng dưới.', 'P(X ≥ 2) = P(X = 2) + P(X = 3).', `${p[2]}% + ${p[3]}% = ${p[2] + p[3]}%`, `Bằng 100% − ${p[0] + p[1]}%.`],
            { pct: true, wrongs: [['strict-bound', p[3] / 100, 'Chỉ tính X > 2', 'Trễ đúng 2 ngày cũng hỏng kế hoạch.'], ['pmf-vs-cdf', p[2] / 100, 'Chỉ tính X = 2', 'Còn trễ 3 ngày.'], ['tail-flip', (p[0] + p[1]) / 100, 'Lấy P(X ≤ 1)', 'Đó là phần ổn.']] }),
          numQ('two', 'K', 'Hãng 2: xác suất hỏng kế hoạch?', (r[2] + r[3]) / 100, '2.2 3.2 4.2', 'Làm tương tự.',
            [`${r[2]}% và ${r[3]}%.`, 'Cột “Hãng 2”, hai hàng dưới.', 'Cùng cách tính.', `${r[2]}% + ${r[3]}% = ${r[2] + r[3]}%`, 'So với hãng 1.'],
            { pct: true, wrongs: [['strict-bound', r[3] / 100, 'Chỉ tính Y > 2', 'Trễ đúng 2 ngày cũng hỏng kế hoạch.'], ['tail-flip', (r[0] + r[1]) / 100, 'Lấy P(Y ≤ 1)', 'Đó là phần ổn.']] }),
          pickQ('act', 'T', 'Bạn chọn hãng nào cho chuyến hàng gấp?', [['Hãng 2, vì ít khi trễ từ 2 ngày', null, 'Đúng: chọn theo điều làm hỏng kế hoạch.'], ['Hãng 1, vì hay đúng hẹn hơn', 'pmf-vs-cdf', `Đúng hẹn ${p[0]}% so với ${r[0]}%, nhưng khi trễ thì trễ nặng.`], ['Như nhau, vì trễ nhiều nhất đều 3 ngày', 'equal-steps', 'Cùng giá trị lớn nhất nhưng xác suất khác nhau.']],
            '4.1 4.2', 'Điều gì làm bạn thiệt hại?',
            [`${p[2] + p[3]}% so với ${r[2] + r[3]}%.`, 'Hàng cuối.', 'So phần đuôi ứng với thiệt hại.', `Hãng 1 đúng hẹn nhiều hơn nhưng đuôi nặng hơn.`, 'Nếu trễ 1 ngày cũng hỏng kế hoạch thì hãng 1 lại tốt hơn.', 'Viết rõ ngưỡng thiệt hại trước khi so.', 'Hai phân phối so bằng cả hình dạng, không bằng một cột.'])
        ]
      };
    }
  },
  {
    id: '2.2-F-a', level: 'F', context: 'số lần thức giấc', structure: 'base-missing', skills: ['sum-check', 'equal-steps', 'unsure'],
    sample: { a: 45, b: 30, c: 15 },
    draw: drawFrom({ a: span(30, 55, 5), b: span(15, 35, 5), c: span(5, 20, 5) }),
    valid: (q) => { const p = pmf(q); return p[3] >= 5 && p[3] !== 25 && new Set(p).size === 4; },
    build: (q) => {
      const p = pmf(q);
      return {
        prompt: `${DATA}Số lần thức giấc trong đêm là 0, 1, 2 hoặc 3, với xác suất ${p[0]}%, ${p[1]}%, ${p[2]}% và một số bị nhòe.`,
        fig: bars(p, [3]),
        steps: [numQ('last', 'K', 'Xác suất bị nhòe là bao nhiêu?', p[3] / 100, '0 1 2 3', 'Bốn cột cộng lại đủ 100%.',
          [`Ba số đầu: ${p[0]}%, ${p[1]}%, ${p[2]}%.`, 'Cột cuối bù cho đủ.', 'Σ P(X = k) = 1.', `100% − ${p[0] + p[1] + p[2]}% = ${p[3]}%`, 'Cộng lại cả bốn cột.', 'Bảng nào không cộng đủ 100% thì chưa phải PMF.'],
          { pct: true, wrongs: [['equal-steps', 0.25, 'Chia đều bốn giá trị', 'Các cột khác nhau.'], ['sum-check', (p[0] + p[1] + p[2]) / 100, 'Lấy tổng ba số', 'Cần phần còn thiếu.']] })]
      };
    }
  },
  {
    id: '2.2-F-b', level: 'F', context: 'cộng dồn điểm danh', structure: 'base-cumulative', skills: ['pmf-vs-cdf', 'strict-bound', 'unsure'],
    sample: { a: 12, b: 9, c: 6, d: 3 },
    draw: drawFrom({ a: span(8, 18), b: span(6, 14), c: span(4, 12), d: span(2, 9) }),
    valid: ({ a, b, c, d }) => new Set([a, b, c, d]).size === 4 && apart([a + b + c, c, a + b, c + d, a + b + c + d], 0.5),
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Số buổi vắng của học sinh: ${a} bạn vắng 0 buổi, ${b} bạn vắng 1, ${c} bạn vắng 2, ${d} bạn vắng 3.`,
      fig: C([['Vắng 0', a, 'a'], ['Vắng 1', b, 'c'], ['Vắng 2', c, 'b'], ['Vắng 3', d, 'd']], 'bạn'),
      steps: [numQ('cum', 'K', 'Bao nhiêu bạn vắng nhiều nhất 2 buổi?', a + b + c, '0 1 2', '“Nhiều nhất 2” gồm 0, 1 và 2.',
        [`${a}, ${b}, ${c} bạn.`, 'Ba nhóm ô đầu.', 'Cộng dồn từ giá trị nhỏ nhất.', `${a} + ${b} + ${c} = ${a + b + c}`, `Cả lớp trừ ${d} bạn vắng 3.`, 'CDF chính là phép cộng dồn này chia cho cả lớp.'],
        { unit: 'bạn', wrongs: [['pmf-vs-cdf', c, 'Chỉ lấy bạn vắng đúng 2', 'Bạn vắng ít hơn cũng tính.'], ['strict-bound', a + b, 'Dừng ở 1', '“Nhiều nhất 2” gồm cả 2.']] })]
    })
  },
  {
    id: '2.2-F-c', level: 'F', context: 'viết lại điều kiện', structure: 'base-inequality', skills: ['strict-bound', 'tail-flip', 'unsure'],
    sample: { k: 4, m: 9 },
    draw: drawFrom({ k: span(2, 8), m: span(6, 14) }),
    valid: ({ k, m }) => m - k >= 3 && m - k !== k && m - k + 1 !== k,
    build: ({ k, m }) => ({
      prompt: `X là một số nguyên từ 0 đến ${m}. Xét điều kiện X > ${k}.`,
      fig: T(span(0, m).map((i) => `X=${i}`), [span(0, m).map((i) => (i > k ? '✓' : '·'))]),
      steps: [numQ('count', 'K', 'Có bao nhiêu giá trị của X thỏa điều kiện?', m - k, span(k + 1, m).map((i) => `0.${i}`).join(' '), `Bản thân ${k} có thỏa không?`,
        [`Từ ${k + 1} đến ${m}.`, 'Các ô có dấu ✓.', 'Dấu > loại chính số đó.', `${m} − ${k} = ${m - k}`, `Đếm ô từ ${k + 1}.`, `X > ${k} giống hệt X ≥ ${k + 1} khi X là số nguyên.`],
        { unit: 'giá trị', wrongs: [['strict-bound', m - k + 1, `Tính cả ${k}`, 'Dấu > không có dấu bằng.'], ['tail-flip', k + 1, `Đếm X ≤ ${k}`, 'Lấy nhầm phía.']] })]
    })
  }
];
/** Số dãy sấp ngửa theo số mặt sấp, dựng bằng tam giác Pascal. */
function row(n) { return Array.from({ length: n }).reduce((r) => [1, ...r.slice(1).map((v, i) => v + r[i]), 1], [1]); }

export default templates;

const P0 = [20, 40, 30, 10];
export const contrasts = {
  'pmf-vs-cdf': {
    title: 'Một cột và mọi cột tới đó', cases: [
      { name: 'P(X = 2)', fig: bars(P0), hl: '2', text: 'Một cột: 30%.' },
      { name: 'P(X ≤ 2)', fig: bars(P0), hl: '0 1 2', text: 'Cộng dồn ba cột: 90%.' }],
    ask: 'Đề nói “đúng” hay “nhiều nhất”?'
  },
  'strict-bound': {
    title: 'Có dấu bằng và không có dấu bằng', cases: [
      { name: 'P(X ≥ 1)', fig: bars(P0), hl: '1 2 3', text: 'Giữ cột 1: 80%.' },
      { name: 'P(X > 1)', fig: bars(P0), hl: '2 3', text: 'Bỏ cột 1: 40%.' }],
    ask: 'Giá trị ở biên có thỏa điều kiện không?'
  },
  'tail-flip': {
    title: 'Đuôi trái và đuôi phải', cases: [
      { name: 'Nhiều nhất 1', fig: bars(P0), hl: '0 1', text: '20 + 40 = 60%.' },
      { name: 'Nhiều hơn 1', fig: bars(P0), hl: '2 3', text: '30 + 10 = 40%. Hai phần bù nhau.' }],
    ask: 'Câu hỏi nằm bên nào của mốc?'
  }
};
contrasts['sum-check'] = contrasts['tail-flip'];
contrasts['equal-steps'] = contrasts['pmf-vs-cdf'];
contrasts['small-sample'] = contrasts['tail-flip'];
contrasts.default = contrasts['pmf-vs-cdf'];
