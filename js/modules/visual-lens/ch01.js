/** Visual Lens — Chương 1 (8 bài). Mỗi spec: model thuần → view → trường tự tính. */
import { range, select, pick, simulateTrials, countWhere, createSeededRng } from './core.js';
import { num, pct, note, table, bars, cells, tree, plot } from './svg.js';
import { permutations, combinations, computeConditionalTable, computeWeightedProbability } from '../lens-math.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const sizeGuard = (ok, message) => { if (!ok) throw new RangeError(message); };

/* 1.1 — cây đồng xu → đồng xu | xúc xắc */
const LEAVES = [
  { id: 'SS', p: 1 / 4, first: 'S' }, { id: 'SN', p: 1 / 4, first: 'S' },
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `N${i}`, p: 1 / 12, first: 'N' }))
];
const sampleLeaf = (rng) => {
  const u = rng();
  let acc = 0;
  return LEAVES.find((leaf) => { acc += leaf.p; return u < acc; }) || LEAVES[LEAVES.length - 1];
};
const sampleSpace = {
  id: 'ch01-sample-space',
  title: 'Cây phép thử: 8 lá có đồng khả năng không?',
  intro: 'Tung đồng xu cân đối. Ra S thì tung đồng xu lần hai, ra N thì tung xúc xắc. Bấm các lá để tạo biến cố, rồi chạy thử.',
  controls: [
    pick('event', 'Chọn các lá thuộc biến cố', LEAVES.map((l) => [l.id, l.id]), ['N5', 'N6']),
    range('trials', 'Số lần mô phỏng', 10, 2000, 10, 100),
    range('seed', 'Lượt mô phỏng (seed)', 1, 20, 1, 1)
  ],
  model: ({ event, trials, seed }) => {
    const hits = simulateTrials(trials, (rng) => event.includes(sampleLeaf(rng).id), createSeededRng(seed));
    let running = 0;
    return {
      probability: sum(LEAVES.filter((l) => event.includes(l.id)).map((l) => l.p)),
      naive: event.length / LEAVES.length,
      observed: countWhere(hits, Boolean) / trials,
      path: hits.map((hit, i) => { running += Number(hit); return running / (i + 1); })
    };
  },
  view: (r, { event, trials }, shown) => {
    const leaf = (l) => ({ label: l.id, edge: l.first === 'S' ? '1/2' : '1/6', leaf: shown ? num(l.p, 4) : '', hl: event.includes(l.id) });
    const nodes = ['S', 'N'].map((first) => ({
      label: first, edge: '1/2', hl: event.some((id) => id.startsWith(first)),
      children: LEAVES.filter((l) => l.first === first).map(leaf)
    }));
    return `${tree(nodes, { label: 'Cây hai tầng' })}
      ${plot({ x: [1, trials], y: [0, 1], xlabel: 'số lần thử', ylabel: 'tần suất tích lũy', label: `Tần suất biến cố sau ${trials} lần: ${pct(r.observed)}`,
    curves: [{ f: (t) => r.path[Math.min(r.path.length - 1, Math.max(0, Math.round(t) - 1))] }, ...(shown ? [{ f: () => r.probability, cls: 'c' }] : [])] })}
      ${note(`Tần suất quan sát sau ${trials} lần: <strong>${pct(r.observed)}</strong>${shown ? ` · đường cam là xác suất lý thuyết ${num(r.probability, 4)}` : ''}.`)}`;
  },
  fields: [{ key: 'p', label: 'P(biến cố đã chọn) = ?', answer: (r) => r.probability }],
  explain: (r, p) => `Cộng trọng số các lá: P = ${num(r.probability, 4)}. Nếu chỉ đếm lá sẽ ra ${p.event.length}/8 = ${num(r.naive, 4)}: sai khi các lá không đồng khả năng.`,
  observe: 'Vì sao đếm số lá không cho đúng xác suất? Tần suất thay đổi thế nào khi tăng số lần thử?'
};

