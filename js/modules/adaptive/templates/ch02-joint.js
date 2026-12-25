/** Bài 2.4 · Phân phối đồng thời và biên. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc } from './steps.js';

export const errors = {
  'joint-vs-marginal': { dim: 'C', label: 'Nhầm ô giao với tổng hàng hoặc tổng cột' },
  'wrong-marginal': { dim: 'K', label: 'Cộng nhầm hàng với cột' },
  'conditional-instead': { dim: 'C', label: 'Chia cho tổng hàng khi đề hỏi trên toàn bộ' },
  'unpaired-data': { dim: 'T', label: 'Suy phân phối đồng thời từ hai báo cáo riêng' },
  'product-assumed': { dim: 'C', label: 'Tự nhân hai biên để ra ô giao', root: 'unpaired-data' },
  'cell-missed': { dim: 'K', label: 'Bỏ sót ô thỏa điều kiện' }
};
const DATA = 'Dữ liệu giả lập. ';
const sum = (list) => list.reduce((s, v) => s + v, 0);
const col = (rows, j) => sum(rows.map((r) => r[j]));
/** Bảng đồng thời kèm hai biên; biên được che tới khi một bước tô tới. */
const table = (head, names, rows, hideEdges = true) => {
  const h = (v) => (hideEdges ? `=${v}` : v);
  return T(['', ...head, 'Tổng'], [...rows.map((r, i) => [names[i], ...r, h(sum(r))]), ['Tổng', ...head.map((_, j) => h(col(rows, j))), sum(rows.flat())]]);
};

