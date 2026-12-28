/**
 * Mười bài nền cho người bắt đầu từ số 0 (V12, đợt A). Không tính vào 42 bài chính.
 * Mỗi bài là dữ liệu: điều khiển, hàm vẽ thuần `draw(state)` và một câu tự làm khác dữ kiện.
 */
const pct = (v) => `${Math.round(v * 1000) / 10}%`.replace('.', ',');
const vi = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const range = (n) => Array.from({ length: n }, (_, i) => i);

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Phân số tối giản. */
const lowest = (a, b) => (a ? `${a / gcd(a, b)}/${b / gcd(a, b)}` : '0');

/** Lưới ô: `cls(i)` quyết định ô nào được tô. */
const grid = (n, cols, cls, label) => `<div class="fd-grid" style="--fd-cols:${cols}" role="img" aria-label="${label}">${range(n).map((i) => `<i class="${cls(i)}"></i>`).join('')}</div>`;
const say = (...lines) => lines.map((t) => `<p>${t}</p>`).join('');

/** Ô chọn đáp án: [chữ, đúng?, giải thích khi chọn]. */
const q = (ask, ...options) => ({ ask, options: options.map(([text, ok, why]) => ({ text, ok, why })) });

/* Ngẫu nhiên có hạt giống: cùng hạt giống thì 100 lần đầu của 1.000 lần giữ nguyên. */
export const flips = (n, seed) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return range(n).map(() => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; });
};

