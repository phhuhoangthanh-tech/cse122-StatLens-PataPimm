import test from 'node:test';
import assert from 'node:assert/strict';
import { FOUNDATION, PRECHECK, gradePrecheck, flips } from '../js/modules/curriculum/foundation.js';

test('V12: 10 bài nền, mỗi bài một đáp án đúng, mọi phương án có giải thích và hình vẽ được', () => {
  assert.deepEqual(FOUNDATION.map((f) => f.id), Array.from({ length: 10 }, (_, i) => `0.${i + 1}`));
  for (const f of FOUNDATION) {
    assert.equal(f.check.options.filter((o) => o.ok).length, 1, f.id);
    assert.ok(f.check.options.every((o) => o.why.length > 10), f.id);
    for (const c of f.controls) {
      for (const v of c.options ? c.options.map(([x]) => x) : [c.min, c.max]) assert.ok(f.draw({ ...f.start, [c.key]: v }).length > 20, `${f.id} ${c.key}=${v}`);
    }
  }
});

test('V12: tung xu cùng lượt giữ tiền tố, lượt khác ra chuỗi khác', () => {
  assert.deepEqual(flips(1000, 3).slice(0, 100), flips(100, 3));
  assert.notDeepEqual(flips(100, 3), flips(100, 4));
});

test('V12: kiểm tra nền không tính sai khi trống hay sai định dạng', () => {
  assert.equal(gradePrecheck('', '60'), null);
  assert.equal(gradePrecheck('1/2/3', '60'), null);
  assert.equal(gradePrecheck('60%', '60'), true);
  assert.equal(gradePrecheck('3 / 5', '3/5'), true);
  assert.equal(gradePrecheck('15', '25'), false);
  for (const [lesson, items] of Object.entries(PRECHECK)) {
    for (const [fid, first, again] of items) {
      assert.ok(FOUNDATION.some((f) => f.id === fid), lesson);
      assert.notEqual(first[0], again[0]);
      assert.equal(gradePrecheck(first[1], first[1]), true);
      assert.equal(gradePrecheck(again[1], again[1]), true);
    }
  }
});

test('V12: thang dẫn ba bài mẫu có đúng một đáp án mỗi màn và nhánh 10 thư khi chọn 300', async () => {
  const { LADDERS, gradeStep } = await import('../js/modules/curriculum/warmups.js');
  const all = Object.values(LADDERS).flatMap((l) => l.steps.flatMap((s) => [s, ...(s.fallback || [])]));
  for (const s of all) {
    assert.ok(s.simpler.length > 5, s.ask);
    if (s.answer !== undefined) assert.equal(gradeStep(s, s.answer), true, s.ask);
    else assert.equal(s.options.filter((o) => o[1]).length, 1, s.ask);
  }
  // 04E: bỏ nhánh đếm 10 thư; mỗi thẻ 1.6 mang đủ số mẫu và nhóm điều kiện.
  LADDERS.inbox.steps.forEach((s) => assert.match(s.ask, /300 thư.*60 thư.*50 thư.*45 thư.*15 thư/s));
  assert.match(LADDERS.inbox.steps[0].options[0][2], /45\/50 = 90%/);
  // 04E: thay ba câu tính rời bằng câu phán đoán có đủ dữ kiện trên thẻ.
  [...LADDERS.outcomes.steps, ...LADDERS.orders.steps].forEach((s) => assert.match(s.ask, /1\.000 đơn.*700.*300/s));
  assert.match(LADDERS.orders.steps[1].options[1][2], /75 so với 70.*25 so với 90/);
});

