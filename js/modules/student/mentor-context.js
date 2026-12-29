/**
 * V11 đợt 06: phần Mentor đọc trạng thái đang mở (thí nghiệm, ví dụ, nhiệm vụ) và hội thoại nhiều lượt.
 * Hàm thuần: cùng câu hỏi và cùng ngữ cảnh thì cùng câu trả lời; không ghi điểm, không cấp đề.
 */
import { lessonExamples } from '../curriculum/n-stage.js';
import { DRILLS } from '../curriculum/drills.js';
import { CHAPTER_KEYS, KEYS } from '../calc/keys.js';

/** Câu trả lời chỉ còn đúng khi khóa này chưa đổi. */
export const contextKey = (c = {}) => JSON.stringify([
  c.userId, c.lessonId, c.step, c.task?.label, c.task?.prompt, c.reading?.title, c.reading?.step,
  c.experiment?.title, c.experiment?.mode, c.experiment?.view, c.experiment?.params, c.experiment?.picked, c.experiment?.open
]);

/** Câu hỏi riêng của một bài mà bẫy chung chưa trả lời. */
const EXTRA = {
  '1.2': [/van (thay|to|co|con) (phan )?(giao|chung)/, 'Khi xét hợp A ∪ B, phần chung A ∩ B cũng thuộc hợp vì phần tử ở đó thỏa “ít nhất một”, nên nó được tô và chỉ đếm một lần. Muốn bỏ phần chung thì biểu thức phải là “đúng một”.']
};

const PATTERN = {
  calc: /bam (may|phim|the nao|sao|tren may|nhu the nao)|phim nao|may tinh (bam|nhap|dung|the nao)|dung may tinh|casio/,
  unit: /don vi|sai dinh dang|nhap .*(phan tram|%)|dau phay|dau thap phan|viet phan tram/,
  missing: /thieu (du kien|so lieu|du lieu)|de (khong|chua) cho|khong cho (san )?(du|so)/,
  transfer: /tinh huong (moi|khac)|vi du (moi|khac)|du lieu moi|chuyen giao/,
  formula: /cong thuc nao|dung cong thuc (gi|nao)|cho (toi|em|minh)( xin)? cong thuc/,
  fix: /(hay|toi|em|minh) sai|sai (cho|o) (nao|dau)|sua loi|loi cua (toi|em|minh)/,
  why: /ket qua nay|con so nay|(vi sao|tai sao).*(ket qua|con so|so nay)/,
  figure: /(?<!mo )\bhinh\b|so do|do thi|bieu do|nhin vao|dang hien|dang mo|tren man/,
  selection: /chon .*(thay|sao|dung|vay)|dang chon|(toi|em|minh) chon|van (thay|to)/
};
/** Câu hỏi đã tự nêu trường hợp thì không cần hỏi lại. */
const NAMED = /hop\b|giao\b|phan bu|dieu kien|hoan lai|ghep cap|doc lap|welch|pooled|wald|wilson|mot phia|hai phia/;

const rows = (list = []) => list.map(([label, value]) => `${label}: ${value}`);
const keyNames = (chapter) => CHAPTER_KEYS[chapter].map((id) => `${KEYS[id].label} (${KEYS[id].name})`).join(', ');
const givenOf = (lesson, { experiment, task }) => experiment?.given || task?.prompt || lesson.anchor.s;

const calcReply = (lesson, independent) => ({
  mode: 'context-calc',
  nextQuestion: 'Nút “Tính nhanh” (Alt+K) mở máy tính. Tab Tính: nhập biểu thức rồi nhấn “=”. Tab STAT: nhập bảng số một hoặc hai biến. Tab DIST: chọn phân phối rồi nhập tham số.',
  feedback: `Phím hay dùng ở chương ${lesson.chapterId}: ${keyNames(lesson.chapterId)}. SHIFT chọn chức năng thứ hai của phím kế tiếp.`,
  detail: ['Dấu phẩy là dấu thập phân; viết đủ dấu ×; % nghĩa là chia cho 100.',
    independent ? 'Bạn đang làm bài nên mình chỉ dẫn cách bấm, không chọn phép tính hộ.' : 'Chọn phép tính nào là phần bạn tự quyết.']
});

