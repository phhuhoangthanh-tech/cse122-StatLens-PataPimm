/** Bài 5.3 · Phân phối lấy mẫu của X̄, sai số chuẩn SE = σ/√n và Định lý CLT. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { normalCDF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'sd-vs-se': { dim: 'C', label: 'Nhầm độ lệch chuẩn σ của từng quan sát X với sai số chuẩn SE = σ/√n của X̄ (hoặc chia n thay vì √n)' },
  'reps-vs-n': { dim: 'C', label: 'Nhầm số lần lặp mô phỏng (trials/reps) với cỡ mẫu n của mỗi mẫu' },
  'clt-changes-pop': { dim: 'C', label: 'Tưởng tăng n làm bản thân tổng thể hoặc 1 mẫu dữ liệu biến thành hình chuông, hoặc coi n ≥ 30 sửa mọi phụ thuộc' },
  'dependent-se': { dim: 'T', label: 'Áp dụng SE = σ/√n cho chuỗi dữ liệu tự tương quan / phụ thuộc dương' }
};
const DATA = 'Dữ liệu giả lập. ';
const f2 = (v) => num(v, 2);
const f4 = (v) => num(v, 4);

const templates = [
  {
    id: '5.3-S1-a', level: 'S1', context: 'tăng cỡ mẫu gấp 4 làm SE giảm một nửa (12/√64 = 1,5)', structure: 'quadruple-n-se', skills: ['sd-vs-se'],
    sample: { sigma: 12, n1: 16, n2: 64 },
    draw: drawFrom({ sigma: [12, 18, 24], n1: [9, 16, 25], n2: [36, 64, 100] }),
    valid: ({ sigma, n1, n2 }) => n2 === 4 * n1 && apart([sigma / Math.sqrt(n2), sigma / n2, sigma, sigma / Math.sqrt(n1)], 0.15),
    build: ({ sigma, n1, n2 }) => {
      const se1 = sigma / Math.sqrt(n1); const se2 = sigma / Math.sqrt(n2);
      return {
        prompt: `${DATA}Độ trễ một truy vấn có σ = ${sigma} ms. So sánh trung bình mẫu X̄ khi lấy mẫu độc lập cỡ n₁ = ${n1} và khi tăng gấp bốn lên n₂ = ${n2}.`,
        fig: T(['Đại lượng', 'Một truy vấn X', `X̄ với n = ${n1}`, `X̄ với n = ${n2}`], [['Độ lệch chuẩn / SE (ms)', sigma, `=${f2(se1)}`, `=${f2(se2)}`]]),
        steps: [
          numQ('se1', 'K', `Với n₁ = ${n1}, sai số chuẩn SE(X̄) bằng bao nhiêu ms?`, se1, 'c2', 'Chia σ cho √n₁ (không chia cho n₁).',
            [`σ = ${sigma}, √${n1} = ${Math.sqrt(n1)}.`, `Cột n = ${n1}.`, 'SE = σ / √n.', `${sigma} / ${Math.sqrt(n1)} = ${f2(se1)} ms`, `Nhỏ hơn σ = ${sigma} ms.`],
            { tol: 0.02, unit: 'ms', wrongs: [['sd-vs-se', sigma / n1, `Chia thẳng cho ${n1}`, 'Phương sai chia n, còn SE chia cho √n.'], ['sd-vs-se', sigma, `Giữ nguyên σ = ${sigma}`, 'σ là dao động của 1 điểm X, không phải của X̄.']] }),
          numQ('se2', 'K', `Khi tăng cỡ mẫu gấp 4 lên n₂ = ${n2}, SE(X̄) mới bằng bao nhiêu ms?`, se2, 'c3', 'Chia σ cho √n₂: cỡ mẫu gấp 4 thì SE giảm một nửa.',
            [`σ = ${sigma}, √${n2} = ${Math.sqrt(n2)}.`, `Cột n = ${n2}.`, 'SE₂ = σ / √(4n₁) = SE₁ / 2.', `${sigma} / ${Math.sqrt(n2)} = ${f2(se2)} ms`, `Đúng bằng một nửa của ${f2(se1)} ms.`, 'Quy luật căn bậc hai √n giải thích vì sao muốn giảm một nửa sai số phải thu gấp bốn lần dữ liệu.'],
            { tol: 0.02, unit: 'ms', wrongs: [['sd-vs-se', se1 / 4, 'Chia SE cũ cho 4', 'n tăng 4 lần thì √n chỉ tăng 2 lần nên SE giảm 2 lần!'], ['sd-vs-se', sigma / n2, `Chia ${sigma} cho ${n2}`, 'Phải chia cho √n₂.']] })
        ]
      };
    }
  },
  {
    id: '5.3-S1-b', level: 'S1', context: 'phân biệt cỡ mẫu n với số lần lặp mô phỏng B', structure: 'n-vs-simulation-reps', skills: ['reps-vs-n', 'sd-vs-se', 'clt-changes-pop'],
    sample: { sigma: 10, n: 25, reps: 400 },
    draw: drawFrom({ sigma: [10, 15, 20], n: [25, 100], reps: [400, 900] }),
    valid: ({ sigma, n, reps }) => n !== reps && apart([sigma / Math.sqrt(n), sigma / Math.sqrt(reps), sigma / n, sigma], 0.05),
    build: ({ sigma, n, reps }) => {
      const se = sigma / Math.sqrt(n);
      return {
        prompt: `${DATA}Tổng thể có σ = ${sigma}. Trong phòng thí nghiệm máy tính, ta rút lặp lại B = ${reps} mẫu độc lập, mỗi mẫu gồm đúng n = ${n} quan sát, để vẽ histogram của ${reps} giá trị X̄.`,
        fig: F([['Mỗi mẫu (cỡ n)', `${n} quan sát → quyết định độ rộng SE`], ['Số lần lặp mô phỏng B', `${reps} mẫu → chỉ làm histogram mượt hơn`], ['SE lý thuyết của X̄', `=${f2(se)}`]]),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn lý thuyết SE(X̄) của mỗi trung bình mẫu là bao nhiêu?', se, '0 2', 'Chỉ dùng cỡ mẫu n, KHÔNG dùng số lần mô phỏng B!',
            [`σ = ${sigma}, cỡ mỗi mẫu n = ${n} (B = ${reps} không nằm trong công thức SE).`, 'Ô đầu và ô cuối.', 'SE(X̄) = σ / √n.', `${sigma} / √${n} = ${f2(se)}`, 'Chỉ phụ thuộc σ và n.'],
            { tol: 0.02, wrongs: [['reps-vs-n', sigma / Math.sqrt(reps), `Chia cho √${reps} (số lần mô phỏng)`, `${reps} là số lần vẽ lại mẫu, không phải số quan sát trong mỗi mẫu!`], ['sd-vs-se', sigma / n, `Chia cho n = ${n}`, 'Phải chia cho √n.']] }),
          pickQ('moreB', 'C', `Nếu giữ nguyên n = ${n} nhưng tăng số lần mô phỏng B từ ${reps} lên 10.000 lần, bề rộng SE của phân phối X̄ thay đổi thế nào?`, [
            [`Không thu hẹp: SE lý thuyết vẫn bằng ${f2(se)}, histogram chỉ mịn hơn quanh giá trị đó`, null, 'Đúng: lặp mô phỏng nhiều lần chỉ giúp nhìn rõ phân phối lấy mẫu, không làm mỗi mẫu n chính xác hơn.'],
            ['Giảm mạnh về gần 0 vì 10.000 rất lớn', 'reps-vs-n', 'Muốn SE giảm phải tăng n trong mỗi mẫu, không phải tăng B.'],
            ['Biến dữ liệu gốc của từng mẫu thành hình chuông', 'clt-changes-pop', 'Phân phối của X̄ mới hình chuông, dữ liệu gốc không đổi.']
          ], '0 1 2', 'So vai trò của n (ô 1) và B (ô 2).',
          [`n = ${n} cố định ⇒ SE = ${f2(se)} cố định.`, 'Cả ba ô.', 'n quyết định độ chính xác của X̄; B quyết định độ mịn của hình mô phỏng.', 'Ngoài đời thực ta thường chỉ thu 1 mẫu cỡ n (B = 1).', 'Đừng bao giờ đưa số vòng lặp Monte Carlo vào mẫu số SE của bài toán thực.', 'Kiểm lại xem n hay B mới là số quan sát.', 'Tách bạch ba lớp (tổng thể — 1 mẫu cỡ n — nhiều mẫu lặp B) xóa sạch nhầm lẫn cốt lõi nhất của Chương 5.'])
        ]
      };
    }
  },
  {
    id: '5.3-S1-c', level: 'S1', context: 'cái gì hóa hình chuông khi tổng thể lệch phải mạnh', structure: 'what-becomes-normal', skills: ['clt-changes-pop', 'sd-vs-se'],
    sample: { mu: 20, sigma: 20, n: 100 },
    draw: drawFrom({ mu: [10, 20, 30], sigma: [10, 20, 30], n: [64, 100] }),
    valid: ({ mu, sigma }) => mu === sigma,
    build: ({ mu, sigma, n }) => {
      const se = sigma / Math.sqrt(n);
      return {
        prompt: `${DATA}Thời gian chờ X của từng khách tuân theo phân phối Mũ lệch phải rất mạnh với μ = ${mu} phút, σ = ${sigma} phút. Thu một mẫu ngẫu nhiên độc lập n = ${n} khách.`,
        fig: T(['Đối tượng', 'Tâm', 'Độ trải', 'Hình dạng khi n = ' + n], [[`Từng khách X trong mẫu`, `${mu}`, `${sigma}`, 'Vẫn lệch phải mạnh như tổng thể'], [`Trung bình mẫu X̄ (qua nhiều mẫu)`, `${mu}`, `=${f2(se)}`, 'Xấp xỉ Chuẩn hình chuông']]),
        steps: [
          numQ('se', 'K', `Sai số chuẩn SE(X̄) với n = ${n} bằng bao nhiêu phút?`, se, '1.2', 'Tính σ / √n.',
            [`σ = ${sigma}, n = ${n}.`, 'Ô Độ trải của X̄.', 'SE = σ / √n.', `${sigma} / ${Math.sqrt(n)} = ${f2(se)} phút`, `Nhỏ hơn σ = ${sigma} đúng ${Math.sqrt(n)} lần.`],
            { unit: 'phút', wrongs: [['sd-vs-se', sigma, `Trả lời σ = ${sigma}`, 'Đó là độ lệch chuẩn của từng khách X.'], ['sd-vs-se', sigma / n, `Chia cho ${n}`, 'Phải chia cho √n.']] }),
          pickQ('shape', 'C', `Nếu vẽ biểu đồ tần số (histogram) của ${n} con số thời gian chờ trong MỘT mẫu vừa thu, hình dạng của nó sẽ thế nào?`, [
            ['Vẫn lệch phải mạnh giống tổng thể Mũ ban đầu (chỉ phân phối của X̄ qua nhiều mẫu mới hình chuông)', null, 'Đúng: CLT nói về phân phối của thống kê X̄, không biến từng điểm dữ liệu X thành Chuẩn!'],
            [`Biến thành hình chuông đối xứng vì n = ${n} > 30`, 'clt-changes-pop', 'Lấy nhiều mẫu hơn từ phân phối lệch chỉ giúp nhìn rõ hình dạng lệch của tổng thể hơn!'],
            [`Tất cả ${n} khách đều chờ đúng ${mu} phút`, 'sd-vs-se', 'Khách lẻ vẫn dao động rộng với σ.']
          ], 'r0 r1', 'Đọc kỹ cột Hình dạng của hàng 1 và hàng 2.',
          [`Hàng 1 (dữ liệu X): lệch phải; Hàng 2 (trung bình X̄): hình chuông.`, 'Hai hàng.', 'CLT áp dụng cho tổng/trung bình X̄, không áp dụng cho từng Xᵢ.', 'Mẫu càng lớn, histogram của dữ liệu X càng giống tổng thể gốc (tức càng rõ đuôi lệch phải!).', 'Nhầm X với X̄ dẫn tới áp sai quy tắc 68–95% cho cá thể.', 'Luôn hỏi trục ngang đang vẽ X hay X̄.', 'Nhớ: mẫu lớn phơi bày đúng hình dạng lệch của X, đồng thời gom X̄ về hình chuông.'])
        ]
      };
    }
  },
  {
    id: '5.3-S2-a', level: 'S2', context: 'tính xác suất trung bình mẫu vượt ngưỡng bằng CLT', structure: 'clt-tail-prob', skills: ['sd-vs-se', 'clt-changes-pop'],
    sample: { mu: 100, sigma: 20, n: 25, c: 108 },
    draw: drawFrom({ mu: [100], sigma: [15, 20], n: [25, 36], c: [105, 108] }),
    valid: ({ mu, sigma, n, c }) => { const se = sigma / Math.sqrt(n); const z = (c - mu) / se; return z >= 1 && z <= 3 && apart([1 - normalCDF(z, 0, 1), 1 - normalCDF((c - mu) / sigma, 0, 1), normalCDF(z, 0, 1)], 0.04); },
    build: ({ mu, sigma, n, c }) => {
      const se = sigma / Math.sqrt(n); const z = (c - mu) / se; const ans = 1 - normalCDF(z, 0, 1);
      const wrongIndiv = 1 - normalCDF((c - mu) / sigma, 0, 1);
      return {
        prompt: `${DATA} Khối lượng kiện hàng có μ = ${mu} kg, σ = ${sigma} kg (gần đối xứng). Một xe chở n = ${n} kiện độc lập; xe quá tải nếu trung bình X̄ > ${c} kg.`,
        fig: F([['SE(X̄) = σ/√n', `=${f2(se)} kg`], ['Điểm Z = (c − μ)/SE', `=${f2(z)}`], [`P(X̄ > ${c})`, `=${f4(ans)}`]]),
        steps: [
          numQ('z', 'K', `Chuẩn hóa ngưỡng trung bình ${c} kg theo SE(X̄) ra điểm Z bằng bao nhiêu?`, z, '0 1', 'Chia (c − μ) cho SE = σ/√n (không chia cho σ).',
            [`SE = ${sigma}/√${n} = ${f2(se)}; c − μ = ${c - mu}.`, 'Hai ô đầu.', 'Z = (X̄ − μ) / (σ/√n).', `(${c} − ${mu}) / ${f2(se)} = ${f2(z)}`, `Lớn hơn nhiều so với (${c}−${mu})/${sigma} = ${f2((c - mu) / sigma)}.`],
            { tol: 0.02, wrongs: [['sd-vs-se', (c - mu) / sigma, `Chia cho σ = ${sigma} thay vì SE`, 'Đề hỏi trung bình của n kiện hàng, phải chia cho SE = σ/√n!'], ['sd-vs-se', (c - mu) / (sigma / n), 'Chia cho σ/n', 'SE dùng √n, không phải n.']] }),
          numQ('prob', 'K', `Xác suất xe quá tải P(X̄ > ${c}) xấp xỉ bao nhiêu?`, ans, '1 2', 'Lấy diện tích đuôi phải 1 − Φ(Z).',
            [`Z = ${f2(z)}.`, 'Hai ô cuối.', 'P(X̄ > c) ≈ 1 − Φ(Z).', `1 − Φ(${f2(z)}) = ${f4(ans)}`, 'Rất nhỏ vì nhiều kiện bù trừ nhau.', 'Một kiện lẻ dễ vượt ngưỡng, nhưng trung bình 25–36 kiện vượt ngưỡng lại hiếm hơn rất nhiều nhờ SE thu hẹp.'],
            { pct: true, tol: 0.002, wrongs: [['sd-vs-se', wrongIndiv, 'Tính xác suất của 1 kiện đơn lẻ', '1 kiện dao động với σ, còn trung bình n kiện dao động với SE nhỏ hơn nhiều.'], ['clt-changes-pop', 1 - ans, 'Lấy đuôi trái Φ(Z)', 'Quá tải là X̄ > c (đuôi phải).']] })
        ]
      };
    }
  },
  {
    id: '5.3-S2-b', level: 'S2', context: 'tìm cỡ mẫu n cần thiết để đạt sai số chuẩn mục tiêu', structure: 'solve-n-for-se', skills: ['sd-vs-se', 'reps-vs-n'],
    sample: { sigma: 12, target: 2 },
    draw: drawFrom({ sigma: [12, 16, 20, 24], target: [2, 4] }),
    valid: ({ sigma, target }) => Number.isInteger(sigma / target) && sigma / target >= 3 && apart([(sigma / target) ** 2, sigma / target], 3),
    build: ({ sigma, target }) => {
      const nNeed = (sigma / target) ** 2;
      return {
        prompt: `${DATA}Phép đo độc lập có độ lệch chuẩn σ = ${sigma} ms. Cần chọn cỡ mẫu n bằng bao nhiêu để sai số chuẩn SE(X̄) giảm xuống còn đúng ${target} ms?`,
        fig: F([['Hiện tại (1 lần đo)', `σ = ${sigma} ms`], ['Mục tiêu SE(X̄)', `${target} ms`], ['Tỷ số √n = σ / SE', `=${sigma / target}`], ['Cỡ mẫu cần n = (σ/SE)²', `=${nNeed}`]]),
        steps: [
          numQ('n', 'K', 'Cỡ mẫu n cần thu thập là bao nhiêu quan sát độc lập?', nNeed, '2 3', 'Từ σ/√n = SE suy ra √n = σ/SE rồi BÌNH PHƯƠNG lên!',
            [`σ = ${sigma}, SE = ${target} ⇒ √n = ${sigma / target}.`, 'Hai ô cuối.', 'n = (σ / SE)².', `(${sigma} / ${target})² = ${nNeed}`, `Kiểm lại: ${sigma}/√${nNeed} = ${target} ms.`, 'Vì √n tăng chậm nên muốn SE nhỏ đi k lần phải chấp nhận thu gấp k² lần mẫu.'],
            { unit: 'quan sát', wrongs: [['sd-vs-se', sigma / target, `Quên bình phương, trả lời ${sigma / target}`, `${sigma / target} mới là √n, phải bình phương thành n.`], ['reps-vs-n', target, 'Trả lời luôn giá trị SE', 'Đề hỏi cỡ mẫu n.']] })
        ]
      };
    }
  },
  {
    id: '5.3-S2-c', level: 'S2', context: 'cảnh báo ngộ nhận quy tắc cứng n ≥ 30 cho phân phối cực lệch', structure: 'n30-myth-check', skills: ['clt-changes-pop', 'dependent-se', 'sd-vs-se'],
    sample: { sigma: 60, n: 36 },
    draw: drawFrom({ sigma: [30, 60, 90], n: [36, 49] }),
    valid: () => true,
    build: ({ sigma, n }) => {
      const se = sigma / Math.sqrt(n);
      return {
        prompt: `${DATA}Chi tiêu mỗi đơn hàng cực lệch phải (99% đơn ~50 nghìn, nhưng vài đơn sỉ tới 50 triệu; σ = ${sigma} nghìn). Lấy mẫu độc lập n = ${n} đơn.`,
        fig: F([['Công thức SE = σ/√n', `=${f2(se)} nghìn (vẫn đúng nếu độc lập, σ hữu hạn)`], ['Hình dạng X̄ ở n = ' + n, 'Vẫn còn lệch phải rõ do đuôi cực nặng, n ≥ 30 chưa đủ cân đối!']]),
        steps: [
          numQ('se', 'K', 'Nếu các đơn độc lập và σ hữu hạn, SE(X̄) vẫn bằng bao nhiêu nghìn đồng?', se, '0', 'Công thức Var(X̄) = σ²/n không cần phân phối Chuẩn, chỉ cần độc lập và σ hữu hạn.',
            [`σ = ${sigma}, n = ${n}.`, 'Ô đầu.', 'SE = σ / √n.', `${sigma} / ${Math.sqrt(n)} = ${f2(se)}`, 'Đúng về mặt phương sai.'],
            { unit: 'nghìn', wrongs: [['sd-vs-se', sigma / n, 'Chia cho n', 'Phải chia cho √n.']] }),
          pickQ('clt', 'C', `Vì n = ${n} > 30, có đảm bảo 100% phân phối của X̄ đã đối xứng hoàn hảo như N(μ, SE²) không?`, [
            ['Không: “n ≥ 30” chỉ là mẹo kinh nghiệm cho phân phối lệch vừa; dữ liệu có đuôi cực nặng cần n lớn hơn nhiều để X̄ hết lệch', null, 'Đúng: tốc độ hội tụ CLT phụ thuộc mạnh vào độ lệch (skewness) của tổng thể gốc.'],
            ['Có: định lý toán học chứng minh cứ n ≥ 30 là mọi phân phối đều thành Chuẩn chính xác', 'clt-changes-pop', 'Không có định lý toán học nào đặt mốc cố định 30 cho mọi phân phối!'],
            ['Chỉ cần n ≥ 30 thì kể cả các đơn lặp lại phụ thuộc dương của cùng 1 khách vẫn dùng thẳng SE = σ/√n', 'dependent-se', 'CLT và công thức SE = σ/√n đều đòi hỏi độc lập; n > 30 không xóa được tự tương quan!']
          ], '0 1', 'Tách riêng hai điều: công thức SE (khi độc lập) và hình dạng Chuẩn ở n = 30.',
          [`SE đúng với mọi n (khi i.i.d.); hình chuông ở n = ${n} còn tùy độ lệch.`, 'Cả hai ô.', 'Mốc 30 không phải phép màu vạn năng.', `Một đơn 50 triệu rơi vào mẫu ${n} đơn vẫn kéo X̄ nhảy vọt tạo đuôi phải.`, 'Với dữ liệu đuôi nặng nên kiểm tra bootstrap hoặc tăng n lớn hơn nhiều.', 'Vẽ mô phỏng lấy mẫu để kiểm độ lệch thực của X̄.', 'Hiểu điều kiện hội tụ của CLT giúp không áp dụng máy móc con số 30 cho dữ liệu tài chính/thương mại đuôi dài.'])
        ]
      };
    }
  },
  {
    id: '5.3-S3-a', level: 'S3', transfer: true, context: 'chuỗi đo độ trễ liên tiếp cách nhau 10 mili-giây bị tự tương quan', structure: 'autocorrelated-latency', skills: ['dependent-se', 'sd-vs-se', 'clt-changes-pop'],
    sample: { sigma: 12, n: 36 },
    draw: drawFrom({ sigma: [12, 18, 24], n: [36, 64] }),
    valid: () => true,
    build: ({ sigma, n }) => {
      const naiveSe = sigma / Math.sqrt(n);
      return {
        prompt: `${DATA}Khi máy chủ đang nghẽn, kỹ sư ghi n = ${n} phép đo liên tiếp trong cùng 1 giây (các phép đo sát nhau nên phụ thuộc dương rất mạnh, Cov > 0). Biết σ = ${sigma} ms.`,
        fig: F([['Nếu giả định độc lập: σ/√n (ms)', `=${f2(naiveSe)}`], ['Thực tế chuỗi phụ thuộc dương', 'Var(X̄) = σ²/n + các số hạng Cov > 0 ⇒ SE thật >> σ/√n']]),
        steps: [
          numQ('naive', 'K', 'Nếu tính ngây thơ theo công thức độc lập σ/√n thì ra bao nhiêu ms?', naiveSe, '0', 'Tính σ / √n để thấy con số bị đánh giá thấp.',
            [`σ = ${sigma}, n = ${n}.`, 'Ô đầu.', 'σ / √n.', `${sigma} / ${Math.sqrt(n)} = ${f2(naiveSe)} ms`, 'Con số này nhỏ giả tạo khi dữ liệu dính chùm.'],
            { unit: 'ms', wrongs: [['sd-vs-se', sigma / n, 'Chia cho n', 'Công thức độc lập chia cho √n.']] }),
          pickQ('real', 'T', `Vì ${n} phép đo nằm sát nhau trong cùng một đợt nghẽn 1 giây, sai số chuẩn thực tế của X̄ so với σ/√n sẽ thế nào?`, [
            [`Lớn hơn nhiều so với ${f2(naiveSe)} ms vì phụ thuộc dương cộng thêm hiệp phương sai; cần lấy mẫu thưa cách quãng qua nhiều thời điểm`, null, `Đúng: ${n} lần đo sát nhau trong 1 cơn nghẽn gần giống lặp lại 1 thông tin cũ!`],
            [`Đúng bằng ${f2(naiveSe)} ms vì n = ${n} > 30 nên CLT tự khử phụ thuộc`, 'clt-changes-pop', 'CLT chuẩn đòi hỏi tính độc lập; n > 30 không xóa được tự tương quan.'],
            [`Nhỏ hơn ${f2(naiveSe)} ms vì các số đo gần nhau nên ít biến động`, 'dependent-se', 'Các số trong 1 mẫu giống nhau làm s mẫu nhỏ giả tạo, nhưng giữa các đợt đo khác nhau X̄ lại nhảy rất rộng!']
          ], '0 1', `${n} phép đo trong cùng 1 giây cung cấp bao nhiêu thông tin độc lập?`,
          ['Cov(Xᵢ, Xⱼ) > 0 làm Var(X̄) tăng mạnh.', 'Cả hai ô.', 'Cỡ mẫu hiệu dụng (effective sample size) nhỏ hơn nhiều so với n.', 'Đó là bẫy kinh điển trong giám sát chuỗi thời gian (time-series).', 'Giải pháp: lấy mẫu cách quãng đủ xa hoặc gom theo block/phiên độc lập.', 'Kiểm tự tương quan trước khi dùng σ/√n.', 'Kiểm tra tính độc lập của dữ liệu quan trọng không kém việc đếm số dòng n.'])
        ]
      };
    }
  },
  {
    id: '5.3-S3-b', level: 'S3', transfer: true, context: 'so sánh biến động của tổng S_n và của trung bình X̄ khi n tăng', structure: 'sum-vs-mean-spread', skills: ['sd-vs-se', 'clt-changes-pop'],
    sample: { sigma: 10, n: 25 },
    draw: drawFrom({ sigma: [6, 10, 12], n: [16, 25, 36] }),
    valid: ({ sigma, n }) => apart([sigma / Math.sqrt(n), sigma * Math.sqrt(n), sigma, sigma * n], 1),
    build: ({ sigma, n }) => {
      const seMean = sigma / Math.sqrt(n); const sdSum = sigma * Math.sqrt(n);
      return {
        prompt: `${DATA}Mỗi ngày doanh thu dao động độc lập với độ lệch chuẩn σ = ${sigma} triệu. Xét n = ${n} ngày: so sánh độ lệch chuẩn của TỔNG doanh thu Sₙ = X₁ + … + Xₙ với TRUNG BÌNH ngày X̄ = Sₙ / n.`,
        fig: T(['Đại lượng', 'Công thức độ trải', `Giá trị ở n = ${n} (triệu)`], [['Trung bình ngày X̄', 'σ / √n (co hẹp khi n ↑)', `=${f2(seMean)}`], ['Tổng n ngày Sₙ', 'σ · √n (mở rộng khi n ↑)', `=${f2(sdSum)}`]]),
        steps: [
          numQ('sds', 'K', `Độ lệch chuẩn của TỔNG doanh thu ${n} ngày SD(Sₙ) bằng bao nhiêu triệu?`, sdSum, 'r1', 'Var(Sₙ) = n·σ² ⇒ SD(Sₙ) = σ·√n.',
            [`σ = ${sigma}, √${n} = ${Math.sqrt(n)}.`, 'Hàng Tổng n ngày.', 'SD(X₁ + … + Xₙ) = √(n·σ²) = σ·√n.', `${sigma} × ${Math.sqrt(n)} = ${f2(sdSum)} triệu`, `Nhỏ hơn ${n}×${sigma} = ${n * sigma} triệu nhờ bù trừ âm dương.`],
            { unit: 'triệu', wrongs: [['sd-vs-se', seMean, 'Chia cho √n thay vì nhân √n', 'Chia √n là của trung bình X̄; còn TỔNG Sₙ có độ lệch chuẩn tăng theo √n!'], ['sd-vs-se', sigma * n, 'Nhân thẳng với n', 'Chỉ phương sai mới nhân n; độ lệch chuẩn nhân √n.']] }),
          pickQ('contrast', 'C', 'Khi số ngày n tăng lên, cặp xu hướng nào mô tả đúng Luật số lớn và tổng tích lũy?', [
            ['Trung bình ngày X̄ ngày càng chụm sát μ (theo σ/√n), còn tổng tích lũy Sₙ ngày càng tản rộng theo giá trị tuyệt đối (theo σ·√n)', null, 'Đúng: trung bình ổn định dần nhưng sai số tổng cộng tích lũy rộng ra theo √n!'],
            ['Cả tổng Sₙ lẫn trung bình X̄ đều có độ lệch chuẩn tiến về 0 khi n lớn', 'clt-changes-pop', 'Nhiều người lầm tưởng Luật số lớn làm chênh lệch tuyệt đối của tổng tiến về 0 — đó là ngộ nhận con bạc!'],
            ['Cả hai đều không đổi bằng σ', 'sd-vs-se', 'Một cái chia √n, một cái nhân √n.']
          ], 'r0 r1', 'So hai dòng công thức σ/√n và σ·√n.',
          [`SE(X̄) = ${f2(seMean)} giảm; SD(Sₙ) = ${f2(sdSum)} tăng.`, 'Hai hàng.', 'Chia Sₙ cho n biến σ·√n thành (σ·√n)/n = σ/√n.', 'Dự báo tổng ngân sách cả năm có biên sai số tuyệt đối rộng hơn 1 ngày √365 ≈ 19,1 lần!', 'Nhưng sai số tính trên trung bình mỗi ngày lại nhỏ đi 19,1 lần.', 'Kiểm đơn vị triệu đồng ở cả hai.', 'Phân biệt độ biến động của TỔNG (σ√n) và TRUNG BÌNH (σ/√n) rất sống còn trong dự báo tài chính và tải hệ thống.'])
        ]
      };
    }
  },
  {
    id: '5.3-S3-c', level: 'S3', transfer: true, context: 'chọn ngân sách đo thử nghiệm theo lợi ích giảm dần của √n', structure: 'diminishing-returns-n', skills: ['sd-vs-se', 'reps-vs-n'],
    sample: { sigma: 20 },
    draw: drawFrom({ sigma: [12, 20, 40] }),
    valid: () => true,
    build: ({ sigma }) => {
      const se4 = sigma / 2; const se16 = sigma / 4; const se64 = sigma / 8;
      return {
        prompt: `${DATA}Mỗi phép đo độc lập tốn 1 triệu đồng (σ = ${sigma}). Xét hai bước nâng cấp: Bước 1 tăng n từ 4 lên 16 (+12 triệu); Bước 2 tăng n từ 16 lên 64 (+48 triệu).`,
        fig: T(['Mốc cỡ mẫu', 'Chi phí (triệu)', 'SE = σ/√n'], [['n = 4', 4, f2(se4)], ['n = 16 (+12 tr)', 16, `=${f2(se16)}`], ['n = 64 (+48 tr)', 64, `=${f2(se64)}`]]),
        steps: [
          numQ('drop2', 'K', 'Ở Bước 2 (tốn thêm 48 triệu để tăng n từ 16 lên 64), SE giảm được bao nhiêu đơn vị (lấy SE₁₆ − SE₆₄)?', se16 - se64, 'r1 r2', 'Tính σ/4 − σ/8.',
            [`SE(16) = ${f2(se16)}, SE(64) = ${f2(se64)}.`, 'Hai hàng cuối.', 'Mức giảm = SE(16) − SE(64).', `${f2(se16)} − ${f2(se64)} = ${f2(se16 - se64)}`, `Tốn gấp 4 lần tiền (+48 tr vs +12 tr) nhưng mức giảm tuyệt đối chỉ bằng một nửa Bước 1 (${f2(se4 - se16)})!`],
            { tol: 0.02, wrongs: [['sd-vs-se', se64, 'Trả lời SE(64)', 'Đề hỏi mức giảm SE(16) − SE(64).'], ['reps-vs-n', (se4 - se16) * 4, 'Nghĩ bỏ gấp 4 tiền thì SE giảm gấp 4', 'Hàm 1/√n có lợi ích cận biên giảm dần rất nhanh.']] }),
          pickQ('plan', 'T', 'Bài học quản trị thực tế từ đường cong SE = σ/√n là gì?', [
            ['Những mẫu đầu tiên giảm SE cực mạnh; về sau mỗi bước giảm thêm một nửa SE đòi hỏi chi phí gấp 4 lần nên phải cân đối với ngưỡng độ chính xác thực sự cần', null, 'Đúng: lợi ích giảm dần theo 1/√n là cơ sở để chốt cỡ mẫu tối ưu thay vì đo vô hạn.'],
            ['Nên luôn thu mẫu càng nhiều càng tốt không cần tính trước vì SE giảm tuyến tính theo chi phí', 'sd-vs-se', 'SE giảm theo 1/√n, không giảm tuyến tính!'],
            ['Thay vì đo thêm mẫu thật, chỉ cần chạy lặp lại mô phỏng máy tính 10.000 lần trên 4 mẫu cũ', 'reps-vs-n', 'Lặp lại/bootstrap trên 4 mẫu cũ không tạo thêm thông tin mới từ tổng thể để giảm SE thật.']
          ], 'c1 c2', 'So cột Chi phí tăng thêm với cột SE giảm được.',
          [`+12 tr giảm ${f2(se4 - se16)}; +48 tr chỉ giảm thêm ${f2(se16 - se64)}.`, 'Ba hàng.', 'Hiệu suất biên của cỡ mẫu giảm mạnh theo √n.', 'Nếu muốn giảm SE hiệu quả hơn, có thể cải tiến thiết bị đo để giảm chính tử số σ (hoặc dùng ghép cặp)!', 'Không dùng bootstrap/mô phỏng giả vờ tăng n.', 'Kiểm tỷ số chi phí 4:1 cho mỗi lần chia đôi SE.', 'Kết hợp giảm tử số σ (cải tiến phép đo) với chọn mẫu số √n vừa đủ là chiến lược tối ưu trong thực nghiệm.'])
        ]
      };
    }
  },
  {
    id: '5.3-F-a', level: 'F', context: 'tính nhanh SE = σ / √n', structure: 'base-se-formula', skills: ['sd-vs-se', 'unsure'],
    sample: { sigma: 15, n: 25 },
    draw: drawFrom({ sigma: [12, 15, 18, 24], n: [9, 16, 25, 36] }),
    valid: ({ sigma, n }) => apart([sigma / Math.sqrt(n), sigma / n, sigma], 0.2),
    build: ({ sigma, n }) => ({
      prompt: `${DATA}Tổng thể có độ lệch chuẩn σ = ${sigma}. Lấy mẫu ngẫu nhiên độc lập cỡ n = ${n}.`,
      fig: F([['σ và √n', `σ = ${sigma}, √${n} =${Math.sqrt(n)}`], ['SE(X̄) = σ / √n', `=${f2(sigma / Math.sqrt(n))}`]]),
      steps: [numQ('se', 'K', 'Sai số chuẩn SE(X̄) bằng bao nhiêu?', sigma / Math.sqrt(n), '0 1', 'Chia σ cho √n.',
        [`σ = ${sigma}, √${n} = ${Math.sqrt(n)}.`, 'Hai ô.', 'SE = σ / √n.', `${sigma} / ${Math.sqrt(n)} = ${f2(sigma / Math.sqrt(n))}`, 'Nhỏ hơn σ.', 'Luôn lấy căn bậc hai của n dưới mẫu số khi tính sai số chuẩn.'],
        { tol: 0.02, wrongs: [['sd-vs-se', sigma / n, 'Chia cho n thay vì √n', 'Phải lấy căn bậc hai của n.']] })]
    })
  },
  {
    id: '5.3-F-b', level: 'F', context: 'tách số quan sát trong mẫu và số lần vẽ biểu đồ', structure: 'base-n-vs-b', skills: ['reps-vs-n', 'unsure'],
    sample: { n: 16, b: 500 },
    draw: drawFrom({ n: [9, 16, 25, 36], b: [200, 500] }),
    valid: () => true,
    build: ({ n, b }) => ({
      prompt: `${DATA}Mỗi lần thí nghiệm cân đúng ${n} gói hàng rồi tính 1 trung bình X̄. Máy tính lặp lại thí nghiệm đó ${b} lần (σ = 12 g).`,
      fig: F([['Số gói trong 1 mẫu (n)', n], ['Số lần lặp thí nghiệm', b], ['SE(X̄) = 12 / √n', `=${f2(12 / Math.sqrt(n))} g`]]),
      steps: [numQ('se', 'K', 'SE(X̄) bằng bao nhiêu gam?', 12 / Math.sqrt(n), '0 2', 'Dùng n (số gói trong 1 mẫu), không dùng số lần lặp!',
        [`n = ${n} ⇒ √n = ${Math.sqrt(n)}.`, 'Ô 1 và ô 3.', 'SE = 12 / √n.', `12 / ${Math.sqrt(n)} = ${f2(12 / Math.sqrt(n))} g`, `Con số ${b} không xuất hiện trong công thức.`, 'Cỡ mẫu n là số quan sát hợp thành MỘT giá trị trung bình X̄.'],
        { tol: 0.02, unit: 'g', wrongs: [['reps-vs-n', 12 / Math.sqrt(b), `Chia 12 cho √${b}`, `${b} là số lần lặp thí nghiệm, không phải cỡ mẫu n.`]] })]
    })
  },
  {
    id: '5.3-F-c', level: 'F', context: 'kỳ vọng của trung bình mẫu luôn bằng μ', structure: 'base-mean-xbar', skills: ['clt-changes-pop', 'unsure'],
    sample: { mu: 60, n: 16 },
    draw: drawFrom({ mu: [45, 60, 75, 90], n: [16, 64] }),
    valid: () => true,
    build: ({ mu, n }) => ({
      prompt: `${DATA}Tổng thể có trung bình μ = ${mu} ms. Lấy mẫu ngẫu nhiên cỡ n = ${n}.`,
      fig: F([['Trung bình tổng thể μ', `${mu} ms`], ['Kỳ vọng E(X̄)', `=${mu} ms`]]),
      steps: [numQ('ex', 'K', 'Kỳ vọng của trung bình mẫu E(X̄) bằng bao nhiêu ms?', mu, '0 1', 'E(X̄) luôn bằng đúng μ với mọi cỡ mẫu n.',
        [`μ = ${mu} ms.`, 'Hai ô.', 'E(X̄) = μ.', `${mu} ms`, 'Không chia cho n hay √n.', 'Tăng cỡ mẫu n làm SE co hẹp quanh μ, còn tâm E(X̄) luôn đứng yên tại μ.'],
        { unit: 'ms', wrongs: [['clt-changes-pop', mu / Math.sqrt(n), 'Chia μ cho √n', 'Chỉ độ lệch chuẩn mới chia √n; kỳ vọng E(X̄) giữ nguyên bằng μ!']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'sd-vs-se': {
    title: 'Độ lệch chuẩn σ (1 cá thể X) vs Sai số chuẩn SE (trung bình X̄)', cases: [
      { name: 'Một quan sát X', fig: F([['Độ trải σ', '12 ms (không đổi khi tăng n)']]), hl: '0', text: 'Mô tả sự khác biệt giữa từng cá thể trong tổng thể.' },
      { name: 'Trung bình X̄ (n = 64)', fig: F([['SE = σ / √n', '12 / 8 = 1,5 ms']]), hl: '0', text: 'Mô tả sự dao động của trung bình mẫu quanh μ.' }],
    ask: 'Đề đang hỏi độ biến động của 1 cá thể X hay của trung bình mẫu X̄?'
  },
  'reps-vs-n': {
    title: 'Cỡ mẫu n vs Số lần mô phỏng B', cases: [
      { name: 'Tăng n (16 → 64)', fig: F([['Mỗi X̄ gộp nhiều điểm hơn', 'SE giảm từ 3 xuống 1,5']]), hl: '0', text: 'Thu hẹp thật sự sai số chuẩn.' },
      { name: 'Tăng B (100 → 1.000)', fig: F([['Vẽ nhiều mẫu cùng cỡ n = 16', 'SE vẫn bằng 3!']]), hl: '0', text: 'Chỉ làm biểu đồ mô phỏng mịn hơn.' }],
    ask: 'Con số nào là số quan sát tạo nên MỘT giá trị X̄?'
  },
  'clt-changes-pop': {
    title: 'Dữ liệu trong 1 mẫu vs Phân phối của X̄', cases: [
      { name: '100 điểm X trong 1 mẫu', fig: F([['Vẽ từng Xᵢ', 'Vẫn lệch phải y như tổng thể gốc']]), hl: '0', text: 'Tăng n không biến tổng thể lệch thành hình chuông.' },
      { name: 'Các trung bình X̄', fig: F([['Vẽ X̄ qua nhiều mẫu', 'Co hẹp và tiến về hình chuông']]), hl: '0', text: 'CLT mô tả phân phối lấy mẫu của X̄ (khi độc lập).' }],
    ask: 'Biểu đồ đang vẽ từng điểm X hay vẽ trung bình mẫu X̄, và các điểm có độc lập không?'
  }
};
contrasts['dependent-se'] = contrasts['clt-changes-pop'];
contrasts.default = contrasts['sd-vs-se'];
