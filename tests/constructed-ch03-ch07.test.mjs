import test from 'node:test';
import assert from 'node:assert/strict';
import { CONSTRUCTED_TASKS as T } from '../js/modules/curriculum/constructed-tasks.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';

// Oracle độc lập: tính lại từ dữ liệu trong đề bằng định nghĩa.
const sum = (a) => a.reduce((s, v) => s + v, 0);
const mean = (a) => sum(a) / a.length;
const ss = (a) => sum(a.map((v) => (v - mean(a)) ** 2));
const E = (xs, ps, g = (x) => x) => sum(xs.map((x, i) => g(x) * ps[i]));
const Var = (xs, ps) => E(xs, ps, (x) => x * x) - E(xs, ps) ** 2;
const C = (n, k) => (k < 0 || k > n ? 0 : k === 0 ? 1 : (C(n - 1, k - 1) * n) / k);
const bin = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k);
const hyp = (N, K, n, k) => (C(K, k) * C(N - K, n - k)) / C(N, n);
const integ = (f, a, b, n = 4000) => { // Simpson
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const Phi = (z) => 0.5 + integ((t) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI), 0, z);

const x31 = [0, 1, 4, 10], p31 = [0.6, 0.25, 0.1, 0.05];
const f = (x) => 3 * x * x;
const joint = [[0, 0, 0.4], [0, 1, 0.1], [1, 0, 0.2], [1, 1, 0.3]];
const jE = (g) => sum(joint.map(([x, y, p]) => g(x, y) * p));
const cov34 = jE((x, y) => x * y) - jE((x) => x) * jE((x, y) => y);
const rho34 = cov34 / Math.sqrt((jE((x) => x * x) - jE((x) => x) ** 2) * (jE((x, y) => y * y) - jE((x, y) => y) ** 2));
const unif = [-2, -1, 0, 1, 2], u5 = unif.map(() => 0.2);
const zq = [1.96, 2.576];
const wilsonHi = (x, n, z) => { const p = x / n, d = 1 + z * z / n; return (p + z * z / (2 * n) + z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d; };
const ceil = (v) => Math.ceil(v - 1e-9);
const pooled = (x1, n1, x2, n2) => { const p = (x1 + x2) / (n1 + n2); const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2)); return { p, se, z: (x2 / n2 - x1 / n1) / se }; };
const D54 = [18, 22, 21, 25, 24].map((v, i) => v - [20, 25, 22, 30, 28][i]);
const D73 = [3, 1, 4, 2, 5, 3];
const NO = 'Không';

