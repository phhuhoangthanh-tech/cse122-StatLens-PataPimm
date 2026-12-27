/** Bài 5.4 · Phân phối hiệu hai trung bình: mẫu độc lập vs ghép cặp và dấu của hiệu. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'subtract-variances': { dim: 'K', label: 'Trừ hai phương sai (hoặc cộng/trừ thẳng hai SE) thay vì √(σ₁²/n₁ + σ₂²/n₂)' },
  'paired-as-independent': { dim: 'C', label: 'Nhầm thiết kế ghép cặp (cùng đối tượng đo 2 lần) với hai mẫu độc lập' },
  'flip-diff-sign': { dim: 'K', label: 'Đảo ngược thứ tự trừ (Sau − Trước vs Trước − Sau) hoặc để SE mang dấu âm' },
  'confounder-time': { dim: 'T', label: 'Thấy hiệu trước–sau khác 0 liền kết luận nhân quả mà bỏ qua yếu tố ngoại cảnh theo thời gian' }
};
const DATA = 'Dữ liệu giả lập. ';
const n3 = (v) => num(v, 3);

const templates = [
  {
    id: '5.4-S1-a', level: 'S1', context: 'sai số chuẩn của hiệu hai mẫu độc lập cộng phương sai', structure: 'indep-diff-se', skills: ['subtract-variances', 'flip-diff-sign'],
    sample: { s1: 12, n1: 9, s2: 8, n2: 16 },
    draw: drawFrom({ s1: [6, 9, 12], n1: [9, 36], s2: [8, 16], n2: [16, 64] }),
    valid: ({ s1, n1, s2, n2 }) => { const v1 = s1 * s1 / n1; const v2 = s2 * s2 / n2; const se = Math.sqrt(v1 + v2); return apart([se, Math.sqrt(v1) + Math.sqrt(v2), Math.abs(v1 - v2), v1 + v2], 0.15); },
    build: ({ s1, n1, s2, n2 }) => {
      const v1 = s1 * s1 / n1; const v2 = s2 * s2 / n2; const se = Math.sqrt(v1 + v2);
      return {
        prompt: `${DATA}Hai nhóm máy độc lập: Nhóm 1 có σ₁ = ${s1}, n₁ = ${n1}; Nhóm 2 có σ₂ = ${s2}, n₂ = ${n2}. Tính độ bất định của hiệu trung bình X̄₁ − X̄₂.`,
        fig: B([['σ₁²/n₁', v1], ['σ₂²/n₂', v2], ['SE = √(tổng)', se, true]]),
        steps: [
          numQ('var', 'K', 'Phương sai của hiệu Var(X̄₁ − X̄₂) bằng bao nhiêu?', v1 + v2, '0 1', 'Hiệu hai biến độc lập vẫn CỘNG hai phương sai!',
            [`σ₁²/n₁ = ${n3(v1)}, σ₂²/n₂ = ${n3(v2)}.`, 'Hai thanh đầu.', 'Var(X̄₁ − X̄₂) = σ₁²/n₁ + (−1)²σ₂²/n₂.', `${n3(v1)} + ${n3(v2)} = ${n3(v1 + v2)}`, 'Luôn lớn hơn phương sai từng nhóm riêng lẻ.'],
            { tol: 0.02, wrongs: [['subtract-variances', Math.abs(v1 - v2), 'Lấy hiệu hai phương sai', 'Dấu trừ khi bình phương thành (−1)² = +1 nên phương sai phải cộng!'], ['flip-diff-sign', v1 - v2 - 0.5, 'Để phương sai giảm/âm', 'Hai nguồn nhiễu độc lập luôn cộng gộp độ bất định.']] }),
          numQ('se', 'K', 'Sai số chuẩn SE(X̄₁ − X̄₂) bằng bao nhiêu?', se, '2', 'Lấy căn bậc hai của tổng phương sai vừa tính.',
            [`Var = ${n3(v1 + v2)}.`, 'Thanh cuối.', 'SE = √(σ₁²/n₁ + σ₂²/n₂).', `√${n3(v1 + v2)} = ${n3(se)}`, `Nhỏ hơn tổng hai SE (${n3(Math.sqrt(v1) + Math.sqrt(v2))}).`, 'Với hai mẫu độc lập, luôn cộng phương sai trước rồi mới lấy căn bậc hai ở bước cuối cùng.'],
            { tol: 0.02, wrongs: [['subtract-variances', Math.sqrt(v1) + Math.sqrt(v2), 'Cộng thẳng SE₁ + SE₂', 'Sai số chuẩn cộng theo định lý Pythagoras (căn tổng bình phương), không cộng thẳng!'], ['subtract-variances', v1 + v2, 'Quên lấy căn bậc hai', 'Đó mới là phương sai của hiệu.']] })
        ]
      };
    }
  },
  {
    id: '5.4-S1-b', level: 'S1', context: 'phân tích hiệu ghép cặp trên cùng 4 thiết bị trước và sau', structure: 'paired-four-devices', skills: ['flip-diff-sign', 'paired-as-independent'],
    sample: { d4: 0 },
    draw: drawFrom({ d4: [-2, -1, 0, 1] }),
    valid: ({ d4 }) => { const d = [-2, -1, -2, d4]; const m = d.reduce((a, b) => a + b, 0) / 4; return m < -0.2 && apart([m, -m], 0.4); },
    build: ({ d4 }) => {
      const before = [12, 10, 14, 11]; const after = [10, 9, 12, 11 + d4];
      const d = [-2, -1, -2, d4]; const m = d.reduce((a, b) => a + b, 0) / 4;
      const s2 = d.reduce((s, v) => s + (v - m) ** 2, 0) / 3; const se = Math.sqrt(s2 / 4);
      return {
        prompt: `${DATA}Đo thời gian chạy (giây) của cùng 4 thiết bị trước và sau khi tối ưu, ghi theo cùng thứ tự thiết bị. Trước: [${before.join(', ')}]. Sau: [${after.join(', ')}]. Đặt Dᵢ = Sau − Trước cho từng thiết bị.`,
        fig: T(['Thiết bị', 'Trước', 'Sau', 'D = Sau − Trước'], before.map((b, i) => [i + 1, b, after[i], `=${d[i]}`])),
        steps: [
          numQ('meanD', 'K', 'Trung bình hiệu D̄ = trung bình của (Sau − Trước) bằng bao nhiêu giây?', m, 'c3', 'Chú ý dấu âm khi thời gian Sau nhỏ hơn Trước!',
            [`D = [${d.join('; ')}].`, 'Cột D = Sau − Trước.', 'D̄ = ΣDᵢ / 4.', `(${d.join(' + ')}) / 4 = ${n3(m)} s`, 'Dấu âm nghĩa là thời gian chạy giảm (nhanh hơn).'],
            { tol: 0.01, unit: 's', wrongs: [['flip-diff-sign', -m, `Tính Trước − Sau ra +${n3(-m)}`, 'Đề quy ước D = Sau − Trước nên giảm thời gian phải mang dấu âm!']] }),
          numQ('seD', 'K', `Biết độ lệch chuẩn của 4 hiệu là s_D = ${n3(Math.sqrt(s2))} s. Tính SE(D̄) = s_D / √4?`, se, 'r0 r1 r2 r3', 'Chia s_D cho √4 = 2 (SE luôn không âm).',
            [`s_D = ${n3(Math.sqrt(s2))}, n = 4 cặp.`, 'Bốn hàng thiết bị.', 'SE(D̄) = s_D / √n.', `${n3(Math.sqrt(s2))} / 2 = ${n3(se)} s`, 'Không dùng công thức hai mẫu độc lập vì cùng thiết bị.', 'Ghép cặp biến bài toán hai cột phụ thuộc thành bài toán một cột hiệu Dᵢ.'],
            { tol: 0.01, unit: 's', wrongs: [['flip-diff-sign', -se, 'Gắn dấu âm vào SE', 'Sai số chuẩn SE là độ lệch chuẩn nên luôn ≥ 0!'], ['paired-as-independent', Math.sqrt(s2), 'Quên chia √4', 'Phải chia s_D cho √n.']] })
        ]
      };
    }
  },
  {
    id: '5.4-S1-c', level: 'S1', context: 'đảo chiều hiệu đổi dấu trung bình nhưng giữ nguyên SE', structure: 'reverse-diff-invariance', skills: ['flip-diff-sign', 'subtract-variances'],
    sample: { mAB: 1.5, se: 0.4 },
    draw: drawFrom({ mAB: [1.5, 2.4, 3.2], se: [0.4, 0.5, 0.8] }),
    valid: () => true,
    build: ({ mAB, se }) => ({
      prompt: `${DATA}Mô hình A và B cùng trả lời một bộ câu hỏi. Lấy hiệu thời gian từng câu (A − B), được trung bình D̄_AB = +${num(mAB)} s và sai số chuẩn SE = ${num(se)} s.`,
      fig: T(['Cách viết hiệu', 'Trung bình hiệu', 'Sai số chuẩn SE'], [['A − B', `+${num(mAB)} s`, `${num(se)} s`], ['B − A (đảo chiều)', `=${num(-mAB)} s`, `=${num(se)} s`]]),
      steps: [
        numQ('mBA', 'K', 'Nếu viết ngược lại theo chiều (Mô hình B − Mô hình A), trung bình hiệu D̄_BA bằng bao nhiêu giây?', -mAB, '1.1', 'Mỗi hiệu Dᵢ đổi dấu: Bᵢ − Aᵢ = −(Aᵢ − Bᵢ).',
          [`D̄_AB = +${num(mAB)} s.`, 'Ô Trung bình hiệu hàng B − A.', 'E(−D) = −E(D).', `−${num(mAB)} s`, 'Đổi dấu nhưng giữ nguyên độ lớn.'],
          { unit: 's', wrongs: [['flip-diff-sign', mAB, 'Giữ nguyên dấu dương', 'A > B thì B − A phải âm.']] }),
        numQ('seBA', 'K', 'Sai số chuẩn SE của hiệu (B − A) bằng bao nhiêu giây?', se, '1.2', 'Độ lệch chuẩn nhân với |−1| = 1 nên SE hoàn toàn không đổi!',
          [`SE(A − B) = ${num(se)} s.`, 'Ô cuối.', 'SE(−D) = |−1|·SE(D) = SE(D).', `${num(se)} s`, 'Không bao giờ âm.', 'Đảo thứ tự trừ hai nhóm làm đảo dấu hiệu trung bình nhưng giữ bất biến ghép cặp và sai số chuẩn SE.'],
          { unit: 's', wrongs: [['flip-diff-sign', -se, 'Đổi SE sang số âm', 'SE không bao giờ mang dấu âm.'], ['subtract-variances', 0, 'Tưởng đảo lại triệt tiêu bằng 0', 'Chỉ đổi chiều đo trên trục, độ dao động giữ nguyên.']] })
      ]
    })
  },
  {
    id: '5.4-S2-a', level: 'S2', context: 'nhận diện thiết kế ghép cặp khi chạy hai mô hình trên cùng bộ câu hỏi', structure: 'choose-paired-vs-indep', skills: ['paired-as-independent', 'subtract-variances'],
    sample: { sePair: 0.3, seInd: 1.1 },
    draw: drawFrom({ sePair: [0.25, 0.3, 0.4], seInd: [1.0, 1.1, 1.3] }),
    valid: ({ sePair, seInd }) => seInd > sePair * 2,
    build: ({ sePair, seInd }) => ({
      prompt: `${DATA}Để so sánh độ trễ mô hình A và B, nhóm chạy CẢ A lẫn B trên cùng n = 30 câu hỏi (có câu rất ngắn, có câu rất dài). Nếu lấy hiệu từng câu được SE_cặp = ${num(sePair)} s; nếu lỡ áp công thức hai mẫu độc lập ra SE_độc_lập = ${num(seInd)} s.`,
      fig: B([['SE ghép đúng cặp', sePair], ['SE nếu coi độc lập (sai)', seInd]]),
      steps: [
        numQ('ratio', 'K', 'Công thức độc lập làm SE bị phình gấp bao nhiêu lần so với ghép cặp đúng (SE_độc_lập / SE_cặp)?', seInd / sePair, '0 1', 'Chia SE_độc_lập cho SE_cặp.',
          [`${num(seInd)} và ${num(sePair)}.`, 'Hai thanh.', 'Tỷ số = SE_độc_lập / SE_cặp.', `${num(seInd)} / ${num(sePair)} = ${n3(seInd / sePair)}`, 'Phình to vì trộn lẫn độ dài ngắn khác nhau giữa các câu hỏi.'],
          { tol: 0.02, wrongs: [['paired-as-independent', 1, 'Cho rằng hai cách bằng nhau', 'Tương quan dương mạnh trên cùng câu hỏi giúp ghép cặp giảm mạnh phương sai hiệu.']] }),
        pickQ('why', 'C', 'Vì sao thiết kế chạy trên cùng 30 câu hỏi bắt buộc phân tích theo ghép cặp và cho SE nhỏ hơn nhiều?', [
          ['Vì câu dài làm cả A và B cùng chậm (Cov > 0); lấy hiệu Aᵢ − Bᵢ trên từng câu khử sạch biến thiên độ khó giữa các câu', null, 'Đúng: Var(A − B) = Var(A) + Var(B) − 2Cov(A, B) nhỏ hơn nhiều khi Cov > 0!'],
          ['Vì miễn cỡ mẫu hai bên bằng nhau n₁ = n₂ = 30 thì luôn được phép ghép cặp', 'paired-as-independent', 'Hai mẫu độc lập cùng n = 30 (60 câu khác nhau) KHÔNG có cặp tự nhiên nào để trừ nhau!'],
          ['Vì ghép cặp trừ hai phương sai Var(A) − Var(B)', 'subtract-variances', 'Không trừ hai phương sai; phần giảm đến từ −2·Cov(A, B).']
        ], '0 1', 'Nhớ lại công thức Var(A − B) khi Cov(A, B) > 0.',
        [`SE giảm từ ${num(seInd)} xuống ${num(sePair)} s.`, 'Thanh 1 so với thanh 2.', 'Ghép cặp khai thác tương quan dương trên cùng đơn vị thử nghiệm.', 'Nếu xáo trộn ngẫu nhiên thứ tự câu của B trước khi trừ, Cov = 0 và lợi thế biến mất ngay.', 'Hai nhóm khác đối tượng dù cùng n = 30 vẫn phải dùng công thức độc lập.', 'Kiểm đơn vị ghép: cùng người, cùng máy, hoặc cùng prompt.', 'Thiết kế ghép cặp là vũ khí sắc bén nhất để phát hiện cải thiện nhỏ giữa thực tế nhiều nhiễu nền.'])
      ]
    })
  },
  {
    id: '5.4-S2-b', level: 'S2', context: 'cấm ghép cặp giả tạo khi hai nhóm khác đối tượng nhưng trùng cỡ mẫu', structure: 'fake-pairing-trap', skills: ['paired-as-independent', 'subtract-variances'],
    sample: { s1: 3, s2: 4, n: 25 },
    draw: drawFrom({ s1: [3, 6], s2: [4, 8], n: [25, 100] }),
    valid: ({ s1, s2, n }) => apart([Math.sqrt((s1 * s1 + s2 * s2) / n), (s1 + s2) / Math.sqrt(n), Math.abs(s1 - s2) / Math.sqrt(n)], 0.15),
    build: ({ s1, s2, n }) => {
      const se = Math.sqrt((s1 * s1 + s2 * s2) / n);
      return {
        prompt: `${DATA}Lớp Sáng có n₁ = ${n} sinh viên (s₁ = ${s1} điểm); Lớp Chiều là n₂ = ${n} sinh viên KHÁC hoàn toàn (s₂ = ${s2} điểm). Một bạn thấy hai lớp đều có ${n} người nên ghép dòng 1 trừ dòng 1 theo thứ tự bảng chữ cái!`,
        fig: F([['Bản chất hai lớp', `${n} + ${n} = ${2 * n} sinh viên khác nhau hoàn toàn`], ['Ghép theo bảng chữ cái', 'Sai! Không có liên hệ cặp tự nhiên'], ['SE độc lập đúng', `=${n3(se)} điểm`]]),
        steps: [
          pickQ('trap', 'C', 'Cách ghép dòng 1 trừ dòng 1 theo bảng chữ cái giữa hai lớp khác người có hợp lệ không?', [
            ['Không: hai lớp là hai mẫu độc lập (2n người khác nhau); ghép theo tên chỉ tạo cặp ngẫu nhiên vô nghĩa và làm mất bậc tự do', null, 'Đúng: ghép cặp đòi hỏi cùng một đơn vị (hoặc cặp song sinh/đối chiếu thiết kế trước), không phải trùng cỡ mẫu n!'],
            [`Hợp lệ vì n₁ = n₂ = ${n} bằng nhau`, 'paired-as-independent', 'Trùng cỡ mẫu không tạo ra mối liên hệ cặp nào giữa hai người lạ.'],
            ['Hợp lệ vì giúp giảm SE xuống 0', 'subtract-variances', 'Ghép ngẫu nhiên có Cov = 0 nên không hề giảm phương sai mà còn làm giảm bậc tự do!']
          ], '0 1', 'Người đứng đầu bảng chữ cái lớp Sáng có liên quan gì tới người đầu bảng lớp Chiều không?',
          ['Hai tập người rời nhau hoàn toàn.', 'Hai ô đầu.', 'Chỉ ghép cặp khi hai phép đo gắn trên cùng đơn vị thực nghiệm.', 'Ghép giả tạo vừa sai bản chất vừa mất nửa bậc tự do.', 'Hơn nữa nếu lớp Chiều vắng 1 bạn (n₂ = n − 1), cách ghép chữ cái sập ngay.', 'Luôn hỏi: có bao nhiêu cá thể độc lập tất cả?']),
          numQ('se', 'K', 'Tính đúng SE(X̄₁ − X̄₂) theo hai mẫu độc lập bằng bao nhiêu điểm?', se, '2', 'Dùng √(s₁²/n + s₂²/n).',
            [`s₁ = ${s1}, s₂ = ${s2}, n = ${n}.`, 'Ô cuối.', 'SE = √(s₁²/n + s₂²/n).', `√((${s1 * s1} + ${s2 * s2})/${n}) = ${n3(se)}`, 'Áp dụng đúng cho hai nhóm độc lập.', 'Đừng bao giờ thấy n₁ = n₂ mà tự ý lấy cột 1 trừ cột 2 khi hai nhóm là các đối tượng độc lập.'],
            { tol: 0.02, unit: 'điểm', wrongs: [['subtract-variances', Math.abs(s1 - s2) / Math.sqrt(n), 'Trừ độ lệch chuẩn', 'Phải cộng hai phương sai rồi lấy căn.'], ['subtract-variances', (s1 + s2) / Math.sqrt(n), 'Cộng s₁ + s₂ rồi chia √n', 'Phải bình phương từng s trước khi cộng.']] })
        ]
      };
    }
  },
  {
    id: '5.4-S2-c', level: 'S2', context: 'hai nhóm độc lập có cỡ mẫu khác nhau n₁ ≠ n₂', structure: 'unequal-n-indep', skills: ['subtract-variances', 'paired-as-independent', 'flip-diff-sign'],
    sample: { m1: 80, s1: 10, n1: 25, m2: 86, s2: 12, n2: 16 },
    draw: drawFrom({ m1: [80], s1: [10, 15], n1: [25], m2: [86, 88], s2: [12, 8], n2: [16] }),
    valid: ({ s1, n1, s2, n2 }) => apart([Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), s1 / Math.sqrt(n1) + s2 / Math.sqrt(n2)], 0.3),
    build: ({ m1, s1, n1, m2, s2, n2 }) => {
      const diff = m1 - m2; const se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2);
      return {
        prompt: `${DATA}Nhóm A (n₁ = ${n1}, x̄₁ = ${m1}, s₁ = ${s1}) và Nhóm B độc lập (n₂ = ${n2}, x̄₂ = ${m2}, s₂ = ${s2}). Xét hiệu theo chiều (Nhóm A − Nhóm B).`,
        fig: T(['Nhóm', 'n', 'x̄', 's', 's²/n'], [['A', n1, m1, s1, `=${n3(s1 * s1 / n1)}`], ['B', n2, m2, s2, `=${n3(s2 * s2 / n2)}`]]),
        steps: [
          numQ('diff', 'K', 'Hiệu trung bình (x̄_A − x̄_B) bằng bao nhiêu?', diff, 'c2', 'Lấy đúng thứ tự x̄_A trừ x̄_B.',
            [`x̄_A = ${m1}, x̄_B = ${m2}.`, 'Cột x̄.', 'x̄_A − x̄_B.', `${m1} − ${m2} = ${diff}`, 'Âm vì nhóm A thấp hơn nhóm B.'],
            { wrongs: [['flip-diff-sign', -diff, `Lấy ${m2} − ${m1} = +${-diff}`, 'Đề yêu cầu chiều Nhóm A − Nhóm B.']] }),
          numQ('se', 'K', 'Sai số chuẩn SE(x̄_A − x̄_B) bằng bao nhiêu?', se, 'c4', 'Chia mỗi sᵢ² cho đúng nᵢ của nhóm đó rồi cộng và lấy căn.',
            [`${s1}²/${n1} + ${s2}²/${n2} = ${n3(s1 * s1 / n1 + s2 * s2 / n2)}.`, 'Cột s²/n.', 'SE = √(s₁²/n₁ + s₂²/n₂).', `=${n3(se)}`, 'Hai mẫu độc lập hoàn toàn cho phép n₁ ≠ n₂.', 'Mỗi nhóm tự chia phương sai cho cỡ mẫu riêng của mình trước khi gộp vào SE của hiệu.'],
            { tol: 0.02, wrongs: [['subtract-variances', s1 / Math.sqrt(n1) + s2 / Math.sqrt(n2), 'Cộng hai SE riêng lẻ', 'Phải cộng hai phương sai rồi lấy căn.'], ['paired-as-independent', Math.sqrt((s1 * s1 + s2 * s2) / (n1 + n2)), 'Chia cho tổng n₁ + n₂', 'Mỗi phương sai chia cho cỡ mẫu riêng n₁ và n₂ của nhóm đó.']] })
        ]
      };
    }
  },
  {
    id: '5.4-S3-a', level: 'S3', transfer: true, context: 'kiểm soát biến nhiễu thời gian và thứ tự trong đo trước–sau', structure: 'paired-confounder-design', skills: ['confounder-time', 'paired-as-independent', 'flip-diff-sign'],
    sample: { d1: -3, d2: -2, d3: -4 },
    draw: drawFrom({ d1: [-3, -4], d2: [-2, -1], d3: [-4, -5] }),
    valid: () => true,
    build: ({ d1, d2, d3 }) => {
      const dm = (d1 + d2 + d3) / 3;
      return {
        prompt: `${DATA}Đo thời gian giải đề của cùng 3 sinh viên: Đề 1 (trước khóa học) rồi Đề 2 (sau khóa học), thu được hiệu D = Sau − Trước = [${d1}; ${d2}; ${d3}] phút.`,
        fig: F([['Trung bình hiệu D̄', `=${n3(dm)} phút (nhanh hơn)`], ['Rủi ro thiết kế', 'Đề 2 có thể dễ hơn Đề 1, hoặc sinh viên quen dạng bài (practice effect)']]),
        steps: [
          numQ('dm', 'K', 'Mức thay đổi trung bình D̄ (Sau − Trước) bằng bao nhiêu phút?', dm, '0', 'Cộng 3 hiệu có dấu rồi chia 3.',
            [`${d1}, ${d2}, ${d3}.`, 'Ô đầu.', 'D̄ = (d₁ + d₂ + d₃)/3.', `=${n3(dm)} phút`, 'Mang dấu âm (thời gian giảm).'],
            { tol: 0.02, unit: 'phút', wrongs: [['flip-diff-sign', -dm, 'Bỏ dấu âm', 'Sau nhanh hơn Trước nên Sau − Trước phải âm.']] }),
          pickQ('cause', 'T', 'Dù ghép cặp đúng trên cùng sinh viên và D̄ < 0, tại sao chưa thể khẳng định 100% khóa học là nguyên nhân duy nhất giúp làm nhanh hơn?', [
            ['Vì chưa có nhóm đối chứng hoặc đảo thứ tự đề (counterbalancing): có thể Đề 2 dễ hơn hoặc sinh viên quen thao tác ở lần thi thứ hai', null, 'Đúng: ghép cặp khử khác biệt giữa các cá nhân nhưng không tự khử biến nhiễu theo thời gian!'],
            ['Vì phải dùng hai mẫu độc lập mới chứng minh được nhân quả', 'paired-as-independent', 'Ghép cặp tốt hơn về độ chính xác; vấn đề nằm ở thiếu nhóm đối chứng song song.'],
            ['Đã khẳng định chắc chắn 100% vì Dᵢ của cả 3 bạn đều âm', 'confounder-time', 'Nếu Đề 2 dễ hơn hẳn thì không học gì cả 3 bạn cũng đều có Dᵢ âm!']
          ], '0 1', 'Nếu không học khóa học nào mà thi Đề 1 rồi Đề 2 dễ hơn thì D̄ vẫn âm chứ?',
          ['Thiếu đối chứng cho yếu tố độ khó đề và sự quen tay.', 'Cả hai ô.', 'Ghép cặp ≠ thí nghiệm có đối chứng hoàn chỉnh.', 'Giải pháp tốt: hoán đổi ngẫu nhiên thứ tự Đề 1/Đề 2 (AB/BA crossover) và có nhóm đối chứng.', 'Ngoài ra n = 3 quá nhỏ để khái quát.', 'Luôn kiểm tra biến nhiễu đồng hành theo thời gian.', 'Ghép cặp giảm sai số ngẫu nhiên giữa các đối tượng, nhưng tư duy đối chứng mới bảo vệ kết luận nhân quả.'])
        ]
      };
    }
  },
  {
    id: '5.4-S3-b', level: 'S3', transfer: true, context: 'tính phương sai ghép cặp từ Cov để quyết định thiết kế thực nghiệm', structure: 'cov-benefit-paired', skills: ['subtract-variances', 'paired-as-independent', 'flip-diff-sign'],
    sample: { v: 36, r: 75, n: 10 },
    draw: drawFrom({ v: [36, 50], r: [60, 75], n: [10, 25] }),
    valid: ({ v, r, n }) => { const vi = 2 * v / n; const vp = 2 * v * (1 - r / 100) / n; return apart([Math.sqrt(vp), Math.sqrt(vi), vp], 0.15); },
    build: ({ v, r, n }) => {
      const cov = (r / 100) * v;
      const seInd = Math.sqrt(2 * v / n);
      const sePair = Math.sqrt((2 * v - 2 * cov) / n);
      return {
        prompt: `${DATA}Mỗi thuật toán A, B đều có phương sai thời gian chạy Var = ${v} trên các tác vụ. Nếu chạy trên CÙNG n = ${n} tác vụ thì tương quan giữa A và B là r = ${r}% (Cov = ${n3(cov)}).`,
        fig: T(['Thiết kế (cùng n = ' + n + ')', 'Var(Dᵢ)', 'SE của hiệu trung bình'], [['2 tập tác vụ độc lập (r = 0)', 2 * v, `=${n3(seInd)}`], [`Cùng bộ tác vụ (r = ${r}%)`, `=${n3(2 * v - 2 * cov)}`, `=${n3(sePair)}`]]),
        steps: [
          numQ('sep', 'K', `Sai số chuẩn SE của hiệu trung bình khi chạy ghép cặp trên CÙNG ${n} tác vụ là bao nhiêu?`, sePair, 'r1', 'Var(A − B) = Var(A) + Var(B) − 2·Cov(A, B), rồi chia n và lấy căn.',
            [`Var(Dᵢ) = ${2 * v} − 2×${n3(cov)} = ${n3(2 * v - 2 * cov)}.`, 'Hàng 2.', 'SE = √(Var(Dᵢ) / n).', `√(${n3(2 * v - 2 * cov)} / ${n}) = ${n3(sePair)}`, `Nhỏ hơn hẳn SE độc lập (${n3(seInd)}).`],
            { tol: 0.02, wrongs: [['paired-as-independent', seInd, `Tính như độc lập ra ${n3(seInd)}`, 'Bỏ lỡ số hạng −2·Cov trên cùng bộ tác vụ.'], ['subtract-variances', (2 * v - 2 * cov) / n, 'Quên lấy căn bậc hai', 'Đó là phương sai của D̄, chưa lấy căn.']] }),
          pickQ('when', 'T', 'Trong trường hợp hiếm hoi nào việc ghép cặp lại KHÔNG giúp giảm SE so với lấy hai mẫu độc lập?', [
            ['Khi hai phép đo trong cặp không có tương quan dương (r ≤ 0): lúc đó −2·Cov không làm giảm Var(A − B)', null, 'Đúng: ghép cặp hiệu quả chính nhờ tương quan dương giữa hai lần đo trên cùng đơn vị.'],
            ['Khi cỡ mẫu n lớn hơn 30', 'paired-as-independent', 'Với r = 0,8, ghép cặp vẫn giảm mạnh SE ở mọi cỡ mẫu n!'],
            ['Khi trung bình của A và B bằng nhau', 'flip-diff-sign', 'Trung bình bằng nhau không ảnh hưởng tới phương sai và SE.']
          ], 'r0 r1', 'Số hạng −2·Cov giảm phương sai khi Cov mang dấu gì?',
          ['Cov > 0 ⇒ Var(A − B) < Var(A) + Var(B).', 'So hai hàng.', 'Tương quan giữa các đơn vị càng cao, lợi ích ghép cặp càng lớn.', 'Trong benchmark AI, các prompt có độ dài rất khác nhau nên r thường > 0,8.', 'Vì vậy A/B benchmark trên cùng tập prompt chuẩn luôn nhạy hơn chia hai tập prompt rời.', 'Kiểm dấu trừ trước 2·Cov trong hiệu A − B.', 'Công thức Chương 3 Var(X − Y) = Var(X) + Var(Y) − 2Cov(X, Y) chính là nền móng toán học của thiết kế ghép cặp Chương 5.'])
        ]
      };
    }
  },
  {
    id: '5.4-S3-c', level: 'S3', transfer: true, context: 'xáo trộn mất cột ID làm hỏng phân tích ghép cặp', structure: 'lost-pair-ids', skills: ['paired-as-independent', 'flip-diff-sign', 'confounder-time'],
    sample: { b1: 10, b2: 20, a1: 8, a2: 18 },
    draw: drawFrom({ b1: [10, 12], b2: [20, 24], a1: [8, 9], a2: [18, 21] }),
    valid: ({ b1, a1, b2, a2 }) => b1 - a1 === b2 - a2 || apart([((a1 - b1) + (a2 - b2)) / 2, ((b1 - a1) + (b2 - a2)) / 2], 0.5),
    build: ({ b1, b2, a1, a2 }) => {
      const m = ((a1 - b1) + (a2 - b2)) / 2;
      return {
        prompt: `${DATA}Hai máy đo Trước [${b1}; ${b2}] và Sau [${a1}; ${a2}]. Ghép đúng máy 1 với ${a1}, máy 2 với ${a2} cho hiệu D_đúng = [${a1 - b1}; ${a2 - b2}]. Nếu làm mất mã máy nên ghép nhầm chéo [${b1}→${a2}; ${b2}→${a1}] thì D_nhầm = [${a2 - b1}; ${a1 - b2}].`,
        fig: T(['Cách ghép', 'Các hiệu D = Sau − Trước', 'Trung bình D̄', 'Biến động của D'], [['Ghép đúng mã máy', `${a1 - b1}; ${a2 - b2}`, `=${n3(m)}`, 'Rất nhỏ (ổn định)'], ['Ghép nhầm chéo', `${a2 - b1}; ${a1 - b2}`, `=${n3(m)}`, 'Phình cực lớn!']]),
        steps: [
          numQ('m', 'K', 'Trung bình hiệu D̄ = (Sau − Trước) ở cả hai cách ghép đều bằng bao nhiêu?', m, '0.2 1.2', 'Tổng Sau trừ Tổng Trước không đổi khi hoán vị, nhưng độ phân tán thay đổi!',
            [`(${a1 - b1} + ${a2 - b2}) / 2.`, 'Cột Trung bình D̄.', 'Σ(a_π(i) − bᵢ) = Σaᵢ − Σbᵢ.', `=${n3(m)}`, 'D̄ tình cờ giữ nguyên nhưng s_D bị phá hỏng hoàn toàn!'],
            { tol: 0.01, wrongs: [['flip-diff-sign', -m, 'Đảo dấu thành Trước − Sau', 'Đề quy ước Sau − Trước.']] }),
          pickQ('audit', 'T', 'Nếu kỹ sư lỡ xuất file CSV làm mất cột ID thiết bị (không biết số Sau nào thuộc số Trước nào), phải xử lý thế nào?', [
            ['Không được ghép bừa theo thứ tự dòng; thu thập lại có lưu ID cặp (hoặc chỉ có thể xử lý thận trọng kèm ghi rõ mất ghép cặp)', null, 'Đúng: ghép sai cặp biến phương sai s_D và bậc tự do thành sai lệch hoàn toàn!'],
            ['Cứ ghép dòng i với dòng i vì đằng nào trung bình D̄ cũng không đổi', 'paired-as-independent', 'D̄ không đổi nhưng s_D và SE sai hoàn toàn, làm hỏng mọi khoảng tin cậy và kiểm định!'],
            ['Sắp xếp cả cột Trước và cột Sau tăng dần rồi ghép với nhau', 'confounder-time', 'Sắp xếp hai cột riêng rồi trừ tạo tương quan nhân tạo giả, làm s_D nhỏ giả tạo cực kỳ nguy hiểm!']
          ], 'r0 r1', 'Nhìn cột cuối: chuyện gì xảy ra với độ biến động của D khi ghép sai?',
          ['Ghép chéo làm hiệu vọt từ âm nhỏ sang một dương lớn, một âm lớn.', 'Cả hai hàng.', 'Khóa chính (primary key / subject ID) là sinh mệnh của dữ liệu ghép cặp.', 'Tuyệt đối cấm sort hai cột độc lập rồi trừ nhau (tạo s_D giả).', 'Luôn lưu bảng dạng (ID, Trước, Sau) ngay từ khâu thu thập.', 'Kiểm khớp ID trước khi tính Dᵢ.', 'Bảo toàn khóa ghép cặp ID trong pipeline dữ liệu quan trọng ngang công thức thống kê.'])
        ]
      };
    }
  },
  {
    id: '5.4-F-a', level: 'F', context: 'cộng hai phương sai cho hiệu độc lập', structure: 'base-add-var', skills: ['subtract-variances', 'unsure'],
    sample: { v1: 4, v2: 5 },
    draw: drawFrom({ v1: [2, 4, 7], v2: [5, 9, 12] }),
    valid: ({ v1, v2 }) => v1 !== v2,
    build: ({ v1, v2 }) => ({
      prompt: `${DATA}Hai trung bình mẫu độc lập có phương sai Var(X̄₁) = ${v1} và Var(X̄₂) = ${v2}.`,
      fig: F([['Var(X̄₁)', v1], ['Var(X̄₂)', v2], ['Var(X̄₁ − X̄₂)', `=${v1 + v2}`]]),
      steps: [numQ('v', 'K', 'Phương sai của hiệu Var(X̄₁ − X̄₂) bằng bao nhiêu?', v1 + v2, '0 1 2', 'Cộng hai phương sai (không trừ!).',
        [`${v1} và ${v2}, độc lập.`, 'Cả ba ô.', 'Var(A − B) = Var(A) + Var(B).', `${v1} + ${v2} = ${v1 + v2}`, 'Dấu trừ bình phương thành dấu cộng.', 'Bất định của hiệu hai đại lượng độc lập luôn lớn hơn từng đại lượng riêng lẻ.'],
        { wrongs: [['subtract-variances', Math.abs(v1 - v2), 'Lấy hiệu hai phương sai', 'Phương sai của hiệu hai biến độc lập luôn bằng TỔNG hai phương sai.']] })]
    })
  },
  {
    id: '5.4-F-b', level: 'F', context: 'giữ đúng dấu khi tính hiệu Sau trừ Trước', structure: 'base-diff-sign', skills: ['flip-diff-sign', 'unsure'],
    sample: { b: 15, a: 11 },
    draw: drawFrom({ b: [14, 15, 18, 20], a: [9, 11, 12] }),
    valid: ({ b, a }) => b > a,
    build: ({ b, a }) => ({
      prompt: `${DATA}Một máy chạy mất ${b} giây trước tối ưu và ${a} giây sau tối ưu.`,
      fig: F([['Trước', `${b} s`], ['Sau', `${a} s`], ['D = Sau − Trước', `=${a - b} s`]]),
      steps: [numQ('d', 'K', 'Hiệu D = Sau − Trước bằng bao nhiêu giây?', a - b, '1 2', 'Lấy số Sau trừ số Trước (giữ dấu âm).',
        [`Sau = ${a}, Trước = ${b}.`, 'Hai ô cuối.', 'D = Sau − Trước.', `${a} − ${b} = ${a - b} s`, 'Âm nghĩa là thời gian giảm.', 'Quy ước rõ chiều trừ ngay từ đầu giúp diễn giải kết quả tăng/giảm không bao giờ bị ngược.'],
        { unit: 's', wrongs: [['flip-diff-sign', b - a, `Tính Trước − Sau = +${b - a}`, 'Đề hỏi Sau − Trước nên kết quả mang dấu âm.']] })]
    })
  },
  {
    id: '5.4-F-c', level: 'F', context: 'phân biệt cùng đối tượng và hai nhóm rời nhau', structure: 'base-pair-id', skills: ['paired-as-independent', 'unsure'],
    sample: { n: 20 },
    draw: drawFrom({ n: [15, 20, 25, 30] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Cân cùng ${n} vận động viên vào đầu tuần và cuối tuần để tính mức thay đổi cân nặng từng người.`,
      fig: F([['Số vận động viên', `${n} người (mỗi người 2 số đo)`], ['Số hiệu ghép cặp Dᵢ', `=${n} cặp`]]),
      steps: [
        numQ('pairs', 'K', 'Ta lập được bao nhiêu giá trị hiệu ghép cặp Dᵢ?', n, '0 1', 'Mỗi vận động viên cho đúng 1 hiệu Dᵢ = Cuối − Đầu.',
          [`Có ${n} người, mỗi người đo 2 lần.`, 'Hai ô.', 'Số cặp = số đối tượng.', `${n}`, `Không phải ${2 * n} quan sát độc lập.`, 'Trong thiết kế ghép cặp, cỡ mẫu n là số cặp đối tượng chứ không phải tổng số lượt đo 2n.'],
          { unit: 'cặp', wrongs: [['paired-as-independent', 2 * n, `Trả lời ${2 * n}`, `${2 * n} lượt đo đến từ ${n} người nên chỉ có ${n} cặp độc lập.`]] })
      ]
    })
  }
];
export default templates;

export const contrasts = {
  'subtract-variances': {
    title: 'Hiệu hai biến độc lập vẫn CỘNG phương sai', cases: [
      { name: 'Sai: trừ phương sai', fig: F([['Var(X̄₁) − Var(X̄₂)', '1 − 1 = 0 (ảo tưởng hết sai số!)']]), hl: '0', text: 'Hai mẫu ngẫu nhiên trừ nhau không thể triệt tiêu sai số.' },
      { name: 'Đúng: cộng phương sai', fig: F([['SE = √(σ₁²/n₁ + σ₂²/n₂)', '√(1 + 1) = 1,414']]), hl: '0', text: 'Var(−X̄₂) = (−1)²Var(X̄₂) = +Var(X̄₂).' }],
    ask: 'Bạn đã cộng hai phương sai trước khi lấy căn bậc hai chưa?'
  },
  'paired-as-independent': {
    title: 'Ghép cặp (cùng đối tượng) vs Hai mẫu độc lập (khác đối tượng)', cases: [
      { name: 'Ghép cặp', fig: F([['Cùng 20 máy đo Trước & Sau', 'Tính Dᵢ từng máy → SE = s_D / √20']]), hl: '0', text: 'Khử chênh lệch nền giữa các máy.' },
      { name: 'Hai mẫu độc lập', fig: F([['20 máy cũ vs 20 máy mới khác', 'SE = √(s₁²/20 + s₂²/20)']]), hl: '0', text: '40 máy rời nhau, không được ghép dòng trừ nhau.' }],
    ask: 'Hai cột số liệu đo trên cùng một đối tượng hay hai nhóm đối tượng tách biệt?'
  },
  'flip-diff-sign': {
    title: 'Đảo chiều hiệu: D̄ đổi dấu, SE giữ nguyên ≥ 0', cases: [
      { name: 'Sau − Trước', fig: F([['D̄ = −1,25 s', 'SE = +0,48 s']]), hl: '0', text: 'Âm nghĩa là thời gian giảm.' },
      { name: 'Trước − Sau', fig: F([['D̄ = +1,25 s', 'SE = +0,48 s']]), hl: '0', text: 'Trung bình đảo dấu, còn SE luôn không âm.' }],
    ask: 'Đề đang quy ước lấy nhóm nào trừ nhóm nào?'
  }
};
contrasts['confounder-time'] = contrasts['paired-as-independent'];
contrasts.default = contrasts['paired-as-independent'];
