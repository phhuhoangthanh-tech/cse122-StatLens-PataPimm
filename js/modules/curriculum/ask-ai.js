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
import {
  PROBES, buildTutorContext, contextText, numberReply, needOf, keySteps, fullExplanation, probeStep, probeTurn
} from '../student/tutor-teach.js';
import { DRILLS } from './drills.js';
import { verifyAnswer } from '../student/tutor-verify.js';
import { failedDimensions, DIMENSIONS } from './s-rubric.js';

const CHIPS = [
  ['easier', 'Giải thích dễ hơn'],
  ['figure', 'Chỉ trên hình'],
  ['wrong', 'Tôi sai ở đâu?'],
  ['retry', 'Cho tôi thử lại']
];
const LIMIT = 40;
/** Trả lời cho một bài nền: nhắc mục tiêu và đọc đúng hình đang vẽ. */
export const foundationReply = ({ goal, read }, question) => `${/dap an|chon gi|cau nao/.test(plain(question)) ? 'Mình không chọn hộ câu tự làm. ' : ''}${goal}\n\nTrên hình lúc này: ${read()}`;
export const OFFLINE_LABEL = 'Hướng dẫn có sẵn • AI đang ngoại tuyến';
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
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
    ${m.actions?.length ? `<div class="ask-actions">${m.actions.map(([act, label]) => `<button type="button" class="btn btn-soft btn-sm" data-act="${escapeHtml(act)}">${escapeHtml(label)}</button>`).join('')}</div>` : ''}
    ${m.meta ? `<div class="tutor-stream-meta">${escapeHtml(m.meta)}</div>` : ''}</div>`;
};

/**
 * Gọi bộ trả lời ngoài (thay được, kể cả bản giả khi test). Trả null nếu đã dừng hoặc dữ kiện đã đổi trong lúc chờ.
 */
export async function askRemote({ adapter, context, signal, ...request }) {
  const before = contextKey(context());
  const result = await adapter({ ...request, signal });
  return signal?.aborted || contextKey(context()) !== before ? null : result;
}

/**
 * @param ctx.mentorContext () => trạng thái đang mở tại lúc hỏi
 * `sync()` bỏ câu trả lời khi trạng thái đó đã đổi.
 */
export function mountAskAi(body, {
  lesson = null, step = '', user, mentorContext = () => ({ lessonId: lesson?.id, step }),
  point, openReview, openPractice, assist, adapter = streamMentorResponse, config: fixedConfig = null,
  foundation = null
}) {
  const threadId = lesson?.id || (foundation ? `ch00-${foundation.id}` : 'ch00');
  const scopeName = lesson ? `Bài ${lesson.code} · bước ${step}` : foundation ? `Bài nền ${foundation.id}: ${foundation.title}` : 'CH00 · Khởi động';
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
  let revision = 0;
  let seenKey = '';
  let probeAt = null;

  const context = () => ({ ...mentorContext(), error, support: check.support });
  const general = () => find('#qm-scope').value === 'general';
  const service = () => fixedConfig || getMentorConfig(getDBSync());
  // Bộ trả lời giả phải tự khai; chỉ dịch vụ thật trả lời mới được gắn nhãn AI trực tuyến.
  const liveLabel = adapter.kind === 'mock' ? 'MOCK • bộ trả lời giả' : 'AI trực tuyến (LIVE)';
  const locked = (c) => step === 'S' || (c.experiment?.mode === 'check' && !c.experiment.open);

  body.innerHTML = `
    <div class="ask">
      <p class="sv-hint m-0">Trợ giảng xác suất thống kê. ${service().enabled
    ? 'Chỉ khi bạn bấm Gửi: câu hỏi, tối đa 8 lượt gần nhất và dữ kiện đang xem của bài được gửi tới dịch vụ AI đã cấu hình. Số trong câu trả lời được đối chiếu lại; đừng nhập thông tin cá nhân.'
    : `${OFFLINE_LABEL}. Trả lời theo quy tắc và nội dung bài, không phải mô hình AI tạo sinh.`}</p>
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
    if (foundation) return `Bài nền ${foundation.id}: ${foundation.title}. ${foundation.read()}`;
    return lesson ? `${lesson.title}. Mục tiêu: ${lesson.objectiveText}` : 'Phần khởi động: phép thử tung đồng xu và bản đồ 8 chương.';
  };

  const draw = () => {
    log.innerHTML = thread.length ? thread.map(bubble).join('')
      : `<p class="sv-hint">${lesson ? `Mình đang xem cùng bạn bài “${escapeHtml(lesson.title)}”.` : 'Bạn mới bắt đầu. Hỏi điều đầu tiên làm bạn khựng lại.'}</p>`;
    renderKatexIn(log);
    log.scrollTop = log.scrollHeight;
  };
  const say = (message) => {
    // Mỗi câu ghi kèm bản dữ kiện để đọc lại không nhầm với số hiện tại.
    const about = message.role === 'bot' ? context().experiment?.label : '';
    thread = [...thread, about ? { ...message, meta: [message.meta, `Theo: ${about}`].filter(Boolean).join(' · ') } : message].slice(-LIMIT);
    writeThread(user?.id, threadId, thread);
    draw();
  };

  /** Câu trả lời soạn sẵn theo nhu cầu; null thì dùng bộ quy tắc chung. */
  const taught = (question, current) => {
    // Bài nền: luôn trả lời tại chỗ từ hình đang vẽ, không chọn hộ câu tự làm.
    if (foundation && !general()) return { text: foundationReply(foundation, question) };
    if (!lesson || general()) return null;
    const text = plain(question);
    const need = needOf(text);
    const practice = ['practice', 'Luyện thêm'];
    if (need === 'keys') {
      const keys = keySteps(question);
      return { text: 'Bấm lần lượt trong “Tính nhanh”:', detail: keys.map((k, i) => `${i + 1}. Phím ${k.label} (${k.name})`), meta: 'Mình không tính hộ kết quả' };
    }
    if (locked(current)) {
      return need === 'solution' ? { text: 'Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở.', actions: step === 'S' ? [['hint', 'Xin một gợi mở (tính là có hỗ trợ)']] : [] } : null;
    }
    if (need === 'vague') return { text: 'Bạn đang vướng ở đâu: đề hỏi gì, một ký hiệu, một vùng trên hình hay một bước tính?', actions: [['point', 'Chỉ trên hình'], ['symbols', 'Giải nghĩa ký hiệu'], ...(PROBES[lesson.code] ? [['probe', 'Hỏi từng bước']] : [])] };
    if (need === 'figure') {
      return {
        text: `${current.experiment?.given ? `Hình đang vẽ theo: ${current.experiment.given}. ` : ''}Nhìn vào đâu: ${lesson.anchor.guide[0]}. Chọn một vùng để mình viền.`,
        actions: (current.experiment?.parts || []).map(([label, , code]) => [`point:${code}`, label])
      };
    }
    if (need === 'error') {
      const [ask, why] = lesson.anchor.c;
      const base = current.experiment?.atBase !== false ? ` Với đề gốc: ${ask} ${why}.` : '';
      const worked = current.experiment?.open && current.experiment.atBase !== false;
      return {
        detail: worked ? lesson.anchor.steps.map(([line]) => line) : [],
        text: `${wrong ? `Lần sai gần nhất: ${wrong.errorType || 'Chưa đúng'}. ` : ''}Chỗ hay nhầm (mới là nghi vấn): ${DRILLS[lesson.code].trap[1]}${base}`,
        actions: [...(PROBES[lesson.code] ? [['probe', 'Kiểm tra bằng câu nhỏ']] : []), ['review', 'Xem lại bước này']]
      };
    }
    if (need === 'apply') return { text: `Tình huống mới, bạn tự chọn trước: ${checkQuestion(lesson).text}`, actions: [['apply', 'Chọn đáp án']] };
    const number = numberReply(text, current.experiment);
    if (number) return { text: number, actions: [['full', 'Mở lời giải đầy đủ'], ...(PROBES[lesson.code] ? [['probe', 'Kiểm tra bằng câu nhỏ']] : [])] };
    if (need === 'symbol') return { text: `Ký hiệu của bài: ${(lesson.navigate.symbols || []).join('; ')}.`, actions: [['review', 'Xem lại bước này']] };
    if (need === 'solution') return { text: 'Lời giải đầy đủ gồm dữ kiện, cách đọc hình, điều kiện và phép tính.', actions: [['full', 'Mở lời giải đầy đủ']] };
    if (need === 'practice') return { text: 'Mình chuyển bạn sang bộ luyện thêm của bài này khi bạn bấm.', actions: [practice] };
    if (need === 'confused' && PROBES[lesson.code]) return { text: `${PROBES[lesson.code].why} Trả lời một câu nhỏ, mình chọn bước tiếp theo từ đó.`, actions: [['probe', 'Hỏi tôi']] };
    return null;
  };

  const offline = (question, current) => {
    const answer = rules(question, current);
    return { ...answer, meta: [OFFLINE_LABEL, answer.meta].filter(Boolean).join(' · ') };
  };
  const rules = (question, current) => {
    const ready = taught(question, current);
    if (ready) return ready;
    if (general() || !lesson) {
      const d = diagnoseLearnerRationale({ rationaleText: question });
      const r = evaluateMentorRequest({ question, flashcards: getDBSync()?.flashcards || [], assessmentMode: locked(current) ? 'independent' : 'practice' });
      if (r.mode !== 'rule-based-fallback') return { text: `${r.nextQuestion}\n\n${r.feedback}` };
      // Chẩn đoán lập luận chỉ dành cho bảng email của bài 1.6; câu khác thì nói thật là chưa có nội dung.
      if (d.kind !== 'clarify') return { text: `${d.publicRationale} ${d.clarifyingQuestion}` };
      const plainText = plain(question);
      return { text: /xac suat.*thong ke|thong ke.*xac suat/.test(plainText)
        ? 'Xác suất đi từ quy luật đã biết ra khả năng của dữ liệu. Thống kê đi ngược lại: từ dữ liệu quan sát để ước lượng quy luật chưa biết.'
        : 'Hướng dẫn ngoại tuyến chưa có nội dung cho câu này. Bạn mở một bài trong giáo trình rồi hỏi về hình, ký hiệu hoặc bước đang làm.' };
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
      actions: locked(current) ? [] : [['full', 'Mở lời giải đầy đủ'], ['review', 'Xem lại bước này']],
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
    // Enter liên tiếp cùng một câu khi còn đang chờ thì không gửi trùng.
    if (stream && question === lastQuestion && contextKey(context()) === askedKey) return undefined;
    stop();
    lastQuestion = question;
    find('[data-again]').hidden = false;
    const current = context();
    askedKey = contextKey(current);
    const config = service();
    const shared = !general();
    try {
      if (!config.enabled || locked(current) || taught(question, current)) return say({ role: 'bot', ...offline(question, current) });
      const own = new AbortController();
      stream = own;
      busy(true);
      const result = await askRemote({
        adapter,
        context,
        endpoint: config.endpoint,
        signal: own.signal,
        payload: buildSafeRemotePayload({
          question, mode: 'socratic', assessmentMode: 'practice', db: getDBSync(), stream: true,
          chapterId: shared ? lesson?.chapterId : null, lessonId: shared ? lesson?.id || '' : '',
          history: shared ? thread.slice(0, -1).slice(-8).map(({ role, text }) => ({ role, text })) : [],
          live: shared ? contextText(buildTutorContext({ lesson, step, context: current, revision })) : ''
        }),
        localFallback: () => offline(question, current)
      });
      if (stream !== own) return undefined; // đã dừng, hỏi câu khác hoặc đổi bối cảnh
      stream = null;
      busy(false);
      if (!result) return undefined; // dữ kiện đã đổi trong lúc chờ
      if (result.blocked) return say({ role: 'bot', text: result.text, meta: liveLabel });
      if (result.source !== 'gemini' || !result.text) return say({ role: 'bot', ...offline(question, current) });
      const { ok } = verifyAnswer(result.text, grounds(question, current));
      if (!ok) {
        // Thay bằng số của bộ tính trong trang, không dùng số nào của câu vừa bỏ.
        const rows = current.experiment?.open ? current.experiment.rows || [] : [];
        return say({
          role: 'bot',
          text: `Câu trả lời của AI có số không khớp bộ tính hoặc bài học nên mình đã bỏ.\n\n${rows.length ? 'Bộ tính với dữ kiện đang xem:' : 'Chưa có kết quả nào của bộ tính đang mở; bạn chốt một dự đoán hoặc hỏi rõ dữ kiện cần tính.'}`,
          detail: rows.map(([k, v]) => `${k} = ${v}`),
          actions: lesson ? [['full', 'Mở lời giải đầy đủ'], ['review', 'Xem lại bước này']] : [],
          meta: OFFLINE_LABEL
        });
      }
      const source = shared && lesson ? ` · Đối chiếu: Bài ${lesson.code} “${lesson.title}”` : '';
      return say({ role: 'bot', text: result.text, markdown: true, meta: `${liveLabel}${source}` });
    } catch {
      busy(false);
      return say({ role: 'bot', text: 'Chưa tạo được gợi ý. Bấm “Thử lại”; bài làm của bạn vẫn giữ nguyên.' });
    }
  };

  /** Mọi thứ câu trả lời được phép lấy số: câu hỏi, dữ kiện đang xem và nội dung bài. */
  const grounds = (question, current) => {
    const { given = '', rows = [], parts = [], outOf = '', atBase = true } = current.experiment || {};
    // Đã đổi dữ kiện thì số của đề gốc không còn được coi là đúng.
    const { s: story, reveal, steps, ...method } = lesson?.anchor || {};
    return [
      question, given, outOf, JSON.stringify([rows, parts.map(([, v]) => v)]), current.task?.prompt || '',
      ...(general() || !lesson ? [] : [lesson.code, JSON.stringify([method, lesson.navigate, atBase ? [story, reveal, steps] : ''])])
    ];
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

  const showProbe = () => {
    const now = probeStep(lesson.code, probeAt);
    say({ role: 'bot', text: now.ask, actions: now.options.map((label, i) => [`answer:${i}`, label]) });
  };

  const ACTIONS = {
    probe: () => {
      probeAt = 0;
      const { table } = PROBES[lesson.code];
      if (table) say({ role: 'bot', text: table });
      showProbe();
    },
    answer: (choice) => {
      if (probeAt === null) return say({ role: 'bot', text: 'Lượt hỏi đó đã đóng. Bấm “Cho tôi thử lại” để làm lại.' });
      say({ role: 'user', text: probeStep(lesson.code, probeAt).options[Number(choice)] });
      const turn = probeTurn(lesson.code, probeAt, Number(choice));
      say({ role: 'bot', text: turn.text, actions: turn.index === null ? [['practice', 'Luyện thêm']] : [] });
      probeAt = turn.index;
      if (probeAt !== null) showProbe();
      return undefined;
    },
    point: (region) => {
      const experiment = context().experiment;
      if (!region) {
        pointAtFigure();
        return say({
          role: 'bot',
          text: experiment?.parts?.length ? 'Chọn một vùng, mình viền đúng vùng đó trên hình.' : `Nhìn phần hình vừa được viền: ${lesson?.anchor?.guide?.[0] || 'đọc nhãn trước, số sau'}.`,
          actions: (experiment?.parts || []).map(([label, , code]) => [`point:${code}`, label])
        });
      }
      const [label, value] = experiment?.parts?.find(([, , code]) => code === region) || [];
      if (!label) return undefined;
      point?.(region);
      return say({ role: 'bot', text: `Vùng đang viền là “${label}”${value === null ? '. Tự đếm vùng này trước khi chốt.' : `: ${value} trên ${experiment.outOf}.`}` });
    },
    symbols: () => say({ role: 'bot', text: `Ký hiệu của bài: ${(lesson.navigate.symbols || []).join('; ')}.` }),
    full: () => (locked(context())
      ? say({ role: 'bot', text: 'Bạn đang tự làm nên mình chưa mở lời giải.' })
      : say({ role: 'bot', text: 'Lời giải theo dữ kiện đang xem:', detail: fullExplanation(lesson, context().experiment), meta: 'Đã xem lời giải' })),
    hint: () => say({ role: 'bot', text: 'Nhận gợi mở thì lượt đang làm không còn tính là tự làm. Bạn muốn nhận không?', actions: [['hint-yes', 'Nhận gợi mở'], ['hint-no', 'Tự làm tiếp']] }),
    'hint-yes': () => { assist?.(); say({ role: 'bot', text: `Nhìn vào đâu: ${lesson.anchor.guide[0]}. Đề đang hỏi nhóm nào?`, meta: 'Lượt này có hỗ trợ' }); },
    'hint-no': () => say({ role: 'bot', text: 'Được. Làm xong rồi hỏi lại mình.' }),
    apply: () => (locked(context()) ? undefined : askCheck()),
    review: () => openReview?.(),
    practice: () => openPractice?.()
  };

  log.addEventListener('click', ({ target }) => {
    const act = target.closest('[data-act]')?.dataset.act;
    if (!act || !lesson) return;
    const [name, arg] = act.split(':');
    ACTIONS[name]?.(arg);
  });

  const chip = (id) => {
    say({ role: 'user', text: CHIPS.find(([key]) => key === id)[1] });
    const current = context();
    askedKey = contextKey(current);
    if (id === 'figure' && lesson) return ACTIONS.point();
    if (foundation) return say({ role: 'bot', ...offline(CHIPS.find(([key]) => key === id)[1], current) });
    const probing = lesson && PROBES[lesson.code] && !locked(current);
    const actions = [
      ...(probing && id === 'wrong' ? [['probe', 'Kiểm tra bằng câu nhỏ']] : []),
      ...(lesson && !locked(current) && id !== 'retry' ? [['review', 'Xem lại bước này'], ['practice', 'Luyện thêm']] : []),
      ...(lesson && step === 'S' && id !== 'retry' ? [['hint', 'Xin một gợi mở']] : [])
    ];
    say({ role: 'bot', text: chipReply(id, { lesson, step, wrong, locked: locked(current), seeing: seeing(current) }), actions });
    if (id === 'figure') pointAtFigure();
    if (id === 'retry' && probing) return ACTIONS.probe();
    if (id === 'retry' && lesson && !locked(current)) askCheck();
    return undefined;
  };

  const sync = () => {
    const current = context();
    if (contextKey(current) !== seenKey) { seenKey = contextKey(current); revision += 1; }
    const about = seeing(current);
    find('[data-seeing]').textContent = about;
    // Tóm tắt luôn thấy được, kể cả khi khung che đề trên điện thoại.
    find('[data-about]').textContent = `Đang xem: ${about.replace(/^Đang đọc: /, '').slice(0, 60)}${about.length > 72 ? '…' : ''}`;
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
