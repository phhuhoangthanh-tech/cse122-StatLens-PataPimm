import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  key: (i) => [...store.keys()][i],
  get length() { return store.size; }
};
globalThis.window = { localStorage: globalThis.localStorage, location: { pathname: '/login.html', href: '' } };
const seed = await readFile(new URL('../db.json', import.meta.url), 'utf8');
globalThis.fetch = async () => new Response(seed);

const api = await import('../js/api.js');

test('đăng nhập thủ công: sai thông tin không tạo hồ sơ và không mở phiên', async () => {
  const before = (await api.ensureDB()).users.length;
  await assert.rejects(api.loginStudent('99999999', '23CT1'), /không đúng/);
  await assert.rejects(api.loginStudent('23110123', '23CT3'), /không đúng/);
  await assert.rejects(api.loginLecturer('GV999', '0912345678'), /không đúng/);
  await assert.rejects(api.loginLecturer('GV001', '0000000000'), /không đúng/);
  assert.equal(api.getDBSync().users.length, before);
  assert.equal(api.getCurrentUser(), null);
  assert.equal((await api.loginStudent('23110123', '23ct1')).id, 'sv-01');
  assert.equal((await api.loginLecturer('GV001', '0912345678')).id, 'gv-01');
});

test('dữ liệu cũ đã lưu không còn nhãn demo', () => {
  const { db } = api.migrateDB({
    schemaVersion: 2,
    users: [{ id: 'ad-01', role: 'admin', githubHandle: 'statlens-admin-demo' }],
    notifications: [{ title: 'Nhắc nhở (Demo)' }],
    auditLogs: [{ id: 'log-x', action: 'Đăng nhập Quản trị viên qua GitHub Demo' }]
  });
  assert.equal(db.users[0].githubHandle, 'statlens-admin');
  assert.equal(db.notifications[0].title, 'Nhắc nhở');
  assert.equal(db.auditLogs.find((l) => l.id === 'log-x').action, 'Đăng nhập Quản trị viên qua GitHub');
});
