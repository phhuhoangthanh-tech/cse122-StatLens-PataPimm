/** V12.1 đợt 06: ngữ cảnh đúng phiên bản, số cũ và số mới, câu hỏi nhỏ, bộ trả lời thay được. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './adaptive-kit.mjs';
import { PROBES, buildTutorContext, contextText, numberReply, needOf, keySteps, fullExplanation, probeTurn, probeStep, policyOf } from '../js/modules/student/tutor-teach.js';
import { askRemote } from '../js/modules/curriculum/ask-ai.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { runCase } from '../js/modules/curriculum/cases/index.js';
import { QUIZ } from '../js/modules/curriculum/cases/quiz-ch1-2.js';

const lesson = getMicroLesson('ch01-event-algebra');
const state = (j) => {
  const params = { a: 30, b: 25, j };
  const parts = QUIZ['1.2'].pick.parts(params);
  return {
    title: 'Thí nghiệm', mode: 'explore', open: true, label: `chung: ${j}`, atBase: j === 12, given: `30, 25, ${j}`, parts, right: [0, 1, 2],
    rows: runCase(lesson.anchor, params).out.map(([k, v]) => [k, String(v)]), past: []
  };
};

test('Bảng chuẩn 1.2: t = 12, 20, 0, 25 cho đúng chỉ A, chỉ B, hợp, ngoài', () => {
  [[12, [18, 13, 43, 17]], [20, [10, 5, 35, 25]], [0, [30, 25, 55, 5]], [25, [5, 0, 30, 30]]]
    .forEach(([t, want]) => assert.deepEqual(state(t).rows.map(([, v]) => Number(v)), want, `t=${t}`));
});

test('Hỏi về số: phân biệt số đang xem với số của lần trước, 0 không bị coi là thiếu, số lạ không đoán', () => {
  assert.match(numberReply('tai sao 12 thanh 43?', state(12)), /43 = 12 \(A và B\) \+ 18 \(chỉ A\) \+ 13 \(chỉ B\)/);
  const past = { label: 'chung: 20', total: 35, rows: [['A ∪ B', '35']] };
  const now = numberReply('vi sao luc truoc la 35?', { ...state(0), past: [past] });
  assert.match(now, /lần trước \(chung: 20\)/);
  assert.match(now, /Đang xem bây giờ \(chung: 0\): 55 =/);
  assert.match(numberReply('tai sao co 0?', state(25)), /0 là “chỉ B”/i);
  assert.match(numberReply('tai sao ra 77?', state(12)), /không đoán/);
  assert.equal(numberReply('tai sao 43', { ...state(12), open: false }), null);
});

test('Ngữ cảnh gửi đi: đúng quy chế, không tên, chưa chốt thì không kèm kết quả', () => {
  const secret = { userId: 'u-ten-that', experiment: { ...state(20), mode: 'check', open: false } };
  const closed = buildTutorContext({ lesson, step: 'E', context: secret, revision: 2 });
  assert.equal(closed.policy, 'independent');
  assert.deepEqual([closed.submitted, closed.expression], [[], []]);
  assert.ok(!JSON.stringify(closed).includes('u-ten-that'));
  const open = buildTutorContext({ lesson, step: 'E', context: { experiment: state(20) }, revision: 3 });
  assert.notEqual(open.snapshotId, closed.snapshotId);
  assert.match(contextText(open), /r3\..*A ∪ B=35/);
  assert.equal(policyOf('S'), 'independent');
});

test('Phản hồi chậm: dữ kiện đổi hoặc đã dừng thì bỏ, còn đúng thì nhận', async () => {
  let t = 20;
  const context = () => ({ lessonId: 'x', experiment: { params: { t } } });
  const mock = async () => ({ text: 'trả lời giả' });
  assert.equal((await askRemote({ adapter: mock, context, signal: new AbortController().signal })).text, 'trả lời giả');
  const slow = async () => { t = 0; return { text: 'cũ' }; };
  assert.equal(await askRemote({ adapter: slow, context, signal: new AbortController().signal }), null);
  const stopped = new AbortController();
  stopped.abort();
  assert.equal(await askRemote({ adapter: mock, context, signal: stopped.signal }), null);
});

test('Nhận nhu cầu, từng phím bấm và lời giải đầy đủ theo trạng thái', () => {
  [['sao thế?', 'vague'], ['30+25-12', 'keys'], ['giai ho em', 'solution'], ['ky hieu nay', 'symbol'], ['em nham giao voi hop', 'confused']]
    .forEach(([text, want]) => assert.equal(needOf(text === 'sao thế?' ? 'sao the?' : text), want, text));
  assert.deepEqual(keySteps('30+25−12').map((k) => k.id), ['d3', 'd0', 'plus', 'd2', 'd5', 'minus', 'd1', 'd2', 'equals']);
  assert.match(fullExplanation(lesson, state(20)).join('\n'), /A ∪ B = 35/);
  assert.doesNotMatch(fullExplanation(lesson, { open: false, atBase: false, given: 'đổi' }).join('\n'), /= 43/);
});

test('Câu hỏi nhỏ ba bài mẫu: sai thì ở lại kèm gợi ý, đúng hết thì về mục tiêu chính', () => {
  Object.entries(PROBES).forEach(([code, probe]) => {
    const list = [...probe.steps, probe.goal];
    list.forEach((s, i) => {
      assert.equal(probeStep(code, i), s);
      assert.equal(probeTurn(code, i, s.options.findIndex((_, k) => k !== s.answer)).index, i);
      assert.equal(probeTurn(code, i, s.answer).index, i + 1 < list.length ? i + 1 : null);
    });
  });
});
