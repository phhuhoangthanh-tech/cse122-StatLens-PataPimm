/**
 * 04I · Hình riêng của 42 bài trong phần tự dựng: mỗi vùng là một đại lượng của đúng bài đó.
 * Ở bước ghép chỉ vẽ dữ kiện đã cho, không vẽ sẵn đáp án. Hình “sau khi đổi” chỉ hiện khi đã trả lời đúng.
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

/* ── Mảnh ghép dùng chung ── */
/** Xếp các mảnh {h, body} theo chiều dọc. */
const stack = (...parts) => parts.reduce((all, part) => ({ h: all.h + part.h, body: `${all.body}<g transform="translate(0,${all.h})">${part.body}</g>` }), { h: 0, body: '' });
const rect = (x, y, w, h, cls, k, lit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="vl-reg vl-cell-${cls}${k ? state([k], lit) : ''}"${k ? ` data-var="${k}"` : ''}></rect>`;
const dash = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-dasharray="5 3"></rect>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" ${extra}></line>`;
const text = (value) => ({ h: 20, body: note(2, 14, value) });

/** Mỗi hàng một đại lượng trên cùng một trục: from = to là điểm, khác nhau là đoạn. items: [khóa, từ, đến, màu, nhãn]. */
const axis = (items, lit, { lo, hi } = {}) => {
  const all = items.flatMap(([, from, to]) => [from, to]);
  const min = lo ?? Math.min(0, ...all);
  const max = hi ?? (Math.max(...all, min + 1e-9) || 1);
  const at = (v) => 8 + ((v - min) / (max - min)) * (W - 16);
  return {
    h: items.length * 40 + 4,
    body: `${min < 0 ? line(at(0), 0, at(0), items.length * 40, 'stroke-dasharray="3 3"') : ''}${items.map(([k, from, to, cls, label], i) => {
      const y = i * 40;
      const point = from === to;
      return `${note(Math.max(2, Math.min(min < 0 && from === 0 ? at(0) + 4 : at(from) - 6, W - 8 - label.length * 8.2)), y + 14, label)}${line(8, y + 29, W - 8, y + 29, 'opacity="0.25"')}${rect(point ? at(from) - 7 : at(from), y + 20, point ? 14 : Math.max(3, at(to) - at(from)), point ? 18 : 18, cls, k, lit)}`;
    }).join('')}`
  };
};
const eq = (d, k) => `${k} = ${fmt(d[k])}`;
const bar = (d, k, cls) => [k, Math.min(0, d[k]), Math.max(0, d[k]), cls, eq(d, k)];
const dot = (d, k, cls, label = eq(d, k)) => [k, d[k], d[k], cls, label];

/** n ô, m ô đầu thuộc nhóm đánh dấu. */
const grid = (d, k, lit, marked, mark = '') => {
  const n = d[k];
  const cols = n > 100 ? 40 : 20;
  const size = (W - 4) / cols;
  return {
    h: Math.ceil(n / cols) * size + 24,
    body: `${note(2, 14, marked ? `${eq(d, marked)} trong ${eq(d, k)}` : eq(d, k))}${Array.from({ length: n }, (_, i) => {
      const hit = marked && i < d[marked];
      const x = 2 + (i % cols) * size;
      const y = 20 + Math.floor(i / cols) * size;
      // Ô nhỏ: viền mảnh lại để còn thấy màu ô.
      const box = rect(x, y, size - 2, size - 2, hit ? 'c' : 'd', hit ? marked : k, lit);
      return `${size > 10 ? box : box.replace('<rect ', '<rect style="stroke-width:.5" ')}${hit && mark && size > 14 ? `<text x="${x + size / 2 - 1}" y="${y + size / 2 + 3}" font-size="11" text-anchor="middle" style="fill:var(--text);pointer-events:none">${mark}</text>` : ''}`;
    }).join('')}`
  };
};

/** Các hằng số khác đơn vị: thẻ bấm được, không vẽ theo độ lớn. */
const tags = (d, keys, lit) => ({
  h: 44,
  body: keys.map((k, i) => {
    const w = (W - 4) / keys.length;
    return `${rect(2 + i * w, 6, w - 8, 30, 'b', k, lit)}<text x="${2 + i * w + (w - 8) / 2}" y="26" font-size="15" text-anchor="middle" style="fill:var(--text);pointer-events:none">${esc(eq(d, k))}</text>`;
  }).join('')
});

/* Hình sơ đồ (không theo tỷ lệ) cho câu đổi điều kiện và các bài quy tắc. */
const cols = (label, values) => ({
  h: 92,
  body: `${note(2, 14, label)}${values.map((v, i) => rect(10 + i * ((W - 20) / values.length), 86 - v * 62, (W - 20) / values.length - 6, Math.max(2, v * 62), 'a')).join('')}`
});
const spans = (list) => stack(...list.map(([label, from, to, cls]) => ({ h: 38, body: `${note(2, 14, label)}${line(8, 29, W - 8, 29, 'opacity="0.25"')}${rect(8 + from * (W - 16), 20, Math.max(4, (to - from) * (W - 16)), 18, cls)}` })));
const scatter = (label, points, zero) => ({
  h: 116,
  body: `${note(2, 14, label)}${zero ? line(8, 68, W - 8, 68, 'stroke-dasharray="4 3"') : line(8, 112, W - 8, 112)}${points.map(([x, y, cls = 'a']) => rect(8 + x * (W - 28), 108 - y * 84, 9, 9, cls)).join('')}`
});
const fork = (rowsOf) => stack(...rowsOf.map(([label, marks]) => ({
  h: 30,
  body: `${note(2, 19, label)}${marks.map((ok, i) => `${rect(150 + i * 46, 4, 22, 22, ok ? 'c' : 'd')}<text x="${161 + i * 46}" y="20" font-size="13" text-anchor="middle" style="fill:var(--text)">${ok ? '✓' : '✗'}</text>`).join('')}`
})));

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
  '1.8': [(d, lit) => paths(d, ['wa', 'pa'], ['wb', 'pb'], d.wa, lit), 'Hàng dưới là phần lỗi bên trong từng xưởng, không phải trên cả lô.'],
  '2.1': [(d, lit) => rows(d.n, [[['n', 0, d.n, 'd']], [['g', 0, d.g, 'a']], [['tp', 0, d.tp, 'c']], [['fp', d.g, d.g + d.fp, 'e']]], d, lit),
    'tp nằm trong nhóm rác/gian lận g; fp nằm ngoài g. Cả tp và fp cùng tạo thành nhóm bị gắn cờ.'],
  '2.2': [(d, lit) => stack(tags(d, ['p'], lit), fork([['Lần 1 ✓, lần 2 ✓', [1, 1]], ['Lần 1 ✓, lần 2 ✗', [1, 0]], ['Lần 1 ✗, lần 2 ✓', [0, 1]], ['Lần 1 ✗, lần 2 ✗', [0, 0]]])),
    'Bốn chuỗi có thể xảy ra. X đếm số dấu ✓ trong một chuỗi.'],
  '2.3': [(d, lit) => axis([['L', 0, d.L, 'd', eq(d, 'L')], dot(d, 'a', 'c'), dot(d, 'b', 'e')], lit, { lo: 0, hi: d.L }),
    'Thanh L là cả miền; a và b là hai đầu khoảng đang hỏi trên cùng trục.'],
  '2.4': [(d, lit) => rows(d.n, [[['n', 0, d.n, 'd']], [['m', 0, d.m, 'a']], [['d', d.m, d.m + d.d, 'b']]], d, lit),
    'm và d là hai ô “mua” rời nhau trong n khách.'],
  '2.5': [(d, lit) => rows(d.n, [[['n', 0, d.n, 'd']], [['r', 0, d.r, 'a']], [['j', 0, d.j, 'c']], [['c', 0, d.c, 'b']]], d, lit),
    'j nằm trong hàng r. c tính cả người mua ngoài hàng này, không cùng cột với r.'],
  '3.1': [(d, lit) => stack(axis([dot(d, 'x', 'a'), dot(d, 'y', 'b')], lit), axis([bar(d, 'p', 'a'), bar(d, 'q', 'b')], lit, { lo: 0, hi: 1 })),
    'Hai điểm trên trục tiền; hai thanh dưới là khối lượng xác suất đặt tại từng điểm.'],
  '3.2': [(d, lit) => axis([dot(d, 'a', 'a'), dot(d, 'm', 'd'), dot(d, 'b', 'b')], lit),
    'Khoảng cách ngang từ a và b tới m là độ lệch.'],
  '3.3': [(d, lit) => stack(tags(d, ['a', 'c', 'V'], lit), text('X → nhân a → cộng c → Y')),
    'Hai phép biến đổi áp lần lượt lên X.'],
  '3.4': [(d, lit) => stack(axis([bar(d, 'x', 'a'), bar(d, 'y', 'b')], lit), tags(d, ['c'], lit)),
    'x và y là hai độ phân tán riêng; c đo phần cùng biến thiên, có dấu.'],
  '4.1': [(d, lit) => stack(tags(d, ['c', 'p'], lit), fork([['Đường 1', [1, 1, 0]], ['Đường 2', [1, 0, 1]], ['Đường 3', [0, 1, 1]]])),
    'Mỗi đường có đúng hai lần thành công và một lần thất bại.'],
  '4.2': [(d, lit) => grid(d, 'n', lit, 'k', 'L'), 'Mỗi ô một linh kiện; ô chữ L là cái lỗi. Rút xong một cái thì không bỏ lại.'],
  '4.3': [(d, lit) => stack(axis([dot(d, 'm', 'd'), dot(d, 'x', 'c')], lit, { lo: Math.min(d.x, d.m) - 2 * d.s, hi: Math.max(d.x, d.m) + 2 * d.s }),
    axis([['s', d.m, d.m + d.s, 'a', eq(d, 's')]], lit, { lo: Math.min(d.x, d.m) - 2 * d.s, hi: Math.max(d.x, d.m) + 2 * d.s })),
    'Đoạn s bắt đầu ở m: dùng nó làm thước để đo từ m tới x.'],
  '4.4': [(d, lit) => grid(d, 'n', lit, 'k', 'T'), 'Mỗi ô một vé; ô chữ T là vé trúng. Lần rút sau thấy lại đúng hộp này.'],
  '5.1': [(d, lit) => rows(d.N, [[['N', 0, d.N, 'd']], [['t', 0, d.t, 'e']], [['s', d.t, d.t + d.s, 'a']]], d, lit),
    's được lấy ngoài đoạn t: phần t không có cơ hội vào mẫu.'],
  '5.2': [(d, lit) => axis([dot(d, 'a', 'a'), dot(d, 'b', 'c'), dot(d, 'c', 'e')], lit), 'Ba giá trị trên cùng một trục; khoảng cách cho thấy giá trị ngoại lệ.'],
  '5.3': [(d, lit) => stack(axis([bar(d, 's', 'a')], lit), grid(d, 'n', lit)), 's là dao động từng quan sát; mỗi ô là một quan sát trong một mẫu.'],
  '5.4': [(d, lit) => stack(axis([bar(d, 's', 'a'), bar(d, 't', 'b')], lit), grid(d, 'm', lit), grid(d, 'n', lit)),
    'Hai nhóm tách riêng: độ lệch chuẩn và số quan sát của từng nhóm.'],
  '5.5': [(d, lit) => stack(axis([bar(d, 'S', 'a'), bar(d, 'v', 'd')], lit), grid(d, 'n', lit)), 'S và v cùng đơn vị phương sai, vẽ cùng thước; n là số phép đo.'],
  '6.1': [(d, lit) => stack(axis([bar(d, 'T', 'a')], lit), grid(d, 'n', lit)), 'T là tổng thời gian của n lần đo ở dưới.'],
  '6.2': [(d, lit) => stack(tags(d, ['x', 't'], lit), axis([bar(d, 's', 'a')], lit), grid(d, 'n', lit)), 'x là tâm, s là dao động, t là hệ số tra bảng, mỗi ô là một gói.'],
  '6.3': [(d, lit) => stack(axis([bar(d, 'p', 'c')], lit, { lo: 0, hi: 1 }), grid(d, 'n', lit)), 'p trên thang từ 0 đến 1; mỗi ô là một quan sát.'],
  '6.4': [(d, lit) => axis([dot(d, 'a', 'a'), dot(d, 'b', 'b')], lit, { lo: -d.b * 1.3, hi: d.b * 1.3 }), 'Vạch đứt là số 0. a và b là hai đầu khoảng của cũ − mới.'],
  '6.5': [(d, lit) => stack(tags(d, ['z'], lit), axis([bar(d, 's', 'a'), bar(d, 'E', 'c')], lit)), 's và E cùng đơn vị, vẽ cùng thước.'],
  '7.2': [(d, lit) => stack(axis([dot(d, 'x', 'c'), dot(d, 'm', 'd')], lit, { lo: d.m - 2 * d.s, hi: d.m + 2 * d.s }), axis([bar(d, 's', 'a')], lit), grid(d, 'n', lit)),
    'So khoảng cách từ x tới mốc m với dao động s của từng gói và số gói n.'],
  '7.3': [(d, lit) => stack(axis([bar(d, 'd', 'c'), bar(d, 's', 'a')], lit), grid(d, 'n', lit)), 'd là trung bình các hiệu, s là dao động của hiệu; mỗi ô là một cặp.'],
  '7.4': [(d, lit) => stack(axis([dot(d, 'p', 'c'), dot(d, 'q', 'd')], lit, { lo: 0, hi: 1 }), grid(d, 'n', lit)), 'p là tỷ lệ thấy được, q là tỷ lệ do H₀ đặt; mỗi ô là một quan sát.'],
  '7.5': [(d, lit) => axis([bar(d, 'a', 'a'), bar(d, 'b', 'b')], lit), 'Hai tỷ lệ chuyển đổi trên cùng một thước, bắt đầu từ 0.'],
  '8.2': [(d, lit) => axis(['a', 'b', 'c'].map((k, i) => bar(d, k, ['a', 'b', 'c'][i])), lit, { lo: -Math.max(...Object.values(d).map(Math.abs)), hi: Math.max(...Object.values(d).map(Math.abs)) }),
    'Vạch đứt là phần dư 0; đoạn sang trái là phần dư âm.'],
  '8.4': [(d, lit) => axis([bar(d, 'a', 'a'), bar(d, 'b', 'b')], lit), 'Số người dùng hai tháng trên thang thường.'],
  '8.5': [(d, lit) => stack(axis([dot(d, 'b', 'c'), ['e', d.b, d.b + d.e, 'a', eq(d, 'e')]], lit, { lo: Math.min(0, d.b - 4 * d.e), hi: d.b + 4 * d.e }), tags(d, ['t'], lit)),
    'e là một sai số chuẩn tính từ ước lượng b; t cho biết lấy bao nhiêu lần e.'],
  '8.6': [(d, lit) => axis([bar(d, 's', 'a'), bar(d, 'm', 'b')], lit), 's là dao động của một cá thể, m là độ bất định của đường trung bình.']
};

