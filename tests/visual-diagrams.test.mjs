import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIAGRAMS } from '../js/modules/visual-lens/diagrams.js';
import { MAPS, mapLayers } from '../js/modules/visual-lens/maps.js';
import { conceptHtml, applyHtml, recallSpec, mapHtml, maskAnswer } from '../js/modules/visual-lens/roles.js';
import { VISUAL_SPECS } from '../js/modules/visual-lens/index.js';
import { defaultParams } from '../js/modules/visual-lens/core.js';
import { CHAPTER_PLANS } from '../js/modules/curriculum/registry.js';

const plans = Object.values(CHAPTER_PLANS);
const lessonIds = plans.flatMap((p) => p.lessons.map((l) => l.id));

test('V9-DQ01: 8 bản đồ đủ đúng nút canonical, cạnh có nhãn, không chu trình', () => {
  assert.equal(MAPS.length, 8);
  MAPS.forEach((map, i) => {
    assert.deepEqual(map.ids, plans[i].lessons.map((l) => l.id));
    map.edges.forEach((e) => {
      assert.ok(map.ids.includes(e.from) && map.ids.includes(e.to) && e.label, `${e.from}→${e.to}`);
      assert.ok(['pre', 'cmp'].includes(e.type));
    });
    assert.equal(mapLayers(map).flat().length, map.ids.length);
    const html = mapHtml(map.chapter, { nodeInfo: (id) => ({ code: id, title: id, status: { cls: '', icon: '○', text: 'Chưa thử' } }), href: (id) => `#${id}` });
    map.ids.forEach((id) => assert.ok(html.includes(`href="#${id}"`)));
    assert.doesNotMatch(html, /NaN|undefined/);
  });
  assert.throws(() => mapLayers({ ids: ['a', 'b'], edges: [{ from: 'a', to: 'b', type: 'pre' }, { from: 'b', to: 'a', type: 'pre' }] }), /Chu trình/);
});

test('V9-DQ02/04/05: 42 bài đủ C, F, E, A, R từ cùng một mô hình', () => {
  assert.deepEqual(Object.keys(DIAGRAMS).sort(), [...lessonIds].sort());
  lessonIds.forEach((id) => {
    const spec = VISUAL_SPECS[id];
    const { c, f, a, re } = DIAGRAMS[id];
    assert.ok(c.length >= 2 && c.every((line) => line.split('|').length === 3), `${id} C`);
    assert.equal(a.length, 4, `${id} A`);
    [defaultParams(spec), { ...defaultParams(spec), ...re }].forEach((params) => {
      const steps = f(spec.model(params), params);
      assert.ok(steps.length >= 3, `${id} F`);
      assert.doesNotMatch(JSON.stringify(steps), /NaN|undefined|Infinity/, id);
    });
    assert.doesNotMatch(conceptHtml(id) + applyHtml(id), /undefined/);

    const recall = recallSpec(id);
    const result = recall.model({});
    assert.doesNotMatch(recall.view(result, {}, false), /NaN|>undefined</, `${id} R`);
    recall.fields.forEach((field) => assert.notEqual(field.answer(result, {}), undefined, `${id}.${field.key}`));
    const original = spec.model(defaultParams(spec));
    assert.notDeepEqual(spec.fields.map((x) => x.answer(original, defaultParams(spec))),
      spec.fields.map((x) => x.answer(result, { ...defaultParams(spec), ...re })), `${id}: R phải là dữ kiện mới`);
  });
});

test('V9 §6A: oracle của các fixture truy hồi', () => {
  const answer = (id, key) => { const s = recallSpec(id); return s.fields.find((f) => f.key === key).answer(s.model({}), {}); };
  assert.ok(Math.abs(answer('ch01-addition', 'union') - 0.16) < 1e-9);
  assert.ok(Math.abs(answer('ch02-bayes', 'precision') - 2 / 13) < 1e-9);
  assert.ok(Math.abs(answer('ch04-hypergeometric', 'v') - 0.3) < 1e-9);
  assert.ok(Math.abs(answer('ch07-ab', 'pool') - 0.25) < 1e-9);
  assert.ok(Math.abs(answer('ch05-difference', 'se') - 1) < 1e-9);
});

test('V9-DQ04: ô trước ô kết quả không lộ đáp số đang hỏi', () => {
  assert.equal(maskAnswer('SE = 0,2077; n = 12,0,2077', 0.2077), 'SE = ?; n = 12,0,2077');
  assert.equal(maskAnswer('12 − 1 = 11', 11), '12 − 1 = ?');
  lessonIds.forEach((id) => {
    const spec = VISUAL_SPECS[id];
    const params = defaultParams(spec);
    const result = spec.model(params);
    const field = spec.fields.find((f) => !f.type) || spec.fields[0];
    const answer = field.answer(result, params);
    if (typeof answer !== 'number') return;
    DIAGRAMS[id].f(result, params).slice(0, -1).forEach(([, body]) => {
      const shown = maskAnswer(body, answer);
      assert.equal(maskAnswer(shown, answer), shown, id);
    });
  });
});
