// Đợt 01B · Bộ mẫu của 1.6 và 8.6: đáp số, cách sai, lời giải, không lộ. Chạy: node --test tests/v11b-templates.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.sessionStorage = globalThis.localStorage;

const { getMicroLesson } = await import('../js/modules/curriculum/registry.js');
const { catalogFor } = await import('../js/modules/adaptive/catalog.js');
const { materialize } = await import('../js/modules/adaptive/select.js');
const { createGrader, withinTolerance } = await import('../js/modules/adaptive/grade.js');
const { createDiagnoser, probesFor } = await import('../js/modules/adaptive/diagnose.js');
const { buildSteps, openFigure } = await import('../js/modules/adaptive/solution.js');
const { renderFigure } = await import('../js/modules/adaptive/fallback.js');
const { T975 } = await import('../js/modules/adaptive/templates/ch08-intervals.js');
const { studentTCDF } = await import('../js/modules/distribution.js');

const { AUTHORED_IDS: AUTHORED } = await import('../js/modules/adaptive/catalog.js');
const oracles = await import('./oracles-ch1-2.mjs');
const oracles34 = await import('./oracles-ch3-4.mjs');
const oracles56 = await import('./oracles-ch5-6.mjs');
const oracles78 = await import('./oracles-ch7-8.mjs');
const rightOf = (step) => (step.options ? step.options.find((o) => o.ok).id : String(step.answer));
const reads = (html) => html.replace(/<[^>]*>/g, ' ');

/* ---------- Kỳ vọng độc lập ---------- */

/** 1.6: dựng từng người/vật rồi đếm, không dùng công thức của mẫu. */
const people = (...groups) => groups.flatMap(([n, tags]) => Array.from({ length: n }, () => new Set(tags.split(' ').filter(Boolean))));
const count = (list, ...tags) => list.filter((x) => tags.every((t) => (t[0] === '!' ? !x.has(t.slice(1)) : x.has(t)))).length;
const given = (list, a, b) => count(list, a, b) / count(list, b);
const two = ({ N, b, ab }) => people([ab, 'a b'], [b - ab, 'b'], [N - b, '']);
/** Hai lần rút không trả lại: liệt kê mọi cặp có thứ tự. */
const pairs = (n, r) => Array.from({ length: n * n }, (_, i) => [Math.floor(i / n), i % n]).filter(([i, j]) => i !== j).map(([i, j]) => [i < r, j < r]);

/** 8.6: dựng x thật có đúng n, x̄, Sxx rồi lấy phương sai dự báo bằng ma trận (XᵀX)⁻¹. */
const xsOf = (n, xbar, sxx) => { const raw = Array.from({ length: n }, (_, i) => i - (n - 1) / 2); const k = Math.sqrt(sxx / raw.reduce((s, v) => s + v * v, 0)); return raw.map((v) => xbar + k * v); };
const hat = ({ n, xbar, sxx, x0 }) => {
  const xs = xsOf(n, xbar, sxx); const s1 = xs.reduce((s, v) => s + v, 0); const s2 = xs.reduce((s, v) => s + v * v, 0); const det = n * s2 - s1 * s1;
  return (s2 - 2 * x0 * s1 + n * x0 * x0) / det;
};
const sum = (...parts) => Math.hypot(...parts); // hai nguồn độc lập: căn của tổng bình phương

