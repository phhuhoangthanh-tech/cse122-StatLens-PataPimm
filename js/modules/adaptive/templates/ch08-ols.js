/** Bài 8.2 · Bình phương tối thiểu OLS: tìm (b, a) = (Sxy/Sxx, ȳ − b·x̄), SSE, giải thích Σeᵢ = 0 chưa đủ và Sxx = 0 suy biến. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { F, P, T } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'sum-e-not-unique': { dim: 'C', label: 'Tưởng bất kỳ đường nào có tổng phần dư Σeᵢ = 0 đều là đường tốt nhất, quên bình phương Σeᵢ²' },
  'wrong-ols-slope': { dim: 'K', label: 'Lộn công thức hệ số góc thành Sxx/Sxy hoặc Sxy/Syy thay vì b = Sxy/Sxx' },
  'wrong-intercept-sign': { dim: 'K', label: 'Tính hệ số chặn a = ȳ + b·x̄ (cộng thay vì trừ) hoặc quên trừ x̄' },
  'sxx-zero-degenerate': { dim: 'C', label: 'Cố tính đường hồi quy duy nhất khi Sxx = 0 (mọi giá trị x bằng nhau)' }
};
const DATA = 'Dữ liệu giả lập. ';

const fitOf = (pts) => {
  const n = pts.length;
  const mx = pts.reduce((s, [x]) => s + x, 0) / n;
  const my = pts.reduce((s, [, y]) => s + y, 0) / n;
  const sxx = pts.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const sxy = pts.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
  const b = sxy / sxx; const a = my - b * mx;
  const sse = pts.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0);
  return { mx, my, sxx, sxy, b, a, sse };
};

const templates = [
  {
    id: '8.2-S1-a', level: 'S1', context: 'tính đầy đủ Sxx, Sxy, b, a từ 4 điểm nhỏ (1;2), (2;4), (3;4), (4;6)', structure: 'four-points-exact-ols', skills: ['wrong-ols-slope', 'wrong-intercept-sign'],
    sample: { k: 0 },
    draw: drawFrom({ k: [0, 1, 2, 3] }),
    valid: ({ k }) => {
      const pts = [[1, 2 + k], [2, 4 + k], [3, 4 + k], [4, 6 + k]];
      const f = fitOf(pts);
      return apart([f.sxx, 10], 1) && apart([f.sxy, f.sxx], 0.5) && apart([f.b, f.sxx / f.sxy], 0.1) && apart([f.a, f.my + f.b * f.mx], 0.5);
    },
    build: ({ k }) => {
      const pts = [[1, 2 + k], [2, 4 + k], [3, 4 + k], [4, 6 + k]];
      const f = fitOf(pts);
      return {
        prompt: `${DATA}Cho 4 điểm: (1; ${2 + k}), (2; ${4 + k}), (3; ${4 + k}), (4; ${6 + k}) (với x̄ = 2,5 và ȳ = ${4 + k}). Tìm đường bình phương tối thiểu OLS ŷ = a + bx.`,
        fig: P(pts, [[f.a, f.b, `ŷ = ${f.a} + ${num(f.b, 2)}x`]], { x: 'x', y: 'y' }),
        steps: [
          numQ('sxx', 'K', 'Tính Sxx = Σ(xᵢ − x̄)² với x = 1, 2, 3, 4 và x̄ = 2,5.', f.sxx, 'pts', 'Tổng bình phương độ lệch quanh x̄ = 2,5.',
            ['(−1,5)² + (−0,5)² + 0,5² + 1,5².', 'Hoành độ 4 điểm.', '2,25 + 0,25 + 0,25 + 2,25.', `Sxx = ${f.sxx}.`, 'Là mẫu số của hệ số góc b.'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', 10, 'Quên trừ x̄ rồi cộng x²', 'Phải trừ x̄ = 2,5 trước khi bình phương!']] }),
          numQ('sxy', 'K', 'Tính Sxy = Σ(xᵢ − x̄)(yᵢ − ȳ).', f.sxy, 'pts', 'Nhân độ lệch từng cặp (xᵢ − x̄)(yᵢ − ȳ) rồi cộng lại.',
            [`x̄ = 2,5; ȳ = ${4 + k}.`, 'Cả 4 điểm.', '(−1,5)(−2) + (−0,5)(0) + 0,5(0) + 1,5(2).', `Sxy = ${f.sxy}.`, 'Tử số của hệ số góc b.'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', f.sxx, 'Trùng nhầm với Sxx', 'Đây là tổng tích chéo x và y quanh tâm.']] }),
          numQ('b', 'K', 'Hệ số góc OLS b = Sxy / Sxx bằng bao nhiêu?', f.b, 'l0', 'Chia Sxy cho Sxx.',
            [`Sxy = ${f.sxy}, Sxx = ${f.sxx}.`, 'Độ dốc đường thẳng.', 'b = Sxy / Sxx.', `${f.sxy}/${f.sxx} = ${num(f.b, 2)}.`, 'Mỗi khi x tăng 1, y tăng thêm ' + num(f.b, 2) + '.'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', f.sxx / f.sxy, 'Lộn ngược Sxx / Sxy', 'b luôn có tử số là biến thiên chéo Sxy và mẫu số là độ trải trục hoành Sxx: b = Sxy/Sxx!']] }),
          numQ('a', 'K', 'Hệ số chặn OLS a = ȳ − b·x̄ bằng bao nhiêu?', f.a, 'l0', 'Đường OLS luôn đi qua tâm (x̄, ȳ) nên a = ȳ − b·x̄.',
            [`ȳ = ${4 + k}, b = ${num(f.b, 2)}, x̄ = 2,5.`, 'Giao điểm trục tung.', `${4 + k} − ${num(f.b, 2)}×2,5 = ${num(f.a, 2)}.`, 'Đi qua đúng (2,5; ' + (4 + k) + ').', 'Chú ý dấu TRỪ trước b·x̄!', 'Cặp (a, b) đồng thời làm tổng bình phương phần dư nhỏ nhất.'],
            { tol: 1e-3, wrongs: [['wrong-intercept-sign', f.my + f.b * f.mx, 'Cộng ȳ + b·x̄ thay vì trừ', 'Từ ȳ = a + bx̄ suy ra a = ȳ − b·x̄!']] })
        ]
      };
    }
  },
  {
    id: '8.2-S1-b', level: 'S1', context: 'tính SSE so sánh đường thử qua (x̄, ȳ) với đường tối ưu OLS', structure: 'compare-trial-sse', skills: ['sum-e-not-unique', 'wrong-intercept-sign'],
    sample: { s: 1 },
    draw: drawFrom({ s: [0, 1] }),
    valid: () => true,
    build: ({ s }) => {
      const pts = [[1, 2 + s], [2, 4 + s], [3, 4 + s], [4, 6 + s]];
      const f = fitOf(pts);
      const trialB = 2; const trialA = f.my - trialB * f.mx; // cũng đi qua (xbar, ybar) nên sum(e) = 0!
      const trialSse = pts.reduce((acc, [x, y]) => acc + (y - trialA - trialB * x) ** 2, 0);
      return {
        prompt: `${DATA}Trên 4 điểm (1; ${2 + s}), (2; ${4 + s}), (3; ${4 + s}), (4; ${6 + s}), thử đường ŷ = ${trialA} + 2x (cũng đi qua tâm (2,5; ${4 + s}) nên tổng phần dư Σeᵢ = 0) và so với đường OLS (SSE = ${num(f.sse, 2)}).`,
        fig: P(pts, [[trialA, trialB, `Thử: ŷ = ${trialA} + 2x`], [f.a, f.b, `OLS: ŷ = ${f.a} + 1,2x`]], { x: 'x', y: 'y' }),
        steps: [
          numQ('sse', 'K', `Tính tổng bình phương phần dư SSE của đường thử ŷ = ${trialA} + 2x.`, trialSse, 'l0 q0', 'Tính từng eᵢ = yᵢ − ŷᵢ rồi bình phương cộng lại.',
            [`Tại x=1,2,3,4: ŷ = ${pts.map(([x]) => trialA + 2 * x).join(', ')}.`, 'Các ô vuông của đường thử.', 'SSE = Σ(yᵢ − ŷᵢ)².', `e = ${pts.map(([x, y]) => y - trialA - 2 * x).join(', ')} → Σe² = ${num(trialSse, 2)}.`, 'Tổng phần dư bằng 0 nhưng SSE rất lớn!'],
            { tol: 1e-3, wrongs: [['sum-e-not-unique', 0, 'Cộng phần dư chưa bình phương (Σeᵢ = 0)', 'Σeᵢ = 0 chỉ vì phần dư âm dương triệt tiêu; diện tích ô vuông SSE vẫn bằng ' + num(trialSse, 2) + ' > ' + num(f.sse, 2) + '!']] }),
          pickQ('whySq', 'C', 'Tại sao chọn đường OLS cực tiểu hóa Σeᵢ² mà không chọn bất kỳ đường nào có tổng Σeᵢ = 0?', [
            ['Vì mọi đường thẳng đi qua tâm (x̄, ȳ) đều cho Σeᵢ = 0 (vô số đường!), chỉ cực tiểu Σeᵢ² mới là đường duy nhất bám sát nhất', null, 'Chuẩn xác: triệt tiêu dấu bằng bình phương (hoặc |e|) mới đo được tổng sai lệch thực sự và cho nghiệm duy nhất trơn khi lấy đạo hàm!'],
            ['Vì đường OLS không bao giờ đi qua (x̄, ȳ)', 'wrong-intercept-sign', 'Đường OLS LUÔN đi qua (x̄, ȳ), nhưng nó chọn độ dốc b làm tổng diện tích ô vuông nhỏ nhất trong vô số đường qua (x̄, ȳ).'],
            ['Vì chỉ có đường OLS mới cho tổng eᵢ bằng 0', 'sum-e-not-unique', 'Hàng nghìn đường xoay quanh (x̄, ȳ) đều có Σeᵢ = 0!']
          ], 'l0 l1', 'Nhìn hai đường cùng giao nhau tại tâm (2,5; ' + (4 + s) + ').',
          ['Hai đường đều đi qua (x̄, ȳ) nên cả hai đều có Σeᵢ = 0.', 'Hai đường trên hình.', 'Nhưng tổng diện tích hình vuông SSE của OLS nhỏ hơn hẳn.', 'Lấy bình phương phạt nặng sai số lớn và khả vi dễ tìm cực trị.', 'Đặt hai đạo hàm riêng theo a và b bằng 0 ra đúng công thức b = Sxy/Sxx.', 'Kiểm lại Σeᵢ của đường thử.', 'Đừng nhầm điều kiện cần Σeᵢ = 0 thành tiêu chí tối ưu đủ.'])
        ]
      };
    }
  },
  {
    id: '8.2-S1-c', level: 'S1', context: 'bộ 3 điểm thẳng hàng hoàn hảo cho SSE = 0 và gradient (0, 0)', structure: 'perfect-line-zero-sse', skills: ['wrong-ols-slope', 'wrong-intercept-sign'],
    sample: { a: 1, b: 2 },
    draw: drawFrom({ a: [1, 2], b: [2, 3] }),
    valid: () => true,
    build: ({ a, b }) => {
      const pts = [[1, a + b], [2, a + 2 * b], [3, a + 3 * b]];
      const f = fitOf(pts);
      return {
        prompt: `${DATA}Ba điểm nằm thẳng hàng trên một đường: (1; ${pts[0][1]}), (2; ${pts[1][1]}), (3; ${pts[2][1]}). Tìm đường OLS và SSE cực tiểu.`,
        fig: P(pts, [[a, b, `ŷ = ${a} + ${b}x`]], { x: 'x', y: 'y' }),
        steps: [
          numQ('b', 'K', 'Hệ số góc tối ưu b = Sxy/Sxx bằng bao nhiêu?', b, 'l0', 'Sxx = 2; Sxy = ' + f.sxy + '.',
            [`x̄ = 2, ȳ = ${f.my}.`, 'Độ dốc đường thẳng.', 'b = Sxy / Sxx.', `b = ${b}.`, 'Không sai một ly nào qua 3 điểm.'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', f.sxx / f.sxy, 'Lấy ngược Sxx/Sxy', 'Luôn lấy Sxy/Sxx.']] }),
          numQ('sse', 'K', 'Với đường OLS tối ưu này, SSE bằng bao nhiêu?', 0, 'pts', 'Khoảng cách từ mỗi điểm tới đường đều bằng 0.',
            ['Mọi điểm nằm đúng trên đường.', 'Cả 3 điểm.', 'Mỗi eᵢ = 0 ⇒ SSE = 0.', 'Cả hai đạo hàm riêng ∂SSE/∂a = 0 và ∂SSE/∂b = 0.', 'Mô hình khớp hoàn hảo trên 3 điểm mẫu này (nhưng chưa nói trước trên dữ liệu mới).', 'Kiểm chứng SSE = 0 xác nhận ba điểm đồng tuyến tính tuyệt đối.'],
            { tol: 1e-4, wrongs: [['sum-e-not-unique', b, 'Điền hệ số góc', 'SSE là tổng bình phương phần dư; khi đường đi qua cả 3 điểm thì mọi eᵢ = 0 nên SSE = 0.']] })
        ]
      };
    }
  },
  {
    id: '8.2-S2-a', level: 'S2', context: 'bài 3 điểm x không đổi (x₁=x₂=x₃=2) suy biến Sxx = 0', structure: 'constant-x-sxx-zero', skills: ['sxx-zero-degenerate', 'wrong-ols-slope'],
    sample: { xConst: 2 },
    draw: drawFrom({ xConst: [2, 3] }),
    valid: () => true,
    build: ({ xConst }) => ({
      prompt: `${DATA}Quan sát 3 điểm cùng có một hoành độ: (${xConst}; 1), (${xConst}; 4), (${xConst}; 7). Tính Sxx và kiểm tra khả năng xác định đường OLS ŷ = a + bx.`,
      fig: P([[xConst, 1], [xConst, 4], [xConst, 7]], [], { x: `x = ${xConst} (đứng dọc)`, y: 'y' }),
      steps: [
        numQ('sxx', 'K', `Tính Sxx = Σ(xᵢ − x̄)² cho 3 điểm trên.`, 0, 'pts', 'Mọi x đều bằng nhau nên xᵢ − x̄ = 0.',
          [`x̄ = ${xConst}.`, 'Cột điểm thẳng đứng.', '0² + 0² + 0² = 0.', 'Mẫu số công thức b = Sxy/Sxx bị bằng 0!', 'Dẫn tới bước kết luận suy biến.'],
          { tol: 1e-4, wrongs: [['sxx-zero-degenerate', 3 * xConst * xConst, 'Tính Σx² mà quên trừ x̄', 'Độ trải Sxx đo biến thiên QUANH trung bình x̄: khi mọi x giống hệt nhau thì Sxx = 0.']] }),
        pickQ('deg', 'C', 'Khi Sxx = 0 như vậy, hệ số góc b và hệ số chặn a của đường OLS ŷ = a + bx xử lý ra sao?', [
          ['Không xác định (suy biến): mọi x đứng thẳng cùng vị trí không chứa thông tin nào về độ dốc của y theo x', null, 'Đúng: phép chia cho Sxx = 0 vô nghĩa; cần biến x có biến thiên Sxx > 0 mới khớp được hồi quy!'],
          ['Cho b = 0 để tiện tính a = ȳ', 'sxx-zero-degenerate', '0/0 không bằng 0! Mọi đường đi qua (' + xConst + '; 4) bất kỳ độ dốc b nào đều cho cùng hệt SSE!'],
          ['Lấy b = ∞ làm kết quả OLS hợp lệ', 'wrong-ols-slope', 'Một đường thẳng đứng không phải hàm dự báo ŷ(x).']
        ], 'pts', 'Nhìn 3 điểm xếp dọc trên cùng x = ' + xConst + '.',
        ['Mọi x bằng đúng ' + xConst + '.', 'Cụm điểm đứng dọc.', 'SSE không phụ thuộc b vì x − x̄ = 0.', 'Nếu mọi người thử nghiệm cùng uống đúng 1 liều thuốc (x không đổi), bạn không thể biết tăng liều có làm thay đổi kết quả không.', 'Phải thiết kế x trải rộng (Sxx lớn)!', 'Kiểm điều kiện Sxx > 0.', 'Trước khi chạy công thức OLS, luôn bảo đảm Sxx > 0.'])
      ]
    })
  },
  {
    id: '8.2-S2-b', level: 'S2', context: 'tính nhanh OLS từ bảng tóm tắt (x̄, ȳ, Sxx, Sxy) của bộ dữ liệu lớn hơn', structure: 'summary-stats-to-ols', skills: ['wrong-ols-slope', 'wrong-intercept-sign'],
    sample: { mx: 10, my: 25, sxx: 50, slopeX10: 15 },
    draw: drawFrom({ mx: [10, 20], my: [25, 40], sxx: [50, 100], slopeX10: [15, 20] }),
    valid: ({ mx, my, sxx, slopeX10 }) => {
      const b = (slopeX10 ?? 15) / 10; const sxy = b * sxx; const a = my - b * mx;
      return apart([b, sxx / sxy, a, my + b * mx], 0.3);
    },
    build: ({ mx, my, sxx, slopeX10 = 15 }) => {
      const b = slopeX10 / 10; const sxy = b * sxx; const a = my - b * mx;
      return {
        prompt: `${DATA}Từ 20 điểm quan sát tóm tắt được: x̄ = ${mx}, ȳ = ${my}, Sxx = ${sxx}, Sxy = ${sxy}. Hãy khôi phục hệ số góc b và hệ số chặn a của đường OLS.`,
        fig: T(['Đại lượng', 'Giá trị'], [['x̄', String(mx)], ['ȳ', String(my)], ['Sxx', String(sxx)], ['Sxy', String(sxy)], ['b = Sxy/Sxx', `=${num(b, 2)}`], ['a = ȳ − b·x̄', `=${num(a, 2)}`]]),
        steps: [
          numQ('b', 'K', 'Hệ số góc OLS b bằng bao nhiêu?', b, 'r4', 'b = Sxy / Sxx.',
            [`Sxy = ${sxy}, Sxx = ${sxx}.`, 'Hàng b.', `${sxy}/${sxx} = ${num(b, 2)}.`, 'Thay ngay vào tìm a.', 'Không lấy Sxx/Sxy!'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', sxx / sxy, 'Lấy ngược Sxx/Sxy', 'Luôn lấy biến thiên đồng thời Sxy chia Sxx.']] }),
          numQ('a', 'K', 'Hệ số chặn OLS a = ȳ − b·x̄ bằng bao nhiêu?', a, 'r5', 'Nhớ lấy ȳ TRỪ đi b·x̄.',
            [`ȳ = ${my}, b = ${num(b, 2)}, x̄ = ${mx}.`, 'Hàng a.', `${my} − ${num(b, 2)}×${mx} = ${num(a, 2)}.`, 'Bảo đảm đường đi qua (x̄, ȳ).', 'Cẩn thận dấu âm dương khi trừ!', 'Từ thống kê tóm tắt đủ suy ra đường OLS duy nhất khi Sxx > 0.'],
            { tol: 1e-3, wrongs: [['wrong-intercept-sign', my + b * mx, 'Cộng ȳ + b·x̄', 'Phương trình ȳ = a + bx̄ nên a = ȳ − b·x̄.'], ['wrong-intercept-sign', my - b, 'Quên nhân x̄ với b', 'Phải nhân b với x̄ = ' + mx + ' trước khi trừ từ ȳ.']] })
        ]
      };
    }
  },
  {
    id: '8.2-S2-c', level: 'S2', context: 'chuyển từ điểm đầu vào thành đường OLS và dự đoán tiếp', structure: 'three-points-to-predict', skills: ['wrong-ols-slope', 'wrong-intercept-sign'],
    sample: { shift: 0 },
    draw: drawFrom({ shift: [0, 1, 2] }),
    valid: () => true,
    build: ({ shift }) => {
      const pts = [[1, 2 + shift], [2, 3 + shift], [3, 7 + shift]];
      const f = fitOf(pts);
      const y4 = f.a + f.b * 4;
      return {
        prompt: `${DATA}Cho 3 điểm (1; ${2 + shift}), (2; ${3 + shift}), (3; ${7 + shift}) với x̄ = 2, Sxx = 2. Tìm đường OLS rồi tính giá trị khớp tại x = 4.`,
        fig: P(pts, [[f.a, f.b, `ŷ = ${num(f.a, 2)} + ${num(f.b, 2)}x`]], { x: 'x', y: 'y' }),
        steps: [
          numQ('b', 'K', 'Hệ số góc OLS b = Sxy / Sxx bằng bao nhiêu?', f.b, 'l0', 'Tính ȳ rồi tính Sxy với x̄ = 2, Sxx = 2.',
            [`ȳ = ${num(f.my, 2)}, Sxy = ${f.sxy}, Sxx = 2.`, 'Đường OLS.', 'b = Sxy / Sxx.', `b = ${f.sxy}/2 = ${num(f.b, 2)}.`, 'Mỗi đơn vị x tăng kéo ŷ lên 2,5.'],
            { tol: 1e-3, wrongs: [['wrong-ols-slope', f.sxx / f.sxy, 'Lấy ngược Sxx/Sxy', 'b = Sxy / Sxx.']] }),
          numQ('a', 'K', 'Hệ số chặn a = ȳ − b·x̄ bằng bao nhiêu?', f.a, 'l0', 'ȳ − b·2.',
            [`ȳ = ${num(f.my, 2)}, b = ${num(f.b, 2)}, x̄ = 2.`, 'Giao trục tung.', 'a = ȳ − b·x̄.', `${num(f.my, 2)} − ${num(f.b, 2)}×2 = ${num(f.a, 2)}.`, 'Dùng ngay để dự đoán ŷ(4).'],
            { tol: 1e-3, wrongs: [['wrong-intercept-sign', f.my + f.b * f.mx, 'Cộng ȳ + bx̄', 'a = ȳ − b·x̄.']] }),
          numQ('y4', 'K', 'Giá trị đường OLS tại x = 4 là bao nhiêu (lưu ý x = 4 ở ngay ngoài biên)?', y4, 'l0', 'a + b·4.',
            [`x = 4.`, 'Tại x = 4.', 'ŷ(4) = a + b·4.', `${num(f.a, 2)} + ${num(f.b, 2)}×4 = ${num(y4, 2)}.`, 'Nằm ngoài [1; 3] nên mang tính minh họa ngoại suy gần.', 'Cẩn thận cỡ mẫu rất nhỏ n = 3 trên đường OLS này!'],
            { tol: 1e-3, wrongs: [['wrong-intercept-sign', f.a + f.b * 3, 'Tính tại x = 3', 'Thay x = 4.']] })
        ]
      };
    }
  },
  {
    id: '8.2-S3-a', level: 'S3', context: 'chuyển giao khớp chi phí theo số lượng sản phẩm từ 4 lô sản xuất', structure: 'cost-ols-four-lots', skills: ['wrong-ols-slope', 'wrong-intercept-sign'], transfer: true,
    sample: { fixed: 10, unit: 3 },
    draw: drawFrom({ fixed: [10, 12], unit: [3, 4] }),
    valid: () => true,
    build: ({ fixed, unit }) => {
      const pts = [[1, fixed + unit - 1], [2, fixed + 2 * unit + 1], [3, fixed + 3 * unit - 1], [4, fixed + 4 * unit + 1]];
      const f = fitOf(pts);
      return {
        prompt: `${DATA}Ghi 4 lô sản xuất (x: nghìn sản phẩm, y: triệu đồng): (1; ${pts[0][1]}), (2; ${pts[1][1]}), (3; ${pts[2][1]}), (4; ${pts[3][1]}). Tính chi phí biên (hệ số góc b) và chi phí cố định (hệ số chặn a).`,
        fig: T(['Thông số OLS', 'Giá trị'], [['x̄', '2,5'], ['ȳ', num(f.my, 2)], ['Sxx', '5'], ['Sxy', num(f.sxy, 2)], ['b (triệu/nghìn sp)', `=${num(f.b, 2)}`], ['a (triệu đồng)', `=${num(f.a, 2)}`]]),
        steps: [
          numQ('b', 'K', 'Hệ số góc OLS b = Sxy/Sxx (chi phí tăng thêm mỗi nghìn sản phẩm) là bao nhiêu?', f.b, 'r4', 'Sxy / Sxx.',
            [`Sxy = ${f.sxy}, Sxx = 5.`, 'Hàng b.', `${f.sxy}/5 = ${num(f.b, 2)}.`, 'Độ dốc trung bình theo đường OLS.', 'Dùng tìm chi phí cố định biểu kiến a.'],
            { tol: 1e-2, wrongs: [['wrong-ols-slope', 5 / f.sxy, 'Lấy ngược Sxx/Sxy', 'Luôn lấy Sxy chia Sxx.']] }),
          numQ('a', 'K', 'Hệ số chặn a = ȳ − b·x̄ (phần cố định tại x = 0 của đường khớp) là bao nhiêu?', f.a, 'r5', 'a = ȳ − b·x̄.',
            [`${num(f.my, 2)} − ${num(f.b, 2)}×2,5.`, 'Hàng a.', 'a = ȳ − b·x̄.', `${num(f.a, 2)}.`, 'Lưu ý x = 0 nằm ngoài miền lô [1; 4] nên không nên tin máy móc như chi phí mở cửa tuyệt đối.', 'Diễn giải tham số a luôn cần gắn với miền x quan sát được.'],
            { tol: 1e-2, wrongs: [['wrong-intercept-sign', f.my + f.b * 2.5, 'Cộng ȳ + b·x̄', 'a = ȳ − b·x̄.']] })
        ]
      };
    }
  },
  {
    id: '8.2-S3-b', level: 'S3', context: 'chuyển giao giải thích gradient SSE bằng 0 tại điểm tối ưu của bộ huấn luyện', structure: 'gradient-zero-ols', skills: ['sum-e-not-unique', 'sxx-zero-degenerate'], transfer: true,
    sample: { g0: 0, sseOpt: 0.8 },
    draw: drawFrom({ sseOpt: [0.8, 1.2] }),
    valid: () => true,
    build: ({ sseOpt }) => ({
      prompt: `${DATA}Khi tối ưu hàm mất mát MSE/SSE cho hồi quy tuyến tính đơn ŷ = a + bx trên 4 điểm, thuật toán hạ gradient dừng ở nơi SSE = ${num(sseOpt, 1)} và ∂SSE/∂a = 0, ∂SSE/∂b = 0.`,
      fig: F([['Mục tiêu tối ưu', `Cực tiểu hóa SSE = Σ(yᵢ − a − bxᵢ)²`], ['Tại nghiệm OLS', `∂SSE/∂a = 0 và ∂SSE/∂b = 0 · SSE_min = ${num(sseOpt, 1)}`]]),
      steps: [
        numQ('zero', 'K', 'Tại nghiệm OLS, tổng phần dư có dấu Σeᵢ = −(∂SSE/∂a)/2 bằng bao nhiêu?', 0, '1', 'Khi ∂SSE/∂a = 0 thì Σeᵢ bắt buộc bằng 0.',
          ['Đạo hàm riêng theo a = −2 Σ(yᵢ − a − bxᵢ) = 0.', 'Ô hai.', '⇒ Σeᵢ = 0.', '0.', 'Tức đường OLS tự động đi qua trọng tâm (x̄, ȳ)!'],
          { tol: 1e-6, wrongs: [['sum-e-not-unique', sseOpt, 'Nhầm Σeᵢ với SSE_min', 'SSE_min là tổng BÌNH PHƯƠNG phần dư; tổng phần dư có dấu Σeᵢ tại nghiệm OLS luôn bằng 0!']] }),
        pickQ('whyTwo', 'C', 'Một kỹ sư nói: "Ta thấy Σeᵢ = 0 tức ∂SSE/∂a = 0 rồi thì chắc chắn đường đó là tối ưu!" Sai ở đâu?', [
          ['Cần CẢ HAI điều kiện ∂SSE/∂a = 0 (đi qua (x̄, ȳ)) VÀ ∂SSE/∂b = 0 (chốt độ dốc duy nhất khi Sxx > 0)', null, 'Tuyệt vời: liên kết trực tiếp giải tích hai ẩn với đường qua tâm quay quanh (x̄, ȳ)!'],
          ['Vì tổng eᵢ tại tối ưu phải dương chứ không bằng 0', 'sum-e-not-unique', 'Tổng eᵢ tại tối ưu đúng là bằng 0, nhưng điều kiện đó chưa đủ để khóa độ dốc b!'],
          ['Vì nếu x không đổi (Sxx = 0) thì công thức vẫn ra đúng 1 nghiệm', 'sxx-zero-degenerate', 'Khi Sxx = 0, ∂SSE/∂b cũng mất nghiệm duy nhất vì Sxx = 0!']
        ], '0 1', 'Nhớ hệ phương trình chuẩn (normal equations) có mấy ẩn và mấy phương trình.',
        ['Có hai tham số a và b.', 'Cả hai ô.', 'Mỗi đường qua (x̄, ȳ) thỏa phương trình 1 (∂a = 0), còn độ dốc b được khóa bởi phương trình 2 (∂b = 0).', 'Cần thêm Sxx > 0 để hệ có nghiệm duy nhất.', 'Gradient descent trong ML thực chất cũng chạy về đúng điểm giao của hai đạo hàm bằng 0 này.', 'Kiểm lại hai ẩn (a, b).', 'Kết nối giải tích hai đạo hàm riêng giúp hiểu thấu đáo vì sao công thức OLS sinh ra b = Sxy/Sxx.'])
      ]
    })
  },
  {
    id: '8.2-S3-c', level: 'S3', context: 'chuyển giao biến đầu vào cố định 1 mức khi thử nghiệm thuốc → Sxx = 0', structure: 'fixed-dose-sxx-zero', skills: ['sxx-zero-degenerate', 'wrong-ols-slope'], transfer: true,
    sample: { dose: 50 },
    draw: drawFrom({ dose: [50, 100] }),
    valid: () => true,
    build: ({ dose }) => ({
      prompt: `${DATA}Thử nghiệm đo hiệu quả thuốc y trên 5 bệnh nhân nhưng cả 5 người đều được cho ĐÚNG CÙNG MỘT LIỀU x = ${dose} mg.`,
      fig: F([['Liều x', `Cả 5 người đều ${dose} mg ⇒ x̄ = ${dose}`], ['Độ trải Sxx', '=0']]),
      steps: [
        numQ('sxx', 'K', 'Giá trị Sxx = Σ(xᵢ − x̄)² của thử nghiệm này bằng bao nhiêu?', 0, '1', 'Mọi xᵢ = ' + dose + ' = x̄.',
          [`xᵢ − x̄ = 0 với cả 5 người.`, 'Ô hai.', 'Sxx = Σ(xᵢ − x̄)².', '0.', 'Mất hoàn toàn độ trải trên trục hoành.'],
          { tol: 1e-6, wrongs: [['sxx-zero-degenerate', 5 * dose, 'Lấy tổng x', 'Sxx đo chênh lệch quanh x̄.']] }),
        pickQ('design', 'T', 'Để hồi quy ước lượng được độ dốc tác dụng theo liều lượng, thiết kế cần sửa gì?', [
          ['Cho các nhóm nhận các mức liều x khác nhau đủ trải rộng để Sxx > 0', null, 'Đúng: cả Sxx lớn làm SE(b) = s/√Sxx nhỏ nữa!'],
          ['Tính b = Syy/Sxy thay thế để tránh chia 0', 'wrong-ols-slope', 'Không đổi công thức ngược chiều x/y thành độ dốc theo liều!'],
          ['Đặt liều giống nhau nhưng tăng lên 500 người thì b tự xác định', 'sxx-zero-degenerate', '500 người cùng 1 liều x = ' + dose + ' thì Sxx vẫn bằng đúng 0!']
        ], '0 1', 'Nghĩ tới cách tạo biến thiên có kiểm soát trên x.',
        ['Một giá trị x duy nhất không vạch nổi độ dốc.', 'Cả hai ô.', 'Cần ít nhất hai mức x (tốt hơn là trải đều vài mức).', 'x trải càng rộng (trong miền an toàn) thì b càng chính xác.', 'Đây là lý do thiết kế thí nghiệm và hồi quy gắn bó chặt.', 'Kiểm điều kiện Sxx > 0.', 'Không biến thiên ở đầu vào x ⇒ bất khả định độ dốc đầu ra y theo x.'])
      ]
    })
  },
  {
    id: '8.2-F-a', level: 'F', context: 'nền tảng công thức b = Sxy / Sxx', structure: 'foundation-b-ratio', skills: ['wrong-ols-slope', 'unsure'],
    sample: { sxx: 10, multX10: 25 },
    draw: drawFrom({ sxx: [10, 20], multX10: [15, 25] }),
    valid: ({ sxx, multX10 = 25 }) => apart([multX10 / 10, sxx / ((multX10 / 10) * sxx)], 0.2),
    build: ({ sxx, multX10 = 25 }) => {
      const b = multX10 / 10; const sxy = b * sxx;
      return {
        prompt: `${DATA}Biết Sxx = ${sxx} và Sxy = ${sxy}. Tính hệ số góc OLS b = Sxy / Sxx.`,
        fig: F([['Sxx', String(sxx)], ['Sxy', String(sxy)], ['b = Sxy/Sxx', `=${num(b, 2)}`]]),
        steps: [numQ('b', 'K', 'Hệ số góc b bằng bao nhiêu?', b, '2', 'Lấy Sxy chia Sxx.', [`${sxy}/${sxx}.`, 'Ô ba.', `${num(b, 2)}.`, 'Kiểm dấu khớp chiều tăng giảm.', 'Không lấy Sxx/Sxy.', 'Độ dốc b đo mức thay đổi trung bình của y khi x tăng 1 đơn vị.'], { tol: 1e-3, wrongs: [['wrong-ols-slope', sxx / sxy, 'Lấy ngược Sxx/Sxy', 'b = Sxy / Sxx.']] })]
      };
    }
  },
  {
    id: '8.2-F-b', level: 'F', context: 'nền tảng tìm hệ số chặn a = ȳ − b·x̄', structure: 'foundation-intercept-a', skills: ['wrong-intercept-sign', 'unsure'],
    sample: { mx: 4, my: 14, b: 2 },
    draw: drawFrom({ mx: [4, 5], my: [14, 20], b: [2, 3] }),
    valid: ({ mx, my, b }) => apart([my - b * mx, my + b * mx], 1),
    build: ({ mx, my, b }) => {
      const a = my - b * mx;
      return {
        prompt: `${DATA}Đường OLS có hệ số góc b = ${b} và phải đi qua trọng tâm (x̄ = ${mx}; ȳ = ${my}). Tính hệ số chặn a.`,
        fig: F([['x̄, ȳ', `(${mx}; ${my})`], ['b', String(b)], ['a = ȳ − b·x̄', `=${a}`]]),
        steps: [numQ('a', 'K', 'Hệ số chặn a bằng bao nhiêu?', a, '2', 'a = ȳ − b·x̄.', [`${my} − ${b}×${mx}.`, 'Ô ba.', `${a}.`, 'Để tại x = x̄ cho ŷ = ȳ.', 'Nhớ dấu trừ!', 'Hệ số chặn khóa vị trí đường đi đúng qua trọng tâm mẫu.'], { wrongs: [['wrong-intercept-sign', my + b * mx, 'Cộng thay vì trừ', 'a = ȳ − b·x̄.']] })]
      };
    }
  },
  {
    id: '8.2-F-c', level: 'F', context: 'nền tảng tính SSE = Σeᵢ² từ danh sách phần dư', structure: 'foundation-sum-sq-e', skills: ['sum-e-not-unique', 'unsure'],
    sample: { e2: 2 },
    draw: drawFrom({ e2: [2, 3] }),
    valid: () => true,
    build: ({ e2 }) => {
      const e1 = -(e2 / 2); const e3 = -(e2 / 2); const sse = e1 * e1 + e2 * e2 + e3 * e3;
      return {
        prompt: `${DATA}Ba phần dư của một đường thử là ${num(e1, 1)}; ${num(e2, 1)}; ${num(e3, 1)} (tổng Σeᵢ = 0). Tính SSE = Σeᵢ².`,
        fig: F([['Các phần dư eᵢ', `${num(e1, 1)}; ${num(e2, 1)}; ${num(e3, 1)}`], ['SSE = Σeᵢ²', `=${num(sse, 2)}`]]),
        steps: [numQ('sse', 'K', 'Tổng bình phương phần dư SSE bằng bao nhiêu?', sse, '1', 'Bình phương từng eᵢ rồi cộng lại.', [`(${num(e1, 1)})² + (${num(e2, 1)})² + (${num(e3, 1)})².`, 'Ô hai.', `${num(sse, 2)}.`, 'Dù Σeᵢ = 0, SSE vẫn dương rõ rệt!', 'Không triệt tiêu dấu sau bình phương.', 'Cực tiểu hóa SSE tạo ra đường hồi quy OLS duy nhất.'], { tol: 1e-3, wrongs: [['sum-e-not-unique', 0, 'Cộng thẳng Σeᵢ = 0', 'SSE phải BÌNH PHƯƠNG mỗi phần dư trước khi cộng!']] })]
      };
    }
  }
];

export default templates;

export const contrasts = {
  'sum-e-not-unique': {
    title: 'Σeᵢ = 0 (vô số đường) vs Cực tiểu hóa SSE = Σeᵢ² (duy nhất)', cases: [
      { name: 'Mọi đường qua (x̄, ȳ)', fig: F([['Đều cho tổng phần dư Σeᵢ = 0', 'Nhưng đường dốc sai có SSE rất lớn!']]), hl: '0', text: 'Âm dương tự triệt tiêu không đo được độ bám.' },
      { name: 'Nghiệm OLS duy nhất', fig: F([['∂SSE/∂a = 0 VÀ ∂SSE/∂b = 0', 'Tổng diện tích ô vuông SSE nhỏ nhất']]), hl: '0', text: 'Cần cả hai phương trình chuẩn.' }],
    ask: 'Đường thử có chỉ làm Σeᵢ = 0 mà bỏ qua tổng bình phương SSE không?'
  },
  'wrong-ols-slope': {
    title: 'Hệ số góc b = Sxy / Sxx (không lộn sang Sxx/Sxy)', cases: [
      { name: 'Đúng: b = Sxy / Sxx', fig: F([['Tử là biến thiên chéo (x−x̄)(y−ȳ)', 'Mẫu là độ trải hoành độ Σ(x−x̄)²']]), hl: '0', text: 'Đơn vị là (đơn vị y)/(đơn vị x).' },
      { name: 'Sai: Sxx / Sxy', fig: F([['Ngược đơn vị (x)/(y)', 'Đường dốc lệch hẳn đám điểm']]), hl: '0', text: 'Luôn chia Sxy cho Sxx.' }],
    ask: 'Bạn có chia biến thiên chéo Sxy cho độ trải Sxx của biến giải thích x không?'
  },
  'wrong-intercept-sign': {
    title: 'Hệ số chặn a = ȳ − b·x̄ (đi qua trọng tâm x̄, ȳ)', cases: [
      { name: 'Đúng: a = ȳ − b·x̄', fig: F([['Tại x = x̄', 'ŷ = (ȳ − b·x̄) + b·x̄ = ȳ']]), hl: '0', text: 'Đường thẳng luôn đi qua (x̄, ȳ).' },
      { name: 'Sai: ȳ + b·x̄', fig: F([['Tại x = x̄ bị lệch 2b·x̄', 'Không còn là nghiệm OLS!']]), hl: '0', text: 'Nhớ dấu TRỪ trong a = ȳ − b·x̄.' }],
    ask: 'Thay x = x̄ vào phương trình của bạn có trả về đúng ȳ không?'
  },
  'sxx-zero-degenerate': {
    title: 'Sxx > 0 (duy nhất) vs Sxx = 0 (x đứng thẳng, vô định)', cases: [
      { name: 'x trải rộng (Sxx > 0)', fig: F([['b = Sxy/Sxx xác định duy nhất', 'x càng rộng, đường càng vững']]), hl: '0', text: 'Cho phép suy luận độ dốc.' },
      { name: 'Mọi x bằng nhau (Sxx = 0)', fig: F([['Mọi đường qua (x̄, ȳ) cùng SSE', 'Không chia cho 0 → báo không xác định']]), hl: '0', text: 'Cần thiết kế ít nhất 2 mức x khác nhau.' }],
    ask: 'Giá trị x trong bộ số liệu có thực sự biến thiên (Sxx > 0) không?'
  }
};
contrasts.default = contrasts['sum-e-not-unique'];
