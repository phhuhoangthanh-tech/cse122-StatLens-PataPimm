/**
 * Ôn thẻ theo lịch (đợt 06C): lọc, chọn phiên tối đa 10 thẻ, tính giờ ôn và lưu lịch theo userId/cardId.
 * Quy tắc khoảng cách đơn giản, không tuyên bố tối ưu. Hàm lọc và tính lịch là hàm thuần.
 */
export const REVIEW_KEY = 'statlens_flashcard_review_v1';
export const SESSION_SIZE = 10;
const MINUTE = 60000;
const DAY = 24 * 60 * MINUTE;

export const RATINGS = [
  { id: 'again', label: 'Chưa nhớ', wait: 10 * MINUTE, after: '10 phút', known: false },
  { id: 'hard', label: 'Khó nhớ', wait: DAY, after: '1 ngày', known: false },
  { id: 'good', label: 'Đã nhớ', wait: 3 * DAY, after: '3 ngày', known: true },
  { id: 'easy', label: 'Rất dễ', wait: 7 * DAY, after: '7 ngày', known: true }
];

export const schedule = (now, level) => ({
  level,
  reviewedAt: new Date(now).toISOString(),
  dueAt: new Date(now + RATINGS.find((r) => r.id === level).wait).toISOString()
});

export const isDue = (entry, now) => Boolean(entry) && now >= Date.parse(entry.dueAt);

/**
 * Thẻ có liên quan lỗi đã lưu không. Chỉ tin bản ghi có mã bài: lỗi thi thử và bài tập cũ không có mã bài,
 * mã ngộ nhận kèm theo là mã gán mặc định theo chương nên không dùng để ghép.
 * Trả 'code' (khớp bài và mã ngộ nhận), 'lesson' (chỉ khớp bài) hoặc ''.
 */
export function errorMatch(records, [lessonId, codes], lessonOf) {
  const same = records.filter((r) => r.lessonId && lessonOf(r.lessonId) === lessonId);
  if (!same.length) return '';
  return same.some((r) => codes.includes(r.misconceptionId)) ? 'code' : 'lesson';
}

/** Giao của các điều kiện: chương, bài (để trống là mọi bài) và chế độ all | unknown | due | error. */
export function filterCards(cards, { chapterId, lessonId = '', mode = 'all' }, { meta, known, entries, records, lessonOf, now }) {
  const byMode = {
    all: () => true,
    unknown: (c) => !known.has(c.id),
    due: (c) => isDue(entries[c.id], now),
    error: (c) => errorMatch(records, meta[c.id], lessonOf) !== ''
  }[mode];
  return cards.filter((c) => c.chapterId === chapterId && (!lessonId || meta[c.id]?.[0] === lessonId) && byMode(c));
}

export const shuffled = (list, random = Math.random) => list
  .map((item) => [random(), item]).sort(([a], [b]) => a - b).map(([, item]) => item);

/** ID của phiên: quá hạn, rồi chưa học, rồi thẻ khác; xáo trong từng nhóm nếu được yêu cầu. */
export function pickSession(cards, { known, entries, now, shuffle = false, random = Math.random }) {
  const groups = [
    cards.filter((c) => isDue(entries[c.id], now)).sort((a, b) => Date.parse(entries[a.id].dueAt) - Date.parse(entries[b.id].dueAt)),
    cards.filter((c) => !entries[c.id] && !known.has(c.id)),
    cards.filter((c) => (entries[c.id] ? !isDue(entries[c.id], now) : known.has(c.id)))
  ];
  return [...new Set(groups.flatMap((g) => (shuffle ? shuffled(g, random) : g)).map((c) => c.id))].slice(0, SESSION_SIZE);
}

/* ---------- Lưu trữ ---------- */
const readAll = (storage) => {
  try { return JSON.parse(storage.getItem(REVIEW_KEY)) || {}; } catch { return {}; }
};

export const readSchedule = (userId, storage = localStorage) => readAll(storage)[userId] || {};

/** Đọc lại rồi mới ghi đúng một thẻ, để hai thẻ trình duyệt không đè nhau. `entry` rỗng là xóa. Trả false khi không ghi được. */
export function writeSchedule(userId, cardId, entry, storage = localStorage) {
  const all = readAll(storage);
  const mine = { ...all[userId] };
  if (entry) mine[cardId] = entry; else delete mine[cardId];
  try {
    storage.setItem(REVIEW_KEY, JSON.stringify({ ...all, [userId]: mine }));
    return true;
  } catch {
    return false;
  }
}
