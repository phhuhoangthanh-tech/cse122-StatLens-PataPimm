/**
 * Visual Lens — Chương 1 (8 bài). Mỗi spec: model thuần → view → trường tự tính.
 * `lab`: lời cho Khám phá (say, track), đề và lời giải cho Tự kiểm tra (task, solve, good, same).
 * view(r, p, shown, ctx): shown = false thì hình chỉ có dữ kiện, kể cả aria-label.
 */
import { range, select, pick, hidden, simulateTrials, countWhere, createSeededRng } from './core.js';
import { num, pct, note, table, bars, cells, tree, plot, venn } from './svg.js';
import { permutations, combinations, computeConditionalTable, computeWeightedProbability } from '../lens-math.js';

const sum = (values) => values.reduce((s, v) => s + v, 0);
const sizeGuard = (ok, message) => { if (!ok) throw new RangeError(message); };
const n4 = (v) => num(v, 4);
/** “tăng 3”, “giảm 3” hoặc “giữ nguyên”; lấy từ hai kết quả thật, không viết sẵn. */
const shift = (from, to, text = (v) => num(v, 4)) => (Math.abs(to - from) < 1e-9 ? 'giữ nguyên' : `${to > from ? 'tăng' : 'giảm'} ${text(Math.abs(to - from))}`);

/* 1.1 — cây đồng xu → đồng xu | xúc xắc */
const leavesOf = (s) => [
  { id: 'SS', p: s / 2, first: 'S' }, { id: 'SN', p: s / 2, first: 'S' },
  ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `N${i}`, p: (1 - s) / 6, first: 'N' }))
];
const LEAF_IDS = leavesOf(0.5).map((l) => l.id);
const sampleLeaf = (rng, leaves) => {
  const u = rng();
  let acc = 0;
  return leaves.find((leaf) => { acc += leaf.p; return u < acc; }) || leaves.findLast((l) => l.p > 0);
};
const sampleSpace = {
  id: 'ch01-sample-space',
  title: 'Cây phép thử: 8 lá có đồng khả năng không?',
  intro: 'Tung đồng xu. Ra S thì tung một đồng xu cân đối lần hai, ra N thì tung xúc xắc. Bấm các lá để tạo biến cố, đổi độ lệch của đồng xu đầu, rồi chạy thử.',
  controls: [
    pick('event', 'Chọn các lá thuộc biến cố', LEAF_IDS.map((id) => [id, id]), ['N5', 'N6']),
    range('s', 'P(đồng xu đầu ra S)', 0, 1, 0.05, 0.5),
    range('trials', 'Số lần mô phỏng', 10, 2000, 10, 100),
    range('seed', 'Lượt mô phỏng (seed)', 1, 20, 1, 1)
  ],
  model: ({ event, trials, seed, s = 0.5 }) => {
    const leaves = leavesOf(s);
    const hits = simulateTrials(trials, (rng) => event.includes(sampleLeaf(rng, leaves).id), createSeededRng(seed));
    let running = 0;
    return {
      leaves,
      total: sum(leaves.map((l) => l.p)),
      probability: sum(leaves.filter((l) => event.includes(l.id)).map((l) => l.p)),
      naive: event.length / leaves.length,
      observed: countWhere(hits, Boolean) / trials,
      path: hits.map((hit, i) => { running += Number(hit); return running / (i + 1); })
    };
  },
  view: (r, { event, trials, s = 0.5 }, shown) => {
    const leaf = (l) => ({ label: l.id, edge: l.first === 'S' ? '1/2' : '1/6', leaf: shown ? num(l.p, 4) : '', hl: event.includes(l.id) });
    const nodes = [['S', s], ['N', 1 - s]].map(([first, p]) => ({
      label: first, edge: s === 0.5 ? '1/2' : num(p), hl: event.some((id) => id.startsWith(first)),
      children: r.leaves.filter((l) => l.first === first).map(leaf)
    }));
    if (!shown) return tree(nodes, { label: 'Cây hai tầng' });
    return `${tree(nodes, { label: 'Cây hai tầng' })}
      ${plot({ x: [1, trials], y: [0, 1], xlabel: 'số lần thử', ylabel: 'tần suất tích lũy', label: `Tần suất biến cố sau ${trials} lần: ${pct(r.observed)}`,
    curves: [{ f: (t) => r.path[Math.min(r.path.length - 1, Math.max(0, Math.round(t) - 1))], name: 'tần suất mô phỏng' }, { f: () => r.probability, cls: 'c', name: `xác suất theo cây ${num(r.probability, 4)}` }] })}
      ${note(`Tần suất quan sát sau ${trials} lần: <strong>${pct(r.observed)}</strong> · xác suất theo cây: <strong>${num(r.probability, 4)}</strong>.`)}`;
  },
  fields: [{ key: 'p', label: 'P(biến cố đã chọn) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.probability,
    near: (r, p) => [[r.naive, `${num(r.naive, 4)} đúng bằng ${p.event.length} lá chia 8 lá. Có thể bạn đã đếm lá; tám lá ở đây không nặng bằng nhau.`]] }],
  explain: (r, p) => `Cộng trọng số các lá: P = ${num(r.probability, 4)}. Nếu chỉ đếm lá sẽ ra ${p.event.length}/8 = ${num(r.naive, 4)}: sai khi các lá không đồng khả năng.`,
  observe: 'Vì sao đếm số lá không cho đúng xác suất? Tần suất thay đổi thế nào khi tăng số lần thử?',
  lab: {
    same: ['event', 's'],
    good: (r, { event, s }) => event.length > 0 && event.length < 8 && s > 0 && s < 1 && Math.abs(r.naive - r.probability) > 0.01,
    task: (r, { event, s }) => `Biến cố: ${event.length ? event.join(', ') : 'chưa có lá nào'}. Đồng xu đầu ra S với xác suất ${num(s)}.`,
    track: (r, { event, s }) => [['P(biến cố)', n4(r.probability)], ['Một lá nhánh S', n4(s / 2)], ['Một lá nhánh N', n4((1 - s) / 6)], ['Tổng tám lá', n4(r.total)], ['Đếm lá chia 8', `${event.length}/8 = ${n4(r.naive)}`], ['Tần suất mô phỏng', pct(r.observed)]],
    say: (r, p, before, key) => ({
      s: () => ({ did: `P(ra S) từ ${num(before.p.s)} thành ${num(p.s)}: P(biến cố) ${shift(before.r.probability, r.probability)}.`, why: `Nhân dọc nhánh: mỗi lá nhánh S nặng ${num(p.s)} × 1/2, mỗi lá nhánh N nặng ${num(1 - p.s)} × 1/6. Tổng tám lá vẫn bằng 1.`, mean: Math.abs(p.s - 0.25) < 1e-9 ? 'Đây là mức duy nhất mà tám lá cùng nặng 1/8, nên đếm lá mới cho kết quả đúng.' : 'Cùng số lá, nhưng xác suất đi theo nhánh nặng hơn.' }),
      event: () => ({ did: `Biến cố giờ gồm ${p.event.length} lá: ${p.event.join(', ') || 'không lá nào'}. P = ${n4(r.probability)}.`, why: 'Các lá rời nhau nên chỉ cần cộng trọng số của lá được chọn.', mean: `Đếm lá cho ${p.event.length}/8 = ${n4(r.naive)}${Math.abs(r.naive - r.probability) < 1e-9 ? ', lần này trùng vì các phần nặng nhẹ bù nhau.' : ', khác xác suất thật.'}` }),
      trials: () => ({ did: `Thử ${p.trials} lần thay vì ${before.p.trials}: tần suất ${pct(before.r.observed)} → ${pct(r.observed)}.`, why: `Xác suất theo cây giữ nguyên ${n4(r.probability)}: thêm lượt thử không đổi cây. Cùng seed nên các lượt đầu y như cũ.`, mean: 'Tần suất là dữ liệu, xác suất là mô hình.' }),
      seed: () => ({ did: `Đổi sang lượt mô phỏng ${p.seed}: tần suất ${pct(before.r.observed)} → ${pct(r.observed)}.`, why: `Cây không đổi nên xác suất vẫn ${n4(r.probability)}; chỉ kết quả ngẫu nhiên khác đi.`, mean: '' })
    }[before && key]?.() || { did: `Biến cố ${p.event.join(', ') || 'rỗng'} có xác suất ${n4(r.probability)}.`, why: 'Đổi từng thứ một và xem cột “Trước” với “Bây giờ”.', mean: '' }),
    solve: (r, p) => [`Dữ kiện: P(S) = ${num(p.s)}, nên P(N) = ${num(1 - p.s)}.`, `Nhân dọc nhánh: lá SS, SN nặng ${n4(p.s / 2)}; lá N1 đến N6 nặng ${n4((1 - p.s) / 6)}.`,
      `Cộng các lá của biến cố: ${r.leaves.filter((l) => p.event.includes(l.id)).map((l) => n4(l.p)).join(' + ')} = ${n4(r.probability)}.`, `Tự kiểm: tổng cả tám lá là ${n4(r.total)}.`]
  }
};

