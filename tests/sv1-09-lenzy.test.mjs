/** Đợt 09: Lenzy đọc đúng phép tính người học viết, và xử lý đúng từng kiểu lỗi của AI trực tuyến.
 * Số đối chiếu bằng cách đếm từng người, không dùng công thức của mã đang kiểm. Mọi lời gọi AI ở đây là bản giả. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './adaptive-kit.mjs';
import { openAsk } from './v12-conv-kit.mjs';
import { labSnapshot, reason } from '../js/modules/curriculum/ask-reason.js';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { baseParams } from '../js/modules/curriculum/e-lab.js';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { streamMentorResponse } from '../js/modules/student/tutor-remote.js';

const ID = 'ch01-event-algebra';
const spec = E_SPECS['1.2'];
const club = (j) => ({ experiment: labSnapshot(spec, baseParams(spec), { j }) });
/** N người; người i ở AI khi i < a; j người đầu ở cả hai. */
const count = (j, { N = 60, a = 30, b = 25 } = {}) => {
  const people = Array.from({ length: N }, (_, i) => ({ ai: i < a, web: i < j || (i >= a && i < a + b - j) }));
  const n = (f) => people.filter(f).length;
  return { onlyA: n((p) => p.ai && !p.web), onlyB: n((p) => p.web && !p.ai), both: n((p) => p.ai && p.web), union: n((p) => p.ai || p.web), one: n((p) => p.ai !== p.web), none: n((p) => !p.ai && !p.web), notBoth: n((p) => !(p.ai && p.web)) };
};
const has = (text, n) => assert.match(text, new RegExp(`(^|\\D)${n}(\\D|$)`), `thiếu ${n}: ${text}`);
const hasNot = (text, n) => assert.doesNotMatch(text, new RegExp(`(^|\\D)${n}(\\D|$)`), `thừa ${n}: ${text}`);
const OFF_TOPIC = /De Morgan|xung khắc|Chế độ offline|chưa rõ ý bạn/;
const BUG = 'Em tính 30 + 25 = 55 vì ai cũng tham gia. Em sai ở đâu?';

test('Bảng kiểm: phép đếm từng người khớp bảng yêu cầu', () => {
  for (const [j, ...want] of [[0, 55, 55, 5, 60], [10, 45, 35, 15, 50], [12, 43, 31, 17, 48], [13, 42, 29, 18, 47], [20, 35, 15, 25, 40], [25, 30, 5, 30, 35]]) {
    const c = count(j);
    assert.deepEqual([c.union, c.one, c.none, c.notBoth], want, `j = ${j}`);
  }
});

test('Chuỗi đã tái hiện: 13 → 20 → đúng một → 30 + 25 = 55', async () => {
  const a = openAsk(ID, 'E', club(13));
  let m = await a.ask('Hiện có bao nhiêu bạn tham gia cả hai CLB và bao nhiêu bạn tham gia ít nhất một CLB? Vì sao?');
  has(m.text, 13); has(m.text, 42);
  a.set(club(20));
  m = await a.ask('Còn bây giờ? Có bao nhiêu bạn chỉ tham gia đúng một CLB?');
  has(m.text, 15);
  m = await a.ask(BUG);
  assert.match(m.text, /55 là số lượt tên/);
  assert.match(m.text, /20 bạn.*hai lần/s);
  assert.match(m.text, /ít nhất một CLB[^.]*35/);
  assert.match(m.text, /đúng một CLB[^.]*câu trước[^.]*10[^.]*5[^.]*15/);
  assert.match(m.text, /25 bạn không ở CLB nào/, 'sửa luôn ý “ai cũng tham gia”');
  assert.doesNotMatch(m.text, OFF_TOPIC);
  m = await a.ask('Ở dữ liệu gốc thì sao?');
  assert.match(m.text, /đúng một CLB[^.]*31/); has(m.text, 43);
  m = await a.ask('Tại sao không phải 31?');
  assert.match(m.text, /31[^.]*đúng một CLB[^.]*đề gốc[^.]*12/); has(m.text, 15);
  m = await a.ask('Em lấy 55 trừ 20 ra 34');
  assert.match(m.text, /55 − 20 = 35, không phải 34/);
  assert.doesNotMatch(m.text, /tính hai lần/, 'lỗi số học không bị gán thành đếm trùng');
});

