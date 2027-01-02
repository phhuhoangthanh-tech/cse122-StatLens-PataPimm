/**
 * Hỏi AI: suy luận cục bộ theo quy tắc trên dữ kiện đang thử. Toàn hàm thuần, không đọc DOM, không gọi mạng.
 * Số lấy từ chính bộ tính của thí nghiệm bước E; đây không phải mô hình AI tạo sinh.
 */
import { clubs, clubsOf, clubAsk, clubWork } from './ask-work.js';

export const show = (v) => (typeof v === 'number' ? String(Number(v.toFixed(4))).replace('.', ',') : String(v));
const plainLower = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/* ---------- Ảnh chụp thí nghiệm ---------- */

/** Một trạng thái của thí nghiệm. calc trả { y, rows } hoặc { err }. */
const viewOf = (controls, calc, params) => {
  const out = calc(params);
  return {
    params: { ...params },
    inputs: controls.map((c) => [c.k, c.label, c.choices ? c.choices[params[c.k]] : `${show(params[c.k])}${c.unit === '%' ? '%' : c.unit ? ` ${c.unit}` : ''}`]),
    y: out.y ?? null,
    rows: out.rows || [],
    err: out.err || ''
  };
};

/** Gốc và hiện tại đi cùng nhau để câu trả lời luôn nói được “so với lúc đầu”. */
export const compare = ({ controls, calc, base, now, yName = '', holds = '', rule = '' }) => ({
  yName, holds, rule, base: viewOf(controls, calc, base), now: viewOf(controls, calc, now)
});

const changedInputs = (from, to) => to.inputs.filter(([k]) => from.params[k] !== to.params[k]);
export const sameState = (a, b) => !changedInputs(a, b).length;
const inputList = (view) => view.inputs.map(([, label, value]) => `${label}: ${value}`).join('; ');

/** Ảnh chụp thí nghiệm “Nếu… thì?” theo cùng khuôn với quiz-lab. */
export function labSnapshot(spec, base, params) {
  const change = compare({ controls: spec.controls, calc: spec.calc, base, now: params, yName: spec.y, holds: spec.holds, rule: spec.rule });
  const atBase = sameState(change.base, change.now);
  return {
    title: 'Phòng thí nghiệm', mode: 'explore', open: true, view: spec.title || '', params: { ...params }, text: '',
    given: `${atBase ? 'Đúng đề gốc' : 'Đã đổi so với đề gốc'}. ${inputList(change.now)}.`,
    label: inputList(change.now), atBase, picked: [], parts: [], right: [], past: [], say: { did: '', why: spec.rule || '', mean: '' },
    rows: change.now.err ? [] : [...change.now.rows.map(([k, v]) => [k, show(v)]), [change.yName, show(change.now.y)]],
    change
  };
}

/** Phần dữ kiện ghép vào dòng “Bài · bước · …”. */
export function statusText(lesson, experiment) {
  const change = experiment?.change;
  if (!change) return '';
  if (sameState(change.base, change.now)) return 'Đang xem đề gốc';
  if (lesson?.code === '1.2' && changedInputs(change.base, change.now).every(([k]) => k === 'j')) return `Đang thử ${change.now.params.j} bạn chung`;
  return `Đang thử ${changedInputs(change.base, change.now).map(([, label, value]) => `${label}: ${value}`).join('; ')}`;
}

/** Dòng ngắn gửi kèm câu hỏi cho dịch vụ ngoài: gốc, đang thử, kết quả. */
export function changeText(experiment) {
  const change = experiment?.change;
  if (!change) return '';
  const one = (view) => `${inputList(view)}${view.y === null ? '' : ` => ${show(view.y)}`}`;
  return `${change.yName ? `Đại lượng: ${change.yName}. ` : ''}Gốc: ${one(change.base)}. Đang thử: ${one(change.now)}.`.slice(0, 260);
}

/** Số mà câu trả lời của dịch vụ được phép nhắc: gốc, hiện tại và mức chênh. */
export function changeFacts(experiment) {
  const change = experiment?.change;
  if (!change) return [];
  const values = (view) => [view.y, ...view.rows.map(([, v]) => v), ...Object.values(view.params)];
  const before = values(change.base);
  return [...before, ...values(change.now).flatMap((v, i) => (typeof v === 'number' && typeof before[i] === 'number' ? [v, Math.abs(v - before[i])] : [v]))].map(show);
}

/* ---------- Bài 1.2: hai danh sách và vùng chồng nhau ---------- */

const valid = ({ N, a, b, j, union }) => j >= 0 && j <= Math.min(a, b) && union <= N;

