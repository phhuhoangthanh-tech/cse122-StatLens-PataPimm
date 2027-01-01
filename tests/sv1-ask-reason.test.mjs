/** Đợt 07: Hỏi AI đọc dữ kiện đang thử. Số đối chiếu bằng cách đếm từng người, không dùng công thức của mã. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './adaptive-kit.mjs';
import { openAsk } from './v12-conv-kit.mjs';
import { labSnapshot, reason, hasPrivateData, statusText } from '../js/modules/curriculum/ask-reason.js';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { baseParams, parseParam } from '../js/modules/curriculum/e-lab.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { saveNote, readNotes, LOCAL_LABEL, OFFLINE_LABEL } from '../js/modules/curriculum/ask-ai.js';

const ID = 'ch01-event-algebra';
const spec = E_SPECS['1.2'];
const club = (j) => labSnapshot(spec, baseParams(spec), { j });
/** 60 sinh viên: j người ở cả hai, 30 trong AI, 25 trong Web. */
const count = (j) => {
  const people = Array.from({ length: 60 }, (_, i) => ({ ai: i < 30, web: i < j || (i >= 30 && i < 30 + 25 - j) }));
  const n = (f) => people.filter(f).length;
  return { union: n((p) => p.ai || p.web), one: n((p) => p.ai !== p.web), none: n((p) => !p.ai && !p.web), notBoth: n((p) => !(p.ai && p.web)), onlyA: n((p) => p.ai && !p.web), onlyB: n((p) => p.web && !p.ai), both: n((p) => p.ai && p.web) };
};
const panel = (j, options = {}) => openAsk(ID, 'E', { experiment: club(j) }, options);

test('1.2: bộ tính khớp phép đếm từng người ở mọi x hợp lệ, bốn miền đủ 60', () => {
  for (let j = 0; j <= 25; j += 1) {
    const c = count(j);
    const rows = Object.fromEntries(club(j).change.now.rows);
    assert.deepEqual([rows['Chỉ AI'], rows['Chỉ Web'], rows['Cả hai'], rows['Hợp AI ∪ Web'], rows['Ngoài cả hai']], [c.onlyA, c.onlyB, c.both, c.union, c.none]);
    assert.equal(c.onlyA + c.onlyB + c.both + c.none, 60);
    assert.equal(c.one, 55 - 2 * j);
    assert.equal(c.notBoth, 60 - j);
  }
  ['26', '-1', '12,5', 'abc'].forEach((raw) => assert.ok(parseParam(spec.controls[0], raw).error, raw));
});

