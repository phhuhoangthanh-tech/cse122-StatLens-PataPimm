import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { symbolsIn } from '../js/modules/curriculum/glossary.js';

const sum = (a) => a.reduce((s, v) => s + v, 0);
const mean = (a) => sum(a) / a.length;
/** Hồi quy tính trực tiếp từ công thức, không dùng mã ứng dụng. */
function ols(x, y) {
  const sxx = sum(x.map((v) => (v - mean(x)) ** 2));
  const sxy = sum(x.map((v, i) => (v - mean(x)) * (y[i] - mean(y))));
  const sst = sum(y.map((v) => (v - mean(y)) ** 2));
  const b1 = sxy / sxx;
  const sse = sst - b1 * sxy;
  const se = Math.sqrt(sse / (x.length - 2) / sxx);
  return { b1, b0: mean(y) - b1 * mean(x), sse, r2: 1 - sse / sst, r: sxy / Math.sqrt(sxx * sst), se, t: b1 / se };
}
const vi = (n, d) => n.toFixed(d).replace('.', ',').replace('-', '−');
const source = (f) => readFileSync(new URL(`../js/modules/curriculum/cases/${f}`, import.meta.url), 'utf8');

test('số trong lời giải câu dự đoán 8.1–8.5 và 5.4 khớp phép tính lại', () => {
  const q = source('quiz-ch7-8.js');
  const has = (text) => assert.ok(q.includes(text), text);
  has(`xuống khoảng ${vi(ols([1, 2, 3, 4], [2, 3, 5, 10]).r, 3)}`);
  const two = ols([1, 2, 3], [2, 4, 8]);
  assert.ok(Math.abs(two.b0 + 4 / 3) < 1e-9);
  has('2/3 → −4/3');
  const three = ols([1, 2, 3], [2, 4, 3]);
  has(`1/6 → ${vi(three.sse, 1)}`);
  has(`xuống ${vi(three.r2, 2)}`);
  has(`gấp ${Math.round(three.sse * 6)} lần`);
  const low = ols([1, 2, 3, 4, 5], [2, 4, 5, 4, 3]);
  has(`0,283 → ${vi(low.se, 3)}`);
  has(`t tụt xuống ${vi(low.t, 2)}`);
  has(`t = ${vi(ols([1, 2, 3, 4, 5], [2, 4, 5, 4, 8]).t, 1)}`);
  const d = [-2, -1, -2, 3];
  assert.ok(source('quiz-ch5-6.js').includes(`s_D vọt lên ${vi(Math.sqrt(sum(d.map((v) => (v - mean(d)) ** 2)) / 3), 2)} s`));
});

test('mã TeX và chỉ số dưới không bị nhận là ký hiệu PI hay chỉnh hợp', () => {
  const names = (text) => symbolsIn(text).map(([s]) => s);
  for (const text of ['\\frac{TPR\\cdot\\pi}{x}', 'E(X) = Σ x_i pi', 'p̂_A(1−p̂_A)/n_A']) {
    assert.ok(!names(text).includes('PI') && !names(text).includes('A(n, k)'), text);
  }
  assert.ok(names('khoảng dự đoán PI').includes('PI'));
  assert.ok(names('A(12, 2) = 132').includes('A(n, k)'));
});

test('2.5 chuyển giao: số truy vấn còn lại khớp tổng 500 ở mọi biến thể', async () => {
  const src = readFileSync(new URL('../js/modules/curriculum/self-specs-1.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('(420 truy vấn'));
  assert.ok(src.includes('(${500 - totRow} truy vấn còn lại'));
});

test('“Coverage” và giá trị tuyệt đối không bị nhận là Cov hay xác suất có điều kiện', () => {
  const names = (text) => symbolsIn(text).map(([s]) => s);
  assert.ok(!names('Coverage của khoảng').includes('Cov'));
  assert.ok(!names('P(|X − μ| ≥ 2σ)').includes('P(A | B)'));
  assert.ok(names('Cov(X, Y) và P(A | B)').includes('Cov'));
  assert.ok(names('P(rác | có cờ)').includes('P(A | B)'));
});

test('Bài viết lại: câu L dùng đúng số liệu của bước E', async () => {
  const { HOOKS } = await import('../js/modules/curriculum/hooks.js');
  const { PA2 } = await import('../js/modules/curriculum/pa2.js');
  const codes = '4.1 5.2 1.4 1.5 1.7 1.8 2.2 2.3 2.4 2.5 3.1 3.3 3.4 4.3 4.4 5.1 5.4 6.1 6.3 6.4 6.5 7.1 7.3 7.4 8.1 8.2 8.3 8.4'.split(' ');
  const numbers = (text) => text.match(/\d+(?:[.,]\d+)*/g) || [];
  for (const code of codes) {
    const hook = HOOKS[code];
    const shown = new Set(numbers([hook.s, hook.ask, ...hook.a.flat()].join(' ')));
    const missing = numbers(PA2[code].data).filter((x) => !shown.has(x));
    assert.deepEqual(missing, [], `${code}: ${PA2[code].data}`);
  }
});

test('Bài viết lại: lựa chọn đã lưu cho câu cũ không khớp id mới', async () => {
  const { hookOptions } = await import('../js/modules/curriculum/hooks.js');
  assert.ok(hookOptions('4.4').every((o) => o.id.startsWith('h4.4e-')));
  assert.ok(hookOptions('1.2').every((o) => o.id.startsWith('h1.2-')));
});
