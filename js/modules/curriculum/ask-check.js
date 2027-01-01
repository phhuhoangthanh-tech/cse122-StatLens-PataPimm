/**
 * Câu tự kiểm tiếp theo: đổi một dữ kiện của thí nghiệm bước E, đáp án do chính bộ tính của bài tính ra.
 * Phương án nhiễu là kết quả của những dữ kiện khác, không phải số bịa.
 */
import { E_SPECS } from './e-specs.js';
import { baseParams, grid } from './e-lab.js';
import { show } from './ask-reason.js';

const valueText = (c, v) => (c.choices ? c.choices[v] : `${show(v)}${c.unit === '%' ? '%' : c.unit ? ` ${c.unit}` : ''}`);

/** Mọi cách đổi đúng một dữ kiện làm `read` đổi so với đề gốc; xen kẽ giữa các dữ kiện. */
function variants(spec, read) {
  const base = baseParams(spec);
  const y0 = read(spec.calc(base));
  const perControl = spec.controls.map((c) => {
    const all = grid(c);
    // Tối đa 6 giá trị rải đều trên thang của mỗi dữ kiện.
    const picks = [...new Set([0, 1, 2, 3, 4, 5].map((i) => all[Math.round((i * (all.length - 1)) / 5)]))];
    return picks.map((v) => ({ c, v, y: read(spec.calc({ ...base, [c.k]: v })) }))
      .filter((x) => Number.isFinite(x.y) && show(x.y) !== show(y0));
  });
  const longest = Math.max(0, ...perControl.map((l) => l.length));
  return { y0, list: Array.from({ length: longest }, (_, i) => perControl.map((l) => l[i]).filter(Boolean)).flat() };
}

/** Kho câu: hỏi kết quả chính trước, rồi tới từng dòng khác của bộ tính có đổi theo dữ kiện. */
function pool(spec) {
  const rows = spec.calc(baseParams(spec)).rows || [];
  const all = [[spec.y, (out) => out.y], ...rows.map(([name], i) => [name, (out) => out.rows?.[i]?.[1]])];
  return all.filter(([name], i) => all.findIndex(([other]) => other === name) === i).flatMap(([name, read]) => {
    const { y0, list } = variants(spec, read);
    return list.map((now) => ({ ...now, name, y0, others: list.map((x) => x.y) }));
  });
}

/** @returns câu cùng khuôn với checkQuestion (id 0 là đáp án đúng), hoặc null nếu bài không đủ biến thể. */
export function variantCheck(lesson, round) {
  const spec = E_SPECS[lesson.code];
  if (!spec) return null;
  const all = pool(spec);
  if (!all.length) return null;
  const now = all[(round - 1) % all.length];
  const wrongs = [...new Map([now.y0, ...now.others].map((y) => [show(y), y])).keys()].filter((t) => t !== show(now.y)).slice(0, 2);
  if (!wrongs.length) return null;
  const story = spec.q.split(/(?<=[.?!])\s+/).filter((s) => !s.endsWith('?')).join(' ') || spec.q;
  const choices = [show(now.y), ...wrongs];
  return {
    text: `${story}\n\nNay chỉ đổi “${now.c.label}” thành ${valueText(now.c, now.v)}, mọi dữ kiện khác giữ như đề gốc. “${now.name}” bằng bao nhiêu?`,
    answer: 0,
    why: spec.rule || spec.holds || '',
    options: choices.map((_, i) => (i + round) % choices.length).map((id) => ({ id, text: choices[id] }))
  };
}
