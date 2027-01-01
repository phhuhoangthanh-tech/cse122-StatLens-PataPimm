/**
 * D01/D02: với từng bài ở bước E, chụp thí nghiệm trước, sau khi đổi dữ kiện và sau khi đặt lại;
 * quét mọi ô điều khiển ở hai biên và giữa, đổi cách nhìn. Ảnh ghi ngoài repo.
 * node tests/qa-04d/visual.mjs <thư mục bằng chứng> <rộng> <cao>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { open, sleep } from './cdp.mjs';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

const [out, w, h] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const only = process.argv[5];
const lessons = Object.entries(MICRO_LESSONS_BY_ID).filter(([id]) => !only || only.split(',').includes(id));
const page = await open();
await page.viewport(w, h);
await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });

const read = () => {
  const d = document.querySelector('#deep-e-widget');
  const text = [d.innerText, ...[...d.querySelectorAll('svg [aria-label], svg[aria-label], svg title')].map((e) => e.getAttribute('aria-label') || e.textContent)].join(' | ');
  const attrs = [...d.querySelectorAll('svg *')].flatMap((e) => [...e.attributes].map((a) => a.value));
  return {
    view: d.querySelector('[data-view]')?.innerHTML || '',
    text: d.querySelector('.vl-lab')?.innerText || d.innerText,
    bad: [/NaN|undefined|Infinity|\[object/.exec(text)?.[0], attrs.some((v) => /NaN|undefined|Infinity/.test(v)) ? 'thuộc tính SVG hỏng' : ''].filter(Boolean),
    error: [...d.querySelectorAll('[data-error]')].filter((e) => !e.hidden).map((e) => e.textContent).join(' '),
    over: document.documentElement.scrollWidth - innerWidth
  };
};
const list = () => [...document.querySelectorAll('#deep-e-widget [data-ctl]')].filter((e) => e.offsetParent).map((e) => ({ key: e.dataset.ctl, tag: e.tagName, type: e.type, value: e.value, min: Number(e.min), max: Number(e.max), step: Number(e.step || 1), options: e.options ? [...e.options].map((o) => o.value) : null }));
const set = (key, value) => { const e = document.querySelector(`#deep-e-widget [data-ctl="${key}"]`); if (!e) return false; e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; };
const click = (selector) => { const e = document.querySelector(`#deep-e-widget ${selector}`); e?.click(); return Boolean(e); };
const snap = (v) => (v.step ? Math.round((v.value - v.min) / v.step) * v.step + v.min : v.value);
const choices = (c) => (c.options ? c.options : [...new Set([c.min, snap({ ...c, value: (c.min + c.max) / 2 }), c.max])].map((v) => String(Number(v.toFixed(6)))));

const results = [];
for (const [id, lesson] of lessons) {
  const dir = join(out, id, `${w}x${h}`);
  mkdirSync(dir, { recursive: true });
  const row = { id, chapter: lesson.chapterId, viewport: `${w}x${h}`, problems: [] };
  const seen = page.errors.length;
  await page.go('about:blank', 50);
  await page.go(`student-dashboard.html#curriculum/${lesson.chapterId}/lens/${id}/E`, 900);
  const ready = await page.run(async () => {
    for (let i = 0; i < 40 && !document.querySelector('#deep-e-widget'); i += 1) await new Promise((r) => setTimeout(r, 150));
    const d = document.querySelector('#deep-e-widget');
    if (d) d.closest('details').open = true;
    for (let i = 0; i < 60 && !document.querySelector('#deep-e-widget :is([data-ctl], [data-pick])'); i += 1) await new Promise((r) => setTimeout(r, 150));
    document.querySelector('#deep-e-widget [data-mode=explore]')?.click();
    await new Promise((r) => setTimeout(r, 100));
    return Boolean(document.querySelector('#deep-e-widget :is([data-ctl], [data-pick])'));
  });
  if (!ready) { row.problems.push('không có thí nghiệm có ô điều khiển'); results.push(row); continue; }
  await page.run(click, '[data-reset]');
  const before = await page.run(read);
  const controls = await page.run(list);
  await page.shot('#deep-e-widget', join(dir, '1-truoc.png'));
  let changed = null;
  let after = before;
  for (const c of controls) {
    const next = choices(c).find((v) => v !== c.value);
    if (next === undefined) continue;
    await page.run(set, c.key, next);
    after = await page.run(read);
    changed = { key: c.key, from: c.value, to: next };
    if (after.view !== before.view) break;
  }
  if (!changed) { changed = { key: 'data-pick', from: '', to: 'bấm lựa chọn đầu' }; await page.run(click, '[data-pick]'); after = await page.run(read); }
  await page.shot('#deep-e-widget', join(dir, '2-sau.png'));
  if (after.view === before.view) row.problems.push(`đổi ${changed.key} mà hình không đổi`);
  await page.run(click, '[data-reset]');
  const reset = await page.run(read);
  await page.shot('#deep-e-widget', join(dir, '3-dat-lai.png'));
  if (reset.view !== before.view) row.problems.push('đặt lại không trả về hình ban đầu');
  let cases = 0;
  const notes = [];
  for (const c of controls) {
    for (const v of choices(c)) {
      await page.run(click, '[data-reset]');
      await page.run(set, c.key, v);
      const s = await page.run(read);
      cases += 1;
      if (s.bad.length) row.problems.push(`${c.key}=${v}: ${s.bad.join(', ')}`);
      if (s.over > 0) row.problems.push(`${c.key}=${v}: tràn ngang ${s.over}px`);
      if (s.error) notes.push(`${c.key}=${v}: ${s.error}`);
    }
  }
  await page.run(click, '[data-reset]');
  const views = await page.run(() => [...document.querySelectorAll('#deep-e-widget [data-view-id]')].map((b) => b.dataset.viewId));
  for (const v of views) {
    await page.run(click, `[data-view-id="${v}"]`);
    const s = await page.run(read);
    cases += 1;
    if (s.bad.length || s.over > 0) row.problems.push(`cách nhìn ${v}: ${s.bad.join(', ')} tràn ${s.over}`);
  }
  row.problems.push(...page.errors.slice(seen).map((e) => `lỗi JS: ${e.split('\n')[0]}`));
  Object.assign(row, { changed, controls: controls.map((c) => c.key), views, cases, domainNotes: notes, images: ['1-truoc.png', '2-sau.png', '3-dat-lai.png'].map((f) => `${id}/${w}x${h}/${f}`) });
  results.push(row);
  console.log(id, row.cases, row.problems.join(' ; ') || 'ok');
}
writeFileSync(join(out, `visual-${w}x${h}.json`), JSON.stringify(results, null, 1));
console.log('bài', results.length, 'có vấn đề', results.filter((r) => r.problems.length).length);
await sleep(100);
page.close();
