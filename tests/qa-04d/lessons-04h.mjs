/** 42 bài, bốn bước, ở 360×800 và 683×384 (tương đương phóng 200%): bàn phím, tràn ngang, giá trị hỏng khi kéo
 * thanh trượt, tách hồ sơ; riêng bài 1.2 đối chiếu chỉ-A, chỉ-B, hợp, ngoài.
 * node tests/qa-04d/lessons-04h.mjs <tệp-json> */
import { writeFileSync } from 'node:fs';
import { open, sleep } from './cdp.mjs';

const page = await open();
const ready = (selector) => page.run(async (s) => { for (let i = 0; i < 100 && !document.querySelector(s); i += 1) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 250)); }, selector);
const health = () => page.run(() => {
  const panel = document.querySelector('.lens-panel');
  return { chars: panel?.innerText.length || 0, broken: (panel?.innerText.match(/NaN|undefined|Infinity|\[object/) || [''])[0], wide: document.documentElement.scrollWidth - innerWidth };
});

/* Chọn dự đoán đầu tiên rồi kéo từng thanh trượt về hai đầu. */
async function sliders() {
  const wait = () => new Promise((r) => setTimeout(r, 40));
  const bad = [];
  const root = document.querySelector('#deep-e-anchor');
  const radio = root?.querySelector('input[type="radio"]');
  if (!radio) return { n: 0, bad };
  root.closest('details').open = true;
  radio.click(); await wait();
  const ranges = [...root.querySelectorAll('input[type="range"]')];
  for (const r of ranges) {
    for (const v of [r.min, r.max]) {
      r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); await wait();
      const hit = root.innerText.match(/NaN|undefined|Infinity|\[object/);
      if (hit) bad.push(`${r.dataset.param}=${v}: ${hit[0]}`);
    }
  }
  root.querySelector('[data-go="reset"]')?.click(); await wait();
  return { n: ranges.length, bad };
}

/* Bảng H3 kiểu 1.2: |A| = 30, |B| = 25, tổng 60; kỳ vọng viết sẵn, không tính bằng mã ứng dụng. */
async function sets() {
  const wait = () => new Promise((r) => setTimeout(r, 60));
  const bad = [];
  const root = document.querySelector('#deep-e-anchor');
  root.closest('details').open = true;
  const slider = root.querySelector('[data-param="j"]');
  if (!slider) return ['không thấy thanh trượt phần chung'];
  for (const [j, expected] of [[0, [30, 25, 55, 5]], [12, [18, 13, 43, 17]], [20, [10, 5, 35, 25]]]) {
    slider.value = String(j); slider.dispatchEvent(new Event('input', { bubbles: true })); await wait();
    const cells = [...root.querySelectorAll('[data-values] tbody tr')].map((tr) => tr.lastElementChild.textContent.match(/-?[\d,]+/)?.[0]);
    if (!expected.every((x) => cells.includes(String(x)))) bad.push(`j=${j}: ${cells.join('|')} thiếu ${expected.join(',')}`);
  }
  return bad;
}

const rows = [];
for (const [w, h] of [[360, 800], [683, 384]]) {
  await page.viewport(w, h);
  await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });
  await page.run(() => { Object.keys(localStorage).filter((k) => /^statlens(_hook|_11e|_11s)/.test(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); });
  const lessons = await page.run(async () => Object.values((await import('/js/modules/curriculum/registry.js')).MICRO_LESSONS_BY_ID).map((l) => [l.id, l.code, l.chapterId]));
  for (const [id, code, ch] of lessons) {
    const bad = [];
    const seen = page.errors.length;
    let sliderCount = 0;
    try {
      for (const stage of ['L', 'E', 'N', 'S']) {
        await page.go('about:blank', 30);
        await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/${stage}`, 100);
        await ready(stage === 'L' ? '#hook-ask' : '.lens-nav-foot');
        if (stage === 'L') {
          await page.run(() => document.querySelector('[data-hook]').focus());
          for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined });
          await sleep(100);
          if (!await page.run(() => document.querySelector('#deep-hook [data-fb]').textContent.trim())) bad.push('L bàn phím không có phản hồi');
          const leak = await page.run(async (lessonId) => {
            const { mountHook } = await import('/js/modules/curriculum/hooks.js');
            const { getMicroLesson } = await import('/js/modules/curriculum/registry.js');
            const host = document.createElement('div');
            mountHook(host, getMicroLesson(lessonId), { user: { id: 'qa-ho-so-khac' } });
            return Boolean(host.querySelector('[aria-pressed="true"]')) || Boolean(host.querySelector('[data-fb]').textContent.trim());
          }, id);
          if (leak) bad.push('H06 hồ sơ khác thấy lựa chọn');
        }
        if (stage === 'E') {
          if (code === '1.1') await page.run(() => document.querySelector('[data-skip]')?.click());
          const moved = await page.run(sliders);
          sliderCount = moved.n;
          bad.push(...moved.bad.map((x) => `E ${x}`));
          if (code === '1.2') bad.push(...(await page.run(sets)).map((x) => `E tập hợp ${x}`));
        }
        const state = await health();
        if (state.chars < 200) bad.push(`${stage} gần như trống (${state.chars})`);
        if (state.broken) bad.push(`${stage} có "${state.broken}"`);
        if (state.wide > 1) bad.push(`${stage} tràn ngang ${state.wide}px`);
      }
    } catch (e) { bad.push(e.message.split('\n')[0]); }
    bad.push(...page.errors.slice(seen).map((e) => `lỗi JS: ${e.split('\n')[0]}`));
    rows.push({ code, id, w, h, sliders: sliderCount, bad });
    if (bad.length) console.log(code, w, bad.join(' ; '));
  }
}
writeFileSync(process.argv[2], JSON.stringify(rows, null, 1));
console.log(`${rows.length} lượt bài, ${rows.filter((r) => r.bad.length).length} lượt có lỗi, ${rows.filter((r) => r.sliders).length} lượt có thanh trượt`);
page.close();
