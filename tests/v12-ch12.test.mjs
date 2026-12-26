/** V12.1 đợt 08: mỗi bài chương 1–2 một phép đối chiếu riêng (Phụ lục A và B), số kỳ vọng viết tay. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './adaptive-kit.mjs';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { runCase } from '../js/modules/curriculum/cases/index.js';
import { QUIZ } from '../js/modules/curriculum/cases/quiz-ch1-2.js';

const near = (got, want, at) => assert.ok(Math.abs(got - want) < 1e-9, `${at}: ${got} ≠ ${want}`);
const model = (id, change = {}) => {
  const spec = VISUAL_SPECS[id];
  return spec.model({ ...Object.fromEntries(spec.controls.map((c) => [c.key, c.value])), ...change });
};
const add = (list) => list.reduce((s, v) => s + v, 0);

const INVARIANTS = {
  'ch01-sample-space': () => [0, 0.2, 0.9].forEach((s) => {
    const m = model('ch01-sample-space', { s });
    near(add(m.leaves.map((l) => l.p)), 1, 'tổng lá');
    near(m.probability, (1 - s) * 2 / 6, 'P(N5, N6)');
  }),
  'ch01-event-algebra': () => {
    const size = (expr) => model('ch01-event-algebra', { joint: 12, expr }).size;
    assert.deepEqual([size('and'), size('or')], [12, 43]);
  },
  'ch01-counting': () => {
    assert.equal(model('ch01-counting', { n: 5, k: 2, order: 'set' }).count, 10);
    const other = VISUAL_SPECS['ch01-counting'].controls.find((c) => c.key === 'order').options.map((o) => o.value ?? o[0] ?? o).find((v) => v !== 'set');
    assert.equal(model('ch01-counting', { n: 5, k: 2, order: other }).count, 20);
  },
  'ch01-probability-model': () => {
    const [a, b] = [model('ch01-probability-model', { trials: 50 }), model('ch01-probability-model', { trials: 2000 })];
    assert.deepEqual(a.probs, b.probs);
    assert.deepEqual(model('ch01-probability-model', { trials: 50 }).freq, a.freq, 'cùng seed, cùng tần suất');
    near(add(b.freq), 1, 'tổng tần suất');
    assert.throws(() => model('ch01-probability-model', { w1: 0, w2: 0, w3: 0, w4: 0 }));
  },
  'ch01-addition': () => [0, 10, 40].forEach((joint) => assert.equal(model('ch01-addition', { a: 60, b: 50, joint }).union, 110 - joint)),
  'ch01-conditional': () => {
    const given = VISUAL_SPECS['ch01-conditional'].controls.find((c) => c.key === 'given').options.map((o) => o.value ?? o[0] ?? o);
    assert.deepEqual(given.map((g) => model('ch01-conditional', { given: g }).den).sort((x, y) => x - y).slice(0, 2), [150, 200]);
    const none = model('ch01-conditional', { given: 'link', countB: 0, joint: 0 });
    assert.ok(none.value === null || Number.isNaN(none.value), 'mẫu số 0 thì không xác định');
  },
  'ch01-independence': () => {
    near(model('ch01-independence', { good: 6, bad: 4, replace: 'no' }).afterBad, 3 / 9, 'không hoàn lại');
    near(model('ch01-independence', { good: 6, bad: 4, replace: 'yes' }).afterBad, 4 / 10, 'có hoàn lại');
  },
  'ch01-total-prob-bridge': () => [[60, 30, 0.034], [50, 30, 0.037]].forEach(([mA, mB]) => {
    const m = model('ch01-total-prob-bridge', { mA, mB, rA: 2, rB: 4, rC: 10 });
    near(add(m.mix), 1, 'tỷ trọng');
    near(add(m.joints), m.total, 'tổng đóng góp');
    near(m.total, (mA * 2 + mB * 4 + (100 - mA - mB) * 10) / 10000, 'P(lỗi)');
  }),
  'ch02-bayes': () => [[1, 90, 495], [10, 900, 450]].forEach(([prev, tp, fp]) => {
    const m = model('ch02-bayes', { prev, tpr: 90, fpr: 5 });
    assert.deepEqual([m.tp, m.fp, m.flagged], [tp, fp, tp + fp]);
    near(m.precision, tp / (tp + fp), 'precision');
  }),
  'ch02-discrete': () => {
    const at = (t) => model('ch02-discrete', { p1: 0.5, p2: 0.5, t }).cdfAt;
    near(at(1) - at(0.999), 0.5, 'bậc nhảy tại 1 bằng PMF(1)');
    near(at(1.5), at(1), 'giữa hai mốc đứng yên');
  },
  'ch02-continuous': () => {
    const m = model('ch02-continuous', { from: 30, to: 30 });
    near(m.area, 0, 'hai cận trùng');
    assert.ok(m.height > 0);
  },
  'ch02-joint': () => ['11', '00'].forEach((cell) => {
    const m = model('ch02-joint', { cell });
    m.m.forEach((row, i) => near(add(row), m.mg.x[i], 'biên hàng'));
    near(add(m.mg.y), 1, 'tổng biên cột');
  }),
  'ch02-conditional-rv': () => ['0', '1'].forEach((y) => near(add(model('ch02-conditional-rv', { y }).cond), 1, `chuẩn hóa y=${y}`))
};

test('13 bài: thao tác và bất biến riêng của từng bài (Phụ lục A)', () => {
  assert.equal(Object.keys(INVARIANTS).length, 13);
  Object.entries(INVARIANTS).forEach(([id, check]) => { try { check(); } catch (e) { e.message = `${id}: ${e.message}`; throw e; } });
});

/** Số chuẩn của Phụ lục B; phải đọc được trên tình huống đầu bài. */
export const ANCHORS = {
  '1.1': ['0,145'], '1.2': ['43', '17'], '1.3': ['56', '336'], '1.4': ['0,5', '0,48'], '1.5': ['0,17', '0,83'], '1.6': ['20', '8', '50'], '1.7': ['0,02', '0,98'],
  '1.8': ['0,034'], '2.1': ['90', '495'], '2.2': ['0,8', '0,2'], '2.3': ['0,3'], '2.4': ['0,2', '0,3'], '2.5': ['0,28', '0,52', '0,26']
};

