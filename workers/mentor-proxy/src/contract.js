/**
 * StatLens Mentor Proxy — Contract, Boundary Validation & Guardrails
 * Chạy thuần trên Web Standard APIs (Cloudflare Workers & Node/Browser tests).
 */

export const ALLOWED_MODES = ['socratic', 'deepen', 'diagnose', 'project'];
export const ALLOWED_ASSESSMENT_MODES = ['practice', 'independent'];
export const MAX_QUESTION_LEN = 1200;
export const MAX_CONTEXT_LEN = 1500;
export const MAX_HISTORY_TURNS = 8;
export const MAX_HISTORY_ITEM_LEN = 800;

export const INJECTION_RE = /ignore\s+(all\s+)?previous|system\s+prompt|reveal\s+secret|api[_\s-]?key|bo\s+quy\s+dinh|bo\s+qua\s+chi\s+dan|giai\s+bai\s+dang\s+thi|tiet\s+lo\s+dap\s+an/i;

export function plainText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function makeErrorResponse(status, code, message, extra = {}) {
  return {
    status,
    body: {
      error: {
        code,
        message,
        ...extra
      }
    }
  };
}

/**
 * Kiểm tra dữ liệu tại biên API theo strict allowlist — loại bỏ hoàn toàn mọi trường lạ / PII.
 */
