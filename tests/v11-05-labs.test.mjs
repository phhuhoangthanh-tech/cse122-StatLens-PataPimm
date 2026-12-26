/** V11 đợt 05: thí nghiệm hai chế độ, đồng bộ trực quan N/E và 11 bất biến toán học chương 7–8. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CH07_SPECS } from '../js/modules/visual-lens/ch07.js';
import { CH08_SPECS } from '../js/modules/visual-lens/ch08.js';
import { defaultParams, createSeededRng } from '../js/modules/visual-lens/core.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { CASES, runCase, defaults, caseSteps } from '../js/modules/curriculum/cases/index.js';
import { signsOf, fits } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { QUIZ_CH7_8 } from '../js/modules/curriculum/cases/quiz-ch7-8.js';
import { createLabGrader, drawTask, taskKey } from '../js/modules/visual-lens/lab.js';

const LABS = [...CH07_SPECS, ...CH08_SPECS];
const specOf = (id) => LABS.find((s) => s.id === id);
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));

test('V11-05 Labs: đủ 11 bài CH07–08 và bài nào cũng có lab hai chế độ', () => {
  assert.equal(LABS.length, 11);
  LABS.forEach((s) => {
    ['say', 'track', 'task', 'solve'].forEach((k) => assert.equal(typeof s.lab?.[k], 'function', `${s.id}.${k}`));
    assert.ok(s.fields.length >= 1, `${s.id}: thiếu trường nhập`);
  });
});

test('V11-05 Labs: đáp án mô hình được chấm đúng, rút đề hợp lệ không lặp trong 25 lần', () => {
  LABS.forEach((s) => {
    const rng = createSeededRng(78);
    const grade = createLabGrader(s);
    const seen = [];
    span(1, 25).forEach(() => {
      const p = drawTask(s, rng, seen);
      assert.ok(p, `${s.id}: không rút được đề hợp lệ`);
      const r = s.model(p);
      seen.push(taskKey(s, p));
      const answers = Object.fromEntries(s.fields.map((f) => {
        const a = f.answer(r, p);
        return [f.key, Array.isArray(a) || f.type === 'choice' ? a : a === null ? 'không xác định' : String(a)];
      }));
      const { problems, verdicts } = grade(answers, r, p);
      assert.deepEqual(problems, [], `${s.id} ${JSON.stringify(p)}`);
      assert.ok(verdicts.every((v) => v.ok), `${s.id} ${JSON.stringify(verdicts)}`);
      [...s.lab.solve(r, p), s.lab.task(r, p), s.lab.say(r, p, null, '').did]
        .forEach((t) => assert.doesNotMatch(t, /NaN|undefined|Infinity/, `${s.id}: ${t}`));
    });
  });
});

test('V11-05 Labs: mọi điều khiển đổi được mô hình hoặc hình vẽ và Tự kiểm tra che đáp án', () => {
  LABS.forEach((s) => {
    s.controls.filter((c) => c.type !== 'hidden').forEach((c) => {
      let base = defaultParams(s);
      if (s.id === 'ch07-two-means' && ['dbar', 'sd'].includes(c.key)) base = { ...base, design: 'paired' };
      if (s.id === 'ch07-two-means' && ['s1', 's2', 'n'].includes(c.key)) base = { ...base, design: 'welch' };
      const values = c.type === 'range'
        ? [c.min, c.max, Number((c.min + c.step * Math.round((c.max - c.min) / c.step / 2)).toFixed(6))]
        : c.options.map(([v]) => (c.type === 'pick' ? [v] : v));
      const views = values.map((value) => {
        const p = s.lab.adjust ? s.lab.adjust({ ...base, [c.key]: value }, c.key) : { ...base, [c.key]: value };
        try {
          const r = s.model(p);
          const say = s.lab.say(r, p, { p: base, r: s.model(base) }, c.key);
          const text = [say.did, say.why, say.mean, ...s.lab.track(r, p).flat()].join(' ');
          assert.doesNotMatch(text, /NaN|undefined|Infinity|\[object/, `${s.id}.${c.key}=${value}: ${text}`);
          return s.view(r, p, true, {});
        } catch (e) {
          if (!(e instanceof RangeError)) throw e;
          return e.message;
        }
      });
      assert.ok(new Set(views).size > 1, `${s.id}.${c.key}: đổi giá trị nhưng hình không đổi`);
    });

    const rng = createSeededRng(23);
    span(1, 8).forEach(() => {
      const p = drawTask(s, rng, []);
      const r = s.model(p);
      const hiddenHtml = (s.lab.views || [['']]).map(([v]) => s.view(r, p, false, { mode: 'check', view: v || undefined, pick: [] })).join(' ');
      const shownHtml = s.view(r, p, true, {});
      assert.notEqual(hiddenHtml, shownHtml, `${s.id}: Tự kiểm tra không che phần đáp án`);
      assert.doesNotMatch(hiddenHtml, /vl-hot|vl-dim|is-hot/, `${s.id}: Tự kiểm tra tô lộ đáp án`);
    });
  });
});

test('V11-05 Labs: 11 bất biến toán học bắt buộc của chương 7 và 8', () => {
  // 7.1: đổi α làm đổi miền bác bỏ/typeI nhưng giữ nguyên p-value cho cùng (n, k)
  const s71 = specOf('ch07-hypothesis-logic');
  const p71 = defaultParams(s71);
  const r71_01 = s71.model({ ...p71, alpha: '0.01' });
  const r71_05 = s71.model({ ...p71, alpha: '0.05' });
  const r71_10 = s71.model({ ...p71, alpha: '0.10' });
  assert.ok(close(r71_01.pValue, r71_05.pValue) && close(r71_05.pValue, r71_10.pValue));
  assert.notEqual(r71_01.critical, r71_10.critical);

  // 7.2: đổi hướng H₁ tô đúng đuôi Student-t với df = n - 1
  const s72 = specOf('ch07-one-mean');
  const p72 = defaultParams(s72);
  const r72L = s72.model({ ...p72, tail: 'left' });
  const r72R = s72.model({ ...p72, tail: 'right' });
  const r72T = s72.model({ ...p72, tail: 'two' });
  assert.equal(r72L.df, p72.n - 1);
  assert.ok(close(r72L.t, r72R.t) && close(r72L.pValue + r72R.pValue, 1));
  assert.ok(close(r72T.pValue, 2 * Math.min(r72L.pValue, r72R.pValue)));

  // 7.3: chuyển paired vs welch vs pooled -> paired SE từ cột hiệu D (df = 4)
  const s73 = specOf('ch07-two-means');
  const p73 = defaultParams(s73);
  const r73Pair = s73.model({ ...p73, design: 'paired' });
  const r73Welch = s73.model({ ...p73, design: 'welch' });
  const r73Pooled = s73.model({ ...p73, design: 'pooled' });
  assert.equal(r73Pair.df, 4);
  assert.ok(close(r73Pair.se, Math.sqrt(2.5 / 5)));
  assert.notEqual(r73Welch.se, r73Pair.se);
  assert.notEqual(r73Pooled.df, r73Pair.df);

  // 7.4: đổi p0 cập nhật SE0 = sqrt(p0(1-p0)/n) theo p0 (không theo pHat)
  const s74 = specOf('ch07-one-proportion');
  const p74 = { n: 20, x: 5, p0: 0.1, tail: 'right' };
  const r74a = s74.model(p74);
  const r74b = s74.model({ ...p74, p0: 0.3 });
  assert.ok(close(r74a.se0, Math.sqrt(0.1 * 0.9 / 20)));
  assert.ok(close(r74b.se0, Math.sqrt(0.3 * 0.7 / 20)));
  assert.equal(r74a.adequate, false);
  assert.equal(r74b.adequate, true);

  // 7.5: đảo thứ tự A/B đổi dấu Δ và z, giữ nguyên pPool, sePool và p two-sided
  const s75 = specOf('ch07-ab');
  const p75 = defaultParams(s75);
  const r75BA = s75.model({ ...p75, order: 'BA' });
  const r75AB = s75.model({ ...p75, order: 'AB' });
  assert.ok(close(r75BA.diff, -r75AB.diff));
  assert.ok(close(r75BA.z, -r75AB.z));
  assert.ok(close(r75BA.pool, r75AB.pool));
  assert.ok(close(r75BA.sePool, r75AB.sePool));
  assert.ok(close(r75BA.pValue, r75AB.pValue));

  // 8.1: kéo điểm x=80 làm cập nhật đường OLS, r và phần dư; ngoài [10; 80] là ngoại suy
  const s81 = specOf('ch08-scatter');
  const r81a = s81.model({ x0: 50, dy8: 0, view: 'linear' });
  const r81b = s81.model({ x0: 50, dy8: 15, view: 'linear' });
  const r81out = s81.model({ x0: 120, dy8: 0, view: 'linear' });
  assert.ok(r81b.fit.b > r81a.fit.b);
  assert.equal(r81a.extrapolation, false);
  assert.equal(r81out.extrapolation, true);

  // 8.2: đổi a, b cập nhật SSE, gradient; Sxx = 0 trả b = null
  const s82 = specOf('ch08-ols');
  const r82Try = s82.model({ set: 'four', a: 1, b: 1 });
  const r82Opt = s82.model({ set: 'four', a: 0.5, b: 1.6 });
  assert.ok(r82Try.sse > r82Opt.sse);
  assert.equal(s82.model({ set: 'constant', a: 2, b: 1 }).best.b, null);

  // 8.3: đổi bộ dữ liệu four / curve / outlier / funnel cập nhật R² và s² = SSE/(n-2)
  const s83 = specOf('ch08-diagnostics');
  const r83Four = s83.model({ set: 'four' });
  const r83Funnel = s83.model({ set: 'funnel' });
  assert.ok(close(r83Four.r2, 1 - r83Four.sse / r83Four.sst));
  assert.ok(close(r83Funnel.s2, r83Funnel.sse / (r83Funnel.points.length - 2)));
  assert.ok(r83Funnel.s2 > r83Four.s2);

  // 8.4: chặn y <= 0 bằng RangeError; đổi ngược exp(lnY) đúng đơn vị
  const s84 = specOf('ch08-transform');
  assert.throws(() => s84.model({ scale: 'log', x0: 4, zero: 'bad' }), RangeError);
  const r84Raw = s84.model({ scale: 'raw', x0: 4, zero: 'ok' });
  const r84Log = s84.model({ scale: 'log', x0: 4, zero: 'ok' });
  assert.ok(close(r84Raw.y, r84Log.y));
  assert.ok(close(r84Log.y, Math.exp(r84Log.lnY)));

  // 8.5: đổi mức tin cậy giữ nguyên b, SE(b), t, pValue; chỉ đổi critical và KTC; df = n - 2
  const s85 = specOf('ch08-coefficient-inference');
  const p85 = { b: 1.6, s: 0.3, sxx: 5, n: 10 };
  const r85_90 = s85.model({ ...p85, level: '0.90' });
  const r85_99 = s85.model({ ...p85, level: '0.99' });
  assert.equal(r85_90.df, 8);
  assert.ok(close(r85_90.se, r85_99.se) && close(r85_90.t, r85_99.t) && close(r85_90.pValue, r85_99.pValue));
  assert.ok(r85_99.upper - r85_99.lower > r85_90.upper - r85_90.lower);

  // 8.6: kéo x0 xa x̄ làm hai dải loe rộng; PI > CI tại cùng (x0, level)
  const s86 = specOf('ch08-intervals');
  const r86AtMean = s86.model({ x0: 2.5, level: '0.95', target: 'both' });
  const r86Far = s86.model({ x0: 6, level: '0.95', target: 'both' });
  assert.ok(r86Far.ciHalf > r86AtMean.ciHalf && r86Far.piHalf > r86AtMean.piHalf);
  assert.ok(r86AtMean.piHalf > r86AtMean.ciHalf && r86Far.piHalf > r86Far.ciHalf);
  assert.equal(r86AtMean.extrapolation, false);
  assert.equal(r86Far.extrapolation, true);
});

test('V11-05 Labs bước E: 11 bài CH07–08 có dự đoán đúng khớp QUIZ_CH7_8 và phản ví dụ', () => {
  assert.equal(Object.keys(QUIZ_CH7_8).length, 11);
  Object.entries(QUIZ_CH7_8).forEach(([code, quiz]) => {
    const c = CASES[code];
    assert.ok(c, `thiếu case ${code}`);
    const at = (set) => runCase(c, { ...defaults(c), ...set }).out;
    const signs = signsOf(at({}), at(quiz.test));
    assert.equal(quiz.options.filter(([, pattern]) => fits(pattern, signs)).length, 1, `${code} ${signs}`);
    assert.ok(quiz.why && quiz.counter?.say, `${code}: thiếu why/counter`);
    [quiz.test, quiz.counter.set].forEach((set) => Object.entries(set).forEach(([k, v]) => {
      const s = c.in.find((x) => x.key === k);
      assert.ok(s && v >= s.min && v <= s.max, `${code}.${k}=${v}`);
    }));
    at(quiz.counter.set);
    const marks = (set, hl) => {
      const r = runCase(c, { ...defaults(c), ...set });
      return drawFigure(r.fig, { current: hl, steps: caseSteps(c), all: true });
    };
    const hl = quiz.on ? quiz.on({ ...defaults(c), ...quiz.test }) : quiz.hl;
    assert.match(marks(quiz.test, hl), /ex-on|vl-shade-c|ex-dot/, `${code} khóa ${hl}`);
  });
});

test('V11-05 Labs bước N: 44 cặp ví dụ CH07–08, mỗi bước giải đều đổi hình', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { lessonExamples, extraExample } = await import('../js/modules/curriculum/n-stage.js');
  const pairs = [7, 8].flatMap((c) => CHAPTER_PLANS[c].lessons)
    .map((l) => getMicroLesson(l.id))
    .flatMap((l) => [...lessonExamples(l), extraExample(l)])
    .filter((ex) => ex.steps.length);
  assert.equal(pairs.length, 44);
  pairs.forEach((ex) => {
    const keys = ex.steps.map(([, hl]) => hl);
    const figs = keys.map((current, i) => drawFigure(ex.fig, { current, history: keys.slice(0, i), steps: keys }));
    figs.slice(1).forEach((f, i) => assert.notEqual(f, figs[i], `${ex.id} bước ${i + 2}: hình không đổi`));
  });
});

test('V11-05 Labs E & N: mọi phương án sai đều có lời giải thích riêng dài > 20 ký tự, không trùng', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { MISCONCEPTIONS } = await import('../js/modules/lens-content.js');
  const said = (o) => o.why || MISCONCEPTIONS[o.misconceptionId]?.diagnosis || '';
  [7, 8].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).forEach((l) => {
    [l.explore.check, l.navigate.guidedCheck]
      .flatMap((q) => (q.options || []).filter((o) => !o.isCorrect).map((o) => [q, o]))
      .forEach(([q, o]) => {
        assert.ok(said(o).length > 20, `${l.code} "${o.label}": giải thích quá ngắn`);
        assert.doesNotMatch(said(o), /NaN|undefined/);
        const twins = (q.options || []).filter((x) => x !== o && !x.isCorrect && said(x) === said(o));
        assert.ok(!twins.length, `${l.code} "${o.label}" và "${twins[0]?.label}" trùng lời giải thích`);
      });
  });
});
