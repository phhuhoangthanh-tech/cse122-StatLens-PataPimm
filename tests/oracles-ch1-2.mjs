/** Kỳ vọng độc lập cho các mẫu chương 1 và 2: liệt kê từng trường hợp hoặc cộng số, không dùng công thức của mẫu. */
export const total = (list) => list.reduce((s, v) => s + v, 0);
export const upTo = (n) => Array.from({ length: n }, (_, i) => i);
/** Phân bố của cây nhiều tầng: mỗi nhánh [nhãn, xác suất, nhánh con]; trả danh sách lá [đường đi, xác suất]. */
export const leaves = (nodes, path = '', p = 1) => nodes.flatMap(([label, q, kids]) => (kids ? leaves(kids, `${path}${label}`, p * q) : [[`${path}${label}`, p * q]]));
export const chance = (list, test) => total(list.filter(([path]) => test(path)).map(([, p]) => p));

const deliver = ({ w, a, b }) => leaves([['G', w / 100, [['T', a / 100], ['D', 1 - a / 100]]], ['L', 1 - w / 100, [['T', b / 100], ['D', 1 - b / 100]]]]);
/** Lặp tới lần đạt đầu tiên, tối đa `left` lần. */
const until = (p, left) => [['Đ', p], ['H', 1 - p, ...(left > 1 ? [until(p, left - 1)] : [])]];

export const ORACLE_11 = {
  '1.1-S1-a': (p) => { const l = deliver(p); return { leaf: chance(l, (s) => s === 'GT'), leaf2: chance(l, (s) => s === 'LT'), total: chance(l, (s) => s.endsWith('T')) }; },
  '1.1-S1-b': ({ m, c }) => { const l = leaves([['N', 0.5], ['S', 0.5, upTo(m).map((i) => [String(i + 1).padStart(2, '0'), 1 / m])]]); return { size: l.length, prob: chance(l, (s) => s[0] === 'S' && Number(s.slice(1)) <= c) }; },
  '1.1-S1-c': ({ a, b, c }) => { const all = upTo(a).flatMap((i) => upTo(b).map((j) => [i, j])); return { size: all.length, prob: all.filter(([i, j]) => i === 0 && j < c).length / all.length }; },
  '1.1-S2-a': ({ a, b, x, y, z }) => { const l = leaves([['A', a / 100, [['+', x / 100], ['-', 1 - x / 100]]], ['B', b / 100, [['+', y / 100], ['-', 1 - y / 100]]], ['C', (100 - a - b) / 100, [['+', z / 100], ['-', 1 - z / 100]]]]); return { first: chance(l, (s) => s === 'A+'), total: chance(l, (s) => s.endsWith('+')) }; },
  '1.1-S2-b': ({ x, y }) => { const l = leaves([['1', x / 100], ['q', 1 - x / 100, [['2', y / 100], ['d', 1 - y / 100]]]]); return { size: l.length, second: chance(l, (s) => s === 'q2'), out: chance(l, (s) => s !== 'qd') }; },
  '1.1-S2-c': ({ a, b, c }) => { const slots = upTo(100).map((i) => (i < a ? 0 : i < a + b ? 1 : i < a + b + c ? 2 : 3)); const f = (...k) => slots.filter((s) => k.includes(s)).length / 100; return { rest: f(3), event: f(1, 3) }; },
  '1.1-S3-a': ({ p }) => { const l = leaves(until(p / 100, 3)); return { two: chance(l, (s) => s === 'HĐ'), none: chance(l, (s) => s === 'HHH') }; },
  '1.1-S3-b': ({ w, a, b }) => { const n = 1e4; const quen = n * w / 100; const la = n - quen; return { cutA: (quen * a / 100 - quen * a / 200) / n, cutB: (la * b / 100 - la * b / 200) / n }; },
  '1.1-S3-c': ({ a, b, c }) => { const win = upTo(360).filter((d) => d < a + b + c).length; return { deg: win, prob: win / 360 }; },
  '1.1-F-a': ({ a, b }) => ({ part: upTo(a * 100).filter((i) => i % 100 < b).length / 100 }),
  '1.1-F-b': ({ a, b }) => ({ rest: upTo(100).filter((i) => i >= a + b).length / 100 }),
  '1.1-F-c': ({ n }) => ({ size: new Set(upTo(2 ** n).map((bits) => { const s = upTo(n).map((i) => (bits >> i) & 1); const hit = s.indexOf(1); return hit < 0 ? 'none' : `hit${hit}`; })).size })
};

