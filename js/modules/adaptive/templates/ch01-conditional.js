/** Bài 1.6 · Xác suất có điều kiện. 9 mẫu S1/S2/S3 và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, R, F, C } from '../../visual-lens/examples.js';
import { choice, number, drawFrom, span, apart, pc } from './steps.js';

/** root: lỗi gốc cần luyện khi chưa có mẫu khác cho đúng lỗi này. */
export const errors = {
  'total-denominator': { dim: 'C', label: 'Chia cho cả tập thay vì nhóm điều kiện' },
  'reverse-condition': { dim: 'C', label: 'Đảo chiều điều kiện: P(A|B) thành P(B|A)' },
  'wrong-numerator': { dim: 'K', label: 'Lấy nhầm tử số, không phải phần giao' },
  'wrong-group': { dim: 'C', label: 'Đứng nhầm nhóm: lấy nhóm bù của nhóm được hỏi' },
  replacement: { dim: 'C', label: 'Quên rằng lần đầu đã lấy đi một vật', root: 'total-denominator' },
  'count-vs-rate': { dim: 'T', label: 'So số lượng thay vì so tỷ lệ trong từng nhóm', root: 'total-denominator' },
  causal: { dim: 'T', label: 'Đọc tỷ lệ chênh lệch thành nguyên nhân', root: 'count-vs-rate' },
  'double-count': { dim: 'K', label: 'Đếm phần giao hai lần khi gộp hai nhóm', root: 'total-denominator' },
  certainty: { dim: 'T', label: 'Coi một dấu hiệu là chắc chắn', root: 'reverse-condition' }
};

const DATA = 'Dữ liệu giả lập. ';

/**
 * Ba câu cốt lõi: chọn nhóm → tính tỷ lệ → đọc nghĩa.
 * o: { unit, whole, N, group, base, event, both, eventTotal, hl: { group, both }, given, region, check, extra }
 */
function conditional(o) {
  const p = o.both / o.base;
  const wrongs = [
    ['total-denominator', o.both / o.N, `Chia ${o.both} cho ${o.N}, tức là cho ${o.whole}`, `${o.both}/${o.N} = ${pc(o.both / o.N)} là tỷ lệ của phần giao trên ${o.whole}. Câu hỏi chỉ xét ${o.group}.`],
    ...(o.eventTotal ? [['reverse-condition', o.both / o.eventTotal, `Chia ${o.both} cho ${o.eventTotal}, tức là cho nhóm ${o.event}`, `${o.both}/${o.eventTotal} = ${pc(o.both / o.eventTotal)} trả lời câu hỏi ngược: trong nhóm ${o.event}, bao nhiêu là ${o.group}.`],
      ['wrong-numerator', o.eventTotal / o.base, `Lấy tử số là toàn bộ ${o.eventTotal} ${o.unit} ${o.event}`, `Tử số phải là phần nằm trong cả hai nhóm (${o.both}), không phải mọi ${o.unit} ${o.event}.`]] : []),
    ...(o.extra || []),
    ['wrong-group', (o.base - o.both) / o.base, 'Tính phần còn lại của nhóm', `${pc((o.base - o.both) / o.base)} là tỷ lệ không ${o.event} trong nhóm, tức phần bù của điều được hỏi.`]
  ];
  return [
    choice('group', 'C', `Để tính tỷ lệ ${o.event} khi đã biết ${o.unit} thuộc ${o.group}, mẫu số là nhóm nào?`, [
      [`Chỉ ${o.group}`, null, 'Đúng: điều kiện đã cho thu hẹp tập đang xét.'],
      [`${o.whole[0].toUpperCase()}${o.whole.slice(1)}`, 'total-denominator', `Cả tập gồm nhiều ${o.unit} ngoài nhóm đã biết, nên làm loãng tỷ lệ.`],
      [`Nhóm ${o.event}`, 'reverse-condition', 'Đó là mẫu số của câu hỏi ngược chiều.']
    ], {
      hl: o.hl.group, hint: 'Tìm cụm “trong số”, “khi biết”, “nếu là”. Nhóm đứng ngay sau cụm đó là mẫu số.',
      explain: {
        given: `Điều đã biết: ${o.unit} thuộc ${o.group}. Điều cần tìm: ${o.event}.`,
        region: `Phần được tô là ${o.group}. Phần còn lại mờ đi vì không còn được xét.`,
        rule: 'P(A|B) chỉ nhìn bên trong B. Điều kiện: B phải có ít nhất một phần tử.',
        argue: `“Khi biết” cho sẵn nhóm, nên mẫu số là số ${o.unit} trong ${o.group}.`,
        counter: `Nếu chia cho ${o.whole}, thêm ${o.unit} ngoài nhóm sẽ làm tỷ lệ giảm dù bên trong nhóm không đổi gì.`,
        answer: `Mẫu số: chỉ ${o.group}.`,
        check: 'Thử hỏi: “một người ngoài nhóm có ảnh hưởng tới câu trả lời không?”. Nếu không, họ không được nằm ở mẫu số.'
      }
    }),
    number('ratio', 'K', `Tính tỷ lệ ${o.event} trong ${o.group}.`, p, {
      pct: true, hl: `${o.hl.group} ${o.hl.both}`, wrongs, hint: 'Tử số: phần nằm trong cả hai nhóm. Mẫu số: toàn bộ nhóm đã biết.',
      split: [
        number('top', 'K', `Tử số: có bao nhiêu ${o.unit} vừa thuộc ${o.group} vừa ${o.event}?`, o.both, {
          unit: o.unit, hl: o.hl.both, hint: 'Tìm phần chung của hai nhóm.',
          wrongs: [...(o.eventTotal ? [['wrong-numerator', o.eventTotal, `Lấy mọi ${o.unit} ${o.event}`, `Trong ${o.eventTotal} ${o.unit} ${o.event} có cả ${o.unit} ngoài ${o.group}.`]] : []), ['wrong-group', o.base - o.both, 'Lấy phần còn lại của nhóm', `Đó là số ${o.unit} trong nhóm nhưng không ${o.event}.`]],
          explain: { given: o.given, region: 'Phần được tô là phần giao.', rule: 'Tử số phải thỏa cả hai điều kiện cùng lúc.', answer: `${o.both} ${o.unit}.`, check: `Tử số không thể lớn hơn ${o.base}, vì nó nằm trong nhóm đó.` }
        }),
        number('bottom', 'C', `Mẫu số: ${o.group} có bao nhiêu ${o.unit}?`, o.base, {
          unit: o.unit, hl: o.hl.group, hint: 'Đếm toàn bộ nhóm đã biết, cả phần có và không có sự kiện.',
          wrongs: [['total-denominator', o.N, `Lấy ${o.whole}`, `${o.N} là ${o.whole}, rộng hơn nhóm đã biết.`], ...(o.eventTotal ? [['reverse-condition', o.eventTotal, `Lấy nhóm ${o.event}`, 'Đó là mẫu số của câu hỏi ngược.']] : [])],
          explain: { given: o.given, region: `Phần được tô là toàn bộ ${o.group}.`, rule: 'Mẫu số là cả nhóm đã biết.', answer: `${o.base} ${o.unit}.`, check: 'Mẫu số luôn chứa trọn tử số.' }
        })
      ],
      explain: {
        given: o.given, region: o.region,
        rule: 'P(A|B) = (số phần tử thuộc cả A và B) / (số phần tử thuộc B). Dùng được vì mỗi phần tử có khả năng được chọn như nhau và B khác rỗng.',
        calc: `${o.both} / ${o.base} = ${pc(p)}`, answer: `${pc(p)} (tỷ lệ, không có đơn vị).`, check: o.check
      },
      later: { meaning: `Cứ 100 ${o.unit} thuộc ${o.group} thì khoảng ${pc(p, 0)} ${o.event}.` }
    }),
    choice('meaning', 'C', `Con số ${pc(p)} vừa tính nói điều gì?`, [
      [`Trong ${o.group}, có ${pc(p)} ${o.event}`, null, 'Đúng: đọc nhóm trước, sự kiện sau.'],
      [`${pc(p)} của ${o.whole} vừa thuộc ${o.group} vừa ${o.event}`, 'total-denominator', `Câu đó có mẫu số ${o.N}, giá trị là ${pc(o.both / o.N)}.`],
      [`Trong nhóm ${o.event}, có ${pc(p)} thuộc ${o.group}`, 'reverse-condition', 'Câu đó đổi chỗ điều đã biết và điều cần tìm.']
    ], {
      hl: `${o.hl.group} ${o.hl.both}`, hint: 'Đọc theo mẫu: “Trong [mẫu số], có … [tử số]”.',
      explain: {
        given: `Phép chia vừa làm: ${o.both} trên ${o.base}.`, region: 'Vùng sáng là mẫu số, phần đậm bên trong là tử số.',
        rule: 'Câu diễn giải phải nêu đúng mẫu số trước.', argue: `Mẫu số ${o.base} là ${o.group}, nên câu đọc bắt đầu bằng “Trong ${o.group}”.`,
        counter: `Đổi sang mẫu số ${o.N} thì con số đã là ${pc(o.both / o.N)}, không còn là ${pc(p)}.`,
        answer: `Trong ${o.group}, có ${pc(p)} ${o.event}.`, meaning: `Đây là tỷ lệ mô tả nhóm dữ liệu này, chưa nói nguyên nhân.`, check: 'Đọc to câu đó và chỉ tay vào mẫu số trên hình.'
      }
    })
  ];
}