const selfCheck = (lesson, context, text) => {
  const { experiment } = context;
  return {
    mode: 'self-check-guide',
    nextQuestion: `Bạn chưa chốt câu trả lời ở phần này của bài ${lesson.code}, nên mình chỉ hướng dẫn cách đọc. Nhìn vào đâu: dữ kiện ngay trên hình, rồi từng vùng hoặc nhãn trên hình ứng với dữ kiện đó.`,
    feedback: `Bạn đang chọn: ${experiment.picked?.length ? experiment.picked.join('; ') : 'chưa chọn hay nhập gì'}.`,
    detail: [
      `${PATTERN.selection.test(text) ? 'Biểu thức đề đang xét ghi trong dữ kiện' : 'Dữ kiện đề'}: ${experiment.given}`,
      'Cách đọc: gạch chân điều đề đang hỏi; chỉ vào vùng hình ứng với từng chữ trong câu hỏi; với mỗi phần bạn đang chọn, hỏi nó có làm câu hỏi đúng không rồi mới tính.'
    ]
  };
};

const readingReply = (lesson, context) => {
  const { experiment, reading } = context;
  if (experiment?.open) {
    const { say } = experiment;
    return {
      mode: 'context-figure',
      nextQuestion: `Đang mở “${experiment.title}”: ${experiment.given} ${say?.did || ''}`.trim(),
      feedback: [say?.why, say?.mean].filter(Boolean).join(' ') || `Nhìn vào đâu: ${lesson.anchor.guide[0]}.`,
      detail: rows(experiment.rows)
    };
  }
  if (!reading) return null;
  return {
    mode: 'context-figure',
    nextQuestion: `Đang đọc “${reading.title}”${reading.total ? `, bước ${reading.step + 1}/${reading.total}` : ''}: ${reading.text}`,
    feedback: `Nhìn vào vùng đang tô trên hình của cặp này. ${reading.look || ''}`.trim(),
    detail: []
  };
};

const INTENTS = [
  ['unit', (lesson) => ({
    mode: 'context-unit',
    nextQuestion: 'Đọc đơn vị ghi cạnh ô trước. Ô hỏi phần trăm nhận 0,25 hoặc 25% hoặc 1/4; gõ “25” không kèm % sẽ bị hỏi lại. Ô có đơn vị thì nhập số theo đúng đơn vị đó.',
    feedback: 'Nhập sai định dạng được báo ngay và không tính là làm sai.'
  })],
  ['missing', (lesson, context) => ({
    mode: 'context-missing',
    nextQuestion: `Mình không đoán số còn thiếu. Dữ kiện đang mở: ${givenOf(lesson, context)}`,
    feedback: 'Đại lượng nào bạn cần mà chưa thấy trong dữ kiện này?'
  })],
  ['transfer', (lesson, context, { hintCount }) => {
    const index = 1 + (hintCount % 2);
    return {
      mode: 'context-transfer',
      nextQuestion: `Tình huống mới của bài ${lesson.code}: ${lessonExamples(lesson)[index].title}.`,
      feedback: `Trước khi tính, nói rõ đề hỏi gì, nhóm hoặc điều kiện nào, mô hình nào. Lời giải từng bước nằm ở bước N, thẻ Mẫu ${index}.`
    };
  }],
  ['formula', (lesson, context, { hintCount, text }) => (hintCount === 0 && !NAMED.test(text) && !context.experiment?.picked?.length
    ? {
      mode: 'context-clarify',
      nextQuestion: `Bạn đang chọn nhóm nào (hoặc xét trường hợp nào) ở bài ${lesson.code}? Nêu điều đề đang hỏi, ví dụ “cả hai”, “ít nhất một” hay “trong nhóm…”, rồi mình chỉ công thức.`,
      feedback: `Nhìn vào đâu: ${lesson.anchor.guide[0]}.`
    }
    : {
      mode: 'context-formula',
      nextQuestion: `Công thức của bài ${lesson.code}. Chọn dòng khớp trường hợp của bạn và kiểm điều kiện trước khi thay số.`,
      feedback: `Điều kiện: ${lesson.navigate.assumptions.join(' ')}`,
      formulas: lesson.navigate.keyFormulas
    })],
  ['fix', (lesson, { error }) => ({
    mode: 'context-fix',
    nextQuestion: `${error ? `Lỗi đã ghi ở bài này: ${error.type}${error.dims?.length ? ` (${error.dims.join(', ')})` : ''}. ` : 'Chưa có lỗi nào được ghi cho bài này, nên mình nêu chỗ hay nhầm. '}${DRILLS[lesson.code].trap[1]}`,
    feedback: `Nhìn vào đâu: ${lesson.anchor.guide[0]}.`
  })]
];

