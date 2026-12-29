/** 04F: khối đào sâu đủ 42 bài; số của bài 1.3 và các đáp án số được tính lại độc lập bằng liệt kê. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { DEPTH, depthOptions, depthHtml } from '../js/modules/curriculum/depth.js';
import { perm, comb, partitions, shares, bars, labPlan, clock, PRESETS, QUESTIONS, countingDepthHtml } from '../js/modules/curriculum/counting-depth.js';

const tuples = (items, k) => (k === 0 ? [[]] : tuples(items, k - 1).flatMap((t) => items.filter((x) => !t.includes(x)).map((x) => [...t, x])));
const lessons = Object.values(MICRO_LESSONS_BY_ID);

test('mỗi bài trong 42 bài có đúng một mục đào sâu, ba phương án khác nhau và lời giải thích', () => {
  assert.equal(lessons.length, 42);
  assert.deepEqual(lessons.map((l) => l.code).sort(), Object.keys(DEPTH).sort());
  lessons.forEach(({ code }) => {
    const [situation, question, ...rest] = DEPTH[code];
    const options = rest.slice(0, 3);
    assert.ok(situation.length > 40 && question.length > 10 && rest[3].length > 30, code);
    assert.equal(new Set(options.map((o) => o[0])).size, 3, code);
    options.forEach(([, why]) => assert.ok(why.length > 15, code));
    assert.deepEqual(new Set(depthOptions(code)), new Set(options), code);
    assert.doesNotMatch(depthHtml(code), new RegExp(options[0][1].slice(0, 25).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${code} lộ lời giải trước khi chọn`);
  });
  const positions = lessons.map(({ code }) => depthOptions(code).indexOf(DEPTH[code][2]));
  [0, 1, 2].forEach((at) => assert.ok(positions.filter((p) => p === at).length >= 5, `vị trí ${at}`));
});

test('1.3: 336 phân công gộp thành 56 nhóm, mỗi nhóm đúng 6 lần', () => {
  const rows = tuples([1, 2, 3, 4, 5, 6, 7, 8], 3);
  const groups = rows.reduce((m, r) => m.set([...r].sort().join(), (m.get([...r].sort().join()) || 0) + 1), new Map());
  assert.equal(rows.length, 336);
  assert.equal(groups.size, 56);
  assert.ok([...groups.values()].every((v) => v === 6));
  assert.equal(perm(8, 3), 336);
  assert.equal(comb(8, 3), 56);
  assert.equal(rows.filter((r) => r[0] <= 2).length, 84);
});

test('1.3: biên của A và C', () => {
  assert.deepEqual([perm(5, 0), comb(5, 0), perm(5, 5), comb(5, 5), perm(3, 4), comb(3, 4), comb(1, 1), comb(30, 15)], [1, 1, 120, 1, 0, 0, 1, 155117520]);
});

test('1.3: mã số, câu tự gõ, sao và vạch, phân hoạch', () => {
  const codes = Array.from({ length: 10000 }, (_, i) => String(i).padStart(4, '0'));
  const distinct = (c) => new Set(c).size === 4;
  assert.equal(codes.filter(distinct).length, 5040);
  assert.equal(QUESTIONS.codeLead[1], codes.filter((c) => c[0] !== '0').length);
  assert.equal(QUESTIONS.codeBoth[1], codes.filter((c) => c[0] !== '0' && distinct(c)).length);
  assert.equal(QUESTIONS.pair[1], tuples([1, 2, 3, 4, 5], 2).length);
  assert.equal(QUESTIONS.team[1], tuples([1, 2, 3, 4, 5], 2).filter(([a, b]) => a < b).length);
  assert.equal(shares(4).length, 15);
  assert.equal(shares(4, 1).length, 3);
  assert.equal(bars([2, 1, 1]), '★★|★|★');
  assert.equal(partitions(8, [3, 3, 2]), 560);
  assert.equal(partitions(8, [8, 0, 0]), 1);
  [[3, 3, 3], [-1, 7, 2], [2.5, 3.5, 2]].forEach((sizes) => assert.equal(partitions(8, sizes), null));
});

test('1.3: phòng thử cấu hình AI', () => {
  assert.deepEqual(PRESETS.map((c) => labPlan(c, 20, 24).runs), [108, 180, 625, 10000]);
  assert.deepEqual(PRESETS.map((c) => clock(labPlan(c, 20, 24).total)), ['36 giờ', '60 giờ', '208 giờ 20 phút', '3.333 giờ 20 phút']);
  assert.equal(labPlan([3, 3, 4, 2], 20, 24).fits, true);
  assert.equal(labPlan([3, 3, 4, 3], 20, 24).fits, false);
  [[0, 1, 1, 1], [-2, 1, 1, 1], [1.5, 1, 1, 1], [NaN, 1, 1, 1], [101, 1, 1, 1]].forEach((c) => assert.ok(labPlan(c, 20, 24).error));
  assert.ok(labPlan([1, 1, 1, 1], 0, 24).error);
  assert.ok(labPlan([1, 1, 1, 1], 20, -1).error);
});

test('1.3: đáp số câu tự gõ không nằm sẵn cạnh đề', () => {
  const html = countingDepthHtml();
  assert.doesNotMatch(html, /9\.000|4\.536|5 × 4 = 20|20 \/ 2! = 10/);
});

test('đáp án số của khối đào sâu', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.006, `${a} ≠ ${b}`);
  assert.equal(3 * 4 * comb(6, 2), 180);
  near(0.0095 / (0.0095 + 0.0495), 0.16);
  near(0.9 ** 20, 0.12);
  near(comb(45, 10) / comb(50, 10), 0.31);
  assert.equal(0.9 * 2 + 0.1 * 30, 4.8);
  near(Math.sqrt(144 / 144 + 256 / 256), 1.41);
  assert.equal(Math.ceil((1.96 ** 2 * 0.25) / 0.02 ** 2 - 1e-9), 2401);
  near((0.87 - 0.9) / Math.sqrt((0.9 * 0.1) / 400), -2);
  near(Math.exp(0.5), 1.65);
});
