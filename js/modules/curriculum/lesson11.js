/**
 * Bài 1.1 (04H): cây đơn hàng mở từng nhánh (L), ba thẻ dự đoán trước thí nghiệm (E),
 * đọc từng đường và hai mẫu số (N), tự dựng bốn nhóm ở bối cảnh mới (S). Không ghi điểm, không ghi Error DNA.
 */

const vi = (x, d = 2) => x.toLocaleString('vi-VN', { maximumFractionDigits: d });
const sum = (list) => list.reduce((all, x) => all + x, 0);

/** 1.000 đơn: tỷ trọng trả trước w (%), tỷ lệ hủy a, b (%). Lá: trước-hủy, trước-không, nhận-hủy, nhận-không. */
export function orderLeaves(w = 70, a = 10, b = 25, total = 1000) {
  const pre = (total * w) / 100;
  const cod = total - pre;
  return [(pre * a) / 100, (pre * (100 - a)) / 100, (cod * b) / 100, (cod * (100 - b)) / 100];
}

const load = (storage, key, start) => { try { return { ...start, ...JSON.parse(storage?.getItem(key) || '{}') }; } catch { return { ...start }; } };
const save = (storage, key, state) => { try { storage?.setItem(key, JSON.stringify(state)); } catch { /* bộ nhớ đầy: vẫn học tiếp được */ } };

/* ---------- L: cây chỉ ghi tên nhóm, chưa có số hủy ---------- */

const BRANCHES = [['pre', 'Trả trước (700 đơn)', 'Trả trước'], ['cod', 'Trả khi nhận (300 đơn)', 'Trả khi nhận']];

export function treeHtml(open = []) {
  const node = ([id, label, name]) => {
    const on = open.includes(id);
    return `<li><button type="button" class="btn btn-secondary btn-sm mt-2" data-branch="${id}" aria-expanded="${on}">${on ? 'Đóng' : 'Mở'} nhánh ${label}</button>
      ${on ? `<ul><li>${name} · hủy</li><li>${name} · không hủy</li></ul>` : ''}</li>`;
  };
  const read = open.length === 2 ? `<div class="lens-callout-box mt-2" role="status">
    <p><strong>Đọc một đường:</strong> gốc “1.000 đơn” → “Trả trước” → “hủy”. <strong>Phép thử:</strong> chọn đều một đơn trong 1.000 đơn. <strong>Kết quả</strong> được ghi là cặp (cách trả tiền, trạng thái), không phải mã đơn.</p>
    <p class="mb-0"><strong>Không gian mẫu Ω</strong> gồm bốn cặp ở bốn lá. <strong>Biến cố</strong> “đơn bị hủy” gồm hai lá có chữ “hủy” (không tính “không hủy”). Mỗi đơn chỉ đi theo một đường.</p></div>` : '';
  return `<p class="mt-2"><strong>Cây đơn hàng:</strong> 1.000 đơn</p><ul>${BRANCHES.map(node).join('')}</ul>${read}`;
}

export function mountOrderTree(host, state, onChange) {
  host.innerHTML = treeHtml(state.open);
  host.onclick = (e) => {
    const button = e.target.closest('[data-branch]');
    if (!button) return;
    const id = button.dataset.branch;
    const open = state.open || [];
    state.open = open.includes(id) ? open.filter((x) => x !== id) : [...open, id];
    onChange();
    host.innerHTML = treeHtml(state.open);
    host.querySelector(`[data-branch="${id}"]`).focus({ preventScroll: true });
  };
}

/* ---------- E: mỗi thẻ một việc ---------- */

const STORY = 'Dữ liệu giả lập: 1.000 đơn gồm 700 đơn trả trước, trong đó 10% bị hủy, và 300 đơn trả khi nhận, trong đó 25% bị hủy.';

