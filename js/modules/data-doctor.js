/**
 * StatLens Data Doctor Engine (js/modules/data-doctor.js)
 * A3. Bác sĩ dữ liệu: phát hiện lớp thiếu giảng viên, mã trùng, tiến độ mồ côi, dữ liệu hỏng.
 * Thuần hàm (không phụ thuộc DOM), hỗ trợ Xem trước (Preview) trước khi áp dụng và hoàn tác qua A2.
 */

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export const ISSUE_TYPE_LABELS = Object.freeze({
  class_no_lecturer: 'Lớp thiếu giảng viên',
  duplicate_code: 'Trùng mã định danh',
  orphan_progress: 'Tiến độ mồ côi',
  corrupt_data: 'Dữ liệu sai định dạng / hỏng',
  student_count_mismatch: 'Lệch sĩ số lớp'
});

/**
 * Quét toàn bộ db và progressMap để phát hiện lỗi toàn vẹn dữ liệu.
 */
export function diagnoseDataHealth(db, progressMap = {}) {
  const issues = [];
  const users = Array.isArray(db?.users) ? db.users : [];
  const classes = Array.isArray(db?.classes) ? db.classes : [];
  const validLecturers = users.filter((u) => u && u.role === 'lecturer' && u.status !== 'locked');
  const fallbackLecturer = validLecturers[0] || users.find((u) => u && u.role === 'lecturer') || null;
  const validClassIds = new Set(classes.map((c) => c?.id).filter(Boolean));
  const userIds = new Set(users.map((u) => u?.id).filter(Boolean));

  // Đếm tải hiện tại của mỗi giảng viên để đề xuất gán cân bằng
  const gvLoad = new Map();
  validLecturers.forEach((g) => gvLoad.set(g.id, 0));
  classes.forEach((c) => {
    if (c?.lecturerId && gvLoad.has(c.lecturerId)) {
      gvLoad.set(c.lecturerId, gvLoad.get(c.lecturerId) + 1);
    }
  });
  const pickLeastLoadedLecturer = () => {
    if (!validLecturers.length) return fallbackLecturer;
    return [...validLecturers].sort((a, b) => (gvLoad.get(a.id) || 0) - (gvLoad.get(b.id) || 0))[0];
  };

  // 1. Lớp không có giảng viên hoặc trỏ tới lecturerId không hợp lệ
  classes.forEach((c) => {
    if (!c || !c.id) return;
    const gv = users.find((u) => u && u.id === c.lecturerId && u.role === 'lecturer');
    if (!gv) {
      const suggested = pickLeastLoadedLecturer();
      issues.push({
        id: `issue-class-nogv-${c.id}`,
        type: 'class_no_lecturer',
        severity: 'critical',
        entityType: 'class',
        entityId: c.id,
        title: `Lớp ${c.id} không có giảng viên phụ trách hợp lệ`,
        detail: c.lecturerId
          ? `Trường lecturerId = "${c.lecturerId}" không khớp bất kỳ tài khoản Giảng viên nào.`
          : 'Trường lecturerId đang để trống.',
        beforeText: `lecturerId = ${c.lecturerId || '(trống)'}`,
        afterText: suggested
          ? `Gán cho ${suggested.name} (${suggested.code || suggested.id})`
          : 'Không có giảng viên khả dụng (cần tạo tài khoản GV trước)',
        canAutoFix: Boolean(suggested),
        fixPayload: suggested ? { lecturerId: suggested.id } : null
      });
    }
  });

  // 2. Mã sinh viên / mã giảng viên bị trùng
  const seenCodes = new Map();
  users.forEach((u, idx) => {
    if (!u || !u.code) return;
    const norm = String(u.code).trim().toLowerCase();
    if (!norm) return;
    if (seenCodes.has(norm)) {
      const first = seenCodes.get(norm);
      const suggestedCode = `${u.code}-DUP${idx}`;
      issues.push({
        id: `issue-dup-code-${u.id}`,
        type: 'duplicate_code',
        severity: 'critical',
        entityType: 'user',
        entityId: u.id,
        title: `Mã định danh "${u.code}" bị trùng lặp`,
        detail: `Tài khoản "${u.name}" (${u.id}) đang dùng trùng mã với "${first.name}" (${first.id}).`,
        beforeText: `code = "${u.code}"`,
        afterText: `Đổi mã tài khoản sau thành "${suggestedCode}" (giữ nguyên tài khoản gốc)`,
        canAutoFix: true,
        fixPayload: { newCode: suggestedCode }
      });
    } else {
      seenCodes.set(norm, u);
    }
  });

  // 3. Tiến độ học mồ côi trong statlens_progress_v2
  Object.keys(progressMap || {}).forEach((sid) => {
    if (sid === 'guest') return;
    if (!userIds.has(sid)) {
      issues.push({
        id: `issue-orphan-prog-${sid}`,
        type: 'orphan_progress',
        severity: 'warning',
        entityType: 'progress',
        entityId: sid,
        title: `Bản ghi tiến độ mồ côi: "${sid}"`,
        detail: `Tồn tại tiến độ trong LocalStorage (statlens_progress_v2) nhưng không có tài khoản tương ứng trong db.users.`,
        beforeText: `progress["${sid}"] tồn tại`,
        afterText: `Xóa bản ghi mồ côi "${sid}" khỏi statlens_progress_v2`,
        canAutoFix: true,
        fixPayload: { studentId: sid }
      });
    }
  });

  // 4. Dữ liệu hỏng: điểm ngoài [0, 10] / NaN, vai trò không hợp lệ, lớp SV không tồn tại
  const scoreFields = ['attendanceScore', 'assignmentScore', 'quizScore'];
  users.forEach((u) => {
    if (!u || !u.id) return;
    if (!['student', 'lecturer', 'admin'].includes(u.role)) {
      issues.push({
        id: `issue-bad-role-${u.id}`,
        type: 'corrupt_data',
        severity: 'critical',
        entityType: 'user',
        entityId: u.id,
        title: `Vai trò không hợp lệ ở tài khoản "${u.name || u.id}"`,
        detail: `Giá trị role = "${u.role}" không nằm trong [student, lecturer, admin].`,
        beforeText: `role = "${u.role}"`,
        afterText: 'Chuẩn hóa về role = "student"',
        canAutoFix: true,
        fixPayload: { field: 'role', value: 'student' }
      });
    }

    if (u.role === 'student') {
      if (u.className && validClassIds.size > 0 && !validClassIds.has(u.className)) {
        const fallbackClass = classes[0].id;
        issues.push({
          id: `issue-bad-class-${u.id}`,
          type: 'corrupt_data',
          severity: 'warning',
          entityType: 'user',
          entityId: u.id,
          title: `Sinh viên "${u.name}" thuộc lớp không tồn tại (${u.className})`,
          detail: `Lớp "${u.className}" không có trong danh sách lớp hệ thống.`,
          beforeText: `className = "${u.className}"`,
          afterText: `Chuyển về lớp hợp lệ "${fallbackClass}"`,
          canAutoFix: true,
          fixPayload: { field: 'className', value: fallbackClass }
        });
      }

      scoreFields.forEach((field) => {
        const val = u[field];
        if (val !== null && val !== undefined && (typeof val !== 'number' || Number.isNaN(val) || val < 0 || val > 10)) {
          const clamped = typeof val === 'number' && Number.isFinite(val)
            ? Math.max(0, Math.min(10, Number(val.toFixed(1))))
            : null;
          issues.push({
            id: `issue-bad-score-${u.id}-${field}`,
            type: 'corrupt_data',
            severity: 'critical',
            entityType: 'user',
            entityId: u.id,
            title: `Điểm hỏng (${field}) của SV "${u.name}"`,
            detail: `Giá trị hiện tại là "${val}", nằm ngoài thang điểm hợp lệ [0, 10].`,
            beforeText: `${field} = ${JSON.stringify(val)}`,
            afterText: `${field} = ${clamped === null ? 'null' : clamped}`,
            canAutoFix: true,
            fixPayload: { field, value: clamped }
          });
        }
      });
    }
  });

  // 5. Lệch sĩ số lưu trong class.studentCount so với thực tế
  classes.forEach((c) => {
    if (!c || !c.id) return;
    const actual = users.filter((u) => u && u.role === 'student' && u.className === c.id).length;
    if (Number(c.studentCount) !== actual) {
      issues.push({
        id: `issue-count-${c.id}`,
        type: 'student_count_mismatch',
        severity: 'warning',
        entityType: 'class',
        entityId: c.id,
        title: `Sĩ số lớp ${c.id} bị lệch`,
        detail: `Trường studentCount đang ghi ${c.studentCount}, thực tế có ${actual} sinh viên.`,
        beforeText: `studentCount = ${c.studentCount}`,
        afterText: `studentCount = ${actual}`,
        canAutoFix: true,
        fixPayload: { actual }
      });
    }
  });

  const byType = {};
  issues.forEach((it) => { byType[it.type] = (byType[it.type] || 0) + 1; });

  return {
    issues,
    summary: {
      total: issues.length,
      critical: issues.filter((i) => i.severity === 'critical').length,
      warning: issues.filter((i) => i.severity === 'warning').length,
      byType
    }
  };
}

