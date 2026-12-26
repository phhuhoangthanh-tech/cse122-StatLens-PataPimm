/**
 * StatLens Mentor Proxy — Google Gemini v1 Interactions API Adapter (JSON + SSE Streaming)
 * Zero external dependencies — chạy thuần trên Web Standard Fetch & Streams API.
 */

export const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';

export class UpstreamGeminiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'UpstreamGeminiError';
    this.status = status;
    this.code = code;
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

function mapUpstreamFailure(status) {
  if (status === 429) {
    return new UpstreamGeminiError(
      502,
      'UPSTREAM_QUOTA',
      'Hệ thống AI đang tạm hết hạn mức lượt hỏi. StatLens sẽ chuyển sang chế độ Offline.'
    );
  }
  if (status === 401 || status === 403) {
    return new UpstreamGeminiError(
      502,
      'UPSTREAM_AUTH',
      'Kết nối tới dịch vụ AI tạm thời không khả dụng.'
    );
  }
  return new UpstreamGeminiError(
    502,
    'UPSTREAM_ERROR',
    'Dịch vụ AI đang phản hồi chậm hoặc gặp sự cố tạm thời.'
  );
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
    if (!res.ok) throw mapUpstreamFailure(res.status);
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
    throw mapUpstreamFailure(res.status || 502);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');
  const reader = res.body.getReader();

  return new ReadableStream({
    async start(streamController) {
      let buffer = '';
      let fullText = '';
      let sentDone = false;
      let receivedFirstByte = false;

      const emit = (obj) => {
        streamController.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (!receivedFirstByte) {
            receivedFirstByte = true;
            clear(); // Đã nhận byte đầu tiên — hủy timeout chờ kết nối ban đầu
          }
          buffer += decoder.decode(value, { stream: true });
          const parsed = parseGeminiSseBuffer(buffer);
          buffer = parsed.rest;
          for (const ev of parsed.events) {
            if (ev.type === 'delta' && ev.text) {
              fullText += ev.text;
              emit({ delta: ev.text });
            } else if (ev.type === 'done') {
              sentDone = true;
              emit({ done: true, cached: false, usage: ev.usage || null });
            } else if (ev.type === 'error') {
              emit({ error: { code: 'UPSTREAM_ERROR', message: ev.message } });
            }
          }
        }
        // Xử lý phần đệm còn sót khi đóng luồng
        const tail = decoder.decode();
        if (tail) buffer += tail;
        if (buffer.trim()) {
          const parsed = parseGeminiSseBuffer(`${buffer}\n\n`);
          for (const ev of parsed.events) {
            if (ev.type === 'delta' && ev.text) {
              fullText += ev.text;
              emit({ delta: ev.text });
            } else if (ev.type === 'done') {
              sentDone = true;
              emit({ done: true, cached: false, usage: ev.usage || null });
            }
          }
        }
        if (!sentDone) {
          emit({ done: true, cached: false });
        }
        if (onComplete && fullText.trim()) {
          onComplete(fullText);
        }
        streamController.close();
      } catch (err) {
        emit({ error: { code: 'STREAM_INTERRUPTED', message: 'Luồng phản hồi AI bị gián đoạn.' } });
        streamController.close();
      } finally {
        clear();
        try {
          reader.releaseLock();
        } catch { /* ignore */ }
      }
    },
    cancel() {
      clear();
      try {
        reader.cancel();
      } catch { /* ignore */ }
    }
  });
}
