import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSTRUCTED_TASKS as T } from '../js/modules/curriculum/constructed-tasks.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';

// Oracle độc lập: tính lại từ dữ liệu trong đề, không dùng solver của ứng dụng.
const ols = (pts) => {
  const n = pts.length;
  const sum = (f) => pts.reduce((s, p) => s + f(p), 0);
  const [x, y] = [sum((p) => p[0]) / n, sum((p) => p[1]) / n];
  const sxx = sum((p) => (p[0] - x) ** 2);
  const sxy = sum((p) => (p[0] - x) * (p[1] - y));
  const b = sxy / sxx;
  const a = y - b * x;
  return { sxx, sxy, a, b, sse: sum((p) => (p[1] - a - b * p[0]) ** 2) };
};
const bayes = (N, prev, tpr, fpr) => {
  const pos = N * prev, neg = N - pos, tp = pos * tpr, fp = neg * fpr;
  return { tp, fp, fn: pos - tp, tn: neg - fp, prec: tp / (tp + fp) };
};
const check = (task, expected) => {
  const res = gradeConstructed(task, expected);
  assert.deepEqual(res.filter((r) => !r.ok).map((r) => r.field.id), [], task.id);
};

test('S2/S3 bài 1.6, 2.1, 8.2 khớp oracle độc lập', () => {
  check(T['ch01-conditional'].transferQuestion, [200, 70, 70 / 200, 70 / 96]);
  check(T['ch01-conditional'].freshVariant, [0.04 / 0.10, (0.05 - 0.04) / 0.05, (0.05 - 0.04) / 0.90]);
  const s2 = bayes(20000, 0.015, 0.9, 0.04);
  check(T['ch02-bayes'].transferQuestion, [s2.tp, s2.fp, s2.fn, s2.tn, s2.prec].map((v, i) => (i < 4 ? Math.round(v) : v)));
  const A = bayes(20000, 0.01, 0.95, 0.03), B = bayes(20000, 0.01, 0.8, 0.005);
  const cost = (m) => m.fn * 500 + m.fp * 20;
  check(T['ch02-bayes'].freshVariant, [A.prec, B.prec, cost(A), cost(B), cost(A) < cost(B) ? 'A' : 'B']);
  const o2 = ols([[2, 5], [3, 6], [5, 10], [6, 11]]);
  check(T['ch08-ols'].transferQuestion, [o2.sxx, o2.sxy, o2.b, o2.a, o2.sse]);
  const o3 = ols([[1, 12], [2, 9], [3, 8], [4, 5], [5, 1]]);
  check(T['ch08-ols'].freshVariant, [o3.b, o3.a, o3.a + o3.b * 4.5, o3.sse, 'Không nên: ngoại suy ngoài miền dữ liệu']);
});

test('câu trả lời sai bị chỉ đúng ô sai', () => {
  const res = gradeConstructed(T['ch01-conditional'].transferQuestion, [800, 70, 70 / 800, 70 / 96]);
  assert.deepEqual(res.map((r) => r.ok), [false, true, false, true]);
});

test('registry gắn nhiệm vụ tự dựng và đề không lộ đáp án', () => {
  for (const [id, t] of Object.entries(T)) {
    assert.equal(getMicroLesson(id).solve.transferQuestion, t.transferQuestion);
    assert.equal(getMicroLesson(id).solve.freshVariant.level, 'S3');
  }
  assert.ok(!T['ch08-ols'].transferQuestion.prompt.includes('Sxx'), '8.2 S2 không được cho sẵn Sxx');
});
