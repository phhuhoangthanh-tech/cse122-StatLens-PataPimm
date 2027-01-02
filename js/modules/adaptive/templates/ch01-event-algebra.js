/** Bài 1.2 · Phép toán biến cố và De Morgan. 10 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, C, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, pc } from './steps.js';

export const errors = {
  'union-as-intersection': { dim: 'C', label: 'Nhầm “ít nhất một” với “cả hai”' },
  'double-count': { dim: 'K', label: 'Cộng hai nhóm mà không trừ phần chung' },
  'exactly-one': { dim: 'C', label: 'Nhầm “ít nhất một” với “đúng một”' },
  'demorgan': { dim: 'C', label: 'Nhầm “không cái nào” với “không cả hai cùng lúc”' },
  'only-part': { dim: 'K', label: 'Lấy cả nhóm A thay vì phần chỉ thuộc A' },
  'disjoint-assumed': { dim: 'C', label: 'Tự coi hai biến cố là xung khắc', root: 'double-count' }
};
const DATA = 'Dữ liệu giả lập. ';
const q = (v) => `=${v}`;
/** Các số đếm khác nhau từng đôi một thì mỗi cách sai cho một con số riêng. */
const distinct = (...values) => new Set(values).size === values.length;
/** Bảng 2×2 của hai nhóm; ô suy ra được che tới khi một bước tô tới. */
const grid = (A, B2, { N, a, b, ab }) => T(['', B2, `Không ${B2.toLowerCase()}`, 'Tổng'], [[A, ab, q(a - ab), a], [`Không ${A.toLowerCase()}`, q(b - ab), q(N - a - b + ab), N - a], ['Tổng', b, N - b, N]]);

