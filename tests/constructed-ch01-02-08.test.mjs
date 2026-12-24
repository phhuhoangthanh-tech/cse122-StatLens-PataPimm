import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSTRUCTED_TASKS as T } from '../js/modules/curriculum/constructed-tasks.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';
import { MISCONCEPTIONS } from '../js/modules/lens-content.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

// Oracle độc lập: liệt kê, tổ hợp, tích phân số, OLS từ định nghĩa.
const sum = (a) => a.reduce((s, v) => s + v, 0);
const C = (n, k) => (k === 0 ? 1 : (C(n - 1, k - 1) * n) / k);
const integ = (f, a, b, n = 4000) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const ols = (pts) => {
  const x = sum(pts.map((p) => p[0])) / pts.length, y = sum(pts.map((p) => p[1])) / pts.length;
  const b = sum(pts.map((p) => (p[0] - x) * (p[1] - y))) / sum(pts.map((p) => (p[0] - x) ** 2));
  const a = y - b * x;
  const sse = sum(pts.map((p) => (p[1] - a - b * p[0]) ** 2));
  const sst = sum(pts.map((p) => (p[1] - y) ** 2));
  return { a, b, sse, sst, r2: 1 - sse / sst, s2: sse / (pts.length - 2) };
};
// Liệt kê mọi tập con / cách chọn thay vì dùng công thức đã viết trong đề.
const subsets = (items, k) => (k === 0 ? [[]] : items.flatMap((x, i) => subsets(items.slice(i + 1), k - 1).map((s) => [x, ...s])));
const committee = subsets(['n1', 'n2', 'n3', 'n4', 'f1', 'f2', 'f3'], 3).map((s) => s.filter((m) => m[0] === 'f').length);
const venn = (() => { // 8 vùng của 3 tập
  const abc = 10, ab = 30 - abc, ac = 25 - abc, bc = 20 - abc;
  const a = 90 - ab - ac - abc, b = 80 - ab - bc - abc, c = 70 - ac - bc - abc;
  const u = a + b + c + ab + ac + bc + abc;
  return { u, a, none: 200 - u, notAll: 200 - abc };
})();
const die = [1, 2, 3, 4, 5, 6], w = sum(die);
const tri = (x) => integ(() => 0.5, 0, 2 - x, 2); // f_X của mật độ đều trên tam giác
const s2a = ols([[1, 3], [2, 5], [3, 7], [4, 9], [5, 30]]), s2b = ols([[1, 3], [2, 5], [3, 7], [4, 9]]);
const s3 = ols([[1, 4], [2, 1], [3, 0], [4, 1], [5, 4]]);
const d1 = ols([[1, 2], [2, 5], [3, 4], [4, 7]]), d2 = ols([1, 2, 3, 4, 5].map((x) => [x, x * x]));
const lp = ols([[1, 3], [2, 12], [4, 48]].map(([x, y]) => [Math.log(x), Math.log(y)]));
const h0 = 1 / 10 + (7 - 5) ** 2 / 40;
const NO = 'Không';