const ORACLE = {
  'ch03-expectation': [
    [E(x31, p31), E(x31, p31, (x) => Math.max(x - 2, 0)), 0.9 - E(x31, p31, (x) => Math.max(x - 2, 0)), NO],
    [integ((x) => x * f(x), 0, 1), integ((x) => x * x * f(x), 0, 1), integ((x) => 200 * x * x * f(x), 0, 1), 'B', NO]],
  'ch03-variance': [
    [E([0, 5, 20], [0.7, 0.2, 0.1]), E([0, 5, 20], [0.7, 0.2, 0.1], (x) => x * x), Var([0, 5, 20], [0.7, 0.2, 0.1]), Math.sqrt(Var([0, 5, 20], [0.7, 0.2, 0.1]))],
    [Var([8, 12], [0.5, 0.5]), Var([6, 10, 14], [0.25, 0.5, 0.25]), ss([6, 10, 14]) / 2, 'A']],
  'ch03-linear-transform': [
    [16 + 9 - 12, 16 + 9 + 12, 9 * 16, 3 * 4],
    [2 * 40 + 5 * 10 + 100, 'Chưa đủ dữ kiện', 4 * 16 + 25 * 9, 4 * 16 + 25 * 9 + 2 * 2 * 5 * 0.5 * 4 * 3]],
  'ch03-correlation': [
    [jE((x) => x), jE((x, y) => y), cov34, rho34],
    [E(unif, u5, (x) => x ** 3) - E(unif, u5) * E(unif, u5, (x) => x * x), E(unif, u5, (x) => (x * x === 4 ? 1 : 0)), 1, 'Phụ thuộc dù Cov = 0']],
  'ch04-binomial': [
    [bin(8, 0.15, 0), bin(8, 0.15, 1), 1 - bin(8, 0.15, 0) - bin(8, 0.15, 1), 8 * 0.15, 8 * 0.15 * 0.85],
    [bin(5, 0.9, 4) + bin(5, 0.9, 5), bin(3, 0.9, 2) + bin(3, 0.9, 3), 'N', 'Không: các phép thử không còn độc lập']],
  'ch04-hypergeometric': [
    [hyp(20, 5, 4, 0), hyp(20, 5, 4, 1), 1 - hyp(20, 5, 4, 0) - hyp(20, 5, 4, 1), sum([0, 1, 2, 3, 4].map((k) => k * hyp(20, 5, 4, k)))],
    [hyp(10, 4, 3, 2), bin(3, 0.4, 2), sum([0, 1, 2, 3].map((k) => k * hyp(10, 4, 3, k))), 'Khi tổng thể rất lớn so với mẫu']],
  'ch04-normal': [
    [(54 - 45) / 6, 1 - Phi(1.5), Phi(2) - Phi(-1), 45 + 1.645 * 6],
    [500 + 1.96 * 4, 500 + 1.96 * 2, (1.96 * 2 * 10000) / 1000, 'Không, phải kiểm tra dạng phân phối']],
  'ch04-select-model': [
    ['Poisson', Math.exp(-3), 3 * 2, Math.exp(-1.5)],
    ['Siêu bội', 'Nhị thức', 'Chưa đủ dữ kiện', sum([0, 1, 2, 3, 4, 5].map((k) => k * hyp(30, 9, 5, k)))]],
  'ch05-sampling': [
    [0.5, E([12, 20, 30], [0.5, 0.3, 0.2]), mean([12, 20, 30]), 150 * 0.5],
    ['Mẫu ngẫu nhiên (400)', 'Thiên lệch tự chọn', 'Chỉ người dùng ứng dụng', Math.sqrt(0.61 * 0.39 / 400)]],
  'ch05-descriptive': [
    [mean([7, 9, 10, 12, 22]), 10, ss([7, 9, 10, 12, 22]) / 4, Math.sqrt(ss([7, 9, 10, 12, 22]) / 4)],
    [mean([3, 4, 4, 5, 34]), 4, ss([3, 4, 4, 5, 34]) / 5, ss([3, 4, 4, 5, 34]) / 4, 'Trung vị']],
  'ch05-clt': [
    [40 / Math.sqrt(64), 1 - Phi(2), Phi(1) - Phi(-1)],
    [(40 / 2) ** 2, 40 / Math.sqrt(256), 'Sai số chuẩn của trung bình mẫu', NO]],
  'ch05-difference': [
    [81 / 81, 144 / 64, Math.sqrt(81 / 81 + 144 / 64)],
    ['Ghép cặp', mean(D54), ss(D54) / 4, Math.sqrt(ss(D54) / 4 / 5), 'Không: thiếu thông tin ghép cặp']],
  'ch05-chi-square': [
    [20, (20 * 8) / 5, 'Có'],
    [ss([4, 6, 8, 10, 12]) / 4, 4, ss([4, 6, 8, 10, 12]) / 4, 'Không dùng kết luận χ² chính xác']],
  'ch06-point-estimate': [
    [9 + 0, 4 + 1 ** 2, 'T2'],
    [12 / Math.sqrt(144), 6 / Math.sqrt(25), 'A', 45 / 60, NO]],
  'ch06-mean-ci': [
    ['t với df = 15', 4 / 4, 2.131, 52.4 - 2.131, 52.4 + 2.131],
    [310 - zq[0] * 2.5, 310 + zq[0] * 2.5, zq[1] * 2.5, 'Quy trình lặp lại cho khoảng chứa μ khoảng 95% số lần']],
  'ch06-proportion-ci': [
    [168 / 240, Math.sqrt((168 / 240) * (72 / 240) / 240), 0.7 - 1.96 * Math.sqrt(0.21 / 240), 0.7 + 1.96 * Math.sqrt(0.21 / 240)],
    [0, 'Wilson', wilsonHi(0, 25, 1.96), NO]],
  'ch06-difference-ci': [
    [120 / 300 - 90 / 300, Math.sqrt((0.3 * 0.7 + 0.4 * 0.6) / 300), 0.1 - 1.96 * Math.sqrt(0.45 / 300), 0.1 + 1.96 * Math.sqrt(0.45 / 300), NO],
    [Math.sqrt(8 ** 2 / 64 + 6 ** 2 / 36), 3 - 1.96 * Math.sqrt(2), 3 + 1.96 * Math.sqrt(2), 'Phải xét khoảng của hiệu, khoảng này không chứa 0']],
  'ch06-sample-size': [
    [ceil((1.96 * 18 / 3) ** 2), ceil(1.96 ** 2 * 0.25 / 0.04 ** 2)],
    [ceil(1.96 ** 2 * 0.16 / 0.05 ** 2), 15 * ceil(1.96 ** 2 * 0.16 / 0.0025), ceil(1.96 ** 2 * 0.25 / 0.0025), 15 * ceil(1.96 ** 2 * 0.25 / 0.0025), 'Gấp 4']],
  'ch07-hypothesis-logic': [
    ['p > 0,03', 0.012 <= 0.01 ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀', 0.012 <= 0.05 ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀', 'Nếu H₀ đúng (tại biên), xác suất thấy kết quả ít nhất cực đoan như vậy là 0,012'],
    [bin(6, 0.5, 6), bin(6, 0.5, 5) + bin(6, 0.5, 6), 'R1', bin(6, 0.8, 6), 1 - bin(6, 0.8, 6)]],
  'ch07-one-mean': [
    [(495 - 500) / (10 / 5), 25 - 1, 'Bác bỏ H₀'],
    [(81.5 - 80) / (6 / 6), 1 - Phi(1.5), 'Chưa bác bỏ H₀', 81.5 - 80, NO]],
  'ch07-two-means': [
    [mean(D73), ss(D73) / 5, mean(D73) / Math.sqrt(ss(D73) / 5 / 6), 5, 'Bác bỏ H₀'],
    ['t hai mẫu độc lập (Welch)', Math.sqrt(100 / 25 + 144 / 36), (72 - 66) / Math.sqrt(8), NO]],
  'ch07-one-proportion': [
    [54 / 200, Math.sqrt(0.2 * 0.8 / 200), (54 / 200 - 0.2) / Math.sqrt(0.2 * 0.8 / 200), 'Bác bỏ H₀'],
    [8 * 0.2, 'Nhị thức chính xác', sum([5, 6, 7, 8].map((k) => bin(8, 0.2, k))), 'Bác bỏ H₀']],
  'ch07-ab': [
    [pooled(120, 1000, 156, 1000).p, pooled(120, 1000, 156, 1000).se, pooled(120, 1000, 156, 1000).z, Math.sqrt(0.12 * 0.88 / 1000 + 0.156 * 0.844 / 1000), 'Bác bỏ H₀'],
    [(2150 / 100000 - 2000 / 100000) * 100, pooled(2000, 100000, 2150, 100000).z, 'Có ý nghĩa thống kê nhưng dưới ngưỡng thực tiễn', 'Làm tăng sai lầm loại I']]
};

