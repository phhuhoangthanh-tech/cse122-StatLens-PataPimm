/**
 * Statistical Detective: điều tra dữ liệu theo từng bước, phản hồi tách riêng phương pháp và kết luận.
 * Luật chấm giữ nguyên: đúng cả hai thì phá án, mỗi vụ chỉ cộng điểm một lần.
 */
import { getStudentProgress, saveStudentProgress } from '../../api.js';
import { escapeHtml, showToast, icon } from '../../main.js';
import { computeDescriptiveStats, computeHypothesisTest, computeTwoSampleTest } from '../calculator.js';
import { studentTQuantile, renderDistributionSVG } from '../distribution.js';
import { renderDotPlot } from '../plots.js';

// Giả thuyết của từng vụ, lấy từ phần objective trong db.json. Vụ không có ở đây vẫn chơi được, chỉ thiếu phần bằng chứng.
const HYPOTHESES = {
  'mission-1': { mu0: 3.6, tail: 'two' },
  'mission-3': { mu0: 250, tail: 'left' }
};

const METHOD_HINTS = {
  'z-test-1-sample': 'Kiểm định Z cần biết trước σ của tổng thể. Đề bài cho σ, hay bạn chỉ có s tính từ mẫu?',
  'chi-square': 'Chi-square dùng cho phương sai hoặc tần số. Câu hỏi của vụ này là về trung bình.',
  pearson: 'Hệ số Pearson đo mức liên hệ giữa hai biến trên cùng đối tượng. Ở đây là hai nhóm sinh viên khác nhau.',
  't-test-1-sample': 'Kiểm định một mẫu so một trung bình với một con số cho trước. Vụ này có mấy mẫu?'
};

const CONCLUSIONS = [
  { value: 'reject', label: 'Bác bỏ H₀: dữ liệu cho thấy khác biệt có ý nghĩa' },
  { value: 'keep', label: 'Chưa đủ bằng chứng để bác bỏ H₀' }
];

const drafts = new Map();

export function missionEvidence(mission, datasets) {
  const values = (id) => datasets.find((d) => d.id === id)?.values;
  if (mission.datasetId2) {
    const r = computeTwoSampleTest({ valuesA: values(mission.datasetId), valuesB: values(mission.datasetId2) });
    return { ...r, tail: 'two' };
  }
  const h = HYPOTHESES[mission.id];
  return h ? computeHypothesisTest({ values: values(mission.datasetId), ...h, alpha: 0.05 }) : null;
}

function renderEvidence(root, mission, db) {
  const r = missionEvidence(mission, db.datasets);
  if (!r) return;
  const crit = studentTQuantile(r.tail === 'two' ? 0.975 : 0.95, r.df);
  const region = r.tail === 'two' ? `|t| > ${crit.toFixed(3)}` : `t < −${crit.toFixed(3)}`;
  const p = r.pValue < 0.0001 ? '< 0.0001' : `= ${r.pValue.toFixed(4)}`;
  root.innerHTML = `
    <h3>Hồ sơ bằng chứng</h3>
    <div id="det-curve"></div>
    <p>Thống kê kiểm định <strong class="font-mono">t = ${r.statVal.toFixed(3).replace('-', '−')}</strong> với ${r.df} bậc tự do rơi vào miền bác bỏ <span class="font-mono">${region}</span>, p-value <span class="font-mono">${p}</span>. Nếu H₀ đúng, rất hiếm khi gặp một mẫu lệch đến mức này.</p>`;
  renderDistributionSVG(document.getElementById('det-curve'), {
    type: 't',
    params: { df: r.df },
    domain: [-5, 5],
    shadeRanges: r.tail === 'two' ? [[-Infinity, -crit], [crit, Infinity]] : [[-Infinity, -crit]],
    markers: [{ x: r.statVal, label: `t = ${r.statVal.toFixed(2).replace('-', '−')}` }]
  });
}

