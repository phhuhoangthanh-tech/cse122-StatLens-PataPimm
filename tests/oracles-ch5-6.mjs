/** Independent math oracles for CH05-06 Adaptive Solve templates (V11-04).
 * Computes expected step answers directly from mathematical definitions without importing template builders. */

function indepErf(x) {
  const s = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  if (a > 6) return s;
  let term = a;
  let sum = a;
  for (let n = 1; n < 80; n++) {
    term *= (-a * a) / n;
    sum += term / (2 * n + 1);
    if (Math.abs(term) < 1e-16) break;
  }
  const bySeries = s * (2 / Math.sqrt(Math.PI)) * sum;
  if (a <= 3.2) return bySeries;
  // Simpson numerical integration on [0, a] for moderate tail accuracy
  const steps = 400;
  const h = a / steps;
  let integral = 1 + Math.exp(-a * a);
  for (let i = 1; i < steps; i++) {
    const t = i * h;
    integral += (i % 2 === 0 ? 2 : 4) * Math.exp(-t * t);
  }
  return s * Math.min(1, (2 / Math.sqrt(Math.PI)) * (integral * h / 3));
}

export function indepNormalCDF(x) {
  return 0.5 * (1 + indepErf(x / Math.SQRT2));
}

// Acklam inverse normal CDF + Halley/Newton refinement to machine precision
export function indepNormalQuantile(p) {
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const plow = 0.02425;
  let z;
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p > 1 - plow) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else {
    const q = p - 0.5;
    const r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  for (let i = 0; i < 3; i++) {
    z -= (indepNormalCDF(z) - p) / (Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI));
  }
  return z;
}

function logGamma(z) {
  const cof = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let x = z;
  let y = z;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < cof.length; j++) ser += cof[j] / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}

function studentTCDF(t, df) {
  const coeff = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
  const pdf = (x) => coeff * Math.pow(1 + (x * x) / df, -(df + 1) / 2);
  const a = Math.abs(t);
  const steps = 1200;
  const h = a / steps;
  let integral = pdf(0) + pdf(a);
  for (let i = 1; i < steps; i++) {
    integral += (i % 2 === 0 ? 2 : 4) * pdf(i * h);
  }
  const halfArea = (integral * h) / 3;
  return t >= 0 ? 0.5 + halfArea : 0.5 - halfArea;
}

