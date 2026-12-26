/**
 * Hỏi AI: trợ giảng duy nhất, nằm trong thanh công cụ của giáo trình (CH00 và LENS).
 * Không gửi gì khi chỉ mở khung. Bước S và lúc đang tự kiểm chỉ còn hướng dẫn bấm máy.
 */
import { escapeHtml, renderKatexIn } from '../../main.js';
import { getDBSync, getStudentProgress } from '../../api.js';
import { evaluateMentorRequest, diagnoseLearnerRationale } from '../student/tutor.js';
import { formatSafeMentorMarkdown } from '../student/tutor-format.js';
import { buildSafeRemotePayload, getMentorConfig, streamMentorResponse } from '../student/tutor-remote.js';
import { contextKey, checkQuestion, checkTurn, newCheck } from '../student/mentor-context.js';
import { failedDimensions, DIMENSIONS } from './s-rubric.js';

const CHIPS = [
  ['easier', 'Giải thích dễ hơn'],
  ['figure', 'Chỉ trên hình'],
  ['wrong', 'Tôi sai ở đâu?'],
  ['retry', 'Cho tôi thử lại']
];
const LIMIT = 40;
/** Câu đang gõ dở, giữ qua lần đóng mở trong cùng phiên trang. */
const unsent = new Map();

export const historyKey = (userId) => `statlens_chat:${userId || 'guest'}`;
const readJson = (store, key) => {
  try { return JSON.parse(store.getItem(key)); } catch { return null; }
};
/** Mỗi bài một đoạn hội thoại, không lấy đoạn của bài khác làm ngữ cảnh. */
export const readThread = (userId, lessonId, store = localStorage) => {
  const list = readJson(store, historyKey(userId))?.[lessonId];
  return Array.isArray(list) ? list.filter((m) => m && typeof m.text === 'string') : [];
};
export function writeThread(userId, lessonId, list, store = localStorage) {
  const all = readJson(store, historyKey(userId)) || {};
  if (list.length) all[lessonId] = list.slice(-LIMIT);
  else delete all[lessonId];
  try { store.setItem(historyKey(userId), JSON.stringify(all)); } catch { /* hết dung lượng: vẫn hỏi được, chỉ không lưu */ }
}

/** Câu soạn sẵn cho bốn thao tác, chỉ từ nội dung bài và lỗi đã lưu. */
export function chipReply(id, { lesson, step, wrong, locked, seeing }) {
  // Chưa chốt dự đoán thì vẫn giải thích chữ, chỉ không kèm thao tác hay kết quả.
  if (locked && id !== 'figure' && !(id === 'easier' && step !== 'S' && lesson)) return 'Bạn đang tự làm nên mình chưa gợi ý phương pháp. Nộp bài hoặc chốt câu trả lời rồi hỏi lại; phím máy tính thì vẫn hỏi được.';
  if (!lesson) return id === 'figure'
    ? 'Ở hình tung đồng xu: cột cho biết tỷ lệ mặt Ngửa đến lượt đó, đường 50% là mốc. Thử 10 rồi 1.000 lần và xem cột nào lệch mốc nhiều hơn.'
    : 'CH00 chưa chấm lỗi. Chọn một bài nền, làm câu tự làm rồi hỏi mình về câu đó.';
  if (id === 'easier') {
    const words = lesson.navigate?.symbols || [];
    return `Nói gọn: ${lesson.objectiveText}${words.length ? `\n\nChữ cần biết trước: ${words.slice(0, 2).join('; ')}.` : ''}${locked ? '' : `\n\nThử một việc nhỏ: ${lesson.anchor?.guide?.[0] || lesson.locate.decisionQuestion}.`}`;
  }
  if (id === 'figure') {
    return `${seeing || `Bước ${step} của bài ${lesson.code}.`}\n\nNhìn phần hình vừa được viền: ${lesson.anchor?.guide?.[0] || 'đọc nhãn từng nhóm trước, rồi mới đến con số'}.`;
  }
  if (!wrong) return 'Chưa ghi nhận lỗi nào ở bài này. Bạn viết lại cách mình đã tính, mình sẽ đối chiếu từng bước.';
  const dims = failedDimensions(wrong.rubric).map((d) => DIMENSIONS[d].label);
  return `Lần sai gần nhất: ${wrong.errorType || 'Chưa đúng'}${dims.length ? ` (${dims.join(', ')})` : ''}. Đây mới là nghi vấn. Bạn đang xét ai, và đã lấy số nào chia cho số nào?`;
}