test('Hỏi 55 khi chưa nói đang tìm nhóm nào: nêu cả hai khả năng, không mặc định là phép hợp', async () => {
  const m = await openAsk(ID, 'E', club(20)).ask(BUG);
  assert.match(m.text, /Nếu hỏi ít nhất một/);
  assert.match(m.text, /Nếu hỏi đúng một/);
  assert.doesNotMatch(m.text, /câu trước/);
});

test('Cùng một phép cộng viết nhiều kiểu, mọi x từ 0 đến 25', async () => {
  const ways = [BUG, 'em cong 30 voi 25', 'Em  cộng   30 với 25 được 55', '30+25=55 sai ở đâu', 'em lấy 30 cộng 25 ra 55', 'em gộp 30 và 25 thành 55 thì nhầm chỗ nào', 'e tính 25 + 30 = 55', 'em cộng hai danh sách lại'];
  for (let j = 0; j <= 25; j += 1) {
    const c = count(j);
    for (const q of ways) {
      const { text } = reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(j) });
      has(text, c.union); has(text, c.one);
      if (j) assert.match(text, new RegExp(`${j} bạn.*hai lần`, 's'), `${j}: ${q}`);
      else { assert.match(text, /^Đúng/, q); assert.doesNotMatch(text, /tính hai lần nên|nhầm|sai/); }
      assert.doesNotMatch(text, OFF_TOPIC);
    }
  }
});

test('Bộ tổng khác (80 người, 40 và 35): số lấy từ bộ tính, không gắn cứng 30/25', () => {
  const sizes = { N: 80, a: 40, b: 35 };
  const other = { ...spec, calc: ({ j }) => { const c = count(j, sizes); return { y: c.union, rows: [['Chỉ AI', c.onlyA], ['Chỉ Web', c.onlyB], ['Cả hai', c.both], ['Hợp AI ∪ Web', c.union], ['Ngoài cả hai', c.none]] }; } };
  for (const j of [0, 7, 18, 35]) {
    const experiment = labSnapshot(other, { j: 12 }, { j });
    const c = count(j, sizes);
    const { text } = reason('em cộng 40 với 35 ra 75, em sai ở đâu?', { lesson: MICRO_LESSONS_BY_ID[ID], experiment });
    has(text, c.union); has(text, c.one); hasNot(text, 55); hasNot(text, 30);
    has(reason('em lấy 40 + 35 cho số bạn ở đúng một CLB thì sai ở đâu', { lesson: MICRO_LESSONS_BY_ID[ID], experiment }).text, c.one);
  }
});

test('Đổi được cả ba số ở phòng thí nghiệm chính: dùng đúng |A|, |B| đang đặt', () => {
  const rowsOf = (p) => { const c = count(p.j, { N: 60, a: p.a, b: p.b }); return { y: c.union, rows: [['Chỉ A', c.onlyA], ['Chỉ B', c.onlyB], ['A ∪ B', c.union], ['Ngoài cả hai', c.none]] }; };
  const three = { controls: [['a', 'AI'], ['b', 'Web'], ['j', 'Cả hai']].map(([k, label]) => ({ k, label })), calc: rowsOf, y: 'Hợp' };
  const experiment = labSnapshot(three, { a: 30, b: 25, j: 12 }, { a: 22, b: 17, j: 9 });
  const { text } = reason('em tính 22 + 17 = 39 sai ở đâu', { lesson: MICRO_LESSONS_BY_ID[ID], experiment });
  has(text, 30); has(text, 21);
});

