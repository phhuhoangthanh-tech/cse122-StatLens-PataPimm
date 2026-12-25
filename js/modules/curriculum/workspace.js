/**
 * Công cụ học cùng bài (một drawer tại một thời điểm) và bộ chọn thẻ dùng chung cho bước N, S.
 * Drawer chỉ đọc dữ liệu bài và lượt làm đã lưu; không ghi mastery.
 */
import { escapeHtml, renderKatexIn } from '../../main.js';
import { getStudentProgress } from '../../api.js';
import { evaluateMentorRequest } from '../student/tutor.js';
import { mountCalculator } from '../calc/panel.js';
import { createCalcSession } from '../calc/session.js';
import { CHAPTER_KEYS } from '../calc/keys.js';
import { repairTarget, failedDimensions, DIMENSIONS } from './s-rubric.js';

/**
 * Thẻ: buttons và panels cùng thứ tự. `all` hiện mọi panel để đọc liền mạch.
 * onSelect(i) để nơi gọi lưu vị trí. Panel ẩn dùng `hidden` nên không nhận Tab.
 */
export function createTabs(buttons, panels, { initial = 0, onSelect = () => {} } = {}) {
  let current = -1;
  const select = (i) => {
    current = i >= 0 && i < panels.length ? i : 0;
    panels.forEach((p, k) => { p.hidden = k !== current; });
    buttons.forEach((b, k) => {
      b.setAttribute('aria-selected', String(k === current));
      b.classList.toggle('is-active', k === current);
      b.tabIndex = k === current ? 0 : -1;
    });
    onSelect(current);
  };
  buttons.forEach((b, k) => {
    b.addEventListener('click', () => select(k));
    b.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!move) return;
      e.preventDefault();
      const next = (k + move + buttons.length) % buttons.length;
      select(next);
      buttons[next].focus();
    });
  });
  select(initial);
  return {
    select,
    get index() { return current; },
    showAll(on) { panels.forEach((p, k) => { p.hidden = !on && k !== current; }); }
  };
}

const list = (items) => `<ul class="lens-list">${items.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`;

const TOOLS = {
  formula: {
    label: 'Công thức',
    render(body, { lesson, step, openTheory }) {
      if (step === 'S') {
        body.innerHTML = '<p>Đang làm bài độc lập nên tra công thức tạm khóa. Nộp bài xong, quay lại bước N để xem.</p>';
        return;
      }
      const n = lesson.navigate;
      body.innerHTML = `${(n.keyFormulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
        <p class="mb-1"><strong>Ký hiệu</strong></p>${list(n.symbols || [])}
        <p class="mb-1"><strong>Điều kiện áp dụng</strong></p>${list(n.assumptions || [])}
        <button type="button" class="btn btn-secondary btn-sm" data-theory>Xem chứng minh ở Đào sâu</button>`;
      renderKatexIn(body);
      body.querySelector('[data-theory]').addEventListener('click', openTheory);
    }
  },
  calc: {
    label: 'Tính nhanh',
    render: (body, { lesson, user, facts, targets, prompt }) => {
      const panel = mountCalculator(body, {
        session: createCalcSession({ owner: user?.id, context: lesson.id }),
        related: CHAPTER_KEYS[lesson.chapterId],
        facts, targets, prompt
      });
      panel.focus();
      return panel;
    }
  },
  dna: {
    label: 'Error DNA bài này',
    render(body, { lesson, step, user, openRepair }) {
      const attempts = user ? (getStudentProgress(user.id).lens?.attempts || []).filter((a) => a.lessonId === lesson.id) : [];
      const wrong = attempts.filter((a) => !a.isCorrect).slice(0, 5);
      if (!wrong.length) { body.innerHTML = '<p>Chưa ghi nhận lỗi nào ở bài này.</p>'; return; }
      body.innerHTML = `<ul class="lens-list">${wrong.map((a) => {
        const dims = failedDimensions(a.rubric);
        return `<li><strong>${escapeHtml(a.errorType || 'Chưa đúng')}</strong> · ${escapeHtml(String(a.timestamp || '').slice(0, 10))}
          <div class="flex wrap gap-2 mt-1">${step === 'S' ? `<span class="sv-hint">${dims.map((d) => `${d}: ${escapeHtml(DIMENSIONS[d].label)}`).join(' · ')}</span>` : dims.map((d) => `<button type="button" class="btn btn-primary btn-sm" data-dim="${d}">Sửa ${d}: ${escapeHtml(DIMENSIONS[d].label)}</button>`).join('')}</div></li>`;
      }).join('')}</ul>${step === 'S' ? '<p class="sv-hint">Đang ở bước S nên nút mở bài giải tạm khóa. Nộp bài xong, dùng nút “Sửa lỗi” ngay dưới bài.</p>' : ''}<a class="btn btn-soft btn-sm" href="#errordna">Lịch ôn đầy đủ</a>`;
      body.querySelectorAll('[data-dim]').forEach((b) => b.addEventListener('click', () => openRepair(repairTarget(lesson.code, b.dataset.dim))));
    }
  },
  mentor: {
    label: 'LENS Mentor',
    render(body, { lesson, step, user, experiment = () => null }) {
      const last = user && (getStudentProgress(user.id).lens?.attempts || []).find((a) => a.lessonId === lesson.id);
      const misconceptionId = last && !last.isCorrect ? last.misconceptionId : '';
      let hints = 0;
      body.innerHTML = `
        <p class="sv-hint">Gợi ý theo luật, chạy offline, không phải mô hình AI tạo sinh. Bài ${escapeHtml(lesson.code)} · bước ${step}.</p>
        ${experiment()?.text ? `<p class="sv-hint">Thí nghiệm đang mở: ${escapeHtml(experiment().text)}</p>` : ''}
        <form novalidate><label for="qm-q">Bạn đang vướng ở đâu?</label>
          <textarea id="qm-q" class="form-control" rows="2"></textarea>
          <button class="btn btn-primary btn-sm mt-2">Hỏi gợi ý</button></form>
        <div data-reply aria-live="polite"></div>`;
      body.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const r = evaluateMentorRequest({
          question: body.querySelector('textarea').value, lessonId: lesson.id, step, misconceptionId,
          hintCount: hints, assessmentMode: step === 'S' || experiment()?.mode === 'check' ? 'independent' : 'practice'
        });
        hints += 1;
        body.querySelector('[data-reply]').innerHTML = `<p>${escapeHtml(r.nextQuestion)}</p><p class="sv-hint">${escapeHtml(r.feedback)}</p>`;
      });
    }
  }
};

