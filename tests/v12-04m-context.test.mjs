/** Đề mở riêng phải hiểu được: không chữ cái trần, không dựa câu trước; ba ca ưu tiên 1.1, 1.2, 1.6. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { coinDie } from '../js/modules/curriculum/e-lab.js';
import { SELF_SPECS } from '../js/modules/curriculum/self-specs.js';

test('đề bước E, thử thách và ca tìm lỗi không dùng chữ cái trần, không nhờ câu trước', () => {
  const bare = /(^|[\s(“])(a|b|j|m|u|v|w|k|r|p) (=|bạn|người|khách|đơn|ô|thư)|[\s]([pjwm])%/;
  Object.entries(E_SPECS).forEach(([code, sp]) => {
    const goal = typeof sp.goal?.ask === 'function' ? sp.goal.ask(1) : sp.goal?.ask || '';
    assert.doesNotMatch(sp.q, bare, code);
    assert.doesNotMatch(goal, bare, code);
  });
  Object.entries(SELF_SPECS).forEach(([code, s]) => s.errors.forEach((e) => assert.doesNotMatch(e.problem, /dữ liệu .{0,30}(ở )?trên|như trên|câu trước/i, code)));
});

test('1.6: 1.281 tổ hợp thư ngoài cờ, tỷ lệ rác trong nhóm có cờ không đổi', () => {
  let count = 0;
  for (let u = 0; u <= 100; u += 5) for (let v = 0; v <= 300; v += 5) {
    const r = E_SPECS['1.6'].calc({ u, v });
    assert.equal(r.y, 45 / 50);
    assert.equal(r.rows[1][1], 45 / (45 + u));
    assert.equal(r.rows[2][1], 50 + u + v);
    assert.equal(r.rows[3][1], (45 + u) / (50 + u + v));
    count += 1;
  }
  assert.equal(count, 1281);
});

test('1.1: mốc 70/84/90% và ngưỡng 120 với bước 1 và 5; xu – xúc xắc đồng khả năng chỉ khi q = 0,25', () => {
  const y = (x) => E_SPECS['1.1'].calc({ x, a: 10, b: 25 }).y;
  assert.deepEqual([y(70), y(84), y(90)], [145, 124, 115]);
  const first = (step) => Array.from({ length: 101 }, (_, x) => x).filter((x) => x % step === 0 && y(x) <= 120)[0];
  assert.deepEqual([first(1), first(5)], [87, 90]);
  [0, 0.25, 0.5, 0.75, 1].forEach((q) => assert.equal(new Set(coinDie(q).map(([, w]) => w.toFixed(9))).size === 1, q === 0.25, String(q)));
});

test('1.2: hợp theo phần giao 10, 12, 20', () => {
  assert.deepEqual([10, 12, 20].map((j) => E_SPECS['1.2'].calc({ j }).y), [45, 43, 35]);
});
