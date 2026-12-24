// Đợt 01B · MC: máy tính khoa học. Kỳ vọng tính tay hoặc theo công thức đóng, không lấy từ mã. Chạy: node --test tests/v11b-calculator.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, formatNumber, formatFraction, fullText, CalcError } from '../js/modules/calc/engine.js';
import { createCalcSession, createCalcStore, describe } from '../js/modules/calc/session.js';
import { KEYS, KEY_GROUPS, CHAPTER_KEYS, insertText, deleteBack, moveLeft, moveRight, toggleSign } from '../js/modules/calc/keys.js';
import { oneVariable, twoVariables, DISTRIBUTIONS, DIST_BY_KEY } from '../js/modules/calc/stat-dist.js';
import { normalCDF, normalQuantile, studentTCDF, chiSquareCDF } from '../js/modules/distribution.js';

/** Sai số tuyệt đối hoặc tương đối 1e−9 theo đề. */
const near = (got, want, name = '') => assert.ok(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)), `${name}: ${got} ≠ ${want}`);
const value = (text, env) => evaluate(text, env).v;
const errorOf = (text, env) => { try { evaluate(text, env); } catch (e) { return e; } return null; };

test('MC ưu tiên: đủ 5 ca của đề', () => {
  Object.entries({ '2+3×4': 14, '(2+3)×4': 20, '−2²': -4, '(−2)²': 4, '2^3^2': 512, '2^−1': 0.5, '−5C2': -10, '2^3!': 64, '6÷2×3': 9, '10−4−3': 3 })
    .forEach(([t, v]) => near(value(t), v, t));
});

test('MC căn và phân số: đúng cả dạng chính xác lẫn thập phân', () => {
  Object.entries({ '√(9+16)': 5, '∛(−8)': -2, 'ⁿ√(4;81)': 3, 'ⁿ√(3;−27)': -3, '√(2)': 1.4142135623730951, '4⁻¹': 0.25, 'abs(−3,5)': 3.5 }).forEach(([t, v]) => near(value(t), v, t));
  const half = evaluate('1/3+1/6');
  assert.deepEqual([formatFraction(half), formatNumber(half.v)], ['1/2', '0,5']);
  assert.equal(value('0,1+0,2−0,3'), 0);
  assert.equal(formatFraction(evaluate('√(4/9)')), '2/3');
  assert.equal(formatFraction(evaluate('√(2)')), '');
  assert.equal(formatFraction(evaluate('0,125')), '1/8');
});

test('MC khoa học: độ, radian, logarit, phần trăm', () => {
  near(value('sin(30)'), 0.5); near(value('sin(π/2)', { angle: 'RAD' }), 1); near(value('ln(e)'), 1); near(value('log(100)'), 2); near(value('200×15%'), 30);
  near(value('200+10%'), 200.1); near(value('cos(60)'), 0.5); near(value('tan(45)'), 1); near(value('sin⁻¹(0,5)'), 30); near(value('cos⁻¹(−1)'), 180); near(value('tan⁻¹(1)', { angle: 'RAD' }), Math.PI / 4);
  near(value('10^3'), 1000); near(value('e^0'), 1); near(value('1,5E3'), 1500); near(value('2E−3'), 0.002);
  assert.deepEqual(['sin(180)', 'cos(90)', 'sin(−90)', 'cos(720)'].map((t) => value(t)), [0, 0, -1, 1]);
});

test('MC đếm', () => Object.entries({ '0!': 1, '5P2': 20, '5C2': 10, '10C0': 1, 'C(52;5)': 2598960, '20!': 2432902008176640000 }).forEach(([t, v]) => near(value(t), v, t)));

