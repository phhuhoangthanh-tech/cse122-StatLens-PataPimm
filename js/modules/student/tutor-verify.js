/**
 * Kiểm số trong câu trả lời của dịch vụ AI trước khi hiện. Mô hình không phải nguồn đáp án:
 * số nào bộ tính và giáo trình không có thì bỏ cả câu trả lời và dùng hướng dẫn có sẵn.
 * shortcut: chỉ bắt số lạ, phép tính sai và xác suất ngoài miền; lý giải sai mà số đúng thì không bắt được, cần người chấm.
 */
const NUMBER = /\d{1,3}(?:\.\d{3})+(?!\d)|\d+(?:[.,]\d+)?/g;
const toNumber = (token) => Number(/^\d{1,3}(\.\d{3})+$/.test(token) ? token.replace(/\./g, '') : token.replace(',', '.'));
const decimals = (token) => (/^\d{1,3}(\.\d{3})+$/.test(token) ? 0 : (token.split(/[.,]/)[1] || '').length);
export const numbersIn = (text) => (String(text).match(NUMBER) || []).map(toNumber);

/** Đúng nếu `token` là `value` làm tròn tới số chữ số mà `token` viết ra. */
const rounds = (token, value) => Math.abs(toNumber(token) - value) <= 0.5 / 10 ** decimals(token) + 1e-9;

/** Bỏ ký hiệu LaTeX để đọc được phép tính. */
const flatten = (text) => String(text)
  .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
  .replace(/\\(times|cdot)/g, '×').replace(/\\div/g, '÷').replace(/\\(left|right|,|;|!)/g, '')
  .replace(/\\%/g, '%').replace(/\{,\}/g, ',').replace(/[−–]/g, '-');

const CHAIN = /(?:\(?\d+(?:[.,]\d+)?\)?\s*[-+×x*÷:/]\s*)+\(?\d+(?:[.,]\d+)?\)?\s*=\s*\d+(?:[.,]\d+)?%?/g;

/** Tính biểu thức chỉ gồm số, ngoặc và bốn phép, theo đúng thứ tự ưu tiên. */
export function evaluate(expression) {
  const tokens = expression.match(/\d+(?:[.,]\d+)?|[-+×x*÷:/()]/g) || [];
  let at = 0;
  const factor = () => {
    const token = tokens[at++];
    if (token === '(') { const inner = sum(); at += 1; return inner; }
    return token === '-' ? -factor() : toNumber(token ?? 'x');
  };
  const product = () => {
    let value = factor();
    while (/^[×x*÷:/]$/.test(tokens[at])) value = /^[×x*]$/.test(tokens[at++]) ? value * factor() : value / factor();
    return value;
  };
  const sum = () => {
    let value = product();
    while (/^[-+]$/.test(tokens[at])) value = tokens[at++] === '+' ? value + product() : value - product();
    return value;
  };
  return sum();
}

/**
 * @param facts các đoạn chữ đã được phép: đề, dữ kiện đang xem, nội dung bài, câu hỏi
 * @returns {{ok: boolean, problems: string[]}}
 */
export function verifyAnswer(text, facts = []) {
  const flat = flatten(text);
  const known = numbersIn(flatten(facts.join(' ')));
  const problems = [];
  const derived = [];
  (flat.match(CHAIN) || []).forEach((chain) => {
    const [left, right] = chain.split('=').map((s) => s.trim());
    const result = evaluate(left);
    const token = right.replace('%', '');
    if (!rounds(token, right.endsWith('%') ? result * 100 : result)) problems.push(`Phép tính sai: ${chain}`);
    else if (numbersIn(left).every((n) => known.includes(n) || derived.includes(n) || n === 100 || n === 1)) derived.push(toNumber(token), result);
  });
  const values = [...known, ...derived];
  (flat.replace(/^\s*\d+[.)]\s/gm, '').match(NUMBER) || []).forEach((token) => {
    const n = toNumber(token);
    // 0, 1, 100 là mốc của xác suất và phần trăm.
    if (![0, 1, 100].includes(n) && !values.some((v) => rounds(token, v) || rounds(token, v * 100) || rounds(token, v / 100))) problems.push(`Số không có căn cứ: ${token}`);
  });
  if (/P\s*\([^)]*\)\s*=\s*-\d/.test(flat) || [...flat.matchAll(/P\s*\([^)]*\)\s*=\s*(\d+(?:[.,]\d+)?)(%?)/g)].some(([, v, pct]) => toNumber(v) > (pct ? 100 : 1))) {
    problems.push('Xác suất ngoài khoảng cho phép');
  }
  return { ok: !problems.length, problems };
}
