/**
 * 04L · Chỉ mục hợp nhất đặc tả Tự giải, Tìm lỗi (2 ca/bài), Chuyển giao S3 và Dạy lại cho đủ 8 chương, 42 bài học.
 */
import { SELF_SPECS_1, TREE11_VARIANTS, BAYES21_VARIANTS } from './self-specs-1.js';
import { SELF_SPECS_2 } from './self-specs-2.js';

export { TREE11_VARIANTS, BAYES21_VARIANTS };

export const SELF_SPECS = {
  ...SELF_SPECS_1,
  ...SELF_SPECS_2
};

export function modelVariantFor(code, seed = 0) {
  const spec = SELF_SPECS[code];
  if (!spec) return null;
  const m = spec.model;
  if (m.kind === 'tree11' || m.kind === 'bayes21') {
    return m.variants[((seed % m.variants.length) + m.variants.length) % m.variants.length];
  }
  return m.variants(seed);
}

export function transferVariantFor(code, seed = 0) {
  const spec = SELF_SPECS[code];
  return spec?.transfer ? spec.transfer(seed) : null;
}
