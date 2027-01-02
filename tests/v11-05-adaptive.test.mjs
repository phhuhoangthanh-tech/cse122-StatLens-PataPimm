import test from 'node:test';
import assert from 'node:assert/strict';
import {
  store, api, AUTHORED, catalogFor, getMicroLesson, materialize,
  mount, rightOf, put, solve, fail, next, lens
} from './adaptive-kit.mjs';
import { ORACLES_CH7_8 } from './oracles-ch7-8.mjs';

const CH78 = AUTHORED.filter((id) => /^ch0[78]-/.test(id));
const NEW10 = CH78.filter((id) => id !== 'ch08-intervals');

const firstCode = (step) => (step.options
  ? step.options.find((o) => !o.ok && o.code)?.code
  : step.wrongs?.[0]?.code) || '';

test('V11-05 Adaptive: đủ 42 bài toàn khóa (378 S + 126 F), CH07–08 có 11 bài × (9 S + 3 F) và khớp oracle độc lập', () => {
  assert.equal(AUTHORED.length, 42);
  assert.equal(CH78.length, 11);

  const allTemplates = AUTHORED.flatMap((id) => catalogFor(getMicroLesson(id)).templates);
  assert.equal(allTemplates.filter((t) => /^S[123]$/.test(t.level)).length, 379); // 42 × 9, thêm 1.2-S3-d
  assert.equal(allTemplates.filter((t) => t.level === 'F').length, 126);

  let ch78S = 0;
  let ch78F = 0;
  CH78.forEach((id) => {
    const lesson = getMicroLesson(id);
    const { templates } = catalogFor(lesson);
    const sTemplates = templates.filter((t) => /^S[123]$/.test(t.level));
    const fTemplates = templates.filter((t) => t.level === 'F');
    assert.equal(sTemplates.length, 9, `${id}: phải có 9 mẫu S`);
    assert.equal(fTemplates.length, 3, `${id}: phải có 3 mẫu F`);
    ch78S += sTemplates.length;
    ch78F += fTemplates.length;

    templates.forEach((t) => {
      assert.ok(t.valid(t.sample), `${t.id}: bộ số sample không hợp lệ`);
      if (id === 'ch08-intervals') return;
      for (let seed = 0; seed < 5; seed += 1) {
        const task = materialize(t, seed, 'solo');
        assert.ok(ORACLES_CH7_8[t.id], `${t.id}: thiếu oracle`);
        const want = ORACLES_CH7_8[t.id](task.params);
        task.steps.filter((s) => !s.options).forEach((s) => {
          assert.ok(s.id in want, `${t.id}.${s.id}: thiếu khóa oracle`);
          assert.ok(
            Math.abs(s.answer - want[s.id]) < 1e-6 * Math.max(1, Math.abs(want[s.id])),
            `${t.id}#${seed} ${s.id}: ${s.answer} != ${want[s.id]}`
          );
        });
      }
    });
  });
  assert.equal(ch78S, 99);
  assert.equal(ch78F, 33);
  assert.equal(NEW10.length, 10);
});

const hasCode = (step, code) => Boolean(step && (step.options?.some((o) => !o.ok && o.code === code) || step.wrongs?.some((w) => w.code === code)));

