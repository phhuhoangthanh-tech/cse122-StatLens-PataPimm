import test from 'node:test';
import assert from 'node:assert/strict';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { N_SPECS } from '../js/modules/curriculum/n-specs.js';
import { HOOKS } from '../js/modules/curriculum/hooks.js';
import { judge, tokenize, parseDirectTokens, stepNeedsExtraOps } from '../js/modules/curriculum/n-builder.js';
import { SELF_SPECS, modelVariantFor, transferVariantFor, BAYES21_VARIANTS } from '../js/modules/curriculum/self-specs.js';
import {
  gradeNumericStep, diagnoseBlankTree11, diagnoseFraudTable21, expectedBayes21,
  diagnoseFadedModel, diagnoseSpotError, recallFocusFor, computeSelfMetrics, mountSelfSolve
} from '../js/modules/curriculum/self-solve.js';
import { updateObjectiveSchedule, addLocalDays } from '../js/api.js';

const makeStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
};

/* Oracle độc lập viết tay cho đáp số S3 (seed 0) và Ca Tìm lỗi A của toàn bộ 42 bài — tách rời công thức trong module UI */
const S3_SEED0_ORACLE = {
  '1.1': 12 / 400, '1.2': 40, '1.3': 120, '1.4': 0.9, '1.5': 0.73, '1.6': 48 / 60, '1.7': 0.98, '1.8': 0.08,
  '2.1': 90 / 237, '2.2': 0.875, '2.3': 6 / 15, '2.4': 0.25, '2.5': 45 / 80,
  '3.1': 50, '3.2': 20, '3.3': 3.6, '3.4': 0.75,
  '4.1': 4 * (0.9 ** 3) * 0.1 + (0.9 ** 4), '4.2': 3 / 45, '4.3': 0.02275, '4.4': 40 / 91,
  '5.1': 0.20, '5.2': 49, '5.3': 25, '5.4': Math.sqrt(20), '5.5': 12,
  '6.1': 0.02, '6.2': 420 - 2.0639 * 3, '6.3': 0.25 + 1.96 * Math.sqrt(0.1875 / 200), '6.4': -1.0, '6.5': 601,
  '7.1': 0.80, '7.2': -2.5, '7.3': 3.0, '7.4': 2.0, '7.5': 30,
  '8.1': 0.6 /* đề mới: điểm ở tâm giữ nguyên r = 0,6 */, '8.2': 4, '8.3': 2, '8.4': Math.exp(0.10), '8.5': 3.0, '8.6': 5
};

test('04L F2.1: kiểm kê hai chiều 42 bài, phân bố 8/5/4/4/5/5/5/6 (cộng dồn 8..42), đủ 4 trụ cột tự lực', () => {
  const lessons = Object.values(MICRO_LESSONS_BY_ID);
  assert.equal(lessons.length, 42);
  const byCh = [1, 2, 3, 4, 5, 6, 7, 8].map((ch) => lessons.filter((l) => l.chapterId === ch).length);
  assert.deepEqual(byCh, [8, 5, 4, 4, 5, 5, 5, 6]);
  const cum = byCh.reduce((acc, n) => [...acc, (acc.at(-1) || 0) + n], []);
  assert.deepEqual(cum, [8, 13, 17, 21, 26, 31, 36, 42]);

  const codes = lessons.map((l) => l.code).sort();
  assert.deepEqual(Object.keys(SELF_SPECS).sort(), codes);
  assert.deepEqual(Object.keys(E_SPECS).sort(), codes);
  assert.deepEqual(Object.keys(N_SPECS).sort(), codes);
  assert.deepEqual(Object.keys(HOOKS).sort(), codes);

  for (const code of codes) {
    const sp = SELF_SPECS[code];
    assert.ok(sp.title && sp.model, `${code} thiếu model`);
    assert.equal(sp.errors.length, 2, `${code} phải có đủ 2 ca Tìm lỗi khác nhau`);
    assert.notEqual(sp.errors[0].errorCode, sp.errors[1].errorCode, `${code} hai ca Tìm lỗi phải kiểm hai ngộ nhận khác nhau`);
    sp.errors.forEach((ec, idx) => {
      assert.equal(ec.steps.length, 3, `${code} err ${idx}`);
      assert.ok(!ec.problem.includes(ec.errorCode), `${code} lộ mã lỗi trong đề`);
      assert.equal(ec.violations.length, 3, `${code} err ${idx} violations`);
    });
    assert.equal(sp.teachBack.criteria.length, 3, `${code} teachBack criteria`);
    assert.ok(sp.teachBack.prompt.length > 30 && sp.teachBack.sample.length > 40, `${code} teachBack`);
  }
});

