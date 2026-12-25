/** Visual Lens — Chương 2 (5 bài). `lab` và view(r, p, shown): xem chú thích ở ch01.js. */
import { range, select } from './core.js';
import { num, pct, note, table, bars, cells, plot } from './svg.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const guard = (ok, message) => { if (!ok) throw new RangeError(message); };
const n4 = (v) => num(v, 4);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const move = (from, to) => (same(from, to) ? `giữ nguyên ${n4(to)}` : `${n4(from)} → ${n4(to)}`);

const bayes = {
  id: 'ch02-bayes',
  title: 'Bộ lọc bắt 90% spam — cảnh báo có đáng tin?',
  intro: '10.000 email kỳ vọng. Đổi tỷ lệ spam (tỷ lệ nền), độ nhạy và tỷ lệ báo nhầm; xem ai đứng trong nhóm bị gắn cờ.',
  controls: [
    range('prev', 'Tỷ lệ spam (%)', 0, 50, 1, 10),
    range('tpr', 'Bắt đúng spam — TPR (%)', 0, 100, 1, 90),
    range('fpr', 'Báo nhầm thư thường — FPR (%)', 0, 50, 1, 5)
  ],
  model: ({ prev, tpr, fpr, population = 10000 }) => {
    const spam = (population * prev) / 100; const ham = population - spam;
    const tp = (spam * tpr) / 100; const fp = (ham * fpr) / 100;
    const flagged = tp + fp;
    return { spam, ham, tp, fp, fn: spam - tp, tn: ham - fp, flagged, population, precision: flagged > 0 ? tp / flagged : null, accuracy: (tp + ham - fp) / population };
  },
  view: (r, p, shown) => {
    const curve = (x) => { const d = x * p.tpr + (1 - x) * p.fpr; return d > 0 ? (x * p.tpr) / d : 0; };
    const cell = (v) => (shown ? num(v, 1) : '?');
    const grid = table(['', 'Bị gắn cờ', 'Không gắn cờ', 'Tổng'], [['Spam', cell(r.tp), cell(r.fn), num(r.spam, 0)], ['Thường', cell(r.fp), cell(r.tn), num(r.ham, 0)], ['Tổng', cell(r.flagged), cell(r.population - r.flagged), num(r.population, 0)]],
      '10.000 email', (i, j) => (!shown || !j ? '' : j === 1 ? 'hot' : 'cool'));
    if (!shown) return grid;
    return `${cells([
      { count: Math.round(r.tp / 100), cls: 'a', mark: '●', label: 'spam bị gắn cờ (TP)' },
      { count: Math.round(r.fp / 100), cls: 'b', mark: '!', label: 'thư thường bị gắn cờ (FP)' },
      { count: Math.round(r.fn / 100), cls: 'c', mark: 'S', label: 'spam lọt (FN)', dim: true },
      { count: 100 - Math.round(r.tp / 100) - Math.round(r.fn / 100) - Math.round(r.fp / 100), cls: 'd', mark: '·', label: 'thư thường qua đúng (TN)', dim: true }
    ], { cols: 20, unit: 'ô (×100 email, đã làm tròn để vẽ)' })}
      ${grid}
      ${plot({ x: [0, 0.5], y: [0, 1], curves: [{ f: curve, name: 'precision với TPR, FPR này' }], points: r.precision === null ? [] : [{ x: p.prev / 100, y: r.precision, cls: 'c', name: 'đang xem' }], xlabel: 'tỷ lệ spam', ylabel: 'precision', label: 'Precision theo tỷ lệ nền' })}
      ${note(`Precision = ${num(r.precision, 4)} · Accuracy = ${pct(r.accuracy, 2)}. Accuracy cao không có nghĩa cảnh báo đáng tin.`)}`;
  },
  fields: [
    { key: 'tp', type: 'count', label: 'Số spam bị gắn cờ (TP)', placeholder: 'Nhập số nguyên', max: (r) => r.population, unit: () => 'email', answer: (r) => r.tp, near: (r) => [[r.spam, 'Đây là toàn bộ spam. Bộ lọc chỉ bắt được một phần theo TPR.'], [r.fn, 'Đây là spam lọt qua, phần bù của số cần tìm.']] },
    { key: 'fp', type: 'count', label: 'Số thư thường bị gắn cờ (FP)', placeholder: 'Nhập số nguyên', max: (r) => r.population, unit: () => 'email', answer: (r) => r.fp, near: (r, p) => [[r.population * p.fpr / 100, 'FPR được nhân với cả 10.000 email. Tỷ lệ này chỉ áp dụng cho thư thường.'], [r.spam * p.fpr / 100, 'FPR được nhân với spam. Tỷ lệ này áp dụng cho thư thường.']] },
    { key: 'precision', label: 'P(spam | bị gắn cờ) (gõ “không xác định” nếu không ai bị gắn cờ)', placeholder: 'Ví dụ 0,25 hoặc không xác định', answer: (r) => r.precision,
      near: (r, p) => [[p.tpr / 100, 'Đây là TPR, tức P(gắn cờ | spam): chiều ngược lại.'], [r.tp / r.population, 'Mẫu số phải là số email bị gắn cờ, không phải cả 10.000.'], [r.accuracy, 'Đây là accuracy, tính trên mọi email.']] }
  ],
  explain: (r) => (r.precision === null ? 'Không email nào bị gắn cờ: mẫu số bằng 0.' : `Precision = TP/(TP+FP) = ${num(r.tp, 1)}/${num(r.flagged, 1)} = ${num(r.precision, 4)}.`),
  observe: 'Giảm tỷ lệ spam mà giữ TPR, FPR: điều gì xảy ra với precision? Vì sao?',
  lab: {
    good: (r, p) => p.prev > 0 && p.tpr >= 50 && p.tpr < 100 && p.fpr > 0 && p.fpr < 30 && Math.abs(r.precision - p.tpr / 100) > 0.02,
    task: (r, p) => `10.000 email, ${p.prev}% là spam. TPR ${p.tpr}%, FPR ${p.fpr}%.`,
    track: (r) => [['TP: spam bị gắn cờ', num(r.tp, 1)], ['FP: thường bị gắn cờ', num(r.fp, 1)], ['Mẫu số: tổng bị gắn cờ', num(r.flagged, 1)], ['Precision', n4(r.precision)], ['Accuracy', pct(r.accuracy, 2)]],
    say: (r, p, before, key) => {
      const line = r.precision === null ? 'Không email nào bị gắn cờ: 0/0 nên precision không xác định.' : `Trong ${num(r.flagged, 1)} email bị gắn cờ có ${num(r.tp, 1)} spam: precision ${pct(r.precision, 2)}.`;
      if (!before) return { did: line, why: 'Các ô sáng là nhóm bị gắn cờ, tức mẫu số.', mean: '' };
      if (key === 'prev') return { did: `Tỷ lệ nền ${before.p.prev}% → ${p.prev}%. ${line}`, why: `TP ${move(before.r.tp, r.tp)}, FP ${move(before.r.fp, r.fp)}. TPR và FPR giữ nguyên, chỉ số người trong hai nhóm đổi.`, mean: 'Cùng một bộ lọc, đem sang nơi ít spam hơn thì cảnh báo kém tin hơn.' };
      if (key === 'tpr') return { did: `TPR ${before.p.tpr}% → ${p.tpr}%. ${line}`, why: `Chỉ TP đổi (${move(before.r.tp, r.tp)}); FP ${move(before.r.fp, r.fp)}.`, mean: 'TPR chỉ nói về spam, không nói gì về thư thường.' };
      return { did: `FPR ${before.p.fpr}% → ${p.fpr}%. ${line}`, why: `Chỉ FP đổi (${move(before.r.fp, r.fp)}); TP ${move(before.r.tp, r.tp)}.`, mean: 'Thư thường đông nên một phần trăm FPR cũng thành nhiều cảnh báo nhầm.' };
    },
    solve: (r, p) => [`Tách theo tỷ lệ nền: ${num(r.spam, 0)} spam, ${num(r.ham, 0)} thư thường.`, `TP = ${p.tpr}% của ${num(r.spam, 0)} = ${num(r.tp, 1)}. FP = ${p.fpr}% của ${num(r.ham, 0)} = ${num(r.fp, 1)}.`, r.precision === null ? 'Không ai bị gắn cờ nên precision không xác định.' : `Đã biết bị gắn cờ thì chia cho ${num(r.tp, 1)} + ${num(r.fp, 1)} = ${num(r.flagged, 1)}: precision = ${n4(r.precision)}.`, `Tự kiểm: precision khác TPR = ${n4(p.tpr / 100)} vì hai mẫu số khác nhau.`]
  }
};

