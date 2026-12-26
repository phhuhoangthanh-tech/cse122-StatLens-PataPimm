/** Kỳ vọng toán học độc lập cho toàn bộ 96 mẫu (8 bài × 12) chương 3 và 4. */

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n, k) => (k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k))));

/** Tích phân Simpson số học độc lập cho mật độ chuẩn N(0, 1) từ -8 đến z (chính xác < 1e-10). */
export function indepNormalCDF(z) {
  const lo = -8;
  if (z <= lo) return 0;
  if (z >= 8) return 1;
  const steps = 1000;
  const h = (z - lo) / steps;
  const pdf = (t) => Math.exp(-0.5 * t * t) / Math.sqrt(2 * Math.PI);
  let acc = pdf(lo) + pdf(z);
  for (let i = 1; i < steps; i++) acc += (i % 2 === 0 ? 2 : 4) * pdf(lo + i * h);
  return (acc * h) / 3;
}

/** Liệt kê trực tiếp mọi tập con cỡ n từ N phần tử (0..K-1 là lỗi) để đếm siêu bội không dùng công thức. */
export function enumHypergeom(N, K, n, k) {
  let total = 0; let hits = 0;
  const dfs = (start, chosen, defects) => {
    if (chosen === n) { total += 1; if (defects === k) hits += 1; return; }
    for (let i = start; i <= N - (n - chosen); i++) dfs(i + 1, chosen + 1, defects + (i < K ? 1 : 0));
  };
  dfs(0, 0, 0);
  return hits / total;
}

/** Liệt kê trực tiếp 2^n chuỗi nhị phân để tính P(X = k) cho B(n, p). */
export function enumBinomial(n, p, k) {
  let acc = 0;
  for (let mask = 0; mask < (1 << n); mask++) {
    let ones = 0;
    for (let b = 0; b < n; b++) if ((mask >> b) & 1) ones++;
    if (ones === k) acc += (p ** ones) * ((1 - p) ** (n - ones));
  }
  return acc;
}

/** Kỳ vọng & phương sai độc lập trực tiếp từ bảng (xs, ps). */
export function moments(xs, ps) {
  const mean = sum(xs.map((x, i) => x * ps[i]));
  const variance = sum(xs.map((x, i) => ((x - mean) ** 2) * ps[i]));
  return { mean, variance, sd: Math.sqrt(variance) };
}

export const ORACLE_31 = {
  '3.1-S1-a': ({ a, b, p }) => ({ exp: moments([a, b], [p / 100, (100 - p) / 100]).mean }),
  '3.1-S1-b': ({ p1, p2 }) => { const p3 = 100 - p1 - p2; return { p3: p3 / 100, exp: moments([20, 35, 60], [p1 / 100, p2 / 100, p3 / 100]).mean }; },
  '3.1-S1-c': ({ r1, r2, p1, p2 }) => ({ exp: moments([0, r1, r2], [(100 - p1 - p2) / 100, p1 / 100, p2 / 100]).mean }),
  '3.1-S2-a': ({ cost, p, fee }) => { const e = cost * p / 100; return { eloss: e, profit: fee - e }; },
  '3.1-S2-b': ({ p }) => ({ eA: moments([200, 80], [p / 100, (100 - p) / 100]).mean, eB: moments([260, -40], [p / 100, (100 - p) / 100]).mean }),
  '3.1-S2-c': ({ fee, p }) => ({ prize: fee * 100 / p }),
  '3.1-S3-a': ({ base, crash, p }) => ({ exp: moments([base, crash], [(100 - p) / 100, p / 100]).mean }),
  '3.1-S3-b': ({ p }) => ({ eB: moments([25, 75], [(100 - p) / 100, p / 100]).mean }),
  '3.1-S3-c': ({ p5, p7, p9 }) => ({ exp: moments([5, 7, 9], [p5 / 100, p7 / 100, p9 / 100]).mean }),
  '3.1-F-a': ({ a, b, p }) => ({ bal: moments([a, b], [p / 100, (100 - p) / 100]).mean }),
  '3.1-F-b': ({ p1, p2 }) => ({ rest: (100 - p1 - p2) / 100 }),
  '3.1-F-c': ({ hi }) => ({ exp: (1 + hi) / 2 })
};

