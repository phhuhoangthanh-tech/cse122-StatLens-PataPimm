/**
 * 04L · Bộ máy Tự giải & Phản biện độc lập ở bước S cho đủ 8 chương, 42 bài học:
 * 1. Tự dựng mô hình / cấu trúc từ vùng trống (1.1: cây nhánh động không gợi trước 4 nhóm, nhận cả tách theo trạng thái trước;
 *    2.1: bảng sàng lọc 2×2 đề gian lận mới không lặp 9/99, chấp nhận đảo hàng và cột; 40 bài còn lại: lắp mảnh mô hình + tự tính).
 * 2. Tìm lỗi lập luận (2 tình huống sai hợp lý/bài): chỉ bước sai + giả định bị vi phạm + sửa lại số liệu.
 * 3. Chuyển giao bối cảnh mới (S3 độc lập, sinh theo seed).
 * 4. Dạy lại bằng 2–3 câu (ẩn rubric & mẫu tham khảo cho tới sau khi nộp; lưu riêng không cộng điểm theo độ dài/từ khóa)
 *    & Kết nối lịch ôn Error DNA hiện có (D0, D+1, D+3, D+7, D+14, D+30) kèm bảng chỉ số Tử / Mẫu trung thực.
 */
import { esc } from '../visual-lens/svg.js';
import { parseNumericAnswer } from '../visual-lens/core.js';
import { getStudentProgress, recordLensAttempt, toLocalDateKey } from '../../api.js';
import { SELF_SPECS, modelVariantFor, transferVariantFor } from './self-specs.js';

export const VERSION = 1;

const fmt = (v, d = 4) => (typeof v === 'number' ? v.toLocaleString('vi-VN', { maximumFractionDigits: d }) : String(v ?? ''));
const rotateIdx = (seedStr, n) => {
  const shift = [...seedStr].reduce((s, c) => s + c.charCodeAt(0), 0) % n;
  return Array.from({ length: n }, (_, i) => (i + shift) % n);
};

/* ---------- 1. Higher-Order Math Grader (kiểm dung sai TRƯỚC khi làm tròn hiển thị, không eval) ---------- */

export const createStepGrader = (parser = parseNumericAnswer) => (step, raw) => {
  const text = String(raw ?? '').trim();
  if (!text) return { status: 'blank', message: 'Hãy nhập câu trả lời trước khi chốt (chưa tính là một lần sai).' };
  const value = parser(text);
  if (value === null) {
    return { status: 'format', message: `Chưa đọc được số “${text}”. Có thể nhập phân số (ví dụ 24/150), số thập phân (0,16 hoặc 0.16)${step.pct ? ' hoặc phần trăm (16%)' : ''}.` };
  }
  if (step.pct && !text.endsWith('%') && !text.includes('/') && Math.abs(value) > 1 && Math.abs(step.answer) <= 1) {
    return { status: 'format', message: `Bạn nhập “${text}” chưa rõ là số thập phân hay phần trăm. Nếu ý bạn là phần trăm, hãy viết ${text}% (hoặc viết số thập phân). Chưa tính là lỗi kiến thức.` };
  }
  const tol = step.tol ?? (Number.isInteger(step.answer) && !step.pct ? 1e-6 : 0.002);
  if (Math.abs(value - step.answer) <= tol + 1e-12) {
    return { status: 'ok', ok: true, value };
  }
  const hit = (step.wrongs || []).find(([wVal]) => Math.abs(value - wVal) <= Math.max(tol, 0.002) + 1e-9);
  if (hit) {
    return { status: 'wrong', ok: false, value, errorCode: hit[1] || step.errorCode || 'C', why: hit[2] };
  }
  return {
    status: 'wrong', ok: false, value,
    errorCode: step.errorCode || 'K',
    why: `Kết quả ${step.pct ? `${fmt(value * 100, 2)}%` : fmt(value)} chưa khớp dữ kiện và điều kiện của bài.`
  };
};

export const gradeNumericStep = createStepGrader();

/* ---------- 2. Chẩn đoán Bài mẫu 1.1: Vùng trống tự dựng nhóm/nhánh (chấp nhận cả tách Trạng thái trước) ---------- */

export function diagnoseBlankTree11(variant, rows, eventRaw) {
  const { unit, a1, n1, bad1, a2, n2, bad2, b1, b2 } = variant;
  const total = n1 + n2;
  const expectMap = new Map([
    [`${a1}|${b1}`, bad1],
    [`${a1}|${b2}`, n1 - bad1],
    [`${a2}|${b1}`, bad2],
    [`${a2}|${b2}`, n2 - bad2]
  ]);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { status: 'blank', message: 'Vùng làm việc đang trống. Hãy bấm “+ Thêm nhánh kết quả” để tự tạo các nhóm phân loại từ dữ kiện.' };
  }
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    if (!r?.a || !r?.b) return { status: 'format', message: `Dòng ${i + 1}: hãy chọn đủ hai thuộc tính phân nhánh.` };
    if (!expectMap.has(`${r.a}|${r.b}`)) return { status: 'format', message: `Dòng ${i + 1}: thuộc tính không khớp dữ kiện đề.` };
    if (!/^\d+$/.test(String(r.count ?? '').trim())) {
      return { status: 'format', message: `Dòng ${i + 1} (${r.a} · ${r.b}): hãy nhập số lượng là số nguyên không âm. Chưa tính là một lần sai.` };
    }
  }
  const evText = String(eventRaw ?? '').trim();
  if (!evText) {
    return { status: 'format', message: `Hãy nhập thêm xác suất biến cố “${unit} bị ${b1.toLowerCase()}” trước khi chốt.` };
  }

  // 1) Kiểm tra trùng nhóm
  const seen = new Set();
  for (const r of rows) {
    const key = `${r.a}|${r.b}`;
    if (seen.has(key)) {
      return {
        status: 'wrong', ok: false, kind: 'duplicate', errorCode: 'sample_space_duplicate',
        message: `Lỗi trùng nhóm: nhánh (${r.a} · ${r.b}) đang xuất hiện hơn một lần — một ${unit} sẽ bị đếm lặp!`
      };
    }
    seen.add(key);
  }

  // 2) Kiểm tra thiếu nhóm (không nói trước con số "4 nhóm" trong đề!)
  const missingKeys = [...expectMap.keys()].filter((k) => !seen.has(k));
  if (missingKeys.length > 0) {
    const [ma, mb] = missingKeys[0].split('|');
    return {
      status: 'wrong', ok: false, kind: 'missing', errorCode: 'sample_space_incomplete',
      message: `Lỗi thiếu nhóm trong không gian mẫu: những ${unit} thuộc “${ma}” và có trạng thái “${mb}” chưa có nhánh nào để xếp vào!`
    };
  }

  // 3) Kiểm tra số lượng từng nhánh & lỗi đúng tổng nhưng gán sai nhánh
  const gotMap = new Map(rows.map((r) => [`${r.a}|${r.b}`, Number(String(r.count).trim())]));
  const g11 = gotMap.get(`${a1}|${b1}`);
  const g12 = gotMap.get(`${a1}|${b2}`);
  const g21 = gotMap.get(`${a2}|${b1}`);
  const g22 = gotMap.get(`${a2}|${b2}`);
  const countsMatch = g11 === bad1 && g12 === (n1 - bad1) && g21 === bad2 && g22 === (n2 - bad2);

  if (!countsMatch) {
    if (g12 === n1 || g22 === n2) {
      return {
        status: 'wrong', ok: false, kind: 'whole_channel_in_ontime', errorCode: 'whole_channel_assigned',
        message: `Nhánh “${b2}” đang ghi cả tổng số của ca (${n1} hoặc ${n2}) mà chưa trừ đi số ${unit} đã ${b1.toLowerCase()}!`
      };
    }
    const sumAll = g11 + g12 + g21 + g22;
    const sumA1 = g11 + g12;
    const sumA2 = g21 + g22;
    const sumB1 = g11 + g21;
    if (sumAll === total && (sumA1 === n1 || sumB1 === bad1 + bad2)) {
      return {
        status: 'wrong', ok: false, kind: 'swapped', errorCode: 'branch_weight_swapped',
        message: `Đúng tổng ${total} ${unit} nhưng gán sai nhánh: hãy đối chiếu lại số ${b1.toLowerCase()} và ${b2.toLowerCase()} trong từng ca (${a1} có ${bad1} ${b1.toLowerCase()}, ${a2} có ${bad2} ${b1.toLowerCase()}).`
      };
    }
    if (sumA1 !== n1) {
      return {
        status: 'wrong', ok: false, kind: 'sum_a1', errorCode: 'partition_sum_mismatch',
        message: `Hai nhánh thuộc “${a1}” cộng lại đang bằng ${sumA1}, chưa khớp tổng ${n1} ${unit} của ${a1}.`
      };
    }
    return {
      status: 'wrong', ok: false, kind: 'sum_a2', errorCode: 'partition_sum_mismatch',
      message: `Hai nhánh thuộc “${a2}” cộng lại đang bằng ${sumA2}, chưa khớp tổng ${n2} ${unit} của ${a2}.`
    };
  }

  // 4) Chấm xác suất biến cố trễ hạn (24/150 = 16%)
  const targetProb = (bad1 + bad2) / total;
  const avgRate = (bad1 / n1 + bad2 / n2) / 2;
  const evRes = gradeNumericStep({
    answer: targetProb, tol: 0.001, pct: true, errorCode: 'event_prob_wrong',
    wrongs: [
      [0.5, 'equiprobable_bias', `Các nhánh bạn dựng đã đúng (${bad1}, ${n1 - bad1}, ${bad2}, ${n2 - bad2}), nhưng xác suất ${b1.toLowerCase()} không phải 2/4 = 50% vì các nhánh không đồng khả năng!`],
      [avgRate, 'unweighted_average', `Không lấy trung bình cộng hai tỷ lệ của hai ca vì ${a1} (${n1}) và ${a2} (${n2}) có số ${unit} khác nhau!`]
    ]
  }, evText);
  if (evRes.status === 'format' || evRes.status === 'blank') return evRes;
  if (!evRes.ok) {
    return { status: 'wrong', ok: false, kind: 'event_prob', errorCode: evRes.errorCode, message: evRes.why };
  }
  return {
    status: 'ok', ok: true,
    counts: [bad1, n1 - bad1, bad2, n2 - bad2],
    prob: targetProb,
    summary: `Đủ các nhóm rời nhau phủ kín ${total} ${unit} (${a1}: ${bad1} & ${n1 - bad1}; ${a2}: ${bad2} & ${n2 - bad2}); xác suất ${b1.toLowerCase()} = ${bad1 + bad2}/${total} = ${fmt(targetProb * 100, 2)}%.`
  };
}

