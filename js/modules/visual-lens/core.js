/**
 * Visual Lens — lõi thuần (không DOM): higher-order functions, đọc đáp số, chấm trường, RNG.
 */
import { createSeededRng } from '../lens-math.js';

export { createSeededRng };

/**
 * Parse câu trả lời số của người học: hỗ trợ dấu phẩy thập phân tiếng Việt ("0,14"),
 * phân số ("1/6"), và ký hiệu phần trăm ("14%" -> 14 nếu expectedAsPercent, hoặc 0.14 nếu chuẩn hóa).
 */
export function parseNumericAnswer(raw, { expectPercent = false } = {}) {
  if (raw == null) return null;
  // Khoảng trắng chỉ được đứng cạnh / và %, sau dấu âm, hoặc ngăn nhóm ba chữ số ("12 000"); "1 5" không phải 15.
  const cleaned = String(raw).trim().replace(/−/g, '-').replace(/\s*([/%])\s*/g, '$1').replace(/^-\s+/, '-')
    .replace(/^(-?[1-9]\d{0,2})((?:\s\d{3})+)(?=[.,]\d+$|$)/, (_, head, rest) => head + rest.replace(/\s/g, '')).replace(/,/g, '.');
  if (!cleaned) return null;
  const hasPct = cleaned.endsWith('%');
  const core = hasPct ? cleaned.slice(0, -1) : cleaned;
  let val = NaN;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(core)) {
    const [num, den] = core.split('/').map(Number);
    if (den !== 0) val = num / den;
  } else if (/^-?\d+(\.\d+)?$/.test(core)) {
    val = Number(core);
  }
  if (!Number.isFinite(val)) return null;
  if (hasPct && !expectPercent) return val / 100;
  return val;
}

/** HOF: nhận hàm thử nghiệm `runTrial(rng, index)` và trả mảng kết quả. */
export function simulateTrials(count, runTrial, rng = Math.random) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 100000
    || typeof runTrial !== 'function' || typeof rng !== 'function') {
    throw new TypeError('Tham số mô phỏng không hợp lệ.');
  }
  return Array.from({ length: count }, (_, index) => runTrial(rng, index));
}

/** HOF: đếm phần tử thỏa predicate. */
export const countWhere = (items, predicate) =>
  items.reduce((sum, item, index) => sum + Number(Boolean(predicate(item, index))), 0);

/** HOF trả closure so sánh số với dung sai tuyệt đối hoặc tương đối. */
export const createRatioChecker = ({ abs = 0.0015, rel = 0.002 } = {}) =>
  (actual, expected) => Number.isFinite(actual) && Number.isFinite(expected)
    && Math.abs(actual - expected) <= Math.max(abs, rel * Math.abs(expected));

const UNDEFINED_WORDS = /^(kxđ|kxd|không xác định|khong xac dinh|undefined)$/i;
const sameSet = (a, b) => a.length === b.length && a.every((v) => b.includes(v));

/** Bộ chấm theo loại trường; thêm loại mới chỉ cần thêm một callback. */
const checkNumber = (field, raw, expected) => (expected === null
  ? UNDEFINED_WORDS.test(String(raw ?? '').trim())
  : createRatioChecker(field.tolerance)(parseNumericAnswer(raw), expected));
const FIELD_CHECKS = {
  number: checkNumber,
  count: checkNumber,
  choice: (field, raw, expected) => raw === expected,
  set: (field, raw, expected) => Array.isArray(raw) && sameSet(raw, expected)
};

/**
 * HOF: nhận danh sách trường của một spec, trả hàm chấm `(responses, result, params)`.
 * Đáp án luôn tính từ cùng kết quả mô hình đang vẽ, không lưu cứng.
 */
export const createFieldEvaluator = (fields) => (responses, result, params) =>
  fields.map((field) => {
    const expected = field.answer(result, params);
    const type = field.type || 'number';
    return { key: field.key, label: field.label, expected, ok: FIELD_CHECKS[type](field, responses[field.key], expected) };
  });

/** HOF: dựng registry id → spec bằng reduce, chặn id trùng và spec thiếu phần bắt buộc. */
export const buildRegistry = (...groups) => groups.flat().reduce((registry, spec) => {
  const complete = spec.id && typeof spec.model === 'function' && typeof spec.view === 'function'
    && spec.fields?.length && spec.observe;
  if (!complete) throw new Error(`Spec thiếu thành phần: ${spec.id}`);
  if (registry[spec.id]) throw new Error(`Spec trùng id: ${spec.id}`);
  return { ...registry, [spec.id]: spec };
}, {});

/** Giá trị mặc định của mọi điều khiển. */
export const defaultParams = (spec) =>
  Object.fromEntries((spec.controls || []).map((c) => [c.key, Array.isArray(c.value) ? [...c.value] : c.value]));

/** Chỉ nhận tham số đã lưu nếu đúng khóa, đúng kiểu và trong miền của điều khiển (chống dữ liệu hỏng). */
const ACCEPTS = {
  range: (c, v) => Number.isFinite(v) && v >= c.min && v <= c.max,
  select: (c, v) => c.options.some(([o]) => o === v),
  hidden: (c, v) => c.options.some(([o]) => o === v),
  pick: (c, v) => Array.isArray(v) && v.every((x) => c.options.some(([o]) => o === x))
};
export const restoreParams = (spec, saved) => (spec.controls || []).reduce(
  (params, c) => (ACCEPTS[c.type](c, saved?.[c.key]) ? { ...params, [c.key]: saved[c.key] } : params),
  defaultParams(spec)
);

export const range = (key, label, min, max, step, value) => ({ type: 'range', key, label, min, max, step, value });
export const select = (key, label, options, value = options[0][0]) => ({ type: 'select', key, label, options, value });
export const pick = (key, label, options, value = []) => ({ type: 'pick', key, label, options, value });
/** Tham số của đề không có ô điều khiển (ví dụ bối cảnh), vẫn được lưu và rút ngẫu nhiên. */
export const hidden = (key, options, value = options[0][0]) => ({ type: 'hidden', key, label: '', options, value });