export function renderDetective(root, ctx, [missionArg] = []) {
  const { user, db } = ctx;
  const missions = db.detectiveMissions || [];
  if (!missions.length) {
    root.innerHTML = '<p class="state-box">Chưa có vụ án nào.</p>';
    return;
  }
  const p = getStudentProgress(user.id);
  const solved = (m) => p.detectiveCompleted.includes(m.id);
  const m = missions.find((x) => x.id === missionArg) || missions.find((x) => !solved(x)) || missions[0];
  const done = solved(m);
  const draft = drafts.get(m.id) || {};
  const sets = [m.datasetId, m.datasetId2].filter(Boolean).map((id) => db.datasets.find((d) => d.id === id)).filter(Boolean);
  const radio = (name, value, label, checked) => `
    <label class="pick"><input type="radio" name="${name}" value="${escapeHtml(value)}" ${checked ? 'checked' : ''} ${done ? 'disabled' : ''} /><span>${escapeHtml(label)}</span></label>`;

  root.innerHTML = `
    <div class="det">
      <nav class="sv-sheet det-cases" aria-label="Danh sách vụ án">
        <div class="sv-sheet-head"><h2>Vụ án</h2><span class="font-mono">${p.detectivePoints} điểm</span></div>
        <ul>
          ${missions.map((x, i) => `
            <li><a href="#detective/${escapeHtml(x.id)}" ${x.id === m.id ? 'aria-current="true"' : ''}>
              <strong>${i + 1}. ${escapeHtml(x.title)}</strong>
              <small>${solved(x) ? `${icon('check', 14)} Đã phá` : (drafts.get(x.id) ? 'Đang điều tra' : 'Chưa điều tra')}, ${Number(x.points)} điểm</small>
            </a></li>`).join('')}
        </ul>
      </nav>

      <form class="sv-sheet det-file" id="det-form">
        <h2 tabindex="-1" id="det-title">${escapeHtml(m.title)}</h2>
        <ol class="det-steps">
          <li>
            <h3>Đọc hồ sơ</h3>
            <p>${escapeHtml(m.scenario)}</p>
            <p><strong>Nhiệm vụ:</strong> ${escapeHtml(m.objective)}</p>
          </li>
          <li>
            <h3>Xem dữ liệu</h3>
            <div id="det-plot"></div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Mẫu</th><th>n</th><th>x̄</th><th>s</th><th></th></tr></thead>
                <tbody>
                  ${sets.map((d) => {
                    const s = computeDescriptiveStats(d.values);
                    return `<tr><td>${escapeHtml(d.name)}</td><td class="font-mono">${s.n}</td><td class="font-mono">${s.mean.toFixed(3)}</td><td class="font-mono">${s.n > 1 ? s.sampleSD.toFixed(3) : '—'}</td><td><a href="./student-stats-calculator.html?ds=${encodeURIComponent(d.id)}">Mở trong máy tính</a></td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </li>
          <li>
            <fieldset>
              <legend>Chọn phương pháp</legend>
              ${m.methodOptions.map((o) => radio('method', o.value, o.label, done ? o.value === m.expectedMethod : draft.method === o.value)).join('')}
            </fieldset>
            <div class="det-fb" id="fb-method" aria-live="polite"></div>
          </li>
          <li>
            <fieldset>
              <legend>Kết luận ở mức ý nghĩa α = 0.05</legend>
              ${CONCLUSIONS.map((o) => radio('conclusion', o.value, o.label, done ? o.value === m.referenceConclusion : draft.conclusion === o.value)).join('')}
            </fieldset>
            <div class="det-fb" id="fb-conclusion" aria-live="polite"></div>
            ${m.datasetId2 ? '' : `<p class="sv-hint">Cần tính thử? <a href="./pages/student/student-hypothesis-test.html?ds=${encodeURIComponent(m.datasetId)}">Mở trang kiểm định với dữ liệu này</a></p>`}
          </li>
          <li>
            <h3>${done ? 'Vụ án đã khép lại' : 'Nộp báo cáo'}</h3>
            ${done
              ? `<p>Bạn đã nhận ${Number(m.points)} điểm cho vụ này.</p><div id="det-evidence"></div>`
              : `<button type="submit" class="btn btn-primary">Nộp báo cáo điều tra</button><p class="form-error" id="det-error" role="alert"></p>`}
          </li>
        </ol>
      </form>
    </div>`;

  const h = HYPOTHESES[m.id];
  renderDotPlot(document.getElementById('det-plot'), {
    groups: sets.map((d) => ({ label: sets.length > 1 ? d.name : '', values: d.values })),
    reference: h ? { x: h.mu0, label: `μ₀ = ${h.mu0}` } : null,
    unit: sets[0]?.unit || ''
  });
  if (done) {
    renderEvidence(document.getElementById('det-evidence'), m, db);
    return;
  }

  const form = document.getElementById('det-form');
  form.addEventListener('change', (e) => {
    const { name, value } = e.target;
    drafts.set(m.id, { ...drafts.get(m.id), [name]: value });
    document.getElementById(`fb-${name}`).innerHTML = '';
    document.getElementById('det-error').textContent = '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { method, conclusion } = drafts.get(m.id) || {};
    if (!method || !conclusion) {
      document.getElementById('det-error').textContent = `Báo cáo còn thiếu: ${[!method && 'phương pháp', !conclusion && 'kết luận'].filter(Boolean).join(' và ')}.`;
      return;
    }
    const methodOk = method === m.expectedMethod;
    const conclusionOk = conclusion === m.referenceConclusion;
    if (methodOk && conclusionOk) {
      const prog = getStudentProgress(user.id);
      if (!prog.detectiveCompleted.includes(m.id)) {
        prog.detectiveCompleted.push(m.id);
        prog.detectivePoints += m.points;
        saveStudentProgress(user.id, prog);
      }
      drafts.delete(m.id);
      showToast(`Phá án thành công, cộng ${m.points} điểm.`, 'success');
      renderDetective(root, ctx, [m.id]);
      document.getElementById('det-evidence').scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    document.getElementById('fb-method').innerHTML = methodOk
      ? '<strong class="ok">Phương pháp phù hợp.</strong>'
      : `<strong class="bad">Phương pháp chưa phù hợp.</strong> ${METHOD_HINTS[method] || 'Đọc lại mục tiêu: đang so sánh đại lượng nào, của mấy nhóm?'}`;
    document.getElementById('fb-conclusion').innerHTML = conclusionOk
      ? `<strong class="ok">Kết luận đúng.</strong>${methodOk ? '' : ' Giờ hãy tìm phương pháp chứng minh được nó.'}`
      : '<strong class="bad">Kết luận chưa khớp dữ liệu.</strong> Tính thống kê t và so p-value với 0.05 trước khi kết luận.';
    document.getElementById(methodOk ? 'fb-conclusion' : 'fb-method').scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}
