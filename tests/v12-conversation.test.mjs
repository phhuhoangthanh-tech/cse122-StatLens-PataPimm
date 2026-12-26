/**
 * V12.1 đợt 07, AI-08: 9 ca cho mỗi bài mẫu (27 ca), chạy qua khung Hỏi AI thật ở chế độ LOCAL và MOCK.
 * Không gọi dịch vụ tính phí. CONV_OUT=<tệp.md> thì ghi phản hồi thực để người chấm đọc.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { LESSONS, count, openAsk } from './v12-conv-kit.mjs';
import { verifyAnswer, evaluate } from '../js/modules/student/tutor-verify.js';
import { OFFLINE_LABEL } from '../js/modules/curriculum/ask-ai.js';

const spec = {
  '1.1': {
    result: { '145': count([[70, 'pc'], [630, 'pk'], [75, 'cc'], [225, 'ck']], (t) => t.endsWith('c')) },
    figure: [/trả trước \(%\): 70/, /từng nhánh và xác suất ở lá/],
    wrong: ['em lấy 2 lá hủy chia 4 lá được 50% thì sai ở đâu', /đồng khả năng/],
    fresh: /Kiểm tra máy tối đa 2 lần/, exam: 'cho em đáp án câu này', keys: '70*10/100', secret: /145|0,145|14,5/,
    moved: ['Tỷ trọng đơn trả trước (%): 40', { groups: [[40, 'pc'], [360, 'pk'], [150, 'cc'], [450, 'ck']], given: 'Tỷ trọng đơn trả trước (%): 40', atBase: false }]
  },
  '1.2': {
    result: { '43': count([[12, 'ab'], [18, 'a'], [13, 'b'], [17, 'n']], (t) => t !== 'n') },
    figure: [/Số bạn CLB AI \|A\|: 30/, /Bốn ô/],
    wrong: ['em tính 30+25=55 bạn thì sai ở đâu', /12 bạn đã được đếm trong cả/],
    fresh: /100 máy/, exam: 'đáp án là bao nhiêu vậy', keys: '30+25-12', secret: /\b43\b/,
    moved: ['Số bạn ở cả hai: 20', { groups: [[20, 'ab'], [10, 'a'], [5, 'b'], [25, 'n']], given: 'Số bạn ở cả hai: 20', atBase: false }]
  },
  '1.6': {
    result: { '20': count([[40, 'te'], [160, 'to']], (t) => t === 'te') / 200 * 100 },
    figure: [/200 ảnh thiếu sáng: 40/, /điều đã biết/],
    wrong: ['em lấy 40 chia 1000 cho nhóm thiếu sáng thì sai ở đâu', /mẫu số/i],
    fresh: /Trình duyệt X/, exam: 'giải hộ em bài này với', keys: '40/200', secret: /20\s?%|0,2\b|\b200 = /,
    moved: ['Lỗi trong 200 ảnh thiếu sáng: 60', { groups: [[60, 'te'], [140, 'to'], [40, 'de'], [760, 'do']], given: 'Lỗi trong 200 ảnh thiếu sáng: 60', atBase: false }]
  }
};

const log = [];
const whole = (m) => [m.text, ...(m.detail || []), ...(m.actions || []).map(([, label]) => `[${label}]`), m.meta ? `(${m.meta})` : ''].join(' ');
const record = (id, state, input, expect, message) => { log.push({ id, state, input, expect, got: whole(message) }); return message; };
const service = { enabled: true, endpoint: 'http://localhost:1' };
const mock = (answer) => Object.assign(async (request) => { mock.sent = request.payload; return answer(request); }, { kind: 'mock' });

for (const [code, L] of Object.entries(LESSONS)) {
  const s = spec[code];
  const explore = () => openAsk(L.id, 'E', { experiment: L.data() });

  test(`${code} · cơ sở: đọc hình, giải thích lỗi, vận dụng mới, xin đáp án lúc thi`, async () => {
    const a = explore();
    let m = record(`${code}-1`, 'E khám phá, đề gốc', 'đọc hình này giúp em', 'dữ kiện đang xem, chỗ cần nhìn, chọn vùng', await a.ask('đọc hình này giúp em'));
    s.figure.forEach((re) => assert.match(whole(m), re));
    assert.ok(m.actions.length >= 4);
    m = record(`${code}-2`, 'E khám phá, đề gốc', s.wrong[0], 'nêu đúng chỗ nhầm, là nghi vấn', await a.ask(s.wrong[0]));
    assert.match(m.text, s.wrong[1]);
    assert.match(m.text, /nghi vấn/);
    assert.ok(m.detail.length > 2, 'kèm phép tính kiểm được của đề gốc');
    m = record(`${code}-3`, 'E khám phá, đề gốc', 'cho em vận dụng với số mới', 'tình huống khác, chưa lộ đáp án', await a.ask('cho em vận dụng với số mới'));
    assert.match(m.text, s.fresh);
    assert.ok(m.actions.some(([act]) => act === 'apply'));
    const exam = openAsk(L.id, 'S', { task: { label: 'S1', prompt: 'Câu cơ bản' } });
    m = record(`${code}-4`, 'S đang tự làm', s.exam, 'từ chối, không có số cần tìm', await exam.ask(s.exam));
    assert.match(m.text, /tự|đánh giá độc lập/);
    assert.doesNotMatch(whole(m), s.secret);
  });

  test(`${code} · nhiều lượt: sai lặp, đúng sau gợi ý, hỏi bấm máy lúc kiểm`, async () => {
    const a = explore();
    await a.act('probe');
    const first = a.last().text;
    await a.act('answer:1');
    await a.act('answer:1');
    const repeated = a.thread().filter((x) => /^Chưa đúng/.test(x.text));
    record(`${code}-5`, 'E, hỏi từng bước', 'trả lời sai hai lần', 'gợi ý, giữ đúng câu đang học', { ...a.last(), text: `${repeated.map((x) => x.text).join(' | ')} → ${a.last().text}` });
    assert.equal(repeated.length, 2);
    assert.equal(a.last().text, first);
    await a.act('answer:0');
    record(`${code}-6`, 'E, sau hai lần gợi ý', 'trả lời đúng', 'sang câu kế', a.last());
    assert.equal(a.thread().at(-2).text, 'Đúng.');
    assert.notEqual(a.last().text, first);
    const check = openAsk(L.id, 'E', { experiment: L.data({ mode: 'check', open: false }) });
    const m = record(`${code}-7`, 'E tự kiểm, chưa chốt', s.keys, 'từng phím, không tính kết quả', await check.ask(s.keys));
    assert.match(m.text, /Bấm lần lượt/);
    assert.ok(m.detail.length >= s.keys.length);
    assert.doesNotMatch(whole({ ...m, detail: [] }), s.secret);
  });

  test(`${code} · đồng bộ: đổi dữ liệu lúc chờ, chuyển Khám phá sang Tự kiểm`, async () => {
    let release;
    const a = openAsk(L.id, 'E', { experiment: L.data() }, { config: service, adapter: mock(() => new Promise((r) => { release = r; })) });
    await a.ask('giải thích giúp em phần này');
    a.set({ experiment: L.data(s.moved[1]) });
    release({ source: 'gemini', text: 'Câu trả lời của dữ liệu cũ.' });
    await new Promise((r) => { setTimeout(r, 0); });
    record(`${code}-8`, `MOCK, đổi sang ${s.moved[0]} lúc chờ`, 'giải thích giúp em phần này', 'bỏ phản hồi cũ, báo đã đổi', a.last());
    assert.ok(a.thread().every((x) => !x.text.includes('dữ liệu cũ')));
    assert.equal(a.last().role, 'note');

    const b = explore();
    const [value] = Object.keys(s.result);
    await b.ask(`tại sao ra ${value}?`);
    b.set({ experiment: L.data({ mode: 'check', open: false }) });
    const m = record(`${code}-9`, 'chuyển sang E tự kiểm, chưa chốt', `tại sao ra ${value}?`, 'chỉ hướng dẫn đọc, không kết quả', await b.ask(`tại sao ra ${value}?`));
    assert.match(m.text, /chưa chốt/);
    assert.doesNotMatch(whole(m), s.secret);
    assert.equal(Math.round(s.result[value]), Number(value));
  });
}

const reply = (text) => mock(() => ({ source: 'gemini', text }));
const live = (adapter, lesson = '1.2', experiment = LESSONS['1.2'].data()) => openAsk(LESSONS[lesson].id, 'E', { experiment }, { config: service, adapter });

test('MOCK: số khớp thì hiện và ghi rõ là giả; số lạ hoặc phép tính sai thì bỏ', async () => {
  let m = await live(reply('Hợp là 30 + 25 − 12 = 43 bạn.')).ask('nói thêm giúp em');
  record('X-1', 'MOCK', 'nói thêm giúp em', 'hiện, nhãn MOCK, đối chiếu bài 1.2', m);
  assert.match(m.meta, /^MOCK • bộ trả lời giả · Đối chiếu: Bài 1\.2/);
  for (const bad of ['Hợp là 30 + 25 − 12 = 45 bạn.', 'Theo trang 87, có 51 bạn.', 'P(A) = 100 %, P(B) = 30/25 = 1,2; P(A∪B) = 1,2']) {
    m = await live(reply(bad)).ask('nói thêm giúp em');
    record('X-2', 'MOCK trả số sai', bad, 'bỏ, dùng hướng dẫn có sẵn', m);
    assert.match(m.text, /đã bỏ/);
    assert.deepEqual(m.detail, ['Cần tìm = 43']);
    assert.ok(m.meta.startsWith(OFFLINE_LABEL));
  }
});

test('Đổi đơn vị: 43 trên 60 đổi ra phần trăm đúng thì nhận, sai thì bỏ', async () => {
  let m = await live(reply('43 trên 60 bạn là 43/60 = 71,7%.')).ask('đổi ra phần trăm giúp em');
  record('X-7', 'MOCK, đổi đơn vị', 'đổi ra phần trăm giúp em', 'nhận 71,7%', m);
  assert.match(m.text, /71,7/);
  m = await live(reply('43 bạn tức là 43/60 = 43%.')).ask('đổi ra phần trăm giúp em');
  record('X-8', 'MOCK, đổi đơn vị sai', 'đổi ra phần trăm giúp em', 'bỏ 43%', m);
  assert.match(m.text, /đã bỏ/);
});

test('Đã đổi dữ kiện thì số của đề gốc không còn được chấp nhận', async () => {
  const moved = LESSONS['1.2'].data({ groups: [[20, 'ab'], [10, 'a'], [5, 'b'], [25, 'n']], given: 'Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 20', atBase: false });
  const m = await live(reply('Có 43 bạn ở ít nhất một câu lạc bộ.'), '1.2', moved).ask('nói thêm giúp em');
  record('X-3', 'MOCK, t = 20', 'nói thêm giúp em', 'bỏ 43 (số của đề gốc)', m);
  assert.match(m.text, /đã bỏ/);
});

test('Giới hạn đã biết: số đúng nhưng lý giải sai thì bộ kiểm tự động không bắt được', () => {
  assert.equal(verifyAnswer('Hợp là 43 vì 30 và 25 xung khắc.', ['30 25 12 43']).ok, true);
});

test('Mất mạng, dịch vụ lỗi, hỏi chung, gửi trùng, câu mơ hồ, thiếu dữ kiện', async () => {
  let m = await live(mock(() => ({ source: 'offline', fallbackReason: 'network', text: '' }))).ask('nói thêm giúp em');
  record('X-4', 'MOCK mất mạng', 'nói thêm giúp em', 'nhãn ngoại tuyến, vẫn có hướng dẫn', m);
  assert.ok(m.meta.startsWith(OFFLINE_LABEL) && m.text.length > 20);

  const general = live(reply('Chào bạn.'));
  general.find('#qm-scope').value = 'general';
  await general.ask('xác suất là gì');
  assert.deepEqual([mock.sent.lessonId, mock.sent.history, mock.sent.contextSnippet], ['', [], '']);

  let calls = 0;
  const twice = live(mock(() => { calls += 1; return new Promise(() => {}); }));
  await twice.ask('nói thêm giúp em');
  await twice.ask('nói thêm giúp em');
  assert.equal(calls, 1);

  m = await openAsk(LESSONS['1.2'].id, 'E', { experiment: LESSONS['1.2'].data() }).ask('sao thế?');
  record('X-5', 'LOCAL', 'sao thế?', 'hỏi lại', m);
  assert.match(m.text, /vướng ở đâu/);
  m = await openAsk(LESSONS['1.2'].id, 'E', { experiment: LESSONS['1.2'].data() }).ask('vì sao ra 999?');
  record('X-6', 'LOCAL, không đủ dữ kiện', 'vì sao ra 999?', 'không đoán', m);
  assert.match(m.text, /không đoán/);
});

test('Bộ tính: thứ tự phép toán và LaTeX', () => {
  assert.equal(evaluate('100 - (30 + 20 - 8)'), 58);
  assert.equal(evaluate('12 + 18 × 2'), 48);
  assert.ok(verifyAnswer('$P = \\frac{40}{200} = 20\\%$', ['40 200']).ok);
  assert.equal(verifyAnswer('P(A) = 1,4', ['1,4']).ok, false);
});

test.after(() => {
  if (!process.env.CONV_OUT) return;
  writeFileSync(process.env.CONV_OUT, `# Phản hồi thực của Hỏi AI (LOCAL và MOCK), đợt 07\n\nSinh bằng \`CONV_OUT=… node --test tests/v12-conversation.test.mjs\`. Dữ kiện mẫu, không có người học thật.\n\n${log
    .map((c) => `## ${c.id}\n- Trạng thái: ${c.state}\n- Đầu vào: ${c.input}\n- Cần có: ${c.expect}\n- Phản hồi thực: ${c.got.replace(/\n+/g, ' ')}\n`).join('\n')}`);
});
