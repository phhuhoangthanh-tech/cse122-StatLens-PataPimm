/** 04J · 12 ca J01–J12 cho What-if Lab ở bước E, thao tác qua giao diện thật; 4 ảnh mỗi bài.
 * node tests/qa-04d/elab.mjs <thư-mục> [mã bài,mã bài] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { open, sleep } from './cdp.mjs';
import { E_SPECS } from '../../js/modules/curriculum/e-specs.js';
import { baseParams, direction, solveGoal, grid } from '../../js/modules/curriculum/e-lab.js';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';
import { PA2 } from '../../js/modules/curriculum/pa2.js';

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const only = process.argv[3]?.split(',');
const all = Object.entries(MICRO_LESSONS_BY_ID);
const lessons = all.filter(([, l]) => !only || only.includes(l.code));
const page = await open();
const login = async (kind) => {
  await page.go('login.html', 300);
  await page.run(async (k) => {
    const a = await import('/js/api.js');
    if (k === 'demo') return void await a.loginStudent('23110123', '23CT1');
    const db = await a.ensureDB();
    let u = db.users.find((x) => x.code === 'QANEW');
    if (!u) { u = { id: 'sv-qa-new', role: 'student', name: 'Bạn', code: 'QANEW', className: '23CT1', status: 'active' }; db.users.push(u); a.saveDBSync(db); }
    a.setCurrentUser(u);
  }, kind);
  await page.go(`student-dashboard.html${kind === 'new' ? '#curriculum/intro' : ''}`, 600);
};
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.confirm = () => true; const make = URL.createObjectURL; URL.createObjectURL = (b) => { b.text().then((t) => { window.__csv = t; }); return make.call(URL, b); }; HTMLAnchorElement.prototype.click = ((c) => function () { if (!this.download) c.call(this); })(HTMLAnchorElement.prototype.click);' });

const url = (id, ch, step = 'E') => `student-dashboard.html#curriculum/${ch}/lens/${id}/${step}`;
const ready = (s) => page.run(async (q) => { for (let i = 0; i < 100 && !document.querySelector(q); i += 1) await new Promise((r) => setTimeout(r, 80)); await new Promise((r) => setTimeout(r, 120)); return Boolean(document.querySelector(q)); }, s);
/* PA2: bước E không còn ba chế độ (mở sẵn các mục thu gọn); thử thách nằm ở bước S. */
let pa = null;
let L = '#deep-e-lab';
const openAll = () => page.run((r) => document.querySelectorAll(r + ' details, [data-challenge]').forEach((d) => { d.open = true; }), L);
const goE = async (id, ch) => { L = '#deep-e-lab'; await page.go('about:blank', 30); await page.go(url(id, ch), 80); const ok = await ready('#deep-e-lab section'); if (pa) await openAll(); return ok; };
const goGoal = async () => {
  if (!pa) return false;
  const [, , , id] = (await page.run(() => location.hash)).split('/');
  const ch = (await page.run(() => location.hash)).match(/curriculum\/(\d+)/)[1];
  L = '[data-challenge-lab]';
  await page.go('about:blank', 30); await page.go(url(id, ch, 'S'), 80); await ready(L + ' section'); await openAll();
  return true;
};
const goExplore = async () => {
  if (!pa) return false;
  if (L === '#deep-e-lab') return true;
  const hash = await page.run(() => location.hash);
  return goE(hash.split('/')[3], hash.match(/curriculum\/(\d+)/)[1]);
};
const click = async (sel) => { if (pa && sel.startsWith('[data-mode="goal"]')) return goGoal(); if (pa && sel.startsWith('[data-mode=')) return goExplore(); const ok = await page.run((s) => { const e = document.querySelector(s); if (!e || e.disabled) return false; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, `${L} ${sel}`); await sleep(25); return ok; };
const change = async (sel, value) => { await page.run((s, v) => { const e = document.querySelector(s); if (e.type === 'checkbox') e.checked = v; else e.value = v; e.dispatchEvent(new Event(e.matches('textarea,[data-totalin]') ? 'input' : 'change', { bubbles: true })); }, `${L} ${sel}`, value); await sleep(25); };
const state = () => page.run((root) => {
  const lab = document.querySelector(root);
  const id = location.hash.split('/')[3];
  const key = Object.keys(localStorage).find((k) => k.startsWith('statlens_wl:') && k.endsWith(root === '#deep-e-lab' ? id : id + ':S'));
  return {
    text: lab.innerText,
    msg: lab.querySelector('[data-msg]')?.textContent || '',
    saved: key ? JSON.parse(localStorage.getItem(key)) : null,
    wide: document.documentElement.scrollWidth - innerWidth,
    clipped: [...lab.querySelectorAll('.table-wrap')].filter((w) => w.offsetParent && w.scrollWidth > w.clientWidth + 1).length,
    broken: (lab.innerText.match(/NaN|undefined|Infinity|\[object/) || [''])[0],
    unnamed: [...lab.querySelectorAll('input,textarea,button,svg')].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.[0]?.textContent.trim() || e.closest('label'))).length
  };
}, L);
const key = async (name, code, vk) => { for (const type of ['keyDown', 'keyUp']) await page.send('Input.dispatchKeyEvent', { type, key: name, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' && name === 'Enter' ? { text: '\r' } : {}) }); await sleep(30); };
const invalid = (s) => s.text.includes('không xác định') || s.text.includes('không phải') || s.text.includes('không có');
const num = (v) => String(v).replace('.', ',');

/* Đặt đúng một biến qua ô nhập; công tắc thì bấm nút. */
const set = async (control, value) => (control.choices ? click(`[data-set="${control.k}"][data-v="${value}"]`) : change(`[data-num="${control.k}"]`, num(value)));

const rows = [];
await page.viewport(1366, 768);
await login('demo');

for (const [id, lesson] of lessons) {
  const { code } = lesson;
  pa = PA2[code] || null;
  const ch = Number(code.split('.')[0]);
  const spec = E_SPECS[code];
  const base = baseParams(spec);
  const [pk, pv] = spec.predict;
  const goalC = spec.controls.find((c) => c.k === spec.goal.k);
  const solved = solveGoal(spec);
  const errorsBefore = page.errors.length;
  const check = (j, pass, note) => rows.push({ code, id, case: j, result: pass ? 'PASS' : 'FAIL', note });
  const sound = (s) => !s.broken && s.wide <= 0;
  try {
    await page.run((k) => Object.keys(localStorage).filter((x) => x.startsWith('statlens_wl:') && x.endsWith(k)).forEach((x) => localStorage.removeItem(x)), id);
    await page.viewport(1366, 768);
    // J01: mở thẳng và đi từ L.
    let ok = await goE(id, ch);
    let s = await state();
    await page.go('about:blank', 30); await page.go(url(id, ch, 'L'), 100);
    await ready('.lens-nav-foot [data-next="E"]');
    await page.run(() => document.querySelector('.lens-nav-foot [data-next="E"]').click());
    const fromL = await ready('#deep-e-lab section');
    if (pa) await openAll();
    check('J01', ok && fromL && s.text.includes(pa ? pa.q : spec.bridge || spec.q) && s.text.includes('Tôi chưa biết') && (pa || s.text.includes('Dữ kiện đang xem')) && sound(s), `mở thẳng và từ L; ${s.broken}`);
    await page.shot(L, `${out}/${code}-1366-goc.png`);

    // J02: đoán sai, đoán đúng, bỏ qua.
    const truth = direction(spec);
    const wrong = ['up', 'down', 'same'].find((d) => d !== truth);
    const hidden = !s.text.includes('thí nghiệm cho thấy');
    await click(`[data-guess="${wrong}"]`);
    const a = await state();
    await click(`[data-guess="${truth}"]`);
    const b = await state();
    await click('[data-guess="x"]');
    const c = await state();
    check('J02', hidden && a.text.includes('khác dự đoán') && b.text.includes('(khớp)') && c.text.includes(pa ? 'Kết quả thật' : 'Chưa biết cũng được') && c.saved.history.length === 3, `đáp án mô hình: ${truth}`);
    await page.shot(L, `${out}/${code}-1366-doi.png`);
    s = await state();
    check('J04a', s.saved.params[pk] === pv && sound(s), `kịch bản ${pk}=${pv}`);

    // J03: một biến bằng bàn phím trên thanh trượt, ở chế độ Tự do.
    await click('[data-mode="free"]');
    await click('[data-reset]');
    const slider = spec.controls.find((x) => !x.choices);
    if (slider) {
      const up = base[slider.k] < slider.max;
      await page.run((q) => document.querySelector(q).focus(), `${L} [data-range="${slider.k}"]`);
      await (up ? key('ArrowRight', 'ArrowRight', 39) : key('ArrowLeft', 'ArrowLeft', 37));
      await sleep(60);
      s = await state();
      const expected = Math.round((base[slider.k] + (up ? slider.step : -slider.step)) * 1e6) / 1e6;
      const others = spec.controls.filter((x) => x.k !== slider.k).every((x) => s.saved.params[x.k] === base[x.k]);
      await change(`[data-lock="${slider.k}"]`, true);
      const locked = await page.run((q) => document.querySelector(q).disabled, `${L} [data-num="${slider.k}"]`);
      await change(`[data-lock="${slider.k}"]`, false);
      check('J03', s.saved.params[slider.k] === expected && others && locked && sound(s), `bàn phím ${slider.k}=${s.saved.params[slider.k]} (chờ ${expected}); khóa=${locked}`);
    } else {
      const only1 = spec.controls[0];
      await click(`[data-set="${only1.k}"][data-v="${base[only1.k] ? 0 : 1}"]`);
      s = await state();
      check('J03', s.saved.params[only1.k] !== base[only1.k] && sound(s), 'công tắc');
    }

    // J04: nhiều biến, chọn điểm trên đồ thị, về gốc.
    await click('[data-reset]');
    for (const x of spec.controls.slice(0, 2)) await set(x, x.choices ? (x.value ? 0 : 1) : (x.value === x.max ? x.min : x.max));
    s = await state();
    const many = spec.controls.length < 2 || s.text.includes('biến cùng lúc');
    await click('[data-reset]');
    const picked = await page.run(() => { const dots = [...document.querySelectorAll('#deep-e-lab [data-x]')]; const d = dots.at(-1); if (!d) return null; const v = Number(d.dataset.x); d.dispatchEvent(new MouseEvent('click', { bubbles: true })); return v; });
    await sleep(40);
    const at = await state();
    await click('[data-reset]');
    const back = await state();
    check('J04', many && (picked === null || at.saved.params[spec.sweep] === picked) && JSON.stringify(back.saved.params) === JSON.stringify(base) && sound(s) && sound(back), `điểm đồ thị ${spec.sweep}=${picked}`);

    // J05: biên mọi điều khiển, can thiệp suy biến, dữ liệu sai.
    let bad = '';
    for (const x of spec.controls) {
      for (const v of [x.min, x.max]) { await set(x, v); const t = await state(); if (!sound(t)) bad += ` ${x.k}=${v}:${t.broken || t.wide}`; }
      await set(x, x.value);
    }
    if (slider) {
      for (const raw of ['', 'abc', String(slider.max + 1000), '-999999', '1e999']) {
        await change(`[data-num="${slider.k}"]`, raw);
        const t = await state();
        if (!t.msg || t.saved.params[slider.k] !== base[slider.k]) bad += ` nhận "${raw}"`;
      }
    }
    check('J05', !bad, bad || 'biên và dữ liệu sai');

    // J06: thử thách: chưa đạt, đạt, tối ưu.
    await click('[data-mode="goal"]'); await click('[data-reset]');
    const values = grid(goalC);
    const fail = values.find((v) => !solved.hits.includes(v));
    let note = '';
    await set(goalC, fail); await click('[data-check]');
    s = await state();
    const f1 = s.text.includes('Chưa đạt mục tiêu');
    await set(goalC, solved.best ?? solved.hits[0]); await click('[data-check]');
    s = await state();
    const f2 = s.text.includes('✓ Đạt mục tiêu') && !s.text.includes('chưa phải');
    let f3 = true;
    if (solved.best !== null && solved.hits.length > 1) {
      await set(goalC, spec.goal.best === 'min' ? solved.hits.at(-1) : solved.hits[0]); await click('[data-check]');
      f3 = (await state()).text.includes('chưa phải mức');
      note = 'có ca đạt nhưng chưa tối ưu';
    }
    check('J06', f1 && f2 && f3, `không đạt ${fail}; đạt ${solved.best ?? solved.hits[0]} ${note}`);

    // J07: tái lập: tải lại cùng bộ số; mô phỏng cùng seed.
    await click('[data-mode="free"]'); await click('[data-reset]');
    const sim = await click('[data-run]');
    const first = (await state()).text;
    if (sim) await click('[data-run]');
    const second = (await state()).text;
    let prefix = true;
    if (sim) {
      await change('[data-seed]', '42'); await click('[data-run]');
      const other = (await state()).text;
      await change('[data-seed]', 'x');
      prefix = Boolean((await state()).msg) && other !== first;
      // Kết quả cũ phải bị bỏ khi đổi dữ kiện.
      if (slider) { await set(slider, base[slider.k] < slider.max ? slider.max : slider.min); prefix = prefix && (await state()).text.includes('kết quả cũ đã bỏ'); await click('[data-reset]'); }
    }
    check('J07', first === second && prefix, sim ? 'seed tái lập, đổi seed, bỏ kết quả cũ' : 'tất định');

    // J08: hai ngộ nhận, đổi lựa chọn, tự sửa trên biến thể.
    await click('[data-mode="guide"]');
    await click('[data-err="0"]'); const e0 = await state();
    await click('[data-err="1"]'); const e1 = await state();
    check('J08', e0.text.includes(spec.errs[0][2]) && e1.text.includes(spec.errs[1][2]) && !e1.text.includes(spec.errs[0][2]) && sound(e0) && sound(e1), `${spec.errs[0][0]} | ${spec.errs[1][0]}`);

    // J09: lưu A/B, đổi tên, khôi phục, xóa, CSV.
    await click('[data-mode="free"]'); await click('[data-reset]'); await click('[data-pin="A"]');
    await change('[data-name]', '=CỘNG("a"),gốc'); await click('[data-save]');
    await set(spec.controls.find((x) => x.k === pk), pv); await click('[data-pin="B"]'); await click('[data-save]');
    const compare = await page.run(() => document.querySelector('#deep-e-lab [data-compare] tbody')?.rows.length);
    await change('[data-name]', 'đã đổi tên'); await click('[data-rename="1"]');
    await click('[data-restore="0"]');
    const restored = await state();
    await click('[data-csv]'); await sleep(80);
    const csv = await page.run(() => window.__csv || '');
    await click('[data-delete="0"]'); await click('[data-unpin]');
    const after = await state();
    check('J09', compare === 2 && JSON.stringify(restored.saved.params) === JSON.stringify(base) && restored.saved.saves.length === 2 && restored.saved.saves[1].name === 'đã đổi tên' && restored.saved.saves[1].params[pk] === pv && csv.includes('"\'=CỘNG(""a""),gốc"') && after.saved.saves.length === 1 && !Object.keys(after.saved.pins).length, `csv ${csv.length} ký tự`);

    // J10: tải lại, hồ sơ khác, E → N → E → S.
    await set(spec.controls.find((x) => x.k === pk), pv);
    await goE(id, ch);
    const reloaded = (await state()).saved;
    await page.run(() => document.querySelector('.lens-nav-foot [data-next="N"]').click());
    const atN = await ready('[data-builder] section');
    await page.go(url(id, ch, 'E'), 100); await ready('#deep-e-lab section');
    await page.go(url(id, ch, 'S'), 100);
    const atS = await ready('[data-s-tab]');
    await login('new'); await goE(id, ch);
    await click('[data-mode="free"]');
    const stranger = await state();
    await page.run((k) => Object.keys(localStorage).filter((x) => x.startsWith('statlens_wl:') && x.endsWith(k) && !JSON.parse(localStorage.getItem(x)).saves.length).forEach((x) => localStorage.removeItem(x)), id);
    await login('demo'); await goE(id, ch);
    const mine = await state();
    check('J10', reloaded.params[pk] === pv && reloaded.saves.length === 1 && atN && atS && !stranger.text.includes('Xuất CSV') && !stranger.text.includes('đã đổi tên') && mine.saved.saves.length === 1, `giữ bản lưu, không trộn hồ sơ, N và S mở được [${reloaded.params[pk]} ${reloaded.saves.length} ${atN} ${atS} ${stranger.saved?.saves?.length} ${stranger.text.includes('đã đổi tên')} ${mine.saved?.saves?.length}]`);

    // J11: 360×800, ≈200% (683×384), tên trợ năng, bàn phím.
    await click('[data-reset]'); await click('[data-mode="guide"]');
    await page.run((k) => Object.keys(localStorage).filter((x) => x.startsWith('statlens_wl:') && x.endsWith(k)).forEach((x) => localStorage.removeItem(x)), id);
    let layout = '';
    for (const [w, h] of [[360, 800], [683, 384]]) {
      await page.viewport(w, h); await goE(id, ch);
      s = await state();
      if (!sound(s) || s.unnamed) layout += ` ${w}: tràn ${s.wide}, thiếu tên ${s.unnamed}`;
      if (w === 360) await page.shot(L, `${out}/${code}-360-goc.png`);
      await page.run((q) => document.querySelector(q).focus(), `${L} [data-guess="x"]`);
      await key('Enter', 'Enter', 13); await sleep(80);
      s = await state();
      const focus = await page.run(() => document.activeElement?.getAttribute('data-guess'));
      if (!s.text.includes(pa ? 'Kết quả thật' : 'Chưa biết cũng được') || focus !== 'x' || !sound(s)) layout += ` ${w}: bàn phím/tiêu điểm ${focus}, tràn ${s.wide}`;
      if (s.clipped) layout += ` ${w}: ${s.clipped} bảng bị cắt cột`;
      if (w === 360) await page.shot(L, `${out}/${code}-360-doi.png`);
      await click('[data-mode="free"]'); s = await state(); if (!sound(s) || s.unnamed) layout += ` ${w} tự do: tràn ${s.wide}, thiếu tên ${s.unnamed}`;
      await click('[data-mode="goal"]'); s = await state(); if (!sound(s)) layout += ` ${w} thử thách: tràn ${s.wide}`;
      await click('[data-mode="guide"]');
    }
    check('J11', !layout, layout || '360 và 683 không tràn, điều khiển có tên, Enter giữ tiêu điểm');

    // J12: đổi nhanh, chuyển bài, quay lại.
    await page.viewport(1366, 768); await goE(id, ch);
    await click('[data-mode="free"]');
    await page.run((merged) => { for (let i = 0; i < 30; i += 1) document.querySelector(merged ? `#deep-e-lab [data-pa2="${i % 3}"]` : `#deep-e-lab [data-mode="${['guide', 'free', 'goal'][i % 3]}"]`).click(); }, Boolean(pa));
    const next = all[(all.findIndex(([x]) => x === id) + 1) % all.length];
    await page.go(url(next[0], Number(next[1].code.split('.')[0])), 200); await ready('#deep-e-lab section');
    await page.go(url(id, ch), 200); await ready('#deep-e-lab section');
    await click('[data-mode="free"]'); await click('[data-pin="A"]');
    s = await state();
    const pins = await page.run(() => document.querySelectorAll('#deep-e-lab [data-compare] tbody tr').length);
    check('J12', pins === 1 && sound(s) && page.errors.length === errorsBefore, page.errors.slice(errorsBefore).join(' | ').slice(0, 200) || 'một thao tác một lượt, không lỗi JS');
  } catch (e) {
    check('CRASH', false, e.message.slice(0, 200));
  }
  if (code === '1.1') await gate(id);
  console.log(code, rows.filter((r) => r.code === code && r.result === 'FAIL').map((r) => `${r.case}: ${r.note}`).join(' ; ') || 'ok');
}

/** Cổng 1.1: tái hiện chọn một lá → thiếu → đủ → đúng → 70 thành 75; bảng J2; bước 5%; xu–xúc xắc. */
async function gate(id) {
  pa = PA2['1.1'] || null;
  const check = (j, pass, note) => rows.push({ code: '1.1', id, case: j, result: pass ? 'PASS' : 'FAIL', note });
  await page.viewport(1366, 768);
  await page.run((k) => Object.keys(localStorage).filter((x) => x.startsWith('statlens_wl:') && x.endsWith(k)).forEach((x) => localStorage.removeItem(x)), id);
  await goE(id, 1);
  await click('[data-leaf="0"]'); await click('[data-leafcheck]'); const a = (await state()).text;
  await click('[data-leaf="2"]'); await click('[data-leafcheck]'); const b = (await state()).text;
  await change('[data-totalin]', '145'); await click('[data-total]'); const c = (await state()).text;
  await click('[data-mode="free"]'); await change('[data-num="x"]', '75'); const d = await state();
  check('G-lá', a.includes('Còn thiếu 1') && b.includes('Đủ hai lá') && c.includes('✓ Đúng: 70 + 75 = 145') && !d.text.includes('Đủ hai lá') && !d.text.includes('✓ Đúng') && d.text.includes('137,5'), 'phản hồi cũ bị bỏ, hiện 137,5');
  const table = [[0, '250'], [50, '175'], [70, '145'], [75, '137,5'], [80, '130'], [85, '122,5'], [86, '121'], [87, '119,5'], [90, '115'], [100, '100']];
  const wrong = [];
  for (const [x, total] of table) { await change('[data-num="x"]', String(x)); if (!(await state()).text.includes(`1.000 đơn: ${total} (gốc 145)`)) wrong.push(x); }
  check('G-bảng', !wrong.length, `10 mốc J2 ${wrong.join(',')}`);
  await click('[data-mode="goal"]'); await click('[data-reset]'); await click('[data-step="5"]');
  await change('[data-num="x"]', '90'); await click('[data-check]');
  const g5 = (await state()).text;
  await click('[data-step="1"]'); await click('[data-check]');
  const g1 = (await state()).text;
  check('G-bước', g5.includes('đúng mức nhỏ nhất') && g1.includes('chưa phải mức nhỏ nhất'), '90% ở bước 5% và 1%');
  const coin = [];
  await click('[data-mode="free"]');
  if (!pa) await page.run(() => [...document.querySelectorAll('#deep-e-lab details')].at(-1).querySelector('summary').click());
  for (const [q, p] of [[0, '0,3333'], [0.5, '0,1667'], [1, '0']]) { await click(`[data-q="${q}"]`); if (!(await state()).text.includes(`(1 − q) × 2/6 = ${p}`)) coin.push(q); }
  await change('[data-num="x"]', '80'); await click('[data-q="1"]'); await click('[data-qreset]');
  const r1 = await state(); await click('[data-reset]'); const r2 = await state();
  check('G-xu', !coin.length && r1.saved.q === 0.5 && r1.saved.params.x === 80 && r2.saved.params.x === 70, `xu–xúc xắc và hai nút đặt lại riêng [${coin} ${r1.saved.q} ${r1.saved.params.x} ${r2.saved.params.x}]`);
}

const failed = rows.filter((r) => r.result === 'FAIL');
writeFileSync(`${out}/elab-results.json`, JSON.stringify({ rows, errors: page.errors }, null, 1));
const j = rows.filter((r) => /^J\d\d$/.test(r.case));
console.log(`J: ${j.filter((r) => r.result === 'PASS').length}/${j.length} PASS; phụ: ${rows.length - j.length}; FAIL tổng ${failed.length}; lỗi JS ${page.errors.length}`);
page.close();
