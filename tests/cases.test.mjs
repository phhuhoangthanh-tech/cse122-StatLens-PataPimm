import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, runCase, caseSteps, defaults } from '../js/modules/curriculum/cases/index.js';
import { getMicroLesson, CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';
import { lessonExamples, extraExample } from '../js/modules/curriculum/n-stage.js';
import { gradeConstructed } from '../js/modules/curriculum/deep-renderer.js';
import { rubricOf } from '../js/modules/curriculum/s-rubric.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);

// Oracle chép từ bản đặc tả (atlas mục 5), không lấy từ mã mô hình.
const ORACLE = {
  '1.1': [0.07, 0.075, 0.145], '1.2': [28, 18, 58, 42], '1.3': [56, 336], '1.4': [0.5, 0.3, 0.2], '1.5': [0.17, 0.83],
  '1.6': [0.2, 0.08, 0.5], '1.7': [0.02, 0.98], '1.8': [0.01, 0.034], '2.1': [90, 495, 0.15385, 0.9495], '2.2': [0.8, 0.2],
  '2.3': [2, 0.3], '2.4': [0.2, 0.3], '2.5': [0.28, 0.52, 0.26], '3.1': [0.95, 9500], '3.2': [4, 400, 2.66667],
  '3.3': [13, 16, 17], '3.4': [7, 5, 10, 0.98995], '4.1': [0.34868, 0.65132, 1, 0.9], '4.2': [0.28173, 0.71827], '4.3': [-1, 0.15866, 16],
  '4.4': [0.04979, 0.04979], '5.1': [0.025, 0.031], '5.2': [4, 3, 12.5, 10], '5.3': [3, 1.5], '5.4': [-1.25, 0.95743, 0.47871],
  '5.5': [12, 9], '6.1': [0.8, 0.04, 0.01265], '6.2': [1, 2.13145, 248.369, 252.631], '6.3': [0.8, 0.49, 0.943, 1.048], '6.4': [0.4, 0.14142, 0.116, 0.684],
  '6.5': [1067.111, 1068], '7.1': [0.06681], '7.2': [-2, 15, 0.03197], '7.3': [0.89443, 2.23607, 18, 0.0382], '7.4': [0.15, 2.357, 0.00921],
  '7.5': [0.03, 0.01427, 2.103, 0.0355], '8.1': [2.5, 4, 0.98995], '8.2': [1.5, 0.66667, 0.16667], '8.3': [0.16667, 0.96429], '8.4': [0.18232, 144],
  '8.5': [0.6, 0.28284, 2.1213, 0.124], '8.6': [4, 0.4, 0.9798, 5.273, 7.118]
};

test('LW-05/06: 42 case khớp oracle của đặc tả', () => {
  assert.equal(Object.keys(CASES).length, 42);
  lessons.forEach((l) => {
    const { out } = runCase(CASES[l.code]);
    ORACLE[l.code].forEach((expected, i) => assert.ok(Math.abs(out[i][1] - expected) <= Math.max(6e-4, Math.abs(expected) * 5e-4), `${l.code} #${i}: ${out[i][1]} ≠ ${expected}`));
  });
});

test('LW-06: mọi biên thanh trượt cho số hữu hạn hoặc báo lỗi rõ ràng, hình không có NaN', () => {
  lessons.forEach((l) => {
    const c = CASES[l.code];
    c.in.flatMap((s) => [s.min, s.max].map((v) => ({ ...defaults(c), [s.key]: v }))).forEach((params) => {
      try {
        const r = runCase(c, params);
        const html = drawFigure(r.fig, { current: r.cut || '', steps: caseSteps(c), all: true });
        assert.doesNotMatch(html, /NaN|Infinity|undefined/, `${l.code} ${JSON.stringify(params)}`);
      } catch (e) {
        assert.ok(e instanceof RangeError, `${l.code} ${JSON.stringify(params)}: ${e.message}`);
      }
    });
  });
});

test('LW-05: L, N và S1 dùng cùng một case; S1 chấm K, C, T tách nhau', () => {
  lessons.forEach((l) => {
    const c = CASES[l.code];
    assert.equal(l.locate.scenario, c.s);
    assert.ok(lessonExamples(l)[0].question.startsWith(c.s));
    assert.ok(l.solve.caseQuestion.prompt.startsWith(c.s));
    assert.notEqual(extraExample(l).id, lessonExamples(l)[0].id);
    const item = l.solve.caseQuestion;
    const right = item.fields.map((f) => f.answer);
    assert.deepEqual(rubricOf(gradeConstructed(item, right)), { K: true, C: true, T: true }, l.code);
    const wrongC = right.map((v, i) => (item.fields[i].dim === 'C' ? item.fields[i].options.find((o) => o !== v) : v));
    assert.deepEqual(rubricOf(gradeConstructed(item, wrongC)), { K: true, C: false, T: true }, l.code);
  });
  assert.equal(new Set(lessons.map((l) => l.anchor.ask)).size, 42);
});
