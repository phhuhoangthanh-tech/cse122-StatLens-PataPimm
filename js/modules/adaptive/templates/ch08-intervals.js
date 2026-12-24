/** Bài 8.6 · Khoảng cho trung bình và khoảng cho một cá thể trong hồi quy đơn có hệ số chặn. 9 mẫu và 3 bài nền, dữ liệu giả lập. */
import { B, I, F, P } from '../../visual-lens/examples.js';
import { choice, number, drawFrom, span, apart, pc, n4 } from './steps.js';

/** root: lỗi gốc cần luyện khi chưa có mẫu khác cho đúng lỗi này. */
export const errors = {
  'mean-vs-individual': { dim: 'C', label: 'Nhầm khoảng cho trung bình với khoảng cho một cá thể' },
  'wrong-target': { dim: 'C', label: 'Chọn sai đối tượng dự báo', root: 'mean-vs-individual' },
  'no-sqrt': { dim: 'K', label: 'Quên lấy căn: dùng phương sai thay cho sai số chuẩn' },
  'add-sd': { dim: 'C', label: 'Cộng thẳng hai độ lệch chuẩn thay vì cộng phương sai', root: 'no-sqrt' },
  leverage: { dim: 'K', label: 'Bỏ sót phần khoảng cách tới x̄' },
  'no-t': { dim: 'K', label: 'Quên nhân với t*', root: 'mean-vs-individual' },
  'half-width': { dim: 'K', label: 'Nhầm nửa độ rộng với cả độ rộng', root: 'no-t' },
  'shrink-pi': { dim: 'C', label: 'Tin rằng thêm dữ liệu làm khoảng cá thể co về 0', root: 'mean-vs-individual' },
  extrapolate: { dim: 'T', label: 'Dùng công thức ngoài miền dữ liệu', root: 'leverage' },
  guarantee: { dim: 'T', label: 'Coi khoảng 95% là cam kết chắc chắn', root: 'mean-vs-individual' }
};

const DATA = 'Dữ liệu giả lập, hồi quy tuyến tính đơn có hệ số chặn. ';
/** t₀,₉₇₅ theo số quan sát n (bậc tự do n − 2), đối chiếu bảng tra. */
export const T975 = { 10: 2.306, 12: 2.228, 15: 2.16, 16: 2.145, 20: 2.101, 25: 2.069, 30: 2.048 };
const SIZES = Object.keys(T975).map(Number);

const MODEL = 'Điều kiện: quan hệ gần tuyến tính, nhiễu độc lập, cùng phương sai và gần chuẩn; x₀ nằm trong miền dữ liệu.';

/** Câu chọn đối tượng, luôn đứng trước khi tính. one: một cá thể; all: trung bình; want: 'one' | 'all'. */
const target = ({ one, all, want, clue, hl }) => {
  const right = want === 'one' ? one : all;
  const other = want === 'one' ? all : one;
  return choice('target', 'C', 'Bạn đang dự báo đối tượng nào?', [
    [right, null, 'Đúng với điều người hỏi cần.'],
    [other, 'mean-vs-individual', want === 'one' ? 'Trung bình bỏ qua dao động riêng của từng trường hợp.' : 'Câu hỏi không nói về một trường hợp đơn lẻ.'],
    ['Độ dốc của đường hồi quy', 'wrong-target', 'Độ dốc cho biết y đổi bao nhiêu khi x tăng 1, không phải giá trị tại x₀.']
  ], {
    hl, hint: 'Tìm chữ “một”, “lần này” hay “trung bình”, “tính chung” trong đề.',
    explain: {
      given: clue, region: want === 'one' ? 'Nhìn cả hai phần: phần của đường hồi quy và phần dao động riêng.' : 'Chỉ nhìn phần của đường hồi quy.',
      rule: 'Một cá thể mới = đường hồi quy + dao động riêng. Trung bình tại x₀ chỉ gồm đường hồi quy.',
      argue: want === 'one' ? 'Người hỏi sẽ gặp đúng một trường hợp, nên phải tính cả dao động riêng của nó.' : 'Người hỏi quan tâm mức chung của rất nhiều trường hợp có cùng x₀, dao động riêng bù trừ nhau.',
      counter: want === 'one' ? 'Nếu cần lập ngân sách cho cả tháng, đối tượng lại là trung bình.' : 'Nếu cần chuẩn bị cho đúng ngày mai, đối tượng lại là một cá thể.',
      answer: `${right}.`, check: 'Tự hỏi: sau này sẽ so dự báo với một con số hay với một giá trị trung bình?'
    }
  });
};

/** Sai số chuẩn theo đối tượng: s√h hoặc s√(1+h). */
const seOf = (s, h, want) => s * Math.sqrt(h + (want === 'one' ? 1 : 0));
const seStep = ({ s, h, want, unit, hl, who, last = false, id = 'se' }) => {
  const one = want === 'one';
  const inside = h + (one ? 1 : 0);
  const se = seOf(s, h, want);
  return number(id, 'K', `Tính sai số chuẩn khi dự báo ${who}.`, se, {
    unit, tol: Math.max(0.006, se * 0.005), hl, hint: one ? 'Cộng phương sai của đường (s²h) với phương sai riêng (s²), rồi lấy căn.' : 'Phương sai của đường là s²h, rồi lấy căn.',
    wrongs: [
      ['mean-vs-individual', seOf(s, h, one ? 'all' : 'one'), one ? 'Tính s√h' : 'Tính s√(1 + h)', one ? `s√h = ${n4(seOf(s, h, 'all'))} là sai số của trung bình, thiếu dao động riêng của cá thể.` : `s√(1 + h) = ${n4(seOf(s, h, 'one'))} là sai số cho một cá thể, thừa phần s².`],
      ['no-sqrt', s * inside, one ? 'Tính s(1 + h)' : 'Tính s × h', 'Phương sai tỷ lệ với h, còn sai số chuẩn tỷ lệ với căn của nó.'],
      ['no-sqrt', s * s * inside, one ? 'Tính s²(1 + h)' : 'Tính s²h', 'Đó là phương sai, chưa lấy căn.'],
      ...(one ? [['add-sd', s + s * Math.sqrt(h), 'Tính s + s√h', 'Hai nguồn dao động độc lập thì cộng phương sai, không cộng độ lệch chuẩn.']] : [])
    ],
    split: [
      number('inside', 'C', `Số nằm dưới dấu căn là bao nhiêu khi dự báo ${who}?`, inside, {
        tol: 0.004, hint: one ? 'Có thêm 1 cho dao động riêng của cá thể.' : 'Trung bình không có phần dao động riêng.',
        wrongs: [['mean-vs-individual', h + (one ? 0 : 1), one ? 'Chỉ lấy h' : 'Lấy 1 + h', one ? 'Thiếu số 1 của dao động riêng.' : 'Số 1 chỉ có khi dự báo một cá thể.']],
        explain: { given: `h = ${n4(h)}.`, rule: one ? 'Cá thể: 1 + h.' : 'Trung bình: h.', answer: n4(inside), check: one ? 'Phải lớn hơn 1.' : 'Trong miền dữ liệu, h thường nhỏ hơn 1.' }
      })
    ],
    explain: {
      given: `s = ${n4(s)}, h = ${n4(h)}. Đối tượng: ${who}.`,
      region: one ? 'Phần phương sai dư s² được tô cùng phần của đường. Chính phần này làm khoảng cá thể rộng hơn.' : 'Chỉ phần s²h của đường được tô; phần dư s² không tham gia.',
      rule: `${one ? 'Sai số chuẩn cho cá thể = s√(1 + h).' : 'Sai số chuẩn cho trung bình = s√h.'} ${MODEL}`,
      calc: `${n4(s)} × √${n4(inside)} = ${n4(se)}`, answer: `${n4(se)} ${unit}.`,
      ...(last ? { meaning: one ? 'Đây là độ bất định khi gặp đúng một trường hợp mới.' : 'Đây là độ bất định của vị trí đường hồi quy tại x₀.' } : {}),
      check: one ? `Phải lớn hơn s = ${n4(s)}.` : `Trong miền dữ liệu phải nhỏ hơn s√(1 + h) = ${n4(seOf(s, h, 'one'))}.`
    }
  });
};

