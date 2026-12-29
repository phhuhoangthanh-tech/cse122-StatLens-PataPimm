/**
 * Đọc tiến độ học thành dữ liệu hiển thị. Không ghi gì vào LocalStorage.
 */
import { requiredExercises } from '../../api.js';

/** YYYY-MM-DD theo giờ địa phương. */
export const localDate = () => new Date().toLocaleDateString('sv-SE');

export function checkedInToday(progress) {
  // Dữ liệu mẫu chỉ có cờ true/false; lượt điểm danh mới có thêm ngày nên hết hiệu lực sau nửa đêm.
  return progress.attendanceCheckedOn
    ? progress.attendanceCheckedOn === localDate()
    : Boolean(progress.attendanceCheckedToday);
}

export const CHAPTER_STATES = {
  completed: 'Đã hoàn thành',
  current: 'Đang học',
  unlocked: 'Đã mở',
  locked: 'Chưa mở'
};

export function chapterStatus(progress, chapter) {
  const cp = progress.chapterProgress?.[String(chapter.id)] || {};
  const pdf = (chapter.materials || []).find((m) => m.type === 'pdf' && m.status === 'published');
  const viewedPages = cp.viewedPages || [];
  const totalPages = cp.totalPages || pdf?.pages || 0;
  const total = (chapter.exercises || []).length;
  const correct = (cp.completedExercises || []).length;

  let state = 'locked';
  if (progress.completedChapters.includes(chapter.id)) state = 'completed';
  else if (chapter.id === progress.unlockedChapter) state = 'current';
  else if (chapter.id < progress.unlockedChapter) state = 'unlocked';

  return {
    state,
    viewedPages,
    totalPages,
    readPct: totalPages ? Math.min(100, Math.round((viewedPages.length / totalPages) * 100)) : 0,
    // Trang xa nhất đã tới (mở lại chương không tự cộng thêm trang); đã đọc hết thì về trang 1
    resumePage: viewedPages.length < totalPages ? Math.max(1, ...viewedPages) : 1,
    readingSeconds: cp.readingSeconds || 0,
    correct,
    total,
    required: requiredExercises(total)
  };
}

/** Chương nên học tiếp: chương đang mở chưa hoàn thành, hoặc null khi đã xong toàn bộ. */
export function nextChapter(progress, chapters) {
  return chapters.find((c) => c.id === progress.unlockedChapter && !progress.completedChapters.includes(c.id))
    || chapters.find((c) => c.id <= progress.unlockedChapter && !progress.completedChapters.includes(c.id))
    || null;
}

