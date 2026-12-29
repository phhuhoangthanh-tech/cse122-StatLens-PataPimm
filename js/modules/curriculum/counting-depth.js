/** 04F · Bài 1.3 chuẩn: các phần A–E, phòng thử cấu hình AI và tự giải thích. Hàm tính thuần, tách khỏi phần dựng. */
import { escapeHtml } from '../../main.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const whole = (v) => Number.isInteger(v) && v >= 0;

/** A(n,k): số dãy k phần tử khác nhau lấy từ n; k > n thì không có dãy nào. */
export const perm = (n, k) => (k > n ? 0 : range(k).reduce((acc, i) => acc * (n - i), 1));
export const comb = (n, k) => (k > n ? 0 : range(k).reduce((acc, i) => (acc * (n - i)) / (i + 1), 1));

/** Chia hết n người vào các nhóm có nhãn với kích thước cho trước; trả null nếu kích thước không hợp lệ. */
export const partitions = (n, sizes) => {
  if (!sizes.every(whole) || sizes.reduce((a, b) => a + b, 0) !== n) return null;
  return sizes.reduce(([ways, left], size) => [ways * comb(left, size), left - size], [1, n])[0];
};

/** Mọi cách chia `items` phần giống nhau cho 3 nhóm phân biệt, mỗi nhóm ít nhất `min`. */
export const shares = (items, min = 0) => range(items + 1).flatMap((a) => range(items - a + 1).map((b) => [a, b, items - a - b]))
  .filter((row) => row.every((v) => v >= min));

export const bars = ([a, b, c]) => [a, b, c].map((v) => '★'.repeat(v)).join('|');

/** Lượt chạy và thời gian; `choices` là số lựa chọn của từng siêu tham số. */
export function labPlan(choices, minutes, budgetHours) {
  if (!choices.every((v) => whole(v) && v >= 1 && v <= 100)) return { error: 'Mỗi số lựa chọn phải là số nguyên từ 1 đến 100.' };
  if (!(minutes > 0 && minutes <= 100000) || !(budgetHours > 0 && budgetHours <= 100000)) return { error: 'Số phút mỗi lượt và ngân sách giờ phải là số dương.' };
  const runs = choices.reduce((acc, v) => acc * v, 1);
  const total = runs * minutes;
  return { runs, total, fits: total <= budgetHours * 60 };
}

export const clock = (minutes) => `${Math.floor(minutes / 60).toLocaleString('vi-VN')} giờ${minutes % 60 ? ` ${Math.round(minutes % 60)} phút` : ''}`;

export const PRESETS = [[3, 3, 4, 3], [5, 3, 4, 3], [5, 5, 5, 5], [10, 10, 10, 10]];

const ROLES = ['Trưởng nhóm', 'Ghi lỗi', 'Xác nhận'];
const ASSIGNMENTS = [['An', 'Bình', 'Chi'], ['An', 'Chi', 'Bình'], ['Bình', 'An', 'Chi'], ['Bình', 'Chi', 'An'], ['Chi', 'An', 'Bình'], ['Chi', 'Bình', 'An']];

