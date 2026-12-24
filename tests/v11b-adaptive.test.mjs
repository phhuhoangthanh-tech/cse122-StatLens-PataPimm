// Đợt 01B · Adaptive Solve. Chạy: node --test tests/v11b-adaptive.test.mjs
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.sessionStorage = globalThis.localStorage;

const api = await import('../js/api.js');
const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
const { createAdaptive, stageOf, normalizeState, LADDERS } = await import('../js/modules/adaptive/engine.js');
const { catalogFor, isAuthored } = await import('../js/modules/adaptive/catalog.js');
const { materialize, fingerprintOf, makeSelector } = await import('../js/modules/adaptive/select.js');
const { createGrader, withinTolerance, toleranceOf } = await import('../js/modules/adaptive/grade.js');
const { buildSteps } = await import('../js/modules/adaptive/solution.js');
const { createScheduler } = await import('../js/modules/adaptive/schedule.js');
const { renderFigure } = await import('../js/modules/adaptive/fallback.js');
const { diagnoses } = await import('../js/modules/curriculum/s-rubric.js');

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const AUTHORED = ['ch01-conditional', 'ch08-intervals'];
const UID = 'sv-01b';
beforeEach(() => store.clear());

/** Lõi nối với kho thật như giao diện, đồng hồ giả chỉnh được. */
function mount(lessonId, { uid = UID, day = '2026-03-02' } = {}) {
  const lesson = getMicroLesson(lessonId);
  const box = { day, attempts: [], changes: 0 };
  const parts = catalogFor(lesson);
  const engine = createAdaptive({
    lesson, ...parts, clock: () => new Date(`${box.day}T09:00:00`),
    load: () => api.getAdaptive(lesson.id, uid),
    onChange: (s) => { box.changes += 1; return api.saveAdaptive(lesson.id, s, uid); },
    onAttempt: (a, s) => { box.attempts.push(a); return api.recordLensAttempt({ ...a, adaptive: s }, uid); },
    isSeen: (t) => Boolean(t.questionId && api.getItemExposure(t.questionId, t.variantId, uid))
  });
  return { ...box, box, lesson, engine, ...parts, uid };
}
const rightOf = (step) => (step.options ? step.options.find((o) => o.ok).id : String(step.answer));
const wrongOf = (step, code) => {
  if (step.options) return (step.options.find((o) => !o.ok && o.code === code) || step.options.find((o) => !o.ok)).id;
  return String((step.wrongs?.find((w) => w.code === code) || step.wrongs?.[0])?.value ?? step.answer * 3 + 7);
};
const put = (m, slot, raw) => { const v = m.engine.view(slot); return m.engine.answer(slot, v.cur.id, v.step.id, raw); };
/** Làm đúng hết đề đang mở. */
const solve = (m, slot) => {
  const v = m.engine.view(slot);
  v.task.steps.slice(v.cur.step).forEach((step, i, all) => { put(m, slot, rightOf(step)); if (i < all.length - 1) m.engine.advance(slot, v.cur.id); });
  return m.engine.view(slot);
};
const fail = (m, slot, code) => { put(m, slot, wrongOf(m.engine.view(slot).step, code)); return m.engine.view(slot); };
const next = (m, slot) => m.engine.next(slot, m.engine.view(slot).cur.id);
const lens = (uid = UID) => api.getStudentProgress(uid).lens;

const authored = AUTHORED.flatMap((id) => catalogFor(getMicroLesson(id)).templates);

/* ---------- HOF và phần tách rời ---------- */

test('HOF nhận callback thật: compare, filter/rank, renderFigure, clock', () => {
  const strict = createGrader((a, b) => a === b)({ answer: 0.5, pct: true }, '0,501');
  const loose = createGrader((a, b) => Math.abs(a - b) < 0.1)({ answer: 0.5, pct: true }, '0,501');
  assert.deepEqual([strict.ok, loose.ok], [false, true]);
  assert.equal(makeSelector((x) => x > 1, (x) => [-x])([1, 5, 3], {}), 5);
  assert.equal(makeSelector(() => false, () => [0])([1], {}), null);
  const calls = [];
  const task = materialize(authored[0]);
  buildSteps((fig, o) => { calls.push(o.current || ''); return 'x'; })(task, 0).forEach((s) => s.figure());
  assert.ok(calls.includes('r0') && calls[0] === '');
  assert.deepEqual(createScheduler(() => new Date('2026-12-30T10:00:00')).recallFrom(), ['2026-12-31', '2027-01-02', '2027-01-06']);
});

