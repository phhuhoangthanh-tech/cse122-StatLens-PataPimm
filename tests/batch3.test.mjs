// Chạy: node --test tests/batch3.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  theoreticalMontyHall,
  simulateMontyHall,
  theoreticalBirthdayMatch,
  simulateBirthdayParadox,
  simulateExpectedExamDistribution,
  analyzeStudentEarlyWarnings,
  generateSyntheticClass,
  computeCompositeScore,
  summarizeClassScores
} from '../js/modules/analytics-math.js';

const near = (got, want, tol = 1e-3) => assert.ok(Math.abs(got - want) <= tol, `${got} ≠ ${want} (tol=${tol})`);

test('G2: Monty Hall & Nghịch lý ngày sinh khớp công thức lý thuyết và tái lập theo seed', () => {
  const thMH = theoreticalMontyHall();
  near(thMH.switchRate, 2 / 3, 1e-9);
  near(thMH.stayRate, 1 / 3, 1e-9);

  const sim1 = simulateMontyHall({ trials: 3000, seed: 2026 });
  const sim2 = simulateMontyHall({ trials: 3000, seed: 2026 });
  assert.equal(sim1.switchWins, sim2.switchWins);
  near(sim1.switchRate, 2 / 3, 0.03);
  assert.equal(sim1.switchWins + sim1.stayWins, 3000);

  // Birthday paradox: n=23 -> 0.507297..., n=30 -> 0.706316...
  near(theoreticalBirthdayMatch(23), 0.507297, 1e-4);
  near(theoreticalBirthdayMatch(30), 0.706316, 1e-4);
  assert.equal(theoreticalBirthdayMatch(1), 0);
  assert.equal(theoreticalBirthdayMatch(366), 1);

  const bSim = simulateBirthdayParadox({ groupSize: 23, trials: 2000, seed: 2026 });
  near(bSim.empiricalRate, 0.5073, 0.04);
});

test('G4: Phòng thử đề tính chính xác Poisson-Binomial (tổng xác suất = 1, kỳ vọng & cảnh báo độ khó)', () => {
  // 2 câu độc lập với p1 = 0.5, p2 = 0.8 -> P(0)=0.1, P(1)=0.5, P(2)=0.4; E[X]=1.3 -> 6.5/10
  const exact2 = simulateExpectedExamDistribution([
    { id: 'q1', pCorrect: 0.5 },
    { id: 'q2', pCorrect: 0.8 }
  ]);
  near(exact2.distribution[0].probability, 0.10, 1e-9);
  near(exact2.distribution[1].probability, 0.50, 1e-9);
  near(exact2.distribution[2].probability, 0.40, 1e-9);
  near(exact2.expectedMean10, 6.5, 1e-6);
  near(exact2.passProb, 0.90, 1e-6);
  assert.equal(exact2.verdict, 'balanced');
  assert.ok(exact2.assumptions.length >= 2);

  // Đề quá khó (p = 0.3) -> too_hard
  const hard = simulateExpectedExamDistribution([
    { pCorrect: 0.3 }, { pCorrect: 0.3 }, { pCorrect: 0.3 }, { pCorrect: 0.3 }
  ]);
  assert.equal(hard.verdict, 'too_hard');
  const sumP = hard.distribution.reduce((s, d) => s + d.probability, 0);
  near(sumP, 1, 1e-9);

  // Đề quá dễ (p = 0.92) -> too_easy
  const easy = simulateExpectedExamDistribution([
    { pCorrect: 0.92 }, { pCorrect: 0.92 }, { pCorrect: 0.92 }, { pCorrect: 0.92 }
  ]);
  assert.equal(easy.verdict, 'too_easy');
});

