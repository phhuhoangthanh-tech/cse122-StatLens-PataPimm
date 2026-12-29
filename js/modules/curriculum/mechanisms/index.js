/**
 * “Vì sao đúng?” của từng bài: bốn bước ban đầu → biến đổi → nối với ký hiệu → phá điều kiện.
 * Bài 1.3 giữ hình gom hoán vị riêng ở case mở đầu nên không có mục ở đây.
 */
import { esc } from '../../visual-lens/svg.js';
import part1 from './ch1-2.js';
import part2 from './ch3-5.js';
import part3 from './ch6-8.js';

export const MECHANISMS = { ...part1, ...part2, ...part3 };
export const STAGES = ['Ban đầu', 'Biến đổi', 'Nối với công thức', 'Đổi điều kiện'];
const UNSURE = 'Tôi chưa biết';

export const stageText = (m, at, x) => (typeof m.stages[at] === 'function' ? m.stages[at](x) : m.stages[at]);
/** Thứ tự phương án cố định theo mã bài, đáp án đúng không luôn đứng đầu. */
export const choices = (code, m) => {
  const list = m.ask.slice(1);
  const by = [...code].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 3;
  return [...list.map((_, i) => list[(i + by) % 3]), UNSURE];
};

export function mountMechanism(host, lesson, { storage = globalThis.sessionStorage } = {}) {
  const m = MECHANISMS[lesson.code];
  if (!m) { host.hidden = true; return null; }
  const key = `statlens_mech:${lesson.id}`;
  const verdictAt = m.verdictAt ?? 3;
  let at = Math.min(3, Math.max(0, Number(storage?.getItem(key)) || 0));
  let x = m.in?.value;
  const uid = `mech-${lesson.id}`;
  host.innerHTML = `
    <section class="mech" aria-labelledby="${uid}">
      <h4 id="${uid}">Vì sao đúng? ${esc(m.title)}</h4>
      <fieldset class="mech-ask"><legend>${esc(m.ask[0])}</legend>
        ${choices(lesson.code, m).map((o) => `<label class="lens-radio"><input type="radio" name="${uid}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</fieldset>
      <p class="sv-hint" data-verdict role="status"></p>
      <div class="mech-steps" role="group" aria-label="Bốn bước của hình">
        ${STAGES.map((s, i) => `<button type="button" class="sc-chip" data-stage="${i}">${i + 1}. ${s}</button>`).join('')}</div>
      <p class="mech-say" data-say aria-live="polite"></p>
      ${m.in ? `<label class="lab-row" data-in><span>${esc(m.in.label)}</span><input type="range" min="${m.in.min}" max="${m.in.max}" step="${m.in.step}" value="${x}"></label>` : ''}
      <div data-fig></div>
      <dl class="ex-guide">${['Nhìn đâu', 'Hiểu gì', 'Dùng thế nào'].map((k, i) => `<div><dt>${k}</dt><dd>${esc(m.guide[i])}</dd></div>`).join('')}</dl>
    </section>`;
  const find = (s) => host.querySelector(s);
  const draw = () => {
    host.querySelectorAll('[data-stage]').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === at));
      b.classList.toggle('is-active', i === at);
    });
    find('[data-say]').textContent = stageText(m, at, x);
    find('[data-fig]').innerHTML = m.view(at, x);
    const guess = find('input[type="radio"]:checked')?.value;
    find('[data-verdict]').textContent = !guess ? 'Chọn dự đoán trước, rồi đi qua các bước.'
      : at < verdictAt ? `Đã ghi dự đoán. Xem tới bước ${verdictAt + 1} để đối chiếu.`
        : guess === m.ask[1] ? 'Dự đoán của bạn đúng. Hãy chỉ ra vùng nào trên hình cho thấy điều đó.'
          : `${guess === UNSURE ? 'Câu trả lời' : 'Chưa đúng. Câu trả lời'}: ${m.ask[1]}. Hình ở bước ${verdictAt + 1} cho thấy vì sao.`;
  };
  host.querySelectorAll('[data-stage]').forEach((b) => b.addEventListener('click', () => {
    at = Number(b.dataset.stage);
    try { storage?.setItem(key, String(at)); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
    draw();
  }));
  host.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', draw));
  find('[data-in] input')?.addEventListener('input', (e) => { x = Number(e.target.value); draw(); });
  draw();
  return { go: (i) => { at = i; draw(); } };
}