const okRatio = (a, b) => a / b >= 0.05 && a / b <= 0.95;

const templates = [
  {
    id: '1.6-S1-a', level: 'S1', context: 'ảnh thiếu sáng', structure: 'cond-table-row', practiced: true, skills: ['total-denominator', 'reverse-condition', 'wrong-numerator', 'wrong-group'],
    sample: { b: 200, ab: 40, c: 800, ac: 40 },
    draw: drawFrom({ b: [100, 150, 200, 250, 300], ab: span(15, 120, 5), c: [500, 600, 700, 800], ac: span(20, 160, 10) }),
    valid: ({ b, ab, c, ac }) => ab < b && okRatio(ab, b) && apart([ab / b, ab / (b + c), ab / (ab + ac), (ab + ac) / b, 1 - ab / b], 0.012),
    build: ({ b, ab, c, ac }) => ({
      prompt: `${DATA}Bộ ${b + c} ảnh gồm ${b} ảnh thiếu sáng và ${c} ảnh đủ sáng. Có ${ab} ảnh thiếu sáng bị nhận dạng lỗi và ${ac} ảnh đủ sáng bị lỗi. Nếu biết một ảnh thiếu sáng, khả năng nó bị lỗi là bao nhiêu?`,
      fig: T(['Nhóm ảnh', 'Lỗi', 'Không lỗi', 'Tổng'], [['Thiếu sáng', ab, b - ab, b], ['Đủ sáng', ac, c - ac, c], ['Tổng', ab + ac, b + c - ab - ac, b + c]]),
      steps: conditional({
        unit: 'ảnh', whole: `cả bộ ${b + c} ảnh`, N: b + c, group: 'nhóm ảnh thiếu sáng', base: b, event: 'bị lỗi', both: ab, eventTotal: ab + ac, hl: { group: 'r0', both: '0.1' },
        given: `Hàng “Thiếu sáng”: ${b} ảnh, trong đó ${ab} ảnh lỗi.`, region: 'Chỉ hàng đầu được tô; ô “Lỗi” của hàng đó là tử số.', check: `Ô lỗi (${ab}) nằm trong hàng ${b}, nên tỷ lệ phải nhỏ hơn 100%.`
      })
    })
  },
  {
    id: '1.6-S1-b', level: 'S1', context: 'lớp học AI', structure: 'cond-grid', skills: ['total-denominator', 'wrong-group'],
    sample: { N: 100, b: 40, ab: 30 },
    draw: drawFrom({ N: [80, 100, 120, 150, 200], b: span(20, 80, 10), ab: span(5, 70, 5) }),
    valid: ({ N, b, ab }) => b < N * 0.8 && ab < b && okRatio(ab, b) && apart([ab / b, ab / N, 1 - ab / b], 0.012),
    build: ({ N, b, ab }) => ({
      prompt: `${DATA}Một khóa có ${N} bạn, ${b} bạn học AI. Trong nhóm AI, ${ab} bạn biết Python. Chọn ngẫu nhiên một bạn và biết bạn đó học AI. Xác suất bạn đó biết Python là bao nhiêu?`,
      fig: C([['Học AI, biết Python', ab, 'a'], ['Học AI, chưa biết', b - ab, 'c'], ['Không học AI', N - b, 'd']], 'bạn'),
      steps: conditional({
        unit: 'bạn', whole: `cả khóa ${N} bạn`, N, group: 'nhóm học AI', base: b, event: 'biết Python', both: ab, eventTotal: 0, hl: { group: '0 1', both: '0' },
        given: `${b} bạn học AI, trong đó ${ab} bạn biết Python. ${N - b} bạn còn lại không học AI.`, region: `${N - b} bạn ngoài nhóm AI bị làm mờ. Chỉ còn ${b} ô sáng.`, check: `Xóa hẳn ${N - b} bạn ngoài nhóm, câu trả lời vẫn không đổi.`
      })
    })
  },
  {
    id: '1.6-S1-c', level: 'S1', context: 'đơn hàng bị hủy', structure: 'cond-subtract', skills: ['total-denominator', 'reverse-condition', 'wrong-numerator'],
    sample: { N: 200, b: 80, ab: 12, ac: 9 },
    draw: drawFrom({ N: [150, 200, 250, 300, 400], b: span(40, 160, 20), ab: span(4, 60, 2), ac: span(5, 45, 4) }),
    valid: ({ N, b, ab, ac }) => b < N - 40 && ac < N - b && ab < b && ab + ac < b && okRatio(ab, b) && apart([ab / b, ab / N, ab / (ab + ac), (ab + ac) / b, 1 - ab / b], 0.012),
    build: ({ N, b, ab, ac }) => ({
      prompt: `${DATA}Trong ${N} đơn hàng có ${b} đơn đặt online, còn lại đặt tại quầy. Tổng cộng ${ab + ac} đơn bị hủy, trong đó ${ac} đơn tại quầy. Nếu một đơn được đặt online, xác suất nó bị hủy là bao nhiêu?`,
      fig: R([[`Online`, `${b} đơn`, [['Hủy', '', `=${ab} đơn`], ['Giao đủ', '', `=${b - ab} đơn`]]], ['Tại quầy', `${N - b} đơn`, [['Hủy', `${ac} đơn`, ''], ['Giao đủ', '', `=${N - b - ac} đơn`]]]]),
      steps: conditional({
        unit: 'đơn', whole: `tất cả ${N} đơn`, N, group: 'nhóm đơn online', base: b, event: 'bị hủy', both: ab, eventTotal: ab + ac, hl: { group: '0', both: '0.0' },
        given: `${ab + ac} đơn hủy gồm ${ac} đơn tại quầy, nên online hủy ${ab + ac} − ${ac} = ${ab}. Nhóm online có ${b} đơn.`, region: 'Đi theo nhánh “Online” rồi tới lá “Hủy”. Nhánh “Tại quầy” bị làm mờ.', check: `Cộng lại: ${ab} + ${ac} = ${ab + ac} đơn hủy, khớp đề.`
      })
    })
  },
  {
    id: '1.6-S2-a', level: 'S2', context: 'bộ lọc thư rác', structure: 'cond-precision', skills: ['total-denominator', 'reverse-condition', 'wrong-numerator'],
    sample: { N: 300, b: 50, ab: 45, ac: 15 },
    draw: drawFrom({ N: [200, 300, 400, 500], b: span(40, 100, 10), ab: span(20, 95, 5), ac: span(5, 60, 5) }),
    valid: ({ N, b, ab, ac }) => ab < b && ac < N - b && okRatio(ab, b) && apart([ab / b, ab / N, ab / (ab + ac), 1 - ab / b], 0.012),
    build: ({ N, b, ab, ac }) => {
      const recall = ab / (ab + ac);
      return {
        prompt: `${DATA}Bộ lọc quét ${N} thư và gắn cờ ${b} thư. Trong số bị gắn cờ, ${ab} thư là spam thật. Trong các thư không bị gắn cờ còn ${ac} thư spam lọt qua. Khi một thư bị gắn cờ, khả năng nó là spam thật là bao nhiêu?`,
        fig: T(['Thư', 'Spam thật', 'Thư thường', 'Tổng'], [['Bị gắn cờ', ab, b - ab, b], ['Không gắn cờ', ac, N - b - ac, N - b], ['Tổng', ab + ac, N - ab - ac, N]]),
        steps: [
          ...conditional({
            unit: 'thư', whole: `cả ${N} thư`, N, group: 'nhóm thư bị gắn cờ', base: b, event: 'là spam thật', both: ab, eventTotal: ab + ac, hl: { group: 'r0', both: '0.1' },
            given: `${b} thư bị gắn cờ, ${ab} thư trong đó là spam thật.`, region: 'Hàng “Bị gắn cờ” là mẫu số; ô spam trong hàng đó là tử số.', check: `Phần báo nhầm là ${b - ab}/${b}; hai phần cộng lại đúng 100%.`
          }),
          number('reverse', 'K', 'Giờ đổi câu hỏi: trong các thư là spam thật, bộ lọc bắt được bao nhiêu phần trăm?', recall, {
            pct: true, hl: 'c1 0.1', hint: 'Điều đã biết đổi thành “là spam thật”. Mẫu số phải đổi theo.',
            wrongs: [['reverse-condition', ab / b, 'Dùng lại tỷ lệ của câu trước', 'Đó là chiều cũ: đã biết bị gắn cờ. Câu này đã biết là spam thật.'], ['total-denominator', ab / N, `Chia cho cả ${N} thư`, `Câu hỏi chỉ xét ${ab + ac} thư spam thật.`], ['wrong-group', 1 - recall, 'Tính phần bị lọt', 'Đó là tỷ lệ spam lọt qua, phần bù của điều được hỏi.']],
            explain: {
              given: `Spam thật có ${ab} + ${ac} = ${ab + ac} thư; ${ab} thư bị bắt.`, region: 'Lần này cột “Spam thật” được tô, không phải hàng “Bị gắn cờ”.', rule: 'Đổi điều kiện thì đổi mẫu số. P(cờ|spam) và P(spam|cờ) thường khác nhau.',
              calc: `${ab} / ${ab + ac} = ${pc(recall)}`, answer: `${pc(recall)}.`, meaning: `Bộ lọc bắt được ${pc(recall)} spam, còn thư bị gắn cờ thì ${pc(ab / b)} đúng là spam. Hai chất lượng khác nhau.`, check: `Hai phép chia chung tử số ${ab}; chỉ mẫu số đổi từ ${b} sang ${ab + ac}.`
            }
          })
        ]
      };
    }
  },
  {
    id: '1.6-S2-b', level: 'S2', context: 'câu lạc bộ thể thao', structure: 'cond-complement', skills: ['wrong-group', 'total-denominator', 'wrong-numerator'],
    sample: { N: 250, b: 150, a: 110, ab: 90 },
    draw: drawFrom({ N: [200, 250, 300, 400], b: span(80, 240, 10), a: span(50, 200, 10), ab: span(30, 180, 10) }),
    valid: ({ N, b, a, ab }) => ab < b && ab < a && b < N - 30 && a - ab < N - b && okRatio(a - ab, N - b) && apart([(a - ab) / (N - b), ab / b, (a - ab) / N, a / (N - b), 1 - (a - ab) / (N - b)], 0.012),
    build: ({ N, b, a, ab }) => {
      const out = N - b; const hit = a - ab; const p = hit / out;
      return {
        prompt: `${DATA}Khảo sát ${N} sinh viên: ${b} bạn ở câu lạc bộ thể thao, ${a} bạn ngủ đủ 7 giờ, và ${ab} bạn có cả hai. Trong số các bạn không ở câu lạc bộ, bao nhiêu phần trăm ngủ đủ 7 giờ?`,
        fig: B([['Cả khảo sát', N], ['Ở câu lạc bộ', b], ['Ngủ đủ giờ', a], ['Cả hai', ab], ['Ngoài câu lạc bộ', out, true], ['Ngoài câu lạc bộ, ngủ đủ', hit, true]]),
        steps: [
          number('outside', 'C', 'Nhóm “không ở câu lạc bộ” có bao nhiêu bạn?', out, {
            unit: 'bạn', hl: '0 1 4', hint: 'Phần bù: lấy cả khảo sát trừ nhóm đã nêu.',
            wrongs: [['wrong-group', b, 'Lấy số bạn ở câu lạc bộ', 'Câu hỏi nói “không ở câu lạc bộ”, tức là phần bù.'], ['total-denominator', N, 'Lấy cả khảo sát', `${N} gồm cả ${b} bạn trong câu lạc bộ, không được hỏi tới.`], ['wrong-numerator', N - a, 'Trừ nhầm số bạn ngủ đủ giờ', 'Đó là số bạn ngủ chưa đủ, không phải số bạn ngoài câu lạc bộ.']],
            explain: { given: `${N} bạn, ${b} bạn ở câu lạc bộ.`, region: 'So thanh “Cả khảo sát” với thanh “Ở câu lạc bộ”: phần thừa ra là nhóm cần tìm.', rule: 'Số ở nhóm bù = tổng − số trong nhóm.', calc: `${N} − ${b} = ${out}`, answer: `${out} bạn.`, check: `${out} + ${b} = ${N}.` }
          }),
          number('ratio', 'K', 'Trong nhóm đó, bao nhiêu phần trăm ngủ đủ 7 giờ?', p, {
            pct: true, hl: '4 5', hint: 'Tử số cũng phải nằm ngoài câu lạc bộ: bỏ các bạn có cả hai.',
            wrongs: [['wrong-group', ab / b, `Tính ${ab}/${b}, tức là trong câu lạc bộ`, 'Đó là tỷ lệ của nhóm ở câu lạc bộ.'], ['wrong-numerator', a / out, `Lấy tử số là cả ${a} bạn ngủ đủ`, `Trong ${a} bạn ngủ đủ có ${ab} bạn ở câu lạc bộ, không thuộc nhóm đang xét.`], ['total-denominator', hit / N, `Chia cho cả ${N} bạn`, 'Mẫu số phải là nhóm ngoài câu lạc bộ.']],
            split: [number('top', 'K', 'Có bao nhiêu bạn ngủ đủ giờ mà không ở câu lạc bộ?', hit, {
              unit: 'bạn', hl: '2 3 5', hint: 'Lấy số bạn ngủ đủ trừ số bạn có cả hai.', wrongs: [['wrong-numerator', a, 'Lấy mọi bạn ngủ đủ', `Còn lẫn ${ab} bạn ở câu lạc bộ.`], ['wrong-group', ab, 'Lấy số bạn có cả hai', 'Các bạn đó ở trong câu lạc bộ.']],
              explain: { given: `${a} bạn ngủ đủ, ${ab} bạn trong số đó ở câu lạc bộ.`, region: 'Cắt thanh “Cả hai” ra khỏi thanh “Ngủ đủ giờ”.', rule: 'Phần nằm ngoài = tổng của sự kiện − phần giao.', calc: `${a} − ${ab} = ${hit}`, answer: `${hit} bạn.`, check: `${hit} không vượt quá ${out}.` }
            })],
            explain: { given: `Ngoài câu lạc bộ: ${out} bạn. Ngủ đủ và ngoài câu lạc bộ: ${a} − ${ab} = ${hit} bạn.`, region: 'Hai thanh cuối: tử số nằm trọn trong mẫu số.', rule: 'P(A | không B) = số thuộc A và ngoài B / số ngoài B.', calc: `${hit} / ${out} = ${pc(p)}`, answer: `${pc(p)}.`, check: `Trong câu lạc bộ là ${ab}/${b} = ${pc(ab / b)}. Hai tỷ lệ không cần cộng thành 100%.` },
            later: { meaning: `Cứ 100 bạn ngoài câu lạc bộ thì khoảng ${pc(p, 0)} ngủ đủ.` }
          }),
          choice('sum', 'C', `P(ngủ đủ | ở câu lạc bộ) = ${pc(ab / b)}. Vì sao nó và ${pc(p)} không cộng thành 100%?`, [
            ['Vì hai tỷ lệ dùng hai mẫu số khác nhau', null, 'Đúng: phần bù chỉ cộng thành 100% khi cùng một nhóm điều kiện.'],
            ['Vì có bạn chưa trả lời khảo sát', 'total-denominator', `Mọi bạn trong ${N} đều đã được xếp nhóm.`],
            ['Vì một trong hai phép chia bị sai', 'wrong-group', 'Cả hai phép chia đều đúng; chúng trả lời hai câu hỏi khác nhau.']
          ], {
            hl: '1 3 4 5', hint: 'So mẫu số của hai phép chia.',
            explain: { given: `Một tỷ lệ chia cho ${b}, tỷ lệ kia chia cho ${out}.`, region: 'Hai cặp thanh đứng trên hai nền khác nhau.', rule: 'P(A|B) + P(không A|B) = 1. Còn P(A|B) + P(A|không B) thì không có quy tắc nào.', argue: 'Muốn cộng thành 100% phải giữ nguyên nhóm điều kiện và đổi sự kiện thành phần bù.', counter: 'Nếu cả hai nhóm đều ngủ đủ 90% thì tổng là 180%, và điều đó hoàn toàn hợp lý.', answer: 'Hai mẫu số khác nhau.', meaning: 'Hai con số dùng để so hai nhóm, không phải để cộng.', check: 'Trước khi cộng tỷ lệ, hãy hỏi: có cùng mẫu số không?' }
          })
        ]
      };
    }
  },
  {
    id: '1.6-S2-c', level: 'S2', context: 'rút thẻ không hoàn lại', structure: 'cond-sequential', skills: ['replacement', 'total-denominator', 'wrong-numerator'],
    sample: { n: 10, r: 6 },
    draw: drawFrom({ n: span(8, 20), r: span(3, 16) }),
    valid: ({ n, r }) => r >= 3 && r <= n - 2 && apart([(r - 1) / (n - 1), r / n, r / (n - 1), (r - 1) / n], 0.008),
    build: ({ n, r }) => {
      const second = (r - 1) / (n - 1); const both = (r / n) * second;
      return {
        prompt: `${DATA}Hộp có ${n} thẻ, ${r} thẻ trúng thưởng. Rút lần lượt hai thẻ, không trả lại. Biết thẻ đầu đã trúng thưởng, xác suất thẻ thứ hai cũng trúng là bao nhiêu?`,
        fig: F([['Trước lần 1', `${r} trúng / ${n} thẻ`], ['Lần 1', 'rút được thẻ trúng'], ['Trước lần 2', `=${r - 1} trúng / ${n - 1} thẻ`], ['Cả hai lần', `=${pc(both)}`]]),
        steps: [
          number('left', 'C', 'Sau khi rút được một thẻ trúng, trong hộp còn bao nhiêu thẻ trúng?', r - 1, {
            unit: 'thẻ', hl: '0 1', hint: 'Thẻ đã rút không quay lại hộp.', wrongs: [['replacement', r, 'Giữ nguyên số thẻ trúng', 'Một thẻ trúng đã nằm ngoài hộp.'], ['wrong-numerator', n - 1, 'Đếm mọi thẻ còn lại', `${n - 1} là tổng số thẻ còn lại, gồm cả thẻ không trúng.`]],
            explain: { given: `Ban đầu ${r} thẻ trúng trong ${n} thẻ.`, region: 'Từ hộp ban đầu, ô “Lần 1” cho biết một thẻ trúng đã ra ngoài.', rule: 'Rút không trả lại: điều kiện “lần 1 trúng” làm đổi cả tử và mẫu.', calc: `${r} − 1 = ${r - 1}`, answer: `${r - 1} thẻ trúng.`, check: 'Tưởng tượng thẻ đầu đang nằm trên tay bạn.' }
          }),
          number('second', 'K', 'P(lần 2 trúng | lần 1 trúng) bằng bao nhiêu?', second, {
            pct: true, hl: '2', hint: 'Đếm lại hộp ngay trước lần rút thứ hai.',
            wrongs: [['replacement', r / n, `Tính ${r}/${n} như lúc đầu`, 'Đó là xác suất khi có trả lại thẻ.'], ['total-denominator', (r - 1) / n, `Chia cho ${n} thẻ`, `Trước lần 2 chỉ còn ${n - 1} thẻ.`], ['wrong-numerator', r / (n - 1), `Lấy tử số ${r}`, 'Thẻ trúng đầu tiên đã ra khỏi hộp.']],
            explain: { given: `Còn ${r - 1} thẻ trúng trong ${n - 1} thẻ.`, region: 'Chỉ nhìn ô “Trước lần 2”.', rule: 'Xác suất có điều kiện = đếm trong không gian mẫu mới.', calc: `${r - 1} / ${n - 1} = ${pc(second)}`, answer: `${pc(second)}.`, meaning: `Biết lần đầu trúng, cơ hội lần hai giảm từ ${pc(r / n)} xuống ${pc(second)}.`, check: 'Xác suất phải giảm, vì vừa mất một thẻ trúng.' }
          }),
          number('both', 'K', 'Xác suất cả hai thẻ đều trúng?', both, {
            pct: true, hl: '0 2 3', hint: 'Nhân: P(lần 1 trúng) × P(lần 2 trúng | lần 1 trúng).',
            wrongs: [['replacement', (r / n) ** 2, `Tính (${r}/${n})²`, 'Phép đó coi hai lần rút độc lập, chỉ đúng khi trả thẻ lại.'], ['reverse-condition', second, 'Chỉ lấy xác suất của lần 2', 'Đó là xác suất khi đã biết lần 1 trúng, chưa tính khả năng lần 1 trúng.']],
            explain: { given: `P(lần 1 trúng) = ${r}/${n}. P(lần 2 trúng | lần 1 trúng) = ${r - 1}/${n - 1}.`, region: 'Đi từ ô đầu tới ô cuối.', rule: 'Quy tắc nhân: P(A và B) = P(A) · P(B|A).', calc: `${r}/${n} × ${r - 1}/${n - 1} = ${pc(both)}`, answer: `${pc(both)}.`, meaning: `Lặp lại trò này 100 lần thì khoảng ${pc(both, 0).replace('%', '')} lần cả hai thẻ đều trúng.`, check: 'Tích phải nhỏ hơn từng thừa số.' }
          })
        ]
      };
    }
  },
  {
    id: '1.6-S3-a', level: 'S3', transfer: true, context: 'chuông báo cháy', structure: 'cond-base-rate', skills: ['reverse-condition', 'total-denominator', 'certainty'],
    sample: { f: 10, hit: 9, fa: 45 },
    draw: drawFrom({ f: [10, 20, 25, 40, 50], hit: span(8, 48), fa: span(30, 150, 5) }),
    valid: ({ f, hit, fa }) => hit < f && hit / f >= 0.8 && okRatio(hit, hit + fa) && hit / (hit + fa) < 0.6 && apart([hit / (hit + fa), hit / f, hit / 1000, (hit + fa) / 1000], 0.012),
    build: ({ f, hit, fa }) => {
      const rung = hit + fa; const p = hit / rung;
      return {
        prompt: `${DATA}Theo dõi 1000 ngày ở một kho: ${f} ngày có cháy thật, chuông kêu ${hit} ngày trong số đó. Ở các ngày không cháy, chuông vẫn kêu nhầm ${fa} ngày. Hôm nay chuông kêu. Quản lý kho cần biết khả năng có cháy thật.`,
        fig: R([['Có cháy', `${f} ngày`, [['Chuông kêu', `${hit} ngày`, ''], ['Không kêu', `${f - hit} ngày`, '']]], ['Không cháy', `${1000 - f} ngày`, [['Chuông kêu', `${fa} ngày`, ''], ['Không kêu', `${1000 - f - fa} ngày`, '']]]]),
        steps: [
          choice('which', 'C', 'Quản lý đang cần xác suất nào?', [
            ['P(cháy | chuông kêu)', null, 'Đúng: điều đã biết là chuông kêu.'],
            ['P(chuông kêu | cháy)', 'reverse-condition', 'Đó là độ nhạy của chuông: đã biết có cháy.'],
            ['P(cháy và chuông kêu)', 'total-denominator', 'Phần giao trên cả 1000 ngày, chưa dùng thông tin chuông đã kêu.']
          ], {
            hl: '0.0 1.0', hint: 'Viết điều đã biết sau dấu gạch đứng.',
            explain: { given: 'Hôm nay chuông đã kêu. Điều chưa biết là có cháy hay không.', region: 'Hai lá “Chuông kêu” ở hai nhánh là toàn bộ những ngày giống hôm nay.', rule: 'Điều đã biết đứng sau dấu gạch: P(chưa biết | đã biết).', argue: 'Đã biết: chuông kêu. Chưa biết: cháy.', counter: 'Chuông kêu gần như mọi khi có cháy vẫn chưa đủ, vì nó cũng kêu nhầm.', answer: 'P(cháy | chuông kêu).', check: 'Thay lời: “trong những ngày chuông kêu, bao nhiêu ngày cháy thật?”.' }
          }),
          number('rung', 'K', 'Có tất cả bao nhiêu ngày chuông kêu?', rung, {
            unit: 'ngày', hl: '0.0 1.0', hint: 'Cộng hai lá “Chuông kêu”.', wrongs: [['wrong-numerator', hit, 'Chỉ đếm ngày cháy thật', 'Bỏ sót những ngày chuông kêu nhầm.'], ['wrong-group', fa, 'Chỉ đếm ngày kêu nhầm', 'Bỏ sót những ngày cháy thật.']],
            explain: { given: `Kêu khi cháy: ${hit} ngày. Kêu nhầm: ${fa} ngày.`, region: 'Hai lá “Chuông kêu”.', rule: 'Mẫu số gồm mọi cách để điều đã biết xảy ra.', calc: `${hit} + ${fa} = ${rung}`, answer: `${rung} ngày.`, check: `Phải lớn hơn ${hit}.` }
          }),
          number('ratio', 'K', 'Khi chuông kêu, xác suất cháy thật là bao nhiêu?', p, {
            pct: true, hl: '0.0 1.0', hint: 'Ngày cháy thật có chuông, chia cho mọi ngày chuông kêu.',
            wrongs: [['reverse-condition', hit / f, `Tính ${hit}/${f}`, 'Đó là tỷ lệ chuông kêu khi có cháy.'], ['total-denominator', hit / 1000, 'Chia cho 1000 ngày', 'Chưa thu hẹp về những ngày chuông kêu.']],
            explain: { given: `${rung} ngày chuông kêu, ${hit} ngày cháy thật.`, region: 'So lá kêu của nhánh cháy với cả hai lá kêu.', rule: 'P(cháy|kêu) = số ngày cháy và kêu / số ngày kêu.', calc: `${hit} / ${rung} = ${pc(p)}`, answer: `${pc(p)}.`, check: `Cháy hiếm (${f}/1000), nên kêu nhầm dễ chiếm phần lớn.` },
            later: { meaning: `Cứ 100 lần chuông kêu thì khoảng ${pc(p, 0).replace('%', '')} lần cháy thật.` }
          }),
          choice('act', 'T', `Xác suất cháy khi chuông kêu là ${pc(p)}. Quản lý nên làm gì?`, [
            ['Vẫn kiểm tra ngay, vì hậu quả của một lần cháy thật rất lớn', null, 'Đúng: quyết định cần cả xác suất và thiệt hại.'],
            ['Bỏ qua, vì phần lớn lần kêu là báo nhầm', 'certainty', 'Xác suất dưới 60% không có nghĩa là an toàn; thiệt hại khi bỏ qua rất lớn.'],
            [`Kết luận chắc chắn có cháy, vì chuông bắt được ${pc(hit / f, 0)} vụ cháy`, 'reverse-condition', 'Con số đó là chiều ngược, không phải khả năng cháy khi chuông kêu.']
          ], {
            hl: '0.0 1.0', hint: 'Hỏi: sai theo hướng nào thì thiệt hại lớn hơn?',
            explain: { given: `P(cháy | kêu) = ${pc(p)}.`, region: 'Lá kêu nhầm lớn hơn, nhưng lá cháy thật không hề rỗng.', rule: 'Quyết định dựa trên xác suất và hậu quả, không chỉ xem có quá 50% hay không.', argue: 'Kiểm tra nhầm tốn ít phút; bỏ sót cháy có thể mất cả kho.', counter: 'Nếu báo nhầm khiến dừng cả nhà máy, chi phí hai phía đổi và quyết định có thể khác.', answer: 'Kiểm tra ngay.', meaning: `${pc(p)} cao hơn nhiều so với ${pc(f / 1000)} lúc chưa nghe chuông: tín hiệu có ích dù không chắc chắn.`, check: `So với tỷ lệ nền ${pc(f / 1000)}, xác suất đã tăng khoảng ${Math.round(p / (f / 1000))} lần.` }
          })
        ]
      };
    }
  },
  {
    id: '1.6-S3-b', level: 'S3', transfer: true, context: 'hai dây chuyền sản xuất', structure: 'cond-compare', skills: ['count-vs-rate', 'causal', 'total-denominator'],
    sample: { a: 900, da: 45, b: 300, db: 24 },
    draw: drawFrom({ a: [600, 800, 900, 1000, 1200], da: span(20, 90), b: [150, 200, 250, 300, 400], db: span(8, 60) }),
    valid: ({ a, da, b, db }) => da > db + 5 && db / b > da / a + 0.01 && db / b < 0.3 && apart([da / a, db / b, da / (a + b), db / (a + b), da / (da + db)], 0.006),
    build: ({ a, da, b, db }) => ({
      prompt: `${DATA}Dây chuyền A làm ${a} sản phẩm, có ${da} lỗi. Dây chuyền B làm ${b} sản phẩm, có ${db} lỗi. Quản đốc muốn biết dây chuyền nào dễ tạo ra lỗi hơn.`,
      fig: B([['Lỗi ở A (cái)', da], ['Lỗi ở B (cái)', db], ['Lỗi trên 1000 sản phẩm A', (da / a) * 1000, true], ['Lỗi trên 1000 sản phẩm B', (db / b) * 1000, true]]),
      steps: [
        choice('measure', 'T', 'Để so khả năng tạo lỗi, cần so đại lượng nào?', [
          ['Tỷ lệ lỗi trong từng dây chuyền', null, 'Đúng: mỗi dây chuyền có số sản phẩm khác nhau.'],
          ['Số sản phẩm lỗi của từng dây chuyền', 'count-vs-rate', 'Dây chuyền làm nhiều hơn thường có nhiều lỗi hơn dù tốt ngang nhau.'],
          ['Tỷ lệ của mỗi dây chuyền trong tổng số lỗi', 'reverse-condition', 'Đó là P(dây chuyền | lỗi), dùng để biết lỗi đến từ đâu.']
        ], {
          hl: '0 1', hint: 'Hai nhóm có cỡ khác nhau thì phải chia cho cỡ nhóm.',
          explain: { given: `A: ${da} lỗi trên ${a}. B: ${db} lỗi trên ${b}.`, region: 'Hai thanh đầu là số lỗi. Chúng chưa kể tới việc A làm nhiều hơn.', rule: 'So khả năng: dùng P(lỗi | dây chuyền). Mỗi dây chuyền chia cho cỡ của chính nó.', argue: 'Cùng chất lượng, làm gấp ba thì số lỗi cũng gấp ba.', counter: 'Nếu mục tiêu là giảm nhiều lỗi nhất, số lượng lại là con số cần xem.', answer: 'Tỷ lệ lỗi trong từng dây chuyền.', check: 'Hỏi: nếu A làm gấp đôi, kết luận có đổi không? Nếu có, đại lượng đó chưa ổn.' }
        }),
        number('rateA', 'K', 'Tỷ lệ lỗi của dây chuyền A?', da / a, {
          pct: true, tol: 0.0008, hl: '0 2', hint: 'Số lỗi của A chia cho số sản phẩm của A.', wrongs: [['total-denominator', da / (a + b), 'Chia cho tổng hai dây chuyền', `Mẫu số chỉ là ${a} sản phẩm của A.`], ['reverse-condition', da / (da + db), 'Chia cho tổng số lỗi', 'Đó là tỷ lệ lỗi đến từ A.']],
          explain: { given: `A có ${da} lỗi trong ${a} sản phẩm.`, region: 'Thanh thứ ba quy về 1000 sản phẩm A.', rule: 'P(lỗi|A) = số lỗi của A / số sản phẩm của A.', calc: `${da} / ${a} = ${pc(da / a)}`, answer: `${pc(da / a)}.`, check: 'Đừng để sản phẩm của B lọt vào mẫu số.' }
        }),
        number('rateB', 'K', 'Tỷ lệ lỗi của dây chuyền B?', db / b, {
          pct: true, tol: 0.0008, hl: '1 3', hint: 'Làm như với A, dùng số của B.', wrongs: [['total-denominator', db / (a + b), 'Chia cho tổng hai dây chuyền', `Mẫu số chỉ là ${b} sản phẩm của B.`], ['reverse-condition', db / (da + db), 'Chia cho tổng số lỗi', 'Đó là tỷ lệ lỗi đến từ B.']],
          explain: { given: `B có ${db} lỗi trong ${b} sản phẩm.`, region: 'Thanh cuối quy về 1000 sản phẩm B.', rule: 'P(lỗi|B) = số lỗi của B / số sản phẩm của B.', calc: `${db} / ${b} = ${pc(db / b)}`, answer: `${pc(db / b)}.`, check: 'So hai thanh cuối, không so hai thanh đầu.' }
        }),
        choice('claim', 'T', 'Kết luận nào được dữ liệu này ủng hộ?', [
          ['Trong lô này B có tỷ lệ lỗi cao hơn; chưa biết vì sao', null, 'Đúng: dữ liệu quan sát cho thấy chênh lệch, chưa cho biết nguyên nhân.'],
          ['Chuyển sản phẩm từ B sang A chắc chắn sẽ giảm lỗi', 'causal', 'B có thể đang nhận loại hàng khó hơn. Chuyển hàng đó sang A chưa chắc giảm lỗi.'],
          ['A tệ hơn vì có nhiều sản phẩm lỗi hơn', 'count-vs-rate', `A làm ${a} sản phẩm; tính theo tỷ lệ thì A thấp hơn.`]
        ], {
          hl: '2 3', hint: 'Phân biệt “cao hơn” với “gây ra”.',
          explain: { given: `Tỷ lệ lỗi: A ${pc(da / a)}, B ${pc(db / b)}.`, region: 'Hai thanh cuối cho thấy thứ tự ngược với hai thanh đầu.', rule: 'Xác suất có điều kiện mô tả liên hệ. Muốn nói nguyên nhân cần phân công ngẫu nhiên hoặc loại trừ yếu tố khác.', argue: 'B cao hơn trong dữ liệu này. Loại hàng, ca làm và người vận hành chưa được kiểm soát.', counter: 'Nếu B chuyên hàng khó, đổi hàng sang A có thể làm tỷ lệ lỗi của A tăng lên.', answer: 'B có tỷ lệ cao hơn, chưa biết vì sao.', meaning: 'Nên điều tra B trước, rồi mới quyết định thay đổi.', check: 'Tìm một lời giải thích khác. Nếu tìm được, chưa nên dùng từ “do”.' }
        })
      ]
    })
  },
  {
    id: '1.6-S3-c', level: 'S3', transfer: true, context: 'bảo hành điện thoại', structure: 'cond-at-least-one', skills: ['double-count', 'total-denominator', 'reverse-condition'],
    sample: { N: 400, a: 60, b: 40, ab: 10 },
    draw: drawFrom({ N: [300, 400, 500, 600], a: span(40, 120, 5), b: span(30, 100, 5), ab: span(5, 40, 5) }),
    valid: ({ N, a, b, ab }) => ab < Math.min(a, b) - 5 && a + b - ab < N * 0.6 && apart([ab / (a + b - ab), ab / (a + b), ab / N, ab / a, ab / b], 0.006),
    build: ({ N, a, b, ab }) => {
      const any = a + b - ab; const p = ab / any;
      return {
        prompt: `${DATA}Kiểm tra ${N} điện thoại: ${a} máy lỗi pin, ${b} máy lỗi màn hình, ${ab} máy lỗi cả hai. Một khách mang tới máy có ít nhất một lỗi. Xác suất máy đó lỗi cả hai là bao nhiêu?`,
        fig: T(['Tình trạng', 'Số máy'], [['Chỉ lỗi pin', `=${a - ab}`], ['Lỗi cả hai', ab], ['Chỉ lỗi màn hình', `=${b - ab}`], ['Không lỗi', `=${N - any}`], ['Có ít nhất một lỗi', `=${any}`]]),
        steps: [
          number('any', 'K', 'Có bao nhiêu máy có ít nhất một lỗi?', any, {
            unit: 'máy', hl: '0.1 1.1 2.1 4.1', hint: 'Cộng hai nhóm rồi bỏ phần bị đếm hai lần.', wrongs: [['double-count', a + b, `Cộng ${a} + ${b}`, `${ab} máy lỗi cả hai đã bị đếm hai lần.`], ['wrong-group', a + b - 2 * ab, 'Chỉ đếm máy có đúng một lỗi', 'Máy lỗi cả hai cũng thuộc nhóm “ít nhất một lỗi”.'], ['total-denominator', N, 'Lấy mọi máy', 'Khách đã cho biết máy có lỗi.']],
            explain: { given: `${a} lỗi pin, ${b} lỗi màn hình, ${ab} lỗi cả hai.`, region: 'Ba hàng đầu ghép thành nhóm “ít nhất một lỗi”.', rule: 'Số thuộc A hoặc B = A + B − phần chung.', calc: `${a} + ${b} − ${ab} = ${any}`, answer: `${any} máy.`, check: `Tách ra: ${a - ab} + ${ab} + ${b - ab} = ${any}.` }
          }),
          number('ratio', 'K', 'Biết máy có ít nhất một lỗi, xác suất lỗi cả hai?', p, {
            pct: true, hl: '1.1 4.1', hint: 'Phần giao ở đây chính là nhóm lỗi cả hai.', wrongs: [['total-denominator', ab / N, `Chia cho ${N} máy`, 'Máy không lỗi không còn được xét.'], ['double-count', ab / (a + b), `Chia cho ${a + b}`, 'Mẫu số đếm máy lỗi cả hai hai lần.'], ['reverse-condition', ab / a, `Chia cho ${a} máy lỗi pin`, 'Khách nói “ít nhất một lỗi”, chưa nói lỗi pin.'], ['reverse-condition', ab / b, `Chia cho ${b} máy lỗi màn hình`, 'Khách nói “ít nhất một lỗi”, chưa nói lỗi màn hình.']],
            explain: { given: `${ab} máy lỗi cả hai, ${any} máy có ít nhất một lỗi.`, region: 'So hàng “Lỗi cả hai” với hàng cuối.', rule: 'P(cả hai | ít nhất một) = số lỗi cả hai / số có ít nhất một lỗi.', calc: `${ab} / ${any} = ${pc(p)}`, answer: `${pc(p)}.`, meaning: `Khoảng ${pc(p, 0)} máy mang tới bảo hành cần thay cả hai bộ phận.`, check: `Phải nhỏ hơn ${ab}/${b} = ${pc(ab / b)}, vì nhóm điều kiện rộng hơn.` }
          }),
          choice('update', 'T', 'Khách nói thêm: “Máy chắc chắn lỗi pin.” Xác suất lỗi cả hai thay đổi thế nào?', [
            [`Tăng lên, vì mẫu số thu hẹp còn ${a} máy`, null, 'Đúng: thông tin mới đổi nhóm điều kiện.'],
            ['Giữ nguyên, vì số máy lỗi cả hai không đổi', 'total-denominator', 'Tử số không đổi nhưng mẫu số đã nhỏ hơn.'],
            ['Giảm xuống, vì thêm một điều kiện thì khó xảy ra hơn', 'reverse-condition', 'Thêm điều đã biết là thu hẹp mẫu số, không phải thêm yêu cầu vào tử số.']
          ], {
            hl: '0.1 1.1', hint: 'Tử số có đổi không? Mẫu số có đổi không?',
            explain: { given: `Nhóm mới: ${a} máy lỗi pin. Lỗi cả hai vẫn là ${ab} máy.`, region: 'Chỉ còn hai hàng đầu: mọi máy lỗi pin.', rule: 'Mỗi thông tin mới tạo một mẫu số mới.', argue: `${ab}/${a} = ${pc(ab / a)} lớn hơn ${ab}/${any} = ${pc(p)} vì mẫu số nhỏ hơn.`, counter: 'Nếu khách nói “chỉ lỗi pin”, xác suất lỗi cả hai lại thành 0: thông tin có thể đẩy theo cả hai hướng.', answer: `Tăng, từ ${pc(p)} lên ${pc(ab / a)}.`, meaning: 'Hỏi khách đúng câu giúp thợ chuẩn bị linh kiện sát hơn.', check: 'Viết lại hai phân số cạnh nhau rồi so mẫu số.' }
          })
        ]
      };
    }
  },
  {
    id: '1.6-F-a', level: 'F', context: 'câu nói hằng ngày', structure: 'base-read-group', skills: ['total-denominator', 'reverse-condition', 'wrong-group'],
    sample: { b: 20, ab: 5, N: 50 },
    draw: drawFrom({ N: [40, 50, 60], b: span(10, 30, 5), ab: span(2, 20) }),
    valid: ({ N, b, ab }) => ab < b && b < N - 5 && okRatio(ab, b),
    build: ({ N, b, ab }) => ({
      prompt: `${DATA}“Trong ${b} bạn đi xe buýt của lớp ${N} bạn, có ${ab} bạn tới muộn.”`,
      fig: C([['Đi xe buýt, tới muộn', ab, 'a'], ['Đi xe buýt, đúng giờ', b - ab, 'c'], ['Không đi xe buýt', N - b, 'd']], 'bạn'),
      steps: [
        number('group', 'C', 'Câu nói đang xét nhóm gồm bao nhiêu bạn?', b, {
          unit: 'bạn', hl: '0 1', hint: 'Nhìn con số ngay sau chữ “Trong”.', wrongs: [['total-denominator', N, 'Lấy cả lớp', 'Câu nói bắt đầu bằng nhóm đi xe buýt.'], ['wrong-numerator', ab, 'Lấy số bạn tới muộn', 'Đó là phần được đếm bên trong nhóm.']],
          explain: { given: `“Trong ${b} bạn đi xe buýt…”`, region: 'Hai màu sáng ghép lại là nhóm đi xe buýt.', rule: 'Nhóm đứng sau “trong” là mẫu số.', answer: `${b} bạn.`, check: 'Che phần còn lại của lớp, câu nói vẫn đủ nghĩa.' }
        }),
        number('part', 'K', 'Bên trong nhóm đó, bao nhiêu bạn được nói tới?', ab, {
          unit: 'bạn', hl: '0', hint: 'Đếm các bạn tới muộn.', wrongs: [['wrong-group', b - ab, 'Đếm bạn đúng giờ', 'Câu nói đếm bạn tới muộn.']],
          explain: { given: `${ab} bạn tới muộn.`, region: 'Chỉ còn màu thứ nhất được tô.', rule: 'Tử số nằm trong mẫu số.', answer: `${ab} bạn, viết thành ${ab}/${b}.`, meaning: `Đọc là: ${ab} trên ${b}, không phải ${ab} trên ${N}.`, check: `${ab} < ${b}.` }
        })
      ]
    })
  },
  {
    id: '1.6-F-b', level: 'F', context: 'bảng hai chiều nhỏ', structure: 'base-intersection', skills: ['wrong-numerator', 'double-count', 'count-vs-rate'],
    sample: { ab: 8, a: 12, b: 7, d: 23 },
    draw: drawFrom({ ab: span(4, 15), a: span(5, 20), b: span(4, 18), d: span(10, 30) }),
    valid: ({ ab, a, b, d }) => new Set([ab, a, b, d, ab + a, ab + b, b + d, a + d]).size === 8,
    build: ({ ab, a, b, d }) => ({
      prompt: `${DATA}Bảng ghi số bạn học đàn và học vẽ. Ô giao nằm ở chỗ một hàng gặp một cột.`,
      fig: T(['', 'Học vẽ', 'Không vẽ', 'Tổng'], [['Học đàn', ab, a, `=${ab + a}`], ['Không đàn', b, d, b + d], ['Tổng', `=${ab + b}`, a + d, ab + a + b + d]]),
      steps: [
        number('cross', 'K', 'Bao nhiêu bạn vừa học đàn vừa học vẽ?', ab, {
          unit: 'bạn', hl: '0.1', hint: 'Đi theo hàng “Học đàn” tới cột “Học vẽ”.', wrongs: [['wrong-numerator', a, 'Đọc ô bên cạnh', 'Ô đó là học đàn nhưng không vẽ.'], ['wrong-numerator', b, 'Đọc ô bên dưới', 'Ô đó là học vẽ nhưng không đàn.']],
          explain: { given: 'Cần cả hai điều: học đàn và học vẽ.', region: 'Ô được tô là chỗ hàng gặp cột.', rule: 'Phần giao là một ô, không phải cả hàng.', answer: `${ab} bạn.`, check: 'Đọc tên hàng rồi tên cột: cả hai phải đúng.' }
        }),
        number('row', 'K', 'Tất cả bao nhiêu bạn học đàn?', ab + a, {
          unit: 'bạn', hl: '0.1 0.2 0.3', hint: 'Cộng cả hàng.', wrongs: [['wrong-numerator', ab, 'Chỉ lấy ô giao', 'Còn các bạn học đàn mà không vẽ.'], ['reverse-condition', ab + b, 'Cộng theo cột', 'Tổng cột là số bạn học vẽ.']],
          explain: { given: `Hàng “Học đàn”: ${ab} và ${a}.`, region: 'Cả hàng đầu được tô.', rule: 'Tổng hàng = mọi ô trong hàng.', calc: `${ab} + ${a} = ${ab + a}`, answer: `${ab + a} bạn.`, meaning: `Muốn tính P(vẽ | đàn), chia ${ab} cho ${ab + a}.`, check: 'Tổng luôn lớn hơn hoặc bằng ô giao.' }
        })
      ]
    })
  },
  {
    id: '1.6-F-c', level: 'F', context: 'phần và toàn bộ', structure: 'base-fraction', skills: ['replacement', 'certainty', 'causal', 'unsure'],
    sample: { a: 6, b: 8 },
    draw: drawFrom({ a: span(2, 18), b: [8, 10, 16, 20, 25, 40] }),
    valid: ({ a, b }) => a < b && okRatio(a, b) && apart([a / b, 1 - a / b], 0.02),
    build: ({ a, b }) => ({
      prompt: `${DATA}Một lô có ${b} tệp nhật ký, trong đó ${a} tệp chứa lỗi.`,
      fig: C([['Có lỗi', a, 'a'], ['Không lỗi', b - a, 'd']], 'tệp'),
      steps: [
        number('percent', 'K', 'Tệp chứa lỗi chiếm bao nhiêu phần trăm lô?', a / b, {
          pct: true, hl: '0 1', hint: 'Phần chia cho toàn bộ, rồi nhân 100.', wrongs: [['wrong-group', 1 - a / b, 'Tính phần không lỗi', 'Đề hỏi tệp chứa lỗi.'], ['total-denominator', a / (a + b), 'Cộng thêm tệp lỗi vào mẫu số', `${b} tệp đã gồm các tệp lỗi.`]],
          explain: { given: `${a} tệp lỗi trong ${b} tệp.`, region: 'Ô màu thứ nhất so với mọi ô.', rule: 'Phần trăm = phần / toàn bộ × 100.', calc: `${a} / ${b} = ${pc(a / b)}`, answer: `${pc(a / b)}.`, check: `Một nửa lô là ${b / 2} tệp. ${a > b / 2 ? 'Có nhiều hơn thế nên phải trên 50%.' : a === b / 2 ? 'Đúng một nửa nên là 50%.' : 'Có ít hơn thế nên phải dưới 50%.'}` }
        }),
        number('after', 'C', 'Gỡ một tệp chứa lỗi khỏi lô, không đưa lại. Lô còn bao nhiêu tệp?', b - 1, {
          unit: 'tệp', hl: '0 1', hint: 'Toàn bộ cũng thay đổi.', wrongs: [['replacement', b, 'Giữ nguyên số tệp', 'Đã gỡ một tệp.'], ['wrong-numerator', a - 1, 'Chỉ tính tệp lỗi', 'Câu hỏi hỏi cả lô.']],
          explain: { given: 'Gỡ một tệp, không đưa lại.', region: 'Tưởng tượng xóa một ô có lỗi.', rule: 'Mẫu số là số tệp đang có trong lô.', calc: `${b} − 1 = ${b - 1}`, answer: `${b - 1} tệp.`, meaning: 'Mỗi lần biết thêm điều gì, hãy đếm lại toàn bộ.', check: 'Đếm số ô còn lại.' }
        })
      ]
    })
  }
];

