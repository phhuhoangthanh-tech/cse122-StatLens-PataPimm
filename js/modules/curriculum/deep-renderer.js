/**
 * StatLens Deep Curriculum V4.0 Renderer (js/modules/curriculum/deep-renderer.js)
 * Render không gian học hiểu sâu (micro-lesson L→E→N→S) và chế độ Ôn thi tự đủ kiến thức (PDF-free),
 * tích hợp đầy đủ các widget tương tác và state machine đánh giá bằng chứng V4.
 */

import {
  resolvePath, getStudentProgress, recordLensVisit, recordLensStep,
  recordItemExposure, assignReview, getDrafts, saveDraft,
  recordSelfCheck, getItemExposure, recordLensAttempt, setLastMicroLesson
} from '../../api.js';
import { escapeHtml, renderKatexIn, optionOrder } from '../../main.js';
import { getMisconception } from '../lens-content.js';
import { mountPrecheck, precheckFor, returnTarget } from './foundation.js';
import { HOOKS, mountHook } from './hooks.js';
import { mountBuilder } from './n-builder.js';
import { mountLab, baseParams as eBaseParams } from './e-lab.js';
import { E_SPECS } from './e-specs.js';
import { mountSelfSolve } from './self-solve.js';
import { PA2, BRIDGE } from './pa2.js';
import { MICRO_LESSONS_BY_ID } from './registry.js';
import { glossaryHtml } from './glossary.js';
import { N_SPECS } from './n-specs.js';
import { mountOrderCards, mountPaths, mountBuildGroups } from './lesson11.js';
import { mountLessonLadders } from './warmups.js';
import { VISUAL_SPECS, createVisualWidget } from '../visual-lens/index.js';
import { mountNExamples, extraExample, outcomesHtml, pairName } from './n-stage.js';
import { mountMechanism } from './mechanisms/index.js';
import { mountAnchorLab } from './anchor-lab.js';
import { mountQuizLab } from './quiz-lab.js';
import { QUIZ } from './cases/quiz-ch1-2.js';
import { QUIZ_CH3_4 } from './cases/quiz-ch3-4.js';
import { QUIZ_CH5_6 } from './cases/quiz-ch5-6.js';
import { QUIZ_CH7_8 } from './cases/quiz-ch7-8.js';
const ALL_QUIZ = { ...QUIZ, ...QUIZ_CH3_4, ...QUIZ_CH5_6, ...QUIZ_CH7_8 };
import { runCase, caseSteps } from './cases/index.js';
import { drawFigure, mountExample } from '../visual-lens/examples.js';
import { mountTools, createTabs } from './workspace.js';
import { engineFor, mountAdaptive } from '../adaptive/panel.js';
import { isAuthored } from '../adaptive/catalog.js';
import { mountLayoutTools } from './focus-mode.js';
import DEEP from './n-deep.js';
import { mountDepth } from './depth.js';
import { DRILLS } from './drills.js';
import { lessonOfObjective } from './registry.js';
import { pickReview, reviewPool, reviewIdFor, reviewAttemptId } from './review.js';
import { DIMENSIONS, rubricOf, failedDimensions, repairTarget, pendingRepair } from './s-rubric.js';
import { OUTCOMES } from './v10-atlas.js';
import { conceptHtml, applyHtml, mountFormula, mountRecall } from '../visual-lens/roles.js';
import { parseNumericAnswer } from '../visual-lens/core.js';

const STEPS = [
  { key: 'L', short: 'Xác định', full: 'L · Locate — Tình huống & Dự đoán' },
  { key: 'E', short: 'Khám phá', full: 'E · Explore — Dữ liệu & Quan sát' },
  { key: 'N', short: 'Lý thuyết', full: 'N · Navigate — Lý thuyết & phân tích' },
  { key: 'S', short: 'Vận dụng', full: 'S · Solve — Giải & Chuyển giao độc lập' }
];

export { parseNumericAnswer };

/** Bản nháp hình tương tác theo từng người học và bài (chỉ trong phiên trình duyệt). */
const draftKey = (userId, lessonId) => `statlens_vl_draft:${userId || 'guest'}:${lessonId}`;
const readDraft = (key) => {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
};
const writeDraft = (key, value) => {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* bộ nhớ phiên bị chặn: bỏ qua bản nháp */ }
};

function mountVisualStage(host, lesson, { user, savedParams, onObservation }) {
  const key = draftKey(user?.id, lesson.id);
  const widget = createVisualWidget(host, VISUAL_SPECS[lesson.id], {
    initial: savedParams,
    draft: readDraft(key),
    onDraft: (draft) => writeDraft(key, draft),
    onObservation
  });
  if (lesson.explore.toolHref) host.insertAdjacentHTML('beforeend', `<p class="mt-2"><a class="btn btn-secondary btn-sm" href="${escapeHtml(resolvePath(lesson.explore.toolHref))}">${escapeHtml(lesson.explore.toolLabel || 'Mở công cụ thực hành')} →</a></p>`);
  return widget;
}

export function gradeConstructed(item, values) {
  return item.fields.map((field, i) => ({
    field,
    ok: field.options ? values[i] === field.answer : Math.abs(values[i] - field.answer) <= field.tolerance + 1e-9
  }));
}

/**
 * Các lớp câu hỏi của một đề; lớp sau chỉ vào DOM khi lớp trước đã chốt, vì câu sau hay nhắc lại kết quả câu trước.
 * Thứ tự: phần tính → câu kết luận của đề → câu dựa trên kết luận đó (`after`) → câu vì sao và vận dụng (C, T).
 */
const layerOf = (f) => (!f.options ? 0 : /^(rb|s1|rv)[CT]$/.test(f.id) ? 3 : f.after ? 2 : 1);
export const formPhases = (item) => [0, 1, 2, 3].map((layer) => item.fields.filter((f) => layerOf(f) === layer)).filter((group) => group.length);

/** Câu ở E, N và S1 dựa trên case đã giải sẵn trong bài, nên đúng cũng chỉ là củng cố, không phải làm độc lập. */
export const practiceFlags = (item, mode) => (item.isTransfer || mode === 'exam' ? [] : ['practice-context']);

