/**
 * Giáo trình 8 chương: lộ trình, đọc PDF, bài tập mở khóa, hỏi đáp.
 */
import {
  resolvePath, getStudentProgress, markLessonViewed, recordReadingTime, recordExerciseResult,
  getChapterMaterials, getChapterQuestions, addChapterQuestion
} from '../../api.js';
import { escapeHtml, sanitizeUrl, renderKatexIn, showToast, optionOrder, icon } from '../../main.js';
import { chapterStatus, nextChapter, CHAPTER_STATES } from './progress.js';
import { createReader, readerHtml } from './pdf-reader.js';
import { getChapterRealExamples } from '../chapter-examples.js';
import { getLensLesson } from '../lens-content.js';
import { renderLensLesson } from '../lens-renderer.js';

const SECTIONS = [['lens', 'Học theo LENS'], ['read', 'Đọc giáo trình'], ['understand', 'Hiểu bản chất'], ['practice', 'Luyện tập'], ['qa', 'Hỏi đáp']];

let openId = null;
let reader = null;
let lastActivity = Date.now();

const clock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const list = (items) => `<ul>${(items || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`;

/** Gọi khi rời mục Giáo trình: hủy tài liệu đang tải và dừng đếm giờ. */
export function closeChapter() {
  reader?.destroy();
  reader = null;
  openId = null;
}

/** Đếm giờ đọc thật: chương đang mở, tab hiển thị và có tương tác trong 60 giây gần nhất. */
export function startReadingTimer(user) {
  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, () => { lastActivity = Date.now(); }, { passive: true, capture: true });
  });
  setInterval(() => {
    const el = document.getElementById('reading-timer');
    if (!openId || !el) return;
    const active = document.visibilityState === 'visible' && Date.now() - lastActivity <= 60000;
    if (active) {
      const p = recordReadingTime(openId, 1, user.id);
      el.querySelector('strong').textContent = clock(p.chapterProgress[String(openId)].readingSeconds);
    }
    el.classList.toggle('is-paused', !active);
    el.querySelector('span').textContent = active ? 'Đang tính giờ đọc' : 'Tạm dừng, chờ bạn quay lại';
  }, 1000);
}

function renderRoadmap({ user, db }) {
  const p = getStudentProgress(user.id);
  document.getElementById('cur-summary').textContent =
    `Đã hoàn thành ${p.completedChapters.length}/${db.chapters.length} chương. Làm đúng ít nhất 2/3 bài tập của một chương để mở chương sau.`;
  document.getElementById('cur-roadmap').innerHTML = db.chapters.map((c) => {
    const s = chapterStatus(p, c);
    const locked = s.state === 'locked';
    const glyph = s.state === 'completed' ? icon('check', 15) : (locked ? icon('lock', 14) : '');
    return `
      <li class="is-${s.state}">
        <button type="button" data-chap="${c.id}" ${c.id === openId ? 'aria-current="true"' : ''} ${locked ? 'aria-disabled="true"' : ''}>
          <span class="road-top"><b>Chương ${c.id}</b><span class="road-state">${glyph}${CHAPTER_STATES[s.state]}</span></span>
          <strong>${escapeHtml(c.shortTitle)}</strong>
          ${locked
            ? `<small>Mở sau khi qua Chương ${c.id - 1}</small>`
            : `<span class="sv-meter" role="img" aria-label="Đã đọc ${s.readPct}%"><i style="width:${s.readPct}%"></i></span>
               <small>Đọc ${s.viewedPages.length}/${s.totalPages} trang, đúng ${s.correct}/${s.total} câu</small>
               <small>${getChapterMaterials(c.id).length} tài liệu</small>`}
        </button>
      </li>`;
  }).join('');
}

function exerciseHtml(ex, idx, done) {
  return `
    <article class="exercise ${done ? 'is-done' : ''}" data-ex="${escapeHtml(ex.id)}">
      <div class="exercise-head"><h4>Câu ${idx + 1}</h4><span class="badge badge-success" ${done ? '' : 'hidden'}>Đã làm đúng</span></div>
      <p class="exercise-q">${escapeHtml(ex.question)}</p>
      <div class="choices">
        ${optionOrder(ex.id, ex.options.length).map((oi) => `<button type="button" class="choice" data-oi="${oi}">${escapeHtml(ex.options[oi])}</button>`).join('')}
      </div>
      <div class="exercise-fb" aria-live="polite"></div>
    </article>`;
}

