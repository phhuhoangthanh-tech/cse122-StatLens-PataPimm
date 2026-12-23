// Chạy: node --test tests/deep-curriculum.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  factorial, permutations, combinations, multinomialPartition,
  computeConditionalTable, computeWeightedProbability, simulateWeightedTrials,
  computeDiscreteExpectationVariance, hypergeometricPMF,
  computeChiSquareVarianceStat, computeProportionCI, computeSampleSize,
  computeOneProportionZTest, computePairedTTest, computeTwoProportionZTest,
  computeSimpleOLS
} from '../js/modules/lens-math.js';
import {
  CHAPTER_PLANS, MICRO_LESSONS_BY_ID, LEGACY_LESSON_ALIAS,
  getChapterPlan, getMicroLesson, getFullCourseMockExam, getCurriculumStats
} from '../js/modules/curriculum/registry.js';
import { MISCONCEPTIONS } from '../js/modules/lens-content.js';
import {
  normalizeLensState, getLensEvidenceSummary,
  updateObjectiveSchedule, getDueReviewQueue, toLocalDateKey, addLocalDays
} from '../js/api.js';
import { parseNumericAnswer } from '../js/modules/curriculum/deep-renderer.js';
import { simulateCoinFlips, CH00_CHAPTER_MAP, CH00_REFRESHER } from '../js/modules/curriculum/ch00-intro.js';

const hasValidQuestion = (q) => (
  q && (q.kind === 'constructed'
    ? q.fields?.length > 0 && q.fields.every((f) => (f.options ? f.options.includes(f.answer) : Number.isFinite(f.answer)))
    : q.kind === 'numeric' ? Number.isFinite(q.answer) : (Array.isArray(q.options) && q.options.some((o) => o.isCorrect)))
);

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
const near = (got, want, tol = 1e-3) => assert.ok(Math.abs(got - want) <= tol, `${got} ≠ ${want} (tol ${tol})`);

test('V4.0 coverage: đủ 8 chương, 42 micro-lessons + 8 checkpoints/capstones = 50 đơn vị, 0 placeholder PDF-fallback', () => {
  const stats = getCurriculumStats();
  assert.equal(stats.lessons, 42);
  assert.equal(stats.checkpoints, 8);
  assert.equal(stats.totalUnits, 50);

  for (let ch = 1; ch <= 8; ch++) {
    const plan = getChapterPlan(ch);
    assert.ok(plan, `Thiếu chapter plan ${ch}`);
    assert.equal(plan.chapterId, ch);
    assert.ok(plan.exam.decisionTree.length >= 3);
    assert.ok(plan.exam.essayExample.solutionSteps.length >= 2);
    assert.ok(plan.checkpoint.items.length >= 2);

    plan.lessons.forEach((l) => {
      assert.equal(l.chapterId, ch);
      assert.ok(l.locate.predictionOptions.some((o) => o.isCorrect), `${l.id}: thiếu đáp án đúng L`);
      assert.ok(l.explore.check.options.some((o) => o.isCorrect), `${l.id}: thiếu câu kiểm tra E`);
      assert.ok(l.navigate.definition && l.navigate.intuition && l.navigate.counterexample, `${l.id}: thiếu nội dung tự đủ N`);
      assert.ok(l.navigate.workedExample.steps.length >= 2, `${l.id}: thiếu worked example N`);
      assert.ok(hasValidQuestion(l.navigate.guidedCheck), `${l.id}: thiếu guided check N`);
      assert.ok(hasValidQuestion(l.solve.caseQuestion), `${l.id}: thiếu case S`);
      assert.ok(hasValidQuestion(l.solve.transferQuestion) && hasValidQuestion(l.solve.freshVariant), `${l.id}: thiếu biến thể v1/v2 S`);
      assert.ok(l.solve.transferQuestion.isTransfer && l.solve.freshVariant.isTransfer, `${l.id}: thiếu cờ isTransfer S`);
      assert.equal(l.solve.freshVariant.variantId, 'v2');

      // Kiểm tra không có tham chiếu misconception không tồn tại
      const allOpts = [
        ...l.locate.predictionOptions,
        ...(l.explore.check.options || []),
        ...(l.navigate.guidedCheck.options || []),
        ...(l.solve.caseQuestion.options || []),
        ...(l.solve.transferQuestion.options || []),
        ...(l.solve.freshVariant.options || []),
        l.navigate.guidedCheck,
        l.solve.transferQuestion,
        l.solve.freshVariant
      ];
      allOpts.forEach((o) => {
        if (o.misconceptionId) {
          assert.ok(MISCONCEPTIONS[o.misconceptionId], `${l.id}: misconceptionId không tồn tại: ${o.misconceptionId}`);
        }
      });
    });
  }

  // Legacy alias 8 chương đều map sang micro-lesson thật
  Object.keys(LEGACY_LESSON_ALIAS).forEach((legacyId) => {
    assert.ok(getMicroLesson(legacyId), `Alias ${legacyId} không resolve được`);
  });

  // Đề tích hợp toàn khóa có đủ 8 câu trải đều 8 chương
  assert.equal(getFullCourseMockExam().length, 8);
});

