/**
 * Thang dẫn từng bước cho ba bài mẫu (V12, đợt B): mỗi màn một quyết định, có “Tôi chưa hiểu”.
 * Không chấm điểm, không ghi Error DNA: đây là phần làm quen trước khi tự giải ở bước S.
 */
import { gradePrecheck } from './foundation.js';
import { starterLadder } from './starters.js';

const dots = (items, label, cols = 5) => `<div class="fd-grid" style="--fd-cols:${cols}" role="img" aria-label="${label}">${items.map(([text, cls]) => `<i class="${cls}">${text}</i>`).join('')}</div>`;
const bag = (hot) => dots(Array.from({ length: 5 }, (_, i) => [`${i < 3 ? 'Đ' : 'X'}${i + 1}`, hot(i) ? 'a' : 'b']), 'Túi có bi 1, 2, 3 màu đỏ và bi 4, 5 màu xanh');
// 10 bạn: 0–3 đeo kính (0–2 là nữ).
const glasses = (show) => dots(Array.from({ length: 10 }, (_, i) => [`${[0, 1, 2, 5, 6].includes(i) ? 'Nữ' : 'Nam'}${i < 4 ? '<br>kính' : ''}`, show(i)]), '10 bạn, 4 bạn đeo kính, trong đó 3 nữ');
// 10 thư: 4 thư bị gắn cờ (3 spam, 1 thư thường), 6 thư ngoài nhóm.
const mails = (show) => dots(Array.from({ length: 10 }, (_, i) => [`${i < 4 ? '⚑' : ''}${i < 3 ? '✕' : ''}`, show(i)]), '10 thư, 4 thư bị gắn cờ, trong đó 3 thư spam');

// 30 bạn CLB AI, `t` bạn đầu cũng ở CLB Web.
const row = (t) => dots(Array.from({ length: 30 }, (_, i) => [i < t ? '✓✓' : '✓', i < t ? 'a' : 'b']), `30 bạn CLB AI, ${t} bạn đang tô cũng ở CLB Web`, 10);
const FRIENDS = `<table class="data-table"><thead><tr><th scope="col">Bạn</th><th scope="col">Anh</th><th scope="col">Nhật</th></tr></thead><tbody>${[['An', 'Có', 'Không'], ['Bình', 'Không', 'Có'], ['Chi', 'Có', 'Có'], ['Dũng', 'Không', 'Không']]
  .map(([n, a, b]) => `<tr><th scope="row">${n}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
const atLeastOne = (name, ok, why) => ({ ask: `${name} có học ít nhất một trong hai thứ tiếng không?`, fig: FRIENDS, simpler: `Đọc hàng của ${name}: có chữ “Có” nào không?`,
  options: [['Có', ok, ok ? why : 'Đọc lại hàng này: cả hai cột đều “Không”.'], ['Không', !ok, ok ? 'Hàng này có ít nhất một chữ “Có”.' : why]] });

