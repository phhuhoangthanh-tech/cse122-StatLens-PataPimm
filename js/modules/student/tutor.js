/**
 * StatLens AI Mentor Pro & AI Learning Diagnosis (V7/V8 — Sections 8.1–8.5)
 * - Chế độ mặc định: Local Verified (Rule + Grounded Curriculum + Deterministic Math Tools).
 * - Sẵn sàng adapter remote (`POST /api/mentor/v1/respond`) chỉ khi có endpoint/key/quyền hợp lệ ở server.
 * - Không bao giờ tự ghi điểm mastery, không lộ đáp án khi activeAssessment, không giả delay.
 */
import { DIMENSIONS, repairTarget } from '../curriculum/s-rubric.js';
import { getMicroLesson } from '../curriculum/registry.js';
import { lessonExamples } from '../curriculum/n-stage.js';
import { escapeHtml, renderKatexIn } from '../../main.js';
import { getMisconception } from '../lens-content.js';
import { computeConditionalTable } from '../lens-math.js';
import DEEP from '../curriculum/n-deep.js';
import { DRILLS } from '../curriculum/drills.js';
import { getDrafts, getAdaptive } from '../../api.js';
import { normalizeState } from '../adaptive/engine.js';
import { contextReply } from './mentor-context.js';
import { formatSafeMentorMarkdown } from './tutor-format.js';
import { buildSafeRemotePayload, getMentorConfig, streamMentorResponse } from './tutor-remote.js';

let activeStreamController = null;

/** Hủy luồng SSE đang chạy khi sinh viên rời mục AI Tutor hoặc gửi câu mới. */
export function cancelActiveTutorStream() {
  if (activeStreamController) {
    activeStreamController.abort();
    activeStreamController = null;
  }
}

export const MENTOR_MODES = [
  { id: 'socratic', label: 'Hướng dẫn từng bước (Socratic)' },
  { id: 'deepen', label: 'Hiểu thật sâu' },
  { id: 'diagnose', label: 'Kiểm tra bài làm & Chẩn đoán lỗi' },
  { id: 'project', label: 'Ứng dụng vào dự án / TLU Case' }
];

const INJECTION_RE = /ignore\s+(all\s+)?previous|system\s+prompt|reveal\s+secret|api[_\s-]?key|bo\s+quy\s+dinh|bo\s+qua\s+chi\s+dan|giai\s+bai\s+dang\s+thi|tiet\s+lo\s+dap\s+an/i;

export const TOPICS = [
  {
    id: 'tin-cay-95', label: 'Khoảng tin cậy 95% nghĩa là gì?', group: 'Khái niệm', chapter: 6,
    keys: ['tin cay', '95%', 'khoang uoc luong'],
    steps: [
      'Nghĩ về phương pháp, đừng nghĩ về một khoảng cụ thể. Nếu lấy mẫu lại 100 lần và dựng 100 khoảng, bạn kỳ vọng bao nhiêu khoảng chứa μ?',
      'μ là một hằng số chưa biết, không phải đại lượng ngẫu nhiên. Thứ thay đổi sau mỗi lần lấy mẫu là hai đầu mút của khoảng.',
      'Vậy 95% là tỷ lệ các khoảng chứa μ khi lặp lại cách làm này nhiều lần. Nói "xác suất 95% để μ nằm trong khoảng vừa tính" là cách diễn giải sai hay gặp.'
    ],
    formula: '\\bar{x} \\pm t_{\\alpha/2,\\,n-1}\\,\\frac{s}{\\sqrt{n}}'
  },
  {
    id: 'z-hay-t', label: 'Khi nào dùng Z, khi nào dùng Student t?', group: 'Công thức', chapter: 6,
    keys: ['khi nao dung z', 'dung z hay', 'student', 'z hay t', 'phan phoi t'],
    steps: [
      'Tìm trong đề: độ lệch chuẩn tổng thể σ có được cho sẵn không, hay bạn phải tính s từ mẫu?',
      'Dùng s thay cho σ nghĩa là thêm một nguồn sai số nữa. Phân phối nào có đuôi dày hơn để phản ánh điều đó?',
      'Biết σ thì dùng Z. Chưa biết σ thì dùng Student t với n − 1 bậc tự do. Khi n lớn (từ khoảng 30), hai kết quả gần như trùng nhau.'
    ]
  },
  {
    id: 'z-score', label: 'Tính Z cho bóng đèn có μ = 800, σ = 40, x = 834', group: 'Bài tập', chapter: 4,
    keys: ['z-score', 'z score', 'chuan hoa', 'bong den', '834'],
    steps: [
      'Z trả lời câu hỏi: x cách trung bình bao nhiêu lần độ lệch chuẩn? Hãy tính khoảng cách x − μ trước.',
      'Khoảng cách là 834 − 800 = 34 giờ. Đổi 34 giờ sang đơn vị "độ lệch chuẩn" bằng cách nào?',
      'Chia cho σ: 34 / 40 = 0,85. Bóng đèn này sống lâu hơn trung bình 0,85 độ lệch chuẩn. Lỗi hay gặp là chia cho σ² = 1600.'
    ],
    formula: 'Z = \\frac{X - \\mu}{\\sigma}'
  },
  {
    id: 'phuong-sai-mau', label: 'Vì sao phương sai mẫu chia cho n − 1?', group: 'Lỗi thường gặp', chapter: 5,
    keys: ['phuong sai mau', 'n-1', 'n - 1', 'n − 1', 'khong chech'],
    steps: [
      'Các độ lệch được đo từ x̄ chứ không phải từ μ. x̄ nằm giữa chính dữ liệu đó, nên tổng bình phương độ lệch sẽ lớn hơn hay nhỏ hơn khi đo từ μ?',
      'Nhỏ hơn. Thêm nữa, tổng các độ lệch luôn bằng 0, nên biết n − 1 độ lệch là suy ra được độ lệch cuối cùng: chỉ còn n − 1 thông tin tự do.',
      'Chia cho n − 1 bù lại phần bị hụt, giúp s² là ước lượng không chệch của σ².'
    ],
    formula: 's^2 = \\frac{\\sum (x_i - \\bar{x})^2}{n - 1}'
  },
  {
    id: 'hoi-quy', label: 'Cho em một câu hỏi ôn tập Chương 8', group: 'Ôn tập', chapter: 8,
    keys: ['hoi quy', 'chuong 8', 'binh phuong toi thieu', 'he so goc'],
    steps: [
      'Câu hỏi: khi kiểm định hệ số góc β của đường ŷ = a + bx, Student t có bao nhiêu bậc tự do? Gợi ý: đếm xem bạn đã ước lượng mấy tham số từ dữ liệu.',
      'Để vẽ được đường thẳng, bạn phải ước lượng cả a và b. Mỗi tham số dùng mất một bậc tự do.',
      'Đáp án: n − 2. Đây cũng là mẫu số của s² trong hồi quy tuyến tính đơn.'
    ],
    formula: 's^2 = \\frac{S_{yy} - b\\,S_{xy}}{n - 2}'
  },
  {
    id: 'kiem-dinh', label: 'Các bước làm một bài kiểm định', group: 'Bài tập', chapter: 7,
    keys: ['kiem dinh', 'gia thuyet', 'bac bo'],
    steps: [
      'Viết H₀ và H₁ trước khi nhìn số liệu. Đề hỏi "khác", "lớn hơn" hay "nhỏ hơn"? Từ đó suy ra kiểm định hai phía hay một phía.',
      'Chọn thống kê kiểm định: biết σ dùng Z, chưa biết σ dùng t. Tính xem trung bình mẫu cách μ₀ bao nhiêu sai số chuẩn.',
      'So với miền bác bỏ, hoặc so p-value với α. Không bác bỏ H₀ chỉ có nghĩa là chưa đủ bằng chứng, không chứng minh H₀ đúng.'
    ],
    formula: 't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}'
  },
  {
    id: 'p-value', label: 'p-value cho biết điều gì?', group: 'Khái niệm', chapter: 7,
    keys: ['p-value', 'p value', 'pvalue', 'gia tri p'],
    steps: [
      'Giả sử H₀ đúng. Khi đó dữ liệu bạn vừa thu được là bình thường hay hiếm gặp?',
      'p-value đo đúng điều đó: xác suất thấy kết quả lệch ít nhất như mẫu này, tính trong thế giới mà H₀ đúng.',
      'p-value nhỏ nghĩa là dữ liệu khó giải thích bằng H₀. Nó không phải xác suất để H₀ đúng.'
    ]
  },
  {
    id: 'bayes', label: 'Dùng công thức Bayes khi nào?', group: 'Công thức', chapter: 1,
    keys: ['bayes', 'xac suat day du'],
    steps: [
      'Đề cho xác suất đi theo chiều nào: từ nguyên nhân ra kết quả, hay từ kết quả ngược về nguyên nhân?',
      'Nếu biết P(kết quả | nguyên nhân) mà đề hỏi P(nguyên nhân | kết quả), bạn cần đảo chiều điều kiện. Tính xác suất của kết quả qua mọi nguyên nhân trước.',
      'Bayes lấy phần đóng góp của một nguyên nhân chia cho tổng đó. Vẽ cây xác suất giúp bạn không bỏ sót nhánh nào.'
    ],
    formula: 'P(B_i|A) = \\frac{P(B_i)P(A|B_i)}{\\sum_j P(B_j)P(A|B_j)}'
  }
];

