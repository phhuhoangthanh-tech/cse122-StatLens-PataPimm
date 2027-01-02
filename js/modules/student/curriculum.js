/**
 * StatLens Deep Curriculum V5.0 (js/modules/student/curriculum.js)
 * Giáo trình web tương tác ưu tiên người mới học với 3 tab cấp cao rõ ràng:
 * - Học hiểu sâu (mặc định): CH00 tùy chọn + danh sách micro-lesson L→E→N→S + Checkpoint
 * - Ôn thi: tóm tắt công thức có điều kiện, cây nhận dạng, bài tự luận, luyện tập mở khóa 2/3 & đề tích hợp
 * - Đọc tài liệu PDF (tham khảo tùy chọn): lazy-load trình đọc PDF chỉ khi người học bấm mở, không tính vào mastery.
 */
import {
  resolvePath, getStudentProgress, markLessonViewed, recordReadingTime, recordExerciseResult,
  getChapterMaterials, getChapterQuestions, addChapterQuestion,
  getCurriculumMode, setCurriculumMode, getLastMicroLesson
} from '../../api.js';
import { escapeHtml, sanitizeUrl, renderKatexIn, showToast, optionOrder, icon } from '../../main.js';
import { chapterStatus, nextChapter, CHAPTER_STATES } from './progress.js';
import { createReader, readerHtml } from './pdf-reader.js';
import { isIdbUrl, resolveIdbBlobUrl } from '../lecturer-content-io.js';
import { getChapterPlan, getMicroLesson, getFullCourseMockExam } from '../curriculum/registry.js';
import { renderMicroLessonWorkspace, renderV4Question } from '../curriculum/deep-renderer.js';
import { mountExamCalculator } from '../curriculum/workspace.js';
import { CHAPTER_OUTCOMES } from '../curriculum/v10-atlas.js';
import { mapHtml } from '../visual-lens/roles.js';
import { renderIntroView } from '../curriculum/ch00-intro.js';
import { getChapterProjectMilestone } from '../curriculum/projects-tlu.js';
import { getProjectTask } from '../curriculum/project-tasks.js';

let openId = null;
let reader = null;
let lastActivity = Date.now();
let readingPdfActive = false;

const clock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export function closeChapter() {
  reader?.destroy();
  reader = null;
  openId = null;
  readingPdfActive = false;
}

/** Chỉ ghi lịch sử thời gian đọc PDF khi người dùng chủ động mở vùng tham khảo PDF (không tính vào mastery). */
export function startReadingTimer(user) {
  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, () => { lastActivity = Date.now(); }, { passive: true, capture: true });
  });
  setInterval(() => {
    const el = document.getElementById('reading-timer');
    if (!openId || !el || !readingPdfActive) return;
    const active = document.visibilityState === 'visible' && Date.now() - lastActivity <= 60000;
    if (active) {
      const p = recordReadingTime(openId, 1, user.id);
      const strong = el.querySelector('strong');
      if (strong) strong.textContent = clock(p.chapterProgress[String(openId)].readingSeconds);
    }
  }, 1000);
}

