// Chạy: node --test tests/v11-execution.test.mjs
import { readFileSync } from 'node:fs';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
let refuseWrites = false;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { if (refuseWrites) throw new Error('QuotaExceededError'); store.set(k, String(v)); },
  removeItem: (k) => store.delete(k)
};
const api = await import('../js/api.js');
const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
const { pickReview, reviewPool, reviewIdFor, reviewHref, reviewAttemptId, fingerprint } = await import('../js/modules/curriculum/review.js');
const { formPhases } = await import('../js/modules/curriculum/deep-renderer.js');
const { withRubric } = await import('../js/modules/curriculum/s-rubric.js');
const { errorSummary, errorHeadline, nextMoves, MIN_ERRORS } = await import('../js/modules/student/progress.js');
const { recommendNextActions, buildKnowledgeGraph } = await import('../js/modules/curriculum/knowledge-graph.js');
const { changedRows } = await import('../js/modules/curriculum/anchor-lab.js');
const { runCase, defaults } = await import('../js/modules/curriculum/cases/index.js');

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const UID = 'sv-test';
beforeEach(() => { store.clear(); refuseWrites = false; });

const lensOf = (uid = UID) => api.getStudentProgress(uid).lens;
const seenBy = (uid = UID) => (q) => Boolean(lensOf(uid)?.exposures?.[`${q.id}::${q.variantId || 'v1'}`])
  || Boolean(lensOf(uid)?.attempts?.some((a) => a.questionId === q.id && a.variantId === (q.variantId || 'v1')));
/** Làm một lượt ôn như giao diện: gán đề, nộp với mã lượt ôn. */
const doReview = (lesson, now, { ok = true, uid = UID, hintCount = 0 } = {}) => {
  const id = reviewIdFor(lesson.id, lensOf(uid));
  const picked = pickReview(lesson, id, seenBy(uid));
  const att = api.recordLensAttempt({
    attemptId: reviewAttemptId(lesson.id, id), lessonId: lesson.id, chapterId: lesson.chapterId, objectiveId: lesson.objectiveId,
    questionId: picked.item.id, variantId: picked.item.variantId, isCorrect: ok, isTransfer: true, hintCount, nowOverride: now
  }, uid);
  return { ...picked, att, id };
};
const schedule = (lesson, uid = UID) => lensOf(uid).schedules[lesson.objectiveId];

test('A: 42 bài có ít nhất 3 đề ôn khác nội dung, đáp số hữu hạn, hình vẽ được', () => {
  assert.equal(lessons.length, 42);
  lessons.forEach((l) => {
    const pool = reviewPool(l);
    assert.ok(pool.length >= 3, `${l.code}: chỉ có ${pool.length} đề`);
    assert.equal(new Set(pool.map((t) => fingerprint(t.item))).size, pool.length, `${l.code}: trùng đề`);
    pool.forEach(({ item, figure }) => {
      assert.doesNotMatch(figure() + JSON.stringify(item), /NaN|undefined|Infinity/, `${l.code} ${item.variantId}`);
      item.fields.filter((f) => f.options).forEach((f) => assert.ok(f.options.includes(f.answer), `${l.code} ${f.id}`));
    });
  });
});

test('A: lượt ôn không trả S1 hay đề đã xem; hết đề thì nói rõ', () => {
  lessons.forEach((l) => {
    const pool = reviewPool(l);
    const seen = new Set();
    pool.forEach((_, n) => {
      const got = pickReview(l, `x.${n}`, (q) => seen.has(q.id + q.variantId));
      assert.equal(got.exhausted, false, l.code);
      assert.notEqual(got.item.id, l.solve.caseQuestion.id, l.code);
      assert.ok(!seen.has(got.item.id + got.item.variantId), l.code);
      seen.add(got.item.id + got.item.variantId);
    });
    assert.equal(pickReview(l, 'x', (q) => seen.has(q.id + q.variantId)).exhausted, true, l.code);
  });
});

test('A: không phải lúc nào cũng rơi vào S2; đổi thứ tự phương án vẫn là đề cũ', () => {
  const kinds = new Set(lessons.map((l) => pickReview(l, 'mot-luot', () => false).item.variantId));
  assert.ok(kinds.size > 1);
  const q = lessons.flatMap((l) => reviewPool(l)).map((t) => t.item).find((i) => i.fields.some((f) => f.options));
  const flipped = { ...q, id: 'khac', fields: q.fields.map((f) => (f.options ? { ...f, options: [...f.options].reverse() } : f)) };
  assert.equal(fingerprint(flipped), fingerprint(q));
});