test('Tổng lượt đăng ký là 55 thì luôn đúng, không bị coi là lỗi', () => {
  for (const j of [0, 12, 20, 25]) {
    for (const q of ['55 lượt đăng ký đúng chứ?', 'tổng số lượt tên là 30 + 25 = 55 đúng không']) {
      const { text } = reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(j) });
      assert.match(text, /^Đúng/, text);
      has(text, count(j).union);
    }
  }
});

test('Chỉ đưa con số thì hỏi lại, không gán lỗi', async () => {
  const a = openAsk(ID, 'E', club(20));
  for (const q of ['em ra 55', 'đáp án của em là 55, sai ở đâu?', '55 đúng không?']) {
    const { text } = await a.ask(q);
    assert.match(text, /chưa biết bạn tính thế nào/, text);
    assert.doesNotMatch(text, /tính hai lần|bạn sai|bạn nhầm/);
    assert.match(text, /\?$/);
  }
});

test('Tách sai số học, sai khái niệm, sai mốc và thiếu dữ kiện', () => {
  const say = (q, j = 20, extra = {}) => reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(j), ...extra }).text;
  assert.match(say('30 + 25 - 20 = 45'), /30 \+ 25 − 20 = 35, không phải 45/);
  assert.match(say('em tính 30 + 25 − 12 = 43 đúng không'), /12.*đề gốc.*20/s);
  has(say('em tính 30 + 25 − 12 = 43 đúng không'), 35);
  const cut = say('ít nhất một CLB em lấy 55 - 20 - 20 = 15 thì sai ở đâu');
  has(cut, 35); assert.match(cut, /20 bạn/);
  const none = say('không CLB nào em tính 60 − 20 = 40');
  has(none, 25); assert.match(none, /không đồng thời ở cả hai/);
  has(say('số bạn không vào CLB nào: 60 - 30 - 25 = 5'), 25);
  assert.match(say('em lấy 30 + 20 = 50'), /chưa thấy.*ứng với nhóm nào/s);
  assert.match(say('ít nhất một CLB là 55 − 20 = 35 đúng không'), /^Đúng/);
  assert.match(say('đúng một CLB là 10 + 5 = 15'), /^Đúng/);
});

test('Chỉ nói bằng lời, không viết phép tính: vẫn đọc được và nêu cả hai nhóm', () => {
  const say = (q) => reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(20) }).text;
  for (const q of ['em trừ 20 hai lần có đúng không', 'em tưởng 20 bạn kia không tính']) {
    has(say(q), 15); has(say(q), 35);
    assert.match(say(q), /\?$/);
  }
  for (const q of ['nếu không trừ 20 thì sao', 'em nghĩ là 55 người vì 30 người AI và 25 người Web']) assert.match(say(q), /55 là số lượt tên/);
  assert.match(say('tại sao 35 chứ không phải 55'), /hai lần.*35/s);
  assert.match(say('55 là gì'), /lượt tên.*chưa phải số người/s);
});

test('Hỏi trống “em sai ở đâu”: dùng phép tính vừa nhập, không có thì xin phép tính', async () => {
  const a = openAsk(ID, 'E', club(20));
  let m = await a.ask('em sai ở đâu?');
  assert.match(m.text, /phép tính/); assert.match(m.text, /\?$/);
  assert.doesNotMatch(m.text, OFF_TOPIC);
  await a.ask('em lấy 30 cộng 25');
  m = await a.ask('vậy em sai ở đâu?');
  assert.match(m.text, /20 bạn.*hai lần/s);
});

test('Muốn gợi ý thì hỏi một câu nhỏ rồi cho tự sửa; không lộ đáp số', async () => {
  const a = openAsk(ID, 'E', club(20));
  let m = await a.ask('em tính 30 + 25 = 55, gợi ý thôi đừng cho đáp án');
  assert.match(m.text, /Một bạn đứng ở vùng chồng nhau xuất hiện mấy lần trong hai danh sách\?/);
  [35, 15].forEach((n) => hasNot(m.text, n));
  m = await a.ask('2 lần');
  [35, 15].forEach((n) => hasNot(m.text, n));
  m = await a.ask('55 - 20');
  assert.match(m.text, /35/); assert.doesNotMatch(m.text, /Bấm lần lượt/);
  const b = openAsk(ID, 'E', club(20));
  await b.ask('em tính 30 + 25 = 55, cho em gợi ý');
  m = await b.act('twice:1');
  assert.match(m.text, /một lần ở danh sách AI.*một lần ở danh sách Web/s);
});

