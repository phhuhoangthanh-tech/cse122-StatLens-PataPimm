/** Đi hết thang làm quen của 42 bài trên trình duyệt: bấm đáp án đúng, tới câu kết; kiểm tràn ngang và lỗi JS.
 * node tests/qa-04d/ladders.mjs [rộng] [cao] */
import { open } from './cdp.mjs';

const page = await open();
await page.viewport(Number(process.argv[2]) || 360, Number(process.argv[3]) || 800);
await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });

async function walk(stage) {
  const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));
  const id = location.hash.split('/')[3];
  const w = await import('/js/modules/curriculum/warmups.js');
  const { starterLadder } = await import('/js/modules/curriculum/starters.js');
  const own = w.LESSON_LADDERS[id]?.[stage]?.map((k) => w.LADDERS[k]);
  const ladders = id === 'ch01-sample-space' ? [] : own || (stage === 'L' && !w.LESSON_LADDERS[id] && !['ch01-counting'].includes(id) ? [starterLadder(id)] : []);
  const host = () => document.querySelector(stage === 'L' ? '#deep-ladders' : '#deep-e-ladders');
  for (let i = 0; i < 200 && !host()?.querySelector('.fd-ladder'); i += 1) await wait(150);
  let steps = 0;
  for (const [n, ladder] of ladders.entries()) {
    for (const step of ladder.steps) {
      const box = host().querySelectorAll('.fd-ladder')[n];
      if (box.querySelector('[data-ask]')?.textContent.trim() !== step.ask.replace(/<[^>]+>/g, '')) return { id, problem: `sai thẻ: ${step.ask.slice(0, 40)}` };
      box.querySelector(`[data-opt="${step.options.findIndex((o) => o[1])}"]`).click(); await wait();
      box.querySelector('[data-go]').click(); await wait();
      steps += 1;
    }
  }
  const wide = document.documentElement.scrollWidth - innerWidth;
  return { id, ladders: ladders.length, steps, problem: wide > 1 ? `tràn ngang ${wide}px` : '' };
}

const ids = await page.run(async () => Object.keys((await import('/js/modules/curriculum/registry.js')).MICRO_LESSONS_BY_ID));
const rows = [];
for (const [id, stage] of [...ids.map((i) => [i, 'L'])]) {
  await page.run(() => Object.keys(localStorage).filter((k) => k.startsWith('statlens-ladder')).forEach((k) => localStorage.removeItem(k)));
  await page.go('about:blank', 50);
  await page.go(`student-dashboard.html#curriculum/${Number(id.slice(2, 4))}/lens/${id}/${stage}`, 900);
  const row = await page.run(walk, stage).catch((e) => ({ id, problem: e.message.split('\n')[0] }));
  rows.push({ ...row, stage });
}
const bad = rows.filter((r) => r.problem);
console.log(`thang: ${rows.length}, bước: ${rows.reduce((s, r) => s + (r.steps || 0), 0)}, lỗi: ${bad.length}, lỗi JS: ${page.errors.length}`);
bad.forEach((r) => console.log(r.id, r.stage, r.problem));
page.close();
process.exit(bad.length || page.errors.length ? 1 : 0);
