import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDatasetInput, computeDescriptiveStats, computeConfidenceInterval } from '../js/modules/calculator.js';
import { binomialPMF } from '../js/modules/distribution.js';
import { computeBayes } from '../js/modules/lens-math.js';

const close = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('máy tính: số liệu đối chiếu tính tay và bảng tra', () => {
  const s = computeDescriptiveStats([1, 2, 3, 4, 5]);
  assert.equal(s.mean, 3);
  assert.equal(s.sumSqDiff / s.n, 2);
  assert.equal(s.sampleVariance, 2.5);
  close(s.sampleSD, 1.581139);
  // t(0,975; 4) = 2,776445 và z(0,975) = 1,959964 lấy từ bảng tra
  close(computeConfidenceInterval({ values: [1, 2, 3, 4, 5] }).margin, 2.776445 * Math.sqrt(0.5));
  close(computeConfidenceInterval({ values: [1, 2, 3, 4, 5], knownSigma: 2 }).margin, 1.959964 * 2 / Math.sqrt(5));
  assert.equal(computeDescriptiveStats([2, 2, 2]).sampleVariance, 0);
  close(binomialPMF(2, 3, 0.5), 0.375);
  close(computeBayes({ prevalence: 0.01, tpr: 0.9, fpr: 0.05 }).posterior, 90 / (90 + 495));
});

test('máy tính: dữ liệu biên và sai', () => {
  assert.deepEqual(parseDatasetInput('7,5 8,0').values, [7.5, 8]);
  assert.deepEqual(parseDatasetInput('1, 2, 3').values, [1, 2, 3]);
  ['', 'abc', '1 2 x'].forEach((text) => assert.ok(parseDatasetInput(text).error, text));
  assert.throws(() => computeDescriptiveStats([]));
  assert.throws(() => computeDescriptiveStats([1e308, 1e308]), /tràn số/);
  assert.throws(() => computeConfidenceInterval({ values: [1] }), /ít nhất 2/);
  [0, -1, NaN, Infinity].forEach((knownSigma) => assert.throws(() => computeConfidenceInterval({ values: [1, 2], knownSigma })));
});
