/** Bài 1.1 theo ca H01–H08 của 04H trên trình duyệt thật.
 * node tests/qa-04d/lesson11.mjs <thư-mục-ảnh> */
import { mkdirSync } from 'node:fs';
import { open, sleep } from './cdp.mjs';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const page = await open();
const bad = [];
const check = (ok, name) => { if (!ok) bad.push(name); };
const url = 'student-dashboard.html#curriculum/1/lens/ch01-sample-space/';
const load = async (stage, ready) => {
  await page.go('about:blank', 30);
  await page.go(url + stage, 100);
  await page.run(async (s) => { for (let i = 0; i < 100 && !document.querySelector(s); i += 1) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 300)); }, ready);
};
const text = (s) => page.run((q) => document.querySelector(q)?.innerText || '', s);
const click = (s) => page.run(async (q) => { document.querySelector(q).click(); await new Promise((r) => setTimeout(r, 40)); }, s);
/* checkVisibility: nội dung trong khối gập đang đóng vẫn có offsetParent. */
const visible = (s) => page.run((q) => Boolean(document.querySelector(q)?.checkVisibility()), s);
/** Bàn phím thật: đưa focus vào phần tử rồi nhấn Enter. */
const enter = async (s) => {
  await page.run((q) => document.querySelector(q).focus(), s);
  for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined });
  await sleep(120);
};
const wide = () => page.run(() => document.documentElement.scrollWidth - innerWidth);