const hOf = ({ n, xbar, sxx, x0 }) => 1 / n + (x0 - xbar) ** 2 / sxx;
const hStep = (p, hl) => {
  const h = hOf(p);
  const far = (p.x0 - p.xbar) ** 2 / p.sxx;
  return number('h', 'K', 'Tính h = 1/n + (x₀ − x̄)²/Sxx.', h, {
    tol: 0.0015, hl, hint: 'Tính riêng hai phần rồi cộng.',
    wrongs: [['leverage', 1 / p.n, 'Chỉ lấy 1/n', `Còn phần (x₀ − x̄)²/Sxx = ${n4(far)} vì x₀ không nằm đúng ở x̄.`], ['leverage', far, 'Chỉ lấy phần khoảng cách', `Còn phần 1/n = ${n4(1 / p.n)}.`],
      ['no-sqrt', 1 / p.n + Math.abs(p.x0 - p.xbar) / p.sxx, 'Quên bình phương khoảng cách', 'Khoảng cách (x₀ − x̄) phải được bình phương.'], ['mean-vs-individual', 1 + h, 'Cộng thêm 1', 'Số 1 chỉ thêm vào sau, khi dự báo một cá thể; nó không thuộc h.']],
    split: [number('far', 'K', 'Phần khoảng cách (x₀ − x̄)²/Sxx bằng bao nhiêu?', far, {
      tol: 0.0015, hint: 'Trừ, bình phương, rồi chia Sxx.', wrongs: [['no-sqrt', Math.abs(p.x0 - p.xbar) / p.sxx, 'Quên bình phương', 'Khoảng cách phải được bình phương.']],
      explain: { given: `x₀ = ${n4(p.x0)}, x̄ = ${n4(p.xbar)}, Sxx = ${n4(p.sxx)}.`, rule: 'Càng xa x̄, đường hồi quy càng kém chắc.', calc: `(${n4(p.x0)} − ${n4(p.xbar)})² / ${n4(p.sxx)} = ${n4(far)}`, answer: n4(far), check: 'Không bao giờ âm.' }
    })],
    explain: { given: `n = ${p.n}, x̄ = ${n4(p.xbar)}, Sxx = ${n4(p.sxx)}, x₀ = ${n4(p.x0)}.`, region: 'Hai phần: vị trí trung tâm (1/n) và khoảng cách tới x̄.', rule: `h đo độ bất định của đường tại x₀. ${MODEL}`, calc: `1/${p.n} + (${n4(p.x0)} − ${n4(p.xbar)})²/${n4(p.sxx)} = ${n4(1 / p.n)} + ${n4(far)} = ${n4(h)}`, answer: `${n4(h)} (không có đơn vị).`, check: `h không thể nhỏ hơn 1/n = ${n4(1 / p.n)}.` }
  });
};

/** Phần chung của hai nguồn dao động, vẽ bằng phương sai để cộng được. */
const varianceBars = (s, h, unit) => B([[`Phương sai của đường s²h (${unit}²)`, s * s * h, true], [`Dao động riêng s² (${unit}²)`, s * s], [`Một cá thể: s²(1 + h) (${unit}²)`, s * s * (1 + h), true]]);
/** Đáp số đúng và các cách sai phải đủ xa nhau để chẩn đoán không mơ hồ. */
const seApart = (s, h, want) => apart(want ? [s * Math.sqrt(1 + h), s * Math.sqrt(h), s * (1 + h), s * s * (1 + h), s + s * Math.sqrt(h)] : [s * Math.sqrt(h), s * Math.sqrt(1 + h), s * h, s * s * h], 0.03);

