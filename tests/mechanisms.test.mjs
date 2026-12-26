// Chạy: node --test tests/mechanisms.test.mjs — số kiểm chứng tính tay hoặc bằng công thức khác với mã hình.
import { plot } from '../js/modules/visual-lens/svg.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MECHANISMS, stageText, choices } from '../js/modules/curriculum/mechanisms/index.js';
import { regressionIntervals, wilson, coverage, welch, alarms } from '../js/modules/curriculum/mechanisms/ch6-8.js';
import { simulations, shareAbove } from '../js/modules/curriculum/mechanisms/ch3-5.js';
import { fit, mean, variance } from '../js/modules/curriculum/mechanisms/kit.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const lessons = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons);
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} khác ${b}`);
const plain = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('41 bài có hình cơ chế riêng: 4 bước khác nhau, có chữ tương đương, không NaN ở mọi vị trí thanh trượt', () => {
  assert.deepEqual(lessons.map((l) => l.code).filter((c) => !MECHANISMS[c]), ['1.3']);
  const seen = new Set();
  Object.entries(MECHANISMS).forEach(([code, m]) => {
    const xs = m.in ? [m.in.min, m.in.value, m.in.max] : [undefined];
    xs.forEach((x) => {
      const views = [0, 1, 2, 3].map((at) => m.view(at, x));
      assert.equal(new Set(views).size, 4, `${code}: có hai bước vẽ giống nhau (x = ${x})`);
      views.forEach((html, at) => {
        assert.doesNotMatch(html + stageText(m, at, x), /NaN|undefined|Infinity/, `${code} bước ${at + 1}, x = ${x}`);
        assert.match(html, /aria-label="[^"]{8,}"/, code);
        assert.match(html, /<table|vl-legend/, `${code} bước ${at + 1}: thiếu bảng hoặc chú giải số`);
        if (x === m.in?.value) { assert.ok(!seen.has(html), `${code} bước ${at + 1}: trùng hình bài khác`); seen.add(html); }
      });
    });
    assert.equal(new Set(choices(code, m)).size, 4, code);
    assert.equal(m.guide.length, 3, code);
    assert.match(stageText(m, 3, m.in?.value), /^(Phá|Đổi|Thêm|Trường hợp biên)/, `${code}: bước 4 phải thay một điều kiện`);
  });
});

test('Số ô trong lưới khớp dữ kiện của case', () => {
  const count = (code, at, name) => Number(plain(MECHANISMS[code].view(at)).match(new RegExp(`${name}: (\\d+)`))[1]);
  assert.equal((count('1.1', 1, 'Trả trước, hủy') + count('1.1', 1, 'Khi nhận, hủy')) / 200, 0.145);
  assert.equal(count('1.2', 2, 'Không A, không B'), 60 - (30 + 25 - 12));
  assert.equal(count('1.6', 1, 'Thiếu sáng, lỗi') / (count('1.6', 1, 'Thiếu sáng, lỗi') + count('1.6', 1, 'Thiếu sáng, đúng')), 40 / 200);
  assert.deepEqual([count('1.7', 3, 'Cả hai hỏng') + count('1.7', 3, 'Chỉ máy 1 hỏng'), count('1.7', 3, 'Cả hai hỏng') + count('1.7', 3, 'Chỉ máy 2 hỏng')], [10, 20]);
  near(count('2.1', 2, 'Rác bị cờ') / 39, 90 / 585, 1e-12);
  near(count('2.1', 3, 'Rác bị cờ') / 30, 900 / 1350, 1e-12);
  const tbl = (at) => ['Nhanh, thành công', 'Nhanh, lỗi', 'Chậm, thành công', 'Chậm, lỗi'].map((n) => count('2.4', at, n));
  const [p, q] = [tbl(0), tbl(3)];
  assert.deepEqual([p[0] + p[1], p[1] + p[3]], [q[0] + q[1], q[1] + q[3]]);
  assert.notDeepEqual(p, q);
});

test('Mô phỏng khớp lý thuyết: SE của trung bình, phụ thuộc, χ², báo động giả', () => {
  const sd = (list) => Math.sqrt(variance(list));
  near(sd(simulations.means16()), 3, 0.15);
  near(sd(simulations.means64()), 1.5, 0.08);
  near(sd(simulations.meansBlock()), 6, 0.3);
  near(mean(simulations.chiNormal()), 9, 0.3);
  near(shareAbove(simulations.chiNormal(), 12), 0.2133, 0.025);
  assert.ok(shareAbove(simulations.chiSkewed(), 20) > 0.04);
  near(alarms()[0][1], 0.05, 0.012);
  near(alarms()[3][1], 0.193, 0.02);
});

test('Chương 6–7: Wilson, tỷ lệ bao phủ và Welch', () => {
  near(wilson(8, 10)[0], 0.4902, 5e-4); near(wilson(8, 10)[1], 0.9433, 5e-4);
  near(wilson(10, 10)[0], 0.7225, 5e-4);
  assert.ok(coverage((x, n) => { const p = x / n; const h = 1.96 * Math.sqrt(p * (1 - p) / n); return [p - h, p + h]; }, 10)(0.05) < 0.5);
  assert.ok(coverage(wilson, 10)(0.5) > 0.9);
  const same = welch(2, 2, 10, 2, 10);
  near(same.se, Math.sqrt(0.8), 1e-9); near(same.df, 18, 1e-9); near(same.p, 0.0382, 5e-4);
  const odd = welch(2, 1, 20, 4, 5);
  near(odd.se, Math.sqrt(3.25), 1e-9); near(odd.df, 4.125, 0.01); assert.ok(odd.p > 0.3);
});

test('Chương 8: OLS, chữ U của x², dải 8.6 và trường hợp biên', () => {
  const f = fit([[1, 2], [2, 4], [3, 5]]);
  near(f.b, 1.5, 1e-12); near(f.sse, 1 / 6, 1e-12);
  assert.equal(fit([[2, 1], [2, 3]]), null);
  near(fit([1, 2, 3, 4, 5, 6, 7, 8].map((x) => [x, x * x])).r2, 0.9526, 5e-4);
  near(fit([[1, 2], [2, 3], [3, 5], [4, 1]]).b, -0.1, 1e-12);
  const m = { a: 2.2, b: 0.6, s2: 0.8, n: 5, xbar: 3, sxx: 10, x0: 3 };
  const r = regressionIntervals(m);
  near(r.ci.se, 0.4, 1e-12); near(r.pi.se, Math.sqrt(0.96), 1e-12);
  near(r.ci.lo, 2.727, 1e-3); near(r.pi.hi, 7.118, 1e-3);
  const width = (x0) => { const v = regressionIntervals({ ...m, x0 }); return [v.ci.hi - v.ci.lo, v.pi.hi - v.pi.lo]; };
  [1, 2, 4, 5, 9].forEach((x0) => { width(x0).forEach((w, i) => assert.ok(w > width(3)[i])); assert.ok(width(x0)[1] > width(x0)[0]); });
  const flat = regressionIntervals({ ...m, s2: 0 });
  assert.equal(flat.pi.hi - flat.pi.lo, 0);
  assert.equal(regressionIntervals({ ...m, sxx: 0 }), null);
  assert.equal(regressionIntervals({ ...m, n: 2 }), null);
});

test('chú giải của đoạn thẳng không khai màu phải cùng màu với đường vẽ', () => {
  const html = plot({ x: [0, 1], y: [0, 1], segments: [{ x1: 0, y1: 0, x2: 1, y2: 1, name: 'mốc' }] });
  assert.match(html, /class="vl-line-d"/);
  assert.match(html, /vl-cell-d"><\/span> mốc/);
});
