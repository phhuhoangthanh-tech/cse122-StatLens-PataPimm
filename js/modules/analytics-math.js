/**
 * StatLens Pedagogical Analytics & Seeded Exam Engine (js/modules/analytics-math.js)
 * Thuần hàm toán học/thống kê (không phụ thuộc DOM), phục vụ G1, G3 (Đợt 2) và mở rộng G2, G4, A6 (Đợt 3).
 */

import { intervalProbability, normalCDF } from './distribution.js';
import { computeConfidenceInterval, computeHypothesisTest } from './calculator.js';
import { computeBayes, createSeededRng } from './lens-math.js';

/** Hàm băm FNV-1a 32-bit tạo seed xác định từ chuỗi (VD: examCode + MSSV) */
export function hashStringToSeed(input) {
  const str = String(input ?? '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

/* ==========================================================================
   G1: BẢN ĐỒ NGỘ NHẬN (Misconception Map & Reteach Simulation Suggestions)
   ========================================================================== */

export const RETEACH_SIMULATIONS = Object.freeze({
  'bayes-inversion': {
    simType: 'bayes',
    title: 'Mô phỏng Bayes Lab: Tác động của tỷ lệ nền (Base Rate)',
    summary: 'Hạ tỷ lệ nền xuống 1%–10% để lớp thấy rõ vì sao P(Spam|Cảnh báo) khác xa P(Cảnh báo|Spam).',
    toolHref: 'student-distribution-explorer.html',
    defaultParams: { prevalence: 0.05, tpr: 0.90, fpr: 0.08, population: 1000 }
  },
  'mutually-exclusive-vs-independent': {
    simType: 'venn-independence',
    title: 'Mô phỏng Xung khắc vs Độc lập trên bảng 2×2',
    summary: 'So sánh trực quan P(A ∩ B) = 0 (xung khắc) với P(A ∩ B) = P(A)·P(B) (độc lập) bằng kéo thanh trượt P(A), P(B).',
    toolHref: 'student-distribution-explorer.html?dist=binomial',
    defaultParams: { pA: 0.4, pB: 0.5 }
  },
  'misread-pvalue': {
    simType: 'pvalue',
    title: 'Mô phỏng Miền bác bỏ & p-value (Kiểm định t / Z)',
    summary: 'Kéo giá trị thống kê mẫu để minh họa p-value là diện tích đuôi dưới giả định H₀ đúng, không phải P(H₀ đúng).',
    toolHref: 'pages/student/student-hypothesis-test.html',
    defaultParams: { statVal: -2.35, df: 15, alpha: 0.05 }
  },
  'accept-h0-fallacy': {
    simType: 'pvalue',
    title: 'Mô phỏng Kiểm định khi chưa đủ bằng chứng bác bỏ H₀',
    summary: 'Thay đổi cỡ mẫu n để chứng minh p > α có thể chỉ do mẫu nhỏ / sai số chuẩn lớn chứ không chứng minh H₀ đúng.',
    toolHref: 'pages/student/student-hypothesis-test.html',
    defaultParams: { statVal: -1.15, df: 12, alpha: 0.05 }
  },
  'use-z-unknown-sigma': {
    simType: 't-vs-z',
    title: 'Mô phỏng So sánh đuôi dày Student t(df) vs Chuẩn Z',
    summary: 'Chồng đường cong Student t (df nhỏ) lên đường cong Z để thấy vùng đuôi dày hơn khiến khoảng tin cậy rộng hơn.',
    toolHref: 'student-distribution-explorer.html?dist=t',
    defaultParams: { df: 6 }
  },
  'wrong-df-n': {
    simType: 't-vs-z',
    title: 'Mô phỏng Ảnh hưởng của bậc tự do df = n − 1',
    summary: 'Đối chiếu t(df = n − 1) với Z khi n thay đổi từ 4 đến 30.',
    toolHref: 'student-distribution-explorer.html?dist=t',
    defaultParams: { df: 5 }
  },
  'sample-vs-model': {
    simType: 'normal',
    title: 'Mô phỏng Đường cong Chuẩn N(μ, σ²) & Diện tích khoảng',
    summary: 'Kéo μ và σ để phân biệt xác suất lý thuyết theo mô hình chuẩn với tần suất đếm trên mẫu hữu hạn.',
    toolHref: 'student-distribution-explorer.html?dist=normal&scenario=2',
    defaultParams: { mu: 250, sigma: 2.2, a: 245, b: 255 }
  },
  'sampling-vs-data-spread': {
    simType: 'clt',
    title: 'Mô phỏng Phân phối trung bình mẫu (SE = σ/√n)',
    summary: 'Tăng cỡ mẫu n từ 5 lên 30 để thấy phân bố x̄ co hẹp theo 1/√n trong khi σ tổng thể không đổi.',
    toolHref: 'student-distribution-explorer.html?dist=normal',
    defaultParams: { mu: 7.0, sigma: 1.5, n: 25 }
  },
  'union-double-count': {
    simType: 'venn-independence',
    title: 'Mô phỏng Quy tắc cộng P(A ∪ B) = P(A) + P(B) − P(A ∩ B)',
    summary: 'Minh họa phần giao A ∩ B bị đếm 2 lần nếu không trừ đi.',
    toolHref: 'student-distribution-explorer.html?dist=binomial',
    defaultParams: { pA: 0.7, pB: 0.6 }
  },
  'pmf-vs-pdf': {
    simType: 'normal',
    title: 'Mô phỏng Diện tích dưới đường mật độ f(x)',
    summary: 'Thu hẹp khoảng [a, b] về 1 điểm để thấy P(X = x) = 0 dù f(x) > 0.',
    toolHref: 'student-distribution-explorer.html?dist=normal',
    defaultParams: { mu: 0, sigma: 0.4, a: -0.2, b: 0.2 }
  },
  'misread-ci': {
    simType: 't-vs-z',
    title: 'Mô phỏng Độ rộng khoảng tin cậy 95%',
    summary: 'Giải thích 95% là tần suất bao phủ của quy trình lấy mẫu lặp lại, không phải xác suất của hằng số μ.',
    toolHref: 'student-stats-calculator.html',
    defaultParams: { df: 15 }
  },
  'extrapolation-causation': {
    simType: 'normal',
    title: 'Minh họa Miền dữ liệu & Cảnh báo ngoại suy hồi quy',
    summary: 'Mở Máy tính thống kê để đối chiếu miền dữ liệu quan sát trước khi dự đoán.',
    toolHref: 'student-stats-calculator.html',
    defaultParams: { mu: 0, sigma: 1, a: -1.96, b: 1.96 }
  }
});

/** Suy luận misconceptionId chuẩn từ bản ghi Error DNA (hỗ trợ cả dữ liệu cũ chưa có misconceptionId) */
export function inferMisconceptionId(record) {
  if (!record) return 'other';
  if (record.misconceptionId) return record.misconceptionId;
  const text = `${record.detail || ''} ${record.topic || ''} ${record.type || ''}`.toLowerCase();
  const ch = Number(record.chapterId) || 0;

  if (/p\(a\|b\)|p\(b\|a\)|đảo.*điều kiện|bayes|nhạy|base rate/.test(text)) return 'bayes-inversion';
  if (/xung khắc|độc lập|mutually/.test(text)) return 'mutually-exclusive-vs-independent';
  if (/p-value|pvalue|bác bỏ|h0|h₀/.test(text)) return /không bác bỏ|chấp nhận/.test(text) ? 'accept-h0-fallacy' : 'misread-pvalue';
  if (/√n|sai số chuẩn|se\b|phân tán/.test(text)) return 'sampling-vs-data-spread';
  if (/chưa biết.*σ|dùng z|z thay.*t|student/.test(text)) return 'use-z-unknown-sigma';
  if (/bậc tự do|df\s*=\s*n/.test(text)) return 'wrong-df-n';
  if (/tin cậy|ci\b/.test(text)) return 'misread-ci';
  if (/mật độ|pdf|f\(x\)/.test(text)) return 'pmf-vs-pdf';
  if (/trừ.*giao|quy tắc cộng|p\(a\)\s*\+\s*p\(b\)/.test(text)) return 'union-double-count';
  if (/ngoại suy|nhân quả|tương quan|ρ_xy|hồi quy/.test(text)) return 'extrapolation-causation';

  // Ánh xạ dự phòng theo chương nếu bản ghi cũ không ghi chi tiết cụ thể
  const fallbackByChapter = {
    1: 'mutually-exclusive-vs-independent',
    2: 'bayes-inversion',
    3: 'pmf-vs-pdf',
    4: 'sample-vs-model',
    5: 'sampling-vs-data-spread',
    6: 'use-z-unknown-sigma',
    7: 'misread-pvalue',
    8: 'extrapolation-causation'
  };
  return fallbackByChapter[ch] || 'bayes-inversion';
}

/**
 * Tổng hợp ma trận Heatmap Ngộ nhận × 8 Chương cho tập sinh viên trong phạm vi lớp phụ trách.
 */
export function buildMisconceptionHeatmap({ students = [], progressMap = {}, chapters = [], misconceptions = {} }) {
  const chapterIds = chapters.length ? chapters.map((c) => Number(c.id)) : [1, 2, 3, 4, 5, 6, 7, 8];
  const rowMap = new Map();
  const chapterTotals = Object.fromEntries(chapterIds.map((id) => [id, 0]));
  let totalRecords = 0;

  students.forEach((sv) => {
    const prog = progressMap?.[sv.id];
    const records = Array.isArray(prog?.errorRecords) ? prog.errorRecords : [];
    records.forEach((er) => {
      const mId = inferMisconceptionId(er);
      const chId = chapterIds.includes(Number(er.chapterId))
        ? Number(er.chapterId)
        : (misconceptions[mId]?.chapterId || 1);

      if (!rowMap.has(mId)) {
        const meta = misconceptions[mId] || {
          id: mId,
          label: er.type || mId,
          errorType: er.type || 'Sai suy luận',
          chapterId: chId,
          diagnosis: er.detail || 'Cần rà soát lại khái niệm nền tảng của chương này.',
          hints: ['Yêu cầu sinh viên phát biểu lại điều kiện áp dụng bằng lời trước khi tính.'],
          nextAction: 'Mở mô phỏng trực quan để giảng lại trên lớp.'
        };
        rowMap.set(mId, {
          id: mId,
          label: meta.label,
          errorType: meta.errorType || 'Sai suy luận',
          diagnosis: meta.diagnosis || '',
          hints: Array.isArray(meta.hints) ? meta.hints : [],
          nextAction: meta.nextAction || '',
          primaryChapterId: meta.chapterId || chId,
          chapterCounts: Object.fromEntries(chapterIds.map((id) => [id, 0])),
          total: 0,
          affectedStudentMap: new Map(),
          reteachSim: RETEACH_SIMULATIONS[mId] || RETEACH_SIMULATIONS['sample-vs-model']
        });
      }

      const row = rowMap.get(mId);
      row.chapterCounts[chId] = (row.chapterCounts[chId] || 0) + 1;
      row.total += 1;
      chapterTotals[chId] = (chapterTotals[chId] || 0) + 1;
      totalRecords += 1;

      const prevSv = row.affectedStudentMap.get(sv.id) || { id: sv.id, code: sv.code, name: sv.name, className: sv.className, count: 0 };
      prevSv.count += 1;
      row.affectedStudentMap.set(sv.id, prevSv);
    });
  });

  let maxCell = 0;
  const rows = [...rowMap.values()]
    .map((r) => {
      Object.values(r.chapterCounts).forEach((cnt) => { if (cnt > maxCell) maxCell = cnt; });
      const affectedStudents = [...r.affectedStudentMap.values()].sort((a, b) => b.count - a.count);
      return {
        ...r,
        affectedStudents,
        sharePct: totalRecords ? Math.round((r.total / totalRecords) * 100) : 0
      };
    })
    .sort((a, b) => b.total - a.total || a.primaryChapterId - b.primaryChapterId);

  return {
    chapterIds,
    rows,
    chapterTotals,
    maxCell,
    totalRecords,
    topMisconception: rows[0] || null
  };
}

/** Chuyển số lượt trong ô heatmap thành bậc cường độ kèm ký hiệu hình học (không chỉ dựa vào màu) */
export function heatmapCellLevel(count, maxCell) {
  if (!count || count <= 0) return { level: 0, symbol: '—', label: '0 lượt' };
  const ratio = maxCell > 0 ? count / maxCell : 1;
  if (ratio >= 0.67) return { level: 3, symbol: '■', label: 'Cao' };
  if (ratio >= 0.34) return { level: 2, symbol: '▲', label: 'Trung bình' };
  return { level: 1, symbol: '·', label: 'Thấp' };
}

/* ==========================================================================
   G3: ĐỀ BIẾN THỂ THEO MSSV (Seeded Deterministic Variant Exam & Auto-Grader)
   ========================================================================== */

const roundTo = (v, digits = 4) => Number(Number(v).toFixed(digits));

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function randChoice(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export const VARIANT_TEMPLATES = Object.freeze([
  {
    id: 'bayes-diagnostic',
    chapterId: 2,
    code: 'CH02',
    title: 'Công thức Bayes (Xác suất hậu nghiệm)',
    points: 2.5,
    answerType: 'number',
    unit: '%',
    tolerance: 0.15,
    generate(rng) {
      const prevalencePct = randChoice(rng, [2, 4, 5, 8, 10, 12, 15]);
      const tprPct = randChoice(rng, [85, 88, 90, 92, 95, 96]);
      const fprPct = randChoice(rng, [3, 4, 5, 6, 8, 10]);
      const res = computeBayes({
        prevalence: prevalencePct / 100,
        tpr: tprPct / 100,
        fpr: fprPct / 100,
        population: 1000
      });
      const expectedPct = roundTo(res.posterior * 100, 2);
      const pB = roundTo(res.pFlag, 5);
      return {
        prompt: `Hệ thống lọc thư rác ghi nhận tỷ lệ thư rác thực tế là ${prevalencePct}%. Khi là thư rác, bộ lọc phát hiện đúng ${tprPct}% (độ nhạy); khi là thư thường, bộ lọc báo nhầm ${fprPct}%. Nếu một email bị bộ lọc gắn cảnh báo, xác suất để email đó THỰC SỰ là thư rác bằng bao nhiêu phần trăm (%)? (Làm tròn 2 chữ số thập phân)`,
        params: { prevalencePct, tprPct, fprPct },
        formulaTex: `P(S\\mid C) = \\frac{P(S)\\,P(C\\mid S)}{P(S)\\,P(C\\mid S) + P(\\bar{S})\\,P(C\\mid \\bar{S})}`,
        expectedAnswer: expectedPct,
        expectedLabel: `${expectedPct.toFixed(2)}%`,
        solutionSteps: [
          `Đặt S = "thư rác" (P(S) = ${(prevalencePct / 100).toFixed(2)}, P(S̄) = ${(1 - prevalencePct / 100).toFixed(2)}), C = "bị cảnh báo".`,
          `P(C|S) = ${(tprPct / 100).toFixed(2)}, P(C|S̄) = ${(fprPct / 100).toFixed(2)}.`,
          `Xác suất bị cảnh báo: P(C) = ${(prevalencePct / 100).toFixed(2)}×${(tprPct / 100).toFixed(2)} + ${(1 - prevalencePct / 100).toFixed(2)}×${(fprPct / 100).toFixed(2)} = ${pB}.`,
          `Theo định lý Bayes: P(S|C) = ${roundTo((prevalencePct / 100) * (tprPct / 100), 5)} / ${pB} = ${roundTo(res.posterior, 4)} ≈ ${expectedPct.toFixed(2)}%.`
        ]
      };
    }
  },
  {
    id: 'normal-interval',
    chapterId: 4,
    code: 'CH04',
    title: 'Phân phối Chuẩn (Xác suất rơi vào khoảng)',
    points: 2.5,
    answerType: 'number',
    unit: '%',
    tolerance: 0.2,
    generate(rng) {
      const mu = randInt(rng, 60, 80);
      const sigma = randChoice(rng, [4, 5, 6, 8, 10]);
      const zLowSteps = randChoice(rng, [-1.5, -1.0, -0.5, 0]);
      const zHighSteps = randChoice(rng, [0.5, 1.0, 1.5, 2.0]);
      const a = roundTo(mu + zLowSteps * sigma, 1);
      const b = roundTo(mu + zHighSteps * sigma, 1);
      const prob = intervalProbability('normal', { mu, sigma }, a, b);
      const expectedPct = roundTo(prob * 100, 2);
      const zA = roundTo((a - mu) / sigma, 2);
      const zB = roundTo((b - mu) / sigma, 2);
      return {
        prompt: `Thời gian hoàn thành một bài thực hành (phút) tuân theo phân phối chuẩn X ~ N(${mu}, ${sigma}²). Tính xác suất để một sinh viên hoàn thành trong khoảng từ ${a} đến ${b} phút (tính theo %, làm tròn 2 chữ số thập phân).`,
        params: { mu, sigma, a, b },
        formulaTex: `P(${a} \\le X \\le ${b}) = \\Phi\\!\\left(\\frac{${b}-${mu}}{${sigma}}\\right) - \\Phi\\!\\left(\\frac{${a}-${mu}}{${sigma}}\\right)`,
        expectedAnswer: expectedPct,
        expectedLabel: `${expectedPct.toFixed(2)}%`,
        solutionSteps: [
          `Chuẩn hóa hai đầu mút về Z ~ N(0, 1): z₁ = (${a} − ${mu}) / ${sigma} = ${zA}; z₂ = (${b} − ${mu}) / ${sigma} = ${zB}.`,
          `Tra hàm phân phối tích lũy chuẩn tắc: Φ(${zB}) = ${normalCDF(zB).toFixed(4)}, Φ(${zA}) = ${normalCDF(zA).toFixed(4)}.`,
          `P(${a} ≤ X ≤ ${b}) = Φ(${zB}) − Φ(${zA}) = ${prob.toFixed(4)} = ${expectedPct.toFixed(2)}%.`
        ]
      };
    }
  },
  {
    id: 'ci-mean-t',
    chapterId: 6,
    code: 'CH06',
    title: 'Khoảng tin cậy 95% cho trung bình μ (Student t)',
    points: 2.5,
    answerType: 'number',
    unit: 'biên sai số ME',
    tolerance: 0.05,
    generate(rng) {
      const n = randChoice(rng, [8, 9, 10, 12]);
      const center = randInt(rng, 245, 255);
      const values = [];
      for (let i = 0; i < n; i++) {
        const delta = randInt(rng, -25, 25) / 10;
        values.push(roundTo(center + delta, 1));
      }
      // Tránh mẫu hằng (s = 0)
      if (new Set(values).size < 2) values[0] = roundTo(values[0] + 0.5, 1);
      const ci = computeConfidenceInterval({ values, confidence: 0.95, knownSigma: null });
      const expectedME = roundTo(ci.margin, 3);
      return {
        prompt: `Cân thử n = ${n} gói cà phê (đơn vị: gram), thu được mẫu: [${values.join(', ')}]. Chưa biết độ lệch chuẩn tổng thể σ, hãy tính biên sai số (Margin of Error = t_(0.025, n-1) · s/√n) của khoảng tin cậy 95% cho khối lượng trung bình μ (làm tròn 3 chữ số thập phân).`,
        params: { n, values },
        formulaTex: `ME = t_{0.025,\\,${ci.df}} \\cdot \\frac{s}{\\sqrt{${n}}}, \\quad CI = \\bar{x} \\pm ME`,
        expectedAnswer: expectedME,
        expectedLabel: `ME = ${expectedME.toFixed(3)} (CI 95%: [${ci.lower.toFixed(3)}; ${ci.upper.toFixed(3)}])`,
        solutionSteps: [
          `Cỡ mẫu n = ${n}, trung bình mẫu x̄ = ${ci.stats.mean.toFixed(4)}, độ lệch chuẩn mẫu s = ${ci.stats.sampleSD.toFixed(4)}.`,
          `Vì chưa biết σ tổng thể nên dùng phân phối Student t với bậc tự do df = n − 1 = ${ci.df}, giá trị tới hạn t* = ${ci.critical.toFixed(4)}.`,
          `Sai số chuẩn SE = s / √${n} = ${ci.se.toFixed(4)}.`,
          `Biên sai số ME = ${ci.critical.toFixed(4)} × ${ci.se.toFixed(4)} = ${expectedME.toFixed(3)}. Khoảng tin cậy 95%: [${ci.lower.toFixed(3)}; ${ci.upper.toFixed(3)}].`
        ]
      };
    }
  },
  {
    id: 'hypothesis-t-stat',
    chapterId: 7,
    code: 'CH07',
    title: 'Kiểm định giả thuyết một mẫu (Thống kê t & Quyết định)',
    points: 2.5,
    answerType: 'number',
    unit: 'giá trị t',
    tolerance: 0.05,
    generate(rng) {
      const n = randChoice(rng, [8, 10, 12]);
      const mu0 = randChoice(rng, [50, 60, 70, 100]);
      const shift = randChoice(rng, [-3.2, -2.1, -0.5, 0.6, 2.4, 3.5]);
      const values = [];
      for (let i = 0; i < n; i++) {
        const noise = randInt(rng, -30, 30) / 10;
        values.push(roundTo(mu0 + shift + noise, 1));
      }
      if (new Set(values).size < 2) values[0] = roundTo(values[0] + 1.0, 1);
      const ht = computeHypothesisTest({ values, mu0, alpha: 0.05, tail: 'two', knownSigma: null });
      const expectedT = roundTo(ht.statVal, 3);
      return {
        prompt: `Kiểm định hai phía giả thuyết H₀: μ = ${mu0} (H₁: μ ≠ ${mu0}) ở mức ý nghĩa α = 0,05 với mẫu n = ${n}: [${values.join(', ')}] (chưa biết σ). Tính giá trị thống kê kiểm định t (giữ đúng dấu âm/dương, làm tròn 3 chữ số thập phân).`,
        params: { n, mu0, values, alpha: 0.05, tail: 'two' },
        formulaTex: `t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}`,
        expectedAnswer: expectedT,
        expectedLabel: `t = ${expectedT.toFixed(3)} (p = ${ht.pValue < 0.0001 ? '<0.0001' : ht.pValue.toFixed(4)} → ${ht.reject ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀'})`,
        decision: ht.reject ? 'reject' : 'keep',
        pValue: roundTo(ht.pValue, 5),
        solutionSteps: [
          `Tính từ mẫu n = ${n}: x̄ = ${ht.stats.mean.toFixed(4)}, s = ${ht.stats.sampleSD.toFixed(4)}, SE = s / √${n} = ${ht.se.toFixed(4)}.`,
          `Thống kê kiểm định Student t (df = ${ht.df}): t = (${ht.stats.mean.toFixed(4)} − ${mu0}) / ${ht.se.toFixed(4)} = ${expectedT.toFixed(3)}.`,
          `p-value hai phía = ${ht.pValue < 0.0001 ? '< 0.0001' : ht.pValue.toFixed(4)} ${ht.reject ? '≤' : '>'} α = 0.05 → ${ht.reject ? 'Bác bỏ H₀' : 'Chưa đủ bằng chứng bác bỏ H₀'}.`
        ]
      };
    }
  }
]);

/**
 * Sinh đề biến thể xác định theo (examCode, mssv).
 * Cùng examCode + cùng mssv luôn ra đúng cùng số liệu và đáp án.
 */
export function generateVariantExam({ examCode = 'GK-2026', mssv, templateIds = null } = {}) {
  const cleanMssv = String(mssv || '').trim();
  const cleanCode = String(examCode || 'GK-2026').trim();
  if (!cleanMssv) throw new Error('Vui lòng nhập hoặc chọn mã sinh viên (MSSV) để sinh đề.');

  const chosen = Array.isArray(templateIds) && templateIds.length
    ? VARIANT_TEMPLATES.filter((t) => templateIds.includes(t.id))
    : [...VARIANT_TEMPLATES];
  if (!chosen.length) throw new Error('Vui lòng chọn ít nhất 1 dạng câu hỏi.');

  const seed = hashStringToSeed(`${cleanCode.toUpperCase()}::${cleanMssv.toUpperCase()}`);
  const rng = createSeededRng(seed);

  const questions = chosen.map((tpl, idx) => {
    const generated = tpl.generate(rng);
    return {
      index: idx + 1,
      id: `${tpl.id}-${idx + 1}`,
      templateId: tpl.id,
      chapterId: tpl.chapterId,
      code: tpl.code,
      title: tpl.title,
      points: tpl.points,
      answerType: tpl.answerType,
      unit: tpl.unit,
      tolerance: tpl.tolerance,
      ...generated
    };
  });

  const maxScore = roundTo(questions.reduce((s, q) => s + q.points, 0), 2);
  return {
    examCode: cleanCode,
    mssv: cleanMssv,
    seed,
    maxScore,
    questions
  };
}

/**
 * Chấm tự động và chấm lại được (re-gradable) cho đề biến thể theo MSSV.
 * Hỗ trợ nhập số thập phân bằng dấu chấm hoặc dấu phẩy (VD: "66,67" hoặc "66.67%").
 */
export function gradeVariantExam(exam, answersByQuestionId = {}) {
  if (!exam || !Array.isArray(exam.questions)) {
    throw new Error('Cấu trúc đề biến thể không hợp lệ.');
  }
  let earned = 0;
  let correctCount = 0;

  const details = exam.questions.map((q) => {
    const raw = answersByQuestionId[q.id];
    const normalizedStr = String(raw ?? '').trim().replace(/%/g, '').replace(',', '.');
    const parsed = normalizedStr === '' ? NaN : Number(normalizedStr);
    const diff = Number.isFinite(parsed) ? Math.abs(parsed - q.expectedAnswer) : Infinity;
    const isCorrect = Number.isFinite(parsed) && diff <= q.tolerance;
    if (isCorrect) {
      earned += q.points;
      correctCount += 1;
    }
    return {
      questionId: q.id,
      title: q.title,
      submittedRaw: raw ?? '',
      submittedValue: Number.isFinite(parsed) ? parsed : null,
      expectedAnswer: q.expectedAnswer,
      expectedLabel: q.expectedLabel,
      tolerance: q.tolerance,
      diff: Number.isFinite(diff) ? roundTo(diff, 4) : null,
      isCorrect,
      pointsEarned: isCorrect ? q.points : 0,
      pointsMax: q.points
    };
  });

  const maxScore = exam.maxScore || roundTo(exam.questions.reduce((s, q) => s + q.points, 0), 2);
  const totalScore = roundTo(earned, 2);
  const score10 = maxScore > 0 ? roundTo((totalScore / maxScore) * 10, 2) : 0;

  return {
    examCode: exam.examCode,
    mssv: exam.mssv,
    seed: exam.seed,
    totalScore,
    maxScore,
    score10,
    correctCount,
    totalQuestions: exam.questions.length,
    details
  };
}

/* ==========================================================================
   G2: DỰ ĐOÁN RỒI MÔ PHỎNG (Monty Hall & Nghịch lý ngày sinh — Seeded)
   ========================================================================== */

export function theoreticalMontyHall() {
  return { switchRate: 2 / 3, stayRate: 1 / 3 };
}

export function simulateMontyHall({ trials = 1000, seed = 2026 } = {}) {
  const n = Math.max(10, Math.min(50000, Math.floor(Number(trials) || 1000)));
  const rng = createSeededRng(Number(seed) || 2026);
  let switchWins = 0;
  let stayWins = 0;
  for (let i = 0; i < n; i++) {
    const prize = Math.floor(rng() * 3);
    const pick = Math.floor(rng() * 3);
    if (pick === prize) stayWins++;
    else switchWins++;
  }
  const theory = theoreticalMontyHall();
  return {
    trials: n,
    seed: Number(seed) || 2026,
    switchWins,
    stayWins,
    switchRate: switchWins / n,
    stayRate: stayWins / n,
    theoreticalSwitch: theory.switchRate,
    theoreticalStay: theory.stayRate
  };
}

export function theoreticalBirthdayMatch(groupSize = 23) {
  const n = Math.max(1, Math.floor(Number(groupSize) || 23));
  if (n >= 366) return 1;
  if (n <= 1) return 0;
  let pNoMatch = 1;
  for (let k = 0; k < n; k++) {
    pNoMatch *= (365 - k) / 365;
  }
  return 1 - pNoMatch;
}

export function simulateBirthdayParadox({ groupSize = 23, trials = 1000, seed = 2026 } = {}) {
  const g = Math.max(2, Math.min(120, Math.floor(Number(groupSize) || 23)));
  const n = Math.max(10, Math.min(20000, Math.floor(Number(trials) || 1000)));
  const rng = createSeededRng(Number(seed) || 2026);
  let matches = 0;
  for (let t = 0; t < n; t++) {
    const seen = new Set();
    let hit = false;
    for (let i = 0; i < g; i++) {
      const day = Math.floor(rng() * 365);
      if (seen.has(day)) {
        hit = true;
        break;
      }
      seen.add(day);
    }
    if (hit) matches++;
  }
  return {
    groupSize: g,
    trials: n,
    seed: Number(seed) || 2026,
    matches,
    empiricalRate: matches / n,
    theoreticalRate: theoreticalBirthdayMatch(g)
  };
}

/* ==========================================================================
   G4: PHÒNG THỬ ĐỀ (Phân bố điểm dự kiến Poisson-Binomial chính xác)
   ========================================================================== */

/**
 * Tính phân bố điểm dự kiến chính xác bằng quy hoạch động Poisson-Binomial.
 * Giả định: các câu hỏi độc lập với nhau và xác suất đúng p_i phản ánh năng lực lớp.
 */
export function simulateExpectedExamDistribution(questions = []) {
  const valid = (Array.isArray(questions) ? questions : [])
    .map((q, idx) => ({
      id: q.id || `q-${idx + 1}`,
      label: q.label || q.question || `Câu ${idx + 1}`,
      pCorrect: Math.max(0.01, Math.min(0.99, Number(q.pCorrect)))
    }))
    .filter((q) => Number.isFinite(q.pCorrect));

  const m = valid.length;
  if (m === 0) {
    return {
      questionCount: 0,
      distribution: [],
      expectedCorrect: 0,
      expectedMean10: 0,
      sdCorrect: 0,
      sd10: 0,
      passProb: 0,
      highProb: 0,
      verdict: 'empty',
      verdictLabel: 'Chưa chọn câu hỏi',
      assumptions: []
    };
  }

  // DP Poisson-Binomial chính xác: dp[k] = P(đúng đúng k câu)
  let dp = new Array(m + 1).fill(0);
  dp[0] = 1;
  for (const q of valid) {
    const next = new Array(m + 1).fill(0);
    for (let k = 0; k <= m; k++) {
      next[k] += dp[k] * (1 - q.pCorrect);
      if (k > 0) next[k] += dp[k - 1] * q.pCorrect;
    }
    dp = next;
  }

  const expectedCorrect = valid.reduce((s, q) => s + q.pCorrect, 0);
  const varianceCorrect = valid.reduce((s, q) => s + q.pCorrect * (1 - q.pCorrect), 0);
  const sdCorrect = Math.sqrt(varianceCorrect);
  const expectedMean10 = (expectedCorrect / m) * 10;
  const sd10 = (sdCorrect / m) * 10;

  let passProb = 0;
  let highProb = 0;
  const distribution = dp.map((prob, k) => {
    const score10 = roundTo((k / m) * 10, 2);
    if (score10 >= 5.0 - 1e-9) passProb += prob;
    if (score10 >= 8.0 - 1e-9) highProb += prob;
    return {
      correctCount: k,
      score10,
      probability: prob,
      pct: roundTo(prob * 100, 2)
    };
  });

  let verdict = 'balanced';
  let verdictLabel = 'Cân bằng (Phù hợp phân hóa lớp)';
  if (expectedMean10 < 5.0) {
    verdict = 'too_hard';
    verdictLabel = 'Cảnh báo: Đề quá khó (Điểm kỳ vọng < 5.0)';
  } else if (expectedMean10 > 8.5) {
    verdict = 'too_easy';
    verdictLabel = 'Cảnh báo: Đề quá dễ (Điểm kỳ vọng > 8.5, ít phân hóa)';
  }

  return {
    questionCount: m,
    distribution,
    expectedCorrect: roundTo(expectedCorrect, 3),
    expectedMean10: roundTo(expectedMean10, 2),
    sdCorrect: roundTo(sdCorrect, 3),
    sd10: roundTo(sd10, 2),
    passProb: roundTo(passProb, 4),
    highProb: roundTo(highProb, 4),
    verdict,
    verdictLabel,
    assumptions: [
      'Các câu hỏi trong đề được giả định độc lập có điều kiện về xác suất làm đúng (mô hình Poisson-Binomial).',
      'Tỷ lệ đúng lịch sử p_i được xem là đại diện cho năng lực hiện tại của lớp (chưa tính yếu tố học tủ hoặc mệt mỏi cuối giờ).',
      'Mỗi câu có trọng số bằng nhau trên thang 10 và không tính điểm đoán ngẫu nhiên nếu thay đổi số phương án.'
    ]
  };
}

/* ==========================================================================
   G5: CẢNH BÁO SỚM CÓ GIẢI THÍCH (Không dùng điểm rủi ro hộp đen)
   ========================================================================== */

export function analyzeStudentEarlyWarnings({ students = [], progressMap = {}, chapters = [], nowMs = Date.now() } = {}) {
  const chapList = Array.isArray(chapters) ? chapters : [];
  const warnings = [];

  students.forEach((sv) => {
    const p = progressMap?.[sv.id] || {};
    const cpMap = p.chapterProgress || {};
    const reasons = [];

    // 1. Số ngày không học
    const lastIso = p.lastStudiedAt || null;
    const inactiveDays = lastIso && !Number.isNaN(Date.parse(lastIso))
      ? Math.max(0, Math.floor((nowMs - Date.parse(lastIso)) / 86400000))
      : null;
    if (inactiveDays === null) {
      reasons.push({ kind: 'inactive', label: 'Chưa học buổi nào trên hệ thống' });
    } else if (inactiveDays >= 7) {
      reasons.push({ kind: 'inactive', label: `${inactiveDays} ngày liên tiếp chưa học` });
    }

    // 2. Chương đang bị kẹt (đã mở nhưng chưa hoàn thành & điểm quiz < 5 hoặc đọc < 30%)
    const unlocked = Number(p.unlockedChapter) || 1;
    const stuckChap = chapList.find((c) => c.id === unlocked) || { id: unlocked, code: `CH0${unlocked}`, shortTitle: `Chương ${unlocked}` };
    const cp = cpMap[String(unlocked)] || {};
    const totalPages = cp.totalPages || 7;
    const readPct = totalPages > 0 ? Math.round((Math.min((cp.viewedPages || []).length, totalPages) / totalPages) * 100) : 0;
    const isCompleted = Boolean(cp.completed) || (p.completedChapters || []).includes(unlocked);

    if (!isCompleted && (readPct < 30 || (cp.quizScore !== null && cp.quizScore !== undefined && cp.quizScore < 5))) {
      reasons.push({
        kind: 'stuck_chapter',
        label: `Bị kẹt ở ${stuckChap.code} (${stuckChap.shortTitle}): đọc ${readPct}%${cp.quizScore !== null && cp.quizScore !== undefined ? `, quiz ${Number(cp.quizScore).toFixed(1)}đ` : ''}`
      });
    }

    // 3. Điểm quiz tổng thể thấp
    const quizScore = typeof sv.quizScore === 'number' ? sv.quizScore : null;
    if (quizScore !== null && quizScore < 5) {
      reasons.push({ kind: 'low_quiz', label: `Điểm Quiz trung bình ${quizScore.toFixed(1)} (< 5.0)` });
    }

    // 4. Lỗi hiểu lầm lặp lại
    const errors = Array.isArray(p.errorRecords) ? p.errorRecords : [];
    if (errors.length >= 2) {
      reasons.push({ kind: 'misconception', label: `Mắc ${errors.length} lỗi Error DNA chưa khắc phục` });
    }

    if (reasons.length > 0) {
      warnings.push({
        student: sv,
        inactiveDays,
        stuckChapterCode: stuckChap.code,
        stuckChapterId: stuckChap.id,
        readPct,
        quizScore,
        errorCount: errors.length,
        reasons
      });
    }
  });

  return warnings.sort((a, b) => b.reasons.length - a.reasons.length || ((b.inactiveDays ?? 999) - (a.inactiveDays ?? 999)));
}

/* ==========================================================================
   A6: MÁY TẠO DỮ LIỆU GIẢ THEO SEED & PHÂN PHỐI (Đánh dấu rõ isSynthetic)
   ========================================================================== */

function sampleStandardNormal(rng) {
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

const SYNTHETIC_LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ'];
const SYNTHETIC_MID_NAMES = ['Minh', 'Quốc', 'Gia', 'Thanh', 'Ngọc', 'Hoàng', 'Thu', 'Khánh', 'Anh', 'Đức'];
const SYNTHETIC_FIRST_NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Huy', 'Khang', 'Linh', 'My', 'Nam', 'Phúc', 'Vy'];

export function generateSyntheticClass({
  classId = '23SIM1',
  className = '',
  lecturerId = 'gv-01',
  studentCount = 12,
  distribution = 'normal',
  seed = 2026
} = {}) {
  const cleanId = String(classId || '23SIM1').trim().toUpperCase();
  const count = Math.max(3, Math.min(40, Math.floor(Number(studentCount) || 12)));
  const numSeed = Number(seed) || hashStringToSeed(`${cleanId}-${distribution}`);
  const rng = createSeededRng(numSeed);
  const batchId = `syn-${cleanId}-${numSeed}`;

  const clampScore = (v) => roundTo(Math.max(0.5, Math.min(10, v)), 1);
  const miscPool = ['bayes-inversion', 'misread-pvalue', 'mutually-exclusive-vs-independent', 'use-z-unknown-sigma', 'sampling-vs-data-spread'];

  const students = [];
  const progressEntries = {};
  const scores = [];

  for (let i = 0; i < count; i++) {
    let baseScore = 7.0;
    if (distribution === 'normal') {
      baseScore = 7.0 + sampleStandardNormal(rng) * 1.25;
    } else if (distribution === 'left_skew') {
      // Lệch trái: đa số cao, đuôi kéo về trái
      baseScore = 9.2 - Math.abs(sampleStandardNormal(rng)) * 1.6;
    } else if (distribution === 'bimodal') {
      baseScore = rng() < 0.45
        ? (4.2 + sampleStandardNormal(rng) * 0.85)
        : (8.4 + sampleStandardNormal(rng) * 0.75);
    } else if (distribution === 'misconception_heavy') {
      baseScore = 5.1 + sampleStandardNormal(rng) * 1.35;
    }
    const quizScore = clampScore(baseScore);
    const assignmentScore = clampScore(quizScore + sampleStandardNormal(rng) * 0.5);
    const attendanceScore = clampScore(Math.min(10, quizScore + 1.5 + sampleStandardNormal(rng) * 0.6));
    scores.push(quizScore);

    const sid = `sv-syn-${cleanId.toLowerCase()}-${i + 1}`;
    const code = `99${String(numSeed % 100).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`;
    const fullName = `${randChoice(rng, SYNTHETIC_LAST_NAMES)} ${randChoice(rng, SYNTHETIC_MID_NAMES)} ${randChoice(rng, SYNTHETIC_FIRST_NAMES)}`;

    students.push({
      id: sid,
      role: 'student',
      name: fullName,
      code,
      className: cleanId,
      email: `${code}@sim.statlens.demo`,
      status: 'active',
      attendanceScore,
      assignmentScore,
      quizScore,
      isSynthetic: true,
      syntheticBatchId: batchId
    });

    const unlocked = Math.max(1, Math.min(8, Math.round((quizScore / 10) * 7) + 1));
    const daysAgo = quizScore < 5 ? randInt(rng, 8, 16) : randInt(rng, 0, 4);
    const errCount = distribution === 'misconception_heavy'
      ? randInt(rng, 2, 4)
      : (quizScore < 6 ? randInt(rng, 1, 2) : (rng() < 0.35 ? 1 : 0));

    const errorRecords = [];
    for (let e = 0; e < errCount; e++) {
      const mId = randChoice(rng, miscPool);
      const chMap = { 'bayes-inversion': 2, 'misread-pvalue': 7, 'mutually-exclusive-vs-independent': 1, 'use-z-unknown-sigma': 6, 'sampling-vs-data-spread': 5 };
      errorRecords.push({
        id: `err-${sid}-${e + 1}`,
        chapterId: chMap[mId] || 2,
        topic: 'Dữ liệu giả lập (A6)',
        type: 'Sai suy luận',
        misconceptionId: mId,
        detail: `[Dữ liệu giả lập] Lỗi mô phỏng theo phân phối ${distribution}`,
        timestamp: new Date(Date.now() - daysAgo * 86400000).toLocaleString('vi-VN')
      });
    }

    const chapterProgress = {};
    for (let ch = 1; ch <= 8; ch++) {
      const done = ch < unlocked;
      const viewed = done ? [1, 2, 3, 4, 5, 6] : (ch === unlocked && quizScore >= 5 ? [1, 2, 3] : (ch === unlocked ? [1] : []));
      chapterProgress[String(ch)] = {
        viewedPages: viewed,
        totalPages: 7,
        readingSeconds: done ? randInt(rng, 300, 720) : (viewed.length * 60),
        lastStudiedAt: viewed.length ? new Date(Date.now() - daysAgo * 86400000).toISOString() : null,
        quizScore: done ? quizScore : (ch === unlocked ? clampScore(quizScore - 0.8) : null),
        completedExercises: done ? [`ex-${ch}-1`, `ex-${ch}-2`] : [],
        completed: done
      };
    }

    progressEntries[sid] = {
      unlockedChapter: unlocked,
      completedChapters: Array.from({ length: unlocked - 1 }, (_, k) => k + 1),
      completedExercises: [],
      recentLessons: [unlocked],
      lastStudiedAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
      errorRecords,
      detectiveCompleted: [],
      detectivePoints: 0,
      quizHistory: [],
      attendanceCheckedToday: daysAgo === 0,
      flashcardKnown: [],
      chapterProgress,
      isSynthetic: true,
      syntheticBatchId: batchId
    };
  }

  const cls = {
    id: cleanId,
    name: className.trim() || `Lớp ${cleanId} [Dữ liệu giả lập · ${distribution}]`,
    lecturerId: lecturerId || 'gv-01',
    studentCount: count,
    schedule: `Mô phỏng seed ${numSeed}`,
    isSynthetic: true,
    syntheticBatchId: batchId,
    syntheticMeta: { distribution, seed: numSeed, createdAt: new Date().toLocaleString('vi-VN') }
  };

  return { batchId, cls, students, progressEntries, scores, distribution, seed: numSeed };
}

/* ==========================================================================
 * THỐNG KÊ ĐIỂM THEO LỚP (Biểu đồ Tổng quan Giảng viên)
 * Công thức: Điểm quá trình = 0.2 × CC + 0.4 × BT + 0.4 × Quiz
 * ========================================================================== */

function numericSeriesStats(values) {
  const nums = (values || []).filter((v) => typeof v === 'number' && Number.isFinite(v));
  const n = nums.length;
  if (!n) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, x) => acc + x, 0);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const sd = n > 1
    ? Math.sqrt(sorted.reduce((acc, x) => acc + (x - mean) ** 2, 0) / (n - 1))
    : null;
  return {
    count: n,
    mean,
    median,
    sd,
    min: sorted[0],
    max: sorted[n - 1]
  };
}

export function computeCompositeScore(student) {
  if (!student) return null;
  const { attendanceScore: cc, assignmentScore: bt, quizScore: qz } = student;
  if ([cc, bt, qz].every((v) => typeof v === 'number' && Number.isFinite(v))) {
    return 0.2 * cc + 0.4 * bt + 0.4 * qz;
  }
  const avail = [cc, bt, qz].filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!avail.length) return null;
  return avail.reduce((s, x) => s + x, 0) / avail.length;
}

const SCORE_BINS = [
  { id: 'weak', label: '< 4.0 (Yếu)', shortLabel: '< 4.0', symbol: '▽', min: -Infinity, max: 4.0 },
  { id: 'below', label: '4.0 – 5.4 (TB yếu)', shortLabel: '4.0–5.4', symbol: '◇', min: 4.0, max: 5.5 },
  { id: 'fair', label: '5.5 – 6.9 (Khá)', shortLabel: '5.5–6.9', symbol: '○', min: 5.5, max: 7.0 },
  { id: 'good', label: '7.0 – 8.4 (Giỏi)', shortLabel: '7.0–8.4', symbol: '■', min: 7.0, max: 8.5 },
  { id: 'excellent', label: '8.5 – 10 (Xuất sắc)', shortLabel: '8.5–10', symbol: '★', min: 8.5, max: Infinity }
];

/**
 * Tổng hợp thống kê điểm (CC, BT, Quiz, Quá trình) theo từng lớp và toàn bộ tập sinh viên.
 */
export function summarizeClassScores(classes = [], students = []) {
  const safeClasses = Array.isArray(classes) ? classes : [];
  const safeStudents = Array.isArray(students) ? students : [];

  const summarizeGroup = (list) => {
    const cc = numericSeriesStats(list.map((s) => s.attendanceScore));
    const bt = numericSeriesStats(list.map((s) => s.assignmentScore));
    const qz = numericSeriesStats(list.map((s) => s.quizScore));
    const compVals = list.map(computeCompositeScore).filter((v) => typeof v === 'number');
    const composite = numericSeriesStats(compVals);
    const passCount = compVals.filter((v) => v >= 5.0).length;
    return {
      studentCount: list.length,
      gradedCount: compVals.length,
      attendance: cc,
      assignment: bt,
      quiz: qz,
      composite,
      passCount,
      passRate: compVals.length ? passCount / compVals.length : 0,
      compositeValues: compVals
    };
  };

  const byClass = safeClasses.map((c) => {
    const list = safeStudents.filter((s) => s.className === c.id);
    const summary = summarizeGroup(list);
    return {
      classId: c.id,
      className: c.name || c.id,
      isSynthetic: Boolean(c.isSynthetic),
      ...summary
    };
  });

  const overall = summarizeGroup(safeStudents);
  const totalGraded = overall.gradedCount;
  const bins = SCORE_BINS.map((b) => {
    const count = overall.compositeValues.filter((v) => v >= b.min && v < b.max).length;
    return {
      id: b.id,
      label: b.label,
      shortLabel: b.shortLabel,
      symbol: b.symbol,
      count,
      pct: totalGraded ? (count / totalGraded) * 100 : 0
    };
  });

  return { byClass, overall, bins };
}
