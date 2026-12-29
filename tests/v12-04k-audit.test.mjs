/**
 * 04K · Kiểm định tự động toàn bộ 8 chương (42 bài), 8 ca ưu tiên K3 và tính toàn vẹn ma trận 42 × 24 = 1.008 ca K.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { baseParams, parseParam, createExperiment, solveGoal } from '../js/modules/curriculum/e-lab.js';
import { HOOKS } from '../js/modules/curriculum/hooks.js';
import { N_SPECS } from '../js/modules/curriculum/n-specs.js';
import { catalogFor } from '../js/modules/adaptive/catalog.js';

const close = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);
const lessons = Object.entries(MICRO_LESSONS_BY_ID);

test('K4/K6.2: đúng 42 bài phân bố 8/5/4/4/5/5/5/6, đủ L/E/N/S', () => {
  assert.equal(lessons.length, 42);
  const counts = [1, 2, 3, 4, 5, 6, 7, 8].map((ch) => lessons.filter(([, l]) => Number(l.code.split('.')[0]) === ch).length);
  assert.deepEqual(counts, [8, 5, 4, 4, 5, 5, 5, 6]);
  for (const [id, lesson] of lessons) {
    assert.ok(HOOKS[lesson.code], `Thiếu bước L (HOOKS) cho ${id}`);
    assert.ok(E_SPECS[lesson.code], `Thiếu bước E (E_SPECS) cho ${id}`);
    assert.ok(N_SPECS[lesson.code], `Thiếu bước N (N_SPECS) cho ${id}`);
    const cat = catalogFor(lesson);
    assert.ok(cat.templates.length >= 9, `Thiếu mẫu S cho ${id}: ${cat.templates.length}`);
  }
});

test('K3 1.1: khóa a/b, đồng bộ bước 1%/5%, chặn ngoài lưới và mốc 85/86/87/90', () => {
  const s = E_SPECS['1.1'];
  assert.equal(typeof s.goal.ask, 'function');
  assert.ok(s.goal.ask(5).includes('bước 5%'));
  assert.ok(s.goal.ask(1).includes('bước 1%'));
  const xCtrl = s.controls.find((c) => c.k === 'x');
  assert.equal(parseParam(xCtrl, 75, 5).value, 75);
  assert.equal(parseParam(xCtrl, 85, 5).value, 85);
  assert.ok(parseParam(xCtrl, 87, 5).error);
  const exp = createExperiment(s, () => {});
  assert.ok(exp.apply({ a: 15 }, { locked: ['a', 'b'], stepOverrides: { x: 5 } }).error);
  assert.ok(exp.apply({ b: 20 }, { locked: ['a', 'b'], stepOverrides: { x: 5 } }).error);
  assert.equal(exp.params.a, 10);
  assert.equal(exp.params.b, 25);
  // Công thức độc lập: 250 - 1.5x
  [[85, 122.5], [86, 121], [87, 119.5], [90, 115]].forEach(([x, want]) => close(s.calc({ x, a: 10, b: 25 }).y, want, 1e-9));
  assert.equal(solveGoal(s, 1).best, 87);
  assert.equal(solveGoal(s, 5).best, 90);
});

test('K3 2.1: liên tục 10.000 email qua L/E/N, đủ 5 mốc tỷ lệ nền và ví dụ mở rộng 1.000 giao dịch', () => {
  assert.ok(HOOKS['2.1'].s.includes('10.000 email'));
  assert.ok(E_SPECS['2.1'].q.includes('10.000 email'));
  assert.ok(N_SPECS['2.1'].story.includes('10.000 email'));
  const base = E_SPECS['2.1'].calc(baseParams(E_SPECS['2.1']));
  assert.deepEqual(base.rows.slice(0, 5).map((r) => r[1]), [90, 10, 495, 9405, 585]);
  [[1, 0.153846], [5, 0.486486], [10, 0.666667], [20, 0.818182], [50, 0.947368]].forEach(([p, want]) => {
    close(E_SPECS['2.1'].calc({ p, tpr: 90, fpr: 5 }).y, want, 1e-4);
  });
  const ext = E_SPECS['2.1'].ext;
  assert.ok(ext && ext.q.includes('1.000 giao dịch'));
  close(ext.calc(baseParams(ext)).y, 9 / 99, 1e-6);
});

test('K3 3.2, 4.2, 5.3, 6.2, 7.5, 8.6: kiểm chứng độc lập 6 ca ưu tiên còn lại', () => {
  // 3.2
  const r32A = E_SPECS['3.2'].calc({ d: 2 });
  const r32B = E_SPECS['3.2'].calc({ d: 20 });
  close(r32A.rows[2][1], 8 / 3, 1e-6); close(r32A.rows[3][1], 4, 1e-6);
  close(r32B.rows[2][1], 800 / 3, 1e-6); close(r32B.rows[3][1], 400, 1e-6);
  // 4.2
  close(E_SPECS['4.2'].calc({ back: 0 }).y, 4 / 19, 1e-6);
  close(E_SPECS['4.2'].calc({ back: 1 }).y, 5 / 20, 1e-6);
  // 5.3
  close(E_SPECS['5.3'].calc({ n: 16 }).y, 3, 1e-6);
  close(E_SPECS['5.3'].calc({ n: 64 }).y, 1.5, 1e-6);
  // 6.2
  const r62_95 = E_SPECS['6.2'].calc({ level: 1 });
  const r62_99 = E_SPECS['6.2'].calc({ level: 2 });
  close(r62_95.rows[2][1], 248.36855, 1e-3);
  close(r62_95.rows[3][1], 252.63145, 1e-3);
  assert.ok(r62_99.y > r62_95.y);
  // 7.5
  const r75 = E_SPECS['7.5'].calc({ kA: 100, kB: 130, n: 1000 });
  close(r75.rows[0][1], 3, 1e-6);
  close(r75.rows[1][1], 30, 1e-6);
  assert.ok(String(E_SPECS['7.5'].calc({ kA: 0, kB: 130, n: 1000 }).rows[1][1]).includes('Không xác định'));
  assert.notEqual(r75.rows[2][1], r75.rows[5][1]);
  // 8.6
  [[1, 2.8], [3, 4], [5, 5.2]].forEach(([x, yhat]) => close(E_SPECS['8.6'].calc({ x }).rows[0][1], yhat, 1e-6));
  assert.ok(String(E_SPECS['8.6'].calc({ x: 7 }).rows[3][1]).includes('Có'));
});

test('K6.5: ma trận QA 04K đúng 42 ID × 24 mã K = 1.008 bản ghi, không thiếu/thừa/trùng', () => {
  const path = 'tests/qa-04d/matrix-04k.json';
  assert.ok(existsSync(path), 'Chưa sinh tests/qa-04d/matrix-04k.json');
  const { summary, matrix } = JSON.parse(readFileSync(path, 'utf8'));
  const expectedIds = new Set(Object.keys(MICRO_LESSONS_BY_ID));
  const expectedK = [
    'KT01', 'KT02', 'KT03', 'KT04', 'KT05', 'KT06', 'KT07', 'KT08',
    'NH01', 'NH02', 'NH03', 'NH04', 'NH05', 'NH06', 'NH07', 'NH08',
    'XS01', 'XS02', 'XS03', 'XS04', 'XS05', 'XS06', 'XS07', 'XS08'
  ];
  assert.equal(matrix.length, 1008);
  assert.equal(summary.totalEntries, 1008);
  const seen = new Set();
  for (const row of matrix) {
    assert.ok(expectedIds.has(row.lessonId), `ID lạ: ${row.lessonId}`);
    assert.ok(expectedK.includes(row.criterion), `Mã K lạ: ${row.criterion}`);
    assert.ok(['PASS', 'FAIL', 'BLOCKED', 'NOT RUN'].includes(row.status), `Trạng thái lạ: ${row.status}`);
    const pair = `${row.lessonId}|${row.criterion}`;
    assert.ok(!seen.has(pair), `Trùng cặp: ${pair}`);
    seen.add(pair);
  }
  assert.equal(seen.size, 42 * 24);
  assert.equal(summary.fail, 0, 'Vẫn còn ca K FAIL trong ma trận');
});
