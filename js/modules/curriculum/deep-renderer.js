/**
 * StatLens Deep Curriculum V4.0 Renderer (js/modules/curriculum/deep-renderer.js)
 * Render không gian học hiểu sâu (micro-lesson L→E→N→S) và chế độ Ôn thi tự đủ kiến thức (PDF-free),
 * tích hợp đầy đủ các widget tương tác và state machine đánh giá bằng chứng V4.
 */

import {
  resolvePath, getStudentProgress, recordLensVisit, recordLensStep,
  recordItemExposure, getItemExposure, recordLensAttempt, setLastMicroLesson
} from '../../api.js';
import { escapeHtml, renderKatexIn, optionOrder } from '../../main.js';
import {
  permutations, combinations, multinomialPartition, computeConditionalTable,
  simulateWeightedTrials, computeDiscreteExpectationVariance, hypergeometricPMF,
  computeProportionCI, computeSampleSize, computeSimpleOLS
} from '../lens-math.js';
import { getMisconception } from '../lens-content.js';
import { mountBayesLab } from '../lens-renderer.js';
import { computeConfidenceInterval, computeHypothesisTest } from '../calculator.js';
import { simulateCLT, computeTwoProportionZTest } from '../lens-math.js';

const STEPS = [
  { key: 'L', short: 'Xác định', full: 'L · Locate — Tình huống & Dự đoán' },
  { key: 'E', short: 'Khám phá', full: 'E · Explore — Dữ liệu & Quan sát' },
  { key: 'N', short: 'Lý thuyết', full: 'N · Navigate — Lý thuyết & phân tích' },
  { key: 'S', short: 'Vận dụng', full: 'S · Solve — Giải & Chuyển giao độc lập' }
];

/**
 * Parse câu trả lời số của người học: hỗ trợ dấu phẩy thập phân tiếng Việt ("0,14"),
 * phân số ("1/6"), và ký hiệu phần trăm ("14%" -> 14 nếu expectedAsPercent, hoặc 0.14 nếu chuẩn hóa).
 */
export function parseNumericAnswer(raw, { expectPercent = false } = {}) {
  if (raw == null) return null;
  const cleaned = String(raw).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.');
  if (!cleaned) return null;
  const hasPct = cleaned.endsWith('%');
  const core = hasPct ? cleaned.slice(0, -1) : cleaned;
  let val = NaN;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(core)) {
    const [num, den] = core.split('/').map(Number);
    if (den !== 0) val = num / den;
  } else if (/^-?\d+(\.\d+)?$/.test(core)) {
    val = Number(core);
  }
  if (!Number.isFinite(val)) return null;
  if (hasPct && !expectPercent) return val / 100;
  return val;
}

const fmtNum = (v, d = 3) => (Number.isFinite(v) ? Number(v.toFixed(d)).toLocaleString('vi-VN', { maximumFractionDigits: d }).replace('-', '−') : '—');
const fmtPct = (p, d = 2) => (Number.isFinite(p) ? (p * 100).toFixed(d).replace('.', ',') + '%' : 'Không xác định');

/* ---------- Interactive Widgets Registry ---------- */

function mountEventTree(host, preset) {
  if (preset?.mode === 'partition-email') {
    host.innerHTML = `
      <div class="lens-widget">
        <h4>Sơ đồ cây phân hoạch 2 nguồn email (1.000 email giả lập)</h4>
        <div class="table-wrap mt-2">
          <table class="data-table font-mono">
            <thead><tr><th>Nguồn (Phân hoạch)</th><th>Số email</th><th>Tỷ lệ cảnh báo</th><th>Số bị cảnh báo</th><th>Đóng góp vào tổng cảnh báo</th></tr></thead>
            <tbody>
              <tr><td>Nội bộ (40%)</td><td>400</td><td>2%</td><td><strong>8</strong></td><td>8 / 68 ≈ 11,76%</td></tr>
              <tr><td>Bên ngoài (60%)</td><td>600</td><td>10%</td><td><strong>60</strong></td><td>60 / 68 ≈ <strong>88,24%</strong></td></tr>
              <tr><td><strong>Tổng cộng</strong></td><td><strong>1.000</strong></td><td><strong>6,8%</strong></td><td><strong>68</strong></td><td><strong>100%</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    return;
  }

  // Default: coin-die 2-stage tree
  const leaves = [
    { id: 'SS', branch: 'Sấp (1/2) → Sấp (1/2)', p: '1/4 (25,00%)', val: 0.25, target: false },
    { id: 'SN', branch: 'Sấp (1/2) → Ngửa (1/2)', p: '1/4 (25,00%)', val: 0.25, target: false },
    ...([1, 2, 3, 4, 5, 6].map((d) => ({
      id: `N${d}`, branch: `Ngửa (1/2) → Mặt ${d} (1/6)`, p: '1/12 (8,33%)', val: 1 / 12, target: d >= 5
    })))
  ];
  host.innerHTML = `
    <div class="lens-widget">
      <div class="lens-widget-head">
        <div>
          <h4>Sơ đồ cây không gian mẫu Ω (8 kết quả KHÔNG đồng khả năng)</h4>
          <p class="sv-hint">Bấm chọn từng lá để cộng xác suất biến cố tùy ý; hai lá N5, N6 được đánh dấu sẵn.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="tree-sim-btn">Mô phỏng 1.000 lượt (seed 2026)</button>
      </div>
      <div class="tree-leaves" role="group" aria-label="Chọn các kết quả cơ bản trong Ω">
        ${leaves.map((l) => `
          <button type="button" class="sc-chip ${l.target ? 'is-active' : ''}" data-leaf="${l.id}" data-val="${l.val}" aria-pressed="${l.target}">
            <strong>${l.id}</strong> · ${l.p}
          </button>`).join('')}
      </div>
      <div class="lens-callout-box mt-3" id="tree-sum" aria-live="polite"></div>
      <p class="sv-hint mt-2" id="tree-sim-out" aria-live="polite"></p>
    </div>`;

  const updateSum = () => {
    const picked = [...host.querySelectorAll('[data-leaf].is-active')];
    const sum = picked.reduce((s, b) => s + Number(b.dataset.val), 0);
    host.querySelector('#tree-sum').innerHTML = `
      <strong>Biến cố đang chọn (${picked.length}/8 lá):</strong> {${picked.map((b) => b.dataset.leaf).join(', ') || '∅'}}
      → Tổng xác suất theo trọng số = <strong class="font-mono">${fmtPct(sum, 2)}</strong>
      <span class="sv-hint">(khác công thức đếm đều ${picked.length}/8 = ${fmtPct(picked.length / 8, 2)}!)</span>`;
  };
  host.querySelectorAll('[data-leaf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const on = !btn.classList.contains('is-active');
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      updateSum();
    });
  });
  host.querySelector('#tree-sim-btn').addEventListener('click', () => {
    const sim = simulateWeightedTrials(leaves.map((l) => ({ label: l.id, weight: l.val })), 1000, 2026);
    const n56 = sim.outcomes.filter((o) => o.label === 'N5' || o.label === 'N6').reduce((s, o) => s + o.count, 0);
    host.querySelector('#tree-sim-out').textContent = `Mô phỏng 1.000 lượt (seed 2026): biến cố {N5, N6} xuất hiện ${n56}/1.000 lần (${(n56 / 10).toFixed(1)}%), bám sát xác suất lý thuyết 1/6 ≈ 16,67%.`;
  });
  updateSum();
}

function mountConditionalTable(host, preset) {
  const state = {
    total: preset?.total ?? 1000,
    countA: preset?.countA ?? 200,
    countB: preset?.countB ?? 150,
    joint: preset?.joint ?? 120,
    highlight: preset?.focusMode === 'conditional' ? 'B' : 'none'
  };

  host.innerHTML = `
    <div class="lens-widget">
      <div class="lens-widget-head">
        <div>
          <h4>Bảng tần số 2×2 tương tác (N = ${state.total})</h4>
          <p class="sv-hint">Kéo số phần tử giao A ∩ B trong miền hợp lệ để quan sát Hợp, Điều kiện và tính Độc lập.</p>
        </div>
        <div class="lens-presets" role="group" aria-label="Tô sáng điều kiện">
          <button type="button" class="btn btn-secondary btn-sm" data-hl="none">Toàn bộ Ω</button>
          <button type="button" class="btn btn-secondary btn-sm" data-hl="B">Thu hẹp: Biết B</button>
          <button type="button" class="btn btn-secondary btn-sm" data-hl="A">Thu hẹp: Biết A</button>
          <button type="button" class="btn btn-secondary btn-sm" data-hl="zeroB">Thử B = 0</button>
        </div>
      </div>
      <div class="param mb-3">
        <div class="control-label"><label for="ct-joint">Số phần tử giao |A ∩ B|</label><output id="ct-joint-out" class="font-mono"></output></div>
        <input type="range" class="slider" id="ct-joint" min="0" max="${Math.min(state.countA, state.countB)}" step="5" value="${state.joint}" />
      </div>
      <div class="table-wrap" id="ct-table"></div>
      <dl class="facts mt-3" id="ct-facts" aria-live="polite"></dl>
    </div>`;

  const slider = host.querySelector('#ct-joint');
  const draw = () => {
    const minJ = Math.max(0, state.countA + state.countB - state.total);
    const maxJ = Math.min(state.countA, state.countB);
    slider.min = minJ;
    slider.max = maxJ;
    state.joint = Math.max(minJ, Math.min(maxJ, state.joint));
    slider.value = state.joint;
    host.querySelector('#ct-joint-out').textContent = `${state.joint} (miền hợp lệ [${minJ}; ${maxJ}])`;

    const r = computeConditionalTable(state);
    const hlB = state.highlight === 'B' ? 'is-hl' : '';
    const hlA = state.highlight === 'A' ? 'is-hl' : '';
    host.querySelector('#ct-table').innerHTML = `
      <table class="data-table font-mono">
        <thead><tr><th>Biến cố</th><th class="${hlB}">B</th><th>Bᶜ</th><th>Tổng hàng</th></tr></thead>
        <tbody>
          <tr class="${hlA}"><td><strong>A</strong></td><td class="${hlB}"><strong>${r.joint}</strong></td><td>${r.aOnly}</td><td>${r.countA}</td></tr>
          <tr><td><strong>Aᶜ</strong></td><td class="${hlB}">${r.bOnly}</td><td>${r.neither}</td><td>${r.total - r.countA}</td></tr>
          <tr><td><strong>Tổng cột</strong></td><td class="${hlB}"><strong>${r.countB}</strong></td><td>${r.total - r.countB}</td><td>${r.total}</td></tr>
        </tbody>
      </table>`;
    host.querySelector('#ct-facts').innerHTML = [
      ['Hợp P(A ∪ B)', `${r.union}/${r.total} (${fmtPct(r.pUnion)})`],
      ['Đúng một |A △ B|', `${r.exactlyOne}/${r.total}`],
      ['P(A | B) = |A∩B|/|B|', r.pAGivenB === null ? 'Không xác định (|B|=0)' : `${r.joint}/${r.countB} = ${fmtPct(r.pAGivenB)}`],
      ['P(B | A) = |A∩B|/|A|', r.pBGivenA === null ? 'Không xác định (|A|=0)' : `${r.joint}/${r.countA} = ${fmtPct(r.pBGivenA)}`],
      ['Quan hệ A & B', r.countB === 0 || r.countA === 0
        ? 'Xung khắc đồng thời Độc lập (P = 0; điều kiện chia cho 0 không xác định)'
        : (r.mutuallyExclusive ? 'Xung khắc (A∩B = ∅) — KHÔNG độc lập vì P(A), P(B) > 0' : (r.independent ? 'ĐỘC LẬP (P(AB)=P(A)P(B))' : 'Phụ thuộc'))]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd class="font-mono">${v}</dd></div>`).join('');
  };

  slider.addEventListener('input', (e) => { state.joint = Number(e.target.value); draw(); });
  host.querySelectorAll('[data-hl]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = b.dataset.hl;
      if (m === 'zeroB') {
        state.countB = 0;
        state.joint = 0;
        state.highlight = 'B';
      } else {
        state.countB = preset?.countB ?? 150;
        state.highlight = m;
      }
      draw();
    });
  });
  draw();
}

