/**
 * StatLens Centralized RBAC & Permission Engine (js/permissions.js)
 * Nguồn kiểm tra phân quyền duy nhất: can(user, action, resource).
 * Áp dụng cho: hiển thị menu, bảo vệ URL trực tiếp, và mọi thao tác ghi.
 *
 * LƯU Ý BẢO MẬT: Đây là kiểm tra phân quyền phía trình duyệt (LocalStorage demo),
 * chỉ dùng minh họa kiến trúc RBAC — không thay thế xác thực/phân quyền phía máy chủ.
 */

export const ROLES = Object.freeze({
  STUDENT: 'student',
  LECTURER: 'lecturer',
  ADMIN: 'admin',
  GUEST: 'guest'
});

export const ROLE_LABELS = Object.freeze({
  student: 'Sinh viên',
  lecturer: 'Giảng viên',
  admin: 'Quản trị viên',
  guest: 'Khách'
});

export const ROLE_HOME_PAGES = Object.freeze({
  student: 'student-dashboard.html',
  lecturer: 'teacher-dashboard.html',
  admin: 'admin-dashboard.html',
  guest: 'index.html'
});

/** Danh sách hành động chuẩn hóa cho toàn hệ thống */
export const ACTIONS = Object.freeze({
  // Không gian Sinh viên
  VIEW_STUDENT_DASHBOARD: 'view:student_dashboard',
  VIEW_STUDENT_TOOLS: 'view:student_tools',
  WRITE_STUDENT_PROGRESS: 'write:student_progress',

  // Không gian Giảng viên
  VIEW_TEACHER_SPACE: 'view:teacher_space',
  VIEW_CLASS_DATA: 'view:class_data',
  WRITE_LESSON_CONTENT: 'write:lesson_content',
  WRITE_MATERIALS: 'write:materials',
  WRITE_DATASETS: 'write:datasets',
  WRITE_EXERCISES: 'write:exercises',
  WRITE_GRADING: 'write:grading',
  WRITE_ATTENDANCE: 'write:attendance',
  WRITE_STUDENT_REMINDER: 'write:student_reminder',
  WRITE_QA_REPLY: 'write:qa_reply',
  WRITE_INTERVENTION_NOTE: 'write:intervention_note',
  USE_TEACHER_G1: 'use:teacher_g1',
  USE_TEACHER_G2: 'use:teacher_g2',
  USE_TEACHER_G3: 'use:teacher_g3',
  USE_TEACHER_G4: 'use:teacher_g4',
  USE_TEACHER_G5: 'use:teacher_g5',

  // Không gian Quản trị viên
  VIEW_ADMIN_SPACE: 'view:admin_space',
  MANAGE_USERS: 'manage:users',
  MANAGE_CLASSES: 'manage:classes',
  MANAGE_SYSTEM_CONFIG: 'manage:system_config',
  MANAGE_FEATURE_FLAGS: 'manage:feature_flags',
  VIEW_AUDIT_LOGS: 'view:audit_logs',
  MANAGE_AUDIT_LOGS: 'manage:audit_logs',
  MANAGE_DATA_DOCTOR: 'manage:data_doctor',
  USE_RBAC_SANDBOX: 'use:rbac_sandbox',
  MANAGE_SYNTHETIC_DATA: 'manage:synthetic_data',
  USE_IMPERSONATION: 'use:impersonation',

  // Dùng chung có phạm vi theo vai trò
  VIEW_PROFILE: 'view:profile',
  VIEW_NOTIFICATIONS: 'view:notifications',
  VIEW_SETTINGS: 'view:settings'
});