test('A: mốc D0, D+1, D+3, D+7, D+14, D+30 với đồng hồ giả, mỗi lần một đề mới tới khi hết', () => {
  const l = getMicroLesson('ch01-counting');
  const at = (days) => new Date(2026, 0, 1 + days, 10);
  const first = doReview(l, at(0));
  assert.equal(first.att.wasIndependent, true);
  const seen = [first, ...[1, 3, 7, 14].map((d) => doReview(l, at(d)))];
  assert.equal(new Set(seen.map((s) => fingerprint(s.item))).size, 5);
  assert.ok(seen.every((s) => !s.exhausted && s.att.wasIndependent));
  assert.equal(schedule(l).reviewStage, 4);
  assert.equal(schedule(l).nextDueDate, '2026-01-31');
  assert.equal(doReview(l, at(30)).att.isCorrect, true);
  assert.equal(schedule(l).status, 'retained');
});

test('A: nộp gần nửa đêm, trễ hạn và qua tháng dùng ngày địa phương; trễ chỉ tiến một mốc', () => {
  const l = getMicroLesson('ch01-sample-space');
  doReview(l, new Date(2026, 0, 31, 23, 59));
  assert.equal(schedule(l).nextDueDate, '2026-02-01');
  assert.equal(api.getDueReviewQueue(api.getStudentProgress(UID), { now: new Date(2026, 1, 1, 0, 1) }).length, 1);
  const before = schedule(l).reviewStage;
  doReview(l, new Date(2026, 2, 20, 9));
  assert.equal(schedule(l).reviewStage, before + 1);
});

test('A: sai, có gợi ý và đã xem lời giải không đẩy lịch', () => {
  const [a, b, c] = ['ch01-counting', 'ch01-sample-space', 'ch01-event-algebra'].map(getMicroLesson);
  doReview(a, new Date(2026, 0, 1), { ok: false });
  assert.equal(schedule(a).needsRepair, true);
  assert.equal(doReview(b, new Date(2026, 0, 1), { hintCount: 1 }).att.wasIndependent, false);
  assert.equal(schedule(b).nextDueDate, null);
  reviewPool(c).forEach(({ item }) => api.recordItemExposure(item.id, item.variantId, 'viewed-solution', UID));
  const redo = doReview(c, new Date(2026, 0, 1));
  assert.equal(redo.exhausted, true);
  assert.equal(redo.att.wasIndependent, false);
});

test('A: tải lại, hai thẻ và bấm đúp giữ một đề, một lượt; đổi tài khoản không lẫn', () => {
  const l = getMicroLesson('ch01-counting');
  const key = reviewAttemptId(l.id, reviewIdFor(l.id, lensOf()));
  const one = api.assignReview(key, () => ({ id: 'de-1' }), UID);
  assert.deepEqual(api.assignReview(key, () => ({ id: 'de-2' }), UID), one);
  assert.deepEqual(api.assignReview(key, () => ({ id: 'de-3' }), 'sv-khac'), { id: 'de-3' });
  const submit = () => api.recordLensAttempt({ attemptId: key, lessonId: l.id, chapterId: 1, objectiveId: l.objectiveId, questionId: 'de-1', isCorrect: true }, UID);
  submit(); submit();
  assert.equal(lensOf().attempts.length, 1);
  assert.notEqual(reviewAttemptId(l.id, reviewIdFor(l.id, lensOf())), key, 'nộp xong phải sang lượt mới');
});

test('A: bộ nhớ từ chối ghi thì trả null, không báo đã lưu; nháp không làm hỏng bài', () => {
  const l = getMicroLesson('ch01-counting');
  api.getStudentProgress(UID);
  refuseWrites = true;
  assert.equal(doReview(l, new Date(2026, 0, 1)).att, null);
  assert.doesNotThrow(() => api.saveDraft('x', { values: { a: '1' } }, UID));
});

test('Nháp: riêng từng tài khoản, xóa khi nộp, dữ liệu hỏng thì bỏ qua', () => {
  api.saveDraft('q::v1', { lessonId: 'ch01-counting', values: { a: '56' }, settled: true }, UID);
  assert.equal(api.getDrafts(UID)['q::v1'].values.a, '56');
  assert.deepEqual(api.getDrafts('sv-khac'), {});
  api.saveDraft('q::v1', null, UID);
  assert.deepEqual(api.getDrafts(UID), {});
  store.set('statlens_drafts_v1', '{hỏng');
  assert.deepEqual(api.getDrafts(UID), {});
});

