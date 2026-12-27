/**
 * Hỏi AI: ngữ cảnh đúng phiên bản và các bước dạy nhỏ. Toàn hàm thuần, không đọc DOM hay bộ nhớ.
 */
import { contextKey } from './mentor-context.js';
import { DRILLS } from '../curriculum/drills.js';
import { KEYS } from '../calc/keys.js';

const vi = (n) => String(Number(n.toFixed(4))).replace('.', ',');
const toNumber = (text) => Number(String(text).replace(',', '.'));

const hash = (text) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);

/** Chưa chốt ở bước S hoặc ở câu tự kiểm thì chỉ được gợi mở. */
export const policyOf = (step, experiment) => (step === 'S' || (experiment?.mode === 'check' && !experiment.open) ? 'independent' : 'practice');

/** Chỉ những gì được phép gửi đi: không tên, không điểm, không đáp án chưa mở. */
export function buildTutorContext({ lesson = null, step = '', context = {}, revision = 0 } = {}) {
  const { experiment, reading, task, error } = context;
  const policy = policyOf(step, experiment);
  const open = policy === 'practice';
  return {
    lessonId: lesson?.id || 'ch00',
    step,
    objective: lesson?.objectiveText || '',
    mode: experiment?.mode || (task ? 'task' : 'read'),
    contextId: [lesson?.id || 'ch00', step, task?.label || experiment?.title || reading?.title || 'base'].join(':'),
    snapshotId: hash(contextKey({ ...context, userId: '' })),
    revision,
    given: experiment?.given || task?.prompt || reading?.title || lesson?.anchor?.s || '',
    expression: open && step === 'N' ? lesson?.navigate?.keyFormulas || [] : [],
    picked: experiment?.picked || [],
    view: reading ? { title: reading.title, step: reading.step ?? 0 } : experiment ? { title: experiment.title, view: experiment.view || '' } : null,
    submitted: open ? (experiment?.rows || []) : [],
    evidence: error ? { type: error.type, dims: error.dims || [] } : null,
    support: context.support || 'solo',
    language: 'vi',
    policy
  };
}

/** Đoạn ngắn kèm câu hỏi khi gọi dịch vụ ngoài. */
export const contextText = (c) => [
  `Bước ${c.step || '-'}, bản dữ kiện r${c.revision}.`,
  c.given && `Dữ kiện đang xem: ${c.given}`,
  c.picked.length && `Đang chọn: ${c.picked.join('; ')}`,
  c.submitted.length && `Kết quả đã mở: ${c.submitted.map(([k, v]) => `${k}=${v}`).join('; ')}`,
  `Quy chế: ${c.policy === 'independent' ? 'chỉ gợi mở' : 'được giải thích'}.`
].filter(Boolean).join(' ').slice(0, 400);

/**
 * Hỏi về một con số: tách số đang xem với số của lần trước. Trả null nếu không phải câu hỏi về số.
 * @param text câu hỏi đã bỏ dấu, chữ thường
 */
export function numberReply(text, experiment) {
  if (!experiment?.open || !/vi sao|tai sao|tu dau|luc truoc|truoc do|o dau ra/.test(text)) return null;
  const asked = (text.match(/\d+(?:[.,]\d+)?/g) || []).map(toNumber);
  if (!asked.length) return null;
  const { parts = [], right = [], rows = [], past = [] } = experiment;
  const picked = right.map((i) => parts[i]).filter(Boolean);
  const total = picked.reduce((s, [, v]) => s + v, 0);
  const sumLine = (list, sum) => `${vi(sum)} = ${list.map(([name, v]) => `${vi(v)} (${name})`).join(' + ')}`;
  const target = asked.at(-1);
  if (picked.length && target === total) {
    return `Đang xem (${experiment.label}): ${sumLine(picked, total)}. Mỗi người nằm đúng một ô nên cộng các ô không trùng.`;
  }
  const now = rows.find(([, v]) => toNumber(v) === target) || parts.find(([, v]) => v === target);
  if (now) return `Đang xem (${experiment.label}): ${vi(target)} là “${now[0]}”.${picked.length ? ` Còn ${sumLine(picked, total)}.` : ''}`;
  const before = [...past].reverse().find((p) => p.total === target || p.rows.some(([, v]) => toNumber(v) === target));
  if (before) {
    const name = before.total === target ? 'tổng các ô cần cộng' : before.rows.find(([, v]) => toNumber(v) === target)[0];
    return `${vi(target)} là số của lần trước (${before.label}), khi đó là “${name}”. Đang xem bây giờ (${experiment.label}): ${picked.length ? sumLine(picked, total) : experiment.given}.`;
  }
  return `Mình không thấy số ${vi(target)} trong dữ kiện đang mở (${experiment.label}) hay các lần đổi trong phiên này, nên không đoán. Bạn đọc nó ở ô nào?`;
}

