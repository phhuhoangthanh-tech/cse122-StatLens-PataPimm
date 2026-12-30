/** Đề mở riêng phải hiểu được: không chữ cái trần, không dựa câu trước; ba ca ưu tiên 1.1, 1.2, 1.6. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E_SPECS } from '../js/modules/curriculum/e-specs.js';
import { coinDie } from '../js/modules/curriculum/e-lab.js';
import { SELF_SPECS, modelVariantFor } from '../js/modules/curriculum/self-specs.js';
import { N_SPECS } from '../js/modules/curriculum/n-specs.js';

test('đề bước E, thử thách và ca tìm lỗi không dùng chữ cái trần, không nhờ câu trước', () => {
  const bare = /(^|[\s(“])(a|b|j|m|u|v|w|k|r|p) (=|bạn|người|khách|đơn|ô|thư)|[\s]([pjwm])%/;
  Object.entries(E_SPECS).forEach(([code, sp]) => {
    const goal = typeof sp.goal?.ask === 'function' ? sp.goal.ask(1) : sp.goal?.ask || '';
    assert.doesNotMatch(sp.q, bare, code);
    assert.doesNotMatch(goal, bare, code);
  });
  Object.entries(SELF_SPECS).forEach(([code, s]) => s.errors.forEach((e) => assert.doesNotMatch(e.problem, /dữ liệu .{0,30}(ở )?trên|như trên|câu trước/i, code)));
});

test('1.6: 1.281 tổ hợp thư ngoài cờ, tỷ lệ rác trong nhóm có cờ không đổi', () => {
  let count = 0;
  for (let u = 0; u <= 100; u += 5) for (let v = 0; v <= 300; v += 5) {
    const r = E_SPECS['1.6'].calc({ u, v });
    assert.equal(r.y, 45 / 50);
    assert.equal(r.rows[1][1], 45 / (45 + u));
    assert.equal(r.rows[2][1], 50 + u + v);
    assert.equal(r.rows[3][1], (45 + u) / (50 + u + v));
    count += 1;
  }
  assert.equal(count, 1281);
});

test('1.1: mốc 70/84/90% và ngưỡng 120 với bước 1 và 5; xu – xúc xắc đồng khả năng chỉ khi q = 0,25', () => {
  const y = (x) => E_SPECS['1.1'].calc({ x, a: 10, b: 25 }).y;
  assert.deepEqual([y(70), y(84), y(90)], [145, 124, 115]);
  const first = (step) => Array.from({ length: 101 }, (_, x) => x).filter((x) => x % step === 0 && y(x) <= 120)[0];
  assert.deepEqual([first(1), first(5)], [87, 90]);
  [0, 0.25, 0.5, 0.75, 1].forEach((q) => assert.equal(new Set(coinDie(q).map(([, w]) => w.toFixed(9))).size === 1, q === 0.25, String(q)));
});

test('1.1 chế độ hướng dẫn: cầu nối không kể lại đề gốc; đáp án bốn nhóm đúng số', () => {
  const { bridge, bridgeAnswer } = E_SPECS['1.1'];
  assert.doesNotMatch(bridge, /1\.000 đơn|700 đơn|300 đơn/);
  ['70 đơn', '75 đơn', '25%'].forEach((n) => assert.ok(bridge.includes(n), n));
  const { leaves } = E_SPECS['1.1'].calc({ x: 70, a: 10, b: 25 });
  assert.deepEqual(leaves, [70, 630, 75, 225]);
  leaves.forEach((n) => assert.ok(bridgeAnswer.includes(`${String(n / 10).replace('.', ',')}%`), String(n)));
});

test('chương 1: đề bước N mức "Số mới" đọc riêng vẫn đủ dữ kiện, nhãn mảnh bước S không lộ đáp án', () => {
  const all = JSON.stringify(N_SPECS);
  ['Phần chung tăng lên', 'Đội bây giờ', 'vẫn ba vai', 'Tỷ trọng đổi:'].forEach((t) => assert.ok(!all.includes(t), t));
  for (let seed = 0; seed < 4; seed += 1) {
    modelVariantFor('1.6', seed).pieces.forEach(([, label]) => assert.doesNotMatch(label, /^(Tử số|Mẫu số)/, label));
    modelVariantFor('1.5', seed).pieces.forEach(([, label]) => assert.doesNotMatch(label, /đúng một lần|để /, label));
  }
});

test('chương 2: đề "Số mới" bước N đủ dữ kiện, không in đáp án; đề mở rộng 2.1 không còn chữ cái trần', () => {
  const all = JSON.stringify(N_SPECS);
  ['9/99 ≈', 'đổi thành 0,3', 'Hỏi khoảng từ 2 đến 7', 'Tuần khác: 15', 'Tháng khác:'].forEach((t) => assert.ok(!all.includes(t), t));
  assert.doesNotMatch(E_SPECS['2.1'].ext.q, /có g giao dịch|t% gian lận/);
  assert.match(E_SPECS['2.1'].calc({ p: 0, tpr: 90, fpr: 0 }).err, /mẫu số = 0/);
});

test('chương 3: thử thách 3.2 không cho sẵn bộ số đáp án; đề "Số mới" bước N đủ dữ kiện', () => {
  assert.doesNotMatch(E_SPECS['3.2'].goal.ask, /80, 100, 120/);
  const all = JSON.stringify(N_SPECS);
  ['Luật mới:', 'Hợp đồng mới', 'Cặp đo khác'].forEach((t) => assert.ok(!all.includes(t), t));
});

test('chương 4: đề "Số mới" bước N đủ dữ kiện, không in đáp án; bước S 4.3 không cho sẵn độ lệch chuẩn', () => {
  const all = JSON.stringify(N_SPECS);
  ['Biến thể riêng', 'cả hai lỗi = 1/10', 'vẫn hỏi đúng hai lần', 'vẫn bỏ lại.'].forEach((t) => assert.ok(!all.includes(t), t));
  for (let seed = 0; seed < 6; seed += 1) {
    const v = modelVariantFor('4.3', seed);
    assert.doesNotMatch(v.story, /độ lệch chuẩn σ =/);
    v.pieces.forEach(([, label]) => assert.doesNotMatch(label, /σ = \d/, label));
  }
});

test('chương 5: đề "Số mới" bước N đủ dữ kiện; bước S không in sẵn đáp án 5.1 và bậc tự do 5.5', () => {
  const all = JSON.stringify(N_SPECS);
  ['Ứng dụng khác:', 'Nhóm khác:', 'Tăng cỡ mẫu lên 64.', 'Hai nhóm mới:'].forEach((t) => assert.ok(!all.includes(t), t));
  SELF_SPECS['5.1'].errors.forEach((e) => assert.doesNotMatch(e.problem, /toàn trường thật sự là/));
  for (let seed = 0; seed < 6; seed += 1) assert.doesNotMatch(modelVariantFor('5.5', seed).story, /n − 1/);
});

test('chương 6: 6.2 không còn in hai câu hỏi gần trùng; đề "Số mới" đủ dữ kiện; nhãn mảnh không tự xưng đúng', () => {
  assert.ok(!E_SPECS['6.2'].sameAsL && E_SPECS['6.2'].bridge);
  const all = JSON.stringify(N_SPECS);
  ['Đợt khác:', 'tỷ lệ vẫn 0,4', 'Sai số mục tiêu giảm còn 1.'].forEach((t) => assert.ok(!all.includes(t), t));
  for (let seed = 0; seed < 4; seed += 1) modelVariantFor('6.2', seed).pieces.forEach(([, label]) => assert.doesNotMatch(label, /^Diễn giải đúng/, label));
});

test('chương 7: đề "Số mới" đủ dữ kiện, không in đáp án; câu hỏi 7.5 không lấy đáp án làm ví dụ', () => {
  const all = JSON.stringify(N_SPECS);
  ['64 gói: trung bình', '25 cặp: trung bình', '400 quan sát, tỷ lệ', 'tăng tương đối 50%'].forEach((t) => assert.ok(!all.includes(t), t));
  const s75 = JSON.stringify([0, 1, 2, 3].map((seed) => modelVariantFor('7.5', seed).calcAsk).concat(SELF_SPECS['7.5'].errors.map((e) => e.fixAsk)));
  assert.doesNotMatch(s75, /nhập 3\b|ví dụ 3/);
  for (let seed = 0; seed < 4; seed += 1) modelVariantFor('7.1', seed).pieces.forEach(([, label]) => assert.doesNotMatch(label, /KHÔNG phải|tuyệt đối không/, label));
});

test('1.2: hợp theo phần giao 10, 12, 20', () => {
  assert.deepEqual([10, 12, 20].map((j) => E_SPECS['1.2'].calc({ j }).y), [45, 43, 35]);
});

test('chương 8: thử thách không đạt sẵn ở mức gốc, câu tự sửa không in đáp án', async () => {
  const { solveGoal } = await import('../js/modules/curriculum/e-lab.js');
  ['8.2', '8.4', '8.6'].forEach((code) => {
    const sp = E_SPECS[code];
    const base = sp.controls.find((k) => k.k === sp.goal.k).value;
    const { best, hits } = solveGoal(sp);
    assert.ok(hits.length && !(best === null ? hits.includes(base) : best === base), code);
  });
  assert.ok(E_SPECS['8.5'].bridge && E_SPECS['8.6'].bridge);
  const text = (code) => SELF_SPECS[code].errors.map((e) => e.problem).join(' ');
  assert.doesNotMatch(text('8.1'), /r = 0/);
  assert.doesNotMatch(text('8.5'), /n − 2 = 8/);
  assert.doesNotMatch(text('8.6'), /3,118/);
});

test('đợt 11: thử thách không đạt sẵn khi vừa mở, và 7.3 không in sẵn hiệu trung bình', async () => {
  const { goalStart } = await import('../js/modules/curriculum/e-lab.js');
  Object.entries(E_SPECS).forEach(([code, spec]) => [spec, spec.ext].filter((s) => s?.goal).forEach((s) => {
    const p = goalStart(s);
    const r = s.calc(p);
    assert.ok(!r.err && !s.goal.ok(r, p), `${code} đạt ngay khi mở thử thách`);
  }));
  assert.doesNotMatch(SELF_SPECS['7.3'].errors.map((e) => e.problem).join(' '), /đúng 5 giây|t = 5 /);
});
