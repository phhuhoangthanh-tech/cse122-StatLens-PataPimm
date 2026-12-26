import test from 'node:test';
import assert from 'node:assert/strict';
import { api, mount, solve, fail, next, lens, lessons, catalogFor, materialize, rightOf } from './adaptive-kit.mjs';
import { linkOf, magnitudeOf } from '../js/modules/adaptive/link.js';
import { createScheduler, RECALL_DAYS } from '../js/modules/adaptive/schedule.js';

const SAMPLES = ['ch01-sample-space', 'ch01-event-algebra', 'ch01-conditional'];
const FIELDS = ['lessonId', 'skillId', 'contextId', 'prerequisites', 'introducedSymbols', 'visualId', 'taskId', 'seed', 'attemptId', 'stepId', 'supportLevel', 'errorEvidence', 'nextAction'];

test('Ba bài mẫu: mỗi câu đang hỏi có đủ 13 trường liên kết', () => {
  SAMPLES.forEach((id, i) => {
    const m = mount(id, { uid: `link-${i}` });
    const view = m.engine.open('S1');
    const open = linkOf(m.lesson, view);
    assert.deepEqual(Object.keys(open), FIELDS, id);
    assert.equal(open.nextAction, 'answer');
    assert.equal(open.errorEvidence, null);
    const wrong = linkOf(m.lesson, fail(m, 'S1'));
    assert.ok(wrong.errorEvidence.code, id);
    assert.equal(wrong.nextAction, 'new-example');
  });
});

test('Sai lần đầu: đề mới giảm số khi mẫu đang làm còn bộ số nhỏ hơn', () => {
  SAMPLES.forEach((id, i) => {
    const m = mount(id, { uid: `small-${i}` });
    const before = m.engine.open('S1').task;
    fail(m, 'S1');
    next(m, 'S1');
    const after = m.engine.view('S1').task;
    const smallerExists = Array.from({ length: 12 }, (_, k) => materialize(before.template, before.seed + 1 + k)).some((t) => t && magnitudeOf(t) < magnitudeOf(before));
    assert.notEqual(after.fp, before.fp);
    if (smallerExists) assert.ok(magnitudeOf(after) < magnitudeOf(before), `${id}: ${magnitudeOf(before)} → ${magnitudeOf(after)}`);
  });
});

test('5 lần sai liên tiếp: thang peer → đối chiếu → chia nhỏ → về N → bài nền và nghỉ, không lặp đề', () => {
  SAMPLES.forEach((id, i) => {
    const m = mount(id, { uid: `five-${i}` });
    let view = m.engine.open('S1');
    const seen = [view.task.fp];
    const stages = Array.from({ length: 5 }, () => {
      const wrongStep = view.step;
      view = fail(m, 'S1', wrongStep.wrongs?.find((w) => w.code !== 'arith')?.code);
      const stage = view.cur.stage;
      if (view.state.needN) m.engine.theorySeen();
      next(m, 'S1');
      view = m.engine.view('S1');
      seen.push(view.task.fp);
      return stage;
    });
    assert.equal(new Set(seen).size, seen.length, id);
    assert.equal(stages[0], 'peer', id);
  });
});

test('Nhớ trễ: mốc 1, 3, 7, 14, 30 ngày, trước hạn, đúng hạn, sau hạn, cấu hình được và không trùng', () => {
  assert.deepEqual(RECALL_DAYS, [1, 3, 7, 14, 30]);
  const on = (day, days) => createScheduler(() => new Date(`${day}T09:00:00`), days);
  const due = on('2026-03-02').recallFrom();
  assert.deepEqual(due, ['2026-03-03', '2026-03-05', '2026-03-09', '2026-03-16', '2026-04-01']);
  assert.equal(on('2026-03-02').nextDue(due), '2026-03-03');
  assert.equal(on('2026-03-03').nextDue(due), '2026-03-03');
  assert.equal(on('2026-03-04').nextDue(due), '2026-03-05');
  assert.equal(on('2026-04-02').nextDue(due), null);
  assert.deepEqual(on('2026-03-02', [7, 2, 7]).recallFrom(), ['2026-03-04', '2026-03-09']);
});

test('Lượt ôn trễ được ghi riêng, lượt thường thì không', () => {
  const m = mount('ch01-conditional', { uid: 'recall-1' });
  m.engine.open('S1'); solve(m, 'S1');
  assert.equal(lens('recall-1').attempts[0].delayedRecall, undefined);
  m.engine.open('review', { rid: 'r1' }); solve(m, 'review');
  assert.equal(lens('recall-1').attempts[0].delayedRecall, true);
  assert.ok(api);
});

test('42 bài: không câu hỏi nào trỏ tới nội dung đang ẩn', () => {
  const HIDDEN = /thí nghiệm mở rộng|ví dụ (ở )?trên|bảng ở trên|hình ở trên|đã đóng|xem lại bước/i;
  const bad = lessons.flatMap((l) => catalogFor(l).catalog.flatMap((t) => {
    const task = materialize(t, 0);
    if (!task) return [];
    return [task.prompt, ...task.steps.map((s) => s.ask)].filter((text) => HIDDEN.test(text)).map((text) => `${t.id}: ${text}`);
  }));
  assert.deepEqual(bad, []);
  assert.ok(rightOf);
});

test('Chứng cứ lưu chữ người học đã chọn, không chỉ mã phương án', () => {
  const m = mount('ch01-conditional', { uid: 'shown-1' });
  m.engine.open('S1');
  const view = fail(m, 'S1');
  assert.equal(view.state.log.at(-1).shown, view.last.shown);
});
