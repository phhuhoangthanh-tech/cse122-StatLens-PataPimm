/** V10 — ghép ví dụ hai cột và thẻ mục tiêu vào bước N. */
import { mountExample } from '../visual-lens/examples.js';
import { esc } from '../visual-lens/svg.js';
import { OUTCOMES, GUIDES } from './v10-atlas.js';
import part1 from './n-data-1.js';
import part2 from './n-data-2.js';
import part3 from './n-data-3.js';

export const N_DATA = { ...part1, ...part2, ...part3 };

/** Bốn ví dụ của một bài: ví dụ neo, hai ví dụ mẫu sẵn có, bài cùng làm. */
export function lessonExamples(lesson) {
  const data = N_DATA[lesson.code];
  const [, understand] = GUIDES[lesson.code];
  const worked = lesson.navigate.workedExamples || [lesson.navigate.workedExample];
  const [question, fig, steps, deep] = data.c;
  const anchor = { id: `${lesson.id}-vd1`, title: 'Ví dụ 1: từ tình huống thật', question, fig, steps, deep, guide: GUIDES[lesson.code], tryStep: 'E' };
  const samples = worked.map((w, i) => {
    const [sampleFig, hl, look] = data.w[i];
    const keys = hl.split('|');
    return { id: `${lesson.id}-vd${i + 2}`, title: `Ví dụ ${i + 2}: ${w.title.replace(/^Bài mẫu \d+\s*/, '').replace(/^\((.*)\)$/, '$1')}`, fig: sampleFig, steps: w.steps.map((text, k) => [text, keys[k] || '']), guide: [look, understand] };
  });
  const [weFig, weLook] = data.g;
  return [anchor, ...samples, { id: `${lesson.id}-we`, title: 'Cùng làm: bạn tính, hình chỉ cho dữ kiện', fig: weFig, steps: [], guide: [weLook] }];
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
 * renderGuided(slot, onWrong) dựng câu cùng làm; sai thì có nút quay về đúng hình của ví dụ 1.
 */
export function mountNExamples(hosts, lesson, { renderGuided, storage = globalThis.sessionStorage }) {
  const controllers = lessonExamples(lesson).map((example, i) => {
    const key = `statlens_ex_step:${example.id}`;
    const saved = Number(storage?.getItem(key) || 0);
    const controller = mountExample(hosts[i], example, {
      onStepChange: (at) => storage?.setItem(key, String(at)),
      onRegionSelect: () => hosts[i].querySelector('.ex-steps li.is-current button')?.focus({ preventScroll: true })
    });
    if (saved > 0) controller.go(saved);
    return controller;
  });
  const slot = controllers.at(-1).slot;
  renderGuided(slot, (ok) => {
    if (ok || slot.querySelector('[data-repair]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-secondary btn-sm mt-2';
    button.dataset.repair = '';
    button.textContent = 'Sai ở đâu? Xem lại Ví dụ 1 từng bước';
    button.addEventListener('click', () => {
      controllers[0].go(0);
      hosts[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
      hosts[0].querySelector('[data-go="0"]')?.focus({ preventScroll: true });
    });
    slot.appendChild(button);
  });
  return controllers;
}
