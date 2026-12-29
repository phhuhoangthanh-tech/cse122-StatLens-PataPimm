/** Sinh đề từ mẫu và chọn đề kế tiếp. Xác định được: cùng trạng thái luôn ra cùng một đề. */
import { createSeededRng } from '../lens-math.js';
import { magnitudeOf } from './link.js';

export const hashText = (text) => [...String(text)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** Dấu vân tay theo nội dung: cấu trúc, các số và những gì được hỏi. Đổi tên nhân vật hay đảo phương án vẫn là đề cũ. */
export const fingerprintOf = (template, params, steps) => {
  const numbers = Object.values(params).flat().filter((v) => typeof v === 'number').map((v) => Number(v.toFixed(6))).sort((a, b) => a - b);
  return `${template.structure}|${numbers.join(',')}|${steps.map((s) => s.id).join(',')}`;
};

const DRAWS = 30;
/** Seed 0 là bộ số mẫu đã kiểm; seed khác rút trong phạm vi hợp lệ, tối đa 30 lần rồi thôi. */
function paramsFor(template, seed) {
  if (!seed || !template.draw) return seed ? null : template.sample;
  const rng = createSeededRng(hashText(`${template.id}:${seed}`));
  // Dừng ở bộ số hợp lệ đầu tiên, không rút tiếp cho đủ 30.
  return Array.from({ length: DRAWS }).reduce((hit) => {
    if (hit) return hit;
    const p = template.draw(rng);
    return template.valid(p) ? p : null;
  }, null);
}

/** Bước lớn được tách thành các quyết định nhỏ khi cần hỗ trợ. */
const splitSteps = (steps) => steps.flatMap((s) => [...(s.split || []), s]);

export function materialize(template, seed = 0, support = 'solo') {
  const params = paramsFor(template, seed);
  if (!params) return null;
  const built = template.build(params);
  const { prompt, start } = built;
  const canSplit = support === 'split' && built.steps.some((s) => s.split);
  const steps = canSplit ? splitSteps(built.steps) : built.steps;
  // Hình của bài dự phòng chỉ vẽ khi thật sự cần xem.
  return { prompt, start, get fig() { return built.fig; }, steps, params, seed, support, small: canSplit || template.level === 'F', template, practiced: Boolean(template.practiced) && seed === 0, fp: fingerprintOf(template, params, built.steps) };
}

const compareRanks = (a, b) => a.reduce((d, v, i) => d || v - b[i], 0);

/** HOF: `filter` loại đề không hợp lệ hoặc đã gặp; `rank` trả dãy số, nhỏ hơn được ưu tiên. */
export const makeSelector = (filter, rank) => (candidates, ctx) => candidates
  .filter((c) => filter(c, ctx))
  .map((c) => ({ c, order: rank(c, ctx) }))
  .sort((a, b) => compareRanks(a.order, b.order))[0]?.c || null;

export const isFresh = (task, ctx) => !ctx.seen.includes(task.fp) && !ctx.isSeen(task.template);
/** 0: luyện đúng lỗi; 1: luyện lỗi gốc của nó; 2: không liên quan. */
const touch = (task, { focus, root }) => (!focus || task.template.skills.includes(focus) ? 0 : root && task.template.skills.includes(root) ? 1 : 2);
/** “Ví dụ khác”: đang sửa lỗi thì giữ bối cảnh, chỉ đổi dữ kiện; tự làm đúng rồi mới đổi bối cảnh. Luôn luyện đúng lỗi vừa mắc. */
export const isApt = (task, ctx) => isFresh(task, ctx) && (ctx.repair || task.template.context !== ctx.contexts.at(-1)) && (!ctx.focus || touch(task, ctx) < 2);
/** Ưu tiên: chạm đúng lỗi gốc → bối cảnh chưa thấy → gần cấp độ đang làm → mẫu ít dùng → thứ tự soạn. */
export const rankTask = (task, ctx) => [
  touch(task, ctx),
  ctx.below ? Number(!(task.template.id === ctx.below.id && magnitudeOf(task) < ctx.below.size)) : 0,
  ctx.repair ? Number(task.template.context !== ctx.contexts.at(-1)) : ctx.contexts.filter((c) => c === task.template.context).length,
  task.template.level === ctx.level ? 0 : 1,
  ctx.uses[task.template.id] || 0,
  ctx.catalog.indexOf(task.template)
];

export const SEEDS_PER_TEMPLATE = 12;
/** Vài đề kế tiếp của mỗi mẫu; số lần sinh có chặn trên. */
export const candidatesOf = (templates, uses, support) => templates.flatMap((t) => Array.from(
  { length: t.draw ? SEEDS_PER_TEMPLATE : 1 },
  (_, i) => materialize(t, t.draw ? (uses[t.id] || 0) + i : 0, support)
).filter(Boolean));