const templates = [
  {
    id: '8.6-S1-a', level: 'S1', context: 'bộ năm điểm mở đầu', structure: 'pi-from-fit', practiced: true, skills: ['mean-vs-individual', 'leverage', 'no-t', 'no-sqrt', 'wrong-target'],
    // Bộ điểm (1;2) (2;4) (3;5) (4;4) (5;5) của bài: n = 5, x̄ = 3, Sxx = 10, s² = 0,8, t₀,₉₇₅(3) = 3,182.
    sample: { x0: 3 }, draw: drawFrom({ x0: [1, 1.5, 2, 2.5, 3.5, 4, 4.5, 5] }), valid: () => true,
    build: ({ x0 }) => {
      const p = { n: 5, xbar: 3, sxx: 10, x0 }; const h = hOf(p); const s = Math.sqrt(0.8); const t = 3.182;
      const fit = 2.2 + 0.6 * x0; const se = seOf(s, h, 'one'); const up = fit + t * se;
      const wrong = fit + t * seOf(s, h, 'all');
      return {
        prompt: `${DATA}Năm điểm cho ŷ = 2,2 + 0,6x, s² = 0,8, n = 5, x̄ = 3, Sxx = 10. Tại x₀ = ${n4(x0)}, cần khoảng 95% cho một quan sát mới. Cho t₀,₉₇₅(3) = 3,182.`,
        fig: P([[1, 2], [2, 4], [3, 5], [4, 4], [5, 5]], [[2.2, 0.6, 'ŷ = 2,2 + 0,6x']], { band: { t, s, n: 5, xbar: 3, sxx: 10 } }), start: 'l0',
        steps: [
          target({ one: 'Một quan sát mới tại x₀', all: 'Trung bình của mọi quan sát tại x₀', want: 'one', clue: 'Đề viết “một quan sát mới”.', hl: 'l0 pts' }),
          x0 === 3 ? number('h', 'K', 'Tính h = 1/n + (x₀ − x̄)²/Sxx.', h, { tol: 0.0015, hl: 'l0', hint: 'x₀ trùng x̄ nên phần khoảng cách bằng 0.', wrongs: [['mean-vs-individual', 1 + h, 'Cộng thêm 1', 'Số 1 chỉ thêm vào khi tính cho một cá thể, không thuộc h.']], explain: { given: 'n = 5, x₀ = x̄ = 3, Sxx = 10.', region: 'Tại x̄, đường hồi quy được xác định chắc nhất.', rule: `h đo độ bất định của đường tại x₀. ${MODEL}`, calc: '1/5 + 0²/10 = 0,2', answer: '0,2.', check: 'h không thể nhỏ hơn 1/n = 0,2.' } }) : hStep(p, 'l0'),
          number('upper', 'K', 'Cận trên của khoảng 95% cho một quan sát mới?', up, {
            tol: 0.02, hl: 'l0 pi', hint: 'ŷ(x₀) + t* · s√(1 + h).',
            wrongs: [['mean-vs-individual', wrong, 'Dùng s√h', `${n4(wrong)} là cận trên cho trung bình, thiếu số 1 dưới căn.`], ['no-t', fit + se, 'Cộng một lần sai số chuẩn', 'Chưa nhân với t* = 3,182.'], ['no-sqrt', fit + t * s * (1 + h), 'Quên lấy căn của (1 + h)', 'Chỉ phương sai mới tỷ lệ với 1 + h.']],
            split: [number('fit', 'K', 'Dự báo điểm ŷ(x₀) bằng bao nhiêu?', fit, { tol: 0.006, hl: 'l0', hint: 'Thay x₀ vào đường hồi quy.', explain: { given: `x₀ = ${n4(x0)}.`, rule: 'ŷ = 2,2 + 0,6x.', calc: `2,2 + 0,6 × ${n4(x0)} = ${n4(fit)}`, answer: n4(fit), check: 'Điểm này nằm trên đường.' } }), seStep({ s, h, want: 'one', unit: '', hl: 'l0', who: 'một quan sát mới' })],
            explain: { given: `ŷ = 2,2 + 0,6 × ${n4(x0)} = ${n4(fit)}; h = ${n4(h)}; s = √0,8 = ${n4(s)}.`, region: 'Hai đường ngoài là khoảng cho một quan sát mới.', rule: `Khoảng cá thể: ŷ ± t*·s√(1 + h). ${MODEL}`, calc: `${n4(fit)} + 3,182 × ${n4(s)} × √${n4(1 + h)} = ${n4(up)}`, answer: `${n4(up)}.`, meaning: 'Khoảng tạo theo cách này sẽ chứa quan sát mới trong khoảng 95% số lần lặp lại cả quá trình.', check: `Phải lớn hơn cận trên cho trung bình, ${n4(wrong)}.` }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S1-b', level: 'S1', context: 'thời gian giao đơn', structure: 'se-given-h', skills: ['mean-vs-individual', 'no-sqrt', 'add-sd', 'wrong-target'],
    sample: { s: 2, h: 0.25, want: 1, km: 6 },
    draw: drawFrom({ s: [1.5, 2, 2.5, 3, 4, 5], h: [0.08, 0.1, 0.12, 0.16, 0.2, 0.25, 0.3], want: [0, 1], km: span(3, 12) }), valid: ({ s, h, want }) => seApart(s, h, want),
    build: ({ s, h, want, km }) => {
      const w = want ? 'one' : 'all'; const se = seOf(s, h, w);
      return {
        prompt: `${DATA}Mô hình dự báo thời gian giao (phút) theo quãng đường (km). Tại ${km} km: s = ${n4(s)} phút, h = ${n4(h)}. ${want ? 'Khách sắp đặt một đơn ở đúng quãng đường này và hỏi đơn của mình mất bao lâu.' : 'Quản lý muốn biết thời gian trung bình của mọi đơn ở quãng đường này để xếp ca.'}`,
        fig: varianceBars(s, h, 'phút'),
        steps: [
          target({ one: 'Thời gian của một đơn mới', all: 'Thời gian trung bình của mọi đơn cùng quãng đường', want: w, clue: want ? 'Khách hỏi về đúng đơn của mình.' : 'Quản lý hỏi mức trung bình để xếp ca.', hl: want ? '1' : '' }),
          seStep({ s, h, want: w, unit: 'phút', hl: want ? '0 1 2' : '0', who: want ? 'một đơn mới' : 'thời gian trung bình' }),
          choice('why', 'C', 'Vì sao dự báo một đơn luôn kém chắc hơn dự báo trung bình?', [
            ['Vì có thêm dao động riêng s² của chính đơn đó', null, 'Đúng: phần này không mất đi dù đường hồi quy rất chính xác.'],
            ['Vì dự báo một đơn phải dùng t* lớn hơn', 'no-t', 'Hai khoảng dùng cùng t* với n − 2 bậc tự do.'],
            ['Vì một đơn có ít dữ liệu hơn nên h lớn hơn', 'leverage', 'h chỉ phụ thuộc n, x̄, Sxx và x₀, giống nhau cho cả hai.']
          ], {
            hl: '0 1 2', hint: 'So hai biểu thức dưới dấu căn: h và 1 + h.',
            explain: { given: `Trung bình: s√h = ${n4(seOf(s, h, 'all'))}. Một đơn: s√(1 + h) = ${n4(seOf(s, h, 'one'))}.`, region: 'Thanh giữa là phần chênh lệch giữa hai loại dự báo.', rule: 'Phương sai cá thể = s²h + s².', argue: 'Hai loại dự báo cùng dùng một đường. Chỉ khác ở phần dao động riêng.', counter: 'Nếu s = 0, mọi đơn nằm đúng trên đường và hai khoảng trùng nhau.', answer: 'Do dao động riêng s².', meaning: 'Hứa với một khách phải chừa nhiều chỗ hơn hứa về mức trung bình.', check: 'Cho h tiến về 0: s√h về 0, còn s√(1 + h) dừng ở s.' }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S1-c', level: 'S1', context: 'mức tiêu thụ điện', structure: 'se-compute-h', skills: ['leverage', 'mean-vs-individual', 'no-sqrt', 'wrong-target'],
    sample: { n: 20, xbar: 28, sxx: 80, x0: 32, s: 3, want: 0 },
    draw: drawFrom({ n: SIZES, xbar: span(24, 30), sxx: [40, 60, 80, 100, 120, 160], x0: span(25, 36), s: [2, 3, 4, 5, 6], want: [0, 1] }),
    valid: ({ n, xbar, sxx, x0, s, want }) => { const d = Math.abs(x0 - xbar); const h = hOf({ n, xbar, sxx, x0 }); return d >= 2 && h < 0.6 && seApart(s, h, want) && apart([h, 1 / n, d * d / sxx, 1 / n + d / sxx], 0.006); },
    build: ({ n, xbar, sxx, x0, s, want }) => {
      const p = { n, xbar, sxx, x0 }; const h = hOf(p); const w = want ? 'one' : 'all';
      return {
        prompt: `${DATA}Điện tiêu thụ mỗi ngày (kWh) theo nhiệt độ (°C), từ ${n} ngày: x̄ = ${xbar}, Sxx = ${sxx}, s = ${n4(s)} kWh. ${want ? `Ngày mai dự báo ${x0} °C, gia đình muốn biết lượng điện của đúng ngày đó.` : `Công ty điện cần mức tiêu thụ trung bình của mọi ngày ${x0} °C để lập kế hoạch.`} (${x0} °C vẫn nằm trong miền đã quan sát.)`,
        fig: F([['1/n', `=${n4(1 / n)}`], ['(x₀ − x̄)²/Sxx', `=${n4((x0 - xbar) ** 2 / sxx)}`], ['h', `=${n4(h)}`], ['Sai số chuẩn', `=${n4(seOf(s, h, w))} kWh`]]),
        steps: [
          target({ one: 'Lượng điện của một ngày cụ thể', all: `Mức trung bình của mọi ngày ${x0} °C`, want: w, clue: want ? 'Gia đình hỏi về ngày mai.' : 'Công ty lập kế hoạch cho nhiều ngày.', hl: '' }),
          hStep(p, '0 1 2'),
          seStep({ s, h, want: w, unit: 'kWh', hl: '2 3', who: want ? 'lượng điện của một ngày' : 'mức trung bình', last: true })
        ]
      };
    }
  },
  {
    id: '8.6-S2-a', level: 'S2', context: 'thời gian phản hồi máy chủ', structure: 'pi-limits', skills: ['no-t', 'mean-vs-individual', 'half-width', 'no-sqrt'],
    sample: { fit: 120, s: 10, h: 0.21, n: 20 },
    draw: drawFrom({ fit: span(80, 300, 10), s: [5, 8, 10, 12, 15, 20], h: [0.08, 0.1, 0.15, 0.21, 0.25, 0.32, 0.44], n: SIZES }),
    valid: ({ fit, s, h, n }) => apart([1, h, 1 + h].map((k) => fit + T975[n] * s * Math.sqrt(k)), 1) && fit > 6 * s,
    build: ({ fit, s, h, n }) => {
      const t = T975[n]; const se = seOf(s, h, 'one'); const half = t * se; const ci = t * seOf(s, h, 'all');
      return {
        prompt: `${DATA}Thời gian phản hồi (ms) theo số người dùng, n = ${n}. Tại tải hiện tại: ŷ = ${fit} ms, s = ${s} ms, h = ${n4(h)}. Cho t₀,₉₇₅(${n - 2}) = ${n4(t)}. Kỹ sư cần khoảng 95% cho yêu cầu kế tiếp.`,
        fig: I([[fit - ci, fit + ci, 'Cho trung bình', fit], [fit - half, fit + half, 'Cho một yêu cầu', fit]], [[fit, `ŷ = ${fit}`]], 'Thời gian phản hồi (ms)'),
        steps: [
          target({ one: 'Một yêu cầu kế tiếp', all: 'Thời gian trung bình của mọi yêu cầu ở tải này', want: 'one', clue: '“Yêu cầu kế tiếp” là một yêu cầu duy nhất.', hl: '' }),
          number('half', 'K', 'Nửa độ rộng của khoảng 95% cho yêu cầu đó?', half, {
            unit: 'ms', tol: Math.max(0.06, half * 0.005), hl: 'v0', hint: 't* nhân với sai số chuẩn của cá thể.',
            wrongs: [['mean-vs-individual', ci, 'Dùng s√h', `${n4(ci)} là nửa độ rộng cho trung bình.`], ['no-t', se, 'Dừng ở sai số chuẩn', `Chưa nhân t* = ${n4(t)}.`], ['half-width', 2 * half, 'Tính cả độ rộng', 'Câu hỏi hỏi một phía, từ ŷ tới cận.'], ['no-sqrt', t * s * (1 + h), 'Quên lấy căn', 'Phải lấy căn của 1 + h.']],
            split: [seStep({ s, h, want: 'one', unit: 'ms', hl: '', who: 'một yêu cầu' })],
            explain: { given: `s = ${s}, h = ${n4(h)}, t* = ${n4(t)}.`, region: 'Từ vạch giữa, khoảng dự báo mở ra mỗi phía một đoạn đúng bằng nửa độ rộng', rule: `Nửa độ rộng = t*·s√(1 + h). ${MODEL}`, calc: `${n4(t)} × ${s} × √${n4(1 + h)} = ${n4(half)}`, answer: `${n4(half)} ms.`, check: `Lớn hơn t*·s = ${n4(t * s)}.` }
          }),
          number('upper', 'K', 'Cận trên của khoảng đó?', fit + half, {
            unit: 'ms', tol: Math.max(0.1, half * 0.005), hl: 'v0 0 1', hint: 'Cộng nửa độ rộng vào ŷ.', wrongs: [['half-width', fit + half / 2, 'Chỉ cộng một nửa của nửa độ rộng', 'Nửa độ rộng đã là khoảng cách từ ŷ tới cận.'], ['wrong-target', fit - half, 'Tính cận dưới', 'Đề hỏi cận trên.'], ['mean-vs-individual', fit + ci, 'Dùng khoảng cho trung bình', 'Cần khoảng cho một yêu cầu.']],
            explain: { given: `ŷ = ${fit}, nửa độ rộng ${n4(half)}.`, region: 'Đi từ vạch ŷ sang phải tới đầu khoảng rộng.', rule: 'Cận trên = ŷ + nửa độ rộng.', calc: `${fit} + ${n4(half)} = ${n4(fit + half)}`, answer: `${n4(fit + half)} ms.`, check: 'Hai cận phải cách đều ŷ.' }
          }),
          choice('mean95', 'T', '95% ở đây nói gì?', [
            ['Làm lại cả quá trình nhiều lần thì khoảng 95% số khoảng chứa được quan sát mới tương ứng', null, 'Đúng: mức tin cậy nói về cách làm.'],
            ['Chắc chắn yêu cầu kế tiếp nằm trong khoảng', 'guarantee', 'Khoảng 5% số lần sẽ nằm ngoài, chưa kể mô hình có thể sai.'],
            ['95% là xác suất để thời gian trung bình nằm trong khoảng', 'mean-vs-individual', 'Khoảng này dành cho một yêu cầu, không phải cho trung bình.']
          ], {
            hl: '1', hint: 'Mức tin cậy gắn với quy trình, không gắn với một lần cụ thể.',
            explain: { given: 'Khoảng 95% cho một yêu cầu mới.', region: 'Khoảng rộng quanh ŷ.', rule: 'Mức tin cậy là tỷ lệ thành công của cách làm khi lặp lại nhiều lần.', argue: 'Mỗi lần thu dữ liệu sẽ ra một khoảng khác; khoảng 95% số khoảng chứa quan sát mới.', counter: 'Nếu máy chủ bị tấn công, quan sát mới không còn theo mô hình và con số 95% mất hiệu lực.', answer: 'Tỷ lệ thành công của quy trình.', meaning: 'Vẫn cần kế hoạch cho những yêu cầu nằm ngoài khoảng.', check: 'Thay “chắc chắn” bằng “khoảng 95% số lần”.' }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S2-b', level: 'S2', context: 'báo cáo thiếu nhãn', structure: 'read-two-bands', skills: ['mean-vs-individual', 'add-sd', 'no-sqrt', 'half-width'],
    sample: { fit: 50, s: 4, h: 0.25, n: 12, flip: 0 },
    draw: drawFrom({ fit: span(30, 90, 5), s: [2, 3, 4, 5, 6], h: [0.12, 0.2, 0.25, 0.3, 0.4], n: SIZES, flip: [0, 1] }),
    valid: ({ s, h, n }) => { const t = T975[n]; const c = t * s * Math.sqrt(h); const p = t * s * Math.sqrt(1 + h); return apart([s, (p - c) / t, Math.sqrt(p * p + c * c) / t, p / t, s * t], 0.08); },
    build: ({ fit, s, h, n, flip }) => {
      const t = T975[n]; const c = t * seOf(s, h, 'all'); const p = t * seOf(s, h, 'one');
      const [a, b] = flip ? [p, c] : [c, p];
      const [narrow, wide] = flip ? ['B', 'A'] : ['A', 'B'];
      return {
        prompt: `${DATA}Một báo cáo về điểm thi (n = ${n}) in hai khoảng 95% tại cùng x₀ nhưng quên ghi nhãn: khoảng A = ${fit} ± ${n4(a)}, khoảng B = ${fit} ± ${n4(b)}. Cho t₀,₉₇₅(${n - 2}) = ${n4(t)}.`,
        fig: I([[fit - a, fit + a, 'Khoảng A', fit], [fit - b, fit + b, 'Khoảng B', fit]], [[fit, 'ŷ']], 'Điểm thi'), start: '0 1 v0',
        steps: [
          choice('which', 'C', 'Khoảng nào dành cho một sinh viên mới?', [
            [`Khoảng ${wide}`, null, 'Đúng: khoảng cho cá thể luôn rộng hơn.'],
            [`Khoảng ${narrow}`, 'mean-vs-individual', 'Khoảng hẹp chỉ nói về điểm trung bình tại x₀.'],
            ['Không thể biết nếu thiếu nhãn', 'wrong-target', 'Hai khoảng cùng x₀ và cùng mức tin cậy nên độ rộng đã đủ để phân biệt.']
          ], {
            hl: wide === 'A' ? '0' : '1', hint: 'So √h với √(1 + h).',
            explain: { given: `Nửa độ rộng: A là ${n4(a)}, B là ${n4(b)}.`, region: `Khoảng ${wide} trùm ra ngoài khoảng ${narrow}.`, rule: 'Cùng x₀, cùng t*, cùng s: √(1 + h) > √h.', argue: 'Khoảng cá thể có thêm dao động riêng nên phải rộng hơn.', counter: 'Nếu hai khoảng có mức tin cậy khác nhau, so độ rộng chưa đủ để kết luận.', answer: `Khoảng ${wide}.`, check: `Khoảng ${wide} chứa trọn khoảng ${narrow}.` }
          }),
          number('s', 'K', 'Từ hai độ rộng, tìm lại độ lệch chuẩn phần dư s.', s, {
            unit: 'điểm', tol: Math.max(0.03, s * 0.01), hl: '0 1', hint: 'Bình phương hai nửa độ rộng rồi trừ: phần h triệt tiêu.',
            wrongs: [['add-sd', (p - c) / t, 'Trừ thẳng hai nửa độ rộng rồi chia t*', 'Độ rộng không trừ thẳng được; phải trừ bình phương.'], ['add-sd', Math.sqrt(p * p + c * c) / t, 'Cộng hai bình phương', 'Phần của đường phải được bỏ đi, không cộng thêm.'], ['mean-vs-individual', p / t, 'Chỉ chia khoảng rộng cho t*', 'Kết quả đó là s√(1 + h), còn lẫn phần của đường.'], ['no-t', s * t, 'Quên chia t*', 'Hiệu bình phương vẫn còn nhân với t*².']],
            split: [number('sq', 'K', 'Hiệu của hai bình phương nửa độ rộng (rộng trừ hẹp) là bao nhiêu?', p * p - c * c, { tol: Math.max(0.1, (p * p - c * c) * 0.01), hl: '0 1', hint: 'Bình phương từng số rồi mới trừ.', wrongs: [['add-sd', (p - c) ** 2, 'Trừ trước rồi bình phương', 'Phải bình phương từng số trước.']], explain: { given: `${n4(p)} và ${n4(c)}.`, rule: 'Bình phương nửa độ rộng = t*²s²(1 + h) và t*²s²h.', calc: `${n4(p)}² − ${n4(c)}² = ${n4(p * p - c * c)}`, answer: n4(p * p - c * c), check: 'Bằng t*²s², không còn h.' } })],
            explain: { given: `Rộng ${n4(p)}, hẹp ${n4(c)}, t* = ${n4(t)}.`, region: 'So hai khoảng cùng tâm.', rule: '(t*s√(1 + h))² − (t*s√h)² = t*²s². Đúng khi hai khoảng cùng x₀ và cùng mức tin cậy.', calc: `√(${n4(p)}² − ${n4(c)}²) / ${n4(t)} = ${n4(s)}`, answer: `${n4(s)} điểm.`, meaning: `Điểm của từng sinh viên lệch khỏi đường khoảng ${n4(s)} điểm.`, check: `s phải nhỏ hơn ${n4(p / t)}, tức sai số chuẩn của cá thể.` }
          }),
          choice('use', 'T', 'Trưởng khoa muốn báo điểm trung bình dự kiến của cả nhóm sinh viên có cùng x₀. Dùng khoảng nào?', [
            [`Khoảng ${narrow}`, null, 'Đúng: câu hỏi nói về trung bình.'],
            [`Khoảng ${wide}`, 'mean-vs-individual', 'Khoảng này dành cho từng sinh viên, rộng quá mức cần thiết.'],
            ['Lấy trung bình hai khoảng', 'wrong-target', 'Hai khoảng trả lời hai câu hỏi khác nhau, trộn lại không trả lời câu nào.']
          ], {
            hl: narrow === 'A' ? '0' : '1', hint: 'Đối tượng lần này đã đổi.',
            explain: { given: 'Đối tượng: điểm trung bình của cả nhóm.', region: `Khoảng ${narrow} là khoảng hẹp.`, rule: 'Trung bình → s√h. Cá thể → s√(1 + h).', argue: 'Dao động riêng của từng sinh viên bù trừ trong trung bình.', counter: 'Nếu nhóm chỉ có một sinh viên, câu hỏi trở lại thành dự báo cá thể.', answer: `Khoảng ${narrow}.`, meaning: 'Chọn khoảng theo người đọc báo cáo sẽ dùng con số vào việc gì.', check: 'Gạch chân đối tượng trong câu hỏi trước khi chọn.' }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S2-c', level: 'S2', context: 'mở rộng cuộc khảo sát', structure: 'n-grows', skills: ['shrink-pi', 'mean-vs-individual', 'no-sqrt'],
    sample: { n: 25, k: 4, s: 6 },
    draw: drawFrom({ n: [9, 16, 20, 25, 36], k: [4, 9, 16], s: [3, 4, 5, 6, 8, 10] }), valid: ({ n, k, s }) => apart([s / Math.sqrt(n), s / Math.sqrt(n * k), s / Math.sqrt(n) / k], 0.03),
    build: ({ n, k, s }) => {
      const before = s / Math.sqrt(n); const after = s / Math.sqrt(n * k); const one = s * Math.sqrt(1 + 1 / n); const oneAfter = s * Math.sqrt(1 + 1 / (n * k));
      return {
        prompt: `${DATA}Khảo sát giá thuê phòng (trăm nghìn đồng) với n = ${n}, s = ${s}. Xét đúng tại x₀ = x̄, nên h = 1/n. Nhóm định thu thêm dữ liệu để có ${n * k} quan sát; giả sử s và x̄ giữ nguyên.`,
        fig: B([[`Trung bình, n = ${n}`, before], [`Trung bình, n = ${n * k}`, after, true], [`Một phòng, n = ${n}`, one], [`Một phòng, n = ${n * k}`, oneAfter, true]]),
        steps: [
          number('mean', 'K', `Sai số chuẩn của giá trung bình khi n = ${n * k}?`, after, {
            unit: 'trăm nghìn đồng', tol: Math.max(0.006, after * 0.008), hl: '0 1', hint: 'Tại x̄: s√h với h = 1/n.', wrongs: [['no-sqrt', before / k, `Chia cho ${k}`, `Dữ liệu tăng ${k} lần thì sai số chỉ giảm √${k} = ${Math.sqrt(k)} lần.`], ['shrink-pi', before, 'Giữ nguyên giá trị cũ', 'n tăng làm h giảm.'], ['mean-vs-individual', oneAfter, 'Tính cho một phòng', 'Câu này hỏi giá trung bình.']],
            explain: { given: `s = ${s}, n mới = ${n * k}, h = 1/${n * k}.`, region: 'Thanh thứ hai ngắn hơn hẳn thanh thứ nhất.', rule: `Trung bình tại x̄: s/√n. ${MODEL}`, calc: `${s} / √${n * k} = ${n4(after)}`, answer: `${n4(after)} trăm nghìn đồng.`, check: `Bằng ${n4(before)} chia ${Math.sqrt(k)}.` }
          }),
          number('one', 'K', `Sai số chuẩn khi dự báo giá một phòng, n = ${n * k}?`, oneAfter, {
            unit: 'trăm nghìn đồng', tol: Math.max(0.006, s * 0.003), hl: '2 3', hint: 's√(1 + h) với h mới.', wrongs: [['shrink-pi', one / Math.sqrt(k), `Chia sai số cũ cho √${k}`, 'Chỉ phần h co lại; phần dao động riêng s² vẫn còn nguyên.'], ['mean-vs-individual', after, 'Dùng lại s√h', 'Thiếu dao động riêng của phòng.'], ['no-sqrt', s * (1 + 1 / (n * k)), 'Quên lấy căn', 'Phải lấy căn của 1 + h.']],
            explain: { given: `s = ${s}, h = 1/${n * k}.`, region: 'Thanh cuối gần như không đổi so với thanh thứ ba.', rule: 'Cá thể: s√(1 + h). Khi h nhỏ dần, giá trị dừng ở s.', calc: `${s} × √(1 + 1/${n * k}) = ${n4(oneAfter)}`, answer: `${n4(oneAfter)} trăm nghìn đồng.`, check: `Không thể xuống dưới s = ${s}.` }
          }),
          choice('limit', 'C', 'Nếu thu thêm dữ liệu mãi mãi, hai sai số chuẩn sẽ ra sao?', [
            ['Của trung bình về 0, của một phòng dừng ở s', null, 'Đúng: dao động riêng không mất đi.'],
            ['Cả hai cùng về 0', 'shrink-pi', 'Biết chính xác đường hồi quy vẫn không biết trước từng phòng lệch bao nhiêu.'],
            ['Cả hai cùng dừng ở s', 'mean-vs-individual', 'Trung bình chỉ phụ thuộc đường, mà đường ngày càng chắc.']
          ], {
            hl: '0 1 2 3', hint: 'Cho h = 0 trong hai công thức.',
            explain: { given: 'Khi n rất lớn, h tiến về 0.', region: 'So tốc độ co của hai cặp thanh.', rule: 's√h → 0. s√(1 + h) → s.', argue: 'Dữ liệu giúp vẽ đúng đường, không làm các phòng giống nhau hơn.', counter: 'Muốn giảm s phải thêm biến giải thích hoặc đo chính xác hơn, không phải chỉ thêm quan sát.', answer: 'Trung bình về 0, cá thể dừng ở s.', meaning: 'Đừng hứa dự báo từng phòng sẽ thật chính xác chỉ vì có dữ liệu lớn.', check: `Thử n = 1 000 000: s√(1 + h) ≈ ${s}.` }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S3-a', level: 'S3', transfer: true, context: 'cam kết sửa xe', structure: 'promise-one', skills: ['mean-vs-individual', 'guarantee', 'no-t'],
    sample: { fit: 60, s: 8, h: 0.2, n: 15, gap: 5 },
    draw: drawFrom({ fit: span(40, 120, 5), s: [4, 5, 6, 8, 10], h: [0.08, 0.1, 0.15, 0.2, 0.3], n: SIZES, gap: [3, 4, 5, 6] }),
    valid: ({ s, h, n, gap }) => { const t = T975[n]; return t * s * Math.sqrt(h) + gap < t * s * Math.sqrt(1 + h) - 2; },
    build: ({ fit, s, h, n, gap }) => {
      const t = T975[n]; const ciUp = fit + t * seOf(s, h, 'all'); const piUp = fit + t * seOf(s, h, 'one'); const promise = Math.round(ciUp + gap);
      return {
        prompt: `${DATA}Tiệm sửa xe dự báo thời gian sửa (phút) theo tuổi xe, n = ${n}. Với xe của khách: ŷ = ${fit}, s = ${s}, h = ${n4(h)}, t₀,₉₇₅(${n - 2}) = ${n4(t)}. Tiệm định treo bảng: “Xe loại này xong trong ${promise} phút, trễ được miễn phí.”`,
        fig: I([[fit - (ciUp - fit), ciUp, 'Khoảng cho trung bình', fit], [fit - (piUp - fit), piUp, 'Khoảng cho một xe', fit]], [[promise, `Hứa ${promise}`]], 'Thời gian sửa (phút)'),
        steps: [
          choice('interval', 'C', 'Lời hứa áp dụng cho từng khách. Phải kiểm tra bằng khoảng nào?', [
            ['Khoảng cho một xe mới', null, 'Đúng: mỗi khách là một trường hợp riêng.'],
            ['Khoảng cho thời gian trung bình', 'mean-vs-individual', 'Trung bình đạt không có nghĩa từng xe đạt.'],
            ['Khoảng tin cậy của độ dốc', 'wrong-target', 'Độ dốc không cho biết thời gian của xe này.']
          ], {
            hl: 'v0', hint: 'Tiệm phải bồi thường theo từng xe hay theo mức trung bình?',
            explain: { given: 'Trễ xe nào thì miễn phí xe đó.', region: 'Vạch hứa phải so với khoảng của một xe.', rule: 'Rủi ro theo từng trường hợp → dùng khoảng cá thể.', argue: 'Khách không nhận thời gian trung bình; họ nhận thời gian của xe mình.', counter: 'Nếu tiệm chỉ trả phạt theo mức trung bình cả tháng, khoảng cho trung bình mới phù hợp.', answer: 'Khoảng cho một xe mới.', check: 'Hỏi: tiền phạt tính trên cái gì?' }
          }),
          number('upper', 'K', 'Cận trên 95% cho thời gian sửa một xe?', piUp, {
            unit: 'phút', tol: Math.max(0.1, (piUp - fit) * 0.005), hl: '1 v0', hint: 'ŷ + t*·s√(1 + h).',
            wrongs: [['mean-vs-individual', ciUp, 'Dùng s√h', 'Đó là cận trên cho trung bình.'], ['no-t', fit + seOf(s, h, 'one'), 'Quên nhân t*', `Cần nhân ${n4(t)}.`], ['no-sqrt', fit + t * s * (1 + h), 'Quên lấy căn', 'Phải lấy căn của 1 + h.']],
            split: [seStep({ s, h, want: 'one', unit: 'phút', hl: '', who: 'một xe' })],
            explain: { given: `ŷ = ${fit}, s = ${s}, h = ${n4(h)}, t* = ${n4(t)}.`, region: 'Đầu phải của khoảng cho một xe nằm quá vạch hứa.', rule: `Cận trên = ŷ + t*·s√(1 + h). ${MODEL}`, calc: `${fit} + ${n4(t)} × ${s} × √${n4(1 + h)} = ${n4(piUp)}`, answer: `${n4(piUp)} phút.`, check: `Lớn hơn cận trên cho trung bình, ${n4(ciUp)}.` }
          }),
          choice('decide', 'T', `Nên xử lý lời hứa ${promise} phút thế nào?`, [
            ['Nới thời gian hứa hoặc chấp nhận trước một tỷ lệ phải bồi thường', null, 'Đúng: vạch hứa nằm trong vùng một xe bình thường vẫn có thể vượt.'],
            [`Giữ nguyên, vì ${promise} phút đã cao hơn cận trên của trung bình`, 'mean-vs-individual', 'Vượt cận của trung bình không bảo vệ từng xe.'],
            [`Hứa ${Math.ceil(piUp)} phút thì chắc chắn không bao giờ trễ`, 'guarantee', 'Khoảng 95% vẫn để lọt một số trường hợp, và mô hình có thể sai.']
          ], {
            hl: '0 1 v0', hint: 'So vạch hứa với đầu phải của khoảng cá thể.',
            explain: { given: `Hứa ${promise}, cận trên cá thể ${n4(piUp)}, cận trên trung bình ${n4(ciUp)}.`, region: 'Vạch hứa nằm giữa hai đầu phải.', rule: 'Cam kết cho từng trường hợp phải tính cả dao động riêng và chi phí khi sai.', argue: 'Phần khoảng cá thể nằm bên phải vạch là những xe có thể trễ dù mọi thứ bình thường.', counter: 'Nếu một lần miễn phí tốn rất ít mà bảng quảng cáo mang lại nhiều khách, giữ lời hứa vẫn có thể hợp lý.', answer: 'Nới thời gian, hoặc tính trước chi phí bồi thường.', meaning: 'Con số thống kê cho biết rủi ro; người quản lý chọn mức rủi ro chấp nhận.', check: 'Tính thử: bao nhiêu xe mỗi tháng có thể vượt vạch?' }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S3-b', level: 'S3', transfer: true, context: 'tăng trưởng cây trồng', structure: 'out-of-range', skills: ['extrapolate', 'leverage', 'guarantee'],
    sample: { n: 16, xbar: 20, sxx: 200, hi: 28, x0: 40 },
    draw: drawFrom({ n: SIZES, xbar: span(15, 25), sxx: [120, 160, 200, 240, 300], hi: span(26, 32), x0: span(36, 50, 2) }),
    // Miền quan sát đối xứng quanh x̄ thì Sxx không thể nhỏ hơn 2·(hi − x̄)², nếu không dữ liệu không tồn tại.
    valid: ({ n, xbar, sxx, hi, x0 }) => { const r = hi - xbar; return r >= 5 && 2 * r * r <= sxx && sxx <= n * r * r && x0 > hi + 6 && apart([1 / n, (x0 - xbar) ** 2 / sxx, hOf({ n, xbar, sxx, x0 }), 1 / n + (x0 - xbar) / sxx], 0.02); },
    build: ({ n, xbar, sxx, hi, x0 }) => {
      const p = { n, xbar, sxx, x0 }; const h = hOf(p); const lo = 2 * xbar - hi; const edge = hOf({ ...p, x0: hi });
      return {
        prompt: `${DATA}Vườn thực nghiệm đo chiều cao cây theo lượng phân bón (g), n = ${n}, các mức bón từ ${lo} g đến ${hi} g, x̄ = ${xbar}, Sxx = ${sxx}. Có người muốn dùng mô hình để dự báo tại ${x0} g.`,
        fig: I([[lo, hi, 'Miền đã quan sát', xbar]], [[x0, `x₀ = ${x0}`]], 'Lượng phân bón (g)'), start: '0 v0',
        steps: [
          choice('inside', 'T', `Mức ${x0} g nằm ở đâu so với dữ liệu?`, [
            ['Ngoài miền đã quan sát', null, `Đúng: dữ liệu dừng ở ${hi} g.`],
            ['Trong miền, vì hồi quy cho giá trị ở mọi x', 'extrapolate', 'Công thức tính được không có nghĩa là có dữ liệu chứng minh.'],
            ['Đúng ở x̄', 'leverage', `x̄ = ${xbar} g.`]
          ], {
            hl: '0 v0', hint: 'So x₀ với mức bón nhỏ nhất và lớn nhất.',
            explain: { given: `Miền: ${lo} đến ${hi} g. x₀ = ${x0} g.`, region: 'Vạch x₀ đứng ngoài đoạn dữ liệu.', rule: 'Mô hình chỉ được kiểm chứng trong miền có dữ liệu.', argue: `Không có cây nào được bón quá ${hi} g.`, counter: `Tại ${hi - 1} g thì vẫn nằm trong miền và dự báo được.`, answer: 'Ngoài miền đã quan sát.', check: 'Luôn ghi miền x cạnh phương trình hồi quy.' }
          }),
          hStep(p, 'v0 0'),
          choice('trust', 'T', `h lớn (${n4(h)}, so với ${n4(edge)} ở mép miền). Khoảng dự báo rộng hơn có đủ bảo vệ không?`, [
            ['Không. h chỉ tính nhiễu khi quan hệ vẫn tuyến tính, không tính khả năng đường cong đổi dạng', null, 'Đúng: khoảng rộng không sửa được mô hình sai.'],
            ['Có. Khoảng đã rộng thêm nên dự báo ngoài miền là an toàn', 'extrapolate', 'Khoảng rộng dựa trên giả định đường thẳng vẫn đúng ở đó.'],
            ['Có, với điều kiện dùng mức tin cậy 99%', 'guarantee', 'Tăng mức tin cậy không tạo thêm dữ liệu ở vùng mới.']
          ], {
            hl: '0 v0', hint: 'h được suy ra từ giả định nào?',
            explain: { given: `h tại x₀ là ${n4(h)}.`, region: 'Khoảng trống giữa đoạn dữ liệu và vạch x₀ không có điểm nào.', rule: 'Công thức khoảng có điều kiện: quan hệ tuyến tính đúng tại x₀.', argue: 'Bón quá nhiều có thể làm cháy rễ. Đường thẳng không biết điều đó.', counter: 'Nếu có nghiên cứu khác chứng minh quan hệ vẫn thẳng tới mức này, ngoại suy mới có cơ sở.', answer: 'Không đủ bảo vệ.', meaning: 'Muốn biết, phải thử nghiệm thêm ở gần mức đó.', check: 'Hỏi: giả định nào sẽ sai trước tiên ở vùng mới?' }
          })
        ]
      };
    }
  },
  {
    id: '8.6-S3-c', level: 'S3', transfer: true, context: 'đầu tư giảm sai số', structure: 'variance-share', skills: ['shrink-pi', 'add-sd', 'mean-vs-individual'],
    sample: { s: 5, h: 0.25, cut: 0.5 },
    draw: drawFrom({ s: [2, 3, 4, 5, 6, 8], h: [0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4], cut: [0.4, 0.5, 0.6, 0.8] }),
    valid: ({ s, h, cut }) => apart([1 / (1 + h), h / (1 + h), h, 1 / (1 + Math.sqrt(h))], 0.02) && Math.abs(s * Math.sqrt(1 + h) - s) > 0.05 && cut * s * Math.sqrt(1 + h) < s - 0.05,
    build: ({ s, h, cut }) => {
      const share = 1 / (1 + h); const now = seOf(s, h, 'one'); const better = cut * now;
      return {
        prompt: `${DATA}Ứng dụng dự báo số bước đi của từng người mỗi ngày (nghìn bước) có s = ${s}, h = ${n4(h)}. Nhóm có tiền cho một trong hai việc: thu thêm rất nhiều người dùng, hoặc đo thêm biến mới (giờ làm, thời tiết) để giảm s còn ${pc(cut, 0)}.`,
        fig: B([['Phương sai của đường s²h', s * s * h, true], ['Dao động riêng s²', s * s, true], ['Sai số chuẩn hiện tại', now, true], ['Khi có vô hạn người dùng', s, true], ['Khi giảm được s', better, true]]),
        steps: [
          number('share', 'K', 'Dao động riêng chiếm bao nhiêu phần trăm phương sai dự báo cho một người?', share, {
            pct: true, tol: 0.004, hl: '0 1', hint: 'Phần s² chia cho tổng s² + s²h.', wrongs: [['mean-vs-individual', h / (1 + h), 'Tính phần của đường', 'Đó là phần s²h.'], ['add-sd', 1 / (1 + Math.sqrt(h)), 'So độ lệch chuẩn thay vì phương sai', 'Chỉ phương sai mới cộng được và chia phần được.'], ['no-sqrt', h, 'Lấy luôn h', 'h là tỷ số giữa hai phần, chưa phải phần trên tổng.']],
            explain: { given: `s² = ${n4(s * s)}, s²h = ${n4(s * s * h)}.`, region: 'Hai thanh đầu ghép thành toàn bộ phương sai.', rule: `Phần của dao động riêng = s² / (s² + s²h) = 1/(1 + h). ${MODEL}`, calc: `1 / ${n4(1 + h)} = ${pc(share)}`, answer: `${pc(share)}.`, check: 'Hai phần phải cộng thành 100%.' }
          }),
          number('floor', 'C', 'Nếu thu vô hạn người dùng, sai số chuẩn cho một người giảm tới mức nào?', s, {
            unit: 'nghìn bước', tol: 0.02, hl: '2 3', hint: 'Cho h về 0.', wrongs: [['shrink-pi', 0, 'Về 0', 'Dao động riêng của từng người vẫn còn.'], ['shrink-pi', now, 'Không đổi chút nào', 'Phần h mất đi nên có giảm nhẹ.'], ['no-sqrt', s * s, 'Lấy s²', 'Đó là phương sai.']],
            explain: { given: `Hiện tại s√(1 + h) = ${n4(now)}.`, region: 'Thanh thứ tư chỉ ngắn hơn thanh thứ ba một chút.', rule: 'n lớn chỉ xóa phần h.', calc: `${s} × √(1 + 0) = ${s}`, answer: `${s} nghìn bước.`, check: `Từ ${n4(now)} xuống ${s}: đó là mức tốt nhất có thể.` }
          }),
          choice('invest', 'T', 'Mục tiêu là dự báo từng người chính xác hơn. Nên chọn việc nào?', [
            ['Đo thêm biến mới để giảm s', null, 'Đúng: đánh vào phần lớn nhất của phương sai.'],
            ['Thu thật nhiều người dùng, vì dữ liệu lớn luôn thắng', 'shrink-pi', `Không thể xuống dưới ${s} nghìn bước.`],
            ['Hai việc như nhau, vì đều làm khoảng hẹp lại', 'mean-vs-individual', 'Với dự báo cá thể, hai việc tác động lên hai phần có cỡ rất khác nhau.']
          ], {
            hl: '2 3 4', hint: 'So hai mức cuối cùng đạt được.',
            explain: { given: `Thêm người dùng: tốt nhất là ${s}. Giảm s còn ${pc(cut, 0)}: ${n4(better)}.`, region: 'So hai thanh cuối.', rule: 'Đầu tư vào nguồn dao động chiếm phần lớn nhất.', argue: `Dao động riêng chiếm ${pc(share)} phương sai, nên giảm nó có lợi hơn.`, counter: 'Nếu mục tiêu là dự báo mức trung bình của cả cộng đồng, thu thêm người dùng lại là lựa chọn tốt.', answer: 'Đo thêm biến mới.', meaning: 'Hỏi mục tiêu trước, rồi mới hỏi cần dữ liệu gì.', check: `${n4(better)} < ${s}.` }
          })
        ]
      };
    }
  },
  {
    id: '8.6-F-a', level: 'F', context: 'cộng hai nguồn dao động', structure: 'base-add-variance', skills: ['mean-vs-individual', 'add-sd', 'no-sqrt'],
    sample: { a: 3, b: 4 }, draw: drawFrom({ a: span(2, 12), b: span(2, 12) }), valid: ({ a, b }) => a !== b && a + b > 6,
    build: ({ a, b }) => ({
      prompt: `${DATA}Một phép đo chịu hai nguồn dao động độc lập, độ lệch chuẩn là ${a} và ${b}.`,
      fig: B([['Phương sai nguồn 1', a * a, true], ['Phương sai nguồn 2', b * b, true], ['Tổng phương sai', a * a + b * b, true]]),
      steps: [
        number('var', 'K', 'Tổng phương sai là bao nhiêu?', a * a + b * b, { tol: 0.01, hl: '0 1 2', hint: 'Bình phương từng độ lệch chuẩn rồi cộng.', wrongs: [['add-sd', (a + b) ** 2, 'Cộng trước rồi bình phương', 'Chỉ phương sai của các nguồn độc lập mới cộng được.'], ['no-sqrt', a + b, 'Cộng thẳng hai độ lệch chuẩn', 'Phải bình phương trước.']], explain: { given: `Độ lệch chuẩn ${a} và ${b}.`, region: 'Hai thanh đầu cộng lại thành thanh cuối.', rule: 'Hai nguồn độc lập: cộng phương sai.', calc: `${a}² + ${b}² = ${a * a + b * b}`, answer: `${a * a + b * b}.`, check: 'Lớn hơn từng phần.' } }),
        number('sd', 'K', 'Độ lệch chuẩn chung?', Math.sqrt(a * a + b * b), { tol: 0.02, hl: '2', hint: 'Lấy căn của tổng phương sai.', wrongs: [['add-sd', a + b, 'Cộng thẳng', 'Độ lệch chuẩn không cộng thẳng được.'], ['no-sqrt', a * a + b * b, 'Quên lấy căn', 'Đó là phương sai.']], explain: { given: `Tổng phương sai ${a * a + b * b}.`, region: 'Lấy căn của thanh cuối.', rule: 'Độ lệch chuẩn = căn của phương sai.', calc: `√${a * a + b * b} = ${n4(Math.sqrt(a * a + b * b))}`, answer: n4(Math.sqrt(a * a + b * b)), meaning: 'Khoảng cho cá thể cũng cộng hai phương sai như vậy: s²h và s².', check: `Nằm giữa ${Math.max(a, b)} và ${a + b}.` } })
      ]
    })
  },
  {
    id: '8.6-F-b', level: 'F', context: 'một người và cả nhóm', structure: 'base-one-vs-mean', skills: ['mean-vs-individual', 'shrink-pi', 'wrong-target', 'guarantee'],
    sample: { sd: 10, n: 25 }, draw: drawFrom({ sd: span(4, 20, 2), n: [4, 9, 16, 25, 36, 49, 64, 100] }), valid: ({ sd, n }) => apart([sd, sd / Math.sqrt(n), sd / n], 0.05),
    build: ({ sd, n }) => ({
      prompt: `${DATA}Cân nặng các bạn trong trường có độ lệch chuẩn ${sd} kg. Lấy ngẫu nhiên ${n} bạn.`,
      fig: B([['Một bạn (kg)', sd], [`Trung bình ${n} bạn (kg)`, sd / Math.sqrt(n), true]]),
      steps: [
        number('mean', 'K', `Trung bình của ${n} bạn dao động với độ lệch chuẩn bao nhiêu?`, sd / Math.sqrt(n), { unit: 'kg', tol: 0.02, hl: '0 1', hint: 'Chia cho √n.', wrongs: [['no-sqrt', sd / n, 'Chia cho n', 'Phải chia cho căn của n.'], ['mean-vs-individual', sd, 'Giữ như một bạn', 'Khi lấy trung bình, các bạn nặng và nhẹ bù cho nhau.']], explain: { given: `σ = ${sd}, n = ${n}.`, region: 'Thanh dưới ngắn hơn nhiều.', rule: 'Độ lệch chuẩn của trung bình = σ/√n.', calc: `${sd} / √${n} = ${n4(sd / Math.sqrt(n))}`, answer: `${n4(sd / Math.sqrt(n))} kg.`, check: 'Luôn nhỏ hơn của một bạn.' } }),
        choice('one', 'C', 'Đo thêm nhiều bạn nữa thì cân nặng của từng bạn có bớt dao động không?', [['Không, chỉ trung bình bớt dao động', null, 'Đúng: mỗi người vẫn như cũ.'], ['Có, cả hai cùng bớt', 'shrink-pi', 'Đo nhiều hơn không làm mọi người giống nhau hơn.'], ['Có, chỉ từng bạn bớt dao động', 'mean-vs-individual', 'Ngược lại mới đúng.']], { hl: '0', hint: 'Việc đo có làm ai thay đổi cân nặng không?', explain: { given: 'Chỉ số bạn được đo thay đổi.', region: 'Thanh trên không phụ thuộc n.', rule: 'Thêm dữ liệu làm trung bình chắc hơn, không đổi dao động cá thể.', argue: 'Cân nặng của mỗi bạn có từ trước khi đo.', counter: 'Nếu chia trường thành các lớp tuổi rồi mới xét, dao động trong từng lớp có thể nhỏ hơn.', answer: 'Không, chỉ trung bình bớt dao động.', meaning: 'Đây là lý do khoảng cá thể không co về 0.', check: 'Cho n rất lớn: trung bình về 0, cá thể đứng yên.' } })
      ]
    })
  },
  {
    id: '8.6-F-c', level: 'F', context: 'khoảng cách tới tâm', structure: 'base-distance', skills: ['leverage', 'extrapolate', 'no-t', 'half-width', 'unsure'],
    sample: { xbar: 10, x0: 14, sxx: 64 }, draw: drawFrom({ xbar: span(5, 20), x0: span(2, 28), sxx: [32, 50, 64, 80, 100, 128] }), valid: ({ xbar, x0, sxx }) => Math.abs(x0 - xbar) >= 2 && (x0 - xbar) ** 2 < sxx,
    build: ({ xbar, x0, sxx }) => { const d = x0 - xbar; return {
      prompt: `${DATA}Các giá trị x có trung bình ${xbar} và Sxx = ${sxx}. Xét điểm x₀ = ${x0}.`,
      fig: I([[Math.min(xbar, x0), Math.max(xbar, x0), 'Khoảng cách tới tâm']], [[xbar, 'x̄'], [x0, 'x₀']], 'Trục x'), start: '0 v0 v1',
      steps: [
        number('d2', 'K', 'Bình phương khoảng cách (x₀ − x̄)² là bao nhiêu?', d * d, { tol: 0.01, hl: '0', hint: 'Trừ rồi bình phương.', wrongs: [['leverage', Math.abs(d), 'Quên bình phương', 'Công thức cần bình phương khoảng cách.'], ['leverage', d, 'Quên bình phương', 'Công thức cần bình phương khoảng cách.']], explain: { given: `x₀ = ${x0}, x̄ = ${xbar}.`, region: 'Đoạn nối hai vạch.', rule: 'Bình phương để hai phía xa như nhau đều được tính như nhau.', calc: `(${x0} − ${xbar})² = ${d * d}`, answer: `${d * d}.`, check: 'Không bao giờ âm.' } }),
        number('part', 'K', 'Chia cho Sxx được bao nhiêu?', d * d / sxx, { tol: 0.0015, hl: '0', hint: 'Lấy kết quả vừa rồi chia Sxx.', wrongs: [['leverage', Math.abs(d) / sxx, 'Dùng khoảng cách chưa bình phương', 'Phải dùng bình phương.'], ['leverage', sxx / (d * d), 'Chia ngược', 'Sxx nằm ở mẫu số.']], explain: { given: `(x₀ − x̄)² = ${d * d}, Sxx = ${sxx}.`, region: 'Càng xa x̄, phần này càng lớn.', rule: 'Phần khoảng cách trong h là (x₀ − x̄)²/Sxx.', calc: `${d * d} / ${sxx} = ${n4(d * d / sxx)}`, answer: n4(d * d / sxx), meaning: 'Dự báo xa trung tâm dữ liệu thì kém chắc hơn.', check: 'Tại x₀ = x̄ phần này bằng 0.' } })
      ]
    }; }
  }
];

export default templates;

const PAIR = I([[47, 53, 'Cho trung bình', 50], [38, 62, 'Cho một cá thể', 50]], [[50, 'ŷ']], 'Hai khoảng tại cùng một x');
export const contrasts = {
  'mean-vs-individual': {
    title: 'Hai khoảng tại cùng một x',
    cases: [
      { name: 'Hỏi về trung bình', fig: PAIR, hl: '0', text: 'Chỉ tính độ bất định của đường: s√h. Khoảng hẹp.' },
      { name: 'Hỏi về một cá thể', fig: PAIR, hl: '1', text: 'Thêm dao động riêng: s√(1 + h). Khoảng rộng hơn, cùng tâm.' }
    ],
    ask: 'Sau này sẽ so dự báo với một giá trị trung bình hay với một trường hợp?'
  },
  'no-sqrt': {
    title: 'Phương sai và độ lệch chuẩn',
    cases: [
      { name: 'Phương sai', fig: B([['s² = 9', 9], ['s²(1 + h) = 9 × 1,44', 12.96]]), hl: '0 1', text: 'Phương sai cộng và nhân thẳng: 9 × 1,44 = 12,96.' },
      { name: 'Độ lệch chuẩn', fig: B([['s = 3', 3], ['3 × √1,44', 3.6]]), hl: '0 1', text: 'Độ lệch chuẩn nhân với căn: 3 × 1,2 = 3,6.' }
    ],
    ask: 'Con số bạn đang có là phương sai (đơn vị bình phương) hay độ lệch chuẩn?'
  },
  'add-sd': {
    title: 'Cộng đúng và cộng sai',
    cases: [
      { name: 'Cộng độ lệch chuẩn', fig: B([['5', 5], ['12', 12], ['Cộng thẳng', 17]]), hl: '2', text: '5 + 12 = 17: quá lớn, vì hai nguồn hiếm khi cùng lệch một phía.' },
      { name: 'Cộng phương sai', fig: B([['25', 25], ['144', 144], ['Tổng 169', 169]]), hl: '2', text: '25 + 144 = 169, lấy căn được 13.' }
    ],
    ask: 'Hai nguồn có độc lập không? Nếu có, bình phương rồi mới cộng.'
  },
  leverage: {
    title: 'Gần tâm và xa tâm',
    cases: [
      { name: 'x₀ trùng x̄', fig: F([['1/n', '0,05'], ['Khoảng cách', '0'], ['h', '0,05']]), hl: '2', text: 'Chỉ còn 1/n: đường chắc nhất ở tâm.' },
      { name: 'x₀ cách x̄', fig: F([['1/n', '0,05'], ['Khoảng cách', '0,30'], ['h', '0,35']]), hl: '1 2', text: 'Phần khoảng cách có thể lớn hơn 1/n nhiều lần.' }
    ],
    ask: 'x₀ có trùng x̄ không? Nếu không, còn thiếu phần nào?'
  },
  'shrink-pi': {
    title: 'Thêm dữ liệu làm gì co lại',
    cases: [
      { name: 'Trung bình', fig: B([['n = 10', 1.58], ['n = 1000', 0.16]]), hl: '0 1', text: 'Với s = 5: từ 1,58 xuống 0,16, tiến về 0.' },
      { name: 'Cá thể', fig: B([['n = 10', 5.24], ['n = 1000', 5]]), hl: '0 1', text: 'Từ 5,24 xuống 5,00 rồi dừng: dao động riêng vẫn còn.' }
    ],
    ask: 'Thêm dữ liệu có làm từng cá thể giống nhau hơn không?'
  },
  'no-t': {
    title: 'Sai số chuẩn và nửa độ rộng',
    cases: [
      { name: 'Một lần sai số chuẩn', fig: I([[46, 54, 'ŷ ± SE', 50]], [[50, 'ŷ']], 'SE = 4'), hl: '0', text: '50 ± 4 chưa phải khoảng 95%.' },
      { name: 'Nhân t*', fig: I([[41.6, 58.4, 'ŷ ± t*·SE', 50]], [[50, 'ŷ']], 't* = 2,101'), hl: '0', text: '2,101 × 4 = 8,4, nên khoảng 95% là 50 ± 8,4.' }
    ],
    ask: 'Mức tin cậy nằm ở con số nào trong công thức?'
  },
  extrapolate: {
    title: 'Trong miền và ngoài miền',
    cases: [
      { name: 'Trong miền', fig: I([[2, 9, 'Miền dữ liệu', 5]], [[7, 'x₀']], 'x'), hl: '0 v0', text: 'Có điểm dữ liệu quanh x₀ để kiểm tra đường thẳng.' },
      { name: 'Ngoài miền', fig: I([[2, 9, 'Miền dữ liệu', 5]], [[16, 'x₀']], 'x'), hl: 'v0', text: 'Không có điểm nào gần x₀. Đường có thể đã đổi hướng.' }
    ],
    ask: 'Quanh x₀ có dữ liệu thật không?'
  }
};
contrasts['wrong-target'] = contrasts['mean-vs-individual'];
contrasts['half-width'] = contrasts['no-t'];
contrasts.guarantee = contrasts.extrapolate;
contrasts.default = contrasts['mean-vs-individual'];
