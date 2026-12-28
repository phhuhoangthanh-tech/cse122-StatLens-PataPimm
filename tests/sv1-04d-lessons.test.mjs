/**
 * 04D mục 4: phép thử phân biệt cho từng bài trong 42 bài. Kỳ vọng tính tay, không gọi lại hàm đang kiểm.
 * `lab` = đặt được ngay trên thí nghiệm của bài (mọi giá trị nằm trong ô điều khiển).
 * `fixture` = dữ kiện 04D không đặt được trên thí nghiệm; kiểm bằng hàm sản phẩm hoặc bất biến tương đương.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { CH01_SPECS } from '../js/modules/visual-lens/ch01.js';
import { CH02_SPECS } from '../js/modules/visual-lens/ch02.js';
import { CH03_SPECS } from '../js/modules/visual-lens/ch03.js';
import { CH04_SPECS } from '../js/modules/visual-lens/ch04.js';
import { CH05_SPECS } from '../js/modules/visual-lens/ch05.js';
import { CH06_SPECS } from '../js/modules/visual-lens/ch06.js';
import { CH07_SPECS } from '../js/modules/visual-lens/ch07.js';
import { CH08_SPECS } from '../js/modules/visual-lens/ch08.js';
import { defaultParams } from '../js/modules/visual-lens/core.js';
import { oneVariable } from '../js/modules/calc/stat-dist.js';
import { chiSquareCDF } from '../js/modules/distribution.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';

const SPECS = Object.fromEntries([CH01_SPECS, CH02_SPECS, CH03_SPECS, CH04_SPECS, CH05_SPECS, CH06_SPECS, CH07_SPECS, CH08_SPECS].flat().map((s) => [s.id, s]));
const near = (got, want, tol = 1e-6) => assert.ok(Math.abs(got - want) <= tol, `${got} ≠ ${want}`);
const model = (id, params = {}) => SPECS[id].model({ ...defaultParams(SPECS[id]), ...params });
const reachable = (id, params) => Object.entries(params).every(([key, v]) => {
  const c = SPECS[id].controls.find((x) => x.key === key);
  if (!c) return false;
  if (c.options) return Array.isArray(v) ? v.every((x) => c.options.some(([o]) => o === x)) : c.options.some(([o]) => o === String(v));
  return v >= c.min && v <= c.max && Math.abs((v - c.min) / c.step - Math.round((v - c.min) / c.step)) < 1e-6;
});
const log = [];
/** Đặt bộ số trên thí nghiệm: vừa kiểm kết quả, vừa bắt buộc bộ số đó bấm được trên giao diện. */
const lab = (id, params, check) => {
  assert.ok(reachable(id, params), `${id}: ${JSON.stringify(params)} không đặt được trên giao diện`);
  check(model(id, params));
  log.push({ id, kind: 'lab', params });
};
const fixture = (id, note, check) => { check(); log.push({ id, kind: 'fixture', note }); };

