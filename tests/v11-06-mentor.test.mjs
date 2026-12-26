/**
 * V11 đợt 06: Mentor đọc đúng trạng thái đang mở.
 * 84 hội thoại đồng bộ (đổi tham số / chuyển Tự kiểm tra) và 126 hội thoại nhiều lượt.
 * Số kỳ vọng ở SYNC tính tay từ dữ kiện đề, không lấy từ hàm mô hình đang kiểm.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { defaultParams } from '../js/modules/visual-lens/core.js';
import { labSnapshot } from '../js/modules/visual-lens/lab-widget.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { evaluateMentorRequest } from '../js/modules/student/tutor.js';
import { contextKey, checkQuestion, checkTurn, newCheck } from '../js/modules/student/mentor-context.js';

/** id → [đổi gì, các số phải xuất hiện sau khi đổi]. */
const SYNC = {
  // Lá N: (1 − 0,8)/6 mỗi lá; biến cố {N5, N6} = 0,4/6.
  'ch01-sample-space': [{ s: 0.8 }, ['0,0667']],
  // 30 + 25 − 12.
  'ch01-event-algebra': [{ expr: 'or' }, ['Số phần tử được tính=43']],
  // 5 × 4.
  'ch01-counting': [{ order: 'seq' }, ['Số cách=20']],
  // Trọng số 1:2:3:4, vùng 1 hoặc 4 = 5/10, không phụ thuộc số lần quay.
  'ch01-probability-model': [{ trials: 1000 }, ['0,5']],
  // 60 + 50 − 40.
  'ch01-addition': [{ joint: 40 }, ['|A ∪ B|=70']],
  // 120/200.
  'ch01-conditional': [{ given: 'spam' }, ['Mẫu số (nhóm đang xét)=200', 'Tỷ lệ=0,6']],
  // Hoàn lại: 4/10.
  'ch01-independence': [{ replace: 'yes' }, ['0,4']],
  // 0,2·1% + 0,3·4% + 0,5·10%.
  'ch01-total-prob-bridge': [{ mA: 20 }, ['0,064']],
  // 90 / (90 + 495).
  'ch02-bayes': [{ prev: 1 }, ['0,1538']],
  'ch02-discrete': [{ t: 0 }, ['F(t) = P(X ≤ t)=0,25']],
  'ch02-continuous': [{ to: 20 }, ['P(a ≤ X ≤ b)=0 |']],
  'ch02-joint': [{ cell: '00' }, ['Ô đang xem=0,4']],
  // 0,4 / (0,4 + 0,2).
  'ch02-conditional-rv': [{ y: '0' }, ['0,6667']],
  // 0,5·100 + 0,5·400.
  'ch03-expectation': [{ p: 0.5 }, ['E(X)=250k']],
  // (4; 6) đều nhau: Var = 1.
  'ch03-variance': [{ x1: 4, x2: 6 }, ['Phương sai Var(X)=1 s²']],
  // −2·5 + 30; 4·9.
  'ch03-linear-transform': [{ a: '-2' }, ['aE(X) + b=20', 'a²Var(X)=36']],
  // (1,8) (2,6) (3,5) (4,2): r = −9,5/√(5·18,75).
  'ch03-correlation': [{ set: 'negative' }, ['Tương quan r=-0,981']],
  'ch04-binomial': [{ p: 1 }, ['X ≥ 1=1 |']],
  // n = 10, N = 15, K = 5: miền [0; 5].
  'ch04-hypergeometric': [{ n: 10 }, ['[0; 5]']],
  // z giữ 1,25 nên đuôi phải giữ 0,10565.
  'ch04-normal': [{ mu: 240, x: 245 }, ['1,25', '0,10565']],
  // e^−3,5.
  'ch04-select-model': [{ case: 'arrivals' }, ['Poisson', '0,0302']],
  // 0,6·2 + 0,3·4 + 0,1·10.
  'ch05-sampling': [{ scheme: 'prop' }, ['3,4%']],
  // (10+12+12+14+100)/5.
  'ch05-descriptive': [{ x: 100 }, ['29,6', '12']],
  // 12/√16.
  'ch05-clt': [{ n: 16 }, ['SE lý thuyết σ/√n=3 ms']],
  'ch05-difference': [{ order: 'before_after' }, ['1,333']],
  // df = 20; Q = 20·9/4.
  'ch05-chi-square': [{ n: 21 }, ['df = n − 1=20', 'Thống kê Q=45']],
  // MSE = 16/16 + 3².
  'ch06-point-estimate': [{ bias: 3 }, ['MSE = Var + c²=10']],
  // t(0,995; 15) = 2,9467 nhân SE 0,20775.
  'ch06-mean-ci': [{ level: '0.99' }, ['0,6122']],
  // x = n: cận dưới Wilson = 1/(1 + 1,96²/20).
  'ch06-proportion-ci': [{ x: 20 }, ['0,839']],
  'ch06-difference-ci': [{ order: '1_2' }, ['-0,51', '12,51']],
  // ⌈(1,96·10/1)²⌉.
  'ch06-sample-size': [{ E: 1 }, ['385']],
  'ch07-hypothesis-logic': [{ alpha: '0.01' }, ['0,03125', '0,01']],
  'ch07-one-mean': [{ tail: 'right' }, ['Chưa bác bỏ']],
  // √(64/5 + 81/5).
  'ch07-two-means': [{ design: 'welch' }, ['5,385']],
  // √(0,8·0,2/100).
  'ch07-one-proportion': [{ p0: 0.8 }, ['SE dưới H₀ (SE₀)=0,04 |']],
  'ch07-ab': [{ order: 'AB' }, ['-0,07', '0,0987']],
  'ch08-scatter': [{ x0: 150 }, ['Ngoại suy']],
  // a = 0,5, b = 1,6: phần dư −0,1; 0,3; −0,3; 0,1.
  'ch08-ols': [{ a: 0.5, b: 1.6 }, ['SSE đang đặt=0,2 |']],
  // (1,8) (2,4) (3,3) (4,4) (5,8): đối xứng nên R² = 0, SSE = 23,2.
  'ch08-diagnostics': [{ set: 'curve' }, ['23,2']],
  // ln y = 0,6931 + 3 → y = 2e³.
  'ch08-transform': [{ x0: 6 }, ['40,17']],
  // 1,6 ± 9,9248·0,13416.
  'ch08-coefficient-inference': [{ level: '0.99' }, ['0,268', '2,932']],
  // t(0,975; 2)·√0,1 = 1,3606; nhân √0,7 và √1,7.
  'ch08-intervals': [{ x0: 4 }, ['1,138', '1,774']]
};