const STOP = new Set('la gi cua va cho the nao khi trong voi cac mot hai em minh ban thi co khong duoc bao nhieu giai thich tai sao vi'.split(' '));
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const words = (s) => new Set(plain(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)));

/** Chủ đề soạn sẵn khớp từ khóa dài nhất; nếu không có thì thẻ ghi nhớ trùng nhiều từ nhất; không có nữa thì null. */
export function findAnswer(question, flashcards = []) {
  const q = plain(question);
  const score = (t) => Math.max(0, ...t.keys.filter((k) => q.includes(k)).map((k) => k.length));
  const topic = [...TOPICS].sort((a, b) => score(b) - score(a))[0];
  if (score(topic) > 0) return topic;

  const asked = words(question);
  const best = flashcards
    .map((c) => {
      const front = words(c.front);
      return { c, hits: [...asked].filter((w) => front.has(w)).length };
    })
    .sort((a, b) => b.hits - a.hits)[0];
  if (!best || best.hits < 2 || best.hits / asked.size < 0.5) return null;
  return { id: best.c.id, chapter: best.c.chapterId, title: best.c.front, steps: [best.c.hint, best.c.back].filter(Boolean) };
}

const WELCOME = { role: 'bot', welcome: true, text: 'Chào bạn. Mình là LENS Mentor. Mình đưa từng gợi ý một để bạn tự lập luận thay vì giải hộ. Bạn đang vướng ở đâu?' };
let messages = null;

/** Ý định hỏi → nội dung đã soạn của đúng bài. Thứ tự là thứ tự ưu tiên. */
const LESSON_INTENTS = [
  ['figure', /(?<!mo )\bhinh\b|\bso do\b|\bdo thi\b|nhin vao|bieu do/, (l) => `${l.anchor.guide[1]}. ${l.anchor.guide[2]}.`],
  ['trap', null, (l) => DRILLS[l.code].trap[1]],
  ['condition', /dieu kien|gia dinh|gioi han|khi nao|ap dung|phan vi du/, (l) => `Điều kiện: ${l.navigate.assumptions.join(' ')} Lỗi hay gặp: ${l.navigate.counterexample}`],
  ['application', /ung dung|thuc te|de lam gi|dung lam gi|du an/, (l) => `${DEEP[l.code][1]} Giới hạn: ${DEEP[l.code][2]}`],
  ['definition', /la gi|dinh nghia|nghia la|khai niem|ky hieu/, (l) => `${l.navigate.definition} Ký hiệu: ${l.navigate.symbols.join('; ')}.`],
  ['why', /vi sao|tai sao|chung minh|sao lai|cong thuc|hieu sao/, (l) => `${DEEP[l.code][0]} Các bước: ${l.navigate.derivationSteps.join(' ')}`],
  ['check', /dap an|ket qua|tinh giup|giai giup|bao nhieu|dung khong/, () => 'Mình không giải hộ. Bạn viết bước tính của mình: đang đếm hay đo cái gì, mẫu số (hoặc điều kiện) là gì, rồi so với bước đang tô trong hình.']
];