export function countErrors(records, key) {
  const counts = new Map();
  (records || []).forEach((r) => counts.set(r[key], (counts.get(r[key]) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

/** Dưới mức này chỉ nêu số đếm, không gọi là điểm yếu. */
export const MIN_ERRORS = 5;

/**
 * Cách đếm lỗi duy nhất cho Tổng quan, Error DNA và Mentor.
 * Phạm vi: mọi lỗi đã lưu của người học (LENS, ôn thi, thi thử), không giới hạn thời gian.
 * Một lượt sai có thể có nhiều lỗi K/C/T, nên số lượt sai (attempts) khác số lỗi (errors).
 */
export function errorSummary(progress) {
  const records = progress?.errorRecords || [];
  const byType = countErrors(records, 'type');
  const byChapter = countErrors(records, 'chapterId');
  const top = byType[0]?.[1] || 0;
  const leadersOf = (list) => list.filter(([, n]) => n === list[0][1]).map(([k]) => k);
  const leaders = leadersOf(byType);
  // Lỗi thứ hai trở đi của cùng lượt có mã err-<thời điểm>-<thứ tự>.
  const attempts = new Set(records.map((r) => String(r.id).replace(/^(err-\d{12,})-\d+$/, '$1'))).size;
  const state = !records.length ? 'none' : records.length < MIN_ERRORS ? 'few' : leaders.length > 1 ? 'tie' : 'leader';
  return { errors: records.length, attempts, byType, byChapter, leaders, chapters: leadersOf(byChapter), top, state };
}

/** Câu kết luận dùng chung; trả chữ thuần, nơi hiển thị tự escape. */
export function errorHeadline(s) {
  if (s.state === 'none') return 'Chưa ghi nhận lỗi nào.';
  const size = `${s.errors} lỗi trong ${s.attempts} lượt sai`;
  const names = s.leaders.length > 1 ? `${s.leaders.slice(0, -1).join(', ')} và ${s.leaders.at(-1)}` : s.leaders[0];
  if (s.state === 'few') {
    return s.leaders.length > 1
      ? `Mới có ${size}: ${names} xuất hiện ngang nhau. Chưa đủ dữ liệu để nói bạn yếu phần nào.`
      : `Mới có ${size}, trong đó ${names} ${s.top} lần. Chưa đủ dữ liệu để nói bạn yếu phần nào.`;
  }
  return s.state === 'tie'
    ? `${names} xuất hiện ngang nhau, mỗi loại ${s.top} lần (${size}).`
    : `${names} gặp nhiều nhất: ${s.top}/${s.errors} lỗi (${size}).`;
}

/**
 * Việc nên làm ngay: một việc chính, một lối phụ. Thứ tự: người mới → ôn đến hạn → bản nháp → bài mở gần nhất → chương kế.
 * `find(lessonId)` trả bài học; `due` là hàng đợi ôn; `drafts` là bản nháp chưa nộp.
 */
export function nextMoves(progress, { find, due = [], drafts = {}, chapters = [], reviewHref, firstOf }) {
  const lens = progress.lens || {};
  const byTime = (key) => (a, b) => String(b[key]).localeCompare(String(a[key]));
  const review = due.map((s) => [s, s.lesson || find(s.lessonId)]).find(([, l]) => l && l.chapterId <= progress.unlockedChapter);
  const draft = Object.values(drafts).filter((d) => find(d.lessonId) || d.lessonId).sort(byTime('at'))[0];
  const last = Object.values(lens.lastLocation || {}).filter((l) => find(l.lessonId)).sort(byTime('updatedAt'))[0];
  const next = nextChapter(progress, chapters);
  const newcomer = !last && !due.length && !(lens.attempts || []).length && !(progress.completedExercises || []).length && !progress.completedChapters.length;
  const name = (l) => `Bài ${l.code}: ${l.title}`;
  // "Vào Chương N" là bắt đầu chương: mở bước L của bài đầu; lượt dở đã có nút "Tiếp tục" riêng.
  const start = next && firstOf?.(next.id);
  const moves = [
    newcomer && { kind: 'start', title: 'Bắt đầu từ con số 0 (CH00)', reason: 'Bạn chưa học bài nào. Mười bài nền ngắn giúp bạn đọc phân số, phần trăm, bảng và ký hiệu trước khi vào Chương 1.', href: '#curriculum/intro', cta: 'Vào bài nền' },
    review && { kind: 'review', title: name(review[1]), reason: review[0].needsRepair ? 'Lần gần nhất bạn còn sai ở bài này. Làm một đề mới để kiểm tra lại.' : `Bài này đến hạn ôn từ ${String(review[0].nextDueDate).split('-').reverse().join('/')}.`, href: reviewHref(review[1], lens), cta: 'Ôn bằng đề mới' },
    draft && { kind: 'draft', title: find(draft.lessonId) ? name(find(draft.lessonId)) : `${draft.lessonId.startsWith('project-') ? 'Dự án' : 'Checkpoint'} chương ${draft.chapterId}`, reason: 'Bạn có lời giải đang viết dở, chưa nộp.', href: draft.href, cta: 'Tiếp tục bản nháp' },
    // Lối phụ phải dẫn tới bài khác, không lặp lại bài đang cần ôn.
    last && last.lessonId !== review?.[1].id && last.lessonId !== draft?.lessonId && { kind: 'last', title: name(find(last.lessonId)), reason: `Bài bạn mở gần nhất, đang ở bước ${last.step}.`, href: `#curriculum/${find(last.lessonId).chapterId}/lens/${last.lessonId}/${last.step}`, cta: 'Mở lại bài gần nhất' },
    next && { kind: 'chapter', title: `Chương ${next.id}: ${next.title}`, reason: 'Chương đang học, chưa đạt ngưỡng ôn thi.', href: `#curriculum/${next.id}/lens${start ? `/${start.id}/L` : ''}`, cta: `Vào Chương ${next.id}` },
    !next && { kind: 'exam', title: 'Thi thử toàn giáo trình', reason: 'Bạn đã đạt ngưỡng ôn thi của mọi chương. Kiểm tra xem còn nhớ bao nhiêu.', href: '#quiz', cta: 'Vào thi thử' }
  ].filter(Boolean);
  return { primary: moves[0], secondary: moves[1] || null, next };
}
