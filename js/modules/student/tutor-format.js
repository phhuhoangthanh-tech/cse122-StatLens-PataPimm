/**
 * StatLens AI Chatbot — XSS-Safe Markdown + LaTeX Formatter (OWASP LLM05)
 * Mọi đầu ra từ LLM được xử lý như dữ liệu không đáng tin:
 * 1. Tách công thức $$...$$ và $...$ sang placeholder tạm.
 * 2. Thoát toàn bộ HTML (`escapeHtmlSafe`) trước khi áp dụng cú pháp Markdown allowlist.
 * 3. Lọc URL qua allowlist giao thức (chặn javascript:, data:, vbscript:).
 * 4. Khôi phục công thức thành phần tử `data-katex` sạch để KaTeX render 1 lần sau khi stream xong.
 */

export function escapeHtmlSafe(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeLinkUrl(url) {
  const raw = String(url || '').replace(/[\u0000-\u001F\s]+/g, '').trim();
  if (!raw) return '#';
  if (/^(https?:\/\/|#curriculum|#errordna|#quiz|#detective|#aitutor)/i.test(raw)) {
    return raw;
  }
  return '#';
}

function formatInline(escapedLine, mathTokens) {
  let out = escapedLine;

  // Mã nội tuyến `...`
  out = out.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  // In đậm **...**
  out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');

  // In nghiêng *...* (tránh đụng toán tử nhân có khoảng trắng)
  out = out.replace(/(^|[\s(])\*([^*\s][^*\n]*?)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');

  // Liên kết [label](url) — lọc nghiêm ngặt giao thức (url đã escape ở bước 2 nên không escape lần 2)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    const safeHref = sanitizeLinkUrl(href);
    if (safeHref === '#') return label;
    const targetAttr = /^https?:\/\//i.test(safeHref) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${safeHref}"${targetAttr}>${label}</a>`;
  });

  // Khôi phục token toán học đã tách
  out = out.replace(/@@MATH_TOKEN_(\d+)@@/g, (_m, idxStr) => {
    const token = mathTokens[Number(idxStr)];
    if (!token) return '';
    const safeTex = escapeHtmlSafe(token.tex);
    if (token.display) {
      return `<div class="side-formula" data-katex="${safeTex}" data-display="true">${safeTex}</div>`;
    }
    return `<span class="katex-inline" data-katex="${safeTex}">${safeTex}</span>`;
  });

  return out;
}

/**
 * Chuyển văn bản Markdown + LaTeX từ LLM sang HTML an toàn (zero raw HTML passthrough).
 */
export function formatSafeMentorMarkdown(rawText) {
  const input = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!input) return '';

  const mathTokens = [];
  const pushMath = (tex, display) => {
    const id = mathTokens.length;
    mathTokens.push({ tex: String(tex || '').trim(), display });
    return `@@MATH_TOKEN_${id}@@`;
  };

  // Bước 1: Tách khối $$...$$ và inline $...$ (không khớp số tiền như $100)
  let tokenized = input.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex) => `\n${pushMath(tex, true)}\n`);
  tokenized = tokenized.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (m, prefix, tex) => {
    const trimmed = tex.trim();
    if (!trimmed || /^\d+([.,]\d+)?$/.test(trimmed)) return m;
    return `${prefix}${pushMath(trimmed, false)}`;
  });

  // Bước 2: Thoát toàn bộ HTML trước khi dựng cấu trúc block
  const escaped = escapeHtmlSafe(tokenized);
  const lines = escaped.split('\n');
  const html = [];
  let listType = null; // 'ul' | 'ol'
  let paraLines = [];

  const flushPara = () => {
    if (!paraLines.length) return;
    const joined = paraLines.join('<br />');
    // Nếu cả đoạn chỉ có 1 block formula thì không bọc thẻ <p>
    if (/^@@MATH_TOKEN_\d+@@$/.test(paraLines[0]) && paraLines.length === 1) {
      html.push(formatInline(paraLines[0], mathTokens));
    } else {
      html.push(`<p>${formatInline(joined, mathTokens)}</p>`);
    }
    paraLines = [];
  };

  const closeList = () => {
    if (!listType) return;
    html.push(`</${listType}>`);
    listType = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      closeList();
      continue;
    }

    const ulMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (ulMatch) {
      flushPara();
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        html.push('<ul>');
      }
      html.push(`<li>${formatInline(ulMatch[1], mathTokens)}</li>`);
      continue;
    }

    const olMatch = /^\d+[.)]\s+(.+)$/.exec(line);
    if (olMatch) {
      flushPara();
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        html.push('<ol>');
      }
      html.push(`<li>${formatInline(olMatch[1], mathTokens)}</li>`);
      continue;
    }

    closeList();
    if (/^@@MATH_TOKEN_\d+@@$/.test(line)) {
      flushPara();
      html.push(formatInline(line, mathTokens));
      continue;
    }
    paraLines.push(line);
  }

  flushPara();
  closeList();
  return html.join('');
}
