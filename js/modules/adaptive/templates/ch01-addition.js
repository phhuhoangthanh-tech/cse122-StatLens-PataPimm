/** Bài 1.5 · Quy tắc cộng và biến cố đối. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, C, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc } from './steps.js';

export const errors = {
  'double-count': { dim: 'K', label: 'Cộng thẳng dù hai biến cố có phần chung' },
  'needless-subtract': { dim: 'C', label: 'Trừ phần chung dù hai biến cố xung khắc', root: 'double-count' },
  'at-least-one': { dim: 'C', label: 'Nhầm “ít nhất một” với “cả hai”' },
  'complement-miss': { dim: 'K', label: 'Lấy nhầm biến cố đối' },
  'independence-assumed': { dim: 'C', label: 'Tự nhân xác suất khi đề không cho độc lập' },
  'overlap-ignored': { dim: 'T', label: 'Tính lợi ích mà quên phần đã được phần khác bao phủ', root: 'double-count' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '1.5-S1-a', level: 'S1', context: 'kiểm tra bài nộp', structure: 'union-none', skills: ['double-count', 'at-least-one', 'complement-miss'],
    sample: { a: 14, b: 9, c: 4 },
    draw: drawFrom({ a: span(10, 30), b: span(6, 24), c: span(2, 10) }),
    valid: ({ a, b, c }) => c < Math.min(a, b) - 1 && apart([a + b - c, a + b, c, 100 - a - b + c, 100 - a - b, 100 - c, a + b - 2 * c], 1.2),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}Trong các bài nộp, ${a}% sai định dạng, ${b}% thiếu trích dẫn, ${c}% mắc cả hai lỗi.`,
      fig: B([['Sai định dạng (%)', a], ['Thiếu trích dẫn (%)', b], ['Cả hai (%)', c], ['Ít nhất một lỗi (%)', a + b - c, true], ['Không lỗi nào (%)', 100 - a - b + c, true]]),
      steps: [
        numQ('union', 'K', 'Xác suất một bài có ít nhất một lỗi?', (a + b - c) / 100, '0 1 2 3', 'Bài mắc cả hai lỗi đang bị cộng hai lần.',
          [`${a}%, ${b}%, chung ${c}%.`, 'Hai thanh đầu, bớt thanh “Cả hai”.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', `${a}% + ${b}% − ${c}% = ${a + b - c}%`, `Không nhỏ hơn ${Math.max(a, b)}%.`],
          { pct: true, wrongs: [['double-count', (a + b) / 100, 'Quên trừ phần chung', `${c}% bài bị tính hai lần.`], ['at-least-one', c / 100, 'Lấy phần mắc cả hai', '“Ít nhất một” rộng hơn “cả hai”.'], ['double-count', (a + b - 2 * c) / 100, 'Trừ phần chung hai lần', 'Chỉ trừ đúng một lần, vì nó bị cộng dư một lần.']] }),
        numQ('none', 'K', 'Xác suất một bài không có lỗi nào?', (100 - a - b + c) / 100, '3 4', 'Dùng biến cố đối của câu trên.',
          [`Ít nhất một lỗi: ${a + b - c}%.`, 'Thanh cuối bù cho đủ 100%.', 'P(không lỗi nào) = 1 − P(ít nhất một lỗi).', `100% − ${a + b - c}% = ${100 - a - b + c}%`, 'Hai thanh cuối cộng lại 100%.', `Cứ 100 bài thì khoảng ${100 - a - b + c} bài không phải trả lại.`],
          { pct: true, wrongs: [['double-count', (100 - a - b) / 100, `Tính 100 − ${a} − ${b}`, 'Phần chung bị trừ hai lần.'], ['complement-miss', (100 - c) / 100, 'Lấy đối của “cả hai”', 'Đó là “không mắc đồng thời hai lỗi”.']] })
      ]
    })
  },
  {
    id: '1.5-S1-b', level: 'S1', context: 'hai con xoay', structure: 'complement-grid', skills: ['complement-miss', 'double-count', 'at-least-one'],
    sample: { m: 6 },
    draw: drawFrom({ m: span(4, 10) }),
    valid: ({ m }) => m >= 4,
    build: ({ m }) => {
      const miss = (m - 1) ** 2; const all = m * m;
      const cols = span(1, m);
      return {
        prompt: `Quay hai con xoay, mỗi con có ${m} ô bằng nhau đánh số 1 đến ${m}. Thắng nếu có ít nhất một con dừng ở ô ${m}.`,
        fig: T(['Con 1 \\ Con 2', ...cols.map(String)], cols.map((i) => [String(i), ...cols.map((j) => (i === m || j === m ? '★' : '·'))])),
        steps: [
          numQ('miss', 'K', 'Bao nhiêu kết quả không có con nào dừng ở ô thắng?', miss, cols.slice(0, -1).flatMap((_, i) => cols.slice(0, -1).map((__, j) => `${i}.${j + 1}`)).join(' '), 'Mỗi con còn mấy ô thua?',
            [`Mỗi con có ${m - 1} ô thua.`, 'Khối ô dấu chấm.', 'Đếm biến cố đối dễ hơn.', `${m - 1} × ${m - 1} = ${miss}`, `Bảng có ${all} ô.`],
            { unit: 'kết quả', wrongs: [['at-least-one', all - 1, 'Chỉ bỏ ô cả hai cùng thắng', 'Chỉ một con dừng ở ô thắng cũng đã thắng.'], ['double-count', all - 2 * m, `Trừ ${m} hai lần`, 'Ô góc bị trừ hai lần.']] }),
          numQ('win', 'K', 'Xác suất thắng là bao nhiêu?', 1 - miss / all, [...cols.map((_, j) => `${m - 1}.${j + 1}`), ...cols.slice(0, -1).map((_, i) => `${i}.${m}`)].join(' '), 'Lấy 1 trừ xác suất thua.',
            [`${miss} kết quả thua trong ${all}.`, 'Hàng cuối và cột cuối.', 'P(ít nhất một) = 1 − P(không con nào).', `1 − ${miss}/${all} = ${all - miss}/${all} = ${pc(1 - miss / all)}`, `Đếm sao: ${m} + ${m} − 1 = ${2 * m - 1}.`, 'Gặp “ít nhất một”, thử đếm phần không có trước.'],
            { pct: true, wrongs: [['double-count', 2 / m, `Cộng 1/${m} + 1/${m}`, 'Ô góc, nơi cả hai cùng thắng, bị đếm hai lần.'], ['at-least-one', 1 / all, `Lấy 1/${all}`, 'Đó là cả hai cùng thắng.'], ['complement-miss', miss / all, 'Lấy xác suất thua', 'Cần biến cố đối.']] })
        ]
      };
    }
  },
  {
    id: '1.5-S1-c', level: 'S1', context: 'dịch vụ khách sạn', structure: 'find-intersection', skills: ['complement-miss', 'double-count', 'independence-assumed'],
    sample: { a: 60, b: 45, none: 15 },
    draw: drawFrom({ a: span(35, 75, 5), b: span(25, 65, 5), none: span(5, 35, 5) }),
    valid: ({ a, b, none }) => { const c = a + b + none - 100; return c > 4 && c < Math.min(a, b) - 4 && apart([c, a * b / 100, 100 - none, none, a + b - c, a + b - 100].filter((v, i) => i !== 4), 1.2); },
    build: ({ a, b, none }) => {
      const u = 100 - none; const c = a + b - u;
      return {
        prompt: `${DATA}${a}% khách đặt bữa sáng, ${b}% khách đặt xe đưa đón, ${none}% khách không đặt gì thêm.`,
        fig: F([['Đặt bữa sáng', `${a}%`], ['Đặt xe', `${b}%`], ['Đặt ít nhất một', `=${u}%`], ['Đặt cả hai', `=${c}%`]]),
        steps: [
          numQ('union', 'K', 'Bao nhiêu phần trăm khách đặt ít nhất một dịch vụ?', u / 100, '2', 'Đối của “không đặt gì”.',
            [`Không đặt gì: ${none}%.`, 'Ô thứ ba.', 'Biến cố đối: P(Aᶜ) = 1 − P(A).', `100% − ${none}% = ${u}%`, 'Hai phần cộng lại 100%.'],
            { pct: true, wrongs: [['complement-miss', none / 100, 'Lấy phần không đặt', 'Cần phần còn lại.'], ['double-count', (a + b) / 100, 'Cộng hai dịch vụ', 'Khách đặt cả hai bị tính hai lần.']] }),
          numQ('both', 'K', 'Bao nhiêu phần trăm khách đặt cả hai?', c / 100, '0 1 2 3', 'Đảo công thức cộng.',
            [`${a}%, ${b}%, hợp ${u}%.`, 'Phần tổng hai ô đầu vượt ô thứ ba.', 'P(A ∩ B) = P(A) + P(B) − P(A ∪ B).', `${a}% + ${b}% − ${u}% = ${c}%`, `Không vượt ${Math.min(a, b)}%.`, 'Phần dư khi cộng thẳng chính là phần chung.'],
            { pct: true, wrongs: [['independence-assumed', a * b / 1e4, `Nhân ${a}% với ${b}%`, 'Đề không cho biết hai việc độc lập, và đã đủ số để tính chính xác.'], ['complement-miss', Math.abs(a + b - 100) / 100, 'Quên khách không đặt gì', `Hợp là ${u}%, không phải 100%.`]] })
        ]
      };
    }
  },
  {
    id: '1.5-S2-a', level: 'S2', context: 'đơn giao trễ hoặc bị hủy', structure: 'disjoint-vs-overlap', skills: ['needless-subtract', 'double-count', 'independence-assumed'],
    sample: { a: 12, b: 7, d: 9, c: 3 },
    draw: drawFrom({ a: span(8, 20), b: span(3, 12), d: span(6, 18), c: span(2, 7) }),
    valid: ({ a, b, d, c }) => c < Math.min(a, d) - 1 && a !== b && b !== c && apart([a + b, a + b - c, a, b, a + b - a * b / 100], 0.6) && apart([a + d - c, a + d, c, a + d - 2 * c], 0.6),
    build: ({ a, b, d, c }) => ({
      prompt: `${DATA}Mỗi đơn có thể bị hủy (${b}%) hoặc được giao. ${a}% đơn giao trễ, ${d}% đơn giao tới nơi nhưng hỏng hộp, ${c}% đơn vừa trễ vừa hỏng hộp. Đơn đã hủy thì không giao. Mọi tỷ lệ tính trên tổng số đơn.`,
      fig: T(['Cặp biến cố', 'Phần chung', 'Hợp'], [['Trễ và Hủy', '0%', `=${a + b}%`], ['Trễ và Hỏng hộp', `${c}%`, `=${a + d - c}%`]]),
      steps: [
        numQ('late-cancel', 'K', 'Xác suất đơn giao trễ hoặc bị hủy?', (a + b) / 100, '0.1 0.2', 'Một đơn có thể vừa trễ vừa hủy không?',
          [`Trễ ${a}%, hủy ${b}%.`, 'Hàng đầu: phần chung 0%.', 'Xung khắc thì cộng thẳng.', `${a}% + ${b}% = ${a + b}%`, 'Không có đơn nào nằm ở cả hai nhóm.'],
          { pct: true, wrongs: [['needless-subtract', (a + b - c) / 100, `Trừ thêm ${c}%`, `${c}% là phần chung của trễ và hỏng hộp, không phải của trễ và hủy.`], ['independence-assumed', (a + b - a * b / 100) / 100, 'Trừ tích hai xác suất', 'Hai biến cố này không cùng xảy ra, phần chung là 0.']] }),
        numQ('late-broken', 'K', 'Xác suất đơn giao trễ hoặc hỏng hộp?', (a + d - c) / 100, '1.1 1.2', 'Lần này có phần chung.',
          [`Trễ ${a}%, hỏng hộp ${d}%, chung ${c}%.`, 'Hàng thứ hai.', 'Có phần chung thì trừ đúng một lần.', `${a}% + ${d}% − ${c}% = ${a + d - c}%`, `Lớn hơn ${Math.max(a, d)}%.`],
          { pct: true, wrongs: [['double-count', (a + d) / 100, 'Cộng thẳng', `${c}% đơn bị tính hai lần.`], ['double-count', (a + d - 2 * c) / 100, 'Trừ hai lần phần chung', 'Đó là “đúng một trong hai”.']] }),
        pickQ('why', 'C', 'Vì sao hai câu trên tính khác nhau?', [['Trễ và hủy không thể cùng xảy ra, trễ và hỏng thì có thể', null, 'Đúng: chỉ trừ khi có phần chung.'], ['Hủy ít hơn hỏng hộp nên bỏ qua được phần chung', 'needless-subtract', 'Không phải bỏ qua: phần chung thật sự bằng 0.'], ['Trễ và hủy độc lập với nhau', 'independence-assumed', 'Biết đơn đã hủy thì chắc chắn không giao trễ, vậy là phụ thuộc.']],
          '0.1 1.1', 'Một đơn đã hủy có thể đến muộn không?',
          ['Phần chung: 0% và khác 0%.', 'Cột “Phần chung”.', 'P(A ∪ B) luôn trừ P(A ∩ B); xung khắc thì số trừ bằng 0.', 'Cùng một công thức, khác phần chung.', 'Nếu hệ thống cho phép hủy sau khi đã giao trễ thì phần chung khác 0.', 'Tìm một đơn cụ thể thuộc cả hai nhóm.', 'Trước khi cộng, hỏi: có đơn nào thuộc cả hai không?'])
      ]
    })
  },
  {
    id: '1.5-S2-b', level: 'S2', context: 'hai khảo sát tách rời', structure: 'bounds', skills: ['independence-assumed', 'double-count', 'at-least-one'],
    sample: { a: 70, b: 55 },
    draw: drawFrom({ a: span(45, 90, 5), b: span(30, 80, 5) }),
    valid: ({ a, b }) => a > b && a + b > 105 && a + b < 160 && apart([a + b - 100, b, a * b / 100, a, 0], 2.5),
    build: ({ a, b }) => ({
      prompt: `${DATA}Khảo sát 1: ${a}% sinh viên dùng laptop. Khảo sát 2: ${b}% sinh viên dùng máy tính bảng. Không ai hỏi về việc dùng cả hai.`,
      fig: B([['Dùng laptop (%)', a], ['Dùng máy tính bảng (%)', b], ['Dùng cả hai: ít nhất (%)', a + b - 100, true], ['Dùng cả hai: nhiều nhất (%)', b, true]]),
      steps: [
        numQ('low', 'K', 'Ít nhất bao nhiêu phần trăm dùng cả hai?', (a + b - 100) / 100, '0 1 2', 'Hợp không thể vượt 100%.',
          [`${a}% và ${b}%.`, 'Phần tổng hai thanh vượt 100%.', 'P(A ∩ B) ≥ P(A) + P(B) − 1.', `${a}% + ${b}% − 100% = ${a + b - 100}%`, 'Nếu ít hơn, sẽ có hơn 100% sinh viên.'],
          { pct: true, wrongs: [['independence-assumed', a * b / 1e4, `Nhân ${a}% với ${b}%`, 'Phép nhân cần độc lập, đề không cho.'], ['at-least-one', 0, 'Cho là có thể bằng 0', `Tổng hai tỷ lệ là ${a + b}%, chắc chắn có phần chung.`]] }),
        numQ('high', 'K', 'Nhiều nhất bao nhiêu phần trăm dùng cả hai?', b / 100, '1 3', 'Phần chung nằm gọn trong nhóm nhỏ hơn.',
          [`Nhóm nhỏ hơn: ${b}%.`, 'Thanh máy tính bảng.', 'P(A ∩ B) ≤ min(P(A), P(B)).', `min(${a}%; ${b}%) = ${b}%`, 'Khi đó mọi người dùng máy tính bảng đều có laptop.'],
          { pct: true, wrongs: [['double-count', a / 100, 'Lấy nhóm lớn hơn', 'Phần chung không thể lớn hơn nhóm nhỏ.'], ['independence-assumed', a * b / 1e4, 'Nhân hai tỷ lệ', 'Đó chỉ là một khả năng trong khoảng này.']] }),
        pickQ('say', 'C', 'Từ hai khảo sát này, nói được gì về tỷ lệ dùng cả hai?', [['Chỉ biết nằm trong một khoảng', null, 'Đúng: cần hỏi cùng một nhóm người để biết chính xác.'], ['Bằng tích hai tỷ lệ', 'independence-assumed', 'Chưa có căn cứ nói hai việc độc lập.'], ['Bằng tổng hai tỷ lệ', 'double-count', 'Tổng vượt 100%, không thể là xác suất.']],
          '2 3', 'Hai khảo sát có hỏi cùng một người không?',
          [`Khoảng từ ${a + b - 100}% đến ${b}%.`, 'Hai thanh cuối là hai đầu của khoảng.', 'Hai tỷ lệ riêng không quyết định phần chung.', 'Cùng hai tỷ lệ đó, phần chung vẫn có thể nhỏ hoặc lớn.', 'Nếu một khảo sát hỏi cả hai câu cho cùng người thì tính được chính xác.', 'Dựng hai ví dụ 100 người khác nhau.', 'Muốn biết phần chung thì phải thu dữ liệu ghép cặp.'])
      ]
    })
  },
  {
    id: '1.5-S2-c', level: 'S2', context: 'ba câu lạc bộ', structure: 'three-sets', skills: ['double-count', 'needless-subtract', 'complement-miss'],
    sample: { a: 30, b: 25, c: 20, ab: 8, ac: 6, bc: 5, t: 3, out: 27 },
    draw: drawFrom({ a: span(24, 40), b: span(20, 36), c: span(16, 30), ab: span(5, 10), ac: span(5, 10), bc: span(4, 9), t: [2, 3, 4], out: span(15, 40) }),
    valid: ({ a, b, c, ab, ac, bc, t, out }) => { const u = a + b + c - ab - ac - bc + t; return t < Math.min(ab, ac, bc) && out !== u && apart([u, a + b + c, u - t, out, t], 0.9); },
    build: ({ a, b, c, ab, ac, bc, t, out }) => {
      const u = a + b + c - ab - ac - bc + t; const N = u + out;
      return {
        prompt: `${DATA}Trong ${N} bạn: ${a} bạn vào CLB Nhạc, ${b} vào Tranh, ${c} vào Cờ. Nhạc và Tranh chung ${ab}, Nhạc và Cờ chung ${ac}, Tranh và Cờ chung ${bc}. Cả ba: ${t} bạn.`,
        fig: F([['Cộng ba CLB', `=${a + b + c}`], ['Trừ ba phần chung đôi', `=− ${ab + ac + bc}`], ['Trả lại phần chung ba', `+ ${t}`], ['Ít nhất một CLB', `=${u}`], ['Không CLB nào', `=${out}`]]),
        steps: [
          numQ('union', 'K', 'Bao nhiêu bạn vào ít nhất một câu lạc bộ?', u, '0 1 2 3', 'Sau khi trừ ba phần chung đôi, bạn vào cả ba còn được đếm mấy lần?',
            [`Ba nhóm ${a}, ${b}, ${c}; chung đôi ${ab}, ${ac}, ${bc}; chung ba ${t}.`, 'Bốn ô đầu, đi từ trái sang phải.', 'Cộng ba nhóm, trừ ba phần chung đôi, cộng lại phần chung ba.', `${a + b + c} − ${ab + ac + bc} + ${t} = ${u}`, `Không vượt ${N}.`],
            { unit: 'bạn', wrongs: [['double-count', a + b + c, 'Cộng ba nhóm', 'Bạn vào nhiều câu lạc bộ bị đếm nhiều lần.'], ['needless-subtract', u - t, 'Quên cộng lại phần chung ba', 'Bạn vào cả ba được cộng 3 lần, trừ 3 lần nên biến mất.']] }),
          numQ('none', 'K', 'Xác suất một bạn được chọn ngẫu nhiên không vào câu lạc bộ nào?', out / N, '3 4', 'Đối của “ít nhất một”.',
            [`${N} bạn, ${u} bạn có tham gia.`, 'Ô cuối so với tổng.', 'Biến cố đối.', `(${N} − ${u})/${N} = ${pc(out / N)}`, 'Hai phần cộng lại 100%.', 'Ba nhóm vẫn cùng một ý: mỗi người chỉ đếm một lần.'],
            { pct: true, wrongs: [['complement-miss', u / N, 'Lấy phần có tham gia', 'Cần phần đối.'], ['needless-subtract', (out + t) / N, 'Dùng hợp bị thiếu phần chung ba', `Quên cộng lại ${t} bạn.`]] })
        ]
      };
    }
  },
  {
    id: '1.5-S3-a', level: 'S3', transfer: true, context: 'phòng máy nhiều cảm biến', structure: 'alarm-budget', skills: ['double-count', 'at-least-one', 'independence-assumed'],
    sample: { a: 7, b: 6, c: 2, n: 500, cap: 38 },
    draw: drawThen({ a: span(3, 9), b: span(3, 9), c: [1, 2, 3], n: [200, 300, 400, 500], over: [1.35, 1.5, 1.7] }, ({ over, ...p }) => ({ ...p, cap: Math.round((p.n * (p.a + p.b - p.c)) / 100 / over) })),
    valid: ({ a, b, c, n, cap }) => { const all = n * (a + b - c) / 100; return a !== b && c < Math.min(a, b) && Number.isInteger(all) && n * c / 100 <= cap * 0.7 && all >= cap * 1.25 && all <= cap * 2.2 && apart([a + b - c, a + b, c, a + b - a * b / 100], 0.3); },
    build: ({ a, b, c, n, cap }) => {
      const u = a + b - c;
      return {
        prompt: `${DATA}Lúc máy bình thường, cảm biến nhiệt báo nhầm ${a}% số lần đo, cảm biến rung báo nhầm ${b}%, cả hai cùng báo nhầm ${c}%. Mỗi ngày đo ${n} lần. Kỹ thuật viên chỉ xử lý được ${cap} báo động một ngày.`,
        fig: F([['Nhiệt', `${a}%`], ['Rung', `${b}%`], ['Cả hai', `${c}%`], ['Ít nhất một', `=${u}%`], ['Báo nhầm mỗi ngày', `=${n * u / 100}`]]),
        steps: [
          numQ('or', 'K', 'Nếu báo khi có ít nhất một cảm biến báo, xác suất báo nhầm mỗi lần đo?', u / 100, '0 1 2 3', 'Trừ phần cả hai cùng báo.',
            [`${a}%, ${b}%, chung ${c}%.`, 'Ô “Ít nhất một”.', 'Quy tắc cộng.', `${a}% + ${b}% − ${c}% = ${u}%`, `Không nhỏ hơn ${Math.max(a, b)}%.`],
            { pct: true, wrongs: [['double-count', (a + b) / 100, 'Cộng thẳng', 'Lần đo cả hai cùng báo bị tính hai lần.'], ['independence-assumed', (a + b - a * b / 100) / 100, 'Trừ tích hai xác suất', `Đề đã cho phần chung là ${c}%; hai cảm biến không độc lập.`], ['at-least-one', c / 100, 'Lấy phần cả hai cùng báo', 'Đó là quy tắc “và”.']] }),
          numQ('daily', 'K', 'Trung bình mỗi ngày có bao nhiêu báo nhầm?', n * u / 100, '3 4', 'Nhân với số lần đo.',
            [`${n} lần đo, ${u}% báo nhầm.`, 'Ô cuối.', 'Số trông đợi = n × p.', `${n} × ${u}% = ${n * u / 100}`, `So với ${cap}.`],
            { unit: 'lần', wrongs: [['double-count', n * (a + b) / 100, 'Dùng tổng chưa trừ', 'Mỗi lần đo chỉ sinh một báo động.'], ['at-least-one', n * c / 100, 'Dùng phần cả hai cùng báo', 'Quy tắc đang là “ít nhất một”.']] }),
          pickQ('act', 'T', 'Kỹ thuật viên bị quá tải. Đổi sang quy tắc nào, và phải hỏi thêm gì?', [['“Cả hai cùng báo”, và hỏi có bỏ sót sự cố không', null, `Đúng: còn ${n * c / 100} báo nhầm mỗi ngày, nhưng dễ bỏ sót hơn.`], ['“Cả hai cùng báo”, không cần hỏi gì thêm', 'at-least-one', 'Quy tắc chặt giảm báo nhầm nhưng có thể bỏ sót sự cố thật.'], ['Giữ “ít nhất một”, vì hai tỷ lệ đều nhỏ', 'double-count', `Tỷ lệ nhỏ nhưng đo nhiều lần nên vẫn vượt ${cap}.`]],
            '2 4', 'Giảm báo nhầm thì đánh đổi điều gì?',
            [`“Hoặc”: ${n * u / 100} lần; “và”: ${n * c / 100} lần mỗi ngày.`, 'So ô “Cả hai” với ô “Báo nhầm mỗi ngày”.', 'P(A ∩ B) ≤ P(A ∪ B): quy tắc “và” luôn báo ít hơn.', 'Ít báo nhầm hơn, nhưng sự cố chỉ làm một cảm biến báo sẽ bị bỏ qua.', 'Nếu bỏ sót gây cháy máy, thêm người trực có thể tốt hơn đổi quy tắc.', 'Cần tỷ lệ phát hiện khi máy hỏng thật, đề chưa cho.', 'Mọi con số ở đây tính lúc máy bình thường.'])
        ]
      };
    }
  },
  {
    id: '1.5-S3-b', level: 'S3', transfer: true, context: 'dự báo mưa hai buổi', structure: 'claim-over-100', skills: ['double-count', 'complement-miss', 'independence-assumed'],
    sample: { a: 60, b: 55, none: 25 },
    draw: drawFrom({ a: span(45, 80, 5), b: span(35, 75, 5), none: span(10, 40, 5) }),
    valid: ({ a, b, none }) => { const both = a + b + none - 100; return a + b > 100 && both > 5 && both < Math.min(a, b) - 4 && 100 - none > Math.max(a, b) && apart([100 - none, none, a + b, both, a * b / 100, a + b - 100], 1.5); },
    build: ({ a, b, none }) => {
      const u = 100 - none; const both = a + b - u;
      return {
        prompt: `${DATA}Dự báo: sáng mưa ${a}%, chiều mưa ${b}%, cả ngày khô ráo ${none}%. Bạn cùng phòng nói: “${a} + ${b} = ${a + b}%, chắc chắn mưa.”`,
        fig: B([['Sáng mưa (%)', a], ['Chiều mưa (%)', b], ['Khô cả ngày (%)', none], ['Có mưa trong ngày (%)', u, true], ['Mưa cả hai buổi (%)', both, true]]),
        steps: [
          numQ('rain', 'K', 'Xác suất trong ngày có mưa?', u / 100, '2 3', 'Đối của “khô cả ngày”.',
            [`Khô cả ngày: ${none}%.`, 'Thanh khô và thanh có mưa bù nhau.', 'P(ít nhất một buổi mưa) = 1 − P(không buổi nào mưa).', `100% − ${none}% = ${u}%`, 'Không vượt 100%.'],
            { pct: true, wrongs: [['double-count', 1, 'Trả lời 100%', 'Tổng vượt 100% vì ngày mưa cả hai buổi bị tính hai lần.'], ['complement-miss', none / 100, 'Lấy xác suất khô', 'Cần biến cố đối.']] }),
          numQ('both', 'K', 'Xác suất mưa cả hai buổi?', both / 100, '0 1 3 4', 'Phần dư khi cộng thẳng.',
            [`${a}%, ${b}%, hợp ${u}%.`, 'Thanh cuối.', 'P(A ∩ B) = P(A) + P(B) − P(A ∪ B).', `${a}% + ${b}% − ${u}% = ${both}%`, `Không vượt ${Math.min(a, b)}%.`],
            { pct: true, wrongs: [['independence-assumed', a * b / 1e4, 'Nhân hai xác suất', 'Mưa sáng và mưa chiều thường liên quan nhau.'], ['double-count', (a + b - 100) / 100, 'Lấy phần vượt 100%', `Hợp là ${u}%, không phải 100%.`]] }),
          pickQ('act', 'T', 'Bạn có buổi dã ngoại cả ngày. Nên nói gì với bạn cùng phòng?', [['Khả năng mưa cao nhưng không chắc; nên chuẩn bị chỗ trú', null, 'Đúng: quyết định theo xác suất, không cần chắc chắn.'], ['Chắc chắn mưa, nên hủy ngay', 'double-count', `Vẫn còn ${none}% khả năng khô cả ngày.`], [`Chỉ ${both}% khả năng mưa, nên cứ đi`, 'complement-miss', 'Đó là xác suất mưa cả hai buổi, không phải có mưa.']],
            '2 3', 'Còn bao nhiêu khả năng khô ráo?',
            [`Có mưa ${u}%, khô ${none}%.`, 'Hai thanh bù nhau.', 'Tổng hai xác suất không phải xác suất của hợp.', `Con số ${a + b}% không phải xác suất vì vượt 100%.`, 'Nếu mưa chỉ xảy ra ở đúng một buổi, tổng mới bằng hợp.', 'Kể 100 ngày giống vậy: bao nhiêu ngày khô?', 'Chuẩn bị tùy chi phí: mang bạt rẻ hơn hủy chuyến.'])
        ]
      };
    }
  },
  {
    id: '1.5-S3-c', level: 'S3', transfer: true, context: 'chọn lỗi để sửa trước', structure: 'marginal-gain', skills: ['overlap-ignored', 'double-count', 'complement-miss'],
    sample: { a: 12, b: 9, c: 7 },
    draw: drawFrom({ a: span(8, 24), b: span(6, 22), c: span(3, 14) }),
    valid: ({ a, b, c }) => b < a && c < b - 1 && apart([a - c, a, b, b - c, a + b - c, a + b, c], 0.6),
    build: ({ a, b, c }) => ({
      prompt: `${DATA}${a}% phiên gặp lỗi thanh toán, ${b}% phiên gặp lỗi tải ảnh, ${c}% phiên gặp cả hai. Phiên nào có lỗi thì khách khó chịu. Đội chỉ sửa được một lỗi.`,
      fig: B([['Lỗi thanh toán (%)', a], ['Lỗi tải ảnh (%)', b], ['Cả hai (%)', c], ['Phiên có lỗi (%)', a + b - c, true], ['Bớt được nếu sửa thanh toán (%)', a - c, true]]),
      steps: [
        numQ('any', 'K', 'Hiện nay bao nhiêu phần trăm phiên có lỗi?', (a + b - c) / 100, '0 1 2 3', 'Mỗi phiên chỉ tính một lần.',
          [`${a}%, ${b}%, chung ${c}%.`, 'Thanh “Phiên có lỗi”.', 'Quy tắc cộng.', `${a}% + ${b}% − ${c}% = ${a + b - c}%`, `Không nhỏ hơn ${a}%.`],
          { pct: true, wrongs: [['double-count', (a + b) / 100, 'Cộng thẳng', 'Phiên có cả hai lỗi bị tính hai lần.']] }),
        numQ('gain', 'K', 'Sửa lỗi thanh toán thì số phiên có lỗi giảm bao nhiêu điểm phần trăm?', (a - c) / 100, '0 2 4', 'Phiên có cả hai lỗi thì vẫn còn lỗi tải ảnh.',
          [`Sau khi sửa còn ${b}% phiên có lỗi.`, 'Thanh thanh toán bớt phần chung.', 'Chỉ phiên “chỉ lỗi thanh toán” mới hết lỗi.', `${a}% − ${c}% = ${a - c}%`, `${a + b - c}% − ${b}% cũng bằng ${a - c}%.`],
          { pct: true, wrongs: [['overlap-ignored', a / 100, `Trả lời ${a}%`, `${c}% phiên vẫn còn lỗi tải ảnh.`], ['complement-miss', b / 100, 'Lấy phần còn lại sau khi sửa', 'Câu hỏi là phần giảm.']] }),
        pickQ('act', 'T', 'Một đồng nghiệp nói sửa cả hai lỗi sẽ giảm tổng hai tỷ lệ. Nhận xét nào đúng?', [['Giảm ít hơn tổng, vì phiên có cả hai lỗi chỉ hết một lần', null, 'Đúng: tối đa giảm bằng hợp của hai lỗi.'], ['Đúng, vì mỗi lỗi giảm phần của nó', 'overlap-ignored', 'Phần chung bị tính hai lần.'], ['Giảm nhiều hơn tổng, vì hai lỗi liên quan nhau', 'independence-assumed', 'Không thể giảm nhiều hơn số phiên đang có lỗi.']],
          '2 3', 'Hiện có bao nhiêu phiên có lỗi?',
          [`Phiên có lỗi: ${a + b - c}%, tổng hai tỷ lệ: ${a + b}%.`, 'Thanh “Cả hai” là phần bị tính dư.', 'Lợi ích gộp = phần hợp, không phải tổng.', `Sửa cả hai giảm nhiều nhất ${a + b - c} điểm phần trăm.`, 'Nếu hai lỗi không bao giờ đi cùng nhau thì đồng nghiệp nói đúng.', 'Lấy 100 phiên rồi đếm từng nhóm.', 'Khi xếp ưu tiên, so phần giảm thêm chứ không so tỷ lệ gốc.'])
      ]
    })
  },
  {
    id: '1.5-F-a', level: 'F', context: 'tỷ lệ mở thư', structure: 'base-complement', skills: ['complement-miss', 'unsure', 'at-least-one'],
    sample: { p: 35 },
    draw: drawFrom({ p: span(12, 88) }),
    valid: ({ p }) => p !== 50,
    build: ({ p }) => ({
      prompt: `${DATA}${p}% người nhận mở thư.`,
      fig: B([['Mọi người nhận (%)', 100], ['Mở thư (%)', p], ['Không mở (%)', 100 - p, true]]),
      steps: [numQ('not', 'K', 'Xác suất một người không mở thư?', (100 - p) / 100, '0 1 2', 'Mở và không mở cộng lại đủ 100%.',
        [`Mở thư: ${p}%.`, 'Hai thanh dưới ghép lại bằng thanh trên.', 'P(Aᶜ) = 1 − P(A).', `100% − ${p}% = ${100 - p}%`, 'Cộng lại được 100%.', 'Khi đếm trực tiếp khó, đếm phần đối.'],
        { pct: true, wrongs: [['complement-miss', p / 100, 'Lấy phần mở thư', 'Câu hỏi là phần còn lại.']] })]
    })
  },
  {
    id: '1.5-F-b', level: 'F', context: 'phiếu hỗ trợ', structure: 'base-disjoint', skills: ['needless-subtract', 'complement-miss', 'independence-assumed'],
    sample: { a: 8, b: 5, c: 12 },
    draw: drawFrom({ a: span(4, 14), b: span(3, 12), c: span(6, 20) }),
    valid: ({ a, b, c }) => a !== b && a + b !== c && apart([(a + b) / (a + b + c), a / (a + b + c), c / (a + b + c), a * b / (a + b + c) ** 2], 0.02),
    build: ({ a, b, c }) => {
      const n = a + b + c;
      return {
        prompt: `Có ${a} phiếu lỗi mạng, ${b} phiếu lỗi đăng nhập và ${c} phiếu lỗi thanh toán, mỗi phiếu đúng một loại. Lấy ngẫu nhiên một phiếu.`,
        fig: C([['Mạng', a, 'a'], ['Đăng nhập', b, 'c'], ['Thanh toán', c, 'd']], 'phiếu'),
        steps: [numQ('either', 'K', 'Xác suất phiếu đó là lỗi mạng hoặc lỗi đăng nhập?', (a + b) / n, '0 1', 'Một phiếu có thể thuộc cả hai loại không?',
          [`${a} phiếu mạng, ${b} phiếu đăng nhập trong ${n} phiếu.`, 'Hai nhóm ô đầu.', 'Hai nhóm rời nhau thì cộng.', `(${a} + ${b})/${n} = ${pc((a + b) / n)}`, `Đối của “thanh toán”: 1 − ${c}/${n}.`, 'Không có phần chung thì không có gì để trừ.'],
          { pct: true, wrongs: [['needless-subtract', a / n, 'Chỉ tính lỗi mạng', 'Lỗi đăng nhập cũng thỏa.'], ['independence-assumed', a * b / n ** 2, 'Nhân hai xác suất', '“Hoặc” với hai nhóm rời nhau thì cộng.'], ['complement-miss', c / n, 'Tính lê', 'Lê không thuộc biến cố.']] })]
      };
    }
  },
  {
    id: '1.5-F-c', level: 'F', context: 'phân công dự án', structure: 'base-overlap', skills: ['double-count', 'at-least-one', 'unsure'],
    sample: { a: 9, b: 7, c: 3 },
    draw: drawFrom({ a: span(7, 16), b: span(6, 14), c: span(2, 6) }),
    valid: ({ a, b, c }) => c < Math.min(a, b) - 1 && a + b - c > 9 && apart([a + b - c, a + b, c, a + b - 2 * c, a, b], 0.5),
    build: ({ a, b, c }) => ({
      prompt: `Trong một dự án, ${a} sinh viên nhận việc viết mã, ${b} nhận việc kiểm thử, trong đó ${c} sinh viên nhận cả hai.`,
      fig: C([['Chỉ viết mã', a - c, 'a'], ['Cả hai', c, 'c'], ['Chỉ kiểm thử', b - c, 'b']], 'người'),
      steps: [numQ('people', 'K', 'Có tất cả bao nhiêu sinh viên được phân công?', a + b - c, '0 1 2', 'Đếm người, không đếm việc.',
        [`${a} người, ${b} người, chung ${c}.`, 'Mỗi ô là một người.', 'Cộng rồi trừ phần đếm trùng.', `${a} + ${b} − ${c} = ${a + b - c}`, `Đếm ô: ${a - c} + ${c} + ${b - c}.`, 'Trừ một lần vì phần chung bị cộng dư một lần.'],
        { unit: 'người', wrongs: [['double-count', a + b, 'Cộng hai việc', 'Người làm hai việc bị đếm hai lần.'], ['at-least-one', c, 'Lấy người làm cả hai', 'Câu hỏi là mọi người được phân công.']] })]
    })
  }
];
export default templates;

const BAR = (a, b, c, u) => B([['A (%)', a], ['B (%)', b], ['Cả hai (%)', c], ['Ít nhất một (%)', u]]);
export const contrasts = {
  'double-count': {
    title: 'Cộng thẳng đúng khi nào?', cases: [
      { name: 'Xung khắc', fig: BAR(20, 15, 0, 35), hl: '0 1 3', text: 'Không có phần chung: 20 + 15 = 35%.' },
      { name: 'Có phần chung', fig: BAR(20, 15, 10, 25), hl: '0 1 2 3', text: '20 + 15 − 10 = 25%.' }],
    ask: 'Có trường hợp nào thuộc cả hai không?'
  },
  'at-least-one': {
    title: '“Ít nhất một” và “cả hai”', cases: [
      { name: 'Ít nhất một', fig: BAR(20, 15, 10, 25), hl: '3', text: '25%: A, hoặc B, hoặc cả hai.' },
      { name: 'Cả hai', fig: BAR(20, 15, 10, 25), hl: '2', text: '10%: phải có đủ A và B.' }],
    ask: 'Chỉ có A thôi thì đã thỏa chưa?'
  },
  'complement-miss': {
    title: 'Đối của cái gì?', cases: [
      { name: 'Đối của “ít nhất một”', fig: B([['Ít nhất một (%)', 25], ['Không cái nào (%)', 75]]), hl: '0 1', text: '100 − 25 = 75%: không có cả A lẫn B.' },
      { name: 'Đối của “cả hai”', fig: B([['Cả hai (%)', 10], ['Không đủ cả hai (%)', 90]]), hl: '0 1', text: '100 − 10 = 90%: vẫn gồm người có đúng một.' }],
    ask: 'Đọc lại biến cố rồi thêm chữ “không” vào trước.'
  }
};
contrasts['needless-subtract'] = contrasts['double-count'];
contrasts['independence-assumed'] = contrasts['double-count'];
contrasts['overlap-ignored'] = contrasts['double-count'];
contrasts.default = contrasts['double-count'];
