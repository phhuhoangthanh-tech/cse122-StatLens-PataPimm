/** Máy tính biểu thức nhỏ, không dùng eval. Dấu phẩy là dấu thập phân, `;` ngăn đối số. */
import { studentTPDF } from '../distribution.js';
import { combinations, permutations } from '../lens-math.js';

/** Φ(z) bằng tích phân Simpson của mật độ chuẩn tắc. */
const phi = (z) => {
  const n = 2000;
  const h = Math.abs(z) / n;
  const f = (x) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const area = Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f(i * h)).reduce((s, v) => s + v, 0) * h / 3;
  return 0.5 + Math.sign(z) * Math.min(0.5, area);
};

const FUNCTIONS = { sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, abs: Math.abs, phi, C: combinations, A: permutations, t: studentTPDF };
const CONSTANTS = { pi: Math.PI, e: Math.E };
const LEVELS = [
  { '+': (a, b) => a + b, '-': (a, b) => a - b },
  { '*': (a, b) => a * b, '/': (a, b) => a / b }
];
const fail = () => { throw new Error('Biểu thức không hợp lệ.'); };

const ARITHMETIC = new Set(['sqrt', 'exp', 'ln', 'abs']);

/** `arithmeticOnly`: trong bài vận dụng độc lập, người học phải tự chọn công thức nên tắt C, A, phi, t. */
export function evaluateExpression(text, { arithmeticOnly = false } = {}) {
  const source = String(text).replace(/−/g, '-').replace(/[×·]/g, '*').replace(/(\d),(\d)/g, '$1.$2');
  if (!source.trim() || source.length > 200) fail();
  const tokens = source.match(/\d+(?:\.\d+)?|[A-Za-z]+|\S/g);
  let at = 0;
  const take = (expected) => (tokens[at++] === expected ? expected : fail());

  const binary = (level) => {
    if (level === LEVELS.length) return unary();
    const rest = (left) => {
      const op = LEVELS[level][tokens[at]];
      if (!op) return left;
      at += 1;
      return rest(op(left, binary(level + 1)));
    };
    return rest(binary(level + 1));
  };
  const unary = () => {
    if (tokens[at] === '-') { at += 1; return -unary(); }
    const base = atom();
    if (tokens[at] !== '^') return base;
    at += 1;
    return base ** unary();
  };
  const atom = () => {
    const token = tokens[at++];
    if (token === '(') { const value = binary(0); take(')'); return value; }
    if (/^\d/.test(token ?? '')) return Number(token);
    if (Object.hasOwn(CONSTANTS, token)) return CONSTANTS[token];
    if (!Object.hasOwn(FUNCTIONS, token)) return fail();
    if (arithmeticOnly && !ARITHMETIC.has(token)) throw new Error('Trong bước S chỉ dùng phép tính số học: hãy tự viết công thức thành phép tính.');
    take('(');
    const args = (collected) => {
      const next = [...collected, binary(0)];
      if (tokens[at] !== ';') return next;
      at += 1;
      return args(next);
    };
    const values = args([]);
    take(')');
    return FUNCTIONS[token](...values);
  };

  const result = binary(0);
  if (at !== tokens.length || !Number.isFinite(result)) fail();
  return result;
}
