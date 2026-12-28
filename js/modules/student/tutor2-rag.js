/**
 * StatLens AI Tutor 2.0 — Curriculum 8-Chapter RAG & Inline Visuals (Modules 5 & 6)
 * - Truy xuất thực tế từ 8 chương (db.chapters), 42 micro-lessons (registry.js), flashcards & Error DNA.
 * - Không bịa trích dẫn; thông báo rõ ràng khi câu hỏi nằm ngoài giáo trình StatLens.
 * - Vẽ biểu đồ SVG trực quan ngay trong hội thoại bằng distribution.js, plots.js & lens-math.js.
 */
import { MICRO_LESSONS_BY_ID, CHAPTER_PLANS } from '../curriculum/registry.js';
import { MISCONCEPTIONS } from '../lens-content.js';
import { renderDistributionSVG } from '../distribution.js';
import { renderDotPlot } from '../plots.js';
import { computeSimpleOLS } from '../lens-math.js';

const STOP_WORDS = new Set(
  'la gi cua va cho the nao khi trong voi cac mot hai ba em minh ban toi thay co khong duoc bao nhieu giai thich tai sao vi hay ve nay do nhu vay con them bai tap giup'.split(' ')
);

export function normalizeVi(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function tokenize(text) {
  return [...new Set(normalizeVi(text).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP_WORDS.has(w)))];
}

