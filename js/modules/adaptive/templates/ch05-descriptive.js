/** Bài 5.2 · Thống kê mô tả mẫu (x̄, trung vị, s² chia n − 1). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'divide-by-n': { dim: 'K', label: 'Chia tổng bình phương độ lệch cho n thay vì (n − 1) khi tính phương sai mẫu s²' },
  'mean-vs-median-outlier': { dim: 'C', label: 'Nhầm trung bình với trung vị hoặc chỉ báo trung bình khi có ngoại lệ mạnh' },
  's2-vs-s': { dim: 'K', label: 'Nhầm phương sai mẫu s² (đơn vị²) với độ lệch chuẩn mẫu s = √s²' },
  'sample-vs-model-prop': { dim: 'T', label: 'Đồng nhất tỷ lệ mẫu quan sát p̂ với xác suất lý thuyết của đường cong khớp mẫu' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '5.2-S1-a', level: 'S1', context: 'tính trung bình, trung vị và s² trên 5 lần đo có ngoại lệ', structure: 'five-point-outlier', skills: ['divide-by-n', 'mean-vs-median-outlier', 's2-vs-s'],
    sample: { out: 10 },
    draw: drawFrom({ out: [10, 15, 20, 25] }),
    valid: ({ out }) => { const xs = [1, 2, 3, 4, out]; const m = (10 + out) / 5; const ss = xs.reduce((s, v) => s + (v - m) ** 2, 0); return apart([m, 3, ss / 4, ss / 5, Math.sqrt(ss / 4)], 0.4); },
    build: ({ out }) => {
      const xs = [1, 2, 3, 4, out]; const m = (10 + out) / 5;
      const ss = xs.reduce((s, v) => s + (v - m) ** 2, 0); const s2 = ss / 4;
      return {
        prompt: `${DATA}Năm lần đo độ trễ (đơn vị 10 ms) đã sắp xếp: 1, 2, 3, 4, ${out}.`,
        fig: T(['Quan sát', '1', '2', '3', '4', String(out)], [['(xᵢ − x̄)²', ...xs.map((v) => `=${n2((v - m) ** 2)}`)]]),
        steps: [
          numQ('med', 'K', 'Trung vị (median) của 5 lần đo này bằng bao nhiêu?', 3, 'c3', 'Dãy đã sắp 5 số: lấy giá trị đứng thứ 3 ở chính giữa.',
            [`Dãy đã sắp: 1, 2, 3, 4, ${out}.`, 'Cột giá trị thứ 3.', 'Với n = 5 lẻ, trung vị là số đứng vị trí (5+1)/2 = 3.', 'Trung vị = 3', `Nhỏ hơn trung bình x̄ = ${n2(m)}.`],
            { wrongs: [['mean-vs-median-outlier', m, `Trả lời trung bình ${n2(m)}`, 'Đó là x̄, bị điểm cuối kéo lệch lên.']] }),
          numQ('s2', 'K', `Biết x̄ = ${n2(m)} và tổng bình phương độ lệch SS = ${n2(ss)}. Phương sai mẫu s² bằng bao nhiêu?`, s2, 'r0', 'Chia SS cho (n − 1) = 4, không chia cho 5.',
            [`SS = ${n2(ss)}, n = 5 ⇒ n − 1 = 4.`, 'Hàng bình phương độ lệch.', 's² = SS / (n − 1).', `${n2(ss)} / 4 = ${n2(s2)}`, 'Lớn hơn SS/5 để bù độ chệch khi dùng x̄ thay μ.', 'Phương sai mẫu chia cho n − 1 vì tổng các độ lệch quanh x̄ luôn bằng 0, chỉ còn n − 1 bậc tự do.'],
            { tol: 0.02, wrongs: [['divide-by-n', ss / 5, `Chia cho n = 5 ra ${n2(ss / 5)}`, 'Chia n là phương sai tổng thể; phương sai mẫu không chệch phải chia n − 1 = 4.'], ['s2-vs-s', Math.sqrt(s2), 'Lấy căn bậc hai ra s', 'Đề hỏi phương sai mẫu s², chưa lấy căn.']] })
        ]
      };
    }
  },
  {
    id: '5.2-S1-b', level: 'S1', context: 'tính phương sai mẫu và độ lệch chuẩn mẫu từ SS cho trước', structure: 'ss-to-s2-and-s', skills: ['divide-by-n', 's2-vs-s'],
    sample: { n: 5, ss: 36 },
    draw: drawFrom({ n: [5, 10, 17], ss: [36, 64, 144] }),
    valid: ({ n, ss }) => Number.isInteger(Math.sqrt(n - 1)) && apart([ss / (n - 1), ss / n, Math.sqrt(ss / (n - 1))], 0.3),
    build: ({ n, ss }) => {
      const s2 = ss / (n - 1); const s = Math.sqrt(s2);
      return {
        prompt: `${DATA}Mẫu gồm n = ${n} gói hàng có tổng bình phương độ lệch Σ(xᵢ − x̄)² = ${ss} (g²).`,
        fig: F([['Cỡ mẫu n', n], ['Bậc tự do n − 1', `=${n - 1}`], ['Phương sai mẫu s²', `=${n2(s2)} g²`], ['Độ lệch chuẩn mẫu s', `=${n2(s)} g`]]),
        steps: [
          numQ('s2', 'K', 'Phương sai mẫu s² bằng bao nhiêu (g²)?', s2, '0 1 2', 'Chia Σ(xᵢ − x̄)² cho (n − 1).',
            [`SS = ${ss}, n − 1 = ${n - 1}.`, 'Ô 2 và ô 3.', 's² = SS / (n − 1).', `${ss} / ${n - 1} = ${n2(s2)}`, 'Đơn vị g².'],
            { tol: 0.02, unit: 'g²', wrongs: [['divide-by-n', ss / n, `Chia cho n = ${n}`, 'Phải chia cho bậc tự do n − 1.'], ['s2-vs-s', s, 'Trả lời độ lệch chuẩn s', 'Đề đang hỏi phương sai s².']] }),
          numQ('s', 'K', 'Độ lệch chuẩn mẫu s bằng bao nhiêu gam?', s, '2 3', 'Lấy căn bậc hai của s².',
            [`s² = ${n2(s2)} g².`, 'Hai ô cuối.', 's = √s².', `√${n2(s2)} = ${n2(s)} g`, 'Cùng đơn vị gam với dữ liệu gốc.', 'Luôn kiểm tra đơn vị g hay g² để không nhầm giữa s và s².'],
            { tol: 0.02, unit: 'g', wrongs: [['s2-vs-s', s2, 'Giữ nguyên s²', 'Cần lấy căn bậc hai để về đơn vị gam.'], ['divide-by-n', Math.sqrt(ss / n), 'Lấy căn của SS/n', 'Phải tính từ s² = SS/(n − 1).']] })
        ]
      };
    }
  },
  {
    id: '5.2-S1-c', level: 'S1', context: 'trung vị của mẫu có số quan sát chẵn chưa sắp xếp', structure: 'even-sample-median', skills: ['mean-vs-median-outlier', 'divide-by-n'],
    sample: { hi: 40 },
    draw: drawFrom({ hi: [30, 40, 50, 70] }),
    valid: ({ hi }) => { const m = (40 + hi) / 4; return apart([15, m, (10 + hi) / 2], 1.5) && apart([m, (40 + hi) / 3], 1.5); },
    build: ({ hi }) => {
      const raw = [18, 10, hi, 12]; const sorted = [10, 12, 18, hi]; const med = (12 + 18) / 2; const m = (40 + hi) / 4;
      return {
        prompt: `${DATA}Bốn lần đo thời gian xử lý (ms) ghi theo thứ tự thu thập: 18, 10, ${hi}, 12.`,
        fig: T(['Thứ tự', '#1', '#2', '#3', '#4'], [['Chưa sắp', ...raw], ['Đã sắp tăng dần', ...sorted.map((v) => `=${v}`)]]),
        steps: [
          numQ('med', 'K', 'Trung vị của 4 lần đo này bằng bao nhiêu ms?', med, 'r1', 'Sắp xếp tăng dần trước, rồi lấy trung bình cộng hai số đứng giữa (#2 và #3).',
            [`Sắp xếp: 10, 12, 18, ${hi}.`, 'Hàng Đã sắp tăng dần.', 'n = 4 chẵn ⇒ trung bình vị trí #2 và #3.', `(12 + 18)/2 = ${med}`, `Không phụ thuộc độ lớn của ${hi} miễn ${hi} ≥ 18.`],
            { unit: 'ms', wrongs: [['mean-vs-median-outlier', (10 + hi) / 2, 'Chưa sắp xếp đã lấy hai số ở giữa (10 và ' + hi + ')', 'Bắt buộc sắp xếp tăng dần trước khi tìm trung vị!'], ['mean-vs-median-outlier', m, `Tính trung bình cộng x̄ = ${n2(m)}`, 'Đề hỏi trung vị, không phải x̄.']] }),
          numQ('mean', 'K', 'Trung bình mẫu x̄ của 4 lần đo bằng bao nhiêu ms?', m, 'r0', 'Cộng cả 4 số rồi chia 4.',
            [`18 + 10 + ${hi} + 12 = ${40 + hi}.`, 'Hàng đầu.', 'x̄ = Σxᵢ / 4.', `${40 + hi} / 4 = ${n2(m)}`, `Cao hơn trung vị ${med} do điểm ${hi} kéo lên.`, 'Sắp xếp dữ liệu là bước bắt buộc trước khi đọc trung vị, nhất là khi n chẵn.'],
            { unit: 'ms', wrongs: [['divide-by-n', (40 + hi) / 3, 'Chia cho n − 1 = 3', 'Trung bình x̄ chia cho n = 4; chỉ phương sai mẫu s² mới chia cho n − 1!']] })
        ]
      };
    }
  },
  {
    id: '5.2-S2-a', level: 'S2', context: 'tìm độ lệch còn thiếu nhờ ràng buộc tổng độ lệch bằng 0', structure: 'degree-of-freedom-constraint', skills: ['divide-by-n', 's2-vs-s'],
    sample: { d1: -3, d2: -1, d3: 1 },
    draw: drawFrom({ d1: [-4, -3], d2: [-2, -1], d3: [1, 2] }),
    valid: ({ d1, d2, d3 }) => { const d4 = -(d1 + d2 + d3); const ss = d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4; return d4 > 0 && apart([ss / 3, ss / 4, Math.sqrt(ss / 3)], 0.4); },
    build: ({ d1, d2, d3 }) => {
      const d4 = -(d1 + d2 + d3); const ss = d1 * d1 + d2 * d2 + d3 * d3 + d4 * d4; const s2 = ss / 3;
      return {
        prompt: `${DATA}Một mẫu n = 4 quan sát có 3 độ lệch đầu tiên quanh x̄ là (${d1}), (${d2}), (+${d3}). Độ lệch thứ tư bị mờ.`,
        fig: T(['Quan sát', '1', '2', '3', '4'], [['xᵢ − x̄', d1, d2, d3, `=${d4}`], ['(xᵢ − x̄)²', d1 * d1, d2 * d2, d3 * d3, `=${d4 * d4}`]]),
        steps: [
          numQ('d4', 'K', 'Độ lệch thứ tư (x₄ − x̄) bắt buộc bằng bao nhiêu?', d4, '0.4', 'Tổng mọi độ lệch quanh x̄ luôn bằng đúng 0.',
            [`Ba độ lệch đầu có tổng ${d1 + d2 + d3}.`, 'Ô cuối hàng 1.', 'Σ(xᵢ − x̄) = 0 ⇒ d₄ = −(d₁ + d₂ + d₃).', `−(${d1 + d2 + d3}) = ${d4}`, 'Độ lệch cuối không được tự do chọn — vì vậy mất 1 bậc tự do!'],
            { wrongs: [['divide-by-n', d1 + d2 + d3, 'Quên đảo dấu', 'Tổng cả 4 độ lệch phải bằng 0.']] }),
          numQ('s2', 'K', 'Phương sai mẫu s² của 4 quan sát này bằng bao nhiêu?', s2, 'r1', 'Cộng 4 bình phương độ lệch rồi chia cho n − 1 = 3.',
            [`SS = ${d1 * d1} + ${d2 * d2} + ${d3 * d3} + ${d4 * d4} = ${ss}.`, 'Hàng 2.', 's² = SS / (4 − 1).', `${ss} / 3 = ${n2(s2)}`, 'Lớn hơn SS/4.', 'Ràng buộc Σ(xᵢ − x̄) = 0 chính là lý do trực quan nhất giải thích mẫu số n − 1.'],
            { tol: 0.02, wrongs: [['divide-by-n', ss / 4, 'Chia cho n = 4', 'Chỉ có 3 độ lệch tự do nên phải chia cho 3.'], ['s2-vs-s', Math.sqrt(s2), 'Lấy căn bậc hai', 'Đề hỏi phương sai mẫu s².']] })
        ]
      };
    }
  },
  {
    id: '5.2-S2-b', level: 'S2', context: 'tách tỷ lệ quan sát trên mẫu với xác suất từ đường cong khớp mẫu', structure: 'empirical-vs-fitted-normal', skills: ['sample-vs-model-prop', 'divide-by-n'],
    sample: { k: 15, n: 16 },
    draw: drawFrom({ k: [14, 15, 18, 19], n: [16, 20] }),
    valid: ({ k, n }) => k < n && apart([k / n, 0.951], 0.008),
    build: ({ k, n }) => {
      const phat = k / n;
      return {
        prompt: `${DATA}Cân mẫu n = ${n} gói hàng thấy ${k} gói nhẹ hơn 250 g. Nếu khớp đường cong Chuẩn theo x̄ và s của mẫu thì diện tích dưới 250 g là 95,1%.`,
        fig: F([['Đếm thực tế trên mẫu', `${k}/${n} gói < 250 g`], ['Tỷ lệ mẫu p̂', `=${num(phat * 100, 2)}%`], ['Mô hình Chuẩn khớp mẫu', '95,10% (giả định hình chuông liên tục)']]),
        steps: [
          numQ('phat', 'K', 'Tỷ lệ mẫu quan sát trực tiếp p̂ (< 250 g) bằng bao nhiêu?', phat, '0 1', 'Chia số gói nhẹ hơn 250 g cho cỡ mẫu n.',
            [`${k} trong ${n} gói.`, 'Hai ô đầu.', 'p̂ = k / n.', `${k}/${n} = ${num(phat, 4)}`, 'Là thống kê đếm trực tiếp từ dữ liệu.'],
            { pct: true, tol: 0.001, wrongs: [['sample-vs-model-prop', 0.951, 'Trả lời 95,1% từ đường cong Chuẩn', '95,1% là con số của mô hình giả định, không phải tỷ lệ đếm trên mẫu.']] }),
          pickQ('diff', 'C', 'Vì sao p̂ đếm thực tế và 95,1% từ đường cong Chuẩn không bằng nhau, và hiểu thế nào cho đúng?', [
            ['p̂ là tỷ lệ thực tế của n gói đã cân; 95,1% là xấp xỉ theo giả định phân phối Chuẩn, không phải cam kết chắc chắn cho lô tương lai', null, 'Đúng: luôn tách bạch dữ liệu quan sát với mô hình khớp lên dữ liệu.'],
            ['95,1% là tỷ lệ chính xác tuyệt đối của toàn bộ nhà máy', 'sample-vs-model-prop', 'Đường cong Chuẩn dùng x̄, s từ mẫu nhỏ và giả định hình chuông nên vẫn có sai số.'],
            ['Hai số khác nhau chứng tỏ đã chia nhầm n − 1 khi tính s', 'divide-by-n', 'Biến đếm rời rạc trên n hữu hạn tự nhiên lệch nhẹ với đường cong liên tục.']
          ], '0 1', 'So bản chất hai ô: đếm dữ liệu thật vs đường cong mô hình.',
          [`p̂ = ${num(phat * 100, 2)}% vs mô hình 95,1%.`, 'Cả hai ô.', 'Thống kê mẫu ≠ xác suất mô hình ≠ tham số thật.', 'Khi n nhỏ, p̂ chỉ nhảy từng bậc 1/n.', 'Báo cáo trung thực phải ghi rõ số nào là quan sát, số nào từ mô hình.', 'Kiểm lại k ≤ n.', 'Không bao giờ biến kết quả của mô hình xấp xỉ thành sự thật quan sát trực tiếp.'])
        ]
      };
    }
  },
  {
    id: '5.2-S2-c', level: 'S2', context: 'kiểm tra phương sai mẫu khi mọi quan sát bằng nhau và khi n = 1', structure: 'zero-var-and-min-n', skills: ['divide-by-n', 's2-vs-s', 'mean-vs-median-outlier'],
    sample: { c: 12 },
    draw: drawFrom({ c: [8, 12, 15, 25] }),
    valid: () => true,
    build: ({ c }) => ({
      prompt: `${DATA}Xét hai tình huống biên: (A) Mẫu 4 lần đo đều ra đúng [${c}; ${c}; ${c}; ${c}] ms; (B) Chỉ đo duy nhất n = 1 lần ra ${c} ms.`,
      fig: T(['Tình huống', 'Dữ liệu', 'n − 1', 'Phương sai mẫu s²'], [['A (4 lần giống hệt)', `${c}, ${c}, ${c}, ${c}`, 3, '=0'], ['B (chỉ 1 lần đo)', `${c}`, 0, 'Không tính được (cần n ≥ 2)']]),
      steps: [
        numQ('s2A', 'K', 'Ở tình huống A (4 lần đo giống hệt nhau), phương sai mẫu s² bằng bao nhiêu?', 0, 'r0', 'Mọi độ lệch quanh x̄ đều bằng 0.',
          [`x̄ = ${c}, mọi xᵢ − x̄ = 0.`, 'Hàng A.', '0 / 3 = 0.', '0', 'Hợp lệ vì n = 4 ≥ 2 và không có biến thiên.'],
          { wrongs: [['mean-vs-median-outlier', c, `Trả lời ${c}`, `${c} là trung bình, không phải phương sai.`]] }),
        pickQ('n1', 'C', 'Vì sao ở tình huống B (n = 1) không được phép tính phương sai mẫu s²?', [
          ['Vì n − 1 = 0 làm mẫu số bằng 0: một điểm duy nhất không chứa thông tin nào về độ phân tán', null, 'Đúng: muốn đo khoảng cách/độ tản ít nhất phải có từ 2 điểm trở lên (n ≥ 2).'],
          ['Tính được và s² = 0 vì x₁ − x̄ = 0', 'divide-by-n', 'Chia 0 cho 0 là vô nghĩa; chỉ 1 lần đo không chứng minh quy trình không dao động!'],
          [`Tính được và s² = ${c}²`, 's2-vs-s', 'Một giá trị đơn lẻ không cho biết mức dao động quanh tâm.']
        ], 'r0 r1', 'So cột n − 1 ở hai hàng.',
        ['A có n − 1 = 3 > 0; B có n − 1 = 0.', 'Cả hai hàng.', 's² chỉ xác định khi n ≥ 2.', '4 lần đo đều bằng nhau mới là bằng chứng s² = 0; 1 lần đo thì chưa biết gì về độ rộng.', 'Đây là kiểm tra đầu vào bắt buộc trong mọi hàm thống kê.', 'Phân biệt s² = 0 (ổn định) với n = 1 (thiếu dữ liệu).', 'Điều kiện n ≥ 2 ngăn nhầm lẫn nguy hiểm giữa “chưa đo lần thứ hai” và “không có sai số”.'])
      ]
    })
  },
  {
    id: '5.2-S3-a', level: 'S3', transfer: true, context: 'báo cáo độ trễ máy chủ có đuôi dài p95 và ngoại lệ', structure: 'server-latency-report', skills: ['mean-vs-median-outlier', 'divide-by-n', 'sample-vs-model-prop'],
    sample: { spike: 200 },
    draw: drawFrom({ spike: [120, 160, 200, 250] }),
    valid: ({ spike }) => apart([(10 + 10 + 12 + 13 + spike) / 5, 12], 5),
    build: ({ spike }) => {
      const xs = [10, 10, 12, 13, spike]; const m = xs.reduce((a, b) => a + b, 0) / 5;
      return {
        prompt: `${DATA}5 truy vấn kiểm thử có độ trễ: 10, 10, 12, 13 và ${spike} ms (truy vấn cuối bị nghẽn ổ đĩa).`,
        fig: T(['Chỉ số', 'Giá trị (ms)', 'Nhận xét'], [['Trung vị', 12, 'Điển hình cho 4 truy vấn thường'], ['Trung bình x̄', `=${n2(m)}`, 'Bị kéo mạnh bởi cú nghẽn'], ['Cực đại', spike, 'Trải nghiệm xấu nhất cần điều tra']]),
        steps: [
          numQ('mean', 'K', 'Trung bình mẫu x̄ của 5 truy vấn bằng bao nhiêu ms?', m, 'r1', 'Cộng 5 số rồi chia 5.',
            [`45 + ${spike} = ${45 + spike}.`, 'Hàng Trung bình x̄.', 'x̄ = tổng / 5.', `${45 + spike} / 5 = ${n2(m)} ms`, `Lớn gấp nhiều lần trung vị 12 ms.`],
            { unit: 'ms', wrongs: [['mean-vs-median-outlier', 12, 'Trả lời trung vị 12', 'Đề hỏi trung bình x̄.'], ['divide-by-n', (45 + spike) / 4, 'Chia cho n − 1 = 4', 'Trung bình x̄ chia cho n = 5.']] }),
          pickQ('report', 'T', 'Cách xử lý và báo cáo nào đúng chuẩn kỹ thuật dữ liệu?', [
            [`Báo cả trung vị (12 ms) lẫn trung bình (${n2(m)} ms) kèm độ phân tán, đồng thời giữ và điều tra nguyên nhân điểm ${spike} ms`, null, 'Đúng: minh bạch cả mức điển hình lẫn rủi ro nghẽn đuôi.'],
            [`Xóa ngay điểm ${spike} ms để báo cáo trung bình 11,25 ms cho đẹp`, 'mean-vs-median-outlier', 'Tự ý xóa điểm nghẽn thật che giấu lỗi hệ thống nghiêm trọng với người dùng.'],
            [`Khớp đường cong Chuẩn rồi báo xác suất của mô hình như tỷ lệ đếm thật trên mẫu`, 'sample-vs-model-prop', `Không truy vấn nào gần mô hình đối xứng quanh ${n2(m)} ms; mô hình khớp không thay thế tần suất đếm thực tế.`]
          ], 'r0 r1 r2', 'Nếu xóa điểm nghẽn hoặc dùng mô hình Chuẩn thay dữ liệu thật thì người đọc hiểu nhầm điều gì?',
          [`4 điểm quanh 11 ms, 1 điểm ${spike} ms.`, 'Cả ba hàng.', 'Không xóa ngoại lệ khi chưa chứng minh là lỗi thiết bị đo.', 'Trong giám sát hệ thống, người ta báo kèm Median (p50) và p95/p99.', 'Một con số tóm tắt không bao giờ thay thế được hình dạng phân phối.', 'Kiểm log tại thời điểm xảy ra spike.', 'Thống kê trung thực giúp đội kỹ thuật phát hiện nút cổ chai thay vì làm đẹp báo cáo.'])
        ]
      };
    }
  },
  {
    id: '5.2-S3-b', level: 'S3', transfer: true, context: 'khôi phục phương sai mẫu đúng khi phần mềm cũ lỡ chia cho n', structure: 'bessel-correction-recover', skills: ['divide-by-n', 's2-vs-s'],
    sample: { n: 5, popV: 12 },
    draw: drawFrom({ n: [4, 5, 6, 10], popV: [9, 12, 18] }),
    valid: ({ n, popV }) => apart([popV * n / (n - 1), popV, popV * (n - 1) / n, Math.sqrt(popV * n / (n - 1))], 0.5),
    build: ({ n, popV }) => {
      const ss = popV * n; const s2 = ss / (n - 1);
      return {
        prompt: `${DATA}Một hàm thư viện mặc định tính phương sai bằng cách chia cho n (ddof = 0) trên mẫu n = ${n} và trả về ${popV}.`,
        fig: F([['Hàm cũ trả về (SS / n)', popV], ['Khôi phục SS = n × (SS/n)', `=${ss}`], ['s² đúng = SS / (n − 1)', `=${n2(s2)}`]]),
        steps: [
          numQ('s2', 'K', 'Phương sai mẫu không chệch s² (chia n − 1) đúng bằng bao nhiêu?', s2, '1 2', 'Nhân lại với n để lấy SS rồi chia cho (n − 1).',
            [`SS = ${n} × ${popV} = ${ss}; chia cho ${n - 1}.`, 'Hai ô cuối.', 's² = [n / (n − 1)] × (SS / n).', `${ss} / ${n - 1} = ${n2(s2)}`, `Lớn hơn ${popV}.`],
            { tol: 0.02, wrongs: [['divide-by-n', popV, `Giữ nguyên ${popV}`, 'Hàm mặc định chia cho n nên bị chệch thấp trên mẫu nhỏ.'], ['divide-by-n', popV * (n - 1) / n, 'Nhân ngược (n−1)/n làm nhỏ thêm', 'Chia cho n − 1 nhỏ hơn n nên kết quả phải lớn hơn!'], ['s2-vs-s', Math.sqrt(s2), 'Lấy căn bậc hai', 'Đề đang hỏi s².']] }),
          pickQ('why', 'C', 'Vì sao trong Python (NumPy mặc định ddof=0) với mẫu nhỏ n = 5, quên chỉnh ddof=1 lại gây sai số đáng kể?', [
            [`Vì chia cho n làm ước lượng phương sai thấp hơn thực tế 20% (hệ số 4/5); khi n nhỏ sự chênh lệch n vs n−1 rất rõ`, null, 'Đúng: cần kiểm tra tham số ddof của công cụ trước khi báo cáo.'],
            ['Vì chia cho n làm phương sai ra số âm', 's2-vs-s', 'Cả hai đều không âm, nhưng chia n bị chệch thấp.'],
            ['Không bao giờ khác nhau nếu dữ liệu đối xứng', 'divide-by-n', 'Tỷ số n/(n−1) = 5/4 không phụ thuộc đối xứng hay lệch.']
          ], '0 2', 'Tỷ số giữa chia 4 và chia 5 là bao nhiêu phần trăm?',
          [`n = ${n} ⇒ chênh ${num(100 / (n - 1), 1)}%.`, 'Ô đầu và ô cuối.', 'Hiệu chỉnh Bessel n/(n−1) đặc biệt quan trọng khi mẫu nhỏ.', 'Khi n = 1.000 thì 1000/999 ≈ 1,001 chênh rất ít, nhưng n = 5 chênh tới 25%.', 'Luôn đọc tài liệu hàm `var()` xem mặc định chia n hay n − 1.', 'Kiểm lại bằng mẫu thử [2, 4, 6].', 'Hiểu rõ công thức bên dưới giúp làm chủ thư viện phần mềm thay vì bấm máy mù quáng.'])
        ]
      };
    }
  },
  {
    id: '5.2-S3-c', level: 'S3', transfer: true, context: 'đổi đơn vị từ giây sang mili-giây cho x̄, trung vị và s²', structure: 'unit-scaling-descriptive', skills: ['s2-vs-s', 'mean-vs-median-outlier'],
    sample: { m: 2, med: 1.5, s2: 0.5 },
    draw: drawFrom({ m: [2, 3], med: [1.5, 2.5], s2: [0.5, 0.8] }),
    valid: () => true,
    build: ({ m, med, s2 }) => ({
      prompt: `${DATA}Đo bằng giây (s), mẫu có x̄ = ${num(m)} s, trung vị = ${num(med)} s và phương sai mẫu s² = ${num(s2)} s². Đổi toàn bộ dữ liệu sang mili-giây (1 s = 10 lần 100 ms, xét hệ số nhân k = 10 để đổi sang đơn vị 0,1 s).`,
      fig: T(['Thống kê', 'Đơn vị gốc (s)', 'Nhân hệ số k = 10'], [['Trung bình x̄', num(m), `=${num(m * 10)}`], ['Trung vị', num(med), `=${num(med * 10)}`], ['Phương sai mẫu s²', num(s2), `=${num(s2 * 100)}`]]),
      steps: [
        numQ('newmed', 'K', 'Khi nhân mọi số đo với k = 10, trung vị mới bằng bao nhiêu?', med * 10, 'r1', 'Phép nhân dương bảo toàn thứ tự nên trung vị nhân đúng k = 10.',
          [`Trung vị gốc = ${num(med)}, k = 10.`, 'Hàng Trung vị.', 'Median(k·X) = k·Median(X) với k > 0.', `${num(med)} × 10 = ${num(med * 10)}`, 'Tăng tuyến tính giống x̄.'],
          { wrongs: [['mean-vs-median-outlier', m * 10, 'Lấy trung bình mới', 'Đề hỏi trung vị mới.']] }),
        numQ('news2', 'K', 'Phương sai mẫu s² mới khi nhân mọi số đo với k = 10 bằng bao nhiêu?', s2 * 100, 'r2', 'Phương sai mang bình phương đơn vị nên nhân với k² = 100!',
          [`s² gốc = ${num(s2)}, k² = 100.`, 'Hàng cuối.', 's²(k·X) = k² · s²(X).', `${num(s2)} × 100 = ${num(s2 * 100)}`, 'Độ lệch chuẩn s mới chỉ nhân 10, còn s² nhân 100.', 'Mọi thước đo vị trí và độ lệch chuẩn đổi tuyến tính theo đơn vị, riêng phương sai đổi theo bình phương đơn vị.'],
          { wrongs: [['s2-vs-s', s2 * 10, 'Chỉ nhân với 10 thay vì 10²', 'Mỗi độ lệch (xᵢ − x̄) nhân 10 nên bình phương độ lệch nhân 100.']] })
      ]
    })
  },
  {
    id: '5.2-F-a', level: 'F', context: 'tính phương sai mẫu 3 số đối xứng', structure: 'base-three-s2', skills: ['divide-by-n', 'unsure'],
    sample: { m: 5, d: 2 },
    draw: drawFrom({ m: [4, 5, 10], d: [2, 3, 4] }),
    valid: ({ d }) => apart([d * d, 2 * d * d / 3], 0.5),
    build: ({ m, d }) => {
      const ss = 2 * d * d; const s2 = ss / 2;
      return {
        prompt: `${DATA}Mẫu gồm n = 3 số: [${m - d}; ${m}; ${m + d}] có trung bình x̄ = ${m}.`,
        fig: F([['Tổng bình phương SS', `${ss}`], ['Bậc tự do n − 1', '2'], ['Phương sai mẫu s² = SS / 2', `=${s2}`]]),
        steps: [numQ('s2', 'K', 'Phương sai mẫu s² bằng bao nhiêu?', s2, '0 1 2', 'Chia SS cho n − 1 = 2.',
          [`SS = ${ss}, n − 1 = 2.`, 'Cả ba ô.', 's² = SS / (3 − 1).', `${ss} / 2 = ${s2}`, 'Không chia cho 3.', 'Mẫu n = 3 luôn chia cho bậc tự do 3 − 1 = 2.'],
          { wrongs: [['divide-by-n', ss / 3, 'Chia cho n = 3', 'Phương sai mẫu chia cho n − 1 = 2.']] })]
      };
    }
  },
  {
    id: '5.2-F-b', level: 'F', context: 'tìm trung vị dãy 5 số lẻ', structure: 'base-odd-median', skills: ['mean-vs-median-outlier', 'unsure'],
    sample: { mid: 12, big: 90 },
    draw: drawFrom({ mid: [12, 15], big: [80, 90, 100] }),
    valid: () => true,
    build: ({ mid, big }) => ({
      prompt: `${DATA}Dãy 5 số đã sắp xếp: [10; 11; ${mid}; 14; ${big}].`,
      fig: B([['#1', 10], ['#2', 11], ['#3 (giữa)', mid], ['#4', 14], ['#5 (ngoại lệ)', big]]),
      steps: [numQ('med', 'K', 'Trung vị của dãy 5 số trên bằng bao nhiêu?', mid, '2', 'Lấy số đứng chính giữa (#3).',
        [`Vị trí thứ 3 là ${mid}.`, 'Thanh #3.', 'Trung vị là điểm chia đôi dãy đã sắp.', `${mid}`, `Không bị kéo bởi số ${big}.`, 'Trung vị bền vững trước các giá trị ngoại lệ ở hai đầu dãy.'],
        { wrongs: [['mean-vs-median-outlier', (35 + mid + big) / 5, 'Tính trung bình cộng', 'Đề hỏi trung vị (số đứng giữa).']] })]
    })
  },
  {
    id: '5.2-F-c', level: 'F', context: 'lấy căn phương sai mẫu để ra độ lệch chuẩn mẫu', structure: 'base-s-from-s2', skills: ['s2-vs-s', 'unsure'],
    sample: { s: 5 },
    draw: drawFrom({ s: [3, 4, 5, 6] }),
    valid: () => true,
    build: ({ s }) => ({
      prompt: `${DATA}Một mẫu thời gian phản hồi có phương sai mẫu s² = ${s * s} ms².`,
      fig: F([['Phương sai mẫu s²', `${s * s} ms²`], ['Độ lệch chuẩn mẫu s = √s²', `=${s} ms`]]),
      steps: [numQ('s', 'K', 'Độ lệch chuẩn mẫu s bằng bao nhiêu ms?', s, '0 1', 'Lấy căn bậc hai của s².',
        [`s² = ${s * s} ms².`, 'Hai ô.', 's = √s².', `√${s * s} = ${s} ms`, 'Đơn vị trở về ms.', 'Độ lệch chuẩn s có cùng đơn vị với trung bình mẫu x̄.'],
        { unit: 'ms', wrongs: [['s2-vs-s', s * s, 'Giữ nguyên s²', 'Cần lấy căn bậc hai.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'divide-by-n': {
    title: 'Chia n − 1 (mẫu) vs Chia n (mô tả tổng thể)', cases: [
      { name: 'Chia n = 3 trên [2, 4, 6]', fig: F([['SS / 3', '8 / 3 ≈ 2,67 (bị chệch thấp)']]), hl: '0', text: 'Quanh x̄ tổng bình phương luôn nhỏ hơn quanh μ thật.' },
      { name: 'Chia n − 1 = 2', fig: F([['s² = SS / 2', '8 / 2 = 4,00 (không chệch)']]), hl: '0', text: 'Chỉ 2 độ lệch tự do vì tổng 3 độ lệch bằng 0.' }],
    ask: 'Dữ liệu đang xét là một mẫu rút ra để ước lượng σ² hay toàn bộ tổng thể?'
  },
  'mean-vs-median-outlier': {
    title: 'Trung bình x̄ vs Trung vị khi có điểm ngoại lệ', cases: [
      { name: 'Trung bình x̄', fig: F([['[10, 11, 12, 13, 100]', 'x̄ = 29,2']]), hl: '0', text: 'Bị một điểm 100 kéo vọt khỏi đám đông.' },
      { name: 'Trung vị (Median)', fig: F([['[10, 11, 12, 13, 100]', 'Trung vị = 12']]), hl: '0', text: 'Giữ vững vị trí điển hình của đa số.' }],
    ask: 'Dữ liệu có điểm ngoại lệ kéo lệch không, và nên báo cáo kèm cả hai chỉ số thế nào?'
  },
  's2-vs-s': {
    title: 'Phương sai mẫu s² vs Độ lệch chuẩn mẫu s', cases: [
      { name: 's²', fig: F([['Đơn vị bình phương', '25 ms²']]), hl: '0', text: 'Dùng trong khai triển công thức phương sai.' },
      { name: 's = √s²', fig: F([['Đơn vị gốc', '5 ms']]), hl: '0', text: 'Dùng trực tiếp để tính SE = s/√n.' }],
    ask: 'Đề đang hỏi phương sai s² hay độ lệch chuẩn s?'
  }
};
contrasts['sample-vs-model-prop'] = contrasts['mean-vs-median-outlier'];
contrasts.default = contrasts['divide-by-n'];