const rolesTable = (grouped) => (grouped
  ? '<p><strong>Một nhóm:</strong> {An, Bình, Chi}. Đổi vai không đổi người trong nhóm.</p>'
  : `<div class="table-wrap"><table class="data-table"><caption>6 cách phân vai của cùng ba người</caption><thead><tr>${ROLES.map((r) => `<th scope="col">${r}</th>`).join('')}</tr></thead>
    <tbody>${ASSIGNMENTS.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);

/** Câu tự gõ số: [đề đầy đủ, đáp số, giải thích khi đúng hoặc sau khi trả lời]. */
export const QUESTIONS = {
  pair: ['Có 5 người A, B, C, D, E. Chọn 1 trưởng nhóm và 1 thư ký là hai người khác nhau, ai cũng đủ điều kiện. Có bao nhiêu cách?', 20, '5 × 4 = 20. “A trưởng, B thư ký” khác “B trưởng, A thư ký”.'],
  team: ['Có 5 người A, B, C, D, E. Chọn 2 người kiểm thử, không phân vai. Có bao nhiêu cách?', 10, '20 / 2! = 10. AB và BA là cùng một nhóm.'],
  codeLead: ['Mã gồm 4 chữ số lấy từ 0–9, được lặp chữ số, chữ số đầu khác 0. Có bao nhiêu mã?', 9000, '9 × 10 × 10 × 10 = 9.000. Vị trí đầu bỏ chữ số 0.'],
  codeBoth: ['Mã gồm 4 chữ số lấy từ 0–9, không lặp chữ số, chữ số đầu khác 0. Có bao nhiêu mã?', 4536, '9 × 9 × 8 × 7 = 4.536. Vị trí đầu bỏ chữ số 0; vị trí hai bỏ chữ số đã dùng ở đầu nhưng được dùng 0, nên cũng còn 9.']
};

const ask = (id) => `<div class="mt-2" data-q="${id}">
  <label for="cd-${id}">${escapeHtml(QUESTIONS[id][0])}</label>
  <div class="flex wrap gap-2"><input id="cd-${id}" class="form-control" inputmode="numeric" autocomplete="off" style="max-width:10rem"><button type="button" class="btn btn-secondary btn-sm" data-act="check">Kiểm tra</button></div>
  <p role="status" aria-live="polite" data-fb></p></div>`;

const num = (id, label, value) => `<label class="mt-2" style="display:block">${label} <input type="number" min="0" step="1" class="form-control" style="max-width:8rem" data-num="${id}" value="${value}"></label>`;

const part = (title, body) => `<details class="mt-2"><summary><strong>${title}</strong></summary><div class="mt-2">${body}</div></details>`;

const EXPLAIN = [
  ['role', 'Khi nào đổi vai cho nhau tạo ra phương án mới?', 'Câu trả lời nêu được rằng các vị trí có vai trò phân biệt.'],
  ['six', 'Vì sao cùng ba người có đúng 6 cách phân ba vai?', 'Giải thích được 3 × 2 × 1: mỗi vai chọn xong thì bớt một người.'],
  ['use', 'Nêu một tình huống thực tế dùng tổ hợp.', 'Nêu đối tượng, số được chọn, không lặp và vì sao không xét thứ tự.']
];

export function countingDepthHtml() {
  return `<div data-counting-depth>
  <p class="lens-callout-box">Đội StatLens có 8 thành viên khác nhau, ai cũng làm được mọi việc, chọn 3 người khác nhau để kiểm thử. Phương án I chỉ lập nhóm. Phương án II phân một trưởng nhóm, một người ghi lỗi, một người xác nhận. <strong>Nếu An và Bình đổi việc cho nhau, phương án nào thật sự thay đổi?</strong> Hãy đoán trước khi mở các phần bên dưới.</p>

  ${part('A · Khi nào cộng, khi nào nhân?', `
    <p><strong>Cộng</strong> khi chỉ làm MỘT việc trong các nhóm không trùng: 3 việc giao diện hoặc 2 việc dữ liệu cho 3 + 2 = 5 lựa chọn. Nếu có 1 việc nằm trong cả hai danh sách thì chỉ còn 4 việc khác nhau.</p>
    <p><strong>Nhân</strong> khi làm LẦN LƯỢT nhiều bước: chọn 1 trong 3 trình duyệt rồi 1 trong 2 độ rộng màn hình.</p>
    <ul>${['Chrome', 'Edge', 'Firefox'].map((b) => `<li>${b}<ul><li>360 px</li><li>1366 px</li></ul></li>`).join('')}</ul>
    <p>Cây có 3 × 2 = 6 lá. Nếu một cặp không được hỗ trợ thì còn 5 kịch bản. Quy tắc nhân trong phép đếm không nói gì về độc lập xác suất.</p>`)}

  ${part('B · Vì sao ba người có sáu cách phân vai?', `
    <label class="flex gap-2"><input type="checkbox" data-grouped> <span>Chỉ chọn nhóm (bỏ vai)</span></label>
    <div data-roles>${rolesTable(false)}</div>
    <p>Hoán vị của k đối tượng khác nhau: k! = k × (k − 1) × … × 1, quy ước 0! = 1. Ở đây 3! = 3 × 2 × 1 = 6.</p>`)}

  ${part('C · Khi nào hai phương án thực chất là một nhóm?', `
    <p>Phân vai cho 3 người từ 8: trưởng nhóm có 8 lựa chọn, người ghi lỗi còn 7, người xác nhận còn 6. Mỗi đường đi là đúng một phân công: A(8,3) = 8 × 7 × 6 = 336.</p>
    <p>Bỏ vai thì mỗi nhóm đã bị đếm 3! = 6 lần: C(8,3) = 336 / 6 = 56.</p>
    <p><strong>Phản ví dụ:</strong> nếu chỉ An và Bình được làm trưởng nhóm thì có 2 × 7 × 6 = 84 phân công. Không được lấy 84 / 6 = 14 làm số nhóm, vì các nhóm không còn cùng số cách gán vai. Chỉ chia k! khi mọi nhóm có đủ k! cách.</p>
    ${ask('pair')}${ask('team')}
    <p class="mt-2"><strong>Chọn đặc trưng cho mô hình:</strong> có 5 đặc trưng (giờ học, điểm giữa kỳ, chuyên cần, số bài hoàn thành, giờ ngủ). Cần thử mọi bộ 3 đặc trưng khác nhau, thứ tự liệt kê không tạo bộ mới. Huấn luyện tuần tự mỗi bộ một lần, 6 phút một lần, không chi phí phụ. Ngân sách 45 phút có đủ không?</p>
    <details><summary>Tự trả lời rồi mở cách tính</summary><p>C(5,3) = 10 bộ, cần 10 × 6 = 60 phút nên không đủ. Bộ cho điểm tốt nhất cũng không chứng minh các đặc trưng đó gây ra kết quả.</p></details>`)}

  ${part('D · Được chọn lại thì sao?', `
    <p>Trước hết hỏi: bài có đúng là chọn k phần từ n loại hoặc n đối tượng không? Nếu đúng mới hỏi tiếp hai câu.</p>
    <div class="table-wrap"><table class="data-table"><caption>Bốn trường hợp chọn k từ n</caption><thead><tr><th scope="col">Thứ tự tạo cách mới?</th><th scope="col">Được lặp?</th><th scope="col">Số cách</th></tr></thead>
    <tbody><tr><td>Có</td><td>Không</td><td>A(n,k), k ≤ n</td></tr><tr><td>Không</td><td>Không</td><td>C(n,k), k ≤ n</td></tr>
    <tr><td>Có</td><td>Có</td><td>n^k</td></tr><tr><td>Không</td><td>Có</td><td>C(n+k−1, k), n ≥ 1</td></tr></tbody></table></div>
    <p>Bảng không dùng được khi: một vị trí có điều kiện riêng, nhóm có vai khác nhau, số lần lặp bị giới hạn, hoặc các phần được chia mang nhãn riêng.</p>
    <p>Ví dụ: mã 4 chữ số 0–9, được lặp và được bắt đầu bằng 0, có 10⁴ = 10.000 mã; không lặp thì 10 × 9 × 8 × 7 = 5.040.</p>
    ${ask('codeLead')}${ask('codeBoth')}
    <h5 class="mt-3">Sao và vạch: chia 4 phần thưởng GIỐNG nhau cho 3 nhóm AI, Web, Data</h5>
    <p>Mỗi ★ là một phần thưởng, mỗi | là vạch ngăn hai nhóm liền nhau. Dùng hết phần thưởng, nhóm được phép nhận 0.</p>
    <p data-stars role="status" aria-live="polite"></p>
    <div class="flex wrap gap-2">${[['0:-1', 'Vạch 1 sang trái'], ['0:1', 'Vạch 1 sang phải'], ['1:-1', 'Vạch 2 sang trái'], ['1:1', 'Vạch 2 sang phải']].map(([move, label]) => `<button type="button" class="btn btn-secondary btn-sm" data-act="bar" data-move="${move}">${label}</button>`).join('')}</div>
    <p class="mt-2">Chọn 2 vị trí trong 6 cho hai vạch: C(6,2) = 15 cách chia. Nếu mỗi nhóm phải nhận ít nhất 1 thì phát trước mỗi nhóm 1, chỉ còn 1 phần tự do: 3 cách.</p>`)}

  ${part('E · Chia cả đội vào các nhóm có tên', `
    <p>8 thành viên khác nhau, mỗi người đúng một nhóm, không xét thứ tự trong nhóm. Frontend 3, Backend 3, AI 2: C(8,3) × C(5,3) × C(2,2) = 560 = 8!/(3! 3! 2!). Hai nhóm 3 người có tên khác nhau nên đổi chỗ cả hai nhóm là cách chia khác.</p>
    <p>Thử kích thước khác (tổng phải bằng 8):</p>
    <div class="flex wrap gap-2">${num('fe', 'Frontend', 3)}${num('be', 'Backend', 3)}${num('ai', 'AI', 2)}</div>
    <p data-partition role="status" aria-live="polite"></p>`)}

  ${part('Vận dụng · Có đủ thời gian huấn luyện mọi cấu hình không?', `
    <p>Tốc độ học: bước cập nhật tham số. Kích thước lô: số mẫu cho một lần cập nhật. Số lớp: độ sâu mạng. Hàm kích hoạt: phép biến đổi phi tuyến sau mỗi lớp.</p>
    <p>Giả định mọi tổ hợp đều hợp lệ, chạy tuần tự, mỗi cấu hình một lần, thời gian mỗi lần như nhau. Đây là phép tính kế hoạch, không huấn luyện thật.</p>
    <div class="flex wrap gap-2">${num('lr', 'Số tốc độ học', 3)}${num('batch', 'Số kích thước lô', 3)}${num('layer', 'Số lựa chọn số lớp', 4)}${num('act', 'Số hàm kích hoạt', 3)}${num('min', 'Phút mỗi lượt', 20)}${num('budget', 'Ngân sách (giờ)', 24)}</div>
    <p data-plan role="status" aria-live="polite"></p>
    <button type="button" class="btn btn-secondary btn-sm" data-act="reset">Đặt lại</button>
    <div class="table-wrap mt-2"><table class="data-table"><caption>So sánh khi mỗi lượt 20 phút (thanh tỉ lệ theo căn bậc hai số lượt)</caption><thead><tr><th scope="col">Lựa chọn</th><th scope="col">Lượt</th><th scope="col">Tổng thời gian</th><th scope="col">Hình</th></tr></thead>
    <tbody>${PRESETS.map((c) => { const { runs, total } = labPlan(c, 20, 1); return `<tr><td>${c.join(' × ')}</td><td>${runs.toLocaleString('vi-VN')}</td><td>${clock(total)}</td><td><span aria-hidden="true" style="display:inline-block;height:.6rem;width:${Math.sqrt(runs)}px;background:currentColor"></span></td></tr>`; }).join('')}</tbody></table></div>
    <p>Việc của bạn: chỉnh số lựa chọn để vừa 24 giờ. Có nhiều phương án hợp lệ; hãy nói bạn bỏ bớt gì và đánh đổi điều gì. Ít lượt hơn không bảo đảm tìm được cấu hình tốt nhất.</p>`)}

  ${part('Tự giải thích (không chấm tự động)', EXPLAIN.map(([id, question, criteria]) => `
    <label class="mt-2" style="display:block">${question}<textarea class="form-control" rows="2" data-explain="${id}"></textarea></label>
    <details><summary>Tiêu chí tự đối chiếu</summary><p>${criteria}</p></details>`).join(''))}
  </div>`;
}

export function mountCountingDepth(host, key, storage = globalThis.sessionStorage) {
  const root = host.querySelector('[data-counting-depth]');
  const all = (selector) => [...root.querySelectorAll(selector)];
  const value = (id) => Number(root.querySelector(`[data-num="${id}"]`).value || NaN);
  const barsAt = [2, 3];

  const drawStars = () => {
    const [first, second] = barsAt;
    const row = [first, second - first, 4 - second];
    root.querySelector('[data-stars]').textContent = `${bars(row)}  →  AI ${row[0]}, Web ${row[1]}, Data ${row[2]} (tổng 4)`;
  };
  const drawPartition = () => {
    const sizes = ['fe', 'be', 'ai'].map(value);
    const ways = partitions(8, sizes);
    root.querySelector('[data-partition]').textContent = ways === null
      ? `Không chia được: kích thước phải là số nguyên không âm và tổng bằng 8 (hiện là ${sizes.join(' + ')}).`
      : `${ways.toLocaleString('vi-VN')} cách chia.`;
  };
  const drawPlan = () => {
    const choices = ['lr', 'batch', 'layer', 'act'].map(value);
    const plan = labPlan(choices, value('min'), value('budget'));
    root.querySelector('[data-plan]').textContent = plan.error
      || `${choices.join(' × ')} = ${plan.runs.toLocaleString('vi-VN')} lượt, tổng ${clock(plan.total)}. ${plan.fits ? 'Đủ ngân sách.' : 'Vượt ngân sách.'}`;
  };

  all('[data-num]').forEach((input) => input.addEventListener('input', () => { drawPartition(); drawPlan(); }));
  root.querySelector('[data-grouped]').addEventListener('change', (e) => { root.querySelector('[data-roles]').innerHTML = rolesTable(e.target.checked); });
  const actions = {
    check: (button) => {
      const box = button.closest('[data-q]');
      const [, answer, why] = QUESTIONS[box.dataset.q];
      const typed = box.querySelector('input').value.replace(/[.\s]/g, '');
      box.querySelector('[data-fb]').textContent = !/^\d+$/.test(typed) ? 'Hãy nhập một số nguyên.'
        : Number(typed) === answer ? `Đúng. ${why}` : 'Chưa đúng. Viết ra số lựa chọn của từng vị trí rồi xét đổi thứ tự có tạo cách mới không.';
    },
    bar: (button) => {
      const [which, step] = button.dataset.move.split(':').map(Number);
      const next = barsAt[which] + step;
      if (next >= (which ? barsAt[0] : 0) && next <= (which ? 4 : barsAt[1])) barsAt[which] = next;
      drawStars();
    },
    reset: () => {
      all('[data-num]').forEach((input) => { input.value = input.defaultValue; });
      drawPartition();
      drawPlan();
    }
  };
  root.addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (button) actions[button.dataset.act](button);
  });
  all('[data-explain]').forEach((area) => {
    const slot = `${key}:${area.dataset.explain}`;
    area.value = storage?.getItem(slot) || '';
    area.addEventListener('input', () => { try { storage?.setItem(slot, area.value); } catch { /* bộ nhớ đầy: chỉ mất phần ghi nhớ giao diện */ } });
  });
  drawStars();
  drawPartition();
  drawPlan();
}