const templates = [
  {
    id: '2.4-S1-a', level: 'S1', context: 'trang web chậm và lỗi', structure: 'two-by-two', skills: ['joint-vs-marginal', 'conditional-instead', 'wrong-marginal'],
    sample: { a: 48, b: 7, c: 27, d: 18 },
    draw: drawThen({ a: span(35, 60), b: span(3, 14), c: span(12, 35) }, (q) => ({ ...q, d: 100 - q.a - q.b - q.c })),
    valid: ({ a, b, c, d }) => d >= 6 && apart([d / 100, (b + d) / 100, (c + d) / 100, d / (c + d), d / (b + d), (b + d) * (c + d) / 1e4], 0.012),
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Theo dõi 100 lượt tải trang, mỗi lượt ghi cả tốc độ lẫn kết quả.`,
      fig: table(['Thành công', 'Lỗi'], ['Nhanh', 'Chậm'], [[a, b], [c, d]]),
      steps: [
        numQ('joint', 'K', 'P(chậm và lỗi) bằng bao nhiêu?', d / 100, '1.2', 'Tìm chỗ hàng “Chậm” gặp cột “Lỗi”.',
          [`${d} trong 100 lượt.`, 'Một ô duy nhất.', 'Xác suất đồng thời = ô giao / tổng toàn bộ.', `${d}/100 = ${d}%`, 'Không vượt tổng hàng hay tổng cột.'],
          { pct: true, wrongs: [['joint-vs-marginal', (b + d) / 100, 'Lấy cả cột “Lỗi”', 'Cột còn gồm lượt nhanh.'], ['conditional-instead', d / (c + d), 'Chia cho hàng “Chậm”', 'Đó là P(lỗi | chậm).']] }),
        numQ('marg', 'K', 'P(lỗi) bằng bao nhiêu?', (b + d) / 100, '0.2 1.2 2.2', 'Không quan tâm tốc độ thì cộng cả cột.',
          [`${b} lượt nhanh lỗi, ${d} lượt chậm lỗi.`, 'Cả cột “Lỗi”.', 'Biên = cộng qua mọi giá trị của biến kia.', `(${b} + ${d})/100 = ${b + d}%`, `Cộng với cột kia: ${b + d} + ${a + c} = 100.`, 'Biên trả lời câu hỏi về một biến, bỏ qua biến kia.'],
          { pct: true, wrongs: [['joint-vs-marginal', d / 100, 'Chỉ lấy ô chậm và lỗi', 'Lượt nhanh cũng có lỗi.'], ['wrong-marginal', (c + d) / 100, 'Cộng hàng “Chậm”', 'Đó là P(chậm).']] })
      ]
    })
  },
  {
    id: '2.4-S1-b', level: 'S1', context: 'anh chị em và thú cưng', structure: 'sum-event', skills: ['cell-missed', 'joint-vs-marginal', 'wrong-marginal'],
    sample: { a: 18, b: 12, c: 5, d: 16, e: 14, f: 9, g: 8, h: 11 },
    draw: drawFrom({ a: span(10, 22), b: span(8, 18), c: span(3, 10), d: span(8, 18), e: span(8, 18), f: span(4, 12), g: span(4, 12), h: span(5, 14) }),
    valid: ({ a, b, c, d, e, f, g, h }) => { const i = 100 - a - b - c - d - e - f - g - h; return i >= 3 && apart([c + e + g, e, c + g, a + b + d, a + b + c, d + e + f, a + d + g, f + h].map((v) => v / 100), 0.008); },
    build: ({ a, b, c, d, e, f, g, h }) => {
      const rows = [[a, b, c], [d, e, f], [g, h, 100 - a - b - c - d - e - f - g - h]];
      return {
        prompt: `${DATA}Hỏi 100 bạn: X là số anh chị em, Y là số thú cưng, mỗi biến nhận 0, 1 hoặc 2.`,
        fig: table(['Y = 0', 'Y = 1', 'Y = 2'], ['X = 0', 'X = 1', 'X = 2'], rows),
        steps: [
          numQ('sum2', 'K', 'P(X + Y = 2) bằng bao nhiêu?', (c + e + g) / 100, '0.3 1.2 2.1', 'Có mấy cách để tổng bằng 2?',
            ['(0; 2), (1; 1), (2; 0).', 'Ba ô trên đường chéo.', 'Biến cố của hai biến là một tập ô; cộng các ô đó.', `(${c} + ${e} + ${g})/100 = ${c + e + g}%`, 'Mỗi ô thử cộng X với Y.'],
            { pct: true, wrongs: [['cell-missed', e / 100, 'Chỉ lấy ô (1; 1)', 'Còn (0; 2) và (2; 0).'], ['cell-missed', (c + g) / 100, 'Bỏ ô (1; 1)', '1 + 1 cũng bằng 2.'], ['wrong-marginal', (d + e + f) / 100, 'Cộng hàng X = 1', 'Đó là P(X = 1).']] }),
          numQ('margX', 'K', 'P(X = 0) bằng bao nhiêu?', (a + b + c) / 100, '0.1 0.2 0.3 0.4', 'Y nhận giá trị nào cũng được.',
            [`Hàng X = 0: ${a}, ${b}, ${c}.`, 'Cả hàng đầu.', 'Biên của X: cộng theo hàng.', `(${a} + ${b} + ${c})/100 = ${a + b + c}%`, 'Ba tổng hàng cộng lại 100.', 'Biên cho lại phân phối của riêng X.'],
            { pct: true, wrongs: [['joint-vs-marginal', a / 100, 'Chỉ lấy ô (0; 0)', 'Đó là cả X = 0 và Y = 0.'], ['wrong-marginal', (a + d + g) / 100, 'Cộng cột Y = 0', 'Đó là P(Y = 0).']] })
        ]
      };
    }
  },
  {
    id: '2.4-S1-c', level: 'S1', context: 'bảng bị nhòe mực', structure: 'missing-cell', skills: ['wrong-marginal', 'joint-vs-marginal', 'product-assumed'],
    sample: { a: 22, r: 50, k: 38 },
    draw: drawFrom({ a: span(8, 40), r: span(35, 65, 5), k: span(25, 60) }),
    valid: ({ a, r, k }) => { const d = 100 - r - k + a; return a < r - 3 && a < k - 3 && d >= 4 && r !== k && apart([(r - a) / 100, (k - a) / 100, d / 100, r / 100, a / 100, r * k / 1e4, r * (100 - k) / 1e4], 0.012); },
    build: ({ a, r, k }) => ({
      prompt: `${DATA}100 học sinh theo hai câu hỏi: học nhóm và làm thêm. Bảng chỉ còn đọc được: ${a} bạn vừa học nhóm vừa làm thêm, ${r} bạn học nhóm, ${k} bạn làm thêm.`,
      fig: T(['', 'Làm thêm', 'Không làm', 'Tổng'], [['Học nhóm', a, `=${r - a}`, r], ['Không nhóm', `=${k - a}`, `=${100 - r - k + a}`, 100 - r], ['Tổng', k, 100 - k, 100]]),
      steps: [
        numQ('cell', 'K', 'P(học nhóm và không làm thêm) bằng bao nhiêu?', (r - a) / 100, '0.1 0.2 0.3', 'Hàng “Học nhóm” phải cộng đủ.',
          [`Hàng có tổng ${r}, một ô là ${a}.`, 'Hàng đầu.', 'Các ô trong hàng cộng lại bằng biên.', `(${r} − ${a})/100 = ${r - a}%`, `${a} + ${r - a} = ${r}.`],
          { pct: true, wrongs: [['joint-vs-marginal', r / 100, 'Lấy tổng hàng', 'Tổng hàng còn gồm bạn làm thêm.'], ['product-assumed', r * (100 - k) / 1e4, 'Nhân hai biên', 'Bảng đã đủ số để tính đúng, không cần giả định.'], ['wrong-marginal', (k - a) / 100, 'Trừ theo cột', 'Đó là làm thêm mà không học nhóm.']] }),
        numQ('last', 'K', 'P(không học nhóm và không làm thêm) bằng bao nhiêu?', (100 - r - k + a) / 100, '1.3 1.1 1.2 2.2', 'Tìm ô bên trái của hàng hai trước.',
          [`Hàng hai có tổng ${100 - r}; ô bên trái ${k} − ${a} = ${k - a}.`, 'Hàng thứ hai.', 'Lần lượt điền theo hàng và cột.', `(${100 - r} − ${k - a})/100 = ${100 - r - k + a}%`, 'Bốn ô cộng lại 100.', 'Một ô giao cộng hai biên là đủ dựng cả bảng 2×2.'],
          { pct: true, wrongs: [['joint-vs-marginal', (100 - r) / 100, 'Lấy tổng hàng hai', 'Hàng này còn bạn làm thêm.'], ['product-assumed', (100 - r) * (100 - k) / 1e4, 'Nhân hai biên', 'Ô giao đã cho nên không cần giả định.']] })
      ]
    })
  },
  {
    id: '2.4-S2-a', level: 'S2', context: 'môn học và mức điểm', structure: 'two-by-three', skills: ['conditional-instead', 'joint-vs-marginal', 'cell-missed'],
    sample: { a: 30, b: 46, c: 20, d: 24, e: 40 },
    draw: drawFrom({ a: span(12, 40, 2), b: span(30, 60, 2), c: span(10, 40, 2), d: span(12, 40, 2), e: span(30, 60, 2) }),
    valid: ({ a, b, c, d, e }) => { const f = 200 - a - b - c - d - e; return f >= 8 && a + b + c !== 100 && apart([a / 200, (a + d) / 200, (a + b + c) / 200, a / (a + b + c), a / (a + d)], 0.012) && apart([(a + b + d + e) / 200, (b + e) / 200, (a + b) / 200, (a + d) / 200, (c + f) / 200], 0.012); },
    build: ({ a, b, c, d, e }) => {
      const f = 200 - a - b - c - d - e;
      return {
        prompt: `${DATA}200 bài thi được xếp theo môn và mức điểm.`,
        fig: table(['Giỏi', 'Khá', 'Dưới khá'], ['Toán', 'Văn'], [[a, b, c], [d, e, f]]),
        steps: [
          numQ('joint', 'K', 'Xác suất rút được bài Toán đạt mức giỏi?', a / 200, '0.1 2.4', 'Chia cho mọi bài thi.',
            [`${a} bài Toán giỏi trong 200 bài.`, 'Một ô, so với ô tổng.', 'Đồng thời: ô giao / tổng toàn bộ.', `${a}/200 = ${pc(a / 200)}`, 'Nhỏ hơn cả tỷ lệ bài Toán lẫn tỷ lệ bài giỏi.'],
            { pct: true, wrongs: [['conditional-instead', a / (a + b + c), 'Chia cho số bài Toán', 'Đó là: trong bài Toán, bao nhiêu giỏi.'], ['joint-vs-marginal', (a + d) / 200, 'Lấy cả cột “Giỏi”', 'Cột còn gồm bài Văn.']] }),
          numQ('pass', 'K', 'Xác suất rút được bài từ khá trở lên, môn nào cũng được?', (a + b + d + e) / 200, '0.1 0.2 1.1 1.2 2.1 2.2', 'Hai cột nào thỏa?',
            [`Giỏi ${a + d}, khá ${b + e}.`, 'Hai cột đầu.', 'Cộng hai biên rời nhau.', `(${a + d} + ${b + e})/200 = ${pc((a + b + d + e) / 200)}`, `Bù với ${c + f} bài dưới khá.`, 'Bỏ qua môn học nghĩa là cộng qua mọi hàng.'],
            { pct: true, wrongs: [['cell-missed', (b + e) / 200, 'Quên bài giỏi', 'Giỏi cũng là từ khá trở lên.'], ['cell-missed', (a + b) / 200, 'Quên bài Văn', 'Đề nói môn nào cũng được.']] })
        ]
      };
    }
  },
  {
    id: '2.4-S2-b', level: 'S2', context: 'hai trường cùng tỷ lệ', structure: 'same-marginals', skills: ['product-assumed', 'unpaired-data', 'joint-vs-marginal'],
    sample: { r: 40, k: 30, x: 25, y: 8 },
    draw: drawFrom({ r: span(30, 60, 5), k: span(25, 55, 5), x: span(16, 45), y: span(3, 18) }),
    valid: ({ r, k, x, y }) => x < Math.min(r, k) - 1 && y > Math.max(0, r + k - 100) && x > y + 10 && r !== k && apart([x / 100, y / 100, r * k / 1e4, (r - x) / 100, (k - x) / 100, (r + k - x) / 100, (r + k - y) / 100, (r + k) / 100], 0.008),
    build: ({ r, k, x, y }) => ({
      prompt: `${DATA}Trường 1 và trường 2, mỗi trường 100 bạn, đều có ${r} bạn chơi thể thao và ${k} bạn học nhạc. Trường 1 có ${x} bạn làm cả hai, trường 2 có ${y} bạn làm cả hai.`,
      fig: T(['', 'Thể thao', 'Nhạc', 'Cả hai', 'Ít nhất một'], [['Trường 1', r, k, x, `=${r + k - x}`], ['Trường 2', r, k, y, `=${r + k - y}`]]),
      steps: [
        numQ('any1', 'K', 'Trường 1: xác suất một bạn làm ít nhất một việc?', (r + k - x) / 100, 'r0', 'Cộng hai biên rồi trừ ô giao.',
          [`${r}, ${k}, chung ${x}.`, 'Hàng “Trường 1”.', 'Hợp = biên + biên − giao.', `(${r} + ${k} − ${x})/100 = ${r + k - x}%`, `Không vượt ${r + k}%.`],
          { pct: true, wrongs: [['joint-vs-marginal', (r + k) / 100, 'Cộng hai biên', 'Bạn làm cả hai bị tính hai lần.']] }),
        numQ('any2', 'K', 'Trường 2 thì sao?', (r + k - y) / 100, 'r1', 'Chỉ ô giao khác.',
          [`${r}, ${k}, chung ${y}.`, 'Hàng “Trường 2”.', 'Cùng công thức.', `(${r} + ${k} − ${y})/100 = ${r + k - y}%`, 'Ít người trùng nên hợp lớn hơn.'],
          { pct: true, wrongs: [['product-assumed', (r + k - x) / 100, 'Lấy kết quả trường 1', 'Cùng biên nhưng khác ô giao.'], ['joint-vs-marginal', (r + k) / 100, 'Cộng hai biên', 'Bạn làm cả hai bị tính hai lần.']] }),
        pickQ('say', 'C', `Chỉ biết ${r}% chơi thể thao và ${k}% học nhạc, có tính được tỷ lệ làm cả hai không?`, [['Không, hai trường này là phản ví dụ', null, 'Đúng: cùng biên, khác phân phối đồng thời.'], [`Có, bằng ${r}% × ${k}%`, 'product-assumed', 'Chỉ đúng khi độc lập; cả hai trường đều khác số này.'], ['Có, bằng số nhỏ hơn trong hai số', 'unpaired-data', 'Đó chỉ là mức lớn nhất có thể.']],
          'c1 c2 c3', 'Hai trường giống nhau ở đâu, khác nhau ở đâu?',
          [`Cùng ${r} và ${k}, nhưng ${x} khác ${y}.`, 'Hai cột đầu giống, cột “Cả hai” khác.', 'Hai biên không quyết định phân phối đồng thời.', 'Từ cùng hai biên dựng được nhiều bảng.', 'Nếu biết thêm hai việc độc lập thì mới tính được.', 'Tự dựng bảng thứ ba có cùng biên.', 'Muốn biết ô giao thì phải hỏi cùng một người cả hai câu.'])
      ]
    })
  },
  {
    id: '2.4-S2-c', level: 'S2', context: 'bàn thắng hai đội', structure: 'compare-event', skills: ['cell-missed', 'wrong-marginal', 'joint-vs-marginal'],
    sample: { a: 6, b: 14, c: 5, d: 17, e: 10, f: 9, g: 12, h: 9 },
    draw: drawFrom({ a: span(6, 16), b: span(6, 16), c: span(3, 12), d: span(8, 20), e: span(8, 18), f: span(4, 12), g: span(6, 18), h: span(5, 16) }),
    valid: ({ a, b, c, d, e, f, g, h }) => { const i = 100 - a - b - c - d - e - f - g - h; return i >= 3 && apart([d + g + h, b + c + f, g + h, d + g, a + e + i, g + h + i, d + e + f].map((v) => v / 100), 0.008); },
    build: ({ a, b, c, d, e, f, g, h }) => {
      const i = 100 - a - b - c - d - e - f - g - h;
      return {
        prompt: `${DATA}100 trận, X là số bàn của đội nhà, Y là số bàn của đội khách, mỗi đội ghi 0, 1 hoặc 2 bàn.`,
        fig: table(['Y = 0', 'Y = 1', 'Y = 2'], ['X = 0', 'X = 1', 'X = 2'], [[a, b, c], [d, e, f], [g, h, i]]),
        steps: [
          numQ('win', 'K', 'P(đội nhà thắng) = P(X > Y) bằng bao nhiêu?', (d + g + h) / 100, '1.1 2.1 2.2', 'Tìm mọi ô có X lớn hơn Y.',
            ['(1; 0), (2; 0), (2; 1).', 'Ba ô dưới đường chéo.', 'Kiểm từng ô rồi cộng.', `(${d} + ${g} + ${h})/100 = ${d + g + h}%`, 'Ô (1; 1) là hòa, không tính.'],
            { pct: true, wrongs: [['cell-missed', (g + h) / 100, 'Bỏ sót ô (1; 0)', 'Thắng 1–0 cũng là thắng.'], ['wrong-marginal', (b + c + f) / 100, 'Lấy các ô trên đường chéo', 'Đó là đội khách thắng.'], ['wrong-marginal', (g + h + i) / 100, 'Cộng hàng X = 2', 'Ô (2; 2) là hòa.']] }),
          numQ('draw', 'K', 'P(hòa) bằng bao nhiêu?', (a + e + i) / 100, '0.1 1.2 2.3', 'Hai đội ghi bằng nhau.',
            ['(0; 0), (1; 1), (2; 2).', 'Ba ô trên đường chéo chính.', 'X = Y là một tập ô.', `(${a} + ${e} + ${i})/100 = ${a + e + i}%`, `Thắng, hòa, thua cộng lại: ${d + g + h} + ${a + e + i} + ${b + c + f} = 100.`, 'Câu hỏi so hai biến luôn cần bảng đồng thời, hai biên là chưa đủ.'],
            { pct: true, wrongs: [['cell-missed', a / 100, 'Chỉ lấy 0–0', 'Còn 1–1 và 2–2.'], ['joint-vs-marginal', (d + e + f) / 100, 'Lấy cả hàng X = 1', 'Đó là P(X = 1).']] })
        ]
      };
    }
  },
  {
    id: '2.4-S3-a', level: 'S3', transfer: true, context: 'hai đặc trưng của mô hình AI', structure: 'empty-cell', skills: ['unpaired-data', 'conditional-instead', 'cell-missed'],
    sample: { a: 95, b: 45, c: 20, d: 15 },
    draw: drawFrom({ a: span(60, 120, 5), b: span(30, 70, 5), c: span(20, 50, 5), d: span(15, 45, 5) }),
    valid: ({ a, b, c, d }) => { const n = a + b + c + d; return n >= 160 && apart([d / n, (b + d) / n, (c + d) / n, d / (c + d), c / n], 0.015); },
    build: ({ a, b, c, d }) => {
      const n = a + b + c + d;
      return {
        prompt: `${DATA}${n} ảnh huấn luyện, chia theo hai đặc trưng: độ sáng (tối, sáng, chói) và độ nét (mờ, nét).`,
        fig: table(['Mờ', 'Nét'], ['Tối', 'Sáng', 'Chói'], [[c, d], [b, a], [0, 0]]),
        steps: [
          numQ('joint', 'K', 'P(tối và nét) theo dữ liệu này là bao nhiêu?', d / n, '0.2 3.3', 'Ô giao chia cho mọi ảnh.',
            [`${d} ảnh tối và nét trong ${n} ảnh.`, 'Một ô, so với ô tổng.', 'Đồng thời: ô / tổng toàn bộ.', `${d}/${n} = ${pc(d / n)}`, 'Nhỏ hơn P(tối).'],
            { pct: true, wrongs: [['conditional-instead', d / (c + d), 'Chia cho số ảnh tối', 'Đó là P(nét | tối).'], ['joint-vs-marginal', (c + d) / n, 'Lấy cả hàng “Tối”', 'Hàng còn gồm ảnh mờ.']] }),
          numQ('dark', 'K', 'P(tối) bằng bao nhiêu?', (c + d) / n, '0.1 0.2 0.3', 'Cộng theo độ nét.',
            [`${c} ảnh mờ, ${d} ảnh nét.`, 'Hàng “Tối”.', 'Biên: cộng qua biến kia.', `(${c} + ${d})/${n} = ${pc((c + d) / n)}`, 'Ba hàng cộng lại 100%.'],
            { pct: true, wrongs: [['joint-vs-marginal', c / n, 'Chỉ lấy ô mờ', 'Hàng còn ảnh nét.']] }),
          pickQ('act', 'T', 'Hàng “Chói” toàn số 0. Đưa mô hình ra dùng ngoài trời nắng thì sao?', [['Phải thu thêm ảnh chói rồi mới đánh giá', null, 'Đúng: chưa có dữ liệu thì chưa biết gì về vùng đó.'], ['Yên tâm, vì ảnh chói có xác suất 0', 'cell-missed', 'Số 0 chỉ nói mẫu này chưa có, không nói ngoài đời không có.'], ['Suy từ hai biên của ảnh tối và ảnh sáng', 'unpaired-data', 'Dữ liệu ở vùng khác không cho biết vùng này.']],
            'r2', 'Mô hình đã thấy ảnh chói nào chưa?',
            ['0 ảnh chói.', 'Hàng “Chói”.', 'Phân phối đồng thời của mẫu chỉ mô tả vùng đã lấy mẫu.', 'Mô hình học ở vùng này rồi dùng ở vùng khác là đoán mò.', 'Nếu chắc chắn máy chỉ chạy trong nhà thì hàng trống không gây hại.', 'Liệt kê các ô trống trước khi triển khai.', 'Ô trống là câu hỏi cần trả lời, không phải tin tốt.'])
        ]
      };
    }
  },
  {
    id: '2.4-S3-b', level: 'S3', transfer: true, context: 'ghép nhật ký hai hệ thống', structure: 'pairing', skills: ['unpaired-data', 'product-assumed', 'joint-vs-marginal'],
    sample: { r: 20, k: 15, j: 12 },
    draw: drawFrom({ r: span(12, 30), k: span(10, 28), j: span(6, 24) }),
    valid: ({ r, k, j }) => j < Math.min(r, k) - 1 && r !== k && j > 2 * r * k / 100 && apart([j / 100, r * k / 1e4, (r + k - j) / 100, (r + k) / 100, Math.min(r, k) / 100], 0.008),
    build: ({ r, k, j }) => ({
      prompt: `${DATA}Báo cáo của kho ghi ${r}% đơn thiếu hàng. Báo cáo của vận chuyển ghi ${k}% đơn giao trễ. Sau đó ghép theo mã đơn: ${j}% đơn vừa thiếu hàng vừa giao trễ.`,
      fig: F([['Thiếu hàng', `${r}%`], ['Giao trễ', `${k}%`], ['Nếu coi độc lập', `=${pc(r * k / 1e4)}`], ['Ghép thật', `${j}%`], ['Có ít nhất một vấn đề', `=${r + k - j}%`]]),
      steps: [
        pickQ('before', 'C', 'Trước khi ghép, hai báo cáo có cho biết tỷ lệ đơn gặp cả hai vấn đề không?', [['Không, chúng không cho biết đơn nào trùng đơn nào', null, 'Đúng: cần ghép theo cùng một mã đơn.'], [`Có, bằng tích ${r}% × ${k}%`, 'product-assumed', 'Tích chỉ đúng khi hai việc độc lập.'], [`Có, bằng ${Math.min(r, k)}%, số nhỏ hơn`, 'unpaired-data', 'Đó là mức lớn nhất có thể.']],
          '0 1', 'Hai báo cáo có chung mã đơn không?',
          [`Hai tỷ lệ riêng: ${r}% và ${k}%.`, 'Hai ô đầu là hai biên.', 'Hai biên không quyết định ô giao.', 'Đơn trễ có thể trùng nhiều hoặc ít với đơn thiếu hàng.', 'Nếu một báo cáo ghi cả hai cột cho từng đơn thì tính được ngay.', 'Thử dựng hai bảng cùng biên.']),
        numQ('any', 'K', 'Sau khi ghép: bao nhiêu phần trăm đơn có ít nhất một vấn đề?', (r + k - j) / 100, '0 1 3 4', 'Cộng hai biên, trừ phần đã ghép được.',
          [`${r}%, ${k}%, chung ${j}%.`, 'Ô cuối.', 'Hợp = biên + biên − giao.', `${r}% + ${k}% − ${j}% = ${r + k - j}%`, `Không nhỏ hơn ${Math.max(r, k)}%.`],
          { pct: true, wrongs: [['joint-vs-marginal', (r + k) / 100, 'Cộng hai biên', 'Đơn gặp cả hai bị tính hai lần.'], ['product-assumed', (r + k) / 100 - r * k / 1e4, 'Dùng tích thay cho phần ghép', `Phần chung thật là ${j}%.`]] }),
        pickQ('act', 'T', `Phần chung thật là ${j}%, còn nếu độc lập chỉ ${pc(r * k / 1e4)}. Nên làm gì tiếp?`, [['Xem quy trình chung của các đơn gặp cả hai vấn đề', null, 'Đúng: hai việc đi cùng nhau nhiều hơn mức ngẫu nhiên.'], ['Kết luận thiếu hàng gây ra giao trễ', 'unpaired-data', 'Đi cùng nhau chưa cho biết nguyên nhân.'], ['Xử lý hai vấn đề hoàn toàn riêng rẽ', 'product-assumed', 'Dữ liệu cho thấy chúng liên quan.']],
          '2 3', 'Phần ghép thật lớn hơn hay nhỏ hơn mức độc lập?',
          [`${j}% so với ${pc(r * k / 1e4)}.`, 'Hai ô giữa.', 'So ô giao thật với tích hai biên.', 'Chênh lớn nên hai việc phụ thuộc; có thể cùng do một kho quá tải.', 'Nếu hai số gần bằng nhau thì xử lý riêng là hợp lý.', 'Tách theo kho rồi so lại.', 'Ghép dữ liệu cho biết có liên quan, còn vì sao thì phải điều tra.'])
      ]
    })
  },
  {
    id: '2.4-S3-c', level: 'S3', transfer: true, context: 'kho chung hai cửa hàng', structure: 'shared-reserve', skills: ['product-assumed', 'joint-vs-marginal', 'cell-missed'],
    sample: { r: 20, k: 25, j: 2 },
    draw: drawFrom({ r: span(14, 35), k: span(14, 35), j: span(1, 14) }),
    valid: ({ r, k, j }) => j < Math.min(r, k) - 6 && r !== k && j < r * k / 100 - 1 && j <= 4 && apart([j / 100, r * k / 1e4, (r + k - 2 * j) / 100, (r + k - j) / 100, (r + k) / 100], 0.008),
    build: ({ r, k, j }) => ({
      prompt: `${DATA}Ghi 100 ngày. Cửa hàng 1 hết hàng sớm ${r} ngày, cửa hàng 2 hết hàng sớm ${k} ngày, cả hai cùng hết sớm ${j} ngày. Mỗi thùng dự phòng cứu được một cửa hàng trong một ngày.`,
      fig: T(['', 'CH2 hết sớm', 'CH2 đủ', 'Tổng'], [['CH1 hết sớm', j, `=${r - j}`, r], ['CH1 đủ', `=${k - j}`, `=${100 - r - k + j}`, 100 - r], ['Tổng', k, 100 - k, 100]]),
      steps: [
        numQ('one', 'K', 'Xác suất trong một ngày có đúng một cửa hàng hết sớm?', (r + k - 2 * j) / 100, '0.2 1.1', 'Hai ô nào có đúng một chữ “hết sớm”?',
          [`Chỉ cửa hàng 1: ${r - j}. Chỉ cửa hàng 2: ${k - j}.`, 'Hai ô lệch đường chéo.', 'Cộng hai ô rời nhau.', `(${r - j} + ${k - j})/100 = ${r + k - 2 * j}%`, `Thêm ${j} ngày cả hai thì được ${r + k - j}%.`],
          { pct: true, wrongs: [['joint-vs-marginal', (r + k) / 100, 'Cộng hai biên', `${j} ngày cả hai cùng hết bị tính hai lần, mà lại không thuộc câu hỏi.`], ['cell-missed', (r + k - j) / 100, 'Tính cả ngày hai nơi cùng hết', 'Đề hỏi đúng một cửa hàng.']] }),
        numQ('fail', 'K', 'Hai cửa hàng dùng chung một thùng dự phòng. Xác suất thùng đó không đủ?', j / 100, '0.1', 'Khi nào cần hai thùng cùng lúc?',
          [`${j} ngày cả hai cùng hết.`, 'Ô giao.', 'Thiếu khi cả hai cùng cần.', `${j}/100 = ${j}%`, 'Không vượt biên nhỏ hơn.'],
          { pct: true, wrongs: [['product-assumed', r * k / 1e4, 'Nhân hai biên', 'Bảng cho biết ô giao thật, không cần giả định độc lập.'], ['joint-vs-marginal', (r + k - j) / 100, 'Tính ngày có ít nhất một nơi hết', 'Một thùng đủ cho một nơi.']] }),
        pickQ('act', 'T', 'Nên mua hai thùng riêng hay một thùng dùng chung?', [['Một thùng chung, vì hiếm khi cả hai cùng cần', null, `Đúng: chỉ ${j}% ngày bị thiếu.`], [`Hai thùng riêng, vì tổng tỷ lệ hết hàng tới ${r + k}%`, 'joint-vs-marginal', 'Tổng hai biên không cho biết chúng có xảy ra cùng ngày không.'], ['Một thùng chung, và tính như hai cửa hàng độc lập', 'product-assumed', 'Kết luận trùng nhưng lý do sai: hai nơi ít trùng ngày hơn mức độc lập.']],
          '0.1', 'Cái gì quyết định thùng chung có đủ không?',
          [`Cùng hết: ${j}%; nếu độc lập sẽ là ${pc(r * k / 1e4)}.`, 'Ô giao.', 'Quyết định dựa vào phân phối đồng thời, không dựa vào hai biên.', 'Hai nơi thường hết hàng vào những ngày khác nhau nên chia sẻ được.', 'Nếu cả hai cùng hết vào ngày lễ thì thùng chung vô ích.', 'Xem các ngày trong ô giao có gì đặc biệt.', 'Cần cân thêm chi phí chở thùng qua lại.'])
      ]
    })
  },
  {
    id: '2.4-F-a', level: 'F', context: 'đọc chỗ ngồi', structure: 'base-cell', skills: ['joint-vs-marginal', 'wrong-marginal', 'unsure'],
    sample: { a: 14, b: 11, c: 17, d: 23 },
    draw: drawFrom({ a: span(11, 40), b: span(11, 40), c: span(11, 40), d: span(11, 40) }),
    valid: ({ a, b, c, d }) => new Set([a, b, c, d]).size === 4,
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Bàn đầu có ${a} bạn đeo kính, ${b} bạn không. Bàn cuối có ${c} bạn đeo kính, ${d} bạn không. Bảng ghi lại đúng các số này.`,
      fig: T(['', 'Đeo kính', 'Không kính'], [['Bàn đầu', a, b], ['Bàn cuối', c, d]]),
      steps: [numQ('cross', 'K', 'Bao nhiêu bạn ngồi bàn cuối và đeo kính?', c, '1.1', 'Tìm hàng trước, rồi tìm cột.',
        ['Hàng “Bàn cuối”, cột “Đeo kính”.', 'Một ô.', '“Và” là chỗ hàng gặp cột.', `Ô giao: ${c}`, 'Đọc lại hai nhãn.', 'Ô giao trả lời câu hỏi có hai điều kiện.'],
        { unit: 'bạn', wrongs: [['joint-vs-marginal', a + c, 'Cộng cả cột “Đeo kính”', 'Cột còn gồm bàn đầu.'], ['wrong-marginal', b, 'Đọc nhầm hàng và cột', 'Đó là bàn đầu, không kính.']] })]
    })
  },
  {
    id: '2.4-F-b', level: 'F', context: 'cộng một cột', structure: 'base-column', skills: ['wrong-marginal', 'joint-vs-marginal', 'unsure'],
    sample: { a: 13, b: 21, c: 18, d: 9 },
    draw: drawFrom({ a: span(6, 30), b: span(6, 30), c: span(6, 30), d: span(6, 30) }),
    valid: ({ a, b, c, d }) => a + c > 9 && apart([a + c, a + b, c + d, b + d, a, c], 0.5),
    build: ({ a, b, c, d }) => ({
      prompt: `${DATA}Bảng đếm vé theo buổi và loại ghế.`,
      fig: T(['', 'Ghế thường', 'Ghế đôi'], [['Buổi chiều', a, b], ['Buổi tối', c, d]]),
      steps: [numQ('col', 'K', 'Tất cả có bao nhiêu vé ghế thường?', a + c, '0.1 1.1', 'Buổi nào cũng tính.',
        [`Chiều ${a}, tối ${c}.`, 'Cả cột “Ghế thường”.', 'Bỏ qua buổi: cộng dọc cột.', `${a} + ${c} = ${a + c}`, 'Không cộng sang cột bên.', 'Tổng cột chính là phân phối biên trước khi chia.'],
        { unit: 'vé', wrongs: [['wrong-marginal', a + b, 'Cộng hàng “Buổi chiều”', 'Đó là vé buổi chiều.'], ['joint-vs-marginal', a, 'Chỉ lấy buổi chiều', 'Còn buổi tối.']] })]
    })
  },
  {
    id: '2.4-F-c', level: 'F', context: 'đổi số đếm ra phần trăm', structure: 'base-divide', skills: ['conditional-instead', 'unsure', 'joint-vs-marginal'],
    sample: { a: 9, b: 21, c: 12 },
    draw: drawFrom({ a: span(4, 24), b: span(8, 30), c: span(8, 30) }),
    valid: ({ a, b, c }) => a + b + c <= 55 && apart([a / 60, a / (a + b), a / (a + c), (a + b) / 60], 0.02),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}60 chiếc xe được đếm theo màu và loại.`,
      fig: T(['', 'Xe con', 'Xe tải'], [['Trắng', a, b], ['Màu khác', c, 60 - a - b - c]]),
      steps: [numQ('pct', 'K', 'Xe con màu trắng chiếm bao nhiêu phần trăm mọi xe?', a / 60, '0.1', 'Mẫu số là mọi xe trong bảng.',
        [`${a} xe trong 60 xe.`, 'Một ô so với cả bảng.', 'Phần trăm trên toàn bộ: chia cho tổng.', `${a}/60 = ${pc(a / 60)}`, 'Bốn ô cộng lại 100%.', 'Đổi cả bảng như vậy ra phân phối đồng thời.'],
        { pct: true, wrongs: [['conditional-instead', a / (a + b), 'Chia cho số xe trắng', 'Đề nói “mọi xe”.'], ['conditional-instead', a / (a + c), 'Chia cho số xe con', 'Đề nói “mọi xe”.']] })]
    })
  }
];
export default templates;

const GRID = (rows) => table(['Lỗi', 'Tốt'], ['Chậm', 'Nhanh'], rows, false);
export const contrasts = {
  'joint-vs-marginal': {
    title: 'Một ô và cả cột', cases: [
      { name: 'Chậm và lỗi', fig: GRID([[15, 25], [5, 55]]), hl: '0.1', text: '15/100: đủ hai điều kiện.' },
      { name: 'Lỗi', fig: GRID([[15, 25], [5, 55]]), hl: '0.1 1.1', text: '(15 + 5)/100: chỉ cần lỗi, nhanh hay chậm đều tính.' }],
    ask: 'Đề nêu một điều kiện hay hai?'
  },
  'product-assumed': {
    title: 'Cùng hai biên, khác ô giao', cases: [
      { name: 'Bảng 1', fig: GRID([[10, 30], [15, 45]]), hl: '0.1 0.3 2.1', text: 'Biên 40 và 25, ô giao 10: đúng bằng tích.' },
      { name: 'Bảng 2', fig: GRID([[22, 18], [3, 57]]), hl: '0.1 0.3 2.1', text: 'Vẫn biên 40 và 25, nhưng ô giao 22.' }],
    ask: 'Ô giao được đếm thật hay do bạn tự nhân ra?'
  },
  'conditional-instead': {
    title: 'Mẫu số là toàn bộ hay một hàng', cases: [
      { name: 'Trên toàn bộ', fig: GRID([[15, 25], [5, 55]]), hl: '0.1 2.3', text: '15/100 = 15%.' },
      { name: 'Trong hàng “Chậm”', fig: GRID([[15, 25], [5, 55]]), hl: 'r0', text: '15/40 = 37,5%: câu hỏi khác.' }],
    ask: 'Đề có chữ “trong số …” không?'
  }
};
contrasts['wrong-marginal'] = contrasts['joint-vs-marginal'];
contrasts['cell-missed'] = contrasts['joint-vs-marginal'];
contrasts['unpaired-data'] = contrasts['product-assumed'];
contrasts.default = contrasts['joint-vs-marginal'];
