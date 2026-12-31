import test from 'node:test';
import assert from 'node:assert/strict';
import { MICRO_LESSONS_BY_ID } from '../js/modules/curriculum/registry.js';
import { BRIDGE } from '../js/modules/curriculum/pa2.js';

test('mỗi bài trong registry có đúng một câu nối cuối bài', () => {
  const codes = Object.values(MICRO_LESSONS_BY_ID).map((l) => l.code);
  assert.deepEqual(Object.keys(BRIDGE).sort(), [...codes].sort());
  codes.slice(0, -1).forEach((code) => assert.match(BRIDGE[code], /^Bạn đã .+ Tiếp theo: .+\.$/, code));
});