const ORACLE = {
  ...Object.assign({}, ...Object.entries(oracles).filter(([k]) => k.startsWith('ORACLE')).map(([, v]) => v)),
  ...oracles34.ORACLES_CH3_4,
  ...oracles56.ORACLES_CH5_6,
  ...oracles78.ORACLES_CH7_8,
  '1.6-S1-a': ({ b, ab, c, ac }) => { const all = people([ab, 'a b'], [b - ab, 'b'], [ac, 'a'], [c - ac, '']); return { ratio: given(all, 'a', 'b'), top: count(all, 'a', 'b'), bottom: count(all, 'b') }; },
  '1.6-S1-b': (p) => ({ ratio: given(two(p), 'a', 'b'), top: count(two(p), 'a', 'b'), bottom: count(two(p), 'b') }),
  '1.6-S1-c': ({ N, b, ab, ac }) => { const all = people([ab, 'a b'], [b - ab, 'b'], [ac, 'a'], [N - b - ac, '']); return { ratio: given(all, 'a', 'b'), top: count(all, 'a', 'b'), bottom: count(all, 'b') }; },
  '1.6-S2-a': ({ N, b, ab, ac }) => { const all = people([ab, 'a b'], [b - ab, 'b'], [ac, 'a'], [N - b - ac, '']); return { ratio: given(all, 'a', 'b'), reverse: given(all, 'b', 'a'), top: count(all, 'a', 'b'), bottom: count(all, 'b') }; },
  '1.6-S2-b': ({ N, b, a, ab }) => { const all = people([ab, 'a b'], [b - ab, 'b'], [a - ab, 'a'], [N - a - b + ab, '']); return { outside: count(all, '!b'), ratio: count(all, 'a', '!b') / count(all, '!b'), top: count(all, 'a', '!b') }; },
  '1.6-S2-c': ({ n, r }) => { const all = pairs(n, r); const first = all.filter(([x]) => x); return { left: r - 1, second: first.filter(([, y]) => y).length / first.length, both: first.filter(([, y]) => y).length / all.length }; },
  '1.6-S3-a': ({ f, hit, fa }) => { const all = people([hit, 'fire ring'], [f - hit, 'fire'], [fa, 'ring'], [1000 - f - fa, '']); return { rung: count(all, 'ring'), ratio: given(all, 'fire', 'ring') }; },
  '1.6-S3-b': ({ a, da, b, db }) => { const all = people([da, 'A bad'], [a - da, 'A'], [db, 'B bad'], [b - db, 'B']); return { rateA: given(all, 'bad', 'A'), rateB: given(all, 'bad', 'B') }; },
  '1.6-S3-c': ({ N, a, b, ab }) => { const all = people([ab, 'a b'], [a - ab, 'a'], [b - ab, 'b'], [N - a - b + ab, '']); const any = all.filter((x) => x.size); return { any: any.length, ratio: count(any, 'a', 'b') / any.length }; },
  '1.6-F-a': ({ b, ab }) => ({ group: b, part: ab }),
  '1.6-F-b': ({ ab, a, b, d }) => { const all = people([ab, 'x y'], [a, 'x'], [b, 'y'], [d, '']); return { cross: count(all, 'x', 'y'), row: count(all, 'x') }; },
  '1.6-F-c': ({ a, b }) => ({ percent: a / b, after: b - 1 }),
  '8.6-S1-a': ({ x0 }) => {
    // Hồi quy lại từ đúng năm điểm của bài.
    const pts = [[1, 2], [2, 4], [3, 5], [4, 4], [5, 5]]; const mx = 3; const my = 4;
    const slope = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / 10; const fit = my + slope * (x0 - mx);
    const s = Math.sqrt(pts.reduce((t, [x, y]) => t + (y - my - slope * (x - mx)) ** 2, 0) / 3); const h = hat({ n: 5, xbar: 3, sxx: 10, x0 });
    return { h, far: h - 0.2, fit, inside: 1 + h, se: sum(s, s * Math.sqrt(h)), upper: fit + 3.182 * sum(s, s * Math.sqrt(h)) };
  },
  '8.6-S1-b': ({ s, h, want }) => ({ inside: want ? 1 + h : h, se: want ? sum(s, s * Math.sqrt(h)) : s * Math.sqrt(h) }),
  '8.6-S1-c': ({ want, s, ...p }) => { const h = hat(p); return { h, far: h - 1 / p.n, inside: want ? 1 + h : h, se: want ? sum(s, s * Math.sqrt(h)) : s * Math.sqrt(h) }; },
  '8.6-S2-a': ({ fit, s, h, n }) => { const se = sum(s, s * Math.sqrt(h)); return { inside: 1 + h, se, half: T975[n] * se, upper: fit + T975[n] * se }; },
  '8.6-S2-b': ({ s, n }) => ({ s, sq: (T975[n] * s) ** 2 }),
  '8.6-S2-c': ({ n, k, s }) => ({ mean: s / Math.sqrt(n * k), one: sum(s, s / Math.sqrt(n * k)) }),
  '8.6-S3-a': ({ fit, s, h, n }) => { const se = sum(s, s * Math.sqrt(h)); return { inside: 1 + h, se, upper: fit + T975[n] * se }; },
  '8.6-S3-b': (p) => ({ h: hat(p), far: hat(p) - 1 / p.n }),
  '8.6-S3-c': ({ s, h }) => ({ share: s * s / (s * s + s * s * h), floor: s }),
  '8.6-F-a': ({ a, b }) => ({ var: a * a + b * b, sd: sum(a, b) }),
  '8.6-F-b': ({ sd, n }) => ({ mean: Math.sqrt(n * sd * sd) / n }),
  '8.6-F-c': ({ xbar, x0, sxx }) => ({ d2: (x0 - xbar) ** 2, part: (x0 - xbar) ** 2 / sxx })
};

