/**
 * Adaptive Solve: làm bài → chốt → phản hồi → luyện mới hoặc ôn N → tự giải → kiểm tra trễ.
 * Lõi không chạm DOM hay LocalStorage. Bên ngoài đưa vào callback: load, onChange, onAttempt, clock, isSeen.
 */
import { createGrader, withinTolerance } from './grade.js';
import { createDiagnoser, probesFor, COMMON_ERRORS } from './diagnose.js';
import { makeSelector, isFresh, isApt, rankTask, candidatesOf, materialize, hashText } from './select.js';
import { createScheduler } from './schedule.js';
import { magnitudeOf } from './link.js';
import { DIMENSIONS } from '../curriculum/s-rubric.js';

/** Sai lần thứ mấy thì đổi cách hỗ trợ. Lỗi tính được nương hơn vì chưa chắc là hổng khái niệm. */
export const DEFAULT_LADDER = { contrast: 2, split: 3, theory: 4, base: 5 };
export const LADDERS = { arith: { contrast: 3, split: 4, theory: 6, base: 8 }, unit: { contrast: 3, split: 4, theory: 6, base: 8 } };
/** Cách ra đề ở mỗi nấc; sau nấc theory người học phải xem lại cặp N trước. */
const STAGE = { peer: { support: 'solo' }, contrast: { support: 'contrast' }, split: { support: 'split' }, theory: { support: 'contrast', needN: true }, base: { support: 'base', rest: true } };
const FADE = { base: 'split', split: 'contrast', contrast: 'solo', solo: 'solo' };
const NEAR = { S1: ['S1', 'S2'], S2: ['S2', 'S1', 'S3'], S3: ['S3', 'S2'], review: ['S3', 'S2'], any: ['any'] };
const CAPS = { log: 60, seen: 160, contexts: 6 };

export const stageOf = (count, ladder = DEFAULT_LADDER) => ['base', 'theory', 'split', 'contrast'].find((k) => count >= ladder[k]) || 'peer';

const isObject = (x) => x && typeof x === 'object' && !Array.isArray(x);
const list = (x) => (Array.isArray(x) ? x : []);
/** Dữ liệu cũ hoặc hỏng: điền phần thiếu, giữ phần còn dùng được. */
export const normalizeState = (raw) => {
  const s = isObject(raw) ? raw : {};
  return {
    v: 1, seq: Number(s.seq) || 0, below: isObject(s.below) ? s.below : null,
    slots: isObject(s.slots) ? s.slots : {}, streaks: isObject(s.streaks) ? s.streaks : {}, uses: isObject(s.uses) ? s.uses : {},
    seen: list(s.seen), contexts: list(s.contexts), run: list(s.run), log: list(s.log),
    support: FADE[s.support] ? s.support : 'solo', focus: s.focus || '', needN: s.needN || '', repair: s.repair === true,
    mastery: isObject(s.mastery) ? s.mastery : { state: 'none' }
  };
};

