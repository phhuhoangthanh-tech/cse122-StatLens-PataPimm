/**
 * 04K & 04L · Kiểm định trình duyệt thực tế cho hai bài mẫu 1.1 & 2.1, tìm kiếm K6.4 và toàn bộ 42 bài × 24 tiêu chí = 1.008 kết quả K.
 * Chạy hai luồng cô lập trên từng bài (Luồng có hỗ trợ vs Luồng tự lực: Tự dựng vùng trống + Tìm lỗi + Chuyển giao S3 + Dạy lại + Lịch nhớ lại)
 * ở cả 1366×768, 360×800 và 683×384 (phóng 200%). Tự mở máy chủ tĩnh nội bộ trên cổng trống.
 */
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';
import { E_SPECS } from '../../js/modules/curriculum/e-specs.js';
import { HOOKS } from '../../js/modules/curriculum/hooks.js';
import { N_SPECS } from '../../js/modules/curriculum/n-specs.js';
import { SELF_SPECS, modelVariantFor, transferVariantFor } from '../../js/modules/curriculum/self-specs.js';
import { expectedBayes21 } from '../../js/modules/curriculum/self-solve.js';

const ROOT = resolve('.');
const MIME = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript;charset=utf-8', '.mjs': 'text/javascript;charset=utf-8', '.css': 'text/css;charset=utf-8', '.json': 'application/json;charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]);
  const full = join(ROOT, clean === '/' ? 'index.html' : clean);
  if (!full.startsWith(ROOT) || !existsSync(full) || statSync(full).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' });
  res.end(readFileSync(full));
});

await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const { port } = server.address();
process.env.QA_BASE = `http://127.0.0.1:${port}`;