/* ---------- 3. Chẩn đoán Bài mẫu 2.1: Bảng sàng lọc 2×2 đề gian lận mới (chấp nhận đảo hàng & cột) ---------- */

export function expectedBayes21(v) {
  const pos = Math.round((v.total * v.ratePct) / 100);
  const neg = v.total - pos;
  const tp = Math.round((pos * v.tprPct) / 100);
  const fn = pos - tp;
  const fp = Math.round((neg * v.fprPct) / 100);
  const tn = neg - fp;
  const flagged = tp + fp;
  return { pos, neg, tp, fn, fp, tn, flagged, post: tp / flagged };
}

/**
 * `orientation`:
 * - 'truth_rows': Hàng = [Gian lận thật, Hợp lệ], Cột = [Bị cảnh báo, Không cảnh báo] -> cells = [tp, fn, fp, tn]
 * - 'flag_rows' : Hàng = [Bị cảnh báo, Không cảnh báo], Cột = [Gian lận thật, Hợp lệ] -> cells = [tp, fp, fn, tn]
 */
export function diagnoseFraudTable21(variant, orientation, cells, denomRaw, postRaw) {
  const exp = expectedBayes21(variant);
  if (!Array.isArray(cells) || cells.length !== 4 || cells.some((x) => !/^\d+$/.test(String(x ?? '').trim()))) {
    return { status: 'format', message: 'Hãy điền số nguyên không âm vào cả 4 ô của bảng 2×2 trước khi chốt. Chưa tính là một lần sai.' };
  }
  if (!/^\d+$/.test(String(denomRaw ?? '').trim())) {
    return { status: 'format', message: 'Hãy điền mẫu số tham chiếu (tổng số trường hợp bị cảnh báo) là số nguyên dương.' };
  }
  if (!String(postRaw ?? '').trim()) {
    return { status: 'format', message: `Hãy nhập xác suất P(${variant.posName} | ${variant.flagName}) (phân số, thập phân hoặc %).` };
  }

  const nums = cells.map((x) => Number(String(x).trim()));
  const wantCells = orientation === 'flag_rows'
    ? [exp.tp, exp.fp, exp.fn, exp.tn]
    : [exp.tp, exp.fn, exp.fp, exp.tn];

  if (!nums.every((val, idx) => val === wantCells[idx])) {
    const transposedWant = orientation === 'flag_rows'
      ? [exp.tp, exp.fn, exp.fp, exp.tn]
      : [exp.tp, exp.fp, exp.fn, exp.tn];
    if (nums.every((val, idx) => val === transposedWant[idx])) {
      return {
        status: 'wrong', ok: false, kind: 'transposed_cell_mismatch', errorCode: 'table_axis_mismatch',
        message: `Hai ô lệch chéo (${exp.fn} và ${exp.fp}) đang đặt ngược với nhãn Hàng/Cột bạn vừa chọn: hãy kiểm tra ô nào là “${variant.posName} nhưng lọt cảnh báo” (${exp.fn}) và ô nào là “${variant.negName} bị báo nhầm” (${exp.fp}).`
      };
    }
    const fpOnTotal = Math.round((variant.total * variant.fprPct) / 100);
    if (nums.includes(fpOnTotal) && fpOnTotal !== exp.fp) {
      return {
        status: 'wrong', ok: false, kind: 'fp_on_total', errorCode: 'fpr_applied_to_total',
        message: `Tỷ lệ báo nhầm ${variant.fprPct}% chỉ tính trên ${exp.neg.toLocaleString('vi-VN')} ${variant.unit} ${variant.negName.toLowerCase()} (ra ${exp.fp}), không tính trên toàn bộ ${variant.total.toLocaleString('vi-VN')}!`
      };
    }
    return {
      status: 'wrong', ok: false, kind: 'cells_wrong', errorCode: 'joint_table_count_error',
      message: `Số lượng trong 4 ô chưa khớp dữ kiện: trong ${variant.total.toLocaleString('vi-VN')} ${variant.unit} có ${exp.pos} ${variant.posName.toLowerCase()} (bắt đúng ${variant.tprPct}%) và ${exp.neg.toLocaleString('vi-VN')} ${variant.negName.toLowerCase()} (báo nhầm ${variant.fprPct}%).`
    };
  }

  const denom = Number(String(denomRaw).trim());
  if (denom !== exp.flagged) {
    if (denom === exp.pos) {
      return {
        status: 'wrong', ok: false, kind: 'denom_pos', errorCode: 'bayes_inversion',
        message: `Bảng 4 ô đã đúng, nhưng mẫu số ${exp.pos} là tổng ${variant.posName.toLowerCase()} (chiều độ nhạy)! Khi đã thấy cảnh báo, mẫu số phải là tổng nhóm “${variant.flagName}” = ${exp.tp} + ${exp.fp}.`
      };
    }
    return {
      status: 'wrong', ok: false, kind: 'denom_other', errorCode: 'wrong_denominator',
      message: `Mẫu số sau cảnh báo phải là tổng hai ô thuộc nhóm “${variant.flagName}” (gồm cả báo thật lẫn báo nhầm).`
    };
  }

  const postRes = gradeNumericStep({
    answer: exp.post, tol: 0.002, pct: true, errorCode: 'bayes_inversion',
    wrongs: [
      [variant.tprPct / 100, 'bayes_inversion', `Đó là độ nhạy ${variant.tprPct}% (${exp.tp}/${exp.pos}), không phải xác suất sau cảnh báo ${exp.tp}/${exp.flagged}!`],
      [1 - variant.fprPct / 100, 'specificity_confusion', `${100 - variant.fprPct}% là tỷ lệ không báo nhầm trong nhóm ${variant.negName.toLowerCase()}, không phải P(${variant.posName} | ${variant.flagName})!`],
      [variant.tprPct / (variant.tprPct + variant.fprPct), 'base_rate_neglect', 'Bạn quên trọng số quy mô nền giữa nhóm gian lận hiếm và nhóm hợp lệ rất đông!']
    ]
  }, postRaw);
  if (postRes.status === 'format' || postRes.status === 'blank') return postRes;
  if (!postRes.ok) {
    return { status: 'wrong', ok: false, kind: 'posterior_wrong', errorCode: postRes.errorCode, message: postRes.why };
  }
  return {
    status: 'ok', ok: true,
    expected: exp,
    summary: `Chính xác trên hướng bảng đã chọn! Mẫu số cảnh báo = ${exp.tp} + ${exp.fp} = ${exp.flagged}; P(${variant.posName} | ${variant.flagName}) = ${exp.tp}/${exp.flagged} ≈ ${fmt(exp.post * 100, 2)}%.`
  };
}

/* ---------- 4. Chẩn đoán chung cho 40 bài Faded Model & 42×2 ca Tìm lỗi ---------- */

export function diagnoseFadedModel(variant, chosenPieces, calcRaw) {
  const chosen = Array.isArray(chosenPieces) ? chosenPieces : [];
  if (!chosen.length) {
    return { status: 'blank', message: 'Vùng dựng mô hình đang trống: hãy chọn các thành phần/giả định đúng trước khi chốt.' };
  }
  if (!String(calcRaw ?? '').trim()) {
    return { status: 'format', message: 'Hãy nhập kết quả tính toán ở bước B trước khi chốt.' };
  }
  const need = new Set(variant.needPieces);
  const wrongPicked = chosen.find((id) => !need.has(id));
  if (wrongPicked) {
    const label = variant.pieces.find(([id]) => id === wrongPicked)?.[1] || wrongPicked;
    return {
      status: 'wrong', ok: false, kind: 'bad_piece', errorCode: 'model_assumption_error',
      message: `Mảnh đang chọn “${label}” vi phạm bản chất toán học của mô hình — hãy gỡ mảnh đó ra và kiểm lại giả định.`
    };
  }
  const missing = variant.needPieces.filter((id) => !chosen.includes(id));
  if (missing.length) {
    return {
      status: 'wrong', ok: false, kind: 'missing_piece', errorCode: 'incomplete_model_setup',
      message: 'Các mảnh đã chọn đều đúng hướng nhưng mô hình vẫn còn thiếu điều kiện/thành phần bắt buộc để khép kín lập luận.'
    };
  }
  const numRes = gradeNumericStep(variant, calcRaw);
  if (numRes.status === 'format' || numRes.status === 'blank') return numRes;
  if (!numRes.ok) {
    return { status: 'wrong', ok: false, kind: 'calc_wrong', errorCode: numRes.errorCode, message: numRes.why };
  }
  return { status: 'ok', ok: true, value: numRes.value, summary: variant.why };
}

