import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { cardFor } = await import('../js/modules/curriculum/ask-ai.js');
const cards = JSON.parse(readFileSync(new URL('../db.json', import.meta.url))).flashcards;

test('thẻ ôn trả lời câu hỏi khái niệm, bỏ qua câu quá chung hoặc không phải khái niệm', () => {
  assert.equal(cardFor('Biến cố xung khắc là gì?', cards, 1).id, 'fc-1-1');
  assert.equal(cardFor('Xác suất là gì?', cards, 1), null);
  assert.equal(cardFor('Sao nhiều hơn mà lại ít đi?', cards, 1), null);
  assert.equal(cardFor('Con mèo là gì?', cards, 1), null);
});

const { variantCheck } = await import('../js/modules/curriculum/ask-check.js');
const { MICRO_LESSONS_BY_ID } = await import('../js/modules/curriculum/registry.js');

test('42 bài đều có câu tự kiểm tiếp theo: đủ phương án khác nhau, đổi qua từng lượt, đúng một đáp án', () => {
  for (const lesson of Object.values(MICRO_LESSONS_BY_ID)) {
    const first = variantCheck(lesson, 1);
    assert.ok(first, lesson.code);
    for (const round of [1, 2, 3]) {
      const q = variantCheck(lesson, round);
      assert.ok(q.options.length >= 2, lesson.code);
      assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, `${lesson.code}: phương án trùng`);
      assert.equal(q.options.filter((o) => o.id === 0).length, 1, lesson.code);
      assert.doesNotMatch(q.text, /undefined|NaN/, lesson.code);
    }
    assert.notEqual(variantCheck(lesson, 2).text, first.text, lesson.code);
  }
});

test('1.2: đáp án câu đổi dữ kiện đúng bằng cách đếm độc lập', () => {
  for (const round of [1, 2, 3, 4, 5]) {
    const q = variantCheck(MICRO_LESSONS_BY_ID['ch01-event-algebra'], round);
    const j = Number(q.text.match(/thành (\d+)/)[1]);
    const union = Array.from({ length: 60 }, (_, i) => i < 30 || i < j || (i >= 30 && i < 55 - j)).filter(Boolean).length;
    assert.equal(q.options.find((o) => o.id === 0).text, String(union));
  }
});
