// Đợt 07 · Nghiệm thu tích hợp. Kỳ vọng tính tay theo đề. Chạy: node --test tests/v11-07-qa.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { store, lessons, getMicroLesson, catalogFor, AUTHORED, mount, fail, next, buildSteps, renderFigure } from './adaptive-kit.mjs';

const { VISUAL_SPECS } = await import('../js/modules/visual-lens/index.js');
const { LABS } = await import('../js/modules/visual-lens/lab.js').then((m) => ({ LABS: m.LABS || Object.values(m).find(Array.isArray) }));
const { evaluate } = await import('../js/modules/calc/engine.js');
const { oneVariable, twoVariables, DIST_BY_KEY } = await import('../js/modules/calc/stat-dist.js');
const { createCalcSession } = await import('../js/modules/calc/session.js');

test('42 ID trùng khớp giữa registry, hình N, ngân hàng S và ma trận', () => {
  const ids = lessons.map((l) => l.id).sort();
  const matrix = JSON.parse(readFileSync(new URL('../docs/lw_lesson_matrix.json', import.meta.url), 'utf8'));
  assert.equal(new Set(ids).size, 42);
  assert.deepEqual(Object.keys(VISUAL_SPECS).sort(), ids);
  assert.deepEqual([...AUTHORED].sort(), ids);
  assert.deepEqual(matrix.lessons.map((r) => r.lessonId).sort(), ids);
});

test('Mỗi bài có ít nhất 3 mẫu khác nội dung cho S1, S2, S3', () => {
  lessons.forEach((l) => ['S1', 'S2', 'S3'].forEach((level) => {
    const own = catalogFor(getMicroLesson(l.id)).templates.filter((t) => t.level === level);
    assert.ok(own.length >= 3, `${l.id} ${level}: ${own.length}`);
  }));
});

test('126 cấp bài: 5 lần sai liên tiếp, lần nào cũng còn lời giải và có đề khác', () => {
  let turns = 0;
  const bad = [];
  lessons.forEach((l) => ['S1', 'S2', 'S3'].forEach((slot) => {
    store.clear();
    const m = mount(l.id);
    m.engine.open(slot);
    const seen = new Set([m.engine.view(slot).cur.fp]);
    [1, 2, 3, 4, 5].forEach((n) => {
      const v = fail(m, slot);
      const where = `${l.id} ${slot} lần ${n}`;
      if (v.cur.status !== 'wrong' || !v.hasNext) { bad.push(`${where}: ${v.cur.status}, hasNext=${v.hasNext}`); return; }
      if (!buildSteps(renderFigure)(v.task, v.cur.step)[v.cur.step].figure()) bad.push(`${where}: mất hình giải thích`);
      if (next(m, slot).needN) { m.engine.theorySeen(); next(m, slot); }
      const fp = m.engine.view(slot).cur.fp;
      if (fp === v.cur.fp) bad.push(`${where}: đề kế trùng đề vừa sai`);
      seen.add(fp);
      turns += 1;
    });
    if (seen.size < 6) bad.push(`${l.id} ${slot}: chỉ ${seen.size}/6 đề phân biệt`);
  }));
  assert.deepEqual(bad, []);
  assert.equal(turns, 630);
});

test('Bài 1.2 hai CLB: 7 biểu thức × t = 0…25 khớp bảng của đề', () => {
  const spec = VISUAL_SPECS['ch01-event-algebra'];
  // |Ω| = 60, |A| = 30, |B| = 25.
  const want = { and: (t) => t, or: (t) => 55 - t, aonly: (t) => 30 - t, bonly: (t) => 25 - t, xor: (t) => 55 - 2 * t, nor: (t) => 5 + t, notboth: (t) => 60 - t };
  const { scene } = spec.model({ joint: 12, expr: 'and' });
  const club = [0, 1, 2, 3, 4, 5].find((i) => { const s = spec.model({ joint: 0, expr: 'and', scene: i }).scene; return s && s.N === 60 && s.a === 30 && s.b === 25; });
  assert.notEqual(club, undefined, `không có bối cảnh 60/30/25 (đầu tiên: ${JSON.stringify(scene)})`);
  Object.entries(want).forEach(([expr, f]) => Array.from({ length: 26 }, (_, t) => t).forEach((t) => {
    const r = spec.model({ joint: t, expr, scene: club });
    assert.equal(r.size, f(t), `${expr} t=${t}`);
    assert.equal(r.counts.ab + r.counts.a + r.counts.b + r.counts.none, 60);
  }));
});

test('MC: bảng kiểm chuẩn còn thiếu ở test cũ (STAT, DIST, lỗi, bộ nhớ)', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  const one = oneVariable([2, 4, 6]);
  const found = JSON.stringify(one, (k, v) => (typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v));
  ['4', '2.666666667', '2'].forEach((n) => assert.ok(found.includes(n), found));
  const pmf = DIST_BY_KEY['binom-pmf'];
  const run = (key, args) => { const d = DIST_BY_KEY[key]; const out = (d.run || d.compute || d.f)(args); return typeof out === 'number' ? out : out.value ?? out.v; };
  assert.ok(pmf);
  near(run('binom-pmf', { k: 2, n: 4, p: 0.5 }), 0.375);
  ['1/0', '√(−1)', 'log(0)', 'tan(90)', '2C3', '10^400', '(2+3'].forEach((t) => assert.throws(() => evaluate(t), t));
  assert.throws(() => twoVariables([[1, 2], [1, 3], [1, 4]]), 'x hằng phải báo lỗi');
  const calc = createCalcSession({ persist: false });
  calc.run('2+3'); assert.equal(calc.run('Ans×4').v, 20);
  calc.addMemory(calc.ans); calc.setDraft({ expr: '' }); assert.equal(calc.memory.v, 20);
  calc.clearMemory(); assert.equal(calc.memory.v, 0);
});

test('Bài 8.6: ŷ = 4, SE trung bình 0,4, SE dự đoán √0,96', () => {
  const se = (extra) => evaluate(`√(0,8)×√(${extra}1/5+(3−3)²/10)`).v;
  assert.ok(Math.abs(se('') - 0.4) < 1e-12);
  assert.ok(Math.abs(se('1+') - Math.sqrt(0.96)) < 1e-12);
});
