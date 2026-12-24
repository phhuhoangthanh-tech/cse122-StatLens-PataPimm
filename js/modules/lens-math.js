/**
 * StatLens LENS Deterministic Math Engine V4.0 (js/modules/lens-math.js)
 * Các hàm toán học xác định (deterministic) cho toàn bộ 8 chương Deep Curriculum:
 * Đếm/Tổ hợp, Bảng điều kiện & Độc lập, Xác suất có trọng số, Bayes Lab, BNN rời rạc,
 * Siêu bội, Sampling/CLT Lab, χ² phương sai, KTC tỷ lệ & cỡ mẫu, Kiểm định 1 tỷ lệ,
 * Kiểm định t ghép cặp, Kiểm định A/B hai tỷ lệ và Hồi quy tuyến tính đơn OLS (CI/PI).
 */

import { normalCDF, normalQuantile, studentTCDF, studentTQuantile } from './distribution.js';

/* ---------- CH01: Counting, Conditional Table & Weighted Trials ---------- */

export function factorial(n) {
  const k = Number(n);
  if (!Number.isInteger(k) || k < 0) throw new Error('n phải là số nguyên không âm.');
  if (k > 170) throw new Error('n quá lớn để tính giai thừa số thực (tối đa 170).');
  let res = 1;
  Array.from({ length: k - 1 }, (_, j) => j + 2).forEach((i) => { res *= i; });
  return res;
}

export function permutations(n, k) {
  const N = Number(n);
  const K = Number(k);
  if (!Number.isInteger(N) || !Number.isInteger(K) || N < 0 || K < 0) {
    throw new Error('n và k phải là số nguyên không âm.');
  }
  if (K > N) return 0;
  let res = 1;
  Array.from({ length: K }, (_, i) => i).forEach((i) => { res *= (N - i); });
  return res;
}

export function combinations(n, k) {
  const N = Number(n);
  const K = Number(k);
  if (!Number.isInteger(N) || !Number.isInteger(K) || N < 0 || K < 0) {
    throw new Error('n và k phải là số nguyên không âm.');
  }
  if (K > N) return 0;
  const r = Math.min(K, N - K);
  let res = 1;
  Array.from({ length: r }, (_, j) => j + 1).forEach((i) => {
    res = (res * (N - r + i)) / i;
  });
  return Math.round(res);
}

export function multinomialPartition(n, groups) {
  const N = Number(n);
  if (!Number.isInteger(N) || N < 0 || !Array.isArray(groups) || !groups.length) {
    throw new Error('Cần n nguyên không âm và danh sách kích thước nhóm.');
  }
  const sum = groups.reduce((s, g) => {
    if (!Number.isInteger(g) || g < 0) throw new Error('Kích thước từng nhóm phải là số nguyên không âm.');
    return s + g;
  }, 0);
  if (sum !== N) throw new Error(`Tổng kích thước các nhóm (${sum}) phải bằng n (${N}).`);
  let denom = 1;
  groups.forEach((g) => { denom *= factorial(g); });
  return Math.round(factorial(N) / denom);
}

export function computeConditionalTable({ total, countA, countB, joint }) {
  const N = Number(total);
  const A = Number(countA);
  const B = Number(countB);
  const AB = Number(joint);
  if (![N, A, B, AB].every((v) => Number.isFinite(v) && v >= 0) || N <= 0) {
    throw new Error('Tổng N phải dương và các số đếm phải không âm.');
  }
  const minJoint = Math.max(0, A + B - N);
  const maxJoint = Math.min(A, B);
  if (A > N || B > N || AB < minJoint || AB > maxJoint) {
    throw new Error(`Số đếm giao A∩B phải nằm trong [${minJoint}; ${maxJoint}].`);
  }
  const aOnly = A - AB;
  const bOnly = B - AB;
  const neither = N - A - B + AB;
  const union = A + B - AB;
  const exactlyOne = aOnly + bOnly;

  const pA = A / N;
  const pB = B / N;
  const pAB = AB / N;
  const pUnion = union / N;
  const pAGivenB = B > 0 ? AB / B : null;
  const pBGivenA = A > 0 ? AB / A : null;
  const mutuallyExclusive = AB === 0;
  const independent = Math.abs(pAB - pA * pB) < 1e-9;

  return {
    total: N, countA: A, countB: B, joint: AB,
    aOnly, bOnly, neither, union, exactlyOne,
    minJoint, maxJoint,
    pA, pB, pAB, pUnion, pAGivenB, pBGivenA,
    mutuallyExclusive, independent
  };
}

