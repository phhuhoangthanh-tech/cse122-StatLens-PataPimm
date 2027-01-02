/**
 * Bài 1.2: đọc phép tính, con số và tên đại lượng người học viết ra, rồi chỉ đúng chỗ lệch.
 * Hàm thuần, không gọi AI, không chấm điểm, không ghi Error DNA. Số lấy từ bộ tính của thí nghiệm đang mở.
 * shortcut: nhận theo mẫu câu và dạng phép tính; câu lạ thì trả null hoặc hỏi lại. Chỉ dùng cho hai danh sách chồng nhau.
 */
import { evaluate } from '../student/tutor-verify.js';

export const clubs = ({ N = 60, a = 30, b = 25, j }) => ({
  N, a, b, j, both: j, lists: a + b, onlyA: a - j, onlyB: b - j, union: a + b - j, one: a + b - 2 * j, none: N - (a + b - j), notBoth: N - j
});
/** Đọc cả ba tổng từ bốn vùng mà bộ tính trả về: hai dòng đầu là hai vùng riêng. */
export const clubsOf = (view) => {
  const j = view?.params?.j ?? 12;
  const rest = view?.rows?.find(([label]) => label === 'Ngoài cả hai')?.[1];
  if (rest === undefined) return clubs({ j });
  const [[, onlyA], [, onlyB]] = view.rows;
  return clubs({ N: onlyA + onlyB + j + rest, a: onlyA + j, b: onlyB + j, j });
};

/* ---------- Chuẩn hóa câu chữ ---------- */

const THING = '(?=lan\\b|clb\\b|cau lac bo\\b|danh sach\\b|nhom\\b|ben\\b|vong\\b)';
const flat = (s) => String(s).normalize('NFC').toLowerCase().replace(/dùng/g, 'xài') // “dùng một” không phải “đúng một”
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[−–]/g, '-').replace(/[×*]/g, 'x').replace(/\s+/g, ' ').trim()
  .replace(/\b(ko|k|hok)\b/g, 'khong').replace(/\bvs\b/g, 'voi').replace(/\b(dc|dk)\b/g, 'duoc').replace(/cong thuc|thanh cong/g, 'ct')
  .replace(/\bca 2\b/g, 'ca hai').replace(/\bit nhat 1\b/g, 'it nhat mot')
  .replace(/\b(dung|chi(?: (?:tham gia|vao|o|thuoc|co))?) 1\b/g, '$1 mot')
  .replace(new RegExp(`\\b2 ${THING}`, 'g'), 'hai ').replace(new RegExp(`\\b1 ${THING}`, 'g'), 'mot ');
/** “cộng 30 với 25”, “30 cộng 25 rồi trừ 20” → phép tính bằng ký hiệu. */
const symbols = (t) => t
  .replace(/\b(?:cong|gop|tong(?: cua)?) (\d+) (?:voi|va|them|cho|cong) (\d+)/g, '$1 + $2')
  .replace(/\b(?:tru|bot) (\d+) (?:khoi|tu) (\d+)/g, '$2 - $1')
  .replace(/(\d) (?:cong|them)(?: (?:voi|them))? (?=\d)/g, '$1 + ')
  .replace(/(\d),?(?: (?:roi|xong))? (?:tru|bot)(?: di)? (?=\d)/g, '$1 - ')
  .replace(/(\d) nhan(?: voi)? (?=\d)/g, '$1 x ')
  .replace(/- ?(\d+) hai lan/g, '- $1 - $1');

/* ---------- Phép tính ---------- */

