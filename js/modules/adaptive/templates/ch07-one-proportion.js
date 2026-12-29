/** Bài 7.4 · Kiểm định một tỷ lệ: SE₀ = √[p₀(1−p₀)/n] (dùng p₀ dưới H₀!), quy tắc mẫu nhỏ np₀ < 5 dùng nhị thức chính xác và độc lập giữa các lần thử. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { B, D, F, T } from '../../visual-lens/examples.js';
import { binomialPMF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'se-uses-phat-not-p0': { dim: 'K', label: 'Dùng p̂(1−p̂)/n của mẫu (như KTC) thay vì p₀(1−p₀)/n dưới H₀ khi tính SE₀ và z' },
  'use-z-on-small-np': { dim: 'C', label: 'Áp dụng xấp xỉ Chuẩn z khi np₀ < 5 (hoặc n(1−p₀) < 5) thay vì kiểm định nhị thức chính xác' },
  'two-sided-vs-one': { dim: 'K', label: 'Tính sai hướng đuôi hoặc quên nhân đôi ở p-value hai phía' },
  'ignore-independence': { dim: 'T', label: 'Bỏ qua giả định độc lập (nhiều lỗi phát sinh từ cùng một sự cố) hoặc nhầm cỡ mẫu nhỏ với chứng minh H₀' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '7.4-S1-a', level: 'S1', context: 'kiểm định một tỷ lệ mẫu lớn (np₀ ≥ 10) với SE₀ dùng p₀', structure: 'large-n-z-p0', skills: ['se-uses-phat-not-p0', 'two-sided-vs-one'],
    sample: { n: 400, k: 96, p0Pct: 20 },
    draw: drawFrom({ n: [400, 500], p0Pct: [20, 25], k: [96, 112, 145] }),
    valid: ({ n, p0Pct, k }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      if (n * p0 < 10 || n * (1 - p0) < 10 || Math.abs(phat - p0) < 0.025) return false;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const seHat = Math.sqrt((phat * (1 - phat)) / n);
      const z = (phat - p0) / se0; const zWrong = (phat - p0) / seHat;
      return Math.abs(z) >= 1.5 && apart([phat, se0, seHat, z, zWrong], 0.001);
    },
    build: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const seHat = Math.sqrt((phat * (1 - phat)) / n);
      const z = (phat - p0) / se0; const zWrong = (phat - p0) / seHat;
      return {
        prompt: `${DATA}Cam kết cũ p₀ = ${p0Pct}% (H₁: p > ${p0Pct}%). Lấy n = ${n} quan sát độc lập thấy ${k} trường hợp (p̂ = ${pc(phat)}). Biết np₀ = ${Math.round(n * p0)} ≥ 10, dùng kiểm định z một tỷ lệ.`,
        fig: T(['Thông số', 'Giá trị'], [['p₀ (theo H₀)', num(p0, 2)], ['p̂ = k/n', `=${num(phat, 4)}`], ['SE₀ = √(p₀(1−p₀)/n)', `=${num(se0, 5)}`], ['z = (p̂ − p₀)/SE₀', `=${num(z, 3)}`]]),
        steps: [
          numQ('phat', 'K', 'Tỷ lệ mẫu quan sát p̂ = k/n (dạng thập phân từ 0 đến 1) bằng bao nhiêu?', phat, 'r1', 'Lấy k chia n.',
            [`k = ${k}, n = ${n}.`, 'Hàng 2.', `${k}/${n} = ${num(phat, 4)}.`, `Cao hơn mốc ${num(p0, 2)}.`, 'Phải dùng trong tử số (p̂ − p₀), KHÔNG dùng p̂ cho SE₀ kiểm định!'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', p0, 'Lấy luôn p₀', 'p₀ là giá trị giả thiết H₀, mẫu quan sát là k/n.']] }),
          numQ('se0', 'K', 'Tính sai số chuẩn dưới H₀: SE₀ = √[p₀(1−p₀)/n].', se0, 'r0 r2', 'Kiểm định đánh giá độ hiếm NẾU H₀ đúng nên mẫu số dùng p₀, không dùng p̂!',
            [`p₀ = ${num(p0, 2)}, n = ${n}.`, 'Hàng 1 và 3.', `√[${num(p0, 2)}×${num(1 - p0, 2)}/${n}].`, `${num(se0, 5)}.`, 'Khác với SE của KTC dùng p̂.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', seHat, 'Dùng p̂(1−p̂)/n thay cho p₀(1−p₀)/n', `KTC mới dùng p̂; trong kiểm định giả thuyết ta đang đứng dưới giả thiết H₀ nên PHẢI dùng p₀ = ${num(p0, 2)} để tính SE₀!`]] }),
          numQ('z', 'K', 'Thống kê kiểm định z = (p̂ − p₀)/SE₀ bằng bao nhiêu?', z, 'r3', 'Chia hiệu (p̂ − p₀) cho SE₀.',
            [`p̂ − p₀ = ${num(phat - p0, 4)}, SE₀ = ${num(se0, 5)}.`, 'Hàng cuối.', `z = ${num(z, 3)}.`, 'Tính được p-value đuôi phải từ phân phối chuẩn.', 'Xác nhận hướng > phù hợp H₁.', 'Thống kê z đặt trên phân phối chuẩn hóa từ giả thiết H₀.'],
            { tol: 1e-2, wrongs: [['se-uses-phat-not-p0', zWrong, 'Chia cho SE tính theo p̂', 'Mẫu số của thống kê z kiểm định một tỷ lệ là SE₀ theo p₀!']] })
        ]
      };
    }
  },
  {
    id: '7.4-S1-b', level: 'S1', context: 'cỡ mẫu nhỏ 20 request có 5 lỗi (np₀ = 2 < 5) bắt buộc dùng nhị thức chính xác', structure: 'small-n-exact-binom', skills: ['use-z-on-small-np', 'two-sided-vs-one', 'ignore-independence'],
    sample: { n: 20, k: 5, p0: 0.1 },
    draw: drawFrom({ n: [15, 20], k: [4, 5], p0: [0.1] }),
    valid: ({ n, k }) => k === 5 && (n === 15 || n === 20),
    build: ({ n, k, p0 }) => {
      const exp = n * p0;
      const pExact = Array.from({ length: n - k + 1 }, (_, i) => binomialPMF(k + i, n, p0)).reduce((s, v) => s + v, 0);
      const cols = [...Array.from({ length: k }, (_, x) => [String(x), Number(binomialPMF(x, n, p0).toFixed(4))]), [`≥${k}`, Number(pExact.toFixed(4))]];
      return {
        prompt: `${DATA}Ghi nhận ${k} lỗi trong ${n} request độc lập. Cam kết H₀: p ≤ ${num(p0, 1)}, H₁: p > ${num(p0, 1)} (α = 0,05). Tính kỳ vọng np₀ và p-value nhị thức chính xác.`,
        fig: T(['Chỉ số', 'Giá trị'], [['Kỳ vọng np₀', `=${num(exp, 1)}`], [`Đuôi nhị thức P(X ≥ ${k} | B(${n}; ${num(p0, 1)}))`, `=${num(pExact, 4)}`]]),
        steps: [
          numQ('exp', 'K', 'Số lỗi kỳ vọng np₀ dưới biên H₀ (p₀ = 0,1) bằng bao nhiêu?', exp, 'r0', 'Nhân n với p₀.',
            [`n = ${n}, p₀ = ${num(p0, 1)}.`, 'Hàng kỳ vọng.', `${n} × ${num(p0, 1)} = ${num(exp, 1)}.`, 'Nhỏ hơn 5 rất rõ!', 'Dẫn tới bước kiểm điều kiện xấp xỉ z.'],
            { unit: 'lỗi', tol: 1e-3, wrongs: [['se-uses-phat-not-p0', k, 'Lấy số quan sát k', 'Số kỳ vọng dưới H₀ là np₀ = ' + exp + ', không phải k quan sát.']] }),
          pickQ('method', 'C', `Vì np₀ = ${exp} < 5, ta CÓ NÊN dùng công thức xấp xỉ Chuẩn z không?`, [
            ['Không: vi phạm điều kiện mẫu lớn (np₀ ≥ 5 hay 10); phải cộng trực tiếp xác suất nhị thức B(n, p₀)', null, 'Đúng: dùng phân phối nhị thức chính xác khi np₀ nhỏ.'],
            ['Vẫn dùng z bình thường vì 20 quan sát cũng tạm đủ rồi', 'use-z-on-small-np', 'Với p₀ = 0,1 lệch hẳn về 0, phân phối nhị thức lệch phải rất mạnh; đường cong chuẩn cho p-value sai lệch!'],
            ['Nếu 5 lỗi đó cùng phát sinh từ 1 lần đứt mạng thì càng nên gộp chung vào phân phối nhị thức', 'ignore-independence', 'Nếu lỗi chùm từ cùng 1 sự cố thì các request KHÔNG độc lập, mô hình nhị thức cũng sai!']
          ], 'r0', 'Kiểm tra hai điều kiện: np₀ ≥ 5 và tính độc lập.',
          [`np₀ = ${exp} < 5.`, 'Hàng trên.', 'Bắt buộc dùng nhị thức chính xác khi np₀ nhỏ.', `Với n = ${n}, p₀ = ${num(p0, 1)} thì xấp xỉ chuẩn đánh giá lệch hẳn vùng đuôi.`, 'Đồng thời phải kiểm tra xem 5 lỗi đó có độc lập không.', 'Kiểm điều kiện np₀.', 'Đừng áp dụng công thức z máy móc mà quên kiểm điều kiện np₀ và n(1 − p₀).']),
          numQ('pval', 'K', `Tính p-value nhị thức chính xác P(X ≥ ${k} | B(${n}; ${num(p0, 1)})).`, pExact, 'r1', `Cộng xác suất các giá trị từ ${k} đến ${n} của phân phối B(${n}; ${num(p0, 1)}).`,
            [`P(X ≥ ${k}) dưới B(${n}; ${num(p0, 1)}).`, 'Hàng đuôi nhị thức.', `p-value chính xác = ${num(pExact, 4)}.`, 'Nhỏ hơn 0,05 nếu p < 0,05.', 'Khác với p-value tính sai bằng xấp xỉ chuẩn z.', 'Với cỡ mẫu nhỏ, nhị thức chính xác giúp kết luận không bị méo ở đuôi.'],
            { pct: false, tol: 5e-4, wrongs: [['two-sided-vs-one', binomialPMF(k, n, p0), `Chỉ lấy P(X = ${k})`, `Phải cộng từ ${k} trở lên (≥${k}) chứ không lấy một điểm.`], ['two-sided-vs-one', 2 * pExact, 'Nhân đôi thành hai phía', 'H₁ là một phía > 0,1 nên không nhân đôi.']] })
        ]
      };
    }
  },
  {
    id: '7.4-S1-c', level: 'S1', context: 'hiểu sự khác biệt SE₀ (kiểm định) và SE (khoảng tin cậy)', structure: 'z-test-vs-ci-se', skills: ['se-uses-phat-not-p0', 'ignore-independence'],
    sample: { n: 100, kFrac: 0.3, p0Pct: 50 },
    draw: drawFrom({ n: [100, 400], p0Pct: [50, 20], kFrac: [0.3, 0.35] }),
    valid: ({ n, p0Pct, kFrac }) => {
      const p0 = p0Pct / 100; const phat = kFrac;
      if (Math.abs(phat - p0) < 0.08) return false;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const seCi = Math.sqrt((phat * (1 - phat)) / n);
      return apart([se0, seCi], 0.002);
    },
    build: ({ n, p0Pct, kFrac }) => {
      const p0 = p0Pct / 100; const k = Math.round(n * kFrac); const phat = k / n;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const seCi = Math.sqrt((phat * (1 - phat)) / n);
      return {
        prompt: `${DATA}Mẫu n = ${n}, có ${k} thành công (p̂ = ${num(phat, 2)}). Kiểm định H₀: p = ${num(p0, 2)} và đồng thời dựng KTC 95% cho p.`,
        fig: T(['Mục đích', 'Dùng p nào trong SE?', 'Giá trị SE'], [['Kiểm định z dưới H₀', `p₀ = ${num(p0, 2)}`, `=${num(se0, 5)}`], ['KTC 95% cho p', `p̂ = ${num(phat, 2)}`, `=${num(seCi, 5)}`]]),
        steps: [
          numQ('se0', 'K', 'Tính SE₀ dùng trong công thức kiểm định z.', se0, 'r0', 'Kiểm định giả định p = p₀.',
            [`p₀ = ${num(p0, 2)}, n = ${n}.`, 'Hàng Kiểm định.', `√[${num(p0, 2)}×${num(1 - p0, 2)}/${n}] = ${num(se0, 5)}.`, 'Đứng dưới H₀ nên không dùng p̂.', 'Ranh giới giữa kiểm định và ước lượng khoảng.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', seCi, 'Lấy SE của khoảng tin cậy (dùng p̂)', `Khi dựng KTC chưa có p₀ nên mới thay p̂; khi kiểm định đã có giả thiết p₀ = ${num(p0, 2)} nên phải dùng p₀!`]] }),
          numQ('seci', 'K', 'Tính SE dùng trong công thức KTC Wald cho tỷ lệ.', seCi, 'r1', 'Khi ước lượng khoảng tin cậy ta không giả định p₀ nên thay bằng p̂.',
            [`p̂ = ${num(phat, 2)}, n = ${n}.`, 'Hàng KTC.', `√[${num(phat, 2)}×${num(1 - phat, 2)}/${n}] = ${num(seCi, 5)}.`, 'Phản ánh độ tản ước lượng từ mẫu.', 'Không cần giả định giá trị H₀.', 'Phân biệt SE₀ (theo p₀) với SE của KTC (theo p̂) tránh dùng nhầm công thức.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', se0, 'Dùng p₀ cho KTC', 'KTC ước lượng quanh p̂ của mẫu, không cố định p₀!']] })
        ]
      };
    }
  },
  {
    id: '7.4-S2-a', level: 'S2', context: 'chọn kiểm định hai phía cho tỷ lệ lỗi và tránh cắt nửa p-value', structure: 'prop-two-sided-z', skills: ['two-sided-vs-one', 'se-uses-phat-not-p0'],
    sample: { n: 225, p0Pct: 20, mult: 2 },
    draw: drawFrom({ n: [225, 400], p0Pct: [20], mult: [1.5, 2] }),
    valid: ({ n, p0Pct, mult }) => apart([1 - binomialCDFApprox(mult), 2 * (1 - binomialCDFApprox(mult))], 0.01),
    build: ({ n, p0Pct, mult }) => {
      const p0 = p0Pct / 100; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const phat = p0 + mult * se0; const k = Math.round(phat * n); const phatExact = k / n;
      const z = (phatExact - p0) / se0;
      const pOne = 1 - normalCdfLocal(Math.abs(z)); const pTwo = 2 * pOne;
      return {
        prompt: `${DATA}Kiểm định hai phía H₀: p = ${num(p0, 2)}, H₁: p ≠ ${num(p0, 2)} với n = ${n}, quan sát k = ${k} (p̂ = ${num(phatExact, 4)}), z = ${num(z, 2)}.`,
        fig: D('normal', [0, 1], `kiểm định z hai phía, |z| = ${num(z, 2)}`),
        steps: [
          numQ('pval', 'K', 'p-value hai phía (xấp xỉ Chuẩn) bằng bao nhiêu?', pTwo, `:-${num(Math.abs(z), 2)} ${num(Math.abs(z), 2)}:`, 'Cộng hai đuôi ngoài ±|z|.',
            [`|z| = ${num(Math.abs(z), 2)}.`, 'Hai đuôi đối xứng.', `2·(1 − Φ(${num(Math.abs(z), 2)})) = ${num(pTwo, 4)}.`, 'Gấp đôi một phía.', 'Chú ý H₁ ≠ cần hai đuôi.'],
            { pct: false, tol: 1e-3, wrongs: [['two-sided-vs-one', pOne, 'Chỉ lấy một đuôi', 'H₁: p ≠ p₀ đòi hỏi cộng cả hai đuôi đối xứng!']] }),
          pickQ('check', 'K', 'Trong bài này, điều kiện xấp xỉ z (np₀ ≥ 5 và n(1 − p₀) ≥ 5) có đạt không?', [
            [`Đạt: np₀ = ${Math.round(n * p0)} và n(1−p₀) = ${Math.round(n * (1 - p0))} đều rất lớn (> 10)`, null, 'Đúng: dùng xấp xỉ Chuẩn hoàn toàn hợp lệ (nhớ lấy p₀ chứ không lấy p̂ để kiểm điều kiện này).'],
            ['Chưa đạt vì phải có np₀ ≥ 100 mới dùng z', 'use-z-on-small-np', 'Ngưỡng thực hành phổ biến là np₀ ≥ 5 (hoặc 10).'],
            ['Kiểm định hai phía luôn không hợp lệ với tỷ lệ', 'two-sided-vs-one', 'Hoàn toàn hợp lệ; chỉ nhớ nhân đôi đuôi.']
          ], '0:2', 'Kiểm tra cả hai tích np₀ và n(1 − p₀).',
          [`np₀ = ${Math.round(n * p0)}, n(1−p₀) = ${Math.round(n * (1 - p0))}.`, 'Toàn trục chuẩn.', 'Khi cả hai ≥ 10, nhị thức gần như chuông chuẩn đối xứng.', 'Chỉ khi np₀ < 5 mới phải dùng nhị thức chính xác.', 'Và nhớ dùng p₀ ở SE₀.', 'Kiểm lại dấu ≠.', 'Luôn kiểm np₀ và n(1−p₀) trước khi dùng bảng Chuẩn z.'])
        ]
      };
    }
  },
  {
    id: '7.4-S2-b', level: 'S2', context: 'cụm lỗi burst vi phạm giả định độc lập trong log máy chủ', structure: 'burst-non-independent', skills: ['ignore-independence', 'use-z-on-small-np'],
    sample: { n: 200, k: 30, p0Pct: 5 },
    draw: drawFrom({ n: [200], k: [30, 40], p0Pct: [5] }),
    valid: () => true,
    build: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      return {
        prompt: `${DATA}Giám sát ${n} request liên tiếp thấy ${k} lỗi (p̂ = ${pc(phat)}, vượt mốc p₀ = ${p0Pct}%), nhưng kiểm log thấy cả ${k} lỗi xảy ra dồn dập trong đúng 1 phút mất kết nối CSDL.`,
        fig: T(['Hạng mục', 'Giá trị'], [['p̂ quan sát', `=${num(phat, 3)}`], ['Mốc H₀', num(p0, 2)], ['Độc lập các request?', 'Bị vi phạm (lỗi chùm 1 sự cố)']]),
        steps: [
          numQ('phat', 'K', 'Tỷ lệ lỗi thô quan sát p̂ = k/n bằng bao nhiêu?', phat, 'r0', 'k/n.',
            [`${k}/${n} = ${num(phat, 3)}.`, 'Hàng 1.', 'Về con số thô thì cao gấp nhiều lần 5%.', 'Nhưng khoan chạy công thức z!', 'Cần xét nguồn gốc ${k} lỗi.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', p0, 'Điền p₀', 'k/n = ' + num(phat, 3) + '.']] }),
          pickQ('indep', 'T', 'Vì sao KHÔNG được đưa p̂ này vào kiểm định nhị thức hoặc z một tỷ lệ tiêu chuẩn?', [
            ['Vì các request trong 1 phút sập CSDL phụ thuộc nhau (1 sự cố sinh ra hàng chục lỗi chùm), phóng đại giả tạo z', null, 'Chuẩn xác: số thử nghiệm độc lập hiệu dụng thực chất gần 1 sự cố chứ không phải 200 request độc lập!'],
            ['Vì np₀ = 10 chưa đủ lớn', 'use-z-on-small-np', 'np₀ = 10 là đủ mẫu lớn; vấn đề chết người ở đây là VI PHẠM ĐỘC LẬP.'],
            ['Vì tỷ lệ lỗi không bao giờ dùng được kiểm định z', 'ignore-independence', 'Dùng được khi các lần thử ĐỘC LẬP và np₀ đủ lớn.']
          ], 'r2', 'So sánh 30 lỗi rải đều ngẫu nhiên với 30 lỗi rơi vào 1 giây sự cố.',
          ['Cả 30 lỗi phát sinh từ cùng 1 sự cố CSDL.', 'Hàng 3.', 'Nhị thức B(n, p) đòi hỏi các phép thử Bernoulli độc lập nhau.', 'Đo liên tiếp theo thời gian rất hay mắc tương quan chuỗi / lỗi chùm.', 'Giải pháp kỹ thuật là gom theo phiên hoặc theo từng phút/sự cố độc lập.', 'Kiểm lại giả thiết độc lập.', 'Công thức z đẹp đến mấy cũng vô nghĩa nếu các quan sát đang dính chùm vào nhau.'])
        ]
      };
    }
  },
  {
    id: '7.4-S2-c', level: 'S2', context: 'cảnh báo n nhỏ np₀ = 3 khiến hai phương pháp p-value lệch nhau', structure: 'small-n-z-distortion', skills: ['use-z-on-small-np', 'se-uses-phat-not-p0'],
    sample: { n: 30, p0Pct: 10, k: 6 },
    draw: drawFrom({ n: [20, 30], p0Pct: [10], k: [5, 6] }),
    valid: ({ n, p0Pct, k }) => n * (p0Pct / 100) <= 3 && k >= 5,
    build: ({ n, p0Pct, k }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      const pExact = Array.from({ length: n - k + 1 }, (_, i) => binomialPMF(k + i, n, p0)).reduce((s, v) => s + v, 0);
      return {
        prompt: `${DATA}Đo ${n} mẫu với H₀: p = ${p0Pct}% (H₁: p > ${p0Pct}%), thấy ${k} mẫu không đạt. Biết np₀ = ${num(n * p0, 1)} < 5.`,
        fig: F([['Tỷ lệ quan sát p̂', `=${num(phat, 4)}`], ['Kỳ vọng np₀', `${num(n * p0, 1)} (< 5!)`], ['p-value nhị thức P(X ≥ k)', `=${num(pExact, 4)}`]]),
        steps: [
          numQ('phat', 'K', 'Tỷ lệ quan sát p̂ = k/n bằng bao nhiêu?', phat, '0', 'k chia n.',
            [`${k}/${n} = ${num(phat, 4)}.`, 'Ô đầu.', 'Lớn hơn p₀.', 'Nhưng cỡ mẫu nhỏ.', 'Xem tiếp cột p nhị thức.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', p0, 'Lấy p₀', 'k/n.']] }),
          numQ('pval', 'K', 'p-value nhị thức chính xác P(X ≥ ' + k + ') bằng bao nhiêu?', pExact, '2', 'Cộng xác suất các kết quả từ k đến n theo B(n, p₀).',
            [`n = ${n}, p₀ = ${num(p0, 1)}.`, 'Ô cuối.', `P(X ≥ ${k}) = ${num(pExact, 4)}.`, 'Tránh xấp xỉ Chuẩn vì np₀ < 5.', 'Cho kết luận tin cậy hơn bảng z.', 'Nhị thức chính xác giữ đúng mức sai lầm loại I ở mẫu nhỏ.'],
            { pct: false, tol: 1e-3, wrongs: [['use-z-on-small-np', 1 - normalCdfLocal((phat - p0) / Math.sqrt((p0 * (1 - p0)) / n)), 'Dùng xấp xỉ Chuẩn z dù np₀ < 5', `Vì np₀ = ${n * p0} < 5, đường chuẩn z lệch hẳn phân phối nhị thức! Phải lấy p nhị thức chính xác ${num(pExact, 4)}.`]] })
        ]
      };
    }
  },
  {
    id: '7.4-S3-a', level: 'S3', context: 'chuyển giao tỷ lệ click email quảng cáo so với ngưỡng chuẩn 15%', structure: 'email-ctr-z-test', skills: ['se-uses-phat-not-p0', 'two-sided-vs-one'], transfer: true,
    sample: { n: 400, k: 80, p0Pct: 16 },
    draw: drawFrom({ n: [400], k: [80, 92], p0Pct: [16, 25] }),
    valid: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      const seHat = Math.sqrt((phat * (1 - phat)) / n);
      return Math.abs(phat - p0) >= 0.03 && apart([se0, seHat, (phat - p0) / se0, (phat - p0) / seHat], 0.001);
    },
    build: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n); const seHat = Math.sqrt((phat * (1 - phat)) / n);
      const z = (phat - p0) / se0;
      return {
        prompt: `${DATA}Mức mở email chuẩn ngành là p₀ = ${p0Pct}%. Gửi ngẫu nhiên tới ${n} khách hàng mới thấy ${k} người mở (H₁: p ≠ ${p0Pct}%).`,
        fig: T(['Hạng mục', 'Giá trị'], [['p₀', num(p0, 2)], ['p̂', `=${num(phat, 4)}`], ['SE₀ (dưới H₀)', `=${num(se0, 5)}`], ['z', `=${num(z, 3)}`]]),
        steps: [
          numQ('se0', 'K', 'Tính sai số chuẩn SE₀ dưới giả thiết H₀.', se0, 'r2', 'Dùng p₀, không dùng p̂.',
            [`p₀ = ${num(p0, 2)}, n = ${n}.`, 'Hàng 3.', `√(${num(p0, 2)}×${num(1 - p0, 2)}/${n}) = ${num(se0, 5)}.`, 'Nhờ np₀ lớn nên xấp xỉ z dùng tốt.', 'Thay vào mẫu số z.'],
            { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', seHat, 'Dùng p̂ tính SE', 'Trong kiểm định H₀: p = p₀ luôn dùng p₀ cho SE₀!']] }),
          numQ('z', 'K', 'Thống kê kiểm định z bằng bao nhiêu?', z, 'r3', 'z = (p̂ − p₀)/SE₀.',
            [`p̂ = ${num(phat, 4)}, p₀ = ${num(p0, 2)}.`, 'Hàng cuối.', `z = ${num(z, 3)}.`, 'Tính tiếp p hai phía.', 'So sánh 0,05.', 'Giá trị z đo độ lệch tỷ lệ mẫu quanh p₀ theo đơn vị SE₀.'],
            { tol: 1e-2, wrongs: [['se-uses-phat-not-p0', (phat - p0) / seHat, 'Chia cho SE theo p̂', 'Phải chia cho SE₀ theo p₀!']] })
        ]
      };
    }
  },
  {
    id: '7.4-S3-b', level: 'S3', context: 'chuyển giao kiểm định lô thuốc n = 10 viên (np₀ = 1) phát hiện tỷ lệ hỏng vượt 10%', structure: 'pharma-lot-binom', skills: ['use-z-on-small-np', 'two-sided-vs-one'], transfer: true,
    sample: { n: 10, k: 4, p0: 0.1 },
    draw: drawFrom({ n: [10, 12], k: [4, 5], p0: [0.1] }),
    valid: ({ n, k, p0 }) => n * p0 <= 1.2 && k >= 4,
    build: ({ n, k, p0 }) => {
      const pExact = Array.from({ length: n - k + 1 }, (_, i) => binomialPMF(k + i, n, p0)).reduce((s, v) => s + v, 0);
      return {
        prompt: `${DATA}Tiêu chuẩn cho phép tối đa p₀ = 10% lỗi (H₁: p > 0,10). Rút nhanh chỉ ${n} sản phẩm thấy ${k} lỗi.`,
        fig: B(Array.from({ length: Math.min(k + 2, n + 1) }, (_, x) => [String(x), Number(binomialPMF(x, n, p0).toFixed(4))])),
        steps: [
          numQ('pval', 'K', `Với np₀ = ${num(n * p0, 1)} < 5, tính p-value nhị thức chính xác P(X ≥ ${k} | B(${n}; 0,1)).`, pExact, `${k}`, 'Cộng đuôi phải nhị thức từ k đến n.',
            [`n = ${n}, p₀ = 0,1.`, `Từ cột ${k} trở lên.`, `p-value = ${num(pExact, 4)}.`, 'Nhỏ hơn 0,05 nên bác bỏ H₀.', 'Không dùng xấp xỉ Chuẩn z vì np₀ quá nhỏ.'],
            { pct: false, tol: 1e-3, wrongs: [['use-z-on-small-np', 1 - normalCdfLocal((k / n - p0) / Math.sqrt((p0 * (1 - p0)) / n)), 'Dùng xấp xỉ z dù np₀ = 1', 'np₀ = 1 quá bé! Bảng chuẩn sai bét ở vùng lệch, phải dùng phân phối nhị thức.'], ['two-sided-vs-one', binomialPMF(k, n, p0), `Chỉ lấy P(X = ${k})`, `Phải cộng mọi kết quả ≥ ${k}!`]] }),
          pickQ('whyExact', 'C', 'Tại sao bảng Chuẩn z không đáng tin ở mẫu kiểm tra nhanh này?', [
            ['Vì np₀ ≈ 1 quá gần biên 0 khiến phân phối nhị thức rất lệch phải và rời rạc', null, 'Đúng: hình chuông đối xứng không xấp xỉ nổi phân phối lệch biên với n = 10.'],
            ['Vì p₀ phải luôn lớn hơn 0,5 mới dùng được z', 'use-z-on-small-np', 'p₀ = 0,1 dùng z tốt NẾU n đủ lớn (như n ≥ 100 thì np₀ = 10 ≥ 10).'],
            ['Vì tỷ lệ lỗi không được kiểm định một phía', 'two-sided-vs-one', 'Hoàn toàn kiểm định được một phía p > 0,10.']
          ], String(k), 'Xem điều kiện np₀ ≥ 5 và hình dạng lệch của B(10; 0,1).',
          ['n = 10, p₀ = 0,1 ⇒ np₀ = 1.', 'Biểu đồ nhị thức lệch hẳn về 0–1.', 'Xấp xỉ chuẩn cần hai tích np₀, n(1−p₀) đủ lớn.', 'Khi nghi ngờ cỡ mẫu nhỏ, luôn tính thẳng nhị thức chính xác.', 'Máy tính dễ dàng cộng tổng binomialPMF.', 'Kiểm lại dấu ≥ k.', 'Dùng nhị thức chính xác cho mẫu nhỏ bảo vệ cả nhà sản xuất lẫn khách hàng.'])
        ]
      };
    }
  },
  {
    id: '7.4-S3-c', level: 'S3', context: 'chuyển giao khảo sát tỷ lệ hài lòng và đánh giá độ tin cậy mẫu', structure: 'survey-prop-audit', skills: ['se-uses-phat-not-p0', 'ignore-independence'], transfer: true,
    sample: { n: 100, k: 62, p0Pct: 50 },
    draw: drawFrom({ n: [100], k: [62, 65], p0Pct: [50] }),
    valid: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      return apart([Math.sqrt((p0 * (1 - p0)) / n), Math.sqrt((phat * (1 - phat)) / n)], 0.001);
    },
    build: ({ n, k, p0Pct }) => {
      const p0 = p0Pct / 100; const phat = k / n;
      const se0 = Math.sqrt((p0 * (1 - p0)) / n); const z = (phat - p0) / se0;
      return {
        prompt: `${DATA}Khảo sát ${n} sinh viên: ${k} em hài lòng. Kiểm định H₀: p = 0,5 (H₁: p > 0,5, α = 0,05). Đồng thời lưu ý sinh viên được khảo sát có đại diện hay chỉ gửi vào nhóm chat quen.`,
        fig: T(['Mục', 'Giá trị'], [['p₀', '0,50'], ['p̂', `=${num(phat, 2)}`], ['SE₀ = √(0,25/100)', `=${num(se0, 3)}`], ['z', `=${num(z, 2)}`]]),
        steps: [
          numQ('z', 'K', 'Tính thống kê z dưới H₀: p = 0,5.', z, 'r3', 'Dùng SE₀ = √(0,5·0,5/n) = 0,05.',
            [`p̂ = ${num(phat, 2)}, p₀ = 0,5, SE₀ = ${num(se0, 3)}.`, 'Hàng z.', `(${num(phat, 2)} − 0,5)/0,05 = ${num(z, 2)}.`, 'Lớn hơn 1,645 nên p < 0,05.', 'Nhưng vẫn cần đánh giá chất lượng lấy mẫu.'],
            { tol: 1e-2, wrongs: [['se-uses-phat-not-p0', (phat - p0) / Math.sqrt((phat * (1 - phat)) / n), 'Dùng SE theo p̂', 'Kiểm định H₀: p = 0,5 dùng p₀ = 0,5 trong SE₀!']] }),
          pickQ('bias', 'T', 'Nếu 100 phiếu này chỉ thu từ 1 lớp tình nguyện trên nhóm chat chứ không chọn ngẫu nhiên toàn trường thì kiểm định z trên có còn kết luận được cho toàn trường không?', [
            ['Không: công thức z chỉ đo sai số ngẫu nhiên, không cứu nổi thiên lệch chọn mẫu và thiếu độc lập', null, 'Đúng: dữ liệu thiên lệch dù n lớn và p rất nhỏ vẫn dẫn tới kết luận sai tổng thể!'],
            ['Có, miễn là np₀ ≥ 10 thì thiên lệch tự triệt tiêu', 'ignore-independence', 'Điều kiện np₀ ≥ 10 chỉ đảm bảo xấp xỉ phân phối toán học, không chữa được mẫu lệch!'],
            ['Chỉ sai ở SE₀, còn p̂ thì đúng với toàn trường', 'se-uses-phat-not-p0', 'Chính p̂ bị lệch từ khâu thu thập đầu vào rồi.']
          ], 'r1 r3', 'Nhớ điều kiện chọn mẫu ngẫu nhiên độc lập.',
          ['Nguồn lấy mẫu chỉ từ một nhóm chat quen.', 'Hàng 2 và 4.', 'Kiểm định suy diễn tổng thể đòi hỏi mẫu đại diện độc lập.', 'Không có công thức xác suất nào vá được lỗi thiên lệch thu thập.', 'Phải giới hạn phạm vi kết luận đúng đối tượng đã khảo sát.', 'Kiểm lại nguồn dữ liệu.', 'Chất lượng dữ liệu thu thập luôn đi trước kiểm định giả thuyết.'])
        ]
      };
    }
  },
  {
    id: '7.4-F-a', level: 'F', context: 'nền tảng SE₀ = √[p₀(1−p₀)/n]', structure: 'foundation-se0-prop', skills: ['se-uses-phat-not-p0', 'unsure'],
    sample: { p0Pct: 20, n: 100 },
    draw: drawFrom({ p0Pct: [20, 50], n: [100, 400] }),
    valid: () => true,
    build: ({ p0Pct, n }) => {
      const p0 = p0Pct / 100; const se0 = Math.sqrt((p0 * (1 - p0)) / n);
      return {
        prompt: `${DATA}Dưới giả thiết H₀: p = ${num(p0, 2)} với n = ${n}, tính sai số chuẩn SE₀ = √[p₀(1−p₀)/n].`,
        fig: F([['p₀', num(p0, 2)], ['n', String(n)], ['SE₀', `=${num(se0, 4)}`]]),
        steps: [numQ('se0', 'K', 'SE₀ bằng bao nhiêu?', se0, '2', 'Thay p₀ và n vào √[p₀(1−p₀)/n].', [`${num(p0, 2)}×${num(1 - p0, 2)}/${n}.`, 'Ô ba.', `${num(se0, 4)}.`, 'Luôn tính từ p₀ dưới H₀.', 'Không lấy p̂ khi kiểm định.', 'SE₀ dùng cố định cho kiểm định giả thuyết một tỷ lệ.'], { pct: false, tol: 1e-4, wrongs: [['se-uses-phat-not-p0', (p0 * (1 - p0)) / n, 'Quên khai căn', 'Phải lấy căn bậc hai!']] })]
      };
    }
  },
  {
    id: '7.4-F-b', level: 'F', context: 'nền tảng tính np₀ kiểm tra điều kiện mẫu nhỏ', structure: 'foundation-check-np0', skills: ['use-z-on-small-np', 'unsure'],
    sample: { n: 20, p0Pct: 10 },
    draw: drawFrom({ n: [20, 30], p0Pct: [10, 15] }),
    valid: () => true,
    build: ({ n, p0Pct }) => ({
      prompt: `${DATA}Với cỡ mẫu n = ${n} và H₀: p₀ = ${p0Pct}%, tính giá trị kỳ vọng np₀ để xét điều kiện dùng xấp xỉ z.`,
      fig: F([['n', String(n)], ['p₀', `${p0Pct}% = ${num(p0Pct / 100, 2)}`], ['np₀', `=${num(n * (p0Pct / 100), 2)}`]]),
      steps: [numQ('np0', 'K', 'Giá trị np₀ bằng bao nhiêu?', n * (p0Pct / 100), '2', 'Nhân n với p₀.', [`${n} × ${num(p0Pct / 100, 2)}.`, 'Ô ba.', `${num(n * (p0Pct / 100), 2)}.`, 'Nhỏ hơn 5 nên không dùng xấp xỉ z.', 'Dùng phân phối nhị thức chính xác.', 'Kiểm np₀ trước giúp chọn đúng phân phối nhị thức hay Chuẩn z.'], { tol: 1e-3, wrongs: [['use-z-on-small-np', n * p0Pct, 'Quên đổi phần trăm sang thập phân', `${p0Pct}% = ${num(p0Pct / 100, 2)}, không phải ${p0Pct}!`]] })]
    })
  },
  {
    id: '7.4-F-c', level: 'F', context: 'nền tảng nhận diện khi nào bắt buộc dùng nhị thức chính xác', structure: 'foundation-small-vs-z', skills: ['use-z-on-small-np', 'unsure'],
    sample: { n: 15, p0Pct: 10 },
    draw: drawFrom({ n: [15, 200], p0Pct: [10] }),
    valid: () => true,
    build: ({ n, p0Pct }) => {
      const small = n * (p0Pct / 100) < 5;
      return {
        prompt: `${DATA}Xét n = ${n}, p₀ = ${p0Pct}% (np₀ = ${num(n * p0Pct / 100, 1)}). Chọn phương pháp kiểm định tỷ lệ phù hợp.`,
        fig: F([['np₀', String(n * (p0Pct / 100))], ['Điều kiện ≥ 5?', small ? 'Chưa đạt (< 5)' : 'Đạt (≥ 5)']]),
        steps: [
        numQ('np0', 'K', 'Giá trị kỳ vọng np₀ bằng bao nhiêu?', n * (p0Pct / 100), '0', 'Nhân n với p₀.', [`${n} × ${num(p0Pct / 100, 2)}.`, 'Ô đầu.', `${num(n * (p0Pct / 100), 1)}.`, 'So sánh với mốc 5.', 'Quyết định phương pháp ở bước sau.'], { tol: 1e-3, wrongs: [['use-z-on-small-np', n * p0Pct, 'Quên đổi phần trăm', 'Đổi % sang thập phân trước khi nhân.']] }),
        pickQ('method', 'C', 'Nên dùng kiểm định nào?',
          small
            ? [['Kiểm định nhị thức chính xác B(n, p₀)', null, 'Đúng: np₀ < 5 không dùng xấp xỉ Chuẩn z.'], ['Xấp xỉ Chuẩn z', 'use-z-on-small-np', 'Sai lệch lớn vì np₀ < 5!'], ['Kiểm định t ghép cặp', 'ignore-independence', 'Bài toán đếm tỷ lệ, không phải đo trung bình ghép cặp.']]
            : [['Xấp xỉ Chuẩn z (hoặc nhị thức đều ổn)', null, 'Đúng: np₀ = 20 ≥ 10 thỏa điều kiện xấp xỉ Chuẩn rất tốt.'], ['Không thể kiểm định vì tỷ lệ p₀ = 10% quá nhỏ', 'use-z-on-small-np', 'Quan trọng là tích np₀ = 20 ≥ 10, không phải p₀ đứng riêng!'], ['Dùng độ lệch chuẩn s tự đặt', 'se-uses-phat-not-p0', 'Tỷ lệ dùng SE₀ = √[p₀(1−p₀)/n].']],
          '1', 'Kiểm tra tích np₀ và n(1 − p₀) với ngưỡng 5 (hoặc 10).',
          [`np₀ = ${num(n * (p0Pct / 100), 1)}.`, 'Ô hai.', 'Nhỏ dùng nhị thức; lớn dùng z.', 'Tích np₀ mới quyết định độ đối xứng.', 'Đừng quên điều kiện độc lập.', 'Kiểm lại phép nhân.', 'Hiểu rõ ngưỡng áp dụng công thức giúp tránh sử dụng sai phân phối chuẩn.'])]
      };
    }
  }
];

function normalCdfLocal(x) {
  const s = x < 0 ? -1 : 1; const a = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * a);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return 0.5 * (1 + s * erf);
}
function binomialCDFApprox(z) { return normalCdfLocal(z); }

export default templates;

export const contrasts = {
  'se-uses-phat-not-p0': {
    title: 'Kiểm định (dùng p₀) vs Khoảng tin cậy (dùng p̂)', cases: [
      { name: 'Kiểm định H₀: p = p₀', fig: F([['Đứng dưới H₀ đúng', 'SE₀ = √[p₀(1−p₀)/n]']]), hl: '0', text: 'Thay p₀ vào công thức sai số chuẩn.' },
      { name: 'KTC quanh p̂', fig: F([['Chưa có p₀ giả thiết', 'SE_CI = √[p̂(1−p̂)/n]']]), hl: '0', text: 'Đừng lấy SE_CI thay vào mẫu số z.' }],
    ask: 'Bạn đang kiểm định (dùng p₀ dưới H₀) hay dựng khoảng tin cậy (dùng p̂)?'
  },
  'use-z-on-small-np': {
    title: 'Mẫu nhỏ np₀ < 5 (Nhị thức) vs Mẫu lớn (Xấp xỉ z)', cases: [
      { name: 'n = 20, p₀ = 0,1 (np₀ = 2)', fig: F([['Phân phối lệch phải mạnh', 'Bắt buộc cộng B(n, p₀) chính xác']]), hl: '0', text: 'p-value nhị thức = 0,043.' },
      { name: 'Dùng đại xấp xỉ Chuẩn z', fig: F([['Đường cong đối xứng sai đuôi', 'Dễ đảo ngược kết luận bác bỏ']]), hl: '0', text: 'Luôn kiểm np₀ ≥ 5 và n(1−p₀) ≥ 5.' }],
    ask: 'Tích np₀ và n(1 − p₀) đã ≥ 5 chưa trước khi dùng bảng Chuẩn z?'
  },
  'two-sided-vs-one': {
    title: 'Đuôi một phía vs Cộng hai đuôi đối xứng', cases: [
      { name: 'H₁: p > p₀', fig: F([['Chỉ lấy đuôi phải P(X ≥ k)', 'Không nhân đôi']]), hl: '0', text: 'Hướng đã chốt trước.' },
      { name: 'H₁: p ≠ p₀', fig: F([['Cả hai phía ngoài ±|z|', 'p_two = 2·(1 − Φ(|z|))']]), hl: '0', text: 'Không cắt nửa p hai phía sau khi nhìn số.' }],
    ask: 'H₁ là một phía hay hai phía ≠ đòi hỏi nhân đôi xác suất đuôi?'
  },
  'ignore-independence': {
    title: 'Request độc lập vs Lỗi chùm từ một sự cố', cases: [
      { name: '20 lỗi rải ngẫu nhiên độc lập', fig: F([['Phép thử Bernoulli độc lập', 'Mô hình B(n, p) hợp lệ']]), hl: '0', text: 'Mỗi quan sát mang 1 đơn vị thông tin.' },
      { name: '30 lỗi trong 1 phút sập DB', fig: F([['Phụ thuộc chuỗi theo sự cố', 'Phóng đại giả tạo thống kê z']]), hl: '0', text: 'Phải gom theo sự cố độc lập.' }],
    ask: 'Các phép thử có thật sự độc lập hay đang bị dồn chùm do cùng một sự cố?'
  }
};
contrasts.default = contrasts['se-uses-phat-not-p0'];