/** 1.2: dựng từng phần tử với hai cờ thuộc A, thuộc B rồi đếm. */
const crowd = ({ N, a, b, ab }) => upTo(N).map((i) => [i < a, i >= a - ab && i < a - ab + b]);
const many = (list, test) => list.filter(([x, y]) => test(x, y)).length;
const or = (x, y) => x || y; const and = (x, y) => x && y; const nor = (x, y) => !x && !y;
export const ORACLE_12 = {
  '1.2-S1-a': (p) => ({ union: many(crowd(p), or), times: [true, true].filter(Boolean).length }),
  '1.2-S1-b': (p) => ({ onlyA: many(crowd(p), (x, y) => x && !y), one: many(crowd(p), (x, y) => x !== y) }),
  '1.2-S1-c': (p) => ({ union: many(crowd(p), or), none: many(crowd(p), nor) }),
  '1.2-S2-a': (p) => ({ notBoth: many(crowd(p), (x, y) => !(x && y)) }),
  '1.2-S2-b': ({ N, a, b, none }) => { const ab = upTo(Math.min(a, b) + 1).find((k) => many(crowd({ N: N * 2, a, b, ab: k }), or) === N - none); return { union: upTo(N).filter((i) => i >= none).length, both: ab }; },
  '1.2-S2-c': ({ m, k, c }) => { const all = upTo(m).map((i) => [(i + 1) % k === 0, i + 1 >= c]); return { both: many(all, and), prob: many(all, or) / m }; },
  '1.2-S3-d': (p) => ({ check: many(crowd(p), or) }),
  '1.2-S3-a': (p) => ({ or: many(crowd(p), or), free: many(crowd(p), nor) }),
  '1.2-S3-b': (p) => ({ send: many(crowd(p), nor) }),
  '1.2-S3-c': (p) => ({ drop: many(crowd(p), or), clean: many(crowd(p), nor) }),
  '1.2-F-a': ({ a, b, ab, n }) => { const all = crowd({ N: a + b - ab + n, a, b, ab }); return { cross: many(all, and), none: many(all, nor) }; },
  '1.2-F-b': ({ a, b, ab }) => ({ people: new Set([...upTo(a), ...upTo(b).map((i) => i + a - ab)]).size }),
  '1.2-F-c': ({ N, u }) => ({ none: upTo(N).slice(u).length })
};

/** 1.3: liệt kê thật các dãy hoặc nhóm rồi đếm. Đệ quy sinh từng kết quả nên không cần công thức. */
const walk = (n, k, ok, path = [], found = 0) => (path.length === k ? 1 : upTo(n).reduce((s, i) => (ok(path, i) ? s + walk(n, k, ok, [...path, i]) : s), found));
const noRepeat = (path, i) => !path.includes(i); const rising = (path, i) => !path.length || i > path.at(-1); const anyOf = () => true;
const share = (people, m, g) => { // chia nhóm không tên: người nhỏ nhất còn lại luôn mở nhóm mới
  if (!people.length) return 1;
  const [first, ...rest] = people;
  const picks = (from, k) => (k === 0 ? [[]] : from.flatMap((x, i) => picks(from.slice(i + 1), k - 1).map((t) => [x, ...t])));
  return total(picks(rest, g - 1).map((mates) => share(rest.filter((x) => !mates.includes(x)), m - 1, g)));
};
const cached = (fn, memo = new Map()) => (...a) => { const k = a.join(); if (!memo.has(k)) memo.set(k, fn(...a)); return memo.get(k); };
const perms = cached((n, k) => walk(n, k, noRepeat)); const sets = cached((n, k) => walk(n, k, rising)); const words = cached((n, k) => walk(n, k, anyOf));
const plain = cached((m, g) => share(upTo(m * g), m, g));
export const ORACLE_13 = {
  '1.3-S1-a': ({ n }) => ({ roles: perms(n, 3), group: sets(n, 3) }),
  '1.3-S1-b': ({ n, k }) => ({ repeat: words(n, k), distinct: perms(n, k) }),
  '1.3-S1-c': ({ n }) => ({ gifts: perms(n, 2), shakes: total(upTo(n)) }),
  '1.3-S2-a': ({ n, k }) => ({ all: sets(n, k), with: sets(n, k) - sets(n - 1, k) }),
  '1.3-S2-b': ({ m, g }) => ({ named: plain(m, g) * perms(m, m), plain: plain(m, g) }),
  '1.3-S2-c': ({ n, k }) => ({ all: words(n, k), good: perms(n, k), prob: upTo(k).reduce((p, i) => p * (1 - i / n), 1) }),
  '1.3-S3-a': ({ n, k, m, t }) => ({ pre: perms(n, k), hours: total(upTo(m).map(() => perms(n, k) * t)) / 60 }),
  '1.3-S3-b': ({ n }) => { const boxes = upTo(n).flatMap((i) => upTo(n).filter((j) => j >= i).map((j) => [i, j])); return { diff: boxes.filter(([i, j]) => i !== j).length, all: boxes.length }; },
  '1.3-S3-c': ({ n, s }) => { const some = upTo(n).flatMap((i) => upTo(n).filter((j) => j > i).flatMap((j) => upTo(n).filter((k) => k > j).map((k) => [i, j, k]))); return { bad: some.filter((c) => c.every((x) => x >= s)).length, good: some.filter((c) => c.some((x) => x < s)).length }; },
  '1.3-F-a': ({ a, b }) => ({ sets: upTo(a).flatMap(() => upTo(b)).length }),
  '1.3-F-b': ({ n }) => ({ line: perms(n, n) }),
  '1.3-F-c': ({ g }) => ({ groups: g })
};