const CALC = /\d+(?:\s*[-+x]\s*\d+)+/g;
const termsOf = (sum) => [...sum.replace(/\s/g, '').matchAll(/([-+]?)(\d+(?:x\d+)*)/g)].flatMap(([, sign, body]) => {
  const [n, times = 1, ...more] = body.split('x').map(Number).sort((x, y) => y - x);
  const s = sign === '-' ? -1 : 1;
  return !more.length && times <= 3 ? Array(times).fill(s * n) : [s * evaluate(body)];
});
/** Phép tính cuối cùng trong câu và kết quả người học ghi sau nó. Tính hai bước rồi “cộng lại” thì gộp các bước. */
function calcIn(text) {
  const t = symbols(text);
  const all = [...t.matchAll(CALC)];
  if (!all.length) return null;
  const joined = all.length > 1 && /\bcong (?:lai|vao|het|chung)\b/.exec(t);
  const last = all.at(-1);
  const sum = joined ? all.map((m) => m[0]).join(' + ') : last[0];
  const rest = t.slice(joined ? joined.index + joined[0].length : last.index + last[0].length);
  const stated = rest.match(/^\s*(?:=|ra|bang|duoc|con|thanh|la)\s*(?:la\s*)?(\d+)/);
  const terms = termsOf(sum);
  return { shown: sum.replace(/\s*([-+x])\s*/g, ' $1 ').replace(/-/g, '−').replace(/x/g, '×'), value: terms.reduce((s, n) => s + n, 0), stated: stated ? Number(stated[1]) : null, terms };
}
/** Làm theo lời mà không viết đủ phép tính: “30 bạn AI và 25 bạn Web thành 55”, “trừ 20 hai lần”, “không trừ 20”, “bỏ hẳn 20 bạn đó”. */
function calcFromWords(t, { a, b, j, lists }) {
  const list = numbersAt(t).map(({ n }) => n);
  const made = (shown, terms) => ({ shown, terms, stated: null, said: true, value: terms.reduce((s, n) => s + n, 0) });
  if (list.length === 3 && key(list) === key([a, b, lists])) return made(`${a} + ${b}`, [a, b]);
  if (list.length !== 1 || list[0] !== j || !j) return null;
  if (/\b(?:tru|bot)(?: di)? \d+(?: ban)? hai lan/.test(t) || /(?:bo|loai|gach)(?: (?:han|het|luon|di|ra))* \d+|\d+ ban.*(?:khong (?:can )?tinh|bo (?:han|het|luon|ra))/.test(t)) return made(`${lists} − ${j} − ${j}`, [lists, -j, -j]);
  return /khong (?:can |phai )?(?:tru|bot)(?: di)? \d+/.test(t) ? made(`${a} + ${b}`, [a, b]) : null;
}

const key = (terms) => terms.filter(Boolean).sort((x, y) => x - y).join();
/** Mỗi đại lượng có thể được tính bằng những phép nào. */
const FORMS = ({ N, a, b, j, lists, onlyA, onlyB, union, one, none }) => [
  ['lists', [a, b]],
  ['union', [a, b, -j]], ['union', [lists, -j]], ['union', [onlyA, onlyB, j]], ['union', [onlyA, b]], ['union', [a, onlyB]], ['union', [one, j]], ['union', [N, -none]],
  ['one', [a, b, -j, -j]], ['one', [lists, -j, -j]], ['one', [onlyA, onlyB]], ['one', [union, -j]],
  ['none', [N, -union]], ['none', [N, -a, -b, j]], ['none', [N, -lists, j]], ['none', [N, -onlyA, -onlyB, -j]],
  ['overcut', [N, -a, -b]], ['overcut', [N, -lists]], ['notBoth', [N, -j]], ['onlyA', [a, -j]], ['onlyB', [b, -j]]
];
const meanings = (terms, c) => [...new Set(FORMS(c).filter(([, form]) => key(form) === key(terms)).map(([name]) => name))];

/* ---------- Tên đại lượng ---------- */

const LABELS = [
  ['notBoth', /khong (?:dong thoi|cung luc)(?: (?:o|thuoc|vao|tham gia))?(?: ca hai)?|khong (?:o |thuoc |vao |tham gia )?ca hai (?:cung luc|dong thoi)/],
  ['unclear', /khong (?:o |thuoc |vao |tham gia )?ca hai/],
  ['none', /khong (?:o |thuoc |vao |tham gia |co )?(?:mot )?(?:clb|cau lac bo|nhom|ben|danh sach) nao|(?:ben )?ngoai (?:ca )?hai|khong tham gia gi/],
  ['one', /dung mot(?: (?:clb|cau lac bo|nhom|ben))?|(?:chi|duy nhat) (?:tham gia |o |vao |thuoc |co )?mot (?:clb|cau lac bo|nhom|ben)/],
  ['union', /it nhat mot(?: (?:clb|cau lac bo|nhom|ben))?|(?<!\b(?:truong|tong|phu|ket) )\bhop\b(?! (?:ly|le))|a (?:∪|hoac) b|∪/],
  ['onlyA', /chi (?:o |vao |tham gia |co )?(?:clb |cau lac bo )?ai\b|rieng ai\b/],
  ['onlyB', /chi (?:o |vao |tham gia |co )?(?:clb |cau lac bo )?web\b|rieng web\b/],
  ['lists', /(?:so )?luot(?: (?:ten|dang ky))?|dang ky|(?:so|cai) ten\b/],
  ['both', /ca hai|\bgiao\b(?! (?:dien|vien))|\bchung\b|∩/]
];
/** Các đại lượng được gọi tên, theo thứ tự xuất hiện; mỗi chữ chỉ tính cho một tên. */
function labelsIn(text) {
  let rest = text;
  return LABELS.flatMap(([name, re]) => [...rest.matchAll(new RegExp(re, 'g'))].map((m) => {
    rest = rest.slice(0, m.index) + '_'.repeat(m[0].length) + rest.slice(m.index + m[0].length);
    return { name, at: m.index, end: m.index + m[0].length };
  })).sort((x, y) => x.at - y.at);
}
const targetsOf = (labels) => [...new Set(labels.map((l) => l.name).filter((n) => n !== 'both'))];

