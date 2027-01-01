/**
 * Visual Lens — hàm vẽ SVG/bảng từ dữ liệu. Trả chuỗi HTML, không đụng DOM.
 * Phân biệt nhóm bằng cả màu lẫn ký hiệu/nhãn (không chỉ màu).
 */
export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Một bộ định dạng cho mỗi số chữ số thập phân: tạo mới ở mỗi lần gọi rất chậm. */
const formats = {};
const format = (d) => (formats[d] ??= new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d }));

export const num = (v, d = 3) => (v === null || v === undefined || !Number.isFinite(v)
  ? 'không xác định'
  : format(d).format(Number(v.toFixed(d)) + 0).replace('-', '−'));

export const pct = (v, d = 1) => (Number.isFinite(v) ? `${num(v * 100, d)}%` : 'không xác định');

export const note = (text) => `<p class="vl-note">${text}</p>`;

/** `tone(hàng, cột)` trả 'hot' | 'cool' | '' để tô ô đang được nói tới; cột đầu là tên hàng. */
export const table = (head, rows, caption = '', tone = () => '') => `
  <div class="table-wrap"><table class="data-table font-mono vl-table">
    ${caption ? `<caption>${esc(caption)}</caption>` : ''}
    <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, i) => `<tr>${r.map((c, j) => `<td${tone(i, j) ? ` class="vl-${tone(i, j)}"` : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;

const svg = (w, h, label, body) =>
  `<svg class="vl-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

const text = (x, y, value, cls = '', anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(value)}</text>`;

/** Bảng tương đương của một hình (đọc được bằng chữ), gập lại để không chiếm chỗ. */
const dataTable = (head, rows) =>
  `<details class="vl-data"><summary>Bảng dữ liệu của hình</summary>${table(head, rows)}</details>`;

/** Biểu đồ cột. items: [{label, value, cls, text}] */
export function bars(items, { label = 'Biểu đồ cột', max } = {}) {
  const W = 560; const H = 210; const base = 170;
  const top = max ?? Math.max(...items.map((i) => i.value), 1e-9);
  const step = W / Math.max(items.length, 1);
  const showText = items.length <= 16;
  // Ô đáp số đang ẩn ('?' hoặc '') thì bảng cũng không lộ.
  const rows = items.map((i) => [i.label, i.text === '' ? '?' : i.text ?? num(i.value)]);
  return svg(W, H, `${label}: ${rows.map((r) => r.join(' = ')).join('; ')}`,
    `<line x1="0" y1="${base}" x2="${W}" y2="${base}" class="vl-axis"/>${items.map((item, i) => {
      const h = Math.max(0, (item.value / top) * 140);
      const x = i * step + step * 0.12;
      return `<rect x="${x}" y="${base - h}" width="${step * 0.76}" height="${h}" class="vl-fill-${item.cls || 'a'}${item.dim ? ' vl-dim' : ''}"/>`
        + (Number.isFinite(item.target) ? `<line x1="${x - 4}" x2="${x + step * 0.76 + 4}" y1="${base - (item.target / top) * 140}" y2="${base - (item.target / top) * 140}" class="vl-target"/>` : '')
        + text(x + step * 0.38, base + 16, item.label)
        + (showText ? text(x + step * 0.38, base - h - 5, item.text ?? num(item.value), 'vl-val') : '');
    }).join('')}`) + dataTable(['Nhóm', label], rows);
}

/**
 * Mặt phẳng toạ độ chung: đường cong (có tô vùng), điểm, đoạn thẳng, hình vuông phần dư.
 * curves: [{f, cls, shade:[[a,b]], name}]  points: [{x,y,cls,name}]  segments: [{x1,y1,x2,y2,cls,label,name}]
 */
export function plot({ x, y, curves = [], points = [], segments = [], squares = [], label = 'Đồ thị', xlabel = 'x', ylabel = 'y' }) {
  const W = 560; const H = 310; const L = 46; const R = 14; const T = 30; const B = 36;
  const sx = (v) => L + ((v - x[0]) / (x[1] - x[0] || 1)) * (W - L - R);
  const sy = (v) => H - B - ((v - y[0]) / (y[1] - y[0] || 1)) * (H - T - B);
  const clampY = (v) => Math.min(y[1], Math.max(y[0], v));
  const samples = (a, b) => Array.from({ length: 121 }, (_, i) => a + ((b - a) * i) / 120);
  const path = (f, a, b) => samples(a, b).map((v, i) => `${i ? 'L' : 'M'}${sx(v).toFixed(1)},${sy(f(v)).toFixed(1)}`).join('');
  const ticks = (lo, hi) => Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  // Nhãn đứng cạnh đường, ngả về phía còn chỗ, để không bị chính đường đó gạch qua.
  const beside = (at, top, s) => (at > W / 2 ? text(at - 6, top, s, 'vl-val', 'end') : text(at + 6, top, s, 'vl-val', 'start'));
  const body = [
    ...ticks(x[0], x[1]).map((v, i) => (i < 4 ? text(sx(v), H - B + 15, num(v, 2), '', i ? 'middle' : 'start') : text(W - 2, H - B + 15, num(v, 2), '', 'end'))),
    ...ticks(y[0], y[1]).map((v) => `<line x1="${L}" y1="${sy(v)}" x2="${W - R}" y2="${sy(v)}" class="vl-grid"/>${text(L - 6, sy(v) + 4, num(v, 2), '', 'end')}`),
    // Khung <svg> lồng cắt phần vượt trục, không bẻ phẳng đường như khi kẹp giá trị.
    `<svg x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" viewBox="${L} ${T} ${W - L - R} ${H - T - B}">`,
    ...curves.flatMap((c) => (c.shade || []).filter(([a, b]) => b > a).map(([a, b]) =>
      `<path d="${path(c.f, a, b)}L${sx(b)},${sy(clampY(0))}L${sx(a)},${sy(clampY(0))}Z" class="vl-shade-${c.cls || 'a'}"/>`)),
    ...curves.map((c) => `<path d="${path(c.f, x[0], x[1])}" class="vl-line-${c.cls || 'a'}"/>`),
    ...squares.map((s) => {
      const side = Math.abs(sy(s.y1) - sy(s.y2));
      return `<rect x="${sx(s.x)}" y="${Math.min(sy(s.y1), sy(s.y2))}" width="${side}" height="${side}" class="vl-shade-c"/>`;
    }),
    ...segments.map((s) => `<line x1="${sx(s.x1)}" y1="${sy(s.y1)}" x2="${sx(s.x2)}" y2="${sy(s.y2)}" class="vl-line-${s.cls || 'd'}"/>${s.label ? beside(sx(s.x1), T + 12, s.label) : ''}`),
    '</svg>',
    ...points.map((p) => `<circle cx="${sx(p.x)}" cy="${sy(clampY(p.y))}" r="${p.r || 5}" class="vl-fill-${p.cls || 'a'}"/>`),
    text((L + W - R) / 2, H - 4, xlabel, 'vl-val'),
    text(8, 12, ylabel, 'vl-val', 'start')
  ].join('');
  const pair = (a, b) => `(${num(a)}; ${num(b)})`;
  const sampled = Array.from({ length: 9 }, (_, i) => x[0] + ((x[1] - x[0]) * i) / 8);
  const named = [...curves, ...segments.map((s) => ({ ...s, cls: s.cls || 'd' })), ...points].filter((c) => c.name).filter((c, i, all) => all.findIndex((o) => o.name === c.name) === i);
  const legend = named.length ? `<ul class="vl-legend">${named.map((c) => `<li><span class="vl-key vl-cell-${c.cls || 'a'}"></span> ${esc(c.name)}</li>`).join('')}</ul>` : '';
  return svg(W, H, label, body) + legend + dataTable(['Thành phần', `Giá trị (${xlabel}; ${ylabel})`], [
    ...curves.map((c, i) => [c.name || `Đường ${i + 1}`, sampled.map((v) => pair(v, c.f(v))).join(' ')]),
    ...segments.map((s, i) => [s.name || s.label || `Đoạn ${i + 1}`, `${pair(s.x1, s.y1)} → ${pair(s.x2, s.y2)}`]),
    ...(points.length ? [['Điểm', points.map((p) => pair(p.x, p.y)).join(' ')]] : [])
  ]);
}