/* Lựa chọn: [lời, phản hồi]; phương án đúng là chỉ số `right`. */
export const E_CARDS = [
  { id: 'equal', ask: 'Khi chọn đều một trong 1.000 đơn, bốn nhóm (cách trả tiền × hủy hay không) có nhất thiết cùng chiếm 25% không?', right: 1,
    options: [['Có, vì có bốn nhóm', 'Chọn đều là chọn đều từng ĐƠN, không phải chọn đều từng nhóm. Trong 700 đơn trả trước, nhóm hủy và nhóm không hủy có bằng nhau không?'],
      ['Không nhất thiết, vì số đơn mỗi nhóm có thể khác nhau', 'Riêng nhánh trả trước đã có 70 đơn hủy và 630 đơn không hủy, hai nhóm rất khác nhau.'],
      ['Không thể biết, vì đơn được chọn ngẫu nhiên', 'Ngẫu nhiên là không biết trước đơn nào được chọn, nhưng số đơn trong mỗi nhóm thì tính được từ đề.']] },
  { id: 'more', ask: 'Nhóm thanh toán nào có NHIỀU đơn bị hủy hơn?', right: 1,
    options: [['Trả trước', 'Trả trước đông hơn nhưng tỷ lệ hủy thấp hơn. 10% của 700 là bao nhiêu đơn, 25% của 300 là bao nhiêu đơn?'],
      ['Trả khi nhận', '25% của 300 là 75 đơn, còn 10% của 700 là 70 đơn. Tỷ lệ cao hơn và số đơn cũng nhiều hơn, nhưng hai điều đó không phải lúc nào cũng đi cùng.'],
      ['Hai nhóm bằng nhau', 'Hãy đổi từng tỷ lệ ra số đơn của đúng nhóm đó rồi so.']] },
  { id: 'rate', ask: 'Tỷ lệ đơn bị hủy trong cả 1.000 đơn là bao nhiêu?', right: 0,
    options: [['14,5%', '145 đơn hủy trên 1.000 đơn: nhóm đông hơn kéo tỷ lệ chung về gần 10%.'],
      ['17,5%', '17,5% là trung bình của 10% và 25% như thể hai nhóm đông bằng nhau. Ở đây là 700 và 300.'],
      ['35%', '35% là cộng hai tỷ lệ của hai nhóm khác nhau. Mỗi tỷ lệ tính trên nhóm riêng, không cộng thẳng được.'],
      ['50%', '50% là đếm 2 nhóm “hủy” trên 4 nhóm, coi bốn nhóm đông bằng nhau.']] }
];
export const UNKNOWN_HELP = {
  equal: 'Mở riêng nhánh trả trước: 700 đơn chia thành hủy và không hủy. Hai phần này có bằng nhau khi chỉ 10% bị hủy không?',
  more: '“10% của 700 đơn” nghĩa là cứ 100 đơn trả trước có 10 đơn hủy.',
  rate: 'Cần hai con số: tổng số đơn hủy của cả hai nhóm, và tổng số đơn của cửa hàng.'
};

/** Hiện lần lượt từng thẻ; `onReady` chạy một lần khi đã trả lời hết hoặc chủ động bỏ qua. */
export function mountOrderCards(host, { user, storage = globalThis.localStorage, onReady = () => {}, onAnswer = () => {} } = {}) {
  const key = `statlens_11e:${user?.id || 'guest'}`;
  const state = load(storage, key, { picks: {}, skipped: false });
  let ready = false;
  const draw = () => {
    const open = E_CARDS.findIndex((c) => state.picks[c.id] === undefined);
    const shown = state.skipped || open < 0 ? E_CARDS.filter((c) => state.picks[c.id] !== undefined) : E_CARDS.slice(0, open + 1);
    host.innerHTML = shown.map((card) => {
      const pick = state.picks[card.id];
      const answered = pick !== undefined;
      const help = pick === 'x' ? UNKNOWN_HELP[card.id] : answered ? card.options[pick][1] : '';
      const ok = pick === card.right;
      return `<section class="fd-pre mb-3" data-card="${card.id}">
        <p>${STORY}</p><p id="card-${card.id}"><strong>${card.ask}</strong></p>
        <div class="choices" role="group" aria-labelledby="card-${card.id}">
          ${card.options.map(([label], i) => `<button type="button" class="choice${pick === i ? (ok ? ' is-right' : ' is-wrong') : ''}" data-pick="${i}" aria-pressed="${pick === i}">${label}</button>`).join('')}
          <button type="button" class="choice" data-pick="x" aria-pressed="${pick === 'x'}">Tôi chưa biết</button>
        </div>
        <div class="exercise-fb" aria-live="polite">${answered ? `<p><strong class="${ok ? 'ok' : ''}">${ok ? 'Đúng.' : pick === 'x' ? 'Gợi ý:' : 'Thử xem lại:'}</strong> ${help}</p>` : ''}</div>
      </section>`;
    }).join('') + (!state.skipped && open >= 0 ? '<button type="button" class="btn btn-soft btn-sm" data-skip>Bỏ qua các câu này, xem thí nghiệm</button>' : '');
    if (!ready && (state.skipped || open < 0)) { ready = true; onReady(); }
  };
  host.onclick = (e) => {
    const option = e.target.closest('[data-pick]');
    if (option) {
      const id = option.closest('[data-card]').dataset.card;
      const pick = option.dataset.pick === 'x' ? 'x' : Number(option.dataset.pick);
      state.picks[id] = pick;
      save(storage, key, state);
      onAnswer({ card: id, predicted: pick });
      draw();
      host.querySelector(`[data-card="${id}"] [data-pick="${pick}"]`)?.focus({ preventScroll: true });
    } else if (e.target.closest('[data-skip]')) {
      state.skipped = true;
      save(storage, key, state);
      draw();
    }
  };
  draw();
}