test('Nhập liệu: dạng tương đương được nhận; trống, sai định dạng, thiếu % không bị tính sai', () => {
  const step = { answer: 0.75, pct: true };
  const grade = createGrader(withinTolerance);
  ['0,75', '0.75', '75%', '75 %', '3/4', '30/40'].forEach((raw) => assert.equal(grade(step, raw).ok, true, raw));
  ['', '  ', 'abc', '75', '7 5'].forEach((raw) => assert.notEqual(grade(step, raw).status, 'ok', raw));
  assert.equal(toleranceOf({ answer: 12 }), 1e-9);
  const m = mount('ch01-conditional'); m.engine.open('S1');
  const before = JSON.stringify(m.engine.view('S1').state);
  ['', 'khác'].forEach((raw) => assert.ok(put(m, 'S1', raw).message));
  assert.equal(JSON.stringify(m.engine.view('S1').state), before);
});

/* ---------- Luồng ---------- */

[['ch01-conditional', 'total-denominator'], ['ch08-intervals', 'mean-vs-individual']].forEach(([id, code]) => test(`${id}: 5 lần sai cùng lỗi, 5 ví dụ khác nhau, đúng thang hỗ trợ, quay N, bài nền, Error DNA không phạt câu nhỏ`, () => {
  const m = mount(id); m.engine.open('S1');
  const seen = [m.engine.view('S1').cur.fp]; const stages = [];
  [1, 2, 3, 4, 5].forEach((n) => {
    const v = fail(m, 'S1', code);
    assert.equal(v.cur.status, 'wrong'); assert.ok(v.hasNext, `lần ${n}: chưa chuẩn bị ví dụ mới`);
    assert.equal(v.last.code, code, `lần ${n} ${v.task.template.id}`);
    stages.push(v.cur.stage);
    const curId = v.cur.id;
    assert.equal(m.engine.view('S1').cur.id, curId, 'lời giải phải ở lại tới khi người học chọn ví dụ mới');
    if (n === 4) { assert.equal(next(m, 'S1').needN, code); assert.equal(m.engine.view('S1').cur.id, curId); m.engine.theorySeen(); }
    next(m, 'S1');
    seen.push(m.engine.view('S1').cur.fp);
  });
  assert.deepEqual(stages, ['peer', 'contrast', 'split', 'theory', 'base']);
  assert.equal(new Set(seen).size, 6);
  const contexts = m.engine.view('S1').state.contexts;
  assert.ok(new Set(contexts).size >= 5, String(contexts));
  const v = m.engine.view('S1');
  assert.equal(v.task.template.level, 'F');
  // Sang nhiệm vụ khác khi đang ở nấc bài nền: chỉ bài nền thật mới mang nhãn “base”.
  ['S2', 'S3'].forEach((slot) => { const x = m.engine.open(slot); assert.equal(x.cur.support, x.task.template.level === 'F' ? 'base' : 'split'); });
  // Lần 4 sai ở bài chia bước: chỉ đổi cách luyện. Sai chính 4 lượt, Error DNA có đúng 4 bản ghi.
  assert.equal(lens().attempts.length, 4);
  assert.equal(api.getStudentProgress(UID).errorRecords.filter((e) => e.lessonId === id).length, 4);
  assert.ok(lens().attempts.every((a) => a.errorCode === code && a.rubric.C === false));
  assert.equal(diagnoses(lens().attempts).find((d) => d.dim === 'C').state, 'open');
}));