export default templates;

/** Đối chiếu hai trường hợp trên hình, dùng số riêng để không lộ đề đang làm. */
const GRID = (on, off, out) => C([['Trong nhóm, có', on, 'a'], ['Trong nhóm, không', off, 'c'], ['Ngoài nhóm', out, 'd']], 'người');
export const contrasts = {
  'total-denominator': {
    title: 'Cùng 12 người, hai mẫu số',
    cases: [
      { name: 'Trong nhóm', fig: GRID(12, 8, 30), hl: '0 1', text: '12/20 = 60%. Chỉ 20 người trong nhóm được xét.' },
      { name: 'Trên tất cả', fig: GRID(12, 8, 30), hl: '0 1 2', text: '12/50 = 24%. Có thêm 30 người ngoài nhóm nên tỷ lệ loãng đi.' }
    ],
    ask: 'Trước khi chia, hỏi: những người bị mờ có thuộc câu hỏi không?'
  },
  'reverse-condition': {
    title: 'Cùng một ô giao, hai chiều hỏi',
    cases: [
      { name: 'Biết hàng', fig: T(['', 'Có', 'Không', 'Tổng'], [['Nhóm 1', 6, 24, 30], ['Nhóm 2', 4, 66, 70]]), hl: 'r0', text: 'Biết thuộc nhóm 1: 6/30 = 20%.' },
      { name: 'Biết cột', fig: T(['', 'Có', 'Không', 'Tổng'], [['Nhóm 1', 6, 24, 30], ['Nhóm 2', 4, 66, 70]]), hl: 'c1', text: 'Biết thuộc cột “Có”: 6/10 = 60%.' }
    ],
    ask: 'Điều đã biết nằm ở hàng hay ở cột?'
  },
  replacement: {
    title: 'Có trả lại và không trả lại',
    cases: [
      { name: 'Có trả lại', fig: F([['Lần 1', '4 đỏ / 7 bi'], ['Lần 2', '4 đỏ / 7 bi']]), hl: '1', text: 'Hộp như cũ: 4/7.' },
      { name: 'Không trả lại', fig: F([['Lần 1', '4 đỏ / 7 bi'], ['Lần 2', '3 đỏ / 6 bi']]), hl: '1', text: 'Mất một bi đỏ: 3/6.' }
    ],
    ask: 'Ngay trước lần rút thứ hai, trong hộp còn những gì?'
  },
  'count-vs-rate': {
    title: 'Nhiều hơn chưa chắc dễ hơn',
    cases: [
      { name: 'Đếm số lượng', fig: B([['Cửa hàng lớn', 40], ['Cửa hàng nhỏ', 15]]), hl: '0 1', text: 'Cửa hàng lớn có nhiều đơn trễ hơn: 40 so với 15.' },
      { name: 'Tính tỷ lệ', fig: B([['Lớn: 40/1000', 4], ['Nhỏ: 15/100', 15]]), hl: '0 1', text: 'Tính theo phần trăm: 4% so với 15%. Thứ tự đảo lại.' }
    ],
    ask: 'Hai nhóm có cùng cỡ không? Nếu không, phải chia cho cỡ nhóm.'
  },
  'double-count': {
    title: 'Cộng thẳng và cộng rồi bỏ phần chung',
    cases: [
      { name: 'Cộng thẳng', fig: B([['Nhóm A', 9], ['Nhóm B', 7], ['Tổng 16', 16]]), hl: '2', text: '9 + 7 = 16 đếm 3 người chung hai lần.' },
      { name: 'Bỏ phần chung', fig: B([['Chỉ A', 6], ['Cả hai', 3], ['Chỉ B', 4]]), hl: '0 1 2', text: '6 + 3 + 4 = 13. Mỗi người đếm một lần.' }
    ],
    ask: 'Người thuộc cả hai nhóm đang được đếm mấy lần?'
  }
};
contrasts['wrong-numerator'] = contrasts['reverse-condition'];
contrasts['wrong-group'] = contrasts['total-denominator'];
contrasts.default = contrasts['total-denominator'];