export function computeWeightedProbability(outcomes) {
  if (!Array.isArray(outcomes) || !outcomes.length) {
    throw new Error('Cần ít nhất một kết quả cơ bản.');
  }
  const totalWeight = outcomes.reduce((s, o) => {
    const w = Number(o.weight);
    if (!Number.isFinite(w) || w < 0) throw new Error('Trọng số phải không âm.');
    return s + w;
  }, 0);
  if (!(totalWeight > 0)) throw new Error('Tổng trọng số phải lớn hơn 0.');
  return outcomes.map((o) => ({
    ...o,
    prob: Number(o.weight) / totalWeight
  }));
}

export function simulateWeightedTrials(outcomes, trials = 600, seed = 2026) {
  const normalized = computeWeightedProbability(outcomes);
  const count = Math.max(10, Math.min(10000, Math.round(Number(trials) || 600)));
  const rng = createSeededRng(seed);
  const cdf = [];
  let acc = 0;
  normalized.forEach((o) => {
    acc += o.prob;
    cdf.push(acc);
  });
  const hits = new Array(normalized.length).fill(0);
  Array.from({ length: count }).forEach(() => {
    const u = rng();
    const idx = cdf.findIndex((c) => u <= c);
    hits[idx === -1 ? normalized.length - 1 : idx]++;
  });
  return {
    trials: count,
    seed,
    outcomes: normalized.map((o, i) => ({
      ...o,
      count: hits[i],
      freq: hits[i] / count
    }))
  };
}

/* ---------- CH02: Bayes Lab ---------- */

export function computeBayes({ prevalence, tpr, fpr, population = 1000 }) {
  const pi = Number(prevalence);
  const sens = Number(tpr);
  const falsePos = Number(fpr);
  const N = Number(population);

  if (![pi, sens, falsePos].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)) {
    throw new Error('Các xác suất π, TPR, FPR phải nằm trong đoạn [0, 1].');
  }
  if (!Number.isFinite(N) || N <= 0) {
    throw new Error('Quy mô tập giả lập N phải là số dương.');
  }

  const pPosAndFlag = pi * sens;
  const pNegAndFlag = (1 - pi) * falsePos;
  const pFlag = pPosAndFlag + pNegAndFlag;

  const snapInt = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
  const expectedPos = N * pi;
  const expectedNeg = N * (1 - pi);
  const tp = snapInt(N * pPosAndFlag);
  const fn = snapInt(expectedPos - tp);
  const fp = snapInt(N * pNegAndFlag);
  const tn = snapInt(expectedNeg - fp);

  const isExactInteger = [tp, fn, fp, tn].every((v) => Number.isInteger(v));

  let posterior = null;
  let undefinedReason = '';
  if (pFlag <= 0) {
    undefinedReason = 'Không xác định vì không có cảnh báo nào (P(cảnh báo) = 0).';
  } else {
    posterior = pPosAndFlag / pFlag;
  }

  const accuracy = (tp + tn) / N;
  const recall = expectedPos > 0 ? tp / expectedPos : null;

  return {
    prevalence: pi,
    tpr: sens,
    fpr: falsePos,
    population: N,
    pFlag,
    posterior,
    undefinedReason,
    accuracy,
    recall,
    counts: { tp, fn, fp, tn, flagged: snapInt(tp + fp), total: N },
    isExactInteger
  };
}

/* ---------- CH03: Discrete Expectation & Variance ---------- */

export function computeDiscreteExpectationVariance(pairs) {
  if (!Array.isArray(pairs) || !pairs.length) {
    throw new Error('Cần ít nhất một cặp (x, p).');
  }
  let pSum = 0;
  pairs.forEach((pt) => {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.p) || pt.p < 0) {
      throw new Error('Giá trị x phải hữu hạn và xác suất p phải không âm.');
    }
    pSum += pt.p;
  });
  if (Math.abs(pSum - 1) > 1e-6) {
    throw new Error(`Tổng xác suất PMF bằng ${pSum.toFixed(4)} ≠ 1.`);
  }
  const mean = pairs.reduce((s, pt) => s + pt.x * pt.p, 0);
  const ex2 = pairs.reduce((s, pt) => s + pt.x * pt.x * pt.p, 0);
  const variance = Math.max(0, ex2 - mean * mean);
  return { mean, ex2, variance, sd: Math.sqrt(variance) };
}

/* ---------- CH04: Hypergeometric Distribution ---------- */

