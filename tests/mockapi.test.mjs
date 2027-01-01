import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createClient, FIELDS } from '../js/modules/mockapi/client.js';
import { checkIn, saveChange, gradePatch, listRecords, matches } from '../js/modules/mockapi/store.js';
import { buildPlan, seed, clean } from '../scripts/seed-mockapi.mjs';

const db = JSON.parse(await readFile(new URL('../db.json', import.meta.url), 'utf8'));

/** MockAPI giả trong bộ nhớ (STUB, không thay cho HTTP thật). */
function fake({ loseFirstPost = false } = {}) {
  const store = { submissions: [], attendanceRecords: [] };
  const calls = [];
  let nextId = 0;
  let lose = loseFirstPost;
  const fetchImpl = async (url, { method, body } = {}) => {
    calls.push({ method, url, body: body && JSON.parse(body) });
    const [resource, id] = new URL(url).pathname.replace('/api/v1/', '').split('/');
    const rows = store[resource];
    let result = rows;
    if (method === 'POST') {
      result = { ...JSON.parse(body), id: String(++nextId) };
      rows.push(result);
      if (lose) { lose = false; throw new TypeError('mất phản hồi'); }
    } else if (id) {
      const index = rows.findIndex((r) => r.id === id);
      if (index < 0) return new Response('"Not found"', { status: 404 });
      if (method === 'PUT') rows[index] = { ...JSON.parse(body), id };
      result = method === 'DELETE' ? rows.splice(index, 1)[0] : rows[index];
    }
    return new Response(JSON.stringify(result), { status: 200 });
  };
  const client = createClient({ baseUrl: 'https://stub.test/api/v1', fetchImpl, retryDelayMs: 0 });
  return { client, store, calls };
}

const failing = (response) => createClient({ baseUrl: 'https://stub.test/api/v1', fetchImpl: response, retryDelayMs: 0, timeoutMs: 20 });

test('CRUD: tạo, đọc, sửa giữ trường cũ, xóa', async () => {
  const { client, store } = fake();
  const row = await client.create('submissions', buildPlan(db).submissions[2]);
  const saved = await saveChange('submissions', row.id, gradePatch({ score: '0' }, 'GV001'), row.updatedAt, client);
  assert.equal(saved.score, 0);
  assert.equal(saved.title, row.title);
  assert.equal((await client.getById('submissions', row.id)).status, 'graded');
  await client.remove('submissions', row.id);
  assert.equal(store.submissions.length, 0);
  await assert.rejects(client.getById('submissions', row.id), { kind: 'not-found' });
});

test('lỗi: timeout, 404, 429, 500, body rỗng, JSON hỏng', async () => {
  let calls = 0;
  const status = (code, body = 'x') => failing(async () => { calls += 1; return new Response(body, { status: code }); });
  await assert.rejects(status(404).list('submissions'), { kind: 'not-found', status: 404 });
  assert.equal(calls, 1, '404 không thử lại');
  await assert.rejects(status(429).list('submissions'), { kind: 'rate-limit' });
  await assert.rejects(status(500).list('submissions'), { kind: 'server' });
  assert.equal(calls, 5, '429 và 500 thử lại đúng một lần');
  await assert.rejects(status(200, '').list('submissions'), { kind: 'bad-response' });
  await assert.rejects(status(200, '<html>').list('submissions'), { kind: 'bad-response' });
  assert.equal(await failing(async () => new Response(null, { status: 204 })).remove('submissions', '1'), null);
  const hang = (url, { signal }) => new Promise((_, reject) => {
    const keep = setTimeout(() => {}, 1000);
    signal.addEventListener('abort', () => { clearTimeout(keep); reject(Object.assign(new Error(), { name: 'AbortError' })); });
  });
  await assert.rejects(failing(hang).list('submissions'), { kind: 'timeout' });
});

test('payload chỉ gồm trường cho phép; không gửi tài khoản tự nhập', async () => {
  const { client, calls } = fake();
  const record = { demoKey: 'k', studentId: 'sv-01', className: '23CT1', ip: '1.2.3.4', gps: {}, studentName: 'x', studentCode: 'y', email: 'a@b' };
  await client.create('attendanceRecords', record);
  assert.deepEqual(Object.keys(calls[0].body).filter((k) => !FIELDS.attendanceRecords.includes(k)), []);
  await assert.rejects(client.create('attendanceRecords', { ...record, studentId: 'sv-custom-23110999' }), { kind: 'forbidden-data' });
  await assert.rejects(client.list('users'), { kind: 'config' });
  assert.equal(calls.length, 1);
});

test('mất phản hồi POST thì đối chiếu, không tạo trùng', async () => {
  const { client, store, calls } = fake({ loseFirstPost: true });
  const row = await client.create('submissions', buildPlan(db).submissions[0]);
  assert.equal(row.id, '1');
  assert.equal(store.submissions.length, 1);
  assert.equal(calls.filter((c) => c.method === 'POST').length, 1);
});

test('seed hai lần không trùng; khóa trùng thì không ghi; dọn đúng bản mình tạo', async () => {
  const { client, store } = fake();
  const plan = buildPlan(db);
  const created = await seed(client, plan);
  assert.equal(created.length, 12);
  assert.equal((await seed(client, plan)).length, 0);
  store.submissions.push({ ...store.submissions[0], id: '99' });
  store.attendanceRecords.pop();
  await assert.rejects(seed(client, plan), /Trùng khóa/);
  assert.equal(store.attendanceRecords.length, 5);
  assert.equal(await clean(client, created), 11);
  assert.deepEqual(store.submissions.map((r) => r.id), ['99']);
});

test('điểm danh trùng buổi, xung đột sửa, điểm sai, lọc bản ghi lạ', async () => {
  const { client, store } = fake();
  const record = { studentId: 'sv-01', className: '23CT1', session: 'Buổi 1', day: '2027-01-01', status: 'present' };
  assert.equal((await checkIn(record, client)).duplicate, false);
  assert.equal((await checkIn(record, client)).duplicate, true);
  assert.equal(store.attendanceRecords.length, 1);
  await assert.rejects(saveChange('attendanceRecords', '1', { status: 'absent' }, 'cũ', client), { kind: 'conflict' });
  for (const score of ['', 'abc', -1, 10.5]) assert.throws(() => gradePatch({ score }, 'GV'), { kind: 'invalid' });
  store.attendanceRecords.push({ id: '7', studentId: '<img>', className: '23CT1' }, { id: '8', studentId: 'sv-01', className: '23CT3' });
  assert.deepEqual((await listRecords('attendanceRecords', db, client)).map((r) => r.id), ['1']);
});

test('tìm kiếm không phân biệt hoa thường, dấu, đ/Đ', () => {
  const row = { studentName: 'Đặng Thu Hà', studentCode: '23110189' };
  const keys = ['studentName', 'studentCode'];
  assert.ok(matches(row, '  dang THU ', keys));
  assert.ok(matches(row, '0189 hà', keys));
  assert.ok(matches(row, '', keys));
  assert.ok(!matches(row, 'binh', keys));
});