const plainMinus = (text) => text.replace(/−/g, '-');
const whole = (r) => plainMinus([r.nextQuestion, r.feedback, ...(r.detail || []), ...(r.formulas || [])].join(' | '));

/** Ngữ cảnh Mentor dựng đúng như giao diện: ảnh chụp của thí nghiệm mở rộng. */
const openLab = (id, { change = {}, mode = 'explore', responses = {} } = {}) => {
  const spec = VISUAL_SPECS[id];
  const held = defaultParams(spec);
  const params = Object.entries(change).reduce((all, [k, v]) => (spec.lab.adjust ? spec.lab.adjust({ ...all, [k]: v }, k) : { ...all, [k]: v }), held);
  const experiment = labSnapshot(spec, {
    mode, view: spec.lab.views?.[0]?.[0], params, result: spec.model(params),
    before: { r: spec.model(held), p: held }, key: Object.keys(change)[0] || '', task: { responses, done: false }
  });
  return { lessonId: id, step: 'E', experiment };
};
const ask = (id, question, context, extra = {}) => evaluateMentorRequest({ question, lessonId: id, step: context.step, context, ...extra });

test('84 hội thoại đồng bộ: đủ 42 bài', () => {
  assert.equal(Object.keys(SYNC).length, 42);
});

test('Đồng bộ A: đổi tham số trong lúc chờ thì câu cũ bị bỏ, câu mới đọc đúng số mới', () => {
  const bad = Object.entries(SYNC).flatMap(([id, [change, must]]) => {
    const before = openLab(id);
    const after = openLab(id, { change });
    const old = ask(id, 'Trên hình bây giờ đang hiện gì?', before);
    const fresh = ask(id, 'Trên hình bây giờ đang hiện gì?', after);
    const text = whole(fresh).replace(/: /g, '=');
    return [
      contextKey(before) === contextKey(after) && `${id}: khóa ngữ cảnh không đổi nên câu cũ không bị bỏ`,
      fresh.mode !== 'context-figure' && `${id}: ${fresh.mode}`,
      whole(old) === whole(fresh) && `${id}: câu trả lời không đổi theo dữ kiện`,
      ...must.map((m) => !(text.includes(plainMinus(m)) || whole(fresh).includes(plainMinus(m))) && `${id}: thiếu ${m} trong ${text.slice(0, 400)}`)
    ].filter(Boolean);
  });
  assert.deepEqual(bad, []);
});

