/**
 * Lượt ôn: chọn đề chưa làm cho một mục tiêu. Hàm thuần, không ghi dữ liệu.
 * Thứ tự: đề S2/S3 chưa xem → đề sinh từ mô hình của case với dữ kiện khác → hết đề (làm lại có nhãn, không tính độc lập).
 */
import { runCase, caseSteps, vi } from './cases/index.js';
import { drawFigure } from '../visual-lens/examples.js';
import { withRubric } from './s-rubric.js';
import { S_FIGURES } from './s-figures.js';
import { DRILLS } from './drills.js';

const hash = (text) => [...String(text)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const round = (v) => Number(v.toFixed(6));
const rotate = (list, by) => list.map((_, i) => list[(i + by) % list.length]);
const noDigits = (c) => !/\d/.test(c.join(' '));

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
      // Đáp số quá nhỏ thì sai số chấm nuốt mất nó (nhập 0 cũng đúng), nên bỏ bộ dữ kiện đó.
      const fresh = values.every((v) => Number.isFinite(v) && (v === 0 || Math.abs(v) >= 0.005)) && c.k.some((k, n) => Math.abs(values[n] - base[k][1]) > 1e-6);
      return fresh ? [params] : [];
    } catch { return []; }
  }).filter((p, i, all) => all.findIndex((x) => JSON.stringify(x) === JSON.stringify(p)) === i).slice(0, 4);
}

function generated(lesson, params, n) {
  const c = lesson.anchor;
  const { out } = runCase(c, params);
  const choice = (dim, [label, answer, ...others], at) => ({ id: `rv${dim}`, dim, label, answer, options: rotate([answer, ...others], (n + at) % 3), misconceptionId: '' });
  const changed = c.in.map((s) => `${s.label}: ${vi(params[s.key])}`).join('; ');
  return {
    id: `rv-${lesson.code}`, variantId: `r${n + 1}`, level: 'S2', kind: 'constructed', isTransfer: true, params,
    prompt: `Dữ liệu giả lập. Bối cảnh cũ: ${c.s} Nay dữ kiện đổi thành: ${changed}. Phần không nhắc tới giữ nguyên. Tính lại từ đầu với dữ kiện mới.`,
    fields: [
      ...c.k.map((k, i) => ({ id: `rvK${i}`, dim: 'K', label: out[k][0], answer: out[k][1], tolerance: Math.max(0.0015, Math.abs(out[k][1]) * 0.002), misconceptionId: '' })),
      choice('C', DRILLS[lesson.code].check, 0),
      ...(noDigits(c.t) ? [choice('T', c.t, 1)] : [])
    ],
    explanation: `Làm đúng trình tự của case mở đầu với dữ kiện mới: ${c.k.map((k) => `${out[k][0]} = ${vi(out[k][1])}`).join('; ')}.`
  };
}

/** Mọi đề có thể dùng để ôn một bài, kèm hình dữ kiện của đúng đề đó. */
export function reviewPool(lesson) {
  const c = lesson.anchor;
  const authored = [['transferQuestion', 's2'], ['freshVariant', 's3']].filter(([key]) => lesson.solve[key]).map(([key, slot], i) => ({
    item: withRubric(lesson.code, lesson.solve[key], slot), tab: i + 1, figure: () => drawFigure(S_FIGURES[lesson.code][i])
  }));
  return [...authored, ...variantParams(c).map((params, n) => ({
    item: generated(lesson, params, n), tab: 1, figure: () => drawFigure(runCase(c, params).fig, { steps: caseSteps(c) })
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

/** Mã lượt ôn: đổi khi lịch hoặc số lượt làm của bài đổi, nên mở lại hay mở hai thẻ vẫn cùng một lượt. */
export function reviewIdFor(lessonId, lens = {}) {
  const sched = Object.values(lens.schedules || {}).find((s) => s?.lessonId === lessonId);
  const done = (lens.attempts || []).filter((a) => a.lessonId === lessonId).length;
  return `${sched?.nextDueDate || 'tu-do'}.${sched?.reviewStage || 0}.${done}`;
}

export const reviewHref = (lesson, lens) => `#curriculum/${lesson.chapterId}/lens/${lesson.id}/S/on/${reviewIdFor(lesson.id, lens)}`;
export const reviewAttemptId = (lessonId, reviewId) => `on-${lessonId}-${reviewId}`;