function renderRoadmap({ user, db }) {
  const p = getStudentProgress(user.id);
  const summaryEl = document.getElementById('cur-summary');
  if (summaryEl) {
    summaryEl.textContent =
      `Vào học được ${db.chapters.filter((c) => chapterStatus(p, c).state !== 'locked').length}/${db.chapters.length} chương, đạt ngưỡng ôn thi ${p.completedChapters.length}/${db.chapters.length}. Đúng ít nhất 2/3 bài tập gốc trong chế độ Ôn thi để đạt ngưỡng và mở chương sau.`;
  }
  const roadEl = document.getElementById('cur-roadmap');
  if (!roadEl) return;
  roadEl.innerHTML = db.chapters.map((c) => {
    const s = chapterStatus(p, c);
    const plan = getChapterPlan(c.id);
    const locked = s.state === 'locked';
    const glyph = s.state === 'completed' ? icon('check', 15) : (locked ? icon('lock', 14) : '');
    const lessonIds = (plan?.lessons || []).map((l) => l.id);
    const evLessons = lessonIds.filter((lid) => {
      const st = p.lens?.lessons?.[lid]?.steps || {};
      return Object.values(st).some((v) => v?.status === 'evidence_submitted' || v?.status === 'verified');
    }).length;
    const stateText = s.state === 'completed'
      ? (evLessons > 0 ? 'Đạt ngưỡng ôn thi · Đã tự làm bài' : 'Đạt ngưỡng ôn thi')
      : CHAPTER_STATES[s.state];
    return `
      <li class="is-${s.state}">
        <button type="button" data-chap="${c.id}" ${c.id === openId ? 'aria-current="true"' : ''} ${locked ? 'aria-disabled="true"' : ''}>
          <span class="road-top"><b>Chương ${c.id}</b><span class="road-state">${glyph}${stateText}</span></span>
          <strong>${escapeHtml(c.shortTitle)}</strong>
          ${locked
            ? `<small>Mở sau khi qua Chương ${c.id - 1}</small>`
            : `<small>LENS: ${evLessons}/${lessonIds.length} bài có minh chứng</small>
               <small>Bài tập gốc: đúng ${s.correct}/${s.total} câu</small>`}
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
  const stEl = document.getElementById('chap-state');
  if (stEl) stEl.textContent = CHAPTER_STATES[s.state];
  const meter = document.getElementById('unlock-meter');
  if (!meter) return;
  let text = isLast ? 'Bạn đã đạt điều kiện mở khóa của chương cuối.' : `Chương ${ch.id + 1} đã mở.`;
  if (left > 0) text = `Cần đúng thêm ${left} câu bài gốc để ${isLast ? 'hoàn thành giáo trình' : `mở Chương ${ch.id + 1}`}.`;
  meter.innerHTML = `
    <span class="unlock-dots" aria-hidden="true">${Array.from({ length: s.total }, (_, i) => `<i class="${i < s.correct ? 'on' : ''}"></i>`).join('')}</span>
    <span><strong>Đúng ${s.correct}/${s.total} câu.</strong> ${text}</span>
    ${left <= 0 && !isLast ? `<a class="btn btn-primary btn-sm" href="#curriculum/${ch.id + 1}">Sang Chương ${ch.id + 1}</a>` : ''}`;
}

function renderQuestions(chapterId) {
  const listEl = document.getElementById('qa-list');
  if (!listEl) return;
  const items = getChapterQuestions(chapterId);
  listEl.innerHTML = items.length ? items.map((q) => `
    <article class="qa-item">
      <header><strong>${escapeHtml(q.studentName)}</strong> <span>${escapeHtml(q.className)}, ${escapeHtml(q.createdAt)}</span>
        ${q.type === 'confused' ? '<span class="badge badge-warning">Cần giảng lại</span>' : ''}</header>
      <p>${escapeHtml(q.content)}</p>
      ${q.reply ? `<p class="qa-reply"><strong>Giảng viên:</strong> ${escapeHtml(q.reply)}</p>` : ''}
    </article>`).join('') : '<p class="sv-empty">Chưa có câu hỏi nào ở chương này.</p>';
}

/* ---------- Deep Mode (Default — 100% PDF-free) ---------- */
function renderDeepView(mount, { ctx, ch, plan, activeLessonId, initialStep, task }) {
  const { user, db } = ctx;
  const p = getStudentProgress(user.id);
  const lessons = plan.lessons || [];
  let selectedId = activeLessonId === 'checkpoint'
    ? 'checkpoint'
    : (lessons.some((l) => l.id === activeLessonId) ? activeLessonId : lessons[0]?.id);

  const stepStatusLabel = (lid) => {
    const st = p.lens?.lessons?.[lid]?.steps || {};
    const evCount = ['L', 'E', 'N', 'S'].filter((k) => st[k]?.status === 'evidence_submitted' || st[k]?.status === 'verified').length;
    if (evCount >= 4) return { cls: 'is-done', text: '4/4 bước có bằng chứng' };
    if (evCount > 0) return { cls: 'is-prog', text: `${evCount}/4 bước có bằng chứng` };
    if (Object.keys(st).length > 0) return { cls: 'is-seen', text: 'Đã mở (chưa có bằng chứng)' };
    return { cls: '', text: 'Chưa học' };
  };

  const nodeStatus = (lid) => {
    const latest = (p.lens?.attempts || []).find((a) => a.lessonId === lid);
    if (latest && !latest.isCorrect) return { cls: 'is-review', icon: '!', text: 'Cần ôn' };
    if ((p.lens?.attempts || []).some((a) => a.lessonId === lid && a.isTransfer && a.isCorrect && a.wasIndependent)) return { cls: 'is-done', icon: '✓', text: 'Tự giải đúng' };
    if (Object.keys(p.lens?.lessons?.[lid]?.steps || {}).length) return { cls: 'is-prog', icon: '◐', text: 'Đang học' };
    return { cls: '', icon: '○', text: 'Chưa thử' };
  };
  const mapKey = `statlens_map_seen:${user.id}:${ch.id}`;

  mount.innerHTML = `
    <details class="sv-sheet mb-2" data-map>
      <summary><strong>Bản đồ kiến thức chương ${ch.id}</strong></summary>
      <p class="mt-2 mb-1"><strong>Sau chương này:</strong> ${escapeHtml(CHAPTER_OUTCOMES[ch.id])}</p>
      ${mapHtml(ch.id, {
    nodeInfo: (lid) => ({ ...lessons.find((l) => l.id === lid), status: nodeStatus(lid) }),
    href: (lid) => `#curriculum/${ch.id}/lens/${lid}/L`
  })}
    </details>
    <div class="deep-main" id="deep-main-stage"></div>`;

  // Danh sách bài nằm trong sidebar chung, không dựng sidebar thứ hai.
  const side = document.getElementById('ws-lessons');
  side.innerHTML = `
      <div class="deep-rail" aria-label="Danh sách bài học trong chương">
        <div class="deep-rail-head">
          <h3>${escapeHtml(plan.code)} · ${lessons.length} bài + checkpoint</h3>
          <label class="sr-only" for="ws-search">Tìm bài trong chương</label>
          <input id="ws-search" class="form-control" type="search" placeholder="Tìm bài trong chương" autocomplete="off">
        </div>
        <a class="deep-intro-link" href="#curriculum/intro">
          <span class="deep-l-code">CH00 · Tùy chọn</span>
          <strong>Bắt đầu từ đây (Người mới học)</strong>
          <small>Xác suất vs Thống kê · Tung xu 10–1.000 lần</small>
        </a>
        <ol class="deep-lesson-list" id="deep-lesson-list">
          ${lessons.map((l) => {
            const st = stepStatusLabel(l.id);
            return `
              <li>
                <button type="button" class="deep-lesson-btn ${l.id === selectedId ? 'is-active' : ''} ${st.cls}" data-lid="${escapeHtml(l.id)}" aria-current="${l.id === selectedId ? 'true' : 'false'}">
                  <span class="deep-l-code">Bài ${escapeHtml(l.code)}</span>
                  <strong>${escapeHtml(l.title)}</strong>
                  <small>${st.text}</small>
                </button>
              </li>`;
          }).join('')}
          <li>
            <button type="button" class="deep-lesson-btn is-checkpoint ${selectedId === 'checkpoint' ? 'is-active' : ''}" data-lid="checkpoint" aria-current="${selectedId === 'checkpoint' ? 'true' : 'false'}">
              <span class="deep-l-code">Checkpoint</span>
              <strong>${escapeHtml(plan.checkpoint.title)}</strong>
              <small>${plan.checkpoint.items.length} nhiệm vụ độc lập</small>
            </button>
          </li>
        </ol>

        <details class="deep-ai-card">
          <summary><strong>Toán này dùng ở đâu (AI)?</strong></summary>
          <p><strong>Bài toán:</strong> ${escapeHtml(plan.aiConnection.problem)}</p>
          <p><strong>Công cụ toán:</strong> ${escapeHtml(plan.aiConnection.mathObject)}</p>
          <p class="sv-hint mb-0"><strong>Giới hạn:</strong> ${escapeHtml(plan.aiConnection.limit)}</p>
        </details>

        ${(() => {
          const ms = getChapterProjectMilestone(ch.id);
          if (!ms) return '';
          return `
            <details class="deep-ai-card">
              <summary><strong>${escapeHtml(ms.title)}</strong></summary>
              <p class="mb-1"><strong>TLU Case (${escapeHtml(ms.tluRef)} · Giả lập học tập):</strong> ${escapeHtml(ms.fixture.description)}</p>
              <p class="mb-1"><a href="#curriculum/${ch.id}/lens/checkpoint">Làm dự án chương, dưới checkpoint</a></p>
              <p class="sv-hint mb-0">${escapeHtml(ms.disclaimer)}</p>
            </details>`;
        })()}
      </div>`;

  side.querySelector('#ws-search').addEventListener('input', (e) => {
    const needle = e.target.value.trim().toLocaleLowerCase('vi');
    side.querySelectorAll('.deep-lesson-list li').forEach((li) => {
      li.hidden = !li.textContent.toLocaleLowerCase('vi').includes(needle);
    });
  });

  const stage = mount.querySelector('#deep-main-stage');
  localStorage.setItem(mapKey, '1'); // §6A: mở mặc định lần đầu, sau đó thu gọn

  const drawSelected = (stepOverride) => {
    side.querySelectorAll('[data-lid]').forEach((b) => {
      const on = b.dataset.lid === selectedId;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });

    if (selectedId === 'checkpoint') {
      stage.innerHTML = `
        <section class="sv-sheet">
          <h3>${escapeHtml(plan.checkpoint.title)}</h3>
          <p class="sv-hint">Chế độ đánh giá độc lập — không bật gợi ý trước khi nộp. Kết quả lần đầu độc lập được tách biệt rõ với lần luyện lại.</p>
          <div id="cp-items" class="flex-col gap-3 mt-3"></div>
        </section>
        <section class="sv-sheet mt-3" aria-labelledby="project-title">
          <h3 id="project-title">Dự án chương: ${escapeHtml(getChapterProjectMilestone(ch.id).title.replace(/^[^:]*:\s*/, ''))}</h3>
          <p class="sv-hint">${escapeHtml(getChapterProjectMilestone(ch.id).disclaimer)}</p>
          <div id="project-item"></div>
        </section>`;
      renderV4Question(stage.querySelector('#project-item'), {
        item: getProjectTask(ch.id), chapterId: ch.id, lessonId: `project-${ch.id}`, user, onAnswered: () => renderRoadmap(ctx)
      });
      const cpHost = stage.querySelector('#cp-items');
      plan.checkpoint.items.forEach((item) => {
        const box = document.createElement('div');
        cpHost.appendChild(box);
        renderV4Question(box, {
          item,
          chapterId: ch.id,
          lessonId: plan.checkpoint.id,
          user,
          allowHints: false,
          mode: 'deep',
          onAnswered: () => renderRoadmap(ctx)
        });
      });
      return;
    }

    const lesson = lessons.find((l) => l.id === selectedId) || lessons[0];
    // Nhiệm vụ trong URL chỉ dành cho lần mở đầu, không theo sang bài bấm sau đó.
    const nextTask = task || {};
    task = {};
    renderMicroLessonWorkspace(stage, {
      lesson,
      plan,
      db,
      user,
      initialStep: stepOverride || initialStep || 'L',
      task: nextTask,
      onProgressChange: () => renderRoadmap(ctx)
    });
  };

  side.querySelector('#deep-lesson-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lid]');
    if (!btn) return;
    selectedId = btn.dataset.lid;
    document.querySelector('.ws').classList.remove('is-drawer-open');
    // Thêm mục lịch sử trước khi dựng bài: bước dựng chỉ replaceState trên mục mới, Back về đúng bài cũ.
    history.pushState(null, '', selectedId === 'checkpoint' ? `#curriculum/${ch.id}/lens/checkpoint` : `#curriculum/${ch.id}/lens/${selectedId}/L`);
    drawSelected('L');
    stage.scrollIntoView({ block: 'start' });
  });

  drawSelected(initialStep);
  side.querySelector('.deep-lesson-btn.is-active')?.scrollIntoView({ block: 'nearest' });
  window.scrollTo(0, 0);
}

