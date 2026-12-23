// Tính lại độc lập mọi đẳng thức số viết trong nội dung 42 bài: "2,25 + 0,25 = 2,5", "8/5 = 1,6", "≈ 0,154".
import test from 'node:test';
import assert from 'node:assert/strict';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { CONSTRUCTED_TASKS } from '../js/modules/curriculum/constructed-tasks.js';
import { lessonExamples } from '../js/modules/curriculum/n-stage.js';
import DEEP from '../js/modules/curriculum/n-deep.js';

const strings = (value) => (typeof value === 'string' ? [value]
  : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []);
const MATH = /[0-9,.\s+\-−×·/()²³√%]+/y;

function evaluate(text) {
  // dấu chấm hàng nghìn: 9.900 là chín nghìn chín trăm
  const js = text.trim().replace(/\.$/, '').replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d),(\d)/g, '$1.$2').replace(/−/g, '-').replace(/[×·]/g, '*')
    .replace(/(\d(?:\.\d+)?)\s*%/g, '($1/100)').replace(/²/g, '**2').replace(/³/g, '**3')
    .replace(/√\s*\(/g, 'Math.sqrt(').replace(/√\s*(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/-\s*(\d+(?:\.\d+)?)\*\*/g, '-($1)**');
  if (!/\d/.test(js) || /[,√%]|\d\s+\d/.test(js) || /^[*/+)]/.test(js)) return null;
  try {
    const result = Function(`"use strict"; return (${js});`)();
    return Number.isFinite(result) ? result : null;
  } catch { return null; }
}

/** Trả về các cặp (vế trái, vế phải) thuần số ở hai bên dấu = hoặc ≈. */
function equalities(text) {
  return [...text.matchAll(/[=≈]/g)].flatMap(({ index, 0: sign }) => {
    let start = index;
    while (start > 0 && /[0-9,.\s+\-−×·/()²³√%]/.test(text[start - 1])) start -= 1;
    MATH.lastIndex = index + 1;
    const right = MATH.exec(text)?.[0] ?? '';
    const before = text[start - 1] ?? '';
    const after = text[index + 1 + right.length] ?? '';
    // Vế bị cắt giữa chừng bởi chữ, chỉ số, giai thừa... thì không phải biểu thức trọn vẹn.
    if ((start > 0 && !/\s/.test(text[start]) && !/[:;=≈⇒→[]/.test(before)) || (after && !/[\s;:.,=≈⇒→\])]/.test(after) && !/\s$/.test(right))) return [];
    const clean = (s) => s.trim().replace(/^[,.]\s*/, '').replace(/[,.]$/, '');
    const [l, r] = [clean(text.slice(start, index)), clean(right)];
    const lead = text.slice(0, start).trimEnd();
    // Chỉ xét vế trái có phép tính trọn vẹn: "cao 2 = 1", "df = n − 1 = 4", "ln 2/2", cặp (1,1) không phải phép tính.
    if (!/[\d)²³%]\s*[+\-−×·/]|√|[²³]/.test(l) || /^\(\d+,\d+\)$/.test(l) || /(\bln|\blog|\^)$/.test(lead) || (/^[+−×·/-]/.test(l) && /[\p{L}₀-₉)\]]$/u.test(lead))) return [];
    const [a, b] = [evaluate(l), evaluate(r)];
    return a === null || b === null ? [] : [{ sign, l, r, a, b }];
  });
}

// Sai số cho phép = nửa đơn vị của chữ số cuối đang viết (vế làm tròn nhiều hơn).
const places = (s) => (/^[^,]*?\d+(?:,(\d+))?\s*%?$/.exec(s)?.[1]?.length ?? 0) + (s.endsWith('%') ? 2 : 0);
const holds = ({ sign, l, r, a, b }) => {
  const simple = [l, r].filter((s) => /^[−-]?\s*\d+(,\d+)?\s*%?$/.test(s));
  const tolerance = simple.length ? 0.5 * 10 ** -Math.min(...simple.map(places)) : 1e-9;
  // cộng thêm sai số do số hạng đầu vào đã làm tròn (vd 1,6 / 0,14142)
  return Math.abs(a - b) <= (sign === '≈' ? tolerance * 2 : tolerance) + 2e-5 * Math.abs(a) + 1e-9;
};

test('bộ đối chiếu nhận ra đẳng thức đúng và sai', () => {
  assert.equal(equalities('b = 8/5 = 1,6').every(holds), true);
  assert.equal(equalities('tổng 0,1 + 0,2 = 0,4').every(holds), false);
});

test('mọi đẳng thức số trong 42 bài tính lại đúng', () => {
  const found = Object.entries(CONSTRUCTED_TASKS).flatMap(([id, task]) => {
    const lesson = getMicroLesson(id);
    return [...new Set(strings([lesson, lessonExamples(lesson), task, DEEP[lesson.code]]))]
      .flatMap((text) => equalities(text).map((eq) => ({ ...eq, code: lesson.code, text })));
  });
  assert.ok(found.length > 100, `chỉ tìm được ${found.length} đẳng thức`);
  console.log(`đối chiếu ${found.length} đẳng thức`);
  assert.deepEqual(found.filter((eq) => !holds(eq)).map((e) => `${e.code}: ${e.l} ${e.sign} ${e.r} → ${e.a} | ${e.text.slice(0, 160)}`), []);
});
