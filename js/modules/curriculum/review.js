/**
 * Lượt ôn: chọn đề chưa làm cho một mục tiêu. Hàm thuần, không ghi dữ liệu.
 * Thứ tự: đề S2/S3 chưa xem → đề sinh từ mô hình của case với dữ kiện khác → hết đề (làm lại có nhãn, không tính độc lập).
 */
import { runCase, caseSteps, vi } from './cases/index.js';
import { drawFigure } from '../visual-lens/examples.js';
import { withRubric } from './s-rubric.js';
import { S_FIGURES } from './s-figures.js';
import { tableText } from './cases/tables.js';
import { MICRO_LESSONS_BY_ID, lessonOfObjective } from './registry.js';
import { getDueReviewQueue, normalizeLensState } from '../../api.js';

const hash = (text) => [...String(text)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const round = (v) => Number(v.toFixed(6));
const rotate = (list, by) => list.map((_, i) => list[(i + by) % list.length]);

/** Dấu của hiệu; null khi quá nhỏ để hỏi (không rõ là đổi hay chỉ do làm tròn). */
const direction = (before, after) => {
  const diff = after - before;
  if (Math.abs(diff) < 1e-9) return 0;
  return Number.isFinite(diff) && Math.abs(diff) > 0.001 * Math.max(Math.abs(before), Math.abs(after)) ? Math.sign(diff) : null;
};
const SAY = { 1: 'Lớn hơn', '-1': 'Nhỏ hơn', 0: 'Không đổi' };
/** Phương án sai dùng khi không đủ dữ kiện để đổi theo chiều ngược lại. */
const IDLE = ['Giữ nguyên mọi dữ kiện, chỉ viết kết quả với nhiều chữ số hơn', 'Không có cách nào: kết quả này cố định với mọi dữ kiện'];

/** Mọi cách đổi đúng một dữ kiện khoảng 1/5 miền giá trị; mô hình từ chối thì thử bước ngắn hơn. */
function oneChanges(c, params) {
  return c.in.filter((s) => !(s.max - s.min === 1 && s.step === 1)).flatMap((s) => [1, -1].flatMap((sign) => [5, 10, 20].flatMap((parts) => {
    const step = Math.max(1, Math.round((s.max - s.min) / parts / s.step)) * s.step;
    const to = round(Math.min(s.max, Math.max(s.min, params[s.key] + sign * step)));
    if (to === params[s.key]) return [];
    try {
      const { out } = runCase(c, { ...params, [s.key]: to });
      return [{ key: s.key, change: { [s.key]: to }, text: `${s.label}: ${vi(params[s.key])} → ${vi(to)}`, out }];
    } catch { return []; }
  }).slice(0, 1)));
}

/** Hai câu riêng của từng bộ dữ kiện, đáp án tính lại bằng chính mô hình: C đọc quan hệ, T chọn thay đổi có tác dụng. */
function modelQuestions(c, params, out, n, asked) {
  const moves = oneChanges(c, params);
  const effect = (m, k) => direction(out[k][1], m.out[k][1]);
  const pairs = asked.flatMap((k) => moves.map((m) => ({ m, k, sign: effect(m, k) }))).filter((p) => p.sign !== null);
  const goals = asked.flatMap((k) => [1, -1].map((want) => ({
    k, want, works: moves.filter((m) => effect(m, k) === want), fails: moves.filter((m) => effect(m, k) !== null && effect(m, k) !== want)
  }))).filter((g) => g.works.length);
  if (!pairs.length || !goals.length) return null;

  const { m, k, sign } = pairs[(n * 5 + 1) % pairs.length];
  const [before, now] = [out[k][0], m.out[k][0]];
  const rich = goals.filter((g) => g.fails.length);
  const goal = (rich.length ? rich : goals)[n % (rich.length || goals.length)];
  const right = goal.works[n % goal.works.length];
  const wrong = [...rotate(goal.fails, n).sort((a, b) => Number(a.key === right.key) - Number(b.key === right.key)), ...IDLE.map((text) => ({ text }))].slice(0, 2);
  // Vị trí phương án đúng đổi theo bài và theo đề.
  const moved = rotate([right, ...wrong], (n + hash(c.s)) % 3);
  return {
    fields: [
      { id: 'rvC', dim: 'C', k, change: m.change, misconceptionId: '', options: Object.values(SAY).sort(), answer: SAY[sign],
        label: `Chỉ đổi ${m.text}, các dữ kiện khác giữ nguyên. ${before === now ? `“${before}” mới so với kết quả vừa tính sẽ` : `“${now}” so với “${before}” vừa tính sẽ`}:` },
      { id: 'rvT', dim: 'T', k: goal.k, want: goal.want, actions: moved.map((x) => x.change || null), misconceptionId: '', options: moved.map((x) => x.text), answer: right.text,
        label: `Chỉ được đổi một dữ kiện. Cách nào làm “${out[goal.k][0]}” ${goal.want > 0 ? 'tăng' : 'giảm'}?` }
    ],
    why: `Đổi ${m.text} thì ${now} = ${vi(m.out[k][1])}. Đổi ${right.text} thì ${right.out[goal.k][0]} = ${vi(right.out[goal.k][1])}.`
  };
}

/** Dấu vân tay nội dung: bỏ dấu câu, khoảng trắng và thứ tự phương án, nên đổi mã hoặc đảo phương án vẫn bị coi là đề cũ. */
export const fingerprint = (q) => {
  const norm = (s) => String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return [norm(q.prompt), ...(q.fields || []).map((f) => (f.options ? [...f.options].map(norm).sort().join('/') : round(f.answer)))].join('|');
};

/** Các bộ dữ kiện khác dữ kiện gốc, hợp lệ với mô hình; cố định theo bài. */
export function variantParams(c) {
  const base = runCase(c).out;
  const fractions = [0.35, 0.6, 0.45, 0.75, 0.25, 0.55, 0.15, 0.85, 0.3, 0.7];
  return fractions.flatMap((_, i) => {
    const params = Object.fromEntries(c.in.map((s, j) => {
      const at = fractions[(i + j * 3) % fractions.length];
      return [s.key, s.max - s.min === 1 && s.step === 1 ? s.value : round(s.min + Math.round(((s.max - s.min) * at) / s.step) * s.step)];
    }));
    try {
      const { out } = runCase(c, params);
      const values = c.k.map((k) => out[k][1]);
      // Đáp số quá sát 0, hoặc xác suất quá sát 1, thì sai số chấm nuốt mất nó (đoán 0 hay 1 cũng đúng), nên bỏ bộ dữ kiện đó.
      const nearOne = c.k.some((k, i) => /^(P\(|F\(|p-value)/.test(out[k][0]) && 1 - values[i] < 0.005);
      const fresh = !nearOne && values.every((v) => Number.isFinite(v) && (v === 0 || Math.abs(v) >= 0.005)) && c.k.some((k, n) => Math.abs(values[n] - base[k][1]) > 1e-6);
      return fresh ? [params] : [];
    } catch { return []; }
  }).filter((p, i, all) => all.findIndex((x) => JSON.stringify(x) === JSON.stringify(p)) === i).slice(0, 4);
}

function generated(lesson, params, n) {
  const c = lesson.anchor;
  const { out } = runCase(c, params);
  const { out: base } = runCase(c);
  // Đại lượng không phụ thuộc dữ kiện vừa đổi thì người học đã biết từ S1: không hỏi lại.
  const asked = c.k.filter((k) => out[k][0] !== base[k][0] || Math.abs(out[k][1] - base[k][1]) > 1e-6);
  const reading = modelQuestions(c, params, out, n, asked);
  if (!reading) return [];
  const changed = c.in.map((s) => `${s.label}: ${vi(params[s.key])}`).join('; ');
  return [{
    id: `rv-${lesson.code}`, variantId: `m${n + 1}`, level: 'S2', kind: 'constructed', isTransfer: true, params,
    prompt: `Dữ liệu giả lập. Tình huống: ${c.s} Đề ôn này dùng bộ dữ kiện sau, thay cho số tương ứng trong tình huống: ${changed}. Dữ kiện không có trong bộ này thì lấy theo tình huống. Tính lại từ đầu.${tableText(lesson.code, params, out)}`,
    fields: [
      ...asked.map((k, i) => ({ id: `rvK${i}`, dim: 'K', label: out[k][0], answer: out[k][1], tolerance: Math.max(0.0015, Math.abs(out[k][1]) * 0.002), misconceptionId: '' })),
      ...reading.fields
    ],
    explanation: `Làm đúng trình tự của case mở đầu với dữ kiện mới: ${asked.map((k) => `${out[k][0]} = ${vi(out[k][1])}`).join('; ')}. ${reading.why}`
  }];
}

/** Mọi đề có thể dùng để ôn một bài, kèm hình dữ kiện của đúng đề đó. */
export function reviewPool(lesson) {
  const c = lesson.anchor;
  const authored = [['transferQuestion', 's2'], ['freshVariant', 's3']].filter(([key]) => lesson.solve[key]).map(([key, slot], i) => ({
    item: withRubric(lesson.code, lesson.solve[key], slot), tab: i + 1, figure: () => drawFigure(S_FIGURES[lesson.code][i])
  }));
  return [...authored, ...variantParams(c).flatMap((params, n) => generated(lesson, params, n).map((item) => [params, item])).map(([params, item]) => ({
    item, tab: 1, figure: () => drawFigure(runCase(c, params).fig, { steps: caseSteps(c) })
  }))];
}

/**
 * @param seen (item) => boolean: đã nộp, mở gợi ý hoặc xem lời giải.
 * @returns {{ item, figure, tab, exhausted }} exhausted = không còn đề mới, đây là làm lại.
 */
export function pickReview(lesson, reviewId, seen) {
  const pool = reviewPool(lesson);
  const seenContent = new Set([lesson.solve.caseQuestion, ...pool.map((t) => t.item)].filter(seen).map(fingerprint));
  const fresh = pool.filter((t) => !seenContent.has(fingerprint(t.item)));
  const authored = fresh.filter((t) => !t.item.params);
  const from = authored.length ? authored : fresh.length ? fresh : pool;
  return { ...from[hash(`${lesson.id}${reviewId}`) % from.length], exhausted: !fresh.length };
}

/** Bài mà một lịch ôn trỏ tới; lịch cũ ghi mã checkpoint hoặc đề thi thì tra theo mục tiêu. */
export const lessonOfSchedule = (s) => MICRO_LESSONS_BY_ID[s?.lessonId] || lessonOfObjective(s?.objectiveId);

/** Mọi bài đến hạn, đã gắn bài thật. Tổng quan và Error DNA cùng đếm bằng hàm này. */
export const dueReviews = (progress, now = new Date()) => getDueReviewQueue(progress, { now, limit: Infinity })
  .map((s) => ({ ...s, lesson: lessonOfSchedule(s) })).filter((s) => s.lesson);

/** Mã lượt ôn: đổi khi lịch hoặc số lượt làm của bài đổi, nên mở lại hay mở hai thẻ vẫn cùng một lượt. */
export function reviewIdFor(lessonId, lens = {}) {
  const sched = Object.values(normalizeLensState(lens).schedules).find((s) => lessonOfSchedule(s)?.id === lessonId);
  const done = (lens.attempts || []).filter((a) => a.lessonId === lessonId).length;
  return `${sched?.nextDueDate || 'tu-do'}.${sched?.reviewStage || 0}.${done}`;
}

export const reviewHref = (lesson, lens) => `#curriculum/${lesson.chapterId}/lens/${lesson.id}/S/on/${reviewIdFor(lesson.id, lens)}`;
export const reviewAttemptId = (lessonId, reviewId) => `on-${lessonId}-${reviewId}`;