/** Alt+K: một listener cho cả trang, luôn trỏ tới thanh công cụ đang dùng. */
let activeTools = null;
const onShortcut = (e) => {
  if (!e.altKey || e.code !== 'KeyK' || !activeTools?.connected()) return;
  e.preventDefault();
  activeTools.toggle('calc');
};

/** Gắn thanh công cụ; `context()` trả dữ liệu tại lúc mở nên luôn đúng bài và bước. */
export function mountTools(bar, panel, context) {
  let openKey = '';
  let opener = null;
  let live = null;
  const buttons = Object.entries(TOOLS).map(([key, tool]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-soft btn-sm';
    button.textContent = tool.label;
    button.setAttribute('aria-expanded', 'false');
    if (key === 'calc') button.setAttribute('aria-keyshortcuts', 'Alt+K');
    button.addEventListener('click', () => toggle(key));
    bar.appendChild(button);
    return [key, button];
  });
  function close({ focus = true } = {}) {
    if (!openKey) return;
    const [, own] = buttons.find(([k]) => k === openKey);
    openKey = '';
    live = null;
    panel.hidden = true;
    panel.innerHTML = '';
    own.setAttribute('aria-expanded', 'false');
    if (focus) (opener?.isConnected ? opener : own).focus();
    opener = null;
  }
  /** `from`: nút khác đã mở công cụ này, để trả focus về đúng chỗ khi đóng. */
  function open(key, from = null) {
    close({ focus: false });
    openKey = key;
    opener = from;
    buttons.forEach(([k, b]) => b.setAttribute('aria-expanded', String(k === key)));
    panel.hidden = false;
    panel.innerHTML = `<div class="ws-drawer-head"><h4 class="m-0">${TOOLS[key].label}</h4>
      <button type="button" class="btn btn-secondary btn-sm" data-close>Đóng</button></div><div data-body></div>`;
    panel.querySelector('[data-close]').addEventListener('click', () => close());
    live = TOOLS[key].render(panel.querySelector('[data-body]'), { ...context(), close: () => close({ focus: false }) }) || null;
    if (!live) panel.querySelector('input, textarea, button')?.focus();
    panel.scrollIntoView?.({ block: 'nearest' });
  }
  const toggle = (key, from) => (openKey === key ? close() : open(key, from));
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    close();
  });
  const api = { open, close, toggle, refresh: () => live?.refresh?.(), connected: () => bar.isConnected };
  if (!activeTools) document.addEventListener('keydown', onShortcut);
  activeTools = api;
  return api;
}

/** Máy tính trong đề kiểm tra: bắt đầu trống, không đọc và không ghi lịch sử học, đóng trang là mất. */
export function mountExamCalculator(host) {
  host.innerHTML = '<button type="button" class="btn btn-secondary btn-sm" aria-expanded="false">Tính nhanh</button><div class="ws-exam-calc" hidden></div>';
  const [button, box] = host.children;
  const session = createCalcSession({ context: 'thi', persist: false });
  let panel = null;
  button.addEventListener('click', () => {
    box.hidden = !box.hidden;
    button.setAttribute('aria-expanded', String(!box.hidden));
    button.textContent = box.hidden ? 'Tính nhanh' : 'Đóng máy tính';
    if (box.hidden) return;
    panel ||= mountCalculator(box, { session });
    panel.focus();
  });
}
