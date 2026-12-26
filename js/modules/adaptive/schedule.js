/** Lịch nhớ lại tính từ mốc tạm đạt. Đồng hồ là callback nên test và QA chạy bằng ngày giả. */
import { addLocalDays, toLocalDateKey } from '../../api.js';

export const RECALL_DAYS = [1, 3, 7, 14, 30];

export const createScheduler = (clock) => {
  const today = () => toLocalDateKey(clock());
  return {
    now: () => clock().toISOString(),
    today,
    recallFrom: (day = today()) => RECALL_DAYS.map((d) => addLocalDays(day, d)),
    /** Mốc kế tiếp chưa qua; null khi đã hết các mốc. */
    nextDue: (due = []) => due.find((d) => d >= today()) || null
  };
};
