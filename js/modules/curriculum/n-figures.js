/**
 * 04I · Hình riêng của CH01 trong phần tự dựng: mỗi vùng là một đại lượng của đúng bài đó.
 * Chỉ vẽ dữ kiện đã cho, không vẽ sẵn đáp án. Không có hình ở đây thì phần dựng dùng thanh chung.
 */
import { esc } from '../visual-lens/svg.js';

const W = 360;
const fmt = (x) => x.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
const state = (keys, lit) => (!lit ? '' : keys.includes(lit) ? ' is-hot' : ' is-cool');
const note = (x, y, text) => `<text x="${x}" y="${y}" font-size="15" style="fill:var(--text)">${esc(text)}</text>`;

/** rows: mỗi hàng là các đoạn [đại lượng, từ, đến, màu] trên cùng một thước; thẳng cột nghĩa là cùng phần tử. */
const rows = (total, list, d, lit) => ({
  h: list.length * 44 + 4,
  body: list.map((row, i) => row.map(([k, from, to, cls]) => {
    const x = (from / total) * (W - 4) + 2;
    return `${note(Math.min(x, W - 80), i * 44 + 14, `${k} = ${fmt(d[k])}`)}<rect x="${x}" y="${i * 44 + 20}" width="${Math.max(3, ((to - from) / total) * (W - 4))}" height="18" class="vl-reg vl-cell-${cls}${state([k], lit)}" data-var="${k}"></rect>`;
  }).join('')).join('')
});

/** Hai tập trên một thước: phần chung j nằm thẳng cột ở cả hai. */
const sets = (d, lit) => rows(d.n || d.a + d.b, [
  ...(d.n ? [[['n', 0, d.n, 'd']]] : []),
  [['a', 0, d.a, 'a']],
  [['j', d.a - d.j, d.a, 'c']],
  [['b', d.a - d.j, d.a - d.j + d.b, 'b']]
], d, lit);

/** Hai đường rời nhau: tỷ trọng mỗi nhóm, rồi phần xét TRONG nhóm đó. */
const paths = (d, [wa, pa], [wb, pb], wA, lit) => {
  const drawn = rows(1, [
    [[wa, 0, wA, 'a'], ...(wb ? [[wb, wA, 1, 'b']] : [])],
    [[pa, 0, wA * d[pa], 'c'], [pb, wA, wA + (1 - wA) * d[pb], 'e']]
  ], d, lit);
  if (wb) return drawn;
  // Chỉ cho w: phần còn lại vẽ nét đứt, không phải một đại lượng để bấm.
  const x = wA * (W - 4) + 2;
  return { ...drawn, body: `${drawn.body}<rect x="${x}" y="20" width="${W - 2 - x}" height="18" fill="none" stroke="currentColor" stroke-dasharray="5 3"></rect>${note(Math.min(x, W - 80), 14, 'còn lại')}` };
};

const cell = (x, y, keys, cls, mark, k, lit) => `<rect x="${x}" y="${y}" width="15" height="15" rx="3" class="vl-reg vl-cell-${cls}${state(keys, lit)}" data-var="${k}"></rect>${mark ? `<text x="${x + 7.5}" y="${y + 12}" font-size="11" text-anchor="middle" style="fill:var(--text);pointer-events:none">${mark}</text>` : ''}`;

const FIGURES = {
  '1.1': [(d, lit) => (d.w !== undefined
    ? paths(d, ['w', 'a'], [null, 'b'], d.w, lit)
    : rows(d.n, [[['n', 0, d.n, 'd']], [['t', 0, d.t, 'a'], ['c', d.t, d.n, 'b']], [['h', 0, d.h, 'c'], ['d', d.t, d.t + d.d, 'e']]], d, lit)),
  'Thanh trên là mọi đơn; hàng dưới là phần nằm trong hàng trên, cùng một thước.'],
  '1.2': [sets, 'Đoạn của j nằm thẳng cột trong cả a lẫn b: cùng những người đó.'],
  '1.3': [(d, lit) => ({
    h: 96,
    body: `${note(2, 14, `n = ${fmt(d.n)} người để chọn`)}${Array.from({ length: d.n }, (_, i) => cell(2 + i * 19, 22, ['n'], 'a', String(i + 1), 'n', lit)).join('')}
      ${['trưởng nhóm', 'ghi lỗi', 'xác nhận'].map((role, i) => `<rect x="${2 + i * 120}" y="50" width="112" height="38" rx="6" fill="none" stroke="currentColor" stroke-dasharray="5 3"></rect>${note(10 + i * 120, 74, role)}`).join('')}`
  }), 'Ba ô là ba vai khác nhau; một người đã nhận vai thì không còn để chọn.'],
  '1.4': [(d, lit) => ({
    h: Math.ceil(d.n / 20) * 18 + 22,
    body: `${note(2, 14, `h = ${fmt(d.h)} ô chữ A, trong n = ${fmt(d.n)} lượt`)}${Array.from({ length: d.n }, (_, i) => cell(2 + (i % 20) * 18, 22 + Math.floor(i / 20) * 18, i < d.h ? ['h', 'n'] : ['n'], i < d.h ? 'c' : 'd', i < d.h ? 'A' : '', i < d.h ? 'h' : 'n', lit)).join('')}`
  }), 'Mỗi ô là một lượt đã quay. Ô trống là lượt không trúng A.'],
  '1.5': [sets, 'n là mọi yêu cầu; j nằm thẳng cột trong cả a lẫn b.'],
  '1.6': [(d, lit) => rows(d.n, [[['n', 0, d.n, 'd']], [['c', 0, d.c, 'a']], [['j', 0, d.j, 'c']]], d, lit),
    'j nằm trong c, c nằm trong n. Số thư rác không có cờ chưa biết nên không vẽ.'],
  '1.7': [sets, 'n là mọi người; j là phần thẳng cột vừa thuộc a vừa thuộc b.'],
  '1.8': [(d, lit) => paths(d, ['wa', 'pa'], ['wb', 'pb'], d.wa, lit), 'Hàng dưới là phần lỗi bên trong từng xưởng, không phải trên cả lô.']
};

/** data: {khóa: [tên, giá trị]} của bước đang dựng. Trả '' nếu bài không có hình riêng. */
export function figure(code, data, lit) {
  if (!FIGURES[code]) return '';
  const [draw, caption] = FIGURES[code];
  const d = Object.fromEntries(Object.entries(data).map(([k, [, v]]) => [k, v]));
  const { h, body } = draw(d, lit);
  return `<figure class="nb-fig"><svg viewBox="0 0 ${W} ${h}" width="100%" style="max-width:640px;cursor:pointer" role="img" aria-label="${esc(`Hình các đại lượng. ${caption}`)}">${body}</svg>
    <figcaption class="sv-hint">${esc(caption)} Bấm một vùng để thêm đại lượng đó vào biểu thức.</figcaption>
    <ul class="vl-legend">${Object.entries(data).map(([k, [label, v]]) => `<li data-bar="${k}"${lit === k ? ' style="outline:2px solid currentColor"' : ''}><code>${esc(k)}</code> ${esc(label)}: <strong>${fmt(v)}</strong></li>`).join('')}</ul></figure>`;
}