const bubble = (m) => {
  if (m.role === 'user') return `<div class="chat-user">${escapeHtml(m.text)}</div>`;
  return `<div class="chat-bot">${m.markdown ? formatSafeMentorMarkdown(m.text) : `<p>${escapeHtml(m.text).replace(/\n\n/g, '</p><p>')}</p>`}
    ${(m.formulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
    ${m.detail?.length ? `<details><summary>Xem ví dụ và phép tính</summary><ul class="lens-list">${m.detail.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul></details>` : ''}
    ${m.meta ? `<div class="tutor-stream-meta">${escapeHtml(m.meta)}</div>` : ''}</div>`;
};

/**
 * @param ctx.mentorContext () => trạng thái đang mở tại lúc hỏi
 * `sync()` bỏ câu trả lời khi trạng thái đó đã đổi.
 */
export function mountAskAi(body, { lesson = null, step = '', user, mentorContext = () => ({ lessonId: lesson?.id, step }) }) {
  const threadId = lesson?.id || 'ch00';
  const scopeName = lesson ? `Bài ${lesson.code} · bước ${step}` : 'CH00 · Khởi động';
  const latest = lesson && user && (getStudentProgress(user.id).lens?.attempts || []).find((a) => a.lessonId === lesson.id);
  const wrong = latest && !latest.isCorrect ? latest : null;
  const error = wrong ? { type: wrong.errorType || 'Chưa đúng', dims: failedDimensions(wrong.rubric) } : null;
  const legacy = readJson(sessionStorage, `statlens_tutor_${user?.id}`);
  let thread = readThread(user?.id, threadId);
  let hints = 0;
  let askedKey = '';
  let check = newCheck();
  let stream = null;
  let lastQuestion = '';

  const context = () => ({ ...mentorContext(), error, support: check.support });
  const general = () => find('#qm-scope').value === 'general';
  const locked = (c) => step === 'S' || (c.experiment?.mode === 'check' && !c.experiment.open);

  body.innerHTML = `
    <div class="ask">
      <p class="sv-hint m-0">Trợ giảng xác suất thống kê. ${getMentorConfig(getDBSync()).enabled ? 'Câu hỏi tự do gửi tới dịch vụ AI đã cấu hình.' : 'Đang trả lời theo quy tắc, chạy offline, không phải mô hình AI tạo sinh.'}</p>
      <div class="ask-scope">
        <label for="qm-scope">Phạm vi</label>
        <select id="qm-scope" class="form-control"><option value="lesson">${escapeHtml(scopeName)}</option><option value="general">Hỏi chung, không đính dữ liệu bài</option></select>
      </div>
      <details><summary data-about>Dữ liệu đang tham chiếu</summary><p class="sv-hint" data-seeing></p></details>
      <div class="ask-chips" role="group" aria-label="Gợi ý thao tác">${CHIPS.map(([id, label]) => `<button type="button" class="sc-chip" data-chip="${id}">${label}</button>`).join('')}</div>
      <div class="ask-log" data-reply role="log" aria-live="polite" tabindex="0" aria-label="Hội thoại Hỏi AI"></div>
      <div class="ws-check" data-check-area></div>
      <form novalidate>
        <label for="qm-q">Bạn đang vướng ở đâu?</label>
        <textarea id="qm-q" class="form-control" rows="2" maxlength="1200" placeholder="Enter để gửi, Shift+Enter để xuống dòng"></textarea>
        <div class="ask-actions">
          <button class="btn btn-primary btn-sm">Gửi</button>
          <button type="button" class="btn btn-secondary btn-sm" data-stop hidden>Dừng</button>
          <button type="button" class="btn btn-secondary btn-sm" data-again hidden>Thử lại</button>
          <button type="button" class="btn btn-soft btn-sm" data-clear>Xóa hội thoại</button>
        </div>
        <div class="ask-actions" data-confirm hidden><span>Xóa hẳn hội thoại của ${escapeHtml(scopeName)}?</span>
          <button type="button" class="btn btn-primary btn-sm" data-clear-yes>Xóa</button>
          <button type="button" class="btn btn-secondary btn-sm" data-clear-no>Giữ lại</button></div>
      </form>
      ${Array.isArray(legacy) && legacy.some((m) => m.role === 'user') ? `<details class="ask-legacy"><summary>Hội thoại ở trang trợ giảng cũ (chỉ xem)</summary>${legacy.filter((m) => m.text).map((m) => bubble({ role: m.role, text: m.text })).join('')}</details>` : ''}
    </div>`;
  const find = (s) => body.querySelector(s);
  const input = find('textarea');
  const log = find('[data-reply]');
  const draftId = `${user?.id}:${threadId}`;
  input.value = unsent.get(draftId) || '';

  const seeing = ({ experiment, reading, task }) => {
    if (step === 'S') return `${task?.label ? `Nhiệm vụ đang mở: ${task.label}. ` : ''}Gợi ý khóa tới khi nộp; vẫn hỏi được cách bấm máy.`;
    if (experiment) return `Đang đọc: ${experiment.title}${experiment.open ? '' : ' (chưa chốt, chỉ hướng dẫn cách đọc)'}. ${experiment.given}`;
    if (reading) return `Đang đọc: ${reading.title}`;
    return lesson ? `${lesson.title}. Mục tiêu: ${lesson.objectiveText}` : 'Phần khởi động: phép thử tung đồng xu và bản đồ 8 chương.';
  };

  const draw = () => {
    log.innerHTML = thread.length ? thread.map(bubble).join('')
      : `<p class="sv-hint">${lesson ? `Mình đang xem cùng bạn bài “${escapeHtml(lesson.title)}”.` : 'Bạn mới bắt đầu. Hỏi điều đầu tiên làm bạn khựng lại.'}</p>`;
    renderKatexIn(log);
    log.scrollTop = log.scrollHeight;
  };
  const say = (message) => {
    thread = [...thread, message].slice(-LIMIT);
    writeThread(user?.id, threadId, thread);
    draw();
  };

  const offline = (question, current) => {
    if (general() || !lesson) {
      const d = diagnoseLearnerRationale({ rationaleText: question });
      const r = evaluateMentorRequest({ question, flashcards: getDBSync()?.flashcards || [], assessmentMode: locked(current) ? 'independent' : 'practice' });
      return r.mode === 'rule-based-fallback'
        ? { text: `${d.publicRationale} ${d.clarifyingQuestion}` }
        : { text: `${r.nextQuestion}\n\n${r.feedback}` };
    }
    const r = evaluateMentorRequest({
      question, lessonId: lesson.id, step, misconceptionId: wrong?.misconceptionId || '', context: current,
      hintCount: hints, assessmentMode: step === 'S' ? 'independent' : 'practice'
    });
    hints += 1;
    const [lead, sample] = r.nextQuestion.split(' Ở case mở đầu: ');
    return {
      text: `${lead}\n\n${r.feedback}`,
      formulas: r.formulas,
      detail: r.detail || (sample ? [`Ở case mở đầu: ${sample}`] : [])
    };
  };

  const busy = (on) => {
    find('[data-stop]').hidden = !on;
    find('form .btn-primary').disabled = on;
  };
  const stop = () => {
    stream?.abort();
    stream = null;
    busy(false);
  };

  const reply = async (question) => {
    stop();
    lastQuestion = question;
    find('[data-again]').hidden = false;
    const current = context();
    askedKey = contextKey(current);
    const config = getMentorConfig(getDBSync());
    try {
      if (!config.enabled || locked(current)) return say({ role: 'bot', ...offline(question, current) });
      const own = new AbortController();
      stream = own;
      busy(true);
      const result = await streamMentorResponse({
        endpoint: config.endpoint,
        signal: own.signal,
        payload: buildSafeRemotePayload({
          question, mode: 'socratic', assessmentMode: 'practice', db: getDBSync(), stream: true,
          chapterId: general() ? null : lesson?.chapterId, lessonId: general() ? '' : lesson?.id || '',
          history: thread.slice(0, -1).slice(-8).map(({ role, text }) => ({ role, text }))
        }),
        localFallback: () => offline(question, current)
      });
      if (stream !== own) return undefined; // đã dừng, hỏi câu khác hoặc đổi bối cảnh
      stream = null;
      busy(false);
      return say({
        role: 'bot', text: result.text || offline(question, current).text,
        markdown: result.source === 'gemini' && !result.blocked,
        meta: result.source === 'gemini' ? 'Dịch vụ AI' : 'Chế độ offline'
      });
    } catch {
      busy(false);
      return say({ role: 'bot', text: 'Chưa tạo được gợi ý. Bấm “Thử lại”; bài làm của bạn vẫn giữ nguyên.' });
    }
  };

  const send = () => {
    const question = input.value.trim();
    if (!question) { input.focus(); return; }
    input.value = '';
    unsent.delete(draftId);
    say({ role: 'user', text: question });
    reply(question);
  };

  const startButton = () => {
    find('[data-check-area]').innerHTML = !lesson || locked(context()) ? '' : '<button type="button" class="btn btn-soft btn-sm" data-check-start>Thử một câu tự kiểm</button>';
  };
  const askCheck = () => {
    const q = checkQuestion(lesson);
    find('[data-check-area]').innerHTML = `<fieldset class="lab-changed"><legend>${escapeHtml(q.text)}</legend>
      ${q.options.map((o) => `<button type="button" class="btn btn-secondary" data-option="${o.id}">${escapeHtml(o.text)}</button>`).join('')}</fieldset>
      <div data-check-reply aria-live="polite"></div>`;
    find('[data-option]').focus();
  };
  const answerCheck = (button) => {
    const turn = checkTurn(check, lesson, Number(button.dataset.option));
    check = turn.state;
    find('[data-check-reply]').innerHTML = `<p><strong class="${turn.reply.ok ? 'ok' : 'bad'}">${turn.reply.ok ? '✓' : '✗'}</strong> ${escapeHtml(turn.reply.text)}</p>
      ${turn.reply.example ? `<p class="lens-callout-box">${escapeHtml(turn.reply.example)}</p>` : ''}`;
    button.setAttribute('aria-pressed', 'true');
    if (turn.reply.ok) body.querySelectorAll('[data-option]').forEach((b) => { b.disabled = true; });
  };

  /** Viền và cuộn tới hình đang hiện của bài. */
  const pointAtFigure = () => {
    const root = body.closest('.lens-shell, .ch00-shell') || document;
    const figure = [...root.querySelectorAll('#deep-stage-host :is(figure, svg, table), #ch00-svg-host')]
      .find((el) => el.getClientRects().length && !el.closest('[data-drawer]'));
    if (!figure) return;
    figure.classList.add('ask-pointed');
    figure.scrollIntoView({ block: 'nearest' });
    setTimeout(() => figure.classList.remove('ask-pointed'), 6000);
  };

  const chip = (id) => {
    say({ role: 'user', text: CHIPS.find(([key]) => key === id)[1] });
    const current = context();
    askedKey = contextKey(current);
    say({ role: 'bot', text: chipReply(id, { lesson, step, wrong, locked: locked(current), seeing: seeing(current) }) });
    if (id === 'figure') pointAtFigure();
    if (id === 'retry' && lesson && !locked(current)) askCheck();
  };

  const sync = () => {
    const current = context();
    const about = seeing(current);
    find('[data-seeing]').textContent = about;
    // Tóm tắt luôn thấy được, kể cả khi khung che đề trên điện thoại.
    find('[data-about]').textContent = `Đang xem: ${about.length > 60 ? `${about.slice(0, 60)}…` : about}`;
    if (locked(current)) find('[data-check-area]').innerHTML = '';
    else if (!find('[data-check-area]').firstChild) startButton();
    if (askedKey && contextKey(current) !== askedKey) {
      askedKey = '';
      stop();
      if (thread.at(-1)?.role !== 'note') say({ role: 'note', text: 'Dữ kiện hoặc chế độ đã đổi. Câu trả lời phía trên nói về trạng thái cũ; hãy hỏi lại.' });
    }
  };

  find('form').addEventListener('submit', (e) => { e.preventDefault(); send(); });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    send();
  });
  input.addEventListener('input', () => {
    unsent.set(draftId, input.value);
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight + 2, 160)}px`;
  });
  find('[data-stop]').addEventListener('click', stop);
  find('[data-again]').addEventListener('click', () => reply(lastQuestion));
  const confirm = (on) => {
    find('[data-confirm]').hidden = !on;
    find('[data-clear]').hidden = on;
    find(on ? '[data-clear-no]' : '[data-clear]').focus();
  };
  find('[data-clear]').addEventListener('click', () => confirm(true));
  find('[data-clear-no]').addEventListener('click', () => confirm(false));
  find('[data-clear-yes]').addEventListener('click', () => {
    stop();
    thread = [];
    writeThread(user?.id, threadId, thread);
    draw();
    confirm(false);
  });
  find('.ask-chips').addEventListener('click', (e) => {
    const id = e.target.closest('[data-chip]')?.dataset.chip;
    if (id) chip(id);
  });
  find('[data-check-area]').addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (button?.matches('[data-check-start]')) askCheck();
    else if (button?.matches('[data-option]')) answerCheck(button);
  });
  draw();
  sync();
  input.focus({ preventScroll: true });
  return { sync, destroy: stop };
}