test('MC lỗi: báo đúng chỗ, không trả NaN hay vô cực', () => {
  const at = { '1/0': 1, '√(−1)': 0, 'log(0)': 0, 'tan(90)': 0, '2C3': 1, '(2+3': 0, '2+': 2, '10^400': null, '171!': 3, '1.000,5': 5, '2π': 1, '3(4)': 1, '2 3': 2, 'ln(−1)': 0, '√9': 0, '1,5!': 3, '3!!': 2, 'sin⁻¹(2)': 0, '(−8)^(1/3)': 4, '5C2C1': 3, '1;2': 1, '1/10^400': null, 'C(9;': 4, '2+*3': 2 };
  Object.entries(at).forEach(([t, where]) => {
    const e = errorOf(t);
    assert.ok(e instanceof CalcError, t);
    if (where !== null) assert.equal(e.at, where, `${t}: ${e.message}`);
  });
  assert.ok(errorOf('tan(π/2)', { angle: 'RAD' }));
});

test('MC an toàn: không chạy mã, giới hạn độ dài và độ sâu', () => {
  ['constructor(1)', '__proto__', 'alert(1)', 'toString', '<img>', 'Math.PI', '1;alert(1)', '`1`', `${'('.repeat(60)}1${')'.repeat(60)}`, '9'.repeat(31), '1+'.repeat(150), `${'−'.repeat(60)}1`, '', '   '].forEach((t) => assert.ok(errorOf(t) instanceof CalcError, t.slice(0, 20)));
  const t0 = performance.now();
  errorOf('9999999C5000000'); errorOf('9^9^9^9'); errorOf('99999999!');
  assert.ok(performance.now() - t0 < 200);
});

test('MC STAT: phân biệt mẫu và tổng thể, n = 1, x hằng, y hằng', () => {
  const by = (rows) => Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const s = by(oneVariable([2, 4, 6]));
  near(s.mean, 4); near(s.varP, 8 / 3); near(s.sdS, 2); near(s.median, 4); near(s.sum, 12); near(s.varS, 4);
  const one = by(oneVariable([5]));
  assert.deepEqual([one.varS, one.sdS, one.varP], [null, null, 0]);
  // Tính tay: x̄ = 2, ȳ = 4, Sxx = 2, Sxy = 3, Syy = 6, SSE = 1,5 → b = 1,5; a = 1; r = 3/√12.
  const p = by(twoVariables([[1, 3], [2, 3], [3, 6]]));
  near(p.b, 1.5); near(p.a, 1); near(p.r, 3 / Math.sqrt(12)); near(p.s, Math.sqrt(1.5));
  assert.throws(() => twoVariables([[0.1, 1], [0.1, 2], [0.1, 3]]), /không đổi/);
  assert.equal(by(twoVariables([[1, 0.1], [2, 0.1], [3, 0.1]])).r, null);
  assert.throws(() => twoVariables([[1, 2]]));
});

test('MC DIST: nhị thức, chuẩn, phân vị; mật độ không gọi là xác suất', () => {
  const run = (key, v) => DIST_BY_KEY[key].run(v);
  near(run('binom-pmf', { k: 2, n: 4, p: 0.5 }), 0.375); near(run('binom-cdf', { k: 2, n: 4, p: 0.5 }), 0.6875); near(run('binom-upper', { k: 2, n: 4, p: 0.5 }), 0.6875); near(run('binom-upper', { k: 0, n: 4, p: 0.3 }), 1);
  near(run('norm-cdf', { x: 0, mu: 0, sigma: 1 }), 0.5); near(run('norm-pdf', { x: 0, mu: 0, sigma: 1 }), 1 / Math.sqrt(2 * Math.PI));
  near(run('norm-between', { a: -1.96, b: 1.96, mu: 0, sigma: 1 }), 0.9500042097035593); near(run('norm-upper', { x: 1.96, mu: 0, sigma: 1 }), 0.024997895148220435);
  near(run('norm-inv', { area: 0.975, mu: 10, sigma: 2 }), 10 + 2 * 1.959963984540054);
  assert.equal(DIST_BY_KEY['norm-pdf'].kind, 'mật độ');
  [['binom-pmf', { k: 5, n: 4, p: 0.5 }], ['binom-pmf', { k: 1, n: 4, p: 1.2 }], ['binom-cdf', { k: 1.5, n: 4, p: 0.5 }], ['norm-cdf', { x: 1, mu: 0, sigma: 0 }], ['norm-inv', { area: 1, mu: 0, sigma: 1 }], ['norm-between', { a: 2, b: 1, mu: 0, sigma: 1 }]].forEach(([k, v]) => assert.throws(() => run(k, v), RangeError, k));
  DISTRIBUTIONS.forEach((d) => assert.ok(d.formula && d.tail && d.kind, d.key));
});

