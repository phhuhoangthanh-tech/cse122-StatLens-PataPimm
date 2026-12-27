/** Bài 6.3 · Khoảng tin cậy cho tỷ lệ p: Wald vs Wilson và cảnh báo sát biên 0 / 1. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F, I } from '../../visual-lens/examples.js';
import { normalQuantile } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'wald-at-boundary': { dim: 'C', label: 'Dùng KTC Wald khi x < 5 hoặc n − x < 5 (hoặc cắt thô về [0, 1] và tưởng đã sửa xong)' },
  'zero-means-impossible': { dim: 'T', label: 'Thấy x = 0 lỗi trên mẫu nhỏ (p̂ = 0) liền kết luận tỷ lệ thật chắc chắn p = 0' },
  'prop-se-formula': { dim: 'K', label: 'Quên lấy căn trong SE = √[p̂(1−p̂)/n], hoặc nhập phần trăm 70 thay vì 0,70' },
  'ci-claims-threshold': { dim: 'T', label: 'Tuyên bố p chắc chắn vượt mốc mục tiêu khi KTC vẫn còn trải sâu xuống dưới mốc đó' }
};
const DATA = 'Dữ liệu giả lập. ';
const Z95 = normalQuantile(0.975);
const n4 = (v) => num(v, 4);
const wilson95 = (x, n) => {
  const p = x / n; const z2 = Z95 * Z95; const d = 1 + z2 / n;
  const c = (p + z2 / (2 * n)) / d;
  const h = (Z95 * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / d;
  return [c - h, c + h];
};

const templates = [
  {
    id: '6.3-S1-a', level: 'S1', context: 'tính SE và KTC Wald 95% khi cỡ mẫu lớn thỏa điều kiện', structure: 'valid-wald-large-n', skills: ['prop-se-formula', 'wald-at-boundary'],
    sample: { x: 80, n: 100 },
    draw: drawFrom({ x: [60, 70, 80, 320], n: [100, 400] }),
    valid: ({ x, n }) => { const p = x / n; return p >= 0.2 && p <= 0.85 && x >= 15 && n - x >= 15 && apart([Math.sqrt(p * (1 - p) / n), p * (1 - p) / n, Z95 * Math.sqrt(p * (1 - p) / n)], 0.005); },
    build: ({ x, n }) => {
      const p = x / n; const se = Math.sqrt(p * (1 - p) / n); const me = Z95 * se;
      return {
        prompt: `${DATA}Khảo sát độc lập n = ${n} người dùng thấy x = ${x} người hoàn thành tác vụ (x ≥ 5 và n − x ≥ 5 đều thỏa rộng rãi). Lập KTC Wald 95% (z* ≈ 1,96).`,
        fig: F([['Tỷ lệ mẫu p̂ = x/n', `${x}/${n} = ${num(p, 2)}`], ['SE = √[p̂(1−p̂)/n]', `=${n4(se)}`], ['Sai số biên ME = 1,96·SE', `=${n4(me)}`], ['KTC 95%', `=[${n4(p - me)}; ${n4(p + me)}]`]]),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn SE(p̂) = √[p̂(1 − p̂) / n] bằng bao nhiêu?', se, '0 1', 'Dùng số thập phân p̂ ∈ (0; 1), nhân (1 − p̂), chia n rồi lấy căn.',
            [`p̂ = ${num(p, 2)}, 1 − p̂ = ${num(1 - p, 2)}, n = ${n}.`, 'Hai ô đầu.', 'SE = √[p̂(1 − p̂)/n].', `√(${num(p * (1 - p), 4)} / ${n}) = ${n4(se)}`, 'Nhỏ hơn 0,1.'],
            { tol: 0.001, wrongs: [['prop-se-formula', p * (1 - p) / n, 'Quên lấy căn bậc hai', 'Đó mới là phương sai p̂(1−p̂)/n, chưa lấy căn!'], ['prop-se-formula', Math.sqrt((p * 100) * (100 - p * 100) / n), 'Thay số phần trăm (như 80×20) mà không đổi về thập phân', 'Phải dùng p̂ dạng thập phân (ví dụ 0,80), không dùng 80!']] }),
          numQ('me', 'K', 'Sai số biên ME của KTC 95% bằng bao nhiêu?', me, '1 2 3', 'Nhân z* ≈ 1,96 với SE vừa tính.',
            [`SE = ${n4(se)}, z* = 1,96.`, 'Ba ô cuối.', 'ME = z₀,₉₇₅ × SE.', `1,96 × ${n4(se)} = ${n4(me)}`, `KTC 95%: [${n4(p - me)}; ${n4(p + me)}].`, 'Khi cả số thành công x lẫn số thất bại n − x đều đủ lớn (≥ 5), xấp xỉ Chuẩn Wald hoạt động ổn định.'],
            { tol: 0.0015, wrongs: [['prop-se-formula', se, 'Quên nhân z* = 1,96', 'ME = z* × SE, không phải chỉ riêng SE.'], ['wald-at-boundary', 2 * me, 'Tính 2·ME', 'Sai số biên là nửa độ rộng khoảng.']] })
        ]
      };
    }
  },
  {
    id: '6.3-S1-b', level: 'S1', context: 'cận trên Wald vượt quá 1 trên mẫu nhỏ (8/10 đúng) vs Wilson', structure: 'wald-overshoot-vs-wilson', skills: ['wald-at-boundary', 'prop-se-formula', 'ci-claims-threshold'],
    sample: { x: 8, n: 10 },
    draw: drawFrom({ x: [8, 9, 17, 18], n: [10, 20] }),
    valid: ({ x, n }) => { const p = x / n; const up = p + Z95 * Math.sqrt(p * (1 - p) / n); return x < n && n - x < 5 && up > 1.005; },
    build: ({ x, n }) => {
      const p = x / n; const se = Math.sqrt(p * (1 - p) / n);
      const waldUp = p + Z95 * se; const [wLo, wHi] = wilson95(x, n);
      return {
        prompt: `${DATA}Thử nghiệm mô hình trên miền hiếm với mẫu nhỏ n = ${n} ảnh, đúng x = ${x} ảnh (p̂ = ${num(p, 2)}, chỉ có n − x = ${n - x} ảnh sai < 5).`,
        fig: I([[p - Z95 * se, waldUp, 'Wald 95% (vượt 1)', p], [wLo, wHi, 'Wilson 95%', p]], [[1, 'Giới hạn p = 1']], 'Tỷ lệ đúng'),
        steps: [
          numQ('wup', 'K', 'Nếu bấm công thức Wald thô p̂ + 1,96·√[p̂(1−p̂)/n], cận trên ra bao nhiêu (lớn hơn 1)?', waldUp, '0 v0', 'Tính p̂ + z₀,₉₇₅·SE để thấy sự bất hợp lý của Wald ở gần biên.',
            [`p̂ = ${num(p, 2)}, SE = ${n4(se)}.`, 'Đoạn Wald vượt qua vạch p = 1.', 'U_Wald = p̂ + z*·SE.', `${num(p, 2)} + 1,96×${n4(se)} = ${n4(waldUp)}`, 'Vượt quá 1 — vô lý cho một xác suất!'],
            { tol: 0.003, wrongs: [['prop-se-formula', 1, 'Tự cắt về 1 trước khi tính', 'Đề yêu cầu tính giá trị Wald thô để thấy rõ lỗi vượt biên.']] }),
          pickQ('fix', 'C', 'Cách khắc phục đúng khi n − x < 5 làm khoảng Wald vượt quá 1 là gì?', [
            [`Dùng khoảng Wilson score [${n4(wLo)}; ${n4(wHi)}] (hoặc Clopper–Pearson), chứ không chỉ cắt cụt đầu trên của Wald về 1`, null, 'Đúng: Wilson giải bất phương trình score nên tự nhiên nằm trong [0; 1] và giữ tỷ lệ bao phủ tốt hơn hẳn!'],
            ['Giữ nguyên cận dưới Wald rồi chỉ việc gọt cận trên từ >1 thành 1,00', 'wald-at-boundary', 'Cắt cụt thủ công không sửa được việc toàn bộ khoảng đối xứng Wald đã đặt sai tâm và thiếu độ phủ!'],
            ['Kết luận mô hình có độ chính xác trên 100%', 'ci-claims-threshold', 'Không xác suất hay tỷ lệ nào vượt quá 1.']
          ], '0 1 v0', 'So đoạn Wilson (bất đối xứng quanh p̂, kéo nhẹ vào tâm) với đoạn Wald.',
          [`Wilson: [${n4(wLo)}; ${n4(wHi)}] nằm gọn trong [0; 1].`, 'Hai khoảng và vạch p = 1.', 'Điều kiện x ≥ 5 và n − x ≥ 5 bị vi phạm ở đây (n − x < 5).', 'Ở gần biên 1, phân phối của p̂ bị lệch trái nên KTC hợp lý phải bất đối xứng (kéo dài về phía 0,5 hơn).', 'Wilson tự động dịch tâm nhẹ về 0,5 nên không bao giờ tràn khỏi [0; 1].', 'Kiểm min(x, n − x) ≥ 5 trước mọi bài KTC tỷ lệ.', 'Thấy cận Wald vượt 1 (hoặc âm) là tín hiệu trực quan rõ nhất cho thấy xấp xỉ đối xứng đã sụp đổ.'])
        ]
      };
    }
  },
  {
    id: '6.3-S1-c', level: 'S1', context: 'biên x = 0 lỗi trên n mẫu nhỏ: Wald sụp về [0; 0] còn Wilson cảnh báo rủi ro', structure: 'zero-events-boundary', skills: ['zero-means-impossible', 'wald-at-boundary', 'prop-se-formula'],
    sample: { n: 10 },
    draw: drawFrom({ n: [10, 12, 15, 20] }),
    valid: () => true,
    build: ({ n }) => {
      const [, wHi] = wilson95(0, n);
      return {
        prompt: `${DATA}Kiểm tra n = ${n} gói phần mềm đầu tiên thấy x = 0 gói có lỗ hổng (p̂ = 0). Xét KTC 95% cho tỷ lệ lỗ hổng thật p.`,
        fig: I([[0, 0.0001, 'Wald: [0; 0] (sụp về 1 điểm)', 0], [0, wHi, 'Wilson 95%', wHi / 2]], [], 'Tỷ lệ lỗ hổng p'),
        steps: [
          numQ('wilHi', 'K', `Với x = 0, cận trên Wilson 95% rút gọn thành z² / (n + z²) (với z ≈ 1,96, z² ≈ 3,8416). Tính cận trên Wilson cho n = ${n}?`, wHi, '1', 'Tính z² / (n + z²) với z = z₀,₉₇₅ ≈ 1,96.',
            [`n = ${n}, z² ≈ 3,8415.`, 'Đoạn Wilson.', 'Khi x = 0: U_Wilson = z² / (n + z²).', `3,8415 / (${n} + 3,8415) = ${n4(wHi)}`, `Lớn tới ${pc(wHi, 1)} — không hề gần 0!`],
            { pct: true, tol: 0.002, wrongs: [['wald-at-boundary', 0, 'Trả lời 0 theo công thức Wald', 'Wald cho [0; 0] là sụp đổ sai lầm vì SE_Wald = 0 khi p̂ = 0!'], ['prop-se-formula', 3.8415 / n, 'Chia z² cho n thay vì n + z²', 'Mẫu số của Wilson tại x = 0 là n + z².']] }),
          pickQ('safe', 'T', `Thấy 0 lỗi trong ${n} gói thử, có được báo cáo “hệ thống chắc chắn 0% lỗi” không?`, [
            [`Tuyệt đối không: dữ liệu x = 0/${n} vẫn hoàn toàn tương thích với tỷ lệ lỗi thật lên tới ~${pc(wHi, 0)} (theo KTC Wilson 95%)`, null, 'Đúng: “chưa gặp lỗi trong mẫu nhỏ” khác hẳn “không có lỗi”!'],
            ['Được: vì p̂ = 0 và biên sai số Wald cũng bằng 0 nên chắc chắn p = 0%', 'zero-means-impossible', `Nếu p thật = 10%, xác suất 10 gói đầu chưa gặp lỗi vẫn là 0,9¹⁰ ≈ 34,9% — rất dễ xảy ra!`],
            ['Được nếu n ≥ 10', 'wald-at-boundary', 'Ở n = 10, cận trên rủi ro 95% vẫn gần 28%!']
          ], '0 1', 'So điểm [0; 0] của Wald với thanh Wilson dài bên dưới.',
          [`Wald = [0; 0] (sai) vs Wilson = [0; ${n4(wHi)}].`, 'Hai hàng.', 'Sự vắng mặt của bằng chứng trên mẫu nhỏ không phải bằng chứng của sự vắng mặt!', 'Trong y sinh và an toàn AI, người ta dùng Wilson hoặc quy tắc 3/n để chặn trên rủi ro khi x = 0.', 'Muốn khẳng định lỗi < 1% khi x = 0 cần kiểm hàng trăm mẫu sạch liên tiếp.', 'Thử thay n = 300 vào z²/(n+z²) sẽ thấy cận trên mới hạ xuống ~1,26%.', 'Hiểu hành vi tại biên x = 0 bảo vệ kỹ sư khỏi sự tự mãn nguy hiểm nhất trong kiểm thử an toàn.'])
        ]
      };
    }
  },
  {
    id: '6.3-S2-a', level: 'S2', context: 'kiểm định tuyên bố vượt ngưỡng mục tiêu từ khoảng tin cậy tỷ lệ', structure: 'threshold-claim-from-ci', skills: ['ci-claims-threshold', 'prop-se-formula', 'wald-at-boundary'],
    sample: { x: 74, n: 100, goal: 70 },
    draw: drawFrom({ x: [73, 74, 75], n: [100], goal: [70] }),
    valid: ({ x, n, goal }) => { const p = x / n; const lo = p - Z95 * Math.sqrt(p * (1 - p) / n); return p > goal / 100 && lo < goal / 100 - 0.01; },
    build: ({ x, n, goal }) => {
      const p = x / n; const me = Z95 * Math.sqrt(p * (1 - p) / n);
      const lo = p - me; const hi = p + me;
      return {
        prompt: `${DATA}Tiêu chuẩn phát hành yêu cầu tỷ lệ hài lòng thật p PHẢI TRÊN ${goal}%. Khảo sát ngẫu nhiên n = ${n} người được x = ${x} người hài lòng (p̂ = ${x}% > ${goal}%).`,
        fig: I([[lo, hi, `KTC 95%: [${pc(lo, 1)}; ${pc(hi, 1)}]`, p]], [[goal / 100, `Ngưỡng ${goal}%`]], 'Tỷ lệ hài lòng'),
        steps: [
          numQ('lo', 'K', 'Cận dưới L = p̂ − 1,96·√[p̂(1−p̂)/n] của KTC 95% bằng bao nhiêu?', lo, 'e0', 'Tính p̂ − z₀,₉₇₅·SE.',
            [`p̂ = ${num(p, 2)}, ME = ${n4(me)}.`, 'Đầu mút trái.', 'L = p̂ − ME.', `${num(p, 2)} − ${n4(me)} = ${n4(lo)}`, `Thấp hơn ngưỡng mục tiêu ${goal}%!`],
            { pct: true, tol: 0.002, wrongs: [['prop-se-formula', p - (p * (1 - p) / n), 'Quên lấy căn trong SE', 'Phải lấy căn bậc hai để có SE.'], ['ci-claims-threshold', hi, 'Trả lời cận trên thay vì cận dưới', 'Để kiểm chứng vượt ngưỡng dưới phải nhìn cận dưới L.']] }),
          pickQ('claim', 'T', `Dù tỷ lệ mẫu ${x}% đã vượt ${goal}%, có đủ bằng chứng ở mức tin cậy 95% để khẳng định p thật > ${goal}% chưa?`, [
            [`Chưa đủ: vì KTC 95% kéo xuống tận ${pc(lo, 1)} (< ${goal}%), nhiều giá trị p dưới ${goal}% vẫn hoàn toàn hợp lý với mẫu này`, null, 'Đúng: muốn khẳng định p > ngưỡng ở mức tin cậy tương ứng, TOÀN BỘ khoảng phải nằm phía trên ngưỡng!'],
            [`Đủ rồi: vì p̂ = ${x}% lớn hơn ${goal}% và cận trên lên tới ${pc(hi, 1)}`, 'ci-claims-threshold', 'Nhìn p̂ hoặc cận trên bỏ qua rủi ro thực tế p có thể nằm ở nửa trái của khoảng tin cậy.'],
            [`Chứng minh chắc chắn sản phẩm thất bại (p < ${goal}%)`, 'wald-at-boundary', 'Khoảng chứa cả vùng trên và dưới ngưỡng nghĩa là dữ liệu hiện tại chưa đủ phân định, cần thêm mẫu!']
          ], '0 v0', 'Vạch ngưỡng nằm bên ngoài hay cắt ngang vào trong đoạn KTC?',
          [`Ngưỡng ${goal}% nằm trọn bên trong [${pc(lo, 1)}; ${pc(hi, 1)}].`, 'Đoạn KTC cắt vạch ngưỡng.', 'Chỉ khi cận dưới L > ngưỡng mới đủ căn cứ tuyên bố vượt chuẩn.', 'Cùng tỷ lệ mẫu nhưng khảo sát đông hơn thì sai số biên nhỏ lại, cận dưới L có thể vượt lên trên ngưỡng.', 'Đừng ra quyết định lớn chỉ bằng việc so p̂ thô với KPI.', 'Kiểm điều kiện lấy mẫu độc lập.', 'Đặt vạch KPI lên cùng trục với KTC ngăn chặn hầu hết các quyết định phát hành vội vã từ mẫu nhỏ.'])
        ]
      };
    }
  },
  {
    id: '6.3-S2-b', level: 'S2', context: 'kiểm tra điều kiện áp dụng xấp xỉ Chuẩn Wald min(x, n − x) ≥ 5', structure: 'check-wald-condition', skills: ['wald-at-boundary', 'zero-means-impossible'],
    sample: { n: 200, x: 3 },
    draw: drawFrom({ n: [100, 200, 500], x: [2, 3, 4] }),
    valid: () => true,
    build: ({ n, x }) => {
      const [wLo, wHi] = wilson95(x, n);
      return {
        prompt: `${DATA}Một mẫu khá lớn n = ${n} giao dịch nhưng sự kiện gian lận rất hiếm, chỉ phát hiện x = ${x} giao dịch gian lận.`,
        fig: T(['Đại lượng kiểm tra', 'Giá trị', 'Đạt mốc ≥ 5?'], [['Cỡ mẫu n', n, 'Lớn'], ['Số không gian lận n − x', n - x, 'Đạt (≥ 5)'], ['Số gian lận x', x, `=KHÔNG (${x} < 5)`]]),
        steps: [
          numQ('cnt', 'K', 'Giá trị nhỏ hơn giữa số thành công x và số thất bại (n − x) bằng bao nhiêu?', x, 'r2', 'Tính min(x, n − x).',
            [`x = ${x}, n − x = ${n - x}.`, 'Hàng cuối.', 'min(x, n − x).', `${x}`, 'Nhỏ hơn ngưỡng tối thiểu 5!'],
            { wrongs: [['wald-at-boundary', n, `Nhìn cỡ mẫu n = ${n}`, 'Điều kiện của tỷ lệ không chỉ nhìn n mà phải nhìn số đếm x và n − x!']] }),
          pickQ('method', 'C', `Dù tổng cỡ mẫu n = ${n} > 30 rất nhiều, có nên dùng KTC đối xứng Wald cho tỷ lệ gian lận hiếm này không?`, [
            [`Không: vì x = ${x} < 5 (sự kiện quá hiếm làm phân phối lệch mạnh, cận dưới Wald thậm chí có thể âm); phải dùng Wilson [${pc(wLo, 2)}; ${pc(wHi, 2)}] hoặc khoảng chính xác`, null, `Đúng: với tỷ lệ hiếm, n = ${n} vẫn là “mẫu nhỏ” xét theo số sự kiện x!`],
            [`Nên dùng Wald vì n = ${n} đã vượt xa 30`, 'wald-at-boundary', 'Mốc n ≥ 30 hoàn toàn vô hiệu cho tỷ lệ hiếm khi x chỉ có 2–4 sự kiện!'],
            ['Bỏ qua khoảng tin cậy vì tỷ lệ dưới 5% coi như bằng 0', 'zero-means-impossible', 'Trong phát hiện gian lận hay lỗi y tế, 1–2% là con số cực kỳ trọng yếu.']
          ], 'r0 r2', `Vì sao n = ${n} mà x = ${x} vẫn vi phạm điều kiện xấp xỉ Chuẩn?`,
          [`x = ${x} < 5 làm phân phối Nhị thức lệch phải nặng.`, 'Hàng 1 và hàng 3.', 'Quy tắc đúng cho KTC tỷ lệ Wald là CẢ x ≥ 5 VÀ n − x ≥ 5 (nhiều tài liệu còn yêu cầu ≥ 10).', 'Với sự kiện hiếm p = 0,001, ngay cả n = 1.000 cũng chỉ kỳ vọng 1 sự kiện!', 'Wilson score hoặc Clopper–Pearson là tiêu chuẩn bắt buộc cho dữ liệu sự kiện hiếm.', 'Kiểm cận dưới Wald: thường bị tụt xuống số âm khi x = 1, 2.', 'Trong bài toán tỷ lệ, thông tin nằm ở số sự kiện hiếm min(x, n − x) chứ không phải tổng cỡ mẫu n thô.'])
        ]
      };
    }
  },
  {
    id: '6.3-S2-c', level: 'S2', context: 'tính tâm dịch chuyển của khoảng Wilson so với p̂', structure: 'wilson-center-shrinkage', skills: ['wald-at-boundary', 'prop-se-formula', 'zero-means-impossible'],
    sample: { x: 10, n: 10 },
    draw: drawFrom({ x: [8, 9, 10], n: [10] }),
    valid: ({ x, n }) => { const p = x / n; const z2 = Z95 * Z95; return apart([(p + z2 / (2 * n)) / (1 + z2 / n), p, (p + Z95 / (2 * n)) / (1 + Z95 / n)], 0.03); },
    build: ({ x, n }) => {
      const p = x / n; const z2 = Z95 * Z95;
      const center = (p + z2 / (2 * n)) / (1 + z2 / n);
      const [wLo, wHi] = wilson95(x, n);
      return {
        prompt: `${DATA}Trên mẫu nhỏ n = ${n} có x = ${x} lần thành công (p̂ = ${num(p, 2)}). Tâm của KTC Wilson 95% nằm tại c = [p̂ + z²/(2n)] / (1 + z²/n) với z ≈ 1,96 (z² ≈ 3,8415).`,
        fig: F([['Tâm của Wald (đúng tại p̂)', num(p, 2)], ['Tâm của Wilson c', `=${n4(center)} (kéo về phía 0,5)`], ['Khoảng Wilson 95%', `=[${n4(wLo)}; ${n4(wHi)}]`]]),
        steps: [
          numQ('c', 'K', 'Tâm c của khoảng Wilson 95% nằm ở giá trị bao nhiêu?', center, '0 1', 'Tính (x + z²/2) / (n + z²).',
            [`x = ${x}, n = ${n}, z² ≈ 3,8415.`, 'Hai ô đầu.', 'c = (p̂ + z²/(2n)) / (1 + z²/n) = (x + 0,5z²) / (n + z²).', `(${x} + 1,9207) / (${n} + 3,8415) = ${n4(center)}`, `Nằm giữa 0,5 và ${num(p, 2)}!`],
            { tol: 0.002, wrongs: [['wald-at-boundary', p, `Giữ nguyên tâm tại p̂ = ${num(p, 2)}`, 'Chỉ Wald mới đặt tâm tại p̂; Wilson kéo tâm vào giữa 0,5 và p̂.'], ['prop-se-formula', (p + Z95 / (2 * n)) / (1 + Z95 / n), 'Quên bình phương z trong z²', 'Công thức Wilson dùng z² ≈ 3,8415 chứ không phải z ≈ 1,96!']] }),
          pickQ('role', 'C', 'Cơ chế toán học “kéo tâm nhẹ về 0,5” của Wilson mang lại lợi ích gì?', [
            ['Giúp khoảng tự động bất đối xứng khi gần 0 hoặc 1, không bao giờ tràn ra ngoài [0; 1] và khi n → ∞ thì z²/n → 0 nên hội tụ lại đúng p̂', null, 'Đúng: c là trung bình có trọng số giữa p̂ (trọng số n) và 0,5 (trọng số z²)!'],
            ['Làm khoảng luôn rộng cố định 50% ở mọi cỡ mẫu n', 'wald-at-boundary', 'Khi n lớn, z²/n → 0 nên Wilson co hẹp và trùng với Wald.'],
            ['Biến p̂ thành tham số tổng thể chính xác', 'zero-means-impossible', 'Vẫn là khoảng ước lượng có độ bất định.']
          ], '1 2', 'Nhìn dạng (x + 0,5·z²) / (n + z²) khi n = 10 so với khi n = 10.000.',
          [`Tương đương cộng thêm z² ≈ 3,84 “quan sát trung tính” (1,92 đúng, 1,92 sai).`, 'Hai ô cuối.', 'Với 95% (z ≈ 2), đây chính là nguồn gốc của mẹo nổi tiếng Agresti–Coull (“cộng 2 thành công, cộng 4 phép thử”)!', 'Nhờ góc nhìn này công thức Wilson không còn đáng sợ mà cực kỳ trực quan.', 'Khi n = 10.000, thêm 4 quan sát hầu như không đổi gì; khi n = 10, nó cứu khoảng khỏi sụp đổ!', 'Kiểm lại c luôn thuộc (0; 1) ngay cả khi x = 0 hay x = n.', 'Hiểu bản chất “trung bình trọng số giữa p̂ và 0,5” giúp bạn nhớ vĩnh viễn sự ưu việt của Wilson.'])
        ]
      };
    }
  },
  {
    id: '6.3-S3-a', level: 'S3', transfer: true, context: 'kiểm toán y tế / an toàn AI trên nhóm bệnh hiếm (x = 10/10)', structure: 'medical-ai-small-subgroup', skills: ['zero-means-impossible', 'ci-claims-threshold', 'wald-at-boundary'],
    sample: { n: 10 },
    draw: drawFrom({ n: [8, 10, 12, 16] }),
    valid: () => true,
    build: ({ n }) => {
      const [wLo] = wilson95(n, n);
      return {
        prompt: `${DATA}Một mô hình chẩn đoán đạt 100% đúng trên nhóm ca bệnh hiếm trong tập test (đúng cả ${n}/${n} ca). Yêu cầu an toàn lâm sàng đòi hỏi độ nhạy thật trên nhóm này phải đạt ít nhất 90%.`,
        fig: I([[wLo, 1, `Wilson 95% cho ${n}/${n}`, (wLo + 1) / 2]], [[0.9, 'Chuẩn an toàn 90%']], 'Độ nhạy nhóm hiếm'),
        steps: [
          numQ('wlo', 'K', `Với x = n = ${n} (p̂ = 1), cận dưới Wilson 95% rút gọn thành n / (n + z²) (z ≈ 1,96, z² ≈ 3,8415). Tính cận dưới này?`, wLo, '0', 'Tính n / (n + 3,8415).',
            [`n = ${n}, z² ≈ 3,8415.`, 'Đầu trái đoạn Wilson.', 'L_Wilson(x=n) = n / (n + z²).', `${n} / (${n} + 3,8415) = ${n4(wLo)}`, `Thấp hơn nhiều so với mốc an toàn 90%!`],
            { pct: true, tol: 0.002, wrongs: [['wald-at-boundary', 1, 'Trả lời 100% theo Wald', 'Wald sụp thành [1; 1] là sai lầm nguy hiểm trên mẫu nhỏ!']] }),
          pickQ('approve', 'T', `Hội đồng thẩm định có nên cấp phép dựa trên kết quả “đúng tuyệt đối ${n}/${n} ca (100%)” này không?`, [
            [`Chưa: cận dưới 95% chỉ đạt ${pc(wLo, 1)} (< 90%); cỡ mẫu ${n} ca quá nhỏ, cần thu thập thêm ca bệnh hiếm trước khi kết luận đạt chuẩn 90%`, null, 'Đúng: 10/10 chưa loại trừ khả năng độ nhạy thật chỉ khoảng 75%!'],
            [`Cấp phép ngay vì 100% đã vượt xa 90% tới 10 điểm phần trăm`, 'zero-means-impossible', '100% trên 10 ca có biên bất định dưới kéo sâu xuống tận ~72%!'],
            ['Bác bỏ vĩnh viễn mô hình vì cận dưới < 90%', 'ci-claims-threshold', 'Mô hình chưa hề sai ca nào; chỉ là bằng chứng hiện tại chưa đủ cỡ mẫu, cần thu thêm mẫu chứ không phải mô hình kém.']
          ], '0 v0', 'Nhìn cận dưới của Wilson so với vạch Chuẩn an toàn 90%.',
          [`L_Wilson = ${pc(wLo, 1)} < 90%.`, 'Đoạn Wilson cắt sâu qua bên trái vạch 90%.', 'Phân tích phân nhóm nhỏ (subgroup analysis) trong AI rất dễ rơi vào bẫy 10/10 = 100%.', 'Muốn x = n có cận dưới Wilson ≥ 90%, cần n / (n + 3,84) ≥ 0,9 ⇒ n ≥ 35 ca đúng liên tiếp!', 'Luôn bắt buộc đính kèm KTC Wilson cho mọi bảng kết quả theo nhóm phụ.', 'Phân biệt “chưa đủ mẫu để duyệt” với “mô hình tồi”.', 'Báo cáo KTC Wilson trên từng nhóm thiểu số là tiêu chuẩn đạo đức và kỹ thuật trong kiểm định AI y tế.'])
        ]
      };
    }
  },
  {
    id: '6.3-S3-b', level: 'S3', transfer: true, context: 'tỷ lệ mẫu có SE cực nhỏ nhưng lấy mẫu lệch miền người dùng', structure: 'precision-vs-representativeness-prop', skills: ['ci-claims-threshold', 'prop-se-formula', 'wald-at-boundary'],
    sample: { pSample: 80, n: 1600, pTrue: 62 },
    draw: drawFrom({ pSample: [80, 85], n: [1600, 2500], pTrue: [60, 62] }),
    valid: () => true,
    build: ({ pSample, n, pTrue }) => {
      const p = pSample / 100; const me = Z95 * Math.sqrt(p * (1 - p) / n);
      return {
        prompt: `${DATA}Khảo sát trực tuyến n = ${n} sinh viên chỉ trong một câu lạc bộ công nghệ thu được p̂ = ${pSample}% ủng hộ. Nhóm tính đúng KTC 95% rất hẹp [${pc(p - me, 2)}; ${pc(p + me, 2)}], trong khi tỷ lệ toàn trường thật là ${pTrue}%.`,
        fig: I([[p - me, p + me, `KTC 95% trên mẫu lệch (n=${n})`, p]], [[pTrue / 100, `Toàn trường thật ${pTrue}%`]], 'Tỷ lệ ủng hộ'),
        steps: [
          numQ('me', 'K', 'Sai số biên ngẫu nhiên ME = 1,96·√[p̂(1−p̂)/n] của khảo sát này hẹp tới mức bao nhiêu?', me, '0', 'Tính 1,96 × √[p̂(1 − p̂) / n].',
            [`p̂ = ${num(p, 2)}, n = ${n}.`, 'Đoạn KTC rất ngắn.', 'ME = 1,96·√[p̂(1−p̂)/n].', `=${n4(me)} (chỉ ±${pc(me, 2)})`, 'Rất hẹp nhưng nằm xa vạch toàn trường thật!'],
            { pct: true, tol: 0.001, wrongs: [['prop-se-formula', Math.sqrt(p * (1 - p) / n), 'Quên nhân 1,96', 'Phải nhân SE với 1,96.']] }),
          pickQ('why', 'T', `Tại sao một KTC “95% tin cậy” tính đúng công thức và có n = ${n} rất lớn lại bỏ lọt hoàn toàn giá trị thật ${pTrue}% của toàn trường?`, [
            ['Vì công thức KTC chỉ đo sai số lấy mẫu ngẫu nhiên quanh tổng thể ĐƯỢC LẤY MẪU (CLB công nghệ), hoàn toàn không tính đến thiên lệch chọn mẫu so với toàn trường!', null, 'Đúng: KTC hẹp trên mẫu chệch là nguy hiểm nhất vì tạo cảm giác chắc chắn giả tạo!'],
            ['Vì lẽ ra phải dùng Wilson thay cho Wald ở n = 1.600', 'wald-at-boundary', 'Ở n = 1.600 và p̂ = 0,8, Wilson và Wald trùng nhau tới chữ số thứ tư!'],
            ['Do rơi vào 5% kém may mắn của quy trình ngẫu nhiên', 'ci-claims-threshold', 'Khoảng cách ~18 điểm % lớn gấp gần 10 lần ME — đây là chệch hệ thống, không phải ngẫu nhiên 5%!']
          ], '0 v0', 'Khoảng tin cậy ngắn ngủn nằm cách rất xa vạch thật nói lên điều gì?',
          [`ME chỉ ±${pc(me, 2)} nhưng tâm lệch tới ${pSample - pTrue}%.`, 'Khoảng cách lớn giữa đoạn KTC và vạch toàn trường.', 'Mọi KTC (kể cả Wald, Wilson hay Clopper–Pearson) đều giả định mẫu đại diện ngẫu nhiên i.i.d. cho tổng thể mục tiêu.', 'Khi mẫu lớn mà chệch, KTC co cực hẹp quanh giá trị sai → gần như 0% cơ hội chứa tham số thật!', 'Đây gọi là “nghịch lý dữ liệu lớn” (Big Data Paradox).', 'Luôn kiểm tra cách thu mẫu (Bài 5.1) trước khi đọc độ rộng KTC (Bài 6.3).', 'Khoảng tin cậy chỉ trung thực bằng chính chất lượng đại diện của dữ liệu đầu vào.'])
        ]
      };
    }
  },
  {
    id: '6.3-S3-c', level: 'S3', transfer: true, context: 'tại sao SE của tỷ lệ đạt cực đại tại p̂ = 0,50', structure: 'max-se-at-half-ci', skills: ['prop-se-formula', 'wald-at-boundary', 'ci-claims-threshold'],
    sample: { n: 400 },
    draw: drawFrom({ n: [100, 400, 900] }),
    valid: () => true,
    build: ({ n }) => {
      const me50 = Z95 * Math.sqrt(0.25 / n);
      const me10 = Z95 * Math.sqrt(0.09 / n);
      return {
        prompt: `${DATA}Trên cùng cỡ mẫu n = ${n} người độc lập, Khảo sát A thu được p̂_A = 0,50; Khảo sát B thu được p̂_B = 0,90. So sánh sai số biên 95% của hai khảo sát.`,
        fig: B([['ME khi p̂ = 0,50', me50], ['ME khi p̂ = 0,90', me10, true]]),
        steps: [
          numQ('me90', 'K', `Sai số biên ME 95% của Khảo sát B (p̂ = 0,90, n = ${n}) bằng bao nhiêu?`, me10, '1', 'Tính 1,96 × √(0,9 × 0,1 / n).',
            [`0,9 × 0,1 = 0,09; √(0,09/${n}) = ${n4(0.3 / Math.sqrt(n))}.`, 'Thanh thứ hai.', 'ME = 1,96 × 0,3 / √n.', `=${n4(me10)}`, `Nhỏ hơn ME ở p̂ = 0,50 (${n4(me50)}).`],
            { pct: true, tol: 0.001, wrongs: [['prop-se-formula', me50, 'Dùng luôn 0,25 của p̂ = 0,50', 'Ở đây đã biết p̂ = 0,90 từ mẫu nên p̂(1−p̂) = 0,09.'], ['prop-se-formula', Z95 * 0.09 / n, 'Quên lấy căn bậc hai', 'Phải lấy căn của 0,09/n.']] }),
          pickQ('max', 'C', `Các bản tin thăm dò dư luận hay ghi chung một câu “sai số biên tối đa của khảo sát n = ${n} người là ±${pc(me50, 1)}”. Con số tối đa này được tính từ đâu?`, [
            ['Tính tại trường hợp bất định lớn nhất p = 0,50 (vì √[p(1−p)] ≤ 0,5 với mọi p ∈ [0; 1]), nên mọi câu hỏi trong bảng khảo sát đều có sai số biên không vượt mức này', null, 'Đúng: cận trên bảo thủ 0,98/√n đúng cho mọi tỷ lệ p trên cùng cỡ mẫu n!'],
            ['Vì mọi câu hỏi khảo sát đều có kết quả đúng 50%', 'ci-claims-threshold', 'Các câu hỏi có p̂ khác 50% sẽ có sai số biên thực tế còn nhỏ hơn mức tối đa đó.'],
            ['Vì gần biên 0 hoặc 1 thì sai số biên lớn hơn ở 0,5', 'wald-at-boundary', 'Ngược lại: p(1−p) nhỏ dần khi tiến về 0 hoặc 1 (nhưng nhớ kiểm x ≥ 5, n−x ≥ 5).']
          ], '0 1', 'So tích 0,5×0,5 = 0,25 với 0,9×0,1 = 0,09.',
          [`ME(0,5) = ${pc(me50, 2)} > ME(0,9) = ${pc(me10, 2)}.`, 'Hai thanh.', 'max p(1−p) = 0,25 là cầu nối trực tiếp sang bài 6.5 (tính cỡ mẫu khi chưa biết p)!', 'Công thức nhẩm nhanh cực hữu ích: ME 95% tối đa ≈ 1 / √n (ví dụ n = 400 → ±5%; n = 1.000 → ±3,1%).', 'Vẫn lưu ý câu nói đó chỉ bao gồm sai số lấy mẫu ngẫu nhiên.', 'Kiểm với n = 100 → ±9,8% ≈ ±10%.', 'Nắm bất đẳng thức p(1−p) ≤ 0,25 giúp bạn nhẩm ngay biên sai số của mọi cuộc khảo sát đọc trên báo trong 2 giây.'])
        ]
      };
    }
  },
  {
    id: '6.3-F-a', level: 'F', context: 'tính tỷ lệ mẫu và sai số chuẩn cơ bản', structure: 'base-prop-se', skills: ['prop-se-formula', 'unsure'],
    sample: { x: 64, n: 100 },
    draw: drawFrom({ x: [36, 64, 80], n: [100, 400] }),
    valid: ({ x, n }) => { const p = x / n; return apart([Math.sqrt(p * (1 - p) / n), p * (1 - p) / n, p], 0.01); },
    build: ({ x, n }) => {
      const p = x / n; const se = Math.sqrt(p * (1 - p) / n);
      return {
        prompt: `${DATA}Mẫu độc lập n = ${n} quan sát có x = ${x} lần thành công (p̂ = ${num(p, 2)}).`,
        fig: F([['p̂(1 − p̂)', `${num(p, 2)}×${num(1 - p, 2)} =${num(p * (1 - p), 4)}`], ['SE = √[p̂(1−p̂)/n]', `=${n4(se)}`]]),
        steps: [numQ('se', 'K', 'Sai số chuẩn SE(p̂) bằng bao nhiêu?', se, '0 1', 'Chia p̂(1 − p̂) cho n rồi lấy căn bậc hai.',
          [`p̂ = ${num(p, 2)}, n = ${n}.`, 'Hai ô.', 'SE = √[p̂(1−p̂)/n].', `=${n4(se)}`, 'Đặt p̂ ở dạng thập phân rồi mới tính.', 'Luôn đổi tỷ lệ phần trăm về số thập phân trong [0; 1] và lấy căn bậc hai ở bước cuối.'],
          { tol: 0.001, wrongs: [['prop-se-formula', p * (1 - p) / n, 'Quên lấy căn bậc hai', 'Phải lấy căn bậc hai của phương sai.']] })]
      };
    }
  },
  {
    id: '6.3-F-b', level: 'F', context: 'kiểm tra nhanh điều kiện x ≥ 5 và n − x ≥ 5', structure: 'base-min-count', skills: ['wald-at-boundary', 'unsure'],
    sample: { x: 47, n: 50 },
    draw: drawFrom({ x: [2, 3, 47, 48], n: [50] }),
    valid: () => true,
    build: ({ x, n }) => {
      const failCount = Math.min(x, n - x);
      return {
        prompt: `${DATA}Thử nghiệm n = ${n} mẫu thấy x = ${x} mẫu đạt và ${n - x} mẫu không đạt.`,
        fig: F([['Số đạt x', x], ['Số không đạt n − x', n - x], ['min(x, n − x)', `=${failCount} (< 5 → dùng Wilson)`]]),
        steps: [numQ('m', 'K', 'Số đếm nhỏ hơn trong hai nhóm đạt / không đạt là bao nhiêu?', failCount, '0 1 2', 'Tìm min(x, n − x).',
          [`x = ${x}, n − x = ${n - x}.`, 'Cả ba ô.', 'min(x, n − x).', `${failCount}`, 'Vì < 5 nên không đủ điều kiện dùng Wald!', 'Phải kiểm tra cả hai đầu x và n − x đều từ 5 trở lên trước khi dùng KTC Wald.'],
          { wrongs: [['wald-at-boundary', n, `Trả lời cỡ mẫu n = ${n}`, 'Phải kiểm số đếm nhỏ nhất giữa hai nhóm kết quả.']] })]
      };
    }
  },
  {
    id: '6.3-F-c', level: 'F', context: 'tính xác suất vẫn thấy 0 lỗi trên mẫu nhỏ dù lỗi thật tồn tại', structure: 'base-zero-chance', skills: ['zero-means-impossible', 'unsure'],
    sample: { p: 10, n: 10 },
    draw: drawFrom({ p: [10, 20], n: [5, 10] }),
    valid: () => true,
    build: ({ p, n }) => {
      const pr = p / 100; const pZero = (1 - pr) ** n;
      return {
        prompt: `${DATA}Giả sử tỷ lệ lỗi thật của lô là p = ${p}%. Ta chỉ kiểm ngẫu nhiên độc lập n = ${n} sản phẩm.`,
        fig: F([['Tỷ lệ lỗi thật p', `${p}% (khác 0)`], [`P(cả ${n} cái đều không lỗi) = (1−p)^${n}`, `=${n4(pZero)}`]]),
        steps: [numQ('pz', 'K', `Xác suất mẫu ${n} sản phẩm tình cờ KHÔNG gặp cái lỗi nào (x = 0) là bao nhiêu?`, pZero, '0 1', 'Tính (1 − p)ⁿ.',
          [`1 − p = ${num(1 - pr, 2)}, n = ${n}.`, 'Hai ô.', 'P(X = 0) = (1 − p)ⁿ.', `${num(1 - pr, 2)}^${n} = ${n4(pZero)}`, 'Khá lớn! Dễ dàng thấy 0 lỗi dù lô có tới 10–20% lỗi!', 'Chính vì (1 − p)ⁿ còn khá lớn ở mẫu nhỏ nên quan sát x = 0 không bao giờ chứng minh được p = 0.'],
          { pct: true, tol: 0.002, wrongs: [['zero-means-impossible', 0, 'Cho rằng có lỗi thật thì không thể ra x = 0', 'Mẫu nhỏ hoàn toàn có khả năng bỏ lọt toàn bộ lỗi!']] })]
      };
    }
  }
];
export default templates;

export const contrasts = {
  'wald-at-boundary': {
    title: 'Wald (đối xứng, hỏng ở biên) vs Wilson (an toàn trên mọi [0; 1])', cases: [
      { name: 'Wald tại 8/10 hoặc 0/10', fig: F([['8/10 → [0,55; 1,05] (vượt 1!)', '0/10 → [0; 0] (độ rộng 0!)']]), hl: '0', text: 'Vi phạm điều kiện x ≥ 5 và n − x ≥ 5.' },
      { name: 'Wilson tại 8/10 và 0/10', fig: F([['8/10 → [0,49; 0,94]', '0/10 → [0,00; 0,28]']]), hl: '0', text: 'Bất đối xứng hợp lý, luôn nằm trong [0; 1].' }],
    ask: 'Cả số thành công x lẫn số thất bại (n − x) có đều từ 5 trở lên không?'
  },
  'zero-means-impossible': {
    title: 'Quan sát 0 lỗi (p̂ = 0) ≠ Tỷ lệ thật bằng 0 (p = 0)', cases: [
      { name: 'Mẫu nhỏ 0/10 lỗi', fig: F([['KTC Wilson 95%', '[0%; 27,8%]']]), hl: '0', text: 'Tỷ lệ lỗi thật 15–20% vẫn rất dễ cho 0/10.' },
      { name: 'Mẫu lớn 0/400 lỗi', fig: F([['KTC Wilson 95%', '[0%; 0,95%]']]), hl: '0', text: 'Cận trên rủi ro mới hạ xuống dưới 1%.' }],
    ask: 'Cỡ mẫu n lớn bao nhiêu mà dám kết luận rủi ro gần 0?'
  },
  'prop-se-formula': {
    title: 'Dùng số thập phân p̂ ∈ [0; 1] và nhớ lấy căn SE', cases: [
      { name: 'Sai đơn vị / thiếu căn', fig: F([['70 × 30 / 100 = 21', 'Hoặc 0,21/100 = 0,0021']]), hl: '0', text: 'Sai hàng chục hoặc hàng trăm lần.' },
      { name: 'Đúng chuẩn', fig: F([['√(0,70 × 0,30 / 100)', 'SE = 0,0458 (4,58%)']]), hl: '0', text: 'Cộng trừ cùng thang đo với p̂ = 0,70.' }],
    ask: 'Bạn đã đổi p̂ về dạng thập phân 0,xx và lấy căn bậc hai chưa?'
  }
};
contrasts['ci-claims-threshold'] = contrasts['zero-means-impossible'];
contrasts.default = contrasts['wald-at-boundary'];
