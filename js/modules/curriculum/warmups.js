/**
 * Thang dẫn từng bước cho ba bài mẫu (V12, đợt B): mỗi màn một quyết định, có “Tôi chưa hiểu”.
 * Không chấm điểm, không ghi Error DNA: đây là phần làm quen trước khi tự giải ở bước S.
 */
import { gradePrecheck } from './foundation.js';
import { starterLadder } from './starters.js';


const SHOP = 'Cửa hàng giả lập có 1.000 đơn: 700 đơn trả trước (10% bị hủy), 300 đơn trả khi nhận hàng (25% bị hủy). Chọn ngẫu nhiên một đơn, mọi đơn có cơ hội như nhau.';
const CLUB = 'Lớp 60 sinh viên: 30 bạn ở CLB AI, 25 bạn ở CLB Web, 12 bạn ở cả hai.';
const SURVEY = 'Khảo sát 90 sinh viên: 40 bạn học tiếng Anh, 30 bạn học tiếng Nhật, 14 bạn học cả hai.';

const MAIL = 'Hộp thư giả lập có 300 thư, 60 thư là thư rác. Bộ lọc gắn cờ 50 thư, trong đó 45 thư là rác; 15 thư rác còn lại không bị gắn cờ.';

export const LADDERS = {
  club: {
    title: 'Làm quen: đếm tên và đếm người',
    steps: [
      { ask: 'Danh sách AI ghi An, Bình, Chi. Danh sách Web ghi Chi, Dũng. Hai danh sách có 5 cái tên. Có mấy người khác nhau?', simpler: 'Chi có tên ở mấy danh sách?',
        options: [['5 người', false, 'Chi có tên ở cả hai danh sách nên bị tính hai lần.'], ['4 người', true, 'An, Bình, Chi, Dũng. Chi chỉ là một người.'], ['3 người', false, 'Chi có tên hai lần nhưng vẫn là một người, không bỏ hẳn Chi.']] },
      { ask: 'Hai phương án đăng ký cho một lớp 60 sinh viên, phương án nào cũng có 30 bạn ở CLB AI và 25 bạn ở CLB Web. Phương án I có 12 bạn ở cả hai, phương án II có 20 bạn ở cả hai. Phương án nào tiếp cận nhiều sinh viên khác nhau hơn?', simpler: 'Phần chung càng lớn thì càng nhiều người bị tính trùng.',
        options: [['Phương án I, nhiều hơn 8 bạn', true, 'I: 30 + 25 − 12 = 43 người. II: 30 + 25 − 20 = 35 người. Chênh 8.'], ['Phương án II, nhiều hơn 8 bạn', false, 'Phần chung lớn hơn nghĩa là trùng nhiều hơn, nên số người khác nhau ít đi.'], ['Bằng nhau, đều 55 bạn', false, '55 là số lượt đăng ký, chưa trừ những bạn có tên ở cả hai.']] }
    ],
    end: 'Cộng hai danh sách là đếm tên. Muốn đếm người thì mỗi người chỉ được tính một lần.'
  },
  /* Bước N của 1.2: hai câu phủ định nghe giống nhau trên cùng bốn vùng. */
  negations: {
    title: 'Hai câu nghe giống nhau, hai nhóm khác nhau',
    steps: [
      { ask: `${CLUB} Bao nhiêu bạn không tham gia câu lạc bộ nào?`, simpler: 'Lấy cả lớp, bỏ mọi bạn có tên ở ít nhất một danh sách.',
        options: [['17 bạn', true, '60 − 43 = 17: chỉ vùng ngoài cả hai vòng.'], ['48 bạn', false, '48 = 60 − 12 vẫn còn 31 bạn ở đúng một câu lạc bộ.'], ['5 bạn', false, '60 − 30 − 25 đã trừ 12 bạn chung hai lần.']] },
      { ask: `${CLUB} Bao nhiêu bạn không cùng lúc tham gia cả hai?`, simpler: 'Bạn chỉ ở CLB AI có ở cả hai cùng lúc không?',
        options: [['17 bạn', false, 'Còn thiếu 31 bạn ở đúng một câu lạc bộ: họ cũng không ở cả hai cùng lúc.'], ['48 bạn', true, '60 − 12 = 48: mọi vùng trừ vùng chung. Nhiều hơn 17 đúng 31 bạn, là những bạn ở đúng một câu lạc bộ.'], ['31 bạn', false, '31 là bạn ở đúng một câu lạc bộ, còn thiếu 17 bạn không ở đâu.']] }
    ],
    end: `${CLUB} Viết gọn: cả hai là <strong>A∩B</strong> (12), ít nhất một là <strong>A∪B</strong> (43), không nơi nào là <strong>(A∪B)ᶜ</strong> (17), không cùng lúc cả hai là <strong>(A∩B)ᶜ</strong> (48).`
  },
  friends: {
    title: 'Sửa lỗi: phân biệt “ít nhất một” và “đúng một”',
    steps: [
      { ask: `${SURVEY} Cách nào đếm đúng số bạn học ít nhất một trong hai thứ tiếng?`, simpler: '14 bạn học cả hai đã nằm trong cả 40 lẫn 30.',
        options: [['40 + 30 − 14 = 56', true, 'Mỗi người được đếm đúng một lần.'], ['40 + 30 = 70', false, '14 bạn học cả hai bị đếm hai lần.'], ['40 + 30 + 14 = 84', false, 'Cách này đếm 14 bạn chung ba lần.']] },
      { ask: `${SURVEY} Một báo cáo ghi “40 bạn chỉ học tiếng Anh”. Sai ở đâu?`, simpler: '40 bạn học tiếng Anh gồm những ai?',
        options: [['40 gồm cả 14 bạn học cả hai; chỉ học tiếng Anh là 26', true, '40 − 14 = 26 chỉ Anh, 16 chỉ Nhật; đúng một thứ tiếng là 42 bạn.'], ['Phải lấy 40 + 14 = 54', false, '14 bạn chung đã nằm trong 40, không cộng thêm.'], ['Không sai', false, '“Chỉ học tiếng Anh” loại những bạn học cả tiếng Nhật.']] }
    ],
    end: 'Ít nhất một = chỉ Anh + chỉ Nhật + cả hai. Đúng một = chỉ Anh + chỉ Nhật.'
  },
  outcomes: {
    title: 'Làm quen: một đơn hàng có thể rơi vào trường hợp nào?',
    steps: [
      { ask: 'Cửa hàng giả lập có 1.000 đơn trong tháng: 700 đơn thanh toán trước, 300 đơn thanh toán khi nhận hàng. Mỗi đơn có đúng một hình thức thanh toán và một trạng thái cuối tháng (hủy hoặc không hủy). Chọn ngẫu nhiên một đơn và ghi cả hai thông tin. Cần phân biệt những kết quả nào để mỗi đơn thuộc đúng một nhóm?', simpler: 'Ghi hai thuộc tính cùng lúc: hình thức thanh toán trước, rồi trạng thái.',
        options: [['Hai kết quả: trả trước, trả khi nhận', false, 'Cách này bỏ mất trạng thái hủy hay không.'], ['Hai kết quả: hủy, không hủy', false, 'Cách này bỏ mất hình thức thanh toán.'], ['Bốn kết quả: mỗi hình thức ghép với mỗi trạng thái', true, 'Trả trước–hủy, trả trước–không hủy, khi nhận–hủy, khi nhận–không hủy. Tập bốn kết quả này là không gian mẫu.'], ['Tôi chưa biết', false, 'Không sao. Đọc lại: mỗi đơn có hai thông tin, mỗi thông tin hai khả năng.']] }
    ],
    end: 'Tập mọi kết quả có thể ghi được gọi là <strong>không gian mẫu</strong>. Một nhóm kết quả, ví dụ mọi đơn bị hủy, là một <strong>biến cố</strong>.'
  },
  orders: {
    title: 'Đọc cây đơn hàng trước khi thử',
    steps: [
      { ask: `${SHOP} Cây có 4 lá (hình thức thanh toán × hủy hoặc không). Bốn lá có cùng xác suất 25% không?`, simpler: 'So số đơn đi vào từng lá.',
        options: [['Có, vì cây có 4 lá', false, 'Số lá không quyết định xác suất; số đơn rơi vào mỗi lá mới quyết định.'], ['Không, vì mỗi lá nhận một số đơn khác nhau', true, 'Bốn lá là 7%, 63%, 7,5% và 22,5%, tổng 100%.'], ['Không thể biết vì đơn được chọn ngẫu nhiên', false, 'Từng lượt chọn thì chưa biết, nhưng xác suất mỗi lá tính được từ dữ liệu.']] },
      { ask: `${SHOP} Một báo cáo viết: “Nhóm trả khi nhận có tỷ lệ hủy cao hơn, nên chắc chắn góp nhiều đơn hủy hơn.” Lý lẽ này thế nào?`, simpler: 'Thử nghĩ nếu nhóm trả khi nhận chỉ còn rất ít đơn.',
        options: [['Đúng: tỷ lệ cao hơn thì luôn nhiều đơn hủy hơn', false, 'Nếu trả trước chiếm 900 đơn, khi nhận 100 đơn thì đơn hủy là 90 và 25: kết luận đảo ngược.'], ['Chưa đủ: số đơn hủy còn phụ thuộc nhóm đó có bao nhiêu đơn', true, 'Hiện tại là 75 so với 70. Nhưng nếu trả trước chiếm 90% thì là 25 so với 90.'], ['Sai: nhóm đông hơn luôn góp nhiều đơn hủy hơn', false, 'Hiện tại nhóm trả trước đông hơn mà chỉ có 70 đơn hủy, ít hơn 75.']] }
    ],
    end: 'Giờ thử đổi tỷ trọng đơn trả trước ở thí nghiệm bên dưới: tỷ lệ hủy của mỗi nhóm giữ nguyên, số đơn mỗi nhóm đổi.'
  },
  inbox: {
    title: 'Làm quen: đã biết điều gì thì mẫu số đổi ra sao?',
    steps: [
      { ask: `${MAIL} Một thư ĐÃ bị gắn cờ. Muốn biết xác suất nó là thư rác, nhóm nào là mẫu số?`, simpler: '“Đã bị gắn cờ” thu hẹp nhóm đang xét.',
        options: [['50 thư bị gắn cờ', true, 'Chỉ xét 50 thư bị gắn cờ: P(rác | gắn cờ) = 45/50 = 90%.'], ['Cả 300 thư trong hộp', false, '45/300 là xác suất một thư bất kỳ vừa bị gắn cờ vừa là rác.'], ['60 thư rác', false, '45/60 trả lời câu ngược: trong thư rác, bao nhiêu bị gắn cờ.']] },
      { ask: `${MAIL} Một báo cáo viết: “Bộ lọc bắt được 75% thư rác, nên thư bị gắn cờ có 75% là rác”. Sai ở đâu?`, simpler: 'Hai tỷ lệ này có cùng mẫu số không?',
        options: [['Đổi chỗ điều kiện: hai tỷ lệ khác mẫu số', true, '45/60 = 75% thư rác bị bắt, còn 45/50 = 90% thư bị gắn cờ là rác.'], ['Không sai: hai tỷ lệ cùng là 45 thư', false, 'Cùng tử số 45 nhưng mẫu số là 60 thư rác và 50 thư bị gắn cờ.'], ['Phải cộng 15 thư rác lọt vào tử số', false, '15 thư đó không bị gắn cờ nên không thuộc nhóm đang xét.']] }
    ],
    end: `Ký hiệu: <strong>P(rác ∣ gắn cờ)</strong>, sau dấu gạch đứng là nhóm đã biết. Đến bước S bạn sẽ tự làm trên đề mới.`
  }
};

export const LESSON_LADDERS = {
  'ch01-sample-space': { L: ['outcomes'], E: ['orders'] },
  'ch01-event-algebra': { L: ['club'] },
  'ch01-conditional': { L: ['inbox'] }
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
      try { globalThis.localStorage?.setItem(doneKey, '1'); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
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
      try { globalThis.localStorage?.setItem(saveKey, String(Math.min(at, ladder.steps.length - 1))); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ }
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
