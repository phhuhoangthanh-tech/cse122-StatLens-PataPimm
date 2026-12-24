/** Bảng tra đi kèm S1 và đề sinh: bước S chỉ có máy tính số học, nên phân vị và diện tích phải cho sẵn trong đề. */
import { normalCDF, studentTCDF, studentTQuantile } from '../../distribution.js';
import { vi } from './kit.js';

const Z95 = 'z₀,₉₇₅ = 1,96; z₀,₉₅ = 1,645';
/** Hai bậc tự do liền nhau: người học phải tự tìm bậc đúng. */
const quantile = (df) => [df, df + 1].map((d) => `t₀,₉₇₅(${d}) = ${vi(studentTQuantile(0.975, d), 3)}`).join('; ');
/** Ba mốc, chỉ một mốc trùng |thống kê| của đề; vị trí mốc đúng đổi theo số liệu để không đoán được. */
const cells = (stat, cell) => {
  const at = Math.abs(stat);
  const room = Math.min(2, Math.floor(at / 0.35));
  const below = Math.round(at * 1000) % 3 % (room + 1);
  return [0, 1, 2].map((i) => at + (i - below) * 0.35).map((v) => cell(Number(v.toFixed(3)))).join('; ');
};
const phi = (z) => cells(z, (v) => `Φ(${vi(v, 3)}) = ${vi(normalCDF(v), 4)}`);
const student = (t, df) => cells(t, (v) => `P(T ≤ ${vi(v, 3)}) = ${vi(studentTCDF(v, df), 4)}`) + `, với T theo Student t, df = ${df}`;
const value = (out, name) => out.find(([label]) => label === name)[1];

const TABLES = {
  4.3: (p, out) => phi(value(out, 'z')),
  6.2: ({ n }) => quantile(n - 1),
  6.3: () => Z95,
  6.4: ({ n }) => quantile(2 * n - 2),
  6.5: () => Z95,
  7.1: ({ z }) => phi(z),
  7.2: ({ n }, out) => student(value(out, 't'), n - 1),
  7.3: ({ n }, out) => student(value(out, 't'), 2 * n - 2),
  7.4: (p, out) => phi(value(out, 'z')),
  7.5: (p, out) => phi(value(out, 'z')),
  8.5: (p, out) => student(value(out, 't'), 3),
  8.6: () => quantile(3)
};

/** Câu “Bảng tra: …” nối vào đề; rỗng khi bài không cần tra. */
export const tableText = (code, params, out) => (TABLES[code] ? ` Bảng tra: ${TABLES[code](params, out)}.` : '');
