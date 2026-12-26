/** Oracle độc lập cho Đợt 05 · Chương 7–8 (bài 7.1–7.5 và 8.1–8.5; 8.6 giữ nguyên trong v11b). */
import { studentTQuantile, studentTCDF } from '../js/modules/distribution.js';

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n, k) => fact(n) / (fact(k) * fact(n - k));
const binom = (k, n, p) => comb(n, k) * (p ** k) * ((1 - p) ** (n - k));
const tailBinom = (n, k, p) => Array.from({ length: n - k + 1 }, (_, i) => binom(k + i, n, p)).reduce((s, v) => s + v, 0);
const normCdf = (x) => {
  const s = x < 0 ? -1 : 1; const a = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * a);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return 0.5 * (1 + s * erf);
};
const ols = (pts) => {
  const n = pts.length;
  const mx = pts.reduce((s, [x]) => s + x, 0) / n;
  const my = pts.reduce((s, [, y]) => s + y, 0) / n;
  const sxx = pts.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const sxy = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
  const b = sxy / sxx; const a = my - b * mx;
  const sse = pts.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0);
  return { mx, my, sxx, sxy, b, a, sse };
};

export const ORACLE_71 = {
  '7.1-S1-a': ({ n }) => ({ pval: 0.5 ** n }),
  '7.1-S1-b': ({ pPct }) => ({ gap: pPct / 100 - 0.05 }),
  '7.1-S1-c': ({ n, p1 }) => ({ power: p1 ** n, beta: 1 - p1 ** n }),
  '7.1-S2-a': ({ n, c }) => ({ type1: tailBinom(n, c, 0.5) }),
  '7.1-S2-b': ({ b01 }) => ({ power: 1 - b01 }),
  '7.1-S2-c': ({ powerPct }) => ({ beta: 1 - powerPct / 100 }),
  '7.1-S3-a': ({ tp }) => ({ beta: 1 - tp / 100 }),
  '7.1-S3-b': ({ pPct }) => ({ gap: pPct / 100 - 0.05 }),
  '7.1-S3-c': ({ n, k }) => ({ pval: binom(k, n, 0.5) + binom(n, n, 0.5) }),
  '7.1-F-a': ({ n }) => ({ p: 0.5 ** n }),
  '7.1-F-b': ({ betaPct }) => ({ power: 1 - betaPct / 100 }),
  '7.1-F-c': ({ alphaPct = 5 }) => ({ keep: 1 - alphaPct / 100 })
};

export const ORACLE_72 = {
  '7.2-S1-a': ({ mu0, xbar, s, n }) => ({ se: s / Math.sqrt(n), t: (xbar - mu0) / (s / Math.sqrt(n)) }),
  '7.2-S1-b': ({ s, n, diffPct }) => {
    const se = s / Math.sqrt(n); const diff = 250 - Number((250 - diffPct / 100).toFixed(2));
    return { se, t: -diff / se };
  },
  '7.2-S1-c': ({ n, k }) => ({ df: n - 1, t: k * 0.5 }),
  '7.2-S2-a': ({ n, mult }) => ({ t: mult, pval: 1 - studentTCDF(mult, n - 1) }),
  '7.2-S2-b': ({ n }) => ({ pval: 2 * (1 - studentTCDF(2, n - 1)) }),
  '7.2-S2-c': ({ s, n }) => ({ se: s / Math.sqrt(n) }),
  '7.2-S3-a': ({ s, n, mult }) => ({ se: s / Math.sqrt(n), t: mult }),
  '7.2-S3-b': ({ n, mult }) => ({ df: n - 1, t: -mult }),
  '7.2-S3-c': ({ diff, s, n }) => ({ t: -diff / (s / Math.sqrt(n)) }),
  '7.2-F-a': ({ s, n }) => ({ se: s / Math.sqrt(n) }),
  '7.2-F-b': ({ n }) => ({ df: n - 1 }),
  '7.2-F-c': ({ n = 16 }) => ({ df: n - 1 })
};

