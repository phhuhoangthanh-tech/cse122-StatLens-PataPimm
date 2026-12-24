import test from 'node:test';
import assert from 'node:assert/strict';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { CONSTRUCTED_TASKS } from '../js/modules/curriculum/constructed-tasks.js';
import { withRubric, repairTarget, diagnoses } from '../js/modules/curriculum/s-rubric.js';
import { S_FIGURES } from '../js/modules/curriculum/s-figures.js';
import { DRILLS } from '../js/modules/curriculum/drills.js';
import { lessonExamples } from '../js/modules/curriculum/n-stage.js';
import { runCase } from '../js/modules/curriculum/cases/index.js';
import { drawFigure } from '../js/modules/visual-lens/examples.js';
import { answerForLesson, evaluateMentorRequest } from '../js/modules/student/tutor.js';
import { evaluateExpression } from '../js/modules/curriculum/quick-calc.js';

const lessons = Object.keys(CONSTRUCTED_TASKS).map(getMicroLesson);
const numbers = (s) => String(s).match(/\d+(?:[.,]\d+)?/g) || [];

test('84 hình đề S2/S3 chỉ dùng số có trong đề, không lộ đáp số', () => {
  assert.equal(Object.keys(S_FIGURES).length, 42);
  lessons.forEach((l) => S_FIGURES[l.code].forEach((fig, i) => {
    const q = l.solve[i ? 'freshVariant' : 'transferQuestion'];
    const given = new Set(numbers(q.prompt));
    const html = drawFigure(fig, { current: '', history: [], steps: [], all: false });
    const text = html.replace(/<[^>]*>/g, ' ');
    assert.ok(text.trim(), `${l.code} S${i + 2}: hình rỗng`);
    assert.doesNotMatch(text, /NaN|undefined|Infinity/, `${l.code} S${i + 2}`);
    // Số thứ tự nhãn (A1, tầng 2, x₀…) không phải dữ kiện; chỉ xét ô giá trị.
    const values = JSON.stringify(fig).match(/"=?[^"]*"|-?\d+(?:\.\d+)?/g).flatMap((v) => numbers(v.replace(/"/g, '')));
    const answers = (q.fields ? q.fields.map((f) => f.answer) : [q.answer]).flatMap(numbers).filter((n) => n.length > 1 && !given.has(n));
    answers.forEach((a) => assert.ok(!values.includes(a), `${l.code} S${i + 2}: hình lộ đáp số ${a}`));
  }));
});

test('42 bài có bẫy hiểu sai và câu tự kiểm 3 phương án; phần sửa có hình thì bước hợp lệ', () => {
  assert.equal(Object.keys(DRILLS).length, 42);
  lessons.forEach((l) => {
    const d = DRILLS[l.code];
    assert.ok(d.trap[0] instanceof RegExp && d.trap[1].length > 30, l.code);
    assert.equal(new Set(d.check).size, 4, `${l.code}: câu hỏi và 3 phương án phải khác nhau`);
    if (!d.fix) return;
    d.fix.steps.forEach(([, hl]) => assert.doesNotMatch(
      drawFigure(d.fix.fig, { current: hl, history: [], steps: d.fix.steps.map((s) => s[1]), all: false }), /NaN|undefined/, l.code));
  });
});

const INTENTS = {
  definition: 'Khái niệm này là gì vậy?',
  why: 'Vì sao công thức này đúng?',
  condition: 'Điều kiện áp dụng là gì?',
  figure: 'Đọc hình này thế nào?'
};