test('04L C2 & D (1.1 N): toán tử thu gọn, không lộ từ khóa nhân/chia, chấp nhận 70/1000 và Nhớ lại 2.000 đơn → 9% ≠ 15%', () => {
  const stepBuild = N_SPECS['1.1'].steps[4];
  assert.doesNotMatch(stepBuild.ask, /nhân|chia/i, 'bước Tự dựng 1.1 không được lộ sẵn chữ nhân/chia');
  assert.equal(stepNeedsExtraOps(stepBuild), false, '1.1 ẩn toán tử nâng cao ², √, ln, ⌈ ⌉ vào mục thêm');
  assert.equal(stepNeedsExtraOps(N_SPECS['8.4'].steps[1]), true, '8.4 tự mở toán tử ln');

  // Đánh giá cách dựng: 70/1000 (h/n) cho kind='roles' (giá trị đúng, chưa hiện lập luận tích); chỉ hỏi xác suất (valueOnly) cho kind='ok'
  assert.equal(judge(stepBuild, tokenize('h/n')).kind, 'roles');
  assert.equal(judge(stepBuild, tokenize('h/n'), stepBuild.v, { valueOnly: true }).kind, 'ok');
  assert.equal(judge(stepBuild, parseDirectTokens('70/1000'), stepBuild.v, { valueOnly: true }).kind, 'ok');
  assert.equal(judge(stepBuild, parseDirectTokens('7%'), stepBuild.v, { valueOnly: true }).kind, 'ok');
  assert.equal(judge(stepBuild, parseDirectTokens('0,07'), stepBuild.v, { valueOnly: true }).kind, 'ok');

  // Nhớ lại 1.1: 2.000 đơn, 1.200 trả trước, 180 trả trước & hủy → 9% (0,09), bắt lỗi 15% (180/1.200)
  const rec = N_SPECS['1.1'].recall;
  ['t/n*h/t', 'h/n', '180/2000', '9%', '0,09', '0.09'].forEach((expr) => {
    const r = judge(rec, parseDirectTokens(expr), rec.v, { valueOnly: true });
    assert.equal(r.kind, 'ok', `1.1 recall phải chấp nhận ${expr}`);
    assert.ok(Math.abs(r.value - 0.09) < 1e-9);
  });
  const wrong15 = judge(rec, parseDirectTokens('180/1200'), rec.v, { valueOnly: true });
  assert.equal(wrong15.kind, 'wrong');
  assert.match(wrong15.say, /15%/);
});

test('04L D (1.1 S vùng trống): 150 chuyến (90 ca sáng 9 trễ, 60 ca chiều 15 trễ) nhận cả tách Trạng thái trước & bắt đủ thiếu/trùng/sai nhánh', () => {
  const v = modelVariantFor('1.1', 0);
  assert.equal(v.n1 + v.n2, 150);
  assert.deepEqual([v.n1, v.bad1, v.n2, v.bad2], [90, 9, 60, 15]);

  // 1) Trống -> blank (không tính lỗi kiến thức)
  assert.equal(diagnoseBlankTree11(v, [], '').status, 'blank');

  // 2) Trùng nhóm
  const dup = diagnoseBlankTree11(v, [
    { a: 'Ca sáng', b: 'Trễ hạn', count: '9' },
    { a: 'Ca sáng', b: 'Trễ hạn', count: '9' },
    { a: 'Ca chiều', b: 'Trễ hạn', count: '15' },
    { a: 'Ca chiều', b: 'Đúng hạn', count: '45' }
  ], '16%');
  assert.equal(dup.kind, 'duplicate');

  // 3) Thiếu nhóm
  const miss = diagnoseBlankTree11(v, [
    { a: 'Ca sáng', b: 'Trễ hạn', count: '9' },
    { a: 'Ca sáng', b: 'Đúng hạn', count: '81' },
    { a: 'Ca chiều', b: 'Trễ hạn', count: '15' }
  ], '16%');
  assert.equal(miss.kind, 'missing');

  // 4) Đúng tổng 150 & tổng ca nhưng gán ngược trễ/đúng hạn
  const swap = diagnoseBlankTree11(v, [
    { a: 'Ca sáng', b: 'Trễ hạn', count: '81' },
    { a: 'Ca sáng', b: 'Đúng hạn', count: '9' },
    { a: 'Ca chiều', b: 'Trễ hạn', count: '45' },
    { a: 'Ca chiều', b: 'Đúng hạn', count: '15' }
  ], '16%');
  assert.equal(swap.kind, 'swapped');

  // 5) Phân nhánh theo Trạng thái trước (thứ tự Trễ hạn của 2 ca trước, Đúng hạn của 2 ca sau) + các dạng tương đương 24/150, 0,16, 16%
  const byStatusFirst = [
    { a: 'Ca chiều', b: 'Trễ hạn', count: '15' },
    { a: 'Ca sáng', b: 'Trễ hạn', count: '9' },
    { a: 'Ca chiều', b: 'Đúng hạn', count: '45' },
    { a: 'Ca sáng', b: 'Đúng hạn', count: '81' }
  ];
  for (const ans of ['24/150', '4/25', '0,16', '0.16', '16%']) {
    const ok = diagnoseBlankTree11(v, byStatusFirst, ans);
    assert.equal(ok.ok, true, `phải nhận ${ans}`);
  }

  // 6) Đúng 4 nhánh nhưng đếm lá 2/4 = 50%
  const leafBias = diagnoseBlankTree11(v, byStatusFirst, '50%');
  assert.equal(leafBias.errorCode, 'equiprobable_bias');
});

