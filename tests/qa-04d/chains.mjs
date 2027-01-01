/**
 * D04 trên trình duyệt: mỗi bài, mỗi nhiệm vụ S1–S3: sai 5 lần liên tiếp bằng chính biểu mẫu, rồi giải đúng một đề mới.
 * Đáp án đúng/sai lấy từ lõi của ứng dụng; mọi thao tác trả lời đi qua giao diện.
 * node tests/qa-04d/chains.mjs <thư mục bằng chứng> [bài,bài]
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { open } from './cdp.mjs';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const only = process.argv[3];
const lessons = Object.entries(MICRO_LESSONS_BY_ID).filter(([id]) => !only || only.split(',').includes(id));
const page = await open();
await page.viewport(1366, 768);
await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });

async function chain(lessonId, chapterId, tab) {
  const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));
  const until = async (test) => { for (let i = 0; i < 40 && !test(); i += 1) await wait(100); return test(); };
  const { engineFor } = await import('/js/modules/adaptive/panel.js');
  const { getCurrentUser } = await import('/js/api.js');
  const { getMicroLesson } = await import('/js/modules/curriculum/registry.js');
  const lesson = getMicroLesson(lessonId);
  const user = getCurrentUser();
  const { engine } = engineFor(lesson, user);
  const tabs = () => [...document.querySelectorAll('[data-s-tab]')];
  const card = () => document.querySelector('[data-adaptive] .ad-card');
  const goS = async () => {
    location.hash = `curriculum/${chapterId}/lens/${lessonId}/S`;
    await until(() => tabs().length > tab);
    tabs()[tab].click();
    return until(() => document.querySelector('[data-adaptive] [data-ad-form], [data-adaptive] .ad-fb'));
  };
  if (!(await goS())) return { tab, problems: ['không mở được nhiệm vụ'], wrong: [] };
  const label = tabs()[tab].textContent.trim();
  const slot = `S${tab + 1}`;
  const wrong = [];
  const problems = [];
  let solved = false;
  const rightOf = (step) => (step.options ? step.options.find((o) => o.ok).id : String(step.answer));
  const wrongOf = (step) => {
    if (step.options) return step.options.find((o) => !o.ok).id;
    const value = step.wrongs?.[0]?.value ?? (step.pct ? (step.answer > 0.5 ? 0.011 : 0.989) : step.answer * 3 + 7);
    return step.pct && value > 1 ? `${value * 100}%` : String(value);
  };
  const submit = async (form, value) => {
    const radio = [...form.querySelectorAll('input[type=radio]')];
    if (radio.length) { const hit = radio.find((r) => r.value === value); if (!hit) return false; hit.click(); } else {
      const input = form.querySelector('input[name=answer]');
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    form.querySelector('button[type=submit]').click();
    await wait();
    return true;
  };
  for (let turn = 0; turn < 80 && !solved; turn += 1) {
    const form = card()?.querySelector('[data-ad-form]');
    if (form) {
      const view = engine.view(slot);
      if (!view.step) { problems.push('lõi không có bước đang mở'); break; }
      const failing = wrong.length < 5;
      const prompt = `${card().querySelector('.exercise-q').textContent.trim()} ${card().querySelector('[data-ad-fig]')?.textContent.replace(/\s+/g, ' ').trim()}`;
      const ok = await submit(form, failing ? wrongOf(view.step) : rightOf(view.step));
      if (!ok) { problems.push('phương án của lõi không có trên giao diện'); break; }
      const bad = card()?.querySelector('.ad-fb .bad');
      const refused = card()?.querySelector('[data-ad-err]')?.textContent;
      if (refused && card().querySelector('[data-ad-form]')) { problems.push(`biểu mẫu từ chối: ${refused}`); break; }
      if (failing) {
        if (!bad) { problems.push(`câu trả lời sai lại được chấm đúng ở lượt ${wrong.length + 1}`); break; }
        wrong.push({
          n: wrong.length + 1,
          question: view.step.ask,
          prompt,
          support: card().querySelector('.badge')?.textContent.trim(),
          keptSolution: Boolean(card().querySelector('.ad-stage')),
          shownAnswer: card().querySelector('.ad-recap dd:last-of-type, .ad-recap div:last-child dd')?.textContent.trim()
        });
      } else if (bad) { problems.push('đáp án của lõi bị chấm sai'); break; } else if (engine.view(slot).cur.status === 'done') solved = true;
      continue;
    }
    const probe = card()?.querySelector('[data-ad="probe"]');
    const button = card()?.querySelector('.ad-actions [data-ad="advance"], .ad-actions [data-ad="next"]');
    if (button) { button.click(); await wait(); continue; }
    const theory = card()?.querySelector('.ad-actions [data-ad="theory"]');
    if (theory) { theory.click(); await wait(400); if (!(await goS())) { problems.push('không quay lại được S sau khi ôn N'); break; } continue; }
    if (probe) { probe.click(); await wait(); continue; }
    problems.push(`kẹt: ${(document.querySelector('[data-adaptive]')?.innerText || '').slice(0, 120)}`);
    break;
  }
  if (wrong.length < 5) problems.push(`chỉ sai được ${wrong.length} lần`);
  if (!solved) problems.push('không giải được đề mới sau chuỗi sai');
  if (new Set(wrong.map((w) => w.prompt)).size < 2) problems.push('đề không đổi trong chuỗi sai');
  if (wrong.some((w) => !w.keptSolution)) problems.push('có lượt sai không giữ lời giải để đọc');
  return { tab, label, wrong, solved, problems };
}

const file = join(out, 'chains.json');
/* Chạy lại một số bài thì giữ kết quả các bài khác. */
const results = only && existsSync(file) ? JSON.parse(readFileSync(file)).filter((r) => !only.split(',').includes(r.id)) : [];
for (const [id, lesson] of lessons) {
  await page.go('about:blank', 50);
  await page.go(`student-dashboard.html#curriculum/${lesson.chapterId}/lens/${id}/S`, 900);
  for (let tab = 0; tab < 3; tab += 1) {
    const seen = page.errors.length;
    const row = await page.run(chain, id, lesson.chapterId, tab).catch((e) => ({ tab, wrong: [], problems: [e.message.split('\n')[0]] }));
    row.problems.push(...page.errors.slice(seen).map((e) => `lỗi JS: ${e.split('\n')[0]}`));
    results.push({ id, slot: `S${tab + 1}`, ...row });
    console.log(id, `S${tab + 1}`, row.wrong.length, row.problems.join(' ; ') || 'ok');
  }
  writeFileSync(file, JSON.stringify(results, null, 1));
}
console.log('chuỗi', results.length, 'lượt sai', results.reduce((s, r) => s + r.wrong.length, 0), 'có vấn đề', results.filter((r) => r.problems.length).length);
page.close();
