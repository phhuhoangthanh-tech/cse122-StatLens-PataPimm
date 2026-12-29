// Chạy: node --test tests/case-params.test.mjs — 42 case ở nhiều bộ tham số, đối chiếu công thức viết lại độc lập.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, runCase, defaults } from '../js/modules/curriculum/cases/index.js';

const sum = (a) => a.reduce((s, v) => s + v, 0);
const mean = (a) => sum(a) / a.length;
const simpson = (f, a, b, n = 2000) => {
  const h = (b - a) / n;
  return (h / 3) * sum(Array.from({ length: n + 1 }, (_, i) => f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2)));
};
const Phi = (z) => 0.5 + simpson((t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI), 0, z);
// Phân phối t qua phép đổi t = √df·tan θ: không cần hàm gamma, khác hẳn cách trong mã nguồn.
const T = (t, df) => {
  const g = (u) => Math.max(0, Math.cos(u)) ** (df - 1);
  return simpson(g, -Math.PI / 2, Math.atan(t / Math.sqrt(df))) / simpson(g, -Math.PI / 2, Math.PI / 2);
};
const tq = (p, df) => Array.from({ length: 45 }).reduce(([a, b]) => { const m = (a + b) / 2; return T(m, df) < p ? [m, b] : [a, m]; }, [0, 20])[0];
const choose = (n, k) => (k < 0 || k > n ? 0 : Array.from({ length: k }).reduce((c, _, i) => (c * (n - i)) / (i + 1), 1));
const line = (pts) => {
  const [mx, my] = [mean(pts.map((p) => p[0])), mean(pts.map((p) => p[1]))];
  const [xx, xy, yy] = [([x]) => (x - mx) ** 2, ([x, y]) => (x - mx) * (y - my), ([, y]) => (y - my) ** 2].map((f) => sum(pts.map(f)));
  const b = xy / xx;
  const sse = sum(pts.map(([x, y]) => (y - my - b * (x - mx)) ** 2));
  return { mx, my, xx, xy, yy, b, a: my - b * mx, sse, r: xy / Math.sqrt(xx * yy), r2: 1 - sse / yy };
};
const load = (y) => line([[1, 2], [2, 3], [3, 5], [4, y]]);
const trio = (y) => line([[1, 2], [2, 4], [3, y]]);
const pmf = [0.5, 0.3, 0.15, 0.05];

