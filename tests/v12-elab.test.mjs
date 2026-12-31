import test from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { baseParams, grid, parseParam, createExperiment, direction, solveGoal, simulate, simulateOrders, coinDie, toCsv } from '../js/modules/curriculum/e-lab.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';

const at = (code, over = {}) => E_SPECS[code].calc({ ...baseParams(E_SPECS[code]), ...over });
const row = (code, over, i) => at(code, over).rows[i][1];
const close = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

test('đúng 42 thí nghiệm khớp registry, mỗi bài đủ thành phần', () => {
  const codes = Object.values(MICRO_LESSONS_BY_ID).map((l) => l.code).sort();
  assert.deepEqual(Object.keys(E_SPECS).sort(), codes);
  Object.entries(E_SPECS).forEach(([code, s]) => {
    ['q', 'y', 'holds', 'rule'].forEach((k) => assert.ok(s[k], `${code} thiếu ${k}`));
    assert.ok(s.errs.length >= 2, code);
    assert.ok(s.controls.some((c) => c.k === s.sweep) && s.controls.some((c) => c.k === s.goal.k) && s.controls.some((c) => c.k === s.predict[0]), code);
  });
  assert.equal(new Set(Object.values(E_SPECS).map((s) => s.q)).size, 42);
});

test('mọi mức của mọi điều khiển và mọi can thiệp cho kết quả hữu hạn hoặc lời giải thích', () => {
  const sound = (code, r) => {
    if (r.err) return assert.ok(r.err.length > 10, code);
    assert.ok(Number.isFinite(r.y), `${code} y=${r.y}`);
    r.rows.forEach(([label, v]) => assert.ok(typeof v === 'string' || Number.isFinite(v), `${code} ${label}=${v}`));
  };
  Object.entries(E_SPECS).forEach(([code, s]) => {
    sound(code, at(code));
    s.controls.forEach((c) => grid(c).forEach((v) => { sound(code, at(code, { [c.k]: v })); assert.equal(parseParam(c, v).value, v, `${code} ${c.k}=${v}`); }));
    s.errs.forEach(([, over]) => {
      Object.entries(over).forEach(([k, v]) => assert.equal(parseParam(s.controls.find((c) => c.k === k), v).value, v, `${code} can thiệp ${k}=${v}`));
      sound(code, at(code, over));
    });
  });
});

test('mỗi thử thách có lời giải và có mức không đạt; mức tối ưu đúng như tính tay', () => {
  Object.entries(E_SPECS).forEach(([code, s]) => {
    const { hits } = solveGoal(s);
    assert.ok(hits.length > 0, `${code} thử thách vô nghiệm`);
    assert.ok(hits.length < grid(s.controls.find((c) => c.k === s.goal.k)).length, `${code} mức nào cũng đạt`);
  });
  const best = { '1.1': 87, '1.8': 67, '2.1': 6, '4.1': 65, '4.3': 85, '4.4': 6, '5.3': 36, '5.4': 32, '6.3': 900, '6.5': 0.9, '7.1': 0.05, '7.2': 248.5, '7.4': 65, '7.5': 900, '8.5': 0.189 };
  Object.entries(best).forEach(([code, v]) => close(solveGoal(E_SPECS[code]).best, v, 1e-9));
  assert.equal(solveGoal(E_SPECS['1.1'], 5).best, 90);
  assert.equal(solveGoal(E_SPECS['2.1'].ext).best, 92);
  assert.equal(solveGoal(E_SPECS['4.2'].ext).best, 65);
  assert.equal(solveGoal(E_SPECS['5.3'].ext).best, 16);
  assert.equal(solveGoal(E_SPECS['7.5'].ext).best, 350);
});

test('bảng kiểm chứng J2 của bài 1.1', () => {
  [[0, 0, 250, 250], [50, 50, 125, 175], [70, 70, 75, 145], [75, 75, 62.5, 137.5], [80, 80, 50, 130], [85, 85, 37.5, 122.5], [86, 86, 35, 121], [87, 87, 32.5, 119.5], [90, 90, 25, 115], [100, 100, 0, 100]].forEach(([x, pre, cod, total]) => {
    assert.deepEqual([row('1.1', { x }, 1), row('1.1', { x }, 2), at('1.1', { x }).y], [pre, cod, total]);
  });
  assert.equal(at('1.1', { x: 90, a: 30, b: 10 }).y, 280);
});

