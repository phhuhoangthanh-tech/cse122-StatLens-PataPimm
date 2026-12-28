/**
 * StatLens AI Chatbot — Grounded Curriculum Context Packager
 * Đóng gói ngữ cảnh ngắn gọn (<= 1200 ký tự, không PII) từ giáo trình 8 chương
 * để Gemini bám sát nội dung bài đang học và tiết kiệm input token.
 */
import { getMicroLesson } from '../curriculum/registry.js';
import { getMisconception } from '../lens-content.js';

export const MAX_SNIPPET_LENGTH = 1200;

function trimToWordBoundary(text, maxLen) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const idx = cut.lastIndexOf(' ');
  return `${idx > maxLen * 0.6 ? cut.slice(0, idx) : cut}…`;
}

/**
 * Đóng gói ngữ cảnh học tập hiện tại từ bài học, chương và mã ngộ nhận (nếu có).
 */
export function buildLessonContextSnippet({ chapterId = null, lessonId = '', misconceptionId = '', db = null } = {}) {
  const safeLessonId = String(lessonId || '').trim();
  const safeMiscId = String(misconceptionId || '').trim();
  const lesson = safeLessonId ? getMicroLesson(safeLessonId) : null;
  const misc = safeMiscId ? getMisconception(safeMiscId) : null;

  const resolvedChapter =
    Number(chapterId) ||
    Number(lesson?.chapterId) ||
    Number(misc?.chapterId) ||
    null;

  const chapterObj = resolvedChapter && Array.isArray(db?.chapters)
    ? db.chapters.find((c) => Number(c.id) === resolvedChapter)
    : null;

  const lines = [];

  if (chapterObj) {
    lines.push(`Chương ${chapterObj.id}: ${chapterObj.title}`);
    if (Array.isArray(chapterObj.formulas) && chapterObj.formulas.length) {
      lines.push(`Công thức chính: ${chapterObj.formulas.slice(0, 3).join(' ; ')}`);
    }
  } else if (resolvedChapter) {
    lines.push(`Chương ${resolvedChapter}`);
  }

  if (lesson) {
    lines.push(`Bài ${lesson.code || lesson.id}: ${lesson.title}`);
    if (lesson.navigate?.definition) {
      lines.push(`Định nghĩa: ${lesson.navigate.definition}`);
    }
    if (Array.isArray(lesson.navigate?.assumptions) && lesson.navigate.assumptions.length) {
      lines.push(`Điều kiện: ${lesson.navigate.assumptions.slice(0, 2).join(' ')}`);
    }
    if (lesson.navigate?.counterexample) {
      lines.push(`Lỗi hay gặp: ${lesson.navigate.counterexample}`);
    }
  }

  if (misc) {
    lines.push(`Ngộ nhận cần lưu ý (${misc.label}): ${misc.diagnosis}`);
    if (misc.nextAction) lines.push(`Gợi ý sửa: ${misc.nextAction}`);
  }

  const snippet = trimToWordBoundary(lines.join('\n'), MAX_SNIPPET_LENGTH);
  return {
    chapterId: resolvedChapter && resolvedChapter >= 1 && resolvedChapter <= 8 ? resolvedChapter : null,
    lessonId: lesson?.id || safeLessonId,
    misconceptionId: misc?.id || safeMiscId,
    snippet
  };
}
