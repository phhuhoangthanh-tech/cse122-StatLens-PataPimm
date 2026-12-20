/**
 * StatLens LENS Interactive Renderer (js/modules/lens-renderer.js)
 * Dùng chung cho tab LENS trong curriculum.js (Sinh viên) và hành trình thử nghiệm LENS trên index.html (Khách).
 */

import { resolvePath, recordLensStep, recordLensAttempt, getStudentProgress } from '../api.js';
import { escapeHtml, renderKatexIn, optionOrder } from '../main.js';
import { computeConfidenceInterval, computeHypothesisTest } from './calculator.js';
import { intervalProbability } from './distribution.js';
import { computeBayes, simulateCLT, computeTwoProportionZTest, computeSimpleOLS } from './lens-math.js';
import { getMisconception, SOURCES } from './lens-content.js';

const STEP_META = [
  { key: 'L', short: 'L · Xác định', full: 'Locate — Đặt vấn đề & Dự đoán' },
  { key: 'E', short: 'E · Khám phá', full: 'Explore — Khám phá bằng chứng' },
  { key: 'N', short: 'N · Toán học', full: 'Navigate — Chuẩn hóa công thức & giả định' },
  { key: 'S', short: 'S · Vận dụng', full: 'Solve & Transfer — Giải & Chuyển giao độc lập' }
];

const DATA_STATUS_LABEL = {
  demo: 'Dữ liệu minh họa dự án',
  synthetic: 'Dữ liệu giả lập học tập',
  real: 'Dữ liệu thực tế có nguồn'
};

function fmtNum(v, d = 2) {
  if (!Number.isFinite(v)) return '—';
  return Number(v.toFixed(d)).toLocaleString('vi-VN', { maximumFractionDigits: d }).replace('-', '−');
}

function fmtPct(p, d = 2) {
  if (!Number.isFinite(p)) return 'Không xác định';
  return (p * 100).toFixed(d).replace('.', ',') + '%';
}