test('Mẫu nào sai cũng dẫn tới ví dụ khác nội dung; đúng cũng được giải thích và có bài tiếp', () => {
  AUTHORED.forEach((id) => catalogFor(getMicroLesson(id)).templates.forEach((t) => ['wrong', 'right', 'helped'].forEach((mode) => {
    store.clear();
    const m = mount(id); const slot = t.level === 'F' ? 'S1' : t.level;
    const ref = { templateId: t.id, seed: 0, support: 'solo', version: 1, fp: materialize(t).fp };
    api.saveAdaptive(id, { ...normalizeState(null), contexts: [t.context], seen: [ref.fp], uses: { [t.id]: 1 }, slots: { [slot]: { cur: { ...ref, id: 'thu', step: 0, status: 'open', answers: [], hints: 0, flags: [] } } } }, UID);
    if (mode === 'helped') m.engine.hint(slot, 'thu');
    const v = mode === 'wrong' ? fail(m, slot) : solve(m, slot);
    assert.equal(v.cur.status, mode === 'wrong' ? 'wrong' : 'done', `${t.id} ${mode}`);
    assert.ok(v.hasNext && v.next.fp !== ref.fp, `${t.id} ${mode}: không có bài khác`);
    assert.notEqual(v.next.template.context, t.context, `${t.id} ${mode}: chưa đổi bối cảnh`);
    const [a] = lens().attempts;
    if (mode === 'wrong' && t.level === 'F') { assert.equal(a, undefined); return; }
    assert.equal(a.isCorrect, mode !== 'wrong');
    if (mode !== 'wrong') assert.equal(a.wasIndependent, mode === 'right' && !t.practiced, `${t.id} ${mode}`);
    assert.equal(a.isTransfer, t.level === 'S3');
    assert.equal(m.engine.view(slot).state.run.length, mode === 'right' && !t.practiced ? 1 : 0);
  })));
});

test('Lỗi khác nhau không cộng dồn; lỗi tính có thang riêng; đổi bối cảnh không xóa chuỗi', () => {
  const m = mount('ch01-conditional'); m.engine.open('S1');
  fail(m, 'S1', 'total-denominator'); next(m, 'S1');
  const v = fail(m, 'S1', 'reverse-condition'); next(m, 'S1');
  assert.deepEqual(v.state.streaks, { 'total-denominator': 1, 'reverse-condition': 1 });
  assert.equal(v.cur.stage, 'peer');
  assert.equal(fail(m, 'S1', 'total-denominator').state.streaks['total-denominator'], 2);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => stageOf(n)), ['peer', 'contrast', 'split', 'theory', 'base']);
  assert.equal(stageOf(2, { ...LADDERS.arith }), 'peer');
});

test('Sai chưa rõ nguyên nhân: chỉ lưu giả thuyết, hỏi câu phân biệt, không ghi lượt lần hai', () => {
  const m = mount('ch01-conditional'); m.engine.open('S1');
  put(m, 'S1', rightOf(m.engine.view('S1').step)); m.engine.advance('S1', m.engine.view('S1').cur.id);
  put(m, 'S1', '0,111');
  let v = m.engine.view('S1');
  assert.deepEqual([v.last.certain, v.last.code, lens().attempts[0].errorCode], [false, 'unsure', undefined]);
  assert.ok(m.engine.probe('S1', v.cur.id, 'reverse-condition').saved);
  v = m.engine.view('S1');
  assert.deepEqual(v.state.streaks, { 'reverse-condition': 1 });
  assert.equal(v.last.evidence, 'self-report');
  assert.ok(m.engine.probe('S1', v.cur.id, 'arith').ignored);
  assert.equal(lens().attempts.length, 1);
  assert.equal(v.state.log.filter((l) => l.attemptId === v.cur.id && l.stepId === 'ratio').length, 1);
});