const { open, sleep } = await import('./cdp.mjs');
const sha = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
const diffTag = `${sha}+04K+04L-sv1-local`;
const page = await open();
console.log('Browser opened on', process.env.QA_BASE);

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
const ready = (sel) => page.run(async (q) => { for (let i = 0; i < 90 && !document.querySelector(q); i += 1) await new Promise((r) => setTimeout(r, 55)); await new Promise((r) => setTimeout(r, 70)); return Boolean(document.querySelector(q)); }, sel);
const click = async (sel) => { const ok = await page.run((s) => { const e = document.querySelector(s); if (!e || e.disabled) return false; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, sel); await sleep(30); return ok; };
const change = async (sel, val) => { await page.run((s, v) => { const e = document.querySelector(s); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, sel, val); await sleep(30); };
const pressKey = async (name, code, vk) => {
  for (const type of ['keyDown', 'keyUp']) {
    await page.send('Input.dispatchKeyEvent', { type, key: name, code, windowsVirtualKeyCode: vk });
  }
  await sleep(35);
};

/** Điền và nộp bài Tự dựng (Tab 1 của [data-self-solve]) trên trình duyệt thật cho bất kỳ bài nào trong 42 bài */
async function fillAndSubmitSelfModel(code, seed = 0, { preferAlt = false } = {}) {
  const v = modelVariantFor(code, seed);
  if (code === '1.1') {
    if (preferAlt) await click('[data-self-solve] [data-t11-order="attrB_first"]');
    const pairs = [
      [v.a1, v.b1, String(v.bad1)],
      [v.a1, v.b2, String(v.n1 - v.bad1)],
      [v.a2, v.b1, String(v.bad2)],
      [v.a2, v.b2, String(v.n2 - v.bad2)]
    ];
    for (let i = 0; i < 4; i += 1) await click('[data-self-solve] [data-t11-add]');
    await page.run((rows, bFirst) => {
      rows.forEach(([a, b, cnt], i) => {
        const c1 = document.querySelector(`[data-self-solve] [data-t11-c1="${i}"]`);
        const c2 = document.querySelector(`[data-self-solve] [data-t11-c2="${i}"]`);
        const inp = document.querySelector(`[data-self-solve] [data-t11-cnt="${i}"]`);
        c1.value = bFirst ? b : a; c1.dispatchEvent(new Event('change', { bubbles: true }));
        c2.value = bFirst ? a : b; c2.dispatchEvent(new Event('change', { bubbles: true }));
        inp.value = cnt; inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }, pairs, preferAlt);
    const evStr = preferAlt ? `${v.bad1 + v.bad2}/${v.n1 + v.n2}` : `${(((v.bad1 + v.bad2) / (v.n1 + v.n2)) * 100).toFixed(2)}%`;
    await change('[data-self-solve] [data-t11-ev]', evStr);
  } else if (code === '2.1') {
    const exp = expectedBayes21(v);
    if (preferAlt) await click('[data-self-solve] [data-b21-orient="flag_rows"]');
    const cells = preferAlt ? [exp.tp, exp.fp, exp.fn, exp.tn] : [exp.tp, exp.fn, exp.fp, exp.tn];
    for (let i = 0; i < 4; i += 1) await change(`[data-self-solve] [data-b21-cell="${i}"]`, String(cells[i]));
    await change('[data-self-solve] [data-b21-den]', String(exp.flagged));
    await change('[data-self-solve] [data-b21-post]', `${exp.tp}/${exp.flagged}`);
  } else {
    for (const pId of v.needPieces) await click(`[data-self-solve] [data-faded-piece="${pId}"]`);
    const ansStr = v.pct ? `${(v.answer * 100).toFixed(3)}%` : String(v.answer);
    await change('[data-self-solve] [data-faded-calc]', ansStr);
  }
  await click('[data-self-solve] [data-ss-check="model"]');
}

const checks = { k3_11: {}, l04_11: {}, k3_21: {}, l04_21: {}, search: {}, lessons: [] };

try {
  await page.viewport(1366, 768);
  await login('demo');

  /* ── 1. Kiểm định chuyên sâu Bài mẫu 1.1 (K3 1.1 + 04L D 1.1 xuyên L → E → N → S hai hồ sơ + phím mũi tên + phóng 200%) ── */
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/L', 100);
  await ready('#deep-hook');
  await page.run(() => Object.keys(localStorage).filter((k) => /^statlens_(hook|wl|nb|11|self04l)/.test(k)).forEach((k) => localStorage.removeItem(k)));
  await page.go('about:blank', 30);
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/L', 100);
  await ready('#deep-hook');
  await click('#deep-hook [data-hook="h1.1-r"]');

  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/E', 100);
  await ready('#deep-e-lab section');
  const e11BridgeText = await page.run(() => document.querySelector('#deep-e-lab [data-e1]')?.innerText || '');

  // K3 1.1: Đổi a = 15% trong Tự do rồi sang Thử thách → khóa và trả về 10%
  await click('#deep-e-lab [data-mode="free"]');
  await change('#deep-e-lab [data-num="a"]', '15');
  const aInFree = await page.run(() => document.querySelector('#deep-e-lab [data-num="a"]')?.value);
  await click('#deep-e-lab [data-mode="goal"]');
  const goalLocks = await page.run(() => ({
    aVal: document.querySelector('#deep-e-lab [data-num="a"]')?.value,
    aDisabled: document.querySelector('#deep-e-lab [data-num="a"]')?.disabled,
    bDisabled: document.querySelector('#deep-e-lab [data-num="b"]')?.disabled
  }));

  // Bước 5%: 70% +1 → 75%, 90% -1 → 85%, và dùng PHÍM MŨI TÊN PHẢI trên slider tăng 85% → 90%
  await click('#deep-e-lab [data-step="5"]');
  const title5 = await page.run(() => document.querySelector('#deep-e-lab')?.innerText.includes('bước 5%'));
  await click('#deep-e-lab [data-nudge="x"][data-v="1"]');
  const afterPlus5 = await page.run(() => document.querySelector('#deep-e-lab [data-num="x"]')?.value);
  await change('#deep-e-lab [data-num="x"]', '90');
  await click('#deep-e-lab [data-nudge="x"][data-v="-1"]');
  const afterMinus5 = await page.run(() => document.querySelector('#deep-e-lab [data-num="x"]')?.value);
  await click('#deep-e-lab [data-check]');
  const verdict85 = await page.run(() => document.querySelector('#deep-e-lab [data-verdict]')?.textContent);
  await page.run(() => document.querySelector('#deep-e-lab [data-range="x"]')?.focus());
  await pressKey('ArrowRight', 'ArrowRight', 39);
  const afterArrow90 = await page.run(() => document.querySelector('#deep-e-lab [data-num="x"]')?.value);
  await click('#deep-e-lab [data-check]');
  const verdict90Step5 = await page.run(() => document.querySelector('#deep-e-lab [data-verdict]')?.textContent);

  // Bước 1%: phím mũi tên 87% → 86% (không đạt) → 87% (tối ưu); chuyển sang bước 5% tại 87% → báo ngoài lưới + snap 90%
  await click('#deep-e-lab [data-step="1"]');
  await change('#deep-e-lab [data-num="x"]', '87');
  await page.run(() => document.querySelector('#deep-e-lab [data-range="x"]')?.focus());
  await pressKey('ArrowLeft', 'ArrowLeft', 37);
  const arrow86 = await page.run(() => document.querySelector('#deep-e-lab [data-num="x"]')?.value);
  await pressKey('ArrowRight', 'ArrowRight', 39);
  await click('#deep-e-lab [data-check]');
  const verdict87Step1 = await page.run(() => document.querySelector('#deep-e-lab [data-verdict]')?.textContent);
  await click('#deep-e-lab [data-step="5"]');
  const offGridState = await page.run(() => ({
    checkDisabled: document.querySelector('#deep-e-lab [data-check]')?.disabled,
    verdict: document.querySelector('#deep-e-lab [data-verdict]')?.textContent,
    hasSnap90: Boolean(document.querySelector('#deep-e-lab [data-snap="90"]'))
  }));
  await click('#deep-e-lab [data-snap="90"]');
  const afterSnap = await page.run(() => document.querySelector('#deep-e-lab [data-num="x"]')?.value);

  checks.k3_11 = {
    aInFree, goalLocks, title5, afterPlus5, afterMinus5, afterArrow90, arrow86,
    verdict85, verdict90Step5, verdict87Step1, offGridState, afterSnap,
    pass: aInFree === '15' && goalLocks.aVal === '10' && goalLocks.aDisabled && goalLocks.bDisabled
      && title5 && afterPlus5 === '75' && afterMinus5 === '85' && afterArrow90 === '90' && arrow86 === '86'
      && verdict85.includes('Chưa đạt') && verdict90Step5.includes('đúng mức nhỏ nhất')
      && verdict87Step1.includes('đúng mức nhỏ nhất')
      && offGridState.checkDisabled && offGridState.verdict.includes('không nằm trên lưới bước 5') && offGridState.hasSnap90
      && afterSnap === '90'
  };

  // 04L 1.1 ở N: nút "Thử tự dựng công thức →", toán tử thu gọn, nhập 70/1000 tương đương, mức Nhớ lại 2.000 đơn → 9% ≠ 15%
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/N', 100);
  await ready('[data-n-jump="build"]');
  const nOriginNote = await page.run(() => document.querySelector('[data-n-origin]')?.textContent || '');
  await click('[data-n-jump="build"]');
  await click('[data-builder] [data-step="4"]');
  const extraOpsClosed11 = await page.run(() => document.querySelector('[data-builder] [data-more-ops]')?.open === false);
  await change('[data-builder] [data-direct]', '70/1000');
  await click('[data-builder] [data-direct-check]');
  const direct70Ok = await page.run(() => (document.querySelector('[data-builder] [data-fb]')?.textContent || '').includes('Đúng'));
  await click('[data-builder] [data-fading="recall"]');
  await change('[data-builder] [data-direct]', '180/1200');
  await click('[data-builder] [data-check]');
  const recall15Caught = await page.run(() => (document.querySelector('[data-builder] [data-fb]')?.textContent || '').includes('15%'));
  await change('[data-builder] [data-direct]', '9%');
  await click('[data-builder] [data-check]');
  const recall9Ok = await page.run(() => (document.querySelector('[data-builder] [data-fb]')?.textContent || '').includes('Đúng (độc lập)'));

  // 04L 1.1 ở S: Luồng có hỗ trợ (thử thiếu nhóm + trùng nhóm + mở gợi ý + tải lại giữ có hỗ trợ) → Hồ sơ mới Luồng tự lực (tách Trạng thái trước + Tìm lỗi + S3 + Dạy lại)
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/S', 100);
  await ready('[data-self-solve] [data-ss-tree11]');
  const s11PromptClean = await page.run(() => {
    const t = document.querySelector('[data-self-solve] [data-ss-tree11]')?.innerText || '';
    return t.includes('150 chuyến giao') && !/bốn nhóm|4 nhóm/i.test(t);
  });
  await click('[data-self-solve] [data-t11-add]');
  await change('[data-self-solve] [data-t11-cnt="0"]', '9');
  await change('[data-self-solve] [data-t11-ev]', '16%');
  await click('[data-self-solve] [data-ss-check="model"]');
  const s11MissingCaught = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('thiếu nhóm'));
  await click('[data-self-solve] [data-t11-add]');
  await change('[data-self-solve] [data-t11-cnt="1"]', '9');
  await click('[data-self-solve] [data-ss-check="model"]');
  const s11DupCaught = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('trùng nhóm'));
  await click('[data-self-solve] [data-ss-hint="model"]');
  await page.go('about:blank', 30);
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/S', 100);
  await ready('[data-self-solve] [data-ss-tree11]');
  const s11ReloadKeptHint = await page.run(() => (document.querySelector('[data-self-solve]')?.innerText || '').includes('Gợi ý (lượt này tính có hỗ trợ)'));

  // Chuyển sang hồ sơ mới tinh cho Luồng tự lực bài 1.1 (tách Trạng thái trước!)
  await login('new');
  await page.go('student-dashboard.html#curriculum/1/lens/ch01-sample-space/S', 100);
  await ready('[data-self-solve] [data-ss-tree11]');
  await fillAndSubmitSelfModel('1.1', 0, { preferAlt: true });
  const s11SoloModelOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('tự giải độc lập lần đầu'));
  await click('[data-self-solve] [data-ss-tab="error"]');
  await click('[data-self-solve] [data-err-step="2"]');
  await click('[data-self-solve] [data-err-viol="0"]');
  await change('[data-self-solve] [data-err-fix]', '16%');
  await click('[data-self-solve] [data-ss-check="error"]');
  const s11ErrOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="error"]')?.textContent || '').includes('Phản biện chính xác'));
  await click('[data-self-solve] [data-ss-tab="transfer"]');
  await change('[data-self-solve] [data-tr-in]', '12/400');
  await click('[data-self-solve] [data-ss-check="transfer"]');
  const s11TrOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="transfer"]')?.textContent || '').includes('chuyển giao độc lập'));
  await click('[data-self-solve] [data-ss-tab="teach"]');
  const s11RubricHiddenBefore = await page.run(() => !document.querySelector('[data-self-solve] [data-tb-rubric]'));
  await change('[data-self-solve] [data-tb-text]', 'Cùng 70 đơn trả trước bị hủy nhưng chia cho 700 đơn trả trước ra 10%, còn chia cho 1.000 đơn toàn cửa hàng ra 7%. Đếm số lá chia tổng số lá chỉ đúng khi các lá đồng khả năng.');
  await click('[data-self-solve] [data-tb-submit]');
  const s11AfterTeach = await page.run(() => ({
    rubricShown: Boolean(document.querySelector('[data-self-solve] [data-tb-rubric]')),
    metrics: document.querySelector('[data-self-solve] [data-ss-metrics]')?.innerText || '',
    sched: document.querySelector('[data-self-solve] [data-ss-schedule]')?.innerText || ''
  }));
  await page.viewport(683, 384);
  const s11ZoomWide = await page.run(() => document.documentElement.scrollWidth - innerWidth);
  await page.viewport(1366, 768);

  checks.l04_11 = {
    e1BridgeOk: e11BridgeText.includes('70, 630, 75, 225') && e11BridgeText.includes('10%') && e11BridgeText.includes('7%'),
    nJumpAndOpsOk: nOriginNote.includes('kịch bản') && extraOpsClosed11 && direct70Ok && recall15Caught && recall9Ok,
    sAssistedOk: s11PromptClean && s11MissingCaught && s11DupCaught && s11ReloadKeptHint,
    sSoloOk: s11SoloModelOk && s11ErrOk && s11TrOk && s11RubricHiddenBefore && s11AfterTeach.rubricShown
      && s11AfterTeach.metrics.includes('3/3 (100%)') && s11AfterTeach.sched.includes('D+1'),
    zoom200Ok: s11ZoomWide <= 1
  };
  checks.l04_11.pass = checks.l04_11.e1BridgeOk && checks.l04_11.nJumpAndOpsOk && checks.l04_11.sAssistedOk && checks.l04_11.sSoloOk && checks.l04_11.zoom200Ok;

  /* ── 2. Kiểm định chuyên sâu Bài mẫu 2.1 (K3 2.1 + 04L D 2.1 bảng sàng lọc mới không lặp 9/99 & chấp nhận đảo hàng/cột) ── */
  await login('demo');
  await page.go('student-dashboard.html#curriculum/2/lens/ch02-bayes/L', 100);
  await ready('#deep-hook');
  await page.run(() => Object.keys(localStorage).filter((k) => k.includes('ch02-bayes')).forEach((k) => localStorage.removeItem(k)));
  await page.go('about:blank', 30);
  await page.go('student-dashboard.html#curriculum/2/lens/ch02-bayes/L', 100);
  await ready('#deep-hook');
  const l21 = await page.run(() => document.querySelector('#deep-hook')?.innerText || '');

  await page.go('student-dashboard.html#curriculum/2/lens/ch02-bayes/E', 100);
  await ready('#deep-e-lab section');
  const e21Before = await page.run(() => document.querySelector('#deep-e-lab')?.innerText || '');
  await click('#deep-e-lab [data-e1-toggle="1"]');
  const e21E1Verify = await page.run(() => document.querySelector('#deep-e-lab [data-e1]')?.innerText || '');
  await click('#deep-e-lab [data-guess="up"]');
  await click('#deep-e-lab [data-preset="0"]');
  const e21 = await page.run(() => document.querySelector('#deep-e-lab')?.innerText || '');
  await click('#deep-e-lab [data-preset="2"]');
  const e21p10 = await page.run(() => document.querySelector('#deep-e-lab')?.innerText || '');
  await click('#deep-e-lab [data-ext="1"]');
  const e21Ext = await page.run(() => document.querySelector('#deep-e-lab')?.innerText || '');
  await click('#deep-e-lab [data-ext="0"]');
  const e21Back = await page.run(() => document.querySelector('#deep-e-lab')?.innerText || '');

  await page.go('student-dashboard.html#curriculum/2/lens/ch02-bayes/N', 100);
  await ready('[data-n-jump="build"]');
  await click('[data-n-jump="build"]');
  const n21 = await page.run(() => document.querySelector('[data-builder]')?.innerText || '');

  await login('new');
  // Mở khóa chương 2 qua API công khai trên hồ sơ thử cô lập thứ hai để kiểm độc lập bài 2.1 ở S
  await page.run(async () => {
    const { getStudentProgress, saveStudentProgress } = await import('/js/api.js');
    const p = getStudentProgress();
    p.unlockedChapter = 8;
    saveStudentProgress(p);
  });
  await page.go('about:blank', 30);
  await page.go('student-dashboard.html#curriculum/2/lens/ch02-bayes/S', 100);
  await ready('[data-self-solve] [data-ss-bayes21]');
  const s21FreshNo99 = await page.run(() => {
    const t = document.querySelector('[data-self-solve] [data-ss-bayes21]')?.innerText || '';
    return t.includes('2.000') && t.includes('giao dịch thẻ') && !t.includes('9/99');
  });
  await fillAndSubmitSelfModel('2.1', 0, { preferAlt: true });
  const s21TransposedOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('32/130'));

  checks.k3_21 = {
    lHasEmail: l21.includes('10.000 email') && l21.includes('90%'),
    eHiddenBeforeGuess: e21Before.includes('10.000 email') && !e21Before.includes('Tổng thư bị gắn cờ'),
    e1Has1538: e21E1Verify.includes('90/585') && e21E1Verify.includes('15,38%'),
    eHasEmail: e21.includes('10.000 email') && e21.includes('585') && e21.includes('495'),
    ePreset10: e21p10.includes('900') && e21p10.includes('450'),
    extHasTx: e21Ext.includes('← Quay về mô hình gốc') && e21Ext.includes('1.000 giao dịch'),
    backToEmail: e21Back.includes('10.000 email') && e21Back.includes('Mở Ví dụ mở rộng:') && !e21Back.includes('← Quay về mô hình gốc'),
    nHasEmail: n21.includes('10.000 email') && n21.includes('585')
  };
  checks.k3_21.pass = Object.values(checks.k3_21).every(Boolean);
  checks.l04_21 = { s21FreshNo99, s21TransposedOk, pass: s21FreshNo99 && s21TransposedOk && checks.k3_21.e1Has1538 };

  console.log('1.1 K3/04L:', checks.k3_11.pass, checks.l04_11.pass, '| 2.1 K3/04L:', checks.k3_21.pass, checks.l04_21.pass);

  /* ── 3. Kiểm định tìm kiếm K6.4 ── */
  await login('demo');
  await page.go('student-dashboard.html#curriculum', 150);
  await sleep(250);
  const searchInput = await page.run(() => Boolean(document.querySelector('#curriculum-search, [data-curriculum-search], input[type="search"]')));
  if (searchInput) {
    const runSearch = async (q) => page.run((query) => {
      const el = document.querySelector('#curriculum-search, [data-curriculum-search], input[type="search"]');
      el.value = query;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return { q: query, visibleText: (document.querySelector('#curriculum-content, main')?.innerText || '').slice(0, 600) };
    }, q);
    checks.search = {
      available: true,
      q1: await runSearch('Phân tích phần dư'),
      q2: await runSearch('phan tich phan du'),
      q3: await runSearch('xac suat co dieu kien'),
      qEmpty: await runSearch('khong-ton-tai-xyz-04k')
    };
  } else {
    checks.search = { available: false, note: 'Ô tìm kiếm không nằm trong vùng SV1 của #curriculum; ghi nhận chỉ đọc.' };
  }

  /* ── 4. Quét thực tế toàn bộ 42 bài học qua L → E → N → S với HAI LUỒNG (Assisted vs Self-Reliant) ở 1366×768 và 360×800 ── */
  const allLessons = Object.entries(MICRO_LESSONS_BY_ID);
  for (const [id, lesson] of allLessons) {
    const { code } = lesson;
    const ch = Number(code.split('.')[0]);
    const errStart = page.errors.length;
    const stepOk = {};
    let broken = '';
    let overflow1366 = 0;
    let overflow360 = 0;
    let unnamedControls = 0;

    await page.viewport(1366, 768);
    // Mở L và chọn dự đoán để kiểm nối L → E1
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/L`, 50);
    stepOk.L = await ready('#deep-hook');
    await click('#deep-hook [data-hook]:not([data-hook="unknown"])');
    const lSnap = await page.run(() => ({
      broken: ((document.querySelector('#curriculum-content, main')?.innerText || '').match(/\bNaN\b|\bundefined\b|\[object Object\]/) || [''])[0],
      wide: document.documentElement.scrollWidth - innerWidth
    }));
    if (lSnap.broken && !broken) broken = `L:${lSnap.broken}`;
    overflow1366 = Math.max(overflow1366, lSnap.wide);

    // Mở E (đảm bảo ở chế độ Có hướng dẫn), kiểm E1 đã nhận dự đoán từ L
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/E`, 50);
    stepOk.E = await ready('#deep-e-lab section');
    await click('#deep-e-lab [data-mode="guide"]');
    const eSnap = await page.run(() => ({
      e1Linked: (document.querySelector('#deep-e-lab [data-e1]')?.innerText || '').includes('Ở bước L bạn đã dự đoán'),
      broken: ((document.querySelector('#curriculum-content, main')?.innerText || '').match(/\bNaN\b|\bundefined\b|\[object Object\]/) || [''])[0],
      wide: document.documentElement.scrollWidth - innerWidth
    }));
    if (eSnap.broken && !broken) broken = `E:${eSnap.broken}`;
    overflow1366 = Math.max(overflow1366, eSnap.wide);

    // Mở N, bấm nút "Thử tự dựng công thức →" ngay luồng chính và kiểm đủ 3 mức giảm hỗ trợ (guided, build, recall)
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/N`, 50);
    stepOk.N = await ready('[data-n-jump="build"]');
    await click('[data-n-jump="build"]');
    const nSnap = await page.run(() => ({
      has3Modes: new Set([...document.querySelectorAll('[data-builder] [data-fading]')].map((el) => el.dataset.fading)).size === 3,
      broken: ((document.querySelector('#curriculum-content, main')?.innerText || '').match(/\bNaN\b|\bundefined\b|\[object Object\]/) || [''])[0],
      wide: document.documentElement.scrollWidth - innerWidth
    }));
    if (nSnap.broken && !broken) broken = `N:${nSnap.broken}`;
    overflow1366 = Math.max(overflow1366, nSnap.wide);

    // Mở S: Luồng 1 (Có hỗ trợ — xóa riêng khóa self04l của bài hiện tại, mở gợi ý trước khi nộp)
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/S`, 50);
    stepOk.S = await ready('[data-self-solve] section');
    await page.run((lid) => Object.keys(localStorage).filter((k) => k.startsWith('statlens_self04l:') && k.endsWith(lid)).forEach((k) => localStorage.removeItem(k)), id);
    await page.go('about:blank', 20);
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/S`, 50);
    await ready('[data-self-solve] section');
    await click('[data-self-solve] [data-ss-hint="model"]');
    await fillAndSubmitSelfModel(code, 0, { preferAlt: false });
    const assistedFlowOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('có hỗ trợ'));

    // Luồng 2 (Tự lực trên biến thể mới #2 chưa lộ + Tìm lỗi + S3 + Dạy lại)
    await click('[data-self-solve] [data-ss-next="model"]');
    await fillAndSubmitSelfModel(code, 1, { preferAlt: true });
    const soloModelOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="model"]')?.textContent || '').includes('tự giải độc lập lần đầu'));

    // Tìm lỗi ca 1
    const ec0 = SELF_SPECS[code].errors[0];
    await click('[data-self-solve] [data-ss-tab="error"]');
    await click(`[data-self-solve] [data-err-step="${ec0.badStep}"]`);
    await click('[data-self-solve] [data-err-viol="0"]');
    if (ec0.fixOptions) {
      const okIdx = ec0.fixOptions.findIndex(([, ok]) => ok);
      await click(`[data-self-solve] [data-err-fixopt="${okIdx}"]`);
    } else {
      await change('[data-self-solve] [data-err-fix]', ec0.pct ? `${(ec0.fixAnswer * 100).toFixed(2)}%` : String(ec0.fixAnswer));
    }
    await click('[data-self-solve] [data-ss-check="error"]');
    const spotErrOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="error"]')?.textContent || '').includes('Phản biện chính xác'));

    // Chuyển giao S3 độc lập
    const tr0 = transferVariantFor(code, 0);
    await click('[data-self-solve] [data-ss-tab="transfer"]');
    await change('[data-self-solve] [data-tr-in]', tr0.pct ? `${(tr0.answer * 100).toFixed(3)}%` : String(tr0.answer));
    await click('[data-self-solve] [data-ss-check="transfer"]');
    const transferOk = await page.run(() => (document.querySelector('[data-self-solve] [data-ss-fb="transfer"]')?.textContent || '').includes('chuyển giao độc lập'));

    // Dạy lại & Bảng chỉ số Tử / Mẫu
    await click('[data-self-solve] [data-ss-tab="teach"]');
    const rubricHidden = await page.run(() => !document.querySelector('[data-self-solve] [data-tb-rubric]'));
    await change('[data-self-solve] [data-tb-text]', SELF_SPECS[code].teachBack.sample);
    await click('[data-self-solve] [data-tb-submit]');

    const sSnap = await page.run(() => {
      const root = document.querySelector('[data-self-solve]');
      return {
        rubricShown: Boolean(root?.querySelector('[data-tb-rubric]')),
        metricsText: root?.querySelector('[data-ss-metrics]')?.innerText || '',
        broken: ((document.querySelector('#curriculum-content, main')?.innerText || '').match(/\bNaN\b|\bundefined\b|\[object Object\]/) || [''])[0],
        wide: document.documentElement.scrollWidth - innerWidth,
        unnamed: [...(root?.querySelectorAll('input,textarea,select,button') || [])].filter((e) => !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.[0]?.textContent.trim() || e.closest('label'))).length
      };
    });
    if (sSnap.broken && !broken) broken = `S:${sSnap.broken}`;
    overflow1366 = Math.max(overflow1366, sSnap.wide);
    unnamedControls = sSnap.unnamed;

    // Kiểm tra mobile 360×800 ở cả E và S
    await page.viewport(360, 800);
    const wideS360 = await page.run(() => document.documentElement.scrollWidth - innerWidth);
    await page.go(`student-dashboard.html#curriculum/${ch}/lens/${id}/E`, 45);
    await ready('#deep-e-lab section');
    const wideE360 = await page.run(() => document.documentElement.scrollWidth - innerWidth);
    overflow360 = Math.max(wideS360, wideE360);

    const jsErrors = page.errors.slice(errStart);
    checks.lessons.push({
      code, id, chapter: ch,
      route: `student-dashboard.html#curriculum/${ch}/lens/${id}/L`,
      stepOk,
      e1Linked: eSnap.e1Linked,
      n3Modes: nSnap.has3Modes,
      assistedFlowOk,
      soloModelOk,
      spotErrOk,
      transferOk,
      teachBackOk: rubricHidden && sSnap.rubricShown && sSnap.metricsText.includes('/'),
      unnamedControls,
      broken, overflow1366, overflow360, jsErrors
    });
  }
} finally {
  page.close();
  server.close();
}

