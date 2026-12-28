import test from 'node:test';
import assert from 'node:assert/strict';
import { mount, solve, fail, next, lessons } from './adaptive-kit.mjs';

test('04C: 42 bài × S1/S2/S3 × 5 lần sai = 630 lượt chuyển, mỗi lần có đề mới giải được', () => {
  let moves = 0;
  const bad = [];
  assert.equal(lessons.length, 42);
  lessons.forEach((lesson) => ['S1', 'S2', 'S3'].forEach((slot) => {
    const m = mount(lesson.id, { uid: `c04-${lesson.id}-${slot}` });
    let view = m.engine.open(slot);
    const seen = [view.task?.fp];
    for (let k = 1; k <= 5; k += 1) {
      const at = `${lesson.id} ${slot} lần ${k}`;
      if (!view.task) { bad.push(`${at}: không có đề`); return; }
      const step = view.step;
      view = fail(m, slot, step.wrongs?.find((w) => w.code !== 'arith')?.code);
      if (view.cur.status === 'open' && !view.state.log.some((l) => l.attemptId === view.cur.id)) bad.push(`${at}: không ghi lượt sai`);
      if (view.state.needN) m.engine.theorySeen();
      next(m, slot);
      view = m.engine.view(slot);
      if (!view.task) { bad.push(`${at}: cạn đề`); return; }
      if (seen.includes(view.task.fp)) bad.push(`${at}: lặp đề`);
      seen.push(view.task.fp);
      moves += 1;
    }
    // Sau chuỗi hỗ trợ vẫn tự làm xong được đề đang mở.
    if (solve(m, slot).cur.status === 'open') bad.push(`${lesson.id} ${slot}: không giải xong đề cuối`);
  }));
  assert.deepEqual(bad.slice(0, 15), []);
  assert.equal(moves, 630);
});
