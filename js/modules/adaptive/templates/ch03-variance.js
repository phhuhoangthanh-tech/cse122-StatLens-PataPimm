/** Bài 3.2 · Phương sai Var(X) và độ lệch chuẩn SD(X). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'mean-only': { dim: 'C', label: 'Thấy trung bình bằng nhau nên tưởng mức ổn định như nhau' },
  'signed-deviation': { dim: 'K', label: 'Không bình phương độ lệch (x − μ) nên âm dương triệt tiêu thành 0' },
  'var-vs-sd': { dim: 'K', label: 'Nhầm phương sai (đơn vị²) với độ lệch chuẩn (cùng đơn vị X)' },
  'forgot-square-mean': { dim: 'K', label: 'Quên trừ μ² trong công thức E(X²) − [E(X)]²' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '3.2-S1-a', level: 'S1', context: 'hai nhóm thời gian phản hồi [4,5,6] và [1,5,9]', structure: 'same-mean-compare', skills: ['mean-only', 'signed-deviation', 'var-vs-sd'],
    sample: { d1: 1, d2: 4, m: 5 },
    draw: drawFrom({ d1: [1, 2], d2: [4, 5, 6], m: [5, 10, 15] }),
    valid: ({ d1, d2 }) => d2 > d1 + 1 && apart([2 * d2 * d2 / 3, Math.sqrt(2 * d2 * d2 / 3), 2 * d1 * d1 / 3, 0], 0.5),
    build: ({ d1, d2, m }) => {
      const v1 = 2 * d1 * d1 / 3; const v2 = 2 * d2 * d2 / 3; const sd2 = Math.sqrt(v2);
      return {
        prompt: `${DATA}Hai máy chủ có cùng trung bình ${m} giây (3 mức đều xác suất 1/3): máy A nhận {${m - d1}; ${m}; ${m + d1}}, máy B nhận {${m - d2}; ${m}; ${m + d2}}.`,
        fig: T(['Máy', 'Giá trị', 'E(X)', 'Var(X)', 'SD(X)'], [['A', `${m - d1}, ${m}, ${m + d1}`, m, `=${n2(v1)}`, `=${n2(Math.sqrt(v1))}`], ['B', `${m - d2}, ${m}, ${m + d2}`, m, `=${n2(v2)}`, `=${n2(sd2)}`]]),
        steps: [
          numQ('varB', 'K', 'Phương sai Var(B) là bao nhiêu (giây²)?', v2, 'r1', 'Bình phương độ lệch từng điểm so với μ rồi lấy trung bình.',
            [`B: {${m - d2}; ${m}; ${m + d2}}, μ = ${m}.`, 'Hàng B.', 'Var = [(−d)² + 0² + d²]/3.', `(${d2 * d2} + 0 + ${d2 * d2})/3 = ${n2(v2)}`, `Lớn hơn Var(A) = ${n2(v1)}.`],
            { tol: 0.02, unit: 'giây²', wrongs: [['signed-deviation', 0, 'Cộng độ lệch có dấu −d + 0 + d', 'Độ lệch âm và dương triệt tiêu; phải bình phương.'], ['var-vs-sd', sd2, 'Lấy căn bậc hai', 'Đề hỏi phương sai, chưa lấy căn.'], ['mean-only', v1, 'Lấy phương sai của máy A', 'Máy B tản rộng hơn nhiều.']] }),
          numQ('sdB', 'K', 'Độ lệch chuẩn SD(B) là bao nhiêu giây?', sd2, 'c4', 'Lấy căn bậc hai của phương sai để quay về đơn vị giây.',
            [`Var(B) = ${n2(v2)} giây².`, 'Cột cuối SD(X).', 'SD(B) = √Var(B).', `√${n2(v2)} = ${n2(sd2)}`, 'Cùng đơn vị giây, nhỏ hơn khoảng lệch cực đại.'],
            { tol: 0.02, unit: 'giây', wrongs: [['var-vs-sd', v2, 'Giữ nguyên phương sai', 'Phương sai mang đơn vị giây².'], ['signed-deviation', 2 * d2 / 3, 'Lấy trung bình |x − μ|', 'SD là căn của trung bình bình phương.']] }),
          pickQ('stable', 'C', 'Cùng trung bình, máy nào ổn định hơn?', [
            ['Máy A vì phương sai và độ lệch chuẩn nhỏ hơn nhiều', null, 'Đúng: dữ liệu tập trung sát tâm hơn.'],
            ['Như nhau vì cùng trung bình', 'mean-only', 'Trung bình không cho biết độ phân tán.'],
            ['Máy B vì có giá trị nhỏ hơn ở mức thấp nhất', 'signed-deviation', 'Mức cao nhất của B cũng trễ hơn rất nhiều.']
          ], 'r0 r1', 'So cột Var(X) hai hàng.',
          [`Var(A) = ${n2(v1)} < Var(B) = ${n2(v2)}.`, 'Hai hàng.', 'Cùng trung bình, phương sai nhỏ hơn thì ổn định hơn.', 'Độ rộng gấp nhiều lần làm phương sai tăng theo bình phương.', 'Nếu mọi điểm đều bằng μ thì Var = 0.', 'Kiểm đơn vị của Var và SD.', 'Luôn đọc cả trung bình và phương sai trước khi đánh giá độ ổn định.'])
        ]
      };
    }
  },
  {
    id: '3.2-S1-b', level: 'S1', context: 'phương sai biến hai trạng thái đối xứng', structure: 'symmetric-two-point', skills: ['var-vs-sd', 'signed-deviation', 'forgot-square-mean'],
    sample: { m: 10, d: 3 },
    draw: drawFrom({ m: [6, 8, 10, 12], d: [2, 3, 4, 5] }),
    valid: ({ m, d }) => apart([d * d, d, m * m + d * d, 0], 0.5),
    build: ({ m, d }) => ({
      prompt: `${DATA}Biến X nhận ${m - d} (50%) hoặc ${m + d} (50%), nên kỳ vọng μ = ${m}.`,
      fig: T(['Giá trị x', 'x − μ', '(x − μ)²', 'Xác suất'], [[m - d, -d, `=${d * d}`, '50%'], [m + d, d, `=${d * d}`, '50%']]),
      steps: [
        numQ('var', 'K', 'Phương sai Var(X) bằng bao nhiêu?', d * d, 'c2', 'Nhân (x − μ)² với xác suất rồi cộng.',
          [`Độ lệch ±${d}, bình phương đều là ${d * d}.`, 'Cột (x − μ)².', 'Var(X) = E[(X − μ)²].', `0,5×${d * d} + 0,5×${d * d} = ${d * d}`, 'Dương vì hai điểm cách đều tâm.'],
          { wrongs: [['var-vs-sd', d, 'Trả lời độ lệch chuẩn', 'Cần bình phương khoảng cách để ra phương sai.'], ['signed-deviation', 0, 'Cộng −d và +d', 'Phải bình phương trước khi cộng.'], ['forgot-square-mean', m * m + d * d, 'Tính E(X²) mà quên trừ μ²', 'Var(X) = E(X²) − μ².']] }),
        numQ('sd', 'K', 'Độ lệch chuẩn SD(X) bằng bao nhiêu?', d, 'c1', 'Lấy căn bậc hai của Var(X).',
          [`Var(X) = ${d * d}.`, 'Cột x − μ.', 'SD(X) = √Var(X).', `√${d * d} = ${d}`, 'Đúng bằng khoảng cách từ mỗi điểm tới tâm.', 'Độ lệch chuẩn trả kết quả về đúng đơn vị đo ban đầu của biến.'],
          { wrongs: [['var-vs-sd', d * d, 'Quên lấy căn', 'SD là căn bậc hai của phương sai.']] })
      ]
    })
  },
  {
    id: '3.2-S1-c', level: 'S1', context: 'biến nhị phân thành công / thất bại', structure: 'bernoulli-var', skills: ['forgot-square-mean', 'var-vs-sd', 'signed-deviation'],
    sample: { p: 20 },
    draw: drawFrom({ p: [10, 20, 30, 40, 80] }),
    valid: ({ p }) => { const v = (p / 100) * (1 - p / 100); return apart([v, Math.sqrt(v), p / 100], 0.03); },
    build: ({ p }) => {
      const pr = p / 100; const v = pr * (1 - pr); const sd = Math.sqrt(v);
      return {
        prompt: `${DATA}Biến chỉ báo X = 1 với xác suất ${p}% và X = 0 với xác suất ${100 - p}%. Do đó E(X) = ${n2(pr)} và E(X²) = ${n2(pr)}.`,
        fig: F([['E(X)', n2(pr)], ['E(X²)', n2(pr)], ['Var(X) = E(X²) − [E(X)]²', `=${num(v, 4)}`], ['SD(X)', `=${num(sd, 4)}`]]),
        steps: [
          numQ('var', 'K', 'Phương sai Var(X) là bao nhiêu?', v, '0 1 2', 'Dùng công thức E(X²) − [E(X)]² = p − p².',
            [`E(X) = ${n2(pr)}, E(X²) = ${n2(pr)}.`, 'Ba ô đầu.', 'Var(X) = E(X²) − [E(X)]² = p(1 − p).', `${n2(pr)} − ${n2(pr)}² = ${num(v, 4)}`, 'Luôn ≤ 0,25.'],
            { tol: 0.002, wrongs: [['forgot-square-mean', pr, 'Lấy luôn E(X²)', 'Quên trừ [E(X)]².'], ['var-vs-sd', sd, 'Lấy căn bậc hai', 'Đề đang hỏi phương sai.'], ['signed-deviation', 0, 'Cho rằng bằng 0', 'Chỉ bằng 0 khi p = 0 hoặc p = 1.']] }),
          numQ('sd', 'K', 'Độ lệch chuẩn SD(X) là bao nhiêu?', sd, '2 3', 'Lấy căn của Var(X).',
            [`Var(X) = ${num(v, 4)}.`, 'Ô cuối.', 'SD(X) = √Var(X).', `√${num(v, 4)} = ${num(sd, 4)}`, 'Lớn hơn Var(X) vì Var < 1.', 'Công thức p(1−p) là nền tảng cho phương sai của mọi biến chỉ báo.'],
            { tol: 0.003, wrongs: [['var-vs-sd', v, 'Giữ nguyên Var(X)', 'Cần lấy căn bậc hai.']] })
        ]
      };
    }
  },
  {
    id: '3.2-S2-a', level: 'S2', context: 'tính phương sai bằng công thức rút gọn', structure: 'shortcut-formula', skills: ['forgot-square-mean', 'var-vs-sd', 'signed-deviation'],
    sample: { p0: 40, p1: 30, p2: 30 },
    draw: drawFrom({ p0: [20, 30, 40], p1: [30, 40, 50], p2: [10, 20, 30] }),
    valid: ({ p0, p1, p2 }) => { if (p0 + p1 + p2 !== 100) return false; const e = (p1 + 2 * p2) / 100; const e2 = (p1 + 4 * p2) / 100; const v = e2 - e * e; return apart([v, e2, Math.sqrt(v), e], 0.06) && [p1 / 100, 2 * p2 / 100, 4 * p2 / 100].every((x) => Math.abs(v - x) > 0.04); },
    build: ({ p0, p1, p2 }) => {
      const e = (p1 + 2 * p2) / 100; const e2 = (p1 + 4 * p2) / 100; const v = e2 - e * e;
      return {
        prompt: `${DATA}Số lỗi mỗi ca: 0 lỗi (${p0}%), 1 lỗi (${p1}%), 2 lỗi (${p2}%).`,
        fig: T(['x', 'x²', 'p', 'x·p', 'x²·p'], [[0, 0, `${p0}%`, 0, 0], [1, 1, `${p1}%`, `=${n2(p1 / 100)}`, `=${n2(p1 / 100)}`], [2, 4, `${p2}%`, `=${n2(2 * p2 / 100)}`, `=${n2(4 * p2 / 100)}`]]),
        steps: [
          numQ('e2', 'K', 'Tính E(X²)?', e2, 'c4', 'Nhân x² với p rồi cộng.',
            [`0²(${p0}%) + 1²(${p1}%) + 2²(${p2}%).`, 'Cột x²·p.', 'E(X²) = Σ x²·p.', `0 + ${n2(p1 / 100)} + ${n2(4 * p2 / 100)} = ${n2(e2)}`, `Lớn hơn E(X) = ${n2(e)}.`],
            { tol: 0.01, wrongs: [['forgot-square-mean', e * e, 'Tính [E(X)]²', 'E(X²) bình phương từng x trước khi lấy trung bình.']] }),
          numQ('var', 'K', `Biết E(X) = ${n2(e)}. Phương sai Var(X) bằng bao nhiêu?`, v, 'c3 c4', 'Lấy E(X²) trừ [E(X)]².',
            [`E(X²) = ${n2(e2)}, E(X) = ${n2(e)}.`, 'Hai cột cuối.', 'Var(X) = E(X²) − [E(X)]².', `${n2(e2)} − ${n2(e)}² = ${n2(v)}`, 'Luôn không âm.', 'Công thức rút gọn giúp tính nhanh từ bảng phân phối mà không cần trừ μ từng dòng.'],
            { tol: 0.01, wrongs: [['forgot-square-mean', e2, 'Quên trừ [E(X)]²', 'Phải trừ bình phương kỳ vọng.'], ['var-vs-sd', Math.sqrt(v), 'Lấy căn bậc hai', 'Đề hỏi phương sai.']] })
        ]
      };
    }
  },
  {
    id: '3.2-S2-b', level: 'S2', context: 'đọc đơn vị khi báo cáo biến động lương', structure: 'unit-interpretation', skills: ['var-vs-sd', 'mean-only', 'signed-deviation'],
    sample: { mu: 15, varv: 9 },
    draw: drawFrom({ mu: [12, 15, 20], varv: [4, 9, 16, 25] }),
    valid: () => true,
    build: ({ mu, varv }) => {
      const sd = Math.sqrt(varv);
      return {
        prompt: `${DATA}Mức thưởng tháng của nhóm có trung bình ${mu} triệu đồng và phương sai ${varv} (triệu đồng)².`,
        fig: F([['Trung bình μ', `${mu} triệu`], ['Phương sai Var', `${varv} triệu²`], ['Độ lệch chuẩn SD', `=${sd} triệu`], ['Khoảng μ ± SD', `=${mu - sd} đến ${mu + sd} triệu`]]),
        steps: [
          numQ('sd', 'K', 'Độ lệch chuẩn SD là bao nhiêu triệu đồng?', sd, '1 2', 'Lấy căn bậc hai của phương sai.',
            [`Var = ${varv} triệu².`, 'Ô Phương sai và ô SD.', 'SD = √Var.', `√${varv} = ${sd} triệu`, 'Cùng đơn vị với trung bình.'],
            { unit: 'triệu', wrongs: [['var-vs-sd', varv, 'Dùng luôn số phương sai', 'Phương sai mang đơn vị triệu².']] }),
          pickQ('report', 'C', 'Câu báo cáo nào đúng đơn vị và ý nghĩa?', [
            [`Thưởng trung bình ${mu} triệu, độ lệch chuẩn ${sd} triệu (khoảng μ ± SD là ${mu - sd}–${mu + sd} triệu)`, null, 'Đúng: cộng trừ các đại lượng cùng đơn vị triệu.'],
            [`Thưởng trung bình ${mu} ± ${varv} triệu`, 'var-vs-sd', `Không thể cộng ${mu} triệu với ${varv} triệu².`],
            [`Mọi người đều nhận đúng ${mu} triệu`, 'mean-only', 'Phương sai dương chứng tỏ có sự chênh lệch.']
          ], '0 2 3', 'Kiểm tra đơn vị của hai số đem cộng trừ.',
          [`μ = ${mu} triệu, SD = ${sd} triệu.`, 'Ô đầu và ô cuối.', 'Chỉ cộng trừ được khi cùng đơn vị.', `Var = ${varv} triệu² không cùng đơn vị với μ.`, 'Nếu đổi sang nghìn đồng thì SD nhân 1.000, Var nhân 1.000.000.', 'Luôn ghi kèm đơn vị.', 'Kiểm tra đơn vị là cách nhanh nhất để phát hiện nhầm lẫn giữa Var và SD.'])
        ]
      };
    }
  },
  {
    id: '3.2-S2-c', level: 'S2', context: 'cân bằng giữa tốc độ và độ ổn định dây chuyền', structure: 'variance-from-table', skills: ['mean-only', 'var-vs-sd', 'forgot-square-mean'],
    sample: { p: 20, d: 5 },
    draw: drawFrom({ p: [10, 20, 30], d: [4, 5, 6] }),
    valid: ({ p, d }) => { const v = 2 * (p / 100) * d * d; return apart([v, Math.sqrt(v), d * d, 0], 0.4); },
    build: ({ p, d }) => {
      const mid = 100 - 2 * p; const v = 2 * (p / 100) * d * d; const sd = Math.sqrt(v);
      return {
        prompt: `${DATA}Sai số khối lượng gói hàng: −${d} g (${p}%), 0 g (${mid}%), +${d} g (${p}%). Trung bình μ = 0 g.`,
        fig: T(['Sai số (g)', 'Xác suất', 'x²·p'], [[-d, `${p}%`, `=${n2(d * d * p / 100)}`], [0, `${mid}%`, 0], [d, `${p}%`, `=${n2(d * d * p / 100)}`]]),
        steps: [
          numQ('var', 'K', 'Phương sai của sai số khối lượng là bao nhiêu (g²)?', v, 'c2', 'Chỉ hai mức biên có x² > 0.',
            [`(−${d})² và (+${d})² đều bằng ${d * d}, mỗi mức ${p}%.`, 'Cột x²·p.', 'Var = Σ x²·p (vì μ = 0).', `2 × ${d * d} × ${p}% = ${n2(v)}`, 'Dương dù μ = 0.'],
            { tol: 0.02, unit: 'g²', wrongs: [['signed-deviation', 0, 'Cộng −d và +d ra 0', 'Đó là trung bình μ, không phải phương sai.'], ['var-vs-sd', sd, 'Lấy căn bậc hai', 'Đề đang hỏi phương sai.'], ['forgot-square-mean', d * d, 'Quên nhân xác suất 2p', 'Chỉ 2p% gói hàng lệch khỏi 0.']] }),
          numQ('sd', 'K', 'Độ lệch chuẩn là bao nhiêu gam?', sd, 'r0 r2', 'Lấy căn của Var.',
            [`Var = ${n2(v)} g².`, 'Hai hàng biên.', 'SD = √Var.', `√${n2(v)} = ${n2(sd)} g`, `Nhỏ hơn ${d} g vì đa số gói đạt 0 g.`, 'Độ lệch chuẩn cho biết biên độ dao động điển hình theo đúng đơn vị gam.'],
            { tol: 0.02, unit: 'g', wrongs: [['var-vs-sd', v, 'Giữ nguyên phương sai', 'Phải lấy căn để về đơn vị gam.']] })
        ]
      };
    }
  },
  {
    id: '3.2-S3-a', level: 'S3', transfer: true, context: 'chọn nhà cung cấp giao hàng đúng hẹn', structure: 'sla-decision', skills: ['mean-only', 'var-vs-sd', 'signed-deviation'],
    sample: { sdA: 1, sdB: 4 },
    draw: drawFrom({ sdA: [1, 2], sdB: [4, 5, 6] }),
    valid: ({ sdA, sdB }) => sdB > sdA + 1,
    build: ({ sdA, sdB }) => ({
      prompt: `${DATA}Hai đơn vị giao hàng đều có thời gian trung bình 30 phút. Đơn vị A có Var = ${sdA * sdA} phút², đơn vị B có Var = ${sdB * sdB} phút². Khách phàn nàn nếu trễ hơn 35 phút.`,
      fig: B([['SD đơn vị A (phút)', sdA], ['SD đơn vị B (phút)', sdB]]),
      steps: [
        numQ('sdB', 'K', 'Độ lệch chuẩn của đơn vị B là bao nhiêu phút?', sdB, '1', 'Lấy căn của phương sai đơn vị B.',
          [`Var(B) = ${sdB * sdB} phút².`, 'Thanh B.', 'SD = √Var.', `√${sdB * sdB} = ${sdB} phút`, `Gấp ${n2(sdB / sdA)} lần đơn vị A.`],
          { unit: 'phút', wrongs: [['var-vs-sd', sdB * sdB, 'Lấy nguyên phương sai', 'Phương sai có đơn vị phút².']] }),
        pickQ('pick', 'T', 'Nên ký hợp đồng với đơn vị nào để ít bị khách phàn nàn vì trễ quá 35 phút?', [
          ['Đơn vị A: cùng trung bình 30 phút nhưng độ lệch chuẩn nhỏ hơn nhiều', null, 'Đúng: ít biến động nên ít vượt mốc 35 phút.'],
          ['Đơn vị nào cũng được vì trung bình đều 30 phút', 'mean-only', 'B dao động rộng nên thường xuyên vượt 35 phút.'],
          ['Đơn vị B vì có những chuyến giao rất nhanh', 'signed-deviation', 'Chuyến nhanh không bù được khiếu nại ở chuyến trễ.']
        ], '0 1', 'So hai thanh SD.',
        [`SD(A) = ${sdA} < SD(B) = ${sdB} phút.`, 'Hai thanh.', 'Cam kết SLA nhạy với phương sai, không chỉ trung bình.', 'Độ ổn định giúp dự báo thời gian chính xác.', 'Nếu trung bình A chậm hơn hẳn B thì mới cần cân đối lại.', 'Luôn đọc cả μ và SD.', 'Trong vận hành, giảm độ lệch chuẩn thường giúp giảm khiếu nại hiệu quả hơn giảm trung bình.'])
      ]
    })
  },
  {
    id: '3.2-S3-b', level: 'S3', transfer: true, context: 'kiểm định lỗi tính phương sai âm', structure: 'non-negative-check', skills: ['forgot-square-mean', 'signed-deviation', 'var-vs-sd'],
    sample: { e: 5, wrongE2: 20 },
    draw: drawFrom({ e: [4, 5, 6], wrongE2: [12, 18, 20] }),
    valid: ({ e, wrongE2 }) => wrongE2 < e * e,
    build: ({ e, wrongE2 }) => ({
      prompt: `${DATA}Một sinh viên tính ra E(X) = ${e}, E(X²) = ${wrongE2}, rồi suy ra Var(X) = ${wrongE2} − ${e * e} = ${wrongE2 - e * e}.`,
      fig: F([['E(X)', e], ['[E(X)]²', e * e], ['E(X²) bạn tính', wrongE2], ['Var bạn tính', wrongE2 - e * e]]),
      steps: [
        pickQ('diag', 'C', 'Kết quả này cho biết điều gì ngay lập tức?', [
          ['Chắc chắn đã tính sai ở đâu đó vì phương sai không bao giờ âm', null, 'Đúng: (X − μ)² ≥ 0 nên E(X²) luôn ≥ [E(X)]².'],
          ['Biến X giảm dần nên phương sai âm', 'signed-deviation', 'Phương sai là trung bình bình phương, luôn ≥ 0.'],
          ['Chỉ cần bỏ dấu trừ rồi lấy căn là đúng', 'var-vs-sd', 'Số E(X²) hoặc E(X) đã sai từ trước, không thể đổi dấu tùy tiện.']
        ], '2 3', 'So E(X²) với [E(X)]².',
        [`${wrongE2} < ${e * e} dẫn tới Var âm.`, 'Hai ô cuối.', 'Var(X) = E[(X−μ)²] ≥ 0 với mọi biến ngẫu nhiên.', 'Đây là bài kiểm tra tự động cực nhanh khi làm bài.', 'Chỉ khi X là hằng số thì Var(X) = 0.', 'Quay lại kiểm tra cột x²·p và tổng xác suất.']),
        numQ('minE2', 'K', `Với E(X) = ${e}, giá trị nhỏ nhất có thể của E(X²) là bao nhiêu?`, e * e, '0 1', 'Để Var(X) ≥ 0 thì E(X²) ≥ [E(X)]².',
          [`E(X) = ${e}.`, 'Hai ô đầu.', 'E(X²) = Var(X) + [E(X)]² ≥ [E(X)]².', `${e}² = ${e * e}`, 'Đạt dấu bằng khi X luôn bằng hằng số.', 'Bất đẳng thức E(X²) ≥ [E(X)]² là chốt kiểm tra tự động mọi phép tính phương sai.'],
          { wrongs: [['forgot-square-mean', e, 'Quên bình phương E(X)', 'Phải so E(X²) với [E(X)]².']] })
      ]
    })
  },
  {
    id: '3.2-S3-c', level: 'S3', transfer: true, context: 'tác động của một giá trị ngoại lệ lên phương sai', structure: 'outlier-variance', skills: ['signed-deviation', 'mean-only', 'var-vs-sd'],
    sample: { x: 10 },
    draw: drawFrom({ x: [8, 10, 12] }),
    valid: () => true,
    build: ({ x }) => {
      const v1 = 0; const m2 = x / 2; const v2 = m2 * m2;
      return {
        prompt: `${DATA}Một biến trước đây luôn bằng 0 (Var = 0). Nay 50% lần bằng 0 và 50% lần nhảy lên ${x}.`,
        fig: F([['Trước', '0 (100%) → Var = 0'], ['Sau', `0 (50%), ${x} (50%)`], ['Trung bình mới μ', `=${n2(m2)}`], ['Var mới', `=${n2(v2)}`]]),
        steps: [
          numQ('var', 'K', 'Phương sai mới là bao nhiêu?', v2, '2 3', 'Hai điểm đều cách tâm μ một đoạn đúng bằng μ.',
            [`μ = ${n2(m2)}, độ lệch ±${n2(m2)}.`, 'Hai ô cuối.', 'Var = 0,5·(−μ)² + 0,5·μ² = μ².', `${n2(m2)}² = ${n2(v2)}`, 'Tăng theo bình phương độ lớn cú nhảy.'],
            { wrongs: [['var-vs-sd', m2, 'Trả lời độ lệch chuẩn', 'Cần bình phương để ra phương sai.'], ['signed-deviation', v1, 'Nghĩ âm dương triệt tiêu', 'Bình phương luôn không âm.']] }),
          pickQ('scale', 'C', 'Nếu cú nhảy tăng gấp đôi (lên 2x), phương sai mới thay đổi thế nào?', [
            ['Tăng gấp 4 lần vì độ lệch bị bình phương', null, 'Đúng: (2d)² = 4d².'],
            ['Tăng gấp 2 lần', 'var-vs-sd', 'Độ lệch chuẩn tăng gấp 2, còn phương sai tăng gấp 4.'],
            ['Không đổi vì xác suất vẫn 50–50', 'mean-only', 'Khoảng cách tới tâm tăng gấp đôi.']
          ], '1 3', 'Nhớ bình phương độ lệch.',
          [`d tăng 2 lần ⇒ d² tăng 4 lần.`, 'Ô Sau và Var mới.', 'Phương sai rất nhạy với giá trị ngoại lệ.', 'Độ lệch chuẩn tăng 2 lần, phương sai tăng 4 lần.', 'Kiểm với x = 2 và x = 4: Var tăng từ 1 lên 4.', 'Vì vậy một điểm bất thường kéo Var tăng vọt.', 'Hiểu độ nhạy với ngoại lệ giúp chọn đúng thước đo phân tán khi dữ liệu có giá trị cực đoan.'])
        ]
      };
    }
  },
  {
    id: '3.2-F-a', level: 'F', context: 'bình phương độ lệch không triệt tiêu', structure: 'base-square', skills: ['signed-deviation', 'unsure'],
    sample: { d: 3 },
    draw: drawFrom({ d: [2, 3, 4, 5] }),
    valid: () => true,
    build: ({ d }) => ({
      prompt: `${DATA}Hai quan sát lệch khỏi trung bình lần lượt là −${d} và +${d}.`,
      fig: T(['Điểm', 'x − μ', '(x − μ)²'], [['1', -d, `=${d * d}`], ['2', d, `=${d * d}`]]),
      steps: [numQ('sq', 'K', 'Trung bình các bình phương độ lệch là bao nhiêu?', d * d, 'c2', 'Tính ((−d)² + d²)/2.',
        [`(−${d})² = ${d * d}, (+${d})² = ${d * d}.`, 'Cột cuối.', 'Cộng hai bình phương rồi chia 2.', `(${d * d} + ${d * d})/2 = ${d * d}`, 'Dương vì bình phương khử dấu âm.', 'Bình phương độ lệch là bước cốt lõi làm nên phương sai.'],
        { wrongs: [['signed-deviation', 0, 'Cộng −d và +d', 'Phải bình phương trước khi cộng.']] })]
    })
  },
  {
    id: '3.2-F-b', level: 'F', context: 'đổi từ phương sai sang độ lệch chuẩn', structure: 'base-sqrt', skills: ['var-vs-sd', 'unsure'],
    sample: { sd: 4 },
    draw: drawFrom({ sd: [2, 3, 4, 5, 6] }),
    valid: () => true,
    build: ({ sd }) => ({
      prompt: `${DATA}Một biến đo bằng mét có phương sai Var(X) = ${sd * sd} m².`,
      fig: F([['Var(X)', `${sd * sd} m²`], ['SD(X) = √Var(X)', `=${sd} m`]]),
      steps: [numQ('sd', 'K', 'Độ lệch chuẩn SD(X) bằng bao nhiêu mét?', sd, '0 1', 'Lấy căn bậc hai của phương sai.',
        [`Var = ${sd * sd} m².`, 'Ô thứ hai.', 'SD = √Var.', `√${sd * sd} = ${sd} m`, 'Đơn vị quay về mét.', 'Lấy căn bậc hai giúp so sánh trực tiếp độ phân tán với giá trị trung bình.'],
        { unit: 'm', wrongs: [['var-vs-sd', sd * sd, 'Giữ nguyên số phương sai', 'Cần lấy căn bậc hai.']] })]
    })
  },
  {
    id: '3.2-F-c', level: 'F', context: 'phân biệt hai tập cùng tâm', structure: 'base-same-mean', skills: ['mean-only', 'forgot-square-mean', 'unsure'],
    sample: { a: 1 },
    draw: drawFrom({ a: [1, 2, 3, 4] }),
    valid: () => true,
    build: ({ a }) => ({
      prompt: `${DATA}Tập 1 là {5; 5; 5}. Tập 2 là {${5 - a}; 5; ${5 + a}}. Cả hai đều có trung bình 5.`,
      fig: B([['Var tập 1', 0], ['Var tập 2', 2 * a * a / 3]]),
      steps: [
        numQ('v1', 'K', 'Phương sai của tập 1 ({5; 5; 5}) bằng bao nhiêu?', 0, '0', 'Mọi phần tử đều bằng đúng trung bình 5.',
          ['Độ lệch mọi điểm đều bằng 0.', 'Thanh tập 1.', 'Var = (0² + 0² + 0²)/3 = 0.', '0', 'Hằng số luôn có phương sai 0.'],
          { wrongs: [['mean-only', 5, 'Trả lời trung bình 5', 'Phương sai đo độ lệch khỏi 5, không phải chính số 5.']] }),
        pickQ('which', 'C', 'Tập nào có phương sai bằng 0?', [
          ['Tập 1 vì mọi giá trị đều bằng trung bình 5', null, 'Đúng: không có độ lệch nào.'],
          ['Cả hai vì đều có trung bình 5', 'mean-only', 'Tập 2 có hai điểm lệch khỏi 5.']
        ], '0 1', 'Phương sai đo độ lệch khỏi trung bình.',
        ['Tập 1 không lệch chút nào.', 'Hai thanh.', 'Var = 0 khi và chỉ khi mọi giá trị bằng hằng số.', 'Tập 2 có độ lệch ±a nên Var > 0.', 'Trung bình bằng nhau không kéo theo phương sai bằng nhau.', 'Kiểm nhanh bằng hình.', 'Phương sai bằng 0 là mốc chuẩn cho sự ổn định tuyệt đối.'])
      ]
    })
  }
];
export default templates;

export const contrasts = {
  'mean-only': {
    title: 'Cùng trung bình 5, khác độ rộng', cases: [
      { name: '[4, 5, 6]', fig: B([['4', 1], ['5', 1], ['6', 1]]), hl: '0 2', text: 'Var = 2/3 ≈ 0,67: rất ổn định.' },
      { name: '[1, 5, 9]', fig: B([['1', 1], ['5', 1], ['9', 1]]), hl: '0 2', text: 'Var = 32/3 ≈ 10,67: gấp 16 lần!' }],
    ask: 'Hai tập cùng trung bình có cùng độ tản rộng không?'
  },
  'var-vs-sd': {
    title: 'Phương sai (đơn vị²) vs Độ lệch chuẩn (đơn vị gốc)', cases: [
      { name: 'Var(X)', fig: F([['Đơn vị', 'giây²'], ['Giá trị', '16']]), hl: '0 1', text: 'Không cộng trực tiếp với trung bình (giây).' },
      { name: 'SD(X)', fig: F([['Đơn vị', 'giây'], ['Giá trị', '4']]), hl: '0 1', text: 'Lấy căn √16 = 4 giây để so với trung bình.' }],
    ask: 'Đề đang hỏi Var hay SD, và đơn vị có bình phương không?'
  },
  'signed-deviation': {
    title: 'Tại sao phải bình phương (x − μ)?', cases: [
      { name: 'Không bình phương', fig: F([['Tổng (x − μ)', '−4 + 0 + 4 = 0']]), hl: '0', text: 'Âm dương triệt tiêu hết.' },
      { name: 'Có bình phương', fig: F([['Trung bình (x − μ)²', '(16 + 0 + 16)/3 = 10,67']]), hl: '0', text: 'Đo đúng mức tản rộng.' }],
    ask: 'Bạn đã bình phương độ lệch trước khi cộng chưa?'
  }
};
contrasts['forgot-square-mean'] = contrasts['signed-deviation'];
contrasts.default = contrasts['mean-only'];