export const LADDERS = {
  club: {
    title: 'Làm quen: đếm bạn ở hai câu lạc bộ (lớp 60 bạn)',
    steps: [
      { ask: '30 ô là 30 bạn CLB AI. Ô ✓✓ là bạn cũng ở CLB Web. Có mấy ô ✓✓? (nhập số)', fig: row(12), answer: '12', simpler: 'Đếm hàng đầu 10 ô, rồi thêm các ô ✓✓ ở hàng hai.', why: '12 bạn ở cả hai.' },
      { ask: '30 bạn CLB AI, bớt 12 bạn chung, còn mấy bạn chỉ ở CLB AI?', fig: row(12), answer: '18', simpler: 'Đếm các ô chỉ có một dấu ✓.', why: '30 − 12 = 18.' },
      { ask: 'Thêm 8 bạn vào nhóm chung (thành 20), CLB AI vẫn 30 bạn. Còn mấy bạn chỉ ở CLB AI?', fig: row(20), answer: '10', simpler: 'Hàng vẫn đủ 30 ô. 20 ô đã là ✓✓.', why: '30 − 20 = 10: tổng hàng giữ nguyên 30.' },
      { ask: 'Trở lại 12 bạn chung. CLB Web có 25 bạn. Bao nhiêu bạn ở ít nhất một câu lạc bộ?', simpler: 'Người chỉ ở CLB AI có được tính không? Người chỉ ở CLB Web thì sao?', fallbackOn: '12 bạn', fallbackLabel: 'Hỏi lại từng nhóm',
        options: [['55 bạn', false, '30 + 25 đếm 12 bạn chung hai lần.'], ['43 bạn', true, '18 chỉ AI + 12 cả hai + 13 chỉ Web = 43.'], ['31 bạn', false, '31 là 18 + 13: số bạn ở đúng một câu lạc bộ, chưa có 12 bạn chung.'], ['12 bạn', false, '12 là số bạn ở cả hai.']],
        fallback: [
          { ask: 'Một bạn chỉ ở CLB AI có được tính là “ở ít nhất một câu lạc bộ” không?', fig: row(12), simpler: '“Ít nhất một” nghĩa là một hoặc nhiều hơn.',
            options: [['Có', true, 'Đúng: ở một câu lạc bộ đã là ít nhất một.'], ['Không', false, '“Ít nhất một” không đòi hỏi phải ở cả hai.']] },
          { ask: 'Vậy cộng 18 chỉ AI, 12 cả hai và 13 chỉ Web được bao nhiêu?', answer: '43', simpler: 'Cộng 18 với 12 trước.', why: '43 bạn, mỗi bạn đếm đúng một lần.' }
        ] },
      { ask: 'Lớp có 60 bạn. “Không ở câu lạc bộ nào” và “không ở cả hai cùng lúc” có giống nhau không?', simpler: 'Bạn chỉ ở CLB AI thuộc câu nào?',
        options: [['Giống nhau, đều 17 bạn', false, 'Bạn chỉ ở một câu lạc bộ cũng “không ở cả hai cùng lúc”.'], ['Khác: 17 bạn và 48 bạn', true, '60 − 43 = 17 không ở đâu; 60 − 12 = 48 không ở cả hai. Chênh 31 bạn chỉ ở một nơi.'], ['Khác: 17 bạn và 31 bạn', false, '31 chỉ là các bạn ở đúng một nơi, còn thiếu 17 bạn không ở đâu.']] }
    ],
    end: 'Ký hiệu: cả hai là <strong>A∩B</strong> (12), ít nhất một là <strong>A∪B</strong> (43), không nơi nào là <strong>(A∪B)ᶜ</strong> (17), không cả hai là <strong>(A∩B)ᶜ</strong> (48).'
  },
  friends: {
    title: 'Sửa lỗi: hỏi từng người “có ít nhất một không?”',
    steps: [
      atLeastOne('An', true, 'An học Anh.'), atLeastOne('Bình', true, 'Bình học Nhật.'), atLeastOne('Chi', true, 'Chi học cả hai, vẫn là ít nhất một.'), atLeastOne('Dũng', false, 'Dũng không học thứ tiếng nào.'),
      { ask: 'Ai nằm ở ô chung (học cả hai)?', fig: FRIENDS, simpler: 'Tìm hàng có hai chữ “Có”.',
        options: [['Chỉ Chi', true, 'Đúng: chỉ Chi có cả hai.'], ['An, Bình và Chi', false, 'Đó là những bạn học ít nhất một.'], ['An và Bình', false, 'Đó là những bạn học đúng một.']] },
      { ask: 'Nhóm khác trong lớp: 5 bạn học Anh, 4 bạn học Nhật, 2 bạn học cả hai. Bao nhiêu bạn học ít nhất một thứ tiếng? (nhập số)', answer: '7', simpler: '2 bạn chung đã nằm trong cả 5 lẫn 4.', why: '5 + 4 − 2 = 7.' }
    ],
    end: 'Ít nhất một = chỉ Anh + chỉ Nhật + cả hai. Với lớp 90 bạn (40, 30, 14): 40 + 30 − 14 = 56.'
  },
  bag: {
    title: 'Làm quen: túi 3 bi đỏ, 2 bi xanh',
    steps: [
      { ask: 'Nhắm mắt rút 1 viên. Bạn có thể lấy được màu nào?', fig: bag(() => false), simpler: 'Nhìn từng viên: Đ là đỏ, X là xanh. Có chữ nào khác không?',
        options: [['Chỉ màu đỏ', false, 'Trong túi vẫn có 2 viên xanh, nên có thể rút trúng.'], ['Đỏ hoặc xanh', true, 'Đúng. Đó là hai màu có thể xảy ra.'], ['Đỏ, xanh hoặc vàng', false, 'Trong túi không có bi vàng.']] },
      { ask: 'Rút thử vài lần (rút xong trả bi lại túi), rồi bấm “Đã thử”.', draw: true, fig: bag(() => false), simpler: 'Cứ bấm “Rút 1 viên” năm sáu lần và xem viên nào ra.',
        options: [['Đã thử', true, 'Mỗi viên đều có thể ra, lần sau không nhớ lần trước.']] },
      { ask: 'Đếm từng viên theo số 1–5: có mấy viên đỏ? (nhập số)', fig: bag(() => false), answer: '3', simpler: 'Đếm các ô ghi Đ: Đ1, Đ2, …', why: 'Đ1, Đ2, Đ3: ba viên đỏ trong năm viên.' },
      { ask: 'Có hai màu thì khả năng lấy bi đỏ có phải 50% không?', fig: bag((i) => i < 3), simpler: 'Năm viên được rút đều như nhau. Bao nhiêu viên trong 5 viên là đỏ?',
        options: [['Có, vì có 2 màu', false, 'Hai màu nhưng số viên khác nhau: 3 đỏ, 2 xanh. Ta rút viên, không rút màu.'], ['Không, là 3/5 = 60%', true, 'Đúng. Năm viên đồng khả năng, 3 viên đỏ: 3/5 = 60%.'], ['Không, là 3/2', false, '3/2 so đỏ với xanh và lớn hơn 1. Mẫu số phải là cả 5 viên.']] }
    ],
    end: 'Tập các viên có thể rút {1, 2, 3, 4, 5} gọi là <strong>không gian mẫu</strong>. Biến cố “đỏ” là nhóm {1, 2, 3}.'
  },
  orders: {
    title: 'Đếm trước đã: 1.000 đơn hàng',
    steps: [
      { ask: '700 đơn thanh toán trước, 10% trong đó bị hủy. Là mấy đơn?', answer: '70', simpler: '10% của 100 là 10. Vậy 10% của 700 là 7 lần như thế.', why: '10% của 700 = 70 đơn.' },
      { ask: '300 đơn thanh toán khi nhận hàng, 25% bị hủy. Là mấy đơn?', answer: '75', simpler: '25% là một phần tư. Chia 300 thành 4 phần bằng nhau.', why: '300 : 4 = 75 đơn. Nhóm nhỏ hơn mà lại hủy nhiều đơn hơn (75 > 70).' },
      { ask: 'Trong cả 1.000 đơn, có bao nhiêu phần trăm bị hủy? (nhập số)', answer: '14.5', simpler: 'Cộng 70 với 75, rồi xem 145 đơn trên 1.000 đơn là bao nhiêu trên 100.', why: '145/1.000 = 14,5%.' }
    ],
    end: 'Giờ thử đổi tỷ trọng đơn trả trước ở thí nghiệm bên dưới: tỷ lệ hủy của mỗi nhóm giữ nguyên, chỉ số đơn mỗi nhóm đổi.'
  },
  glasses: {
    title: 'Bước làm quen: chọn đúng nhóm rồi mới chia',
    steps: [
      { ask: 'Lớp 10 bạn, 4 bạn đeo kính, trong đó 3 nữ. Chọn một bạn trong số đeo kính. Ta cần quan tâm đến bao nhiêu người?', fig: glasses(() => ''), simpler: 'Đề đã biết bạn được chọn đeo kính. Ai không đeo kính thì không thể được chọn.',
        options: [['10 người', false, 'Bạn không đeo kính không thể là bạn được chọn.'], ['4 người', true, 'Đúng: chỉ còn 4 bạn đeo kính.'], ['3 người', false, '3 là số nữ trong nhóm, tức phần cần đếm, chưa phải cả nhóm đang xét.']] },
      { ask: 'Trong 4 bạn đang tô, mấy bạn là nữ? (nhập số)', fig: glasses((i) => (i < 4 ? 'a' : 'off')), answer: '3', simpler: 'Chỉ đếm chữ “Nữ” trong các ô được tô.', why: '3 bạn nữ trong nhóm đeo kính.' },
      { ask: 'Vậy khả năng bạn được chọn là nữ? (dạng a/b hoặc %)', fig: glasses((i) => (i < 3 ? 'a' : i === 3 ? 'b' : 'off')), answer: '3/4', simpler: 'Số nữ trong nhóm chia cho số người trong nhóm.', why: '3/4 = 75%.' },
      { ask: 'Con số 75% nói điều gì?', fig: glasses((i) => (i < 3 ? 'a' : i === 3 ? 'b' : 'off')), simpler: 'Mẫu số là 4 người nào?',
        options: [['Trong các bạn đeo kính, 75% là nữ', true, 'Đúng: “trong các bạn đeo kính” chính là nhóm đang xét.'], ['Trong các bạn nữ, 75% đeo kính', false, 'Cả lớp có 5 nữ, chỉ 3 bạn đeo kính: đó là 3/5, một câu hỏi khác.'], ['Cả lớp có 75% là nữ', false, 'Cả lớp 10 người có 5 nữ, tức 50%.']] }
    ],
    end: 'Người ta viết <strong>P(nữ ∣ đeo kính) = 3/4</strong>: sau dấu gạch đứng là nhóm đang xét.'
  },
  inbox: {
    title: 'Áp dụng: 300 email, bộ lọc gắn cờ 50 thư',
    steps: [
      { ask: '50 thư bị gắn cờ, trong đó 45 là spam; ngoài nhóm gắn cờ còn 15 spam. Biết một thư ĐÃ bị gắn cờ, khả năng nó là spam: mẫu số là bao nhiêu?', simpler: '“Biết thư đã bị gắn cờ” nghĩa là chỉ nhìn các thư bị gắn cờ.',
        options: [['50', true, 'Đúng: chỉ xét 50 thư bị gắn cờ.'], ['300', false, 'Ta thu nhỏ đề xuống 10 thư để đếm bằng mắt.'], ['60', false, '60 là tổng số spam (45 + 15), dùng khi đề hỏi “biết thư là spam”.']],
        fallbackOn: '300',
        fallback: [
          { ask: '10 thư: có mấy thư bị gắn cờ ⚑? (nhập số)', fig: mails(() => ''), answer: '4', simpler: 'Đếm các ô có ⚑.', why: '4 thư bị gắn cờ.' },
          { ask: 'Trong 4 thư đó, mấy thư là spam ✕? (nhập số)', fig: mails((i) => (i < 4 ? 'a' : 'off')), answer: '3', simpler: 'Chỉ đếm ✕ trong các ô được tô.', why: '3 thư spam, 1 thư thường.' },
          { ask: 'Khả năng thư bị gắn cờ là spam? (dạng a/b)', fig: mails((i) => (i < 3 ? 'a' : i === 3 ? 'b' : 'off')), answer: '3/4', simpler: 'Số spam trong nhóm chia số thư trong nhóm.', why: '3/4 = 75%. Sáu thư ngoài nhóm không tham gia phép chia.' }
        ] },
      { ask: 'Quay lại 300 email: tỷ lệ spam trong các thư bị gắn cờ? (dạng a/b hoặc %)', answer: '45/50', simpler: 'Làm đúng như với 10 thư: đếm nhóm gắn cờ, đếm spam trong nhóm, rồi chia.', why: '45/50 = 90%.' },
      { ask: 'Vì sao không cộng thêm 15 spam ngoài nhóm vào tử số?', simpler: '15 thư đó có bị gắn cờ không?',
        options: [['Vì chúng không bị gắn cờ, nên không thuộc nhóm đang xét', true, 'Đúng: cả tử và mẫu đều nằm trong nhóm gắn cờ.'], ['Vì 15 là số nhỏ', false, 'Lớn hay nhỏ không quyết định; thuộc nhóm đang xét hay không mới quyết định.'], ['Vì chúng không phải spam', false, 'Chúng là spam, chỉ là bộ lọc không gắn cờ.']] }
    ],
    end: 'Đến bước S bạn sẽ tự làm trên đề mới, không có gợi ý này.'
  }
};

