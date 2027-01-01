/**
 * Seed dữ liệu giả cho project MockAPI thử. Mặc định chỉ in kế hoạch (dry-run).
 *   node scripts/seed-mockapi.mjs
 *   node scripts/seed-mockapi.mjs --apply --out <file ngoài repo>
 *   node scripts/seed-mockapi.mjs --clean <file đó>      (xóa đúng các ID đã tạo)
 */
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createClient, FIELDS } from '../js/modules/mockapi/client.js';

export function buildPlan(db, runId = 'sl-demo') {
  const classOf = (id) => db.users.find((u) => u.id === id).className;
  const base = (kind, studentId, n) => ({ demoKey: `${runId}-${kind}-${n}`, runId, studentId, className: classOf(studentId) });
  const students = ['sv-01', 'sv-02', 'sv-04', 'sv-13', 'sv-14']; // lớp 23CT1 (gv-01) và 23CT3 (gv-02)
  const updatedAt = '2027-01-01T00:00:00.000Z';
  return {
    submissions: Array.from({ length: 6 }, (_, i) => ({
      ...base('sub', students[i % students.length], i + 1),
      title: `Bài tập biến cố số ${i + 1}`,
      answer: 'Lời giải mẫu: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
      submittedAt: `2026-12-2${i} 08:00`,
      ...(i < 2
        ? { status: 'graded', score: [8, 0][i], feedback: 'Nhận xét mẫu.', gradedBy: 'GV001', gradedAt: updatedAt }
        : { status: 'pending', score: null, feedback: '' }),
      updatedAt
    })),
    attendanceRecords: Array.from({ length: 6 }, (_, i) => ({
      ...base('att', students[i % students.length], i + 1),
      session: `Buổi ${i + 1} - Dữ liệu mẫu`,
      time: `2026-12-2${i} 07:30`,
      status: ['present', 'late', 'absent'][i % 3],
      signal: ['normal', 'review_gps_out_of_range', 'review_rejected'][i % 3],
      reviewNote: 'Bản ghi mẫu',
      updatedAt
    }))
  };
}

/** Kiểm mọi resource trước, có khóa trùng thì không ghi gì. Trả về các bản ghi đã tạo. */
export async function seed(client, plan) {
  const missing = [];
  for (const [resource, records] of Object.entries(plan)) {
    const keys = (await client.list(resource)).map((row) => row.demoKey);
    for (const record of records) {
      const copies = keys.filter((key) => key === record.demoKey).length;
      if (copies > 1) throw new Error(`Trùng khóa ${record.demoKey} trong ${resource}: dừng, không ghi.`);
      if (!copies) missing.push([resource, record]);
    }
  }
  const created = [];
  for (const [resource, record] of missing) {
    const row = await client.create(resource, record);
    created.push({ resource, id: String(row.id), demoKey: record.demoKey, runId: record.runId });
  }
  return created;
}

export async function clean(client, created) {
  let removed = 0;
  for (const { resource, id, demoKey } of created) {
    if (!FIELDS[resource]) continue;
    const row = (await client.list(resource)).find((item) => String(item.id) === id);
    if (row?.demoKey !== demoKey) continue; // không phải bản ghi mình tạo
    await client.remove(resource, id);
    removed += 1;
  }
  return removed;
}

async function main(argv) {
  const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  if (arg('--clean')) {
    console.log('Đã xóa', await clean(createClient(), JSON.parse(await readFile(arg('--clean'), 'utf8'))), 'bản ghi.');
    return;
  }
  const db = JSON.parse(await readFile(new URL('../db.json', import.meta.url), 'utf8'));
  const plan = buildPlan(db, arg('--run-id'));
  if (!argv.includes('--apply')) {
    console.log(JSON.stringify(plan, null, 2));
    console.log('DRY-RUN: chưa gửi gì. Thêm --apply --out <file> để ghi.');
    return;
  }
  const out = arg('--out');
  if (!out) throw new Error('Cần --out <file> để lưu ID đã tạo.');
  const previous = await readFile(out, 'utf8').then(JSON.parse, () => []);
  const created = await seed(createClient(), plan);
  await writeFile(out, JSON.stringify([...previous, ...created], null, 2));
  console.log(`Tạo mới ${created.length} bản ghi; ID lưu ở ${out}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
