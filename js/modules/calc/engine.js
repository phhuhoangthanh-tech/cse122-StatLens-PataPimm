/**
 * Lõi máy tính khoa học: tách từ → cây cú pháp → tính. Thuần, không DOM, không eval.
 * Cú pháp: dấu phẩy hoặc chấm là dấu thập phân; `;` ngăn đối số; % là chia 100; phải viết đủ dấu ×.
 * Ưu tiên từ thấp tới cao: + −  <  × ÷  <  dấu âm  <  nCr nPr  <  lũy thừa (từ phải sang)  <  ² ³ ⁻¹ ! %.
 * Mỗi giá trị là { v: số thực, q: [tử, mẫu] BigInt hoặc null }; còn q thì đổi được sang phân số chính xác.
 */
import { normalCDF, studentTPDF } from '../distribution.js';

export class CalcError extends Error {
  constructor(message, at = 0) {
    super(message);
    this.at = at;
  }
}
const fail = (message, at) => { throw new CalcError(message, at); };

const LIMITS = { length: 200, depth: 40, digits: 30 };

/* ---------- Số ---------- */
const big = (x) => (x < 0n ? -x : x);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const HUGE = 10n ** 40n;
const OVERFLOW = 'Kết quả quá lớn, vượt giới hạn của máy (khoảng 1,8 × 10^308).';
const real = (v) => (Number.isFinite(v) ? { v, q: null } : fail(OVERFLOW));
/** Thương của hai số nguyên lớn: bỏ bớt bit thấp khi riêng từng số đã vượt giới hạn của Number. */
function ratio(num, den) {
  const [a, b] = [num, den].map((x) => Math.max(0, big(x).toString(16).length * 4 - 1000));
  return (Number(num >> BigInt(a)) / Number(den >> BigInt(b))) * 2 ** (a - b);
}
function exact(n, d = 1n) {
  if (d < 0n) return exact(-n, -d);
  const g = gcd(big(n), d) || 1n;
  const [num, den] = [n / g, d / g];
  const v = ratio(num, den);
  if (!Number.isFinite(v)) fail(OVERFLOW);
  if (v === 0 && num !== 0n) fail('Kết quả quá sát 0, máy không biểu diễn được.');
  return { v, q: big(num) < HUGE && den < HUGE ? [num, den] : null };
}
const both = (a, b, onExact, onReal) => (a.q && b.q ? onExact(a.q, b.q) : real(onReal(a.v, b.v)));
/** Số nguyên dạng BigInt, hoặc null. */
const whole = (x) => (x.q ? (x.q[1] === 1n ? x.q[0] : null) : Number.isSafeInteger(x.v) ? BigInt(x.v) : null);

const product = (from, count) => Array.from({ length: count }, (_, i) => from - BigInt(i)).reduce((a, b) => a * b, 1n);

function power(a, b, at) {
  if (a.v === 0 && b.v <= 0) fail(b.v === 0 ? '0⁰ không xác định.' : 'Không chia được cho 0.', at);
  const n = whole(b);
  if (a.v < 0 && n === null) fail('Cơ số âm chỉ nâng lên được số mũ nguyên. Căn bậc lẻ của số âm: dùng ∛ hoặc ⁿ√.', at);
  if (a.q && n !== null && big(n) <= 400n) {
    const k = big(n);
    const [num, den] = [a.q[0] ** k, a.q[1] ** k];
    return n < 0n ? exact(den, num) : exact(num, den);
  }
  return real(a.v ** b.v);
}

function root(degree, a, at) {
  const n = whole(degree);
  if (n === null || n < 1n || n > 1000n) fail('Bậc của căn phải là số nguyên từ 1 đến 1000.', at);
  if (a.v < 0 && n % 2n === 0n) fail('Căn bậc chẵn của số âm không có trong tập số thực.', at);
  const k = Number(n);
  const v = Math.sign(a.v) * (k === 2 ? Math.sqrt(Math.abs(a.v)) : k === 3 ? Math.cbrt(Math.abs(a.v)) : Math.abs(a.v) ** (1 / k));
  // Tử và mẫu cùng là lũy thừa đúng bậc thì giữ dạng chính xác.
  const parts = a.q?.map((part) => BigInt(Math.round(Math.sign(Number(part)) * Math.abs(Number(part)) ** (1 / k))));
  return parts && parts.every((p, i) => p ** n === a.q[i]) ? exact(parts[0], parts[1]) : real(v);
}