function renderUnlock(progress, ch, isLast) {
  const s = chapterStatus(progress, ch);
  const left = s.required - s.correct;
  document.getElementById('chap-state').textContent = CHAPTER_STATES[s.state];
  let text = isLast ? 'Bạn đã hoàn thành chương cuối.' : `Chương ${ch.id + 1} đã mở.`;
  if (left > 0) text = `Cần đúng thêm ${left} câu để ${isLast ? 'hoàn thành giáo trình' : `mở Chương ${ch.id + 1}`}.`;
  document.getElementById('unlock-meter').innerHTML = `
    <span class="unlock-dots" aria-hidden="true">${Array.from({ length: s.total }, (_, i) => `<i class="${i < s.correct ? 'on' : ''}"></i>`).join('')}</span>
    <span><strong>Đúng ${s.correct}/${s.total} câu.</strong> ${text}</span>
    ${left <= 0 && !isLast ? `<a class="btn btn-primary btn-sm" href="#curriculum/${ch.id + 1}">Sang Chương ${ch.id + 1}</a>` : ''}`;
}

function renderQuestions(chapterId) {
  const items = getChapterQuestions(chapterId);
  document.getElementById('qa-list').innerHTML = items.length ? items.map((q) => `
    <article class="qa-item">
      <header><strong>${escapeHtml(q.studentName)}</strong> <span>${escapeHtml(q.className)}, ${escapeHtml(q.createdAt)}</span>
        ${q.type === 'confused' ? '<span class="badge badge-warning">Cần giảng lại</span>' : ''}</header>
      <p>${escapeHtml(q.content)}</p>
      ${q.reply ? `<p class="qa-reply"><strong>Giảng viên:</strong> ${escapeHtml(q.reply)}</p>` : ''}
    </article>`).join('') : '<p class="sv-empty">Chưa có câu hỏi nào ở chương này.</p>';
}

