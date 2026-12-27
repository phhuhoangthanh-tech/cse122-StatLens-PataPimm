/** Bài 6.1 · Ước lượng điểm, bất định lấy mẫu, độ chệch Bias và MSE. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'param-moves': { dim: 'C', label: 'Coi tham số tổng thể θ thay đổi theo mỗi mẫu, hoặc nhầm thống kê mẫu với tham số cố định' },
  'unbiased-means-exact': { dim: 'C', label: 'Tưởng ước lượng không chệch thì mọi mẫu đơn lẻ đều cho kết quả bằng đúng tham số thật' },
  'mse-formula': { dim: 'K', label: 'Quên bình phương độ chệch trong MSE = Var + Bias² hoặc nhầm SE với Var' },
  'same-phat-same-trust': { dim: 'T', label: 'Thấy hai ước lượng điểm bằng nhau (như 80/100 và 800/1000) liền coi độ tin cậy như nhau' }
};
const DATA = 'Dữ liệu giả lập. ';
const n3 = (v) => num(v, 3);
const n4 = (v) => num(v, 4);

const templates = [
  {
    id: '6.1-S1-a', level: 'S1', context: 'cùng tỷ lệ đúng 0,8 nhưng cỡ bộ kiểm thử khác nhau 100 và 400', structure: 'same-phat-diff-se', skills: ['same-phat-same-trust', 'mse-formula', 'unbiased-means-exact'],
    sample: { n1: 100, n2: 400, p: 80 },
    draw: drawFrom({ n1: [100], n2: [400, 900, 1600], p: [60, 80] }),
    valid: ({ n1, n2, p }) => { const pr = p / 100; const se1 = Math.sqrt(pr * (1 - pr) / n1); const se2 = Math.sqrt(pr * (1 - pr) / n2); return apart([se2, se1, pr * (1 - pr) / n2], 0.004); },
    build: ({ n1, n2, p }) => {
      const pr = p / 100; const se1 = Math.sqrt(pr * (1 - pr) / n1); const se2 = Math.sqrt(pr * (1 - pr) / n2);
      return {
        prompt: `${DATA}Hai bộ test độc lập cùng cho tỷ lệ đúng quan sát p̂ = ${num(pr, 2)}: Bộ 1 cỡ n₁ = ${n1}, Bộ 2 cỡ n₂ = ${n2}. Giả sử p = ${num(pr, 2)}.`,
        fig: B([['SE bộ 1 (n = ' + n1 + ')', se1], ['SE bộ 2 (n = ' + n2 + ')', se2, true]]),
        steps: [
          numQ('se2', 'K', `Sai số chuẩn SE(p̂) = √[p(1−p)/n] của Bộ 2 (n₂ = ${n2}) bằng bao nhiêu?`, se2, '1', 'Tính √(p(1 − p) / n₂).',
            [`p = ${num(pr, 2)}, n₂ = ${n2}.`, 'Thanh Bộ 2.', 'SE(p̂) = √[p(1 − p)/n₂].', `√(${num(pr * (1 - pr), 2)} / ${n2}) = ${n4(se2)}`, `Nhỏ hơn Bộ 1 (${n4(se1)}).`],
            { tol: 0.001, wrongs: [['mse-formula', pr * (1 - pr) / n2, 'Quên lấy căn bậc hai', 'Đó là phương sai Var(p̂), chưa lấy căn để ra SE.'], ['same-phat-same-trust', se1, `Lấy bằng SE bộ 1 (${n4(se1)})`, 'Cỡ mẫu lớn hơn làm SE nhỏ hơn.']] }),
          pickQ('trust', 'T', `Vì cả hai bộ đều ra đúng p̂ = ${num(pr, 2)}, có thể báo cáo hai con số này đáng tin ngang nhau không?`, [
            [`Không: Bộ 2 có SE nhỏ hơn ${num(Math.sqrt(n2 / n1))} lần nên bất định hẹp hơn rõ rệt; luôn phải báo cáo p̂ kèm n và SE/KTC`, null, 'Đúng: ước lượng điểm đứng một mình che giấu hoàn toàn quy mô mẫu!'],
            ['Có: vì hai tỷ lệ đều bằng nhau nên độ chính xác như nhau', 'same-phat-same-trust', `Cùng p̂ nhưng cỡ mẫu khác nhau thì sai số chuẩn khác nhau: n càng lớn, p̂ càng ít dao động.`],
            ['Bộ 2 chắc chắn không còn sai số nào nữa (p̂ = p tuyệt đối)', 'unbiased-means-exact', 'Dù n lớn, SE vẫn > 0 nên p̂ vẫn dao động nhỏ quanh p.']
          ], '0 1', 'So chiều dài hai thanh SE.',
          [`SE₁ = ${n4(se1)} vs SE₂ = ${n4(se2)}.`, 'Cả hai thanh.', 'Báo cáo ước lượng điểm bắt buộc kèm thước đo độ bất định (SE hoặc KTC).', 'Tuy nhiên nếu Bộ 2 lấy mẫu bị chệch khung thì n lớn không cứu được bias.', 'Kiểm điều kiện các phép thử độc lập.', 'Tỷ số SE bằng √(n₁/n₂).', 'Không bao giờ đánh giá chất lượng một ước lượng điểm mà tách rời khỏi sai số chuẩn của nó.'])
        ]
      };
    }
  },
  {
    id: '6.1-S1-b', level: 'S1', context: 'tính độ chệch Bias và MSE = Var + Bias² của ước lượng chệch', structure: 'bias-variance-mse', skills: ['mse-formula', 'unbiased-means-exact'],
    sample: { bias: 2, sigma: 6, n: 9 },
    draw: drawFrom({ bias: [2, -2, 3], sigma: [6, 8, 12], n: [9, 16] }),
    valid: ({ bias, sigma, n }) => { const v = sigma * sigma / n; const mse = v + bias * bias; return apart([mse, v, v + Math.abs(bias), Math.sqrt(v)], 0.4); },
    build: ({ bias, sigma, n }) => {
      const v = sigma * sigma / n; const mse = v + bias * bias;
      return {
        prompt: `${DATA}Cần ước lượng tham số cố định μ (tổng thể có σ = ${sigma}, mẫu độc lập n = ${n}). Thiết bị đo bị chệch hằng số c = ${bias} nên ước lượng thu được là T = X̄ + c.`,
        fig: F([['Var(T) = σ² / n', `=${n3(v)}`], ['Bias(T) = E(T) − μ', `${bias}`], ['MSE(T) = Var(T) + Bias²', `=${n3(mse)}`]]),
        steps: [
          numQ('var', 'K', 'Phương sai của ước lượng Var(T) = Var(X̄ + c) bằng bao nhiêu?', v, '0', 'Cộng hằng số c không làm đổi phương sai: Var(T) = σ²/n.',
            [`σ = ${sigma}, n = ${n}.`, 'Ô đầu.', 'Var(X̄ + c) = Var(X̄) = σ²/n.', `${sigma * sigma} / ${n} = ${n3(v)}`, 'Không phụ thuộc vào c.'],
            { tol: 0.02, wrongs: [['mse-formula', Math.sqrt(v), 'Tính SE = σ/√n thay vì Var', 'Đề hỏi phương sai Var(T), không phải độ lệch chuẩn SE.'], ['mse-formula', v + bias * bias, 'Cộng luôn Bias² vào Var', 'Độ chệch hằng số nằm ở Bias², không nằm trong Var(T).']] }),
          numQ('mse', 'K', 'Sai số bình phương trung bình MSE(T) bằng bao nhiêu?', mse, '1 2', 'Tính Var(T) + [Bias(T)]² (nhớ bình phương độ chệch!).',
            [`Var = ${n3(v)}, Bias = ${bias} ⇒ Bias² = ${bias * bias}.`, 'Hai ô cuối.', 'MSE(T) = Var(T) + Bias(T)².', `${n3(v)} + ${bias * bias} = ${n3(mse)}`, 'Luôn dương kể cả khi Bias âm.', 'MSE gộp cả độ tản ngẫu nhiên (Var) và độ lệch tâm hệ thống (Bias²) thành một thước đo toàn diện.'],
            { tol: 0.02, wrongs: [['mse-formula', v + Math.abs(bias), 'Cộng |Bias| thay vì Bias²', 'Phải bình phương độ chệch: Bias²!'], ['unbiased-means-exact', v, 'Quên cộng Bias²', 'Ước lượng bị chệch nên MSE lớn hơn Var.']] })
        ]
      };
    }
  },
  {
    id: '6.1-S1-c', level: 'S1', context: 'tham số tổng thể đứng yên còn thống kê mẫu nhảy qua từng mẫu', structure: 'fixed-param-random-stat', skills: ['param-moves', 'unbiased-means-exact'],
    sample: { m1: 248, m2: 251, m3: 249 },
    draw: drawFrom({ m1: [247, 248], m2: [251, 252], m3: [249, 250] }),
    valid: () => true,
    build: ({ m1, m2, m3 }) => {
      const avg3 = (m1 + m2 + m3) / 3;
      return {
        prompt: `${DATA}Từ cùng một dây chuyền ổn định (tham số thật μ cố định chưa biết), ba ca độc lập lấy mỗi ca n = 16 gói và tính được ba trung bình mẫu: x̄₁ = ${m1} g, x̄₂ = ${m2} g, x̄₃ = ${m3} g.`,
        fig: T(['Lần lấy mẫu', 'Trung bình mẫu x̄ (thống kê)', 'Tham số tổng thể μ'], [['Mẫu 1 (n = 16)', `${m1} g`, 'μ (hằng số cố định)'], ['Mẫu 2 (n = 16)', `${m2} g`, 'μ (vẫn đúng hằng số đó)'], ['Mẫu 3 (n = 16)', `${m3} g`, 'μ (không nhảy theo mẫu)']]),
        steps: [
          numQ('avg', 'K', 'Nếu gộp chung cả 3 mẫu độc lập cùng cỡ (tổng 48 gói), trung bình mẫu gộp bằng bao nhiêu gam?', avg3, 'c1', 'Ba mẫu cùng cỡ n = 16 nên trung bình gộp là (x̄₁ + x̄₂ + x̄₃) / 3.',
            [`${m1}, ${m2}, ${m3}.`, 'Cột Trung bình mẫu x̄.', 'x̄_gộp = (x̄₁ + x̄₂ + x̄₃)/3.', `(${m1} + ${m2} + ${m3})/3 = ${n3(avg3)} g`, 'Ổn định hơn từng mẫu 16 gói riêng lẻ.'],
            { tol: 0.02, unit: 'g', wrongs: [['param-moves', m3, 'Chỉ lấy mẫu mới nhất', 'Gộp 3 mẫu độc lập tận dụng đủ 48 quan sát.']] }),
          pickQ('fixed', 'C', 'Thấy x̄ nhảy từ ' + m1 + ' lên ' + m2 + ' rồi ' + m3 + ', một bạn nói: “Tham số tổng thể μ thay đổi sau mỗi lần lấy mẫu”. Nhận định này đúng hay sai?', [
            ['Sai: tham số tổng thể μ là hằng số cố định; thứ nhảy từ mẫu này sang mẫu khác chính là thống kê mẫu X̄', null, 'Đúng: trong thống kê tần suất, θ cố định còn T(X) là biến ngẫu nhiên!'],
            ['Đúng: mỗi mẫu có một tham số tổng thể μ riêng bằng chính x̄ của nó', 'param-moves', 'Đó là đánh đồng thống kê mẫu x̄ với tham số tổng thể μ!'],
            ['Sai: vì X̄ không chệch nên lẽ ra cả 3 mẫu phải ra cùng một con số y hệt nhau', 'unbiased-means-exact', 'Không chệch chỉ nói kỳ vọng E(X̄) = μ, còn từng mẫu hữu hạn luôn dao động ngẫu nhiên quanh μ.']
          ], 'c1 c2', 'So cột Thống kê x̄ với cột Tham số μ.',
          ['x̄ đổi theo mẫu; μ cố định.', 'Hai cột cuối.', 'Đây là nền tảng tư duy của khoảng tin cậy Chương 6.', 'Sau này ở bài 6.2: chiếc lưới KTC mới là thứ ngẫu nhiên quăng quanh cọc tiêu μ đứng yên!', 'Không bao giờ nói “μ nhảy vào khoảng”.', 'Ghi rõ ký hiệu x̄ (mẫu) khác μ (tổng thể).', 'Nắm chắc “tham số đứng yên, thống kê dao động” sẽ không bao giờ diễn giải sai khoảng tin cậy và p-value.'])
        ]
      };
    }
  },
  {
    id: '6.1-S2-a', level: 'S2', context: 'so sánh hai ước lượng theo MSE: hơi chệch nhưng phương sai rất nhỏ', structure: 'compare-two-estimators-mse', skills: ['mse-formula', 'unbiased-means-exact', 'param-moves'],
    sample: { v1: 5, v2: 1, b2: 1 },
    draw: drawFrom({ v1: [5, 6, 8], v2: [1, 2], b2: [1] }),
    valid: ({ v1, v2, b2 }) => v2 + b2 * b2 < v1 - 1,
    build: ({ v1, v2, b2 }) => {
      const mse1 = v1; const mse2 = v2 + b2 * b2;
      return {
        prompt: `${DATA}Trong mô phỏng biết tham số θ, ta so hai công thức ước lượng: T₁ không chệch (Bias = 0) nhưng dao động mạnh Var(T₁) = ${v1}; T₂ có độ chệch nhỏ Bias = ${b2} nhưng rất ổn định Var(T₂) = ${v2}.`,
        fig: T(['Ước lượng', 'Bias', 'Var', 'MSE = Var + Bias²'], [['T₁ (không chệch)', 0, v1, `=${mse1}`], ['T₂ (chệch nhẹ, ổn định)', b2, v2, `=${mse2}`]]),
        steps: [
          numQ('mse2', 'K', 'Tính MSE(T₂) = Var(T₂) + Bias(T₂)²?', mse2, 'r1', 'Cộng Var(T₂) với bình phương độ chệch.',
            [`Var(T₂) = ${v2}, Bias(T₂) = ${b2}.`, 'Hàng T₂.', 'MSE = Var + Bias².', `${v2} + ${b2 * b2} = ${mse2}`, `Nhỏ hơn MSE(T₁) = ${mse1}.`],
            { wrongs: [['mse-formula', v2, 'Quên cộng Bias²', 'Phải tính cả thành phần độ chệch.']] }),
          pickQ('pick', 'T', 'Nếu mục tiêu là sai số bình phương trung bình tới θ nhỏ nhất, ước lượng nào tốt hơn ở cỡ mẫu hiện tại?', [
            [`T₂ tốt hơn vì MSE(T₂) = ${mse2} < MSE(T₁) = ${mse1} (đánh đổi Bias–Variance)`, null, 'Đúng: chấp nhận một chút chệch để cắt giảm mạnh phương sai là ý tưởng cốt lõi của regularization (Ridge/Lasso) trong AI!'],
            ['Luôn phải chọn T₁ vì không chệch lúc nào cũng tốt hơn mọi ước lượng chệch', 'unbiased-means-exact', 'Không chệch mà phương sai quá lớn thì từng mẫu cụ thể vẫn rơi rất xa θ!'],
            ['Không so sánh được hai ước lượng', 'param-moves', 'MSE đặt cả hai về cùng thước đo E[(T − θ)²].']
          ], 'r0 r1', 'So cột cuối MSE của T₁ và T₂.',
          [`MSE(T₂) = ${mse2} < MSE(T₁) = ${mse1}.`, 'Cả hai hàng.', 'Bias–Variance tradeoff: không chệch chưa chắc có MSE nhỏ nhất!', 'Tuy nhiên khi n tăng rất lớn, Var → 0 thì Bias² cố định của T₂ sẽ trở thành bất lợi.', 'Trong học máy (hồi quy co rút, làm trơn Laplace), người ta chủ động dùng đánh đổi này trên mẫu nhỏ.', 'Kiểm lại MSE = E[(T − θ)²].', 'Hiểu đánh đổi Độ chệch – Phương sai nối liền thống kê cổ điển với học máy hiện đại.'])
        ]
      };
    }
  },
  {
    id: '6.1-S2-b', level: 'S2', context: 'giới hạn của tăng cỡ mẫu khi ước lượng có độ chệch cố định', structure: 'asymptotic-mse-floor', skills: ['mse-formula', 'unbiased-means-exact'],
    sample: { sigma: 10, bias: 3, n: 100 },
    draw: drawFrom({ sigma: [10, 20], bias: [2, 3, 4], n: [100, 400] }),
    valid: ({ sigma, bias, n }) => { const v = sigma * sigma / n; return apart([v + bias * bias, v, bias * bias], 0.3); },
    build: ({ sigma, bias, n }) => {
      const v = sigma * sigma / n; const mse = v + bias * bias;
      return {
        prompt: `${DATA}Một quy trình đo có độ lệch chuẩn ngẫu nhiên σ = ${sigma} và sai số hệ thống cố định Bias = ${bias}. Đo lặp lại độc lập n = ${n} lần rồi lấy trung bình T.`,
        fig: F([['Thành phần ngẫu nhiên σ²/n', `=${n3(v)}`], ['Tổng MSE hiện tại = σ²/n + Bias²', `=${n3(mse)}`], ['Sàn thấp nhất khi n → ∞ (Bias²)', `=${bias * bias}`]]),
        steps: [
          numQ('mse', 'K', `Với n = ${n}, tổng MSE(T) = σ²/n + Bias² bằng bao nhiêu?`, mse, '0 1', 'Cộng σ²/n với Bias².',
            [`σ²/n = ${n3(v)}, Bias = ${bias}.`, 'Hai ô đầu.', 'MSE = σ²/n + Bias².', `${n3(v)} + (${bias})² = ${n3(mse)}`, 'Chú ý phần độ chệch bình phương vẫn luôn đóng góp dương.'],
            { tol: 0.02, wrongs: [['mse-formula', v, 'Chỉ tính σ²/n', 'Quên thành phần sai số hệ thống Bias².'], ['mse-formula', v + bias, 'Cộng Bias thay vì Bias²', 'Phải bình phương độ chệch.']] }),
          numQ('lim', 'K', 'Nếu tăng cỡ mẫu n lên vô hạn (n → ∞), MSE(T) chỉ giảm về mức sàn thấp nhất bằng bao nhiêu?', bias * bias, '2', 'Khi n → ∞ thì σ²/n → 0, chỉ còn lại Bias²!',
            [`σ²/n → 0, còn Bias = ${bias} đứng nguyên.`, 'Ô cuối.', 'lim MSE = 0 + Bias².', `(${bias})² = ${bias * bias}`, 'Không tiến về 0 vì ước lượng không nhất quán (inconsistent)!', 'Tăng cỡ mẫu chỉ dọn sạch phần phương sai σ²/n, còn sàn Bias² muốn hạ phải hiệu chuẩn lại phép đo hoặc khung mẫu.'],
            { wrongs: [['unbiased-means-exact', 0, 'Nghĩ n → ∞ thì MSE luôn về 0', 'Độ chệch cố định không giảm theo n nên MSE bị chặn dưới bởi Bias²!'], ['mse-formula', bias, 'Trả lời Bias chưa bình phương', 'MSE có đơn vị bình phương nên sàn là Bias².']] })
        ]
      };
    }
  },
  {
    id: '6.1-S2-c', level: 'S2', context: 'kiểm tra tính không chệch của tổ hợp tuyến tính hai ước lượng', structure: 'linear-comb-unbiased', skills: ['mse-formula', 'param-moves'],
    sample: { w1: 30, v1: 4, v2: 9 },
    draw: drawFrom({ w1: [20, 30, 40], v1: [4, 10], v2: [9, 15] }),
    valid: ({ w1, v1, v2 }) => { const w = w1 / 100; const vt = w * w * v1 + (1 - w) * (1 - w) * v2; return apart([vt, w * v1 + (1 - w) * v2], 0.3); },
    build: ({ w1, v1, v2 }) => {
      const w = w1 / 100; const q = 1 - w;
      const vt = w * w * v1 + q * q * v2;
      return {
        prompt: `${DATA}Hai phòng thí nghiệm độc lập cùng có ước lượng không chệch cho μ: E(T₁) = μ, E(T₂) = μ, với Var(T₁) = ${v1}, Var(T₂) = ${v2}. Ghép T = ${num(w, 2)}·T₁ + ${num(q, 2)}·T₂.`,
        fig: F([['Tổng hai trọng số', `${num(w, 2)} + ${num(q, 2)} = 1 ⇒ E(T) = μ (không chệch)`], ['Var(T) = w₁²Var(T₁) + w₂²Var(T₂)', `=${n3(vt)}`]]),
        steps: [
          numQ('bias', 'K', 'Độ chệch Bias(T) = E(T) − μ của ước lượng gộp T bằng bao nhiêu?', 0, '0', 'Tính E(w₁T₁ + w₂T₂) − μ = (w₁ + w₂)μ − μ.',
            [`w₁ + w₂ = ${num(w, 2)} + ${num(q, 2)} = 1.`, 'Ô đầu.', 'Bias = (w₁ + w₂ − 1)μ = 0.', '0', 'Tổng trọng số bằng 1 bảo toàn tính không chệch.'],
            { wrongs: [['param-moves', w - q, 'Lấy hiệu hai trọng số', 'Tổng trọng số bằng 1 nên E(T) = μ, độ chệch bằng 0.']] }),
          numQ('vt', 'K', 'Phương sai Var(T) của ước lượng gộp độc lập này bằng bao nhiêu?', vt, '1', 'Nhớ bình phương từng trọng số: w₁²·Var(T₁) + w₂²·Var(T₂).',
            [`${num(w, 2)}²×${v1} + ${num(q, 2)}²×${v2}.`, 'Ô thứ hai.', 'Độc lập ⇒ Var(w₁T₁ + w₂T₂) = w₁²Var(T₁) + w₂²Var(T₂).', `=${n3(vt)}`, 'Nhỏ hơn phương sai phòng thí nghiệm yếu hơn.', 'Ghép tuyến tính các ước lượng độc lập không chệch với tổng trọng số bằng 1 vừa giữ không chệch vừa giảm phương sai.'],
            { tol: 0.02, wrongs: [['mse-formula', w * v1 + q * v2, 'Quên bình phương trọng số w₁, w₂', 'Hệ số nhân khi đưa vào phương sai phải bình phương!']] })
        ]
      };
    }
  },
  {
    id: '6.1-S3-a', level: 'S3', transfer: true, context: 'không coi tham số giả định trong mô phỏng là tham số thật ngoài đời', structure: 'plug-in-se-honesty', skills: ['mse-formula', 'same-phat-same-trust', 'unbiased-means-exact'],
    sample: { x: 80, n: 100 },
    draw: drawFrom({ x: [70, 80, 90], n: [100, 400] }),
    valid: () => true,
    build: ({ x, n }) => {
      const ph = x / n; const seHat = Math.sqrt(ph * (1 - ph) / n);
      return {
        prompt: `${DATA}Ngoài thực tế, kiểm tra n = ${n} hồ sơ độc lập thấy x = ${x} hồ sơ hợp lệ (p̂ = ${num(ph, 2)}). Tham số thật p của toàn bộ kho hồ sơ là CHƯA BIẾT.`,
        fig: F([['Tham số thật p', 'Chưa biết (mục tiêu cần ước lượng)'], ['Ước lượng điểm p̂', `${x}/${n} = ${num(ph, 2)}`], ['SE ước lượng từ mẫu √[p̂(1−p̂)/n]', `=${n4(seHat)}`]]),
        steps: [
          numQ('se', 'K', 'Vì chưa biết p thật, ta ước lượng sai số chuẩn SE_ước_lượng = √[p̂(1 − p̂)/n] bằng bao nhiêu?', seHat, '1 2', 'Thay p̂ vào √[p̂(1 − p̂) / n].',
            [`p̂ = ${num(ph, 2)}, n = ${n}.`, 'Hai ô cuối.', 'SE_hat = √[p̂(1 − p̂)/n].', `√(${num(ph * (1 - ph), 2)} / ${n}) = ${n4(seHat)}`, 'Đây là ước lượng của SE thật.'],
            { tol: 0.001, wrongs: [['mse-formula', ph * (1 - ph) / n, 'Quên lấy căn bậc hai', 'Phải lấy căn bậc hai để ra SE.']] }),
          pickQ('honest', 'T', 'Khi viết báo cáo kỹ thuật cho kết quả thực tế trên, cách diễn đạt nào chuẩn xác nhất?', [
            [`Báo cáo p̂ = ${num(ph * 100, 0)}% với SE ước lượng ≈ ${num(seHat * 100, 1)}% (n = ${n}), và ghi rõ p thật chưa biết chứ không nói “p thật bằng ${num(ph, 2)}”`, null, 'Đúng: ngoài phòng mô phỏng ta không bao giờ biết p thật, cả tâm lẫn SE đều được ước lượng từ mẫu!'],
            [`Khẳng định tham số tổng thể p chắc chắn bằng đúng ${num(ph, 2)} vì p̂ là ước lượng không chệch`, 'unbiased-means-exact', 'p̂ = 0,80 chỉ là một giá trị quan sát; p thật có thể là 0,77 hay 0,83.'],
            [`Không cần nêu n = ${n} vì p̂ = ${num(ph, 2)} đã chứa đủ mọi thông tin`, 'same-phat-same-trust', 'Thiếu n và SE thì người đọc không thể đánh giá độ tin cậy.']
          ], '0 1 2', 'Ngoài thực tế ta có biết ô đầu tiên (p thật) không?',
          ['Mô phỏng thì đặt trước p để học; thực tế thì chỉ thấy p̂ và n.', 'Cả ba ô.', 'Thay p bằng p̂ gọi là ước lượng plug-in cho SE.', 'Khi n nhỏ hoặc x sát 0, n thì plug-in SE = √[p̂(1−p̂)/n] có thể rất kém (như bài 6.3 sẽ thấy!).', 'Luôn ghi kèm cỡ mẫu n và giả định lấy mẫu độc lập.', 'Không bao giờ viết p = p̂ trong báo cáo thực nghiệm.', 'Phân biệt “thế giới mô phỏng biết θ” và “thế giới thực chỉ biết dữ liệu” là bước trưởng thành của người làm thống kê.'])
        ]
      };
    }
  },
  {
    id: '6.1-S3-b', level: 'S3', transfer: true, context: 'chọn cỡ mẫu tối ưu hóa tổng chi phí đo cộng thiệt hại MSE', structure: 'decision-cost-plus-mse', skills: ['mse-formula', 'same-phat-same-trust'],
    sample: { kCost: 100, cSample: 1 },
    draw: drawFrom({ kCost: [64, 100, 144], cSample: [1, 4] }),
    valid: ({ kCost, cSample }) => Number.isInteger(Math.sqrt(kCost / cSample)),
    build: ({ kCost, cSample }) => {
      const nOpt = Math.sqrt(kCost / cSample);
      const totalAtOpt = cSample * nOpt + kCost / nOpt;
      return {
        prompt: `${DATA}Ước lượng không chệch X̄ có MSE = Var(X̄) = 1/n. Thiệt hại do ước lượng sai tỷ lệ với ${kCost}·MSE = ${kCost}/n (triệu), còn chi phí thu mẫu là ${cSample}·n (triệu). Tổng chi phí kỳ vọng: C(n) = ${cSample}n + ${kCost}/n.`,
        fig: T(['Lựa chọn', 'Chi phí mẫu', 'Thiệt hại sai số', 'Tổng C(n)'], [['n = 1 (quá ít mẫu)', cSample, kCost, cSample + kCost], [`n = ${nOpt} (cân bằng)`, `=${cSample * nOpt}`, `=${kCost / nOpt}`, `=${totalAtOpt}`]]),
        steps: [
          numQ('tot', 'K', `Tại cỡ mẫu cân bằng n = ${nOpt}, tổng chi phí kỳ vọng C(${nOpt}) bằng bao nhiêu triệu?`, totalAtOpt, 'r1', 'Thay n vào c·n + k/n.',
            [`Chi phí mẫu = ${cSample * nOpt}, thiệt hại sai số = ${kCost / nOpt}.`, 'Hàng 2.', 'C(n) = c·n + k/n (đạt cực tiểu khi c·n = k/n).', `${cSample * nOpt} + ${kCost / nOpt} = ${totalAtOpt} triệu`, `Thấp hơn nhiều so với n = 1 (${cSample + kCost} triệu).`, 'Độ bất định MSE không chỉ là khái niệm lý thuyết mà quy đổi trực tiếp ra chi phí rủi ro để tối ưu ngân sách thu thập dữ liệu.'],
            { unit: 'triệu', wrongs: [['mse-formula', cSample * nOpt, 'Chỉ tính tiền thu mẫu', 'Cần cộng cả thiệt hại kỳ vọng do sai số ước lượng.'], ['same-phat-same-trust', cSample + kCost, 'Lấy tổng ở n = 1', `Đề hỏi tại n = ${nOpt}.`]] })
        ]
      };
    }
  },
  {
    id: '6.1-S3-c', level: 'S3', transfer: true, context: 'làm trơn Laplace (cộng giả đếm) trên mẫu nhỏ để giảm MSE', structure: 'laplace-smoothing-estimator', skills: ['unbiased-means-exact', 'mse-formula', 'same-phat-same-trust'],
    sample: { x: 0, n: 8 },
    draw: drawFrom({ x: [0, 1], n: [6, 8, 10] }),
    valid: ({ x, n }) => apart([(x + 1) / (n + 2), x / n], 0.05),
    build: ({ x, n }) => {
      const phat = x / n; const smooth = (x + 1) / (n + 2);
      return {
        prompt: `${DATA}Một mặt hàng mới có n = ${n} lượt xem đầu tiên và x = ${x} lượt mua. Ước lượng tỷ lệ mẫu thô là p̂ = ${x}/${n}; hệ thống gợi ý dùng ước lượng làm trơn Laplace p̃ = (x + 1)/(n + 2).`,
        fig: F([['Tỷ lệ mẫu thô p̂ = x/n', `${n3(phat)}`], ['Làm trơn Laplace (x + 1)/(n + 2)', `=${n3(smooth)}`]]),
        steps: [
          numQ('sm', 'K', `Giá trị ước lượng làm trơn p̃ = (${x} + 1)/(${n} + 2) bằng bao nhiêu?`, smooth, '1', 'Cộng 1 vào tử và cộng 2 vào mẫu.',
            [`x = ${x}, n = ${n}.`, 'Ô thứ hai.', '(x + 1) / (n + 2).', `${x + 1} / ${n + 2} = ${n4(smooth)}`, 'Tránh sụp về 0 tuyệt đối khi mới có rất ít lượt xem.'],
            { tol: 0.002, wrongs: [['same-phat-same-trust', phat, `Dùng luôn p̂ = ${n3(phat)}`, 'Đề hỏi ước lượng làm trơn (x+1)/(n+2).'], ['mse-formula', (x + 1) / n, 'Quên cộng 2 ở mẫu số', 'Cộng 1 thành công và 1 thất bại giả định nên mẫu số là n + 2.']] }),
          pickQ('why', 'T', 'Tại sao hệ thống xếp hạng thương mại điện tử lại chấp nhận dùng p̃ (hơi chệch nhẹ về 0,5) thay vì p̂ không chệch khi n rất nhỏ?', [
            ['Vì trên mẫu cực nhỏ, p̂ dao động cực đoan (0% hoặc 100%); làm trơn kéo nhẹ về trung tâm giúp giảm mạnh phương sai và ổn định xếp hạng', null, 'Đúng: ứng dụng thực tiễn điển hình của đánh đổi Bias–Variance trên dữ liệu thưa!'],
            ['Vì p̃ là ước lượng không chệch với mọi giá trị p thật', 'unbiased-means-exact', 'p̃ có chệch nhẹ về 0,5 khi p ≠ 0,5 (và độ chệch này tự tắt dần về 0 khi n lớn!).'],
            [`Vì với ${x}/${n} lượt mua thì chắc chắn mặt hàng có xác suất mua thật đúng bằng ${n3(phat)}`, 'same-phat-same-trust', `${n} lượt xem là quá ít để khẳng định tỷ lệ thật đúng bằng ${x}/${n}!`]
          ], '0 1', 'Nếu 1 sản phẩm mới 1/1 lượt mua (p̂ = 100%) xếp trên sản phẩm 950/1.000 lượt mua (95%) thì có hợp lý không?',
          [`p̂ = ${n3(phat)} vs p̃ = ${n3(smooth)}; khi n = 1000 hai số gần như trùng nhau.`, 'Cả hai ô.', 'Khi n nhỏ, giảm phương sai quan trọng hơn không chệch tuyệt đối.', 'Khi n → ∞, (x+1)/(n+2) → x/n nên độ chệch tự biến mất (tiệm cận không chệch).', 'Đây cũng là trực giác dẫn sang khoảng Wilson ở bài 6.3.', 'Kiểm với n = 1.000 để thấy p̃ ≈ p̂.', 'Làm trơn Laplace cho thấy cách kỹ sư AI kiểm soát bất định lấy mẫu ngay trong thuật toán sản phẩm.'])
        ]
      };
    }
  },
  {
    id: '6.1-F-a', level: 'F', context: 'tính độ chệch Bias = E(T) − θ', structure: 'base-bias-def', skills: ['param-moves', 'unsure'],
    sample: { theta: 50, et: 47 },
    draw: drawFrom({ theta: [50, 100], et: [47, 54] }),
    valid: ({ theta, et }) => theta !== et,
    build: ({ theta, et }) => ({
      prompt: `${DATA}Tham số thật cố định là θ = ${theta}. Trung bình dài hạn của công thức ước lượng T qua vô hạn mẫu là E(T) = ${et}.`,
      fig: F([['Tham số thật θ', theta], ['Kỳ vọng ước lượng E(T)', et], ['Bias(T) = E(T) − θ', `=${et - theta}`]]),
      steps: [numQ('b', 'K', 'Độ chệch Bias(T) = E(T) − θ bằng bao nhiêu (giữ đúng dấu)?', et - theta, '0 1 2', 'Lấy E(T) trừ θ.',
        [`E(T) = ${et}, θ = ${theta}.`, 'Cả ba ô.', 'Bias(T) = E(T) − θ.', `${et} − ${theta} = ${et - theta}`, et < theta ? 'Âm: chệch thấp.' : 'Dương: chệch cao.', 'Độ chệch bằng 0 khi và chỉ khi tâm trung bình dài hạn của ước lượng trùng với tham số thật.'],
        { wrongs: [['param-moves', theta - et, 'Đảo chiều lấy θ − E(T)', 'Định nghĩa chuẩn là Bias(T) = E(T) − θ.']] })]
    })
  },
  {
    id: '6.1-F-b', level: 'F', context: 'tính MSE từ phương sai và độ chệch', structure: 'base-mse-add', skills: ['mse-formula', 'unsure'],
    sample: { v: 4, b: -3 },
    draw: drawFrom({ v: [2, 4, 5], b: [-3, 2, 3] }),
    valid: ({ v, b }) => apart([v + b * b, v + Math.abs(b), v], 1),
    build: ({ v, b }) => ({
      prompt: `${DATA}Một ước lượng T có phương sai Var(T) = ${v} và độ chệch Bias(T) = ${b}.`,
      fig: F([['Var(T)', v], ['Bias(T)²', `(${b})² =${b * b}`], ['MSE(T) = Var + Bias²', `=${v + b * b}`]]),
      steps: [numQ('mse', 'K', 'MSE(T) bằng bao nhiêu?', v + b * b, '0 1 2', 'Cộng Var(T) với bình phương của Bias(T).',
        [`Var = ${v}, (${b})² = ${b * b}.`, 'Cả ba ô.', 'MSE = Var + Bias².', `${v} + ${b * b} = ${v + b * b}`, 'Bình phương độ chệch âm vẫn ra số dương!', 'Cả phương sai lẫn độ chệch (dù âm hay dương) đều làm tăng MSE.'],
        { wrongs: [['mse-formula', v + b, 'Cộng thẳng Bias âm làm giảm MSE', 'Bias phải bình phương nên luôn ≥ 0!'], ['mse-formula', v + Math.abs(b), 'Cộng |Bias| chưa bình phương', 'Phải cộng Bias².']] })]
    })
  },
  {
    id: '6.1-F-c', level: 'F', context: 'so độ bất định của hai ước lượng không chệch theo cỡ mẫu', structure: 'base-se-ratio', skills: ['same-phat-same-trust', 'unsure'],
    sample: { nA: 25, nB: 100 },
    draw: drawFrom({ nA: [25], nB: [100, 225, 400] }),
    valid: () => true,
    build: ({ nA, nB }) => {
      const k = Math.sqrt(nB / nA);
      return {
        prompt: `${DATA}Từ cùng tổng thể (cùng σ), Nhóm A lấy mẫu độc lập n_A = ${nA}, Nhóm B lấy mẫu độc lập n_B = ${nB}.`,
        fig: F([['Nhóm A', `n_A = ${nA} → SE_A = σ/${Math.sqrt(nA)}`], ['Nhóm B', `n_B = ${nB} → SE_B = σ/${Math.sqrt(nB)}`], ['Tỷ số SE_A / SE_B', `=${k}`]]),
        steps: [numQ('k', 'K', 'Sai số chuẩn của Nhóm A lớn gấp bao nhiêu lần Nhóm B (SE_A / SE_B)?', k, '0 1 2', 'Tính √(n_B / n_A).',
          [`n_A = ${nA}, n_B = ${nB}.`, 'Cả ba ô.', 'SE_A / SE_B = √(n_B / n_A).', `√(${nB} / ${nA}) = ${k}`, `Không phải ${nB / nA} lần.`, 'Cùng công thức không chệch nhưng cỡ mẫu lớn gấp k² lần giúp thu hẹp sai số chuẩn k lần.'],
          { wrongs: [['same-phat-same-trust', nB / nA, `Trả lời ${nB / nA} lần (quên căn)`, 'Tỷ số phương sai mới là n_B/n_A, còn tỷ số SE là √(n_B/n_A).']] })]
      };
    }
  }
];
export default templates;

export const contrasts = {
  'param-moves': {
    title: 'Tham số tổng thể θ (đứng yên) vs Thống kê mẫu T (nhảy theo mẫu)', cases: [
      { name: 'Tham số θ (μ, p, σ)', fig: F([['Thuộc về cả tổng thể', 'Hằng số cố định chưa biết']]), hl: '0', text: 'Không đổi khi ta lấy mẫu khác.' },
      { name: 'Thống kê T (x̄, p̂, s)', fig: F([['Tính từ n quan sát', 'Đổi giá trị mỗi lần lấy mẫu mới']]), hl: '0', text: 'Là biến ngẫu nhiên dao động quanh tâm kỳ vọng.' }],
    ask: 'Đại lượng đang nói tới được tính từ mẫu n quan sát hay thuộc về toàn bộ tổng thể?'
  },
  'unbiased-means-exact': {
    title: 'Không chệch E(T) = θ ≠ Đúng khít trên từng mẫu', cases: [
      { name: 'Từng mẫu hữu hạn', fig: F([['Mẫu 1: 248,2 · Mẫu 2: 251,4', 'Mỗi mẫu đều lệch ngẫu nhiên']]), hl: '0', text: 'SE = σ/√n > 0 với mọi n hữu hạn.' },
      { name: 'Trung bình vô hạn mẫu', fig: F([['E(X̄) = μ', 'Không lệch thiên về một phía']]), hl: '0', text: 'Đó là toàn bộ ý nghĩa của chữ “không chệch”.' }],
    ask: 'Không chệch nói về một mẫu đơn lẻ hay trung bình qua rất nhiều lần lấy mẫu?'
  },
  'mse-formula': {
    title: 'Tổng sai số MSE = Phương sai + (Độ chệch)²', cases: [
      { name: 'Tăng cỡ mẫu n', fig: F([['Var = σ²/n ↓', 'Giảm phần dao động ngẫu nhiên']]), hl: '0', text: 'Không giảm được phần Bias².' },
      { name: 'Sửa khung mẫu / hiệu chuẩn', fig: F([['Bias² ↓', 'Kéo tâm ước lượng về đúng θ']]), hl: '0', text: 'Hạ được mức sàn sai số hệ thống.' }],
    ask: 'Bạn đã cộng đủ cả Var(T) và bình phương Bias(T)² chưa?'
  }
};
contrasts['same-phat-same-trust'] = contrasts['unbiased-means-exact'];
contrasts.default = contrasts['param-moves'];