export const TOPIC_CATALOG = [
  {
    id: 'conditional',
    label: 'Xác suất có điều kiện',
    chapterId: 1,
    lessonId: 'ch01-conditional',
    keys: ['xac suat co dieu kien', 'co dieu kien', 'p(a|b)', 'p(b|a)', 'mau so dieu kien', 'conditional'],
    visualKind: null,
    labHref: './student-dashboard.html#curriculum/1/lens/ch01-conditional/E',
    labLabel: 'Mở mô phỏng Xác suất có điều kiện (Chương 1)'
  },
  {
    id: 'bayes',
    label: 'Công thức Bayes & Xác suất đầy đủ',
    chapterId: 2,
    lessonId: 'ch02-bayes',
    keys: ['bayes', 'xac suat day du', 'hau nghiem', 'tien nghiem', 'duong tinh gia', 'base rate'],
    visualKind: null,
    labHref: './student-dashboard.html#curriculum/2/lens/ch02-bayes/E',
    labLabel: 'Mở mô phỏng Bayes 2×2 (Chương 2)'
  },
  {
    id: 'variance',
    label: 'Phương sai & Độ lệch chuẩn',
    chapterId: 3,
    lessonId: 'ch03-variance',
    keys: ['phuong sai', 'do lech chuan', 'variance', 'standard deviation', 'do phan tan', 'n-1', 'n - 1'],
    visualKind: 'variance',
    labHref: './student-stats-calculator.html',
    labLabel: 'Thử đổi số liệu trên Máy tính thống kê'
  },
  {
    id: 'expectation',
    label: 'Kỳ vọng toán E(X)',
    chapterId: 3,
    lessonId: 'ch03-expectation',
    keys: ['ky vong', 'gia tri trung binh', 'expectation', 'e(x)'],
    visualKind: null,
    labHref: './student-dashboard.html#curriculum/3/lens/ch03-expectation/E',
    labLabel: 'Mở bài Kỳ vọng E(X) (Chương 3)'
  },
  {
    id: 'binomial',
    label: 'Phân phối Nhị thức B(n, p)',
    chapterId: 4,
    lessonId: 'ch04-binomial',
    keys: ['nhi thuc', 'binomial', 'bernoulli', 'b(n,p)', 'b(n, p)', 'phep thu doc lap'],
    visualKind: 'binomial',
    labHref: './student-distribution-explorer.html',
    labLabel: 'Mở Phòng thí nghiệm Phân phối Nhị thức'
  },
  {
    id: 'poisson',
    label: 'Phân phối Poisson P(λ)',
    chapterId: 4,
    lessonId: 'ch04-select-model',
    keys: ['poisson', 'lambda', 'su kien hiem', 'dem su kien'],
    visualKind: 'poisson',
    labHref: './student-distribution-explorer.html',
    labLabel: 'Mở Phòng thí nghiệm Phân phối Poisson'
  },
  {
    id: 'normal',
    label: 'Phân phối Chuẩn N(μ, σ²)',
    chapterId: 4,
    lessonId: 'ch04-normal',
    keys: ['phan phoi chuan', 'normal', 'hinh chuong', 'z-score', 'z score', 'chuan hoa', 'gauss', '68-95-99'],
    visualKind: 'normal',
    labHref: './student-distribution-explorer.html',
    labLabel: 'Mở Phòng thí nghiệm Phân phối Chuẩn'
  },
  {
    id: 'clt',
    label: 'Định lý Giới hạn Trung tâm (CLT) & Phân phối mẫu',
    chapterId: 5,
    lessonId: 'ch05-clt',
    keys: ['gioi han trung tam', 'clt', 'phan phoi mau', 'sai so chuan', 'standard error', 'chi-square', 'chi binh phuong'],
    visualKind: 'normal',
    labHref: './student-dashboard.html#curriculum/5/lens/ch05-clt/E',
    labLabel: 'Mở mô phỏng Định lý Giới hạn Trung tâm (Chương 5)'
  },
  {
    id: 'z-vs-t',
    label: 'Phân biệt Z và Student t',
    chapterId: 6,
    lessonId: 'ch06-mean-ci',
    keys: ['student t', 'phan phoi t', 'dung z hay t', 'z hay t', 'z thay vi t', 't thay vi z', 'chua biet sigma', 'bac tu do'],
    visualKind: 'normal',
    labHref: './student-distribution-explorer.html',
    labLabel: 'So sánh đường cong Z & Student t trong Lab'
  },
  {
    id: 'confidence-interval',
    label: 'Khoảng tin cậy & Ước lượng',
    chapterId: 6,
    lessonId: 'ch06-mean-ci',
    keys: ['khoang tin cay', 'uoc luong', 'confidence interval', '95%', 'co mau', 'bien do sai so'],
    visualKind: 'normal',
    labHref: './student-stats-calculator.html',
    labLabel: 'Tính Khoảng tin cậy trên Máy tính thống kê'
  },
  {
    id: 'hypothesis-pvalue',
    label: 'Kiểm định giả thuyết & p-value',
    chapterId: 7,
    lessonId: 'ch07-hypothesis-logic',
    keys: ['kiem dinh', 'gia thuyet', 'p-value', 'p value', 'pvalue', 'bac bo h0', 'mien bac bo', 'sai lam loai', 'a/b test'],
    visualKind: 'hypothesis',
    labHref: './pages/student/student-hypothesis-test.html',
    labLabel: 'Mở Công cụ Kiểm định giả thuyết từng bước'
  },
  {
    id: 'correlation-regression',
    label: 'Tương quan & Hồi quy tuyến tính đơn',
    chapterId: 8,
    lessonId: 'ch08-ols',
    keys: ['hoi quy', 'tuong quan', 'correlation', 'regression', 'ols', 'binh phuong toi thieu', 'r2', 'r^2', 'he so goc', 'bieu do phan tan'],
    visualKind: 'regression',
    labHref: './student-dashboard.html#curriculum/8/lens/ch08-ols/E',
    labLabel: 'Mở bài Hồi quy tuyến tính đơn (Chương 8)'
  }
];

const OUT_OF_CURRICULUM_RE = /\b(markov|chain|mcmc|bayesian network|neural network|deep learning|machine learning|gradient descent|transformer|llm|blockchain|react|python|sql|tich phan boi|vi phan|ma tran nghich dao|dinh thuc|anova hai chieu|manova|chuoi thoi gian|arima|bong da|nau an|thoi tiet|chung khoan)\b/i;

