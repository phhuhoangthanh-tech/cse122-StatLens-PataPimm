/** Bài 3.3 · Biến đổi tuyến tính Y = aX + b và tổng X + Y. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'linear-var-scale': { dim: 'K', label: 'Nhân phương sai với a thay vì a²' },
  'shift-adds-var': { dim: 'C', label: 'Cộng thêm hằng số b vào phương sai hoặc độ lệch chuẩn' },
  'cov-ignored': { dim: 'C', label: 'Cộng thẳng Var(X) + Var(Y) mà quên số hạng 2·Cov(X, Y)' },
  'sign-on-sd': { dim: 'K', label: 'Để độ lệch chuẩn mang dấu âm khi a < 0' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '3.3-S1-a', level: 'S1', context: 'đổi đơn vị hóa đơn và cộng phí cố định', structure: 'linear-ax-plus-b', skills: ['linear-var-scale', 'shift-adds-var', 'sign-on-sd'],
    sample: { a: 2, b: 30, mu: 50, varx: 9 },
    draw: drawFrom({ a: [2, 3, 4, 5], b: [20, 30, 50], mu: [40, 50, 60], varx: [4, 9, 16] }),
    valid: ({ a, b, varx }) => apart([a * a * varx, a * varx, a * a * varx + b, a * a * varx + b * b], 2),
    build: ({ a, b, mu, varx }) => {
      const ey = a * mu + b; const vy = a * a * varx; const sdy = Math.sqrt(vy);
      return {
        prompt: `${DATA}Số giờ dùng X có E(X) = ${mu}, Var(X) = ${varx}. Chi phí Y = ${a}X + ${b} (nghìn đồng).`,
        fig: F([['E(X), Var(X)', `${mu}; ${varx}`], ['Công thức', `Y = ${a}X + ${b}`], ['E(Y) = aE(X) + b', `=${ey}`], ['Var(Y) = a²Var(X)', `=${vy}`]]),
        steps: [
          numQ('ey', 'K', 'Kỳ vọng E(Y) bằng bao nhiêu?', ey, '0 2', 'Kỳ vọng giữ nguyên cả nhân a và cộng b.',
            [`E(X) = ${mu}, a = ${a}, b = ${b}.`, 'Ô E(Y).', 'E(aX + b) = aE(X) + b.', `${a}×${mu} + ${b} = ${ey}`, 'Đơn vị nghìn đồng.'],
            { wrongs: [['shift-adds-var', a * mu, 'Quên cộng b vào kỳ vọng', 'Cộng hằng số b dịch trung bình lên đúng b đơn vị.']] }),
          numQ('vy', 'K', 'Phương sai Var(Y) bằng bao nhiêu?', vy, '1 3', 'Nhân với a² và bỏ hằng số b.',
            [`Var(X) = ${varx}, a = ${a}, b = ${b}.`, 'Ô Var(Y).', 'Var(aX + b) = a²·Var(X).', `${a}² × ${varx} = ${vy}`, `Phí cố định ${b} không làm tăng độ biến động.`],
            { wrongs: [['linear-var-scale', a * varx, `Nhân với ${a} thay vì ${a}²`, 'Phương sai mang bình phương đơn vị nên nhân a².'], ['shift-adds-var', vy + b, `Cộng thêm ${b}`, 'Cộng hằng số chỉ tịnh tiến, không đổi độ rộng.'], ['shift-adds-var', vy + b * b, `Cộng thêm ${b}²`, 'Hằng số có phương sai bằng 0.']] }),
          numQ('sdy', 'K', 'Độ lệch chuẩn SD(Y) bằng bao nhiêu?', sdy, '3', 'Lấy |a|·SD(X) = √Var(Y).',
            [`Var(Y) = ${vy}.`, 'Ô cuối.', 'SD(aX + b) = |a|·SD(X).', `√${vy} = ${sdy}`, 'Nhân theo |a|, không cộng b.', 'Đổi đơn vị nhân a làm SD nhân |a| và Var nhân a², còn phí cố định b không đổi độ phân tán.'],
            { wrongs: [['linear-var-scale', vy, 'Giữ nguyên Var(Y)', 'Cần lấy căn bậc hai.'], ['shift-adds-var', sdy + b, 'Cộng thêm b vào SD', 'Hằng số b không làm đổi SD.']] })
        ]
      };
    }
  },
  {
    id: '3.3-S1-b', level: 'S1', context: 'cộng thưởng đồng loạt cho cả phòng', structure: 'pure-shift', skills: ['shift-adds-var', 'linear-var-scale', 'sign-on-sd'],
    sample: { mu: 12, sd: 3, b: 5 },
    draw: drawFrom({ mu: [10, 12, 15, 20], sd: [2, 3, 4], b: [3, 5, 8] }),
    valid: ({ sd, b }) => apart([sd * sd, sd * sd + b, sd * sd + b * b, sd + b], 0.5),
    build: ({ mu, sd, b }) => ({
      prompt: `${DATA}Thu nhập X có E(X) = ${mu} triệu, SD(X) = ${sd} triệu. Công ty cộng đồng loạt ${b} triệu cho mọi người: Y = X + ${b}.`,
      fig: T(['Đại lượng', 'Trước (X)', 'Sau (X + b)'], [['Trung bình', mu, `=${mu + b}`], ['Phương sai', `=${sd * sd}`, `=${sd * sd}`], ['Độ lệch chuẩn', sd, `=${sd}`]]),
      steps: [
        numQ('ey', 'K', 'Trung bình mới E(Y) là bao nhiêu triệu?', mu + b, 'r0', 'Mọi điểm đều dịch sang phải b đơn vị.',
          [`E(X) = ${mu}, cộng ${b}.`, 'Hàng Trung bình.', 'E(X + b) = E(X) + b.', `${mu} + ${b} = ${mu + b}`, 'Tăng đúng b.'],
          { unit: 'triệu', wrongs: [['shift-adds-var', mu, 'Giữ nguyên trung bình', 'Mọi người đều tăng thêm b nên trung bình cũng tăng b.']] }),
        numQ('vy', 'K', 'Phương sai mới Var(Y) là bao nhiêu (triệu²)?', sd * sd, 'r1', 'Khoảng cách giữa các người có đổi không?',
          [`Var(X) = ${sd}² = ${sd * sd}.`, 'Hàng Phương sai.', 'Var(X + b) = Var(X).', `Giữ nguyên ${sd * sd}`, 'Dịch cả phân phối không làm nó rộng thêm.', 'Tịnh tiến mọi quan sát thêm một hằng số không bao giờ làm thay đổi phương sai.'],
          { unit: 'triệu²', wrongs: [['shift-adds-var', sd * sd + b, 'Cộng thêm b', 'Hằng số không tạo biến động.'], ['shift-adds-var', sd * sd + b * b, 'Cộng thêm b²', 'Var(b) = 0.'], ['linear-var-scale', sd, 'Trả lời SD thay vì Var', 'Var(X) = SD(X)².']] })
      ]
    })
  },
  {
    id: '3.3-S1-c', level: 'S1', context: 'đổi nhiệt độ và đảo dấu chi phí', structure: 'negative-scale', skills: ['sign-on-sd', 'linear-var-scale', 'shift-adds-var'],
    sample: { a: -3, b: 100, mu: 20, sd: 4 },
    draw: drawFrom({ a: [-2, -3, -4], b: [80, 100, 120], mu: [15, 20, 25], sd: [3, 4, 5] }),
    valid: ({ a, sd }) => apart([a * a * sd * sd, -a * sd, a * sd, a * sd * sd], 1),
    build: ({ a, b, mu, sd }) => {
      const k = Math.abs(a); const ey = a * mu + b; const vy = k * k * sd * sd; const sdy = k * sd;
      return {
        prompt: `${DATA}Biến X có E(X) = ${mu}, SD(X) = ${sd}. Xét Y = ${a}X + ${b}.`,
        fig: F([['a, b', `${a}; ${b}`], ['E(Y)', `=${ey}`], ['Var(Y) = a²Var(X)', `=${vy}`], ['SD(Y) = |a|·SD(X)', `=${sdy}`]]),
        steps: [
          numQ('vy', 'K', 'Phương sai Var(Y) bằng bao nhiêu?', vy, '0 2', 'Bình phương số âm cho số dương: a² > 0.',
            [`a = ${a}, Var(X) = ${sd * sd}.`, 'Ô Var(Y).', 'Var(aX + b) = a²·Var(X).', `(${a})² × ${sd * sd} = ${vy}`, 'Luôn dương.'],
            { wrongs: [['sign-on-sd', -vy, 'Giữ dấu trừ trước phương sai', 'Phương sai không bao giờ âm.'], ['linear-var-scale', k * sd * sd, 'Nhân với |a| thay vì a²', 'Phải nhân a².']] }),
          numQ('sdy', 'K', 'Độ lệch chuẩn SD(Y) bằng bao nhiêu?', sdy, '2 3', 'Dùng trị tuyệt đối |a|.',
            [`|a| = ${k}, SD(X) = ${sd}.`, 'Ô cuối.', 'SD(aX + b) = |a|·SD(X).', `${k} × ${sd} = ${sdy}`, 'Độ lệch chuẩn luôn không âm.', 'Phép phản xạ âm chỉ đảo chiều dữ liệu chứ không tạo ra độ lệch chuẩn âm.'],
            { wrongs: [['sign-on-sd', a * sd, 'Nhân thẳng a < 0 ra số âm', 'Độ lệch chuẩn không thể âm; phải dùng |a|.'], ['shift-adds-var', sdy + b, 'Cộng thêm b', 'Hằng số b không đổi SD.']] })
        ]
      };
    }
  },
  {
    id: '3.3-S2-a', level: 'S2', context: 'tổng hai tài sản có hiệp phương sai dương', structure: 'sum-positive-cov', skills: ['cov-ignored', 'linear-var-scale', 'shift-adds-var'],
    sample: { vx: 16, vy: 9, cov: 6 },
    draw: drawFrom({ vx: [9, 16, 25], vy: [4, 9, 16], cov: [3, 4, 6, 8] }),
    valid: ({ vx, vy, cov }) => cov < Math.sqrt(vx * vy) && apart([vx + vy + 2 * cov, vx + vy, vx + vy + cov, vx + vy - 2 * cov], 1),
    build: ({ vx, vy, cov }) => {
      const vt = vx + vy + 2 * cov;
      return {
        prompt: `${DATA}Hai khoản lãi X, Y có Var(X) = ${vx}, Var(Y) = ${vy} và Cov(X, Y) = ${cov}.`,
        fig: F([['Var(X) + Var(Y)', vx + vy], ['2·Cov(X, Y)', 2 * cov], ['Var(X + Y)', `=${vt}`]]),
        steps: [
          numQ('sum', 'K', 'Phương sai của tổng Var(X + Y) bằng bao nhiêu?', vt, '0 1 2', 'Đừng quên số hạng 2·Cov(X, Y).',
            [`Var(X)=${vx}, Var(Y)=${vy}, Cov=${cov}.`, 'Cả ba ô.', 'Var(X + Y) = Var(X) + Var(Y) + 2·Cov(X, Y).', `${vx} + ${vy} + 2×${cov} = ${vt}`, 'Lớn hơn tổng hai phương sai vì X, Y cùng chiều.'],
            { wrongs: [['cov-ignored', vx + vy, 'Cộng thẳng Var(X) + Var(Y)', 'Chỉ đúng khi Cov(X, Y) = 0.'], ['linear-var-scale', vx + vy + cov, 'Chỉ cộng 1 lần Cov', 'Khai triển (X + Y)² có hệ số 2 trước Cov.']] }),
          pickQ('risk', 'C', 'Cov(X, Y) > 0 làm rủi ro danh mục (X + Y) thay đổi thế nào so với khi độc lập?', [
            ['Tăng thêm 2·Cov(X, Y) vì hai tài sản thường cùng giảm một lúc', null, 'Đúng: đồng biến dương làm giảm hiệu quả đa dạng hóa.'],
            ['Không đổi vì phương sai tổng luôn bằng tổng phương sai', 'cov-ignored', 'Chỉ đúng khi hai biến không tương quan.'],
            ['Giảm đi vì có hai tài sản bù cho nhau', 'sign-on-sd', 'Chỉ giảm khi Cov(X, Y) < 0.']
          ], '1 2', 'Nhìn dấu của 2·Cov(X, Y).',
          [`2·Cov = +${2 * cov} > 0.`, 'Hai ô cuối.', 'Hiệp phương sai dương cộng thêm vào phương sai tổng.', 'Muốn giảm rủi ro phải ghép tài sản có Cov < 0.', 'Nếu X, Y độc lập thì Cov = 0.', 'Kiểm dấu trước 2·Cov.', 'Quên số hạng 2·Cov là sai lầm phổ biến nhất khi đánh giá rủi ro danh mục.'])
        ]
      };
    }
  },
  {
    id: '3.3-S2-b', level: 'S2', context: 'hiệu hai biến và dấu trừ trước hiệp phương sai', structure: 'diff-cov', skills: ['cov-ignored', 'sign-on-sd', 'linear-var-scale'],
    sample: { vx: 25, vy: 16, cov: 8 },
    draw: drawFrom({ vx: [16, 25, 36], vy: [9, 16], cov: [4, 6, 8] }),
    valid: ({ vx, vy, cov }) => cov < Math.sqrt(vx * vy) && apart([vx + vy - 2 * cov, vx - vy, vx + vy, vx + vy + 2 * cov], 1),
    build: ({ vx, vy, cov }) => {
      const vd = vx + vy - 2 * cov;
      return {
        prompt: `${DATA}Doanh thu X có Var(X) = ${vx}, chi phí Y có Var(Y) = ${vy}, và Cov(X, Y) = ${cov}. Xét lợi nhuận Z = X − Y.`,
        fig: F([['Var(X) + Var(Y)', vx + vy], ['−2·Cov(X, Y)', -2 * cov], ['Var(X − Y)', `=${vd}`]]),
        steps: [
          numQ('vd', 'K', 'Phương sai lợi nhuận Var(X − Y) bằng bao nhiêu?', vd, '0 1 2', 'Var(X − Y) = Var(X) + Var(Y) − 2·Cov(X, Y).',
            [`Var(X)=${vx}, Var(Y)=${vy}, Cov=${cov}.`, 'Cả ba ô.', 'Dấu trừ nằm ở −2·Cov, còn Var(−Y) vẫn là +Var(Y).', `${vx} + ${vy} − 2×${cov} = ${vd}`, 'Dương và nhỏ hơn Var(X) + Var(Y).'],
            { wrongs: [['sign-on-sd', vx - vy, 'Lấy Var(X) − Var(Y)', 'Var(−Y) = (−1)²Var(Y) = +Var(Y), không trừ Var(Y).'], ['cov-ignored', vx + vy, 'Quên −2·Cov', 'Doanh thu và chi phí biến động cùng chiều nên trừ bớt rủi ro.'], ['linear-var-scale', vx + vy + 2 * cov, 'Cộng +2·Cov thay vì trừ', 'Với hiệu X − Y, hệ số là −2·Cov.']] }),
          pickQ('why', 'C', 'Khi doanh thu và chi phí tăng cùng nhau (Cov > 0), biến động của lợi nhuận (X − Y) thế nào?', [
            ['Giảm đi so với khi độc lập, vì chi phí tăng đã bù bớt phần doanh thu tăng', null, 'Đúng: trừ 2·Cov làm phương sai hiệu nhỏ lại.'],
            ['Tăng lên vì cả hai cùng biến động', 'cov-ignored', 'Điều đó xảy ra với tổng X + Y, còn hiệu X − Y thì ngược lại.'],
            ['Bằng Var(X) − Var(Y)', 'sign-on-sd', 'Phải cộng Var(Y) rồi trừ 2·Cov.']
          ], '1 2', 'Chú ý dấu của −2·Cov.',
          [`−2·Cov = −${2 * cov}.`, 'Hai ô cuối.', 'Phòng hộ tự nhiên: hiệu hai biến đồng biến dương có phương sai nhỏ hơn.', 'Nếu X = Y thì Var(X − Y) = 0.', 'Kiểm lại dấu + trước Var(Y).', 'Luôn đảm bảo Var(X − Y) ≥ 0.', 'Hiệu hai biến cùng chiều giúp tự triệt tiêu một phần biến động.'])
        ]
      };
    }
  },
  {
    id: '3.3-S2-c', level: 'S2', context: 'đổi đơn vị giờ sang phút trong tổng hai chặng', structure: 'unit-change-sum', skills: ['linear-var-scale', 'cov-ignored', 'shift-adds-var'],
    sample: { v1: 4, v2: 5 },
    draw: drawFrom({ v1: [2, 3, 4], v2: [3, 5, 6] }),
    valid: () => true,
    build: ({ v1, v2 }) => {
      const vt = v1 + v2; const vScaled = 4 * vt;
      return {
        prompt: `${DATA}Hai chặng độc lập T1, T2 có Var(T1) = ${v1}, Var(T2) = ${v2} (phút²). Tổng thời gian khứ hồi ước tính Z = 2(T1 + T2) + 10.`,
        fig: T(['Bước', 'Biểu thức', 'Phương sai'], [['Tổng độc lập', 'T1 + T2', `=${vt}`], ['Nhân 2 và cộng 10', '2(T1 + T2) + 10', `=${vScaled}`]]),
        steps: [
          numQ('vt', 'K', 'Var(T1 + T2) bằng bao nhiêu?', vt, 'r0', 'Hai chặng độc lập nên Cov = 0.',
            [`Var(T1)=${v1}, Var(T2)=${v2}, độc lập.`, 'Hàng 1.', 'Độc lập ⇒ Var(T1 + T2) = Var(T1) + Var(T2).', `${v1} + ${v2} = ${vt}`, 'Cộng trực tiếp hai phương sai.'],
            { wrongs: [['linear-var-scale', Math.sqrt(vt), 'Lấy căn bậc hai', 'Đề đang hỏi phương sai.']] }),
          numQ('vz', 'K', 'Var(Z) = Var(2(T1 + T2) + 10) bằng bao nhiêu?', vScaled, 'r1', 'Nhân 2² = 4 và bỏ hằng số 10.',
            [`Var(T1+T2) = ${vt}, a = 2, b = 10.`, 'Hàng 2.', 'Var(aU + b) = a²·Var(U).', `4 × ${vt} = ${vScaled}`, 'Gấp 4 lần Var(T1 + T2).', 'Khi ghép nhiều bước biến đổi, tách rõ phần cộng độc lập và phần nhân hệ số a².'],
            { wrongs: [['linear-var-scale', 2 * vt, 'Nhân với 2 thay vì 2²', 'Hệ số 2 phải bình phương thành 4.'], ['shift-adds-var', vScaled + 10, 'Cộng thêm 10', 'Hằng số 10 không làm tăng phương sai.']] })
        ]
      };
    }
  },
  {
    id: '3.3-S3-a', level: 'S3', transfer: true, context: 'danh mục hai cổ phiếu ngược chiều', structure: 'hedging-negative-cov', skills: ['cov-ignored', 'linear-var-scale', 'shift-adds-var'],
    sample: { vx: 16, vy: 16, cov: -6 },
    draw: drawFrom({ vx: [16, 25], vy: [16, 25], cov: [-4, -6, -8] }),
    valid: ({ vx, vy, cov }) => Math.abs(cov) < Math.sqrt(vx * vy) && apart([0.25 * (vx + vy + 2 * cov), 0.25 * (vx + vy), 0.5 * (vx + vy + 2 * cov)], 0.5),
    build: ({ vx, vy, cov }) => {
      const vp = 0.25 * (vx + vy + 2 * cov); const vind = 0.25 * (vx + vy);
      return {
        prompt: `${DATA}Danh mục chia đều P = 0,5X + 0,5Y với Var(X) = ${vx}, Var(Y) = ${vy}, Cov(X, Y) = ${cov}.`,
        fig: F([['0,25·(Var(X)+Var(Y))', n2(vind)], ['2·0,5·0,5·Cov', n2(0.5 * cov)], ['Var(P)', `=${n2(vp)}`]]),
        steps: [
          numQ('vp', 'K', 'Phương sai danh mục Var(P) bằng bao nhiêu?', vp, '0 1 2', 'Var(aX + bY) = a²Var(X) + b²Var(Y) + 2ab·Cov(X, Y).',
            [`a = b = 0,5 ⇒ a² = b² = 0,25; 2ab = 0,5.`, 'Cả ba ô.', 'Thay vào công thức tổ hợp tuyến tính.', `0,25×(${vx}+${vy}) + 0,5×(${cov}) = ${n2(vp)}`, `Nhỏ hơn cả Var(X) và Var(Y).`],
            { tol: 0.02, wrongs: [['cov-ignored', vind, 'Bỏ qua Cov < 0', 'Cov âm giúp triệt tiêu bớt biến động.'], ['linear-var-scale', 0.5 * (vx + vy + 2 * cov), 'Dùng 0,5 thay vì 0,5² = 0,25', 'Hệ số trước Var phải bình phương.']] }),
          pickQ('hedge', 'T', 'Tại sao danh mục chia đều lại an toàn hơn cả việc giữ riêng X hay riêng Y?', [
            ['Nhờ cả hiệu ứng bình phương 0,5² = 0,25 và Cov(X, Y) < 0 làm hai cổ phiếu bù trừ cho nhau', null, 'Đúng: bản chất của đa dạng hóa rủi ro.'],
            ['Vì kỳ vọng luôn tăng gấp đôi', 'shift-adds-var', 'Kỳ vọng chỉ là trung bình của E(X) và E(Y).'],
            ['Vì phương sai danh mục luôn bằng 0', 'cov-ignored', 'Chỉ bằng 0 khi hai biến ngược chiều tuyệt đối r = −1 và cùng SD.']
          ], '1 2', 'So Var(P) với Var(X).',
          [`Var(P) = ${n2(vp)} < ${vx}.`, 'Hai ô cuối.', 'Cov âm kéo phương sai tổng xuống mạnh.', 'Đó là lý do nhà đầu tư tìm tài sản tương quan âm.', 'Nếu Cov > 0 lớn thì lợi ích đa dạng hóa giảm.', 'Kiểm kỹ hệ số a² và 2ab.', 'Đa dạng hóa hoạt động tốt nhất khi kết hợp các nguồn có hiệp phương sai âm hoặc bằng 0.'])
        ]
      };
    }
  },
  {
    id: '3.3-S3-b', level: 'S3', transfer: true, context: 'trung bình mẫu của n phép đo độc lập', structure: 'sample-mean-var', skills: ['linear-var-scale', 'cov-ignored', 'shift-adds-var'],
    sample: { v: 36, n: 4 },
    draw: drawFrom({ v: [16, 36, 64, 100], n: [4, 9, 16] }),
    valid: ({ v, n }) => apart([v / n, v / Math.sqrt(n), v], 0.3),
    build: ({ v, n }) => {
      const vm = v / n; const sdm = Math.sqrt(vm);
      return {
        prompt: `${DATA}Đo độc lập n = ${n} lần, mỗi lần có phương sai Var(Xᵢ) = ${v}. Xét trung bình X̄ = (X₁ + … + Xₙ)/${n}.`,
        fig: F([['Tổng n lần độc lập', `Var = ${n} × ${v} = ${n * v}`], ['Chia cho n', `Nhân hệ số (1/${n})²`], ['Var(X̄) = Var(X)/n', `=${n2(vm)}`], ['SD(X̄) = SD(X)/√n', `=${n2(sdm)}`]]),
        steps: [
          numQ('vm', 'K', 'Phương sai của trung bình mẫu Var(X̄) bằng bao nhiêu?', vm, '0 1 2', 'Var(ΣXᵢ / n) = (1/n²) · n·Var(X) = Var(X)/n.',
            [`Var(X) = ${v}, n = ${n}.`, 'Ba ô đầu.', 'Var(X̄) = Var(X)/n.', `${v}/${n} = ${n2(vm)}`, 'Giảm n lần so với 1 lần đo.'],
            { tol: 0.02, wrongs: [['linear-var-scale', v, 'Chia n rồi nhân n ra nguyên v', 'Chia n kéo hệ số 1/n², không phải 1/n.'], ['cov-ignored', v * n, 'Nhân với n', 'Trung bình mẫu ít dao động hơn một phép đo đơn lẻ.']] }),
          pickQ('dep', 'C', 'Nếu cả n lần đo cùng dùng một cân bị lệch giống hệt nhau (không độc lập), công thức Var(X)/n còn đúng không?', [
            ['Không: sai số chung tạo Cov > 0 khiến phương sai không giảm nhanh về 0', null, 'Đúng: đo lặp cùng sai số hệ thống không triệt tiêu được.'],
            ['Vẫn đúng vì cứ đo nhiều là chia cho n', 'cov-ignored', 'Phải có giả thiết độc lập (hoặc Cov = 0).'],
            ['Var(X̄) sẽ bằng 0 ngay', 'shift-adds-var', 'Sai số hệ thống giữ nguyên qua mọi lần đo.']
          ], '0 2', 'Giả thiết nào cho phép cộng phương sai?',
          ['Độc lập ⇒ Cov(Xᵢ, Xⱼ) = 0.', 'Ô đầu và ô Var(X̄).', 'Thiếu độc lập thì xuất hiện các số hạng 2·Cov.', 'Đo 100 lần bằng cân sai 200 g vẫn sai 200 g.', 'Độc lập là điều kiện nền của định lý giới hạn trung tâm.', 'Kiểm tra nguồn sai số chung trước khi chia n.', 'Tăng cỡ mẫu chỉ giảm sai số ngẫu nhiên khi các phép đo thật sự độc lập.'])
        ]
      };
    }
  },
  {
    id: '3.3-S3-c', level: 'S3', transfer: true, context: 'chuẩn hóa điểm Z = (X − μ)/σ', structure: 'z-standardize', skills: ['linear-var-scale', 'shift-adds-var', 'sign-on-sd'],
    sample: { mu: 70, sd: 10 },
    draw: drawFrom({ mu: [50, 60, 70, 80], sd: [5, 8, 10, 12] }),
    valid: () => true,
    build: ({ mu, sd }) => ({
      prompt: `${DATA}Điểm thi X có E(X) = ${mu}, SD(X) = ${sd}. Ta chuẩn hóa Z = (X − ${mu})/${sd} = (1/${sd})X − ${mu}/${sd}.`,
      fig: F([['Dịch tâm', `X − ${mu} → E = 0, SD = ${sd}`], ['Chia tỷ lệ', `÷ ${sd} → E(Z) = 0, Var(Z) = 1`]]),
      steps: [
        numQ('ez', 'K', 'Kỳ vọng E(Z) bằng bao nhiêu?', 0, '0', 'E((X − μ)/σ) = (E(X) − μ)/σ.',
          [`E(X) = ${mu}.`, 'Ô 1.', 'Trừ đúng trung bình đưa tâm về 0.', `(${mu} − ${mu})/${sd} = 0`, 'Luôn bằng 0 với mọi μ, σ > 0.'],
          { wrongs: [['shift-adds-var', mu / sd, 'Quên trừ μ', 'Phép trừ μ kéo tâm về 0.']] }),
        numQ('vz', 'K', 'Phương sai Var(Z) bằng bao nhiêu?', 1, '1', 'Hệ số 1/σ khi vào phương sai thành 1/σ².',
          [`Var(X) = ${sd}², a = 1/${sd}.`, 'Ô 2.', 'Var(Z) = (1/σ²)·σ² = 1.', `(${sd}²)/(${sd}²) = 1`, 'Chuẩn hóa luôn đưa về trung bình 0, phương sai 1.', 'Biến đổi chuẩn hóa Z là ứng dụng trực tiếp nhất của quy tắc Y = aX + b.'],
          { wrongs: [['linear-var-scale', sd, 'Chia cho σ thay vì σ²', 'Var chia cho σ², còn SD mới chia cho σ.'], ['shift-adds-var', 1 - mu / sd, 'Trừ hằng số vào Var', 'Hằng số không đổi phương sai.']] })
      ]
    })
  },
  {
    id: '3.3-F-a', level: 'F', context: 'nhân gấp đôi độ rộng hình vuông', structure: 'base-a2', skills: ['linear-var-scale', 'unsure'],
    sample: { a: 3, v: 4 },
    draw: drawFrom({ a: [2, 3, 4], v: [2, 4, 5] }),
    valid: () => true,
    build: ({ a, v }) => ({
      prompt: `${DATA}Biến X có Var(X) = ${v}. Nhân mọi giá trị với ${a}: Y = ${a}X.`,
      fig: F([['Var(X)', v], ['Hệ số a²', a * a], ['Var(aX)', `=${a * a * v}`]]),
      steps: [numQ('vy', 'K', 'Var(Y) bằng bao nhiêu?', a * a * v, '1 2', 'Nhân Var(X) với a².',
        [`a = ${a} ⇒ a² = ${a * a}.`, 'Hai ô cuối.', 'Var(aX) = a²·Var(X).', `${a * a} × ${v} = ${a * a * v}`, 'Nhân theo bình phương của a.', 'Luôn nhớ bình phương hệ số a khi tính phương sai.'],
        { wrongs: [['linear-var-scale', a * v, 'Nhân với a', 'Phải bình phương hệ số a.']] })]
    })
  },
  {
    id: '3.3-F-b', level: 'F', context: 'dịch cả tập số thêm hằng số', structure: 'base-shift', skills: ['shift-adds-var', 'unsure'],
    sample: { v: 7, b: 100 },
    draw: drawFrom({ v: [5, 7, 12], b: [50, 100, 200] }),
    valid: () => true,
    build: ({ v, b }) => ({
      prompt: `${DATA}Biến X có Var(X) = ${v}. Đặt Y = X + ${b}.`,
      fig: F([['Var(X)', v], ['Cộng hằng số', `+${b}`], ['Var(X + b)', `=${v}`]]),
      steps: [numQ('vy', 'K', 'Var(Y) bằng bao nhiêu?', v, '0 2', 'Tịnh tiến không làm thay đổi độ phân tán.',
        [`Var(X) = ${v}, hằng số b = ${b}.`, 'Ô đầu và ô cuối.', 'Var(X + b) = Var(X).', `Giữ nguyên ${v}`, 'Khoảng cách tới trung bình không đổi.', 'Hằng số cộng thêm không tạo ra sự biến thiên nào.'],
        { wrongs: [['shift-adds-var', v + b, 'Cộng thêm b', 'Hằng số có phương sai 0.']] })]
    })
  },
  {
    id: '3.3-F-c', level: 'F', context: 'đổi dấu X thành −X', structure: 'base-neg', skills: ['sign-on-sd', 'cov-ignored', 'unsure'],
    sample: { sd: 5 },
    draw: drawFrom({ sd: [3, 5, 7] }),
    valid: () => true,
    build: ({ sd }) => ({
      prompt: `${DATA}Biến X có SD(X) = ${sd}. Đặt Y = −X.`,
      fig: F([['SD(X)', sd], ['SD(−X) = |−1|·SD(X)', `=${sd}`]]),
      steps: [numQ('sd', 'K', 'SD(Y) bằng bao nhiêu?', sd, '0 1', 'Lật gương không làm đổi độ rộng.',
        [`|−1| = 1, SD(X) = ${sd}.`, 'Hai ô.', 'SD(−X) = SD(X).', `1 × ${sd} = ${sd}`, 'Độ lệch chuẩn không bao giờ âm.', 'Luôn dùng trị tuyệt đối |a| khi tính SD(aX + b).'],
        { wrongs: [['sign-on-sd', -sd, 'Giữ dấu trừ', 'Độ lệch chuẩn luôn ≥ 0.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'linear-var-scale': {
    title: 'E(aX) nhân a, còn Var(aX) nhân a²', cases: [
      { name: 'Độ lệch chuẩn', fig: F([['SD(3X)', '3·SD(X)']]), hl: '0', text: 'Tăng 3 lần.' },
      { name: 'Phương sai', fig: F([['Var(3X)', '9·Var(X)']]), hl: '0', text: 'Tăng 3² = 9 lần.' }],
    ask: 'Bạn đang biến đổi E, SD hay Var?'
  },
  'shift-adds-var': {
    title: 'Cộng hằng số b: E đổi, Var đứng yên', cases: [
      { name: 'E(X + 50)', fig: F([['Trung bình', 'E(X) + 50']]), hl: '0', text: 'Dịch chuyển đúng 50.' },
      { name: 'Var(X + 50)', fig: F([['Phương sai', 'Var(X)']]), hl: '0', text: 'Không cộng thêm 50.' }],
    ask: 'Hằng số b có tạo thêm sự biến thiên nào không?'
  },
  'cov-ignored': {
    title: 'Var(X + Y) có thêm 2·Cov(X, Y)', cases: [
      { name: 'Độc lập (Cov = 0)', fig: F([['Var(X+Y)', 'Var(X) + Var(Y)']]), hl: '0', text: 'Không có phần tương tác.' },
      { name: 'Phụ thuộc (Cov ≠ 0)', fig: F([['Var(X+Y)', 'Var(X) + Var(Y) + 2Cov']]), hl: '0', text: 'Cov > 0 làm tăng, Cov < 0 làm giảm.' }],
    ask: 'Hai biến có độc lập không, hay có cùng biến động?'
  }
};
contrasts['sign-on-sd'] = contrasts['linear-var-scale'];
contrasts.default = contrasts['linear-var-scale'];
