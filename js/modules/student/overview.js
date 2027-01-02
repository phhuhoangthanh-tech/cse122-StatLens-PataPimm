/**
 * Tổng quan: hôm nay làm gì, học dở ở đâu, đang thế nào, cần cải thiện gì.
 */
import { getStudentProgress, getNotificationsForUser, getLensEvidenceSummary, getDrafts, getDBSync, submitStudentLivePrediction } from '../../api.js';
import { escapeHtml, icon, showToast } from '../../main.js';
import { chapterStatus, checkedInToday, errorSummary, errorHeadline, nextMoves } from './progress.js';
import { getMicroLesson, getChapterMicroLessons } from '../curriculum/registry.js';
import { reviewHref, dueReviews } from '../curriculum/review.js';

function buildTasks(progress, db, next) {
  const tasks = [];
  if (!checkedInToday(progress)) {
    tasks.push({ href: '#attendance', title: 'Điểm danh buổi học hôm nay', note: 'Nhập mã hoặc quét QR của giảng viên' });
  }
  if (next) {
    const s = chapterStatus(progress, next);
    if (s.correct < s.required) {
      tasks.push({
        href: `#curriculum/${next.id}/exam`,
        title: `Ôn thi & làm đúng thêm ${s.required - s.correct} câu Chương ${next.id}`,
        note: next.id < db.chapters.length ? `Đạt ${s.required}/${s.total} câu là vào được Chương ${next.id + 1}` : 'Chương cuối của giáo trình'
      });
    }
  }
  const missions = (db.detectiveMissions || []).filter((m) => !progress.detectiveCompleted.includes(m.id));
  if (missions.length) {
    tasks.push({ href: '#detective', title: `Phá vụ án: ${missions[0].title}`, note: `${missions[0].points} điểm Detective` });
  }
  const known = new Set(progress.flashcardKnown || []);
  const deckId = next?.id || db.chapters[0]?.id;
  const left = (db.flashcards || []).filter((c) => c.chapterId === deckId && !known.has(c.id)).length;
  if (left) tasks.push({ href: `#quiz/${deckId}`, title: `Ôn ${left} thẻ ghi nhớ Chương ${deckId}`, note: 'Tự nhẩm trước khi lật thẻ' });
  return tasks.slice(0, 5);
}