export function getTopicById(id) {
  return TOPIC_CATALOG.find((t) => t.id === id) || null;
}

export function detectTopicFromText(text) {
  const q = normalizeVi(text);
  if (!q) return null;
  let best = null;
  let bestScore = 0;
  for (const t of TOPIC_CATALOG) {
    let sc = 0;
    for (const k of t.keys) {
      if (q.includes(k)) sc = Math.max(sc, k.length);
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = t;
    }
  }
  return best;
}

/**
 * Truy xuất RAG thực tế trên 8 chương + 42 bài học + flashcards của StatLens (Module 5).
 */
export function retrieveCurriculumChunks(query, { db = null, chapterId = null, topicId = null, topK = 3 } = {}) {
  const norm = normalizeVi(query);
  const tokens = tokenize(query);
  const explicitOut = OUT_OF_CURRICULUM_RE.test(norm);

  const detectedTopic = topicId ? getTopicById(topicId) : detectTopicFromText(query);
  const requestedChapterMatch = /chuong\s*([1-8])\b/.exec(norm);
  const targetChapter = chapterId || (requestedChapterMatch ? Number(requestedChapterMatch[1]) : detectedTopic?.chapterId || null);

  if (explicitOut && !detectedTopic) {
    return {
      inCurriculum: false,
      explicitOut: true,
      chapterId: null,
      topic: null,
      matches: [],
      outOfScopeNotice: 'Lưu ý phạm vi giáo trình: Nội dung bạn hỏi hiện **không nằm trong 8 chương chính thức** của giáo trình StatLens (từ Xác suất cổ điển đến Hồi quy tuyến tính đơn).'
    };
  }

  const docs = [];

  // 1. Chỉ mục 42 micro-lessons trong registry.js
  Object.values(MICRO_LESSONS_BY_ID).forEach((l) => {
    const haystack = normalizeVi([
      l.code,
      l.title,
      l.objectiveText,
      l.navigate?.definition,
      (l.navigate?.assumptions || []).join(' '),
      l.navigate?.counterexample
    ].filter(Boolean).join(' '));
    docs.push({
      kind: 'lesson',
      chapterId: Number(l.chapterId),
      id: l.id,
      code: `Chương ${l.chapterId} · Bài ${l.code}`,
      title: l.title,
      snippet: l.navigate?.definition || l.objectiveText || '',
      assumptions: (l.navigate?.assumptions || []).slice(0, 2).join(' '),
      formulas: (l.navigate?.keyFormulas || []).slice(0, 2),
      href: `./student-dashboard.html#curriculum/${l.chapterId}/lens/${l.id}/N`,
      haystack
    });
  });

  // 2. Chỉ mục 8 chương trong db.json (nếu có)
  (db?.chapters || []).forEach((ch) => {
    const haystack = normalizeVi(`${ch.code} ${ch.title} ${ch.shortTitle || ''} ${ch.theory || ''} ${ch.example || ''}`);
    docs.push({
      kind: 'chapter',
      chapterId: Number(ch.id),
      id: `ch-${ch.id}`,
      code: `${ch.code || `CH0${ch.id}`}`,
      title: ch.title,
      snippet: ch.theory || '',
      formulas: (ch.formulas || []).slice(0, 2),
      href: `./student-dashboard.html#curriculum/${ch.id}`,
      haystack
    });
  });

  // 3. Điểm xếp hạng
  const scored = docs.map((d) => {
    let score = 0;
    if (detectedTopic && d.id === detectedTopic.lessonId) score += 25;
    if (targetChapter && d.chapterId === targetChapter) score += 6;
    for (const tok of tokens) {
      if (d.haystack.includes(tok)) score += tok.length >= 4 ? 4 : 2;
    }
    return { ...d, score };
  }).filter((d) => d.score > 0);

  scored.sort((a, b) => b.score - a.score);

  // Loại trùng lesson/chapter cùng ý, ưu tiên bài cụ thể
  const matches = [];
  const seen = new Set();
  for (const m of scored) {
    const key = `${m.kind}:${m.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push({
      kind: m.kind,
      chapterId: m.chapterId,
      id: m.id,
      code: m.code,
      title: m.title,
      snippet: m.snippet,
      assumptions: m.assumptions || '',
      formulas: m.formulas || [],
      href: m.href,
      score: m.score
    });
    if (matches.length >= topK) break;
  }

  // Nếu điểm khớp quá thấp và không bắt được chủ đề nào → đánh dấu ngoài giáo trình
  const topScore = matches[0]?.score || 0;
  const inCurriculum = Boolean(detectedTopic || requestedChapterMatch || topScore >= 8);

  return {
    inCurriculum,
    chapterId: targetChapter || matches[0]?.chapterId || null,
    topic: detectedTopic,
    matches: inCurriculum ? matches : [],
    outOfScopeNotice: inCurriculum
      ? ''
      : 'Lưu ý phạm vi giáo trình: Không tìm thấy mục khớp trực tiếp trong 8 chương giáo trình StatLens. Phần trả lời dưới đây chỉ mang tính tham khảo kiến thức thống kê phổ thông.'
  };
}

/** Tóm tắt nhanh một chương từ CHAPTER_PLANS + db.chapters (dùng cho Module 5 & 8). */
export function summarizeChapterFromCurriculum(chapterId, db = null) {
  const cid = Number(chapterId);
  const plan = CHAPTER_PLANS[cid];
  const dbCh = (db?.chapters || []).find((c) => Number(c.id) === cid);
  if (!plan && !dbCh) return null;
  const lessons = (plan?.lessons || []).map((l) => `**${l.code}**: ${l.title}`);
  return {
    chapterId: cid,
    title: dbCh?.title || plan?.title || `Chương ${cid}`,
    theory: dbCh?.theory || '',
    formulas: dbCh?.formulas || [],
    lessons,
    href: `./student-dashboard.html#curriculum/${cid}`
  };
}

