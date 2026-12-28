/** Bài 8.5 · Suy luận cho hệ số góc β₁: SE(b) = s/√Sxx, df = n − 2, t = b/SE(b), KTC phụ thuộc độ tin cậy còn t & p bất biến. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { F, I, T } from '../../visual-lens/examples.js';
import { studentTQuantile, studentTCDF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'se-slope-mixup': { dim: 'K', label: 'Tính sai SE(b) thành s/Sxx (quên lấy căn √Sxx) hoặc s/√n thay vì s/√Sxx' },
  'reg-wrong-df': { dim: 'K', label: 'Dùng bậc tự do df = n − 1 hoặc n thay vì df = n − 2 cho suy luận hồi quy đơn' },
  'level-changes-pval': { dim: 'C', label: 'Tưởng đổi mức tin cậy (90% ↔ 95% ↔ 99%) sẽ làm đổi cả SE(b), t và p-value' },
  'slope-sig-is-causal': { dim: 'T', label: 'Nghĩ bác bỏ H₀: β₁ = 0 đã chứng minh x gây ra y, hoặc bỏ qua điều kiện độc lập / đồng phương sai' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '8.5-S1-a', level: 'S1', context: 'tính đầy đủ df, SE(b), t kiểm định H₀: β₁ = 0 từ b, s, Sxx, n', structure: 'slope-se-df-t', skills: ['se-slope-mixup', 'reg-wrong-df'],
    sample: { b: 1.5, s: 1.2, sxx: 9, n: 10 },
    draw: drawFrom({ b: [1.5, 2.0], s: [0.9, 1.2], sxx: [9, 16], n: [6, 10, 18] }),
    valid: ({ b, s, sxx, n }) => {
      const se = s / Math.sqrt(sxx); const t = b / se;
      return apart([n - 2, n - 1, se, s / sxx, s / Math.sqrt(n), t, b / (s / sxx)], 0.01);
    },
    build: ({ b, s, sxx, n }) => {
      const df = n - 2; const se = s / Math.sqrt(sxx); const t = b / se;
      return {
        prompt: `${DATA}Hồi quy tuyến tính đơn trên n = ${n} điểm thu được: độ dốc b = ${num(b, 1)}, độ lệch chuẩn phần dư s = ${num(s, 1)}, Sxx = ${sxx}. Kiểm định H₀: β₁ = 0.`,
        fig: T(['Đại lượng', 'Giá trị'], [['n', String(n)], ['df = n − 2', `=${df}`], ['b', num(b, 1)], ['s', num(s, 1)], ['Sxx', String(sxx)], ['SE(b) = s/√Sxx', `=${num(se, 4)}`], ['t = b/SE(b)', `=${num(t, 3)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df cho suy luận hệ số góc β₁ là bao nhiêu?', df, 'r1', 'Ước lượng đường thẳng tốn 2 tham số (a, b) nên mất 2 bậc tự do.',
            [`n = ${n}.`, 'Hàng df.', 'df = n − 2.', `${n} − 2 = ${df}.`, 'Giống mẫu số của s² = SSE/(n − 2).'],
            { wrongs: [['reg-wrong-df', n - 1, 'Dùng n − 1', 'Kiểm định 1 trung bình mới là n − 1; hồi quy đơn mất 2 tham số a, b nên df = n − 2!'], ['reg-wrong-df', n, 'Giữ nguyên n', 'Phải trừ 2!']] }),
          numQ('se', 'K', 'Sai số chuẩn của độ dốc SE(b) = s/√Sxx bằng bao nhiêu?', se, 'r5', 'Chia s cho căn bậc hai của Sxx (lưu ý KHÔNG chia cho √n hay Sxx!).',
            [`s = ${num(s, 1)}, Sxx = ${sxx}.`, 'Hàng SE(b).', 'SE(b) = s/√Sxx.', `${num(s, 1)}/√${sxx} = ${num(se, 4)}.`, 'x trải rộng (Sxx lớn) kéo SE(b) xuống giúp ước lượng độ dốc vững hơn.'],
            { tol: 1e-3, wrongs: [['se-slope-mixup', s / sxx, 'Chia s cho Sxx mà quên căn bậc hai', 'Công thức đúng là s / √Sxx (Sxx đã là bình phương độ lệch rồi)!'], ['se-slope-mixup', s / Math.sqrt(n), 'Chia s cho √n thay vì √Sxx', 's/√n dùng cho trung bình mẫu; độ dốc chia theo độ trải hoành độ √Sxx!']] }),
          numQ('t', 'K', 'Thống kê kiểm định t = b / SE(b) bằng bao nhiêu?', t, 'r6', 'Lấy b chia SE(b) vừa tính.',
            [`b = ${num(b, 1)}, SE(b) = ${num(se, 4)}.`, 'Hàng t.', 't = b / SE(b).', `${num(t, 3)}.`, 'Tra Student-t với df = ' + df + ' cho p-value.', 'Thống kê t chuẩn hóa độ dốc b quanh 0 theo độ bất định SE(b).'],
            { tol: 1e-2, wrongs: [['se-slope-mixup', b / (s / sxx), 'Chia cho s/Sxx', 'Mẫu số phải là SE(b) = s/√Sxx!']] })
        ]
      };
    }
  },
  {
    id: '8.5-S1-b', level: 'S1', context: 'đọc KTC 95% của β₁ còn chứa 0 dù n = 4 cho b = 1,2 (t = 4,24, df = 2)', structure: 'df2-wide-ci-contains-zero', skills: ['reg-wrong-df', 'slope-sig-is-causal'],
    sample: { b: 1.2, s: Math.sqrt(0.4), sxx: 5, n: 4 },
    draw: drawFrom({ b: [1.2], sxx: [5], n: [4, 6] }),
    valid: () => true,
    build: ({ b, sxx, n }) => {
      const df = n - 2; const s = Math.sqrt(0.4); const se = s / Math.sqrt(sxx);
      const tCrit = studentTQuantile(0.975, df);
      const lo = b - tCrit * se; const hi = b + tCrit * se;
      const pVal = 2 * (1 - studentTCDF(Math.abs(b / se), df));
      return {
        prompt: `${DATA}Hồi quy tuyến tính đơn y = β₀ + β₁x trên n = ${n} điểm cho: b = ${num(b, 1)}, SE(b) = ${num(se, 3)}, t = ${num(b / se, 2)} (df = ${df}, t*₀,₀₂₅ = ${num(tCrit, 3)}). Dựng KTC 95% cho β₁ và giải thích mối liên hệ với kiểm định β₁ = 0.`,
        fig: I([[lo, hi, 'KTC 95% cho β₁', b]], [[0, 'β₁ = 0']], 'độ dốc'),
        steps: [
          numQ('half', 'K', 'Nửa độ rộng (sai số biên) KTC 95% = t*·SE(b) bằng bao nhiêu?', tCrit * se, 'v0', 'Nhân giá trị tới hạn t* với SE(b).',
            [`t* = ${num(tCrit, 3)}, SE(b) = ${num(se, 3)}.`, 'Bề rộng KTC.', 'ME = t*·SE(b).', `${num(tCrit * se, 3)}.`, 'Vì df = ' + df + ' rất nhỏ nên t* rất lớn làm khoảng cực rộng!'],
            { tol: 1e-2, wrongs: [['reg-wrong-df', 1.96 * se, 'Dùng z* = 1,96 thay vì t*(df)', `Với df = ${df} nhỏ, phải dùng phân vị Student-t t* = ${num(tCrit, 3)}, không dùng 1,96!`]] }),
          pickQ('zero', 'C', `KTC 95% là [${num(lo, 2)}; ${num(hi, 2)}] (với p ≈ ${num(pVal, 4)}). Khi KTC 95% CHỨA 0 như ở df = 2, kết luận hai phía ở α = 0,05 là gì?`,
            lo <= 0
              ? [['Không bác bỏ H₀: β₁ = 0 ở mức 5% (0 nằm bên trong KTC 95%, tương đương p > 0,05)', null, 'Đúng: KTC 95% chứa 0 và kiểm định hai phía α = 0,05 không bác bỏ H₀ là hai mặt của một đồng xu!'],
                ['Vẫn bác bỏ H₀ vì t > 4', 'reg-wrong-df', 'Nhớ đối chiếu với t*(df=2) = 4,303, không phải mốc 2 hay 1,96!'],
                ['Chứng minh chắc chắn β₁ = 0 thật', 'slope-sig-is-causal', 'Khoảng rất rộng từ âm sang dương cho thấy mẫu quá ít thông tin chứ không chứng minh bằng 0!']]
              : [['Bác bỏ H₀: β₁ = 0 ở mức 5% vì toàn bộ KTC 95% nằm phía trên 0 (p < 0,05)', null, 'Đúng: 0 nằm ngoài KTC 95% khớp với p < 0,05!'],
                ['Chứng minh x gây ra y', 'slope-sig-is-causal', 'Khác 0 mới nói có liên kết tuyến tính, chưa chứng minh nhân quả!'],
                ['Nếu đổi mức tin cậy thì p-value đổi theo', 'level-changes-pval', 'p-value cố định theo mẫu, độc lập với mức tin cậy!']],
            '0 v0', 'Nhìn xem vạch tham chiếu β₁ = 0 nằm trong hay ngoài thanh KTC 95%.',
            ['So sánh 0 với hai đầu KTC.', 'Đoạn KTC và vạch 0.', 'KTC chứa 0 ⇔ p hai phía > 0,05.', 'df nhỏ kéo t* lên cao khiến khoảng cực rộng.', 'Thêm quan sát nâng df và Sxx mới thu hẹp khoảng này nhanh chóng.', 'Kiểm dấu 0.', 'Song hành giữa KTC và p-value là dấu hiệu bài làm chắc chắn.'])
        ]
      };
    }
  },
  {
    id: '8.5-S1-c', level: 'S1', context: 'đổi độ tin cậy 90% ↔ 99%: SE(b), t và p-value bất biến, chỉ KTC rộng ra', structure: 'level-invariance-slope', skills: ['level-changes-pval', 'se-slope-mixup'],
    sample: { b: 2.0, s: 1.5, sxx: 25, n: 12 },
    draw: drawFrom({ b: [2.0], s: [1.5, 2.0], sxx: [25], n: [12, 22] }),
    valid: () => true,
    build: ({ b, s, sxx, n }) => {
      const df = n - 2; const se = s / Math.sqrt(sxx); const t = b / se;
      const pVal = 2 * (1 - studentTCDF(Math.abs(t), df));
      const t90 = studentTQuantile(0.95, df); const t99 = studentTQuantile(0.995, df);
      return {
        prompt: `${DATA}Một hồi quy tuyến tính đơn y = β₀ + β₁x cho kết quả (b = ${num(b, 1)}, SE(b) = ${num(se, 2)}, df = ${df}, t = ${num(t, 3)}, p = ${num(pVal, 4)}), bạn chuyển yêu cầu từ dựng KTC 90% (t* = ${num(t90, 3)}) sang KTC 99% (t* = ${num(t99, 3)}).`,
        fig: T(['Mức tin cậy', 't*', 'SE(b)', 'p-value', 'Nửa rộng t*·SE'], [['90%', num(t90, 3), num(se, 2), num(pVal, 4), num(t90 * se, 3)], ['99%', num(t99, 3), num(se, 2), num(pVal, 4), `=${num(t99 * se, 3)}`]]),
        steps: [
          numQ('hw99', 'K', 'Nửa độ rộng của KTC 99% cho β₁ bằng bao nhiêu?', t99 * se, '1.4', 'Lấy t*₉₉% nhân SE(b).',
            [`t* = ${num(t99, 3)}, SE(b) = ${num(se, 2)}.`, 'Ô cuối hàng 99%.', 'ME = t*·SE(b).', `${num(t99 * se, 3)}.`, 'Rộng hơn mức 90% rất rõ.'],
            { tol: 1e-2, wrongs: [['level-changes-pval', t90 * se, 'Giữ nguyên t* của mức 90%', 'Độ tin cậy cao hơn đòi hỏi t* lớn hơn.']] }),
          pickQ('inv', 'C', 'Khi chuyển từ 90% sang 99% trên CÙNG dữ liệu đó, SE(b), thống kê t và p-value thay đổi thế nào?', [
            ['Hoàn toàn BẤT BIẾN (giữ nguyên); chỉ hệ số tới hạn t* và bề rộng KTC mới thay đổi', null, 'Đúng: dữ liệu không đổi nên thước đo bất định SE(b), thống kê t và bằng chứng p-value giữ nguyên!'],
            ['Cả SE(b) lẫn p-value đều tăng theo độ rộng khoảng', 'level-changes-pval', 'SE(b), t, p-value chỉ phụ thuộc vào dữ liệu (s, Sxx, b, n), không phụ thuộc bạn chọn mức tin cậy bao nhiêu!'],
            ['SE(b) tăng lên thành s/√n khi nâng độ tin cậy', 'se-slope-mixup', 'Công thức SE(b) = s/√Sxx không bao giờ đổi!']
          ], '0.2 1.2 0.3 1.3', 'So các cột ở hai hàng 90% và 99%.',
          ['So SE(b) và p-value giữa hai hàng.', 'Hai cột giữa.', 'Thay đổi mức tin cậy giống đổi cỡ chiếc hộp đo, không làm thay đổi con số đo được từ mẫu.', 'Hiểu tính bất biến này giúp không làm lại cả bài kiểm định chỉ vì sếp hỏi thêm KTC 99%.', 'Chỉ thay t* mới nhân SE(b).', 'Kiểm lại hai hàng.', 'Tách bạch đặc trưng mẫu (SE, t, p) khỏi lựa chọn mức tin cậy là tư duy thống kê vững chắc.'])
        ]
      };
    }
  },
  {
    id: '8.5-S2-a', level: 'S2', context: 'cùng n và s nhưng tăng Sxx (trải x rộng) làm SE(b) giảm và t tăng mạnh', structure: 'wider-x-smaller-se', skills: ['se-slope-mixup', 'slope-sig-is-causal'],
    sample: { s: 2, sxxLow: 4, sxxHigh: 16, b: 1 },
    draw: drawFrom({ s: [2], sxxLow: [4], sxxHigh: [16, 36], b: [1, 1.5] }),
    valid: ({ s, sxxLow, sxxHigh, b }) => apart([s / Math.sqrt(sxxLow), s / Math.sqrt(sxxHigh), b / (s / Math.sqrt(sxxHigh))], 0.1),
    build: ({ s, sxxLow, sxxHigh, b }) => {
      const seLow = s / Math.sqrt(sxxLow); const seHigh = s / Math.sqrt(sxxHigh);
      const tHigh = b / seHigh;
      return {
        prompt: `${DATA}Giữ nguyên cỡ mẫu n = 10 và độ nhiễu s = ${s}, chỉ mở rộng miền đo của x khiến Sxx tăng từ ${sxxLow} lên ${sxxHigh} (với độ dốc b = ${num(b, 1)}).`,
        fig: T(['Thiết kế x', 'Sxx', 'SE(b) = s/√Sxx', 't = b/SE(b)'], [['x chụm hẹp', String(sxxLow), num(seLow, 3), num(b / seLow, 2)], ['x trải rộng', String(sxxHigh), `=${num(seHigh, 3)}`, `=${num(tHigh, 2)}`]]),
        steps: [
          numQ('sehigh', 'K', `Khi Sxx tăng lên ${sxxHigh}, sai số chuẩn SE(b) giảm xuống còn bao nhiêu?`, seHigh, '1.2', 's / √Sxx.',
            [`s = ${s}, Sxx = ${sxxHigh}.`, 'Ô SE hàng dưới.', 'SE(b) = s/√Sxx.', `${s}/√${sxxHigh} = ${num(seHigh, 3)}.`, 'Giảm hẳn so với ' + num(seLow, 2) + ' dù số điểm n vẫn y hệt!'],
            { tol: 1e-3, wrongs: [['se-slope-mixup', s / sxxHigh, 'Chia Sxx mà quên khai căn', 'Mẫu số của SE(b) là √Sxx!']] }),
          numQ('thigh', 'K', 'Thống kê kiểm định t lúc này tăng lên bao nhiêu?', tHigh, '1.3', 'b / SE(b).',
            [`b = ${num(b, 1)}, SE = ${num(seHigh, 3)}.`, 'Ô t hàng dưới.', 't = b / SE(b).', `${num(b, 1)}/${num(seHigh, 3)} = ${num(tHigh, 2)}.`, 'Lực phát hiện độ dốc thật tăng mạnh nhờ Sxx lớn.', 'Trải rộng x giúp ước lượng độ dốc chính xác hơn mà không cần tăng n.'],
            { tol: 1e-2, wrongs: [['se-slope-mixup', b / seLow, 'Dùng SE cũ', 'Phải dùng SE mới khi Sxx tăng.']] })
        ]
      };
    }
  },
  {
    id: '8.5-S2-b', level: 'S2', context: 'kiểm tra p < 0,01 cho độ dốc nhưng vẫn cảnh báo nhân quả và giả định phần dư', structure: 'slope-sig-causality-guard', skills: ['slope-sig-is-causal', 'level-changes-pval'],
    sample: { b: 0.8, se: 0.2, n: 22 },
    draw: drawFrom({ b: [0.8, 1.0], se: [0.2], n: [22, 32] }),
    valid: () => true,
    build: ({ b, se, n }) => {
      const t = b / se; const df = n - 2;
      return {
        prompt: `${DATA}Trên n = ${n} thành phố, hồi quy tỷ lệ sở hữu TV (x) và tuổi thọ (y) thu được độ dốc b = ${num(b, 1)}, SE(b) = ${num(se, 1)} (t = ${num(t, 1)}, p < 0,001).`,
        fig: F([['Độ dốc b ± SE(b)', `${num(b, 1)} ± ${num(se, 1)}`], ['t (df = ' + df + ')', `=${num(t, 1)} (p < 0,001)`]]),
        steps: [
          numQ('t', 'K', 'Tính lại giá trị thống kê t = b / SE(b).', t, '1', 'Chia b cho SE(b).',
            [`b = ${num(b, 1)}, SE = ${num(se, 1)}.`, 'Ô hai.', 't = b/SE(b).', `${num(b, 1)} / ${num(se, 1)} = ${num(t, 1)}.`, 'Kiểm tra ý nghĩa kết luận ở câu sau!'],
            { tol: 1e-2, wrongs: [['reg-wrong-df', df, 'Trả về bậc tự do', 'Thống kê kiểm định t = b / SE(b).']] }),
          pickQ('causal', 'T', 'Bác bỏ mạnh mẽ H₀: β₁ = 0 (p < 0,001) cho phép kết luận điều gì?', [
            ['Có bằng chứng rất mạnh rằng hệ số góc tuyến tính trên dữ liệu khác 0, NHƯNG chưa chứng minh x gây ra y (có thể do biến ẩn kinh tế/y tế) và vẫn cần kiểm tra giả định phần dư', null, 'Chuẩn xác: kiểm định t ≠ 0 trả lời về xu hướng tuyến tính chứ không chứng minh nhân quả hay miễn nhiễm vi phạm giả định!'],
            ['Chứng minh mua thêm nhiều TV chắc chắn làm người dân sống thọ hơn', 'slope-sig-is-causal', 'Ví dụ cổ điển: mức sống & thu nhập (biến nhiễu ẩn) thúc đẩy cả số TV lẫn tuổi thọ!'],
            ['Chỉ cần p < 0,001 là không bao giờ cần xem đồ thị phần dư hay điều kiện độc lập nữa', 'slope-sig-is-causal', 'Vi phạm độc lập (chuỗi thời gian) hoặc hình phễu có thể làm SE sai lệch hoàn toàn!']
          ], '0 1', 'Kiểm tra cả biến ẩn lẫn điều kiện giả định của suy luận hồi quy.',
          ['Dữ liệu quan sát giữa các thành phố.', 'Cả hai ô.', 'Không tự gán nhân quả khi chưa có can thiệp ngẫu nhiên.', 'Đồng thời SE(b) chỉ chính xác khi lỗi độc lập, đồng phương sai và chuẩn/n đủ lớn.', 'Kiểm chứng từng bước trước khi tuyên bố.', 'Kiểm lại chữ "thành phố".', 'Đó là cách đọc suy luận hồi quy chuẩn xác của nhà khoa học dữ liệu.'])
        ]
      };
    }
  },
  {
    id: '8.5-S2-c', level: 'S2', context: 'tính ngược s² → s → SE(b) → t từ đề bài thực hành', structure: 'from-sse-to-slope-t', skills: ['se-slope-mixup', 'reg-wrong-df'],
    sample: { sse: 8, n: 10, sxx: 16, b: 1.5 },
    draw: drawFrom({ sse: [8, 18], n: [10], sxx: [16, 25], b: [1.5, 2.0] }),
    valid: ({ sse, n, sxx, b }) => {
      const s = Math.sqrt(sse / (n - 2)); const se = s / Math.sqrt(sxx);
      return apart([s, se, s / sxx, b / se], 0.05);
    },
    build: ({ sse, n, sxx, b }) => {
      const df = n - 2; const s = Math.sqrt(sse / df); const se = s / Math.sqrt(sxx); const t = b / se;
      return {
        prompt: `${DATA}Một kết quả khớp trên n = ${n} điểm cho SSE = ${sse}, Sxx = ${sxx}, độ dốc b = ${num(b, 1)}. Hãy lần lượt tính độ lệch chuẩn phần dư s, sai số chuẩn SE(b) và thống kê t.`,
        fig: T(['Bước', 'Giá trị'], [['n, SSE, Sxx', `${n}; ${sse}; ${sxx}`], ['s = √(SSE/(n−2))', `=${num(s, 4)}`], ['SE(b) = s/√Sxx', `=${num(se, 4)}`], ['t = b/SE(b)', `=${num(t, 3)}`]]),
        steps: [
          numQ('s', 'K', 'Tính độ lệch chuẩn phần dư s = √[SSE/(n − 2)].', s, 'r1', 'Chia SSE cho n − 2 = 8 rồi khai căn.',
            [`SSE = ${sse}, df = ${df}.`, 'Hàng s.', 's = √[SSE/(n − 2)].', `√${num(sse / df, 3)} = ${num(s, 4)}.`, 'Không quên trừ 2 ở mẫu số!'],
            { tol: 1e-3, wrongs: [['reg-wrong-df', Math.sqrt(sse / n), 'Chia cho n thay vì n − 2', 'Phải chia (n − 2) trước khi khai căn!']] }),
          numQ('se', 'K', 'Tính SE(b) = s / √Sxx.', se, 'r2', 'Chia s vừa tìm cho √Sxx.',
            [`s = ${num(s, 4)}, Sxx = ${sxx}.`, 'Hàng SE(b).', 'SE(b) = s/√Sxx.', `${num(s, 4)}/√${sxx} = ${num(se, 4)}.`, 'Sẵn sàng chia cho b.'],
            { tol: 1e-3, wrongs: [['se-slope-mixup', s / sxx, 'Quên khai căn √Sxx', 'Chia cho √Sxx!']] }),
          numQ('t', 'K', 'Thống kê kiểm định t = b / SE(b) bằng bao nhiêu?', t, 'r3', 'b / SE(b).',
            [`b = ${num(b, 1)}, SE(b) = ${num(se, 4)}.`, 'Hàng t.', 't = b / SE(b).', `${num(b, 1)} / ${num(se, 4)} = ${num(t, 3)}.`, 'Càng lớn càng bác bỏ β₁ = 0 mạnh mẽ (với df = ' + df + ').', 'Chuỗi tính s → SE(b) → t nối liền đánh giá độ nhiễu và kiểm định hệ số góc.'],
            { tol: 1e-2, wrongs: [['se-slope-mixup', b / (s / sxx), 'Chia cho s/Sxx', 'Dùng SE(b) = s/√Sxx!']] })
        ]
      };
    }
  },
  {
    id: '8.5-S3-a', level: 'S3', context: 'chuyển giao kiểm định hệ số tăng trưởng chi phí theo RAM máy chủ', structure: 'ram-cost-slope-test', skills: ['se-slope-mixup', 'reg-wrong-df'], transfer: true,
    sample: { b: 0.4, s: 0.6, sxx: 36, n: 12 },
    draw: drawFrom({ b: [0.4, 0.5], s: [0.6, 1.2], sxx: [36], n: [12, 18] }),
    valid: ({ b, s, sxx, n }) => apart([s / Math.sqrt(sxx), s / sxx, b / (s / Math.sqrt(sxx))], 0.05),
    build: ({ b, s, sxx, n }) => {
      const df = n - 2; const se = s / Math.sqrt(sxx); const t = b / se;
      return {
        prompt: `${DATA}Thử nghiệm ${n} cấu hình máy chủ (x: GB RAM, y: chi phí triệu/tháng) cho b = ${num(b, 1)}, s = ${num(s, 1)}, Sxx = ${sxx}. Tính df, SE(b) và t.`,
        fig: T(['Hạng mục', 'Giá trị'], [['df = n − 2', `=${df}`], ['SE(b)', `=${num(se, 3)}`], ['t (H₀: β₁ = 0)', `=${num(t, 2)}`]]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df cho bảng Student-t là bao nhiêu?', df, 'r0', 'n − 2.',
            [`n = ${n}.`, 'Hàng df.', 'df = n − 2.', `${n} − 2 = ${df}.`, 'Nhớ trừ 2 trong hồi quy đơn.'],
            { wrongs: [['reg-wrong-df', n - 1, 'Trừ 1', 'Hồi quy đơn dùng df = n − 2.']] }),
          numQ('t', 'K', 'Thống kê t = b / SE(b) bằng bao nhiêu?', t, 'r2', 'SE(b) = s/√Sxx rồi t = b/SE(b).',
            [`s = ${num(s, 1)}, Sxx = ${sxx}.`, 'Hàng t.', 'SE(b) = s/√Sxx; t = b/SE(b).', `t = ${num(b, 1)}/${num(se, 3)} = ${num(t, 2)}.`, 'Cho thấy tăng RAM kéo chi phí tăng rõ rệt.', 'Cần nhớ kiểm định dựa trên độ lệch chuẩn phần dư và df = n − 2.'],
            { tol: 1e-2, wrongs: [['se-slope-mixup', b / (s / sxx), 'Lấy SE = s/Sxx', 'SE(b) = s/√Sxx!']] })
        ]
      };
    }
  },
  {
    id: '8.5-S3-b', level: 'S3', context: 'chuyển giao kiểm định hiệu quả phân bón kèm đọc đúng khoảng tin cậy 90% vs 95%', structure: 'fertilizer-slope-ci-levels', skills: ['level-changes-pval', 'slope-sig-is-causal'], transfer: true,
    sample: { b: 2.0, se: 0.5, n: 12 },
    draw: drawFrom({ b: [2.0], se: [0.5], n: [12, 22] }),
    valid: () => true,
    build: ({ b, se, n }) => {
      const df = n - 2; const t = b / se; const pVal = 2 * (1 - studentTCDF(Math.abs(t), df));
      const t95 = studentTQuantile(0.975, df);
      return {
        prompt: `${DATA}Thử nghiệm nông nghiệp (${n} ô ruộng ngẫu nhiên): b = ${num(b, 1)} tạ/kg, SE(b) = ${num(se, 1)} ⇒ t = ${num(t, 1)}, p = ${num(pVal, 4)}. Dựng KTC 95% (t* = ${num(t95, 3)}).`,
        fig: I([[b - t95 * se, b + t95 * se, '95% cho β₁', b]], [[0, '0']], 'tạ/kg'),
        steps: [
          numQ('lo', 'K', 'Cận dưới của KTC 95% cho độ dốc β₁ bằng bao nhiêu?', b - t95 * se, 'v0', 'b − t*·SE(b).',
            [`b = ${num(b, 1)}, t* = ${num(t95, 3)}, SE = ${num(se, 1)}.`, 'Đầu trái khoảng.', 'Cận dưới = b − t*·SE(b).', `${num(b, 1)} − ${num(t95, 3)}×${num(se, 1)} = ${num(b - t95 * se, 3)}.`, 'Toàn khoảng nằm trên 0 rất xa.'],
            { tol: 1e-2, wrongs: [['level-changes-pval', b + t95 * se, 'Tính cận trên thay cận dưới', 'Cận dưới lấy b TRỪ t*·SE(b).']] }),
          pickQ('level', 'C', 'Nếu báo cáo yêu cầu đổi sang KTC 90%, giá trị t = ' + num(t, 1) + ' và p-value = ' + num(pVal, 4) + ' có thay đổi không?', [
            ['Không đổi một chút nào: cả b, SE(b), df, t và p-value đều giữ nguyên; chỉ t* nhỏ lại làm KTC 90% hẹp hơn', null, 'Chuẩn xác: mức tin cậy chỉ đổi bề rộng KTC chứ không đổi bằng chứng mẫu!'],
            ['p-value sẽ giảm xuống một nửa vì độ tin cậy giảm', 'level-changes-pval', 'p-value hoàn toàn độc lập với mức tin cậy của khoảng!'],
            ['Bác bỏ được 0 tức chắc chắn không cần kiểm phần dư nữa', 'slope-sig-is-causal', 'Luôn giữ thói quen kiểm giả định phần dư ngay cả khi thử nghiệm ngẫu nhiên.']
          ], '0 v0', 'Phân biệt công thức tính p-value với công thức KTC.',
          ['t = b/SE(b) không hề có mặt hằng số mức tin cậy.', 'Đoạn KTC và vạch 0.', 'Đổi mức tin cậy chỉ đổi t*.', 'Nhờ chia ô ruộng ngẫu nhiên từ đầu, kết luận hiệu quả phân bón ở đây có giá trị nhân quả vững chắc hơn quan sát đơn thuần.', 'Vẫn nên kiểm tra vùng liều hợp lý trước khi ngoại suy quá cao.', 'Kiểm lại chữ bất biến.', 'Hiểu rõ cấu trúc toán giúp không rối khi báo cáo nhiều mức tin cậy.'])
        ]
      };
    }
  },
  {
    id: '8.5-S3-c', level: 'S3', context: 'chuyển giao trường hợp đường khớp hoàn hảo SSE = 0 làm s = 0 suy biến kiểm định t', structure: 'perfect-fit-degenerate-se', skills: ['slope-sig-is-causal', 'se-slope-mixup'], transfer: true,
    sample: { b: 2, s: 0, sxx: 8 },
    draw: drawFrom({ b: [2, 3] }),
    valid: () => true,
    build: ({ b }) => ({
      prompt: `${DATA}Trên n = 4 điểm nhân tạo nằm thẳng tuyệt đối trên đường y = 1 + ${b}x: khớp được b = ${b}, SSE = 0 nên s = 0 và SE(b) = 0.`,
      fig: F([['SSE', '0 (khớp hoàn hảo)'], ['s và SE(b)', 'Đều bằng 0']]),
      steps: [
        numQ('se', 'K', 'Theo công thức s/√Sxx, giá trị SE(b) lúc này bằng bao nhiêu?', 0, '1', 's = 0 chia cho √Sxx > 0 bằng 0.',
          ['s = 0.', 'Ô hai.', 'SE(b) = s/√Sxx.', '0.', 'Không có nhiễu ngẫu nhiên nên phép chia t = b/SE(b) suy biến!'],
          { tol: 1e-6, wrongs: [['se-slope-mixup', b, 'Lấy luôn b', 'Khi s = 0 thì SE(b) = 0.']] }),
        pickQ('why', 'C', 'Điều này nhắc nhở gì về suy luận thống kê khi dùng kiểm định t cho độ dốc?', [
          ['Kiểm định t đòi hỏi có nhiễu thực tế (s > 0, n > 2, Sxx > 0); dữ liệu tất định không nhiễu làm phép chia b/0 suy biến', null, 'Đúng: thống kê suy luận sinh ra cho dữ liệu có biến thiên ngẫu nhiên!'],
          ['Suy ra p-value = 0 nên dữ liệu có nhân quả hoàn toàn', 'slope-sig-is-causal', 'Nếu chỉ toàn 4 điểm tự vẽ theo công thức hoặc do làm tròn, chẳng có bất kỳ suy luận xác suất nào ở đây!'],
          ['Vì Sxx = 0 nên suy biến', 'se-slope-mixup', 'Ở đây Sxx > 0 bình thường; cái làm SE = 0 là SSE = 0 (không còn dư).']
        ], '0 1', 'Kiểm tra ba điều kiện mẫu n > 2, Sxx > 0 và s > 0.',
        ['Ba điều kiện cần thiết cho suy luận hồi quy.', 'Cả hai ô.', 'Mất một điều kiện là thống kê t suy biến.', 'Đừng nhầm công thức tất định trong vật lý/tin học lý thuyết với mẫu dữ liệu thực nghiệm có nhiễu.', 'Trong code kiểm tra an toàn phải guard(n > 2 && Sxx > 0 && s > 0).', 'Kiểm lại ba điều kiện.', 'Nhận diện các biên suy biến giúp tránh chia cho 0 trong phần mềm thống kê.'])
      ]
    })
  },
  {
    id: '8.5-F-a', level: 'F', context: 'nền tảng bậc tự do hồi quy đơn n − 2', structure: 'foundation-reg-df', skills: ['reg-wrong-df', 'unsure'],
    sample: { n: 15 },
    draw: drawFrom({ n: [10, 15, 25, 32] }),
    valid: ({ n }) => n >= 5,
    build: ({ n }) => ({
      prompt: `${DATA}Thực hiện hồi quy tuyến tính đơn trên n = ${n} quan sát. Tìm bậc tự do df của kiểm định t cho độ dốc.`,
      fig: F([['Số điểm n', String(n)], ['df = n − 2', `=${n - 2}`]]),
      steps: [numQ('df', 'K', 'Bậc tự do df bằng bao nhiêu?', n - 2, '1', 'Trừ 2 vì đã ước lượng cả a và b.', [`${n} − 2.`, 'Ô hai.', `${n - 2}.`, 'Dùng tra bảng t.', 'Nhớ khác 1 mẫu (n−1)!', 'Bậc tự do hồi quy đơn luôn là n − 2.'], { wrongs: [['reg-wrong-df', n - 1, 'Lấy n − 1', 'Hồi quy đơn trừ 2 tham số a, b: df = n − 2.']] })]
    })
  },
  {
    id: '8.5-F-b', level: 'F', context: 'nền tảng SE(b) = s/√Sxx', structure: 'foundation-se-slope', skills: ['se-slope-mixup', 'unsure'],
    sample: { s: 2, sxx: 16 },
    draw: drawFrom({ s: [2, 3], sxx: [16, 25] }),
    valid: ({ s, sxx }) => apart([s / Math.sqrt(sxx), s / sxx], 0.05),
    build: ({ s, sxx }) => {
      const se = s / Math.sqrt(sxx);
      return {
        prompt: `${DATA}Biết độ lệch chuẩn phần dư s = ${s} và Sxx = ${sxx}. Tính sai số chuẩn của độ dốc SE(b) = s / √Sxx.`,
        fig: F([['s', String(s)], ['Sxx', String(sxx)], ['SE(b) = s/√Sxx', `=${num(se, 3)}`]]),
        steps: [numQ('se', 'K', 'SE(b) bằng bao nhiêu?', se, '2', 'Chia s cho √Sxx.', [`${s}/√${sxx}.`, 'Ô ba.', `${num(se, 3)}.`, 'Sxx càng lớn SE(b) càng nhỏ.', 'Nhớ dấu căn bậc hai!', 'Độ bất định hệ số góc tỷ lệ nghịch với căn của Sxx.'], { tol: 1e-3, wrongs: [['se-slope-mixup', s / sxx, 'Quên căn √Sxx', 'Mẫu số là √Sxx, không phải Sxx!']] })]
      };
    }
  },
  {
    id: '8.5-F-c', level: 'F', context: 'nền tảng tính t = b / SE(b)', structure: 'foundation-t-slope', skills: ['se-slope-mixup', 'unsure'],
    sample: { b: 1.5, se: 0.5 },
    draw: drawFrom({ b: [1.5, 2.0], se: [0.5, 0.25] }),
    valid: () => true,
    build: ({ b, se }) => {
      const t = b / se;
      return {
        prompt: `${DATA}Biết hệ số góc b = ${num(b, 1)} và SE(b) = ${num(se, 2)}. Tính thống kê kiểm định t cho H₀: β₁ = 0.`,
        fig: F([['b', num(b, 1)], ['SE(b)', num(se, 2)], ['t = b/SE(b)', `=${num(t, 2)}`]]),
        steps: [numQ('t', 'K', 'Thống kê t bằng bao nhiêu?', t, '2', 'Chia b cho SE(b).', [`${num(b, 1)}/${num(se, 2)}.`, 'Ô ba.', `${num(t, 2)}.`, 'Đo b cách 0 bao nhiêu sai số chuẩn.', 'Dương hay âm theo dấu b.', 'Thống kê t xác định mức bằng chứng chống lại H₀: β₁ = 0.'], { tol: 1e-2, wrongs: [['se-slope-mixup', b * se, 'Nhân b với SE', 'Phải CHIA b cho SE(b)!']] })]
      };
    }
  }
];

export default templates;

export const contrasts = {
  'se-slope-mixup': {
    title: 'SE(b) = s/√Sxx (có căn bậc hai √Sxx, khác s/√n)', cases: [
      { name: 'Đúng: s / √Sxx', fig: F([['s = 1,2; Sxx = 9 ⇒ SE(b) = 0,4', 'x trải rộng (Sxx lớn) thu hẹp bất định độ dốc']]), hl: '0', text: 'Mẫu số là căn của Sxx.' },
      { name: 'Sai: s / Sxx hoặc s / √n', fig: F([['Quên căn → 0,133 (nhỏ lệch 3 lần!)', 'Phóng đại giả tạo thống kê t']]), hl: '0', text: 'Sxx mang bình phương nên phải lấy căn!' }],
    ask: 'Mẫu số SE(b) đã lấy căn bậc hai √Sxx chưa?'
  },
  'reg-wrong-df': {
    title: 'Bậc tự do hồi quy đơn df = n − 2 (khác 1 mẫu n − 1)', cases: [
      { name: 'n = 4 điểm', fig: F([['Mất 2 bậc cho a và b ⇒ df = 2', 't*₀,₀₂₅(2) = 4,303 làm KTC rất rộng']]), hl: '0', text: 'Cùng df với ước lượng s² = SSE/(n−2).' },
      { name: 'Dùng df = n − 1 hoặc z = 1,96', fig: F([['KTC hẹp giả tạo', 'Dễ báo nhầm β₁ ≠ 0 dù df = 2 chưa đủ']]), hl: '0', text: 'Luôn kiểm n > 2 và df = n − 2.' }],
    ask: 'Bậc tự do của kiểm định/KTC độ dốc đã lấy đúng n − 2 chưa?'
  },
  'level-changes-pval': {
    title: 'Đổi mức tin cậy 90% ↔ 99%: SE(b), t, p-value bất biến', cases: [
      { name: 'Đổi 90% → 99%', fig: F([['t* tăng kéo KTC rộng ra', 'SE(b), t và p-value giữ nguyên 100%!']]), hl: '0', text: 'Mẫu số liệu không đổi.' },
      { name: 'Ngộ nhận p-value đổi theo KTC', fig: F([['Nhầm ranh giới t* với bằng chứng t', 'Rối hai quy trình độc lập']]), hl: '0', text: 'KTC rộng hay hẹp là lựa chọn của bạn, p-value là của dữ liệu.' }],
    ask: 'Đổi độ tin cậy chỉ làm đổi t* và bề rộng KTC hay tưởng nhầm làm đổi luôn SE(b), t, p-value?'
  },
  'slope-sig-is-causal': {
    title: 'Bác bỏ β₁ = 0 ≠ Nhân quả & Đòi hỏi giả định phần dư', cases: [
      { name: 't = 4, p < 0,001 ở dữ liệu thành phố', fig: F([['Có liên hệ tuyến tính rõ', 'Chưa chứng minh nhân quả (cần kiểm biến ẩn/thực nghiệm)']]), hl: '0', text: 'Kiểm tra thêm độc lập và đồng phương sai.' },
      { name: 'Khớp hoàn hảo SSE = 0', fig: F([['s = 0 ⇒ t = b/0 suy biến', 'Cần n > 2, Sxx > 0, s > 0 mới suy luận']]), hl: '0', text: 'Thống kê sinh ra cho dữ liệu có nhiễu.' }],
    ask: 'Kết luận khác 0 đã tôn trọng giới hạn nhân quả và 3 điều kiện suy luận (n > 2, Sxx > 0, s > 0) chưa?'
  }
};
contrasts.default = contrasts['se-slope-mixup'];
