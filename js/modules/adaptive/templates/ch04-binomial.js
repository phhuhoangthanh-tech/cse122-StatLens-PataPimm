/** Bài 4.1 · Phân phối Nhị thức B(n, p). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { combinations } from '../../lens-math.js';
import { binomialPMF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'missing-comb': { dim: 'K', label: 'Quên hệ số tổ hợp C(n, k) đếm số vị trí xuất hiện k thành công' },
  'eq-vs-atleast': { dim: 'C', label: 'Nhầm P(X ≥ 1) (“ít nhất 1”) với P(X = 1) (“đúng 1”)' },
  'non-independent': { dim: 'C', label: 'Áp dụng Nhị thức khi các phép thử phụ thuộc hoặc rút không hoàn lại từ lô nhỏ' },
  'binom-var-formula': { dim: 'K', label: 'Quên nhân (1 − p) trong Var(X) = np(1 − p)' }
};
const DATA = 'Dữ liệu giả lập. ';
const n4 = (v) => num(v, 4);

const templates = [
  {
    id: '4.1-S1-a', level: 'S1', context: 'đúng k câu trả lời đúng khi chọn ngẫu nhiên', structure: 'exact-k', skills: ['missing-comb', 'eq-vs-atleast', 'binom-var-formula'],
    sample: { n: 4, p: 20, k: 2 },
    draw: drawFrom({ n: [4, 5], p: [20, 30, 40], k: [1, 2] }),
    valid: ({ n, p, k }) => { const pr = p / 100; const ans = binomialPMF(k, n, pr); const noC = (pr ** k) * ((1 - pr) ** (n - k)); return k >= 1 && k < n && apart([ans, noC, 1 - (1 - pr) ** n, n * pr], 0.015); },
    build: ({ n, p, k }) => {
      const pr = p / 100; const c = combinations(n, k); const ans = binomialPMF(k, n, pr); const noC = (pr ** k) * ((1 - pr) ** (n - k));
      return {
        prompt: `${DATA}Thử độc lập n = ${n} lần, mỗi lần thành công với xác suất p = ${num(pr, 2)}. X ~ B(${n}; ${num(pr, 2)}).`,
        fig: B(Array.from({ length: n + 1 }, (_, x) => [`k=${x}`, binomialPMF(x, n, pr), x === k])),
        steps: [
          numQ('comb', 'K', `Có bao nhiêu cách chọn vị trí cho đúng ${k} lần thành công trong ${n} lần thử?`, c, `${k}`, 'Dùng tổ hợp C(n, k).',
            [`n = ${n}, k = ${k}.`, `Cột k=${k}.`, 'Số cách chọn k vị trí trong n vị trí là C(n, k).', `C(${n}, ${k}) = ${c}`, 'Lớn hơn 1 khi 0 < k < n.'],
            { unit: 'cách', wrongs: [['missing-comb', 1, 'Cho rằng chỉ có 1 thứ tự', 'k lần thành công có thể rơi vào nhiều vị trí khác nhau.']] }),
          numQ('prob', 'K', `Tính xác suất P(X = ${k})?`, ans, `0 ${k}`, 'Nhân C(n, k) với pᵏ(1 − p)ⁿ⁻ᵏ.',
            [`C(${n},${k}) = ${c}, p = ${num(pr, 2)}.`, `Cột k=${k} so với cột k=0.`, 'P(X = k) = C(n, k)·pᵏ·(1 − p)ⁿ⁻ᵏ.', `${c} × ${num(pr, 2)}^${k} × ${num(1 - pr, 2)}^${n - k} = ${n4(ans)}`, 'Thuộc [0; 1].', 'Thiếu hệ số tổ hợp C(n, k) chỉ tính đúng một thứ tự duy nhất thay vì mọi vị trí có thể.'],
            { pct: true, tol: 0.002, wrongs: [['missing-comb', noC, 'Quên nhân C(n, k)', 'Đó chỉ là xác suất của MỘT thứ tự cụ thể.'], ['eq-vs-atleast', 1 - (1 - pr) ** n, 'Tính P(X ≥ 1)', `Đề hỏi đúng bằng ${k}, không phải ít nhất 1.`]] })
        ]
      };
    }
  },
  {
    id: '4.1-S1-b', level: 'S1', context: 'ít nhất 1 cảm biến báo lỗi trong ca trực', structure: 'at-least-one', skills: ['eq-vs-atleast', 'missing-comb', 'binom-var-formula'],
    sample: { n: 5, p: 10 },
    draw: drawFrom({ n: [3, 4, 5], p: [10, 20, 30] }),
    valid: ({ n, p }) => { const pr = p / 100; const p0 = (1 - pr) ** n; const ge1 = 1 - p0; const eq1 = binomialPMF(1, n, pr); return apart([ge1, eq1, p0, n * pr], 0.02); },
    build: ({ n, p }) => {
      const pr = p / 100; const p0 = (1 - pr) ** n; const ge1 = 1 - p0; const eq1 = binomialPMF(1, n, pr);
      return {
        prompt: `${DATA}Kiểm tra độc lập n = ${n} cảm biến, xác suất mỗi cái lỗi là p = ${num(pr, 2)}.`,
        fig: B(Array.from({ length: n + 1 }, (_, x) => [`k=${x}`, binomialPMF(x, n, pr), x >= 1])),
        steps: [
          numQ('p0', 'K', 'Xác suất không có cảm biến nào lỗi P(X = 0) là bao nhiêu?', p0, '0', 'Cả n cảm biến đều không lỗi: (1 − p)ⁿ.',
            [`n = ${n}, 1 − p = ${num(1 - pr, 2)}.`, 'Cột k=0.', 'P(X = 0) = (1 − p)ⁿ.', `${num(1 - pr, 2)}^${n} = ${n4(p0)}`, 'Nhỏ hơn 1.'],
            { pct: true, tol: 0.002, wrongs: [['missing-comb', pr ** n, 'Tính pⁿ', 'pⁿ là cả n cái đều lỗi.']] }),
          numQ('ge1', 'K', 'Xác suất có ÍT NHẤT 1 cảm biến lỗi P(X ≥ 1) là bao nhiêu?', ge1, '1 2', 'Dùng biến cố đối: 1 − P(X = 0).',
            [`P(X = 0) = ${n4(p0)}.`, 'Mọi cột từ k=1 trở đi.', 'P(X ≥ 1) = 1 − P(X = 0).', `1 − ${n4(p0)} = ${n4(ge1)}`, `Lớn hơn P(X = 1) = ${n4(eq1)}.`, 'Dùng biến cố đối 1 − P(X = 0) luôn nhanh và ít sai hơn cộng từng cột.'],
            { pct: true, tol: 0.002, wrongs: [['eq-vs-atleast', eq1, 'Tính P(X = 1)', '“Ít nhất 1” gồm cả 1, 2, …, n.'], ['binom-var-formula', n * pr, 'Tính n·p', 'n·p là kỳ vọng E(X), không phải xác suất.']] })
        ]
      };
    }
  },
  {
    id: '4.1-S1-c', level: 'S1', context: 'kỳ vọng và phương sai số đơn giao trễ', structure: 'mean-var-binom', skills: ['binom-var-formula', 'missing-comb', 'eq-vs-atleast'],
    sample: { n: 20, p: 20 },
    draw: drawFrom({ n: [10, 20, 25, 50], p: [10, 20, 30, 40] }),
    valid: ({ n, p }) => { const pr = p / 100; const e = n * pr; const v = e * (1 - pr); return apart([e, v, Math.sqrt(v)], 0.3); },
    build: ({ n, p }) => {
      const pr = p / 100; const e = n * pr; const v = e * (1 - pr);
      return {
        prompt: `${DATA}Trong n = ${n} đơn hàng độc lập, mỗi đơn có xác suất giao trễ p = ${num(pr, 2)}. Gọi X là số đơn trễ.`,
        fig: F([['Mô hình', `X ~ B(${n}; ${num(pr, 2)})`], ['E(X) = np', `=${num(e, 2)}`], ['Var(X) = np(1−p)', `=${num(v, 2)}`]]),
        steps: [
          numQ('mean', 'K', 'Số đơn trễ kỳ vọng E(X) là bao nhiêu?', e, '0 1', 'Dùng E(X) = n·p.',
            [`n = ${n}, p = ${num(pr, 2)}.`, 'Ô E(X).', 'E(X) = np.', `${n} × ${num(pr, 2)} = ${num(e, 2)}`, 'Nằm giữa 0 và n.'],
            { wrongs: [['binom-var-formula', v, 'Tính np(1−p)', 'Đó là phương sai, không phải kỳ vọng.']] }),
          numQ('var', 'K', 'Phương sai Var(X) là bao nhiêu?', v, '1 2', 'Nhân thêm (1 − p): Var(X) = np(1 − p).',
            [`np = ${num(e, 2)}, 1 − p = ${num(1 - pr, 2)}.`, 'Ô Var(X).', 'Var(X) = np(1 − p).', `${num(e, 2)} × ${num(1 - pr, 2)} = ${num(v, 2)}`, 'Luôn nhỏ hơn E(X) khi p > 0.', 'Với Nhị thức, phương sai luôn nhỏ hơn kỳ vọng nhờ thừa số (1 − p).'],
            { tol: 0.02, wrongs: [['binom-var-formula', e, 'Quên nhân (1 − p)', 'Var(X) = np(1 − p) nhỏ hơn np.'], ['missing-comb', Math.sqrt(v), 'Lấy căn bậc hai', 'Đề hỏi phương sai, chưa lấy căn.']] })
        ]
      };
    }
  },
  {
    id: '4.1-S2-a', level: 'S2', context: 'rút có hoàn lại từ lô 5 sản phẩm có 2 lỗi', structure: 'with-replacement-binom', skills: ['missing-comb', 'non-independent', 'eq-vs-atleast'],
    sample: { k: 1 },
    draw: drawFrom({ k: [1, 2] }),
    valid: () => true,
    build: ({ k }) => {
      const pr = 0.4; const ans = binomialPMF(k, 2, pr); const noC = (pr ** k) * ((1 - pr) ** (2 - k));
      return {
        prompt: `${DATA}Lô có 5 linh kiện gồm 2 lỗi (p = 2/5 = 0,4). Rút 2 lần CÓ HOÀN LẠI (trả lại lô rồi xáo đều sau mỗi lần).`,
        fig: B([['k = 0', 0.36, k === 0], ['k = 1', 0.48, k === 1], ['k = 2', 0.16, k === 2]]),
        steps: [
          numQ('prob', 'K', `Xác suất gặp đúng ${k} linh kiện lỗi P(X = ${k}) là bao nhiêu?`, ans, `${k}`, 'Vì có hoàn lại nên p = 0,4 giữ nguyên ở cả hai lần: dùng B(2; 0,4).',
            [`n = 2, p = 0,4, k = ${k}.`, `Cột k = ${k}.`, 'P(X = k) = C(2, k)·0,4ᵏ·0,6²⁻ᵏ.', `Kết quả = ${n4(ans)}`, 'Tổng ba cột 0,36 + 0,48 + 0,16 = 1.'],
            { pct: true, tol: 0.002, wrongs: k === 1 ? [['missing-comb', noC, 'Tính 0,4 × 0,6 = 0,24', 'Quên nhân C(2, 1) = 2 (lỗi ở lần 1 hoặc lần 2).'], ['non-independent', 0.6, 'Tính theo không hoàn lại 6/10', 'Đề ghi rõ CÓ HOÀN LẠI nên dùng Nhị thức.']] : [['non-independent', 0.1, 'Tính không hoàn lại (2/5)×(1/4) = 0,10', 'Đề ghi rõ CÓ HOÀN LẠI nên lần hai p vẫn là 2/5.'], ['eq-vs-atleast', 0.64, 'Tính P(X ≥ 1)', 'Đề hỏi đúng cả 2 lần đều lỗi.']] }),
          pickQ('cond', 'C', 'Điều kiện nào giúp bài toán này dùng được phân phối Nhị thức?', [
            ['Có hoàn lại nên hai lần rút độc lập và giữ nguyên p = 0,4', null, 'Đúng: p không đổi và độc lập giữa các lần rút.'],
            ['Chỉ cần có số lần rút n = 2 là luôn dùng Nhị thức', 'non-independent', 'Nếu rút không hoàn lại từ lô 5 cái thì p thay đổi, phải dùng Siêu bội.'],
            ['Vì C(2, k) luôn bằng 1', 'missing-comb', 'C(2, 1) = 2 ≠ 1.']
          ], '0 1 2', 'Kiểm tra hai điều kiện: độc lập và p không đổi.',
          ['Rút có hoàn lại giữ nguyên tỷ lệ 2/5.', 'Cả ba cột.', 'Nhị thức đòi hỏi n cố định, độc lập, p không đổi.', 'Bỏ hoàn lại → P(X=2) tụt từ 0,16 xuống 0,10.', 'Luôn đọc kỹ “có hoàn lại” hay “không hoàn lại”.', 'Tổng xác suất phải bằng 1.', 'Hoàn lại giữ p bất biến, phân tách rõ Nhị thức với Siêu bội.'])
        ]
      };
    }
  },
  {
    id: '4.1-S2-b', level: 'S2', context: 'kiểm tra chất lượng có nhiều nhất 1 lỗi', structure: 'at-most-one', skills: ['eq-vs-atleast', 'missing-comb', 'binom-var-formula'],
    sample: { n: 4, p: 10 },
    draw: drawFrom({ n: [3, 4, 5], p: [10, 15, 25, 30] }),
    valid: ({ n, p }) => { const pr = p / 100; const p0 = binomialPMF(0, n, pr); const p1 = binomialPMF(1, n, pr); return apart([p0 + p1, p1, p0, 1 - p0], 0.02); },
    build: ({ n, p }) => {
      const pr = p / 100; const p0 = binomialPMF(0, n, pr); const p1 = binomialPMF(1, n, pr); const le1 = p0 + p1;
      return {
        prompt: `${DATA}Lô đạt chuẩn nếu trong n = ${n} mẫu thử độc lập (mỗi mẫu lỗi với p = ${num(pr, 2)}) có NHIỀU NHẤT 1 mẫu lỗi (X ≤ 1).`,
        fig: B(Array.from({ length: n + 1 }, (_, x) => [`k=${x}`, binomialPMF(x, n, pr), x <= 1])),
        steps: [
          numQ('p1', 'K', 'Tính P(X = 1)?', p1, '1', 'Nhớ hệ số C(n, 1) = n.',
            [`n = ${n}, p = ${num(pr, 2)}.`, 'Cột k=1.', 'P(X = 1) = n·p·(1−p)ⁿ⁻¹.', `${n} × ${num(pr, 2)} × ${num(1 - pr, 2)}^${n - 1} = ${n4(p1)}`, 'Nhỏ hơn 1.'],
            { pct: true, tol: 0.002, wrongs: [['missing-comb', pr * ((1 - pr) ** (n - 1)), 'Quên nhân C(n, 1) = n', 'Mẫu lỗi có thể nằm ở bất kỳ vị trí nào trong n mẫu.']] }),
          numQ('le1', 'K', 'Xác suất lô đạt chuẩn P(X ≤ 1) là bao nhiêu?', le1, '0 1', 'Nhiều nhất 1 gồm cả k = 0 và k = 1.',
            [`P(X=0) = ${n4(p0)}, P(X=1) = ${n4(p1)}.`, 'Hai cột k=0 và k=1.', 'P(X ≤ 1) = P(X = 0) + P(X = 1).', `${n4(p0)} + ${n4(p1)} = ${n4(le1)}`, 'Lớn hơn từng cột riêng lẻ.', 'Luôn đọc kỹ mốc “nhiều nhất”, “ít nhất” hay “đúng bằng” để cộng đúng các cột.'],
            { pct: true, tol: 0.002, wrongs: [['eq-vs-atleast', p1, 'Chỉ lấy P(X = 1)', '“Nhiều nhất 1” bao gồm cả 0 lỗi.'], ['eq-vs-atleast', 1 - p0, 'Tính P(X ≥ 1)', 'Đề hỏi X ≤ 1, không phải X ≥ 1.']] })
        ]
      };
    }
  },
  {
    id: '4.1-S2-c', level: 'S2', context: 'cụm máy chủ dùng chung nguồn điện', structure: 'broken-independence', skills: ['non-independent', 'eq-vs-atleast', 'missing-comb'],
    sample: { n: 3, p: 20 },
    draw: drawFrom({ n: [2, 3, 4], p: [10, 20, 30] }),
    valid: () => true,
    build: ({ n, p }) => {
      const pr = p / 100; const pAll = pr ** n;
      return {
        prompt: `${DATA}Một phòng có n = ${n} máy chủ, mỗi máy có xác suất mất kết nối ${p}% trong giờ cao điểm. Cả ${n} máy cắm chung một bộ lưu điện duy nhất.`,
        fig: F([['Nếu độc lập', `P(cả ${n} sập) = ${num(pr, 2)}^${n} =${n4(pAll)}`], ['Thực tế', 'Chung 1 nguồn điện ⇒ có thể sập cùng lúc']]),
        steps: [
          numQ('pind', 'K', `Nếu GIẢ SỬ độc lập thì xác suất cả ${n} máy cùng sập là pⁿ bằng bao nhiêu?`, pAll, '0', 'Tính pⁿ.',
            [`p = ${num(pr, 2)}, n = ${n}.`, 'Ô đầu.', 'Nếu độc lập thì P(cả n sập) = pⁿ.', `${num(pr, 2)}^${n} = ${n4(pAll)}`, 'Rất nhỏ nếu giả định độc lập.'],
            { pct: true, tol: 0.001, wrongs: [['non-independent', n * pr, 'Tính n·p', 'Tích n sự kiện độc lập là pⁿ; hơn nữa ở đây các máy không độc lập.'], ['missing-comb', n * pr * (1 - pr), 'Tính n·p(1−p)', 'Đề hỏi cả n máy cùng sập.']] }),
          pickQ('valid', 'C', 'Có thể tin con số pⁿ này cho phòng máy chung một bộ lưu điện không?', [
            ['Không: chung một nguồn điện phá vỡ giả thiết độc lập nên rủi ro thực tế cao hơn nhiều', null, 'Đúng: một sự cố nguồn kéo tất cả cùng sập.'],
            ['Có: vì biết sẵn n và p', 'non-independent', 'Biết n và p chưa đủ; phải kiểm tra tính độc lập.'],
            ['Có: chỉ cần nhân thêm C(n, n) = 1', 'missing-comb', 'Vấn đề nằm ở sự phụ thuộc, không phải hệ số tổ hợp.']
          ], '0 1', 'So hai ô: giả định độc lập vs thực tế.',
          ['Chung nguồn điện ⇒ không độc lập.', 'Cả hai ô.', 'Nhị thức đòi hỏi các phép thử độc lập.', 'Xác suất cùng sập thực tế lớn hơn rất nhiều so với pⁿ.', 'Đây là lỗi kinh điển trong đánh giá độ tin cậy hệ thống.', 'Kiểm tra nguồn lỗi chung trước khi dùng B(n, p).', 'Bỏ qua điểm lỗi chung (single point of failure) làm đánh giá rủi ro sai nghiêm trọng.'])
        ]
      };
    }
  },
  {
    id: '4.1-S3-a', level: 'S3', transfer: true, context: 'chọn số bản sao lưu để đạt độ tin cậy 99%', structure: 'redundancy-design', skills: ['eq-vs-atleast', 'non-independent', 'missing-comb'],
    sample: { p: 10 },
    draw: drawFrom({ p: [10, 20] }),
    valid: () => true,
    build: ({ p }) => {
      const pr = p / 100; const nNeed = Math.ceil(Math.log(0.01) / Math.log(pr));
      const pFail = pr ** nNeed;
      return {
        prompt: `${DATA}Mỗi ổ đĩa độc lập có xác suất hỏng trong năm là p = ${num(pr, 2)}. Ta muốn xác suất có ÍT NHẤT 1 ổ sống (tức không hỏng hết cả n ổ) đạt ≥ 99% (tức P(hỏng hết) ≤ 0,01).`,
        fig: T(['Số ổ n', 'P(hỏng hết) = pⁿ', 'Đạt ≤ 0,01?'], [1, 2, 3, 4].map((n) => [n, n4(pr ** n), pr ** n <= 0.01 ? 'Đạt' : 'Chưa'])),
        steps: [
          numQ('n', 'K', 'Cần tối thiểu bao nhiêu ổ đĩa độc lập?', nNeed, `r${nNeed - 1}`, 'Tìm số nguyên nhỏ nhất n sao cho pⁿ ≤ 0,01.',
            [`p = ${num(pr, 2)}, cần pⁿ ≤ 0,01.`, `Hàng n = ${nNeed}.`, 'P(cả n ổ hỏng) = pⁿ ≤ 0,01.', `${num(pr, 2)}^${nNeed} = ${n4(pFail)} ≤ 0,01`, `Với n − 1 vẫn > 0,01.`],
            { unit: 'ổ', wrongs: [['eq-vs-atleast', nNeed - 1, 'Chọn ít hơn 1 ổ', 'Khi đó xác suất mất dữ liệu vẫn vượt 1%.'], ['missing-comb', nNeed + 2, 'Ước lượng dư quá nhiều ổ', 'Giải đúng bất đẳng thức pⁿ ≤ 0,01.']] }),
          pickQ('caveat', 'T', 'Để mức tin cậy 99% này có hiệu lực ngoài đời thực, điều kiện thiết kế nào là bắt buộc?', [
            ['Các ổ đĩa phải thật sự độc lập (khác nguồn, khác vị trí vật lý)', null, 'Đúng: nếu cháy cùng một phòng máy thì công thức pⁿ sụp đổ.'],
            ['Cả n ổ phải mua cùng một lô sản xuất giống hệt nhau', 'non-independent', 'Cùng lô có thể cùng mang lỗi thiết kế, tăng phụ thuộc.'],
            ['Chỉ cần tính đúng pⁿ là đủ, không cần quan tâm vị trí đặt', 'binom-var-formula', 'Công thức chỉ đúng khi giả thiết độc lập thỏa mãn.']
          ], 'c1 c2', 'Công thức pⁿ dựa trên giả thiết nào?',
          ['pⁿ đòi hỏi độc lập.', 'Cột P(hỏng hết).', 'Sao lưu cùng chỗ phá vỡ tính độc lập.', 'Đặt bản sao ở vùng địa lý khác mới đảm bảo độc lập.', 'Kiểm tra giả thiết quan trọng hơn bấm máy.', 'Ghi rõ giả thiết khi báo cáo độ tin cậy.', 'Thiết kế dự phòng chỉ đạt mục tiêu 99% khi các bản sao thật sự độc lập.'])
        ]
      };
    }
  },
  {
    id: '4.1-S3-b', level: 'S3', transfer: true, context: 'tỷ lệ thành công khi số lần thử không cố định', structure: 'fixed-n-check', skills: ['non-independent', 'missing-comb', 'eq-vs-atleast'],
    sample: { p: 20 },
    draw: drawFrom({ p: [20, 25, 30] }),
    valid: () => true,
    build: ({ p }) => ({
      prompt: `${DATA}Một bạn gọi điện khảo sát cho đến khi gặp người đầu tiên đồng ý trả lời (mỗi cuộc gọi độc lập, xác suất đồng ý p = ${p}%). Gọi Y là số cuộc gọi cần thực hiện.`,
      fig: F([['Số phép thử', 'Không cố định trước — dừng khi thành công lần đầu'], ['Mô hình đúng', 'Phân phối Hình học (không phải Nhị thức)']]),
      steps: [
        pickQ('model', 'C', 'Y có tuân theo phân phối Nhị thức B(n, p) không?', [
          ['Không: số phép thử không cố định trước, đây là bài toán đếm số lần đến thành công đầu tiên', null, 'Đúng: Nhị thức đòi hỏi cố định trước n phép thử.'],
          ['Có: vì các cuộc gọi độc lập và có cùng p', 'non-independent', 'Thiếu điều kiện “số phép thử n cố định trước”.'],
          ['Có: với n = 1', 'eq-vs-atleast', 'Y có thể bằng 1, 2, 3, … không bị chặn ở 1.']
        ], '0 1', 'Kiểm tra đủ 3 điều kiện của Nhị thức: n cố định, độc lập, p không đổi.',
        ['Y dừng khi thành công đầu tiên ⇒ n ngẫu nhiên.', 'Cả hai ô.', 'Nhị thức đếm số thành công trong n cố định.', 'Đếm số lần chờ thành công đầu là Hình học.', 'Nhầm hai mô hình dẫn tới sai công thức.', 'Luôn hỏi: đề cố định n hay cố định số thành công?']),
        numQ('p2', 'K', 'Xác suất phải gọi đúng 2 cuộc (cuộc 1 từ chối, cuộc 2 đồng ý) là bao nhiêu?', (1 - p / 100) * (p / 100), '0', 'Thứ tự bị cố định: Trượt rồi Thành công — không nhân C(2,1).',
          [`Trượt (${100 - p}%) rồi đồng ý (${p}%).`, 'Ô đầu.', 'Chỉ có 1 thứ tự duy nhất (T, S).', `${num(1 - p / 100, 2)} × ${num(p / 100, 2)} = ${n4((1 - p / 100) * (p / 100))}`, 'Nhỏ hơn B(2, p) tại k = 1 một nửa.', 'Phân biệt rõ cố định n (Nhị thức) với dừng khi thành công đầu (Hình học).'],
          { pct: true, tol: 0.002, wrongs: [['missing-comb', 2 * (1 - p / 100) * (p / 100), 'Nhân thêm C(2, 1) = 2', 'Nếu cuộc 1 đã đồng ý thì dừng ngay, không gọi cuộc 2.']] })
      ]
    })
  },
  {
    id: '4.1-S3-c', level: 'S3', transfer: true, context: 'tìm mức độ biến động tối đa của tỷ lệ thành công', structure: 'max-var-at-half', skills: ['binom-var-formula', 'missing-comb', 'eq-vs-atleast'],
    sample: { n: 100 },
    draw: drawFrom({ n: [40, 100, 200] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Khảo sát n = ${n} người độc lập về việc ủng hộ một tính năng (tỷ lệ thật p chưa biết). Số người ủng hộ X ~ B(${n}, p).`,
      fig: B([['p = 0,1', n * 0.09], ['p = 0,3', n * 0.21], ['p = 0,5', n * 0.25, true], ['p = 0,8', n * 0.16]]),
      steps: [
        numQ('maxv', 'K', `Phương sai Var(X) lớn nhất có thể bằng bao nhiêu (đạt tại p = 0,5)?`, n * 0.25, '2', 'Thay p = 0,5 vào np(1 − p).',
          [`n = ${n}, p = 0,5 ⇒ p(1−p) = 0,25.`, 'Cột p = 0,5.', 'max Var(X) = 0,25·n.', `${n} × 0,25 = ${n * 0.25}`, 'Dùng khi lập kế hoạch cỡ mẫu an toàn nhất.'],
          { wrongs: [['binom-var-formula', n * 0.5, 'Tính np = 0,5n', 'Quên nhân (1 − p) = 0,5.'], ['missing-comb', Math.sqrt(n * 0.25), 'Lấy căn bậc hai', 'Đề đang hỏi phương sai.']] }),
        pickQ('why', 'C', 'Tại sao Var(X) lớn nhất ở p = 0,5 và nhỏ dần khi p gần 0 hoặc gần 1?', [
          ['Vì ở p = 0,5 mỗi lần thử khó đoán nhất; gần 0 hay 1 kết quả gần như chắc chắn nên ít dao động', null, 'Đúng: p(1−p) là parabol đạt đỉnh tại p = 0,5.'],
          ['Vì E(X) lớn nhất ở p = 0,5', 'binom-var-formula', 'E(X) = np tăng dần đến tận p = 1.'],
          ['Vì C(n, k) nhỏ nhất ở p = 0,5', 'missing-comb', 'C(n, k) không phụ thuộc p.']
        ], '0 2 3', 'So chiều cao các cột theo p.',
        ['p(1−p) đối xứng quanh 0,5.', 'Cả bốn cột.', 'Độ bất định cực đại khi 50–50.', 'Khi p = 0 hoặc 1 thì Var(X) = 0.', 'Tiên đoán cỡ mẫu bảo thủ luôn đặt p = 0,5.', 'Phân biệt E(X) tăng tuyến tính với Var(X) hình parabol.', 'Mốc p = 0,5 cho cận trên an toàn nhất của phương sai khi chưa biết tỷ lệ thật.'])
      ]
    })
  },
  {
    id: '4.1-F-a', level: 'F', context: 'đếm số thứ tự của k lần ngửa trong n lần tung', structure: 'base-comb', skills: ['missing-comb', 'unsure'],
    sample: { n: 4, k: 2 },
    draw: drawFrom({ n: [3, 4, 5], k: [1, 2] }),
    valid: ({ n, k }) => k < n,
    build: ({ n, k }) => ({
      prompt: `${DATA}Tung đồng xu ${n} lần. Đếm số chuỗi khác nhau có đúng ${k} mặt Ngửa.`,
      fig: F([['n, k', `${n}; ${k}`], ['Số chuỗi C(n, k)', `=${combinations(n, k)}`]]),
      steps: [numQ('c', 'K', `Có bao nhiêu chuỗi có đúng ${k} mặt Ngửa?`, combinations(n, k), '0 1', 'Tính C(n, k) = n! / [k!(n−k)!].',
        [`n = ${n}, k = ${k}.`, 'Hai ô.', 'Chọn k vị trí từ n lần tung.', `C(${n}, ${k}) = ${combinations(n, k)}`, 'Chính là hệ số đầu trong công thức Nhị thức.', 'Nhớ nhân C(n, k) bất cứ khi nào thứ tự xuất hiện không cố định.'],
        { unit: 'chuỗi', wrongs: [['missing-comb', 1, 'Cho rằng chỉ có 1 chuỗi', 'Ngửa có thể xuất hiện ở nhiều vị trí khác nhau.']] })]
    })
  },
  {
    id: '4.1-F-b', level: 'F', context: 'biến cố đối của ít nhất một', structure: 'base-comp', skills: ['eq-vs-atleast', 'unsure'],
    sample: { p0: 60 },
    draw: drawFrom({ p0: [35, 50, 60, 75] }),
    valid: () => true,
    build: ({ p0 }) => ({
      prompt: `${DATA}Xác suất không có lỗi nào trong lô mẫu là P(X = 0) = ${p0}%.`,
      fig: B([['X = 0', p0 / 100], ['X ≥ 1', (100 - p0) / 100, true]]),
      steps: [numQ('ge1', 'K', 'Xác suất có ít nhất 1 lỗi P(X ≥ 1) là bao nhiêu?', (100 - p0) / 100, '0 1', 'Lấy 1 − P(X = 0).',
        [`P(X = 0) = ${p0}%.`, 'Hai thanh.', 'P(X ≥ 1) = 1 − P(X = 0).', `100% − ${p0}% = ${100 - p0}%`, 'Cộng lại đủ 100%.', 'Biến cố đối là công cụ nhanh nhất cho câu hỏi “ít nhất 1”.'],
        { pct: true, wrongs: [['eq-vs-atleast', p0 / 100, 'Giữ nguyên P(X = 0)', 'Phải lấy 1 trừ P(X = 0).']] })]
    })
  },
  {
    id: '4.1-F-c', level: 'F', context: 'kiểm tra điều kiện dùng Nhị thức', structure: 'base-cond', skills: ['non-independent', 'binom-var-formula', 'unsure'],
    sample: { n: 10 },
    draw: drawFrom({ n: [8, 10, 12, 16] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Hộp có ${n} thẻ gồm 4 thẻ đỏ. Rút 2 thẻ liên tiếp KHÔNG trả lại.`,
      fig: F([['Lá 1 là đỏ', `4/${n}`], ['Lá 2 cũng đỏ', `=3/${n - 1}`]]),
      steps: [
        numQ('p2', 'K', 'Nếu thẻ 1 đã là đỏ, xác suất thẻ 2 cũng là đỏ là bao nhiêu?', 3 / (n - 1), '0 1', 'Còn 3 thẻ đỏ trong tổng số (n − 1) thẻ.',
          [`Còn 3 đỏ trong ${n - 1} thẻ.`, 'Hai ô.', '3 / (n − 1).', `3/${n - 1} = ${n4(3 / (n - 1))}`, `Khác với 4/${n}.`],
          { pct: true, tol: 0.002, wrongs: [['non-independent', 4 / n, `Giữ nguyên 4/${n}`, 'Rút không hoàn lại làm tổng thẻ và số thẻ đỏ cùng giảm 1.']] }),
        pickQ('ok', 'C', 'Vì p thay đổi sau lần rút 1, có dùng Nhị thức B(2; 4/n) được không?', [
          ['Không: rút không hoàn lại làm các lần rút phụ thuộc và đổi xác suất', null, 'Đúng: phải dùng phân phối Siêu bội.'],
          ['Có: vì rút đúng 2 lần', 'non-independent', 'n cố định chưa đủ; cần p không đổi và độc lập.']
        ], '0 1', 'Kiểm tra xem p có giữ nguyên sau thẻ đầu tiên không.',
        ['Thẻ đầu là đỏ thì thẻ sau còn 3/(n−1).', 'Hai ô.', 'Rút không hoàn lại ⇒ Siêu bội.', 'Chỉ dùng Nhị thức khi có hoàn lại hoặc N rất lớn.', 'Nhớ đối chiếu đủ 3 điều kiện.', 'Đọc kỹ cụm “không hoàn lại”.', 'Kiểm tra sự không đổi của p giúp tránh dùng sai Nhị thức.'])
      ]
    })
  }
];
export default templates;

export const contrasts = {
  'missing-comb': {
    title: 'Một thứ tự vs Mọi thứ tự C(n, k)', cases: [
      { name: 'Chỉ 1 thứ tự (S, F)', fig: F([['P(lần 1 S, lần 2 F)', '0,4 × 0,6 = 0,24']]), hl: '0', text: 'Thiếu trường hợp (F, S).' },
      { name: 'Đúng 1 lần S', fig: F([['P(X = 1)', 'C(2,1) × 0,4 × 0,6 = 0,48']]), hl: '0', text: 'Nhân đủ số cách xếp vị trí.' }],
    ask: 'Đề hỏi một thứ tự cụ thể hay tổng số lần thành công bất kể vị trí?'
  },
  'eq-vs-atleast': {
    title: 'Đúng 1 (X = 1) vs Ít nhất 1 (X ≥ 1)', cases: [
      { name: 'X = 1', fig: B([['0', 0.59], ['1', 0.33, true], ['≥2', 0.08]]), hl: '1', text: 'Chỉ lấy duy nhất cột k = 1.' },
      { name: 'X ≥ 1', fig: B([['0', 0.59], ['1', 0.33, true], ['≥2', 0.08, true]]), hl: '1 2', text: 'Lấy toàn bộ phần trừ cột 0: 1 − P(X=0).' }],
    ask: 'Biến cố là “đúng k”, “ít nhất k” hay “nhiều nhất k”?'
  },
  'non-independent': {
    title: 'Độc lập (Nhị thức) vs Phụ thuộc (Siêu bội)', cases: [
      { name: 'Có hoàn lại', fig: F([['2 lỗi / 5, rút 2', 'P(X=2) = 0,4² = 0,16']]), hl: '0', text: 'p giữ nguyên 0,4 ở lần hai.' },
      { name: 'Không hoàn lại', fig: F([['2 lỗi / 5, rút 2', 'P(X=2) = (2/5)(1/4) = 0,10']]), hl: '0', text: 'Lần hai chỉ còn 1/4.' }],
    ask: 'Sau mỗi lần thử, xác suất p có giữ nguyên và độc lập không?'
  }
};
contrasts['binom-var-formula'] = contrasts['missing-comb'];
contrasts.default = contrasts['missing-comb'];