/** Danh mục mô tả hành động tiếng Việt (dùng chung cho A4 Sân thử phân quyền và thông báo lỗi) */
export const ACTION_CATALOG = Object.freeze([
  { action: ACTIONS.VIEW_STUDENT_DASHBOARD, label: 'Mở không gian học Sinh viên', group: 'Sinh viên', isWrite: false },
  { action: ACTIONS.VIEW_STUDENT_TOOLS, label: 'Mở công cụ thực hành (Phân phối, Máy tính, Kiểm định, Công thức)', group: 'Sinh viên', isWrite: false },
  { action: ACTIONS.WRITE_STUDENT_PROGRESS, label: 'Lưu tiến độ học & nộp bài tập của bản thân', group: 'Sinh viên', isWrite: true },

  { action: ACTIONS.VIEW_TEACHER_SPACE, label: 'Mở không gian Giảng dạy', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.VIEW_CLASS_DATA, label: 'Xem dữ liệu sinh viên của lớp phụ trách', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.WRITE_LESSON_CONTENT, label: 'Soạn & xuất bản nội dung chương bài giảng', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_MATERIALS, label: 'Thêm / sửa / xóa tài liệu PDF, video, ghi chú', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_DATASETS, label: 'Tạo bộ dữ liệu mẫu cho bài thực hành', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_EXERCISES, label: 'Tạo câu hỏi trắc nghiệm & đề biến thể', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_GRADING, label: 'Chấm điểm & gửi phản hồi bài nộp sinh viên', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_ATTENDANCE, label: 'Mở phiên điểm danh & duyệt/đánh vắng lớp phụ trách', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_STUDENT_REMINDER, label: 'Gửi nhắc nhở học tập tới sinh viên trong lớp', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_QA_REPLY, label: 'Trả lời thắc mắc theo chương của sinh viên', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.WRITE_INTERVENTION_NOTE, label: 'Ghi chú can thiệp sinh viên cần hỗ trợ (G5)', group: 'Giảng viên', isWrite: true },
  { action: ACTIONS.USE_TEACHER_G1, label: 'Dùng G1: Bản đồ ngộ nhận', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.USE_TEACHER_G2, label: 'Dùng G2: Dự đoán rồi mô phỏng', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.USE_TEACHER_G3, label: 'Dùng G3: Đề biến thể theo MSSV', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.USE_TEACHER_G4, label: 'Dùng G4: Phòng thử đề', group: 'Giảng viên', isWrite: false },
  { action: ACTIONS.USE_TEACHER_G5, label: 'Dùng G5: Cảnh báo sớm có giải thích', group: 'Giảng viên', isWrite: false },

  { action: ACTIONS.VIEW_ADMIN_SPACE, label: 'Mở Trung tâm Quản trị', group: 'Quản trị', isWrite: false },
  { action: ACTIONS.MANAGE_USERS, label: 'Tạo tài khoản, đổi vai trò, khóa/mở khóa tài khoản', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.MANAGE_CLASSES, label: 'Tạo lớp học & phân công giảng viên phụ trách', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.MANAGE_SYSTEM_CONFIG, label: 'Cấu hình danh mục phân phối & sao lưu/khôi phục JSON', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.MANAGE_FEATURE_FLAGS, label: 'Bật/tắt tính năng G1–G5 theo lớp (A5)', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.VIEW_AUDIT_LOGS, label: 'Xem nhật ký hệ thống (Audit Logs)', group: 'Quản trị', isWrite: false },
  { action: ACTIONS.MANAGE_AUDIT_LOGS, label: 'Hoàn tác thao tác quản trị / xuất / xóa nhật ký (A2)', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.MANAGE_DATA_DOCTOR, label: 'Chạy Kiểm tra dữ liệu & sửa dữ liệu lỗi (A3)', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.USE_RBAC_SANDBOX, label: 'Dùng Kiểm tra phân quyền (A4)', group: 'Quản trị', isWrite: false },
  { action: ACTIONS.MANAGE_SYNTHETIC_DATA, label: 'Tạo / xóa dữ liệu lớp giả lập (A6)', group: 'Quản trị', isWrite: true },
  { action: ACTIONS.USE_IMPERSONATION, label: 'Xem với tư cách người dùng (A1 — chỉ đọc)', group: 'Quản trị', isWrite: false },

  { action: ACTIONS.VIEW_PROFILE, label: 'Xem hồ sơ cá nhân', group: 'Cá nhân', isWrite: false },
  { action: ACTIONS.VIEW_NOTIFICATIONS, label: 'Xem thông báo theo phạm vi vai trò', group: 'Cá nhân', isWrite: false },
  { action: ACTIONS.VIEW_SETTINGS, label: 'Xem cài đặt tài khoản', group: 'Cá nhân', isWrite: false }
]);

