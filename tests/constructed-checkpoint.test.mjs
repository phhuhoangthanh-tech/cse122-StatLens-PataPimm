import test from 'node:test';
import assert from 'node:assert/strict';
import { CHECKPOINT_TASKS as T } from '../js/modules/curriculum/constructed-tasks.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';
import { CHAPTER_PLANS, getFullCourseMockExam } from '../js/modules/curriculum/registry.js';

const sum = (a) => a.reduce((s, v) => s + v, 0);
const C = (n, k) => (k === 0 ? 1 : (C(n - 1, k - 1) * n) / k);
const integ = (f, a, b, n = 2000) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const fx = (x) => integ((y) => 8 * x * y, 0, x), fy = (y) => integ((x) => 8 * x * y, y, 1);
const D = [4, 6, 2, 7, 1, 4], dbar = sum(D) / 6, sd = Math.sqrt(sum(D.map((d) => (d - dbar) ** 2)) / 5);
const pts = [[1, 3], [2, 4], [4, 8], [5, 9]], mx = 3, my = sum(pts.map((p) => p[1])) / 4;
const b = sum(pts.map(([x, y]) => (x - mx) * (y - my))) / sum(pts.map(([x]) => (x - mx) ** 2)), a = my - b * mx;
const sse = sum(pts.map(([x, y]) => (y - a - b * x) ** 2)), sst = sum(pts.map(([, y]) => (y - my) ** 2));
const alarm = 0.02 * 0.95 + 0.98 * 0.08;

const ORACLE = {
  'cp1-q1': [C(10, 4), 10 * 9 * 8 * 7, 4 * 3 * 2],
  'cp1-q2': [84 / 1000, 84 / 120, 84 / 100],
  'cp1-q3': [0.3 + 0.45, 0, 0, 'Không'],
  'cp1-q5': [0.55 + 0.25 - 0.1, 1 - 0.7, 0.55 + 0.25 - 0.2],
  'cp2-q1': [alarm, (0.02 * 0.95) / alarm, (0.02 * 0.05) / (1 - alarm)],
  'cp2-q4': [fx(0.5), fy(0.5), fx(0.5) * fy(0.25), 'Không'],
  'cp3-q1': [3 - 2 * 5, 4 * 4, Math.sqrt(16), 4 + 5 ** 2],
  'cp4-q1': ['Siêu bội', (C(5, 2) * C(10, 2)) / C(15, 4), sum([0, 1, 2, 3, 4].map((k) => (k * C(5, k) * C(10, 4 - k)) / C(15, 4))), 1 - C(10, 4) / C(15, 4)],
  'cp4-q2': [(506 - 500) / 4, 2 * 0.9332 - 1, 2 * 0.8413 - 1, 2 * 0.9332 - 2 * 0.8413],
  'cp5-q1': [20 / 5, 20 / 10, 'Không đổi'],
  'cp5-q2': [(14 * 12) / 9, 15 - 1, 15 - 1],
  'cp6-q1': ['Student t, df = 15', 8 / 4, 120 - 2.131 * 2, 120 + 2.131 * 2],
  'cp6-q2': [Math.ceil(((1.96 * 15) / 3) ** 2), Math.ceil(((2.576 * 15) / 3) ** 2)],
  'cp7-q2': [dbar, sd, dbar / (sd / Math.sqrt(6)), 6 - 1],
  'cp8-q1': [b, a, sse, 1 - sse / sst, pts.length - 2]
};

test('Checkpoint tự dựng: đáp án khớp oracle và thay đúng câu cũ', () => {
  assert.deepEqual(Object.keys(T).sort(), Object.keys(ORACLE).sort());
  const items = Object.values(CHAPTER_PLANS).flatMap((p) => p.checkpoint.items);
  for (const [id, values] of Object.entries(ORACLE)) {
    const item = items.find((q) => q.id === id);
    assert.equal(item?.kind, 'constructed', id);
    assert.equal(item.variantId, 'cv2', id);
    assert.ok(!('options' in item), id);
    assert.equal(item.fields.length, values.length, id);
    const wrong = gradeConstructed(item, values).filter((r) => !r.ok).map((r) => r.field.id);
    assert.deepEqual(wrong, [], id);
  }
  assert.equal(getFullCourseMockExam().filter((q) => q.kind === 'constructed').length, 7);
});