export function renderOverview(root, { user, db }) {
  const p = getStudentProgress(user.id);
  const chapters = db.chapters || [];
  const due = dueReviews(p);
  const moves = nextMoves(p, { find: getMicroLesson, due, drafts: getDrafts(user.id), chapters, reviewHref, firstOf: (id) => getChapterMicroLessons(id)[0] });
  const { primary, secondary, next } = moves;
  const reachable = chapters.filter((c) => chapterStatus(p, c).state !== 'locked');
  const passed = chapters.filter((c) => p.completedChapters.includes(c.id));
  const notifs = getNotificationsForUser(user).filter((n) => !n.read);
  const minutes = Math.round(Object.values(p.chapterProgress || {}).reduce((sum, cp) => sum + (cp.readingSeconds || 0), 0) / 60);
  const { attendanceScore: att, assignmentScore: asg, quizScore: qz } = user;
  const hasScores = [att, asg, qz].every((v) => typeof v === 'number');
  const tasks = buildTasks(p, db, next);
  const errors = errorSummary(p);
  const weakChapter = errors.state === 'leader' && errors.chapters.length === 1 && chapters.find((c) => c.id === errors.chapters[0]);
  const lastExam = p.quizHistory?.[0];
  const lensSummary = getLensEvidenceSummary(p);
  const firstName = user.name.trim().split(/\s+/).pop();
  const evidence = (n, unit) => (lensSummary.evaluatedQuestions ? `${n}/${lensSummary.evaluatedQuestions} ${unit}` : 'Chưa đủ dữ liệu');

  root.innerHTML = `
    ${notifs.length ? `
      <a class="sv-notice" href="./notifications.html">
        ${icon('bell')}
        <span><strong>${escapeHtml(notifs[0].title)}</strong> ${escapeHtml(notifs[0].message)}</span>
        <span class="sv-notice-more">${notifs.length > 1 ? `Xem ${notifs.length} thông báo` : 'Xem thông báo'}</span>
      </a>` : ''}

    <nav class="sv-sheet ov-paths" aria-label="Chọn lối đi">
      <strong>Bạn muốn làm gì?</strong>
      <a class="btn btn-soft" href="#curriculum/intro">Học từ số 0</a>
      <a class="btn btn-soft" href="#curriculum/1/lens/ch01-sample-space/L">Theo trường: Chương 1</a>
      <a class="btn btn-soft" href="#quiz">Ôn thi</a>
      <a class="btn btn-soft" href="#detective">Ứng dụng AI</a>
      ${[primary, secondary].filter((m) => m && (m.kind === 'draft' || m.kind === 'last')).slice(0, 1).map((m) => `<a class="btn btn-soft" href="${escapeHtml(m.href)}">Tiếp tục bài dang dở</a>`).join('')}
    </nav>

    <div class="ov-top">
      <section class="sv-sheet ov-continue" aria-labelledby="ov-continue-title">
        <p class="sv-lead">Chào ${escapeHtml(firstName)}, việc nên làm bây giờ:</p>
        <h2 id="ov-continue-title">${escapeHtml(primary.title)}</h2>
        <p>${escapeHtml(primary.reason)}</p>
        <div class="flex wrap gap-2">
          <a class="btn btn-primary btn-lg" href="${escapeHtml(primary.href)}">${escapeHtml(primary.cta)}</a>
          ${secondary ? `<a class="btn btn-secondary btn-lg" href="${escapeHtml(secondary.href)}">${escapeHtml(secondary.cta)}</a>` : ''}
        </div>
        ${secondary ? `<p class="sv-hint">Hoặc: ${escapeHtml(secondary.title)}. ${escapeHtml(secondary.reason)}</p>` : ''}
        <div class="ov-facts mt-3 mb-0">
          <div><span>Tự làm đúng, không gợi ý</span><strong>${evidence(lensSummary.independentCorrect, 'đề')}</strong></div>
          <div><span>Đúng ở tình huống mới</span><strong>${lensSummary.transferTried ? `${lensSummary.transferPassed}/${lensSummary.transferTried} đề` : 'Chưa đủ dữ liệu'}</strong></div>
          <div><span>Đến hạn ôn hôm nay</span><strong>${due.length ? `<a href="#errordna">${due.length} bài</a>` : '0 bài'}</strong></div>
          <div><span>Còn nhớ sau 30 ngày</span><strong>${lensSummary.retainedObjectives ? `${lensSummary.retainedObjectives}/42 bài` : 'Chưa đủ dữ liệu'}</strong></div>
        </div>
      </section>

      <section class="sv-sheet ov-progress" aria-labelledby="ov-progress-title">
        <h2 id="ov-progress-title">Tiến độ 8 chương</h2>
        <dl class="facts">
          <div><dt>Chương vào học được</dt><dd>${reachable.length}/${chapters.length}</dd></div>
          <div><dt>Chương đạt ngưỡng ôn thi</dt><dd>${passed.length}/${chapters.length}</dd></div>
        </dl>
        <ol class="ov-steps">
          ${chapters.map((c) => {
            const s = chapterStatus(p, c);
            const note = s.state === 'completed' ? 'đạt ngưỡng ôn thi' : s.state === 'locked' ? 'chưa vào được' : 'vào học được, chưa đạt ngưỡng';
            return `<li class="is-${s.state}"><b>${c.id}</b><span class="sr-only">Chương ${c.id}: ${note}</span></li>`;
          }).join('')}
        </ol>
        <p class="sv-hint mb-0">Đậm: đạt ngưỡng (đúng ít nhất 2/3 câu gốc). Viền: vào học được. Nét đứt: chưa vào được. Ngưỡng ôn thi không có nghĩa là đã thành thạo.</p>
      </section>
    </div>

    <dl class="ov-stats">
      <div><dt>Điểm quá trình</dt><dd>${hasScores ? (0.2 * att + 0.4 * asg + 0.4 * qz).toFixed(2) : 'Chưa có'}</dd><span>${hasScores ? 'Điểm mẫu: 20% chuyên cần, 40% bài tập, 40% quiz' : 'Giảng viên chưa nhập điểm thành phần'}</span></div>
      <div><dt>Điểm chuyên cần</dt><dd>${typeof att === 'number' ? att.toFixed(1) : 'Chưa có'}</dd><span>${checkedInToday(p) ? 'Hôm nay đã điểm danh' : '<a href="#attendance">Hôm nay chưa điểm danh</a>'}</span></div>
      <div><dt>Tham khảo PDF (tùy chọn)</dt><dd>${minutes} phút</dd><span>Thời gian mở PDF, không tính là đã hiểu</span></div>
      <div><dt>Điểm Detective</dt><dd>${p.detectivePoints}</dd><span>${p.detectiveCompleted.length}/${(db.detectiveMissions || []).length} vụ án đã phá</span></div>
    </dl>

    <div class="ov-bottom">
      <section class="sv-sheet" aria-labelledby="ov-tasks-title">
        <div class="sv-sheet-head"><h2 id="ov-tasks-title">Việc nên làm hôm nay</h2></div>
        ${tasks.length ? `
          <ul class="ov-tasks">
            ${tasks.map((t) => `<li><a href="${t.href}"><span><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(t.note)}</small></span>${icon('arrow')}</a></li>`).join('')}
          </ul>
          <p class="sv-hint">Gợi ý tính từ tiến độ đã lưu của bạn, không phải hạn nộp.</p>` : `
          <p class="sv-empty">Không còn việc tồn đọng. Thử một phân phối mới trong <a href="./student-distribution-explorer.html">Phòng thí nghiệm</a>.</p>`}
      </section>

      <section class="sv-sheet" aria-labelledby="ov-improve-title">
        <div class="sv-sheet-head"><h2 id="ov-improve-title">Nên cải thiện</h2></div>
        <p>${escapeHtml(errorHeadline(errors))}</p>
        ${weakChapter ? `<p>Chương có nhiều lỗi nhất: <a href="#curriculum/${weakChapter.id}">Chương ${weakChapter.id}, ${escapeHtml(weakChapter.shortTitle)}</a>.</p>` : ''}
        ${errors.errors ? '<a class="btn btn-secondary btn-sm" href="#errordna">Xem lỗi và cách sửa</a>' : '<p class="sv-hint">Làm bài ở bước Vận dụng hoặc thi thử để thấy chỗ hay nhầm.</p>'}
        <p class="sv-hint ov-exam">${lastExam ? `Lần thi thử gần nhất: ${lastExam.score.toFixed(1)}/10 (${new Date(lastExam.takenAt).toLocaleDateString('vi-VN')}).` : 'Bạn chưa làm bài thi thử nào.'} <a href="#quiz">Thi thử</a></p>
      </section>

      <section class="sv-sheet ov-chapters" aria-labelledby="ov-chapters-title">
        <div class="sv-sheet-head"><h2 id="ov-chapters-title">Từng chương</h2><a href="#curriculum">Mở lộ trình</a></div>
        <ol>
          ${chapters.map((c) => {
            const s = chapterStatus(p, c);
            const label = `Chương ${c.id}, ${escapeHtml(c.shortTitle)}`;
            return `
              <li class="is-${s.state}">
                ${s.state === 'locked' ? `<span>${label}</span>` : `<a href="#curriculum/${c.id}">${label}</a>`}
                <span class="sv-meter" role="img" aria-label="Đúng ${s.correct} trên ${s.total} câu ôn thi"><i style="width:${s.total ? (100 * s.correct) / s.total : 0}%"></i></span>
                <small>${s.state === 'locked' ? 'Chưa vào được' : `${s.correct}/${s.total} câu đúng`}</small>
              </li>`;
          }).join('')}
        </ol>
      </section>
    </div>`;
}

