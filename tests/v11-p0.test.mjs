// Đợt 1/8 (P0): đánh giá, Error DNA, điều hướng, máy tính. Chạy: node --test tests/v11-p0.test.mjs
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
const api = await import('../js/api.js');
const calc = await import('../js/modules/calculator.js');
const { parseNumericAnswer } = await import('../js/modules/visual-lens/core.js');
const { drawFigure } = await import('../js/modules/visual-lens/examples.js');
const registry = await import('../js/modules/curriculum/registry.js');
const { reviewPool, pickReview, reviewIdFor, reviewAttemptId } = await import('../js/modules/curriculum/review.js');
const { runCase, caseSteps } = await import('../js/modules/curriculum/cases/index.js');
const { DRILLS } = await import('../js/modules/curriculum/drills.js');
const deep = await import('../js/modules/curriculum/deep-renderer.js');

const plans = Object.values(registry.CHAPTER_PLANS);
const lessons = plans.flatMap((p) => p.lessons);
const UID = 'sv-p0';
beforeEach(() => store.clear());

/* ---------- Máy tính (MC) ---------- */
test('MC: dữ liệu hằng dạng 0,1 không tạo p-value giả', () => {
  assert.throws(() => calc.computeHypothesisTest({ values: [0.1, 0.1, 0.1], mu0: 0.2 }), /bằng nhau/);
  assert.throws(() => calc.computeTwoSampleTest({ valuesA: [0.1, 0.1, 0.1], valuesB: [0.3, 0.3, 0.3] }));
  assert.equal(calc.computeDescriptiveStats([0.1, 0.1, 0.1]).sampleSD, 0);
});

test('MC: chia n và chia n − 1 là hai số khác nhau; n = 1 thì s² không xác định', () => {
  const s = calc.computeDescriptiveStats([1, 2, 3, 4, 5]);
  assert.deepEqual([s.mean, s.populationVariance, s.sampleVariance], [3, 2, 2.5]);
  const one = calc.computeDescriptiveStats([5]);
  assert.equal(one.populationVariance, 0);
  assert.ok(Number.isNaN(one.sampleVariance) && Number.isNaN(one.sampleSD));
  // σ đã biết thì n = 1 vẫn có khoảng tin cậy.
  const { lower, upper } = calc.computeConfidenceInterval({ values: [5], knownSigma: 1 });
  assert.ok(Math.abs(upper - 6.959964) < 1e-4 && Math.abs(lower - 3.040036) < 1e-4);
});

test('MC: dấu phẩy vừa thập phân vừa ngăn cách thì báo, không tự tách', () => {
  ['1,5, 2,5', '1.234,5 2.000,5', '1,5 2,5,3'].forEach((t) => assert.match(calc.parseDatasetInput(t).error || '', /dấu phẩy/i, t));
  assert.ok(calc.parseDatasetInput('0x10 2').error);
  const ok = { '1,5 2,5': [1.5, 2.5], '1,5; 2,5': [1.5, 2.5], '1,2,3': [1, 2, 3], '1, 2, 3': [1, 2, 3], '7.5,8.0, 6.5': [7.5, 8, 6.5], '-1.5; 2': [-1.5, 2], '1 2\n3': [1, 2, 3] };
  Object.entries(ok).forEach(([t, v]) => assert.deepEqual(calc.parseDatasetInput(t).values, v, t));
});

/* ---------- Ô nhập đáp số ---------- */
test('Nhập sai định dạng không bị đọc thành số khác', () => {
  ['1 5', '0,3 5', '1/0', '', 'abc', '1e999', 'Infinity', 'NaN'].forEach((t) => assert.equal(parseNumericAnswer(t), null, t));
  assert.equal(parseNumericAnswer('1 000'), 1000);
  assert.equal(parseNumericAnswer('12 000,5'), 12000.5);
  assert.equal(parseNumericAnswer(' 1 / 4 '), 0.25);
  assert.equal(parseNumericAnswer('25 %'), 0.25);
  assert.equal(parseNumericAnswer('−0,5'), -0.5);
});