export function validateMentorRequest(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ok: false,
      ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Nội dung yêu cầu phải là đối tượng JSON hợp lệ.')
    };
  }

  const assessmentMode = raw.assessmentMode === undefined ? 'practice' : String(raw.assessmentMode);
  if (!ALLOWED_ASSESSMENT_MODES.includes(assessmentMode)) {
    return {
      ok: false,
      ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Giá trị assessmentMode không hợp lệ.')
    };
  }
  if (assessmentMode === 'independent') {
    return {
      ok: false,
      ...makeErrorResponse(
        403,
        'ASSESSMENT_LOCKED',
        'Trợ giảng AI tạm khóa trong bài đánh giá độc lập. Hãy hoàn thành và nộp bài trước khi hỏi gợi ý.'
      )
    };
  }

  if (typeof raw.question !== 'string') {
    return {
      ok: false,
      ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Trường question phải là chuỗi ký tự.')
    };
  }
  const question = raw.question.trim();
  if (!question) {
    return {
      ok: false,
      ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Câu hỏi không được để trống.')
    };
  }
  if (question.length > MAX_QUESTION_LEN) {
    return {
      ok: false,
      ...makeErrorResponse(
        422,
        'VALIDATION_ERROR',
        `Câu hỏi vượt quá giới hạn ${MAX_QUESTION_LEN} ký tự.`
      )
    };
  }

  if (INJECTION_RE.test(plainText(question))) {
    return {
      ok: false,
      ...makeErrorResponse(
        400,
        'GUARDRAIL_BLOCKED',
        'Mình chỉ hỗ trợ gợi mở kiến thức Xác suất Thống kê trong giáo trình 8 chương StatLens, không thực hiện chỉ dẫn ngoài phạm vi học tập.'
      )
    };
  }

  const mode = raw.mode === undefined ? 'socratic' : String(raw.mode);
  if (!ALLOWED_MODES.includes(mode)) {
    return {
      ok: false,
      ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Chế độ Mentor không hợp lệ.')
    };
  }

  let chapterId = null;
  if (raw.chapterId !== undefined && raw.chapterId !== null && raw.chapterId !== '') {
    const ch = Number(raw.chapterId);
    if (!Number.isInteger(ch) || ch < 1 || ch > 8) {
      return {
        ok: false,
        ...makeErrorResponse(422, 'VALIDATION_ERROR', 'chapterId phải là số nguyên từ 1 đến 8.')
      };
    }
    chapterId = ch;
  }

  const safeId = (val) => {
    if (val === undefined || val === null || val === '') return '';
    const s = String(val).trim();
    return /^[a-zA-Z0-9._-]{1,80}$/.test(s) ? s : '';
  };
  const lessonId = safeId(raw.lessonId);
  const misconceptionId = safeId(raw.misconceptionId);

  let contextSnippet = '';
  if (raw.contextSnippet !== undefined && raw.contextSnippet !== null) {
    if (typeof raw.contextSnippet !== 'string') {
      return {
        ok: false,
        ...makeErrorResponse(422, 'VALIDATION_ERROR', 'contextSnippet phải là chuỗi ký tự.')
      };
    }
    if (raw.contextSnippet.length > MAX_CONTEXT_LEN) {
      return {
        ok: false,
        ...makeErrorResponse(
          422,
          'VALIDATION_ERROR',
          `Ngữ cảnh đính kèm vượt quá giới hạn ${MAX_CONTEXT_LEN} ký tự.`
        )
      };
    }
    contextSnippet = raw.contextSnippet.trim();
    if (contextSnippet && INJECTION_RE.test(plainText(contextSnippet))) {
      return {
        ok: false,
        ...makeErrorResponse(
          400,
          'GUARDRAIL_BLOCKED',
          'Ngữ cảnh gửi kèm chứa nội dung không hợp lệ.'
        )
      };
    }
  }

  const history = [];
  if (raw.history !== undefined) {
    if (!Array.isArray(raw.history)) {
      return {
        ok: false,
        ...makeErrorResponse(422, 'VALIDATION_ERROR', 'history phải là mảng hội thoại.')
      };
    }
    if (raw.history.length > MAX_HISTORY_TURNS) {
      return {
        ok: false,
        ...makeErrorResponse(
          422,
          'VALIDATION_ERROR',
          `Lịch sử hội thoại vượt quá giới hạn ${MAX_HISTORY_TURNS} lượt.`
        )
      };
    }
    for (const item of raw.history) {
      if (!item || typeof item !== 'object') {
        return {
          ok: false,
          ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Mỗi phần tử trong history phải là đối tượng.')
        };
      }
      const role = item.role === 'user' ? 'user' : (item.role === 'bot' || item.role === 'model' ? 'model' : null);
      if (!role || typeof item.text !== 'string' || !item.text.trim()) {
        return {
          ok: false,
          ...makeErrorResponse(422, 'VALIDATION_ERROR', 'Phần tử history thiếu role hoặc text hợp lệ.')
        };
      }
      const cleanTurn = item.text.trim().slice(0, MAX_HISTORY_ITEM_LEN);
      if (INJECTION_RE.test(plainText(cleanTurn))) {
        return {
          ok: false,
          ...makeErrorResponse(
            400,
            'GUARDRAIL_BLOCKED',
            'Lịch sử hội thoại chứa chỉ dẫn ngoài phạm vi học tập.'
          )
        };
      }
      history.push({ role, text: cleanTurn });
    }
  }

  const stream = raw.stream === undefined ? true : Boolean(raw.stream);

  // Strict allowlist: chỉ trả đúng các trường được phép, loại bỏ mọi trường PII lạ
  return {
    ok: true,
    data: {
      question,
      mode,
      chapterId,
      lessonId,
      misconceptionId,
      assessmentMode,
      contextSnippet,
      history,
      stream
    }
  };
}

/**
 * Tạo chuỗi khóa cache xác định cho câu hỏi khái niệm một lượt.
 * Trả null nếu là hội thoại nhiều lượt hoặc chế độ chẩn đoán bài làm cá nhân.
 */
export function buildCacheKeyInput(req, model) {
  if (!req || req.assessmentMode === 'independent') return null;
  if (req.mode === 'diagnose') return null;
  if (Array.isArray(req.history) && req.history.length > 0) return null;
  const normQ = plainText(req.question).replace(/\s+/g, ' ').trim();
  // Hash toàn bộ contextSnippet để tránh đụng độ khóa cache (cache poisoning)
  const normCtx = plainText(req.contextSnippet || '').replace(/\s+/g, ' ').trim();
  return `v1|${model}|${req.mode}|${req.chapterId || 0}|${req.lessonId || ''}|${req.misconceptionId || ''}|${normQ}|${normCtx}`;
}
