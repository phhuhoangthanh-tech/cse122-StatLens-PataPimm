/**
 * Bài dự phòng đã kiểm cho mọi ID: case mở đầu, S2, S3 và các bộ dữ kiện sinh từ mô hình của case.
 * Đây không phải bộ 9 mẫu soạn riêng của đợt 01B; bài nào có bộ mẫu riêng thì bộ này chỉ dùng khi đã cạn.
 */
import { reviewPool, fingerprint } from '../curriculum/review.js';
import { runCase, caseSteps } from '../curriculum/cases/index.js';
import { drawFigure } from '../visual-lens/examples.js';
import { num } from '../visual-lens/svg.js';
import { hashText } from './select.js';
import { dimensionOf } from '../curriculum/s-rubric.js';

const stepOf = (item, field, last) => {
  const choice = Array.isArray(field.options);
  const dim = dimensionOf(field);
  return {
    id: field.id, dim, ask: field.label, answer: field.answer, tol: field.tolerance,
    ...(choice ? { options: field.options.map((text, i) => ({ id: `o${i}`, text, ok: text === field.answer, code: dim, why: text === field.answer ? '' : `Khác với kết luận đúng: “${field.answer}”.` })) } : {}),
    hint: 'Viết ra: đề cho gì, hỏi gì, và công thức nào nối hai phần đó.',
    explain: {
      given: 'Đọc lại đề và gạch chân những số thuộc về câu này.',
      region: 'Hình bên cạnh chỉ ghi dữ kiện của đề; ô “?” là phần bạn tự tìm.',
      answer: choice ? field.answer : num(field.answer, 4),
      ...(last ? { meaning: item.explanation } : {})
    },
    whole: item.explanation
  };
};

const templateOf = (lesson, item, figure, practiced) => {
  const prints = fingerprint(item);
  const steps = item.fields.map((f, i) => stepOf(item, f, i === item.fields.length - 1));
  let drawn = '';
  return {
    id: `fb-${item.id}-${item.variantId}`, level: 'any', context: hashText(prints).toString(36), structure: hashText(prints).toString(36), skills: ['K', 'C', 'T'], transfer: Boolean(item.isTransfer), practiced, reused: true,
    questionId: item.id, variantId: item.variantId, sample: {}, valid: () => true,
    build: () => ({ prompt: item.prompt, get fig() { return (drawn ||= figure()); }, steps })
  };
};

export const fallbackCatalog = (lesson) => [
  templateOf(lesson, lesson.solve.caseQuestion, () => drawFigure(runCase(lesson.anchor).fig, { steps: caseSteps(lesson.anchor) }), true),
  ...reviewPool(lesson).map(({ item, figure }) => templateOf(lesson, item, figure, false))
];

/** Hình của bài dự phòng đã là HTML tĩnh; hình của mẫu soạn riêng là dữ liệu. */
export const renderFigure = (fig, options) => (typeof fig === 'string' ? fig : drawFigure(fig, options));