const authored = AUTHORED.flatMap((id) => catalogFor(getMicroLesson(id)).templates);
const seeds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const SUPPORTS = ['solo', 'split'];
/** Mọi đề của một mẫu ở 12 bộ số và hai mức hỗ trợ. */
const everyTask = (check) => authored.forEach((t) => SUPPORTS.forEach((sup) => seeds.map((seed) => materialize(t, seed, sup)).filter(Boolean).forEach((task) => check(t, task))));

/* ---------- Mẫu ---------- */

test('1.6 và 8.6: mỗi cấp S1/S2/S3 có 3 mẫu khác cấu trúc và bối cảnh, S3 là chuyển giao', () => {
  AUTHORED.forEach((id) => {
    const { templates, errors } = catalogFor(getMicroLesson(id));
    ['S1', 'S2', 'S3', 'F'].forEach((level) => {
      const own = templates.filter((t) => t.level === level);
      const want = id === 'ch01-event-algebra' && level === 'S3' ? 4 : 3; // 1.2 thêm ca ảnh huấn luyện (đợt 08)
      assert.equal(own.length, want, `${id} ${level}`);
      assert.equal(new Set(own.map((t) => t.structure)).size, want);
      assert.equal(new Set(own.map((t) => t.context)).size, want);
      assert.ok(own.every((t) => Boolean(t.transfer) === (level === 'S3')));
    });
    templates.forEach((t) => {
      assert.ok(t.valid(t.sample), `${t.id}: bộ số mẫu không hợp lệ`);
      assert.ok(seeds.map((s) => materialize(t, s)).filter(Boolean).length >= 4, `${t.id}: quá ít biến thể`);
      t.build(t.sample).steps.flatMap((s) => [s, ...(s.split || [])]).forEach((s) => [...(s.wrongs || []), ...(s.options || []).filter((o) => !o.ok)].forEach((w) => {
        assert.ok(errors[w.code], `${t.id} ${s.id}: mã lỗi ${w.code} chưa khai báo`);
        assert.ok(w.why, `${t.id} ${s.id}: thiếu lý do sai`);
      }));
    });
  });
});

test('Đáp số của mọi mẫu, mọi bộ số khớp kỳ vọng tính bằng cách khác', () => {
  const checked = new Set();
  everyTask((t, task) => {
    const want = ORACLE[t.id](task.params);
    task.steps.filter((s) => !s.options).forEach((s) => {
      assert.ok(s.id in want, `${t.id} ${s.id}: chưa có kỳ vọng`);
      assert.ok(Math.abs(s.answer - want[s.id]) < 1e-9 * Math.max(1, Math.abs(want[s.id])), `${t.id}#${task.seed} ${s.id}: ${s.answer} ≠ ${want[s.id]}`);
      checked.add(`${t.id}.${s.id}`);
    });
  });
  assert.equal(new Set([...checked].map((k) => k.split('.').slice(0, 2).join('.'))).size, AUTHORED.length * 12 + 1);
  Object.entries(T975).forEach(([n, t]) => assert.ok(Math.abs(studentTCDF(t, n - 2) - 0.975) < 1e-4, `t với n = ${n}`));
});

test('Ví dụ trong đề 01B: 75%, 15%, 90%; h = 0,25 và s = 2 cho 1 và √5', () => {
  const [, b, c, spam] = catalogFor(getMicroLesson('ch01-conditional')).templates;
  assert.deepEqual([b, c, spam].map((t) => t.build(t.sample).steps.find((s) => s.id === 'ratio').answer), [0.75, 0.15, 0.9]);
  const split = materialize(spam, 0, 'split').steps.map((s) => s.id);
  assert.deepEqual(split.slice(0, 5), ['group', 'top', 'bottom', 'ratio', 'meaning']);
  const ship = catalogFor(getMicroLesson('ch08-intervals')).templates[1];
  assert.ok(Math.abs(ship.build(ship.sample).steps.find((s) => s.id === 'se').answer - Math.sqrt(5)) < 1e-12);
  assert.equal(ship.build({ ...ship.sample, want: 0 }).steps.find((s) => s.id === 'se').answer, 1);
  // Phải chọn đối tượng trước khi tính.
  catalogFor(getMicroLesson('ch08-intervals')).templates.filter((t) => t.level === 'S1').forEach((t) => assert.equal(t.build(t.sample).steps[0].id, 'target'));
});

