/** Bài 7.3 · So sánh hai trung bình: ghép cặp (D̄, df = n−1) vs độc lập Welch / gộp phương sai. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { D, F, T } from '../../visual-lens/examples.js';
import { studentTCDF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'pair-unrelated-groups': { dim: 'C', label: 'Nhầm thiết kế ghép cặp (cùng đơn vị trước–sau) với hai nhóm độc lập' },
  'paired-wrong-df': { dim: 'K', label: 'Tính sai SE ghép cặp bằng công thức 2 nhóm độc lập hoặc lấy df = 2n − 2 thay vì n − 1' },
  'welch-vs-pooled': { dim: 'C', label: 'Tự ý gộp phương sai (pooled t) cho hai nhóm độc lập dù không có căn cứ σ₁ = σ₂' },
  'ignore-ci-and-practical': { dim: 'T', label: 'Chỉ kết luận theo p-value hoặc đổi phía kiểm định sau khi xem dữ liệu' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '7.3-S1-a', level: 'S1', context: 'cùng n ca kiểm tra đo độ trễ trước–sau (dữ liệu ghép cặp)', structure: 'paired-difference-t', skills: ['pair-unrelated-groups', 'paired-wrong-df'],
    sample: { n: 4, sd: 1, tTarget: -4 },
    draw: drawFrom({ n: [4, 9, 16], sd: [1, 2, 3], tTarget: [-4, -3, -2] }),
    valid: ({ n, sd, tTarget }) => {
      const se = sd / Math.sqrt(n); const dbar = tTarget * se;
      return Math.abs(dbar) >= 0.5 && apart([se, sd, n - 1, 2 * n - 2, tTarget], 0.25);
    },
    build: ({ n, sd, tTarget }) => {
      const se = sd / Math.sqrt(n); const dbar = tTarget * se; const df = n - 1;
      return {
        prompt: `${DATA}Chạy cùng một tập ${n} ca kiểm thử trên mô hình mới và mô hình cũ, tính hiệu từng ca D = mới − cũ thu được D̄ = ${num(dbar, 3)} s, s_D = ${sd} s.`,
        fig: T(['Thiết kế', 'Số cặp n', 'df', 'SE(D̄)', 't'], [['Ghép cặp cùng ca', String(n), `=${df}`, `=${num(se, 3)}`, `=${num(tTarget, 3)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df của kiểm định t ghép cặp trên đây là bao nhiêu?', df, '0.2', 'Sau khi lấy hiệu Dᵢ = mới − cũ trên từng cặp, bài toán quy về 1 mẫu cỡ n.',
            [`Có ${n} cặp quan sát.`, 'Cột df.', 'df = n − 1.', `${n} − 1 = ${df}.`, 'Không phải 2n − 2!'],
            { wrongs: [['paired-wrong-df', 2 * n - 2, 'Tính df = 2n − 2 như hai nhóm độc lập', `Dữ liệu ghép cặp chỉ còn n = ${n} hiệu Dᵢ; df = n − 1 = ${df}, KHÔNG nhân đôi thành 2n − 2!`], ['paired-wrong-df', n, 'Giữ nguyên n', 'Ước lượng mất 1 bậc tự do ⇒ n − 1.']] }),
          numQ('se', 'K', 'Tính sai số chuẩn của hiệu ghép cặp SE(D̄) = s_D / √n.', se, '0.3', 'Chia s_D cho √n (n là số cặp).',
            [`s_D = ${sd}, số cặp n = ${n}.`, 'Cột SE.', `${sd}/√${n} = ${num(se, 3)}.`, 'Tính trực tiếp từ cột hiệu D.', 'Không cần √2 nữa vì đã lấy s_D của cột hiệu.'],
            { unit: 's', tol: 1e-3, wrongs: [['paired-wrong-df', sd * Math.SQRT2 / Math.sqrt(n), 'Áp dụng công thức 2 mẫu độc lập', 'Đã lấy hiệu trên từng cặp nên s_D tự chứa hiệp phương sai; chỉ dùng s_D/√n.'], ['paired-wrong-df', sd, 'Quên chia √n', 'Phải chia cho √n cặp.']] }),
          numQ('t', 'K', 'Thống kê kiểm định t = D̄ / SE(D̄) bằng bao nhiêu?', tTarget, '0.4', 'Chia D̄ cho SE(D̄) vừa tìm.',
            [`D̄ = ${num(dbar, 3)}, SE = ${num(se, 3)}.`, 'Cột t.', `t = D̄/SE.`, `${num(tTarget, 3)}.`, 'Âm chứng tỏ mới nhanh hơn cũ.', 'Ghép cặp chuẩn giúp tận dụng cấu trúc cùng đối tượng với df = n − 1.'],
            { tol: 1e-3, wrongs: [['paired-wrong-df', dbar / sd, 'Chia cho s_D mà quên √n', 'Phải chia cho SE(D̄) = s_D/√n.']] })
        ]
      };
    }
  },
  {
    id: '7.3-S1-b', level: 'S1', context: 'hai nhóm sinh viên độc lập 23CT1 vs 23CT2 dùng Welch', structure: 'welch-independent-t', skills: ['pair-unrelated-groups', 'welch-vs-pooled'],
    sample: { x1: 7.8, x2: 7.0, s1: 0.6, s2: 0.8, n1: 9, n2: 16 },
    draw: drawFrom({ x1: [7.8, 8.0], x2: [7.0, 7.2], s1: [0.6, 0.9], s2: [0.8, 1.2], n1: [9, 16], n2: [16, 25] }),
    valid: ({ x1, x2, s1, s2, n1, n2 }) => {
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      const t = (x1 - x2) / se;
      return x1 > x2 && apart([se, (s1 * s1) / n1 + (s2 * s2) / n2, s1 / Math.sqrt(n1) + s2 / Math.sqrt(n2), t, (x1 - x2) / ((s1 + s2) / 2)], 0.04);
    },
    build: ({ x1, x2, s1, s2, n1, n2 }) => {
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      const t = (x1 - x2) / se;
      return {
        prompt: `${DATA}So sánh điểm hai lớp độc lập: lớp A (n₁ = ${n1}, x̄₁ = ${num(x1, 1)}, s₁ = ${num(s1, 1)}) và lớp B (n₂ = ${n2}, x̄₂ = ${num(x2, 1)}, s₂ = ${num(s2, 1)}). Chọn kiểm định Welch.`,
        fig: T(['Lớp', 'n', 'x̄', 's'], [['A', String(n1), num(x1, 1), num(s1, 1)], ['B', String(n2), num(x2, 1), num(s2, 1)]]),
        steps: [
          pickQ('design', 'C', 'Có được ghép học sinh thứ i lớp A với học sinh thứ i lớp B để trừ cặp rồi chạy kiểm định 1 mẫu không?', [
            ['Không: hai lớp gồm những người khác nhau độc lập, thứ tự danh sách là tùy ý → dùng t hai mẫu độc lập (Welch)', null, 'Đúng: ghép cặp các cá thể không liên kết tạo ra cặp giả tạo vô nghĩa!'],
            ['Có thể ghép theo thứ tự bảng chữ cái rồi chạy kiểm định cặp', 'pair-unrelated-groups', 'Đảo thứ tự một lớp sẽ cho t và p hoàn toàn khác nhau — vô nghĩa!'],
            ['Bắt buộc dùng pooled t giả định σ₁ = σ₂ mới hợp lệ', 'welch-vs-pooled', 'Welch mặc định an toàn hơn vì không cần giả định phương sai hai lớp bằng hệt nhau.']
          ], 'r0 r1', 'Xét xem từng cặp có mối liên kết tự nhiên 1–1 hay không.',
          ['Hai lớp độc lập hoàn toàn.', 'Hai hàng A và B.', 'Chỉ ghép cặp khi cùng người/cùng ca/cùng máy.', 'Thứ tự danh sách lớp đổi là hiệu D đổi sạch.', 'Khi độc lập, dùng Welch cho phép s₁ ≠ s₂.', 'Kiểm lại dấu hiệu độc lập.', 'Nhận diện đúng độc lập vs ghép cặp quyết định toàn bộ công thức SE phía sau.']),
          numQ('se', 'K', 'Sai số chuẩn Welch SE = √(s₁²/n₁ + s₂²/n₂) bằng bao nhiêu?', se, 'r0 r1', 'Cộng hai phương sai của trung bình mỗi nhóm rồi khai căn.',
            [`s₁²/n₁ = ${num((s1 * s1) / n1, 4)}, s₂²/n₂ = ${num((s2 * s2) / n2, 4)}.`, 'Số liệu hai hàng.', '√(s₁²/n₁ + s₂²/n₂).', `= ${num(se, 4)}.`, 'Cộng phương sai hai mẫu độc lập rồi lấy căn.'],
            { tol: 1e-3, wrongs: [['paired-wrong-df', (s1 * s1) / n1 + (s2 * s2) / n2, 'Quên lấy căn bậc hai (nhầm Var thành SE)', 's₁²/n₁ + s₂²/n₂ là phương sai hiệu; phải lấy căn bậc hai!'], ['welch-vs-pooled', s1 / Math.sqrt(n1) + s2 / Math.sqrt(n2), 'Cộng thẳng SE₁ + SE₂', 'Với biến độc lập, CỘNG PHƯƠNG SAI rồi khai căn, không cộng độ lệch chuẩn!']] }),
          numQ('t', 'K', 'Thống kê t Welch = (x̄₁ − x̄₂)/SE bằng bao nhiêu?', t, 'r0 r1', 'Lấy x̄₁ − x̄₂ chia SE vừa tính.',
            [`x̄₁ − x̄₂ = ${num(x1 - x2, 2)}, SE = ${num(se, 4)}.`, 'Cột x̄ và SE.', `${num(t, 3)}.`, 'Thống kê Welch.', 'So sánh theo bậc tự do Welch-Satterthwaite.', 'Welch giữ nguyên tin cậy khi độ tản hai lớp khác nhau.'],
            { tol: 1e-3, wrongs: [['paired-wrong-df', (x1 - x2) / ((s1 + s2) / 2), 'Chia trung bình s', 'Thiếu cỡ mẫu n₁, n₂ trong công thức SE.']] })
        ]
      };
    }
  },
  {
    id: '7.3-S1-c', level: 'S1', context: 'bài kiểm tra ghép cặp: tự tính từng hiệu Dᵢ từ bảng số thô', structure: 'raw-pairs-to-t', skills: ['pair-unrelated-groups', 'ignore-ci-and-practical'],
    sample: { a: -2, b: -1, c: -1 },
    draw: drawFrom({ a: [-3, -2], b: [-2, -1], c: [-1, 0] }),
    valid: ({ a, b, c }) => {
      const ds = [a, b, c]; const dbar = (a + b + c) / 3;
      const sd = Math.sqrt(ds.reduce((s, d) => s + (d - dbar) ** 2, 0) / 2);
      const se = sd / Math.sqrt(3);
      return sd > 0 && apart([dbar, se, dbar / se], 0.1);
    },
    build: ({ a, b, c }) => {
      const ds = [a, b, c]; const dbar = (a + b + c) / 3;
      const sd = Math.sqrt(ds.reduce((s, d) => s + (d - dbar) ** 2, 0) / 2);
      const se = sd / Math.sqrt(3); const t = dbar / se;
      return {
        prompt: `${DATA}Trên 3 ca thử nghiệm giống nhau, hiệu thời gian D = mới − cũ lần lượt là ${a}, ${b}, ${c} giây (đặt trước H₁: μ_D < 0).`,
        fig: T(['Ca', '1', '2', '3'], [['D = mới − cũ', String(a), String(b), String(c)]]),
        steps: [
          numQ('dbar', 'K', 'Trung bình mẫu của 3 hiệu ghép cặp D̄ bằng bao nhiêu?', dbar, 'r0', 'Cộng 3 hiệu và chia 3.',
            [`(${a} + ${b} + ${c})/3.`, 'Hàng hiệu D.', `${num(dbar, 4)} s.`, 'Âm nghĩa là trung bình giảm thời gian.', 'Chuẩn bị chia cho SE.'],
            { unit: 's', tol: 1e-3, wrongs: [['paired-wrong-df', a + b + c, 'Quên chia cho 3', 'D̄ là trung bình các hiệu Dᵢ.']] }),
          numQ('se', 'K', 'Độ lệch chuẩn mẫu là s_D; tính sai số chuẩn SE(D̄) = s_D/√3.', se, 'r0', 'Tính s_D từ Σ(Dᵢ − D̄)² / (3 − 1) rồi chia √3.',
            [`D̄ = ${num(dbar, 4)}, df = 2.`, 'Ba giá trị hàng D.', `s_D = ${num(sd, 4)} ⇒ SE = ${num(se, 4)}.`, 'Chỉ dùng n = 3 cặp.', 'Nền tảng tính t ghép cặp.'],
            { unit: 's', tol: 1e-3, wrongs: [['paired-wrong-df', sd, 'Đưa s_D mà quên chia √3', 'SE(D̄) phải chia s_D cho √n = √3.']] }),
          numQ('t', 'K', 'Thống kê kiểm định t (df = 2) bằng bao nhiêu?', t, 'r0', 't = D̄ / SE(D̄).',
            [`D̄ = ${num(dbar, 4)}, SE = ${num(se, 4)}.`, 'Hàng D.', `${num(t, 3)}.`, 't ghép cặp với df = 2.', 'p một phía ≈ 0,029 nhưng hai phía ≈ 0,057 — do đó H₁ phải chốt trước!', 'Luôn đính kèm KTC và quy tắc hành động thực tế.'],
            { tol: 1e-2, wrongs: [['ignore-ci-and-practical', -t, 'Đổi dấu cho dương', 'D̄ âm giữ dấu âm của t để hợp hướng H₁: μ_D < 0.']] })
        ]
      };
    }
  },
  {
    id: '7.3-S2-a', level: 'S2', context: 'chọn pooled t vs Welch khi cỡ mẫu và phương sai hai nhóm lệch nhau', structure: 'pooled-risk-unequal-n', skills: ['welch-vs-pooled', 'ignore-ci-and-practical'],
    sample: { s1: 1, s2: 4, n1: 9, n2: 25 },
    draw: drawFrom({ s1: [1, 2], s2: [4, 6], n1: [9, 16], n2: [25, 36] }),
    valid: ({ s1, s2, n1, n2 }) => {
      const seW = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      const sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2);
      const seP = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      return apart([seW, seP], 0.05);
    },
    build: ({ s1, s2, n1, n2 }) => {
      const seW = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      const sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2);
      const seP = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      return {
        prompt: `${DATA}Hai nhóm độc lập khác cỡ mẫu và độ tản: nhóm 1 (n₁ = ${n1}, s₁ = ${s1}), nhóm 2 (n₂ = ${n2}, s₂ = ${s2}). Không có căn cứ σ₁ = σ₂.`,
        fig: T(['Phương pháp', 'SE hiệu hai trung bình'], [['Welch (an toàn mặc định)', `=${num(seW, 4)}`], ['Pooled (giả định σ₁ = σ₂)', `=${num(seP, 4)}`]]),
        steps: [
          numQ('se', 'K', 'Tính sai số chuẩn Welch √(s₁²/n₁ + s₂²/n₂) (lựa chọn đúng chuẩn).', seW, 'r0', 'Không gộp s_p khi phương sai khác xa nhau.',
            [`s₁=${s1}, n₁=${n1}, s₂=${s2}, n₂=${n2}.`, 'Hàng Welch.', `√(${s1 * s1}/${n1} + ${s2 * s2}/${n2}).`, `${num(seW, 4)}.`, 'Khác với SE pooled = ' + num(seP, 4) + '.'],
            { tol: 1e-3, wrongs: [['welch-vs-pooled', seP, 'Dùng SE pooled gộp phương sai', `Nhóm nhỏ ít tản còn nhóm lớn rất tản làm SE pooled = ${num(seP, 4)} bị lệch! Dùng Welch.`]] }),
          pickQ('why', 'C', 'Tại sao không dùng luôn pooled t cho mọi bài hai nhóm độc lập?', [
            ['Vì khi n₁ ≠ n₂ và σ₁ ≠ σ₂, pooled t sai lệch nghiêm trọng mức α thực tế (có thể quá chặt hoặc quá lỏng)', null, 'Đúng: Welch tự thích nghi tốt khi σ₁ ≠ σ₂ mà hầu như không mất lực khi σ₁ = σ₂.'],
            ['Vì pooled t chỉ dùng cho dữ liệu ghép cặp', 'pair-unrelated-groups', 'Cả Welch và pooled đều là kiểm định cho HAI NHÓM ĐỘC LẬP, không phải ghép cặp!'],
            ['Vì pooled t không tính được nếu biết n₁, n₂', 'welch-vs-pooled', 'Tính được nhưng giả định σ₁ = σ₂ quá rủi ro khi không có cơ sở.']
          ], 'r0 r1', 'So sánh độ an toàn của Welch vs Pooled khi cỡ mẫu và phương sai chênh lệch.',
          ['n₁ < n₂ và s₁ < s₂ rất rõ.', 'Hai hàng bảng.', 'Welch là chuẩn mặc định ở hầu hết phần mềm thống kê hiện đại (R, Python).', 'Nếu thực sự σ₁ = σ₂ thì Welch vẫn cho kết quả rất gần pooled.', 'Ngược lại nếu σ₁ ≠ σ₂ thì pooled dễ phạm sai lầm loại I nặng.', 'Kiểm lại giả định bằng phương sai.', 'Thói quen mặc định Welch giúp tránh lỗi ngầm trong so sánh hai nhóm độc lập.'])
        ]
      };
    }
  },
  {
    id: '7.3-S2-b', level: 'S2', context: 'cùng số liệu nhưng đánh giá khác nhau giữa paired vs độc lập', structure: 'paired-variance-reduction', skills: ['pair-unrelated-groups', 'paired-wrong-df'],
    sample: { seInd: 2, sePair: 0.5, diff: 1.5 },
    draw: drawFrom({ seInd: [2, 3], sePair: [0.5, 0.75], diff: [1.5, 2.25] }),
    valid: ({ seInd, sePair, diff }) => apart([diff / seInd, diff / sePair], 0.5),
    build: ({ seInd, sePair, diff }) => {
      const tInd = diff / seInd; const tPair = diff / sePair;
      return {
        prompt: `${DATA}Cùng chênh lệch trung bình Δ = ${num(diff, 2)} s trên 10 người thử cả hai giao diện: bỏ qua ghép cặp (nhầm thành 2 nhóm độc lập) cho SE = ${seInd} s, ghép cặp đúng cho SE(D̄) = ${num(sePair, 2)} s.`,
        fig: T(['Phân tích', 'SE', 'Thống kê t'], [['Bỏ ghép cặp (sai)', String(seInd), `=${num(tInd, 3)}`], ['Ghép cặp đúng', num(sePair, 2), `=${num(tPair, 3)}`]]),
        steps: [
          numQ('tpair', 'K', 'Thống kê t khi phân tích GHÉP CẶP đúng cách bằng bao nhiêu?', tPair, 'r1', 'Chia hiệu Δ cho SE(D̄) ghép cặp.',
            [`Δ = ${num(diff, 2)}, SE(D̄) = ${num(sePair, 2)}.`, 'Hàng Ghép cặp đúng.', `${num(diff, 2)}/${num(sePair, 2)} = ${num(tPair, 3)}.`, 'Lớn hơn hẳn so với khi nhầm thành 2 nhóm độc lập.', 'Nhờ loại bỏ nhiễu khác biệt giữa từng người!'],
            { tol: 1e-3, wrongs: [['pair-unrelated-groups', tInd, 'Tính theo SE độc lập', 'Độc lập bị cộng nhiễu nền giữa các cá thể nên t tụt thấp và bỏ sót hiệu ứng thật!']] }),
          pickQ('why', 'C', 'Tại sao phân tích ghép cặp đúng cách lại cho SE nhỏ hơn nhiều?', [
            ['Vì hiệu Dᵢ trên cùng một người triệt tiêu sự khác biệt nền giữa người chậm và người nhanh', null, 'Chuẩn xác: ghép cặp khử nhiễu biến thiên giữa các cá thể (within-subject blocking).'],
            ['Vì ghép cặp nhân đôi bậc tự do thành 2n − 2', 'paired-wrong-df', 'Bậc tự do ghép cặp còn giảm đi một nửa (n − 1), SE giảm nhờ tương quan thuận chứ không nhờ df.'],
            ['Vì dữ liệu ghép cặp ép buộc phải dùng kiểm định một phía', 'ignore-ci-and-practical', 'Ghép cặp vẫn dùng được cả một phía lẫn hai phía như thường.']
          ], 'r0 r1', 'Hình dung người dùng A vốn chậm ở cả hai bản, người B vốn nhanh ở cả hai bản.',
          ['Độ lệch từng người rất lớn so với hiệu hai phiên bản.', 'Cả bảng.', 'Lấy Dᵢ = mớiᵢ − cũᵢ khử phần nền của người i.', 'Nếu chạy độc lập, phương sai nền giữa người trộn lẫn vào mẫu số làm mờ tín hiệu.', 'Tất nhiên, không được ép ghép cặp nếu hai nhóm không cùng cá thể!', 'Kiểm lại nguồn biến thiên.', 'Thiết kế ghép cặp đúng chỗ là cách tăng lực kiểm định rất tiết kiệm mẫu.'])
        ]
      };
    }
  },
  {
    id: '7.3-S2-c', level: 'S2', context: 'đối chiếu KTC 95% với ý nghĩa thực tiễn khi so sánh hai nhóm', structure: 'two-mean-ci-practical', skills: ['ignore-ci-and-practical', 'welch-vs-pooled'],
    sample: { diff: 0.4, half: 0.25 },
    draw: drawFrom({ diff: [0.4, 0.5], half: [0.2, 0.25] }),
    valid: ({ diff, half }) => diff > half,
    build: ({ diff, half }) => {
      const lo = diff - half; const hi = diff + half;
      return {
        prompt: `${DATA}So sánh tốc độ tải trang (giây) bằng Welch: hiệu trung bình Δ = ${num(diff, 2)} s, KTC 95% cho (μ₁ − μ₂) là [${num(lo, 2)}; ${num(hi, 2)}] s. Biết kỹ sư quy ước chỉ nâng cấp máy chủ nếu nhanh hơn ít nhất 1,0 giây.`,
        fig: F([['Hiệu trung bình', `${num(diff, 2)} s`], ['KTC 95% cho μ₁ − μ₂', `=[${num(lo, 2)}; ${num(hi, 2)}] s`], ['Ngưỡng kỹ thuật tối thiểu', '1,0 s']]),
        steps: [
          numQ('hi', 'K', 'Cận trên của KTC 95% cho hiệu trung bình (μ₁ − μ₂) bằng bao nhiêu giây?', hi, '1', 'Hiệu + nửa độ rộng.',
            [`Δ = ${num(diff, 2)}, nửa rộng = ${num(half, 2)}.`, 'Ô KTC.', `${num(lo, 2)} đến ${num(hi, 2)}.`, `Cận trên = ${num(hi, 2)} s.`, 'Hoàn toàn nhỏ hơn 1,0 s.'],
            { unit: 's', tol: 1e-3, wrongs: [['ignore-ci-and-practical', lo, 'Lấy cận dưới', 'Cận trên = Δ + nửa rộng.']] }),
          pickQ('decision', 'T', 'KTC không chứa 0 (p < 0,05), vậy có nên nâng cấp máy chủ tốn kém không?', [
            ['Chưa nên nâng cấp: dù khác 0 về thống kê, ngay cả cận trên của KTC 95% cũng chưa chạm mức lợi ích tối thiểu 1,0 s', null, 'Xuất sắc: dùng KTC để đánh giá song song ý nghĩa thống kê và lợi ích thực tiễn.'],
            ['Nâng cấp ngay lập tức vì KTC không chứa 0 tức là p < 0,05', 'ignore-ci-and-practical', 'Khác 0 chưa chắc đáng giá! KTC cho thấy hiệu quả tối đa cũng chưa đạt yêu cầu kỹ thuật.'],
            ['Vì chưa đáng nâng cấp nên suy ra hai phiên bản nhanh y hệt nhau', 'ignore-ci-and-practical', 'Phân biệt nhanh hơn chút xíu với bằng hệt nhau.']
          ], '1 2', 'So toàn bộ khoảng KTC với ngưỡng lợi ích 1,0 s.',
          [`Cả KTC [${num(lo, 2)}; ${num(hi, 2)}] nằm dưới 1,0 s.`, 'Hai ô dưới.', 'KTC vừa giúp kiểm định (xem có chứa 0) vừa lượng hóa độ lớn hiệu ứng.', 'p < 0,05 chỉ nói "≠ 0", KTC mới cho biết "nhiều nhất là cỡ nào".', 'Nếu chi phí nâng cấp rất cao, mức lợi < 0,7 s không bù được chi phí.', 'Kiểm lại số 1,0 s.', 'Khoảng tin cậy luôn giàu thông tin hơn việc chỉ hô “p < 0,05”.'])
        ]
      };
    }
  },
  {
    id: '7.3-S3-a', level: 'S3', context: 'chuyển giao thử nghiệm cùng bác sĩ đọc phim trước–sau dùng AI', structure: 'radiologist-paired-ai', skills: ['pair-unrelated-groups', 'paired-wrong-df'], transfer: true,
    sample: { n: 9, sd: 3, mult: -3 },
    draw: drawFrom({ n: [9, 16], sd: [3, 4], mult: [-3, -2] }),
    valid: ({ n, sd, mult }) => apart([sd / Math.sqrt(n), n - 1, 2 * n - 2, mult], 0.3),
    build: ({ n, sd, mult }) => {
      const se = sd / Math.sqrt(n); const dbar = mult * se; const df = n - 1;
      return {
        prompt: `${DATA}Cùng ${n} bác sĩ đọc hai lần (có AI và không AI, đảo thứ tự ngẫu nhiên), hiệu thời gian D = có AI − không AI có D̄ = ${num(dbar, 2)} phút, s_D = ${sd} phút.`,
        fig: D('t', [df], 'kiểm định ghép cặp bác sĩ'),
        steps: [
          numQ('df', 'K', 'Bậc tự do df đúng của mô hình trên là bao nhiêu?', df, `0:${num(mult, 1)}`, 'Cùng n bác sĩ nên ghép cặp: df = n − 1.',
            [`${n} bác sĩ đọc 2 điều kiện.`, 'Bậc tự do df.', `${n} − 1 = ${df}.`, 'Không tính thành 2n − 2.', 'Nhờ ghép theo từng bác sĩ.'],
            { wrongs: [['paired-wrong-df', 2 * n - 2, 'Tính thành 2n − 2', 'Mỗi bác sĩ là 1 cặp trước–sau ⇒ chỉ có n mẫu hiệu Dᵢ ⇒ df = n − 1.']] }),
          numQ('t', 'K', 'Thống kê kiểm định t ghép cặp bằng bao nhiêu?', mult, `:${num(mult, 1)}`, 'SE = s_D/√n rồi t = D̄/SE.',
            [`SE = ${sd}/√${n} = ${num(se, 3)}.`, 'Vị trí trên trục t.', `t = ${num(dbar, 2)}/${num(se, 3)} = ${num(mult, 2)}.`, 'Cho thấy rút ngắn thời gian rõ rệt.', 'Cần đối chứng thêm độ chính xác chẩn đoán chứ không chỉ tốc độ.', 'Độ tin cậy lâm sàng luôn cần xét cả tốc độ lẫn tỷ lệ chẩn đoán sai.'],
            { tol: 1e-2, wrongs: [['paired-wrong-df', dbar / sd, 'Quên chia √n', 'Chia s_D/√n.']] })
        ]
      };
    }
  },
  {
    id: '7.3-S3-b', level: 'S3', context: 'chuyển giao so sánh hai phân nhánh thuật toán độc lập trên người dùng khác nhau', structure: 'algo-ab-welch', skills: ['welch-vs-pooled', 'pair-unrelated-groups'], transfer: true,
    sample: { s1: 4, s2: 3, n1: 16, n2: 9, gap: 3 },
    draw: drawFrom({ s1: [4], s2: [3], n1: [16], n2: [9], gap: [3, 4] }),
    valid: ({ s1, s2, n1, n2, gap }) => {
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      const sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2);
      const sePooled = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      return apart([se, sePooled, s1 / Math.sqrt(n1), gap / se], 0.1);
    },
    build: ({ s1, s2, n1, n2, gap }) => {
      const x2 = 39; const x1 = x2 + gap;
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2); const t = gap / se;
      return {
        prompt: `${DATA}Chia ngẫu nhiên người dùng thành 2 nhóm độc lập dùng công cụ Tìm kiếm 1 (n₁ = ${n1}, điểm = ${x1}, s₁ = ${s1}) và Tìm kiếm 2 (n₂ = ${n2}, điểm = ${x2}, s₂ = ${s2}).`,
        fig: T(['Phiên bản', 'n', 'x̄', 's'], [['Tìm kiếm 1', String(n1), String(x1), String(s1)], ['Tìm kiếm 2', String(n2), String(x2), String(s2)]]),
        steps: [
          numQ('se', 'K', 'Tính sai số chuẩn Welch SE cho hiệu hai trung bình.', se, 'r0 r1', 'SE = √(s₁²/n₁ + s₂²/n₂).',
            [`s₁²/n₁ = ${s1 * s1}/${n1} = 1, s₂²/n₂ = ${s2 * s2}/${n2} = 1.`, 'Hai hàng bảng.', '√(1 + 1) = √2.', `= ${num(se, 4)}.`, 'Không dùng công thức ghép cặp.'],
            { tol: 1e-3, wrongs: [['welch-vs-pooled', Math.sqrt((((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / (n1 + n2 - 2)) * (1 / n1 + 1 / n2)), 'Dùng SE pooled', 'n và s hai nhóm lệch nhau; nên dùng Welch.'], ['pair-unrelated-groups', s1 / Math.sqrt(n1), 'Chỉ lấy SE một nhóm', 'Hiệu hai biến độc lập cộng phương sai của cả hai nhóm.']] }),
          numQ('t', 'K', 'Thống kê t Welch bằng bao nhiêu?', t, 'r0 r1', 't = (x̄₁ − x̄₂)/SE.',
            [`x̄₁ − x̄₂ = ${gap}, SE = ${num(se, 4)}.`, 'Cột x̄.', `${num(t, 4)}.`, 'Thể hiện sự chênh lệch theo số sai số chuẩn.', 'Ghi kèm KTC và xem mức tăng này có đáng triển khai không.', 'So sánh A/B trên hai nhóm độc lập dùng SE Welch giúp tránh giả định bằng phương sai.'],
            { tol: 1e-3, wrongs: [['welch-vs-pooled', gap / (s1 - s2), 'Chia cho s₁ − s₂', 'Không trừ độ lệch chuẩn!']] })
        ]
      };
    }
  },
  {
    id: '7.3-S3-c', level: 'S3', context: 'chuyển giao đối chiếu hiệu cùng nhóm vs độc lập và hậu kiểm', structure: 'curriculum-group-audit', skills: ['ignore-ci-and-practical', 'pair-unrelated-groups'], transfer: true,
    sample: { se: 0.5, diff: 1.0, minPrac: 2.0 },
    draw: drawFrom({ se: [0.4, 0.5], diff: [0.9, 1.0], minPrac: [2.0] }),
    valid: ({ se, diff }) => diff / se >= 1.8,
    build: ({ se, diff, minPrac }) => {
      const t = diff / se;
      return {
        prompt: `${DATA}So sánh điểm hài lòng thang 10 của hai giao diện trên 2 nhóm độc lập lớn: hiệu trung bình = ${num(diff, 1)}, SE = ${num(se, 1)}, giả định muốn thay đổi giao diện nếu hơn tối thiểu ${num(minPrac, 1)} điểm.`,
        fig: F([['Hiệu quan sát', `${num(diff, 1)} điểm`], ['SE Welch', `${num(se, 1)} điểm`], ['t = Δ/SE', `=${num(t, 2)}`], ['Ngưỡng thay giao diện', `${num(minPrac, 1)} điểm`]]),
        steps: [
          numQ('t', 'K', 'Tính thống kê t Welch.', t, '2', 't = hiệu / SE.',
            [`Δ = ${num(diff, 1)}, SE = ${num(se, 1)}.`, 'Dòng t.', `${num(t, 2)}.`, 'Có thể đạt gần/hơn ngưỡng 5% khi n lớn.', 'Nhưng mới nói mặt thống kê.'],
            { tol: 1e-2, wrongs: [['paired-wrong-df', diff * se, 'Nhân hiệu với SE', 'Phải chia hiệu cho SE.']] }),
          pickQ('pract', 'T', `Kết hợp Δ = ${num(diff, 1)} điểm so với ngưỡng thay giao diện ${num(minPrac, 1)} điểm, quyết định nào hợp lý?`, [
            ['Đừng chỉ dựa vào p-value: hiệu quả đạt được thấp hơn mức tối thiểu mong đợi; cân nhắc thêm KTC và chi phí thay đổi', null, 'Chuẩn xác: đánh giá ý nghĩa thực tiễn song song thống kê.'],
            ['Bắt buộc chuyển giao diện vì t ≥ 2 chắc chắn có p < 0,05', 'ignore-ci-and-practical', 'Khác 0 chưa đồng nghĩa vượt ngưỡng kinh doanh!'],
            ['Gộp ngẫu nhiên người hai nhóm thành từng đôi để tính lại t cao hơn', 'pair-unrelated-groups', 'Không thể ghép cặp nhân tạo hai nhóm độc lập!']
          ], '0 3', 'So hiệu quan sát với ngưỡng 2,0 điểm.',
          ['Δ = 1,0 < 2,0.', 'Dòng đầu và dòng cuối.', 'Chi phí đào tạo lại người dùng đòi hỏi cải thiện ít nhất 2 điểm.', 'p-value nhỏ không tạo thêm điểm hài lòng cho người dùng.', 'Cần đối chiếu KTC so với 2,0.', 'Kiểm lại hai số 1,0 và 2,0.', 'Trong chuyển giao thực tế, thống kê phục vụ ra quyết định chứ không thay thế tiêu chuẩn nghiệp vụ.'])
        ]
      };
    }
  },
  {
    id: '7.3-F-a', level: 'F', context: 'nền tảng bậc tự do dữ liệu ghép cặp', structure: 'foundation-paired-df', skills: ['paired-wrong-df', 'unsure'],
    sample: { n: 12 },
    draw: drawFrom({ n: [8, 12, 15, 20] }),
    valid: ({ n }) => n >= 5,
    build: ({ n }) => ({
      prompt: `${DATA}Đo cùng ${n} máy trước và sau nâng cấp rồi tính n hiệu ghép cặp Dᵢ. Tìm bậc tự do df.`,
      fig: F([['Số cặp n', String(n)], ['Bậc tự do df = n − 1', `=${n - 1}`]]),
      steps: [numQ('df', 'K', 'Bậc tự do df bằng bao nhiêu?', n - 1, '1', 'Chỉ có n hiệu Dᵢ ⇒ df = n − 1.', [`n = ${n} cặp.`, 'Ô hai.', `${n - 1}.`, 'Không nhân đôi lên 2n − 2.', 'Quy về kiểm định t 1 mẫu trên hiệu D.', 'Ghép cặp giúp giảm nhiễu nền nhưng giảm df xuống n − 1.'], { wrongs: [['paired-wrong-df', 2 * n - 2, 'Tính 2n − 2', 'Ghép cặp chỉ dùng n hiệu, df = n − 1.']] })]
    })
  },
  {
    id: '7.3-F-b', level: 'F', context: 'nền tảng tính sai số chuẩn Welch từ s₁, s₂, n₁, n₂', structure: 'foundation-welch-se', skills: ['welch-vs-pooled', 'unsure'],
    sample: { s1: 3, n1: 9, s2: 4, n2: 16 },
    draw: drawFrom({ s1: [3], n1: [9], s2: [4], n2: [16] }),
    valid: () => true,
    build: ({ s1, n1, s2, n2 }) => {
      const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2);
      return {
        prompt: `${DATA}Hai nhóm độc lập: nhóm 1 (s₁ = ${s1}, n₁ = ${n1}) và nhóm 2 (s₂ = ${s2}, n₂ = ${n2}). Tính SE Welch = √(s₁²/n₁ + s₂²/n₂).`,
        fig: F([['s₁²/n₁ + s₂²/n₂', `${s1 * s1}/${n1} + ${s2 * s2}/${n2} = ${num(se * se, 2)}`], ['SE Welch', `=${num(se, 4)}`]]),
        steps: [numQ('se', 'K', 'SE Welch bằng bao nhiêu?', se, '1', 'Cộng hai phương sai trung bình rồi khai căn.', [`1 + 1 = 2.`, 'Ô hai.', `${num(se, 4)}.`, 'Luôn cộng phương sai hai nhóm độc lập.', 'Không cộng thẳng độ lệch chuẩn.', 'Cơ sở của thống kê kiểm định Welch t.'], { tol: 1e-3, wrongs: [['welch-vs-pooled', se * se, 'Quên khai căn', 'Phải lấy căn bậc hai của tổng phương sai.']] })]
      };
    }
  },
  {
    id: '7.3-F-c', level: 'F', context: 'nền tảng phân biệt bài toán ghép cặp hay độc lập', structure: 'foundation-choose-design', skills: ['pair-unrelated-groups', 'unsure'],
    sample: { mode: 1, n: 20 },
    draw: drawFrom({ mode: [1, 2], n: [20, 30] }),
    valid: ({ mode }) => mode === 1 || mode === 2,
    build: ({ mode, n = 20 }) => ({
      prompt: `${DATA}${mode === 1 ? `Đo nhịp tim CÙNG ${n} vận động viên trước và sau tập luyện.` : `So sánh điểm thi của lớp A (${n} người) và lớp B (${n} người khác hoàn toàn).`}`,
      fig: F([['Liên kết 1–1 tự nhiên?', mode === 1 ? `Có (cùng ${n} vận động viên)` : 'Không (hai nhóm khác người)'], ['Thiết kế đúng', mode === 1 ? 'Ghép cặp (paired t)' : 'Độc lập (Welch t)']]),
      steps: [
        numQ('df', 'K', `Nếu dùng ${mode === 1 ? 't ghép cặp trên n = ' + n + ' người' : 'hai nhóm độc lập (công thức gộp pooled làm mốc bậc tự do)'}, bậc tự do bằng bao nhiêu?`, mode === 1 ? n - 1 : 2 * n - 2, '0', mode === 1 ? 'df = n − 1.' : '2n − 2 với hai nhóm.', [mode === 1 ? `n = ${n}.` : `Hai nhóm mỗi nhóm ${n}.`, 'Ô đầu.', mode === 1 ? `${n} − 1 = ${n - 1}.` : `2×${n} − 2 = ${2 * n - 2}.`, 'Cho thấy khác biệt số đơn vị độc lập.', 'Xác nhận thiết kế ở bước kế tiếp.'], { wrongs: [['paired-wrong-df', mode === 1 ? 2 * n - 2 : n - 1, 'Nhầm công thức bậc tự do ghép cặp/độc lập', 'Ghép cặp dùng n − 1; hai nhóm độc lập có n₁ + n₂ cá thể.']] }),
        pickQ('design', 'C', 'Nên chọn kiểm định nào?',
        mode === 1
          ? [['t ghép cặp (vì đo lặp trên cùng từng người)', null, 'Đúng: hiệu cùng một người giúp khử nhiễu nền.'], ['t hai nhóm độc lập Welch', 'pair-unrelated-groups', 'Dùng độc lập sẽ mất đi thông tin tương quan cùng người!'], ['Luôn dùng z với cỡ mẫu 20', 'paired-wrong-df', 'Chưa biết σ nền tổng thể dùng t.']]
          : [['t hai nhóm độc lập (Welch)', null, 'Đúng: hai nhóm khác người, ghép cặp bừa là vô nghĩa.'], ['t ghép cặp bằng cách sắp xếp danh sách', 'pair-unrelated-groups', 'Không có liên kết 1–1 giữa người i lớp A và người i lớp B!'], ['t ghép cặp với df = 25 + 30 − 2', 'paired-wrong-df', 'Hai lớp độc lập hoàn toàn.']],
        '1', 'Hỏi xem phần tử thứ i ở nhóm 1 có gắn tự nhiên với phần tử thứ i ở nhóm 2 không.',
        ['Kiểm tra xem có chung chủ thể/cặp đo không.', 'Ô hai.', 'Chung chủ thể → ghép cặp; khác chủ thể độc lập → Welch.', 'Ghép cặp sai làm vô hiệu kết quả.', 'Chú ý cả cỡ mẫu hai lớp có thể khác nhau.', 'Kiểm điều kiện thiết kế.', 'Chọn đúng mô hình trước khi bấm máy luôn quan trọng hơn thuộc công thức.'])]
    })
  }
];

export default templates;

export const contrasts = {
  'pair-unrelated-groups': {
    title: 'Cùng chủ thể (Ghép cặp) vs Hai nhóm khác người (Welch)', cases: [
      { name: 'Cùng 10 người đo trước/sau', fig: F([['Tính hiệu Dᵢ = sau − trước', 'Khử nhiễu giữa các cá thể (df = 9)']]), hl: '0', text: 'Giữ nguyên liên kết tự nhiên 1–1.' },
      { name: 'Lớp 23CT1 vs lớp 23CT2', fig: F([['Khác người hoàn toàn', 'Bắt buộc dùng Welch (không ghép cặp)']]), hl: '0', text: 'Đảo thứ tự 1 lớp không được làm đổi p.' }],
    ask: 'Mỗi quan sát nhóm 1 có gắn tự nhiên với đúng một quan sát nhóm 2 không?'
  },
  'paired-wrong-df': {
    title: 'Ghép cặp: df = n − 1, SE = s_D/√n (không nhân đôi df)', cases: [
      { name: 'Đúng cho n cặp', fig: F([['n hiệu Dᵢ', 'df = n − 1 · SE = s_D/√n']]), hl: '0', text: 'Quy về bài 1 mẫu trên cột D.' },
      { name: 'Sai (tưởng 2 nhóm)', fig: F([['df = 2n − 2', 'Quá lạc quan & bỏ tương quan cặp']]), hl: '0', text: 'Ghép cặp chỉ có n độ lệch hiệu.' }],
    ask: 'Với n cặp đo, bạn đã lấy df = n − 1 và SE = s_D/√n chưa?'
  },
  'welch-vs-pooled': {
    title: 'Welch mặc định vs Pooled t (σ₁ = σ₂)', cases: [
      { name: 'Welch SE = √(s₁²/n₁ + s₂²/n₂)', fig: F([['Không cần σ₁ = σ₂', 'An toàn khi n₁ ≠ n₂ và s₁ ≠ s₂']]), hl: '0', text: 'Chuẩn mặc định đáng tin cậy.' },
      { name: 'Tự ý gộp s_p²', fig: F([['Nhóm nhỏ s nhỏ, nhóm to s to', 'Làm lệch hẳn mức α cam kết']]), hl: '0', text: 'Chỉ gộp khi có căn cứ vững chắc σ₁ = σ₂.' }],
    ask: 'Hai nhóm độc lập có lý do vững chắc để σ₁ = σ₂ không, hay nên dùng Welch?'
  },
  'ignore-ci-and-practical': {
    title: 'Chỉ đọc p-value vs KTC + Ngưỡng thực tiễn', cases: [
      { name: 'p = 0,01 nhưng KTC [0,15; 0,65] s', fig: F([['Ngưỡng đáng nâng cấp ≥ 1,0 s', 'KTC nằm dưới ngưỡng → chưa đáng sửa']]), hl: '0', text: 'KTC trả lời hiệu ứng lớn đến đâu.' },
      { name: 'Chỉ nhìn sao p < 0,05', fig: F([['Lãng phí chi phí triển khai', 'Bỏ qua độ lớn chênh lệch']]), hl: '0', text: 'Luôn báo hiệu trung bình, KTC và ngưỡng thực tiễn.' }],
    ask: 'Ngoài p-value, KTC của (μ₁ − μ₂) có vượt ngưỡng hiệu quả thực tế không?'
  }
};
contrasts.default = contrasts['pair-unrelated-groups'];