test('V4.0 CH01 math benchmarks: counting, conditional table, weighted die, independence', () => {
  assert.equal(Math.pow(5, 3), 125);
  assert.equal(permutations(5, 3), 60);
  assert.equal(combinations(5, 3), 10);
  assert.equal(combinations(12, 2), 66);
  assert.equal(multinomialPartition(5, [2, 2, 1]), 30);
  assert.equal(combinations(5, 0), 1);
  assert.equal(combinations(5, 6), 0);
  assert.equal(factorial(0), 1);

  const ct = computeConditionalTable({ total: 1000, countA: 200, countB: 150, joint: 120 });
  assert.equal(ct.union, 230);
  assert.equal(ct.exactlyOne, 110);
  assert.equal(ct.neither, 770);
  near(ct.pAGivenB, 0.80, 1e-9);
  near(ct.pBGivenA, 0.60, 1e-9);

  const ctZeroB = computeConditionalTable({ total: 1000, countA: 200, countB: 0, joint: 0 });
  assert.equal(ctZeroB.pAGivenB, null);
  assert.throws(() => computeConditionalTable({ total: 100, countA: 60, countB: 60, joint: 10 }));

  const ctIndep = computeConditionalTable({ total: 1000, countA: 300, countB: 400, joint: 120 });
  assert.equal(ctIndep.independent, true);
  assert.equal(ctIndep.mutuallyExclusive, false);
  const ctMutEx = computeConditionalTable({ total: 1000, countA: 300, countB: 400, joint: 0 });
  assert.equal(ctMutEx.mutuallyExclusive, true);
  assert.equal(ctMutEx.independent, false);

  const wDie = computeWeightedProbability([
    { label: '1', weight: 1 }, { label: '2', weight: 2 }, { label: '3', weight: 1 },
    { label: '4', weight: 2 }, { label: '5', weight: 1 }, { label: '6', weight: 2 }
  ]);
  near(wDie[0].prob + wDie[1].prob + wDie[2].prob, 4 / 9, 1e-9);
  const sim1 = simulateWeightedTrials(wDie, 600, 2026);
  const sim2 = simulateWeightedTrials(wDie, 600, 2026);
  assert.deepEqual(sim1.outcomes.map((o) => o.count), sim2.outcomes.map((o) => o.count));
});