export const ORACLE_73 = {
  '7.3-S1-a': ({ n, sd, tTarget }) => ({ df: n - 1, se: sd / Math.sqrt(n), t: tTarget }),
  '7.3-S1-b': ({ x1, x2, s1, s2, n1, n2 }) => {
    const se = Math.hypot(s1 / Math.sqrt(n1), s2 / Math.sqrt(n2));
    return { se, t: (x1 - x2) / se };
  },
  '7.3-S1-c': ({ a, b, c }) => {
    const dbar = (a + b + c) / 3;
    const se = Math.sqrt((((a - dbar) ** 2 + (b - dbar) ** 2 + (c - dbar) ** 2) / 2) / 3);
    return { dbar, se, t: dbar / se };
  },
  '7.3-S2-a': ({ s1, s2, n1, n2 }) => ({ se: Math.hypot(s1 / Math.sqrt(n1), s2 / Math.sqrt(n2)) }),
  '7.3-S2-b': ({ sePair, diff }) => ({ tpair: diff / sePair }),
  '7.3-S2-c': ({ diff, half }) => ({ hi: diff + half }),
  '7.3-S3-a': ({ n, mult }) => ({ df: n - 1, t: mult }),
  '7.3-S3-b': ({ s1, s2, n1, n2, gap }) => {
    const se = Math.hypot(s1 / Math.sqrt(n1), s2 / Math.sqrt(n2));
    return { se, t: gap / se };
  },
  '7.3-S3-c': ({ se, diff }) => ({ t: diff / se }),
  '7.3-F-a': ({ n }) => ({ df: n - 1 }),
  '7.3-F-b': ({ s1, n1, s2, n2 }) => ({ se: Math.hypot(s1 / Math.sqrt(n1), s2 / Math.sqrt(n2)) }),
  '7.3-F-c': ({ mode, n = 20 }) => ({ df: mode === 1 ? n - 1 : 2 * n - 2 })
};

export const ORACLE_74 = {
  '7.4-S1-a': ({ n, k, p0Pct }) => {
    const p0 = p0Pct / 100; const phat = k / n; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
    return { phat, se0, z: (phat - p0) / se0 };
  },
  '7.4-S1-b': ({ n, k, p0 }) => ({ exp: n * p0, pval: tailBinom(n, k, p0) }),
  '7.4-S1-c': ({ n, p0Pct, kFrac }) => {
    const p0 = p0Pct / 100;
    return { se0: Math.sqrt((p0 * (1 - p0)) / n), seci: Math.sqrt((kFrac * (1 - kFrac)) / n) };
  },
  '7.4-S2-a': ({ n, p0Pct, mult }) => {
    const p0 = p0Pct / 100; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
    const k = Math.round((p0 + mult * se0) * n); const z = (k / n - p0) / se0;
    return { pval: 2 * (1 - normCdf(Math.abs(z))) };
  },
  '7.4-S2-b': ({ n, k }) => ({ phat: k / n }),
  '7.4-S2-c': ({ n, p0Pct, k }) => ({ phat: k / n, pval: tailBinom(n, k, p0Pct / 100) }),
  '7.4-S3-a': ({ n, k, p0Pct }) => {
    const p0 = p0Pct / 100; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
    return { se0, z: (k / n - p0) / se0 };
  },
  '7.4-S3-b': ({ n, k, p0 }) => ({ pval: tailBinom(n, k, p0) }),
  '7.4-S3-c': ({ n, k, p0Pct }) => {
    const p0 = p0Pct / 100; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
    return { z: (k / n - p0) / se0 };
  },
  '7.4-F-a': ({ p0Pct, n }) => ({ se0: Math.sqrt(((p0Pct / 100) * (1 - p0Pct / 100)) / n) }),
  '7.4-F-b': ({ n, p0Pct }) => ({ np0: (n * p0Pct) / 100 }),
  '7.4-F-c': ({ n, p0Pct }) => ({ np0: (n * p0Pct) / 100 })
};

