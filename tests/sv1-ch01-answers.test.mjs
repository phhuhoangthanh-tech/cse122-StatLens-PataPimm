import test from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { solveGoal, baseParams } from '../js/modules/curriculum/e-lab.js';

const at = (code, over) => E_SPECS[code].calc({ ...baseParams(E_SPECS[code]), ...over });
const close = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} ≠ ${b}`);

test('chương 1: đại lượng chính khớp công thức tính độc lập', () => {
  for (let x = 0; x <= 100; x += 1) close(at('1.1', { x }).y, x * 1 + (1000 - 10 * x) * 0.25, `1.1 x=${x}`);
  for (const [j, union] of [[0, 55], [10, 45], [12, 43], [20, 35], [25, 30]]) close(at('1.2', { j }).y, union, `1.2 j=${j}`);
  close(at('1.3', { roles: 0 }).y, 56, '1.3 nhóm');
  close(at('1.3', { roles: 1 }).y, 336, '1.3 phân vai');
  for (let a = 0; a <= 10; a += 1) close(at('1.4', { a }).y, a / 10, `1.4 a=${a}`);
  for (let j = 0; j <= 20; j += 1) close(at('1.5', { j }).y, (50 - j) / 100, `1.5 j=${j}`);
  for (let j = 0; j <= 40; j += 1) close(at('1.7', { j }).y, j / 50, `1.7 j=${j}`);
  for (let w = 0; w <= 100; w += 1) close(at('1.8', { w }).y, 5 - 0.03 * w, `1.8 w=${w}`);
});

test('1.6: 1.281 tổ hợp thư rác và thư thường ngoài cờ không đổi tỷ lệ rác trong nhóm có cờ', () => {
  let cases = 0;
  for (let u = 0; u <= 100; u += 5) {
    for (let v = 0; v <= 300; v += 5) {
      close(at('1.6', { u, v }).y, 45 / 50, `u=${u} v=${v}`);
      cases += 1;
    }
  }
  assert.equal(cases, 1281);
});

test('chương 1: đáp án bài luyện nâng cao', () => {
  const answer = (code) => { const { hits, best } = solveGoal(E_SPECS[code], E_SPECS[code].controls.find((c) => c.k === E_SPECS[code].goal.k).step); return best ?? hits[0]; };
  assert.equal(answer('1.2'), 15); // 30 + 25 − giao = 40
  assert.equal(answer('1.3'), 4); // 4! = 24
  assert.equal(answer('1.4'), 7); // 7/10
  assert.equal(answer('1.5'), 0); // giao rỗng: 30 + 20 − 0 = 50
  assert.equal(answer('1.6'), 5); // 45 / (45 + u) = 0,9
  assert.equal(answer('1.7'), 0); // xung khắc: P(mua | ĐT) = 0 ≠ P(mua), nên không độc lập
  assert.equal(answer('1.8'), 67); // 5 − 0,03w ≤ 3
});