test('V4.0 CH02–CH08 math benchmarks (mục 5.3)', () => {
  // CH03: E/Var X={2,8}, Y={4,6}
  const sx = computeDiscreteExpectationVariance([{ x: 2, p: 0.5 }, { x: 8, p: 0.5 }]);
  const sy = computeDiscreteExpectationVariance([{ x: 4, p: 0.5 }, { x: 6, p: 0.5 }]);
  near(sx.mean, 5, 1e-9); near(sx.variance, 9, 1e-9); near(sx.sd, 3, 1e-9);
  near(sy.mean, 5, 1e-9); near(sy.variance, 1, 1e-9); near(sy.sd, 1, 1e-9);
  assert.throws(() => computeDiscreteExpectationVariance([{ x: 1, p: 0.6 }, { x: 2, p: 0.6 }]));

  // CH04: Hypergeometric H(12, 3, 4), P(X=2) = 108/495 ≈ 0.2181818
  near(hypergeometricPMF(2, 12, 3, 4), 108 / 495, 1e-7);
  assert.equal(hypergeometricPMF(4, 12, 3, 4), 0);

  // CH05: Chi-square variance stat n=10, s^2=4, sigma0^2=2 → 18, df=9
  const chi = computeChiSquareVarianceStat({ n: 10, sampleVariance: 4, sigma0Sq: 2 });
  assert.equal(chi.df, 9);
  near(chi.statVal, 18, 1e-9);

  // CH06: Proportion CI 70/100 → [0.6102, 0.7898]; Sample size ceil 139 & 385
  const pci = computeProportionCI({ x: 70, n: 100, confidence: 0.95 });
  near(pci.lower, 0.6102, 1e-3);
  near(pci.upper, 0.7898, 1e-3);
  assert.equal(computeProportionCI({ x: 0, n: 10 }).boundaryWarning, true);
  assert.equal(computeSampleSize({ margin: 2, sigma: 12, confidence: 0.95 }).n, 139);
  assert.equal(computeSampleSize({ margin: 0.05, p: 0.5, confidence: 0.95 }).n, 385);

  // CH07: Paired t D=[1,2,3,4,5] → t ≈ 4.24264, df=4; One-proportion 85/100 vs 0.90 → z ≈ -1.6667, p ≈ 0.04779
  const pt = computePairedTTest({ diffs: [1, 2, 3, 4, 5], mu0: 0, tail: 'two' });
  assert.equal(pt.df, 4);
  near(pt.statVal, 4.24264, 1e-4);

  const op = computeOneProportionZTest({ x: 85, n: 100, p0: 0.9, tail: 'left' });
  near(op.z, -1.66667, 1e-4);
  near(op.pValue, 0.04779, 1e-4);

  const ab = computeTwoProportionZTest({ x1: 40, n1: 200, x2: 54, n2: 200, tail: 'two' });
  near(ab.z, 1.65095, 1e-3);
  near(ab.ci[0], -0.0128, 1e-3);
  near(ab.ci[1], 0.1528, 1e-3);

  // CH08: OLS x=[1,2,3,4], y=[2,4,5,7] → b=1.6, a=0.5, SSE=0.2, SST=13, R²≈0.984615, df=2, t≈11.3137, CI/PI at 2.5
  const ols = computeSimpleOLS([{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }, { x: 4, y: 7 }]);
  near(ols.slope, 1.6, 1e-9);
  near(ols.intercept, 0.5, 1e-9);
  near(ols.sse, 0.2, 1e-9);
  near(ols.sst, 13, 1e-9);
  near(ols.r2, 12.8 / 13, 1e-6);
  assert.equal(ols.df, 2);
  near(ols.seSlope, 0.141421, 1e-4);
  near(ols.tSlope, 11.3137, 1e-3);
  const pred = ols.predict(2.5, 0.95);
  near(pred.meanCI[0], 3.8197, 1e-3);
  near(pred.meanCI[1], 5.1803, 1e-3);
  near(pred.predInterval[0], 2.9788, 1e-3);
  near(pred.predInterval[1], 6.0212, 1e-3);

  // Exact fit edge case: (1,3),(2,5),(3,7) → SSE = 0, tSlope = null (no NaN/Infinity)
  const exact = computeSimpleOLS([{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }]);
  assert.equal(exact.exactFit, true);
  assert.equal(exact.tSlope, null);
});