/** 1.4: chia vòng quay thành các ô bằng nhau hoặc cộng từng nhóm. */
const wheel = (weights) => weights.flatMap((w, i) => upTo(w).map(() => i));
const portion = (weights, i) => { const w = wheel(weights); return w.filter((x) => x === i).length / w.length; };
const mix = (parts) => total(parts.map(([w, r]) => (w / 100) * (r / 100)));
export const ORACLE_14 = {
  '1.4-S1-a': ({ a, b, c, n }) => ({ prob: portion([a, b, c], 0), expect: n - n * portion([a, b, c], 1) - n * portion([a, b, c], 2) }),
  '1.4-S1-b': ({ c, k }) => { const b = upTo(10001).map((i) => i / 1e4).find((x) => Math.abs(c / 100 + x + k * x - 1) < 1e-9); return { small: b, large: 1 - c / 100 - b }; },
  '1.4-S1-c': ({ n, x }) => ({ freq: 1 - (n - x) / n, expect: total(upTo(n).map(() => 1 / 6)) }),
  '1.4-S2-a': ({ r, g, y, add }) => ({ before: portion([r, g, y], 0), after: portion([r + add, g, y], 0) }),
  '1.4-S2-b': ({ m, x, n, y }) => ({ f1: 1 - (m - x) / m, f2: 1 - (n - y) / n }),
  '1.4-S2-c': ({ a, b, c }) => ({ fix: portion([a, b, c], 0) }),
  '1.4-S3-a': ({ a, b, c, n }) => ({ share: portion([a, b, c], 1), load: total(wheel([a, b, c]).filter((i) => i === 1).map(() => n / (a + b + c))) }),
  '1.4-S3-b': ({ n }) => ({ expect: n - n * 0.5, sd: Math.sqrt(n * 0.5 * 0.5) }),
  '1.4-S3-c': ({ a, b, m, w }) => ({ raw: mix([[m, a], [100 - m, b]]), real: mix([[w, a], [100 - w, b]]) }),
  '1.4-F-a': ({ a, b }) => ({ share: portion([a, b], 0) }),
  '1.4-F-b': ({ x, n }) => ({ freq: 1 - (n - x) / n }),
  '1.4-F-c': ({ a, b }) => ({ rest: portion([a, b, 100 - a - b], 2) })
};