/**
 * Áp dụng các bản sửa đã chọn (pure function) và trả về snapshot trước/sau để hỗ trợ hoàn tác (A2).
 */
export function applyDoctorFixes(db, progressMap = {}, selectedIssueIds = []) {
  const selectedSet = new Set(selectedIssueIds);
  const { issues } = diagnoseDataHealth(db, progressMap);
  const toApply = issues.filter((i) => selectedSet.has(i.id) && i.canAutoFix);

  const beforeSnapshot = {
    users: deepClone(db?.users || []),
    classes: deepClone(db?.classes || []),
    progress: deepClone(progressMap || {})
  };

  const nextDb = deepClone(db || {});
  const nextProgress = deepClone(progressMap || {});
  const applied = [];

  toApply.forEach((issue) => {
    if (issue.type === 'class_no_lecturer') {
      const cls = (nextDb.classes || []).find((c) => c.id === issue.entityId);
      if (cls && issue.fixPayload?.lecturerId) {
        cls.lecturerId = issue.fixPayload.lecturerId;
        applied.push(issue);
      }
    } else if (issue.type === 'duplicate_code') {
      const u = (nextDb.users || []).find((x) => x.id === issue.entityId);
      if (u && issue.fixPayload?.newCode) {
        u.code = issue.fixPayload.newCode;
        applied.push(issue);
      }
    } else if (issue.type === 'orphan_progress') {
      if (Object.prototype.hasOwnProperty.call(nextProgress, issue.entityId)) {
        delete nextProgress[issue.entityId];
        applied.push(issue);
      }
    } else if (issue.type === 'corrupt_data') {
      const u = (nextDb.users || []).find((x) => x.id === issue.entityId);
      if (u && issue.fixPayload?.field) {
        u[issue.fixPayload.field] = issue.fixPayload.value;
        applied.push(issue);
      }
    } else if (issue.type === 'student_count_mismatch') {
      const cls = (nextDb.classes || []).find((c) => c.id === issue.entityId);
      if (cls && issue.fixPayload) {
        cls.studentCount = issue.fixPayload.actual;
        applied.push(issue);
      }
    }
  });

  const afterSnapshot = {
    users: deepClone(nextDb.users || []),
    classes: deepClone(nextDb.classes || []),
    progress: deepClone(nextProgress)
  };

  return {
    nextDb,
    nextProgress,
    applied,
    beforeSnapshot,
    afterSnapshot
  };
}