const moveWord = (d) => (d > 0 ? 'tăng' : 'giảm');

function clubWhy(from, now) {
  const lists = from.a === now.a && from.b === now.b
    ? `Hai danh sách vẫn có tổng cộng ${now.a + now.b} lượt tên, nhưng bây giờ có ${now.j} người xuất hiện hai lần`
    : `Hai danh sách giờ có ${now.a} + ${now.b} = ${now.a + now.b} lượt tên, trong đó ${now.j} người xuất hiện hai lần`;
  const d = now.union - from.union;
  return {
    text: `Nhìn vùng chồng nhau của hai vòng tròn. ${lists}.\n\nTrừ ${now.j} lượt trùng còn ${now.union} người${d ? `, ${moveWord(d)} ${Math.abs(d)} so với lúc đầu (${from.union} người, khi đó trùng ${from.j})` : `, bằng lúc đầu`}.`,
    detail: [
      `Số bạn ở cả hai: ${from.j} → ${now.j}${now.j !== from.j ? ` (${moveWord(now.j - from.j)} ${Math.abs(now.j - from.j)})` : ''}`,
      `Số người khác nhau: ${now.a} + ${now.b} − ${now.j} = ${now.union}`,
      `Chỉ AI = ${now.a} − ${now.j} = ${now.a - now.j}; chỉ Web = ${now.b} − ${now.j} = ${now.b - now.j}; không CLB nào = ${now.N} − ${now.union} = ${now.none}`
    ]
  };
}

const clubLine = (c, when, topic = '') => (topic === 'one' ? {
  text: `${when} có ${c.j} bạn ở cả hai. Số bạn ở đúng một CLB là ${c.a - c.j} + ${c.b - c.j} = ${c.one}. Còn ít nhất một CLB là ${c.a} + ${c.b} − ${c.j} = ${c.union} người.`,
  detail: [`Không CLB nào: ${c.none}`]
} : {
  text: `${when} có ${c.j} bạn ở cả hai. Hai danh sách có ${c.a + c.b} lượt tên, trừ ${c.j} lượt trùng còn ${c.union} người ở ít nhất một CLB.`,
  detail: [`Đúng một CLB: ${c.one}`, `Không CLB nào: ${c.none}`]
});

const NEITHER = (c) => ({ text: `Không vào CLB nào là phần ngoài cả hai vòng tròn: ${c.N} − ${c.union} = ${c.none} bạn.` });
const NOT_BOTH = (c) => ({ text: `Không đồng thời ở cả hai là mọi người trừ vùng chồng nhau: ${c.N} − ${c.j} = ${c.notBoth} bạn, gồm cả người chỉ ở một CLB và người không ở CLB nào.` });

/** “Vì sao giao tăng mà hợp giảm?” là câu hỏi về quy tắc: trả lời được cả khi chưa kéo thanh trượt. */
const BOTH = /ca (hai|2)\b|\bgiao\b|\bchung\b|trung nhau|chong (nhau|len)/;
const UNION = /it nhat|\bhop\b|∪|tong so|khac nhau|giam|it (di|hon|lai)|nho (di|hon)/;

function clubRule(now) {
  const tried = now.j !== 12;
  const from = clubs({ ...now, j: 12 });
  const to = tried ? now : clubs({ ...now, j: 20 });
  const lists = now.a + now.b;
  return {
    text: `Vì mỗi bạn ở cả hai CLB bị ghi tên hai lần nhưng chỉ là một người. Hai danh sách có ${now.a} + ${now.b} = ${lists} lượt tên và con số này không đổi, nên càng nhiều tên trùng thì số người khác nhau càng ít: ít nhất một CLB = ${lists} − số bạn ở cả hai.\n\n${tried ? 'Bạn đang thử' : 'Ví dụ nếu kéo'} số bạn ở cả hai từ 12 ${to.j > 12 ? 'lên' : 'xuống'} ${to.j} thì ít nhất một CLB từ ${from.union} ${to.union < from.union ? 'còn' : 'thành'} ${to.union} người.`,
    detail: [from, to].map((c) => `Cả hai ${c.j}: ${lists} − ${c.j} = ${c.union} người ở ít nhất một CLB`)
  };
}

