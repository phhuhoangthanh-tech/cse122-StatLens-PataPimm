/** Khối dựng câu hỏi cho các mẫu soạn riêng. Mẫu chỉ khai báo dữ liệu; mọi đáp số được tính từ tham số. */
import { hashText } from '../select.js';
import { withinTolerance, showValue } from '../grade.js';
import { num } from '../../visual-lens/svg.js';

export const pc = (v, d = 2) => `${num(v * 100, d)}%`;
export const n4 = (v) => num(v, 4);

const pickFrom = (rng, list) => list[Math.floor(rng() * list.length)];
/** HOF: từ mô tả { khóa: [các giá trị] } tạo hàm rút tham số. */
export const drawFrom = (space) => (rng) => Object.fromEntries(Object.entries(space).map(([key, values]) => [key, pickFrom(rng, values)]));
/** Rút vài số gốc rồi suy ra số còn lại, để bộ tham số luôn nằm trong vùng hợp lệ. */
export const drawThen = (space, finish) => (rng) => finish(drawFrom(space)(rng));
export const span = (from, to, by = 1) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => Number((from + i * by).toFixed(6)));

const rotate = (list, by) => list.map((_, i) => list[(i + by) % list.length]);

/** options: [[chữ, mã lỗi hoặc null nếu đúng, vì sao]]. Vị trí phương án đúng đổi theo nội dung. */
export const choice = (id, dim, ask, options, rest) => ({
  id, dim, ask, ...rest,
  answer: options.find(([, code]) => code === null)[0],
  options: rotate(options.map(([text, code, why], i) => ({ id: `o${i}`, text, ok: code === null, code, why })), hashText(ask + options[0][0]) % options.length)
});

/** wrongs: [[mã lỗi, giá trị, đã làm gì, vì sao sai]]; cách làm sai tình cờ ra đúng đáp số thì bỏ. */
export const number = (id, dim, ask, answer, { wrongs = [], ...rest }) => {
  const step = { id, dim, ask, answer, ...rest };
  return { ...step, wrongs: wrongs.map(([code, value, did, why]) => ({ code, value, did, why })).filter((w) => Number.isFinite(w.value) && !withinTolerance(w.value, answer, step)) };
};

/** Các cách sai có số trùng nhau sẽ làm chẩn đoán mơ hồ: bộ tham số tốt phải tách được chúng khỏi đáp số. */
export const apart = (values, gap) => values.every((a, i) => values.every((b, j) => i === j || Math.abs(a - b) > gap));

const withMeaning = (explain, meaning) => (meaning ? { ...explain, meaning } : explain);
/** Câu số viết gọn. x = [dữ kiện, vùng hình, quy tắc, thay số, tự kiểm, ý nghĩa?]; đáp số lấy từ `answer`. */
export const numQ = (id, dim, ask, answer, hl, hint, [given, region, rule, calc, check, meaning], rest = {}) => number(id, dim, ask, answer, {
  hl, hint, ...rest, explain: withMeaning({ given, region, rule, calc, answer: `${showValue(answer, rest)}.`, check }, meaning)
});
/** Câu chọn viết gọn. x = [dữ kiện, vùng hình, quy tắc, lập luận, phản ví dụ, tự kiểm, ý nghĩa?]. */
export const pickQ = (id, dim, ask, options, hl, hint, [given, region, rule, argue, counter, check, meaning]) => choice(id, dim, ask, options, {
  hl, hint, explain: withMeaning({ given, region, rule, argue, counter, answer: `${options.find(([, code]) => code === null)[0]}.`, check }, meaning)
});
