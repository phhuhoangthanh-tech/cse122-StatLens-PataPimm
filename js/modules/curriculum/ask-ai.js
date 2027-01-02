/**
 * Lenzy AI: trợ giảng duy nhất của giáo trình, mở từ nút nổi (CH00 và LENS).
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
import { variantCheck } from './ask-check.js';
import { show, reason, clubChoice, statusText, changeText, changeFacts, hasPrivateData } from './ask-reason.js';
import { clubFacts, clubsOf, topicOf, twiceReply, wrongLabels } from './ask-work.js';

const STEP_NAMES = { L: 'Xác định', E: 'Khám phá', N: 'Lý thuyết', S: 'Vận dụng' };
export const LOCAL_LABEL = 'Gợi ý có sẵn • tính theo quy tắc, không gọi AI';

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
/** Mỗi bài một đoạn hội thoại, chỉ giữ trong phiên; không lấy đoạn của bài khác làm ngữ cảnh. */
export const readThread = (userId, lessonId, store = sessionStorage) => {
  const list = readJson(store, historyKey(userId))?.[lessonId];
  return Array.isArray(list) ? list.filter((m) => m && typeof m.text === 'string') : [];
};
export function writeThread(userId, lessonId, list, store = sessionStorage) {
  const all = readJson(store, historyKey(userId)) || {};
  if (list.length) all[lessonId] = list.slice(-LIMIT);
  else delete all[lessonId];
  try { store.setItem(historyKey(userId), JSON.stringify(all)); } catch { /* hết dung lượng: vẫn hỏi được, chỉ không lưu */ }
}

/** Ghi chú tự nguyện từ câu trả lời: chỉ trên máy này, tách theo tài khoản và bài. */
export const notesKey = (userId) => `statlens_ask_notes:${userId || 'guest'}`;
export const readNotes = (userId, lessonId, store = localStorage) => {
  const list = readJson(store, notesKey(userId))?.[lessonId];
  return Array.isArray(list) ? list.filter((n) => n && typeof n.text === 'string') : [];
};
/** Trả false khi bộ nhớ không ghi được, để không báo “đã lưu” sai. */
export function saveNote(userId, lessonId, text, store = localStorage) {
  const clean = String(text).trim().slice(0, 1000);
  if (!clean) return false;
  const all = readJson(store, notesKey(userId)) || {};
  all[lessonId] = [...readNotes(userId, lessonId, store), { text: clean, at: new Date().toISOString() }].slice(-20);
  try { store.setItem(notesKey(userId), JSON.stringify(all)); } catch { return false; }
  return readNotes(userId, lessonId, store).at(-1)?.text === clean;
}

const FILLER = new Set('la gi the nao cua mot hai cho minh ban ve va thi co khi sao nhu duoc khong hay giai thich nghia dinh khai niem em toi voi'.split(' '));
/** Thẻ ôn nói đúng khái niệm đang hỏi (“… là gì”), để còn trả lời được khi AI trực tuyến lỗi. Khái niệm quá chung thì trả null. */
export function cardFor(question, cards = [], chapterId = 0) {
  const asked = plain(question);
  if (!/la gi|nghia la|khai niem|dinh nghia|khi nao|khac nhau|phan biet/.test(asked)) return null;
  const words = asked.split(/[^a-z0-9]+/).filter(Boolean);
  while (words.length && FILLER.has(words[0])) words.shift();
  while (words.length && FILLER.has(words.at(-1))) words.pop();
  // “co” vừa là “biến cố” vừa là từ đệm: chỉ cắt ở hai đầu.
  const phrase = words.join(' ');
  if (words.length < 2) return null;
  const front = (c) => ` ${plain(c.front).split(/[^a-z0-9]+/).join(' ')} `;
  const hits = cards.filter((c) => front(c).includes(` ${phrase} `));
  if (!hits.length || hits.length > 3) return null;
  return hits.sort((a, b) => (b.chapterId === chapterId) - (a.chapterId === chapterId) || a.front.length - b.front.length)[0];
}

