/** V11 đợt 02: thí nghiệm hai chế độ của 13 bài chương 1 và 2. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CH01_SPECS, EVENT_SCENES } from '../js/modules/visual-lens/ch01.js';
import { CH02_SPECS } from '../js/modules/visual-lens/ch02.js';
import { defaultParams, createSeededRng } from '../js/modules/visual-lens/core.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { CASES, runCase, defaults, caseSteps } from '../js/modules/curriculum/cases/index.js';
import { QUIZ, signsOf, fits } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { parseCount, createLabGrader, drawTask, taskKey } from '../js/modules/visual-lens/lab.js';

const LABS = [...CH01_SPECS, ...CH02_SPECS];
const spec12 = LABS.find((s) => s.id === 'ch01-event-algebra');
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const strip = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('đủ 13 bài, bài nào cũng có hai chế độ', () => {
  assert.equal(LABS.length, 13);
  LABS.forEach((s) => ['say', 'track', 'task', 'solve', 'good'].forEach((k) => assert.equal(typeof s.lab?.[k], 'function', `${s.id}.${k}`)));
});

test('1.2: bảy biểu thức đúng với mọi t từ 0 đến 25, đối chiếu bằng cách đếm từng người', () => {
  const rule = { and: (a, b) => a && b, or: (a, b) => a || b, aonly: (a, b) => a && !b, bonly: (a, b) => b && !a, xor: (a, b) => a !== b, nor: (a, b) => !a && !b, notboth: (a, b) => !(a && b) };
  EVENT_SCENES.forEach((s, scene) => span(0, 25).forEach((joint) => {
    const people = span(0, s.N - 1).map((i) => [i < s.a, i >= s.a - joint && i < s.a - joint + s.b]);
    Object.entries(rule).forEach(([expr, f]) => assert.equal(spec12.model({ joint, expr, scene }).size, people.filter(([a, b]) => f(a, b)).length, `${scene}/${joint}/${expr}`));
  }));
  const at = (joint) => ['and', 'or', 'aonly', 'bonly', 'xor', 'nor', 'notboth'].map((expr) => spec12.model({ joint, expr, scene: 0 }).size);
  assert.deepEqual(at(0), [0, 55, 30, 25, 55, 5, 60]);
  assert.deepEqual(at(12), [12, 43, 18, 13, 31, 17, 48]);
  assert.deepEqual(at(25), [25, 30, 5, 0, 5, 30, 35]);
});

test('1.2: lưới tô đúng số ô, đổi cách nhìn không đổi số', () => {
  span(0, 25).forEach((joint) => ['and', 'or', 'aonly', 'bonly', 'xor', 'nor', 'notboth'].forEach((expr) => {
    const p = { joint, expr, scene: 0 }; const r = spec12.model(p);
    const grid = spec12.view(r, p, true, { view: 'grid' });
    const marks = [...grid.matchAll(/<g class="(vl-dim)?" data-region="(\w+)"/g)];
    assert.equal(marks.length, 60);
    assert.equal(marks.filter(([, dim]) => !dim).length, r.size, `t=${joint} ${expr}`);
    assert.ok(marks.every(([, dim, id]) => Boolean(dim) !== r.set.includes(id)));
    ['venn', 'grid', 'table'].forEach((view) => assert.match(strip(spec12.view(r, p, true, { view })), new RegExp(`: ${r.size} trong 60 sinh viên`)));
  }));
});

test('1.2: giao sang hợp đọc ra 30 + 25 − 12 = 43 và nói rõ phần được thêm', () => {
  const p0 = { joint: 12, expr: 'and', scene: 0 }; const p1 = { ...p0, expr: 'or' };
  const say = spec12.lab.say(spec12.model(p1), p1, { p: p0, r: spec12.model(p0) }, 'expr');
  assert.match(say.did, /30 \+ 25 − 12 = 43 bạn\. Trừ 12 vì các bạn tham gia cả hai đã được đếm hai lần/);
  assert.match(say.why, /chỉ A \(18\).*chỉ B \(13\).*12 → 43/);
});

test('số nguyên: nhận 0 và 60, từ chối định dạng khác', () => {
  ['0', '60', ' 43 '].forEach((raw) => assert.equal(typeof parseCount(raw, 60), 'number', raw));
  ['', ' ', '-1', '61', '1/4', '25%', '0,25', '12abc'].forEach((raw) => assert.equal(parseCount(raw, 60), null, raw));
});

test('1.2: sai miền tách khỏi sai số lượng; bỏ trống không phải là sai', () => {
  const p = { joint: 12, expr: 'or', scene: 0 }; const r = spec12.model(p); const grade = createLabGrader(spec12);
  assert.equal(grade({}, r, p).problems.length, 2);
  const only = grade({ regions: ['ab'], count: '12' }, r, p).verdicts;
  assert.deepEqual([only[0].parts.hit, only[0].parts.missing, only[0].parts.extra], [['ab'], ['a', 'b'], []]);
  assert.match(only[1].near, /18 bạn chỉ CLB AI và 13 bạn chỉ CLB Web/);
  assert.match(grade({ regions: ['ab', 'a', 'b'], count: '55' }, r, p).verdicts[1].near, /đếm hai lần/);
  const mixed = grade({ regions: ['ab', 'a', 'b'], count: '40' }, r, p).verdicts;
  assert.deepEqual(mixed.map((v) => v.ok), [true, false]);
});

test('mỗi bài: đáp án của mô hình được chấm đúng, đề mới hợp lệ và không lặp đề đã xem', () => LABS.forEach((s) => {
  const rng = createSeededRng(7); const grade = createLabGrader(s); const seen = [];
  span(1, 30).forEach(() => {
    const p = drawTask(s, rng, seen); const r = s.model(p);
    assert.ok(!seen.includes(taskKey(s, p)), `${s.id} lặp đề`);
    seen.push(taskKey(s, p));
    const answers = Object.fromEntries(s.fields.map((f) => { const a = f.answer(r, p); return [f.key, Array.isArray(a) || f.type === 'choice' ? a : a === null ? 'không xác định' : String(a)]; }));
    const { problems, verdicts } = grade(answers, r, p);
    assert.deepEqual(problems, [], `${s.id} ${JSON.stringify(p)}`);
    assert.ok(verdicts.every((v) => v.ok), `${s.id} ${JSON.stringify(verdicts)}`);
    [...s.lab.solve(r, p), s.lab.task(r, p), s.lab.say(r, p, null, '').did].forEach((t) => assert.doesNotMatch(t, /NaN|undefined|Infinity|null/, `${s.id}: ${t}`));
  });
}));

test('mỗi điều khiển đổi được kết quả hoặc hình, và lời luôn đọc được', () => LABS.forEach((s) => {
  s.controls.filter((c) => c.type !== 'hidden').forEach((c) => {
    // Điều khiển có `when` chỉ hiện khi có tác dụng, nên thử nó trong đúng bối cảnh đó.
    const base = c.key === 'x' ? { ...defaultParams(s), mode: 'triangle' } : defaultParams(s);
    const values = c.type === 'range' ? [c.min, c.max, c.min + c.step * Math.round((c.max - c.min) / c.step / 2)] : c.options.map(([v]) => (c.type === 'pick' ? [v] : v));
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
  const rng = createSeededRng(11);
  span(1, 12).forEach(() => {
    const p = drawTask(s, rng, []); const r = s.model(p);
    const hiddenHtml = (s.lab.views || [['']]).map(([v]) => s.view(r, p, false, { mode: 'check', view: v || undefined, pick: [] })).join(' ');
    const shownHtml = s.view(r, p, true, {});
    assert.notEqual(hiddenHtml, shownHtml, `${s.id} không che gì`);
    assert.doesNotMatch(hiddenHtml, /vl-hot|vl-dim|is-hot/, `${s.id} tô sẵn đáp án`);
  });
}));

test('bước E: mỗi bài có đúng một dự đoán khớp hai lần chạy mô hình và một phản ví dụ', () => {
  assert.equal(Object.keys(QUIZ).length, 13);
  Object.entries(QUIZ).forEach(([code, quiz]) => {
    const c = CASES[code]; const at = (set) => runCase(c, { ...defaults(c), ...set }).out;
    const signs = signsOf(at({}), at(quiz.test));
    assert.equal(quiz.options.filter(([, pattern]) => fits(pattern, signs)).length, 1, `${code} ${signs}`);
    assert.ok(quiz.why && quiz.counter.say);
    [quiz.test, quiz.counter.set].forEach((set) => Object.entries(set).forEach(([k, v]) => { const s = c.in.find((x) => x.key === k); assert.ok(v >= s.min && v <= s.max, `${code}.${k}`); }));
    if (['1.3', '1.4', '1.8'].includes(code)) assert.throws(() => at(quiz.counter.set), RangeError); else at(quiz.counter.set);
    // Khóa tô phải trúng ít nhất một phần thật của hình; sai khóa thì cả hình mờ đi.
    const marks = (set, hl) => { const r = runCase(c, { ...defaults(c), ...set }); return drawFigure(r.fig, { current: hl, steps: caseSteps(c), all: true }); };
    [[quiz.test, quiz.on ? quiz.on({ ...defaults(c), ...quiz.test }) : quiz.hl], ...(quiz.pick ? quiz.pick.parts(defaults(c)).map(([, , key]) => [{}, key]) : [])]
      .forEach(([set, hl]) => assert.match(marks(set, hl), /ex-on|vl-shade-c/, `${code} khóa ${hl}`));
    if (!quiz.pick) return;
    const parts = quiz.pick.parts(defaults(c));
    assert.equal(parts.reduce((s, [, v]) => s + v, 0), quiz.pick.total, code);
  });
  const leaves = QUIZ['1.1'].pick.parts(defaults(CASES['1.1']));
  assert.deepEqual(QUIZ['1.1'].pick.right.map((i) => leaves[i][1]), [70, 75]);
});

test('đáp số 0 không nhận 0,001', () => {
  const s = LABS.find((x) => x.id === 'ch02-continuous'); const p = defaultParams(s); const r = s.model(p);
  const verdict = (point) => createLabGrader(s)({ area: '1', height: '1', point }, r, p).verdicts[2].ok;
  assert.deepEqual([verdict('0'), verdict('0,001')], [true, false]);
});

test('N chương 1 và 2: 52 cặp ví dụ, bước giải nào cũng đổi hình so với bước liền trước', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { lessonExamples, extraExample } = await import('../js/modules/curriculum/n-stage.js');
  const { drawFigure } = await import('../js/modules/visual-lens/examples.js');
  const pairs = [1, 2].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).flatMap((l) => [...lessonExamples(l), extraExample(l)]).filter((ex) => ex.steps.length);
  assert.equal(pairs.length, 52);
  pairs.forEach((ex) => {
    const keys = ex.steps.map(([, hl]) => hl);
    const figs = keys.map((current, i) => drawFigure(ex.fig, { current, history: keys.slice(0, i), steps: keys }));
    figs.slice(1).forEach((f, i) => assert.notEqual(f, figs[i], `${ex.id} bước ${i + 2}: hình không đổi`));
  });
});

test('Thang đo cố định: số nào không đổi thì cột của số đó không đổi chiều cao', () => {
  const RECT = /<rect x="[^"]+" y="[^"]+" width="[^"]+" height="([^"]+)" class="vl-fill[^>]*>(?:<line[^>]*>)?<text[^>]*>([^<]*)<\/text><text[^>]*>([^<]*)<\/text>/g;
  const heights = (html) => [...html.matchAll(RECT)].map(([, h, label, value]) => [`${label} = ${value}`, Number(h)]);
  const widths = (html) => [...html.matchAll(/<li data-k[^>]*><span>([^<]*)<\/span>\s*<span class="ex-track"><span style="width:([^%]+)%[^]*?<b>([^<]*)<\/b>/g)].map(([, label, w, value]) => [`${label} = ${value}`, Number(w)]);
  const agree = (read, first, second, where) => {
    const before = new Map(read(first));
    read(second).filter(([k]) => before.has(k)).forEach(([k, size]) => assert.ok(Math.abs(size - before.get(k)) < 0.02 * Math.max(1, size), `${where}: “${k}” đổi cỡ ${before.get(k)} → ${size}`));
    return before.size;
  };
  const tryRun = (run) => { try { return run(); } catch { return ''; } };
  const labs = LABS.map((spec) => {
    const base = defaultParams(spec);
    const draw = (p) => tryRun(() => spec.view(spec.model(p), p, true));
    return spec.controls.reduce((n, c) => n + [c.min, c.max].filter(Number.isFinite).reduce((m, v) => m + agree(heights, draw(base), draw({ ...base, [c.key]: v }), `${spec.id} ${c.key}=${v}`), 0), 0);
  });
  const cases = Object.keys(CASES).filter((code) => /^[12]\./.test(code) && code !== '1.3').map((code) => {
    const base = defaults(CASES[code]);
    const draw = (p) => tryRun(() => drawFigure(CASES[code].run(p).fig, { all: true }));
    return CASES[code].in.reduce((n, c) => n + [c.min, c.max].filter(Number.isFinite).reduce((m, v) => m + agree(widths, draw(base), draw({ ...base, [c.key]: v }), `case ${code} ${c.key}=${v}`), 0), 0);
  });
  assert.ok(labs.filter(Boolean).length >= 5 && cases.filter(Boolean).length >= 2, `có đo được cột: ${labs} | ${cases}`);
});

test('E và N chương 1, 2: phương án sai nào cũng có lời giải thích của riêng nó; bài rời rạc không nhận phản hồi về mật độ', async () => {
  const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
  const { MISCONCEPTIONS } = await import('../js/modules/lens-content.js');
  const said = (o) => o.why || MISCONCEPTIONS[o.misconceptionId]?.diagnosis || '';
  [1, 2].flatMap((c) => CHAPTER_PLANS[c].lessons).map((l) => getMicroLesson(l.id)).forEach((l) => {
    [l.explore.check, l.navigate.guidedCheck].flatMap((q) => (q.options || []).filter((o) => !o.isCorrect).map((o) => [q, o])).forEach(([q, o]) => {
      assert.ok(said(o).length > 20, `${l.code} “${o.label}”: chưa có lời giải thích`);
      assert.doesNotMatch(said(o), /NaN|undefined/);
      if (l.code === '2.2') assert.doesNotMatch(said(o), /liên tục|mật độ/, `${l.code} “${o.label}”`);
      const twins = (q.options || []).filter((x) => x !== o && !x.isCorrect && said(x) === said(o));
      assert.ok(!twins.length, `${l.code} “${o.label}” và “${twins[0]?.label}” dùng chung một lời`);
    });
  });
  const discrete = CHAPTER_PLANS[2].checkpoint.items.find((it) => it.id === 'cp2-q5');
  assert.ok(!discrete.misconceptionId);
});