/* 1.2 — 4 miền của hai biến cố */
const REGIONS = [['ab', 'A∩B (cả hai)'], ['a', 'chỉ A'], ['b', 'chỉ B'], ['none', 'ngoài A và B']];
const REGION_CLS = { ab: 'a', a: 'b', b: 'c', none: 'd' };
const REGION_MARK = { ab: '●', a: 'A', b: 'B', none: '·' };
const EXPRESSIONS = {
  and: { text: 'A ∩ B (cả hai)', set: ['ab'] },
  or: { text: 'A ∪ B (ít nhất một)', set: ['ab', 'a', 'b'] },
  aonly: { text: 'A ∖ B (chỉ A)', set: ['a'] },
  bonly: { text: 'B ∖ A (chỉ B)', set: ['b'] },
  xor: { text: 'A △ B (đúng một trong hai)', set: ['a', 'b'] },
  nor: { text: '(A ∪ B)ᶜ (không cái nào)', set: ['none'] },
  notboth: { text: '(A ∩ B)ᶜ (không đồng thời cả hai)', set: ['a', 'b', 'none'] }
};
/** Bối cảnh của đề; mọi bối cảnh đều nhận phần giao từ 0 đến 25. */
export const EVENT_SCENES = [
  { N: 60, a: 30, b: 25, A: 'CLB AI', B: 'CLB Web', unit: 'sinh viên', who: 'bạn', act: 'tham gia' },
  { N: 80, a: 45, b: 28, A: 'cần vá bảo mật', B: 'cần thay pin', unit: 'máy', who: 'máy', act: 'thuộc nhóm' },
  { N: 100, a: 50, b: 35, A: 'giao trễ', B: 'đóng gói lỗi', unit: 'đơn hàng', who: 'đơn', act: 'thuộc nhóm' },
  { N: 72, a: 32, b: 27, A: 'học buổi sáng', B: 'học buổi tối', unit: 'học viên', who: 'người', act: 'thuộc nhóm' }
];
/** Lời giải bằng chữ cho từng biểu thức, tính từ dữ kiện của đề. */
const expressionLine = (expr, { scene: s, counts: c, size }) => ({
  and: `Chỉ đếm phần chung: ${c.ab} ${s.who}.`,
  or: c.ab === 0 ? `Hai nhóm không có ${s.who} chung nên cộng ${s.a} và ${s.b} được ${size}.` : `${s.a} + ${s.b} − ${c.ab} = ${size} ${s.who}. Trừ ${c.ab} vì các ${s.who} ${s.act} cả hai đã được đếm hai lần.`,
  aonly: `${s.a} − ${c.ab} = ${size} ${s.who}. Bỏ phần chung ra khỏi A.`,
  bonly: `${s.b} − ${c.ab} = ${size} ${s.who}. Bỏ phần chung ra khỏi B.`,
  xor: `${c.a} + ${c.b} = ${size} ${s.who}. Phần chung không được tính.`,
  nor: `${s.N} − (${s.a} + ${s.b} − ${c.ab}) = ${size} ${s.who}. Đây là phần ngoài hợp.`,
  notboth: `${s.N} − ${c.ab} = ${size} ${s.who}. Chỉ loại những ${s.who} ${s.act} cả hai.`
}[expr]);
const nameOf = (id) => REGIONS.find(([k]) => k === id)[1];