/* ── Sau khi trả lời đúng câu đổi điều kiện ── [vẽ(d), lời chỉ chỗ nhìn]. d là dữ kiện ban đầu. */
const base = (code, over) => (d) => FIGURES[code][0]({ ...d, ...over }, null);
const U = [[0.02, 0.9], [0.15, 0.55], [0.3, 0.32], [0.45, 0.22], [0.6, 0.3], [0.75, 0.55], [0.9, 0.92]];
const AFTER = {
  '1.1': [base('1.1', { t: 500, c: 500, h: 250, d: 250 }), 'Bốn lá bằng nhau: h, d và hai lá không hủy mỗi lá 250 đơn.'],
  '1.2': [base('1.2', { j: 0 }), 'Không còn phần chung: a và b đặt nối nhau, không đoạn nào thẳng cột.'],
  '1.3': [() => stack(text('Bỏ vai: sáu thứ tự của cùng ba người'), text('ABC · ACB · BAC'), text('BCA · CAB · CBA'), text('đều là một nhóm {A, B, C}')), 'Đổi thứ tự không tạo ra nhóm mới.'],
  '1.4': [base('1.4', { h: 7, n: 10 }), 'Tần suất của 10 lượt có thể xa 1/2.'],
  '1.5': [(d) => { const u = d.a + d.b - d.j; return stack(FIGURES['1.5'][0](d, null), { h: 44, body: `${note(2, 14, 'phần còn lại: không lỗi nào')}${dash(2 + (u / d.n) * (W - 4), 20, (1 - u / d.n) * (W - 4), 18)}` }); }, 'Đoạn nét đứt là phần n nằm ngoài cả a lẫn b.'],
  '1.6': [(d) => stack(FIGURES['1.6'][0](d, null), { h: 44, body: `${note(2, 14, 'mọi thư rác: chưa biết')}${dash(2, 20, W - 4, 18)}` }), 'Thiếu chiều dài của hàng này nên chưa đảo chiều được.'],
  '1.7': [(d) => spans([[`Trong người dùng điện thoại: ${fmt(d.j / d.a)}`, 0, d.j / d.a, 'c'], [`Trong mọi người: ${fmt(d.b / d.n)}`, 0, d.b / d.n, 'b']]), 'Hai tỷ lệ dài bằng nhau dù phần giao vẫn khác 0.'],
  '1.8': [base('1.8', { wa: 0.4, wb: 0.6 }), 'B chiếm nhiều hơn nên phần lỗi tỷ lệ cao nặng hơn.'],
  '2.1': [base('2.1', { n: 10000, g: 1000, tp: 900, fp: 450 }), 'Khi tỷ lệ nền lên 10% (1.000 thư rác): 900 báo đúng và 450 báo nhầm → 900/1.350 ≈ 66,67%.'],
  '2.2': [() => cols('P(X = 0), P(X = 1), P(X = 2): 0,16 · 0,48 · 0,36', [0.33, 1, 0.75]), 'Ba cột cao khác nhau.'],
  '2.3': [() => spans([['P(a ≤ X ≤ b)', 0, 0.3, 'a'], ['P(a < X < b): cùng bề rộng', 0, 0.3, 'a']]), 'Một điểm không có bề rộng nên diện tích không đổi.'],
  '2.4': [() => stack(text('Lề giống nhau, ô khác nhau'), text('Bảng 1:  10  20 / 30  40'), text('Bảng 2:  20  10 / 20  50')), 'Cả hai bảng có tổng hàng 30, 70 và tổng cột 40, 60.'],
  '2.5': [() => spans([['Tỷ lệ mua trong khách mobile', 0, 0.4, 'c'], ['Tỷ lệ mua trong mọi khách', 0, 0.4, 'b']]), 'Hai đoạn bằng nhau: biết thiết bị không đổi tỷ lệ mua.'],
  '3.1': [(d) => axis([dot(d, 'x', 'a'), ['', 50, 50, 'd', 'trung bình 50, không phải một kết quả'], dot(d, 'y', 'b')], null), 'Điểm trung bình nằm giữa, không trùng giá trị nào.'],
  '3.2': [() => spans([['Bộ B: 80, 100, 120 ms (s² = 400 ms²)', 0.1, 0.9, 'e'], ['Bộ A: 98, 100, 102 ms (s² = 4 ms²)', 0.46, 0.54, 'b']]), 'Cùng tâm 100 ms, bộ A hẹp hơn nhiều bộ B.'],
  '3.3': [() => spans([['2X: rộng gấp đôi X', 0.5, 0.9, 'a'], ['−2X: lật qua 0, cùng bề rộng', 0.1, 0.5, 'b']]), 'Lật chiều không làm đoạn ngắn đi.'],
  '3.4': [() => scatter('Ba điểm trên y = x²', [[0.05, 0.9], [0.5, 0.05], [0.95, 0.9]]), 'Không có đường thẳng đi lên hay xuống, nhưng điểm nằm trên đường cong.'],
  '4.1': [() => fork([['p: .5, .6, .7', [1, 1, 0]], ['đổi thứ tự', [1, 0, 1]], ['đổi nữa', [0, 1, 1]]]), 'p đổi theo lần nên ba đường không còn cùng xác suất.'],
  '4.2': [base('4.2', { n: 20, k: 5 }), 'Khi hoàn lại chiếc đầu tiên, lô quay lại đủ 20 linh kiện với 5 lỗi (5/20 = 0,25).'],
  '4.3': [(d) => stack(FIGURES['4.3'][0]({ ...d, x: 60 }, null), spans([['Phần X < 60', 0, 0.3, 'c']])), 'x nằm bên trái m: tô phần bên trái.'],
  '4.4': [base('4.4', { n: 9, k: 2 }), 'Sau một vé trúng không bỏ lại, hộp còn 9 vé với 2 vé trúng.'],
  '5.1': [base('5.1', { s: 700 }), 'Đoạn mẫu dài hơn nhưng đoạn t vẫn nằm ngoài.'],
  '5.2': [base('5.2', { c: 700 }), 'Điểm giữa b đứng yên; điểm xa kéo trung bình đi.'],
  '5.3': [() => stack(cols('Dữ liệu gốc: vẫn lệch', [1, 0.6, 0.35, 0.2, 0.1]), cols('Trung bình mẫu khi n lớn: gần chuông', [0.2, 0.7, 1, 0.7, 0.2])), 'Hai hình vẽ hai đại lượng khác nhau.'],
  '5.4': [() => stack(...[1, 2, 3].map((i) => text(`Người ${i}: trước ●──● sau`))), 'Hai số đo nối với cùng một người nên không độc lập.'],
  '5.5': [() => stack(cols('Tổng thể chuẩn (giả định)', [0.2, 0.7, 1, 0.7, 0.2]), cols('Tổng thể lệch mạnh', [1, 0.55, 0.3, 0.15, 0.08])), 'Hình thứ hai không thỏa giả định của χ².'],
  '6.1': [() => scatter('Năm lần đo quanh 4 giây', [[0.1, 0.35], [0.3, 0.7], [0.5, 0.5], [0.7, 0.3], [0.9, 0.65]]), 'Từng lần đo nằm trên, dưới mức trung bình.'],
  '6.2': [() => spans([['Khoảng 95%', 0.3, 0.7, 'a'], ['Khoảng 99% (cùng tâm, rộng hơn)', 0.22, 0.78, 'c']]), 'Cùng tâm, tin cậy cao hơn thì đoạn dài hơn.'],
  '6.3': [() => spans([['Cỡ n', 0.2, 0.8, 'a'], ['Cỡ 4n: SE còn một nửa', 0.35, 0.65, 'c']]), 'Sơ đồ cho SE; khoảng Wilson có công thức khác.'],
  '6.4': [(d) => axis([['', d.a, d.b, 'a', 'cũ − mới'], ['', -d.b, -d.a, 'c', 'mới − cũ']], null, { lo: -d.b * 1.3, hi: d.b * 1.3 }), 'Hai đoạn đối xứng qua vạch 0, không đoạn nào chạm 0.'],
  '6.5': [() => stack(spans([['Cỡ mẫu cho E', 0, 0.24, 'a'], ['Cỡ mẫu cho E/2: khoảng bốn lần', 0, 0.96, 'c']])), 'Nửa sai số tốn khoảng bốn lần quan sát.'],
  '7.1': [() => axis([['', 0.04, 0.04, 'c', 'p-value = 0,04'], ['', 0, 0.01, 'a', 'vùng α = 0,01']], null, { lo: 0, hi: 0.08 }), 'p-value nằm ngoài vùng α mới.'],
  '7.2': [() => stack(cols('Dao động nhỏ: 248 nằm xa mốc', [0.05, 0.1, 0.6, 1, 0.6, 0.1]), cols('Dao động lớn: cùng chênh lệch, vẫn thường gặp', [0.45, 0.65, 0.85, 1, 0.85, 0.65])), 'Chênh lệch chỉ có nghĩa khi so với độ rộng.'],
  '7.3': [(d) => stack(grid(d, 'n', null), text('Biết trung bình thì chỉ 19 hiệu được tự do')), 'Hiệu cuối bị trung bình quyết định.'],
  '7.4': [() => cols('Cỡ nhỏ: phân phối rời rạc và lệch', [1, 0.75, 0.4, 0.15, 0.05]), 'Đường chuông không khớp các cột này.'],
  '7.5': [() => spans([['Khoảng bất định của A', 0.15, 0.6, 'a'], ['Khoảng bất định của B (mẫu nhỏ)', 0.35, 0.85, 'b']]), 'Sơ đồ: hai khoảng chồng nhau thì tỷ lệ chênh chưa đủ kết luận.'],
  '8.1': [() => scatter('Tách theo nhiệt độ: hết đi lên', [[0.05, 0.2, 'a'], [0.15, 0.3, 'a'], [0.25, 0.18, 'a'], [0.35, 0.25, 'a'], [0.65, 0.75, 'c'], [0.75, 0.68, 'c'], [0.85, 0.8, 'c'], [0.95, 0.72, 'c']]), 'Hai cụm khác màu và khác vị trí; trong từng cụm điểm nằm ngang.'],
  '8.2': [() => stack(cols('Đường 1: phần dư bình phương', [0.3, 0.3, 0.3]), cols('Đường 2: tổng phần dư 0 nhưng SSE lớn', [1, 1, 0.05])), 'OLS so tổng chiều cao bình phương, không so tổng có dấu.'],
  '8.3': [() => scatter('Phần dư hình chữ U quanh 0', U, true), 'Dương ở hai đầu, âm ở giữa.'],
  '8.4': [() => spans([['ln của số dương: có vị trí trên trục', 0.45, 0.47, 'b'], ['ln 0: chạy mãi về bên trái, không xác định', 0, 0.02, 'e']]), 'Không có điểm nào đặt được cho ln 0.'],
  '8.5': [() => stack(spans([['Khoảng tin cậy cắt qua 0', 0.25, 0.85, 'a'], ['Số 0', 0.4, 0.41, 'e']])), '0 nằm trong khoảng nên chưa bác bỏ.'],
  '8.6': [() => spans([['Sai số đường trung bình khi n rất lớn', 0.49, 0.51, 'b'], ['Sai số dự đoán cá nhân: vẫn rộng', 0.25, 0.75, 'a']]), 'Chỉ đoạn trên co về gần 0.']
};
/* Bài quy tắc không có đại lượng để ghép: hình dữ kiện ban đầu. */
const RULES = {
  '7.1': [() => axis([['', 0.04, 0.04, 'c', 'p-value = 0,04'], ['', 0, 0.05, 'a', 'vùng α = 0,05']], null, { lo: 0, hi: 0.08 }), 'So vị trí p-value với đầu phải của vùng α.'],
  '8.1': [() => scatter('Kem bán ra (ngang) và số vụ đuối nước (dọc)', [[0.05, 0.2], [0.15, 0.3], [0.25, 0.18], [0.35, 0.25], [0.65, 0.75], [0.75, 0.68], [0.85, 0.8], [0.95, 0.72]]), 'Sơ đồ giả lập: nhìn chung điểm đi lên.'],
  '8.3': [() => scatter('Phần dư theo giá trị dự báo', [[0.05, 0.6], [0.18, 0.35], [0.3, 0.55], [0.45, 0.42], [0.6, 0.62], [0.75, 0.38], [0.9, 0.5]], true), 'Sơ đồ đồ thị phần dư; vạch đứt là 0.']
};