export function diagnoseSpotError(errCase, badStepPick, violationPick, fixRaw) {
  if (badStepPick === null || badStepPick === undefined || badStepPick === '') {
    return { status: 'blank', message: 'Hãy chỉ ra bước bắt đầu sai (Bước 1, Bước 2 hoặc Bước 3).' };
  }
  if (violationPick === null || violationPick === undefined || violationPick === '') {
    return { status: 'blank', message: 'Hãy chọn giả định / điều kiện toán học bị vi phạm.' };
  }
  if (errCase.fixOptions) {
    if (fixRaw === null || fixRaw === undefined || fixRaw === '') {
      return { status: 'blank', message: 'Hãy chọn cách sửa đúng ở mục (c) trước khi chốt.' };
    }
  } else if (!String(fixRaw ?? '').trim()) {
    return { status: 'format', message: 'Hãy nhập con số sửa lại đúng ở mục (c) trước khi chốt.' };
  }

  if (Number(badStepPick) !== errCase.badStep) {
    return {
      status: 'wrong', ok: false, kind: 'wrong_step', errorCode: errCase.errorCode,
      message: `Bước ${Number(badStepPick) + 1} chưa phải chỗ bắt đầu lệch lập luận — hãy đọc kỹ xem ở bước nào người giải đã thay sai mẫu số, giả định hoặc công thức.`
    };
  }
  if (Number(violationPick) !== 0) {
    return {
      status: 'wrong', ok: false, kind: 'wrong_violation', errorCode: errCase.errorCode,
      message: 'Bạn đã chỉ đúng bước sai, nhưng lý do giải thích giả định bị vi phạm chưa trúng nguyên nhân gốc.'
    };
  }
  if (errCase.fixOptions) {
    const picked = errCase.fixOptions[Number(fixRaw)];
    if (!picked?.[1]) {
      return {
        status: 'wrong', ok: false, kind: 'wrong_fix_option', errorCode: errCase.errorCode,
        message: 'Bạn đã tìm đúng bước và nguyên nhân sai, nhưng phương án sửa lại vẫn chưa chuẩn xác.'
      };
    }
    return { status: 'ok', ok: true, summary: errCase.explain };
  }

  const fixRes = gradeNumericStep({
    answer: errCase.fixAnswer,
    tol: errCase.tol,
    pct: errCase.pct,
    errorCode: errCase.errorCode
  }, fixRaw);
  if (fixRes.status === 'format' || fixRes.status === 'blank') return fixRes;
  if (!fixRes.ok) {
    return {
      status: 'wrong', ok: false, kind: 'wrong_fix_num', errorCode: errCase.errorCode,
      message: `Bạn đã phát hiện đúng bước sai và giả định bị vi phạm, nhưng con số sửa lại chưa khớp (${fixRes.why})`
    };
  }
  return { status: 'ok', ok: true, value: fixRes.value, summary: errCase.explain };
}

/** Mã nội bộ của đặc tả → mã Error DNA sẵn có. Lỗi không khớp mã nào thì không gán, tránh chẩn đoán sai. */
export const ERROR_DNA_CODES = Object.fromEntries(Object.entries({
  'equiprobability-bias': 'equiprobable_bias uniform_values_bias',
  'conditional-denominator': 'wrong_denominator cond_vs_joint joint_vs_conditional unnormalized_row',
  'de-morgan-negation': 'demorgan_confusion union_vs_complement',
  'union-double-count': 'add_without_overlap',
  'counting-order': 'order_overcount order_confusion',
  'counting-replacement': 'replacement_error forgot_without_replacement wrong_replacement_model',
  'bayes-inversion': 'condition_inversion bayes_inversion',
  'mutually-exclusive-vs-independent': 'indep_is_disjoint',
  'pmf-vs-pdf': 'density_is_prob',
  'wrong-df-n': 'wrong_variance_denom df_forgot_estimated_mean df_constraint_confusion wrong_regression_df',
  'sampling-vs-data-spread': 'estimate_as_se sd_instead_of_se forgot_sqrt_n forgot_sqrt',
  'use-z-unknown-sigma': 'z_instead_of_t',
  'sample-vs-model': 'gambler_fallacy',
  'misread-ci': 'ci_as_individual_coverage random_parameter_fallacy',
  'misread-pvalue': 'pvalue_is_prob_h0_true',
  'accept-h0-fallacy': 'accept_h0_as_true ci_zero_means_beta_is_zero',
  'extrapolation-causation': 'correlation_is_causation',
  'paired-vs-independent': 'paired_treated_as_independent',
  'mean-vs-prediction-interval': 'ci_mean_used_for_individual prediction_interval_shrinks_to_zero_myth',
}).flatMap(([dna, own]) => own.split(' ').map((code) => [code, dna])));

/* ---------- 5. Lịch nhớ lại D0 → D30 (nối trực tiếp lịch Error DNA hiện có) & Chỉ số Tử / Mẫu (F1) ---------- */

export const RECALL_STAGE_FOCUS = [
  { day: 1, tag: 'Ngày +1 (D+1)', focus: 'Dựng lại mô hình và công thức từ trí nhớ (ẩn khung)', tab: 'model' },
  { day: 3, tag: 'Ngày +3 (D+3)', focus: 'Tìm lỗi trong lời giải sai hợp lý và sửa lại bằng số liệu', tab: 'error' },
  { day: 7, tag: 'Ngày +7 (D+7)', focus: 'Chuyển giao sang bối cảnh mới (S3 độc lập)', tab: 'transfer' },
  { day: 14, tag: 'Ngày +14 (D+14)', focus: 'Phối hợp kỹ năng: tự chọn mô hình + kiểm điều kiện + tính toán', tab: 'transfer' },
  { day: 30, tag: 'Ngày +30 (D+30)', focus: 'Kiểm tra lại độc lập dài hạn sau 30 ngày', tab: 'model' }
];

export function recallFocusFor(schedule, todayKey) {
  if (!schedule || !schedule.enrolledAt) {
    return {
      enrolled: false, due: false, overdue: false,
      tag: 'Ngày 0 (D0 · Chưa ghi danh lịch ôn)',
      focus: 'Tự giải đúng độc lập một đề mới ở bước S để kích hoạt lịch nhớ lại 1 → 3 → 7 → 14 → 30 ngày.',
      tab: 'model', nextDueDate: null
    };
  }
  if (schedule.status === 'retained' || (schedule.reviewStage ?? 0) >= RECALL_STAGE_FOCUS.length) {
    return {
      enrolled: true, due: false, overdue: false,
      tag: 'Hoàn tất chu kỳ D+30',
      focus: 'Đã vượt qua đủ các mốc nhớ lại 1, 3, 7, 14 và 30 ngày.',
      tab: 'transfer', nextDueDate: null
    };
  }
  const idx = Math.max(0, Math.min(RECALL_STAGE_FOCUS.length - 1, Number(schedule.reviewStage) || 0));
  const meta = RECALL_STAGE_FOCUS[idx];
  const nextDue = schedule.nextDueDate || null;
  const due = Boolean(nextDue && todayKey >= nextDue && !schedule.paused);
  const overdue = Boolean(nextDue && todayKey > nextDue && !schedule.paused);
  return {
    enrolled: true,
    due,
    overdue,
    stageIndex: idx,
    tag: meta.tag,
    focus: schedule.needsRepair ? `Cần sửa lỗ hổng trước rồi xác nhận độc lập (${meta.focus})` : meta.focus,
    tab: meta.tab,
    nextDueDate: nextDue
  };
}

const ratioLabel = (num, den, emptyLabel = 'Chưa có dữ liệu (0/0)') =>
  (den > 0 ? `${num}/${den} (${fmt((num / den) * 100, 1)}%)` : emptyLabel);