/* 1.2 — 4 miền của hai biến cố */
const REGIONS = [['ab', 'A∩B'], ['a', 'chỉ A'], ['b', 'chỉ B'], ['none', 'ngoài A và B']];
const EXPRESSIONS = {
  and: { text: 'A ∩ B (cả hai)', set: ['ab'] },
  or: { text: 'A ∪ B (ít nhất một)', set: ['ab', 'a', 'b'] },
  xor: { text: 'Đúng một trong hai', set: ['a', 'b'] },
  nor: { text: 'Aᶜ ∩ Bᶜ (không cái nào)', set: ['none'] },
  notboth: { text: 'Aᶜ ∪ Bᶜ (không cả hai cùng lúc)', set: ['a', 'b', 'none'] }
};
const eventAlgebra = {
  id: 'ch01-event-algebra',
  title: '60 sinh viên: “hoặc”, “chỉ một”, “không cả hai” khác nhau thế nào?',
  intro: 'A = tham gia CLB AI (30 bạn), B = tham gia CLB Web (25 bạn). Đổi số bạn ở cả hai, chọn một biểu thức rồi tự chỉ ra các miền của nó.',
  controls: [
    range('joint', 'Số bạn ở cả hai CLB', 0, 25, 1, 10),
    select('expr', 'Biểu thức', Object.entries(EXPRESSIONS).map(([k, v]) => [k, v.text]), 'notboth')
  ],
  model: ({ joint, expr }) => {
    const counts = { ab: joint, a: 30 - joint, b: 25 - joint, none: 60 - 30 - 25 + joint };
    return { counts, set: EXPRESSIONS[expr].set, size: sum(EXPRESSIONS[expr].set.map((k) => counts[k])) };
  },
  view: (r, p, shown) => `${cells([
    { count: r.counts.ab, cls: 'a', mark: '●', label: 'A∩B', dim: shown && !r.set.includes('ab') },
    { count: r.counts.a, cls: 'b', mark: 'A', label: 'chỉ A', dim: shown && !r.set.includes('a') },
    { count: r.counts.b, cls: 'c', mark: 'B', label: 'chỉ B', dim: shown && !r.set.includes('b') },
    { count: r.counts.none, cls: 'd', mark: '·', label: 'ngoài A và B', dim: shown && !r.set.includes('none') }
  ], { cols: 12, unit: 'sinh viên' })}${note(`Đang xét: ${EXPRESSIONS[p.expr].text}.`)}${shown ? note(`${EXPRESSIONS[p.expr].text}: <strong>${r.size}</strong>/60 sinh viên.`) : ''}`,
  fields: [
    { key: 'regions', type: 'set', label: 'Biểu thức gồm những miền nào?', options: REGIONS, answer: (r) => r.set },
    { key: 'count', label: 'Có bao nhiêu sinh viên?', answer: (r) => r.size }
  ],
  explain: (r, p) => `${EXPRESSIONS[p.expr].text} gồm ${r.set.map((k) => REGIONS.find(([id]) => id === k)[1]).join(', ')} = ${r.size} sinh viên.`,
  observe: 'So “không cái nào” với “không cả hai cùng lúc”: khác nhau ở những miền nào?'
};