test('CH03–CH07: đủ 23 bài và mọi đáp án khớp oracle độc lập', () => {
  assert.equal(Object.keys(ORACLE).length, 23);
  const bad = [];
  for (const [lessonId, [s2, s3]] of Object.entries(ORACLE)) {
    for (const [task, expected] of [[T[lessonId].transferQuestion, s2], [T[lessonId].freshVariant, s3]]) {
      assert.equal(task.fields.length, expected.length, `${task.id}: số ô`);
      gradeConstructed(task, expected).forEach((r, i) => {
        if (!r.ok) bad.push(`${task.id}.${r.field.id}: ${r.field.answer} ≠ ${expected[i]}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});

test('mọi ô: khóa duy nhất, phương án chứa đáp án, dung sai không quá rộng', () => {
  const ids = new Set();
  for (const t of Object.values(T).flatMap((l) => [l.transferQuestion, l.freshVariant])) {
    assert.ok(!ids.has(t.id), `trùng ${t.id}`);
    ids.add(t.id);
    assert.equal(new Set(t.fields.map((x) => x.id)).size, t.fields.length, t.id);
    for (const x of t.fields) {
      if (x.options) assert.ok(x.options.includes(x.answer), `${t.id}.${x.id}`);
      else if (x.answer !== 0) assert.ok(x.tolerance <= Math.max(1, Math.abs(x.answer) * 0.04), `${t.id}.${x.id}: dung sai rộng`);
    }
  }
});