[['ch01-conditional', 'ch1.conditional', 'reverse-condition'], ['ch08-intervals', 'ch8.intervals', 'mean-vs-individual']].forEach(([id, objective, code]) => test(`${id}: tạm đạt sau hai lượt độc lập ở hai bối cảnh, có chuyển giao; lịch 1, 3, 7 ngày; ôn sai mở lại rồi xếp lịch mới`, () => {
  const m = mount(id);
  const sched = () => lens().schedules[objective];
  m.engine.open('S1'); solve(m, 'S1');
  assert.equal(m.engine.view('S1').state.run.length, 0, 'bài mở đầu là luyện tập');
  m.engine.open('S2'); solve(m, 'S2');
  assert.equal(m.engine.view('S2').state.mastery.state, 'none'); assert.equal(sched(), undefined, 'chưa tạm đạt thì chưa có lịch nhớ lại');
  m.engine.open('S3'); solve(m, 'S3');
  const { mastery } = m.engine.view('S3').state;
  assert.deepEqual([mastery.state, mastery.due], ['provisional', ['2026-03-03', '2026-03-05', '2026-03-09']]);
  assert.equal(sched().nextDueDate, '2026-03-03');

  // Ba lần nhớ lại bằng đề mới, đúng ngày.
  const used = new Set(m.engine.view('S3').state.seen);
  const recall = (day, rid) => { m.box.day = day; m.engine.open('review', { rid }); const v = m.engine.view('review'); assert.ok(!used.has(v.cur.fp)); used.add(v.cur.fp); return v; };
  recall('2026-03-03', 'r1'); solve(m, 'review'); assert.equal(sched().nextDueDate, '2026-03-05');
  assert.deepEqual(m.engine.view('review').state.mastery.due, ['2026-03-05', '2026-03-09']);
  recall('2026-03-05', 'r2'); solve(m, 'review'); assert.equal(sched().nextDueDate, '2026-03-09');
  recall('2026-03-09', 'r3'); fail(m, 'review', code);
  assert.equal(m.engine.view('review').state.mastery.state, 'reopened');
  assert.equal(sched().needsRepair, true);
  assert.equal(m.engine.view('review').state.focus, m.engine.view('review').last.code);
  // Đạt lại rồi mới có lịch mới, tính từ ngày đạt lại.
  next(m, 'review'); solve(m, 'review'); assert.equal(sched().needsRepair, true);
  next(m, 'review'); solve(m, 'review');
  const again = m.engine.view('review').state;
  if (again.mastery.state !== 'provisional') { m.engine.open('S3'); if (m.engine.view('S3').cur.status === 'done') next(m, 'S3'); solve(m, 'S3'); }
  assert.equal(m.engine.view('review').state.mastery.state, 'provisional');
  assert.deepEqual([sched().needsRepair, sched().nextDueDate], [false, '2026-03-10']);
}));

test('Đúng có trợ giúp: rút dần hỗ trợ, không tính độc lập; xem lý thuyết giữa chừng cũng là có hỗ trợ', () => {
  const m = mount('ch08-intervals'); m.engine.open('S1');
  [1, 2, 3].forEach(() => { fail(m, 'S1', 'mean-vs-individual'); next(m, 'S1'); });
  assert.equal(m.engine.view('S1').cur.support, 'split');
  assert.ok(m.engine.view('S1').task.small);
  let v = solve(m, 'S1');
  assert.equal(v.state.support, 'contrast'); assert.equal(lens().attempts[0].wasIndependent, false);
  next(m, 'S1'); v = solve(m, 'S1');
  assert.equal(v.state.support, 'solo'); assert.equal(v.state.run.length, 0);
  assert.equal(v.state.streaks['mean-vs-individual'], 3, 'chưa tự làm được thì chuỗi lỗi còn');
  next(m, 'S1'); v = solve(m, 'S1');
  assert.equal(lens().attempts[0].wasIndependent, true); assert.equal(v.state.streaks['mean-vs-individual'], undefined);
  m.engine.open('S2'); m.engine.peek('S2'); solve(m, 'S2');
  assert.ok(lens().attempts[0].assistanceFlags.includes('viewed-theory')); assert.equal(lens().attempts[0].wasIndependent, false);
});

test('Nhấn đúp, hai thẻ, tải lại: không ghi trùng, khôi phục đúng đề đang làm và đề đang chờ', () => {
  const m = mount('ch01-conditional'); m.engine.open('S1');
  const v = m.engine.view('S1'); const raw = wrongOf(v.step, 'total-denominator');
  m.engine.answer('S1', v.cur.id, v.step.id, raw);
  assert.ok(m.engine.answer('S1', v.cur.id, v.step.id, raw).ignored);
  const other = mount('ch01-conditional'); // thẻ thứ hai hoặc lần tải lại
  assert.ok(other.engine.answer('S1', v.cur.id, v.step.id, raw).ignored);
  assert.equal(lens().attempts.length, 1);
  assert.equal(m.engine.view('S1').state.streaks['total-denominator'], 1);
  const waiting = m.engine.view('S1').next.fp;
  other.engine.open('S1');
  assert.deepEqual([other.engine.view('S1').cur.id, other.engine.view('S1').next.fp], [v.cur.id, waiting]);
  next(other, 'S1');
  assert.equal(other.engine.view('S1').cur.fp, waiting);
  assert.ok(m.engine.next('S1', v.cur.id).ignored);
});

test('Xác định được: cùng thao tác ra cùng chuỗi đề', () => {
  const run = () => { store.clear(); const m = mount('ch08-intervals'); m.engine.open('S2'); return [1, 2, 3].map(() => { fail(m, 'S2', 'mean-vs-individual'); next(m, 'S2'); return m.engine.view('S2').cur.fp; }); };
  assert.deepEqual(run(), run());
});