test('Phân phối gốc đạt 1e−9 so với công thức đóng', () => {
  near(normalCDF(1.96), 0.9750021048517795); near(normalCDF(-8) / 6.220960574271785e-16, 1); near(normalQuantile(1e-10), -6.361340902404056);
  [0.1, 1, 12.706, 1000].forEach((x) => near(studentTCDF(x, 1), 0.5 + Math.atan(x) / Math.PI, `t1(${x})`));
  [0.5, 3, 40].forEach((x) => near(studentTCDF(x, 2), 0.5 + x / (2 * Math.sqrt(2 + x * x)), `t2(${x})`));
  [0.5, 5, 40].forEach((x) => near(chiSquareCDF(x, 2), 1 - Math.exp(-x / 2), `chi2(${x})`));
});

test('MC từng phím: mỗi phím chèn được dùng trong một phép tính đúng', () => {
  const type = (...ids) => ids.reduce((s, id) => insertText(s, (id.startsWith('^') ? KEYS[id.slice(1)].shift : KEYS[id]).ins), { text: '', caret: 0 }).text;
  const cases = [
    [['sqrt', 'd9', 'close'], 3], [['^sqrt', 'd8', 'close'], 2], [['d5', 'square'], 25], [['d2', '^square'], 8], [['d2', 'power', 'd5'], 32], [['^power', 'd4', 'semicolon', 'd1', 'd6', 'close'], 2],
    [['d4', 'inverse'], 0.25], [['^inverse', 'minus', 'd3', 'close'], 3], [['d1', 'fraction', 'd4'], 0.25], [['ln', '^pi', 'close'], 1], [['^ln', 'd0'], 1], [['log', 'd1', 'd0', 'close'], 1], [['^log', 'd2'], 100],
    [['sin', 'd3', 'd0', 'close'], 0.5], [['^sin', 'd1', 'close'], 90], [['cos', 'd6', 'd0', 'close'], 0.5], [['^cos', 'd0', 'close'], 90], [['tan', 'd4', 'd5', 'close'], 1], [['^tan', 'd1', 'close'], 45], [['pi'], Math.PI],
    [['d5', 'factorial'], 120], [['d5', 'ncr', 'd2'], 10], [['d5', '^ncr', 'd2'], 20], [['phi', 'd0', 'close'], 0.5], [['^phi', 'd0', 'semicolon', 'd1', 'close'], 1 / Math.PI], [['d2', 'exp', 'd3'], 2000], [['ans', 'plus', 'mr'], 12],
    [['d7', 'divide', 'd2'], 3.5], [['d5', 'd0', 'percent'], 0.5], [['open', 'd1', 'plus', 'd2', 'close', 'times', 'd3'], 9], [['d1', 'comma', 'd5', 'minus', 'd1'], 0.5]
  ];
  const env = { ans: evaluate('5'), memory: evaluate('7') };
  cases.forEach(([ids, want]) => near(value(type(...ids), env), want, type(...ids)));
  const used = new Set(cases.flatMap(([ids]) => ids));
  const inserting = Object.values(KEYS).flatMap((k) => [k.ins && k.id, k.shift?.ins && `^${k.id}`]).filter(Boolean);
  assert.deepEqual(inserting.filter((id) => !used.has(id)), []);
  assert.ok(KEY_GROUPS.flatMap((g) => g.keys).every((k) => k.name));
  assert.ok(Object.values(CHAPTER_KEYS).flat().every((id) => KEYS[id]) && Object.keys(CHAPTER_KEYS).length === 8);
});