/** Đang nói về nhóm nào: lần gần nhất người học gọi tên một nhóm. Gọi nhiều nhóm một lúc thì coi như chưa rõ. */
export function topicOf(questions) {
  for (const q of [...questions].reverse().slice(0, 4)) {
    const named = targetsOf(labelsIn(flat(q)));
    if (named.length) return named.length === 1 && !['lists', 'unclear'].includes(named[0]) ? named[0] : '';
  }
  return '';
}

const NAME = {
  lists: 'số lượt tên trên hai danh sách', union: 'số bạn ở ít nhất một CLB', one: 'số bạn ở đúng một CLB', none: 'số bạn không ở CLB nào',
  notBoth: 'số bạn không đồng thời ở cả hai CLB', both: 'số bạn ở cả hai CLB', onlyA: 'số bạn chỉ ở CLB AI', onlyB: 'số bạn chỉ ở CLB Web'
};
const SHORT = { union: 'ít nhất một CLB', one: 'đúng một CLB', none: 'không CLB nào', notBoth: 'không đồng thời ở cả hai', lists: 'lượt tên' };
const HOW = (c) => ({
  lists: `${c.a} + ${c.b} = ${c.lists}`, union: `${c.a} + ${c.b} − ${c.j} = ${c.union}`, one: `${c.onlyA} + ${c.onlyB} = ${c.one}`, none: `${c.N} − ${c.union} = ${c.none}`,
  notBoth: `${c.N} − ${c.j} = ${c.notBoth}`, both: `${c.j}`, onlyA: `${c.a} − ${c.j} = ${c.onlyA}`, onlyB: `${c.b} − ${c.j} = ${c.onlyB}`
});

/** Dòng dữ kiện có nhãn gửi kèm cho AI, để nó không phải tự suy ra. */
export const clubFacts = (view) => {
  const c = clubsOf(view);
  return `Lớp ${c.N}; lượt tên: ${c.lists}; ${['union', 'one', 'none', 'notBoth'].map((k) => `${SHORT[k]}: ${c[k]}`).join('; ')}.`;
};

/* ---------- Lời giải thích ---------- */

const PROBE = [['probe', 'Kiểm tra bằng câu nhỏ']];
const TWICE = { pending: 'twice', actions: [['twice:2', 'Hai lần'], ['twice:1', 'Một lần']] };
const twiceCounted = (c) => `${c.j} bạn đã được đếm trong cả hai danh sách nên mỗi bạn ấy bị tính hai lần.`;
const lines = (c, names) => names.map((k) => `${NAME[k][0].toUpperCase()}${NAME[k].slice(1)}: ${HOW(c)[k]}`);

