/** V11 đợt 03: thí nghiệm hai chế độ, bước E, N step-sync và đồng bộ hình cho 8 bài chương 3 và 4. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CH03_SPECS } from '../js/modules/visual-lens/ch03.js';
import { CH04_SPECS } from '../js/modules/visual-lens/ch04.js';
import { defaultParams, createSeededRng } from '../js/modules/visual-lens/core.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { CASES, runCase, defaults, caseSteps } from '../js/modules/curriculum/cases/index.js';
import { signsOf, fits } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { QUIZ_CH3_4 } from '../js/modules/curriculum/cases/quiz-ch3-4.js';
import { createLabGrader, drawTask, taskKey } from '../js/modules/visual-lens/lab.js';
import { enumHypergeom, enumBinomial, indepNormalCDF, moments } from './oracles-ch3-4.mjs';

const LABS = [...CH03_SPECS, ...CH04_SPECS];
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('đủ 8 bài chương 3–4, bài nào cũng có hai chế độ Khám phá / Tự kiểm tra', () => {
  assert.equal(LABS.length, 8);
  LABS.forEach((s) => ['say', 'track', 'task', 'solve', 'good'].forEach((k) => assert.equal(typeof s.lab?.[k], 'function', `${s.id}.${k}`)));
});

test('các ca kiểm chuẩn bắt buộc của Đợt 03: [4,5,6] vs [1,5,9]; Siêu bội 0,10 vs Nhị thức 0,16; ngoại lệ & hằng số ở 3.4; đuôi Chuẩn ở 4.3; chưa đủ thông tin ở 4.4', () => {
  const s32 = LABS.find((s) => s.id === 'ch03-variance');
  const tight = s32.model({ ...defaultParams(s32), preset: 'tight' });
  const wide = s32.model({ ...defaultParams(s32), preset: 'wide' });
  near(tight.mean, 5); near(wide.mean, 5);
  near(tight.variance, moments([4, 5, 6], [1 / 3, 1 / 3, 1 / 3]).variance);
  near(wide.variance, moments([1, 5, 9], [1 / 3, 1 / 3, 1 / 3]).variance);
  assert.ok(Math.abs(wide.variance / tight.variance - 16) < 1e-9);

  const s41 = LABS.find((s) => s.id === 'ch04-binomial');
  const s42 = LABS.find((s) => s.id === 'ch04-hypergeometric');
  near(s41.model({ n: 2, p: 0.4, k: 2, event: 'eq' }).value, enumBinomial(2, 0.4, 2));
  near(s42.model({ N: 5, K: 2, n: 2, k: 2, event: 'eq' }).value, enumHypergeom(5, 2, 2, 2));
  near(s41.model({ n: 2, p: 0.4, k: 2, event: 'eq' }).value, 0.16);
  near(s42.model({ N: 5, K: 2, n: 2, k: 2, event: 'eq' }).value, 0.10);

  const s34 = LABS.find((s) => s.id === 'ch03-correlation');
  const baseLine = s34.model({ set: 'linear', unit: '1', shift: 0 });
  const scaledLine = s34.model({ set: 'linear', unit: '100', shift: 0 });
  const shiftedOut = s34.model({ set: 'linear', unit: '1', shift: -8 });
  near(baseLine.r, 1); near(scaledLine.r, 1);
  near(scaledLine.cov, baseLine.cov * 100);
  assert.ok(shiftedOut.r < 0.2, `ngoại lệ phải kéo r tụt mạnh, nhận ${shiftedOut.r}`);
  near(s34.model({ set: 'ushape', unit: '1', shift: 0 }).r, 0);
  assert.equal(s34.model({ set: 'constant', unit: '1', shift: 0 }).r, null);

  const s43 = LABS.find((s) => s.id === 'ch04-normal');
  const rRight = s43.model({ tail: 'right', mu: 250, sigma: 4, x: 255 });
  const rLeft = s43.model({ tail: 'left', mu: 250, sigma: 4, x: 255 });
  near(rRight.area, 1 - indepNormalCDF(1.25), 1e-3);
  near(rLeft.area, indepNormalCDF(1.25), 1e-3);
  near(rLeft.area + rRight.area, 1);

  const s44 = LABS.find((s) => s.id === 'ch04-select-model');
  assert.equal(s44.model({ case: 'unknown' }).value, null);
});

test('mỗi bài: đáp án của mô hình được chấm đúng, đề mới hợp lệ và không lặp đề đã xem', () => LABS.forEach((s) => {
  const rng = createSeededRng(17); const grade = createLabGrader(s); const seen = [];
  const draws = s.id === 'ch04-select-model' ? 6 : 25;
  span(1, draws).forEach(() => {
    const p = drawTask(s, rng, seen); const r = s.model(p);
    assert.ok(!seen.includes(taskKey(s, p)), `${s.id} lặp đề`);
    seen.push(taskKey(s, p));
    const answers = Object.fromEntries(s.fields.map((f) => {
      const a = f.answer(r, p);
      return [f.key, Array.isArray(a) || f.type === 'choice' ? a : a === null ? 'không xác định' : String(a)];
    }));
    const { problems, verdicts } = grade(answers, r, p);
    assert.deepEqual(problems, [], `${s.id} ${JSON.stringify(p)}`);
    assert.ok(verdicts.every((v) => v.ok), `${s.id} ${JSON.stringify(verdicts)}`);
    [...s.lab.solve(r, p), s.lab.task(r, p), s.lab.say(r, p, null, '').did].forEach((t) => assert.doesNotMatch(t, /NaN|undefined|Infinity|null/, `${s.id}: ${t}`));
  });
}));

test('mỗi điều khiển đổi được kết quả hoặc hình, và lời luôn đọc được', () => LABS.forEach((s) => {
  s.controls.filter((c) => c.type !== 'hidden').forEach((c) => {
    const base = defaultParams(s);
    const values = c.type === 'range'
      ? [c.min, c.max, c.min + c.step * Math.round((c.max - c.min) / c.step / 2)]
      : c.options.map(([v]) => (c.type === 'pick' ? [v] : v));
    const views = values.map((value) => {
      const p = s.lab.adjust ? s.lab.adjust({ ...base, [c.key]: value }, c.key) : { ...base, [c.key]: value };
      try {
        const r = s.model(p); const say = s.lab.say(r, p, { p: base, r: s.model(base) }, c.key);
        const text = [say.did, say.why, say.mean, ...s.lab.track(r, p).flat()].join(' ');
        assert.doesNotMatch(text, /NaN|undefined|Infinity|null|\[object/, `${s.id}.${c.key}=${value}: ${text}`);
        return s.view(r, p, true, {});
      } catch (e) { if (!(e instanceof RangeError)) throw e; return e.message; }
    });
    assert.ok(new Set(views).size > 1, `${s.id}.${c.key} không đổi hình`);
  });
}));

test('Tự kiểm tra: hình và đề không chứa đáp án, kể cả aria-label', () => LABS.forEach((s) => {
  const rng = createSeededRng(23);
  span(1, 10).forEach(() => {
    const p = drawTask(s, rng, []); const r = s.model(p);
    const hiddenHtml = s.view(r, p, false, { mode: 'check' });
    const shownHtml = s.view(r, p, true, {});
    assert.notEqual(hiddenHtml, shownHtml, `${s.id} không che gì`);
    assert.doesNotMatch(hiddenHtml, /vl-hot|vl-dim|is-hot/, `${s.id} tô sẵn đáp án`);
  });
}));

test('bước E chương 3–4: 8 bài có đúng một dự đoán khớp hai lần chạy mô hình và một phản ví dụ', () => {
  assert.equal(Object.keys(QUIZ_CH3_4).length, 8);
  Object.entries(QUIZ_CH3_4).forEach(([code, quiz]) => {
    const c = CASES[code]; const at = (set) => runCase(c, { ...defaults(c), ...set }).out;
    const signs = signsOf(at({}), at(quiz.test));
    assert.equal(quiz.options.filter(([, pattern]) => fits(pattern, signs)).length, 1, `${code} ${signs}`);
    assert.ok(quiz.why && quiz.counter.say);
    [quiz.test, quiz.counter.set].forEach((set) => Object.entries(set).forEach(([k, v]) => {
      const s = c.in.find((x) => x.key === k);
      assert.ok(v >= s.min && v <= s.max, `${code}.${k}`);
    }));
    at(quiz.counter.set);
    const marks = (set, hl) => { const r = runCase(c, { ...defaults(c), ...set }); return drawFigure(r.fig, { current: hl, steps: caseSteps(c), all: true }); };
    [[quiz.test, quiz.on ? quiz.on({ ...defaults(c), ...quiz.test }) : quiz.hl], ...(quiz.pick ? quiz.pick.parts(defaults(c)).map(([, , key]) => [{}, key]) : [])]
      .forEach(([set, hl]) => assert.match(marks(set, hl), /ex-on|vl-shade-c/, `${code} khóa ${hl}`));
  });
});

test('N chương 3 và 4: 32 cặp ví dụ, bước giải nào cũng đổi hình so với bước liền trước', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { lessonExamples, extraExample } = await import('../js/modules/curriculum/n-stage.js');
  const pairs = [3, 4].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).flatMap((l) => [...lessonExamples(l), extraExample(l)]).filter((ex) => ex.steps.length);
  assert.equal(pairs.length, 32);
  pairs.forEach((ex) => {
    const keys = ex.steps.map(([, hl]) => hl);
    const figs = keys.map((current, i) => drawFigure(ex.fig, { current, history: keys.slice(0, i), steps: keys }));
    figs.slice(1).forEach((f, i) => assert.notEqual(f, figs[i], `${ex.id} bước ${i + 2}: hình không đổi`));
  });
});

test('E và N chương 3, 4: phương án sai nào cũng có lời giải thích của riêng nó', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { MISCONCEPTIONS } = await import('../js/modules/lens-content.js');
  const said = (o) => o.why || MISCONCEPTIONS[o.misconceptionId]?.diagnosis || '';
  [3, 4].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).forEach((l) => {
    [l.explore.check, l.navigate.guidedCheck].flatMap((q) => (q.options || []).filter((o) => !o.isCorrect).map((o) => [q, o])).forEach(([q, o]) => {
      assert.ok(said(o).length > 20, `${l.code} “${o.label}”: chưa có lời giải thích`);
      assert.doesNotMatch(said(o), /NaN|undefined/);
      const twins = (q.options || []).filter((x) => x !== o && !x.isCorrect && said(x) === said(o));
      assert.ok(!twins.length, `${l.code} “${o.label}” và “${twins[0]?.label}” dùng chung một lời`);
    });
  });
});
