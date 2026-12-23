import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { CHAPTER_PLANS, MICRO_LESSONS_BY_ID, getMicroLesson } from '../js/modules/curriculum/registry.js';
import { diagnoseLearnerRationale } from '../js/modules/student/tutor.js';
import { getMisconception } from '../js/modules/lens-content.js';

test('NS81-Q01: All 42/42 lessons have whyItMatters, distinct memoryAnchor, teachBackPrompt, and >= 2 workedExamples (84 total)', () => {
  const lessons = Object.values(MICRO_LESSONS_BY_ID);
  assert.equal(lessons.length, 42, 'Must have exactly 42 micro-lessons');

  let totalWorked = 0;
  for (const lesson of lessons) {
    const nav = lesson.navigate || {};
    assert.ok(typeof nav.whyItMatters === 'string' && nav.whyItMatters.trim().length >= 20, `${lesson.id} missing whyItMatters`);
    assert.ok(typeof nav.memoryAnchor === 'string' && nav.memoryAnchor.trim().length >= 10, `${lesson.id} missing memoryAnchor`);
    assert.notEqual(nav.memoryAnchor.trim(), (nav.intuition || '').trim(), `${lesson.id} memoryAnchor must differ from intuition`);
    assert.ok(typeof nav.teachBackPrompt === 'string' && nav.teachBackPrompt.trim().length >= 15, `${lesson.id} missing teachBackPrompt`);
    assert.ok(Array.isArray(nav.workedExamples) && nav.workedExamples.length >= 2, `${lesson.id} must have >= 2 workedExamples`);
    for (const wk of nav.workedExamples) {
      assert.ok(wk.title && Array.isArray(wk.steps) && wk.steps.length >= 2, `${lesson.id} workedExample incomplete`);
    }
    totalWorked += nav.workedExamples.length;
  }
  assert.ok(totalWorked >= 84, `Expected >= 84 worked examples across 42 lessons, got ${totalWorked}`);
});