test('Đơn vị mơ hồ được hỏi lại, câu nhắc không cho biết đúng hay sai', () => {
  const ask = (raw, field) => deep.inputProblem(raw, parseNumericAnswer(raw), field);
  const cost = { label: 'Chi phí kỳ vọng', answer: 9500 };
  assert.match(ask('9.500', cost), /9,5.*9500/);
  assert.equal(ask('9500', cost), '');
  assert.match(ask('56%', { label: 'Số cách', answer: 56 }), /%/);
  assert.match(ask('20', { label: 'P(lỗi)', answer: 0.2 }), /0 đến 1/);
  assert.equal(ask('20%', { label: 'P(lỗi)', answer: 0.2 }), '');
  // Cùng một câu nhắc cho số đúng và số sai.
  assert.equal(ask('7.500', cost).replace(/7,5|7500/g, ''), ask('9.500', cost).replace(/9,5|9500/g, ''));
});

/* ---------- Lịch ôn ---------- */
const attempt = (lesson, extra, uid = UID) => api.recordLensAttempt({
  lessonId: lesson.id, chapterId: lesson.chapterId, objectiveId: lesson.objectiveId, questionId: `q${Math.random()}`, isTransfer: true, isCorrect: true, ...extra
}, uid);
const due = (now, limit, uid = UID) => api.getDueReviewQueue(api.getStudentProgress(uid), { now, limit });

test('Lịch: hồ sơ rỗng, trước hạn, đúng hạn và quá hạn', () => {
  const [l] = lessons;
  const day = (d, h = 10) => new Date(2026, 0, d, h);
  assert.equal(due(day(1)).length, 0);
  attempt(l, { nowOverride: day(1) });
  assert.equal(due(day(1, 23)).length, 0, 'trước hạn');
  assert.equal(due(day(2, 0)).length, 1, 'đúng hạn');
  assert.equal(due(new Date(2026, 1, 20)).length, 1, 'quá hạn');
});

test('Lịch: “Để hôm khác” bỏ bài khỏi hôm nay kể cả khi đang cần sửa; sai lại thì hiện lại', () => {
  const [l] = lessons;
  const now = new Date(2026, 0, 5, 9);
  attempt(l, { isCorrect: false, nowOverride: now });
  assert.equal(due(now).length, 1);
  api.deferObjectiveReview(l.objectiveId, 1, UID, now);
  assert.equal(due(now).length, 0);
  assert.equal(due(new Date(2026, 0, 6, 9)).length, 1);
  attempt(l, { isCorrect: false, nowOverride: now });
  assert.equal(due(now).length, 1);
});

test('Lịch: đếm đủ mọi bài đến hạn, không dừng ở 5', () => {
  const now = new Date(2026, 0, 1);
  lessons.forEach((l) => attempt(l, { nowOverride: now }));
  assert.equal(due(new Date(2026, 0, 9), Infinity).length, 42);
  assert.equal(due(new Date(2026, 0, 9)).length, 5);
});

test('Lịch: 48 câu checkpoint đều trỏ về một bài có thật và lịch mang đúng bài đó', () => {
  plans.flatMap((p) => p.checkpoint.items.map((i) => [p, i])).forEach(([p, i]) => {
    const l = registry.lessonOfObjective(i.objectiveId);
    assert.ok(l, i.id);
    assert.equal(l.chapterId, p.id ?? l.chapterId, i.id);
    api.recordLensAttempt({ lessonId: p.checkpoint.id, scheduleLessonId: l.id, chapterId: l.chapterId, objectiveId: l.objectiveId, questionId: i.id, isCorrect: false, mode: 'exam' }, UID);
    assert.equal(api.getStudentProgress(UID).lens.schedules[l.objectiveId].lessonId, l.id, i.id);
  });
});

test('Củng cố (E, N, S1) không tính là làm độc lập, không ghi danh lịch, không đóng lỗi', () => {
  const [l] = lessons;
  attempt(l, { isCorrect: false });
  const s1 = attempt(l, { isTransfer: false, assistanceFlags: deep.practiceFlags({ isTransfer: false }, 'deep') });
  assert.equal(s1.wasIndependent, false);
  assert.equal(api.getStudentProgress(UID).lens.schedules[l.objectiveId].needsRepair, true);
  assert.deepEqual(deep.practiceFlags({ isTransfer: true }, 'deep'), []);
  assert.deepEqual(deep.practiceFlags({ isTransfer: false }, 'exam'), []);
});

