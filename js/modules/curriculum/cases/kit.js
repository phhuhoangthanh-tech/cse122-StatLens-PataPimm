/**
 * Khung dữ liệu case mở đầu (dữ liệu giả lập học tập). Một case dùng chung cho L, E, N và S1:
 * `run(p)` là nguồn duy nhất của số liệu, hình và đáp án.
 */
import { T, B, R, D, P, I, F, G } from '../../visual-lens/examples.js';
import { combinations } from '../../lens-math.js';
import { normalCDF, studentTCDF, studentTQuantile } from '../../distribution.js';

export { T, B, R, D, P, I, F, G, combinations as C, normalCDF as Phi, studentTCDF as tCDF, studentTQuantile as tQ };

export const vi = (v, d = 4) => (Number.isFinite(v) ? String(Number(v.toFixed(d))).replace('.', ',') : 'không xác định');
/** Ô kết quả: che bằng '?' tới khi một bước giải tô tới. */
export const q = (v, d = 4) => `=${vi(v, d)}`;
export const sum = (list) => list.reduce((s, v) => s + v, 0);
export const mean = (list) => sum(list) / list.length;
export const need = (ok, message) => { if (!ok) throw new RangeError(message); };
export const slide = (key, label, min, max, step, value) => ({ key, label, min, max, step, value });
export const defaults = (c) => Object.fromEntries(c.in.map((s) => [s.key, s.value]));
export const runCase = (c, params = defaults(c)) => c.run(params);