/* ---------- Exam Mode (Self-Contained — 100% PDF-free) ---------- */
function renderExamView(mount, { ctx, ch, plan, isLast }) {
  const { user } = ctx;
  const p = getStudentProgress(user.id);
  const solved = p.chapterProgress?.[String(ch.id)]?.completedExercises || [];
  const fullMock = getFullCourseMockExam();

  mount.innerHTML = `
    <div class="exam-workspace">
      <section class="sv-sheet">
        <h3>1. Hệ thống hóa công thức &amp; điều kiện (${escapeHtml(plan.code)})</h3>
        <p class="sv-hint">Trích trực tiếp từ cùng nguồn giáo trình web. Bấm “Học lại khái niệm” để quay về đúng phần Lý thuyết của bài.</p>
        <div class="exam-concepts-grid mt-2">
          ${plan.lessons.map((l) => `
            <article class="exam-concept-card">
              <div class="flex justify-between items-center gap-2">
                <strong>Bài ${escapeHtml(l.code)}: ${escapeHtml(l.title)}</strong>
                <a class="btn btn-soft btn-sm" href="#curriculum/${ch.id}/lens/${escapeHtml(l.id)}/N">Học lại khái niệm</a>
              </div>
              <p class="mt-2 mb-1">${escapeHtml(l.navigate.definition)}</p>
              ${(l.navigate.keyFormulas || []).map((f) => `<div class="side-formula" data-katex="${escapeHtml(f)}" data-display="true">${escapeHtml(f)}</div>`).join('')}
              <p class="sv-hint mt-1 mb-0"><strong>Điều kiện:</strong> ${escapeHtml(l.navigate.assumptions[0] || '')}</p>
            </article>`).join('')}
        </div>
      </section>

      <section class="sv-sheet">
        <h3>2. Cây nhận dạng dạng bài thi</h3>
        <ol class="lens-list mt-2">${(plan.exam.decisionTree || []).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ol>
        <details class="worked-box mt-3" open>
          <summary><strong>3. ${escapeHtml(plan.exam.essayExample.title)}</strong></summary>
          <p class="mt-2"><strong>Đề bài:</strong> ${escapeHtml(plan.exam.essayExample.prompt)}</p>
          <ol class="lens-list mt-2">${plan.exam.essayExample.solutionSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        </details>
      </section>

      <section id="sec-practice" class="sv-sheet">
        <h3>4. Bài tập mở khóa chương (quy tắc 2/3 gốc)</h3>
        <div class="unlock" id="unlock-meter" aria-live="polite"></div>
        ${(ch.exercises || []).map((ex, i) => exerciseHtml(ex, i, solved.includes(ex.id))).join('')}
      </section>

      <section class="sv-sheet">
        <div class="flex justify-between items-center wrap gap-2">
          <div>
            <h3>5. Đề kiểm tra độc lập (không gợi ý trước khi nộp)</h3>
            <p class="sv-hint">Chọn luyện riêng Checkpoint ${escapeHtml(plan.code)} hoặc đề tích hợp 8 chương toàn khóa.</p>
          </div>
          <div class="lens-presets" role="group" aria-label="Chọn bộ đề ôn thi">
            <button type="button" class="sc-chip is-active" data-mock="chapter">Checkpoint ${escapeHtml(plan.code)}</button>
            <button type="button" class="sc-chip" data-mock="full">Đề tích hợp 8 chương (${fullMock.length} câu)</button>
          </div>
        </div>
        <div id="exam-calc" class="mt-2"></div>
        <div id="exam-mock-host" class="flex-col gap-3 mt-3"></div>
      </section>
    </div>`;

  renderUnlock(p, ch, isLast);
  renderKatexIn(mount);

  // Legacy 3-exercise unlock handler
  mount.querySelector('#sec-practice').addEventListener('click', (e) => {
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
      misconceptionId: isCorrect ? '' : (ex.distractorMisconceptions?.[picked] || ex.misconceptionId || ''),
      detail: `${ex.question} (Chọn: ${ex.options[picked]})`,
      totalExercises: ch.exercises.length
    }, user.id);

    card.querySelectorAll('.choice').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
    btn.classList.add(isCorrect ? 'is-right' : 'is-wrong');
    const fb = card.querySelector('.exercise-fb');
    if (!isCorrect) {
      fb.innerHTML = `
        <p><strong class="bad">Chưa đúng. Kiểu lỗi: ${escapeHtml(ex.errorType)}.</strong> Đã ghi vào Error DNA. Thử lại, hoặc mở bài tương ứng và bấm “Hỏi AI”.</p>
        <details><summary>Xem lời giải</summary><p>${escapeHtml(ex.explanation)}</p></details>`;
      return;
    }
    card.classList.add('is-done');
    card.querySelector('.badge').hidden = false;
    fb.innerHTML = `<p><strong class="ok">Đúng.</strong> ${escapeHtml(ex.explanation)}</p>`;
    renderUnlock(getStudentProgress(user.id), ch, isLast);
    renderRoadmap(ctx);
    if (res.newlyCompleted) {
      showToast(isLast ? 'Bạn đã đạt ngưỡng ôn thi ở chương cuối.' : `Đã qua Chương ${ch.id}. Chương ${ch.id + 1} vừa mở.`, 'success');
    }
  });

  mountExamCalculator(mount.querySelector('#exam-calc'));
  const mockHost = mount.querySelector('#exam-mock-host');
  /** Đề kiểm tra: giữ câu trả lời, chỉ chấm và mở lời giải khi nộp cả đề. */
  const drawMock = (scope) => {
    const items = scope === 'full' ? fullMock : plan.checkpoint.items;
    const key = `statlens_mock:${user.id}:${scope === 'full' ? 'full' : ch.id}`;
    const picks = JSON.parse(sessionStorage.getItem(key) || '{}');
    const held = new Map();
    let submitted = false;
    let right = 0;
    mockHost.innerHTML = `<div data-mock-items class="flex-col gap-3"></div>
      <div class="lens-callout-box" data-mock-bar><p class="m-0" data-mock-status role="status" tabindex="-1"></p>
        <button type="button" class="btn btn-primary mt-2" data-mock-submit>Nộp cả đề</button></div>`;
    const status = mockHost.querySelector('[data-mock-status]');
    const keep = () => {
      sessionStorage.setItem(key, JSON.stringify(picks));
      status.textContent = `Đã ghi ${held.size}/${items.length} câu. Kết quả và lời giải mở sau khi nộp.`;
    };
    const holdFor = (item) => (run, choiceId) => {
      if (submitted) return false;
      if (run) { held.set(item.id, run); picks[item.id] = choiceId; } else { held.delete(item.id); delete picks[item.id]; }
      keep();
      return true;
    };
    mockHost.querySelector('[data-mock-submit]').addEventListener('click', (e) => {
      const left = items.length - held.size;
      if (left && !e.currentTarget.dataset.sure) {
        e.currentTarget.dataset.sure = '1';
        e.currentTarget.textContent = `Vẫn nộp, bỏ trống ${left} câu`;
        status.textContent = `Còn ${left} câu chưa ghi câu trả lời. Câu bỏ trống không tính là làm sai trong Error DNA.`;
        return;
      }
      submitted = true;
      sessionStorage.removeItem(key);
      [...mockHost.querySelectorAll('[data-mock-items] > div')].filter((_, i) => !held.has(items[i].id)).forEach((box) => {
        box.querySelectorAll('input, select, textarea, button').forEach((el) => { el.disabled = true; });
        box.querySelector('[data-vfb]').innerHTML = '<p class="sv-hint">Câu này bỏ trống nên không chấm và không ghi lỗi.</p>';
      });
      held.forEach((run) => run());
      e.currentTarget.remove();
      status.innerHTML = `<strong>Đúng ${right}/${items.length} câu${left ? `, bỏ trống ${left}` : ''}.</strong> Lời giải đã mở ở từng câu. Muốn luyện lại, hãy sang <a href="#curriculum/${ch.id}/lens">bài học của chương</a>: phần đó tính riêng, không đổi điểm đề này.`;
      status.focus();
    });
    items.forEach((item) => {
      const box = document.createElement('div');
      mockHost.querySelector('[data-mock-items]').appendChild(box);
      renderV4Question(box, {
        item,
        chapterId: item.chapterId || ch.id,
        lessonId: scope === 'full' ? 'full-course-mock' : plan.checkpoint.id,
        user,
        allowHints: false,
        mode: 'exam',
        defer: holdFor(item),
        // Luyện lại sau khi nộp không cộng vào điểm.
        onAnswered: ({ ok }) => { if (held.delete(item.id) && ok) right += 1; }
      });
      // Tải lại hoặc quay lại trang: điền lại câu đã ghi.
      if (!(item.id in picks)) return;
      const input = box.querySelector('[data-vnum-form] input');
      if (input) input.value = picks[item.id];
      (box.querySelector('form') ? () => box.querySelector('form').requestSubmit() : () => box.querySelector(`[data-oi="${item.options.findIndex((o) => o.id === picks[item.id])}"]`)?.click())();
    });
    keep();
  };
  mount.querySelectorAll('[data-mock]').forEach((b) => b.addEventListener('click', () => {
    mount.querySelectorAll('[data-mock]').forEach((x) => x.classList.toggle('is-active', x === b));
    drawMock(b.dataset.mock);
  }));
  drawMock('chapter');
}