test('V4.0 Evidence State Machine: chống bấm lại thành độc lập & tách dữ liệu legacy', () => {
  const summary = getLensEvidenceSummary({
    lens: {
      version: 2,
      lessons: {
        'ch01-sample-space': { steps: { L: { status: 'visited' }, E: { status: 'visited' } } },
        'ch01-conditional': { steps: { L: { status: 'evidence_submitted' }, E: { status: 'evidence_submitted' }, N: { status: 'evidence_submitted' }, S: { status: 'evidence_submitted' } } }
      },
      attempts: [
        // Lần bấm thứ 2 đúng trên cùng variant v1 sau khi lần 1 sai -> KHÔNG được tính độc lập
        { schemaVersion: 2, questionId: 'q-same', variantId: 'v1', chapterId: 1, isCorrect: true, firstSubmission: false, exposureBeforeSubmit: true, wasIndependent: false, hintCount: 0, isTransfer: true },
        { schemaVersion: 2, questionId: 'q-same', variantId: 'v1', chapterId: 1, isCorrect: false, firstSubmission: true, exposureBeforeSubmit: false, wasIndependent: true, hintCount: 0, isTransfer: true },
        // Biến thể mới v2 đúng lần đầu, không gợi ý -> ĐƯỢC tính độc lập & transferPassed
        { schemaVersion: 2, questionId: 'q-same', variantId: 'v2', chapterId: 1, isCorrect: true, firstSubmission: true, exposureBeforeSubmit: false, wasIndependent: true, hintCount: 0, isTransfer: true },
        // Dữ liệu legacy v1 (chưa có exposure proof) -> không nâng khống thành độc lập V2
        { questionId: 'q-old', chapterId: 1, isCorrect: true, wasIndependent: true, hintCount: 0 }
      ],
      reviewQueue: []
    }
  });
  assert.equal(summary.lessonsCompleted, 1); // ch01-sample-space chỉ visited nên KHÔNG tính hoàn thành!
  assert.equal(summary.independentCorrect, 1); // chỉ q-same::v2
  assert.equal(summary.hintedCorrect, 2); // q-same::v1 (retry) và q-old (legacy)
  assert.equal(summary.transferPassed, 1);
  assert.equal(summary.legacyUnverified, 1);
});

test('V4.0 PDF-free static verification: student-dashboard.html không preload PDF.js', () => {
  const dashHtml = readFileSync(new URL('../student-dashboard.html', import.meta.url), 'utf8');
  assert.ok(!dashHtml.includes('pdf.min.js'), 'student-dashboard.html không được preload pdf.min.js');
  const readerJs = readFileSync(new URL('../js/modules/student/pdf-reader.js', import.meta.url), 'utf8');
  assert.ok(readerJs.includes('ensurePdfJsLoaded'), 'pdf-reader.js phải lazy-load PDF.js');
});

test('V5.0 Beginner-First: 3 tabs cấp cao, CH00, numeric parser và khắc phục lỗi audit 0.4', () => {
  // 1. Numeric parser hỗ trợ dấu phẩy tiếng Việt, phân số và %
  near(parseNumericAnswer('0,14'), 0.14, 1e-9);
  near(parseNumericAnswer('14%'), 0.14, 1e-9);
  near(parseNumericAnswer('1/6'), 1 / 6, 1e-9);
  near(parseNumericAnswer('−1,5'), -1.5, 1e-9);
  assert.equal(parseNumericAnswer('abc'), null);

  // 2. CH00 Coin Flip deterministic + 8-chapter map + 4-card refresher
  const c1 = simulateCoinFlips(1000, 2026);
  const c2 = simulateCoinFlips(1000, 2026);
  assert.equal(c1.heads, c2.heads);
  assert.equal(c1.heads + c1.tails, 1000);
  assert.ok(Math.abs(c1.finalProp - 0.5) < 0.08);
  assert.equal(CH00_CHAPTER_MAP.length, 8);
  assert.equal(CH00_REFRESHER.length, 4);

  // 3. Không lộ đáp án ở bước L của bài 1.6 và 8.2
  const l16 = getMicroLesson('ch01-conditional');
  assert.ok(!l16.locate.decisionQuestion.includes('80%') && !l16.locate.decisionQuestion.includes('60%'));
  const l82 = getMicroLesson('ch08-ols');
  assert.ok(!l82.locate.predictionPrompt.includes('S_{xx}') && !l82.locate.predictionPrompt.includes('S_{xy}'));
  assert.equal(l82.navigate.guidedCheck.kind, 'numeric');
  assert.equal(l82.navigate.guidedCheck.answer, 2);

  // 4. Sửa diễn đạt bài 2.1 và 2.5
  const l21 = getMicroLesson('ch02-bayes');
  assert.ok(l21.navigate.counterexample.includes('10.000') && l21.navigate.counterexample.includes('94,95%'));
  const l25 = getMicroLesson('ch02-conditional-rv');
  assert.ok(l25.navigate.assumptions[0].includes('f_{XY}(x,y) = f_X(x)'));

  // 5. 3 tab cấp cao + gỡ overclaim "tự đủ 100% kiến thức" trong curriculum.js
  const curJs = readFileSync(new URL('../js/modules/student/curriculum.js', import.meta.url), 'utf8');
  assert.ok(curJs.includes('Học hiểu sâu') && curJs.includes('Ôn thi') && curJs.includes('Đọc tài liệu PDF'));
  assert.ok(!curJs.includes('tự đủ 100% kiến thức'));
});