/* 1.3 — liệt kê và đếm */
const PEOPLE = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const listSelections = (n, k, order, repeat) => {
  const step = (prefix, start) => (prefix.length === k ? [prefix] : PEOPLE.slice(0, n).flatMap((person, i) => {
    if (!repeat && prefix.includes(person)) return [];
    if (order === 'set' && i < start) return [];
    return step([...prefix, person], i);
  }));
  return step([], 0).map((s) => s.join(''));
};
const COUNTERS = {
  'seq-no': (n, k) => permutations(n, k),
  'set-no': (n, k) => combinations(n, k),
  'seq-yes': (n, k) => n ** k,
  'set-yes': (n, k) => combinations(n + k - 1, k)
};
const counting = {
  id: 'ch01-counting',
  title: 'Cùng những người đó, vì sao số cách lại khác?',
  intro: 'Đổi hai câu hỏi: thứ tự (vai trò) có quan trọng không, và một người có được chọn lại không. Danh sách liệt kê ngay bên dưới.',
  controls: [
    range('n', 'Số người n', 3, 7, 1, 5),
    range('k', 'Số chỗ k', 1, 4, 1, 2),
    select('order', 'Kiểu chọn', [['set', 'Lập nhóm (không xét thứ tự)'], ['seq', 'Phân vai (có thứ tự)'], ['circle', 'Xếp cả n người quanh bàn tròn']]),
    select('repeat', 'Chọn lại', [['no', 'Không được lặp'], ['yes', 'Được lặp']])
  ],
  model: ({ n, k, order, repeat }) => {
    if (order === 'circle') {
      const list = listSelections(n, n, 'seq', false).filter((s) => s.startsWith('A'));
      return { count: list.length, list, ordered: null, formula: `(n − 1)! = ${n - 1}!` };
    }
    sizeGuard(repeat === 'yes' || k <= n, 'Không lặp thì k phải ≤ n.');
    const formula = { 'seq-no': 'n!/(n−k)!', 'set-no': 'n!/(k!(n−k)!)', 'seq-yes': 'nᵏ', 'set-yes': 'C(n+k−1, k)' }[`${order}-${repeat}`];
    return { count: COUNTERS[`${order}-${repeat}`](n, k), list: listSelections(n, k, order, repeat === 'yes'), ordered: permutations(n, Math.min(k, n)), formula };
  },
  view: (r, { k, order, repeat }, shown) => `
    <div class="vl-chips" aria-label="Danh sách cách chọn">${r.list.slice(0, 60).map((s) => `<span class="vl-token">${s}</span>`).join('')}
    ${r.list.length > 60 ? `<span class="vl-token">… (chỉ hiện 60 cách đầu)</span>` : ''}</div>
    ${order === 'set' && repeat === 'no' && k > 1 ? note(`Một nhóm như “${r.list[0]}” ứng với nhiều cách phân vai: hãy đếm thử khi chuyển sang “Phân vai”.`) : ''}
    ${order === 'circle' ? note('Quay cả bàn không tạo cách mới, nên cố định bạn A rồi xếp những người còn lại.') : ''}
    ${shown ? note(`Công thức: ${r.formula} = <strong>${r.count}</strong>.`) : ''}`,
  fields: [{ key: 'count', label: 'Có tất cả bao nhiêu cách?', answer: (r) => r.count }],
  explain: (r) => `${r.formula} = ${r.count}.`,
  observe: 'Khi đổi từ phân vai sang lập nhóm, mỗi nhóm đã bị đếm lặp bao nhiêu lần? Vì sao?'
};

/* 1.4 — vòng quay có trọng số */
const REGION_IDS = ['1', '2', '3', '4'];
const probabilityModel = {
  id: 'ch01-probability-model',
  title: 'Vòng quay 4 vùng không đều',
  intro: 'Trọng số là độ rộng mỗi vùng. Đổi trọng số, quay thử và so tần suất với mô hình.',
  controls: [
    ...REGION_IDS.map((i) => range(`w${i}`, `Trọng số vùng ${i}`, 0, 10, 1, Number(i))),
    range('trials', 'Số lần quay', 10, 2000, 10, 50),
    range('seed', 'Lượt quay (seed)', 1, 20, 1, 1)
  ],
  model: (p) => {
    const weights = REGION_IDS.map((i) => p[`w${i}`]);
    const total = sum(weights);
    sizeGuard(total > 0, 'Tổng trọng số phải dương: không thể chuẩn hóa khi mọi vùng bằng 0.');
    const probs = computeWeightedProbability(weights.map((weight, i) => ({ id: REGION_IDS[i], weight }))).map((o) => o.prob);
    const draws = simulateTrials(p.trials, (rng) => {
      let u = rng() * total;
      return weights.findIndex((w) => { u -= w; return u < 0; });
    }, createSeededRng(p.seed));
    return { total, probs, freq: probs.map((_, i) => countWhere(draws, (d) => d === i) / p.trials), oneOrFour: probs[0] + probs[3] };
  },
  view: (r, p, shown) => `${bars(r.freq.map((f, i) => ({ label: `vùng ${i + 1}`, value: f, text: pct(f) })), { label: `Tần suất sau ${p.trials} lần quay`, max: Math.max(...r.freq, ...r.probs) })}
    ${table(['Vùng', 'Trọng số', 'Tần suất', 'Xác suất mô hình'], r.probs.map((q, i) => [i + 1, p[`w${i + 1}`], pct(r.freq[i]), shown ? num(q, 4) : '?']))}`,
  fields: [{ key: 'p', label: 'P(vùng 1 hoặc vùng 4) theo mô hình = ?', answer: (r) => r.oneOrFour }],
  explain: (r) => `Chuẩn hóa: chia từng trọng số cho ${r.total}; P(1 hoặc 4) = ${num(r.oneOrFour, 4)}. Tần suất chỉ dao động quanh giá trị này, không “bù” ở lượt sau.`,
  observe: 'Tăng số lần quay: tần suất tiến lại gần xác suất có đều đặn không? Lượt trước có làm vùng nào “đến hạn” không?'
};