function mountCountingLab(host, preset) {
  const state = { n: preset?.n ?? 5, k: preset?.k ?? 3, ordered: false, repeat: false };
  host.innerHTML = `
    <div class="lens-widget">
      <h4>Cây quyết định quy tắc đếm tương tác</h4>
      <div class="ab-inputs mt-2">
        <label>Tổng phần tử n <input type="number" id="cnt-n" class="form-control font-mono" value="${state.n}" min="0" max="15" /></label>
        <label>Số chọn k <input type="number" id="cnt-k" class="form-control font-mono" value="${state.k}" min="0" max="15" /></label>
        <label class="switch mt-4"><input type="checkbox" id="cnt-ord" /> Có tính thứ tự?</label>
        <label class="switch mt-4"><input type="checkbox" id="cnt-rep" /> Cho phép lặp?</label>
      </div>
      <div class="lens-callout-box mt-3" id="cnt-out" aria-live="polite"></div>
    </div>`;

  const draw = () => {
    const n = Math.max(0, Math.min(15, parseInt(host.querySelector('#cnt-n').value, 10) || 0));
    const k = Math.max(0, Math.min(15, parseInt(host.querySelector('#cnt-k').value, 10) || 0));
    const ord = host.querySelector('#cnt-ord').checked;
    const rep = host.querySelector('#cnt-rep').checked;
    let formula = '';
    let val = 0;
    if (ord && rep) { formula = `n^k = ${n}^${k}`; val = Math.pow(n, k); }
    else if (ord && !rep) { formula = `Chỉnh hợp A(${n}, ${k})`; val = permutations(n, k); }
    else if (!ord && !rep) { formula = `Tổ hợp C(${n}, ${k})`; val = combinations(n, k); }
    else { formula = `Tổ hợp lặp C(${n + k - 1}, ${k}) (mở rộng)`; val = n > 0 ? combinations(n + k - 1, k) : 0; }
    const part = n === 5 ? ` · Phân hoạch có nhãn (2,2,1): 5!/(2!2!1!) = ${multinomialPartition(5, [2, 2, 1])}` : '';
    host.querySelector('#cnt-out').innerHTML = `<strong>${formula} = <span class="font-mono">${val.toLocaleString('vi-VN')}</span></strong>${part}`;
  };
  ['#cnt-n', '#cnt-k', '#cnt-ord', '#cnt-rep'].forEach((s) => host.querySelector(s).addEventListener('input', draw));
  draw();
}

function mountWeightedTrials(host, preset) {
  let trials = preset?.trials ?? 600;
  let seed = preset?.seed ?? 2026;
  const outcomes = [
    { label: '1', weight: 1 }, { label: '2', weight: 2 }, { label: '3', weight: 1 },
    { label: '4', weight: 2 }, { label: '5', weight: 1 }, { label: '6', weight: 2 }
  ];
  host.innerHTML = `
    <div class="lens-widget">
      <div class="lens-widget-head">
        <div><h4>Mô phỏng xúc xắc lệch (chẵn nặng gấp đôi lẻ)</h4><p class="sv-hint">Lý thuyết P(X &lt; 4) = 4/9 ≈ 44,44%.</p></div>
        <div class="lens-presets">
          ${[60, 600, 6000].map((t) => `<button type="button" class="sc-chip ${t === trials ? 'is-active' : ''}" data-wt="${t}">${t} lượt</button>`).join('')}
          <button type="button" class="btn btn-secondary btn-sm" id="wt-seed">Đổi seed</button>
        </div>
      </div>
      <div id="wt-out" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const sim = simulateWeightedTrials(outcomes, trials, seed);
    const lt4 = sim.outcomes.slice(0, 3).reduce((s, o) => s + o.count, 0);
    host.querySelector('#wt-out').innerHTML = `
      <dl class="facts">
        <div><dt>Tần suất quan sát (X &lt; 4)</dt><dd class="font-mono">${lt4}/${sim.trials} = ${fmtPct(lt4 / sim.trials)}</dd></div>
        <div><dt>Xác suất lý thuyết (4/9)</dt><dd class="font-mono">44,44%</dd></div>
        <div><dt>Seed tái lập</dt><dd class="font-mono">${sim.seed}</dd></div>
      </dl>`;
  };
  host.querySelectorAll('[data-wt]').forEach((b) => b.addEventListener('click', () => {
    trials = Number(b.dataset.wt);
    host.querySelectorAll('[data-wt]').forEach((x) => x.classList.toggle('is-active', x === b));
    draw();
  }));
  host.querySelector('#wt-seed').addEventListener('click', () => { seed += 73; draw(); });
  draw();
}

function mountHypergeomLab(host, preset) {
  host.innerHTML = `
    <div class="lens-widget">
      <h4>Máy tính Siêu bội H(N, K, n) so với Nhị thức</h4>
      <div class="ab-inputs mt-2">
        <label>Tổng thể N <input type="number" id="hg-N" class="form-control font-mono" value="${preset?.N ?? 12}" min="1" max="500" /></label>
        <label>Số đặc biệt K <input type="number" id="hg-K" class="form-control font-mono" value="${preset?.K ?? 3}" min="0" max="500" /></label>
        <label>Cỡ mẫu n <input type="number" id="hg-n" class="form-control font-mono" value="${preset?.n ?? 4}" min="1" max="100" /></label>
        <label>Giá trị k <input type="number" id="hg-k" class="form-control font-mono" value="${preset?.k ?? 2}" min="0" max="100" /></label>
      </div>
      <div id="hg-out" class="mt-3" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const out = host.querySelector('#hg-out');
    try {
      const N = parseInt(host.querySelector('#hg-N').value, 10);
      const K = parseInt(host.querySelector('#hg-K').value, 10);
      const n = parseInt(host.querySelector('#hg-n').value, 10);
      const k = parseInt(host.querySelector('#hg-k').value, 10);
      const pHyp = hypergeometricPMF(k, N, K, n);
      const pBin = combinations(n, k) * Math.pow(K / N, k) * Math.pow(1 - K / N, n - k);
      out.innerHTML = `
        <dl class="facts">
          <div><dt>Siêu bội P(X = ${k})</dt><dd class="font-mono">${fmtPct(pHyp, 2)} (${pHyp.toFixed(5)})</dd></div>
          <div><dt>Nhị thức xấp xỉ (p = K/N)</dt><dd class="font-mono">${fmtPct(pBin, 2)}</dd></div>
          <div><dt>Tỷ lệ lấy mẫu n/N</dt><dd class="font-mono">${fmtPct(n / N, 1)}</dd></div>
        </dl>`;
    } catch (err) {
      out.innerHTML = `<p class="form-error">${escapeHtml(err.message)}</p>`;
    }
  };
  ['#hg-N', '#hg-K', '#hg-n', '#hg-k'].forEach((s) => host.querySelector(s).addEventListener('input', draw));
  draw();
}