export function hypergeometricPMF(k, N, K, n) {
  const vals = [k, N, K, n].map(Number);
  if (vals.some((v) => !Number.isInteger(v))) {
    throw new Error('Tham số siêu bội (k, N, K, n) phải là số nguyên.');
  }
  if (N < 1 || K < 0 || K > N || n < 0 || n > N) {
    throw new Error('Tham số siêu bội không hợp lệ (cần N ≥ 1, 0 ≤ K ≤ N, 0 ≤ n ≤ N).');
  }
  const minK = Math.max(0, n - (N - K));
  const maxK = Math.min(n, K);
  if (k < minK || k > maxK) return 0;
  return (combinations(K, k) * combinations(N - K, n - k)) / combinations(N, n);
}

export function hypergeometricCDF(k, N, K, n) {
  const minK = Math.max(0, n - (N - K));
  const upper = Math.min(Math.floor(k), Math.min(n, K));
  let sum = 0;
  Array.from({ length: upper - minK + 1 }, (_, j) => minK + j).forEach((i) => { sum += hypergeometricPMF(i, N, K, n); });
  return Math.min(1, sum);
}

/* ---------- CH05: Seeded PRNG, CLT Lab & Chi-Square Variance Stat ---------- */

export function createSeededRng(seed = 2026) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateCLT({ n = 30, trials = 400, seed = 2026, lambda = 0.5, binCount = 24 } = {}) {
  const sampleSize = Math.max(1, Math.min(200, Math.round(Number(n) || 1)));
  const numTrials = Math.max(20, Math.min(2000, Math.round(Number(trials) || 400)));
  const rate = Number(lambda);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Tham số tốc độ λ phải lớn hơn 0.');
  }

  const rng = createSeededRng(seed);
  const popMean = 1 / rate;
  const popSD = 1 / rate;
  const theoreticalSE = popSD / Math.sqrt(sampleSize);

  const sampleMeans = new Array(numTrials);
  let sum = 0;
  Array.from({ length: numTrials }, (_, t) => t).forEach((t) => {
    let s = 0;
    Array.from({ length: sampleSize }).forEach(() => {
      const u = Math.max(1e-12, 1 - rng());
      s += -Math.log(u) / rate;
    });
    const m = s / sampleSize;
    sampleMeans[t] = m;
    sum += m;
  });

  const empiricalMean = sum / numTrials;
  const varSum = sampleMeans.reduce((acc, v) => acc + (v - empiricalMean) ** 2, 0);
  const empiricalSE = numTrials > 1 ? Math.sqrt(varSum / (numTrials - 1)) : 0;

  const domainMin = 0;
  const domainMax = popMean * 4;
  const step = (domainMax - domainMin) / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    x0: domainMin + i * step,
    x1: domainMin + (i + 1) * step,
    count: 0
  }));

  let overflow = 0;
  sampleMeans.forEach((m) => {
    if (m >= domainMax) {
      overflow++;
    } else if (m >= domainMin) {
      const idx = Math.min(binCount - 1, Math.floor((m - domainMin) / step));
      bins[idx].count++;
    }
  });

  return {
    n: sampleSize,
    trials: numTrials,
    seed,
    lambda: rate,
    popMean,
    popSD,
    theoreticalSE,
    empiricalMean,
    empiricalSE,
    domain: [domainMin, domainMax],
    bins,
    overflow
  };
}

export function computeChiSquareVarianceStat({ n, sampleVariance, sigma0Sq }) {
  const N = Number(n);
  const s2 = Number(sampleVariance);
  const sig0 = Number(sigma0Sq);
  if (!Number.isInteger(N) || N < 2) throw new Error('Cỡ mẫu n phải là số nguyên ≥ 2.');
  if (!Number.isFinite(s2) || s2 < 0 || !Number.isFinite(sig0) || sig0 <= 0) {
    throw new Error('Phương sai mẫu s² phải ≥ 0 và σ₀² phải > 0.');
  }
  const df = N - 1;
  return { df, statVal: (df * s2) / sig0 };
}

/* ---------- CH06: Proportion CI & Sample Size ---------- */

