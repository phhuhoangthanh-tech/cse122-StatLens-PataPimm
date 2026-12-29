/** Ghép ba ảnh (trước, sau, đặt lại) của vài bài vào một tờ để soát bằng mắt. node sheets.mjs <thư mục> <WxH> <số bài mỗi tờ> */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { open, sleep } from './cdp.mjs';

const [out, size, per] = [process.argv[2], process.argv[3], Number(process.argv[4])];
const rows = JSON.parse(readFileSync(join(out, `visual-${size}.json`)));
mkdirSync(join(out, 'sheets'), { recursive: true });
const page = await open();
await page.viewport(1500, 900);
for (let i = 0; i * per < rows.length; i += 1) {
  const html = rows.slice(i * per, (i + 1) * per).map((r) => `<section><h2>${r.id} · đổi ${r.changed?.key}: ${r.changed?.from} → ${r.changed?.to}</h2><div>${(r.images || []).filter((f) => existsSync(join(out, f))).map((f) => `<img src="${pathToFileURL(join(out, f))}">`).join('')}</div></section>`).join('');
  const file = join(out, 'sheets', `${size}-${String(i + 1).padStart(2, '0')}.html`);
  writeFileSync(file, `<meta charset="utf-8"><style>body{margin:0;font:14px sans-serif;width:1500px}h2{font-size:16px;margin:8px}div{display:flex;gap:6px;align-items:flex-start}img{width:${size.startsWith('360') ? 242 : 490}px;border:1px solid #999}${size.startsWith('360') ? 'body{display:grid;grid-template-columns:1fr 1fr;align-items:start}h2{font-size:13px}' : ''}</style>${html}`);
  await page.send('Page.navigate', { url: pathToFileURL(file).href });
  await sleep(700);
  await page.shot('body', file.replace('.html', '.png'), 4000);
}
page.close();
