/** Đường dẫn #aitutor cũ: đưa về đúng bài đang học (hoặc CH00) kèm lời giải thích. */
import { getStudentProgress } from '../../api.js';
import { showToast } from '../../main.js';
import { getMicroLesson } from '../curriculum/registry.js';

export function oldTutorTarget(args = [], lastLocation = {}) {
  const asked = args[0] === 'context' ? getMicroLesson(String(args[2] || '').split('.')[0]) : null;
  if (asked) return `#curriculum/${asked.chapterId}/lens/${asked.id}/N`;
  const recent = Object.entries(lastLocation)
    .filter(([, at]) => getMicroLesson(at?.lessonId))
    .sort(([, a], [, b]) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
  return recent ? `#curriculum/${recent[0]}/lens/${recent[1].lessonId}/${recent[1].step}` : '#curriculum/intro';
}

export function redirectOldTutor(user, args) {
  const target = oldTutorTarget(args, getStudentProgress(user.id).lens?.lastLocation);
  showToast('Trợ giảng đã chuyển vào giáo trình: bấm “Hỏi Lenzy” ở góc dưới bên phải bài học. Hội thoại cũ vẫn xem được trong khung đó.', 'info');
  location.replace(target);
}
