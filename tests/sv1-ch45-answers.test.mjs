import test from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { solveGoal, baseParams } from '../js/modules/curriculum/e-lab.js';

const at = (code, over = {}) => E_SPECS[code].calc({ ...baseParams(E_SPECS[code]), ...over });
const close = (a, b, what, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${what}: ${a} ≠ ${b}`);
const stepOf = (code) => E_SPECS[code].controls.find((c) => c.k === E_SPECS[code].goal.k).step;
const C = (n, k) => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1));

test('chương 4–5: đại lượng chính và ca biên tính độc lập', () => {
  close(at('4.1').y, 0.375, '4.1 p=0,5');
  close(at('4.1', { p: 55 }).y, 0.408375, '4.1 p=0,55');
  for (const p of [0, 100]) close(at('4.1', { p }).y, 0, `4.1 p=${p}`);
  close(at('4.2').y, 4 / 19, '4.2 không hoàn lại');
  close(at('4.2', { back: 1 }).y, 5 / 20, '4.2 hoàn lại');
  close(at('4.3').y, 0.1586552, '4.3 đuôi trên 80', 1e-6);
  close(at('4.3', { c: 70 }).y, 0.5, '4.3 tại tâm', 1e-6);
  close(at('4.4').y, 0.8 ** 3, '4.4 bỏ lại');
  close(at('4.4', { back: 0 }).y, C(16, 3) / C(20, 3), '4.4 không bỏ lại');
  close(at('5.1').y, 2, '5.1 chỉ ban ngày');
  close(at('5.1', { more: 200 }).y, 2, '5.1 thêm lượt ngày vẫn lệch');
  close(at('5.1', { both: 1 }).y, 2.9, '5.1 cả hai ca');
  for (const [x, mean] of [[7, 6], [8, 19 / 3], [70, 27], [19, 10]]) close(at('5.2', { x }).y, mean, `5.2 x=${x}`);
  close(at('5.3').y, 3, '5.3 n=16');
  close(at('5.3', { n: 64 }).y, 1.5, '5.3 n=64');
  close(at('5.4').y, 2, '5.4 A−B');
  close(at('5.4', { swap: 1 }).y, -2, '5.4 B−A');
  close(at('5.5').y, 9, '5.5 ước lượng μ');
  close(at('5.5', { known: 1 }).y, 10, '5.5 biết μ');
});

test('chương 4–5: đáp án luyện nâng cao đúng và không trùng giá trị nêu trong đề', () => {
  const want = { '4.1': 65, '4.2': '1', '4.3': 85, '4.4': 6, '5.1': '1', '5.2': '19', '5.3': 36, '5.4': 32, '5.5': '15' };
  for (const [code, expected] of Object.entries(want)) {
    const solved = solveGoal(E_SPECS[code], stepOf(code));
    assert.equal(solved.best ?? solved.hits.join(), expected, code);
    assert.notEqual(Number(expected), baseParams(E_SPECS[code])[E_SPECS[code].goal.k], `${code} trùng đề`);
  }
});
