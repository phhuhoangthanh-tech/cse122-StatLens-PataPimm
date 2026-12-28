// Chạy: node --test tests/ai-tutor-2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerTutor2Turn, gradePracticeItem } from '../js/modules/student/tutor2-engine.js';
import {
  loadTutor2Store, saveTutor2Store, createThread, toggleSaveQuestion, recordPracticeMistake
} from '../js/modules/student/tutor2-store.js';

const MOCK_DB = {
  chapters: [
    { id: 1, code: 'CH01', title: 'Xác suất cơ bản và các định lý', shortTitle: 'Xác suất cơ bản', formulas: ['P(A|B) = P(A \\cap B)/P(B)'] },
    { id: 2, code: 'CH02', title: 'Biến ngẫu nhiên và Bayes', shortTitle: 'Bayes & BNN', formulas: [] },
    { id: 3, code: 'CH03', title: 'Kỳ vọng và Phương sai', shortTitle: 'Kỳ vọng & Phương sai', formulas: [] },
    { id: 4, code: 'CH04', title: 'Các phân phối thông dụng', shortTitle: 'Phân phối thông dụng', formulas: [] },
    { id: 5, code: 'CH05', title: 'Phân phối mẫu và CLT', shortTitle: 'Phân phối mẫu', formulas: [] },
    { id: 6, code: 'CH06', title: 'Ước lượng tham số', shortTitle: 'Ước lượng', formulas: [] },
    { id: 7, code: 'CH07', title: 'Kiểm định giả thuyết', shortTitle: 'Kiểm định', formulas: [] },
    { id: 8, code: 'CH08', title: 'Tương quan và Hồi quy tuyến tính', shortTitle: 'Hồi quy', formulas: [] }
  ]
};

test('TEST 1: Giải thích Xác suất có điều kiện gồm định nghĩa, công thức, ví dụ & nguồn giáo trình', () => {
  const res = answerTutor2Turn({ question: 'Xác suất có điều kiện là gì?', db: MOCK_DB });
  assert.equal(res.moduleId, 'explain');
  assert.equal(res.outOfScope, false);
  assert.match(res.markdown, /P\(A \\mid B\)/);
  assert.match(res.markdown, /Ví dụ thực tế/);
  assert.ok(res.sources.length >= 1);
  assert.equal(res.sources[0].chapterId, 1);
});

test('TEST 2: Giải thích vì sao dùng Student t thay vì Z kèm điều kiện σ & df = n - 1', () => {
  const res = answerTutor2Turn({ question: 'Tại sao bài này lại sử dụng phân phối Student t thay vì Z?', db: MOCK_DB });
  assert.equal(res.moduleId, 'explain');
  assert.match(res.markdown, /Student \$t\$/);
  assert.match(res.markdown, /\\sigma/);
  assert.match(res.markdown, /n - 1/);
  assert.ok(res.visualSpec);
});

test('TEST 3: Giải bài tập xác suất Nhị thức đủ 9 bước với kết quả toán học chính xác & xử lý thiếu dữ kiện', () => {
  const res = answerTutor2Turn({ question: 'Cho X ~ B(10, 0.3), tính xác suất P(X = 3)', db: MOCK_DB });
  assert.equal(res.moduleId, 'solve');
  assert.match(res.markdown, /Bước 1/);
  assert.match(res.markdown, /Bước 9/);
  assert.match(res.markdown, /0\.2668/);
  assert.equal(res.visualSpec?.kind, 'binomial');

  // Thiếu dữ kiện phải hỏi lại thay vì bịa số
  const missing = answerTutor2Turn({ question: 'Giải bài tập phân phối chuẩn có mu = 100, x = 115', db: MOCK_DB });
  assert.equal(missing.moduleId, 'solve');
  assert.match(missing.markdown, /còn thiếu/);
});

