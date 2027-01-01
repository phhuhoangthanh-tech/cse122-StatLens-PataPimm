/** 04I · 10 ca I01–I10 cho phần tự dựng ở bước N, bấm qua giao diện thật; 1366×768, 360×800, 683×384 (≈ phóng 200%).
 * node tests/qa-04d/nbuilder.mjs <thư-mục> [mã bài,mã bài] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { open, sleep } from './cdp.mjs';
import { N_SPECS } from '../../js/modules/curriculum/n-specs.js';
import { tokenize, readable } from '../../js/modules/curriculum/n-builder.js';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const only = process.argv[3]?.split(',');
const lessons = Object.entries(MICRO_LESSONS_BY_ID).filter(([, l]) => !only || only.includes(l.code));
const page = await open();

const openN = async (id, chapter, from) => {
  await page.go('about:blank', 30);
  await page.go(`student-dashboard.html#curriculum/${chapter}/lens/${id}/${from || 'N'}`, 100);
  const ready = (selector) => page.run(async (s) => { for (let i = 0; i < 100 && !document.querySelector(s); i += 1) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 200)); return Boolean(document.querySelector(s)); }, selector);
  if (from) { await ready('.lens-nav-foot [data-next="N"]'); await page.run(() => document.querySelector('.lens-nav-foot [data-next="N"]').click()); }
  await ready('[data-builder] section');
  await page.run(() => document.querySelectorAll('[data-n-tab]')[3].click());
};

/* Chạy trong trang: mọi thao tác là click nút của phần tự dựng. */
async function act(steps) {
  const wait = () => new Promise((r) => setTimeout(r, 15));
  const root = () => document.querySelector('[data-builder]');
  for (const [kind, value] of steps) {
    const selector = { step: `[data-step="${value}"]`, pick: `[data-pick="${value}"]`, token: `[data-token="${value}"]` }[kind] || `[data-${kind}]`;
    const el = root().querySelector(selector);
    if (!el) return `thiếu nút ${selector}`;
    el.click(); await wait();
  }
  return '';
}
const state = () => page.run(() => {
  const root = document.querySelector('[data-builder]');
  return {
    text: root.innerText,
    fb: root.querySelector('[data-fb]')?.textContent || '',
    expr: root.querySelector('[data-expr]')?.textContent || '',
    at: [...root.querySelectorAll('[data-step]')].findIndex((b) => b.getAttribute('aria-pressed') === 'true'),
    wide: document.documentElement.scrollWidth - innerWidth,
    broken: (root.innerText.match(/NaN|undefined|Infinity|\[object/) || [''])[0]
  };
});
const tokens = (expr) => tokenize(expr).map((t) => ['token', t]);
const attempt = (expr) => [['clear'], ...tokens(expr), ['check']];

const rows = [];
for (const [w, h] of [[1366, 768], [360, 800], [683, 384]]) {
  await page.viewport(w, h);
  await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });
  await page.run(() => { Object.keys(localStorage).filter((k) => k.startsWith('statlens_nb')).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); });
  for (const [id, lesson] of lessons) {
    const spec = N_SPECS[lesson.code];
    const fails = {};
    const fail = (c, why) => { (fails[c] ||= []).push(why); };
    const expect = (c, ok, why) => { if (!ok) fail(c, why); };
    const run = async (c, actions) => { const missing = await page.run(act, actions); if (missing) fail(c, missing); return state(); };
    const seen = page.errors.length;
    const builds = spec.steps.map((s, i) => [s, i]).filter(([s]) => s.f);
    const picks = spec.steps.map((s, i) => [s, i]).filter(([s]) => s.options);
    try {
      await openN(id, lesson.chapterId);
      let s = await state();
      expect('I01', s.text.includes(spec.steps[0].story || spec.story) && s.text.includes(spec.steps[0].ask), 'mở thẳng N thiếu đề');
      await openN(id, lesson.chapterId, 'E');
      s = await state();
      expect('I01', s.text.includes(spec.title), 'đi từ E không thấy phần dựng đúng bài');
      for (const i of [1, spec.steps.length - 1, 0]) {
        s = await run('I02', [['step', i]]);
        expect('I02', s.at === i && s.text.includes(spec.steps[i].ask), `nhảy tới bước ${i + 1}`);
      }
      if (w !== 683) await page.shot('[data-builder]', `${out}/${lesson.code}-${w}-truoc.png`);

      /* Bước chọn: chưa biết, sai A, sai B, đúng. */
      for (const [step, i] of picks) {
        const c = step.t === 'Đổi điều kiện' || step.t === 'Phản ví dụ' ? 'I07' : 'I04';
        await run('I02', [['step', i]]);
        s = await run('I06', [['pick', 'x']]);
        expect('I06', s.fb.includes('Chưa biết') && s.fb.includes(step.hint), `chưa biết ở bước ${i + 1}`);
        s = await run(c, [['pick', 1]]);
        expect(c, s.fb.includes(step.options[1][1]), `ngộ nhận A bước ${i + 1}`);
        s = await run('I05', [['pick', 2]]);
        expect('I05', s.fb.includes(step.options[2][1]) && !s.fb.includes(step.options[1][1]), `ngộ nhận B bước ${i + 1}`);
        s = await run('I03', [['pick', 0]]);
        expect('I03', s.fb.includes('Đúng') && s.fb.includes(step.options[0][1]), `đáp án bước ${i + 1}`);
      }
      /* Bước dựng. */
      for (const [step, i] of builds) {
        const last = i === spec.steps.length - 1;
        s = await run('I02', [['step', i]]);
        const solution = readable(tokenize(step.f));
        expect(last ? 'I08' : 'I02', !s.text.includes(solution) && !s.fb.trim(), `lộ cách làm trước khi thử, bước ${i + 1}`);
        s = await run('I06', [['unknown']]);
        expect('I06', s.text.includes('Xem cách làm mẫu') && !s.text.includes(solution), `chưa biết bước dựng ${i + 1}`);
        s = await run('I06', [['sample']]);
        expect('I06', s.fb.includes(solution), `xem mẫu bước ${i + 1}`);
        await run('I06', [['reset'], ['step', i]]);
        s = await run('I06', [['token', '+'], ['check']]);
        expect('I06', s.fb.includes('chưa thành câu'), 'nhập không hợp lệ');
        s = await run('I06', [['undo']]);
        expect('I06', s.expr.includes('chưa ghép'), 'hoàn tác');
        s = await run('I04', attempt(step.wrongs[0][0]));
        expect('I04', s.fb.includes(step.wrongs[0][1]), `ngộ nhận A bước dựng ${i + 1}`);
        s = await run('I05', attempt(step.wrongs[1][0]));
        expect('I05', s.fb.includes(step.wrongs[1][1]) && !s.fb.includes(step.wrongs[0][1]), `ngộ nhận B bước dựng ${i + 1}`);
        s = await run(last ? 'I08' : 'I03', attempt(step.f));
        expect(last ? 'I08' : 'I03', s.fb.includes('Đúng') && s.fb.includes(step.why), `dựng đúng bước ${i + 1}`);
      }
      s = await state();
      expect('I10', !s.broken, `giá trị hỏng ${s.broken}`);
      expect('I10', s.wide <= 1, `tràn ngang ${s.wide}px`);
      if (w !== 683) {
        const shotAt = picks.find(([p]) => p.t === 'Đổi điều kiện' || p.t === 'Phản ví dụ') || picks.at(-1);
        await run('I02', [['step', shotAt[1]]]);
        await page.shot('[data-builder]', `${out}/${lesson.code}-${w}-doi.png`);
      }

      /* I09: nghỉ giữa lúc ghép, tải lại, hồ sơ khác. */
      const first = builds[0] || picks[0];
      await run('I09', [['reset'], ['step', first[1]], first[0].f ? ['token', Object.keys(first[0].v)[0]] : ['pick', 1]]);
      const before = await state();
      await openN(id, lesson.chapterId);
      const after = await state();
      expect('I09', after.at === before.at && after.expr === before.expr && after.fb === before.fb, 'không khôi phục đúng sau khi tải lại');
      const leak = await page.run(async (lessonId) => {
        const { mountBuilder } = await import('/js/modules/curriculum/n-builder.js');
        const { getMicroLesson } = await import('/js/modules/curriculum/registry.js');
        const host = document.createElement('div');
        mountBuilder(host, getMicroLesson(lessonId), { user: { id: 'qa-ho-so-khac' } });
        return Boolean(host.querySelector('[data-pick][aria-pressed="true"]')) || host.querySelector('[data-expr]')?.textContent.includes('chưa ghép') === false;
      }, id);
      expect('I09', !leak, 'hồ sơ khác thấy bài đang làm');

      /* I10: bàn phím, rồi I08: sang S. */
      await run('I10', [['reset']]);
      await page.run(() => document.querySelector('[data-builder] [data-pick]').focus());
      for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined });
      await sleep(80);
      s = await state();
      expect('I10', s.fb.trim(), 'Enter không chọn được');
      await page.run(() => document.querySelector('.lens-nav-foot [data-next="S"]').click());
      await sleep(500);
      expect('I08', await page.run(() => location.hash.includes('/S') && document.querySelector('.lens-panel').innerText.length > 200), 'không chuyển được sang S');
    } catch (e) { fail('I10', e.message.split('\n')[0]); }
    page.errors.slice(seen).forEach((e) => fail('I10', `lỗi JS: ${e.split('\n')[0]}`));
    rows.push({ code: lesson.code, id, w, fails });
    if (Object.keys(fails).length) console.log(lesson.code, w, JSON.stringify(fails).slice(0, 400));
  }
}
writeFileSync(`${out}/nbuilder.json`, JSON.stringify(rows, null, 1));
const cases = Array.from({ length: 10 }, (_, i) => `I${String(i + 1).padStart(2, '0')}`);
const passed = lessons.reduce((n, [id]) => n + cases.filter((c) => rows.filter((r) => r.id === id).every((r) => !r.fails[c])).length, 0);
console.log(`ca đạt ${passed}/${lessons.length * 10}, lỗi JS ${page.errors.length}`);
page.close();
