/**
 * V10.1 F2 — tính lại độc lập số chính của từng bài từ dữ kiện đề: ví dụ neo (a) và đáp án bài cùng làm (w).
 * w = null nghĩa là câu khái niệm, máy không tính được (cần người rà).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { N_DATA } from '../js/modules/curriculum/n-stage.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const sum = (xs) => xs.reduce((s, v) => s + v, 0);
const mean = (xs) => sum(xs) / xs.length;
const C = (n, k) => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((p, v) => p * v, 1);
const vi = (v, d = 4) => String(Number(v.toFixed(d))).replace('.', ',').replace('-', '−');
const sxx = (xs) => sum(xs.map((x) => (x - mean(xs)) ** 2));
const slope = (xs, ys) => sum(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys)))) / sxx(xs);
const ols = { x: [1, 2, 3, 4], y: [2, 4, 4, 6] };
const b = slope(ols.x, ols.y); const a = mean(ols.y) - b * mean(ols.x);
const sse = sum(ols.x.map((x, i) => (ols.y[i] - a - b * x) ** 2));
const sst = sum(ols.y.map((y) => (y - mean(ols.y)) ** 2));
const wilson = (x, n, z = 1.96) => {
  const p = x / n; const den = 1 + z * z / n; const mid = (p + z * z / (2 * n)) / den;
  const half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den;
  return [mid - half, mid + half];
};

export const AUDIT = {
  '1.1': { a: ['1/4', '1/12', '1/6'], w: '1/4' }, // 0,5×1/2; 0,5×1/6; 2/12; 3/12
  '1.2': { a: [vi(30 + 25 - 10), vi(60 - 45), vi(60 - 10)], w: null },
  '1.3': { a: [vi(5 * 4), vi(C(5, 2))], w: '10.000' },
  '1.4': { a: [vi(1 / 10 + 4 / 10)], w: '6/9' },
  '1.5': { a: [vi(12 + 7 - 3), vi(16 / 100)], w: vi(1 - (0.45 + 0.35 - 0.15), 2) },
  '1.6': { a: [vi(120 / 150), vi(120 / 200)], w: vi(40 / 100) },
  '1.7': { a: [vi((3 / 5) ** 2), vi((3 / 5) * (2 / 4), 2)], w: vi(0.24 / 0.3) },
  '1.8': { a: [vi(0.6 * 0.01), vi(0.4 * 0.04), vi(0.6 * 0.01 + 0.4 * 0.04)], w: vi(0.7 * 0.01 + 0.3 * 0.04) },
  '2.1': { a: [vi(0.9 * 100), vi(0.05 * 900), '2/3'], w: null },
  '2.2': { a: [vi(0.25 + 0.25), vi(0.75)], w: vi(0.2 + 0.5) },
  '2.3': { a: [vi((5 - 2) / 10)], w: vi(1 / (1 / 3)) },
  '2.4': { a: [vi(0.4 + 0.1), vi(0.4 + 0.2)], w: '4x³' },
  '2.5': { a: [vi(0.1 / 0.4), vi(0.3 / 0.4)], w: vi((0.2 + 0.3) * (0.2 + 0.3)) },
  '3.1': { a: [vi(100 * 0.7 + 400 * 0.3)], w: vi(0 * 0.5 + 1 * 0.25 + 4 * 0.25) },
  '3.2': { a: [vi((9 + 9) / 2), vi((1 + 1) / 2)], w: '0,50' },
  '3.3': { a: ['5.030', '3.000', '9.000.000'], w: vi((-3) ** 2 * 4) },
  '3.4': { a: [vi(sum([-1, 0, 1].map((d) => d * 2 * d)) / 2), 'r = 4/√(2 × 8) = 1'], w: '−0,50' },
  '4.1': { a: [vi(0.9 ** 5, 5), vi(1 - 0.9 ** 5, 5)], w: vi(C(4, 2) / 16) },
  '4.2': { a: [vi(C(10, 3)), vi(C(4, 2) * C(6, 1) / C(10, 3))], w: vi(3 * 4 / 10) },
  '4.3': { a: [vi((255 - 250) / 4)], w: vi((255 - 250) / 4) },
  '4.4': { a: [], w: 'B(15; 0,5)' },
  '5.1': { a: [vi(0.6 * 0.02 + 0.3 * 0.04 + 0.1 * 0.10)], w: null },
  '5.2': { a: [vi(mean([10, 12, 12, 14, 17])), vi(sxx([10, 12, 12, 14, 17])), vi(sxx([10, 12, 12, 14, 17]) / 4)], w: vi(20 / 4) },
  '5.3': { a: [vi(12 / Math.sqrt(16)), vi(12 / Math.sqrt(64))], w: vi(2.2 / Math.sqrt(16)) },
  '5.4': { a: ['−4/3', 's_D² = 1/3', 'SE = s_D/√3 = 1/3'], w: vi(2 / Math.sqrt(3), 3) },
  '5.5': { a: [vi((4 + 1 + 1) / 2)], w: 'E = 14 và Var = 28' },
  '6.1': { a: ['8/3', '20/3'], w: null },
  '6.2': { a: [vi(2.131 * 8 / 4), vi(250 - 4.262, 2), vi(250 + 4.262, 2)], w: null },
  '6.3': { a: [vi(17 / 20), vi(wilson(17, 20)[0], 3), vi(wilson(17, 20)[1], 3)], w: vi(Math.sqrt(0.25 / 400)) },
  '6.4': { a: [vi(-2.768, 2), '1/3'], w: null },
  '6.5': { a: [vi((1.96 * 10 / 2) ** 2, 2), vi(Math.ceil((1.96 * 10 / 2) ** 2))], w: null },
  '7.1': { a: ['1/32', vi(0.8 ** 5, 2)], w: null },
  '7.2': { a: [vi((246 - 250) / (8 / Math.sqrt(16)))], w: vi((248.625 - 248.5) / (0.8315 / 4), 1) },
  '7.3': { a: [vi(mean([-2, -1, -1]) / (1 / 3))], w: vi(15 + 15 - 2) },
  '7.4': { a: [vi(1 - sum([0, 1, 2, 3, 4].map((k) => C(20, k) * 0.1 ** k * 0.9 ** (20 - k))), 3)], w: vi(2 * 0.0478) },
  '7.5': { a: [vi((0.3 - 0.2) / Math.sqrt(0.25 * 0.75 * (2 / 200)), 2), vi(Math.sqrt(0.25 * 0.75 * (2 / 200)), 4)], w: vi(94 / 400) },
  '8.1': { a: [], w: vi(16.9 - (1.1 + 0.312 * 50), 1) },
  '8.2': { a: [vi(sse), `b = ${vi(b)}`, `a = ${vi(a)}`], w: vi(slope([1, 2, 3], [2, 3, 6])) },
  '8.3': { a: [vi(sst), vi(1 - sse / sst), vi(sse / 2)], w: `R² = 0,80 và s² = ${vi(20 / 10)},0` },
  '8.4': { a: [vi(Math.log(2), 3)], w: vi(Math.exp(2), 3) },
  '8.5': { a: [vi(Math.sqrt(0.8 / 2) / Math.sqrt(5), 3), vi(1.2 / (Math.sqrt(0.4) / Math.sqrt(5)), 2)], w: `SE(b) = ${vi(3 / Math.sqrt(36))} và t = +4,0 (df = ${12 - 2})` },
  '8.6': { a: [vi(4.303 * Math.sqrt(0.4) * Math.sqrt(1 / 4), 2), vi(4.303 * Math.sqrt(0.4) * Math.sqrt(1 + 1 / 4), 2)], w: null }
};

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
test('V101-07 số của ví dụ neo và đáp án bài cùng làm khớp phép tính lại, đủ 42 bài', () => {
  assert.equal(Object.keys(AUDIT).length, lessons.length);
  const wrong = lessons.flatMap((lesson) => {
    const { a: expected, w } = AUDIT[lesson.code];
    const data = N_DATA[lesson.code];
    const text = JSON.stringify([data.c[0], data.c[1], data.c[2]]);
    const g = lesson.navigate.guidedCheck;
    const answer = g.options ? g.options.find((o) => o.isCorrect).label : vi(g.answer);
    return [
      ...expected.filter((value) => !value || !text.includes(value)).map((value) => `${lesson.code} neo thiếu ${value}`),
      ...(w !== null && !answer.includes(w) ? [`${lesson.code} cùng làm: ${answer} ≠ ${w}`] : [])
    ];
  });
  assert.deepEqual(wrong, []);
});