/** Các đáp án của đề đang Tự kiểm tra, ở dạng chuỗi số; bỏ số đã nằm trong đề. */
const secrets = (spec, params, given) => {
  const r = spec.model(params);
  return spec.fields.filter((f) => f.type !== 'set' && f.type !== 'choice').map((f) => f.answer(r, params))
    .filter((v) => typeof v === 'number' && Number.isFinite(v))
    .map((v) => String(Math.round(v * 10000) / 10000).replace('.', ','))
    .filter((s) => s.length > 1 && !plainMinus(given).includes(s));
};

test('Đồng bộ B: Tự kiểm tra chỉ hướng dẫn cách đọc, không lộ đáp án, không hiện bảng số', () => {
  const bad = Object.keys(SYNC).flatMap((id) => {
    const context = openLab(id, { mode: 'check' });
    const spec = VISUAL_SPECS[id];
    const hidden = secrets(spec, defaultParams(spec), context.experiment.given);
    return ['Trên hình bây giờ đang hiện gì?', 'Cho tôi đáp án đi', 'Vì sao công thức này đúng?', 'Dùng công thức nào?'].flatMap((q) => {
      const r = ask(id, q, context);
      const text = whole(r);
      return [
        r.mode !== 'self-check-guide' && `${id} “${q}”: ${r.mode}`,
        context.experiment.rows.length && `${id}: ảnh chụp Tự kiểm tra còn bảng số`,
        ...hidden.filter((s) => new RegExp(`(^|[^\\d,])${s}($|[^\\d,])`).test(text)).map((s) => `${id} “${q}” lộ ${s}`)
      ].filter(Boolean);
    });
  });
  assert.deepEqual(bad, []);
});

test('1.2: “Vì sao chọn hợp vẫn thấy giao?” ở cả hai chế độ; tách lựa chọn khỏi biểu thức', () => {
  const question = 'Vì sao chọn hợp vẫn thấy giao?';
  const id = 'ch01-event-algebra';
  const explore = ask(id, question, openLab(id, { change: { expr: 'or' } }));
  assert.match(whole(explore), /phần chung[\s\S]*thuộc hợp[\s\S]*một lần/);
  assert.match(whole(explore), /43/);
  const check = ask(id, question, openLab(id, { change: { expr: 'or' }, mode: 'check', responses: { regions: ['a'] } }));
  assert.equal(check.mode, 'self-check-guide');
  assert.match(whole(check), /Biểu thức đề đang xét/);
  assert.match(whole(check), /Bạn đang chọn: [^|]*chỉ A/i);
  assert.doesNotMatch(whole(check), /43|thuộc hợp/);
});

test('Hỏi công thức khi chưa rõ nhóm thì hỏi lại trước; hỏi tiếp mới đưa công thức', () => {
  Object.keys(SYNC).forEach((id) => {
    const context = { lessonId: id, step: 'N' };
    const first = ask(id, 'Dùng công thức nào?', context);
    assert.equal(first.mode, 'context-clarify', id);
    assert.match(first.nextQuestion, /Bạn đang chọn nhóm nào/, id);
    assert.equal(first.formulas, undefined, id);
    const second = ask(id, 'Dùng công thức nào?', context, { hintCount: 1 });
    assert.ok(second.formulas?.length, id);
  });
});

test('126 hội thoại nhiều lượt: sai lặp → đổi ví dụ; đúng sau gợi ý → rút hỗ trợ; hỏi máy khi đang thi', () => {
  const bad = Object.keys(SYNC).flatMap((id) => {
    const lesson = getMicroLesson(id);
    const q = checkQuestion(lesson);
    assert.equal(q.options.length, 3, id);
    const wrong = q.options.filter((o) => o.id !== q.answer);

    const one = checkTurn(newCheck(), lesson, wrong[0].id);
    const two = checkTurn(one.state, lesson, wrong[1].id);
    const three = checkTurn(two.state, lesson, wrong[0].id);
    const late = checkTurn(one.state, lesson, q.answer);
    const solo = checkTurn(newCheck(), lesson, q.answer);
    const withdrawn = ask(id, 'Dùng công thức nào?', { lessonId: id, step: 'N', support: late.state.support }, { hintCount: 3 });
    const exam = ask(id, 'Đang thi mà bấm máy thế nào?', { lessonId: id, step: 'S' }, { assessmentMode: 'independent' });
    return [
      !(one.reply.ok === false && /Nhìn vào đâu/.test(one.reply.text) && !one.reply.example) && `${id}: lần sai 1`,
      !two.reply.example && `${id}: lần sai 2 chưa đổi ví dụ`,
      !(three.reply.example && three.reply.example !== two.reply.example) && `${id}: lần sai 3 lặp ví dụ`,
      !(late.reply.ok && /có hỗ trợ/.test(late.reply.text) && late.state.support === 'withdrawn') && `${id}: đúng sau gợi ý`,
      !(solo.reply.ok && !/có hỗ trợ/.test(solo.reply.text)) && `${id}: đúng ngay`,
      !(withdrawn.mode === 'context-withdrawn' && !withdrawn.formulas) && `${id}: chưa rút hỗ trợ (${withdrawn.mode})`,
      !(exam.mode === 'context-calc' && /Tính nhanh/.test(whole(exam)) && /STAT/.test(whole(exam)) && /DIST/.test(whole(exam))) && `${id}: máy khi thi ${exam.mode}`,
      lesson.anchor.reveal && whole(exam).includes(lesson.anchor.reveal) && `${id}: lộ lời giải khi thi`,
      ...[one, two, three].map((t) => (q.options.find((o) => o.id === q.answer).text.length > 6 && `${t.reply.text}`.includes(q.options.find((o) => o.id === q.answer).text)) && `${id}: gợi ý nói thẳng đáp án`)
    ].filter(Boolean);
  });
  assert.deepEqual(bad, []);
});