/* ---------- Widget: Bayes Lab (CH02 & Guest) ---------- */
export function mountBayesLab(container, defaults = { prevalence: 0.10, tpr: 0.90, fpr: 0.05, population: 1000 }) {
  const state = { ...defaults };

  container.innerHTML = `
    <div class="lens-widget lens-bayes">
      <div class="lens-widget-head">
        <div>
          <h4>Bayes Lab — 1.000 email giả lập</h4>
          <p class="sv-hint">Kéo tham số để thấy sự khác biệt giữa độ nhạy TPR = P(cảnh báo | spam) và độ chính xác hậu nghiệm P(spam | cảnh báo).</p>
        </div>
        <div class="lens-presets" role="group" aria-label="Kịch bản nhanh Bayes">
          <button type="button" class="btn btn-secondary btn-sm" data-bpreset="default">Mặc định (π = 10%)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-bpreset="rare">Spam hiếm (π = 1%)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-bpreset="zero">Biên: 0 cảnh báo</button>
        </div>
      </div>

      <div class="bayes-grid-layout">
        <div class="bayes-controls">
          <div class="param">
            <div class="control-label"><label for="b-pi">Tỷ lệ spam nền π = P(spam)</label><output id="b-pi-out" class="font-mono"></output></div>
            <input type="range" class="slider" id="b-pi" min="0" max="50" step="0.5" value="${state.prevalence * 100}" />
          </div>
          <div class="param">
            <div class="control-label"><label for="b-tpr">Độ nhạy TPR = P(cảnh báo | spam)</label><output id="b-tpr-out" class="font-mono"></output></div>
            <input type="range" class="slider" id="b-tpr" min="0" max="100" step="1" value="${state.tpr * 100}" />
          </div>
          <div class="param">
            <div class="control-label"><label for="b-fpr">Báo nhầm FPR = P(cảnh báo | thường)</label><output id="b-fpr-out" class="font-mono"></output></div>
            <input type="range" class="slider" id="b-fpr" min="0" max="50" step="0.5" value="${state.fpr * 100}" />
          </div>

          <div class="bayes-readout" aria-live="polite">
            <span>P(spam | bị AI cảnh báo) — Precision</span>
            <strong id="b-posterior" class="font-mono"></strong>
            <small id="b-posterior-note"></small>
          </div>

          <div class="side-formula" id="b-formula"></div>
        </div>

        <div class="bayes-visual">
          <div id="b-waffle" class="bayes-waffle" role="img" aria-label="Lưới 1.000 email phân loại theo TP, FP, FN, TN"></div>
          <ul class="bayes-legend">
            <li><i class="sw-tp"></i><span>TP (Spam bị bắt đúng): <strong id="b-tp" class="font-mono"></strong></span></li>
            <li><i class="sw-fp"></i><span>FP (Thư thường bị báo nhầm): <strong id="b-fp" class="font-mono"></strong></span></li>
            <li><i class="sw-fn"></i><span>FN (Spam bị bỏ sót): <strong id="b-fn" class="font-mono"></strong></span></li>
            <li><i class="sw-tn"></i><span>TN (Thư thường nhận đúng): <strong id="b-tn" class="font-mono"></strong></span></li>
          </ul>
          <div class="table-wrap mt-2" id="b-table"></div>
          <p class="sv-hint mt-2" id="b-round-note"></p>
        </div>
      </div>
    </div>`;

  const $ = (sel) => container.querySelector(sel);

  function draw() {
    const res = computeBayes(state);
    $('#b-pi-out').textContent = `${(state.prevalence * 100).toFixed(1)}%`;
    $('#b-tpr-out').textContent = `${(state.tpr * 100).toFixed(0)}%`;
    $('#b-fpr-out').textContent = `${(state.fpr * 100).toFixed(1)}%`;

    const c = res.counts;
    const fmtC = (v) => (res.isExactInteger ? String(Math.round(v)) : v.toFixed(1).replace('.', ','));

    $('#b-tp').textContent = fmtC(c.tp);
    $('#b-fp').textContent = fmtC(c.fp);
    $('#b-fn').textContent = fmtC(c.fn);
    $('#b-tn').textContent = fmtC(c.tn);

    if (res.posterior === null) {
      $('#b-posterior').textContent = 'Không xác định';
      $('#b-posterior-note').textContent = res.undefinedReason;
    } else {
      $('#b-posterior').textContent = fmtPct(res.posterior);
      $('#b-posterior-note').textContent = `${fmtC(c.tp)} / (${fmtC(c.tp)} + ${fmtC(c.fp)}) · Accuracy tổng thể = ${fmtPct(res.accuracy)} (khác Precision!)`;
    }

    const tex = res.posterior === null
      ? 'P(\\text{spam}\\mid\\text{flag}) = \\frac{0}{0}\\;(\\text{không xác định})'
      : `P(\\text{spam}\\mid\\text{flag}) = \\frac{${state.tpr.toFixed(2)}\\times ${state.prevalence.toFixed(3)}}{${state.tpr.toFixed(2)}\\times ${state.prevalence.toFixed(3)} + ${state.fpr.toFixed(3)}\\times ${(1 - state.prevalence).toFixed(3)}} \\approx ${(res.posterior * 100).toFixed(2)}\\%`;
    const fEl = $('#b-formula');
    fEl.dataset.katex = tex;
    fEl.dataset.display = 'true';
    fEl.textContent = tex;
    renderKatexIn(container);

    // Lưới 200 ô (mỗi ô đại diện 5 email trong 1.000 email) cho sắc nét trên cả mobile và desktop
    const cells = 200;
    const nTp = Math.round((c.tp / state.population) * cells);
    const nFp = Math.round((c.fp / state.population) * cells);
    const nFn = Math.round((c.fn / state.population) * cells);
    const nTn = Math.max(0, cells - nTp - nFp - nFn);
    const seq = [
      ...Array(nTp).fill('tp'),
      ...Array(nFp).fill('fp'),
      ...Array(nFn).fill('fn'),
      ...Array(nTn).fill('tn')
    ].slice(0, cells);
    const cols = 20;
    const size = 11;
    const gap = 2;
    const w = cols * (size + gap);
    const h = Math.ceil(cells / cols) * (size + gap);
    const fills = { tp: '#0E9384', fp: '#D92D20', fn: '#D97706', tn: '#CBD5E1' };
    $('#b-waffle').innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="waffle-svg" aria-hidden="true">
        ${seq.map((kind, i) => {
          const x = (i % cols) * (size + gap);
          const y = Math.floor(i / cols) * (size + gap);
          return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${fills[kind]}" />`;
        }).join('')}
      </svg>`;

    $('#b-table').innerHTML = `
      <table class="data-table font-mono">
        <thead><tr><th>Trạng thái thật \\ AI</th><th>Bị cảnh báo</th><th>Không cảnh báo</th><th>Tổng hàng</th></tr></thead>
        <tbody>
          <tr><td><strong>Spam</strong></td><td>${fmtC(c.tp)}</td><td>${fmtC(c.fn)}</td><td>${fmtC(c.tp + c.fn)}</td></tr>
          <tr><td><strong>Thư thường</strong></td><td>${fmtC(c.fp)}</td><td>${fmtC(c.tn)}</td><td>${fmtC(c.fp + c.tn)}</td></tr>
          <tr><td><strong>Tổng cột</strong></td><td>${fmtC(c.flagged)}</td><td>${fmtC(c.fn + c.tn)}</td><td>${state.population}</td></tr>
        </tbody>
      </table>`;
    $('#b-round-note').textContent = res.isExactInteger
      ? 'Các ô trong bảng là số kỳ vọng nguyên trên 1.000 email giả lập (mỗi ô vuông trên lưới ≈ 5 email).'
      : 'Lưu ý: số trong bảng là giá trị kỳ vọng (có thể không nguyên khi tỷ lệ lẻ), tổng luôn khớp chính xác 1.000 email.';
  }

  $('#b-pi').addEventListener('input', (e) => { state.prevalence = parseFloat(e.target.value) / 100; draw(); });
  $('#b-tpr').addEventListener('input', (e) => { state.tpr = parseFloat(e.target.value) / 100; draw(); });
  $('#b-fpr').addEventListener('input', (e) => { state.fpr = parseFloat(e.target.value) / 100; draw(); });

  container.querySelectorAll('[data-bpreset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.bpreset;
      if (p === 'default') Object.assign(state, { prevalence: 0.10, tpr: 0.90, fpr: 0.05 });
      if (p === 'rare') Object.assign(state, { prevalence: 0.01, tpr: 0.90, fpr: 0.05 });
      if (p === 'zero') Object.assign(state, { prevalence: 0.10, tpr: 0.00, fpr: 0.00 });
      $('#b-pi').value = state.prevalence * 100;
      $('#b-tpr').value = state.tpr * 100;
      $('#b-fpr').value = state.fpr * 100;
      draw();
    });
  });

  draw();
}

/* ---------- Widget: Sampling & CLT Lab (CH05) ---------- */
function mountCLTLab(container, db) {
  const ds = (db?.datasets || []).find((d) => d.id === 'ds-quality');
  const coffeeValues = ds?.values || [];
  const belowCount = coffeeValues.filter((v) => v < 250).length;
  const coffeeCI = coffeeValues.length >= 2 ? computeConfidenceInterval({ values: coffeeValues }) : null;
  const modelBelow = coffeeCI
    ? intervalProbability('normal', { mu: coffeeCI.stats.mean, sigma: coffeeCI.stats.sampleSD }, -Infinity, 250)
    : null;

  const state = { n: 5, trials: 400, seed: 2026 };

  container.innerHTML = `
    ${coffeeCI ? `
      <div class="lens-callout-box mb-3">
        <strong>Đối chiếu mẫu 16 gói cà phê (ds-quality — dữ liệu minh họa):</strong>
        <p class="mt-1 mb-0">
          Trung bình mẫu <code class="font-mono">x̄ = ${fmtNum(coffeeCI.stats.mean, 3)} g</code>,
          độ lệch chuẩn mẫu <code class="font-mono">s = ${fmtNum(coffeeCI.stats.sampleSD, 3)} g</code>,
          sai số chuẩn <code class="font-mono">SE = s/√16 = ${fmtNum(coffeeCI.se, 3)} g</code>.
          Tỷ lệ <strong>quan sát thực tế</strong> nhẹ hơn 250 g là <strong>${belowCount}/${coffeeValues.length} (${((belowCount / coffeeValues.length) * 100).toFixed(2)}%)</strong>,
          phân biệt với xác suất ước lượng theo <strong>mô hình chuẩn khớp mẫu</strong> là <strong>${fmtPct(modelBelow, 1)}</strong>.
        </p>
      </div>` : ''}

    <div class="lens-widget lens-clt">
      <div class="lens-widget-head">
        <div>
          <h4>Sampling &amp; CLT Lab — Tổng thể lệch phải Exponential(λ = 0,5)</h4>
          <p class="sv-hint">Tổng thể giả lập có trung bình μ = 2,0 và σ = 2,0. Giữ nguyên trục ngang [0; 8] để thấy phân phối của trung bình mẫu X̄ co hẹp khi tăng cỡ mẫu n.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="clt-reseed">Đổi seed ngẫu nhiên</button>
      </div>

      <div class="clt-controls">
        <div class="clt-n-group" role="group" aria-label="Chọn cỡ mẫu n">
          <span>Cỡ mẫu n:</span>
          ${[1, 5, 30, 100].map((v) => `<button type="button" class="sc-chip ${v === state.n ? 'is-active' : ''}" data-clt-n="${v}" aria-pressed="${v === state.n}">n = ${v}</button>`).join('')}
        </div>
        <div class="clt-trials">
          <label for="clt-trials">Số lần rút mẫu: <strong id="clt-trials-out" class="font-mono">${state.trials}</strong></label>
          <input type="range" class="slider" id="clt-trials" min="100" max="1000" step="100" value="${state.trials}" />
        </div>
      </div>

      <div id="clt-chart" class="clt-chart" role="img" aria-label="Biểu đồ histogram phân phối trung bình mẫu"></div>

      <dl class="facts mt-3" id="clt-facts"></dl>
      <p class="sv-hint mt-2" id="clt-note" aria-live="polite"></p>
    </div>`;

  const $ = (sel) => container.querySelector(sel);

  function draw() {
    const sim = simulateCLT(state);
    const maxCount = Math.max(1, ...sim.bins.map((b) => b.count));
    const W = 560;
    const H = 190;
    const pad = { top: 14, right: 16, bottom: 28, left: 32 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const bw = plotW / sim.bins.length;
    const meanX = pad.left + ((sim.popMean - sim.domain[0]) / (sim.domain[1] - sim.domain[0])) * plotW;

    $('#clt-chart').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="clt-svg" aria-hidden="true">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${W - pad.right}" y2="${pad.top + plotH}" stroke="#94A3B8" stroke-width="1.2" />
        ${sim.bins.map((b, i) => {
          const bh = (b.count / maxCount) * plotH;
          const x = pad.left + i * bw;
          const y = pad.top + plotH - bh;
          return `<rect x="${x + 1}" y="${y}" width="${Math.max(2, bw - 2)}" height="${bh}" rx="2" fill="#1D4ED8" fill-opacity="0.78" />`;
        }).join('')}
        <line x1="${meanX}" y1="${pad.top}" x2="${meanX}" y2="${pad.top + plotH}" stroke="#D92D20" stroke-width="2" stroke-dasharray="4 3" />
        <text x="${meanX + 6}" y="${pad.top + 12}" fill="#D92D20" font-size="11" font-weight="600">μ = ${sim.popMean}</text>
        ${[0, 2, 4, 6, 8].map((tick) => {
          const tx = pad.left + (tick / 8) * plotW;
          return `<text x="${tx}" y="${H - 8}" text-anchor="middle" fill="#5B6478" font-size="11">${tick}</text>`;
        }).join('')}
      </svg>`;

    $('#clt-facts').innerHTML = [
      ['Trung bình thực nghiệm của X̄', fmtNum(sim.empiricalMean, 3)],
      ['SE lý thuyết (σ / √n)', fmtNum(sim.theoreticalSE, 3)],
      ['SE thực nghiệm từ mô phỏng', fmtNum(sim.empiricalSE, 3)],
      ['Seed tái lập', sim.seed]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd class="font-mono">${v}</dd></div>`).join('');

    $('#clt-note').textContent = state.n === 1
      ? 'Với n = 1, mỗi “trung bình mẫu” chính là 1 quan sát đơn lẻ nên histogram mang đúng dáng lệch phải mạnh của tổng thể gốc.'
      : `Với n = ${state.n}, độ phân tán của X̄ thu hẹp còn SE ≈ ${fmtNum(sim.theoreticalSE, 3)} (so với σ = 2,0 của tổng thể). Lưu ý: n = 30 chỉ là mốc tham khảo, tổng thể lệch càng mạnh thì càng cần n lớn hơn.`;
  }

  container.querySelectorAll('[data-clt-n]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.n = Number(btn.dataset.cltN);
      container.querySelectorAll('[data-clt-n]').forEach((b) => {
        const on = Number(b.dataset.cltN) === state.n;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      draw();
    });
  });

  $('#clt-trials').addEventListener('input', (e) => {
    state.trials = Number(e.target.value);
    $('#clt-trials-out').textContent = state.trials;
    draw();
  });

  $('#clt-reseed').addEventListener('click', () => {
    state.seed = (state.seed + 137) % 99999;
    draw();
  });

  draw();
}

/* ---------- Widget: Coffee Hypothesis + A/B Test (CH07) ---------- */
function mountCoffeeHTAndAB(container, db) {
  const ds = (db?.datasets || []).find((d) => d.id === 'ds-quality');
  const coffeeHT = ds ? computeHypothesisTest({ values: ds.values, mu0: 250, tail: 'left', alpha: 0.05 }) : null;

  container.innerHTML = `
    ${coffeeHT ? `
      <div class="lens-callout-box mb-3">
        <strong>Kết quả kiểm định động trên ds-quality (n = ${coffeeHT.stats.n}, H₀: μ = 250, H₁: μ &lt; 250, α = 0,05):</strong>
        <dl class="facts mt-2">
          <div><dt>Thống kê Student t (df = ${coffeeHT.df})</dt><dd class="font-mono">${fmtNum(coffeeHT.statVal, 3)}</dd></div>
          <div><dt>p-value (một phía trái)</dt><dd class="font-mono">${coffeeHT.pValue < 0.0001 ? '< 0,0001' : fmtNum(coffeeHT.pValue, 4)}</dd></div>
          <div><dt>Quyết định thống kê</dt><dd><strong>${coffeeHT.reject ? 'Bác bỏ H₀' : 'Chưa đủ bằng chứng bác bỏ H₀'}</strong></dd></div>
        </dl>
        <p class="sv-hint mt-2 mb-0">${coffeeHT.reject
          ? 'Bằng chứng cho thấy trung bình khối lượng thấp hơn 250 g (dưới giả định mẫu độc lập, gần chuẩn). Đề xuất kiểm tra hiệu chỉnh máy và lấy mẫu xác nhận — không kết luận mọi gói đều thiếu.'
          : 'Chưa đủ bằng chứng bác bỏ H₀ ở mức α = 0,05.'}</p>
      </div>` : ''}

    <div class="lens-widget lens-ab">
      <h4>Mở rộng ứng dụng AI/Web: Kiểm định A/B hai tỷ lệ độc lập (Z gộp)</h4>
      <p class="sv-hint">Ví dụ minh họa: So sánh tỷ lệ chuyển đổi giữa giao diện A (40/200) và giao diện B (54/200) phân bổ ngẫu nhiên độc lập.</p>
      <div class="ab-inputs">
        <label>Nhóm A thành công <input type="number" id="ab-x1" class="form-control font-mono" value="40" min="0" /></label>
        <label>Cỡ mẫu n₁ <input type="number" id="ab-n1" class="form-control font-mono" value="200" min="1" /></label>
        <label>Nhóm B thành công <input type="number" id="ab-x2" class="form-control font-mono" value="54" min="0" /></label>
        <label>Cỡ mẫu n₂ <input type="number" id="ab-n2" class="form-control font-mono" value="200" min="1" /></label>
      </div>
      <div id="ab-result" class="mt-3" aria-live="polite"></div>
    </div>`;

  const $ = (sel) => container.querySelector(sel);
  function drawAB() {
    const out = $('#ab-result');
    try {
      const r = computeTwoProportionZTest({
        x1: Number($('#ab-x1').value),
        n1: Number($('#ab-n1').value),
        x2: Number($('#ab-x2').value),
        n2: Number($('#ab-n2').value),
        alpha: 0.05,
        tail: 'two'
      });
      out.innerHTML = `
        <dl class="facts">
          <div><dt>Tỷ lệ A vs B</dt><dd class="font-mono">${fmtPct(r.p1, 1)} vs ${fmtPct(r.p2, 1)} (Δ = ${(r.diff * 100 >= 0 ? '+' : '') + (r.diff * 100).toFixed(1)} đpt)</dd></div>
          <div><dt>Z gộp &amp; p-value (2 phía)</dt><dd class="font-mono">Z = ${fmtNum(r.z, 3)}, p = ${r.pValue < 0.0001 ? '< 0,0001' : fmtNum(r.pValue, 4)}</dd></div>
          <div><dt>KTC 95% cho (p₂ − p₁)</dt><dd class="font-mono">[${(r.ci[0] * 100).toFixed(1)}%; ${(r.ci[1] * 100).toFixed(1)}%]</dd></div>
          <div><dt>Kết luận (α = 0,05)</dt><dd><strong>${r.reject ? 'Bác bỏ H₀ (có khác biệt thống kê)' : 'Chưa đủ bằng chứng bác bỏ H₀'}</strong></dd></div>
        </dl>
        <p class="sv-hint mt-2 mb-0">Điều kiện: phân bổ ngẫu nhiên, độc lập, không đổi hướng kiểm định sau khi xem số liệu, tránh kiểm định lặp nhiều lần (multiple testing).${r.adequateNormalApprox ? '' : ' Cảnh báo: số thành công/thất bại < 5 nên xấp xỉ chuẩn có thể kém chính xác.'}</p>`;
    } catch (err) {
      out.innerHTML = `<p class="form-error" role="alert">${escapeHtml(err.message)}</p>`;
    }
  }
  ['#ab-x1', '#ab-n1', '#ab-x2', '#ab-n2'].forEach((id) => $(id).addEventListener('input', drawAB));
  drawAB();
}

/* ---------- Widget: OLS Scatter + Extrapolation Lab (CH08) ---------- */
function mountOLSLab(container, points) {
  const fit = computeSimpleOLS(points);
  const W = 520;
  const H = 200;
  const pad = { top: 14, right: 20, bottom: 30, left: 40 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const xMin = 0;
  const xMax = 90;
  const yMin = 0;
  const yMax = 30;
  const sx = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y) => pad.top + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  container.innerHTML = `
    <div class="lens-widget lens-ols">
      <h4>OLS Mini-Lab — Kích thước dữ liệu (nghìn mẫu) vs Thời gian huấn luyện (phút)</h4>
      <p class="sv-hint">Dữ liệu giả lập minh họa trên miền x ∈ [${fit.domain[0]}; ${fit.domain[1]}] nghìn mẫu. Đường đứt nét là phần dư yᵢ − ŷᵢ.</p>
      <svg viewBox="0 0 ${W} ${H}" class="clt-svg" role="img" aria-label="Biểu đồ phân tán và đường hồi quy tuyến tính đơn OLS">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${W - pad.right}" y2="${pad.top + plotH}" stroke="#94A3B8" />
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" stroke="#94A3B8" />
        <line x1="${sx(fit.domain[0])}" y1="${sy(fit.intercept + fit.slope * fit.domain[0])}" x2="${sx(fit.domain[1])}" y2="${sy(fit.intercept + fit.slope * fit.domain[1])}" stroke="#1D4ED8" stroke-width="2.2" />
        ${fit.residuals.map((pt) => `
          <line x1="${sx(pt.x)}" y1="${sy(pt.y)}" x2="${sx(pt.x)}" y2="${sy(pt.yHat)}" stroke="#D92D20" stroke-width="1.2" stroke-dasharray="2 2" />
          <circle cx="${sx(pt.x)}" cy="${sy(pt.y)}" r="4" fill="#0E9384" />`).join('')}
        ${[10, 30, 50, 70, 80].map((v) => `<text x="${sx(v)}" y="${H - 8}" text-anchor="middle" fill="#5B6478" font-size="11">${v}k</text>`).join('')}
        ${[0, 10, 20, 30].map((v) => `<text x="${pad.left - 8}" y="${sy(v) + 4}" text-anchor="end" fill="#5B6478" font-size="11">${v}p</text>`).join('')}
      </svg>
      <dl class="facts mt-2">
        <div><dt>Phương trình OLS</dt><dd class="font-mono">ŷ = ${fmtNum(fit.intercept, 2)} + ${fmtNum(fit.slope, 3)}x</dd></div>
        <div><dt>Hệ số xác định R²</dt><dd class="font-mono">${fmtNum(fit.r2, 4)} (r = ${fmtNum(fit.r, 4)})</dd></div>
        <div><dt>Phương sai phần dư s² (df = ${fit.n - 2})</dt><dd class="font-mono">${fmtNum(fit.s2, 3)}</dd></div>
      </dl>
      <div class="ols-predict mt-3">
        <label for="ols-x-in">Thử dự đoán tại x (nghìn mẫu):</label>
        <input type="number" id="ols-x-in" class="form-control font-mono" value="45" step="5" />
        <div id="ols-pred-out" aria-live="polite"></div>
      </div>
    </div>`;

  const input = container.querySelector('#ols-x-in');
  const out = container.querySelector('#ols-pred-out');
  const updatePred = () => {
    try {
      const p = fit.predict(parseFloat(input.value));
      out.innerHTML = `
        <strong>ŷ ≈ ${fmtNum(p.yHat, 2)} phút</strong>
        ${p.isExtrapolation
          ? `<span class="badge badge-warning">Cảnh báo ngoại suy: x = ${p.x} nằm ngoài miền quan sát [${p.domain[0]}; ${p.domain[1]}]!</span>`
          : `<span class="badge badge-success">Trong miền dữ liệu quan sát [${p.domain[0]}; ${p.domain[1]}]</span>`}`;
    } catch {
      out.textContent = 'Nhập giá trị x hợp lệ.';
    }
  };
  input.addEventListener('input', updatePred);
  updatePred();
}

/* ---------- Widget: Coffee CI Live Summary (CH06) ---------- */
function mountCoffeeCILive(container, db) {
  const ds = (db?.datasets || []).find((d) => d.id === 'ds-quality');
  if (!ds) return;
  const ci = computeConfidenceInterval({ values: ds.values, confidence: 0.95 });
  container.innerHTML = `
    <div class="lens-callout-box">
      <strong>Số liệu xác định từ calculator.js (ds-quality, n = ${ci.stats.n}, chưa biết σ):</strong>
      <dl class="facts mt-2">
        <div><dt>x̄ và s</dt><dd class="font-mono">${fmtNum(ci.stats.mean, 3)} g · s = ${fmtNum(ci.stats.sampleSD, 3)} g</dd></div>
        <div><dt>Sai số chuẩn SE</dt><dd class="font-mono">${fmtNum(ci.se, 3)} g</dd></div>
        <div><dt>t* (df = ${ci.df})</dt><dd class="font-mono">${fmtNum(ci.critical, 3)}</dd></div>
        <div><dt>KTC 95% cho μ</dt><dd class="font-mono">[${fmtNum(ci.lower, 2)}; ${fmtNum(ci.upper, 2)}] g</dd></div>
      </dl>
    </div>`;
}

/* ---------- Interactive Question Block (Case with Hints vs Independent Transfer) ---------- */
function renderQuestionBlock(container, { question, lesson, user, isGuest, allowHints }) {
  const order = optionOrder(question.id, question.options.length);
  let hintLevel = 0;
  let submitted = false;

  // Tìm gợi ý mặc định từ misconception của distractor đầu tiên
  const defaultMiscId = question.options.find((o) => !o.isCorrect && o.misconceptionId)?.misconceptionId || '';
  const defaultMisc = getMisconception(defaultMiscId);

  container.innerHTML = `
    <article class="lens-q-card ${question.isTransfer ? 'is-transfer' : ''}">
      <div class="lens-q-head">
        <h4>${question.isTransfer ? 'Bài chuyển giao độc lập (Transfer)' : 'Câu hỏi giải quyết tình huống'}</h4>
        <span class="badge ${question.isTransfer ? 'badge-violet' : 'badge-primary'}">
          ${question.isTransfer ? 'Đánh giá độc lập · Tắt gợi ý trước khi nộp' : 'Có gợi ý theo tầng'}
        </span>
      </div>
      <p class="exercise-q">${escapeHtml(question.prompt)}</p>
      <div class="choices">
        ${order.map((oi) => {
          const opt = question.options[oi];
          return `<button type="button" class="choice" data-oi="${oi}" data-cid="${escapeHtml(opt.id)}">${escapeHtml(opt.label)}</button>`;
        }).join('')}
      </div>
      ${allowHints && defaultMisc ? `
        <div class="lens-hint-bar">
          <button type="button" class="btn btn-soft btn-sm" data-hint-btn>LENS Mentor gợi ý (0/${defaultMisc.hints.length})</button>
          <span class="sv-hint">Dùng gợi ý sẽ được ghi nhận riêng với lần làm độc lập.</span>
        </div>
        <ol class="lens-hints-list" data-hints-list hidden></ol>` : ''}
      <div class="exercise-fb" data-q-fb aria-live="polite"></div>
    </article>`;

  const hintBtn = container.querySelector('[data-hint-btn]');
  const hintsList = container.querySelector('[data-hints-list]');
  const fb = container.querySelector('[data-q-fb]');

  if (hintBtn && defaultMisc) {
    hintBtn.addEventListener('click', () => {
      if (hintLevel < defaultMisc.hints.length) {
        hintLevel++;
        hintsList.hidden = false;
        hintsList.innerHTML = defaultMisc.hints.slice(0, hintLevel).map((h) => `<li>${escapeHtml(h)}</li>`).join('');
        hintBtn.textContent = hintLevel >= defaultMisc.hints.length
          ? `Đã mở hết ${defaultMisc.hints.length} tầng gợi ý`
          : `LENS Mentor gợi ý (${hintLevel}/${defaultMisc.hints.length})`;
        if (hintLevel >= defaultMisc.hints.length) hintBtn.disabled = true;
      }
    });
  }

  container.querySelectorAll('.choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      const oi = Number(btn.dataset.oi);
      const opt = question.options[oi];
      const ok = Boolean(opt.isCorrect);
      submitted = true;
      container.querySelectorAll('.choice').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
      btn.classList.add(ok ? 'is-right' : 'is-wrong');

      const misc = !ok && opt.misconceptionId ? getMisconception(opt.misconceptionId) : null;

      if (!isGuest && user) {
        recordLensAttempt({
          lessonId: lesson.id,
          chapterId: lesson.chapterId,
          objectiveId: question.objectiveId,
          questionId: question.id,
          choiceId: opt.id,
          isCorrect: ok,
          misconceptionId: misc?.id || '',
          errorType: misc?.errorType || 'Sai suy luận',
          hintCount: allowHints ? hintLevel : 0,
          wasIndependent: !allowHints || hintLevel === 0,
          isTransfer: Boolean(question.isTransfer),
          topic: lesson.title,
          detail: `LENS ${lesson.badge}: ${question.prompt} (Chọn: ${opt.label})`
        }, user.id);

        if (ok && question.isTransfer) {
          recordLensStep(lesson.id, 'S', { transferPassed: true }, user.id);
        }
      }

      if (ok) {
        const modeTag = (!allowHints || hintLevel === 0) ? 'Đúng độc lập' : `Đúng có ${hintLevel} gợi ý`;
        fb.innerHTML = `
          <p><strong class="ok">${modeTag}.</strong> ${escapeHtml(question.explanation)}</p>
          ${isGuest ? '<p class="sv-hint">Chế độ khách: kết quả dùng thử này không được lưu vào hồ sơ sinh viên.</p>' : ''}`;
      } else {
        fb.innerHTML = `
          <div class="lens-dna-feedback">
            <p><strong class="bad">Chưa đúng${misc ? ` · Chẩn đoán Error DNA (${escapeHtml(misc.errorType)})` : ''}:</strong>
              ${escapeHtml(misc ? misc.diagnosis : 'Hãy xem lại điều kiện áp dụng và thử lại.')}</p>
            ${misc ? `
              <p class="mb-1"><strong>Gợi ý tiếp theo:</strong> ${escapeHtml(misc.hints[0])}</p>
              <div class="flex wrap gap-2 mt-2">
                ${!isGuest ? `<a class="btn btn-soft btn-sm" href="#aitutor/context/${lesson.chapterId}/${escapeHtml(misc.id)}">Hỏi LENS Mentor về lỗi này</a>` : ''}
                ${!isGuest ? `<a class="btn btn-secondary btn-sm" href="#errordna">Xem hồ sơ Error DNA</a>` : ''}
              </div>` : ''}
            ${question.isTransfer && submitted ? `<details class="mt-2"><summary>Xem giải thích chuẩn sau khi đã thử</summary><p>${escapeHtml(question.explanation)}</p></details>` : ''}
          </div>`;
      }
    });
  });
}

/* ---------- Main Student LENS Lesson Renderer ---------- */
export function renderLensLesson(container, { lesson, db, user, isGuest = false }) {
  if (!lesson) {
    container.innerHTML = '<p class="sv-empty">Chưa có bài học LENS cho chương này.</p>';
    return;
  }

  const progress = !isGuest && user ? getStudentProgress(user.id) : null;
  const savedSteps = progress?.lens?.lessons?.[lesson.id]?.steps || {};
  let activeStep = 'L';
  let predicted = Boolean(savedSteps.L?.predicted);

  container.innerHTML = `
    <div class="lens-shell">
      <div class="lens-header">
        <div>
          <div class="lens-badges">
            <span class="badge badge-primary">${escapeHtml(lesson.badge)}</span>
            <span class="badge badge-muted">${escapeHtml(DATA_STATUS_LABEL[lesson.dataStatus] || 'Minh họa')}</span>
          </div>
          <h3>${escapeHtml(lesson.title)}</h3>
          <p class="sv-hint">${escapeHtml(lesson.dataNote)}</p>
        </div>
      </div>

      <nav class="lens-stepper" role="tablist" aria-label="4 bước LENS">
        ${STEP_META.map((st) => `
          <button type="button" role="tab" class="lens-step-btn ${st.key === activeStep ? 'is-active' : ''} ${savedSteps[st.key] ? 'is-done' : ''}" data-lens-step="${st.key}" aria-selected="${st.key === activeStep}">
            <span class="lens-letter">${st.key}</span>
            <span>${escapeHtml(st.short.slice(4))}</span>
          </button>`).join('')}
      </nav>

      <div id="lens-stage-body" class="lens-stage-body"></div>

      <footer class="lens-sources">
        <strong>Nguồn &amp; cơ sở bài học:</strong>
        ${(lesson.sourceIds || []).map((sid) => {
          const s = SOURCES[sid];
          return s ? `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)}</a>` : '';
        }).filter(Boolean).join(' · ')}
      </footer>
    </div>`;

  const body = container.querySelector('#lens-stage-body');

  function setStep(stepKey) {
    activeStep = stepKey;
    container.querySelectorAll('[data-lens-step]').forEach((btn) => {
      const on = btn.dataset.lensStep === stepKey;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    renderStage();
  }

  function renderStage() {
    if (activeStep === 'L') {
      const order = optionOrder(lesson.id + '-pred', lesson.locate.predictionOptions.length);
      body.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">Bước L — Locate the Problem (Đặt vấn đề &amp; Dự đoán)</p>
          <p>${escapeHtml(lesson.locate.scenario)}</p>
          <div class="lens-decision-q"><strong>Câu hỏi quyết định:</strong> ${escapeHtml(lesson.locate.decisionQuestion)}</div>
          <div class="lens-predict-box">
            <p><strong>${escapeHtml(lesson.locate.predictionPrompt)}</strong></p>
            <p class="sv-hint">Chọn dự đoán của bạn trước — hệ thống chỉ mở lời giải thích sau khi bạn đưa ra dự đoán.</p>
            <div class="choices">
              ${order.map((oi) => {
                const opt = lesson.locate.predictionOptions[oi];
                return `<button type="button" class="choice" data-pred-oi="${oi}">${escapeHtml(opt.label)}</button>`;
              }).join('')}
            </div>
            <div id="lens-pred-fb" class="exercise-fb" aria-live="polite">
              ${predicted ? `<p><strong class="ok">Đã ghi nhận dự đoán.</strong> ${escapeHtml(lesson.locate.predictionReveal)}</p>` : ''}
            </div>
          </div>
          <div class="lens-nav-foot">
            <span></span>
            <button type="button" class="btn btn-primary" data-go-step="E">Sang bước E: Khám phá bằng chứng →</button>
          </div>
        </div>`;

      body.querySelectorAll('[data-pred-oi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const opt = lesson.locate.predictionOptions[Number(btn.dataset.predOi)];
          predicted = true;
          body.querySelectorAll('[data-pred-oi]').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
          btn.classList.add(opt.isCorrect ? 'is-right' : 'is-wrong');
          body.querySelector('#lens-pred-fb').innerHTML = `
            <p><strong class="${opt.isCorrect ? 'ok' : 'bad'}">${opt.isCorrect ? 'Dự đoán khớp trực giác thống kê!' : 'Trực giác và toán học đang lệch nhau — rất đáng khám phá!'}</strong> ${escapeHtml(lesson.locate.predictionReveal)}</p>`;
          if (!isGuest && user) {
            recordLensStep(lesson.id, 'L', { predicted: true, correct: Boolean(opt.isCorrect), choiceId: opt.id }, user.id);
            container.querySelector('[data-lens-step="L"]')?.classList.add('is-done');
          }
        });
      });
    } else if (activeStep === 'E') {
      body.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">Bước E — Explore the Evidence (Khám phá bằng chứng &amp; Mô phỏng)</p>
          <p>${escapeHtml(lesson.explore.intro)}</p>
          <div id="lens-explore-widget"></div>
          ${lesson.explore.toolHref ? `
            <div class="lens-tool-bar mt-3">
              <a class="btn btn-primary btn-sm" href="${escapeHtml(resolvePath(lesson.explore.toolHref))}">${escapeHtml(lesson.explore.toolLabel)} →</a>
              <span class="sv-hint">Công cụ sẽ tự nạp đúng bộ dữ liệu và có nút quay lại bài học này.</span>
            </div>` : ''}
          ${lesson.explore.guidePrompt ? `<p class="lens-callout-box mt-3">${escapeHtml(lesson.explore.guidePrompt)}</p>` : ''}
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-go-step="L">← Quay lại L</button>
            <button type="button" class="btn btn-primary" data-go-step="N">Sang bước N: Chuẩn hóa toán học →</button>
          </div>
        </div>`;

      const widgetHost = body.querySelector('#lens-explore-widget');
      if (lesson.explore.widget === 'bayes-lab') mountBayesLab(widgetHost, lesson.explore.defaultParams);
      else if (lesson.explore.widget === 'clt-lab') mountCLTLab(widgetHost, db);
      else if (lesson.explore.widget === 'coffee-ci-live') mountCoffeeCILive(widgetHost, db);
      else if (lesson.explore.widget === 'coffee-ht-and-ab') mountCoffeeHTAndAB(widgetHost, db);
      else if (lesson.explore.widget === 'ols-lab') mountOLSLab(widgetHost, lesson.explore.points);
      else if (lesson.explore.widget === 'coffee-normal-mini') {
        const pStd = intervalProbability('normal', { mu: 250, sigma: 2.2 }, 245, 255);
        const p1s = intervalProbability('normal', { mu: 250, sigma: 2.2 }, 247.8, 252.2);
        widgetHost.innerHTML = `
          <div class="lens-callout-box">
            <strong>Đối chiếu nhanh mô hình thiết kế N(250; 2,2²):</strong>
            <dl class="facts mt-2">
              <div><dt>Đạt chuẩn P(245 ≤ X ≤ 255)</dt><dd class="font-mono">${fmtPct(pStd, 2)}</dd></div>
              <div><dt>Khoảng μ ± σ = [247,8; 252,2]</dt><dd class="font-mono">${fmtPct(p1s, 2)}</dd></div>
            </dl>
          </div>`;
      } else if (lesson.explore.widget === 'variance-compare') {
        widgetHost.innerHTML = `
          <div class="lens-callout-box">
            <strong>So sánh 2 phương án có cùng trung bình 4,0 triệu/tháng:</strong>
            <ul class="mt-2 mb-0">
              <li>Phương án A: [3,8; 3,9; 4,0; 4,1; 4,2] → x̄ = 4,0; s ≈ 0,158 (ổn định).</li>
              <li>Phương án B: [2,0; 3,0; 4,0; 5,0; 6,0] → x̄ = 4,0; s ≈ 1,581 (biến động gấp 10 lần).</li>
            </ul>
          </div>`;
      }

      if (!isGuest && user) {
        recordLensStep(lesson.id, 'E', { explored: true }, user.id);
        container.querySelector('[data-lens-step="E"]')?.classList.add('is-done');
      }
    } else if (activeStep === 'N') {
      body.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">Bước N — Navigate the Mathematics (Công thức, Giả định &amp; Giáo trình)</p>
          <h4>Điều kiện áp dụng &amp; Lưu ý quan trọng</h4>
          <ul class="lens-list">${lesson.navigate.assumptions.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
          <h4>Công thức trọng tâm</h4>
          <div class="lens-formulas">
            ${lesson.navigate.keyFormulas.map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
          </div>
          <p class="sv-hint mt-2">${escapeHtml(lesson.navigate.pdfNote)}</p>
          ${!isGuest ? `
            <div class="flex wrap gap-2 mt-2">
              <button type="button" class="btn btn-secondary btn-sm" data-jump-sec="read">Mở giáo trình PDF</button>
              <button type="button" class="btn btn-secondary btn-sm" data-jump-sec="understand">Xem ví dụ mẫu</button>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(resolvePath('pages/student/student-formula-reference.html'))}">Bảng công thức ôn thi</a>
            </div>` : ''}
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-go-step="E">← Quay lại E</button>
            <button type="button" class="btn btn-primary" data-go-step="S">Sang bước S: Giải &amp; Chuyển giao →</button>
          </div>
        </div>`;
      renderKatexIn(body);
      body.querySelectorAll('[data-jump-sec]').forEach((b) => {
        b.addEventListener('click', () => document.getElementById('sec-' + b.dataset.jumpSec)?.scrollIntoView({ behavior: 'smooth' }));
      });
      if (!isGuest && user) {
        recordLensStep(lesson.id, 'N', { reviewed: true }, user.id);
        container.querySelector('[data-lens-step="N"]')?.classList.add('is-done');
      }
    } else if (activeStep === 'S') {
      body.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">Bước S — Solve and Transfer (Giải quyết tình huống &amp; Vận dụng độc lập)</p>
          <div id="lens-s-case"></div>
          <div id="lens-s-transfer" class="mt-3"></div>
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-go-step="N">← Quay lại N</button>
            ${!isGuest ? `<button type="button" class="btn btn-primary" data-jump-practice>Làm bài tập mở khóa chương →</button>` : `<a class="btn btn-primary" href="${escapeHtml(resolvePath('register.html'))}">Đăng ký để lưu tiến độ &amp; học đủ 8 chương →</a>`}
          </div>
        </div>`;

      renderQuestionBlock(body.querySelector('#lens-s-case'), {
        question: lesson.solve.caseQuestion,
        lesson,
        user,
        isGuest,
        allowHints: true
      });
      renderQuestionBlock(body.querySelector('#lens-s-transfer'), {
        question: lesson.solve.transferQuestion,
        lesson,
        user,
        isGuest,
        allowHints: false
      });

      body.querySelector('[data-jump-practice]')?.addEventListener('click', () => {
        document.getElementById('sec-practice')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    body.querySelectorAll('[data-go-step]').forEach((btn) => {
      btn.addEventListener('click', () => setStep(btn.dataset.goStep));
    });
  }

  container.querySelectorAll('[data-lens-step]').forEach((btn) => {
    btn.addEventListener('click', () => setStep(btn.dataset.lensStep));
  });

  renderStage();
}

/* ---------- Guest LENS Mini-Journey (index.html — no auth, no student persist) ---------- */
export function renderGuestLensMini(container, db, lessonsMap) {
  let activeCase = 'coffee'; // 'coffee' (CH07/06 summary) | 'bayes' (CH02)

  container.innerHTML = `
    <div class="guest-lens-wrap">
      <div class="guest-lens-tabs" role="tablist" aria-label="Chọn hành trình học thử LENS">
        <button type="button" role="tab" class="sc-chip is-active" data-glens="coffee" aria-selected="true">Hành trình 16 gói cà phê (CH06–07)</button>
        <button type="button" role="tab" class="sc-chip" data-glens="bayes" aria-selected="false">Bayes Lab: AI lọc thư rác (CH02)</button>
      </div>
      <div id="guest-lens-mount"></div>
    </div>`;

  const mount = container.querySelector('#guest-lens-mount');
  const draw = () => {
    const lesson = activeCase === 'coffee' ? lessonsMap[7] : lessonsMap[2];
    renderLensLesson(mount, { lesson, db, user: null, isGuest: true });
  };

  container.querySelectorAll('[data-glens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCase = btn.dataset.glens;
      container.querySelectorAll('[data-glens]').forEach((b) => {
        const on = b.dataset.glens === activeCase;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      draw();
    });
  });

  draw();
}