export const ORACLE_32 = {
  '3.2-S1-a': ({ d2, m }) => { const b = moments([m - d2, m, m + d2], [1 / 3, 1 / 3, 1 / 3]); return { varB: b.variance, sdB: b.sd }; },
  '3.2-S1-b': ({ m, d }) => { const r = moments([m - d, m + d], [0.5, 0.5]); return { var: r.variance, sd: r.sd }; },
  '3.2-S1-c': ({ p }) => { const r = moments([0, 1], [1 - p / 100, p / 100]); return { var: r.variance, sd: r.sd }; },
  '3.2-S2-a': ({ p0, p1, p2 }) => { const r = moments([0, 1, 2], [p0 / 100, p1 / 100, p2 / 100]); return { e2: (p1 + 4 * p2) / 100, var: r.variance }; },
  '3.2-S2-b': ({ varv }) => ({ sd: Math.sqrt(varv) }),
  '3.2-S2-c': ({ p, d }) => { const r = moments([-d, 0, d], [p / 100, (100 - 2 * p) / 100, p / 100]); return { var: r.variance, sd: r.sd }; },
  '3.2-S3-a': ({ sdB }) => ({ sdB }),
  '3.2-S3-b': ({ e }) => ({ minE2: e * e }),
  '3.2-S3-c': ({ x }) => ({ var: moments([0, x], [0.5, 0.5]).variance }),
  '3.2-F-a': ({ d }) => ({ sq: d * d }),
  '3.2-F-b': ({ sd }) => ({ sd }),
  '3.2-F-c': () => ({ v1: 0 })
};

export const ORACLE_33 = {
  '3.3-S1-a': ({ a, b, mu, varx }) => ({ ey: a * mu + b, vy: a * a * varx, sdy: Math.abs(a) * Math.sqrt(varx) }),
  '3.3-S1-b': ({ mu, sd, b }) => ({ ey: mu + b, vy: sd * sd }),
  '3.3-S1-c': ({ a, sd }) => ({ vy: a * a * sd * sd, sdy: Math.abs(a) * sd }),
  '3.3-S2-a': ({ vx, vy, cov }) => ({ sum: vx + vy + 2 * cov }),
  '3.3-S2-b': ({ vx, vy, cov }) => ({ vd: vx + vy - 2 * cov }),
  '3.3-S2-c': ({ v1, v2 }) => ({ vt: v1 + v2, vz: 4 * (v1 + v2) }),
  '3.3-S3-a': ({ vx, vy, cov }) => ({ vp: 0.25 * (vx + vy + 2 * cov) }),
  '3.3-S3-b': ({ v, n }) => ({ vm: v / n }),
  '3.3-S3-c': () => ({ ez: 0, vz: 1 }),
  '3.3-F-a': ({ a, v }) => ({ vy: a * a * v }),
  '3.3-F-b': ({ v }) => ({ vy: v }),
  '3.3-F-c': ({ sd }) => ({ sd })
};

export const ORACLE_34 = {
  '3.4-S1-a': ({ cov, sx, sy }) => ({ r: cov / (sx * sy) }),
  '3.4-S1-b': () => ({ cov: 0 }),
  '3.4-S1-c': ({ r }) => ({ r2: (r / 100) ** 2 }),
  '3.4-S2-a': ({ d, k }) => ({ cov: (d * k + 0 + d * k) / 3, r: 1 }),
  '3.4-S2-b': () => ({ r0: 1 }),
  '3.4-S2-c': ({ sx, sy }) => ({ maxcov: sx * sy }),
  '3.4-S3-a': () => ({ sdx: 0 }),
  '3.4-S3-b': ({ r, sx, sy }) => { const cov = (r / 10) * sx * sy; return { cov, vsum: sx * sx + sy * sy + 2 * cov }; },
  '3.4-S3-c': ({ r }) => ({ r2: (r / 100) ** 2 }),
  '3.4-F-a': ({ cov }) => ({ r: cov / 20 }),
  '3.4-F-b': () => ({ r: 0 }),
  '3.4-F-c': ({ r }) => ({ r2: (r / 100) ** 2 })
};

export const ORACLE_41 = {
  '4.1-S1-a': ({ n, p, k }) => ({ comb: comb(n, k), prob: enumBinomial(n, p / 100, k) }),
  '4.1-S1-b': ({ n, p }) => { const p0 = enumBinomial(n, p / 100, 0); return { p0, ge1: 1 - p0 }; },
  '4.1-S1-c': ({ n, p }) => ({ mean: n * p / 100, var: n * (p / 100) * (1 - p / 100) }),
  '4.1-S2-a': ({ k }) => ({ prob: enumBinomial(2, 0.4, k) }),
  '4.1-S2-b': ({ n, p }) => { const p0 = enumBinomial(n, p / 100, 0); const p1 = enumBinomial(n, p / 100, 1); return { p1, le1: p0 + p1 }; },
  '4.1-S2-c': ({ n, p }) => ({ pind: (p / 100) ** n }),
  '4.1-S3-a': ({ p }) => ({ n: Math.ceil(Math.log(0.01) / Math.log(p / 100)) }),
  '4.1-S3-b': ({ p }) => ({ p2: (1 - p / 100) * (p / 100) }),
  '4.1-S3-c': ({ n }) => ({ maxv: n * 0.25 }),
  '4.1-F-a': ({ n, k }) => ({ c: comb(n, k) }),
  '4.1-F-b': ({ p0 }) => ({ ge1: (100 - p0) / 100 }),
  '4.1-F-c': ({ n }) => ({ p2: 3 / (n - 1) })
};

