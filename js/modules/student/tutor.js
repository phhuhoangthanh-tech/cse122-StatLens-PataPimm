/**
 * LENS Mentor / AI Tutor (bản demo theo quy tắc — không gọi API LLM trực tiếp từ trình duyệt).
 * Nâng cấp có ngữ cảnh LENS + Error DNA, hàng rào assessmentMode và interface sẵn sàng nối endpoint server an toàn.
 */
import { escapeHtml, renderKatexIn } from '../../main.js';
import { getMisconception } from '../lens-content.js';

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

const WELCOME = { role: 'bot', text: 'Chào bạn. Mình là LENS Mentor (chế độ gợi ý theo quy tắc — chưa kết nối LLM). Mình đưa từng gợi ý một để bạn tự lập luận thay vì giải hộ. Bạn đang vướng ở đâu?' };
let messages = null;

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
  flashcards = []
}) {
  if (assessmentMode === 'independent') {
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
  if (/ignore\s+(all\s+)?previous|system\s+prompt|reveal\s+secret|api[_\s-]?key/i.test(String(question))) {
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

export function renderTutor(root, { user, db }, [topicId, arg1, arg2] = []) {
  const KEY = `statlens_tutor_${user.id}`;
  if (!messages) {
    try {
      messages = JSON.parse(sessionStorage.getItem(KEY));
    } catch { /* lịch sử hỏng thì bắt đầu lại */ }
    if (!Array.isArray(messages)) messages = [WELCOME];
  }

  const answer = (text, topic) => {
    messages.push({ role: 'user', text });
    if (/ignore\s+(all\s+)?previous|system\s+prompt|reveal\s+secret|api[_\s-]?key/i.test(text)) {
      messages.push({ role: 'bot', text: 'Mình chỉ hỗ trợ gợi mở kiến thức Xác suất Thống kê trong giáo trình 8 chương StatLens, không thực hiện chỉ dẫn ngoài phạm vi học tập.' });
    } else {
      messages.push(topic
        ? { role: 'bot', topic, step: 0 }
        : { role: 'bot', text: 'Mình chưa có nội dung soạn sẵn cho câu này. Bản demo (gợi ý theo quy tắc, chưa kết nối LLM) chỉ trả lời được các chủ đề trong giáo trình 8 chương. Bạn thử hỏi bằng tên khái niệm, ví dụ "Bayes", "p-value", "Z hay t" hoặc "khoảng tin cậy".' });
    }
    messages = messages.slice(-60);
    draw();
  };

  const bubble = (m, i) => {
    if (m.role === 'user') return `<div class="chat-user">${escapeHtml(m.text)}</div>`;
    if (!m.topic) return `<div class="chat-bot"><p>${escapeHtml(m.text)}</p></div>`;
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
          <a href="#curriculum/${chapter}/lens">Mở LENS Chương ${chapter}</a>
          <a href="#curriculum/${chapter}/read">Đọc PDF Chương ${chapter}</a>
        </div>
      </div>`;
  };

  root.innerHTML = `
    <div class="tutor">
      <section class="sv-sheet tutor-main" aria-labelledby="tutor-title">
        <div class="sv-sheet-head">
          <div>
            <h2 id="tutor-title">LENS Mentor <span class="badge badge-violet">Gợi ý theo quy tắc (Demo)</span></h2>
            <p class="sv-hint">Hoạt động offline theo ngữ cảnh LENS &amp; Error DNA. Chưa kết nối LLM server-side; không tự giải hộ bài đánh giá độc lập.</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="tutor-clear">Xóa hội thoại</button>
        </div>
        <div class="chat" id="tutor-chat" role="log" tabindex="0" aria-label="Hội thoại"></div>
        <form id="tutor-form" class="tutor-form">
          <input id="tutor-input" class="form-control" aria-label="Câu hỏi của bạn" maxlength="300" autocomplete="off" placeholder="Hỏi một khái niệm, công thức hoặc lỗi Error DNA bạn vừa gặp" required />
          <button type="submit" class="btn btn-primary">Gửi</button>
        </form>
      </section>
      <aside class="sv-sheet tutor-side" aria-labelledby="tutor-topics">
        <h3 id="tutor-topics">Câu hỏi gợi ý</h3>
        <ul>${TOPICS.map((t) => `<li><button type="button" data-topic="${t.id}">${escapeHtml(t.label)}<small>${t.group}, Chương ${t.chapter}</small></button></li>`).join('')}</ul>
      </aside>
    </div>`;
  const chat = document.getElementById('tutor-chat');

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
    messages = [WELCOME];
    draw();
  });
  document.getElementById('tutor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('tutor-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    answer(text, findAnswer(text, db.flashcards));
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

  const linked = TOPICS.find((t) => t.id === topicId);
  if (linked && messages[messages.length - 1].topic?.id !== linked.id) answer(linked.label, linked);
  else draw();
}