const countArgs = (name, n, r, at) => {
  const [N, R] = [whole(n), whole(r)];
  if (N === null || R === null || N < 0n || R < 0n) fail(`${name} cần n và r là số nguyên không âm.`, at);
  if (R > N) fail(`${name} cần r ≤ n: không chọn được ${R} phần tử từ ${N}.`, at);
  return [N, R];
};
// Quá các ngưỡng này kết quả chắc chắn vượt 1,8 × 10³⁰⁸, nên báo tràn mà không phải nhân.
const permute = (n, r, at) => {
  const [N, R] = countArgs('nPr', n, r, at);
  if (R > 170n) fail(OVERFLOW, at);
  return exact(product(N, Number(R)));
};
const choose = (n, r, at) => {
  const [N, R] = countArgs('nCr', n, r, at);
  const k = R < N - R ? R : N - R;
  if (k > 1100n) fail(OVERFLOW, at);
  return exact(product(N, Number(k)) / product(k, Number(k)));
};
const factorial = (a, at) => {
  const n = whole(a);
  if (n === null || n < 0n) fail('Giai thừa cần số nguyên không âm.', at);
  if (n > 170n) fail(OVERFLOW, at);
  return exact(product(n, Number(n)));
};
const divide = (a, b, at) => {
  if (b.v === 0) fail('Không chia được cho 0.', at);
  return both(a, b, ([n, d], [m, e]) => exact(n * e, d * m), (x, y) => x / y);
};

/* ---------- Góc ---------- */
const toRad = (a, angle) => (angle === 'DEG' ? (a.v * Math.PI) / 180 : a.v);
const tidy = (v) => (Math.abs(v) < 1e-15 ? 0 : v);
/** Bội của 90° cho đúng −1, 0, 1 thay vì 6e−17. */
const quarter = (a, angle) => {
  const turns = angle === 'DEG' ? a.v / 90 : NaN;
  return Number.isSafeInteger(turns) ? ((turns % 4) + 4) % 4 : null;
};
const sine = (a, angle) => { const k = quarter(a, angle); return k === null ? tidy(Math.sin(toRad(a, angle))) : [0, 1, 0, -1][k]; };
const cosine = (a, angle) => { const k = quarter(a, angle); return k === null ? tidy(Math.cos(toRad(a, angle))) : [1, 0, -1, 0][k]; };
const inverse = (fn, inside) => (a, { angle }, at) => {
  if (!inside(a.v)) fail('Hàm ngược của sin và cos chỉ nhận số từ −1 đến 1.', at);
  return real(angle === 'DEG' ? (fn(a.v) * 180) / Math.PI : fn(a.v));
};
const unit = (v) => v >= -1 && v <= 1;
const positive = (fn, name) => (a, _env, at) => {
  if (a.v <= 0) fail(`${name} chỉ nhận số dương.`, at);
  return real(fn(a.v));
};
const integerDf = (nu, at) => { if (!(nu.v > 0)) fail('Bậc tự do phải là số dương.', at); return nu.v; };