function renderChapter(ctx, section) {
  const { user, db } = ctx;
  const ch = db.chapters.find((c) => c.id === openId);
  const isLast = ch.id === db.chapters[db.chapters.length - 1].id;
  markLessonViewed(ch.id, user.id);
  const p = getStudentProgress(user.id);
  const s = chapterStatus(p, ch);
  const solved = p.chapterProgress?.[String(ch.id)]?.completedExercises || [];
  const materials = getChapterMaterials(ch.id);
  const pdfs = materials.filter((m) => m.type === 'pdf');
  const href = (m) => escapeHtml(resolvePath(sanitizeUrl(m.url)));
  const root = document.getElementById('cur-chapter');

  root.innerHTML = `
    <header class="chap-head">
      <div>
        <h2 tabindex="-1" id="chap-title">Chương ${ch.id}: ${escapeHtml(ch.title)}</h2>
        <p><span id="chap-state"></span>${ch.dueAt ? `. Hạn nộp: ${escapeHtml(ch.dueAt)}` : ''}</p>
      </div>
      <div class="chap-timer" id="reading-timer">${icon('clock', 20)}<div><strong class="font-mono">${clock(s.readingSeconds)}</strong><span>Đang tính giờ đọc</span></div></div>
    </header>
    <nav class="chap-steps" aria-label="Các phần của chương">
      ${SECTIONS.map(([id, label]) => `<button type="button" data-goto="${id}">${label}</button>`).join('')}
    </nav>

    <div class="chap-layout">
      <div class="chap-main">
        <section id="sec-lens" class="sv-sheet" aria-label="Hành trình học theo phương pháp LENS"></section>

        <section id="sec-read" class="sv-sheet">
          <div class="sv-sheet-head"><h3>Đọc giáo trình</h3><span class="font-mono" id="read-count">Đã đọc ${s.viewedPages.length}/${s.totalPages || '?'} trang</span></div>
          ${pdfs.length > 1 ? `<div class="flex wrap gap-2 mb-3">${pdfs.map((m, i) => `<button type="button" class="btn btn-secondary btn-sm" data-open-pdf="${i}" aria-pressed="${i === 0}">${escapeHtml(m.title)}</button>`).join('')}</div>` : ''}
          ${pdfs.length ? readerHtml() : '<p class="sv-empty">Giảng viên chưa xuất bản giáo trình PDF cho chương này. Bạn vẫn có thể đọc phần tóm tắt bên dưới.</p>'}
          ${materials.length ? `
            <ul class="mat-list">
              ${materials.map((m) => {
                const title = `<span>${escapeHtml(m.title)}</span>`;
                if (m.type === 'pdf') return `<li>${title}<a href="${href(m)}" download>Tải PDF</a></li>`;
                if (m.type === 'video') return `<li>${title}<a href="${href(m)}" target="_blank" rel="noopener noreferrer">Mở video</a></li>`;
                return `<li class="mat-note"><strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.url)}</span></li>`;
              }).join('')}
            </ul>` : ''}
        </section>

        <section id="sec-understand" class="sv-sheet chap-prose">
          <h3>Hiểu bản chất</h3>
          <p>${escapeHtml(ch.theory)}</p>
          <h4>Bộ ví dụ thực tế (Hiểu vì sao dùng công thức)</h4>
          <div class="real-examples-grid">
            <article class="real-ex-card is-instructor">
              <span class="real-ex-tag">Ví dụ trọng tâm giáo trình</span>
              <h5>Bài toán chuẩn Chương ${ch.id}</h5>
              <p>${escapeHtml(ch.example)}</p>
              <p class="real-ex-why">Ví dụ gốc bám sát bài giảng PDF (giảng viên có thể cập nhật trực tiếp).</p>
            </article>
            ${getChapterRealExamples(ch).map((ex) => `
              <article class="real-ex-card">
                <span class="real-ex-tag">${escapeHtml(ex.tag)}</span>
                <h5>${escapeHtml(ex.title)}</h5>
                <p>${escapeHtml(ex.problem)}</p>
                <p class="real-ex-why"><strong>Bản chất:</strong> ${escapeHtml(ex.why)}</p>
                ${ex.toolHref ? `<a class="real-ex-link" href="${escapeHtml(resolvePath(ex.toolHref))}">${escapeHtml(ex.toolLabel || 'Mở công cụ thực hành')} →</a>` : ''}
              </article>`).join('')}
          </div>
          <h4>Vẽ và đọc đồ thị</h4>
          <p>${escapeHtml(ch.graphGuide)}</p>
          <h4>Tự hỏi lại mình</h4>
          ${list(ch.reviewQuestions)}
        </section>

        <section id="sec-practice" class="sv-sheet">
          <h3>Luyện tập</h3>
          <div class="unlock" id="unlock-meter" aria-live="polite"></div>
          ${(ch.exercises || []).map((ex, i) => exerciseHtml(ex, i, solved.includes(ex.id))).join('')}
        </section>

        <section id="sec-qa" class="sv-sheet">
          <h3>Hỏi đáp</h3>
          <form id="qa-form">
            <label class="form-label" for="qa-input">Câu hỏi, hoặc phần bạn chưa hiểu</label>
            <textarea id="qa-input" class="form-control" rows="2" maxlength="500" placeholder="VD: Vì sao chia cho n − 1 mà không phải n?" required></textarea>
            <div class="flex wrap gap-2 mt-2">
              <button type="submit" class="btn btn-primary btn-sm">Gửi câu hỏi</button>
              <button type="submit" class="btn btn-secondary btn-sm" value="confused">Em chưa hiểu phần này</button>
            </div>
          </form>
          <div id="qa-list"></div>
        </section>
      </div>

      <aside class="chap-side" aria-label="Ghi nhớ của chương">
        <section><h3>Mục tiêu</h3>${list(ch.objectives)}</section>
        <section><h3>Công thức</h3>${(ch.formulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
          <a href="${resolvePath('pages/student/student-formula-reference.html')}">Bảng công thức đầy đủ</a></section>
        <section class="side-warn"><h3>Lỗi hay gặp</h3>${list(ch.commonMistakes)}</section>
      </aside>
    </div>`;

  renderUnlock(p, ch, isLast);
  renderQuestions(ch.id);
  const lensLesson = getLensLesson(ch.id);
  renderLensLesson(document.getElementById('sec-lens'), { lesson: lensLesson, db, user, isGuest: false });
  renderKatexIn(root);

  if (pdfs.length) {
    reader = createReader({
      chapterId: ch.id,
      studentId: user.id,
      onPage(progress) {
        const st = chapterStatus(progress, ch);
        document.getElementById('read-count').textContent = `Đã đọc ${st.viewedPages.length}/${st.totalPages} trang`;
        renderRoadmap(ctx);
      }
    });
    reader.open(pdfs[0].url, s.resumePage);
  }

  const goTo = (id, smooth) => document.getElementById('sec-' + id).scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  root.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => goTo(btn.dataset.goto, true)));
  root.querySelectorAll('[data-open-pdf]').forEach((btn, _, all) => btn.addEventListener('click', () => {
    all.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    reader.open(pdfs[Number(btn.dataset.openPdf)].url);
  }));

  document.getElementById('sec-practice').addEventListener('click', (e) => {
    const btn = e.target.closest('.choice');
    if (!btn) return;
    const card = btn.closest('.exercise');
    const ex = ch.exercises.find((x) => x.id === card.dataset.ex);
    const picked = Number(btn.dataset.oi);
    const isCorrect = picked === ex.correctIndex;
    const res = recordExerciseResult({
      chapterId: ch.id,
      topic: ch.shortTitle,
      exerciseId: ex.id,
      isCorrect,
      errorType: ex.errorType,
      detail: `${ex.question} (Chọn: ${ex.options[picked]})`,
      totalExercises: ch.exercises.length
    }, user.id);

    card.querySelectorAll('.choice').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
    btn.classList.add(isCorrect ? 'is-right' : 'is-wrong');
    const fb = card.querySelector('.exercise-fb');
    if (!isCorrect) {
      fb.innerHTML = `
        <p><strong class="bad">Chưa đúng. Kiểu lỗi: ${escapeHtml(ex.errorType)}.</strong> Đã ghi vào Error DNA. Đọc lại đề rồi thử đáp án khác, hoặc <a href="#aitutor">hỏi LENS Mentor</a>.</p>
        <details><summary>Xem lời giải</summary><p>${escapeHtml(ex.explanation)}</p></details>`;
      return;
    }
    card.classList.add('is-done');
    card.querySelector('.badge').hidden = false;
    fb.innerHTML = `<p><strong class="ok">Đúng.</strong> ${escapeHtml(ex.explanation)}</p>`;
    renderUnlock(getStudentProgress(user.id), ch, isLast);
    renderRoadmap(ctx);
    if (res.newlyCompleted) {
      showToast(isLast ? 'Bạn đã hoàn thành toàn bộ giáo trình.' : `Đã qua Chương ${ch.id}. Chương ${ch.id + 1} vừa mở.`, 'success');
    }
  });

  document.getElementById('qa-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('qa-input');
    const content = input.value.trim();
    if (!content) return;
    const type = e.submitter?.value === 'confused' ? 'confused' : 'question';
    addChapterQuestion({ chapterId: ch.id, studentId: user.id, studentName: user.name, className: user.className || '', type, content });
    input.value = '';
    renderQuestions(ch.id);
    showToast('Đã lưu. Giảng viên thấy câu này khi đăng nhập trên cùng trình duyệt.', 'success');
  });

  if (section) goTo(section);
}

