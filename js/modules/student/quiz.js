/**
 * Flashcard theo chương và bài thi thử 5 phút.
 * Thẻ đã thuộc và kết quả thi lưu trong tiến độ, lịch ôn thẻ lưu riêng; bài đang làm chỉ giữ trong phiên hiện tại.
 */
import { getStudentProgress, saveStudentProgress, recordExamResult } from '../../api.js';
import { escapeHtml, optionOrder, showToast, icon } from '../../main.js';
import { nextChapter } from './progress.js';
import { officialCards, CARD_META } from './flashcard-bank.js';
import { RATINGS, schedule, isDue, errorMatch, filterCards, pickSession, readSchedule, writeSchedule } from './flashcard-review.js';
import { getMicroLesson, getChapterMicroLessons } from '../curriculum/registry.js';

const EXAM_SECONDS = 300;

let deckId = null;
let lessonId = '';
let filterMode = 'all';
let shuffle = false;
let session = null; // { key, ids, rated: Map(cardId → mức) }
let cardIndex = 0;
let flipped = false;
let hinted = false;
let listMode = false;
let notice = '';
let lockedUntil = 0;

const MODES = { all: 'Tất cả', unknown: 'Chưa nhớ', due: 'Đến hạn ôn', error: 'Lỗi Error DNA' };
const when = (iso) => new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });

let exam = null; // { endsAt, current, answers, flags, result }
let timer = null;

export function renderQuiz(root, ctx, [chapterArg] = []) {
  const { user, db } = ctx;
  const chapters = db.chapters || [];
  const asked = Number(chapterArg);
  const start = chapters.some((c) => c.id === asked)
    ? asked
    : (deckId || nextChapter(getStudentProgress(user.id), chapters)?.id || 1);
  if (start !== deckId) openDeck(start);

  root.innerHTML = `
    <section class="sv-sheet" aria-labelledby="fc-title" id="fc-root"></section>
    <section class="sv-sheet" aria-labelledby="exam-title" id="exam-root"></section>`;
  renderCards(ctx);
  renderExam(ctx);
}

/* ---------- Flashcard ---------- */
function restart() {
  session = null;
  cardIndex = 0;
  flipped = false;
  hinted = false;
  notice = '';
}

function openDeck(id) {
  deckId = id;
  lessonId = '';
  restart();
}