function clubReply(text, now) {
  if (/khong (o |thuoc |vao |tham gia )?(ca hai|dong thoi)/.test(text)) {
    return {
      text: '“Không cả hai” có hai cách hiểu cho hai kết quả khác nhau. Bạn đang hỏi nhóm không vào CLB nào, hay nhóm không đồng thời ở cả hai?',
      actions: [['neither', 'Không vào CLB nào'], ['notboth', 'Không đồng thời ở cả hai']]
    };
  }
  if (/khong (vao |o |thuoc )?(clb|cau lac bo) nao|ngoai ca hai/.test(text)) return NEITHER(now);
  if (/(xac suat|phan tram|ti le|ty le).*it nhat mot|it nhat mot.*(xac suat|phan tram|ti le|ty le)/.test(text)) {
    return { text: `Chọn đều một sinh viên: xác suất ở ít nhất một CLB là ${now.union}/${now.N} ≈ ${(Math.round((now.union / now.N) * 10000) / 100).toString().replace('.', ',')}%.` };
  }
  if (/xung khac|doc lap/.test(text)) {
    return {
      text: now.j === 0
        ? `Đang có 0 bạn ở cả hai nên hai biến cố xung khắc: đã vào CLB này thì chắc chắn không ở CLB kia. Vì vậy chúng không độc lập; xung khắc và độc lập là hai chuyện khác nhau.`
        : `Đang có ${now.j} bạn ở cả hai nên hai biến cố không xung khắc. Muốn độc lập thì phải có đúng ${show((now.a * now.b) / now.N)} bạn chung, đây là điều kiện khác hẳn.`
    };
  }
  const asked = (text.match(/\d+/g) || []).map(Number);
  const three = [now.a + now.b, now.union, now.one];
  if (/khac (nhau|gi)|phan biet/.test(text) && three.filter((n) => asked.includes(n)).length >= 2) {
    return { text: `${three[0]} là số lượt tên trên hai danh sách, nên người ở cả hai bị ghi hai lần. ${three[1]} là số người khác nhau: ${three[0]} − ${now.j}. ${three[2]} là số người chỉ ở đúng một CLB: ${three[0]} − 2 × ${now.j}.` };
  }
  if (/sao|giai thich|ly do|the nao/.test(text) && BOTH.test(text) && UNION.test(text)) return clubRule(now);
  if (/dung mot/.test(text)) return { text: `Đúng một CLB gồm hai phần không chồng: chỉ AI ${now.a - now.j} và chỉ Web ${now.b - now.j}, cộng lại ${now.one} người.` };
  return null;
}

/* ---------- Câu chuyên môn theo bài (mỗi chương một ca) ---------- */

const numbers = (text) => (text.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => Number(n.replace(',', '.')));
const pct = (v) => `${show(Math.round(v * 10000) / 100)}%`;

