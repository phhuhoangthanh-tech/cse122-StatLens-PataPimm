/**
 * Biểu đồ chấm: mỗi chấm là một quan sát, trục co theo dữ liệu thật.
 */
import { escapeHtml } from '../main.js';

const COLORS = ['#1D4ED8', '#0E9384'];

/**
 * groups     [{ label, values, interval: [a, b] }] tối đa 2 nhóm, dùng chung một trục; interval vẽ thanh khoảng tin cậy
 * reference  { x, label } đường so sánh, ví dụ μ₀
 */
export function renderDotPlot(container, { groups, reference = null, unit = '' }) {
  if (!container) return;
  const W = Math.max(280, Math.min(900, Math.round(container.clientWidth) || 640));
  const pad = { left: 18, right: 18 };
  const all = [
    ...groups.flatMap((g) => [...g.values, ...(g.interval || [])]),
    ...(reference ? [reference.x] : [])
  ];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const span = hi - lo || Math.max(1, Math.abs(hi) * 0.1);
  const xMin = lo - span * 0.08;
  const xMax = hi + span * 0.08;
  const toX = (v) => pad.left + ((v - xMin) / (xMax - xMin)) * (W - pad.left - pad.right);
  const fmt = (v) => String(Number(v.toFixed(3))).replace('-', '−');
  const text = (x, y, value, { anchor = 'middle', fill = '#5B6478', weight = 500 } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="12" font-weight="${weight}" fill="${fill}" font-family="Inter, sans-serif" paint-order="stroke" stroke="#fff" stroke-width="3">${escapeHtml(value)}</text>`;
  const anchorAt = (x) => (x < 90 ? 'start' : (x > W - 90 ? 'end' : 'middle'));

  // Các chấm gần nhau xếp chồng lên, như biểu đồ chấm vẽ tay
  const R = 5;
  const stacked = groups.map((g) => {
    const columns = new Map();
    return [...g.values].sort((a, b) => a - b).map((v) => {
      const col = Math.round(toX(v) / (R * 2 + 1));
      const level = columns.get(col) || 0;
      columns.set(col, level + 1);
      return { v, level };
    });
  });

  let svg = '';
  let y = reference ? 26 : 8;
  groups.forEach((g, i) => {
    const color = COLORS[i];
    const tallest = Math.max(...stacked[i].map((d) => d.level)) + 1;
    const mean = g.values.reduce((s, v) => s + v, 0) / g.values.length;
    const top = y + 22;
    const step = Math.min(R * 2 + 1, 150 / tallest);
    const base = top + tallest * step + 4;
    svg += text(pad.left, y + 10, `${g.label ? `${g.label}: ` : ''}x̄ = ${fmt(mean)}`, { anchor: 'start', fill: '#0B1220', weight: 600 });
    if (g.interval) {
      const [a, b] = g.interval;
      svg += `<rect x="${toX(a).toFixed(1)}" y="${top}" width="${(toX(b) - toX(a)).toFixed(1)}" height="${base - top}" fill="${color}" fill-opacity="0.12"/>`;
    }
    svg += `<line x1="${pad.left}" y1="${base}" x2="${W - pad.right}" y2="${base}" stroke="#94A3B8"/>`;
    svg += stacked[i].map((d) => `<circle cx="${toX(d.v).toFixed(1)}" cy="${(base - 2 - R - d.level * step).toFixed(1)}" r="${R}" fill="${color}" fill-opacity="0.8" stroke="#fff"><title>${fmt(d.v)} ${escapeHtml(unit)}</title></circle>`).join('');
    svg += `<path d="M${toX(mean).toFixed(1)} ${base + 2}l6 10h-12z" fill="${color}"/>`;
    y = base + 18;
  });

  const ticks = Math.max(3, Math.floor(W / 130));
  const raw = (xMax - xMin) / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = mag * [1, 2, 5, 10].find((m) => m * mag >= raw);
  const tickFrom = (v) => {
    if (!(v <= xMax + step * 1e-6)) return;
    svg += text(toX(v), y + 12, fmt(v));
    tickFrom(v + step);
  };
  tickFrom(Math.ceil(xMin / step) * step);
  if (reference) {
    const x = toX(reference.x);
    svg += `<line x1="${x.toFixed(1)}" y1="20" x2="${x.toFixed(1)}" y2="${y}" stroke="#D92D20" stroke-width="2" stroke-dasharray="5 4"/>`;
    svg += text(x, 13, reference.label, { anchor: anchorAt(x), fill: '#0B1220', weight: 700 });
  }

  const summary = groups.map((g) => `${g.label ? `${g.label}, ` : ''}${g.values.length} quan sát`).join('; ');
  container.innerHTML = `<svg viewBox="0 0 ${W} ${Math.round(y + 20)}" class="chart-svg" role="img" aria-label="Biểu đồ chấm: ${escapeHtml(summary)}">${svg}</svg>`;
}