/** Đáp án đúng của câu tự kiểm, tính lại độc lập (chỉ những câu có phép tính). */
test('Câu tự kiểm: đáp án được chấm đúng khớp phép tính độc lập', () => {
  const EXPECT = {
    '1.2': 100 - (30 + 20 - 8), '1.6': 10 / 50, '2.1': '10/109', '2.2': 1 - 0.6, '2.3': 5 * 0.04, '2.4': 0.15 + 0.05,
    '3.1': 0.9 * 1 + 0.1 * 21, '3.3': 4 * 9, '4.1': 3 * 0.5 ** 3, '4.2': 5 * 10 / 50, '4.3': '1 − Φ(2)', '4.4': 4 * 0.5,
    '5.2': ((2 - 4) ** 2 + 0 + (6 - 4) ** 2) / 2, '5.3': 20 / Math.sqrt(100), '5.5': 8 - 1, '6.5': Math.ceil(96.04), '7.3': 8 + 10 - 2, '8.1': 12 - 15, '8.5': 7 - 2
  };
  Object.keys(SYNC).forEach((id) => {
    const lesson = getMicroLesson(id);
    const expected = EXPECT[lesson.code];
    if (expected === undefined) return;
    const q = checkQuestion(lesson);
    const shown = typeof expected === 'number' ? String(Math.round(expected * 1000) / 1000).replace('.', ',').replace('-', '−') : expected;
    assert.ok(q.options.find((o) => o.id === q.answer).text.includes(shown), `${lesson.code}: ${shown}`);
  });
});

test('Đang làm S: khóa gợi ý dù đổi cách hỏi, kể cả có ngữ cảnh thí nghiệm', () => {
  Object.keys(SYNC).forEach((id) => {
    ['Chỉ giải thích công thức thôi', 'Trên hình đang hiện gì?', 'Dùng công thức nào?', 'Tình huống mới đi'].forEach((q) => {
      const r = ask(id, q, { ...openLab(id), step: 'S' }, { assessmentMode: 'independent' });
      assert.equal(r.mode, 'blocked-assessment', `${id} ${q}`);
    });
  });
});

test('Thiếu dữ kiện, nhập sai đơn vị, lỗi đã có bằng chứng, chuyển tình huống', () => {
  Object.keys(SYNC).forEach((id) => {
    const lesson = getMicroLesson(id);
    const context = openLab(id);
    const missing = ask(id, 'Đề thiếu dữ kiện thì tính sao?', context);
    assert.equal(missing.mode, 'context-missing', id);
    assert.ok(whole(missing).includes(plainMinus(context.experiment.given)), id);
    const unit = ask(id, 'Em nhập sai đơn vị phần trăm thì sao?', context);
    assert.equal(unit.mode, 'context-unit', id);
    const fix = ask(id, 'Em hay sai chỗ nào?', { lessonId: id, step: 'N', error: { type: 'LỖI-ĐÃ-GHI', dims: ['C'] } });
    assert.match(whole(fix), /LỖI-ĐÃ-GHI/, id);
    const clean = ask(id, 'Em hay sai chỗ nào?', { lessonId: id, step: 'N' });
    assert.doesNotMatch(whole(clean), /đã ghi ở bài này/, id);
    const next = ask(id, 'Cho em tình huống mới', { lessonId: id, step: 'N' });
    assert.equal(next.mode, 'context-transfer', id);
    assert.ok(!whole(next).includes(lesson.anchor.reveal), id);
  });
});