const eventAlgebra = {
  id: 'ch01-event-algebra',
  title: '“Hoặc”, “chỉ một”, “không cả hai” khác nhau thế nào?',
  intro: 'A và B chia toàn bộ thành bốn miền rời nhau. Đổi số phần tử ở cả hai, đổi biểu thức, rồi xem miền nào được tính.',
  controls: [
    { ...range('joint', 'Số phần tử ở cả hai nhóm (t)', 0, 35, 1, 12), bounds: ({ scene = 0 }) => { const s = EVENT_SCENES[scene]; return [Math.max(0, s.a + s.b - s.N), Math.min(s.a, s.b)]; } },
    select('expr', 'Biểu thức', Object.entries(EXPRESSIONS).map(([k, v]) => [k, v.text]), 'and'),
    hidden('scene', EVENT_SCENES.map((_, i) => [i]))
  ],
  model: ({ joint, expr, scene = 0 }) => {
    const s = EVENT_SCENES[scene];
    sizeGuard(joint >= Math.max(0, s.a + s.b - s.N) && joint <= Math.min(s.a, s.b), `Phần chung phải từ ${Math.max(0, s.a + s.b - s.N)} đến ${Math.min(s.a, s.b)}.`);
    const counts = { ab: joint, a: s.a - joint, b: s.b - joint, none: s.N - s.a - s.b + joint };
    return { scene: s, counts, set: EXPRESSIONS[expr].set, size: sum(EXPRESSIONS[expr].set.map((k) => counts[k])) };
  },
  view: (r, p, shown, { view = 'grid', pick: picked = [] } = {}) => {
    const { scene: s, counts, set } = r;
    const hot = (id) => shown && set.includes(id);
    const cool = (id) => shown && !set.includes(id);
    const text = (id) => (shown || id === 'ab' ? String(counts[id]) : '?');
    const name = `Hai nhóm A: ${s.A}, B: ${s.B}, trong ${s.N} ${s.unit}`;
    const draws = {
      venn: () => `${venn(REGIONS.map(([id]) => ({ id, cls: REGION_CLS[id], text: text(id), hot: hot(id), dim: cool(id), empty: shown && counts[id] === 0, picked: picked.includes(id) })),
        { nameA: `A: ${s.A} (${s.a})`, nameB: `B: ${s.B} (${s.b})`, label: shown ? `${name}. ${REGIONS.map(([id, label]) => `${label} ${counts[id]}${set.includes(id) ? ', được tính' : ''}`).join('; ')}` : `${name}. Bốn miền chưa điền số.` })}
        ${note('Diện tích chỉ để minh họa, không theo tỷ lệ. Miền rỗng ghi 0 và không tô màu.')}`,
      grid: () => cells(REGIONS.map(([id, label]) => ({ id, count: counts[id], cls: REGION_CLS[id], mark: REGION_MARK[id], label, dim: shown ? cool(id) : picked.length > 0 && !picked.includes(id) })),
        { cols: s.N % 12 === 0 ? 12 : 10, unit: s.unit, quiet: !shown, label: `${name}. Mỗi ô là một ${s.who}` }),
      table: () => {
        const at = { '0.1': 'ab', '0.2': 'a', '1.1': 'b', '1.2': 'none' };
        return table(['', 'Thuộc B', 'Không thuộc B', 'Tổng'], [
          ['Thuộc A', text('ab'), text('a'), s.a], ['Không thuộc A', text('b'), text('none'), s.N - s.a], ['Tổng', s.b, s.N - s.b, s.N]
        ], `A: ${s.A}. B: ${s.B}.`, (i, j) => { const id = at[`${i}.${j}`]; return !id ? '' : hot(id) ? 'hot' : cool(id) ? 'cool' : picked.includes(id) ? 'picked' : ''; });
      }
    };
    return `${draws[view]()}${shown ? note(`${EXPRESSIONS[p.expr].text}: <strong>${r.size}</strong> trong ${s.N} ${s.unit} được tô, ${s.N - r.size} ${s.who} mờ đi.`) : ''}`;
  },
  fields: [
    { key: 'regions', type: 'set', label: 'Biểu thức gồm những miền nào?', options: REGIONS, answer: (r) => r.set },
    { key: 'count', type: 'count', label: 'Có bao nhiêu phần tử?', placeholder: 'Nhập số đếm, không phải xác suất', max: (r) => r.scene.N, unit: (r) => r.scene.unit, answer: (r) => r.size,
      near: (r, p) => {
        const { scene: s, counts: c } = r;
        return [
          ...(p.expr === 'or' ? [[s.a + s.b, `${s.a + s.b} là ${s.a} + ${s.b}. Hãy kiểm lại phần chung: ${c.ab} ${s.who} ấy có thể đã bị đếm hai lần.`], [c.ab, `${c.ab} là phần chung. Hợp còn cần ${c.a} ${s.who} chỉ ${s.A} và ${c.b} ${s.who} chỉ ${s.B}.`], [c.a + c.b, `${c.a + c.b} đã bỏ mất ${c.ab} ${s.who} thuộc cả hai; họ vẫn thuộc “ít nhất một”.`]] : []),
          ...(p.expr === 'nor' ? [[s.N - c.ab, `${s.N - c.ab} là số không đồng thời cả hai. Trong đó còn ${c.a + c.b} ${s.who} chỉ thuộc một nhóm.`], [s.N - s.a - s.b, `${s.N} − ${s.a} − ${s.b} đã trừ phần chung hai lần.`]] : []),
          ...(p.expr === 'notboth' ? [[c.none, `${c.none} là số không thuộc nhóm nào. Còn thiếu ${c.a + c.b} ${s.who} chỉ thuộc một nhóm.`]] : []),
          ...(p.expr === 'xor' ? [[r.size + c.ab, `${r.size + c.ab} là hợp, còn gồm cả phần chung.`]] : []),
          ...(p.expr === 'aonly' ? [[s.a, `${s.a} là cả nhóm A, còn lẫn phần chung.`], [c.b, `${c.b} là chỉ B, tức chiều ngược lại.`]] : []),
          ...(p.expr === 'bonly' ? [[s.b, `${s.b} là cả nhóm B, còn lẫn phần chung.`], [c.a, `${c.a} là chỉ A, tức chiều ngược lại.`]] : []),
          ...(p.expr === 'and' ? [[c.a + c.b + c.ab, 'Đó là hợp, tức “ít nhất một”, không phải “cả hai”.']] : [])
        ];
      } }
  ],
  explain: (r, p) => `${EXPRESSIONS[p.expr].text} gồm ${r.set.map(nameOf).join(', ')} = ${r.size} ${r.scene.unit}.`,
  observe: 'So “không cái nào” với “không cả hai cùng lúc”: khác nhau ở những miền nào?',
  lab: {
    views: [['venn', 'Sơ đồ Venn'], ['grid', 'Lưới ô'], ['table', 'Bảng 2×2']],
    current: ['joint', 'scene'],
    good: (r, { joint }) => joint > 0,
    part: (id, r) => `${r.counts[id]} ${r.scene.who}`,
    task: ({ scene: s, counts }, p) => `${s.N} ${s.unit}: A = ${s.A} (${s.a}), B = ${s.B} (${s.b}), thuộc cả hai: ${counts.ab}. Đang xét: ${EXPRESSIONS[p.expr].text}.`,
    track: (r) => [['Số phần tử được tính', String(r.size)], ...REGIONS.map(([id, label]) => [label, String(r.counts[id])]), ['|A|', String(r.scene.a)], ['|B|', String(r.scene.b)], ['Tổng bốn miền', String(sum(Object.values(r.counts)))]],
    say: (r, p, before, key) => {
      const line = expressionLine(p.expr, r);
      if (before && key === 'expr') {
        const added = r.set.filter((id) => !before.r.set.includes(id)); const gone = before.r.set.filter((id) => !r.set.includes(id));
        const list = (ids) => ids.map((id) => `${nameOf(id)} (${r.counts[id]})`).join(', ');
        return { did: `${line}`, why: `So với ${EXPRESSIONS[before.p.expr].text}: ${[added.length ? `thêm ${list(added)}` : '', gone.length ? `bỏ ${list(gone)}` : ''].filter(Boolean).join('; ')}. Số được tô ${before.r.size} → ${r.size}.`,
          mean: 'Chỉ câu hỏi đổi. Không ai chuyển nhóm nên bốn miền và màu của chúng giữ nguyên.' };
      }
      if (before && key === 'joint') {
        return { did: `Phần chung ${before.p.joint} → ${p.joint}. ${line}`,
          why: `|A| = ${r.scene.a} và |B| = ${r.scene.b} giữ nguyên, nên mỗi ${r.scene.who} thêm vào phần chung là một ${r.scene.who} rời khỏi cả “chỉ A” lẫn “chỉ B”, và phần ngoài tăng một.`,
          mean: `Số được tính ${shift(before.r.size, r.size, String)}.` };
      }
      return { did: line, why: `Tô sáng: ${r.set.map(nameOf).join(', ')}. Các miền khác mờ đi vì không thuộc biểu thức.`, mean: 'Đổi biểu thức để xem miền nào được thêm, miền nào bị bỏ.' };
    },
    solve: (r, p) => [`Bốn miền: cả hai ${r.counts.ab}; chỉ A = ${r.scene.a} − ${r.counts.ab} = ${r.counts.a}; chỉ B = ${r.scene.b} − ${r.counts.ab} = ${r.counts.b}; ngoài cả hai = ${r.counts.none}.`,
      `${EXPRESSIONS[p.expr].text} gồm: ${r.set.map(nameOf).join(', ')}.`, expressionLine(p.expr, r),
      ...(['nor', 'notboth'].includes(p.expr) ? [`“Không nhóm nào” là ${r.counts.none}, “không đồng thời cả hai” là ${r.scene.N - r.counts.ab}. Chênh ${r.counts.a + r.counts.b} ${r.scene.who}, là những ${r.scene.who} chỉ thuộc một nhóm.`] : []),
      `Tự kiểm: ${Object.values(r.counts).join(' + ')} = ${r.scene.N}.`]
  }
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
const sorted = (s) => [...s].sort().join('');
const groupsOf = (list) => list.reduce((m, s) => m.set(sorted(s), [...(m.get(sorted(s)) || []), s]), new Map());
const factorial = (k) => (k < 2 ? 1 : k * factorial(k - 1));
const ORDER_TEXT = { set: 'lập nhóm, không xét thứ tự', seq: 'phân vai, có thứ tự', circle: 'xếp cả n người quanh bàn tròn' };
const counting = {
  id: 'ch01-counting',
  title: 'Cùng những người đó, vì sao số cách lại khác?',
  intro: 'Đổi hai câu hỏi: thứ tự (vai trò) có quan trọng không, và một người có được chọn lại không. Danh sách liệt kê ngay bên dưới.',
  controls: [
    range('n', 'Số người n', 1, 7, 1, 5),
    { ...range('k', 'Số chỗ k', 1, 4, 1, 2), when: (p) => p.order !== 'circle' },
    select('order', 'Kiểu chọn', [['set', 'Lập nhóm (không xét thứ tự)'], ['seq', 'Phân vai (có thứ tự)'], ['circle', 'Xếp cả n người quanh bàn tròn']]),
    { ...select('repeat', 'Chọn lại', [['no', 'Không được lặp'], ['yes', 'Được lặp']]), when: (p) => p.order !== 'circle' }
  ],
  model: ({ n, k, order, repeat }) => {
    if (order === 'circle') {
      const list = listSelections(n, n, 'seq', false).filter((s) => s.startsWith('A'));
      return { count: list.length, list, ordered: null, formula: `(n − 1)! = ${n - 1}!` };
    }
    sizeGuard(repeat === 'yes' || k <= n, `Không lặp thì không thể chọn ${k} người khác nhau từ ${n} người: có 0 cách.`);
    const formula = { 'seq-no': 'n!/(n−k)!', 'set-no': 'n!/(k!(n−k)!)', 'seq-yes': 'nᵏ', 'set-yes': 'C(n+k−1, k)' }[`${order}-${repeat}`];
    return { count: COUNTERS[`${order}-${repeat}`](n, k), list: listSelections(n, k, order, repeat === 'yes'), ordered: permutations(n, Math.min(k, n)), formula };
  },
  view: (r, { n, k, order, repeat }, shown) => {
    if (!shown) return `${note(order === 'circle' ? `Đề: xếp ${n} người quanh bàn tròn; hai cách chỉ khác nhau do quay bàn được tính là một.` : `Đề: chọn ${k} chỗ từ một nhóm người khác nhau, ${ORDER_TEXT[order]}, ${repeat === 'yes' ? 'được chọn lại' : 'không chọn lại'}.`)}<div class="vl-chips" aria-label="Vài cách chọn đầu tiên">${r.list.slice(0, 3).map((s) => `<span class="vl-token">${s}</span>`).join('')}<span class="vl-token">…</span></div>${note('Chỉ hiện ba cách đầu để bạn hiểu kiểu liệt kê; hãy tự đếm.')}`;
    // Phân vai: gom các dãy cùng thành viên để thấy một nhóm sinh ra bao nhiêu dãy.
    const groups = order === 'seq' && k > 1 ? [...groupsOf(r.list)] : null;
    const shownGroups = groups?.slice(0, 12);
    return `${groups
      ? `<div class="vl-groups">${shownGroups.map(([key, items]) => `<div class="vl-group"><small>nhóm {${[...key].join(', ')}}</small>${items.map((s) => `<span class="vl-token">${s}</span>`).join('')}</div>`).join('')}</div>${groups.length > 12 ? note(`Hiện 12 trong ${groups.length} nhóm, đủ để thấy quy luật.`) : ''}`
      : `<div class="vl-chips" aria-label="Danh sách cách chọn">${r.list.slice(0, 60).map((s) => `<span class="vl-token">${s}</span>`).join('')}${r.list.length > 60 ? '<span class="vl-token">… (chỉ hiện 60 cách đầu)</span>' : ''}</div>`}
    ${groups ? note(`<strong>${groups.length}</strong> nhóm thành viên, <strong>${r.count}</strong> dãy có thứ tự.`) : ''}
    ${order === 'circle' ? note('Quay cả bàn không tạo cách mới, nên cố định bạn A rồi xếp những người còn lại.') : ''}
    ${note(`Công thức: ${r.formula} = <strong>${r.count}</strong>${order === 'set' && repeat === 'no' && k > 1 ? ` = ${r.ordered} dãy / ${k}!` : ''}.`)}`;
  },
  fields: [{ key: 'count', type: 'count', label: 'Có tất cả bao nhiêu cách?', placeholder: 'Nhập số cách, là số nguyên', max: () => 99999, unit: () => 'cách', answer: (r) => r.count,
    near: (r, { n, k, order }) => (order === 'circle' ? [[factorial(n), `${factorial(n)} là số cách xếp thành hàng. Trên bàn tròn, ${n} cách quay của cùng một cách xếp chỉ là một.`]] : [
      ['seq-no', 'xét thứ tự và không cho lặp'], ['set-no', 'không xét thứ tự và không cho lặp'], ['seq-yes', 'xét thứ tự và cho lặp'], ['set-yes', 'không xét thứ tự và cho lặp']
    ].map(([id, text]) => [k <= n || id.endsWith('yes') ? COUNTERS[id](n, k) : NaN, `Con số này khớp với cách đếm ${text}. Hãy đọc lại hai câu hỏi: thứ tự? lặp?`])) }],
  explain: (r) => `${r.formula} = ${r.count}.`,
  observe: 'Khi đổi từ phân vai sang lập nhóm, mỗi nhóm đã bị đếm lặp bao nhiêu lần? Vì sao?',
  lab: {
    good: (r, { n, k, order }) => r.count > 2 && r.count <= 400 && n >= 3 && (order === 'circle' ? n <= 5 : k >= 2),
    task: (r, { n, k, order, repeat }) => (order === 'circle' ? `${n} người ngồi quanh bàn tròn.` : `Chọn ${k} chỗ từ ${n} người: ${ORDER_TEXT[order]}, ${repeat === 'yes' ? 'được lặp' : 'không lặp'}.`),
    track: (r, { n, k, order, repeat }) => [['Số cách', String(r.count)], ['Công thức', r.formula], ...(order === 'circle' ? [] : [['Số dãy có thứ tự', String(repeat === 'yes' ? n ** k : r.ordered)], ['Số nhóm không thứ tự', String(COUNTERS[`set-${repeat}`](n, k))], ['n và k', `${n} và ${k}`]])],
    say: (r, p, before, key) => {
      const base = { did: `${r.count} cách: ${r.formula}.`, why: '', mean: '' };
      if (!before || p.order === 'circle' || before.p.order === 'circle') return { ...base, why: p.order === 'circle' ? 'Quay cả bàn không tạo cách mới, nên giữ yên một người rồi xếp những người còn lại.' : 'Mỗi ô là một cách chọn.' };
      const same = p.repeat === 'no';
      return {
        order: { did: `${before.r.count} → ${r.count} cách khi ${p.order === 'seq' ? 'tính thứ tự' : 'bỏ thứ tự'}.`, why: same ? `Cùng ${p.n} người và ${p.k} chỗ. Mỗi nhóm ${p.k} người xếp được ${p.k}! = ${factorial(p.k)} thứ tự, nên hai số đếm hơn kém nhau đúng ${factorial(p.k)} lần.` : `Khi được lặp, nhóm có phần tử trùng sinh ít dãy hơn, nên tỷ số không còn bằng ${p.k}!.`, mean: 'Hỏi: đổi chỗ hai người có tạo ra phương án mới không?' },
        repeat: { did: `${before.r.count} → ${r.count} cách khi ${p.repeat === 'yes' ? 'cho lặp' : 'cấm lặp'}.`, why: p.repeat === 'yes' ? `Chỗ sau vẫn có đủ ${p.n} lựa chọn vì người vừa chọn được chọn lại.` : 'Mỗi chỗ sau mất một lựa chọn vì người đã chọn không quay lại.', mean: 'Mã số thường cho lặp, danh sách thành viên thì không.' },
        n: { did: `n từ ${before.p.n} thành ${p.n}: ${before.r.count} → ${r.count} cách.`, why: same && p.order === 'set' ? `Tỷ số giữa phân vai và lập nhóm vẫn là ${p.k}! = ${factorial(p.k)}, vì tỷ số này chỉ phụ thuộc k.` : 'Thêm người thì mỗi chỗ có thêm lựa chọn.', mean: '' },
        k: { did: `k từ ${before.p.k} thành ${p.k}: ${before.r.count} → ${r.count} cách.`, why: same ? `Mỗi nhóm giờ ứng với ${p.k}! = ${factorial(p.k)} cách phân vai.` : 'Thêm chỗ là thêm một thừa số.', mean: '' }
      }[key] || base;
    },
    solve: (r, { n, k, order, repeat }) => (order === 'circle'
      ? [`Quay bàn không tạo cách mới, nên giữ yên một người.`, `Xếp ${n - 1} người còn lại: ${n - 1}! = ${r.count}.`, `Tự kiểm: ${n}! / ${n} = ${factorial(n) / n}.`]
      : [`Hỏi thứ tự: ${order === 'seq' ? 'có, đổi chỗ là phương án khác' : 'không, đổi chỗ vẫn là nhóm cũ'}. Hỏi lặp: ${repeat === 'yes' ? 'có' : 'không'}.`,
        `Công thức hợp với hai câu trả lời: ${r.formula} với n = ${n}, k = ${k}.`, `Kết quả: ${r.count} cách.`,
        order === 'set' && repeat === 'no' ? `Tự kiểm: ${r.ordered} dãy có thứ tự, mỗi nhóm bị đếm ${factorial(k)} lần, ${r.ordered}/${factorial(k)} = ${r.count}.` : 'Tự kiểm: thử với hai người và hai chỗ, liệt kê bằng tay.'])
  }
};

/* 1.4 — vòng quay có trọng số */
const REGION_IDS = ['1', '2', '3', '4'];
const REGION_COLORS = ['a', 'b', 'c', 'd'];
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
  view: (r, p, shown) => `${bars(r.freq.map((f, i) => ({ label: `vùng ${i + 1}`, value: f, cls: REGION_COLORS[i], text: pct(f), target: shown ? r.probs[i] : NaN })), { label: `Tần suất sau ${p.trials} lần quay`, max: 1 })}
    ${shown ? note('Cột là tần suất quay được. Vạch ngang đậm là xác suất theo mô hình.') : ''}
    ${table(['Vùng', 'Trọng số', 'Tần suất', 'Xác suất mô hình'], r.probs.map((q, i) => [i + 1, p[`w${i + 1}`], pct(r.freq[i]), shown ? num(q, 4) : '?']))}`,
  fields: [{ key: 'p', label: 'P(vùng 1 hoặc vùng 4) theo mô hình = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.oneOrFour,
    near: (r) => [[r.freq[0] + r.freq[3], 'Con số này bằng tần suất quan sát. Câu hỏi hỏi xác suất theo mô hình, tính từ trọng số.'], [0.5, '0,5 là 2 vùng trên 4 vùng. Bốn vùng rộng khác nhau nên không đếm vùng được.']] }],
  explain: (r) => `Chuẩn hóa: chia từng trọng số cho ${r.total}; P(1 hoặc 4) = ${num(r.oneOrFour, 4)}. Tần suất chỉ dao động quanh giá trị này, không “bù” ở lượt sau.`,
  observe: 'Tăng số lần quay: tần suất tiến lại gần xác suất có đều đặn không? Lượt trước có làm vùng nào “đến hạn” không?',
  lab: {
    same: REGION_IDS.map((i) => `w${i}`),
    good: (r, p) => p.w1 + p.w4 > 0 && p.w2 + p.w3 > 0 && Math.abs(r.oneOrFour - 0.5) > 0.02,
    task: (r, p) => `Trọng số bốn vùng: ${REGION_IDS.map((i) => p[`w${i}`]).join(' : ')}. Đã quay ${p.trials} lần.`,
    track: (r) => [['P(1 hoặc 4) theo mô hình', n4(r.oneOrFour)], ...r.probs.map((q, i) => [`P(vùng ${i + 1})`, n4(q)]), ['Tổng bốn xác suất', n4(sum(r.probs))], ['Tần suất vùng 1 hoặc 4', pct(r.freq[0] + r.freq[3])], ['Lệch lớn nhất giữa tần suất và mô hình', pct(Math.max(...r.freq.map((f, i) => Math.abs(f - r.probs[i]))))]],
    say: (r, p, before, key) => {
      if (!before) return { did: `Tổng trọng số ${r.total}, nên P(vùng i) = trọng số / ${r.total}.`, why: 'Cột là tần suất quay được, vạch ngang là mô hình.', mean: '' };
      if (key === 'trials') return { did: `Quay ${p.trials} lần thay vì ${before.p.trials}: chỉ tần suất đổi.`, why: 'Xác suất mô hình giữ nguyên vì trọng số không đổi. Seed giữ nguyên nên các lượt đầu y như cũ, chỉ có thêm lượt sau.', mean: 'Nhiều lượt thì lệch thường nhỏ đi, nhưng không giảm đều từng bước.' };
      if (key === 'seed') return { did: `Lượt quay ${p.seed}: tần suất khác, mô hình y nguyên.`, why: 'Seed chỉ chọn chuỗi ngẫu nhiên, không chạm vào trọng số.', mean: 'Hai người quay cùng một vòng có thể ghi hai bảng tần suất khác nhau.' };
      const i = REGION_IDS.indexOf(key.slice(1));
      return { did: `Trọng số vùng ${i + 1} từ ${before.p[key]} thành ${p[key]}: P(vùng ${i + 1}) ${shift(before.r.probs[i], r.probs[i])}.`, why: `Tổng trọng số ${before.r.total} → ${r.total}. Mẫu số đổi nên xác suất của các vùng khác cũng đổi, dù trọng số của chúng giữ nguyên.`, mean: 'Bốn xác suất luôn cộng lại bằng 1.' };
    },
    solve: (r, p) => [`Cộng trọng số: ${REGION_IDS.map((i) => p[`w${i}`]).join(' + ')} = ${r.total}.`, `Vùng 1 và vùng 4 rời nhau: (${p.w1} + ${p.w4}) / ${r.total} = ${n4(r.oneOrFour)}.`, `Tần suất quay được là ${pct(r.freq[0] + r.freq[3])}. Đó là dữ liệu của ${p.trials} lần quay, không phải đáp số của mô hình.`, `Tự kiểm: bốn xác suất cộng lại bằng ${n4(sum(r.probs))}.`]
  }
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
    sizeGuard(joint >= lo && joint <= hi, `Phần giao phải nằm trong [${lo}; ${hi}]: không thể có nhiều lỗi chung hơn số lỗi của từng loại.`);
    const union = a + b - joint;
    return { total, union, exactlyOne: union - joint, neither: total - union, pUnion: union / total, naive: (a + b) / total, bounds: [Math.max(a, b) / total, Math.min(total, a + b) / total] };
  },
  view: (r, p, shown) => `${cells([
    { count: p.joint, cls: 'a', mark: '●', label: 'cả A và B' },
    { count: p.a - p.joint, cls: 'b', mark: 'A', label: 'chỉ A' },
    { count: p.b - p.joint, cls: 'c', mark: 'B', label: 'chỉ B' },
    { count: r.neither, cls: 'd', mark: '·', label: 'không lỗi', dim: shown }
  ], { cols: 25, unit: 'yêu cầu', quiet: !shown, label: `${r.total} yêu cầu, mỗi ô một yêu cầu` })}${shown ? `${bars([{ label: `|A| + |B| = ${p.a + p.b}`, value: p.a + p.b, cls: 'd', text: num(p.a + p.b) }, { label: 'trừ phần giao', value: p.joint, cls: 'e', text: `− ${p.joint}` }, { label: '|A ∪ B|', value: r.union, text: num(r.union) }], { label: 'Từ tổng hai nhóm tới hợp', max: 200 })}
    ${note(`P(A)+P(B) = ${num(r.naive)} đếm phần giao hai lần; P(A∪B) = <strong>${num(r.pUnion)}</strong>. Nếu không biết phần giao, P(A∪B) chỉ biết nằm trong [${num(r.bounds[0])}; ${num(r.bounds[1])}].`)}` : ''}`,
  fields: [
    { key: 'union', label: 'P(A ∪ B) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.pUnion,
      near: (r, p) => [[r.naive, `${num(r.naive)} là P(A) + P(B). Hãy kiểm lại ${p.joint} yêu cầu dính cả hai lỗi: chúng có thể đã bị đếm hai lần.`], [r.exactlyOne / r.total, 'Đây là phần lỗi đúng một loại; “ít nhất một” còn gồm cả phần chung.'], [r.neither / r.total, 'Đây là phần không lỗi, tức biến cố đối.']] },
    { key: 'one', type: 'count', label: 'Số yêu cầu lỗi đúng một loại', placeholder: 'Nhập số yêu cầu, là số nguyên', max: (r) => r.total, unit: () => 'yêu cầu', answer: (r) => r.exactlyOne, near: (r) => [[r.union, `${r.union} là hợp, còn lẫn phần chung.`]] },
    { key: 'none', type: 'count', label: 'Số yêu cầu không lỗi', placeholder: 'Nhập số yêu cầu, là số nguyên', max: (r) => r.total, unit: () => 'yêu cầu', answer: (r) => r.neither, near: (r, p) => [[r.total - p.a - p.b, 'Phép này đã trừ phần chung hai lần.']] }
  ],
  explain: (r) => `Hợp = ${r.union}/${r.total}; đúng một = ${r.exactlyOne}; không lỗi = ${r.neither}.`,
  observe: 'Giữ nguyên A và B, tăng phần giao: hợp đổi thế nào? Vì sao phải trừ một lần phần giao?',
  lab: {
    good: (r, p) => p.joint > 0 && p.joint < Math.min(p.a, p.b) && r.neither > 0,
    task: (r, p) => `${r.total} yêu cầu: ${p.a} lỗi A, ${p.b} lỗi B, ${p.joint} dính cả hai.`,
    track: (r, p) => [['|A| + |B|', String(p.a + p.b)], ['Phần giao', String(p.joint)], ['|A ∪ B|', String(r.union)], ['P(A ∪ B)', n4(r.pUnion)], ['Đúng một loại', String(r.exactlyOne)], ['Không lỗi', String(r.neither)], ['Tổng', String(r.union + r.neither)]],
    say: (r, p, before, key) => {
      if (!before) return { did: `${p.a} + ${p.b} − ${p.joint} = ${r.union} yêu cầu có ít nhất một lỗi.`, why: `Trừ ${p.joint} vì phần chung nằm trong cả |A| lẫn |B|.`, mean: '' };
      if (key === 'joint') {
        return { did: `Phần giao ${before.p.joint} → ${p.joint}: hợp ${before.r.union} → ${r.union}, ${shift(before.r.union, r.union, String)}.`, why: `|A| = ${p.a} và |B| = ${p.b} giữ nguyên. Phần giao đổi bao nhiêu thì hợp đổi ngược lại đúng bấy nhiêu.`, mean: p.joint === 0 ? 'Phần giao bằng 0: hai lỗi xung khắc, lúc này mới được cộng thẳng.' : `Số yêu cầu không lỗi ${shift(before.r.neither, r.neither, String)}.` };
      }
      return { did: `Số lỗi ${key.toUpperCase()} ${before.p[key]} → ${p[key]}: hợp ${before.r.union} → ${r.union}.`, why: 'Phần giao giữ nguyên nên hợp đổi đúng bằng phần vừa thêm hoặc bớt.', mean: '' };
    },
    solve: (r, p) => [`Tách ba phần rời nhau: cả hai ${p.joint}; chỉ A = ${p.a} − ${p.joint} = ${p.a - p.joint}; chỉ B = ${p.b} − ${p.joint} = ${p.b - p.joint}.`, `Ít nhất một lỗi: ${p.a} + ${p.b} − ${p.joint} = ${r.union}, nên P(A ∪ B) = ${r.union}/${r.total} = ${n4(r.pUnion)}.`, `Đúng một loại: ${p.a - p.joint} + ${p.b - p.joint} = ${r.exactlyOne}.`, `Không lỗi là biến cố đối: ${r.total} − ${r.union} = ${r.neither}.`]
  }
};