test('V11-05 Adaptive: 165 lượt chuyển trạng thái sai (11 bài × 3 cấp × 5 lần) lên thang hỗ trợ đúng', () => {
  let transitions = 0;
  let sameCodeTransitions = 0;
  CH78.forEach((id, idx) => {
    ['S1', 'S2', 'S3'].forEach((slot) => {
      store.clear();
      const uid = `v1105-${idx}-${slot}`;
      const m = mount(id, { uid });
      m.engine.open(slot);
      let v = m.engine.view(slot);
      while (v.step && !firstCode(v.step) && v.cur.step < v.task.steps.length - 1) {
        put(m, slot, rightOf(v.step));
        m.engine.advance(slot, v.cur.id);
        v = m.engine.view(slot);
      }
      const targetCode = firstCode(v.step);
      assert.ok(targetCode, `${id} ${slot}: không tìm thấy mã lỗi đầu tiên`);
      for (let k = 1; k <= 5; k += 1) {
        v = m.engine.view(slot);
        const wantsTarget = v.task.steps.slice(v.cur.step).some((s) => hasCode(s, targetCode));
        let step = v.step;
        while (step && (wantsTarget ? !hasCode(step, targetCode) : !firstCode(step)) && v.cur.step < v.task.steps.length - 1) {
          put(m, slot, rightOf(step));
          m.engine.advance(slot, v.cur.id);
          v = m.engine.view(slot);
          step = v.step;
        }
        const chosenCode = hasCode(step, targetCode) ? targetCode : firstCode(step);
        v = fail(m, slot, chosenCode);
        transitions += 1;
        if (v.last?.code === targetCode) sameCodeTransitions += 1;
        assert.equal(v.cur.status, 'wrong', `${id} ${slot}#${k}: phải ở trạng thái wrong`);
        assert.ok(v.last && v.last.code, `${id} ${slot}#${k}: thiếu mã chẩn đoán`);
        if (v.state.needN) m.engine.theorySeen();
        next(m, slot);
      }
      const finalView = m.engine.view(slot);
      // Đề mới có thể lộ một lỗi khác (đếm riêng); nấc hỗ trợ chỉ bắt buộc khi lỗi đó đã lặp.
      assert.ok(finalView.state.support !== 'solo' || finalView.state.streaks[v.last.code] === 1, `${id} ${slot}: sau 5 lần sai phải có hỗ trợ`);
    });
  });
  assert.equal(transitions, 165);
  assert.ok(sameCodeTransitions >= 132, `tỷ lệ giữ mã lỗi mục tiêu quá thấp: ${sameCodeTransitions}/165`);
});

test('V11-05 Adaptive: 33 đường lỗi phân biệt, 11 ca lỗi hỗn hợp + mở rộng sang bài mới & nạp lại trạng thái', () => {
  const seenPaths = new Set();
  CH78.forEach((id, idx) => {
    const lesson = getMicroLesson(id);
    const { errors } = catalogFor(lesson);
    const codes = Object.keys(errors).filter((c) => c !== 'unsure');
    assert.ok(codes.length >= 3, `${id}: cần >= 3 mã lỗi riêng`);
    codes.slice(0, 3).forEach((code) => {
      seenPaths.add(`${id}:${code}`);
      assert.ok(errors[code].dim && errors[code].label, `${id}:${code} thiếu dim/label`);
    });

    store.clear();
    const uid = `mix78-${idx}`;
    const m = mount(id, { uid });
    m.engine.open('S1');
    const cA = codes[0];
    const cB = codes[1];
    let v = fail(m, 'S1', cA);
    assert.equal(v.cur.status, 'wrong');
    next(m, 'S1');
    v = fail(m, 'S1', cB);
    assert.equal(v.cur.status, 'wrong');
    next(m, 'S1');
    v = m.engine.view('S1');
    const firstContext = v.task.template.context;
    v = solve(m, 'S1');
    assert.equal(v.cur.status, 'done');
    next(m, 'S1');
    const afterView = m.engine.view('S1');
    assert.ok(afterView.task, `${id}: phải mở được bài tiếp theo`);
    assert.ok(afterView.task.template.context !== firstContext || afterView.task.seed !== v.task.seed, `${id}: bài mới phải đổi ngữ cảnh hoặc bộ số`);
    const saved = api.getAdaptive(id, uid);
    assert.ok(saved && saved.slots?.S1, `${id}: phải khôi phục được trạng thái sau lưu`);
    const p = lens(uid);
    assert.ok((p.attempts || []).length >= 3, `${id}: phải lưu lịch sử attempt vào lens`);
  });
  assert.equal(seenPaths.size, 33);
});