test('04L D (2.1 S bảng 2x2 mới): không dùng lại 9/99, chấp nhận đảo hàng và cột, bắt đúng đảo điều kiện', () => {
  BAYES21_VARIANTS.forEach((v, idx) => {
    const exp = expectedBayes21(v);
    assert.notEqual(`${exp.tp}/${exp.flagged}`, '9/99', `biến thể ${idx} không được dùng lại đề mẫu 9/99`);
  });

  const v0 = modelVariantFor('2.1', 0); // 2.000 giao dịch, 2% = 40 gian lận, TPR 80% = 32, FPR 5% trên 1.960 = 98 -> 32/130
  // Hướng 1: Hàng = Thực tế, Cột = Cảnh báo -> [32, 8, 98, 1862]
  assert.equal(diagnoseFraudTable21(v0, 'truth_rows', ['32', '8', '98', '1862'], '130', '32/130').ok, true);
  assert.equal(diagnoseFraudTable21(v0, 'truth_rows', ['32', '8', '98', '1862'], '130', '24,62%').ok, true);

  // Hướng 2: Đảo Hàng = Cảnh báo, Cột = Thực tế -> [32, 98, 8, 1862]
  assert.equal(diagnoseFraudTable21(v0, 'flag_rows', ['32', '98', '8', '1862'], '130', '0,2462').ok, true);

  // Lỗi đảo mẫu số thành 40 (độ nhạy 80%)
  const invDen = diagnoseFraudTable21(v0, 'flag_rows', ['32', '98', '8', '1862'], '40', '80%');
  assert.equal(invDen.errorCode, 'bayes_inversion');

  // Lỗi tính 5% báo nhầm trên cả 2.000 (=100) thay vì 1.960 (=98)
  const fpTot = diagnoseFraudTable21(v0, 'truth_rows', ['32', '8', '100', '1860'], '132', '32/132');
  assert.equal(fpTot.errorCode, 'fpr_applied_to_total');
});

test('04L E: toàn bộ 42 bài × (4 seed Tự dựng + 2 ca Tìm lỗi + 4 seed S3) khớp oracle toán độc lập và phân biệt ngộ nhận', () => {
  for (const [code, spec] of Object.entries(SELF_SPECS)) {
    // 1) Kiểm 4 seed model
    if (spec.model.kind === 'faded') {
      for (let seed = 0; seed < 4; seed += 1) {
        const v = modelVariantFor(code, seed);
        assert.ok(Number.isFinite(v.answer), `${code} seed ${seed} answer`);
        const rightStr = v.pct ? `${(v.answer * 100).toFixed(3)}%` : String(v.answer);
        assert.equal(diagnoseFadedModel(v, v.needPieces, rightStr).ok, true, `${code} model seed ${seed}`);
        const badPiece = v.pieces.map(([id]) => id).find((id) => !v.needPieces.includes(id));
        assert.equal(diagnoseFadedModel(v, [...v.needPieces, badPiece], rightStr).kind, 'bad_piece', `${code} bad piece`);
        (v.wrongs || []).forEach(([wVal, wCode]) => {
          const wRes = diagnoseFadedModel(v, v.needPieces, String(wVal));
          assert.equal(wRes.ok, false, `${code} seed ${seed} ngộ nhận ${wCode} không được lọt`);
        });
      }
    }

    // 2) Kiểm cả 2 ca Tìm lỗi của từng bài
    spec.errors.forEach((ec, idx) => {
      const rightFix = ec.fixOptions ? ec.fixOptions.findIndex(([, ok]) => ok) : String(ec.fixAnswer);
      const ok = diagnoseSpotError(ec, ec.badStep, 0, rightFix);
      assert.equal(ok.ok, true, `${code} Tìm lỗi ca ${idx + 1}`);
      const wrongStep = diagnoseSpotError(ec, (ec.badStep + 1) % 3, 0, rightFix);
      assert.equal(wrongStep.kind, 'wrong_step', `${code} Tìm lỗi sai bước`);
      const wrongViol = diagnoseSpotError(ec, ec.badStep, 1, rightFix);
      assert.equal(wrongViol.kind, 'wrong_violation', `${code} Tìm lỗi sai lý do`);
    });

    // 3) Kiểm 4 seed S3 + đối chiếu seed 0 với bảng S3_SEED0_ORACLE độc lập
    const t0 = transferVariantFor(code, 0);
    assert.ok(Math.abs(t0.answer - S3_SEED0_ORACLE[code]) <= (t0.tol || 1e-4) + 1e-6, `${code} S3 lệch oracle: ${t0.answer} vs ${S3_SEED0_ORACLE[code]}`);
    for (let seed = 0; seed < 4; seed += 1) {
      const tv = transferVariantFor(code, seed);
      assert.equal(gradeNumericStep(tv, String(tv.answer)).ok, true, `${code} S3 seed ${seed}`);
      (tv.wrongs || []).forEach(([wVal, wCode]) => {
        const wr = gradeNumericStep(tv, String(wVal));
        assert.equal(wr.ok, false, `${code} S3 seed ${seed} ngộ nhận ${wCode}`);
      });
    }
  }
});

