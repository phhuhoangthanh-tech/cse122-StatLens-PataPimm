/* Đề và nhãn SV1: mở riêng vẫn hiểu, không lộ đáp án, không lộ mã nội bộ. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASES, runCase, vi } from '../js/modules/curriculum/cases/index.js';
import { HOOKS, hookOptions } from '../js/modules/curriculum/hooks.js';
import { PA2 } from '../js/modules/curriculum/pa2.js';

const src = (path) => readFileSync(new URL(`../js/modules/${path}`, import.meta.url), 'utf8');

test('2.1: câu định lượng có đủ bốn mức và tách khỏi câu lý do', () => {
  const options = hookOptions('2.1');
  assert.deepEqual(options.map((o) => o.label).sort(), ['1%', '15,38%', '5%', '90%']);
  assert.equal(options.find((o) => o.ok).label, '15,38%');
  assert.equal(new Set(options.map((o) => o.id)).size, 4);
  assert.ok(!options.some((o) => o.id === 'h2.1-w2'), 'id cũ của “95%” không được gán cho đáp án khác');
  assert.ok(HOOKS['2.1'].s.includes('100 thư là thư rác'));
  assert.match(PA2['2.1'].check.q, /^Cùng 90 thư rác bị bắt, vì sao 90\/585 lại khác 90\/100\?$/);
  assert.match(PA2['2.1'].check.options[0][1], /precision[\s\S]*recall[\s\S]*1\.6[\s\S]*1\.8/);
});

test('câu hỏi phụ của case không ghi sẵn đáp án đang phải tính', () => {
  const answers = { '1.7': ['98%'], '2.3': ['30%'], '2.5': ['0,28', '0,52'], '3.1': ['9.500'], '3.4': ['0,99'], '4.3': ['15,9'], '7.1': ['0,067'], '7.3': ['0,038'], '8.3': ['0,96'] };
  for (const [code, values] of Object.entries(answers)) {
    const c = CASES[code];
    assert.equal(c.k.length > 0 && Number.isFinite(runCase(c).out[c.k[0]][1]), true, code);
    for (const value of values) for (const question of [c.ask, c.c[0], c.t[0]]) assert.ok(!question.includes(value), `${code}: “${question}” lộ ${value}`);
  }
  assert.equal(typeof vi, 'function');
});

test('không hiện mã bậc nội bộ và không trỏ “bài trên” trong đề tự kiểm', () => {
  for (const file of ['curriculum/self-specs-1.js', 'curriculum/self-specs-2.js']) {
    assert.doesNotMatch(src(file), /Bối cảnh mới \(S3|ở bài trên|\(S3\)|ca chuẩn K3|mẫu 16 gói đó/, file);
  }
  assert.doesNotMatch(src('curriculum/self-solve.js'), /S3 độc lập\)|chuyển giao S3/);
  assert.match(src('adaptive/panel.js'), /Tự giải đúng 2 bài liên tiếp ở hai tình huống khác nhau, trong đó có 1 bài Áp dụng vào thực tế/);
  assert.doesNotMatch(src('curriculum/e-lab.js'), /Ghim [AB]<|> Khóa \(/);
});

test('1.2: câu hỏi về số ít nhất một CLB ghi đủ sĩ số, hai CLB và phần chung', () => {
  const { q, data } = PA2['1.2'].check ? { q: PA2['1.2'].check.q, data: PA2['1.2'].data } : PA2['1.2'];
  for (const part of ['60', '30', '25', '12']) assert.ok(`${q} ${data}`.includes(part), `thiếu ${part}`);
});

test('ký hiệu được giải nghĩa và không nhận nhầm ký hiệu nằm trong từ khác', async () => {
  const { symbolsIn, glossaryHtml } = await import('../js/modules/curriculum/glossary.js');
  const names = (text) => symbolsIn(text).map(([s]) => s);
  assert.deepEqual(names('μ = 60 ms, x̄ và H₀'), ['μ', 'x̄', 'H₀, H₁']);
  assert.deepEqual(names('SSE của đường'), ['SSE, SST, R²']);
  assert.deepEqual(names('SE(x̄) = 3'), ['E(X)', 'x̄', 'SE'].filter((s) => s !== 'E(X)'));
  assert.equal(glossaryHtml('không có ký hiệu'), '');
});

test('lưu kịch bản ở hai tab không ghi đè nhau; ô tỷ trọng ngoài thanh chính nằm trong mục mở rộng', async () => {
  const { mountLab } = await import('../js/modules/curriculum/e-lab.js');
  const { MICRO_LESSONS_BY_ID } = await import('../js/modules/curriculum/registry.js');
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const open = (name) => {
    const host = { innerHTML: '', querySelector: (q) => (q === '[data-name]' ? { value: name } : null), querySelectorAll: () => [] };
    mountLab(host, MICRO_LESSONS_BY_ID['ch01-sample-space'], { user: { id: 'u' }, storage });
    return host;
  };
  const button = { disabled: false, matches: () => false, hasAttribute: () => false, getAttributeNames: () => ['data-save'], getAttribute: () => '', dataset: {} };
  const first = open('tab 1');
  const second = open('tab 2');
  second.onclick({ target: { closest: () => button } });
  first.onclick({ target: { closest: () => button } });
  assert.deepEqual(JSON.parse(data.get('statlens_wl:u:ch01-sample-space')).saves.map((s) => s.name), ['tab 2', 'tab 1']);
  assert.match(first.innerHTML, /data-extra>[\s\S]*data-num="a"/);
});