/* 1.5 — quy tắc cộng */
const addition = {
  id: 'ch01-addition',
  title: 'Ít nhất một loại lỗi: đếm trùng ở đâu?',
  intro: '200 yêu cầu: A = lỗi tải lên, B = lỗi tải xuống. Đổi phần giao và xem hợp thay đổi.',
  controls: [
    range('a', 'Số lỗi A', 0, 100, 5, 60),
    range('b', 'Số lỗi B', 0, 100, 5, 50),
    range('joint', 'Số lỗi cả A và B', 0, 100, 1, 20)
  ],
  model: ({ a, b, joint, total = 200 }) => {
    const lo = Math.max(0, a + b - total); const hi = Math.min(a, b);
    sizeGuard(joint >= lo && joint <= hi, `Phần giao phải nằm trong [${lo}; ${hi}].`);
    const union = a + b - joint;
    return { total, union, exactlyOne: union - joint, neither: total - union, pUnion: union / total, naive: (a + b) / total, bounds: [Math.max(a, b) / total, Math.min(total, a + b) / total] };
  },
  view: (r, p, shown) => `${cells([
    { count: p.joint, cls: 'a', mark: '●', label: 'cả A và B' },
    { count: p.a - p.joint, cls: 'b', mark: 'A', label: 'chỉ A' },
    { count: p.b - p.joint, cls: 'c', mark: 'B', label: 'chỉ B' },
    { count: r.neither, cls: 'd', mark: '·', label: 'không lỗi' }
  ], { cols: 25, unit: 'yêu cầu' })}${shown ? note(`P(A)+P(B) = ${num(r.naive)} đếm phần giao hai lần; P(A∪B) = <strong>${num(r.pUnion)}</strong>. Nếu không biết phần giao, P(A∪B) chỉ biết nằm trong [${num(r.bounds[0])}; ${num(r.bounds[1])}].`) : ''}`,
  fields: [
    { key: 'union', label: 'P(A ∪ B) = ?', answer: (r) => r.pUnion },
    { key: 'one', label: 'Số yêu cầu lỗi đúng một loại', answer: (r) => r.exactlyOne },
    { key: 'none', label: 'Số yêu cầu không lỗi', answer: (r) => r.neither }
  ],
  explain: (r) => `Hợp = ${r.union}/${r.total}; đúng một = ${r.exactlyOne}; không lỗi = ${r.neither}.`,
  observe: 'Giữ nguyên A và B, tăng phần giao: hợp đổi thế nào? Vì sao phải trừ một lần phần giao?'
};