test('mốc J4 của từng bài (tính độc lập)', () => {
  assert.equal(at('1.2', { j: 20 }).y, 35);
  assert.deepEqual([at('1.3').y, at('1.3', { roles: 1 }).y], [56, 336]);
  close(row('1.6', {}, 0), 0.9);
  close(at('1.8').y, 3.2);
  close(at('2.1').y, 90 / 585, 1e-6);
  [[1, 90 / 585], [5, 450 / 925], [10, 900 / 1350], [20, 1800 / 2200], [50, 4500 / 4750]].forEach(([p, want]) => close(at('2.1', { p }).y, want, 1e-6));
  close(E_SPECS['2.1'].ext.calc(baseParams(E_SPECS['2.1'].ext)).y, 9 / 99, 1e-6);
  assert.deepEqual(at('2.2').bars.map((b) => b[1]), [0.25, 0.5, 0.25]);
  close(at('2.3').y, 0.3);
  // 3.2 chính (3 điểm ms) & mở rộng (2 điểm giây)
  close(row('3.2', { d: 2 }, 2), 8 / 3, 1e-6);
  close(row('3.2', { d: 2 }, 3), 4, 1e-6);
  close(row('3.2', { d: 20 }, 2), 800 / 3, 1e-6);
  close(row('3.2', { d: 20 }, 3), 400, 1e-6);
  close(E_SPECS['3.2'].ext.calc({ d: 5, m: 5 }).y, 25, 1e-6);
  close(at('3.4', { e: 1 }).y, 0);
  assert.ok(at('3.4').y > 0.5);
  assert.ok(at('3.4', { m: 1, e: 1 }).err);
  close(at('4.1').y, 3 / 8);
  // 4.2 chính (20 linh kiện, 5 lỗi) & mở rộng (5 linh kiện, 2 lỗi)
  close(row('4.2', { back: 0 }, 1), 4 / 19, 1e-6);
  close(row('4.2', { back: 1 }, 1), 5 / 20, 1e-6);
  close(row('4.2', { back: 0 }, 2), 1 / 19, 1e-6);
  close(E_SPECS['4.2'].ext.calc({ L: 5, back: 0 }).rows[0][1], 1 / 4, 1e-6);
  close(E_SPECS['4.2'].ext.calc({ L: 5, back: 0 }).rows[1][1], 1 / 10, 1e-6);
  close(at('4.3').y, 0.1587);
  close(row('4.3', {}, 2), 0.1587);
  close(row('4.4', {}, 0), 0.512);
  close(row('4.4', {}, 1), 560 / 1140);
  assert.equal(row('5.2', { x: 70 }, 0), 27);
  close(row('5.2', { x: 19 }, 0), 10);
  // 5.3 chính (60 ms, σ=12, n=16→64 cho SE 3→1,5) & mở rộng (mũ 10 ms)
  close(at('5.3', { n: 16 }).y, 3, 1e-6);
  close(at('5.3', { n: 64 }).y, 1.5, 1e-6);
  close(E_SPECS['5.3'].ext.calc({ n: 16 }).y, 2.5, 1e-6);
  assert.deepEqual([at('5.4').y, at('5.4', { swap: 1 }).y], [2, -2]);
  assert.equal(row('5.4', {}, 1), row('5.4', { swap: 1 }, 1));
  assert.deepEqual([at('5.5').y, at('5.5', { known: 1 }).y], [9, 10]);
  assert.equal(row('6.1', {}, 0), 4);
  close(at('6.1', { n: 12 }).y, at('6.1').y / 2);
  // 6.2 KTC 95% [248,369; 252,631]
  close(row('6.2', { level: 1 }, 2), 248.36855, 1e-4);
  close(row('6.2', { level: 1 }, 3), 252.63145, 1e-4);
  close(at('6.3', { n: 400 }).y, at('6.3').y / 2);
  assert.deepEqual([row('6.4', { swap: 1 }, 0), row('6.4', { swap: 1 }, 1)], [-3, -1]);
  assert.deepEqual([at('6.5').y, at('6.5', { E: 1 }).y], [100, 400]);
  assert.deepEqual([at('7.1').y, at('7.1', { alpha: 0 }).y], [1, 0]);
  close(at('7.3').rows[0][1], at('7.3', { k: 10 }).rows[0][1]);
  assert.ok(at('7.3', { k: 10 }).y > at('7.3').y);
  close(at('7.4').y, 2);
  // 7.5 chính (A 100/1000, B 130/1000) + A=0 không xác định + SE gộp ≠ SE không gộp
  close(row('7.5', {}, 0), 3, 1e-6);
  close(row('7.5', {}, 1), 30, 1e-6);
  assert.ok(String(row('7.5', { kA: 0 }, 1)).includes('Không xác định'));
  assert.notEqual(row('7.5', {}, 2), row('7.5', {}, 5));
  assert.equal(at('8.2').y, 0);
  close(at('8.2', { b0: 2 }).y, 3);
  close(at('8.3', { f: 3 }).y, 0);
  close(at('8.4').y, Math.LN2);
  assert.ok(at('8.4', { v: 0 }).err);
  // 8.6 ŷ = 2,2 + 0,6x tại x = 1, 3, 5 → 2,8 / 4 / 5,2
  [[1, 2.8], [3, 4], [5, 5.2]].forEach(([x, yhat]) => {
    close(row('8.6', { x }, 0), yhat, 1e-6);
    assert.ok(at('8.6', { x }).rows[2][1] > at('8.6', { x }).rows[1][1]);
  });
});

