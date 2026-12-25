/** Danh mục mẫu theo bài. Bài chưa có bộ soạn riêng vẫn chạy bằng bài dự phòng đã kiểm. */
import { fallbackCatalog } from './fallback.js';
import conditional, { errors as conditionalErrors, contrasts as conditionalContrasts } from './templates/ch01-conditional.js';
import sampleSpace, { errors as sampleSpaceErrors, contrasts as sampleSpaceContrasts } from './templates/ch01-sample-space.js';
import eventAlgebra, { errors as eventAlgebraErrors, contrasts as eventAlgebraContrasts } from './templates/ch01-event-algebra.js';
import counting, { errors as countingErrors, contrasts as countingContrasts } from './templates/ch01-counting.js';
import probabilityModel, { errors as probabilityModelErrors, contrasts as probabilityModelContrasts } from './templates/ch01-probability-model.js';
import addition, { errors as additionErrors, contrasts as additionContrasts } from './templates/ch01-addition.js';
import independence, { errors as independenceErrors, contrasts as independenceContrasts } from './templates/ch01-independence.js';
import totalProbBridge, { errors as totalProbBridgeErrors, contrasts as totalProbBridgeContrasts } from './templates/ch01-total-prob-bridge.js';
import bayes, { errors as bayesErrors, contrasts as bayesContrasts } from './templates/ch02-bayes.js';
import discrete, { errors as discreteErrors, contrasts as discreteContrasts } from './templates/ch02-discrete.js';
import continuous, { errors as continuousErrors, contrasts as continuousContrasts } from './templates/ch02-continuous.js';
import joint, { errors as jointErrors, contrasts as jointContrasts } from './templates/ch02-joint.js';
import conditionalRv, { errors as conditionalRvErrors, contrasts as conditionalRvContrasts } from './templates/ch02-conditional-rv.js';
import intervals, { errors as intervalErrors, contrasts as intervalContrasts } from './templates/ch08-intervals.js';

/** Đợt 02–05 thêm một dòng cho mỗi bài: { templates, errors, contrasts }. */
const AUTHORED = {
  'ch01-sample-space': { templates: sampleSpace, errors: sampleSpaceErrors, contrasts: sampleSpaceContrasts },
  'ch01-event-algebra': { templates: eventAlgebra, errors: eventAlgebraErrors, contrasts: eventAlgebraContrasts },
  'ch01-counting': { templates: counting, errors: countingErrors, contrasts: countingContrasts },
  'ch01-probability-model': { templates: probabilityModel, errors: probabilityModelErrors, contrasts: probabilityModelContrasts },
  'ch01-addition': { templates: addition, errors: additionErrors, contrasts: additionContrasts },
  'ch01-independence': { templates: independence, errors: independenceErrors, contrasts: independenceContrasts },
  'ch01-total-prob-bridge': { templates: totalProbBridge, errors: totalProbBridgeErrors, contrasts: totalProbBridgeContrasts },
  'ch02-bayes': { templates: bayes, errors: bayesErrors, contrasts: bayesContrasts },
  'ch02-discrete': { templates: discrete, errors: discreteErrors, contrasts: discreteContrasts },
  'ch02-continuous': { templates: continuous, errors: continuousErrors, contrasts: continuousContrasts },
  'ch02-joint': { templates: joint, errors: jointErrors, contrasts: jointContrasts },
  'ch02-conditional-rv': { templates: conditionalRv, errors: conditionalRvErrors, contrasts: conditionalRvContrasts },
  'ch01-conditional': { templates: conditional, errors: conditionalErrors, contrasts: conditionalContrasts },
  'ch08-intervals': { templates: intervals, errors: intervalErrors, contrasts: intervalContrasts }
};

export const AUTHORED_IDS = Object.keys(AUTHORED);
export const isAuthored = (lessonId) => lessonId in AUTHORED;

export function catalogFor(lesson) {
  const { templates = [], errors = {}, contrasts = {} } = AUTHORED[lesson.id] || {};
  return { templates, errors, contrasts, catalog: [...templates, ...fallbackCatalog(lesson)] };
}
