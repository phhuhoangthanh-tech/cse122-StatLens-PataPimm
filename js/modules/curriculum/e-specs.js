/**
 * 04J · What-if Lab: 42 mô hình bước E theo bảng J4. Chỉ có hàm thuần, không đụng DOM.
 * calc(p) trả { y, rows, bars?, pts?, iv?, line? } hoặc { err }. Dữ liệu giả lập học tập.
 */
import { createSeededRng } from '../lens-math.js';

const sum = (list) => list.reduce((s, v) => s + v, 0);
const mean = (list) => sum(list) / list.length;
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
export const comb = (n, k) => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1));
/** Φ(z), sai số dưới 1e-7 (xấp xỉ Abramowitz–Stegun 26.2.17). */
export const phi = (z) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
};
export const normal = (rng) => Math.sqrt(-2 * Math.log(rng() || 1e-12)) * Math.cos(2 * Math.PI * rng());
export const pearson = (pts) => {
  const mx = mean(pts.map(([x]) => x));
  const my = mean(pts.map(([, y]) => y));
  const sxy = sum(pts.map(([x, y]) => (x - mx) * (y - my)));
  const d = Math.sqrt(sum(pts.map(([x]) => (x - mx) ** 2)) * sum(pts.map(([, y]) => (y - my) ** 2)));
  return d > 1e-9 ? sxy / d : null;
};

/** Điều khiển: thanh trượt + ô nhập. choices = công tắc nhiều mức. */
const c = (k, label, value, min, max, step = 1, unit = '') => ({ k, label, value, min, max, step, unit });
const pick = (k, label, choices, value = 0) => ({ k, label, value, min: 0, max: choices.length - 1, step: 1, unit: '', choices });
const YES = ['Không', 'Có'];
const spec = (s) => s;

