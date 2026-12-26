/**
 * StatLens Floating AI Chatbot Widget (Lazy-loaded khi học sinh bấm mở)
 * - 0KB chi phí lúc tải trang (chỉ dynamic import khi click)
 * - Tự nhận diện chương/bài từ URL/hash và tự khóa khi ở chế độ thi / bài S đang làm dở
 * - Dùng chung ống SSE + rAF + deferred KaTeX + fallback Offline với tutor.js
 */
import { getDBSync, getDrafts } from '../../api.js';
import { escapeHtml, renderKatexIn } from '../../main.js';
import { detectContextFromLocation, getLiveContext } from './tutor-context.js';
import { formatSafeMentorMarkdown } from './tutor-format.js';
import { buildSafeRemotePayload, getMentorConfig, streamMentorResponse } from './tutor-remote.js';
import { evaluateMentorRequest, diagnoseLearnerRationale } from './tutor.js';

let drawerEl = null;
let launcherEl = null;
let widgetStreamCtrl = null;
let history = [];

const QUICK_PROMPTS = [
  'Giải thích ngắn gọn khái niệm bài này',
  'Khi nào dùng Z, khi nào dùng Student t?',
  'p-value cho biết điều gì?'
];

function cancelWidgetStream() {
  if (widgetStreamCtrl) {
    widgetStreamCtrl.abort();
    widgetStreamCtrl = null;
  }
}

function isAssessmentLocked(userId, locCtx) {
  if (locCtx.isExamView) return true;
  if (userId) {
    const drafts = getDrafts(userId);
    if (Object.keys(drafts || {}).length > 0) return true;
  }
  return false;
}

function renderMessageHtml(msg) {
  if (msg.role === 'user') return `<div class="chat-user">${escapeHtml(msg.text)}</div>`;
  const body = msg.markdown ? formatSafeMentorMarkdown(msg.text) : `<p>${escapeHtml(msg.text)}</p>`;
  const meta = msg.meta ? `<div class="tutor-stream-meta">${escapeHtml(msg.meta)}</div>` : '';
  return `<div class="chat-bot">${body}${meta}</div>`;
}

