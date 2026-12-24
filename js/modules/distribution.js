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
  x = p.slice(1, g + 2).reduce((acc, c, k) => acc + c / (z + k + 1), x);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

export function erf(x) {
  return Math.sign(x) * (1 - normalTail(Math.abs(x) * Math.SQRT2));
}

/** P(|Z| > z) với z ≥ 0: chính là đuôi phải của χ² một bậc tự do tại z². */
const normalTail = (z) => (z > 0 ? gammaParts(0.5, (z * z) / 2)[1] : 1);

/* ---------- 1. Normal Distribution N(mu, sigma^2) ---------- */
export function normalPDF(x, mu = 0, sigma = 1) {
  if (sigma <= 0) return 0;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCDF(x, mu = 0, sigma = 1) {
  if (sigma <= 0) return x >= mu ? 1 : 0;
  const z = (x - mu) / sigma;
  const tail = normalTail(Math.abs(z)) / 2;
  return z > 0 ? 1 - tail : tail;
}

export function normalQuantile(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  // Công thức gần đúng chỉ tới 1e−9 tương đối; một bước Newton đưa về độ chính xác máy.
  const x = roughQuantile(p);
  return x - (normalCDF(x) - p) / normalPDF(x);
}

function roughQuantile(p) {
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

/** Tổng term(i) với i = 0..floor(k). */
const sumUpTo = (k, term) => Array.from({ length: Math.floor(k) + 1 }, (_, i) => term(i)).reduce((a, b) => a + b, 0);

/** Nghiệm của cdf(x) = p: nhân đôi cận trên rồi chia đôi khoảng. */
function invertCDF(cdf, p, start, limit, iterations) {
  const expand = (h) => (cdf(h) < p && h < limit ? expand(h * 2) : h);
  const [low, high] = Array.from({ length: iterations }).reduce(([lo, hi]) => {
    const mid = (lo + hi) / 2;
    return cdf(mid) < p ? [mid, hi] : [lo, mid];
  }, [0, expand(start)]);
  return (low + high) / 2;
}

/** Các mốc from, from + step, ... không vượt quá end (cộng dồn như vòng lặp cũ). */
const ticks = (from, end, step) => (from <= end ? [from, ...ticks(from + step, end, step)] : []);

export function binomialCDF(k, n, p) {
  return Math.min(1, sumUpTo(k, (i) => binomialPMF(i, n, p)));
}

/* ---------- 3. Poisson Distribution P(lambda) ---------- */
export function poissonPMF(k, lambda) {
  if (k < 0 || !Number.isInteger(k) || lambda <= 0) return 0;
  return Math.exp(-lambda + k * Math.log(lambda) - logGamma(k + 1));
}

export function poissonCDF(k, lambda) {
  return Math.min(1, sumUpTo(k, (i) => poissonPMF(i, lambda)));
}

/* ---------- 4. Student's t-Distribution ---------- */
export function studentTPDF(x, df) {
  if (df <= 0) return 0;
  const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
  return c * Math.pow(1 + (x * x) / df, -(df + 1) / 2);
}

// Đổi biến x = √ν·tan θ: miền tích phân hữu hạn nên |x| lớn vẫn đúng.
export function studentTCDF(x, df) {
  if (x === 0) return 0.5;
  const steps = 400;
  const h = Math.atan(Math.abs(x) / Math.sqrt(df)) / steps;
  const f = (i) => Math.cos(i * h) ** (df - 1);
  const sum = Array.from({ length: steps + 1 }, (_, i) => (i === 0 || i === steps ? 1 : i % 2 ? 4 : 2) * f(i)).reduce((a, b) => a + b, 0);
  const area = studentTPDF(0, df) * Math.sqrt(df) * (h / 3) * sum;
  return x > 0 ? Math.min(1, 0.5 + area) : Math.max(0, 0.5 - area);
}

// Mỗi phân vị tốn hàng chục lần tích phân; hình vẽ cả dải hỏi cùng một giá trị hàng trăm lần nên nhớ lại.
const tQuantiles = new Map();
export function studentTQuantile(p, df) {
  if (p <= 0.5) return -studentTQuantile(1 - p, df);
  const key = `${p}|${df}`;
  if (!tQuantiles.has(key)) {
    if (tQuantiles.size > 500) tQuantiles.clear();
    tQuantiles.set(key, invertCDF((x) => studentTCDF(x, df), p, 20, 500, 50));
  }
  return tQuantiles.get(key);
}

/* ---------- 5. Chi-Square Distribution ---------- */
export function chiSquarePDF(x, df) {
  if (x <= 0 || df <= 0) return 0;
  const k = df / 2;
  return Math.exp((k - 1) * Math.log(x) - x / 2 - k * Math.log(2) - logGamma(k));
}

/** [P, Q] của hàm gamma không đầy đủ chuẩn hóa: chuỗi khi t nhỏ, liên phân số khi t lớn. */
function gammaParts(a, t) {
  const front = Math.exp(-t + a * Math.log(t) - logGamma(a));
  if (t < a + 1) {
    let term = 1 / a;
    let sum = term;
    const addTerm = (n) => {
      if (n >= 500 || !(term > sum * 1e-16)) return;
      term *= t / (a + n);
      sum += term;
      addTerm(n + 1);
    };
    addTerm(1);
    return [front * sum, 1 - front * sum];
  }
  let b = t + 1 - a;
  let c = 1e300;
  let d = 1 / b;
  let h = d;
  const refine = (i) => {
    if (i >= 500) return;
    const an = -i * (i - a);
    b += 2;
    d = 1 / (an * d + b);
    c = b + an / c;
    h *= d * c;
    if (Math.abs(d * c - 1) >= 1e-15) refine(i + 1);
  };
  refine(1);
  return [1 - front * h, front * h];
}

export function chiSquareCDF(x, df) {
  return x <= 0 || df <= 0 ? 0 : gammaParts(df / 2, x / 2)[0];
}

export function chiSquareQuantile(p, df) {
  return invertCDF((x) => chiSquareCDF(x, df), p, df + 10 * Math.sqrt(2 * df), 1e6, 60);
}

/* ---------- P(a ≤ X ≤ b) dùng chung cho mọi trang ---------- */
export function intervalProbability(type, params, a, b) {
  if (b < a) return 0;
  const cdf = {
    normal: (x) => normalCDF(x, params.mu, params.sigma),
    t: (x) => studentTCDF(x, params.df),
    chisquare: (x) => chiSquareCDF(x, params.df),
    binomial: (k) => binomialCDF(k, params.n, params.p),
    poisson: (k) => poissonCDF(k, params.lambda)
  }[type];
  // Xử lý đầu mút vô hạn (hoặc quá xa) ở đây: CDF rời rạc cộng dồn từng k nên sẽ treo trang, χ² và t trả về NaN
  const far = { binomial: params.n, poisson: params.lambda + 40 * Math.sqrt(params.lambda) + 100 }[type] ?? Infinity;
  const at = (x) => (x >= far ? 1 : (x === -Infinity ? 0 : cdf(x)));
  if (type === 'binomial' || type === 'poisson') {
    const from = Math.max(0, Math.ceil(a));
    const to = Math.floor(b);
    return to >= from ? Math.max(0, at(to) - (from > 0 ? at(from - 1) : 0)) : 0;
  }
  return Math.max(0, at(b) - at(a));
}

/* ---------- Interactive SVG Chart Renderer ---------- */
const INK = '#0B1220';
const MUTED = '#5B6478';
const GRID = '#E4E8EF';
const PRIMARY = '#1D4ED8';
const PRIMARY_LIGHT = '#B9C8F6';
const COMPARE = '#0E9384';
const MEAN = '#7A5AF8';

function evalPDF(x, type, p) {
  if (type === 'normal') return normalPDF(x, p.mu, p.sigma);
  if (type === 't') return studentTPDF(x, p.df);
  if (type === 'chisquare') return chiSquarePDF(x, p.df);
  return 0;
}

function evalPMF(k, type, p) {
  return type === 'binomial' ? binomialPMF(k, p.n, p.p) : poissonPMF(k, p.lambda);
}

function tickStep(span, target) {
  const raw = span / target;
  const base = 10 ** Math.floor(Math.log10(raw));
  return base * [1, 2, 5, 10].find((m) => m * base >= raw);
}

const trimNumber = (v) => String(Number(v.toFixed(2))).replace('-', '−');

/**
 * Vẽ phân phối vào container.
 * domain      [xMin, xMax] cố định trục hoành để thấy đường cong thực sự dịch chuyển / bè ra
 * yMax        chiều cao trục tung tối thiểu (tự tăng nếu đỉnh cao hơn)
 * shadeRange  [a, b] hoặc shadeRanges [[a, b], ...]; shadeLabel: chữ đặt giữa vùng tô
 * markers     [{ x, label }] các đường dọc đánh dấu giá trị quan sát
 */
export function renderDistributionSVG(container, config) {
  if (!container) return;
  const {
    type = 'normal',
    params = { mu: 0, sigma: 1 },
    compare = null,
    shadeRange = null,
    shadeRanges = shadeRange ? [shadeRange] : [],
    shadeLabel = '',
    markers = [],
    domain = null,
    yMax = 0.05,
    unit = '',
    showMeanLabel = false,
    showSigmaMarks = false
  } = config;

  const box = getComputedStyle(container);
  const innerW = container.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
  const W = innerW > 0 ? Math.max(260, Math.min(900, Math.round(innerW))) : 720;
  const H = W < 480 ? 248 : 326;
  const pad = { top: 38, right: 16, bottom: 36, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const baseY = pad.top + plotH;
  const isDiscrete = type === 'binomial' || type === 'poisson';
  const uid = 'sl-' + Math.random().toString(36).slice(2, 8);
  const unitSuffix = unit ? ` ${unit}` : '';

  const text = (x, y, value, { anchor = 'middle', fill = MUTED, weight = 500, size = 11.5 } = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="JetBrains Mono, monospace" paint-order="stroke" stroke="#fff" stroke-width="3">${value}</text>`;
  const vline = (x, color, dash = '', width = 1.6) =>
    `<line x1="${x.toFixed(1)}" y1="${pad.top}" x2="${x.toFixed(1)}" y2="${baseY}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
  const pillBadge = (cx, cy, label, bg = PRIMARY, fg = '#FFFFFF') => {
    const bw = Math.max(46, label.length * 7.4 + 16);
    const clampedX = Math.max(pad.left + bw / 2 + 2, Math.min(W - pad.right - bw / 2 - 2, cx));
    return `<g><rect x="${(clampedX - bw / 2).toFixed(1)}" y="${(cy - 12).toFixed(1)}" width="${bw.toFixed(1)}" height="22" rx="11" fill="${bg}" fill-opacity="0.94"/><text x="${clampedX.toFixed(1)}" y="${(cy + 3).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${fg}" font-family="JetBrains Mono, monospace">${label}</text></g>`;
  };
  const gridLines = (top) => {
    const step = tickStep(top, 4);
    let out = '';
    ticks(0, top + 1e-9, step).forEach((v) => {
      const gy = baseY - (v / top) * plotH;
      out += `<line x1="${pad.left}" y1="${gy.toFixed(1)}" x2="${W - pad.right}" y2="${gy.toFixed(1)}" stroke="${v === 0 ? '#94A3B8' : GRID}"/>`;
      out += text(pad.left - 7, gy + 4, Number(v.toPrecision(2)), { anchor: 'end' });
    });
    return out;
  };

  const defs = `
    <defs>
      <linearGradient id="${uid}-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${PRIMARY}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${PRIMARY}" stop-opacity="0.08"/>
      </linearGradient>
      <linearGradient id="${uid}-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="${PRIMARY}"/>
      </linearGradient>
    </defs>`;

  let svg = defs;
  let readout;

  if (isDiscrete) {
    const spread = (p) => (type === 'binomial' ? p.n : Math.max(15, Math.ceil(p.lambda + 4 * Math.sqrt(p.lambda))));
    const kMax = Math.max(spread(params), compare ? spread(compare.params) : 0);
    const ks = Array.from({ length: kMax + 1 }, (_, k) => k);
    const ys = ks.map((k) => evalPMF(k, type, params));
    const cmpYs = compare ? ks.map((k) => evalPMF(k, compare.type, compare.params)) : [];
    const top = Math.max(yMax, Math.max(...ys, ...cmpYs) * 1.15);
    const stepX = plotW / ks.length;
    const barW = Math.max(2, Math.min(34, stepX - 2));
    const toX = (k) => pad.left + stepX * (k + 0.5);
    const toY = (y) => baseY - (y / top) * plotH;
    const labelEvery = Math.max(1, Math.ceil(ks.length / (plotW / 32)));
    const isShaded = (k) => !shadeRanges.length || shadeRanges.some(([a, b]) => k >= a && k <= b);

    svg += gridLines(top);
    ks.forEach((k) => {
      const active = isShaded(k);
      const bh = Math.max(0, baseY - toY(ys[k]));
      svg += `<rect x="${(toX(k) - barW / 2).toFixed(1)}" y="${toY(ys[k]).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(4, barW / 3)}" fill="${active ? `url(#${uid}-bar)` : '#D8E2F8'}" opacity="${active ? '1' : '0.72'}"/>`;
      if (k % labelEvery === 0) svg += text(toX(k), H - 12, k);
    });
    if (compare) {
      svg += `<polyline points="${ks.map((k) => `${toX(k).toFixed(1)},${toY(cmpYs[k]).toFixed(1)}`).join(' ')}" fill="none" stroke="${COMPARE}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
      svg += ks.map((k) => `<circle cx="${toX(k).toFixed(1)}" cy="${toY(cmpYs[k]).toFixed(1)}" r="3.5" fill="${COMPARE}" stroke="#fff"/>`).join('');
    }
    const mean = type === 'binomial' ? params.n * params.p : params.lambda;
    svg += vline(toX(mean), MEAN, '4 4', 1.8) + text(toX(mean), pad.top - 10, `E(X) = ${trimNumber(mean)}`, { fill: MEAN, weight: 700 });

    if (shadeLabel && shadeRanges.length) {
      const [a, b] = shadeRanges[0];
      const loK = Math.max(0, Math.ceil(Number.isFinite(a) ? a : 0));
      const hiK = Math.min(kMax, Math.floor(Number.isFinite(b) ? b : kMax));
      if (hiK >= loK) {
        const midX = (toX(loK) + toX(hiK)) / 2;
        svg += pillBadge(midX, baseY - 22, shadeLabel);
      }
    }

    readout = (px) => {
      const k = Math.max(0, Math.min(kMax, Math.floor((px - pad.left) / stepX)));
      return { x: toX(k), label: `k = ${k}${unitSuffix} · P(X=${k}) = ${ys[k].toFixed(4)} (${(ys[k] * 100).toFixed(1)}%)` };
    };
  } else {
    const markerXs = markers.map((m) => m.x);
    let [xMin, xMax] = domain || {
      normal: [params.mu - 4 * params.sigma, params.mu + 4 * params.sigma],
      t: [-5, 5],
      chisquare: [0.01, Math.max(15, params.df + 4 * Math.sqrt(2 * params.df))]
    }[type];
    if (markerXs.length) {
      xMin = Math.min(xMin, Math.min(...markerXs) * 1.12);
      xMax = Math.max(xMax, Math.max(...markerXs) * 1.12);
    }
    const SAMPLES = 240;
    const xs = Array.from({ length: SAMPLES + 1 }, (_, i) => xMin + ((xMax - xMin) * i) / SAMPLES);
    const ys = xs.map((x) => evalPDF(x, type, params));
    const cmpYs = compare ? xs.map((x) => evalPDF(x, compare.type, compare.params)) : [];
    const top = Math.max(yMax, Math.max(...ys, ...cmpYs) * 1.14);
    const toX = (x) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const toY = (y) => baseY - (y / top) * plotH;
    const path = (list) => list.map((y, i) => `${i ? 'L' : 'M'}${toX(xs[i]).toFixed(1)} ${toY(y).toFixed(1)}`).join('');

    svg += gridLines(top);
    const step = tickStep(xMax - xMin, Math.max(4, Math.floor(plotW / 64)));
    ticks(Math.ceil(xMin / step) * step, xMax + 1e-9, step).forEach((v) => {
      svg += text(toX(v), H - 12, trimNumber(v));
    });

    shadeRanges.forEach(([a, b]) => {
      const from = Math.max(xMin, a);
      const to = Math.min(xMax, b);
      if (to <= from) return;
      let area = `M${toX(from).toFixed(1)} ${baseY}`;
      Array.from({ length: 101 }, (_, i) => i).forEach((i) => {
        const x = from + ((to - from) * i) / 100;
        area += `L${toX(x).toFixed(1)} ${toY(evalPDF(x, type, params)).toFixed(1)}`;
      });
      svg += `<path d="${area}L${toX(to).toFixed(1)} ${baseY}Z" fill="url(#${uid}-shade)"/>`;
    });

    if (showSigmaMarks && type === 'normal') {
      const sLeft = params.mu - params.sigma;
      const sRight = params.mu + params.sigma;
      const yInflect = toY(evalPDF(sRight, 'normal', params));
      if (sLeft > xMin && sRight < xMax) {
        svg += `<line x1="${toX(sLeft).toFixed(1)}" y1="${yInflect.toFixed(1)}" x2="${toX(sRight).toFixed(1)}" y2="${yInflect.toFixed(1)}" stroke="${MEAN}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.75"/>`;
        svg += `<circle cx="${toX(sLeft).toFixed(1)}" cy="${yInflect.toFixed(1)}" r="3.2" fill="${MEAN}"/>`;
        svg += `<circle cx="${toX(sRight).toFixed(1)}" cy="${yInflect.toFixed(1)}" r="3.2" fill="${MEAN}"/>`;
        if (toX(sRight) - toX(sLeft) >= 54) {
          svg += text((toX(sLeft) + toX(sRight)) / 2, yInflect - 6, '← 2σ →', { fill: MEAN, weight: 700, size: 10.5 });
        }
      }
    }

    if (compare) svg += `<path d="${path(cmpYs)}" fill="none" stroke="${COMPARE}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
    svg += `<path d="${path(ys)}" fill="none" stroke="${PRIMARY}" stroke-width="2.8" stroke-linejoin="round"/>`;

    const center = { normal: params.mu, t: 0, chisquare: params.df }[type];
    if (center >= xMin && center <= xMax) {
      svg += vline(toX(center), MEAN, '4 4', 1.8);
      if (showMeanLabel) {
        const cLabel = type === 'normal' ? `μ = ${trimNumber(params.mu)}` : (type === 'chisquare' ? `E(X) = ${params.df}` : '0');
        svg += text(toX(center), pad.top - 10, cLabel, { fill: MEAN, weight: 700 });
      }
    }

    shadeRanges.forEach(([a, b]) => {
      [[a, 'end', -5], [b, 'start', 5]].forEach(([x, anchor, dx]) => {
        if (x <= xMin || x >= xMax) return;
        svg += vline(toX(x), PRIMARY, '', 1.8);
        svg += text(toX(x) + dx, pad.top - 8, trimNumber(x), { anchor, fill: INK, weight: 700 });
      });
    });
    if (shadeLabel && shadeRanges.length) {
      const [a, b] = shadeRanges[0];
      const mid = toX((Math.max(xMin, a) + Math.min(xMax, b)) / 2);
      if (b > xMin && a < xMax) svg += pillBadge(mid, baseY - 22, shadeLabel);
    }
    markers.forEach((m) => {
      svg += `<line x1="${toX(m.x).toFixed(1)}" y1="${pad.top}" x2="${toX(m.x).toFixed(1)}" y2="${baseY}" stroke="#D92D20" stroke-width="2.4"/>`;
      svg += text(toX(m.x), pad.top - 20, m.label, { fill: INK, weight: 700, anchor: toX(m.x) > W - 70 ? 'end' : (toX(m.x) < pad.left + 50 ? 'start' : 'middle') });
    });

    readout = (px) => {
      const x = Math.max(xMin, Math.min(xMax, xMin + ((px - pad.left) / plotW) * (xMax - xMin)));
      return { x: toX(x), label: `x = ${trimNumber(x)}${unitSuffix} · f(x) = ${evalPDF(x, type, params).toFixed(4)}` };
    };
  }

  container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="${isDiscrete ? 'Biểu đồ cột phân phối rời rạc' : 'Đường cong mật độ xác suất'}">${svg}<g data-hover visibility="hidden"><line y1="${pad.top}" y2="${baseY}" stroke="${INK}" stroke-opacity="0.35"/><rect y="${pad.top + 4}" height="22" rx="5" fill="${INK}"/><text y="${pad.top + 19}" text-anchor="middle" font-size="11.5" fill="#fff" font-family="JetBrains Mono, monospace"></text></g></svg>`;

  const svgEl = container.firstElementChild;
  const hover = svgEl.querySelector('[data-hover]');
  svgEl.addEventListener('pointermove', (e) => {
    const rect = svgEl.getBoundingClientRect();
    const { x, label } = readout(((e.clientX - rect.left) / rect.width) * W);
    const [line, tip, tipText] = hover.children;
    const tipW = label.length * 7.1 + 18;
    const cx = Math.max(tipW / 2, Math.min(W - tipW / 2, x));
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    tip.setAttribute('x', cx - tipW / 2);
    tip.setAttribute('width', tipW);
    tipText.setAttribute('x', cx);
    tipText.textContent = label;
    hover.setAttribute('visibility', 'visible');
  });
  svgEl.addEventListener('pointerleave', () => hover.setAttribute('visibility', 'hidden'));
}