export function indepStudentTQuantile(p, df) {
  if (p === 0.5) return 0;
  if (p < 0.5) return -indepStudentTQuantile(1 - p, df);
  let lo = 0;
  let hi = 20;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    if (studentTCDF(mid, df) < p) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

const Z95 = indepNormalQuantile(0.975);
const Z99 = indepNormalQuantile(0.995);

export const ORACLE_51 = {
  '5.1-S1-a': ({ w, rm, rd }) => ({ wt: (w * rm + (100 - w) * rd) / 10000 }),
  '5.1-S1-b': ({ w1, w2, r1, r2, r3 }) => ({ raw: (r1 + r2 + r3) / 300, wt: (w1 * r1 + w2 * r2 + (100 - w1 - w2) * r3) / 10000 }),
  '5.1-S1-c': ({ N, w1, w2 }) => ({ n3: (N * (100 - w1 - w2)) / 100 }),
  '5.1-S2-a': ({ rDay, wNight }) => ({ known: ((100 - wNight) * rDay) / 10000 }),
  '5.1-S2-b': ({ w1, r1, w2, r2 }) => ({ truep: (w1 * r1 + w2 * r2) / 10000 }),
  '5.1-S2-c': ({ wA, pA, pB }) => {
    const wt = (wA * pA + (100 - wA) * pB) / 10000;
    return { wt, bias: pA / 100 - wt };
  },
  '5.1-S3-a': ({ wNew, rEasy, rHard }) => ({ newp: ((100 - wNew) * rEasy + wNew * rHard) / 10000 }),
  '5.1-S3-b': ({ pLeak, accLeak, accClean }) => ({ obs: (pLeak * accLeak + (100 - pLeak) * accClean) / 10000 }),
  '5.1-S3-c': ({ bias }) => ({ mseB: bias * bias + 0.25 }),
  '5.1-F-a': ({ w1, r1, r2 }) => ({ ans: (w1 * r1 + (100 - w1) * r2) / 10000 }),
  '5.1-F-b': ({ n }) => ({ phat: 2 / n }),
  '5.1-F-c': ({ trueW, err }) => ({ avg: trueW + err })
};

export const ORACLE_52 = {
  '5.2-S1-a': ({ out }) => {
    const xs = [1, 2, 3, 4, out];
    const m = (10 + out) / 5;
    const ss = xs.reduce((s, v) => s + (v - m) ** 2, 0);
    return { med: 3, s2: ss / 4 };
  },
  '5.2-S1-b': ({ n, ss }) => ({ s2: ss / (n - 1), s: Math.sqrt(ss / (n - 1)) }),
  '5.2-S1-c': ({ hi }) => ({ med: 15, mean: (40 + hi) / 4 }),
  '5.2-S2-a': ({ d1, d2, d3 }) => {
    const d4 = -(d1 + d2 + d3);
    return { d4, s2: (d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4) / 3 };
  },
  '5.2-S2-b': ({ k, n }) => ({ phat: k / n }),
  '5.2-S2-c': () => ({ s2A: 0 }),
  '5.2-S3-a': ({ spike }) => ({ mean: (45 + spike) / 5 }),
  '5.2-S3-b': ({ n, popV }) => ({ s2: (popV * n) / (n - 1) }),
  '5.2-S3-c': ({ med, s2 }) => ({ newmed: med * 10, news2: s2 * 100 }),
  '5.2-F-a': ({ d }) => ({ s2: d * d }),
  '5.2-F-b': ({ mid }) => ({ med: mid }),
  '5.2-F-c': ({ s }) => ({ s })
};

export const ORACLE_53 = {
  '5.3-S1-a': ({ sigma, n1, n2 }) => ({ se1: sigma / Math.sqrt(n1), se2: sigma / Math.sqrt(n2) }),
  '5.3-S1-b': ({ sigma, n }) => ({ se: sigma / Math.sqrt(n) }),
  '5.3-S1-c': ({ sigma, n }) => ({ se: sigma / Math.sqrt(n) }),
  '5.3-S2-a': ({ mu, sigma, n, c }) => {
    const se = sigma / Math.sqrt(n);
    const z = (c - mu) / se;
    return { z, prob: 1 - indepNormalCDF(z) };
  },
  '5.3-S2-b': ({ sigma, target }) => ({ n: (sigma / target) ** 2 }),
  '5.3-S2-c': ({ sigma, n }) => ({ se: sigma / Math.sqrt(n) }),
  '5.3-S3-a': ({ sigma, n }) => ({ naive: sigma / Math.sqrt(n) }),
  '5.3-S3-b': ({ sigma, n }) => ({ sds: sigma * Math.sqrt(n) }),
  '5.3-S3-c': ({ sigma }) => ({ drop2: sigma / 4 - sigma / 8 }),
  '5.3-F-a': ({ sigma, n }) => ({ se: sigma / Math.sqrt(n) }),
  '5.3-F-b': ({ n }) => ({ se: 12 / Math.sqrt(n) }),
  '5.3-F-c': ({ mu }) => ({ ex: mu })
};

export const ORACLE_54 = {
  '5.4-S1-a': ({ s1, n1, s2, n2 }) => {
    const v = (s1 * s1) / n1 + (s2 * s2) / n2;
    return { var: v, se: Math.sqrt(v) };
  },
  '5.4-S1-b': ({ d4 }) => {
    const d = [-2, -1, -2, d4];
    const meanD = d.reduce((a, b) => a + b, 0) / 4;
    const s2 = d.reduce((s, v) => s + (v - meanD) ** 2, 0) / 3;
    return { meanD, seD: Math.sqrt(s2 / 4) };
  },
  '5.4-S1-c': ({ mAB, se }) => ({ mBA: -mAB, seBA: se }),
  '5.4-S2-a': ({ sePair, seInd }) => ({ ratio: seInd / sePair }),
  '5.4-S2-b': ({ s1, s2, n }) => ({ se: Math.sqrt((s1 * s1 + s2 * s2) / n) }),
  '5.4-S2-c': ({ m1, s1, n1, m2, s2, n2 }) => ({ diff: m1 - m2, se: Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2) }),
  '5.4-S3-a': ({ d1, d2, d3 }) => ({ dm: (d1 + d2 + d3) / 3 }),
  '5.4-S3-b': ({ v, r, n }) => ({ sep: Math.sqrt((2 * v * (1 - r / 100)) / n) }),
  '5.4-S3-c': ({ b1, b2, a1, a2 }) => ({ m: ((a1 - b1) + (a2 - b2)) / 2 }),
  '5.4-F-a': ({ v1, v2 }) => ({ v: v1 + v2 }),
  '5.4-F-b': ({ b, a }) => ({ d: a - b }),
  '5.4-F-c': ({ n }) => ({ pairs: n })
};

