/**
 * Nghiệp vụ bài nộp / điểm danh trên MockAPI. Mặc định local; bật bằng ?data=mockapi, tắt bằng ?data=local.
 * Không ghi bản ghi remote vào statlens_db_v3, nên tắt đi là dữ liệu local còn nguyên.
 */
import { createClient, isSampleStudent, MockApiError } from './client.js';

const SOURCE_KEY = 'statlens_data_source';

export function isRemote() {
  const wanted = new URLSearchParams(globalThis.location?.search || '').get('data');
  if (wanted === 'mockapi' || wanted === 'local') localStorage.setItem(SOURCE_KEY, wanted);
  return localStorage.getItem(SOURCE_KEY) === 'mockapi';
}

let shared = null;
const client = () => (shared ||= createClient());

/** Bỏ bản ghi lạ (người khác ghi vào endpoint công khai) và gắn tên từ hồ sơ cục bộ. */
export async function listRecords(resource, db, api = client()) {
  const users = new Map((db?.users || []).map((u) => [u.id, u]));
  return (await api.list(resource))
    .filter((row) => isSampleStudent(row.studentId) && users.get(row.studentId)?.className === row.className)
    .map((row) => ({
      ...row,
      id: String(row.id),
      studentName: users.get(row.studentId).name,
      studentCode: users.get(row.studentId).code
    }));
}

/** Một sinh viên, một buổi, một ngày: một bản ghi. */
export async function checkIn(record, api = client()) {
  const demoKey = ['att', record.studentId, record.className, record.session, record.day].join('|');
  const existing = (await api.list('attendanceRecords')).find((row) => row.demoKey === demoKey);
  if (existing) return { record: existing, duplicate: true };
  const created = await api.create('attendanceRecords', { ...record, demoKey, updatedAt: new Date().toISOString() });
  return { record: created, duplicate: false };
}

/** Đọc bản mới nhất trước khi PUT. Không phải khóa nguyên tử: vẫn còn khe ghi đè rất ngắn. */
export async function saveChange(resource, id, patch, expectedUpdatedAt, api = client()) {
  const latest = await api.getById(resource, id);
  if ((latest.updatedAt || '') !== (expectedUpdatedAt || '')) {
    throw new MockApiError('conflict', 'Bản ghi vừa được người khác sửa.');
  }
  return api.update(resource, id, { ...latest, ...patch, updatedAt: new Date().toISOString() });
}

export function gradePatch({ score, feedback }, grader) {
  const value = Number(score);
  if (String(score).trim() === '' || !Number.isFinite(value) || value < 0 || value > 10) {
    throw new MockApiError('invalid', 'Điểm phải nằm trong khoảng 0 đến 10.');
  }
  return { score: value, feedback: String(feedback || '').trim(), status: 'graded', gradedBy: grader, gradedAt: new Date().toISOString() };
}

const MESSAGES = {
  timeout: 'MockAPI phản hồi quá lâu.',
  network: 'Không có kết nối tới MockAPI.',
  'not-found': 'Không tìm thấy resource hoặc bản ghi trên MockAPI.',
  'rate-limit': 'MockAPI đang giới hạn số lần gọi.',
  server: 'MockAPI đang lỗi.',
  conflict: 'Bản ghi vừa được người khác sửa. Hãy bấm Tải lại rồi nhập lại.'
};
export const describeError = (error) => MESSAGES[error?.kind] || error?.message || 'Không thực hiện được.';

/** Bỏ hoa thường, dấu tiếng Việt và đ/Đ để tìm kiếm. */
export const fold = (text) => String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();

export function matches(record, query, keys) {
  const haystack = fold(keys.map((key) => record[key]).join(' '));
  return fold(query).split(/\s+/).every((word) => haystack.includes(word));
}