test('G5: Cảnh báo sớm trả về lý do cụ thể (không dùng điểm rủi ro hộp đen)', () => {
  const now = Date.parse('2026-12-23T00:00:00Z');
  const students = [
    { id: 's-ok', code: '001', name: 'SV Ổn', className: '23CT1', quizScore: 8.5 },
    { id: 's-need', code: '002', name: 'SV Kẹt', className: '23CT1', quizScore: 4.0 }
  ];
  const progressMap = {
    's-ok': {
      unlockedChapter: 5,
      completedChapters: [1, 2, 3, 4],
      lastStudiedAt: '2026-12-22T10:00:00Z',
      errorRecords: [],
      chapterProgress: { '5': { viewedPages: [1, 2, 3, 4], totalPages: 7, quizScore: 8.0, completed: false } }
    },
    's-need': {
      unlockedChapter: 2,
      completedChapters: [1],
      lastStudiedAt: '2026-12-10T10:00:00Z',
      errorRecords: [{ id: 'e1' }, { id: 'e2' }],
      chapterProgress: { '2': { viewedPages: [1], totalPages: 8, quizScore: 3.3, completed: false } }
    }
  };
  const chapters = [{ id: 2, code: 'CH02', shortTitle: 'BNN' }, { id: 5, code: 'CH05', shortTitle: 'Mẫu' }];
  const warnings = analyzeStudentEarlyWarnings({ students, progressMap, chapters, nowMs: now });
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].student.id, 's-need');
  assert.ok(warnings[0].reasons.some((r) => r.kind === 'inactive' && r.label.includes('12 ngày')));
  assert.ok(warnings[0].reasons.some((r) => r.kind === 'stuck_chapter' && r.label.includes('CH02')));
  assert.ok(warnings[0].reasons.some((r) => r.kind === 'low_quiz'));
  assert.equal('riskScore' in warnings[0], false, 'Không dùng điểm rủi ro hộp đen');
});

test('A6: Máy tạo dữ liệu giả xác định theo seed và gắn nhãn isSynthetic', () => {
  const g1 = generateSyntheticClass({ classId: '23SIM1', studentCount: 10, distribution: 'bimodal', seed: 777 });
  const g2 = generateSyntheticClass({ classId: '23SIM1', studentCount: 10, distribution: 'bimodal', seed: 777 });
  assert.equal(g1.cls.isSynthetic, true);
  assert.equal(g1.students.length, 10);
  assert.ok(g1.students.every((s) => s.isSynthetic === true && s.className === '23SIM1'));
  assert.deepEqual(g1.scores, g2.scores);
  assert.ok(g1.scores.every((v) => v >= 0 && v <= 10));
});

test('Thống kê điểm theo lớp: tính đúng TB, quá trình 20/40/40, độ lệch chuẩn, tỷ lệ đạt & phổ 5 khoảng', () => {
  const classes = [{ id: '23CT1', name: '23CT1' }, { id: '23CT2', name: '23CT2' }];
  const students = [
    { id: 's1', className: '23CT1', attendanceScore: 10, assignmentScore: 8, quizScore: 8 }, // 0.2*10+0.4*8+0.4*8 = 8.4
    { id: 's2', className: '23CT1', attendanceScore: 6, assignmentScore: 4, quizScore: 4 },  // 0.2*6+0.4*4+0.4*4 = 4.4
    { id: 's3', className: '23CT2', attendanceScore: 9, assignmentScore: 9, quizScore: 9 }   // 9.0
  ];
  near(computeCompositeScore(students[0]), 8.4, 1e-9);
  near(computeCompositeScore(students[1]), 4.4, 1e-9);
  const res = summarizeClassScores(classes, students);
  assert.equal(res.byClass.length, 2);
  near(res.byClass[0].attendance.mean, 8.0, 1e-9);
  near(res.byClass[0].assignment.mean, 6.0, 1e-9);
  near(res.byClass[0].composite.mean, 6.4, 1e-9);
  assert.equal(res.byClass[0].passCount, 1);
  near(res.byClass[0].passRate, 0.5, 1e-9);
  assert.equal(res.byClass[1].composite.sd, null);
  assert.equal(res.overall.passCount, 2);
  assert.equal(res.bins.reduce((s, b) => s + b.count, 0), 3);
  assert.equal(res.bins.find((b) => b.id === 'excellent').count, 1);
});
