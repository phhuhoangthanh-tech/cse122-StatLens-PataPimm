/** Bài 5.1 · Tổng thể, mẫu ngẫu nhiên, phân tầng và thiên lệch chọn mẫu. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'unweighted-strata': { dim: 'K', label: 'Lấy trung bình thô các tầng có tỷ trọng khác nhau mà quên nhân W_h' },
  'large-n-fixes-bias': { dim: 'C', label: 'Nghĩ cỡ mẫu n lớn (hoặc n ≥ 30) tự động xóa được thiên lệch chọn mẫu' },
  'missing-stratum-reweight': { dim: 'T', label: 'Tưởng có thể gán trọng số cứu được tầng không có bất kỳ mẫu quan sát nào' },
  'param-vs-stat': { dim: 'C', label: 'Nhầm thống kê tính từ mẫu hữu hạn với tham số cố định của tổng thể' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '5.1-S1-a', level: 'S1', context: 'đánh giá tỷ lệ lỗi mobile và desktop theo trọng số tổng thể', structure: 'two-strata-reweight', skills: ['unweighted-strata', 'large-n-fixes-bias', 'param-vs-stat'],
    sample: { w: 70, rm: 4, rd: 1 },
    draw: drawFrom({ w: [60, 70, 80], rm: [4, 5, 6], rd: [1, 2] }),
    valid: ({ w, rm, rd }) => { const wt = (w * rm + (100 - w) * rd) / 10000; const raw = (rm + rd) / 200; return apart([wt, raw, rm / 100, rd / 100], 0.003); },
    build: ({ w, rm, rd }) => {
      const wd = 100 - w; const wt = (w * rm + wd * rd) / 10000; const raw = (rm + rd) / 200;
      return {
        prompt: `${DATA}Người dùng thật gồm ${w}% mobile và ${wd}% desktop. Tập kiểm thử lấy cân bằng 50/50 đo được lỗi mobile ${rm}% và lỗi desktop ${rd}%.`,
        fig: T(['Tầng', 'Tổng thể W_h', 'Lỗi p̂_h', 'W_h·p̂_h'], [['Mobile', `${w}%`, `${rm}%`, `=${pc(w * rm / 1e4)}`], ['Desktop', `${wd}%`, `${rd}%`, `=${pc(wd * rd / 1e4)}`]]),
        steps: [
          numQ('wt', 'K', 'Ước lượng có trọng số đúng cho toàn bộ người dùng thật là bao nhiêu?', wt, 'c3', 'Nhân tỷ lệ lỗi mỗi tầng với tỷ trọng tổng thể W_h rồi cộng.',
            [`Mobile: ${w}% × ${rm}%; Desktop: ${wd}% × ${rd}%.`, 'Cột W_h·p̂_h.', 'p̂_st = Σ W_h·p̂_h.', `${w}%×${rm}% + ${wd}%×${rd}% = ${pc(wt)}`, `Khác với trung bình thô ${pc(raw)}.`],
            { pct: true, tol: 0.0005, wrongs: [['unweighted-strata', raw, `Lấy trung bình thô ${pc(raw)}`, 'Mẫu 50/50 không khớp tỷ trọng người dùng thật.'], ['param-vs-stat', rm / 100, `Lấy riêng tầng mobile ${rm}%`, 'Cần tính cả phần người dùng desktop.']] }),
          pickQ('bign', 'C', 'Nếu giữ nguyên cách lấy mẫu 50/50 nhưng tăng bộ test từ 200 lên 20.000 người, trung bình thô có hội tụ về đúng tỷ lệ tổng thể không?', [
            [`Không: nó hội tụ về ${pc(raw)} (bị lệch hệ thống so với ${pc(wt)})`, null, 'Đúng: tăng n chỉ giảm phương sai, không sửa được trọng số lệch.'],
            ['Có: vì n = 20.000 rất lớn nên tự động hết lệch', 'large-n-fixes-bias', 'Mẫu lớn hơn trên khung lệch chỉ cho con số sai một cách chắc chắn hơn.'],
            ['Có: chỉ cần n ≥ 30 là đại diện cho mọi tổng thể', 'param-vs-stat', 'Mốc 30 liên quan xấp xỉ chuẩn trung bình mẫu i.i.d., không chữa được lệch tầng.']
          ], 'c1 c2', 'So cột Tổng thể W_h với tỷ lệ 50/50 của mẫu.',
          [`50/50 khác ${w}/${wd}.`, 'Cột W_h và Lỗi.', 'Cỡ mẫu lớn không xóa được thiên lệch chọn mẫu.', `Trung bình thô tiến sát ${pc(raw)} thay vì ${pc(wt)}.`, 'Chỉ khi W_mobile = 50% hoặc hai tầng cùng tỷ lệ lỗi thì mới không lệch.', 'Kiểm tổng trọng số bằng 100%.', 'Phân biệt sai số hệ thống (bias) với sai số ngẫu nhiên (SE) là nguyên tắc số một của lý thuyết mẫu.'])
        ]
      };
    }
  },
  {
    id: '5.1-S1-b', level: 'S1', context: 'ba ca sản xuất lấy số gói kiểm tra bằng nhau', structure: 'three-shifts-equal-sample', skills: ['unweighted-strata', 'param-vs-stat'],
    sample: { w1: 60, w2: 30, r1: 2, r2: 4, r3: 10 },
    draw: drawFrom({ w1: [50, 60], w2: [30], r1: [2, 3], r2: [4, 5], r3: [10, 12] }),
    valid: ({ w1, w2, r1, r2, r3 }) => { const w3 = 100 - w1 - w2; const wt = (w1 * r1 + w2 * r2 + w3 * r3) / 1e4; const raw = (r1 + r2 + r3) / 300; return apart([wt, raw, (w1 * r1 + w2 * r2) / 1e4], 0.004); },
    build: ({ w1, w2, r1, r2, r3 }) => {
      const w3 = 100 - w1 - w2; const wt = (w1 * r1 + w2 * r2 + w3 * r3) / 1e4; const raw = (r1 + r2 + r3) / 300;
      return {
        prompt: `${DATA}Nhà máy có 3 ca chiếm ${w1}%, ${w2}%, ${w3}% sản lượng. Lấy đều 20 gói mỗi ca thấy tỷ lệ lỗi lần lượt ${r1}%, ${r2}%, ${r3}%.`,
        fig: T(['Ca', 'W_h', 'p̂_h', 'W_h·p̂_h'], [['Sáng', `${w1}%`, `${r1}%`, `=${pc(w1 * r1 / 1e4)}`], ['Chiều', `${w2}%`, `${r2}%`, `=${pc(w2 * r2 / 1e4)}`], ['Đêm', `${w3}%`, `${r3}%`, `=${pc(w3 * r3 / 1e4)}`]]),
        steps: [
          numQ('raw', 'K', 'Nếu cộng thẳng 3 tỷ lệ lỗi rồi chia 3 (trung bình thô), ra bao nhiêu?', raw, 'c2', 'Tính (p̂₁ + p̂₂ + p̂₃) / 3.',
            [`${r1}%, ${r2}%, ${r3}%.`, 'Cột p̂_h.', 'Trung bình cộng không trọng số.', `(${r1}% + ${r2}% + ${r3}%)/3 = ${pc(raw)}`, 'Con số này phóng đại ảnh hưởng của ca đêm.'],
            { pct: true, tol: 0.001, wrongs: [['unweighted-strata', (r1 + r2 + r3) / 100, 'Quên chia 3', 'Trung bình cộng phải chia cho 3 ca.']] }),
          numQ('wt', 'K', 'Ước lượng phân tầng có trọng số đúng p̂_st = Σ W_h·p̂_h là bao nhiêu?', wt, 'c3', 'Nhân từng ca với W_h tương ứng rồi cộng.',
            [`W = (${w1}%, ${w2}%, ${w3}%).`, 'Cột cuối.', 'p̂_st = Σ W_h·p̂_h.', `=${pc(wt)}`, `Thấp hơn ${pc(raw)} vì ca sáng chiếm đa số sản lượng.`, 'Lấy mẫu phân tầng đều bắt buộc phải đi kèm bước gán lại trọng số W_h.'],
            { pct: true, tol: 0.0005, wrongs: [['unweighted-strata', raw, 'Dùng luôn trung bình thô', 'Ba ca có sản lượng rất khác nhau.'], ['param-vs-stat', (w1 * r1 + w2 * r2) / 1e4, 'Bỏ sót ca đêm', 'Tổng trọng số phải đủ 100%.']] })
        ]
      };
    }
  },
  {
    id: '5.1-S1-c', level: 'S1', context: 'phân bổ cỡ mẫu phân tầng theo tỷ lệ tổng thể', structure: 'proportional-allocation', skills: ['param-vs-stat', 'unweighted-strata', 'large-n-fixes-bias'],
    sample: { N: 200, w1: 60, w2: 25 },
    draw: drawFrom({ N: [100, 200, 300], w1: [50, 60], w2: [20, 25, 30] }),
    valid: ({ N, w1, w2 }) => { const w3 = 100 - w1 - w2; return Number.isInteger(N * w1 / 100) && Number.isInteger(N * w2 / 100) && w3 > 0 && w3 !== w1 && w3 !== w2; },
    build: ({ N, w1, w2 }) => {
      const w3 = 100 - w1 - w2; const n3 = N * w3 / 100;
      return {
        prompt: `${DATA}Trường có 3 khối chiếm ${w1}%, ${w2}% và ${w3}% sinh viên. Cần chọn mẫu phân tầng tỷ lệ gồm tổng cộng n = ${N} sinh viên.`,
        fig: B([['Khối 1', N * w1 / 100], ['Khối 2', N * w2 / 100], ['Khối 3', n3, true]]),
        steps: [
          numQ('n3', 'K', 'Cần chọn bao nhiêu sinh viên ở Khối 3 để đúng tỷ lệ tổng thể?', n3, '2', 'Nhân tổng cỡ mẫu n với tỷ trọng Khối 3.',
            [`n = ${N}, W₃ = ${w3}%.`, 'Thanh Khối 3.', 'n₃ = n × W₃.', `${N} × ${w3}% = ${n3}`, 'Tổng 3 khối bằng đúng n.'],
            { unit: 'SV', wrongs: [['unweighted-strata', N / 3, 'Chia đều n cho 3 khối', 'Đề yêu cầu phân bổ theo tỷ lệ từng khối.'], ['param-vs-stat', w3, 'Trả lời số phần trăm W₃', 'Cần nhân với tổng cỡ mẫu n.']] }),
          pickQ('role', 'C', `Trung bình điểm hài lòng x̄ tính từ ${N} sinh viên được chọn gọi là gì?`, [
            ['Thống kê mẫu (dùng để ước lượng tham số μ chưa biết của toàn trường)', null, 'Đúng: tính từ mẫu hữu hạn nên là thống kê mẫu.'],
            ['Tham số tổng thể μ cố định', 'param-vs-stat', 'μ là trung bình của toàn bộ sinh viên toàn trường.'],
            ['Sai số chuẩn bằng 0 vì phân tầng tỷ lệ', 'large-n-fixes-bias', 'Phân tầng tỷ lệ tránh chệch tầng nhưng vẫn còn dao động lấy mẫu ngẫu nhiên.']
          ], '0 1 2', 'Phân biệt con số tính từ n sinh viên với toàn trường.',
          [`Tính trên n = ${N} SV.`, 'Cả ba thanh.', 'Tính từ mẫu → thống kê; thuộc tổng thể → tham số.', 'Mỗi lần rút mẫu mới cho x̄ hơi khác nhau.', 'Nếu khảo sát hết 100% toàn trường mới ra tham số μ.', 'Kiểm ký hiệu x̄ vs μ.', 'Nhận diện đúng thống kê và tham số là nền tảng cho toàn bộ Chương 6–7.'])
        ]
      };
    }
  },
  {
    id: '5.1-S2-a', level: 'S2', context: 'bộ kiểm thử thiếu hẳn hoàn toàn một tầng dữ liệu', structure: 'missing-stratum', skills: ['missing-stratum-reweight', 'unweighted-strata', 'large-n-fixes-bias'],
    sample: { nDay: 500, rDay: 4, wNight: 30 },
    draw: drawFrom({ nDay: [500, 1000], rDay: [3, 4, 5], wNight: [25, 30, 40] }),
    valid: () => true,
    build: ({ nDay, rDay, wNight }) => ({
      prompt: `${DATA}Hệ thống chạy thực tế có ${100 - wNight}% ảnh ban ngày và ${wNight}% ảnh ban đêm. Tập test hiện có ${nDay} ảnh ban ngày (tỷ lệ lỗi ${rDay}%) và 0 ảnh ban đêm.`,
      fig: T(['Tầng', 'Thực tế W_h', 'Số mẫu n_h', 'Lỗi đo được'], [['Ban ngày', `${100 - wNight}%`, nDay, `${rDay}%`], ['Ban đêm', `${wNight}%`, 0, 'Chưa có dữ liệu']]),
      steps: [
        numQ('known', 'K', 'Phần đóng góp đã biết của tầng ban ngày W_ngày · p̂_ngày bằng bao nhiêu?', (100 - wNight) * rDay / 1e4, 'r0', 'Nhân tỷ trọng ban ngày với tỷ lệ lỗi ban ngày.',
          [`W_ngày = ${100 - wNight}%, lỗi = ${rDay}%.`, 'Hàng Ban ngày.', 'W₁ · p̂₁.', `${100 - wNight}% × ${rDay}% = ${pc((100 - wNight) * rDay / 1e4)}`, 'Mới chỉ là một phần của tổng thể.'],
          { pct: true, tol: 0.0005, wrongs: [['unweighted-strata', rDay / 100, `Lấy luôn ${rDay}%`, 'Ban ngày chỉ chiếm một phần lưu lượng thực tế.']] }),
        pickQ('fix', 'T', 'Có thể dùng kỹ thuật gán trọng số (reweighting) trên tập test hiện tại để ước lượng tỷ lệ lỗi cả ngày–đêm không?', [
          ['Không: tầng ban đêm có n = 0 nên không biết tỷ lệ lỗi ban đêm; bắt buộc thu thập thêm mẫu ban đêm', null, 'Đúng: trọng số 0,3 × (?) không tính được khi hoàn toàn thiếu mẫu!'],
          [`Được: cứ nhân ${wNight}% với ${rDay}% cho ban đêm`, 'missing-stratum-reweight', 'Ảnh ban đêm thiếu sáng thường có tỷ lệ lỗi cao hơn hẳn ban ngày.'],
          [`Được: chỉ cần chụp thêm lên 5.000 ảnh ban ngày`, 'large-n-fixes-bias', 'Thêm bao nhiêu ảnh ban ngày cũng không cho thông tin về ban đêm.']
        ], 'r1', 'Nhìn ô n_h = 0 ở hàng Ban đêm.',
        ['n_đêm = 0 ⇒ p̂_đêm hoàn toàn chưa biết.', 'Hàng Ban đêm.', 'Gán trọng số đòi hỏi mọi tầng có W_h > 0 đều phải có mẫu n_h > 0.', 'Không có phép toán nào tái tạo được tầng bị khuyết trắng.', 'Nếu cố giả định đêm giống ngày sẽ đánh giá thấp lỗi nghiêm trọng.', 'Kiểm điều kiện n_h > 0 cho mọi tầng.', 'Reweighting sửa được lệch tỷ trọng, nhưng bất lực khi một tầng bị bỏ trống hoàn toàn.'])
      ]
    })
  },
  {
    id: '5.1-S2-b', level: 'S2', context: 'khảo sát tự chọn chỉ người bức xúc hoặc rất thích mới điền', structure: 'voluntary-response-bias', skills: ['large-n-fixes-bias', 'unweighted-strata', 'param-vs-stat'],
    sample: { w1: 10, r1: 20, w2: 90, r2: 80 },
    draw: drawFrom({ w1: [10, 20], r1: [20, 30], w2: [80, 90], r2: [80, 85] }),
    valid: ({ w1, w2 }) => w1 + w2 === 100,
    build: ({ w1, r1, w2, r2 }) => {
      const trueRate = (w1 * r1 + w2 * r2) / 1e4;
      const obsRate = (0.7 * r1 + 0.3 * r2) / 100;
      return {
        prompt: `${DATA}Khách hàng gồm ${w1}% nhóm gặp sự cố (hài lòng ${r1}%) và ${w2}% nhóm bình thường (hài lòng ${r2}%). Mở biểu mẫu tự nguyện trên web (n = 2.000 phản hồi) thì nhóm gặp sự cố chiếm tới 70% số phiếu!`,
        fig: T(['Nhóm', 'Tổng thể thật', 'Trong 2.000 phiếu tự nguyện', 'Hài lòng'], [['Gặp sự cố', `${w1}%`, '70%', `${r1}%`], ['Bình thường', `${w2}%`, '30%', `${r2}%`]]),
        steps: [
          numQ('truep', 'K', 'Tỷ lệ hài lòng thật trong toàn bộ khách hàng là bao nhiêu?', trueRate, 'c1 c3', 'Tính theo trọng số tổng thể thật.',
            [`${w1}%×${r1}% + ${w2}%×${r2}%.`, 'Cột Tổng thể thật và Hài lòng.', 'Σ W_h·p_h.', `=${pc(trueRate)}`, `Cao hơn nhiều so với kết quả khảo sát tự nguyện (${pc(obsRate)}).`],
            { pct: true, tol: 0.001, wrongs: [['unweighted-strata', obsRate, `Tính theo tỷ lệ phiếu tự nguyện (${pc(obsRate)})`, '70/30 là tỷ lệ người tự điền phiếu, bị lệch nặng so với tổng thể.'], ['unweighted-strata', (r1 + r2) / 200, 'Trung bình cộng hai nhóm', 'Hai nhóm có quy mô rất khác nhau.']] }),
          pickQ('why', 'C', 'Tại sao cỡ mẫu n = 2.000 phiếu rất lớn mà kết quả thu thô vẫn sai lệch hàng chục điểm phần trăm?', [
            ['Vì thiên lệch tự chọn (self-selection bias): người gặp sự cố tích cực gửi phiếu hơn nhiều lần', null, 'Đúng: cơ chế thu mẫu lệch làm mẫu to vẫn sai đích.'],
            ['Vì 2.000 vẫn còn nhỏ, cần 10.000 phiếu tự nguyện', 'large-n-fixes-bias', '10.000 phiếu tự nguyện vẫn giữ nguyên tỷ lệ lệch 70/30.'],
            ['Vì chưa áp dụng Định lý Giới hạn Trung tâm', 'param-vs-stat', 'CLT không sửa được thiên lệch khung lấy mẫu.']
          ], 'c1 c2', 'So cột Tổng thể thật với cột Trong 2.000 phiếu.',
          [`Nhóm sự cố bị phóng đại từ ${w1}% lên 70%.`, 'Hai cột tỷ trọng.', 'Mẫu tự nguyện gần như luôn phóng đại các ý kiến cực đoan.', 'Độ chệch không giảm theo 1/√n.', 'Cần chủ động chọn mẫu ngẫu nhiên từ danh sách toàn bộ khách hàng.', 'Đối chiếu cơ cấu mẫu với cơ cấu khách hàng thật.', 'Một mẫu ngẫu nhiên n = 200 đáng tin hơn mẫu tự nguyện n = 20.000.'])
        ]
      };
    }
  },
  {
    id: '5.1-S2-c', level: 'S2', context: 'độ chệch giữa mẫu thuận tiện và tổng thể mục tiêu', structure: 'compute-selection-bias', skills: ['unweighted-strata', 'large-n-fixes-bias', 'missing-stratum-reweight'],
    sample: { wA: 40, pA: 90, pB: 60 },
    draw: drawFrom({ wA: [30, 40, 50], pA: [85, 90], pB: [55, 60] }),
    valid: ({ wA, pA, pB }) => { const wt = (wA * pA + (100 - wA) * pB) / 1e4; return apart([pA / 100 - wt, wt, pA / 100], 0.03); },
    build: ({ wA, pA, pB }) => {
      const wB = 100 - wA; const wt = (wA * pA + wB * pB) / 1e4; const bias = pA / 100 - wt;
      return {
        prompt: `${DATA}Tập tài liệu thực tế gồm ${wA}% văn bản sạch (AI đọc đúng ${pA}%) và ${wB}% ảnh chụp mờ (AI đọc đúng ${pB}%). Đội phát triển chỉ đo trên văn bản sạch nên báo cáo độ chính xác ${pA}%.`,
        fig: F([['Báo cáo trên mẫu sạch', `${pA}%`], ['Độ chính xác thật toàn tập', `=${pc(wt)}`], ['Độ chệch lạc quan', `=+${pc(bias)}`]]),
        steps: [
          numQ('wt', 'K', 'Độ chính xác thật trên toàn tập tài liệu thực tế là bao nhiêu?', wt, '1', 'Cân theo tỷ trọng văn bản sạch và ảnh chụp mờ.',
            [`${wA}%×${pA}% + ${wB}%×${pB}%.`, 'Ô thứ hai.', 'Σ W_h·p_h.', `=${pc(wt)}`, `Thấp hơn báo cáo ${pA}%.`],
            { pct: true, tol: 0.001, wrongs: [['unweighted-strata', (pA + pB) / 200, 'Lấy trung bình cộng', 'Tỷ trọng hai loại tài liệu không cần bằng 50/50.'], ['missing-stratum-reweight', pA / 100, `Giữ nguyên ${pA}%`, 'Bỏ quên hoàn toàn nhóm ảnh chụp mờ.']] }),
          numQ('bias', 'K', 'Báo cáo chỉ đo trên văn bản sạch đã lạc quan quá mức bao nhiêu (lấy báo cáo trừ giá trị thật)?', bias, '0 2', 'Lấy độ chính xác trên mẫu sạch trừ độ chính xác toàn tập.',
            [`${pA}% − ${pc(wt)}.`, 'Ô đầu và ô cuối.', 'Bias = E(ước lượng lệch) − θ.', `=${pc(bias)}`, 'Dương: báo cáo đánh giá quá cao thực tế.', 'Đánh giá mô hình chỉ trên dữ liệu dễ tạo ra ảo tưởng chất lượng trước khi đưa vào sản xuất.'],
            { pct: true, tol: 0.001, wrongs: [['large-n-fixes-bias', 0, 'Nghĩ độ chệch bằng 0', 'Mẫu chỉ lấy dữ liệu dễ nên chệch dương rõ rệt.']] })
        ]
      };
    }
  },
  {
    id: '5.1-S3-a', level: 'S3', transfer: true, context: 'chuyển miền triển khai AI sang bệnh viện tuyến huyện', structure: 'domain-shift-reweight', skills: ['unweighted-strata', 'missing-stratum-reweight', 'large-n-fixes-bias'],
    sample: { wNew: 80, rEasy: 95, rHard: 70 },
    draw: drawFrom({ wNew: [70, 80], rEasy: [92, 95], rHard: [65, 70, 75] }),
    valid: ({ wNew, rEasy, rHard }) => { const oldP = (0.8 * rEasy + 0.2 * rHard) / 100; const newP = ((100 - wNew) * rEasy + wNew * rHard) / 1e4; return apart([newP, oldP, (rEasy + rHard) / 200], 0.02); },
    build: ({ wNew, rEasy, rHard }) => {
      const oldP = (0.8 * rEasy + 0.2 * rHard) / 100;
      const newP = ((100 - wNew) * rEasy + wNew * rHard) / 1e4;
      return {
        prompt: `${DATA}Mô hình đạt ${rEasy}% trên ca chuẩn và ${rHard}% trên ca nhiễu. Ở điểm thử ban đầu (80% ca chuẩn, 20% ca nhiễu), độ chính xác chung là ${pc(oldP)}. Khi triển khai tại điểm mới có tới ${wNew}% ca nhiễu (giả sử chất lượng trong từng loại ca giữ nguyên).`,
        fig: T(['Loại ca', 'Độ chính xác', 'Tỷ trọng cũ', 'Tỷ trọng điểm mới'], [['Ca chuẩn', `${rEasy}%`, '80%', `${100 - wNew}%`], ['Ca nhiễu', `${rHard}%`, '20%', `${wNew}%`]]),
        steps: [
          numQ('newp', 'K', 'Độ chính xác kỳ vọng tại điểm triển khai mới là bao nhiêu?', newP, 'c1 c3', 'Tính tổng có trọng số theo cơ cấu điểm mới.',
            [`${100 - wNew}%×${rEasy}% + ${wNew}%×${rHard}%.`, 'Cột Độ chính xác và Tỷ trọng điểm mới.', 'Σ W_mới · p_h.', `=${pc(newP)}`, `Tụt mạnh so với ${pc(oldP)} ban đầu.`],
            { pct: true, tol: 0.001, wrongs: [['unweighted-strata', oldP, `Dùng lại con số cũ ${pc(oldP)}`, 'Cơ cấu ca bệnh tại điểm mới đã đảo chiều.'], ['unweighted-strata', (rEasy + rHard) / 200, 'Trung bình cộng hai loại ca', 'Phải nhân đúng tỷ trọng điểm mới.']] }),
          pickQ('limit', 'T', 'Điều kiện nào phải kiểm chứng thêm trước khi tin con số hiệu chỉnh trọng số vừa tính ở điểm mới?', [
            ['Phải lấy mẫu thực tế tại điểm mới để kiểm xem bản thân độ chính xác trong từng tầng có bị giảm do khác thiết bị chụp hay không', null, 'Đúng: hiệu chỉnh trọng số chỉ đúng nếu p_h trong từng tầng không đổi khi sang môi trường mới.'],
            ['Không cần kiểm gì thêm vì công thức trọng số luôn đúng tuyệt đối', 'missing-stratum-reweight', 'Nếu máy chụp ở điểm mới khác hẳn thì ngay trong cùng tầng tỷ lệ đúng cũng đổi.'],
            ['Chỉ cần tăng cỡ tập test cũ ở điểm ban đầu lên 10.000 ca', 'large-n-fixes-bias', 'Tập test cũ không phản ánh thiết bị mới tại điểm triển khai.']
          ], 'r0 r1', 'Giả thiết ngầm của phép tính lại trọng số là gì?',
          ['Giả thiết p_h giữ nguyên trong từng tầng.', 'Cả hai hàng.', 'Domain shift có thể đổi cả W_h lẫn p_h.', 'Reweighting chỉ xử lý phần đổi W_h (covariate/prior shift).', 'Nếu thiết bị mới mờ hơn cả ca nhiễu cũ thì p_h tụt thêm.', 'Luôn pilot mẫu nhỏ tại điểm triển khai thật.', 'Hiểu giới hạn của reweighting giúp tránh tự tin quá mức khi đưa AI ra thực địa.'])
        ]
      };
    }
  },
  {
    id: '5.1-S3-b', level: 'S3', transfer: true, context: 'rò rỉ cùng một người dùng vào cả tập huấn luyện và kiểm thử', structure: 'data-leakage-audit', skills: ['large-n-fixes-bias', 'param-vs-stat', 'unweighted-strata'],
    sample: { pLeak: 40, accLeak: 98, accClean: 75 },
    draw: drawFrom({ pLeak: [30, 40, 50], accLeak: [96, 98], accClean: [70, 75] }),
    valid: ({ pLeak, accLeak, accClean }) => apart([(pLeak * accLeak + (100 - pLeak) * accClean) / 1e4, accClean / 100], 0.03),
    build: ({ pLeak, accLeak, accClean }) => {
      const obs = (pLeak * accLeak + (100 - pLeak) * accClean) / 1e4;
      return {
        prompt: `${DATA}Chia ngẫu nhiên theo bản ghi (thay vì theo người dùng) khiến ${pLeak}% tập test là người dùng đã có trong tập train (đạt ${accLeak}% do nhớ mặt), còn ${100 - pLeak}% là người dùng mới hoàn toàn (chỉ đạt ${accClean}%).`,
        fig: T(['Nhóm trong Test', 'Tỷ trọng', 'Độ chính xác'], [['Trùng người dùng với Train', `${pLeak}%`, `${accLeak}%`], ['Người dùng mới thật sự', `${100 - pLeak}%`, `${accClean}%`]]),
        steps: [
          numQ('obs', 'K', 'Con số độ chính xác gộp bị thổi phồng trên tập test lỗi này là bao nhiêu?', obs, 'c1 c2', 'Tính trung bình có trọng số hai nhóm trong tập test.',
            [`${pLeak}%×${accLeak}% + ${100 - pLeak}%×${accClean}%.`, 'Hai hàng.', 'Tỷ lệ đúng gộp trên test.', `=${pc(obs)}`, `Cao giả tạo so với năng lực thật trên người mới (${accClean}%).`],
            { pct: true, tol: 0.001, wrongs: [['unweighted-strata', (accLeak + accClean) / 200, 'Cộng đôi chia hai', 'Phải nhân tỷ trọng từng nhóm.']] }),
          pickQ('act', 'T', 'Để đo đúng chất lượng cho người dùng mới ngoài thực tế, cần làm gì?', [
            [`Chia tách theo đơn vị người dùng (group split) để 0% người dùng test trùng với train; năng lực thật xấp xỉ ${accClean}%`, null, 'Đúng: đơn vị lấy mẫu độc lập ở đây là người dùng, không phải từng dòng log.'],
            ['Giữ cách chia cũ nhưng tăng tập test lên 50.000 dòng', 'large-n-fixes-bias', 'Rò rỉ dữ liệu là lỗi thiết kế mẫu; thêm dòng vẫn giữ nguyên độ thổi phồng.'],
            [`Lấy con số gộp ${pc(obs)} làm tham số tổng thể người dùng mới`, 'param-vs-stat', 'Con số gộp bị nhiễm nhóm đã học thuộc.']
          ], 'r0 r1', 'Mục tiêu triển khai là dự đoán cho ai?',
          [`Người dùng mới chỉ đạt ${accClean}%.`, 'Hàng 2.', 'Đơn vị lấy mẫu phải khớp đơn vị độc lập ngoài đời.', 'Data leakage là một dạng lệch khung mẫu nghiêm trọng trong học máy.', 'Tăng cỡ mẫu không bao giờ chữa được leakage.', 'Kiểm trùng ID người dùng giữa Train và Test.', 'Xác định đúng đơn vị lấy mẫu độc lập ngăn chặn sai lầm tốn kém nhất khi kiểm định AI.'])
        ]
      };
    }
  },
  {
    id: '5.1-S3-c', level: 'S3', transfer: true, context: 'so sánh mẫu nhỏ ngẫu nhiên và mẫu lớn thuận tiện', structure: 'bias-vs-se-tradeoff', skills: ['large-n-fixes-bias', 'missing-stratum-reweight'],
    sample: { bias: 12, seSmall: 3 },
    draw: drawFrom({ bias: [10, 12, 15], seSmall: [2, 3, 4] }),
    valid: () => true,
    build: ({ bias, seSmall }) => {
      const mseSmall = seSmall * seSmall; const mseBig = bias * bias + 0.25;
      return {
        prompt: `${DATA}Phương án A khảo sát ngẫu nhiên phân tầng n = 250 người (không chệch, SE = ${seSmall}%). Phương án B thu 10.000 phiếu thuận tiện ở một nhóm duy nhất (SE = 0,5% nhưng chệch cố định ${bias}%).`,
        fig: T(['Phương án', 'Bias (%)', 'SE (%)', 'MSE = SE² + Bias²'], [['A (n = 250, ngẫu nhiên)', 0, seSmall, `=${mseSmall}`], ['B (n = 10.000, thuận tiện)', bias, '0,5', `=${num(mseBig, 2)}`]]),
        steps: [
          numQ('mseB', 'K', 'Sai số toàn phần MSE = SE² + Bias² (đơn vị %²) của phương án B bằng bao nhiêu?', mseBig, 'r1', 'Tính 0,5² + Bias².',
            [`SE = 0,5, Bias = ${bias}.`, 'Hàng B.', 'MSE = SE² + Bias².', `0,25 + ${bias * bias} = ${num(mseBig, 2)}`, `Lớn gấp nhiều lần MSE của phương án A (${mseSmall}).`],
            { tol: 0.05, wrongs: [['large-n-fixes-bias', 0.25, 'Chỉ tính SE² = 0,25 mà bỏ qua Bias²', 'Mẫu to làm SE nhỏ nhưng Bias² khổng lồ vẫn còn nguyên!']] }),
          pickQ('pick', 'T', 'Nên dùng phương án nào để báo cáo lên ban điều hành?', [
            ['Phương án A: mẫu nhỏ hơn nhưng lấy ngẫu nhiên đúng khung nên tổng sai số MSE nhỏ hơn vượt trội', null, 'Đúng: chất lượng cách lấy mẫu quan trọng hơn số lượng thô.'],
            ['Phương án B vì n = 10.000 lớn gấp 40 lần phương án A', 'large-n-fixes-bias', '10.000 phiếu chệch chỉ đóng đinh kết quả vào một giá trị sai.'],
            ['Phương án B rồi tự gán lại trọng số cho các nhóm không khảo sát', 'missing-stratum-reweight', 'Phương án B chỉ thu ở một nhóm duy nhất nên các nhóm khác có n = 0, không gán trọng số được.']
          ], 'r0 r1', 'So cột cuối MSE hai phương án.',
          [`MSE(A) = ${mseSmall} << MSE(B) = ${num(mseBig, 2)}.`, 'Cả hai hàng.', 'Ngân sách khảo sát nên ưu tiên giảm thiên lệch khung mẫu trước khi chạy đua cỡ mẫu.', '“Dữ liệu lớn” (Big Data) không đồng nghĩa “dữ liệu đại diện”.', 'Nếu B thu đủ mọi tầng và biết rõ tầng thì mới hiệu chỉnh được.', 'So Bias² với SE².', 'Công thức MSE = Var + Bias² giải thích trọn vẹn vì sao mẫu ngẫu nhiên nhỏ thắng mẫu lệch khổng lồ.'])
        ]
      };
    }
  },
  {
    id: '5.1-F-a', level: 'F', context: 'tính trung bình có trọng số hai tầng cơ bản', structure: 'base-strata-sum', skills: ['unweighted-strata', 'unsure'],
    sample: { w1: 80, r1: 5, r2: 15 },
    draw: drawFrom({ w1: [60, 70, 80], r1: [4, 5], r2: [15, 20] }),
    valid: ({ w1, r1, r2 }) => apart([(w1 * r1 + (100 - w1) * r2) / 1e4, (r1 + r2) / 200], 0.01),
    build: ({ w1, r1, r2 }) => {
      const w2 = 100 - w1; const ans = (w1 * r1 + w2 * r2) / 1e4;
      return {
        prompt: `${DATA}Tổng thể gồm tầng 1 chiếm ${w1}% (tỷ lệ lỗi ${r1}%) và tầng 2 chiếm ${w2}% (tỷ lệ lỗi ${r2}%).`,
        fig: T(['Tầng', 'W_h', 'Lỗi'], [['1', `${w1}%`, `${r1}%`], ['2', `${w2}%`, `${r2}%`]]),
        steps: [numQ('ans', 'K', 'Tỷ lệ lỗi chung của cả tổng thể là bao nhiêu?', ans, 'r0 r1', 'Tính W₁·p₁ + W₂·p₂.',
          [`${w1}%×${r1}% + ${w2}%×${r2}%.`, 'Hai hàng.', 'Σ W_h·p_h.', `=${pc(ans)}`, 'Gần với tầng có tỷ trọng lớn hơn.', 'Trọng số W_h đảm bảo mỗi tầng đóng góp đúng quy mô thật của nó.'],
          { pct: true, tol: 0.0005, wrongs: [['unweighted-strata', (r1 + r2) / 200, 'Cộng đôi chia hai', 'Hai tầng không bằng nhau 50/50.']] })]
      };
    }
  },
  {
    id: '5.1-F-b', level: 'F', context: 'nhận diện thống kê mẫu và tham số tổng thể', structure: 'base-param-stat', skills: ['param-vs-stat', 'unsure'],
    sample: { n: 25 },
    draw: drawFrom({ n: [16, 25, 40, 50] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Từ kho 100.000 sản phẩm, rút ngẫu nhiên n = ${n} sản phẩm và đếm được 2 sản phẩm lỗi.`,
      fig: F([['Tổng thể', '100.000 sản phẩm (tham số p chưa biết)'], ['Mẫu quan sát', `${n} sản phẩm, đếm được 2 sản phẩm lỗi`], ['Tỷ lệ lỗi mẫu p̂', `=${pc(2 / n)}`]]),
      steps: [
        numQ('phat', 'K', `Tỷ lệ lỗi mẫu p̂ = 2/${n} bằng bao nhiêu?`, 2 / n, '2', 'Chia số lỗi trong mẫu cho cỡ mẫu n.',
          [`2 lỗi trong ${n} sản phẩm.`, 'Ô cuối.', 'p̂ = x / n.', `2/${n} = ${pc(2 / n)}`, 'Là thống kê mẫu, không phải p thật của cả kho.', 'p̂ thay đổi theo từng mẫu, còn p của cả kho là hằng số chưa biết.'],
          { pct: true, tol: 0.001, wrongs: [['param-vs-stat', 2 / 100000, 'Chia 2 cho 100.000', 'Mới chỉ kiểm tra n sản phẩm, không phải cả 100.000 sản phẩm đều đã kiểm.']] })
      ]
    })
  },
  {
    id: '5.1-F-c', level: 'F', context: 'cái cân lệch không tự đúng khi cân nhiều lần', structure: 'base-bias-persist', skills: ['large-n-fixes-bias', 'unsure'],
    sample: { trueW: 250, err: 5 },
    draw: drawFrom({ trueW: [200, 250], err: [4, 5, 8] }),
    valid: () => true,
    build: ({ trueW, err }) => ({
      prompt: `${DATA}Một chiếc cân bị lệch hệ thống +${err} g ở mọi lần cân. Vật thật nặng ${trueW} g được cân lặp lại 1.000 lần.`,
      fig: F([['Khối lượng thật', `${trueW} g`], ['Độ lệch hệ thống mỗi lần', `+${err} g`], ['Trung bình 1.000 lần cân', `=${trueW + err} g`]]),
      steps: [numQ('avg', 'K', 'Trung bình của 1.000 lần cân sẽ tiến sát bao nhiêu gam?', trueW + err, '1 2', 'Mọi lần cân đều cộng thêm độ lệch hệ thống.',
        [`Mỗi lần đều đo quanh ${trueW} + ${err}.`, 'Hai ô cuối.', 'Trung bình giữ nguyên sai số hệ thống.', `${trueW} + ${err} = ${trueW + err} g`, 'Không tiến về giá trị thật dù đo 1.000 lần.', 'Thiên lệch chọn mẫu giống hệt chiếc cân lệch: tăng n không tự triệt tiêu độ lệch.'],
        { unit: 'g', wrongs: [['large-n-fixes-bias', trueW, `Nghĩ 1.000 lần sẽ tự về đúng ${trueW} g`, 'Lặp lại nhiều lần chỉ khử nhiễu ngẫu nhiên, không khử độ lệch hệ thống.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'unweighted-strata': {
    title: 'Trung bình thô vs Trung bình có trọng số W_h', cases: [
      { name: 'Trung bình thô (sai)', fig: F([['(2% + 4% + 10%) / 3', '5,33%']]), hl: '0', text: 'Coi ca đêm (10% sản lượng) ngang bằng ca sáng (60%).' },
      { name: 'Có trọng số W_h (đúng)', fig: F([['0,6·2% + 0,3·4% + 0,1·10%', '3,40%']]), hl: '0', text: 'Mỗi tầng góp đúng tỷ trọng tổng thể.' }],
    ask: 'Các tầng trong tổng thể có quy mô bằng nhau không?'
  },
  'large-n-fixes-bias': {
    title: 'Cỡ mẫu n lớn giảm SE, KHÔNG giảm Bias', cases: [
      { name: 'Mẫu ngẫu nhiên n = 200', fig: F([['Bias = 0', 'Dao động quanh đúng tham số thật']]), hl: '0', text: 'Đáng tin và có thể đo được sai số.' },
      { name: 'Mẫu lệch khung n = 20.000', fig: F([['SE rất nhỏ, Bias lớn', 'Chụm chặt quanh một con số sai!']]), hl: '0', text: 'n lớn không cứu được cách chọn mẫu lệch.' }],
    ask: 'Khung lấy mẫu có bao phủ đúng tổng thể mục tiêu không?'
  },
  'missing-stratum-reweight': {
    title: 'Lệch tỷ trọng (sửa được) vs Khuyết hẳn tầng (không sửa được)', cases: [
      { name: 'Có mẫu ở mọi tầng (n_h > 0)', fig: F([['Mobile 50, Desktop 50', 'Gán lại trọng số 0,7 và 0,3']]), hl: '0', text: 'Khôi phục được ước lượng không chệch.' },
      { name: 'Một tầng n_h = 0', fig: F([['Ban ngày 500, Ban đêm 0', '0,3 × (?) = không biết!']]), hl: '0', text: 'Bắt buộc phải thu thêm dữ liệu ở tầng bị thiếu.' }],
    ask: 'Mọi tầng cần ước lượng đã có ít nhất vài mẫu quan sát chưa?'
  }
};
contrasts['param-vs-stat'] = contrasts['large-n-fixes-bias'];
contrasts.default = contrasts['large-n-fixes-bias'];