/** Người học lấy `got` cho câu hỏi về `want`: vì sao lệch. */
const WHY = {
  'lists>union': (c) => `${c.lists} là số lượt tên. ${twiceCounted(c)} Bớt đi một lần cho mỗi bạn: ${c.lists} − ${c.j} = ${c.union} bạn ở ít nhất một CLB.`,
  'lists>one': (c) => `${c.lists} là số lượt tên. ${twiceCounted(c)} Mà các bạn này ở hai CLB chứ không phải đúng một, nên bỏ hẳn: lấy ${c.onlyA} bạn riêng AI và ${c.onlyB} bạn riêng Web, tức ${c.one} bạn.`,
  'lists>none': (c) => `${c.lists} là số lượt tên. ${twiceCounted(c)} Số người thật ở ít nhất một CLB là ${c.union}. Không CLB nào là phần còn lại của lớp: ${HOW(c).none} bạn.`,
  'union>one': (c) => `${c.union} là số bạn ở ít nhất một CLB, trong đó vẫn còn ${c.j} bạn ở cả hai. Đúng một CLB thì bỏ hẳn các bạn này: ${c.union} − ${c.j} = ${c.one} bạn.`,
  'one>union': (c) => `Bạn đã trừ ${c.j} bạn ở cả hai đến hai lần, nên các bạn này mất hẳn khỏi kết quả. Nhưng bạn ở cả hai CLB vẫn là ở ít nhất một CLB. Chỉ trừ một lần: ${HOW(c).union} bạn.`,
  'notBoth>none': (c) => `${c.N} − ${c.j} = ${c.notBoth} mới bỏ ${c.j} bạn ở cả hai, tức là số bạn không đồng thời ở cả hai CLB. Trong đó vẫn còn ${c.one} bạn ở đúng một CLB. Không CLB nào: ${HOW(c).none} bạn.`,
  'none>notBoth': (c) => `${c.none} là số bạn không ở CLB nào. Các bạn chỉ ở một CLB cũng không đồng thời ở cả hai, nên phải tính thêm: ${HOW(c).notBoth} bạn.`,
  'overcut>none': (c) => `Khi trừ ${c.a} rồi trừ ${c.b}, mỗi bạn trong ${c.j} bạn ở cả hai bị trừ hai lần. Trừ số người thật thôi: ${HOW(c).none} bạn.`
};
const mismatch = (got, want, c) => WHY[`${got}>${want}`]?.(c) ?? `${HOW(c)[got] ?? ''} là ${NAME[got]}, còn câu hỏi cần ${NAME[want]}: ${HOW(c)[want]}.`;

function aboutLists(c, { asked, topic, everyone, hint }) {
  if (asked === 'lists') {
    return { text: `Đúng, ${c.lists} là số lượt tên (lượt đăng ký): ${HOW(c).lists}. Con số này không đổi dù có bao nhiêu tên trùng. ${c.j ? `Còn đếm theo người thì ${c.j} bạn ở cả hai chỉ tính một lần, nên chỉ có ${c.union} người ở ít nhất một CLB.` : `Chưa ai ở cả hai CLB nên đây cũng là ${c.union} người.`}` };
  }
  if (!c.j && !['none', 'notBoth'].includes(asked)) {
    return { text: `Đúng. Chưa có bạn nào ở cả hai CLB nên không tên nào bị lặp: ${c.lists} lượt tên cũng là ${c.union} bạn ở ít nhất một CLB và là ${c.one} bạn ở đúng một CLB.${everyone}` };
  }
  if (hint) return { text: `Phép cộng ${HOW(c).lists} không sai về số học. Thử nghĩ xem nó đang đếm gì: Một bạn đứng ở vùng chồng nhau xuất hiện mấy lần trong hai danh sách?`, ...TWICE };
  if (asked) return { text: `${mismatch('lists', asked, c)}${everyone}`, detail: lines(c, [...new Set(['lists', 'union', asked])]), actions: PROBE };
  const before = (k) => (topic === k ? ' như câu trước' : '');
  return {
    text: `${c.lists} là số lượt tên. ${twiceCounted(c)}\n\nNếu hỏi ít nhất một CLB${before('union')} thì còn ${c.lists} − ${c.j} = ${c.union} bạn. Nếu hỏi đúng một CLB${before('one')}, chỉ lấy ${c.onlyA} bạn riêng AI và ${c.onlyB} bạn riêng Web, tức ${c.one} bạn.${everyone}`,
    detail: lines(c, ['lists', 'union', 'one', ...(topic === 'none' ? ['none'] : [])]),
    actions: PROBE
  };
}

const PART = (n, c) => [['N', 'cả lớp'], ['a', 'CLB AI'], ['b', 'CLB Web'], ['j', 'bạn ở cả hai'], ['lists', 'lượt tên'], ['union', 'bạn ở ít nhất một CLB'], ['one', 'bạn ở đúng một CLB'], ['onlyA', 'bạn chỉ ở AI'], ['onlyB', 'bạn chỉ ở Web']].find(([k]) => c[k] === Math.abs(n))?.[1];