export const LESSON_LADDERS = {
  'ch01-sample-space': { L: ['bag'], E: ['orders'] },
  'ch01-event-algebra': { L: ['club'] },
  'ch01-conditional': { L: ['glasses', 'inbox'] }
};

/** true đúng, false sai, null là trống/sai định dạng. */
export const gradeStep = (step, input) => (step.answer !== undefined ? gradePrecheck(input, step.answer) : step.options[input][1]);

/** HOF: dựng một thang; `queue` thay đổi khi cần chèn các bước nhỏ rồi mới đi tiếp. */
export function mountLadder(host, ladder, onDone = () => {}) {
  let queue = ladder.steps;
  const saveKey = `statlens-ladder:${ladder.title}:${globalThis.location?.hash.split('/')[3] || ''}`;
  const doneKey = `${saveKey}:done`;
  let at = globalThis.localStorage?.getItem(doneKey) ? queue.length
    : Math.min(Number(globalThis.localStorage?.getItem(saveKey)) || 0, queue.length - 1);
  host.innerHTML = `<section class="fd-pre fd-ladder"><h3>${ladder.title}</h3><div data-body></div></section>`;
  const body = host.querySelector('[data-body]');

  const paint = (focus) => {
    const step = queue[at];
    if (!step) {
      globalThis.localStorage?.setItem(doneKey, '1');
      body.innerHTML = `<p class="ok" tabindex="-1">✓ Xong phần làm quen.</p><p>${ladder.end}</p><button type="button" class="btn btn-soft" data-again>Làm lại từ đầu</button>`;
      body.querySelector('[data-again]').addEventListener('click', () => { globalThis.localStorage?.removeItem(saveKey); globalThis.localStorage?.removeItem(doneKey); queue = ladder.steps; at = 0; paint(true); });
      if (focus) body.querySelector('p').focus({ preventScroll: true });
      onDone();
      return;
    }
    body.innerHTML = `
      <p class="sv-hint">Câu ${at + 1}/${queue.length}</p>
      <p tabindex="-1" data-ask><strong>${step.ask}</strong></p>
      ${step.fig || ''}
      ${step.items ? `<div class="fd-items" role="group" aria-label="Chạm vào từng mục để đánh dấu và đếm">${step.items.map((label) => `<button type="button" class="fd-item" aria-pressed="false">${label}</button>`).join('')}</div><p class="sv-hint" data-marked aria-live="polite">Đã đánh dấu 0.</p>` : ''}
      ${step.draw ? '<button type="button" class="btn btn-secondary" data-draw>Rút 1 viên (trả lại túi)</button><p data-drawn aria-live="polite"></p>' : ''}
      ${step.answer !== undefined
    ? '<form class="flex wrap gap-2"><input class="form-control" aria-label="Câu trả lời" autocomplete="off"><button class="btn btn-primary">Kiểm tra</button></form>'
    : `<div class="choices">${step.options.map(([label], i) => `<button type="button" class="choice" data-opt="${i}">${label}</button>`).join('')}</div>`}
      <button type="button" class="btn btn-soft mt-2" data-help>Giải thích đơn giản hơn</button>
      <button type="button" class="btn btn-soft mt-2" data-retry>Thử lại</button>
      <button type="button" class="btn btn-soft mt-2" data-rest>Lưu và nghỉ</button>
      <div class="exercise-fb" data-fb aria-live="polite"></div>`;
    const fb = body.querySelector('[data-fb]');
    const go = () => { at += 1; paint(true); };
    const offerNext = (why) => {
      fb.innerHTML = `<p><strong class="ok">Đúng.</strong> ${why}</p><button type="button" class="btn btn-primary" data-go>Tiếp</button>`;
      fb.querySelector('[data-go]').addEventListener('click', go);
    };
    body.querySelector('[data-retry]').addEventListener('click', () => paint(true));
    body.querySelector('[data-rest]').addEventListener('click', () => {
      globalThis.localStorage?.setItem(saveKey, String(Math.min(at, ladder.steps.length - 1)));
      globalThis.location.hash = 'dashboard';
    });
    body.querySelector('[data-help]').addEventListener('click', () => { fb.innerHTML = `<p>${step.simpler}</p>`; });
    body.querySelector('form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = gradeStep(step, body.querySelector('input').value);
      if (result === null) fb.innerHTML = '<p>Hãy nhập một số hoặc phân số. Chưa tính là sai.</p>';
      else if (result) offerNext(step.why);
      else fb.innerHTML = `<p><strong class="bad">Chưa đúng.</strong> ${step.simpler}</p>`;
    });
    body.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      const [label, ok, why] = step.options[b.dataset.opt];
      body.querySelectorAll('[data-opt]').forEach((x) => x.classList.remove('is-right', 'is-wrong'));
      b.classList.add(ok ? 'is-right' : 'is-wrong');
      if (ok) return offerNext(why);
      fb.innerHTML = `<p><strong class="bad">Chưa đúng.</strong> ${why}</p>`;
      if (step.fallbackOn === label) {
        fb.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-primary" data-small>${step.fallbackLabel || 'Thử với 10 thư'}</button>`);
        fb.querySelector('[data-small]').addEventListener('click', () => {
          queue = [...queue.slice(0, at), ...step.fallback, ...queue.slice(at + 1)];
          paint(true);
        });
      }
    }));
    body.querySelectorAll('.fd-item').forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      body.querySelector('[data-marked]').textContent = `Đã đánh dấu ${body.querySelectorAll('.fd-item[aria-pressed="true"]').length}.`;
    }));
    let draws = 0;
    body.querySelector('[data-draw]')?.addEventListener('click', () => {
      draws += 1;
      const n = 1 + Math.floor(Math.random() * 5);
      body.querySelector('[data-drawn]').textContent = `Lần ${draws}: viên số ${n}, màu ${n <= 3 ? 'đỏ' : 'xanh'}.`;
    });
    if (focus) body.querySelector('[data-ask]').focus({ preventScroll: true });
  };
  paint(false);
}