test('Mỗi lựa chọn có đúng một đáp án; mỗi cách sai số học bị chấm sai và chẩn đoán đúng mã', () => {
  const grade = createGrader(withinTolerance); const diagnose = createDiagnoser(withinTolerance);
  everyTask((t, task) => task.steps.forEach((s) => {
    assert.equal(grade(s, rightOf(s)).ok, true, `${t.id} ${s.id}`);
    if (s.options) {
      assert.equal(s.options.filter((o) => o.ok).length, 1);
      assert.equal(new Set(s.options.map((o) => o.text)).size, s.options.length);
      s.options.filter((o) => !o.ok).forEach((o) => assert.equal(diagnose(s, grade(s, o.id)).code, o.code));
      return;
    }
    (s.wrongs || []).forEach((w) => {
      const graded = grade(s, String(w.value));
      assert.equal(graded.ok ?? false, false, `${t.id}#${task.seed} ${s.id}: ${w.value} được chấm đúng`);
      if (graded.status !== 'ok') return;
      const found = diagnose(s, graded);
      assert.ok(found.certain ? found.code === w.code : probesFor(s).some((c) => c.code === w.code), `${t.id} ${s.id} ${w.code} → ${found.code}`);
    });
  }));
});

test('Vị trí phương án đúng không cố định', () => {
  const at = authored.flatMap((t) => t.build(t.sample).steps.filter((s) => s.options).map((s) => s.options.findIndex((o) => o.ok)));
  assert.ok([0, 1, 2].every((i) => at.filter((x) => x === i).length >= at.length * 0.15), String(at));
});

test('Lời giải đủ chặng, đi đúng thứ tự và có hình; câu định tính có phản ví dụ', () => {
  const build = buildSteps(renderFigure);
  everyTask((t, task) => {
    if (task.support !== 'solo') return;
    task.steps.forEach((s, i) => {
      const stages = build(task, i, { over: true });
      const keys = stages.map((x) => x.key);
      assert.ok(['given', 'region', 'rule', 'answer', 'check'].every((k) => keys.includes(k)), `${t.id} ${s.id}: ${keys}`);
      assert.ok(s.options ? keys.includes('argue') && keys.includes('counter') : t.level === 'F' || keys.includes('calc') || ['part', 'cross'].includes(s.id), `${t.id} ${s.id}: ${keys}`);
      stages.forEach((x) => { assert.ok(x.figure().length > 40); assert.doesNotMatch(x.text, /NaN|undefined|Infinity|không xác định/, `${t.id} ${s.id} ${x.key}`); });
    });
    assert.ok(build(task, task.steps.length - 1).some((x) => x.key === 'meaning'), `${t.id}: câu cuối thiếu ý nghĩa`);
  });
});

test('Không lộ: đề, hình, gợi ý và lời giải câu trước không chứa đáp số của câu sau', () => {
  const build = buildSteps(renderFigure); const open = openFigure(renderFigure);
  const shown = (s) => (s.pct ? [`${Number((s.answer * 100).toFixed(2))}%`] : [String(Number(s.answer.toFixed(4)))]).map((x) => x.replace('.', ','));
  const leaks = [];
  const has = (text, v) => new RegExp(`(^|[^\\d,.])${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d]|,\\d)`).test(text);
  everyTask((t, task) => {
    task.steps.forEach((s, i) => {
      // Câu tập đọc bảng: con số vốn nằm trong bảng của đề.
      // Câu nhỏ “dưới dấu căn” hỏi chọn h hay 1 + h; h đã tính ở câu trước và lượt này có hỗ trợ.
      if (s.options || s.id === 'inside' || (t.id === '1.6-F-b' && s.id === 'cross')) return;
      // Số nằm sẵn trong đề (tử, mẫu của câu chia nhỏ) là dữ kiện, không phải lộ.
      const free = shown(s).filter((v) => !has(reads(task.prompt).replace(/(\d)\.(\d{3})/g, '$1$2'), v) && Math.abs(s.answer) > 1e-9 && !/^\d$/.test(v));
      const before = [reads(open(task, i)), s.ask, s.hint, ...task.steps.slice(0, i).flatMap((_, j) => build(task, j).flatMap((x) => [x.text, reads(x.figure())])), ...task.steps.slice(0, i).flatMap((p) => (p.options || []).map((o) => `${o.text} ${o.why}`))].join(' \n ');
      free.filter((v) => has(before, v)).forEach((v) => leaks.push(`${t.id}/${task.support} ${s.id}#${task.seed}: ${v}`));
    });
  });
  assert.deepEqual(leaks, []);
});
