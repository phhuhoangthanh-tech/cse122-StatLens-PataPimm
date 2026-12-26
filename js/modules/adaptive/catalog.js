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
import expectation, { errors as expectationErrors, contrasts as expectationContrasts } from './templates/ch03-expectation.js';
import variance, { errors as varianceErrors, contrasts as varianceContrasts } from './templates/ch03-variance.js';
import linearTransform, { errors as linearTransformErrors, contrasts as linearTransformContrasts } from './templates/ch03-linear-transform.js';
import correlation, { errors as correlationErrors, contrasts as correlationContrasts } from './templates/ch03-correlation.js';
import binomial, { errors as binomialErrors, contrasts as binomialContrasts } from './templates/ch04-binomial.js';
import hypergeometric, { errors as hypergeometricErrors, contrasts as hypergeometricContrasts } from './templates/ch04-hypergeometric.js';
import normal, { errors as normalErrors, contrasts as normalContrasts } from './templates/ch04-normal.js';
import selectModel, { errors as selectModelErrors, contrasts as selectModelContrasts } from './templates/ch04-select-model.js';
import sampling, { errors as samplingErrors, contrasts as samplingContrasts } from './templates/ch05-sampling.js';
import descriptive, { errors as descriptiveErrors, contrasts as descriptiveContrasts } from './templates/ch05-descriptive.js';
import clt, { errors as cltErrors, contrasts as cltContrasts } from './templates/ch05-clt.js';
import difference, { errors as differenceErrors, contrasts as differenceContrasts } from './templates/ch05-difference.js';
import chiSquare, { errors as chiSquareErrors, contrasts as chiSquareContrasts } from './templates/ch05-chi-square.js';
import pointEstimate, { errors as pointEstimateErrors, contrasts as pointEstimateContrasts } from './templates/ch06-point-estimate.js';
import meanCi, { errors as meanCiErrors, contrasts as meanCiContrasts } from './templates/ch06-mean-ci.js';
import proportionCi, { errors as proportionCiErrors, contrasts as proportionCiContrasts } from './templates/ch06-proportion-ci.js';
import differenceCi, { errors as differenceCiErrors, contrasts as differenceCiContrasts } from './templates/ch06-difference-ci.js';
import sampleSize, { errors as sampleSizeErrors, contrasts as sampleSizeContrasts } from './templates/ch06-sample-size.js';
import hypothesisLogic, { errors as hypothesisLogicErrors, contrasts as hypothesisLogicContrasts } from './templates/ch07-hypothesis-logic.js';
import oneMean, { errors as oneMeanErrors, contrasts as oneMeanContrasts } from './templates/ch07-one-mean.js';
import twoMeans, { errors as twoMeansErrors, contrasts as twoMeansContrasts } from './templates/ch07-two-means.js';
import oneProportion, { errors as oneProportionErrors, contrasts as oneProportionContrasts } from './templates/ch07-one-proportion.js';
import abTesting, { errors as abTestingErrors, contrasts as abTestingContrasts } from './templates/ch07-ab.js';
import scatterReg, { errors as scatterRegErrors, contrasts as scatterRegContrasts } from './templates/ch08-scatter.js';
import olsReg, { errors as olsRegErrors, contrasts as olsRegContrasts } from './templates/ch08-ols.js';
import diagnosticsReg, { errors as diagnosticsRegErrors, contrasts as diagnosticsRegContrasts } from './templates/ch08-diagnostics.js';
import transformReg, { errors as transformRegErrors, contrasts as transformRegContrasts } from './templates/ch08-transform.js';
import coeffInference, { errors as coeffInferenceErrors, contrasts as coeffInferenceContrasts } from './templates/ch08-coefficient-inference.js';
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
  'ch03-expectation': { templates: expectation, errors: expectationErrors, contrasts: expectationContrasts },
  'ch03-variance': { templates: variance, errors: varianceErrors, contrasts: varianceContrasts },
  'ch03-linear-transform': { templates: linearTransform, errors: linearTransformErrors, contrasts: linearTransformContrasts },
  'ch03-correlation': { templates: correlation, errors: correlationErrors, contrasts: correlationContrasts },
  'ch04-binomial': { templates: binomial, errors: binomialErrors, contrasts: binomialContrasts },
  'ch04-hypergeometric': { templates: hypergeometric, errors: hypergeometricErrors, contrasts: hypergeometricContrasts },
  'ch04-normal': { templates: normal, errors: normalErrors, contrasts: normalContrasts },
  'ch04-select-model': { templates: selectModel, errors: selectModelErrors, contrasts: selectModelContrasts },
  'ch05-sampling': { templates: sampling, errors: samplingErrors, contrasts: samplingContrasts },
  'ch05-descriptive': { templates: descriptive, errors: descriptiveErrors, contrasts: descriptiveContrasts },
  'ch05-clt': { templates: clt, errors: cltErrors, contrasts: cltContrasts },
  'ch05-difference': { templates: difference, errors: differenceErrors, contrasts: differenceContrasts },
  'ch05-chi-square': { templates: chiSquare, errors: chiSquareErrors, contrasts: chiSquareContrasts },
  'ch06-point-estimate': { templates: pointEstimate, errors: pointEstimateErrors, contrasts: pointEstimateContrasts },
  'ch06-mean-ci': { templates: meanCi, errors: meanCiErrors, contrasts: meanCiContrasts },
  'ch06-proportion-ci': { templates: proportionCi, errors: proportionCiErrors, contrasts: proportionCiContrasts },
  'ch06-difference-ci': { templates: differenceCi, errors: differenceCiErrors, contrasts: differenceCiContrasts },
  'ch06-sample-size': { templates: sampleSize, errors: sampleSizeErrors, contrasts: sampleSizeContrasts },
  'ch07-hypothesis-logic': { templates: hypothesisLogic, errors: hypothesisLogicErrors, contrasts: hypothesisLogicContrasts },
  'ch07-one-mean': { templates: oneMean, errors: oneMeanErrors, contrasts: oneMeanContrasts },
  'ch07-two-means': { templates: twoMeans, errors: twoMeansErrors, contrasts: twoMeansContrasts },
  'ch07-one-proportion': { templates: oneProportion, errors: oneProportionErrors, contrasts: oneProportionContrasts },
  'ch07-ab': { templates: abTesting, errors: abTestingErrors, contrasts: abTestingContrasts },
  'ch08-scatter': { templates: scatterReg, errors: scatterRegErrors, contrasts: scatterRegContrasts },
  'ch08-ols': { templates: olsReg, errors: olsRegErrors, contrasts: olsRegContrasts },
  'ch08-diagnostics': { templates: diagnosticsReg, errors: diagnosticsRegErrors, contrasts: diagnosticsRegContrasts },
  'ch08-transform': { templates: transformReg, errors: transformRegErrors, contrasts: transformRegContrasts },
  'ch08-coefficient-inference': { templates: coeffInference, errors: coeffInferenceErrors, contrasts: coeffInferenceContrasts },
  'ch08-intervals': { templates: intervals, errors: intervalErrors, contrasts: intervalContrasts }
};

export const AUTHORED_IDS = Object.keys(AUTHORED);
export const isAuthored = (lessonId) => lessonId in AUTHORED;

export function catalogFor(lesson) {
  const { templates = [], errors = {}, contrasts = {} } = AUTHORED[lesson.id] || {};
  return { templates, errors, contrasts, catalog: [...templates, ...fallbackCatalog(lesson)] };
}
