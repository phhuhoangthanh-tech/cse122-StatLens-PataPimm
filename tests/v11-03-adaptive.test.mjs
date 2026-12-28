// Đợt 03 · Adaptive Solve cho 8 bài chương 3 và 4. Chạy: node --test tests/v11-03-adaptive.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { store, api, LADDERS, UID, AUTHORED, getMicroLesson, stageOf, normalizeState, catalogFor, materialize, buildSteps, renderFigure, mount, rightOf, put, solve, fail, next } from './adaptive-kit.mjs';
import { ORACLES_CH3_4 } from './oracles-ch3-4.mjs';

const BATCH = AUTHORED.filter((id) => /^ch0[34]-/.test(id));
const LEVELS = ['S1', 'S2', 'S3'];

const failBy = (m, slot, code) => {
  const v = m.engine.view(slot); const catches = (step) => (step.options || step.wrongs || []).some((x) => x.code === code);
  const at = v.task.steps.findIndex((step, i) => i >= v.cur.step && catches(step));
  v.task.steps.slice(v.cur.step, Math.max(at, v.cur.step)).forEach((step) => { put(m, slot, rightOf(step)); m.engine.advance(slot, v.cur.id); });
  return fail(m, slot, code);
};

const codesOf = (id) => {
  const { templates, errors } = catalogFor(getMicroLesson(id));
  return Object.keys(errors).map((code) => [code, templates.filter((t) => t.level !== 'F' && t.skills.includes(code)).length]).sort((a, b) => b[1] - a[1]).map(([code]) => code);
};

test('đủ 8 bài chương 3–4, mỗi bài 9 mẫu S (3 S1, 3 S2, 3 S3) + 3 mẫu F và đối chiếu oracle độc lập', () => {
  assert.equal(BATCH.length, 8);
  BATCH.forEach((id) => {
    const { templates } = catalogFor(getMicroLesson(id));
    assert.equal(templates.filter((t) => t.level === 'S1').length, 3, `${id} S1`);
    assert.equal(templates.filter((t) => t.level === 'S2').length, 3, `${id} S2`);
    assert.equal(templates.filter((t) => t.level === 'S3').length, 3, `${id} S3`);
    assert.equal(templates.filter((t) => t.level === 'F').length, 3, `${id} F`);
    templates.forEach((t) => {
      const oracle = ORACLES_CH3_4[t.id];
      if (!oracle) return;
      [0, 1, 2, 3, 4].forEach((seed) => {
        const task = materialize(t, seed);
        if (!task) return;
        const expected = oracle(task.params);
        Object.entries(expected).forEach(([stepId, val]) => {
          const st = task.steps.find((s) => s.id === stepId);
          assert.ok(st, `${t.id}.${stepId} thiếu bước`);
          assert.ok(Math.abs(st.answer - val) < 1e-3, `${t.id}.${stepId} seed=${seed}: ${st.answer} ≠ ${val}`);
        });
      });
    });
  });
});

test(`${BATCH.length} bài × 3 cấp × 5 lần sai: ${BATCH.length * 15} lượt chuyển, lần nào cũng sang ví dụ khác nội dung và đúng nấc hỗ trợ`, () => {
  assert.equal(BATCH.length, 8);
  const moves = BATCH.flatMap((id) => LEVELS.flatMap((slot) => {
    store.clear();
    const m = mount(id); m.engine.open(slot);
    const [code] = m.engine.view(slot).task.template.skills; const seen = [m.engine.view(slot).cur.fp];
    const path = [1, 2, 3, 4, 5].map((n) => {
      const was = m.engine.view(slot).task.template; const v = failBy(m, slot, code); const at = `${id} ${slot} lần ${n} ${was.id}`;
      assert.equal(v.cur.status, 'wrong', at); assert.ok(v.hasNext, `${at}: chưa có ví dụ mới`);
      const steps = buildSteps(renderFigure)(v.task, v.cur.step); const figs = steps.map((x) => x.figure());
      assert.ok(figs.every((f) => f.length > 40) && new Set(figs).size >= 2, `${at}: hình không đổi theo bước giải`);
      const count = v.state.streaks[v.last.code];
      assert.equal(v.cur.stage, stageOf(count, LADDERS[v.last.code]), at);
      if (m.engine.view(slot).state.needN) m.engine.theorySeen();
      next(m, slot);
      const now = m.engine.view(slot);
      assert.ok(!seen.includes(now.cur.fp), `${at}: lặp đề`); // V12: đang sửa lỗi nên được giữ bối cảnh; đề vẫn phải mới.
      seen.push(now.cur.fp);
      return { from: was.id, code: v.last.code, stage: v.cur.stage, to: now.task.template.id };
    });
    return path.map((x) => ({ ...x, id, slot, code0: code }));
  }));
  assert.equal(moves.length, 120);
  const steady = moves.filter((x) => x.code === x.code0).length;
  assert.ok(steady >= 120 * 0.8, `chỉ ${steady}/120 lượt giữ đúng lỗi đang luyện`);
});

