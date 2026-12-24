// Chạy: node --test tests/rbac.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ACTIONS,
  can,
  explainPermission,
  assertCan,
  getOwnedClassIds,
  filterClassesForLecturer,
  filterStudentsForLecturer
} from '../js/permissions.js';
import { migrateDB, CURRENT_SCHEMA_VERSION } from '../js/api.js';

const db = JSON.parse(readFileSync(new URL('../db.json', import.meta.url), 'utf8'));
const student = db.users.find((u) => u.id === 'sv-01');
const gv1 = db.users.find((u) => u.id === 'gv-01');
const gv2 = db.users.find((u) => u.id === 'gv-02');
const admin = db.users.find((u) => u.id === 'ad-01');

test('tách biệt nghiêm ngặt giữa Giảng viên và Quản trị viên', () => {
  // Quản trị viên KHÔNG được soạn bài, tải tài liệu, chấm bài, mở không gian GV hay mở thẳng student-dashboard
  assert.equal(can(admin, ACTIONS.VIEW_TEACHER_SPACE), false);
  assert.equal(can(admin, ACTIONS.WRITE_LESSON_CONTENT), false);
  assert.equal(can(admin, ACTIONS.WRITE_MATERIALS), false);
  assert.equal(can(admin, ACTIONS.WRITE_GRADING), false);
  assert.equal(can(admin, ACTIONS.WRITE_ATTENDANCE), false);
  assert.equal(can(admin, ACTIONS.VIEW_STUDENT_DASHBOARD), false);
  assert.equal(can(admin, ACTIONS.VIEW_STUDENT_TOOLS), false);

  // Quản trị viên ĐƯỢC quản lý tài khoản, lớp, cấu hình, nhật ký
  assert.equal(can(admin, ACTIONS.VIEW_ADMIN_SPACE), true);
  assert.equal(can(admin, ACTIONS.MANAGE_USERS), true);
  assert.equal(can(admin, ACTIONS.MANAGE_CLASSES), true);
  assert.equal(can(admin, ACTIONS.MANAGE_SYSTEM_CONFIG), true);
  assert.equal(can(admin, ACTIONS.VIEW_AUDIT_LOGS), true);

  // Giảng viên KHÔNG được quản trị hệ thống hay mở thẳng student-dashboard
  assert.equal(can(gv1, ACTIONS.VIEW_ADMIN_SPACE), false);
  assert.equal(can(gv1, ACTIONS.MANAGE_USERS), false);
  assert.equal(can(gv1, ACTIONS.MANAGE_CLASSES), false);
  assert.equal(can(gv1, ACTIONS.MANAGE_SYSTEM_CONFIG), false);
  assert.equal(can(gv1, ACTIONS.VIEW_AUDIT_LOGS), false);
  assert.equal(can(gv1, ACTIONS.VIEW_STUDENT_DASHBOARD), false);

  // Giảng viên ĐƯỢC mở không gian giảng dạy và 4 công cụ thực hành minh họa
  assert.equal(can(gv1, ACTIONS.VIEW_TEACHER_SPACE), true);
  assert.equal(can(gv1, ACTIONS.VIEW_STUDENT_TOOLS), true);
  assert.equal(can(gv1, ACTIONS.WRITE_LESSON_CONTENT), true);
  assert.equal(can(gv1, ACTIONS.WRITE_MATERIALS), true);

  // Sinh viên chỉ mở được không gian SV & công cụ SV
  assert.equal(can(student, ACTIONS.VIEW_STUDENT_DASHBOARD), true);
  assert.equal(can(student, ACTIONS.VIEW_STUDENT_TOOLS), true);
  assert.equal(can(student, ACTIONS.VIEW_TEACHER_SPACE), false);
  assert.equal(can(student, ACTIONS.VIEW_ADMIN_SPACE), false);
  assert.equal(can(student, ACTIONS.MANAGE_USERS), false);
});