/* 683×384 tương đương màn 1366×768 phóng 200%. */
for (const [w, h] of [[1366, 768], [360, 800], [683, 384]]) {
  const at = (name) => `${w}: ${name}`;
  await page.viewport(w, h);
  await page.go('login.html', 1000); await page.run(async () => { await (await import('/js/api.js')).loginStudent('23110123', '23CT1'); });
  await page.run(() => { Object.keys(localStorage).filter((k) => /^statlens(_hook|_11e|_11s)/.test(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); });

  await load('L', '#hook-ask');
  const first = await text('#deep-hook');
  check(first.includes('Bạn lập báo cáo hủy đơn') && first.includes('Học xong'), at('H01 đề và lợi ích'));
  check(!/10%|25%|14,5|145/.test(first), at('H02 lộ số hủy'));
  check(!await page.run(() => document.querySelector('[data-base]').open), at('H01 ôn nền phải đóng'));
  check(!(await text('.lens-panel')).includes('Câu 1/1'), at('H01 còn thang một câu'));
  await page.shot('.lens-panel', `${out}/L-truoc-${w}.png`);
  await click('[data-hook="h1.1-w1"]');
  check((await text('[data-fb]')).includes('DH001'), at('H03 bỏ trạng thái'));
  await click('[data-hook="h1.1-w2"]');
  check((await text('[data-fb]')).includes('DH003') && !(await text('[data-fb]')).includes('DH001'), at('H03 đổi lựa chọn'));
  await click('[data-hook="unknown"]');
  check((await text('[data-fb]')).includes('Mở nhánh trả trước') && await visible('[data-branch="pre"]'), at('H04 chưa biết chỉ tới nút có thật'));
  await enter('[data-branch="pre"]');
  await enter('[data-branch="cod"]');
  check((await text('[data-move]')).includes('Không gian mẫu'), at('H08 mở nhánh bằng bàn phím'));
  check(await page.run(() => document.activeElement?.dataset.branch) === 'cod', at('H08 giữ focus'));
  await click('[data-base] summary');
  check(await page.run(() => document.querySelector('[data-hook="unknown"]').getAttribute('aria-pressed')) === 'true', at('H01 mở ôn nền mất lựa chọn'));
  await page.shot('.lens-panel', `${out}/L-sau-${w}.png`);
  await load('L', '#hook-ask');
  check((await text('[data-move]')).includes('Không gian mẫu'), at('H06 khôi phục nhánh đã mở'));
  check(await wide() <= 1, at('H08 tràn ngang L'));

  await load('E', '[data-card="equal"]');
  check(!await visible('#deep-e-anchor'), at('H02 thí nghiệm mở sớm'));
  check(!/145|14,5%\s*\n|0,145/.test(await text('#deep-e-cards .exercise-fb')), at('H02 lộ tổng'));
  await page.shot('.lens-panel', `${out}/E-truoc-${w}.png`);
  await click('#deep-e-cards summary');
  await click('[data-card="equal"] [data-pick="0"]');
  check((await text('[data-card="equal"]')).includes('từng ĐƠN'), at('H03 bốn lá bằng nhau'));
  await click('[data-card="equal"] [data-pick="1"]');
  await click('[data-card="more"] [data-pick="0"]');
  check((await text('[data-card="more"]')).includes('10% của 700'), at('H03 chọn trả trước'));
  await click('[data-card="more"] [data-pick="x"]');
  check(!await visible('#deep-e-anchor'), at('H02 chưa hỏi tỷ lệ mà đã mở thí nghiệm'));
  for (const [i, word] of [[1, 'trung bình'], [2, 'cộng hai tỷ lệ'], [3, '4 nhóm'], [0, '145']]) {
    await click(`[data-card="rate"] [data-pick="${i}"]`);
    check((await text('[data-card="rate"]')).includes(word), at(`H03 tỷ lệ ${i}`));
  }
  /* 04J: thí nghiệm case cũ nằm trong khối gập, người học tự mở. */
  await click('details:has(> #deep-e-anchor) > summary');
  check(await visible('#deep-e-anchor'), at('H05 thí nghiệm không mở'));
  await click('#deep-e-anchor [type="radio"][value="0"]');
  await page.run(async () => { const r = document.querySelector('#deep-e-anchor [type="radio"][value="0"]'); r.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((ok) => setTimeout(ok, 100)); });
  for (const [value, total] of [['90', '0,115'], ['50', '0,175'], ['80', '0,13'], ['70', '0,145']]) {
    await page.run(async (v) => { const r = document.querySelector('#deep-e-anchor [data-param="w"]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((ok) => setTimeout(ok, 80)); }, value);
    check((await text('#deep-e-anchor [data-values]')).includes(total), at(`H05 tỷ trọng ${value}`));
  }
  await page.shot('.lens-panel', `${out}/E-sau-${w}.png`);
  await load('E', '[data-card="rate"]');
  await click('#deep-e-cards summary');
  check((await text('[data-card="rate"]')).includes('145'), at('H06 khôi phục thẻ E'));
  check(await wide() <= 1, at('H08 tràn ngang E'));

  await load('N', '[data-path="0"]');
  await enter('[data-path="0"]');
  await click('[data-path="2"]');
  check((await text('[data-sum]')).includes('145/1.000'), at('H05 cộng lá'));
  await click('[data-path="0"]'); await click('[data-path="2"]'); await click('[data-path="1"]');
  check((await text('[data-sum]')).includes('0,7 × 0,9 = 0,63'), at('H05 lá không hủy'));
  check((await text('[data-ratio]')).includes('70/700 = 10%'), at('H05 mẫu số nhóm'));
  await click('[data-base="0"]');
  check((await text('[data-ratio]')).includes('70/1.000 = 7%'), at('H05 mẫu số chung'));
  await page.shot('[data-paths]', `${out}/N-${w}.png`);
  check(await wide() <= 1, at('H08 tràn ngang N'));

  await load('S', '[data-cell="0"]'); await page.run(() => { document.querySelector('[data-build-box]').open = true; });
  const fill = async (values) => { await page.run(async (vals) => { vals.forEach((v, i) => { const x = document.querySelector(`[data-cell="${i}"]`); x.value = v; x.dispatchEvent(new Event('input', { bubbles: true })); }); document.querySelector('[data-build] [data-form]').requestSubmit(); await new Promise((ok) => setTimeout(ok, 80)); }, values); };
  check(!/108|16%/.test(await text('[data-build]')), at('H07 lộ lời giải'));
  await fill(['12', '', '20', '60']);
  check((await text('[data-build]')).includes('Chưa tính là một lần sai'), at('H07 ô trống'));
  await fill(['12', '120', '20', '80']);
  check((await text('[data-build]')).includes('cả kênh'), at('H07 lỗi cả kênh'));
  await click('[data-build] [data-next]');
  check((await text('[data-build]')).includes('150 thuộc kênh cửa hàng'), at('H07 đề mới'));
  await fill(['30', '100', '5', '45']);
  check((await text('[data-build]')).includes('phải cộng lại'), at('H07 sai lần hai'));
  await load('S', '[data-cell="0"]'); await page.run(() => { document.querySelector('[data-build-box]').open = true; });
  check((await text('[data-build]')).includes('150 thuộc kênh cửa hàng') && await page.run(() => document.querySelector('[data-cell="1"]').value) === '100', at('H06 khôi phục S'));
  await fill(['30', '120', '5', '45']);
  check((await text('[data-build]')).includes('(có hỗ trợ)') && (await text('[data-build]')).includes('35/200'), at('H07 đúng sau khi sai'));
  await click('[data-build] [data-next]');
  await page.run(() => localStorage.removeItem(Object.keys(localStorage).find((k) => k.startsWith('statlens_11s'))));
  await load('S', '[data-cell="0"]'); await page.run(() => { document.querySelector('[data-build-box]').open = true; });
  await fill(['12', '108', '20', '60']);
  check((await text('[data-build]')).includes('(có hỗ trợ)') && (await text('[data-build]')).includes('32/200 = 16%'), at('H07 khung điền sẵn tính là có hỗ trợ'));
  await page.shot('[data-build]', `${out}/S-${w}.png`);
  check(await wide() <= 1, at('H08 tràn ngang S'));
  await page.run(() => { location.hash = location.hash.replace(/\/S(\/\d+)?$/, '/L'); });
  await sleep(700);
  check((await text('[data-move]')).includes('Không gian mẫu'), at('G08 quay lại L'));
}

console.log(`bài 1.1: ${bad.length} ca không đạt, ${page.errors.length} lỗi JS`);
bad.forEach((b) => console.log(' -', b));
page.errors.slice(0, 3).forEach((e) => console.log(' !', e));
page.close();
process.exit(bad.length || page.errors.length ? 1 : 0);