test('24 đường lỗi riêng: đúng mã lỗi, ví dụ mới còn đo lỗi đó, tự làm đúng thì xóa chuỗi', () => {
  const paths = BATCH.flatMap((id) => codesOf(id).slice(0, 3).map((code) => {
    store.clear();
    const t = catalogFor(getMicroLesson(id)).templates.find((x) => x.level !== 'F' && x.skills.includes(code) && materialize(x).steps.some((step) => (step.options || step.wrongs || []).some((w) => w.code === code)));
    assert.ok(t, `${id} ${code}: không có câu nào bắt được`);
    const m = mount(id); const slot = t.level; const ref = { templateId: t.id, seed: 0, support: 'solo', version: 1, fp: materialize(t).fp };
    api.saveAdaptive(id, { ...normalizeState(null), contexts: [t.context], seen: [ref.fp], uses: { [t.id]: 1 }, slots: { [slot]: { cur: { ...ref, id: 'thu', step: 0, status: 'open', answers: [], hints: 0, flags: [] } } } }, UID);
    const v = failBy(m, slot, code); const at = `${id} ${code} ${t.id}`;
    assert.deepEqual([v.last.code, v.state.streaks[code], v.cur.stage], [code, 1, 'peer'], at);
    assert.ok(v.last.why || v.task.steps[v.cur.step].options || v.task.steps[v.cur.step].wrongs.find((w) => w.code === code).why, `${at}: thiếu lý do`);
    next(m, slot);
    const fresh = m.engine.view(slot).task.template;
    const root = catalogFor(getMicroLesson(id)).errors[code].root;
    assert.ok(fresh.skills.includes(code) || (root && fresh.skills.includes(root)), `${at} → ${fresh.id}: ví dụ mới không đo lại lỗi`);
    m.engine.hint(slot, m.engine.view(slot).cur.id); solve(m, slot);
    assert.equal(m.engine.view(slot).state.streaks[code], 1, `${at}: đúng nhờ gợi ý mà đã xóa lỗi`);
    const until = (left) => { next(m, slot); const own = m.engine.view(slot).task.template.skills.includes(code); solve(m, slot); if (!own && left) until(left - 1); };
    until(4);
    assert.equal(m.engine.view(slot).state.streaks[code], undefined, `${at}: tự làm đúng mà chuỗi còn`);
    next(m, slot); const again = failBy(m, slot, code);
    assert.equal(again.state.streaks[again.last.code], 1, `${at}: tái sai đếm sai`);
    return at;
  }));
  assert.equal(new Set(paths).size, 24);
});

test('8 ca lỗi hỗn hợp: hai lỗi xen kẽ không cộng dồn; đổi bài và tải lại giữ nguyên đề', () => {
  BATCH.forEach((id, i) => {
    store.clear();
    const m = mount(id); m.engine.open('S1');
    const other2 = (first) => m.engine.view('S1').task.steps.flatMap((s) => (s.options || s.wrongs || []).map((x) => x.code)).find((c) => c && c !== first);
    const hit = (code) => { const v = failBy(m, 'S1', code); next(m, 'S1'); return v.last.code; };
    const first = hit(m.engine.view('S1').task.template.skills[0]);
    const hits = [first, hit(other2(first)), hit(first)];
    const { streaks } = m.engine.view('S1').state;
    assert.deepEqual(streaks, Object.fromEntries([...new Set(hits)].map((c) => [c, hits.filter((h) => h === c).length])), `${id}: ${hits}`);
    // V12 giữ bối cảnh khi sửa lỗi: đề cùng bối cảnh của 3.4 chỉ đo cov-vs-r nên không tạo được lỗi thứ hai ở đây.
    if (id !== 'ch03-correlation') assert.ok(new Set(hits).size >= 2, `${id}: chỉ gặp một loại lỗi ${hits}`);
    const cur = m.engine.view('S1').cur;
    const other = mount(BATCH[(i + 1) % BATCH.length]); other.engine.open('S1'); fail(other, 'S1');
    const back = mount(id); back.engine.open('S1');
    assert.deepEqual([back.engine.view('S1').cur.id, back.engine.view('S1').cur.fp, back.engine.view('S1').state.streaks], [cur.id, cur.fp, streaks], `${id}: đổi bài hoặc tải lại làm mất đề`);
  });
});