test('phạm vi lớp phụ trách: GV001 chỉ thấy 23CT1 & 23CT2; GV002 chỉ thấy 23CT3', () => {
  assert.deepEqual(getOwnedClassIds(gv1, db).sort(), ['23CT1', '23CT2']);
  assert.deepEqual(getOwnedClassIds(gv2, db), ['23CT3']);

  assert.equal(filterClassesForLecturer(gv1, db).length, 2);
  assert.equal(filterClassesForLecturer(gv2, db).length, 1);

  const svGv1 = filterStudentsForLecturer(gv1, db);
  const svGv2 = filterStudentsForLecturer(gv2, db);
  assert.equal(svGv1.length, 12);
  assert.equal(svGv2.length, 3);
  assert.ok(svGv1.every((s) => s.className === '23CT1' || s.className === '23CT2'));
  assert.ok(svGv2.every((s) => s.className === '23CT3'));

  // Chấm bài & điểm danh kiểm tra đúng lớp phụ trách
  assert.equal(can(gv1, ACTIONS.WRITE_GRADING, { classId: '23CT1', db }), true);
  assert.equal(can(gv1, ACTIONS.WRITE_GRADING, { classId: '23CT3', db }), false);
  assert.equal(can(gv2, ACTIONS.WRITE_GRADING, { classId: '23CT3', db }), true);
  assert.equal(can(gv2, ACTIONS.WRITE_GRADING, { classId: '23CT1', db }), false);
  assert.equal(can(gv1, ACTIONS.WRITE_ATTENDANCE, { classId: '23CT3', db }), false);
});

test('tài khoản bị khóa, chế độ A1 chỉ đọc và công tắc tính năng G1-G5 (A5)', () => {
  const lockedGv = { ...gv1, status: 'locked' };
  const lockedVerdict = explainPermission(lockedGv, ACTIONS.VIEW_TEACHER_SPACE);
  assert.equal(lockedVerdict.allowed, false);
  assert.equal(lockedVerdict.ruleId, 'ACCOUNT_LOCKED');

  // Chế độ xem với tư cách người dùng (chỉ đọc A1)
  const impSession = { ...admin, impersonating: student };
  assert.equal(can(impSession, ACTIONS.VIEW_STUDENT_DASHBOARD), true);
  assert.equal(can(impSession, ACTIONS.WRITE_STUDENT_PROGRESS), false);
  assert.equal(explainPermission(impSession, ACTIONS.WRITE_STUDENT_PROGRESS).ruleId, 'READ_ONLY_IMPERSONATION');

  // Công tắc tính năng G1 tắt ở lớp 23CT1
  const dbWithFlagOff = {
    ...db,
    featureFlagsByClass: {
      ...db.featureFlagsByClass,
      '23CT1': { G1: false, G2: true, G3: true, G4: true, G5: true }
    }
  };
  assert.equal(can(gv1, ACTIONS.USE_TEACHER_G1, { classId: '23CT1', db: dbWithFlagOff }), false);
  assert.equal(can(gv1, ACTIONS.USE_TEACHER_G1, { classId: '23CT2', db: dbWithFlagOff }), true);

  // assertCan ném lỗi FORBIDDEN có giải thích tiếng Việt
  assert.throws(
    () => assertCan(admin, ACTIONS.WRITE_GRADING),
    (err) => err.code === 'FORBIDDEN' && err.message.includes('không chấm')
  );
});

test('migrateDB nâng cấp an toàn dữ liệu v1 cũ lên schemaVersion 2 không làm mất dữ liệu', () => {
  const legacyV1 = {
    meta: { appName: 'StatLens', version: '1.1.0-demo' },
    users: [
      { id: 'sv-01', role: 'student', name: 'Hoàng Thanh Phú', code: '23110123', className: '23CT1', status: 'active' },
      { id: 'sv-custom-99', role: 'student', name: 'Sinh viên tùy chỉnh', code: '23119999', className: '23CT1', status: 'active' },
      { id: 'gv-01', role: 'lecturer', name: 'Nguyễn Quang Huy', code: 'GV001', status: 'active' },
      { id: 'ad-01', role: 'admin', name: 'Admin', githubHandle: 'statlens-admin-demo', status: 'active' }
    ],
    classes: [
      { id: '23CT1', name: 'Lớp 23CT1', lecturerId: 'gv-01', studentCount: 2 }
    ],
    submissions: [{ id: 'sub-old', studentId: 'sv-custom-99', className: '23CT1', status: 'pending' }]
  };

  const { db: migrated, changed } = migrateDB(legacyV1);
  assert.equal(changed, true);
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.ok(migrated.users.some((u) => u.id === 'sv-custom-99'), 'Giữ nguyên SV tự tạo cũ');
  assert.ok(migrated.submissions.some((s) => s.id === 'sub-old'), 'Giữ nguyên bài nộp cũ');
  assert.ok(migrated.users.some((u) => u.id === 'gv-02'), 'Bổ sung GV002 mẫu');
  assert.ok(migrated.classes.some((c) => c.id === '23CT3'), 'Bổ sung lớp 23CT3 mẫu');
  assert.equal(migrated.systemConfig.distributions.normal, true);
  assert.equal(migrated.featureFlagsByClass['23CT1'].G1, true);

  // Chạy migrateDB lần 2 phải idempotent (changed === false)
  const secondRun = migrateDB(migrated);
  assert.equal(secondRun.changed, false);
});