/** [mã bài, mẫu câu hỏi, trả lời(params đang thử hoặc {}, câu hỏi)] */
const CONCEPTS = [
  ['2.1', /90\s?%|90\s?\/|585|vi sao (lai )?(khong|chi) .*(90|15)|dao dieu kien/, ({ p = 1, tpr = 90, fpr = 5 }) => {
    const spam = 100 * p; const hit = (spam * tpr) / 100; const flagged = hit + ((10000 - spam) * fpr) / 100;
    if (!flagged) return null;
    return { text: `Nhìn vào mẫu số. ${show(hit)}/${show(spam)} = ${pct(hit / spam)} là tỷ lệ bị gắn cờ trong các thư rác. Câu hỏi lại đã biết thư bị gắn cờ, nên phải chia cho mọi thư bị gắn cờ: ${show(hit)}/${show(flagged)} ≈ ${pct(hit / flagged)}.` };
  }],
  ['3.2', /trung binh.*(bang|giong|nhu nhau|phan tan)|ms2|ms²|ms binh phuong|don vi/, () => ({
    text: 'Hai bộ 98, 100, 102 ms và 80, 100, 120 ms cùng trung bình 100 ms nhưng độ phân tán khác nhau: phương sai mẫu là 4 ms² và 400 ms². Phương sai bình phương độ lệch nên đơn vị là ms²; lấy căn mới được độ lệch chuẩn, đơn vị ms.'
  })],
  ['4.1', /hai lan dau|dung hai/, ({ p = 50 }) => {
    const q = p / 100;
    return { text: `“Đúng hai lần” gồm ba đường TTB, TBT, BTT: 3 × ${show(q)}² × ${show(1 - q)} = ${show(3 * q * q * (1 - q))}. “Hai lần đầu thành công” cố định vị trí hai lần đầu, lần ba ra gì cũng được: ${show(q)}² = ${show(q * q)}.` };
  }],
  ['5.2', /trung vi/, (params, question) => {
    const typed = numbers(question);
    const data = typed.length >= 3 ? typed : [5, 6, params.x ?? 7];
    const sorted = [...data].sort((x, y) => x - y);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const mean = data.reduce((s, v) => s + v, 0) / data.length;
    return { text: `Với ${sorted.map(show).join(', ')}: trung bình là (${sorted.map(show).join(' + ')})/${data.length} = ${show(mean)}, còn trung vị là giá trị đứng giữa ${show(median)}. Một giá trị rất lớn kéo trung bình đi xa nhưng gần như không đổi trung vị.` };
  }],
  ['6.2', /du doan|mot (goi|quan sat|ca the)|tung goi|95\s?% (so )?goi/, () => ({
    text: 'Khoảng tin cậy nói về trung bình tổng thể μ: nó hẹp dần khi cỡ mẫu tăng. Khoảng dự đoán nói về một quan sát mới, phải cộng thêm biến thiên của chính quan sát đó nên rộng hơn. Vì vậy không đọc khoảng tin cậy thành “95% số gói nằm trong khoảng này”.'
  })],
  ['7.5', /diem phan tram|tuong doi|(tang|tu) .*\d+\s?%|tang bao nhieu/, (params, question) => {
    const typed = [...question.matchAll(/(\d+(?:[.,]\d+)?)\s?%/g)].map((m) => Number(m[1].replace(',', '.')));
    const [a, b] = typed.length >= 2 ? typed : [(params.kA ?? 100) / 10, (params.kB ?? 130) / 10];
    const diff = b - a;
    return { text: `Từ ${show(a)}% đến ${show(b)}%: chênh tuyệt đối là ${show(diff)} điểm phần trăm. ${a ? `Mức thay đổi tương đối so với ${show(a)}% là ${show(diff)}/${show(a)} = ${show(Math.round((diff / a) * 10000) / 100)}%.` : 'Mức gốc bằng 0 nên không tính được thay đổi tương đối.'}` };
  }],
  ['8.6', /ngoai suy|du doan (o|tai|cho)|x0?\s*=\s*\d|o x\s*\d/, (params, question) => {
    const x = Number((question.match(/(?:x0?\s*=?|o|tai)\s*(\d+(?:[.,]\d+)?)/)?.[1] ?? String(params.x ?? '')).replace(',', '.'));
    if (!Number.isFinite(x) || !question.match(/\d/) && params.x === undefined) return null;
    const outside = x < 1 || x > 5;
    return { text: `${outside ? `Cảnh báo ngoại suy: x₀ = ${show(x)} nằm ngoài miền dữ liệu từ 1 đến 5. ` : `x₀ = ${show(x)} nằm trong miền dữ liệu từ 1 đến 5. `}Công thức cho ŷ = 2,2 + 0,6 × ${show(x)} = ${show(2.2 + 0.6 * x)}${outside ? ', nhưng dữ liệu không bảo đảm quan hệ còn tuyến tính ở đó.' : '.'}` };
  }]
];

/* ---------- So sánh trạng thái ---------- */

const INITIAL = /ban dau|luc dau|de goc|du lieu goc|so goc|luc chua doi/;
const PREVIOUS = /lan (hoi )?truoc|vua roi|luc nay hoi|truoc do/;
const COMPARE = /so voi|chenh|thay doi (the nao|bao nhieu|gi)|(giam|tang) (di |them )?(bao nhieu|may)|khac (gi|bao nhieu)/;
const NOW = /bay gio|hien tai|hien gio|con luc nay/;
const WHY = /(vi sao|tai sao|sao)\b.*\b(giam|tang|it di|it hon|it lai|nhieu hon|nhieu len|doi)\b|\b(it di|nhieu len)\b|^(vi sao|tai sao|sao)( lai)?( vay| the| nhi)?[\s?!.]*$/;

function genericWhy(change, from) {
  const { now, yName, holds, rule } = change;
  const moved = changedInputs(from, now).map(([k, label, value]) => `${label} từ ${from.inputs.find(([key]) => key === k)[2]} thành ${value}`).join('; ');
  const d = now.y - from.y;
  const result = Math.abs(d) < 1e-9 ? `vẫn là ${show(now.y)}` : `${moveWord(d)} từ ${show(from.y)} ${d > 0 ? 'lên' : 'xuống'} ${show(now.y)} (chênh ${show(Math.abs(d))})`;
  const rows = now.rows.flatMap(([label, value], i) => {
    const old = from.rows[i]?.[1];
    return old !== undefined && show(old) !== show(value) ? [`${label}: ${show(old)} → ${show(value)}`] : [];
  });
  return {
    text: `Bạn đã đổi ${moved}. Vì vậy “${yName}” ${result}.${holds ? `\n\nPhần giữ cố định: ${holds}` : ''}`,
    detail: [...rows, ...(rule ? [`Điều cần nhớ: ${rule}`] : [])]
  };
}

