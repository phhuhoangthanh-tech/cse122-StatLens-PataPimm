/**
 * StatLens Mentor Proxy — Cloudflare Worker Entrypoint
 * - Strict CORS allowlist (không bao giờ trả `*`)
 * - Shared Rate Limiting via Cloudflare Workers Rate Limiting binding
 * - Edge Cache (`caches.default`) khóa SHA-256 cho câu hỏi khái niệm một lượt
 * - Streaming SSE trực tiếp từ Google Gemini `v1/interactions`
 * - Structured JSON logging (không ghi PII, không ghi API key)
 */

import { validateMentorRequest, makeErrorResponse, buildCacheKeyInput } from './contract.js';
import { buildGeminiPayload } from './prompt.js';
import { callGeminiJson, createGeminiSseStream, UpstreamGeminiError } from './gemini.js';

const DEFAULT_MODEL = 'gemini-helium';
const DEFAULT_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_CACHE_TTL = 3600;
const DEFAULT_UPSTREAM_TIMEOUT_MS = 4000;
const DEFAULT_FALLBACK_TIMEOUT_MS = 12000;
const MAX_BODY_BYTES = 24 * 1024; // 24KB cap chống DoS payload lớn

export function parseAllowedOrigins(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildSecurityHeaders({ origin, requestId, cacheStatus = 'BYPASS', durationMs = 0 }) {
  const headers = new Headers({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-store',
    'X-Request-Id': requestId,
    'X-Cache': cacheStatus,
    'Server-Timing': `edge;dur=${Math.max(0, Math.round(durationMs))}`
  });
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept, X-StatLens-Session');
    headers.set('Access-Control-Expose-Headers', 'X-Cache, X-Request-Id, Server-Timing');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return headers;
}

function jsonResponse(body, status, headerOpts) {
  const headers = buildSecurityHeaders(headerOpts);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { status, headers });
}

function logStructured(level, event, fields) {
  try {
    console[level === 'error' ? 'error' : 'log'](
      JSON.stringify({
        ts: new Date().toISOString(),
        level,
        event,
        ...fields
      })
    );
  } catch { /* bỏ qua nếu môi trường test tắt console */ }
}

function resolveCache(env) {
  if (env && env.__CACHE) return env.__CACHE;
  if (typeof caches !== 'undefined' && caches.default) return caches.default;
  return null;
}

function sseCachedResponse(text, headerOpts) {
  const headers = buildSecurityHeaders({ ...headerOpts, cacheStatus: 'HIT' });
  headers.set('Content-Type', 'text/event-stream; charset=utf-8');
  const payload =
    `data: ${JSON.stringify({ delta: text })}\n\n` +
    `data: ${JSON.stringify({ done: true, cached: true })}\n\n`;
  return new Response(payload, { status: 200, headers });
}

/**
 * Đọc body theo luồng và ngắt ngay nếu vượt quá maxBytes (chống memory DoS với chunked encoding).
 */
async function readBoundedText(request, maxBytes) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let total = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.code = 'PAYLOAD_TOO_LARGE';
        throw err;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  } finally {
    try {
      reader.releaseLock();
    } catch { /* ignore */ }
  }
}