/** tên → [số đối số, hàm (…đối số, môi trường, vị trí)] */
const FUNCTIONS = {
  '√': [1, (a, _e, at) => root(exact(2n), a, at)],
  '∛': [1, (a, _e, at) => root(exact(3n), a, at)],
  'ⁿ√': [2, (n, a, _e, at) => root(n, a, at)],
  abs: [1, (a) => (a.v < 0 ? negate(a) : a)],
  ln: [1, positive(Math.log, 'ln')],
  log: [1, positive(Math.log10, 'log')],
  exp: [1, (a) => real(Math.exp(a.v))],
  sin: [1, (a, { angle }) => real(sine(a, angle))],
  cos: [1, (a, { angle }) => real(cosine(a, angle))],
  tan: [1, (a, { angle }, at) => {
    const c = cosine(a, angle);
    if (c === 0) fail(`tan không xác định tại góc này (${angle === 'DEG' ? '90° + k·180°' : 'π/2 + kπ'}).`, at);
    return real(tidy(sine(a, angle) / c));
  }],
  'sin⁻¹': [1, inverse(Math.asin, unit)],
  'cos⁻¹': [1, inverse(Math.acos, unit)],
  'tan⁻¹': [1, inverse(Math.atan, () => true)],
  C: [2, (n, r, _e, at) => choose(n, r, at)],
  P: [2, (n, r, _e, at) => permute(n, r, at)],
  'Φ': [1, (z) => real(normalCDF(z.v))],
  t: [2, (x, nu, _e, at) => real(studentTPDF(x.v, integerDf(nu, at)))]
};
const ALIASES = {
  sqrt: '√', can: '√', cbrt: '∛', root: 'ⁿ√', phi: 'Φ', A: 'P', asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹',
  arcsin: 'sin⁻¹', arccos: 'cos⁻¹', arctan: 'tan⁻¹', pi: 'π', ans: 'Ans', ANS: 'Ans', M: 'M'
};
const CONSTANTS = { 'π': () => real(Math.PI), e: () => real(Math.E), Ans: (env) => env.ans, M: (env) => env.memory };
const negate = (a) => (a.q ? { v: -a.v, q: [-a.q[0], a.q[1]] } : real(-a.v));

/* ---------- Tách từ ---------- */
const NUMBER = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:E[-+−]?\d+)?/;
const WORD = /^(?:(?:sin|cos|tan)⁻¹|ⁿ√|[A-Za-zΦπ]+|√|∛)/;
const SYMBOL = { '*': '×', '·': '×', '/': '÷', ':': '÷', '-': '−', '–': '−' };

export function tokenize(source) {
  const text = String(source ?? '');
  if (!text.trim()) fail('Chưa có phép tính.', 0);
  if (text.length > LIMITS.length) fail(`Biểu thức dài quá ${LIMITS.length} ký tự.`, LIMITS.length);
  const read = (at, tokens) => {
    if (at >= text.length) return tokens;
    const rest = text.slice(at);
    if (/^\s/.test(rest)) return read(at + 1, tokens);
    const number = NUMBER.exec(rest)?.[0];
    if (number) {
      const next = rest[number.length] ?? '';
      if (/[.,]/.test(next)) fail('Số có hai dấu phẩy hoặc chấm nên chưa rõ. Chỉ dùng một dấu thập phân, không viết dấu phân cách hàng nghìn; dùng ; để ngăn đối số.', at + number.length);
      if (number.replace(/\D/g, '').length > LIMITS.digits) fail(`Số có quá ${LIMITS.digits} chữ số.`, at);
      return read(at + number.length, [...tokens, { type: 'num', text: number, at }]);
    }
    const word = WORD.exec(rest)?.[0];
    if (word) return read(at + word.length, [...tokens, { type: 'name', text: Object.hasOwn(ALIASES, word) ? ALIASES[word] : word, at }]);
    const sign = SYMBOL[text[at]] ?? text[at];
    if (sign === '⁻' && text[at + 1] === '¹') return read(at + 2, [...tokens, { type: 'post', text: '⁻¹', at }]);
    if ('²³!%'.includes(sign)) return read(at + 1, [...tokens, { type: 'post', text: sign, at }]);
    if ('+−×÷^();'.includes(sign)) return read(at + 1, [...tokens, { type: 'op', text: sign, at }]);
    return fail(/[.,]/.test(sign) ? 'Dấu thập phân phải có chữ số theo sau.' : `Không hiểu ký tự “${sign}”.`, at);
  };
  return read(0, []);
}

