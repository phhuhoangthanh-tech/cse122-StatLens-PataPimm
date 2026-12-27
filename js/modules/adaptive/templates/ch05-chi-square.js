/** Bài 5.5 · Phân phối mẫu của phương sai S² và phân phối Chi bình phương χ²(n − 1). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'wrong-chi-df': { dim: 'K', label: 'Dùng n thay vì (n − 1) cho bậc tự do df hoặc trong tử số thống kê (n − 1)s²/σ₀²' },
  'forgot-square-sigma': { dim: 'K', label: 'Quên bình phương độ lệch chuẩn s hoặc σ₀ khi tính Q = (n − 1)s²/σ₀²' },
  'non-normal-chi': { dim: 'C', label: 'Áp dụng suy luận χ² về phương sai cho dữ liệu lệch mạnh / có ngoại lai (tưởng CLT bảo vệ được S²)' },
  'chi-moments-shape': { dim: 'C', label: 'Nghĩ χ² nhận giá trị âm, đối xứng quanh 0 như Z, hoặc có phương sai bằng df thay vì 2·df' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '5.5-S1-a', level: 'S1', context: 'tính bậc tự do df = n − 1 và thống kê Q từ s² và σ₀²', structure: 'q-from-variances', skills: ['wrong-chi-df', 'forgot-square-sigma'],
    sample: { n: 10, s2: 4, v0: 3 },
    draw: drawFrom({ n: [7, 10, 13, 16], s2: [4, 6, 8], v0: [2, 3] }),
    valid: ({ n, s2, v0 }) => apart([(n - 1) * s2 / v0, n * s2 / v0, s2 / v0, n - 1], 0.5),
    build: ({ n, s2, v0 }) => {
      const df = n - 1; const q = df * s2 / v0;
      return {
        prompt: `${DATA}Mẫu ngẫu nhiên độc lập n = ${n} quan sát từ tổng thể Chuẩn có phương sai mẫu s² = ${s2}, đối chiếu với phương sai thiết kế σ₀² = ${v0}.`,
        fig: F([['Cỡ mẫu n', n], ['Bậc tự do df = n − 1', `=${df}`], ['Thống kê Q = (n − 1)s² / σ₀²', `=${n2(q)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df của phân phối χ² bằng bao nhiêu?', df, '0 1', 'Trừ 1 bậc tự do do ước lượng μ bằng x̄: df = n − 1.',
            [`n = ${n}.`, 'Ô 1 và ô 2.', 'df = n − 1.', `${n} − 1 = ${df}`, 'Nhỏ hơn n đúng 1 đơn vị.'],
            { wrongs: [['wrong-chi-df', n, `Lấy luôn n = ${n}`, 'Mất 1 bậc tự do do ràng buộc Σ(xᵢ − x̄) = 0.']] }),
          numQ('q', 'K', 'Giá trị thống kê Q = (n − 1)s² / σ₀² bằng bao nhiêu?', q, '1 2', 'Nhân df với s² rồi chia cho σ₀².',
            [`df = ${df}, s² = ${s2}, σ₀² = ${v0}.`, 'Hai ô cuối.', 'Q = (n − 1)s² / σ₀².', `${df} × ${s2} / ${v0} = ${n2(q)}`, 'Luôn không âm.', 'Dưới giả định tổng thể Chuẩn, thống kê Q chuẩn hóa phương sai mẫu về phân phối χ²(n − 1).'],
            { tol: 0.02, wrongs: [['wrong-chi-df', n * s2 / v0, `Nhân với n = ${n} thay vì n − 1`, 'Tử số phải dùng (n − 1)s².'], ['forgot-square-sigma', s2 / v0, 'Quên nhân (n − 1)', 'Tỷ số s²/σ₀² phải nhân với bậc tự do (n − 1).']] })
        ]
      };
    }
  },
  {
    id: '5.5-S1-b', level: 'S1', context: 'tính thống kê χ² khi đề cho độ lệch chuẩn s và σ₀ (chưa bình phương)', structure: 'q-from-sds', skills: ['forgot-square-sigma', 'wrong-chi-df', 'chi-moments-shape'],
    sample: { n: 12, s: 3, sig0: 2 },
    draw: drawFrom({ n: [9, 12, 17], s: [3, 4, 5], sig0: [2] }),
    valid: ({ n, s, sig0 }) => apart([(n - 1) * s * s / (sig0 * sig0), n * s * s / (sig0 * sig0), (n - 1) * s / sig0], 1),
    build: ({ n, s, sig0 }) => {
      const df = n - 1; const q = df * s * s / (sig0 * sig0);
      return {
        prompt: `${DATA}Mẫu n = ${n} gói hàng từ tổng thể Chuẩn có độ lệch chuẩn mẫu s = ${s} g, so với độ lệch chuẩn thiết kế σ₀ = ${sig0} g.`,
        fig: T(['Đại lượng', 'Độ lệch chuẩn (g)', 'Phương sai (g²)'], [['Mẫu (n = ' + n + ')', s, `=${s * s}`], ['Thiết kế', sig0, `=${sig0 * sig0}`]]),
        steps: [
          numQ('q', 'K', 'Giá trị thống kê Q = (n − 1)s² / σ₀² bằng bao nhiêu?', q, 'r0 r1', 'Bình phương cả s lẫn σ₀ trước, rồi nhân với (n − 1)!',
            [`df = ${df}, s² = ${s * s}, σ₀² = ${sig0 * sig0}.`, 'Cột Phương sai (g²).', 'Q = (n − 1)·(s / σ₀)².', `${df} × ${s * s} / ${sig0 * sig0} = ${n2(q)}`, 'Không đơn vị vì g²/g² triệt tiêu.'],
            { tol: 0.02, wrongs: [['forgot-square-sigma', df * s / sig0, `Quên bình phương: tính ${df}×${s}/${sig0}`, 'Đề cho s và σ₀ (độ lệch chuẩn), công thức χ² dùng phương sai s² và σ₀²!'], ['wrong-chi-df', n * s * s / (sig0 * sig0), `Nhân với n = ${n}`, 'Phải nhân với df = n − 1.']] }),
          pickQ('sign', 'C', 'Nếu trong một phép đo khác s < σ₀ (mẫu ổn định hơn mốc thiết kế), giá trị thống kê Q sẽ nằm ở đâu?', [
            [`Vẫn dương (0 < Q < ${df}), nằm bên trái tâm df = ${df} chứ không bao giờ âm`, null, 'Đúng: Q là tích và thương các số không âm nên luôn ≥ 0!'],
            ['Q chuyển sang mang dấu âm giống thống kê Z', 'chi-moments-shape', 'Phương sai không thể âm nên χ² chỉ sống trên nửa trục không âm [0; +∞).'],
            ['Q đúng bằng 0', 'forgot-square-sigma', 'Q chỉ bằng 0 khi mọi điểm trong mẫu giống hệt nhau (s = 0).']
          ], 'c2', 'Tử số (n−1)s² và mẫu số σ₀² có thể âm không?',
          [`0 ≤ Q < ${df} khi s < σ₀.`, 'Cột cuối.', 'χ² nhận giá trị trên [0; +∞), tâm tại df.', 'Khi s = σ₀ thì Q = df; s < σ₀ thì 0 ≤ Q < df; s > σ₀ thì Q > df.', 'Đây là khác biệt lớn so với Z hay t (đối xứng quanh 0).', 'Thấy χ² âm là biết chắc tính sai!', 'Ghi nhớ mốc chuẩn: s² = σ₀² tương ứng Q = df (chứ không phải Q = 0).'])
        ]
      };
    }
  },
  {
    id: '5.5-S1-c', level: 'S1', context: 'cập nhật tâm và phương sai của χ² khi đổi cỡ mẫu n', structure: 'chi-mean-and-var', skills: ['chi-moments-shape', 'wrong-chi-df'],
    sample: { n: 15 },
    draw: drawFrom({ n: [10, 15, 20, 25] }),
    valid: ({ n }) => apart([n - 1, 2 * (n - 1), n, 2 * n], 0.5),
    build: ({ n }) => {
      const df = n - 1;
      return {
        prompt: `${DATA}Xét thống kê Q = (n − 1)S² / σ² của mẫu ngẫu nhiên cỡ n = ${n} rút từ tổng thể Chuẩn N(μ, σ²).`,
        fig: F([['Cỡ mẫu n', n], ['Bậc tự do df = n − 1', `=${df}`], ['Kỳ vọng E(Q) = df', `=${df}`], ['Phương sai Var(Q) = 2·df', `=${2 * df}`]]),
        steps: [
          numQ('eq', 'K', 'Kỳ vọng (trung bình) E(Q) của thống kê χ² này bằng bao nhiêu?', df, '1 2', 'Kỳ vọng của χ²(df) đúng bằng bậc tự do df = n − 1.',
            [`n = ${n} ⇒ df = ${df}.`, 'Ô 2 và ô 3.', 'E(χ²_df) = df.', `${df}`, 'Đổi n làm toàn bộ trục và tâm χ² dịch theo df.'],
            { wrongs: [['wrong-chi-df', n, `Trả lời n = ${n}`, 'df = n − 1 chứ không phải n.'], ['chi-moments-shape', 0, 'Nghĩ tâm ở 0 như Chuẩn tắc Z', 'χ² luôn dương và có tâm tại df.']] }),
          numQ('vq', 'K', 'Phương sai Var(Q) của phân phối χ²(n − 1) bằng bao nhiêu?', 2 * df, '3', 'Phương sai của χ²(df) bằng 2·df.',
            [`df = ${df}.`, 'Ô cuối.', 'Var(χ²_df) = 2·df.', `2 × ${df} = ${2 * df}`, 'Gấp đôi kỳ vọng.', 'Khi tăng n, cả tâm (n − 1) lẫn độ rộng √(2(n − 1)) của phân phối χ² đều dịch chuyển và mở rộng.'],
            { wrongs: [['chi-moments-shape', df, `Trả lời ${df} (quên nhân 2)`, 'Poisson mới có Var = E; còn χ²(df) có Var = 2·df!'], ['wrong-chi-df', 2 * n, `Tính 2n = ${2 * n}`, 'Phải nhân 2 với df = n − 1.']] })
        ]
      };
    }
  },
  {
    id: '5.5-S2-a', level: 'S2', context: 'đối chiếu Q quan sát với ngưỡng tới hạn đuôi phải χ²', structure: 'compare-critical-chi', skills: ['wrong-chi-df', 'chi-moments-shape'],
    sample: { n: 10, s2: 4, v0: 2 },
    draw: drawFrom({ n: [10], s2: [4, 5, 6], v0: [2] }),
    valid: ({ n, s2, v0 }) => (n - 1) * s2 / v0 > 16.92,
    build: ({ n, s2, v0 }) => {
      const df = n - 1; const q = df * s2 / v0; const crit = 16.92;
      return {
        prompt: `${DATA}Dây chuyền đóng gói (giả định Chuẩn) yêu cầu phương sai không vượt σ₀² = ${v0}. Kiểm tra n = ${n} gói thu được s² = ${s2}. Biết ngưỡng đuôi phải 5% của χ²(9) là 16,92 (còn của χ²(10) là 18,31).`,
        fig: B([['Tâm kỳ vọng (df = 9)', df], ['Ngưỡng 95% χ²(9)', crit], ['Q quan sát', q, true]]),
        steps: [
          numQ('q', 'K', 'Tính giá trị thống kê Q quan sát?', q, '2', 'Tính (10 − 1) × s² / σ₀².',
            [`df = 9, s² = ${s2}, σ₀² = ${v0}.`, 'Thanh Q quan sát.', 'Q = 9 × s² / 2.', `9 × ${s2} / ${v0} = ${n2(q)}`, `Lớn hơn ngưỡng 16,92.`],
            { tol: 0.02, wrongs: [['wrong-chi-df', n * s2 / v0, `Tính 10 × ${s2} / ${v0}`, 'Phải dùng df = 9, không dùng n = 10.']] }),
          pickQ('judge', 'C', 'So Q quan sát với đúng ngưỡng bậc tự do, ta nhận định gì?', [
            [`Q = ${n2(q)} > 16,92 (ngưỡng df = 9): rơi vào đuôi phải 5%, có dấu hiệu độ biến động vượt mức thiết kế (dưới giả định Chuẩn)`, null, 'Đúng: tra đúng ngưỡng df = 9 và nêu kèm giả định Chuẩn.'],
            [`So với ngưỡng 18,31 của df = 10`, 'wrong-chi-df', 'Cỡ mẫu n = 10 có bậc tự do df = 9, không được tra dòng df = 10!'],
            [`Chứng minh chắc chắn 100% σ² thật bằng đúng ${s2}`, 'chi-moments-shape', 'Thống kê mẫu chỉ cung cấp bằng chứng vượt ngưỡng chứ không đồng nhất s² với σ².']
          ], '1 2', 'Phải so Q với ngưỡng của df = 9 hay df = 10?',
          [`Q = ${n2(q)} > 16,92 (df = 9).`, 'Hai thanh cuối.', 'Bậc tự do quyết định cả tử số Q lẫn dòng tra bảng χ².', `Tra nhầm dòng df = 10 sẽ đổi ngưỡng từ 16,92 thành 18,31; Q nằm giữa hai số đó thì bị bỏ lọt cảnh báo.`, 'Cần kiểm tra thêm dữ liệu không bị lệch bởi 1 gói ngoại lai trước khi dừng máy.', 'Kiểm cả hai nơi xuất hiện n − 1.', 'Nhầm df = n thay vì n − 1 làm sai đồng thời cả giá trị thống kê lẫn ngưỡng tra bảng.'])
        ]
      };
    }
  },
  {
    id: '5.5-S2-b', level: 'S2', context: 'khôi phục phương sai mẫu s² từ thống kê Q đã báo cáo', structure: 'invert-q-to-s2', skills: ['wrong-chi-df', 'forgot-square-sigma'],
    sample: { n: 16, q: 21, sig0: 2 },
    draw: drawFrom({ n: [11, 16, 21], q: [15, 20, 25], sig0: [2, 3] }),
    valid: ({ n, q, sig0 }) => { const s2 = q * sig0 * sig0 / (n - 1); return s2 !== n - 1 && apart([s2, q * sig0 * sig0 / n, q * sig0 / (n - 1), n - 1], 0.25); },
    build: ({ n, q, sig0 }) => {
      const df = n - 1; const s2 = q * sig0 * sig0 / df;
      return {
        prompt: `${DATA}Báo cáo kiểm tra chất lượng trên mẫu n = ${n} (tổng thể Chuẩn, độ lệch chuẩn mốc σ₀ = ${sig0}) ghi giá trị thống kê Q = ${q}.`,
        fig: F([['Đã biết', `n = ${n} (df = ${df}), σ₀ = ${sig0} (σ₀² = ${sig0 * sig0})`], ['Thống kê Q', q], ['Khôi phục s² = Q·σ₀² / (n − 1)', `=${n2(s2)}`]]),
        steps: [
          numQ('s2', 'K', 'Phương sai mẫu s² của lô kiểm tra này bằng bao nhiêu?', s2, '0 1 2', 'Đảo công thức Q = (n − 1)s² / σ₀² ⇒ s² = Q · σ₀² / (n − 1).',
            [`Q = ${q}, σ₀² = ${sig0 * sig0}, df = ${df}.`, 'Cả ba ô.', 's² = Q · σ₀² / (n − 1).', `${q} × ${sig0 * sig0} / ${df} = ${n2(s2)}`, `Kiểm ngược: ${df} × ${n2(s2)} / ${sig0 * sig0} = ${q}.`, 'Nắm vững vai trò của từng thành phần giúp đọc ngược và kiểm toán nhanh mọi báo cáo QC.'],
            { tol: 0.02, wrongs: [['wrong-chi-df', q * sig0 * sig0 / n, `Chia cho n = ${n}`, 'Công thức gốc nhân với (n − 1) nên khi đảo phải chia cho (n − 1).'], ['forgot-square-sigma', q * sig0 / df, `Nhân với σ₀ = ${sig0} thay vì σ₀²`, 'Phải nhân với phương sai mốc σ₀².']] })
        ]
      };
    }
  },
  {
    id: '5.5-S2-c', level: 'S2', context: 'giải thích vì sao mất đúng 1 bậc tự do từ ràng buộc x̄', structure: 'explain-df-loss', skills: ['wrong-chi-df', 'chi-moments-shape'],
    sample: { n: 8 },
    draw: drawFrom({ n: [5, 8, 12, 20] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Từ n = ${n} biến Chuẩn độc lập X₁, …, Xₙ ~ N(μ, σ²): nếu BIẾT CHẮC μ thật thì Σ[(Xᵢ − μ)/σ]² ~ χ²(${n}); nhưng thực tế chưa biết μ nên phải thay bằng trung bình mẫu X̄.`,
      fig: T(['Trường hợp', 'Công thức tổng chuẩn hóa', 'Bậc tự do df'], [['Biết chắc μ thật', 'Σ (Xᵢ − μ)² / σ²', n], ['Thay μ bằng X̄ mẫu', 'Σ (Xᵢ − X̄)² / σ² = (n − 1)S² / σ²', `=${n - 1}`]]),
      steps: [
        numQ('df', 'K', `Khi thay μ chưa biết bằng X̄ từ mẫu n = ${n}, bậc tự do còn lại là bao nhiêu?`, n - 1, '1.2', 'Mất 1 bậc tự do do 1 ràng buộc tuyến tính Σ(Xᵢ − X̄) = 0.',
          [`n = ${n}, trừ 1 ràng buộc.`, 'Ô df hàng 2.', 'df = n − 1.', `${n} − 1 = ${n - 1}`, 'Nhỏ hơn trường hợp biết μ đúng 1 bậc.'],
          { wrongs: [['wrong-chi-df', n, `Giữ nguyên ${n}`, 'Ước lượng μ bằng X̄ làm mất 1 bậc tự do.']] }),
        pickQ('why', 'C', 'Điều gì trực tiếp làm giảm 1 bậc tự do khi thay μ bằng X̄ (theo ý nghĩa định lý Cochran)?', [
          ['Vì các độ lệch (Xᵢ − X̄) bị khóa bởi 1 phương trình Σ(Xᵢ − X̄) = 0 nên chỉ có n − 1 chiều biến thiên độc lập', null, 'Đúng: X̄ co sát theo mẫu làm tổng bình phương hụt đi trung bình 1·σ².'],
          ['Vì ta phải vứt bỏ 1 quan sát ngoại lai ra khỏi mẫu trước khi tính s²', 'wrong-chi-df', 'Tất cả n quan sát đều được dùng để tính s²; không bỏ đi điểm dữ liệu nào cả!'],
          ['Vì χ² luôn phải có bậc tự do lẻ', 'chi-moments-shape', 'df = n − 1 chẵn hay lẻ tùy thuộc n lẻ hay chẵn.']
        ], 'r0 r1', 'Có điểm dữ liệu nào bị xóa khỏi phép tính không?',
        [`Dùng đủ ${n} điểm nhưng có 1 ràng buộc tổng bằng 0.`, 'Hai hàng.', 'Bậc tự do = số thành phần độc lập = n − số tham số trung bình phải ước lượng.', 'Sau này ở hồi quy đường thẳng (ước lượng 2 hệ số a, b), bậc tự do sẽ là n − 2!', 'Hiểu quy tắc này giúp nhớ suốt đời cả n − 1 lẫn n − 2.', 'Kiểm tổng (xᵢ − x̄) trên bất kỳ bộ số nào.', 'Bậc tự do không phải “bỏ bớt dữ liệu”, mà là số chiều tự do còn lại sau khi chốt các ràng buộc ước lượng.'])
      ]
    })
  },
  {
    id: '5.5-S3-a', level: 'S3', transfer: true, context: 'dữ liệu jitter mạng lệch phải nặng có ngoại lai làm hỏng χ²', structure: 'non-normal-outlier-fragility', skills: ['non-normal-chi', 'wrong-chi-df'],
    sample: { n: 40, s2: 18, v0: 4 },
    draw: drawFrom({ n: [35, 40, 50], s2: [12, 18], v0: [4] }),
    valid: () => true,
    build: ({ n, s2, v0 }) => {
      const df = n - 1; const q = df * s2 / v0;
      return {
        prompt: `${DATA}Độ trễ mạng (jitter) có phân phối lệch phải rất nặng và hay có gai đột biến (kurtosis cao, KHÔNG Chuẩn). Kỹ sư thu n = ${n} mẫu thấy s² = ${s2}, σ₀² = ${v0}, tính Q = ${n2(q)} rồi dùng bảng χ²(${df}) vì nghĩ “n = ${n} > 30 nên CLT đã bảo vệ!”.`,
        fig: F([['Tính cho X̄ (trung bình)', `n = ${n} khá lớn → CLT giúp X̄ bớt nhạy với lệch vừa`], ['Tính cho S² (phương sai qua χ²)', 'RẤT NHẠY với đuôi dày/phi chuẩn kể cả khi n > 30!']]),
        steps: [
          numQ('q', 'K', 'Con số Q kỹ sư tính ra bằng bao nhiêu?', q, '1', 'Tính (n − 1)s² / σ₀².',
            [`df = ${df}, s² = ${s2}, σ₀² = ${v0}.`, 'Ô thứ hai.', 'Q = (n − 1)s² / σ₀².', `${df} × ${s2} / ${v0} = ${n2(q)}`, 'Phép nhân chia đúng, nhưng phân phối tham chiếu χ² lại không còn đúng!'],
            { tol: 0.02, wrongs: [['wrong-chi-df', n * s2 / v0, 'Dùng n thay vì n − 1', 'Công thức Q dùng n − 1.']] }),
          pickQ('trap', 'T', 'Phản biện nào đúng về lập luận “n > 30 nên CLT đảm bảo Q tuân theo χ²(n − 1)”?', [
            ['Sai: CLT giúp trung bình mẫu X̄ tiến về Chuẩn, nhưng KHÔNG biến (n−1)S²/σ² của tổng thể đuôi dày thành χ²(n−1); suy luận χ² sẽ báo động giả rất nặng', null, 'Đúng: phương sai mẫu phụ thuộc bậc 4 (kurtosis) của tổng thể nên n > 30 không cứu được giả định Chuẩn!'],
            [`Đúng: cứ n ≥ 30 là mọi công thức thống kê từ Z, t đến χ² đều bỏ qua được giả định Chuẩn`, 'non-normal-chi', 'Đó là ngộ nhận rất nguy hiểm: suy luận χ² cho phương sai cực kỳ kém bền vững (non-robust) với phi chuẩn!'],
            ['Chỉ cần đổi sang dùng df = n là dùng được cho phân phối lệch', 'wrong-chi-df', 'Đổi df sang n không khắc phục được đuôi dày của phân phối gốc.']
          ], '0 1', 'So mức độ bền vững của X̄ (ô 1) với S² (ô 2).',
          ['S² bình phương các điểm đuôi nên dao động mạnh hơn nhiều so với dưới tổng thể Chuẩn.', 'Cả hai ô.', 'Phương sai của S² phụ thuộc trực tiếp vào độ nhọn (kurtosis) của tổng thể, không triệt tiêu khi n tăng!', 'Vì vậy kiểm định/KTC χ² cho σ² chỉ dùng sau khi đã kiểm tra tính gần Chuẩn (Q-Q plot) và không có outlier.', 'Với jitter mạng lệch nặng, nên dùng bootstrap hoặc thước đo bền vững (IQR, MAD).', 'Phân biệt rõ: t-test cho μ khá bền khi n lớn, nhưng χ² cho σ² thì KHÔNG.', 'Không bao giờ đánh đồng sự bền vững của trung bình mẫu (nhờ CLT) với suy luận χ² trên phương sai.'])
        ]
      };
    }
  },
  {
    id: '5.5-S3-b', level: 'S3', transfer: true, context: 'tính phương sai mẫu khi mọi phép đo không đổi s = 0', structure: 'zero-sample-variance-chi', skills: ['forgot-square-sigma', 'chi-moments-shape', 'non-normal-chi'],
    sample: { n: 6, sig0: 2 },
    draw: drawFrom({ n: [5, 6, 8, 10], sig0: [2, 4] }),
    valid: () => true,
    build: ({ n, sig0 }) => ({
      prompt: `${DATA}Một cảm biến nhiệt độ bị kẹt phần cứng hoặc làm tròn quá thô nên cả n = ${n} lần đọc liên tiếp đều trả về đúng 25,0°C (s = 0), trong khi chuẩn thiết kế là σ₀ = ${sig0}°C.`,
      fig: F([['Dữ liệu mẫu', `${n} số bằng nhau 25,0 → s = 0`], ['Thống kê Q = (n−1)s²/σ₀²', '=0'], ['Chẩn đoán thực tế', 'Q = 0 bất thường: nghi cảm biến kẹt hoặc độ phân giải quá thô!']]),
      steps: [
        numQ('q', 'K', 'Giá trị thống kê Q = (n − 1)s² / σ₀² trong trường hợp s = 0 bằng bao nhiêu?', 0, '0 1', 'Khi s = 0 thì tử số bằng 0.',
          [`s = 0, df = ${n - 1}, σ₀ = ${sig0}.`, 'Hai ô đầu.', 'Q = (n − 1)·0² / σ₀² = 0.', '0', 'Chạm đúng biên trái thấp nhất của phân phối χ².'],
          { wrongs: [['forgot-square-sigma', n - 1, `Trả lời ${n - 1}`, 'Tử số nhân với s² = 0 nên Q = 0, không phải n − 1.']] }),
        pickQ('act', 'T', 'Thấy Q = 0 (s = 0 hoàn toàn trên biến liên tục), kỹ sư nên kết luận gì trước tiên?', [
          ['Kiểm tra ngay xem cảm biến có bị treo/kẹt giá trị hoặc làm tròn quá thô không, thay vì vội khen dây chuyền đạt độ ổn định hoàn hảo tuyệt đối', null, 'Đúng: với biến đo liên tục thật, P(S² = 0) = 0; kết quả 0 tuyệt đối thường báo lỗi thu thập dữ liệu!'],
          ['Khen thưởng ngay vì chứng minh σ² tổng thể chắc chắn bằng 0', 'non-normal-chi', 'Biến liên tục chịu nhiễu vật lý hiếm khi bằng nhau tới chữ số cuối nếu cảm biến hoạt động bình thường.'],
          ['Báo lỗi toán học vì χ² không được phép bằng 0', 'chi-moments-shape', 'Q = 0 tính toán hợp lệ về đại số, nhưng cực kỳ đáng ngờ về mặt cơ chế đo lường.']
        ], '1 2', 'Trên đại lượng vật lý liên tục, 6–10 lần đo trùng khít 100% gợi ý điều gì?',
        ['Q = 0 nằm sát biên trái cực hiếm của χ².', 'Hai ô cuối.', 'Quá nhỏ bất thường ở đuôi trái χ² thường chỉ ra lỗi kẹt cảm biến, làm tròn, hoặc sao chép nhầm dữ liệu!', 'Kiểm soát chất lượng cần nhìn cả hai đuôi: quá lớn (máy rơ) và bằng 0 bất thường (cảm biến hỏng).', 'Kiểm tra bước nhảy nhỏ nhất (resolution) của thiết bị đo.', 'Đối chiếu với cảm biến độc lập thứ hai.', 'Đọc thống kê tốt là biết nghi ngờ cả những con số “đẹp một cách phi vật lý” như s = 0.'])
      ]
    })
  },
  {
    id: '5.5-S3-c', level: 'S3', transfer: true, context: 'tách suy luận về trung bình μ và suy luận về độ ổn định σ²', structure: 'mean-ok-variance-bad', skills: ['wrong-chi-df', 'forgot-square-sigma', 'chi-moments-shape'],
    sample: { n: 13, xbar: 250, s: 6, sig0: 3 },
    draw: drawFrom({ n: [10, 13, 16], xbar: [250], s: [6, 8], sig0: [3, 4] }),
    valid: ({ s, sig0 }) => s === 2 * sig0,
    build: ({ n, xbar, s, sig0 }) => {
      const df = n - 1; const q = df * 4;
      return {
        prompt: `${DATA}Máy đóng gói định mức μ₀ = 250 g và độ lệch chuẩn cho phép tối đa σ₀ = ${sig0} g. Mẫu Chuẩn n = ${n} gói cho trung bình đúng chuẩn x̄ = ${xbar} g, nhưng s = ${s} g (gấp đôi σ₀).`,
        fig: T(['Tiêu chí', 'Mục tiêu', 'Mẫu đo được', 'Thống kê kiểm tra'], [['Trung bình khối lượng', '250 g', `${xbar} g`, 'Đúng tâm (chênh lệch 0)'], ['Độ ổn định (df = ' + df + ')', `σ₀ = ${sig0} g`, `s = ${s} g`, `=${q}`]]),
        steps: [
          numQ('q', 'K', `Tính thống kê Q = (n − 1)s² / σ₀² để đánh giá độ ổn định (với s = ${s}, σ₀ = ${sig0}, n = ${n})?`, q, 'r1', 'Vì s / σ₀ = 2 nên (s / σ₀)² = 4, nhân với (n − 1)!',
            [`df = ${df}, (s/σ₀)² = (${s}/${sig0})² = 4.`, 'Hàng Độ ổn định.', 'Q = (n − 1)·(s/σ₀)².', `${df} × 4 = ${q}`, `Lớn gấp 4 lần tâm kỳ vọng (${df})!`],
            { wrongs: [['forgot-square-sigma', df * 2, `Chỉ nhân 2 ra ${df * 2}`, 's gấp đôi σ₀ thì phương sai s² gấp BỐN lần σ₀²!'], ['wrong-chi-df', n * 4, `Nhân 4 với n = ${n}`, 'Phải nhân với df = n − 1.']] }),
          pickQ('qc', 'T', 'Dù trung bình x̄ = 250 g đạt đúng định mức, quyết định vận hành nào là đúng?', [
            [`Phải bảo trì giảm độ rung của máy: Q = ${q} >> ${df} cho thấy phương sai phình gấp 4, khiến rất nhiều gói lẻ bị thiếu cân nặng và thừa cân nặng`, null, 'Đúng: trung bình đúng tâm không cứu được dây chuyền có phương sai vượt chuẩn!'],
            ['Cho xuất xưởng bình thường vì trung bình x̄ đã bằng đúng 250 g', 'chi-moments-shape', 'Khách mua từng gói lẻ chứ không mua trung bình cả lô; s lớn làm tỷ lệ gói lỗi tăng vọt.'],
            ['Chỉ cần lấy thêm mẫu lớn hơn để Q nhỏ lại', 'wrong-chi-df', 'Nếu máy thật sự có σ = 2σ₀ thì n càng lớn Q càng vượt xa ngưỡng χ²(n − 1)!']
          ], 'r0 r1', 'Khách hàng nhận từng gói lẻ sẽ gặp chuyện gì khi x̄ = 250 g nhưng s gấp đôi chuẩn?',
          [`x̄ đúng tâm nhưng Q = ${q} vượt xa ${df}.`, 'Cả hai hàng.', 'Kiểm soát chất lượng luôn gồm 2 vế độc lập: đúng tâm (μ) và ổn định (σ²).', 'Với tổng thể Chuẩn, X̄ và S² độc lập thống kê với nhau!', 'Nghĩa là x̄ hoàn hảo không nói lên bất cứ điều gì về việc s² có đạt chuẩn hay không.', 'Luôn theo dõi đồng thời biểu đồ X̄ và biểu đồ S/R.', 'Sự độc lập giữa trung bình và phương sai giải thích vì sao phải có bài toán χ² riêng bên cạnh bài toán cho μ.'])
        ]
      };
    }
  },
  {
    id: '5.5-F-a', level: 'F', context: 'xác định bậc tự do df = n − 1 từ cỡ mẫu', structure: 'base-chi-df', skills: ['wrong-chi-df', 'unsure'],
    sample: { n: 12 },
    draw: drawFrom({ n: [8, 12, 16, 25] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Rút mẫu ngẫu nhiên n = ${n} quan sát từ tổng thể Chuẩn để lập thống kê (n − 1)S² / σ².`,
      fig: F([['Cỡ mẫu n', n], ['Bậc tự do df = n − 1', `=${n - 1}`]]),
      steps: [numQ('df', 'K', 'Bậc tự do df của phân phối χ² là bao nhiêu?', n - 1, '0 1', 'Tính n − 1.',
        [`n = ${n}.`, 'Hai ô.', 'df = n − 1.', `${n} − 1 = ${n - 1}`, 'Luôn nhỏ hơn cỡ mẫu 1 đơn vị.', 'Mọi suy luận một mẫu dùng s² đều gắn với bậc tự do df = n − 1.'],
        { wrongs: [['wrong-chi-df', n, `Trả lời ${n}`, 'Phải trừ 1 bậc tự do: df = n − 1.']] })]
    })
  },
  {
    id: '5.5-F-b', level: 'F', context: 'bình phương tỷ số độ lệch chuẩn khi tính Q', structure: 'base-square-ratio', skills: ['forgot-square-sigma', 'unsure'],
    sample: { df: 8, s: 6, sig0: 3 },
    draw: drawFrom({ df: [5, 8, 9, 11], s: [6, 9], sig0: [3] }),
    valid: ({ df, s, sig0 }) => apart([df * (s / sig0) ** 2, df * (s / sig0)], 2),
    build: ({ df, s, sig0 }) => {
      const q = df * (s / sig0) ** 2;
      return {
        prompt: `${DATA}Biết bậc tự do df = ${df}, độ lệch chuẩn mẫu s = ${s} và độ lệch chuẩn mốc σ₀ = ${sig0}.`,
        fig: F([['Tỷ số phương sai s²/σ₀²', `(${s}/${sig0})² =${(s / sig0) ** 2}`], ['Q = df × s²/σ₀²', `=${q}`]]),
        steps: [numQ('q', 'K', 'Thống kê Q = df · s² / σ₀² bằng bao nhiêu?', q, '0 1', 'Nhớ bình phương cả s và σ₀.',
          [`s/σ₀ = ${s / sig0} ⇒ s²/σ₀² = ${(s / sig0) ** 2}.`, 'Hai ô.', 'Q = df · (s/σ₀)².', `${df} × ${(s / sig0) ** 2} = ${q}`, 'Gấp bình phương lần tỷ số độ lệch chuẩn.', 'Đọc kỹ đề cho phương sai (s²) hay độ lệch chuẩn (s) trước khi thay số.'],
          { wrongs: [['forgot-square-sigma', df * (s / sig0), 'Quên bình phương tỷ số s/σ₀', 'Phải bình phương độ lệch chuẩn để có phương sai.']] })]
      };
    }
  },
  {
    id: '5.5-F-c', level: 'F', context: 'giá trị kỳ vọng của phân phối Chi bình phương', structure: 'base-chi-center', skills: ['chi-moments-shape', 'unsure'],
    sample: { df: 9 },
    draw: drawFrom({ df: [6, 9, 14, 19] }),
    valid: () => true,
    build: ({ df }) => ({
      prompt: `${DATA}Biến ngẫu nhiên Q tuân theo phân phối Chi bình phương với bậc tự do df = ${df}: Q ~ χ²(${df}).`,
      fig: F([['Miền giá trị', 'Q ≥ 0 (luôn không âm, lệch phải)'], ['Tâm kỳ vọng E(Q)', `=${df}`]]),
      steps: [numQ('eq', 'K', 'Giá trị trung bình (kỳ vọng) E(Q) bằng bao nhiêu?', df, '0 1', 'Kỳ vọng của χ²(df) bằng đúng df.',
        [`df = ${df}.`, 'Hai ô.', 'E(χ²_df) = df.', `${df}`, 'Khi s² ≈ σ₀² thì Q dao động quanh chính con số df này.', 'Lấy df làm mốc trung tâm giúp nhìn ngay một giá trị Q là lớn hay nhỏ hơn bình thường.'],
        { wrongs: [['chi-moments-shape', 0, 'Nghĩ trung bình bằng 0', 'χ² là tổng bình phương nên luôn ≥ 0 và có trung bình bằng df.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'wrong-chi-df': {
    title: 'Bậc tự do df = n − 1 (không phải n)', cases: [
      { name: 'Sai: dùng n = 10', fig: F([['10 × 4 / 2 = 20', 'Tra bảng df = 10']]), hl: '0', text: 'Sai cả giá trị thống kê lẫn dòng tra bảng.' },
      { name: 'Đúng: dùng n − 1 = 9', fig: F([['9 × 4 / 2 = 18', 'Tra bảng df = 9']]), hl: '0', text: 'Khớp 9 độ lệch tự do sau khi trừ x̄.' }],
    ask: 'Bạn đã lấy n − 1 cho cả tử số của Q lẫn bậc tự do tra bảng chưa?'
  },
  'forgot-square-sigma': {
    title: 'Đề cho Độ lệch chuẩn (s, σ₀) vs Phương sai (s², σ₀²)', cases: [
      { name: 'Khi đề cho s = 3, σ₀ = 2', fig: F([['Phải bình phương', 'Q = (n − 1) × 3² / 2²']]), hl: '0', text: 'Tỷ số là 9/4 = 2,25, không phải 3/2 = 1,5.' },
      { name: 'Khi đề cho s² = 4, σ₀² = 2', fig: F([['Đã là phương sai', 'Q = (n − 1) × 4 / 2']]), hl: '0', text: 'Thay trực tiếp, không bình phương lần hai.' }],
    ask: 'Con số trong đề đang có mũ bình phương (s²) hay chưa (s)?'
  },
  'non-normal-chi': {
    title: 'Trung bình X̄ (bền nhờ CLT) vs Phương sai S² (nhạy với phi chuẩn)', cases: [
      { name: 'Trung bình X̄', fig: F([['n = 40, dữ liệu hơi lệch', 'CLT giúp X̄ xấp xỉ Chuẩn khá tốt']]), hl: '0', text: 'Các điểm lệch bù trừ bớt khi cộng.' },
      { name: 'Phương sai S² qua χ²', fig: F([['n = 40, có ngoại lai / đuôi dày', 'χ²(39) SAI LỆCH NẶNG!']]), hl: '0', text: 'Bình phương phóng đại ngoại lai; CLT không biến S² thành χ².' }],
    ask: 'Tổng thể có gần Chuẩn và không có ngoại lai nặng trước khi dùng công thức χ² không?'
  }
};
contrasts['chi-moments-shape'] = contrasts['wrong-chi-df'];
contrasts.default = contrasts['wrong-chi-df'];