export function computeSelfMetrics({ attempts = [], schedule = null, selfLog = [], lessonId, todayKey }) {
  const byId = new Map();
  attempts.filter((a) => a && a.lessonId === lessonId).forEach((a) => byId.set(a.id, a));
  selfLog.filter((a) => a && a.lessonId === lessonId).forEach((a) => { if (!byId.has(a.id)) byId.set(a.id, a); });
  const all = [...byId.values()];

  const firstTries = all.filter((a) => a.firstSubmission !== false);
  const firstIndepNum = firstTries.filter((a) => a.isCorrect && a.wasIndependent).length;
  const firstIndepDen = firstTries.length;

  const assistedCorrect = all.filter((a) => a.isCorrect && !a.wasIndependent).length;

  const transferFirst = firstTries.filter((a) => a.isTransfer);
  const transferNum = transferFirst.filter((a) => a.isCorrect && a.wasIndependent).length;
  const transferDen = transferFirst.length;

  const recallTries = all.filter((a) => a.delayedRecall);
  const recallNum = recallTries.filter((a) => a.isCorrect && a.wasIndependent).length;
  const recallDen = recallTries.length;

  const rf = recallFocusFor(schedule, todayKey);
  const duePending = rf.due ? 1 : 0;

  const errCounts = {};
  all.filter((a) => !a.isCorrect && (a.errorCode || a.misconceptionId)).forEach((a) => {
    const code = a.errorCode || a.misconceptionId;
    errCounts[code] = (errCounts[code] || 0) + 1;
  });
  const repeatedErrors = Object.entries(errCounts).filter(([, cnt]) => cnt >= 2);

  return {
    firstIndep: { num: firstIndepNum, den: firstIndepDen, text: ratioLabel(firstIndepNum, firstIndepDen) },
    assistedCorrect,
    transfer: { num: transferNum, den: transferDen, text: ratioLabel(transferNum, transferDen) },
    recall: {
      num: recallNum,
      den: recallDen,
      duePending,
      text: recallDen > 0 ? ratioLabel(recallNum, recallDen) : (rf.enrolled ? 'Chưa có lượt ôn đã chốt (0/0)' : 'Chưa ghi danh lịch ôn'),
      dueText: !rf.enrolled ? 'Chưa đến hạn (chưa kích hoạt D0)' : duePending ? `1 mục đến hạn (${rf.tag}, hạn ${rf.nextDueDate})` : rf.nextDueDate ? `0 mục đến hạn (mốc kế: ${rf.nextDueDate})` : 'Đã hoàn tất D+30'
    },
    repeatedErrors,
    recallFocus: rf
  };
}

/* ---------- 6. Giao diện Self-Reliance Studio (gắn 1 bộ listener trên host, lưu theo userId) ---------- */

const defaultState = () => ({
  version: VERSION,
  tab: 'model',
  seeds: { model: 0, transfer: 0 },
  errIdx: 0,
  sampleOnlyCount: 0,
  // Trạng thái theo từng biến thể để tải lại / đổi tab vẫn bảo toàn assisted và lựa chọn
  models: {},
  errors: {},
  transfers: {},
  teach: { text: '', submitted: false, selfRate: '' },
  log: []
});