/** 1.5: 100 (hoặc 10.000) đối tượng có cờ rồi đếm. */
const pctUnion = (a, b, ab) => many(crowd({ N: 100, a, b, ab }), or) / 100;
export const ORACLE_15 = {
  '1.5-S1-a': ({ a, b, c }) => ({ union: pctUnion(a, b, c), none: many(crowd({ N: 100, a, b, ab: c }), nor) / 100 }),
  '1.5-S1-b': ({ m }) => { const grid = upTo(m).flatMap((i) => upTo(m).map((j) => [i === m - 1, j === m - 1])); return { miss: many(grid, nor), win: many(grid, or) / grid.length }; },
  '1.5-S1-c': ({ a, b, none }) => ({ union: (100 - none) / 100, both: upTo(101).find((c) => c <= Math.min(a, b) && Math.abs(a - c + b - c + c + none - 100) < 1e-9) / 100 }),
  '1.5-S2-a': ({ a, b, d, c }) => ({ 'late-cancel': pctUnion(a, b, 0), 'late-broken': pctUnion(a, d, c) }),
  '1.5-S2-b': ({ a, b }) => { const ok = upTo(101).filter((c) => c <= Math.min(a, b) && a + b - c <= 100); return { low: ok[0] / 100, high: ok.at(-1) / 100 }; },
  '1.5-S2-c': ({ a, b, c, ab, ac, bc, t, out }) => { const u = total([a - ab - ac + t, b - ab - bc + t, c - ac - bc + t, ab - t, ac - t, bc - t, t]); return { union: u, none: out / (u + out) }; },
  '1.5-S3-a': ({ a, b, c, n }) => ({ or: pctUnion(a, b, c), daily: n * pctUnion(a, b, c) }),
  '1.5-S3-b': ({ a, b, none }) => ({ rain: total([100 - none]) / 100, both: (a - (100 - none - b)) / 100 }),
  '1.5-S3-c': ({ a, b, c }) => ({ any: pctUnion(a, b, c), gain: pctUnion(a, b, c) - b / 100 }),
  '1.5-F-a': ({ p }) => ({ not: upTo(100).filter((i) => i >= p).length / 100 }),
  '1.5-F-b': ({ a, b, c }) => ({ either: 1 - portion([a, b, c], 2) }),
  '1.5-F-c': ({ a, b, c }) => ({ people: many(crowd({ N: a + b, a, b, ab: c }), or) })
};

/** 1.7: cây độc lập, đếm cặp có thứ tự khi không trả lại, lũy thừa bằng cách nhân lặp. */
const twice = (n, test) => { const all = upTo(n).flatMap((i) => upTo(n).filter((j) => j !== i).map((j) => [i, j])); return all.filter(([i, j]) => test(i, j)).length / all.length; };
const times = (list) => list.reduce((s, v) => s * v, 1);
export const ORACLE_17 = {
  '1.7-S1-a': ({ a, b }) => { const l = leaves([['x', a / 100, [['x', b / 100], ['o', 1 - b / 100]]], ['o', 1 - a / 100, [['x', b / 100], ['o', 1 - b / 100]]]]); return { both: chance(l, (s) => s === 'xx'), wake: chance(l, (s) => s.includes('o')) }; },
  '1.7-S1-b': (p) => ({ joint: many(crowd(p), and) / p.N, prod: (many(crowd(p), (x) => x) / p.N) * (many(crowd(p), (x, y) => y) / p.N) }),
  '1.7-S1-c': ({ a, b, c }) => ({ joint: 0, prod: portion([a, b, c], 0) * portion([a, b, c], 1) }),
  '1.7-S2-a': ({ n, d }) => ({ second: upTo(n - 1).filter((i) => i < d - 1).length / (n - 1), both: twice(n, (i, j) => i < d && j < d) }),
  '1.7-S2-b': ({ a, b, c }) => { const l = leaves([['o', a / 100, [['o', b / 100, [['o', c / 100], ['x', 1 - c / 100]]], ['x', 1 - b / 100]]], ['x', 1 - a / 100]]); return { all: chance(l, (s) => s === 'ooo'), fail: chance(l, (s) => s.includes('x')) }; },
  '1.7-S2-c': ({ a, b }) => { const j = (a * b) / 1e4; const tv = upTo(101).map((i) => i / 100).find((x) => Math.abs((a / 100) * x - j) < 1e-9); return { tv, any: 1 - (1 - a / 100) * (1 - tv) }; },
  '1.7-S3-a': ({ h, a }) => { const l = leaves([['H', h / 100], ['g', 1 - h / 100, [['x', a / 100, [['x', a / 100], ['o', 1 - a / 100]]], ['o', 1 - a / 100]]]]); return { own: chance(l, (s) => s === 'gxx'), real: chance(l, (s) => s === 'H' || s === 'gxx') }; },
  '1.7-S3-b': ({ p, n, k }) => { const next = (N) => { const list = upTo(N).map((i) => i < (N * p) / 100).slice(1); return list.filter(Boolean).length / list.length; }; return { small: next(n), large: next(n * k) }; },
  '1.7-S3-c': ({ p, k }) => ({ next: portion([p, 100 - p], 0), streak: times(upTo(k).map(() => (100 - p) / 100)) }),
  '1.7-F-a': ({ m, k }) => { const all = upTo(2).flatMap((s) => upTo(m).map((i) => [s, i])); return { both: all.filter(([s, i]) => s === 0 && i < k).length / all.length }; },
  '1.7-F-b': ({ n, d }) => ({ now: upTo(n).slice(1).filter((i) => i < d).length / (n - 1) }),
  '1.7-F-c': ({ a, b }) => ({ area: upTo(100).filter((i) => i % 10 < b && Math.floor(i / 10) < a).length / 100 })
};