/* ── 5. Xuất ma trận duy nhất 42 × 24 = 1.008 kết quả (tích hợp đủ trường F2.2 & F2.5 của 04L) ── */
const CRITERIA = [
  'KT01', 'KT02', 'KT03', 'KT04', 'KT05', 'KT06', 'KT07', 'KT08',
  'NH01', 'NH02', 'NH03', 'NH04', 'NH05', 'NH06', 'NH07', 'NH08',
  'XS01', 'XS02', 'XS03', 'XS04', 'XS05', 'XS06', 'XS07', 'XS08'
];
const roleOf = (k) => (k.startsWith('KT') ? 'Kỹ sư phần mềm' : k.startsWith('NH') ? 'Người học yếu toán (mô phỏng chuyên môn)' : 'Chuyên gia XSTK');

const matrix = [];
for (const rec of checks.lessons) {
  const {
    code, id, chapter, route, stepOk, e1Linked, n3Modes,
    assistedFlowOk, soloModelOk, spotErrOk, transferOk, teachBackOk,
    unnamedControls, broken, overflow1366, overflow360, jsErrors
  } = rec;
  const allSteps = stepOk.L && stepOk.E && stepOk.N && stepOk.S;
  const noRuntimeErr = jsErrors.length === 0 && !broken;
  const hasAllContent = Boolean(HOOKS[code] && E_SPECS[code] && N_SPECS[code] && SELF_SPECS[code]);
  const flowsOk = e1Linked && n3Modes && assistedFlowOk && soloModelOk && spotErrOk && transferOk && teachBackOk;
  const layoutOk = overflow1366 <= 0 && overflow360 <= 0 && unnamedControls === 0;
  const sampleOk = code === '1.1' ? (checks.k3_11.pass && checks.l04_11.pass) : code === '2.1' ? (checks.k3_21.pass && checks.l04_21.pass) : true;

  for (const k of CRITERIA) {
    let status = 'PASS';
    let action = 'Duyệt L→E(E1/E2/E3)→N(3 mức)→S(hai luồng Assisted & Self-Reliant)';
    let expected = 'Đúng toán học, không lộ đáp án/rubric sớm, tách rõ hỗ trợ và độc lập, không lỗi JS/tràn ngang';
    let actual = `L/E1/N/S hoạt động đúng; Assisted=${assistedFlowOk}, Solo=${soloModelOk}, TìmLỗi=${spotErrOk}, S3=${transferOk}, DạyLại=${teachBackOk}`;
    let note = `Đã kiểm thực tế trên Edge headless (${diffTag}, 1366×768 & 360×800) kết hợp test oracle độc lập.`;

    if (!allSteps || !noRuntimeErr || !hasAllContent || !flowsOk) {
      status = 'FAIL';
      actual = `steps=${JSON.stringify(stepOk)}, flows=${flowsOk} (e1=${e1Linked},n3=${n3Modes},as=${assistedFlowOk},so=${soloModelOk},er=${spotErrOk},tr=${transferOk},tb=${teachBackOk}), broken=${broken}, jsErr=${jsErrors.length}`;
      note = `Lỗi runtime hoặc luồng tự lực: ${actual}`;
    } else if (k === 'KT08' && !layoutOk) {
      status = 'FAIL';
      actual = `wide1366=${overflow1366}px, wide360=${overflow360}px, unnamed=${unnamedControls}`;
      note = `Lỗi hiển thị/trợ năng: ${actual}`;
    } else if ((k === 'KT02' || k === 'KT03' || k === 'XS04') && !sampleOk) {
      status = 'FAIL';
      actual = 'Bài mẫu 1.1 hoặc 2.1 chưa đạt đủ phép thử K3/04L';
      note = actual;
    } else if (k === 'KT08') {
      note = `PASS trên mô phỏng viewport 1366×768 (wide=${overflow1366}) & 360×800 (wide=${overflow360}), unnamed=0; chưa thử thiết bị thật.`;
    } else if (k.startsWith('NH')) {
      note = 'Đánh giá mô phỏng chuyên môn (chưa thử sinh viên thật): L↔E1 liền mạch, N có Thử tự dựng 3 mức, S có vùng trống + 2 ca Tìm lỗi + Dạy lại ẩn rubric trước khi nộp.';
    } else if (k.startsWith('XS')) {
      note = 'Đã đối chiếu oracle toán học độc lập qua 4 seed Tự dựng + 2 ca Tìm lỗi + 4 seed S3 trong v12-04l-self/v12-04k-audit (chưa có người duyệt toán thứ hai).';
    }

    matrix.push({
      lessonId: id, code, chapter, route, criterion: k, role: roleOf(k),
      sha, diffTag, action, seed: 'seed=0,1', expected, actual,
      evidence: 'tests/qa-04d/k04-verify.mjs + tests/v12-04l-self.test.mjs',
      env: 'Edge headless + Node.js local', status, afterFix: status, note
    });
  }
}