function mountProportionCILab(host, preset) {
  host.innerHTML = `
    <div class="lens-widget">
      <h4>KTC Tỷ lệ Wald &amp; Kiểm tra điều kiện xấp xỉ chuẩn</h4>
      <div class="ab-inputs mt-2">
        <label>Số thành công x <input type="number" id="pc-x" class="form-control font-mono" value="${preset?.x ?? 70}" min="0" /></label>
        <label>Cỡ mẫu n <input type="number" id="pc-n" class="form-control font-mono" value="${preset?.n ?? 100}" min="1" /></label>
        <label>Độ tin cậy <select id="pc-c" class="form-control"><option value="0.90">90%</option><option value="0.95" selected>95%</option><option value="0.99">99%</option></select></label>
      </div>
      <div id="pc-out" class="mt-3" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const out = host.querySelector('#pc-out');
    try {
      const r = computeProportionCI({
        x: parseInt(host.querySelector('#pc-x').value, 10),
        n: parseInt(host.querySelector('#pc-n').value, 10),
        confidence: parseFloat(host.querySelector('#pc-c').value)
      });
      out.innerHTML = `
        <dl class="facts">
          <div><dt>Tỷ lệ mẫu p̂</dt><dd class="font-mono">${fmtPct(r.pHat, 2)}</dd></div>
          <div><dt>Sai số chuẩn SE</dt><dd class="font-mono">${r.se.toFixed(4)}</dd></div>
          <div><dt>KTC Wald</dt><dd class="font-mono">[${fmtPct(r.lower, 2)}; ${fmtPct(r.upper, 2)}]</dd></div>
        </dl>
        ${!r.adequateNormalApprox ? '<p class="form-error mt-2">Cảnh báo: x < 5 hoặc n − x < 5 — xấp xỉ chuẩn Wald không đáng tin (đặc biệt tại biên 0 hoặc n).</p>' : ''}`;
    } catch (err) {
      out.innerHTML = `<p class="form-error">${escapeHtml(err.message)}</p>`;
    }
  };
  ['#pc-x', '#pc-n', '#pc-c'].forEach((s) => host.querySelector(s).addEventListener('input', draw));
  draw();
}

function mountSampleSizeLab(host, preset) {
  host.innerHTML = `
    <div class="lens-widget">
      <h4>Máy tính cỡ mẫu tối thiểu (luôn làm tròn lên ⌈n⌉)</h4>
      <div class="ab-inputs mt-2">
        <label>Sai số biên e <input type="number" id="ss-e" class="form-control font-mono" value="${preset?.margin ?? 2}" step="any" min="0.001" /></label>
        <label>σ (để trống nếu tính tỷ lệ) <input type="number" id="ss-s" class="form-control font-mono" value="${preset?.sigma ?? 12}" step="any" /></label>
        <label>Tỷ lệ p (khi σ trống) <input type="number" id="ss-p" class="form-control font-mono" value="0.5" step="0.05" min="0.01" max="0.99" /></label>
      </div>
      <div id="ss-out" class="mt-3" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const out = host.querySelector('#ss-out');
    try {
      const sRaw = host.querySelector('#ss-s').value.trim();
      const r = computeSampleSize({
        margin: parseFloat(host.querySelector('#ss-e').value),
        sigma: sRaw ? parseFloat(sRaw) : null,
        p: parseFloat(host.querySelector('#ss-p').value),
        confidence: 0.95
      });
      out.innerHTML = `<div class="lens-callout-box">Cỡ mẫu lý thuyết: <span class="font-mono">${r.raw.toFixed(2)}</span> → <strong>Cỡ mẫu tối thiểu n = <span class="font-mono">${r.n}</span></strong> (95%, z* ≈ ${r.z.toFixed(3)}).</div>`;
    } catch (err) {
      out.innerHTML = `<p class="form-error">${escapeHtml(err.message)}</p>`;
    }
  };
  ['#ss-e', '#ss-s', '#ss-p'].forEach((s) => host.querySelector(s).addEventListener('input', draw));
  draw();
}

