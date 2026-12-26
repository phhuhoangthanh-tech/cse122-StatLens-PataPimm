import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { defaultParams, restoreParams, buildRegistry, createFieldEvaluator, createRatioChecker, simulateTrials, createSeededRng } from '../js/modules/visual-lens/core.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const run = (id, overrides = {}) => VISUAL_SPECS[id].model({ ...defaultParams(VISUAL_SPECS[id]), ...overrides });
const near = (actual, expected, eps = 1e-4) => assert.ok(Math.abs(actual - expected) < eps, `${actual} ≠ ${expected}`);
const lessonIds = Object.values(CHAPTER_PLANS).flatMap((plan) => plan.lessons.map((lesson) => lesson.id));

test('mỗi bài trong 42 bài có đúng một hình tương tác riêng', () => {
  assert.equal(lessonIds.length, 42);
  assert.deepEqual(Object.keys(VISUAL_SPECS).sort(), [...lessonIds].sort());
});

test('mọi spec vẽ được, chấm được ở giá trị mặc định và ở mọi biên điều khiển', () => {
  Object.values(VISUAL_SPECS).forEach((spec) => {
    const base = defaultParams(spec);
    const variants = [base, ...spec.controls.flatMap((c) => {
      const values = c.type === 'select' ? c.options.map(([v]) => v)
        : c.type === 'pick' ? [[], c.options.map(([v]) => v)] : [c.min, c.max];
      return values.map((v) => ({ ...base, [c.key]: v }));
    })];
    variants.forEach((params) => {
      let result;
      try { result = spec.model(params); } catch (error) { assert.match(error.message, /\S/); return; }
      [false, true].forEach((shown) => assert.doesNotMatch(spec.view(result, params, shown), /NaN|Infinity|>undefined</, spec.id));
      spec.fields.forEach((f) => {
        const answer = f.answer(result, params);
        assert.ok(answer !== undefined && !Number.isNaN(answer), `${spec.id}.${f.key}`);
      });
      assert.equal(typeof spec.explain(result, params), 'string');
    });
  });
});

test('CH01: số liệu kiểm chứng theo đặc tả V9', () => {
  near(run('ch01-sample-space').probability, 1 / 6);
  near(run('ch01-sample-space').naive, 2 / 8);
  const algebra = (expr) => run('ch01-event-algebra', { expr, joint: 10 }).size;
  assert.deepEqual(['and', 'or', 'xor', 'nor', 'notboth'].map(algebra), [10, 45, 35, 15, 50]);
  const count = (order, repeat, n, k) => run('ch01-counting', { order, repeat, n, k }).count;
  assert.equal(count('set', 'no', 5, 2), 10);
  assert.equal(count('seq', 'no', 5, 2), 20);
  assert.equal(count('set', 'no', 7, 3), 35);
  assert.equal(count('seq', 'no', 7, 3), 210);
  assert.equal(count('seq', 'yes', 4, 3), 64);
  assert.equal(count('seq', 'no', 4, 3), 24);
  near(run('ch01-probability-model').oneOrFour, 0.5);
  assert.throws(() => run('ch01-probability-model', { w1: 0, w2: 0, w3: 0, w4: 0 }), RangeError);
  const add = run('ch01-addition', { a: 70, b: 55, joint: 25, total: 250 });
  assert.deepEqual([add.union, add.exactlyOne, add.neither], [100, 75, 150]);
  near(run('ch01-conditional').value, 0.8);
  near(run('ch01-conditional', { given: 'spam' }).value, 0.6);
  assert.equal(run('ch01-conditional', { countB: 0 }).value, null);
  near(run('ch01-independence', { good: 2, bad: 3, event: 'both' }).value, 0.3);
  near(run('ch01-independence', { good: 2, bad: 3, event: 'both', replace: 'yes' }).value, 0.36);
  near(run('ch01-independence', { good: 2, bad: 3 }).value, 0.6);
  near(run('ch01-total-prob-bridge', { mA: 60, mB: 40, rA: 1, rB: 4 }).total, 0.022);
});

