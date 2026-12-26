/** V9 §6A.1 — bốn vai trò sơ đồ C (khái niệm), F (dựng công thức), A (ứng dụng), R (truy hồi). E là widget.js. */
import { VISUAL_SPECS, createVisualWidget } from './index.js';
import { DIAGRAMS } from './diagrams.js';
import { MAPS, mapLayers } from './maps.js';
import { defaultParams, createFieldEvaluator } from './core.js';
import { esc, num } from './svg.js';

const box = (title, body, cls = '') => `<li class="vl-box ${cls}"><span class="vl-box-title">${esc(title)}</span><span>${esc(body)}</span></li>`;
const figure = (role, title, body) => `<figure class="vl-fig" data-role="${role}"><figcaption>${esc(title)}</figcaption>${body}</figure>`;
/** Đáp số của bài: ưu tiên trường số. */
const mainField = (spec) => spec.fields.find((f) => !f.type || f.type === 'count') || spec.fields[0];

export function conceptHtml(lessonId) {
  const { q, c } = DIAGRAMS[lessonId];
  return figure('C', `Sơ đồ khái niệm: ${q}`, `<ul class="vl-relations">${c.map((line) => {
    const [from, relation, to] = line.split('|');
    return `<li><span class="vl-box">${esc(from)}</span><span class="vl-arrow">— ${esc(relation)} →</span><span class="vl-box">${esc(to)}</span></li>`;
  }).join('')}</ul>`);
}

export function applyHtml(lessonId) {
  const titles = ['Tình huống', 'Biểu diễn', 'Phương pháp', 'Quyết định và giới hạn'];
  return figure('A', 'Sơ đồ ứng dụng', `<ol class="vl-flow">${DIAGRAMS[lessonId].a.map((text, i) => box(titles[i], text)).join('')}</ol>`);
}

/** Che đáp số đang hỏi nếu nó đã lộ trong một ô trước ô kết quả. */
export const maskAnswer = (text, answer) => (typeof answer === 'number'
  ? String(text).replace(new RegExp(`(?<![0-9]|[0-9][.,])${num(answer, 4).replaceAll('.', '\\.')}(?![0-9]|[.,][0-9])`, 'g'), '?')
  : String(text));

