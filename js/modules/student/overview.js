/**
 * Tổng quan: hôm nay làm gì, học dở ở đâu, đang thế nào, cần cải thiện gì.
 */
import { getStudentProgress, getNotificationsForUser, getLensEvidenceSummary, getDBSync, submitStudentLivePrediction } from '../../api.js';
import { escapeHtml, icon, showToast } from '../../main.js';
import { renderDistributionSVG, normalQuantile } from '../distribution.js';
import { chapterStatus, nextChapter, countErrors, checkedInToday } from './progress.js';

function buildTasks(progress, db, next) {
  const tasks = [];
  if (!checkedInToday(progress)) {
    tasks.push({ href: '#attendance', title: 'Điểm danh buổi học hôm nay', note: 'Nhập mã hoặc quét QR của giảng viên' });
  }
  if (next) {
    const s = chapterStatus(progress, next);
    tasks.push({ href: `#curriculum/${next.id}/lens`, title: `Học hiểu sâu Chương ${next.id}`, note: next.title });
    if (s.correct < s.required) {
      tasks.push({
        href: `#curriculum/${next.id}/exam`,
        title: `Ôn thi & làm đúng thêm ${s.required - s.correct} câu Chương ${next.id}`,
        note: next.id < db.chapters.length ? `Đủ ${s.required}/${s.total} câu gốc là mở Chương ${next.id + 1}` : 'Hoàn thành chương cuối của giáo trình'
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
  const next = nextChapter(p, chapters);
  const status = next && chapterStatus(p, next);
  const share = chapters.length ? p.completedChapters.length / chapters.length : 0;
  const last = chapters.find((c) => c.id === p.recentLessons?.[0]);
  const notifs = getNotificationsForUser(user).filter((n) => !n.read);
  const minutes = Math.round(Object.values(p.chapterProgress || {}).reduce((sum, cp) => sum + (cp.readingSeconds || 0), 0) / 60);
  const { attendanceScore: att, assignmentScore: asg, quizScore: qz } = user;
  const hasScores = [att, asg, qz].every((v) => typeof v === 'number');
  const tasks = buildTasks(p, db, next);
  const [topError] = countErrors(p.errorRecords, 'type');
  const [weakChapterId] = countErrors(p.errorRecords, 'chapterId')[0] || [];
  const weakChapter = chapters.find((c) => c.id === weakChapterId);
  const lastExam = p.quizHistory?.[0];
  const lensSummary = getLensEvidenceSummary(p);
  const firstName = user.name.trim().split(/\s+/).pop();
  const livePolls = (db.livePolls || []).filter((pl) => pl.status === 'open' && (!pl.classId || pl.classId === user.className));
  const activePoll = livePolls[0] || null;

  root.innerHTML = `
    <div id="sv-live-poll-host"></div>
    ${notifs.length ? `
      <a class="sv-notice" href="./notifications.html">
        ${icon('bell')}
        <span><strong>${escapeHtml(notifs[0].title)}</strong> ${escapeHtml(notifs[0].message)}</span>
        <span class="sv-notice-more">${notifs.length > 1 ? `Xem ${notifs.length} thông báo` : 'Xem thông báo'}</span>
      </a>` : ''}

    <div class="ov-top">
      <section class="sv-sheet ov-continue" aria-labelledby="ov-continue-title">
        ${next ? `
          <p class="sv-lead">Chào ${escapeHtml(firstName)}, tiếp tục từ chỗ bạn dừng lại.</p>
          <h2 id="ov-continue-title">Chương ${next.id}: ${escapeHtml(next.title)}</h2>
          <div class="ov-facts">
            <div><span>Đúng độc lập (LENS)</span><strong>${lensSummary.independentCorrect} câu</strong></div>
            <div><span>Chuyển giao đạt</span><strong>${lensSummary.transferPassed} bài</strong></div>
            <div><span>Mở khóa chương ${next.id}</span><strong>${status.correct}/${status.total} câu</strong></div>
          </div>
          <div class="flex wrap gap-2">
            <a class="btn btn-primary btn-lg" href="#curriculum/${next.id}/lens">Học hiểu sâu (Chương ${next.id})</a>
            <a class="btn btn-secondary btn-lg" href="#curriculum/${next.id}/exam">Ôn thi &amp; Kiểm tra</a>
            <a class="btn btn-soft btn-lg" href="#curriculum/intro">Bắt đầu từ đây (CH00)</a>
          </div>
          ${lensSummary.evaluatedQuestions > 0 ? `<p class="sv-hint mt-2">Minh chứng LENS: <strong>${lensSummary.independentCorrect}</strong> đúng độc lập, <strong>${lensSummary.hintedCorrect}</strong> đúng có gợi ý, <strong>${lensSummary.transferPassed}</strong> bài chuyển giao đạt.</p>` : '<p class="sv-hint mt-2">Mới học lần đầu? Xem <a href="#curriculum/intro">CH00 Khởi động 5 phút</a> hoặc vào thẳng Chương 1 theo 4 bước L → E → N → S.</p>'}
          ${last && last.id !== next.id ? `<p class="sv-hint">Bài mở gần nhất: <a href="#curriculum/${last.id}">Chương ${last.id}, ${escapeHtml(last.shortTitle)}</a></p>` : ''}
        ` : `
          <p class="sv-lead">Chào ${escapeHtml(firstName)}, bạn đã đi hết giáo trình.</p>
          <h2 id="ov-continue-title">Hoàn thành ${chapters.length} chương</h2>
          <p>Kiểm tra xem bạn còn nhớ bao nhiêu bằng bài thi thử, hoặc ôn lại các lỗi từng mắc.</p>
          <div class="flex wrap gap-2">
            <a class="btn btn-primary btn-lg" href="#quiz">Vào thi thử</a>
            <a class="btn btn-secondary btn-lg" href="#curriculum">Xem lại giáo trình</a>
          </div>`}
      </section>

      <section class="sv-sheet ov-curve" aria-labelledby="ov-curve-title">
        <div class="sv-sheet-head">
          <h2 id="ov-curve-title">Tiến độ giáo trình</h2>
          <strong class="ov-share">${Math.round(share * 100)}%</strong>
        </div>
        <div id="ov-curve"></div>
        <p class="sv-hint">${share > 0 && share < 1
          ? `Minh họa trực quan tỷ lệ chương đã mở khóa (${p.completedChapters.length}/${chapters.length} chương, không phải xác suất thông thạo): phân vị tương ứng z = ${normalQuantile(share).toFixed(2).replace('-', '−')}.`
          : (share ? 'Bạn đã hoàn thành toàn bộ bài mở khóa 8 chương.' : 'Hoàn thành bài mở khóa Chương 1 (2/3 câu gốc) để bắt đầu tô phần tiến độ.')}</p>
      </section>
    </div>

    <dl class="ov-stats">
      <div><dt>Điểm quá trình</dt><dd>${hasScores ? (0.2 * att + 0.4 * asg + 0.4 * qz).toFixed(2) : 'Chưa có'}</dd><span>${hasScores ? 'Điểm mẫu: 20% chuyên cần, 40% bài tập, 40% quiz' : 'Giảng viên chưa nhập điểm thành phần'}</span></div>
      <div><dt>Điểm chuyên cần</dt><dd>${typeof att === 'number' ? att.toFixed(1) : 'Chưa có'}</dd><span>${checkedInToday(p) ? 'Hôm nay đã điểm danh' : '<a href="#attendance">Hôm nay chưa điểm danh</a>'}</span></div>
      <div><dt>Tham khảo PDF (tùy chọn)</dt><dd>${minutes} phút</dd><span>Lịch sử mở tab PDF, không tính mastery</span></div>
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
        ${topError ? `
          <p><strong>${escapeHtml(topError[0])}</strong> là kiểu lỗi bạn gặp nhiều nhất (${topError[1]} trong ${p.errorRecords.length} lần sai).</p>
          ${weakChapter ? `<p>Lỗi tập trung ở <a href="#curriculum/${weakChapter.id}">Chương ${weakChapter.id}, ${escapeHtml(weakChapter.shortTitle)}</a>.</p>` : ''}
          <a class="btn btn-secondary btn-sm" href="#errordna">Xem Error DNA</a>` : `
          <p class="sv-empty">Chưa ghi nhận lỗi nào. Làm bài tập cuối chương hoặc thi thử để StatLens tìm ra chỗ bạn hay nhầm.</p>`}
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
                <span class="sv-meter" role="img" aria-label="Đã đọc ${s.readPct}%"><i style="width:${s.readPct}%"></i></span>
                <small>${s.state === 'locked' ? 'Chưa mở' : `${s.correct}/${s.total} câu đúng`}</small>
              </li>`;
          }).join('')}
        </ol>
      </section>
    </div>`;

  renderDistributionSVG(document.getElementById('ov-curve'), {
    type: 'normal',
    params: { mu: 0, sigma: 1 },
    domain: [-3.6, 3.6],
    shadeRange: [-Infinity, share >= 1 ? Infinity : normalQuantile(share)]
  });

  // G2: Đồng bộ phiên Dự đoán rồi mô phỏng từ Giảng viên qua BroadcastChannel
  const pollHost = document.getElementById('sv-live-poll-host');
  const liveChan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('statlens_live_sim_v1') : null;
  const renderLivePoll = (poll) => {
    if (!pollHost) return;
    if (!poll || poll.status !== 'open' || (poll.classId && poll.classId !== user.className)) {
      pollHost.innerHTML = '';
      return;
    }
    const myVote = (poll.votes || []).find((v) => v.studentId === user.id);
    pollHost.innerHTML = `
      <section class="sv-sheet" aria-labelledby="sv-g2-title">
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
        ${myVote ? `<p class="sv-hint mt-2 mb-0">✓ Đã gửi dự đoán của bạn lúc ${escapeHtml(myVote.at)}. Kết quả sẽ đồng bộ trực tiếp sang màn hình giảng viên.</p>` : ''}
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
  renderLivePoll(activePoll);
  liveChan?.addEventListener('message', (ev) => {
    if (ev.data?.type === 'POLL_UPDATED') {
      const latestDb = getDBSync();
      const freshPoll = (latestDb?.livePolls || []).find((pl) => pl.status === 'open' && pl.classId === user.className) || ev.data.poll;
      renderLivePoll(freshPoll);
    }
  });
}