/* 1.6 — xác suất có điều kiện */
const conditional = {
  id: 'ch01-conditional',
  title: 'Cùng 120 email, vì sao xác suất khác nhau?',
  intro: '1.000 email giả lập: 200 spam. Chọn nhóm đang biết, rồi tự chỉ ra mẫu số và tử số. Thử cho số email có link bằng 0.',
  controls: [
    select('given', 'Đang biết điều gì?', [['link', 'Email có link'], ['spam', 'Email là spam'], ['all', 'Chưa biết gì (xét tất cả)']]),
    range('countB', 'Số email có link', 0, 1000, 10, 150),
    range('joint', 'Số email vừa spam vừa có link', 0, 200, 10, 120)
  ],
  model: ({ given, countB, joint, total = 1000, countA = 200 }) => {
    // Phần giao bị ràng buộc bởi hai biên: kẹp lại để bảng đếm luôn hợp lệ.
    const both = Math.min(Math.min(countA, countB), Math.max(countA + countB - total, joint));
    computeConditionalTable({ total, countA, countB, joint: both });
    const den = { link: countB, spam: countA, all: total }[given];
    return { total, countA, countB, joint: both, clamped: both !== joint, num: both, den, value: den === 0 ? null : both / den };
  },
  view: (r, { given }, shown) => {
    const onlyA = r.countA - r.joint; const onlyB = r.countB - r.joint; const none = r.total - r.countA - onlyB;
    const inScope = { link: (spam, link) => link, spam: (spam) => spam, all: () => true }[given];
    const group = (count, spam, link, cls, mark, label) => ({ count: count / 10, cls, mark, label, dim: !inScope(spam, link) });
    return `${note('Mỗi ô = 10 email. Ô mờ nằm ngoài nhóm đang xét.')}
      ${r.clamped ? note(`Với hai tổng này phần giao chỉ có thể là ${r.joint}; bảng dùng số đó.`) : ''}
      ${cells([
    group(r.joint, true, true, 'a', '●', 'spam, có link (×10 email)'),
    group(onlyA, true, false, 'c', 'S', 'spam, không link (×10 email)'),
    group(onlyB, false, true, 'b', 'L', 'thường, có link (×10 email)'),
    group(none, false, false, 'd', '·', 'thường, không link (×10 email)')
  ], { cols: 20, unit: 'ô' })}
      ${table(['', 'Có link', 'Không link', 'Tổng'], [['Spam', r.joint, onlyA, r.countA], ['Thường', onlyB, none, r.total - r.countA], ['Tổng', r.countB, r.total - r.countB, r.total]])}
      ${shown ? note(`P(A∩B) = ${num(r.joint / r.total)} · P(spam | link) = ${num(r.countB ? r.joint / r.countB : null)} · P(link | spam) = ${num(r.joint / r.countA)}`) : ''}`;
  },
  fields: [
    { key: 'den', label: 'Mẫu số: số email trong nhóm đang xét', answer: (r) => r.den },
    { key: 'num', label: 'Tử số: số email vừa spam vừa có link', answer: (r) => r.num },
    { key: 'p', label: 'Xác suất (gõ “không xác định” nếu không tính được)', answer: (r) => r.value }
  ],
  explain: (r) => (r.value === null ? 'Nhóm điều kiện rỗng nên tỷ số không xác định — không phải bằng 0.' : `${r.num}/${r.den} = ${num(r.value)}.`),
  observe: 'Khi đổi điều kiện từ “có link” sang “là spam”, tử số và mẫu số đổi thế nào?'
};

/* 1.7 — có hoàn lại và không hoàn lại */
const independence = {
  id: 'ch01-independence',
  title: 'Rút hai linh kiện: lần 2 có “nhớ” lần 1 không?',
  intro: 'Hộp có linh kiện tốt và lỗi. Đổi cách rút và xem xác suất ở tầng hai.',
  controls: [
    range('good', 'Số linh kiện tốt', 1, 12, 1, 6),
    range('bad', 'Số linh kiện lỗi', 1, 12, 1, 4),
    select('replace', 'Cách rút', [['no', 'Không hoàn lại'], ['yes', 'Có hoàn lại']]),
    select('event', 'Biến cố', [['one', 'Đúng một linh kiện lỗi'], ['both', 'Cả hai đều lỗi']])
  ],
  model: ({ good, bad, replace, event }) => {
    const n = good + bad; const back = replace === 'yes';
    const second = (firstBad) => (back ? bad / n : (bad - Number(firstBad)) / (n - 1));
    const branch = { LL: (bad / n) * second(true), LT: (bad / n) * (1 - second(true)), TL: (good / n) * second(false), TT: (good / n) * (1 - second(false)) };
    return { branch, p1: bad / n, afterBad: second(true), afterGood: second(false), value: event === 'both' ? branch.LL : branch.LT + branch.TL };
  },
  view: (r, { event }, shown) => {
    const hit = (id) => (event === 'both' ? id === 'LL' : id === 'LT' || id === 'TL');
    const leaf = (id, edge) => ({ label: id, edge: num(edge), leaf: shown ? num(r.branch[id], 4) : '', hl: hit(id) });
    return tree([
      { label: 'Lỗi', edge: num(r.p1), hl: true, children: [leaf('LL', r.afterBad), leaf('LT', 1 - r.afterBad)] },
      { label: 'Tốt', edge: num(1 - r.p1), hl: event === 'one', children: [leaf('TL', r.afterGood), leaf('TT', 1 - r.afterGood)] }
    ], { label: 'Cây rút hai lần (L = lỗi, T = tốt)' });
  },
  fields: [
    { key: 'cond', label: 'P(lần 2 lỗi | lần 1 lỗi) = ?', answer: (r) => r.afterBad },
    { key: 'p', label: 'P(biến cố đã chọn) = ?', answer: (r) => r.value },
    { key: 'ind', type: 'choice', label: 'Hai lần rút có độc lập không?', options: [['yes', 'Độc lập'], ['no', 'Phụ thuộc']], answer: (r) => (Math.abs(r.afterBad - r.p1) < 1e-9 ? 'yes' : 'no') }
  ],
  explain: (r) => `P(lỗi lần 1) = ${num(r.p1, 4)}, P(lỗi lần 2 | lỗi lần 1) = ${num(r.afterBad, 4)}. Xác suất biến cố = ${num(r.value, 4)}.`,
  observe: 'Vì sao rút không hoàn lại làm hai lần phụ thuộc? Khi hộp rất lớn thì sao?'
};