/** F: mở từng ô; người học tự tính trước khi ô kết quả hiện ra. */
export function mountFormula(host, lessonId, { onSubmit = () => {} } = {}) {
  const spec = VISUAL_SPECS[lessonId];
  const params = defaultParams(spec);
  const result = spec.model(params);
  const steps = DIAGRAMS[lessonId].f(result, params);
  const field = mainField(spec);
  const evaluate = createFieldEvaluator([field]);
  let shown = 1;
  let solved = false;
  const control = field.type === 'choice'
    ? `<select class="form-control" data-answer><option value="">— chọn —</option>${field.options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
    : '<input class="form-control font-mono" data-answer autocomplete="off">';
  host.innerHTML = figure('F', 'Dựng công thức từng bước', `
    <div class="vl-view">${spec.view(result, params, false)}</div>
    <ol class="vl-flow" data-steps></ol>
    <button type="button" class="btn btn-secondary btn-sm" data-step-next>Bước tiếp</button>
    <form data-fill hidden><label class="vl-field"><span>Tự tính: ${esc(field.label)}</span>${control}</label>
      <button type="submit" class="btn btn-primary btn-sm">Kiểm tra bước</button></form>
    <p data-msg aria-live="polite"></p>`);
  const find = (selector) => host.querySelector(selector);
  const draw = () => {
    find('[data-steps]').innerHTML = steps.map(([title, body], i) => {
      const last = i === steps.length - 1;
      if (i >= shown) return box(title, '?', 'is-masked');
      const text = solved ? body : maskAnswer(body, field.answer(result, params));
      return box(title, last && !solved ? '?' : text, i === shown - 1 ? 'is-focus' : '');
    }).join('');
    find('[data-step-next]').hidden = shown >= steps.length;
    find('[data-fill]').hidden = shown < steps.length || solved;
  };
  find('[data-step-next]').addEventListener('click', () => { shown += 1; draw(); });
  find('[data-fill]').addEventListener('submit', (event) => {
    event.preventDefault();
    const [verdict] = evaluate({ [field.key]: find('[data-answer]').value }, result, params);
    solved = verdict.ok;
    find('[data-msg]').textContent = verdict.ok ? `Đúng. ${spec.explain(result, params)}` : 'Chưa đúng: xem lại hai ô trước rồi thử lại.';
    draw();
    onSubmit({ lessonId, correct: verdict.ok });
  });
  draw();
}

/** R dùng lại widget: dữ kiện mới, sơ đồ che nhãn phải xếp lại, không có điều khiển. */
export function recallSpec(lessonId, order = (labels) => [...labels].sort((a, b) => a.localeCompare(b, 'vi'))) {
  const spec = VISUAL_SPECS[lessonId];
  const fixture = { ...defaultParams(spec), ...DIAGRAMS[lessonId].re };
  const labels = DIAGRAMS[lessonId].f(spec.model(fixture), fixture).map(([title]) => title);
  return {
    ...spec,
    lab: undefined,
    title: 'Truy hồi: dựng lại sơ đồ của bài',
    intro: 'Dữ kiện mới. Dựng lại thứ tự sơ đồ rồi tự tính, không mở lại bài.',
    controls: [],
    model: () => spec.model(fixture),
    view: (result, _params, checked) => spec.view(result, fixture, checked),
    explain: (result) => spec.explain(result, fixture),
    fields: [
      ...labels.map((label, i) => ({ key: `slot${i}`, type: 'choice', label: `Ô ${i + 1} của sơ đồ là gì?`, options: order(labels).map((t) => [t, t]), answer: () => label })),
      ...spec.fields.map((f) => ({ ...f, answer: (result) => f.answer(result, fixture) }))
    ],
    observe: 'Giải thích vì sao các ô xếp theo thứ tự đó.'
  };
}
export const mountRecall = (host, lessonId, callbacks) => createVisualWidget(host, recallSpec(lessonId), callbacks);

/** Bản đồ chương: SVG theo tầng (màn rộng) + danh sách cùng quan hệ (màn hẹp, trình đọc màn hình). */
export function mapHtml(chapter, { nodeInfo, href }) {
  const map = MAPS.find((m) => m.chapter === chapter);
  const layers = mapLayers(map);
  const W = 190; const H = 76; const gapX = 24; const gapY = 90;
  const widest = Math.max(...layers.map((l) => l.length));
  const width = widest * (W + gapX);
  const at = Object.fromEntries(layers.flatMap((layer, row) => layer.map((node, i) =>
    [node, { x: (width - layer.length * (W + gapX)) / 2 + i * (W + gapX) + gapX / 2, y: row * (H + gapY) + 8 }])));
  const lines = map.edges.map(({ from, to, label, type }) => {
    const a = at[from]; const b = at[to];
    const level = a.y === b.y;
    const right = a.x < b.x;
    const x1 = level ? a.x + (right ? W : 0) : a.x + W / 2; const y1 = level ? a.y + H / 2 : a.y + H;
    const x2 = level ? b.x + (right ? 0 : W) : b.x + W / 2; const y2 = level ? b.y + H / 2 : b.y;
    // Cạnh cùng tầng quá hẹp để ghi chữ: nhãn đặt ngay dưới hai ô.
    const t = x2 < x1 ? 0.45 : 0.72; // lệch tầng chữ để hai cạnh bắt chéo không đè nhãn
    const tx = x1 + (x2 - x1) * t; const ty = level ? a.y + H + 16 : y1 + (y2 - y1) * t;
    return {
      line: `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="vl-edge-${type}" marker-end="url(#vl-head-${chapter})"/>`,
      text: `<text x="${tx}" y="${ty}" text-anchor="middle" class="vl-edge-label">${esc(label)}</text>`
    };
  });
  const wrap = (title) => title.split(' ').reduce((rows, word) => {
    const last = rows.at(-1);
    return last && `${last} ${word}`.length <= 30 ? [...rows.slice(0, -1), `${last} ${word}`] : [...rows, word];
  }, []);
  const nodes = map.ids.map((node) => {
    const { code, title, status } = nodeInfo(node);
    const { x, y } = at[node];
    return `<a href="${esc(href(node))}" aria-label="${esc(`Bài ${code}: ${title}. ${status.text}`)}">
      <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="10" class="vl-node ${status.cls}"/>
      <text x="${x + W / 2}" y="${y + 23}" text-anchor="middle">${esc(`${status.icon} ${code}`)}</text>
      ${wrap(title).slice(0, 2).map((row, i, rows) => `<text x="${x + W / 2}" y="${y + 43 + i * 17}" text-anchor="middle" class="vl-val">${esc(i === 1 && wrap(title).length > rows.length ? `${row}…` : row)}</text>`).join('')}</a>`;
  }).join('');
  const list = map.ids.map((node) => {
    const { code, title, status } = nodeInfo(node);
    const incoming = map.edges.filter((x) => x.to === node).map((x) => `${x.type === 'pre' ? 'cần' : 'đối chiếu'} ${nodeInfo(x.from).code} (${x.label})`);
    return `<li><a href="${esc(href(node))}">${esc(`${status.icon} ${code} ${title}`)}</a> <span class="sv-hint">${esc([status.text, ...incoming].join(' · '))}</span></li>`;
  }).join('');
  return `<p><strong>${esc(map.question)}</strong></p>
    <div class="vl-map"><svg style="max-width:${width}px" viewBox="0 0 ${width} ${layers.length * (H + gapY) - gapY + 34}" role="group" aria-label="Bản đồ kiến thức chương ${chapter}">
      <defs><marker id="vl-head-${chapter}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="vl-head"/></marker></defs>
      ${lines.map((l) => l.line).join('')}${nodes}${lines.map((l) => l.text).join('')}</svg></div>
    <ul class="vl-map-list">${list}</ul>
    <p class="sv-hint">Nét liền: cần học trước. Nét đứt: đối chiếu. ○ chưa thử · ◐ đang học · ✓ tự giải đúng · ! cần ôn. Bản đồ không khóa bài. ${esc(map.bridge)}.</p>`;
}
