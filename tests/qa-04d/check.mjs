/**
 * Trình kiểm ma trận 04D. Lỗi cấu trúc (thiếu, trùng, thừa, lệch chương, PASS không bằng chứng, mất ảnh, FAIL)
 * làm thoát mã 1; hàng chưa đạt đủ được liệt kê và chặn kết luận “SV1 đạt”.
 * node tests/qa-04d/check.mjs <ma_tran.csv> <thư mục bằng chứng>
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MICRO_LESSONS_BY_ID } from '../../js/modules/curriculum/registry.js';

export const parseCsv = (text) => text.replace(/^﻿/, '').trim().split('\n').map((line) => [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replaceAll('""', '"')));
const CODES = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08'];

export function checkMatrix([head, ...lines], evidence, exists = existsSync) {
  const rows = lines.map((line) => Object.fromEntries(head.map((h, i) => [h, line[i] ?? ''])));
  const ids = Object.keys(MICRO_LESSONS_BY_ID);
  const keys = rows.map((r) => `${r.lessonId}|${r.ma_ca}`);
  const errors = [
    ...ids.flatMap((id) => CODES.filter((c) => !keys.includes(`${id}|${c}`)).map((c) => `thiếu ${id} ${c}`)),
    ...keys.filter((k, i) => keys.indexOf(k) !== i).map((k) => `trùng ${k}`),
    ...rows.filter((r) => !ids.includes(r.lessonId) || !CODES.includes(r.ma_ca)).map((r) => `thừa ${r.lessonId} ${r.ma_ca}`),
    ...rows.filter((r) => ids.includes(r.lessonId) && Number(r.chapterId) !== MICRO_LESSONS_BY_ID[r.lessonId].chapterId).map((r) => `lệch chương ${r.lessonId}`),
    ...rows.filter((r) => r.ket_qua === 'PASS' && (!r.bang_chung || !r.thuc_te)).map((r) => `PASS không có bằng chứng ${r.lessonId} ${r.ma_ca}`),
    ...rows.filter((r) => r.ket_qua === 'FAIL').map((r) => `FAIL ${r.lessonId} ${r.ma_ca}: ${r.thuc_te}`),
    ...rows.flatMap((r) => r.bang_chung.split(';').filter((f) => f.endsWith('.png') && !exists(join(evidence, f))).map((f) => `mất ảnh ${r.lessonId} ${f}`)),
    ...rows.filter((r) => r.ma_ca === 'D02' && r.bang_chung.split(';').filter((f) => f.endsWith('.png')).length < 6).map((r) => `thiếu ảnh ${r.lessonId}`)
  ];
  const open = rows.filter((r) => r.ket_qua !== 'PASS').length;
  return { errors, open, passed: !errors.length && !open };
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] || '.')).href) {
  const [file, evidence] = process.argv.slice(2);
  const { errors, open, passed } = checkMatrix(parseCsv(readFileSync(file, 'utf8')), evidence);
  errors.slice(0, 20).forEach((e) => console.log(e));
  console.log(`lỗi cấu trúc: ${errors.length}; hàng chưa PASS: ${open}; SV1 đạt: ${passed ? 'CÓ' : 'CHƯA'}`);
  process.exit(errors.length ? 1 : 0);
}
