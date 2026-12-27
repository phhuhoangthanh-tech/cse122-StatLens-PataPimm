import test from 'node:test';
import assert from 'node:assert/strict';
import { LADDERS, LESSON_LADDERS, gradeStep } from '../js/modules/curriculum/warmups.js';
import { QUIZ } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { drawTask } from '../js/modules/visual-lens/lab.js';
import { EVENT_SCENES } from '../js/modules/visual-lens/ch01.js';

const right = (s) => (s.answer !== undefined ? s.answer : s.options.findIndex((o) => o[1]));
const spec = VISUAL_SPECS['ch01-event-algebra'];

test('1.2: thang làm quen và thang sửa lỗi có đúng một đáp án mỗi bước', () => {
  assert.deepEqual(LESSON_LADDERS['ch01-event-algebra'], { L: ['club'] });
  [...LADDERS.club.steps, ...LADDERS.club.steps.flatMap((s) => s.fallback || []), ...LADDERS.friends.steps].forEach((s) => {
    assert.equal(gradeStep(s, right(s)), true, s.ask);
    if (s.options) assert.equal(s.options.filter((o) => o[1]).length, 1, s.ask);
  });
});

test('1.2: lời giải theo đúng trạng thái 12 → 20 → 0 → 25', () => {
  const say = (j) => QUIZ['1.2'].say({ a: 30, b: 25, j });
  assert.match(say(12), /= 43/); assert.match(say(20), /= 35/);
  assert.match(say(0), /cộng 30 và 25 được 55/); assert.match(say(25), /= 30.*chỉ B/);
});

test('1.2: miền phần chung theo bối cảnh, 80 máy 45 và 28 nhận t = 28', () => {
  const bounds = spec.controls.find((c) => c.key === 'joint').bounds;
  EVENT_SCENES.forEach((s, scene) => assert.deepEqual(bounds({ scene }), [Math.max(0, s.a + s.b - s.N), Math.min(s.a, s.b)]));
  assert.equal(spec.model({ joint: 28, expr: 'and', scene: 1 }).size, 28);
  assert.throws(() => spec.model({ joint: 29, expr: 'and', scene: 1 }));
  let n = 0; const rng = () => ((n = (n * 997 + 101) % 10007) / 10007);
  Array.from({ length: 200 }, () => drawTask(spec, rng)).forEach((p) => { const [lo, hi] = bounds(p); assert.ok(p.joint >= lo && p.joint <= hi); });
});

test('thang trợ giúp mà bảng tự học gọi tới đều tồn tại', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../js/modules/adaptive/panel.js', import.meta.url), 'utf8');
  const line = src.match(/const help = [\s\S]*?;\r?\n/)[0];
  const keys = [...line.matchAll(/\? '(\w+)'|: '(\w+)'/g)].map((m) => m[1] || m[2]);
  assert.ok(keys.length >= 3);
  keys.forEach((key) => assert.ok(LADDERS[key], key));
});
