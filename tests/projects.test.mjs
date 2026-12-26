import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectTask } from '../js/modules/curriculum/project-tasks.js';
import { TLU_SIGNATURE_CASE, computeTluOracles } from '../js/modules/curriculum/projects-tlu.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';
import { rubricOf } from '../js/modules/curriculum/s-rubric.js';
import { normalCDF } from '../js/modules/distribution.js';
import { MISCONCEPTIONS } from '../js/modules/lens-content.js';

const CH = [1, 2, 3, 4, 5, 6, 7, 8];

test('8 dự án: phần tính khớp lời giải tính lại từ dữ liệu gốc', () => {
  const o = computeTluOracles();
  const { T1, T4, T5, T6 } = TLU_SIGNATURE_CASE.fixtures;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const sd = (a) => Math.sqrt(sum(a.map((v) => (v - sum(a) / a.length) ** 2)) / (a.length - 1));
  const fpr = T1.table.flagNormal / 900, seD = sd(T5.diffs) / Math.sqrt(6);
  const p = T6.points, n = p.length, X = sum(p.map((q) => q.x)), Y = sum(p.map((q) => q.y));
  const XX = sum(p.map((q) => q.x ** 2)), XY = sum(p.map((q) => q.x * q.y)), det = n * XX - X * X;
  const b = (n * XY - X * Y) / det, a = (Y * XX - X * XY) / det;
  const s2 = sum(p.map((q) => (q.y - a - b * q.x) ** 2)) / (n - 2);
  const abZ = (0.13 - 0.1) / Math.sqrt(0.115 * 0.885 * (2 / 1000));
  const expected = {
    1: [o.t1.pJoint, o.t1.pFaultGivenFlag, o.t1.pFlagGivenFault, (100 + 90) / 1000, (8 * 7 * 6) / (3 * 2), sum([60 * 2, 30 * 4, 10 * 10]) / 10000],
    2: [fpr, o.t1.accuracy, 0.01 * 0.8 / (0.01 * 0.8 + 0.99 * fpr), 0.5 + 0.3, 0.15 + 0.05, (0.5 - 0.35) * (1 / 0.5)],
    3: [2 * 0.25 * 4, 1, Math.sqrt(2), 0.35 + 0.6, 7 / Math.sqrt(5 * 10)],
    4: [1 - 0.9 ** 10, 1 - (10 * 9) / (20 * 19), Math.exp(-3), normalCDF((246 - 250) / 4)],
    5: [sd(T4.values), sd(T4.values) / Math.sqrt(5), 5 * 4, 0.028 + 0.003, sum([10 - 12, 9 - 10, 12 - 14, 11 - 11]) / 4, (9 * 4) / 3],
    6: [4, -2.776 * sd(T4.values) / Math.sqrt(5), 2.776 * sd(T4.values) / Math.sqrt(5), Math.sqrt(0.16 / 1000), Math.ceil((1.96 ** 2 * 0.25) / 0.03 ** 2)],
    7: [sum(T5.diffs) / 6, seD, sum(T5.diffs) / 6 / seD, abZ, 2 * (1 - normalCDF(abZ))],
    8: [b, a, 5 - (a + 3 * b), Math.sqrt(s2 * (1 + 1 / n + (3.5 - X / n) ** 2 / (det / n))), 0.6 - 3.18245 * Math.sqrt(0.08), Math.log(172.8 / 100) / 3]
  };
  CH.forEach((c) => {
    const nums = getProjectTask(c).fields.filter((f) => !f.options);
    assert.equal(nums.length, expected[c].length, `CH${c}`);
    nums.forEach((f, i) => assert.ok(Math.abs(f.answer - expected[c][i]) <= f.tolerance + 1e-9, `CH${c}.${f.id}: ${f.answer} ≠ ${expected[c][i]}`));
  });
});

test('8 dự án: đúng thì đạt K/C/T, sai quyết định chỉ hỏng T, đề không lộ đáp số', () => {
  CH.forEach((c) => {
    const t = getProjectTask(c), right = t.fields.map((f) => f.answer);
    assert.deepEqual(rubricOf(gradeConstructed(t, right)), { K: true, C: true, T: true });
    const wrong = right.map((v, i) => (t.fields[i].dim === 'T' ? t.fields[i].options.find((o) => o !== v) : v));
    assert.deepEqual(rubricOf(gradeConstructed(t, wrong)), { K: true, C: true, T: false });
    t.fields.filter((f) => f.options).forEach((f) => assert.ok(f.options.includes(f.answer), `CH${c}.${f.id}`));
    t.fields.forEach((f) => assert.ok(!f.misconceptionId || MISCONCEPTIONS[f.misconceptionId], f.misconceptionId));
    assert.ok(!t.prompt.includes(t.explanation));
    assert.match(t.prompt, /giả lập/);
    assert.equal(new Set(t.fields.map((f) => f.id)).size, t.fields.length, `CH${c}: trùng tên ô`);
  });
});
