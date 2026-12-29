/**
 * StatLens Mentor Proxy — Google Gemini v1 Interactions API Adapter (JSON + SSE Streaming)
 * Zero external dependencies — chạy thuần trên Web Standard Fetch & Streams API.
 */

export const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';

export class UpstreamGeminiError extends Error {
  constructor(status, code, message, upstreamStatus = null, upstreamDetail = '') {
    super(message);
    this.name = 'UpstreamGeminiError';
    this.status = status;
    this.code = code;
    this.upstreamStatus = upstreamStatus;
    this.upstreamDetail = upstreamDetail;
  }
}

/**
 * Trích xuất văn bản trả lời từ đối tượng phản hồi JSON của v1/interactions.
 */
export function extractInteractionText(json) {
  if (!json || typeof json !== 'object') return '';
  if (typeof json.output_text === 'string' && json.output_text) return json.output_text;

  if (Array.isArray(json.steps)) {
    const out = [];
    for (const step of json.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part?.type === 'text' && typeof part.text === 'string') out.push(part.text);
        }
      }
    }
    if (out.length) return out.join('');
  }

  // Hỗ trợ dự phòng nếu đầu ra nằm trong outputs[]
  if (Array.isArray(json.outputs)) {
    const out = json.outputs
      .filter((o) => o?.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text);
    if (out.length) return out.join('');
  }
  return '';
}

/**
 * Tách bộ đệm SSE của Gemini Interactions API thành danh sách sự kiện chuẩn hóa và phần dư.
 */
export function parseGeminiSseBuffer(buffer) {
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
      const parsed = JSON.parse(raw);
      const et = parsed.event_type || parsed.type || '';
      if (et === 'step.delta' && parsed.delta?.type === 'text' && typeof parsed.delta.text === 'string') {
        events.push({ type: 'delta', text: parsed.delta.text });
      } else if (et === 'content.delta' && parsed.delta?.type === 'text' && typeof parsed.delta.text === 'string') {
        events.push({ type: 'delta', text: parsed.delta.text });
      } else if (et === 'interaction.completed') {
        events.push({
          type: 'done',
          usage: parsed.interaction?.usage || parsed.usage || null
        });
      } else if (et === 'error' || parsed.error) {
        events.push({
          type: 'error',
          message: parsed.error?.message || 'Mô hình AI trả về lỗi tạm thời.'
        });
      }
    } catch {
      // Bỏ qua frame không phải JSON hợp lệ để tránh gãy luồng
    }
  }

  return { events, rest };
}

function mapUpstreamFailure(status, detail = '') {
  const safeDetail = String(detail || '').replace(/AIza[0-9A-Za-z_-]+|AQ\.[0-9A-Za-z._-]+/g, '[REDACTED]').slice(0, 240);
  if (status === 429) {
    return new UpstreamGeminiError(
      502,
      'UPSTREAM_QUOTA',
      'Hệ thống AI đang tạm hết hạn mức lượt hỏi. StatLens sẽ chuyển sang chế độ Offline.',
      status,
      safeDetail
    );
  }
  if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/i.test(safeDetail)) {
    return new UpstreamGeminiError(
      502,
      'UPSTREAM_AUTH',
      'Kết nối tới dịch vụ AI tạm thời không khả dụng.',
      status,
      safeDetail
    );
  }
  return new UpstreamGeminiError(
    502,
    'UPSTREAM_ERROR',
    'Dịch vụ AI đang phản hồi chậm hoặc gặp sự cố tạm thời.',
    status,
    safeDetail
  );
}

async function readUpstreamErrorDetail(res) {
  try {
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      const err = j?.error || j;
      return `${err?.status || err?.code || ''}: ${err?.message || text}`.trim();
    } catch {
      return text;
    }
  } catch {
    return '';
  }
}

function buildTimeoutController(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('UPSTREAM_TIMEOUT')), timeoutMs);
  return { controller, clear: () => clearTimeout(timer) };
}

