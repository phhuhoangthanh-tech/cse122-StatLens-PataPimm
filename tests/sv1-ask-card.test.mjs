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
