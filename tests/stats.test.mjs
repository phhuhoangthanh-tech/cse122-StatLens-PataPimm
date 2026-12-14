// Chạy: node --test tests/stats.test.mjs   (không cần cài thêm gói nào)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  normalCDF, normalQuantile, binomialPMF, binomialCDF, poissonCDF, studentTCDF, studentTQuantile,
  chiSquareCDF, chiSquareQuantile, intervalProbability
} from '../js/modules/distribution.js';
import {
  parseDatasetInput, computeDescriptiveStats, computeConfidenceInterval, computeHypothesisTest, computeTwoSampleTest
} from '../js/modules/calculator.js';

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
const values = (id) => db.datasets.find((d) => d.id === id).values;
const near = (got, want, tol = 1e-3) => assert.ok(Math.abs(got - want) <= tol, `${got} ≠ ${want}`);

test('phân phối chuẩn khớp bảng Z', () => {
  near(normalCDF(1.96), 0.975, 1e-4);
  near(normalQuantile(0.975), 1.95996, 1e-4);
  near(intervalProbability('normal', { mu: 0, sigma: 1 }, -1, 1), 0.6827, 1e-4);
  near(intervalProbability('normal', { mu: 800, sigma: 40 }, 778, 834), 0.5111, 1e-3);
});

test('nhị thức và Poisson: tổng bằng 1, khoảng tính cả hai đầu mút', () => {
  let total = 0;
  for (let k = 0; k <= 15; k++) total += binomialPMF(k, 15, 0.4);
  near(total, 1, 1e-9);
  near(binomialCDF(5, 15, 0.5), 0.15088, 1e-4);
  near(poissonCDF(2, 4), 0.2381, 1e-4);
  near(intervalProbability('binomial', { n: 2, p: 0.5 }, 1, 1), 0.5, 1e-9);
  near(intervalProbability('binomial', { n: 2, p: 0.5 }, 0.2, 0.8), 0, 1e-9);
  near(intervalProbability('poisson', { lambda: 4 }, -3, 2), 0.2381, 1e-4);
});

test('Student t và χ² khớp bảng giá trị tới hạn', () => {
  near(studentTCDF(2.228, 10), 0.975, 1e-4);
  near(studentTQuantile(0.975, 1), 12.706);
  near(studentTQuantile(0.95, 11), 1.796);
  [[3.841, 1], [5.991, 2], [7.815, 3], [11.07, 5], [18.307, 10], [43.773, 30]].forEach(([x, df]) => {
    near(chiSquareCDF(x, df), 0.95, 1e-4);
    near(chiSquareQuantile(0.95, df), x);
  });
  near(chiSquareCDF(0.5, 1), 0.5205, 1e-4);
});

test('khoảng không giới hạn một đầu', () => {
  const cases = { normal: { mu: 0, sigma: 1 }, t: { df: 5 }, chisquare: { df: 4 }, binomial: { n: 15, p: 0.5 }, poisson: { lambda: 4 } };
  Object.entries(cases).forEach(([type, params]) => near(intervalProbability(type, params, -Infinity, Infinity), 1, 1e-9));
  near(intervalProbability('chisquare', { df: 4 }, 9.488, Infinity), 0.05, 1e-4);
  near(intervalProbability('poisson', { lambda: 4 }, 1, Infinity), 1 - Math.exp(-4), 1e-9);
  near(intervalProbability('poisson', { lambda: 4 }, 1, 1e12), 1 - Math.exp(-4), 1e-9);
  near(intervalProbability('t', { df: 5 }, -Infinity, 0), 0.5, 1e-6);
});

test('đọc dữ liệu: dấu phẩy ngăn cách và dấu phẩy thập phân', () => {
  assert.deepEqual(parseDatasetInput('7.5, 8, 6').values, [7.5, 8, 6]);
  assert.deepEqual(parseDatasetInput('7,8,6').values, [7, 8, 6]);
  assert.deepEqual(parseDatasetInput('7,5 8,0 6,5').values, [7.5, 8, 6.5]);
  assert.deepEqual(parseDatasetInput('7,5; 8; -6,5').values, [7.5, 8, -6.5]);
  ['', 'abc', '1 2 x', '1 Infinity'].forEach((s) => assert.ok(parseDatasetInput(s).error, s));
});

test('thống kê mô tả khớp ví dụ giáo trình Chương 5', () => {
  const s = computeDescriptiveStats([5, 11, 9, 5, 10, 15, 6, 10, 5, 10]);
  near(s.mean, 8.6, 1e-9);
  near(s.median, 9.5, 1e-9);
  assert.deepEqual([...s.modes].sort((a, b) => a - b), [5, 10]);
  near(s.sampleVariance, 10.9333);
});

test('khoảng tin cậy và các trường hợp biên', () => {
  const ci = computeConfidenceInterval({ values: values('ds-spending') });
  near(ci.lower, 3.7672);
  near(ci.upper, 4.2328);
  near(computeConfidenceInterval({ values: [5], knownSigma: 2 }).margin, 3.9199);
  assert.throws(() => computeConfidenceInterval({ values: [5] }));
  assert.throws(() => computeConfidenceInterval({ values: [5, 6], knownSigma: 0 }));
  assert.throws(() => computeHypothesisTest({ values: [5, 5, 5], mu0: 5 }));
});

test('kết luận tham chiếu của 3 nhiệm vụ Detective đúng với dữ liệu', () => {
  const results = [
    computeHypothesisTest({ values: values('ds-spending'), mu0: 3.6 }),
    computeTwoSampleTest({ valuesA: values('ds-scores-a'), valuesB: values('ds-scores-b') }),
    computeHypothesisTest({ values: values('ds-quality'), mu0: 250, tail: 'left' })
  ];
  near(results[0].statVal, 3.5967);
  near(results[1].statVal, 2.4565);
  near(results[1].pValue, 0.0205);
  assert.equal(results[1].df, 28);
  near(results[2].statVal, -6.6148);
  results.forEach((r, i) => assert.equal(r.reject ? 'reject' : 'keep', db.detectiveMissions[i].referenceConclusion));
});
