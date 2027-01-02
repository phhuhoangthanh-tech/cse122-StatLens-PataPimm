/* Đợt 08 · bài 1.2: số liệu, đọc lời giải thích, gợi ý từng nấc, nhóm gợi ý cố định. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { catalogFor } from '../js/modules/adaptive/catalog.js';
import { materialize } from '../js/modules/adaptive/select.js';
import { repairFor, readReason, decide, hintFor, fixedHint, codeIn, aiRequest, trialGroup } from '../js/modules/adaptive/repair.js';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { PA2 } from '../js/modules/curriculum/pa2.js';
import { parseParam } from '../js/modules/curriculum/e-lab.js';
import { HOOKS, hookOptions } from '../js/modules/curriculum/hooks.js';
import { DATA, SENTENCES, FRESH, UNSEEN } from './fixtures/loi-giai-thich-1-2.mjs';

const { templates, errors } = catalogFor(MICRO_LESSONS_BY_ID['ch01-event-algebra']);
const template = (id) => templates.find((t) => t.id === id);
/** Đếm từng phần tử một, không dùng công thức của bài. */
const people = ({ N, a, b, ab }) => Array.from({ length: N }, (_, i) => [i < a, i >= a - ab && i < a - ab + b]);
const count = (data, f) => people(data).filter(([x, y]) => f(x, y)).length;
const all = (data) => ({ union: count(data, (x, y) => x || y), one: count(data, (x, y) => x !== y), none: count(data, (x, y) => !x && !y), both: count(data, (x, y) => x && y) });

test('hai CLB: mọi số chung từ 0 đến 25 cho bốn vùng không âm, tổng 60, hợp 55 − j', () => {
  const spec = E_SPECS['1.2'];
  for (let j = 0; j <= 25; j += 1) {
    const { y, venn } = spec.calc({ j });
    const real = all({ N: 60, a: 30, b: 25, ab: j });
    assert.ok(venn.every((v) => v >= 0), `j=${j}`);
    assert.equal(venn.reduce((s, v) => s + v, 0), 60);
    assert.deepEqual([y, venn[0] + venn[1], venn[2], venn[3]], [real.union, real.one, real.both, real.none], `j=${j}`);
    assert.match(spec.shared({ j }).say, new RegExp(j ? `55 lượt tên, ${55 - j} người.*dư ${j} suất` : 'vừa đủ'));
  }
  for (const bad of ['-1', '26', '12,5']) assert.ok('error' in parseParam(spec.controls[0], bad), bad);
  assert.match(PA2['1.2'].delta(35, 43), /chung thêm 8 người, số người khác nhau giảm 8, từ 43 còn 35.*vẫn 30 và 25/);
  assert.match(PA2['1.2'].delta(45, 43), /bớt 2 người.*tăng 2, từ 43 thành 45/);
});

test('API, đơn hàng và ảnh: đếm lại từng phần tử; 390 trùng nhau ở hai đề nên phải có đề thứ ba', () => {
  const api = all({ N: 500, a: 80, b: 50, ab: 20 });
  const orders = all({ N: 600, a: 150, b: 90, ab: 30 });
  const images = all({ N: 240, a: 70, b: 45, ab: 15 });
  assert.deepEqual([api.union, api.none, api.one], [110, 390, 90]);
  assert.deepEqual([orders.union, orders.none, orders.one], [210, 390, 180]);
  assert.deepEqual([images.union, images.none, images.one], [100, 140, 85]);
});

test('ca 240 ảnh: đáp số 100, còn 5 ảnh, không lộ đáp số trước khi chốt', () => {
  const task = materialize(template('1.2-S3-d'), 0);
  assert.equal(task.steps[0].answer, 100);
  assert.match(task.steps[1].options.find((o) => o.ok).text, /còn lại 5 ảnh/);
  assert.doesNotMatch(`${task.prompt} ${task.steps[0].ask} ${task.steps[0].hint}`, /\b(100|85|115)\b/);
  Array.from({ length: 12 }, (_, s) => materialize(template('1.2-S3-d'), s)).filter(Boolean).forEach(({ params: p }) => assert.ok(p.cap > p.a + p.b - 2 * p.ab && p.cap < p.a + p.b - p.ab));
});