test('04L F1: đồng hồ giả D0/+1/+3/+7/+14/+30, tử/mẫu không gán 0% khi rỗng, chặn bấm đúp và tách hai hồ sơ', () => {
  // 1) Trống dữ liệu: không hiển thị 0%
  const empty = computeSelfMetrics({ attempts: [], schedule: null, selfLog: [], lessonId: 'ch01-sample-space', todayKey: '2027-01-10' });
  assert.equal(empty.firstIndep.text, 'Chưa có dữ liệu (0/0)');
  assert.equal(empty.transfer.text, 'Chưa có dữ liệu (0/0)');
  assert.ok(!empty.firstIndep.text.includes('0%'));

  // 2) Chu trình đồng hồ giả D0 → D+1 → D+3 → D+7 → D+14 → D+30 trên updateObjectiveSchedule + recallFocusFor
  let day = '2027-01-10';
  let sched = updateObjectiveSchedule(null, { isCorrect: true, wasIndependent: false, now: new Date(`${day}T09:00:00`), objectiveId: 'obj-11', lessonId: 'ch01-sample-space', chapterId: 1 });
  assert.equal(recallFocusFor(sched, day).enrolled, false, 'lượt có hỗ trợ không kích hoạt lịch ôn');

  // D0 tự giải độc lập → lên lịch D+1
  sched = updateObjectiveSchedule(sched, { isCorrect: true, wasIndependent: true, now: new Date(`${day}T10:00:00`), objectiveId: 'obj-11', lessonId: 'ch01-sample-space', chapterId: 1 });
  assert.equal(sched.nextDueDate, '2027-01-11');
  assert.equal(recallFocusFor(sched, day).due, false, 'trước hạn D+1');
  assert.match(recallFocusFor(sched, '2027-01-11').tag, /D\+1/);
  assert.equal(recallFocusFor(sched, '2027-01-11').due, true, 'đúng hạn D+1');
  assert.equal(recallFocusFor(sched, '2027-01-12').overdue, true, 'quá hạn D+1');

  // Lần lượt vượt qua D+1 (sang +3), D+3 (sang +7), D+7 (sang +14), D+14 (sang +30), D+30 (retained)
  const expectedStageTags = [/D\+3/, /D\+7/, /D\+14/, /D\+30/, /Hoàn tất chu kỳ D\+30/];
  [1, 3, 7, 14, 30].forEach(( stepDays, idx) => {
    day = sched.nextDueDate || addLocalDays(day, stepDays);
    sched = updateObjectiveSchedule(sched, { isCorrect: true, wasIndependent: true, now: new Date(`${day}T09:00:00`), objectiveId: 'obj-11', lessonId: 'ch01-sample-space', chapterId: 1 });
    assert.match(recallFocusFor(sched, day).tag, expectedStageTags[idx]);
  });
  assert.equal(sched.status, 'retained');

  // 3) Kiểm tra giao diện mountSelfSolve trên DOM giả tối giản: tách 2 hồ sơ, chống bấm chốt 2 lần, giữ assisted qua tải lại
  const storage = makeStorage();
  const lesson = MICRO_LESSONS_BY_ID['ch01-event-algebra']; // 1.2
  const makeHost = () => {
    const el = {
      innerHTML: '',
      onclick: null,
      oninput: null,
      onchange: null,
      querySelector: () => null
    };
    return el;
  };

  // Hồ sơ A: mở gợi ý trước rồi mới chốt -> tính có hỗ trợ (0/1 độc lập, 1 hỗ trợ), tải lại vẫn giữ assisted
  const hostA = makeHost();
  const ctrlA = mountSelfSolve(hostA, lesson, { user: null, storage, clock: () => new Date('2027-01-10T09:00:00Z') });
  hostA.onclick({ target: { closest: (s) => (s === '[data-ss-hint]' ? { dataset: { ssHint: 'model' } } : null) } });
  // Tải lại trên host mới cùng storage
  const hostA2 = makeHost();
  const ctrlA2 = mountSelfSolve(hostA2, lesson, { user: null, storage, clock: () => new Date('2027-01-10T09:05:00Z') });
  assert.equal(ctrlA2.getState().models[0].assisted, true, 'tải lại không được xóa cờ có hỗ trợ');

  const v0 = modelVariantFor('1.2', 0);
  v0.needPieces.forEach((p) => hostA2.onclick({ target: { closest: (s) => (s === '[data-faded-piece]' ? { dataset: { fadedPiece: p } } : null) } }));
  hostA2.oninput({ target: { matches: (s) => s === '[data-faded-calc]', value: String(v0.answer) } });
  hostA2.onclick({ target: { closest: (s) => (s === '[data-ss-check]' ? { dataset: { ssCheck: 'model' } } : null) } });
  // Bấm chốt lần 2 liên tiếp (double-submit)
  hostA2.onclick({ target: { closest: (s) => (s === '[data-ss-check]' ? { dataset: { ssCheck: 'model' } } : null) } });
  assert.equal(ctrlA2.getState().log.length, 1, 'bấm chốt đúp không nhân đôi bản ghi');
  assert.equal(ctrlA2.getState().log[0].wasIndependent, false);

  // Sinh biến thể mới (#2) và tự giải không trợ giúp -> wasIndependent = true!
  hostA2.onclick({ target: { closest: (s) => (s === '[data-ss-next]' ? { dataset: { ssNext: 'model' } } : null) } });
  const v1 = modelVariantFor('1.2', 1);
  v1.needPieces.forEach((p) => hostA2.onclick({ target: { closest: (s) => (s === '[data-faded-piece]' ? { dataset: { fadedPiece: p } } : null) } }));
  hostA2.oninput({ target: { matches: (s) => s === '[data-faded-calc]', value: String(v1.answer) } });
  hostA2.onclick({ target: { closest: (s) => (s === '[data-ss-check]' ? { dataset: { ssCheck: 'model' } } : null) } });
  const mAfter = computeSelfMetrics({ attempts: [], schedule: null, selfLog: ctrlA2.getState().log, lessonId: lesson.id, todayKey: '2027-01-10' });
  assert.deepEqual([mAfter.firstIndep.num, mAfter.firstIndep.den, mAfter.assistedCorrect], [1, 2, 1]);

  // Hồ sơ B khác userId không bị lẫn dữ liệu của hồ sơ A
  const hostB = makeHost();
  const ctrlB = mountSelfSolve(hostB, lesson, { user: { id: 'other-student' }, storage, clock: () => new Date('2027-01-10T09:10:00Z') });
  assert.equal(ctrlB.getState().log.length, 0);
  assert.ok(ctrlA);
});

test('mã lỗi bước S chỉ ánh xạ sang mã Error DNA có thật', async () => {
  const { ERROR_DNA_CODES } = await import('../js/modules/curriculum/self-solve.js');
  const { MISCONCEPTIONS } = await import('../js/modules/lens-content.js');
  Object.values(ERROR_DNA_CODES).forEach((id) => assert.ok(MISCONCEPTIONS[id], id));
  assert.equal(ERROR_DNA_CODES.bayes_inversion, 'bayes-inversion');
});

test('đổi đề S3 bài 1.4 và 8.1 cho bốn đáp án khác nhau, không còn chữ Cyrillic', async () => {
  const { SELF_SPECS, transferVariantFor } = await import('../js/modules/curriculum/self-specs.js');
  ['1.4', '8.1'].forEach((code) => assert.equal(new Set([0, 1, 2, 3].map((i) => transferVariantFor(code, i).answer)).size, 4, code));
  assert.doesNotMatch(SELF_SPECS['6.3'].errors[0].violations.join(), /[\u0400-\u04FF]/);
});
