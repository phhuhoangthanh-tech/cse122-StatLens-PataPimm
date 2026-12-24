/** Danh mục mẫu theo bài. Bài chưa có bộ soạn riêng vẫn chạy bằng bài dự phòng đã kiểm. */
import { fallbackCatalog } from './fallback.js';
import conditional, { errors as conditionalErrors, contrasts as conditionalContrasts } from './templates/ch01-conditional.js';
import intervals, { errors as intervalErrors, contrasts as intervalContrasts } from './templates/ch08-intervals.js';

/** Đợt 02–05 thêm một dòng cho mỗi bài: { templates, errors, contrasts }. */
const AUTHORED = {
  'ch01-conditional': { templates: conditional, errors: conditionalErrors, contrasts: conditionalContrasts },
  'ch08-intervals': { templates: intervals, errors: intervalErrors, contrasts: intervalContrasts }
};

export const isAuthored = (lessonId) => lessonId in AUTHORED;

export function catalogFor(lesson) {
  const { templates = [], errors = {}, contrasts = {} } = AUTHORED[lesson.id] || {};
  return { templates, errors, contrasts, catalog: [...templates, ...fallbackCatalog(lesson)] };
}
