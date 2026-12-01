/**
 * StatLens Distribution Math & Interactive SVG Renderer (js/modules/distribution.js)
 * Tính toán chính xác PDF, PMF, CDF, quantile cho 5 phân phối xác suất.
 */

/* ---------- Special Math Helpers ---------- */
export function logGamma(z) {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  z -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) {
    x += p[i] / (z + i);
  }
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

export function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

/* ---------- 1. Normal Distribution N(mu, sigma^2) ---------- */
export function normalPDF(x, mu = 0, sigma = 1) {
  if (sigma <= 0) return 0;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCDF(x, mu = 0, sigma = 1) {
  if (sigma <= 0) return x >= mu ? 1 : 0;
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

export function normalQuantile(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  // Acklam's inverse normal approximation
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let q, r;
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
           ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= pHigh) {
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
           (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
          ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/* ---------- 2. Binomial Distribution B(n, p) ---------- */
export function binomialPMF(k, n, p) {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  const logComb = logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
  return Math.exp(logComb + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function binomialCDF(k, n, p) {
  let sum = 0;
  for (let i = 0; i <= Math.floor(k); i++) {
    sum += binomialPMF(i, n, p);
  }
  return Math.min(1, sum);
}

/* ---------- 3. Poisson Distribution P(lambda) ---------- */
export function poissonPMF(k, lambda) {
  if (k < 0 || !Number.isInteger(k) || lambda <= 0) return 0;
  return Math.exp(-lambda + k * Math.log(lambda) - logGamma(k + 1));
}

export function poissonCDF(k, lambda) {
  let sum = 0;
  for (let i = 0; i <= Math.floor(k); i++) {
    sum += poissonPMF(i, lambda);
  }
  return Math.min(1, sum);
}

/* ---------- 4. Student's t-Distribution ---------- */
export function studentTPDF(x, df) {
  if (df <= 0) return 0;
  const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
  return c * Math.pow(1 + (x * x) / df, -(df + 1) / 2);
}

// Numerical Simpson integration from 0 to |x| for Student's t CDF
export function studentTCDF(x, df) {
  if (x === 0) return 0.5;
  const absX = Math.abs(x);
  const steps = 400;
  const h = absX / steps;
  let sum = studentTPDF(0, df) + studentTPDF(absX, df);
  for (let i = 1; i < steps; i++) {
    const t = i * h;
    sum += (i % 2 === 0 ? 2 : 4) * studentTPDF(t, df);
  }
  const integral = (h / 3) * sum;
  return x > 0 ? Math.min(1, 0.5 + integral) : Math.max(0, 0.5 - integral);
}

export function studentTQuantile(p, df) {
  if (p <= 0.5) return -studentTQuantile(1 - p, df);
  let low = 0;
  let high = 20;
  while (studentTCDF(high, df) < p && high < 500) high *= 2;
  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    if (studentTCDF(mid, df) < p) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/* ---------- 5. Chi-Square Distribution ---------- */
export function chiSquarePDF(x, df) {
  if (x <= 0 || df <= 0) return 0;
  const k = df / 2;
  return Math.exp((k - 1) * Math.log(x) - x / 2 - k * Math.log(2) - logGamma(k));
}

export function chiSquareCDF(x, df) {
  if (x <= 0) return 0;
  const steps = 400;
  const h = x / steps;
  let sum = chiSquarePDF(1e-6, df) + chiSquarePDF(x, df);
  for (let i = 1; i < steps; i++) {
    sum += (i % 2 === 0 ? 2 : 4) * chiSquarePDF(i * h, df);
  }
  return Math.min(1, (h / 3) * sum);
}

/* ---------- Interactive SVG Chart Renderer ---------- */
export function renderDistributionSVG(container, config) {
  if (!container) return;
  const {
    type = 'normal',
    params = { mu: 0, sigma: 1 },
    compare = null,
    shadeRange = null
  } = config;

  const W = 720;
  const H = 320;
  const pad = { top: 24, right: 24, bottom: 42, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const isDiscrete = type === 'binomial' || type === 'poisson';

  if (isDiscrete) {
    const nMax = type === 'binomial' ? params.n : Math.max(15, Math.ceil(params.lambda + 4 * Math.sqrt(params.lambda)));
    const bars = [];
    let maxY = 0;
    for (let k = 0; k <= nMax; k++) {
      const y = type === 'binomial' ? binomialPMF(k, params.n, params.p) : poissonPMF(k, params.lambda);
      if (y > maxY) maxY = y;
      bars.push({ k, y });
    }
    maxY = Math.max(maxY * 1.15, 0.05);
    const barW = Math.max(6, Math.min(34, plotW / (nMax + 1) - 4));
    const stepX = plotW / (nMax + 1);

    let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Biểu đồ phân phối rời rạc">`;
    // Grid lines
    for (let i = 0; i <= 4; i++) {
      const gy = pad.top + (plotH * i) / 4;
      const val = (maxY * (4 - i)) / 4;
      svg += `<line x1="${pad.left}" y1="${gy}" x2="${W - pad.right}" y2="${gy}" stroke="#E4E8EF" stroke-dasharray="3 3"/>`;
      svg += `<text x="${pad.left - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5B6478" font-family="JetBrains Mono">${val.toFixed(2)}</text>`;
    }

    bars.forEach((b) => {
      const cx = pad.left + stepX * (b.k + 0.5);
      const bh = (b.y / maxY) * plotH;
      const by = pad.top + plotH - bh;
      const inShade = shadeRange && b.k >= shadeRange[0] && b.k <= shadeRange[1];
      const fill = inShade ? '#0E9384' : '#1D4ED8';
      svg += `<rect x="${cx - barW / 2}" y="${by}" width="${barW}" height="${bh}" rx="3" fill="${fill}" fill-opacity="0.85">
        <title>k = ${b.k}, P(X=${b.k}) = ${b.y.toFixed(4)}</title>
      </rect>`;
      if (nMax <= 22 || b.k % Math.ceil(nMax / 15) === 0) {
        svg += `<text x="${cx}" y="${H - 16}" text-anchor="middle" font-size="11" fill="#5B6478" font-family="JetBrains Mono">${b.k}</text>`;
      }
    });

    // Mean line
    const meanVal = type === 'binomial' ? params.n * params.p : params.lambda;
    const meanX = pad.left + stepX * (meanVal + 0.5);
    svg += `<line x1="${meanX}" y1="${pad.top}" x2="${meanX}" y2="${pad.top + plotH}" stroke="#7A5AF8" stroke-width="2" stroke-dasharray="5 4"/>`;
    svg += `<text x="${meanX}" y="${pad.top + 14}" text-anchor="middle" font-size="11" font-weight="700" fill="#7A5AF8">μ=${meanVal.toFixed(2)}</text>`;
    svg += `<line x1="${pad.left}" y1="${pad.top + plotH}" x2="${W - pad.right}" y2="${pad.top + plotH}" stroke="#94A3B8"/>`;
    svg += `</svg>`;
    container.innerHTML = svg;
    return;
  }

  // Continuous Distributions
  let xMin = -4, xMax = 4;
  if (type === 'normal') {
    xMin = params.mu - 4 * params.sigma;
    xMax = params.mu + 4 * params.sigma;
  } else if (type === 't') {
    xMin = -5;
    xMax = 5;
  } else if (type === 'chisquare') {
    xMin = 0.01;
    xMax = Math.max(15, params.df + 4 * Math.sqrt(2 * params.df));
  }

  const evalPDF = (x, distType, p) => {
    if (distType === 'normal') return normalPDF(x, p.mu, p.sigma);
    if (distType === 't') return studentTPDF(x, p.df);
    if (distType === 'chisquare') return chiSquarePDF(x, p.df);
    return 0;
  };

  const samples = 200;
  const pts = [];
  let maxY = 0;
  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples;
    const y = evalPDF(x, type, params);
    if (y > maxY) maxY = y;
    pts.push({ x, y });
  }

  let comparePts = [];
  if (compare) {
    for (let i = 0; i <= samples; i++) {
      const x = xMin + ((xMax - xMin) * i) / samples;
      const y = evalPDF(x, compare.type, compare.params);
      if (y > maxY) maxY = y;
      comparePts.push({ x, y });
    }
  }

  maxY = Math.max(maxY * 1.15, 0.05);
  const toSvgX = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y) => pad.top + plotH - (y / maxY) * plotH;

  let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Biểu đồ phân phối liên tục">`;

  // Horizontal grid
  for (let i = 0; i <= 4; i++) {
    const gy = pad.top + (plotH * i) / 4;
    const val = (maxY * (4 - i)) / 4;
    svg += `<line x1="${pad.left}" y1="${gy}" x2="${W - pad.right}" y2="${gy}" stroke="#E4E8EF" stroke-dasharray="3 3"/>`;
    svg += `<text x="${pad.left - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5B6478" font-family="JetBrains Mono">${val.toFixed(2)}</text>`;
  }

  // Shaded probability region
  if (shadeRange && shadeRange[1] > shadeRange[0]) {
    const [a, b] = shadeRange;
    const ca = Math.max(xMin, a);
    const cb = Math.min(xMax, b);
    if (cb > ca) {
      let areaPath = `M ${toSvgX(ca)} ${toSvgY(0)} `;
      for (let i = 0; i <= 80; i++) {
        const sx = ca + ((cb - ca) * i) / 80;
        areaPath += `L ${toSvgX(sx)} ${toSvgY(evalPDF(sx, type, params))} `;
      }
      areaPath += `L ${toSvgX(cb)} ${toSvgY(0)} Z`;
      svg += `<path d="${areaPath}" fill="#1D4ED8" fill-opacity="0.22"/>`;
    }
  }

  // Main curve
  const mainPath = pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(2)} ${toSvgY(pt.y).toFixed(2)}`).join(' ');
  svg += `<path d="${mainPath}" fill="none" stroke="#1D4ED8" stroke-width="2.8"/>`;

  // Compare curve
  if (comparePts.length) {
    const cmpPath = comparePts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(2)} ${toSvgY(pt.y).toFixed(2)}`).join(' ');
    svg += `<path d="${cmpPath}" fill="none" stroke="#0E9384" stroke-width="2.4" stroke-dasharray="6 4"/>`;
  }

  // X-axis ticks
  for (let i = 0; i <= 6; i++) {
    const xv = xMin + ((xMax - xMin) * i) / 6;
    const sx = toSvgX(xv);
    svg += `<text x="${sx}" y="${H - 16}" text-anchor="middle" font-size="11" fill="#5B6478" font-family="JetBrains Mono">${xv.toFixed(1)}</text>`;
  }

  // Mean marker
  const meanVal = type === 'normal' ? params.mu : (type === 't' ? 0 : params.df);
  if (meanVal >= xMin && meanVal <= xMax) {
    const mx = toSvgX(meanVal);
    svg += `<line x1="${mx}" y1="${pad.top}" x2="${mx}" y2="${pad.top + plotH}" stroke="#7A5AF8" stroke-width="1.8" stroke-dasharray="4 4"/>`;
  }

  svg += `<line x1="${pad.left}" y1="${pad.top + plotH}" x2="${W - pad.right}" y2="${pad.top + plotH}" stroke="#94A3B8"/>`;
  svg += `</svg>`;
  container.innerHTML = svg;
}