/**
 * G2: Gắn khung Dự đoán nhanh từ Giảng viên dùng chung cho mọi tab trong Không gian Sinh viên.
 * Đồng bộ tức thì qua cả BroadcastChannel lẫn sự kiện storage (LocalStorage).
 */
export function mountStudentLivePoll(pollHost, user) {
  if (!pollHost || !user) return;
  const normClass = (c) => String(c || '').trim().toUpperCase();
  const myClass = normClass(user.className);
  const matchesPoll = (pl) => Boolean(
    pl && pl.status === 'open' && (!pl.classId || !myClass || normClass(pl.classId) === myClass)
  );
  const liveChan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('statlens_live_sim_v1') : null;

  const renderLivePoll = (poll) => {
    if (!matchesPoll(poll)) {
      pollHost.innerHTML = '';
      return;
    }
    const myVote = (poll.votes || []).find((v) => v.studentId === user.id);
    pollHost.innerHTML = `
      <section class="sv-sheet mb-3" aria-labelledby="sv-g2-title">
        <div class="sv-sheet-head">
          <div>
            <h2 id="sv-g2-title">Dự đoán nhanh trên lớp (G2): ${escapeHtml(poll.title)}</h2>
            <p class="sv-hint">Giảng viên ${escapeHtml(poll.createdBy || '')} đang mở phiên dự đoán trực tiếp cho lớp ${escapeHtml(poll.classId)}.</p>
          </div>
          <span class="badge badge-primary">Đang mở</span>
        </div>
        <p class="text-sm mb-2">${escapeHtml(poll.prompt)}</p>
        <div class="flex wrap gap-2">
          ${(poll.options || []).map((o) => `
            <button type="button" class="btn ${myVote?.choice === o.id ? 'btn-primary' : 'btn-secondary'} btn-sm sv-g2-choice" data-choice="${escapeHtml(o.id)}">
              ${myVote?.choice === o.id ? '✓ ' : ''}${escapeHtml(o.label)}
            </button>`).join('')}
        </div>
        ${myVote ? `<p class="sv-hint mt-2 mb-0">✓ Đã gửi dự đoán của bạn lúc ${escapeHtml(myVote.at)}. Kết quả đã đồng bộ trực tiếp sang màn hình giảng viên.</p>` : ''}
      </section>`;
    pollHost.querySelectorAll('.sv-g2-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        try {
          const updated = submitStudentLivePrediction(poll.id, {
            studentId: user.id,
            studentCode: user.code,
            studentName: user.name,
            choice: btn.dataset.choice
          }, user);
          liveChan?.postMessage({ type: 'VOTE_SUBMITTED', pollId: poll.id, studentName: user.name });
          renderLivePoll(updated);
          showToast('Đã gửi dự đoán tới phiên trực tiếp của giảng viên!', 'success');
        } catch (err) {
          showToast(err.message || 'Không thể gửi dự đoán.', 'danger');
        }
      });
    });
  };

  const refreshFromDb = (fallbackPoll = null) => {
    const latestDb = getDBSync();
    const freshPoll = (latestDb?.livePolls || []).find(matchesPoll) || (matchesPoll(fallbackPoll) ? fallbackPoll : null);
    renderLivePoll(freshPoll);
  };

  refreshFromDb();
  liveChan?.addEventListener('message', (ev) => {
    if (ev.data?.type === 'POLL_UPDATED') {
      refreshFromDb(ev.data.poll);
    }
  });
  window.addEventListener('storage', (ev) => {
    if (!ev.key || ev.key === 'statlens_db_v1') refreshFromDb();
  });
}
