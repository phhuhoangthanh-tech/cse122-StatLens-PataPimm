/** Chạy khung Hỏi AI thật với DOM tối thiểu, và dữ kiện ba bài mẫu do bộ đếm độc lập dựng. */
import './adaptive-kit.mjs';
import { mountAskAi, readThread, writeThread } from '../js/modules/curriculum/ask-ai.js';
import { getMicroLesson } from '../js/modules/curriculum/registry.js';
import { runCase, defaults, vi as show } from '../js/modules/curriculum/cases/index.js';

globalThis.window ??= {}; // renderKatexIn chỉ cần biết không có KaTeX
const element = () => {
  const handlers = {};
  return {
    innerHTML: '', textContent: '', value: '', hidden: false, disabled: false, style: {}, firstChild: null, scrollTop: 0, scrollHeight: 0,
    classList: { add() {}, remove() {} }, focus() {}, scrollIntoView() {}, setAttribute() {}, querySelectorAll: () => [],
    addEventListener: (type, fn) => { handlers[type] = fn; },
    fire: (type, event) => handlers[type]?.({ preventDefault() {}, ...event })
  };
};
/** Nút giả chỉ trả chính nó cho đúng bộ chọn đang hỏi. */
const button = (data) => ({ closest: (s) => (Object.keys(data).some((k) => s === `[data-${k}]`) ? { dataset: data } : null) });

let serial = 0;
export function openAsk(lessonId, step, context, options = {}) {
  const lesson = getMicroLesson(lessonId);
  const user = { id: `qa-${serial += 1}` };
  writeThread(user.id, lessonId, []);
  const found = new Map();
  const find = (s) => found.get(s) || found.set(s, element()).get(s);
  const body = { innerHTML: '', querySelector: find, querySelectorAll: () => [], closest: () => ({ querySelectorAll: () => [] }) };
  const state = { context };
  const panel = mountAskAi(body, { lesson, step, user, mentorContext: () => ({ lessonId, step, userId: user.id, ...state.context }), ...options });
  find('#qm-scope').value = 'lesson';
  const thread = () => readThread(user.id, lessonId);
  const last = () => thread().at(-1);
  const settle = () => new Promise((r) => { setTimeout(r, 0); });
  return {
    lesson, find, panel, thread, last,
    set: (next) => { state.context = next; panel.sync(); },
    ask: async (text) => { find('textarea').value = text; find('form').fire('submit'); await settle(); return last(); },
    chip: async (id) => { find('.ask-chips').fire('click', { target: button({ chip: id }) }); await settle(); return last(); },
    startCheck: () => find('[data-check-area]').fire('click', { target: { closest: () => ({ matches: (s) => s === '[data-check-start]' }) } }),
    answerCheck: (id) => {
      find('[data-check-area]').fire('click', { target: { closest: () => ({ matches: (s) => s === '[data-option]', dataset: { option: String(id) }, setAttribute() {} }) } });
      return find('[data-check-reply]').innerHTML;
    },
    act: async (name) => { find('[data-reply]').fire('click', { target: button({ act: name }) }); await settle(); return last(); }
  };
}

/** Đếm từng cá thể, không dùng công thức của mã đang kiểm. */
export const count = (groups, test) => groups.flatMap(([size, tags]) => Array.from({ length: size }, () => tags)).filter(test).length;
const vi = (n) => n.toLocaleString('vi-VN');

/** Ảnh chụp thí nghiệm bước E theo đúng khuôn của quiz-lab. */
function snapshot({ title, given, groups, names, right, unit, total, open = true, mode = 'explore', atBase = true }) {
  const values = names.map(([, tag]) => count(groups, (t) => t === tag));
  return {
    title, mode, open, given, params: given, atBase, past: [], label: given,
    parts: names.map(([name, , region], i) => [name, open ? values[i] : null, region]),
    right: open ? right : [], rows: open ? [['Cần tìm', vi(right.reduce((s, i) => s + values[i], 0))]] : [],
    outOf: `${vi(total)} ${unit}`, picked: []
  };
}

export const LESSONS = {
  '1.1': {
    id: 'ch01-sample-space',
    data: (opt) => snapshot({
      title: 'Đếm trước đã: 1.000 đơn hàng', unit: 'đơn', total: 1000,
      given: 'Tỷ trọng đơn trả trước (%): 70; Tỷ lệ hủy đơn trả trước (%): 10; Tỷ lệ hủy đơn trả khi nhận (%): 25',
      groups: [[70, 'pc'], [630, 'pk'], [75, 'cc'], [225, 'ck']],
      names: [['trả trước–hủy', 'pc', '0.0'], ['trả trước–giữ', 'pk', '0.1'], ['khi nhận–hủy', 'cc', '1.0'], ['khi nhận–giữ', 'ck', '1.1']], right: [0, 2], ...opt
    })
  },
  '1.2': {
    id: 'ch01-event-algebra',
    data: (opt) => snapshot({
      title: 'Thí nghiệm trên case mở đầu', unit: 'bạn', total: 60, given: 'Số bạn CLB AI |A|: 30; Số bạn CLB Web |B|: 25; Số bạn ở cả hai: 12',
      groups: [[12, 'ab'], [18, 'a'], [13, 'b'], [17, 'n']],
      names: [['A và B', 'ab', '0.1'], ['chỉ A', 'a', '0.2'], ['chỉ B', 'b', '1.1'], ['ngoài', 'n', '1.2']], right: [0, 1, 2], ...opt
    })
  },
  '1.6': {
    id: 'ch01-conditional',
    data: (opt) => snapshot({
      title: 'Đổi mẫu số trên 1.000 ảnh', unit: 'ảnh', total: 1000, given: 'Lỗi trong 200 ảnh thiếu sáng: 40; Lỗi trong 800 ảnh đủ sáng: 40',
      groups: [[40, 'te'], [160, 'to'], [40, 'de'], [760, 'do']],
      names: [['thiếu sáng, lỗi', 'te', 'r0c0'], ['thiếu sáng, đúng', 'to', 'r0c1'], ['đủ sáng, lỗi', 'de', 'r1c0'], ['đủ sáng, đúng', 'do', 'r1c1']], right: [0, 1], ...opt
    })
  }
};

/** Mười bài còn lại: ảnh chụp dựng từ đúng phép tính mà thí nghiệm bước E chạy; số kỳ vọng viết tay ở tệp test. */
export const fromCase = (id) => ({
  id,
  data: ({ params: change = {}, mode = 'explore', open = true, atBase = true } = {}) => {
    const c = getMicroLesson(id).anchor;
    const params = { ...defaults(c), ...change };
    const given = atBase ? c.s : `Đã đổi so với đề gốc. ${Object.entries(change).map(([k, v]) => `${c.in.find((i) => i.key === k).label}: ${v}`).join('; ')}.`;
    return {
      title: 'Thí nghiệm trên case mở đầu', mode, open, given, params, atBase, past: [], label: given, parts: [], right: [], outOf: '', picked: [],
      rows: open ? runCase(c, params).out.map(([k, v]) => [k, show(v)]) : []
    };
  }
});
