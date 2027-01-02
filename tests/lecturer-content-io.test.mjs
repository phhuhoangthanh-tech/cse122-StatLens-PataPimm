import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IDB_PREFIX, COURSE_PACKAGE_SCHEMA,
  isIdbUrl, extractIdbFileId, formatFileSize,
  parseCsvRows, parseQuizImportText, buildSampleQuizCsv, buildSampleQuizTxt,
  buildCoursePackageObject, parseCoursePackageJson
} from '../js/modules/lecturer-content-io.js';

test('IDB URL helpers nhận đúng định dạng idb:// an toàn và chặn URL không hợp lệ', () => {
  assert.equal(isIdbUrl(`${IDB_PREFIX}pdf-12345_abc.pdf`), true);
  assert.equal(extractIdbFileId('idb://pdf-123'), 'pdf-123');
  assert.equal(isIdbUrl('idb://../etc/passwd'), false);
  assert.equal(isIdbUrl('javascript:alert(1)'), false);
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(3 * 1024 * 1024), '3.00 MB');
});

test('parseCsvRows xử lý đúng UTF-8 BOM, dấu phẩy trong ngoặc kép và dấu ngoặc kép thoát', () => {
  const rows = parseCsvRows('\uFEFFchapter,question,note\r\n1,"Cho A, B độc lập","""OK"""\r\n');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1], ['1', 'Cho A, B độc lập', '"OK"']);
});

test('parseQuizImportText phân tích đúng CSV mẫu, TXT mẫu (Word), JSON và báo lỗi rõ từng dòng', () => {
  const csvRes = parseQuizImportText(buildSampleQuizCsv(), { fileName: 'de.csv' });
  assert.equal(csvRes.ok, true);
  assert.equal(csvRes.format, 'csv');
  assert.equal(csvRes.items.length, 2);
  assert.equal(csvRes.items[0].chapterId, 1);
  assert.equal(csvRes.items[0].correctIndex, 0);

  const txtRes = parseQuizImportText(buildSampleQuizTxt(), { fileName: 'de.txt' });
  assert.equal(txtRes.ok, true);
  assert.equal(txtRes.format, 'txt');
  assert.equal(txtRes.items.length, 2);
  assert.equal(txtRes.items[1].chapterId, 6);
  assert.equal(txtRes.items[1].correctIndex, 1);

  const jsonRes = parseQuizImportText(JSON.stringify([{
    chapterId: 2,
    question: 'Kỳ vọng của biến ngẫu nhiên rời rạc là gì?',
    options: ['Tổng x·P(X=x)', 'Tổng P(X=x)', 'Trung vị', 'Phương sai'],
    correctIndex: 0
  }]), { fileName: 'de.json' });
  assert.equal(jsonRes.ok, true);
  assert.equal(jsonRes.format, 'json');
  assert.equal(jsonRes.items.length, 1);

  const badRes = parseQuizImportText('chapterId,question,A,B,C,D,correct\n9,Câu lỗi chương,1,2,3,4,A\n2,Câu sai đáp án,1,2,3,4,Z');
  assert.equal(badRes.ok, false);
  assert.equal(badRes.items.length, 0);
  assert.equal(badRes.errors.length, 2);
  assert.ok(badRes.errors[0].includes('Dòng 2'));
  assert.ok(badRes.errors[1].includes('Dòng 3'));
});

test('buildCoursePackageObject & parseCoursePackageJson xuất và kiểm tra đúng chuẩn v1', () => {
  const pkg = buildCoursePackageObject({
    chapters: [{
      id: 1, code: 'CH01', title: 'Xác suất', shortTitle: 'XS',
      theory: 'Lý thuyết', example: 'Ví dụ',
      materials: [{ id: 'm1', title: 'Slide', type: 'pdf', url: 'idb://pdf-1', pages: 5, status: 'published' }]
    }],
    quizzes: [{ id: 'q1', chapterId: 1, question: 'Q?', options: ['A', 'B', 'C', 'D'], correctIndex: 0 }]
  }, 'GV001');
  assert.equal(pkg.schema, COURSE_PACKAGE_SCHEMA);
  assert.equal(pkg.summary.localPdfCount, 1);
  assert.equal(pkg.summary.quizCount, 1);

  const parsed = parseCoursePackageJson(JSON.stringify(pkg));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.pkg.chapters.length, 1);

  const wrongSchema = parseCoursePackageJson(JSON.stringify({ schema: 'wrong-v0', chapters: [], quizzes: [] }));
  assert.equal(wrongSchema.ok, false);
});