export const E_SPECS = {
  '1.1': spec({
    q: 'Cửa hàng có 1.000 đơn (giả lập): 700 đơn trả trước, trong đó 70 đơn bị hủy; 300 đơn trả khi nhận, trong đó 75 đơn bị hủy. Chọn đều một mã đơn. Bốn nhóm (hình thức thanh toán, hủy hay không) có cùng cơ hội 25% không? Khi bạn đổi số, đó là dự kiến theo mô hình, không phải đơn đã ghi nhận.',
    /* Chế độ hướng dẫn: E1 đã nêu đề gốc ngay trên, chỉ thêm phần mới rồi hỏi. */
    bridge: 'Nay cuối tháng đã ghi nhận thêm: 70 đơn bị hủy trong nhóm trả trước và 75 đơn bị hủy trong nhóm trả khi nhận. Chọn đều một mã đơn: bốn nhóm (cách trả, hủy hay không) có cùng cơ hội 25% không?',
    bridgeAnswer: 'Không. Mỗi mã đơn có cùng cơ hội 1/1.000, nhưng bốn nhóm có 70, 630, 75 và 225 đơn nên xác suất là 7%, 63%, 7,5% và 22,5%. Cùng 70 đơn ấy: 70/700 = 10% trong nhóm trả trước, còn 70/1.000 = 7% trên toàn cửa hàng.',
    controls: [c('x', 'Tỷ trọng đơn trả trước', 70, 0, 100, 1, '%'), c('a', 'Tỷ lệ hủy của đơn trả trước', 10, 0, 100, 5, '%'), c('b', 'Tỷ lệ hủy của đơn trả khi nhận', 25, 0, 100, 5, '%')],
    calc: ({ x, a, b }) => {
      const pre = 10 * x; const cod = 1000 - pre;
      const h = (pre * a) / 100; const d = (cod * b) / 100;
      return { y: h + d, rows: [['Đơn trả trước', pre], ['Hủy kỳ vọng trong nhóm trả trước', h], ['Hủy kỳ vọng trong nhóm trả khi nhận', d], ['Tổng hủy kỳ vọng trên 1.000 đơn', h + d], ['Tỷ lệ hủy chung (%)', (h + d) / 10]],
        leaves: [h, pre - h, d, cod - d], bars: [['Trả trước · hủy', h], ['Trả trước · không hủy', pre - h], ['Khi nhận · hủy', d], ['Khi nhận · không hủy', cod - d]] };
    },
    y: 'Số đơn hủy kỳ vọng trên 1.000 đơn', sweep: 'x', alt: { y: 'Tỷ lệ hủy chung (%)', f: (v) => v / 10, line: 12 }, holds: 'Tổng 1.000 đơn và hai tỷ lệ hủy trong từng nhóm.',
    predict: ['x', 90], line: 120,
    goal: { k: 'x', ask: (s = 1) => `Giữ tỷ lệ hủy 10% ở nhóm trả trước và 25% ở nhóm trả khi nhận. Tìm tỷ trọng đơn trả trước NHỎ NHẤT (bước ${s}%) để số đơn hủy kỳ vọng không vượt 120.`, ok: (r) => r.y <= 120 + 1e-9, best: 'min' },
    errs: [['Đếm đều bốn lá', { x: 50, a: 50, b: 50 }, 'Chỉ khi cả ba bằng 50% thì bốn lá mới cùng 25%.'],
      ['Lấy trung bình cộng 10% và 25%', { x: 50, a: 10, b: 25 }, '17,5% chỉ đúng khi hai nhóm đông bằng nhau. Trả về 70/30 để thấy lệch.'],
      ['Tưởng tỷ trọng luôn đổi được tổng hủy', { a: 15, b: 15 }, 'Hai tỷ lệ bằng nhau thì đường nằm ngang.'],
      ['Tưởng thêm trả trước luôn giảm hủy', { x: 90, a: 30, b: 10 }, 'Đổi tỷ lệ hủy thành 30% khi trả trước và 10% khi trả khi nhận thì đường đi lên: 90% trả trước cho 28% hủy.'],
      ['Nhầm số đơn với tỷ lệ', { x: 70 }, 'Bấm “Chuyển sang xem tỷ lệ (%)” dưới cây: 70 đơn là 10% của nhánh nhưng 7% của cả cửa hàng.'],
      ['Lấy nhầm mẫu số', { x: 70 }, 'Cùng 70 đơn hủy: chia 700 đơn trả trước ra 10%, chia 1.000 đơn ra 7%.'],
      ['Tưởng tần suất bằng đúng xác suất', { x: 70 }, 'Chạy mô phỏng với vài seed: tần suất dao động quanh 14,5%.'],
      ['Nhóm rỗng', { x: 100 }, 'Nhánh trả khi nhận đóng góp 0 đơn; tỷ lệ thực nghiệm trong nhóm rỗng là “Không có dữ liệu”.']],
    sim: (r) => r.y / 1000,
    rule: 'Mô hình giữ cố định tỷ lệ hủy trong từng nhóm; không suy ra rằng ép khách trả trước sẽ làm giảm hủy.'
  }),
  '1.2': spec({
    bridge: 'Giữ nguyên hai danh sách 30 và 25 bạn, chỉ thử đổi số bạn ở cả hai. Số bạn ở ít nhất một CLB đổi thế nào?',
    q: 'Lớp 60 sinh viên (giả lập): 30 bạn ở CLB AI, 25 bạn ở CLB Web, 12 bạn ở cả hai. Có bao nhiêu bạn ở ít nhất một CLB, và con số đó đổi thế nào khi số bạn ở cả hai thay đổi?',
    controls: [c('j', 'Số bạn ở cả hai CLB', 12, 0, 25)],
    calc: ({ j }) => ({ y: 55 - j, rows: [['Chỉ AI', 30 - j], ['Chỉ Web', 25 - j], ['Cả hai', j], ['Hợp AI ∪ Web', 55 - j], ['Ngoài cả hai', 5 + j]], venn: [30 - j, 25 - j, j, 5 + j], names: ['AI', 'Web'] }),
    shared: ({ j }) => ({ lists: [['AI', 30 - j, j, 30], ['Web', 25 - j, j, 25]], say: j ? `55 lượt tên, ${55 - j} người. Đặt theo tổng hai danh sách sẽ dư ${j} suất.` : '55 lượt tên, 55 người. Không ai có tên hai lần nên đặt 55 suất là vừa đủ.' }),
    y: 'Số bạn ở ít nhất một CLB', sweep: 'j', holds: 'Lớp 60, CLB AI 30, CLB Web 25.', predict: ['j', 20],
    goal: { k: 'j', ask: 'Muốn đúng 40 bạn ở ít nhất một CLB thì phần giao bằng bao nhiêu?', ok: (r) => r.y === 40 },
    errs: [['Cộng thẳng 30 + 25', { j: 0 }, 'Chỉ đúng khi hai CLB không có bạn chung.'], ['Tưởng hợp luôn lớn hơn 30', { j: 25 }, 'Cả CLB Web nằm trong AI: hợp chỉ còn 30.']],
    sim: (r) => r.y / 60, rule: 'Cộng–trừ đúng với mọi j hợp lệ 0 ≤ j ≤ 25.'
  }),
  '1.3': spec({
    bridge: 'Giờ đếm số phương án. Không phân vai (A) lập được bao nhiêu nhóm, và phân vai (B) thì con số đó đổi thế nào?',
    q: 'Đội có 8 người, chọn 3 người khác nhau và không phân vai. Có phân vai thì đổi chỗ hai người tạo ra phương án mới; không phân vai thì không. Có bao nhiêu phương án?',
    controls: [c('n', 'Số người trong đội', 8, 5, 12), c('k', 'Số người được chọn', 3, 1, 5), pick('roles', 'Có phân vai', YES)],
    calc: ({ n, k, roles }) => ({ y: comb(n, k) * (roles ? fact(k) : 1), rows: [['Số nhóm C(n, k)', comb(n, k)], ['Số cách xếp một nhóm k!', fact(k)], ['Số phương án phân vai', comb(n, k) * fact(k)]], bars: [['Nhóm (không vai)', comb(n, k)], ['Phân vai', comb(n, k) * fact(k)]] }),
    y: 'Số phương án', sweep: 'k', holds: 'Không chọn lặp một người.', predict: ['roles', 1],
    goal: { k: 'k', ask: 'Mỗi nhóm có đúng 24 cách xếp vai thì đã chọn bao nhiêu người?', ok: (r, p) => fact(p.k) === 24 },
    errs: [['Coi phân vai như chọn nhóm', { roles: 1 }, '56 nhóm nhưng 336 cách phân vai.'], ['Tưởng chia cho k', { k: 4 }, 'Phải chia cho k! (24), không chia cho 4.']],
    rule: 'Công thức này đúng khi không chọn lặp.'
  }),
  '1.4': spec({
    q: 'Vòng quay có 10 ô bằng nhau, 5 ô ghi A, mỗi lượt quay độc lập. Xác suất trúng A theo mô hình là bao nhiêu? Tần suất đếm được sau vài lượt quay có thể khác con số này.',
    controls: [c('a', 'Số ô ghi A', 5, 0, 10)],
    calc: ({ a }) => ({ y: a / 10, rows: [['P(A) theo mô hình', a / 10], ['P(không A)', 1 - a / 10]], bars: [['A', a], ['Khác', 10 - a]] }),
    y: 'Xác suất trúng A', sweep: 'a', holds: 'Mười ô bằng nhau, mỗi lượt độc lập.', predict: ['a', 7],
    goal: { k: 'a', ask: 'Đặt số ô để P(A) = 0,7 rồi chạy mô phỏng 10 lượt: tần suất có nhất thiết bằng 0,7 không?', ok: (r) => r.y === 0.7 },
    errs: [['Tưởng 10 lượt phải ra đúng một nửa', { a: 5 }, 'Chạy vài seed: chuỗi ngắn lệch nhiều là bình thường.'], ['Biến cố không thể', { a: 0 }, 'Không ô A nào thì mọi lượt đều trượt.']],
    sim: (r) => r.y, rule: 'Xác suất không đổi theo số lượt quay; tần suất thường gần hơn khi quay nhiều.'
  }),
  '1.5': spec({
    q: '100 yêu cầu (giả lập): 30 yêu cầu bị chậm, 20 yêu cầu sai dữ liệu, 8 yêu cầu bị cả hai. Chọn đều một yêu cầu. Xác suất nó gặp ít nhất một trong hai lỗi là bao nhiêu?',
    controls: [c('j', 'Số yêu cầu bị cả hai lỗi', 8, 0, 20)],
    calc: ({ j }) => ({ y: (50 - j) / 100, rows: [['Chỉ chậm', 30 - j], ['Chỉ sai', 20 - j], ['Cả hai', j], ['P(ít nhất một lỗi)', (50 - j) / 100], ['P(không lỗi)', (50 + j) / 100]], venn: [30 - j, 20 - j, j, 50 + j], names: ['Chậm', 'Sai'] }),
    y: 'P(ít nhất một lỗi)', sweep: 'j', holds: 'Hai tổng 30 và 20 trên 100.', predict: ['j', 0],
    goal: { k: 'j', ask: 'Đặt số yêu cầu bị cả hai lỗi sao cho P(ít nhất một lỗi) đúng bằng P(chậm) + P(sai dữ liệu). Khi đó hai nhóm lỗi có chồng nhau không?', ok: (r) => Math.abs(r.y - 0.5) < 1e-9 },
    errs: [['Cộng hai tỷ lệ rồi quên phần chung', { j: 20 }, 'Giao 20: hợp chỉ 0,30, không phải 0,50.'], ['Tưởng luôn phải trừ', { j: 0 }, 'Xung khắc thì cộng thẳng.']],
    sim: (r) => r.y, rule: 'Biến cố đối: P(không lỗi) = 1 − P(ít nhất một).'
  }),
  '1.6': spec({
    bridge: 'Giờ áp dụng cách chọn mẫu số vào bộ lọc email (giả lập). Bị gắn cờ: 45 thư rác và 5 thư thường. Không bị gắn cờ: 15 thư rác và 135 thư thường. Nếu chỉ đổi số thư thường không bị gắn cờ, tỷ lệ thư rác trong nhóm bị gắn cờ thay đổi thế nào?',
    q: 'Giờ áp dụng cách chọn mẫu số vào bộ lọc email (giả lập). Bị gắn cờ: 45 thư rác và 5 thư thường. Không bị gắn cờ: 15 thư rác và 135 thư thường. Nếu chỉ đổi số thư thường không bị gắn cờ, tỷ lệ thư rác trong nhóm bị gắn cờ thay đổi thế nào?',
    controls: [c('u', 'Thư rác không bị gắn cờ', 15, 0, 100, 5), c('v', 'Thư thường không bị gắn cờ', 135, 0, 300, 5)],
    calc: ({ u, v }) => ({ y: 45 / 50, rows: [['P(rác | có cờ)', 0.9], ['P(có cờ | rác)', 45 / (45 + u)], ['Tổng thư', 50 + u + v], ['P(rác)', (45 + u) / (50 + u + v)]], bars: [['Rác có cờ', 45], ['Thường có cờ', 5], ['Rác không cờ', u], ['Thường không cờ', v]] }),
    y: 'P(rác | có cờ)', sweep: 'v', holds: '45 thư rác và 5 thư thường có cờ.', predict: ['v', 300],
    goal: { k: 'u', ask: 'Bộ lọc bắt được 90% thư rác (P(có cờ | rác) = 0,9) thì còn bao nhiêu thư rác ngoài cờ?', ok: (r) => Math.abs(r.rows[1][1] - 0.9) < 1e-9 },
    errs: [['Đảo điều kiện', { u: 45 }, 'P(rác | cờ) vẫn 0,9 nhưng P(cờ | rác) còn 0,5.'], ['Tưởng thư ngoài cờ đổi tỷ lệ trong cờ', { v: 0 }, 'Mẫu số của P(rác | cờ) chỉ là 50 thư có cờ.']],
    rule: 'Muốn đảo chiều phải biết tổng thư rác.'
  }),
  '1.7': spec({
    q: '100 người dùng (giả lập): 50 người dùng điện thoại, 40 người đã mua, 20 người vừa dùng điện thoại vừa mua. Biết một người dùng điện thoại có làm xác suất người đó đã mua thay đổi không?',
    controls: [c('j', 'Vừa điện thoại vừa mua', 20, 0, 40)],
    calc: ({ j }) => ({ y: j / 50, rows: [['P(mua | điện thoại)', j / 50], ['P(mua)', 0.4], ['P(điện thoại và mua)', j / 100], ['P(ĐT) × P(mua)', 0.2], ['Độc lập?', j === 20 ? 'Có' : 'Không'], ['Xung khắc?', j === 0 ? 'Có' : 'Không']], venn: [50 - j, 40 - j, j, 10 + j], names: ['Điện thoại', 'Mua'] }),
    y: 'P(mua | điện thoại)', sweep: 'j', holds: 'Hai tổng 50 và 40 trên 100.', predict: ['j', 30],
    goal: { k: 'j', ask: 'Đặt số người vừa dùng điện thoại vừa mua để hai việc này xung khắc. Khi đó chúng có độc lập không?', ok: (r) => r.y === 0 },
    errs: [['Nhầm độc lập với xung khắc', { j: 0 }, 'Xung khắc: biết dùng điện thoại thì chắc chắn không mua, tức phụ thuộc.'], ['Tưởng giao lớn là độc lập', { j: 40 }, 'Giao 40: P(mua | ĐT) = 0,8, khác 0,4.']],
    sim: (r) => r.y, rule: 'Độc lập khi P(mua | ĐT) = P(mua).'
  }),
  '1.8': spec({
    q: 'Xưởng thứ nhất làm 60% sản phẩm và có tỷ lệ lỗi 2%; xưởng thứ hai làm 40% còn lại và có tỷ lệ lỗi 5%. Tỷ lệ lỗi chung của toàn bộ sản phẩm là bao nhiêu?',
    controls: [c('w', 'Tỷ trọng xưởng lỗi 2%', 60, 0, 100, 1, '%')],
    calc: ({ w }) => ({ y: (w * 2 + (100 - w) * 5) / 100, rows: [['Lỗi từ xưởng 2% (điểm %)', (w * 2) / 100], ['Lỗi từ xưởng 5% (điểm %)', ((100 - w) * 5) / 100], ['Tỷ lệ lỗi chung (%)', (w * 2 + (100 - w) * 5) / 100]], bars: [['Đóng góp xưởng 2%', (w * 2) / 100], ['Đóng góp xưởng 5%', ((100 - w) * 5) / 100]] }),
    y: 'Tỷ lệ lỗi chung (%)', sweep: 'w', holds: 'Hai tỷ lệ lỗi 2% và 5%.', predict: ['w', 80], line: 3,
    goal: { k: 'w', ask: 'Muốn lỗi chung không quá 3% thì xưởng 2% phải làm ÍT NHẤT bao nhiêu phần trăm (bước 1%)?', ok: (r) => r.y <= 3 + 1e-9, best: 'min' },
    errs: [['Lấy trung bình 2% và 5%', { w: 50 }, '3,5% chỉ đúng khi hai xưởng làm bằng nhau.'], ['Cộng 2% + 5%', { w: 100 }, 'Chỉ xưởng 2% thì lỗi chung đúng bằng 2%.']],
    sim: (r) => r.y / 100, rule: 'Hai xưởng rời nhau và phủ hết sản phẩm.'
  }),
  '2.1': spec({
    bridge: 'Giờ kiểm bằng số. Một email đã bị gắn cờ: khả năng nó thật sự là thư rác đổi thế nào khi tỷ lệ thư rác trong toàn bộ email thay đổi?',
    q: 'Bộ lọc giả lập chạy trên 10.000 email, trong đó 1% là thư rác. Bộ lọc gắn cờ đúng 90% thư rác (độ nhạy) và gắn nhầm 5% thư thường. Một email đã bị gắn cờ. Xác suất nó thật sự là thư rác là bao nhiêu?',
    controls: [c('p', 'Tỷ lệ thư rác (tỷ lệ nền)', 1, 0, 50, 1, '%'), c('tpr', 'Độ nhạy TPR (bắt đúng thư rác)', 90, 0, 100, 5, '%'), c('fpr', 'Tỷ lệ báo nhầm FPR (gắn cờ thư thường)', 5, 0, 50, 1, '%')],
    presets: [['1% rác (gốc)', { p: 1 }], ['5% rác', { p: 5 }], ['10% rác', { p: 10 }], ['20% rác', { p: 20 }], ['50% rác', { p: 50 }]],
    calc: ({ p, tpr, fpr }) => {
      const spam = 100 * p; const ham = 10000 - spam;
      const tp = (spam * tpr) / 100; const fn = spam - tp;
      const fp = (ham * fpr) / 100; const tn = ham - fp;
      const flagged = tp + fp;
      if (flagged === 0) return { err: 'Không có email nào bị gắn cờ (mẫu số = 0): không xác định được P(rác | gắn cờ).' };
      return {
        y: tp / flagged,
        rows: [
          ['Thư rác · bị gắn cờ (TP)', tp],
          ['Thư rác · không gắn cờ (FN)', fn],
          ['Thư thường · bị gắn cờ nhầm (FP)', fp],
          ['Thư thường · không gắn cờ (TN)', tn],
          ['Tổng thư bị gắn cờ (mẫu số)', flagged],
          ['P(rác | gắn cờ)', tp / flagged],
          ['P(gắn cờ | rác) = TPR', tpr / 100]
        ],
        bars: [['Rác · gắn cờ (TP)', tp], ['Thường · gắn nhầm (FP)', fp], ['Rác · bỏ sót (FN)', fn]]
      };
    },
    y: 'P(rác | gắn cờ)', sweep: 'p', holds: '10.000 email, bắt đúng 90% thư rác, gắn nhầm 5% thư thường.', predict: ['p', 10], line: 0.5,
    goal: { k: 'p', ask: 'Giữ tỷ lệ bắt đúng thư rác 90% và tỷ lệ gắn nhầm thư thường 5%. Tỷ lệ nền thư rác NHỎ NHẤT (bước 1%) để số thư rác bị gắn cờ nhiều hơn thư thường bị gắn nhầm (P > 50%)?', ok: (r) => r.y > 0.5, best: 'min' },
    errs: [
      ['Đảo điều kiện (chọn 90%)', { p: 1 }, '90/100 = 90% là P(gắn cờ | rác). Giữ nguyên tử số 90 nhưng đổi mẫu số sang 585 thư bị gắn cờ: 90/585 ≈ 15,38%.'],
      ['Nhầm với 1 − FPR (chọn 95%)', { p: 1 }, '95% là tỷ lệ thư thường KHÔNG bị gắn cờ (9.405/9.900), không trả lời câu hỏi về 585 thư đã bị gắn cờ.'],
      ['Tỷ lệ nền tăng mạnh', { p: 50 }, 'Khi 50% là rác: 4.500 báo đúng và 250 báo nhầm → 4.500/4.750 ≈ 94,74%.']
    ],
    sim: (r) => r.y,
    rule: 'Xác suất hậu nghiệm phụ thuộc mạnh vào tỷ lệ nền; cùng một bộ lọc cho độ chính xác rất khác khi tỷ lệ thư rác thay đổi.',
    ext: spec({
      title: '1.000 giao dịch gian lận (chuyển giao)',
      reason: 'Áp dụng cùng quy tắc Bayes sang bối cảnh phát hiện gian lận tài chính.',
      same: 'Giữ nguyên cấu trúc bảng bốn ô và công thức TP / (TP + FP).',
      q: 'Trong 1.000 giao dịch giả lập có một số giao dịch gian lận. Máy bắt được một phần trong số đó và báo nhầm 1 trên mỗi 11 giao dịch thường. Đã thấy cảnh báo, khả năng giao dịch đó gian lận thật là bao nhiêu? Số giao dịch gian lận và tỷ lệ bắt được chỉnh ở bên dưới.',
      controls: [c('g', 'Số giao dịch gian lận', 10, 0, 500), c('t', 'Độ nhạy', 90, 0, 100, 5, '%')],
      calc: ({ g, t }) => {
        const tp = (g * t) / 100; const fp = (1000 - g) / 11;
        if (tp + fp === 0) return { err: 'Không có cảnh báo nào: không xác định được P(gian lận | báo).' };
        return { y: tp / (tp + fp), rows: [['Báo đúng kỳ vọng', tp], ['Báo nhầm kỳ vọng', fp], ['P(gian lận | báo)', tp / (tp + fp)], ['P(báo | gian lận)', t / 100], ['Tỷ lệ báo nhầm', 1 / 11]], bars: [['Báo đúng', tp], ['Báo nhầm', fp], ['Bỏ sót', g - tp]] };
      },
      y: 'P(gian lận | báo)', sweep: 'g', holds: 'Tỷ lệ báo nhầm 1/11 (990 giao dịch thường cho 90 báo nhầm).', predict: ['g', 50], line: 0.5,
      goal: { k: 'g', ask: 'Giữ độ nhạy 90%. Cần ÍT NHẤT bao nhiêu giao dịch gian lận để cảnh báo đúng nhiều hơn cảnh báo nhầm?', ok: (r) => r.y > 0.5, best: 'min' },
      errs: [['Nhầm với P(báo | gian lận)', { g: 10 }, '9/99 khác 9/10: mẫu số là mọi cảnh báo.'], ['Tưởng tỷ lệ báo sai cố định nghĩa là số báo sai cố định', { g: 500 }, 'Ít giao dịch thường hơn thì số báo nhầm giảm.']],
      sim: (r) => r.y, rule: 'Kết luận gắn với đúng tỷ lệ nền đang đặt.'
    })
  }),
  '2.2': spec({
    q: 'Thử gửi một yêu cầu hai lần độc lập, mỗi lần thành công với xác suất 50%. Gọi X là số lần thành công (0, 1 hoặc 2). Xác suất đúng một lần thành công, P(X = 1), là bao nhiêu?',
    controls: [c('p', 'Xác suất thành công mỗi lượt', 50, 0, 100, 5, '%')],
    calc: ({ p }) => { const q = p / 100; const d = [(1 - q) ** 2, 2 * q * (1 - q), q * q]; return { y: d[1], rows: [['P(X = 0)', d[0]], ['P(X = 1)', d[1]], ['P(X = 2)', d[2]], ['Tổng', sum(d)]], bars: d.map((v, i) => [`X = ${i}`, v]) }; },
    y: 'P(X = 1)', sweep: 'p', holds: 'Hai lượt độc lập, cùng xác suất thành công.', predict: ['p', 90],
    goal: { k: 'p', ask: 'Tìm xác suất thành công mỗi lượt để P(đúng một lần thành công) bằng 0,32.', ok: (r) => Math.abs(r.y - 0.32) < 1e-9 },
    errs: [['Coi 0, 1, 2 đồng khả năng', { p: 50 }, '0,25 · 0,5 · 0,25 vì X = 1 gồm hai chuỗi.'], ['Biên chắc chắn', { p: 100 }, 'Toàn bộ xác suất dồn vào X = 2.']],
    sim: (r) => r.y, rule: 'Gom chuỗi theo số lần thành công.'
  }),
  '2.3': spec({
    q: 'Thời gian chờ phân phối đều trên đoạn từ 0 đến 10 phút. Xét khoảng bắt đầu ở phút 2 và dài 3 phút; phần vượt quá phút 10 bị cắt bỏ. Xác suất thời gian chờ rơi vào khoảng đó là bao nhiêu?',
    controls: [c('a', 'Cận dưới', 2, 0, 10, 0.5, 'phút'), c('L', 'Chiều dài khoảng', 3, 0, 10, 0.5, 'phút')],
    calc: ({ a, L }) => { const hi = Math.min(10, a + L); return { y: (hi - a) / 10, rows: [['Cận trên trong miền', hi], ['P(a ≤ X ≤ cận trên)', (hi - a) / 10], ['Mật độ', 0.1]], iv: [['Miền của X', 0, 10], ['Khoảng đang xét', a, hi]] }; },
    y: 'Xác suất', sweep: 'a', holds: 'Mật độ 0,1 trên [0, 10].', predict: ['a', 4],
    goal: { k: 'L', ask: 'Khoảng bắt đầu ở phút 2: chọn chiều dài để xác suất bằng 60%.', ok: (r) => Math.abs(r.y - 0.6) < 1e-9 },
    errs: [['Gán xác suất cho một điểm', { L: 0 }, 'Khoảng dài 0 có xác suất 0.'], ['Quên cắt phần ngoài miền', { a: 9 }, 'Chỉ đoạn 9–10 nằm trong miền: 10%.']],
    sim: (r) => r.y, rule: 'Trong miền, xác suất chỉ phụ thuộc chiều dài khoảng.'
  }),
  '2.4': spec({
    q: '100 khách (giả lập): 30 dùng điện thoại, 70 dùng máy tính bàn; tổng cộng 40 người mua, trong đó 10 người dùng điện thoại. Chọn đều một khách. Xác suất khách đó vừa dùng điện thoại vừa mua là bao nhiêu?',
    controls: [c('m', 'Ô mobile – mua', 10, 0, 30)],
    calc: ({ m }) => ({ y: m / 100, rows: [['Mobile · mua', m], ['Mobile · không mua', 30 - m], ['Desktop · mua', 40 - m], ['Desktop · không mua', 30 + m], ['P(mobile) × P(mua)', 0.12], ['Độc lập?', m === 12 ? 'Có' : 'Không']], bars: [['Mobile · mua', m], ['Mobile · không', 30 - m], ['Desktop · mua', 40 - m], ['Desktop · không', 30 + m]] }),
    y: 'P(mobile và mua)', sweep: 'm', holds: 'Tổng hàng 30/70 và cột mua 40.', predict: ['m', 12],
    goal: { k: 'm', ask: 'Chọn số người dùng điện thoại và mua để thiết bị và việc mua độc lập.', ok: (r, p) => p.m === 12 },
    errs: [['Tưởng biết hai lề là biết từng ô', { m: 0 }, 'Cùng lề, ô mobile – mua có thể là 0.'], ['Ô âm', { m: 30 }, 'Tối đa 30 vì cả hàng mobile chỉ có 30.']],
    rule: 'Ba ô còn lại do lề quyết định khi đã biết một ô.'
  }),
  '2.5': spec({
    q: 'Giả lập: 30 khách dùng điện thoại, trong đó 10 người mua; 70 khách dùng máy tính bàn, trong đó 30 người mua. Biết một khách dùng điện thoại, xác suất người đó mua là bao nhiêu? Con số này phụ thuộc vào nhóm nào?',
    controls: [c('d', 'Số người mua ở desktop', 30, 0, 70, 5), c('r', 'Số khách mobile', 30, 0, 30, 30)],
    calc: ({ d, r }) => (r === 0 ? { err: 'Hàng mobile rỗng: không có điều kiện để chia, P(mua | mobile) không xác định.' }
      : { y: 10 / 30, rows: [['P(mua | mobile)', 10 / 30], ['P(mua) chung', (10 + d) / 100], ['P(mua | desktop)', d / 70]], bars: [['Mobile mua', 10], ['Mobile không', 20], ['Desktop mua', d], ['Desktop không', 70 - d]] }),
    y: 'P(mua | mobile)', sweep: 'd', holds: 'Hàng mobile 10 mua trên 30.', predict: ['d', 50],
    goal: { k: 'd', ask: 'Đổi số người mua trong nhóm máy tính bàn để xác suất mua chung bằng 0,5. Xác suất mua khi biết khách dùng điện thoại có đổi không?', ok: (r) => Math.abs(r.rows[1][1] - 0.5) < 1e-9 },
    errs: [['Tưởng xác suất chung đổi thì xác suất trong hàng đổi', { d: 70 }, 'Mẫu số của điều kiện chỉ là hàng mobile.'], ['Chia cho hàng rỗng', { r: 0 }, 'Không có khách mobile thì không có xác suất điều kiện.']],
    rule: 'Chỉ đúng khi hàng điều kiện không rỗng.'
  }),
  '3.1': spec({
    q: 'Mỗi lượt nhận 100 nghìn đồng với xác suất 30%, còn lại nhận 0 đồng. Tính trên rất nhiều lượt, trung bình mỗi lượt nhận bao nhiêu (kỳ vọng)?',
    controls: [c('p', 'Xác suất nhận 100 nghìn', 30, 0, 100, 5, '%')],
    calc: ({ p }) => ({ y: p, rows: [['E(X) (nghìn)', p], ['Giá trị có thể nhận', '0 hoặc 100']], bars: [['Nhận 0', 1 - p / 100], ['Nhận 100', p / 100]] }),
    y: 'Kỳ vọng (nghìn đồng)', sweep: 'p', holds: 'Hai mức thưởng 0 và 100 nghìn.', predict: ['p', 60],
    goal: { k: 'p', ask: 'Tìm xác suất nhận 100 nghìn để trung bình mỗi lượt (kỳ vọng) bằng 60 nghìn.', ok: (r) => r.y === 60 },
    errs: [['Tưởng mỗi lượt nhận đúng kỳ vọng', { p: 60 }, 'Từng lượt chỉ ra 0 hoặc 100.'], ['Lấy trung bình hai mức', { p: 100 }, 'Trung bình 50 nghìn chỉ đúng khi xác suất nhận tiền là 50%.']],
    sim: (r) => r.y / 100, rule: 'Kỳ vọng là trung bình có trọng số.'
  }),
  '3.2': spec({
    bridge: 'Giờ tính độ phân tán bằng con số: phương sai của ba lần đo đổi thế nào khi các điểm đo cách xa trung bình hơn?',
    q: 'Ba lần đo độ trễ (ms) đối xứng quanh 100: 98, 100, 102. Độ lệch mỗi bên đang là 2 ms. So hai cách tính phương sai: chia n = 3 (mô tả ba số này) và chia n − 1 = 2 (ước lượng từ mẫu).',
    controls: [c('d', 'Độ lệch đối xứng quanh 100 ms', 2, 0, 30, 2, 'ms')],
    presets: [['Bộ A: 98, 100, 102 ms (gốc)', { d: 2 }], ['Bộ B: 80, 100, 120 ms', { d: 20 }]],
    calc: ({ d }) => {
      const pop = (2 * d * d) / 3; const smp = d * d;
      return {
        y: smp,
        rows: [
          ['Ba quan sát (ms)', `${100 - d}; 100; ${100 + d}`],
          ['Trung bình (ms)', 100],
          ['Phương sai mô tả chia n = 3 (ms²)', pop],
          ['Phương sai mẫu hiệu chỉnh chia n − 1 = 2 (ms²)', smp],
          ['Độ lệch chuẩn mẫu s (ms)', d]
        ],
        iv: [['Ba điểm quanh 100 ms', 100 - d, 100 + d]]
      };
    },
    y: 'Phương sai mẫu hiệu chỉnh s² (ms²)', sweep: 'd', holds: 'Tâm 100 ms, số điểm n = 3 và đơn vị ms.', predict: ['d', 20],
    goal: { k: 'd', ask: 'Chọn độ lệch mỗi bên quanh 100 ms để phương sai mẫu hiệu chỉnh s² bằng 144 ms².', ok: (r) => Math.abs(r.y - 144) < 1e-9 },
    errs: [
      ['Nhầm đơn vị ms² với ms', { d: 20 }, 'Phương sai là 400 ms² (hoặc 800/3 ms² nếu chia n); độ lệch chuẩn mới có đơn vị ms (20 ms).'],
      ['Không dao động', { d: 0 }, 'Ba điểm đều bằng 100 ms: cả hai phương sai đều bằng 0 ms².']
    ],
    rule: 'Chia n dùng để mô tả đúng tập quan sát; chia n − 1 dùng để ước lượng không chệch phương sai tổng thể. Kết luận chỉ giới hạn ở dữ liệu đã quan sát.',
    ext: spec({
      title: 'Mô hình hai điểm đối xứng m ± d (đơn vị giây)',
      reason: 'Tách riêng mô hình hai điểm đồng xác suất có phương sai d² khỏi bộ ba điểm tính theo ms.',
      same: 'Giữ nguyên ý tưởng phương sai đo bình phương độ lệch quanh tâm.',
      q: 'Thời gian phản hồi nhận một trong hai giá trị m − d hoặc m + d giây, mỗi giá trị xác suất 1/2.',
      controls: [c('d', 'Độ lệch quanh tâm', 1, 0, 5, 0.5, 'giây'), c('m', 'Tâm', 5, 5, 10, 0.5, 'giây')],
      calc: ({ d, m }) => ({ y: d * d, rows: [['Hai giá trị', `${m - d} và ${m + d}`], ['E(X)', m], ['Var(X) (giây²)', d * d], ['Độ lệch chuẩn (giây)', d]], iv: [['Hai giá trị quanh tâm', m - d, m + d]] }),
      y: 'Phương sai (giây²)', sweep: 'd', holds: 'Hai giá trị đối xứng, đồng xác suất.', predict: ['d', 5],
      goal: { k: 'd', ask: 'Tạo phương sai 25 giây².', ok: (r) => r.y === 25 },
      errs: [['Tưởng dời tâm làm đổi phương sai', { m: 10 }, 'Dời cả hai giá trị thì độ lệch giữ nguyên.'], ['Không dao động', { d: 0 }, 'Hai giá trị trùng nhau: phương sai 0.']],
      rule: 'Phương sai đo độ lệch bình phương quanh tâm.'
    })
  }),
  '3.3': spec({
    bridge: 'Giờ giữ dịch vụ đó: phí X có trung bình 10 và phương sai 4, hóa đơn Y = 2X + 3 (2 là hệ số nhân, 3 là phí cố định). Phương sai của Y đổi thế nào khi đổi từng số?',
    q: 'Phí X của một dịch vụ có trung bình 10 và phương sai 4. Hóa đơn tính Y = 2X + 3, trong đó 2 là hệ số nhân và 3 là phí cố định. Phương sai của hóa đơn Y là bao nhiêu?',
    controls: [c('a', 'Hệ số a', 2, -3, 3), c('b', 'Phí cố định b', 3, 0, 10)],
    calc: ({ a, b }) => ({ y: 4 * a * a, rows: [['E(Y)', 10 * a + b], ['Var(Y)', 4 * a * a], ['Độ lệch chuẩn Y', 2 * Math.abs(a)]], iv: [['X ± 1 độ lệch chuẩn', 8, 12], ['Y ± 1 độ lệch chuẩn', 10 * a + b - 2 * Math.abs(a), 10 * a + b + 2 * Math.abs(a)]] }),
    y: 'Var(Y)', sweep: 'a', holds: 'E(X) = 10, Var(X) = 4.', predict: ['b', 10],
    goal: { k: 'a', ask: 'Tìm hệ số nhân để phương sai hóa đơn Y gấp chín phương sai phí X.', ok: (r) => r.y === 36 },
    errs: [['Tưởng cộng phí làm tăng phương sai', { b: 10 }, 'Dịch chuyển không đổi độ phân tán.'], ['Tưởng a âm cho phương sai âm', { a: -2 }, 'a được bình phương.'], ['Hệ số 0', { a: 0 }, 'Y là hằng, phương sai 0.']],
    rule: 'Var(aX + b) = a²Var(X).'
  }),
  '3.4': spec({
    q: 'Ba điểm (x; y) là (−1; 1), (0; 0) và (1; 3). Hệ số tương quan r đo mức liên hệ theo đường thẳng. r của ba điểm này là bao nhiêu, và đổi ra sao khi bạn kéo điểm?',
    controls: [c('m', 'Tung độ điểm giữa', 0, -2, 2, 0.5), c('e', 'Tung độ điểm phải', 3, 0, 3, 0.5)],
    calc: ({ m, e }) => { const pts = [[-1, 1], [0, m], [1, e]]; const r = pearson(pts); return r === null ? { err: 'Y là hằng: độ lệch chuẩn bằng 0 nên r không xác định.' } : { y: r, rows: [['r', r], ['Tổng tích lệch tâm', e - 1]], pts }; },
    y: 'Hệ số tương quan r', sweep: 'e', holds: 'Hoành độ −1, 0, 1 và điểm trái (−1; 1).', predict: ['e', 1],
    goal: { k: 'e', ask: 'Giữ điểm giữa bằng 0. Đưa điểm phải về đâu để được một quan hệ cong mà hệ số tương quan bằng 0?', ok: (r, p) => Math.abs(r.y) < 1e-9 && p.m !== 1 },
    errs: [['r = 0 nghĩa là không liên quan', { m: -2, e: 1 }, 'Vẫn có quan hệ cong rõ ràng.'], ['Y hằng', { m: 1, e: 1 }, 'r không xác định, không phải bằng 0.']],
    rule: 'r = 0 chỉ loại liên hệ tuyến tính.'
  }),
  '4.1': spec({
    q: 'Ba lần thử độc lập, mỗi lần thành công với xác suất 50%. So hai biến cố: “đúng hai trong ba lần thành công” và “hai lần đầu đều thành công”.',
    controls: [c('p', 'Xác suất thành công', 50, 0, 100, 5, '%')],
    calc: ({ p }) => { const q = p / 100; const d = [0, 1, 2, 3].map((k) => comb(3, k) * q ** k * (1 - q) ** (3 - k)); return { y: d[2], rows: [['P(đúng hai lần)', d[2]], ['P(hai lần đầu thành công)', q * q], ['Số đường đúng hai lần', 3]], bars: d.map((v, i) => [`X = ${i}`, v]) }; },
    y: 'P(đúng hai lần)', sweep: 'p', holds: 'n = 3, các lần độc lập.', predict: ['p', 90], line: 0.44,
    goal: { k: 'p', ask: 'Tìm xác suất thành công NHỎ NHẤT (bước 5%) để P(đúng hai lần) ≥ 0,44.', ok: (r) => r.y >= 0.44, best: 'min' },
    errs: [['Đếm một đường thay vì ba', { p: 50 }, '3/8 khác 1/8 và khác 1/4.'], ['Tưởng p cao thì đúng-hai luôn cao', { p: 100 }, 'Xác suất thành công 100% thì luôn thành công ba lần, nên “đúng hai” có xác suất 0.']],
    sim: (r) => r.y, rule: 'Cần p không đổi và các lần độc lập.'
  }),
  '4.2': spec({
    bridge: 'Giờ so hai cách rút: nếu bỏ chiếc đầu trở lại lô trước lần rút sau, xác suất lần hai lỗi đổi thế nào?',
    q: 'Lô có 20 linh kiện, trong đó 5 chiếc lỗi. Lần rút đầu đã ra một chiếc lỗi và chiếc đó không được bỏ lại. Xác suất lần rút thứ hai cũng ra chiếc lỗi là bao nhiêu?',
    controls: [pick('back', 'Hoàn lại linh kiện sau lần rút đầu', YES)],
    calc: ({ back }) => {
      const p2 = back ? 5 / 20 : 4 / 19;
      return {
        y: p2,
        rows: [
          ['Cỡ lô ban đầu / số lỗi', '20 / 5'],
          ['P(lần hai lỗi | lần đầu lỗi)', p2],
          ['P(cả hai lần đều lỗi)', (5 / 20) * p2],
          ['So sánh: 4/19 hay 5/20', back ? '5/20 = 0,25 (có hoàn lại)' : '4/19 ≈ 0,2105 (không hoàn lại)']
        ],
        bars: [['Lần đầu (5/20)', 5 / 20], ['Lần hai | đầu lỗi', p2], ['Cả hai lỗi', (5 / 20) * p2]]
      };
    },
    y: 'P(lần hai lỗi | lần đầu lỗi)', sweep: 'back', holds: 'Lô 20 linh kiện, 5 cái lỗi, biết lần đầu đã rút lỗi.', predict: ['back', 1],
    goal: { k: 'back', ask: 'Chọn chế độ rút để xác suất lần hai lỗi giữ nguyên 5/20 = 0,25.', ok: (r) => Math.abs(r.y - 0.25) < 1e-9 },
    errs: [
      ['Nhầm P(lần hai lỗi | lần đầu lỗi) với P(cả hai lỗi)', { back: 0 }, '4/19 ≈ 0,2105 là xác suất lần hai khi ĐÃ BIẾT lần đầu lỗi; cả hai lần lỗi là (5/20)×(4/19) = 1/19 ≈ 0,0526.'],
      ['Coi không hoàn lại như có hoàn lại', { back: 1 }, 'Chỉ khi bỏ lại thì tỷ lệ lỗi giữ nguyên 5/20 = 0,25.']
    ],
    sim: (r) => r.y,
    rule: 'Rút không hoàn lại làm giảm cả số lỗi lẫn số linh kiện còn lại (4/19 khác 5/20).',
    ext: spec({
      title: 'Biến thể lô nhỏ: 5 linh kiện có 2 lỗi (và mở rộng cỡ lô)',
      reason: 'Quan sát sự khác biệt lớn ở lô nhỏ (1/4 vs 2/5) và xu hướng hội tụ khi cỡ lô tăng.',
      same: 'Cùng cơ chế rút có/không hoàn lại.',
      q: 'Một lô có 40% linh kiện lỗi (lô 5 chiếc thì có 2 chiếc lỗi). Đã rút được một chiếc lỗi. Xác suất chiếc thứ hai cũng lỗi là bao nhiêu? Cỡ lô và cách rút chỉnh ở bên dưới.',
      controls: [c('L', 'Cỡ lô', 5, 5, 100, 5), pick('back', 'Bỏ lại sau khi rút', YES)],
      calc: ({ L, back }) => { const K = 0.4 * L; const y = back ? 0.4 : (K - 1) / (L - 1); return { y, rows: [['P(lần hai lỗi | lần đầu lỗi)', y], ['P(cả hai lỗi)', 0.4 * y], ['Số lỗi trong lô', K]], bars: [['Lần đầu', 0.4], ['Lần hai', y]] }; },
      y: 'P(lần hai lỗi)', sweep: 'L', holds: 'Tỷ lệ lỗi ban đầu 40%.', predict: ['back', 1], line: 0.39,
      goal: { k: 'L', ask: 'Không bỏ lại: lô NHỎ NHẤT (bước 5) để xác suất lần hai lỗi từ 0,39 trở lên?', ok: (r) => r.y >= 0.39, best: 'min' },
      errs: [['Coi không hoàn lại như độc lập', { back: 0, L: 5 }, '1/4 khác 2/5.'], ['Tưởng lô lớn vẫn khác nhiều', { L: 100 }, 'Lô lớn thì hai cách rút gần nhau.']],
      sim: (r) => r.y, rule: 'Có hoàn lại mới giữ xác suất không đổi.'
    })
  }),
  '4.3': spec({
    q: 'Điểm kiểm tra theo phân phối chuẩn, trung bình 70, độ lệch chuẩn 10. Xác suất một bài được điểm cao hơn ngưỡng 80 là bao nhiêu?',
    controls: [c('c', 'Ngưỡng', 80, 40, 100), c('s', 'Độ lệch chuẩn σ', 10, 1, 20)],
    calc: ({ c: cut, s }) => { const z = (cut - 70) / s; return { y: 1 - phi(z), rows: [['z', z], ['P(X > c)', 1 - phi(z)], [`P(X < ${140 - cut}) (đối xứng)`, phi(-z)]], curve: { mu: 70, s, cut } }; },
    y: 'P(X > c)', sweep: 'c', holds: 'Trung bình 70.', predict: ['s', 5], line: 0.16,
    goal: { k: 'c', ask: 'Độ lệch chuẩn 10: ngưỡng điểm nguyên NHỎ NHẤT để đuôi phải không quá 7%?', ok: (r) => r.y <= 0.07, best: 'min' },
    errs: [['Nhầm z với xác suất', { c: 70 }, 'z = 0 nhưng đuôi phải là 50%.'], ['Tưởng σ không đổi diện tích đuôi', { s: 20 }, 'σ lớn làm đuôi ngoài 80 dày hơn.']],
    sim: (r) => r.y, rule: 'Đối xứng quanh 70: hai đuôi cách đều có diện tích bằng nhau.'
  }),
  '4.4': spec({
    q: 'Lô có 20 linh kiện, trong đó 4 chiếc lỗi. Lấy 3 lần, sau mỗi lần bỏ linh kiện trở lại lô. Xác suất không lần nào lấy trúng chiếc lỗi là bao nhiêu, và cách lấy ảnh hưởng ra sao?',
    controls: [c('D', 'Số cái lỗi', 4, 0, 20), pick('back', 'Bỏ lại sau mỗi lần lấy', YES, 1)],
    calc: ({ D, back }) => { const bi = ((20 - D) / 20) ** 3; const hy = comb(20 - D, 3) / comb(20, 3); return { y: back ? bi : hy, rows: [['Nhị thức (có bỏ lại)', bi], ['Siêu bội (không bỏ lại)', hy], ['Mô hình đang dùng', back ? 'Nhị thức' : 'Siêu bội']], bars: [['Nhị thức', bi], ['Siêu bội', hy]] }; },
    y: 'P(không có cái lỗi)', sweep: 'D', holds: 'Lô 20, lấy 3.', predict: ['back', 0], line: 0.5,
    goal: { k: 'D', ask: 'Có bỏ lại: số cái lỗi LỚN NHẤT để P(không lỗi) vẫn từ 0,3 trở lên?', ok: (r) => r.y >= 0.3, best: 'max' },
    errs: [['Chọn mô hình theo con số, không theo cách lấy', { back: 0 }, 'Không bỏ lại thì xác suất đổi sau mỗi lần.'], ['Biên không lỗi', { D: 0 }, 'Hai mô hình trùng nhau và bằng 1.']],
    sim: (r) => r.y, rule: 'Cơ chế lấy mẫu quyết định mô hình.'
  }),
  '5.1': spec({
    q: 'Một ngày có 1.000 lượt dùng: 700 lượt ban ngày (lỗi 2%) và 300 lượt ca tối (lỗi 5%). Mẫu kiểm tra đang lấy 500 lượt, chỉ từ ban ngày. Tỷ lệ lỗi ước lượng từ mẫu này lệch bao nhiêu so với cả ngày?',
    controls: [c('more', 'Lấy thêm lượt ban ngày', 0, 0, 200, 50), pick('both', 'Lấy đại diện cả hai ca', YES)],
    calc: ({ more, both }) => { const est = both ? 2.9 : 2; return { y: est, rows: [['Cỡ mẫu', 500 + more], ['Ước lượng tỷ lệ lỗi (%)', est], ['Tỷ lệ lỗi thật (%)', 2.9], ['Độ lệch bao phủ (điểm %)', est - 2.9]], bars: [['Ước lượng', est], ['Thật', 2.9]] }; },
    y: 'Ước lượng tỷ lệ lỗi (%)', sweep: 'more', holds: 'Tổng thể 700/300; giả định mẫu trong mỗi ca đại diện cho ca đó.', predict: ['more', 200],
    goal: { k: 'both', ask: 'Đổi cách lấy mẫu để tỷ lệ lỗi ước lượng khớp tỷ lệ lỗi cả ngày.', ok: (r) => Math.abs(r.y - 2.9) < 1e-9 },
    errs: [['Tưởng mẫu lớn hết lệch', { more: 200 }, 'Ca tối vẫn không có cơ hội vào mẫu.'], ['Tưởng lấy cả hai ca là đủ', { both: 1 }, 'Còn cần tỷ trọng và cách chọn đại diện.']],
    rule: 'Sai lệch bao phủ không biến mất khi tăng cỡ mẫu cùng nguồn.'
  }),
  '5.2': spec({
    q: 'Ba mức lương (triệu đồng): 5, 6 và 7. Trung bình và trung vị thay đổi thế nào khi mức lương cao nhất tăng lên?',
    controls: [c('x', 'Mức lương cao nhất', 7, 7, 70, 1, 'triệu')],
    calc: ({ x }) => ({ y: (11 + x) / 3, rows: [['Trung bình', (11 + x) / 3], ['Trung vị', 6]], bars: [['Người 1', 5], ['Người 2', 6], ['Người 3', x]] }),
    y: 'Trung bình (triệu)', sweep: 'x', holds: 'Hai mức 5 và 6.', predict: ['x', 70], line: 10,
    goal: { k: 'x', ask: 'Tìm mức lương cao nhất để trung bình ba người bằng 10 triệu.', ok: (r) => Math.abs(r.y - 10) < 1e-9 },
    errs: [['Tưởng trung vị cũng tăng', { x: 70 }, 'Trung bình lên 27, trung vị vẫn 6.'], ['Tưởng trung bình luôn điển hình', { x: 19 }, 'Trung bình 10 cao hơn hai trong ba người.']],
    rule: 'Trung vị chỉ phụ thuộc vị trí giữa.'
  }),
  '5.3': spec({
    bridge: 'Giờ đo độ dao động đó bằng sai số chuẩn (SE): đổi số quan sát mỗi đợt thì sai số chuẩn đổi thế nào?',
    q: 'Thời gian phản hồi của tổng thể có trung bình 60 ms và độ lệch chuẩn 12 ms. Lấy các quan sát độc lập theo từng đợt 16 số rồi tính trung bình đợt. Trung bình đợt dao động bao nhiêu (sai số chuẩn)?',
    controls: [c('n', 'Cỡ mỗi mẫu n', 16, 4, 100, 4)],
    presets: [['n = 16 (gốc, SE = 3 ms)', { n: 16 }], ['n = 64 (SE = 1,5 ms)', { n: 64 }]],
    calc: ({ n }) => ({
      y: 12 / Math.sqrt(n),
      rows: [
        ['Trung bình tổng thể μ (ms)', 60],
        ['σ của từng quan sát (ms)', 12],
        ['SE của trung bình mẫu = σ/√n (ms)', 12 / Math.sqrt(n)]
      ],
      bars: [['σ gốc (12 ms)', 12], ['SE ở n = 16 (3 ms)', 3], [`SE ở n = ${n}`, 12 / Math.sqrt(n)]]
    }),
    y: 'SE của trung bình mẫu (ms)', sweep: 'n', holds: 'μ = 60 ms, σ = 12 ms, quan sát độc lập cùng phân phối.', predict: ['n', 64], line: 1.5,
    goal: { k: 'n', ask: 'Cỡ mẫu n NHỎ NHẤT (bước 4) để SE không quá 2 ms?', ok: (r) => r.y <= 2 + 1e-9, best: 'min' },
    errs: [
      ['Tưởng gấp đôi n giảm nửa SE', { n: 32 }, 'n = 32 chỉ giảm SE còn 3/√2 ≈ 2,12 ms; phải tăng gấp 4 (n = 64) mới còn 1,5 ms.'],
      ['Đánh đồng phân phối gốc với phân phối trung bình', { n: 64 }, 'Phân phối gốc không đổi theo n; chỉ phân phối của trung bình mẫu co hẹp và gần chuẩn hơn (không chuẩn chính xác ở n hữu hạn).']
    ],
    means: true, meansShift: 48, meansScale: 12,
    rule: 'SE = σ/√n đúng với mẫu độc lập cùng phân phối; hai mômen (μ, σ) không xác định duy nhất một phân phối gốc.',
    ext: spec({
      title: 'Ví dụ phụ: phân phối mũ trung bình 10 ms',
      reason: 'Minh họa trên một phân phối lệch mạnh hơn bắt đầu từ 0 ms.',
      same: 'Cùng quy luật SE = σ/√n.',
      q: 'Thời gian xử lý lệch phải (phân phối mũ), trung bình và σ đều 10 ms. Lấy trung bình của n quan sát độc lập.',
      controls: [c('n', 'Cỡ mỗi mẫu', 4, 4, 100, 4)],
      calc: ({ n }) => ({ y: 10 / Math.sqrt(n), rows: [['σ của một quan sát (ms)', 10], ['SE của trung bình (ms)', 10 / Math.sqrt(n)]], bars: [['σ gốc', 10], ['SE', 10 / Math.sqrt(n)]] }),
      y: 'SE của trung bình mẫu (ms)', sweep: 'n', holds: 'Tổng thể lệch, phương sai hữu hạn.', predict: ['n', 16], line: 2.5,
      goal: { k: 'n', ask: 'Cỡ mẫu NHỎ NHẤT để SE không quá một nửa SE ở n = 4?', ok: (r) => r.y <= 2.5 + 1e-9, best: 'min' },
      errs: [['Tưởng gấp đôi n giảm nửa SE', { n: 8 }, 'SE chỉ giảm còn 1/√2.'], ['Đánh đồng dữ liệu gốc với trung bình', { n: 100 }, 'Dữ liệu gốc vẫn lệch; chỉ trung bình mẫu gần chuẩn hơn.']],
      means: true, meansShift: 0, meansScale: 10, rule: 'SE = σ/√n với quan sát độc lập.'
    })
  }),
  '5.4': spec({
    q: 'Nhóm A có 16 quan sát, trung bình 8, độ lệch chuẩn 4. Nhóm B có 9 quan sát, trung bình 6, độ lệch chuẩn 3. Hai nhóm độc lập. Hiệu trung bình A − B và sai số chuẩn của hiệu là bao nhiêu?',
    controls: [c('m', 'Cỡ nhóm A', 16, 4, 100, 4), pick('swap', 'Đảo thứ tự hiệu (B − A)', YES)],
    calc: ({ m, swap }) => { const d = swap ? -2 : 2; const se = Math.sqrt(16 / m + 1); return { y: d, rows: [['Hiệu trung bình', d], ['SE của hiệu', se]], iv: [['Hiệu ± SE', d - se, d + se]] }; },
    y: 'Hiệu trung bình', sweep: 'm', holds: 'Trung bình và độ lệch chuẩn hai nhóm.', predict: ['swap', 1],
    goal: { k: 'm', ask: 'Cỡ nhóm A NHỎ NHẤT (bước 4) để SE không quá 1,25?', ok: (r) => r.rows[1][1] <= 1.25, best: 'min' },
    errs: [['Tưởng đảo chiều đổi độ bất định', { swap: 1 }, 'Dấu đổi, SE giữ nguyên.'], ['Tưởng tăng một nhóm giảm SE mãi', { m: 100 }, 'SE không thể dưới phần của nhóm B là 1.']],
    rule: 'Công thức SE cần hai mẫu độc lập.'
  }),
  '5.5': spec({
    bridge: 'Giờ thử đổi cỡ mẫu và cách lấy tâm: số độ lệch được tự do đổi thế nào nếu biết trước trung bình thật?',
    q: 'Mẫu 10 phép đo độc lập từ tổng thể phân phối chuẩn. Tính tổng bình phương độ lệch quanh trung bình mẫu thì còn bao nhiêu bậc tự do, và khác gì khi biết trước trung bình thật?',
    controls: [c('n', 'Cỡ mẫu', 10, 2, 40), pick('known', 'Biết trung bình thật μ', YES)],
    calc: ({ n, known }) => { const df = known ? n : n - 1; return { y: df, rows: [['Bậc tự do', df], ['Trung bình của χ²', df], ['Phương sai của χ²', 2 * df]], bars: [['Biết μ', n], ['Ước lượng μ', n - 1]] }; },
    y: 'Bậc tự do', sweep: 'n', holds: 'Tổng thể chuẩn, quan sát độc lập.', predict: ['known', 1],
    goal: { k: 'n', ask: 'Dùng trung bình mẫu: n bằng bao nhiêu để có 14 bậc tự do?', ok: (r) => r.y === 14 },
    errs: [['Luôn dùng n bậc tự do', { known: 0 }, 'Ước lượng trung bình lấy đi một bậc.'], ['Mẫu cực nhỏ', { n: 2 }, 'Còn đúng 1 bậc tự do.']],
    chi: true, rule: 'Cần tổng thể chuẩn.'
  }),
  '6.1': spec({
    q: 'Mô phỏng thời gian xử lý: trung bình thật 5 giây, độ lệch chuẩn 2 giây. Mẫu gốc gồm ba số 2, 4, 6 nên trung bình mẫu là 4 giây. Phân biệt trung bình thật, trung bình mẫu và một lần đo mới.',
    controls: [c('seed', 'Lượt lấy mẫu (0 = mẫu gốc 2, 4, 6)', 0, 0, 30), c('n', 'Cỡ mẫu', 3, 3, 60, 3)],
    calc: ({ seed, n }) => {
      const rng = createSeededRng(seed + 1);
      const data = seed === 0 && n === 3 ? [2, 4, 6] : Array.from({ length: n }, () => Math.round((5 + 2 * normal(rng)) * 10) / 10);
      const next = Math.round((5 + 2 * normal(createSeededRng(seed + 1000))) * 10) / 10;
      return { y: 2 / Math.sqrt(n), rows: [['Ước lượng x̄', mean(data)], ['Tham số μ (cố định)', 5], ['Một lần đo mới', next], ['Đo mới − ước lượng', next - mean(data)], ['SE của x̄', 2 / Math.sqrt(n)]], bars: data.slice(0, 12).map((v, i) => [`Lần ${i + 1}`, v]) };
    },
    y: 'SE của x̄ (giây)', sweep: 'n', holds: 'μ = 5 và σ = 2 của mô hình mô phỏng.', predict: ['n', 12],
    goal: { k: 'seed', ask: 'Tìm một lượt có lần đo mới lệch ước lượng hơn 2 giây.', ok: (r) => Math.abs(r.rows[3][1]) > 2 },
    errs: [['Tưởng x̄ là μ', { seed: 3 }, 'x̄ đổi theo mẫu, μ đứng yên.'], ['Tưởng lần đo tiếp theo bằng x̄', { seed: 7 }, 'Dự đoán một lần đo khác ước lượng trung bình.']],
    rule: 'Ước lượng điểm là một số tính từ mẫu.'
  }),
  '6.2': spec({
    bridge: 'Giờ kiểm bằng số: giữ nguyên mẫu 16 gói và thử ba mức tin cậy 90%, 95%, 99%.',
    q: '16 gói cà phê độc lập từ tổng thể gần chuẩn: trung bình mẫu 250,5 g, độ lệch chuẩn mẫu 4 g, chưa biết độ lệch chuẩn thật. Khoảng tin cậy 95% cho trung bình dùng phân phối t với 15 bậc tự do. Đổi mức tin cậy thì độ rộng khoảng đổi thế nào?',
    controls: [pick('level', 'Mức tin cậy', ['90%', '95%', '99%'], 1)],
    calc: ({ level }) => { const t = [1.75305, 2.13145, 2.94671][level]; return { y: 2 * t, rows: [['SE = s/√16 (g)', 1], ['t tới hạn (df = 15)', t], ['Cận dưới (g)', 250.5 - t], ['Cận trên (g)', 250.5 + t], ['Độ rộng (g)', 2 * t]], iv: [['Khoảng tin cậy', 250.5 - t, 250.5 + t]] }; },
    y: 'Độ rộng khoảng (g)', sweep: 'level', holds: 'Cùng mẫu 16 gói, x̄ = 250,5 g, s = 4 g, df = 15.', predict: ['level', 2],
    goal: { k: 'level', ask: 'Chọn mức tin cậy cho khoảng rộng hơn 5 g.', ok: (r) => r.y > 5 },
    errs: [['Tưởng 95% là 95% cá thể trong khoảng', { level: 1 }, 'Khoảng [248,369; 252,631] g nói về trung bình tổng thể μ, không phải 95% từng gói.'], ['Tưởng tin cậy cao thì khoảng hẹp', { level: 2 }, 'Đổi lên 99% trên cùng mẫu làm khoảng rộng hơn.']],
    cover: true, rule: 'Độ phủ là tính chất của quy trình khi lặp lại, không ép đúng 95/100 lần.'
  }),
  '6.3': spec({
    q: 'Trong 100 quan sát độc lập có 40 thành công, tức tỷ lệ mẫu 40%. Lập khoảng tin cậy 95% theo phương pháp Wilson. Cỡ mẫu tăng mà tỷ lệ giữ nguyên thì sai số chuẩn đổi thế nào?',
    controls: [c('n', 'Cỡ mẫu', 100, 20, 1000, 20), c('p', 'Tỷ lệ mẫu', 40, 0, 100, 5, '%')],
    calc: ({ n, p }) => {
      const q = p / 100; const z = 1.96; const mid = (q + (z * z) / (2 * n)) / (1 + (z * z) / n); const half = (z / (1 + (z * z) / n)) * Math.sqrt((q * (1 - q)) / n + (z * z) / (4 * n * n));
      const se = Math.sqrt((q * (1 - q)) / n);
      return { y: se, rows: [['SE ước lượng', se], ['Wilson dưới', mid - half], ['Wilson trên', mid + half], ['Wald trên', q + z * se], ['Số thành công', q * n]], iv: [['Wilson', mid - half, mid + half], ['Wald', q - z * se, q + z * se]] };
    },
    y: 'SE ước lượng', sweep: 'n', holds: 'Tỷ lệ mẫu và phương pháp.', predict: ['n', 400], line: 0.0163,
    goal: { k: 'n', ask: 'Tỷ lệ mẫu giữ 40%: cỡ mẫu NHỎ NHẤT (bước 20) để SE giảm còn một phần ba so với n = 100?', ok: (r) => r.y <= Math.sqrt(0.24 / 100) / 3 + 1e-12, best: 'min' },
    errs: [['Tin Wald khi không có thành công', { p: 0, n: 20 }, 'Wald rộng 0; Wilson vẫn có bề rộng.'], ['Tưởng gấp đôi n giảm nửa SE', { n: 200 }, 'Cần gấp bốn.']],
    rule: 'Xấp xỉ kém khi ít thành công hoặc ít thất bại.'
  }),
  '6.4': spec({
    q: 'Khoảng tin cậy cho hiệu thời gian “cũ − mới” là từ 1 đến 3 giây. Đổi chiều thành “mới − cũ” thì khoảng và tâm khoảng đổi thế nào, và khoảng có chứa 0 không?',
    controls: [c('a', 'Cận dưới', 1, -3, 3, 0.5, 'giây'), c('b', 'Cận trên', 3, -3, 3, 0.5, 'giây'), pick('swap', 'Đảo thành hiệu mới − cũ', YES)],
    calc: ({ a, b, swap }) => { if (a > b) return { err: 'Cận dưới lớn hơn cận trên: không phải một khoảng.' }; const [lo, hi] = swap ? [-b, -a] : [a, b]; return { y: (lo + hi) / 2, rows: [['Cận dưới', lo], ['Cận trên', hi], ['Chứa 0?', lo <= 0 && hi >= 0 ? 'Có' : 'Không']], iv: [['Khoảng', lo, hi]] }; },
    y: 'Tâm khoảng (giây)', sweep: 'a', holds: 'Dữ liệu tạo ra khoảng.', predict: ['swap', 1],
    goal: { k: 'a', ask: 'Giữ cận trên 3: dịch cận dưới để khoảng chứa 0.', ok: (r) => r.rows[2][1] === 'Có' },
    errs: [['Chỉ đổi dấu mà không đổi chỗ cận', { swap: 1 }, '[1; 3] thành [−3; −1].'], ['Tưởng đảo chiều đổi việc chứa 0', { a: -1, swap: 1 }, 'Khoảng chứa 0 thì đảo vẫn chứa 0.']],
    rule: 'Đổi chiều là lấy đối xứng qua 0.'
  }),
  '6.5': spec({
    q: 'Độ lệch chuẩn đã biết là 10, dùng quy ước z = 2. Cần ít nhất bao nhiêu quan sát để sai số biên không quá 2?',
    controls: [c('E', 'Sai số biên', 2, 0.5, 5, 0.1)],
    calc: ({ E }) => { const n = Math.ceil((20 / E) ** 2 - 1e-9); return { y: n, rows: [['Giá trị trước làm tròn', (20 / E) ** 2], ['n tối thiểu', n], ['Sai số biên đạt với n', 20 / Math.sqrt(n)], ['Sai số biên nếu chỉ n − 1', n > 1 ? 20 / Math.sqrt(n - 1) : 'không có']], bars: [['n', n]] }; },
    y: 'Cỡ mẫu tối thiểu', sweep: 'E', holds: 'σ = 10 và z = 2.', predict: ['E', 1], line: 500,
    goal: { k: 'E', ask: 'Ngân sách tối đa 500 quan sát: sai số biên NHỎ NHẤT đạt được (bước 0,1)?', ok: (r) => r.y <= 500, best: 'min' },
    errs: [['Tưởng nửa sai số cần gấp đôi mẫu', { E: 1 }, 'E = 1 cần 400 quan sát, gấp bốn lần mức 100 ở E = 2, không phải gấp đôi.'], ['Làm tròn xuống', { E: 3 }, 'Làm tròn xuống thì sai số vượt yêu cầu.']],
    rule: 'Luôn làm tròn lên.'
  }),
  '7.1': spec({
    q: 'Mức ý nghĩa 5% được chọn trước khi xem dữ liệu. Kiểm định cho p-value = 0,04. Quyết định là gì: bác bỏ giả thuyết không H₀ hay chưa bác bỏ?',
    controls: [c('p', 'p-value', 0.04, 0.001, 0.2, 0.001), pick('alpha', 'Mức α đã chọn', ['1%', '5%', '10%'], 1)],
    calc: ({ p, alpha }) => { const a = [0.01, 0.05, 0.1][alpha]; return { y: p <= a ? 1 : 0, rows: [['α', a], ['p-value', p], ['Quyết định', p <= a ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀']], iv: [['Vùng α', 0, a], ['p-value', p, p]] }; },
    y: 'Bác bỏ (1) hay chưa (0)', sweep: 'p', holds: 'Dữ liệu và phép kiểm.', predict: ['alpha', 0],
    goal: { k: 'p', ask: 'Mức ý nghĩa 5%: p-value LỚN NHẤT mà vẫn bác bỏ H₀?', ok: (r) => r.y === 1, best: 'max' },
    errs: [['Chọn α sau khi thấy p', { alpha: 0 }, 'Cùng p = 0,04 nhưng quyết định khác; phải chọn trước.'], ['Hiểu p là P(H₀ đúng)', { p: 0.2 }, 'p tính khi GIẢ SỬ H₀ đúng.']],
    rule: 'Chưa bác bỏ không chứng minh H₀ đúng.'
  }),
  '7.2': spec({
    bridge: 'Giờ cân thật 16 gói: trung bình 248 g, độ lệch chuẩn mẫu 4 g (sai số chuẩn 1 g). Kế hoạch đặt trước: kiểm định một phía, mức ý nghĩa 5%. Đổi trung bình mẫu thì thống kê t và quyết định đổi thế nào?',
    q: 'Gói hàng công bố 250 g. Cân 16 gói được trung bình 248 g, độ lệch chuẩn mẫu 4 g nên sai số chuẩn là 1 g. Kế hoạch đặt trước: kiểm định một phía (thiếu cân), mức ý nghĩa 5%. Thống kê t và quyết định là gì?',
    controls: [c('x', 'Trung bình mẫu', 248, 244, 256, 0.5, 'g'), pick('two', 'Đổi sang kế hoạch hai phía', YES)],
    calc: ({ x, two }) => { const t = x - 250; const rej = two ? Math.abs(t) >= 2.131 : t <= -1.753; return { y: t, rows: [['t', t], ['Tới hạn (df = 15)', two ? '±2,131' : '−1,753'], ['Quyết định', rej ? 'Bác bỏ H₀' : 'Chưa bác bỏ H₀']], iv: [['x̄ ± SE', x - 1, x + 1], ['Mốc H₀', 250, 250]] }; },
    y: 'Thống kê t', sweep: 'x', holds: 'SE = 1 g, α = 5%.', predict: ['x', 247],
    goal: { k: 'x', ask: 'Một phía: trung bình mẫu NHỎ NHẤT (bước 0,5) mà vẫn CHƯA đủ bằng chứng thiếu cân?', ok: (r) => r.rows[2][1] === 'Chưa bác bỏ H₀', best: 'min' },
    errs: [['Chỉ thấy x̄ < 250 là kết luận', { x: 249 }, 't = −1 chưa đủ.'], ['Đổi hướng sau khi xem dữ liệu', { two: 1 }, 'Hai kế hoạch có vùng bác bỏ khác nhau.']],
    rule: 'Hướng kiểm định chọn trước.'
  }),
  '7.3': spec({
    q: '20 người được đo trước và sau (giả lập), hiệu trung bình 2. Nếu ghép sai số đo của một số người (số đo sau bị hoán vòng giữa họ), sai số chuẩn của hiệu thay đổi thế nào?',
    controls: [c('k', 'Số người bị ghép sai', 0, 0, 20)],
    calc: ({ k }) => {
      const before = Array.from({ length: 20 }, (_, i) => 10 + i);
      const after = before.map((v, i) => v - 2 + (i % 2 ? 0.5 : -0.5));
      const moved = k < 2 ? after : after.map((v, i) => (i < k ? after[(i + 1) % k] : v));
      const d = before.map((v, i) => v - moved[i]); const m = mean(d); const se = Math.sqrt(sum(d.map((v) => (v - m) ** 2)) / 19 / 20);
      return { y: se, rows: [['Hiệu trung bình', m], ['SE của hiệu', se], ['t', m / se]], bars: d.slice(0, 10).map((v, i) => [`Người ${i + 1}`, v]) };
    },
    y: 'SE của hiệu', sweep: 'k', holds: 'Hai bộ số đo; chỉ cách ghép đổi.', predict: ['k', 10],
    goal: { k: 'k', ask: 'Số người ghép sai NHỎ NHẤT làm SE vượt 0,6?', ok: (r) => r.y > 0.6, best: 'min' },
    errs: [['Coi hai cột là độc lập', { k: 20 }, 'Trung bình giữ nguyên nhưng SE phình ra.'], ['Tưởng trung bình đúng là đủ', { k: 5 }, 'Cùng trung bình, kết luận khác.']],
    rule: 'Chỉ dùng cách ghép đúng để kết luận.'
  }),
  '7.4': spec({
    q: 'Giả thuyết H₀: tỷ lệ thành công bằng 0,5. Trong 100 quan sát độc lập có 60 thành công. Thống kê z so với giả thuyết này là bao nhiêu?',
    controls: [c('x', 'Số thành công', 60, 0, 100)],
    calc: ({ x }) => { const q = x / 100; const z = (q - 0.5) / 0.05; return { y: z, rows: [['Tỷ lệ mẫu', q], ['SE dưới H₀', 0.05], ['SE ước lượng', Math.sqrt((q * (1 - q)) / 100)], ['z', z], ['n·p₀ và n·(1−p₀)', '50 và 50']], bars: [['Thành công', x], ['Kỳ vọng theo H₀', 50]] }; },
    y: 'Thống kê z', sweep: 'x', holds: 'p₀ = 0,5 và n = 100.', predict: ['x', 70], line: 3,
    goal: { k: 'x', ask: 'Số thành công NHỎ NHẤT để z từ 3 trở lên?', ok: (r) => r.y >= 3 - 1e-9, best: 'min' },
    errs: [['Dùng SE từ tỷ lệ mẫu khi kiểm định', { x: 90 }, 'SE dưới H₀ vẫn là 0,05.'], ['Đúng kỳ vọng H₀', { x: 50 }, 'Đúng bằng số kỳ vọng theo H₀ nên z = 0: không có bằng chứng tỷ lệ khác 0,5.']],
    sim: () => 0.5, rule: 'Xấp xỉ chuẩn cần n·p₀ và n·(1−p₀) đủ lớn.'
  }),
  '7.5': spec({
    bridge: 'Giờ đo độ bất định của hiệu B − A bằng sai số chuẩn: đổi số chuyển đổi hoặc cỡ mẫu thì khoảng tin cậy 95% đổi thế nào?',
    q: 'Thử nghiệm A/B chia ngẫu nhiên, mỗi bản 1.000 người: bản A có 100 người chuyển đổi (10%), bản B có 130 người (13%). Hiệu B − A dao động bao nhiêu? Phân biệt sai số chuẩn gộp (kiểm định) và không gộp (khoảng tin cậy).',
    controls: [c('kA', 'Số chuyển đổi A (trên 1.000)', 100, 0, 500, 10), c('kB', 'Số chuyển đổi B (trên 1.000)', 130, 0, 500, 10), c('n', 'Cỡ mẫu mỗi bản', 1000, 100, 5000, 100)],
    calc: ({ kA, kB, n }) => {
      const pA = kA / 1000; const pB = kB / 1000;
      const diff = pB - pA;
      const rel = kA === 0 ? 'Không xác định (mức A = 0)' : ((pB - pA) / pA) * 100;
      const seCi = Math.sqrt((pA * (1 - pA) + pB * (1 - pB)) / n);
      const pPool = (pA + pB) / 2;
      const seH0 = Math.sqrt(pPool * (1 - pPool) * (2 / n));
      const z = seH0 > 0 ? diff / seH0 : 0;
      return {
        y: seCi,
        rows: [
          ['Chênh tuyệt đối B − A (điểm %)', diff * 100],
          ['Tăng tương đối so với A (%)', rel],
          ['SE không gộp (dùng cho KTC 95%)', seCi],
          ['KTC 95% cận dưới', diff - 1.96 * seCi],
          ['KTC 95% cận trên', diff + 1.96 * seCi],
          ['SE gộp theo H₀ (dùng cho kiểm định z)', seH0],
          ['Thống kê z (H₀: pA = pB)', z]
        ],
        iv: [['KTC 95% (B − A, SE không gộp)', diff - 1.96 * seCi, diff + 1.96 * seCi]]
      };
    },
    y: 'SE không gộp của hiệu', sweep: 'n', holds: 'Phân bổ ngẫu nhiên, giữ hai tỷ lệ chuyển đổi khi đổi cỡ mẫu.', predict: ['n', 4000],
    goal: { k: 'n', ask: 'Giữ A = 10% (100/1.000), B = 13% (130/1.000). Cỡ mẫu mỗi bản NHỎ NHẤT (bước 100) để KTC 95% nằm hẳn trên 0?', ok: (r) => r.rows[3][1] > 0, best: 'min' },
    errs: [
      ['Nhầm 3 điểm phần trăm với tăng 30% tương đối', { kA: 100, kB: 130, n: 1000 }, '13% − 10% = 3 điểm phần trăm, còn (13 − 10)/10 = +30% tương đối.'],
      ['A = 0 thì tăng tương đối không xác định', { kA: 0, kB: 130, n: 1000 }, 'Không chia cho 0; chỉ nêu chênh tuyệt đối 13 điểm phần trăm.'],
      ['Ý nghĩa thống kê chưa đủ để triển khai', { kA: 100, kB: 130, n: 200 }, 'Ở n = 200 khoảng phủ cả 0; ngay cả khi có ý nghĩa thống kê vẫn cần xét chi phí và giá trị triển khai.']
    ],
    rule: 'Dùng SE gộp cho kiểm định H₀: pA = pB và SE không gộp cho KTC. Phân biệt ý nghĩa thống kê với giá trị triển khai.',
    ext: spec({
      title: 'Ví dụ riêng: tỷ lệ nhấp 10% và 15%',
      reason: 'Tách riêng bài 10% và 15% (tỷ lệ nhấp) khỏi bộ chính 100/1.000 và 130/1.000 chuyển đổi.',
      same: 'Cùng cấu trúc phân biệt điểm phần trăm và tăng tương đối.',
      q: 'Bản A nhấp 10%, bản B nhấp 15%, mỗi bản n người (chia ngẫu nhiên).',
      controls: [c('n', 'Số người mỗi bản', 200, 50, 2000, 50)],
      calc: ({ n }) => { const se = Math.sqrt((0.09 + 0.1275) / n); return { y: se, rows: [['Chênh (điểm phần trăm)', 5], ['Tăng tương đối (%)', 50], ['SE của hiệu', se], ['Cận dưới 95%', 0.05 - 1.96 * se], ['Cận trên 95%', 0.05 + 1.96 * se]], iv: [['B − A', 0.05 - 1.96 * se, 0.05 + 1.96 * se]] }; },
      y: 'SE của hiệu', sweep: 'n', holds: 'Hai tỷ lệ 10% và 15%.', predict: ['n', 800],
      goal: { k: 'n', ask: 'Cỡ mỗi bản NHỎ NHẤT (bước 50) để khoảng 95% nằm hẳn trên 0?', ok: (r) => r.rows[3][1] > 0, best: 'min' },
      errs: [['Thấy tăng 50% là kết luận', { n: 50 }, 'Mẫu nhỏ: khoảng phủ cả 0.'], ['Nhầm 5 điểm phần trăm với 5%', { n: 2000 }, 'Chênh tuyệt đối 5 điểm, tương đối 50%.']],
      rule: 'Kết luận hiệu quả còn cần chia nhóm ngẫu nhiên và kế hoạch dừng.'
    })
  }),
  '8.1': spec({
    q: 'Năm điểm (1; 2), (2; 3), (3; 5), (4; 4), (5; 6) và thêm một điểm ngoại lệ có hoành độ 10, tung độ 10. Điểm ngoại lệ này ảnh hưởng hệ số tương quan r ra sao?',
    controls: [c('y', 'Tung độ điểm ngoại lệ', 10, 0, 20)],
    calc: ({ y }) => { const pts = [[1, 2], [2, 3], [3, 5], [4, 4], [5, 6], [10, y]]; const r = pearson(pts); return { y: r, rows: [['r cả sáu điểm', r], ['r bỏ ngoại lệ', pearson(pts.slice(0, 5))]], pts }; },
    y: 'Hệ số tương quan r', sweep: 'y', holds: 'Năm điểm đầu.', predict: ['y', 0],
    goal: { k: 'y', ask: 'Tung độ LỚN NHẤT của ngoại lệ để r đổi sang âm?', ok: (r) => r.y < 0, best: 'max' },
    errs: [['Tưởng r mạnh là nhân quả', { y: 20 }, 'Một biến nền (ví dụ nhiệt độ) có thể tạo ra cả hai.'], ['Bỏ qua ngoại lệ', { y: 0 }, 'Một điểm đổi cả dấu của r.']],
    rule: 'Tương quan không tự cho kết luận nhân quả.'
  }),
  '8.2': spec({
    q: 'Ba điểm (1; 3), (2; 5), (3; 7). Đường dự báo ŷ = 2x + 1 có hệ số góc 2 và hệ số chặn 1. Tổng bình phương phần dư SSE là bao nhiêu, và đổi thế nào khi đường bị dời?',
    controls: [c('b1', 'Hệ số góc b₁', 2, 0, 4, 0.5), c('b0', 'Hệ số chặn b₀', 1, -2, 4, 0.5)],
    calc: ({ b1, b0 }) => { const pts = [[1, 3], [2, 5], [3, 7]]; const res = pts.map(([x, y]) => y - (b1 * x + b0)); return { y: sum(res.map((e) => e * e)), rows: [['Phần dư', res.join('; ')], ['SSE', sum(res.map((e) => e * e))]], pts, line: [b1, b0] }; },
    y: 'SSE', sweep: 'b1', holds: 'Ba điểm dữ liệu.', predict: ['b0', 2],
    goal: { k: 'b1', ask: 'Giữ hệ số chặn bằng 1. Hệ số góc LỚN NHẤT để tổng bình phương phần dư (SSE) không vượt 14?', ok: (r) => r.y <= 14 + 1e-9, best: 'max' },
    errs: [['Chọn đường có tổng phần dư 0', { b1: 0, b0: 4 }, 'Tổng 3 nhưng SSE lớn; phải xét bình phương.'], ['Dịch đường không sao', { b0: 2 }, 'Dịch lên 1 cho SSE = 3.']],
    rule: 'OLS chọn đường có SSE nhỏ nhất.'
  }),
  '8.3': spec({
    q: 'Tám phần dư xếp theo giá trị dự đoán, chia thành các cặp đối nhau nên trung bình bằng 0. Nếu độ nhiễu tăng dần theo giá trị dự đoán, trung bình phần dư có phát hiện được không?',
    controls: [c('f', 'Mức tăng nhiễu', 0, 0, 3, 0.5)],
    calc: ({ f }) => { const res = Array.from({ length: 8 }, (_, i) => (i % 2 ? -1 : 1) * (1 + f * Math.floor(i / 2))); return { y: mean(res), rows: [['Trung bình phần dư', mean(res)], ['Độ rộng cuối / đầu', Math.abs(res[7] / res[0])]], pts: res.map((e, i) => [i + 1, e]), zero: true }; },
    y: 'Trung bình phần dư', sweep: 'f', holds: 'Cặp phần dư đối nhau.', predict: ['f', 3],
    goal: { k: 'f', ask: 'Mức tăng nhiễu NHỎ NHẤT để độ rộng phần dư ở cuối gấp ít nhất 4 lần ở đầu?', ok: (r) => r.rows[1][1] >= 4, best: 'min' },
    errs: [['Trung bình 0 là mô hình ổn', { f: 3 }, 'Hình phễu vẫn lộ phương sai không đều.'], ['Kết luận tuyệt đối từ đồ thị', { f: 0.5 }, 'Đồ thị gợi nghi vấn, cần kiểm thêm.']],
    rule: 'Nhìn hình dạng, không chỉ trung bình.'
  }),
  '8.4': spec({
    q: 'Ngày đầu có 100 người dùng, mỗi kỳ số người nhân lên 2 lần: 100, 200, 400, 800. Trên thang logarit, bước giữa hai kỳ liền nhau trông thế nào?',
    controls: [c('g', 'Hệ số tăng mỗi kỳ', 2, 0.5, 3, 0.1), c('v', 'Số ban đầu v0', 100, 0, 200, 50), pick('log', 'Vẽ thang log', YES)],
    calc: ({ g, v, log }) => { if (v <= 0) return { err: 'v0 = 0: ln 0 không xác định, không vẽ được trên thang log.' }; const list = [0, 1, 2, 3].map((i) => v * g ** i); return { y: Math.log(g), rows: [['Bốn giá trị', list.map((x) => Math.round(x * 100) / 100).join('; ')], ['Bước trên thang log', Math.log(g)]], bars: list.map((x, i) => [`Kỳ ${i}`, log ? Math.log(x) : x]) }; },
    y: 'Bước ln mỗi kỳ', sweep: 'g', holds: 'Cùng một hệ số ở mọi kỳ.', predict: ['g', 3],
    goal: { k: 'g', ask: 'Chọn hệ số tăng mỗi kỳ để sau hai kỳ số người dùng gấp 2,25 lần số ban đầu.', ok: (r) => Math.abs(r.y - Math.log(1.5)) < 1e-9 },
    errs: [['Tưởng tăng đều là cộng đều', { log: 1 }, 'Nhân đều thành cộng đều sau khi lấy log.'], ['Lấy log số 0', { v: 0 }, 'ln 0 không xác định.']],
    rule: 'Chỉ lấy log được số dương.'
  }),
  '8.5': spec({
    bridge: 'Giờ giữ độ dốc 0,6 và df = 3 (t tới hạn 3,182), chỉ đổi sai số chuẩn (đang là 0,283): khoảng tin cậy 95% đổi thế nào?',
    q: 'Hệ số dốc ước lượng là 0,6 với sai số chuẩn 0,283, bậc tự do 3 (giá trị t tới hạn 3,182). Khoảng tin cậy 95% cho hệ số dốc có chứa 0 không?',
    controls: [c('e', 'Sai số chuẩn', 0.283, 0.05, 0.5, 0.001)],
    calc: ({ e }) => { const lo = 0.6 - 3.182 * e; const hi = 0.6 + 3.182 * e; return { y: lo, rows: [['t = b/SE', 0.6 / e], ['Cận dưới 95%', lo], ['Cận trên 95%', hi], ['Chứa 0?', lo <= 0 ? 'Có' : 'Không']], iv: [['Khoảng cho hệ số', lo, hi]] }; },
    y: 'Cận dưới của khoảng', sweep: 'e', holds: 'Ước lượng 0,6 và bậc tự do.', predict: ['e', 0.1],
    goal: { k: 'e', ask: 'Sai số chuẩn NHỎ NHẤT (bước 0,001) để khoảng tin cậy chứa 0?', ok: (r) => r.rows[3][1] === 'Có', best: 'min' },
    errs: [['Khoảng chứa 0 nghĩa là hệ số bằng 0', { e: 0.4 }, 'Chỉ là chưa đủ bằng chứng.'], ['Bỏ qua SE khi đọc hệ số', { e: 0.05 }, 'Cùng 0,6, độ chắc chắn khác hẳn.']],
    rule: 'Khớp với kiểm định hai phía 5% cùng mô hình.'
  }),
  '8.6': spec({
    bridge: 'Giờ dùng đúng 5 điểm (1; 2), (2; 4), (3; 5), (4; 4), (5; 5) của đường ŷ = 2,2 + 0,6x, rồi dời điểm x₀: hai khoảng 95% rộng hẹp ra sao?',
    q: 'Đường hồi quy ŷ = 2,2 + 0,6x khớp từ 5 điểm (1; 2), (2; 4), (3; 5), (4; 4), (5; 5), mức tin cậy 95%. Tại x = 3, so khoảng cho trung bình với khoảng dự đoán một quan sát mới.',
    controls: [c('x', 'Điểm x₀', 3, 1, 8, 0.5)],
    presets: [['x₀ = 1 (ŷ = 2,8)', { x: 1 }], ['x₀ = 3 (tâm, ŷ = 4)', { x: 3 }], ['x₀ = 5 (ŷ = 5,2)', { x: 5 }], ['x₀ = 7 (ngoại suy)', { x: 7 }]],
    calc: ({ x }) => {
      const yhat = 2.2 + 0.6 * x;
      const v = 1 / 5 + (x - 3) ** 2 / 10;
      const m = 3.18245 * Math.sqrt(0.8 * v);
      const p = 3.18245 * Math.sqrt(0.8 * (1 + v));
      return {
        y: p,
        rows: [
          ['ŷ = 2,2 + 0,6x₀', yhat],
          ['Nửa rộng KTC trung bình (95%)', m],
          ['Nửa rộng khoảng dự đoán cá nhân (95%)', p],
          ['Ngoại suy ngoài [1; 5]?', x < 1 || x > 5 ? 'Có, cảnh báo ngoài miền dữ liệu' : 'Không']
        ],
        iv: [['Trung bình 95%', yhat - m, yhat + m], ['Dự đoán cá nhân 95%', yhat - p, yhat + p]]
      };
    },
    y: 'Nửa rộng khoảng dự đoán cá nhân', sweep: 'x', holds: 'Mẫu gốc n = 5, x̄ = 3, Sxx = 10, s² = 0,8, df = 3, mức 95%.', predict: ['x', 5],
    goal: { k: 'x', ask: 'x₀ LỚN NHẤT để nửa rộng khoảng cho trung bình không vượt 2?', ok: (r) => r.rows[1][1] <= 2, best: 'max' },
    errs: [['Coi hai khoảng như nhau', { x: 3 }, 'Khoảng cá nhân cộng thêm biến thiên s² của chính quan sát mới nên luôn rộng hơn khi s² > 0.'], ['Ngoại suy vô tư', { x: 8 }, 'Ngoài miền [1; 5], công thức vẫn cho số nhưng không còn bảo đảm tuyến tính.']],
    rule: 'Hai dải tính từ cùng một mẫu gốc và chỉ đáng tin trong miền dữ liệu [1; 5].'
  })
};