/** args = ["4", "practice"] lấy từ hash. Chương chưa mở bị chặn ở đây, kể cả khi gõ thẳng đường dẫn. */
export function renderCurriculum(root, ctx, [idArg, sectionArg] = []) {
  const { user, db } = ctx;
  closeChapter();
  if (!db.chapters?.length) {
    root.innerHTML = '<p class="state-box">Không tải được dữ liệu giáo trình. Hãy kiểm tra kết nối rồi tải lại trang.</p>';
    return;
  }
  const p = getStudentProgress(user.id);
  const wanted = db.chapters.find((c) => c.id === Number(idArg));
  const locked = wanted && chapterStatus(p, wanted).state === 'locked';
  const fallback = nextChapter(p, db.chapters) || db.chapters[0];
  const tellLocked = (id) => showToast(`Chương ${id} chưa mở. Làm đúng ít nhất 2/3 bài tập Chương ${getStudentProgress(user.id).unlockedChapter} trước.`, 'warning');
  if (locked) {
    tellLocked(wanted.id);
    history.replaceState(null, '', `#curriculum/${fallback.id}`);
  }
  openId = wanted && !locked ? wanted.id : fallback.id;

  root.innerHTML = `
    <section class="sv-sheet" aria-labelledby="cur-title">
      <h2 id="cur-title">Lộ trình 8 chương</h2>
      <p class="sv-hint" id="cur-summary"></p>
      <ol class="roadmap" id="cur-roadmap"></ol>
    </section>
    <div id="cur-chapter"></div>`;
  renderRoadmap(ctx);
  document.getElementById('cur-roadmap').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chap]');
    if (!btn) return;
    const target = `#curriculum/${btn.dataset.chap}`;
    if (btn.getAttribute('aria-disabled')) tellLocked(btn.dataset.chap);
    else if (location.hash === target) document.getElementById('cur-chapter').scrollIntoView({ behavior: 'smooth' });
    else location.hash = target;
  });

  const section = SECTIONS.some(([id]) => id === sectionArg) ? sectionArg : '';
  renderChapter(ctx, section);
  if (!section && wanted && !locked) {
    document.getElementById('cur-chapter').scrollIntoView();
    document.getElementById('chap-title').focus({ preventScroll: true });
  }
}