test('1.2: 12→20 hỏi “Sao nhiều hơn mà lại ít đi?”, về 10 hỏi “Còn bây giờ?”, rồi “Lúc ban đầu?”', async () => {
  const a = panel(12);
  a.set({ experiment: club(20) });
  let m = await a.ask('Sao nhiều hơn mà lại ít đi?');
  assert.match(m.text, /vùng chồng nhau/);
  assert.match(m.text, new RegExp(`còn ${count(20).union} người, giảm ${count(12).union - count(20).union} so với lúc đầu`));
  assert.match(m.detail[0], /12 → 20 \(tăng 8\)/);
  assert.equal(a.find('[data-about]').textContent, 'Bài 1.2 · Khám phá · Đang thử 20 bạn chung');
  a.set({ experiment: club(10) });
  m = await a.ask('Còn bây giờ?');
  assert.match(m.text, new RegExp(`${count(10).union} người`));
  assert.doesNotMatch(m.text, /35/);
  assert.match((await a.ask('Lúc ban đầu?')).text, /12 bạn.*còn 43 người/s);
  assert.match((await a.ask('So với ban đầu')).text, /tăng 2 so với lúc đầu \(43 người/);
  assert.match((await a.ask('so với lần trước thì sao')).text, /lần hỏi trước/);
});

test('1.2: ba con số khác nhau, không cả hai, xác suất, xung khắc', async () => {
  const a = panel(12);
  assert.match((await a.ask('55, 31 và 43 khác nhau thế nào?')).text, /55 là số lượt tên.*43 là số người.*31 là số người chỉ ở đúng một/s);
  let m = await a.ask('bao nhiêu bạn không cả hai?');
  assert.match(m.text, /hai cách hiểu/);
  assert.match((await a.act('neither')).text, /= 17 bạn/);
  assert.match((await a.act('notboth')).text, /= 48 bạn/);
  assert.match((await a.ask('xác suất ít nhất một là bao nhiêu')).text, /43\/60 ≈ 71,67%/);
  assert.doesNotMatch((await a.ask('tại sao lại giảm?')).text, /%/);
  a.set({ experiment: club(0) });
  m = await a.ask('vậy là độc lập à?');
  assert.match(m.text, /xung khắc.*không độc lập/s);
});

test('1.2: đổi số khi đang chờ thì phản hồi cũ bị bỏ; câu gợi mở được gửi với dữ kiện mới', async () => {
  let release;
  const sent = [];
  const adapter = Object.assign((request) => { sent.push(request.payload); return new Promise((r) => { release = r; }); }, { kind: 'mock' });
  const a = panel(12, { adapter, config: { enabled: true, endpoint: 'http://localhost:1' } });
  await a.ask('liên hệ với đời sống giúp mình');
  a.set({ experiment: club(20) });
  release({ source: 'gemini', text: 'Hiện có 43 bạn.' });
  await new Promise((r) => { setTimeout(r, 0); });
  assert.ok(!a.thread().some((m) => m.text === 'Hiện có 43 bạn.'));
  await a.ask('liên hệ với đời sống giúp mình');
  assert.match(sent.at(-1).contextSnippet, /Gốc: Số bạn ở cả hai CLB: 12 => 43\. Đang thử: Số bạn ở cả hai CLB: 20 => 35/);
  release({ source: 'gemini', text: 'Số người giảm từ 43 xuống 35, tức giảm 8.' });
  await new Promise((r) => { setTimeout(r, 0); });
  assert.match(a.last().meta, /MOCK/);
});

test('Nhãn nguồn: câu tính theo quy tắc không giả là AI; dịch vụ lỗi hoặc tắt thì ghi ngoại tuyến', async () => {
  const on = { enabled: true, endpoint: 'http://localhost:1' };
  const never = Object.assign(async () => { throw new Error('không được gọi'); }, { kind: 'mock' });
  const a = panel(20, { adapter: never, config: on });
  const local = await a.ask('sao lại giảm?');
  assert.match(local.meta, new RegExp(LOCAL_LABEL.slice(0, 20)));
  assert.ok(local.actions.some(([act]) => act === 'live'));
  assert.match((await a.ask('liên hệ thực tế giúp mình')).text, /Chưa tạo được gợi ý/);
  const down = panel(20, { config: on, adapter: Object.assign(async () => ({ source: 'offline', text: '' }), { kind: 'mock' }) });
  assert.match((await down.ask('liên hệ thực tế giúp mình')).meta, new RegExp(OFFLINE_LABEL));
  assert.match((await panel(20, { config: { enabled: false } }).ask('sao lại giảm?')).meta, new RegExp(OFFLINE_LABEL));
});

test('Thông tin riêng không được gửi đi', async () => {
  ['mail mình là a.b@x.vn', 'gọi 0912 345 678', 'mssv 23110123', 'tôi là 23110123', 'mật khẩu: abc123', 'Mình là Nguyễn Văn An'].forEach((q) => assert.ok(hasPrivateData(q, 'Nguyễn Văn An'), q));
  ['10000 email có 1% rác', 'n = 1000, p = 0,1', 'vì sao 55 − 12 = 43?'].forEach((q) => assert.ok(!hasPrivateData(q, 'Nguyễn Văn An'), q));
  const a = panel(12);
  await a.ask('mssv 23110123 của mình sai ở đâu');
  assert.ok(!a.thread().some((m) => m.text.includes('23110123')));
});

test('Ghi chú: chỉ lưu khi bấm, tách tài khoản và bài, lỗi bộ nhớ không báo đã lưu', () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  assert.equal(saveNote('a', ID, '  ', store), false);
  assert.equal(saveNote('a', ID, 'bản đã sửa', store), true);
  assert.equal(readNotes('a', ID, store)[0].text, 'bản đã sửa');
  assert.deepEqual([readNotes('b', ID, store), readNotes('a', 'ch02-bayes', store)], [[], []]);
  assert.equal(saveNote('a', ID, 'x', { getItem: () => null, setItem: () => { throw new Error('đầy'); } }), false);
});