const WRITE_ACTION_SET = new Set(ACTION_CATALOG.filter((item) => item.isWrite).map((item) => item.action));

const FEATURE_ACTION_TO_KEY = Object.freeze({
  [ACTIONS.USE_TEACHER_G1]: 'G1',
  [ACTIONS.USE_TEACHER_G2]: 'G2',
  [ACTIONS.USE_TEACHER_G3]: 'G3',
  [ACTIONS.USE_TEACHER_G4]: 'G4',
  [ACTIONS.USE_TEACHER_G5]: 'G5'
});

const CLASS_SCOPED_TEACHER_ACTIONS = new Set([
  ACTIONS.VIEW_CLASS_DATA,
  ACTIONS.WRITE_GRADING,
  ACTIONS.WRITE_ATTENDANCE,
  ACTIONS.WRITE_STUDENT_REMINDER,
  ACTIONS.WRITE_QA_REPLY,
  ACTIONS.WRITE_INTERVENTION_NOTE,
  ACTIONS.USE_TEACHER_G1,
  ACTIONS.USE_TEACHER_G2,
  ACTIONS.USE_TEACHER_G3,
  ACTIONS.USE_TEACHER_G4,
  ACTIONS.USE_TEACHER_G5
]);

const ROLE_ALLOWED_ACTIONS = Object.freeze({
  student: new Set([
    ACTIONS.VIEW_STUDENT_DASHBOARD,
    ACTIONS.VIEW_STUDENT_TOOLS,
    ACTIONS.WRITE_STUDENT_PROGRESS,
    ACTIONS.VIEW_PROFILE,
    ACTIONS.VIEW_NOTIFICATIONS,
    ACTIONS.VIEW_SETTINGS
  ]),
  lecturer: new Set([
    ACTIONS.VIEW_STUDENT_TOOLS,
    ACTIONS.VIEW_TEACHER_SPACE,
    ACTIONS.VIEW_CLASS_DATA,
    ACTIONS.WRITE_LESSON_CONTENT,
    ACTIONS.WRITE_MATERIALS,
    ACTIONS.WRITE_DATASETS,
    ACTIONS.WRITE_EXERCISES,
    ACTIONS.WRITE_GRADING,
    ACTIONS.WRITE_ATTENDANCE,
    ACTIONS.WRITE_STUDENT_REMINDER,
    ACTIONS.WRITE_QA_REPLY,
    ACTIONS.WRITE_INTERVENTION_NOTE,
    ACTIONS.USE_TEACHER_G1,
    ACTIONS.USE_TEACHER_G2,
    ACTIONS.USE_TEACHER_G3,
    ACTIONS.USE_TEACHER_G4,
    ACTIONS.USE_TEACHER_G5,
    ACTIONS.VIEW_PROFILE,
    ACTIONS.VIEW_NOTIFICATIONS,
    ACTIONS.VIEW_SETTINGS
  ]),
  admin: new Set([
    ACTIONS.VIEW_ADMIN_SPACE,
    ACTIONS.MANAGE_USERS,
    ACTIONS.MANAGE_CLASSES,
    ACTIONS.MANAGE_SYSTEM_CONFIG,
    ACTIONS.MANAGE_FEATURE_FLAGS,
    ACTIONS.VIEW_AUDIT_LOGS,
    ACTIONS.MANAGE_AUDIT_LOGS,
    ACTIONS.MANAGE_DATA_DOCTOR,
    ACTIONS.USE_RBAC_SANDBOX,
    ACTIONS.MANAGE_SYNTHETIC_DATA,
    ACTIONS.USE_IMPERSONATION,
    ACTIONS.VIEW_PROFILE,
    ACTIONS.VIEW_NOTIFICATIONS,
    ACTIONS.VIEW_SETTINGS
  ]),
  guest: new Set([])
});