test('A: gợi ý ôn đến hạn dùng cùng đường dẫn lượt ôn', () => {
  const l = getMicroLesson('ch01-counting');
  doReview(l, new Date(2026, 0, 1));
  const progress = api.getStudentProgress(UID);
  const [due] = recommendNextActions({ progress, graph: buildKnowledgeGraph(), asOfDate: new Date(2026, 0, 5) }).filter((r) => r.kind === 'due-review');
  assert.equal(due.href, reviewHref(l, progress.lens));
  assert.match(due.href, /\/S\/on\/2026-01-02\.\d+\.1$/);
});

/* ---------- B: lộ đáp án ---------- */

/** Đọc số dạng 0,2 · 1/5 · 20% · 9.500 về cùng một giá trị. */
const values = (text) => (String(text).replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?(?:\/\d+(?:,\d+)?)?%?/g) || []).map((raw) => {
  const [a, b] = raw.replace('%', '').replace(/,/g, '.').split('/').map(Number);
  return (b ? a / b : a) / (raw.endsWith('%') ? 100 : 1);
});
const leaks = (item) => {
  const [first] = formPhases(item);
  const given = values(item.prompt);
  // Đối số của hàm như P(đúng 1 lỗi) hay f(0,5) là câu hỏi, không phải kết quả; ngoặc thường vẫn bị xét.
  const strip = (s) => s.replace(/(?<=[\p{L}ₓ])\([^()]*\)/gu, '');
  const shown = first.map((f) => strip(strip(String(f.label))));
  return first.filter((f) => !f.options).filter((f) => shown.flatMap(values)
    .some((v) => Math.abs(v - f.answer) <= Math.max(f.tolerance || 0, 1e-6) && !given.some((g) => Math.abs(g - v) < 1e-9)));
};
const fake = (label, prompt = 'Nhóm có 200 ảnh.') => ({ prompt, fields: [{ id: 'p', label: 'Tỷ lệ lỗi', answer: 0.2, tolerance: 0.001 }, { id: 'q', label, answer: 7 }] });

test('B: bộ dò bắt 0,2; 1/5; 20% và không báo nhầm dữ kiện trong đề', () => {
  ['Nhóm thiếu sáng (20% lỗi)', 'Nhóm lỗi 1/5', 'Nhóm lỗi 0,2'].forEach((label) => assert.equal(leaks(fake(label)).length, 1, label));
  assert.equal(leaks(fake('Số lỗi với mức 20%', 'Đề cho mức 20%.')).length, 0);
  assert.equal(leaks(fake('Số ảnh')).length, 0);
});

test('B: 126 nhiệm vụ, mọi đề ôn và checkpoint không lộ đáp số trước khi chốt phần tính', () => {
  const tasks = lessons.flatMap((l) => [l.solve.caseQuestion, ...reviewPool(l).map((t) => t.item)]);
  const checkpoints = Object.values(CHAPTER_PLANS).flatMap((p) => p.checkpoint.items).filter((i) => i.fields);
  assert.ok(tasks.length >= 126);
  assert.deepEqual([...tasks, ...checkpoints].filter((i) => leaks(i).length).map((i) => `${i.id}/${i.variantId}`), []);
});

test('B: câu chọn chỉ mở sau phần tính; nhãn phần tính không gọi tên phương pháp phải chọn', () => {
  lessons.forEach((l) => ['transferQuestion', 'freshVariant'].forEach((key, i) => {
    const [first, ...rest] = formPhases(withRubric(l.code, l.solve[key], `s${i + 2}`));
    const later = rest.flat();
    if (first[0].options) return;
    assert.ok(first.every((f) => !f.options) && later.every((f) => f.options), l.code);
    // Lộ khi nhãn phần tính nêu đúng phương án đúng mà không nêu phương án nào khác.
    const shown = first.map((f) => f.label).join(' | ');
    later.filter((f) => f.answer.length > 4 && shown.includes(f.answer)).forEach((f) => assert.ok(
      f.options.some((o) => o !== f.answer && shown.includes(o)), `${l.code} ${key}: “${f.answer}”`));
  }));
  const { t } = getMicroLesson('ch01-conditional').anchor;
  assert.doesNotMatch(t.join(' '), /20%|0,2|1\/5/);
});

/* ---------- C: thống kê lỗi ---------- */
const err = (id, type, chapterId = 1) => ({ id, type, chapterId });