const templates = [
  {
    id: '1.2-S1-a', level: 'S1', context: 'lớp ngoại ngữ', structure: 'two-way-union', skills: ['double-count', 'union-as-intersection', 'exactly-one'],
    sample: { N: 90, a: 40, b: 30, ab: 14 },
    draw: drawFrom({ N: [80, 90, 100, 120], a: span(25, 50, 5), b: span(20, 45, 5), ab: span(5, 19) }),
    valid: ({ N, a, b, ab }) => a + b < N && ab < Math.min(a, b) && distinct(a + b - ab, a + b, ab, a + b - 2 * ab, a, b, N - a - b + ab, a - ab, b - ab),
    build: ({ N, a, b, ab }) => ({
      prompt: `${DATA}Lớp ${N} bạn: ${a} bạn học tiếng Anh, ${b} bạn học tiếng Nhật, ${ab} bạn học cả hai.`,
      fig: grid('Tiếng Anh', 'Tiếng Nhật', { N, a, b, ab }),
      steps: [
        pickQ('which', 'C', '“Học ít nhất một thứ tiếng” gồm những ô nào?', [['Cả hai, chỉ Anh, chỉ Nhật', null, 'Đúng: chỉ loại ô không học thứ tiếng nào.'], ['Chỉ ô cả hai', 'union-as-intersection', 'Đó là phép giao, “cả hai”.'], ['Chỉ Anh và chỉ Nhật', 'exactly-one', 'Đó là “đúng một thứ tiếng”. Bạn học cả hai vẫn thỏa “ít nhất một”.']],
          '0.1 0.2 1.1', 'Bạn học cả hai có thỏa “ít nhất một” không?',
          ['Bốn ô của bảng, mỗi bạn nằm đúng một ô.', 'Ba ô được tô.', '“Ít nhất một” là phép hợp: A ∪ B.', 'Một bạn thỏa khi học Anh, học Nhật, hoặc cả hai.', 'Nếu đề nói “đúng một”, ô chung mới bị loại.', 'Ô duy nhất bị loại là góc “không, không”.']),
        numQ('union', 'K', 'Có bao nhiêu bạn học ít nhất một thứ tiếng?', a + b - ab, '0.1 0.2 1.1', 'Cộng hai nhóm rồi bỏ phần bị đếm hai lần.',
          [`|A| = ${a}, |B| = ${b}, phần chung ${ab}.`, 'Ba ô rời nhau được tô.', '|A ∪ B| = |A| + |B| − |A ∩ B|.', `${a} + ${b} − ${ab} = ${a + b - ab}`, `Cộng ba ô: ${a - ab} + ${ab} + ${b - ab} = ${a + b - ab}.`, `Trừ ${ab} vì các bạn học cả hai đã có mặt trong cả hai danh sách.`],
          { unit: 'bạn', wrongs: [['double-count', a + b, `Cộng ${a} + ${b}`, `${ab} bạn học cả hai bị đếm hai lần.`], ['union-as-intersection', ab, 'Lấy phần chung', 'Đó là “cả hai”.'], ['exactly-one', a + b - 2 * ab, 'Bỏ hẳn phần chung', 'Bạn học cả hai vẫn học ít nhất một.']],
            split: [numQ('times', 'K', `Khi cộng ${a} + ${b}, mỗi bạn học cả hai bị đếm mấy lần?`, 2, '0.1', 'Bạn đó có tên trong mấy danh sách?', [`${ab} bạn học cả hai.`, 'Ô chung nằm trong cả hàng Anh lẫn cột Nhật.', 'Mỗi danh sách đếm một lần.', '1 + 1 = 2', 'Lấy tên một bạn rồi dò từng danh sách.'], { unit: 'lần', wrongs: [['double-count', 1, 'Cho là một lần', 'Bạn đó có tên trong cả hai danh sách.']] })] })
      ]
    })
  },
  {
    id: '1.2-S1-b', level: 'S1', context: 'vé phim và bắp nước', structure: 'only-a', skills: ['only-part', 'union-as-intersection', 'exactly-one'],
    sample: { N: 60, a: 36, b: 22, ab: 13 },
    draw: drawFrom({ N: [50, 60, 70, 80], a: span(20, 40), b: span(12, 30), ab: span(4, 18) }),
    valid: ({ N, a, b, ab }) => a + b - ab < N - 3 && ab < Math.min(a, b) - 2 && distinct(a, b, ab, a - ab, b - ab, a + b - 2 * ab, a + b - ab, N - a),
    build: ({ N, a, b, ab }) => ({
      prompt: `${DATA}${N} khách vào rạp: ${a} khách mua bắp, ${b} khách mua nước, ${ab} khách mua cả hai.`,
      fig: B([['Mua bắp', a], ['Mua nước', b], ['Mua cả hai', ab], ['Chỉ mua bắp', a - ab, true], ['Chỉ mua nước', b - ab, true]]),
      steps: [
        numQ('onlyA', 'K', 'Bao nhiêu khách mua bắp mà không mua nước?', a - ab, '0 2 3', 'Trong số khách mua bắp, có người mua cả nước.',
          [`${a} khách mua bắp, ${ab} trong số đó mua cả nước.`, 'Cắt thanh “Mua cả hai” khỏi thanh “Mua bắp”.', 'A ∖ B là phần của A nằm ngoài B.', `${a} − ${ab} = ${a - ab}`, `${a - ab} + ${ab} = ${a}.`],
          { unit: 'khách', wrongs: [['only-part', a, 'Lấy mọi khách mua bắp', `Còn lẫn ${ab} khách mua cả nước.`], ['union-as-intersection', ab, 'Lấy khách mua cả hai', 'Những khách này có mua nước.'], ['only-part', b - ab, 'Lấy phần chỉ mua nước', 'Đó là chiều ngược lại, B ∖ A.']] }),
        numQ('one', 'K', 'Bao nhiêu khách mua đúng một món?', a + b - 2 * ab, '3 4', 'Cộng hai phần “chỉ”.',
          [`Chỉ bắp ${a - ab}, chỉ nước ${b} − ${ab} = ${b - ab}.`, 'Hai thanh cuối, không có phần chung.', 'A △ B = (A ∖ B) ∪ (B ∖ A), hai phần rời nhau.', `${a - ab} + ${b - ab} = ${a + b - 2 * ab}`, `Thêm ${ab} khách mua cả hai thì được hợp: ${a + b - ab}.`, 'Tặng phiếu “mua thêm món còn lại” thì gửi đúng nhóm này.'],
          { unit: 'khách', wrongs: [['exactly-one', a + b - ab, 'Tính hợp', 'Hợp còn gồm khách mua cả hai món.'], ['double-count', a + b, `Cộng ${a} + ${b}`, 'Khách mua cả hai bị đếm hai lần, mà họ không thuộc nhóm này.']] })
      ]
    })
  },
  {
    id: '1.2-S1-c', level: 'S1', context: 'thiết bị trong nhà', structure: 'complement-grid', skills: ['demorgan', 'double-count', 'only-part'],
    sample: { N: 50, a: 20, b: 15, ab: 6 },
    draw: drawFrom({ N: [40, 50, 60], a: span(12, 28), b: span(8, 22), ab: span(3, 9) }),
    valid: ({ N, a, b, ab }) => a + b < N - 2 && ab < Math.min(a, b) - 2 && distinct(N - a - b + ab, N - ab, N - a - b, a + b - ab, N - a, ab),
    build: ({ N, a, b, ab }) => ({
      prompt: `${DATA}Trong ${N} căn hộ, ${a} căn có robot hút bụi, ${b} căn có máy lọc khí, ${ab} căn có cả hai.`,
      fig: B([['Mọi căn hộ', N], ['Có robot', a], ['Có máy lọc', b], ['Có cả hai', ab], ['Có ít nhất một', a + b - ab, true], ['Không có máy nào', N - a - b + ab, true]]),
      steps: [
        numQ('union', 'K', 'Bao nhiêu căn có ít nhất một thiết bị?', a + b - ab, '1 2 3 4', 'Cộng rồi trừ phần chung.',
          [`${a} căn, ${b} căn, chung ${ab} căn.`, 'Hai thanh nhóm ghép lại, bớt phần chung.', '|A ∪ B| = |A| + |B| − |A ∩ B|.', `${a} + ${b} − ${ab} = ${a + b - ab}`, `Không vượt ${N}.`],
          { unit: 'căn', wrongs: [['double-count', a + b, 'Quên trừ phần chung', `${ab} căn bị đếm hai lần.`], ['union-as-intersection', ab, 'Lấy phần chung', 'Đó là có cả hai.']] }),
        numQ('none', 'K', 'Bao nhiêu căn không có thiết bị nào?', N - a - b + ab, '0 4 5', 'Bỏ khỏi tổng những căn có ít nhất một.',
          [`Tổng ${N} căn, ${a + b - ab} căn có ít nhất một.`, 'Phần còn lại của thanh “Mọi căn hộ”.', '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ: không A và cũng không B.', `${N} − ${a + b - ab} = ${N - a - b + ab}`, 'Bốn phần rời nhau cộng lại phải đủ tổng.', '“Không thiết bị nào” là phần bù của “ít nhất một”.'],
          { unit: 'căn', wrongs: [['demorgan', N - ab, `Tính ${N} − ${ab}`, 'Đó là “không có đồng thời cả hai”, vẫn gồm căn có đúng một thiết bị.'], ['double-count', N - a - b, `Tính ${N} − ${a} − ${b}`, 'Phần chung bị trừ hai lần.'], ['only-part', N - a, 'Chỉ bỏ căn có robot', 'Còn lẫn căn có máy lọc khí.']] })
      ]
    })
  },
  {
    id: '1.2-S2-a', level: 'S2', context: 'lỗi ứng dụng Android và iOS', structure: 'demorgan-pair', skills: ['demorgan', 'exactly-one', 'double-count'],
    sample: { N: 250, a: 70, b: 50, ab: 24 },
    draw: drawFrom({ N: [150, 200, 250, 300], a: span(40, 90, 5), b: span(30, 80, 5), ab: span(8, 28, 4) }),
    valid: ({ N, a, b, ab }) => a + b < N && ab < Math.min(a, b) - 5 && distinct(N - ab, N - a - b + ab, a + b - 2 * ab, a + b - ab, N - a - b, ab),
    build: ({ N, a, b, ab }) => {
      const none = N - a - b + ab; const notBoth = N - ab;
      return {
        prompt: `${DATA}${N} bản dựng được thử trên hai hệ. ${a} bản lỗi trên Android, ${b} bản lỗi trên iOS, ${ab} bản lỗi trên cả hai.`,
        fig: C([['Lỗi cả hai', ab, 'a'], ['Lỗi một hệ', a + b - 2 * ab, 'c'], ['Không lỗi hệ nào', none, 'd']].map(([l, n, c]) => [l, n, c]), 'bản'),
        start: '',
        steps: [
          pickQ('need', 'C', '“Bản dựng không lỗi đồng thời cả hai hệ” viết thế nào?', [['(A ∩ B)ᶜ: bỏ riêng nhóm lỗi cả hai', null, 'Đúng: chỉ loại phần giao.'], ['(A ∪ B)ᶜ: không lỗi hệ nào', 'demorgan', 'Điều này mạnh hơn: loại cả bản lỗi một hệ.'], ['A △ B: lỗi đúng một hệ', 'exactly-one', 'Thiếu các bản không lỗi hệ nào.']],
            '1 2', 'Bản lỗi mỗi Android có “lỗi đồng thời cả hai” không?',
            ['Cụm từ cần phủ định: “lỗi cả hai”.', 'Mọi ô trừ nhóm lỗi cả hai.', 'De Morgan: (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ.', 'Phủ định “cả hai” là “ít nhất một hệ chạy tốt”.', 'Bản lỗi mỗi Android thỏa câu này nhưng không thỏa “không lỗi hệ nào”.', 'Lấy một bản lỗi Android để thử từng cách viết.']),
          numQ('notBoth', 'K', 'Có bao nhiêu bản như vậy?', notBoth, '1 2', 'Chỉ bỏ phần giao.',
            [`${N} bản, ${ab} bản lỗi cả hai.`, 'Hai nhóm ô còn lại.', '|(A ∩ B)ᶜ| = N − |A ∩ B|.', `${N} − ${ab} = ${notBoth}`, 'Phải lớn hơn số bản không lỗi hệ nào.', `Phát hành cho nhóm chạy được ít nhất một hệ: ${notBoth} bản.`],
            { unit: 'bản', wrongs: [['demorgan', none, 'Đếm bản không lỗi hệ nào', 'Đã bỏ nhầm các bản chỉ lỗi một hệ.'], ['exactly-one', a + b - 2 * ab, 'Đếm bản lỗi đúng một hệ', 'Thiếu các bản chạy tốt cả hai.'], ['double-count', N - a - b, `Tính ${N} − ${a} − ${b}`, 'Trừ phần chung hai lần, và trừ cả bản lỗi một hệ.']] })
        ]
      };
    }
  },
  {
    id: '1.2-S2-b', level: 'S2', context: 'đơn thuốc và dị ứng', structure: 'reverse-joint', skills: ['disjoint-assumed', 'double-count', 'only-part'],
    sample: { N: 100, a: 55, b: 30, none: 25 },
    draw: drawFrom({ N: [100, 120, 150, 160], a: span(40, 80, 5), b: span(30, 60, 5), none: span(10, 45, 5) }),
    valid: ({ N, a, b, none }) => { const ab = a + b + none - N; return ab > 3 && ab < Math.min(a, b) - 3 && a + b !== N && distinct(ab, N - none, N - a - b < 0 ? -1 : N - a - b, a - ab, a, b, none, b - ab); },
    build: ({ N, a, b, none }) => {
      const ab = a + b + none - N;
      return {
        prompt: `${DATA}${N} hồ sơ: ${a} người dùng thuốc X, ${b} người dùng thuốc Y, ${none} người không dùng thuốc nào. Đề không cho số người dùng cả hai.`,
        fig: F([['Dùng ít nhất một', `=${N - none}`], ['Cộng hai nhóm', `=${a + b}`], ['Dùng cả hai', `=${ab}`], ['Chỉ dùng X', `=${a - ab}`]]),
        steps: [
          numQ('union', 'K', 'Bao nhiêu người dùng ít nhất một thuốc?', N - none, '0', 'Dùng phần bù.',
            [`${N} hồ sơ, ${none} người không dùng.`, 'Ô đầu tiên.', 'A ∪ B là phần bù của “không thuốc nào”.', `${N} − ${none} = ${N - none}`, 'Không vượt tổng số hồ sơ.'],
            { unit: 'người', wrongs: [['disjoint-assumed', a + b, `Cộng ${a} + ${b}`, 'Phép cộng thẳng chỉ đúng khi không ai dùng cả hai.'], ['only-part', N - a, 'Chỉ bỏ nhóm dùng X', 'Câu hỏi cần cả hai thuốc.']] }),
          numQ('both', 'K', 'Bao nhiêu người dùng cả hai thuốc?', ab, '0 1 2', 'So tổng hai nhóm với số người thật.',
            [`Tổng hai nhóm ${a + b}, hợp ${N - none}.`, 'Chênh giữa ô thứ hai và ô thứ nhất.', '|A ∩ B| = |A| + |B| − |A ∪ B|.', `${a} + ${b} − ${N - none} = ${ab}`, `Không vượt nhóm nhỏ hơn (${Math.min(a, b)}).`],
            { unit: 'người', wrongs: [['disjoint-assumed', 0, 'Cho là không có ai', `Nếu xung khắc thì hợp phải là ${a + b}, trái với đề.`], ['only-part', a - ab, 'Tính phần chỉ dùng X', 'Đó là phần còn lại sau khi bỏ nhóm chung.']] }),
          pickQ('mean', 'C', 'Vì sao tổng hai nhóm lớn hơn số người dùng thuốc?', [['Vì người dùng cả hai được đếm hai lần', null, 'Đúng: phần dư chính là phần giao.'], ['Vì hai nhóm xung khắc', 'disjoint-assumed', 'Nếu xung khắc thì tổng bằng đúng hợp.'], ['Vì có người không dùng thuốc nào', 'demorgan', 'Người không dùng không nằm trong nhóm nào.']],
            '0 1 2', 'Một người dùng cả hai xuất hiện trong mấy danh sách?',
            [`Tổng ${a + b} lớn hơn ${N - none}.`, 'Phần dư ở ô thứ ba.', 'Mỗi phần tử của giao có mặt trong cả |A| và |B|.', 'Đếm hai danh sách là đếm lượt, không phải đếm người.', 'Khi giao rỗng, hai số bằng nhau.', 'Lấy hiệu hai số để tìm phần giao.', 'Đây là cách kiểm nhanh hai danh sách có trùng người hay không.'])
        ]
      };
    }
  },
  {
    id: '1.2-S2-c', level: 'S2', context: 'xúc xắc nhiều mặt', structure: 'disjoint-check', skills: ['disjoint-assumed', 'double-count', 'union-as-intersection'],
    sample: { m: 12, k: 3, c: 8 },
    draw: drawFrom({ m: [10, 12, 15, 18, 20], k: [2, 3, 4], c: span(6, 16) }),
    valid: ({ m, k, c }) => { const a = Math.floor(m / k); const b = m - c + 1; const ab = Math.floor(m / k) - Math.floor((c - 1) / k); return c < m && ab > 0 && ab < Math.min(a, b) && distinct(a + b - ab, a + b, ab, a, b) && a + b < m; },
    build: ({ m, k, c }) => {
      const list = span(1, m); const a = list.filter((x) => x % k === 0).length; const b = m - c + 1; const both = list.filter((x) => x % k === 0 && x >= c); const ab = both.length; const u = a + b - ab;
      return {
        prompt: `Bốc một thẻ trong ${m} thẻ đánh số 1 đến ${m}, mọi thẻ đồng khả năng. A: số chia hết cho ${k}. B: số từ ${c} trở lên.`,
        fig: T(['Thẻ', 'Thuộc A', 'Thuộc B'], list.filter((x) => x % k === 0 || x >= c).map((x) => [String(x), x % k === 0 ? '✓' : '', x >= c ? '✓' : ''])),
        steps: [
          numQ('both', 'K', 'Có bao nhiêu thẻ thuộc cả A và B?', ab, list.filter((x) => x % k === 0 || x >= c).map((x, i) => (x % k === 0 && x >= c ? `r${i}` : '')).filter(Boolean).join(' '), 'Tìm số vừa chia hết vừa đủ lớn.',
            [`Số chia hết cho ${k} và từ ${c} trở lên.`, 'Các hàng có cả hai dấu ✓.', 'A ∩ B gồm kết quả thỏa cả hai điều kiện.', `{${both.join('; ')}}: ${ab} thẻ`, 'Kiểm từng hàng có đủ hai dấu.'],
            { unit: 'thẻ', wrongs: [['disjoint-assumed', 0, 'Cho là không có thẻ chung', 'Có thẻ thỏa cả hai điều kiện, nên A và B không xung khắc.'], ['union-as-intersection', u, 'Đếm mọi thẻ có dấu', 'Đó là hợp.']] }),
          numQ('prob', 'K', 'P(A ∪ B) bằng bao nhiêu?', u / m, 'c0 c1 c2', 'Đếm thẻ có ít nhất một dấu.',
            [`|A| = ${a}, |B| = ${b}, phần chung ${ab}.`, 'Mọi hàng trong bảng đều thuộc hợp.', 'Đồng khả năng nên P = số thẻ thuộc hợp / tổng số thẻ.', `(${a} + ${b} − ${ab})/${m} = ${pc(u / m)}`, `Đếm hàng của bảng: ${u}.`, 'Bảng chỉ liệt kê thẻ thuộc hợp nên số hàng chính là tử số.'],
            { pct: true, wrongs: [['double-count', (a + b) / m, 'Cộng thẳng hai nhóm', `${ab} thẻ chung bị đếm hai lần.`], ['union-as-intersection', ab / m, 'Tính P(A ∩ B)', 'Đó là thỏa cả hai điều kiện.']] })
        ]
      };
    }
  },
  {
    id: '1.2-S3-d', level: 'S3', transfer: true, context: 'ảnh huấn luyện bị lỗi', structure: 'image-check', skills: ['double-count', 'exactly-one', 'union-as-intersection'],
    sample: { N: 240, a: 70, b: 45, ab: 15, cap: 95 },
    draw: drawFrom({ N: [240, 300, 360], a: span(50, 110, 5), b: span(30, 80, 5), ab: span(10, 30, 5), cap: span(60, 150, 5) }),
    // Năng lực xử lý nằm giữa hai cách đếm sai, nên đếm sai thì kết luận cũng sai.
    valid: ({ N, a, b, ab, cap }) => a + b < N && ab < Math.min(a, b) - 10 && cap > a + b - 2 * ab && cap < a + b - ab && distinct(a + b - ab, a + b, ab, a + b - 2 * ab, a, b, cap) && ![N - a, N - b].includes(a + b - ab), // tổng cột trong bảng không được trùng đáp số
    build: ({ N, a, b, ab, cap }) => {
      const u = a + b - ab;
      return {
        prompt: `${DATA}Trong ${N} ảnh huấn luyện, ${a} ảnh mờ, ${b} ảnh thiếu sáng, ${ab} ảnh gặp cả hai lỗi. Mỗi ảnh có lỗi cần kiểm tra một lần. Nhóm chỉ xử lý được ${cap} ảnh hôm nay.`,
        fig: grid('Mờ', 'Thiếu sáng', { N, a, b, ab }),
        steps: [
          numQ('check', 'K', 'Có bao nhiêu ảnh khác nhau cần kiểm tra?', u, '0.1 0.2 1.1', 'Một ảnh gặp cả hai lỗi vẫn chỉ kiểm tra một lần.',
            [`${a} ảnh mờ, ${b} ảnh thiếu sáng, ${ab} ảnh nằm trong cả hai số này.`, 'Ba ô có ít nhất một lỗi.', 'Ảnh có ít nhất một lỗi: cộng hai nhóm rồi bớt phần chung một lần.', `${a} + ${b} − ${ab} = ${u}`, `Cộng ba ô không trùng: ${a - ab} + ${ab} + ${b - ab} = ${u}.`],
            { unit: 'ảnh', wrongs: [['double-count', a + b, 'Cộng hai nhóm lỗi', `${ab} ảnh bị đếm hai lần.`], ['exactly-one', a + b - 2 * ab, 'Bỏ hẳn ảnh gặp cả hai lỗi', `${ab} ảnh gặp cả hai lỗi cũng cần kiểm tra.`], ['union-as-intersection', ab, 'Chỉ lấy ảnh gặp cả hai lỗi', 'Ảnh chỉ gặp một lỗi cũng cần kiểm tra.']] }),
          pickQ('act', 'T', `Hôm nay nhóm xử lý được ${cap} ảnh. Có xử lý hết không? Vì sao?`, [[`Không, còn lại ${u - cap} ảnh vì có ${u} ảnh khác nhau bị lỗi`, null, 'Đúng: so năng lực xử lý với số ảnh khác nhau.'], [`Không, còn lại ${a + b - cap} ảnh vì có ${a + b} lỗi`, 'double-count', `${a + b} là số lỗi, không phải số ảnh: ảnh gặp cả hai lỗi chỉ kiểm tra một lần.`], [`Có, vì chỉ ${a + b - 2 * ab} ảnh cần kiểm tra`, 'exactly-one', `Còn thiếu ${ab} ảnh gặp cả hai lỗi.`]],
            '0.1 0.2 1.1', 'So số ảnh xử lý được với số ảnh khác nhau bị lỗi.',
            [`${u} ảnh cần kiểm tra, xử lý được ${cap}.`, 'Ba ô có lỗi.', 'So cùng một đơn vị: ảnh với ảnh.', `${u} − ${cap} = ${u - cap} ảnh để lại hôm sau.`, `Nếu mỗi lỗi phải sửa riêng thì phải đếm ${a + b} việc, không phải ${u} ảnh.`, 'Hỏi: đang đếm ảnh hay đếm lỗi?', 'Đây vẫn là quy tắc ở bài đặt suất ăn: người có tên ở hai danh sách chỉ tính một lần. Khi làm sạch dữ liệu cho AI, ảnh dính hai lỗi cũng vậy.'])
        ]
      };
    }
  },
  {
    id: '1.2-S3-a', level: 'S3', transfer: true, context: 'hai bộ phát hiện xâm nhập', structure: 'detector-choice', skills: ['union-as-intersection', 'demorgan', 'exactly-one'],
    sample: { N: 500, a: 80, b: 60, ab: 45 },
    draw: drawFrom({ N: [400, 500, 600, 800], a: span(50, 120, 5), b: span(40, 100, 5), ab: span(20, 80, 5) }),
    valid: ({ N, a, b, ab }) => ab < Math.min(a, b) - 5 && distinct(ab, a + b - ab, a + b - 2 * ab, N - a - b + ab, N - ab, a + b),
    build: ({ N, a, b, ab }) => {
      const u = a + b - ab;
      return {
        prompt: `${DATA}Trong ${N} phiên đăng nhập, bộ phát hiện 1 báo động ${a} phiên, bộ 2 báo động ${b} phiên, cùng báo động ${ab} phiên.`,
        fig: B([['Bộ 1 báo', a], ['Bộ 2 báo', b], ['Cả hai báo', ab], ['Ít nhất một báo', u, true], ['Không bộ nào báo', N - u, true]]),
        steps: [
          numQ('or', 'K', 'Nếu khóa phiên khi ít nhất một bộ báo, có bao nhiêu phiên bị khóa?', u, '0 1 2 3', '“Ít nhất một” là phép hợp.',
            [`${a} và ${b} phiên, chung ${ab}.`, 'Thanh “Ít nhất một báo”.', '|A ∪ B| = |A| + |B| − |A ∩ B|.', `${a} + ${b} − ${ab} = ${u}`, `Lớn hơn cả ${Math.max(a, b)}.`],
            { unit: 'phiên', wrongs: [['double-count', a + b, 'Quên trừ phần chung', `${ab} phiên bị đếm hai lần.`], ['union-as-intersection', ab, 'Lấy phiên cả hai cùng báo', 'Đó là quy tắc “và”.'], ['exactly-one', a + b - 2 * ab, 'Bỏ phiên cả hai cùng báo', 'Phiên bị cả hai báo càng phải khóa.']] }),
          numQ('free', 'K', 'Theo quy tắc đó, bao nhiêu phiên đi qua bình thường?', N - u, '3 4', 'Phần bù của hợp.',
            [`${N} phiên, ${u} phiên bị khóa.`, 'Thanh cuối.', '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ: cả hai bộ đều im.', `${N} − ${u} = ${N - u}`, `${u} + ${N - u} = ${N}.`],
            { unit: 'phiên', wrongs: [['demorgan', N - ab, `Tính ${N} − ${ab}`, 'Đó là phần đi qua khi chỉ khóa lúc cả hai cùng báo.'], ['double-count', N - a - b, `Tính ${N} − ${a} − ${b}`, 'Trừ phần chung hai lần.']] }),
          pickQ('act', 'T', 'Khóa nhầm rất phiền, còn để lọt chỉ gây thiệt hại nhỏ. Nên khóa khi nào?', [['Khi cả hai bộ cùng báo, vì ít phiên bị khóa hơn', null, 'Đúng: phép giao luôn nằm trong phép hợp.'], ['Khi ít nhất một bộ báo, vì phép “hoặc” khóa ít hơn', 'union-as-intersection', `“Hoặc” khóa ${u} phiên, nhiều hơn “và”.`], ['Khi đúng một bộ báo, vì hai bộ không nên trùng nhau', 'exactly-one', 'Phiên bị cả hai báo lại được cho qua, rất vô lý.']],
            '2 3', 'Quy tắc nào khóa ít phiên hơn?',
            [`“Và” khóa ${ab} phiên, “hoặc” khóa ${u} phiên.`, 'So hai thanh.', 'A ∩ B luôn nằm trong A ∪ B.', 'Khóa nhầm tốn hơn thì chọn quy tắc chặt.', 'Nếu để lọt gây thiệt hại lớn, quy tắc “hoặc” hợp lý hơn.', 'Hỏi: sai theo hướng nào tốn hơn?', 'Phép toán biến cố ở đây chính là chính sách khóa.'])
        ]
      };
    }
  },
  {
    id: '1.2-S3-b', level: 'S3', transfer: true, context: 'bộ lọc email chăm sóc khách', structure: 'filter-negation', skills: ['demorgan', 'only-part', 'disjoint-assumed'],
    sample: { N: 300, a: 120, b: 90, ab: 50 },
    draw: drawFrom({ N: [240, 300, 360, 400], a: span(80, 160, 10), b: span(60, 130, 10), ab: span(20, 80, 10) }),
    valid: ({ N, a, b, ab }) => a + b < N && ab < Math.min(a, b) - 10 && distinct(N - a - b + ab, N - ab, a - ab, a, N - a, N - b, a + b - ab, b - ab, N - a - b),
    build: ({ N, a, b, ab }) => ({
      prompt: `${DATA}Danh sách ${N} khách: ${a} khách đã mua, ${b} khách đã đăng ký tin, ${ab} khách làm cả hai. Cần gửi thư mời cho khách “chưa mua và chưa đăng ký”.`,
      fig: grid('Đã mua', 'Đăng ký', { N, a, b, ab }),
      steps: [
        pickQ('rule', 'C', 'Bộ lọc nào chọn đúng nhóm này?', [['KHÔNG (đã mua HOẶC đăng ký)', null, 'Đúng: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ.'], ['KHÔNG (đã mua VÀ đăng ký)', 'demorgan', 'Còn giữ lại khách đã mua nhưng chưa đăng ký.'], ['Đã mua NHƯNG chưa đăng ký', 'only-part', 'Đó là nhóm chỉ mua.']],
          '0.1 0.2 1.1', 'Thử bộ lọc với một khách đã mua nhưng chưa đăng ký.',
          ['Cần: chưa mua và chưa đăng ký.', 'Ba ô phải loại được tô; ô còn lại là nhóm cần gửi.', 'De Morgan: phủ định của “hoặc” là “và” của các phủ định.', 'Khách bị loại nếu có một trong hai việc, nên phủ định cả phép hoặc.', 'Khách đã mua nhưng chưa đăng ký lọt qua bộ lọc thứ hai, nên bộ đó sai.', 'Thử bốn loại khách với bộ lọc.']),
        numQ('send', 'K', 'Có bao nhiêu thư được gửi?', N - a - b + ab, '1.2', 'Bỏ hợp khỏi tổng.',
          [`Hợp: ${a} + ${b} − ${ab} = ${a + b - ab}.`, 'Ô “không, không”.', '|(A ∪ B)ᶜ| = N − |A ∪ B|.', `${N} − ${a + b - ab} = ${N - a - b + ab}`, `Cột “Không đăng ký”: ${a - ab} + ${N - a - b + ab} = ${N - b}.`],
          { unit: 'thư', wrongs: [['demorgan', N - ab, 'Chỉ bỏ khách làm cả hai', 'Vẫn gửi cho khách đã mua.'], ['disjoint-assumed', N - a - b, `Tính ${N} − ${a} − ${b}`, `${ab} khách làm cả hai bị trừ hai lần.`], ['only-part', N - a, 'Chỉ bỏ khách đã mua', 'Còn khách đã đăng ký tin.']] }),
        pickQ('risk', 'T', `Nếu dùng nhầm bộ lọc “KHÔNG (đã mua VÀ đăng ký)” thì sao?`, [[`Gửi thừa cho ${a + b - 2 * ab} khách làm đúng một việc`, null, 'Đúng: chênh lệch hai bộ lọc là phần đối xứng A △ B.'], ['Không khác, vì hai cách viết tương đương', 'demorgan', 'Phủ định của “và” là “hoặc” của các phủ định.'], [`Gửi thiếu ${ab} khách làm cả hai`, 'only-part', 'Khách làm cả hai không thuộc nhóm cần gửi ở cả hai bộ lọc.']],
          '0.2 1.1', 'Hai bộ lọc khác nhau ở những ô nào?',
          ['Bộ lọc sai chỉ loại ô “cả hai”.', 'Hai ô “chỉ một việc” được tô.', '(A ∩ B)ᶜ rộng hơn (A ∪ B)ᶜ đúng bằng A △ B.', `${a - ab} + ${b - ab} = ${a + b - 2 * ab} khách nhận thư không dành cho họ.`, 'Hai bộ lọc chỉ giống nhau khi không có ai làm đúng một việc.', 'Lấy hiệu hai số đếm.', 'Một chữ VÀ hay HOẶC trong bộ lọc có thể đổi hàng trăm email.'])
      ]
    })
  },
  {
    id: '1.2-S3-c', level: 'S3', transfer: true, context: 'dữ liệu thiếu trong bảng khảo sát', structure: 'missing-data', skills: ['double-count', 'demorgan', 'disjoint-assumed'],
    sample: { N: 400, a: 60, b: 40, ab: 25 },
    draw: drawFrom({ N: [300, 400, 500], a: span(40, 90, 5), b: span(30, 70, 5), ab: span(10, 45, 5) }),
    valid: ({ N, a, b, ab }) => ab < Math.min(a, b) - 5 && distinct(N - a - b + ab, N - a - b, N - ab, a + b - ab, a + b),
    build: ({ N, a, b, ab }) => {
      const clean = N - a - b + ab;
      return {
        prompt: `${DATA}Bảng ${N} dòng: ${a} dòng thiếu tuổi, ${b} dòng thiếu thu nhập, ${ab} dòng thiếu cả hai. Mô hình chỉ nhận dòng đủ cả hai cột.`,
        fig: F([['Mọi dòng', String(N)], ['Thiếu tuổi', String(a)], ['Thiếu thu nhập', String(b)], ['Thiếu ít nhất một', `=${a + b - ab}`], ['Dòng dùng được', `=${clean}`]]),
        steps: [
          numQ('drop', 'K', 'Bao nhiêu dòng bị loại?', a + b - ab, '1 2 3', 'Thiếu một cột là đã bị loại.',
            [`${a}, ${b}, chung ${ab}.`, 'Ô “Thiếu ít nhất một”.', 'Bị loại khi thiếu tuổi hoặc thiếu thu nhập: phép hợp.', `${a} + ${b} − ${ab} = ${a + b - ab}`, `Ít nhất ${Math.max(a, b)}, nhiều nhất ${a + b}.`],
            { unit: 'dòng', wrongs: [['disjoint-assumed', a + b, 'Cộng thẳng', 'Coi như không dòng nào thiếu cả hai.'], ['union-as-intersection', ab, 'Chỉ loại dòng thiếu cả hai', 'Dòng thiếu một cột cũng không dùng được.']] }),
          numQ('clean', 'K', 'Còn bao nhiêu dòng dùng được?', clean, '0 3 4', 'Phần bù của nhóm bị loại.',
            [`${N} dòng, loại ${a + b - ab}.`, 'Ô cuối.', '(A ∪ B)ᶜ: đủ tuổi và đủ thu nhập.', `${N} − ${a + b - ab} = ${clean}`, 'Cộng hai phần đủ tổng số dòng.'],
            { unit: 'dòng', wrongs: [['demorgan', N - ab, 'Chỉ trừ dòng thiếu cả hai', 'Dòng thiếu một cột vẫn còn trong đó.'], ['double-count', N - a - b, 'Trừ cả hai nhóm', `${ab} dòng bị trừ hai lần.`]] }),
          pickQ('act', 'T', 'Trước khi loại các dòng thiếu, nên làm gì?', [['Xem dòng bị loại có khác dòng giữ lại không', null, 'Đúng: loại dòng có thể làm mẫu lệch.'], ['Loại ngay, vì phần còn lại luôn đại diện', 'disjoint-assumed', 'Không có căn cứ: người thu nhập cao có thể ngại khai.'], ['Điền số 0 vào ô thiếu cho đủ dòng', 'demorgan', 'Số 0 là một giá trị thật, làm sai dữ liệu.']],
            '3 4', 'Người bỏ trống thu nhập có giống người trả lời không?',
            [`Loại ${a + b - ab} trong ${N} dòng.`, 'Hai ô cuối cạnh nhau.', 'Phép đếm cho biết mất bao nhiêu, không cho biết mất ai.', 'Nếu người thu nhập cao hay bỏ trống, mẫu còn lại thiếu họ.', 'Nếu thiếu dữ liệu xảy ra ngẫu nhiên, loại dòng chỉ làm mẫu nhỏ đi.', 'So tuổi trung bình của hai nhóm.', 'Ghi rõ số dòng đã loại và lý do trong báo cáo.'])
        ]
      };
    }
  },
  {
    id: '1.2-F-a', level: 'F', context: 'hai câu nói hằng ngày', structure: 'base-words', skills: ['union-as-intersection', 'exactly-one', 'demorgan'],
    sample: { a: 10, b: 8, ab: 3, n: 4 },
    draw: drawFrom({ a: span(4, 10), b: span(3, 9), ab: span(1, 5), n: span(2, 9) }),
    valid: ({ a, b, ab, n }) => ab < Math.min(a, b) - 1 && distinct(ab, a - ab, b - ab, n),
    build: ({ a, b, ab, n }) => ({
      prompt: `${DATA}Nhóm bạn chọn món: phở, chè, cả hai, hoặc không món nào.`,
      fig: T(['', 'Ăn chè', 'Không chè'], [['Ăn phở', ab, a - ab], ['Không phở', b - ab, n]]),
      steps: [
        numQ('cross', 'K', 'Bao nhiêu bạn ăn cả phở và chè?', ab, '0.1', 'Tìm chỗ hàng “Ăn phở” gặp cột “Ăn chè”.', ['“Cả hai” cần đủ hai điều.', 'Một ô.', '“Và” là phần chung.', `Ô giao: ${ab}`, 'Đọc tên hàng rồi tên cột.'], { unit: 'bạn', wrongs: [['exactly-one', a - ab, 'Đọc ô bên phải', 'Ô đó là phở nhưng không chè.']] }),
        numQ('none', 'K', 'Bao nhiêu bạn không ăn món nào?', n, '1.2', 'Cả hai chữ “Không”.', ['Không phở và không chè.', 'Ô góc dưới bên phải.', '“Không món nào” là phần bù của “ít nhất một món”.', `Ô góc: ${n}`, 'Cả hai nhãn đều là “Không”.', 'Bốn ô ứng với bốn câu nói khác nhau.'], { unit: 'bạn', wrongs: [['demorgan', n + a - ab, 'Cộng cả cột “Không chè”', 'Trong đó có bạn ăn phở.']] })
      ]
    })
  },
  {
    id: '1.2-F-b', level: 'F', context: 'hai danh sách tên', structure: 'base-overlap', skills: ['double-count', 'disjoint-assumed', 'only-part'],
    sample: { a: 7, b: 6, ab: 3 },
    draw: drawFrom({ a: span(5, 14), b: span(4, 12), ab: span(1, 6) }),
    valid: ({ a, b, ab }) => ab < Math.min(a, b) - 1 && distinct(a + b - ab, a + b, a, b, ab, a - ab) && a + b - ab > 9,
    build: ({ a, b, ab }) => ({
      prompt: `${DATA}Danh sách đội A có ${a} tên, đội B có ${b} tên. ${ab} tên có mặt ở cả hai danh sách.`,
      fig: B([['Đội A', a], ['Đội B', b], ['Tên trùng', ab], ['Số người thật', a + b - ab, true]]),
      steps: [numQ('people', 'K', 'Có tất cả bao nhiêu người?', a + b - ab, '0 1 2 3', 'Tên trùng chỉ là một người.',
        [`${a} tên, ${b} tên, trùng ${ab}.`, 'Hai thanh đầu ghép lại, bớt thanh thứ ba.', 'Đếm người, không đếm lượt tên.', `${a} + ${b} − ${ab} = ${a + b - ab}`, 'Viết một danh sách chung rồi gạch tên trùng.', 'Phần trùng bị đếm hai lần nên trừ đi đúng một lần.'],
        { unit: 'người', wrongs: [['double-count', a + b, 'Cộng hai danh sách', 'Tên trùng bị tính hai người.'], ['only-part', a + b - 2 * ab, 'Bỏ hẳn tên trùng', 'Người có tên ở cả hai vẫn là một người.']] })]
    })
  },
  {
    id: '1.2-F-c', level: 'F', context: 'phần còn lại của lớp', structure: 'base-complement', skills: ['demorgan', 'only-part', 'unsure'],
    sample: { N: 40, u: 26 },
    draw: drawFrom({ N: [30, 35, 40, 45, 50], u: span(12, 40) }),
    valid: ({ N, u }) => N - u > 9 && 2 * u !== N,
    build: ({ N, u }) => ({
      prompt: `${DATA}Lớp ${N} bạn, ${u} bạn tham gia ít nhất một câu lạc bộ.`,
      fig: B([['Cả lớp', N], ['Có tham gia', u], ['Không tham gia', N - u, true]]),
      steps: [numQ('none', 'K', 'Bao nhiêu bạn không tham gia câu lạc bộ nào?', N - u, '0 1 2', 'Lấy cả lớp trừ phần có tham gia.',
        [`${N} bạn, ${u} bạn có tham gia.`, 'Phần thiếu của thanh thứ hai so với thanh đầu.', 'Biến cố đối: phần còn lại của Ω.', `${N} − ${u} = ${N - u}`, `${u} + ${N - u} = ${N}.`, '“Không cái nào” luôn đi cặp với “ít nhất một”.'],
        { unit: 'bạn', wrongs: [['demorgan', u, 'Lấy số bạn có tham gia', 'Câu hỏi là phần đối.']] })]
    })
  }
];
export default templates;

