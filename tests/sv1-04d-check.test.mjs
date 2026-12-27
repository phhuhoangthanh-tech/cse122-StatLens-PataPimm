/** Trình kiểm 04D phải chặn đúng lý do: thiếu bài, trùng bài, mất ảnh, có ca FAIL. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkMatrix, parseCsv } from './qa-04d/check.mjs';

const matrix = parseCsv(readFileSync(new URL('../docs/qa/sv1-04d/MA_TRAN.csv', import.meta.url), 'utf8'));
const [head, ...rows] = matrix;
const col = (name) => head.indexOf(name);
const run = (lines, exists = () => true) => checkMatrix([head, ...lines], 'x', exists).errors.join('\n');

test('ma trận hiện tại đủ 42 bài × D01–D08, không lỗi cấu trúc, chưa được kết luận đạt', () => {
  assert.equal(run(rows), '');
  assert.equal(checkMatrix(matrix, 'x', () => true).passed, false);
});
test('thiếu một bài thì chặn', () => assert.match(run(rows.filter((r) => r[col('lessonId')] !== 'ch01-counting')), /thiếu ch01-counting D01/));
test('trùng một bài thì chặn', () => assert.match(run([...rows, rows[0]]), /trùng ch01-sample-space\|D01/));
test('mất một ảnh thì chặn', () => { let once = true; assert.match(run(rows, () => { const ok = !once; once = false; return ok; }), /mất ảnh ch01-sample-space/); });
test('một ca FAIL thì chặn', () => assert.match(run(rows.map((r, i) => (i ? r : r.map((v, j) => (j === col('ket_qua') ? 'FAIL' : v))))), /FAIL ch01-sample-space D01/));
