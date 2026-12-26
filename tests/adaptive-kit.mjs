// Lõi Adaptive Solve nối với kho thật, dùng chung cho các tệp test.
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.sessionStorage = globalThis.localStorage;

const api = await import('../js/api.js');
const { CHAPTER_PLANS, getMicroLesson } = await import('../js/modules/curriculum/registry.js');
const { createAdaptive, stageOf, normalizeState, LADDERS } = await import('../js/modules/adaptive/engine.js');
const { catalogFor, isAuthored, AUTHORED_IDS: AUTHORED } = await import('../js/modules/adaptive/catalog.js');
const { materialize, fingerprintOf, makeSelector } = await import('../js/modules/adaptive/select.js');
const { createGrader, withinTolerance, toleranceOf } = await import('../js/modules/adaptive/grade.js');
const { buildSteps } = await import('../js/modules/adaptive/solution.js');
const { createScheduler } = await import('../js/modules/adaptive/schedule.js');
const { renderFigure } = await import('../js/modules/adaptive/fallback.js');
const { diagnoses } = await import('../js/modules/curriculum/s-rubric.js');

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const UID = 'sv-01b';

/** Lõi nối với kho thật như giao diện, đồng hồ giả chỉnh được. */
function mount(lessonId, { uid = UID, day = '2026-03-02' } = {}) {
  const lesson = getMicroLesson(lessonId);
  const box = { day, attempts: [], changes: 0 };
  const parts = catalogFor(lesson);
  const engine = createAdaptive({
    lesson, ...parts, clock: () => new Date(`${box.day}T09:00:00`),
    load: () => api.getAdaptive(lesson.id, uid),
    onChange: (s) => { box.changes += 1; return api.saveAdaptive(lesson.id, s, uid); },
    onAttempt: (a, s) => { box.attempts.push(a); return api.recordLensAttempt({ ...a, adaptive: s }, uid); },
    isSeen: (t) => Boolean(t.questionId && api.getItemExposure(t.questionId, t.variantId, uid))
  });
  return { ...box, box, lesson, engine, ...parts, uid };
}
const rightOf = (step) => (step.options ? step.options.find((o) => o.ok).id : String(step.answer));
const wrongOf = (step, code) => {
  if (step.options) return (step.options.find((o) => !o.ok && o.code === code) || step.options.find((o) => !o.ok)).id;
  const value = (step.wrongs?.find((w) => w.code === code) || step.wrongs?.[0])?.value ?? (step.pct ? (step.answer > 0.5 ? 0.011 : 0.989) : step.answer * 3 + 7);
  return step.pct && value > 1 ? `${value * 100}%` : String(value); // xác suất vượt 1 phải gõ kèm %, nếu không trang hỏi lại đơn vị
};
const put = (m, slot, raw) => { const v = m.engine.view(slot); return m.engine.answer(slot, v.cur.id, v.step.id, raw); };
/** Làm đúng hết đề đang mở. */
const solve = (m, slot) => {
  const v = m.engine.view(slot);
  v.task.steps.slice(v.cur.step).forEach((step, i, all) => { put(m, slot, rightOf(step)); if (i < all.length - 1) m.engine.advance(slot, v.cur.id); });
  return m.engine.view(slot);
};
const fail = (m, slot, code) => { put(m, slot, wrongOf(m.engine.view(slot).step, code)); return m.engine.view(slot); };
const next = (m, slot) => m.engine.next(slot, m.engine.view(slot).cur.id);
const lens = (uid = UID) => api.getStudentProgress(uid).lens;

export { store, api, LADDERS, UID, lessons, AUTHORED, getMicroLesson, stageOf, normalizeState, catalogFor, isAuthored, materialize, fingerprintOf, makeSelector, createGrader, withinTolerance, toleranceOf, buildSteps, createScheduler, renderFigure, diagnoses, mount, rightOf, wrongOf, put, solve, fail, next, lens };
