import test from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { solveGoal, baseParams } from '../js/modules/curriculum/e-lab.js';

const at = (code, over = {}) => E_SPECS[code].calc({ ...baseParams(E_SPECS[code]), ...over });
const close = (a, b, what, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${what}: ${a} ≠ ${b}`);
const stepOf = (code) => E_SPECS[code].controls.find((c) => c.k === E_SPECS[code].goal.k).step;

test('chương 6–7: đại lượng chính tính độc lập', () => {
  /* 6.2: 250,5 ± t(15) × 4/√16; t = 1,753 / 2,131 / 2,947 nên độ rộng là 2t. */
  [[0, 1.753], [1, 2.131], [2, 2.947]].forEach(([level, t]) => close(at('6.2', { level }).y, 2 * t, `6.2 mức ${level}`, 2e-3));
  close(at('6.3').y, Math.sqrt(0.4 * 0.6 / 100), '6.3 n=100');
  close(at('6.3', { n: 400 }).y, at('6.3').y / 2, '6.3 n gấp 4');
  close(at('6.4').y, 2, '6.4');
  close(at('6.5').y, 100, '6.5 E=2');
  close(at('6.5', { E: 1 }).y, 400, '6.5 E=1');
  close(at('7.2').y, -2, '7.2 t');
  close(at('7.4').y, 2, '7.4 z');
  close(at('7.4', { x: 50 }).y, 0, '7.4 đúng p0');
  [[130, 3, 30], [140, 4, 40]].forEach(([kB, pp, rel]) => at('7.5', { kB }).rows.slice(0, 2).forEach((r, i) => close(r[1], [pp, rel][i], `7.5 B=${kB}`)));
});

test('chương 6–7: đáp án luyện nâng cao đúng và không trùng giá trị nêu trong đề', () => {
  const want = { '6.3': 900, '6.5': 0.9, '7.2': 248.5, '7.3': 12, '7.4': 65, '7.5': 900 };
  for (const [code, expected] of Object.entries(want)) {
    const solved = solveGoal(E_SPECS[code], stepOf(code));
    close(solved.best, expected, code);
    assert.notEqual(expected, baseParams(E_SPECS[code])[E_SPECS[code].goal.k], `${code} trùng đề`);
  }
});
