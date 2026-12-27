/** Bài 7.2 · Kiểm định t một trung bình: SE = s/√n, thống kê t, df = n − 1, chốt hướng đuôi trước và ý nghĩa thực tiễn. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { D, F, T } from '../../visual-lens/examples.js';
import { studentTCDF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'wrong-se-sqrt-n': { dim: 'K', label: 'Quên chia s cho √n (dùng thẳng s hoặc chia nhầm cho n thay vì √n) khi tính SE' },
  'pick-tail-after-data': { dim: 'T', label: 'Đợi thấy dấu của x̄ − μ₀ mới chọn H₁ một phía, hoặc chọn sai hướng đuôi' },
  'stat-vs-practical': { dim: 'C', label: 'Đồng nhất p < α (ý nghĩa thống kê) với chênh lệch đủ lớn đáng sửa trong thực tế' },
  'nonreject-proves-h0': { dim: 'T', label: 'Nghĩ không bác bỏ H₀ đồng nghĩa máy/mô hình đã đạt đúng chuẩn μ₀' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '7.2-S1-a', level: 'S1', context: 'cân mẫu bao bì 16–25 gói với x̄ < μ₀ kiểm định thiếu khối lượng', structure: 'one-mean-left-tail', skills: ['wrong-se-sqrt-n', 'pick-tail-after-data'],
    sample: { mu0: 250, xbar: 246, s: 8, n: 16 },
    draw: drawFrom({ mu0: [250, 500], xbar: [246, 245, 496], s: [6, 8, 10], n: [16, 25] }),
    valid: ({ mu0, xbar, s, n }) => {
      const se = s / Math.sqrt(n); const t = (xbar - mu0) / se;
      return xbar < mu0 && mu0 - xbar <= 12 && apart([se, s, s / n, t, (xbar - mu0) / s], 0.25);
    },
    build: ({ mu0, xbar, s, n }) => {
      const se = s / Math.sqrt(n); const t = (xbar - mu0) / se; const df = n - 1;
      return {
        prompt: `${DATA}Cam kết H₀: μ ≥ ${mu0} g; nghi máy đóng thiếu nên đặt H₁: μ < ${mu0} g (α = 0,05). Cân ${n} gói độc lập: x̄ = ${xbar} g, s = ${s} g.`,
        fig: T(['n', 'μ₀', 'x̄', 's', 'SE = s/√n', 't'], [[String(n), String(mu0), String(xbar), String(s), `=${num(se, 3)}`, `=${num(t, 3)}`]]),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn của trung bình mẫu SE = s/√n bằng bao nhiêu (gam)?', se, '0.4', 'Chia s cho căn bậc hai của n.',
            [`s = ${s} g, n = ${n}.`, 'Cột SE.', `SE = ${s}/√${n}.`, `${s}/${Math.sqrt(n)} = ${num(se, 3)} g.`, 'Nhỏ hơn s vì đây là độ tản của trung bình mẫu.'],
            { unit: 'g', tol: 1e-3, wrongs: [['wrong-se-sqrt-n', s, 'Dùng luôn s mà không chia √n', 's đo độ tản từng gói; trung bình n gói có sai số chuẩn s/√n.'], ['wrong-se-sqrt-n', s / n, 'Chia s cho n thay vì √n', 'Mẫu số của SE là √n, không phải n!']] }),
          numQ('t', 'K', 'Thống kê kiểm định t = (x̄ − μ₀)/SE bằng bao nhiêu?', t, '0.5', 'Lấy x̄ trừ μ₀ rồi chia cho SE vừa tính.',
            [`x̄ = ${xbar}, μ₀ = ${mu0}, SE = ${num(se, 3)}.`, 'Cột t.', `t = (${xbar} − ${mu0}) / ${num(se, 3)}.`, `= ${num(t, 3)}.`, `Âm vì x̄ thấp hơn ${mu0} đúng hướng H₁: μ < ${mu0}.`],
            { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Chia cho s thay vì SE', 'Phải chuẩn hóa theo sai số chuẩn SE = s/√n.']] }),
          pickQ('tail', 'T', 'Hướng kiểm định H₁: μ < μ₀ ở trên phải được chốt vào lúc nào?', [
            ['Chốt từ giả thiết kỹ thuật TRƯỚC KHI xem số liệu cân đo', null, 'Đúng: đổi hướng hoặc chuyển hai phía ↔ một phía sau khi nhìn số làm sai α thực tế.'],
            ['Xem x̄ < μ₀ hay > μ₀ rồi mới chọn đuôi nhỏ hơn hoặc lớn hơn', 'pick-tail-after-data', 'Nhìn dấu hiệu mẫu rồi mới chọn đuôi thực chất là kiểm định hai phía nhưng dùng ngưỡng một phía (gấp đôi α!).'],
            ['Chỉ cần có p < 0,05 là chắc chắn máy hỏng nặng phải dừng dây chuyền ngay', 'stat-vs-practical', 'Chưa đánh giá chênh thực tế (ví dụ 4 g là đáng sửa hay nằm trong dung sai).']
          ], '0.2 0.5', 'Nghĩ đến nguyên tắc thiết kế thí nghiệm trước khi thu dữ liệu.',
          ['Đã đặt H₁: μ < μ₀ trước.', 'Hai cột x̄ và t.', 'Hướng H₁ dựa trên câu hỏi trước khi đo.', 'Chọn đuôi theo dấu x̄ − μ₀ tăng oan gấp đôi xác suất sai lầm loại I.', 'Nếu không biết trước lệch hướng nào, dùng H₁ hai phía μ ≠ μ₀.', 'Kiểm lại thời điểm đặt H₁.', 'Trong kiểm định trung bình, công thức tính t chỉ là một nửa; nửa còn lại là chốt hướng H₁ từ trước.'])
        ]
      };
    }
  },
  {
    id: '7.2-S1-b', level: 'S1', context: 'cỡ mẫu rất lớn khiến chênh 0,12 g cũng cho p < 0,05 nhưng thực tiễn nhỏ', structure: 'statistical-vs-practical', skills: ['stat-vs-practical', 'wrong-se-sqrt-n'],
    sample: { s: 1.2, n: 400, diffPct: 15 },
    draw: drawFrom({ s: [1.2, 1.6], n: [400, 900], diffPct: [15, 20] }),
    valid: ({ s, n, diffPct }) => {
      const se = s / Math.sqrt(n); const t = -(diffPct / 100) / se;
      return Math.abs(t) >= 2.2 && apart([se, s, s / n, t], 0.05);
    },
    build: ({ s, n, diffPct }) => {
      const mu0 = 250; const diff = diffPct / 100; const xbar = Number((mu0 - diff).toFixed(2));
      const se = s / Math.sqrt(n); const t = (xbar - mu0) / se;
      return {
        prompt: `${DATA}Gói 250 g: khi tăng cỡ mẫu lên n = ${n}, đo được x̄ = ${num(xbar, 2)} g (lệch chỉ ${num(diff, 2)} g so với ${mu0} g), s = ${num(s, 1)} g.`,
        fig: D('t', [n - 1], `phân phối t, df = ${n - 1}`),
        steps: [
          numQ('se', 'K', 'Tính SE = s/√n khi n = ' + n + '.', se, '-2:0', 'n lớn kéo √n lên cao làm SE rất nhỏ.',
            [`s = ${num(s, 1)}, n = ${n}.`, 'Trục chuẩn hóa t.', `SE = ${num(s, 1)}/√${n}.`, `=${num(se, 4)} g.`, 'SE càng nhỏ thì chênh lệch nhỏ càng cho |t| lớn.'],
            { unit: 'g', tol: 1e-4, wrongs: [['wrong-se-sqrt-n', s, 'Không chia √n', `Trung bình ${n} gói dao động nhỏ hơn rất nhiều so với s từng gói.`], ['wrong-se-sqrt-n', s / n, 'Chia cho n', 'Chia √n mới đúng độ lệch chuẩn trung bình.']] }),
          numQ('t', 'K', 'Thống kê t bằng bao nhiêu?', t, ':-2', 'Chia hiệu x̄ − 250 cho SE vừa tính.',
            [`x̄ − μ₀ = −${num(diff, 2)}, SE = ${num(se, 4)}.`, 'Vị trí trên đuôi trái.', `t = −${num(diff, 2)}/${num(se, 4)}.`, `=${num(t, 2)}.`, '|t| > 2 khiến p-value rất nhỏ.'],
            { tol: 1e-2, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Chia cho s', 'Quên chia SE nên đánh giá thấp |t|.']] }),
          pickQ('practical', 'C', `|t| lớn (p < 0,01) nhưng trung bình chỉ hụt ${num(diff, 2)} g trên gói 250 g (< 0,1%). Kết luận nào hợp lý?`, [
            ['Có ý nghĩa thống kê (n lớn đủ phát hiện lệch rất nhỏ) nhưng gần như không đáng kể về mặt thực tiễn/vận hành', null, 'Chuẩn xác: tách bạch bằng chứng khác 0 với độ lớn thực tế của hiệu ứng.'],
            ['Bắt buộc dừng ngay nhà máy vì p < 0,01 nghĩa là máy hỏng cực kỳ nghiêm trọng', 'stat-vs-practical', 'p rất nhỏ có thể chỉ do n rất lớn làm SE bé tí, KHÔNG đo độ lớn hiệu ứng!'],
            ['Không thể có ý nghĩa thống kê nếu chênh chỉ 0,15 g', 'stat-vs-practical', 'Cỡ mẫu hàng trăm/nghìn gói dư sức biến độ lệch nhỏ thành p < 0,01.']
          ], ':-2', 'Phân biệt "khác 0 với độ tin cậy cao" và "khác đủ nhiều để bận tâm".',
          [`|t| > 2 nhưng |x̄ − μ₀| = ${num(diff, 2)} g.`, 'Đuôi phân phối t.', 'Khi n → ∞, mọi sai khác nhỏ hơn hạt bụi đều cho p → 0.', 'Tác dụng 0,1 giây tiết kiệm điện liệu có bõ chi phí thay toàn bộ server?', 'Cần báo thêm KTC cho μ − μ₀ và so với ngưỡng dung sai kỹ thuật.', 'Kiểm lại hai vế thống kê vs thực tiễn.', 'Luôn hỏi hai câu: p có nhỏ không, và KTC của chênh lệch có đủ lớn để hành động không?'])
        ]
      };
    }
  },
  {
    id: '7.2-S1-c', level: 'S1', context: 'tìm bậc tự do df và vùng đuôi p-value từ t quan sát', structure: 'df-and-t-pval', skills: ['wrong-se-sqrt-n', 'nonreject-proves-h0'],
    sample: { n: 16, s: 0.8, k: 1 },
    draw: drawFrom({ n: [9, 16, 25], s: [0.8, 1.2, 1.6], k: [1, 2] }),
    valid: ({ n, s, k }) => apart([n - 1, n, s / Math.sqrt(n), s], 0.1),
    build: ({ n, s, k }) => {
      const mu0 = 250; const se = s / Math.sqrt(n); const xbar = mu0 + k * se * 0.5;
      const t = (xbar - mu0) / se; const df = n - 1;
      const pTwo = 2 * (1 - studentTCDF(Math.abs(t), df));
      return {
        prompt: `${DATA}Kiểm định hai phía H₀: μ = ${mu0}, H₁: μ ≠ ${mu0} (α = 0,05) trên n = ${n} gói: x̄ = ${num(xbar, 4)}, s = ${num(s, 3)}.`,
        fig: T(['n', 'df = n − 1', 't', 'p hai phía'], [[String(n), `=${df}`, `=${num(t, 3)}`, `=${num(pTwo, 4)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df của kiểm định t một mẫu này là bao nhiêu?', df, '0.1', 'Ước lượng mất 1 bậc tự do vì tính x̄ để thay μ trong công thức s.',
            [`Cỡ mẫu n = ${n}.`, 'Cột df.', 'df = n − 1.', `${n} − 1 = ${df}.`, 'Tra phân phối Student-t tương ứng df.'],
            { wrongs: [['wrong-se-sqrt-n', n, 'Lấy luôn n', 'Do phải ước lượng μ bằng x̄ trước khi tính s, phân phối t mất 1 bậc tự do: df = n − 1.'], ['wrong-se-sqrt-n', n - 2, 'Trừ 2', 'Hồi quy mới là n − 2; t một trung bình dùng n − 1.']] }),
          numQ('t', 'K', 'Tính giá trị thống kê t.', t, '0.2', 't = (x̄ − μ₀) / (s/√n).',
            [`SE = ${num(se, 4)}.`, 'Cột t.', `(x̄ − ${mu0})/SE.`, `${num(t, 3)}.`, 'Vì |t| ≤ 1 nên p-value hai phía rất lớn (> 0,3).'],
            { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Quên chia √n trong SE', 'Phải dùng SE = s/√n ở mẫu số.']] }),
          pickQ('conclude', 'T', `Với p hai phía ≈ ${num(pTwo, 3)} > 0,05, kết luận nào ĐÚNG?`, [
            ['Chưa đủ bằng chứng bác bỏ H₀; không kết luận rằng μ bằng chính xác 250', null, 'Đúng: không bác bỏ khác chứng minh bằng đúng.'],
            [`Đã chứng minh được μ = ${mu0} g đúng tuyệt đối`, 'nonreject-proves-h0', 'Với mẫu nhỏ hoặc chênh nhỏ, chưa bác bỏ H₀ chỉ nghĩa là dữ liệu vẫn tương thích với μ₀, không phải bằng chứng μ = μ₀.'],
            ['Đổi sang kiểm định một phía phải để hạ p xuống một nửa', 'pick-tail-after-data', 'Không đổi H₁ sau khi thấy x̄ > μ₀!']
          ], '0.3', 'Chú ý p > 0,05 và quy tắc không đổi H₁.',
          [`t = ${num(t, 2)}, p = ${num(pTwo, 3)} > 0,05.`, 'Cột p.', 'Không bác bỏ ≠ chứng minh.', 'Nếu mẫu n = 1000, vẫn sai số đó có thể cho p < 0,05.', 'Báo cáo KTC sẽ minh bạch hơn nhiều.', 'Kiểm lại dấu so sánh.', 'Thống kê không bao giờ “chứng minh H₀ đúng”; nó chỉ đo độ mâu thuẫn với H₀.'])
        ]
      };
    }
  },
  {
    id: '7.2-S2-a', level: 'S2', context: 'tính p-value đuôi phải của phân phối t một mẫu', structure: 'one-mean-right-pval', skills: ['wrong-se-sqrt-n', 'pick-tail-after-data'],
    sample: { mu0: 50, s: 6, n: 16, mult: 2 },
    draw: drawFrom({ mu0: [50, 100], s: [6, 8], n: [9, 16, 25], mult: [2, 2.5] }),
    valid: ({ s, n, mult }) => apart([s / Math.sqrt(n), s, mult, mult / Math.sqrt(n)], 0.15),
    build: ({ mu0, s, n, mult }) => {
      const se = s / Math.sqrt(n); const xbar = mu0 + mult * se; const df = n - 1;
      const pRight = 1 - studentTCDF(mult, df);
      return {
        prompt: `${DATA}Độ trễ cũ μ₀ = ${mu0} ms; nghi mạng chậm lên nên chốt trước H₁: μ > ${mu0} ms (α = 0,05). Đo n = ${n} lần: x̄ = ${num(xbar, 2)} ms, s = ${s} ms.`,
        fig: D('t', [df], `phân phối t, df = ${df}`),
        steps: [
          numQ('t', 'K', 'Thống kê kiểm định t bằng bao nhiêu?', mult, `0:${num(mult, 2)}`, 'Tính SE = s/√n trước rồi chia (x̄ − μ₀) cho SE.',
            [`SE = ${s}/√${n} = ${num(se, 3)}.`, 'Khoảng 0 đến t.', `t = (${num(xbar, 2)} − ${mu0})/${num(se, 3)}.`, `= ${num(mult, 3)}.`, 'Dương theo đúng hướng H₁: μ > μ₀.'],
            { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Chia (x̄ − μ₀) cho s thay vì SE', 'Phải chia cho s/√n!']] }),
          numQ('pval', 'K', `Với df = ${df} và H₁: μ > ${mu0}, tính p-value đuôi phải.`, pRight, `${num(mult, 2)}:`, 'p-value một phía phải = P(T ≥ t | df).',
            [`t = ${num(mult, 2)}, df = ${df}.`, 'Phần đuôi phải.', `1 − CDF_t(${num(mult, 2)}; df=${df}).`, `≈ ${num(pRight, 4)}.`, 'Nhỏ hơn 0,05 nên bác bỏ H₀.', 'Kiểm định một phía chỉ gom phần đuôi đúng hướng đã chọn trước.'],
            { pct: false, tol: 1e-3, wrongs: [['pick-tail-after-data', 2 * pRight, 'Nhân đôi thành p hai phía', 'H₁: μ > μ₀ đã chốt một phía phải từ trước nên không nhân đôi.'], ['pick-tail-after-data', 1 - pRight, 'Lấy đuôi trái P(T ≤ t)', 'H₁ là lớn hơn (>) nên lấy đuôi bên PHẢI.']] })
        ]
      };
    }
  },
  {
    id: '7.2-S2-b', level: 'S2', context: 'giải lại trực tiếp từ giá trị t âm trên dữ liệu n = 25', structure: 'negative-t-interpret', skills: ['pick-tail-after-data', 'nonreject-proves-h0'],
    sample: { mu0: 100, xbar: 98, s: 5, n: 25 },
    draw: drawFrom({ s: [5, 10], n: [25, 36] }),
    valid: ({ s, n }) => apart([s / Math.sqrt(n), s, 2 * (1 - studentTCDF(2, n - 1)), 1 - studentTCDF(2, n - 1)], 0.02),
    build: ({ s, n }) => {
      const se = s / Math.sqrt(n); const mu0 = 100; const xbar = mu0 - 2 * se; const df = n - 1;
      const pOne = 1 - studentTCDF(2, df); const pTwo = 2 * pOne;
      return {
        prompt: `${DATA}Thử nghiệm hai phía H₀: μ = ${mu0}, H₁: μ ≠ ${mu0} (α = 0,05). Thu được n = ${n}, x̄ = ${num(xbar, 2)}, s = ${s} ⇒ t = −2,00 (df = ${df}).`,
        fig: D('t', [df], `t = −2,00 hai phía, df = ${df}`),
        steps: [
          numQ('pval', 'K', 'Vì H₁ là HAI PHÍA (μ ≠ μ₀), tính p-value tổng cộng ở hai đuôi.', pTwo, ':-2 2:', 'Hai phía phải cộng cả hai đuôi |T| ≥ 2.',
            [`df = ${df}, |t| = 2.`, 'Hai đuôi ngoài ±2.', `2 · P(T ≥ 2 | df = ${df}).`, `≈ ${num(pTwo, 4)}.`, 'Gấp đôi một phía.'],
            { pct: false, tol: 1e-3, wrongs: [['pick-tail-after-data', pOne, 'Chỉ lấy một đuôi trái P(T ≤ −2)', 'Đã chọn H₁ hai phía trước khi đo thì phải tính CẢ HAI ĐUÔI! Ngược lại là gian lận cắt đôi p-value.']] }),
          pickQ('whyTwo', 'T', 'Một bạn bảo: "Thấy x̄ < 100 rồi, đổi H₁ thành μ < 100 để p giảm còn một nửa cho dễ qua 0,05." Đúng không?', [
            ['Sai: đổi H₁ sang một phía sau khi thấy dữ liệu biến mức ý nghĩa thực từ 0,05 thành 0,10', null, 'Đúng bản chất: không bao giờ đổi hướng H₁ dựa vào dấu mẫu.'],
            ['Đúng vì kiểm định một phía luôn nhạy hơn', 'pick-tail-after-data', 'Độ nhạy hợp lệ chỉ có khi giả thuyết hướng được cố định TRƯỚC khi xem dữ liệu.'],
            ['Nếu giữ hai phía và p > 0,05 thì suy ra μ chắc chắn = 100', 'nonreject-proves-h0', 'Không bác bỏ ≠ chứng minh μ = 100.']
          ], ':-2 2:', 'Xét tính hợp lệ của việc thay giả thuyết sau khi thấy số liệu.',
          ['Đã thấy t = −2 trước khi đòi sửa H₁.', 'Hai đuôi đối xứng.', 'Quyết định mô hình không chạy theo dữ liệu vừa đo.', 'Nếu x̄ dương bạn lại chọn >, âm chọn < thì vùng bác bỏ là cả hai đuôi 2×0,05 = 0,10!', 'Gọi đó là HARKing / chọn đuôi hậu kiểm.', 'Kiểm lại nguyên tắc preregistration.', 'Trong thực tế công nghiệp, luôn khóa H₁ trước khi kéo dữ liệu thử nghiệm.'])
        ]
      };
    }
  },
  {
    id: '7.2-S2-c', level: 'S2', context: 'cân bằng thống kê và biên độ hiệu ứng khi so sánh KTC 95%', structure: 't-vs-ci-duality', skills: ['stat-vs-practical', 'wrong-se-sqrt-n'],
    sample: { mu0: 250, xbar: 247, s: 6, n: 16 },
    draw: drawFrom({ s: [4, 6], n: [16, 25] }),
    valid: ({ s, n }) => apart([s / Math.sqrt(n), s, -2], 0.2),
    build: ({ s, n }) => {
      const se = s / Math.sqrt(n); const mu0 = 250; const xbar = mu0 - 2 * se; const df = n - 1;
      return {
        prompt: `${DATA}Cân ${n} sản phẩm chuẩn 250 g thu được x̄ = ${num(xbar, 2)} g, s = ${s} g (t = −2,0). Nhóm vận hành cần quyết định có chỉnh máy đóng gói hay không.`,
        fig: T(['Mốc', 'Giá trị'], [['μ₀', '250 g'], ['x̄', `${num(xbar, 2)} g`], ['SE = s/√n', `=${num(se, 3)} g`], ['Độ lệch x̄ − μ₀', `=${num(xbar - mu0, 2)} g`]]),
        steps: [
          numQ('se', 'K', 'Tính SE = s/√n (g).', se, 'r2', 'Chia s cho √n.',
            [`s = ${s}, n = ${n}.`, 'Hàng SE.', `${s}/√${n} = ${num(se, 3)}.`, 'Là thước đo 1 bước của phân phối x̄.', 'Nhỏ hơn s = ' + s + '.'],
            { unit: 'g', tol: 1e-3, wrongs: [['wrong-se-sqrt-n', s, 'Lấy s', 's là độ lệch chuẩn một gói; x̄ dùng s/√n.'], ['wrong-se-sqrt-n', s / n, 'Chia n', 'Phải chia √n.']] }),
          pickQ('action', 'C', 'Ngoài giá trị p, cần trình bày thêm gì cho quản lý vận hành quyết định có chỉnh máy hay không?', [
            ['Khoảng tin cậy của μ (hoặc mức hụt trung bình so với 250 g) để đối chiếu với dung sai kỹ thuật thực tế', null, 'Đúng: p cho biết có bằng chứng hụt, KTC cho biết hụt khoảng bao nhiêu gam.'],
            ['Chỉ cần đưa đúng một con số p-value là đủ mọi quyết định sửa máy', 'stat-vs-practical', 'Một số p < 0,05 không phân biệt được hụt 0,1 g với hụt 20 g!'],
            ['Tăng cỡ mẫu thật to cho p thật nhỏ rồi dùng độ lớn p làm mức độ hỏng', 'stat-vs-practical', 'p-value KHÔNG đo kích thước hiệu ứng (effect size).']
          ], 'r2 r3', 'Liên kết kết quả kiểm định với bài toán chi phí sửa máy.',
          [`x̄ − μ₀ = ${num(xbar - mu0, 2)} g.`, 'Hai hàng cuối.', 'Kiểm định kèm ước lượng khoảng là chuẩn báo cáo hiện đại.', 'Chi phí dừng dây chuyền đôi khi lớn hơn mức hụt nhẹ.', 'Luôn hỏi: khoảng tin cậy của chênh lệch có vượt ngưỡng hành động thực tế không?', 'Kiểm lại vai trò KTC.', 'Đừng ra quyết định vận hành chỉ dựa vào ngôi sao * của p < 0,05.'])
        ]
      };
    }
  },
  {
    id: '7.2-S3-a', level: 'S3', context: 'chuyển giao SLA thời gian phản hồi API (H₁: μ > 200 ms)', structure: 'api-sla-t-test', skills: ['wrong-se-sqrt-n', 'pick-tail-after-data'], transfer: true,
    sample: { mu0: 200, s: 12, n: 16, mult: 1.5 },
    draw: drawFrom({ mu0: [200], s: [12, 16], n: [16, 25], mult: [1.5, 2] }),
    valid: ({ s, n, mult }) => apart([s / Math.sqrt(n), s, mult, mult / Math.sqrt(n)], 0.2),
    build: ({ mu0, s, n, mult }) => {
      const se = s / Math.sqrt(n); const xbar = mu0 + mult * se; const df = n - 1;
      const pRight = 1 - studentTCDF(mult, df);
      return {
        prompt: `${DATA}Cam kết SLA độ trễ máy chủ μ ≤ ${mu0} ms; chốt trước H₁: μ > ${mu0} ms (α = 0,05). Đo ${n} request độc lập có x̄ = ${num(xbar, 2)} ms, s = ${s} ms.`,
        fig: D('t', [df], `kiểm định SLA, df = ${df}`),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn SE (ms) của trung bình mẫu là bao nhiêu?', se, '0:1', 'SE = s/√n.',
            [`s = ${s}, n = ${n}.`, 'Thước đo SE.', `${s}/√${n} = ${num(se, 3)} ms.`, 'Cho thấy mức dao động ngẫu nhiên của x̄.', 'Nhỏ hơn s từng request.'],
            { unit: 'ms', tol: 1e-3, wrongs: [['wrong-se-sqrt-n', s, 'Dùng luôn s', 'Phải chia √n.']] }),
          numQ('t', 'K', 'Thống kê t đo trễ vượt chuẩn là bao nhiêu?', mult, `0:${num(mult, 2)}`, '(x̄ − μ₀)/SE.',
            [`(x̄ − 200) = ${num(xbar - mu0, 2)}, SE = ${num(se, 3)}.`, 'Vị trí t.', `${num(mult, 3)}.`, `p đuôi phải ≈ ${num(pRight, 4)}.`, 'So sánh 0,05 để báo vượt SLA.', 'Chốt hướng vượt chuẩn từ đầu giúp quyết định SLA khách quan.'],
            { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Chia s thay vì SE', 'Luôn dùng SE = s/√n.']] })
        ]
      };
    }
  },
  {
    id: '7.2-S3-b', level: 'S3', context: 'chuyển giao kiểm định pin xe điện (n = 9, df = 8)', structure: 'ev-battery-t-test', skills: ['wrong-se-sqrt-n', 'nonreject-proves-h0'], transfer: true,
    sample: { s: 12, n: 9, mult: 1.5 },
    draw: drawFrom({ s: [9, 12, 15], n: [9, 16], mult: [1, 1.5] }),
    valid: ({ s, n, mult }) => apart([s / Math.sqrt(n), s, -mult], 0.2),
    build: ({ s, n, mult }) => {
      const mu0 = 400; const se = s / Math.sqrt(n); const xbar = mu0 - mult * se; const df = n - 1;
      const pLeft = 1 - studentTCDF(mult, df);
      return {
        prompt: `${DATA}Hãng công bố quãng đường pin μ ≥ 400 km (chốt H₁: μ < 400 km, α = 0,05). Thử độc lập ${n} xe: x̄ = ${num(xbar, 2)} km, s = ${s} km.`,
        fig: T(['n', 'df', 'SE', 't'], [[String(n), `=${df}`, `=${num(se, 3)}`, `=${num(-mult, 3)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df cho bảng t là bao nhiêu?', df, '0.1', 'df = n − 1.',
            [`n = ${n}.`, 'Cột df.', `${n} − 1 = ${df}.`, 'df nhỏ làm đuôi t dày hơn chuẩn.', 'Phản ánh độ bất định của s.'],
            { wrongs: [['wrong-se-sqrt-n', n, 'Dùng n', 'Bậc tự do một mẫu là n − 1.']] }),
          numQ('t', 'K', 'Tính thống kê t.', -mult, '0.3', '(x̄ − 400)/(s/√n).',
            [`SE = ${num(se, 3)}.`, 'Cột t.', `${num(-mult, 3)}.`, `p đuôi trái ≈ ${num(pLeft, 4)} (> 0,05).`, 'Với mẫu nhỏ n = ' + n + ', chưa đủ bằng chứng bác bỏ.'],
            { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', (xbar - mu0) / s, 'Chia s thay vì SE', 'Quên chia √n.']] }),
          pickQ('interpret', 'T', `Với p ≈ ${num(pLeft, 3)} > 0,05 và n = ${n} xe, hãng có thể tuyên bố "đã chứng minh pin chạy đủ ≥ 400 km" không?`, [
            ['Không: mẫu nhỏ khiến lực kiểm định yếu; chưa bác bỏ H₀ không chứng minh H₀ đúng', null, 'Chính xác: vắng bằng chứng hụt ≠ chứng minh đạt chuẩn.'],
            ['Có, vì không bác bỏ H₀ nghĩa là H₀ đúng 100%', 'nonreject-proves-h0', 'Ngụy biện "chấp nhận H₀ như chứng lý".'],
            ['Có nếu bỏ bớt xe có kết quả xấu nhất đi', 'pick-tail-after-data', 'Lọc điểm xấu sau khi đo là làm sai lệch dữ liệu nghiêm trọng.']
          ], '0.0 0.3', 'Chú ý cỡ mẫu n và lực phát hiện.',
          ['n nhỏ ⇒ SE lớn ⇒ khó phát hiện hụt thật.', 'Hai cột n và t.', 'Không bác bỏ ≠ khẳng định.', 'Tính thử lực với β: đôi khi β > 50%.', 'Cần thử thêm xe trước khi khẳng định công bố.', 'Kiểm lại logic kiểm định.', 'Trong thử nghiệm kỹ thuật cỡ nhỏ, luôn cảnh giác rủi ro bỏ sót loại II.'])
        ]
      };
    }
  },
  {
    id: '7.2-S3-c', level: 'S3', context: 'chuyển giao pin điện thoại dung lượng cực nhỏ nhưng mẫu n = 400', structure: 'phone-battery-practical', skills: ['stat-vs-practical', 'wrong-se-sqrt-n'], transfer: true,
    sample: { mu0: 5000, diff: 10, s: 80, n: 400 },
    draw: drawFrom({ diff: [8, 10, 12], s: [80], n: [400, 625] }),
    valid: ({ diff, s, n }) => {
      const se = s / Math.sqrt(n); const t = -diff / se;
      return Math.abs(t) >= 2 && apart([se, s, t], 0.2);
    },
    build: ({ diff, s, n }) => {
      const mu0 = 5000; const xbar = mu0 - diff; const se = s / Math.sqrt(n); const t = -diff / se;
      return {
        prompt: `${DATA}Pin chuẩn 5000 mAh: đo n = ${n} viên thu được x̄ = ${xbar} mAh (hụt ${diff} mAh, tức 0,2%), s = ${s} mAh.`,
        fig: F([['Độ lệch x̄ − μ₀', `−${diff} mAh (${num(diff * 100 / mu0, 2)}%)`], ['SE = s/√n', `=${num(se, 3)} mAh`], ['Thống kê t', `=${num(t, 2)}`]]),
        steps: [
          numQ('t', 'K', 'Thống kê kiểm định t bằng bao nhiêu?', t, '2', 'Tính SE = s/√n trước rồi chia hiệu cho SE.',
            [`SE = ${s}/√${n} = ${num(se, 3)}.`, 'Dòng t.', `−${diff}/${num(se, 3)} = ${num(t, 2)}.`, 'Cho thấy khác 5000 mAh rất rõ về mặt thống kê.', 'Vì n rất lớn.'],
            { tol: 1e-2, wrongs: [['wrong-se-sqrt-n', -diff / s, 'Quên √n ở SE', 'Chia cho s làm mất yếu tố √n = ' + Math.sqrt(n) + '.']] }),
          pickQ('decision', 'C', 'Thống kê rất rõ (p < 0,02) nhưng độ hụt chỉ 0,2%. Nhóm sản phẩm cần đọc con số này ra sao?', [
            [`Mẫu lớn phát hiện được độ hụt thực sự ~${diff} mAh (ý nghĩa thống kê), nhưng mức 0,2% hầu như vô hại về sử dụng thực tế`, null, 'Đúng: đánh giá song song p-value với phần trăm hiệu ứng và KTC.'],
            ['Thu hồi toàn bộ lô pin ngay chỉ vì |t| > 2', 'stat-vs-practical', 'Chưa so với dung sai thiết kế (~1–2%) đã vội thu hồi chỉ dựa vào p-value là sai về quyết định thực tế.'],
            ['Đó là lỗi tính toán vì hụt 0,2% thì không thể cho p nhỏ được', 'stat-vs-practical', 'Với n hàng trăm/nghìn, ngay cả hiệu ứng nhỏ xíu cũng có thể đạt p < 0,05.']
          ], '0 2', 'So độ hụt tuyệt đối/tương đối với |t|.',
          [`Hụt ${diff} mAh (0,2%) nhưng t = ${num(t, 2)}.`, 'Hai dòng đầu và cuối.', 'Thống kê trả lời “có khác 0 không”; thực tiễn trả lời “có đáng hành động không”.', 'Đặt ngưỡng lợi ích/dung sai thực tế từ đầu giúp tránh phản ứng thái quá.', 'Luôn nhìn độ lớn chênh lệch thật kèm KTC.', 'Kiểm lại % hụt.', 'Đây là bẫy phổ biến nhất khi kiểm định trên tập dữ liệu lớn (big data).'])
        ]
      };
    }
  },
  {
    id: '7.2-F-a', level: 'F', context: 'nền tảng công thức SE = s/√n', structure: 'foundation-se-one-mean', skills: ['wrong-se-sqrt-n', 'unsure'],
    sample: { s: 12, n: 16 },
    draw: drawFrom({ s: [12, 20, 24], n: [16, 25] }),
    valid: ({ s, n }) => apart([s / Math.sqrt(n), s, s / n], 0.1),
    build: ({ s, n }) => ({
      prompt: `${DATA}Mẫu cỡ n = ${n} có độ lệch chuẩn s = ${s}. Tính sai số chuẩn SE của trung bình mẫu.`,
      fig: F([['s', String(s)], ['n', String(n)], ['SE = s/√n', `=${num(s / Math.sqrt(n), 3)}`]]),
      steps: [numQ('se', 'K', 'SE = s/√n bằng bao nhiêu?', s / Math.sqrt(n), '2', 'Lấy s chia √n.', [`s = ${s}, √n = ${Math.sqrt(n)}.`, 'Ô cuối.', `${num(s / Math.sqrt(n), 3)}.`, 'Giảm theo √n.', 'Không chia n.', 'Sai số chuẩn nhỏ giúp phân biệt sai lệch trung bình tốt hơn.'], { tol: 1e-3, wrongs: [['wrong-se-sqrt-n', s, 'Không chia √n', 's là cho 1 quan sát, trung bình dùng s/√n.'], ['wrong-se-sqrt-n', s / n, 'Chia cho n', 'Mẫu số là √n.']] })]
    })
  },
  {
    id: '7.2-F-b', level: 'F', context: 'nền tảng bậc tự do t một mẫu', structure: 'foundation-df-one-mean', skills: ['wrong-se-sqrt-n', 'unsure'],
    sample: { n: 20 },
    draw: drawFrom({ n: [10, 16, 20, 25] }),
    valid: ({ n }) => n >= 5,
    build: ({ n }) => ({
      prompt: `${DATA}Thực hiện kiểm định t một trung bình trên mẫu độc lập gồm n = ${n} quan sát. Tìm bậc tự do df.`,
      fig: F([['Cỡ mẫu n', String(n)], ['Bậc tự do df = n − 1', `=${n - 1}`]]),
      steps: [numQ('df', 'K', 'Bậc tự do df bằng bao nhiêu?', n - 1, '1', 'Trừ đi 1 bậc vì đã dùng x̄ ước lượng μ.', [`n = ${n}.`, 'Ô hai.', `${n - 1}.`, 'Dùng để tra bảng Student-t.', 'Độc lập cỡ mẫu.', 'Bậc tự do n − 1 điều chỉnh độ dày đuôi khi chưa biết σ.'], { wrongs: [['wrong-se-sqrt-n', n, 'Giữ nguyên n', 'Phải trừ 1 vì ước lượng μ qua x̄.']] })]
    })
  },
  {
    id: '7.2-F-c', level: 'F', context: 'nền tảng ghép giả thuyết H₁ theo mô tả bài toán', structure: 'foundation-tail-statement', skills: ['pick-tail-after-data', 'unsure'],
    sample: { dir: 1, n: 16 },
    draw: drawFrom({ dir: [1, 2], n: [16, 25] }),
    valid: ({ dir }) => dir === 1 || dir === 2,
    build: ({ dir, n = 16 }) => ({
      prompt: `${DATA}Lấy mẫu cỡ n = ${n}. ${dir === 1 ? 'Nghi ngờ máy đóng THIẾU dưới mức chuẩn 250 g.' : 'Chỉ muốn kiểm tra máy có LỆCH (cao hơn hoặc thấp hơn) mức chuẩn 250 g hay không.'}`,
      fig: F([['H₀ biên (n = ' + n + ')', 'μ = 250 g'], ['H₁ đúng câu hỏi', dir === 1 ? 'μ < 250 g (đuôi trái)' : 'μ ≠ 250 g (hai phía)']]),
      steps: [
        numQ('df', 'K', 'Bậc tự do t cho mẫu n = ' + n + ' là bao nhiêu?', n - 1, '0', 'df = n − 1.', [`n = ${n}.`, 'Ô đầu.', `${n} − 1 = ${n - 1}.`, 'Chốt cùng lúc với hướng H₁.', 'Độc lập dữ liệu đo được.'], { wrongs: [['wrong-se-sqrt-n', n, 'Giữ nguyên n', 'df = n − 1.']] }),
        pickQ('h1', 'T', 'Giả thuyết đối H₁ nào phải chốt TRƯỚC khi cân mẫu?',
        dir === 1
          ? [['H₁: μ < 250 g (một phía trái)', null, 'Đúng: câu hỏi ban đầu quan tâm đóng thiếu.'], ['H₁: μ ≠ 250 g rồi tùy dấu đổi lại', 'pick-tail-after-data', 'Không đổi H₁ theo dữ liệu vừa đo.'], ['H₁: μ > 250 g', 'pick-tail-after-data', 'Ngược hướng nghi ngờ ban đầu.']]
          : [['H₁: μ ≠ 250 g (hai phía)', null, 'Đúng: lệch cả hai hướng đều đáng quan tâm.'], ['H₁: μ < 250 g vì đoán bừa sẽ thiếu', 'pick-tail-after-data', 'Không được tự thu hẹp một phía khi câu hỏi là khác biệt chung.'], ['Chọn sau khi tính x̄ xong', 'pick-tail-after-data', 'Vi phạm nguyên tắc chọn trước.']],
        '1', 'Chuyển câu chữ nghiên cứu thành bất đẳng thức H₁ trước khi thu số liệu.',
        ['Đọc đúng từ khóa "thiếu" hay "lệch".', 'Ô hai.', 'Câu hỏi nghiên cứu quyết định H₁.', 'Đổi sau khi thấy x̄ làm sai α.', 'Chốt H₁ xong mới đi cân mẫu.', 'Kiểm lại dấu.', 'Thiết lập đúng H₁ trước thí nghiệm bảo vệ tính khách quan của kiểm định.'])]
    })
  }
];

export default templates;

export const contrasts = {
  'wrong-se-sqrt-n': {
    title: 'Độ lệch chuẩn mẫu s vs Sai số chuẩn SE = s/√n', cases: [
      { name: '1 gói đơn lẻ', fig: F([['Độ tản từng gói', 'Đo bằng s = 8 g']]), hl: '0', text: 'Biến thiên của một cá thể.' },
      { name: 'Trung bình n = 16 gói', fig: F([['Độ tản của x̄', 'SE = 8/√16 = 2 g (df = 15)']]), hl: '0', text: 'Nhỏ đi √n lần nhờ lấy trung bình.' }],
    ask: 'Bạn đang chia (x̄ − μ₀) cho SE = s/√n hay quên căn bậc hai √n?'
  },
  'pick-tail-after-data': {
    title: 'Chốt hướng H₁ trước vs Đổi đuôi sau khi xem số liệu', cases: [
      { name: 'Chốt trước 2 phía (α = 0,05)', fig: F([['t = −2,00, df = 24', 'p = 0,0569 > 0,05 (chưa bác bỏ)']]), hl: '0', text: 'Giữ nguyên cả hai đuôi.' },
      { name: 'Thấy x̄ < μ₀ mới đổi 1 phía', fig: F([['Cắt đôi p → 0,0285', 'Mức loại I thực chất tăng gấp đôi 10%!']]), hl: '0', text: 'Gian lận hậu kiểm hướng đuôi.' }],
    ask: 'Hướng của H₁ đã được khóa trước khi đo hay nhìn thấy dấu hiệu mẫu mới chọn?'
  },
  'stat-vs-practical': {
    title: 'Ý nghĩa thống kê (p < α) vs Ý nghĩa thực tiễn', cases: [
      { name: 'n = 400, hụt 0,15 g', fig: F([['t = −2,5 → p = 0,013', 'Hụt chỉ 0,06% gói 250 g']]), hl: '0', text: 'Mẫu lớn phóng đại sai khác nhỏ.' },
      { name: 'Quyết định vận hành', fig: F([['Đọc KTC của (μ − μ₀)', 'So với chi phí dừng dây chuyền']]), hl: '0', text: 'p nhỏ không tự nói lỗi nghiêm trọng.' }],
    ask: 'Chênh lệch thực đo được có vượt ngưỡng đáng hành động ngoài p < 0,05 không?'
  },
  'nonreject-proves-h0': {
    title: 'Không bác bỏ H₀ vs Chứng minh máy đạt chuẩn', cases: [
      { name: 'p = 0,12 ở n = 9', fig: F([['SE lớn → KTC rất rộng', 'Vẫn chứa nhiều giá trị thiếu nặng']]), hl: '0', text: 'Thiếu bằng chứng bác bỏ.' },
      { name: 'Kết luận an toàn', fig: F([['Chưa đủ bằng chứng bác bỏ', 'Cần tăng n nếu muốn đảm bảo lực']]), hl: '0', text: 'Không khẳng định μ = μ₀.' }],
    ask: 'Bạn có đang biến "p > α" thành lời khẳng định chắc chắn H₀ đúng?'
  }
};
contrasts.default = contrasts['wrong-se-sqrt-n'];