export function computeProportionCI({ x, n, confidence = 0.95 }) {
  const X = Number(x);
  const N = Number(n);
  if (!Number.isInteger(N) || N < 1 || !Number.isInteger(X) || X < 0 || X > N) {
    throw new Error('Cần cỡ mẫu n ≥ 1 và 0 ≤ x ≤ n (số nguyên).');
  }
  if (!(confidence > 0 && confidence < 1)) throw new Error('Độ tin cậy phải nằm trong (0, 1).');
  const pHat = X / N;
  const se = Math.sqrt((pHat * (1 - pHat)) / N);
  const zCrit = normalQuantile(1 - (1 - confidence) / 2);
  const margin = zCrit * se;
  const adequateNormalApprox = X >= 5 && (N - X) >= 5;
  return {
    x: X, n: N, pHat, se, zCrit, margin,
    lower: pHat - margin,
    upper: pHat + margin,
    adequateNormalApprox,
    boundaryWarning: X === 0 || X === N
  };
}

export function computeSampleSize({ margin, confidence = 0.95, sigma = null, p = 0.5 }) {
  const e = Number(margin);
  if (!Number.isFinite(e) || e <= 0) throw new Error('Sai số biên e phải là số dương.');
  if (!(confidence > 0 && confidence < 1)) throw new Error('Độ tin cậy phải nằm trong (0, 1).');
  const z = normalQuantile(1 - (1 - confidence) / 2);
  if (sigma !== null && sigma !== undefined) {
    const s = Number(sigma);
    if (!Number.isFinite(s) || s <= 0) throw new Error('Độ lệch chuẩn σ phải dương.');
    const raw = (z * s / e) ** 2;
    return { kind: 'mean', z, raw, n: Math.ceil(raw) };
  }
  const pVal = Number(p);
  if (!Number.isFinite(pVal) || pVal <= 0 || pVal >= 1) {
    throw new Error('Tỷ lệ dự kiến p phải nằm trong (0, 1).');
  }
  const raw = (z * z * pVal * (1 - pVal)) / (e * e);
  return { kind: 'proportion', z, raw, n: Math.ceil(raw) };
}

/* ---------- CH07: One-Proportion Z, Paired t & Two-Proportion A/B ---------- */

export function computeOneProportionZTest({ x, n, p0, alpha = 0.05, tail = 'two' }) {
  const X = Number(x);
  const N = Number(n);
  const P0 = Number(p0);
  if (!Number.isInteger(N) || N < 1 || !Number.isInteger(X) || X < 0 || X > N) {
    throw new Error('Cần n ≥ 1 và 0 ≤ x ≤ n.');
  }
  if (!Number.isFinite(P0) || P0 <= 0 || P0 >= 1) {
    throw new Error('Giá trị p₀ trong H₀ phải nằm trong (0, 1).');
  }
  const pHat = X / N;
  const seNull = Math.sqrt((P0 * (1 - P0)) / N);
  const z = (pHat - P0) / seNull;
  const cdf = normalCDF(z, 0, 1);
  let pValue;
  if (tail === 'left') pValue = cdf;
  else if (tail === 'right') pValue = 1 - cdf;
  else pValue = 2 * Math.min(cdf, 1 - cdf);

  return {
    pHat, seNull, z, pValue, alpha, tail,
    reject: pValue <= alpha,
    adequateNormalApprox: N * P0 >= 5 && N * (1 - P0) >= 5
  };
}

export function computePairedTTest({ diffs, mu0 = 0, alpha = 0.05, tail = 'two' }) {
  if (!Array.isArray(diffs) || diffs.length < 2) {
    throw new Error('Kiểm định ghép cặp cần ít nhất 2 hiệu số cặp.');
  }
  const n = diffs.length;
  const mean = diffs.reduce((s, v) => s + v, 0) / n;
  const sumSq = diffs.reduce((s, v) => s + (v - mean) ** 2, 0);
  const sd = Math.sqrt(sumSq / (n - 1));
  const se = sd / Math.sqrt(n);
  if (!(se > 0)) throw new Error('Các hiệu số ghép cặp đều bằng nhau (s_D = 0).');
  const df = n - 1;
  const t = (mean - mu0) / se;
  const cdf = studentTCDF(t, df);
  let pValue;
  if (tail === 'left') pValue = cdf;
  else if (tail === 'right') pValue = 1 - cdf;
  else pValue = 2 * Math.min(cdf, 1 - cdf);
  return { n, df, mean, sd, se, statVal: t, pValue, alpha, tail, reject: pValue <= alpha };
}