export function mountSelfSolve(host, lesson, {
  user,
  storage = globalThis.localStorage,
  clock = () => new Date(),
  onAttempt = () => {}
} = {}) {
  const spec = SELF_SPECS[lesson.code];
  if (!spec || !host) return null;
  const uid = user?.id || 'guest';
  const key = `statlens_self04l:${uid}:${lesson.id}`;
  let state = defaultState();
  try {
    const raw = JSON.parse(storage?.getItem(key) || 'null');
    if (raw?.version === VERSION) state = { ...state, ...raw, seeds: { ...state.seeds, ...raw.seeds }, teach: { ...state.teach, ...raw.teach } };
  } catch { /* bản lưu hỏng: tạo mới an toàn */ }
  /* Vẽ lại có thể chạy sau lệnh lưu nên chèn cảnh báo ở microtask. */
  const warnUnsaved = () => queueMicrotask(() => {
    if (!host.querySelector('[data-save-warn]')) host.insertAdjacentHTML('afterbegin', '<p class="form-error" data-save-warn role="alert">Bộ nhớ trình duyệt đầy: chưa lưu được. Tải lại trang sẽ mất phần vừa làm.</p>');
  });
  const save = () => { try { storage?.setItem(key, JSON.stringify(state)); } catch { warnUnsaved(); /* vẫn cho thao tác */ } };

  const modelMemo = (seed = state.seeds.model) => (state.models[seed] ||= {
    order: 'attrA_first', rows: [], eventRaw: '',
    orientation: 'truth_rows', cells: ['', '', '', ''], denomRaw: '', postRaw: '',
    pieces: [], calcRaw: '',
    assisted: false, hintShown: false, sampleShown: false,
    submitted: false, ok: false, feedback: '', errorCode: '', tries: 0
  });
  const errMemo = (idx = state.errIdx) => (state.errors[idx] ||= {
    badStep: '', violation: '', fixRaw: '',
    assisted: false, hintShown: false, sampleShown: false,
    submitted: false, ok: false, feedback: '', tries: 0
  });
  const transferMemo = (seed = state.seeds.transfer) => (state.transfers[seed] ||= {
    raw: '', assisted: false, hintShown: false, sampleShown: false,
    submitted: false, ok: false, feedback: '', errorCode: '', tries: 0
  });

  const hasBrowserApi = () => Boolean(user && globalThis.window?.localStorage);

  const recordOutcome = ({ kind, seed, ok, assisted, errorCode: ownCode = '', detail = '', isTransfer = false }) => {
    const errorCode = ERROR_DNA_CODES[ownCode] || '';
    const todayKey = toLocalDateKey(clock());
    const progress = hasBrowserApi() ? getStudentProgress(user.id) : null;
    const sched = progress?.lens?.schedules?.[lesson.objectiveId] || null;
    const rf = recallFocusFor(sched, todayKey);
    const isDueRecall = Boolean(rf.due);
    const questionId = `self04l-${lesson.id}-${kind}`;
    const variantId = `s${seed}`;
    const attemptId = `self04l-${uid}-${lesson.id}-${kind}-${variantId}-t${Date.now()}`;
    const priorSameVariant = state.log.some((l) => l.questionId === questionId && l.variantId === variantId);
    const wasIndependent = !assisted && !priorSameVariant;
    const entry = {
      id: attemptId,
      lessonId: lesson.id,
      chapterId: lesson.chapterId,
      objectiveId: lesson.objectiveId,
      questionId,
      variantId,
      firstSubmission: !priorSameVariant,
      isCorrect: ok,
      wasIndependent,
      isTransfer,
      delayedRecall: isDueRecall,
      errorCode: ok ? '' : errorCode,
      misconceptionId: ok ? '' : errorCode,
      at: clock().toISOString()
    };
    state.log = [entry, ...state.log].slice(0, 120);
    try {
      if (hasBrowserApi()) {
        recordLensAttempt({
          attemptId,
          lessonId: lesson.id,
          chapterId: lesson.chapterId,
          objectiveId: lesson.objectiveId,
          questionId,
          variantId,
          isCorrect: ok,
          misconceptionId: ok ? '' : errorCode,
          errorCode: ok ? '' : errorCode,
          errorType: isTransfer ? 'Sai điều kiện áp dụng' : 'Sai suy luận',
          hintCount: assisted ? 1 : 0,
          assistanceFlags: assisted ? ['self_scaffold'] : [],
          wasIndependent,
          isTransfer,
          recall: isDueRecall,
          detail,
          nowOverride: clock().toISOString()
        }, user.id);
      }
    } catch { warnUnsaved(); /* tiến độ chung không ghi được: vẫn hiện phản hồi */ }
    onAttempt(entry);
    return { wasIndependent, isDueRecall };
  };

  /* ---------- Render từng phần ---------- */

  const renderTree11 = () => {
    const seed = state.seeds.model;
    const v = modelVariantFor('1.1', seed);
    const m = modelMemo(seed);
    const aOpts = [v.a1, v.a2];
    const bOpts = [v.b1, v.b2];
    const aFirst = m.order !== 'attrB_first';
    return `<div data-ss-tree11>
      <p><strong>Đề tự lập không gian mẫu (Biến thể #${seed + 1}):</strong> Khảo sát ${v.n1 + v.n2} ${esc(v.unit)} thấy có ${v.n1} ${esc(v.unit)} thuộc <strong>${esc(v.a1)}</strong> (trong đó ${v.bad1} ${esc(v.b1.toLowerCase())}) và ${v.n2} ${esc(v.unit)} thuộc <strong>${esc(v.a2)}</strong> (trong đó ${v.bad2} ${esc(v.b1.toLowerCase())}). Mỗi ${esc(v.unit)} thuộc đúng một ${esc(v.attrA.toLowerCase())} và một ${esc(v.attrB.toLowerCase())} (${esc(v.b1.toLowerCase())} hoặc ${esc(v.b2.toLowerCase())}). Chọn ngẫu nhiên đều 1 ${esc(v.unit)}.</p>
      <p class="sv-hint">Vùng làm việc bắt đầu trống (không in sẵn tên hay số lượng nhóm). Bạn có thể phân nhánh theo <strong>${esc(v.attrA)} trước</strong> hoặc <strong>${esc(v.attrB)} trước</strong> đều được chấp nhận.</p>
      <div class="vl-chips mb-2" role="group" aria-label="Chọn thứ tự phân nhánh">
        <button type="button" class="sc-chip${aFirst ? ' is-active' : ''}" data-t11-order="attrA_first" aria-pressed="${aFirst}">Tách ${esc(v.attrA)} trước → ${esc(v.attrB)} sau</button>
        <button type="button" class="sc-chip${!aFirst ? ' is-active' : ''}" data-t11-order="attrB_first" aria-pressed="${!aFirst}">Tách ${esc(v.attrB)} trước → ${esc(v.attrA)} sau</button>
      </div>
      <div class="mb-2">
        ${m.rows.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">${esc(aFirst ? v.attrA : v.attrB)}</th><th scope="col">${esc(aFirst ? v.attrB : v.attrA)}</th><th scope="col">Số ${esc(v.unit)}</th><th scope="col">Thao tác</th></tr></thead><tbody>
          ${m.rows.map((r, i) => `<tr>
            <td><select class="form-control" aria-label="Nhánh cấp 1 dòng ${i + 1}" data-t11-c1="${i}">${(aFirst ? aOpts : bOpts).map((opt) => `<option value="${esc(opt)}"${(aFirst ? r.a : r.b) === opt ? ' selected' : ''}>${esc(opt)}</option>`).join('')}</select></td>
            <td><select class="form-control" aria-label="Nhánh cấp 2 dòng ${i + 1}" data-t11-c2="${i}">${(aFirst ? bOpts : aOpts).map((opt) => `<option value="${esc(opt)}"${(aFirst ? r.b : r.a) === opt ? ' selected' : ''}>${esc(opt)}</option>`).join('')}</select></td>
            <td><input class="form-control font-mono" style="width:7em" type="text" inputmode="numeric" aria-label="Số lượng dòng ${i + 1}" data-t11-cnt="${i}" value="${esc(r.count ?? '')}"></td>
            <td><button type="button" class="btn btn-soft btn-sm" data-t11-del="${i}" aria-label="Xóa dòng ${i + 1}">Xóa</button></td>
          </tr>`).join('')}
        </tbody></table></div>` : '<p class="lens-callout-box mb-2">Chưa có nhánh kết quả nào. Bấm <strong>“+ Thêm nhánh kết quả”</strong> bên dưới để tự xây các nhóm rời nhau.</p>'}
        <button type="button" class="btn btn-secondary btn-sm mt-1" data-t11-add>+ Thêm nhánh kết quả</button>
      </div>
      <div class="mb-2">
        <label for="t11-ev-${lesson.id}"><strong>Xác suất chọn phải ${esc(v.unit)} bị ${esc(v.b1.toLowerCase())} trên toàn bộ ${v.n1 + v.n2} ${esc(v.unit)}:</strong> (phân số, thập phân hoặc %, dung sai ±0,001)</label>
        <input id="t11-ev-${lesson.id}" class="form-control font-mono" style="max-width:14em" type="text" data-t11-ev value="${esc(m.eventRaw)}" placeholder="Ví dụ: a/b hoặc %">
      </div>
      ${m.hintShown ? `<p class="lens-callout-box mb-2"><strong>Gợi ý (lượt này tính có hỗ trợ):</strong> Mỗi ${esc(v.attrA.toLowerCase())} đều tách thành “${esc(v.b1)}” và “${esc(v.b2)}” sao cho tổng trong từng ca khớp ${v.n1} và ${v.n2}; biến cố ${esc(v.b1.toLowerCase())} gộp tất cả các ${esc(v.unit)} bị ${esc(v.b1.toLowerCase())} chia cho ${v.n1 + v.n2}.</p>` : ''}
      ${m.sampleShown ? `<p class="worked-box mb-2"><strong>Lời giải mẫu để luyện (biến thể này không còn tính độc lập):</strong> (${esc(v.a1)}, ${esc(v.b1)}) = ${v.bad1}; (${esc(v.a1)}, ${esc(v.b2)}) = ${v.n1 - v.bad1}; (${esc(v.a2)}, ${esc(v.b1)}) = ${v.bad2}; (${esc(v.a2)}, ${esc(v.b2)}) = ${v.n2 - v.bad2}. Xác suất ${esc(v.b1.toLowerCase())} = (${v.bad1} + ${v.bad2}) / ${v.n1 + v.n2} = ${v.bad1 + v.bad2}/${v.n1 + v.n2} = ${fmt(((v.bad1 + v.bad2) / (v.n1 + v.n2)) * 100, 2)}%. Hãy bấm “Sinh biến thể mới” để tự giải độc lập.</p>` : ''}
    </div>`;
  };

  const renderBayes21 = () => {
    const seed = state.seeds.model;
    const v = modelVariantFor('2.1', seed);
    const exp = expectedBayes21(v);
    const m = modelMemo(seed);
    const truthRows = m.orientation !== 'flag_rows';
    const rLabels = truthRows ? [v.posName, v.negName] : [v.flagName, v.okName];
    const cLabels = truthRows ? [v.flagName, v.okName] : [v.posName, v.negName];
    return `<div data-ss-bayes21>
      <p><strong>Đề sàng lọc gian lận mới (Biến thể #${seed + 1}):</strong> Hệ thống thanh toán kiểm tra ${v.total.toLocaleString('vi-VN')} ${esc(v.unit)}, trong đó tỷ lệ <strong>${esc(v.posName.toLowerCase())}</strong> là ${v.ratePct}%. Bộ quy tắc phát hiện đúng ${v.tprPct}% số ca ${esc(v.posName.toLowerCase())} (độ nhạy), nhưng báo động nhầm ${v.fprPct}% số ca <strong>${esc(v.negName.toLowerCase())}</strong>.</p>
      <p class="sv-hint">Tự chọn hướng đặt Hàng/Cột cho bảng 2×2 (đảo hàng và cột vẫn được chấm đúng theo ý nghĩa từng ô và đúng mẫu số sau cảnh báo).</p>
      <div class="vl-chips mb-2" role="group" aria-label="Hướng bảng 2x2">
        <button type="button" class="sc-chip${truthRows ? ' is-active' : ''}" data-b21-orient="truth_rows" aria-pressed="${truthRows}">Hàng = Thực tế · Cột = Cảnh báo</button>
        <button type="button" class="sc-chip${!truthRows ? ' is-active' : ''}" data-b21-orient="flag_rows" aria-pressed="${!truthRows}">Hàng = Cảnh báo · Cột = Thực tế (đảo hàng/cột)</button>
      </div>
      <div class="table-wrap mb-2">
        <table class="data-table">
          <thead><tr><th scope="col">Hàng \\ Cột</th><th scope="col">${esc(cLabels[0])}</th><th scope="col">${esc(cLabels[1])}</th></tr></thead>
          <tbody>
            <tr>
              <th scope="row">${esc(rLabels[0])}</th>
              <td><input class="form-control font-mono" style="width:7.5em" type="text" inputmode="numeric" aria-label="${esc(rLabels[0])} và ${esc(cLabels[0])}" data-b21-cell="0" value="${esc(m.cells[0])}"></td>
              <td><input class="form-control font-mono" style="width:7.5em" type="text" inputmode="numeric" aria-label="${esc(rLabels[0])} và ${esc(cLabels[1])}" data-b21-cell="1" value="${esc(m.cells[1])}"></td>
            </tr>
            <tr>
              <th scope="row">${esc(rLabels[1])}</th>
              <td><input class="form-control font-mono" style="width:7.5em" type="text" inputmode="numeric" aria-label="${esc(rLabels[1])} và ${esc(cLabels[0])}" data-b21-cell="2" value="${esc(m.cells[2])}"></td>
              <td><input class="form-control font-mono" style="width:7.5em" type="text" inputmode="numeric" aria-label="${esc(rLabels[1])} và ${esc(cLabels[1])}" data-b21-cell="3" value="${esc(m.cells[3])}"></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="s-cols mb-2">
        <div>
          <label for="b21-den-${lesson.id}"><strong>Mẫu số tham chiếu (tổng số ${esc(v.unit)} bị cảnh báo):</strong></label>
          <input id="b21-den-${lesson.id}" class="form-control font-mono" type="text" inputmode="numeric" data-b21-den value="${esc(m.denomRaw)}">
        </div>
        <div>
          <label for="b21-post-${lesson.id}"><strong>P(${esc(v.posName)} | ${esc(v.flagName)}) (phân số, thập phân hoặc %, ±0,002):</strong></label>
          <input id="b21-post-${lesson.id}" class="form-control font-mono" type="text" data-b21-post value="${esc(m.postRaw)}">
        </div>
      </div>
      ${m.hintShown ? `<p class="lens-callout-box mb-2"><strong>Gợi ý (có hỗ trợ):</strong> Tính số ca ${esc(v.posName.toLowerCase())} = ${v.ratePct}% của ${v.total.toLocaleString('vi-VN')}, phần còn lại là ${esc(v.negName.toLowerCase())}. Tổng bị cảnh báo gồm cả cảnh báo thật lẫn báo nhầm trên nhóm hợp lệ.</p>` : ''}
      ${m.sampleShown ? `<p class="worked-box mb-2"><strong>Lời giải mẫu (biến thể này chỉ còn tính luyện tập):</strong> Có ${exp.pos} ca ${esc(v.posName.toLowerCase())} → bắt đúng ${exp.tp}, sót ${exp.fn}; có ${exp.neg.toLocaleString('vi-VN')} ca ${esc(v.negName.toLowerCase())} → báo nhầm ${exp.fp}, không báo ${exp.tn.toLocaleString('vi-VN')}. Tổng bị cảnh báo = ${exp.tp} + ${exp.fp} = ${exp.flagged} → P(${esc(v.posName)} | ${esc(v.flagName)}) = ${exp.tp}/${exp.flagged} ≈ ${fmt(exp.post * 100, 2)}%.</p>` : ''}
    </div>`;
  };

  const renderFadedGeneric = () => {
    const seed = state.seeds.model;
    const v = modelVariantFor(lesson.code, seed);
    const m = modelMemo(seed);
    const order = rotateIdx(`${lesson.code}-m-${seed}`, v.pieces.length);
    return `<div data-ss-faded>
      <p><strong>Đề tự dựng mô hình (Biến thể #${seed + 1}):</strong> ${esc(v.story)}</p>
      <p class="mb-1"><strong>Bước A · Tự lắp cấu trúc &amp; điều kiện mô hình (chưa chọn sẵn):</strong> ${esc(v.buildAsk)}</p>
      <div class="choices mb-2" role="group" aria-label="Chọn các mảnh cấu trúc đúng">
        ${order.map((idx) => {
          const [id, label] = v.pieces[idx];
          const on = m.pieces.includes(id);
          return `<button type="button" class="choice${on ? ' is-active' : ''}" data-faded-piece="${esc(id)}" aria-pressed="${on}">${on ? '✓ Đã đưa vào mô hình: ' : '+ Chọn mảnh: '}${esc(label)}</button>`;
        }).join('')}
      </div>
      <div class="mb-2">
        <label for="faded-calc-${lesson.id}"><strong>Bước B · Tự tính và đối chiếu:</strong> ${esc(v.calcAsk)}</label>
        <div class="flex wrap gap-2 items-center mt-1">
          <input id="faded-calc-${lesson.id}" class="form-control font-mono" style="max-width:14em" type="text" data-faded-calc value="${esc(m.calcRaw)}" placeholder="Nhập kết quả">
          ${v.unit ? `<span class="sv-hint">${esc(v.unit)}</span>` : ''}
        </div>
      </div>
      ${m.hintShown ? `<p class="lens-callout-box mb-2"><strong>Gợi ý (lượt này ghi nhận có hỗ trợ):</strong> ${esc(v.hint)}</p>` : ''}
      ${m.sampleShown ? `<p class="worked-box mb-2"><strong>Lời giải mẫu (lượt này chỉ tính luyện tập):</strong> Các mảnh bắt buộc: ${v.needPieces.map((id) => `“${esc(v.pieces.find(([k]) => k === id)?.[1] || id)}”`).join('; ')}. Đáp số: <strong>${v.pct ? `${fmt(v.answer * 100, 2)}% (${fmt(v.answer)})` : fmt(v.answer)}</strong>. ${esc(v.why)}</p>` : ''}
    </div>`;
  };

  const renderModelTab = () => {
    const seed = state.seeds.model;
    const m = modelMemo(seed);
    const body = spec.model.kind === 'tree11' ? renderTree11()
      : spec.model.kind === 'bayes21' ? renderBayes21()
        : renderFadedGeneric();
    return `${body}
      <div class="flex wrap gap-2 mt-2">
        <button type="button" class="btn btn-primary btn-sm" data-ss-check="model"${m.submitted && m.ok ? ' disabled' : ''}>Chốt bài tự dựng</button>
        <button type="button" class="btn btn-soft btn-sm" data-ss-hint="model">Mở gợi ý (tính có hỗ trợ)</button>
        <button type="button" class="btn btn-soft btn-sm" data-ss-sample="model">Xem lời giải mẫu</button>
        <button type="button" class="btn btn-secondary btn-sm" data-ss-next="model">Sinh biến thể mới chưa lộ →</button>
      </div>
      <div class="exercise-fb mt-2" data-ss-fb="model" aria-live="polite">
        ${m.feedback ? `<p class="${m.ok ? 'ok' : ''}">${m.ok ? `<strong>✓ Đúng ${m.assisted ? '(có hỗ trợ / luyện tập)' : '(tự giải độc lập lần đầu)'}:</strong> ` : '<strong>Cần chỉnh lại:</strong> '}${esc(m.feedback)}</p>` : ''}
      </div>`;
  };

  const renderErrorTab = () => {
    const idx = state.errIdx;
    const errCase = spec.errors[idx];
    const m = errMemo(idx);
    const vOrder = rotateIdx(`${lesson.code}-err-${idx}`, errCase.violations.length);
    return `<div data-ss-error>
      <div class="vl-chips mb-2" role="group" aria-label="Chọn tình huống tìm lỗi">
        ${spec.errors.map((c, i) => `<button type="button" class="sc-chip${i === idx ? ' is-active' : ''}" data-err-case="${i}" aria-pressed="${i === idx}">Ca sai ${i + 1}${state.errors[i]?.ok ? ' ✓' : ''}</button>`).join('')}
      </div>
      <p><strong>Đề bài cần thẩm định:</strong> ${esc(errCase.problem)}</p>
      <div class="worked-box mb-2">
        <p class="mb-1"><strong>Bài giải đề xuất của một sinh viên (có 1 chỗ sai hợp lý — hãy phát hiện):</strong></p>
        <ol class="lens-list mb-0">${errCase.steps.map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
      </div>
      <p class="mb-1"><strong>(a) Bước nào bắt đầu đưa vào lập luận/công thức sai?</strong></p>
      <div class="vl-chips mb-2" role="group" aria-label="Chọn bước sai">
        ${errCase.steps.map((_, i) => `<button type="button" class="sc-chip${String(m.badStep) === String(i) ? ' is-active' : ''}" data-err-step="${i}" aria-pressed="${String(m.badStep) === String(i)}">Bước ${i + 1}</button>`).join('')}
      </div>
      <p class="mb-1"><strong>(b) Giả định hoặc điều kiện toán học nào đã bị vi phạm?</strong></p>
      <div class="choices mb-2" role="group" aria-label="Chọn giả định bị vi phạm">
        ${vOrder.map((vIdx) => `<button type="button" class="choice${String(m.violation) === String(vIdx) ? ' is-active' : ''}" data-err-viol="${vIdx}" aria-pressed="${String(m.violation) === String(vIdx)}">${esc(errCase.violations[vIdx])}</button>`).join('')}
      </div>
      <div class="mb-2">
        <label for="err-fix-${lesson.id}"><strong>(c) Sửa lại cho đúng:</strong> ${esc(errCase.fixAsk)}</label>
        ${errCase.fixOptions
          ? `<div class="choices mt-1" role="group" aria-label="Chọn phương án sửa đúng">${errCase.fixOptions.map(([label], oIdx) => `<button type="button" class="choice${String(m.fixRaw) === String(oIdx) ? ' is-active' : ''}" data-err-fixopt="${oIdx}" aria-pressed="${String(m.fixRaw) === String(oIdx)}">${esc(label)}</button>`).join('')}</div>`
          : `<div class="flex wrap gap-2 items-center mt-1"><input id="err-fix-${lesson.id}" class="form-control font-mono" style="max-width:14em" type="text" data-err-fix value="${esc(m.fixRaw)}" placeholder="Nhập đáp số đúng">${errCase.unit ? `<span class="sv-hint">${esc(errCase.unit)}</span>` : ''}</div>`}
      </div>
      ${m.sampleShown ? `<p class="worked-box mb-2"><strong>Phân tích chuẩn (lượt này ghi nhận đã xem mẫu):</strong> Sai từ <strong>Bước ${errCase.badStep + 1}</strong> do: ${esc(errCase.violations[0])}. ${esc(errCase.explain)}</p>` : ''}
      <div class="flex wrap gap-2 mt-2">
        <button type="button" class="btn btn-primary btn-sm" data-ss-check="error"${m.submitted && m.ok ? ' disabled' : ''}>Chốt thẩm định lỗi</button>
        <button type="button" class="btn btn-soft btn-sm" data-ss-sample="error">Xem phân tích lỗi</button>
        <button type="button" class="btn btn-secondary btn-sm" data-err-case="${(idx + 1) % spec.errors.length}">Sang ca sai còn lại →</button>
      </div>
      <div class="exercise-fb mt-2" data-ss-fb="error" aria-live="polite">
        ${m.feedback ? `<p class="${m.ok ? 'ok' : ''}">${m.ok ? `<strong>✓ Phản biện chính xác ${m.assisted ? '(có hỗ trợ)' : '(độc lập)'}:</strong> ` : '<strong>Chưa khớp:</strong> '}${esc(m.feedback)}</p>` : ''}
      </div>
    </div>`;
  };

  const renderTransferTab = () => {
    const seed = state.seeds.transfer;
    const t = transferVariantFor(lesson.code, seed);
    const m = transferMemo(seed);
    return `<div data-ss-transfer>
      <p><strong>Chuyển giao S3 sang lĩnh vực mới (Biến thể #${seed + 1} · Không gợi sẵn công thức):</strong> ${esc(t.story)}</p>
      <div class="mb-2">
        <label for="ss-tr-${lesson.id}"><strong>${esc(t.ask)}</strong></label>
        <div class="flex wrap gap-2 items-center mt-1">
          <input id="ss-tr-${lesson.id}" class="form-control font-mono" style="max-width:14em" type="text" data-tr-in value="${esc(m.raw)}" placeholder="Nhập đáp số">
          ${t.unit ? `<span class="sv-hint">${esc(t.unit)}</span>` : ''}
        </div>
      </div>
      ${m.hintShown ? `<p class="lens-callout-box mb-2"><strong>Gợi ý (chuyển lượt này thành có hỗ trợ, không tính chuyển giao độc lập):</strong> ${esc(t.hint)}</p>` : ''}
      ${m.sampleShown ? `<p class="worked-box mb-2"><strong>Lời giải mẫu (dùng để học lại, không tính chuyển giao độc lập):</strong> Đáp số = <strong>${t.pct ? `${fmt(t.answer * 100, 2)}% (${fmt(t.answer)})` : fmt(t.answer)}</strong>. ${esc(t.why)}</p>` : ''}
      <div class="flex wrap gap-2 mt-2">
        <button type="button" class="btn btn-primary btn-sm" data-ss-check="transfer"${m.submitted && m.ok ? ' disabled' : ''}>Chốt bài chuyển giao S3</button>
        <button type="button" class="btn btn-soft btn-sm" data-ss-hint="transfer">Mở gợi ý (tính có hỗ trợ)</button>
        <button type="button" class="btn btn-soft btn-sm" data-ss-sample="transfer">Xem lời giải</button>
        <button type="button" class="btn btn-secondary btn-sm" data-ss-next="transfer">Đổi đề S3 mới chưa lộ →</button>
      </div>
      <div class="exercise-fb mt-2" data-ss-fb="transfer" aria-live="polite">
        ${m.feedback ? `<p class="${m.ok ? 'ok' : ''}">${m.ok ? `<strong>✓ Đúng ${m.assisted ? '(có hỗ trợ — hãy bấm Đổi đề S3 mới để chứng minh chuyển giao độc lập)' : '(chuyển giao độc lập trên bối cảnh mới)'}:</strong> ` : '<strong>Chưa đúng:</strong> '}${esc(m.feedback)}</p>` : ''}
      </div>
    </div>`;
  };

  const renderTeachAndRecallTab = (metrics) => {
    const tb = spec.teachBack;
    const tState = state.teach;
    const rf = metrics.recallFocus;
    return `<div data-ss-teach>
      <h5>A · Dạy lại bằng 2–3 câu cho người chưa học (Teach-back)</h5>
      <p>${esc(tb.prompt)}</p>
      <label for="ss-tb-${lesson.id}" class="sv-hint">Viết lời giải thích của riêng bạn trước (tiêu chí và mẫu đối chiếu chỉ mở SAU khi bạn nộp; tự đánh giá lưu riêng, không cộng điểm tự động theo độ dài hay từ khóa):</label>
      <textarea id="ss-tb-${lesson.id}" class="form-control mt-1" rows="3" data-tb-text placeholder="Viết 2–3 câu giải thích rõ bản chất, mẫu số/công thức và điều kiện áp dụng...">${esc(tState.text)}</textarea>
      <div class="flex wrap gap-2 mt-2">
        <button type="button" class="btn btn-primary btn-sm" data-tb-submit>Nộp lời giải thích để mở tiêu chí tự đối chiếu</button>
      </div>
      ${tState.warn ? `<p class="form-error mt-1" role="alert">${esc(tState.warn)}</p>` : ''}
      ${tState.submitted ? `<div class="worked-box mt-2" data-tb-rubric>
        <p class="mb-1"><strong>3 tiêu chí tự đối chiếu:</strong></p>
        <ol class="lens-list mb-2">${tb.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
        <p class="mb-2"><strong>Mẫu tham khảo (2–3 câu):</strong> ${esc(tb.sample)}</p>
        <p class="mb-1"><strong>Tự đánh giá trung thực mức độ khớp ý (lưu riêng, không nâng điểm thành thạo giả):</strong></p>
        <div class="vl-chips" role="group" aria-label="Tự đánh giá lời giải thích">
          ${[['partial', 'Còn thiếu ý / điều kiện'], ['solid', 'Đủ ý chính'], ['clear', 'Rõ cả bản chất & giới hạn']].map(([id, label]) => `<button type="button" class="sc-chip${tState.selfRate === id ? ' is-active' : ''}" data-tb-rate="${id}" aria-pressed="${tState.selfRate === id}">${label}</button>`).join('')}
        </div>
      </div>` : ''}

      <h5 class="mt-3">B · Kết nối Lịch nhớ lại Error DNA (D0 → D+1 → D+3 → D+7 → D+14 → D+30) &amp; Chỉ số Tử / Mẫu</h5>
      <div class="lens-callout-box mb-2" data-ss-schedule>
        <p class="mb-1"><strong>Trạng thái lịch ôn hiện tại:</strong> ${esc(rf.tag)}${rf.overdue ? ' · <strong>Đang quá hạn ôn!</strong>' : rf.due ? ' · <strong>Đến hạn ôn hôm nay!</strong>' : ''}</p>
        <p class="sv-hint mb-1"><strong>Trọng tâm nhiệm vụ mốc này:</strong> ${esc(rf.focus)}</p>
        <p class="sv-hint mb-2"><strong>Chu trình 6 mốc (dùng chung lịch Error DNA, không tạo lịch song song):</strong> D0 tự giải số mới → D+1 dựng lại từ trí nhớ → D+3 tìm lỗi → D+7 chuyển giao S3 → D+14 phối hợp kỹ năng → D+30 kiểm tra độc lập.</p>
        <button type="button" class="btn btn-secondary btn-sm" data-ss-tab="${rf.tab}">Mở ngay nhiệm vụ trọng tâm của mốc này →</button>
      </div>
      <div class="table-wrap">
        <table class="data-table" data-ss-metrics>
          <caption>Bảng theo dõi khả năng tự giải (tách rõ Tử / Mẫu, không đánh đồng chưa có dữ liệu với 0%)</caption>
          <thead><tr><th scope="col">Chỉ số tự lực</th><th scope="col">Giá trị (Tử / Mẫu)</th></tr></thead>
          <tbody>
            <tr><th scope="row">Đúng độc lập ngay lần đầu (đề mới không trợ giúp)</th><td>${esc(metrics.firstIndep.text)}</td></tr>
            <tr><th scope="row">Đúng có hỗ trợ / chỉ mở xem mẫu</th><td>${metrics.assistedCorrect} lượt có hỗ trợ · ${state.sampleOnlyCount} lượt mở mẫu</td></tr>
            <tr><th scope="row">Chuyển giao bối cảnh mới (S3 độc lập)</th><td>${esc(metrics.transfer.text)}</td></tr>
            <tr><th scope="row">Ôn nhớ lại đúng độc lập / lượt ôn đã làm</th><td>${esc(metrics.recall.text)}</td></tr>
            <tr><th scope="row">Mục đến hạn chưa làm</th><td>${esc(metrics.recall.dueText)}</td></tr>
            <tr><th scope="row">Lỗi lặp cùng kỹ năng (≥ 2 lần)</th><td>${metrics.repeatedErrors.length ? esc(metrics.repeatedErrors.map(([c, n]) => `${c} (${n} lần)`).join(', ')) : '0 lỗi lặp'}</td></tr>
          </tbody>
        </table>
      </div>
    </div>`;
  };

  const TABS = [
    ['model', '1. Tự dựng từ vùng trống'],
    ['error', '2. Tìm lỗi (2 ca)'],
    ['transfer', '3. Chuyển giao S3 mới'],
    ['teach', '4. Dạy lại & Lịch D0–D30']
  ];

  const draw = (focusSelector = '') => {
    const todayKey = toLocalDateKey(clock());
    const progress = hasBrowserApi() ? getStudentProgress(user.id) : null;
    const attempts = progress?.lens?.attempts || [];
    const schedule = progress?.lens?.schedules?.[lesson.objectiveId] || null;
    const metrics = computeSelfMetrics({ attempts, schedule, selfLog: state.log, lessonId: lesson.id, todayKey });

    host.innerHTML = `<section class="fd-pre mb-3" aria-labelledby="ss-title-${lesson.id}">
      <div class="flex wrap justify-between items-center gap-2">
        <h4 id="ss-title-${lesson.id}" class="m-0">Tự giải &amp; Phản biện độc lập: ${esc(spec.title)}</h4>
        <span class="badge badge-muted" data-ss-badge>Độc lập lần đầu: ${esc(metrics.firstIndep.text)}</span>
      </div>
      <p class="sv-hint mt-1 mb-2">Rút dần khung gợi ý để bạn tự dựng mô hình, bắt lỗi lập luận sai, chuyển giao sang bối cảnh mới và dạy lại bằng lời.</p>
      <div class="n-tabs mb-2" role="tablist" aria-label="Bốn hoạt động tự lực 04L">
        ${TABS.map(([id, label]) => `<button type="button" role="tab" class="sc-chip${state.tab === id ? ' is-active' : ''}" data-ss-tab="${id}" aria-selected="${state.tab === id}">${esc(label)}</button>`).join('')}
      </div>
      ${state.tab === 'model' ? renderModelTab()
        : state.tab === 'error' ? renderErrorTab()
          : state.tab === 'transfer' ? renderTransferTab()
            : renderTeachAndRecallTab(metrics)}
    </section>`;
    if (focusSelector) host.querySelector(focusSelector)?.focus({ preventScroll: true });
  };

  /* ---------- Sự kiện ủy quyền duy nhất trên host ---------- */

  host.onclick = (e) => {
    const tabBtn = e.target.closest('[data-ss-tab]');
    if (tabBtn) { state.tab = tabBtn.dataset.ssTab; save(); draw(`[data-ss-tab="${state.tab}"]`); return; }

    // 1.1 blank tree controls
    const ordBtn = e.target.closest('[data-t11-order]');
    if (ordBtn) { modelMemo().order = ordBtn.dataset.t11Order; save(); draw(`[data-t11-order="${ordBtn.dataset.t11Order}"]`); return; }
    if (e.target.closest('[data-t11-add]')) {
      const v = modelVariantFor('1.1', state.seeds.model);
      const m = modelMemo();
      if (m.rows.length < 8) m.rows.push({ a: v.a1, b: v.b1, count: '' });
      save(); draw(`[data-t11-cnt="${m.rows.length - 1}"]`); return;
    }
    const delBtn = e.target.closest('[data-t11-del]');
    if (delBtn) {
      const m = modelMemo();
      m.rows.splice(Number(delBtn.dataset.t11Del), 1);
      save(); draw('[data-t11-add]'); return;
    }

    // 2.1 orientation toggle
    const b21Ord = e.target.closest('[data-b21-orient]');
    if (b21Ord) { modelMemo().orientation = b21Ord.dataset.b21Orient; save(); draw(`[data-b21-orient="${b21Ord.dataset.b21Orient}"]`); return; }

    // Generic faded piece toggle
    const pieceBtn = e.target.closest('[data-faded-piece]');
    if (pieceBtn) {
      const id = pieceBtn.dataset.fadedPiece;
      const m = modelMemo();
      m.pieces = m.pieces.includes(id) ? m.pieces.filter((x) => x !== id) : [...m.pieces, id];
      save(); draw(`[data-faded-piece="${id}"]`); return;
    }

    // Spot-the-error selectors
    const errCaseBtn = e.target.closest('[data-err-case]');
    if (errCaseBtn) { state.errIdx = Number(errCaseBtn.dataset.errCase); save(); draw(`[data-err-case="${state.errIdx}"]`); return; }
    const errStepBtn = e.target.closest('[data-err-step]');
    if (errStepBtn) { errMemo().badStep = Number(errStepBtn.dataset.errStep); save(); draw(`[data-err-step="${errStepBtn.dataset.errStep}"]`); return; }
    const errViolBtn = e.target.closest('[data-err-viol]');
    if (errViolBtn) { errMemo().violation = Number(errViolBtn.dataset.errViol); save(); draw(`[data-err-viol="${errViolBtn.dataset.errViol}"]`); return; }
    const errFixOpt = e.target.closest('[data-err-fixopt]');
    if (errFixOpt) { errMemo().fixRaw = Number(errFixOpt.dataset.errFixopt); save(); draw(`[data-err-fixopt="${errFixOpt.dataset.errFixopt}"]`); return; }

    // Hint / Sample / Next variant
    const hintBtn = e.target.closest('[data-ss-hint]');
    if (hintBtn) {
      const kind = hintBtn.dataset.ssHint;
      const m = kind === 'transfer' ? transferMemo() : modelMemo();
      m.assisted = true; m.hintShown = true;
      save(); draw(`[data-ss-hint="${kind}"]`); return;
    }
    const sampleBtn = e.target.closest('[data-ss-sample]');
    if (sampleBtn) {
      const kind = sampleBtn.dataset.ssSample;
      const m = kind === 'transfer' ? transferMemo() : kind === 'error' ? errMemo() : modelMemo();
      if (!m.sampleShown) state.sampleOnlyCount += 1;
      m.assisted = true; m.sampleShown = true;
      save(); draw(`[data-ss-sample="${kind}"]`); return;
    }
    const nextBtn = e.target.closest('[data-ss-next]');
    if (nextBtn) {
      const kind = nextBtn.dataset.ssNext;
      state.seeds[kind] = (state.seeds[kind] || 0) + 1;
      // Làm sạch biến thể mới để cho phép chứng minh độc lập
      if (kind === 'model') delete state.models[state.seeds.model];
      if (kind === 'transfer') delete state.transfers[state.seeds.transfer];
      save(); draw(`[data-ss-next="${kind}"]`); return;
    }

    // Check / Submit (chống bấm chốt hai lần trên biến thể đã hoàn thành)
    const checkBtn = e.target.closest('[data-ss-check]');
    if (checkBtn) {
      const kind = checkBtn.dataset.ssCheck;
      if (kind === 'model') {
        const seed = state.seeds.model;
        const m = modelMemo(seed);
        if (m.submitted && m.ok) return;
        const v = modelVariantFor(lesson.code, seed);
        const res = spec.model.kind === 'tree11' ? diagnoseBlankTree11(v, m.rows, m.eventRaw)
          : spec.model.kind === 'bayes21' ? diagnoseFraudTable21(v, m.orientation, m.cells, m.denomRaw, m.postRaw)
            : diagnoseFadedModel(v, m.pieces, m.calcRaw);
        if (res.status === 'blank' || res.status === 'format') {
          m.feedback = res.message; m.ok = false;
          save(); draw('[data-ss-check="model"]'); return;
        }
        m.submitted = true;
        m.tries += 1;
        m.ok = Boolean(res.ok);
        m.feedback = res.ok ? res.summary : res.message;
        recordOutcome({ kind: 'model', seed, ok: m.ok, assisted: m.assisted || m.tries > 1, errorCode: res.errorCode || '', detail: m.feedback, isTransfer: false });
        if (!m.ok) m.assisted = true;
        save(); draw('[data-ss-fb="model"]'); return;
      }

      if (kind === 'error') {
        const idx = state.errIdx;
        const m = errMemo(idx);
        if (m.submitted && m.ok) return;
        const res = diagnoseSpotError(spec.errors[idx], m.badStep, m.violation, m.fixRaw);
        if (res.status === 'blank' || res.status === 'format') {
          m.feedback = res.message; m.ok = false;
          save(); draw('[data-ss-check="error"]'); return;
        }
        m.submitted = true;
        m.tries += 1;
        m.ok = Boolean(res.ok);
        m.feedback = res.ok ? res.summary : res.message;
        recordOutcome({ kind: 'error', seed: idx, ok: m.ok, assisted: m.assisted || m.tries > 1, errorCode: res.errorCode || '', detail: m.feedback, isTransfer: false });
        if (!m.ok) m.assisted = true;
        save(); draw('[data-ss-fb="error"]'); return;
      }

      if (kind === 'transfer') {
        const seed = state.seeds.transfer;
        const m = transferMemo(seed);
        if (m.submitted && m.ok) return;
        const t = transferVariantFor(lesson.code, seed);
        const res = gradeNumericStep(t, m.raw);
        if (res.status === 'blank' || res.status === 'format') {
          m.feedback = res.message; m.ok = false;
          save(); draw('[data-ss-check="transfer"]'); return;
        }
        m.submitted = true;
        m.tries += 1;
        m.ok = Boolean(res.ok);
        m.feedback = res.ok ? t.why : res.why;
        recordOutcome({ kind: 'transfer', seed, ok: m.ok, assisted: m.assisted || m.tries > 1, errorCode: res.errorCode || '', detail: m.feedback, isTransfer: true });
        if (!m.ok) m.assisted = true;
        save(); draw('[data-ss-fb="transfer"]'); return;
      }
    }

    // Teach-back submit & self-rate
    if (e.target.closest('[data-tb-submit]')) {
      const txt = state.teach.text.trim();
      if (txt.length < 15) {
        state.teach.warn = 'Hãy viết ít nhất 2 câu giải thích đầy đủ bằng lời của bạn trước khi mở tiêu chí đối chiếu.';
        save(); draw('[data-tb-text]'); return;
      }
      state.teach.warn = '';
      state.teach.submitted = true;
      save(); draw('[data-tb-rate="solid"]'); return;
    }
    const rateBtn = e.target.closest('[data-tb-rate]');
    if (rateBtn) {
      state.teach.selfRate = rateBtn.dataset.tbRate;
      save(); draw(`[data-tb-rate="${state.teach.selfRate}"]`);
    }
  };

  host.oninput = (e) => {
    const t = e.target;
    if (t.matches('[data-t11-cnt]')) { modelMemo().rows[Number(t.dataset.t11Cnt)].count = t.value; }
    else if (t.matches('[data-t11-ev]')) { modelMemo().eventRaw = t.value; }
    else if (t.matches('[data-b21-cell]')) { modelMemo().cells[Number(t.dataset.b21Cell)] = t.value; }
    else if (t.matches('[data-b21-den]')) { modelMemo().denomRaw = t.value; }
    else if (t.matches('[data-b21-post]')) { modelMemo().postRaw = t.value; }
    else if (t.matches('[data-faded-calc]')) { modelMemo().calcRaw = t.value; }
    else if (t.matches('[data-err-fix]')) { errMemo().fixRaw = t.value; }
    else if (t.matches('[data-tr-in]')) { transferMemo().raw = t.value; }
    else if (t.matches('[data-tb-text]')) { state.teach.text = t.value; state.teach.warn = ''; }
    else return;
    save();
  };

  host.onchange = (e) => {
    const t = e.target;
    if (t.matches('[data-t11-c1]')) {
      const m = modelMemo();
      const row = m.rows[Number(t.dataset.t11C1)];
      if (m.order !== 'attrB_first') row.a = t.value; else row.b = t.value;
      save();
    } else if (t.matches('[data-t11-c2]')) {
      const m = modelMemo();
      const row = m.rows[Number(t.dataset.t11C2)];
      if (m.order !== 'attrB_first') row.b = t.value; else row.a = t.value;
      save();
    }
  };

  draw();
  return { draw, getState: () => state };
}
