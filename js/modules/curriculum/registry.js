/**
 * StatLens Deep Curriculum V4.0 Unified Registry (js/modules/curriculum/registry.js)
 * Kết nối toàn bộ 8 chương (42 micro-lessons + 8 checkpoints/capstones = 50 đơn vị nội dung),
 * hỗ trợ cả chế độ Học hiểu sâu (deep) lẫn Ôn thi (exam) từ cùng nguồn chân lý duy nhất.
 */

import { CH01_TO_CH04 } from './ch01-ch04.js';
import { CH05_TO_CH08 } from './ch05-ch08.js';
import { NS81_ENRICHMENT } from './ns81-enrichment.js';
import { CONSTRUCTED_TASKS, CHECKPOINT_TASKS } from './constructed-tasks.js';
import { withCase } from './cases/index.js';

export const CHAPTER_PLANS = {
  ...CH01_TO_CH04,
  ...CH05_TO_CH08
};

export const LEGACY_LESSON_ALIAS = {
  'ch01-prob-bayes-intro': { chapterId: 1, lessonId: 'ch01-conditional' },
  'ch02-ai-spam-bayes': { chapterId: 2, lessonId: 'ch02-bayes' },
  'ch03-risk-variance': { chapterId: 3, lessonId: 'ch03-variance' },
  'ch04-coffee-normal': { chapterId: 4, lessonId: 'ch04-normal' },
  'ch05-coffee-sampling-clt': { chapterId: 5, lessonId: 'ch05-clt' },
  'ch06-coffee-ci': { chapterId: 6, lessonId: 'ch06-mean-ci' },
  'ch07-coffee-hypothesis': { chapterId: 7, lessonId: 'ch07-one-mean' },
  'ch08-ols-training-time': { chapterId: 8, lessonId: 'ch08-ols' }
};

export const MICRO_LESSONS_BY_ID = {};
Object.values(CHAPTER_PLANS).forEach((plan) => {
  plan.lessons.forEach((lesson, index) => {
    const enrich = NS81_ENRICHMENT[lesson.id];
    if (enrich && lesson.navigate) {
      const nav = lesson.navigate;
      if (!nav.whyItMatters && enrich.whyItMatters) nav.whyItMatters = enrich.whyItMatters;
      if ((!nav.memoryAnchor || nav.memoryAnchor === nav.intuition) && enrich.memoryAnchor) {
        nav.memoryAnchor = enrich.memoryAnchor;
      }
      if (!nav.teachBackPrompt && enrich.teachBackPrompt) nav.teachBackPrompt = enrich.teachBackPrompt;
      const existingList = Array.isArray(nav.workedExamples) && nav.workedExamples.length
        ? [...nav.workedExamples]
        : (nav.workedExample ? [nav.workedExample] : []);
      if (existingList.length < 2 && enrich.secondWorkedExample) {
        existingList.push(enrich.secondWorkedExample);
      }
      if (existingList.length) nav.workedExamples = existingList;
    }
    if (CONSTRUCTED_TASKS[lesson.id]) Object.assign(lesson.solve, CONSTRUCTED_TASKS[lesson.id]);
    plan.lessons[index] = withCase(lesson);
    MICRO_LESSONS_BY_ID[lesson.id] = plan.lessons[index];
  });
});

export function getChapterPlan(chapterId) {
  return CHAPTER_PLANS[Number(chapterId)] || null;
}

export function getMicroLesson(lessonId) {
  if (!lessonId) return null;
  if (MICRO_LESSONS_BY_ID[lessonId]) return MICRO_LESSONS_BY_ID[lessonId];
  const alias = LEGACY_LESSON_ALIAS[lessonId];
  return alias ? MICRO_LESSONS_BY_ID[alias.lessonId] || null : null;
}

const LESSON_BY_OBJECTIVE = Object.fromEntries(Object.values(MICRO_LESSONS_BY_ID).map((l) => [l.objectiveId, l]));
/** Bài học của một mục tiêu; checkpoint và đề thi dùng để đưa lịch ôn về đúng bài. */
export const lessonOfObjective = (objectiveId) => LESSON_BY_OBJECTIVE[objectiveId] || null;

export function getChapterMicroLessons(chapterId) {
  return getChapterPlan(chapterId)?.lessons || [];
}

Object.values(CHAPTER_PLANS).forEach((plan) => {
  plan.checkpoint.items = plan.checkpoint.items.map(({ options, neutralHints, ...old }) =>
    CHECKPOINT_TASKS[old.id] ? { ...old, ...CHECKPOINT_TASKS[old.id] } : { ...old, options, neutralHints });
});

const CHAPTER_IDS = [1, 2, 3, 4, 5, 6, 7, 8];

/** Đề ôn tập tích hợp toàn khóa (lấy mỗi chương 1 biến thể tươi độc lập từ checkpoint). */
export function getFullCourseMockExam() {
  const items = [];
  CHAPTER_IDS.forEach((ch) => {
    const plan = CHAPTER_PLANS[ch];
    if (plan?.checkpoint?.items?.[0]) {
      items.push({
        ...plan.checkpoint.items[0],
        id: `mock-full-ch${ch}`,
        variantId: 'mock-v2',
        chapterId: ch,
        chapterCode: plan.code
      });
    }
  });
  return items;
}

/** Thống kê tổng số đơn vị nội dung (micro-lessons + checkpoints) toàn bộ 8 chương. */
export function getCurriculumStats() {
  let lessons = 0;
  let checkpoints = 0;
  const perChapter = {};
  CHAPTER_IDS.forEach((ch) => {
    const plan = CHAPTER_PLANS[ch];
    const lCount = plan?.lessons?.length || 0;
    const cCount = plan?.checkpoint ? 1 : 0;
    lessons += lCount;
    checkpoints += cCount;
    perChapter[ch] = { lessons: lCount, checkpoints: cCount, total: lCount + cCount };
  });
  return { lessons, checkpoints, totalUnits: lessons + checkpoints, perChapter };
}