function aboutCalc(calc, c, base, ctx) {
  const { asked, topic } = ctx;
  const slip = calc.stated !== null && calc.stated !== calc.value ? `Phép tính bị lệch: ${calc.shown} = ${calc.value}, không phải ${calc.stated}.` : '';
  const found = meanings(calc.terms, c);
  const want = asked || topic;
  const got = found.includes(want) ? want : found[0];
  if (!got) {
    const old = base.j === c.j && base.a === c.a && base.b === c.b ? [] : meanings(calc.terms, base);
    if (old.length) {
      const meant = old.includes(want) ? want : old[0];
      return { text: [slip, `Bạn đang lấy số của lúc có ${base.j} bạn ở cả hai, tức là đề gốc. Hiện đang thử ${c.j} bạn ở cả hai, nên tính lại: ${HOW(c)[meant] ?? HOW(c).none} là ${NAME[meant] ?? NAME.none}.`].filter(Boolean).join(' ') };
    }
    const parts = [...new Set(calc.terms.map(Math.abs))].map((n) => (PART(n, c) ? `${n} là ${PART(n, c)}` : `${n} không có trong dữ kiện đang xem`));
    return { text: `${slip || `Mình đọc được ${calc.shown} = ${calc.value},`} ${slip ? 'Mình cũng' : 'nhưng'} chưa thấy phép này ứng với nhóm nào của đề: ${parts.join('; ')}. Bạn đang tìm nhóm nào: ít nhất một CLB, đúng một CLB hay không CLB nào?` };
  }
  if (got === 'lists' && (want !== got || !slip)) {
    const about = aboutLists(c, ctx);
    return slip ? { ...about, text: `${slip} ${about.text.replace(/^Đúng[.,] /, '')}` } : about;
  }
  const right = `${HOW(c)[got] && !slip ? `${calc.shown} = ${calc.value}` : calc.value} là ${NAME[got] ?? ''}`;
  if (got === want || (!asked && !want && got !== 'overcut')) {
    const others = !want && got === 'notBoth' ? ` Nếu đề hỏi không CLB nào thì khác: ${HOW(c).none} bạn.` : !want && got === 'union' ? ` ${c.j} bạn ở cả hai chỉ được tính một lần.` : !want && got === 'one' ? ` Nếu đề hỏi ít nhất một CLB thì ${c.j} bạn ở cả hai vẫn được tính một lần: ${HOW(c).union} bạn.` : '';
    if (!want) return { text: `${slip || (calc.said ? 'Làm như vậy thì' : 'Phép tính đúng về số học.')} ${right}.${others} Đề của bạn đang hỏi nhóm nào?` };
    return { text: slip ? `Cách làm đúng. ${slip} ${right}.` : `Đúng. ${right}.` };
  }
  // Nhóm đang hỏi suy từ câu trước thì chỉ nêu như một khả năng.
  const why = mismatch(got, asked || want || 'none', c);
  if (!asked && want && got !== 'overcut') return { text: `${slip || 'Phép tính đúng về số học.'} ${right}. Nếu vẫn đang hỏi ${SHORT[want] ?? NAME[want]} như câu trước thì chưa đúng nhóm: ${HOW(c)[want]} bạn.`, detail: [why], actions: PROBE };
  return { text: [slip, why].filter(Boolean).join(' '), detail: lines(c, [asked || want || 'none']), actions: PROBE };
}

/* ---------- Con số có nhãn và con số trống ---------- */

const numbersAt = (t) => [...t.matchAll(/\d+/g)].map((m) => ({ n: Number(m[0]), at: m.index, end: m.index + m[0].length }));
/** Ghép từng tên với từng số theo thứ tự; số lượng không khớp thì không đoán. */
const pairs = (t) => {
  const labels = labelsIn(t);
  const numbers = numbersAt(t);
  return labels.length && labels.length === numbers.length && !labels.some((l) => l.name === 'unclear') ? labels.map(({ name }, i) => ({ name, n: numbers[i].n })) : [];
};
const possible = (c) => c.j >= 0 && c.j <= Math.min(c.a, c.b) && c.union <= c.N;