/* ---------- Lộ đáp án ---------- */
const phasesOf = (q) => deep.formPhases(q).map((g) => g.map((f) => f.id));

test('Chốt theo lớp: số → kết luận của đề → câu vì sao/vận dụng', () => {
  const choice = (id) => ({ id, label: id, answer: 'a', options: ['a', 'b'] });
  assert.deepEqual(phasesOf({ fields: [choice('m'), { id: 'x', answer: 1 }, choice('rbC'), choice('rbT')] }), [['x'], ['m'], ['rbC', 'rbT']]);
  assert.deepEqual(phasesOf({ fields: [{ id: 'x', answer: 1 }, choice('s1C'), choice('s1T')] }), [['x'], ['s1C', 's1T']]);
  assert.deepEqual(phasesOf({ fields: [choice('m'), choice('rbC')] }), [['m'], ['rbC']]);
  assert.deepEqual(phasesOf({ fields: [choice('m'), { ...choice('n'), after: true }] }), [['m'], ['n']]);
  assert.deepEqual(phasesOf({ fields: [{ id: 'x', answer: 1 }] }), [['x']]);
});

test('Các đề từng lộ kết luận: câu kết luận đứng trước câu vì sao', () => {
  const at = (code, i) => phasesOf(reviewPool(lessons.find((l) => l.code === code))[i].item);
  const before = (code, i, a, b) => {
    const g = at(code, i);
    const idx = (id) => g.findIndex((ids) => ids.includes(id));
    assert.ok(idx(a) >= 0 && idx(b) >= 0 && idx(a) < idx(b), `${code} S${i + 2}: ${a} phải trước ${b}`);
  };
  [['1.4', 1, 'eq'], ['1.5', 1, 'know'], ['1.8', 1, 'part'], ['2.1', 1, 'choice'], ['3.3', 1, 'know'], ['3.4', 1, 'ind'], ['4.4', 0, 'model'], ['5.1', 1, 'which'],
    ['6.2', 0, 'dist'], ['7.3', 1, 'test'], ['7.4', 1, 'm'], ['8.4', 0, 't']].forEach(([c, i, f]) => before(c, i, f, 'rbC'));
  [['6.4', 0, 'zero'], ['7.2', 0, 'd'], ['7.2', 1, 'd'], ['8.1', 1, 'rel'], ['8.6', 1, 'far']].forEach(([c, i, f]) => before(c, i, f, 'rbT'));
  before('3.1', 1, 'choose', 'risk');
  before('5.4', 1, 'design', 'noid');
  before('7.2', 1, 'd', 'meaning');
});

const values = (text) => (String(text).replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?(?:\/\d+(?:,\d+)?)?%?/g) || []).map((raw) => {
  const [a, b] = raw.replace('%', '').replace(/,/g, '.').split('/').map(Number);
  return (b ? a / b : a) / (raw.endsWith('%') ? 100 : 1);
});

test('Bậc tự do phải tìm không nằm trơ trong đề: bảng tra kèm ít nhất hai bậc', () => {
  const all = lessons.flatMap((l) => reviewPool(l).map((t) => t.item)).concat(plans.flatMap((p) => p.checkpoint.items)).filter((q) => q.fields);
  all.forEach((q) => {
    const df = q.fields.find((f) => /^(df|Bậc tự do)/i.test(f.label));
    const shown = [...q.prompt.matchAll(/[₀-₉]\((\d+)\) =/g)].map((m) => Number(m[1]));
    if (df && shown.includes(df.answer)) assert.ok(new Set(shown).size >= 2, q.id);
  });
});

