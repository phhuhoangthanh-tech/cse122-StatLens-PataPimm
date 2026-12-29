/**
 * Logic thuần của thí nghiệm hai chế độ (Khám phá / Tự kiểm tra), không đụng DOM.
 * Spec có thêm khóa `lab`: { views, say, track, task, solve, good, same, adjust }.
 */
import { parseNumericAnswer, createRatioChecker } from './core.js';

const UNDEFINED_WORDS = /^(kxđ|kxd|không xác định|khong xac dinh|undefined)$/i;

/** Số đếm: chỉ nhận số nguyên trong [0; max]. Không nhận %, phân số, số thập phân, chữ kèm theo. */
export function parseCount(raw, max = Infinity) {
  const text = String(raw ?? '').trim().replace(/^([1-9]\d{0,2})((?:[. ]\d{3})+)$/, (_, head, rest) => head + rest.replace(/[. ]/g, ''));
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  return value <= max ? value : null;
}

/** Đọc một ô: { value } hoặc { problem } khi chưa đủ để chấm. Lỗi nhập không bao giờ thành lượt sai. */
const READERS = {
  set: (field, raw) => (raw?.length ? { value: raw } : { problem: 'Chọn ít nhất một miền.' }),
  choice: (field, raw) => (raw ? { value: raw } : { problem: 'Chọn một phương án.' }),
  count: (field, raw, r, p) => {
    const max = field.max(r, p);
    const value = parseCount(raw, max);
    return value === null ? { problem: `Nhập số nguyên từ 0 đến ${max}, không kèm %, phân số hay chữ.` } : { value };
  },
  number: (field, raw) => {
    if (UNDEFINED_WORDS.test(String(raw ?? '').trim())) return { value: null };
    const value = parseNumericAnswer(raw);
    if (value === null) return { problem: 'Nhập một số, ví dụ 0,25; 1/4 hoặc 25%.' };
    if (field.share !== false && (value < 0 || value > 1 + 1e-9)) return { problem: 'Xác suất nằm từ 0 đến 1. Nếu tính theo phần trăm, hãy thêm dấu %.' };
    return { value };
  }
};
const typeOf = (field, expected) => (field.type === 'count' && expected === null ? 'number' : field.type || 'number');

/** Tập miền so theo phần tử, không theo thứ tự bấm. */
export const compareSets = (picked, right) => ({
  hit: right.filter((v) => picked.includes(v)),
  missing: right.filter((v) => !picked.includes(v)),
  extra: picked.filter((v) => !right.includes(v))
});

const sameNumber = createRatioChecker();
// Đáp số 0 phải là 0: sai số tương đối không có nghĩa ở đây, “0,001” là một câu trả lời khác.
const matches = (value, expected) => (expected === null || value === null ? expected === value
  : Math.abs(expected) < 1e-12 ? Math.abs(value) < 1e-12 : sameNumber(value, expected));

/**
 * HOF: từ spec tạo hàm chấm (responses, result, params) → { problems } hoặc { verdicts }.
 * Còn một ô chưa đọc được thì không chấm ô nào.
 */
export const createLabGrader = (spec) => (responses, r, p) => {
  const read = spec.fields.map((field) => {
    const expected = field.answer(r, p);
    return { field, expected, ...READERS[typeOf(field, expected)](field, responses[field.key], r, p) };
  });
  const problems = read.filter((x) => x.problem).map(({ field, problem }) => ({ key: field.key, problem }));
  if (problems.length) return { problems };
  return {
    problems,
    verdicts: read.map(({ field, value, expected }) => {
      const base = { key: field.key, type: field.type || 'number', value, expected };
      if (field.type === 'set') {
        const parts = compareSets(value, expected);
        return { ...base, parts, ok: !parts.missing.length && !parts.extra.length };
      }
      if (field.type === 'choice') return { ...base, ok: value === expected };
      const ok = field.type === 'count' && expected !== null ? value === expected : matches(value, expected);
      const near = ok || value === null ? null : (field.near?.(r, p) || []).find(([v]) => Number.isFinite(v) && sameNumber(value, v) && !matches(v, expected));
      return { ...base, ok, near: near?.[1] || '' };
    })
  };
};

/** Hai bộ tham số là cùng một đề khi trùng các khóa quyết định đáp số. */
export const taskKey = (spec, params) => JSON.stringify((spec.lab.same || spec.controls.filter((c) => !c.when || c.when(params)).map((c) => c.key)).map((k) => (Array.isArray(params[k]) ? [...params[k]].sort() : params[k])));

const DRAWS = {
  range: (c, rng) => Number((c.min + Math.floor(rng() * (Math.round((c.max - c.min) / c.step) + 1)) * c.step).toFixed(6)),
  select: (c, rng) => c.options[Math.floor(rng() * c.options.length)][0],
  pick: (c, rng) => c.options.map(([v]) => v).filter(() => rng() < 0.4)
};
DRAWS.hidden = DRAWS.select;

/** Rút đề hợp lệ, chưa nằm trong `seen`. Mô hình tự từ chối tham số sai; `good` loại đề tầm thường. */
export function drawTask(spec, rng, seen = []) {
  const drawOne = () => {
    const params = Object.fromEntries(spec.controls.map((c) => [c.key, DRAWS[c.type](c, rng)]));
    // Miền phụ thuộc tham số khác (vd phần giao theo bối cảnh): rút lại trong đúng miền.
    spec.controls.filter((c) => c.bounds).forEach((c) => { const [min, max] = c.bounds(params); params[c.key] = DRAWS.range({ ...c, min, max }, rng); });
    return params;
  };
  const tries = Array.from({ length: 400 }, drawOne);
  const usable = (params) => {
    try { const r = spec.model(params); return !spec.lab.good || spec.lab.good(r, params); } catch { return false; }
  };
  return tries.find((params) => usable(params) && !seen.includes(taskKey(spec, params))) || tries.find(usable);
}