/* ---------- N: từng đường đi và hai mẫu số ---------- */

export const PATHS = [
  ['Trả trước · hủy', '0,7 × 0,1 = 0,07', 70], ['Trả trước · không hủy', '0,7 × 0,9 = 0,63', 630],
  ['Trả khi nhận · hủy', '0,3 × 0,25 = 0,075', 75], ['Trả khi nhận · không hủy', '0,3 × 0,75 = 0,225', 225]
];
export const eventSum = (chosen) => sum(chosen.map((i) => PATHS[i][2]));

export function mountPaths(host) {
  let chosen = [];
  let within = true;
  host.innerHTML = `<section class="fd-pre mt-3" aria-labelledby="paths-title">
    <h4 id="paths-title">Bật từng đường trên cây đơn hàng (dữ liệu giả lập)</h4>
    <p>1.000 đơn: 700 trả trước (10% hủy), 300 trả khi nhận (25% hủy). Xác suất một lá là tích các xác suất dọc đường tới lá đó, kể cả lá “không hủy”. Các lá rời nhau nên biến cố gồm nhiều lá thì cộng lại.</p>
    <div class="vl-chips" role="group" aria-label="Chọn lá">${PATHS.map(([name], i) => `<button type="button" class="vl-chip" data-path="${i}" aria-pressed="false">${name}</button>`).join('')}</div>
    <div data-sum aria-live="polite"></div>
    <p class="mt-3"><strong>Cùng 70 đơn, hai mẫu số:</strong></p>
    <div class="vl-chips" role="group" aria-label="Chọn mẫu số"><button type="button" class="vl-chip" data-base="1" aria-pressed="true">Trong đơn trả trước</button><button type="button" class="vl-chip" data-base="0" aria-pressed="false">Trong toàn cửa hàng</button></div>
    <p data-ratio aria-live="polite"></p>
    <details class="worked-box mb-2" data-compare><summary><strong>Đối chiếu: khi nào đếm lá cho kết quả sai?</strong></summary>
      <p class="mt-2">Tung hai lần một đồng xu cân đối, độc lập (N là ngửa, S là sấp). Bốn chuỗi NN, NS, SN, SS đồng khả năng, nhưng số mặt ngửa 0, 1, 2 có xác suất 1/4, 1/2, 1/4.</p>
      <p>Đồng xu rồi xúc xắc, đều cân đối và độc lập: ra sấp thì tung xu lần nữa (SS, SN), ra ngửa thì gieo xúc xắc (N1…N6, mỗi lá 1/12). “Ngửa rồi ra số chẵn” là N2, N4, N6: 1/4. “N5 hoặc N6” là 1/6.</p>
      <p>Dịch vụ AI (dữ liệu bài học): yêu cầu trúng bộ nhớ đệm thì trả lời và dừng; trượt thì gọi mô hình, mô hình thành công hoặc lỗi. Cây có ba đường kết thúc, không phải bốn. Nếu bộ nhớ đệm cũng có thể lỗi thì phải vẽ lại cây theo quy trình mới.</p>
      <label for="when-wrong">Tự giải thích: khi nào đếm lá cho kết quả sai? (tự đối chiếu, không chấm)</label>
      <textarea id="when-wrong" class="form-control" rows="2"></textarea></details>
    <details class="mb-0"><summary>Nâng cao</summary><p class="sv-hint mb-0">Nâng cao: 10% là xác suất có điều kiện; cộng hai lá hủy là xác suất toàn phần (bài 1.6 và 1.8). Đổi tỷ trọng trong mô phỏng mà giữ nguyên hai tỷ lệ hủy không chứng minh rằng đổi cách thanh toán sẽ làm khách hủy ít đi.</p></details>
  </section>`;
  const paint = () => {
    host.querySelectorAll('[data-path]').forEach((b) => b.setAttribute('aria-pressed', String(chosen.includes(Number(b.dataset.path)))));
    host.querySelectorAll('[data-base]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.base === '1') === within)));
    host.querySelector('[data-sum]').innerHTML = chosen.length
      ? `<ul>${chosen.map((i) => `<li>${PATHS[i][0]}: ${PATHS[i][1]}, tức ${vi(PATHS[i][2], 0)}/1.000 đơn</li>`).join('')}</ul><p>Biến cố gồm các lá đang chọn: <strong>${vi(eventSum(chosen), 0)}/1.000 = ${vi(eventSum(chosen) / 1000, 3)}</strong>.</p>`
      : '<p class="sv-hint">Chọn một hoặc nhiều lá.</p>';
    host.querySelector('[data-ratio]').textContent = within
      ? 'Trong 700 đơn trả trước có 70 đơn hủy: 70/700 = 10%. Mẫu số là riêng nhóm trả trước.'
      : 'Trong cả 1.000 đơn có 70 đơn vừa trả trước vừa hủy: 70/1.000 = 7%. Mẫu số là toàn cửa hàng.';
  };
  host.onclick = (e) => {
    const path = e.target.closest('[data-path]');
    const base = e.target.closest('[data-base]');
    if (path) { const i = Number(path.dataset.path); chosen = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i].sort(); }
    else if (base) within = base.dataset.base === '1';
    else return;
    paint();
  };
  paint();
}

