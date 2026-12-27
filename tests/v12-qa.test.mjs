import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_PLANS, getMicroLesson } from '../js/modules/curriculum/registry.js';
import { STARTERS, starterLadder } from '../js/modules/curriculum/starters.js';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { needOf, keySteps } from '../js/modules/student/tutor-teach.js';

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons).map((l) => getMicroLesson(l.id));
const balanced = (options, right) => {
  const longest = Math.max(...options.filter((_, i) => i !== right).map((o) => o.length));
  return options[right].length <= Math.max(1.5 * longest, longest + 10);
};

test('VS06: đáp án đúng không dài hẳn hơn phương án sai (dự đoán 42 bài, câu làm quen 39 bài)', () => {
  const predict = lessons.filter((l) => {
    const o = l.locate.predictionOptions;
    return !balanced(o.map((x) => x.label), o.findIndex((x) => x.isCorrect));
  }).map((l) => l.code);
  const starter = Object.entries(STARTERS).filter(([, row]) => !balanced(row[0].slice(2).map((x) => x[0]), 0)).map(([id]) => id);
  assert.deepEqual([predict, starter], [[], []]);
});

test('Đợt 12: 1.2 đủ 182 cặp biểu thức–t với bộ 60/30/25, tính độc lập', () => {
  const model = VISUAL_SPECS['ch01-event-algebra'].model;
  const oracle = { and: (t) => t, or: (t) => 55 - t, aonly: (t) => 30 - t, bonly: (t) => 25 - t, xor: (t) => 55 - 2 * t, nor: (t) => 5 + t, notboth: (t) => 60 - t };
  let pairs = 0;
  Object.entries(oracle).forEach(([expr, size]) => Array.from({ length: 26 }, (_, t) => {
    const r = model({ joint: t, expr, scene: 0 });
    assert.equal(r.size, size(t), `${expr} t=${t}`);
    assert.equal(Object.values(r.counts).reduce((a, b) => a + b, 0), 60);
    pairs += 1;
  }));
  assert.equal(pairs, 182);
});

test('Chương 6 và 7: điểm vào theo đặc tả; z 1,5 → 2 có bốn lựa chọn, số chỉ nằm trong lời giải của lựa chọn đúng', () => {
  assert.match(STARTERS['ch06-point-estimate'][0][0], /10 đánh giá.*1\.000/);
  const step = starterLadder('ch07-hypothesis-logic').steps[2];
  assert.equal(step.options.length, 4);
  assert.equal(step.options.filter(([, ok]) => ok).length, 1);
  assert.doesNotMatch(step.ask + step.simpler + step.options.map(([l]) => l).join(), /0,0668|0,0228|1,645/);
  assert.ok(step.options.every(([, ok, why]) => ok === /0,0668.*0,0228.*1,645/.test(why)));
});

test('Xin bấm máy: nhận √, sqrt, lũy thừa, tổ hợp, ln; câu chữ thường thì không', () => {
  const ids = (s) => keySteps(s).map((k) => k.id).join(' ');
  assert.equal(ids('sqrt(16)+2^3'), 'sqrt d1 d6 close plus d2 power d3 equals');
  assert.equal(ids('√9*2'), 'sqrt d9 close times d2 equals');
  assert.equal(ids('C(10,2)*0,9'), 'd1 d0 ncr d2 times d0 comma d9 equals');
  assert.equal(ids('ln(5)!'), 'ln d5 close factorial equals');
  ['sqrt(16)+2^3', 'c(10,2)', '10c2', '2^2*4', 'ln(2)'].forEach((s) => assert.equal(needOf(s), 'keys', s));
  ['cap 2', 'bai 1.2', 'p(a) la gi', '3 ban'].forEach((s) => assert.notEqual(needOf(s), 'keys', s));
});

