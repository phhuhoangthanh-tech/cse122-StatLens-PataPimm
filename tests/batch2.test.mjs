// Chạy: node --test tests/batch2.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  hashStringToSeed,
  buildMisconceptionHeatmap,
  heatmapCellLevel,
  generateVariantExam,
  gradeVariantExam
} from '../js/modules/analytics-math.js';
import {
  diagnoseDataHealth,
  applyDoctorFixes,
  buildDemoCorruptions
} from '../js/modules/data-doctor.js';
import { MISCONCEPTIONS } from '../js/modules/lens-content.js';
import { computeBayes } from '../js/modules/lens-math.js';
import { intervalProbability } from '../js/modules/distribution.js';
import { computeConfidenceInterval, computeHypothesisTest } from '../js/modules/calculator.js';

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
const near = (got, want, tol = 1e-2) => assert.ok(Math.abs(got - want) <= tol, `${got} ≠ ${want}`);

test('G1: buildMisconceptionHeatmap tổng hợp đúng theo chương và ký hiệu mức độ', () => {
  const students = [
    { id: 's1', code: '001', name: 'SV 1', className: '23CT1' },
    { id: 's2', code: '002', name: 'SV 2', className: '23CT1' }
  ];
  const progressMap = {
    s1: {
      errorRecords: [
        { chapterId: 2, misconceptionId: 'bayes-inversion', type: 'Sai suy luận' },
        { chapterId: 7, misconceptionId: 'misread-pvalue', type: 'Sai suy luận' }
      ]
    },
    s2: {
      errorRecords: [
        { chapterId: 2, misconceptionId: 'bayes-inversion', type: 'Sai suy luận' },
        { chapterId: 1, misconceptionId: 'mutually-exclusive-vs-independent', type: 'Sai điều kiện áp dụng' }
      ]
    }
  };
  const matrix = buildMisconceptionHeatmap({
    students,
    progressMap,
    chapters: db.chapters,
    misconceptions: MISCONCEPTIONS
  });
  assert.equal(matrix.totalRecords, 4);
  assert.equal(matrix.topMisconception.id, 'bayes-inversion');
  assert.equal(matrix.topMisconception.chapterCounts[2], 2);
  assert.equal(matrix.topMisconception.affectedStudents.length, 2);
  assert.equal(matrix.topMisconception.reteachSim.simType, 'bayes');
  assert.equal(heatmapCellLevel(0, 2).symbol, '—');
  assert.equal(heatmapCellLevel(2, 2).symbol, '■');
});

