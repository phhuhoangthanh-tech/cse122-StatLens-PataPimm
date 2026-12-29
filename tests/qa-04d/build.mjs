/**
 * Dựng ma trận SV1 04D từ nhật ký chạy thật; không tự điền PASS cho mã không có nhật ký.
 * node tests/qa-04d/build.mjs <thư mục bằng chứng> <sha> <runId>
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

const [evidence, sha, runId] = process.argv.slice(2);
const json = (p) => (existsSync(join(evidence, p)) ? JSON.parse(readFileSync(join(evidence, p))) : []);
const chains = json('chains.json');
const lessonLog = json('lessons.json');
/* Bài đã sửa và chụp lại ở r2 (hoặc post) thay ảnh của lượt đầu. */
const visuals = ['360x800', '1366x768'].map((size) => {
  const later = [['../r2', json(`../r2/visual-${size}.json`)], ['post', json(`post/visual-${size}.json`)]];
  const rows = new Map(json(`visual-${size}.json`).map((r) => [r.id, { ...r, root: '' }]));
  later.forEach(([root, list]) => list.forEach((r) => rows.set(r.id, { ...r, root })));
  return { size, rows };
});

const q = (v) => `"${String(v).replaceAll('"', '""')}"`;
const csv = (rows) => `﻿${rows.map((r) => r.map(q).join(',')).join('\n')}\n`;
const head = ['runId', 'sha', 'chapterId', 'lessonId', 'ma_ca', 'viewport', 'thao_tac', 'ky_vong', 'thuc_te', 'ket_qua', 'bang_chung', 'chu_so_huu', 'cach_kiem_lai', 'con_thieu'];
const rows = Object.entries(MICRO_LESSONS_BY_ID).flatMap(([id, lesson]) => {
  const add = (code, viewport, action, expected, actual, result, proof, recheck, missing = '') => [runId, sha, lesson.chapterId, id, code, viewport, action, expected, actual, result, proof, 'SV1', recheck, missing];
  const shots = visuals.map(({ size, rows: map }) => ({ size, row: map.get(id) }));
  const images = shots.flatMap(({ row }) => (row?.images || []).map((f) => (row.root ? `${row.root}/${f}` : f)));
  const visualProblems = shots.flatMap(({ size, row }) => (row ? row.problems.map((p) => `${size}: ${p}`) : [`${size}: không chạy`]));
  const mine = chains.filter((c) => c.id === id);
  const wrongs = mine.reduce((s, c) => s + c.wrong.length, 0);
  const chainProblems = mine.flatMap((c) => c.problems);
  const cases = lessonLog.filter((c) => c.id === id);
  return [
    add('D01', '1366x768', 'mở thẳng URL bước E và S', 'mở đúng bài', 'mở đúng ở hồ sơ mẫu', 'PARTIAL', `chains.json`, 'node tests/qa-04d/chains.mjs <dir>', 'vào từ lộ trình, hồ sơ trắng, “Tôi chưa biết”'),
    add('D02', '360x800;1366x768', 'chụp trước/sau/đặt lại; mọi ô điều khiển ở biên và giữa; đổi cách nhìn', 'hình đổi theo dữ liệu, đặt lại khớp, không NaN, không tràn', visualProblems.join('; ') || `đạt; ${shots.map((s) => s.row.cases).join('+')} ca`, visualProblems.length ? 'FAIL' : 'PARTIAL', images.join(';'), 'node tests/qa-04d/visual.mjs <dir> 360 800', 'E và N cùng một ví dụ; bước dự đoán; mô tả hỗ trợ'),
    add('D03', '-', 'phép thử riêng mục 4', 'kỳ vọng tính tay', cases.map((c) => `${c.kind}: ${c.note || JSON.stringify(c.params)}`).join(' | ') || 'không chạy', cases.length ? 'PARTIAL' : 'NOT_RUN', 'lessons.json; tests/sv1-04d-lessons.test.mjs', 'node --test tests/sv1-04d-lessons.test.mjs', 'đọc duyệt N1–N4 cho người yếu toán'),
    add('D04', '1366x768', 'S1–S3, mỗi mức sai 5 lần trên biểu mẫu rồi giải đề mới', '15 lượt sai, đề đổi, giữ lời giải cũ, giải được', chainProblems.join('; ') || `${wrongs} lượt sai, ${mine.filter((c) => c.solved).length}/3 đề mới giải được`, mine.length === 3 && wrongs === 15 && !chainProblems.length ? 'PASS' : 'FAIL', 'chains.json', 'node tests/qa-04d/chains.mjs <dir>'),
    add('D05', '-', 'chỉ có test tầng logic Error DNA', 'hai ngộ nhận, một lỗi nhập, một câu mơ hồ', 'chưa chạy trên giao diện', 'PARTIAL', 'tests/', 'node --test tests/', 'chuỗi sai→xác nhận→sửa→ôn trên UI'),
    add('D06', '-', 'chỉ có test tầng logic', 'tải lại, đổi tài khoản, mốc ôn 1/3/7/14/30', 'chưa chạy trên giao diện', 'PARTIAL', 'tests/', 'node --test tests/', 'đồng hồ thử trên UI, hai hồ sơ'),
    add('D07', '-', '-', 'ba chế độ, bàn phím, tooltip, không lộ lời giải', 'chưa chạy', 'NOT_RUN', '', '', 'toàn bộ'),
    add('D08', '-', '-', 'tình huống mới không trợ giúp, chấm hiểu và vận dụng', 'chưa chạy (chuỗi D04 dùng đáp án của lõi, chỉ là mô phỏng kỹ thuật)', 'NOT_RUN', '', '', 'người học thật')
  ];
});
const dir = 'docs/qa/sv1-04d';
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/MA_TRAN.csv`, csv([head, ...rows]));
writeFileSync(`${dir}/LUOT_SAI_630.csv`, csv([['runId', 'sha', 'lessonId', 'slot', 'lan', 'muc_ho_tro', 'cau_hoi', 'tra_loi_sai', 'giu_loi_giai', 'du_kien_de'],
  ...chains.flatMap((c) => c.wrong.map((w) => [runId, sha, c.id, c.slot, w.n, w.support, w.question, w.shownAnswer || '', w.keptSolution, w.prompt]))]));
console.log('hàng', rows.length, 'lượt sai', chains.reduce((s, c) => s + c.wrong.length, 0));