export function createAdaptive({
  lesson, catalog, errors = {}, ladders = LADDERS, compare = withinTolerance, clock = () => new Date(), recallDays,
  load, onChange, onAttempt = () => {}, isSeen = () => false
}) {
  const grade = createGrader(compare);
  const diagnose = createDiagnoser(compare);
  const pickApt = makeSelector(isApt, rankTask);
  const pickAny = makeSelector(isFresh, rankTask);
  const schedule = createScheduler(clock, recallDays);
  const errorInfo = (code) => errors[code] || COMMON_ERRORS[code] || COMMON_ERRORS.unsure;
  const byId = Object.fromEntries(catalog.map((t) => [t.id, t]));
  const read = () => normalizeState(load());

  const taskOf = (ref) => (ref && byId[ref.templateId] ? materialize(byId[ref.templateId], ref.seed, ref.support) : null);
  /** Mẫu đã sửa nội dung thì dấu vân tay lệch: bỏ đề cũ, không tính là sai. */
  const live = (ref) => { const task = taskOf(ref); return task && task.fp === ref.fp && (task.template.version || 1) === (ref.version || 1) ? task : null; };

  /* ---------- Chọn đề ---------- */
  const pick = (state, slot, support, focus) => {
    const held = Object.values(state.slots).flatMap((s) => [s.cur, s.next]).filter(Boolean).map((r) => r.fp);
    const ctx = { level: slot, focus, root: errorInfo(focus).root, seen: [...state.seen, ...held], contexts: state.contexts, uses: state.uses, repair: state.repair, below: state.below, catalog, isSeen };
    const near = NEAR[slot] || NEAR.any;
    const wide = support !== 'solo' || slot === 'review';
    const first = [...(support === 'base' ? [['F']] : []), wide ? near : near.slice(0, 1), near];
    // Đúng cấp, đúng lỗi, khác bối cảnh trước; cạn thì nới sang cấp gần, rồi bài nền, rồi bài dự phòng đã kiểm. Không lặp đề cũ.
    const wider = [...first, ['S1', 'S2', 'S3'], ['F']];
    const passes = [...wider.map((levels) => [levels, pickApt]), ...[...wider, ['any']].map((levels) => [levels, pickAny])];
    const once = passes.filter(([levels, by], i) => passes.findIndex(([l, b]) => b === by && String(l) === String(levels)) === i);
    // Mỗi mẫu chỉ sinh đề một lần cho cả các lượt nới.
    const made = {};
    const from = (levels) => catalog.filter((t) => levels.includes(t.level)).flatMap((t) => (made[t.id] ||= candidatesOf([t], state.uses, support)));
    const found = once.reduce((task, [levels, select]) => task || select(from(levels), ctx), null);
    // Cấp này không còn bài nền phù hợp: vẫn hỗ trợ nhiều nhất bằng cách chia nhỏ quyết định, không gọi nhầm là bài nền.
    const given = support === 'base' && found?.template.level !== 'F' ? 'split' : support;
    return found && { templateId: found.template.id, seed: found.seed, version: found.template.version || 1, support: given, focus, fp: found.fp };
  };
  const setSlot = (state, slot, part) => ({ ...state, slots: { ...state.slots, [slot]: { ...state.slots[slot], ...part } } });
  const prepare = (state, slot) => {
    const cleared = setSlot(state, slot, { next: null });
    return setSlot(cleared, slot, { next: pick(cleared, slot, state.support, state.focus), dry: false });
  };
  const start = (state, slot, ref, rid = '') => {
    if (!ref) return setSlot(state, slot, { cur: null, next: null, dry: true });
    const template = byId[ref.templateId];
    // Mã lượt gắn cả thời điểm mở: nếu trạng thái luyện bị mất và đếm lại từ đầu, lượt mới không trùng mã với lịch sử cũ.
    const seq = state.seq + 1;
    return setSlot({
      ...state, seq,
      seen: [...state.seen, ref.fp].slice(-CAPS.seen), contexts: [...state.contexts, template.context].slice(-CAPS.contexts),
      uses: { ...state.uses, [ref.templateId]: ref.seed + 1 }
    }, slot, { cur: { ...ref, id: `ad-${lesson.id}-${seq}-${hashText(`${ref.fp}|${schedule.now()}`).toString(36)}`, step: 0, status: 'open', answers: [], hints: 0, flags: [], at: schedule.now(), ...(rid ? { rid } : {}) }, next: null, dry: false });
  };

  /* ---------- Ghi kết quả ---------- */
  const logged = (state, slot, task, cur, step, entry) => ({
    ...state,
    log: [...state.log.filter((l) => !(l.attemptId === cur.id && l.stepId === step.id)), {
      attemptId: cur.id, stepId: step.id, lessonId: lesson.id, objective: lesson.objectiveId, level: task.template.level, slot,
      templateId: task.template.id, seed: task.seed, fp: task.fp, version: task.template.version || 1, support: cur.support, main: !task.small, at: schedule.now(), ...entry
    }].slice(-CAPS.log)
  });
  const helpFlags = (task, cur) => [cur.support !== 'solo' && `support-${cur.support}`, task.practiced && 'practiced', ...cur.flags].filter(Boolean);
  /** K/C/T của lượt: câu đúng cho true, loại lỗi vừa mắc cho false, loại chưa hỏi để null. */
  const rubricFor = (task, cur, failed) => Object.fromEntries(['K', 'C', 'T'].map((dim) => [dim,
    dim === failed ? false : cur.answers.some((a) => a.ok && task.steps.find((s) => s.id === a.stepId)?.dim === dim) || null]));
  const attemptOf = (state, task, cur, { ok, code = '', dim = '', detail = '', enroll, recall = false }) => ({
    recall,
    attemptId: cur.id, lessonId: lesson.id, chapterId: lesson.chapterId, objectiveId: lesson.objectiveId,
    questionId: task.template.questionId || `ad-${task.template.id}`, variantId: task.template.variantId || task.fp,
    isCorrect: ok, hintCount: cur.hints, assistanceFlags: helpFlags(task, cur), isTransfer: Boolean(task.template.transfer),
    rubric: rubricFor(task, cur, dim), errorCode: code, errorType: DIMENSIONS[dim]?.errorType, detail, topic: lesson.title, holdSchedule: ok && !enroll, nowOverride: schedule.now()
  });

  const succeed = (state, slot, task, cur) => {
    const alone = !cur.hints && !helpFlags(task, cur).length;
    // Bài mở đầu đã được giải ở N: làm lại là luyện tập, không phá chuỗi độc lập đang có.
    const run = alone ? [...state.run, { context: task.template.context, transfer: Boolean(task.template.transfer) }].slice(-2)
      : task.practiced && !cur.hints && cur.support === 'solo' ? state.run : [];
    const [a, b] = run;
    const proven = alone && run.length === 2 && a.context !== b.context && (a.transfer || b.transfer);
    const was = state.mastery.state;
    const mastery = proven && was !== 'provisional' ? { state: 'provisional', at: schedule.today(), due: schedule.recallFrom(), contexts: run.map((r) => r.context) }
      // Vừa qua một mốc nhớ lại: chỉ còn hiện các mốc sau hôm nay.
      : alone && slot === 'review' && was === 'provisional' ? { ...state.mastery, due: state.mastery.due.filter((d) => d > schedule.today()) } : state.mastery;
    const streaks = alone ? Object.fromEntries(Object.entries(state.streaks).filter(([code]) => !task.template.skills.includes(code))) : state.streaks;
    const next = {
      ...state, below: null, run, mastery, streaks, support: alone ? 'solo' : FADE[cur.support], needN: alone ? '' : state.needN,
      focus: alone && !streaks[state.focus] ? '' : state.focus, repair: !alone && Boolean(state.repair)
    };
    return { state: next, attempt: attemptOf(state, task, cur, { ok: true, enroll: mastery.state === 'provisional', recall: slot === 'review' }) };
  };

  const blame = (state, code, task) => {
    const streaks = { ...state.streaks, [code]: (state.streaks[code] || 0) + 1 };
    const stage = stageOf(streaks[code], { ...DEFAULT_LADDER, ...ladders[code] });
    // Lỗi này mới vấp lần đầu: đề kế tiếp của cùng mẫu lấy bộ số nhỏ hơn.
    const below = stage === 'peer' && task ? { id: task.template.id, size: magnitudeOf(task) } : null;
    return { ...state, below, streaks, focus: code === 'unsure' ? state.focus : code, support: STAGE[stage].support, needN: STAGE[stage].needN ? code : '', stage, repair: true };
  };

  /** Mọi thao tác đọc lại dữ liệu mới nhất trước, nên nhấn đúp hoặc hai thẻ không ghi trùng. */
  const act = (slot, attemptId, ready, work) => {
    const state = read();
    const cur = state.slots[slot]?.cur;
    const task = live(cur);
    if (!task || cur.id !== attemptId || !ready(cur)) return { ignored: true };
    return work(state, cur, task) || {};
  };
  const commit = (state, attempt) => { const saved = attempt ? onAttempt(attempt, state) : onChange(state); return { saved: saved !== false && saved !== null }; };

  const api = {
    /** Mở một nhiệm vụ: giữ nguyên đề đang dở hoặc đang xem lời giải; chỉ tạo đề khi chưa có. */
    open(slot, { rid = '' } = {}) {
      const state = read();
      const { cur, next } = state.slots[slot] || {};
      const keep = live(cur) && (slot !== 'review' || cur.rid === rid || ['open', 'review'].includes(cur.status));
      if (keep) return api.view(slot);
      const base = setSlot(state, slot, { cur: null });
      const ref = live(next) ? next : pick(base, slot, state.support, state.focus);
      commit(start(base, slot, ref, rid));
      return api.view(slot);
    },
    view(slot) {
      const state = read();
      const { cur = null, next = null, dry = false } = state.slots[slot] || {};
      const task = live(cur);
      const last = cur?.answers.at(-1) || null;
      return { state, cur, task, step: task?.steps[cur.step] || null, last, hasNext: Boolean(live(next)), next: live(next), dry, nextDue: schedule.nextDue(state.mastery.due) };
    },
    answer(slot, attemptId, stepId, raw) {
      return act(slot, attemptId, (cur) => cur.status === 'open', (state, cur, task) => {
        const step = task.steps[cur.step];
        if (step.id !== stepId) return { ignored: true };
        const graded = grade(step, raw);
        if (graded.status !== 'ok') return { message: graded.message };
        if (graded.ok) {
          const answers = [...cur.answers, { stepId, raw: String(raw), ok: true, shown: graded.shown }];
          const done = cur.step === task.steps.length - 1;
          const now = { ...cur, answers, status: done ? 'done' : 'review' };
          const noted = logged(setSlot(state, slot, { cur: now }), slot, task, cur, step, { answer: String(raw), ok: true });
          if (!done) return { ok: true, ...commit(noted) };
          const { state: won, attempt } = succeed(noted, slot, task, now);
          return { ok: true, done, ...commit(prepare(won, slot), attempt) };
        }
        const found = diagnose(step, graded);
        const dim = found.certain ? errorInfo(found.code).dim || step.dim : step.dim;
        const now = { ...cur, status: 'wrong', answers: [...cur.answers, { stepId, raw: String(raw), ok: false, shown: graded.shown, code: found.code, certain: found.certain, evidence: found.evidence, why: found.why }] };
        const failed = blame({ ...state, run: [], mastery: state.mastery.state === 'provisional' ? { ...state.mastery, state: 'reopened' } : state.mastery }, found.code, task);
        const noted = logged(setSlot(failed, slot, { cur: { ...now, stage: failed.stage } }), slot, task, cur, step, { answer: String(raw), shown: graded.shown, ok: false, errorCode: found.code, certain: found.certain, evidence: found.evidence });
        // Sai ở quyết định nhỏ của bài chia bước: chỉ đổi cách luyện, không ghi thêm một lỗi vào Error DNA.
        const attempt = task.small ? null : attemptOf(noted, task, now, { recall: slot === 'review', ok: false, code: found.certain ? found.code : '', dim, detail: `${step.ask} Trả lời: ${graded.shown}. ${found.certain ? errorInfo(found.code).label : 'Chưa xác định nguyên nhân'}.` });
        return { ok: false, ...commit(prepare(noted, slot), attempt) };
      });
    },
    /** Câu phân biệt: người học cho biết đã làm thế nào; chỉ khi đó giả thuyết mới thành tên lỗi. */
    probe(slot, attemptId, code) {
      return act(slot, attemptId, (cur) => cur.status === 'wrong' && cur.answers.at(-1).certain === false && !cur.answers.at(-1).probed, (state, cur, task) => {
        const last = { ...cur.answers.at(-1), code, probed: true, evidence: code === 'unsure' ? 'none' : 'self-report' };
        const { unsure = 1, ...others } = state.streaks;
        const base = { ...state, streaks: unsure > 1 ? { ...others, unsure: unsure - 1 } : others };
        const named = code === 'unsure' ? state : blame(base, code, task);
        const noted = logged(setSlot(named, slot, { cur: { ...cur, answers: [...cur.answers.slice(0, -1), last], stage: named.stage || cur.stage } }), slot, task, cur, task.steps[cur.step], { answer: last.raw, shown: last.shown, ok: false, errorCode: code, certain: false, evidence: last.evidence });
        return commit(prepare(noted, slot));
      });
    },
    /** Sang câu kế tiếp của cùng một đề. */
    advance: (slot, attemptId) => act(slot, attemptId, (cur) => cur.status === 'review', (state, cur) => commit(setSlot(state, slot, { cur: { ...cur, step: cur.step + 1, status: 'open' } }))),
    hint: (slot, attemptId) => act(slot, attemptId, (cur) => cur.status === 'open' && cur.hintAt !== cur.step, (state, cur) => commit(setSlot(state, slot, { cur: { ...cur, hints: cur.hints + 1, hintAt: cur.step } }))),
    /** Đang làm dở mà mở lý thuyết: lượt này có hỗ trợ. */
    peek: (slot) => {
      const id = read().slots[slot]?.cur?.id;
      return id ? act(slot, id, (cur) => cur.status !== 'wrong' && cur.status !== 'done' && !cur.flags.includes('viewed-theory'), (state, cur) => commit(setSlot(state, slot, { cur: { ...cur, flags: [...cur.flags, 'viewed-theory'] } }))) : {};
    },
    /** Đã quay lại cặp N: mở bài mới đang chờ. */
    theorySeen: () => { const state = read(); if (state.needN) commit({ ...state, needN: '' }); },
    next(slot, attemptId, rid = '') {
      return act(slot, attemptId, (cur) => ['wrong', 'done'].includes(cur.status), (state) => {
        if (state.needN) return { needN: state.needN };
        const waiting = state.slots[slot].next;
        const ref = live(waiting) ? waiting : pick(state, slot, state.support, state.focus);
        return { exhausted: !ref, ...commit(ref ? start(state, slot, ref, rid) : setSlot(state, slot, { dry: true })) };
      });
    },
    errorInfo, probesFor
  };
  return api;
}