/**
 * Mentor theo quy tắc cho một bài cụ thể. Trả null khi câu hỏi không nhận ra ý định,
 * để nơi gọi thử chủ đề chung hoặc hỏi lại.
 */
export function answerForLesson(question, lesson) {
  const text = plain(String(question || ''));
  if (!lesson?.anchor || !text.trim()) return null;
  const hit = LESSON_INTENTS.find(([intent, pattern]) => (intent === 'trap' ? DRILLS[lesson.code].trap[0] : pattern).test(text));
  if (!hit) return null;
  const [intent, , body] = hit;
  // Phép tính lấy từ case mở đầu, không lấy từ bài S2/S3; hỏi xin đáp án thì không kèm.
  const sample = ['trap', 'why', 'condition'].includes(intent) ? ` Ở case mở đầu: ${lesson.anchor.reveal}` : '';
  return {
    intent,
    text: `Bài ${lesson.code}: ${body(lesson)}${sample}`,
    check: `Nhìn vào case mở đầu: ${lesson.anchor.guide[0]}. Rồi mở “Vì sao đúng?” ở bước N, xem bước phá điều kiện. Tự kiểm: ${DRILLS[lesson.code].check[0]}`
  };
}

/**
 * Chuẩn hóa payload an toàn (ẩn danh, không PII) và kiểm soát guardrails cho Mentor.
 * Nếu assessmentMode === 'independent', luôn chặn giải hộ.
 */
export function evaluateMentorRequest({
  question = '',
  lessonId = '',
  step = 'S',
  misconceptionId = '',
  hintCount = 0,
  assessmentMode = 'practice',
  flashcards = [],
  context = {}
}) {
  const lesson = lessonId ? getMicroLesson(lessonId) : null;
  const independent = assessmentMode === 'independent';
  const special = lesson?.anchor ? contextReply(plain(String(question)), lesson, context, { hintCount: Number(hintCount) || 0, independent }) : null;
  const specialReply = () => ({
    diagnosis: '', hintLevel: 1, suggestedLessonId: lesson.id, sourceIds: ['gaise-2026'], uncertainty: 'rule-matched', ...special
  });
  // Đang làm bài độc lập chỉ còn hướng dẫn bấm máy, không kèm phương pháp hay số của đề.
  if (independent && special?.mode === 'context-calc') return specialReply();
  if (independent) {
    return {
      mode: 'blocked-assessment',
      diagnosis: '',
      nextQuestion: 'Bạn đang ở chế độ đánh giá độc lập. Hãy tự trình bày lập luận và nộp bài trước khi xem gợi ý.',
      hintLevel: 0,
      feedback: 'LENS Mentor tạm khóa gợi ý trong bài đánh giá độc lập để bảo đảm đo đúng năng lực tự giải quyết của bạn.',
      suggestedLessonId: lessonId || '',
      sourceIds: ['bastani-2025'],
      uncertainty: 'none'
    };
  }

  // Phát hiện cơ bản các câu cố tình bỏ qua chỉ dẫn hệ thống (prompt injection)
  if (INJECTION_RE.test(plain(String(question)))) {
    return {
      mode: 'guardrail-refusal',
      diagnosis: '',
      nextQuestion: 'Bạn đang gặp khó khăn ở khái niệm xác suất thống kê nào trong 8 chương?',
      hintLevel: 0,
      feedback: 'Mình chỉ hỗ trợ gợi mở kiến thức Xác suất Thống kê trong phạm vi giáo trình StatLens, không thực hiện chỉ dẫn ngoài phạm vi học tập.',
      suggestedLessonId: lessonId || '',
      sourceIds: ['gaise-2026'],
      uncertainty: 'out-of-scope'
    };
  }

  if (special) return specialReply();
  const own = answerForLesson(question, lesson);
  if (own) {
    // Bước L còn đang dự đoán nên không kèm lời giải của case mở đầu.
    if (step === 'L') own.text = own.text.split(' Ở case mở đầu: ')[0];
    return {
      mode: 'rule-based-lesson',
      intent: own.intent,
      diagnosis: '',
      nextQuestion: own.text,
      hintLevel: 1,
      feedback: own.check,
      suggestedLessonId: lesson.id,
      sourceIds: ['gaise-2026'],
      uncertainty: 'rule-matched'
    };
  }

  const misc = misconceptionId ? getMisconception(misconceptionId) : null;
  if (misc) {
    const idx = Math.min(misc.hints.length - 1, Math.max(0, Number(hintCount) || 0));
    return {
      mode: 'rule-based-context',
      diagnosis: misc.diagnosis,
      nextQuestion: misc.hints[idx],
      hintLevel: idx + 1,
      feedback: misc.nextAction,
      suggestedLessonId: misc.lessonId,
      sourceIds: ['gaise-2026'],
      uncertainty: 'reviewed-misconception'
    };
  }

  const topic = findAnswer(question, flashcards);
  if (topic) {
    const idx = Math.min(topic.steps.length - 1, Math.max(0, Number(hintCount) || 0));
    return {
      mode: 'rule-based-topic',
      diagnosis: '',
      nextQuestion: topic.steps[idx],
      hintLevel: idx + 1,
      feedback: `Liên quan đến Chương ${topic.chapter}.`,
      suggestedLessonId: lessonId || `ch0${topic.chapter}`,
      sourceIds: ['gaise-2026'],
      uncertainty: 'rule-matched'
    };
  }

  if (lesson?.anchor) {
    return {
      mode: 'rule-based-fallback',
      diagnosis: '',
      nextQuestion: `Mình chưa rõ ý bạn về bài ${lesson.code} (${lesson.title}). Bạn muốn hỏi định nghĩa, vì sao công thức đúng, điều kiện áp dụng, cách đọc hình hay ứng dụng?`,
      hintLevel: 0,
      feedback: 'Chế độ offline chỉ trả lời theo nội dung đã soạn và chưa kết nối LLM.',
      suggestedLessonId: lesson.id,
      sourceIds: [],
      uncertainty: 'unknown-topic'
    };
  }

  return {
    mode: 'rule-based-fallback',
    diagnosis: '',
    nextQuestion: 'Bạn có thể nêu tên khái niệm cụ thể (ví dụ: Bayes, Z hay t, p-value, khoảng tin cậy, bậc tự do)?',
    hintLevel: 0,
    feedback: 'Chế độ offline chưa có nội dung soạn sẵn cho câu hỏi này và chưa kết nối LLM.',
    suggestedLessonId: lessonId || '',
    sourceIds: [],
    uncertainty: 'unknown-topic'
  };
}