/** data: {khóa: [tên, giá trị]}. mode: '' ghép biểu thức · 'show' chỉ xem · 'after' sau khi đổi điều kiện. */
export function figure(code, data = {}, lit = null, mode = '') {
  const spec = mode === 'after' ? AFTER[code] : FIGURES[code] || RULES[code];
  if (!spec) return '';
  const [draw, caption] = spec;
  const d = Object.fromEntries(Object.entries(data).map(([k, [, v]]) => [k, v]));
  const { h, body } = draw(d, lit);
  const live = !mode && Boolean(FIGURES[code]);
  return `<figure class="nb-fig" data-mode="${mode || 'build'}"><svg viewBox="0 0 ${W} ${h}" width="100%" style="max-width:640px${live ? ';cursor:pointer' : ''}" role="img" aria-label="${esc(`${mode === 'after' ? 'Sau khi đổi điều kiện' : 'Hình các đại lượng'}. ${caption}`)}">${body}</svg>
    <figcaption class="sv-hint">${mode === 'after' ? '<strong>Sau khi đổi:</strong> ' : ''}${esc(caption)}${live ? ' Bấm một vùng để thêm đại lượng đó vào biểu thức.' : ''}</figcaption>
    ${mode === 'after' ? '' : `<ul class="vl-legend">${Object.entries(data).map(([k, [label, v]]) => `<li data-bar="${k}"${lit === k ? ' style="outline:2px solid currentColor"' : ''}><code>${esc(k)}</code> ${esc(label)}: <strong>${fmt(v)}</strong></li>`).join('')}</ul>`}</figure>`;
}