/* ---------- Optional References & Q&A Drawer (Lazy PDF Reader ONLY on click) ---------- */
function renderReferencesPanel(mount, { ctx, ch, plan, autoOpenReader = false }) {
  const { user } = ctx;
  const p = getStudentProgress(user.id);
  const s = chapterStatus(p, ch);
  const materials = getChapterMaterials(ch.id);
  const pdfs = materials.filter((m) => m.type === 'pdf');
  const href = (m) => escapeHtml(resolvePath(sanitizeUrl(m.url)));

  mount.innerHTML = `
    <section class="sv-sheet">
      <div class="sv-sheet-head">
        <div>
          <h3>Đọc tài liệu PDF &amp; Học liệu Giảng viên (Tham khảo tùy chọn)</h3>
          <p class="sv-hint">Giáo trình web ở chế độ Học hiểu sâu và Ôn thi là luồng học chính; tab PDF dưới đây dành cho đối chiếu tài liệu gốc hoặc tải về khi bạn cần, không bắt buộc và không tính vào điểm năng lực.</p>
        </div>
        <a class="btn btn-primary btn-sm" href="#curriculum/${ch.id}/lens">← Quay lại Học hiểu sâu</a>
      </div>

      ${materials.length ? `
        <ul class="mat-list mt-2">
          ${materials.map((m) => {
            const title = `<span>${escapeHtml(m.title)} ${m.type === 'pdf' ? `<small class="text-muted">(${m.pages ? `${m.pages} trang` : 'PDF'}${isIdbUrl(m.url) ? ' · tệp giảng viên tải lên' : ` · in ${escapeHtml(plan.reference.printedRange)}`})</small>` : ''}</span>`;
            if (m.type === 'pdf') {
              if (isIdbUrl(m.url)) {
                return `<li>${title}<span class="flex gap-1 wrap"><button type="button" class="btn btn-soft btn-sm" data-open-idb-reader="${escapeHtml(m.url)}">Đọc trên web</button><button type="button" class="btn btn-secondary btn-sm" data-dl-idb="${escapeHtml(m.url)}">Tải PDF</button></span></li>`;
              }
              return `<li>${title}<a href="${href(m)}" download>Tải PDF</a></li>`;
            }
            if (m.type === 'video') return `<li>${title}<a href="${href(m)}" target="_blank" rel="noopener noreferrer">Mở video</a></li>`;
            return `<li class="mat-note"><strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.url)}</span></li>`;
          }).join('')}
        </ul>` : '<p class="sv-empty">Chưa có tài liệu bổ sung của giảng viên.</p>'}

      ${pdfs.length ? `
        <div class="mt-3 flex wrap items-center gap-2">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-lazy-pdf">Mở trình đọc PDF tham khảo </button>
          <span class="sv-hint" id="reading-timer">Lịch sử tham khảo: <strong class="font-mono">${clock(s.readingSeconds)}</strong> (không tính vào kết quả học)</span>
        </div>
        <div id="lazy-pdf-stage" class="mt-3" hidden></div>` : ''}
    </section>

    <section id="sec-qa" class="sv-sheet">
      <h3>Hỏi đáp Chương ${ch.id}</h3>
      <form id="qa-form">
        <label class="form-label" for="qa-input">Câu hỏi, hoặc phần bạn chưa hiểu</label>
        <textarea id="qa-input" class="form-control" rows="2" maxlength="500" placeholder="VD: Vì sao chia cho n − 1 mà không phải n?" required></textarea>
        <div class="flex wrap gap-2 mt-2">
          <button type="submit" class="btn btn-primary btn-sm">Gửi câu hỏi</button>
          <button type="submit" class="btn btn-secondary btn-sm" value="confused">Em chưa hiểu phần này</button>
        </div>
      </form>
      <div id="qa-list"></div>
    </section>`;

  renderQuestions(ch.id);

  const openLazyReader = (targetUrl = null) => {
    const stage = mount.querySelector('#lazy-pdf-stage');
    if (!stage || !pdfs.length) return;
    stage.hidden = false;
    stage.innerHTML = readerHtml();
    readingPdfActive = true;
    reader?.destroy();
    reader = createReader({
      chapterId: ch.id,
      studentId: user.id,
      onPage() {}
    });
    reader.open(targetUrl || pdfs[0].url, targetUrl ? 1 : s.resumePage);
  };

  mount.querySelector('#btn-lazy-pdf')?.addEventListener('click', () => openLazyReader());
  mount.querySelectorAll('[data-open-idb-reader]').forEach((btn) => {
    btn.addEventListener('click', () => openLazyReader(btn.dataset.openIdbReader));
  });
  mount.querySelectorAll('[data-dl-idb]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const resolved = await resolveIdbBlobUrl(btn.dataset.dlIdb);
      if (!resolved?.objectUrl) {
        showToast('File PDF cục bộ không có trên trình duyệt này. Hãy tải từ máy đã đăng tài liệu.', 'warning');
        return;
      }
      const a = document.createElement('a');
      a.href = resolved.objectUrl;
      a.download = resolved.name || 'tai-lieu.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(resolved.objectUrl), 15000);
    });
  });
  if (autoOpenReader && pdfs.length) openLazyReader();

  mount.querySelector('#qa-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = mount.querySelector('#qa-input');
    const content = input.value.trim();
    if (!content) return;
    const type = e.submitter?.value === 'confused' ? 'confused' : 'question';
    addChapterQuestion({ chapterId: ch.id, studentId: user.id, studentName: user.name, className: user.className || '', type, content });
    input.value = '';
    renderQuestions(ch.id);
    showToast('Đã lưu câu hỏi của bạn.', 'success');
  });
}