/**
 * @param text câu hỏi đã bỏ dấu, chữ thường
 * @returns câu trả lời theo ngữ cảnh, hoặc null để Mentor theo bài trả lời như cũ
 */
export function contextReply(text, lesson, context = {}, { hintCount = 0, independent = false } = {}) {
  if (PATTERN.calc.test(text)) return calcReply(lesson, independent);
  if (independent) return null;
  if (context.experiment?.mode === 'check' && !context.experiment.open) return selfCheck(lesson, context, text);
  if (context.support === 'withdrawn') {
    return {
      mode: 'context-withdrawn',
      nextQuestion: 'Bạn vừa làm được, nên mình rút gợi ý: thử tự nói cách làm trước, rồi đối chiếu với bước N.',
      feedback: `Nhìn vào đâu: ${lesson.anchor.guide[0]}.`
    };
  }
  // “Vì sao ra kết quả này?” phải trả lời theo trạng thái đang xem, không theo số của đề gốc.
  if (PATTERN.why.test(text) && context.experiment?.open) return readingReply(lesson, context);
  const extra = EXTRA[lesson.code];
  if (extra?.[0].test(text)) {
    return { mode: 'context-selection', nextQuestion: extra[1], feedback: `Đang xét: ${givenOf(lesson, context)}`, detail: rows(context.experiment?.rows) };
  }
  const intent = INTENTS.find(([key]) => PATTERN[key].test(text));
  if (intent) return intent[1](lesson, context, { hintCount, text });
  if (PATTERN.selection.test(text) && context.experiment?.open) {
    return { mode: 'context-selection', nextQuestion: context.experiment.say?.why || context.experiment.say?.did, feedback: `Đang xét: ${context.experiment.given}`, detail: rows(context.experiment.rows) };
  }
  return PATTERN.figure.test(text) ? readingReply(lesson, context) : null;
}

/* ---------- Câu tự kiểm nhiều lượt ---------- */

export const newCheck = () => ({ wrong: 0, support: 'solo' });

/** Phương án xoay theo mã bài: cố định giữa các lần mở, đáp án đúng không luôn đứng đầu. */
export function checkQuestion(lesson) {
  const [text, ...choices] = DRILLS[lesson.code].check;
  const turn = [...lesson.code].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % choices.length;
  return { text, answer: 0, options: choices.map((_, i) => (i + turn) % choices.length).map((id) => ({ id, text: choices[id] })) };
}

/** Sai lần 1: gợi ý; từ lần 2: đổi sang ví dụ khác. Đúng sau gợi ý thì rút hỗ trợ. */
export function checkTurn(state, lesson, id) {
  if (id === 0) {
    const aided = state.wrong > 0;
    return {
      state: { ...state, support: aided ? 'withdrawn' : 'solo' },
      reply: {
        ok: true,
        text: aided
          ? 'Đúng, nhưng sau khi có gợi ý nên tính là có hỗ trợ. Mình rút gợi ý: làm tiếp một lượt ở bước S, không mở gợi ý.'
          : 'Đúng, bạn tự làm. Thử chuyển sang dữ liệu mới ở bước S.'
      }
    };
  }
  const wrong = state.wrong + 1;
  const next = { ...state, wrong };
  if (wrong === 1) {
    return { state: next, reply: { ok: false, text: `Chưa đúng. Nhìn vào đâu: ${lesson.anchor.guide[0]}. ${DRILLS[lesson.code].trap[1]}` } };
  }
  const example = lessonExamples(lesson)[1 + (wrong % 2)];
  return {
    state: next,
    reply: {
      ok: false,
      text: 'Chưa đúng. Đổi sang ví dụ khác: đọc ví dụ dưới đây, chỉ ra đề hỏi gì trên nhóm nào, rồi trả lời lại câu tự kiểm.',
      example: `${example.title}. ${example.steps.map(([step]) => step).join(' ')}`
    }
  };
}
