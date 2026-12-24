/**
 * Flashcard theo chương và bài thi thử 5 phút.
 * Thẻ đã thuộc và kết quả thi lưu trong tiến độ; bài đang làm chỉ giữ trong phiên hiện tại.
 */
import { getStudentProgress, saveStudentProgress, recordExamResult } from '../../api.js';
import { escapeHtml, optionOrder, showToast, icon } from '../../main.js';
import { nextChapter } from './progress.js';

const EXAM_SECONDS = 300;

let deckId = null;
let cardIndex = 0;
let flipped = false;
let hinted = false;
let listMode = false;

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
function openDeck(id) {
  deckId = id;
  cardIndex = 0;
  flipped = false;
  hinted = false;
}

function renderCards(ctx) {
  const { user, db } = ctx;
  const root = document.getElementById('fc-root');
  const cards = db.flashcards || [];
  const known = new Set(getStudentProgress(user.id).flashcardKnown || []);
  const deck = cards.filter((c) => c.chapterId === deckId);
  const card = deck[cardIndex];
  const knownInDeck = deck.filter((c) => known.has(c.id)).length;

  const setKnown = (id, value) => {
    if (value) known.add(id); else known.delete(id);
    const p = getStudentProgress(user.id);
    p.flashcardKnown = [...known];
    saveStudentProgress(user.id, p);
  };
  const move = (step) => {
    cardIndex = (cardIndex + step + deck.length) % deck.length;
    flipped = false;
    hinted = false;
  };
  // Vẽ lại rồi trả tiêu điểm về đúng nút vừa dùng để không đứt thao tác bàn phím
  const redraw = (focusSelector) => {
    renderCards(ctx);
    if (focusSelector) document.querySelector(`#fc-root ${focusSelector}`)?.focus({ preventScroll: true });
  };

  root.innerHTML = `
    <div class="sv-sheet-head">
      <h2 id="fc-title">Thẻ ghi nhớ</h2>
      <div class="flex wrap gap-2">
        <label class="sr-only" for="fc-chapter">Chọn chương</label>
        <select id="fc-chapter" class="form-control fc-select">
          ${db.chapters.map((c) => {
            const all = cards.filter((x) => x.chapterId === c.id);
            return `<option value="${c.id}" ${c.id === deckId ? 'selected' : ''}>Chương ${c.id}. ${escapeHtml(c.shortTitle)} (thuộc ${all.filter((x) => known.has(x.id)).length}/${all.length})</option>`;
          }).join('')}
        </select>
        <button type="button" class="btn btn-secondary btn-sm" data-fc="mode">${listMode ? 'Học từng thẻ' : 'Xem cả danh sách'}</button>
      </div>
    </div>
    ${!deck.length ? '<p class="sv-empty">Chương này chưa có thẻ ghi nhớ.</p>' : (listMode ? `
      <dl class="fc-list">
        ${deck.map((c) => `
          <div class="${known.has(c.id) ? 'is-known' : ''}">
            <dt>${escapeHtml(c.front)}</dt>
            <dd><details><summary>Xem đáp án</summary><p>${escapeHtml(c.back)}</p></details></dd>
            <button type="button" class="btn btn-secondary btn-sm" data-toggle="${escapeHtml(c.id)}" aria-pressed="${known.has(c.id)}">${known.has(c.id) ? 'Đã thuộc' : 'Đánh dấu thuộc'}</button>
          </div>`).join('')}
      </dl>` : `
      <div class="fc-study">
        <button type="button" class="flip ${flipped ? 'is-flipped' : ''}" data-fc="flip" aria-label="${flipped ? 'Đáp án' : 'Câu hỏi'}: ${escapeHtml(flipped ? card.back : card.front)}. Bấm để lật.">
          <span class="flip-inner" aria-hidden="true">
            <span class="flip-face"><small>Câu hỏi</small><span>${escapeHtml(card.front)}</span><em>Tự nhẩm rồi bấm để lật</em></span>
            <span class="flip-face flip-back"><small>Đáp án</small><span>${escapeHtml(card.back)}</span><em>Bấm để xem lại câu hỏi</em></span>
          </span>
        </button>
        <div class="fc-hintline" aria-live="polite">${hinted && card.hint ? escapeHtml(card.hint) : ''}</div>
        <div class="fc-controls">
          <button type="button" class="btn btn-secondary" data-fc="prev">Thẻ trước</button>
          ${flipped ? `
            <button type="button" class="btn btn-secondary" data-fc="unknown">Chưa thuộc</button>
            <button type="button" class="btn btn-primary" data-fc="known">Đã thuộc</button>` : `
            <button type="button" class="btn btn-secondary" data-fc="hint" ${card.hint && !hinted ? '' : 'disabled'}>Gợi ý</button>
            <button type="button" class="btn btn-primary" data-fc="flip2">Lật thẻ</button>`}
          <button type="button" class="btn btn-secondary" data-fc="next">Thẻ sau</button>
        </div>
      </div>`)}
    ${deck.length ? `
      <div class="fc-foot">
        <span>${listMode ? '' : `Thẻ ${cardIndex + 1}/${deck.length}${known.has(card.id) ? ', đã thuộc' : ''}. `}Thuộc ${knownInDeck}/${deck.length} thẻ của chương, ${cards.filter((c) => known.has(c.id)).length}/${cards.length} thẻ cả giáo trình.</span>
        ${knownInDeck ? '<button type="button" class="btn btn-secondary btn-sm" data-fc="reset">Học lại chương này</button>' : ''}
      </div>` : ''}`;

  document.getElementById('fc-chapter').addEventListener('change', (e) => {
    openDeck(Number(e.target.value));
    redraw('#fc-chapter');
  });
  root.onclick = (e) => {
    const toggle = e.target.closest('[data-toggle]')?.dataset.toggle;
    if (toggle) {
      setKnown(toggle, !known.has(toggle));
      redraw(`[data-toggle="${CSS.escape(toggle)}"]`);
      return;
    }
    const act = e.target.closest('[data-fc]')?.dataset.fc;
    if (!act) return;
    if (act === 'flip' || act === 'flip2') {
      flipped = !flipped;
      // Đổi class trên thẻ đang có để hiệu ứng lật chạy, sau đó mới vẽ lại các nút
      root.querySelector('.flip').classList.toggle('is-flipped', flipped);
      setTimeout(() => redraw(act === 'flip' ? '.flip' : '[data-fc="known"]'), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
      return;
    }
    if (act === 'mode') listMode = !listMode;
    if (act === 'hint') hinted = true;
    if (act === 'prev') move(-1);
    if (act === 'next') move(1);
    if (act === 'known' || act === 'unknown') {
      setKnown(card.id, act === 'known');
      move(1);
    }
    if (act === 'reset') {
      deck.forEach((c) => known.delete(c.id));
      setKnown(null, false);
      openDeck(deckId);
    }
    redraw({ mode: '[data-fc="mode"]', prev: '[data-fc="prev"]', next: '[data-fc="next"]' }[act] || '.flip');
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