function aboutClaims(claims, now, base, hint) {
  const shared = claims.find((k) => k.name === 'both');
  const c = shared && possible(clubs({ ...now, j: shared.n })) ? clubs({ ...now, j: shared.n }) : now;
  const said = claims.filter((k) => k.name !== 'both');
  if (!said.length) return null;
  const under = c.j === now.j ? '' : ` khi có ${c.j} bạn ở cả hai`;
  const wrong = said.filter((k) => c[k.name] !== k.n);
  if (!wrong.length) {
    if (said.length === 1 && said[0].name === 'lists') return aboutLists(c, { asked: 'lists', everyone: '' });
    return { text: `Đúng${under}. ${said.map((k) => `${k.n} là ${NAME[k.name]} (${HOW(c)[k.name]})`).join('; ')}.` };
  }
  if (hint) return { text: `Chưa khớp ở ${NAME[wrong[0].name]}. Nhìn hình: nhóm này gồm những vùng nào, có lấy vùng chồng nhau không?`, pending: 'fix' };
  if (wrong.length > 1 && wrong.every((k) => wrong.some((other) => other.name !== k.name && c[other.name] === k.n))) {
    return { text: `Hai số đúng nhưng bị đổi chỗ${under}: ${wrong.map((k) => `${c[k.name]} là ${NAME[k.name]}`).join(', còn ')}.${c.j ? ` Ít nhất một CLB luôn nhiều hơn vì tính cả ${c.j} bạn ở cả hai.` : ''}`, detail: lines(c, wrong.map((k) => k.name)) };
  }
  return {
    text: wrong.map((k) => {
      const from = k.n === c.lists && ['union', 'one'].includes(k.name) ? ` ${k.n} trùng với ${HOW(c).lists.split(' =')[0]}; nếu bạn cộng như vậy thì ${c.j} bạn ở cả hai bị tính hai lần.`
        : base[k.name] === k.n ? ` Đó là số của đề gốc, khi có ${base.j} bạn ở cả hai.`
          : Object.keys(NAME).filter((x) => x !== k.name && c[x] === k.n).slice(0, 1).map((x) => ` ${k.n} là ${NAME[x]}.`).join('');
      return `${k.n} chưa phải ${NAME[k.name]}${under}.${from} Tính lại: ${HOW(c)[k.name]}.`;
    }).join('\n\n'),
    actions: PROBE
  };
}

function aboutBare(n, c, base, { topic }) {
  if (topic && c[topic] === n) return { text: `Đúng, ${n} là ${NAME[topic]}: ${HOW(c)[topic]}.` };
  const same = ['lists', 'union', 'one', 'none', 'notBoth'].filter((k) => c[k] === n);
  const old = !same.length && ['union', 'one', 'none', 'notBoth'].filter((k) => base[k] === n);
  const note = same.length ? ` ${n} trùng với ${same.slice(0, 2).map((k) => NAME[k]).join(' và với ')}.` : old?.length ? ` ${n} trùng với ${NAME[old[0]]} ở đề gốc.` : '';
  return { text: `Chỉ có con số ${n} thì mình chưa biết bạn tính thế nào.${note} Bạn đang tìm nhóm nào, và đã lấy số nào cộng hay trừ số nào?` };
}

/** “55 là gì?” */
function aboutNumber(n, c, base) {
  const is = ['lists', 'union', 'one', 'both', 'none', 'notBoth', 'onlyA', 'onlyB'].filter((k) => c[k] === n);
  if (is.length) return { text: `Với ${c.j} bạn ở cả hai, ${n} là ${is.slice(0, 2).map((k) => `${NAME[k]}${k === 'both' ? '' : ` (${HOW(c)[k]})`}`).join(', và cũng là ')}.${is[0] === 'lists' && c.j ? ` Đây chưa phải số người: ${c.j} bạn ở cả hai có tên hai lần.` : ''}` };
  const old = ['union', 'one', 'none', 'both', 'notBoth'].find((k) => base[k] === n);
  return old ? { text: `${n} là ${NAME[old]} ở đề gốc, khi có ${base.j} bạn ở cả hai. Hiện đang thử ${c.j}, nên con số đó là ${HOW(c)[old]}.` } : null;
}

/** “Tại sao không phải 31?”; câu nhắc thêm số kia thì coi số kia là nhóm đang hỏi. */
function aboutWhyNot(n, c, base, { asked, topic, other }) {
  const want = asked || ['union', 'one', 'none', 'notBoth'].find((k) => c[k] === other) || topic;
  const names = ['union', 'one', 'none', 'notBoth', 'onlyA', 'onlyB'];
  if (want && c[want] === n) return { text: `Thật ra đúng là ${n}: ${NAME[want]} là ${HOW(c)[want]}.` };
  const moved = base.j !== c.j || base.a !== c.a || base.b !== c.b;
  const old = moved && [want, ...names].find((k) => k && base[k] === n && c[k] !== n);
  const here = n === c.lists ? 'lists' : names.find((k) => c[k] === n);
  if (old && (old === want || !here)) {
    const more = want && want !== old ? want : old === 'union' ? 'one' : 'union';
    return { text: `${n} là ${NAME[old]} ở đề gốc, khi có ${base.j} bạn ở cả hai. Bây giờ có ${c.j} bạn ở cả hai nên con số đó là ${HOW(c)[old]}. Còn ${NAME[more]} là ${HOW(c)[more]}.` };
  }
  if (here === 'lists') return aboutLists(c, { asked: want === 'lists' ? '' : want, topic, everyone: '' });
  if (here) {
    const need = want && want !== here ? want : here === 'union' ? 'one' : 'union';
    return { text: mismatch(here, need, c), detail: lines(c, [here, need]) };
  }
  return { text: `${n} không ứng với nhóm nào trong dữ kiện đang xem: ${['union', 'one', 'none'].map((k) => `${SHORT[k]} là ${c[k]}`).join(', ')}. Bạn lấy ${n} từ phép tính nào?` };
}