const GRID = (both, one, none) => C([['Cả hai', both, 'a'], ['Chỉ một', one, 'c'], ['Không cái nào', none, 'd']], 'bạn');
export const contrasts = {
  'union-as-intersection': {
    title: '“Cả hai” và “ít nhất một” trên cùng 30 bạn', cases: [
      { name: 'Cả hai', fig: GRID(5, 13, 12), hl: '0', text: 'Phép giao: 5 bạn.' },
      { name: 'Ít nhất một', fig: GRID(5, 13, 12), hl: '0 1', text: 'Phép hợp: 5 + 13 = 18 bạn.' }],
    ask: 'Bạn thuộc cả hai nhóm có nằm trong câu hỏi không?'
  },
  demorgan: {
    title: '“Không cái nào” và “không cả hai cùng lúc”', cases: [
      { name: 'Không cái nào', fig: GRID(5, 13, 12), hl: '2', text: '12 bạn.' },
      { name: 'Không cả hai cùng lúc', fig: GRID(5, 13, 12), hl: '1 2', text: '13 + 12 = 25 bạn. Bạn chỉ có một thứ vẫn được tính.' }],
    ask: 'Bạn có đúng một thứ thì thỏa câu nào?'
  },
  'double-count': {
    title: 'Cộng thẳng đúng khi nào?', cases: [
      { name: 'Không ai chung', fig: B([['Nhóm A', 9], ['Nhóm B', 7], ['Hợp', 16]]), hl: '2', text: 'Xung khắc: 9 + 7 = 16 là đúng.' },
      { name: 'Có 4 người chung', fig: B([['Nhóm A', 9], ['Nhóm B', 7], ['Hợp', 12]]), hl: '2', text: '9 + 7 − 4 = 12. Bốn người chung chỉ đếm một lần.' }],
    ask: 'Có ai nằm trong cả hai nhóm không?'
  }
};
contrasts['exactly-one'] = contrasts['union-as-intersection'];
contrasts['only-part'] = contrasts['union-as-intersection'];
contrasts['disjoint-assumed'] = contrasts['double-count'];
contrasts.default = contrasts['double-count'];