/** Lưới ô, mỗi nhóm một ký hiệu riêng. groups: [{count, cls, mark, label, dim}]; `order` xếp ô theo chỉ số nhóm. */
export function cells(groups, { cols = 20, label = 'Lưới đối tượng', unit = 'đối tượng', order, quiet = false } = {}) {
  const items = order ? order.map((i) => groups[i]) : groups.flatMap((g) => Array.from({ length: g.count }, () => g));
  const size = 24;
  const rows = Math.ceil(items.length / cols) || 1;
  return `${svg(cols * size, rows * size, quiet ? label : `${label}: ${groups.map((g) => `${g.label} ${g.count}`).join('; ')}`,
    items.map((g, i) => {
      const x = (i % cols) * size; const y = Math.floor(i / cols) * size;
      return `<g class="${g.dim ? 'vl-dim' : ''}"${g.id ? ` data-region="${g.id}"` : ''}><rect x="${x + 2}" y="${y + 2}" width="${size - 4}" height="${size - 4}" rx="4" class="vl-cell-${g.cls}"/>${text(x + size / 2, y + size / 2 + 4, g.mark, 'vl-mark')}</g>`;
    }).join(''))}
    <ul class="vl-legend">${groups.map((g) => `<li><span class="vl-key vl-cell-${g.cls}">${esc(g.mark)}</span> ${esc(g.label)}${quiet ? '' : `: <strong>${g.count}</strong> ${esc(unit)}`}</li>`).join('')}</ul>`;
}