/* ---------- Điểm vào ---------- */

const WRONG = /\bsai\b|\bnham\b|\bloi (?:o|cho)\b/;
const CHECK = /dung (?:khong|chu|chua|ha|a)\b|phai khong/;
const HINT = /goi y|dung (?:noi|cho|dua) (?:em |minh |toi )?(?:dap an|ket qua)|de (?:em|minh|toi) tu|tu (?:sua|lam)/;
const EVERYONE = /(?:ai cung|tat ca deu|ca lop deu|moi nguoi deu) (?:tham gia|vao|co|o)/;

/**
 * @param now, base trạng thái đang xem và đề gốc (clubs)
 * @param topic nhóm đang nói ở câu trước; earlier câu hỏi ngay trước; pending câu nhỏ đang chờ trả lời
 * @returns {{text, detail?, actions?, pending?}|null} null: câu không chứa bài làm để đọc
 */
export function clubWork(question, { now, base, topic = '', earlier = '', pending = '', guess = false }) {
  const t = flat(question);
  const labels = labelsIn(t);
  const named = targetsOf(labels);
  const hint = HINT.test(t) || guess;
  let calc = calcIn(t) || calcFromWords(t, now);
  const numbers = numbersAt(t);
  if (pending === 'twice' && !calc && /^(?:la |chac |em nghi )?(?:\d|mot|hai|ba)\b/.test(t)) return twiceReply(/^\D*(?:2|hai)\b/.test(t) ? '2' : '1', now);
  const ctx = {
    asked: named.length === 1 && named[0] !== 'unclear' ? named[0] : '', topic, hint,
    everyone: EVERYONE.test(t) && now.none ? ` Cũng không phải ai cũng tham gia: còn ${now.none} bạn không ở CLB nào trong lớp ${now.N} bạn.` : ''
  };
  const not = /(?:tai sao|vi sao|sao)\b.*khong (?:phai|bang|ra|duoc|lay|chon)(?: la)? (\d+)(?!\s*[-+x]\s*\d)/.exec(t);
  const two = !labels.length && !calc && numbers.length === 2 && /\bsao\b/.test(t) && numbers[0].n !== numbers[1].n ? numbers.map((x) => x.n) : [];
  if (not) return aboutWhyNot(Number(not[1]), now, base, { ...ctx, other: numbers.find((x) => x.n !== Number(not[1]))?.n });
  // “Tổng là 55 mà sao đáp án 35?”
  if (two.length && two.includes(now.lists) && [now.union, now.one].some((n) => two.includes(n))) return aboutWhyNot(now.lists, now, base, { ...ctx, other: two.find((n) => n !== now.lists) });
  // “Em sai ở đâu?” không kèm gì thì xét phép tính vừa nhập ở câu trước.
  if (!calc && !numbers.length && WRONG.test(t)) {
    calc = calcIn(flat(earlier));
    if (!calc && !/hay sai|de sai|thuong (?:sai|nham)/.test(t)) return { text: 'Mình chưa thấy phép tính của bạn nên chưa đoán lỗi. Bạn đang tìm nhóm nào (ít nhất một CLB, đúng một CLB, không CLB nào), và đã lấy số nào cộng hay trừ số nào?' };
  }
  if (calc) return aboutCalc(calc, now, base, ctx);
  if (!numbers.length && /\b(?:cong|gop)\b.*(?:hai|ca) (?:danh sach|nhom|clb|cau lac bo|ben|so)/.test(t)) return aboutLists(now, ctx);
  if (numbers.length === 1 && !labels.length && /^(?:the |vay |so |con so )*\d+ (?:nay |kia )?(?:co )?(?:nghia )?la (?:gi|so gi|cai gi)/.test(t)) return aboutNumber(numbers[0].n, now, base);
  const claims = /bao nhieu|khac nhau|phan biet/.test(t) ? [] : pairs(t);
  if (claims.length) return aboutClaims(claims, now, base, hint);
  if (numbers.length === 1 && !labels.length && (WRONG.test(t) || CHECK.test(t) || /\b(?:ra|duoc|dap an|dap so|ket qua)\b/.test(t)) && !/vi sao|tai sao|bao nhieu/.test(t)) return aboutBare(numbers[0].n, now, base, ctx);
  return null;
}