function mountSimpleWidget(host, lesson, db) {
  const w = lesson.explore.widget;
  const preset = lesson.explore.preset || {};
  if (w === 'event-tree') return mountEventTree(host, preset);
  if (w === 'conditional-table' || w === 'independence-table') return mountConditionalTable(host, preset);
  if (w === 'counting-lab') return mountCountingLab(host, preset);
  if (w === 'weighted-trials') return mountWeightedTrials(host, preset);
  if (w === 'bayes-lab') return mountBayesLab(host, preset);
  if (w === 'hypergeom-lab') return mountHypergeomLab(host, preset);
  if (w === 'proportion-ci-lab') return mountProportionCILab(host, preset);
  if (w === 'sample-size-lab') return mountSampleSizeLab(host, preset);

  if (w === 'pmf-explorer') {
    const pairs = preset.pairs || [];
    const st = computeDiscreteExpectationVariance(pairs);
    let cum = 0;
    host.innerHTML = `
      <div class="lens-widget">
        <h4>Bảng PMF &amp; CDF bậc thang</h4>
        <div class="table-wrap mt-2">
          <table class="data-table font-mono">
            <thead><tr><th>x</th><th>PMF p(x)</th><th>CDF F(x) = P(X ≤ x)</th></tr></thead>
            <tbody>${pairs.map((pt) => { cum += pt.p; return `<tr><td>${pt.x}</td><td>${pt.p.toFixed(2)}</td><td>${cum.toFixed(2)}</td></tr>`; }).join('')}</tbody>
          </table>
        </div>
        <p class="sv-hint mt-2">Tổng PMF = 1,00 · E(X) = ${fmtNum(st.mean, 2)} · Var(X) = ${fmtNum(st.variance, 2)}</p>
      </div>`;
    return;
  }

  if (w === 'pdf-area-mini') {
    host.innerHTML = `
      <div class="lens-widget">
        <h4>Diện tích xác suất dưới hàm mật độ f(x) = 2x trên [0, 1]</h4>
        <div class="ab-inputs mt-2">
          <label>Cận dưới a <input type="number" id="pdf-a" class="form-control font-mono" value="${preset.a ?? 0.25}" min="0" max="1" step="0.05" /></label>
          <label>Cận trên b <input type="number" id="pdf-b" class="form-control font-mono" value="${preset.b ?? 0.75}" min="0" max="1" step="0.05" /></label>
        </div>
        <div id="pdf-area-out" class="lens-callout-box mt-3" aria-live="polite"></div>
      </div>`;
    const draw = () => {
      const a = Math.max(0, Math.min(1, parseFloat(host.querySelector('#pdf-a').value) || 0));
      const b = Math.max(0, Math.min(1, parseFloat(host.querySelector('#pdf-b').value) || 0));
      const area = b >= a ? (b * b - a * a) : 0;
      host.querySelector('#pdf-area-out').innerHTML = b < a
        ? '<span class="form-error">Cận a phải ≤ cận b.</span>'
        : `P(${a.toFixed(2)} ≤ X ≤ ${b.toFixed(2)}) = F(${b.toFixed(2)}) − F(${a.toFixed(2)}) = <strong class="font-mono">${area.toFixed(4)} (${fmtPct(area)})</strong> · Chú ý P(X = ${b.toFixed(2)}) = 0.`;
    };
    ['#pdf-a', '#pdf-b'].forEach((s) => host.querySelector(s).addEventListener('input', draw));
    draw();
    return;
  }

  if (w === 'joint-table') {
    const { p00, p01, p10, p11 } = preset;
    const px0 = p00 + p01; const px1 = p10 + p11;
    const py0 = p00 + p10; const py1 = p01 + p11;
    const indep = Math.abs(p11 - px1 * py1) < 1e-6;
    host.innerHTML = `
      <div class="lens-widget">
        <h4>Bảng phân phối đồng thời &amp; Biên duyên</h4>
        <div class="table-wrap mt-2">
          <table class="data-table font-mono">
            <thead><tr><th>X \\ Y</th><th>Y = 0</th><th>Y = 1</th><th>Biên p_X</th></tr></thead>
            <tbody>
              <tr><td><strong>X = 0</strong></td><td>${p00}</td><td>${p01}</td><td><strong>${px0.toFixed(2)}</strong></td></tr>
              <tr><td><strong>X = 1</strong></td><td>${p10}</td><td>${p11}</td><td><strong>${px1.toFixed(2)}</strong></td></tr>
              <tr><td><strong>Biên p_Y</strong></td><td><strong>${py0.toFixed(2)}</strong></td><td><strong>${py1.toFixed(2)}</strong></td><td>1,00</td></tr>
            </tbody>
          </table>
        </div>
        <p class="sv-hint mt-2">Kiểm tra độc lập tại (1,1): p₁₁ = ${p11} vs p_X(1)·p_Y(1) = ${(px1 * py1).toFixed(2)} → <strong>${indep ? 'Độc lập' : 'Phụ thuộc'}</strong>.</p>
      </div>`;
    return;
  }

  if (w === 'expectation-balance') {
    const sx = computeDiscreteExpectationVariance(preset.x);
    const sy = computeDiscreteExpectationVariance(preset.y);
    host.innerHTML = `
      <div class="lens-widget">
        <h4>So sánh 2 phân bố cùng trung bình nhưng khác phương sai</h4>
        <dl class="facts mt-2">
          <div><dt>Phương án X</dt><dd class="font-mono">E = ${fmtNum(sx.mean, 1)} · Var = ${fmtNum(sx.variance, 1)} · SD = ${fmtNum(sx.sd, 2)}</dd></div>
          <div><dt>Phương án Y</dt><dd class="font-mono">E = ${fmtNum(sy.mean, 1)} · Var = ${fmtNum(sy.variance, 1)} · SD = ${fmtNum(sy.sd, 2)}</dd></div>
        </dl>
      </div>`;
    return;
  }

  if (w === 'clt-lab') {
    let n = preset.n ?? 5; let trials = preset.trials ?? 400; let seed = preset.seed ?? 2026;
    host.innerHTML = `
      <div class="lens-widget">
        <div class="lens-widget-head">
          <div><h4>CLT Lab — Tổng thể Exponential(λ = 0,5) (μ = 2, σ = 2)</h4><p class="sv-hint">Trục ngang cố định [0; 8] để thấy phân phối của X̄ co hẹp theo σ/√n.</p></div>
          <div class="clt-n-group">${[1, 5, 30, 100].map((v) => `<button type="button" class="sc-chip ${v === n ? 'is-active' : ''}" data-cn="${v}">n = ${v}</button>`).join('')}</div>
        </div>
        <div id="clt-mini-svg"></div>
        <dl class="facts mt-2" id="clt-mini-facts"></dl>
      </div>`;
    const draw = () => {
      const sim = simulateCLT({ n, trials, seed });
      const maxC = Math.max(1, ...sim.bins.map((b) => b.count));
      const bw = 480 / sim.bins.length;
      host.querySelector('#clt-mini-svg').innerHTML = `
        <svg viewBox="0 0 520 150" class="clt-svg" aria-hidden="true">
          ${sim.bins.map((b, i) => `<rect x="${20 + i * bw}" y="${130 - (b.count / maxC) * 110}" width="${Math.max(2, bw - 2)}" height="${(b.count / maxC) * 110}" fill="#1D4ED8" fill-opacity="0.78" rx="2"/>`).join('')}
          <line x1="${20 + (2 / 8) * 480}" y1="12" x2="${20 + (2 / 8) * 480}" y2="132" stroke="#D92D20" stroke-width="2" stroke-dasharray="4 3"/>
        </svg>`;
      host.querySelector('#clt-mini-facts').innerHTML = [
        ['Trung bình thực nghiệm X̄', fmtNum(sim.empiricalMean, 3)],
        ['SE lý thuyết (σ/√n)', fmtNum(sim.theoreticalSE, 3)],
        ['SE thực nghiệm', fmtNum(sim.empiricalSE, 3)]
      ].map(([k, v]) => `<div><dt>${k}</dt><dd class="font-mono">${v}</dd></div>`).join('');
    };
    host.querySelectorAll('[data-cn]').forEach((b) => b.addEventListener('click', () => {
      n = Number(b.dataset.cn);
      host.querySelectorAll('[data-cn]').forEach((x) => x.classList.toggle('is-active', x === b));
      draw();
    }));
    draw();
    return;
  }

  if (w === 'coffee-ci-live' || w === 'coffee-ht-and-ab') {
    const ds = (db?.datasets || []).find((d) => d.id === 'ds-quality');
    const ci = ds ? computeConfidenceInterval({ values: ds.values, confidence: 0.95 }) : null;
    const ht = ds ? computeHypothesisTest({ values: ds.values, mu0: 250, tail: 'left', alpha: 0.05 }) : null;
    const ab = computeTwoProportionZTest({ x1: 40, n1: 200, x2: 54, n2: 200, alpha: 0.05, tail: 'two' });
    if (w === 'coffee-ci-live' && ci) {
      host.innerHTML = `<div class="lens-callout-box"><strong>ds-quality (n = 16, chưa biết σ):</strong> x̄ = ${fmtNum(ci.stats.mean, 3)} g, s = ${fmtNum(ci.stats.sampleSD, 3)} g, SE = ${fmtNum(ci.se, 3)} g, df = 15, t* = ${fmtNum(ci.critical, 3)} ⇒ <strong>CI 95% = [${fmtNum(ci.lower, 2)}; ${fmtNum(ci.upper, 2)}] g</strong>.</div>`;
    } else if (preset.abOnly) {
      host.innerHTML = `<div class="lens-callout-box"><strong>A/B Demo (40/200 vs 54/200):</strong> Δ = +7,0 đpt · Z gộp = ${fmtNum(ab.z, 3)} · p (2 phía) = ${fmtNum(ab.pValue, 4)} · CI 95% hiệu = [${fmtPct(ab.ci[0], 2)}; ${fmtPct(ab.ci[1], 2)}] → <strong>${ab.reject ? 'Bác bỏ H₀' : 'Chưa đủ bằng chứng bác bỏ H₀'}</strong>.</div>`;
    } else if (ht) {
      host.innerHTML = `<div class="lens-callout-box"><strong>Kiểm định động ds-quality (H₀: μ = 250, H₁: μ &lt; 250, α = 0,05):</strong> t = ${fmtNum(ht.statVal, 3)} (df = 15), p-value ${ht.pValue < 0.0001 ? '< 0,0001' : fmtNum(ht.pValue, 4)} → <strong>${ht.reject ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀'}</strong>.</div>`;
    }
    return;
  }

  if (w === 'ols-lab') {
    const pts = preset.points || [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }];
    const fit = computeSimpleOLS(pts);
    let userA = Number((fit.intercept + 1.0).toFixed(2));
    let userB = Number(Math.max(0.2, fit.slope - 0.5).toFixed(2));
    let showOptimal = false;

    const minX = Math.min(...pts.map((p) => p.x)) - 0.5;
    const maxX = Math.max(...pts.map((p) => p.x)) + 0.5;
    const minY = Math.min(0, ...pts.map((p) => p.y)) - 1;
    const maxY = Math.max(...pts.map((p) => p.y)) + 2;
    const sx = (x) => 42 + ((x - minX) / (maxX - minX || 1)) * 436;
    const sy = (y) => 185 - ((y - minY) / (maxY - minY || 1)) * 155;

    host.innerHTML = `
      <div class="lens-widget">
        <div class="lens-widget-head">
          <div>
            <h4>OLS Interactive — Tự kéo a, b để tối thiểu hóa SSE = Σeᵢ²</h4>
            <p class="sv-hint">Kéo hệ số chặn a và độ dốc b để so sánh tổng phần dư có dấu Σeᵢ với tổng bình phương SSE trước khi mở nghiệm OLS tối ưu (duy nhất khi S_{xx} > 0).</p>
          </div>
          <div class="lens-presets">
            <button type="button" class="btn btn-primary btn-sm" id="ols-reveal-btn">So sánh với nghiệm OLS tối ưu</button>
            <button type="button" class="btn btn-secondary btn-sm" id="ols-snap-btn">Đặt về đường ngang ŷ = ȳ</button>
          </div>
        </div>
        <div class="ab-inputs mt-2">
          <label>Chặn trục tung a = <output id="ols-a-out" class="font-mono">${userA}</output>
            <input type="range" id="ols-a-slider" class="slider" min="${(fit.intercept - 3).toFixed(1)}" max="${(fit.intercept + 3).toFixed(1)}" step="0.1" value="${userA}" />
          </label>
          <label>Hệ số góc b = <output id="ols-b-out" class="font-mono">${userB}</output>
            <input type="range" id="ols-b-slider" class="slider" min="${(fit.slope - 2).toFixed(1)}" max="${(fit.slope + 2).toFixed(1)}" step="0.1" value="${userB}" />
          </label>
        </div>
        <div id="ols-svg-wrap" class="mt-2"></div>
        <dl class="facts mt-2" id="ols-live-facts" aria-live="polite"></dl>
        <div id="ols-optimal-box" class="lens-callout-box mt-3" hidden>
          <strong>Nghiệm OLS tối ưu (duy nhất vì S_{xx} &gt; 0):</strong>
          <span class="font-mono">ŷ = ${fmtNum(fit.intercept, 2)} + ${fmtNum(fit.slope, 3)}x</span>
          (SSE = <span class="font-mono">${fmtNum(fit.sse, 3)}</span>, R² = <span class="font-mono">${fmtNum(fit.r2, 4)}</span>, s² = <span class="font-mono">${fmtNum(fit.s2, 3)}</span>, df = ${fit.df}, SE(b) = <span class="font-mono">${fmtNum(fit.seSlope, 4)}</span>).
          <div class="ols-predict mt-2">
            <label for="d-ols-x">Dự đoán tại x₀ (miền [${fit.domain[0]}; ${fit.domain[1]}]):</label>
            <input type="number" id="d-ols-x" class="form-control font-mono" value="${fit.meanX}" step="any" />
            <div id="d-ols-out" aria-live="polite"></div>
          </div>
        </div>
      </div>`;

    const aSlider = host.querySelector('#ols-a-slider');
    const bSlider = host.querySelector('#ols-b-slider');
    const aOut = host.querySelector('#ols-a-out');
    const bOut = host.querySelector('#ols-b-out');
    const svgWrap = host.querySelector('#ols-svg-wrap');
    const liveFacts = host.querySelector('#ols-live-facts');
    const optBox = host.querySelector('#ols-optimal-box');
    const revealBtn = host.querySelector('#ols-reveal-btn');

    const drawOls = () => {
      aOut.textContent = fmtNum(userA, 2);
      bOut.textContent = fmtNum(userB, 2);
      let sumE = 0;
      let sse = 0;
      const residLines = pts.map((p) => {
        const yHat = userA + userB * p.x;
        const e = p.y - yHat;
        sumE += e;
        sse += e * e;
        return `<line x1="${sx(p.x).toFixed(1)}" y1="${sy(p.y).toFixed(1)}" x2="${sx(p.x).toFixed(1)}" y2="${sy(yHat).toFixed(1)}" stroke="#D92D20" stroke-width="2" stroke-dasharray="3 2" />`;
      }).join('');
      const y1User = userA + userB * minX;
      const y2User = userA + userB * maxX;
      const optLine = showOptimal
        ? `<line x1="${sx(minX).toFixed(1)}" y1="${sy(fit.intercept + fit.slope * minX).toFixed(1)}" x2="${sx(maxX).toFixed(1)}" y2="${sy(fit.intercept + fit.slope * maxX).toFixed(1)}" stroke="#16A34A" stroke-width="2.5" stroke-dasharray="6 4" />`
        : '';
      svgWrap.innerHTML = `
        <svg viewBox="0 0 510 210" class="clt-svg" role="img" aria-label="Biểu đồ đường hồi quy và phần dư dọc">
          <line x1="42" y1="185" x2="480" y2="185" stroke="#94A3B8" stroke-width="1" />
          <line x1="42" y1="20" x2="42" y2="185" stroke="#94A3B8" stroke-width="1" />
          ${residLines}
          ${optLine}
          <line x1="${sx(minX).toFixed(1)}" y1="${sy(y1User).toFixed(1)}" x2="${sx(maxX).toFixed(1)}" y2="${sy(y2User).toFixed(1)}" stroke="#1D4ED8" stroke-width="2.5" />
          ${pts.map((p) => `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="5" fill="#0F172A" />`).join('')}
        </svg>`;
      liveFacts.innerHTML = [
        ['Đường của bạn', `ŷ = ${fmtNum(userA, 2)} + ${fmtNum(userB, 2)}x`],
        ['Tổng phần dư có dấu Σeᵢ', fmtNum(sumE, 3)],
        ['SSE của bạn (Σeᵢ²)', `${fmtNum(sse, 3)}${showOptimal ? ` (OLS tối ưu: ${fmtNum(fit.sse, 3)})` : ''}`]
      ].map(([k, v]) => `<div><dt>${k}</dt><dd class="font-mono">${v}</dd></div>`).join('');
    };

    aSlider.addEventListener('input', () => { userA = parseFloat(aSlider.value); drawOls(); });
    bSlider.addEventListener('input', () => { userB = parseFloat(bSlider.value); drawOls(); });
    host.querySelector('#ols-snap-btn').addEventListener('click', () => {
      userA = Number(fit.meanY.toFixed(2));
      userB = 0;
      aSlider.value = userA;
      bSlider.value = userB;
      drawOls();
    });
    revealBtn.addEventListener('click', () => {
      showOptimal = !showOptimal;
      optBox.hidden = !showOptimal;
      revealBtn.textContent = showOptimal ? 'Ẩn nghiệm OLS tối ưu' : 'So sánh với nghiệm OLS tối ưu';
      drawOls();
    });

    const inp = host.querySelector('#d-ols-x');
    const out = host.querySelector('#d-ols-out');
    const drawP = () => {
      try {
        const p = fit.predict(parseFloat(inp.value));
        out.innerHTML = `<strong>ŷ = ${fmtNum(p.yHat, 2)}</strong> · CI 95%: [${fmtNum(p.meanCI[0], 2)}; ${fmtNum(p.meanCI[1], 2)}] · PI 95%: [${fmtNum(p.predInterval[0], 2)}; ${fmtNum(p.predInterval[1], 2)}] ${p.isExtrapolation ? '<span class="badge badge-warning">Cảnh báo ngoại suy!</span>' : ''}`;
      } catch { out.textContent = 'Nhập x hợp lệ.'; }
    };
    inp.addEventListener('input', drawP);
    drawP();
    drawOls();
    return;
  }

  // Fallback for tool-link
  if (lesson.explore.toolHref) {
    host.innerHTML = `
      <div class="lens-tool-bar">
        <a class="btn btn-primary btn-sm" href="${escapeHtml(resolvePath(lesson.explore.toolHref))}">${escapeHtml(lesson.explore.toolLabel || 'Mở công cụ thực hành')} →</a>
        <span class="sv-hint">Công cụ tự nạp tham số bài học và có nút quay lại đúng bước E này.</span>
      </div>`;
  }
}

