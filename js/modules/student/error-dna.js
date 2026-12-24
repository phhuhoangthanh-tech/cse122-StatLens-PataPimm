/**
 * Error DNA và lịch ôn theo ngày 1/3/7/14/30:
 * - Phân tích lỗi theo bằng chứng & liên kết sửa lỗi tới đúng bài N
 * - Hàng đợi "Ôn hôm nay (5–10 phút)" không phạt ngày bỏ lỡ, hỗ trợ "Để hôm khác"
 */
import {
  getStudentProgress, getLensEvidenceSummary, exportAnonymizedPilotCSV,
  deferObjectiveReview, toLocalDateKey, V6_MILESTONE_LABELS
} from '../../api.js';
import { escapeHtml, showToast } from '../../main.js';
import { errorSummary, errorHeadline } from './progress.js';
import { reviewHref, dueReviews, lessonOfSchedule } from '../curriculum/review.js';
import { getMisconception } from '../lens-content.js';
import { getMicroLesson } from '../curriculum/registry.js';
import { diagnoses, DIMENSIONS, DIAGNOSIS_LABELS } from '../curriculum/s-rubric.js';

const CATEGORIES = {
  'Sai công thức': {
    why: 'Nhớ ký hiệu nhưng chưa gắn công thức với đại lượng nó đo.',
    fix: 'Với mỗi công thức, nói thành lời từng ký hiệu là gì trước khi thay số.',
    href: './pages/student/student-formula-reference.html',
    cta: 'Mở bảng công thức'
  },
  'Sai điều kiện áp dụng': {
    why: 'Chọn phương pháp trước khi kiểm tra giả thiết của nó.',
    fix: 'Luôn trả lời ba câu: đã biết σ chưa, n bao nhiêu, đề hỏi một phía hay hai phía.',
    href: '#aitutor/z-hay-t',
    cta: 'Hỏi Tutor: khi nào dùng Z, khi nào dùng t'
  },
  'Sai phép tính': {
    why: 'Phương pháp đúng nhưng sai ở bước thay số.',
    fix: 'Tính lại từng bước và so từng giá trị trung gian, đừng chỉ so kết quả cuối.',
    href: './student-stats-calculator.html',
    cta: 'Mở máy tính từng bước'
  },
  'Sai suy luận': {
    why: 'Con số đúng nhưng diễn giải sai ý nghĩa.',
    fix: 'Viết kết luận bằng lời của bài toán, không dùng ký hiệu.',
    href: '#detective',
    cta: 'Luyện kết luận với Detective'
  },
  'Sai đọc biểu đồ': {
    why: 'Chưa nối diện tích dưới đường cong với xác suất.',
    fix: 'Kéo tham số và đoán diện tích trước khi nhìn kết quả.',
    href: './student-distribution-explorer.html',
    cta: 'Mở phòng thí nghiệm'
  }
};