/** Chỉ nói điều biết chắc: trang tự ngừng chờ khác với dịch vụ báo lỗi; mất kết nối thì chưa rõ do bên nào. */
const FAILURES = {
  timeout: 'trang đã chờ lâu mà chưa nhận được phản hồi', 'http-504': 'dịch vụ AI xử lý quá lâu nên tự ngừng (mã 504)', 'rate-limited': 'đã hết lượt hỏi tạm thời, chờ một phút',
  network: 'không kết nối được, có thể do mạng hoặc do dịch vụ AI', forbidden: 'dịch vụ AI từ chối yêu cầu từ trang này (mã 403)', 'bad-request': 'dịch vụ AI không nhận nội dung này (mã 400)',
  'empty-response': 'dịch vụ AI trả về phản hồi rỗng', 'stream-error': 'dịch vụ AI bị ngắt khi vừa bắt đầu trả lời'
};
const failureOf = (reason = '') => FAILURES[reason] || (/^http-/.test(reason) ? `dịch vụ AI báo lỗi (mã ${reason.slice(5)})` : 'dịch vụ AI đang lỗi');
/** Phần đã đủ câu của một câu trả lời bị ngắt; không để công thức hở dấu $. */
export function wholePart(text) {
  const ends = [...text.matchAll(/[.!?](?=\s|$)|\n/g)].map((m) => m.index + 1).reverse();
  return text.slice(0, ends.find((i) => text.slice(0, i).split('$').length % 2 === 1) ?? 0).trim();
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

/** Cách giải của một lượt, chụp theo dữ kiện lúc hỏi: đổi thanh trượt sau đó không sửa tin cũ. */
export function howOf(lesson, experiment) {
  const c = lesson.anchor;
  const change = experiment?.open && experiment.change && !experiment.change.now.err ? experiment.change : null;
  return {
    data: experiment?.given || c.s,
    columns: change ? ['Đại lượng', 'Đề gốc', 'Đang thử'] : ['Đại lượng', 'Giá trị'],
    table: change
      ? [...change.now.rows.map(([k, v], i) => [k, show(change.base.rows[i]?.[1] ?? ''), show(v)]), [change.yName, show(change.base.y), show(change.now.y)]]
      : experiment?.open ? experiment.rows || [] : [],
    parts: experiment?.open ? (experiment.parts || []).map(([label, value]) => [label, value]).filter(([, v]) => v !== null) : [],
    reading: c.guide[0],
    reason: c.guide[1],
    condition: (lesson.navigate.assumptions || []).join(' '),
    takeaway: change?.rule || c.limit || ''
  };
}

const howHtml = (m) => {
  const h = m.how;
  const line = (label, text) => (text ? `<p><strong>${label}:</strong> ${escapeHtml(text)}</p>` : '');
  const table = h?.table?.length ? `<div class="table-wrap"><table class="data-table lenzy-table"><thead><tr>${h.columns.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join('')}</tr></thead><tbody>${h.table.map((row) => `<tr>${row.map((v) => `<td>${escapeHtml(String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const steps = m.detail?.length ? `<ul class="lens-list">${m.detail.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>` : '';
  if (!h && !steps) return '';
  return `<details class="lenzy-how"><summary>Xem cách Lenzy giải</summary>${line('Dữ kiện', h?.data)}${table}${steps}${line('Vì sao', h?.reason)}${line('Điều kiện', h?.condition)}${line('Ghi nhớ', h?.takeaway)}</details>`;
};

/** Gọi AI chỉ có ở tin mới nhất: nút ở tin cũ sẽ gửi nhầm câu hỏi khác. */
const CALLS = ['retry', 'live'];
const bubble = (m, index, list = [], data = '') => {
  // Dòng ghi chú “dữ kiện đã đổi” không làm mất nút của câu trả lời mới nhất.
  const latest = m === list.findLast((x) => x.role === 'bot');
  if (m.role === 'user') return `<div class="chat-user">${escapeHtml(m.text)}</div>`;
  return `<div class="chat-bot">${m.markdown ? formatSafeMentorMarkdown(m.text.replace(/\$(\d+(?:[.,]\d+)?)\$/g, '$1')) : `<p>${escapeHtml(m.text).replace(/\n\n/g, '</p><p>')}</p>`}
    ${(m.formulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
    ${howHtml(m)}
    ${m.cut ? '<p class="sv-hint">AI bị ngắt giữa chừng nên câu trả lời chưa trọn. Mình chỉ giữ phần đã đủ câu.</p>' : ''}
    ${m.meta ? `<div class="tutor-stream-meta">${escapeHtml(m.meta)}</div>` : ''}
    <div class="ask-actions">${(m.actions || []).filter(([act]) => latest || !CALLS.includes(act)).map(([act, label]) => `<button type="button" class="btn btn-soft btn-sm" data-act="${escapeHtml(act)}">${escapeHtml(act === 'retry' && data ? `${label} · ${data}` : label)}</button>`).join('')}${index === undefined || m.role !== 'bot' || m.noSave ? '' : `<button type="button" class="btn btn-soft btn-sm" data-note-from="${index}">Lưu kiến thức</button>`}${latest && m.how ? `${m.understood ? '<span class="sv-hint">Bạn đã báo là hiểu.</span>' : '<button type="button" class="btn btn-soft btn-sm" data-act="got">Đã hiểu</button>'}<button type="button" class="btn btn-soft btn-sm" data-act="other">Giải thích cách khác</button>` : ''}</div></div>`;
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
  point, openReview, openPractice, assist, onState, adapter = streamMentorResponse, config: fixedConfig = null,
  foundation = null
}) {
  const threadId = lesson?.id || (foundation ? `ch00-${foundation.id}` : 'ch00');
  const scopeName = lesson ? `Bài ${lesson.code} · bước ${step}` : foundation ? `Bài nền ${foundation.id}: ${foundation.title}` : 'CH00 · Khởi động';
  const latest = lesson && user && (getStudentProgress(user.id).lens?.attempts || []).find((a) => a.lessonId === lesson.id);
  const wrong = latest && !latest.isCorrect ? latest : null;
  const error = wrong ? { type: wrong.errorType || 'Chưa đúng', dims: failedDimensions(wrong.rubric) } : null;
  const legacy = [
    ...(readJson(sessionStorage, `statlens_tutor_${user?.id}`) || []),
    // Bản trước lưu hội thoại dài hạn: vẫn xem lại được, không ghi thêm.
    ...readThread(user?.id, threadId, localStorage)
  ];
  let thread = readThread(user?.id, threadId);
  let hints = 0;
  let askedKey = '';
  let check = newCheck();
  /** 0 là câu tự kiểm soạn sẵn của bài; từ 1 là câu đổi dữ kiện. */
  let round = 0;
  let stream = null;
  let lastQuestion = '';
  let lastLive = false;
  let revision = 0;
  let seenKey = '';
  let probeAt = null;
  /** AI trực tuyến vừa lỗi thì trả lời tại chỗ một lúc, khỏi bắt người học chờ lại. */
  let downUntil = 0;
  /** Dữ kiện ở lần hỏi trước, cho “so với lần trước”. */
  let seen = null;

  const context = () => ({ ...mentorContext(), error, support: check.support });
  const general = () => find('#qm-scope').value === 'general';
  const service = () => fixedConfig || getMentorConfig(getDBSync());
  // Bộ trả lời giả phải tự khai; chỉ dịch vụ thật trả lời mới được gắn nhãn AI trực tuyến.
  const liveLabel = adapter.kind === 'mock' ? 'MOCK • bộ trả lời giả' : 'AI trực tuyến (LIVE)';
  const locked = (c) => step === 'S' || (c.experiment?.mode === 'check' && !c.experiment.open);

  body.innerHTML = `
    <div class="ask">
      <p class="lenzy-context" data-about></p>
      <div class="lenzy-scroll">
        <div class="ask-log" data-reply role="log" aria-live="polite" aria-label="Hội thoại với Lenzy"></div>
        <div class="ws-check" data-check-area></div>
        <div data-draft hidden>
          <label for="qm-note">Bản nháp ghi chú (sửa được trước khi lưu)</label>
          <textarea id="qm-note" class="form-control" rows="3" maxlength="1000"></textarea>
          <div class="ask-actions"><button type="button" class="btn btn-primary btn-sm" data-note-save>Lưu ghi chú</button>
            <button type="button" class="btn btn-secondary btn-sm" data-note-drop>Bỏ qua</button></div>
        </div>
        <p class="sv-hint m-0" data-note-status role="status"></p>
        <details data-notes hidden><summary>Ghi chú đã lưu</summary><ul class="lens-list"></ul></details>
        <details><summary>Tùy chọn và dữ liệu đang dùng</summary>
          <p class="sv-hint" data-seeing></p>
          <p class="sv-hint">${service().enabled
    ? 'Câu về số đang thử trả lời ngay trên máy; câu khác được gửi kèm dữ kiện bài tới dịch vụ AI. Đừng nhập thông tin cá nhân.'
    : `${OFFLINE_LABEL}. Trả lời theo quy tắc và nội dung bài, không phải mô hình AI tạo sinh.`}</p>
          <div class="ask-scope">
            <label for="qm-scope">Phạm vi</label>
            <select id="qm-scope" class="form-control"><option value="lesson">${escapeHtml(scopeName)}</option><option value="general">Hỏi chung, không đính dữ liệu bài</option></select>
          </div>
          <div class="ask-chips" role="group" aria-label="Gợi ý thao tác" data-chips>${CHIPS.map(([id, label]) => `<button type="button" class="sc-chip" data-chip="${id}">${label}</button>`).join('')}</div>
          <button type="button" class="btn btn-soft btn-sm" data-clear>Xóa hội thoại</button>
          <div class="ask-actions" data-confirm hidden><span>Xóa hẳn hội thoại của ${escapeHtml(scopeName)}?</span>
            <button type="button" class="btn btn-primary btn-sm" data-clear-yes>Xóa</button>
            <button type="button" class="btn btn-secondary btn-sm" data-clear-no>Giữ lại</button></div>
        </details>
        ${legacy.some((m) => m?.role === 'user') ? `<details class="ask-legacy"><summary>Hội thoại đã lưu trước đây (chỉ xem)</summary>${legacy.filter((m) => m?.text).map((m) => bubble({ role: m.role, text: m.text })).join('')}</details>` : ''}
      </div>
      <div class="lenzy-foot">
        <p class="lenzy-progress" data-busy role="status" aria-live="polite" hidden></p>
        <form novalidate>
          <label for="qm-q" class="lenzy-sr">Bạn chưa hiểu chỗ nào?</label>
          <textarea id="qm-q" class="form-control" rows="2" maxlength="1200" placeholder="Bạn chưa hiểu chỗ nào?" title="Enter để gửi, Shift+Enter để xuống dòng"></textarea>
          <div class="ask-actions">
            <button class="btn btn-primary btn-sm">Gửi</button>
            <button type="button" class="btn btn-secondary btn-sm" data-stop hidden>Dừng</button>
            <button type="button" class="btn btn-secondary btn-sm" data-again hidden>Thử lại</button>
          </div>
        </form>
      </div>
    </div>`;
  const find = (s) => body.querySelector(s);
  const input = find('#qm-q');
  const log = find('[data-reply]');
  const scroller = find('.lenzy-scroll');
  const draftId = `${user?.id}:${threadId}`;
  input.value = unsent.get(draftId) || '';

  const seeing = ({ experiment, reading, task }) => {
    if (step === 'S') return `${task?.label ? `Nhiệm vụ đang mở: ${task.label}. ` : ''}Gợi ý khóa tới khi nộp; vẫn hỏi được cách bấm máy.`;
    if (experiment) return `Đang đọc: ${experiment.title}${experiment.open ? '' : ' (chưa chốt, chỉ hướng dẫn cách đọc)'}. ${experiment.given}`;
    if (reading) return `Đang đọc: ${reading.title}`;
    if (foundation) return `Bài nền ${foundation.id}: ${foundation.title}. ${foundation.read()}`;
    return lesson ? `${lesson.title}. Mục tiêu: ${lesson.objectiveText}` : 'Phần khởi động: phép thử tung đồng xu và bản đồ 8 chương.';
  };

  /** Dữ kiện mà lần gọi lại sẽ dùng, ghi ngay trên nút. */
  const dataLabel = () => {
    const text = lesson && !general() ? statusText(lesson, context().experiment).slice(0, 60) : '';
    return text && text[0].toLowerCase() + text.slice(1);
  };
  const withData = (label) => [label, dataLabel()].filter(Boolean).join(' · ');
  /** Đổi số thì chỉ sửa chữ trên nút, không vẽ lại hội thoại đang đọc. */
  const paintData = () => {
    find('[data-again]').textContent = withData('Thử lại');
    log.querySelectorAll('[data-act="retry"]').forEach((b) => { b.textContent = withData('Gọi AI lại'); });
  };
  const offerAgain = (on) => { find('[data-again]').hidden = !on; paintData(); };
  /** Mạch hội thoại ở bước này, để câu hỏi nối tiếp không bị đọc rời. */
  const talkOf = (question) => {
    const asked = thread.filter((m) => m.role === 'user' && m.step === step).map((m) => m.text);
    if (asked.at(-1) === question) asked.pop();
    return { topic: topicOf(asked), earlier: asked.at(-1) || '', pending: thread.findLast((m) => m.role === 'bot')?.pending || '', guess: step === 'L' };
  };

  const draw = () => {
    // Đang đọc tin cũ thì giữ nguyên chỗ.
    const stick = !(scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > 40) || thread.at(-1)?.role === 'user';
    const top = scroller.scrollTop;
    log.innerHTML = thread.length ? thread.map((m, i, list) => bubble(m, i, list, dataLabel())).join('')
      : `<div class="chat-bot"><p>Chào bạn, mình là Lenzy. ${lesson ? `Mình đang xem cùng bạn bài “${escapeHtml(lesson.title)}”.` : 'Hỏi mình điều đầu tiên làm bạn khựng lại nhé.'}</p></div>`;
    renderKatexIn(log);
    // Câu trả lời dài thì đưa phần đầu của nó lên, không nhảy xuống cuối.
    const answer = thread.at(-1)?.role === 'bot' ? log.lastElementChild : null;
    scroller.scrollTop = !stick ? top : answer ? answer.offsetTop : scroller.scrollHeight;
  };
  /** Một dòng tiến trình, chỉ ghi việc đã thật sự xảy ra ở lượt đang hỏi. */
  let steps = [];
  const progress = (...parts) => {
    const box = find('[data-busy]');
    box.textContent = parts.filter(Boolean).join(' · ');
    box.hidden = !box.textContent;
  };
  const say = (message) => {
    // Mỗi câu ghi kèm bản dữ kiện để đọc lại không nhầm với số hiện tại.
    const about = message.role === 'bot' ? context().experiment?.label : '';
    thread = [...thread, { ...message, step, ...(about ? { meta: [message.meta, `Theo: ${about}`].filter(Boolean).join(' · ') } : {}) }].slice(-LIMIT);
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
    const talk = talkOf(question);
    // Đang được mời sửa lại phép tính thì “55 − 20” là bài làm, không phải câu hỏi bấm máy.
    if (need === 'keys' && !talk.pending) {
      const keys = keySteps(question);
      return { text: 'Bấm lần lượt trong “Tính nhanh”:', detail: keys.map((k, i) => `${i + 1}. Phím ${k.label} (${k.name})`), meta: 'Mình không tính hộ kết quả' };
    }
    if (locked(current)) {
      return need === 'solution' ? { text: 'Bạn đang tự làm nên mình chưa mở lời giải. Chốt câu trả lời trước, hoặc xin một câu gợi mở.', actions: step === 'S' ? [['hint', 'Xin một gợi mở (tính là có hỗ trợ)']] : [] } : null;
    }
    const reasoned = reason(question, { lesson, experiment: current.experiment, seen, talk });
    if (reasoned) return reasoned;
    // Ba câu gợi ý ở bước L.
    if (step === 'L' && /de dang hoi gi/.test(text)) return { text: `Đề đang hỏi: ${lesson.locate.decisionQuestion}` };
    if (step === 'L' && /du kien nao|bat dau tu dau/.test(text)) return { text: `Dữ kiện mở đầu: ${lesson.anchor.s}\n\nBắt đầu nhìn vào: ${lesson.anchor.guide[0]}.` };
    // “Tại sao?” trống, không có thay đổi nào để nói, thì hỏi lại một câu.
    if (need === 'vague' || /^(vi sao|tai sao)( lai)?( vay| the| nhi)?[\s?!.]*$/.test(text)) return { text: 'Bạn đang vướng ở đâu: đề hỏi gì, một ký hiệu, một vùng trên hình hay một bước tính?', actions: [['point', 'Chỉ trên hình'], ['symbols', 'Giải nghĩa ký hiệu'], ...(PROBES[lesson.code] ? [['probe', 'Hỏi từng bước']] : [])] };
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
    if (need === 'apply') return { text: `Tình huống mới, bạn tự chọn trước: ${checkNow().text}`, actions: [['apply', 'Chọn đáp án']] };
    const number = numberReply(text, current.experiment);
    if (number) return { text: number, actions: [['full', 'Mở lời giải đầy đủ'], ...(PROBES[lesson.code] ? [['probe', 'Kiểm tra bằng câu nhỏ']] : [])] };
    if (need === 'symbol') return { text: `Ký hiệu của bài: ${(lesson.navigate.symbols || []).join('; ')}.`, actions: [['review', 'Xem lại bước này']] };
    if (need === 'solution') return { text: 'Lời giải đầy đủ gồm dữ kiện, cách đọc hình, điều kiện và phép tính.', actions: [['full', 'Mở lời giải đầy đủ']] };
    if (need === 'practice') return { text: 'Mình chuyển bạn sang bộ luyện thêm của bài này khi bạn bấm.', actions: [practice] };
    if (need === 'confused' && PROBES[lesson.code]) return { text: `${PROBES[lesson.code].why} Trả lời một câu nhỏ, mình chọn bước tiếp theo từ đó.`, actions: [['probe', 'Hỏi tôi']] };
    return null;
  };

  const offline = (question, current, label = OFFLINE_LABEL) => {
    const answer = rules(question, current);
    return { ...answer, meta: [label, answer.meta].filter(Boolean).join(' · ') };
  };
  const rules = (question, current) => {
    const ready = taught(question, current);
    if (ready) return ready;
    const card = !locked(current) && cardFor(question, getDBSync()?.flashcards, lesson?.chapterId);
    if (card) return { text: `Thẻ ôn gần nhất (Chương ${card.chapterId}): ${card.front}\n\n${card.back}` };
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
    if (stream) {
      progress('Đã dừng');
      offerAgain(true);
      onState?.('');
    }
    stream?.abort();
    stream = null;
    busy(false);
  };

  const RETRY = ['retry', 'Gọi AI lại'];
  const withRetry = (answer) => ({ ...answer, actions: [...(answer.actions || []), RETRY] });
  /** Bài hai CLB, và khung đang mở có cho biết cả ba số. */
  const isClubs = (current) => lesson?.code === '1.2' && !general() && Boolean(current.experiment?.change || !current.experiment);
  const states = ({ experiment }) => ({ now: clubsOf(experiment?.change?.now), base: clubsOf(experiment?.change?.base) });

  const reply = async (question, { live = false, retry = false } = {}) => {
    // Enter liên tiếp cùng một câu khi còn đang chờ thì không gửi trùng.
    if (stream && question === lastQuestion && contextKey(context()) === askedKey) return undefined;
    stop();
    progress();
    [lastQuestion, lastLive] = [question, live];
    offerAgain(false);
    const current = context();
    askedKey = contextKey(current);
    const config = service();
    const shared = !general();
    /** Lỗi của AI nói một lần, kèm một nút gọi lại; lời giải tại chỗ vẫn giữ. */
    const failed = (reason) => {
      onState?.('error');
      // Người học bấm xin AI sau khi đã có câu trả lời tại chỗ: đừng in lại câu đó.
      if (live) { progress(); return say({ role: 'bot', text: `AI trực tuyến chưa trả lời được: ${failureOf(reason)}. Gợi ý phía trên vẫn dùng được.`, noSave: true, actions: [RETRY] }); }
      progress(`Đang dùng gợi ý có sẵn: ${failureOf(reason)}`);
      return say({ role: 'bot', ...withRetry(offline(question, current)) });
    };
    try {
      const ready = !live && taught(question, current);
      // Trả lời tại chỗ thì hiện ngay, không dựng tiến trình giả.
      const local = (answer) => {
        const asks = (answer.actions || []).some(([a]) => ['point', 'neither'].includes(a)) || answer.pending;
        say({ role: 'bot', ...answer, ...(shared && lesson && !locked(current) && !asks ? { how: howOf(lesson, current.experiment) } : {}) });
        progress('Đã trả lời');
        onState?.('done');
      };
      if (!config.enabled) return local(offline(question, current));
      if (locked(current) || ready) {
        const answer = offline(question, current, LOCAL_LABEL);
        // Người học muốn nghe thêm thì tự bấm; không tự gửi.
        const more = !locked(current) && shared && lesson ? [['live', 'Nhờ AI trực tuyến giải thích']] : [];
        return local({ ...answer, actions: [...(answer.actions || []), ...more] });
      }
      if (!live && !retry && Date.now() < downUntil) return local(withRetry(offline(question, current, 'AI trực tuyến vừa lỗi • đang dùng gợi ý có sẵn')));
      const own = new AbortController();
      stream = own;
      busy(true);
      const change = shared ? current.experiment?.change : null;
      const moved = change && !change.now.err && !change.base.err ? statusText(lesson, current.experiment) : '';
      steps = [shared && lesson ? `Đã nhận dữ kiện bài ${lesson.code}` : '', moved === 'Đang xem đề gốc' ? '' : moved];
      progress(...steps, 'Đang chờ trợ giảng');
      onState?.('busy');
      // Rời trang khi đang chờ thì hủy, không gắn phản hồi vào nơi khác.
      globalThis.window?.addEventListener?.('hashchange', stop, { signal: own.signal });
      const send502 = async (request) => {
        const first = await adapter(request);
        // 502 trả về gần như ngay và thường qua ở lần sau.
        return first?.fallbackReason === 'http-502' && !request.signal?.aborted ? adapter(request) : first;
      };
      const result = await askRemote({
        adapter: send502,
        context,
        endpoint: config.endpoint,
        signal: own.signal,
        onDelta: () => {
          if (stream !== own) return;
          progress(...steps, 'Đang soạn lời giải');
          onState?.('receiving');
        },
        payload: buildSafeRemotePayload({
          question, mode: needOf(plain(question)) === 'error' ? 'diagnose' : 'socratic', assessmentMode: 'practice', db: getDBSync(), stream: true,
          chapterId: shared ? lesson?.chapterId : null, lessonId: shared ? lesson?.id || '' : '',
          history: shared ? thread.filter((m) => m.step === step && !m.noSave && !hasPrivateData(m.text, user?.name)).slice(0, -1).slice(-8).map(({ role, text }) => ({ role, text })) : [],
          live: shared ? [changeText(current.experiment), isClubs(current) && current.experiment ? clubFacts(current.experiment.change.now) : '', contextText(buildTutorContext({ lesson, step, context: current, revision }))].filter(Boolean).join(' ') : ''
        }),
        localFallback: () => offline(question, current)
      });
      if (stream !== own || body.isConnected === false) return undefined; // đã dừng, hỏi câu khác, đổi bối cảnh hoặc rời trang
      stream = null;
      own.abort(); // gỡ listener rời trang
      busy(false);
      if (!result) { progress('Đã dừng'); onState?.(''); return undefined; } // dữ kiện đã đổi trong lúc chờ
      if (result.blocked) {
        progress('Đã trả lời');
        onState?.('done');
        return say({ role: 'bot', text: result.text, meta: liveLabel, noSave: true });
      }
      if (result.source !== 'gemini' || !result.text) {
        downUntil = Date.now() + 60000;
        return failed(result.fallbackReason);
      }
      const text = result.truncated ? wholePart(result.text) : result.text;
      if (!text) return failed('stream-error');
      downUntil = 0;
      const ok = verifyAnswer(text, grounds(question, current)).ok && !(isClubs(current) && wrongLabels(text, states(current)).length);
      if (!ok) {
        progress('Chưa kiểm chứng được câu trả lời trực tuyến');
        onState?.('error');
        // Thay bằng số của bộ tính trong trang, không dùng số nào của câu vừa bỏ.
        const rows = current.experiment?.open ? current.experiment.rows || [] : [];
        return say({
          role: 'bot',
          text: `Câu trả lời của AI có số không khớp hoặc gắn sai nhóm so với bộ tính và bài học nên mình đã bỏ.\n\n${rows.length ? 'Bộ tính với dữ kiện đang xem:' : 'Chưa có kết quả nào của bộ tính đang mở; bạn chốt một dự đoán hoặc hỏi rõ dữ kiện cần tính.'}`,
          detail: rows.map(([k, v]) => `${k} = ${v}`),
          actions: lesson ? [['full', 'Mở lời giải đầy đủ'], ['review', 'Xem lại bước này']] : [],
          meta: OFFLINE_LABEL,
          noSave: true
        });
      }
      const source = shared && lesson ? ` · Đối chiếu: Bài ${lesson.code} “${lesson.title}”` : '';
      // Chỉ đối chiếu con số, không nói là đã kiểm cả lời giải.
      progress(...(result.truncated ? [] : ['Đã trả lời', /\d/.test(text) ? 'đã đối chiếu con số, chưa kiểm toàn bộ lời giải' : '']));
      onState?.('done');
      return say({ role: 'bot', text, markdown: true, meta: `${liveLabel}${source}`, ...(result.truncated ? { cut: true, noSave: true, actions: [RETRY] } : {}), ...(shared && lesson ? { how: howOf(lesson, current.experiment) } : {}) });
    } catch {
      busy(false);
      stream = null;
      progress();
      onState?.('error');
      return say({ role: 'bot', text: 'Chưa tạo được gợi ý. Bài làm của bạn vẫn giữ nguyên.', noSave: true, actions: [RETRY] });
    }
  };

  /** Mọi thứ câu trả lời được phép lấy số: câu hỏi, dữ kiện đang xem và nội dung bài. */
  const grounds = (question, current) => {
    const { given = '', rows = [], parts = [], outOf = '', atBase = true } = current.experiment || {};
    // Đã đổi dữ kiện thì số của đề gốc không còn được coi là đúng.
    const { s: story, reveal, steps, ...method } = lesson?.anchor || {};
    return [
      question, given, outOf, JSON.stringify([rows, parts.map(([, v]) => v)]), current.task?.prompt || '', changeFacts(current.experiment).join(' '),
      isClubs(current) && current.experiment ? `${clubFacts(current.experiment.change.now)} ${clubFacts(current.experiment.change.base)}` : '',
      ...(general() || !lesson ? [] : [lesson.code, JSON.stringify([method, lesson.navigate, atBase ? [story, reveal, steps] : ''])])
    ];
  };

  const ask = (question) => {
    say({ role: 'user', text: question });
    reply(question).then(() => { seen = context().experiment?.change?.now ?? seen; });
  };
  /** Như lệnh clear: bỏ đoạn đang chat và bắt đầu đoạn mới. Ghi chú đã lưu và hội thoại cũ không bị đụng. */
  const clear = () => {
    stop();
    thread = [];
    writeThread(user?.id, threadId, thread);
    [hints, round, askedKey, lastQuestion, probeAt, seen, downUntil] = [0, 0, '', '', null, null, 0];
    check = newCheck();
    unsent.delete(draftId);
    input.value = '';
    input.style.height = 'auto';
    progress();
    onState?.('');
    offerAgain(false);
    find('[data-draft]').hidden = true;
    find('[data-note-status]').textContent = '';
    startButton();
    draw();
    input.focus();
  };
  const send = () => {
    const question = input.value.trim();
    if (!question) { input.focus(); return; }
    if (/^\/?(clear|cls)$|^xoa (doan )?chat$/.test(plain(question))) { clear(); return; }
    // Giữ nguyên câu trong ô để người học sửa.
    if (hasPrivateData(question, user?.name)) {
      say({ role: 'note', text: 'Câu hỏi có vẻ chứa email, số điện thoại, mã sinh viên, tên hoặc khóa bí mật. Bạn bỏ phần đó rồi gửi lại; chưa có gì được gửi đi.' });
      return;
    }
    // Enter lặp cùng một câu khi còn đang chờ: không nhân đôi câu hỏi.
    if (stream && question === lastQuestion && contextKey(context()) === askedKey) { input.value = ''; return; }
    input.value = '';
    unsent.delete(draftId);
    ask(question);
  };

  const checkNow = () => (round && variantCheck(lesson, round)) || checkQuestion(lesson);
  const startButton = () => {
    find('[data-check-area]').innerHTML = !lesson || locked(context()) ? '' : `<button type="button" class="btn btn-soft btn-sm" data-check-start>${round ? 'Làm câu khác' : 'Thử một câu tự kiểm'}</button>`;
  };
  const askCheck = () => {
    const q = checkNow();
    find('[data-check-area]').innerHTML = `<fieldset class="lab-changed"><legend>${escapeHtml(q.text).replace(/\n\n/g, '<br><br>')}</legend>
      ${q.options.map((o) => `<button type="button" class="btn btn-secondary" data-option="${o.id}">${escapeHtml(o.text)}</button>`).join('')}</fieldset>
      <div data-check-reply aria-live="polite"></div>
      <button type="button" class="btn btn-secondary btn-sm" data-check-close>Đóng câu hỏi</button>`;
    find('[data-option]').focus();
  };
  const answerCheck = (button) => {
    const turn = checkTurn(check, lesson, Number(button.dataset.option));
    check = turn.state;
    find('[data-check-reply]').innerHTML = `<p><strong class="${turn.reply.ok ? 'ok' : 'bad'}">${turn.reply.ok ? '✓' : '✗'}</strong> ${escapeHtml(turn.reply.text)}</p>
      ${turn.reply.example ? `<p class="lens-callout-box">${escapeHtml(turn.reply.example)}</p>` : ''}`;
    button.setAttribute('aria-pressed', 'true');
    if (!turn.reply.ok) return;
    // Đúng thì đóng câu hỏi ngay, kết quả chuyển vào hội thoại.
    const q = checkNow();
    round += 1;
    check = { ...newCheck(), support: check.support };
    startButton();
    say({ role: 'bot', text: `✓ ${turn.reply.text}\n\nĐáp án: ${q.options.find((o) => o.id === 0).text}.${q.why ? ` ${q.why}` : ''}`, actions: [['another', 'Làm câu khác']] });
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
    another: () => (locked(context()) ? undefined : askCheck()),
    retry: () => ACTIONS.live(),
    twice: (choice) => {
      say({ role: 'user', text: choice === '2' ? 'Hai lần' : 'Một lần' });
      return say({ role: 'bot', ...twiceReply(choice, clubsOf(context().experiment?.change?.now)), meta: LOCAL_LABEL });
    },
    review: () => openReview?.(),
    practice: () => openPractice?.(),
    // Chỉ là phản hồi: không tính điểm, không ghi Error DNA.
    got: () => {
      const target = thread.findLast((m) => m.role === 'bot');
      thread = thread.map((m) => (m === target ? { ...m, understood: true } : m));
      writeThread(user?.id, threadId, thread);
      draw();
    },
    // Cùng dữ kiện của lượt đó, đổi giữa nhìn hình và nhìn phép tính.
    other: () => {
      const last = thread.findLast((m) => m.role === 'bot');
      if (!last?.how || locked(context())) return undefined;
      const { how } = last;
      const figure = last.view !== 'figure';
      return say({
        role: 'bot',
        how,
        view: figure ? 'figure' : 'numbers',
        meta: LOCAL_LABEL,
        text: figure
          ? `Thử nhìn từ hình thay vì công thức: ${how.reading}.${how.parts.length ? ` Trên hình: ${how.parts.map(([k, v]) => `${k} có ${v}`).join('; ')}.` : ''}\n\n${how.reason}.`
          : `Giờ nhìn bằng phép tính trên cùng dữ kiện. ${how.data}`,
        detail: figure ? [] : how.table.map(([k, ...values]) => `${k}: ${values.join(' → ')}`)
      });
    },
    neither: () => say({ role: 'bot', ...clubChoice('neither', context().experiment), meta: LOCAL_LABEL }),
    notboth: () => say({ role: 'bot', ...clubChoice('notboth', context().experiment), meta: LOCAL_LABEL }),
    // Tải lại trang thì câu hỏi cuối lấy từ hội thoại còn giữ.
    live: () => {
      const question = lastQuestion || thread.findLast((m) => m.role === 'user')?.text;
      return question && !locked(context()) ? reply(question, { live: true }) : undefined;
    }
  };

  const showNotes = () => {
    const notes = readNotes(user?.id, threadId);
    const box = find('[data-notes]');
    box.hidden = !notes.length;
    box.innerHTML = `<summary>Ghi chú đã lưu (${notes.length})</summary><ul class="lens-list">${notes.map((n) => `<li>${escapeHtml(n.text)}</li>`).join('')}</ul>`;
  };
  const closeDraft = (status) => {
    find('[data-draft]').hidden = true;
    find('#qm-note').value = '';
    find('[data-note-status]').textContent = status;
    input.focus();
  };
  find('[data-note-save]').addEventListener('click', () => {
    if (!saveNote(user?.id, threadId, find('#qm-note').value)) {
      find('[data-note-status]').textContent = 'Chưa lưu được: bản nháp trống hoặc bộ nhớ trình duyệt không ghi được.';
      return;
    }
    showNotes();
    closeDraft('Đã lưu ghi chú trên máy này.');
  });
  find('[data-note-drop]').addEventListener('click', () => closeDraft('Đã bỏ bản nháp, không lưu gì.'));

  log.addEventListener('click', ({ target }) => {
    const from = target.closest('[data-note-from]')?.dataset.noteFrom;
    if (from !== undefined) {
      const picked = thread[Number(from)];
      find('[data-draft]').hidden = false;
      find('#qm-note').value = [picked.text, ...(picked.detail || [])].join('\n').slice(0, 1000);
      find('[data-note-status]').textContent = '';
      find('#qm-note').focus();
      return;
    }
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
    if (contextKey(current) !== seenKey) { seenKey = contextKey(current); revision += 1; paintData(); }
    const about = seeing(current);
    find('[data-seeing]').textContent = about;
    // Tóm tắt luôn thấy được, kể cả khi khung che đề trên điện thoại.
    const state = statusText(lesson, current.experiment) || current.reading?.title || current.task?.label || '';
    find('[data-about]').textContent = lesson
      ? [`Bài ${lesson.code}`, STEP_NAMES[step], state.slice(0, 80)].filter(Boolean).join(' · ')
      : `Đang xem: ${about.replace(/^Đang đọc: /, '').slice(0, 60)}${about.length > 72 ? '…' : ''}`;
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
  find('[data-again]').addEventListener('click', () => reply(lastQuestion, { live: lastLive, retry: true }));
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
    writeThread(user?.id, threadId, thread, localStorage);
    find('.ask-legacy')?.remove?.();
    draw();
    confirm(false);
  });
  find('[data-chips]').addEventListener('click', (e) => {
    const id = e.target.closest('[data-chip]')?.dataset.chip;
    if (id) chip(id);
  });
  find('[data-check-area]').addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (button?.matches('[data-check-start]')) askCheck();
    else if (button?.matches('[data-check-close]')) startButton();
    else if (button?.matches('[data-option]')) answerCheck(button);
  });
  draw();
  showNotes();
  sync();
  input.focus({ preventScroll: true });
  return { sync, destroy: stop, clear };
}