test('CH02: Bayes, rời rạc, liên tục, đồng thời, có điều kiện', () => {
  near(run('ch02-bayes').precision, 2 / 3);
  near(run('ch02-bayes', { prev: 1 }).precision, 2 / 13);
  assert.equal(run('ch02-bayes', { prev: 0, fpr: 0 }).precision, null);
  assert.deepEqual(run('ch02-discrete').pmf, [0.25, 0.5, 0.25]);
  near(run('ch02-discrete').cdfAt, 0.75);
  near(run('ch02-continuous', { shape: 'uniform' }).area, 0.3);
  near(run('ch02-continuous', { shape: 'linear', from: 50, to: 100 }).area, 0.75);
  assert.equal(run('ch02-continuous', { from: 40, to: 40 }).area, 0);
  assert.deepEqual(run('ch02-joint').mg.x.map((v) => +v.toFixed(2)), [0.5, 0.5]);
  assert.deepEqual(run('ch02-joint').mg.y.map((v) => +v.toFixed(2)), [0.6, 0.4]);
  near(run('ch02-joint', { mode: 'triangle' }).fx, 1);
  near(run('ch02-conditional-rv').cond[1], 0.75);
  near(run('ch02-conditional-rv').mg.x[1], 0.5);
  assert.equal(run('ch02-conditional-rv', { p00: 0.4, p01: 0, p10: 0.6 }).cond, null);
});

test('CH03–CH04: đặc trưng số và mô hình xác suất', () => {
  near(run('ch03-expectation').mean, 190);
  near(run('ch03-variance').variance, 9);
  near(run('ch03-variance', { x1: 4, x2: 6 }).variance, 1);
  near(run('ch03-linear-transform').meanY, 5030);
  near(run('ch03-linear-transform').varY, 9e6);
  assert.deepEqual([run('ch03-correlation').r, run('ch03-correlation').cov], [1, 2]);
  near(run('ch03-correlation', { set: 'ushape' }).r, 0);
  assert.equal(run('ch03-correlation', { set: 'constant' }).r, null);
  near(run('ch04-binomial').value, 0.40951);
  near(run('ch04-binomial', { p: 0.3, k: 2, event: 'eq' }).value, 0.3087);
  near(run('ch04-hypergeometric', { event: 'eq' }).value, 24 / 91);
  near(run('ch04-hypergeometric', { k: 1 }).value, 67 / 91);
  assert.equal(run('ch04-hypergeometric', { N: 8, K: 6, n: 5 }).support[0], 3);
  near(run('ch04-hypergeometric', { N: 10, K: 4, n: 3, k: 2, event: 'eq' }).value, 0.3);
  near(run('ch04-normal').z, 1.25);
  near(run('ch04-normal').tail, 0.10565);
  near(run('ch04-normal').within, 0.682689);
  near(run('ch04-select-model', { case: 'batch' }).value, 27 / 95);
  near(run('ch04-select-model', { case: 'queries' }).value, 0.2775);
  near(run('ch04-select-model', { case: 'arrivals' }).value, Math.exp(-3.5));
  near(run('ch04-select-model', { case: 'wait' }).value, Math.exp(-4.5));
  assert.equal(run('ch04-select-model', { case: 'unknown' }).value, null);
});

