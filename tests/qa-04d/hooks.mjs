/** Bước L của 42 bài trên trình duyệt thật (8 ca G của 04G) ở 360×800 và 1366×768.
 * node tests/qa-04d/hooks.mjs <thư-mục-ảnh> */
import { mkdirSync } from 'node:fs';
import { open } from './cdp.mjs';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const page = await open();

/* Chạy trong trang: trả về danh sách lỗi theo ca. `half` 1 dừng ở phản hồi sai đầu tiên để chụp ảnh. */
async function cases(code, half) {
  const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));
  const { HOOKS, hookOptions, UNKNOWN } = await import('/js/modules/curriculum/hooks.js');
  const bad = [];
  const $ = (s) => document.querySelector(s);
  const click = async (id) => { $(`[data-hook="${id}"]`).click(); await wait(); };
  const fb = () => $('#deep-hook [data-fb]').textContent;
  const fig = () => $('#deep-hook [data-result]')?.textContent || '';
  const hook = HOOKS[code];
  const options = hookOptions(code);
  const right = options.find((o) => o.ok);
  const [w1, w2] = options.filter((o) => !o.ok);
  if (half === 1) {
    if ($('#hook-title')?.textContent !== hook.title) bad.push('G01 sai đề');
    if (fb().trim() || $('[data-move]').children.length) bad.push('G01 lộ trước dự đoán');
    if ($('[data-base]').open) bad.push('G01 kiến thức nền mở sẵn');
    if ($('#deep-hook').compareDocumentPosition($('[data-base]')) !== 4) bad.push('G01 thứ tự');
    await click(w1.id);
    if (!fb().includes(w1.hint)) bad.push('G03 gợi ý');
    $('[data-more]').click(); await wait();
    if (!fb().includes(w1.simpler)) bad.push('G03 giải thích');
    await click(w2.id);
    if (!fb().includes(w2.hint) || fb().includes(w1.simpler) || fb().includes(w1.hint)) bad.push('G04 còn gợi ý cũ');
    return bad;
  }
  await click(UNKNOWN);
  if (!fb().includes(hook.start) || document.querySelector('[data-hook].is-wrong')) bad.push('G05 chưa biết');
  await click(right.id);
  if (!fb().includes(right.why) || !$(`[data-hook="${right.id}"]`).classList.contains('is-right')) bad.push('G02 đáp án đúng');
  const before = fig();
  const toggle = $('[data-toggle]');
  const range = $('[data-range]');
  if ($('[data-branch]')) {
    for (const id of ['pre', 'cod']) { if ($(`[data-branch="${id}"]`).getAttribute('aria-expanded') !== 'true') { $(`[data-branch="${id}"]`).click(); await wait(); } }
    if (!$('[data-move]').textContent.includes('Không gian mẫu')) bad.push('G06 mở đủ nhánh mà chưa đọc đường đi');
  } else if (toggle) {
    toggle.click(); await wait();
    if (!fig() || fig() === before) bad.push('G06 nút không hiện kết quả');
    $('[data-toggle]').click(); await wait();
    if (fig() !== before) bad.push('G06 không quay lại được');
  } else if (range) {
    const seen = new Set();
    for (let v = Number(range.min); v <= Number(range.max) + 1e-9; v += Number(range.step)) {
      range.value = String(v); range.dispatchEvent(new Event('input', { bubbles: true })); await wait(5);
      seen.add(fig());
    }
    if (seen.size < 2) bad.push('G06 thanh trượt không đổi hình');
  } else bad.push('G06 thiếu thao tác');
  if (code === '1.3') {
    $('[data-support] details').open = true;
    const sup = async (id) => { $(`[data-sup="${id}"]`).click(); await wait(); };
    const text = () => $('[data-support] .exercise-fb').textContent;
    await sup('square'); if (!text().includes('giữ hai vai')) bad.push('1.3 nhánh 25');
    await sup('pairs'); if (!text().includes('chưa phân công') || text().includes('giữ hai vai')) bad.push('1.3 nhánh 10');
    $('[data-simple]').click(); await wait(); if (!text().includes('Ai chịu trách nhiệm')) bad.push('1.3 giải thích 10');
    await sup('ordered'); if (!text().includes('còn 4 người')) bad.push('1.3 nhánh 20');
    $('[data-size]').click(); await wait();
    if (text().trim() || !$('[data-sup="square"]').textContent.includes('36')) bad.push('1.3 đổi cỡ đội');
    await sup('square'); if (!text().includes('giữ hai vai')) bad.push('1.3 nhánh 36');
  }
  if (document.documentElement.scrollWidth - innerWidth > 1) bad.push('tràn ngang');
  return bad;
}

