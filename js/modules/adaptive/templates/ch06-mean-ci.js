/** Bài 6.2 · Khoảng tin cậy cho trung bình μ (Z vs Student t, phân biệt s và SE, diễn giải tần suất). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F, I } from '../../visual-lens/examples.js';
import { normalQuantile, studentTQuantile } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  's-instead-of-se': { dim: 'K', label: 'Nhân t* (hoặc z*) trực tiếp với s thay vì chia √n để ra SE = s/√n' },
  'z-when-sigma-unknown': { dim: 'C', label: 'Dùng phân vị Chuẩn Z (1,96) khi chưa biết σ tổng thể trên mẫu nhỏ, hoặc dùng sai df = n' },
  'prob-mu-in-ci': { dim: 'C', label: 'Diễn giải sai “μ có 95% xác suất nhảy vào khoảng đã tính” hoặc “95% cá thể nằm trong KTC”' },
  'confidence-width-dir': { dim: 'C', label: 'Nghĩ tăng độ tin cậy (95% → 99%) trên cùng mẫu làm khoảng tin cậy hẹp hơn' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);
const n3 = (v) => num(v, 3);

const templates = [
  {
    id: '6.2-S1-a', level: 'S1', context: 'lập KTC 95% cho khối lượng gói cà phê khi chưa biết σ (dùng Student t)', structure: 't-ci-unknown-sigma', skills: ['s-instead-of-se', 'z-when-sigma-unknown'],
    sample: { xbar: 250, s: 4, n: 16 },
    draw: drawFrom({ xbar: [250, 500], s: [4, 6, 8], n: [16, 25] }),
    valid: ({ s, n }) => { const se = s / Math.sqrt(n); const t = studentTQuantile(0.975, n - 1); return apart([t * se, 1.96 * se, t * s, se], 0.08); },
    build: ({ xbar, s, n }) => {
      const df = n - 1; const se = s / Math.sqrt(n); const t = studentTQuantile(0.975, df);
      const me = t * se; const lo = xbar - me; const hi = xbar + me;
      return {
        prompt: `${DATA}Cân ngẫu nhiên độc lập n = ${n} gói (gần Chuẩn, CHƯA biết σ tổng thể): x̄ = ${xbar} g, độ lệch chuẩn mẫu s = ${s} g. Biết t₀,₉₇₅(${df}) = ${n3(t)}.`,
        fig: F([['SE = s / √n', `=${n3(se)} g (khác s = ${s} g)`], [`t* (df = ${df})`, n3(t)], ['Sai số biên ME = t* × SE', `=${n3(me)} g`], ['KTC 95%', `=[${n2(lo)}; ${n2(hi)}] g`]]),
        steps: [
          numQ('se', 'K', 'Sai số chuẩn ước lượng SE = s / √n bằng bao nhiêu gam?', se, '0', 'Chia độ lệch chuẩn mẫu s cho √n.',
            [`s = ${s} g, √${n} = ${Math.sqrt(n)}.`, 'Ô đầu.', 'SE = s / √n.', `${s} / ${Math.sqrt(n)} = ${n3(se)} g`, `Nhỏ hơn s = ${s} g.`],
            { tol: 0.01, unit: 'g', wrongs: [['s-instead-of-se', s, `Giữ nguyên s = ${s}`, 's là độ tản của từng gói, còn trung bình mẫu dùng SE = s/√n!'], ['s-instead-of-se', s / n, `Chia s cho ${n}`, 'Phải chia cho √n.']] }),
          numQ('me', 'K', 'Sai số biên ME = t* × SE của khoảng tin cậy 95% bằng bao nhiêu gam?', me, '1 2 3', 'Nhân phân vị Student t (df = n − 1) với SE.',
            [`t*(${df}) = ${n3(t)}, SE = ${n3(se)}.`, 'Ba ô cuối.', 'ME = t_{0,975; n−1} × SE.', `${n3(t)} × ${n3(se)} = ${n3(me)} g`, `KTC 95% là [${n2(lo)}; ${n2(hi)}] g.`, 'Khi chưa biết σ tổng thể, luôn đi cặp SE = s/√n với hệ số Student t bậc tự do n − 1.'],
            { tol: 0.02, unit: 'g', wrongs: [['z-when-sigma-unknown', 1.959964 * se, 'Dùng z* = 1,96 thay vì t*', 'Chưa biết σ tổng thể phải dùng Student t (đuôi dày hơn Z)!'], ['s-instead-of-se', t * s, 'Nhân t* với s (quên chia √n)', 'Phải nhân t* với SE = s/√n, không nhân với s!']] })
        ]
      };
    }
  },
  {
    id: '6.2-S1-b', level: 'S1', context: 'đổi mức tin cậy 90% → 95% → 99% trên cùng một mẫu cố định', structure: 'confidence-level-tradeoff', skills: ['confidence-width-dir', 's-instead-of-se', 'prob-mu-in-ci'],
    sample: { s: 12, n: 64 },
    draw: drawFrom({ s: [12, 16, 20], n: [64, 100] }),
    valid: ({ s, n }) => apart([2.5758 * s / Math.sqrt(n), 1.96 * s / Math.sqrt(n), s / Math.sqrt(n)], 0.2),
    build: ({ s, n }) => {
      const se = s / Math.sqrt(n); const z95 = normalQuantile(0.975); const z99 = normalQuantile(0.995);
      const w95 = 2 * z95 * se; const w99 = 2 * z99 * se;
      return {
        prompt: `${DATA}Biết chắc σ = ${s} ms, mẫu độc lập cố định cỡ n = ${n} (SE = ${s}/√${n}). So sánh độ rộng toàn phần 2·ME của KTC khi nâng mức tin cậy từ 95% (z* ≈ 1,960) lên 99% (z* ≈ 2,576).`,
        fig: B([['SE = σ/√n', se, true], ['Độ rộng KTC 95%', w95, true], ['Độ rộng KTC 99%', w99, true]]),
        steps: [
          numQ('se', 'K', `Kiểm nhanh SE = ${s} / √${n} bằng bao nhiêu ms?`, se, '0', 'Chia σ cho √n.',
            [`σ = ${s}, √${n} = ${Math.sqrt(n)}.`, 'Thanh đầu.', 'SE = σ / √n.', `${s} / ${Math.sqrt(n)} = ${n3(se)} ms`, 'SE dương và giữ cố định khi chỉ đổi mức tin cậy.'],
            { tol: 0.01, unit: 'ms', wrongs: [['s-instead-of-se', s, `Trả lời ${s}`, 'Phải chia cho √n.']] }),
          numQ('w99', 'K', 'Toàn bộ độ rộng (cận trên − cận dưới = 2 · z₀,₉₉₅ · SE) của KTC 99% bằng bao nhiêu ms?', w99, '1 2', 'Nhân 2 × z₀,₉₉₅ × SE.',
            [`z₀,₉₉₅ ≈ 2,5758, SE = ${n3(se)}.`, 'Hai thanh cuối.', 'Độ rộng = 2 · z* · SE.', `2 × 2,5758 × ${n3(se)} = ${n3(w99)} ms`, `Rộng hơn KTC 95% (${n3(w95)} ms).`],
            { tol: 0.04, unit: 'ms', wrongs: [['confidence-width-dir', w95, 'Giữ nguyên độ rộng 95%', 'Tăng độ tin cậy làm z* tăng nên khoảng phải rộng hơn.'], ['s-instead-of-se', z99 * se, 'Chỉ tính một nửa độ rộng ME', 'Đề hỏi toàn bộ độ rộng U − L = 2·ME.']] }),
          pickQ('dir', 'C', 'Giữ nguyên dữ liệu mẫu (SE > 0), tăng mức tin cậy từ 95% lên 99% làm khoảng tin cậy thay đổi thế nào?', [
            ['Rộng hơn: muốn quy trình ít bỏ lọt μ hơn trên cùng lượng thông tin thì chiếc lưới buộc phải nới rộng ra', null, 'Đúng: đánh đổi kinh điển giữa độ tin cậy và độ hẹp (precision)!'],
            ['Hẹp hơn vì 99% nghe chính xác hơn 95%', 'confidence-width-dir', 'Muốn vừa 99% tin cậy vừa hẹp thì bắt buộc phải thu thêm cỡ mẫu n!'],
            ['Không đổi vì x̄ và SE không đổi', 'prob-mu-in-ci', 'Hệ số tới hạn z* (hoặc t*) tăng từ 1,96 lên 2,576.']
          ], '1 2', 'So thanh Độ rộng 95% và Độ rộng 99%.',
          [`99% rộng ${n3(w99)} ms > 95% rộng ${n3(w95)} ms.`, 'Hai thanh cuối.', 'Cùng mẫu: tin cậy ↑ ⇒ khoảng rộng ↑.', 'Nếu đòi tin cậy 100% thì khoảng phải là (−∞; +∞) — vô dụng!', 'Chỉ tăng cỡ mẫu n mới giúp hẹp khoảng mà không mất độ tin cậy.', 'Kiểm hệ số z*: 1,645 (90%) < 1,960 (95%) < 2,576 (99%).', 'Hiểu rõ sự đánh đổi này giúp giải thích vì sao không ai đặt mức tin cậy 99,999% cho mọi báo cáo.'])
        ]
      };
    }
  },
  {
    id: '6.2-S1-c', level: 'S1', context: 'diễn giải đúng nghĩa tần suất của KTC 95% và phân biệt với khoảng cá thể', structure: 'interpret-ci-frequentist', skills: ['prob-mu-in-ci', 's-instead-of-se'],
    sample: { xbar: 84, me: 5, n: 25 },
    draw: drawFrom({ xbar: [80, 84, 90], me: [4, 5, 6], n: [16, 25] }),
    valid: () => true,
    build: ({ xbar, me, n }) => ({
      prompt: `${DATA}Từ mẫu n = ${n} truy vấn, nhóm tính được khoảng tin cậy 95% cho độ trễ trung bình μ là [${xbar - me}; ${xbar + me}] ms.`,
      fig: I([[xbar - me, xbar + me, `KTC 95% cho μ`, xbar]], [], 'Độ trễ trung bình (ms)'),
      steps: [
        numQ('up', 'K', `Cận trên U = x̄ + ME của khoảng tin cậy trên bằng bao nhiêu ms?`, xbar + me, '0', 'Cộng x̄ với sai số biên ME.',
          [`x̄ = ${xbar}, ME = ${me}.`, 'Đoạn KTC.', 'U = x̄ + ME.', `${xbar} + ${me} = ${xbar + me} ms`, 'Đối xứng với cận dưới qua x̄.'],
          { unit: 'ms', wrongs: [['s-instead-of-se', xbar + 2 * me, 'Cộng 2·ME', 'Cận trên là x̄ + ME, còn 2·ME là toàn bộ độ rộng.']] }),
        pickQ('mean', 'C', `Câu nào diễn giải ĐÚNG ý nghĩa của con số “95%” đối với khoảng cụ thể [${xbar - me}; ${xbar + me}] ms vừa tính?`, [
          ['Khoảng này được dựng bởi quy trình mà nếu lặp lại trên nhiều mẫu độc lập thì khoảng 95% số khoảng tạo ra sẽ chứa hằng số μ', null, 'Đúng: 95% là độ tin cậy dài hạn của phương pháp dựng khoảng!'],
          [`Có 95% số truy vấn đơn lẻ của người dùng có độ trễ nằm trong [${xbar - me}; ${xbar + me}] ms`, 'prob-mu-in-ci', 'Sai nặng: đây là KTC cho TRUNG BÌNH μ (rộng theo SE), từng truy vấn lẻ tản rộng hơn nhiều theo σ!'],
          [`Tham số μ biến thiên ngẫu nhiên và có 95% thời gian rơi vào [${xbar - me}; ${xbar + me}] ms`, 'prob-mu-in-ci', 'μ là hằng số cố định; khoảng cụ thể vừa tính hoặc đã chứa μ, hoặc đã trượt!']
        ], '0', 'Khoảng tin cậy ước lượng cho μ hay cho từng cá thể Xᵢ?',
        [`KTC ước lượng cho trung bình μ, không phải cho từng truy vấn lẻ.`, 'Đoạn KTC.', 'Tần suất 95% thuộc về quy trình lấy mẫu ngẫu nhiên trước khi chốt số.', 'Sau khi thay số ra hai đầu mút cố định, không còn gì ngẫu nhiên trong biểu thức μ ∈ [a; b].', 'Khoảng chứa 95% cá thể rộng gấp khoảng √n lần KTC của trung bình!', 'Luôn ghi rõ “KTC 95% cho trung bình μ”.', 'Phân biệt KTC của trung bình μ với khoảng phân bố cá thể tránh cam kết SLA sai lầm ngoài thực tế.'])
      ]
    })
  },
  {
    id: '6.2-S2-a', level: 'S2', context: 'chọn đúng giữa Z và Student t (df = n − 1) trên mẫu nhỏ', structure: 'choose-z-vs-t-df', skills: ['z-when-sigma-unknown', 's-instead-of-se'],
    sample: { n: 9, s: 6 },
    draw: drawFrom({ n: [9, 16], s: [6, 8, 12] }),
    valid: ({ n, s }) => { const se = s / Math.sqrt(n); const t = studentTQuantile(0.975, n - 1); return apart([t * se, 1.959964 * se, studentTQuantile(0.975, n) * se], 0.02); },
    build: ({ n, s }) => {
      const df = n - 1; const se = s / Math.sqrt(n);
      const tRight = studentTQuantile(0.975, df); const zWrong = normalQuantile(0.975);
      return {
        prompt: `${DATA}Đo độ bền trên mẫu nhỏ n = ${n} chi tiết độc lập từ tổng thể Chuẩn (CHƯA biết σ, chỉ tính được s = ${s} từ mẫu). Lập KTC 95% hai phía.`,
        fig: T(['Hệ số tra bảng 95%', 'Giá trị', 'Khi nào dùng?'], [[`z* Chuẩn tắc`, n3(zWrong), 'Chỉ khi ĐÃ BIẾT σ tổng thể'], [`t* với df = n − 1`, `=${n3(tRight)}`, 'Khi CHƯA biết σ, dùng s từ mẫu']]),
        steps: [
          numQ('df', 'K', 'Bậc tự do df của phân phối Student t cần dùng ở đây là bao nhiêu?', df, 'r1', 'Tính df = n − 1.',
            [`n = ${n}.`, 'Hàng 2.', 'df = n − 1.', `${n} − 1 = ${df}`, 'Khớp bậc tự do của s².'],
            { wrongs: [['z-when-sigma-unknown', n, `Dùng df = n = ${n}`, 'Ước lượng s từ mẫu mất 1 bậc tự do nên df = n − 1.']] }),
          numQ('me', 'K', `Sai số biên ME = t*(df = ${df}) × (s / √n) bằng bao nhiêu?`, tRight * se, 'r0 r1', 'Dùng đúng t*(n − 1) nhân với s/√n.',
            [`t*(${df}) = ${n3(tRight)}, SE = ${s}/${Math.sqrt(n)} = ${n3(se)}.`, 'So hai hàng.', 'ME = t* × SE.', `${n3(tRight)} × ${n3(se)} = ${n3(tRight * se)}`, `Rộng hơn nếu dùng nhầm Z (${n3(zWrong * se)}).`, 'Dùng nhầm Z khi chưa biết σ trên mẫu nhỏ làm khoảng tin cậy hẹp giả tạo và tỷ lệ bao phủ thực tụt xuống dưới 95%.'],
            { tol: 0.02, wrongs: [['z-when-sigma-unknown', zWrong * se, 'Dùng z* = 1,96 thay vì t*', 'Mẫu nhỏ chưa biết σ bắt buộc dùng Student t!'], ['s-instead-of-se', tRight * s, 'Quên chia cho √n', 'Phải nhân t* với SE = s/√n.']] })
        ]
      };
    }
  },
  {
    id: '6.2-S2-b', level: 'S2', context: 'tách x̄, ME và s từ một khoảng tin cậy [L; U] đã công bố', structure: 'recover-from-ci-bounds', skills: ['s-instead-of-se', 'confidence-width-dir', 'z-when-sigma-unknown'],
    sample: { lo: 246, hi: 254, n: 16 },
    draw: drawFrom({ lo: [244, 246, 248], hi: [252, 254, 256], n: [16, 25] }),
    valid: ({ lo, hi }) => hi > lo + 2,
    build: ({ lo, hi, n }) => {
      const xbar = (lo + hi) / 2; const me = (hi - lo) / 2;
      const z = 2; // giả sử hệ số làm tròn 2 cho câu đọc ngược SE, hoặc dùng t chính xác
      const t = studentTQuantile(0.975, n - 1); const se = me / t; const s = se * Math.sqrt(n);
      return {
        prompt: `${DATA}Một báo cáo ghi KTC 95% (dùng Student t trên mẫu n = ${n}, t* = ${n3(t)}) cho trung bình khối lượng là [${lo}; ${hi}] g.`,
        fig: I([[lo, hi, `KTC 95%: [${lo}; ${hi}]`, xbar]], [], 'Khối lượng (g)'),
        steps: [
          numQ('me', 'K', 'Sai số biên ME (nửa độ rộng của khoảng) bằng bao nhiêu gam?', me, 'e0', 'Tính (U − L) / 2 (chú ý chia 2!).',
            [`L = ${lo}, U = ${hi}.`, 'Hai đầu mút khoảng.', 'ME = (U − L) / 2.', `(${hi} − ${lo}) / 2 = ${n2(me)} g`, `Tâm khoảng là x̄ = ${n2(xbar)} g.`],
            { unit: 'g', wrongs: [['confidence-width-dir', hi - lo, `Lấy luôn U − L = ${hi - lo}`, 'U − L là toàn bộ độ rộng 2·ME; sai số biên ME chỉ bằng một nửa!']] }),
          numQ('s', 'K', `Từ ME = ${n2(me)} g và t* = ${n3(t)}, khôi phục độ lệch chuẩn mẫu s của từng gói (với n = ${n}) bằng bao nhiêu gam?`, s, '0', 'Tính SE = ME / t*, rồi nhân với √n để ra s!',
            [`SE = ${n2(me)} / ${n3(t)} = ${n3(se)}; nhân √${n} = ${Math.sqrt(n)}.`, 'Toàn khoảng.', 's = SE × √n = (ME / t*) × √n.', `${n3(se)} × ${Math.sqrt(n)} = ${n2(s)} g`, `Lớn gấp ${Math.sqrt(n)} lần SE.`, 'Đọc ngược từ KTC ra s cho thấy độ biến động của từng gói lẻ luôn rộng gấp √n lần sai số chuẩn của trung bình.'],
            { tol: 0.03, unit: 'g', wrongs: [['s-instead-of-se', se, `Dừng lại ở SE = ${n3(se)}`, 'Đó mới là SE của x̄; phải nhân √n mới ra độ lệch chuẩn s của từng gói!'], ['z-when-sigma-unknown', (me / 1.959964) * Math.sqrt(n), 'Chia ME cho 1,96 thay vì t*', 'Báo cáo dùng Student t nên phải chia cho t*.']] })
        ]
      };
    }
  },
  {
    id: '6.2-S2-c', level: 'S2', context: 'mô phỏng 30 khoảng tin cậy: tỷ lệ phủ thực nghiệm không bị ép đúng 95%', structure: 'empirical-coverage-binomial', skills: ['prob-mu-in-ci', 'confidence-width-dir'],
    sample: { k: 28, reps: 30 },
    draw: drawFrom({ k: [27, 28, 29], reps: [30, 40] }),
    valid: ({ k, reps }) => Math.abs(k / reps - 0.95) > 0.005 && k < reps,
    build: ({ k, reps }) => ({
      prompt: `${DATA}Chạy mô phỏng độc lập B = ${reps} lần quy trình KTC 95% (từ tổng thể Chuẩn đúng giả thiết) thì đếm được ${k} khoảng chứa tâm thật μ và ${reps - k} khoảng trượt (tô đỏ).`,
      fig: B([['Khoảng chứa μ', k], ['Khoảng trượt μ', reps - k]]),
      steps: [
        numQ('rate', 'K', `Tỷ lệ bao phủ thực nghiệm trong ${reps} lần mô phỏng này là bao nhiêu?`, k / reps, '0 1', 'Chia số khoảng chứa μ cho tổng số khoảng mô phỏng B.',
          [`${k} trên ${reps} khoảng.`, 'Hai thanh.', 'Tỷ lệ phủ thực nghiệm = k / B.', `${k} / ${reps} = ${num(k / reps, 4)}`, 'Gần 95% nhưng không nhất thiết bằng khít 95,00%!'],
          { pct: true, tol: 0.002, wrongs: [['prob-mu-in-ci', 0.95, 'Ghi cứng 95% mà không đếm', 'Tần suất thực nghiệm trên B hữu hạn biến động theo Nhị thức B(B; 0,95), không bị ép bằng đúng 95%!']] }),
        pickQ('why', 'C', `Thấy ${k}/${reps} ≠ 95% tròn trĩnh, nhận xét nào đúng về mô phỏng trên?`, [
          [`Hoàn toàn bình thường: số khoảng phủ μ trong ${reps} lần thử tuân theo Nhị thức B(${reps}; 0,95); chỉ khi B → ∞ tỷ lệ phủ mới hội tụ về 95%`, null, 'Đúng: mô phỏng trung thực không bao giờ ngụy tạo số khoảng trúng để ép khớp 95%!'],
          ['Chứng tỏ công thức Student t bị lập trình sai vì không đạt đúng 95,0%', 'prob-mu-in-ci', 'Với B = 30, 0,95×30 = 28,5 thậm chí không phải số nguyên — không lần chạy 30 mẫu nào ra đúng 95,0% được!'],
          ['Phải tăng độ tin cậy lên 99% để không bao giờ có khoảng màu đỏ nào trượt', 'confidence-width-dir', 'Ngay cả ở 99% vẫn có trung bình 1% số khoảng trượt khi lặp đủ nhiều lần.']
        ], '0 1', 'Tích 0,95 × 30 = 28,5 có phải số nguyên không?',
        [`E(số khoảng trúng) = 0,95 × ${reps} = ${num(0.95 * reps, 2)}.`, 'Cả hai thanh.', 'Bản thân mỗi khoảng trúng/trượt là một phép thử Bernoulli(0,95).', 'Đó chính là hình ảnh trực quan sắc nét nhất của xác suất tần suất.', 'Chỉ khi tổng thể vi phạm nặng giả thiết (hoặc dùng Z thay t ở n = 4), tỷ lệ phủ dài hạn với B = 10.000 mới tụt hẳn dưới 95%.', 'Kiểm với B = 10.000 lần để phân biệt nhiễu mô phỏng với lỗi phương pháp.', 'Hiểu dao động của chính tỷ lệ bao phủ giúp đọc kết quả mô phỏng Monte Carlo một cách khoa học.'])
      ]
    })
  },
  {
    id: '6.2-S3-a', level: 'S3', transfer: true, context: 'dùng KTC 95% của trung bình để đánh giá định mức đóng gói và SLA cá thể', structure: 'ci-decision-vs-individual-sla', skills: ['prob-mu-in-ci', 's-instead-of-se', 'z-when-sigma-unknown'],
    sample: { xbar: 248.5, s: 2, n: 16 },
    draw: drawFrom({ xbar: [248, 248.5], s: [2], n: [16, 25] }),
    valid: ({ xbar, s, n }) => xbar + studentTQuantile(0.975, n - 1) * s / Math.sqrt(n) < 249.8,
    build: ({ xbar, s, n }) => {
      const t = studentTQuantile(0.975, n - 1); const se = s / Math.sqrt(n);
      const hi = xbar + t * se; const lo = xbar - t * se;
      return {
        prompt: `${DATA}Định mức ghi trên bao bì là 250 g. Cân ngẫu nhiên n = ${n} gói được x̄ = ${num(xbar)} g, s = ${s} g (chưa biết σ, t* = ${n3(t)}) để lập KTC 95% cho μ.`,
        fig: I([[lo, hi, 'KTC 95% cho μ', xbar]], [[250, 'Định mức 250 g']], 'Khối lượng (g)'),
        steps: [
          numQ('hi', 'K', 'Cận trên U = x̄ + t*·(s/√n) của KTC 95% bằng bao nhiêu gam?', hi, 'e0', 'Tính x̄ + t* × (s / √n).',
            [`x̄ = ${num(xbar)}, SE = ${n2(se)}, t* = ${n3(t)}.`, 'Đầu mút phải.', 'U = x̄ + t*·SE.', `${num(xbar)} + ${n3(t * se)} = ${n2(hi)} g`, 'Nằm thấp hơn hẳn mốc 250 g!'],
            { tol: 0.03, unit: 'g', wrongs: [['s-instead-of-se', xbar + t * s, 'Cộng t*·s (quên chia √n)', 'Phải nhân t* với SE = s/√n.']] }),
          pickQ('act', 'T', 'Từ hình KTC nằm hoàn toàn bên trái mốc 250 g, kết luận vận hành nào đúng và không vượt quá phạm vi của KTC?', [
            [`Có bằng chứng ở mức 95% rằng trung bình quy trình μ đang thấp hơn định mức 250 g (cần hiệu chỉnh máy), nhưng KHÔNG có nghĩa mọi gói lẻ đều nằm trong [${n2(lo)}; ${n2(hi)}] g`, null, 'Đúng: vừa ra quyết định đúng về tâm quy trình μ, vừa tránh nhầm KTC với khoảng của từng gói!'],
            [`Khẳng định chắc chắn 100% không có gói nào trong kho nặng trên 250 g vì cận trên < 250 g`, 'prob-mu-in-ci', `Từng gói dao động với s = ${s} g (lớn hơn SE nhiều) nên vẫn có những gói lẻ vượt 250 g!`],
            ['Đổi sang dùng Z thay cho t để nới rộng khoảng chạm tới 250 g', 'z-when-sigma-unknown', 'Z nhỏ hơn t nên dùng Z khoảng càng hẹp hơn, hơn nữa chọn phương pháp để ép kết quả là gian lận thống kê!']
          ], '0 v0', 'So toàn bộ đoạn KTC với vạch 250 g, đồng thời nhớ s > SE.',
          [`U = ${n2(hi)} < 250 g.`, 'Đoạn KTC và vạch 250 g.', 'KTC 95% không chứa μ₀ = 250 tương đương kiểm định t hai phía bác bỏ μ = 250 ở α = 5%.', 'Nhưng cá thể Xᵢ vẫn trải rộng khoảng x̄ ± 2s.', 'Đây là cầu nối trực tiếp từ Chương 6 (Ước lượng) sang Chương 7 (Kiểm định).', 'Kiểm giả định mẫu lấy ngẫu nhiên trải đều ca sản xuất.', 'Một biểu đồ KTC đặt cạnh mốc chuẩn vừa cho quyết định có lệch hay không, vừa cho thấy độ lớn mức lệch thực tế.'])
        ]
      };
    }
  },
  {
    id: '6.2-S3-b', level: 'S3', transfer: true, context: 'trường hợp biên độ lệch chuẩn mẫu s = 0 trên mẫu hữu hạn', structure: 'zero-s-degenerate-ci', skills: ['s-instead-of-se', 'prob-mu-in-ci', 'z-when-sigma-unknown'],
    sample: { val: 120, n: 5 },
    draw: drawFrom({ val: [100, 120, 250], n: [4, 5, 6] }),
    valid: () => true,
    build: ({ val, n }) => ({
      prompt: `${DATA}Đo thời gian phản hồi bằng đồng hồ chỉ hiển thị chẵn chục mili-giây, cả n = ${n} lần đều hiện ${val} ms (nên s = 0 ms).`,
      fig: F([['Công thức máy móc x̄ ± t*·s/√n', `[${val}; ${val}] (độ rộng = 0!)`], ['Thực tế đo lường', 'Sai số làm tròn đồng hồ ±5 ms che mờ biến thiên thật']]),
      steps: [
        numQ('me', 'K', 'Nếu thay thẳng s = 0 vào công thức ME = t* · s / √n thì ME hình thức ra bao nhiêu?', 0, '0', 'Tử số bằng 0.',
          [`s = 0, n = ${n}.`, 'Ô đầu.', 't* × 0 / √n = 0.', '0', 'Khoảng suy biến thành một điểm duy nhất — cảnh báo đỏ!'],
          { wrongs: [['s-instead-of-se', val / Math.sqrt(n), 'Chia giá trị trung bình cho √n', 'Tử số của SE là s = 0, không phải x̄.']] }),
        pickQ('warn', 'T', `Có được báo cáo “chắc chắn 95% độ trễ trung bình thật đúng bằng ${val},000 ms không sai một phần nghìn nào” không?`, [
          ['Không: s = 0 do độ phân giải đo quá thô (hoặc mẫu nhỏ trùng giá trị); công thức t giả định biến liên tục Chuẩn bị vi phạm, cần tính cả bất định làm tròn của thiết bị', null, 'Đúng: khoảng độ rộng 0 trên dữ liệu làm tròn là ảo tưởng độ chính xác!'],
          ['Được: vì công thức toán học t-CI đã cho ra [120; 120] hợp lệ', 'prob-mu-in-ci', 'Công thức chỉ đáng tin khi giả định phân phối liên tục Chuẩn được đáp ứng.'],
          ['Chỉ cần đổi sang dùng Z = 1,96 thì khoảng sẽ rộng ra', 'z-when-sigma-unknown', '1,96 × 0 vẫn bằng 0! Vấn đề nằm ở dữ liệu bị lượng tử hóa thô.']
        ], '0 1', 'Một đồng hồ làm tròn tới hàng chục có đo được độ chính xác phần nghìn không?',
        ['Lượng tử hóa thô làm s = 0 giả tạo.', 'Cả hai ô.', 'Mọi công thức KTC đều đứng trên giả thiết mô hình dữ liệu.', 'Trong đo lường kỹ thuật (GUM), phải cộng phương sai độ phân giải thiết bị (Δ²/12) vào bất định.', 'Hệ thống Visual Lens cũng chủ động chặn s ≤ 0 khi dựng KTC chuẩn.', 'Kiểm đơn vị làm tròn của log trước khi chạy CI.', 'Nhận biết giới hạn khi s = 0 ngăn những báo cáo KTC độ rộng bằng không phản khoa học.'])
      ]
    })
  },
  {
    id: '6.2-S3-c', level: 'S3', transfer: true, context: 'so sánh báo cáo khi biết σ lịch sử vs khi quy trình vừa thay đổi', structure: 'historical-sigma-validity', skills: ['z-when-sigma-unknown', 'confidence-width-dir', 's-instead-of-se'],
    sample: { sNew: 6, sigOld: 3, n: 9 },
    draw: drawFrom({ sNew: [6, 8], sigOld: [3, 4], n: [9, 16] }),
    valid: ({ sNew, sigOld }) => sNew >= 2 * sigOld,
    build: ({ sNew, sigOld, n }) => {
      const df = n - 1; const t = studentTQuantile(0.975, df);
      const meT = t * sNew / Math.sqrt(n); const meZOld = normalQuantile(0.975) * sigOld / Math.sqrt(n);
      return {
        prompt: `${DATA}Máy cũ từng có σ_lịch_sử = ${sigOld} g. Sau khi thay đầu vòi mới, kỹ sư mới cân thử n = ${n} gói thấy độ lệch chuẩn mẫu lên tới s = ${sNew} g (t*₀,₉₇₅(${df}) = ${n3(t)}).`,
        fig: T(['Cách tính KTC 95%', 'Công thức biên sai số', 'ME (g)'], [['Dùng σ cũ + Z (nguy hiểm)', `1,96 × ${sigOld}/√${n}`, `=${n3(meZOld)}`], [`Dùng s mới + t(df = ${df})`, `${n3(t)} × ${sNew}/√${n}`, `=${n3(meT)}`]]),
        steps: [
          numQ('met', 'K', 'Nếu dùng đúng dữ liệu mẫu mới với Student t, sai số biên ME bằng bao nhiêu gam?', meT, 'r1', 'Tính t*(n − 1) × s_mới / √n.',
            [`t*(${df}) = ${n3(t)}, s = ${sNew}, √${n} = ${Math.sqrt(n)}.`, 'Hàng 2.', 'ME = t* × s / √n.', `${n3(t)} × ${sNew} / ${Math.sqrt(n)} = ${n3(meT)} g`, `Rộng hơn gấp hơn 2 lần so với dùng σ cũ (${n3(meZOld)} g).`],
            { tol: 0.03, unit: 'g', wrongs: [['z-when-sigma-unknown', meZOld, 'Dùng Z với σ lịch sử cũ', 'Vòi máy đã thay mới nên σ cũ không còn đại diện cho quy trình mới!'], ['s-instead-of-se', t * sNew, 'Quên chia cho √n', 'Phải chia cho √n.']] }),
          pickQ('choice', 'T', 'Kỹ sư muốn dùng Z với σ_lịch_sử cũ vì thấy khoảng ra hẹp hơn nhiều. Quyết định thẩm định nào đúng?', [
            ['Bác bỏ cách dùng σ cũ: quy trình vừa thay đổi phần cứng (s mới gấp đôi σ cũ) nên không được giả định biết σ; bắt buộc dùng Student t với s của mẫu mới', null, 'Đúng: ngoài sách bài tập, hầu như không bao giờ được coi σ cũ là “đã biết chắc” sau khi can thiệp hệ thống!'],
            ['Đồng ý dùng σ cũ với Z vì khoảng càng hẹp báo cáo càng thuyết phục', 'confidence-width-dir', 'Hẹp do dùng tham số sai làm tỷ lệ bao phủ thực sụp đổ nghiêm trọng!'],
            ['Dùng Z = 1,96 nhân với s mới là đủ', 'z-when-sigma-unknown', 'Dùng s ước lượng từ mẫu nhỏ n = 9–16 thì phải đi với phân phối Student t, không phải Z.']
          ], 'r0 r1', 'Khi thay phần cứng mới, độ ổn định σ cũ còn hiệu lực không?',
          [`s mới = ${sNew} >> σ cũ = ${sigOld}.`, 'Cả hai hàng.', 'Trong thực tế công nghiệp, “biết σ” gần như luôn là giả định đáng ngờ nên Student t là mặc định an toàn.', 'Khi n lớn (như n ≥ 100), t* tự động hội tụ sát 1,96 nên dùng t không hề thiệt gì.', 'Tuyệt đối không chọn công thức chỉ vì nó cho khoảng hẹp đẹp mắt hơn.', 'Kiểm tra cả biến động s mới bằng bài 5.5 (χ²).', 'Student t là lựa chọn trung thực và an toàn mặc định cho gần như mọi bài toán ước lượng trung bình thực tế.'])
        ]
      };
    }
  },
  {
    id: '6.2-F-a', level: 'F', context: 'tách s của mẫu và SE = s / √n', structure: 'base-s-to-se', skills: ['s-instead-of-se', 'unsure'],
    sample: { s: 8, n: 16 },
    draw: drawFrom({ s: [6, 8, 10, 12], n: [9, 16, 25] }),
    valid: ({ s, n }) => apart([s / Math.sqrt(n), s, s / n], 0.3),
    build: ({ s, n }) => ({
      prompt: `${DATA}Mẫu cỡ n = ${n} có độ lệch chuẩn mẫu s = ${s} g.`,
      fig: F([['Độ lệch chuẩn mẫu s (từng gói)', `${s} g`], ['Sai số chuẩn SE = s / √n (của x̄)', `=${n3(s / Math.sqrt(n))} g`]]),
      steps: [numQ('se', 'K', 'Sai số chuẩn SE = s / √n dùng trong công thức KTC bằng bao nhiêu gam?', s / Math.sqrt(n), '0 1', 'Chia s cho √n.',
        [`s = ${s}, √${n} = ${Math.sqrt(n)}.`, 'Hai ô.', 'SE = s / √n.', `${s} / ${Math.sqrt(n)} = ${n3(s / Math.sqrt(n))} g`, 'Nhỏ hơn s.', 'Bước đầu tiên khi lập KTC cho μ luôn là đổi từ s sang SE = s/√n.'],
        { tol: 0.02, unit: 'g', wrongs: [['s-instead-of-se', s, `Giữ nguyên s = ${s}`, 'Phải chia s cho √n để ra SE.']] })]
    })
  },
  {
    id: '6.2-F-b', level: 'F', context: 'xác định bậc tự do Student t khi chưa biết σ', structure: 'base-t-df', skills: ['z-when-sigma-unknown', 'unsure'],
    sample: { n: 16 },
    draw: drawFrom({ n: [10, 16, 20, 25] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Mẫu gồm n = ${n} quan sát gần Chuẩn, chưa biết σ tổng thể nên dùng phân phối Student t để lập KTC cho μ.`,
      fig: F([['Cỡ mẫu n', n], ['Bậc tự do df = n − 1', `=${n - 1}`]]),
      steps: [numQ('df', 'K', 'Cần tra phân vị t* ở bậc tự do df bằng bao nhiêu?', n - 1, '0 1', 'Tính n − 1.',
        [`n = ${n}.`, 'Hai ô.', 'df = n − 1.', `${n} − 1 = ${n - 1}`, 'Nhỏ hơn n đúng 1 đơn vị.', 'Chưa biết σ tổng thể → dùng Student t với bậc tự do df = n − 1.'],
        { wrongs: [['z-when-sigma-unknown', n, `Trả lời ${n}`, 'Bậc tự do của Student t một mẫu là n − 1.']] })]
    })
  },
  {
    id: '6.2-F-c', level: 'F', context: 'tìm tâm x̄ từ hai đầu mút khoảng tin cậy đối xứng', structure: 'base-ci-midpoint', skills: ['confidence-width-dir', 'unsure'],
    sample: { lo: 76, hi: 84 },
    draw: drawFrom({ lo: [74, 76, 80], hi: [84, 88, 90] }),
    valid: ({ lo, hi }) => hi > lo + 2,
    build: ({ lo, hi }) => ({
      prompt: `${DATA}Khoảng tin cậy đối xứng x̄ ± ME cho trung bình μ tính được từ mẫu là [${lo}; ${hi}].`,
      fig: I([[lo, hi, `[${lo}; ${hi}]`, (lo + hi) / 2]], [], 'Giá trị'),
      steps: [numQ('mid', 'K', 'Trung bình mẫu x̄ (tâm của khoảng) bằng bao nhiêu?', (lo + hi) / 2, 'm0', 'Lấy trung bình cộng hai đầu mút (L + U) / 2.',
        [`L = ${lo}, U = ${hi}.`, 'Điểm tâm giữa khoảng.', 'x̄ = (L + U) / 2.', `(${lo} + ${hi}) / 2 = ${(lo + hi) / 2}`, 'Cách đều hai đầu mút.', 'Khoảng tin cậy của trung bình luôn có tâm đặt đúng tại thống kê mẫu x̄.'],
        { wrongs: [['confidence-width-dir', hi - lo, 'Lấy hiệu U − L', 'U − L là độ rộng khoảng, còn tâm x̄ là (L + U)/2.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  's-instead-of-se': {
    title: 'Độ lệch chuẩn mẫu s vs Sai số chuẩn SE = s / √n', cases: [
      { name: 'Sai: x̄ ± t* · s', fig: F([['250 ± 2,131 × 4', 'Quên chia √16 = 4 → rộng gấp 4 lần!']]), hl: '0', text: 'Nhầm độ tản của 1 gói với độ bất định của trung bình.' },
      { name: 'Đúng: x̄ ± t* · (s/√n)', fig: F([['250 ± 2,131 × (4/4)', 'SE = 1 g → KTC [247,87; 252,13]']]), hl: '0', text: 'Trung bình 16 gói ổn định hơn 1 gói lẻ.' }],
    ask: 'Bạn đã chia s cho √n để ra SE trước khi nhân hệ số tới hạn chưa?'
  },
  'z-when-sigma-unknown': {
    title: 'Biết σ (dùng Z) vs Chưa biết σ (dùng Student t với df = n − 1)', cases: [
      { name: 'Biết chắc σ tổng thể', fig: F([['z*₀,₉₇₅ = 1,960', 'Không phụ thuộc n']]), hl: '0', text: 'Hiếm gặp ngoài thực tế.' },
      { name: 'Dùng s từ mẫu (n = 16)', fig: F([['t*₀,₉₇₅(15) = 2,131', 'Rộng hơn Z để bù bất định của s']]), hl: '0', text: 'Bắt buộc dùng khi ước lượng σ bằng s.' }],
    ask: 'Độ lệch chuẩn trong đề là σ tổng thể đã biết hay s tính từ mẫu?'
  },
  'prob-mu-in-ci': {
    title: 'Ý nghĩa đúng của “95% tin cậy”', cases: [
      { name: 'Hiểu sai', fig: F([['95% gói nằm trong KTC', 'Hoặc μ nhảy ra nhảy vào KTC']]), hl: '0', text: 'μ đứng yên, và từng gói lẻ trải rộng theo s.' },
      { name: 'Hiểu đúng', fig: F([['100 lần lấy mẫu dựng lưới', '~95 chiếc lưới chụp trúng cọc μ']]), hl: '0', text: '95% là độ tin cậy của quy trình dựng khoảng.' }],
    ask: 'Thứ ngẫu nhiên lặp lại là tham số μ hay chiếc lưới khoảng tin cậy?'
  }
};
contrasts['confidence-width-dir'] = contrasts['z-when-sigma-unknown'];
contrasts.default = contrasts['s-instead-of-se'];
