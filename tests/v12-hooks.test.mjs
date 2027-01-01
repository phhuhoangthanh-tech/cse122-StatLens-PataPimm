import test from 'node:test';
import assert from 'node:assert/strict';
import { HOOKS, UNKNOWN, hookOptions, supportOptions } from '../js/modules/curriculum/hooks.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';

const lessons = Object.values(MICRO_LESSONS_BY_ID);
const codes = lessons.map((l) => l.code);
const rowsOf = (part) => (typeof part.rows === 'function'
  ? Array.from({ length: Math.round((part.max - part.min) / part.step) + 1 }, (_, i) => part.rows(Number((part.min + i * part.step).toFixed(4))))
  : [part.rows]);

test('42 bài đều có đúng một tình huống bước L', () => {
  assert.equal(lessons.length, 42);
  assert.deepEqual(Object.keys(HOOKS).sort(), [...codes].sort());
  const distinct = (key) => new Set(codes.map((c) => HOOKS[c][key])).size;
  ['title', 's', 'ask', 'look'].forEach((key) => assert.equal(distinct(key), 42, key));
});

test('mỗi câu: một đáp án, ít nhất hai ngộ nhận có hai tầng gợi ý riêng', () => {
  codes.forEach((code) => {
    const options = hookOptions(code);
    assert.equal(options.filter((o) => o.ok).length, 1, code);
    const wrong = options.filter((o) => !o.ok);
    assert.ok(wrong.length >= 2, code);
    const labels = options.map((o) => o.label);
    assert.equal(new Set(labels).size, labels.length, code);
    assert.ok(!labels.includes('Tôi chưa biết') && !options.some((o) => o.id === UNKNOWN), code);
    const texts = wrong.flatMap((o) => [o.hint, o.simpler]);
    assert.equal(new Set(texts).size, texts.length, `${code}: gợi ý trùng`);
  });
});

test('vị trí đáp án đúng không dồn một chỗ', () => {
  const places = codes.map((code) => hookOptions(code).findIndex((o) => o.ok));
  assert.ok(new Set(places).size >= 3);
  assert.ok(Math.max(...[0, 1, 2, 3].map((i) => places.filter((p) => p === i).length)) < 24);
});

test('hình trước và sau có bảng khớp số cột', () => {
  codes.forEach((code) => {
    [HOOKS[code].a, ...rowsOf(HOOKS[code].b)].forEach(([head, ...rows]) => {
      assert.ok(rows.length, code);
      rows.forEach((row) => assert.equal(row.length, head.length, `${code}: ${row}`));
      rows.flat().forEach((cell) => assert.ok(!/undefined|NaN|Infinity/.test(cell), `${code}: ${cell}`));
    });
  });
});

test('trước dự đoán không lộ lời đáp án, không đưa công thức đích của 1.3', () => {
  codes.forEach((code) => {
    const { title, s, ask, a, right } = HOOKS[code];
    assert.ok(![title, s, ask, ...a.flat()].join(' ').includes(right[1]), code);
  });
  const { s, ask, a } = HOOKS['1.3'];
  assert.ok(!/336|\b56\b|C\(|A\(|!|k!/.test([s, ask, ...a.flat()].join(' ')));
});

test('số trong hình khớp phép tính độc lập', () => {
  const at = (code, v) => HOOKS[code].b.rows(v)[1];
  assert.deepEqual(at('6.5', 100), ['100', '2']); // 2·10/√100
  assert.equal(at('6.5', 50)[1], '≈ 2,83'); // 20/√50
  assert.deepEqual(at('4.4', 3), ['3', '0,512', '≈ 0,491']); // 0,8³ và 16·15·14/(20·19·18)
  assert.equal(at('5.2', 70)[1], '27'); // (5 + 6 + 70)/3
  assert.equal(at('2.3', 3)[1], '0,3'); // (5 − 2)/10
  assert.deepEqual(HOOKS['2.2'].b.rows.slice(1).map((r) => r[2]), ['25%', '25%', '25%', '25%']);
});

test('nhánh đổi vai 1.3 đổi số theo cỡ đội, không ghim 25 và 10', () => {
  const values = (people) => supportOptions(people).map((o) => o.value);
  assert.deepEqual(values(5), [25, 10, 20]);
  assert.deepEqual(values(6), [36, 15, 30]);
  assert.equal(supportOptions(6).filter((o) => o.ok).length, 1);
  assert.notEqual(supportOptions(5)[0].hint, supportOptions(5)[1].hint);
});
