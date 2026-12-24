/** V10.1 — rubric K (tính), C (hiểu), T (dùng) cho bài S2/S3 và điểm sửa lỗi theo từng loại. */
import part1 from './s-rubric-data-1.js';
import part2 from './s-rubric-data-2.js';
import part3 from './s-rubric-data-3.js';

export const S_RUBRIC = { ...part1, ...part2, ...part3 };

export const DIMENSIONS = {
  K: { label: 'Tính và đọc dữ kiện', errorType: 'Sai phép tính', advice: 'Dựng lại nhóm, công thức và phép tính.' },
  C: { label: 'Hiểu bản chất', errorType: 'Sai suy luận', advice: 'Số có thể đúng nhưng lý do chưa đúng. Đọc lại hình và giải thích bằng lời.' },
  T: { label: 'Vận dụng và quyết định', errorType: 'Sai điều kiện áp dụng', advice: 'Xem lại lúc nào mô hình dùng được và con số dẫn tới quyết định gì.' }
};

export const dimensionOf = (field) => field.dim || (field.options ? 'T' : 'K');

/** Đổi chỗ đáp án theo mã bài: cố định giữa các lần mở, đáp án đúng không luôn đứng đầu. */
export const rotate = (list, by) => list.map((_, i) => list[(i + by) % list.length]);

/** Trả về bản sao của bài S kèm hai câu C, T; bài không có rubric được giữ nguyên. */
export function withRubric(code, item, slot) {
  const data = S_RUBRIC[code]?.[slot];
  if (!data || item?.kind !== 'constructed') return item;
  const seed = [...`${code}${slot}`].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const extra = data.map(([label, answer, ...others], i) => {
    const dim = i ? 'T' : 'C';
    return { id: `rb${dim}`, dim, label, answer, options: rotate([answer, ...others], (seed + i) % 3), misconceptionId: '' };
  });
  return { ...item, fields: [...item.fields, ...extra] };
}

/** { K, C, T }: true đạt, false chưa đạt, null không được hỏi. */
export function rubricOf(results) {
  return Object.fromEntries(Object.keys(DIMENSIONS).map((dim) => {
    const asked = results.filter((r) => dimensionOf(r.field) === dim);
    return [dim, asked.length ? asked.every((r) => r.ok) : null];
  }));
}

export const failedDimensions = (rubric) => Object.keys(DIMENSIONS).filter((d) => rubric?.[d] === false);

/** Ví dụ và bước phải xem lại cho một loại lỗi. */
export function repairTarget(code, dim) {
  const [example, step] = S_RUBRIC[code].fix[dim];
  return { dim, example, step };
}

/** Lỗi còn mở của một bài: lượt làm bài S có rubric gần nhất còn sai. `attempts` xếp mới nhất trước. */
export function pendingRepair(code, lessonId, attempts = []) {
  const last = attempts.find((a) => a.lessonId === lessonId && a.rubric);
  const [dim] = failedDimensions(last?.rubric);
  return dim ? repairTarget(code, dim) : null;
}

export const DIAGNOSIS_LABELS = {
  open: 'Cần sửa',
  reopened: 'Sai lại sau khi đã làm đúng: mở lại',
  practice: 'Đã làm đúng khi có hỗ trợ hoặc làm lại: còn chờ bài mới làm một mình',
  fresh_pass: 'Đã làm đúng một mình trên bài khác (chưa phải bằng chứng nhớ lâu)'
};

/**
 * Trạng thái từng loại lỗi K/C/T của từng bài, suy ra từ lịch sử lượt làm (không thêm dữ liệu lưu).
 * `attempts` xếp mới nhất trước. Sửa được một loại không đóng các loại còn lại.
 */
export function diagnoses(attempts = []) {
  const byKey = [...attempts].reverse().filter((a) => a.rubric).reduce((all, a) => Object.keys(DIMENSIONS).reduce((acc, dim) => {
    const key = `${a.lessonId}|${dim}`;
    const prev = acc[key];
    if (a.rubric[dim] === false) {
      const again = prev && (prev.state === 'fresh_pass' || prev.state === 'reopened');
      return { ...acc, [key]: { lessonId: a.lessonId, dim, state: again ? 'reopened' : 'open', evidence: a, fails: (prev?.fails || 0) + 1 } };
    }
    if (a.rubric[dim] !== true || !prev || prev.state === 'fresh_pass') return acc;
    const otherTask = a.questionId !== prev.evidence.questionId || a.variantId !== prev.evidence.variantId;
    return { ...acc, [key]: { ...prev, state: otherTask && a.wasIndependent ? 'fresh_pass' : 'practice', passed: a } };
  }, all), {});
  return Object.values(byKey);
}
