/** V10.1 — oracle độc lập: không dùng mã đang kiểm để sinh giá trị mong đợi. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { studentTCDF, studentTQuantile, normalCDF } from '../js/modules/distribution.js';
import { density, drawFigure } from '../js/modules/visual-lens/examples.js';
import { N_DATA, lessonExamples } from '../js/modules/curriculum/n-stage.js';
import REPAIR from '../js/modules/curriculum/n-guides.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const near = (a, b, tol, label) => assert.ok(Math.abs(a - b) <= tol, `${label}: ${a} ≠ ${b}`);
const simpson = (f, a, b, n = 2000) => {
  const h = (b - a) / n;
  return (h / 3) * Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f(a + i * h)).reduce((s, v) => s + v, 0);
};
const gamma = (x) => (x === 0.5 ? Math.sqrt(Math.PI) : x === 1 ? 1 : (x - 1) * gamma(x - 1));
const tpdf = (df) => (x) => gamma((df + 1) / 2) / (Math.sqrt(df * Math.PI) * gamma(df / 2)) * (1 + (x * x) / df) ** (-(df + 1) / 2);
const upper = (t, df) => 0.5 - simpson(tpdf(df), 0, t);

test('V101-07 Student t: df 4/8/24, không phải chuẩn', () => {
  const t = 2.776445105;
  const u = t / Math.sqrt(1 + (t * t) / 4); // dạng đóng cho df = 4
  near(0.5 + (3 / 8) * u * (1 - (u * u) / 12), 0.975, 1e-8, 'dạng đóng');
  near(1 - studentTCDF(t, 4), 0.025, 1e-4, 'đuôi phải df=4');
  near(studentTQuantile(0.975, 8), 2.306004135, 1e-3, 't 8');
  near(studentTQuantile(0.975, 24), 2.063898562, 1e-3, 't 24');
  assert.ok(Math.abs(normalCDF(t, 0, 1) - studentTCDF(t, 4)) > 0.01);
});

test('V101-07 mọi hình t của N dùng mật độ t đúng df', () => {
  let count = 0;
  for (const code of ['7.2', '7.3']) {
    const d = N_DATA[code];
    for (const fig of [d.c[1], d.w[0][0], d.w[1][0], d.g[0]].filter((f) => f[0] === 'D')) {
      assert.equal(fig[1], 't', `${code} còn vẽ ${fig[1]}`);
      const [f] = density(fig[1], fig[2]);
      for (const x of [0, 1.3, -2.2]) near(f(x), tpdf(fig[2][0])(x), 1e-6, `${code} df=${fig[2][0]} tại ${x}`);
      count += 1;
    }
  }
  assert.equal(count, 5);
});

test('V101-07 p-value và ngưỡng nêu ở 7.2/7.3', () => {
  near(upper(2, 15), 0.032, 5e-4, '7.2 t=−2');
  near(upper(2.4, 24), 0.012, 5e-4, '7.2 SLA');
  assert.ok(upper((250 - 248.625 + 250 - 250) / (0.8315 / 4), 15) < 1e-4, '7.2 t=−6,6');
  near(upper(4, 2), 0.029, 5e-4, '7.3 một phía');
  near(2 * upper(4, 2), 0.057, 5e-4, '7.3 hai phía');
  near(2 * upper(4.2426, 4), 0.0132, 5e-4, '7.3 D=[1..5]');
  near(upper(1.711, 24), 0.05, 5e-4, 'ngưỡng df24');
  near(upper(1.86, 8), 0.05, 5e-4, 'ngưỡng df8');
});

test('V101-07 đuôi ngoài khung được nới trục và không NaN', () => {
  const html = drawFigure(N_DATA['7.2'].w[0][0], { current: ':-6.615', steps: ['', ':-6.615'] });
  assert.doesNotMatch(html, /NaN|Infinity/);
  assert.match(html, /tô từ −7,1/);
});

test('V101-06 mỗi ô ví dụ có đủ 3 nhịp; điểm sửa lỗi trỏ đúng bước', () => {
  assert.equal(Object.keys(REPAIR).length, 42);
  const targets = new Set();
  for (const lesson of lessons) {
    const ex = lessonExamples(lesson);
    for (const e of ex) {
      assert.equal(e.guide.length, 3, `${lesson.code} ${e.title}`);
      assert.ok(e.guide.every((g) => g && g.length > 8), `${lesson.code} ${e.title}`);
    }
    const [i, step] = REPAIR[lesson.code].r;
    assert.ok(i < 3 && step < ex[i].steps.length, `${lesson.code} r=${[i, step]}`);
    targets.add(i);
  }
  assert.deepEqual([...targets].sort(), [1, 2]); // case mở đầu khác dữ kiện nên bài cùng làm không trỏ vào
});
