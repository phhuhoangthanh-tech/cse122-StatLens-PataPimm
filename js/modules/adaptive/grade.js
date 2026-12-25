/** Chấm một câu. Kiểm tra nhập liệu trước: trống hoặc sai định dạng không phải là sai. */
import { parseNumericAnswer } from '../visual-lens/core.js';
import { num } from '../visual-lens/svg.js';

/** Sai số công bố của một câu số; số nguyên phải khớp đúng. */
export const toleranceOf = (step) => step.tol ?? (step.pct ? 0.0015 : Number.isInteger(step.answer) ? 1e-9 : Math.max(0.0051, Math.abs(step.answer) * 0.002));
export const withinTolerance = (value, expected, step) => Math.abs(value - expected) <= toleranceOf(step) + 1e-12;

export const showValue = (value, step) => (step.pct ? `${num(value * 100, 2)}%` : `${num(value, 4)}${step.unit ? ` ${step.unit}` : ''}`);
export const inputNote = (step) => (step.pct ? 'Nhập 0,25 hoặc 25% hoặc 1/4. Chấp nhận lệch 0,15 điểm phần trăm.'
  : `${step.unit ? `Đơn vị: ${step.unit}. ` : ''}${toleranceOf(step) < 1e-6 ? 'Nhập số đúng.' : `Chấp nhận lệch ${num(toleranceOf(step), 4)}.`}`);

/** HOF: `compare(giá trị, kỳ vọng, câu)` quyết định thế nào là khớp. */
export const createGrader = (compare) => (step, raw) => {
  const text = String(raw ?? '').trim();
  if (step.options) {
    const option = step.options.find((o) => o.id === text);
    return option ? { status: 'ok', ok: Boolean(option.ok), option, shown: option.text } : { status: 'blank', message: 'Hãy chọn một phương án rồi chốt.' };
  }
  if (!text) return { status: 'blank', message: 'Hãy nhập câu trả lời rồi chốt.' };
  const value = parseNumericAnswer(text);
  if (value === null) return { status: 'format', message: `Máy chưa đọc được “${text}”. ${inputNote(step)}` };
  if (step.pct && !text.endsWith('%') && !text.includes('/') && value > 1) return { status: 'format', message: `“${text}” là số hay phần trăm? Nếu là phần trăm, hãy viết ${text}%.` };
  return { status: 'ok', ok: compare(value, step.answer, step), value, shown: showValue(value, step) };
};
