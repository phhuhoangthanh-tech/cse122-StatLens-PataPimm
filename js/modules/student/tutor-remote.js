/**
 * StatLens AI Chatbot — Remote Cloudflare Worker SSE Client + Offline Fallback
 * - Strict PII-free payload allowlist
 * - Streaming SSE với bộ đệm UTF-8 đa byte (không cắt vỡ dấu tiếng Việt)
 * - AbortController + timeout 12s chống treo UI & chống race condition
 * - Tự động lùi về chế độ Local Verified (Offline) khi lỗi mạng / 429 / 5xx / chưa cấu hình
 */
import { buildLessonContextSnippet } from './tutor-context.js';

const DEFAULT_TIMEOUT_MS = 12000;
const preconnectedOrigins = new Set();

/**
 * Kiểm tra URL Worker hợp lệ (chỉ chấp nhận https:// hoặc localhost/127.0.0.1 khi phát triển).
 */
export function isValidMentorEndpoint(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) return false;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:') return true;
    if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
    return false;
  } catch {
    return false;
  }
}

export function normalizeMentorEndpoint(rawUrl) {
  return String(rawUrl || '').trim().replace(/\/+$/, '');
}

/**
 * Thêm 1 thẻ <link rel="preconnect"> duy nhất tới origin của Worker để cắt độ trễ DNS+TLS.
 */
export function ensureWorkerPreconnect(endpoint) {
  if (typeof document === 'undefined' || !isValidMentorEndpoint(endpoint)) return;
  try {
    const origin = new URL(endpoint).origin;
    if (preconnectedOrigins.has(origin)) return;
    preconnectedOrigins.add(origin);
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    link.crossOrigin = 'anonymous';
    document.head?.appendChild(link);
  } catch { /* bỏ qua nếu môi trường không có DOM */ }
}

/**
 * Đọc cấu hình AI Tutor từ db.systemConfig.mentor (an toàn khi db chưa sẵn sàng).
 */
export function getMentorConfig(db) {
  const cfg = db?.systemConfig?.mentor || {};
  const endpoint = normalizeMentorEndpoint(cfg.endpoint || '');
  const enabled = Boolean(cfg.enabled) && isValidMentorEndpoint(endpoint);
  return { enabled, endpoint, updatedAt: cfg.updatedAt || '' };
}

/**
 * Đóng gói payload ẩn danh tuyệt đối (zero PII) gửi lên Cloudflare Worker.
 */
export function buildSafeRemotePayload({
  question = '',
  mode = 'socratic',
  chapterId = null,
  lessonId = '',
  misconceptionId = '',
  assessmentMode = 'practice',
  history = [],
  db = null,
  stream = true,
  live = ''
} = {}) {
  const ctx = buildLessonContextSnippet({ chapterId, lessonId, misconceptionId, db });
  const cleanHistory = Array.isArray(history)
    ? history
        .filter((m) => m && (m.role === 'user' || m.role === 'bot' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
        .slice(-8)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          text: m.text.trim().slice(0, 800)
        }))
    : [];

  return {
    question: String(question || '').trim().slice(0, 1200),
    mode: ['socratic', 'deepen', 'diagnose', 'project'].includes(mode) ? mode : 'socratic',
    chapterId: ctx.chapterId,
    lessonId: ctx.lessonId,
    misconceptionId: ctx.misconceptionId,
    assessmentMode: assessmentMode === 'independent' ? 'independent' : 'practice',
    contextSnippet: [String(live).slice(0, 400), ctx.snippet].filter(Boolean).join('\n').slice(0, 1200),
    history: cleanHistory,
    stream: Boolean(stream)
  };
}

/**
 * Bộ tách chunk SSE chuẩn cho khung dữ liệu từ Worker (`data: {...}\n\n`).
 */