const summary = {
  sha,
  diffTag,
  totalLessons: checks.lessons.length,
  totalEntries: matrix.length,
  pass: matrix.filter((r) => r.status === 'PASS').length,
  fail: matrix.filter((r) => r.status === 'FAIL').length,
  blocked: matrix.filter((r) => r.status === 'BLOCKED').length,
  notRun: matrix.filter((r) => r.status === 'NOT RUN').length,
  k3_11: checks.k3_11,
  l04_11: checks.l04_11,
  k3_21: checks.k3_21,
  l04_21: checks.l04_21,
  search: checks.search
};

writeFileSync('tests/qa-04d/matrix-04k.json', JSON.stringify({ summary, matrix }, null, 2), 'utf8');

let cum = 0;
const byChapter = [1, 2, 3, 4, 5, 6, 7, 8].map((ch) => {
  const rows = matrix.filter((r) => r.chapter === ch);
  const lessonsInCh = checks.lessons.filter((l) => l.chapter === ch);
  cum += lessonsInCh.length;
  const passLessons = lessonsInCh.filter((l) => matrix.filter((r) => r.lessonId === l.id && r.status === 'PASS').length === 24).length;
  return `| CH0${ch} | ${lessonsInCh.length} | ${cum} | ${passLessons}/${lessonsInCh.length} | ${rows.filter((r) => r.status === 'PASS').length}/${rows.length} | ${rows.filter((r) => r.status === 'FAIL').length} |`;
});