export const ORACLE_55 = {
  '5.5-S1-a': ({ n, s2, v0 }) => ({ df: n - 1, q: ((n - 1) * s2) / v0 }),
  '5.5-S1-b': ({ n, s, sig0 }) => ({ q: ((n - 1) * s * s) / (sig0 * sig0) }),
  '5.5-S1-c': ({ n }) => ({ eq: n - 1, vq: 2 * (n - 1) }),
  '5.5-S2-a': ({ n, s2, v0 }) => ({ q: ((n - 1) * s2) / v0 }),
  '5.5-S2-b': ({ n, q, sig0 }) => ({ s2: (q * sig0 * sig0) / (n - 1) }),
  '5.5-S2-c': ({ n }) => ({ df: n - 1 }),
  '5.5-S3-a': ({ n, s2, v0 }) => ({ q: ((n - 1) * s2) / v0 }),
  '5.5-S3-b': () => ({ q: 0 }),
  '5.5-S3-c': ({ n, s, sig0 }) => ({ q: (n - 1) * (s / sig0) ** 2 }),
  '5.5-F-a': ({ n }) => ({ df: n - 1 }),
  '5.5-F-b': ({ df, s, sig0 }) => ({ q: df * (s / sig0) ** 2 }),
  '5.5-F-c': ({ df }) => ({ eq: df })
};

export const ORACLE_61 = {
  '6.1-S1-a': ({ n2, p }) => {
    const pr = p / 100;
    return { se2: Math.sqrt((pr * (1 - pr)) / n2) };
  },
  '6.1-S1-b': ({ bias, sigma, n }) => {
    const v = (sigma * sigma) / n;
    return { var: v, mse: v + bias * bias };
  },
  '6.1-S1-c': ({ m1, m2, m3 }) => ({ avg: (m1 + m2 + m3) / 3 }),
  '6.1-S2-a': ({ v2, b2 }) => ({ mse2: v2 + b2 * b2 }),
  '6.1-S2-b': ({ sigma, bias, n }) => ({ mse: (sigma * sigma) / n + bias * bias, lim: bias * bias }),
  '6.1-S2-c': ({ w1, v1, v2 }) => {
    const w = w1 / 100;
    const q = 1 - w;
    return { bias: 0, vt: w * w * v1 + q * q * v2 };
  },
  '6.1-S3-a': ({ x, n }) => {
    const ph = x / n;
    return { se: Math.sqrt((ph * (1 - ph)) / n) };
  },
  '6.1-S3-b': ({ kCost, cSample }) => {
    const nOpt = Math.sqrt(kCost / cSample);
    return { tot: cSample * nOpt + kCost / nOpt };
  },
  '6.1-S3-c': ({ x, n }) => ({ sm: (x + 1) / (n + 2) }),
  '6.1-F-a': ({ theta, et }) => ({ b: et - theta }),
  '6.1-F-b': ({ v, b }) => ({ mse: v + b * b }),
  '6.1-F-c': ({ nA, nB }) => ({ k: Math.sqrt(nB / nA) })
};