export function mountLessonLadders(host, lessonId, stage, rest = null) {
  const own = LESSON_LADDERS[lessonId]?.[stage]?.map((key) => LADDERS[key]);
  const ladders = own || (stage === 'L' && !LESSON_LADDERS[lessonId] ? [starterLadder(lessonId)].filter(Boolean) : []);
  const slot = () => host.appendChild(host.ownerDocument.createElement('div'));
  // Ba bài mẫu: mỗi lúc một nhiệm vụ. Phần còn lại (`rest`) chờ làm xong hoặc chủ động bỏ qua.
  if (!own || !rest) return ladders.forEach((ladder) => mountLadder(slot(), ladder));
  const skip = host.ownerDocument.createElement('button');
  skip.type = 'button';
  skip.className = 'btn btn-soft';
  skip.textContent = 'Bỏ qua phần làm quen (không ghi thành tích)';
  let next = 0;
  let open = false;
  rest.hidden = true;
  const advance = () => {
    if (next < ladders.length) return mountLadder(slot(), ladders[next++], advance);
    open = true;
    rest.hidden = false;
    skip.remove();
    return undefined;
  };
  skip.addEventListener('click', () => {
    while (next < ladders.length) mountLadder(slot(), ladders[next++]);
    if (!open) advance();
  });
  advance();
  if (!open) host.after(skip);
  return undefined;
}