const isShare = (label) => /^(P\(|F\(|p̂|p-value|R²|Precision|Accuracy)|xác suất|tỷ lệ/i.test(label);

/** Câu nhắc khi đơn vị hoặc dấu phân cách chưa rõ; chỉ nói về cách viết, không nói đúng hay sai. Rỗng = chấm được. */
export function inputProblem(raw, value, { label = '', answer }) {
  const text = String(raw).trim();
  if (Math.abs(answer) >= 1000 && /^-?[1-9]\d{0,2}[.,]\d{3}$/.test(text)) {
    return `Cách viết này có thể đọc là ${String(value).replace('.', ',')} hoặc ${text.replace(/[.,]/, '')}. Hãy viết lại, không dùng dấu phân cách hàng nghìn.`;
  }
  if (text.endsWith('%') && Math.abs(answer) > 1) return 'Ô này không nhận dấu %. Hãy nhập một số.';
  if (isShare(label) && answer >= 0 && answer <= 1 && (value < 0 || value > 1)) return 'Đại lượng này nằm trong khoảng từ 0 đến 1. Nếu bạn nghĩ theo phần trăm, hãy thêm dấu %.';
  return '';
}

function fieldRows(item, fields) {
  const uid = escapeHtml(item.id);
  return fields.map((f) => f.options?.some((o) => o.length > 28) ? `<fieldset class="lens-built-row is-wide">
      <legend>${escapeHtml(f.label)}</legend>
      ${f.options.map((o) => `<label class="lens-radio"><input type="radio" name="${f.id}" value="${escapeHtml(o)}"> <span>${escapeHtml(o)}</span></label>`).join('')}
    </fieldset>` : `<div class="lens-built-row">
      <label for="${uid}-${f.id}">${escapeHtml(f.label)}</label>
      ${f.options
        ? `<select id="${uid}-${f.id}" name="${f.id}" class="form-control"><option value="">— Chọn —</option>${f.options.map((o) => `<option>${escapeHtml(o)}</option>`).join('')}</select>`
        : `<input id="${uid}-${f.id}" name="${f.id}" type="text" inputmode="decimal" autocomplete="off" class="form-control font-mono">`}
    </div>`).join('');
}

const reasonRow = (uid) => `<div class="lens-built-row is-wide">
      <label for="${uid}-reason">Giải thích cách làm: nhóm nào, công thức nào, kết quả nghĩa là gì <span class="sv-hint">(không chấm tự động)</span></label>
      <textarea id="${uid}-reason" name="reason" rows="3" class="form-control"></textarea>
    </div>`;

/** Các lớp đã mở (0..at) cùng dòng báo còn gì phía sau. */
function layersHtml(item, at) {
  const phases = formPhases(item);
  const left = phases.slice(at + 1).flat().length;
  return `${phases.slice(0, at + 1).map((group) => fieldRows(item, group)).join('')}
    ${left ? `<p class="sv-hint is-wide m-0">Chốt phần này để mở ${left} câu tiếp theo. Sau khi chốt, phần đã làm không sửa được nữa.</p>` : reasonRow(escapeHtml(item.id))}`;
}

const submitLabel = (item, at, held) => {
  const phases = formPhases(item);
  return at === phases.length - 1 ? (held ? 'Ghi câu trả lời' : 'Nộp lời giải') : phases[at][0].options ? 'Chốt câu trả lời' : 'Chốt phần tính';
};

function builtFormHtml(item, held) {
  return `<form class="lens-built" data-vbuilt novalidate>
    <div class="lens-later" data-layers>${layersHtml(item, 0)}</div>
    <p class="sv-hint">Số thập phân (dấu phẩy hoặc chấm), phân số (a/b) hoặc %. Không viết dấu phân cách hàng nghìn.</p>
    <button type="submit" class="btn btn-primary btn-sm">${submitLabel(item, 0, held)}</button>
  </form>`;
}

/* ---------- V4 Evidence-Aware Question Block ---------- */

export function renderV4Question(container, { item, chapterId, lessonId, user, allowHints = false, mode = 'deep', attemptId = '', onAnswered = null, defer = null }) {
  const variantId = item.variantId || 'v1';
  const flags = practiceFlags(item, mode);
  const isNumeric = item.kind === 'numeric';
  const isBuilt = item.kind === 'constructed';
  const order = isNumeric || isBuilt ? [] : optionOrder(`${item.id}-${variantId}`, item.options.length);
  const priorExp = user ? getItemExposure(item.id, variantId, user.id) : null;
  let hintLevel = 0;
  let locked = false;
  let onceId = attemptId;

  const neutralHints = item.neutralHints || [];

  container.innerHTML = `
    <article class="lens-q-card ${item.isTransfer ? 'is-transfer' : ''}">
      <div class="lens-q-head">
        <h4>${item.level === 'S3' ? 'Áp dụng vào thực tế' : (item.level === 'S2' ? 'Tự dựng lời giải' : (isBuilt ? 'Tự dựng lời giải' : item.isTransfer ? 'Đánh giá chuyển giao độc lập' : (isNumeric ? 'Tự tính & kiểm tra số liệu' : 'Câu hỏi kiểm tra hiểu')))}</h4>
        <span class="badge ${item.isTransfer ? 'badge-violet' : 'badge-primary'}">
          ${item.isTransfer ? `Biến thể ${escapeHtml(variantId)} · Tắt gợi ý trước khi nộp` : (isBuilt ? 'Tính từng đại lượng và viết lý do' : isNumeric ? 'Nhập kết quả số' : 'Gợi ý trung lập theo tầng')}
        </span>
      </div>
      ${priorExp ? '<p class="sv-hint">Lưu ý minh chứng: bạn đã mở gợi ý hoặc nộp biến thể này trước đó, nên lần thử lại được tính là luyện tập (không ghi nhận là lần đầu độc lập).</p>' : ''}
      <p class="exercise-q">${escapeHtml(item.prompt)}</p>
      ${isBuilt ? builtFormHtml(item, Boolean(defer)) : isNumeric ? `
        <form class="lens-numeric-row" data-vnum-form>
          <label class="sr-only" for="num-${escapeHtml(item.id)}">Nhập kết quả số</label>
          <input id="num-${escapeHtml(item.id)}" type="text" inputmode="decimal" class="form-control font-mono"
            placeholder="${escapeHtml(item.placeholder || 'Nhập số thập phân, phân số hoặc %')}" autocomplete="off" required />
          ${item.unit ? `<span class="lens-num-unit">${escapeHtml(item.unit)}</span>` : ''}
          <button type="submit" class="btn btn-primary btn-sm">${defer ? 'Ghi câu trả lời' : 'Kiểm tra'}</button>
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

  /** `why`: lời giải thích riêng của phương án đã chọn. Số tự gõ thì chưa biết vì sao sai, nên không đoán: chỉ chỉ hướng kiểm lại. */
  const handleResult = ({ ok, choiceId, detailLabel, misconceptionId, why = '', picked = false, resetInputs, rubric = null, reasoning = null }) => {
    const failed = failedDimensions(rubric);
    const [dim] = failed;
    const misc = !ok && misconceptionId ? getMisconception(misconceptionId) : null;
    const already = Boolean(onceId && getStudentProgress(user?.id).lens?.attempts?.some((a) => a.id === onceId));
    const home = lessonOfObjective(item.objectiveId);
    const att = user ? recordLensAttempt({
      attemptId: onceId,
      lessonId,
      scheduleLessonId: home?.id || '',
      chapterId,
      objectiveId: item.objectiveId || '',
      questionId: item.id,
      variantId,
      choiceId,
      isCorrect: ok,
      misconceptionId: misc?.id || '',
      // Một lượt có thể sai nhiều loại: ghi đủ, không chỉ loại đầu tiên.
      errorType: misc?.errorType || failed.map((d) => DIMENSIONS[d].errorType).join(' · ') || 'Sai tính toán / suy luận',
      rubric,
      reasoning,
      hintCount: allowHints ? hintLevel : 0,
      assistanceFlags: flags,
      isTransfer: Boolean(item.isTransfer),
      mode,
      detail: `${lessonId}: ${item.prompt} (${detailLabel})`
    }, user.id) : null;
    // Chỉ lượt đầu mang mã lượt ôn; luyện lại sau đó là lượt thường.
    onceId = '';

    if (ok) {
      const badgeTxt = att?.wasIndependent ? (rubric ? 'Phần số và phần chọn đúng, làm độc lập' : 'Đúng độc lập (lần đầu, không gợi ý)') 
        : att && flags.length && att.firstSubmission && !att.hintCount ? 'Đúng. Đây là câu củng cố nên chưa tính là làm độc lập' : 'Đúng (có hỗ trợ / luyện lại)';
      fb.innerHTML = `<p><strong class="ok">${badgeTxt}.</strong> ${escapeHtml(item.explanation)}</p>`;
    } else {
      fb.innerHTML = `
        <div class="lens-dna-feedback">
          <p><strong class="bad">Chưa đúng${misc ? ` · Error DNA (${escapeHtml(misc.errorType)})` : ''}:</strong>
            ${escapeHtml(why || (picked && misc ? misc.diagnosis : '') || DIMENSIONS[dim]?.advice || 'Hãy kiểm tra lại bước lập công thức và đơn vị (phân số, số thập phân hoặc %).')}</p>
          <p class="mb-1"><strong>Giải thích:</strong> ${escapeHtml(item.explanation)}</p>
          <div class="flex wrap gap-2 mt-2">
            ${defer && home ? `<a class="btn btn-secondary btn-sm" href="#curriculum/${home.chapterId}/lens/${home.id}/S/${isAuthored(home.id) ? 1 : 'luyen'}">Luyện riêng ở Bài ${escapeHtml(home.code)}</a>`
    : '<button type="button" class="btn btn-secondary btn-sm" data-retry-practice>Luyện lại (không tính độc lập)</button>'}
          </div>
        </div>`;
      fb.querySelector('[data-retry-practice]')?.addEventListener('click', () => {
        locked = false;
        resetInputs();
        fb.innerHTML = '<p class="sv-hint">Đang luyện lại — kết quả lần này chỉ ghi nhận là luyện tập.</p>';
      });
    }
    if (already) fb.insertAdjacentHTML('afterbegin', '<p class="sv-hint" role="status">Lượt ôn này đã nộp ở một thẻ khác. Lần nộp này không ghi thêm lượt và không đổi lịch.</p>');
    if (user && !att) fb.insertAdjacentHTML('afterbegin', '<p class="form-error" role="alert">Trình duyệt không lưu được lượt này (bộ nhớ đầy hoặc bị chặn). Kết quả chỉ hiện trên màn hình; tiến độ và lịch ôn chưa đổi.</p>');
    if (onAnswered) onAnswered({ ok, att, rubric });
    return att;
  };

  /**
   * Đề kiểm tra: `defer(run)` giữ việc chấm lại tới khi nộp cả bài và trả true; `defer(null)` khi đổi câu trả lời.
   * Không có `defer` hoặc nó trả false thì chấm ngay.
   */
  const finish = (payload, after = () => {}) => {
    if (!defer?.(() => after(handleResult(payload)), payload.choiceId)) { after(handleResult(payload)); return; }
    fb.innerHTML = `<p class="sv-hint" role="status">Đã ghi câu trả lời. Kết quả và lời giải chỉ mở sau khi nộp cả đề.</p>
      <button type="button" class="btn btn-soft btn-sm" data-change>Đổi câu trả lời</button>`;
    fb.querySelector('[data-change]').addEventListener('click', () => {
      defer(null);
      locked = false;
      fb.innerHTML = '';
      payload.resetInputs();
    });
  };

  if (isBuilt) {
    const form = container.querySelector('[data-vbuilt]');
    const layers = container.querySelector('[data-layers]');
    const submit = form.querySelector('button[type="submit"]');
    const phases = formPhases(item);
    const last = phases.length - 1;
    const draftId = `${item.id}::${variantId}`;
    let at = 0;
    const valuesNow = () => Object.fromEntries([...item.fields.map((f) => f.id), 'reason'].map((name) => [name, form.elements[name]?.value]).filter(([, v]) => v));
    /** Mở tới lớp `to`; các lớp trước giữ câu trả lời nhưng khóa lại. */
    const openLayer = (to, values = valuesNow()) => {
      at = Math.min(to, last);
      layers.innerHTML = layersHtml(item, at);
      submit.textContent = submitLabel(item, at, Boolean(defer));
      Object.entries(values).forEach(([name, value]) => { if (form.elements[name]) form.elements[name].value = value; });
      phases.slice(0, at).flat().forEach((f) => form.querySelectorAll(`[name="${f.id}"]`).forEach((el) => {
        if (f.options) el.disabled = true; else el.readOnly = true;
      }));
    };
    const keepDraft = () => {
      if (!user || locked) return;
      const values = valuesNow();
      saveDraft(draftId, Object.keys(values).length ? { lessonId, chapterId, href: location.hash, values, layer: at } : null, user.id);
    };
    const draft = user ? getDrafts(user.id)[draftId] : null;
    if (draft?.values) {
      // Nháp bản cũ chỉ ghi `settled`: phần tính đã chốt, tức đang ở lớp 1.
      openLayer(Number(draft.layer ?? (draft.settled ? 1 : 0)) || 0, draft.values);
      fb.innerHTML = '<p class="sv-hint">Đã khôi phục bản nháp chưa nộp.</p>';
    }
    form.addEventListener('input', keepDraft);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (locked) return;
      const reason = at === last ? form.elements.reason.value.trim() : '';
      const answers = (at === last ? item.fields : phases[at]).map((f) => {
        const raw = form.elements[f.id].value.trim();
        return { f, raw, value: f.options ? raw : parseNumericAnswer(raw) };
      });
      const bad = answers.find((x) => x.value === null || x.value === '');
      if (bad) {
        fb.innerHTML = `<p class="form-error">Chưa hợp lệ ở ô “${escapeHtml(bad.f.label)}”. Hãy nhập một số (ví dụ 0,35 hoặc 7/20) hoặc chọn một phương án.</p>`;
        form.querySelector(`[name="${bad.f.id}"]`).focus();
        return;
      }
      const unclear = answers.map((x) => (x.f.options ? '' : inputProblem(x.raw, x.value, x.f))).findIndex(Boolean);
      if (unclear >= 0) {
        const { f, raw, value } = answers[unclear];
        fb.innerHTML = `<p class="form-error">Ô “${escapeHtml(f.label)}”: ${escapeHtml(inputProblem(raw, value, f))} Lần này chưa chấm.</p>`;
        form.elements[f.id].focus();
        return;
      }
      if (at < last) {
        openLayer(at + 1);
        keepDraft();
        fb.innerHTML = '<p class="sv-hint">Đã chốt (chưa chấm). Trả lời phần vừa mở.</p>';
        form.querySelector(`[name="${phases[at][0].id}"]`).focus();
        return;
      }
      const results = gradeConstructed(item, answers.map((x) => x.value));
      const wrong = results.filter((r) => !r.ok);
      locked = true;
      form.querySelectorAll('input,select,textarea,button').forEach((el) => { el.disabled = true; });
      finish({
        ok: wrong.length === 0,
        choiceId: answers.map((x) => `${x.f.id}=${x.raw}`).join(';'),
        detailLabel: `Nhập: ${answers.map((x) => x.raw).join(', ')} · Lý do (chưa chấm): ${reason.slice(0, 200) || 'không ghi'}`,
        reasoning: { status: reason ? 'PENDING_REVIEW' : 'NOT_PROVIDED', text: reason.slice(0, 600) },
        misconceptionId: wrong[0]?.field.misconceptionId || '',
        rubric: rubricOf(results),
        resetInputs: () => {
          submit.disabled = false;
          openLayer(0, {});
        }
      }, (att) => {
      // Chỉ bỏ nháp khi lượt nộp đã lưu được.
      if (att) saveDraft(draftId, null, user.id);
      const rubric = rubricOf(results);
      fb.insertAdjacentHTML('afterbegin', `<dl class="facts mb-2" data-rubric>${Object.entries(DIMENSIONS).filter(([d]) => rubric[d] !== null).map(([d, info]) => `<div><dt>${d} · ${info.label}</dt><dd class="${rubric[d] ? 'ok' : 'bad'}">${rubric[d] ? 'Đạt' : 'Chưa đạt'}</dd></div>`).join('')}</dl><ul class="lens-field-results">${results.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓ Đúng' : '✗ Chưa đúng'}: ${escapeHtml(r.field.label)}</li>`).join('')}</ul>
        <p class="sv-hint" data-reasoning>${reason
          ? 'Lập luận bằng lời: <strong>chưa được đánh giá</strong>. K/C/T ở trên chỉ chấm phần số và phần chọn.'
          : 'Bạn chưa ghi lập luận bằng lời. K/C/T ở trên chỉ chấm phần số và phần chọn.'}</p>
        ${reason && att ? '<label class="lens-radio"><input type="checkbox" data-selfcheck> <span>Tôi đã tự đối chiếu lý do của mình với phần giải thích (tự khai, không tính điểm)</span></label>' : ''}`);
      fb.querySelector('[data-selfcheck]')?.addEventListener('change', (ev) => recordSelfCheck(att.id, ev.target.checked, user.id));
      });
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
      const problem = item.expectPercent || item.acceptedValues ? '' : inputProblem(input.value, parsed, item);
      if (problem) {
        fb.innerHTML = `<p class="form-error">${escapeHtml(problem)} Lần này chưa chấm.</p>`;
        return;
      }
      const tol = item.tolerance ?? 0.01;
      const targets = Array.isArray(item.acceptedValues) ? item.acceptedValues : [item.answer];
      const ok = targets.some((t) => Math.abs(parsed - t) <= tol);
      locked = true;
      input.disabled = true;
      submitBtn.disabled = true;
      finish({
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
      // Trong đề kiểm tra chỉ đánh dấu phương án đã chọn, màu đúng/sai để sau khi nộp.
      btn.classList.add('is-picked');
      btn.setAttribute('aria-pressed', 'true');
      finish({
        ok,
        choiceId: opt.id,
        detailLabel: `Chọn: ${opt.label}`,
        misconceptionId: opt.misconceptionId || '',
        why: opt.why,
        picked: true,
        resetInputs: () => {
          container.querySelectorAll('.choice').forEach((b) => {
            b.disabled = false;
            b.removeAttribute('aria-pressed');
            b.classList.remove('is-right', 'is-wrong', 'is-picked');
          });
        }
      }, () => btn.classList.add(ok ? 'is-right' : 'is-wrong'));
    });
  });
}

/* ---------- Câu chẩn đoán khi sửa lỗi (không tính vào mastery) ---------- */

function drillHtml(code) {
  const { check: [question, ...options], fix } = DRILLS[code];
  const order = optionOrder(`drill-${code}`, options.length);
  return `${fix ? `<div class="s-cols mt-2"><figure class="s-fig">${drawFigure(fix.fig, { current: fix.on || '', all: true })}</figure>
      <ul class="lens-list">${fix.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul></div>` : ''}
    <fieldset class="lens-built-row is-wide mt-2" data-drill><legend><strong>Thử phân biệt trước:</strong> ${escapeHtml(question)}</legend>
      <div class="choices">${order.map((i) => `<button type="button" class="choice" data-di="${i}">${escapeHtml(options[i])}</button>`).join('')}</div>
      <p class="sv-hint" data-drill-fb aria-live="polite"></p></fieldset>`;
}

function bindDrill(box, code) {
  box.querySelectorAll('[data-di]').forEach((b) => b.addEventListener('click', () => {
    const ok = b.dataset.di === '0';
    box.querySelectorAll('[data-di]').forEach((x) => x.classList.remove('is-right', 'is-wrong'));
    b.classList.add(ok ? 'is-right' : 'is-wrong');
    box.querySelector('[data-drill-fb]').textContent = ok
      ? 'Đúng. Giờ hãy làm bài mới để kiểm tra một mình.'
      : 'Chưa đúng. Xem lại bước đang tô bên dưới rồi chọn lại.';
  }));
}

/* ---------- Micro-Lesson Renderer (L → E → N → S) ---------- */

/** Câu nối sang bài kế theo thứ tự registry; bài cuối chỉ có lời tổng kết. */
function bridgeHtml(lesson) {
  const all = Object.values(MICRO_LESSONS_BY_ID);
  const next = all[all.findIndex((l) => l.id === lesson.id) + 1];
  const link = next ? ` <a href="#curriculum/${next.chapterId}/lens/${next.id}/L">Mở bài ${next.code} →</a>` : '';
  return `<p class="lens-callout-box mt-3 mb-0" data-bridge>${escapeHtml(BRIDGE[lesson.code] || '')}${link}</p>`;
}

export function renderMicroLessonWorkspace(container, { lesson, plan, db, user, initialStep = 'L', task = {}, onProgressChange }) {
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
        <p class="sv-hint m-0"><strong>Mục tiêu:</strong> ${escapeHtml(lesson.objectiveText)}</p>
        <div class="ws-bar"><div class="flex wrap gap-2" data-tools></div><details class="ws-more"><summary>Thêm</summary><div class="flex wrap gap-2" data-layout-tools></div></details></div>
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

      <aside class="ws-drawer" data-drawer aria-label="Công cụ của bài" hidden></aside>
      <div id="deep-stage-host"></div>
    </div>`;

  const host = container.querySelector('#deep-stage-host');
  mountLayoutTools(container.querySelector('[data-layout-tools]'));
  // Màn rộng không có nút “Thêm” nên phải luôn mở; đổi cỡ thì cập nhật theo.
  const more = container.querySelector('.ws-more');
  const wideScreen = window.matchMedia?.('(min-width: 901px)');
  more.open = wideScreen?.matches ?? true;
  wideScreen?.addEventListener('change', (e) => { more.open = e.matches; });
  let pairTabs = null;
  let examples = [];
  const visible = (selector) => [...host.querySelectorAll(selector)].filter((el) => el.offsetParent !== null);
  let lab = null;
  /** Hai thí nghiệm ở bước E: Mentor đọc cái người học vừa dùng. */
  let mainLab = null;
  let lastLab = 'main';
  const experiment = () => {
    if (step !== 'E') return null;
    const wide = host.querySelector('#deep-e-widget')?.closest('details')?.open ? lab?.getSnapshot?.() : null;
    return (lastLab === 'widget' && wide) || mainLab?.getSnapshot() || wide || null;
  };
  const mentorContext = () => ({
    userId: user?.id, lessonId: lesson.id, step,
    experiment: experiment(),
    reading: step === 'N' ? examples[pairTabs?.index]?.snapshot() || null : null,
    task: step === 'S' ? { label: host.querySelector('[data-s-tab][aria-selected="true"]')?.textContent.trim() || '', prompt: visible('.exercise-q')[0]?.textContent.trim() || '' } : null
  });
  const promptText = () => (step === 'S' ? visible('.exercise-q')[0]?.textContent.trim() || '' : experiment()?.text || '');
  const tools = mountTools(container.querySelector('[data-tools]'), container.querySelector('[data-drawer]'), () => ({
    lesson, step, user, mentorContext,
    prompt: promptText,
    facts: () => [...new Set(promptText().match(/\d+(?:[.,]\d+)?%?/g) || [])],
    targets: () => (step === 'S' ? visible(':is([data-vbuilt], [data-vnum-form], [data-ad-form]) input[inputmode="decimal"]:not([readonly]):not(:disabled)') : []).map((el) => ({
      label: el.labels?.[0]?.textContent.trim() || 'Ô đáp số',
      set: (text) => { el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); }
    })),
    openTheory: () => { tools.close({ focus: false }); go('N'); pairTabs.select(4); },
    openRepair: (target) => { tools.close({ focus: false }); goRepair(target); },
    point: (region) => mainLab?.point?.(region),
    openReview: () => {
      const from = step;
      tools.close({ focus: false });
      go('N');
      host.insertAdjacentHTML('afterbegin', `<button type="button" class="btn btn-secondary btn-sm mb-2" data-back>← Quay lại bước ${from}</button>`);
      host.querySelector('[data-back]').addEventListener('click', () => go(from));
    },
    // Bài có bộ mẫu không có thẻ “Luyện từng câu”: S2 là bộ chọn đề dữ liệu mới.
    openPractice: () => { wanted = { tab: isAuthored(lesson.id) ? 2 : 'luyen' }; tools.close({ focus: false }); go('S'); },
    /** Xin gợi ý khi đang tự làm: lượt này được ghi là có hỗ trợ. */
    assist: () => {
      adaptive?.peek();
      if (user && openQuestion) recordItemExposure(openQuestion.id, openQuestion.variantId || 'v1', 'viewed-theory', user.id);
    }
  }));

  // Một bộ listener cho cả trang bài: đổi gì trong bài thì ngăn Mentor đối chiếu lại sau khi giao diện vẽ xong.
  ['focusin', 'click', 'input', 'change'].forEach((type) => host.addEventListener(type, ({ target }) => {
    if (target.closest('#deep-e-anchor')) lastLab = 'main';
    else if (target.closest('details')?.querySelector('#deep-e-widget')) lastLab = 'widget';
    setTimeout(tools.sync, 0);
  }));

  /** Mở đúng cặp ví dụ và bước cần sửa. */
  let wantedRepair = null;
  /** Nhiệm vụ đã rời đi để ôn N; “Làm bài mới” quay về đúng nhiệm vụ đó. */
  let backTo = null;

  function focusPair({ example, step: at }) {
    pairTabs.select(example);
    examples[example].go(at);
    host.querySelector(`[data-n-panel="${example}"] [data-go="${at}"]`)?.focus({ preventScroll: true });
  }

  /** Mở N đúng chỗ của loại lỗi vừa bấm, không phải luôn lỗi đầu tiên. */
  function goRepair(target) {
    wantedRepair = target;
    go('N');
  }

  let openQuestion = null;
  /** Việc được chỉ rõ ở bước S: { review: mã lượt ôn } hoặc { tab: 1..3 hoặc 'luyen' }. Ý định ôn thắng mọi trạng thái cũ. */
  let wanted = task;

  /** Mọi nút “Làm bài mới” đi qua đây: bài mới đang chờ của nhiệm vụ vừa rời, hoặc lượt ôn hiện tại với đề chưa làm. */
  function goReview() {
    wanted = backTo || { review: reviewIdFor(lesson.id, getStudentProgress(user?.id).lens) };
    backTo = null;
    go('S');
  }

  const showTask = (suffix) => {
    if (location.hash.startsWith('#curriculum/')) history.replaceState(null, '', `#curriculum/${lesson.chapterId}/lens/${lesson.id}/S${suffix}`);
  };

  /** Đang làm dở bài S2/S3 mà sang N hoặc E xem lời giải: ghi nhận đã tiếp xúc, lần sau nhận đề mới. */
  function markPeeked(nextStep) {
    if (step === 'S' && ['N', 'E'].includes(nextStep)) adaptive?.peek();
    if (!user || !openQuestion || step !== 'S' || !['N', 'E'].includes(nextStep)) return;
    // Nộp rồi thì nút nộp bị khóa; câu đã chốt cũng bị khóa nên không dựa vào từng ô.
    const draft = [...host.querySelectorAll('#deep-s-transfer :is(input, select, textarea)')]
      .some((el) => (el.type === 'radio' ? el.checked : el.value.trim()));
    if (draft && !host.querySelector('#deep-s-transfer [type="submit"]')?.disabled) recordItemExposure(openQuestion.id, openQuestion.variantId || 'v1', 'viewed-theory', user.id);
  }

  /** Lõi luyện từng câu của bài và khung đang mở (nếu có). */
  const kit = engineFor(lesson, user);
  const authored = isAuthored(lesson.id);
  let adaptive = null;

  function go(nextStep) {
    markPeeked(nextStep);
    openQuestion = null;
    adaptive = null;
    if (nextStep === 'N') kit.engine.theorySeen();
    step = nextStep;
    tools.close({ focus: false });
    // Bước đang xem nằm trên URL để tải lại và chia sẻ đúng chỗ (không tạo thêm mục lịch sử).
    if (location.hash.startsWith('#curriculum/')) history.replaceState(null, '', `#curriculum/${lesson.chapterId}/lens/${lesson.id}/${step}`);
    if (user) {
      /* Bộ nhớ đầy không được chặn việc chuyển bước. */
      try {
        recordLensVisit(lesson.id, step, user.id);
        setLastMicroLesson(lesson.chapterId, lesson.id, step, user.id);
      } catch (e) { console.warn('Không lưu được vị trí học:', e); }
    }
    container.querySelectorAll('[data-step]').forEach((b) => {
      const on = b.dataset.step === step;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    drawStep();
    addGlossary();
  }

  function markStepEvidence(stepKey, payload) {
    if (!user) return;
    /* Bộ nhớ đầy: khối đang thao tác tự báo "chưa lưu"; không đánh dấu bước là đã có minh chứng. */
    try { recordLensStep(lesson.id, stepKey, { ...payload, status: 'evidence_submitted' }, user.id); } catch { return; }
    container.querySelector(`[data-step="${stepKey}"]`)?.classList.add('is-done');
    if (onProgressChange) onProgressChange();
  }

  /** Sau bài S sai: mỗi loại lỗi có một nút tới đúng ví dụ và bước. */
  function offerRepair(rubric, box = host.querySelector('#deep-s-loop')) {
    box.querySelector('[data-repair-list]')?.remove();
    const failed = failedDimensions(rubric);
    if (!failed.length) return;
    box.insertAdjacentHTML('beforeend', `<div class="flex wrap gap-2 mt-2" data-repair-list>${failed.map((d) => {
      const t = repairTarget(lesson.code, d);
      return `<button type="button" class="btn btn-primary btn-sm" data-fix="${d}">Sửa lỗi ${d}: ${pairName(t.example)}, bước ${t.step + 1}</button>`;
    }).join('')}</div>`);
    box.querySelectorAll('[data-fix]').forEach((b) => b.addEventListener('click', () => goRepair(repairTarget(lesson.code, b.dataset.fix))));
  }

  /** Lỗi còn mở đọc từ lượt làm đã lưu, nên vẫn đúng khi tải lại hoặc đi từ Error DNA. */
  function showRepair() {
    // Đi từ trang Error DNA: đúng loại lỗi đã bấm, dùng một lần.
    const asked = sessionStorage.getItem(`statlens_repair:${lesson.id}`);
    sessionStorage.removeItem(`statlens_repair:${lesson.id}`);
    const target = wantedRepair || (DIMENSIONS[asked] ? repairTarget(lesson.code, asked)
      : user && pendingRepair(lesson.code, lesson.id, getStudentProgress(user.id).lens?.attempts));
    wantedRepair = null;
    if (!target) return;
    const slot = host.querySelectorAll('[data-ex]')[target.example];
    slot.insertAdjacentHTML('beforebegin', `<div class="lens-callout-box mb-2" data-repair-note role="status">
      <strong>Đang sửa lỗi ${target.dim} · ${DIMENSIONS[target.dim].label}.</strong> ${DIMENSIONS[target.dim].advice}
      Xem bước ${target.step + 1} và hình bên cạnh, nói lại bằng lời, rồi làm bài mới.
      ${drillHtml(lesson.code)}
      <button type="button" class="btn btn-primary btn-sm mt-2" data-review>Làm bài mới ở bước S →</button>
      </div>`);
    bindDrill(host.querySelector('[data-repair-note]'), lesson.code);
    focusPair(target);
    host.querySelector('[data-repair-note]').scrollIntoView({ block: 'nearest' });
  }

  /* Ký hiệu lần đầu ở L, N, S được giải nghĩa ngay trên trang; bước E có danh mục riêng trong phòng thí nghiệm. */
  function addGlossary() {
    if (step === 'E') return;
    const source = { L: HOOKS[lesson.code], N: N_SPECS[lesson.code], S: lesson.solve }[step];
    const html = glossaryHtml(`${JSON.stringify(source) || ''} ${host.textContent || ''}`);
    if (html) host.querySelector('.lens-nav-foot')?.insertAdjacentHTML?.('beforebegin', html);
  }

  function drawStep() {
    if (step === 'L') {
      const hook = HOOKS[lesson.code];
      const needsBase = Boolean(returnTarget(lesson.id, precheckFor(lesson.id)));
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[0].full}</p>
          <div id="deep-hook"></div>
          <details class="worked-box mt-3" data-base${needsBase ? ' open' : ''}><summary><strong>${lesson.code === '1.1' ? 'Ôn nhanh cách đọc tỷ lệ' : 'Kiến thức nền (mở khi cần)'}</strong></summary>
            ${lesson.code === '1.1' ? '<p class="mt-2">“10% của một nhóm” nghĩa là cứ 100 đơn trong chính nhóm đó có 10 đơn. Trước khi đọc một tỷ lệ, hỏi: tính trong nhóm nào?</p>' : ''}
            <div id="deep-precheck"></div>
            <div id="deep-ladders"></div>
            ${conceptHtml(lesson.id)}
          </details>
          <div class="lens-nav-foot">
            <span></span>
            <button type="button" class="btn btn-primary" data-next="E">${escapeHtml(hook?.go || 'Khám phá bằng chứng')} →</button>
          </div>
        </div>`;
      mountHook(host.querySelector('#deep-hook'), lesson, { user, onPredict: (record) => markStepEvidence('L', record) });
      mountPrecheck(host.querySelector('#deep-precheck'), lesson.id, user ? getStudentProgress(user.id).foundation : {});
      // Bài 1.3 dùng nhánh đổi vai trong hooks.js thay cho câu trực nhật cũ.
      // 1.1 cũng bỏ thang một câu trùng với tình huống (04H).
      if (!['1.1', '1.3'].includes(lesson.code)) mountLessonLadders(host.querySelector('#deep-ladders'), lesson.id, 'L');
    } else if (step === 'E') {
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[1].full}</p>
          <div id="deep-e-cards"></div>
          <div id="deep-e-body">
          <div id="deep-e-lab"></div>
          <div id="deep-e-ladders"></div>
          <details class="worked-box mt-3"><summary><strong>Thí nghiệm trên case mở đầu</strong></summary><div id="deep-e-anchor"></div></details>
          <details class="worked-box mt-3"><summary><strong>Thí nghiệm mở rộng của bài (dữ liệu khác)</strong></summary><div id="deep-e-widget"></div>${lesson.explore.checkIntro
    ? `<p class="mt-3">${escapeHtml(lesson.explore.checkIntro)}</p><div id="deep-e-check" class="mt-3"></div></details>` : '</details>\n          <div id="deep-e-check" class="mt-3"></div>'}
          </div>
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="L">← Quay lại L</button>
            <button type="button" class="btn btn-primary" data-next="N">Sang bước N: Bài giảng toán học →</button>
          </div>
        </div>`;
      mountLab(host.querySelector('#deep-e-lab'), lesson, { user, onObservation: (record) => markStepEvidence('E', record) });
      if (lesson.code === '1.1') {
        /* 04J: ba câu ngắn là tùy chọn, không còn là cửa chặn thí nghiệm. */
        const cards = host.querySelector('#deep-e-cards');
        cards.innerHTML = '<details class="worked-box mt-3"><summary><strong>Ba câu ngắn về đồng khả năng (tùy chọn)</strong></summary><div></div></details>';
        host.querySelector('#deep-e-body').prepend(host.querySelector('#deep-e-lab'));
        host.querySelector('#deep-e-lab').after(cards);
        mountOrderCards(cards.querySelector('details > div'), { user, onAnswer: (record) => markStepEvidence('E', record) });
      } else mountLessonLadders(host.querySelector('#deep-e-ladders'), lesson.id, 'E');
      const quiz = ALL_QUIZ[lesson.code];
      const anchorOptions = { onObservation: (record) => markStepEvidence('E', record) };
      lastLab = 'main';
      mainLab = quiz ? mountQuizLab(host.querySelector('#deep-e-anchor'), lesson, quiz, anchorOptions) : null;
      if (!quiz) mountAnchorLab(host.querySelector('#deep-e-anchor'), lesson, anchorOptions);
      lab = mountVisualStage(host.querySelector('#deep-e-widget'), lesson, {
        user,
        savedParams: (user ? getStudentProgress(user.id).lens?.lessons?.[lesson.id]?.steps?.E?.params : null),
        onObservation: ({ params, observation, checks }) => markStepEvidence('E', { params, observation, checks })
      });
      renderV4Question(host.querySelector('#deep-e-check'), {
        item: { ...lesson.explore.check, objectiveId: lesson.objectiveId },
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        user,
        allowHints: false,
        onAnswered: () => markStepEvidence('E', { checkSubmitted: true })
      });
      if (PA2[lesson.code]?.tidy && lesson.code !== '1.1') {
        /* E mặc định chỉ một câu tự kiểm (trong phòng thí nghiệm); câu luyện thêm thu gọn, không bị bỏ. */
        const more = host.ownerDocument.createElement('details');
        more.className = 'worked-box mt-3';
        more.dataset.eMore = '';
        more.innerHTML = '<summary><strong>Câu hỏi luyện thêm (tùy chọn)</strong></summary>';
        const body = host.querySelector('#deep-e-body');
        more.append(host.querySelector('#deep-e-ladders'), ...[...body.children].filter((el) => el.id === 'deep-e-check'));
        body.append(more);
      }
    } else if (step === 'N') {
      const n = lesson.navigate;
      const eSpec = E_SPECS[lesson.code];
      let eCompareNote = 'Phần N dùng bộ dữ kiện gốc xuyên suốt từ bước L và E.';
      if (eSpec) {
        try {
          const wl = JSON.parse(localStorage.getItem(`statlens_wl:${user?.id || 'guest'}:${lesson.id}`) || 'null');
          const b = eBaseParams(eSpec);
          const diffs = wl?.params ? eSpec.controls.filter((c) => Math.abs((wl.params[c.k] ?? b[c.k]) - b[c.k]) > 1e-9) : [];
          if (diffs.length) {
            eCompareNote = `Phần N đang dùng dữ kiện gốc của bài để dựng công thức chuẩn (ở bước E bạn vừa thử kịch bản đổi ${diffs.map((c) => `${c.label} = ${wl.params[c.k]}${c.unit || ''}`).join(', ')}).`;
          }
        } catch { /* bỏ qua nếu trình duyệt chặn localStorage */ }
      }
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[2].full}</p>
          <div class="lens-callout-box mb-3" data-n-bridge>
            <p class="mb-1"><strong>Trực giác nhanh:</strong> ${escapeHtml(n.intuition)}</p>
            <p class="sv-hint mb-2" data-n-origin>${escapeHtml(eCompareNote)}</p>
            <div class="flex wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" data-n-jump="build">Thử tự dựng công thức →</button>
              <button type="button" class="btn btn-secondary btn-sm" data-n-jump="recall">Đi thẳng mức Nhớ lại (số mới) →</button>
            </div>
          </div>
          <div class="n-tabs" role="tablist" aria-label="Các cặp ví dụ và phần đào sâu">
            ${['Cùng hiểu tình huống', 'Xem cách giải', 'Thử trường hợp khác', 'Làm cùng hướng dẫn', 'Vì sao công thức đúng?'].map((label) => `<button type="button" role="tab" class="sc-chip" data-n-tab>${label}</button>`).join('')}
            <button type="button" class="btn btn-soft btn-sm" data-n-all aria-pressed="false">Xem đầy đủ lý thuyết</button>
          </div>
          <div class="lens-prose">
            <div data-n-panel="0"><div data-ex></div><div data-mech></div></div>
            <div data-n-panel="1"><div data-ex></div></div>
            <div data-n-panel="2"><div data-ex></div></div>
            <div data-n-panel="3"><div data-builder></div><div data-ex></div></div>
            <div data-n-panel="4">
            <p class="lens-callout-box"><strong>Trực giác:</strong> ${escapeHtml(n.intuition)}</p>
            ${n.whyItMatters ? `<p><strong>Dùng để:</strong> ${escapeHtml(OUTCOMES[lesson.code][2].replace(/\.$/, ''))}. ${escapeHtml(n.whyItMatters)}</p>` : ''}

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

            <div id="deep-n-formula"></div>
            ${n.decisionTable ? `<div class="table-wrap mb-3"><table class="data-table" data-decision>
              <caption>${escapeHtml(n.decisionTable.caption)}</caption>
              <thead><tr>${n.decisionTable.head.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead>
              <tbody>${n.decisionTable.rows.map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table></div><p class="sv-hint">${escapeHtml(n.decisionTable.note)}</p>` : ''}

            <h4>Điều kiện áp dụng &amp; Phản ví dụ cần tránh</h4>
            <ul class="lens-list">${(n.assumptions || []).map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
            <p class="lens-decision-q"><strong>Phản ví dụ / Lỗi hay gặp:</strong> ${escapeHtml(n.counterexample)}</p>

            <details class="worked-box mt-3" data-proof>
              <summary><strong>Vì sao công thức đúng?</strong></summary>
              <p class="mt-2 mb-0">${escapeHtml(DEEP[lesson.code][0])}</p>
            </details>

            <div class="lens-app-box mt-3" data-application>
              <strong>Kết nối thực tế &amp; ngành AI (Bài ${escapeHtml(lesson.code)}):</strong>
              <p class="mb-1 mt-1">${escapeHtml(DEEP[lesson.code][1])}</p>
              <p class="sv-hint mb-0"><strong>Giới hạn cần nhớ:</strong> ${escapeHtml(DEEP[lesson.code][2])}</p>
            </div>

            <div class="lens-callout-box mt-3">
              <strong>Mỏ neo ghi nhớ (Memory Anchor):</strong> ${escapeHtml(n.memoryAnchor || n.intuition)}
            </div>

            <details class="worked-box mt-3">
              <summary><strong>Dạy lại bằng lời (Teach-back 2–3 câu · Tự kiểm tra D0)</strong></summary>
              <p class="sv-hint mt-2 mb-2">${escapeHtml(n.teachBackPrompt || 'Hãy tự giải thích khái niệm bài này cho một bạn chưa học môn XSTK (chỉ tự đối chiếu rubric, không tự tính là bằng chứng máy chấm):')}</p>
              <textarea class="form-control" rows="2" placeholder="Viết 2–3 câu giải thích bằng lời của bạn trước khi xem tiêu chí đối chiếu..."></textarea>
              <p class="sv-hint mt-2 mb-0"><strong>Tiêu chí tự đối chiếu:</strong> (1) Nêu đúng câu hỏi thực tế cần giải quyết; (2) Giải thích ý nghĩa công thức/mẫu số bằng lời; (3) Nêu ít nhất 1 điều kiện hoặc giới hạn áp dụng.</p>
            </details>
            <details class="worked-box mt-3"><summary><strong>Ví dụ mở rộng: một tình huống khác</strong></summary><div data-ex-extra></div></details>
            ${outcomesHtml(lesson)}
            </div>
          </div>

          ${lesson.code === '1.1' ? '<div data-paths></div>' : ''}
          <div data-depth></div>

          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="E">← Quay lại E</button>
            <button type="button" class="btn btn-primary" data-next="S">Sang bước S: Giải &amp; Chuyển giao →</button>
          </div>
        </div>`;
      renderKatexIn(host);
      mountDepth(host.querySelector('[data-depth]'), lesson, user);
      if (lesson.code === '1.1') mountPaths(host.querySelector('[data-paths]'));
      mountFormula(host.querySelector('#deep-n-formula'), lesson.id, {
        onSubmit: ({ correct }) => markStepEvidence('N', { formulaStepCorrect: correct })
      });
      const tabKey = `statlens_n_tab:${lesson.id}`;
      pairTabs = createTabs([...host.querySelectorAll('[data-n-tab]')], [...host.querySelectorAll('[data-n-panel]')], {
        initial: Number(sessionStorage.getItem(tabKey) || 0),
        onSelect: (i) => { try { sessionStorage.setItem(tabKey, String(i)); } catch { /* chỉ mất vị trí tab */ } }
      });
      host.querySelector('[data-n-all]').addEventListener('click', (e) => {
        const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
        e.currentTarget.setAttribute('aria-pressed', String(on));
        pairTabs.showAll(on);
      });
      mountMechanism(host.querySelector('[data-mech]'), lesson);
      mountBuilder(host.querySelector('[data-builder]'), lesson, { user });
      host.querySelectorAll('[data-n-jump]').forEach((btn) => btn.addEventListener('click', () => {
        pairTabs.select(3);
        const mode = btn.dataset.nJump === 'recall' ? 'recall' : 'build';
        const targetBtn = host.querySelector(`[data-builder] [data-fading="${mode}"]`);
        if (targetBtn) { targetBtn.click(); targetBtn.focus({ preventScroll: false }); }
      }));
      const controllers = mountNExamples([...host.querySelectorAll('[data-ex]')], lesson, {
        onShow: (i) => pairTabs.select(i),
        renderGuided: (slot, onResult) => {
          const box = document.createElement('div');
          slot.appendChild(box);
          renderV4Question(box, {
            item: { ...n.guidedCheck, objectiveId: lesson.objectiveId },
            chapterId: lesson.chapterId,
            lessonId: lesson.id,
            user,
            allowHints: true,
            onAnswered: ({ ok }) => {
              markStepEvidence('N', { guidedSubmitted: true });
              onResult(ok);
            }
          });
        }
      });
      examples = controllers;
      mountExample(host.querySelector('[data-ex-extra]'), extraExample(lesson));
      showRepair();
    } else if (step === 'S') {
      // Bài đã nộp không còn là bài mới: mở sẵn biến thể chưa xem.
      const seen = (q) => Boolean(user && q && getItemExposure(q.id, q.variantId || 'v1', user.id));
      const { review: reviewId, tab, fresh } = wanted;
      wanted = {};
      /** Bài có bộ mẫu riêng luyện từng câu ngay ở S1–S3; bài khác giữ đề cũ và có thêm thẻ “Luyện từng câu”. */
      const tasks = [
        { slot: 'S1', route: '/1', label: authored ? 'S1 · Câu cơ bản' : 'S1 · Giải case mở đầu' },
        { slot: 'S2', route: '/2', label: 'S2 · Dữ liệu mới' },
        { slot: 'S3', route: '/3', label: 'S3 · Vận dụng xa' },
        ...(reviewId ? [{ slot: 'review', route: `/on/${reviewId}`, label: 'Lượt ôn · Đề chọn cho bạn' }] : []),
        ...(authored ? [] : [{ slot: 'any', route: '/luyen', label: 'Luyện từng câu' }])
      ];
      if (PA2[lesson.code]) ['Luyện cơ bản', 'Thử với dữ liệu mới', 'Áp dụng vào thực tế'].forEach((label, i) => { tasks[i].label = label; });
      const slotAt = (slot) => tasks.findIndex((t) => t.slot === slot);
      const oldItems = [lesson.solve.caseQuestion, ...reviewPool(lesson).slice(0, 2).map((t) => t.item)];
      const drafts = user ? Object.entries(getDrafts(user.id)).filter(([, d]) => d?.lessonId === lesson.id) : [];
      /** Bản nháp viết trước khi có bộ mẫu vẫn mở đúng đề cũ cho tới khi nộp. */
      const hasOldDraft = (i) => drafts.some(([id, d]) => d.href?.endsWith(`/S${tasks[i].route}`) || (oldItems[i] && id === `${oldItems[i].id}::${oldItems[i].variantId || 'v1'}`));
      const oneByOne = tasks.map((t, i) => t.slot === 'any' || (authored && !hasOldDraft(i)));
      const startAt = reviewId ? 3 : tab === 'luyen' ? Math.max(0, slotAt('any')) : tab >= 1 && tab <= 3 ? tab - 1
        : authored ? Math.max(0, slotAt(kit.lastSlot()))
          : seen(lesson.solve.transferQuestion) && lesson.solve.freshVariant && !seen(lesson.solve.freshVariant) ? 2 : 0;
      host.innerHTML = `
        <div class="lens-panel">
          <p class="lens-kicker">${STEPS[3].full}</p>
          <div class="n-tabs" role="tablist" aria-label="Các nhiệm vụ vận dụng">
            ${tasks.map(({ label }) => `<button type="button" role="tab" class="sc-chip" data-s-tab>${label}</button>`).join('')}
          </div>
          <div data-s-panel="0">
            <div class="s-cols"><div id="deep-s-case"></div><figure class="s-fig" data-s-fig></figure></div>
          </div>
          <div data-s-panel="1">
            <p class="lens-callout-box mb-2" data-review-note role="status" hidden></p>
            <p class="sv-hint">Bài độc lập: không gợi ý trước khi nộp. Được dùng Tính nhanh cho phép tính; bạn tự chọn công thức. Phần tình huống áp dụng và truy hồi mở sau khi nộp.</p>
            <div class="s-cols"><div id="deep-s-transfer"></div><figure class="s-fig" data-s-tfig></figure></div>
          </div>
          <div data-s-panel="2">
            <p class="sv-hint">Chốt từng câu. Đúng hay sai đều có lời giải từng bước; sai thì có ví dụ khác để luyện lại. Được dùng Tính nhanh.${authored ? '' : ' Bài này dùng các đề đã kiểm sẵn của giáo trình, chưa có bộ mẫu soạn riêng.'}</p>
            <div data-adaptive></div>
          </div>
          ${PA2[lesson.code] ? '<details class="worked-box mt-3" data-challenge><summary><strong>Luyện nâng cao (sau phần cơ bản)</strong></summary><div data-challenge-lab></div></details>' : ''}
          ${lesson.code === '1.1' ? '<details class="worked-box mt-3" data-build-box><summary><strong>Gợi ý: khung bốn nhóm điền sẵn tên</strong> (làm ở đây tính là có hỗ trợ)</summary><div data-build></div></details>' : ''}
          <details class="worked-box mt-3" data-after data-apply><summary><strong>Tình huống áp dụng</strong></summary>${applyHtml(lesson.id)}</details>
          <div id="deep-s-loop" class="lens-callout-box mt-3" hidden>
            <strong>Lịch ôn sau 1, 3, 7, 14 và 30 ngày:</strong>
            <p class="sv-hint mt-1 mb-2" id="deep-s-loop-msg"></p>
            <div class="flex wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" data-next="N">Ôn lại phần N này</button>
              <button type="button" class="btn btn-primary btn-sm" data-review>Làm bài mới khác</button>
              <a class="btn btn-soft btn-sm" href="#errordna">Để hôm khác (Xem lịch ôn)</a>
            </div>
          </div>
          <div class="mt-3" data-self-solve></div>
          <details class="worked-box mt-3" data-role="R" data-after>
            <summary><strong>Truy hồi sau khi học: dựng lại sơ đồ với dữ kiện mới</strong></summary>
            <div id="deep-s-recall" class="mt-2"></div>
          </details>
          ${bridgeHtml(lesson)}
          <div class="lens-nav-foot">
            <button type="button" class="btn btn-secondary" data-next="N">← Quay lại N</button>
            <a class="btn btn-primary" href="#curriculum/${lesson.chapterId}/exam">Sang chế độ Ôn thi &amp; Kiểm tra chương →</a>
          </div>
        </div>`;
      if (lesson.code === '1.1') mountBuildGroups(host.querySelector('[data-build]'), { user, assisted: true });
      if (PA2[lesson.code]) {
        mountLab(host.querySelector('[data-challenge-lab]'), lesson, { user, part: 'goal' });
        /* Thử thách làm dở ở phiên cũ: mở sẵn, không tự chấm. */
        try {
          const old = JSON.parse(localStorage.getItem(`statlens_wl:${user?.id || 'guest'}:${lesson.id}`) || 'null');
          if (old?.mode === 'goal' || old?.goalDraft) host.querySelector('[data-challenge]').open = true;
        } catch { /* bỏ qua bản lưu hỏng */ }
      }
      mountSelfSolve(host.querySelector('[data-self-solve]'), lesson, {
        user,
        onAttempt: (att) => {
          if (att?.isTransfer) markStepEvidence('S', { transferSubmitted: true, transferCorrect: att.isCorrect });
        }
      });

      if (!oneByOne[0]) renderV4Question(host.querySelector('#deep-s-case'), {
        item: { ...lesson.solve.caseQuestion, objectiveId: lesson.objectiveId },
        chapterId: lesson.chapterId,
        lessonId: lesson.id,
        user,
        allowHints: true,
        onAnswered: ({ rubric }) => offerRepair(rubric, host.querySelector('[data-s-panel="0"]'))
      });

      /** Đề của lượt ôn được gán một lần rồi giữ nguyên khi tải lại, Back/Forward hoặc mở hai thẻ. */
      const reviewTask = () => {
        const id = reviewAttemptId(lesson.id, reviewId);
        const pool = reviewPool(lesson);
        const find = (r) => pool.find((t) => t.item.id === r.id && t.item.variantId === r.variantId);
        const kept = assignReview(id, () => {
          const { item, exhausted } = pickReview(lesson, reviewId, seen);
          return { id: item.id, variantId: item.variantId, exhausted };
        }, user?.id);
        const submitted = getStudentProgress(user?.id).lens?.attempts?.some((a) => a.id === id);
        const chosen = find(kept) || pickReview(lesson, reviewId, seen);
        return { ...chosen, exhausted: kept.exhausted, attemptId: submitted ? '' : id, submitted };
      };

      /** Phần nêu tên phương pháp và kết luận của bài chỉ hiện khi không còn đề độc lập đang làm dở. */
      const showAfter = (on) => host.querySelectorAll('[data-after]').forEach((el) => { el.hidden = !on || ('apply' in el.dataset && sTabs.index === 0 && !oneByOne[0]); });

      const mountTransfer = (i) => {
        const chosen = i === 3 ? reviewTask() : reviewPool(lesson)[i - 1];
        const q = chosen.item;
        openQuestion = q;
        const note = host.querySelector('[data-review-note]');
        note.hidden = i !== 3;
        note.textContent = chosen.submitted ? 'Lượt ôn này đã nộp. Làm lại đề này chỉ là luyện tập; bấm “Làm bài mới khác” để có đề mới.'
          : chosen.exhausted ? 'Bạn đã xem hết đề mới của bài này. Đây là đề làm lại để luyện tập, không tính là bài mới và không đẩy lịch ôn.'
            : `Lượt ôn mục tiêu “${lesson.objectiveText}” Đề này bạn chưa làm.`;
        host.querySelector('#deep-s-loop').hidden = !chosen.submitted && !chosen.exhausted;
        host.querySelector('[data-s-tfig]').innerHTML = `${chosen.figure()}
          <figcaption class="sv-hint">Dữ kiện của đề đang làm; ô “?” là phần bạn tự tìm.</figcaption>`;
        renderV4Question(host.querySelector('#deep-s-transfer'), {
          item: { ...q, objectiveId: lesson.objectiveId },
          chapterId: lesson.chapterId,
          lessonId: lesson.id,
          user,
          allowHints: false,
          attemptId: chosen.attemptId,
          onAnswered: ({ ok, att, rubric }) => {
            showAfter(true);
            offerRepair(rubric);
            markStepEvidence('S', { transferSubmitted: true, transferCorrect: ok });
            const loopEl = host.querySelector('#deep-s-loop');
            const msgEl = host.querySelector('#deep-s-loop-msg');
            if (loopEl && msgEl) {
              loopEl.hidden = false;
              msgEl.textContent = ok && att?.wasIndependent
                ? 'Bạn đã tự giải đúng độc lập bài mới! Mục tiêu này đã được xếp vào lịch ôn sau 1, 3, 7, 14 và 30 ngày.'
                : (ok
                  ? 'Bạn đã giải đúng (có hỗ trợ / luyện lại). Hãy thử một biến thể mới chưa thấy để xác nhận làm độc lập.'
                  : 'Chưa đúng — hãy xem lại đúng phần N để sửa cơ chế sai rồi thử biến thể mới.');
            }
          }
        });
      };
      // S2 và S3 dùng chung một khung nên chỉ nhiệm vụ đang mở tồn tại trong DOM.
      const [casePanel, taskPanel, adaptivePanel] = host.querySelectorAll('[data-s-panel]');
      const sButtons = [...host.querySelectorAll('[data-s-tab]')];
      const sTabs = createTabs(sButtons, tasks.map(() => adaptivePanel));
      const mountOneByOne = (i, takeNew) => {
        const { slot } = tasks[i];
        if (takeNew) kit.engine.next(slot, kit.engine.view(slot).cur?.id);
        // Khung mới cho mỗi nhiệm vụ: listener cũ đi theo phần tử cũ.
        const box = document.createElement('div');
        adaptivePanel.querySelector('[data-adaptive]').replaceChildren(box);
        adaptive = mountAdaptive(box, {
          lesson, user, kit, slot, rid: slot === 'review' ? reviewId : '',
          goSlot: (to) => openTask(slotAt(to)),
          goRepair: (target) => { backTo = slot === 'review' ? null : { tab: slot === 'any' ? 'luyen' : i + 1, fresh: true }; goRepair(target); },
          onDone: ({ ok }) => markStepEvidence('S', { transferSubmitted: true, transferCorrect: ok }),
          onRender: ({ cur }) => showAfter(!cur || ['wrong', 'done'].includes(cur.status))
        });
      };
      const openTask = (i, takeNew = false) => {
        sTabs.select(i);
        // Panel dùng chung: hiện lại sau khi vòng lặp ẩn của createTabs đã chạy.
        adaptivePanel.hidden = !oneByOne[i];
        casePanel.hidden = oneByOne[i] || i !== 0;
        taskPanel.hidden = oneByOne[i] || i === 0;
        showTask(tasks[i].route);
        host.querySelector('#deep-s-loop').hidden = true;
        adaptive = null;
        openQuestion = null;
        if (oneByOne[i]) { mountOneByOne(i, takeNew); return; }
        showAfter(i === 0);
        if (i === 0) return;
        mountTransfer(i);
      };
      sButtons.forEach((b, i) => {
        b.addEventListener('click', () => openTask(i));
        b.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) openTask(sTabs.index); });
      });
      host.querySelector('[data-s-fig]').innerHTML = `${drawFigure(runCase(lesson.anchor).fig, { steps: caseSteps(lesson.anchor) })}
        <figcaption class="sv-hint">Dữ kiện của case mở đầu; kết quả để trống cho bạn tự giải.</figcaption>`;
      mountRecall(host.querySelector('#deep-s-recall'), lesson.id, {
        // Lưu lần truy hồi nhưng không đổi trạng thái bước S: mở sơ đồ không phải là thành thạo.
        onObservation: ({ observation, checks }) => {
          if (!user) return;
          const status = getStudentProgress(user.id).lens?.lessons?.[lesson.id]?.steps?.S?.status || 'attempted';
          recordLensStep(lesson.id, 'S', { recall: { observation, checks, at: new Date().toISOString() }, status }, user.id);
        }
      });
      openTask(startAt, Boolean(fresh));
    }

    host.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => go(b.dataset.next)));
    host.querySelectorAll('[data-review]').forEach((b) => b.addEventListener('click', goReview));
  }

  container.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(b.dataset.step)));
  go(step);
}
