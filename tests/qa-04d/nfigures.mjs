/** 04I · Hình 42 bài: bấm từng vùng, đo chữ tràn/đè, chụp ảnh. node tests/qa-04d/nfigures.mjs <thư-mục> */
import { mkdirSync } from 'node:fs';
import { open } from './cdp.mjs';
import { N_SPECS } from '../../js/modules/curriculum/n-specs.js';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const page = await open();
let checked = 0;
const bad = [];
for (const [w, h] of [[1366, 900], [360, 800]]) {
  await page.viewport(w, h);
  await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });
  for (const [id, lesson] of Object.entries(MICRO_LESSONS_BY_ID).filter(([, l]) => !process.argv[3] || process.argv[3].split(',').includes(l.code))) {
    for (const [i, step] of N_SPECS[lesson.code].steps.entries()) {
      const change = step.t === 'Đổi điều kiện' || step.t === 'Phản ví dụ';
      if (!step.f && !change) continue;
      await page.run(() => Object.keys(localStorage).filter((k) => k.startsWith('statlens_nb')).forEach((k) => localStorage.removeItem(k)));
      await page.go('about:blank', 30);
      await page.go(`student-dashboard.html#curriculum/${lesson.chapterId}/lens/${id}/N`, 100);
      const result = await page.run(async ([at, keys]) => {
        const wait = () => new Promise((r) => setTimeout(r, 60));
        for (let n = 0; n < 100 && !document.querySelector('[data-builder] section'); n += 1) await wait();
        await wait();
        document.querySelectorAll('[data-n-tab]')[3].click();
        const root = () => document.querySelector('[data-builder]');
        root().querySelector(`[data-step="${at}"]`).click();
        await wait();
        const problems = [];
        const svg = () => root().querySelector('.nb-fig svg');
        if (!keys.length) {
          root().querySelector('[data-pick="0"]').click();
          await wait();
          if (!root().querySelector('.nb-fig[data-mode="after"]')) return ['không có hình sau khi đổi'];
        }
        if (!svg()) return ['không có hình riêng'];
        for (const k of keys) {
          const region = svg().querySelector(`[data-var="${k}"]`);
          const before = root().querySelector('[data-expr]').textContent;
          region.scrollIntoView({ block: 'center' });
          const box = region.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('[data-var]');
          if (!hit) { problems.push(`vùng ${k} không bấm trúng`); continue; }
          hit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          await wait();
          if (root().querySelector('[data-expr]').textContent === before) problems.push(`vùng ${k} không vào biểu thức`);
          if (!svg().querySelector('.is-hot')) problems.push(`vùng ${k} không sáng`);
        }
        for (const one of root().querySelectorAll('.nb-fig svg')) {
          const frame = one.getBoundingClientRect();
          const texts = [...one.querySelectorAll('text')].map((t) => t.getBoundingClientRect());
          if (texts.some((t) => t.left < frame.left - 1 || t.right > frame.right + 1)) problems.push('chữ tràn khung');
          if (texts.some((a, x) => texts.some((b, y) => y > x && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 2 && b.top < a.bottom - 2))) problems.push('chữ đè chữ');
        }
        if (document.documentElement.scrollWidth - innerWidth > 1) problems.push('tràn ngang');
        root().querySelector('[data-clear]')?.click();
        await wait();
        return problems;
      }, [i, step.f ? Object.keys(step.v) : []]);
      checked += 1;
      if (result.length) bad.push(`${lesson.code} bước ${i + 1} ${w}: ${result.join(', ')}`);
      await page.shot(step.f ? '[data-builder] .nb-fig' : '[data-builder] .nb-fig[data-mode="after"]', `${out}/${lesson.code}-${i + 1}-${w}.png`);
    }
  }
}
console.log(bad.join('\n'));
console.log(`hình đã kiểm ${checked}, có lỗi ${bad.length}, lỗi JS ${page.errors.length}`);
page.close();
