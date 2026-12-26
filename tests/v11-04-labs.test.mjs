/** V11 đợt 04: thí nghiệm hai chế độ, đồng bộ trực quan N/E và bất biến toán học 10 bài chương 5–6. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CH05_SPECS } from '../js/modules/visual-lens/ch05.js';
import { CH06_SPECS } from '../js/modules/visual-lens/ch06.js';
import { defaultParams, createSeededRng } from '../js/modules/visual-lens/core.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { CASES, runCase, defaults, caseSteps } from '../js/modules/curriculum/cases/index.js';
import { signsOf, fits } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { QUIZ_CH5_6 } from '../js/modules/curriculum/cases/quiz-ch5-6.js';
import { createLabGrader, drawTask, taskKey } from '../js/modules/visual-lens/lab.js';

const LABS = [...CH05_SPECS, ...CH06_SPECS];
const specOf = (id) => LABS.find((s) => s.id === id);
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));

test('V11-04 Labs: đủ 10 bài CH05–06 và bài nào cũng có lab hai chế độ', () => {
  assert.equal(LABS.length, 10);
  LABS.forEach((s) => {
    ['say', 'track', 'task', 'solve', 'good'].forEach((k) => assert.equal(typeof s.lab?.[k], 'function', `${s.id}.${k}`));
    assert.ok(s.fields.length >= 1, `${s.id}: thiếu trường nhập`);
  });
});

test('V11-04 Labs: đáp án mô hình được chấm đúng, rút đề hợp lệ không lặp trong 25 lần', () => {
  LABS.forEach((s) => {
    const rng = createSeededRng(42);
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

test('V11-04 Labs: mọi điều khiển đổi được mô hình hoặc hình vẽ và Tự kiểm tra che đáp án', () => {
  LABS.forEach((s) => {
    s.controls.filter((c) => c.type !== 'hidden').forEach((c) => {
      let base = defaultParams(s);
      if (s.id === 'ch05-difference' && ['s1', 's2', 'n'].includes(c.key)) base = { ...base, design: 'independent' };
      if (s.id === 'ch06-sample-size' && ['p', 'Ep'].includes(c.key)) base = { ...base, kind: 'prop' };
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

    const rng = createSeededRng(17);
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

test('V11-04 Labs: 10 bất biến toán học bắt buộc của chương 5 và 6', () => {
  // 5.1: thay đổi phương án chọn mẫu, tách ước lượng thô trên mẫu lệch và trọng số tổng thể
  const s51 = specOf('ch05-sampling');
  const p51base = { w1: 60, w2: 30, r1: 2, r2: 4, r3: 10 };
  const r51eq = s51.model({ ...p51base, scheme: 'equal' });
  const r51prop = s51.model({ ...p51base, scheme: 'prop' });
  assert.ok(close(r51eq.weighted, 0.034) && close(r51prop.weighted, 0.034));
  assert.ok(close(r51eq.raw, (0.02 + 0.04 + 0.1) / 3));
  assert.ok(close(r51prop.sampleMean, r51prop.weighted));
  assert.notEqual(r51eq.sampleMean, r51prop.sampleMean);
  assert.ok(s51.fields.some((f) => f.key === 'w') && s51.fields.some((f) => f.key === 'raw'));

  // 5.2: ngoại lệ kéo mạnh mean và s² nhưng trung vị đứng yên; s² chia n - 1 ≠ chia n
  const s52 = specOf('ch05-descriptive');
  const r52low = s52.model({ x: 5 });
  const r52high = s52.model({ x: 50 });
  assert.equal(r52low.median, r52high.median);
  assert.ok(r52high.mean > r52low.mean + 5);
  assert.ok(r52high.s2 > r52low.s2 * 5);
  assert.ok(close(r52high.s2 * 4, r52high.popVar * 5));
  assert.ok(s52.fields.every((f) => f.share === false));

  // 5.3: reps độc lập với SE lý thuyết; tăng n gấp 4 giảm SE một nửa (12/√64 = 1,5 vs 12/√16 = 3)
  const s53 = specOf('ch05-clt');
  const r53_16 = s53.model({ n: 16, sigma: 12, reps: 200 });
  const r53_16_many = s53.model({ n: 16, sigma: 12, reps: 1000 });
  const r53_64 = s53.model({ n: 64, sigma: 12, reps: 200 });
  assert.ok(close(r53_16.se, 3));
  assert.ok(close(r53_16_many.se, 3));
  assert.ok(close(r53_64.se, 1.5));
  assert.ok(s53.fields.every((f) => f.share === false));

  // 5.4: đảo chiều hiệu đổi dấu mean giữ nguyên ghép cặp và SE > 0; xáo cặp mất lợi ích
  const s54 = specOf('ch05-difference');
  const d54 = defaultParams(s54);
  const r54ab = s54.model({ ...d54, design: 'paired', order: 'after_before' });
  const r54ba = s54.model({ ...d54, design: 'paired', order: 'before_after' });
  const r54shuf = s54.model({ ...d54, design: 'shuffle', order: 'after_before' });
  assert.ok(close(r54ab.mean, -r54ba.mean));
  assert.ok(close(r54ab.se, r54ba.se) && r54ab.se > 0);
  assert.ok(r54shuf.se > r54ab.se);

  // 5.5: đổi n cập nhật bậc tự do df = n - 1 và trục χ²
  const s55 = specOf('ch05-chi-square');
  const r55_10 = s55.model({ n: 10, s: 2, sigma0: 2 });
  const r55_20 = s55.model({ n: 20, s: 2, sigma0: 2 });
  assert.equal(r55_10.df, 9);
  assert.equal(r55_20.df, 19);
  assert.ok(close(r55_10.q, 9) && close(r55_20.q, 19));
  assert.notEqual(s55.view(r55_10, { n: 10, s: 2, sigma0: 2 }, true), s55.view(r55_20, { n: 20, s: 2, sigma0: 2 }, true));

  // 6.1: đổi bias của ước lượng, so simMean với tham số thật cố định θ = 0
  const s61 = specOf('ch06-point-estimate');
  const r61unb = s61.model({ bias: 0, n: 16, sigma: 4 });
  const r61bias = s61.model({ bias: 2, n: 16, sigma: 4 });
  assert.equal(r61unb.bias, 0);
  assert.equal(r61bias.bias, 2);
  assert.ok(close(r61bias.mse, r61bias.variance + 4));
  assert.ok(Math.abs(r61bias.simMean - 2) < Math.abs(r61bias.simMean));

  // 6.2: SE = 12/√64 = 1,5; tăng mức tin cậy làm KTC rộng hơn khi s > 0; tỷ lệ phủ không ép 95%
  const s62 = specOf('ch06-mean-ci');
  const r62_90 = s62.model({ n: 64, mean: 250, s: 12, level: '0.90', known: 's' });
  const r62_95 = s62.model({ n: 64, mean: 250, s: 12, level: '0.95', known: 's' });
  const r62_99 = s62.model({ n: 64, mean: 250, s: 12, level: '0.99', known: 's' });
  assert.ok(close(r62_95.se, 1.5));
  assert.ok(r62_90.margin < r62_95.margin && r62_95.margin < r62_99.margin);
  assert.equal(r62_95.sims.length, 30);
  assert.notEqual(r62_95.covered / 30, 0.95);

  // 6.3: biên x = 0 và x = n: Wald sụp / vượt 1 với cảnh báo, Wilson nằm trọn trong [0, 1]
  const s63 = specOf('ch06-proportion-ci');
  const r63zero = s63.model({ n: 10, x: 0, level: '0.95' });
  const r63full = s63.model({ n: 10, x: 10, level: '0.95' });
  const r63edge = s63.model({ n: 10, x: 8, level: '0.95' });
  assert.equal(r63zero.adequateNormalApprox, false);
  assert.equal(r63zero.lower, 0);
  assert.equal(r63zero.upper, 0);
  assert.ok(r63zero.wilson[0] >= 0 && r63zero.wilson[1] > 0.2 && r63zero.wilson[1] < 1);
  assert.equal(r63full.adequateNormalApprox, false);
  assert.ok(r63edge.rawUpper > 1 && r63edge.wilson[1] <= 1);

  // 6.4: đảo chiều hiệu [L, U] → [-U, -L] và kiểm tra chứa 0
  const s64 = specOf('ch06-difference-ci');
  const p64 = { diff: 6, s1: 3, n1: 30, s2: 3, n2: 30, level: '0.95' };
  const r64ab = s64.model({ ...p64, order: '2_1' });
  const r64ba = s64.model({ ...p64, order: '1_2' });
  assert.ok(close(r64ba.lower, -r64ab.upper));
  assert.ok(close(r64ba.upper, -r64ab.lower));

  // 6.5: giảm E còn một nửa làm n tăng ~4 lần và luôn làm tròn LÊN ceil
  const s65 = specOf('ch06-sample-size');
  const r65_4 = s65.model({ kind: 'prop', Ep: 0.04, p: 0.5, sigma: 10, E: 2, level: '0.95' });
  const r65_2 = s65.model({ kind: 'prop', Ep: 0.02, p: 0.5, sigma: 10, E: 2, level: '0.95' });
  assert.equal(r65_4.n, Math.ceil(r65_4.exact - 1e-9));
  assert.ok(r65_4.n > r65_4.floorN);
  assert.ok(r65_2.n >= 4 * r65_4.floorN);
});

test('V11-04 Labs bước E: 10 bài CH05–06 có dự đoán đúng khớp QUIZ_CH5_6 và phản ví dụ', () => {
  assert.equal(Object.keys(QUIZ_CH5_6).length, 10);
  Object.entries(QUIZ_CH5_6).forEach(([code, quiz]) => {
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
    [[quiz.test, quiz.on ? quiz.on({ ...defaults(c), ...quiz.test }) : quiz.hl], ...(quiz.pick ? quiz.pick.parts(defaults(c)).map(([, , key]) => [{}, key]) : [])]
      .forEach(([set, hl]) => assert.match(marks(set, hl), /ex-on|vl-shade-c|ex-dot/, `${code} khóa ${hl}`));
    if (quiz.pick) {
      const parts = quiz.pick.parts(defaults(c));
      assert.equal(parts.reduce((s, [, v]) => s + v, 0), quiz.pick.total, code);
    }
  });
});

test('V11-04 Labs bước N: 40 cặp ví dụ CH05–06, mỗi bước giải đều đổi hình', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { lessonExamples, extraExample } = await import('../js/modules/curriculum/n-stage.js');
  const pairs = [5, 6].flatMap((c) => CHAPTER_PLANS[c].lessons)
    .map((l) => getMicroLesson(l.id))
    .flatMap((l) => [...lessonExamples(l), extraExample(l)])
    .filter((ex) => ex.steps.length);
  assert.equal(pairs.length, 40);
  pairs.forEach((ex) => {
    const keys = ex.steps.map(([, hl]) => hl);
    const figs = keys.map((current, i) => drawFigure(ex.fig, { current, history: keys.slice(0, i), steps: keys }));
    figs.slice(1).forEach((f, i) => assert.notEqual(f, figs[i], `${ex.id} bước ${i + 2}: hình không đổi`));
  });
});

test('V11-04 Labs E & N: mọi phương án sai đều có lời giải thích riêng dài > 20 ký tự, không trùng', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { MISCONCEPTIONS } = await import('../js/modules/lens-content.js');
  const said = (o) => o.why || MISCONCEPTIONS[o.misconceptionId]?.diagnosis || '';
  [5, 6].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).forEach((l) => {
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