function renderChapter(ctx, { sectionArg, lessonArg, stepArg, task }) {
  const { user, db } = ctx;
  const ch = db.chapters.find((c) => c.id === openId);
  const plan = getChapterPlan(ch.id);
  const isLast = ch.id === db.chapters[db.chapters.length - 1].id;
  markLessonViewed(ch.id, user.id);
  reader?.destroy();
  reader = null;
  readingPdfActive = false;

  // Xác định chế độ hiển thị từ route hoặc chế độ đã nhớ (mặc định 'deep')
  let activeView = 'deep';
  let resolvedStep = stepArg || 'L';
  if (sectionArg === 'exam' || sectionArg === 'practice') activeView = 'exam';
  else if (sectionArg === 'references' || sectionArg === 'pdf' || sectionArg === 'read' || sectionArg === 'qa') activeView = 'references';
  else if (sectionArg === 'understand') { activeView = 'deep'; resolvedStep = 'N'; }
  else if (sectionArg === 'lens') activeView = 'deep';
  else activeView = getCurriculumMode(ch.id, user.id);

  if (activeView === 'deep' || activeView === 'exam') {
    setCurriculumMode(ch.id, activeView, user.id);
  }

  // Khôi phục đúng micro-lesson/step gần nhất nếu không chỉ định rõ trong URL
  const lastLoc = getLastMicroLesson(ch.id, user.id);
  const resolvedLessonId = lessonArg
    ? (lessonArg === 'checkpoint' ? 'checkpoint' : (getMicroLesson(lessonArg)?.id || plan.lessons[0]?.id))
    : (lastLoc?.lessonId || plan.lessons[0]?.id);
  if (!stepArg && lastLoc?.lessonId === resolvedLessonId && sectionArg !== 'understand') {
    resolvedStep = lastLoc.step || 'L';
  }

  const root = document.getElementById('cur-chapter');
  root.innerHTML = `
    <header class="chap-head deep-chap-head">
      <div>
        <h2 tabindex="-1" id="chap-title">Chương ${ch.id}: ${escapeHtml(ch.title)}</h2>
        <p class="sv-hint mb-1">${escapeHtml(plan.coreQuestion)}</p>
        <p class="m-0"><span id="chap-state" class="badge badge-primary"></span>${ch.dueAt ? ` · Hạn nộp: ${escapeHtml(ch.dueAt)}` : ''}</p>
      </div>
      <div class="mode-switcher" role="tablist" aria-label="3 chế độ truy cập chương học">
        <button type="button" role="tab" class="mode-btn ${activeView === 'deep' ? 'is-active' : ''}" data-view="deep" aria-selected="${activeView === 'deep'}">Học hiểu sâu</button>
        <button type="button" role="tab" class="mode-btn ${activeView === 'exam' ? 'is-active' : ''}" data-view="exam" aria-selected="${activeView === 'exam'}">Ôn thi</button>
        <button type="button" role="tab" class="mode-btn mode-btn-ref ${activeView === 'references' ? 'is-active' : ''}" data-view="references" aria-selected="${activeView === 'references'}">Đọc tài liệu PDF</button>
      </div>
    </header>

    <div id="cur-mode-outlet"></div>

    <footer class="cur-ref-bar" aria-label="Công cụ hỗ trợ và hỏi đáp">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-open-qa">Hỏi giảng viên · Chương ${ch.id}</button>
      <a class="btn btn-soft btn-sm" href="#errordna">Error DNA của tôi</a>
    </footer>`;

  const outlet = document.getElementById('cur-mode-outlet');
  const p = getStudentProgress(user.id);
  const stChap = chapterStatus(p, ch);
  const chapEvCount = (plan.lessons || []).filter((l) => {
    const st = p.lens?.lessons?.[l.id]?.steps || {};
    return Object.values(st).some((v) => v?.status === 'evidence_submitted' || v?.status === 'verified');
  }).length;
  document.getElementById('chap-state').textContent = stChap.state === 'completed'
    ? (chapEvCount > 0 ? `Đạt ngưỡng ôn thi · ${chapEvCount}/${plan.lessons.length} bài có lượt tự làm` : 'Đạt ngưỡng ôn thi')
    : CHAPTER_STATES[stChap.state];

  const mountView = (view, scrollToQa = false) => {
    activeView = view;
    document.getElementById('ws-lessons').innerHTML = '';
    reader?.destroy();
    reader = null;
    readingPdfActive = false;
    root.querySelectorAll('[data-view]').forEach((b) => {
      const on = b.dataset.view === view;
      b.classList.toggle('is-active', on);
      if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(on));
    });
    if (view === 'deep') {
      setCurriculumMode(ch.id, 'deep', user.id);
      renderDeepView(outlet, { ctx, ch, plan, activeLessonId: resolvedLessonId, initialStep: resolvedStep, task });
    } else if (view === 'exam') {
      setCurriculumMode(ch.id, 'exam', user.id);
      renderExamView(outlet, { ctx, ch, plan, isLast });
    } else {
      renderReferencesPanel(outlet, { ctx, ch, plan, autoOpenReader: sectionArg === 'read' });
      if (scrollToQa || sectionArg === 'qa') outlet.querySelector('#sec-qa')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  root.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => mountView(btn.dataset.view));
  });
  root.querySelector('#btn-open-qa')?.addEventListener('click', () => mountView('references', true));

  mountView(activeView);
}