test('V12: cả 42 ID có điểm vào và kiểm tra nền; đáp số câu tính khớp phép tính viết lại', async () => {
  const { CHAPTER_PLANS } = await import('../js/modules/curriculum/registry.js');
  const { STARTERS, starterLadder } = await import('../js/modules/curriculum/starters.js');
  const { LESSON_LADDERS, gradeStep } = await import('../js/modules/curriculum/warmups.js');
  const { precheckFor } = await import('../js/modules/curriculum/foundation.js');
  const ids = Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons.map((l) => l.id));
  assert.equal(ids.length, 42);
  for (const id of ids) {
    assert.ok(starterLadder(id) || LESSON_LADDERS[id] || id === 'ch01-event-algebra', id);
    assert.ok(precheckFor(id).length, id);
    precheckFor(id).forEach(([, a, b]) => { assert.equal(gradePrecheck(a[1], a[1]), true); assert.equal(gradePrecheck(b[1], b[1]), true); });
  }
  assert.ok(Object.keys(STARTERS).every((id) => ids.includes(id)));
  // 04E: câu thứ hai là phán đoán có đủ dữ kiện; các con số trong đáp án đúng được tính lại độc lập.
  const order = ids.filter((id) => STARTERS[id]);
  assert.equal(order.length, 39);
  order.forEach((id) => {
    const [first, apply] = starterLadder(id).steps;
    for (const step of [first, apply]) {
      assert.equal(step.options.filter((o) => o[1]).length, 1, id);
      assert.equal(new Set(step.options.map((o) => o[0])).size, 3, id);
      assert.ok(step.options.every(([label, , why]) => label && why), id);
    }
    const right = apply.options.find((o) => o[1]);
    const longest = Math.max(...apply.options.filter((o) => !o[1]).map((o) => o[0].length));
    assert.ok(right[0].length <= Math.max(1.5 * longest, longest + 10), `${id}: đáp án đúng nổi bật vì dài`);
    assert.ok(apply.ask.length >= 80 && apply.ask.includes('?'), `${id}: thiếu bối cảnh hoặc câu hỏi`);
  });
  const rightText = (id) => starterLadder(id).steps[1].options.find((o) => o[1]).slice(0).join(' ');
  [['ch01-counting', 5 * 4], ['ch01-addition', 24 + 16 - 6], ['ch01-total-prob-bridge', 0.8 * 2 + 0.2 * 12], ['ch03-expectation', 0.7 * 0.5 + 0.3 * 2],
    ['ch04-normal', (260 - 200) / 20], ['ch06-sample-size', 250 * 4]].forEach(([id, value]) => {
    const shown = value >= 1000 ? value.toLocaleString('vi-VN') : String(Math.round(value * 100) / 100).replace('.', ',');
    assert.ok(rightText(id).includes(shown), `${id}: thiếu ${shown}`);
  });
  assert.match(rightText('ch02-bayes'), new RegExp(`90/${90 + 495}`));
});

test('V12.1 đợt 02: quay lại đúng câu, đổi hồ sơ không lộ nháp, kho đầy không làm văng lỗi', async () => {
  const bag = (extra = {}) => Object.assign(Object.create({
    getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; },
    setItem(k, v) { this[k] = String(v); },
    removeItem(k) { delete this[k]; }
  }), extra);
  const before = [globalThis.localStorage, globalThis.sessionStorage];
  globalThis.localStorage = bag();
  globalThis.sessionStorage = bag({ 'statlens_anchor:x': '{}', 'statlens_pre_return': 'ch01-conditional|0.4', 'statlens_ad_draft:sv-01:a': '1' });
  try {
    const { returnTarget, PRECHECK } = await import('../js/modules/curriculum/foundation.js');
    assert.equal(returnTarget('ch01-conditional', PRECHECK['ch01-conditional']), '0.4');
    assert.equal(returnTarget('ch01-sample-space', PRECHECK['ch01-sample-space']), null);

    const { setCurrentUser, recordFoundation } = await import('../js/api.js');
    setCurrentUser({ id: 'sv-new', role: 'student' });
    assert.deepEqual(Object.keys(sessionStorage), ['statlens_ad_draft:sv-01:a']);

    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    assert.equal(recordFoundation('0.1', { ok: true, helped: false }, 'sv-new'), false);
  } finally {
    [globalThis.localStorage, globalThis.sessionStorage] = before;
  }
});

test('V12.1 đợt 02: mỗi bài chính có 1–3 câu tiền đề trỏ đúng bài nền', async () => {
  const { precheckFor, gradePrecheck, FOUNDATION_BY_ID } = await import('../js/modules/curriculum/foundation.js');
  const { CHAPTER_PLANS } = await import('../js/modules/curriculum/registry.js');
  Object.values(CHAPTER_PLANS).flatMap((p) => p.lessons).forEach((l) => {
    const items = precheckFor(l.id);
    assert.ok(items.length >= 1 && items.length <= 3, l.id);
    items.forEach(([fid, first, again]) => {
      assert.ok(FOUNDATION_BY_ID[fid], `${l.id} ${fid}`);
      assert.notEqual(first[0], again[0]);
      [first, again].forEach(([, answer]) => assert.equal(gradePrecheck(answer, answer), true));
    });
  });
});