test('V6.0 P0 Zero-Leak Sweep & Math Precision (8/8 chương + 6 tác vụ/checkpoint)', () => {
  // 1. Không một placeholder hoặc prompt câu numeric nào được lộ đáp án trước khi nộp
  const rendererSrc = readFileSync(new URL('../js/modules/curriculum/deep-renderer.js', import.meta.url), 'utf8');
  assert.ok(!rendererSrc.includes("VD: 0,14 hoặc 1/6"), 'deep-renderer.js không được dùng placeholder lộ số');

  for (let ch = 1; ch <= 8; ch++) {
    const plan = getChapterPlan(ch);
    assert.ok(plan.checkpoint.items.length >= 6, `CH0${ch} checkpoint cần >= 6 tác vụ (hiện có ${plan.checkpoint.items.length})`);
    const allItems = [
      ...plan.checkpoint.items,
      ...plan.lessons.flatMap((l) => [l.explore.check, l.navigate.guidedCheck, l.solve.caseQuestion, l.solve.transferQuestion, l.solve.freshVariant])
    ].filter(Boolean);

    allItems.forEach((item) => {
      if (item.kind === 'numeric') {
        const ph = String(item.placeholder || '');
        const ansDot = String(item.answer);
        const ansComma = ansDot.replace('.', ',');
        const ansPctDot = String(Number((item.answer * 100).toFixed(2)));
        const ansPctComma = ansPctDot.replace('.', ',');
        assert.ok(!ph.includes(ansDot) && !ph.includes(ansComma) && !ph.includes(ansPctDot) && !ph.includes(ansPctComma),
          `LEAK ở placeholder của ${item.id}: "${ph}" chứa đáp án ${item.answer}`);
        assert.ok(!ph.startsWith('VD:'), `Placeholder của ${item.id} không nên chứa số ví dụ cụ thể: "${ph}"`);
      }
    });
  }

  // 2. P0 Math precision: 1.1 A ⊆ Ω, 1.4 cộng đếm được, 1.6 định nghĩa tổng quát, 1.7 P(A)=0
  const l11 = getMicroLesson('ch01-sample-space');
  assert.ok(l11.navigate.definition.includes('A ⊆ Ω'));
  const l14 = getMicroLesson('ch01-probability-model');
  assert.ok(l14.navigate.definition.includes('Cộng đếm được'));
  const l16 = getMicroLesson('ch01-conditional');
  assert.ok(l16.navigate.derivationSteps.join(' ').includes('không suy ra từ phép đếm'));
  const l17 = getMicroLesson('ch01-independence');
  assert.ok(l17.navigate.definition.includes('khi P(A) > 0'));

  // 3. Locale parsing cho 0.032 / 0,032 / 3.2% / 3,2%
  near(parseNumericAnswer('0.032'), 0.032, 1e-9);
  near(parseNumericAnswer('0,032'), 0.032, 1e-9);
  near(parseNumericAnswer('3.2%'), 0.032, 1e-9);
  near(parseNumericAnswer('3,2%'), 0.032, 1e-9);
});