/** 1.8: đếm trên một triệu đơn vị quy ước, mỗi nhóm một số nguyên. */
const pool = (rows) => { const n = rows.map(([w]) => w * 1e4); const hit = rows.map(([w, r]) => w * r * 100); return { hit, rate: total(hit) / total(n) }; };
export const ORACLE_18 = {
  '1.8-S1-a': ({ a, b, x, y, z }) => { const p = pool([[a, x], [b, y], [100 - a - b, z]]); return { total: p.rate, leafA: p.hit[0] / 1e6 }; },
  '1.8-S1-b': ({ w, x, y, v }) => { const want = pool([[v, x], [100 - v, y]]).rate; return { now: pool([[w, x], [100 - w, y]]).rate, weight: upTo(101).find((i) => Math.abs(pool([[i, x], [100 - i, y]]).rate - want) < 1e-9) / 100 }; },
  '1.8-S1-c': ({ a, b, x, y }) => { const list = [...upTo(a).map((i) => ['S', i * 100 < a * x]), ...upTo(b).map((i) => ['T', i * 100 < b * y])]; const ok = list.filter(([, pass]) => pass); return { count: ok.length, rate: ok.length / list.length, from: ok.filter(([g]) => g === 'S').length / ok.length }; },
  '1.8-S2-a': ({ x, y, w, v }) => ({ jan: pool([[w, x], [100 - w, y]]).rate, feb: pool([[v, x], [100 - v, y]]).rate }),
  '1.8-S2-b': ({ a, b, x, y, z }) => ({ total: pool([[a, x], [b, y], [100 - a - b, z]]).rate }),
  '1.8-S2-c': ({ a, b, x, y, z }) => { const p = pool([[a, x], [b, y], [100 - a - b, z]]); const left = p.rate - (p.hit[0] + p.hit[1]) / 1e6; return { left, rate: (left * 100) / (100 - a - b) }; },
  '1.8-S3-a': ({ a, b, x, y, z }) => ({ now: pool([[a, x], [b, y], [100 - a - b, z]]).rate, fix1: pool([[a, 2], [b, y], [100 - a - b, z]]).rate }),
  '1.8-S3-b': ({ a, b, x, y, z }) => { const p = pool([[a, x], [b, y], [100 - a - b, z]]); return { total: p.rate, from: 1 - (p.hit[0] + p.hit[1]) / total(p.hit) }; },
  '1.8-S3-c': ({ d, a, b, w, v }) => ({ team1: pool([[w, a], [100 - w, b]]).rate, team2: pool([[v, a - d], [100 - v, b - d]]).rate }),
  '1.8-F-a': ({ a, b, x, y }) => ({ mix: 1 - (a - x + b - y) / (a + b) }),
  '1.8-F-b': ({ a, b, c }) => ({ share: portion([a, b, c], 2) }),
  '1.8-F-c': ({ a, b }) => ({ rest: portion([a, b, 100 - a - b], 2) })
};