/** Số viết ra → giá trị chính xác. */
function literal(text) {
  const [mantissa, exponent = '0'] = text.replace(',', '.').replace('−', '-').split('E');
  const [int, frac = ''] = mantissa.split('.');
  const shift = Number(exponent) - frac.length;
  if (Math.abs(shift) > 400) return real(Number(`${mantissa}e${exponent}`));
  const digits = BigInt(int + frac);
  return shift >= 0 ? exact(digits * 10n ** BigInt(shift)) : exact(digits, 10n ** BigInt(-shift));
}

/* ---------- Cú pháp ---------- */
const LEVELS = [
  { '+': (a, b) => both(a, b, ([n, d], [m, e]) => exact(n * e + m * d, d * e), (x, y) => x + y), '−': (a, b) => both(a, b, ([n, d], [m, e]) => exact(n * e - m * d, d * e), (x, y) => x - y) },
  { '×': (a, b) => both(a, b, ([n, d], [m, e]) => exact(n * m, d * e), (x, y) => x * y), '÷': divide }
];
const POSTFIX = {
  '²': (a, at) => power(a, exact(2n), at),
  '³': (a, at) => power(a, exact(3n), at),
  '⁻¹': (a, at) => divide(exact(1n), a, at),
  '!': factorial,
  '%': (a) => divide(a, exact(100n), 0)
};

/** Cây: hàm nhận môi trường { ans, memory, angle } và trả giá trị. */
export function parse(source) {
  const tokens = tokenize(source);
  const end = String(source).length;
  let i = 0;
  const peek = (text) => tokens[i]?.text === text && tokens[i].type !== 'num';
  const where = () => tokens[i]?.at ?? end;
  const deeper = (depth) => (depth > LIMITS.depth ? fail(`Quá ${LIMITS.depth} lớp lồng nhau.`, where()) : depth + 1);

  const binary = (level, depth) => {
    if (level === LEVELS.length) return unary(depth);
    const rest = (left) => {
      const token = tokens[i];
      const op = token?.type === 'op' ? LEVELS[level][token.text] : null;
      if (!op) return left;
      i += 1;
      const right = binary(level + 1, depth);
      return rest((env) => op(left(env), right(env), token.at));
    };
    return rest(binary(level + 1, depth));
  };
  const unary = (depth) => {
    if (peek('−')) { i += 1; const inner = unary(deeper(depth)); return (env) => negate(inner(env)); }
    if (peek('+')) { i += 1; return unary(deeper(depth)); }
    return counting(depth);
  };
  /** 5C2, 5P2: chỉ là phép toán khi đứng sau một giá trị. */
  const counting = (depth) => {
    const left = raised(depth);
    if (!peek('C') && !peek('P')) return left;
    const { text, at } = tokens[i];
    i += 1;
    const right = raised(depth);
    if (peek('C') || peek('P')) fail('Hai phép đếm liền nhau: hãy thêm ngoặc.', where());
    return (env) => (text === 'C' ? choose : permute)(left(env), right(env), at);
  };
  const raised = (depth) => {
    const base = postfix(depth);
    if (!peek('^')) return base;
    const { at } = tokens[i];
    i += 1;
    const next = deeper(depth);
    const signed = () => {
      if (!peek('−')) return raised(next);
      i += 1;
      const inner = raised(next);
      return (env) => negate(inner(env));
    };
    const exponent = signed();
    return (env) => power(base(env), exponent(env), at);
  };
  const postfix = (depth) => {
    const wrap = (inner) => {
      const token = tokens[i];
      if (token?.type !== 'post') return inner;
      i += 1;
      if (token.text === '!' && peek('!')) fail('“!!” chưa rõ nghĩa. Nếu muốn giai thừa hai lần, viết (3!)!.', where());
      return wrap((env) => POSTFIX[token.text](inner(env), token.at));
    };
    return wrap(atom(depth));
  };
  const closing = (openAt) => {
    if (!peek(')')) fail(tokens[i] ? `Cần dấu ) hoặc phép tính trước “${tokens[i].text}”.` : 'Thiếu dấu ) đóng ngoặc.', tokens[i] ? where() : openAt);
    i += 1;
  };
  const atom = (depth) => {
    const token = tokens[i];
    if (!token) return fail('Biểu thức chưa xong: còn thiếu một số ở cuối.', end);
    i += 1;
    if (token.type === 'num') { const value = literal(token.text); return () => value; }
    if (token.text === '(' ) { const inner = binary(0, deeper(depth)); closing(token.at); return inner; }
    if (token.type !== 'name') return fail(token.text === ')' ? 'Dư dấu ) hoặc trong ngoặc còn trống.' : `Thiếu số trước “${token.text}”.`, token.at);
    if (Object.hasOwn(CONSTANTS, token.text)) return CONSTANTS[token.text];
    if (!Object.hasOwn(FUNCTIONS, token.text)) return fail(`Không có hàm hay hằng số tên “${token.text}”.`, token.at);
    const [arity, run] = FUNCTIONS[token.text];
    if (!peek('(')) fail(`Viết đối số của ${token.text} trong ngoặc, ví dụ ${token.text}(${arity === 2 ? '5;2' : '9'}).`, token.at);
    const openAt = where();
    i += 1;
    const args = (list) => {
      const next = [...list, binary(0, deeper(depth))];
      if (!peek(';')) return next;
      i += 1;
      return args(next);
    };
    const list = args([]);
    closing(openAt);
    if (list.length !== arity) fail(`${token.text} cần ${arity} đối số${arity === 2 ? ', ngăn bằng dấu ;' : ''}.`, token.at);
    return (env) => run(...list.map((arg) => arg(env)), env, token.at);
  };

  const tree = binary(0, 0);
  if (tokens[i]) fail(tokens[i].text === ')' ? 'Dư dấu ).' : tokens[i].text === ';' ? 'Dấu ; chỉ dùng để ngăn đối số của hàm.' : `Thiếu phép tính trước “${tokens[i].text}”. Hãy viết đủ dấu ×.`, where());
  return tree;
}

