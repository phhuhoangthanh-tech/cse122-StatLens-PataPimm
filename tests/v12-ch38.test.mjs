/** V12.1 đợt 09–11: mỗi bài chương 3–8 một phép đối chiếu riêng (Phụ lục A và B), số kỳ vọng viết tay. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './adaptive-kit.mjs';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { getChapterMicroLessons } from '../js/modules/curriculum/registry.js';
import { runCase, vi as show } from '../js/modules/curriculum/cases/index.js';

const near = (got, want, at, tol = 1e-9) => assert.ok(Math.abs(got - want) < tol, `${at}: ${got} ≠ ${want}`);
const add = (list) => list.reduce((s, v) => s + v, 0);
const avg = (list) => add(list) / list.length;
const model = (id, change = {}) => {
  const spec = VISUAL_SPECS[id];
  return spec.model({ ...Object.fromEntries(spec.controls.map((c) => [c.key, c.value])), ...change });
};

const INVARIANTS = {
  'ch03-expectation': () => [0.2, 0.7].forEach((p) => near(model('ch03-expectation', { p, low: 100, high: 400 }).mean, p * 100 + (1 - p) * 400, 'tâm bằng tổng đóng góp')),
  'ch03-variance': () => {
    const [a, b] = ['tight', 'wide'].map((preset) => model('ch03-variance', { preset }));
    near(a.mean, b.mean, 'giữ tâm');
    assert.ok(b.variance > a.variance);
    [a, b].forEach((m) => near(m.variance, add(m.pairs.map(([x, p]) => p * (x - m.mean) ** 2)), 'tổng bình phương độ lệch'));
  },
  'ch03-linear-transform': () => {
    const [up, down] = ['2', '-2'].map((a) => model('ch03-linear-transform', { a, b: 3 }));
    near(up.meanY, 2 * up.base.mean + 3, 'E(Y)');
    near(down.meanY, -2 * down.base.mean + 3, 'đảo trục');
    [up, down].forEach((m) => near(m.varY, 4 * m.base.variance, 'a²'));
  },
  'ch03-correlation': () => {
    const flat = model('ch03-correlation', { set: 'constant' }).r;
    assert.ok(flat === null || Number.isNaN(flat), `phương sai 0 thì r không xác định, được ${flat}`);
    assert.ok(Math.abs(model('ch03-correlation', { set: 'outlier' }).r - model('ch03-correlation', { set: 'linear' }).r) > 0.05);
    near(model('ch03-correlation', { set: 'negative' }).r, -1, 'r âm', 0.2);
  },
  'ch04-binomial': () => {
    near(model('ch04-binomial', { n: 8, p: 0 }).pmf[0], 1, 'p = 0');
    near(model('ch04-binomial', { n: 8, p: 1 }).pmf[8], 1, 'p = 1');
  },
  'ch04-hypergeometric': () => assert.deepEqual(model('ch04-hypergeometric', { N: 15, K: 5, n: 10 }).support, [0, 5]),
  'ch04-normal': () => {
    const a = model('ch04-normal', { mu: 250, sigma: 4, x: 254 }), b = model('ch04-normal', { mu: 240, sigma: 8, x: 248 });
    near(a.z, 1, 'z'); near(b.z, 1, 'z');
    near(a.tail, b.tail, 'cùng z cùng đuôi');
  },
  'ch04-select-model': () => {
    const [h, b] = ['batch', 'queries'].map((c) => model('ch04-select-model', { case: c }));
    assert.equal(h.model, 'H');
    assert.notEqual(b.model, 'H');
    assert.notDeepEqual(h.path, b.path);
  },
  'ch05-sampling': () => {
    const [eq, prop] = ['equal', 'prop'].map((scheme) => model('ch05-sampling', { scheme }));
    near(eq.weighted, prop.weighted, 'tổng thể không đổi theo cách lấy mẫu');
    assert.ok(Math.abs(eq.sampleMean - prop.sampleMean) > 1e-3);
    near(prop.sampleMean, prop.weighted, 'phân tầng tỷ lệ thì không chệch');
  },
  'ch05-descriptive': () => [17, 100].forEach((x) => {
    const m = model('ch05-descriptive', { x }), data = [...m.data].sort((a, b) => a - b);
    near(m.mean, avg(data), 'trung bình');
    near(m.median, data[Math.floor(data.length / 2)], 'trung vị');
  }),
  'ch05-clt': () => near(model('ch05-clt', { sigma: 12, n: 64 }).se * 2, model('ch05-clt', { sigma: 12, n: 16 }).se, 'SE giảm nửa'),
  'ch05-difference': () => {
    const [a, b] = ['after_before', 'before_after'].map((order) => model('ch05-difference', { order }));
    near(a.mean, -b.mean, 'đổi dấu'); near(a.se, b.se, 'SE giữ');
    assert.deepEqual(a.d.map((v) => -v), b.d);
  },
  'ch05-chi-square': () => [5, 20].forEach((n) => assert.equal(model('ch05-chi-square', { n }).df, n - 1)),
  'ch06-point-estimate': () => [-2, 2].forEach((bias) => {
    const m = model('ch06-point-estimate', { bias, sigma: 2, n: 100 });
    near(m.simMean, bias, 'tâm mô phỏng lệch đúng độ chệch', 0.2);
    near(m.mse, bias ** 2 + m.variance, 'MSE');
  }),
  'ch06-mean-ci': () => {
    const w = ['0.90', '0.95', '0.99'].map((level) => model('ch06-mean-ci', { level }).width);
    assert.ok(w[0] < w[1] && w[1] < w[2], String(w));
  },
  'ch06-proportion-ci': () => [0, 10].forEach((x) => assert.doesNotThrow(() => model('ch06-proportion-ci', { n: 10, x }))),
  'ch06-difference-ci': () => {
    const [a, b] = ['2_1', '1_2'].map((order) => model('ch06-difference-ci', { order }));
    near(b.lower, -a.upper, 'L'); near(b.upper, -a.lower, 'U');
  },
  'ch06-sample-size': () => {
    const [wide, tight] = [2, 1].map((E) => model('ch06-sample-size', { E }));
    assert.ok(tight.n > wide.n);
    [wide, tight].forEach((m) => assert.equal(m.n, Math.ceil(m.exact - 1e-9)));
  },
  'ch07-hypothesis-logic': () => {
    const [a, b] = ['0.01', '0.10'].map((alpha) => model('ch07-hypothesis-logic', { alpha, n: 10, k: 8 }));
    near(a.pValue, b.pValue, 'p không phụ thuộc α');
    assert.notEqual(a.critical, b.critical);
  },
  'ch07-one-mean': () => {
    const [l, r, two] = ['left', 'right', 'two'].map((tail) => model('ch07-one-mean', { tail, mean: 249, s: 2, n: 16 }).pValue);
    near(l + r, 1, 'hai đuôi bù nhau', 1e-6);
    near(two, 2 * Math.min(l, r), 'hai phía', 1e-6);
  },
  'ch07-two-means': () => {
    const [p, w] = ['paired', 'welch'].map((design) => model('ch07-two-means', { design }));
    assert.equal(p.df, 4);
    assert.ok(Math.abs(p.se - w.se) > 0.05);
  },
  'ch07-one-proportion': () => [0.5, 0.9].forEach((p0) => near(model('ch07-one-proportion', { n: 100, x: 60, p0 }).se0, Math.sqrt(p0 * (1 - p0) / 100), 'SE dưới H0')),
  'ch07-ab': () => {
    const [a, b] = ['BA', 'AB'].map((order) => model('ch07-ab', { order }));
    near(a.diff, -b.diff, 'đảo dấu'); near(a.pValue, b.pValue, 'p hai phía giữ');
  },
  'ch08-scatter': () => {
    const [a, b] = [0, 10].map((dy8) => model('ch08-scatter', { dy8 }));
    const moved = b.points.filter((p, i) => p[1] !== a.points[i][1]);
    assert.equal(moved.length, 1);
    near(add(b.points.map((p) => p[1])) - add(a.points.map((p) => p[1])), 10, 'điểm kéo');
  },
  'ch08-ols': () => [1, 2].forEach((b) => {
    const m = model('ch08-ols', { a: 1, b });
    near(m.sse, add(m.points.map(([x, y]) => (y - 1 - b * x) ** 2)), 'SSE');
  }),
  'ch08-diagnostics': () => {
    const [curve, funnel] = ['curve', 'funnel'].map((set) => model('ch08-diagnostics', { set }).residuals.map(([, e]) => e));
    assert.notDeepEqual(curve.map(Math.sign), funnel.map(Math.sign));
    near(add(curve), 0, 'tổng phần dư', 1e-6);
  },
  'ch08-transform': () => assert.throws(() => model('ch08-transform', { zero: 'bad', scale: 'log' }), /log|dương|≤|0/),
  'ch08-coefficient-inference': () => {
    const [a, b] = ['0.90', '0.99'].map((level) => model('ch08-coefficient-inference', { level, b: 0.6 }));
    assert.ok(b.upper - b.lower > a.upper - a.lower);
    near((a.upper + a.lower) / 2, 0.6, 'tâm'); near((b.upper + b.lower) / 2, 0.6, 'tâm');
  },
  'ch08-intervals': () => {
    const [mid, far] = [2.5, 8].map((x0) => model('ch08-intervals', { x0 }));
    assert.ok(far.ciHalf > mid.ciHalf && far.piHalf > mid.piHalf);
    [mid, far].forEach((m) => assert.ok(m.piHalf > m.ciHalf));
  }
};

test('29 bài chương 3–8: thao tác và bất biến riêng của từng bài (Phụ lục A)', () => {
  assert.equal(Object.keys(INVARIANTS).length, 29);
  const bad = Object.entries(INVARIANTS).flatMap(([id, check]) => { try { check(); return []; } catch (e) { return [`${id}: ${e.message}`]; } });
  assert.deepEqual(bad, []);
});

/** Số chuẩn của Phụ lục B, viết như trên giao diện. */
const ANCHORS = {
  '3.1': ['0,95', '9500'], '3.2': ['2,6667', '800/3', '400'], '3.3': ['13', '16', '17'], '3.4': ['0,9899'],
  '4.1': ['0,3487', '0,6513', '0,9'], '4.2': ['0,2817', '0,7183'], '4.3': ['0,1587', '16'], '4.4': ['0,0498'],
  '5.1': ['0,025', '0,031'], '5.2': ['4', '3', '12,5', '10'], '5.3': ['3', '1,5'], '5.4': ['-1,25', '0,9574', '0,4787'], '5.5': ['12', '9'],
  '6.1': ['0,8', '0,04', '0,0126'], '6.2': ['2,131', '248,36', '252,63'], '6.3': ['0,4902', '0,9433', '1,0479'], '6.4': ['0,4', '0,1414', '0,1157', '0,6843'], '6.5': ['1068'],
  '7.1': ['0,0668', '1,64'], '7.2': ['-2', '0,032'], '7.3': ['0,8944', '2,236', '18', '0,0382'], '7.4': ['2,357', '0,0092'], '7.5': ['0,03', '0,0143', '2,10', '0,0355'],
  '8.1': ['2,5', '0,9899'], '8.2': ['1,5', '0,6667', '0,1667'], '8.3': ['0,9643', '0,1667'], '8.4': ['0,1823', '144'], '8.5': ['0,6', '0,2828', '2,12', '0,124'], '8.6': ['0,4', '0,9798', '5,27', '7,11']
};

test('29 bài chương 3–8: số chuẩn có trong kết quả hoặc lời giải của tình huống đầu bài', () => {
  const lessons = [3, 4, 5, 6, 7, 8].flatMap((c) => getChapterMicroLessons(c));
  assert.equal(lessons.length, 29);
  const bad = lessons.flatMap((lesson) => {
    const c = lesson.anchor;
    const text = `${runCase(c).out.map(([, v]) => show(v)).join(' ')} ${c.reveal} ${c.steps.map((s) => s[0]).join(' ')}`.replace(/−/g, '-');
    return ANCHORS[lesson.code].filter((n) => !text.includes(n)).map((n) => `${lesson.code}: thiếu ${n}`);
  });
  assert.deepEqual(bad, []);
});