export const ORACLE_75 = {
  '7.5-S1-a': ({ n, k1, k2, k1Pct, k2Pct }) => {
    const kk1 = k1 ?? Math.round((n * k1Pct) / 100); const kk2 = k2 ?? Math.round((n * k2Pct) / 100);
    const pp = (kk1 + kk2) / (2 * n);
    return { diff: (kk2 - kk1) / n, ppool: pp, sepool: Math.sqrt(pp * (1 - pp) * (2 / n)) };
  },
  '7.5-S1-b': ({ n1, k1, n2, k2 }) => {
    const pp = (k1 + k2) / (n1 + n2);
    return { ppool: pp, sepool: Math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2)) };
  },
  '7.5-S1-c': ({ n, deltaPct }) => {
    const k1 = Math.round(n * 0.2); const k2 = Math.round(n * (0.2 + deltaPct / 100));
    const pp = (k1 + k2) / (2 * n); const se = Math.sqrt(pp * (1 - pp) * (2 / n));
    return { zab: (k1 / n - k2 / n) / se };
  },
  '7.5-S2-a': ({ p1Pct, mult }) => ({ abs: (p1Pct * (mult - 1)) / 100, rel: mult - 1 }),
  '7.5-S2-b': ({ n, p1Pct = 20, p2Pct = 30 }) => {
    const p1 = Math.round((n * p1Pct) / 100) / n; const p2 = Math.round((n * p2Pct) / 100) / n;
    return { half: 1.96 * Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n) };
  },
  '7.5-S2-c': ({ n, k1 }) => {
    const k2 = 2 * k1; const pp = (k1 + k2) / (2 * n); const se = Math.sqrt(pp * (1 - pp) * (2 / n));
    return { z: (k2 / n - k1 / n) / se };
  },
  '7.5-S3-a': ({ n1, k1, n2, k2 }) => {
    const pp = (k1 + k2) / (n1 + n2); const se = Math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2));
    return { ppool: pp, z: (k2 / n2 - k1 / n1) / se };
  },
  '7.5-S3-b': ({ n, p1Pct = 8 }) => {
    const k1 = Math.round((n * p1Pct) / 100); const k2 = Math.round(k1 * 1.5);
    const p1 = k1 / n; const p2 = k2 / n;
    return { abs: p2 - p1, seci: Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n) };
  },
  '7.5-S3-c': ({ absPct, minPct }) => ({ gap: minPct / 100 - absPct / 100 }),
  '7.5-F-a': ({ k1, n1, k2, n2 }) => ({ pp: (k1 + k2) / (n1 + n2) }),
  '7.5-F-b': ({ p1, p2 }) => ({ diff: p2 - p1 }),
  '7.5-F-c': ({ n = 200 }) => ({ ntot: 2 * n })
};

export const ORACLE_81 = {
  '8.1-S1-a': ({ a, b, x0, d = 2 }) => ({ yhat: a + b * x0, resid: d }),
  '8.1-S1-b': ({ a, b, x0 }) => ({ yhat: a + b * x0 }),
  '8.1-S1-c': ({ shift }) => ({ yhat: shift + 2 }),
  '8.1-S2-a': ({ jump }) => ({ delta: jump }),
  '8.1-S2-b': ({ rVal }) => ({ r2: rVal * rVal }),
  '8.1-S2-c': ({ a, b, x0, e }) => ({ yhat: a + b * x0, resid: e }),
  '8.1-S3-a': ({ a, b, x0 }) => ({ yhat: a + b * x0 }),
  '8.1-S3-b': ({ a, b, x0, yObs }) => ({ resid: yObs - (a + b * x0) }),
  '8.1-S3-c': () => ({ mid: 6.3 }),
  '8.1-F-a': ({ a, b, x0 }) => ({ y: a + b * x0 }),
  '8.1-F-b': ({ d = 2 }) => ({ e: d }),
  '8.1-F-c': ({ x0 }) => ({ dist: Math.abs(x0 - 10) })
};

export const ORACLE_82 = {
  '8.2-S1-a': ({ k }) => {
    const f = ols([[1, 2 + k], [2, 4 + k], [3, 4 + k], [4, 6 + k]]);
    return { sxx: f.sxx, sxy: f.sxy, b: f.b, a: f.a };
  },
  '8.2-S1-b': ({ s }) => {
    const pts = [[1, 2 + s], [2, 4 + s], [3, 4 + s], [4, 6 + s]];
    const a = (4 + s) - 2 * 2.5;
    return { sse: pts.reduce((acc, [x, y]) => acc + (y - a - 2 * x) ** 2, 0) };
  },
  '8.2-S1-c': ({ b }) => ({ b, sse: 0 }),
  '8.2-S2-a': () => ({ sxx: 0 }),
  '8.2-S2-b': ({ mx, my, slopeX10 = 15 }) => {
    const b = slopeX10 / 10;
    return { b, a: my - b * mx };
  },
  '8.2-S2-c': ({ shift }) => {
    const f = ols([[1, 2 + shift], [2, 3 + shift], [3, 7 + shift]]);
    return { b: f.b, a: f.a, y4: f.a + f.b * 4 };
  },
  '8.2-S3-a': ({ fixed, unit }) => {
    const f = ols([[1, fixed + unit - 1], [2, fixed + 2 * unit + 1], [3, fixed + 3 * unit - 1], [4, fixed + 4 * unit + 1]]);
    return { b: f.b, a: f.a };
  },
  '8.2-S3-b': () => ({ zero: 0 }),
  '8.2-S3-c': () => ({ sxx: 0 }),
  '8.2-F-a': ({ multX10 = 25 }) => ({ b: multX10 / 10 }),
  '8.2-F-b': ({ mx, my, b }) => ({ a: my - b * mx }),
  '8.2-F-c': ({ e2 }) => ({ sse: 1.5 * e2 * e2 })
};

