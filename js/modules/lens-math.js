/**
 * StatLens LENS Deterministic Math Engine (js/modules/lens-math.js)
 * Các hàm toán học xác định (deterministic) cho Bayes Lab, Sampling/CLT Lab,
 * kiểm định hai tỷ lệ A/B (CH07) và hồi quy tuyến tính đơn OLS (CH08).
 * Mọi con số hiển thị trên UI hoặc truyền cho Mentor đều đến từ đây.
 */

import { normalCDF, normalQuantile } from './distribution.js';

/**
 * Tính suy luận Bayes cho bài toán phân loại nhị phân (ví dụ: AI lọc thư rác).
 * Xử lý an toàn các trường hợp biên: prevalence = 0/1, TPR/FPR = 0/1, mẫu số = 0.
 */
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
    counts: { tp, fn, fp, tn, flagged: tp + fp, total: N },
    isExactInteger
  };
}

/** Bộ sinh số giả ngẫu nhiên có seed (Mulberry32) để mô phỏng CLT tái lập được. */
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

/**
 * Mô phỏng phân phối mẫu của trung bình X̄ từ tổng thể lệch phải Exponential(λ).
 * Có giới hạn trials ≤ 2000 và n ≤ 200 để tránh treo trình duyệt.
 */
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
  for (let t = 0; t < numTrials; t++) {
    let s = 0;
    for (let i = 0; i < sampleSize; i++) {
      // Tránh log(0)
      const u = Math.max(1e-12, 1 - rng());
      s += -Math.log(u) / rate;
    }
    const m = s / sampleSize;
    sampleMeans[t] = m;
    sum += m;
  }

  const empiricalMean = sum / numTrials;
  const varSum = sampleMeans.reduce((acc, v) => acc + (v - empiricalMean) ** 2, 0);
  const empiricalSE = numTrials > 1 ? Math.sqrt(varSum / (numTrials - 1)) : 0;

  // Khung trục cố định [0, 4 * popMean] để người học thấy trực tiếp sự co hẹp khi tăng n
  const domainMin = 0;
  const domainMax = popMean * 4;
  const step = (domainMax - domainMin) / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    x0: domainMin + i * step,
    x1: domainMin + (i + 1) * step,
    count: 0
  }));

  let overflow = 0;
  for (const m of sampleMeans) {
    if (m >= domainMax) {
      overflow++;
    } else if (m >= domainMin) {
      const idx = Math.min(binCount - 1, Math.floor((m - domainMin) / step));
      bins[idx].count++;
    }
  }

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

/**
 * Kiểm định Z hai tỷ lệ độc lập (pooled) + KTC 95% hiệu hai tỷ lệ (unpooled) cho A/B testing (CH07).
 */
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

/**
 * Hồi quy tuyến tính đơn OLS: yHat = a + b*x (CH08).
 * Kèm phần dư, hệ số tương quan r, R² và cảnh báo ngoại suy khi dự đoán ngoài miền quan sát.
 */
export function computeSimpleOLS(points) {
  if (!Array.isArray(points) || points.length < 3) {
    throw new Error('Cần ít nhất 3 cặp dữ liệu (x, y) để khớp hồi quy tuyến tính đơn.');
  }
  const n = points.length;
  for (const pt of points) {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
      throw new Error('Tất cả tọa độ (x, y) phải là số hợp lệ.');
    }
  }

  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
  }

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
  const s2 = sse / (n - 2);
  const seSlope = Math.sqrt(s2 / sxx);
  const r = syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
  const r2 = r * r;

  const predict = (xVal) => {
    const x = Number(xVal);
    if (!Number.isFinite(x)) throw new Error('Giá trị x dự đoán không hợp lệ.');
    return {
      x,
      yHat: intercept + slope * x,
      isExtrapolation: x < minX || x > maxX,
      domain: [minX, maxX]
    };
  };

  return {
    n, meanX, meanY, sxx, syy, sxy,
    intercept, slope, r, r2, sse, s2, seSlope,
    domain: [minX, maxX],
    residuals,
    predict
  };
}
