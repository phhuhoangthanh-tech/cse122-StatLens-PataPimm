import test from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { solveGoal, baseParams } from '../js/modules/curriculum/e-lab.js';

const at = (code, over = {}) => E_SPECS[code].calc({ ...baseParams(E_SPECS[code]), ...over });
const close = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} ≠ ${b}`);
const stepOf = (code) => E_SPECS[code].controls.find((c) => c.k === E_SPECS[code].goal.k).step;

test('chương 2–3: đại lượng chính và ca biên tính độc lập', () => {
  close(at('2.1').y, 90 / 585, '2.1 nền 1%');
  close(at('2.1', { p: 5 }).y, 450 / 925, '2.1 nền 5%');
  close(at('2.2').y, 0.5, '2.2 p=50%');
  for (const p of [0, 100]) close(at('2.2', { p }).y, 0, `2.2 p=${p}`);
  close(at('2.3').y, 0.3, '2.3 gốc');
  close(at('2.3', { a: 5 }).y, 0.3, '2.3 dịch trong đoạn');
  close(at('2.3', { L: 0 }).y, 0, '2.3 một điểm');
  close(at('2.3', { a: 9, L: 4 }).y, 0.1, '2.3 cắt ngoài miền');
  close(at('2.4', { m: 12 }).y, 0.12, '2.4 ô 12');
  close(at('2.5', { d: 50 }).y, at('2.5').y, '2.5 đổi desktop');
  assert.ok(at('2.5', { r: 0 }).err, '2.5 hàng rỗng không xác định');
  close(at('3.1', { p: 60 }).y, 60, '3.1');
  for (const d of [2, 20]) close(at('3.2', { d }).y, d * d, `3.2 d=${d}`);
  for (const [a, b] of [[2, 3], [2, 10], [0, 3], [-3, 0]]) close(at('3.3', { a, b }).y, 4 * a * a, `3.3 a=${a} b=${b}`);
  close(at('3.4', { m: 0, e: 1 }).y, 0, '3.4 đường cong đối xứng');
  assert.ok(at('3.4', { m: 1, e: 1 }).err, '3.4 Y hằng không xác định');
});

test('chương 1–3: đáp án luyện nâng cao không trùng giá trị nêu trong đề gốc', () => {
  for (const [code, spec] of Object.entries(E_SPECS).filter(([c]) => /^[123]\./.test(c))) {
    const solved = solveGoal(spec, stepOf(code));
    const base = baseParams(spec)[spec.goal.k];
    assert.ok(solved.hits.length, `${code} không có đáp án`);
    assert.ok(spec.goal.best ? base !== solved.best : !solved.hits.includes(base), `${code} đáp án trùng đề ở ${spec.goal.k}=${base}`);
  }
});

test('chương 2–3: đáp án mục tiêu nâng cao', () => {
  const hits = (code) => { const s = solveGoal(E_SPECS[code], stepOf(code)); return s.best ?? s.hits.join(); };
  assert.equal(hits('2.1'), 6);
  assert.equal(hits('2.2'), '20,80');
  assert.equal(hits('2.3'), '6');
  assert.equal(hits('2.4'), '12');
  assert.equal(hits('2.5'), '40');
  assert.equal(hits('3.1'), '60');
  assert.equal(hits('3.2'), '12');
  assert.equal(hits('3.3'), '-3,3');
  assert.equal(hits('3.4'), '1');
});