/** Trả lời câu nhỏ “xuất hiện mấy lần”, rồi để người học tự sửa phép tính. */
export const twiceReply = (choice, c) => ({
  text: `${choice === '2' ? 'Đúng, hai lần.' : 'Thử dò tên một bạn ở cả hai: bạn ấy có một lần ở danh sách AI và một lần ở danh sách Web, vậy là hai lần.'} Có ${c.j} bạn như vậy trong ${c.lists} lượt tên. Mỗi bạn bị thừa mấy lượt? Sửa lại phép tính rồi gửi, mình kiểm.`,
  pending: 'fix'
});

/** “Có bao nhiêu bạn…”: trả đúng đại lượng được gọi tên. Chỉ dùng khi bảng số đang mở. */
export function clubAsk(question, now) {
  const t = flat(question);
  const named = targetsOf(labelsIn(t));
  if (!/bao nhieu|may (?:ban|nguoi)/.test(t) || named.length !== 1 || !['union', 'none', 'notBoth'].includes(named[0]) || /vi sao|tai sao|phan tram|xac suat|ti le|ty le|\d/.test(t)) return null;
  const [k] = named;
  const extra = { union: ` ${now.j} bạn ở cả hai chỉ tính một lần.`, none: ' Đó là phần ngoài cả hai vòng tròn.', notBoth: ' Nhóm này gồm cả bạn chỉ ở một CLB và bạn không ở CLB nào.' }[k];
  return { text: `Có ${now[k]} bạn: ${HOW(now)[k]}.${extra}`, detail: lines(now, [k]) };
}

/* ---------- Kiểm nhãn trong câu trả lời của AI ---------- */

/**
 * Số có thật mà gắn sai tên (“hợp 15, đúng một 35”) thì bộ kiểm số không bắt được. Ở đây chỉ xét cặp tên–số đứng sát nhau;
 * câu phủ định hoặc nói tới lỗi thì bỏ qua để không vứt nhầm câu trả lời đúng.
 * @returns {string[]} các cặp sai; rỗng nghĩa là không thấy sai, không phải đã kiểm hết
 */
export function wrongLabels(answer, { now, base }) {
  const plainMath = String(answer).replace(/\\(?:cup)/g, '∪').replace(/\\(?:cap)/g, '∩').replace(/\\text\{([^{}]*)\}/g, '$1').replace(/[$*_`|\\]/g, ' ');
  return plainMath.split(/(?<=[.;!?])\s+|\n+/).flatMap((sentence) => {
    const t = flat(sentence);
    if (/khong phai|khong dung|\bsai\b|nham|\bneu hoi\b/.test(t)) return [];
    const labels = labelsIn(t);
    const numbers = numbersAt(t);
    const near = labels.flatMap(({ name, at, end }, i) => {
      const nextLabel = labels[i + 1]?.at ?? t.length;
      const after = numbers.find((x) => x.at >= end && x.at < nextLabel && /^[^\d+=-]{0,18}(?:\b(?:la|bang|con|co|chi|duoc)\b|[:=])[^\d+-]{0,8}$/.test(t.slice(end, x.at)) && !/^\s*[-+x/]\s*\d/.test(t.slice(x.end)));
      const before = numbers.findLast((x) => x.end <= at && x.at >= (labels[i - 1]?.end ?? 0) && /^ (?:ban|nguoi|sinh vien)(?: (?:nay|khac nhau))?(?: (?:la|dang|chi))?(?: (?:o|thuoc|tham gia|vao|co|hoc))?(?: trong)? ?$/.test(t.slice(x.end, at)));
      const hit = after || before;
      return hit ? [{ name, n: hit.n }] : [];
    }).filter(({ name }) => name !== 'unclear');
    const supposed = near.filter((k) => k.name === 'both').map((k) => clubs({ ...now, j: k.n })).filter(possible);
    const onlyNow = /hien (?:tai|co|nay)|bay gio|dang (?:thu|xem)|luc nay/.test(t) && !/goc|ban dau|luc dau/.test(t);
    const states = supposed.length ? supposed : onlyNow ? [now] : [now, base];
    return near.filter((k) => k.name !== 'both' && !states.some((c) => c[k.name] === k.n)).map((k) => `${k.n} gắn cho ${NAME[k.name]}`);
  });
}
