import test from 'node:test';
import assert from 'node:assert/strict';
import {
  store, api, AUTHORED, catalogFor, getMicroLesson, materialize,
  mount, rightOf, wrongOf, put, solve, fail, next, lens
} from './adaptive-kit.mjs';
import { ORACLES_CH5_6 } from './oracles-ch5-6.mjs';

const CH56 = AUTHORED.filter((id) => /^ch0[56]-/.test(id));

const firstCode = (step) => (step.options
  ? step.options.find((o) => !o.ok && o.code)?.code
  : step.wrongs?.[0]?.code) || '';

test('V11-04 Adaptive: đủ 10 bài CH05–06 × (9 mẫu S + 3 F) và khớp oracle độc lập', () => {
  assert.equal(CH56.length, 10);
  let totalS = 0;
  let totalF = 0;
  CH56.forEach((id) => {
    const lesson = getMicroLesson(id);
    const { templates } = catalogFor(lesson);
    const sTemplates = templates.filter((t) => /^S[123]$/.test(t.level));
    const fTemplates = templates.filter((t) => t.level === 'F');
    assert.equal(sTemplates.length, 9, `${id}: phải có 9 mẫu S`);
    assert.equal(fTemplates.length, 3, `${id}: phải có 3 mẫu F`);
    totalS += sTemplates.length;
    totalF += fTemplates.length;
    templates.forEach((t) => {
      assert.ok(t.valid(t.sample), `${t.id}: bộ số sample không hợp lệ`);
      for (let seed = 0; seed < 5; seed += 1) {
        const task = materialize(t, seed, 'solo');
        assert.ok(ORACLES_CH5_6[t.id], `${t.id}: thiếu oracle`);
        const want = ORACLES_CH5_6[t.id](task.params);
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
  assert.equal(totalS, 90);
  assert.equal(totalF, 30);
});

const hasCode = (step, code) => Boolean(step && (step.options?.some((o) => !o.ok && o.code === code) || step.wrongs?.some((w) => w.code === code)));

test('V11-04 Adaptive: 150 lượt chuyển trạng thái sai (10 bài × 3 cấp × 5 lần) lên thang hỗ trợ đúng', () => {
  let transitions = 0;
  let sameCodeTransitions = 0;
  CH56.forEach((id, idx) => {
    ['S1', 'S2', 'S3'].forEach((slot) => {
      store.clear();
      const uid = `v1104-${idx}-${slot}`;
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
      assert.ok(finalView.state.support !== 'solo', `${id} ${slot}: sau 5 lần sai phải có hỗ trợ`);
    });
  });
  assert.equal(transitions, 150);
  assert.ok(sameCodeTransitions >= 120, `tỷ lệ giữ mã lỗi mục tiêu quá thấp: ${sameCodeTransitions}/150`);
});

test('V11-04 Adaptive: 30 đường lỗi phân biệt và 10 ca lỗi hỗn hợp + mở rộng sang bài mới', () => {
  const seenPaths = new Set();
  CH56.forEach((id, idx) => {
    const lesson = getMicroLesson(id);
    const { errors } = catalogFor(lesson);
    const codes = Object.keys(errors).filter((c) => c !== 'unsure');
    assert.ok(codes.length >= 3, `${id}: cần >= 3 mã lỗi riêng`);
    // 3 đường lỗi phân biệt mỗi bài
    codes.slice(0, 3).forEach((code) => {
      seenPaths.add(`${id}:${code}`);
      assert.ok(errors[code].dim && errors[code].label, `${id}:${code} thiếu dim/label`);
    });

    // Ca lỗi hỗn hợp: xen kẽ 2 mã lỗi khác nhau trên cùng học viên
    store.clear();
    const uid = `mix-${idx}`;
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
    // Giải trọn 1 bài S1 mới theo engine
    v = m.engine.view('S1');
    const firstContext = v.task.template.context;
    v = solve(m, 'S1');
    assert.equal(v.cur.status, 'done');
    next(m, 'S1');
    const afterView = m.engine.view('S1');
    assert.ok(afterView.task, `${id}: phải mở được bài tiếp theo`);
    assert.ok(afterView.task.template.context !== firstContext || afterView.task.seed !== v.task.seed, `${id}: bài mới phải đổi ngữ cảnh hoặc bộ số`);
    const p = lens(uid);
    assert.ok((p.attempts || []).length >= 3, `${id}: phải lưu lịch sử attempt vào lens`);
  });
  assert.equal(seenPaths.size, 30);
});