export const ZERO = exact(0n);
/** @returns {{ v: number, q: [bigint, bigint] | null }} */
export function evaluate(source, { ans = ZERO, memory = ZERO, angle = 'DEG' } = {}) {
  return parse(source)({ ans, memory, angle });
}

/* ---------- Định dạng và lưu trữ ---------- */
const comma = (text) => text.replace('-', '−').replace('.', ',');
/** Hiển thị tối đa `digits` chữ số có nghĩa; số rất lớn hoặc rất nhỏ dùng E. */
export function formatNumber(v, digits = 10) {
  if (!Number.isFinite(v)) return 'không xác định';
  if (v === 0) return '0';
  const size = Math.abs(v);
  const text = size >= 1e12 || size < 1e-6 ? v.toExponential(digits - 1).replace(/\.?0+e/, 'e').replace('e+', 'E').replace('e-', 'E-') : String(Number(v.toPrecision(digits)));
  return comma(text).replace('E-', 'E−');
}
/** Dạng phân số chính xác, rỗng nếu là số nguyên hoặc không biểu diễn được. */
export const formatFraction = (x) => (x.q && x.q[1] !== 1n && x.q[1] < 1000000000n ? `${String(x.q[0]).replace('-', '−')}/${x.q[1]}` : '');
/** Số đủ mọi chữ số để dùng lại trong biểu thức, không làm tròn. */
export const fullText = (v) => {
  const text = comma(String(Math.abs(v))).replace('e+', 'E').replace('e', 'E');
  return v < 0 ? `(−${text})` : text;
};
export const pack = (x) => ({ v: x.v, ...(x.q ? { q: x.q.map(String) } : {}) });
export const unpack = (x) => {
  if (!Number.isFinite(x?.v)) return ZERO;
  try { return x.q ? exact(BigInt(x.q[0]), BigInt(x.q[1])) : real(x.v); } catch { return real(x.v); }
};
export const fromNumber = real;