export default {
  async fetch(request, env = {}, ctx = null) {
    const startedAt = Date.now();
    const requestId = typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `req-${startedAt}`;
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
    const originAllowed = !origin || allowedOrigins.includes(origin);
    const corsOrigin = origin && originAllowed ? origin : '';
    const model = String(env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
    const fallbackModel = String(env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL).trim();
    const cacheTtl = Math.max(60, Math.min(86400, Number(env.CACHE_TTL_SECONDS) || DEFAULT_CACHE_TTL));
    const timeoutMs = Number(env.UPSTREAM_TIMEOUT_MS) || DEFAULT_UPSTREAM_TIMEOUT_MS;
    const fetchImpl = env.__FETCH || fetch;

    // 1. CORS allowlist check
    if (origin && !originAllowed) {
      const err = makeErrorResponse(403, 'ORIGIN_NOT_ALLOWED', 'Nguồn truy cập không nằm trong danh sách được phép.');
      logStructured('warn', 'cors_rejected', { requestId, status: 403, path: url.pathname });
      return jsonResponse(err.body, err.status, {
        origin: '',
        requestId,
        durationMs: Date.now() - startedAt
      });
    }

    if (request.method === 'OPTIONS') {
      const headers = buildSecurityHeaders({ origin: corsOrigin, requestId, durationMs: Date.now() - startedAt });
      return new Response(null, { status: 204, headers });
    }

    // 2. Health endpoint
    if (request.method === 'GET' && url.pathname === '/api/mentor/v1/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'statlens-mentor-proxy',
          model,
          streaming: true,
          configured: Boolean(env.GEMINI_API_KEY)
        },
        200,
        { origin: corsOrigin, requestId, durationMs: Date.now() - startedAt }
      );
    }

    // 3. Respond endpoint
    if (request.method !== 'POST' || url.pathname !== '/api/mentor/v1/respond') {
      const err = makeErrorResponse(404, 'NOT_FOUND', 'Đường dẫn API không tồn tại.');
      return jsonResponse(err.body, err.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }

    // 4. Shared rate limiting TRƯỚC khi đọc/parse body, khóa theo IP (không tin header client tự xoay)
    if (env.RATE_LIMITER && typeof env.RATE_LIMITER.limit === 'function') {
      const clientIp = request.headers.get('CF-Connecting-IP') || 'local';
      const rlKey = await sha256Hex(clientIp);
      const rl = await env.RATE_LIMITER.limit({ key: rlKey });
      if (!rl?.success) {
        const err = makeErrorResponse(
          429,
          'RATE_LIMITED',
          'Bạn đã hỏi quá nhiều câu trong thời gian ngắn. Vui lòng thử lại sau ít phút hoặc dùng chế độ Offline.',
          { retryAfterSec: 60 }
        );
        const res = jsonResponse(err.body, err.status, {
          origin: corsOrigin,
          requestId,
          durationMs: Date.now() - startedAt
        });
        res.headers.set('Retry-After', '60');
        logStructured('warn', 'rate_limited', { requestId, status: 429, durationMs: Date.now() - startedAt });
        return res;
      }
    }

    // 5. Stream-bounded body read (chống memory DoS kể cả với chunked Transfer-Encoding)
    const rawCl = request.headers.get('Content-Length');
    if (rawCl !== null && (!/^\d+$/.test(rawCl.trim()) || Number(rawCl) > MAX_BODY_BYTES)) {
      const err = makeErrorResponse(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu gửi lên vượt quá dung lượng cho phép.');
      return jsonResponse(err.body, err.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }

    let rawBody;
    try {
      const rawText = await readBoundedText(request, MAX_BODY_BYTES);
      rawBody = JSON.parse(rawText);
    } catch (err) {
      if (err?.code === 'PAYLOAD_TOO_LARGE') {
        const e = makeErrorResponse(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu gửi lên vượt quá dung lượng cho phép.');
        return jsonResponse(e.body, e.status, {
          origin: corsOrigin,
          requestId,
          durationMs: Date.now() - startedAt
        });
      }
      const e = makeErrorResponse(400, 'INVALID_JSON', 'Dữ liệu yêu cầu không đúng định dạng JSON.');
      return jsonResponse(e.body, e.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }

    // 6. Boundary validation & guardrails
    const validated = validateMentorRequest(rawBody);
    if (!validated.ok) {
      logStructured('info', 'request_rejected', {
        requestId,
        status: validated.status,
        code: validated.body.error.code,
        durationMs: Date.now() - startedAt
      });
      return jsonResponse(validated.body, validated.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }
    const reqData = validated.data;

    // 7. Edge Cache lookup cho câu hỏi khái niệm một lượt
    const cache = resolveCache(env);
    const cacheKeyInput = buildCacheKeyInput(reqData, model);
    let cacheRequest = null;
    if (cache && cacheKeyInput) {
      const hash = await sha256Hex(cacheKeyInput);
      cacheRequest = new Request(`https://mentor-cache.internal/v1/${hash}`, { method: 'GET' });
      try {
        const hit = await cache.match(cacheRequest);
        if (hit) {
          const cachedJson = await hit.json();
          if (typeof cachedJson?.text === 'string' && cachedJson.text) {
            logStructured('info', 'cache_hit', {
              requestId,
              mode: reqData.mode,
              chapterId: reqData.chapterId,
              durationMs: Date.now() - startedAt
            });
            if (reqData.stream) {
              return sseCachedResponse(cachedJson.text, {
                origin: corsOrigin,
                requestId,
                durationMs: Date.now() - startedAt
              });
            }
            return jsonResponse(
              { text: cachedJson.text, mode: reqData.mode, model, cached: true },
              200,
              {
                origin: corsOrigin,
                requestId,
                cacheStatus: 'HIT',
                durationMs: Date.now() - startedAt
              }
            );
          }
        }
      } catch { /* bỏ qua lỗi cache, tiếp tục gọi upstream */ }
    }

    // 8. Check API key secret
    if (!env.GEMINI_API_KEY) {
      const err = makeErrorResponse(
        503,
        'SERVICE_UNCONFIGURED',
        'Dịch vụ AI chưa được cấu hình khóa API trên máy chủ.'
      );
      logStructured('error', 'missing_secret', { requestId, status: 503 });
      return jsonResponse(err.body, err.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }

    const geminiPayload = buildGeminiPayload(reqData, model);
    const persistCache = (text) => {
      if (!cache || !cacheRequest || !text) return;
      const entry = new Response(JSON.stringify({ text, model }), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': `public, max-age=${cacheTtl}`
        }
      });
      const putPromise = Promise.resolve(cache.put(cacheRequest, entry)).catch(() => {});
      if (ctx && typeof ctx.waitUntil === 'function') {
        ctx.waitUntil(putPromise);
      }
    };

    // 9. Call Gemini (SSE stream or JSON) với fallback tự động khi model chính quá tải (503 / timeout)
    const shouldTryFallback = (err, usedModel) => {
      if (!fallbackModel || fallbackModel === usedModel) return false;
      if (!(err instanceof UpstreamGeminiError)) return false;
      return err.code === 'UPSTREAM_TIMEOUT' || err.upstreamStatus === 503 || err.upstreamStatus === 429;
    };

    const runModel = async (activeModel, attemptTimeoutMs) => {
      const payload = activeModel === model ? geminiPayload : buildGeminiPayload(reqData, activeModel);
      if (reqData.stream) {
        const sseStream = await createGeminiSseStream({
          apiKey: env.GEMINI_API_KEY,
          payload,
          fetchImpl,
          timeoutMs: attemptTimeoutMs,
          onComplete: persistCache
        });
        return { kind: 'stream', sseStream, activeModel };
      }
      const result = await callGeminiJson({
        apiKey: env.GEMINI_API_KEY,
        payload,
        fetchImpl,
        timeoutMs: attemptTimeoutMs
      });
      return { kind: 'json', result, activeModel };
    };

    try {
      const cacheStatus = cacheRequest ? 'MISS' : 'BYPASS';
      let outcome;
      try {
        outcome = await runModel(model, timeoutMs);
      } catch (primaryErr) {
        if (!shouldTryFallback(primaryErr, model)) throw primaryErr;
        logStructured('warn', 'upstream_fallback', {
          requestId,
          fromModel: model,
          toModel: fallbackModel,
          reason: primaryErr.code,
          upstreamStatus: primaryErr.upstreamStatus
        });
        outcome = await runModel(fallbackModel, Math.max(timeoutMs, DEFAULT_FALLBACK_TIMEOUT_MS));
      }

      if (outcome.kind === 'stream') {
        const headers = buildSecurityHeaders({
          origin: corsOrigin,
          requestId,
          cacheStatus,
          durationMs: Date.now() - startedAt
        });
        headers.set('Content-Type', 'text/event-stream; charset=utf-8');
        logStructured('info', 'stream_started', {
          requestId,
          mode: reqData.mode,
          model: outcome.activeModel,
          chapterId: reqData.chapterId,
          cacheStatus,
          durationMs: Date.now() - startedAt
        });
        return new Response(outcome.sseStream, { status: 200, headers });
      }

      persistCache(outcome.result.text);
      logStructured('info', 'json_completed', {
        requestId,
        mode: reqData.mode,
        model: outcome.activeModel,
        chapterId: reqData.chapterId,
        cacheStatus,
        durationMs: Date.now() - startedAt
      });
      return jsonResponse(
        { text: outcome.result.text, mode: reqData.mode, model: outcome.activeModel, cached: false, usage: outcome.result.usage },
        200,
        {
          origin: corsOrigin,
          requestId,
          cacheStatus,
          durationMs: Date.now() - startedAt
        }
      );
    } catch (err) {
      const status = err instanceof UpstreamGeminiError ? err.status : 502;
      const code = err instanceof UpstreamGeminiError ? err.code : 'UPSTREAM_ERROR';
      const message =
        err instanceof UpstreamGeminiError
          ? err.message
          : 'Không thể nhận phản hồi từ dịch vụ AI lúc này.';
      logStructured('error', 'upstream_failed', {
        requestId,
        status,
        code,
        upstreamStatus: err instanceof UpstreamGeminiError ? err.upstreamStatus : null,
        upstreamDetail: err instanceof UpstreamGeminiError ? err.upstreamDetail : String(err?.message || '').slice(0, 160),
        durationMs: Date.now() - startedAt
      });
      const errBody = makeErrorResponse(status, code, message);
      return jsonResponse(errBody.body, errBody.status, {
        origin: corsOrigin,
        requestId,
        durationMs: Date.now() - startedAt
      });
    }
  }
};