test('Hình của S1 và mọi đề ôn không hiện đáp số trước khi nộp', () => {
  const visible = (svg) => svg.replace(/<title>|<desc>/g, ' ').replace(/<[^>]*?(aria-label|alt)="([^"]*)"[^>]*>/g, ' $2 ').replace(/<[^>]+>/g, ' ');
  const bad = lessons.flatMap((l) => [
    { item: l.solve.caseQuestion, figure: () => drawFigure(runCase(l.anchor).fig, { steps: caseSteps(l.anchor) }) }, ...reviewPool(l)
  ].flatMap(({ item, figure }) => {
    const text = visible(figure());
    // Phần bù của một dữ kiện (1 − 0,85) được phép hiện trên cây xác suất.
    const given = values(item.prompt).flatMap((g) => [g, 1 - g, 1 - g / 100]);
    const shown = new Set(values(text));
    return item.fields.filter((f) => !f.options && !Number.isInteger(f.answer))
      .filter((f) => [...shown].some((v) => Math.abs(v - Math.abs(f.answer)) < 1e-4) && !given.some((g) => Math.abs(g - Math.abs(f.answer)) < 1e-4))
      .map((f) => `${l.code} ${item.id}/${item.variantId}: ${f.label}`);
  }));
  assert.deepEqual(bad, []);
});

/* ---------- Đề ôn sinh từ mô hình ---------- */
test('Đề sinh: câu C, T tính lại từ mô hình, khác câu phân biệt lúc sửa lỗi và khác nhau giữa các đề', () => {
  lessons.forEach((l) => {
    const c = l.anchor;
    const made = reviewPool(l).map((t) => t.item).filter((q) => q.params);
    assert.ok(made.length >= 2, `${l.code}: ${made.length} đề`);
    const seenC = new Set();
    made.forEach((q) => {
      const [C, T] = ['rvC', 'rvT'].map((id) => q.fields.find((f) => f.id === id));
      assert.ok(C && T, `${l.code} ${q.variantId}`);
      assert.notEqual(C.label, DRILLS[l.code].check[0]);
      assert.equal(new Set(T.options).size, 3, `${l.code} ${q.variantId}`);
      const value = (params, k) => runCase(c, params).out[k][1];
      const diff = value({ ...q.params, ...C.change }, C.k) - value(q.params, C.k);
      assert.equal(C.answer, Math.abs(diff) < 1e-9 ? 'Không đổi' : diff > 0 ? 'Lớn hơn' : 'Nhỏ hơn', `${l.code} ${q.variantId}`);
      const works = T.actions.map((change) => change && T.want * (value({ ...q.params, ...change }, T.k) - value(q.params, T.k)) > 1e-9);
      assert.equal(works.filter(Boolean).length, 1, `${l.code} ${q.variantId}: đúng một phương án`);
      assert.equal(T.answer, T.options[works.indexOf(true)], `${l.code} ${q.variantId}`);
      q.fields.filter((f) => f.dim === 'K').forEach((f) => assert.ok(!c.k.some((k) => runCase(c).out[k][0] === f.label && Math.abs(runCase(c).out[k][1] - f.answer) < 1e-9), `${l.code} ${q.variantId}: ${f.label} không đổi so với đề gốc`));
      seenC.add(C.label);
    });
    assert.equal(seenC.size, made.length, `${l.code}: câu C lặp lại`);
  });
});

/* ---------- Mở lượt ôn ở cả 42 bài ---------- */
test('42 bài: sai S1 → đến hạn → lượt ôn khác đề, giữ đề, nộp hai lần ghi một lần', () => {
  lessons.forEach((l) => {
    const uid = `u-${l.code}`;
    const seen = (q) => Boolean(api.getItemExposure(q.id, q.variantId || 'v1', uid));
    const now = new Date(2026, 0, 10);
    api.recordLensAttempt({ lessonId: l.id, chapterId: l.chapterId, objectiveId: l.objectiveId, questionId: l.solve.caseQuestion.id, isCorrect: false, nowOverride: now }, uid);
    assert.equal(due(now, 5, uid)[0].lessonId, l.id);
    const lens = () => api.getStudentProgress(uid).lens;
    const id = reviewIdFor(l.id, lens());
    const pick = () => api.assignReview(reviewAttemptId(l.id, id), () => { const { item } = pickReview(l, id, seen); return { id: item.id, variantId: item.variantId }; }, uid);
    const first = pick();
    assert.deepEqual(pick(), first);
    assert.notEqual(first.id, l.solve.caseQuestion.id);
    const submit = () => api.recordLensAttempt({ attemptId: reviewAttemptId(l.id, id), lessonId: l.id, chapterId: l.chapterId, objectiveId: l.objectiveId, questionId: first.id, variantId: first.variantId, isCorrect: true, isTransfer: true, nowOverride: now }, uid);
    submit(); submit();
    assert.equal(lens().attempts.length, 2, l.code);
    assert.equal(lens().schedules[l.objectiveId].needsRepair, false, l.code);
  });
});