test('Dấu vân tay theo nội dung: đổi tên, đổi mã, đảo thứ tự số vẫn là một đề', () => {
  const [, t] = authored;
  const base = t.build(t.sample);
  const print = (x, p) => fingerprintOf(x, p, base.steps);
  assert.equal(print(t, { N: 100, b: 40, ab: 30 }), print({ ...t, id: 'khác', context: 'khác' }, { ab: 30, N: 100, b: 40 }));
  assert.notEqual(print(t, { N: 100, b: 40, ab: 30 }), print(t, { N: 100, b: 40, ab: 20 }));
});

test('Cách ly hồ sơ và giữ dữ liệu cũ khi chưa có trường adaptive', () => {
  const old = api.getStudentProgress('sv-cu'); old.lens = { attempts: [{ id: 'cu', lessonId: 'ch01-conditional', isCorrect: true }], schedules: {}, lessons: { x: { steps: {} } } }; api.saveStudentProgress('sv-cu', old);
  const m = mount('ch01-conditional', { uid: 'sv-cu' }); m.engine.open('S1'); fail(m, 'S1');
  assert.equal(lens('sv-cu').attempts.at(-1).id, 'cu'); assert.ok(lens('sv-cu').lessons.x);
  assert.equal(api.getAdaptive('ch01-conditional', 'sv-khac'), null);
  assert.equal(api.getAdaptive('ch08-intervals', 'sv-cu'), null);
  ['hỏng', 7, [], { slots: 3, log: 'x' }].forEach((bad) => assert.deepEqual(normalizeState(bad).log, []));
});

test('Mẫu đổi phiên bản: bỏ đề cũ, không tính sai', () => {
  const m = mount('ch01-conditional'); m.engine.open('S1');
  const s = api.getAdaptive('ch01-conditional', UID); s.slots.S1.cur.fp = 'bản cũ'; api.saveAdaptive('ch01-conditional', s, UID);
  m.engine.open('S1');
  assert.equal(m.engine.view('S1').cur.status, 'open'); assert.equal(lens().attempts.length, 0);
});

test('Tự luyện không mở khóa chương', () => {
  const m = mount('ch01-conditional'); const before = api.getStudentProgress(UID).unlockedChapter;
  ['S2', 'S3'].forEach((s) => { m.engine.open(s); solve(m, s); });
  assert.equal(api.getStudentProgress(UID).unlockedChapter, before);
});

/* ---------- Hợp đồng 42 ID ---------- */

test('Hợp đồng 42 ID: có đề, chấm đúng/sai, ví dụ khác sau mỗi lần sai, cạn thì nói thật', () => {
  assert.equal(lessons.length, 42);
  const report = lessons.map((lesson) => {
    store.clear();
    const m = mount(lesson.id); const slot = isAuthored(lesson.id) ? 'S1' : 'any';
    const v = m.engine.open(slot);
    assert.ok(v.task && v.step.ask && v.task.prompt && renderFigure(v.task.fig).length > 40, lesson.id);
    assert.equal(solve(m, slot).cur.status, 'done', `${lesson.id}: làm đúng hết phải xong`);
    assert.equal(lens().attempts[0].isCorrect, true);
    store.clear(); const w = mount(lesson.id); w.engine.open(slot);
    const seen = [w.engine.view(slot).cur.fp];
    const walk = (left) => {
      const now = fail(w, slot);
      assert.equal(now.cur.status, 'wrong', lesson.id);
      if (now.state.needN) w.engine.theorySeen();
      if (!left || next(w, slot).exhausted) return;
      seen.push(w.engine.view(slot).cur.fp); walk(left - 1);
    };
    walk(12);
    assert.equal(new Set(seen).size, seen.length, `${lesson.id}: lặp đề`);
    const end = w.engine.view(slot);
    if (seen.length < 13) { assert.equal(end.dry, true, lesson.id); assert.equal(end.hasNext, false); }
    assert.ok(new Blob([JSON.stringify(end.state)]).size < 30000, `${lesson.id}: trạng thái quá lớn`);
    return [lesson.code, seen.length];
  });
  assert.ok(report.every(([, n]) => n >= 4), JSON.stringify(report.filter(([, n]) => n < 4)));
});