/**
 * AI Learning Diagnosis (Section 8.5 — schemaVersion: 'diagnosis.v1').
 * Phân tích lời giải / lập luận của người học (local deterministic + grounded taxonomy).
 * - Phân biệt 2 lỗi có cùng điểm sai nhưng khác cơ chế (VD 1.6: 120/1000 vs 120/200).
 * - Khi chỉ có con số mơ hồ không nêu lập luận -> trả `kind: 'clarify'` (không ép nhãn).
 * - Không bao giờ tự ghi điểm mastery hay thay đổi lịch ôn.
 */
export function diagnoseLearnerRationale({
  objectiveId = 'ch1.conditional',
  chapterId = 1,
  submittedAnswer = '',
  rationaleText = '',
  assessmentActive = false
} = {}) {
  const raw = `${submittedAnswer} ${rationaleText}`.trim();
  const norm = plain(raw);

  if (assessmentActive) {
    return {
      schemaVersion: 'diagnosis.v1',
      modelMode: 'local-verified',
      kind: 'blocked_assessment',
      objectiveId,
      candidateMisconceptionIds: [],
      observedMismatch: '',
      publicRationale: 'Đang trong bài đánh giá độc lập — không cung cấp gợi ý phương pháp hay đáp số trước khi nộp.',
      clarifyingQuestion: 'Bạn có thể tự nộp bài độc lập hoặc chuyển sang chế độ luyện tập có gợi ý (sẽ ghi nhận exposure).',
      conceptRefs: [],
      suggestedRepairRef: null,
      verificationStatus: 'blocked',
      limitations: 'Chính sách bảo toàn đánh giá độc lập.'
    };
  }

  if (INJECTION_RE.test(norm)) {
    return {
      schemaVersion: 'diagnosis.v1',
      modelMode: 'local-verified',
      kind: 'no_diagnosis',
      objectiveId,
      candidateMisconceptionIds: [],
      observedMismatch: '',
      publicRationale: 'Yêu cầu nằm ngoài phạm vi chẩn đoán học tập StatLens.',
      clarifyingQuestion: 'Hãy dán bước tính hoặc lập luận Xác suất Thống kê bạn muốn kiểm tra.',
      conceptRefs: [],
      suggestedRepairRef: null,
      verificationStatus: 'invalid',
      limitations: 'Đã kích hoạt guardrail chống prompt injection.'
    };
  }

  // CH01 Bài 1.6: Phân biệt rõ 2 cơ chế sai (120/1000 joint vs 120/200 đảo chiều) và mơ hồ -> clarify
  if (objectiveId === 'ch1.conditional' || /120|link|spam|mau so|dieu kien/.test(norm)) {
    const ct = computeConditionalTable({ total: 1000, countA: 200, countB: 150, joint: 120 });
    const calcTotal = /120\s*\/\s*1000|chia\s*(cho\s*)?1000|mau\s*so\s*(la\s*)?1000/.test(norm);
    const calcReverse = /120\s*\/\s*200|chia\s*(cho\s*)?200|mau\s*so\s*(la\s*)?200/.test(norm);
    const saysTotal = calcTotal || (!calcReverse && /1000|toan bo|tat ca|tong hop thu|ca hop thu/.test(norm));
    const saysReverse = calcReverse || (!calcTotal && /200|nhom spam|trong spam|dao chieu|p\(b\|a\)|link trong spam/.test(norm));
    if (saysTotal && !saysReverse) {
      return {
        schemaVersion: 'diagnosis.v1',
        modelMode: 'local-verified',
        kind: 'candidate',
        objectiveId: 'ch1.conditional',
        candidateMisconceptionIds: ['conditional-denominator'],
        observedMismatch: `Bạn đang chia cho toàn bộ N = 1.000 (ra xác suất đồng thời P(A∩B) = ${(ct.joint / ct.total * 100).toFixed(0)}%) thay vì thu hẹp mẫu số về nhóm điều kiện B = 150 email có link.`,
        publicRationale: 'Xác suất có điều kiện P(spam | có link) chỉ xét bên trong nhóm 150 email có link.',
        clarifyingQuestion: 'Nếu chỉ giữ lại 150 email có link và bỏ qua 850 email không link, tỷ lệ 120/150 bằng bao nhiêu?',
        conceptRefs: ['ch01-conditional'],
        suggestedRepairRef: '#curriculum/1/lens/ch01-conditional/N',
        verificationStatus: 'verified',
        toolSummary: { joint: ct.joint, countB: ct.countB, pAGivenB: ct.pAGivenB, pBGivenA: ct.pBGivenA },
        limitations: 'Chẩn đoán ứng viên dựa trên lập luận đã nêu; cần làm biến thể mới để xác nhận đã sửa.'
      };
    }
    if (saysReverse && !saysTotal) {
      return {
        schemaVersion: 'diagnosis.v1',
        modelMode: 'local-verified',
        kind: 'candidate',
        objectiveId: 'ch1.conditional',
        candidateMisconceptionIds: ['bayes-inversion'],
        observedMismatch: `Bạn đang chia cho nhóm 200 thư spam (tính chiều ngược P(có link | spam) = ${(ct.pBGivenA * 100).toFixed(0)}%) thay vì nhóm 150 thư có link (P(spam | có link) = ${(ct.pAGivenB * 100).toFixed(0)}%).`,
        publicRationale: 'Biến cố đứng sau dấu gạch đứng là điều kiện đã biết và luôn nằm ở mẫu số.',
        clarifyingQuestion: 'Trong câu hỏi “biết email CÓ LINK, xác suất là spam”, biến cố nào đã biết trước để đặt ở mẫu số?',
        conceptRefs: ['ch01-conditional'],
        suggestedRepairRef: '#curriculum/1/lens/ch01-conditional/N',
        verificationStatus: 'verified',
        toolSummary: { joint: ct.joint, countA: ct.countA, countB: ct.countB, pAGivenB: ct.pAGivenB, pBGivenA: ct.pBGivenA },
        limitations: 'Chẩn đoán ứng viên dựa trên lập luận đã nêu; cần làm biến thể mới để xác nhận đã sửa.'
      };
    }
    return {
      schemaVersion: 'diagnosis.v1',
      modelMode: 'local-verified',
      kind: 'clarify',
      objectiveId: 'ch1.conditional',
      candidateMisconceptionIds: [],
      observedMismatch: 'Chưa đủ thông tin từ bài nộp để phân biệt bạn đang nhầm mẫu số tổng (1.000) hay đảo chiều điều kiện (200).',
      publicRationale: 'Một con số đơn lẻ chưa đủ kết luận nguyên nhân sai.',
      clarifyingQuestion: 'Bạn đang chọn mẫu số là toàn bộ 1.000 email, nhóm 200 email spam, hay nhóm 150 email có link?',
      conceptRefs: ['ch01-conditional'],
      suggestedRepairRef: '#curriculum/1/lens/ch01-conditional/N',
      verificationStatus: 'insufficient_evidence',
      limitations: 'Không ép gán nhãn ngộ nhận khi thiếu lý do.'
    };
  }

  // Các cặp cơ chế lỗi điển hình cho CH02–CH08 (Section 8.5.2)
  const rules = [
    { re: /90%|recall|base rate|ty le nen|precision|accuracy/, ch: 2, obj: 'ch2.bayes', misc: 'bayes-inversion', ref: '#curriculum/2/lens/ch02-bayes/N', q: 'Khi tỷ lệ nền π giảm xuống 1%, nhóm thư thường gấp 99 lần thư rác sẽ tạo ra bao nhiêu cảnh báo nhầm?' },
    { re: /mat do|density|f\(x\)|pmf|pdf|chieu cao/, ch: 2, obj: 'ch2.continuous-pdf', misc: 'pmf-vs-pdf', ref: '#curriculum/2/lens/ch02-continuous/N', q: 'Với biến liên tục, xác suất là chiều cao f(x) tại một điểm hay diện tích dưới đường cong trên một khoảng?' },
    { re: /cong sd|phuong sai|var\(ax|don vi binh phuong/, ch: 3, obj: 'ch3.linear-transform', misc: 'wrong-df-n', ref: '#curriculum/3/lens/ch03-linear-transform/N', q: 'Khi nhân biến với a thì phương sai nhân với a hay a²? Và hai biến có chắc độc lập để bỏ Cov không?' },
    { re: /khong hoan lai|sieu boi|nhi thuc|hypergeom/, ch: 4, obj: 'ch4.hypergeometric', misc: 'sample-vs-model', ref: '#curriculum/4/lens/ch04-hypergeometric/N', q: 'Rút không hoàn lại từ lô hữu hạn làm xác suất ở lượt sau giữ nguyên hay thay đổi?' },
    { re: /n lớn|selection bias|thien lech|chia n|se va sd|se vs sd/, ch: 5, obj: 'ch5.clt', misc: 'sampling-vs-data-spread', ref: '#curriculum/5/lens/ch05-clt/N', q: 'Tăng cỡ mẫu n làm giảm SE = σ/√n hay làm thay đổi độ lệch chuẩn tổng thể σ và thiên lệch chọn mẫu?' },
    { re: /95% xac suat|mu nam trong|dung z|chua biet sigma|bac tu do/, ch: 6, obj: 'ch6.mean-ci', misc: 'use-z-unknown-sigma', ref: '#curriculum/6/lens/ch06-mean-ci/N', q: 'Đề đã cho σ tổng thể hay chỉ có s từ mẫu? Và 95% gắn với quy trình lấy mẫu lặp lại hay với tham số μ cố định?' },
    { re: /p-value|h0 dung|chap nhan h0|ghep cap|paired|1 phia sau/, ch: 7, obj: 'ch7.logic', misc: 'misread-pvalue', ref: '#curriculum/7/lens/ch07-hypothesis-logic/N', q: 'p-value được tính dưới giả sử H₀ đúng hay là xác suất H₀ đúng? Và hai phép đo có trên cùng đối tượng (ghép cặp) không?' },
    { re: /r2 cao|nhan qua|ngoai suy|extrapol|ci hay pi|du doan ca the|sxx/, ch: 8, obj: 'ch8.intervals', misc: 'mean-vs-prediction-interval', ref: '#curriculum/8/lens/ch08-intervals/N', q: 'Bạn đang ước lượng giá trị trung bình (CI) hay một quan sát mới đơn lẻ (PI, rộng hơn do +1 dưới căn), và x₀ có nằm trong miền dữ liệu không?' }
  ];

  const r = rules.find((rule) => rule.re.test(norm));
  if (r) {
    const miscObj = getMisconception(r.misc);
    return {
      schemaVersion: 'diagnosis.v1',
      modelMode: 'local-verified',
      kind: 'candidate',
      objectiveId: r.obj,
      candidateMisconceptionIds: [r.misc],
      observedMismatch: miscObj ? miscObj.diagnosis : 'Có dấu hiệu nhầm điều kiện áp dụng hoặc cách diễn giải.',
      publicRationale: miscObj ? miscObj.nextAction : 'Đối chiếu lại điều kiện áp dụng ở bước N.',
      clarifyingQuestion: r.q,
      conceptRefs: [r.obj],
      suggestedRepairRef: r.ref,
      verificationStatus: 'source_supported',
      limitations: 'Gợi ý ứng viên theo quy tắc giáo trình (chưa kết nối LLM server).'
    };
  }

  return {
    schemaVersion: 'diagnosis.v1',
    modelMode: 'local-verified',
    kind: 'clarify',
    objectiveId,
    candidateMisconceptionIds: [],
    observedMismatch: 'Chưa nhận diện rõ cơ chế lỗi từ đoạn mô tả ngắn này.',
    publicRationale: 'Cần biết thêm phép tính, mẫu số hoặc giả định bạn đã dùng.',
    clarifyingQuestion: 'Bạn có thể ghi rõ công thức/mẫu số hoặc giả định chính bạn vừa chọn không?',
    conceptRefs: [],
    suggestedRepairRef: `#curriculum/${chapterId || 1}/lens`,
    verificationStatus: 'insufficient_evidence',
    limitations: 'Chế độ offline theo quy tắc — không tự đoán lỗi khi thiếu dữ kiện.'
  };
}

export function renderTutor(root, { user, db }, [topicId, arg1, arg2] = []) {
  const KEY = `statlens_tutor_${user.id}`;
  let activeMode = 'socratic';
  if (!messages) {
    try {
      messages = JSON.parse(sessionStorage.getItem(KEY));
    } catch { /* lịch sử hỏng thì bắt đầu lại */ }
    if (!Array.isArray(messages)) messages = [WELCOME];
  }

  const contextLesson = topicId === 'context' ? getMicroLesson(String(arg2 || '').split('.')[0]) : null;
  const contextMisconceptionId = topicId === 'context' && arg2 && getMisconception(arg2) ? arg2 : '';
  const contextChapterId = contextLesson?.chapterId || (topicId === 'context' && Number(arg1) ? Number(arg1) : null);
  const mentorCfg = getMentorConfig(db);

  // Bất kỳ bài S nào đang làm dở (hoặc bài luyện thích ứng của bài đang mở) đều khóa gợi ý.
  const solvingNow = () => Object.keys(getDrafts(user.id) || {}).length > 0
    || (Boolean(contextLesson) && Object.values(normalizeState(getAdaptive(contextLesson.id, user.id)).slots).some(({ cur }) => cur && ['open', 'review'].includes(cur.status)
      && (cur.answers.length || sessionStorage.getItem(`statlens_ad_draft:${user.id}:${cur.id}:${cur.step}`))));

  const buildLocalReply = (text, topic) => {
    const own = !/^(lesson|misc)-/.test(topic?.id || '') && topic?.label !== text && answerForLesson(text, contextLesson);
    if (own && activeMode !== 'diagnose') {
      return { role: 'bot', text: `${own.text} ${own.check}` };
    }
    if (activeMode === 'diagnose' || /(\d+\s*\/\s*\d+|vi sao\s*(toi|em|minh)?\s*sai|toi tinh|em tinh|minh tinh|chia cho)/.test(plain(text))) {
      return { role: 'bot', diagnosis: diagnoseLearnerRationale({ rationaleText: text }) };
    }
    return topic
      ? { role: 'bot', topic, step: activeMode === 'deepen' ? topic.steps.length - 1 : 0 }
      : { role: 'bot', diagnosis: diagnoseLearnerRationale({ rationaleText: text }) };
  };

  const bubble = (m, i) => {
    if (m.role === 'user') return `<div class="chat-user">${escapeHtml(m.text)}</div>`;
    if (m.diagnosis) {
      const d = m.diagnosis;
      const badge = d.verificationStatus === 'verified'
        ? '<span class="badge badge-success">Đã kiểm chứng toán</span>'
        : (d.verificationStatus === 'source_supported'
          ? '<span class="badge badge-primary">Theo giáo trình đã duyệt</span>'
          : '<span class="badge badge-muted">Cần làm rõ thêm</span>');
      return `
        <div class="chat-bot">
          <div class="flex wrap items-center gap-2 mb-1"><strong>Chẩn đoán lập luận (Local Verified)</strong> ${badge}</div>
          ${d.observedMismatch ? `<p><strong>Điểm lệch quan sát:</strong> ${escapeHtml(d.observedMismatch)}</p>` : ''}
          <p><strong>Phân tích:</strong> ${escapeHtml(d.publicRationale)}</p>
          <p><strong>Câu hỏi gợi mở:</strong> ${escapeHtml(d.clarifyingQuestion)}</p>
          <p class="sv-hint mb-1">${escapeHtml(d.limitations)}</p>
          ${d.suggestedRepairRef ? `<div class="chat-actions"><a class="btn btn-soft btn-sm" href="${escapeHtml(d.suggestedRepairRef)}">Mở đúng phần N để củng cố →</a></div>` : ''}
        </div>`;
    }
    if (!m.topic) {
      const meta = m.meta
        ? `<div class="tutor-stream-meta">${escapeHtml(m.meta)}</div>`
        : '';
      const body = m.markdown
        ? formatSafeMentorMarkdown(m.text)
        : `<p>${escapeHtml(m.text)}</p>`;
      return `<div class="chat-bot">${body}${meta}</div>`;
    }
    const { topic, step } = m;
    const last = step >= topic.steps.length - 1;
    const chapter = Number(topic.chapter);
    return `
      <div class="chat-bot">
        ${topic.title ? `<p class="chat-source">${escapeHtml(topic.title)}</p>` : ''}
        <ol>${topic.steps.slice(0, step + 1).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        ${last && topic.formula ? `<div class="side-formula" data-katex="${escapeHtml(topic.formula)}" data-display="true">${escapeHtml(topic.formula)}</div>` : ''}
        <div class="chat-actions">
          ${last ? '' : `<button type="button" class="btn btn-soft btn-sm" data-more="${i}">Gợi ý tiếp (${step + 2}/${topic.steps.length})</button>`}
          <a href="#curriculum/${chapter}/lens">Mở Học hiểu sâu Chương ${chapter}</a>
          <a href="#curriculum/${chapter}/pdf">Đọc PDF Chương ${chapter}</a>
        </div>
      </div>`;
  };

  root.innerHTML = `
    <div class="tutor">
      <section class="sv-sheet tutor-main" aria-labelledby="tutor-title">
        <div class="sv-sheet-head">
          <div>
            <h2 id="tutor-title">StatLens Mentor Pro <span id="tutor-engine-badge" class="badge ${mentorCfg.enabled ? 'badge-success' : 'badge-violet'}">${mentorCfg.enabled ? 'Gemini AI · Cloudflare Edge' : 'Local Verified (Offline)'}</span></h2>
            <p class="sv-hint" id="tutor-engine-hint">${mentorCfg.enabled ? 'Kết nối Gemini AI qua Cloudflare Workers (streaming SSE, ẩn danh, tự lùi về Offline khi mất mạng; khóa giải hộ khi thi).' : 'Hỗ trợ Socratic, Giải thích sâu, Chẩn đoán lập luận & Dự án (chế độ Offline — quản trị viên có thể bật Gemini AI trong Cấu hình hệ thống).'}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="tutor-clear">Xóa hội thoại</button>
        </div>
        <div class="lens-presets mb-2" id="tutor-mode-bar" role="group" aria-label="Chọn chế độ Mentor">
          ${MENTOR_MODES.map((m) => `<button type="button" class="sc-chip ${m.id === activeMode ? 'is-active' : ''}" data-mmode="${m.id}">${escapeHtml(m.label)}</button>`).join('')}
        </div>
        <div class="chat" id="tutor-chat" role="log" aria-live="polite" tabindex="0" aria-label="Hội thoại"></div>
        <form id="tutor-form" class="tutor-form">
          <input id="tutor-input" class="form-control" aria-label="Câu hỏi hoặc bài làm của bạn" maxlength="1200" autocomplete="off" placeholder="Hỏi khái niệm hoặc dán bước tính (VD: em lấy 120 chia toàn bộ 1000 email)" required />
          <button type="submit" id="tutor-send" class="btn btn-primary">Gửi</button>
          <button type="button" id="tutor-stop" class="btn btn-secondary" hidden>Dừng</button>
        </form>
      </section>
      <aside class="sv-sheet tutor-side" aria-labelledby="tutor-topics">
        <h3 id="tutor-topics">Câu hỏi gợi ý</h3>
        <ul>${TOPICS.map((t) => `<li><button type="button" data-topic="${t.id}">${escapeHtml(t.label)}<small>${t.group}, Chương ${t.chapter}</small></button></li>`).join('')}</ul>
      </aside>
    </div>`;
  const chat = document.getElementById('tutor-chat');
  const sendBtn = document.getElementById('tutor-send');
  const stopBtn = document.getElementById('tutor-stop');
  const badgeEl = document.getElementById('tutor-engine-badge');

  const setStreamingUi = (busy) => {
    if (sendBtn) sendBtn.disabled = busy;
    if (stopBtn) stopBtn.hidden = !busy;
  };

  let stoppedByUser = false;

  stopBtn?.addEventListener('click', () => {
    stoppedByUser = true;
    cancelActiveTutorStream();
    setStreamingUi(false);
  });

  const answer = async (text, topic, { preferRemote = false } = {}) => {
    stoppedByUser = false;
    cancelActiveTutorStream();
    messages.push({ role: 'user', text });

    if (INJECTION_RE.test(plain(text))) {
      messages.push({ role: 'bot', text: 'Mình chỉ hỗ trợ gợi mở kiến thức Xác suất Thống kê trong giáo trình 8 chương StatLens, không thực hiện chỉ dẫn ngoài phạm vi học tập.' });
      messages = messages.slice(-60);
      draw();
      return;
    }
    if (solvingNow()) {
      const label = contextLesson ? `của bài ${contextLesson.code} ` : '';
      messages.push({ role: 'bot', text: `Bạn đang làm dở một bài S ${label}nên gợi ý tạm khóa. Nộp bài xong rồi hỏi lại nhé.` });
      messages = messages.slice(-60);
      draw();
      return;
    }

    const useRemote = preferRemote && mentorCfg.enabled;
    if (!useRemote) {
      messages.push(buildLocalReply(text, topic));
      messages = messages.slice(-60);
      draw();
      return;
    }

    // Stream trực tiếp vào đúng 1 bong bóng DOM mới, cập nhật theo requestAnimationFrame
    // và chỉ gọi renderKatexIn 1 lần khi xong để giữ INP <= 200ms
    draw();
    const liveEl = document.createElement('div');
    liveEl.className = 'chat-bot is-streaming';
    liveEl.innerHTML = '<p class="tutor-live-status">Đang kết nối Gemini AI...</p>';
    chat.appendChild(liveEl);
    chat.scrollTop = chat.scrollHeight;

    const ac = new AbortController();
    activeStreamController = ac;
    setStreamingUi(true);

    // Lọc bỏ tin nhắn chào WELCOME để lượt hỏi đầu tiên giữ history=[] và tận dụng Edge Cache
    const historyForRemote = messages
      .slice(0, -1)
      .filter((m) => m.text && !m.topic && !m.welcome)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    const payload = buildSafeRemotePayload({
      question: text,
      mode: activeMode,
      chapterId: contextChapterId,
      lessonId: contextLesson?.id || '',
      misconceptionId: contextMisconceptionId,
      assessmentMode: solvingNow() ? 'independent' : 'practice',
      history: historyForRemote,
      db,
      stream: true
    });

    let latestText = '';
    let rafPending = false;
    const flushLiveText = () => {
      rafPending = false;
      if (activeStreamController !== ac || !liveEl.isConnected) return;
      liveEl.textContent = latestText;
      chat.scrollTop = chat.scrollHeight;
    };

    const res = await streamMentorResponse({
      endpoint: mentorCfg.endpoint,
      payload,
      signal: ac.signal,
      onStatus: (st) => {
        if (activeStreamController === ac && st === 'streaming' && !latestText && liveEl.isConnected) {
          liveEl.innerHTML = '<p class="tutor-live-status">Đang soạn gợi ý...</p>';
        }
      },
      onDelta: (_delta, full) => {
        if (activeStreamController !== ac) return;
        latestText = full;
        if (!rafPending) {
          rafPending = true;
          (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16))(flushLiveText);
        }
      },
      localFallback: () => buildLocalReply(text, topic)
    });

    // Chống race condition: nếu luồng đã bị thay thế bởi câu mới, xóa hội thoại hoặc rời tab thì dừng hẳn
    if (activeStreamController !== ac) {
      if (stoppedByUser && latestText.trim() && chat.isConnected) {
        messages.push({ role: 'bot', text: latestText, markdown: true, meta: 'Đã dừng giữa chừng' });
        messages = messages.slice(-60);
        draw();
      }
      return;
    }

    activeStreamController = null;
    setStreamingUi(false);

    if (res.aborted) {
      liveEl.remove();
      if (stoppedByUser && latestText.trim()) {
        messages.push({ role: 'bot', text: latestText, markdown: true, meta: 'Đã dừng giữa chừng' });
        messages = messages.slice(-60);
        draw();
      }
      return;
    }

    if (res.source === 'gemini') {
      const metaParts = res.blocked ? ['Chính sách học thuật'] : ['Gemini AI'];
      if (!res.blocked && res.cached) metaParts.push('⚡ Edge Cache');
      if (!res.blocked && res.truncated) metaParts.push('Phản hồi bị gián đoạn');
      if (!res.blocked && typeof res.metrics?.ttftMs === 'number') metaParts.push(`TTFT ${res.metrics.ttftMs} ms`);
      const finalMsg = { role: 'bot', text: res.text, markdown: !res.blocked, meta: metaParts.join(' · ') };
      messages.push(finalMsg);
      liveEl.classList.remove('is-streaming');
      liveEl.innerHTML = `${finalMsg.markdown ? formatSafeMentorMarkdown(res.text) : `<p>${escapeHtml(res.text)}</p>`}<div class="tutor-stream-meta">${escapeHtml(finalMsg.meta)}</div>`;
      renderKatexIn(liveEl);
      try {
        sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-60)));
      } catch { /* ignore */ }
      chat.scrollTop = chat.scrollHeight;
      return;
    }

    // Fallback mượt về chế độ Offline
    if (badgeEl) {
      badgeEl.className = 'badge badge-muted';
      badgeEl.textContent = 'Offline (Tự động dự phòng)';
    }
    const localObj = res.diagnosis
      ? { role: 'bot', diagnosis: res.diagnosis }
      : (res.topic
        ? { role: 'bot', topic: res.topic, step: activeMode === 'deepen' ? res.topic.steps.length - 1 : 0 }
        : { role: 'bot', text: res.text || 'Tạm chuyển sang chế độ Offline.', meta: `Chế độ Offline (${res.fallbackReason || 'dự phòng'})` });
    messages.push(localObj);
    messages = messages.slice(-60);
    draw();
  };

  root.querySelector('#tutor-mode-bar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mmode]');
    if (!b) return;
    activeMode = b.dataset.mmode;
    root.querySelectorAll('[data-mmode]').forEach((x) => x.classList.toggle('is-active', x === b));
  });

  function draw() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(messages));
    } catch { /* hết dung lượng: vẫn dùng được, chỉ không lưu */ }
    chat.innerHTML = messages.map(bubble).join('');
    renderKatexIn(chat);
    chat.scrollTop = chat.scrollHeight;
  }

  chat.addEventListener('click', (e) => {
    const index = e.target.closest('[data-more]')?.dataset.more;
    if (index === undefined) return;
    const top = chat.scrollTop;
    messages[index].step += 1;
    draw();
    if (Number(index) < messages.length - 1) chat.scrollTop = top;
    (chat.querySelector(`[data-more="${index}"]`) || chat).focus({ preventScroll: true });
  });
  root.querySelector('.tutor-side').addEventListener('click', (e) => {
    const topic = TOPICS.find((t) => t.id === e.target.closest('[data-topic]')?.dataset.topic);
    if (topic) answer(topic.label, topic);
  });
  document.getElementById('tutor-clear').addEventListener('click', () => {
    cancelActiveTutorStream();
    setStreamingUi(false);
    messages = [WELCOME];
    draw();
  });
  document.getElementById('tutor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('tutor-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    answer(text, findAnswer(text, db.flashcards), { preferRemote: true });
  });

  if (topicId === 'context' && arg2) {
    const misc = getMisconception(arg2);
    if (misc) {
      const ctxTopic = {
        id: `misc-${misc.id}`,
        chapter: Number(arg1) || misc.chapterId,
        title: `Ngữ cảnh Error DNA: ${misc.label}`,
        steps: [misc.diagnosis, ...misc.hints, `Bước tiếp theo: ${misc.nextAction}`]
      };
      if (messages[messages.length - 1]?.topic?.id !== ctxTopic.id) {
        answer(`Hỗ trợ sửa lỗi: ${misc.label}`, ctxTopic);
        return;
      }
    }
  }

  // Ngữ cảnh bài đang sửa: arg2 dạng "mã-bài.K|C|T"; chỉ dùng các bước của ví dụ mẫu, không đụng bài S.
  const [lessonId, dim] = topicId === 'context' ? String(arg2 || '').split('.') : [];
  const lesson = DIMENSIONS[dim] && getMicroLesson(lessonId);
  if (lesson) {
    const target = repairTarget(lesson.code, dim);
    const example = lessonExamples(lesson)[target.example];
    const topic = {
      id: `lesson-${arg2}`,
      chapter: lesson.chapterId,
      title: `Bài ${lesson.code}: ${example.title}`,
      steps: [`${DIMENSIONS[dim].advice} Bạn đọc đề của ${example.title} và thử nói bước ${target.step + 1} sẽ làm gì.`,
        ...example.steps.slice(0, target.step + 1).map(([text]) => text),
        'Giờ hãy nói lại lý do bằng lời của bạn, rồi làm bài mới ở bước S.']
    };
    if (messages[messages.length - 1]?.topic?.id !== topic.id) {
      answer(`Sửa lỗi ${dim} ở bài ${lesson.code}`, topic);
      return;
    }
  }

  const linked = TOPICS.find((t) => t.id === topicId);
  if (linked && messages[messages.length - 1].topic?.id !== linked.id) answer(linked.label, linked);
  else draw();
}