const ORACLE = {
  '1.1': ({ w, a, b }) => [w * a / 1e4, (100 - w) * b / 1e4, (w * a + (100 - w) * b) / 1e4],
  '1.2': ({ a, b, j }) => [a - j, b - j, a + b - j, 60 - a - b + j],
  '1.3': ({ n, k, r }) => (r ? [choose(n + k - 1, k), n ** k] : [choose(n, k), choose(n, k) * [1, 1, 2, 6, 24, 120, 720, 5040, 40320][k]]),
  '1.4': ({ a, b, c }) => [a, b, c].map((v) => v / (a + b + c)),
  '1.5': ({ a, b, j }) => [(a + b - j) / 100, 1 - (a + b - j) / 100],
  '1.6': ({ a, b }) => [a / 200, (a + b) / 1000, a / (a + b)],
  '1.7': ({ a, b }) => [a * b / 1e4, 1 - a * b / 1e4],
  '1.8': ({ a, b }) => [(100 - a - b) * 0.001, (2 * a + 4 * b + 10 * (100 - a - b)) / 1e4],
  '2.1': ({ r, t, f }) => { const [tp, fp] = [r * t, (100 - r) * f]; return [tp, fp, tp / (tp + fp), (tp + (100 - r) * (100 - f)) / 1e4]; },
  '2.2': ({ k }) => { const F = sum(pmf.slice(0, k + 1)); return [F, 1 - F]; },
  '2.3': ({ c }) => [2, 1 - 2 * c, 2 * c],
  '2.4': ({ e }) => [e / 100, (10 + e) / 100, 0.5 * (10 + e) / 100],
  '2.5': ({ w, m }) => [w / 50, m / 50, m / 100, 0.5 * (w + m) / 100],
  '3.1': ({ p, a, b }) => { const e = (p * a + (100 - p) * b) / 100; return [e, e * 1e4]; },
  '3.2': ({ a, b }) => [a * a, b * b, 2 * a * a / 3],
  '3.3': ({ a, b, c }) => [5 * a + b, 4 * a * a, 4 + 9 + 2 * c],
  '3.4': ({ y }) => { const f = load(y); return [f.xy, f.xx, f.yy, f.r]; },
  '4.1': ({ n, p }) => [(1 - p) ** n, 1 - (1 - p) ** n, n * p, n * p * (1 - p)],
  '4.2': ({ K, n }) => { const z = choose(20 - K, n) / choose(20, n); return [z, 1 - z, (1 - K / 20) ** n]; },
  '4.3': ({ m, s, c }) => [(c - m) / s, Phi((c - m) / s), s * s],
  '4.4': ({ l, t }) => [Math.exp(-l * t), Math.exp(-l * t), l * t],
  '5.1': ({ p, s }) => [s, p].map((v) => (4 * v + (100 - v)) / 1e4),
  '5.2': ({ x }) => { const d = [1, 2, 3, 4, x]; const q = sum(d.map((v) => (v - mean(d)) ** 2)); return [mean(d), [...d].sort((a, b) => a - b)[2], q / 4, q / 5]; },
  '5.3': ({ n, s }) => [s / Math.sqrt(n), s / Math.sqrt(4 * n), s],
  '5.4': ({ a }) => { const d = [-2, -1, -2, a - 11]; const sd = Math.sqrt(sum(d.map((v) => (v - mean(d)) ** 2)) / 3); return [mean(d), sd, sd / 2]; },
  '5.5': ({ n, v, v0 }) => [(n - 1) * v / v0, n - 1, n - 1],
  '6.1': ({ n, p }) => [0.8, Math.sqrt(p * (1 - p) / n), Math.sqrt(p * (1 - p) / 1000)],
  '6.2': ({ n, s }) => { const [se, q] = [s / Math.sqrt(n), tq(0.975, n - 1)]; return [se, q, 250.5 - q * se, 250.5 + q * se]; },
  '6.3': ({ n, p }) => { // cận Wilson là nghiệm của (p̂ − π)² = z²π(1 − π)/n
    const h = Math.round(n * p / 100) / n, c = 1.959964 ** 2 / n;
    const root = (sign) => (2 * h + c + sign * Math.sqrt((2 * h + c) ** 2 - 4 * (1 + c) * h * h)) / (2 * (1 + c));
    return [h, root(-1), root(1), h + 1.959964 * Math.sqrt(h * (1 - h) / n)];
  },
  '6.4': ({ n, m, s }) => { const se = s * Math.sqrt(2 / n), q = tq(0.975, 2 * n - 2); return [3 - m, se, 3 - m - q * se, 3 - m + q * se]; },
  '6.5': ({ e, p }) => { const v = 1.96 ** 2 * p * (1 - p) * 1e4 / e ** 2; return [v, Math.ceil(v - 1e-9)]; },
  '7.1': ({ z }) => [1 - Phi(z), 1.6449],
  '7.2': ({ m, s, n }) => { const t = (m - 250) / (s / Math.sqrt(n)); return [t, n - 1, T(t, n - 1), -tq(0.95, n - 1)]; },
  '7.3': ({ d, s, n }) => { const se = s * Math.sqrt(2 / n); return [se, d / se, 2 * n - 2, 2 * (1 - T(Math.abs(d / se), 2 * n - 2))]; },
  '7.4': ({ x, p }) => { const z = (x / 200 - p) / Math.sqrt(p * (1 - p) / 200); return [x / 200, z, 1 - Phi(z), 200 * p]; },
  '7.5': ({ a, b }) => { const q = (a + b) / 2000, se = Math.sqrt(q * (1 - q) * 0.002), z = (b - a) / 1000 / se; return [(b - a) / 1000, se, z, 2 * (1 - Phi(Math.abs(z)))]; },
  '8.1': ({ y }) => { const f = load(y); return [f.mx, f.my, f.r]; },
  '8.2': ({ y }) => { const f = trio(y); return [f.b, f.a, f.sse]; },
  '8.3': ({ y }) => { const f = trio(y); return [f.sse, f.r2, f.sse]; },
  '8.4': ({ g, x }) => [Math.log(g), 100 * g ** x],
  '8.5': ({ y }) => { const f = line([[1, 2], [2, 4], [3, 5], [4, 4], [5, y]]), se = Math.sqrt(f.sse / 3 / f.xx); return [f.b, se, f.b / se, 2 * (1 - T(Math.abs(f.b / se), 3))]; },
  '8.6': ({ x }) => { const y = 2.2 + 0.6 * x, h = 0.2 + (x - 3) ** 2 / 10, q = tq(0.975, 3); const [a, b] = [h, 1 + h].map((v) => Math.sqrt(0.8 * v)); return [y, a, b, y + q * a, y + q * b]; }
};

test('42 case: ít nhất 3 bộ tham số mỗi bài khớp công thức viết lại độc lập', () => {
  const bad = [];
  let compared = 0;
  Object.entries(CASES).forEach(([code, c]) => {
    const shift = (step) => c.in.reduce((p, s) => ({ ...p, [s.key]: +Math.min(s.max, Math.max(s.min, s.value + step * s.step)).toFixed(6) }), defaults(c));
    const single = c.in.flatMap((s) => [1, -1, 4].map((k) => ({ ...defaults(c), [s.key]: shift(k)[s.key] })));
    const sets = [shift(3), shift(-1), shift(2), ...single];
    let ok = 0;
    sets.forEach((p) => {
      let out;
      try { ({ out } = runCase(c, p)); } catch (e) { if (e instanceof RangeError) return; throw e; }
      const want = ORACLE[code](p);
      ok += 1;
      out.slice(0, want.length).forEach(([label, v], i) => {
        if (typeof v !== 'number') return;
        compared += 1;
        if (Math.abs(v - want[i]) > Math.max(2e-4, Math.abs(want[i]) * 2e-4)) bad.push(`${code} ${JSON.stringify(p)} ${label}: ${v} ≠ ${want[i]}`);
      });
    });
    assert.ok(ok >= 3, `${code}: chỉ ${ok} bộ tham số hợp lệ`);
  });
  assert.deepEqual(bad, []);
  assert.ok(compared > 500, `mới so ${compared} giá trị`);
});

test('cây 1.1 ghi số đơn từ 1.000: 700/300 rồi 70/630 và 75/225', () => {
  const fig = JSON.stringify(CASES['1.1'].run({ w: 70, a: 10, b: 25 }).fig);
  ['700', '300', '70', '630', '75', '225'].forEach((n) => assert.ok(fig.includes(`${n} đơn`), n));
});