const ROADMAP_PREF = 'statlens_roadmap_open';

/** Màn hẹp: sidebar là ngăn kéo; Escape hoặc Đóng trả focus về nút mở. */
function bindDrawer(root) {
  const opener = root.querySelector('#ws-open');
  const ws = root.querySelector('.ws');
  const set = (open) => {
    ws.classList.toggle('is-drawer-open', open);
    opener.setAttribute('aria-expanded', String(open));
    if (open) root.querySelector('#ws-close').focus();
  };
  const close = () => { set(false); opener.focus(); };
  opener.addEventListener('click', () => set(true));
  root.querySelector('#ws-close').addEventListener('click', close);
  ws.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ws.classList.contains('is-drawer-open')) close();
  });
}

/**
 * Hỗ trợ route #curriculum/intro (CH00) và #curriculum/<id>/<section>/<lessonId>/<step> (giữ nguyên chặn khóa chương 2/3).
 * Bước S nhận thêm /1../3 (nhiệm vụ) hoặc /on/<mã lượt ôn>.
 */
export function renderCurriculum(root, ctx, [idArg, sectionArg, lessonArg, stepArg, taskArg, reviewArg] = []) {
  const { user, db } = ctx;
  closeChapter();
  if (!db.chapters?.length) {
    root.innerHTML = '<p class="state-box">Không tải được dữ liệu giáo trình. Hãy kiểm tra kết nối rồi tải lại trang.</p>';
    return;
  }
  const isIntro = idArg === 'intro' || idArg === '0' || idArg === 'ch00';
  const p = getStudentProgress(user.id);
  const wanted = isIntro ? null : db.chapters.find((c) => c.id === Number(idArg));
  const locked = wanted && chapterStatus(p, wanted).state === 'locked';
  const fallback = nextChapter(p, db.chapters) || db.chapters[0];
  const tellLocked = (id) => showToast(`Chương ${id} chưa mở. Làm đúng ít nhất 2/3 bài tập gốc Chương ${getStudentProgress(user.id).unlockedChapter} trước.`, 'warning');
  if (locked) {
    tellLocked(wanted.id);
    history.replaceState(null, '', `#curriculum/${fallback.id}`);
  }
  openId = isIntro ? null : (wanted && !locked ? wanted.id : fallback.id);

  root.innerHTML = `
    <details class="sv-sheet roadmap-collapse cur-road" ${(sessionStorage.getItem(ROADMAP_PREF) ?? (wanted || isIntro ? '0' : '1')) === '1' ? 'open' : ''}>
      <summary class="roadmap-summary">
        <strong id="cur-title">Lộ trình 8 chương giáo trình số</strong>
        <span class="sv-hint" id="cur-summary"></span>
        <span class="road-toggle" aria-hidden="true"></span>
      </summary>
      <div class="flex wrap items-center justify-between gap-2 mt-3">
        <span class="sv-hint">Mới làm quen môn học? Xem phần nhập môn 5 phút trước khi vào Chương 1.</span>
        <a class="btn btn-soft btn-sm" href="#curriculum/intro">Bắt đầu từ đây (CH00) →</a>
      </div>
      <ol class="roadmap mt-3" id="cur-roadmap"></ol>
    </details>
    <div class="ws">
      <button type="button" class="btn btn-secondary ws-open" id="ws-open" aria-expanded="false" aria-controls="ws-side">☰ Danh sách bài</button>
      <aside class="ws-side" id="ws-side" aria-label="Danh sách bài trong chương">
        <button type="button" class="btn btn-soft btn-sm ws-close" id="ws-close">Đóng</button>
        <div id="ws-lessons"></div>
      </aside>
      <div id="cur-chapter"></div>
    </div>`;
  bindDrawer(root);

  renderRoadmap(ctx);
  // click (kể cả Enter/Space) chạy trước khi details đổi trạng thái; chỉ lưu lựa chọn do người học bấm.
  root.querySelector('.roadmap-collapse summary').addEventListener('click', (e) => {
    sessionStorage.setItem(ROADMAP_PREF, e.currentTarget.parentElement.open ? '0' : '1');
  });
  document.getElementById('cur-roadmap').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chap]');
    if (!btn) return;
    const target = `#curriculum/${btn.dataset.chap}`;
    if (btn.getAttribute('aria-disabled')) tellLocked(btn.dataset.chap);
    else if (location.hash === target) document.getElementById('cur-chapter').scrollIntoView({ behavior: 'smooth' });
    else location.hash = target;
  });

  if (isIntro) {
    renderIntroView(document.getElementById('cur-chapter'), sectionArg, lessonArg);
    document.querySelector('#ch00-title, #fd-title')?.focus({ preventScroll: true });
    return;
  }

  renderChapter(ctx, { sectionArg, lessonArg, stepArg, task: taskArg === 'on' ? { review: reviewArg || 'tu-do' } : { tab: taskArg === 'luyen' ? taskArg : Number(taskArg) || 0 } });
  if (wanted && !locked) {
    document.getElementById('chap-title')?.focus({ preventScroll: true });
  }
}
