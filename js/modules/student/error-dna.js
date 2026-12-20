/**
 * Error DNA: phân tích các lỗi đã ghi nhận từ bài tập và bài thi thử.
 */
import { getStudentProgress, getLensEvidenceSummary, exportAnonymizedPilotCSV } from '../../api.js';
import { escapeHtml, showToast } from '../../main.js';
import { countErrors } from './progress.js';
import { getMisconception } from '../lens-content.js';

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
  if (!records.length && lensEv.totalAttempts === 0) {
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

  const byType = records.length ? countErrors(records, 'type') : [];
  const counts = Object.fromEntries(byType);
  const names = [...byType.map(([n]) => n), ...Object.keys(CATEGORIES).filter((n) => !counts[n])];
  const max = byType[0]?.[1] || 1;
  const leaders = byType.filter(([, n]) => n === max).map(([n]) => `<strong>${escapeHtml(n)}</strong>`);
  const chapterLink = (id) => {
    const c = db.chapters.find((x) => x.id === id);
    if (!c) return '';
    const label = `Chương ${c.id}, ${escapeHtml(c.shortTitle)}`;
    return c.id <= p.unlockedChapter ? `<a href="#curriculum/${c.id}/lens">${label}</a>` : label;
  };
  const advice = byType.filter(([n]) => CATEGORIES[n]).slice(0, 2);
  const specificMiscIds = [...new Set(records.map((r) => r.misconceptionId).filter(Boolean))].slice(0, 4);

  root.innerHTML = `
    <section class="sv-sheet" aria-labelledby="dna-evidence">
      <div class="sv-sheet-head">
        <h2 id="dna-evidence">Minh chứng năng lực LENS × Error DNA</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-export-pilot-csv">Xuất CSV ẩn danh (Pilot)</button>
      </div>
      <p class="sv-hint">Phân biệt rõ câu làm đúng độc lập với câu cần gợi ý — chỉ phản ánh bằng chứng bài làm hiện tại, không gán nhãn năng lực cố định.</p>
      <dl class="facts mt-2">
        <div><dt>Đúng độc lập</dt><dd class="font-mono">${lensEv.independentCorrect}</dd></div>
        <div><dt>Đúng có gợi ý</dt><dd class="font-mono">${lensEv.hintedCorrect}</dd></div>
        <div><dt>Bài chuyển giao đạt</dt><dd class="font-mono">${lensEv.transferPassed}</dd></div>
        <div><dt>Cần ôn lại (1–3–7 ngày)</dt><dd class="font-mono">${lensEv.activeReviews.length}</dd></div>
      </dl>
    </section>

    ${specificMiscIds.length ? `
      <section class="sv-sheet" aria-labelledby="dna-misc">
        <h2 id="dna-misc">Ngộ nhận cụ thể đã chẩn đoán (vòng sửa lỗi LENS)</h2>
        <div class="dna-advice">
          ${specificMiscIds.map((mid) => {
            const m = getMisconception(mid);
            if (!m) return '';
            const canOpen = m.chapterId <= p.unlockedChapter;
            return `
              <article>
                <h3>${escapeHtml(m.label)}</h3>
                <p><strong>Chẩn đoán:</strong> ${escapeHtml(m.diagnosis)}</p>
                <p><strong>Bước tiếp theo:</strong> ${escapeHtml(m.nextAction)}</p>
                <div class="flex wrap gap-2 mt-2">
                  <a class="btn btn-soft btn-sm" href="#aitutor/context/${m.chapterId}/${escapeHtml(m.id)}">Hỏi LENS Mentor</a>
                  ${canOpen ? `<a class="btn btn-secondary btn-sm" href="#curriculum/${m.chapterId}/lens">Học lại bằng câu hỏi khác (CH0${m.chapterId})</a>` : ''}
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>` : ''}

    ${records.length ? `
    <div class="sv-cols">
      <section class="sv-sheet" aria-labelledby="dna-title">
        <div class="sv-sheet-head"><h2 id="dna-title">Bạn hay sai kiểu nào</h2><span class="font-mono">${records.length} lỗi đã ghi</span></div>
        <p>${leaders.length > 1
          ? `${leaders.join(' và ')} xuất hiện ngang nhau.`
          : `${leaders[0]} chiếm ${Math.round((max / records.length) * 100)}% số lỗi của bạn.`}
          ${records.length < 5 ? 'Dữ liệu còn ít, nhận định sẽ rõ hơn khi bạn làm thêm bài.' : ''}</p>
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
          ${countErrors(records, 'chapterId').slice(0, 5).map(([id, n]) => `<li>${chapterLink(id) || 'Chủ đề khác'}<span class="font-mono">${n} lỗi</span></li>`).join('')}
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
