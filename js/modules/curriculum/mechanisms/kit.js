/** Đồ dùng chung để viết hình cơ chế: vẽ bằng svg.js, số liệu tính tại chỗ hoặc mô phỏng có hạt giống cố định. */
import { cells, bars, plot, table, num, pct } from '../../visual-lens/svg.js';
import { drawFigure, I } from '../../visual-lens/examples.js';
import { createSeededRng } from '../../lens-math.js';
import { normalPDF, normalCDF } from '../../distribution.js';

export { cells, bars, plot, table, num, pct, normalPDF, normalCDF };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const sum = (list) => list.reduce((s, v) => s + v, 0);
export const mean = (list) => sum(list) / list.length;
export const variance = (list) => sum(list.map((v) => (v - mean(list)) ** 2)) / (list.length - 1);
export const g = (label, count, cls, mark, dim = false) => ({ label, count, cls, mark, dim });
export const bar = (label, value, cls = 'a', text) => ({ label, value, cls, ...(text ? { text } : {}) });
export const vline = (x, top, label, cls = 'c') => ({ x1: x, x2: x, y1: 0, y2: top, cls, label, name: label });

/** Khoảng trên trục số kèm bảng cận. rows: [tên, cận dưới, cận trên, điểm giữa] */
export const spans = (rows, refs, label) => drawFigure(I(rows.map(([name, a, b, mid]) => [a, b, name, mid]), refs, label), { all: true })
  + `<details class="vl-data"><summary>Bảng dữ liệu của hình</summary>${table(['Khoảng', 'Cận dưới', 'Cận trên'], rows.map(([name, a, b]) => [name, num(a), num(b)]))}</details>`;

/** Mật độ tần suất dạng bậc thang, dùng làm đường cong của plot(). */
export const histogram = (data, lo, hi, bins) => {
  const w = (hi - lo) / bins;
  const counts = data.reduce((all, v) => {
    const i = Math.floor((v - lo) / w);
    if (i >= 0 && i < bins) all[i] += 1;
    return all;
  }, new Array(bins).fill(0));
  return (x) => (counts[Math.min(bins - 1, Math.max(0, Math.floor((x - lo) / w)))] || 0) / (data.length * w);
};

/** Tính một lần khi cần rồi giữ lại: mô phỏng không chạy lại mỗi lần đổi bước. */
export const once = (make) => {
  let value;
  return () => (value === undefined ? (value = make()) : value);
};
export const rng = createSeededRng;
export const gauss = (next) => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());

/** Đường thẳng bình phương tối thiểu; null khi Sxx = 0. */
export const fit = (pts) => {
  const [mx, my] = [mean(pts.map((p) => p[0])), mean(pts.map((p) => p[1]))];
  const sxx = sum(pts.map(([x]) => (x - mx) ** 2));
  if (!sxx) return null;
  const b = sum(pts.map(([x, y]) => (x - mx) * (y - my))) / sxx;
  const a = my - b * mx;
  const sse = sum(pts.map(([x, y]) => (y - a - b * x) ** 2));
  const sst = sum(pts.map(([, y]) => (y - my) ** 2));
  return { a, b, mx, my, sxx, sse, sst, r2: sst ? 1 - sse / sst : NaN };
};
export const dots = (pts, cls = 'a', name) => pts.map(([x, y]) => ({ x, y, cls, ...(name ? { name } : {}) }));
export const residuals = (pts, { a, b }) => pts.map(([x, y]) => ({ x1: x, x2: x, y1: y, y2: a + b * x, cls: 'e', name: 'phần dư (dọc)' }));
