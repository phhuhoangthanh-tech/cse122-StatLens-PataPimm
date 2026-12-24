import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from '../js/modules/curriculum/quick-calc.js';
import { createTabs } from '../js/modules/curriculum/workspace.js';

test('máy tính nhanh: oracle tính tay và từ chối đầu vào lạ', () => {
  const near = (text, expected, eps = 1e-6) => assert.ok(Math.abs(evaluateExpression(text) - expected) < eps, `${text}`);
  near('C(8;3)', 56);
  near('A(8;3)', 336);
  near('0,7*0,1 + 0,3×0,25', 0.145);
  near('sqrt(12,5)', 3.5355339);
  near('phi(-1,5)', 0.0668072, 1e-6);
  near('-2^2', -4);
  near('2^3^2', 512);
  near('(1+2)/4', 0.75);
  ['', '1+', 'alert(1)', 'constructor(1)', '1/0', 'C(2;', '1 2', 'x'.repeat(300)].forEach((bad) => assert.throws(() => evaluateExpression(bad), undefined, bad));
});

test('thẻ: chỉ một panel hiện, phím mũi tên đổi thẻ, xem toàn bài không mất vị trí', () => {
  const node = () => ({ handlers: {}, attrs: {}, classList: { toggle() {} }, addEventListener(t, f) { this.handlers[t] = f; }, setAttribute(k, v) { this.attrs[k] = v; }, focus() {} });
  const buttons = [node(), node(), node()];
  const panels = [{}, {}, {}];
  const seen = [];
  const tabs = createTabs(buttons, panels, { initial: 9, onSelect: (i) => seen.push(i) });
  assert.deepEqual(panels.map((p) => p.hidden), [false, true, true]);
  buttons[0].handlers.keydown({ key: 'ArrowLeft', preventDefault() {} });
  assert.deepEqual(panels.map((p) => p.hidden), [true, true, false]);
  tabs.showAll(true);
  assert.deepEqual(panels.map((p) => p.hidden), [false, false, false]);
  tabs.showAll(false);
  assert.equal(tabs.index, 2);
  assert.deepEqual(seen, [0, 2]);
});