/* ---------- Constructed (multi-field) tasks ---------- */

export function gradeConstructed(item, values) {
  return item.fields.map((field, i) => ({
    field,
    ok: field.options ? values[i] === field.answer : Math.abs(values[i] - field.answer) <= field.tolerance + 1e-9
  }));
}

function builtFormHtml(item) {
  const uid = escapeHtml(item.id);
  return `<form class="lens-built" data-vbuilt novalidate>
    ${item.fields.map((f) => f.options?.some((o) => o.length > 28) ? `<fieldset class="lens-built-row is-wide">
      <legend>${escapeHtml(f.label)}</legend>
      ${f.options.map((o) => `<label class="lens-radio"><input type="radio" name="${f.id}" value="${escapeHtml(o)}"> <span>${escapeHtml(o)}</span></label>`).join('')}
    </fieldset>` : `<div class="lens-built-row">
      <label for="${uid}-${f.id}">${escapeHtml(f.label)}</label>
      ${f.options
        ? `<select id="${uid}-${f.id}" name="${f.id}" class="form-control"><option value="">— Chọn —</option>${f.options.map((o) => `<option>${escapeHtml(o)}</option>`).join('')}</select>`
        : `<input id="${uid}-${f.id}" name="${f.id}" type="text" inputmode="decimal" autocomplete="off" class="form-control font-mono">`}
    </div>`).join('')}
    <div class="lens-built-row is-wide">
      <label for="${uid}-reason">Giải thích cách làm: nhóm nào, công thức nào, kết quả nghĩa là gì</label>
      <textarea id="${uid}-reason" name="reason" rows="3" class="form-control"></textarea>
    </div>
    <p class="sv-hint">Số thập phân (dấu phẩy hoặc chấm), phân số (a/b) hoặc %. Không viết dấu phân cách hàng nghìn.</p>
    <button type="submit" class="btn btn-primary btn-sm">Nộp lời giải</button>
  </form>`;
}