/** Phân loại nhu cầu để trả lời ngắn và đúng chỗ. */
export function needOf(text) {
  const math = text.replace(/sqrt|log|ln|abs|sin|cos|tan/g, '√');
  if (/^[\d\s+\-−–×x*÷:/().,;%√^!cpeπ²]+$/i.test(math) && /\d/.test(math) && /[+\-−–×x*÷:/%√^!²]|\d[cp]\d|c\(/i.test(math)) return 'keys';
  if (/^(sao the|the nao|la sao|sao vay|khong hieu|chua hieu|hu+|\?+)[\s?!.]*$/.test(text)) return 'vague';
  if (/giai ho|cho (toi |em |minh )?dap an|loi giai|giai day du|giai chi tiet/.test(text)) return 'solution';
  if (/sai (o|cho) (dau|nao)|sai gi|sao (em |minh |toi )?(lai )?sai/.test(text)) return 'error';
  if (/doc (cai )?hinh|hinh (nay )?(noi gi|the nao)/.test(text)) return 'figure';
  if (/van dung|(so|tinh huong|de|vi du) moi/.test(text)) return 'apply';
  if (/ky hieu|nghia la gi|doc (la|the nao)|[∪∩|]/.test(text)) return 'symbol';
  if (/luyen|bai tuong tu|them bai|on lai/.test(text)) return 'practice';
  if (/giao.*hop|hop.*giao|it nhat mot|ca hai hay/.test(text)) return 'confused';
  return 'other';
}

/** Từng phím cho một phép tính người học đã tự chọn; không tính kết quả hộ. */
export function keySteps(expression) {
  const id = { '+': ['plus'], '-': ['minus'], '−': ['minus'], '–': ['minus'], '×': ['times'], x: ['times'], '*': ['times'], '÷': ['divide'], ':': ['divide'], '/': ['divide'], '(': ['open'], ')': ['close'], ',': ['comma'], '.': ['comma'], '%': ['percent'],
    ';': ['semicolon'], '^': ['power'], '!': ['factorial'], '²': ['square'], π: ['pi'], e: ['shift', 'pi'], 'e^': ['shift', 'ln'], c: ['ncr'], p: ['shift', 'ncr'], '√': ['sqrt'], ln: ['ln'], log: ['log'], sin: ['sin'], cos: ['cos'], tan: ['tan'] };
  const text = expression.replace(/\s/g, '').replace(/sqrt/gi, '√').replace(/\b([cp])\((\d+)[,;](\d+)\)/gi, '$2$1$3').replace(/√(\d+(?:[.,]\d+)?)/g, '√($1)');
  // phím hàm và √ tự mở ngoặc, nên “(” đi liền được nuốt vào cùng ký hiệu
  const tokens = text.match(/(?:sin|cos|tan|ln|log|√)\(?|e\^|./gi) || [];
  const keys = tokens.flatMap((t) => (/^\d$/.test(t) ? [`d${t}`] : id[t.toLowerCase().replace(/(.)\($/, '$1')] || [])).filter((k) => KEYS[k]);
  return [...keys, 'equals'].map((k) => ({ id: k, label: KEYS[k].label, name: KEYS[k].name }));
}

/** Lời giải đầy đủ theo đúng thứ tự đọc; nơi gọi phải kiểm quy chế trước. */
export function fullExplanation(lesson, experiment) {
  const c = lesson.anchor;
  const atBase = !experiment || experiment.atBase !== false;
  const computed = experiment?.open && experiment.rows?.length
    ? experiment.rows.map(([k, v]) => `${k} = ${v}`).join('; ')
    : atBase ? c.reveal : 'Chốt một dự đoán ở bước E để mở số của dữ kiện đang xem.';
  return [
    ['Dữ kiện', experiment?.given || c.s],
    ['Cách đọc hình', c.guide[0]],
    ['Nguyên lý', c.guide[1]],
    ['Điều kiện áp dụng', (lesson.navigate.assumptions || []).join(' ')],
    ['Tính và kiểm', computed],
    ['Ý nghĩa và giới hạn', `${c.guide[2]}. ${c.limit}`],
    ['Tự kiểm', DRILLS[lesson.code].check[0]]
  ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
}

/* ---------- Dạy bằng câu hỏi nhỏ (ba bài mẫu) ---------- */

const step = (ask, options, answer, hint) => ({ ask, options, answer, hint });
const YES_NO = ['Có', 'Không'];

export const PROBES = {
  '1.1': {
    why: 'Để tách “đếm lá” khỏi “cộng đúng lá thuộc biến cố”.',
    steps: [
      step('Đơn A trả trước rồi bị hủy. Đơn A có thuộc biến cố “đơn bị hủy” không?', YES_NO, 0, 'Biến cố chỉ hỏi đơn có bị hủy hay không, chưa hỏi cách trả.'),
      step('Đơn B trả khi nhận và được giữ. Đơn B có thuộc “đơn bị hủy” không?', YES_NO, 1, 'Đơn được giữ thì không bị hủy.'),
      step('70% đơn trả trước, 30% trả khi nhận. Hai nhánh đầu của cây có khả năng bằng nhau không?', YES_NO, 1, 'So 70 với 30 trên 100 đơn.')
    ],
    goal: step('Dữ kiện mới: 100 đơn, 60 trả trước có 6 đơn hủy, 40 trả khi nhận có 10 đơn hủy. Tỷ lệ đơn hủy chung là bao nhiêu?', ['50%', '16%', '35%'], 1, 'Đếm mọi đơn hủy ở cả hai nhánh rồi chia cho 100 đơn.')
  },
  '1.2': {
    why: 'Để tách “cả hai” (giao) khỏi “ít nhất một” (hợp) trước khi dùng công thức.',
    table: 'An: học Anh, không học Nhật. Bình: không Anh, có Nhật. Chi: học cả hai. Dũng: không học môn nào.',
    steps: [
      step('An chỉ học tiếng Anh. An có học ít nhất một ngoại ngữ không?', YES_NO, 0, '“Ít nhất một” nghĩa là một hoặc nhiều hơn.'),
      step('Bình chỉ học tiếng Nhật. Bình có học ít nhất một ngoại ngữ không?', YES_NO, 0, 'Một môn đã đủ “ít nhất một”.'),
      step('An có thuộc nhóm “không học cả hai cùng lúc” không?', YES_NO, 0, 'An chỉ có một môn, nên không có cả hai cùng lúc.'),
      step('An có thuộc nhóm “không học môn nào” không?', YES_NO, 1, 'An đang học tiếng Anh.')
    ],
    goal: step('Quay về phép hợp, số mới: 10 bạn, 5 học Anh, 4 học Nhật, 2 học cả hai. Bao nhiêu bạn học ít nhất một?', ['9 bạn', '2 bạn', '7 bạn'], 2, 'Hai bạn học cả hai đã nằm trong cả 5 và 4.')
  },
  '1.6': {
    why: 'Để xác định đang xét nhóm nào trước khi chia.',
    steps: [
      step('Đã biết ảnh thiếu sáng. Ảnh P thiếu sáng và bị lỗi: P có nằm trong nhóm đang xét không?', YES_NO, 0, 'Nhóm đang xét là mọi ảnh thiếu sáng.'),
      step('Ảnh Q đủ sáng và bị lỗi: Q có nằm trong mẫu số không?', YES_NO, 1, 'Đã biết “thiếu sáng” thì ảnh đủ sáng nằm ngoài.')
    ],
    goal: step('Số mới: 50 ảnh thiếu sáng có 10 lỗi, 150 ảnh đủ sáng có 6 lỗi. P(lỗi | thiếu sáng) là phép chia nào?', ['16/200', '10/50', '10/16'], 1, 'Mẫu số là nhóm đã biết.')
  }
};

/** Một lượt của hội thoại dạy: sai thì gợi ý và hỏi lại, đúng thì sang câu kế. */
export function probeTurn(code, index, choice) {
  const probe = PROBES[code];
  const list = [...probe.steps, probe.goal];
  const now = list[index];
  if (choice !== now.answer) return { index, ok: false, text: `Chưa đúng. ${now.hint}` };
  const done = index + 1 >= list.length;
  return { index: done ? null : index + 1, ok: true, text: done ? 'Đúng. Đây là lượt có gợi ý; hãy tự làm một đề mới ở bước S.' : 'Đúng.' };
}
export const probeStep = (code, index) => [...PROBES[code].steps, PROBES[code].goal][index];