function renderCards(ctx) {
  const { user, db } = ctx;
  const root = document.getElementById('fc-root');
  const cards = officialCards(db.flashcards);
  const progress = getStudentProgress(user.id);
  const known = new Set(progress.flashcardKnown || []);
  const now = Date.now();
  const data = {
    meta: CARD_META,
    known,
    entries: readSchedule(user.id),
    records: progress.errorRecords || [],
    lessonOf: (id) => getMicroLesson(id)?.id,
    now
  };
  const lessons = getChapterMicroLessons(deckId);
  const filter = { chapterId: deckId, lessonId, mode: filterMode };
  const matched = filterCards(cards, filter, data);
  const key = [user.id, deckId, lessonId, filterMode, shuffle].join('|');
  if (session?.key !== key) {
    session = { key, ids: pickSession(matched, { ...data, shuffle }), rated: new Map() };
    cardIndex = 0;
  }
  const deck = session.ids.map((id) => cards.find((c) => c.id === id)).filter(Boolean);
  if (cardIndex >= deck.length) cardIndex = 0;
  const card = deck[cardIndex];
  const done = deck.length > 0 && deck.every((c) => session.rated.has(c.id));
  const chapterCards = cards.filter((c) => c.chapterId === deckId);
  const knownInDeck = chapterCards.filter((c) => known.has(c.id)).length;
  const inScope = filterCards(cards, { chapterId: deckId, lessonId }, data);
  const nextDue = inScope.map((c) => data.entries[c.id]?.dueAt).filter((d) => d && Date.parse(d) > now).sort()[0];
  const dueNote = (c) => {
    const entry = data.entries[c.id];
    if (!entry) return known.has(c.id) ? 'Đã thuộc, chưa có lịch ôn' : 'Chưa có lịch ôn';
    return isDue(entry, now) ? `Đến hạn ôn từ ${when(entry.dueAt)}` : `Ôn lại lúc ${when(entry.dueAt)}`;
  };
  const errorNote = (c) => {
    const match = errorMatch(data.records, CARD_META[c.id], data.lessonOf);
    return match === 'code' ? 'Khớp lỗi đã lưu theo mã ngộ nhận.' : match === 'lesson' ? 'Khớp lỗi đã lưu chỉ theo bài.' : '';
  };
  const emptyReason = {
    all: 'Phạm vi này chưa có thẻ.',
    unknown: 'Bạn đã đánh dấu thuộc mọi thẻ trong phạm vi này.',
    due: 'Chưa có thẻ nào đến hạn ôn.',
    error: 'Không có lỗi Error DNA nào (kèm mã bài) khớp thẻ trong phạm vi này.'
  }[filterMode];

  const readOnly = () => {
    if (!user._readOnly && !user.impersonating) return false;
    showToast('Đang xem ở chế độ chỉ đọc, không lưu được.', 'warning');
    return true;
  };
  // Đọc lại tiến độ ngay trước khi ghi để không đè thay đổi của thẻ trình duyệt khác.
  const setKnown = (ids, value) => {
    const p = getStudentProgress(user.id);
    const set = new Set(p.flashcardKnown || []);
    ids.forEach((id) => (value ? set.add(id) : set.delete(id)));
    p.flashcardKnown = [...set];
    const saved = saveStudentProgress(user.id, p) !== false;
    if (!saved) showToast('Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn.', 'danger');
    return saved;
  };
  const rate = (rating) => {
    if (readOnly()) return false;
    const before = readSchedule(user.id)[card.id];
    const entry = schedule(Date.now(), rating.id);
    if (!writeSchedule(user.id, card.id, entry)) {
      showToast('Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn.', 'danger');
      return false;
    }
    if (!setKnown([card.id], rating.known)) {
      writeSchedule(user.id, card.id, before);
      return false;
    }
    session.rated.set(card.id, rating.id);
    notice = `Đã lưu “${rating.label}”: ôn lại sau ${rating.after}, lúc ${when(entry.dueAt)}.`;
    const order = deck.map((_, i) => (cardIndex + 1 + i) % deck.length);
    cardIndex = order.find((i) => !session.rated.has(deck[i].id)) ?? cardIndex;
    flipped = false;
    hinted = false;
    return true;
  };
  const move = (step) => {
    cardIndex = (cardIndex + step + deck.length) % deck.length;
    flipped = false;
    hinted = false;
    notice = '';
  };
  // Vẽ lại rồi trả tiêu điểm về đúng nút vừa dùng để không đứt thao tác bàn phím
  const redraw = (focusSelector) => {
    renderCards(ctx);
    if (focusSelector) document.querySelector(`#fc-root ${focusSelector}`)?.focus({ preventScroll: true });
  };

  const option = (value, current, label) => `<option value="${value}" ${value === current ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  const emptyView = `
    <p class="sv-empty">${emptyReason}${nextDue ? ` Giờ ôn gần nhất: ${when(nextDue)}.` : ''}</p>
    ${lessonId || filterMode !== 'all' ? '<p><button type="button" class="btn btn-primary" data-fc="clear">Bỏ lọc bài và chế độ</button></p>' : ''}`;
  const doneView = () => `
    <div class="fc-study">
      <p class="sv-empty" tabindex="-1" id="fc-done">Xong phiên: bạn đã ôn ${session.rated.size} thẻ. ${RATINGS.map((r) => `${r.label} ${[...session.rated.values()].filter((v) => v === r.id).length}`).join(', ')}.${nextDue ? ` Lần ôn gần nhất: ${when(nextDue)}.` : ''}</p>
      <div class="fc-controls"><button type="button" class="btn btn-primary" data-fc="again-session">Phiên mới</button></div>
    </div>`;
  const listView = () => `
    <dl class="fc-list">
      ${matched.map((c) => `
        <div class="${known.has(c.id) ? 'is-known' : ''}">
          <dt>${escapeHtml(c.front)}</dt>
          <dd><details><summary>Xem đáp án</summary><p>${escapeHtml(c.back)}</p></details><small>${escapeHtml(dueNote(c))}</small></dd>
          <button type="button" class="btn btn-secondary btn-sm" data-toggle="${escapeHtml(c.id)}" aria-pressed="${known.has(c.id)}">${known.has(c.id) ? 'Đã thuộc' : 'Đánh dấu thuộc'}</button>
        </div>`).join('')}
    </dl>`;
  const studyView = () => `
    <div class="fc-study">
      <button type="button" class="flip ${flipped ? 'is-flipped' : ''}" data-fc="flip" aria-label="${flipped ? 'Đáp án' : 'Câu hỏi'}: ${escapeHtml(flipped ? card.back : card.front)}. Bấm để lật.">
        <span class="flip-inner" aria-hidden="true">
          <span class="flip-face"><small>Câu hỏi</small><span>${escapeHtml(card.front)}</span><em>Tự nhẩm rồi bấm để lật</em></span>
          <span class="flip-face flip-back"><small>Đáp án</small><span>${flipped ? escapeHtml(card.back) : ''}</span><em>Bấm để xem lại câu hỏi</em></span>
        </span>
      </button>
      <div class="fc-hintline" aria-live="polite">${hinted && card.hint && !flipped ? escapeHtml(card.hint) : ''}${flipped ? escapeHtml(`${dueNote(card)}. ${errorNote(card)}`) : ''}</div>
      <div class="fc-controls" role="group" aria-label="${flipped ? 'Bạn nhớ thẻ này thế nào?' : 'Điều khiển thẻ'}">
        ${flipped
          ? RATINGS.map((r) => `<button type="button" class="btn ${r.known ? 'btn-primary' : 'btn-secondary'}" data-rate="${r.id}">${r.label} <small>(${r.after})</small></button>`).join('')
          : `<button type="button" class="btn btn-secondary" data-fc="hint" ${card.hint && !hinted ? '' : 'disabled'}>Gợi ý</button>
             <button type="button" class="btn btn-primary" data-fc="flip2">Lật thẻ</button>`}
      </div>
      <div class="fc-controls mt-2">
        <button type="button" class="btn btn-secondary btn-sm" data-fc="prev">Thẻ trước</button>
        <button type="button" class="btn btn-secondary btn-sm" data-fc="next">Thẻ sau</button>
      </div>
    </div>`;

  root.innerHTML = `
    <div class="sv-sheet-head">
      <h2 id="fc-title">Thẻ ghi nhớ</h2>
      <div class="flex wrap gap-2">
        <label class="sr-only" for="fc-chapter">Chọn chương</label>
        <select id="fc-chapter" class="form-control fc-select">
          ${db.chapters.map((c) => {
            const all = cards.filter((x) => x.chapterId === c.id);
            return option(c.id, deckId, `Chương ${c.id}. ${c.shortTitle} (thuộc ${all.filter((x) => known.has(x.id)).length}/${all.length})`);
          }).join('')}
        </select>
        <label class="sr-only" for="fc-lesson">Lọc theo bài</label>
        <select id="fc-lesson" class="form-control fc-select">
          ${option('', lessonId, 'Mọi bài trong chương')}
          ${lessons.map((l) => option(l.id, lessonId, `Bài ${l.code}. ${l.title}`)).join('')}
        </select>
        <label class="sr-only" for="fc-mode">Chế độ ôn</label>
        <select id="fc-mode" class="form-control fc-select">
          ${Object.entries(MODES).map(([value, label]) => option(value, filterMode, label)).join('')}
        </select>
        <label class="pick"><input type="checkbox" id="fc-shuffle" ${shuffle ? 'checked' : ''} /><span>Xáo trộn</span></label>
        <button type="button" class="btn btn-secondary btn-sm" data-fc="mode">${listMode ? 'Học từng thẻ' : 'Xem cả danh sách'}</button>
      </div>
    </div>
    <p class="sv-hint" role="status">${escapeHtml(notice)}</p>
    ${!(listMode ? matched : deck).length ? emptyView : listMode ? listView() : done ? doneView() : studyView()}
    <div class="fc-foot">
      <span>${!listMode && deck.length && !done ? `Thẻ ${cardIndex + 1}/${deck.length} của phiên, đã ôn ${session.rated.size}. ` : ''}Thuộc ${knownInDeck}/${chapterCards.length} thẻ của chương, ${cards.filter((c) => known.has(c.id)).length}/${cards.length} thẻ cả giáo trình.</span>
      ${knownInDeck ? '<button type="button" class="btn btn-secondary btn-sm" data-fc="reset">Học lại chương này</button>' : ''}
    </div>`;

  const onChange = (id, apply) => document.getElementById(id).addEventListener('change', (e) => {
    apply(e.target);
    redraw(`#${id}`);
  });
  onChange('fc-chapter', (el) => openDeck(Number(el.value)));
  onChange('fc-lesson', (el) => { lessonId = el.value; restart(); });
  onChange('fc-mode', (el) => { filterMode = el.value; restart(); });
  onChange('fc-shuffle', (el) => { shuffle = el.checked; restart(); });

  root.onclick = (e) => {
    const toggle = e.target.closest('[data-toggle]')?.dataset.toggle;
    if (toggle) {
      if (!readOnly()) setKnown([toggle], !known.has(toggle));
      redraw(`[data-toggle="${CSS.escape(toggle)}"]`);
      return;
    }
    const level = e.target.closest('[data-rate]')?.dataset.rate;
    const act = e.target.closest('[data-fc]')?.dataset.fc;
    // Nhấn kép: lượt thứ hai rơi vào thẻ kế thì bỏ qua.
    if ((!level && !act) || Date.now() < lockedUntil) return;
    if (level) {
      if (!flipped || !rate(RATINGS.find((r) => r.id === level))) return;
      lockedUntil = Date.now() + 400;
      const finished = deck.every((c) => session.rated.has(c.id));
      redraw(finished ? '#fc-done' : '.flip');
      return;
    }
    if (act === 'flip' || act === 'flip2') {
      flipped = !flipped;
      notice = '';
      // Đổi class trên thẻ đang có để hiệu ứng lật chạy, sau đó mới vẽ lại các nút
      if (flipped) root.querySelector('.flip-back > span').textContent = card.back;
      root.querySelector('.flip').classList.toggle('is-flipped', flipped);
      setTimeout(() => redraw(act === 'flip' ? '.flip' : '[data-rate="good"]'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
      return;
    }
    if (act === 'mode') listMode = !listMode;
    if (act === 'hint') hinted = true;
    if (act === 'prev') move(-1);
    if (act === 'next') move(1);
    if (act === 'clear') { lessonId = ''; filterMode = 'all'; restart(); }
    if (act === 'again-session') restart();
    if (act === 'reset' && !readOnly()) {
      setKnown(chapterCards.map((c) => c.id), false);
      restart();
    }
    redraw({ mode: '[data-fc="mode"]', prev: '[data-fc="prev"]', next: '[data-fc="next"]', clear: '#fc-lesson' }[act] || '.flip');
  };
}

/* ---------- Thi thử ---------- */
const secondsLeft = () => Math.max(0, Math.ceil((exam.endsAt - Date.now()) / 1000));
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function finishExam(ctx, timedOut) {
  clearInterval(timer);
  const { user, db } = ctx;
  const quizzes = db.quizzes;
  const wrong = quizzes.filter((q) => exam.answers[q.id] !== q.correctIndex);
  const correct = quizzes.length - wrong.length;
  recordExamResult({
    correct,
    total: quizzes.length,
    // Câu bỏ trống không cho biết sai kiểu gì, nên không tính vào Error DNA
    mistakes: wrong.filter((q) => exam.answers[q.id] !== undefined).map((q) => ({
      chapterId: q.chapterId,
      topic: db.chapters.find((c) => c.id === q.chapterId)?.shortTitle || '',
      type: q.errorType,
      misconceptionId: q.distractorMisconceptions?.[exam.answers[q.id]] || q.misconceptionId || '',
      detail: `Thi thử: ${q.question} (Chọn: ${q.options[exam.answers[q.id]]})`
    }))
  }, user.id);
  exam.result = { correct, timedOut };
  if (timedOut) showToast('Hết giờ, bài thi đã được nộp tự động.', 'warning');
  if (document.getElementById('exam-root')) renderExam(ctx);
}

function renderExam(ctx) {
  const root = document.getElementById('exam-root');
  root.onclick = null;
  if (!ctx.db.quizzes?.length) root.innerHTML = '<h2 id="exam-title">Thi thử</h2><p class="sv-empty">Chưa có câu hỏi thi thử.</p>';
  else if (!exam) renderIntro(root, ctx);
  else if (exam.result) renderResult(root, ctx);
  else renderQuestion(root, ctx);
}

function startExam(ctx) {
  clearInterval(timer);
  exam = { endsAt: Date.now() + EXAM_SECONDS * 1000, current: 0, answers: {}, flags: {}, result: null };
  timer = setInterval(() => {
    const left = secondsLeft();
    const el = document.getElementById('exam-timer');
    if (el) {
      el.textContent = clock(left);
      el.classList.toggle('is-low', left <= 60);
    }
    if (left === 0) finishExam(ctx, true);
  }, 500);
  renderExam(ctx);
  document.getElementById('exam-title').focus();
}

function renderIntro(root, ctx) {
  const history = getStudentProgress(ctx.user.id).quizHistory || [];
  root.innerHTML = `
    <div class="sv-sheet-head"><h2 id="exam-title">Thi thử</h2></div>
    <p>${ctx.db.quizzes.length} câu trải đều 8 chương trong 5 phút. Bạn có thể gắn cờ câu chưa chắc, quay lại sửa, rồi nộp. Câu trả lời sai được đưa vào Error DNA.</p>
    <p class="sv-hint">Đổi sang mục khác vẫn giữ bài đang làm và đồng hồ vẫn chạy. Tải lại trang sẽ mất bài.</p>
    <button type="button" class="btn btn-primary" id="exam-start">Bắt đầu thi thử</button>
    ${history.length ? `
      <h3 class="mt-4">Các lần thi trước</h3>
      <ul class="exam-history">${history.slice(0, 5).map((h) => `<li><span>${new Date(h.takenAt).toLocaleString('vi-VN')}</span><strong class="font-mono">${h.score.toFixed(1)}/10</strong><span>${h.correct}/${h.total} câu đúng</span></li>`).join('')}</ul>` : ''}`;
  document.getElementById('exam-start').addEventListener('click', () => startExam(ctx));
}

function renderQuestion(root, ctx) {
  const quizzes = ctx.db.quizzes;
  const q = quizzes[exam.current];
  const isLast = exam.current === quizzes.length - 1;

  root.innerHTML = `
    <div class="sv-sheet-head">
      <h2 id="exam-title" tabindex="-1">Câu ${exam.current + 1}/${quizzes.length}</h2>
      <strong class="exam-timer font-mono ${secondsLeft() <= 60 ? 'is-low' : ''}" id="exam-timer" role="timer" aria-label="Thời gian còn lại">${clock(secondsLeft())}</strong>
    </div>
    <nav class="exam-nav" aria-label="Chuyển câu">
      ${quizzes.map((x, i) => {
        const state = [exam.answers[x.id] !== undefined && 'đã trả lời', exam.flags[x.id] && 'đã gắn cờ'].filter(Boolean).join(', ');
        return `<button type="button" data-jump="${i}" class="${exam.answers[x.id] !== undefined ? 'is-answered' : ''} ${exam.flags[x.id] ? 'is-flagged' : ''}" ${i === exam.current ? 'aria-current="step"' : ''} aria-label="Câu ${i + 1}${state ? `, ${state}` : ''}">${i + 1}</button>`;
      }).join('')}
    </nav>
    <fieldset class="exam-q">
      <legend>${escapeHtml(q.question)}</legend>
      ${optionOrder(q.id, q.options.length).map((oi) => `
        <label class="pick"><input type="radio" name="exam-answer" value="${oi}" ${exam.answers[q.id] === oi ? 'checked' : ''} /><span>${escapeHtml(q.options[oi])}</span></label>`).join('')}
    </fieldset>
    <div class="exam-actions">
      <button type="button" class="btn btn-secondary" data-exam="prev" ${exam.current ? '' : 'disabled'}>Câu trước</button>
      <button type="button" class="btn btn-secondary" data-exam="flag" aria-pressed="${Boolean(exam.flags[q.id])}">${icon('flag', 16)} ${exam.flags[q.id] ? 'Bỏ cờ' : 'Gắn cờ'}</button>
      ${isLast ? '' : '<button type="button" class="btn btn-primary" data-exam="next">Câu sau</button>'}
      <button type="button" class="btn ${isLast ? 'btn-primary' : 'btn-secondary'}" data-exam="submit">Nộp bài</button>
    </div>
    <div class="exam-confirm" id="exam-confirm" hidden></div>`;

  root.querySelector('.exam-q').addEventListener('change', (e) => {
    exam.answers[q.id] = Number(e.target.value);
    root.querySelector(`[data-jump="${exam.current}"]`).classList.add('is-answered');
    document.getElementById('exam-confirm').hidden = true;
  });
  root.onclick = (e) => {
    const jump = e.target.closest('[data-jump]')?.dataset.jump;
    const act = e.target.closest('[data-exam]')?.dataset.exam;
    if (act === 'submit') {
      const left = quizzes.length - quizzes.filter((x) => exam.answers[x.id] !== undefined).length;
      const flagged = quizzes.filter((x) => exam.flags[x.id]).length;
      const box = document.getElementById('exam-confirm');
      box.hidden = false;
      box.innerHTML = `
        <p>${left ? `Còn ${left} câu chưa trả lời.` : 'Bạn đã trả lời hết các câu.'}${flagged ? ` ${flagged} câu đang gắn cờ.` : ''} Nộp xong không sửa được nữa.</p>
        <button type="button" class="btn btn-primary" data-exam="confirm">Xác nhận nộp</button>
        <button type="button" class="btn btn-secondary" data-exam="cancel">Làm tiếp</button>`;
      box.querySelector('button').focus();
      return;
    }
    if (act === 'confirm') { finishExam(ctx, false); document.getElementById('exam-title').focus(); return; }
    if (act === 'cancel') { document.getElementById('exam-confirm').hidden = true; return; }
    if (act === 'flag') exam.flags[q.id] = !exam.flags[q.id];
    else if (jump !== undefined) exam.current = Number(jump);
    else if (act === 'prev') exam.current -= 1;
    else if (act === 'next') exam.current += 1;
    else return;
    renderExam(ctx);
    if (act === 'flag') root.querySelector('[data-exam="flag"]').focus();
    else document.getElementById('exam-title').focus({ preventScroll: true });
  };
}

function renderResult(root, ctx) {
  const quizzes = ctx.db.quizzes;
  const { correct, timedOut } = exam.result;
  const p = getStudentProgress(ctx.user.id);
  root.innerHTML = `
    <div class="sv-sheet-head">
      <h2 id="exam-title" tabindex="-1">Kết quả thi thử</h2>
      <strong class="exam-score font-mono">${((correct / quizzes.length) * 10).toFixed(1)}/10</strong>
    </div>
    <p>${timedOut ? 'Hết giờ, bài được nộp tự động. ' : ''}Bạn đúng ${correct}/${quizzes.length} câu.${correct < quizzes.length ? ' Xem lại từng câu bên dưới, rồi mở <a href="#errordna">Error DNA</a> để biết kiểu lỗi hay gặp.' : ''}</p>
    <ol class="exam-review">
      ${quizzes.map((q) => {
        const picked = exam.answers[q.id];
        const ok = picked === q.correctIndex;
        return `
          <li class="${ok ? 'is-ok' : 'is-bad'}">
            <p><strong>${escapeHtml(q.question)}</strong></p>
            <p><strong class="${ok ? 'ok' : 'bad'}">${ok ? 'Đúng' : (picked === undefined ? 'Bỏ trống' : 'Sai')}.</strong>
              ${picked === undefined || ok ? '' : `Bạn chọn: ${escapeHtml(q.options[picked])}. `}Đáp án: ${escapeHtml(q.options[q.correctIndex])}</p>
            <p>${escapeHtml(q.explanation)}</p>
            ${ok || q.chapterId > p.unlockedChapter ? '' : `<a href="#curriculum/${q.chapterId}">Đọc lại Chương ${q.chapterId}</a>`}
          </li>`;
      }).join('')}
    </ol>
    <button type="button" class="btn btn-primary" id="exam-again">Làm lại</button>`;
  document.getElementById('exam-again').addEventListener('click', () => startExam(ctx));
}