/**
 * Chọn cấu hình biểu đồ trực quan phù hợp với câu hỏi (Module 6).
 * Chỉ trả visualSpec khi nội dung thực sự có ích khi minh họa; trả null nếu không liên quan.
 */
export function pickVisualSpec(topicId, query = '', solvedParams = null) {
  const topic = getTopicById(topicId);
  if (!topic || !topic.visualKind) return null;

  if (topic.visualKind === 'normal') {
    const mu = Number.isFinite(solvedParams?.mu) ? solvedParams.mu : 0;
    const sigma = Number.isFinite(solvedParams?.sigma) && solvedParams.sigma > 0 ? solvedParams.sigma : 1;
    const x = Number.isFinite(solvedParams?.x) ? solvedParams.x : null;
    return {
      kind: 'normal',
      title: `Đồ thị phân phối Chuẩn N(${mu}, ${sigma}²)`,
      caption: x !== null
        ? `Vùng tô màu biểu diễn xác suất P(X ≤ ${x}) trên đường cong hình chuông đối xứng quanh μ = ${mu}.`
        : 'Đường cong hình chuông đối xứng quanh trung bình μ; ~68% dữ liệu nằm trong μ ± σ và ~95% trong μ ± 2σ.',
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: { mu, sigma, shadeTo: x !== null ? x : mu + sigma }
    };
  }

  if (topic.visualKind === 'binomial') {
    const n = Number.isInteger(solvedParams?.n) && solvedParams.n >= 1 && solvedParams.n <= 40 ? solvedParams.n : 10;
    const p = Number.isFinite(solvedParams?.p) && solvedParams.p > 0 && solvedParams.p < 1 ? solvedParams.p : 0.4;
    const k = Number.isInteger(solvedParams?.k) ? solvedParams.k : Math.round(n * p);
    return {
      kind: 'binomial',
      title: `Biểu đồ xác suất Nhị thức B(n = ${n}, p = ${p})`,
      caption: `Mỗi cột biểu diễn xác suất P(X = k) số lần thành công trong ${n} phép thử độc lập; đỉnh tập trung gần kỳ vọng E(X) = np = ${(n * p).toFixed(1)}.`,
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: { n, p, highlightK: k }
    };
  }

  if (topic.visualKind === 'poisson') {
    const lambda = Number.isFinite(solvedParams?.lambda) && solvedParams.lambda > 0 && solvedParams.lambda <= 20 ? solvedParams.lambda : 4;
    const k = Number.isInteger(solvedParams?.k) ? solvedParams.k : Math.round(lambda);
    return {
      kind: 'poisson',
      title: `Biểu đồ phân phối Poisson P(λ = ${lambda})`,
      caption: `Phân phối số sự kiện xảy ra trong một khoảng thời gian/không gian cố định với trung bình λ = ${lambda} và phương sai Var(X) = ${lambda}.`,
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: { lambda, highlightK: k }
    };
  }

  if (topic.visualKind === 'variance') {
    const vals = Array.isArray(solvedParams?.values) && solvedParams.values.length >= 2 ? solvedParams.values : null;
    return {
      kind: 'variance',
      title: vals ? 'Minh họa độ phân tán bộ dữ liệu của bạn' : 'So sánh độ phân tán: Phương sai nhỏ vs Phương sai lớn',
      caption: vals
        ? 'Các chấm nằm càng xa tam giác trung bình x̄ thì phương sai s² và độ lệch chuẩn s càng lớn.'
        : 'Cùng trung bình x̄ = 7.0 nhưng Lớp B có các điểm trải rộng xa trung bình hơn nên phương sai lớn hơn nhiều so với Lớp A.',
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: { values: vals }
    };
  }

  if (topic.visualKind === 'hypothesis') {
    const zStat = Number.isFinite(solvedParams?.stat) ? solvedParams.stat : 2.15;
    return {
      kind: 'hypothesis',
      title: 'Minh họa miền bác bỏ H₀ (kiểm định hai phía, α = 0.05)',
      caption: 'Hai đuôi ngoài mốc ±1.96 là vùng bác bỏ H₀ (tổng diện tích α = 5%). Khi thống kê kiểm định rơi vào vùng đuôi (p-value < α), ta có đủ bằng chứng bác bỏ H₀.',
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: { stat: zStat }
    };
  }

  if (topic.visualKind === 'regression') {
    return {
      kind: 'regression',
      title: 'Biểu đồ phân tán & đường hồi quy tuyến tính ŷ = a + bx',
      caption: 'Đường thẳng bình phương tối thiểu (OLS) đi qua giữa đám mây điểm sao cho tổng bình phương khoảng cách đứng (phần dư eᵢ) đạt nhỏ nhất.',
      labHref: topic.labHref,
      labLabel: topic.labLabel,
      params: {
        points: [
          { x: 1, y: 4.5 }, { x: 2, y: 5.4 }, { x: 3, y: 6.1 },
          { x: 4, y: 7.2 }, { x: 5, y: 7.9 }, { x: 6, y: 8.8 }
        ]
      }
    };
  }

  return null;
}