test('MC sửa văn bản: con trỏ, DEL cả ký hiệu, đổi dấu có ngoặc', () => {
  assert.deepEqual(deleteBack({ text: '2+sin⁻¹(', caret: 8 }), { text: '2+', caret: 2 });
  assert.deepEqual(deleteBack({ text: '', caret: 0 }), { text: '', caret: 0 });
  assert.equal(moveLeft({ text: '√(9', caret: 2 }).caret, 0);
  assert.equal(moveRight({ text: '√(9', caret: 0 }).caret, 2);
  const two = toggleSign({ text: '2', caret: 1 });
  assert.equal(two.text, '(−2)');
  assert.equal(value(insertText(two, '²').text), 4);
  assert.equal(toggleSign(two).text, '2');
  assert.equal(toggleSign({ text: '5+12,5', caret: 6 }).text, '5+(−12,5)');
  assert.equal(toggleSign({ text: '125', caret: 1 }).text, '(−125)');
});

const memoryStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };

test('MC trạng thái: Ans, M, MC, lịch sử, đổi bài, tải lại, hai hồ sơ', () => {
  const storage = memoryStorage();
  const open = (owner, context) => createCalcSession({ owner, context, storage });
  const a = open('sv-1', '1.6');
  a.run('2+3');
  near(a.run('Ans×4').v, 20);
  a.addMemory(a.ans); a.addMemory(evaluate('5'), -1);
  a.setDraft({ expr: '' }); // AC chỉ xóa phép nhập
  near(a.peek('M').v, 15);
  assert.equal(a.history[0].used, 'Ans = 5');
  // Tải lại: cùng bài còn Ans, M, biểu thức; bài khác không thấy kết quả cũ.
  assert.equal(open('sv-1', '1.6').ans.v, 20);
  assert.deepEqual([open('sv-1', '8.6').ans.v, open('sv-1', '8.6').draft.expr], [0, undefined]);
  assert.equal(open('sv-1', '8.6').memory.v, 15);
  assert.equal(a.clearMemory().v, 0);
  assert.equal(open('sv-1', '1.6').memory.v, 0);
  // Hồ sơ khác và lượt thi không thấy lịch sử.
  assert.equal(open('sv-2', '1.6').history.length, 0);
  const exam = createCalcSession({ owner: 'sv-1', context: 'thi', storage, persist: false });
  exam.run('6×7');
  assert.deepEqual([exam.history.length, open('sv-1', '1.6').history.length], [1, 2]);
  // Kết quả chưa làm tròn đi qua Ans và lịch sử.
  a.run('1/3'); near(a.run('Ans×3').v, 1);
  assert.equal(value(fullText(-1 / 3)), -1 / 3);
  a.removeHistory(a.history[0].id); a.clearHistory();
  assert.equal(a.history.length, 0);
});

test('MC trạng thái: lỗi không ghi lịch sử; dữ liệu hỏng và bộ nhớ đầy không làm hỏng máy', () => {
  const storage = memoryStorage();
  const s = createCalcSession({ owner: 'x', context: 'c', storage });
  assert.throws(() => s.run('1/0'));
  assert.equal(s.history.length, 0);
  storage.setItem('statlens_calc_v1', '{hỏng');
  assert.equal(s.ans.v, 0);
  assert.equal(createCalcStore({ getItem: () => null, setItem: () => { throw new Error('đầy'); } }).save('x', {}), false);
  assert.deepEqual(describe(evaluate('1/4')), { decimal: '0,25', fraction: '1/4' });
  assert.deepEqual([1e15, 1234567.891, 1e-9, -0.5, 0].map((v) => formatNumber(v)), ['1E15', '1234567,891', '1E−9', '−0,5', '0']);
});
