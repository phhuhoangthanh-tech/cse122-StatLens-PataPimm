import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLessonContextSnippet, MAX_SNIPPET_LENGTH } from '../js/modules/student/tutor-context.js';
import { formatSafeMentorMarkdown } from '../js/modules/student/tutor-format.js';
import {
  parseSseChunkBuffer,
  buildSafeRemotePayload,
  streamMentorResponse,
  isValidMentorEndpoint
} from '../js/modules/student/tutor-remote.js';

test('Task 3: buildLessonContextSnippet grounds lesson data within 1200 chars and handles empty input', () => {
  const ctx = buildLessonContextSnippet({
    chapterId: 1,
    lessonId: 'ch01-conditional',
    misconceptionId: 'conditional-denominator',
    db: { chapters: [{ id: 1, title: 'Xác suất cổ điển', formulas: ['P(A|B) = P(A ∩ B) / P(B)'] }] }
  });
  assert.equal(ctx.chapterId, 1);
  assert.equal(ctx.lessonId, 'ch01-conditional');
  assert.ok(ctx.snippet.length > 20 && ctx.snippet.length <= MAX_SNIPPET_LENGTH);
  assert.match(ctx.snippet, /Chương 1/);

  const empty = buildLessonContextSnippet({});
  assert.equal(empty.chapterId, null);
  assert.equal(empty.snippet, '');
});

test('Task 3: formatSafeMentorMarkdown renders Markdown + LaTeX and neutralizes XSS (Review Focus #2)', () => {
  const safe = formatSafeMentorMarkdown(
    'Ta có **xác suất điều kiện** $P(A|B) = \\frac{P(A \\cap B)}{P(B)}$:\n\n- Bước 1: chọn mẫu số `B`\n\n$$Z = \\frac{X - \\mu}{\\sigma}$$'
  );
  assert.match(safe, /<strong>xác suất điều kiện<\/strong>/);
  assert.match(safe, /class="katex-inline"/);
  assert.match(safe, /data-display="true"/);
  assert.match(safe, /<code>B<\/code>/);

  const xss = formatSafeMentorMarkdown(
    '<script>alert(1)</script><img src=x onerror=alert(1)> [bấm](javascript:alert(1)) [docs](https://example.com?a=1&b=2)'
  );
  assert.equal(/<(script|img)\b/i.test(xss), false);
  assert.equal(/href="javascript:/i.test(xss), false);
  assert.match(xss, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(xss, /href="https:\/\/example\.com\?a=1&amp;b=2"/);
  assert.equal(xss.includes('&amp;amp;'), false);
});

test('Task 4: parseSseChunkBuffer handles split UTF-8 and split JSON frames (Review Focus #1)', () => {
  const p1 = parseSseChunkBuffer('data: {"delta":"Xác');
  assert.equal(p1.events.length, 0);
  const p2 = parseSseChunkBuffer(p1.rest + ' suất"}\n\ndata: {"done":');
  assert.equal(p2.events.length, 1);
  assert.equal(p2.events[0].delta, 'Xác suất');
  const p3 = parseSseChunkBuffer(p2.rest + 'true,"cached":false}\n\n');
  assert.equal(p3.events.length, 1);
  assert.equal(p3.events[0].done, true);
});

test('Task 4: buildSafeRemotePayload strips PII & caps history to 8 turns', () => {
  const history = Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? 'bot' : 'user', text: `msg ${i}` }));
  const payload = buildSafeRemotePayload({
    question: 'p-value là gì?',
    mode: 'socratic',
    chapterId: 7,
    history,
    user: { name: 'Nguyễn Văn An', code: '23110123' }
  });
  assert.equal(payload.history.length, 8);
  assert.equal('user' in payload, false);
  assert.equal('name' in payload, false);
  assert.equal(isValidMentorEndpoint('https://statlens-mentor-proxy.demo.workers.dev'), true);
  assert.equal(isValidMentorEndpoint('javascript:alert(1)'), false);
  assert.equal(isValidMentorEndpoint('http://evil.example'), false);
});

test('Task 4: streamMentorResponse handles SSE streaming, AbortController & offline fallback (Review Focus #4 & #5)', async () => {
  // 1. Offline fallback when unconfigured
  const uncfg = await streamMentorResponse({
    endpoint: '',
    payload: { question: 'Bayes là gì?', assessmentMode: 'practice' },
    localFallback: () => ({ text: 'Gợi ý offline Bayes' })
  });
  assert.equal(uncfg.source, 'offline');
  assert.equal(uncfg.fallbackReason, 'unconfigured');
  assert.equal(uncfg.text, 'Gợi ý offline Bayes');

  // 2. Independent assessment never calls fetch
  let fetchCalled = false;
  const locked = await streamMentorResponse({
    endpoint: 'https://worker.example',
    payload: { question: 'Giải hộ bài thi', assessmentMode: 'independent' },
    fetchImpl: async () => {
      fetchCalled = true;
      throw new Error('should not call');
    },
    localFallback: () => ({ text: 'Khóa đánh giá độc lập' })
  });
  assert.equal(fetchCalled, false);
  assert.equal(locked.source, 'offline');
  assert.equal(locked.fallbackReason, 'assessment-locked');

  // 3. 429 rate-limit degrades gracefully to offline
  const rl = await streamMentorResponse({
    endpoint: 'https://worker.example',
    payload: { question: 'Z hay t?', assessmentMode: 'practice' },
    fetchImpl: async () => new Response(JSON.stringify({ error: { code: 'RATE_LIMITED' } }), { status: 429 }),
    localFallback: () => ({ text: 'Fallback 429' })
  });
  assert.equal(rl.source, 'offline');
  assert.equal(rl.fallbackReason, 'rate-limited');
  assert.equal(rl.text, 'Fallback 429');

  // 4. Split UTF-8 bytes across SSE stream
  const bytes = new TextEncoder().encode(
    'data: {"delta":"Xác suất có điều kiện"}\n\ndata: {"done":true,"cached":false}\n\n'
  );
  const splitAt = 24; // cắt giữa ký tự đa byte tiếng Việt
  const deltas = [];
  const streamed = await streamMentorResponse({
    endpoint: 'https://worker.example',
    payload: { question: 'P(A|B)?', assessmentMode: 'practice', stream: true },
    fetchImpl: async () =>
      new Response(
        new ReadableStream({
          start(c) {
            c.enqueue(bytes.slice(0, splitAt));
            c.enqueue(bytes.slice(splitAt));
            c.close();
          }
        }),
        { status: 200, headers: { 'Content-Type': 'text/event-stream' } }
      ),
    onDelta: (d) => deltas.push(d)
  });
  assert.equal(streamed.source, 'gemini');
  assert.equal(streamed.text, 'Xác suất có điều kiện');
  assert.equal(deltas.join(''), 'Xác suất có điều kiện');

  // 5. AbortController cancels cleanly without triggering offline fallback
  const ac = new AbortController();
  ac.abort();
  const aborted = await streamMentorResponse({
    endpoint: 'https://worker.example',
    payload: { question: 'Test abort', assessmentMode: 'practice' },
    signal: ac.signal,
    localFallback: () => ({ text: 'should not fallback on abort' })
  });
  assert.equal(aborted.aborted, true);
});
