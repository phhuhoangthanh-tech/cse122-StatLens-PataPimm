/** V10 — ghép ví dụ hai cột và thẻ mục tiêu vào bước N. */
import { mountExample } from '../visual-lens/examples.js';
import { esc } from '../visual-lens/svg.js';
import { OUTCOMES, GUIDES } from './v10-atlas.js';
import part1 from './n-data-1.js';
import part2 from './n-data-2.js';
import part3 from './n-data-3.js';
import REPAIR from './n-guides.js';
import { runCase } from './cases/index.js';

export const N_DATA = { ...part1, ...part2, ...part3 };

/** Bốn ví dụ của một bài: ví dụ neo, hai ví dụ mẫu sẵn có, bài cùng làm. */
export function lessonExamples(lesson) {
  const data = N_DATA[lesson.code];
  const worked = lesson.navigate.workedExamples || [lesson.navigate.workedExample];
  const c = lesson.anchor;
  const anchor = { id: `${lesson.id}-vd1`, title: 'Cùng hiểu tình huống', question: `${c.s} ${c.ask}`, fig: c.nfig || runCase(c).fig, steps: c.nsteps || c.steps, deep: c.limit, guide: c.guide, tryStep: 'E' };
  const samples = worked.map((w, i) => {
    const [sampleFig, hl, look] = data.w[i];
    const keys = hl.split('|');
    return { id: `${lesson.id}-vd${i + 2}`, title: `Ví dụ ${i + 2}: ${w.title.replace(/^(Bài mẫu|Ví dụ)( \d+)?( \(I do\))?\s*:?\s*/, '').replace(/^\((.*)\)$/, '$1')}`, fig: sampleFig, steps: w.steps.map((text, k) => [text, keys[k] || '']), guide: [look, ...REPAIR[lesson.code].g[i]] };
  });
  const [weFig, weLook] = data.g;
  return [anchor, ...samples, { id: `${lesson.id}-we`, title: 'Làm cùng hướng dẫn: bạn tính, hình chỉ cho dữ kiện', fig: weFig, steps: [], guide: [weLook, ...REPAIR[lesson.code].g[2]] }];
}

/** Ví dụ tình huống thứ hai của bài, đọc thêm ở phần “Vì sao công thức đúng?”. */
export function extraExample(lesson) {
  const [question, fig, steps, deep] = N_DATA[lesson.code].c;
  return { id: `${lesson.id}-vdx`, title: 'Tình huống đọc thêm', question, fig, steps, deep, guide: GUIDES[lesson.code] };
}

export function outcomesHtml(lesson) {
  const [learn, understand, use] = OUTCOMES[lesson.code];
  return `<section class="ex-outcomes" aria-label="Sau bài này">
    <h4 class="m-0 mb-2">Sau bài này, bạn có thể…</h4>
    <div class="ex-three">${[['Học được gì?', learn], ['Hiểu được gì?', understand], ['Dùng ra sao trong thực tế?', use]]
    .map(([title, body]) => `<div><h5 class="m-0">${title}</h5><p class="mt-1 mb-0">${esc(body)}</p></div>`).join('')}</div>
    <button type="button" class="btn btn-primary btn-sm mt-3" data-next="S">Thử áp dụng →</button>
  </section>`;
}

/**
 * hosts: phần tử đặt từng ví dụ theo thứ tự của lessonExamples.
 * renderGuided(slot, onWrong) dựng câu cùng làm; sai thì có nút quay về đúng ví dụ và bước dùng kỹ năng đó.
 */
/** Tên thẻ của cặp ví dụ, dùng chung cho thẻ và các nút sửa lỗi. */
export const pairName = (i) => ['Cùng hiểu tình huống', 'Xem cách giải', 'Thử trường hợp khác'][i];

export function mountNExamples(hosts, lesson, { renderGuided, onShow = () => {}, storage = globalThis.sessionStorage }) {
  const controllers = lessonExamples(lesson).map((example, i) => {
    const key = `statlens_ex_step:${example.id}`;
    const saved = Number(storage?.getItem(key) || 0);
    const controller = mountExample(hosts[i], example, {
      onStepChange: (at) => { try { storage?.setItem(key, String(at)); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ } },
      onRegionSelect: () => hosts[i].querySelector('.ex-steps li.is-current button')?.focus({ preventScroll: true })
    });
    if (saved > 0) controller.go(saved);
    return controller;
  });
  const slot = controllers.at(-1).slot;
  const [example, step] = REPAIR[lesson.code].r;
  renderGuided(slot, (ok) => {
    if (ok || slot.querySelector('[data-repair]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-secondary btn-sm mt-2';
    button.dataset.repair = '';
    button.textContent = `Sai ở đâu? Xem lại ${pairName(example)}, bước ${step + 1}`;
    button.addEventListener('click', () => {
      onShow(example);
      controllers[example].go(step);
      hosts[example].scrollIntoView({ behavior: 'smooth', block: 'start' });
      hosts[example].querySelector(`[data-go="${step}"]`)?.focus({ preventScroll: true });
    });
    slot.appendChild(button);
  });
  return controllers;
}
