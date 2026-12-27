/** Bài 3.1 · Kỳ vọng E(X) và giá trị trung bình dài hạn. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'unweighted-mean': { dim: 'K', label: 'Lấy trung bình cộng thô, quên nhân xác suất' },
  'expectation-must-occur': { dim: 'C', label: 'Nghĩ kỳ vọng phải là một giá trị xảy ra mỗi lần' },
  'missing-weight': { dim: 'K', label: 'Bỏ sót xác suất một trạng thái hoặc tổng xác suất ≠ 1' },
  'tail-ignored': { dim: 'T', label: 'Chỉ nhìn mức phổ biến, bỏ qua rủi ro hiếm nhưng tốn kém' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '3.1-S1-a', level: 'S1', context: 'gói cước dữ liệu theo tháng', structure: 'two-state-cost', skills: ['unweighted-mean', 'expectation-must-occur', 'missing-weight'],
    sample: { a: 120, b: 360, p: 70 },
    draw: drawFrom({ a: [100, 120, 140, 160], b: [300, 360, 420, 480], p: [60, 70, 75, 80] }),
    valid: ({ a, b, p }) => { const e = (a * p + b * (100 - p)) / 100; return b > a + 80 && apart([e, (a + b) / 2, a * p / 100, b * (100 - p) / 100, a, b], 8); },
    build: ({ a, b, p }) => {
      const q = 100 - p; const e1 = a * p / 100; const e2 = b * q / 100; const e = e1 + e2;
      return {
        prompt: `${DATA}Gói cước tháng tốn ${a} nghìn đồng trong ${p}% số tháng và ${b} nghìn đồng trong ${q}% số tháng còn lại.`,
        fig: T(['Mức dùng', 'Chi phí (nghìn)', 'Xác suất', 'x·p'], [['Thường', a, `${p}%`, `=${n2(e1)}`], ['Vượt gói', b, `${q}%`, `=${n2(e2)}`]]),
        steps: [
          numQ('exp', 'K', 'Kỳ vọng chi phí mỗi tháng E(X) là bao nhiêu nghìn đồng?', e, 'c3', 'Nhân từng mức chi phí với xác suất rồi cộng lại.',
            [`${a} với ${p}%; ${b} với ${q}%.`, 'Cột cuối x·p.', 'E(X) = Σ x·P(X = x).', `${a}×${p}% + ${b}×${q}% = ${n2(e1)} + ${n2(e2)} = ${n2(e)}`, `Nằm giữa ${a} và ${b}, nghiêng về ${a}.`],
            { unit: 'nghìn', wrongs: [['unweighted-mean', (a + b) / 2, 'Cộng hai mức rồi chia 2', 'Hai mức không có xác suất bằng nhau.'], ['missing-weight', e1, 'Chỉ lấy mức thường', 'Còn phần chi phí khi vượt gói.'], ['expectation-must-occur', a, `Chọn mức phổ biến ${a}`, 'Mức hay gặp nhất là mốt, không phải kỳ vọng.']] }),
          pickQ('occur', 'C', `Có tháng nào hóa đơn đúng bằng ${n2(e)} nghìn đồng không?`, [
            ['Không cần: kỳ vọng là trung bình dài hạn qua nhiều tháng', null, 'Đúng: hóa đơn từng tháng chỉ nhận một trong hai mức.'],
            [`Có: hầu hết các tháng đều trả đúng ${n2(e)} nghìn`, 'expectation-must-occur', 'Kỳ vọng không bắt buộc nằm trong tập giá trị của X.'],
            ['Bằng trung bình cộng hai mức là đủ', 'unweighted-mean', 'Phải cân bằng theo xác suất từng mức.']
          ], 'r0 r1', 'Nhìn cột Chi phí: X chỉ nhận những số nào?',
          [`X ∈ {${a}; ${b}}, còn E(X) = ${n2(e)}.`, 'Hai hàng của bảng.', 'Kỳ vọng là điểm cân bằng xác suất.', `Sau nhiều tháng, tổng chi phí chia số tháng tiến về ${n2(e)}.`, 'Giống tung xúc xắc có E = 3,5 dù không mặt nào ghi 3,5.', 'Kiểm lại: E(X) nằm trong [min, max].', 'Kỳ vọng giúp dự trù ngân sách dài hạn, không phải dự đoán một tháng riêng lẻ.'])
        ]
      };
    }
  },
  {
    id: '3.1-S1-b', level: 'S1', context: 'thời gian giao hàng đơn nội thành', structure: 'three-state-time', skills: ['unweighted-mean', 'missing-weight', 'expectation-must-occur'],
    sample: { p1: 50, p2: 30 },
    draw: drawFrom({ p1: [40, 50, 60], p2: [20, 25, 30] }),
    valid: ({ p1, p2 }) => { const p3 = 100 - p1 - p2; const e = (20 * p1 + 35 * p2 + 60 * p3) / 100; return p3 >= 10 && apart([e, (20 + 35 + 60) / 3, (20 * p1 + 35 * p2) / 100], 2) && Math.abs(e - 20) > 2; },
    build: ({ p1, p2 }) => {
      const p3 = 100 - p1 - p2; const e = (20 * p1 + 35 * p2 + 60 * p3) / 100;
      return {
        prompt: `${DATA}Thời gian giao đơn là 20 phút (${p1}%), 35 phút (${p2}%), hoặc 60 phút (phần còn lại).`,
        fig: T(['Tình huống', 'Phút (x)', 'Xác suất', 'x·p'], [['Thông thoáng', 20, `${p1}%`, `=${n2(20 * p1 / 100)}`], ['Đông xe', 35, `${p2}%`, `=${n2(35 * p2 / 100)}`], ['Mưa tắc đường', 60, `=${p3}%`, `=${n2(60 * p3 / 100)}`]]),
        steps: [
          numQ('p3', 'K', 'Xác suất rơi vào mức 60 phút là bao nhiêu?', p3 / 100, 'r2', 'Tổng xác suất mọi trạng thái bằng 1.',
            [`Hai mức đầu chiếm ${p1}% + ${p2}%.`, 'Hàng cuối.', 'P(60) = 1 − P(20) − P(35).', `100% − ${p1}% − ${p2}% = ${p3}%`, 'Không âm và tổng đúng 100%.'],
            { pct: true, wrongs: [['missing-weight', (p1 + p2) / 100, 'Cộng hai mức đã biết', 'Cần lấy 1 trừ tổng đã biết.']] }),
          numQ('exp', 'K', 'Kỳ vọng thời gian giao một đơn là bao nhiêu phút?', e, 'c3', 'Cộng ba tích x·p.',
            [`20(${p1}%), 35(${p2}%), 60(${p3}%).`, 'Cột x·p.', 'E(X) = Σ x·p.', `20×${p1}% + 35×${p2}% + 60×${p3}% = ${n2(e)}`, 'Nằm giữa 20 và 60.', 'Luôn kiểm tra tổng xác suất bằng 100% trước khi tính kỳ vọng.'],
            { unit: 'phút', wrongs: [['unweighted-mean', (20 + 35 + 60) / 3, 'Lấy (20+35+60)/3', 'Ba mức không đều nhau.'], ['missing-weight', (20 * p1 + 35 * p2) / 100, 'Quên mức 60 phút', 'Phải tính cả phần còn lại.'], ['expectation-must-occur', 20, 'Lấy 20 phút vì hay gặp nhất', '20 là mốt, chưa tính các chuyến bị tắc đường.']] })
        ]
      };
    }
  },
  {
    id: '3.1-S1-c', level: 'S1', context: 'điểm thưởng trò chơi rút thẻ', structure: 'zero-weighted-payoff', skills: ['unweighted-mean', 'expectation-must-occur', 'tail-ignored'],
    sample: { r1: 10, r2: 50, p1: 30, p2: 10 },
    draw: drawFrom({ r1: [10, 15, 20], r2: [50, 60, 80], p1: [20, 30, 40], p2: [10, 15] }),
    valid: ({ r1, r2, p1, p2 }) => { const p0 = 100 - p1 - p2; const e = (r1 * p1 + r2 * p2) / 100; return p0 >= 40 && apart([e, (0 + r1 + r2) / 3, (r1 + r2) / 2, r1 * p1 / 100], 1.5); },
    build: ({ r1, r2, p1, p2 }) => {
      const p0 = 100 - p1 - p2; const e = (r1 * p1 + r2 * p2) / 100;
      return {
        prompt: `${DATA}Rút một thẻ: ${p0}% được 0 điểm, ${p1}% được ${r1} điểm, ${p2}% được ${r2} điểm.`,
        fig: B([['0 điểm', p0 / 100], [`${r1} điểm`, p1 / 100], [`${r2} điểm`, p2 / 100]]),
        steps: [
          numQ('exp', 'K', 'Điểm kỳ vọng mỗi lượt rút là bao nhiêu?', e, '1 2', 'Mức 0 điểm đóng góp 0, nhưng xác suất của nó vẫn chiếm phần lớn.',
            [`0(${p0}%), ${r1}(${p1}%), ${r2}(${p2}%).`, 'Hai thanh có điểm dương.', 'E(X) = 0·p0 + r1·p1 + r2·p2.', `${r1}×${p1}% + ${r2}×${p2}% = ${n2(e)}`, 'Thấp hơn nhiều so với trung bình cộng ba mức.'],
            { unit: 'điểm', wrongs: [['unweighted-mean', (r1 + r2) / 2, 'Trung bình của hai mức trúng thưởng', 'Quên rằng đa số lượt rút ra 0 điểm.'], ['unweighted-mean', (0 + r1 + r2) / 3, 'Chia đều 3 mức cho 3', 'Xác suất ba mức khác nhau.'], ['tail-ignored', r1 * p1 / 100, 'Bỏ qua giải lớn hiếm gặp', 'Giải lớn tuy hiếm vẫn kéo kỳ vọng lên.']] }),
          pickQ('check', 'C', 'Một bạn nói: “0 điểm chiếm trên 50% nên kỳ vọng phải bằng 0”. Đúng hay sai?', [
            ['Sai: các lượt trúng thưởng vẫn kéo trung bình dài hạn lên trên 0', null, 'Đúng: kỳ vọng cộng dồn mọi mức theo trọng số.'],
            ['Đúng: vì phần lớn lượt chơi nhận 0 điểm', 'expectation-must-occur', 'Đó là trung vị hoặc mốt, không phải kỳ vọng.'],
            ['Sai: kỳ vọng phải bằng trung bình cộng ba mức', 'unweighted-mean', 'Trung bình cộng bỏ qua xác suất từng mức.']
          ], '0 1 2', 'Mọi thanh đều góp vào điểm cân bằng.',
          [`E(X) = ${n2(e)} > 0 dù P(X=0) = ${p0}%.`, 'Cả ba thanh.', 'Điểm cân bằng bị kéo về phía các giá trị dương.', `Chơi 100 lượt dự kiến được khoảng ${n2(e * 100)} điểm.`, 'Nếu r2 = 0 và r1 = 0 thì E mới bằng 0.', 'Kiểm lại: E > 0 khi có giá trị dương với xác suất > 0 và không có giá trị âm.', 'Giá trị phổ biến nhất (mốt) có thể khác xa kỳ vọng khi phân phối lệch.'])
        ]
      };
    }
  },
  {
    id: '3.1-S2-a', level: 'S2', context: 'bảo hiểm hỏng màn hình điện thoại', structure: 'expected-loss-vs-premium', skills: ['tail-ignored', 'unweighted-mean', 'expectation-must-occur'],
    sample: { cost: 4000, p: 5, fee: 300 },
    draw: drawFrom({ cost: [3000, 4000, 5000, 6000], p: [4, 5, 6, 8], fee: [250, 300, 400] }),
    valid: ({ cost, p, fee }) => { const e = cost * p / 100; return fee > e + 30 && apart([e, cost / 2, fee - e, cost * (100 - p) / 100], 20); },
    build: ({ cost, p, fee }) => {
      const e = cost * p / 100; const gain = fee - e;
      return {
        prompt: `${DATA}Gói bảo hành giá ${fee} nghìn đồng. Trong năm, xác suất vỡ màn hình là ${p}%, khi vỡ hãng đền ${cost} nghìn đồng.`,
        fig: T(['Trạng thái', 'Hãng chi (nghìn)', 'Xác suất', 'x·p'], [['Không vỡ', 0, `${100 - p}%`, 0], ['Vỡ màn hình', cost, `${p}%`, `=${n2(e)}`]]),
        steps: [
          numQ('eloss', 'K', 'Chi phí đền bù kỳ vọng của hãng trên mỗi hợp đồng là bao nhiêu nghìn đồng?', e, 'r1', 'Nhân số tiền đền với xác suất vỡ.',
            [`Đền ${cost} với xác suất ${p}%.`, 'Hàng “Vỡ màn hình”.', 'E(đền bù) = cost × p.', `${cost} × ${p}% = ${n2(e)}`, 'Nhỏ hơn giá bán gói bảo hành.'],
            { unit: 'nghìn', wrongs: [['unweighted-mean', cost / 2, 'Chia đôi số tiền đền', 'Vỡ màn hình chỉ xảy ra với xác suất nhỏ.'], ['tail-ignored', 0, 'Cho rằng ít vỡ nên bằng 0', 'Rủi ro 5% nhân 4.000 nghìn vẫn tạo chi phí đáng kể.']] }),
          numQ('profit', 'K', 'Lợi nhuận kỳ vọng của hãng trên mỗi hợp đồng là bao nhiêu nghìn đồng?', gain, 'c3', 'Lấy giá thu trừ chi phí đền bù kỳ vọng.',
            [`Thu ${fee}, chi kỳ vọng ${n2(e)}.`, 'So cột x·p với giá bán.', 'E(lãi) = giá bán − E(đền bù).', `${fee} − ${n2(e)} = ${n2(gain)}`, 'Dương nên hãng có lãi dài hạn.', 'Bảo hiểm hoạt động nhờ ghép hàng nghìn hợp đồng để thực tế tiến về kỳ vọng.'],
            { unit: 'nghìn', wrongs: [['tail-ignored', fee, 'Giữ nguyên giá bán', 'Quên trừ phần đền bù kỳ vọng.'], ['missing-weight', fee - cost, 'Trừ thẳng toàn bộ tiền đền', 'Không phải hợp đồng nào cũng vỡ.']] })
        ]
      };
    }
  },
  {
    id: '3.1-S2-b', level: 'S2', context: 'chọn phương án đặt hàng quán cà phê', structure: 'expected-profit-choice', skills: ['unweighted-mean', 'tail-ignored', 'missing-weight'],
    sample: { p: 70 },
    draw: drawFrom({ p: [55, 70, 75, 80] }),
    valid: ({ p }) => { const eA = (200 * p + 80 * (100 - p)) / 100; const eB = (260 * p - 40 * (100 - p)) / 100; return apart([eA, eB, 140, 110], 4); },
    build: ({ p }) => {
      const q = 100 - p; const eA = (200 * p + 80 * q) / 100; const eB = (260 * p - 40 * q) / 100;
      const win = eA >= eB ? 'A' : 'B';
      return {
        prompt: `${DATA}Ngày nắng (${p}%) và ngày mưa (${q}%). Phương án A lãi 200 nghìn (nắng) hoặc 80 nghìn (mưa). Phương án B lãi 260 nghìn (nắng) hoặc lỗ 40 nghìn (mưa).`,
        fig: T(['Phương án', `Nắng (${p}%)`, `Mưa (${q}%)`, 'E(lãi)'], [['A', 200, 80, `=${n2(eA)}`], ['B', 260, -40, `=${n2(eB)}`]]),
        steps: [
          numQ('eA', 'K', 'Kỳ vọng lãi của phương án A là bao nhiêu nghìn đồng?', eA, 'r0', 'Tính tổng có trọng số hàng A.',
            [`200(${p}%) và 80(${q}%).`, 'Hàng A.', 'E(A) = 200·p + 80·(1−p).', `200×${p}% + 80×${q}% = ${n2(eA)}`, 'Nằm giữa 80 và 200.'],
            { unit: 'nghìn', wrongs: [['unweighted-mean', 140, 'Lấy (200+80)/2', 'Nắng và mưa không đều 50–50.'], ['missing-weight', 200 * p / 100, 'Quên ngày mưa', 'Ngày mưa vẫn lãi 80 nghìn.']] }),
          numQ('eB', 'K', 'Kỳ vọng lãi của phương án B là bao nhiêu nghìn đồng?', eB, 'r1', 'Chú ý dấu âm −40 ở ngày mưa.',
            [`260(${p}%) và −40(${q}%).`, 'Hàng B.', 'E(B) = 260·p + (−40)·(1−p).', `260×${p}% − 40×${q}% = ${n2(eB)}`, 'Khoản lỗ kéo E(B) xuống.'],
            { unit: 'nghìn', wrongs: [['unweighted-mean', 110, 'Lấy (260−40)/2', 'Phải nhân xác suất từng thời tiết.'], ['tail-ignored', 260 * p / 100, 'Quên khoản lỗ −40', 'Khoản lỗ ngày mưa phải mang dấu âm.']] }),
          pickQ('best', 'T', 'Nếu chỉ xét kỳ vọng lãi dài hạn, phương án nào cao hơn?', [
            [`Phương án ${win} vì E(${win}) = ${n2(Math.max(eA, eB))} cao hơn`, null, 'Đúng: so trực tiếp hai kỳ vọng.'],
            [`Phương án ${win === 'A' ? 'B' : 'A'} vì mức cao nhất lớn hơn`, 'tail-ignored', 'Mức cao nhất chưa phản ánh rủi ro ngày mưa.'],
            ['Hai phương án như nhau vì đều phụ thuộc thời tiết', 'unweighted-mean', 'Cần so con số kỳ vọng cụ thể.']
          ], 'c3', 'So hai ô cột E(lãi).',
          [`E(A) = ${n2(eA)}, E(B) = ${n2(eB)}.`, 'Cột cuối.', 'So kỳ vọng trước khi xét rủi ro.', `Chênh lệch ${n2(Math.abs(eA - eB))} nghìn/ngày.`, 'Nếu quán chịu lỗ kém, vẫn cần xem thêm phương sai.', 'Kiểm dấu âm của khoản lỗ.', 'Kỳ vọng giúp so sánh nhanh lợi ích trung bình giữa các phương án.'])
        ]
      };
    }
  },
  {
    id: '3.1-S2-c', level: 'S2', context: 'tìm mức thưởng công bằng', structure: 'solve-fair-value', skills: ['unweighted-mean', 'missing-weight', 'expectation-must-occur'],
    sample: { fee: 20, p: 25 },
    draw: drawFrom({ fee: [15, 20, 25, 30], p: [10, 20, 25, 40] }),
    valid: ({ fee, p }) => { const prize = fee * 100 / p; return Number.isInteger(prize) && apart([prize, fee * 2, fee * p / 100], 5); },
    build: ({ fee, p }) => {
      const prize = fee * 100 / p;
      return {
        prompt: `${DATA}Một vé bốc thăm giá ${fee} nghìn đồng, xác suất trúng giải là ${p}% (trượt thì nhận 0). Muốn trò chơi công bằng (kỳ vọng tiền thưởng đúng bằng giá vé).`,
        fig: F([['Giá vé', `${fee} nghìn`], ['P(trúng)', `${p}%`], ['Công bằng', 'E(thưởng) = giá vé'], ['Giải thưởng cần đặt', `=${prize} nghìn`]]),
        steps: [
          numQ('prize', 'K', 'Giải thưởng phải bằng bao nhiêu nghìn đồng để trò chơi công bằng?', prize, '0 1 3', 'Giải phương trình prize × p = giá vé.',
            [`Giá vé ${fee}, xác suất trúng ${p}%.`, 'Ô giá vé và ô xác suất.', 'prize · p = fee ⇒ prize = fee / p.', `${fee} / ${p}% = ${prize}`, `Kiểm ngược: ${prize} × ${p}% = ${fee}.`],
            { unit: 'nghìn', wrongs: [['missing-weight', fee * p / 100, 'Nhân thay vì chia', 'Xác suất nhỏ thì giải phải lớn hơn giá vé.'], ['unweighted-mean', fee * 2, 'Nhân đôi giá vé', 'Chỉ đúng nếu xác suất trúng là 50%.']] }),
          pickQ('meaning', 'C', 'Khi giải đặt đúng mức này, mỗi người mua 1 vé có chắc hòa vốn không?', [
            ['Không: từng vé hoặc lỗ toàn bộ tiền vé, hoặc lãi lớn; chỉ dài hạn mới hòa', null, 'Đúng: công bằng theo kỳ vọng không có nghĩa là hòa từng lượt.'],
            ['Có: mỗi lượt chơi đều nhận lại đúng giá vé', 'expectation-must-occur', 'Không có kết cục nào trả đúng bằng giá vé.'],
            ['Không: nhà tổ chức luôn lỗ chắc chắn', 'tail-ignored', 'Với nhiều vé, tổng thu xấp xỉ tổng thưởng.']
          ], '2 3', 'So sánh từng lượt với dài hạn.',
          [`Từng vé nhận 0 hoặc ${prize}, E = ${fee}.`, 'Hai ô cuối.', 'Kỳ vọng là cân bằng dài hạn.', 'Mọi lượt đều chênh lệch so với giá vé.', 'Nếu đặt giải nhỏ hơn mức này thì người chơi lỗ theo kỳ vọng.', 'Kiểm tra tích ngược lại bằng giá vé.', 'Công bằng theo kỳ vọng chỉ thể hiện khi lặp lại nhiều lượt.'])
        ]
      };
    }
  },
  {
    id: '3.1-S3-a', level: 'S3', transfer: true, context: 'chi phí bảo trì máy chủ có sự cố hiếm', structure: 'rare-catastrophe', skills: ['tail-ignored', 'unweighted-mean', 'expectation-must-occur'],
    sample: { base: 5, crash: 500, p: 2 },
    draw: drawFrom({ base: [4, 5, 6, 8], crash: [400, 500, 600, 800], p: [1, 2, 3, 4] }),
    valid: ({ base, crash, p }) => { const e = base * (100 - p) / 100 + crash * p / 100; return apart([e, base, (base + crash) / 2, crash * p / 100], 1.5); },
    build: ({ base, crash, p }) => {
      const q = 100 - p; const e = base * q / 100 + crash * p / 100;
      return {
        prompt: `${DATA}Mỗi tháng máy chủ chạy êm (${q}%) tốn ${base} triệu; nếu sập (${p}%) tổng chi phí tháng đó là ${crash} triệu.`,
        fig: T(['Trạng thái', 'Chi phí (triệu)', 'Xác suất', 'Đóng góp'], [['Chạy êm', base, `${q}%`, `=${n2(base * q / 100)}`], ['Sập hệ thống', crash, `${p}%`, `=${n2(crash * p / 100)}`]]),
        steps: [
          numQ('exp', 'K', 'Chi phí kỳ vọng mỗi tháng là bao nhiêu triệu?', e, 'c3', 'Tính cả hai hàng dù xác suất sập rất nhỏ.',
            [`${base}(${q}%) và ${crash}(${p}%).`, 'Cột Đóng góp.', 'E(X) = Σ x·p.', `${base}×${q}% + ${crash}×${p}% = ${n2(e)}`, `Cao hơn mức thường ${base} triệu.`],
            { unit: 'triệu', wrongs: [['tail-ignored', base, `Chỉ lấy ${base} triệu`, 'Bỏ qua sự cố hiếm làm đánh giá thấp ngân sách.'], ['unweighted-mean', (base + crash) / 2, 'Trung bình cộng hai mức', 'Sự cố không xảy ra 50% số tháng.'], ['missing-weight', crash * p / 100, 'Quên chi phí chạy êm', 'Phải cộng cả hai trạng thái.']] }),
          pickQ('budget', 'T', `Lập ngân sách năm bằng 12 × ${base} = ${12 * base} triệu có đủ an toàn không?`, [
            [`Không: ngay cả mức kỳ vọng năm đã là ${n2(12 * e)} triệu, chưa tính quỹ dự phòng`, null, 'Đúng: sự cố hiếm vẫn đóng góp lớn vào kỳ vọng.'],
            [`Đủ: vì ${q}% số tháng không xảy ra sự cố`, 'tail-ignored', 'Một lần sập duy nhất đã vượt xa ngân sách năm.'],
            ['Đủ: vì trung bình cộng không phản ánh tháng bình thường', 'unweighted-mean', 'Kỳ vọng có trọng số mới là mức tối thiểu cần dự trù.']
          ], 'r0 r1', 'So đóng góp của hai hàng.',
          [`Đóng góp sập = ${n2(crash * p / 100)} triệu/tháng.`, 'Cả hai hàng.', 'Ngân sách dài hạn ít nhất phải bằng kỳ vọng.', 'Sự cố hiếm nhưng chi phí lớn chi phối ngân sách.', 'Cần thêm quỹ dự phòng ngoài kỳ vọng.', 'Nhân 12 tháng để thấy rõ quy mô.', 'Không bao giờ bỏ qua sự cố xác suất nhỏ nếu hậu quả rất lớn.'])
        ]
      };
    }
  },
  {
    id: '3.1-S3-b', level: 'S3', transfer: true, context: 'so sánh hai tuyến xe đi làm', structure: 'compare-skewed-routes', skills: ['tail-ignored', 'expectation-must-occur', 'unweighted-mean'],
    sample: { p: 25 },
    draw: drawFrom({ p: [10, 20, 25, 30] }),
    valid: ({ p }) => { const eB = (25 * (100 - p) + 75 * p) / 100; return apart([eB, 34, 50, 25], 0.8); },
    build: ({ p }) => {
      const q = 100 - p; const eB = (25 * q + 75 * p) / 100;
      const faster = eB < 34 ? 'B' : 'A';
      return {
        prompt: `${DATA}Tuyến A luôn mất đúng 34 phút. Tuyến B mất 25 phút (${q}% ngày) nhưng kẹt cầu mất 75 phút (${p}% ngày).`,
        fig: T(['Tuyến', 'Bình thường', 'Kẹt cầu', 'Kỳ vọng (phút)'], [['A', 34, 34, 34], ['B', `25 (${q}%)`, `75 (${p}%)`, `=${n2(eB)}`]]),
        steps: [
          numQ('eB', 'K', 'Thời gian kỳ vọng của tuyến B là bao nhiêu phút?', eB, 'r1', 'Tính 25·(1−p) + 75·p.',
            [`25(${q}%) và 75(${p}%).`, 'Hàng B.', 'E(B) = 25·q + 75·p.', `25×${q}% + 75×${p}% = ${n2(eB)}`, 'Cao hơn 25 do có ngày kẹt cầu.'],
            { unit: 'phút', wrongs: [['unweighted-mean', 50, 'Lấy (25+75)/2', 'Hai tình huống không đều nhau.'], ['tail-ignored', 25, 'Chỉ nhìn 25 phút', 'Bỏ qua ngày kẹt cầu.']] }),
          pickQ('choice', 'T', 'Hôm nay có cuộc thi quan trọng, trễ quá 40 phút là bị loại. Nên chọn tuyến nào?', [
            ['Tuyến A: chắc chắn 34 phút, dù kỳ vọng có thể cao hơn tuyến B', null, 'Đúng: khi mục tiêu là không trễ mốc 40 phút, kỳ vọng thôi chưa đủ.'],
            [`Tuyến ${faster} vì có kỳ vọng thấp hơn`, 'expectation-must-occur', 'Kỳ vọng thấp không ngăn được rủi ro 75 phút trong ngày thi.'],
            ['Tuyến B vì đa số ngày chỉ mất 25 phút', 'tail-ignored', `Vẫn có ${p}% rủi ro bị loại.`]
          ], 'r0 r1', 'Chú ý ngưỡng 40 phút của ngày thi.',
          [`A luôn 34 < 40; B có ${p}% mất 75 > 40.`, 'So hai hàng.', 'Ra quyết định một lần cần nhìn cả rủi ro đuôi, không chỉ E(X).', 'Nếu đi làm hàng ngày không có mốc loại, mới ưu tiên E(X) nhỏ.', 'Đổi mốc phạt thì quyết định đổi theo.', 'Phân biệt trung bình dài hạn với rủi ro một lần.', 'Khi rủi ro trễ gây hậu quả nặng, độ ổn định quan trọng hơn kỳ vọng.'])
        ]
      };
    }
  },
  {
    id: '3.1-S3-c', level: 'S3', transfer: true, context: 'phân tích bảng điểm hai lớp', structure: 'weighted-vs-simple', skills: ['unweighted-mean', 'missing-weight', 'expectation-must-occur'],
    sample: { p5: 20, p7: 50, p9: 30 },
    draw: drawFrom({ p5: [10, 20, 30], p7: [40, 50], p9: [20, 30, 40] }),
    valid: ({ p5, p7, p9 }) => p5 + p7 + p9 === 100 && apart([(5 * p5 + 7 * p7 + 9 * p9) / 100, 7, (5 * p5 + 7 * p7) / 100], 0.15),
    build: ({ p5, p7, p9 }) => {
      const e = (5 * p5 + 7 * p7 + 9 * p9) / 100;
      return {
        prompt: `${DATA}Phân bố điểm một bài kiểm tra: ${p5}% đạt 5 điểm, ${p7}% đạt 7 điểm, ${p9}% đạt 9 điểm.`,
        fig: B([['5 điểm', p5 / 100], ['7 điểm', p7 / 100], ['9 điểm', p9 / 100]]),
        steps: [
          numQ('exp', 'K', 'Điểm kỳ vọng của một sinh viên chọn ngẫu nhiên là bao nhiêu?', e, '0 1 2', 'Nhân từng mức điểm với tỷ lệ sinh viên.',
            [`5(${p5}%), 7(${p7}%), 9(${p9}%).`, 'Cả ba thanh.', 'E(X) = 5·p5 + 7·p7 + 9·p9.', `5×${p5}% + 7×${p7}% + 9×${p9}% = ${n2(e)}`, 'Nằm trong [5; 9].'],
            { unit: 'điểm', wrongs: [['unweighted-mean', 7, 'Lấy (5+7+9)/3 = 7', 'Chỉ bằng 7 nếu p5 = p9.'], ['missing-weight', (5 * p5 + 7 * p7) / 100, 'Quên nhóm 9 điểm', 'Tổng trọng số phải đủ 100%.']] }),
          pickQ('shift', 'C', 'Vì sao kỳ vọng lệch khỏi 7 (trung bình cộng của 5, 7, 9)?', [
            [`Vì tỷ lệ ở mức 9 (${p9}%) khác tỷ lệ ở mức 5 (${p5}%)`, null, 'Đúng: trọng số không đối xứng kéo tâm cân bằng về phía nặng hơn.'],
            ['Vì luôn có sai số làm tròn', 'expectation-must-occur', 'Đây là tính toán chính xác, không phải sai số.'],
            ['Vì 7 điểm chiếm tỷ lệ lớn nhất', 'unweighted-mean', 'Tỷ lệ ở 7 không làm lệch khỏi 7; sự mất cân bằng giữa 5 và 9 mới làm lệch.']
          ], '0 2', 'So chiều cao thanh 5 điểm và thanh 9 điểm.',
          [`p5 = ${p5}%, p9 = ${p9}%.`, 'Thanh đầu và thanh cuối.', 'Tâm cân bằng nghiêng về đầu có trọng số lớn hơn.', `Vì ${p9 > p5 ? 'p9 > p5 nên E > 7' : 'p5 > p9 nên E < 7'}.`, 'Nếu p5 = p9 thì E đúng bằng 7.', 'Tự kiểm: E(X) − 7 = 2·(p9 − p5).', 'Trọng số mất cân đối luôn kéo kỳ vọng về phía có xác suất lớn hơn.'])
        ]
      };
    }
  },
  {
    id: '3.1-F-a', level: 'F', context: 'cân thanh đòn có hai quả nặng', structure: 'base-weighted', skills: ['unweighted-mean', 'missing-weight', 'unsure'],
    sample: { a: 2, b: 10, p: 25 },
    draw: drawFrom({ a: [0, 2, 4], b: [8, 10, 12], p: [20, 25, 30, 75, 80] }),
    valid: ({ a, b, p }) => apart([(a * p + b * (100 - p)) / 100, (a + b) / 2], 0.5),
    build: ({ a, b, p }) => {
      const q = 100 - p; const e = (a * p + b * q) / 100;
      return {
        prompt: `${DATA}Trên trục số, đặt ${p}% khối lượng tại ${a} và ${q}% tại ${b}.`,
        fig: B([[`Vị trí ${a}`, p / 100], [`Vị trí ${b}`, q / 100]]),
        steps: [numQ('bal', 'K', 'Điểm tựa cân bằng (kỳ vọng) nằm ở đâu?', e, '0 1', 'Nhân vị trí với phần khối lượng rồi cộng.',
          [`${a}(${p}%) và ${b}(${q}%).`, 'Hai thanh.', 'E = a·p + b·(1−p).', `${a}×${p}% + ${b}×${q}% = ${n2(e)}`, 'Nằm gần đầu nặng hơn.', 'Kỳ vọng chính là trọng tâm vật lý của phân phối.'],
          { wrongs: [['unweighted-mean', (a + b) / 2, 'Lấy trung điểm', 'Hai bên không nặng bằng nhau.']] })]
      };
    }
  },
  {
    id: '3.1-F-b', level: 'F', context: 'kiểm tra tổng xác suất còn thiếu', structure: 'base-sum-one', skills: ['missing-weight', 'unsure'],
    sample: { p1: 35, p2: 45 },
    draw: drawFrom({ p1: [20, 25, 35, 40], p2: [30, 35, 45] }),
    valid: ({ p1, p2 }) => p1 + p2 <= 90,
    build: ({ p1, p2 }) => {
      const p3 = 100 - p1 - p2;
      return {
        prompt: `${DATA}Biến X chỉ có 3 giá trị với xác suất ${p1}%, ${p2}% và phần còn lại.`,
        fig: B([['Mức 1', p1 / 100], ['Mức 2', p2 / 100], ['Mức 3', p3 / 100]]),
        steps: [numQ('rest', 'K', 'Xác suất mức 3 là bao nhiêu?', p3 / 100, '2', 'Tổng ba xác suất phải bằng 1.',
          [`${p1}% + ${p2}% = ${p1 + p2}%.`, 'Thanh cuối.', 'p3 = 1 − p1 − p2.', `100% − ${p1 + p2}% = ${p3}%`, 'Cộng lại đủ 100%.', 'Mọi phân phối xác suất hợp lệ đều có tổng xác suất bằng 1.'],
          { pct: true, wrongs: [['missing-weight', (p1 + p2) / 100, 'Cộng hai mức đầu', 'Cần lấy 1 trừ tổng đó.']] })]
      };
    }
  },
  {
    id: '3.1-F-c', level: 'F', context: 'mặt xúc xắc công bằng', structure: 'base-non-value', skills: ['expectation-must-occur', 'tail-ignored', 'unsure'],
    sample: { hi: 6 },
    draw: drawFrom({ hi: [4, 6, 8, 10] }),
    valid: () => true,
    build: ({ hi }) => {
      const e = (1 + hi) / 2;
      return {
        prompt: `${DATA}Xúc xắc cân đối có ${hi} mặt đánh số từ 1 đến ${hi}.`,
        fig: F([['Tập giá trị', `1, 2, …, ${hi}`], ['Kỳ vọng E(X)', `=${n2(e)}`]]),
        steps: [
          numQ('exp', 'K', 'Kỳ vọng E(X) của một lần tung là bao nhiêu?', e, '0 1', 'Trung bình các số đều từ 1 đến hi bằng (1 + hi)/2.',
            [`Các mặt 1 đến ${hi} đều xác suất 1/${hi}.`, 'Hai ô.', 'E(X) = (1 + hi)/2.', `(1 + ${hi})/2 = ${n2(e)}`, 'Là số bán nguyên, không in trên mặt nào.'],
            { wrongs: [['expectation-must-occur', Math.floor(e), 'Làm tròn xuống thành số nguyên', 'Kỳ vọng không cần là số nguyên.']] }),
          pickQ('in', 'C', `E(X) = ${n2(e)} không in trên mặt nào. Điều này có vô lý không?`, [
            ['Không vô lý: kỳ vọng là trung bình dài hạn, không cần là một mặt của xúc xắc', null, 'Đúng: E(X) là tâm cân bằng của phân phối.'],
            ['Vô lý: kỳ vọng phải làm tròn thành số nguyên', 'expectation-must-occur', 'Làm tròn làm sai trung bình dài hạn.']
          ], '0 1', 'Phân biệt kết quả 1 lần tung và trung bình 1.000 lần tung.',
          [`X nguyên từ 1 đến ${hi}, E(X) = ${n2(e)}.`, 'Hai ô.', 'Kỳ vọng không cần thuộc tập giá trị.', 'Trung bình 1.000 lần tung tiến rất gần kỳ vọng.', 'Nếu tung 2 mặt {0, 1} thì E = 0,5 cũng không thuộc {0, 1}.', 'Ghi nhớ: không ép E(X) phải là số nguyên.', 'Hiểu bản chất điểm cân bằng giúp tránh ngộ nhận kỳ vọng phải xuất hiện mỗi lần.'])
        ]
      };
    }
  }
];
export default templates;

export const contrasts = {
  'unweighted-mean': {
    title: 'Trung bình cộng vs Kỳ vọng có trọng số', cases: [
      { name: 'Bằng nhau 50–50', fig: B([['100k (50%)', 0.5], ['400k (50%)', 0.5]]), hl: '0 1', text: 'E = 250k, trùng trung bình cộng.' },
      { name: 'Lệch 80–20', fig: B([['100k (80%)', 0.8], ['400k (20%)', 0.2]]), hl: '0 1', text: 'E = 160k, nghiêng mạnh về 100k.' }],
    ask: 'Các giá trị có xuất hiện với xác suất bằng nhau không?'
  },
  'expectation-must-occur': {
    title: 'Kết quả một lần vs Trung bình dài hạn', cases: [
      { name: 'Mỗi lần tung', fig: F([['Giá trị X', '1, 2, 3, 4, 5, 6']]), hl: '0', text: 'Chỉ nhận số nguyên.' },
      { name: 'Kỳ vọng', fig: F([['E(X)', '3,5']]), hl: '0', text: 'Trung bình nhiều lần tung, không cần là một mặt.' }],
    ask: 'Đề đang hỏi kết quả một lần hay trung bình dài hạn?'
  },
  'tail-ignored': {
    title: 'Rủi ro hiếm nhưng đắt', cases: [
      { name: 'Bỏ đuôi', fig: B([['Êm (98%)', 5], ['Sập (2%)', 0]]), hl: '0', text: 'Tưởng chỉ tốn 5 triệu/tháng.' },
      { name: 'Tính đủ', fig: B([['Êm (98%)', 4.9], ['Sập (2%)', 10]]), hl: '1', text: '2% × 500 = 10 triệu, lớn hơn cả phần chạy êm!' }],
    ask: 'Xác suất nhỏ nhân với thiệt hại lớn bằng bao nhiêu?'
  }
};
contrasts['missing-weight'] = contrasts['unweighted-mean'];
contrasts.default = contrasts['unweighted-mean'];