test('Đảo nhãn: “hợp 15, đúng một 35” sai dù cả hai số đều có trong bảng', () => {
  const at = (q, j) => reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(j) }).text;
  for (const j of [1, 10, 12, 13, 20, 25]) {
    const c = count(j);
    for (const q of [`hợp là ${c.one}, đúng một là ${c.union} đúng không?`, `${c.one} bạn ở ít nhất một CLB còn ${c.union} bạn ở đúng một CLB`]) {
      const text = at(q, j);
      assert.match(text, /đổi chỗ/, `${j}: ${text}`);
      assert.match(text, new RegExp(`${c.union} là số bạn ở ít nhất một CLB`));
      assert.match(text, new RegExp(`${c.one} là số bạn ở đúng một CLB`));
    }
    assert.match(at(`hợp là ${c.union}, đúng một là ${c.one} đúng không?`, j), /^Đúng/);
  }
  assert.match(at('nếu giao là 15 thì hợp là 40 đúng không', 20), /^Đúng.*15 bạn ở cả hai/s);
});

test('Hỏi thẳng từng đại lượng ở mọi x: đúng nhãn, đúng số', () => {
  const asks = [['có bao nhiêu bạn ở ít nhất một CLB?', 'union'], ['bao nhiêu bạn ở đúng một CLB', 'one'], ['bao nhiêu bạn không vào CLB nào?', 'none'], ['bao nhiêu bạn không đồng thời ở cả hai CLB?', 'notBoth']];
  for (let j = 0; j <= 25; j += 1) asks.forEach(([q, k]) => has(reason(q, { lesson: MICRO_LESSONS_BY_ID[ID], ...club(j) }).text, count(j)[k]));
});

test('Bước S khóa: không lộ cách làm hay đáp số, không gọi AI', async () => {
  let calls = 0;
  const a = openAsk(ID, 'S', { task: { label: 'Bài 1', prompt: 'Lớp 60 người' } }, { config: { enabled: true, endpoint: 'http://localhost:1' }, adapter: async () => { calls += 1; } });
  for (const q of [BUG, 'em ra 55', 'hợp là 15, đúng một là 35 đúng không?', 'em cong 30 voi 25']) {
    const m = await a.ask(q);
    assert.doesNotMatch(m.text, /35|43|hai lần|lượt tên/, m.text);
  }
  assert.equal(calls, 0);
});

test('Quy tắc hai CLB không lẫn sang 41 bài khác', () => {
  for (const lesson of Object.values(MICRO_LESSONS_BY_ID).filter((l) => l.code !== '1.2')) {
    const s = E_SPECS[lesson.code];
    const experiment = labSnapshot(s, baseParams(s), baseParams(s));
    for (const q of [BUG, 'em ra 55', 'hợp là 15, đúng một là 35 đúng không?', 'em sai ở đâu?', '55 lượt đăng ký đúng chứ?']) {
      assert.doesNotMatch(JSON.stringify(reason(q, { lesson, experiment })) || '', /CLB|lượt tên|danh sách/, `${lesson.code}: ${q}`);
    }
  }
});

/* ---------- AI trực tuyến (bản giả, chạy qua đúng bộ gọi thật) ---------- */