test('CH00 / hỏi chung: câu ngoài bảng email của bài 1.6 không bị trả lời bằng bảng đó', async () => {
  const { diagnoseLearnerRationale } = await import('../js/modules/student/tutor.js');
  assert.equal(diagnoseLearnerRationale({ rationaleText: 'xác suất khác thống kê ở đâu' }).kind, 'clarify');
  const source = (await import('node:fs')).readFileSync(new URL('../js/modules/curriculum/ask-ai.js', import.meta.url), 'utf8');
  assert.match(source, /d\.kind !== 'clarify'/);
});

test('04C: Hỏi AI ở bài nền đọc đúng hình đang vẽ và không chọn hộ câu tự làm', async () => {
  const { foundationReply } = await import('../js/modules/curriculum/ask-ai.js');
  const { FOUNDATION } = await import('../js/modules/curriculum/foundation.js');
  assert.equal(FOUNDATION.length, 10);
  FOUNDATION.forEach((f) => {
    const reply = foundationReply({ goal: f.goal, read: () => 'HÌNH' }, 'đáp án là câu nào');
    assert.match(reply, /không chọn hộ/);
    assert.ok(reply.includes(f.goal) && reply.includes('HÌNH'));
    f.check.options.filter((o) => o.ok).forEach((o) => assert.ok(!reply.includes(o.text), f.id));
  });
});

test('04C: 42 ID khớp danh sách nghiệm thu, đúng số bài mỗi chương', async () => {
  const { MICRO_LESSONS_BY_ID } = await import('../js/modules/curriculum/registry.js');
  const want = 'sample-space event-algebra counting probability-model addition conditional independence total-prob-bridge|bayes discrete continuous joint conditional-rv|expectation variance linear-transform correlation|binomial hypergeometric normal select-model|sampling descriptive clt difference chi-square|point-estimate mean-ci proportion-ci difference-ci sample-size|hypothesis-logic one-mean two-means one-proportion ab|scatter ols diagnostics transform coefficient-inference intervals'
    .split('|').flatMap((c, i) => c.split(' ').map((s) => `ch0${i + 1}-${s}`));
  assert.equal(want.length, 42);
  assert.deepEqual(Object.keys(MICRO_LESSONS_BY_ID).sort(), [...want].sort());
});

test('04C B04-03: "Vào Chương 1" mở 1.1 L dù đang dở 1.6 S', async () => {
  const { nextMoves } = await import('../js/modules/student/progress.js');
  const { getMicroLesson, getChapterMicroLessons } = await import('../js/modules/curriculum/registry.js');
  const at = '2026-12-27T00:00:00Z';
  const progress = { unlockedChapter: 1, completedChapters: [], completedExercises: [], lens: { lastLocation: { 1: { lessonId: 'ch01-conditional', step: 'S', updatedAt: at } } } };
  const moves = nextMoves(progress, { find: getMicroLesson, chapters: [{ id: 1, title: 'x' }], reviewHref: () => '', firstOf: (id) => getChapterMicroLessons(id)[0] });
  const all = JSON.stringify(moves);
  assert.match(all, /#curriculum\/1\/lens\/ch01-sample-space\/L/);
  assert.match(all, /ch01-conditional\/S/);
});

test('04C: ma trận đủ 42 ID, không trùng khóa, hàng nào cũng có thực tế và bằng chứng', async () => {
  const text = (await import('node:fs')).readFileSync(new URL('../docs/qa/V12_1_MA_TRAN_04C.csv', import.meta.url), 'utf8');
  const cells = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1]).slice(0, 10);
  const rows = text.trim().split(/\r?\n/).slice(1).map(cells);
  const keys = rows.map((r) => `${r[0]}|${r[1]}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(rows.filter((r) => r[1] === '04C-SWEEP').length, 42);
  rows.forEach((r) => {
    assert.match(r[7], /^(PASS|PARTIAL|FAIL|NOT_RUN|BLOCKED)$/, r[0]);
    assert.ok(r[6] && r[8], r[0]);
  });
});