/* 1.8 — phân hoạch và xác suất đầy đủ */
const totalProbability = {
  id: 'ch01-total-prob-bridge',
  title: 'Tỷ lệ lỗi chung của kho 3 nhà cung cấp',
  intro: 'Đổi tỷ trọng nguồn và tỷ lệ lỗi từng nguồn. Tỷ lệ chung có phải trung bình cộng ba tỷ lệ không?',
  controls: [
    range('mA', 'Tỷ trọng nguồn A (%)', 0, 100, 5, 50),
    range('mB', 'Tỷ trọng nguồn B (%)', 0, 100, 5, 30),
    range('rA', 'Lỗi nguồn A (%)', 0, 20, 1, 1),
    range('rB', 'Lỗi nguồn B (%)', 0, 20, 1, 4),
    range('rC', 'Lỗi nguồn C (%)', 0, 20, 1, 10)
  ],
  model: ({ mA, mB, rA, rB, rC }) => {
    const mC = 100 - mA - mB;
    sizeGuard(mC >= 0, 'Tỷ trọng A + B không được vượt 100%: ba nguồn phải tạo thành một phân hoạch.');
    const mix = [mA, mB, mC].map((v) => v / 100);
    const rates = [rA, rB, rC].map((v) => v / 100);
    const joints = mix.map((w, i) => w * rates[i]);
    const total = sum(joints);
    return { mix, rates, joints, total, naive: sum(rates) / 3 };
  },
  view: (r, p, shown) => `${tree(['A', 'B', 'C'].map((name, i) => ({
    label: name, edge: pct(r.mix[i], 0), hl: true,
    children: [{ label: 'lỗi', edge: pct(r.rates[i], 0), leaf: shown ? num(r.joints[i], 4) : '', hl: true }, { label: 'tốt', edge: pct(1 - r.rates[i], 0), leaf: '', hl: false }]
  })), { label: 'Cây phân hoạch' })}
    ${table(['Nguồn', 'Trong 1.000 sản phẩm', 'Số lỗi kỳ vọng'], ['A', 'B', 'C'].map((name, i) => [name, num(r.mix[i] * 1000, 0), shown ? num(r.joints[i] * 1000, 1) : '?']))}`,
  fields: [
    { key: 'p', label: 'P(một sản phẩm bất kỳ bị lỗi) = ?', answer: (r) => r.total },
    { key: 'post', label: 'P(đến từ nguồn C | bị lỗi) = ? (gõ “không xác định” nếu không có lỗi)', answer: (r) => (r.total ? r.joints[2] / r.total : null) }
  ],
  explain: (r) => `P(lỗi) = Σ tỷ trọng × tỷ lệ lỗi = ${num(r.total, 4)}; trung bình cộng thô ${num(r.naive, 4)} bỏ qua tỷ trọng.`,
  observe: 'Giữ tỷ lệ lỗi, đổi tỷ trọng: tỷ lệ chung đổi ra sao? Khi nào trung bình cộng mới đúng?'
};

export const CH01_SPECS = [sampleSpace, eventAlgebra, counting, probabilityModel, addition, conditional, independence, totalProbability];