export const FOUNDATION = [
  {
    id: '0.1', title: 'Vì sao học xác suất?', goal: 'Xác suất giúp cân nhắc khi chưa biết chắc.',
    controls: [{ key: 'rain', label: 'Khả năng mưa (%)', min: 0, max: 100, step: 10 }, { key: 'take', label: 'Bạn chọn', options: [['1', 'Mang ô'], ['0', 'Không mang ô']] }], start: { rain: 70, take: '1' },
    draw: ({ rain, take }) => grid(10, 5, (i) => (i < rain / 10 ? 'a' : ''), `10 ngày giống hôm nay, ${rain / 10} ngày mưa`)
      + say(`Cứ hình dung <strong>10 ngày</strong> giống hôm nay: khoảng <strong>${rain / 10} ngày mưa</strong> (ô tô màu), ${10 - rain / 10} ngày không mưa.`,
        take === '1' ? `Mang ô cả 10 ngày: ${rain / 10} ngày được che, ${10 - rain / 10} ngày mang mà không dùng.` : `Không mang ô: ${rain / 10} ngày bị ướt, ${10 - rain / 10} ngày đi nhẹ người.`,
        'Không có lựa chọn đúng cho mọi người: ai sợ ướt tài liệu hơn sẽ chọn khác người ngại cầm ô.'),
    check: q('Dự báo ghi 20% khả năng mưa. Câu nào đúng?',
      ['Chắc chắn hôm nay không mưa', false, '20% nhỏ nhưng không phải 0: trong 10 ngày như vậy vẫn có khoảng 2 ngày mưa.'],
      ['Trong nhiều ngày giống vậy, khoảng 2 trên 10 ngày có mưa', true, 'Đúng. Con số nói về nhiều lần giống nhau, không hứa gì cho riêng hôm nay. Mang ô hay không còn tùy bạn sợ ướt đến đâu.'],
      ['Ai cũng nên bỏ ô ở nhà', false, 'Không có một lựa chọn đúng cho mọi người: người mang tài liệu giấy có thể vẫn muốn đem ô.'])
  },
  {
    id: '0.2', title: 'Phân số: tỷ phần của một tổng', goal: '¼ nghĩa là 1 phần trong 4 phần bằng nhau của cùng một tổng.',
    controls: [{ key: 'k', label: 'Số phần lấy', min: 0, max: 4, step: 1 }, { key: 'even', label: 'Cách cắt', options: [['1', 'Bốn phần bằng nhau'], ['0', 'Bốn phần to nhỏ khác nhau']] }],
    start: { k: 1, even: '1' },
    draw: ({ k, even }) => {
      const parts = even === '1' ? [1, 1, 1, 1] : [4, 2, 1, 1];
      return `<div class="fd-bar" role="img" aria-label="Một lô đơn hàng chia thành 4 nhóm ${even === '1' ? 'bằng nhau' : 'không bằng nhau'}, lấy ${k} phần">${parts.map((w, i) => `<span class="${i < k ? 'a' : ''}" style="flex:${w}">${i + 1}</span>`).join('')}</div>`
        + say(even === '1' ? `Lấy <strong>${k}</strong> phần trong 4 phần bằng nhau: đó là <strong>${k}/4</strong> số đơn của lô.` : `Có 4 nhóm nhưng số đơn không bằng nhau, nên “${k} nhóm” <strong>không</strong> phải là ${k}/4 số đơn.`);
    },
    check: q('Một lô 800 đơn chia theo 4 khu vực: 400, 200, 100 và 100 đơn. Báo cáo ghi “khu vực đầu chiếm 1/4 số đơn vì là 1 trong 4 khu vực”. Nhận xét nào đúng?',
      ['Sai: khu vực đầu chiếm 1/2 số đơn', true, 'Đúng: 400/800 = 1/2. Bốn khu vực không nhận số đơn bằng nhau.'],
      ['Đúng, vì có 4 khu vực', false, 'Số khu vực chỉ cho 1/4 khi các khu vực có số đơn bằng nhau.'],
      ['Sai: khu vực đầu chiếm 1/400 số đơn', false, '400 là số đơn của khu vực, không phải mẫu số. Mẫu số là tổng 800 đơn.'])
  },
  {
    id: '0.3', title: 'Phân số, số thập phân, phần trăm', goal: '¼ = 0,25 = 25% là cùng một lượng.',
    controls: [{ key: 'n', label: 'Số ô tô trong 100 ô', min: 0, max: 100, step: 5 }], start: { n: 25 },
    draw: ({ n }) => grid(100, 10, (i) => (i < n ? 'a' : ''), `${n} trên 100 ô được tô`)
      + say(`${n} ô trên 100 ô: <strong>${n}/100 = ${lowest(n, 100)} = ${vi(n / 100)} = ${n}%</strong>.`, `Đổi ngược lại: ${n}% = ${n} trên 100 = ${lowest(n, 100)}.`, '“Phần trăm” nghĩa là “trên một trăm”. Chênh giữa 50% và 60% gọi là <strong>10 điểm phần trăm (đpt)</strong>.'),
    check: q('Đúng 6 câu trên 10 câu là bao nhiêu phần trăm?',
      ['6%', false, '6% là 6 trên 100. Ở đây là 6 trên 10, tức 60 trên 100.'],
      ['60%', true, 'Đúng: 6/10 = 60/100 = 0,6 = 60%.'],
      ['0,6%', false, '0,6 là dạng thập phân. Đổi sang phần trăm thì nhân 100: 60%.'])
  },
  {
    id: '0.4', title: 'Tỷ lệ của nhóm nào?', goal: 'Trước khi chia, xác định tổng là nhóm nào.',
    controls: [{ key: 'g', label: 'Số bạn nữ trong lớp 40', min: 0, max: 40, step: 1 }], start: { g: 15 },
    draw: ({ g }) => grid(40, 10, (i) => (i < g ? 'a' : 'b'), `Lớp 40 bạn: ${g} nữ, ${40 - g} còn lại`)
      + say(`Cả lớp 40 bạn = <strong>${g} nữ</strong> + <strong>${40 - g} bạn còn lại</strong>.`, `Tỷ lệ nữ <em>trong cả lớp</em>: ${g}/40 = ${pct(g / 40)}.`),
    check: q('Đội có 25 người, trong đó 10 người đã tiêm phòng. Tỷ lệ chưa tiêm trong đội là bao nhiêu?',
      ['10/25 = 40%', false, 'Đó là tỷ lệ đã tiêm. Người chưa tiêm là 25 − 10 = 15.'],
      ['15/25 = 60%', true, 'Đúng: 15 người chưa tiêm trên tổng 25 người của đội.'],
      ['15/10 = 150%', false, 'Mẫu số phải là cả đội (25), không phải nhóm đã tiêm.'])
  },
  {
    id: '0.5', title: 'Đọc bảng số liệu', goal: 'Phân biệt một ô, tổng hàng và tổng cột.',
    controls: [{ key: 'view', label: 'Đang xem', options: [['cell', 'Một ô: cơm, buổi trưa'], ['row', 'Tổng hàng: tất cả suất cơm'], ['col', 'Tổng cột: mọi món buổi trưa'], ['all', 'Cả bảng']] }], start: { view: 'cell' },
    draw: ({ view }) => {
      const hot = (r, c) => (view === 'all' || (view === 'cell' && r === 0 && c === 1) || (view === 'row' && r === 0) || (view === 'col' && c === 1) ? 'hot' : '');
      const rows = [['Cơm', 20, 60], ['Phở', 30, 10]];
      const text = { cell: 'Một ô: 60 suất cơm bán buổi trưa.', row: 'Tổng hàng: 20 + 60 = 80 suất cơm cả ngày.', col: 'Tổng cột: 60 + 10 = 70 suất bán buổi trưa.', all: 'Cả bảng: 20 + 60 + 30 + 10 = 120 suất.' };
      return `<div class="table-wrap"><table class="fd-table"><thead><tr><th>Món</th><th>Sáng</th><th>Trưa</th></tr></thead><tbody>${rows.map(([name, ...v], r) => `<tr><th>${name}</th>${v.map((n, c) => `<td class="${hot(r, c)}">${n}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${say(text[view])}`;
    },
    check: q('Bảng số suất bán: cơm 20 sáng, 60 trưa; phở 30 sáng, 10 trưa. Quản lý kết luận “cơm được chuộng hơn phở vào mọi buổi”. Số liệu nói gì?',
      ['Sai ở buổi sáng: phở 30, cơm 20', true, 'Đúng: tổng cả ngày cơm hơn (80 so với 40), nhưng buổi sáng phở bán nhiều hơn.'],
      ['Đúng, vì cơm 80, phở 40 cả ngày', false, 'Tổng hàng cả ngày không cho biết từng buổi.'],
      ['Đúng, vì buổi trưa cơm hơn 50 suất', false, 'Một buổi không đại diện cho “mọi buổi”.'])
  },
  {
    id: '0.6', title: 'Giao, hợp, phần bù', goal: '“Cả hai”, “ít nhất một” và “không” là ba nhóm khác nhau.',
    controls: [{ key: 'pick', label: 'Tô nhóm', options: [['and', 'Cả hai CLB (giao)'], ['or', 'Ít nhất một CLB (hợp)'], ['not', 'Không ở CLB Nhạc (bù)']] }], start: { pick: 'and' },
    draw: ({ pick }) => {
      // 20 bạn: 0–3 chỉ Nhạc, 4–5 cả hai, 6–10 chỉ Vẽ, còn lại không CLB nào.
      const music = (i) => i < 6; const art = (i) => i >= 4 && i < 11;
      const test = { and: (i) => music(i) && art(i), or: (i) => music(i) || art(i), not: (i) => !music(i) }[pick];
      const n = range(20).filter(test).length;
      return `<div class="fd-grid" style="--fd-cols:5" role="img" aria-label="20 bạn, ${n} bạn được tô">${range(20).map((i) => `<i class="${test(i) ? 'a' : ''}">${music(i) ? '♪' : ''}${art(i) ? '✎' : ''}</i>`).join('')}</div>`
        + say(`♪ = CLB Nhạc, ✎ = CLB Vẽ. Đang tô <strong>${n}</strong> bạn.`, { and: 'Giao A∩B: bạn phải có cả ♪ và ✎.', or: 'Hợp A∪B: có ♪ hoặc ✎ (hoặc cả hai); người có cả hai chỉ đếm một lần.', not: 'Bù Aᶜ: mọi bạn không có ♪.' }[pick]);
    },
    check: q('30 bạn: 12 thích trà, 9 thích cà phê, 4 thích cả hai. Bao nhiêu bạn thích ít nhất một loại?',
      ['21', false, '12 + 9 đã đếm 4 bạn thích cả hai tới hai lần.'],
      ['17', true, 'Đúng: 12 + 9 − 4 = 17.'],
      ['4', false, '4 là giao (thích cả hai), không phải “ít nhất một”.'])
  },
  {
    id: '0.7', title: 'Đọc biểu đồ', goal: 'Đọc trục, đơn vị rồi mới đọc chiều cao cột.',
    controls: [{ key: 's', label: 'Chọn cột điểm', options: [['0', 'Điểm 5'], ['1', 'Điểm 6'], ['2', 'Điểm 7'], ['3', 'Điểm 8']] }], start: { s: '2' },
    draw: ({ s }) => {
      const data = [[5, 4], [6, 8], [7, 12], [8, 6]];
      return `<div class="fd-chart" role="img" aria-label="Biểu đồ số sinh viên theo điểm: ${data.map(([d, n]) => `điểm ${d} có ${n} bạn`).join(', ')}. Đang tô cột điểm ${data[s][0]}: ${data[s][1]} bạn">${data.map(([d, n], i) => `<div><b>${n}</b><span class="${i === Number(s) ? 'a' : ''}" style="height:${n * 8}px"></span><small>${d} điểm</small></div>`).join('')}</div>`
        + say('Trục ngang: điểm thi. Chiều cao: <strong>số sinh viên</strong> (người).', `Có <strong>${data[s][1]} bạn</strong> được ${data[s][0]} điểm.`);
    },
    check: q('Biểu đồ số sinh viên theo điểm: điểm 5 có 4 bạn, 6 có 8 bạn, 7 có 12 bạn, 8 có 6 bạn. Một bạn nói “đa số lớp được đúng 7 điểm vì cột 7 cao nhất”. Nhận xét nào đúng?',
      ['Sai: 12 trên 30 bạn chưa quá nửa', true, 'Đúng: cột cao nhất là nhóm đông nhất, nhưng 12/30 = 40%, chưa phải đa số.'],
      ['Đúng, vì không cột nào cao hơn', false, '“Đông nhất” khác “đa số”: đa số phải hơn một nửa lớp.'],
      ['Sai: cột 7 là điểm, không phải số bạn', false, 'Trục ngang là điểm; chiều cao cột là số bạn.'])
  },
  {
    id: '0.8', title: 'Trung bình có trọng số', goal: 'Nhóm đông kéo trung bình về phía mình.',
    controls: [{ key: 'w', label: 'Tỷ lệ bạn được 8 điểm (%)', min: 0, max: 100, step: 10 }], start: { w: 70 },
    draw: ({ w }) => {
      const mean = (w * 8 + (100 - w) * 5) / 100;
      return `<div class="fd-bar" role="img" aria-label="${w}% được 8 điểm, ${100 - w}% được 5 điểm, trung bình ${vi(mean)}"><span class="a" style="flex:${w || 0.001}">${w ? '8đ' : ''}</span><span style="flex:${100 - w || 0.001}">${100 - w ? '5đ' : ''}</span></div>`
        + say(`${w}% được 8 điểm, ${100 - w}% được 5 điểm.`, `Trung bình = 8 × ${vi(w / 100)} + 5 × ${vi(1 - w / 100)} = <strong>${vi(mean)}</strong>.`, 'Chỉ khi hai nhóm bằng nhau (50%) trung bình mới là 6,5.');
    },
    check: q('80% đơn hàng phí 10 nghìn, 20% đơn phí 30 nghìn. Phí trung bình mỗi đơn?',
      ['20 nghìn', false, '(10 + 30)/2 coi hai nhóm đông bằng nhau, mà nhóm 10 nghìn chiếm 80%.'],
      ['14 nghìn', true, 'Đúng: 0,8 × 10 + 0,2 × 30 = 14.'],
      ['26 nghìn', false, 'Bạn gán ngược tỷ lệ: 80% thuộc đơn 10 nghìn.'])
  },
  {
    id: '0.9', title: 'Ngẫu nhiên và xác suất', goal: 'Ít lần thử thì tỷ lệ dao động mạnh; mỗi lần thử không nhớ lần trước.',
    controls: [{ key: 'n', label: 'Số lần tung xu', options: [['10', '10 lần'], ['100', '100 lần'], ['1000', '1.000 lần']] }, { key: 'seed', label: 'Lượt thử', min: 1, max: 20, step: 1 }],
    start: { n: '10', seed: 1 },
    draw: ({ n, seed }) => {
      const run = flips(Number(n), seed);
      const heads = run.filter((v) => v < 0.5).length;
      const die = 1 + Math.floor(flips(1, seed + 100)[0] * 6);
      return `<div class="fd-bar" role="img" aria-label="${heads} ngửa, ${n - heads} sấp"><span class="a" style="flex:${heads || 0.001}">Ngửa ${heads}</span><span style="flex:${n - heads || 0.001}">Sấp ${n - heads}</span></div>`
        + say(`Tỷ lệ ngửa lần thử này: <strong>${pct(heads / n)}</strong>. Xác suất lý thuyết của đồng xu cân đối vẫn là 50%.`,
          'Thêm một lần tung không bảo đảm tỷ lệ gần 50% hơn; chỉ khi tung rất nhiều, nó mới thường ở gần.',
          '10 lần đầu nằm trong 100 lần, 100 lần nằm trong 1.000 lần của cùng một lượt. Đổi “Lượt thử” để tung lại từ đầu.',
          `Một lần gieo xúc xắc ở lượt này: mặt <strong>${die}</strong>. Mỗi mặt có khả năng 1/6.`);
    },
    check: q('Đồng xu cân đối vừa ra sấp 5 lần liền. Lần thứ 6?',
      ['Chắc chắn ra ngửa để bù', false, 'Đồng xu không nhớ các lần trước.'],
      ['Ngửa và sấp vẫn mỗi mặt 50%', true, 'Đúng: các lần tung độc lập.'],
      ['Dễ ra sấp hơn vì đang “vào dây”', false, 'Với đồng xu cân đối, chuỗi trước không làm đổi khả năng.'])
  },
  {
    id: '0.10', title: 'Đọc ký hiệu toán thành lời', goal: 'Mỗi ký hiệu là một câu nói ngắn gắn với một nhóm.',
    controls: [{ key: 'sym', label: 'Chọn ký hiệu', options: [['omega', 'Ω'], ['and', 'A ∩ B'], ['or', 'A ∪ B'], ['given', 'P(A∣B)'], ['sum', 'Σ']] }], start: { sym: 'omega' },
    draw: ({ sym }) => {
      // 10 lá thư: 0–3 có đính kèm (B), trong đó 0–2 là rác (A); thư 4 cũng là rác.
      const spam = (i) => i < 3 || i === 4; const file = (i) => i < 4;
      const info = {
        omega: ['Ô-mê-ga', 'mọi kết quả có thể: cả 10 lá thư', () => true],
        and: ['A giao B', 'thư vừa là rác vừa có đính kèm', (i) => spam(i) && file(i)],
        or: ['A hợp B', 'thư là rác, hoặc có đính kèm, hoặc cả hai', (i) => spam(i) || file(i)],
        given: ['xác suất A khi biết B', 'chỉ nhìn 4 lá có đính kèm, trong đó 3 lá là rác: 3/4', (i) => spam(i) && file(i)],
        sum: ['tổng', 'cộng 1 cho mỗi lá rác đang tô: Σ = 1 + 1 + 1 + 1 = 4', spam]
      }[sym];
      return `<div class="fd-grid" style="--fd-cols:5" role="img" aria-label="10 lá thư, đang tô ${range(10).filter(info[2]).length} lá${sym === 'given' ? ', chỉ xét 4 lá có đính kèm' : ''}">${range(10).map((i) => `<i class="${info[2](i) ? 'a' : ''} ${sym === 'given' && !file(i) ? 'off' : ''}">${spam(i) ? '✕' : ''}${file(i) ? '<br>kèm' : ''}</i>`).join('')}</div>`
        + say(`Đọc là: <strong>“${info[0]}”</strong>.`, `Nghĩa: ${info[1]}. (✕ = thư rác, “kèm” = có đính kèm.)`);
    },
    check: q('“P(đỗ ∣ đi học đủ)” đọc và hiểu thế nào?',
      ['Trong những bạn đi học đủ, tỷ lệ đỗ', true, 'Đúng: sau dấu ∣ là nhóm đang xét.'],
      ['Trong những bạn đỗ, tỷ lệ đi học đủ', false, 'Đó là chiều ngược lại: P(đi học đủ ∣ đỗ).'],
      ['Tỷ lệ bạn vừa đỗ vừa đi học đủ trên cả lớp', false, 'Đó là giao, mẫu số là cả lớp.'])
  }
];

/* Đề khác sau khi chọn sai: cùng kỹ năng, dữ kiện mới. */
const AGAIN = {
  '0.1': q('Dự báo ghi 90% khả năng mưa. Câu nào đúng?',
    ['Chắc chắn hôm nay mưa', false, '90% cao nhưng không phải 100%: trong 10 ngày như vậy vẫn có khoảng 1 ngày khô.'],
    ['Ai cũng bắt buộc mang áo mưa', false, 'Con số cho biết khả năng, còn chọn gì vẫn tùy thiệt hại của từng người.'],
    ['Trong nhiều ngày giống vậy, khoảng 9 trên 10 ngày có mưa', true, 'Đúng. Con số nói về nhiều ngày giống nhau.']),
  '0.2': q('Trong 600 vé hỗ trợ, 100 vé thuộc nhóm “thanh toán”. Một bạn viết tỷ phần nhóm này là 1/5 vì 100/500. Sửa thế nào cho đúng?',
    ['1/6, vì mẫu số là cả 600 vé', true, 'Đúng: 100/600 = 1/6. 500 là số vé ngoài nhóm.'],
    ['Giữ 1/5, vì 500 vé còn lại', false, '500 là số vé còn lại. Tỷ phần lấy trên tổng số vé.'],
    ['6/1, vì 600 chia cho 100', false, 'Bạn đảo tử và mẫu: phần của nhóm nằm trên.']),
  '0.3': q('Một phần tư số bạn trong nhóm đi xe đạp. Viết thành phần trăm?',
    ['4%', false, '4 là số phần, chưa phải số trên một trăm.'],
    ['25%', true, 'Đúng: 1/4 = 25/100 = 25%.'],
    ['14%', false, 'Không ghép hai chữ số 1 và 4. Lấy 100 chia 4.']),
  '0.4': q('Kho có 50 áo, đã bán 20 áo. Tỷ lệ áo chưa bán trong kho?',
    ['20/50 = 40%', false, 'Đó là tỷ lệ đã bán. Áo chưa bán là 50 − 20 = 30.'],
    ['30/20 = 150%', false, 'Mẫu số phải là cả kho (50).'],
    ['30/50 = 60%', true, 'Đúng: 30 áo chưa bán trên tổng 50 áo.']),
  '0.5': q('Bảng số suất bán: cơm 20 sáng, 60 trưa; phở 30 sáng, 10 trưa. Cần biết buổi nào phải chuẩn bị nhiều suất hơn (cả hai món). Đọc số nào?',
    ['Tổng cột: sáng 50, trưa 70', true, 'Đúng: tổng cột gộp mọi món trong một buổi, nên buổi trưa cần nhiều hơn.'],
    ['Tổng hàng: cơm 80, phở 40', false, 'Tổng hàng cho biết từng món cả ngày, không tách buổi.'],
    ['Ô lớn nhất: cơm trưa 60', false, 'Một ô chỉ là một món trong một buổi.']),
  '0.6': q('25 bạn: 14 thích bóng đá, 10 thích cầu lông, 6 thích cả hai. Bao nhiêu bạn không thích môn nào?',
    ['1', false, '14 + 10 đếm 6 bạn thích cả hai tới hai lần.'],
    ['7', true, 'Đúng: ít nhất một môn là 14 + 10 − 6 = 18, còn 25 − 18 = 7.'],
    ['18', false, '18 là số thích ít nhất một môn; câu hỏi là phần bù.']),
  '0.7': q('Biểu đồ số sinh viên theo điểm: điểm 5 có 4 bạn, 6 có 8 bạn, 7 có 12 bạn, 8 có 6 bạn. Ngưỡng khen thưởng là “từ 7 điểm”. Bao nhiêu phần lớp đạt?',
    ['18/30, gộp hai cột 7 và 8', true, 'Đúng: (12 + 6)/30 = 60% lớp.'],
    ['12/30, chỉ lấy cột 7', false, '“Từ 7” gồm cả điểm 8.'],
    ['18/12, chia cho cột cao nhất', false, 'Mẫu số là cả lớp 30 bạn.']),
  '0.8': q('60% được 9 điểm, 40% được 4 điểm. Điểm trung bình?',
    ['6,5', false, '(9 + 4)/2 coi hai nhóm đông bằng nhau.'],
    ['6', false, 'Bạn gán ngược tỷ lệ: 60% thuộc nhóm 9 điểm.'],
    ['7', true, 'Đúng: 0,6 × 9 + 0,4 × 4 = 7.']),
  '0.9': q('Tung đồng xu 10 lần được 7 ngửa. Kết luận nào hợp lý?',
    ['Đồng xu chắc chắn bị lệch', false, 'Chỉ 10 lần thì 7 ngửa vẫn thường gặp với xu cân đối.'],
    ['Chưa đủ để nói xu lệch, vì ít lần thử dao động mạnh', true, 'Đúng: cần nhiều lần thử hơn.'],
    ['10 lần sau sẽ ra 3 ngửa để bù', false, 'Đồng xu không nhớ các lần trước.']),
  '0.10': q('“P(đi trễ ∣ trời mưa)” hiểu thế nào?',
    ['Trong những ngày đi trễ, tỷ lệ trời mưa', false, 'Đó là chiều ngược lại.'],
    ['Tỷ lệ ngày vừa mưa vừa trễ trong mọi ngày', false, 'Đó là giao, mẫu số là mọi ngày.'],
    ['Trong những ngày mưa, tỷ lệ đi trễ', true, 'Đúng: sau dấu ∣ là nhóm đang xét.'])
};
FOUNDATION.forEach((f) => { f.again = AGAIN[f.id]; });

export const FOUNDATION_BY_ID = Object.fromEntries(FOUNDATION.map((f) => [f.id, f]));

const controlHtml = (c, value) => `<label class="fd-ctl"><span>${c.label}${c.options ? '' : `: <output data-out="${c.key}">${value}</output>`}</span>${c.options
  ? `<select class="form-control" data-fd="${c.key}">${c.options.map(([v, t]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${t}</option>`).join('')}</select>`
  : `<input type="range" data-fd="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${value}">`}</label>`;

/** HOF: nhận callback `onAnswer(ok, helped)` để nơi gọi quyết định lưu gì. */
export function mountFoundation(host, lesson, { onAnswer = () => {}, footer = '' } = {}) {
  let state = { ...lesson.start };
  let helped = false;
  host.innerHTML = `
    <section class="fd" aria-labelledby="fd-title">
      <h2 id="fd-title" tabindex="-1">Bài nền ${lesson.id}: ${lesson.title}</h2>
      <p class="sv-hint">${lesson.goal}</p>
      <div class="flex wrap gap-2">${lesson.controls.map((c) => controlHtml(c, state[c.key])).join('')}</div>
      <div data-fd-draw aria-live="polite"></div>
      <h3 class="mt-3">Bạn tự làm</h3>
      <div data-fd-q></div>
      <div class="exercise-fb" data-fd-fb aria-live="polite"></div>
      <button type="button" class="btn btn-secondary" data-again hidden>Làm đề khác</button>
      ${footer}
    </section>`;
  const draw = () => { host.querySelector('[data-fd-draw]').innerHTML = lesson.draw(state); };
  let check = lesson.check;
  const ask = () => {
    host.querySelector('[data-fd-q]').innerHTML = `<p tabindex="-1"><strong>${check.ask}</strong></p>
      <div class="choices">${check.options.map((o, i) => `<button type="button" class="choice" data-pick="${i}">${o.text}</button>`).join('')}
        <button type="button" class="choice" data-pick="unsure">Tôi chưa biết</button></div>`;
  };
  const onInput = (e) => {
    const key = e.target.dataset?.fd;
    if (!key) return;
    state = { ...state, [key]: e.target.type === 'range' ? Number(e.target.value) : e.target.value };
    const out = host.querySelector(`[data-out="${key}"]`);
    if (out) out.textContent = state[key];
    draw();
  };
  host.querySelector('.fd').addEventListener('input', onInput);
  host.querySelector('.fd').addEventListener('click', (e) => {
    const fb = host.querySelector('[data-fd-fb]');
    const next = host.querySelector('[data-again]');
    if (e.target.closest('[data-again]')) {
      check = check === lesson.check ? lesson.again : lesson.check;
      ask();
      fb.innerHTML = '';
      next.hidden = true;
      host.querySelector('[data-fd-q] p').focus();
      return;
    }
    const btn = e.target.closest('[data-pick]');
    if (!btn) return;
    host.querySelectorAll('[data-pick]').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
    if (btn.dataset.pick === 'unsure') {
      helped = true;
      fb.innerHTML = `<p>Không sao, chưa biết thì chưa bị tính sai. Kéo thử điều khiển phía trên và đọc dòng chữ dưới hình: “${lesson.goal}” Rồi chọn lại.</p>`;
      return;
    }
    const option = check.options[Number(btn.dataset.pick)];
    btn.classList.add(option.ok ? 'is-right' : 'is-wrong');
    fb.innerHTML = `<p><strong class="${option.ok ? 'ok' : 'bad'}">${option.ok ? 'Đúng.' : 'Chưa đúng.'}</strong> ${option.ok ? option.why.replace(/^Đúng[:.]\s*(.)/, (_, c) => c.toUpperCase()) : option.why}</p>`;
    if (onAnswer(option.ok, helped) === false) fb.insertAdjacentHTML('beforeend', '<p class="bad">Trình duyệt chưa lưu được kết quả này. Bạn vẫn học tiếp được.</p>');
    if (!option.ok) helped = true;
    next.hidden = option.ok;
  });
  ask();
  draw();
}

/**
 * Kiểm tra nền trước bài chính (đợt B làm ba bài mẫu trước).
 * Mỗi câu: [bài nền cần học, đề lần đầu, đề tương đương sau khi đã học bài nền]; đề = [hỏi, đáp số].
 */
export const PRECHECK = {
  'ch01-sample-space': [
    ['0.2', ['Một cửa hàng có 500 đơn, trong đó 300 đơn thanh toán trước. Đơn thanh toán trước chiếm phần nào của tất cả đơn? (viết a/b)', '3/5'], ['Một cửa hàng có 400 đơn, trong đó 150 đơn thanh toán khi nhận hàng. Nhóm này chiếm phần nào của tất cả đơn? (viết a/b)', '3/8']],
    ['0.3', ['Trong 200 đơn thanh toán trước có 20 đơn bị hủy. Tỷ lệ hủy của nhóm này là bao nhiêu phần trăm? (chỉ nhập số)', '10'], ['Trong 300 đơn thanh toán khi nhận hàng có 75 đơn bị hủy. Tỷ lệ hủy của nhóm này là bao nhiêu phần trăm? (chỉ nhập số)', '25']]
  ],
  'ch01-event-algebra': [
    ['0.5', ['Cơm bán 20 suất sáng, 60 suất trưa. Tổng số suất cơm?', '80'], ['Phở bán 30 suất sáng, 10 suất trưa. Tổng số suất phở?', '40']],
    ['0.6', ['10 bạn thích A, 8 bạn thích B, 3 bạn thích cả hai. Bao nhiêu bạn thích ít nhất một?', '15'], ['14 bạn thích A, 9 bạn thích B, 5 bạn thích cả hai. Bao nhiêu bạn thích ít nhất một?', '18']]
  ],
  'ch01-conditional': [
    ['0.3', ['20% của 100 là bao nhiêu?', '20'], ['30% của 200 là bao nhiêu?', '60']],
    ['0.4', ['Lớp 40 bạn có 15 bạn nữ. Còn lại bao nhiêu bạn?', '25'], ['Lớp 50 bạn có 18 bạn nữ. Còn lại bao nhiêu bạn?', '32']],
    ['0.5', ['Trong 10 người đeo kính có 4 bạn nữ. Tỷ lệ nữ trong nhóm đeo kính? (dạng a/b)', '4/10'], ['Trong 12 người đi xe buýt có 9 bạn nữ. Tỷ lệ nữ trong nhóm đi xe buýt? (dạng a/b)', '9/12']]
  ]
};

const value = (s) => {
  const [a, b, extra] = String(s).replace(/\s|%/g, '').replace(',', '.').split('/');
  return extra === undefined && a !== '' && b !== '' ? Number(a) / (b === undefined ? 1 : Number(b)) : NaN;
};
/** Câu nền dùng chung: [đề lần đầu, đề tương đương]. */
const ASK = {
  '0.2': [['Trong 500 yêu cầu có 300 yêu cầu từ điện thoại. Nhóm này chiếm phần nào của tất cả yêu cầu? (viết a/b)', '3/5'], ['Trong 400 yêu cầu có 150 yêu cầu bị chậm. Nhóm này chiếm phần nào của tất cả yêu cầu? (viết a/b)', '3/8']],
  '0.6': [['10 bạn thích A, 8 bạn thích B, 3 bạn thích cả hai. Bao nhiêu bạn thích ít nhất một?', '15'], ['14 bạn thích A, 9 bạn thích B, 5 bạn thích cả hai. Bao nhiêu bạn thích ít nhất một?', '18']],
  '0.10': [['A = {1, 2, 3}, B = {3, 4}. A ∩ B có mấy phần tử?', '1'], ['A = {2, 4, 6}, B = {4, 6, 8}. A ∩ B có mấy phần tử?', '2']],
  '0.3': [['3 trên 5 là bao nhiêu phần trăm? (chỉ nhập số)', '60'], ['7 trên 20 là bao nhiêu phần trăm? (chỉ nhập số)', '35']],
  '0.4': [['Lớp 40 bạn có 15 bạn nữ. Còn lại bao nhiêu bạn?', '25'], ['Lớp 50 bạn có 18 bạn nữ. Còn lại bao nhiêu bạn?', '32']],
  '0.5': [['Cơm bán 20 suất sáng, 60 suất trưa. Tổng số suất cơm?', '80'], ['Phở bán 30 suất sáng, 10 suất trưa. Tổng số suất phở?', '40']],
  '0.7': [['Điểm 7 có 12 bạn, điểm 8 có 6 bạn. Bao nhiêu bạn được từ 7 trở lên?', '18'], ['Điểm 5 có 4 bạn, điểm 6 có 8 bạn. Bao nhiêu bạn được dưới 7?', '12']],
  '0.8': [['70% được 8 điểm, 30% được 5 điểm. Điểm trung bình?', '7.1'], ['60% được 9 điểm, 40% được 4 điểm. Điểm trung bình?', '7']],
  '0.9': [['Đồng xu cân đối vừa ra sấp 5 lần. Khả năng lần sau ra ngửa (%)?', '50'], ['Xúc xắc cân đối vừa ra mặt 6 hai lần. Khả năng lần sau ra mặt 6 (dạng a/b)?', '1/6']]
};
/* Tiền đề của từng bài (bài nền cần có). 1.1, 1.2, 1.6 có câu riêng trong PRECHECK. */
const NEEDS = {
  'ch01-counting': '0.2',
  'ch01-probability-model': '0.3 0.9',
  'ch01-addition': '0.6 0.3',
  'ch01-independence': '0.3 0.9',
  'ch01-total-prob-bridge': '0.3 0.8',
  'ch02-bayes': '0.3 0.5 0.10',
  'ch02-discrete': '0.3 0.7',
  'ch02-continuous': '0.3 0.7',
  'ch02-joint': '0.5 0.6',
  'ch02-conditional-rv': '0.4 0.5',
  'ch03-expectation': '0.8 0.10',
  'ch03-variance': '0.8',
  'ch03-linear-transform': '0.8',
  'ch03-correlation': '0.7 0.8',
  'ch04-binomial': '0.3 0.9',
  'ch04-hypergeometric': '0.2 0.4',
  'ch04-normal': '0.3 0.7',
  'ch04-select-model': '0.4 0.9',
  'ch05-sampling': '0.4 0.5',
  'ch05-descriptive': '0.7 0.8',
  'ch05-clt': '0.8 0.9',
  'ch05-difference': '0.7 0.8',
  'ch05-chi-square': '0.7 0.10',
  'ch06-point-estimate': '0.8 0.9',
  'ch06-mean-ci': '0.7 0.8',
  'ch06-proportion-ci': '0.3 0.4',
  'ch06-difference-ci': '0.3 0.8',
  'ch06-sample-size': '0.3 0.10',
  'ch07-hypothesis-logic': '0.3 0.9',
  'ch07-one-mean': '0.7 0.8',
  'ch07-two-means': '0.5 0.8',
  'ch07-one-proportion': '0.3 0.4',
  'ch07-ab': '0.3 0.5',
  'ch08-scatter': '0.5 0.7',
  'ch08-ols': '0.7 0.8',
  'ch08-diagnostics': '0.7',
  'ch08-transform': '0.7 0.10',
  'ch08-coefficient-inference': '0.7 0.9',
  'ch08-intervals': '0.7 0.8'
};
export const precheckFor = (lessonId) => PRECHECK[lessonId] || (NEEDS[lessonId]?.split(' ') || []).map((fid) => [fid, ...ASK[fid]]);

/** true/false là đã trả lời; null là trống hoặc sai định dạng (không tính sai). */
export const gradePrecheck = (input, expected) => (Number.isFinite(value(input)) ? Math.abs(value(input) - value(expected)) < 1e-9 : null);

/* Câu kiểm tra nền đang chờ người học quay lại: "lessonId|foundationId". */
const RETURN_KEY = 'statlens_pre_return';
const store = (run) => { try { return run(); } catch { return null; /* bộ nhớ phiên bị chặn */ } };
export const returnTarget = (lessonId, items) => {
  const [from, fid] = String(store(() => sessionStorage.getItem(RETURN_KEY)) || '').split('|');
  return from === lessonId && items.some(([id]) => id === fid) ? fid : null;
};

/** Không phạt, không ghi Error DNA: chỉ chỉ đúng bài nền cần mở. `done` là tiến độ bài nền đã lưu. */
export function mountPrecheck(host, lessonId, done = {}) {
  const items = precheckFor(lessonId);
  if (!items.length) return;
  const back = returnTarget(lessonId, items);
  done = back ? { ...done, [back]: done[back] || {} } : done;
  const returned = items.some(([fid]) => done[fid]);
  host.innerHTML = `
    <details class="fd-pre"${returned ? ' open' : ''}>
      <summary>Kiểm tra nền trước khi học (${items.length} câu ngắn, không tính điểm)</summary>
      ${items.map(([fid, first, again], i) => {
        const [ask] = done[fid] ? again : first;
        return `<form class="fd-pre-q" data-q="${i}">
          <label for="fd-pre-${i}">${ask}</label>
          <div class="flex wrap gap-2"><input id="fd-pre-${i}" class="form-control" autocomplete="off">
          <button class="btn btn-secondary">Kiểm tra</button><button type="button" class="btn btn-soft" data-unsure>Tôi chưa biết</button></div>
          <p class="exercise-fb" aria-live="polite"></p></form>`;
      }).join('')}
    </details>`;
  const answer = (form, result) => {
    const [fid] = items[form.dataset.q];
    if (result === true && fid === back) store(() => sessionStorage.removeItem(RETURN_KEY));
    const link = `<a href="#curriculum/intro/${fid}/${lessonId}" data-fid="${fid}">Học bài nền ${fid} rồi quay lại</a>`;
    form.querySelector('.exercise-fb').innerHTML = result === true ? '<strong class="ok">Đúng.</strong> Phần này bạn đã sẵn sàng.'
      : result === null ? 'Hãy nhập một số hoặc phân số, ví dụ 25 hoặc 3/5. Chưa tính là sai.'
        : `Không sao. ${link}.`;
  };
  host.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-fid]');
    if (link) store(() => sessionStorage.setItem(RETURN_KEY, `${lessonId}|${link.dataset.fid}`));
  });
  if (back) {
    const input = host.querySelector(`#fd-pre-${items.findIndex(([fid]) => fid === back)}`);
    setTimeout(() => { input.scrollIntoView({ block: 'center' }); input.focus({ preventScroll: true }); }, 100);
  }
  host.querySelectorAll('.fd-pre-q').forEach((form) => {
    const [fid, first, again] = items[form.dataset.q];
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      answer(form, gradePrecheck(form.querySelector('input').value, (done[fid] ? again : first)[1]));
    });
    form.querySelector('[data-unsure]').addEventListener('click', () => answer(form, false));
  });
}
