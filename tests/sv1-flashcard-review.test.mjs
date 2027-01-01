// Đợt 06C: đồng hồ giả cho bốn mức, lọc giao điều kiện, phiên tối đa 10, Error DNA, lưu lịch riêng.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RATINGS, schedule, isDue, errorMatch, filterCards, pickSession, readSchedule, writeSchedule, REVIEW_KEY } from '../js/modules/student/flashcard-review.js';

const NOW = Date.parse('2027-01-01T08:00:00.000Z');
const card = (id, chapterId = 1) => ({ id, chapterId });
const ids = (n) => Array.from({ length: n }, (_, i) => card(`c${i}`));
const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const none = { known: new Set(), entries: {}, records: [], lessonOf: (x) => x, now: NOW };

test('bốn mức: chưa đến hạn trước 1 ms, đến hạn đúng giờ và sau đó', () => {
  const waits = { again: 600000, hard: 86400000, good: 3 * 86400000, easy: 7 * 86400000 };
  assert.deepEqual(RATINGS.map((r) => r.id), Object.keys(waits));
  Object.entries(waits).forEach(([level, wait]) => {
    const entry = schedule(NOW, level);
    assert.equal(Date.parse(entry.dueAt) - NOW, wait);
    assert.equal(entry.reviewedAt, new Date(NOW).toISOString());
    assert.deepEqual([-1, 0, 1].map((d) => isDue(entry, NOW + wait + d)), [false, true, true]);
  });
  assert.equal(isDue(undefined, NOW), false);
  assert.deepEqual(RATINGS.filter((r) => r.known).map((r) => r.id), ['good', 'easy']);
});

test('phiên: 0, 1, 5, 8, 10 thẻ lấy đúng số; nhiều hơn thì cắt còn 10, không lặp', () => {
  [0, 1, 5, 8, 10].forEach((n) => assert.equal(pickSession(ids(n), none).length, n));
  const picked = pickSession(ids(14), { ...none, shuffle: true });
  assert.equal(picked.length, 10);
  assert.equal(new Set(picked).size, 10);
});

test('ưu tiên quá hạn (lâu nhất trước), rồi chưa học, rồi thẻ khác', () => {
  const entries = { c3: schedule(NOW - 2 * 86400000, 'hard'), c4: schedule(NOW - 9 * 86400000, 'hard'), c0: schedule(NOW, 'easy') };
  const picked = pickSession(ids(6), { known: new Set(['c1', 'c0']), entries, now: NOW });
  assert.deepEqual(picked, ['c4', 'c3', 'c2', 'c5', 'c0', 'c1']);
});

test('xáo trộn chỉ trong nhóm ưu tiên', () => {
  const entries = { c5: schedule(NOW - 86400000 * 2, 'hard') };
  const picked = pickSession(ids(6), { known: new Set(), entries, now: NOW, shuffle: true });
  assert.equal(picked[0], 'c5');
  assert.deepEqual([...picked].sort(), ['c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
});

test('lọc là giao của chương, bài và chế độ', () => {
  const meta = { a: ['L1', []], b: ['L1', []], c: ['L2', []], d: ['L1', []] };
  const cards = [card('a'), card('b'), card('c'), card('d', 2)];
  const data = { ...none, meta, known: new Set(['a']), entries: { b: schedule(NOW - 86400000 * 5, 'good'), c: schedule(NOW, 'good') } };
  const run = (f) => filterCards(cards, { chapterId: 1, ...f }, data).map((c) => c.id);
  assert.deepEqual(run({}), ['a', 'b', 'c']);
  assert.deepEqual(run({ lessonId: 'L1' }), ['a', 'b']);
  assert.deepEqual(run({ lessonId: 'L1', mode: 'unknown' }), ['b']);
  assert.deepEqual(run({ mode: 'due' }), ['b']);
  assert.deepEqual(run({ mode: 'error' }), []);
});

test('Error DNA: cần mã bài; mã ngộ nhận khớp thì ghi là khớp mã, không thì chỉ khớp bài', () => {
  const meta = ['L1', ['union-double-count']];
  const of = (x) => x;
  assert.equal(errorMatch([], meta, of), '');
  assert.equal(errorMatch([{ lessonId: 'L1', misconceptionId: 'union-double-count' }], meta, of), 'code');
  assert.equal(errorMatch([{ lessonId: 'L1', misconceptionId: 'khac' }], meta, of), 'lesson');
  assert.equal(errorMatch([{ lessonId: 'L2', misconceptionId: 'union-double-count' }], meta, of), '');
  assert.equal(errorMatch([{ misconceptionId: 'union-double-count', chapterId: 1 }], meta, of), '');
});

test('lịch lưu theo từng người và từng thẻ; lỗi quota trả false và giữ dữ liệu cũ', () => {
  const store = memory();
  assert.ok(writeSchedule('A', 'c1', schedule(NOW, 'good'), store));
  assert.ok(writeSchedule('B', 'c1', schedule(NOW, 'again'), store));
  assert.ok(writeSchedule('A', 'c2', schedule(NOW, 'easy'), store));
  assert.deepEqual(Object.keys(readSchedule('A', store)), ['c1', 'c2']);
  assert.equal(readSchedule('A', store).c1.level, 'good');
  assert.equal(readSchedule('B', store).c1.level, 'again');
  assert.ok(writeSchedule('A', 'c2', undefined, store));
  assert.deepEqual(Object.keys(readSchedule('A', store)), ['c1']);
  const full = { getItem: store.getItem, setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(writeSchedule('A', 'c9', schedule(NOW, 'good'), full), false);
  assert.deepEqual(Object.keys(readSchedule('A', store)), ['c1']);
  store.setItem(REVIEW_KEY, '{hỏng');
  assert.deepEqual(readSchedule('A', store), {});
});