export function computeTwoProportionZTest({ x1, n1, x2, n2, alpha = 0.05, tail = 'two' }) {
  const vals = [x1, n1, x2, n2].map(Number);
  if (vals.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new Error('Số thành công và cỡ mẫu phải là số không âm.');
  }
  if (n1 < 1 || n2 < 1 || x1 > n1 || x2 > n2) {
    throw new Error('Cỡ mẫu phải ≥ 1 và số thành công không được vượt quá cỡ mẫu.');
  }

  const p1 = x1 / n1;
  const p2 = x2 / n2;
  const diff = p2 - p1;
  const pPool = (x1 + x2) / (n1 + n2);
  const sePool = Math.sqrt(pPool * (1 - pPool) * (1 / n1 + 1 / n2));
  if (!(sePool > 0)) {
    throw new Error('Hai nhóm đều có tỷ lệ 0% hoặc 100%, không tính được sai số chuẩn gộp.');
  }

  const z = diff / sePool;
  const cdf = normalCDF(z, 0, 1);
  let pValue;
  if (tail === 'right') pValue = 1 - cdf;
  else if (tail === 'left') pValue = cdf;
  else pValue = 2 * Math.min(cdf, 1 - cdf);

  const zCrit = normalQuantile(1 - alpha / 2);
  const seUnpooled = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
  const ciLower = diff - zCrit * seUnpooled;
  const ciUpper = diff + zCrit * seUnpooled;

  const adequateNormalApprox = [x1, n1 - x1, x2, n2 - x2].every((c) => c >= 5);

  return {
    p1, p2, diff, pPool, sePool, z, pValue, alpha, tail,
    reject: pValue <= alpha,
    ci: [ciLower, ciUpper],
    adequateNormalApprox
  };
}

/* ---------- CH08: Simple Linear Regression (OLS + Inference + CI/PI) ---------- */

export function computeSimpleOLS(points) {
  if (!Array.isArray(points) || points.length < 3) {
    throw new Error('Cần ít nhất 3 cặp dữ liệu (x, y) để khớp hồi quy tuyến tính đơn.');
  }
  const n = points.length;
  points.forEach((pt) => {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
      throw new Error('Tất cả tọa độ (x, y) phải là số hợp lệ.');
    }
  });

  // Cột hằng: lấy thẳng giá trị đó, nếu không 0,1 + 0,1 + 0,1 tạo ra độ phân tán giả.
  const center = (key) => (points.every((p) => p[key] === points[0][key]) ? points[0][key] : points.reduce((s, p) => s + p[key], 0) / n);
  const meanX = center('x');
  const meanY = center('y');

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  points.forEach((p) => {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
  });

  if (!(sxx > 0)) {
    throw new Error('Các giá trị x không đổi nên không xác định được hệ số góc hồi quy.');
  }

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const residuals = points.map((p) => {
    const yHat = intercept + slope * p.x;
    return { x: p.x, y: p.y, yHat, residual: p.y - yHat };
  });
  const sse = residuals.reduce((s, r) => s + r.residual ** 2, 0);
  const sst = syy;
  const ssr = Math.max(0, sst - sse);
  const df = n - 2;
  const s2 = sse / df;
  const s = Math.sqrt(s2);
  const seSlope = Math.sqrt(s2 / sxx);
  const seIntercept = s * Math.sqrt(1 / n + (meanX * meanX) / sxx);
  const exactFit = sse < 1e-12;
  const tSlope = exactFit ? null : slope / seSlope;
  const r = syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
  const r2 = syy > 0 ? 1 - sse / syy : 0;

  const ciSlope = (confidence = 0.95) => {
    const tCrit = studentTQuantile(1 - (1 - confidence) / 2, df);
    return [slope - tCrit * seSlope, slope + tCrit * seSlope];
  };

  const predict = (xVal, confidence = 0.95) => {
    const x = Number(xVal);
    if (!Number.isFinite(x)) throw new Error('Giá trị x dự đoán không hợp lệ.');
    const yHat = intercept + slope * x;
    const leverage = 1 / n + ((x - meanX) ** 2) / sxx;
    const seMean = s * Math.sqrt(leverage);
    const sePred = s * Math.sqrt(1 + leverage);
    const tCrit = studentTQuantile(1 - (1 - confidence) / 2, df);
    return {
      x,
      yHat,
      seMean,
      sePred,
      tCrit,
      meanCI: [yHat - tCrit * seMean, yHat + tCrit * seMean],
      predInterval: [yHat - tCrit * sePred, yHat + tCrit * sePred],
      isExtrapolation: x < minX || x > maxX,
      domain: [minX, maxX]
    };
  };

  return {
    n, df, meanX, meanY, sxx, syy, sxy, sst, ssr,
    intercept, slope, r, r2, sse, s2, s, seSlope, seIntercept, tSlope, exactFit,
    domain: [minX, maxX],
    residuals,
    ciSlope,
    predict
  };
}