test('G3: đề biến thể xác định theo MSSV, đáp án khớp công thức chuẩn và chấm lại chính xác', () => {
  assert.equal(hashStringToSeed('GK-2026-A::23110123'), hashStringToSeed('GK-2026-A::23110123'));
  assert.notEqual(hashStringToSeed('GK-2026-A::23110123'), hashStringToSeed('GK-2026-A::23110145'));

  const ex1 = generateVariantExam({ examCode: 'GK-2026-A', mssv: '23110123' });
  const ex1Repeat = generateVariantExam({ examCode: 'GK-2026-A', mssv: '23110123' });
  const ex2 = generateVariantExam({ examCode: 'GK-2026-A', mssv: '23110145' });

  assert.equal(ex1.seed, ex1Repeat.seed);
  assert.deepEqual(ex1.questions.map((q) => q.expectedAnswer), ex1Repeat.questions.map((q) => q.expectedAnswer));
  assert.notEqual(ex1.seed, ex2.seed);
  ex1.questions.forEach((q) => {
    q.solutionSteps.forEach((step) => {
      assert.ok(!/NaN|undefined/.test(step), `Lời giải chứa giá trị lỗi: ${step}`);
    });
  });

  // Kiểm chứng chéo từng công thức thống kê với đáp án độc lập
  const qBayes = ex1.questions.find((q) => q.templateId === 'bayes-diagnostic');
  const bCheck = computeBayes({
    prevalence: qBayes.params.prevalencePct / 100,
    tpr: qBayes.params.tprPct / 100,
    fpr: qBayes.params.fprPct / 100
  });
  near(qBayes.expectedAnswer, bCheck.posterior * 100, 0.02);

  const qNorm = ex1.questions.find((q) => q.templateId === 'normal-interval');
  const nCheck = intervalProbability('normal', { mu: qNorm.params.mu, sigma: qNorm.params.sigma }, qNorm.params.a, qNorm.params.b);
  near(qNorm.expectedAnswer, nCheck * 100, 0.02);

  const qCI = ex1.questions.find((q) => q.templateId === 'ci-mean-t');
  const ciCheck = computeConfidenceInterval({ values: qCI.params.values, confidence: 0.95 });
  near(qCI.expectedAnswer, ciCheck.margin, 0.005);

  const qHT = ex1.questions.find((q) => q.templateId === 'hypothesis-t-stat');
  const htCheck = computeHypothesisTest({ values: qHT.params.values, mu0: qHT.params.mu0, alpha: 0.05, tail: 'two' });
  near(qHT.expectedAnswer, htCheck.statVal, 0.005);

  // Chấm tự động hỗ trợ dấu phẩy thập phân và ký tự %
  const allCorrectAnswers = {};
  ex1.questions.forEach((q) => {
    allCorrectAnswers[q.id] = String(q.expectedAnswer).replace('.', ',') + (q.unit === '%' ? '%' : '');
  });
  const gFull = gradeVariantExam(ex1, allCorrectAnswers);
  assert.equal(gFull.score10, 10);
  assert.equal(gFull.correctCount, 4);

  // Chấm lại với 2 câu sai -> 5/10
  const halfAnswers = { ...allCorrectAnswers, [ex1.questions[0].id]: '999', [ex1.questions[1].id]: '' };
  const gHalf = gradeVariantExam(ex1, halfAnswers);
  assert.equal(gHalf.score10, 5);
  assert.equal(gHalf.correctCount, 2);
});

test('A3: Bác sĩ dữ liệu phát hiện đủ 4 nhóm lỗi và sửa sạch sau khi áp dụng', () => {
  const cleanProgress = {};
  db.users.filter((u) => u.role === 'student').forEach((u) => { cleanProgress[u.id] = { unlockedChapter: 1 }; });
  const initialReport = diagnoseDataHealth(db, cleanProgress);
  assert.equal(initialReport.summary.total, 0);

  const { nextDb: dirtyDb, nextProgress: dirtyProg } = buildDemoCorruptions(db, cleanProgress);
  const dirtyReport = diagnoseDataHealth(dirtyDb, dirtyProg);
  assert.ok(dirtyReport.summary.total >= 5, `Kỳ vọng >= 5 lỗi mẫu, nhận ${dirtyReport.summary.total}`);
  assert.ok(dirtyReport.issues.some((i) => i.type === 'class_no_lecturer'));
  assert.ok(dirtyReport.issues.some((i) => i.type === 'duplicate_code'));
  assert.ok(dirtyReport.issues.some((i) => i.type === 'orphan_progress'));
  assert.ok(dirtyReport.issues.some((i) => i.type === 'corrupt_data'));

  const allFixableIds = dirtyReport.issues.filter((i) => i.canAutoFix).map((i) => i.id);
  const fixed = applyDoctorFixes(dirtyDb, dirtyProg, allFixableIds);
  assert.equal(fixed.applied.length, allFixableIds.length);
  assert.equal(diagnoseDataHealth(fixed.nextDb, fixed.nextProgress).summary.total, 0);
  // Snapshot trước khi sửa phải vẫn giữ nguyên trạng thái lỗi để A2 hoàn tác được
  assert.ok(diagnoseDataHealth({ ...fixed.nextDb, users: fixed.beforeSnapshot.users, classes: fixed.beforeSnapshot.classes }, fixed.beforeSnapshot.progress).summary.total >= 5);
});
