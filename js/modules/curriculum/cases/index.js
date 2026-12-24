/** 42 case mở đầu và cách gắn vào L, N, S1. Dữ liệu giả lập học tập. */
import part1 from './ch1-2.js';
import part2 from './ch3-5.js';
import part3 from './ch6-8.js';
import { defaults, runCase, vi } from './kit.js';
import { tableText } from './tables.js';

export { runCase, defaults, vi } from './kit.js';
export const CASES = { ...part1, ...part2, ...part3 };

/** Hình của case ở tham số cho trước; `cut` là vùng tô của đường mật độ. */
export const caseSteps = (c) => c.steps.map(([, key]) => key);

/** Đổi chỗ theo mã bài: cố định giữa các lần mở, đáp án đúng không luôn đứng đầu. */
const rotate = (list, by) => list.map((_, i) => list[(i + by) % list.length]);
const seedOf = (code) => [...code].reduce((s, ch) => s + ch.charCodeAt(0), 0);

/** Bước L và S1 của bài dùng đúng case này. Trả bản sao, không sửa dữ liệu gốc. */
export function withCase(lesson) {
  const c = CASES[lesson.code];
  if (!c) return lesson;
  const { out } = runCase(c);
  const seed = seedOf(lesson.code);
  const choice = (dim, [label, answer, ...others], at) => ({ id: `s1${dim}`, dim, label, answer, options: rotate([answer, ...others], (seed + at) % 3), misconceptionId: '' });
  return {
    ...lesson,
    anchor: c,
    locate: {
      ...lesson.locate,
      scenario: c.s,
      decisionQuestion: c.ask,
      predictionPrompt: 'Dự đoán của bạn trước khi tính:',
      predictionOptions: c.pred.map((label, i) => ({ id: `lw-${lesson.code}-${i}`, label, isCorrect: i === 0 })),
      predictionReveal: c.reveal
    },
    solve: {
      ...lesson.solve,
      caseQuestion: {
        id: `lw-s1-${lesson.code}`,
        variantId: 'v1',
        level: 'S1',
        kind: 'constructed',
        prompt: `${c.s} ${c.ask}${tableText(lesson.code, defaults(c), out)}`,
        fields: [
          ...c.k.map((index, i) => ({
            id: `s1k${i}`, dim: 'K', label: out[index][0], answer: out[index][1],
            tolerance: Math.max(0.0015, Math.abs(out[index][1]) * 0.002), misconceptionId: ''
          })),
          choice('C', c.c, 0),
          choice('T', c.t, 1)
        ],
        explanation: `${c.steps.map(([text]) => text).join(' ')} ${c.k.map((i) => `${out[i][0]} = ${vi(out[i][1])}`).join('; ')}.`
      }
    }
  };
}