test('C: đồng hạng nêu đủ, ít dữ liệu không kết luận, một lượt nhiều lỗi đếm một lượt sai', () => {
  assert.equal(errorSummary({}).state, 'none');
  const few = errorSummary({ errorRecords: [err('a', 'K'), err('b', 'C')] });
  assert.equal(few.state, 'few');
  assert.match(errorHeadline(few), /K và C.*Chưa đủ dữ liệu/);
  const tie = errorSummary({ errorRecords: ['K', 'K', 'C', 'C', 'T', 'T'].map((t, i) => err(`e${i}`, t)) });
  assert.equal(tie.state, 'tie');
  assert.equal(errorHeadline(tie), 'K, C và T xuất hiện ngang nhau, mỗi loại 2 lần (6 lỗi trong 6 lượt sai).');
  const lead = errorSummary({ errorRecords: [err('err-1767225600000', 'K'), err('err-1767225600000-1', 'C'), err('c', 'K'), err('d', 'K'), err('err-sv06-1', 'K')] });
  assert.equal(lead.state, 'leader');
  assert.deepEqual([lead.errors, lead.attempts, lead.top], [MIN_ERRORS, 4, 4]);
});

/* ---------- D: việc nên làm ---------- */
test('D: người mới → CH00; ôn đến hạn trước nháp, nháp trước bài gần nhất; tối đa hai lối', () => {
  const chapters = [{ id: 1, title: 'A', exercises: [] }, { id: 2, title: 'B', exercises: [] }];
  const base = { completedChapters: [], completedExercises: [], chapterProgress: {}, unlockedChapter: 1, lens: {} };
  const run = (p, extra = {}) => nextMoves({ ...base, ...p }, { find: getMicroLesson, chapters, reviewHref, ...extra });
  assert.equal(run({}).primary.kind, 'start');
  const lens = { attempts: [{ lessonId: 'ch01-counting' }], lastLocation: { 1: { lessonId: 'ch01-event-algebra', step: 'N', updatedAt: '2026-01-02' } } };
  const drafts = { q: { lessonId: 'ch01-counting', chapterId: 1, href: '#x', at: '2026-01-01' } };
  const due = [{ lessonId: 'ch01-sample-space', nextDueDate: '2026-01-01' }];
  assert.deepEqual([run({ lens }, { drafts, due })].map((m) => [m.primary.kind, m.secondary.kind]), [['review', 'draft']]);
  assert.deepEqual([run({ lens }, { drafts })].map((m) => [m.primary.kind, m.secondary.kind]), [['draft', 'last']]);
  assert.equal(run({ lens }).primary.kind, 'last');
  const same = [{ lessonId: 'ch01-event-algebra', nextDueDate: '2026-01-01' }];
  assert.notEqual(run({ lens }, { due: same }).secondary?.kind, 'last', 'lối phụ không lặp lại bài cần ôn');
  // Còn chương chưa đạt thì không được nói “đã đạt ngưỡng ôn thi của mọi chương”.
  const kinds = (p) => { const m = run(p); return [m.primary, m.secondary].filter(Boolean).map((x) => x.kind); };
  assert.ok(!kinds({ completedChapters: [1], unlockedChapter: 2, completedExercises: ['x'] }).includes('exam'));
  assert.ok(kinds({ completedChapters: [1, 2], unlockedChapter: 2, completedExercises: ['x'] }).includes('exam'));
});

test('S2/S3 không dùng lại bộ số liệu của case mở đầu', () => {
  const data = (q) => new Set((q.prompt.match(/\d+(?:[.,]\d+)?/g) || []).filter((n) => n.length > 1));
  lessons.forEach((l) => ['transferQuestion', 'freshVariant'].forEach((key) => {
    const [opening, own] = [data(l.solve.caseQuestion), data(l.solve[key])];
    const shared = [...own].filter((n) => opening.has(n));
    assert.ok(own.size < 3 || shared.length <= own.size * 0.6, `${l.code} ${key}: ${shared}`);
  }));
});

/* ---------- Bước E ---------- */
test('E: 42 bài, câu “đại lượng nào đổi” chấm từ mô hình, không dựa vào độ dài chữ', () => {
  lessons.forEach((l) => {
    const c = l.anchor;
    assert.ok(changedRows(c, defaults(c)).every((r) => !r.changed), l.code);
    const moved = reviewPool(l).map((t) => t.item.params).find(Boolean);
    const rows = changedRows(c, moved);
    const now = new Map(runCase(c, moved).out);
    rows.forEach((r) => assert.equal(r.changed, !now.has(r.label) || Math.abs(now.get(r.label) - r.before) > 1e-9, l.code));
    assert.ok(rows.some((r) => r.changed), l.code);
  });
});

test('Tham số phân phối do quản trị viên nhập phải được escape', () => {
  const html = readFileSync(new URL('../pages/admin/admin-distribution-config.html', import.meta.url), 'utf8');
  assert.match(html, /escapeHtml\(\(?d\.params( \|\| \[\]\))?\.join/);
  assert.doesNotMatch(html, /\$\{\(?d\.params( \|\| \[\]\))?\.join/);
});