/**
 * Tạo 4 lỗi dữ liệu mẫu (dùng cho nút "Tạo lỗi mẫu thử nghiệm" trong A3 Bác sĩ dữ liệu).
 */
export function buildDemoCorruptions(db, progressMap = {}) {
  const nextDb = deepClone(db || {});
  const nextProgress = deepClone(progressMap || {});

  if (!nextDb.classes.some((c) => c.id === '23CT-DEMO-ERR')) {
    nextDb.classes.push({
      id: '23CT-DEMO-ERR',
      name: 'Lớp mẫu thiếu giảng viên (Demo A3)',
      lecturerId: '',
      studentCount: 5,
      schedule: 'Chưa xếp lịch'
    });
  }
  if (!nextDb.users.some((u) => u.id === 'sv-dup-demo')) {
    nextDb.users.push({
      id: 'sv-dup-demo',
      role: 'student',
      name: 'Nguyễn Văn Trùng Mã (Demo A3)',
      code: '23110123',
      className: '23CT1',
      email: 'dup.demo@sv.edu.vn',
      status: 'active',
      attendanceScore: 15.5,
      assignmentScore: 7.0,
      quizScore: -2
    });
  }
  nextProgress['sv-orphan-demo-999'] = {
    unlockedChapter: 2,
    completedChapters: [1],
    completedExercises: ['ex-1-1'],
    errorRecords: []
  };

  return { nextDb, nextProgress };
}