/** 2.1: công thức Bayes bằng xác suất (mẫu dùng bảng đếm). */
const bayes = (p, s, f) => (p * s) / (p * s + (100 - p) * f);
export const ORACLE_21 = {
  '2.1-S1-a': ({ N, p, s, f }) => ({ tp: Math.round((N * p * s) / 1e4), fp: Math.round((N * (100 - p) * f) / 1e4), ppv: bayes(p, s, f) }),
  '2.1-S1-b': ({ N, p, s, f }) => ({ neg: Math.round(N * (1 - (p * s + (100 - p) * f) / 1e4)), miss: bayes(p, 100 - s, 100 - f) }),
  '2.1-S1-c': ({ p, r, s, f }) => ({ ppvA: bayes(p, s, f), ppvB: bayes(r, s, f) }),
  '2.1-S2-a': ({ p, s, f }) => ({ acc: (p * s + (100 - p) * (100 - f)) / 1e4, ppv: bayes(p, s, f) }),
  '2.1-S2-b': ({ p, s, f }) => { const once = bayes(p, s, f); return { once, twice: bayes(once * 100, s, f) }; },
  '2.1-S2-c': ({ p, s, f }) => ({ now: bayes(p, s, f), need: (p * s) / (100 - p) / 100 }),
  '2.1-S3-a': ({ p, s1, f1, s2, f2, cn, cp }) => { const cost = (s, f) => Math.round(p * (100 - s) * cn + (100 - p) * f * cp); return { costA: cost(s1, f1), costB: cost(s2, f2) }; },
  '2.1-S3-b': ({ a, b, c, w, v }) => { const l = leaves([['X', w / 100, [['r', a / 10], ['k', 1 - a / 10]]], ['Y', v / 100, [['r', b / 10], ['k', 1 - b / 10]]], ['Z', (100 - w - v) / 100, [['r', c / 10], ['k', 1 - c / 10]]]]); const red = chance(l, (s) => s.endsWith('r')); return { red, postZ: chance(l, (s) => s === 'Zr') / red }; },
  '2.1-S3-c': ({ a, b, p }) => ({ joint: (p / 100) * (a / 100), post: ((p / 100) * (a / 100)) / (b / 100) }),
  '2.1-F-a': ({ p, s }) => ({ count: upTo(1000).filter((i) => i < p * 10).filter((i) => i * 100 < p * 10 * s).length }),
  '2.1-F-b': ({ a, b }) => ({ share: portion([a, b], 0) }),
  '2.1-F-c': ({ a, b }) => ({ row: portion([a, b], 0) })
};

/** 2.2: vòng quay 100 ô theo PMF rồi đếm ô thỏa điều kiện. */
const spins = (list) => wheel([...list, 100 - total(list)]);
const share100 = (list, test) => { const w = spins(list); return w.filter(test).length / w.length; };
const heads = (n) => upTo(2 ** n).map((bits) => upTo(n).filter((i) => (bits >> i) & 1).length);
export const ORACLE_22 = {
  '2.2-S1-a': ({ a, b, c }) => ({ cdf: share100([a, b, c], (x) => x <= 1), tail: share100([a, b, c], (x) => x >= 1) }),
  '2.2-S1-b': ({ a, b, c, d }) => { const w = wheel([a, b, c, d]); return { c: 1 / w.length, tail: w.filter((x) => x >= 2).length / w.length }; },
  '2.2-S1-c': ({ a, b, c }) => ({ jump: share100([a, b, c], (x) => x === 2), range: share100([a, b, c], (x) => x > 1 && x <= 3) }),
  '2.2-S2-a': ({ a, b, c, g }) => ({ f2: share100([a, b, c], (x) => x <= 2), k: upTo(4).find((k) => share100([a, b, c], (x) => x <= k) >= g / 100) }),
  '2.2-S2-b': ({ n, k }) => { const h = heads(n); return { pmf: h.filter((x) => x === k).length / h.length, least: h.filter((x) => x >= 1).length / h.length }; },
  '2.2-S2-c': ({ a, b, c, d }) => ({ closed: share100([a, b, c, d], (x) => x >= 1 && x <= 3), open: share100([a, b, c, d], (x) => x > 1 && x <= 3) }),
  '2.2-S3-a': ({ a, b }) => ({ two: (40 - a - b) / 40 }),
  '2.2-S3-b': ({ a, b, c, s }) => { const short = (k) => share100([a, b, c], (x) => x > k); return { short1: short(1), gain: s * short(1) - s * short(2) }; },
  '2.2-S3-c': ({ a, b, c, d, e, f }) => ({ one: share100([a, b, c], (x) => x >= 2), two: share100([d, e, f], (x) => x >= 2) }),
  '2.2-F-a': ({ a, b, c }) => ({ last: share100([a, b, c], (x) => x === 3) }),
  '2.2-F-b': ({ a, b, c, d }) => ({ cum: wheel([a, b, c, d]).filter((x) => x <= 2).length }),
  '2.2-F-c': ({ k, m }) => ({ count: upTo(m + 1).filter((x) => x > k).length })
};

