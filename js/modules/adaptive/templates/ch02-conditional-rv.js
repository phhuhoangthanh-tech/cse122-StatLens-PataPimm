/** Bài 2.5 · Phân phối có điều kiện và độc lập. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, apart, pc } from './steps.js';

export const errors = {
  'no-normalize': { dim: 'K', label: 'Quên chia cho tổng của nhóm' },
  'reverse-condition': { dim: 'C', label: 'Chia theo cột khi điều kiện là hàng' },
  'marginal-instead': { dim: 'C', label: 'Dùng tỷ lệ chung thay cho tỷ lệ trong nhóm' },
  'one-cell': { dim: 'C', label: 'Kết luận độc lập từ một ô' },
  'empty-group': { dim: 'K', label: 'Gán số cho nhóm không có dữ liệu' },
  'naive-assumption': { dim: 'T', label: 'Nhân xác suất có điều kiện khi chưa kiểm', root: 'one-cell' },
  'sample-as-population': { dim: 'T', label: 'Coi tỷ lệ của mẫu nhỏ là chắc chắn' }
};
const DATA = 'Dữ liệu giả lập. ';
const sum = (list) => list.reduce((s, v) => s + v, 0);
const table = (head, names, rows) => T(['', ...head, 'Tổng'], [...rows.map((r, i) => [names[i], ...r, `=${sum(r)}`]), ['Tổng', ...head.map((_, j) => `=${sum(rows.map((r) => r[j]))}`), `=${sum(rows.flat())}`]]);

const templates = [
  {
    id: '2.5-S1-a', level: 'S1', context: 'đi trễ theo phương tiện', structure: 'two-groups', skills: ['no-normalize', 'reverse-condition', 'marginal-instead'],
    sample: { a: 12, b: 48, c: 18, d: 22 },
    draw: drawFrom({ a: span(5, 20), b: span(30, 60), c: span(12, 35), d: span(15, 40) }),
    valid: ({ a, b, c, d }) => { const n = a + b + c + d; return a + b !== c + d && c / (c + d) > a / (a + b) + 0.12 && apart([a / (a + b), c / (c + d), a / (a + c), (a + c) / n, a / n, c / n], 0.015); },
    build: ({ a, b, c, d }) => {
      const n = a + b + c + d; const p = a / (a + b); const q = c / (c + d);
      return {
        prompt: `${DATA}${n} bạn, ghi phương tiện đến trường và có đi trễ hay không.`,
        fig: table(['Trễ', 'Đúng giờ'], ['Xe đạp', 'Xe buýt'], [[a, b], [c, d]]),
        steps: [
          numQ('bike', 'K', 'P(trễ | xe đạp) bằng bao nhiêu?', p, 'r0', 'Chỉ nhìn các bạn đi xe đạp.',
            [`${a} trễ, ${b} đúng giờ.`, 'Hàng “Xe đạp”.', 'Có điều kiện: chia cho tổng của nhóm.', `${a}/(${a} + ${b}) = ${pc(p)}`, 'Hai tỷ lệ trong hàng cộng lại 100%.'],
            { pct: true, wrongs: [['no-normalize', a / n, `Chia cho ${n}`, 'Đó là P(xe đạp và trễ).'], ['reverse-condition', a / (a + c), 'Chia cho mọi bạn đi trễ', 'Đó là P(xe đạp | trễ).']] }),
          numQ('bus', 'K', 'P(trễ | xe buýt) bằng bao nhiêu?', q, 'r1', 'Đổi sang hàng dưới.',
            [`${c} trễ, ${d} đúng giờ.`, 'Hàng “Xe buýt”.', 'Cùng cách tính, nhóm khác.', `${c}/(${c} + ${d}) = ${pc(q)}`, 'So với xe đạp.'],
            { pct: true, wrongs: [['no-normalize', c / n, `Chia cho ${n}`, 'Đó là P(xe buýt và trễ).'], ['marginal-instead', (a + c) / n, 'Lấy tỷ lệ trễ chung', 'Chỉ xét bạn đi xe buýt.']] }),
          pickQ('say', 'C', 'Trong nhóm bạn này, đi trễ có độc lập với phương tiện không?', [['Không, vì tỷ lệ trễ đổi theo phương tiện', null, 'Đúng: hai phân phối có điều kiện khác nhau.'], ['Có, vì cả hai nhóm đều có bạn trễ', 'one-cell', 'Độc lập cần tỷ lệ bằng nhau.'], ['Có, vì mỗi bạn chỉ đi một phương tiện', 'reverse-condition', 'Điều đó không liên quan tới độc lập.']],
            '0.1 1.1', 'Biết phương tiện rồi, khả năng trễ có đổi không?',
            [`${pc(p)} so với ${pc(q)}.`, 'Hai ô “Trễ” sau khi chia cho hàng.', 'Độc lập: P(Y | X = x) giống nhau với mọi x.', 'Hai tỷ lệ khác nhau rõ.', 'Nếu cả hai nhóm cùng tỷ lệ trễ thì phương tiện không cho thêm thông tin.', 'So thêm với tỷ lệ chung.', 'Chưa thể nói xe buýt gây trễ: có thể nhà ở xa hơn.'])
        ]
      };
    }
  },
  {
    id: '2.5-S1-b', level: 'S1', context: 'cà phê theo ca làm', structure: 'conditional-pmf', skills: ['no-normalize', 'reverse-condition', 'marginal-instead'],
    sample: { a: 20, b: 30, c: 10, d: 6, e: 14, f: 20 },
    draw: drawFrom({ a: span(10, 30), b: span(15, 35), c: span(5, 15), d: span(4, 12), e: span(10, 20), f: span(10, 26) }),
    valid: ({ a, b, c, d, e, f }) => { const n = a + b + c + d + e + f; const s = d + e + f; return a + b + c !== s && apart([f / s, f / n, f / (c + f), (c + f) / n, e / s, (e + f) / s, (b + c + e + f) / n], 0.015); },
    build: ({ a, b, c, d, e, f }) => {
      const n = a + b + c + d + e + f; const s = d + e + f;
      return {
        prompt: `${DATA}${n} nhân viên, X là ca làm, Y là số cốc cà phê trong ca (0, 1 hoặc 2).`,
        fig: table(['Y = 0', 'Y = 1', 'Y = 2'], ['Ca ngày', 'Ca đêm'], [[a, b, c], [d, e, f]]),
        steps: [
          numQ('two', 'K', 'P(Y = 2 | ca đêm) bằng bao nhiêu?', f / s, 'r1', 'Chuẩn hóa hàng “Ca đêm”.',
            [`Ca đêm: ${d}, ${e}, ${f}.`, 'Hàng thứ hai.', 'Chia từng ô cho tổng hàng.', `${f}/${s} = ${pc(f / s)}`, 'Ba tỷ lệ của hàng cộng lại 100%.'],
            { pct: true, wrongs: [['no-normalize', f / n, `Chia cho ${n}`, 'Đó là xác suất đồng thời.'], ['reverse-condition', f / (c + f), 'Chia cho cột Y = 2', 'Đó là P(ca đêm | Y = 2).'], ['marginal-instead', (c + f) / n, 'Lấy tỷ lệ chung', 'Chỉ xét ca đêm.']] }),
          numQ('atleast', 'K', 'P(Y ≥ 1 | ca đêm) bằng bao nhiêu?', (e + f) / s, '1.2 1.3 1.4', 'Vẫn trong hàng đó, cộng hai ô.',
            [`${e} và ${f} trong ${s} người.`, 'Hai ô cuối của hàng.', 'Phân phối có điều kiện cộng như mọi PMF.', `(${e} + ${f})/${s} = ${pc((e + f) / s)}`, `Bằng 1 − ${d}/${s}.`, 'Mỗi hàng sau khi chuẩn hóa là một phân phối đầy đủ.'],
            { pct: true, wrongs: [['no-normalize', (e + f) / n, `Chia cho ${n}`, 'Mẫu số là số người ca đêm.'], ['marginal-instead', (b + c + e + f) / n, 'Tính cho cả hai ca', 'Đề nói ca đêm.'], ['no-normalize', e / s, 'Chỉ lấy Y = 1', '“Ít nhất một” gồm cả 2.']] })
        ]
      };
    }
  },
  {
    id: '2.5-S1-c', level: 'S1', context: 'màu áo và cỡ áo', structure: 'all-cells', skills: ['one-cell', 'marginal-instead', 'no-normalize'],
    sample: { k: 4, u: 6 },
    draw: drawFrom({ k: [2, 3, 4, 5, 6], u: span(3, 14) }),
    valid: ({ k, u }) => u < 5 * k - 2 && u >= k && [2 * k, 3 * k, 5 * k, 3 * k + u, 5 * k - u, 4 * k, 6 * k + u].every((v) => Math.abs(v - 3 * k - u / 2) > 0.4),
    build: ({ k, u }) => {
      // Hai hàng 10k mỗi hàng; cột 1 khớp độc lập, cột 2 và 3 bị lệch u áo.
      const rows = [[2 * k, 3 * k + u, 5 * k - u], [2 * k, 3 * k, 5 * k]]; const n = 20 * k; const c2 = 6 * k + u;
      return {
        prompt: `${DATA}Kho có ${n} áo, đếm theo màu và cỡ. Một bạn thấy ô “Trắng, S” đúng bằng số trông đợi khi độc lập nên nói màu và cỡ độc lập.`,
        fig: table(['S', 'M', 'L'], ['Trắng', 'Đen'], rows),
        steps: [
          numQ('expM', 'K', 'Nếu độc lập, ô “Trắng, M” phải có bao nhiêu áo?', c2 / 2, '0.4 2.2 2.4', 'Tổng hàng × tổng cột / tổng chung.',
            [`Trắng ${10 * k}, cỡ M ${c2}, tổng ${n}.`, 'Ba ô tổng.', 'Số trông đợi = tổng hàng × tổng cột / tổng.', `${10 * k} × ${c2} / ${n} = ${String(c2 / 2).replace('.', ',')}`, `So với ${3 * k + u} trong bảng.`],
            { unit: 'áo', tol: 0.05, wrongs: [['one-cell', 3 * k + u, 'Lấy số đang có trong bảng', 'Cần số trông đợi khi độc lập, để so với bảng.'], ['no-normalize', c2, 'Lấy cả cột M', 'Phải nhân với phần áo trắng.']] }),
          pickQ('say', 'C', 'Bạn ấy kết luận đúng không?', [['Chưa đúng: phải mọi ô đều khớp', null, 'Đúng: ô “Trắng, M” đã lệch.'], ['Đúng, một ô khớp là đủ', 'one-cell', 'Với bảng lớn hơn 2×2, một ô khớp chưa nói được gì.'], ['Đúng, vì hai hàng có tổng bằng nhau', 'marginal-instead', 'Tổng hàng bằng nhau không liên quan tới độc lập.']],
            '0.1 0.2 1.2', 'Các ô còn lại có khớp không?',
            [`Cỡ S khớp; cỡ M có ${3 * k + u}, trông đợi ${String(c2 / 2).replace('.', ',')}.`, 'Hai ô đầu của hàng “Trắng”.', 'Độc lập: P(x, y) = P(x)P(y) với mọi cặp.', 'Chỉ một ô lệch là đủ bác bỏ độc lập trong bảng này.', 'Với bảng 2×2, một ô khớp thì ba ô kia tự khớp.', 'So hai hàng sau khi chuẩn hóa.', 'Kiểm độc lập là kiểm cả bảng.'])
        ]
      };
    }
  },
  {
    id: '2.5-S2-a', level: 'S2', context: 'thời lượng xem theo thiết bị', structure: 'conditional-vs-marginal', skills: ['marginal-instead', 'reverse-condition', 'no-normalize'],
    sample: { a: 90, b: 60, c: 20, d: 30 },
    draw: drawFrom({ a: span(60, 120, 10), b: span(30, 70, 5), c: span(10, 30, 5), d: span(20, 60, 5) }),
    valid: ({ a, b, c, d }) => { const n = a + b + c + d; return a + b > c + d + 30 && d / (c + d) > b / (a + b) + 0.15 && apart([d / (c + d), (b + d) / n, d / (b + d), b / (a + b), d / n], 0.015); },
    build: ({ a, b, c, d }) => {
      const n = a + b + c + d;
      return {
        prompt: `${DATA}${n} lượt xem video, chia theo thiết bị và thời lượng.`,
        fig: table(['Dưới 10 phút', 'Từ 10 phút'], ['Điện thoại', 'Tivi'], [[a, b], [c, d]]),
        steps: [
          numQ('all', 'K', 'Tỷ lệ xem từ 10 phút tính chung là bao nhiêu?', (b + d) / n, '2.2 2.3', 'Dùng hàng “Tổng”.',
            [`${b + d} trong ${n} lượt.`, 'Hàng cuối.', 'Biên: gộp mọi thiết bị.', `${b + d}/${n} = ${pc((b + d) / n)}`, 'Nghiêng về điện thoại vì đông hơn.'],
            { pct: true, wrongs: [['no-normalize', d / n, 'Chỉ lấy lượt trên tivi', 'Tính chung thì gồm cả điện thoại.']] }),
          numQ('tv', 'K', 'Trong lượt xem trên tivi, bao nhiêu phần trăm từ 10 phút?', d / (c + d), 'r1', 'Chỉ hàng “Tivi”.',
            [`${d} trong ${c + d} lượt.`, 'Hàng “Tivi”.', 'Có điều kiện: chia cho tổng nhóm.', `${d}/${c + d} = ${pc(d / (c + d))}`, 'Cao hơn mức chung.'],
            { pct: true, wrongs: [['marginal-instead', (b + d) / n, 'Lấy mức chung', 'Mức chung bị điện thoại kéo xuống.'], ['reverse-condition', d / (b + d), 'Chia cho mọi lượt từ 10 phút', 'Đó là: trong lượt dài, bao nhiêu trên tivi.']] }),
          pickQ('use', 'C', 'Bạn làm video dài dành riêng cho người xem tivi. Nên dùng con số nào?', [['Tỷ lệ trong riêng nhóm tivi', null, 'Đúng: đó là nhóm bạn phục vụ.'], ['Tỷ lệ chung, vì có nhiều dữ liệu hơn', 'marginal-instead', 'Nhiều dữ liệu hơn nhưng chủ yếu là người dùng điện thoại.'], ['Tỷ lệ tivi trong các lượt xem dài', 'reverse-condition', 'Đó là chiều hỏi ngược lại.']],
            'r1 r2', 'Nhóm bạn quan tâm là ai?',
            [`Tivi ${pc(d / (c + d))}, chung ${pc((b + d) / n)}.`, 'Hàng “Tivi” và hàng “Tổng”.', 'Chọn điều kiện theo câu hỏi thực tế.', 'Mức chung trả lời cho một người xem bất kỳ.', 'Nếu video chiếu cho mọi thiết bị thì mức chung mới phù hợp.', 'Viết câu hỏi có chữ “trong số …”.', 'Nhóm nhỏ hơn thì con số cũng dao động nhiều hơn.'])
        ]
      };
    }
  },
  {
    id: '2.5-S2-b', level: 'S2', context: 'nhóm chưa có dữ liệu', structure: 'empty-group', skills: ['empty-group', 'no-normalize', 'marginal-instead'],
    sample: { a: 14, b: 26, c: 21, d: 9 },
    draw: drawFrom({ a: span(6, 25), b: span(12, 35), c: span(8, 30), d: span(5, 20) }),
    valid: ({ a, b, c, d }) => { const n = a + b + c + d; return a + b !== c + d && apart([a / (a + b), (a + c) / n, a / n, a / (a + c), c / (c + d)], 0.015); },
    build: ({ a, b, c, d }) => {
      const n = a + b + c + d;
      return {
        prompt: `${DATA}${n} đơn hàng ở ba kênh. Kênh livestream vừa mở, chưa có đơn nào.`,
        fig: T(['', 'Hoàn đơn', 'Giữ đơn', 'Tổng'], [['Web', a, b, `=${a + b}`], ['App', c, d, `=${c + d}`], ['Livestream', 0, 0, 0]]),
        steps: [
          numQ('web', 'K', 'P(hoàn đơn | web) bằng bao nhiêu?', a / (a + b), 'r0', 'Chuẩn hóa hàng “Web”.',
            [`${a} hoàn, ${b} giữ.`, 'Hàng “Web”.', 'Chia cho tổng nhóm.', `${a}/${a + b} = ${pc(a / (a + b))}`, 'Hai tỷ lệ cộng lại 100%.'],
            { pct: true, wrongs: [['no-normalize', a / n, `Chia cho ${n}`, 'Đó là xác suất đồng thời.'], ['reverse-condition', a / (a + c), 'Chia cho mọi đơn hoàn', 'Chiều ngược lại.']] }),
          pickQ('live', 'C', 'P(hoàn đơn | livestream) bằng bao nhiêu?', [['Chưa tính được, vì nhóm này có 0 đơn', null, 'Đúng: 0/0 không có nghĩa.'], ['Bằng 0%, vì chưa ai hoàn đơn', 'empty-group', 'Cũng chưa ai giữ đơn. Không có dữ liệu khác với tỷ lệ bằng 0.'], ['Bằng tỷ lệ chung của hai kênh kia', 'marginal-instead', 'Đó là một phỏng đoán, không phải con số từ dữ liệu.']],
            'r2', 'Mẫu số của phép chia này là gì?',
            ['Hàng livestream: 0 và 0.', 'Hàng cuối toàn số 0.', 'Chỉ chia được khi P(nhóm) > 0.', '0/0 không cho ra số nào.', 'Chỉ cần có 1 đơn là tính được, dù vẫn rất bấp bênh.', 'Kiểm tổng của nhóm trước khi chia.', 'Trong báo cáo, ghi “chưa có dữ liệu”, đừng ghi 0%.'])
        ]
      };
    }
  },
  {
    id: '2.5-S2-c', level: 'S2', context: 'dựng bảng từ khảo sát hai khối', structure: 'rebuild-joint', skills: ['no-normalize', 'marginal-instead', 'reverse-condition'],
    sample: { w: 40, x: 30, y: 60 },
    draw: drawFrom({ w: span(20, 80, 10), x: span(10, 50, 5), y: span(40, 90, 5) }),
    valid: ({ w, x, y }) => w !== 50 && y > x + 10 && apart([w * x / 1e4, x / 100, (w * x + (100 - w) * y) / 1e4, (x + y) / 200, (100 - w) * y / 1e4, y / 100], 0.012) && Math.abs(w * x / 1e4 - 1 + w / 100) > 0.005,
    build: ({ w, x, y }) => {
      const j = w * x / 1e4; const t = (w * x + (100 - w) * y) / 1e4;
      return {
        prompt: `${DATA}X là khối (10 hoặc 11), P(X = 10) = ${w}%. Y = 1 nếu bạn đó có học thêm: P(Y = 1 | khối 10) = ${x}%, P(Y = 1 | khối 11) = ${y}%.`,
        fig: T(['Khối', 'P(X)', 'P(Y = 1 | X)', 'P(X, Y = 1)'], [['10', `${w}%`, `${x}%`, `=${pc(j)}`], ['11', `${100 - w}%`, `${y}%`, `=${pc(t - j)}`], ['Chung', '100%', '', `=${pc(t)}`]]),
        steps: [
          numQ('joint', 'K', 'P(X = 10, Y = 1) bằng bao nhiêu?', j, '0.1 0.2 0.3', 'Đi ngược phép chuẩn hóa: nhân lại.',
            [`P(X = 10) = ${w}%, trong đó ${x}% học thêm.`, 'Hàng khối 10.', 'P(x, y) = P(x) × P(y | x).', `${w}% × ${x}% = ${pc(j)}`, `Nhỏ hơn cả ${w}% và ${x}%.`],
            { pct: true, wrongs: [['no-normalize', x / 100, `Trả lời ${x}%`, 'Đó là tỷ lệ trong khối 10, chưa tính trên cả trường.']] }),
          numQ('marg', 'K', 'P(Y = 1) bằng bao nhiêu?', t, '0.3 1.1 1.2 1.3 2.3', 'Cộng hai ô đồng thời.',
            [`Khối 10: ${pc(j)}; khối 11: ${100 - w}% × ${y}% = ${pc(t - j)}.`, 'Cột cuối.', 'Biên = tổng các ô đồng thời.', `${pc(j)} + ${pc(t - j)} = ${pc(t)}`, `Nằm giữa ${x}% và ${y}%.`, 'Từ phân phối của X và phân phối có điều kiện là dựng lại được cả bảng.'],
            { pct: true, wrongs: [['marginal-instead', (x + y) / 200, 'Lấy trung bình hai tỷ lệ', 'Hai khối không đông bằng nhau.'], ['no-normalize', Math.min(1, (x + y) / 100), 'Cộng hai tỷ lệ', 'Hai tỷ lệ có mẫu số khác nhau.']] })
        ]
      };
    }
  },
  {
    id: '2.5-S3-a', level: 'S3', transfer: true, context: 'lọc thư theo hai từ khóa', structure: 'naive-bayes', skills: ['naive-assumption', 'no-normalize', 'marginal-instead'],
    sample: { a: 40, b: 30, j: 28 },
    draw: drawFrom({ a: span(30, 60, 5), b: span(20, 50, 5), j: span(15, 45) }),
    valid: ({ a, b, j }) => j < Math.min(a, b) - 1 && j / 100 > a * b / 1e4 + 0.08 && a !== b && apart([a * b / 1e4, j / 100, (a + b) / 100, a / 100, b / 100], 0.012),
    build: ({ a, b, j }) => {
      const p = a * b / 1e4;
      return {
        prompt: `${DATA}Trong 100 thư rác: ${a} thư có chữ “miễn phí”, ${b} thư có chữ “trúng thưởng”, ${j} thư có cả hai. Bộ lọc Naive Bayes giả định hai chữ độc lập khi đã biết là thư rác.`,
        fig: T(['Trong thư rác', 'Có “trúng thưởng”', 'Không', 'Tổng'], [['Có “miễn phí”', j, a - j, a], ['Không', b - j, 100 - a - b + j, 100 - a], ['Tổng', b, 100 - b, 100]]),
        steps: [
          numQ('naive', 'K', 'Bộ lọc tính P(có cả hai chữ | thư rác) bằng bao nhiêu?', p, '0.3 2.1', 'Giả định độc lập có điều kiện thì nhân.',
            [`${a}% và ${b}% trong thư rác.`, 'Hai ô tổng.', 'P(x, y | rác) = P(x | rác) × P(y | rác) nếu độc lập khi biết rác.', `${a}% × ${b}% = ${pc(p)}`, 'Đây là con số của giả định, chưa phải số đếm.'],
            { pct: true, wrongs: [['naive-assumption', j / 100, 'Lấy số đếm thật', 'Câu này hỏi con số bộ lọc tính theo giả định.'], ['no-normalize', (a + b) / 100, 'Cộng hai tỷ lệ', 'Cả hai cùng có thì nhân.']] }),
          numQ('real', 'K', 'Đếm thật thì tỷ lệ đó là bao nhiêu?', j / 100, '0.1', 'Đọc ô giao.',
            [`${j} trong 100 thư rác.`, 'Ô có cả hai chữ.', 'Tỷ lệ thật trong nhóm.', `${j}/100 = ${j}%`, `So với ${pc(p)}.`],
            { pct: true, wrongs: [['naive-assumption', p, 'Lấy lại tích', 'Đề đã cho số đếm.']] }),
          pickQ('act', 'T', 'Kết luận nào hợp lý về giả định của bộ lọc?', [['Không đúng ở đây, nên đo xem nó hại kết quả bao nhiêu', null, 'Đúng: giả định sai chưa chắc làm phân loại sai, phải kiểm.'], ['Đúng, vì Naive Bayes luôn cần giả định này', 'naive-assumption', 'Cần dùng giả định không làm nó thành đúng.'], ['Không đúng, nên bộ lọc chắc chắn vô dụng', 'one-cell', 'Nhiều bộ lọc vẫn xếp hạng thư khá tốt dù giả định sai.']],
            '0.1 0.3 2.1', 'So số của giả định với số đếm thật.',
            [`${pc(p)} theo giả định, ${j}% theo số đếm.`, 'Ô giao và hai ô tổng.', 'So P(x, y | rác) với P(x | rác)P(y | rác).', 'Hai chữ hay đi cùng nhau, nên bộ lọc đếm cùng một bằng chứng hai lần.', `Nếu ô giao gần ${pc(p)} thì giả định chấp nhận được trong mẫu này.`, 'Thử bộ lọc trên thư chưa dùng để học.', 'Kết luận chỉ trên 100 thư giả lập.'])
        ]
      };
    }
  },
  {
    id: '2.5-S3-b', level: 'S3', transfer: true, context: 'chuyển động đối xứng', structure: 'zero-correlation', skills: ['one-cell', 'marginal-instead', 'naive-assumption'],
    sample: { a: 30 },
    draw: drawFrom({ a: [10, 15, 20, 25, 30, 35, 40, 45] }),
    valid: ({ a }) => a >= 10 && a < 50 && apart([2 * a / 100, 1 - 2 * a / 100, a / 100, 1], 0.03),
    build: ({ a }) => ({
      prompt: `${DATA}X là bước đi: −1, 0 hoặc 1 với xác suất ${a}%, ${100 - 2 * a}%, ${a}%. Y = X² cho biết có di chuyển hay không. Hệ số tương quan của X và Y bằng 0.`,
      fig: T(['', 'Y = 0', 'Y = 1', 'Tổng'], [['X = −1', 0, `${a}%`, `${a}%`], ['X = 0', `${100 - 2 * a}%`, 0, `${100 - 2 * a}%`], ['X = 1', 0, `${a}%`, `${a}%`], ['Tổng', `=${100 - 2 * a}%`, `=${2 * a}%`, '=100%']]),
      steps: [
        numQ('marg', 'K', 'P(Y = 1) bằng bao nhiêu?', 2 * a / 100, '0.2 2.2 3.2', 'Y = 1 khi X = −1 hoặc X = 1.',
          [`Hai ô ${a}% và ${a}%.`, 'Cột Y = 1.', 'Biên: cộng cột.', `${a}% + ${a}% = ${2 * a}%`, `Cộng với P(Y = 0) = ${100 - 2 * a}%.`],
          { pct: true, wrongs: [['marginal-instead', a / 100, 'Chỉ lấy X = 1', 'X = −1 cũng cho Y = 1.']] }),
        numQ('cond', 'K', 'P(Y = 1 | X = 1) bằng bao nhiêu?', 1, 'r2', 'Biết X = 1 thì Y là số nào?',
          ['X = 1 nên Y = 1² = 1.', 'Hàng X = 1.', 'Chia ô cho tổng hàng.', `${a}% / ${a}% = 100%`, 'Y được xác định hoàn toàn bởi X.'],
          { pct: true, wrongs: [['marginal-instead', 2 * a / 100, 'Lấy P(Y = 1)', 'Đã biết X = 1 nên khả năng đổi.'], ['no-normalize', a / 100, 'Quên chia cho hàng', 'Đó là P(X = 1, Y = 1).']] }),
        pickQ('say', 'T', 'Một bạn viết: “Tương quan bằng 0 nên X và Y độc lập.” Nhận xét nào đúng?', [['Sai: biết X là biết luôn Y', null, 'Đúng: tương quan chỉ đo liên hệ theo đường thẳng.'], ['Đúng: tương quan 0 nghĩa là không liên quan', 'one-cell', 'Bảng này là phản ví dụ.'], ['Sai, vì tương quan ở đây phải khác 0', 'naive-assumption', 'Hai phía đối xứng triệt tiêu nhau nên tương quan đúng bằng 0.']],
          'r0 r1 r2', 'P(Y = 1 | X) có đổi theo X không?',
          [`P(Y = 1) = ${2 * a}%, P(Y = 1 | X = 1) = 100%, P(Y = 1 | X = 0) = 0%.`, 'Ba hàng, mỗi hàng dồn vào một cột.', 'Độc lập thì tương quan bằng 0, nhưng chiều ngược lại không đúng.', 'Y = X² phụ thuộc X theo đường cong đối xứng.', 'Với cặp biến chuẩn hai chiều thì tương quan 0 mới kéo theo độc lập.', 'So các hàng đã chuẩn hóa.', 'Luôn vẽ dữ liệu trước khi tin một hệ số.'])
      ]
    })
  },
  {
    id: '2.5-S3-c', level: 'S3', transfer: true, context: 'nhóm khách mới ít dữ liệu', structure: 'small-group', skills: ['sample-as-population', 'no-normalize', 'marginal-instead'],
    sample: { a: 3, b: 2, c: 60, d: 140 },
    draw: drawFrom({ a: [3, 4, 5], b: [1, 2, 3], c: span(40, 90, 10), d: span(110, 180, 10) }),
    valid: ({ a, b, c, d }) => { const n = a + b + c + d; return a > b && apart([a / (a + b), c / (c + d), (a + c) / n, a / n, a / (a + c)], 0.015) || (a > b && apart([a / (a + b), c / (c + d), a / n, a / (a + c)], 0.012)); },
    build: ({ a, b, c, d }) => {
      const n = a + b + c + d; const p = a / (a + b); const q = c / (c + d);
      return {
        prompt: `${DATA}Tỷ lệ mua lại trong tháng: ${a + b} khách mới, ${c + d} khách cũ. Trưởng nhóm muốn dồn toàn bộ ngân sách cho nhóm có tỷ lệ cao hơn.`,
        fig: T(['', 'Mua lại', 'Không', 'Tổng'], [['Khách mới', a, b, a + b], ['Khách cũ', c, d, c + d]]),
        steps: [
          numQ('new', 'K', 'Tỷ lệ mua lại của khách mới?', p, 'r0', 'Chuẩn hóa hàng đầu.',
            [`${a} trong ${a + b} khách.`, 'Hàng “Khách mới”.', 'Chia cho tổng nhóm.', `${a}/${a + b} = ${pc(p)}`, `Mẫu số chỉ có ${a + b}.`],
            { pct: true, wrongs: [['no-normalize', a / n, `Chia cho ${n}`, 'Chỉ xét khách mới.']] }),
          numQ('old', 'K', 'Tỷ lệ mua lại của khách cũ?', q, 'r1', 'Chuẩn hóa hàng dưới.',
            [`${c} trong ${c + d} khách.`, 'Hàng “Khách cũ”.', 'Chia cho tổng nhóm.', `${c}/${c + d} = ${pc(q)}`, `Mẫu số ${c + d}, ổn định hơn nhiều.`],
            { pct: true, wrongs: [['no-normalize', c / n, `Chia cho ${n}`, 'Chỉ xét khách cũ.'], ['reverse-condition', c / (a + c), 'Chia cho mọi khách mua lại', 'Chiều ngược lại.']] }),
          pickQ('act', 'T', 'Nên khuyên trưởng nhóm thế nào?', [[`Theo dõi thêm khách mới; ${a + b} người chưa đủ để quyết định lớn`, null, 'Đúng: chỉ một người đổi ý là tỷ lệ nhảy mạnh.'], ['Dồn ngân sách cho khách mới, vì tỷ lệ cao hơn hẳn', 'sample-as-population', `Tỷ lệ đó dựa trên ${a + b} người.`], ['Bỏ nhóm khách mới, vì quá ít người', 'marginal-instead', 'Ít dữ liệu là lý do để thu thêm, không phải để bỏ.']],
            'r0', 'Nếu một khách mới đổi ý, tỷ lệ thành bao nhiêu?',
            [`${pc(p)} trên ${a + b} người; ${pc(q)} trên ${c + d} người.`, 'Hàng đầu có mẫu số rất nhỏ.', 'Tỷ lệ có điều kiện của mẫu chỉ ước lượng tỷ lệ thật.', `Bớt một người mua lại, tỷ lệ khách mới còn ${pc((a - 1) / (a + b))}.`, `Nếu cũng ${pc(p)} nhưng trên hàng trăm khách mới thì kết luận mạnh hơn nhiều.`, 'Luôn ghi cỡ nhóm cạnh tỷ lệ.', 'Có thể thử ngân sách nhỏ trước, đo rồi mới tăng.'])
        ]
      };
    }
  },
  {
    id: '2.5-F-a', level: 'F', context: 'đọc theo hàng', structure: 'base-row', skills: ['no-normalize', 'reverse-condition', 'unsure'],
    sample: { a: 20, b: 21, c: 12, d: 11 },
    draw: drawFrom({ a: span(6, 30), b: span(10, 40), c: span(10, 40), d: span(10, 40) }),
    valid: ({ a, b, c, d }) => apart([a / (a + b), a / (a + b + c + d), a / (a + c), b / (a + b)], 0.02),
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Bảng đếm khách theo buổi và món uống.`,
      fig: T(['', 'Trà', 'Cà phê'], [['Sáng', a, b], ['Tối', c, d]]),
      steps: [numQ('row', 'K', 'Trong khách buổi sáng, bao nhiêu phần trăm uống trà?', a / (a + b), 'r0', 'Che hàng “Tối” lại.',
        [`${a} trà, ${b} cà phê.`, 'Chỉ hàng “Sáng”.', 'Chia cho tổng của hàng.', `${a}/(${a} + ${b}) = ${pc(a / (a + b))}`, 'Hai tỷ lệ của hàng cộng lại 100%.', 'Chuẩn hóa một hàng là làm cho nó cộng đủ 100%.'],
        { pct: true, wrongs: [['no-normalize', a / (a + b + c + d), 'Chia cho mọi khách', 'Chỉ xét buổi sáng.'], ['reverse-condition', a / (a + c), 'Chia cho cột “Trà”', 'Đó là: trong khách uống trà, bao nhiêu buổi sáng.']] })]
    })
  },
  {
    id: '2.5-F-b', level: 'F', context: 'so hai lớp khác sĩ số', structure: 'base-compare', skills: ['marginal-instead', 'no-normalize', 'unsure'],
    sample: { a: 12, n: 40, b: 10, m: 25 },
    draw: drawFrom({ a: span(6, 24), n: [30, 40, 50], b: span(5, 18), m: [20, 25] }),
    valid: ({ a, n, b, m }) => a > b && b / m > a / n + 0.05 && apart([b / m, a / n, (a + b) / (n + m), b / (n + m), b / (a + b)], 0.02),
    build: ({ a, n, b, m }) => ({
      prompt: `${DATA}Lớp A có ${a} trong ${n} bạn biết bơi. Lớp B có ${b} trong ${m} bạn biết bơi.`,
      fig: B([['Lớp A: biết bơi', a], ['Lớp A: sĩ số', n], ['Lớp B: biết bơi', b], ['Lớp B: sĩ số', m]]),
      steps: [numQ('rate', 'K', 'Tỷ lệ biết bơi của lớp B là bao nhiêu?', b / m, '2 3', 'Chia cho sĩ số của chính lớp B.',
        [`${b} trong ${m} bạn.`, 'Hai thanh của lớp B.', 'Tỷ lệ trong nhóm = số có / cỡ nhóm.', `${b}/${m} = ${pc(b / m)}`, `Lớp A chỉ ${pc(a / n)}, dù có nhiều bạn biết bơi hơn.`, 'Muốn so hai nhóm khác cỡ thì so tỷ lệ.'],
        { pct: true, wrongs: [['marginal-instead', (a + b) / (n + m), 'Tính chung hai lớp', 'Chỉ hỏi lớp B.'], ['no-normalize', b / (n + m), 'Chia cho cả hai lớp', 'Mẫu số là sĩ số lớp B.']] })]
    })
  },
  {
    id: '2.5-F-c', level: 'F', context: 'dự đoán số bạn', structure: 'base-expected', skills: ['no-normalize', 'one-cell', 'unsure'],
    sample: { r: 40, k: 30 },
    draw: drawFrom({ r: span(20, 80, 10), k: span(10, 70, 10) }),
    valid: ({ r, k }) => r !== k && r * k / 100 > 9 && apart([r * k / 100, r, k, r + k], 1.5),
    build: ({ r, k }) => ({
      prompt: `${DATA}100 bạn: ${r} bạn ở khối 10, ${k}% học sinh toàn trường thích cờ. Giả sử khối nào cũng thích cờ với tỷ lệ như nhau.`,
      fig: B([['Khối 10', r], ['Khối 10 thích cờ', r * k / 100, true]]),
      steps: [numQ('exp', 'K', 'Trông đợi bao nhiêu bạn khối 10 thích cờ?', r * k / 100, '0 1', `Lấy ${k}% của ${r}.`,
        [`${r} bạn, tỷ lệ ${k}%.`, 'Thanh dưới là một phần của thanh trên.', 'Tỷ lệ như nhau ở mọi khối thì nhân thẳng.', `${r} × ${k}% = ${r * k / 100}`, `Không vượt ${r}.`, 'Đây chính là số trông đợi khi hai biến độc lập.'],
        { unit: 'bạn', wrongs: [['no-normalize', k, `Trả lời ${k}`, `${k}% của 100 bạn, không phải của ${r} bạn.`], ['no-normalize', r + k, 'Cộng hai số', 'Phần của nhóm thì nhân.']] })]
    })
  }
];
export default templates;

const GRID = (rows) => T(['', 'Có', 'Không', 'Tổng'], rows.map((r, i) => [`Nhóm ${i + 1}`, ...r, r[0] + r[1]]));
export const contrasts = {
  'no-normalize': {
    title: 'Trên toàn bộ và trong nhóm', cases: [
      { name: 'Trên toàn bộ', fig: GRID([[10, 10], [20, 60]]), hl: '0.1', text: '10/100 = 10%: nhóm 1 và có.' },
      { name: 'Trong nhóm 1', fig: GRID([[10, 10], [20, 60]]), hl: 'r0', text: '10/20 = 50%: biết là nhóm 1.' }],
    ask: 'Hàng đang xét cộng lại được bao nhiêu?'
  },
  'reverse-condition': {
    title: 'Chia theo hàng và chia theo cột', cases: [
      { name: 'Trong nhóm 1', fig: GRID([[10, 10], [20, 60]]), hl: 'r0', text: '10/20 = 50%.' },
      { name: 'Trong những người “Có”', fig: GRID([[10, 10], [20, 60]]), hl: 'c1', text: '10/30 ≈ 33,3%.' }],
    ask: 'Điều đã biết nằm ở hàng hay ở cột?'
  },
  'one-cell': {
    title: 'Độc lập nghĩa là các hàng giống nhau', cases: [
      { name: 'Độc lập', fig: GRID([[10, 30], [15, 45]]), hl: 'c1 c3', text: '10/40 và 15/60 đều bằng 25%.' },
      { name: 'Phụ thuộc', fig: GRID([[20, 20], [5, 55]]), hl: 'c1 c3', text: '20/40 = 50% nhưng 5/60 ≈ 8,3%.' }],
    ask: 'Sau khi chuẩn hóa, mọi hàng có giống nhau không?'
  },
  'sample-as-population': {
    title: 'Cùng 60%, khác cỡ nhóm', cases: [
      { name: '5 người', fig: GRID([[3, 2], [60, 140]]), hl: 'r0', text: '3/5 = 60%. Một người đổi ý là còn 40%.' },
      { name: '500 người', fig: GRID([[300, 200], [60, 140]]), hl: 'r0', text: '300/500 = 60%. Một người đổi ý gần như không đổi gì.' }],
    ask: 'Tỷ lệ này dựa trên bao nhiêu người?'
  }
};
contrasts['marginal-instead'] = contrasts['no-normalize'];
contrasts['empty-group'] = contrasts['no-normalize'];
contrasts['naive-assumption'] = contrasts['one-cell'];
contrasts.default = contrasts['no-normalize'];