test('cùng đáp số sai, lý do khác nhau thì không dùng một lời giải thích mặc định', () => {
  const r = { ...DATA, target: 'union', names: ['ở CLB AI', 'ở CLB Web'], unit: 'người' };
  const a = decide('double-count', readReason('em cộng hai danh sách vì ai cũng tham gia', r));
  const b = decide('double-count', readReason('cộng hai danh sách rồi trừ phần chung một lần', r));
  const c = decide('double-count', '');
  assert.deepEqual(a, { code: 'double-count', sure: true, conflict: false });
  assert.deepEqual(b, { code: 'double-count', sure: false, conflict: true }, 'giữ kết quả đã kiểm, không theo lời');
  assert.deepEqual(c, { code: 'double-count', sure: false, conflict: false }, 'chỉ có đáp số thì là giả thuyết');
  assert.match(hintFor(1, r, { code: 'double-count' }), /xuất hiện mấy lần khi cộng 30 với 25\?/);
  assert.notEqual(hintFor(1, r, { code: 'double-count' }), hintFor(1, r, { code: 'double-count', explained: true }));
  assert.notEqual(hintFor(1, r, { code: 'double-count' }), hintFor(1, r, { code: 'exactly-one' }));
});

test('ba nấc gợi ý không ghi đáp số và dùng mã lỗi có thật; nhóm cố định không phụ thuộc chẩn đoán', () => {
  const ids = ['1.2-S1-a', '1.2-S3-a', '1.2-S3-b', '1.2-S3-c', '1.2-S3-d'];
  const seen = new Set();
  ids.forEach((id) => [0, 1, 2, 3].map((s) => materialize(template(id), s)).filter(Boolean).forEach((task) => task.steps.forEach((step) => {
    const r = repairFor(task, step);
    if (!r) return;
    seen.add(`${id}:${r.target}`);
    const given = [r.N, r.a, r.b, r.ab];
    if (given.includes(r.answer)) return;
    [1, 2, 3].forEach((level) => {
      ['', 'double-count', 'exactly-one', 'union-as-intersection', 'demorgan', 'arith'].forEach((code) => assert.doesNotMatch(hintFor(level, r, { code }), new RegExp(`(^|\\D)${r.answer}(\\D|$)`), `${id} nấc ${level} ${code}`));
      assert.equal(fixedHint(level, r), fixedHint(level, { ...r }));
    });
  })));
  assert.ok(seen.size >= 7, [...seen].join(' '));
  for (const code of ['double-count', 'exactly-one', 'demorgan']) assert.ok(errors[code]);
});

test('dịch vụ AI: chỉ nhận đúng một mã; gói gửi đi không có đáp án đúng, tên hay mã sinh viên', () => {
  assert.equal(codeIn('double-count'), 'double-count');
  assert.equal(codeIn('double-count hoặc exactly-one'), '');
  assert.equal(codeIn('Đáp án là 43, bạn làm đúng'), '');
  const task = materialize(template('1.2-S3-d'), 0);
  const body = JSON.stringify(aiRequest(repairFor(task, task.steps[0]), '115 ảnh', 'cộng hết lại'));
  assert.doesNotMatch(body, /\b100 ảnh|Hoàng|23110123|@/);
  assert.equal(trialGroup({ getItem: () => 'co-dinh' }), 'co-dinh');
  assert.equal(trialGroup({ getItem: () => null }), 'chan-doan');
});

test('L: dữ kiện đủ, hình không lộ đáp án, 55 và 31 có phản hồi khác nhau', () => {
  const hook = HOOKS['1.2'];
  for (const part of ['60', '30', '25', '12']) assert.ok(hook.s.includes(part));
  assert.doesNotMatch(`${hook.s} ${hook.ask} ${hook.fig}`, /\b(43|31|18|13|17)\b(?!")/);
  const say = (label) => hookOptions('1.2').find((o) => o.label === label).hint;
  assert.match(say('55 suất'), /ai đang được đặt hai suất/);
  assert.match(say('31 suất'), /không có suất nào/);
});

test('30 lời giải thích mô phỏng: báo số đúng, chỗ nhầm và số chưa kết luận', () => {
  const read = ([text, want, target, held]) => ({ text, want, held: Boolean(held), got: readReason(text, { ...DATA, target }) || 'unclear' });
  const rows = SENTENCES.map(read);
  const report = (name, list) => console.log(`${name}: đúng ${list.filter((x) => x.got === x.want).length}/${list.length}; chưa kết luận ${list.filter((x) => x.got === 'unclear' && x.want !== 'unclear').length}; ${list.filter((x) => x.got !== x.want).map((x) => `“${x.text}” ${x.want}→${x.got}`).join(' | ') || 'không nhầm'}`);
  report('20 câu chỉnh', rows.filter((x) => !x.held));
  report('10 câu viết cùng lúc', rows.filter((x) => x.held));
  report('15 câu đợt hai, đã dùng để sửa', FRESH.map(read));
  report('15 câu giữ riêng', UNSEEN.map(read));
  assert.equal(rows.length, 30);
  assert.equal(rows.filter((x) => !x.held && x.got !== x.want).length, 0);
});
