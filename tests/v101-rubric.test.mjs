import test from 'node:test';
import assert from 'node:assert/strict';
import { S_RUBRIC, withRubric, rubricOf, pendingRepair, repairTarget } from '../js/modules/curriculum/s-rubric.js';
import REPAIR from '../js/modules/curriculum/n-guides.js';
import { CONSTRUCTED_TASKS } from '../js/modules/curriculum/constructed-tasks.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { lessonExamples } from '../js/modules/curriculum/n-stage.js';

const lessons = Object.keys(CONSTRUCTED_TASKS).map(getMicroLesson);

test('42 bài: S2 và S3 đều có câu C, T hợp lệ', () => {
  assert.equal(lessons.length, 42);
  assert.deepEqual(Object.keys(S_RUBRIC).sort(), lessons.map((l) => l.code).sort());
  const labels = lessons.flatMap((l) => ['s2', 's3'].flatMap((slot) => {
    const item = withRubric(l.code, l.solve[slot === 's2' ? 'transferQuestion' : 'freshVariant'], slot);
    const [c, t] = item.fields.slice(-2);
    assert.deepEqual([c.dim, t.dim], ['C', 'T'], l.code);
    [c, t].forEach((f) => {
      assert.equal(new Set(f.options).size, 3, `${l.code} ${slot}`);
      assert.ok(f.options.includes(f.answer), `${l.code} ${slot}`);
    });
    return [c.label, t.label];
  }));
  assert.equal(new Set(labels).size, 168, 'không lặp câu hỏi giữa các bài');
});

test('đáp án đúng không dồn vào một vị trí', () => {
  const at = lessons.flatMap((l) => withRubric(l.code, l.solve.transferQuestion, 's2').fields.slice(-2).map((f) => f.options.indexOf(f.answer)));
  [0, 1, 2].forEach((i) => assert.ok(at.filter((x) => x === i).length > 15, `vị trí ${i}`));
});

test('mỗi loại lỗi K/C/T của từng bài trỏ tới bước có thật', () => {
  lessons.forEach((l) => {
    assert.ok([1, 2].includes(REPAIR[l.code].r[0]), `${l.code}: bài cùng làm sửa lỗi về ví dụ mẫu cùng dạng`);
    const examples = lessonExamples(l);
    ['K', 'C', 'T'].forEach((dim) => {
      const t = repairTarget(l.code, dim);
      assert.ok(examples[t.example]?.steps[t.step], `${l.code} ${dim} -> ${t.example}/${t.step}`);
      assert.equal(t.example, 0, `${l.code} ${dim}: sửa lỗi phải về case mở đầu cùng dữ kiện với S1`);
    });
  });
});

test('rubric tách loại lỗi; lỗi mở được đóng bởi lượt đúng mới hơn', () => {
  const r = rubricOf([{ field: {}, ok: true }, { field: { options: [], dim: 'C' }, ok: false }, { field: { options: [] }, ok: true }]);
  assert.deepEqual(r, { K: true, C: false, T: true });
  const wrong = { lessonId: 'ch01-conditional', rubric: r };
  assert.equal(pendingRepair('1.6', 'ch01-conditional', [wrong]).dim, 'C');
  assert.equal(pendingRepair('1.6', 'ch01-conditional', [{ lessonId: 'ch01-conditional', rubric: { K: true, C: true, T: true } }, wrong]), null);
  assert.equal(pendingRepair('1.6', 'ch01-conditional', []), null);
});

test('mỗi bài có chứng minh và ứng dụng riêng, không lặp', async () => {
  const { default: DEEP } = await import('../js/modules/curriculum/n-deep.js');
  assert.deepEqual(Object.keys(DEEP).sort(), lessons.map((l) => l.code).sort());
  [0, 1, 2].forEach((i) => assert.equal(new Set(Object.values(DEEP).map((v) => v[i])).size, 42));
});