/* ---------- S: tự dựng bốn nhóm ở bối cảnh mới ---------- */

/* [đơn vị, tên kênh 1, tổng, trễ, tên kênh 2, tổng, trễ] */
export const VARIANTS = [
  ['yêu cầu hỗ trợ', 'chat', 120, 12, 'email', 80, 20],
  ['phiếu bảo hành', 'cửa hàng', 150, 30, 'trực tuyến', 50, 5],
  ['chuyến giao', 'ca sáng', 90, 9, 'ca chiều', 60, 15],
  ['hồ sơ', 'Hà Nội', 160, 8, 'Đà Nẵng', 40, 10]
];
export const groupsOf = ([, , n1, late1, , n2, late2]) => [late1, n1 - late1, late2, n2 - late2];
const labelsOf = ([, a, , , b]) => [`${a} · trễ hạn`, `${a} · đúng hạn`, `${b} · trễ hạn`, `${b} · đúng hạn`];
export const storyOf = ([unit, a, n1, late1, b, n2, late2]) => `Dữ liệu giả lập: trong ${n1 + n2} ${unit}, ${n1} thuộc kênh ${a} có ${late1} trễ hạn, ${n2} thuộc kênh ${b} có ${late2} trễ hạn. Mỗi ${unit} thuộc đúng một kênh và được ghi trễ hạn hoặc đúng hạn.`;

/** null: còn ô trống hoặc không phải số nguyên không âm; ngược lại là chẩn đoán đầu tiên tìm được, '' nếu đúng. */
export function diagnose(variant, input) {
  if (input.some((x) => !/^\d+$/.test(String(x).trim()))) return null;
  const got = input.map(Number);
  const want = groupsOf(variant);
  const [, a, n1, , b, n2] = variant;
  if (got.every((x, i) => x === want[i])) return '';
  if (got[1] === n1 || got[3] === n2) return `Ô “đúng hạn” đang ghi cả kênh. Nhóm đúng hạn không được gồm những ${variant[0]} đã trễ.`;
  if (got[0] + got[1] !== n1) return `Hai nhóm của kênh ${a} phải cộng lại đúng ${n1}.`;
  if (got[2] + got[3] !== n2) return `Hai nhóm của kênh ${b} phải cộng lại đúng ${n2}.`;
  return 'Tổng mỗi kênh đã đúng nhưng trễ hạn và đúng hạn đang đặt nhầm chỗ.';
}