const service = { enabled: true, endpoint: 'http://localhost:1' };
const sse = (...events) => new Response(events.map((e) => `data: ${typeof e === 'string' ? e : JSON.stringify(e)}\n\n`).join(''), { headers: { 'Content-Type': 'text/event-stream' } });
const json = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const hang = (_, { signal }) => new Promise((_ok, fail) => { signal.addEventListener('abort', () => fail(new DOMException('dừng', 'AbortError'))); });
const online = (fetchImpl, j = 20) => {
  const sent = [];
  const adapter = Object.assign((request) => streamMentorResponse({ ...request, timeoutMs: 30, fetchImpl: (...args) => { sent.push(JSON.parse(args[1].body)); return fetchImpl(...args); } }), { kind: 'mock' });
  return { ...openAsk(ID, 'E', club(j), { config: service, adapter }), sent };
};
const wait = (ms = 0) => new Promise((r) => { setTimeout(r, ms); });
const callAi = async (a, ms = 60) => { await a.act('live'); await wait(ms); return a.last(); };
/** HTML của tin cuối trong khung hội thoại. */
const lastHtml = (a) => a.find('[data-reply]').innerHTML.split('<div class="chat-bot">').at(-1);

test('Mỗi kiểu lỗi nói đúng nguyên nhân biết được; một nút gọi lại; không cho lưu thông báo lỗi', async () => {
  const cases = [
    ['hết giờ phía trang', hang, /chưa nhận được phản hồi/, true],
    ['HTTP 504', () => json(504), /504/, false],
    ['HTTP 502', () => json(502), /502/, false],
    ['HTTP 503', () => json(503), /503/, false],
    ['HTTP 429', () => json(429), /hết lượt hỏi/, true],
    ['HTTP 403', () => json(403), /từ chối/, true],
    ['mất mạng', () => Promise.reject(new TypeError('Failed to fetch')), /kết nối/, true],
    ['phản hồi rỗng', () => sse({ done: true }), /rỗng/, false],
    ['dữ liệu hỏng', () => sse('{hỏng', 'không phải JSON'), /rỗng/, false],
    ['lỗi ngay đầu luồng', () => sse({ error: { code: 'X' } }), /ngắt/, false]
  ];
  for (const [name, fetchImpl, says, unsure] of cases) {
    const a = online(fetchImpl);
    await a.ask(BUG);
    const kept = a.last().text;
    const m = await callAi(a);
    assert.match(m.text, says, name);
    if (unsure) assert.doesNotMatch(m.text, /Lỗi ở máy chủ/, `${name}: không quy lỗi khi thiếu căn cứ`);
    assert.ok(a.thread().some((x) => x.text === kept), `${name}: giữ lời giải cục bộ`);
    const html = lastHtml(a);
    assert.equal(html.match(/data-act="retry"/g)?.length, 1, name);
    assert.doesNotMatch(html, /data-note-from/, `${name}: không lưu thông báo lỗi`);
    assert.equal(a.find('[data-again]').hidden, true, `${name}: chỉ một chỗ thử lại`);
    assert.match(html, /20 bạn chung/, `${name}: nút gọi lại nói rõ dữ kiện`);
    assert.doesNotMatch(`${m.text}${a.find('[data-busy]').textContent}`, /LIVE|Đã trả lời/);
  }
});

test('Câu trả lời AI bị ngắt giữa chừng: báo chưa trọn, bỏ phần cụt, không coi là xong', async () => {
  const a = online(() => sse({ delta: 'Có 35 bạn ở ít nhất một CLB. ' }, { delta: 'Theo công thức $|A \\cup B| = |A' }, { error: { code: 'STREAM_INTERRUPTED' } }));
  await a.ask(BUG);
  const m = await callAi(a);
  assert.match(m.text, /35 bạn ở ít nhất một CLB\./);
  assert.doesNotMatch(m.text, /\\cup/);
  assert.match(lastHtml(a), /chưa trọn/);
  assert.match(lastHtml(a), /data-act="retry"/);
  assert.doesNotMatch(lastHtml(a), /data-note-from/);
  assert.doesNotMatch(a.find('[data-busy]').textContent, /^Đã trả lời/);
});