/* 1.6 — xác suất có điều kiện */
const COND_SCENES = {
  mail: { total: 1000, countA: 200, per: 10, cols: 20, unit: 'email', A: 'spam', notA: 'thư thường', B: 'có link', notB: 'không link', ab: '●', a: 'S', b: 'L' },
  order: { total: 1000, countA: 145, per: 5, cols: 20, unit: 'đơn', A: 'bị hủy', notA: 'giao đủ', B: 'trả trước', notB: 'Trả khi nhận', ab: '●', a: 'H', b: 'O' }
};
const givenText = (g, s) => ({ link: `${s.unit} ${s.B}`, spam: `${s.unit} ${s.A}`, all: `tất cả ${s.total} ${s.unit}` }[g]);
const conditional = {
  id: 'ch01-conditional',
  title: 'Cùng một phần giao, vì sao xác suất khác nhau?',
  intro: 'Chọn nhóm đang biết, rồi tự chỉ ra mẫu số và tử số. Thử cho nhóm điều kiện bằng 0. Bộ đơn hàng là đúng dữ kiện của bài 1.1: 70 đơn trả trước bị hủy, 75 đơn thanh toán khi nhận hàng bị hủy.',
  controls: [
    select('scene', 'Bộ dữ liệu', [['mail', '1.000 email: spam và link'], ['order', '1.000 đơn của bài 1.1: hủy và cách thanh toán']]),
    select('given', 'Đang biết điều gì?', [['link', 'Nhóm B (có link / trả trước)'], ['spam', 'Nhóm A (spam / bị hủy)'], ['all', 'Chưa biết gì (xét tất cả)']]),
    range('countB', 'Số phần tử nhóm B (có link / trả trước)', 0, 1000, 10, 150),
    range('joint', 'Số phần tử thuộc cả A và B', 0, 200, 10, 120)
  ],
  model: ({ given, countB, joint, scene = 'mail', total = 1000, countA = COND_SCENES[scene].countA }) => {
    // Phần giao bị ràng buộc bởi hai biên: kẹp lại để bảng đếm luôn hợp lệ.
    const floor = Math.max(0, Math.ceil((countA + countB - total) / 10) * 10);
    const both = Math.min(Math.min(countA, countB), Math.max(floor, joint));
    computeConditionalTable({ total, countA, countB, joint: both });
    const den = { link: countB, spam: countA, all: total }[given];
    return { s: COND_SCENES[scene], total, countA, countB, joint: both, clamped: both !== joint, num: both, den, value: den === 0 ? null : both / den };
  },
  view: (r, { given }, shown) => {
    const { s } = r;
    const onlyA = r.countA - r.joint; const onlyB = r.countB - r.joint; const none = r.total - r.countA - onlyB;
    const inScope = { link: (a, b) => b, spam: (a) => a, all: () => true }[given];
    const group = (count, a, b, cls, mark, label) => ({ count: count / s.per, cls, mark, label: `${label} (×${s.per} ${s.unit})`, dim: shown && !inScope(a, b) });
    const row = { link: (i, j) => j === 1, spam: (i) => i === 0, all: () => true }[given];
    return `${note(`Mỗi ô = ${s.per} ${s.unit}.${shown ? ' Ô mờ nằm ngoài nhóm đang xét.' : ''}`)}
      ${r.clamped ? note(`Với hai tổng này phần giao chỉ có thể là ${r.joint}; bảng dùng số đó.`) : ''}
      ${cells([
    group(r.joint, true, true, 'a', s.ab, `${s.A}, ${s.B}`),
    group(onlyA, true, false, 'c', s.a, `${s.A}, ${s.notB}`),
    group(onlyB, false, true, 'b', s.b, `${s.notA}, ${s.B}`),
    group(none, false, false, 'd', '·', `${s.notA}, ${s.notB}`)
  ], { cols: s.cols, unit: 'ô' })}
      ${table(['', s.B, s.notB, 'Tổng'], [[s.A, r.joint, onlyA, r.countA], [s.notA, onlyB, none, r.total - r.countA], ['Tổng', r.countB, r.total - r.countB, r.total]], shown ? `Đang xét: ${givenText(given, s)}` : '', (i, j) => (!shown || !j ? '' : row(i, j) ? 'hot' : 'cool'))}
      ${shown ? note(`P(A∩B) = ${num(r.joint / r.total)} · P(${s.A} | ${s.B}) = ${r.joint}/${r.countB} = ${num(r.countB ? r.joint / r.countB : null)} · P(${s.B} | ${s.A}) = ${r.joint}/${r.countA} = ${num(r.joint / r.countA)}`) : ''}`;
  },
  fields: [
    { key: 'den', type: 'count', label: 'Mẫu số: số phần tử trong nhóm đang xét', placeholder: 'Nhập số nguyên', max: (r) => r.total, unit: (r) => r.s.unit, answer: (r) => r.den,
      near: (r) => [[r.total, 'Đây là cả tập. Câu hỏi đã cho biết trước một nhóm.'], [r.countA, `Đây là nhóm ${r.s.A}. Hãy đọc lại điều đã biết.`], [r.countB, `Đây là nhóm ${r.s.B}. Hãy đọc lại điều đã biết.`]] },
    { key: 'num', type: 'count', label: 'Tử số: số phần tử thuộc cả A và B', placeholder: 'Nhập số nguyên', max: (r) => r.total, unit: (r) => r.s.unit, answer: (r) => r.num },
    { key: 'p', label: 'Tỷ lệ phần giao trong nhóm đang xét (gõ “không xác định” nếu không tính được)', placeholder: 'Ví dụ 0,25; 1/4 hoặc không xác định', answer: (r) => r.value,
      near: (r) => [[r.joint / r.total, `${num(r.joint / r.total)} chia cho cả ${r.total}; mẫu số của câu này là ${r.den}.`], [r.countB ? r.joint / r.countB : NaN, `Đây là P(${r.s.A} | ${r.s.B}).`], [r.joint / r.countA, `Đây là P(${r.s.B} | ${r.s.A}), chiều ngược lại.`]] }
  ],
  explain: (r) => (r.value === null ? 'Nhóm điều kiện rỗng nên tỷ số không xác định — không phải bằng 0.' : `${r.num}/${r.den} = ${num(r.value)}.`),
  observe: 'Khi đổi điều kiện từ nhóm B sang nhóm A, tử số và mẫu số đổi thế nào?',
  lab: {
    adjust: (p, key) => (key === 'scene' ? { ...p, ...(p.scene === 'order' ? { countB: 700, joint: 70 } : { countB: 150, joint: 120 }) } : p),
    good: (r, p) => !r.clamped && r.joint > 0 && r.countB > 0 && r.countB < 900 && r.countB !== r.countA && r.joint < Math.min(r.countA, r.countB) && p.joint === r.joint,
    task: (r, p) => `${r.total} ${r.s.unit}: ${r.countA} ${r.s.A}, ${r.countB} ${r.s.B}, ${r.joint} vừa ${r.s.A} vừa ${r.s.B}. Đang xét ${givenText(p.given, r.s)}.`,
    track: (r) => [['Tử số (phần giao)', String(r.num)], ['Mẫu số (nhóm đang xét)', String(r.den)], ['Tỷ lệ', n4(r.value)], ['P(A∩B) trên cả tập', n4(r.joint / r.total)]],
    say: (r, p, before, key) => {
      const now = r.value === null ? `Nhóm đang xét không có ${r.s.unit} nào: ${r.num}/0 không xác định, không phải bằng 0.` : `Trong ${givenText(p.given, r.s)}: ${r.num}/${r.den} = ${pct(r.value)}.`;
      if (!before || key === 'scene') return { did: now, why: p.scene === 'order' ? 'Đây là 1.000 đơn của bài 1.1. Biết đơn thanh toán trước thì chia cho 700; biết đơn bị hủy thì chia cho 145.' : 'Ô sáng là nhóm đang xét, tức mẫu số.', mean: p.scene === 'order' ? 'Câu hỏi “đơn hủy đến từ đâu” chính là chiều ngược mà bài 2.1 (Bayes) sẽ trả lời.' : '' };
      if (key === 'given') return { did: now, why: `Mẫu số ${before.r.den} → ${r.den}. Tử số vẫn là ${r.num} ${r.s.unit} thuộc cả hai nhóm.`, mean: 'Dữ liệu không đổi một ô nào; chỉ nhóm tham chiếu đổi nên tỷ lệ đổi.' };
      if (key === 'countB') return { did: now, why: p.given === 'link' ? `Mẫu số đi theo nhóm B: ${before.r.den} → ${r.den}.` : `Nhóm B đổi ${before.r.countB} → ${r.countB} nhưng nhóm đang xét không phải B, nên mẫu số giữ ${r.den}.`, mean: r.clamped ? `Phần giao bị kéo về ${r.joint} vì không thể vượt hai nhóm chứa nó.` : '' };
      return { did: now, why: `Phần giao ${before.r.joint} → ${r.joint}; mẫu số giữ ${r.den}.`, mean: 'Tử số đổi thì cả hai chiều P(A|B) và P(B|A) cùng đổi, nhưng với hai mẫu số khác nhau.' };
    },
    solve: (r, p) => [`Điều đã biết: ${givenText(p.given, r.s)}. Mẫu số = ${r.den}.`, `Tử số là phần thuộc cả hai nhóm: ${r.num}.`,
      r.value === null ? 'Mẫu số bằng 0 nên phép chia không xác định. Ghi 0 là sai: chưa có trường hợp nào để nói tỷ lệ.' : `${r.num}/${r.den} = ${n4(r.value)}.`,
      `Tự kiểm: P(${r.s.A} | ${r.s.B}) = ${r.joint}/${r.countB} và P(${r.s.B} | ${r.s.A}) = ${r.joint}/${r.countA} dùng hai mẫu số khác nhau.`]
  }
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
    return { n, branch, p1: bad / n, afterBad: second(true), afterGood: second(false), value: event === 'both' ? branch.LL : branch.LT + branch.TL };
  },
  view: (r, { good, bad, replace, event }, shown) => {
    const hit = (id) => (event === 'both' ? id === 'LL' : id === 'LT' || id === 'TL');
    const edge = (v) => (shown ? num(v) : '?');
    const leaf = (id, p) => ({ label: id, edge: edge(p), leaf: shown ? num(r.branch[id], 4) : '', hl: shown && hit(id) });
    const left = replace === 'yes' ? [bad, good] : [bad - 1, good];
    return `${tree([
      { label: 'Lỗi', edge: num(r.p1), hl: shown, children: [leaf('LL', r.afterBad), leaf('LT', 1 - r.afterBad)] },
      { label: 'Tốt', edge: num(1 - r.p1), hl: shown && event === 'one', children: [leaf('TL', r.afterGood), leaf('TT', 1 - r.afterGood)] }
    ], { label: 'Cây rút hai lần (L = lỗi, T = tốt)' })}${shown ? `${note('Hộp ngay trước lần rút thứ hai, nếu lần đầu rút phải linh kiện lỗi:')}${cells([{ count: left[0], cls: 'e', mark: 'L', label: 'lỗi' }, { count: left[1], cls: 'b', mark: 'T', label: 'tốt' }, ...(replace === 'yes' ? [] : [{ count: 1, cls: 'd', mark: '×', label: 'đã lấy ra', dim: true }])], { cols: 12, unit: 'linh kiện', label: 'Hộp trước lần rút thứ hai' })}` : ''}`;
  },
  fields: [
    { key: 'cond', label: 'P(lần 2 lỗi | lần 1 lỗi) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.afterBad,
      near: (r, { bad, replace }) => (replace === 'no' ? [[r.p1, `${n4(r.p1)} là xác suất lúc đầu. Một linh kiện lỗi đã rời hộp nên hộp không còn như cũ.`], [bad / (r.n - 1), 'Mẫu số đã bớt một, nhưng tử số cũng phải bớt một.']] : [[(bad - 1) / (r.n - 1), 'Phép này bớt một linh kiện, chỉ đúng khi không trả lại hộp.']]) },
    { key: 'p', label: 'P(biến cố đã chọn) = ?', placeholder: 'Ví dụ 0,25; 1/4 hoặc 25%', answer: (r) => r.value,
      near: (r, { event }) => (event === 'both' ? [[r.p1 ** 2, 'Con số này bằng P(lỗi) nhân chính nó, tức coi hai lần rút độc lập.']] : [[r.branch.LT, 'Mới tính một thứ tự: lỗi rồi tốt. Còn thứ tự tốt rồi lỗi.'], [r.branch.TL, 'Mới tính một thứ tự: tốt rồi lỗi. Còn thứ tự lỗi rồi tốt.']]) },
    { key: 'ind', type: 'choice', label: 'Hai lần rút có độc lập không?', options: [['yes', 'Độc lập'], ['no', 'Phụ thuộc']], answer: (r) => (Math.abs(r.afterBad - r.p1) < 1e-9 ? 'yes' : 'no') }
  ],
  explain: (r) => `P(lỗi lần 1) = ${num(r.p1, 4)}, P(lỗi lần 2 | lỗi lần 1) = ${num(r.afterBad, 4)}. Xác suất biến cố = ${num(r.value, 4)}.`,
  observe: 'Vì sao rút không hoàn lại làm hai lần phụ thuộc? Khi hộp rất lớn thì sao?',
  lab: {
    good: (r, { bad, good }) => bad >= 2 && good >= 2,
    task: (r, p) => `Hộp ${p.good} tốt, ${p.bad} lỗi. Rút hai lần, ${p.replace === 'yes' ? 'trả lại sau lần đầu' : 'không trả lại'}. Biến cố: ${p.event === 'both' ? 'cả hai đều lỗi' : 'đúng một linh kiện lỗi'}.`,
    track: (r) => [['P(lần 1 lỗi)', n4(r.p1)], ['P(lần 2 lỗi | lần 1 lỗi)', n4(r.afterBad)], ['P(lần 2 lỗi | lần 1 tốt)', n4(r.afterGood)], ['P(biến cố)', n4(r.value)], ['Tổng bốn lá', n4(sum(Object.values(r.branch)))]],
    say: (r, p, before, key) => {
      const two = p.replace === 'yes' ? `Trả lại nên hộp trở về như cũ: nhánh sau vẫn là ${p.bad}/${r.n}.` : `Không trả lại: sau một linh kiện lỗi, hộp còn ${p.bad - 1} lỗi trong ${r.n - 1}. Sau một linh kiện tốt, còn ${p.bad} lỗi trong ${r.n - 1}.`;
      if (!before) return { did: `P(lần 2 lỗi | lần 1 lỗi) = ${n4(r.afterBad)}, P(lần 1 lỗi) = ${n4(r.p1)}.`, why: two, mean: '' };
      if (key === 'replace') return { did: `${p.replace === 'yes' ? 'Có' : 'Không'} hoàn lại: nhánh thứ hai ${n4(before.r.afterBad)} → ${n4(r.afterBad)}, P(biến cố) ${n4(before.r.value)} → ${n4(r.value)}.`, why: `${two} Nhánh thứ nhất giữ ${n4(r.p1)}.`, mean: p.replace === 'yes' ? 'Hai nhánh sau bằng nhau, nên biết lần 1 không giúp đoán lần 2: độc lập.' : 'Hai nhánh sau khác nhau, nên lần 2 phụ thuộc lần 1.' };
      if (key === 'event') return { did: `Biến cố “${p.event === 'both' ? 'cả hai lỗi' : 'đúng một lỗi'}”: P = ${n4(r.value)}.`, why: p.event === 'both' ? 'Chỉ một lá LL.' : 'Hai lá rời nhau LT và TL: phải cộng cả hai thứ tự.', mean: 'Cây không đổi, chỉ đổi lá được tô.' };
      return { did: `Hộp giờ có ${p.good} tốt, ${p.bad} lỗi: P(lần 1 lỗi) ${shift(before.r.p1, r.p1)}.`, why: two, mean: p.replace === 'no' ? `Chênh giữa hai nhánh sau là ${n4(Math.abs(r.afterGood - r.afterBad))}; hộp càng lớn, chênh càng nhỏ.` : '' };
    },
    solve: (r, p) => [`P(lần 1 lỗi) = ${p.bad}/${r.n} = ${n4(r.p1)}.`, p.replace === 'yes' ? `Trả lại nên P(lần 2 lỗi | lần 1 lỗi) vẫn là ${p.bad}/${r.n} = ${n4(r.afterBad)}.` : `Còn ${p.bad - 1} lỗi trong ${r.n - 1}: P(lần 2 lỗi | lần 1 lỗi) = ${n4(r.afterBad)}.`,
      p.event === 'both' ? `Nhân dọc nhánh LL: ${n4(r.p1)} × ${n4(r.afterBad)} = ${n4(r.value)}.` : `Hai thứ tự: LT ${n4(r.branch.LT)} + TL ${n4(r.branch.TL)} = ${n4(r.value)}.`,
      `So nhánh sau với nhánh đầu: ${n4(r.afterBad)} và ${n4(r.p1)} ${Math.abs(r.afterBad - r.p1) < 1e-9 ? 'bằng nhau nên độc lập' : 'khác nhau nên phụ thuộc'}.`]
  }
};