const CASES = {
  'ch01-sample-space': () => lab('ch01-counting', { n: 2, k: 2, order: 'seq', repeat: 'yes' }, (r) => { assert.equal(r.count, 4); }),
  'ch01-event-algebra': () => [[12, 43], [20, 35], [0, 55], [25, 30], [12, 43]].forEach(([joint, union]) => lab('ch01-event-algebra', { joint, expr: 'or' }, (r) => assert.equal(r.size, union))),
  'ch01-counting': () => { lab('ch01-counting', { n: 5, k: 2, order: 'set', repeat: 'no' }, (r) => assert.equal(r.count, 10)); lab('ch01-counting', { n: 5, k: 2, order: 'seq', repeat: 'no' }, (r) => assert.equal(r.count, 20)); },
  'ch01-probability-model': () => lab('ch01-probability-model', { w1: 2, w2: 2, w3: 3, w4: 3 }, (r) => { near(r.probs[3], 0.3); near(r.probs.reduce((s, v) => s + v, 0), 1); }),
  'ch01-addition': () => lab('ch01-addition', { a: 60, b: 40, joint: 20 }, (r) => near(r.pUnion, 0.4)),
  'ch01-conditional': () => lab('ch01-conditional', { scene: 'mail', given: 'link', countB: 50, joint: 40 }, (r) => { assert.equal(r.den, 50); near(r.value, 0.8); }),
  'ch01-independence': () => {
    fixture('ch01-independence', 'P(A)=0,5 và P(B)=0,4: giao 0,2 = tích (độc lập); giao 0 thì hợp 0,9 (xung khắc)', () => { near(0.5 * 0.4, 0.2); near(model('ch01-addition', { a: 100, b: 80, joint: 0 }).pUnion, 0.9); });
    lab('ch01-independence', { good: 6, bad: 4, replace: 'yes' }, (r) => near(r.afterBad, r.p1));
    lab('ch01-independence', { good: 6, bad: 4, replace: 'no' }, (r) => assert.notEqual(r.afterBad, r.p1));
  },
  'ch01-total-prob-bridge': () => lab('ch01-total-prob-bridge', { mA: 60, mB: 40, rA: 2, rB: 5 }, (r) => near(r.total, 0.032)),
  'ch02-bayes': () => lab('ch02-bayes', { prev: 40, tpr: 5, fpr: 2 }, (r) => near(r.precision, 0.625)),
  'ch02-discrete': () => lab('ch02-discrete', { p1: 0.5, p2: 0.6, t: 1 }, (r) => { [0.2, 0.5, 0.3].forEach((p, i) => near(r.pmf[i], p)); near(r.cdfAt, 0.7); }),
  'ch02-continuous': () => { lab('ch02-continuous', { shape: 'uniform', from: 20, to: 50 }, (r) => near(r.area, 0.3)); lab('ch02-continuous', { shape: 'uniform', from: 20, to: 20 }, (r) => near(r.area, 0)); },
  'ch02-joint': () => lab('ch02-joint', { p00: 0.1, p01: 0.2, p10: 0.3 }, (r) => { near(r.mg.x[0], 0.3); near(r.mg.y[0], 0.4); }),
  'ch02-conditional-rv': () => lab('ch02-conditional-rv', { p00: 0.1, p01: 0.3, p10: 0.2, y: '0' }, (r) => near(r.cond[0], 1 / 3)),
  'ch03-expectation': () => lab('ch03-expectation', { low: 0, high: 100, p: 0.5 }, (r) => near(r.mean, 50)),
  'ch03-variance': () => { lab('ch03-variance', { preset: 'custom', x1: 4, x2: 6, p1: 0.5, p2: 0.5 }, (r) => { near(r.mean, 5); near(r.variance, 1); }); lab('ch03-variance', { preset: 'custom', x1: 0, x2: 10, p1: 0.5, p2: 0.5 }, (r) => { near(r.mean, 5); near(r.variance, 25); }); },
  'ch03-linear-transform': () => {
    lab('ch03-linear-transform', { a: '2', b: 0 }, (r) => { near(r.meanY, 10); near(r.varY, 36); });
    fixture('ch03-linear-transform', 'Thí nghiệm cố định E(X)=5, Var=9; Y=2X+3 với E=4, Var=5: tính tay', () => { near(2 * 4 + 3, 11); near(2 ** 2 * 5, 20); });
  },
  'ch03-correlation': () => lab('ch03-correlation', { set: 'ushape' }, (r) => near(r.r, 0)),
  'ch04-binomial': () => lab('ch04-binomial', { n: 3, p: 0.5, k: 2, event: 'eq' }, (r) => near(r.value, 3 / 8)),
  'ch04-hypergeometric': () => lab('ch04-hypergeometric', { N: 5, K: 2, n: 2, k: 2, event: 'eq' }, (r) => { near(r.value, 1 / 10); near(r.iidValue, 4 / 25); }),
  'ch04-normal': () => lab('ch04-normal', { mu: 250, sigma: 4, x: 254, tail: 'right' }, (r) => { near(r.z, 1); near(r.right, 0.158655, 1e-5); }),
  'ch04-select-model': () => { lab('ch04-select-model', { case: 'batch' }, (r) => assert.equal(r.model, 'H')); lab('ch04-select-model', { case: 'queries' }, (r) => assert.equal(r.model, 'B')); },
  'ch05-sampling': () => lab('ch05-sampling', { scheme: 'morning' }, (r) => { assert.deepEqual(r.sw, [1, 0, 0]); assert.ok(!SPECS['ch05-sampling'].controls.some((c) => c.key === 'n')); }),
  'ch05-descriptive': () => fixture('ch05-descriptive', 'Lương 5, 6, 7 đổi 7 thành 70 (máy tính thống kê)', () => {
    const value = (data, re) => oneVariable(data).find((row) => re.test(row.label)).value;
    near(value([5, 6, 7], /^Trung vị/), 6); near(value([5, 6, 70], /^Trung vị/), 6);
    near(value([5, 6, 7], /^Trung bình/), 6); near(value([5, 6, 70], /^Trung bình/), 27);
  }),
  'ch05-clt': () => { lab('ch05-clt', { sigma: 10, n: 25 }, (r) => near(r.se, 2)); lab('ch05-clt', { sigma: 10, n: 100 }, (r) => near(r.se, 1)); },
  'ch05-difference': () => {
    const ab = model('ch05-difference', { order: 'after_before' });
    lab('ch05-difference', { order: 'before_after' }, (r) => { near(r.mean, -ab.mean); near(r.se, ab.se); });
  },
  'ch05-chi-square': () => lab('ch05-chi-square', { n: 10, s: 3, sigma0: 2 }, (r) => { assert.equal(r.df, 9); near(r.q, 9 * 9 / 4); near(r.tail, 1 - chiSquareCDF(81 / 4, 9)); }),
  'ch06-point-estimate': () => fixture('ch06-point-estimate', 'Mẫu 2, 4, 6 (máy tính thống kê); phương sai mẫu chia n − 1', () => {
    const rows = oneVariable([2, 4, 6]);
    near(rows.find((r) => /^Trung bình/.test(r.label)).value, 4);
    near(rows.find((r) => /^Phương sai mẫu/.test(r.label)).value, 4);
  }),
  'ch06-mean-ci': () => { const low = model('ch06-mean-ci', { level: '0.90' }); lab('ch06-mean-ci', { level: '0.95' }, (r) => assert.ok(r.width > low.width && r.se > 0)); },
  'ch06-proportion-ci': () => { const small = model('ch06-proportion-ci', { n: 100, x: 40 }); lab('ch06-proportion-ci', { n: 200, x: 80 }, (r) => { near(r.pHat, small.pHat); assert.ok(r.margin < small.margin); }); },
  'ch06-difference-ci': () => { const ab = model('ch06-difference-ci', { order: '2_1' }); lab('ch06-difference-ci', { order: '1_2' }, (r) => { near(r.lower, -ab.upper); near(r.upper, -ab.lower); }); },
  'ch06-sample-size': () => { const wide = model('ch06-sample-size', { E: 2 }); lab('ch06-sample-size', { E: 1 }, (r) => { near(r.exact, 4 * wide.exact); assert.equal(r.n, Math.ceil(r.exact)); }); },
  'ch07-hypothesis-logic': () => {
    lab('ch07-hypothesis-logic', { n: 5, k: 5, alpha: '0.05' }, (r) => assert.ok(r.pValue <= r.alpha));
    lab('ch07-hypothesis-logic', { n: 5, k: 5, alpha: '0.01' }, (r) => { assert.ok(r.pValue > r.alpha); near(r.pValue, 1 / 32); });
  },
  'ch07-one-mean': () => lab('ch07-one-mean', { mean: 250, s: 1, tail: 'two' }, (r) => { near(r.t, 0); near(r.pValue, 1, 1e-6); }),
  'ch07-two-means': () => { const paired = model('ch07-two-means', { design: 'paired' }); lab('ch07-two-means', { design: 'welch' }, (r) => { near(paired.se, Math.sqrt(2.5 / 5)); near(r.se, Math.sqrt(64 / 5 + 81 / 5)); }); },
  'ch07-one-proportion': () => lab('ch07-one-proportion', { n: 100, x: 60, p0: 0.5, tail: 'two' }, (r) => { near(r.se0, 0.05); near(r.z, 2); }),
  'ch07-ab': () => fixture('ch07-ab', 'A 10/100, B 15/100: cỡ nhóm 100 nằm trong khoảng của thí nghiệm (bước 50)', () => {
    const r = model('ch07-ab', { n1: 100, x1: 10, n2: 100, x2: 15, order: 'BA' });
    near(r.diff, 0.05); near(r.diff / r.p1, 0.5); assert.ok(r.pValue > 0.05);
  }),
  'ch08-scatter': () => { const base = model('ch08-scatter', { dy8: 0 }); lab('ch08-scatter', { dy8: 20 }, (r) => { assert.notEqual(r.fit.b, base.fit.b); assert.ok(r.rCorr < base.rCorr); }); },
  'ch08-ols': () => lab('ch08-ols', { set: 'three', a: 1, b: 2 }, (r) => { near(r.best.a, 1); near(r.best.b, 2); near(r.sse, 0); }),
  'ch08-diagnostics': () => lab('ch08-diagnostics', { set: 'funnel' }, (r) => {
    const size = r.residuals.map(([, e]) => Math.abs(e));
    const half = Math.floor(size.length / 2);
    const mean = (xs) => xs.reduce((s, v) => s + v, 0) / xs.length;
    assert.ok(mean(size.slice(-half)) > mean(size.slice(0, half)));
  }),
  'ch08-transform': () => fixture('ch08-transform', 'y ≤ 0 rồi lấy log: mô hình phải báo lỗi miền, không bỏ dòng', () => assert.throws(() => model('ch08-transform', { zero: 'bad', scale: 'log' }), /Có y ≤ 0: không lấy được ln y/)),
  'ch08-coefficient-inference': () => lab('ch08-coefficient-inference', { b: 0.2, s: 0.3, sxx: 5, n: 4, level: '0.95' }, (r) => { assert.ok(r.lower < 0 && r.upper > 0); assert.ok(r.pValue > 0.05); }),
  'ch08-intervals': () => [-2, 2.5, 8].forEach((x0) => lab('ch08-intervals', { x0 }, (r) => assert.ok(r.piHalf > r.ciHalf)))
};

test('manifest: 42 bài đúng tập ID, đúng số bài từng chương, bài nào cũng có phép thử', () => {
  const ids = Object.keys(MICRO_LESSONS_BY_ID);
  assert.deepEqual(Object.keys(CASES).sort(), [...ids].sort());
  assert.deepEqual(Object.keys(SPECS).sort(), [...ids].sort());
  assert.deepEqual(ids.reduce((count, id) => { count[Number(id.slice(2, 4)) - 1] += 1; return count; }, Array(8).fill(0)), [8, 5, 4, 4, 5, 5, 5, 6]);
});

Object.entries(CASES).forEach(([id, run]) => test(`04D mục 4: ${id}`, run));

test('ghi nhật ký phép thử khi được yêu cầu', () => { if (process.env.QA_LOG) writeFileSync(process.env.QA_LOG, JSON.stringify(log, null, 1)); });
