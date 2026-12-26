import { test } from 'node:test';
import assert from 'node:assert/strict';
import { N_DATA, lessonExamples, extraExample, outcomesHtml } from '../js/modules/curriculum/n-stage.js';
import { OUTCOMES, GUIDES, CHAPTER_OUTCOMES } from '../js/modules/curriculum/v10-atlas.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const near = (a, b, tol = 5e-4) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`);
const choose = (n, k) => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1);

test('V10-LO01: 42 bài có mục tiêu K/C/T, hướng dẫn đọc hình và dữ liệu ví dụ riêng', () => {
  assert.equal(Object.keys(N_DATA).length, 42);
  assert.equal(Object.keys(CHAPTER_OUTCOMES).length, 8);
  [OUTCOMES, GUIDES].forEach((table) => {
    assert.deepEqual(Object.keys(table).sort(), lessons.map((l) => l.code).sort());
    [0, 1, 2].forEach((i) => assert.equal(new Set(Object.values(table).map((row) => row[i])).size, 42));
  });
  lessons.forEach((l) => assert.match(outcomesHtml(l), /Học được gì[\s\S]*Hiểu được gì[\s\S]*Dùng ra sao/));
});

test('V10-LO02/03: mỗi ví dụ có hình; số khóa tô khớp số bước; khóa trỏ đúng phần tử', () => {
  lessons.forEach((lesson) => {
    const data = N_DATA[lesson.code];
    const worked = lesson.navigate.workedExamples || [lesson.navigate.workedExample];
    assert.equal(data.w.length, worked.length, lesson.code);
    worked.forEach((w, i) => assert.equal(data.w[i][1].split('|').length, w.steps.length, `${lesson.code} ví dụ mẫu ${i + 1}: số bước`));
    const examples = lessonExamples(lesson);
    assert.equal(examples.length, worked.length + 2);
    examples.forEach((ex) => {
      const all = ex.steps.map(([, hl]) => hl);
      const plain = drawFigure(ex.fig, { steps: all });
      const elements = new Set([...drawFigure(ex.fig).matchAll(/data-k="([^"]+)"/g)].flatMap((m) => m[1].split(' ')));
      assert.doesNotMatch(plain, /NaN|undefined|Infinity/, ex.id);
      all.forEach((hl, i) => {
        const html = drawFigure(ex.fig, { current: hl, history: all.slice(0, i), steps: all });
        assert.doesNotMatch(html, /NaN|undefined|Infinity/, `${ex.id} bước ${i + 1}`);
        hl.split(' ').filter(Boolean).forEach((key) => {
          const isRange = ex.fig[0] === 'D';
          const isDerived = /^[eq]\d$|^(ci|pi|pts)$/.test(key);
          assert.ok(isRange ? key.includes(':') || ['S', 'f'].includes(key) : isDerived || elements.has(key), `${ex.id} bước ${i + 1}: khóa "${key}"`);
        });
      });
    });
  });
});

test('V10: kết quả bị che trước bước tương ứng, hiện đúng sau đó', () => {
  const [anchor] = lessonExamples(lessons.find((l) => l.code === '1.6'));
  const last = extraExample(lessons.find((l) => l.code === '1.1'));
  const all = last.steps.map(([, hl]) => hl);
  assert.doesNotMatch(drawFigure(last.fig, { steps: all }), /1\/12/);
  assert.match(drawFigure(last.fig, { current: all[1], history: all.slice(0, 1), steps: all }), /1\/12/);
  assert.ok(anchor.steps.length === 4);
  const we = lessonExamples(lessons.find((l) => l.code === '4.1')).at(-1);
  assert.match(drawFigure(we.fig), /<b>\?<\/b>/);
});

test('V10 oracle: số trong ví dụ neo được tính lại độc lập', () => {
  near(1 / 12 + 1 / 12, 1 / 6);
  near(120 / 150, 0.8);
  near(90 / 135, 2 / 3);
  near(1 - 0.9 ** 5, 0.40951, 1e-6);
  near((choose(4, 2) * choose(6, 1)) / choose(10, 3), 0.3, 1e-9);
  near(16 / Math.sqrt(64), 2);
  near(2.131 * 2, 4.262);
  near(0.85 + 1.96 * Math.sqrt((0.85 * 0.15) / 20), 1.0065);
  const wilson = (p, n, z = 1.96) => [-1, 1].map((s) => (p + (z * z) / (2 * n) + s * z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n));
  near(wilson(0.85, 20)[0], 0.6396); near(wilson(0.85, 20)[1], 0.9476); near(wilson(0, 10)[1], 0.2775);
  near(-4 / 3 - 4.303 / 3, -2.768, 1e-3);
  near((1.96 * 10) / Math.sqrt(97), 1.9901);
  near(Math.sqrt(0.25 * 0.75 * (2 / 200)), 0.0433);
  const xs = [1, 2, 3, 4]; const ys = [2, 4, 4, 6];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const sxx = sum(xs.map((x) => (x - 2.5) ** 2)); const sxy = sum(xs.map((x, i) => (x - 2.5) * (ys[i] - 4)));
  near(sxy / sxx, 1.2); near(4 - (sxy / sxx) * 2.5, 1);
  near(sum(xs.map((x, i) => (ys[i] - 1 - 1.2 * x) ** 2)), 0.8);
  near(4.303 * Math.sqrt(0.4 * 0.25), 1.361, 1e-3); near(4.303 * Math.sqrt(0.4 * 1.25), 3.043, 1e-3);
  near([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].reduce((s, k) => s + choose(20, k) * 0.1 ** k * 0.9 ** (20 - k), 0), 0.0432);
});