const genericState = (change, view, when) => ({
  text: `${when}: ${inputList(view)}. Khi đó “${change.yName}” là ${show(view.y)}.`,
  detail: view.rows.map(([label, value]) => `${label}: ${show(value)}`)
});

/**
 * @param question câu người học gõ
 * @param experiment ảnh chụp đang mở (có `change` khi là thí nghiệm bước E)
 * @param seen trạng thái ở lần hỏi trước, để trả lời “so với lần trước”
 * @param talk { topic, earlier, pending, guess } mạch hội thoại, xem clubWork
 * @returns {{text, detail?, actions?}|null} null: không thuộc loại suy luận này
 */
export function reason(question, { lesson, experiment, seen = null, talk = {} } = {}) {
  if (!lesson) return null;
  const text = plainLower(question).trim();
  const change = experiment?.change;
  const now = change?.now;
  const isClubs = lesson.code === '1.2';
  const club = isClubs ? clubsOf(now) : null;
  // Có bài làm của người học thì đọc bài làm trước. Khung đang mở mà không cho số thì không đoán.
  if (isClubs && valid(club) && !now?.err && (change || !experiment)) {
    const work = clubWork(question, { ...talk, now: club, base: clubsOf(change?.base) });
    if (work) return work;
  }
  // “Em làm thế này sai ở đâu” ở bài khác đã có luồng chỉ lỗi riêng, nêu là nghi vấn.
  if (/sai (o|cho) (dau|nao)|sai gi/.test(text)) return null;
  if (now?.err) return NOW.test(text) || WHY.test(text) ? { text: `Dữ kiện đang thử không tính được: ${now.err}` } : null;

  if (isClubs && valid(club)) {
    const special = (change && clubAsk(question, club)) || clubReply(text, club);
    if (special) return special;
  }
  const concept = CONCEPTS.find(([code, pattern]) => code === lesson.code && pattern.test(text));
  const answered = concept?.[2](now?.params ?? {}, text);
  if (answered) return answered;
  if (!change) return null;

  const previous = PREVIOUS.test(text) && seen ? seen : null;
  const from = previous ?? change.base;
  const when = previous ? 'Lần hỏi trước' : 'Lúc ban đầu';
  if (INITIAL.test(text) && !COMPARE.test(text) && !WHY.test(text)) return isClubs ? clubLine(clubsOf(from), when, talk.topic) : genericState(change, from, when);
  if (WHY.test(text) || COMPARE.test(text) || (previous && NOW.test(text))) {
    if (sameState(from, now)) {
      const still = `Dữ kiện đang xem trùng ${previous ? 'lần hỏi trước' : 'đề gốc'} nên chưa có gì tăng hay giảm.`;
      // Vẫn trả lời cái “vì sao” bằng quy tắc của bài, rồi mới mời đổi số.
      return /giam|tang|it|nhieu|chenh|so voi/.test(text) ? { text: [change.rule, change.holds && `Phần giữ cố định: ${change.holds}`, `${still} Đổi một con số rồi hỏi lại để mình chỉ ra bằng số.`].filter(Boolean).join('\n\n') } : null;
    }
    const answer = isClubs ? clubWhy(clubsOf(from), club) : genericWhy(change, from);
    return previous ? { ...answer, text: answer.text.replace(/lúc đầu/g, 'lần hỏi trước') } : answer;
  }
  if (NOW.test(text)) return isClubs ? clubLine(club, 'Bây giờ', talk.topic) : genericState(change, now, 'Đang thử');
  return null;
}

export const clubChoice = (choice, experiment) => (choice === 'neither' ? NEITHER : NOT_BOTH)(clubsOf(experiment?.change?.now));

/* ---------- Thông tin riêng tư ---------- */

const PRIVATE = [/[\w.+-]+@[\w-]+\.[\w.]+/, /(?:\+84|\b0)(?:[ .-]?\d){9}\b/, /\b(mssv|ma (so )?sinh vien|ma sv)\D{0,6}\d{5,}/, /\b2\d{7}\b/, /\beyJ[\w-]{10,}\.[\w-]{10,}/, /\b(sk|AIza)[\w-]{16,}/, /mat khau\s*(la|:)\s*\S+/];
/** Câu có dấu hiệu chứa thông tin nhận dạng thì nhắc sửa, không gửi đi. */
export const hasPrivateData = (question, name = '') => {
  const text = plainLower(question);
  return PRIVATE.some((re) => re.test(question) || re.test(text)) || (name.trim().split(/\s+/).length > 1 && text.includes(plainLower(name.trim())));
};