test('Lịch cũ ghi mã mục tiêu sai vẫn mở đúng lượt ôn của bài đó', () => {
  const lens = { schedules: { 'ch5.difference': { objectiveId: 'ch5.difference', lessonId: 'ch05-checkpoint', reviewStage: 1, nextDueDate: '2026-12-24' } } };
  assert.equal(reviewIdFor('ch05-difference', lens), '2026-12-24.1.0');
});

test('MC: bộ mẫu của đặc tả', async () => {
  const { binomialPMF } = await import('../js/modules/distribution.js');
  const { computeBayes } = await import('../js/modules/lens-math.js');
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
  const five = calc.computeDescriptiveStats([1, 2, 3, 4, 5]);
  [[five.mean, 3], [five.populationVariance, 2], [five.sampleVariance, 2.5], [five.sampleSD, Math.sqrt(2.5)]].forEach(([a, b]) => near(a, b));
  const flat = calc.computeDescriptiveStats([2, 2, 2]);
  [[flat.mean, 2], [flat.populationVariance, 0], [flat.sampleVariance, 0]].forEach(([a, b]) => near(a, b));
  near(parseNumericAnswer('1/4'), 0.25);
  near(parseNumericAnswer('25%'), 0.25);
  near(binomialPMF(2, 3, 0.5), 0.375);
  near(computeBayes({ prevalence: 0.01, tpr: 0.9, fpr: 0.05 }).posterior, 90 / 585);
});

test('S1 và đề sinh cần phân vị hoặc diện tích đuôi thì đề có bảng tra đủ để ra đáp số, kèm giá trị nhiễu', () => {
  const need = (q) => q.fields.some((f) => !f.options && /p-value|cận|Wilson|^P\(X </i.test(f.label));
  const codes = new Set();
  const places = new Set();
  lessons.filter((l) => /^(4\.3|[678]\.)/.test(l.code)).forEach((l) => [l.solve.caseQuestion, ...reviewPool(l).map((t) => t.item).filter((q) => q.params)].filter(need).forEach((q) => {
    codes.add(l.code);
    const table = q.prompt.split('Bảng tra: ')[1];
    assert.ok(table, `${l.code} ${q.variantId}: thiếu bảng`);
    const cells = [...table.matchAll(/= (\d+,\d+)/g)].map((m) => Number(m[1].replace(',', '.')));
    assert.ok(cells.length >= 2, `${l.code}: không có giá trị nhiễu`);
    // p-value phải ra được từ một ô: p, 1 − p, 2(1 − p) hoặc 2p.
    q.fields.filter((f) => !f.options && /p-value|^P\(X </i.test(f.label)).forEach((f) => {
      const ways = /hai phía/.test(f.label) ? (c) => 2 * (1 - c) : null;
      const hits = cells.filter((c) => (ways ? [ways(c)] : [c, 1 - c]).some((v) => Math.abs(v - f.answer) <= f.tolerance));
      places.add(cells.indexOf(hits[0]));
      assert.equal(hits.length, 1, `${l.code} ${q.variantId} ${f.label}: ${hits.length} ô dùng được`);
    });
  }));
  assert.equal(places.size, 3, 'ô đúng luôn nằm một chỗ');
  assert.deepEqual([...codes].sort(), ['4.3', '6.2', '6.3', '6.4', '7.1', '7.2', '7.3', '7.4', '7.5', '8.5', '8.6']);
});