/* 1.8 — phân hoạch và xác suất đầy đủ */
const SOURCES = ['A', 'B', 'C'];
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
  view: (r, p, shown) => `${tree(SOURCES.map((name, i) => ({
    label: name, edge: pct(r.mix[i], 0), hl: true,
    children: [{ label: 'lỗi', edge: pct(r.rates[i], 0), leaf: shown ? num(r.joints[i], 4) : '', hl: true }, { label: 'tốt', edge: pct(1 - r.rates[i], 0), leaf: '', hl: false }]
  })), { label: 'Cây phân hoạch' })}
    ${shown ? bars([...r.joints.map((v, i) => ({ label: `góp từ ${SOURCES[i]}`, value: v, cls: REGION_COLORS[i], text: num(v, 4) })), { label: 'P(lỗi)', value: r.total, cls: 'e', text: num(r.total, 4) }], { label: 'Đóng góp vào tỷ lệ lỗi chung', max: 0.2 }) : ''}
    ${table(['Nguồn', 'Trong 1.000 sản phẩm', 'Số lỗi kỳ vọng'], [...SOURCES.map((name, i) => [name, num(r.mix[i] * 1000, 0), shown ? num(r.joints[i] * 1000, 1) : '?']), ['Tổng', '1.000', shown ? num(r.total * 1000, 1) : '?']])}`,
  fields: [
    { key: 'p', label: 'P(một sản phẩm bất kỳ bị lỗi) = ?', placeholder: 'Ví dụ 0,034 hoặc 3,4%', answer: (r) => r.total,
      near: (r) => [[r.naive, `${n4(r.naive)} là trung bình cộng ba tỷ lệ. Ba nguồn không cung cấp lượng hàng bằng nhau.`], [sum(r.rates), 'Đây là tổng ba tỷ lệ lỗi, chưa nhân tỷ trọng.']] },
    { key: 'post', label: 'P(đến từ nguồn C | bị lỗi) = ? (gõ “không xác định” nếu không có lỗi)', placeholder: 'Ví dụ 0,25 hoặc không xác định', answer: (r) => (r.total ? r.joints[2] / r.total : null),
      near: (r) => [[r.rates[2], 'Đây là P(lỗi | nguồn C), chiều ngược lại.'], [r.joints[2], 'Đây là P(nguồn C và lỗi); còn phải chia cho P(lỗi).'], [r.mix[2], 'Đây là tỷ trọng của C khi chưa biết sản phẩm bị lỗi.']] }
  ],
  explain: (r) => `P(lỗi) = Σ tỷ trọng × tỷ lệ lỗi = ${num(r.total, 4)}; trung bình cộng thô ${num(r.naive, 4)} bỏ qua tỷ trọng.`,
  observe: 'Giữ tỷ lệ lỗi, đổi tỷ trọng: tỷ lệ chung đổi ra sao? Khi nào trung bình cộng mới đúng?',
  lab: {
    good: (r) => r.mix.every((v) => v > 0) && r.rates.every((v) => v > 0) && Math.abs(r.total - r.naive) > 0.004,
    task: (r) => SOURCES.map((s, i) => `${s}: ${pct(r.mix[i], 0)} hàng, lỗi ${pct(r.rates[i], 0)}`).join('; ') + '.',
    track: (r) => [['Tổng tỷ trọng', pct(sum(r.mix), 0)], ...r.joints.map((v, i) => [`Góp từ ${SOURCES[i]}`, n4(v)]), ['P(lỗi) = tổng ba phần góp', n4(r.total)], ['Trung bình cộng ba tỷ lệ', n4(r.naive)], ['P(C | lỗi)', n4(r.total ? r.joints[2] / r.total : null)]],
    say: (r, p, before, key) => {
      const line = `P(lỗi) = ${r.joints.map((v) => n4(v)).join(' + ')} = ${n4(r.total)}.`;
      if (!before) return { did: line, why: 'Mỗi nguồn góp tỷ trọng nhân tỷ lệ lỗi của nó.', mean: '' };
      const i = SOURCES.indexOf(key.slice(1));
      if (key.startsWith('m')) return { did: `Tỷ trọng ${key.slice(1)} ${before.p[key]}% → ${p[key]}%, nguồn C thành ${pct(r.mix[2], 0)}. ${line}`, why: `Ba tỷ lệ lỗi giữ nguyên nên trung bình cộng vẫn ${n4(r.naive)}, nhưng P(lỗi) ${shift(before.r.total, r.total)}.`, mean: 'Tỷ lệ chung đổi chỉ vì cơ cấu nguồn đổi, dù không nguồn nào tốt lên hay xấu đi.' };
      return { did: `Tỷ lệ lỗi ${key.slice(1)} ${before.p[key]}% → ${p[key]}%. ${line}`, why: `P(lỗi) ${shift(before.r.total, r.total)}: bằng ${pct(r.mix[i], 0)} của phần vừa đổi, vì nguồn ${key.slice(1)} chỉ chiếm chừng đó.`, mean: r.total === 0 ? 'Không còn sản phẩm lỗi nên P(C | lỗi) không xác định.' : '' };
    },
    solve: (r) => [`Ba nguồn rời nhau và phủ hết: ${r.mix.map((v) => pct(v, 0)).join(' + ')} = 100%.`, `Nhân từng nhánh: ${r.mix.map((w, i) => `${num(w)} × ${num(r.rates[i])} = ${n4(r.joints[i])}`).join('; ')}.`, `Cộng lại: P(lỗi) = ${n4(r.total)}.`, r.total ? `Đảo chiều: P(C | lỗi) = ${n4(r.joints[2])} / ${n4(r.total)} = ${n4(r.joints[2] / r.total)}, khác P(lỗi | C) = ${n4(r.rates[2])}.` : 'Không có lỗi nào nên P(C | lỗi) không xác định.']
  }
};

export const CH01_SPECS = [sampleSpace, eventAlgebra, counting, probabilityModel, addition, conditional, independence, totalProbability];