export function toggleFloatingTutor({ user, triggerButton }) {
  launcherEl = triggerButton || launcherEl;

  if (!drawerEl) {
    drawerEl = document.createElement('section');
    drawerEl.id = 'floating-tutor-drawer';
    drawerEl.className = 'floating-tutor-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-label', 'Trợ giảng AI StatLens');
    drawerEl.hidden = true;
    drawerEl.innerHTML = `
      <header class="floating-tutor-head">
        <div>
          <strong>Trợ giảng AI StatLens</strong>
          <div class="text-xs text-muted" id="ft-context-label">Sẵn sàng giải đáp Xác suất Thống kê</div>
        </div>
        <div class="flex items-center gap-1">
          <span class="badge badge-muted" id="ft-mode-badge">Offline</span>
          <button type="button" class="btn btn-secondary btn-sm" id="ft-close-btn" aria-label="Đóng khung chat">✕</button>
        </div>
      </header>
      <div class="floating-tutor-chips" id="ft-chips">
        ${QUICK_PROMPTS.map((q) => `<button type="button" class="sc-chip ft-quick" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('')}
      </div>
      <div class="floating-tutor-log" id="ft-log" role="log" aria-live="polite"></div>
      <form class="floating-tutor-form" id="ft-form">
        <input id="ft-input" class="form-control" maxlength="1200" autocomplete="off" placeholder="Đặt câu hỏi về bài đang học..." aria-label="Câu hỏi cho trợ giảng AI" required />
        <button type="submit" id="ft-send" class="btn btn-primary btn-sm">Gửi</button>
        <button type="button" id="ft-stop" class="btn btn-secondary btn-sm" hidden>Dừng</button>
      </form>`;
    document.body.appendChild(drawerEl);

    const logEl = drawerEl.querySelector('#ft-log');
    const inputEl = drawerEl.querySelector('#ft-input');
    const sendBtn = drawerEl.querySelector('#ft-send');
    const stopBtn = drawerEl.querySelector('#ft-stop');

    const closeDrawer = () => {
      cancelWidgetStream();
      drawerEl.hidden = true;
      launcherEl?.setAttribute('aria-expanded', 'false');
      launcherEl?.focus();
    };

    const setBusy = (busy) => {
      sendBtn.disabled = busy;
      stopBtn.hidden = !busy;
    };

    const redraw = () => {
      if (!history.length) {
        history.push({
          role: 'bot',
          welcome: true,
          text: 'Chào bạn! Bạn đang vướng chỗ nào trong bài học này? Mình sẽ gợi mở từng bước giúp bạn tự hiểu sâu.'
        });
      }
      logEl.innerHTML = history.map(renderMessageHtml).join('');
      renderKatexIn(logEl);
      logEl.scrollTop = logEl.scrollHeight;
    };

    let widgetStoppedByUser = false;

    const ask = async (question) => {
      const q = String(question || '').trim();
      if (!q) return;
      widgetStoppedByUser = false;
      cancelWidgetStream();

      const db = getDBSync();
      const locCtx = detectContextFromLocation(window.location);
      const locked = isAssessmentLocked(user?.id, locCtx);
      const cfg = getMentorConfig(db);

      history.push({ role: 'user', text: q });

      const buildOffline = () => {
        const res = evaluateMentorRequest({
          question: q,
          lessonId: locCtx.lessonId,
          assessmentMode: locked ? 'independent' : 'practice',
          flashcards: db?.flashcards || [],
          step: locCtx.step,
          context: getLiveContext(locCtx.lessonId)
        });
        if (res.mode === 'rule-based-fallback') {
          const diag = diagnoseLearnerRationale({
            chapterId: locCtx.chapterId || 1,
            rationaleText: q,
            assessmentActive: locked
          });
          return { text: `${diag.publicRationale} ${diag.clarifyingQuestion}` };
        }
        return { text: `${res.nextQuestion}${res.feedback ? `\n\n${res.feedback}` : ''}` };
      };

      if (locked || !cfg.enabled) {
        const off = buildOffline();
        history.push({
          role: 'bot',
          text: off.text,
          meta: locked ? 'Khóa đánh giá độc lập' : 'Local Verified (Offline)'
        });
        history = history.slice(-24);
        redraw();
        return;
      }

      redraw();
      const liveEl = document.createElement('div');
      liveEl.className = 'chat-bot is-streaming';
      liveEl.innerHTML = '<p class="tutor-live-status">Đang kết nối Gemini AI...</p>';
      logEl.appendChild(liveEl);
      logEl.scrollTop = logEl.scrollHeight;

      const ac = new AbortController();
      widgetStreamCtrl = ac;
      setBusy(true);

      const payload = buildSafeRemotePayload({
        question: q,
        mode: 'socratic',
        chapterId: locCtx.chapterId,
        lessonId: locCtx.lessonId,
        assessmentMode: 'practice',
        history: history.slice(0, -1).filter((m) => !m.welcome),
        db,
        stream: true
      });

      let latest = '';
      let rafQueued = false;
      const flush = () => {
        rafQueued = false;
        if (widgetStreamCtrl !== ac || !liveEl.isConnected) return;
        liveEl.textContent = latest;
        logEl.scrollTop = logEl.scrollHeight;
      };

      const res = await streamMentorResponse({
        endpoint: cfg.endpoint,
        payload,
        signal: ac.signal,
        onDelta: (_d, full) => {
          if (widgetStreamCtrl !== ac) return;
          latest = full;
          if (!rafQueued) {
            rafQueued = true;
            requestAnimationFrame(flush);
          }
        },
        localFallback: buildOffline
      });

      if (widgetStreamCtrl !== ac) {
        if (widgetStoppedByUser && latest.trim()) {
          history.push({ role: 'bot', text: latest, markdown: true, meta: 'Đã dừng' });
          history = history.slice(-24);
          redraw();
        }
        return;
      }

      widgetStreamCtrl = null;
      setBusy(false);

      if (res.aborted) {
        liveEl.remove();
        if (widgetStoppedByUser && latest.trim()) {
          history.push({ role: 'bot', text: latest, markdown: true, meta: 'Đã dừng' });
          history = history.slice(-24);
          redraw();
        }
        return;
      }

      const meta = res.source === 'gemini'
        ? (res.blocked
          ? 'Chính sách học thuật'
          : `Gemini AI${res.cached ? ' · ⚡ Edge Cache' : ''}${res.truncated ? ' · Bị gián đoạn' : ''}${typeof res.metrics?.ttftMs === 'number' ? ` · ${res.metrics.ttftMs} ms` : ''}`)
        : `Offline (${res.fallbackReason || 'dự phòng'})`;
      const finalMsg = { role: 'bot', text: res.text, markdown: res.source === 'gemini' && !res.blocked, meta };
      history.push(finalMsg);
      history = history.slice(-24);
      liveEl.classList.remove('is-streaming');
      liveEl.innerHTML = `${finalMsg.markdown ? formatSafeMentorMarkdown(res.text) : `<p>${escapeHtml(res.text)}</p>`}<div class="tutor-stream-meta">${escapeHtml(meta)}</div>`;
      renderKatexIn(liveEl);
      logEl.scrollTop = logEl.scrollHeight;
    };

    drawerEl.querySelector('#ft-close-btn').addEventListener('click', closeDrawer);
    stopBtn.addEventListener('click', () => {
      widgetStoppedByUser = true;
      cancelWidgetStream();
      setBusy(false);
    });
    drawerEl.querySelector('#ft-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('.ft-quick');
      if (btn) ask(btn.dataset.q);
    });
    drawerEl.querySelector('#ft-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = '';
      ask(val);
    });
    drawerEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    redraw();
  }

  const willOpen = drawerEl.hidden;
  drawerEl.hidden = !willOpen;
  launcherEl?.setAttribute('aria-expanded', String(willOpen));

  if (willOpen) {
    const db = getDBSync();
    const cfg = getMentorConfig(db);
    const locCtx = detectContextFromLocation(window.location);
    const badge = drawerEl.querySelector('#ft-mode-badge');
    const ctxLabel = drawerEl.querySelector('#ft-context-label');
    if (badge) {
      badge.className = `badge ${cfg.enabled ? 'badge-success' : 'badge-muted'}`;
      badge.textContent = cfg.enabled ? 'Gemini Edge' : 'Offline';
    }
    if (ctxLabel) {
      ctxLabel.textContent = locCtx.isExamView
        ? 'Đang trong mục thi — gợi ý tạm khóa'
        : (locCtx.chapterId ? `Đang đồng hành cùng Chương ${locCtx.chapterId}` : 'Sẵn sàng giải đáp Xác suất Thống kê');
    }
    drawerEl.querySelector('#ft-input')?.focus();
  } else {
    cancelWidgetStream();
  }
}