test('V6.0 Retention Scheduler D0/+1/+3/+7/+14/+30 (Fake Clock 9.4.5)', () => {
  // Trace đúng lịch 9.4.5: 20/12 -> 21/12 -> 23/12 -> 27/12 -> 03/01 -> 19/01
  const d = (iso) => new Date(`${iso}T10:00:00`);
  let st = updateObjectiveSchedule(null, { isCorrect: true, wasIndependent: true, now: d('2026-12-20'), objectiveId: 'ch1.conditional' });
  assert.equal(st.reviewStage, 0);
  assert.equal(st.nextDueDate, '2026-12-21');

  // Luyện tập lại trong cùng ngày hoặc trước ngày đến hạn -> KHÔNG tăng stage
  const sameDay = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2026-12-20') });
  assert.equal(sameDay.reviewStage, 0);
  assert.equal(sameDay.nextDueDate, '2026-12-21');

  // Đúng độc lập vào ngày 21/12 -> stage 1, due 23/12 (+2 ngày)
  st = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2026-12-21') });
  assert.equal(st.reviewStage, 1);
  assert.equal(st.nextDueDate, '2026-12-23');

  // Luyện sớm vào 22/12 -> KHÔNG tăng stage
  const early = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2026-12-22') });
  assert.equal(early.reviewStage, 1);
  assert.equal(early.nextDueDate, '2026-12-23');

  // Đúng có gợi ý (không độc lập) vào 23/12 -> KHÔNG tăng stage
  const guided = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: false, now: d('2026-12-23') });
  assert.equal(guided.reviewStage, 1);

  // Đúng độc lập các mốc tiếp theo: 23/12 -> 27/12 -> 03/01 -> 19/01 -> retained
  st = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2026-12-23') });
  assert.equal(st.reviewStage, 2);
  assert.equal(st.nextDueDate, '2026-12-27');

  st = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2026-12-27') });
  assert.equal(st.reviewStage, 3);
  assert.equal(st.nextDueDate, '2027-01-03');

  st = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2027-01-03') });
  assert.equal(st.reviewStage, 4);
  assert.equal(st.nextDueDate, '2027-01-19');

  st = updateObjectiveSchedule(st, { isCorrect: true, wasIndependent: true, now: d('2027-01-19') });
  assert.equal(st.reviewStage, 5);
  assert.equal(st.status, 'retained');
  assert.equal(st.nextDueDate, null);

  // Trễ hạn: due 21/12 nhưng ôn vào 25/12 -> chỉ tăng ĐÚNG 1 bậc (stage 1) và hẹn 27/12
  let late = updateObjectiveSchedule(null, { isCorrect: true, wasIndependent: true, now: d('2026-12-20'), objectiveId: 'ch1.late' });
  late = updateObjectiveSchedule(late, { isCorrect: true, wasIndependent: true, now: d('2026-12-25') });
  assert.equal(late.reviewStage, 1);
  assert.equal(late.nextDueDate, '2026-12-27');

  // Sai ở kỳ đến hạn -> mở needsRepair, sau đó đúng độc lập mới reset stage 0 và hẹn +1 ngày
  late = updateObjectiveSchedule(late, { isCorrect: false, wasIndependent: true, now: d('2026-12-27'), misconceptionId: 'conditional-denominator' });
  assert.equal(late.needsRepair, true);
  assert.equal(late.status, 'needsRepair');
  late = updateObjectiveSchedule(late, { isCorrect: true, wasIndependent: true, now: d('2026-12-28') });
  assert.equal(late.needsRepair, false);
  assert.equal(late.reviewStage, 0);
  assert.equal(late.nextDueDate, '2026-12-29');

  // Queue prioritization & cap
  const q = getDueReviewQueue({
    lens: {
      schedules: {
        a: { objectiveId: 'a', chapterId: 2, nextDueDate: '2026-12-20', needsRepair: false, status: 'scheduled' },
        b: { objectiveId: 'b', chapterId: 1, nextDueDate: '2026-12-25', needsRepair: true, status: 'needsRepair' },
        c: { objectiveId: 'c', chapterId: 3, nextDueDate: '2026-12-30', needsRepair: false, status: 'scheduled' }
      }
    }
  }, { now: d('2026-12-26'), limit: 5 });
  assert.deepEqual(q.map((x) => x.objectiveId), ['b', 'a']);
});
