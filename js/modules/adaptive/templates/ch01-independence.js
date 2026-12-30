/** Bài 1.7 · Quy tắc nhân, độc lập và xung khắc. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, R, F, C } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, drawThen, span, apart, pc, n4 } from './steps.js';

export const errors = {
  'disjoint-vs-independent': { dim: 'C', label: 'Nhầm xung khắc với độc lập' },
  'assume-independent': { dim: 'T', label: 'Nhân thẳng khi chưa có căn cứ độc lập' },
  replacement: { dim: 'K', label: 'Quên xác suất đổi sau khi lấy ra không trả lại' },
  'add-for-and': { dim: 'K', label: 'Cộng khi cần nhân cho “và”' },
  'at-least-one': { dim: 'C', label: 'Nhầm “ít nhất một” với “tất cả”' },
  memory: { dim: 'C', label: 'Tin rằng lần trước ảnh hưởng lần sau dù độc lập', root: 'assume-independent' }
};
const DATA = 'Dữ liệu giả lập. ';
const pw = (v) => `=${n4(v)}`;

const templates = [
  {
    id: '1.7-S1-a', level: 'S1', context: 'hai chuông báo thức', structure: 'product', skills: ['add-for-and', 'at-least-one', 'assume-independent'],
    sample: { a: 10, b: 15 },
    draw: drawFrom({ a: span(5, 30, 5), b: span(5, 40, 5) }),
    valid: ({ a, b }) => a !== b && apart([a * b / 1e4, (a + b) / 100, (a + b) / 100 - a * b / 1e4, 1 - a * b / 1e4, (100 - a) * (100 - b) / 1e4, 1 - (a + b) / 100], 0.008),
    build: ({ a, b }) => {
      const x = a * b / 1e4;
      return {
        prompt: `${DATA}Bạn đặt hai chuông. Chuông 1 không kêu với xác suất ${a}%, chuông 2 không kêu với xác suất ${b}%. Giả sử hai chuông độc lập.`,
        fig: R([['Chuông 1 hỏng', `${a}%`, [['Chuông 2 hỏng', `${b}%`, pw(x)], ['Chuông 2 kêu', `${100 - b}%`, pw(a / 100 - x)]]], ['Chuông 1 kêu', `${100 - a}%`, [['Chuông 2 hỏng', `${b}%`, pw((100 - a) * b / 1e4)], ['Chuông 2 kêu', `${100 - b}%`, pw((100 - a) * (100 - b) / 1e4)]]]]),
        steps: [
          numQ('both', 'K', 'Xác suất cả hai chuông cùng không kêu?', x, '0.0', 'Đi dọc nhánh hỏng rồi hỏng.',
            [`${a}% và ${b}%, độc lập.`, 'Lá trên cùng.', 'Độc lập: P(A ∩ B) = P(A) × P(B).', `${a}% × ${b}% = ${pc(x)}`, `Nhỏ hơn cả ${Math.min(a, b)}%.`],
            { pct: true, wrongs: [['add-for-and', (a + b) / 100, `Cộng ${a}% và ${b}%`, 'Cần cả hai cùng xảy ra thì khó hơn, số phải nhỏ đi.'], ['at-least-one', (a + b) / 100 - x, 'Tính ít nhất một chuông hỏng', 'Đề hỏi cả hai cùng hỏng.']] }),
          numQ('wake', 'K', 'Xác suất có ít nhất một chuông kêu?', 1 - x, '0.0 0.1 1.0 1.1', 'Đối của “cả hai cùng hỏng”.',
            [`Cả hai hỏng: ${pc(x)}.`, 'Ba lá còn lại.', 'P(ít nhất một kêu) = 1 − P(không chuông nào kêu).', `100% − ${pc(x)} = ${pc(1 - x)}`, 'Lớn hơn cả hai xác suất kêu riêng.'],
            { pct: true, wrongs: [['at-least-one', (100 - a) * (100 - b) / 1e4, 'Tính cả hai cùng kêu', 'Chỉ cần một chuông kêu là đủ.'], ['add-for-and', 1 - (a + b) / 100, `Trừ cả ${a}% và ${b}%`, 'Phần cả hai cùng hỏng bị trừ hai lần.']] }),
          pickQ('assume', 'T', 'Hai chuông cùng cắm một ổ điện. Con số vừa tính còn tin được không?', [['Chưa, vì mất điện làm cả hai cùng hỏng', null, 'Đúng: nguyên nhân chung phá vỡ giả định độc lập.'], ['Vẫn tin được, vì là hai chuông khác nhau', 'assume-independent', 'Hai vật khác nhau vẫn có thể hỏng vì một lý do chung.'], ['Vẫn tin được, vì hai chuông xung khắc', 'disjoint-vs-independent', 'Chúng có thể cùng hỏng nên không xung khắc.']],
            '0.0', 'Có việc gì làm cả hai cùng hỏng không?',
            ['Cùng một ổ điện.', 'Lá “cả hai hỏng” sẽ nặng hơn nhiều.', 'Quy tắc nhân này cần độc lập.', 'Khi mất điện, chuông 1 hỏng thì chuông 2 gần như chắc chắn hỏng.', 'Nếu một chuông chạy pin thì giả định hợp lý hơn.', 'Hỏi: biết chuông 1 hỏng, khả năng chuông 2 hỏng có đổi không?', 'Dự phòng chỉ có ích khi hai thứ hỏng vì lý do khác nhau.'])
        ]
      };
    }
  },
  {
    id: '1.7-S1-b', level: 'S1', context: 'ăn sáng và đi muộn', structure: 'check-table', skills: ['assume-independent', 'disjoint-vs-independent', 'add-for-and'],
    sample: { N: 200, a: 80, b: 50, ab: 32 },
    draw: drawThen({ N: [100, 200], pa: [30, 40, 60, 70], pb: [20, 25, 30, 40, 50], up: [1.35, 1.5, 1.6, 0.5, 0.6] }, ({ N, pa, pb, up }) => ({ N, a: N * pa / 100, b: N * pb / 100, ab: Math.round(N * pa * pb * up / 1e4) })),
    valid: ({ N, a, b, ab }) => ab < Math.min(a, b) - 2 && a + b - ab < N - 2 && Number.isInteger(a * b / N) && apart([ab / N, a * b / N / N, (a + b) / N, a / N, b / N], 0.02),
    build: ({ N, a, b, ab }) => {
      const prod = a * b / N / N; const more = ab / N > prod;
      return {
        prompt: `${DATA}Hỏi ${N} bạn trong một tuần: ${a} bạn bỏ bữa sáng, ${b} bạn đi muộn, ${ab} bạn vừa bỏ bữa sáng vừa đi muộn.`,
        fig: T(['', 'Đi muộn', 'Đúng giờ', 'Tổng'], [['Bỏ bữa sáng', ab, a - ab, a], ['Có ăn sáng', b - ab, N - a - b + ab, N - a], ['Tổng', b, N - b, N]]),
        steps: [
          numQ('joint', 'K', 'Tỷ lệ bạn vừa bỏ bữa sáng vừa đi muộn?', ab / N, '0.1 2.3', 'Ô giao chia cho mọi bạn.',
            [`${ab} trong ${N} bạn.`, 'Ô giao và ô tổng.', 'P(A ∩ B) = số ở ô giao / tổng.', `${ab}/${N} = ${pc(ab / N)}`, `Không vượt ${pc(Math.min(a, b) / N)}.`],
            { pct: true, wrongs: [['add-for-and', (a + b) / N, 'Cộng hai nhóm', '“Vừa … vừa …” là phần giao.']] }),
          numQ('prod', 'K', 'Nếu hai việc độc lập, tỷ lệ đó phải bằng bao nhiêu?', prod, '0.3 2.1 2.3', 'Nhân hai tỷ lệ riêng.',
            [`${pc(a / N)} và ${pc(b / N)}.`, 'Hai ô tổng.', 'Độc lập nghĩa là P(A ∩ B) = P(A)P(B).', `${pc(a / N)} × ${pc(b / N)} = ${pc(prod)}`, `Ứng với ${a * b / N} bạn.`],
            { pct: true, wrongs: [['disjoint-vs-independent', 0, 'Cho là 0', 'Bằng 0 là xung khắc, không phải độc lập.'], ['add-for-and', (a + b) / N, 'Cộng hai tỷ lệ', 'Độc lập dùng phép nhân.']] }),
          pickQ('say', 'C', 'So hai con số, nói gì về nhóm bạn này?', [['Trong nhóm này hai việc không độc lập', null, 'Đúng: phần giao thật khác xa tích.'], ['Hai việc độc lập, vì là hai việc khác nhau', 'assume-independent', 'Phải so bằng số, không dựa vào tên gọi.'], ['Hai việc xung khắc, vì phần giao khác tích', 'disjoint-vs-independent', `Có ${ab} bạn làm cả hai nên không xung khắc.`]],
            '0.1', 'Phần giao thật có bằng tích không?',
            [`${pc(ab / N)} so với ${pc(prod)}.`, 'Ô giao.', 'Bằng nhau thì độc lập, khác xa thì phụ thuộc.', `Bỏ bữa sáng đi kèm đi muộn ${more ? 'nhiều' : 'ít'} hơn mức độc lập.`, `Nếu ô giao đúng bằng ${a * b / N} thì hai việc độc lập trong nhóm này.`, 'So tỷ lệ đi muộn ở hai hàng.', 'Phụ thuộc chưa có nghĩa là bỏ bữa sáng gây đi muộn.'])
        ]
      };
    }
  },
  {
    id: '1.7-S1-c', level: 'S1', context: 'lấy một chiếc áo', structure: 'disjoint', skills: ['disjoint-vs-independent', 'add-for-and', 'assume-independent'],
    sample: { a: 6, b: 4, c: 10 },
    draw: drawFrom({ a: span(3, 12), b: span(2, 10), c: span(2, 12) }),
    valid: ({ a, b, c }) => { const n = a + b + c; return a !== b && apart([a * b / n / n, (a + b) / n, a / n, b / n, 0], 0.02); },
    build: ({ a, b, c }) => {
      const n = a + b + c;
      return {
        prompt: `${DATA}Tủ có ${a} áo trắng, ${b} áo xanh, ${c} áo màu khác. Lấy ngẫu nhiên một chiếc. A: áo trắng. B: áo xanh.`,
        fig: C([['Trắng', a, 'a'], ['Xanh', b, 'b'], ['Màu khác', c, 'd']], 'áo'),
        steps: [
          numQ('joint', 'K', 'P(A ∩ B) bằng bao nhiêu?', 0, '0 1', 'Một chiếc áo có thể thuộc cả hai nhóm không?',
            ['Chỉ lấy một chiếc, mỗi chiếc một màu.', 'Hai nhóm ô không có ô chung.', 'Xung khắc: không thể cùng xảy ra.', `0/${n} = 0`, 'Tìm thử một chiếc vừa trắng vừa xanh: không có.'],
            { pct: true, wrongs: [['assume-independent', a * b / n / n, 'Nhân hai xác suất', 'Chỉ nhân được khi độc lập.'], ['add-for-and', (a + b) / n, 'Cộng hai xác suất', 'Đó là “trắng hoặc xanh”.']] }),
          numQ('prod', 'K', 'P(A) × P(B) bằng bao nhiêu?', a * b / n / n, '0 1 2', 'Tính từng xác suất rồi nhân.',
            [`P(A) = ${a}/${n}, P(B) = ${b}/${n}.`, 'Từng nhóm ô so với cả tủ.', 'Đây là số cần so để kiểm độc lập.', `${a}/${n} × ${b}/${n} = ${pc(a * b / n / n)}`, 'Lớn hơn 0 vì cả hai nhóm đều có áo.'],
            { pct: true, wrongs: [['disjoint-vs-independent', 0, 'Trả lời 0', '0 là P(A ∩ B), không phải tích.'], ['add-for-and', (a + b) / n, 'Cộng', 'Cần tích.']] }),
          pickQ('say', 'C', 'A và B quan hệ thế nào?', [['Xung khắc và không độc lập', null, 'Đúng: biết áo trắng thì chắc chắn không xanh.'], ['Xung khắc nên độc lập', 'disjoint-vs-independent', 'Biết A xảy ra làm P(B) tụt về 0, đó là phụ thuộc rất mạnh.'], ['Độc lập, vì màu áo không ảnh hưởng nhau', 'assume-independent', 'Chỉ lấy một chiếc nên màu này loại trừ màu kia.']],
            '0 1', 'Biết đã lấy áo trắng, khả năng áo xanh còn bao nhiêu?',
            [`P(A ∩ B) = 0, tích = ${pc(a * b / n / n)}.`, 'Hai nhóm ô tách rời.', 'Độc lập cần P(A ∩ B) = P(A)P(B).', '0 khác một số dương nên không độc lập.', 'Nếu lấy hai chiếc có trả lại, “chiếc đầu trắng” và “chiếc sau xanh” lại độc lập.', 'So P(B) với P(B | A).', 'Hai chữ này gần như trái nhau khi cả hai biến cố đều có thể xảy ra.'])
        ]
      };
    }
  },
  {
    id: '1.7-S2-a', level: 'S2', context: 'linh kiện từ lô nhỏ', structure: 'without-replacement', skills: ['replacement', 'add-for-and', 'at-least-one'],
    sample: { n: 12, d: 4 },
    draw: drawFrom({ n: span(8, 20), d: span(3, 9) }),
    valid: ({ n, d }) => d < n - 3 && apart([d * (d - 1) / n / (n - 1), d * d / n / n, d / n, (d - 1) / (n - 1), 2 * d / n, d * (d - 1) / n / n], 0.007),
    build: ({ n, d }) => {
      const x = d * (d - 1) / n / (n - 1);
      return {
        prompt: `${DATA}Lô ${n} linh kiện có ${d} cái lỗi. Lấy ngẫu nhiên hai cái, không trả lại.`,
        fig: F([['Lần 1: lỗi', `${d}/${n}`], ['Lần 2: lỗi, nếu lần 1 lỗi', `=${d - 1}/${n - 1}`], ['Cả hai lỗi', pw(x)], ['Nếu có trả lại', pw(d * d / n / n)]]),
        steps: [
          numQ('second', 'K', 'Cái đầu đã lỗi. Xác suất cái thứ hai lỗi?', (d - 1) / (n - 1), '0 1', 'Đếm lại trong hộp còn gì.',
            [`Còn ${n - 1} cái, ${d - 1} cái lỗi.`, 'Ô thứ hai.', 'Không trả lại thì tử và mẫu đều đổi.', `${d - 1}/${n - 1} = ${pc((d - 1) / (n - 1))}`, `Nhỏ hơn ${d}/${n}.`],
            { pct: true, wrongs: [['replacement', d / n, 'Giữ nguyên xác suất', 'Đã mất một cái lỗi khỏi lô.'], ['replacement', (d - 1) / n, 'Chỉ giảm tử số', 'Tổng số cái cũng giảm.']] }),
          numQ('both', 'K', 'Xác suất cả hai cái đều lỗi?', x, '0 1 2', 'Nhân dọc hai lần lấy.',
            [`${d}/${n} rồi ${d - 1}/${n - 1}.`, 'Ba ô đầu.', 'P(A ∩ B) = P(A) × P(B | A).', `${d}/${n} × ${d - 1}/${n - 1} = ${pc(x)}`, 'Nhỏ hơn khi có trả lại.'],
            { pct: true, wrongs: [['replacement', d * d / n / n, 'Nhân hai lần cùng một xác suất', 'Chỉ đúng khi trả lại.'], ['add-for-and', 2 * d / n, 'Cộng hai xác suất', 'Cả hai cùng lỗi thì nhân.']] }),
          pickQ('why', 'C', 'Hai lần lấy này có độc lập không?', [['Không, vì lần đầu làm đổi thành phần của lô', null, 'Đúng: xác suất lần hai phụ thuộc kết quả lần một.'], ['Có, vì mỗi lần đều lấy ngẫu nhiên', 'assume-independent', 'Ngẫu nhiên chưa đủ; lô đã khác đi.'], ['Không, vì hai lần lấy xung khắc', 'disjoint-vs-independent', 'Cả hai cùng lỗi vẫn xảy ra được.']],
            '1 3', 'So xác suất lần hai khi lần một lỗi và khi lần một tốt.',
            [`Lần một lỗi: ${d - 1}/${n - 1}. Lần một tốt: ${d}/${n - 1}.`, 'So ô thứ hai với ô đầu.', 'Độc lập nghĩa là lần một không đổi xác suất lần hai.', 'Hai phân số khác nhau nên phụ thuộc.', 'Nếu trả lại và trộn đều, hai lần lấy độc lập.', 'Đếm hộp sau từng tình huống.', 'Kiểm lô nhỏ thì dùng tính không trả lại.'])
        ]
      };
    }
  },
  {
    id: '1.7-S2-b', level: 'S2', context: 'dây chuyền ba khâu nối tiếp', structure: 'series', skills: ['at-least-one', 'add-for-and', 'assume-independent'],
    sample: { a: 95, b: 88, c: 80 },
    draw: drawFrom({ a: [90, 92, 95, 96, 98], b: [85, 88, 90, 94, 95], c: [80, 85, 90, 92] }),
    valid: ({ a, b, c }) => a > b && b > c && (300 - a - b - c) / 100 - (1 - a * b * c / 1e6) > 0.012,
    build: ({ a, b, c }) => {
      const ok = a * b * c / 1e6; const lost = (300 - a - b - c) / 100;
      return {
        prompt: `${DATA}Một yêu cầu phải qua ba khâu nối tiếp, mỗi khâu chạy tốt với xác suất ${a}%, ${b}%, ${c}%. Giả sử ba khâu độc lập. Hỏng một khâu là yêu cầu thất bại.`,
        fig: F([['Khâu 1 tốt', `${a}%`], ['Khâu 2 tốt', `${b}%`], ['Khâu 3 tốt', `${c}%`], ['Cả ba tốt', `=${pc(ok)}`], ['Thất bại', `=${pc(1 - ok)}`]]),
        steps: [
          numQ('all', 'K', 'Xác suất yêu cầu thành công?', ok, '0 1 2 3', 'Phải tốt cả ba khâu.',
            [`${a}%, ${b}%, ${c}%.`, 'Đi qua cả ba ô đầu.', 'Độc lập: nhân cả ba.', `${a}% × ${b}% × ${c}% = ${pc(ok)}`, `Nhỏ hơn khâu yếu nhất (${c}%).`],
            { pct: true, wrongs: [['at-least-one', c / 100, 'Lấy khâu yếu nhất', 'Hai khâu kia cũng có lúc hỏng.'], ['add-for-and', (a + b + c) / 300, 'Lấy trung bình ba khâu', 'Cần cả ba cùng tốt thì nhân.']] }),
          numQ('fail', 'K', 'Xác suất yêu cầu thất bại?', 1 - ok, '3 4', 'Có ít nhất một khâu hỏng.',
            [`Thành công: ${pc(ok)}.`, 'Hai ô cuối bù nhau.', 'P(ít nhất một hỏng) = 1 − P(cả ba tốt).', `100% − ${pc(ok)} = ${pc(1 - ok)}`, 'Lớn hơn tỷ lệ hỏng của từng khâu.', 'Càng nối dài chuỗi, yêu cầu càng dễ thất bại.'],
            { pct: true, wrongs: [['add-for-and', lost, 'Cộng ba tỷ lệ hỏng', 'Các lần hỏng cùng lúc bị đếm trùng.'], ['at-least-one', (100 - a) * (100 - b) * (100 - c) / 1e6, 'Nhân ba tỷ lệ hỏng', 'Đó là cả ba cùng hỏng.']] })
        ]
      };
    }
  },
  {
    id: '1.7-S2-c', level: 'S2', context: 'quảng cáo hai kênh', structure: 'solve-independent', skills: ['add-for-and', 'disjoint-vs-independent', 'at-least-one'],
    sample: { a: 40, b: 30 },
    draw: drawFrom({ a: span(20, 80, 10), b: span(10, 70, 5) }),
    valid: ({ a, b }) => { const j = a * b / 1e4; return a !== b && apart([b / 100, a / 100 - j, j, (a + b) / 100 - j, (a + b) / 100, a / 100, a * a * b / 1e6], 0.012); },
    build: ({ a, b }) => {
      const j = a * b / 1e4;
      return {
        prompt: `${DATA}${a}% khách thấy quảng cáo trên báo. ${pc(j)} khách thấy cả trên báo và trên tivi. Công ty tin rằng hai kênh độc lập.`,
        fig: B([['Thấy trên báo', a / 100], ['Thấy cả hai', j], ['Thấy trên tivi', b / 100, true], ['Thấy ít nhất một', (a + b) / 100 - j, true]]),
        steps: [
          numQ('tv', 'K', 'Nếu đúng là độc lập, bao nhiêu khách thấy trên tivi?', b / 100, '0 1 2', 'Tích của hai xác suất đã biết.',
            [`Báo ${a}%, cả hai ${pc(j)}.`, 'Thanh “cả hai” chia cho thanh “báo”.', 'P(A ∩ B) = P(A)P(B) nên P(B) = P(A ∩ B) / P(A).', `${pc(j)} / ${a}% = ${b}%`, `${a}% × ${b}% = ${pc(j)}.`],
            { pct: true, wrongs: [['add-for-and', a / 100 - j, 'Trừ hai số', 'Độc lập dùng phép nhân nên phải chia ngược lại.'], ['add-for-and', j * a / 100, 'Nhân thêm lần nữa', 'Cần tìm thừa số, không phải tích.']] }),
          numQ('any', 'K', 'Bao nhiêu khách thấy ít nhất một quảng cáo?', (a + b) / 100 - j, '0 1 2 3', 'Cộng hai kênh rồi trừ phần chung.',
            [`Báo ${a}%, tivi ${b}%, cả hai ${pc(j)}.`, 'Thanh cuối.', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).', `${a}% + ${b}% − ${pc(j)} = ${pc((a + b) / 100 - j)}`, `Cách khác: 1 − ${100 - a}% × ${100 - b}%.`, 'Độc lập vẫn có phần chung, nên vẫn phải trừ.'],
            { pct: true, wrongs: [['disjoint-vs-independent', (a + b) / 100, 'Cộng thẳng', 'Độc lập không phải xung khắc: vẫn có khách thấy cả hai.'], ['at-least-one', j, 'Lấy phần thấy cả hai', 'Cần ít nhất một.']] })
        ]
      };
    }
  },
  {
    id: '1.7-S3-a', level: 'S3', transfer: true, context: 'hai kênh chung hạ tầng', structure: 'common-cause', skills: ['assume-independent', 'at-least-one', 'add-for-and'],
    sample: { h: 2, a: 5 },
    draw: drawFrom({ h: [1, 2, 3, 4, 5], a: [4, 5, 6, 8, 10] }),
    valid: ({ h, a }) => { const own = (100 - h) * a * a / 1e6; return h / 100 + own > 3 * ((h + (100 - h) * a / 100) / 100) ** 2 && apart([h / 100 + own, own, ((h + (100 - h) * a / 100) / 100) ** 2, h / 100], 0.0008); },
    build: ({ h, a }) => {
      const one = (h + (100 - h) * a / 100) / 100; const own = (100 - h) * a * a / 1e6; const real = h / 100 + own; const naive = one * one;
      return {
        prompt: `${DATA}Hai kênh dịch vụ dùng chung một nhà cung cấp mạng. Mạng chung hỏng ${h}% thời gian, khi đó cả hai kênh cùng ngừng. Khi mạng chung tốt, mỗi kênh tự hỏng ${a}%, độc lập với nhau.`,
        fig: F([['Mỗi kênh ngừng', `=${pc(one)}`], ['Nhân thẳng (coi độc lập)', `=${pc(naive)}`], ['Do mạng chung', `${h}%`], ['Do tự hỏng cả hai', `=${pc(own)}`], ['Cả hai ngừng thật sự', `=${pc(real)}`]]),
        steps: [
          numQ('own', 'K', 'Xác suất mạng chung tốt mà cả hai kênh tự hỏng?', own, '3', 'Nhân ba số dọc nhánh.',
            [`Mạng tốt ${100 - h}%, mỗi kênh tự hỏng ${a}%.`, 'Ô thứ tư.', 'Khi mạng tốt, hai kênh độc lập nên nhân được.', `${100 - h}% × ${a}% × ${a}% = ${pc(own)}`, 'Rất nhỏ.'],
            { pct: true, tol: 0.0002, wrongs: [['add-for-and', (100 - h) * 2 * a / 1e4, `Cộng hai lần ${a}%`, 'Cả hai cùng hỏng thì nhân.'], ['at-least-one', (100 - h) * a / 1e4, 'Chỉ tính một kênh hỏng', 'Cần cả hai cùng hỏng.']] }),
          numQ('real', 'K', 'Xác suất cả hai kênh cùng ngừng?', real, '2 3 4', 'Có hai cách để cả hai cùng ngừng.',
            [`Mạng chung ${h}%, tự hỏng ${pc(own)}.`, 'Ô thứ ba và thứ tư ghép thành ô cuối.', 'Hai cách rời nhau thì cộng.', `${h}% + ${pc(own)} = ${pc(real)}`, `Không thể nhỏ hơn ${h}%.`],
            { pct: true, tol: 0.0002, wrongs: [['assume-independent', naive, 'Nhân xác suất ngừng của hai kênh', 'Hai kênh không độc lập: mạng chung làm cả hai cùng ngừng.'], ['at-least-one', own, 'Quên mạng chung', 'Mạng chung hỏng thì cả hai ngừng.']] }),
          pickQ('act', 'T', 'Muốn giảm khả năng cả hai cùng ngừng, nên làm gì trước?', [['Cho hai kênh dùng hai nhà cung cấp khác nhau', null, 'Đúng: phần lớn rủi ro đến từ nguyên nhân chung.'], ['Thêm kênh thứ ba trên cùng nhà cung cấp', 'assume-independent', 'Mạng chung hỏng thì kênh thứ ba cũng ngừng.'], ['Không cần, vì hai kênh đã là dự phòng của nhau', 'at-least-one', 'Dự phòng vô ích khi cả hai hỏng cùng lý do.']],
            '2 3 4', 'So phần do mạng chung với phần tự hỏng.',
            [`${h}% so với ${pc(own)}.`, 'Ô thứ ba lớn hơn hẳn ô thứ tư.', 'Giảm phần đóng góp lớn nhất trước.', `Mạng chung chiếm khoảng ${pc(h / 100 / real, 0)} khả năng cả hai cùng ngừng.`, 'Nếu mạng chung gần như không hỏng thì sửa từng kênh mới đáng làm.', 'Tính lại khi bỏ nguyên nhân chung.', 'Đây là tính trên giả định; cần nhật ký ngừng cùng lúc để kiểm.'])
        ]
      };
    }
  },
  {
    id: '1.7-S3-b', level: 'S3', transfer: true, context: 'lấy mẫu từ kho lớn', structure: 'small-vs-large', skills: ['replacement', 'assume-independent', 'memory'],
    sample: { p: 20, n: 10, k: 200 },
    draw: drawFrom({ p: [20, 25, 30, 40, 50], n: [8, 10, 12, 20], k: [100, 200, 250, 500] }),
    valid: ({ p, n, k }) => { const d = p * n / 100; return Number.isInteger(d) && d >= 2 && apart([(d - 1) / (n - 1), p / 100], 0.03); },
    build: ({ p, n, k }) => {
      const N = n * k; const d = p * n / 100; const D = d * k;
      return {
        prompt: `${DATA}Hộp nhỏ có ${n} bút, ${d} cây hỏng. Kho lớn có ${N} bút, ${D} cây hỏng. Ở mỗi nơi lấy hai cây, không trả lại. Cả hai nơi đều có ${p}% bút hỏng.`,
        fig: T(['Nơi lấy', 'Cây đầu hỏng', 'Cây hai hỏng, biết cây đầu hỏng'], [['Hộp nhỏ', `${p}%`, `=${pc((d - 1) / (n - 1))}`], ['Kho lớn', `${p}%`, `=${pc((D - 1) / (N - 1))}`]]),
        steps: [
          numQ('small', 'K', 'Hộp nhỏ: cây đầu hỏng rồi, xác suất cây hai hỏng?', (d - 1) / (n - 1), '0.1 0.2', 'Hộp còn lại những gì?',
            [`Còn ${n - 1} cây, ${d - 1} cây hỏng.`, 'Hàng “Hộp nhỏ”.', 'Không trả lại: đếm lại.', `${d - 1}/${n - 1} = ${pc((d - 1) / (n - 1))}`, `Khác hẳn ${p}%.`],
            { pct: true, wrongs: [['replacement', p / 100, `Vẫn ${p}%`, 'Hộp nhỏ mất một cây hỏng là đổi rõ.']] }),
          numQ('large', 'K', 'Kho lớn: cây đầu hỏng rồi, xác suất cây hai hỏng? (phần trăm, làm tròn hai chữ số)', (D - 1) / (N - 1), '1.1 1.2', 'Kho lớn cũng không trả lại: đếm lại số cây và số cây hỏng.',
            [`Còn ${N - 1} cây, ${D - 1} cây hỏng.`, 'Hàng “Kho lớn”.', 'Quy tắc y hệt, chỉ khác cỡ.', `${D - 1}/${N - 1} = ${pc((D - 1) / (N - 1))}`, `Gần như bằng ${p}%.`],
            { pct: true, tol: 0.002, wrongs: [['replacement', (d - 1) / (n - 1), 'Dùng lại kết quả hộp nhỏ', 'Kho lớn mất một cây gần như không đổi.']] }),
          pickQ('act', 'T', 'Khi nào được coi các lần lấy như độc lập cho dễ tính?', [['Khi số lấy ra rất nhỏ so với cả kho', null, 'Đúng: sai số không đáng kể.'], ['Bất cứ khi nào lấy ngẫu nhiên', 'assume-independent', 'Với hộp nhỏ, sai số rất rõ.'], ['Không bao giờ, vì không trả lại', 'replacement', 'Đúng về lý thuyết, nhưng kho lớn thì sai số bỏ qua được.']],
            '0.2 1.2', 'So hai ô cuối với cột giữa.',
            [`${pc((d - 1) / (n - 1))} ở hộp nhỏ, ${pc((D - 1) / (N - 1))} ở kho lớn.`, 'Cột cuối của hai hàng.', 'Xem lần lấy trước làm đổi xác suất nhiều hay ít.', `Kho lớn chỉ lệch ${pc(p / 100 - (D - 1) / (N - 1), 2)}.`, 'Lấy một nửa kho lớn thì lại không coi là độc lập được.', 'Tính cả hai cách rồi so.', 'Nhiều công thức thống kê dựa vào điều này.'])
        ]
      };
    }
  },
  {
    id: '1.7-S3-c', level: 'S3', transfer: true, context: 'trượt nhiều lần liên tiếp', structure: 'no-memory', skills: ['memory', 'add-for-and', 'assume-independent'],
    sample: { p: 20, k: 5 },
    draw: drawFrom({ p: [10, 15, 20, 25, 30, 40], k: [3, 4, 5, 6] }),
    valid: ({ p, k }) => { const q = 1 - p / 100; return apart([p / 100, q ** k, 1 - q ** k, q ** (k + 1), Math.min(1, p * k / 100)], 0.015); },
    build: ({ p, k }) => {
      const q = 1 - p / 100;
      return {
        prompt: `${DATA}Trò chơi có xác suất trúng ${p}% mỗi lượt, các lượt độc lập. Một bạn đã trượt ${k} lượt liền và nói: “Lượt sau dễ trúng hơn.”`,
        fig: F([...span(1, k).map((i) => [`Lượt ${i}`, 'trượt']), [`Lượt ${k + 1}`, `=trúng ${p}%`], [`Trượt cả ${k} lượt`, `=${pc(q ** k)}`]]),
        steps: [
          numQ('next', 'K', 'Xác suất trúng ở lượt sau là bao nhiêu?', p / 100, String(k), 'Độc lập nghĩa là gì?',
            [`Trúng ${p}% mỗi lượt, độc lập.`, 'Ô của lượt sau.', 'Độc lập: quá khứ không đổi xác suất.', `P(trúng | đã trượt ${k} lượt) = ${p}%`, 'Trò chơi không nhớ các lượt trước.'],
            { pct: true, wrongs: [['memory', 1 - q ** k, 'Tính xác suất trúng ít nhất một lần trong các lượt trước', 'Các lượt trước đã xong, không cộng dồn sang lượt sau.'], ['add-for-and', Math.min(1, p * (k + 1) / 100), `Cộng dồn ${p}% mỗi lượt`, 'Cứ cộng như vậy sẽ vượt 100%.']] }),
          numQ('streak', 'K', `Trước khi chơi, xác suất trượt ${k} lượt liền là bao nhiêu?`, q ** k, `${span(0, k - 1).join(' ')} ${k + 1}`, 'Nhân xác suất trượt từng lượt.',
            [`Trượt ${100 - p}% mỗi lượt.`, `${k} ô đầu.`, 'Độc lập nên nhân.', `(${100 - p}%) lũy thừa ${k} = ${pc(q ** k)}`, `Nhỏ hơn ${100 - p}%.`],
            { pct: true, wrongs: [['add-for-and', 1 - Math.min(1, p * k / 100), `Lấy 100% trừ ${k} × ${p}%`, 'Các lượt nối tiếp thì nhân.'], ['memory', q, 'Chỉ tính một lượt', `Cần cả ${k} lượt cùng trượt.`]] }),
          pickQ('act', 'T', 'Trả lời bạn ấy thế nào?', [['Chuỗi trượt đã qua không làm lượt sau dễ trúng hơn', null, 'Đúng: hai câu hỏi khác nhau, một về cả chuỗi, một về lượt sau.'], ['Lượt sau dễ trúng hơn, vì trượt liền hiếm khi xảy ra', 'memory', 'Hiếm khi tính từ đầu; còn bây giờ chuỗi đó đã xảy ra rồi.'], ['Trò chơi chắc chắn gian lận, vì trượt nhiều quá', 'assume-independent', `Trượt ${k} lượt liền vẫn xảy ra với xác suất ${pc(q ** k)}.`]],
            `${k} ${k + 1}`, 'Phân biệt “cả chuỗi” và “lượt sau”.',
            [`Cả chuỗi ${pc(q ** k)}, lượt sau ${p}%.`, 'Hai ô cuối trả lời hai câu khác nhau.', 'Độc lập: P(lượt sau | quá khứ) = P(lượt sau).', 'Máy không biết bạn vừa trượt bao nhiêu lần.', 'Nếu rút thẻ không trả lại thì trượt nhiều lần có làm tăng khả năng trúng.', 'Hỏi: có gì trong máy đã thay đổi không?', 'Đừng tăng tiền cược để gỡ.'])
        ]
      };
    }
  },
  {
    id: '1.7-F-a', level: 'F', context: 'đồng xu và thẻ số', structure: 'base-grid', skills: ['add-for-and', 'at-least-one', 'unsure'],
    sample: { m: 5, k: 2 },
    draw: drawFrom({ m: span(3, 10), k: span(1, 8) }),
    valid: ({ m, k }) => k < m && apart([k / (2 * m), k / m, 0.5, 0.5 + k / m], 0.02),
    build: ({ m, k }) => ({
      prompt: `Tung một đồng xu cân đối và rút một trong ${m} thẻ số 1 đến ${m}.`,
      fig: T(['', ...span(1, m).map((i) => `Thẻ ${i}`)], [['Sấp', ...span(1, m).map(() => '•')], ['Ngửa', ...span(1, m).map(() => '•')]]),
      steps: [numQ('both', 'K', `Xác suất ra sấp và rút thẻ từ 1 đến ${k}?`, k / (2 * m), span(1, k).map((j) => `0.${j}`).join(' '), 'Đếm ô thỏa cả hai điều kiện.',
        [`${2 * m} ô như nhau, ${k} ô thỏa.`, 'Các ô đầu của hàng “Sấp”.', 'Hai việc độc lập: nhân 1/2 với phần của thẻ.', `1/2 × ${k}/${m} = ${pc(k / (2 * m))}`, `${k}/${2 * m} ô.`, 'Nhân xác suất chính là đếm ô trong bảng.'],
        { pct: true, wrongs: [['add-for-and', 0.5 + k / m, 'Cộng hai xác suất', 'Cả hai cùng xảy ra thì phải nhỏ hơn từng cái.'], ['at-least-one', k / m, 'Chỉ xét thẻ', 'Còn phải ra sấp.']] })]
    })
  },
  {
    id: '1.7-F-b', level: 'F', context: 'lô linh kiện vơi dần', structure: 'base-recount', skills: ['replacement', 'unsure', 'memory'],
    sample: { n: 12, d: 5 },
    draw: drawFrom({ n: span(8, 20), d: span(3, 12) }),
    valid: ({ n, d }) => d < n - 1 && apart([(d - 1) / (n - 1), d / n, (d - 1) / n, d / (n - 1)], 0.012),
    build: ({ n, d }) => ({
      prompt: `Lô có ${n} linh kiện, trong đó ${d} chiếc lỗi. Đã lấy ra một chiếc lỗi và không trả lại.`,
      fig: C([['Đã lấy', 1, 'd'], ['Lỗi còn lại', d - 1, 'a'], ['Đạt', n - d, 'c']], 'chiếc'),
      steps: [numQ('now', 'K', 'Bây giờ lấy ngẫu nhiên một viên, xác suất trúng chiếc lỗi?', (d - 1) / (n - 1), '1 2', 'Đếm lại những chiếc đang còn.',
        [`Còn ${n - 1} chiếc, ${d - 1} chiếc lỗi.`, 'Bỏ ô “Đã lấy”.', 'Đếm lại cả tử và mẫu.', `${d - 1}/${n - 1} = ${pc((d - 1) / (n - 1))}`, 'Số lỗi còn lại cộng số đạt bằng tổng còn lại.', 'Không trả lại thì xác suất đổi sau mỗi lần lấy.'],
        { pct: true, wrongs: [['replacement', d / n, 'Dùng số lúc đầu', 'Lô đã khác.'], ['replacement', (d - 1) / n, 'Chỉ giảm số chiếc lỗi', 'Tổng số chiếc cũng giảm.']] })]
    })
  },
  {
    id: '1.7-F-c', level: 'F', context: 'lưới 100 phiên', structure: 'base-area', skills: ['add-for-and', 'unsure', 'at-least-one'],
    sample: { a: 3, b: 4 },
    draw: drawFrom({ a: span(1, 9), b: span(1, 9) }),
    valid: ({ a, b }) => a !== b && apart([a * b / 100, (a + b) / 10, a / 10, b / 10], 0.015),
    build: ({ a, b }) => ({
      prompt: `Lưới 10 × 10 biểu diễn 100 phiên dùng ứng dụng: ${a} hàng đầu là phiên trên điện thoại, ${b} cột đầu là phiên bật thông báo.`,
      fig: T(['', ...span(1, 10).map(String)], span(1, 10).map((i) => [`H${i}`, ...span(1, 10).map((j) => (i <= a && j <= b ? '◆' : i <= a || j <= b ? '◇' : '·'))])),
      steps: [numQ('area', 'K', 'Phiên vừa trên điện thoại vừa bật thông báo chiếm bao nhiêu phần trăm?', a * b / 100, span(0, a - 1).flatMap((i) => span(1, b).map((j) => `${i}.${j}`)).join(' '), 'Đếm ô ở góc trên bên trái.',
        [`${a} hàng, ${b} cột.`, 'Góc trên bên trái.', 'Diện tích chữ nhật = rộng × cao.', `${a} × ${b} = ${a * b} ô trong 100, tức ${a * b}%`, `Nhỏ hơn cả ${a * 10}% và ${b * 10}%.`, `Đây là ${a * 10}% × ${b * 10}%, đúng quy tắc nhân.`],
        { pct: true, wrongs: [['add-for-and', (a + b) / 10, 'Cộng hai phần', 'Phiên có cả hai đặc điểm là phần chồng lên nhau.'], ['at-least-one', (10 * a + 10 * b - a * b) / 100, 'Lấy cả phiên có ít nhất một đặc điểm', 'Chỉ lấy phiên có cả hai đặc điểm.']] })]
    })
  }
];
export default templates;

const GRID = (ab, a, b, n) => T(['', 'Có B', 'Không B', 'Tổng'], [['Có A', ab, a - ab, a], ['Không A', b - ab, n - a - b + ab, n - a]]);
export const contrasts = {
  'disjoint-vs-independent': {
    title: 'Xung khắc và độc lập trên cùng cỡ bảng', cases: [
      { name: 'Xung khắc', fig: GRID(0, 40, 50, 100), hl: '0.1', text: 'Có A thì không thể có B: ô giao bằng 0.' },
      { name: 'Độc lập', fig: GRID(20, 40, 50, 100), hl: '0.1 0.3', text: '20/40 = 50%, đúng bằng tỷ lệ B chung. Biết A không đổi được gì.' }],
    ask: 'Biết A rồi, khả năng của B có đổi không?'
  },
  'assume-independent': {
    title: 'Cùng hai tỷ lệ, khác phần giao', cases: [
      { name: 'Nhân được', fig: GRID(6, 30, 20, 100), hl: '0.1', text: '30% × 20% = 6%: khớp ô giao.' },
      { name: 'Không nhân được', fig: GRID(18, 30, 20, 100), hl: '0.1', text: 'Vẫn 30% và 20%, nhưng ô giao là 18%.' }],
    ask: 'Có nguyên nhân chung nào làm cả hai cùng xảy ra không?'
  },
  replacement: {
    title: 'Có trả lại và không trả lại', cases: [
      { name: 'Có trả lại', fig: F([['Lần 1', '3 lỗi / 9'], ['Lần 2', '3 lỗi / 9']]), hl: '1', text: '3/9 cả hai lần.' },
      { name: 'Không trả lại', fig: F([['Lần 1', '3 lỗi / 9'], ['Lần 2', '2 lỗi / 8']]), hl: '1', text: 'Còn 2/8 sau khi lấy một cái lỗi.' }],
    ask: 'Ngay trước lần hai, trong hộp còn gì?'
  },
  'add-for-and': {
    title: '“Và” thì nhỏ đi, “hoặc” thì lớn lên', cases: [
      { name: 'Cả hai', fig: B([['A (%)', 50], ['B (%)', 40], ['Cả hai (%)', 20]]), hl: '2', text: '50% × 40% = 20%, nhỏ hơn từng cái (khi độc lập).' },
      { name: 'Ít nhất một', fig: B([['A (%)', 50], ['B (%)', 40], ['Ít nhất một (%)', 70]]), hl: '2', text: '50 + 40 − 20 = 70%, lớn hơn từng cái.' }],
    ask: 'Đáp số của bạn lớn hơn hay nhỏ hơn từng xác suất?'
  }
};
contrasts['at-least-one'] = contrasts['add-for-and'];
contrasts.memory = contrasts['disjoint-vs-independent'];
contrasts.default = contrasts['assume-independent'];