test('8 chương: mỗi chương một ca chuyên môn', () => {
  const ask = (code, id, q, params) => {
    const lesson = MICRO_LESSONS_BY_ID[id];
    assert.equal(lesson.code, code);
    const s = E_SPECS[code];
    return reason(q, { lesson, experiment: labSnapshot(s, baseParams(s), params || baseParams(s)) }).text;
  };
  assert.match(ask('2.1', 'ch02-bayes', 'sao không phải 90%?'), /90\/100 = 90%.*90\/585 ≈ 15,38%/s);
  assert.match(ask('3.2', 'ch03-variance', 'trung bình bằng nhau thì độ phân tán có bằng nhau không?'), /4 ms² và 400 ms²/);
  assert.match(ask('4.1', 'ch04-binomial', 'đúng hai lần khác hai lần đầu thế nào?'), /= 0,375.*= 0,25/s);
  assert.match(ask('5.2', 'ch05-descriptive', 'thu nhập 5, 6, 70 triệu thì trung vị bao nhiêu?'), /= 27.*đứng giữa 6/s);
  assert.match(ask('6.2', 'ch06-mean-ci', 'khoảng này có chứa 95% số gói không?'), /trung bình tổng thể.*một quan sát mới/s);
  assert.match(ask('7.5', 'ch07-ab', 'tăng từ 10% lên 13% là bao nhiêu?'), /3 điểm phần trăm.*30%/s);
  assert.match(ask('8.6', 'ch08-intervals', 'dự đoán ở x = 7 được không?'), /ngoại suy.*từ 1 đến 5.*6,4/s);
});

test('42 bài × 4 phần: không có câu gợi ý, dòng ngữ cảnh đúng bài; đổi dữ liệu ở E được nhắc đúng số mới', async () => {
  const lessons = Object.values(MICRO_LESSONS_BY_ID);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((c) => lessons.filter((l) => l.chapterId === c).length), [8, 5, 4, 4, 5, 5, 5, 6]);
  let parts = 0;
  for (const lesson of lessons) {
    const s = E_SPECS[lesson.code];
    const [key, value] = s.predict;
    const moved = labSnapshot(s, baseParams(s), { ...baseParams(s), [key]: value });
    for (const step of ['L', 'E', 'N', 'S']) {
      const a = openAsk(lesson.id, step, { experiment: step === 'E' ? moved : null });
      assert.ok(a.find('[data-about]').textContent.startsWith(`Bài ${lesson.code} · `), lesson.code);
      assert.ok(!a.find('[data-about]').innerHTML.includes('data-ask'), `${lesson.code} ${step}`);
      parts += 1;
    }
    assert.match(statusText(lesson, moved), /^Đang thử /, lesson.code);
    const why = reason('so với ban đầu', { lesson, experiment: moved });
    const shown = String(Number(moved.change.now.y.toFixed(4))).replace('.', ',');
    assert.ok(why && (why.text.includes(shown) || lesson.code === '1.2'), `${lesson.code}: ${why?.text}`);
  }
  assert.equal(parts, 168);
});

test('“vì sao giao tăng mà hợp giảm” được trả lời ở mọi cách hỏi, kể cả khi chưa kéo thanh trượt', () => {
  const lesson = MICRO_LESSONS_BY_ID[ID];
  const asks = [
    'tại sao số bạn ở cả hai CLB tăng thì số bạn tham gia ít nhất 1 CLB lại giảm',
    'Vì sao giao tăng mà hợp giảm?',
    'sao càng nhiều bạn học cả 2 thì ít nhất một câu lạc bộ càng ít vậy',
    'Giải thích vì sao phần chung lớn hơn thì tổng số người lại nhỏ đi',
    'Tại sao phải trừ phần giao khi tính hợp?'
  ];
  for (const q of asks) {
    for (const [experiment, want] of [[club(12), `còn ${count(20).union} người`], [null, `còn ${count(20).union} người`], [club(20), `còn ${count(20).union} người`], [club(5), `thành ${count(5).union} người`]]) {
      const got = reason(q, { lesson, experiment });
      assert.ok(got, q);
      assert.ok(got.text.includes(want) || got.text.includes(`người, giảm`) || got.text.includes('người, tăng'), `${q}: ${got.text}`);
      assert.doesNotMatch(got.text, /chưa có gì tăng hay giảm/, q);
    }
  }
});