test('đầu vào sai không đổi trạng thái; một thay đổi hợp lệ chỉ vẽ một lần', () => {
  let renders = 0;
  const run = createExperiment(E_SPECS['1.1'], () => { renders += 1; });
  ['', 'abc', 'NaN', 'Infinity', '-1', '101', '70.5'].forEach((raw) => assert.ok(run.apply({ x: raw }).error, raw));
  assert.equal(run.params.x, 70);
  assert.equal(renders, 0);
  assert.deepEqual(run.apply({ x: '75' }), {});
  assert.equal(renders, 1);
  assert.equal(parseParam(E_SPECS['8.5'].controls[0], '0,189').value, 0.189);
  // 04K 1.1: khóa a, b và bước nhảy 5% trong bộ cập nhật
  assert.ok(run.apply({ a: '15' }, { locked: ['a', 'b'] }).error);
  assert.equal(run.params.a, 10);
  assert.ok(run.apply({ x: '87' }, { stepOverrides: { x: 5 } }).error);
  assert.deepEqual(run.apply({ x: '90' }, { locked: ['a', 'b'], stepOverrides: { x: 5 } }), {});
  assert.equal(run.params.x, 90);
});

test('dự đoán lấy từ mô hình', () => {
  assert.equal(direction(E_SPECS['1.1']), 'down');
  assert.equal(direction(E_SPECS['1.6']), 'same');
  Object.values(E_SPECS).forEach((s) => assert.ok(['up', 'down', 'same'].includes(direction(s))));
});

test('mô phỏng tái lập, giữ tiền tố, đếm bảo toàn; xu–xúc xắc đúng tám đường', () => {
  const a = simulateOrders({ x: 70, a: 10, b: 25 }, 1000, 7);
  assert.deepEqual(a, simulateOrders({ x: 70, a: 10, b: 25 }, 1000, 7));
  assert.equal(a.counts.reduce((s, v) => s + v, 0), 1000);
  assert.deepEqual(simulate(0.3, 100, 5).path, simulate(0.3, 1000, 5).path.slice(0, 100));
  [[0, 1 / 3], [0.5, 1 / 6], [1, 0]].forEach(([q, p]) => {
    const leaves = coinDie(q);
    assert.equal(leaves.length, 8);
    close(leaves.reduce((s, [, w]) => s + w, 0), 1, 1e-9);
    close(leaves.slice(6).reduce((s, [, w]) => s + w, 0), p, 1e-9);
  });
});

test('CSV giữ dấu tiếng Việt, ngoặc kép, xuống dòng và chặn công thức', () => {
  assert.equal(toCsv([['Tên "A"', '=1+1', 'dòng\nhai', -3]]), '"Tên ""A""","\'=1+1","dòng\nhai","-3"');
});