test('V12.1 đợt 02: mỗi bài nền có đề khác với một đáp án đúng', async () => {
  const { FOUNDATION } = await import('../js/modules/curriculum/foundation.js');
  FOUNDATION.forEach((f) => {
    assert.notEqual(f.again.ask, f.check.ask, f.id);
    assert.equal(f.again.options.filter((o) => o.ok).length, 1, f.id);
    assert.ok(f.again.options.every((o) => o.text && o.why), f.id);
  });
});

test('V12.1 đợt 02: mọi giá trị của mọi điều khiển CH00 khớp kết quả tính độc lập', async () => {
  const { FOUNDATION } = await import('../js/modules/curriculum/foundation.js');
  const vi = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
  const lit = (html) => (html.match(/class="(a|hot)[ "]/g) || []).length;
  const lowest = (n) => {
    const d = Array.from({ length: 100 }, (_, i) => i + 1).find((x) => (n * x) % 100 === 0);
    return n ? `${(n * d) / 100}/${d}` : '0';
  };
  /* Mỗi bài: từ giá trị điều khiển suy ra [số vùng được tô (null nếu không xét), các đoạn chữ phải có]. */
  const EXPECT = {
    '0.1': ({ rain, take }) => [rain / 10, [`${rain / 10} ngày mưa`, take === '1' ? `${rain / 10} ngày được che, ${10 - rain / 10} ngày` : `${rain / 10} ngày bị ướt, ${10 - rain / 10} ngày`]],
    '0.2': ({ k, even }) => [k, [even === '1' ? `${k}/4` : 'không</strong> phải']],
    '0.3': ({ n }) => [n, [`${n}/100 = ${lowest(n)} = ${vi(n / 100)} = ${n}%`]],
    '0.4': ({ g }) => [g, [`${40 - g} bạn còn lại`, `${g}/40 = ${vi((g / 40) * 100).replace(/(,\d)\d$/, '$1')}`]],
    '0.5': ({ view }) => [{ cell: 1, row: 2, col: 2, all: 4 }[view], [{ cell: '60 suất cơm', row: '= 80 suất', col: '= 70 suất', all: '= 120 suất' }[view]]],
    '0.6': ({ pick }) => [{ and: 2, or: 11, not: 14 }[pick], [`Đang tô <strong>${{ and: 2, or: 11, not: 14 }[pick]}</strong>`]],
    '0.7': ({ s }) => [1, [`Có <strong>${[4, 8, 12, 6][s]} bạn</strong> được ${5 + Number(s)} điểm`, `Đang tô cột điểm ${5 + Number(s)}`]],
    '0.8': ({ w }) => [null, [`<strong>${vi(5 + (3 * w) / 100)}</strong>`]],
    '0.9': ({ n }) => [null, ['Xác suất lý thuyết của đồng xu cân đối vẫn là 50%']],
    '0.10': ({ sym }) => {
      const k = { omega: 10, and: 3, or: 5, given: 3, sum: 4 }[sym];
      return [k, [`đang tô ${k} lá`]];
    }
  };
  const valuesOf = (c) => (c.options ? c.options.map(([v]) => v) : Array.from({ length: (c.max - c.min) / c.step + 1 }, (_, i) => c.min + i * c.step));
  const rows = [['lessonId', 'controlId', 'input', 'expected', 'highlighted', 'status']];
  FOUNDATION.forEach((f) => {
    const states = f.controls.reduce((all, c) => all.flatMap((s) => valuesOf(c).map((v) => ({ ...s, [c.key]: v }))), [{}]);
    states.forEach((state) => {
      const html = f.draw(state);
      const [count, texts] = EXPECT[f.id](state);
      assert.doesNotMatch(html, /NaN|undefined|Infinity/);
      texts.forEach((t) => assert.ok(html.includes(t), `${f.id} ${JSON.stringify(state)}: thiếu "${t}"`));
      if (count !== null) assert.equal(lit(html), count, `${f.id} ${JSON.stringify(state)}`);
      if (f.id === '0.9') {
        const [h, t] = html.match(/(\d+) ngửa, (\d+) sấp/).slice(1).map(Number);
        assert.equal(h + t, Number(state.n));
        assert.match(html, /mặt <strong>[1-6]<\/strong>/);
      }
      assert.equal(f.draw(state), html, 'vẽ lại cùng trạng thái phải giống hệt');
      f.controls.forEach((c) => rows.push([f.id, c.key, JSON.stringify(state), texts.join(' | '), count ?? '', 'PASS']));
    });
  });
  if (process.env.CH00_MATRIX) {
    const { writeFileSync } = await import('node:fs');
    writeFileSync(process.env.CH00_MATRIX, rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n');
  }
});