export function renderErrorDNA(root, { user, db }) {
  const p = getStudentProgress(user.id);
  const records = p.errorRecords || [];
  const lensEv = getLensEvidenceSummary(p);
  if (!records.length && lensEv.totalAttempts === 0 && !Object.keys(lensEv.schedules || {}).length) {
    root.innerHTML = `
      <section class="sv-sheet sv-blank">
        <h2>Chưa có lỗi nào để phân tích</h2>
        <p>Error DNA chỉ dùng dữ liệu thật của bạn. Mỗi câu trả lời sai trong hoạt động LENS, bài tập cuối chương hoặc bài thi thử được lưu kèm chẩn đoán lỗi, rồi hiện ở đây.</p>
        <div class="flex wrap gap-2">
          <a class="btn btn-primary" href="#curriculum/${p.unlockedChapter}/lens">Học theo LENS Chương ${p.unlockedChapter}</a>
          <a class="btn btn-secondary" href="#curriculum/${p.unlockedChapter}/practice">Làm bài tập</a>
          <a class="btn btn-secondary" href="#quiz">Thi thử</a>
        </div>
      </section>`;
    return;
  }

  const summary = errorSummary(p);
  const { byType } = summary;
  const counts = Object.fromEntries(byType);
  const names = [...byType.map(([n]) => n), ...Object.keys(CATEGORIES).filter((n) => !counts[n])];
  const max = byType[0]?.[1] || 1;
  const chapterLink = (id) => {
    const c = db.chapters.find((x) => x.id === id);
    if (!c) return '';
    const label = `Chương ${c.id}, ${escapeHtml(c.shortTitle)}`;
    return c.id <= p.unlockedChapter ? `<a href="#curriculum/${c.id}/lens">${label}</a>` : label;
  };
  const advice = byType.filter(([n]) => CATEGORIES[n]).slice(0, 2);
  const specificMiscIds = [...new Set(records.map((r) => r.misconceptionId).filter(Boolean))].slice(0, 4);
  // Bài của chương chưa vào được (gặp trong đề tích hợp) vẫn đếm nhưng xếp sau, vì chưa mở được để ôn.
  const reachable = (lesson) => lesson.chapterId <= p.unlockedChapter;
  const due = dueReviews(p).sort((a, b) => Number(reachable(b.lesson)) - Number(reachable(a.lesson)));
  const dueQueue = due.slice(0, 5);
  const scheduledList = Object.values(lensEv.schedules || {}).filter(Boolean);

  const bySkill = diagnoses(p.lens?.attempts || []).filter((d) => getMicroLesson(d.lessonId))
    .sort((a, b) => Number(a.state === 'fresh_pass') - Number(b.state === 'fresh_pass'));
  const skillHtml = (d) => {
    const lesson = getMicroLesson(d.lessonId);
    const e = d.evidence;
    const record = records.find((r) => r.questionId === e.questionId && r.variantId === e.variantId && r.lessonId === e.lessonId);
    return `<li>
      <strong>Bài ${escapeHtml(lesson.code)} · ${d.dim}: ${escapeHtml(DIMENSIONS[d.dim].label)}</strong>
      <div class="sv-hint">${escapeHtml(DIAGNOSIS_LABELS[d.state])}</div>
      <details><summary>Vì sao có nhận định này?</summary>
        <p class="sv-hint">${escapeHtml(String(e.timestamp).slice(0, 10))} · phần ${d.dim} chưa đạt (${d.fails} lần) · đề ${escapeHtml(e.variantId)} · ${e.wasIndependent ? 'làm một mình' : 'có hỗ trợ hoặc làm lại'}</p>
        <p class="sv-hint">${escapeHtml(record?.detail || e.choiceId)}</p></details>
      ${d.state === 'fresh_pass' ? '' : !reachable(lesson) ? `<p class="sv-hint">Sửa được khi bạn vào Chương ${lesson.chapterId}</p>` : `<div class="flex wrap gap-2">
        <a class="btn btn-secondary btn-sm" data-repair="${d.dim}" data-lesson="${escapeHtml(lesson.id)}" href="#curriculum/${lesson.chapterId}/lens/${lesson.id}/N">Sửa đúng chỗ</a>
        <a class="btn btn-primary btn-sm" href="${reviewHref(lesson, p.lens)}">Làm bài mới</a></div>`}
    </li>`;
  };

  const stageLabel = (s) => {
    if (s.status === 'retained') return 'Còn nhớ sau 30 ngày';
    if (s.needsRepair) return 'Cần sửa lỗi rồi làm bài mới';
    if (s.status === 'guided') return 'Làm được có hướng dẫn';
    const nextLbl = V6_MILESTONE_LABELS[Math.min(V6_MILESTONE_LABELS.length - 1, s.reviewStage || 0)] || 'D+1';
    const date = s.nextDueDate ? s.nextDueDate.split('-').reverse().join('/') : 'hôm nay';
    return `${s.nextDueDate <= toLocalDateKey() ? 'Đến hạn ôn từ' : 'Ôn lại vào'} ${date} (mốc ${nextLbl.slice(2)} ngày)`;
  };

  root.innerHTML = `
    <section class="sv-sheet" aria-labelledby="dna-evidence">
      <div class="sv-sheet-head">
        <h2 id="dna-evidence">Hồ sơ lỗi sai và ôn tập (Error DNA)</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-export-pilot-csv">Xuất CSV ẩn danh</button>
      </div>
      <p class="sv-hint">Từ lỗi sai của bài làm, tìm đúng phần N cần củng cố, kiểm chứng lại bằng bài mới chưa thấy và theo dõi lịch ôn sau 1, 3, 7, 14 và 30 ngày. Lỗi là việc sửa được, không phải nhãn năng lực.</p>
      <dl class="facts mt-2">
        <div><dt>Tự làm đúng, không gợi ý</dt><dd class="font-mono">${lensEv.independentCorrect}</dd></div>
        <div><dt>Đúng khi củng cố hoặc có gợi ý</dt><dd class="font-mono">${lensEv.hintedCorrect}</dd></div>
        <div><dt>Đúng ở tình huống mới</dt><dd class="font-mono">${lensEv.transferTried ? `${lensEv.transferPassed}/${lensEv.transferTried} đề` : 'Chưa làm'}</dd></div>
        <div><dt>Đến hạn ôn hôm nay</dt><dd class="font-mono">${due.length}</dd></div>
        <div><dt>Còn nhớ sau 30 ngày</dt><dd class="font-mono">${lensEv.retainedObjectives || 0}</dd></div>
      </dl>
    </section>

    ${bySkill.length ? `<section class="sv-sheet" aria-labelledby="dna-skill">
      <h2 id="dna-skill">Việc cần sửa theo bài (K tính · C hiểu · T vận dụng)</h2>
      <p class="sv-hint">Mỗi nhận định dựa trên một lượt làm cụ thể, có thể sai; làm đúng bài mới sẽ đổi trạng thái. Lời giải thích bằng lời của bạn chưa được chấm.</p>
      <ul class="dna-chapters dna-skills">${bySkill.slice(0, 12).map(skillHtml).join('')}</ul>
    </section>` : ''}

    <section class="sv-sheet" aria-labelledby="dna-retention">
      <div class="sv-sheet-head">
        <div>
          <h2 id="dna-retention">Ôn hôm nay (5–10 phút)</h2>
          <p class="sv-hint mb-0">${dueQueue.length
            ? `${due.length} bài đến hạn${due.length > dueQueue.length ? `, dưới đây là ${dueQueue.length} bài nên ôn trước` : ''}. Bạn có thể làm ngay hoặc bấm “Để hôm khác” mà không bị phạt.`
            : 'Hôm nay chưa có mục tiêu nào quá hạn. Bạn có thể tiếp tục Học hiểu sâu hoặc luyện bài mới.'}</p>
        </div>
      </div>
      ${dueQueue.length ? `
        <ul class="dna-chapters mt-2" id="dna-due-list">
          ${dueQueue.map((item) => {
            const { lesson } = item;
            const title = `Bài ${lesson.code}: ${lesson.title}`;
            const open = bySkill.find((d) => d.lessonId === lesson.id && d.state !== 'fresh_pass');
            const repairHref = `#curriculum/${lesson.chapterId}/lens/${lesson.id}/N`;
            return `
              <li class="flex wrap justify-between items-center gap-2">
                <div>
                  <strong>${escapeHtml(title)}</strong>
                  <div class="sv-hint">${escapeHtml(stageLabel(item))}</div>
                </div>
                <div class="flex wrap gap-2">
                  ${reachable(lesson) ? `${item.needsRepair ? `<a class="btn btn-secondary btn-sm" ${open ? `data-repair="${open.dim}" data-lesson="${escapeHtml(lesson.id)}"` : ''} href="${repairHref}">${open ? 'Sửa đúng chỗ' : 'Ôn lại phần N'}</a>` : ''}
                  <a class="btn btn-primary btn-sm" href="${reviewHref(lesson, p.lens)}">Làm bài mới</a>` : `<span class="sv-hint">Ôn được khi bạn vào Chương ${lesson.chapterId}</span>`}
                  <button type="button" class="btn btn-soft btn-sm" data-defer-obj="${escapeHtml(item.objectiveId)}">Để hôm khác</button>
                </div>
              </li>`;
          }).join('')}
        </ul>` : ''}
      ${scheduledList.length ? `
        <details class="worked-box mt-3" open>
          <summary><strong>Tiến triển từng bài (${scheduledList.length} bài đang theo dõi)</strong></summary>
          <ul class="dna-chapters mt-2">
            ${scheduledList.map((s) => {
              const lesson = lessonOfSchedule(s);
              const label = lesson ? `Bài ${lesson.code}: ${lesson.title}` : s.objectiveId;
              const stepsTxt = s.status === 'retained'
                ? `Còn nhớ sau 30 ngày (${s.retainedAt || ''})`
                : (s.needsRepair
                  ? `Có dấu hiệu nhầm → Cần ôn lại phần N → Làm bài mới`
                  : s.status === 'guided' ? 'Đã làm đúng câu củng cố → Làm một bài mới để vào lịch ôn' : `Đã làm đúng bài mới (${s.lastQualifiedSuccessAt || 'gần đây'}) → ${stageLabel(s)}`);
              return `<li><strong>${escapeHtml(label)}</strong><span class="sv-hint">${escapeHtml(stepsTxt)}</span></li>`;
            }).join('')}
          </ul>
        </details>` : ''}
    </section>

    ${specificMiscIds.length ? `
      <section class="sv-sheet" aria-labelledby="dna-misc">
        <h2 id="dna-misc">Hiểu nhầm cụ thể đã gặp</h2>
        <div class="dna-advice">
          ${specificMiscIds.map((mid) => {
            const m = getMisconception(mid);
            if (!m) return '';
            const canOpen = m.chapterId <= p.unlockedChapter;
            const targetLesson = getMicroLesson(m.lessonId);
            const repairHref = targetLesson
              ? `#curriculum/${targetLesson.chapterId}/lens/${targetLesson.id}/N`
              : `#curriculum/${m.chapterId}/lens`;
            return `
              <article>
                <h3>${escapeHtml(m.label)}</h3>
                <p><strong>Chẩn đoán:</strong> ${escapeHtml(m.diagnosis)}</p>
                <p><strong>Bước tiếp theo:</strong> ${escapeHtml(m.nextAction)}</p>
                <div class="flex wrap gap-2 mt-2">
                  <a class="btn btn-soft btn-sm" href="#aitutor/context/${m.chapterId}/${escapeHtml(m.id)}">Hỏi LENS Mentor</a>
                  ${canOpen ? `<a class="btn btn-secondary btn-sm" href="${repairHref}">Ôn đúng phần N (${targetLesson ? `Bài ${escapeHtml(targetLesson.code)}` : `CH0${m.chapterId}`})</a>` : ''}
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>` : ''}

    ${records.length ? `
    <div class="sv-cols">
      <section class="sv-sheet" aria-labelledby="dna-title">
        <div class="sv-sheet-head"><h2 id="dna-title">Bạn hay sai kiểu nào</h2><span class="font-mono">${records.length} lỗi đã ghi</span></div>
        <p>${escapeHtml(errorHeadline(summary))}</p>
        <dl class="dna-bars">
          ${names.map((n) => `
            <div>
              <dt>${escapeHtml(n)}</dt>
              <dd><span class="dna-bar"><i style="width:${((counts[n] || 0) / max) * 100}%"></i></span><b>${counts[n] || 0}</b></dd>
            </div>`).join('')}
        </dl>
      </section>

      <section class="sv-sheet" aria-labelledby="dna-where">
        <div class="sv-sheet-head"><h2 id="dna-where">Sai ở chương nào</h2></div>
        <ul class="dna-chapters">
          ${summary.byChapter.slice(0, 5).map(([id, n]) => `<li>${chapterLink(id) || 'Chủ đề khác'}<span class="font-mono">${n} lỗi</span></li>`).join('')}
        </ul>
        <p class="sv-hint">Chọn một chương để mở lại hành trình LENS và luyện tập chương đó.</p>
      </section>
    </div>

    ${advice.length ? `
      <section class="sv-sheet" aria-labelledby="dna-advice">
        <h2 id="dna-advice">Nên sửa thế nào</h2>
        <div class="dna-advice">
          ${advice.map(([n]) => {
            const c = CATEGORIES[n];
            return `
              <article>
                <h3>${n}</h3>
                <p><strong>Vì sao hay gặp:</strong> ${c.why}</p>
                <p><strong>Cách sửa:</strong> ${c.fix}</p>
                <a href="${c.href}">${c.cta}</a>
              </article>`;
          }).join('')}
        </div>
      </section>` : ''}

    <section class="sv-sheet" aria-labelledby="dna-log">
      <h2 id="dna-log">Nhật ký lỗi</h2>
      <ol class="dna-log">
        ${records.map((r) => `
          <li>
            <div><strong>${escapeHtml(r.type)}</strong><time>${escapeHtml(r.timestamp)}</time></div>
            <p>${escapeHtml(r.detail)}</p>
            <small>${chapterLink(r.chapterId) || escapeHtml(r.topic)}</small>
          </li>`).join('')}
      </ol>
    </section>` : ''}`;

  root.querySelectorAll('[data-repair]').forEach((link) => link.addEventListener('click', () => {
    sessionStorage.setItem(`statlens_repair:${link.dataset.lesson}`, link.dataset.repair);
  }));
  root.querySelectorAll('[data-defer-obj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deferObjectiveReview(btn.dataset.deferObj, 1, user.id);
      showToast('Đã chuyển bài sang ngày mai. Tiến độ không bị trừ.', 'info');
      renderErrorDNA(root, { user, db });
    });
  });

  document.getElementById('btn-export-pilot-csv')?.addEventListener('click', () => {
    const csv = exportAnonymizedPilotCSV(p, 'ANON-LOCAL');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'statlens-lens-pilot-anonymized.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất file CSV ẩn danh (không chứa họ tên/mã SV/email).', 'success');
  });
}