test('NS81-Q02 (A81-05): Lesson 4.4 does not claim continuous->Normal or discrete->Binomial, covers Uniform, Poisson, Exponential', () => {
  const l44 = getMicroLesson('ch04-select-model');
  const blob = [l44.navigate.definition, ...(l44.navigate.derivationSteps || []), ...(l44.navigate.assumptions || []), ...(l44.navigate.keyFormulas || [])].join(' ');
  assert.ok(!/\\text\{Liên tục\}\s*\\to\s*N\(/.test(blob), 'Must not oversimplify Liên tục -> Normal');
  assert.ok(/Uniform/.test(blob), 'Must explicitly cover Uniform continuous');
  assert.ok(/Poisson/.test(blob) && /e\^\{?-\\?lambda\}?/.test(blob), 'Must cover Poisson formula');
  assert.ok(/Exp/.test(blob) && /e\^\{?-\\?lambda\s*t\}?/.test(blob), 'Must cover Exponential waiting time');
});

test('NS81-Q03 (A81-06): Lesson 5.1 covers proportional vs equal allocation stratified weighting W_h', () => {
  const l51 = getMicroLesson('ch05-sampling');
  const blob = [
    l51.navigate.definition,
    ...(l51.navigate.derivationSteps || []),
    ...(l51.navigate.workedExamples || []).flatMap((w) => w.steps)
  ].join(' ');
  assert.ok(/phân bổ tỷ lệ/i.test(blob) && /phân bổ đều/i.test(blob), 'Must compare proportional vs equal allocation');
  assert.ok(/W_h/.test(blob) && /70%/.test(blob) && /60%/.test(blob), 'Must include weighted 60/30/10 -> 70% stratified example');
});

test('NS81-Q04 (A81-07): Lesson 6.1 fixes 17/20=85%, states same-variance/iid for SE comparison; Lesson 6.3 covers Wilson score at x=0, n=10', () => {
  const l61 = getMicroLesson('ch06-point-estimate');
  const blob61 = [l61.navigate.counterexample, ...(l61.navigate.assumptions || []), ...(l61.navigate.derivationSteps || [])].join(' ');
  assert.ok(!/86%/.test(blob61), 'Must not claim impossible 86% on n=20 images');
  assert.ok(/17\/20/.test(blob61) && /85%/.test(blob61), 'Must use valid integer count 17/20 = 85%');
  assert.ok(/σ²/.test(blob61) && /i\.i\.d\./.test(blob61), 'Must state same population variance and iid for SE comparison');
  assert.ok(/bất đối xứng/i.test(blob61), 'Must note symmetric CI is only one form');

  const l63 = getMicroLesson('ch06-proportion-ci');
  const blob63 = [l63.navigate.definition, l63.navigate.counterexample, ...(l63.navigate.derivationSteps || [])].join(' ');
  assert.ok(/Wilson/i.test(blob63) && /0,2775/.test(blob63), 'Must include Wilson score interval [0; 0,2775] for x=0, n=10');
});

test('NS81-Q05 (A81-08 & A81-09): Lesson 7.1 defines p-value, alpha upper bound (1/32=0,03125), beta(theta1); Lesson 8.2 states S_{xx} > 0', () => {
  const l71 = getMicroLesson('ch07-hypothesis-logic');
  const blob71 = [l71.navigate.definition, ...(l71.navigate.derivationSteps || []), ...(l71.navigate.assumptions || [])].join(' ');
  assert.ok(/CẬN TRÊN/i.test(blob71) && /0,03125/.test(blob71), 'Must explain alpha as upper bound with discrete 1/32 = 0,03125 example');
  assert.ok(/đối xứng/i.test(blob71), 'Must note two-sided = 2 * one-sided only for symmetric distributions');

  const l82 = getMicroLesson('ch08-ols');
  assert.ok(/S_\{xx\}\s*>\s*0/.test(l82.navigate.intuition), '8.2 intuition must state S_{xx} > 0');
  assert.ok(/S_\{xx\}\s*>\s*0/.test(l82.navigate.definition), '8.2 definition must state S_{xx} > 0');
});

test('NS81-Q06 (A81-13): Verbatim A81-13 prompt diagnoses bayes-inversion (120/200) even when "1000 email" appears in stem', () => {
  const prompt = '1000 email, 200 spam, 150 link, 120 cả hai. Tôi tính 120/200 cho P(spam|link). Vì sao tôi sai và hướng dẫn tự sửa?';
  const res = diagnoseLearnerRationale({ rationaleText: prompt });
  assert.equal(res.schemaVersion, 'diagnosis.v1');
  assert.equal(res.kind, 'candidate');
  assert.deepEqual(res.candidateMisconceptionIds, ['bayes-inversion']);
  assert.equal(res.verificationStatus, 'verified');
  assert.equal(res.suggestedRepairRef, '#curriculum/1/lens/ch01-conditional/N');
  assert.ok(/200/.test(res.observedMismatch) && /150/.test(res.observedMismatch));

  // Verify 120/1000 still diagnoses conditional-denominator when full stem is included
  const promptTotal = '1000 email, 200 spam, 150 link, 120 cả hai. Tôi tính 120/1000 cho P(spam|link). Vì sao tôi sai?';
  const resTotal = diagnoseLearnerRationale({ rationaleText: promptTotal });
  assert.equal(resTotal.kind, 'candidate');
  assert.deepEqual(resTotal.candidateMisconceptionIds, ['conditional-denominator']);
});

test('NS81-Q07 (A81-12): All core misconceptions resolve to an exact micro-lesson ID via getMicroLesson', () => {
  const sampleIds = [
    'bayes-inversion',
    'conditional-denominator',
    'pmf-vs-pdf',
    'use-z-unknown-sigma',
    'misread-pvalue',
    'mean-vs-prediction-interval'
  ];
  for (const id of sampleIds) {
    const m = getMisconception(id);
    assert.ok(m, `Missing misconception ${id}`);
    const lesson = getMicroLesson(m.lessonId);
    assert.ok(lesson && lesson.id, `Misconception ${id} lessonId (${m.lessonId}) must resolve to a canonical micro-lesson`);
  }
});

test('BTL-25 Compliance: db.json has all 10 entities, 16 core role screens, and ai-usage-report.md', () => {
  const db = JSON.parse(fs.readFileSync('db.json', 'utf8'));
  const requiredEntities = ['users', 'courses', 'chapters', 'lessons', 'distributions', 'datasets', 'calculations', 'exercises', 'submissions', 'aiTutorLogs'];
  for (const key of requiredEntities) {
    assert.ok(Array.isArray(db[key]) && db[key].length >= 1, `db.json missing or empty entity: ${key}`);
  }
  const requiredFiles = [
    'index.html',
    'pages/visitor/visitor-distribution-preview.html',
    'pages/visitor/visitor-topic-feedback.html',
    'student-dashboard.html',
    'student-distribution-explorer.html',
    'student-stats-calculator.html',
    'pages/student/student-hypothesis-test.html',
    'pages/student/student-formula-reference.html',
    'teacher-dashboard.html',
    'pages/teacher/teacher-dataset-builder.html',
    'pages/teacher/teacher-exercise-build.html',
    'pages/teacher/teacher-grading.html',
    'pages/teacher/teacher-class-analysis.html',
    'admin-dashboard.html',
    'pages/admin/admin-user-management.html',
    'pages/admin/admin-distribution-config.html',
    'docs/ai-usage-report.md',
    'docs/screen-list.md',
    'design/figma-link.txt'
  ];
  for (const f of requiredFiles) {
    assert.ok(fs.existsSync(f), `Missing BTL-25 required file: ${f}`);
  }
});