/** Gợi ý tăng dần theo số lần gặp khó; đề đang làm không bị giải trước lần thứ năm. */
export function helpFor(level, variant) {
  const [unit, a, n1, , b, n2] = variant;
  const sample = VARIANTS[(VARIANTS.indexOf(variant) + 1) % VARIANTS.length];
  return [
    `Mỗi ${unit} có hai thông tin: kênh nào, và trễ hay đúng hạn.`,
    `Hai ${unit} cùng kênh ${a}, một trễ, một đúng hạn: nếu chỉ ghi kênh thì không phân biệt được.`,
    `Vẽ cây: gốc ${n1 + n2} tách thành ${a} (${n1}) và ${b} (${n2}); mỗi nhánh tách tiếp thành trễ hạn và đúng hạn.`,
    `Ví dụ tương tự: ${storyOf(sample)} Bốn nhóm lần lượt là ${groupsOf(sample).join(', ')}.`,
    `Giải từng bước đề này: ${labelsOf(variant).map((l, i) => `${l} = ${groupsOf(variant)[i]}`).join('; ')}. Sau đó làm một đề mới.`
  ][Math.min(level, 5) - 1];
}

export function mountBuildGroups(host, { user, storage = globalThis.localStorage, assisted = false } = {}) {
  const key = `statlens_11s:${user?.id || 'guest'}`;
  const state = load(storage, key, { v: 0, tries: 0, input: ['', '', '', ''], done: false, why: '', message: '' });
  const persist = () => save(storage, key, state);
  const draw = () => {
    const variant = VARIANTS[state.v % VARIANTS.length];
    const [, , n1, late1, , n2, late2] = variant;
    const failed = state.message && !state.done;
    host.innerHTML = `<section class="fd-pre mb-3" aria-labelledby="build-title">
      <h4 id="build-title">Bối cảnh mới: tự dựng bốn nhóm</h4>
      <p>${storyOf(variant)} Chọn đều một ${variant[0]}. Ghi số lượng của bốn nhóm.</p>
      <form data-form>${labelsOf(variant).map((label, i) => `<label class="lab-row"><span>${label}</span><input class="form-control" inputmode="numeric" data-cell="${i}" value="${state.input[i].replace(/[^0-9]/g, '')}"></label>`).join('')}
        <div class="flex wrap gap-2 mt-2"><button class="btn btn-primary btn-sm">Kiểm tra bốn nhóm</button>
        <button type="button" class="btn btn-soft btn-sm" data-help>Tôi chưa biết</button>
        <button type="button" class="btn btn-soft btn-sm" data-next>Đổi đề mới</button></div></form>
      <div class="exercise-fb" data-fb aria-live="polite">${state.message ? `<p>${state.message}</p>` : ''}${failed && state.tries ? `<p>${helpFor(state.tries, variant)}</p>` : ''}</div>
      ${state.done ? `<p><strong class="ok">Đúng${state.tries || assisted ? ' (có hỗ trợ)' : ' (tự làm)'}.</strong> Tỷ lệ trễ hạn chung: ${late1 + late2}/${n1 + n2} = ${vi(((late1 + late2) / (n1 + n2)) * 100, 1)}%.</p>
        <label for="build-why">Giải thích bằng lời: vì sao không thể mặc định mỗi nhóm chiếm 25%? (tự đối chiếu, không chấm)</label>
        <textarea id="build-why" class="form-control" rows="2" data-why></textarea>
        <details><summary>Đối chiếu</summary><p>Chọn đều từng ${variant[0]} chứ không chọn đều từng nhóm; bốn nhóm có số lượng ${groupsOf(variant).join(', ')} nên chiếm phần khác nhau.</p></details>` : ''}
    </section>`;
    if (state.done) host.querySelector('[data-why]').value = state.why;
  };
  const fresh = () => Object.assign(state, { v: state.v + 1, input: ['', '', '', ''], done: false, why: '', message: '' });
  host.onsubmit = (e) => {
    e.preventDefault();
    const variant = VARIANTS[state.v % VARIANTS.length];
    state.input = [...host.querySelectorAll('[data-cell]')].map((x) => x.value);
    const result = diagnose(variant, state.input);
    if (result === null) state.message = 'Hãy điền số nguyên không âm vào cả bốn ô. Chưa tính là một lần sai.';
    else if (result === '') { state.done = true; state.message = ''; }
    else { state.tries += 1; state.message = result; }
    persist(); draw();
  };
  host.onclick = (e) => {
    if (e.target.closest('[data-help]')) {
      state.input = [...host.querySelectorAll('[data-cell]')].map((x) => x.value);
      state.tries += 1; state.done = false; state.message = 'Gợi ý:';
    } else if (e.target.closest('[data-next]')) fresh();
    else return;
    persist(); draw();
  };
  host.oninput = (e) => {
    if (e.target.matches('[data-cell]')) state.input[Number(e.target.dataset.cell)] = e.target.value;
    else if (e.target.matches('[data-why]')) state.why = e.target.value;
    persist();
  };
  draw();
}