export const ORACLE_42 = {
  '4.2-S1-a': ({ N, K, n }) => ({ den: comb(N, n), prob: enumHypergeom(N, K, n, 2) }),
  '4.2-S1-b': ({ N, K, n }) => ({ lo: Math.max(0, n - (N - K)), hi: Math.min(n, K) }),
  '4.2-S1-c': ({ N, K, n }) => ({ hi: K, p1: enumHypergeom(N, K, n, 1) }),
  '4.2-S2-a': ({ N, K, n }) => { const p0 = enumHypergeom(N, K, n, 0); return { p0, ge1: 1 - p0 }; },
  '4.2-S2-b': ({ N, K, n }) => { const p = K / N; return { mean: n * p, var: n * p * (1 - p) * (N - n) / (N - 1) }; },
  '4.2-S2-c': ({ N, K, n }) => ({ p2: enumHypergeom(N, K, n, 2) }),
  '4.2-S3-a': ({ N1, n }) => ({ ratio: n / N1 }),
  '4.2-S3-b': ({ K, n, x }) => ({ est: K * n / x }),
  '4.2-S3-c': ({ N, K }) => ({ need: N - K + 1 }),
  '4.2-F-a': ({ N, K }) => ({ p: (K / N) * ((K - 1) / (N - 1)) }),
  '4.2-F-b': ({ K }) => ({ hi: K }),
  '4.2-F-c': ({ K, G }) => ({ ways: K * G })
};

export const ORACLE_43 = {
  '4.3-S1-a': ({ mu, sd, x }) => { const z = (x - mu) / sd; return { z, prob: 1 - indepNormalCDF(z) }; },
  '4.3-S1-b': ({ mu, sd, x }) => { const z = (x - mu) / sd; return { z, prob: indepNormalCDF(z) }; },
  '4.3-S1-c': () => ({ p0: 0 }),
  '4.3-S2-a': () => { const mid = indepNormalCDF(1) - indepNormalCDF(-1); return { mid, out: 1 - mid }; },
  '4.3-S2-b': ({ xA, muA, sdA }) => ({ zA: (xA - muA) / sdA }),
  '4.3-S2-c': ({ mu, sd }) => ({ x: mu + 1.645 * sd }),
  '4.3-S3-a': ({ mu, sd }) => ({ lo2: mu - 2 * sd }),
  '4.3-S3-b': ({ tol, sd2 }) => ({ z2: tol / sd2 }),
  '4.3-S3-c': ({ s1, s2 }) => ({ sdt: Math.sqrt(s1 * s1 + s2 * s2), z: 1 }),
  '4.3-F-a': ({ mu, sd, x }) => ({ z: (x - mu) / sd }),
  '4.3-F-b': ({ left }) => ({ r: (100 - left) / 100 }),
  '4.3-F-c': () => ({ p: 0 })
};

export const ORACLE_44 = {
  '4.4-S1-a': ({ N, K, n }) => ({ p0: comb(N - K, n) / comb(N, n) }),
  '4.4-S1-b': ({ lam }) => ({ p0: Math.exp(-lam) }),
  '4.4-S1-c': ({ lam, t }) => ({ surv: Math.exp(-lam * t) }),
  '4.4-S2-a': ({ k }) => ({ minn: k }),
  '4.4-S2-b': ({ mu, sd }) => ({ hi2: mu + 2 * sd }),
  '4.4-S2-c': ({ n, p }) => ({ p1: enumBinomial(n, p / 100, 1) }),
  '4.4-S3-a': ({ lam }) => ({ p0: Math.exp(-lam) }),
  '4.4-S3-b': ({ lam }) => ({ hour: lam * 60 }),
  '4.4-S3-c': ({ lam }) => ({ lam, p0: Math.exp(-lam) }),
  '4.4-F-a': ({ lam }) => ({ p0: Math.exp(-lam) }),
  '4.4-F-b': ({ lam }) => ({ ex: lam }),
  '4.4-F-c': ({ k }) => ({ minn: k })
};

export const ORACLES_CH3_4 = {
  ...ORACLE_31, ...ORACLE_32, ...ORACLE_33, ...ORACLE_34,
  ...ORACLE_41, ...ORACLE_42, ...ORACLE_43, ...ORACLE_44
};