/**
 * Vẽ biểu đồ SVG trực tiếp vào phần tử DOM trong khung chat (tái sử dụng distribution.js & plots.js).
 */
export function renderInlineVisualSvg(container, spec) {
  if (!container || !spec) return;

  if (spec.kind === 'normal') {
    const { mu, sigma, shadeTo } = spec.params;
    renderDistributionSVG(container, {
      type: 'normal',
      params: { mu, sigma },
      domain: [mu - 3.6 * sigma, mu + 3.6 * sigma],
      shadeRange: [-Infinity, shadeTo]
    });
    return;
  }

  if (spec.kind === 'binomial') {
    const { n, p, highlightK } = spec.params;
    renderDistributionSVG(container, {
      type: 'binomial',
      params: { n, p },
      shadeRange: [highlightK, highlightK]
    });
    return;
  }

  if (spec.kind === 'poisson') {
    const { lambda, highlightK } = spec.params;
    renderDistributionSVG(container, {
      type: 'poisson',
      params: { lambda },
      shadeRange: [highlightK, highlightK]
    });
    return;
  }

  if (spec.kind === 'hypothesis') {
    renderDistributionSVG(container, {
      type: 'normal',
      params: { mu: 0, sigma: 1 },
      domain: [-3.6, 3.6],
      shadeRange: [1.96, Infinity]
    });
    return;
  }

  if (spec.kind === 'variance') {
    const groups = spec.params?.values
      ? [{ label: 'Dữ liệu của bạn', values: spec.params.values }]
      : [
          { label: 'Lớp A (phương sai nhỏ, s ≈ 0.5)', values: [6.5, 6.8, 7.0, 7.0, 7.2, 7.5] },
          { label: 'Lớp B (phương sai lớn, s ≈ 2.2)', values: [4.0, 5.5, 7.0, 7.0, 8.5, 10.0] }
        ];
    renderDotPlot(container, { groups, unit: 'điểm' });
    return;
  }

  if (spec.kind === 'regression') {
    const pts = spec.params?.points || [];
    const ols = computeSimpleOLS(pts);
    const W = 440;
    const H = 200;
    const pad = { l: 36, r: 18, t: 16, b: 28 };
    const xMin = 0;
    const xMax = 7;
    const yMin = 3;
    const yMax = 10;
    const tx = (x) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
    const ty = (y) => pad.t + (1 - (y - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
    const y0 = ols.intercept + ols.slope * 0.5;
    const y1 = ols.intercept + ols.slope * 6.5;

    const dots = pts.map((p) => {
      const yhat = ols.intercept + ols.slope * p.x;
      return `
        <line x1="${tx(p.x).toFixed(1)}" y1="${ty(p.y).toFixed(1)}" x2="${tx(p.x).toFixed(1)}" y2="${ty(yhat).toFixed(1)}" stroke="#D97706" stroke-dasharray="3 2" stroke-width="1.2" />
        <circle cx="${tx(p.x).toFixed(1)}" cy="${ty(p.y).toFixed(1)}" r="4.5" fill="#1D4ED8" stroke="#fff" stroke-width="1.2"><title>(${p.x}, ${p.y})</title></circle>`;
    }).join('');

    container.innerHTML = `
      <svg class="gv-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ phân tán và đường hồi quy tuyến tính R² = ${ols.r2.toFixed(2)}">
        <line x1="${pad.l}" y1="${ty(yMin)}" x2="${W - pad.r}" y2="${ty(yMin)}" stroke="currentColor" stroke-opacity="0.35" />
        <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${ty(yMin)}" stroke="currentColor" stroke-opacity="0.35" />
        <line x1="${tx(0.5).toFixed(1)}" y1="${ty(y0).toFixed(1)}" x2="${tx(6.5).toFixed(1)}" y2="${ty(y1).toFixed(1)}" stroke="#0F766E" stroke-width="2.4" />
        ${dots}
        <text x="${W - pad.r}" y="${pad.t + 12}" text-anchor="end" font-size="11" fill="currentColor" font-family="var(--font-mono, monospace)">ŷ = ${ols.intercept.toFixed(2)} + ${ols.slope.toFixed(2)}x · R² = ${ols.r2.toFixed(2)}</text>
        <text x="${(pad.l + W - pad.r) / 2}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="currentColor" fill-opacity="0.7">Biến độc lập X (giờ học) → Biến phụ thuộc Y (điểm số)</text>
      </svg>`;
  }
}

export { MISCONCEPTIONS };