test('Mentor theo bài: 168 câu, đúng bài, đúng ý định, có câu tự kiểm, không lộ đáp án', () => {
  const texts = lessons.flatMap((l) => Object.entries(INTENTS).map(([intent, q]) => {
    const res = evaluateMentorRequest({ question: q, lessonId: l.id, step: 'N' });
    assert.equal(res.mode, 'rule-based-lesson', `${l.code} ${intent}`);
    assert.ok([intent, 'trap'].includes(res.intent), `${l.code} ${intent} -> ${res.intent}`);
    assert.ok(res.nextQuestion.startsWith(`Bài ${l.code}:`), l.code);
    assert.match(res.feedback, /Tự kiểm:/);
    assert.doesNotMatch(res.nextQuestion + res.feedback, /NaN|undefined|\[object/);
    return res.nextQuestion;
  }));
  assert.equal(texts.length, 168);
  assert.ok(new Set(texts).size >= 160, 'câu trả lời không được dùng chung cho nhiều bài');
});

test('Q-MENTOR-01: hỏi vì sao không dùng A(n,k) khi được lặp thì trả lời về được lặp', () => {
  const res = evaluateMentorRequest({ question: 'Nếu được lặp và thứ tự quan trọng, vì sao không dùng chỉnh hợp A(n,k)?', lessonId: 'ch01-counting', step: 'N' });
  assert.equal(res.intent, 'trap');
  assert.match(res.nextQuestion, /n\^?k|lặp/i);
  assert.doesNotMatch(res.nextQuestion, /Bayes|Z-score/);
});

test('Mentor: đang làm độc lập thì khóa; câu lạc đề hỏi lại theo bài; không giải hộ', () => {
  const locked = evaluateMentorRequest({ question: 'Vì sao công thức này đúng?', lessonId: 'ch01-counting', step: 'S', assessmentMode: 'independent' });
  assert.equal(locked.mode, 'blocked-assessment');
  const lost = evaluateMentorRequest({ question: 'xyz qwe', lessonId: 'ch01-counting', step: 'N' });
  assert.match(lost.nextQuestion, /1\.3/);
  assert.equal(answerForLesson('Đáp án là bao nhiêu?', getMicroLesson('ch01-counting')).intent, 'check');
  assert.equal(answerForLesson('', getMicroLesson('ch01-counting')), null);
});

test('Error DNA: 126 đường K/C/T tới bước sửa có thật; sửa đúng loại nào chỉ đóng loại đó', () => {
  lessons.forEach((l) => ['K', 'C', 'T'].forEach((dim) => {
    const rubric = { K: true, C: true, T: true, [dim]: false };
    const failed = { lessonId: l.id, questionId: 'a', variantId: 'a', rubric, wasIndependent: true, timestamp: '2026-01-01' };
    const [d] = diagnoses([failed]).filter((x) => x.state === 'open');
    assert.equal(d.dim, dim);
    const t = repairTarget(l.code, dim);
    assert.ok(lessonExamples(l)[t.example].steps[t.step], `${l.code} ${dim}`);
    const state = (next) => diagnoses([next, failed]).find((x) => x.dim === dim).state;
    const good = { ...failed, rubric: { K: true, C: true, T: true } };
    assert.equal(state({ ...good, wasIndependent: false }), 'practice');
    assert.equal(state(good), 'practice', 'làm lại đúng đề cũ chưa đủ');
    assert.equal(state({ ...good, questionId: 'b', variantId: 'b' }), 'fresh_pass');
    assert.equal(diagnoses([failed, { ...good, questionId: 'b', variantId: 'b' }, failed]).find((x) => x.dim === dim).state, 'reopened');
  }));
});

test('42 bài: phần chọn K/C/T giữ nguyên khi ghép rubric (lý do tự viết không chấm)', () => {
  lessons.forEach((l) => assert.ok(withRubric(l.code, l.solve.transferQuestion, 's2').fields.length >= 3, l.code));
});

test('1.3: hai cách đếm, được lặp, biên n<k và k=0, hình gom hoán vị', () => {
  const l = getMicroLesson('ch01-counting');
  const out = (p) => runCase(l.anchor, p).out.map(([, v]) => v);
  assert.deepEqual(out({ n: 8, k: 3, r: 0 }), [56, 336, 6]);
  assert.deepEqual(out({ n: 9, k: 3, r: 0 }), [84, 504, 6]);
  assert.deepEqual(out({ n: 8, k: 0, r: 0 }), [1, 1, 1]);
  assert.deepEqual(out({ n: 3, k: 4, r: 1 }), [15, 81]);
  assert.throws(() => runCase(l.anchor, { n: 1, k: 3, r: 0 }), /không thể chọn 3/);
  const fig = lessonExamples(l)[0].fig;
  const html = drawFigure(fig, { current: 'c1', history: ['0', 'c0'], steps: ['0', 'c0', '0 1', 'c1'], all: false });
  assert.equal(html.match(/<li>/g).length, 12);
  assert.match(html, /336 \/ 3! = 56/);
  assert.doesNotMatch(drawFigure(fig, { current: '0', history: [], steps: ['0', 'c0', '0 1', 'c1'], all: false }), /= 56/);
});

test('Q-ASSESS-01: trong bài độc lập máy tính chỉ làm số học', () => {
  assert.equal(evaluateExpression('sqrt(16)+2', { arithmeticOnly: true }), 6);
  assert.throws(() => evaluateExpression('C(8;3)', { arithmeticOnly: true }));
  assert.equal(evaluateExpression('C(8;3)'), 56);
});