test('13 bài: số chuẩn có trong kết quả máy tính hoặc lời giải của tình huống đầu bài', async () => {
  const { getChapterMicroLessons } = await import('../js/modules/curriculum/registry.js');
  [1, 2].flatMap((c) => getChapterMicroLessons(c)).forEach((lesson) => {
    const c = lesson.anchor;
    const out = runCase(c).out.map(([, v]) => String(v.toLocaleString?.('vi-VN', { maximumFractionDigits: 4 }) ?? v));
    const text = `${out.join(' ')} ${c.reveal} ${c.steps.map((s) => s[0]).join(' ')}`;
    ANCHORS[lesson.code].forEach((n) => assert.ok(text.includes(n), `${lesson.code}: thiếu ${n} trong ${text}`));
    assert.ok(QUIZ[lesson.code], `${lesson.code}: thiếu thí nghiệm bước E`);
    assert.equal(getMicroLesson(lesson.id).anchor, c);
  });
});

test('Checkpoint chương 1 và 2 có ít nhất một câu cho mọi mục tiêu; câu mới khớp phép tính viết lại', async () => {
  const { CHAPTER_PLANS } = await import('../js/modules/curriculum/registry.js');
  [1, 2].forEach((c) => {
    const covered = new Set(CHAPTER_PLANS[c].checkpoint.items.map((it) => it.objectiveId));
    CHAPTER_PLANS[c].lessons.forEach((l) => assert.ok(covered.has(l.objectiveId), `${l.code}: thiếu câu checkpoint cho ${l.objectiveId}`));
  });
  const item = (id) => CHAPTER_PLANS[1].checkpoint.items.find((it) => it.id === id).answer;
  near(item('cp1-q7'), 1 - 0.2 * 0.2, 'cp1-q7');
  near(item('cp1-q8'), 0.13 + 0.03 + 0.02, 'cp1-q8');
});

test('Mười bài mới: câu tính có 4–10 đối tượng để chạm, đếm ra đúng đáp số', async () => {
  const { STARTER_ITEMS, starterLadder } = await import('../js/modules/curriculum/starters.js');
  assert.equal(Object.keys(STARTER_ITEMS).length, 10);
  Object.entries(STARTER_ITEMS).forEach(([id, items]) => {
    assert.ok(items.length >= 4 && items.length <= 10, `${id}: ${items.length}`);
    assert.equal(new Set(items).size, items.length, id);
    assert.equal(starterLadder(id).steps[1].items, items);
  });
  const hit = (id, re) => STARTER_ITEMS[id].filter((t) => re.test(t)).length;
  assert.deepEqual([hit('ch01-counting', /Áo/), hit('ch01-probability-model', /: A/), hit('ch01-addition', /./), hit('ch01-total-prob-bridge', /trễ/), hit('ch02-bayes', /người ngoài/), hit('ch02-joint', /nữ, đi xe/), hit('ch02-conditional-rv', /nữ, xe buýt/), hit('ch02-conditional-rv', /xe buýt/)],
    [6, 5, 7, 3, 4, 2, 2, 5]);
});