test('CH05–CH06: mẫu và ước lượng', () => {
  near(run('ch05-sampling').weighted, 0.034);
  near(run('ch05-sampling').raw, 0.0533333);
  const d = run('ch05-descriptive');
  assert.deepEqual([d.mean, d.median, d.ss, d.s2], [13, 12, 28, 7]);
  near(run('ch05-clt').se, 1.5);
  near(run('ch05-clt', { n: 16 }).se, 3);
  near(run('ch05-difference').se, 1 / 3);
  near(run('ch05-difference', { design: 'independent' }).se, Math.sqrt(5));
  near(run('ch05-chi-square').q, 24.75);
  assert.equal(run('ch05-chi-square').df, 11);
  near(run('ch05-chi-square', { n: 10, s: 3, sigma0: 2 }).q, 20.25);
  near(run('ch06-point-estimate', { n: 25 }).se * 2, run('ch06-point-estimate', { n: 100 }).se * 4);
  near(run('ch06-mean-ci', { known: 'sigma' }).critical, 1.959964);
  near(run('ch06-mean-ci').critical, 2.13145);
  near(run('ch06-proportion-ci').pHat, 0.85);
  const full = run('ch06-proportion-ci', { x: 20 });
  assert.equal(full.margin, 0);
  assert.ok(full.wilson[1] - full.wilson[0] > 0.1);
  assert.equal(run('ch06-sample-size').n, 97);
});

test('CH07–CH08: kiểm định và hồi quy', () => {
  near(run('ch07-hypothesis-logic').pValue, 1 / 32);
  near(run('ch07-hypothesis-logic', { n: 10, k: 9 }).pValue, 11 / 1024);
  near(run('ch07-one-mean').t, -6.6185, 1e-3);
  near(run('ch07-two-means').t, 3 / Math.sqrt(2.5 / 5));
  const prop = run('ch07-one-proportion');
  near(prop.pValue, 0.0478, 5e-4);
  near(prop.exact, 0.0726, 5e-4);
  near(run('ch07-ab').pool, 0.235);
  const best = run('ch08-ols', { set: 'three', a: 1, b: 2 });
  assert.deepEqual([best.best.b, best.best.a, best.sse], [2, 1, 0]);
  assert.deepEqual(best.grad.map(Math.abs), [0, 0]);
  assert.equal(run('ch08-ols', { set: 'constant' }).best.b, null);
  near(run('ch08-diagnostics').r2, 1 - run('ch08-diagnostics').sse / run('ch08-diagnostics').sst);
  assert.throws(() => run('ch08-transform', { zero: 'bad' }), RangeError);
  near(run('ch08-transform').y, 2 * Math.exp(2), 1e-6);
  assert.equal(run('ch08-coefficient-inference').df, 2);
  const interval = run('ch08-intervals');
  assert.ok(interval.piHalf > interval.ciHalf);
  assert.ok(run('ch08-intervals', { x0: 6 }).ciHalf > interval.ciHalf);
});

test('higher-order: callback được gọi đúng và closure giữ cấu hình', () => {
  const calls = [];
  const out = simulateTrials(3, (rng, i) => { calls.push(i); return rng(); }, createSeededRng(1));
  assert.deepEqual(calls, [0, 1, 2]);
  assert.equal(out.length, 3);
  assert.throws(() => simulateTrials(0, () => 1), TypeError);
  assert.equal(createRatioChecker({ abs: 0.1, rel: 0 })(1.05, 1), true);
  assert.equal(createRatioChecker()(1.05, 1), false);
  let seen = 0;
  const evaluate = createFieldEvaluator([{ key: 'a', label: 'A', answer: (r) => { seen += 1; return r.v; } }, { key: 'b', label: 'B', answer: () => null }]);
  assert.deepEqual(evaluate({ a: '0,5', b: 'không xác định' }, { v: 0.5 }, {}).map((v) => v.ok), [true, true]);
  assert.equal(seen, 1);
  assert.equal(evaluate({ a: '', b: '0' }, { v: 0 }, {}).some((v) => v.ok), false);
  assert.throws(() => buildRegistry([{ id: 'x' }]), /thiếu/);
});

test('tham số khôi phục từ bộ nhớ bị hỏng hoặc bị sửa sẽ bị bỏ qua', () => {
  const spec = VISUAL_SPECS['ch01-sample-space'];
  const restored = restoreParams(spec, { event: ['N1', '<img>'], trials: '"><script>', seed: 3, extra: 1 });
  assert.deepEqual(restored, { event: ['N5', 'N6'], s: 0.5, trials: 100, seed: 3 });
});
