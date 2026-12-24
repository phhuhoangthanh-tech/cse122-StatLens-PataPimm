/**
 * Trạng thái máy tính theo từng người học: bộ nhớ M, DEG/RAD và lịch sử dùng chung giữa các bài;
 * biểu thức đang gõ, Ans và bảng số liệu để riêng theo bài, nên sang bài khác không thấy kết quả cũ.
 * Lượt thi dùng `persist: false`: bắt đầu trống, không đọc và không ghi lịch sử học.
 */
import { evaluate, pack, unpack, formatNumber, formatFraction, fromNumber, ZERO } from './engine.js';

const KEY = 'statlens_calc_v1';
const HISTORY = 40;
const DRAFTS = 45;
const blank = () => ({ memory: null, angle: 'DEG', history: [], drafts: {} });
const isObject = (x) => x && typeof x === 'object' && !Array.isArray(x);

/** HOF: kho đọc/ghi theo từng hồ sơ trên bất kỳ Storage nào. */
export const createCalcStore = (storage, key = KEY) => {
  const all = () => {
    try { const raw = JSON.parse(storage.getItem(key)); return isObject(raw) ? raw : {}; } catch { return {}; }
  };
  return {
    load: (owner) => {
      const own = all()[owner];
      return isObject(own) ? { ...blank(), ...own, history: Array.isArray(own.history) ? own.history : [], drafts: isObject(own.drafts) ? own.drafts : {} } : blank();
    },
    save: (owner, state) => {
      try { storage.setItem(key, JSON.stringify({ ...all(), [owner]: state })); return true; } catch { return false; }
    }
  };
};

export function createCalcSession({ owner = 'guest', context = 'chung', storage = globalThis.localStorage, persist = true, clock = () => new Date(), onChange = () => {} } = {}) {
  const store = persist && storage ? createCalcStore(storage) : null;
  let local = blank();
  // Đọc lại trước mỗi thao tác: hai thẻ cùng mở không ghi đè lịch sử của nhau.
  const read = () => (store ? store.load(owner) : local);
  const update = (change) => {
    const before = read();
    const next = { ...before, ...change(before) };
    if (store) store.save(owner, next); else local = next;
    onChange(next);
    return next;
  };
  const draftOf = (state) => state.drafts[context] || {};
  const setDraft = (part) => update((s) => {
    const { [context]: old, ...others } = s.drafts;
    return { drafts: { ...Object.fromEntries(Object.entries(others).slice(1 - DRAFTS)), [context]: { ...old, ...part } } };
  });
  const memory = () => unpack(read().memory);

  return {
    context,
    get angle() { return read().angle; },
    get draft() { return draftOf(read()); },
    get ans() { return unpack(draftOf(read()).ans); },
    get memory() { return memory(); },
    get history() { return read().history; },
    setDraft,
    toggleAngle: () => update((s) => ({ angle: s.angle === 'DEG' ? 'RAD' : 'DEG' })).angle,
    peek: (expr) => evaluate(expr, { ans: unpack(draftOf(read()).ans), memory: memory(), angle: read().angle }),
    /** Tính, ghi Ans và lịch sử. Lỗi thì ném CalcError và không ghi gì. */
    run(expr) {
      const { angle, drafts, memory: m } = read();
      const ans = unpack(drafts[context]?.ans);
      const value = evaluate(expr, { ans, memory: unpack(m), angle });
      const used = [/Ans|ANS|ans/.test(expr) && `Ans = ${formatNumber(ans.v)}`, /\bM\b/.test(expr) && `M = ${formatNumber(unpack(m).v)}`].filter(Boolean).join('; ');
      setDraft({ expr, ans: pack(value) });
      update((s) => ({ history: [{ id: `${clock().getTime()}-${s.history.length}`, expr, value: pack(value), angle, context, ...(used ? { used } : {}), at: clock().toISOString() }, ...s.history].slice(0, HISTORY) }));
      return value;
    },
    /** Kết quả của STAT/DIST trở thành Ans, giữ đủ chữ số. */
    keep(v) { const value = fromNumber(v); setDraft({ ans: pack(value) }); return value; },
    addMemory(value, sign = 1) {
      const next = evaluate(`M ${sign < 0 ? '−' : '+'} Ans`, { memory: memory(), ans: value });
      update(() => ({ memory: pack(next) }));
      return next;
    },
    clearMemory: () => { update(() => ({ memory: null })); return ZERO; },
    removeHistory: (id) => update((s) => ({ history: s.history.filter((h) => h.id !== id) })),
    clearHistory: () => update(() => ({ history: [] }))
  };
}

export const describe = (value) => ({ decimal: formatNumber(value.v), fraction: formatFraction(value) });