const discrete = {
  id: 'ch02-discrete',
  title: 'Số mô-đun lỗi: từ kết quả sang biến ngẫu nhiên',
  intro: 'Hai mô-đun lỗi độc lập (giả thiết). X = số mô-đun lỗi. Nhiều kết quả khác nhau cho cùng một giá trị X.',
  controls: [
    range('p1', 'P(mô-đun 1 lỗi)', 0, 1, 0.05, 0.5),
    range('p2', 'P(mô-đun 2 lỗi)', 0, 1, 0.05, 0.5),
    range('t', 'Mốc t', -0.5, 2.5, 0.5, 1)
  ],
  model: ({ p1, p2, t }) => {
    const pmf = [(1 - p1) * (1 - p2), p1 * (1 - p2) + (1 - p1) * p2, p1 * p2];
    const below = (test) => sum(pmf.filter((_, x) => test(x)));
    return { pmf, cdfAt: below((x) => x <= t), strict: below((x) => x < t), outcomes: [['00', 0, (1 - p1) * (1 - p2)], ['10', 1, p1 * (1 - p2)], ['01', 1, (1 - p1) * p2], ['11', 2, p1 * p2]] };
  },
  view: (r, { t }, shown) => `${table(['Kết quả (mô-đun 1, 2)', 'X', 'Xác suất'], r.outcomes.map(([o, x, p]) => [o, x, num(p, 4)]), '1 = lỗi, 0 = chạy tốt', (i) => (!shown ? '' : r.outcomes[i][1] <= t ? 'hot' : 'cool'))}
    ${shown ? `${bars(r.pmf.map((p, x) => ({ label: `X=${x}`, value: p, cls: x <= t ? 'a' : 'd', dim: x > t, text: num(p, 4) })), { label: 'PMF', max: 1 })}
    ${plot({ x: [-0.5, 2.5], y: [0, 1.05], curves: [{ f: (v) => sum(r.pmf.filter((_, x) => x <= v)), name: 'F(t)' }], points: [...r.pmf.map((_, x) => ({ x, y: sum(r.pmf.slice(0, x + 1)) })), { x: t, y: r.cdfAt, cls: 'c', r: 8, name: `F(${num(t)}) = ${n4(r.cdfAt)}` }], segments: [{ x1: t, y1: 0, x2: t, y2: 1.05, cls: 'c', name: `mốc t = ${num(t)}` }], xlabel: 't', ylabel: 'F(t)', label: `CDF bậc thang, mốc t = ${num(t)}` })}` : ''}`,
  fields: [
    { key: 'F', label: 'F(t) = P(X ≤ t) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.cdfAt, near: (r, { t }) => [[r.pmf[t] ?? NaN, `Đây là P(X = ${num(t)}), chỉ một cột. F(t) cộng mọi cột từ trái tới t.`], [r.strict, 'Đây là P(X < t); F(t) còn gồm cả cột tại t.'], [1 - r.cdfAt, 'Đây là P(X > t), phần còn lại.']] },
    { key: 'S', label: 'P(X < t) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.strict, near: (r) => [[r.cdfAt, 'Đây là P(X ≤ t). Dấu < không lấy cột tại t.']] }
  ],
  explain: (r, { t }) => `F(${num(t)}) = ${num(r.cdfAt, 4)}, P(X < ${num(t)}) = ${num(r.strict, 4)}. Hai số chỉ khác nhau khi t trùng một giá trị của X.`,
  observe: 'Khi nào P(X ≤ t) khác P(X < t)? Vì sao CDF đi ngang giữa hai giá trị?',
  lab: {
    good: (r, { t, p1, p2 }) => t >= 0 && t <= 2 && p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1,
    task: (r, p) => `P(mô-đun 1 lỗi) = ${num(p.p1)}, P(mô-đun 2 lỗi) = ${num(p.p2)}, độc lập. Mốc t = ${num(p.t)}.`,
    track: (r, { t }) => [['F(t) = P(X ≤ t)', n4(r.cdfAt)], ['P(X < t)', n4(r.strict)], ['Bậc nhảy tại t', n4(r.cdfAt - r.strict)], ...r.pmf.map((v, x) => [`P(X = ${x})`, n4(v)]), ['Tổng PMF', n4(sum(r.pmf))], ['P(X > t)', n4(1 - r.cdfAt)]],
    say: (r, p, before, key) => {
      const jump = r.pmf[p.t];
      if (!before) return { did: `F(${num(p.t)}) = ${n4(r.cdfAt)}.`, why: 'Cộng mọi cột PMF có giá trị không vượt mốc t.', mean: '' };
      if (key === 't') {
        const [lo, hi] = [Math.min(before.p.t, p.t), Math.max(before.p.t, p.t)];
        const crossed = r.pmf.map((v, x) => [x, v]).filter(([x]) => x > lo && x <= hi);
        return { did: `Mốc ${num(before.p.t)} → ${num(p.t)}: F ${move(before.r.cdfAt, r.cdfAt)}.`, why: crossed.length ? `Mốc đã qua ${crossed.map(([x, v]) => `x = ${x} có P(X = ${x}) = ${n4(v)}`).join('; ')}. F ${p.t > before.p.t ? 'tăng' : 'giảm'} đúng ${n4(sum(crossed.map(([, v]) => v)))}.` : 'Giữa hai mốc không có giá trị nào của X, nên F đi ngang. Hình không đổi là đúng.', mean: jump === undefined ? `Tại ${num(p.t)} không có khối lượng nên P(X ≤ t) = P(X < t).` : `Tại ${num(p.t)}, P(X ≤ t) lớn hơn P(X < t) đúng ${n4(jump)}.` };
      }
      return { did: `P(mô-đun ${key.slice(1)} lỗi) ${num(before.p[key])} → ${num(p[key])}: PMF thành ${r.pmf.map(n4).join('; ')}.`, why: 'Hai kết quả 10 và 01 cùng cho X = 1 nên được gộp vào một cột.', mean: `Tổng ba cột vẫn bằng ${n4(sum(r.pmf))}; F(${num(p.t)}) ${move(before.r.cdfAt, r.cdfAt)}.` };
    },
    solve: (r, { t }) => [`Gộp kết quả theo X: P(0) = ${n4(r.pmf[0])}, P(1) = ${n4(r.outcomes[1][2])} + ${n4(r.outcomes[2][2])} = ${n4(r.pmf[1])}, P(2) = ${n4(r.pmf[2])}.`, `F(${num(t)}): lấy các giá trị x ≤ ${num(t)}: ${r.pmf.map((v, x) => [x, v]).filter(([x]) => x <= t).map(([, v]) => n4(v)).join(' + ') || '0'} = ${n4(r.cdfAt)}.`, `P(X < ${num(t)}): bỏ cột tại t nếu có, còn ${n4(r.strict)}.`, r.pmf[t] === undefined ? 'Mốc này không trùng giá trị nào của X nên hai số bằng nhau.' : `Hai số chênh đúng P(X = ${t}) = ${n4(r.pmf[t])}.`]
  }
};

const DENSITIES = {
  uniform: { label: 'Đều trên [0, 10]', lo: 0, hi: 10, f: () => 0.1, F: (x) => x / 10, top: 0.2 },
  linear: { label: 'f(x) = x/2 trên [0, 2]', lo: 0, hi: 2, f: (x) => x / 2, F: (x) => (x * x) / 4, top: 1.1 },
  steep: { label: 'f(x) = 2x trên [0, 1]', lo: 0, hi: 1, f: (x) => 2 * x, F: (x) => x * x, top: 2.2 }
};
const continuous = {
  id: 'ch02-continuous',
  title: 'Xác suất là diện tích, không phải chiều cao',
  intro: 'Kéo hai cận (tính theo % miền giá trị) và xem phần diện tích được tô. Thử kéo hai cận trùng nhau.',
  controls: [
    select('shape', 'Mật độ', Object.entries(DENSITIES).map(([k, d]) => [k, d.label])),
    range('from', 'Cận dưới a (% miền)', 0, 100, 5, 20),
    range('to', 'Cận trên b (% miền)', 0, 100, 5, 50)
  ],
  model: ({ shape, from, to }) => {
    guard(from <= to, 'Cận dưới đang lớn hơn cận trên. Kéo a về bên trái b, hoặc cho hai cận trùng nhau.');
    const d = DENSITIES[shape];
    const at = (share) => d.lo + ((d.hi - d.lo) * share) / 100;
    const a = at(from); const b = at(to);
    return { d, a, b, area: d.F(b) - d.F(a), height: d.f(b) };
  },
  view: (r, p, shown) => `${plot({ x: [r.d.lo, r.d.hi], y: [0, r.d.top], curves: [{ f: r.d.f, shade: [[r.a, r.b]], name: r.d.label }], segments: [{ x1: r.a, y1: 0, x2: r.a, y2: r.d.f(r.a), cls: 'c', name: `a = ${num(r.a)}` }, { x1: r.b, y1: 0, x2: r.b, y2: r.d.f(r.b), cls: 'e', name: `b = ${num(r.b)}` }], ylabel: 'f(x)', label: `Mật độ ${r.d.label}, ${same(r.a, r.b) ? `hai cận trùng nhau tại ${num(r.a)}, không có vùng tô` : `vùng tô từ ${num(r.a)} đến ${num(r.b)}`}` })}
    ${note(`a = <strong>${num(r.a)}</strong>, b = <strong>${num(r.b)}</strong>.${shown ? ` Diện tích tô = <strong>${num(r.area, 4)}</strong>.` : ''}`)}
    ${shown ? plot({ x: [r.d.lo, r.d.hi], y: [0, 1.05], curves: [{ f: r.d.F, cls: 'b', name: 'F(x)' }], points: [{ x: r.a, y: r.d.F(r.a), cls: 'c', name: `F(a) = ${n4(r.d.F(r.a))}` }, { x: r.b, y: r.d.F(r.b), cls: 'e', name: `F(b) = ${n4(r.d.F(r.b))}` }], ylabel: 'F(x)', label: 'Hàm phân phối: chênh hai điểm bằng diện tích tô' }) : ''}`,
  fields: [
    { key: 'area', label: 'P(a ≤ X ≤ b) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.area, near: (r) => [[r.height, 'Đây là chiều cao f(b). Xác suất là diện tích dưới đường cong.'], [r.d.F(r.b), 'Đây là F(b), tính từ đầu miền. Còn phải trừ F(a).'], [r.b - r.a, 'Đây là bề rộng khoảng, chưa nhân với mật độ.']] },
    { key: 'height', share: false, label: 'Chiều cao f(b) = ?', placeholder: 'Mật độ, có thể lớn hơn 1', answer: (r) => r.height, near: (r) => [[r.area, 'Đây là diện tích. Câu này hỏi chiều cao của đường tại b.']] },
    { key: 'point', label: 'P(X = b) = ?', placeholder: 'Nhập một số từ 0 đến 1', answer: () => 0, near: (r) => [[r.height, 'Đây là mật độ tại b. Một điểm không có bề rộng nên diện tích bằng 0.']] }
  ],
  explain: (r) => `P = F(b) − F(a) = ${num(r.area, 4)}. f(b) = ${num(r.height, 4)} là mật độ, có thể lớn hơn 1; xác suất tại một điểm bằng 0.`,
  observe: 'Vì sao chiều cao đường cong không phải xác suất? Điều gì xảy ra khi hai cận trùng nhau?',
  lab: {
    good: (r, p) => p.to > p.from && r.area > 0.02 && r.area < 0.98,
    task: (r) => `Mật độ ${r.d.label}. Khoảng từ a = ${num(r.a)} đến b = ${num(r.b)}.`,
    track: (r) => [['P(a ≤ X ≤ b)', n4(r.area)], ['Bề rộng b − a', n4(r.b - r.a)], ['Mật độ f(b)', n4(r.height)], ['F(a)', n4(r.d.F(r.a))], ['F(b)', n4(r.d.F(r.b))], ['P(X = b)', '0'], ['Tổng diện tích', '1']],
    say: (r, p, before, key) => {
      if (same(r.a, r.b)) return { did: `Hai cận trùng nhau tại ${num(r.a)}: P = 0.`, why: `Bề rộng bằng 0 nên diện tích bằng 0, dù mật độ ở đó là ${n4(r.height)}.`, mean: 'Với biến liên tục, một giá trị đúng tuyệt đối có xác suất 0; chỉ khoảng mới có xác suất.' };
      const line = `P(${num(r.a)} ≤ X ≤ ${num(r.b)}) = F(b) − F(a) = ${n4(r.area)}.`;
      if (!before) return { did: line, why: 'Vùng tô dưới đường mật độ chính là xác suất.', mean: '' };
      if (key === 'shape') return { did: `Đổi mật độ. ${line}`, why: `Cận vẫn ở ${p.from}% và ${p.to}% miền, nhưng khối lượng phân bố khác nên diện tích ${move(before.r.area, r.area)}.`, mean: r.height > 1 ? `f(b) = ${n4(r.height)} lớn hơn 1 vẫn hợp lệ: tổng diện tích mới phải bằng 1.` : '' };
      return { did: `Kéo cận ${key === 'from' ? 'dưới' : 'trên'}: ${line}`, why: `Diện tích ${move(before.r.area, r.area)}, đúng bằng phần vừa ${r.area > before.r.area ? 'thêm vào' : 'cắt đi'}.`, mean: `Chiều cao tại b là ${n4(r.height)}, một con số khác hẳn xác suất.` };
    },
    solve: (r) => [`Hàm phân phối: F(a) = ${n4(r.d.F(r.a))}, F(b) = ${n4(r.d.F(r.b))}.`, `Diện tích giữa hai cận: ${n4(r.d.F(r.b))} − ${n4(r.d.F(r.a))} = ${n4(r.area)}.`, `Chiều cao tại b: f(b) = ${n4(r.height)}. Đây là mật độ, không phải xác suất.`, 'Tại đúng một điểm, bề rộng bằng 0 nên P(X = b) = 0.']
  }
};

const jointCells = ({ p00, p01, p10 }) => {
  const p11 = Math.round((1 - p00 - p01 - p10) * 1e6) / 1e6;
  guard(p11 >= 0, 'Tổng p00 + p01 + p10 không được vượt 1.');
  return [[p00, p01], [p10, p11]];
};
const margins = (m) => ({ x: m.map(sum), y: [m[0][0] + m[1][0], m[0][1] + m[1][1]] });
const jointControls = (values) => [
  range('p00', 'p(X=0, Y=0)', 0, 1, 0.05, values[0]),
  range('p01', 'p(X=0, Y=1)', 0, 1, 0.05, values[1]),
  range('p10', 'p(X=1, Y=0)', 0, 1, 0.05, values[2])
];
/** Chỉ hiện điều khiển có tác dụng ở loại biến đang chọn. */
const only = (mode, control) => ({ ...control, when: (p) => p.mode === mode });
const jointTable = (m, mg, shown, tone) => table(['', 'Y=0', 'Y=1', 'Biên p_X'], [
  ['X=0', num(m[0][0]), num(m[0][1]), shown ? num(mg.x[0]) : '?'],
  ['X=1', num(m[1][0]), num(m[1][1]), shown ? num(mg.x[1]) : '?'],
  ['Biên p_Y', shown ? num(mg.y[0]) : '?', shown ? num(mg.y[1]) : '?', '1']
], '', tone);
const CELL_NAME = { p00: 'X=0, Y=0', p01: 'X=0, Y=1', p10: 'X=1, Y=0' };
const cellsText = (m) => `Bảng p(0,0) = ${num(m[0][0])}; p(0,1) = ${num(m[0][1])}; p(1,0) = ${num(m[1][0])}; p(1,1) = ${num(m[1][1])}.`;

const joint = {
  id: 'ch02-joint',
  title: 'Phân phối đồng thời và hình chiếu biên',
  intro: 'X = độ trễ cao (0/1), Y = có lỗi (0/1). Chọn một ô để thấy hàng và cột chứa nó; đổi các ô rồi tự cộng để ra biên. Chế độ tam giác: lát cắt tại x cho cận tích phân.',
  controls: [
    select('mode', 'Loại biến', [['table', 'Rời rạc: bảng 2×2'], ['triangle', 'Liên tục: f = 2 trên 0<y<x<1']]),
    only('table', select('cell', 'Ô đang xem', [['11', 'X = 1, Y = 1'], ['10', 'X = 1, Y = 0'], ['01', 'X = 0, Y = 1'], ['00', 'X = 0, Y = 0']])),
    ...jointControls([0.4, 0.1, 0.2]).map((c) => only('table', c)),
    only('triangle', range('x', 'Lát cắt x', 0.05, 0.95, 0.05, 0.5))
  ],
  model: (p) => {
    if (p.mode === 'triangle') return { mode: p.mode, x: p.x, fx: 2 * p.x, upper: p.x };
    const m = jointCells(p);
    const [i, j] = [...(p.cell || '11')].map(Number);
    return { mode: p.mode, m, mg: margins(m), i, j };
  },
  view: (r, p, shown) => (r.mode === 'triangle'
    ? `${plot({ x: [0, 1], y: [0, 1], curves: [{ f: (v) => v, shade: [[0, 1]], cls: 'b', name: 'miền 0 < y < x < 1' }], segments: [{ x1: r.x, y1: 0, x2: r.x, y2: r.x, cls: 'c', name: `lát cắt x = ${num(r.x)}` }], xlabel: 'x', ylabel: 'y', label: `Miền tam giác 0<y<x<1 và lát cắt dọc tại x = ${num(r.x)}` })}
       ${note(`Tại x = ${num(r.x)}, biến y chạy từ 0 đến ${num(r.upper)}.${shown ? ` f_X(x) = ∫₀ˣ 2 dy = 2x = ${num(r.fx, 4)}.` : ''}`)}`
    : `${jointTable(r.m, r.mg, shown, (i, j) => (!j ? '' : !shown ? (i === r.i && j === r.j + 1 ? 'picked' : '') : (i === r.i && j === r.j + 1) || (i === r.i && j === 3) || (i === 2 && j === r.j + 1) ? 'hot' : i === r.i || j === r.j + 1 ? '' : 'cool'))}${shown ? `${note(`Hàng X=${r.i}: ${num(r.m[r.i][0])} + ${num(r.m[r.i][1])} = <strong>${num(r.mg.x[r.i])}</strong>. Cột Y=${r.j}: ${num(r.m[0][r.j])} + ${num(r.m[1][r.j])} = <strong>${num(r.mg.y[r.j])}</strong>.`)}${bars([...r.mg.x.map((v, i) => ({ label: `X=${i}`, value: v, text: num(v), dim: i !== r.i })), ...r.mg.y.map((v, i) => ({ label: `Y=${i}`, value: v, cls: 'c', text: num(v), dim: i !== r.j }))], { label: 'Hai phân phối biên', max: 1 })}` : ''}`),
  fields: [
    { key: 'v', share: false, label: 'Bảng: P(X=1) = ? · Tam giác: f_X(x) tại lát cắt = ?', placeholder: 'Ví dụ 0,5', answer: (r) => (r.mode === 'triangle' ? r.fx : r.mg.x[1]),
      near: (r) => (r.mode === 'triangle' ? [[r.x, 'Đây là chiều dài lát cắt; còn phải nhân mật độ 2.'], [2, 'Đây là mật độ chung; phải tích phân theo y dọc lát cắt.']] : [[r.m[1][1], 'Đây là một ô chung, không phải tổng cả hàng X = 1.'], [r.m[1][0], 'Đây là một ô chung, không phải tổng cả hàng X = 1.'], [r.mg.y[1], 'Đây là biên của Y: bạn cộng theo cột.'], [r.mg.x[0], 'Đây là P(X = 0), hàng còn lại.']]) },
    { key: 'w', share: false, label: 'Bảng: P(Y=1) = ? · Tam giác: cận trên của y tại lát cắt = ?', placeholder: 'Ví dụ 0,5', answer: (r) => (r.mode === 'triangle' ? r.upper : r.mg.y[1]),
      near: (r) => (r.mode === 'triangle' ? [[1, 'Cận 1 là của cả hình vuông; trong tam giác, y dừng ở đường y = x.']] : [[r.m[1][1], 'Đây là một ô chung, không phải tổng cả cột Y = 1.'], [r.mg.x[1], 'Đây là biên của X: bạn cộng theo hàng.']]) }
  ],
  explain: (r) => (r.mode === 'triangle' ? `Khử y bằng tích phân theo lát cắt: f_X = 2x = ${num(r.fx, 4)}; cắt ngang tại y cho f_Y = 2(1 − y).` : `Cộng theo hàng: P(X=1) = ${num(r.m[1][0])} + ${num(r.m[1][1])} = ${num(r.mg.x[1])}.`),
  observe: 'Có thể đổi các ô mà vẫn giữ nguyên hai biên không? Điều đó nói gì về việc suy ngược từ biên?',
  lab: {
    good: (r) => r.mode === 'triangle' || (r.m.flat().every((v) => v >= 0.05) && !same(r.mg.x[1], r.mg.y[1])),
    task: (r) => (r.mode === 'triangle' ? `f(x, y) = 2 trên 0 < y < x < 1. Lát cắt tại x = ${num(r.x)}.` : cellsText(r.m)),
    track: (r) => (r.mode === 'triangle' ? [['Lát cắt x', num(r.x)], ['Cận trên của y', num(r.upper)], ['f_X(x)', n4(r.fx)], ['Tổng thể tích', '1']]
      : [['Ô đang xem', num(r.m[r.i][r.j])], [`Biên P(X = ${r.i})`, num(r.mg.x[r.i])], [`Biên P(Y = ${r.j})`, num(r.mg.y[r.j])], ['Tích hai biên', n4(r.mg.x[r.i] * r.mg.y[r.j])], ['Tổng bốn ô', num(sum(r.m.flat()))]]),
    say: (r, p, before, key) => {
      if (r.mode === 'triangle') return { did: `Lát cắt x = ${num(r.x)}: y chạy từ 0 đến ${num(r.upper)}, f_X = ${n4(r.fx)}.`, why: `Lát cắt dài ${num(r.upper)}, mật độ chung cao 2, nên diện tích lát cắt là 2 × ${num(r.upper)}.`, mean: 'f_X là mật độ nên được phép lớn hơn 1.' };
      const line = `Ô (X=${r.i}, Y=${r.j}) = ${num(r.m[r.i][r.j])}.`;
      if (!before || key === 'mode' || key === 'cell' || key === 'x') return { did: `${line} Hàng chứa nó cộng lại ${num(r.mg.x[r.i])}, cột cộng lại ${num(r.mg.y[r.j])}.`, why: 'Biên là tổng dọc theo biến còn lại, nên một ô luôn góp vào đúng một biên hàng và một biên cột.', mean: `Tích hai biên là ${n4(r.mg.x[r.i] * r.mg.y[r.j])}${same(r.mg.x[r.i] * r.mg.y[r.j], r.m[r.i][r.j]) ? ', trùng ô chung ở ô này.' : ', khác ô chung: hai biên không cho biết ô.'}` };
      return { did: `p(${CELL_NAME[key]}) ${num(before.p[key])} → ${num(p[key])}; ô (X=1, Y=1) tự bù thành ${num(r.m[1][1])} để tổng vẫn bằng 1.`, why: `P(X=1) ${move(before.r.mg?.x[1] ?? r.mg.x[1], r.mg.x[1])}; P(Y=1) ${move(before.r.mg?.y[1] ?? r.mg.y[1], r.mg.y[1])}.`, mean: key === 'p00' ? 'Ô đối diện đổi ngược lại nên cả hai biên cùng đổi.' : 'Ô đổi và ô tự bù nằm chung một hàng hoặc một cột, nên biên của hàng hoặc cột đó giữ nguyên.' };
    },
    solve: (r) => (r.mode === 'triangle' ? [`Cố định x = ${num(r.x)}. Trong tam giác, y chạy từ 0 tới đường y = x, nên cận trên là ${num(r.upper)}.`, `Tích phân mật độ 2 dọc lát cắt: f_X = 2 × ${num(r.upper)} = ${n4(r.fx)}.`, 'Tự kiểm: tích phân 2x trên [0; 1] bằng 1.']
      : [`P(X = 1): cộng hàng X = 1: ${num(r.m[1][0])} + ${num(r.m[1][1])} = ${num(r.mg.x[1])}.`, `P(Y = 1): cộng cột Y = 1: ${num(r.m[0][1])} + ${num(r.m[1][1])} = ${num(r.mg.y[1])}.`, `Tự kiểm: hai biên của X cộng lại ${num(sum(r.mg.x))}, hai biên của Y cộng lại ${num(sum(r.mg.y))}.`])
  }
};

const conditionalRv = {
  id: 'ch02-conditional-rv',
  title: 'Biết Y rồi, phân phối của X có đổi không?',
  intro: 'Chọn cột Y để điều kiện hóa: cột đó được chia lại cho tổng của chính nó.',
  controls: [...jointControls([0.4, 0.1, 0.2]), select('y', 'Điều kiện', [['1', 'Y = 1'], ['0', 'Y = 0']])],
  model: (p) => {
    const m = jointCells(p); const mg = margins(m); const j = Number(p.y);
    const cond = mg.y[j] > 0 ? [m[0][j] / mg.y[j], m[1][j] / mg.y[j]] : null;
    const independent = m.every((row, i) => row.every((v, k) => Math.abs(v - mg.x[i] * mg.y[k]) < 1e-9));
    return { m, mg, cond, independent, j };
  },
  view: (r, { y }, shown) => `${jointTable(r.m, r.mg, shown, (i, k) => (!shown || !k ? '' : k === r.j + 1 ? 'hot' : 'cool'))}
    ${shown ? `${r.cond ? bars([{ label: `X=0 | Y=${y}`, value: r.cond[0], text: num(r.cond[0]) }, { label: `X=1 | Y=${y}`, value: r.cond[1], text: num(r.cond[1]) }, { label: 'X=0 chung', value: r.mg.x[0], cls: 'd', text: num(r.mg.x[0]) }, { label: 'X=1 chung', value: r.mg.x[1], cls: 'd', text: num(r.mg.x[1]) }], { label: 'So phân phối có điều kiện với phân phối biên', max: 1 }) : note(`Cột Y=${y} có tổng 0 nên không có phân phối nào để vẽ.`)}
    ${note(r.cond ? `Chia cột Y=${y} cho ${num(r.mg.y[r.j])}: ${num(r.cond[0])} + ${num(r.cond[1])} = <strong>1</strong>. Hai cột “chung” là khi chưa biết Y.` : 'P(X | Y) không xác định.')}` : ''}`,
  fields: [
    { key: 'c', label: 'P(X=1 | Y đã chọn) (gõ “không xác định” nếu cột bằng 0)', placeholder: 'Ví dụ 0,25 hoặc không xác định', answer: (r) => (r.cond ? r.cond[1] : null),
      near: (r) => [[r.m[1][r.j], `Đây là ô chung P(X=1, Y=${r.j}); còn phải chia cho tổng cột ${num(r.mg.y[r.j])}.`], [r.mg.x[1], 'Đây là P(X=1) khi chưa biết Y.'], [r.mg.x[1] ? r.m[1][r.j] / r.mg.x[1] : NaN, `Đây là P(Y=${r.j} | X=1), chiều ngược lại.`], [r.cond ? r.cond[0] : NaN, 'Đây là P(X=0 | Y), phần bù.']] },
    { key: 'ind', type: 'choice', label: 'X và Y độc lập?', options: [['yes', 'Độc lập'], ['no', 'Không độc lập']], answer: (r) => (r.independent ? 'yes' : 'no') }
  ],
  explain: (r) => `Độc lập đòi hỏi MỌI ô bằng tích hai biên: ${r.independent ? 'đúng ở cả 4 ô' : 'có ô không thỏa'}.`,
  observe: 'Vì sao chỉ cần một ô sai là kết luận không độc lập, còn một ô đúng thì chưa kết luận được?',
  lab: {
    good: (r) => r.m.flat().filter((v) => v === 0).length <= 2 && r.mg.x[1] > 0 && r.mg.x[0] > 0,
    task: (r, p) => `${cellsText(r.m)} Điều kiện: Y = ${p.y}.`,
    track: (r, p) => [['Tổng cột đang xét', num(r.mg.y[r.j])], [`P(X=0 | Y=${p.y})`, n4(r.cond?.[0])], [`P(X=1 | Y=${p.y})`, n4(r.cond?.[1])], ['Tổng sau chuẩn hóa', r.cond ? num(sum(r.cond)) : 'không xác định'], ['P(X=1) khi chưa biết Y', n4(r.mg.x[1])], ['Độc lập?', r.independent ? 'có' : 'không']],
    say: (r, p, before, key) => {
      if (!r.cond) return { did: `Cột Y = ${p.y} có tổng 0: P(X | Y = ${p.y}) không xác định.`, why: 'Phép chia là 0/0. Không có trường hợp nào thuộc nhóm này để nói về X.', mean: 'Ghi 0 sẽ biến “chưa biết” thành “không bao giờ xảy ra”.' };
      const line = `P(X=1 | Y=${p.y}) = ${num(r.m[1][r.j])} / ${num(r.mg.y[r.j])} = ${n4(r.cond[1])}.`;
      const verdict = r.independent ? 'Bằng phân phối biên ở mọi cột: X và Y độc lập.' : `Khác P(X=1) = ${n4(r.mg.x[1])} hoặc khác ở cột kia: không độc lập.`;
      if (!before) return { did: line, why: 'Chia cả cột cho tổng của nó để hai xác suất cộng lại bằng 1.', mean: verdict };
      if (key === 'y') return { did: `Đổi nhóm sang Y = ${p.y}. ${line}`, why: `Mẫu số đổi từ ${num(before.r.mg.y[before.r.j])} thành ${num(r.mg.y[r.j])}. Bảng chung không đổi ô nào.`, mean: verdict };
      return { did: `p(${CELL_NAME[key]}) ${num(before.p[key])} → ${num(p[key])}. ${line}`, why: `Tổng cột ${move(before.r.mg.y[r.j], r.mg.y[r.j])}; sau chuẩn hóa hai xác suất vẫn cộng lại bằng 1.`, mean: verdict };
    },
    solve: (r, p) => [`Chỉ giữ cột Y = ${p.y}: tổng cột = ${num(r.m[0][r.j])} + ${num(r.m[1][r.j])} = ${num(r.mg.y[r.j])}.`, r.cond ? `Chia: P(X=1 | Y=${p.y}) = ${num(r.m[1][r.j])} / ${num(r.mg.y[r.j])} = ${n4(r.cond[1])}.` : 'Tổng cột bằng 0 nên phép chia không xác định.', `Kiểm độc lập ở ô (1,1): ${num(r.m[1][1])} so với ${num(r.mg.x[1])} × ${num(r.mg.y[1])} = ${n4(r.mg.x[1] * r.mg.y[1])}. ${r.independent ? 'Cả bốn ô đều khớp tích hai biên.' : 'Chỉ cần một ô không khớp là không độc lập.'}`]
  }
};

export const CH02_SPECS = [bayes, discrete, continuous, joint, conditionalRv];
