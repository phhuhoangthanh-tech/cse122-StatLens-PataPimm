/** V12.1 đợt 05: một trợ giảng Hỏi AI, đường dẫn cũ, lịch sử theo bài. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './adaptive-kit.mjs';
import { chipReply, readThread, writeThread } from '../js/modules/curriculum/ask-ai.js';
import { oldTutorTarget } from '../js/modules/student/tutor-redirect.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';

const lesson = getMicroLesson('ch01-event-algebra');

test('Đường dẫn cũ: hồ sơ trống về CH00, có bài thì về bài gần nhất, có ngữ cảnh thì đúng bài', () => {
  assert.equal(oldTutorTarget(), '#curriculum/intro');
  const last = {
    1: { lessonId: 'ch01-sample-space', step: 'L', updatedAt: '2026-12-01' },
    3: { lessonId: 'ch01-event-algebra', step: 'E', updatedAt: '2026-12-20' }
  };
  assert.equal(oldTutorTarget([], last), '#curriculum/3/lens/ch01-event-algebra/E');
  assert.equal(oldTutorTarget(['context', '1', 'ch01-conditional.K'], last), '#curriculum/1/lens/ch01-conditional/N');
  assert.equal(oldTutorTarget(['context', '1', 'khong-co'], {}), '#curriculum/intro');
  assert.ok(!oldTutorTarget(['z-hay-t']).includes('aitutor'));
});

test('Hội thoại tách theo bài, hỏng thì bỏ qua, xóa một bài không mất bài khác', () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  writeThread('u1', 'a', [{ role: 'user', text: 'hỏi a' }], store);
  writeThread('u1', 'b', [{ role: 'user', text: 'hỏi b' }], store);
  assert.deepEqual(readThread('u2', 'a', store), []);
  writeThread('u1', 'a', [], store);
  assert.deepEqual(readThread('u1', 'a', store), []);
  assert.equal(readThread('u1', 'b', store)[0].text, 'hỏi b');
  data.set('statlens_chat:u1', '{hỏng');
  assert.deepEqual(readThread('u1', 'b', store), []);
});

test('Đang tự làm thì gợi ý không lộ phương pháp; lỗi nêu là nghi vấn', () => {
  ['easier', 'wrong', 'retry'].forEach((id) => assert.match(chipReply(id, { lesson, step: 'S', locked: true }), /chưa gợi ý phương pháp/));
  assert.match(chipReply('wrong', { lesson, step: 'N', wrong: { errorType: 'Đếm trùng' } }), /Đếm trùng.*nghi vấn/);
  assert.match(chipReply('wrong', { lesson, step: 'N' }), /Chưa ghi nhận/);
});

test('Giao diện sinh viên chỉ còn một lối vào trợ giảng', () => {
  const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  ['js/main.js', 'student-dashboard.html', 'js/modules/student/curriculum.js', 'js/modules/curriculum/deep-renderer.js', 'js/modules/curriculum/workspace.js']
    .forEach((p) => assert.doesNotMatch(read(p), /floating-tutor|LENS Mentor|label: 'AI Tutor|href="#aitutor/, p));
});