/* ---------- V4 Evidence-Aware Question Block ---------- */

export function renderV4Question(container, { item, chapterId, lessonId, user, allowHints = false, mode = 'deep', onAnswered = null }) {
  const variantId = item.variantId || 'v1';
  const isNumeric = item.kind === 'numeric';
  const isBuilt = item.kind === 'constructed';
  const order = isNumeric || isBuilt ? [] : optionOrder(`${item.id}-${variantId}`, item.options.length);
  const priorExp = user ? getItemExposure(item.id, variantId, user.id) : null;
  let hintLevel = 0;
  let locked = false;

  const neutralHints = item.neutralHints || [];

  container.innerHTML = `
    <article class="lens-q-card ${item.isTransfer ? 'is-transfer' : ''}">
      <div class="lens-q-head">
        <h4>${item.level === 'S3' ? 'S3 · Vận dụng bối cảnh mới' : (item.level === 'S2' ? 'S2 · Tự dựng lời giải' : (isBuilt ? 'Tự dựng lời giải' : item.isTransfer ? 'Đánh giá chuyển giao độc lập' : (isNumeric ? 'Tự tính & kiểm tra số liệu' : 'Câu hỏi kiểm tra hiểu')))}</h4>
        <span class="badge ${item.isTransfer ? 'badge-violet' : 'badge-primary'}">
          ${item.isTransfer ? `Biến thể ${escapeHtml(variantId)} · Tắt gợi ý trước khi nộp` : (isBuilt ? 'Tính từng đại lượng và viết lý do' : isNumeric ? 'Nhập kết quả số' : 'Gợi ý trung lập theo tầng')}
        </span>
      </div>
      ${priorExp ? '<p class="sv-hint">Lưu ý minh chứng: bạn đã mở gợi ý hoặc nộp biến thể này trước đó, nên lần thử lại được tính là luyện tập (không ghi nhận là lần đầu độc lập).</p>' : ''}
      <p class="exercise-q">${escapeHtml(item.prompt)}</p>
      ${isBuilt ? builtFormHtml(item) : isNumeric ? `
        <form class="lens-numeric-row" data-vnum-form>
          <label class="sr-only" for="num-${escapeHtml(item.id)}">Nhập kết quả số</label>
          <input id="num-${escapeHtml(item.id)}" type="text" inputmode="decimal" class="form-control font-mono"
            placeholder="${escapeHtml(item.placeholder || 'Nhập số thập phân, phân số hoặc %')}" autocomplete="off" required />
          ${item.unit ? `<span class="lens-num-unit">${escapeHtml(item.unit)}</span>` : ''}
          <button type="submit" class="btn btn-primary btn-sm">Kiểm tra</button>
        </form>
        <p class="sv-hint mt-1 mb-0">Hỗ trợ số thập phân (dấu phẩy hoặc dấu chấm), phân số (a/b) hoặc phần trăm (%).</p>` : `
        <div class="choices">
          ${order.map((oi) => `<button type="button" class="choice" data-oi="${oi}">${escapeHtml(item.options[oi].label)}</button>`).join('')}
        </div>`}
      ${allowHints && neutralHints.length ? `
        <div class="lens-hint-bar">
          <button type="button" class="btn btn-soft btn-sm" data-vhint>Gợi ý trung lập (0/${neutralHints.length})</button>
          <span class="sv-hint">Mở gợi ý được lưu bền vững để phân biệt với lần làm độc lập.</span>
        </div>
        <ol class="lens-hints-list" data-vhints hidden></ol>` : ''}
      <div class="exercise-fb" data-vfb aria-live="polite"></div>
    </article>`;

  const hintBtn = container.querySelector('[data-vhint]');
  const hintsEl = container.querySelector('[data-vhints]');
  const fb = container.querySelector('[data-vfb]');

  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      if (hintLevel < neutralHints.length) {
        hintLevel++;
        if (user) recordItemExposure(item.id, variantId, 'hint', user.id);
        hintsEl.hidden = false;
        hintsEl.innerHTML = neutralHints.slice(0, hintLevel).map((h) => `<li>${escapeHtml(h)}</li>`).join('');
        hintBtn.textContent = hintLevel >= neutralHints.length
          ? `Đã mở hết ${neutralHints.length} gợi ý`
          : `Gợi ý trung lập (${hintLevel}/${neutralHints.length})`;
        if (hintLevel >= neutralHints.length) hintBtn.disabled = true;
      }
    });
  }

  const handleResult = ({ ok, choiceId, detailLabel, misconceptionId, resetInputs }) => {
    const misc = !ok && misconceptionId ? getMisconception(misconceptionId) : null;
    const att = user ? recordLensAttempt({
      lessonId,
      chapterId,
      objectiveId: item.objectiveId || '',
      questionId: item.id,
      variantId,
      choiceId,
      isCorrect: ok,
      misconceptionId: misc?.id || '',
      errorType: misc?.errorType || 'Sai tính toán / suy luận',
      hintCount: allowHints ? hintLevel : 0,
      isTransfer: Boolean(item.isTransfer),
      mode,
      detail: `${lessonId}: ${item.prompt} (${detailLabel})`
    }, user.id) : null;

    if (ok) {
      const badgeTxt = att?.wasIndependent ? 'Đúng độc lập (lần đầu, không gợi ý)' : 'Đúng (có hỗ trợ / luyện lại)';
      fb.innerHTML = `<p><strong class="ok">${badgeTxt}.</strong> ${escapeHtml(item.explanation)}</p>`;
    } else {
      fb.innerHTML = `
        <div class="lens-dna-feedback">
          <p><strong class="bad">Chưa đúng${misc ? ` · Error DNA (${escapeHtml(misc.errorType)})` : ''}:</strong>
            ${escapeHtml(misc ? misc.diagnosis : 'Hãy kiểm tra lại bước lập công thức và đơn vị (phân số, số thập phân hoặc %).')}</p>
          <p class="mb-1"><strong>Giải thích:</strong> ${escapeHtml(item.explanation)}</p>
          <div class="flex wrap gap-2 mt-2">
            <button type="button" class="btn btn-secondary btn-sm" data-retry-practice>Luyện lại (không tính độc lập)</button>
            ${misc ? `<a class="btn btn-soft btn-sm" href="#aitutor/context/${chapterId}/${escapeHtml(misc.id)}">Hỏi LENS Mentor</a>` : ''}
          </div>
        </div>`;
      fb.querySelector('[data-retry-practice]')?.addEventListener('click', () => {
        locked = false;
        resetInputs();
        fb.innerHTML = '<p class="sv-hint">Đang luyện lại — kết quả lần này chỉ ghi nhận là luyện tập.</p>';
      });
    }
    if (onAnswered) onAnswered({ ok, att });
  };

  if (isBuilt) {
    const form = container.querySelector('[data-vbuilt]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (locked) return;
      const reason = form.elements.reason.value.trim();
      const answers = item.fields.map((f) => {
        const raw = form.elements[f.id].value.trim();
        return { f, raw, value: f.options ? raw : parseNumericAnswer(raw) };
      });
      const bad = answers.find((x) => x.value === null || x.value === '');
      if (bad) {
        fb.innerHTML = `<p class="form-error">Chưa hợp lệ ở ô “${escapeHtml(bad.f.label)}”. Hãy nhập một số (ví dụ 0,35 hoặc 7/20) hoặc chọn một phương án.</p>`;
        form.querySelector(`[name="${bad.f.id}"]`).focus();
        return;
      }
      if (reason.length < 20) {
        fb.innerHTML = '<p class="form-error">Hãy viết 1–2 câu giải thích cách làm (ít nhất 20 ký tự) trước khi nộp.</p>';
        form.elements.reason.focus();
        return;
      }
      const results = gradeConstructed(item, answers.map((x) => x.value));
      const wrong = results.filter((r) => !r.ok);
      locked = true;
      form.querySelectorAll('input,select,textarea,button').forEach((el) => { el.disabled = true; });
      handleResult({
        ok: wrong.length === 0,
        choiceId: answers.map((x) => `${x.f.id}=${x.raw}`).join(';'),
        detailLabel: `Nhập: ${answers.map((x) => x.raw).join(', ')} · Lý do (chưa chấm tự động): ${reason.slice(0, 200)}`,
        misconceptionId: wrong[0]?.field.misconceptionId || '',
        resetInputs: () => {
          form.reset();
          form.querySelectorAll('input,select,textarea,button').forEach((el) => { el.disabled = false; });
        }
      });
      fb.insertAdjacentHTML('afterbegin', `<ul class="lens-field-results">${results.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓ Đúng' : '✗ Chưa đúng'}: ${escapeHtml(r.field.label)}</li>`).join('')}</ul>
        <p class="sv-hint">Phần giải thích bằng lời chưa được chấm tự động — hãy tự đối chiếu với phần giải thích bên dưới.</p>`);
    });
    return;
  }

  if (isNumeric) {
    const form = container.querySelector('[data-vnum-form]');
    const input = form.querySelector('input');
    const submitBtn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (locked) return;
      const parsed = parseNumericAnswer(input.value, { expectPercent: Boolean(item.expectPercent) });
      if (parsed === null) {
        fb.innerHTML = '<p class="form-error">Vui lòng nhập một số hợp lệ (ví dụ 0,14 hoặc 1/6).</p>';
        return;
      }
      const tol = item.tolerance ?? 0.01;
      const targets = Array.isArray(item.acceptedValues) ? item.acceptedValues : [item.answer];
      const ok = targets.some((t) => Math.abs(parsed - t) <= tol);
      locked = true;
      input.disabled = true;
      submitBtn.disabled = true;
      handleResult({
        ok,
        choiceId: String(input.value.trim()),
        detailLabel: `Nhập: ${input.value.trim()}`,
        misconceptionId: item.misconceptionId || '',
        resetInputs: () => {
          input.disabled = false;
          submitBtn.disabled = false;
          input.value = '';
          input.focus();
        }
      });
    });
    return;
  }

  container.querySelectorAll('.choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (locked) return;
      const opt = item.options[Number(btn.dataset.oi)];
      const ok = Boolean(opt.isCorrect);
      locked = true;
      container.querySelectorAll('.choice').forEach((b) => {
        b.disabled = true;
        b.classList.remove('is-right', 'is-wrong');
      });
      btn.classList.add(ok ? 'is-right' : 'is-wrong');
      handleResult({
        ok,
        choiceId: opt.id,
        detailLabel: `Chọn: ${opt.label}`,
        misconceptionId: opt.misconceptionId || '',
        resetInputs: () => {
          container.querySelectorAll('.choice').forEach((b) => {
            b.disabled = false;
            b.classList.remove('is-right', 'is-wrong');
          });
        }
      });
    });
  });
}

/* ---------- Micro-Lesson Renderer (L → E → N → S) ---------- */

export function renderMicroLessonWorkspace(container, { lesson, plan, db, user, initialStep = 'L', onProgressChange }) {
  let step = ['L', 'E', 'N', 'S'].includes(initialStep) ? initialStep : 'L';
  const progress = user ? getStudentProgress(user.id) : null;
  const savedSteps = progress?.lens?.lessons?.[lesson.id]?.steps || {};

  container.innerHTML = `
    <div class="lens-shell">
      <div class="lens-header">
        <div class="lens-badges">
          <span class="badge badge-primary">${escapeHtml(plan.code)} · Bài ${escapeHtml(lesson.code)}</span>
          <span class="badge badge-muted">~${lesson.durationMin} phút</span>
          <span class="badge badge-muted">${lesson.dataStatus === 'demo' ? 'Dữ liệu minh họa dự án' : 'Dữ liệu giả lập học tập'}</span>
        </div>
        <h3>${escapeHtml(lesson.title)}</h3>
        <p class="sv-hint"><strong>Mục tiêu năng lực:</strong> ${escapeHtml(lesson.objectiveText)}</p>
      </div>

      <nav class="lens-stepper" role="tablist" aria-label="4 bước LENS">
        ${STEPS.map((st) => {
          const stState = savedSteps[st.key]?.status;
          const done = stState === 'evidence_submitted' || stState === 'verified';
          return `
            <button type="button" role="tab" class="lens-step-btn ${st.key === step ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-step="${st.key}" aria-selected="${st.key === step}">
              <span class="lens-letter">${st.key}</span>
              <span>${escapeHtml(st.short)}</span>
            </button>`;
        }).join('')}
      </nav>

      <div id="deep-stage-host"></div>
    </div>`;

  const host = container.querySelector('#deep-stage-host');

  function go(nextStep) {
    step = nextStep;
    if (user) {
      recordLensVisit(lesson.id, step, user.id);
      setLastMicroLesson(lesson.chapterId, lesson.id, step, user.id);
    }
    container.querySelectorAll('[data-step]').forEach((b) => {
      const on = b.dataset.step === step;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    drawStep();
  }

  function markStepEvidence(stepKey, payload) {
    if (!user) return;
    recordLensStep(lesson.id, stepKey, { ...payload, status: 'evidence_submitted' }, user.id);
    container.querySelector(`[data-step="${stepKey}"]`)?.classList.add('is-done');
    if (onProgressChange) onProgressChange();
  }

  function drawStep() {
    if (step === 'L') {
      const order = optionOrder(`${lesson.id}-pred`, lesson.locate.predictionOptions.length);
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[0].full}</p>
          <p>${escapeHtml(lesson.locate.scenario)}</p>
          <div class="lens-decision-q"><strong>Câu hỏi quyết định:</strong> ${escapeHtml(lesson.locate.decisionQuestion)}</div>
          <div class="lens-predict-box">
            <p><strong>${escapeHtml(lesson.locate.predictionPrompt)}</strong></p>
            <p class="sv-hint">Dự đoán trước khi xem kết quả (không tính điểm phạt). Có thể chọn “Tôi chưa biết” để đi tiếp.</p>
            <div class="choices">
              ${order.map((oi) => `<button type="button" class="choice" data-poi="${oi}">${escapeHtml(lesson.locate.predictionOptions[oi].label)}</button>`).join('')}
              <button type="button" class="choice" data-poi="unknown">Tôi chưa biết — xem gợi ý để khám phá ở bước E</button>
            </div>
            <div id="deep-pred-fb" class="exercise-fb" aria-live="polite"></div>
          </div>
          <div class="lens-nav-foot">
            <span></span>
            <button type="button" class="btn btn-primary" data-next="E">Sang bước E: Khám phá bằng chứng →</button>
          </div>
        </div>`;
      host.querySelectorAll('[data-poi]').forEach((b) => b.addEventListener('click', () => {
        const val = b.dataset.poi;
        host.querySelectorAll('[data-poi]').forEach((x) => x.classList.remove('is-right', 'is-wrong'));
        if (val === 'unknown') {
          host.querySelector('#deep-pred-fb').innerHTML = `<p><strong>Đã ghi nhận trạng thái chưa biết.</strong> Hãy chuyển sang bước E để tự khám phá dữ liệu trước khi chuẩn hóa công thức.</p>`;
          markStepEvidence('L', { predicted: 'unknown' });
          return;
        }
        const opt = lesson.locate.predictionOptions[Number(val)];
        b.classList.add(opt.isCorrect ? 'is-right' : 'is-wrong');
        host.querySelector('#deep-pred-fb').innerHTML = `<p><strong class="${opt.isCorrect ? 'ok' : 'bad'}">${opt.isCorrect ? 'Dự đoán hợp lý!' : 'Trực giác đang khác với mô hình toán học!'}</strong> ${escapeHtml(lesson.locate.predictionReveal)}</p>`;
        markStepEvidence('L', { predicted: opt.id, correct: Boolean(opt.isCorrect) });
      }));
    } else if (step === 'E') {
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[1].full}</p>
          <p>${escapeHtml(lesson.explore.intro)}</p>
          <div id="deep-e-widget"></div>
          <div id="deep-e-check" class="mt-3"></div>
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="L">← Quay lại L</button>
            <button type="button" class="btn btn-primary" data-next="N">Sang bước N: Bài giảng toán học →</button>
          </div>
        </div>`;
      mountSimpleWidget(host.querySelector('#deep-e-widget'), lesson, db);
      renderV4Question(host.querySelector('#deep-e-check'), {
        item: { ...lesson.explore.check, objectiveId: lesson.objectiveId },
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        user,
        allowHints: false,
        onAnswered: () => markStepEvidence('E', { checkSubmitted: true })
      });
    } else if (step === 'N') {
      const n = lesson.navigate;
      const workedList = Array.isArray(n.workedExamples) && n.workedExamples.length
        ? n.workedExamples
        : (n.workedExample ? [n.workedExample] : []);
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[2].full}</p>
          <div class="lens-prose">
            ${n.whyItMatters ? `<div class="lens-decision-q mb-3"><strong>Tại sao cần học phần này?</strong> ${escapeHtml(n.whyItMatters)}</div>` : ''}
            <div class="lens-callout-box mb-3"><strong>Trực giác:</strong> ${escapeHtml(n.intuition)}</div>

            <h4>Định nghĩa &amp; Mô hình toán học</h4>
            <p>${escapeHtml(n.definition)}</p>
            ${Array.isArray(n.glossary) && n.glossary.length ? `
              <dl class="lens-glossary mt-2 mb-3">
                ${n.glossary.map((g) => `<div><dt>${escapeHtml(g.term)}</dt><dd>${escapeHtml(g.meaning)}</dd></div>`).join('')}
              </dl>` : ''}
            <ul class="lens-list">${(n.symbols || []).map((s) => `<li><code>${escapeHtml(s)}</code></li>`).join('')}</ul>

            <h4>Từ trực giác đến công thức</h4>
            <ol class="lens-list">${(n.derivationSteps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
            <div class="lens-formulas mb-3">
              ${(n.keyFormulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
            </div>

            <h4>Điều kiện áp dụng &amp; Phản ví dụ cần tránh</h4>
            <ul class="lens-list">${(n.assumptions || []).map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
            <p class="lens-decision-q"><strong>Phản ví dụ / Lỗi hay gặp:</strong> ${escapeHtml(n.counterexample)}</p>

            ${workedList.map((wk, idx) => `
              <details class="worked-box mt-3" ${idx === 0 ? 'open' : ''}>
                <summary><strong>${escapeHtml(wk.title)}</strong></summary>
                <ol class="lens-list mt-2">${(wk.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
              </details>`).join('')}

            ${plan?.aiConnection ? `
              <div class="lens-app-box mt-3">
                <strong>Kết nối thực tế &amp; ngành AI (${escapeHtml(plan.code)}):</strong>
                <p class="mb-1 mt-1"><strong>Bài toán:</strong> ${escapeHtml(plan.aiConnection.problem)} · <strong>Công cụ:</strong> ${escapeHtml(plan.aiConnection.mathObject)}</p>
                <p class="sv-hint mb-0"><strong>Giới hạn cần nhớ:</strong> ${escapeHtml(plan.aiConnection.limit)}</p>
              </div>` : ''}

            <div class="lens-callout-box mt-3">
              <strong>Mỏ neo ghi nhớ (Memory Anchor):</strong> ${escapeHtml(n.memoryAnchor || n.intuition)}
            </div>

            <details class="worked-box mt-3">
              <summary><strong>Dạy lại bằng lời (Teach-back 2–3 câu · Tự kiểm tra D0)</strong></summary>
              <p class="sv-hint mt-2 mb-2">${escapeHtml(n.teachBackPrompt || 'Hãy tự giải thích khái niệm bài này cho một bạn chưa học môn XSTK (chỉ tự đối chiếu rubric, không tự tính là bằng chứng máy chấm):')}</p>
              <textarea class="form-control" rows="2" placeholder="Viết 2–3 câu giải thích bằng lời của bạn trước khi xem tiêu chí đối chiếu..."></textarea>
              <p class="sv-hint mt-2 mb-0"><strong>Tiêu chí tự đối chiếu:</strong> (1) Nêu đúng câu hỏi thực tế cần giải quyết; (2) Giải thích ý nghĩa công thức/mẫu số bằng lời; (3) Nêu ít nhất 1 điều kiện hoặc giới hạn áp dụng.</p>
            </details>
          </div>

          <div id="deep-n-guided" class="mt-3"></div>
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="E">← Quay lại E</button>
            <button type="button" class="btn btn-primary" data-next="S">Sang bước S: Giải &amp; Chuyển giao →</button>
          </div>
        </div>`;
      renderKatexIn(host);
      renderV4Question(host.querySelector('#deep-n-guided'), {
        item: { ...n.guidedCheck, objectiveId: lesson.objectiveId },
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        user,
        allowHints: true,
        onAnswered: () => markStepEvidence('N', { guidedSubmitted: true })
      });
    } else if (step === 'S') {
      let useFresh = false;
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[3].full}</p>
          <div id="deep-s-case"></div>
          <div class="mt-3 flex justify-between items-center wrap gap-2">
            <h4 class="m-0">Bài chuyển giao độc lập (không gợi ý trước khi nộp)</h4>
            ${lesson.solve.freshVariant ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-fresh-variant">${lesson.solve.freshVariant.level ? 'Sang bài S3 (vận dụng xa)' : 'Đổi sang biến thể mới chưa thấy (v2)'}</button>` : ''}
          </div>
          <div id="deep-s-transfer" class="mt-2"></div>
          <div id="deep-s-loop" class="lens-callout-box mt-3" hidden>
            <strong>Khép vòng ghi nhớ (D0 → D+1/3/7/14/30):</strong>
            <p class="sv-hint mt-1 mb-2" id="deep-s-loop-msg"></p>
            <div class="flex wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" data-next="N">Ôn lại phần N này</button>
              ${lesson.solve.freshVariant ? '<button type="button" class="btn btn-primary btn-sm" id="btn-loop-fresh">Làm bài biến thể mới</button>' : ''}
              <a class="btn btn-soft btn-sm" href="#errordna">Để hôm khác (Xem lịch ôn)</a>
            </div>
          </div>
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="N">← Quay lại N</button>
            <a class="btn btn-primary" href="#curriculum/${lesson.chapterId}/exam">Sang chế độ Ôn thi &amp; Kiểm tra chương →</a>
          </div>
        </div>`;

      renderV4Question(host.querySelector('#deep-s-case'), {
        item: { ...lesson.solve.caseQuestion, objectiveId: lesson.objectiveId },
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        user,
        allowHints: true
      });

      const mountTransfer = () => {
        const q = useFresh && lesson.solve.freshVariant ? lesson.solve.freshVariant : lesson.solve.transferQuestion;
        renderV4Question(host.querySelector('#deep-s-transfer'), {
          item: { ...q, objectiveId: lesson.objectiveId },
          chapterId: lesson.chapterId,
          lessonId: lesson.id,
          user,
          allowHints: false,
          onAnswered: ({ ok, att }) => {
            markStepEvidence('S', { transferSubmitted: true, transferCorrect: ok });
            const loopEl = host.querySelector('#deep-s-loop');
            const msgEl = host.querySelector('#deep-s-loop-msg');
            if (loopEl && msgEl) {
              loopEl.hidden = false;
              msgEl.textContent = ok && att?.wasIndependent
                ? 'Bạn đã tự giải đúng độc lập bài mới! Mục tiêu này đã được xếp vào lịch ôn D+1 / +3 / +7 / +14 / +30.'
                : (ok
                  ? 'Bạn đã giải đúng (có hỗ trợ / luyện lại). Hãy thử một biến thể mới chưa thấy để xác nhận làm độc lập.'
                  : 'Chưa đúng — hãy xem lại đúng phần N để sửa cơ chế sai rồi thử biến thể mới.');
            }
          }
        });
      };
      const toggleFresh = () => {
        useFresh = !useFresh;
        const btn = host.querySelector('#btn-fresh-variant');
        const s3 = Boolean(lesson.solve.freshVariant.level);
        if (btn) btn.textContent = useFresh ? (s3 ? 'Quay lại bài S2' : 'Quay lại biến thể v1') : (s3 ? 'Sang bài S3 (vận dụng xa)' : 'Đổi sang biến thể mới chưa thấy (v2)');
        mountTransfer();
      };
      host.querySelector('#btn-fresh-variant')?.addEventListener('click', toggleFresh);
      host.querySelector('#btn-loop-fresh')?.addEventListener('click', toggleFresh);
      mountTransfer();
    }

    host.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => go(b.dataset.next)));
  }

  container.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(b.dataset.step)));
  go(step);
}
