/** Chẩn đoán: chỉ gán lỗi khi câu trả lời khớp đúng một cách làm sai đã biết; còn lại hỏi thêm một câu phân biệt. */

/** Lỗi dùng chung cho mọi bài; mỗi bài bổ sung lỗi riêng. dim theo K/C/T của repo. */
export const COMMON_ERRORS = {
  arith: { dim: 'K', label: 'Tính hoặc bấm nhầm', did: 'Chọn đúng số và đúng công thức, nhưng tính hoặc bấm nhầm' },
  unit: { dim: 'K', label: 'Nhầm phần trăm với số thập phân', did: 'Đổi giữa phần trăm và số thập phân bị lệch 100 lần' },
  K: { dim: 'K', label: 'Đọc dữ kiện hoặc tính chưa đúng', did: 'Đọc nhầm dữ kiện trong đề' },
  C: { dim: 'C', label: 'Hiểu chưa đúng khái niệm', did: 'Hiểu câu hỏi theo nghĩa khác' },
  T: { dim: 'T', label: 'Vận dụng chưa đúng điều kiện', did: 'Dùng công thức chưa đúng lúc' },
  unsure: { dim: '', label: 'Chưa đủ căn cứ để gọi tên lỗi', did: 'Tôi không nhớ rõ hoặc làm cách khác' }
};

const unique = (list) => list.filter((x, i) => list.findIndex((y) => y.code === x.code) === i);

/** HOF: cùng một `compare` với bộ chấm, để “khớp” luôn có một nghĩa. */
export const createDiagnoser = (compare) => (step, graded) => {
  if (graded.option) return { code: graded.option.code || step.dim, certain: true, evidence: 'choice', why: graded.option.why || '' };
  const known = step.wrongs || [];
  const hits = unique(known.filter((w) => compare(graded.value, w.value, step)));
  if (hits.length === 1) return { code: hits[0].code, certain: true, evidence: 'value', why: hits[0].why };
  if (!hits.length && step.pct && [100, 0.01].some((k) => compare(graded.value * k, step.answer, step))) {
    return { code: 'unit', certain: true, evidence: 'value', why: 'Đáp số lệch đúng 100 lần: đã viết lẫn phần trăm và số thập phân.' };
  }
  return { code: 'unsure', certain: false, evidence: 'none', why: '' };
};

/** Các cách làm để hỏi lại khi chưa rõ nguyên nhân. */
export const probesFor = (step) => {
  const known = step.wrongs || [];
  return unique([
    ...(known.length ? known.map(({ code, did }) => ({ code, did })) : ['K', 'C', 'T'].map((code) => ({ code, did: COMMON_ERRORS[code].did }))),
    ...['arith', 'unsure'].map((code) => ({ code, did: COMMON_ERRORS[code].did }))
  ]);
};
