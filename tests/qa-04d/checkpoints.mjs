/**
 * Checkpoint và dự án của 8 chương trên trình duyệt: một lượt nộp sai, tải lại, một lượt nộp đúng.
 * Kiểm phản hồi từng thẻ, số lượt được ghi (không cộng trùng khi bấm nộp hai lần) và lỗi JS.
 * node tests/qa-04d/checkpoints.mjs <thư mục bằng chứng>
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { open } from './cdp.mjs';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const page = await open();
await page.viewport(1366, 768);
await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });

async function submitAll(chapterId, right) {
  const wait = (ms = 40) => new Promise((r) => setTimeout(r, ms));
  const { CHAPTER_PLANS } = await import('/js/modules/curriculum/registry.js');
  const { getProjectTask } = await import('/js/modules/curriculum/project-tasks.js');
  const { getCurrentUser, getStudentProgress } = await import('/js/api.js');
  for (let i = 0; i < 40 && !document.querySelector('#cp-items .lens-q-card'); i += 1) await wait(150);
  const items = [getProjectTask(chapterId), ...Object.values(CHAPTER_PLANS)[chapterId - 1].checkpoint.items];
  const cards = [document.querySelector('#project-item .lens-q-card'), ...document.querySelectorAll('#cp-items .lens-q-card')];
  const attempts = () => getStudentProgress(getCurrentUser().id).lens?.attempts?.length || 0;
  const rows = [];
  for (const [n, item] of items.entries()) {
    const card = cards[n];
    const before = attempts();
    if (!card) { rows.push({ id: item.id, problem: 'không có thẻ' }); continue; }
    if (item.kind === 'constructed') {
      const form = card.querySelector('[data-vbuilt]');
      for (let layer = 0; layer < 6 && !form.querySelector('button[type=submit]').disabled; layer += 1) {
        item.fields.forEach((f) => {
          const els = [...form.querySelectorAll(`[name="${f.id}"]`)].filter((e) => !e.disabled && !e.readOnly);
          if (!els.length) return;
          const value = f.options
            ? (right ? f.answer : f.options.find((o) => o !== f.answer))
            : String(right ? f.answer : (f.answer >= 0 && f.answer <= 1 ? (f.answer > 0.5 ? 0.011 : 0.989) : f.answer + Math.max(10, Math.abs(f.answer))));
          if (els[0].type === 'radio') els.find((e) => e.value === value)?.click();
          else { els[0].value = value; els[0].dispatchEvent(new Event('input', { bubbles: true })); }
        });
        form.querySelector('button[type=submit]').click();
        await wait();
      }
    } else if (item.kind === 'numeric') {
      card.querySelector('input').value = String(right ? item.answer : (item.answer > 0.5 && item.answer < 1 ? 0.011 : Math.abs(item.answer) * 3 + 0.5));
      const go = card.querySelector('[data-vnum-form] button[type=submit]');
      go.click(); go.click();
      await wait();
    } else {
      const pick = item.options.findIndex((o) => Boolean(o.isCorrect) === right);
      const button = card.querySelector(`[data-oi="${pick}"]`);
      button.click(); button.click();
      await wait();
    }
    const fb = card.querySelector('[data-vfb]');
    const got = fb.querySelector('.ok') ? 'đúng' : fb.querySelector('.bad') ? 'sai' : 'không chấm';
    rows.push({ id: item.id, kind: item.kind || 'choice', project: n === 0, got, added: attempts() - before, problem: got !== (right ? 'đúng' : 'sai') ? `phản hồi ${got}: ${fb.innerText.slice(0, 100)}` : attempts() - before !== 1 ? `ghi ${attempts() - before} lượt` : '' });
  }
  return rows;
}

const results = [];
for (let chapter = 1; chapter <= 8; chapter += 1) {
  for (const right of [false, true]) {
    const seen = page.errors.length;
    await page.go('about:blank', 50);
    await page.go(`student-dashboard.html#curriculum/${chapter}/lens/checkpoint`, 900);
    const rows = await page.run(submitAll, chapter, right).catch((e) => [{ problem: e.message.split('\n')[0] }]);
    const problems = [...rows.filter((r) => r.problem).map((r) => `${r.id}: ${r.problem}`), ...page.errors.slice(seen).map((e) => e.split('\n')[0])];
    results.push({ chapter, branch: right ? 'đạt' : 'chưa đạt', rows, problems });
    console.log(chapter, right ? 'đạt' : 'chưa đạt', rows.length, problems.join(' ; ') || 'ok');
  }
}
writeFileSync(join(out, 'checkpoints.json'), JSON.stringify(results, null, 1));
page.close();
