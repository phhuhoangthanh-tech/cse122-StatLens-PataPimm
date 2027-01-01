// Đợt 06B: 5–10 thẻ mỗi chương, đủ 42 bài, không trùng/mồ côi, hồ sơ cũ vẫn giữ tiến độ.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { officialCards, CARD_META, CARD_TEXT, RETIRED_CARDS } from '../js/modules/student/flashcard-bank.js';
import { getChapterMicroLessons, MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
const cards = officialCards(db.flashcards);
const chapters = [1, 2, 3, 4, 5, 6, 7, 8];
const lessons = chapters.flatMap((c) => getChapterMicroLessons(c).map((l) => l.id));
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('mỗi chương 5–10 thẻ, ID không trùng, đủ trường', () => {
  assert.deepEqual(chapters.map((c) => cards.filter((x) => x.chapterId === c).length), [10, 10, 9, 10, 10, 9, 10, 10]);
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  assert.equal(new Set(db.flashcards.map((c) => c.id)).size, db.flashcards.length);
  cards.forEach((c) => {
    ['front', 'back', 'hint', 'topic'].forEach((k) => assert.ok(c[k]?.trim(), `${c.id} thiếu ${k}`));
    assert.ok(c.front.split(/\s+/).length < 45, `${c.id} mặt trước quá dài`);
  });
});

test('42/42 bài có thẻ chính, ánh xạ không mồ côi và đúng chương', () => {
  assert.equal(lessons.length, 42);
  assert.deepEqual(lessons.filter((id) => !cards.some((c) => CARD_META[c.id][0] === id)), []);
  assert.deepEqual(cards.filter((c) => MICRO_LESSONS_BY_ID[CARD_META[c.id]?.[0]]?.chapterId !== c.chapterId).map((c) => c.id), []);
  assert.deepEqual(Object.keys(CARD_META).filter((id) => !cards.some((c) => c.id === id)), []);
});

test('không có hai thẻ trùng hoặc gần trùng mặt trước', () => {
  const words = cards.map((c) => [c.id, new Set(norm(c.front).split(' '))]);
  const near = words.flatMap(([a, x], i) => words.slice(i + 1)
    .filter(([, y]) => [...x].filter((w) => y.has(w)).length / new Set([...x, ...y]).size > 0.75)
    .map(([b]) => `${a}~${b}`));
  assert.deepEqual(near, []);
});

test('thẻ cũ giữ ID và chương; thẻ thôi dùng vẫn còn trong dữ liệu; fc-1-6 không đổi', () => {
  const old = chapters.flatMap((c) => Array.from({ length: 8 }, (_, i) => `fc-${c}-${i + 1}`));
  old.forEach((id) => assert.equal(db.flashcards.find((c) => c.id === id)?.chapterId, Number(id.split('-')[1]), id));
  assert.deepEqual(Object.keys(RETIRED_CARDS), ['fc-1-4']);
  assert.ok(!cards.some((c) => c.id === 'fc-1-4'));
  assert.ok(!CARD_TEXT['fc-1-6']);
});

test('db.json khớp ngân hàng; hồ sơ cũ được phủ theo ID, chạy hai lần không nhân đôi', () => {
  assert.deepEqual(officialCards(db.flashcards), db.flashcards.filter((c) => !RETIRED_CARDS[c.id]));
  const cached = db.flashcards.filter((c) => /-[1-8]$/.test(c.id)).map((c) => ({ ...c, front: 'bản cũ', back: 'bản cũ' }))
    .map((c) => (CARD_TEXT[c.id] ? c : db.flashcards.find((x) => x.id === c.id)));
  const once = officialCards(cached);
  assert.deepEqual(once, cards);
  assert.deepEqual(officialCards(once), once);
});