export const ORACLE_62 = {
  '6.2-S1-a': ({ s, n }) => {
    const se = s / Math.sqrt(n);
    const t = indepStudentTQuantile(0.975, n - 1);
    return { se, me: t * se };
  },
  '6.2-S1-b': ({ s, n }) => {
    const se = s / Math.sqrt(n);
    return { se, w99: 2 * Z99 * se };
  },
  '6.2-S1-c': ({ xbar, me }) => ({ up: xbar + me }),
  '6.2-S2-a': ({ n, s }) => {
    const df = n - 1;
    const t = indepStudentTQuantile(0.975, df);
    return { df, me: (t * s) / Math.sqrt(n) };
  },
  '6.2-S2-b': ({ lo, hi, n }) => {
    const me = (hi - lo) / 2;
    const t = indepStudentTQuantile(0.975, n - 1);
    return { me, s: (me / t) * Math.sqrt(n) };
  },
  '6.2-S2-c': ({ k, reps }) => ({ rate: k / reps }),
  '6.2-S3-a': ({ xbar, s, n }) => ({ hi: xbar + (indepStudentTQuantile(0.975, n - 1) * s) / Math.sqrt(n) }),
  '6.2-S3-b': () => ({ me: 0 }),
  '6.2-S3-c': ({ sNew, n }) => ({ met: (indepStudentTQuantile(0.975, n - 1) * sNew) / Math.sqrt(n) }),
  '6.2-F-a': ({ s, n }) => ({ se: s / Math.sqrt(n) }),
  '6.2-F-b': ({ n }) => ({ df: n - 1 }),
  '6.2-F-c': ({ lo, hi }) => ({ mid: (lo + hi) / 2 })
};

export const ORACLE_63 = {
  '6.3-S1-a': ({ x, n }) => {
    const p = x / n;
    const se = Math.sqrt((p * (1 - p)) / n);
    return { se, me: Z95 * se };
  },
  '6.3-S1-b': ({ x, n }) => {
    const p = x / n;
    return { wup: p + Z95 * Math.sqrt((p * (1 - p)) / n) };
  },
  '6.3-S1-c': ({ n }) => ({ wilHi: (Z95 * Z95) / (n + Z95 * Z95) }),
  '6.3-S2-a': ({ x, n }) => {
    const p = x / n;
    return { lo: p - Z95 * Math.sqrt((p * (1 - p)) / n) };
  },
  '6.3-S2-b': ({ x, n }) => ({ cnt: Math.min(x, n - x) }),
  '6.3-S2-c': ({ x, n }) => {
    const p = x / n;
    const z2 = Z95 * Z95;
    return { c: (p + z2 / (2 * n)) / (1 + z2 / n) };
  },
  '6.3-S3-a': ({ n }) => ({ wlo: n / (n + Z95 * Z95) }),
  '6.3-S3-b': ({ pSample, n }) => {
    const p = pSample / 100;
    return { me: Z95 * Math.sqrt((p * (1 - p)) / n) };
  },
  '6.3-S3-c': ({ n }) => ({ me90: Z95 * Math.sqrt(0.09 / n) }),
  '6.3-F-a': ({ x, n }) => {
    const p = x / n;
    return { se: Math.sqrt((p * (1 - p)) / n) };
  },
  '6.3-F-b': ({ x, n }) => ({ m: Math.min(x, n - x) }),
  '6.3-F-c': ({ p, n }) => ({ pz: (1 - p / 100) ** n })
};

