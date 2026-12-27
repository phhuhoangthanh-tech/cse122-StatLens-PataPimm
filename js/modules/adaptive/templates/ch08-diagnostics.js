/** Bài 8.3 · Chẩn đoán mô hình: phân tách SST = SSR + SSE, R², phương sai dư s² = SSE/(n−2) và nhận diện chữ U / hình phễu / ngoại lai. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { B, F, T } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'r2-proves-linear': { dim: 'C', label: 'Nghĩ R² cao (> 0,8) chứng minh mô hình đường thẳng đúng và chính xác trên dữ liệu mới' },
  'r2-algebra-mixup': { dim: 'K', label: 'Nhầm R² = SSE/SST (tỷ phần sai số còn lại) thay vì 1 − SSE/SST = SSR/SST' },
  'wrong-df-s2': { dim: 'K', label: 'Tính s² = SSE/n hoặc SSE/(n−1) thay vì chia (n − 2) khi hồi quy đơn ước lượng 2 tham số' },
  'miss-funnel-curve': { dim: 'T', label: 'Bỏ qua hình dạng đồ thị phần dư (chữ U phi tuyến, hình phễu loe rộng hay điểm ngoại lai)' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '8.3-S1-a', level: 'S1', context: 'tính SSR, R² và s² từ SST, SSE và n', structure: 'sst-sse-r2-s2', skills: ['r2-algebra-mixup', 'wrong-df-s2'],
    sample: { sst: 100, sse: 16, n: 6 },
    draw: drawFrom({ sst: [100, 50], sse: [16, 12], n: [6, 10] }),
    valid: ({ sst, sse, n }) => apart([sst - sse, 1 - sse / sst, sse / sst, sse / (n - 2), sse / n], 0.05),
    build: ({ sst, sse, n }) => {
      const ssr = sst - sse; const r2 = 1 - sse / sst; const s2 = sse / (n - 2);
      return {
        prompt: `${DATA}Khớp mô hình hồi quy tuyến tính đơn trên n = ${n} điểm thu được tổng biến thiên SST = ${sst} và tổng bình phương phần dư SSE = ${sse}.`,
        fig: T(['Đại lượng', 'Giá trị'], [['SST', String(sst)], ['SSE', String(sse)], ['SSR = SST − SSE', `=${ssr}`], ['R² = 1 − SSE/SST', `=${num(r2, 4)}`], ['s² = SSE/(n−2)', `=${num(s2, 3)}`]]),
        steps: [
          numQ('ssr', 'K', 'Tổng bình phương hồi quy SSR (phần được mô hình giải thích) bằng bao nhiêu?', ssr, 'r2', 'SST = SSR + SSE.',
            [`SST = ${sst}, SSE = ${sse}.`, 'Hàng SSR.', `${sst} − ${sse} = ${ssr}.`, 'Càng gần SST mô hình khớp càng sát mẫu.', 'Dùng tính R² tiếp theo.'],
            { wrongs: [['r2-algebra-mixup', sst + sse, 'Cộng SST + SSE', 'SST là tổng lớn nhất, bằng SSR + SSE!']] }),
          numQ('r2', 'K', 'Hệ số xác định R² = 1 − SSE/SST bằng bao nhiêu?', r2, 'r3', 'Lấy SSR/SST (hoặc 1 − SSE/SST).',
            [`1 − ${sse}/${sst}.`, 'Hàng R².', `${num(r2, 4)}.`, 'Cho biết phần trăm biến thiên y trên tập mẫu khớp được.', 'Không đồng nghĩa độ chính xác tương lai!'],
            { pct: false, tol: 1e-4, wrongs: [['r2-algebra-mixup', sse / sst, 'Tính SSE/SST (tỷ phần chưa giải thích)', `${num(sse / sst, 4)} là tỷ lệ PHẦN DƯ chưa giải thích; R² = 1 − SSE/SST = ${num(r2, 4)}.`]] }),
          numQ('s2', 'K', 'Phương sai phần dư ước lượng s² = SSE / (n − 2) bằng bao nhiêu?', s2, 'r4', 'Hồi quy đơn ước lượng 2 tham số (a, b) nên bậc tự do là n − 2.',
            [`SSE = ${sse}, n = ${n} ⇒ df = ${n - 2}.`, 'Hàng s².', `${sse}/${n - 2} = ${num(s2, 3)}.`, 'Chia đúng (n − 2) giúp s² không chệch cho σ².', 'Đừng chia nhầm cho n hay n − 1!', 'Phương sai dư s² đo độ phân tán tự nhiên quanh đường hồi quy.'],
            { tol: 1e-3, wrongs: [['wrong-df-s2', sse / n, 'Chia cho n', 'Đã ước lượng 2 tham số a, b từ dữ liệu nên mất 2 bậc tự do: chia (n − 2)!'], ['wrong-df-s2', sse / (n - 1), 'Chia cho n − 1', 'Một trung bình mới chia n − 1; hồi quy đơn chia n − 2!']] })
        ]
      };
    }
  },
  {
    id: '8.3-S1-b', level: 'S1', context: 'đồ thị phần dư cong hình chữ U dù R² = 0,88 rất cao', structure: 'u-curve-high-r2', skills: ['r2-proves-linear', 'miss-funnel-curve'],
    sample: { r2: 0.88 },
    draw: drawFrom({ r2: [0.85, 0.88, 0.92] }),
    valid: () => true,
    build: ({ r2 }) => ({
      prompt: `${DATA}Một mô hình đường thẳng đạt R² = ${num(r2, 2)}, nhưng khi vẽ đồ thị phần dư eᵢ theo x thấy rõ hình chữ U (dương ở hai đầu, âm sâu ở giữa).`,
      fig: B([['R² trên mẫu', num(r2, 2), true], ['Phần dư eᵢ theo x', 0.25]]),
      steps: [
        numQ('sseFrac', 'K', `Với R² = ${num(r2, 2)}, tỷ phần phương sai chưa giải thích (SSE/SST = 1 − R²) bằng bao nhiêu?`, 1 - r2, '0', 'Lấy 1 trừ R².', [`R² = ${num(r2, 2)}.`, 'Cột đầu.', `1 − ${num(r2, 2)} = ${num(1 - r2, 2)}.`, 'Phần còn sót chưa nói gì về hình dạng.', 'Xem đồ thị phần dư ở bước sau.'], { pct: false, tol: 1e-3, wrongs: [['r2-algebra-mixup', r2, 'Lấy luôn R²', 'Chưa giải thích là 1 − R².']] }),
        pickQ('diag', 'C', 'Đồ thị phần dư hình chữ U báo hiệu điều gì dù R² = ' + num(r2, 2) + '?', [
          ['Quan hệ thực tế là PHI TUYẾN (cong); mô hình đường thẳng đang bỏ sót cấu trúc cong và sẽ sai nặng khi dự đoán', null, 'Chuẩn xác: R² cao không bảo đảm mô hình đúng dạng hàm!'],
          ['Mô hình rất tốt rồi vì R² > 0,8 là đủ tin mọi trường hợp', 'r2-proves-linear', 'Ví dụ Anscombe II hay hàm tăng đơn điệu cong đều cho R² ≈ 0,85–0,95 dù là đường cong!'],
          ['Chỉ cần nhân R² với 100 là ra xác suất mô hình đúng', 'r2-proves-linear', 'R² hoàn toàn không phải xác suất đúng hay độ chính xác dự báo!']
        ], '0 1', 'Nhìn hình dạng có quy luật của phần dư thay vì chỉ nhìn con số R².',
        [`R² = ${num(r2, 2)} nhưng phần dư có quy luật chữ U.`, 'Cả biểu đồ.', 'Nếu đường thẳng phù hợp, phần dư phải tản ngẫu nhiên quanh 0 không mẫu hình.', 'Hình chữ U chứng tỏ còn thành phần x² chưa được đưa vào mô hình.', 'Thêm số hạng bậc 2 hoặc biến đổi phù hợp sẽ khử mẫu chữ U này.', 'Kiểm lại dấu hiệu chữ U.', 'Luôn đọc đồ thị phần dư trước khi chốt bất kỳ mô hình hồi quy nào.'])
      ]
    })
  },
  {
    id: '8.3-S1-c', level: 'S1', context: 'đọc phần dư hình phễu (phương sai sai số tăng dần theo x)', structure: 'funnel-heteroscedastic', skills: ['miss-funnel-curve', 'wrong-df-s2'],
    sample: { spreadLow: 1, spreadHigh: 8 },
    draw: drawFrom({ spreadLow: [1], spreadHigh: [6, 8, 10] }),
    valid: () => true,
    build: ({ spreadHigh }) => ({
      prompt: `${DATA}Trên đồ thị phần dư theo x: tại x nhỏ, |eᵢ| dao động hẹp quanh ±1; tại x lớn, |eᵢ| bung rộng thành hình PHỄU lên tới ±${spreadHigh}.`,
      fig: F([['x nhỏ (1–2)', 'Phần dư chụm hẹp ±1'], ['x lớn (5–6)', `Phần dư bung rộng hình PHỄU ±${spreadHigh}`]]),
      steps: [
        numQ('ratio', 'K', 'Biên độ dao động phần dư ở x lớn đang rộng gấp mấy lần ở x nhỏ?', spreadHigh, '1', 'Chia độ rộng ± cuối cho ±1 ban đầu.',
          [`±${spreadHigh} so với ±1.`, 'Ô hai.', 'Tỷ số biên độ = cao / thấp.', `Gấp ${spreadHigh} lần.`, 'Rõ ràng độ tản tăng theo x!'],
          { wrongs: [['miss-funnel-curve', 1, 'Coi như phương sai đồng đều = 1', 'Độ tản loe rộng gấp nhiều lần cho thấy vi phạm giả định đồng phương sai!']] }),
        pickQ('problem', 'T', 'Hình phễu này ảnh hưởng gì tới suy luận hồi quy (SE, KTC, dải dự đoán)?', [
          ['Vi phạm giả định cùng phương sai (heteroscedasticity): công thức SE(b) và dải PI cố định một s² duy nhất bị sai lệch độ tin cậy theo từng vùng x', null, 'Đúng: dùng một s chung sẽ quá rộng ở x nhỏ và quá chật (thiếu an toàn) ở x lớn!'],
          ['Không ảnh hưởng gì miễn là đường OLS vẫn có Σeᵢ = 0', 'miss-funnel-curve', 'Σeᵢ = 0 luôn đúng với OLS, nhưng giả định phương sai sai số σ² hằng số cho suy luận và PI đã bị phá vỡ!'],
          ['Chỉ cần đổi công thức s² sang chia n thay vì n − 2 là hết hình phễu', 'wrong-df-s2', 'Hình phễu là bản chất độ nhiễu thay đổi theo x, cần biến đổi y (như log y) hoặc SE vững (robust SE).']
        ], '0 1', 'Xét xem một con số độ lệch chuẩn s chung có đại diện cho cả vùng ±1 và vùng ±' + spreadHigh + ' không.',
        ['Một giá trị s không thể vừa bằng 1 vừa bằng ' + spreadHigh + '.', 'Hai ô.', 'Ở vùng x lớn, khoảng dự đoán tính theo s chung sẽ quá hẹp, dễ vượt biên thực tế.', 'Lấy log y hay bình phương trọng số giúp ổn định phương sai.', 'Suy luận chuẩn cần phần dư tản đều chiều đứng dọc trục x.', 'Kiểm lại dấu hiệu phễu.', 'Nhận diện hình phễu giúp tránh tin mù quáng vào KTC và p-value mặc định.'])
      ]
    })
  },
  {
    id: '8.3-S2-a', level: 'S2', context: 'R² trên dữ liệu kiểm tra mới (out-of-sample) có thể ÂM', structure: 'oos-negative-r2', skills: ['r2-proves-linear', 'r2-algebra-mixup'],
    sample: { sstNew: 10, sseNew: 14 },
    draw: drawFrom({ sstNew: [10, 20], sseNew: [14, 28] }),
    valid: ({ sstNew, sseNew }) => sseNew > sstNew && apart([1 - sseNew / sstNew, sseNew / sstNew], 0.1),
    build: ({ sstNew, sseNew }) => {
      const r2New = 1 - sseNew / sstNew;
      return {
        prompt: `${DATA}Đường khớp trên tập cũ đạt R² = 0,90. Đem áp dụng vào tập dữ liệu mới thấy SST_mới = ${sstNew} nhưng đường cũ dự đoán lệch nặng cho SSE_mới = ${sseNew}. Tính R² trên tập mới.`,
        fig: F([['Tập mới SST', String(sstNew)], ['Tập mới SSE', String(sseNew)], ['R²_mới = 1 − SSE/SST', `=${num(r2New, 2)}`]]),
        steps: [
          numQ('r2', 'K', 'Giá trị R² = 1 − SSE/SST trên tập dữ liệu mới bằng bao nhiêu (nhận cả dấu âm)?', r2New, '2', 'Cứ tính đúng 1 − SSE_mới/SST_mới.',
            [`SST = ${sstNew}, SSE = ${sseNew}.`, 'Ô ba.', 'R² = 1 − SSE/SST.', `1 − ${sseNew}/${sstNew} = ${num(r2New, 2)}.`, 'Âm nghĩa là đường dự đoán còn tệ hơn cả đoán bừa trung bình ȳ_mới!'],
            { pct: false, tol: 1e-3, wrongs: [['r2-proves-linear', 0, 'Ép bằng 0 vì tưởng R² không bao giờ âm', 'Trên tập huấn luyện OLS thì R² ∈ [0; 1]; nhưng trên tập dữ liệu MỚI hoàn toàn có thể R² < 0!'], ['r2-algebra-mixup', sseNew / sstNew, 'Tính SSE/SST', 'Phải tính 1 − SSE/SST.']] }),
          pickQ('lesson', 'C', 'Tại sao R²_mới < 0 được dù R²_huấn luyện đạt 0,90?', [
            ['Vì mô hình quá khớp hoặc quy luật ở tập mới đã đổi: dự báo theo đường cũ tệ hơn dùng thẳng trung bình ȳ_mới', null, 'Đúng: R² tập huấn luyện không bảo đảm hiệu năng ngoài mẫu!'],
            ['Vì lỗi chia nhầm n − 2 thành n', 'wrong-df-s2', 'Công thức R² dùng trực tiếp tổng SSE/SST không liên quan df.'],
            ['Vì R² luôn bằng tỷ lệ % đoán trúng', 'r2-proves-linear', 'R² KHÔNG phải % đoán trúng!']
          ], '0 2', 'So sánh SSE của mô hình cũ với SST (dự đoán đơn giản bằng ȳ).',
          ['SSE_mới > SST_mới ⇒ SSE/SST > 1.', 'Ba ô.', '1 − SSE/SST < 0.', 'Luôn kiểm định chéo hoặc đánh giá trên tập test độc lập.', 'Đây là nền tảng của đánh giá mô hình ML hiện đại.', 'Kiểm lại dấu trừ.', 'Đừng bao giờ khoe chỉ số R² trong mẫu mà bỏ quên kiểm thử ngoài mẫu.'])
        ]
      };
    }
  },
  {
    id: '8.3-S2-b', level: 'S2', context: 'chẩn đoán từ bảng số tính lại toàn bộ R², s² và trường hợp suy biến y = hằng số', structure: 'diagnostics-y-constant-edge', skills: ['r2-algebra-mixup', 'wrong-df-s2'],
    sample: { sse: 0.8, sst: 8, n: 4 },
    draw: drawFrom({ sse: [0.8, 1.6], sst: [8, 16], n: [4, 6] }),
    valid: ({ sse, sst, n }) => apart([1 - sse / sst, sse / sst, sse / (n - 2), sse / n], 0.05),
    build: ({ sse, sst, n }) => {
      const r2 = 1 - sse / sst; const s2 = sse / (n - 2);
      return {
        prompt: `${DATA}Một đường hồi quy được khớp trên n = ${n} điểm, có SST = ${num(sst, 1)}, SSE = ${num(sse, 1)}. Tính R² và phương sai sai số s².`,
        fig: T(['Chỉ số', 'Giá trị'], [['SST', num(sst, 1)], ['SSE', num(sse, 1)], ['R²', `=${num(r2, 4)}`], ['s²', `=${num(s2, 3)}`]]),
        steps: [
          numQ('r2', 'K', 'R² bằng bao nhiêu?', r2, 'r2', '1 − SSE/SST.',
            [`1 − ${num(sse, 1)}/${num(sst, 1)}.`, 'Hàng R².', `${num(r2, 4)}.`, 'Gần 1 trên bộ số nhỏ này.', 'Và nhớ khi mọi y bằng nhau (SST = 0) thì R² vô định!'],
            { pct: false, tol: 1e-4, wrongs: [['r2-algebra-mixup', sse / sst, 'Lấy SSE/SST', 'R² = 1 − SSE/SST.']] }),
          numQ('s2', 'K', 'Phương sai phần dư s² = SSE/(n − 2) bằng bao nhiêu?', s2, 'r3', 'Chia SSE cho n − 2.',
            [`${num(sse, 1)}/(${n} − 2).`, 'Hàng s².', `${num(s2, 3)}.`, 'Căn bậc hai √s² = s dùng trực tiếp cho SE(b) và dải PI.', 'Nếu có một điểm ngoại lai lớn, s² phình to ngay.', 'Cả R² lẫn s² đều chỉ tin cậy sau khi đã kiểm tra phần dư.'],
            { tol: 1e-3, wrongs: [['wrong-df-s2', sse / n, 'Chia cho n', 'Hồi quy đơn chia n − 2.']] })
        ]
      };
    }
  },
  {
    id: '8.3-S2-c', level: 'S2', context: 'một điểm ngoại lai đơn lẻ tạo phần dư khổng lồ làm giảm R² và làm hỏng đường OLS', structure: 'outlier-residual-flag', skills: ['miss-funnel-curve', 'r2-proves-linear'],
    sample: { sseWithout: 0, sseWith: 32, n: 5 },
    draw: drawFrom({ sseWith: [30, 32], n: [5] }),
    valid: ({ sseWith, n }) => apart([sseWith / (n - 2), sseWith / n], 0.5),
    build: ({ sseWith, n }) => {
      const s2 = sseWith / (n - 2);
      return {
        prompt: `${DATA}Bốn điểm (1;2), (2;3), (3;4), (4;5) nằm thẳng tắp, nhưng điểm thứ 5 là (5; 14) kéo lệch cả đường OLS khiến SSE = ${sseWith} (n = ${n}). Tính s² và xử lý ngoại lai.`,
        fig: F([['4 điểm đầu', 'Nằm gần thẳng hàng'], ['Điểm thứ 5 (5; 14)', `Ngoại lai rõ rệt · SSE = ${sseWith}`], ['s² = SSE/(n−2)', `=${num(s2, 3)}`]]),
        steps: [
          numQ('s2', 'K', 'Phương sai dư s² = SSE/(n − 2) vọt lên bao nhiêu?', s2, '2', 'Chia SSE cho n − 2 = 3.',
            [`SSE = ${sseWith}, n = ${n}.`, 'Ô cuối.', 's² = SSE/(n − 2).', `${sseWith}/(${n} − 2) = ${num(s2, 3)}.`, 'Nhiễu đo tăng vọt chỉ vì 1 điểm ngoại lai!'],
            { tol: 1e-2, wrongs: [['wrong-df-s2', sseWith / n, 'Chia cho n = 5', 'Bậc tự do là n − 2 = 3.']] }),
          pickQ('handle', 'T', 'Cách xử lý ĐÚNG với điểm ngoại lai (5; 14) trên đồ thị phần dư là gì?', [
            ['Kiểm tra lại nguồn dữ liệu xem là lỗi ghi chép hay biến cố có thật, báo cáo kết quả cả KHI CÓ và KHI KHÔNG có điểm đó', null, 'Chuẩn mực khoa học: tuyệt đối không âm thầm xóa điểm ngoại lai mà không kiểm chứng và minh bạch!'],
            ['Xóa lặng lẽ điểm (5; 14) để báo cáo R² = 1,00 cho đẹp', 'miss-funnel-curve', 'Lặng lẽ xóa dữ liệu làm đẹp R² là thao túng kết quả nghiên cứu!'],
            ['Nếu vẫn giữ nguyên mà R² đạt 0,68 là mô hình không bị ảnh hưởng gì', 'r2-proves-linear', 'Điểm này đang kéo hẳn độ dốc sai lệch cho cả 4 điểm bình thường!']
          ], '1', 'Quy trình điều tra và minh bạch hóa điểm ngoại lai.',
          ['Một điểm lệch làm hỏng độ dốc và s².', 'Ô giữa.', 'Có khi chính điểm ngoại lai mới là phát hiện quan trọng (như lỗ hổng/gian lận)!', 'Nếu xác minh nhầm số (nhập 14 thay vì 6), ghi chú lý do sửa; nếu thật, thử hồi quy vững hoặc báo song song.', 'Minh bạch luôn thắng điểm số đẹp giả tạo.', 'Kiểm lại nguyên tắc ngoại lai.', 'Đồ thị phần dư giúp phát hiện ngay những điểm bất thường cần điều tra.'])
        ]
      };
    }
  },
  {
    id: '8.3-S3-a', level: 'S3', context: 'chuyển giao chẩn đoán mô hình giá nhà theo diện tích có hình phễu', structure: 'housing-funnel-residual', skills: ['miss-funnel-curve', 'r2-proves-linear'], transfer: true,
    sample: { r2: 0.84 },
    draw: drawFrom({ r2: [0.84, 0.88] }),
    valid: () => true,
    build: ({ r2 }) => ({
      prompt: `${DATA}Dự đoán giá nhà (tỷ) theo diện tích (m²) cho R² = ${num(r2, 2)}, nhưng nhà nhỏ dao động ±0,2 tỷ còn biệt thự rộng dao động ±4 tỷ (đồ thị phần dư loe hình phễu).`,
      fig: F([['R² tổng thể', num(r2, 2)], ['Phần dư nhà nhỏ', '±0,2 tỷ'], ['Phần dư biệt thự lớn', '±4,0 tỷ (hình phễu)']]),
      steps: [
        numQ('mult', 'K', 'Biên độ dao động của biệt thự (±4,0 tỷ) lớn gấp mấy lần nhà nhỏ (±0,2 tỷ)?', 20, '2', '4,0 / 0,2.',
          ['4,0 / 0,2.', 'Ô cuối.', 'Chênh lệch quy mô rõ rệt.', 'Cho thấy mức độ vi phạm đồng phương sai rất rõ.', 'Không thể dùng chung một độ lệch chuẩn dự đoán!'],
          { wrongs: [['miss-funnel-curve', 3.8, 'Lấy hiệu 4,0 − 0,2', 'Đề hỏi GẤP MẤY LẦN (phép chia).']] }),
        pickQ('diag', 'C', 'Điều gì xảy ra nếu ta dùng chung một dải dự đoán ±0,8 tỷ dựa trên s cố định cho cả nhà nhỏ và biệt thự?', [
          ['Quá lỏng ở nhà nhỏ và quá chật (bị hớ nặng) ở biệt thự vì vi phạm đồng phương sai hình phễu', null, 'Đúng: sai lệch độ biến thiên theo quy mô tài sản rất phổ biến trong kinh tế!'],
          ['Hoàn toàn chính xác vì R² = ' + num(r2, 2) + ' đã bảo chứng sai số giống nhau mọi diện tích', 'r2-proves-linear', 'R² chỉ là chỉ số trung bình gộp, không đo sự phình to của sai số ở vùng diện tích lớn!'],
          ['Hình phễu chứng tỏ phần dư không có tổng bằng 0', 'miss-funnel-curve', 'Tổng phần dư vẫn bằng 0, chỉ phương sai tăng theo x thôi.']
        ], '1 2', 'So độ biến thiên thực tế của nhà nhỏ và biệt thự với một biên chung.',
        ['Biên độ ở nhà lớn rộng gấp bội nhà nhỏ.', 'Hai ô dưới.', 'Mô hình log(giá) thường làm phần trăm sai số đồng đều hơn là tiền tuyệt đối.', 'Hoặc dùng sai số chuẩn vững / hồi quy trọng số.', 'Không đánh đồng độ tin cậy của dự báo ở hai đầu miền.', 'Kiểm lại khái niệm đồng phương sai.', 'Nhận ra hình phễu gợi ý ngay chuyển thang tỷ lệ hoặc biến đổi log.'])
      ]
    })
  },
  {
    id: '8.3-S3-b', level: 'S3', context: 'chuyển giao mô hình học máy bị overfitting với R²_train = 0,95 và R²_test âm', structure: 'ml-overfit-r2', skills: ['r2-proves-linear', 'r2-algebra-mixup', 'miss-funnel-curve'], transfer: true,
    sample: { sstTest: 50, sseTest: 65 },
    draw: drawFrom({ sstTest: [50], sseTest: [65, 75] }),
    valid: ({ sstTest, sseTest }) => apart([1 - sseTest / sstTest, sseTest / sstTest], 0.2),
    build: ({ sstTest, sseTest }) => {
      const r2Test = 1 - sseTest / sstTest;
      return {
        prompt: `${DATA}Mô hình hồi quy báo R² trên tập train = 0,95. Đưa ra tập kiểm thử thực tế thấy SST_test = ${sstTest}, SSE_test = ${sseTest}.`,
        fig: T(['Tập dữ liệu', 'SST', 'SSE', 'R²'], [['Train', '—', '—', '0,95'], ['Test độc lập', String(sstTest), String(sseTest), `=${num(r2Test, 2)}`]]),
        steps: [
          numQ('r2test', 'K', 'R² trên tập test bằng bao nhiêu?', r2Test, 'r1', '1 − SSE_test / SST_test.',
            [`SST = ${sstTest}, SSE = ${sseTest}.`, 'Hàng Test.', 'R² = 1 − SSE/SST.', `1 − ${sseTest}/${sstTest} = ${num(r2Test, 2)}.`, 'Âm rõ rệt dù train rất cao!'],
            { pct: false, tol: 1e-3, wrongs: [['r2-algebra-mixup', sseTest / sstTest, 'Lấy SSE/SST', 'R² = 1 − SSE/SST.'], ['r2-proves-linear', 0.95, 'Báo luôn R² train', 'Phải đánh giá hiệu năng trên tập test độc lập!']] }),
          pickQ('verdict', 'T', 'Nhận xét nào đúng khi một sinh viên tự hào "mô hình đạt R² = 0,95 nên có thể tin 95% độ chính xác"?', [
            ['Sai hai lần: R² trên train không phải % chính xác, và R² âm trên test chứng tỏ mô hình đang dự báo tệ hơn cả đoán trung bình', null, 'Đúng bản chất kiểm định mô hình thực tế!'],
            ['Chỉ cần xóa vài ca khó trong tập test để R²_test dương lại là ổn', 'miss-funnel-curve', 'Xóa điểm khó trên tập test là gian lận đánh giá!'],
            ['Vì R²_test không bao giờ âm được nên chắc chắn sai phép chia', 'r2-proves-linear', 'R² ngoài mẫu hoàn toàn có thể âm bất cứ khi nào SSE_test > SST_test.']
          ], 'r0 r1', 'Đối chiếu hai hàng Train vs Test.',
          ['Train 0,95; Test âm.', 'Cả bảng.', 'Trong dự án thật, phải tách tập kiểm thử hoặc kiểm định chéo.', 'Tránh overfitting và hiểu đúng ý nghĩa R².', 'Một mô hình tốt phải tổng quát hóa sang dữ liệu chưa thấy.', 'Kiểm lại dấu trừ.', 'R² ngoài mẫu cứu ta khỏi ảo tưởng độ khớp hoàn hảo.'])
        ]
      };
    }
  },
  {
    id: '8.3-S3-c', level: 'S3', context: 'chuyển giao phân tích phương sai dư ở thử nghiệm năng suất cây trồng (df = n − 2)', structure: 'agronomy-s2-check', skills: ['wrong-df-s2', 'r2-algebra-mixup'], transfer: true,
    sample: { sse: 24, sst: 120, n: 10 },
    draw: drawFrom({ sse: [24, 30], sst: [120, 150], n: [8, 10] }),
    valid: ({ sse, sst, n }) => apart([1 - sse / sst, sse / sst, sse / (n - 2), sse / (n - 1), sse / n], 0.05),
    build: ({ sse, sst, n }) => {
      const r2 = 1 - sse / sst; const s2 = sse / (n - 2);
      return {
        prompt: `${DATA}Thử nghiệm ${n} thửa ruộng đo năng suất theo lượng phân bón: SST = ${sst}, SSE = ${sse}. Tính R² và ước lượng phương sai nhiễu s².`,
        fig: T(['Hạng mục', 'Giá trị'], [['n', String(n)], ['SST', String(sst)], ['SSE', String(sse)], ['R²', `=${num(r2, 3)}`], ['s²', `=${num(s2, 3)}`]]),
        steps: [
          numQ('r2', 'K', 'R² = 1 − SSE/SST bằng bao nhiêu?', r2, 'r3', '1 − SSE/SST.',
            [`SSE = ${sse}, SST = ${sst}.`, 'Hàng R².', 'R² = 1 − SSE/SST.', `1 − ${sse}/${sst} = ${num(r2, 3)}.`, 'Giải thích được phần lớn biến thiên năng suất trên mẫu.'],
            { pct: false, tol: 1e-3, wrongs: [['r2-algebra-mixup', sse / sst, 'Tính nhầm SSE/SST', 'R² = 1 − SSE/SST.']] }),
          numQ('s2', 'K', 'Phương sai phần dư s² = SSE/(n − 2) bằng bao nhiêu?', s2, 'r4', 'Mẫu số của s² là n − 2.',
            [`SSE = ${sse}, df = ${n - 2}.`, 'Hàng s².', 's² = SSE/(n − 2).', `${sse}/(${n} − 2) = ${num(s2, 3)}.`, 'Lấy căn √s² cho sai số chuẩn của phần dư s.', 'Giá trị s² tin cậy nhất khi biểu đồ phần dư phẳng và không ngoại lai.'],
            { tol: 1e-3, wrongs: [['wrong-df-s2', sse / (n - 1), 'Chia cho n − 1', 'Hồi quy đơn chia n − 2!'], ['wrong-df-s2', sse / n, 'Chia cho n', 'Không chia n.']] })
        ]
      };
    }
  },
  {
    id: '8.3-F-a', level: 'F', context: 'nền tảng tính R² = 1 − SSE/SST', structure: 'foundation-r2-calc', skills: ['r2-algebra-mixup', 'unsure'],
    sample: { sst: 100, sse: 25 },
    draw: drawFrom({ sst: [100], sse: [20, 25, 40] }),
    valid: ({ sst, sse }) => sse / sst !== 1 - sse / sst,
    build: ({ sst, sse }) => ({
      prompt: `${DATA}Biết SST = ${sst} và SSE = ${sse}. Tính R².`,
      fig: F([['SST', String(sst)], ['SSE', String(sse)], ['R² = 1 − SSE/SST', `=${num(1 - sse / sst, 2)}`]]),
      steps: [numQ('r2', 'K', 'R² bằng bao nhiêu?', 1 - sse / sst, '2', 'Lấy 1 trừ SSE/SST.', [`1 − ${sse}/${sst}.`, 'Ô cuối.', `${num(1 - sse / sst, 2)}.`, 'Nằm trong [0; 1] trên tập mẫu khớp OLS.', 'Là tỷ phần đã giải thích SSR/SST.', 'Chỉ số R² luôn đi kèm đánh giá đồ thị phần dư.'], { pct: false, tol: 1e-3, wrongs: [['r2-algebra-mixup', sse / sst, 'Lấy luôn SSE/SST', 'R² = 1 − SSE/SST!']] })]
    })
  },
  {
    id: '8.3-F-b', level: 'F', context: 'nền tảng tính s² = SSE / (n − 2)', structure: 'foundation-s2-df', skills: ['wrong-df-s2', 'unsure'],
    sample: { sse: 18, n: 8 },
    draw: drawFrom({ sse: [18, 24], n: [8, 10] }),
    valid: ({ sse, n }) => apart([sse / (n - 2), sse / n, sse / (n - 1)], 0.1),
    build: ({ sse, n }) => ({
      prompt: `${DATA}Hồi quy tuyến tính đơn trên n = ${n} điểm cho SSE = ${sse}. Tính phương sai phần dư s².`,
      fig: F([['n (bậc tự do n−2)', `${n} → ${n - 2}`], ['SSE', String(sse)], ['s² = SSE/(n−2)', `=${num(sse / (n - 2), 3)}`]]),
      steps: [numQ('s2', 'K', 's² bằng bao nhiêu?', sse / (n - 2), '2', 'Chia SSE cho n − 2.', [`${sse}/(${n} − 2).`, 'Ô cuối.', `${num(sse / (n - 2), 3)}.`, 'Trừ 2 do ước lượng a và b.', 'Dùng tính SE(b) và dải PI.', 'Chia đúng df = n − 2 bảo đảm ước lượng không chệch.'], { tol: 1e-3, wrongs: [['wrong-df-s2', sse / n, 'Chia cho n', 'Phải chia n − 2!']] })]
    })
  },
  {
    id: '8.3-F-c', level: 'F', context: 'nền tảng đọc mẫu hình đồ thị phần dư lý tưởng vs bất thường', structure: 'foundation-residual-pattern', skills: ['miss-funnel-curve', 'unsure'],
    sample: { kind: 1, n: 10 },
    draw: drawFrom({ kind: [1, 2], n: [10, 14] }),
    valid: () => true,
    build: ({ kind, n = 10 }) => ({
      prompt: `${DATA}Trên n = ${n} điểm, đồ thị phần dư theo x cho thấy ${kind === 1 ? 'đám điểm tản ngẫu nhiên đều hai phía trục 0' : 'đám điểm cong rõ hình chữ U'}. Mô hình đường thẳng ổn chưa?`,
      fig: F([['Mẫu phần dư (n = ' + n + ')', kind === 1 ? 'Tản đều không quy luật' : 'Cong chữ U rõ'], ['Đánh giá đường thẳng', kind === 1 ? 'Hợp lý về mặt dạng hàm' : 'Chưa đủ — bỏ sót thành phần phi tuyến']]),
      steps: [
        numQ('df', 'K', 'Bậc tự do df của phương sai phần dư s² trên n = ' + n + ' là bao nhiêu?', n - 2, '0', 'Hồi quy đơn trừ 2.', [`n = ${n}.`, 'Ô đầu.', `${n} − 2 = ${n - 2}.`, 'Dùng khi tính s² = SSE/df.', 'Chẩn đoán biểu đồ phần dư ở bước kế.'], { wrongs: [['wrong-df-s2', n - 1, 'Trừ 1', 'Hồi quy đơn trừ 2 ⇒ df = n − 2.']] }),
        pickQ('ok', 'C', 'Kết luận chẩn đoán nào đúng?',
        kind === 1
          ? [['Ổn về dạng tuyến tính và đồng phương sai (vẫn kiểm thêm ngoại lai/nhân quả)', null, 'Đúng: phần dư nhiễu trắng không quy luật là tín hiệu tốt.'], ['Phải uốn cong chữ U mới là đường thẳng đúng', 'miss-funnel-curve', 'Phần dư còn chữ U chứng tỏ đường thẳng đang sai!'], ['Không nhìn được gì từ phần dư', 'r2-proves-linear', 'Đồ thị phần dư là công cụ chẩn đoán số 1!']]
          : [['Đường thẳng chưa đạt vì còn quy luật phi tuyến trong phần dư', null, 'Đúng: phải thêm bậc hai hoặc biến đổi hàm!'], ['Ổn hoàn toàn miễn R² cao', 'r2-proves-linear', 'Dạng chữ U phá vỡ giả định tuyến tính dù R² cao!'], ['Cứ chia lại s² cho n là hết cong', 'wrong-df-s2', 'Đổi mẫu số s² không sửa được độ cong của dữ liệu.']],
        '1', 'Nhớ mục tiêu đồ thị phần dư: chỉ toàn nhiễu ngẫu nhiên đều quanh 0.',
        ['Quan sát mẫu hình dọc trục x.', 'Ô hai.', 'Không mẫu hình = đạt; có chữ U hay phễu = còn vấn đề.', 'Chẩn đoán đồ thị luôn bổ trợ số R².', 'Đừng bỏ qua biểu đồ.', 'Kiểm lại dấu hiệu.', 'Đọc nhanh đồ thị phần dư là kỹ năng thiết yếu của mô hình hóa dữ liệu.'])]
    })
  }
];

export default templates;

export const contrasts = {
  'r2-proves-linear': {
    title: 'R² trên mẫu khớp vs Hình dạng thực tế & Dữ liệu mới', cases: [
      { name: 'Cong chữ U cho R² = 0,88', fig: F([['Nhìn số R² tưởng khớp tốt', 'Đồ thị phần dư vạch trần lỗi phi tuyến!']]), hl: '0', text: 'R² cao không bảo đảm dạng tuyến tính đúng.' },
      { name: 'Áp ra tập kiểm thử mới', fig: F([['Nếu SSE_mới > SST_mới ⇒ R² < 0', 'Tệ hơn cả đoán trung bình ȳ']]), hl: '0', text: 'R² không phải xác suất hay độ chính xác.' }],
    ask: 'Bạn đã soi đồ thị phần dư và tập kiểm thử ngoài mẫu thay vì chỉ nhìn R² chưa?'
  },
  'r2-algebra-mixup': {
    title: 'R² = 1 − SSE/SST = SSR/SST (không nhầm sang SSE/SST)', cases: [
      { name: 'SSR (đã giải thích)', fig: F([['R² = SSR/SST = 1 − SSE/SST', 'Tỷ phần biến thiên được mô hình giải thích']]), hl: '0', text: 'Càng ít phần dư SSE, R² càng gần 1.' },
      { name: 'SSE/SST (chưa giải thích)', fig: F([['Phần nhiễu còn sót lại', 'Cộng với R² đúng bằng 1']]), hl: '0', text: 'Đừng lấy tỷ phần sai số làm R².' }],
    ask: 'Bạn đang tính phần ĐƯỢC giải thích (1 − SSE/SST) hay phần CÒN LẠI (SSE/SST)?'
  },
  'wrong-df-s2': {
    title: 'Phương sai phần dư s² = SSE / (n − 2)', cases: [
      { name: 'Đúng cho hồi quy đơn', fig: F([['Ước lượng 2 hệ số (a, b)', 'Chia SSE cho df = n − 2']]), hl: '0', text: 'Cho ước lượng không chệch của σ².' },
      { name: 'Chia nhầm n hoặc n − 1', fig: F([['Đánh giá thấp nhiễu nền s²', 'Kéo hẹp oan SE(b) và dải PI']]), hl: '0', text: 'Nhớ trừ 2 tham số.' }],
    ask: 'Mẫu số của s² đã trừ đúng 2 bậc tự do (n − 2) chưa?'
  },
  'miss-funnel-curve': {
    title: 'Đồ thị phần dư đạt chuẩn vs Chữ U / Phễu / Ngoại lai', cases: [
      { name: 'Phần dư tản ngẫu nhiên quanh 0', fig: F([['Không mẫu hình theo x', 'Đạt điều kiện tuyến tính & đồng phương sai']]), hl: '0', text: 'Dữ liệu sạch giả định.' },
      { name: 'Chữ U hoặc Hình phễu', fig: F([['Chữ U → thiếu số hạng cong', 'Hình phễu → sai số phình theo x (±0,2 → ±4)']]), hl: '0', text: 'Phải chỉnh dạng hàm hoặc biến đổi log.' }],
    ask: 'Đồ thị phần dư đang nhiễu trắng ngẫu nhiên hay lộ dạng chữ U, hình phễu hoặc ngoại lai?'
  }
};
contrasts.default = contrasts['r2-proves-linear'];