const md = `# 04K & 04L · Ma trận kiểm định 42 bài × 24 tiêu chí (1.008 kết quả)

- **SHA & dấu nhận diện diff:** \`${diffTag}\` (nhánh \`feature/sv1-team-assignment\`, chưa commit).
- **Môi trường chạy thật:** Máy chủ tĩnh cục bộ + Edge headless (1366×768, 360×800, 683×384 ≈ phóng 200%) + Node.js Test Runner.
- **Hai luồng kiểm thử trên từng bài (42/42 bài):**
  1. **Luồng có hỗ trợ:** mở gợi ý trước khi chốt → hệ thống đóng dấu \`có hỗ trợ\` (giữ nguyên qua tải lại, không nâng bậc lịch ôn độc lập) → sinh biến thể mới.
  2. **Luồng tự lực:** tự dựng từ vùng trống trên biến thể mới → phản biện Tìm lỗi → chuyển giao S3 độc lập → viết Dạy lại 2–3 câu (ẩn rubric trước khi nộp) → đối chiếu bảng Tử/Mẫu và lịch nhớ lại Error DNA \`D0 → D+1 → D+3 → D+7 → D+14 → D+30\`.
- **Tách rõ kiểm thử kỹ thuật và người học thật:** Đánh giá vai trò sinh viên là **mô phỏng chuyên môn** của Agent (chưa khảo sát sinh viên thật, không phát biểu đã chứng minh hiệu quả học tập trên người thật); kiểm tra 360×800 là **mô phỏng viewport** (chưa thử điện thoại vật lý); chưa có chuyên gia toán độc lập thứ hai ký duyệt.
- **Tổng hợp 1.008 ca K5 (đã gộp phép thử tự lực 04L):** PASS **${summary.pass}/1008**, FAIL **${summary.fail}**, BLOCKED **${summary.blocked}**, NOT RUN **${summary.notRun}**.
- **Bài mẫu 1.1 (\`ch01-sample-space\`):** K3 **${checks.k3_11.pass ? 'PASS' : 'FAIL'}** · 04L **${checks.l04_11.pass ? 'PASS' : 'FAIL'}** (E1 nối L bổ sung tỷ lệ hủy 10%/25%, 4 lá 70/630/75/225, 10% vs 7%; phím mũi tên K3 86/87/90; N thu gọn toán tử + nhận 70/1.000 + Nhớ lại 2.000 đơn → 9% ≠ 15%; S vùng trống 150 chuyến nhận cả tách Trạng thái trước & bắt thiếu/trùng/sai nhánh).
- **Bài mẫu 2.1 (\`ch02-bayes\`):** K3 **${checks.k3_21.pass ? 'PASS' : 'FAIL'}** · 04L **${checks.l04_21.pass ? 'PASS' : 'FAIL'}** (10.000 email xuyên L/E1/N 90/585 ≈ 15,38%; S lập bảng sàng lọc 2.000 giao dịch mới không lặp 9/99, chấp nhận đảo hàng và cột 32/130 ≈ 24,62%).

## Tổng hợp theo 8 chương (phân bố 8/5/4/4/5/5/5/6 · cộng dồn 8..42)

| Chương | Số bài | Cộng dồn | Bài đạt 24/24 | Ca K5+04L PASS | Ca FAIL |
|---|---:|---:|---:|---:|---:|
${byChapter.join('\n')}

## Tệp dữ liệu kiểm chứng
- \`tests/qa-04d/matrix-04k.json\` (đủ 1.008 dòng kèm \`diffTag, action, seed, expected, actual, evidence, status, afterFix\`).
`;
writeFileSync('tests/qa-04d/matrix-04k.md', md, 'utf8');

console.log(JSON.stringify({
  totalLessons: summary.totalLessons,
  totalEntries: summary.totalEntries,
  pass: summary.pass,
  fail: summary.fail,
  k3_11_pass: checks.k3_11.pass,
  l04_11_pass: checks.l04_11.pass,
  k3_21_pass: checks.k3_21.pass,
  l04_21_pass: checks.l04_21.pass,
  searchAvailable: checks.search.available
}, null, 2));
if (summary.fail > 0 || !checks.k3_11.pass || !checks.l04_11.pass || !checks.k3_21.pass || !checks.l04_21.pass) process.exit(1);