/** 2.3: tích phân số (điểm giữa, đúng cho hàm bậc nhất). */
const area = (f, lo, hi, n = 2000) => total(upTo(n).map((i) => f(lo + ((i + 0.5) * (hi - lo)) / n))) * ((hi - lo) / n);
const flat = (lo, hi) => (x) => (x >= lo && x <= hi ? 1 / (hi - lo) : 0);
const ramp = (b) => { const mass = area((x) => x, 0, b); return (x) => x / mass; };
export const ORACLE_23 = {
  '2.3-S1-a': ({ b, c }) => ({ height: 1 / area(() => 1, 0, b), tail: area(flat(0, b), c, b) }),
  '2.3-S1-b': ({ a, b, c, d }) => ({ overlap: Math.min(b, d) - Math.max(a, c), prob: area(flat(a, b), c, b) }),
  '2.3-S1-c': ({ b, c }) => ({ height: ramp(b)(c), prob: area(ramp(b), 0, c) }),
  '2.3-S2-a': ({ a, w, q }) => { const cut = upTo(1e4 + 1).map((i) => a + (w * i) / 1e4).find((x) => (a + w - x) / w <= q / 100 + 1e-9); return { early: area(flat(a, a + w), a, a + 2), cut }; },
  '2.3-S2-b': ({ f1, f2, f3 }) => ({ mid: share100([f1, f2 - f1, f3 - f2], (x) => x === 1), dens: share100([f1, f2 - f1, f3 - f2], (x) => x === 2) / 10 }),
  '2.3-S2-c': ({ b, c }) => ({ k: ramp(b)(1), tail: area(ramp(b), c, b) }),
  '2.3-S3-a': ({ a, b, c, d, t }) => ({ tailA: area(flat(a, b), t, b), tailB: area(flat(c, d), t, d) }),
  '2.3-S3-b': ({ b, c, n, x }) => ({ model: area(flat(0, b), c, b), log: 1 - (n - x) / n }),
  '2.3-S3-c': ({ b, w, c }) => ({ exact: area(flat(0, b), c, c), shown: area(flat(0, b), c - w / 2, c + w / 2) }),
  '2.3-F-a': ({ w, h }) => ({ area: area(() => h, 0, w) }),
  '2.3-F-b': ({ b, c }) => ({ left: area(flat(0, b), c, b) }),
  '2.3-F-c': ({ b }) => ({ rate: flat(0, b)(b / 2) })
};

/** 2.4: trải bảng thành danh sách bản ghi {x, y} rồi lọc. */
const records = (rows) => rows.flatMap((r, x) => r.flatMap((n, y) => upTo(n).map(() => ({ x, y }))));
const rate = (all, test) => all.filter(test).length / all.length;
const nine = ({ a, b, c, d, e, f, g, h }) => records([[a, b, c], [d, e, f], [g, h, 100 - a - b - c - d - e - f - g - h]]);
const fromEdges = (r, k, j) => crowd({ N: 100, a: r, b: k, ab: j }).map(([x, y]) => ({ x, y }));
export const ORACLE_24 = {
  '2.4-S1-a': ({ a, b, c, d }) => { const all = records([[a, b], [c, d]]); return { joint: rate(all, (o) => o.x === 1 && o.y === 1), marg: rate(all, (o) => o.y === 1) }; },
  '2.4-S1-b': (p) => ({ sum2: rate(nine(p), (o) => o.x + o.y === 2), margX: rate(nine(p), (o) => o.x === 0) }),
  '2.4-S1-c': ({ a, r, k }) => { const all = fromEdges(r, k, a); return { cell: rate(all, (o) => o.x && !o.y), last: rate(all, (o) => !o.x && !o.y) }; },
  '2.4-S2-a': ({ a, b, c, d, e }) => { const all = records([[a, b, c], [d, e, 200 - a - b - c - d - e]]); return { joint: rate(all, (o) => o.x === 0 && o.y === 0), pass: rate(all, (o) => o.y < 2) }; },
  '2.4-S2-b': ({ r, k, x, y }) => ({ any1: rate(fromEdges(r, k, x), (o) => o.x || o.y), any2: rate(fromEdges(r, k, y), (o) => o.x || o.y) }),
  '2.4-S2-c': (p) => ({ win: rate(nine(p), (o) => o.x > o.y), draw: rate(nine(p), (o) => o.x === o.y) }),
  '2.4-S3-a': ({ a, b, c, d }) => { const all = records([[c, d], [b, a], [0, 0]]); return { joint: rate(all, (o) => o.x === 0 && o.y === 1), dark: rate(all, (o) => o.x === 0) }; },
  '2.4-S3-b': ({ r, k, j }) => ({ any: rate(fromEdges(r, k, j), (o) => o.x || o.y) }),
  '2.4-S3-c': ({ r, k, j }) => ({ one: rate(fromEdges(r, k, j), (o) => o.x !== o.y), fail: rate(fromEdges(r, k, j), (o) => o.x && o.y) }),
  '2.4-F-a': ({ a, b, c, d }) => ({ cross: records([[a, b], [c, d]]).filter((o) => o.x === 1 && o.y === 0).length }),
  '2.4-F-b': ({ a, b, c, d }) => ({ col: records([[a, b], [c, d]]).filter((o) => o.y === 0).length }),
  '2.4-F-c': ({ a, b, c }) => ({ pct: rate(records([[a, b], [c, 60 - a - b - c]]), (o) => o.x === 0 && o.y === 0) })
};

