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
