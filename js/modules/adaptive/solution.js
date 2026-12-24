/** Lời giải theo từng chặng ngắn. Chỉ nói về câu vừa chốt, không nhắc đáp số của câu sau. */
export const STAGES = [['given', 'Dữ kiện'], ['region', 'Nhìn vào hình'], ['rule', 'Quy tắc và điều kiện'], ['calc', 'Thay số'], ['argue', 'Lập luận'],
  ['counter', 'Phản ví dụ'], ['answer', 'Đáp số'], ['meaning', 'Ý nghĩa'], ['check', 'Tự kiểm']];

/** Phần hình được phép thấy: dữ kiện đề đã cho (`start`) và những gì các câu trước đã mở. */
const opened = (task, index) => [task.start, ...task.steps.slice(0, index).map((s) => s.hl)].filter(Boolean);

/** HOF: `renderFigure(fig, { current, history, steps })` vẽ hình đồng bộ với từng chặng. */
export const buildSteps = (renderFigure) => (task, index, { over = false } = {}) => {
  const step = task.steps[index];
  // `later`: phần sẽ làm lộ câu kế tiếp, chỉ hiện khi đề này đã khép lại.
  const explain = { ...step.explain, ...(over || index === task.steps.length - 1 ? step.later : {}) };
  const history = opened(task, index);
  const steps = task.steps.map((s) => s.hl).filter(Boolean);
  const texts = STAGES.filter(([key]) => explain[key]).map(([key, title]) => ({ key, title, text: explain[key] }));
  const lookAt = Math.max(0, texts.findIndex((s) => s.key === 'region'));
  return texts.map((s, i) => ({ ...s, figure: () => renderFigure(task.fig, i < lookAt ? { history, steps } : { current: step.hl || '', history, steps }) }));
};

/** Hình lúc chưa trả lời: chỉ những phần các câu trước đã mở. */
export const openFigure = (renderFigure) => (task, index) => renderFigure(task.fig, {
  history: opened(task, index), steps: task.steps.map((s) => s.hl).filter(Boolean)
});