export function parseSseChunkBuffer(buffer) {
  const normalized = String(buffer || '').replace(/\r\n/g, '\n');
  const blocks = normalized.split('\n\n');
  const rest = blocks.pop() ?? '';
  const events = [];

  for (const block of blocks) {
    if (!block.trim()) continue;
    const dataLines = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (!dataLines.length) continue;
    const raw = dataLines.join('\n').trim();
    if (!raw || raw === '[DONE]') continue;
    try {
      events.push(JSON.parse(raw));
    } catch {
      // Bỏ qua khung JSON lỗi lẻ để không vỡ phiên chat
    }
  }

  return { events, rest };
}

function getAnonSessionToken() {
  try {
    const key = 'statlens_anon_mentor_sid';
    let sid = sessionStorage.getItem(key);
    if (!sid) {
      sid = typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `s-${Date.now()}`;
      sessionStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return 'anon-session';
  }
}

/**
 * Kiểm tra trạng thái sống của Worker (`GET /api/mentor/v1/health`).
 */
export async function checkMentorHealth(endpoint, { fetchImpl = fetch, timeoutMs = 5000 } = {}) {
  const base = normalizeMentorEndpoint(endpoint);
  if (!isValidMentorEndpoint(base)) {
    return { ok: false, error: 'URL Worker phải bắt đầu bằng https:// (hoặc http://localhost khi thử nghiệm).' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const t0 = Date.now();
  try {
    const res = await fetchImpl(`${base}/api/mentor/v1/health`, {
      method: 'GET',
      signal: controller.signal
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return { ok: false, status: res.status, error: data?.error?.message || `Máy chủ trả mã lỗi HTTP ${res.status}.` };
    }
    return {
      ok: true,
      model: data.model || 'gemini-helium',
      configured: Boolean(data.configured),
      latencyMs: Date.now() - t0
    };
  } catch {
    return { ok: false, error: 'Không kết nối được tới Cloudflare Worker (kiểm tra URL hoặc CORS).' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Gọi Cloudflare Worker streaming SSE kèm tự động fallback về bộ xử lý offline cục bộ.
 *
 * `localFallback`: hàm đồng bộ `() => { text, diagnosis?, topic? }` được truyền từ `tutor.js`
 * để tránh vòng phụ thuộc tuần hoàn (circular import) và giữ cho `tutor-remote.js` dễ test.
 */
export async function streamMentorResponse({
  endpoint = '',
  payload,
  signal = null,
  fetchImpl = fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onDelta = null,
  onStatus = null,
  localFallback = null
}) {
  const startedAt = Date.now();
  const runOffline = (fallbackReason) => {
    const fb = typeof localFallback === 'function' ? localFallback(fallbackReason) : { text: '' };
    return {
      source: 'offline',
      fallbackReason,
      text: fb?.text || '',
      diagnosis: fb?.diagnosis || null,
      topic: fb?.topic || null,
      cached: false,
      aborted: false,
      metrics: { ttftMs: null, totalMs: Date.now() - startedAt }
    };
  };

  // Chặn bài đánh giá độc lập ngay tại client — không bao giờ gọi mạng
  if (payload?.assessmentMode === 'independent') {
    return runOffline('assessment-locked');
  }

  const base = normalizeMentorEndpoint(endpoint);
  if (!isValidMentorEndpoint(base)) {
    return runOffline('unconfigured');
  }

  ensureWorkerPreconnect(base);

  const internalCtrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    internalCtrl.abort();
  }, timeoutMs);

  const onExternalAbort = () => internalCtrl.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      return { source: 'gemini', text: '', aborted: true, metrics: { ttftMs: null, totalMs: 0 } };
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    onStatus?.('connecting');
    const res = await fetchImpl(`${base}/api/mentor/v1/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
        'X-StatLens-Session': getAnonSessionToken()
      },
      body: JSON.stringify(payload),
      signal: internalCtrl.signal
    });

    const cacheHeader = res.headers?.get?.('X-Cache') || '';

    if (res.status === 403) {
      const errJson = await res.json().catch(() => null);
      if (errJson?.error?.code === 'ASSESSMENT_LOCKED') {
        return {
          source: 'gemini',
          text: errJson.error.message,
          blocked: true,
          aborted: false,
          metrics: { ttftMs: Date.now() - startedAt, totalMs: Date.now() - startedAt }
        };
      }
      return runOffline('forbidden');
    }

    if (res.status === 400) {
      const errJson = await res.json().catch(() => null);
      if (errJson?.error?.code === 'GUARDRAIL_BLOCKED') {
        return {
          source: 'gemini',
          text: errJson.error.message,
          blocked: true,
          aborted: false,
          metrics: { ttftMs: Date.now() - startedAt, totalMs: Date.now() - startedAt }
        };
      }
      return runOffline('bad-request');
    }

    if (res.status === 429) {
      return runOffline('rate-limited');
    }

    if (!res.ok) {
      return runOffline(`http-${res.status}`);
    }

    const contentType = String(res.headers?.get?.('Content-Type') || '').toLowerCase();

    // JSON response fallback (khi server trả JSON thay vì SSE)
    if (contentType.includes('application/json') || !res.body) {
      clearTimeout(timer);
      const data = await res.json().catch(() => null);
      const text = String(data?.text || '');
      if (!text.trim()) return runOffline('empty-response');
      onDelta?.(text, text);
      return {
        source: 'gemini',
        text,
        cached: Boolean(data?.cached) || cacheHeader === 'HIT',
        aborted: false,
        metrics: { ttftMs: Date.now() - startedAt, totalMs: Date.now() - startedAt }
      };
    }

    // SSE Streaming path với idle timeout theo từng chunk và dọn reader trong finally
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let fullText = '';
    let ttftMs = null;
    let cached = cacheHeader === 'HIT';
    let truncated = false;
    let idleTimer = null;

    const resetIdle = () => {
      clearTimeout(timer);
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        timedOut = true;
        internalCtrl.abort();
      }, timeoutMs);
    };

    try {
      onStatus?.('streaming');
      resetIdle();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        resetIdle();
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseChunkBuffer(buffer);
        buffer = parsed.rest;
        for (const ev of parsed.events) {
          if (typeof ev.delta === 'string' && ev.delta) {
            if (ttftMs === null) ttftMs = Date.now() - startedAt;
            fullText += ev.delta;
            onDelta?.(ev.delta, fullText);
          } else if (ev.done) {
            if (typeof ev.cached === 'boolean') cached = ev.cached;
          } else if (ev.error) {
            if (!fullText) {
              try { await reader.cancel(); } catch { /* ignore */ }
              return runOffline('stream-error');
            }
            truncated = true;
          }
        }
      }

      const tail = decoder.decode();
      if (tail) buffer += tail;
      if (buffer.trim()) {
        const parsed = parseSseChunkBuffer(`${buffer}\n\n`);
        for (const ev of parsed.events) {
          if (typeof ev.delta === 'string' && ev.delta) {
            if (ttftMs === null) ttftMs = Date.now() - startedAt;
            fullText += ev.delta;
            onDelta?.(ev.delta, fullText);
          } else if (ev.done && typeof ev.cached === 'boolean') {
            cached = ev.cached;
          } else if (ev.error && fullText) {
            truncated = true;
          }
        }
      }
    } finally {
      if (idleTimer) clearTimeout(idleTimer);
      try { reader.releaseLock(); } catch { /* ignore */ }
    }

    if (!fullText.trim()) {
      return runOffline('empty-response');
    }

    return {
      source: 'gemini',
      text: fullText,
      cached,
      truncated,
      aborted: false,
      metrics: { ttftMs: ttftMs ?? (Date.now() - startedAt), totalMs: Date.now() - startedAt }
    };
  } catch (err) {
    if (signal?.aborted) {
      return {
        source: 'gemini',
        text: '',
        aborted: true,
        metrics: { ttftMs: null, totalMs: Date.now() - startedAt }
      };
    }
    if (timedOut) {
      return runOffline('timeout');
    }
    return runOffline('network');
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}
