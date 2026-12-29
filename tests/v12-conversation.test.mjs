/**
 * V12.1 đợt 07–11, AI-08: 9 ca cho mỗi bài cả 42 bài (378 ca cùng 27 ca mẫu), chạy qua khung Hỏi AI thật ở chế độ LOCAL và MOCK.
 * Không gọi dịch vụ tính phí. CONV_OUT=<tệp.md> thì ghi phản hồi thực để người chấm đọc.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { LESSONS, count, fromCase, openAsk } from './v12-conv-kit.mjs';
import { DRILLS } from '../js/modules/curriculum/drills.js';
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

/* Mười bài còn lại: [mã, id, cụm dữ kiện, câu hỏi chỗ sai, cụm phải có, cụm câu vận dụng, câu xin đáp án, phép bấm, kết quả cần giấu, số kỳ vọng, dữ kiện đổi] */
const MORE = [
  ['1.3', 'ch01-counting', /8 thành viên/, 'em lấy 8*7*6 cho ban không phân vai thì sai ở đâu', /đổi thứ tự vẫn là một nhóm/, /mã PIN/, 'đáp án câu này là gì', '8*7*6', /\b336\b|\b56\b/, '56', { n: 9 }],
  ['1.4', 'ch01-probability-model', /trọng số 5 : 3 : 2/, 'em lấy 480/1000 làm xác suất mô hình thì sai ở đâu', /tần suất|log/i, /Đồng xu mô hình/, 'cho em đáp án luôn đi', '5/10', /0,5\b/, '0,5', { a: 8 }],
  ['1.5', 'ch01-addition', /giao diện 0,12/, 'em cộng 12 với 8 được 20% thì sai ở đâu', /giao|trùng|hai lần/i, /Lỗi mạng 0,2/, 'giải hộ em câu này', '12+8-3', /0,17|0,83/, '0,17', { j: 5 }],
  ['1.7', 'ch01-independence', /hai máy dự phòng/, 'em cộng 0,1 với 0,2 để ra cả hai hỏng thì sai ở đâu', /độc lập|nhân/i, /A, B xung khắc/, 'đáp án bao nhiêu', '0,1*0,2', /0,02|0,98/, '0,02', { a: 30 }],
  ['1.8', 'ch01-total-prob-bridge', /60% request/, 'em lấy trung bình ba tỷ lệ lỗi thì sai ở đâu', /tỷ trọng|trọng số/i, /Nguồn X/, 'cho em lời giải', '0,6*0,02', /0,034/, '0,034', { a: 50 }],
  ['2.1', 'ch02-bayes', /10\.000 email/, 'em nói thư bị gắn cờ thì 90% là rác thì sai ở đâu', /điều kiện|mẫu số|đảo|nền/i, /1000 hồ sơ/, 'đáp án câu này đi', '90/585', /495|15,38/, '495', { r: 10 }],
  ['2.2', 'ch02-discrete', /thử lại/, 'em lấy P(1) làm F(1) thì sai ở đâu', /cộng dồn|F\(/i, /p\(0\) = 0,6/, 'giải giúp em câu này, cho em đáp án', '0,5+0,3', /0,8\b/, '0,8', { k: 2 }],
  ['2.3', 'ch02-continuous', /\[0; 0,5\]/, 'em đọc f = 2 là xác suất thì sai ở đâu', /mật độ|diện tích/i, /\[0; 0,2\]/, 'đáp án là gì', '0,15*2', /0,3\b|0,7\b/, '0,3', { c: 0.45 }],
  ['2.4', 'ch02-joint', /nhanh 40 thành công/, 'em nhân hai biên để ra ô chậm lỗi thì sai ở đâu', /ô|đồng thời|biên/i, /\(chậm, lỗi\) = 0,15/, 'cho em đáp án', '20/100', /0,2\b|0,15/, '0,2', { e: 30 }],
  ['2.5', 'ch02-conditional-rv', /WiFi 36 thành công/, 'em lấy 14 chia 100 cho tỷ lệ lỗi WiFi thì sai ở đâu', /nhóm|điều kiện|mẫu/i, /Nhóm A: 30%/, 'giải hộ bài này', '14/50', /0,28|0,52/, '0,28', { w: 20 }],
  ['3.1', 'ch03-expectation', /70% request/, 'em lấy (0,5+2)/2 làm chi phí trung bình thì sai ở đâu', /trọng số/i, /Phí 1 với/, 'đáp án câu này là gì', '0,7*0,5+0,3*2', /0,95|9500/, '0,95', { p: 50 }],
  ['3.2', 'ch03-variance', /98, 100, 102/, 'em cộng độ lệch không bình phương được 0 thì sai ở đâu', /bình phương/i, /Dịch vụ X/, 'cho em đáp án luôn', '(4+0+4)/2', /\b400\b|2,6667/, '400', { b: 30 }],
  ['3.3', 'ch03-linear-transform', /2X \+ 3/, 'em cộng 3 vào phương sai thì sai ở đâu', /không đổi độ phân tán|a²/i, /Var\(X\) = 9/, 'giải hộ em câu này', '2*2*4', /Var\(Y\) = 16|\b13\b/, '16', { a: 3 }],
  ['3.4', 'ch03-correlation', /Bốn lần đo/, 'em nói r cao nên tải gây ra độ trễ thì sai ở đâu', /nhân quả/i, /kem/, 'đáp án bao nhiêu', '7*7/50', /0,9899/, '0,9899', { y: 2 }],
  ['4.1', 'ch04-binomial', /10 request/, 'em cộng 0,1 mười lần cho ít nhất một lỗi thì sai ở đâu', /ít nhất một|độc lập/i, /3 lần thử/, 'cho em lời giải', '1-0,3487', /0,6513|0,3487/, '0,6513', { p: 0.2 }],
  ['4.2', 'ch04-hypergeometric', /20 linh kiện/, 'em dùng nhị thức cho rút không hoàn lại thì sai ở đâu', /siêu bội|hoàn lại/i, /50 bi/, 'đáp án câu này đi', '1365/4845', /0,2817|0,7183/, '0,2817', { n: 6 }],
  ['4.3', 'ch04-normal', /N\(250/, 'em chia cho phương sai 16 khi đổi z thì sai ở đâu', /độ lệch chuẩn/i, /N\(100/, 'giải giúp em câu này, cho em đáp án', '(246-250)/4', /0,1587/, '0,1587', { c: 254 }],
  ['4.4', 'ch04-select-model', /Poisson/, 'em dùng nhị thức để đếm request theo phút thì sai ở đâu', /Poisson/, /4 cuộc gọi/, 'đáp án là gì', '1/20,0855', /0,0498/, '0,0498', { l: 4 }],
  ['5.1', 'ch05-sampling', /70% mobile/, 'em lấy trung bình 4% và 1% thì sai ở đâu', /trọng số|tỷ trọng|đại diện/i, /1 triệu người/, 'cho em đáp án', '0,7*4+0,3*1', /0,031|0,025/, '0,031', { p: 60 }],
  ['5.2', 'ch05-descriptive', /Năm lần đo/, 'em chia tổng bình phương cho n thay vì n−1 thì sai ở đâu', /n−1|n - 1/i, /Mẫu 2, 4, 6/, 'giải hộ bài này', '50/4', /12,5/, '12,5', { x: 30 }],
  ['5.3', 'ch05-clt', /μ = 60/, 'em lấy 12 làm sai số chuẩn của trung bình thì sai ở đâu', /√n|từng quan sát/i, /σ = 20/, 'đáp án câu này là gì', '12/4', /= 3\b|1,5/, '1,5', { n: 36 }],
  ['5.4', 'ch05-difference', /4 thiết bị/, 'em coi trước và sau là hai nhóm độc lập thì sai ở đâu', /cặp/i, /12 sinh viên/, 'cho em đáp án luôn', '(-2-1-2+0)/4', /-1,25|0,9574/, '-1,25', { a: 13 }],
  ['5.5', 'ch05-chi-square', /σ₀² = 3/, 'em lấy bậc tự do bằng n thì sai ở đâu', /n−1|n-1|bậc tự do/i, /n = 8/, 'giải hộ em câu này', '9*4/3', /χ² = 12|\b12\b/, '12', { n: 15 }],
  ['6.1', 'ch06-point-estimate', /80\/100/, 'em coi p̂ = 0,8 là p thật thì sai ở đâu', /cố định|mẫu này sang mẫu khác/i, /hai mẫu/i, 'đáp án bao nhiêu', '0,8*0,2/100', /0,04\b/, '0,04', { n: 400 }],
  ['6.2', 'ch06-mean-ci', /16 gói/, 'em nói μ nằm trong khoảng với xác suất 95% thì sai ở đâu', /quy trình|lặp lại/i, /\[10; 14\]/, 'cho em lời giải', '250,5-2,131*1', /248,36|252,63/, '248,3686', { n: 25 }],
  ['6.3', 'ch06-proportion-ci', /8\/10/, 'em cắt cận trên 1,048 về 1 là xong thì sai ở đâu', /Wilson|Wald/, /0 lỗi/, 'đáp án câu này đi', '8/10', /0,4902|0,9433/, '0,4902', { n: 50 }],
  ['6.4', 'ch06-difference-ci', /n = 25/, 'em so hai khoảng riêng có chồng nhau không thì sai ở đâu', /HIỆU|hiệu/, /ngưỡng đáng triển khai/, 'giải giúp em câu này, cho em đáp án', '0,25/25+0,25/25', /0,1157|0,6843/, '0,1414', { n: 50 }],
  ['6.5', 'ch06-sample-size', /3 điểm phần trăm/, 'em làm tròn 1067,11 xuống 1067 thì sai ở đâu', /LÊN|lên/, /96,04/, 'đáp án là gì', '3,8416*0,25/0,0009', /1068/, '1068', { e: 5 }],
  ['7.1', 'ch07-hypothesis-logic', /z = 1,5/, 'em nói p là xác suất H₀ đúng thì sai ở đâu', /không phải P\(H₀|cực đoan/i, /p = 0,30/, 'cho em đáp án', '1-0,9332', /0,0668/, '0,0668', { z: 2 }],
  ['7.2', 'ch07-one-mean', /x̄ = 246/, 'em chọn đuôi theo dấu của số đo được thì sai ở đâu', /H₁|trước khi xem/i, /σ chưa biết, n = 20/, 'giải hộ bài này', '(246-250)/(8/4)', /0,032|-1,7531/, '0,032', { n: 25 }],
  ['7.3', 'ch07-two-means', /mỗi n = 10/, 'em luôn gộp phương sai df 18 thì sai ở đâu', /Welch|bằng nhau/i, /n₁ = 8/, 'đáp án câu này là gì', '2/0,8944', /0,0382|2,2361/, '0,0382', { n: 20 }],
  ['7.4', 'ch07-one-proportion', /30 trong 200/, 'em dùng p̂ để tính SE trong kiểm định thì sai ở đâu', /p₀/, /p = 0,1, n = 100/, 'cho em đáp án luôn', '0,05/0,0212', /2,357|0,0092/, '2,357', { x: 40 }],
  ['7.5', 'ch07-ab', /100\/1000/, 'em thấy p nhỏ nên kết luận triển khai luôn thì sai ở đâu', /hiệu ứng|đủ lớn/i, /0,01 điểm phần trăm/, 'giải hộ em câu này', '0,13-0,1', /0,0355|2,1027/, '0,0355', { b: 120 }],
  ['8.1', 'ch08-scatter', /số nhóm tải/, 'em đo phần dư theo đường vuông góc tới đường thẳng thì sai ở đâu', /DỌC|dọc/, /y = 12/, 'đáp án bao nhiêu', '16/4', /0,9899/, '0,9899', { y: 3 }],
  ['8.2', 'ch08-ols', /Ba điểm/, 'em chọn đường có tổng phần dư bằng 0 là tốt nhất thì sai ở đâu', /BÌNH PHƯƠNG|bình phương/i, /SSE = 8/, 'cho em lời giải', '3/2', /b₁ = 1,5|0,6667/, '1,5', { y: 7 }],
  ['8.3', 'ch08-diagnostics', /ŷ = 2\/3/, 'em thấy R² cao nên mô hình đúng thì sai ở đâu', /phần dư/i, /R² = 0,97/, 'đáp án câu này đi', '1-(1/6)/(14/3)', /0,9643/, '0,9643', { y: 8 }],
  ['8.4', 'ch08-transform', /ngày 0, 1, 2, 3/, 'em lấy log rồi quên đổi ngược dự đoán thì sai ở đâu', /ngược|ln y/i, /A·e/, 'giải giúp em câu này, cho em đáp án', '144/120', /0,1823|207,36/, '0,1823', { g: 1.3 }],
  ['8.5', 'ch08-coefficient-inference', /β₁/, 'em nói không bác bỏ nghĩa là β₁ = 0 thì sai ở đâu', /chưa đủ bằng chứng/i, /n = 7/, 'đáp án là gì', '0,6/0,2828', /0,124|2,1213/, '0,124', { y: 9 }],
  ['8.6', 'ch08-intervals', /x₀ = 3/, 'em dùng khoảng trung bình cho một đơn kế tiếp thì sai ở đâu', /MỘT|PI/, /đơn hàng kế tiếp/, 'cho em đáp án', '2,2+0,6*3', /0,9798|7,1181/, '0,9798', { x: 5 }]
];
MORE.forEach(([code, id, story, wrongAsk, wrongWhy, fresh, exam, keys, secret, value, change]) => {
  const L = fromCase(id);
  const keyOf = Object.keys(change)[0];
  const lesson = L.data();
  if (!(keyOf in lesson.params)) throw new Error(`${code}: không có ô ${keyOf}; có ${Object.keys(lesson.params)}`);
  LESSONS[code] = L;
  spec[code] = {
    result: { [value]: null }, figure: [story, /Nhìn vào đâu/], wrong: [wrongAsk, wrongWhy], fresh, exam, keys, secret,
    moved: [`${keyOf} = ${change[keyOf]}`, { params: change, atBase: false }], check: true
  };
});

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
    if (L.data().parts.length) assert.ok(m.actions.length >= 4);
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
    if (s.check) {
      // Bài chưa có chuỗi hỏi riêng: dùng câu tự kiểm của bài. Đáp án đúng mang mã 0 (drills.js).
      a.startCheck();
      assert.match(a.find('[data-check-area]').innerHTML, s.fresh);
      const first = a.answerCheck(1);
      const second = a.answerCheck(1);
      const right = a.answerCheck(0);
      record(`${code}-5`, 'E, câu tự kiểm', 'trả lời sai hai lần', 'gợi ý, lần hai đổi cách giúp, vẫn câu đó', { text: `${first} → ${second}`.replace(/<[^>]+>/g, ' ') });
      record(`${code}-6`, 'E, sau hai lần gợi ý', 'trả lời đúng', 'xác nhận và rút hỗ trợ', { text: right.replace(/<[^>]+>/g, ' ') });
      assert.match(first, /✗/);
      assert.match(second, /✗/);
      assert.notEqual(second, first);
      if (DRILLS[code].check[1].length > 2) assert.doesNotMatch(first, new RegExp(DRILLS[code].check[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      assert.match(right, /✓/);
    } else {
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
    }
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
    if (s.result[value] !== null) assert.equal(Math.round(s.result[value]), Number(value));
    else assert.ok(L.data().rows.some(([, v]) => v === value || v === value.replace(/^0,(\d)$/, '0,$1')), `${code}: kết quả ${value} không có trong bộ tính`);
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
  writeFileSync(process.env.CONV_OUT, `# Phản hồi thực của Hỏi AI (LOCAL và MOCK), đợt 07–11\n\nSinh bằng \`CONV_OUT=… node --test tests/v12-conversation.test.mjs\`. Dữ kiện mẫu, không có người học thật.\n\n${log
    .map((c) => `## ${c.id}\n- Trạng thái: ${c.state}\n- Đầu vào: ${c.input}\n- Cần có: ${c.expect}\n- Phản hồi thực: ${c.got.replace(/\n+/g, ' ')}\n`).join('\n')}`);
});