export function isWriteAction(action) {
  return WRITE_ACTION_SET.has(action) || String(action || '').startsWith('write:') || String(action || '').startsWith('manage:');
}

/** Lấy danh sách mã lớp mà giảng viên đang phụ trách */
export function getOwnedClassIds(user, db) {
  if (!user || user.role !== ROLES.LECTURER) return [];
  const classes = Array.isArray(db?.classes) ? db.classes : [];
  return classes
    .filter((c) => c && c.lecturerId === user.id)
    .map((c) => c.id);
}

/** Lọc danh sách lớp đúng phạm vi giảng viên phụ trách */
export function filterClassesForLecturer(user, db) {
  if (!user || user.role !== ROLES.LECTURER) return [];
  const classes = Array.isArray(db?.classes) ? db.classes : [];
  return classes.filter((c) => c && c.lecturerId === user.id);
}

/** Lọc danh sách sinh viên thuộc các lớp mà giảng viên đang phụ trách */
export function filterStudentsForLecturer(user, db) {
  if (!user || user.role !== ROLES.LECTURER) return [];
  const owned = new Set(getOwnedClassIds(user, db));
  return (db?.users || []).filter((u) => u && u.role === ROLES.STUDENT && owned.has(u.className));
}

function getEffectiveUser(user) {
  if (!user) return null;
  if (user.impersonating && user.role === ROLES.ADMIN) {
    return {
      ...user.impersonating,
      _readOnly: true,
      _impersonatedBy: { id: user.id, name: user.name, githubHandle: user.githubHandle }
    };
  }
  return user;
}

function buildSpecificDenialReason(role, action) {
  if (role === ROLES.ADMIN) {
    if ([
      ACTIONS.VIEW_TEACHER_SPACE,
      ACTIONS.VIEW_CLASS_DATA,
      ACTIONS.WRITE_LESSON_CONTENT,
      ACTIONS.WRITE_MATERIALS,
      ACTIONS.WRITE_DATASETS,
      ACTIONS.WRITE_EXERCISES,
      ACTIONS.WRITE_GRADING,
      ACTIONS.WRITE_ATTENDANCE,
      ACTIONS.WRITE_STUDENT_REMINDER,
      ACTIONS.WRITE_QA_REPLY,
      ACTIONS.WRITE_INTERVENTION_NOTE,
      ACTIONS.USE_TEACHER_G1,
      ACTIONS.USE_TEACHER_G2,
      ACTIONS.USE_TEACHER_G3,
      ACTIONS.USE_TEACHER_G4,
      ACTIONS.USE_TEACHER_G5
    ].includes(action)) {
      return 'Quản trị viên chỉ quản lý tài khoản, phân công lớp, cấu hình và vận hành hệ thống — không soạn bài, không chấm hay sửa điểm, không thao tác nghiệp vụ lớp học.';
    }
    if (action === ACTIONS.VIEW_STUDENT_DASHBOARD || action === ACTIONS.VIEW_STUDENT_TOOLS || action === ACTIONS.WRITE_STUDENT_PROGRESS) {
      return 'Quản trị viên không mở trực tiếp không gian Sinh viên. Hãy dùng chế độ "Xem với tư cách người dùng (chỉ đọc)" trong Trung tâm Quản trị.';
    }
  }

  if (role === ROLES.LECTURER) {
    if ([
      ACTIONS.VIEW_ADMIN_SPACE,
      ACTIONS.MANAGE_USERS,
      ACTIONS.MANAGE_CLASSES,
      ACTIONS.MANAGE_SYSTEM_CONFIG,
      ACTIONS.MANAGE_FEATURE_FLAGS,
      ACTIONS.VIEW_AUDIT_LOGS,
      ACTIONS.MANAGE_AUDIT_LOGS,
      ACTIONS.MANAGE_DATA_DOCTOR,
      ACTIONS.USE_RBAC_SANDBOX,
      ACTIONS.MANAGE_SYNTHETIC_DATA,
      ACTIONS.USE_IMPERSONATION
    ].includes(action)) {
      return 'Giảng viên không có quyền quản trị hệ thống (không tạo tài khoản, không đổi vai trò, không phân công lớp hay cấu hình hệ thống).';
    }
    if (action === ACTIONS.VIEW_STUDENT_DASHBOARD || action === ACTIONS.WRITE_STUDENT_PROGRESS) {
      return 'Giảng viên chỉ được mở các công cụ thực hành (Phòng thí nghiệm, Máy tính, Kiểm định, Công thức) để giảng dạy, không truy cập hồ sơ học tập cá nhân tại student-dashboard.';
    }
  }

  if (role === ROLES.STUDENT) {
    return 'Tài khoản Sinh viên chỉ được truy cập Không gian Sinh viên và các công cụ học tập cá nhân.';
  }

  return `Vai trò "${ROLE_LABELS[role] || role}" không được cấp quyền thực hiện thao tác "${action}".`;
}