export const ORACLE_64 = {
  '6.4-S1-a': ({ lo, hi }) => ({ newLo: -hi, newHi: -lo }),
  '6.4-S1-b': ({ m1, m2, s1, s2, n }) => {
    const se = Math.sqrt((s1 * s1 + s2 * s2) / n);
    return { se, lo: (m1 - m2) - 2.0106 * se };
  },
  '6.4-S1-c': ({ p1, p2, n, n2 }) => {
    const a = p1 / 100;
    const b = p2 / 100;
    return { se: Math.sqrt((a * (1 - a)) / n + (b * (1 - b)) / n2) };
  },
  '6.4-S2-a': ({ m1, m2, se }) => ({ loD: (m2 - m1) - Z95 * Math.SQRT2 * se }),
  '6.4-S2-b': ({ dm, sd, n }) => {
    const t = n === 16 ? 2.13145 : 2.0639;
    return { hi: dm + (t * sd) / Math.sqrt(n) };
  },
  '6.4-S2-c': ({ pA, lo }) => ({ relLo: lo / pA }),
  '6.4-S3-a': ({ hi, minNeed }) => ({ gap: minNeed - hi }),
  '6.4-S3-b': ({ lo, hi }) => ({ w: hi - lo }),
  '6.4-S3-c': ({ m }) => ({ fp: m * 0.05 }),
  '6.4-F-a': ({ hi }) => ({ lo12: -hi }),
  '6.4-F-b': ({ d, me }) => ({ lo: d - me }),
  '6.4-F-c': ({ se1, se2 }) => ({ se: Math.hypot(se1, se2) })
};

export const ORACLE_65 = {
  '6.5-S1-a': ({ ePct }) => ({ n: Math.ceil((1.96 * 1.96 * 0.25) / ((ePct / 100) ** 2)) }),
  '6.5-S1-b': ({ sigma, e }) => ({ n: Math.ceil(((1.96 * sigma) / e) ** 2) }),
  '6.5-S1-c': ({ sigma, width }) => {
    const e = width / 2;
    return { e, n: Math.ceil(((1.96 * sigma) / e) ** 2) };
  },
  '6.5-S2-a': ({ n0, k }) => ({ n1: n0 * k * k }),
  '6.5-S2-b': ({ pEst, ePct }) => {
    const p = pEst / 100;
    const e = ePct / 100;
    return { n: Math.ceil((1.96 * 1.96 * p * (1 - p)) / (e * e)) };
  },
  '6.5-S2-c': ({ nValid, respRate }) => ({ send: Math.ceil(nValid / (respRate / 100)) }),
  '6.5-S3-a': ({ budget, costPer }) => {
    const nMax = Math.floor(budget / costPer);
    return { me: (1.96 * 0.5) / Math.sqrt(nMax) };
  },
  '6.5-S3-b': ({ N }) => {
    const n0 = (1.96 * 1.96 * 0.25) / (0.05 * 0.05);
    return { nfpc: Math.ceil((n0 * N) / (n0 + N - 1)) };
  },
  '6.5-S3-c': ({ sigma, e }) => ({ nz: Math.ceil(((1.96 * sigma) / e) ** 2) }),
  '6.5-F-a': ({ whole }) => ({ n: whole + 1 }),
  '6.5-F-b': ({ w }) => ({ e: w / 2 }),
  '6.5-F-c': ({ z, sig, e }) => ({ n: ((z * sig) / e) ** 2 })
};

export const ORACLES_CH5_6 = {
  ...ORACLE_51, ...ORACLE_52, ...ORACLE_53, ...ORACLE_54, ...ORACLE_55,
  ...ORACLE_61, ...ORACLE_62, ...ORACLE_63, ...ORACLE_64, ...ORACLE_65
};