test('TEST 4: Phát hiện lời giải sai (dùng Z khi chưa biết sigma), phân loại 6 nhóm lỗi & nối Error DNA', () => {
  const res = answerTutor2Turn({ question: 'Em sử dụng công thức Z để giải bài này khi chưa biết sigma', db: MOCK_DB });
  assert.equal(res.moduleId, 'error');
  assert.equal(res.errorReport?.category.code, 3);
  assert.equal(res.errorReport?.misconceptionId, 'use-z-unknown-sigma');
  assert.match(res.markdown, /Student \$t\$/);
  assert.match(res.markdown, /Bài luyện tương tự/);
});

test('TEST 5: Tạo đúng 5 bài tập phân phối nhị thức kèm đáp án, lời giải, gợi ý & chấm tự động', () => {
  const res = answerTutor2Turn({ question: 'Tạo 5 bài tập về phân phối nhị thức', db: MOCK_DB });
  assert.equal(res.moduleId, 'practice');
  assert.equal(res.practiceSet?.count, 5);
  assert.equal(res.practiceSet.items.length, 5);
  for (const item of res.practiceSet.items) {
    assert.ok(item.prompt && item.hint && item.solution);
    const okGrade = gradePracticeItem(item, item.expected);
    assert.equal(okGrade.ok, true);
  }
});

test('TEST 6: Ghi nhớ ngữ cảnh hội thoại nối tiếp (Phân phối chuẩn -> Vậy độ lệch chuẩn có ý nghĩa gì?)', () => {
  const turn1 = answerTutor2Turn({ question: 'Phân phối chuẩn là gì?', db: MOCK_DB });
  assert.equal(turn1.followUpTopic, 'normal');

  const turn2 = answerTutor2Turn({
    question: 'Vậy độ lệch chuẩn có ý nghĩa gì?',
    activeTopicId: turn1.followUpTopic,
    db: MOCK_DB
  });
  assert.equal(turn2.moduleId, 'explain');
  assert.match(turn2.markdown, /Phân phối Chuẩn/);
  assert.match(turn2.markdown, /hình chuông/);
});

test('TEST 7: Thông báo rõ ràng khi câu hỏi nằm ngoài giáo trình 8 chương (kể cả trong luồng đang có chủ đề) & không bịa trích dẫn', () => {
  const res = answerTutor2Turn({
    question: 'Thuật toán Blockchain và mạng neural deep learning hoạt động thế nào?',
    activeTopicId: 'normal',
    db: MOCK_DB
  });
  assert.equal(res.outOfScope, true);
  assert.equal(res.sources.length, 0);
  assert.match(res.markdown, /không nằm trong 8 chương/);
});

test('Module 7 & 8: Kế hoạch ôn thi 7 ngày theo tiến độ thật & tách kho lưu trữ theo từng tài khoản', () => {
  const plan = answerTutor2Turn({
    question: 'Em còn 7 ngày nữa thi môn Xác suất Thống kê, nên ôn tập như thế nào?',
    db: MOCK_DB,
    progress: { completedChapters: [1, 2], errorRecords: [{ chapterId: 6, type: 'Dùng Z thay vì t' }] }
  });
  assert.equal(plan.moduleId, 'advisor');
  assert.match(plan.markdown, /Ngày 1/);
  assert.match(plan.markdown, /Ngày 7/);
  assert.match(plan.markdown, /2\/8 chương/);

  const mem = new Map();
  const fakeStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const s1 = loadTutor2Store('sv-01', fakeStorage);
  createThread(s1, 'Hỏi về Bayes');
  toggleSaveQuestion(s1, 'Bayes là gì?', 'Bayes');
  assert.equal(recordPracticeMistake(s1, 'binomial', false), 1);
  assert.equal(recordPracticeMistake(s1, 'binomial', false), 2);
  saveTutor2Store('sv-01', s1, fakeStorage);

  const s2 = loadTutor2Store('sv-02', fakeStorage);
  assert.equal(s2.threads.length, 0);
  assert.equal(s2.savedQuestions.length, 0);
});