test('Thành công: nhãn nguồn đúng, lưu được; AI đảo nhãn thì bị bỏ và thay bằng số của bộ tính', async () => {
  const good = online(() => sse({ delta: 'Có 35 bạn ở ít nhất một CLB và 15 bạn ở đúng một CLB. Ở đề gốc, hợp là 43.' }, { done: true }));
  await good.ask(BUG);
  let m = await callAi(good);
  assert.match(m.meta, /MOCK/);
  assert.match(lastHtml(good), /data-note-from/);
  for (const bad of ['Hợp là 15, đúng một là 35.', 'Hiện có 15 bạn ở ít nhất một CLB.', 'Số bạn ở **đúng một CLB** là $35$.', 'Bây giờ có 43 bạn ở ít nhất một CLB.']) {
    const a = online(() => sse({ delta: bad }, { done: true }));
    await a.ask(BUG);
    m = await callAi(a);
    assert.match(m.text, /đã bỏ/, bad);
    assert.ok(m.detail.some((d) => /35/.test(d)));
  }
  for (const fine of ['55 không phải là số bạn ở ít nhất một CLB.', 'Nếu giao là 0 thì hợp là 55.', 'Số bạn ở ít nhất một CLB là 30 + 25 − 20 = 35.', 'Lúc đầu có 12 bạn ở cả hai nên hợp là 43.']) {
    const a = online(() => sse({ delta: fine }, { done: true }));
    await a.ask(BUG);
    assert.equal((await callAi(a)).text, fine);
  }
});

test('Bấm gọi lại liên tục chỉ có một yêu cầu; thông báo lỗi không gửi kèm làm lịch sử', async () => {
  let open = null;
  let n = 0;
  const a = online(() => { n += 1; return n === 1 ? json(504) : new Promise((ok) => { open = ok; }); });
  await a.ask(BUG);
  await callAi(a);
  await Promise.all([a.act('retry'), a.act('retry'), a.act('retry'), a.act('live')]);
  assert.equal(a.sent.length, 2);
  assert.equal(a.sent[1].question, BUG);
  assert.ok(!a.sent[1].history.some((h) => /504|chưa trả lời được/.test(h.text)));
  const users = () => a.thread().filter((m) => m.role === 'user').length;
  const before = users();
  await a.ask(BUG);
  assert.equal(users(), before, 'Enter lặp khi đang chờ không nhân đôi câu hỏi');
  open(sse({ delta: 'Xong, 35 bạn.' }, { done: true }));
  await wait(20);
  assert.equal(a.thread().filter((m) => m.text === 'Xong, 35 bạn.').length, 1);
});

test('Đổi số, đóng khung khi đang chờ: hủy yêu cầu, kết quả cũ không hiện; gọi lại dùng số mới', async () => {
  const streams = [];
  const signals = [];
  const a = online((_, { signal }) => { signals.push(signal); return new Promise((ok, fail) => { streams.push(ok); signal.addEventListener('abort', () => fail(new DOMException('dừng', 'AbortError'))); }); });
  await a.ask(BUG);
  a.act('live');
  await wait(5);
  a.set(club(10));
  assert.equal(signals[0].aborted, true);
  streams[0](sse({ delta: 'Còn 35 bạn.' }, { done: true }));
  await wait(20);
  assert.ok(!a.thread().some((m) => m.text === 'Còn 35 bạn.'));
  a.act('live');
  await wait(5);
  assert.match(a.sent.at(-1).contextSnippet, /Đang thử: Số bạn ở cả hai CLB: 10 => 45/);
  a.panel.destroy();
  assert.equal(signals[1].aborted, true);
});

test('Câu hỏi về chỗ sai gửi kèm đủ đại lượng có nhãn và xin chẩn đoán, không gửi thông tin tài khoản', async () => {
  const a = online(() => json(504));
  await a.ask(BUG);
  await callAi(a);
  const [sent] = a.sent;
  assert.equal(sent.mode, 'diagnose');
  assert.match(sent.contextSnippet, /đúng một CLB: 15/);
  assert.match(sent.contextSnippet, /không CLB nào: 25/);
  assert.doesNotMatch(JSON.stringify(sent), /qa-\d|userId|token/);
});
