import test from 'node:test';
import assert from 'node:assert/strict';
import { orderLeaves, treeHtml, E_CARDS, PATHS, eventSum, VARIANTS, groupsOf, storyOf, diagnose, helpFor } from '../js/modules/curriculum/lesson11.js';
import { QUIZ, signsOf, fits } from '../js/modules/curriculum/cases/quiz-ch1-2.js';
import { runCase, defaults, CASES } from '../js/modules/curriculum/cases/index.js';

/* Kỳ vọng lấy từ bảng H3 của 04H, không tính lại bằng hàm đang kiểm. */
test('bốn lá và tổng hủy khớp bảng H3', () => {
  [[70, [70, 630, 75, 225], 145], [90, [90, 810, 25, 75], 115], [50, [50, 450, 125, 375], 175], [80, [80, 720, 50, 150], 130]].forEach(([w, leaves, cancelled]) => {
    const got = orderLeaves(w);
    assert.deepEqual(got, leaves);
    assert.equal(got[0] + got[2], cancelled);
    assert.equal(got.reduce((s, x) => s + x, 0), 1000);
  });
  assert.deepEqual(orderLeaves(100), [100, 900, 0, 0]);
});

test('cây L chỉ có tên nhóm, không có số hủy hay công thức', () => {
  assert.ok(!treeHtml([]).includes('· hủy'));
  const open = treeHtml(['pre', 'cod']);
  ['Trả trước · hủy', 'Trả trước · không hủy', 'Trả khi nhận · hủy', 'Trả khi nhận · không hủy', 'Không gian mẫu'].forEach((t) => assert.ok(open.includes(t), t));
  assert.ok(!/\b(70|630|75|225|145)\b|10%|25%/.test(open));
});

test('ba thẻ E: một đáp án, đủ dữ kiện phản hồi riêng', () => {
  assert.equal(E_CARDS.length, 3);
  E_CARDS.forEach((card) => {
    const replies = card.options.map(([, reply]) => reply);
    assert.equal(new Set(replies).size, replies.length, card.id);
    assert.ok(card.right >= 0 && card.right < card.options.length);
  });
  const rate = E_CARDS.find((c) => c.id === 'rate');
  assert.deepEqual(rate.options.map(([l]) => l), ['14,5%', '17,5%', '35%', '50%']);
});

test('câu dự đoán 90%: đáp án khớp mô hình là tổng hủy giảm', () => {
  const base = runCase(CASES['1.1']).out;
  const tested = runCase(CASES['1.1'], { ...defaults(CASES['1.1']), ...QUIZ['1.1'].test }).out;
  const truth = signsOf(base, tested);
  assert.deepEqual(QUIZ['1.1'].options.map(([, signs]) => fits(signs, truth)), [true, false, false]);
});

test('đường đi và biến cố', () => {
  assert.deepEqual(PATHS.map(([, , count]) => count), orderLeaves());
  assert.equal(eventSum([0, 2]), 145);
  assert.equal(eventSum([0, 1, 2, 3]), 1000);
});

test('S: bốn nhóm, chẩn đoán theo lỗi, không nhận ô trống', () => {
  const [first] = VARIANTS;
  assert.deepEqual(groupsOf(first), [12, 108, 20, 60]);
  assert.equal(diagnose(first, ['12', '108', '20', '60']), '');
  assert.equal(diagnose(first, ['12', '', '20', '60']), null);
  assert.equal(diagnose(first, ['12', '-1', '20', '60']), null);
  assert.match(diagnose(first, ['12', '120', '20', '80']), /cả kênh/);
  assert.match(diagnose(first, ['12', '100', '20', '60']), /chat.*120/);
  assert.match(diagnose(first, ['12', '108', '20', '50']), /email.*80/);
  assert.match(diagnose(first, ['108', '12', '20', '60']), /nhầm chỗ/);
  VARIANTS.forEach((v) => {
    assert.equal(groupsOf(v).reduce((s, x) => s + x, 0), v[2] + v[5]);
    assert.ok(storyOf(v).includes(String(v[3])) && storyOf(v).includes(String(v[6])));
  });
});

test('gợi ý tăng dần, chỉ giải đề đang làm ở mức cuối', () => {
  const [first] = VARIANTS;
  const levels = [1, 2, 3, 4, 5, 9].map((n) => helpFor(n, first));
  assert.equal(new Set(levels).size, 5);
  levels.slice(0, 4).forEach((text) => assert.ok(!text.includes('108')));
  assert.ok(levels[4].includes('108'));
});