/**
 * Kiểm tra quyền và trả về lời giải thích chi tiết (dùng cho cả can(), 403.html, assertCan() và A4 Sân thử phân quyền).
 * @param {object|null} rawUser - Người dùng hiện tại (hoặc phiên đang giả lập chỉ đọc A1)
 * @param {string} action - Hành động trong ACTIONS
 * @param {object} [resource] - Ngữ cảnh tùy chọn: { classId, lecturerId, ownerId, db, readOnly, featureFlags }
 * @returns {{ allowed: boolean, ruleId: string, reason: string, action: string, role: string }}
 */
export function explainPermission(rawUser, action, resource = {}) {
  if (!rawUser || !rawUser.role) {
    return {
      allowed: false,
      ruleId: 'AUTH_REQUIRED',
      reason: 'Bạn chưa đăng nhập. Vui lòng đăng nhập đúng vai trò để tiếp tục.',
      action: String(action || ''),
      role: ROLES.GUEST
    };
  }

  const user = getEffectiveUser(rawUser);
  const role = user.role;
  const isReadOnly = Boolean(user._readOnly || user.readOnly || resource?.readOnly);

  if (user.status === 'locked') {
    return {
      allowed: false,
      ruleId: 'ACCOUNT_LOCKED',
      reason: 'Tài khoản đang bị tạm khóa bởi Quản trị viên nên không thể thực hiện thao tác này.',
      action,
      role
    };
  }

  // Chặn mọi thao tác ghi khi đang ở chế độ A1 (Xem với tư cách người dùng — chỉ đọc),
  // trừ khi chỉ đang kiểm tra hiển thị menu / mở trang xem ở chế độ chỉ đọc (resource.allowReadOnlyView)
  if (isReadOnly && isWriteAction(action) && !resource?.allowReadOnlyView) {
    return {
      allowed: false,
      ruleId: 'READ_ONLY_IMPERSONATION',
      reason: 'Đang ở chế độ Xem với tư cách người dùng (chỉ đọc) — mọi thao tác ghi đều bị chặn để bảo toàn dữ liệu.',
      action,
      role
    };
  }

  const allowedSet = ROLE_ALLOWED_ACTIONS[role];
  if (!allowedSet || !allowedSet.has(action)) {
    return {
      allowed: false,
      ruleId: `ROLE_DENY_${String(role).toUpperCase()}`,
      reason: buildSpecificDenialReason(role, action),
      action,
      role
    };
  }

  // Kiểm tra phạm vi lớp phụ trách cho Giảng viên
  if (role === ROLES.LECTURER && CLASS_SCOPED_TEACHER_ACTIONS.has(action)) {
    const classId = resource?.classId || resource?.className || resource?.classObj?.id;
    const explicitLecturerId = resource?.lecturerId ?? resource?.classObj?.lecturerId;

    if (explicitLecturerId !== undefined && explicitLecturerId !== user.id) {
      return {
        allowed: false,
        ruleId: 'LECTURER_CLASS_SCOPE_DENY',
        reason: `Giảng viên ${user.code || user.name} chỉ được xem và thao tác trên lớp mình phụ trách${classId ? ` (lớp ${classId} thuộc giảng viên khác)` : ''}.`,
        action,
        role
      };
    }

    if (classId && resource?.db) {
      const ownedIds = getOwnedClassIds(user, resource.db);
      if (!ownedIds.includes(classId)) {
        return {
          allowed: false,
          ruleId: 'LECTURER_CLASS_SCOPE_DENY',
          reason: `Lớp ${classId} không thuộc danh sách lớp bạn phụ trách (${ownedIds.length ? ownedIds.join(', ') : 'chưa có lớp nào được phân công'}).`,
          action,
          role
        };
      }
    }

    // Kiểm tra công tắc tính năng G1-G5 theo lớp (A5)
    const featureKey = FEATURE_ACTION_TO_KEY[action];
    if (featureKey && classId) {
      const flagsMap = resource?.featureFlags || resource?.db?.featureFlagsByClass?.[classId];
      if (flagsMap && flagsMap[featureKey] === false) {
        return {
          allowed: false,
          ruleId: `FEATURE_DISABLED_${featureKey}`,
          reason: `Tính năng ${featureKey} đang bị Quản trị viên tắt cho lớp ${classId}.`,
          action,
          role
        };
      }
    }
  }

  // Sinh viên chỉ được ghi tiến độ của chính mình
  if (role === ROLES.STUDENT && action === ACTIONS.WRITE_STUDENT_PROGRESS) {
    if (resource?.studentId && resource.studentId !== user.id) {
      return {
        allowed: false,
        ruleId: 'STUDENT_SELF_ONLY',
        reason: 'Sinh viên chỉ được cập nhật tiến độ học tập của chính tài khoản mình.',
        action,
        role
      };
    }
  }

  return {
    allowed: true,
    ruleId: isReadOnly ? 'ALLOW_READ_ONLY' : `ALLOW_${String(role).toUpperCase()}`,
    reason: isReadOnly
      ? `Được phép xem (chế độ chỉ đọc — đang xem với tư cách ${ROLE_LABELS[role] || role}).`
      : `Được phép: vai trò ${ROLE_LABELS[role] || role} có quyền thực hiện "${action}" trong phạm vi hợp lệ.`,
    action,
    role
  };
}

