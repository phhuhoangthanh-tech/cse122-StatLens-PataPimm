// Higher-order function chạy thật trên DOM giả tối thiểu: hàm nhận callback và gọi đúng lúc.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mountNExamples } from '../js/modules/curriculum/n-stage.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import REPAIR from '../js/modules/curriculum/n-guides.js';

const fake = () => {
  const found = new Map();
  return {
    innerHTML: '', textContent: '', dataset: {}, style: {}, children: [], listeners: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    querySelector(sel) {
      if (sel === '[data-repair]') return this.children.find((c) => 'repair' in c.dataset) ?? null;
      if (!found.has(sel)) found.set(sel, fake());
      return found.get(sel);
    },
    querySelectorAll: () => [],
    setAttribute() {}, getAttribute: () => '', removeAttribute() {}, focus() {}, scrollIntoView() {},
    appendChild(child) { this.children.push(child); }
  };
};

test('mountNExamples: renderGuided báo sai → nút quay về đúng ví dụ, onStepChange lưu bước', () => {
  globalThis.document = { createElement: fake };
  const saved = new Map();
  const storage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) };
  const lesson = getMicroLesson('ch01-conditional');
  const [example, step] = REPAIR[lesson.code].r;
  let slot;
  const controllers = mountNExamples([fake(), fake(), fake(), fake()], lesson, {
    storage,
    renderGuided: (el, onResult) => { slot = el; onResult(true); assert.equal(el.children.length, 0); onResult(false); onResult(false); }
  });
  assert.equal(controllers.length, 4);
  assert.equal(slot.children.length, 1, 'sai nhiều lần vẫn chỉ một nút');
  saved.clear();
  slot.children[0].listeners.click();
  const id = example === 0 ? `${lesson.id}-vd1` : `${lesson.id}-vd${example + 1}`;
  assert.equal(saved.get(`statlens_ex_step:${id}`), String(step));
  delete globalThis.document;
});