export const ORACLE_83 = {
  '8.3-S1-a': ({ sst, sse, n }) => ({ ssr: sst - sse, r2: 1 - sse / sst, s2: sse / (n - 2) }),
  '8.3-S1-b': ({ r2 }) => ({ sseFrac: 1 - r2 }),
  '8.3-S1-c': ({ spreadHigh }) => ({ ratio: spreadHigh }),
  '8.3-S2-a': ({ sstNew, sseNew }) => ({ r2: 1 - sseNew / sstNew }),
  '8.3-S2-b': ({ sse, sst, n }) => ({ r2: 1 - sse / sst, s2: sse / (n - 2) }),
  '8.3-S2-c': ({ sseWith, n }) => ({ s2: sseWith / (n - 2) }),
  '8.3-S3-a': () => ({ mult: 20 }),
  '8.3-S3-b': ({ sstTest, sseTest }) => ({ r2test: 1 - sseTest / sstTest }),
  '8.3-S3-c': ({ sse, sst, n }) => ({ r2: 1 - sse / sst, s2: sse / (n - 2) }),
  '8.3-F-a': ({ sst, sse }) => ({ r2: 1 - sse / sst }),
  '8.3-F-b': ({ sse, n }) => ({ s2: sse / (n - 2) }),
  '8.3-F-c': ({ n = 10 }) => ({ df: n - 2 })
};

export const ORACLE_84 = {
  '8.4-S1-a': ({ a, b, x0 }) => ({ ln: a + b * x0, y: Math.exp(a + b * x0) }),
  '8.4-S1-b': ({ yPos = 3.3 }) => ({ lny: Math.log(yPos) }),
  '8.4-S1-c': ({ y0, ratio }) => ({ slope: Math.log(ratio), y3: y0 * ratio ** 3 }),
  '8.4-S2-a': ({ b }) => ({ slope: b }),
  '8.4-S2-b': ({ muLog }) => ({ med: Math.exp(muLog) }),
  '8.4-S2-c': ({ xNext }) => ({ y: Math.exp(0.693 * xNext) }),
  '8.4-S3-a': ({ a, b, x0 }) => ({ ln: a + b * x0, y: Math.exp(a + b * x0) }),
  '8.4-S3-b': () => ({ ln1: 0 }),
  '8.4-S3-c': ({ expP }) => ({ pow: 2 ** expP }),
  '8.4-F-a': ({ lnVal }) => ({ y: Math.exp(lnVal) }),
  '8.4-F-b': ({ nTot = 10, nBad = 2 }) => ({ validN: nTot - nBad }),
  '8.4-F-c': ({ a, b, x0 }) => ({ ln: a + b * x0 })
};

export const ORACLE_85 = {
  '8.5-S1-a': ({ b, s, sxx, n }) => {
    const se = s / Math.sqrt(sxx);
    return { df: n - 2, se, t: b / se };
  },
  '8.5-S1-b': ({ sxx, n }) => ({ half: studentTQuantile(0.975, n - 2) * (Math.sqrt(0.4) / Math.sqrt(sxx)) }),
  '8.5-S1-c': ({ s, sxx, n }) => ({ hw99: studentTQuantile(0.995, n - 2) * (s / Math.sqrt(sxx)) }),
  '8.5-S2-a': ({ s, sxxHigh, b }) => {
    const sehigh = s / Math.sqrt(sxxHigh);
    return { sehigh, thigh: b / sehigh };
  },
  '8.5-S2-b': ({ b, se }) => ({ t: b / se }),
  '8.5-S2-c': ({ sse, n, sxx, b }) => {
    const s = Math.sqrt(sse / (n - 2)); const se = s / Math.sqrt(sxx);
    return { s, se, t: b / se };
  },
  '8.5-S3-a': ({ b, s, sxx, n }) => ({ df: n - 2, t: b / (s / Math.sqrt(sxx)) }),
  '8.5-S3-b': ({ b, se, n }) => ({ lo: b - studentTQuantile(0.975, n - 2) * se }),
  '8.5-S3-c': () => ({ se: 0 }),
  '8.5-F-a': ({ n }) => ({ df: n - 2 }),
  '8.5-F-b': ({ s, sxx }) => ({ se: s / Math.sqrt(sxx) }),
  '8.5-F-c': ({ b, se }) => ({ t: b / se })
};

export const ORACLES_CH7_8 = {
  ...ORACLE_71, ...ORACLE_72, ...ORACLE_73, ...ORACLE_74, ...ORACLE_75,
  ...ORACLE_81, ...ORACLE_82, ...ORACLE_83, ...ORACLE_84, ...ORACLE_85
};