const rows = [];
for (const [w, h] of [[360, 800], [1366, 768]]) {
  await page.viewport(w, h);
  await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });
  const lessons = await page.run(async () => Object.values((await import('/js/modules/curriculum/registry.js')).MICRO_LESSONS_BY_ID).map((l) => [l.id, l.code, l.chapterId]));
  await page.run(() => Object.keys(localStorage).filter((k) => k.startsWith('statlens_hook')).forEach((k) => localStorage.removeItem(k)));
  for (const [id, code, ch] of lessons) {
    const url = `student-dashboard.html#curriculum/${ch}/lens/${id}/`;
    const load = async (stage) => { await page.go('about:blank', 30); await page.go(url + stage, 100); await page.run(async () => { for (let i = 0; i < 100 && !document.querySelector('#hook-ask'); i += 1) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 250)); }); };
    let bad = [];
    let askTop = null;
    try {
      await load('L');
      askTop = await page.run(() => { scrollTo(0, 0); return Math.round(document.querySelector('#hook-ask').getBoundingClientRect().bottom); });
      await page.shot('#deep-hook', `${out}/${code}-${w}-truoc.png`);
      bad = await page.run(cases, code, 1);
      await page.shot('#deep-hook', `${out}/${code}-${w}-sau.png`);
      bad.push(...await page.run(cases, code, 2));
      /* G07: tải lại giữ đúng lựa chọn cuối; không có phản hồi của lựa chọn trước. */
      const kept = await page.run(() => [document.querySelector('[data-hook][aria-pressed="true"]')?.dataset.hook, document.querySelector('#deep-hook [data-fb]').textContent]);
      await load('L');
      const again = await page.run(() => [document.querySelector('[data-hook][aria-pressed="true"]')?.dataset.hook, document.querySelector('#deep-hook [data-fb]').textContent]);
      if (again[0] !== kept[0] || again[1] !== kept[1]) bad.push('G07 khôi phục');
      /* G08: L → E → N → L. */
      for (const stage of ['E', 'N']) {
        await page.run((s) => { location.hash = location.hash.replace(/\/[LEN]$/, `/${s}`); }, stage);
        await new Promise((r) => setTimeout(r, 500));
        if (!await page.run(() => Boolean(document.querySelector('.lens-panel')?.textContent.length > 100))) bad.push(`G08 ${stage} trống`);
      }
      await page.run(() => { location.hash = location.hash.replace(/\/N$/, '/L'); });
      await new Promise((r) => setTimeout(r, 500));
      if (await page.run(() => document.querySelector('[data-hook][aria-pressed="true"]')?.dataset.hook) !== kept[0]) bad.push('G08 quay lại L');
    } catch (e) {
      /* Ghi lại trang đang hiện gì, để phân biệt trang trắng do tải chậm với lỗi của bài. */
      const seen = await page.run(() => `${location.hash} | ${document.readyState} | ${document.body.innerText.slice(0, 80)}`).catch(() => '?');
      bad.push(`${e.message.split('\n')[0]} @ ${seen.replace(/\s+/g, ' ')}`);
    }
    rows.push({ code, w, h, askTop, bad });
  }
}
for (const [w, h] of [[360, 800], [1366, 768]]) {
  const set = rows.filter((r) => r.w === w);
  const below = set.filter((r) => r.askTop > h).map((r) => r.code);
  console.log(`${w}x${h}: ${set.length} bài, lỗi ${set.filter((r) => r.bad.length).length}; câu hỏi nằm dưới màn hình đầu: ${below.length} ${below.join(' ')}`);
}
rows.filter((r) => r.bad.length).forEach((r) => console.log(r.code, r.w, r.bad.join('; ')));
console.log(`lỗi JS: ${page.errors.length}`, page.errors.slice(0, 3).join(' | '));
page.close();