/**
 * Hàm kiểm tra quyền chính theo hợp đồng: can(user, action, resource) -> boolean
 */
export function can(user, action, resource = {}) {
  return explainPermission(user, action, resource).allowed;
}

/**
 * Chặn trước mọi thao tác ghi. Ném lỗi có mã FORBIDDEN nếu không đủ quyền.
 */
export function assertCan(user, action, resource = {}) {
  const verdict = explainPermission(user, action, { ...resource, allowReadOnlyView: true });
  if (!verdict.allowed) {
    const err = new Error(verdict.reason);
    err.code = 'FORBIDDEN';
    err.ruleId = verdict.ruleId;
    err.action = action;
    throw err;
  }
  return verdict;
}

/**
 * Bảo vệ khi mở trang bằng URL trực tiếp.
 * Trả về user hợp lệ nếu được phép; ngược lại chuyển sang login.html hoặc 403.html kèm lý do.
 */
export function guardPage(action, resource = {}, helpers = {}) {
  const getUser = helpers.getCurrentUser;
  const resolve = helpers.resolvePath || ((p) => p);
  const user = typeof getUser === 'function' ? getUser() : null;

  if (!user) {
    if (typeof window !== 'undefined') {
      window.location.href = resolve('login.html');
    }
    return null;
  }

  const verdict = explainPermission(user, action, { ...resource, allowReadOnlyView: true });
  if (!verdict.allowed) {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem('statlens_last_403', JSON.stringify({
          action,
          ruleId: verdict.ruleId,
          reason: verdict.reason,
          role: user.role,
          from: window.location.pathname,
          at: new Date().toISOString()
        }));
      } catch {
        // Bỏ qua nếu sessionStorage bị chặn
      }
      window.location.href = resolve('403.html');
    }
    return null;
  }
  return getEffectiveUser(user);
}
