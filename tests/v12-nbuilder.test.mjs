import { figure } from '../js/modules/curriculum/n-figures.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, tokenize, judge, order, OPERATORS } from '../js/modules/curriculum/n-builder.js';
import { N_SPECS } from '../js/modules/curriculum/n-specs.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';

/* Đáp số viết tay theo cột “Kiểm tra nội bộ” của 04I và tính tay, KHÔNG lấy từ công thức trong dữ liệu. [bước Dựng, bước Số mới] */
const EXPECTED = {
  '1.2': [43, 35], '1.3': [336, 120], '1.4': [0.5, 0.37], '1.5': [0.42, 0.35], '1.6': [0.9, 0.6], '1.7': [0.4, 0.5], '1.8': [0.032, 0.041],
  '2.1': [90 / 585, 9 / 99], '2.2': [0.5, 0.42], '2.3': [0.3, 0.5], '2.4': [0.4, 0.35], '2.5': [1 / 3, 0.25],
  '3.1': [30, 20], '3.2': [400, 4], '3.3': [16, 18], '3.4': [1 / 1.528, -0.5],
  '4.1': [0.375, 0.096], '4.2': [1 / 19, 0.1], '4.3': [1, -1.5], '4.4': [0.8 ** 3, 0.7 ** 3],
  '5.1': [0.3, 0.25], '5.2': [27, 15], '5.3': [3, 1.5], '5.4': [Math.SQRT2, Math.SQRT2], '5.5': [13.5, 10],
  '6.1': [4, 3.5], '6.2': [252.631, 104.128], '6.3': [0.0489898, 0.0244949], '6.4': [-3, -0.68], '6.5': [97, 385],
  '7.2': [-2, -2], '7.3': [2 / (0.513 / Math.sqrt(20)), 2.5], '7.4': [2, 2], '7.5': [0.3, 0.5],
  '8.2': [2, 6], '8.4': [0.693147, 0.182322], '8.5': [-0.300506, 0.9495], '8.6': [0.979796, 5]
};
const CONCEPT = ['7.1', '8.1', '8.3'];
const codes = Object.values(MICRO_LESSONS_BY_ID).map((l) => l.code);
const valueOf = (step, expr) => evaluate(tokenize(expr), Object.fromEntries(Object.entries(step.v).map(([k, [, x]]) => [k, x])));

test('đủ đúng 42 bài, không thừa không thiếu', () => {
  assert.equal(codes.length, 42);
  assert.deepEqual(Object.keys(N_SPECS).sort(), [...codes].sort());
  assert.deepEqual(Object.keys(EXPECTED).concat(CONCEPT, '1.1').sort(), [...codes].sort());
});

test('mỗi bước chọn có một đáp án, hai phản hồi sai khác nhau và gợi ý', () => {
  Object.entries(N_SPECS).forEach(([code, spec]) => spec.steps.filter((s) => s.options).forEach((s) => {
    const texts = s.options.map(([label]) => label);
    assert.equal(new Set(texts).size, 3, `${code} ${s.t}`);
    assert.equal(new Set(s.options.map(([, say]) => say)).size, 3, `${code} ${s.t} phản hồi`);
    assert.ok(s.hint && s.ask, `${code} ${s.t}`);
  }));
  assert.ok(new Set(codes.map((c) => order(`${c}-0`, 3)[0])).size > 1, 'vị trí đáp án không cố định một chỗ');
});

test('mỗi bước dựng: cách chuẩn được nhận, hai ngộ nhận ra phản hồi riêng, ghép được bằng nút có sẵn', () => {
  Object.entries(N_SPECS).forEach(([code, spec]) => spec.steps.filter((s) => s.f).forEach((s) => {
    const tokens = tokenize(s.f);
    const chips = [...Object.keys(s.v), ...(s.k || []).map(String), ...OPERATORS];
    assert.equal(judge(s, tokens).kind, 'ok', `${code} ${s.t}`);
    tokens.forEach((t) => assert.ok(chips.includes(t), `${code} ${s.t}: không có nút "${t}"`));
    s.wrongs.forEach(([expr], i) => {
      const verdict = judge(s, tokenize(expr));
      assert.equal(verdict.kind, 'wrong', `${code} ${s.t} ngộ nhận ${i + 1}: ${expr}`);
      assert.equal(verdict.hit, i, `${code} ${s.t} ngộ nhận ${i + 1} trùng giá trị với ngộ nhận kia`);
      tokenize(expr).forEach((t) => assert.ok(chips.includes(t), `${code}: ngộ nhận cần nút "${t}"`));
    });
  }));
});

test('đáp số khớp giá trị viết tay', () => {
  Object.entries(EXPECTED).forEach(([code, values]) => {
    const steps = N_SPECS[code].steps.filter((s) => s.f);
    assert.equal(steps.length, 2, code);
    steps.forEach((s, i) => assert.ok(Math.abs(valueOf(s, s.f) - values[i]) < 1e-4, `${code} ${s.t}: ${valueOf(s, s.f)} ≠ ${values[i]}`));
  });
  const eleven = N_SPECS['1.1'].steps.filter((s) => s.f).map((s) => valueOf(s, s.f));
  [0.07, 0.145, 0.13].forEach((x, i) => assert.ok(Math.abs(eleven[i] - x) < 1e-9, `1.1 bước dựng ${i + 1}`));
  assert.equal(N_SPECS['1.1'].steps.length, 8);
});

test('bộ tính an toàn và cách viết tương đương', () => {
  assert.equal(evaluate(['1', '/', '0'], {}), null);
  assert.equal(evaluate(['√', '-', '4'], {}), null);
  assert.equal(evaluate(['ln', '0'], {}), null);
  assert.equal(evaluate(['(', '1'], {}), null);
  assert.equal(evaluate(['alert'], {}), null);
  assert.equal(evaluate(['constructor'], {}), null);
  const log = N_SPECS['8.4'].steps[1];
  assert.equal(judge(log, tokenize('ln(b/a)')).kind, 'ok');
  const union = N_SPECS['1.2'].steps[1];
  assert.equal(judge(union, tokenize('b+a-j')).kind, 'ok');
  assert.equal(judge(union, []).kind, 'empty');
  assert.equal(judge(union, ['a', '+']).kind, 'invalid');
});

test('42 bài có hình riêng: mỗi đại lượng là một vùng bấm được, không vượt khung', () => {
  const inside = (html, code) => {
    assert.doesNotMatch(html, /NaN|undefined|Infinity/, code);
    const width = Number(html.match(/viewBox="0 0 (\d+)/)[1]);
    [...html.matchAll(/<rect x="(-?[\d.]+)" y="-?[\d.]+" width="(-?[\d.]+)"/g)].forEach(([, x, w]) => assert.ok(Number(x) >= -0.5 && Number(w) >= 0 && Number(x) + Number(w) <= width + 0.5, `${code} vùng tràn khung: ${x} ${w}`));
  };
  Object.entries(N_SPECS).forEach(([code, spec]) => {
    const builds = spec.steps.filter((s) => s.f);
    builds.forEach((s) => {
      const html = figure(code, s.v);
      Object.keys(s.v).forEach((k) => assert.ok(html.includes(`data-var="${k}"`), `${code} thiếu vùng ${k}`));
      inside(html, code);
      assert.match(figure(code, s.v, Object.keys(s.v)[0]), /is-hot/, code);
    });
    const given = builds[0]?.v || {};
    ['show', 'after'].forEach((mode) => {
      const html = figure(code, given, null, mode);
      assert.ok(html, `${code} thiếu hình ${mode}`);
      inside(html, `${code} ${mode}`);
    });
  });
});