// Giải hệ phương trình chuẩn bằng Cramer, không dùng công thức Sxy/Sxx của trang.
const normalEq = (pts, pick) => {
  const s = (f) => pts.reduce((t, [x, y]) => t + f(x, y), 0);
  const n = pts.length, X = s((x) => x), Y = s((x, y) => y), XX = s((x) => x * x), XY = s((x, y) => x * y);
  const det = n * XX - X * X, b = (n * XY - X * Y) / det, a = (Y * XX - X * XY) / det;
  return pick({ a, b, sxx: det / n, sxy: (n * XY - X * Y) / n, sse: s((x, y) => (y - a - b * x) ** 2) });
};
const ORACLE = {
  'ch01-sample-space': [
    [2 * 2, 0.4 * 0.2, 0.6 * 0.05 + 0.4 * 0.2, 0.6 * 0.95],
    [4, 0.2 * 0.8, 0.2 ** 3, 1 - 0.2 ** 3, NO]],
  'ch01-event-algebra': [
    [150 + 90 - 30, 600 - (150 + 90 - 30), (150 - 30) + (90 - 30), 'Tᶜ ∩ Hᶜ'],
    [venn.u, venn.none, venn.a, venn.notAll, 'Thiếu ít nhất một trong ba']],
  'ch01-counting': [
    [8 * 7, subsets([1, 2, 3, 4, 5, 6, 7, 8], 2).length, 10 ** 3, '(b)'],
    [committee.filter((f) => f >= 1).length, committee.filter((f) => f === 1).length, C(6, 2) * C(4, 2), (C(6, 2) * C(4, 2)) / 6]],
  'ch01-probability-model': [
    [150 / 250, 70 / 250, 100 / 250, 'Chỉ là ước lượng từ mẫu'],
    [1 / w, sum(die.filter((k) => k % 2 === 0)) / w, sum(die.filter((k) => k >= 5)) / w, NO]],
  'ch01-addition': [
    [0.45 + 0.3 - 0.12, 1 - 0.63, 0.45 + 0.3 - 2 * 0.12],
    ['Chưa đủ dữ kiện', 0.7 + 0.6 - 1, Math.min(0.7, 0.6), 0.7 + 0.6 - 0.9, 0.9 - 0.4]],
  'ch01-independence': [
    [C(5, 2) / C(8, 2), (5 / 8) ** 2, 1 - C(5, 2) / C(8, 2)],
    ['Độc lập', 'Xung khắc và không độc lập', 1 - 0.05 * 0.1 * 0.2, 0.95 * 0.9 * 0.8]],
  'ch01-total-prob-bridge': [
    [0.5 * 0.02 + 0.3 * 0.03 + 0.2 * 0.05, 0.2 * 0.05, 0.01 / 0.029],
    [NO, 0.4 * 0.06 + 0.35 * 0.1, (0.08 - 0.059) / 0.25]],
  'ch02-discrete': [
    [1 / sum([1, 2, 3, 4]), 0.3, 0.6, 0.7],
    [0.7 - 0.2, 1 - 0.7, 0, 1 - 0.2, 0.7]],
  'ch02-continuous': [
    [1 / integ((x) => x, 0, 4), integ((x) => x / 8, 0, 2), integ((x) => x / 8, 1, 3), 0],
    ['Hợp lệ', 1 - integ((t) => 2 * Math.exp(-2 * t), 0, 1), Math.log(2) / 2]],
  'ch02-joint': [
    [1 - (0.1 + 0.2 + 0.1 + 0.15 + 0.25), 0.15 + 0.25 + 0.2, 0.1 + 0.2, 0.1 + 0.25],
    [1 / 2, tri(1), integ(tri, 0, 1), NO]],
  'ch02-conditional-rv': [
    [0.4 / 0.5, 0.4 / 0.7, 0.5 * 0.7, 'Phụ thuộc'],
    [integ((y) => 4 * 0.5 * y, 0, 1), (4 * 0.3 * 0.5) / integ((y) => 4 * 0.3 * y, 0, 1), integ((x) => integ((y) => 4 * x * y, 0, 0.5, 100), 0, 0.5, 100), 'Độc lập']],
  'ch08-scatter': [
    ['Chi quảng cáo', s2a.b, s2b.b, NO],
    [s3.b, s3.a, 'Có quan hệ rõ nhưng không tuyến tính']],
  'ch08-diagnostics': [
    [d1.b, d1.sse, d1.sst, d1.r2, d1.s2],
    [d2.b, d2.a, d2.sse, d2.r2, 'Dạng đường thẳng sai dù R² cao']],
  'ch08-transform': [
    ['ln y theo ln x', lp.b, Math.exp(lp.a), Math.exp(lp.a) * 3 ** lp.b],
    [Math.exp(0.5 + 0.2 * 5), Math.exp(0.5), Math.exp(0.2) - 1, 'Không lấy ln được, phải xem lại mô hình']],
  'ch08-coefficient-inference': [
    [2 / Math.sqrt(100), 1.5 / 0.2, 12 - 2, 1.5 - 2.228 * 0.2, 1.5 + 2.228 * 0.2],
    [0.4 / 0.25, 0.4 - 2.776 * 0.25, 0.4 + 2.776 * 0.25, 'Chưa đủ bằng chứng β₁ ≠ 0', NO]],
  'ch08-intervals': [
    [3 + 1.2 * 7, 2 * Math.sqrt(h0), 2 * Math.sqrt(1 + h0), 2.306 * 2 * Math.sqrt(1 + h0)],
    ['Khoảng dự đoán (PI)', 2.306 * 2 * Math.sqrt(1 / 10), 2.306 * 2 * Math.sqrt(1 + 1 / 10), 'Là ngoại suy, không đáng tin']],
  'ch01-conditional': [
    [200, 70, 70 / 200, 70 / 96],
    [0.04 / 0.1, (0.05 - 0.04) / 0.05, (0.05 - 0.04) / (1 - 0.1)]],
  'ch02-bayes': [
    [300 * 0.9, 19700 * 0.04, 300 * 0.1, 19700 * 0.96, 270 / (270 + 788)],
    [190 / (190 + 594), 160 / (160 + 99), 10 * 500 + 594 * 20, 40 * 500 + 99 * 20, 10 * 500 + 594 * 20 < 40 * 500 + 99 * 20 ? 'A' : 'B']],
  'ch08-ols': [normalEq([[2, 5], [3, 6], [5, 10], [6, 11]], (r) => [r.sxx, r.sxy, r.b, r.a, r.sse]),
    normalEq([[1, 12], [2, 9], [3, 8], [4, 5], [5, 1]], (r) => [r.b, r.a, r.a + 4.5 * r.b, r.sse, 'Không nên: ngoại suy ngoài miền dữ liệu'])]
};

test('19 bài CH01/02/08: đáp án khớp oracle độc lập', () => {
  assert.equal(Object.keys(ORACLE).length, 19);
  const bad = [];
  for (const [lessonId, pairOf] of Object.entries(ORACLE)) {
    [T[lessonId].transferQuestion, T[lessonId].freshVariant].forEach((task, k) => {
      assert.equal(task.fields.length, pairOf[k].length, `${task.id}: số ô`);
      gradeConstructed(task, pairOf[k]).forEach((r, i) => { if (!r.ok) bad.push(`${task.id}.${r.field.id}: ${r.field.answer} ≠ ${pairOf[k][i]}`); });
    });
  }
  assert.deepEqual(bad, []);
});

test('42/42 bài có S2/S3 tự dựng, id không trùng, mã ngộ nhận hợp lệ', () => {
  const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
  assert.equal(lessons.length, 42);
  const ids = new Set();
  for (const l of lessons) for (const t of [l.solve.transferQuestion, l.solve.freshVariant]) {
    assert.equal(t.kind, 'constructed', l.id);
    assert.ok(!ids.has(t.id), `trùng ${t.id}`);
    ids.add(t.id);
    for (const f of t.fields) {
      if (f.options) assert.ok(f.options.includes(f.answer), `${t.id}.${f.id}`);
      assert.ok(!f.misconceptionId || MISCONCEPTIONS[f.misconceptionId], `${t.id}.${f.id}: ${f.misconceptionId}`);
    }
  }
  assert.equal(ids.size, 84);
});