/** 2.5: lọc bản ghi theo điều kiện trước, rồi mới tính tỷ lệ. */
const given = (all, cond, test) => rate(all.filter(cond), test);
export const ORACLE_25 = {
  '2.5-S1-a': ({ a, b, c, d }) => { const all = records([[a, b], [c, d]]); return { bike: given(all, (o) => o.x === 0, (o) => o.y === 0), bus: given(all, (o) => o.x === 1, (o) => o.y === 0) }; },
  '2.5-S1-b': ({ a, b, c, d, e, f }) => { const all = records([[a, b, c], [d, e, f]]); const night = (o) => o.x === 1; return { two: given(all, night, (o) => o.y === 2), atleast: given(all, night, (o) => o.y >= 1) }; },
  '2.5-S1-c': ({ k, u }) => { const all = records([[2 * k, 3 * k + u, 5 * k - u], [2 * k, 3 * k, 5 * k]]); const e = (y) => all.length * rate(all, (o) => o.x === 0) * rate(all, (o) => o.y === y); return { expM: e(1) }; },
  '2.5-S2-a': ({ a, b, c, d }) => { const all = records([[a, b], [c, d]]); return { all: rate(all, (o) => o.y === 1), tv: given(all, (o) => o.x === 1, (o) => o.y === 1) }; },
  '2.5-S2-b': ({ a, b, c, d }) => ({ web: given(records([[a, b], [c, d], [0, 0]]), (o) => o.x === 0, (o) => o.y === 0) }),
  '2.5-S2-c': ({ w, x, y }) => { const l = leaves([['a', w / 100, [['1', x / 100], ['0', 1 - x / 100]]], ['b', 1 - w / 100, [['1', y / 100], ['0', 1 - y / 100]]]]); return { joint: chance(l, (s) => s === 'a1'), marg: chance(l, (s) => s.endsWith('1')) }; },
  '2.5-S3-a': ({ a, b, j }) => { const all = fromEdges(a, b, j); return { naive: rate(all, (o) => o.x) * rate(all, (o) => o.y), real: rate(all, (o) => o.x && o.y) }; },
  '2.5-S3-b': ({ a }) => { const xs = wheel([a, 100 - 2 * a, a]).map((i) => i - 1); return { marg: xs.filter((x) => x * x === 1).length / 100, cond: xs.filter((x) => x === 1).map((x) => x * x).reduce((s, v, _, l) => s + v / l.length, 0) }; },
  '2.5-S3-c': ({ a, b, c, d }) => { const all = records([[a, b], [c, d]]); return { new: given(all, (o) => o.x === 0, (o) => o.y === 0), old: given(all, (o) => o.x === 1, (o) => o.y === 0) }; },
  '2.5-F-a': ({ a, b, c, d }) => ({ row: given(records([[a, b], [c, d]]), (o) => o.x === 0, (o) => o.y === 0) }),
  '2.5-F-b': ({ a, n, b, m }) => ({ rate: given(records([[a, n - a], [b, m - b]]), (o) => o.x === 1, (o) => o.y === 0) }),
  '2.5-F-c': ({ r, k }) => ({ exp: upTo(r * 100).filter((i) => i % 100 < k).length / 100 })
};
