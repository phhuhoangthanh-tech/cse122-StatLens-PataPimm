/**
 * Client Fetch cho MockAPI (project thử). Endpoint công khai: ai cũng đọc/ghi được,
 * chỉ gửi dữ liệu giả và chỉ các trường trong allowlist dưới đây.
 */
export const MOCKAPI_BASE_URL = 'https://6b376b758c3b7c241319510b.mockapi.io/api/v1';

export const FIELDS = Object.freeze({
  submissions: ['demoKey', 'runId', 'studentId', 'className', 'title', 'answer', 'submittedAt', 'status', 'score', 'feedback', 'gradedBy', 'gradedAt', 'updatedAt'],
  attendanceRecords: ['demoKey', 'runId', 'studentId', 'className', 'session', 'time', 'status', 'signal', 'reviewNote', 'updatedAt']
});

/** Chỉ tài khoản mẫu: sv-custom-* chứa MSSV người nhập nên không được rời máy. */
export const isSampleStudent = (id) => /^sv-(0[1-9]|1[0-5])$/.test(id);

export class MockApiError extends Error {
  constructor(kind, message, status = 0) {
    super(message);
    this.name = 'MockApiError';
    this.kind = kind;
    this.status = status;
  }
}

const RETRYABLE = new Set(['network', 'timeout', 'rate-limit', 'server']);
/** Lỗi mà lệnh ghi có thể đã tới máy chủ dù ta không nhận được phản hồi. */
const UNSURE = new Set(['network', 'timeout', 'server', 'bad-response']);
const PAGE = 100;

export function createClient({
  baseUrl = MOCKAPI_BASE_URL,
  fetchImpl = (...args) => fetch(...args),
  timeoutMs = 8000,
  retryDelayMs = 800
} = {}) {
  if (!/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)[:/])[^?#]+$/.test(baseUrl)) {
    throw new MockApiError('config', 'BASE_URL phải là HTTPS, không kèm query.');
  }
  const root = baseUrl.replace(/\/+$/, '');

  const urlFor = (resource, id, query) => {
    if (!Object.hasOwn(FIELDS, resource)) throw new MockApiError('config', `Resource không được phép: ${resource}`);
    const path = id === undefined ? resource : `${resource}/${encodeURIComponent(id)}`;
    return `${root}/${path}${query ? `?${new URLSearchParams(query)}` : ''}`;
  };

  const clean = (resource, record) => {
    if (!isSampleStudent(record.studentId)) throw new MockApiError('forbidden-data', 'Chỉ gửi dữ liệu của tài khoản sinh viên mẫu.');
    return Object.fromEntries(FIELDS[resource].filter((key) => record[key] !== undefined).map((key) => [key, record[key]]));
  };

  async function send(method, url, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    let text;
    try {
      response = await fetchImpl(url, {
        method,
        signal: controller.signal,
        ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      });
      text = await response.text();
    } catch (error) {
      throw new MockApiError(error?.name === 'AbortError' ? 'timeout' : 'network', 'Không kết nối được MockAPI.');
    } finally {
      clearTimeout(timer);
    }
    const { status } = response;
    if (!response.ok) {
      const kind = status === 404 ? 'not-found' : status === 429 ? 'rate-limit' : status >= 500 ? 'server' : 'http';
      throw new MockApiError(kind, `MockAPI trả mã ${status}.`, status);
    }
    if (!text.trim()) return null;
    try {
      return JSON.parse(text);
    } catch {
      throw new MockApiError('bad-response', 'MockAPI trả dữ liệu không đọc được.', status);
    }
  }

  /** Chỉ GET được thử lại, đúng một lần. */
  async function read(url) {
    try {
      return await send('GET', url);
    } catch (error) {
      if (!RETRYABLE.has(error.kind)) throw error;
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      return send('GET', url);
    }
  }

  async function list(resource) {
    const byId = new Map();
    for (let page = 1; page <= 50; page += 1) {
      const rows = await read(urlFor(resource, undefined, { page, limit: PAGE }));
      if (!Array.isArray(rows)) throw new MockApiError('bad-response', 'Danh sách trả về không đúng dạng.');
      const before = byId.size;
      rows.forEach((row) => byId.set(String(row.id), row));
      if (rows.length < PAGE || byId.size === before) break;
    }
    return [...byId.values()];
  }

  const needRecord = (result) => {
    if (!result?.id) throw new MockApiError('bad-response', 'MockAPI không trả bản ghi sau khi ghi.');
    return result;
  };

  return {
    list,
    getById: async (resource, id) => needRecord(await read(urlFor(resource, id))),
    /** Không bao giờ tự POST lại: mất phản hồi thì tìm theo demoKey. */
    async create(resource, record) {
      if (!record.demoKey) throw new MockApiError('config', 'Bản ghi mới cần demoKey.');
      const url = urlFor(resource);
      const body = clean(resource, record);
      try {
        return needRecord(await send('POST', url, body));
      } catch (error) {
        if (!UNSURE.has(error.kind)) throw error;
        const found = (await list(resource)).filter((row) => row.demoKey === record.demoKey);
        if (found.length === 1) return found[0];
        throw error;
      }
    },
    /** PUT nguyên bản ghi đã lọc (MockAPI không cho PATCH qua CORS). */
    update: async (resource, id, record) => needRecord(await send('PUT', urlFor(resource, id), clean(resource, record))),
    remove: (resource, id) => send('DELETE', urlFor(resource, id))
  };
}
