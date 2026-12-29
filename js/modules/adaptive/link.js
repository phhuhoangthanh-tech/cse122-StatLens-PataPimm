/**
 * API bàn giao cho các đợt nội dung: một câu đang mở ↔ 13 trường liên kết, lấy từ schema có sẵn.
 */
import { precheckFor } from '../curriculum/foundation.js';

/** Tổng trị tuyệt đối các số của đề: dùng để “giảm số” trong cùng một mẫu. */
export const magnitudeOf = (task) => Object.values(task.params || {}).flat().filter((v) => typeof v === 'number').reduce((s, v) => s + Math.abs(v), 0);

const NEXT = { open: 'answer', review: 'next-step', done: 'new-example', wrong: 'new-example' };

export const linkOf = (lesson, { state, cur, task, step, last }) => ({
  lessonId: lesson.id,
  skillId: cur.focus || task.template.skills[0] || lesson.objectiveId,
  contextId: task.template.context,
  prerequisites: [precheckFor(lesson.id)?.lesson].filter(Boolean),
  introducedSymbols: lesson.navigate?.symbols || [],
  visualId: `${task.template.id}:${cur.step}`,
  taskId: task.template.id,
  seed: task.seed,
  attemptId: cur.id,
  stepId: step.id,
  supportLevel: cur.support,
  errorEvidence: last && !last.ok ? { code: last.code, certain: last.certain, evidence: last.evidence, answer: last.shown } : null,
  nextAction: cur.status === 'wrong' && state.needN ? 'review-N' : NEXT[cur.status]
});