export async function callGeminiJson({
  apiKey,
  payload,
  fetchImpl = fetch,
  timeoutMs = 12000,
  endpointUrl = GEMINI_INTERACTIONS_URL
}) {
  const { controller, clear } = buildTimeoutController(timeoutMs);
  try {
    const res = await fetchImpl(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({ ...payload, stream: false }),
      signal: controller.signal
    });
    if (!res.ok) throw mapUpstreamFailure(res.status, await readUpstreamErrorDetail(res));
    const json = await res.json();
    return {
      text: extractInteractionText(json),
      usage: json.usage || null
    };
  } catch (err) {
    if (err instanceof UpstreamGeminiError) throw err;
    if (err?.name === 'AbortError' || String(err?.message).includes('UPSTREAM_TIMEOUT')) {
      throw new UpstreamGeminiError(504, 'UPSTREAM_TIMEOUT', 'Yêu cầu tới dịch vụ AI vượt quá thời gian chờ.');
    }
    throw new UpstreamGeminiError(502, 'UPSTREAM_ERROR', 'Không thể kết nối tới dịch vụ AI.');
  } finally {
    clear();
  }
}

export async function createGeminiSseStream({
  apiKey,
  payload,
  fetchImpl = fetch,
  timeoutMs = 12000,
  endpointUrl = GEMINI_INTERACTIONS_URL,
  onComplete = null
}) {
  const { controller, clear } = buildTimeoutController(timeoutMs);
  let res;
  try {
    res = await fetchImpl(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({ ...payload, stream: true }),
      signal: controller.signal
    });
  } catch (err) {
    clear();
    if (err?.name === 'AbortError' || String(err?.message).includes('UPSTREAM_TIMEOUT')) {
      throw new UpstreamGeminiError(504, 'UPSTREAM_TIMEOUT', 'Yêu cầu tới dịch vụ AI vượt quá thời gian chờ.');
    }
    throw new UpstreamGeminiError(502, 'UPSTREAM_ERROR', 'Không thể kết nối tới dịch vụ AI.');
  }

  if (!res.ok || !res.body) {
    clear();
    const detail = !res.ok ? await readUpstreamErrorDetail(res) : 'empty_body';
    throw mapUpstreamFailure(res.status || 502, detail);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');
  const reader = res.body.getReader();

  return new ReadableStream({
    async start(streamController) {
      let buffer = '';
      let fullText = '';
      let sentDone = false;
      let hadError = false;
      let idleTimer = null;

      const resetIdleTimer = () => {
        clear();
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => controller.abort(new Error('UPSTREAM_TIMEOUT')), timeoutMs);
      };

      const clearAllTimers = () => {
        clear();
        if (idleTimer) {
          clearTimeout(idleTimer);
          idleTimer = null;
        }
      };

      const emit = (obj) => {
        streamController.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      };

      const handleEvents = (events) => {
        for (const ev of events) {
          if (ev.type === 'delta' && ev.text) {
            fullText += ev.text;
            emit({ delta: ev.text });
          } else if (ev.type === 'done') {
            sentDone = true;
            emit({ done: true, cached: false, usage: ev.usage || null });
          } else if (ev.type === 'error') {
            hadError = true;
            emit({ error: { code: 'UPSTREAM_ERROR', message: ev.message } });
          }
        }
      };

      try {
        resetIdleTimer();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          resetIdleTimer();
          buffer += decoder.decode(value, { stream: true });
          const parsed = parseGeminiSseBuffer(buffer);
          buffer = parsed.rest;
          handleEvents(parsed.events);
        }
        const tail = decoder.decode();
        if (tail) buffer += tail;
        if (buffer.trim()) {
          handleEvents(parseGeminiSseBuffer(`${buffer}\n\n`).events);
        }
        if (!sentDone && !hadError) {
          emit({ done: true, cached: false });
        }
        // Chỉ lưu Edge Cache khi stream kết thúc trọn vẹn bằng interaction.completed và không lỗi
        if (onComplete && sentDone && !hadError && fullText.trim()) {
          onComplete(fullText);
        }
        streamController.close();
      } catch {
        hadError = true;
        emit({ error: { code: 'STREAM_INTERRUPTED', message: 'Luồng phản hồi AI bị gián đoạn.' } });
        streamController.close();
      } finally {
        clearAllTimers();
        try {
          reader.releaseLock();
        } catch { /* ignore */ }
      }
    },
    cancel() {
      clear();
      try {
        controller.abort();
      } catch { /* ignore */ }
      try {
        reader.cancel();
      } catch { /* ignore */ }
    }
  });
}