/** Sơ đồ cây 2 tầng. nodes: [{label, edge, hl, children:[{label, edge, leaf, hl}]}] */
export function tree(nodes, { label = 'Sơ đồ cây' } = {}) {
  const leaves = nodes.flatMap((n) => n.children);
  const rowH = 34; const H = leaves.length * rowH + 10; const W = 560;
  const ys = leaves.map((_, i) => i * rowH + 22);
  let offset = 0;
  const groups = nodes.map((n) => {
    const own = ys.slice(offset, offset + n.children.length);
    offset += n.children.length;
    return { ...n, ys: own, y: (own[0] + own[own.length - 1]) / 2 };
  });
  const mid = (ys[0] + ys[ys.length - 1]) / 2;
  return svg(W, H, `${label}: ${leaves.map((l) => `${l.label} ${l.leaf || l.edge}`).join('; ')}`,
    `<circle cx="14" cy="${mid}" r="6" class="vl-fill-d"/>${groups.map((g) =>
      `<line x1="14" y1="${mid}" x2="180" y2="${g.y}" class="vl-line-${g.hl ? 'a' : 'd'}"/>`
      + text(96, (mid + g.y) / 2 - 4, g.edge, 'vl-val')
      + `<circle cx="180" cy="${g.y}" r="6" class="vl-fill-${g.hl ? 'a' : 'd'}"/>${text(180, g.y - 12, g.label)}`
      + g.children.map((c, i) => `<line x1="180" y1="${g.y}" x2="360" y2="${g.ys[i]}" class="vl-line-${c.hl ? 'a' : 'd'}"/>`
        + text(285, (g.y + g.ys[i] * 2) / 3 - 2, c.edge, 'vl-val')
        + `<circle cx="360" cy="${g.ys[i]}" r="7" class="vl-fill-${c.hl ? 'a' : 'd'}"/>`
        + text(374, g.ys[i] + 4, `${c.hl ? '✓ ' : ''}${c.label}${c.leaf ? ` · ${c.leaf}` : ''}`, '', 'start')).join('')).join('')}`)
    + dataTable(['Nhánh 1', 'Nhánh 2', 'Xác suất lá', 'Thuộc biến cố'], nodes.flatMap((n) => n.children.map((c) =>
      [`${n.label} (${n.edge})`, `${c.label} (${c.edge})`, c.leaf || '?', c.hl ? '✓' : ''])));
}

const VENN = {
  O: 'M8,8H552V292H8Z M280,60.1A115,115 0 1 0 280,249.9A115,115 0 1 0 280,60.1Z',
  a: 'M280,60.1A115,115 0 0 0 280,249.9A115,115 0 1 1 280,60.1Z',
  b: 'M280,60.1A115,115 0 0 1 280,249.9A115,115 0 1 0 280,60.1Z',
  ab: 'M280,60.1A115,115 0 0 1 280,249.9A115,115 0 0 1 280,60.1Z'
};
const VENN_AT = { none: [500, 276], a: [160, 162], b: [400, 162], ab: [280, 162] };
/** Venn hai tập có khung Ω. regions: [{id: 'ab'|'a'|'b'|'none', cls, text, hot, dim, empty, picked}]; diện tích chỉ minh họa. */
export function venn(regions, { nameA, nameB, label }) {
  const shape = (r) => `<path d="${VENN[r.id] || VENN.O}" fill-rule="evenodd" data-region="${r.id}" class="vl-reg ${r.empty ? 'is-empty' : `vl-cell-${r.cls}`}${r.hot ? ' is-hot' : ''}${r.dim ? ' is-cool' : ''}${r.picked ? ' is-picked' : ''}"/>`;
  return `<svg class="vl-svg vl-venn" viewBox="0 0 560 300" role="img" aria-label="${esc(label)}">
    ${[...regions].sort((x, y) => Number(Boolean(x.picked)) - Number(Boolean(y.picked))).map(shape).join('')}
    ${text(28, 34, 'Ω')}${text(130, 34, nameA)}${text(430, 34, nameB)}
    ${regions.map((r) => text(...VENN_AT[r.id], r.text, 'vl-num')).join('')}</svg>`;
}
