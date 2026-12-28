/** Bài 8.1 · Đồ thị phân tán & dự đoán hồi quy: đường OLS, phần dư đứng, nội suy vs ngoại suy, điểm đòn bẩy và nhân quả. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { F, P, T } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'extrapolation-blind': { dim: 'T', label: 'Tự tin dự đoán (ngoại suy) xa ngoài miền dữ liệu [x_min; x_max] mà không cảnh báo' },
  'r-equals-causation': { dim: 'C', label: 'Đồng nhất tương quan r ≠ 0 hoặc đường thẳng khớp với quan hệ nhân quả x gây ra y' },
  'swap-x-y': { dim: 'K', label: 'Nhầm công thức phần dư e = ŷ − y (ngược dấu) hoặc thay nhầm y vào vị trí x' },
  'leverage-outlier-miss': { dim: 'C', label: 'Khớp đường thẳng máy móc cho dữ liệu cong chữ U hoặc bỏ sót điểm ngoại lai đòn bẩy' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '8.1-S1-a', level: 'S1', context: 'tính giá trị dự đoán ŷ(x₀), phần dư và nhận diện nội suy/ngoại suy', structure: 'predict-and-domain', skills: ['extrapolation-blind', 'swap-x-y'],
    sample: { a: 2, b: 3, x0: 4, d: 2 },
    draw: drawFrom({ a: [2, 5], b: [3, 4], x0: [4, 5], d: [2, 3] }),
    valid: ({ a, b, x0, d }) => {
      const yhat = a + b * x0; const yObs = yhat + d;
      return apart([yhat, d, -d, (yObs - a) / b], 0.5);
    },
    build: ({ a, b, x0, d = 2 }) => {
      const yhat = a + b * x0; const yObs = yhat + d;
      return {
        prompt: `${DATA}Trên miền quan sát x ∈ [1; 8], đường hồi quy là ŷ = ${a} + ${b}x. Tại x₀ = ${x0}, giá trị thực đo là y = ${yObs}.`,
        fig: P([[1, a + b], [x0, yObs], [8, a + 8 * b]], [[a, b, `ŷ = ${a} + ${b}x`]], { x: 'x (miền [1; 8])', y: 'y' }),
        steps: [
          numQ('yhat', 'K', `Tính giá trị dự đoán trên đường hồi quy ŷ(${x0}).`, yhat, 'l0', 'Thay x₀ vào phương trình ŷ = a + bx.',
            [`a = ${a}, b = ${b}, x₀ = ${x0}.`, 'Đường hồi quy.', `${a} + ${b}×${x0}.`, `= ${yhat}.`, 'Đó là độ cao của đường thẳng tại x₀.'],
            { wrongs: [['swap-x-y', a + b * yObs, 'Thay y thực đo vào chỗ x', 'x₀ là giá trị trục hoành (biến dự đoán), không phải y!']] }),
          numQ('resid', 'K', 'Tính phần dư e = y − ŷ tại điểm vừa đo.', d, 'e1', 'Phần dư lấy QUAN SÁT trừ DỰ ĐOÁN (y − ŷ).',
            [`y = ${yObs}, ŷ = ${yhat}.`, 'Đoạn đứng tại điểm thứ hai.', `e = ${yObs} − ${yhat}.`, `= ${d}.`, 'Điểm nằm phía trên đường nên phần dư dương.'],
            { wrongs: [['swap-x-y', -d, 'Lấy ngược ŷ − y', 'Quy ước chuẩn: e = thực tế y − dự đoán ŷ; điểm nằm trên đường thì e > 0.']] }),
          pickQ('domain', 'T', `Dự đoán ŷ(${x0}) thuộc loại nào trên miền quan sát [1; 8]?`, [
            ['Nội suy (nằm bên trong miền dữ liệu đã quan sát [1; 8])', null, 'Đúng: dữ liệu có phủ qua vùng x = ' + x0 + '.'],
            ['Ngoại suy (nằm ngoài miền dữ liệu [1; 8])', 'extrapolation-blind', `${x0} vẫn nằm trọn trong [1; 8], chưa phải ngoại suy.`],
            ['Chứng minh x gây ra y nhờ có phương trình', 'r-equals-causation', 'Phương trình chỉ mô tả liên kết tuyến tính, không chứng minh nhân quả.']
          ], 'p0 p2', 'So sánh x₀ với hai đầu mút miền quan sát [1; 8].',
          [`x₀ = ${x0} ∈ [1; 8].`, 'Hai điểm đầu cuối.', 'Trong miền [1; 8] là nội suy; vượt ra ngoài 1 hoặc 8 mới là ngoại suy.', 'Dù nội suy vẫn cần xem biểu đồ có cong không.', 'Không tùy tiện dự đoán x = 50.', 'Kiểm lại khoảng [1; 8].', 'Luôn giữ dự đoán trong miền đã có dữ liệu hỗ trợ.'])
        ]
      };
    }
  },
  {
    id: '8.1-S1-b', level: 'S1', context: 'cảnh báo ngoại suy khi kéo x₀ ra xa khỏi miền [10; 80]', structure: 'extrapolation-x-far', skills: ['extrapolation-blind', 'r-equals-causation'],
    sample: { a: 1.1, b: 0.3, x0: 150 },
    draw: drawFrom({ a: [1, 2], b: [0.3, 0.5], x0: [120, 150, 200] }),
    valid: ({ x0 }) => x0 > 80,
    build: ({ a, b, x0 }) => {
      const yhat = a + b * x0;
      return {
        prompt: `${DATA}Dữ liệu huấn luyện chỉ chạy trong miền x ∈ [10; 80] (nghìn mẫu), khớp được đường ŷ = ${num(a, 1)} + ${num(b, 1)}x (phút). Hỏi thay x₀ = ${x0} vào công thức ra bao nhiêu và có đáng tin không?`,
        fig: P([[10, a + 10 * b], [45, a + 45 * b], [80, a + 80 * b]], [[a, b, `ŷ = ${num(a, 1)} + ${num(b, 1)}x`]], { x: 'nghìn mẫu [10; 80]', y: 'phút' }),
        steps: [
          numQ('yhat', 'K', `Về mặt đại số, thay x₀ = ${x0} vào công thức cho ŷ bằng bao nhiêu (phút)?`, yhat, 'l0', 'Tính a + b·x₀.',
            [`${num(a, 1)} + ${num(b, 1)}×${x0}.`, 'Đường hồi quy.', `= ${num(yhat, 2)} phút.`, 'Số học thì ra rất dễ.', 'Nhưng xem câu dưới trước khi báo cáo!'],
            { unit: 'phút', tol: 1e-2, wrongs: [['swap-x-y', b * x0, 'Quên cộng hệ số chặn a', 'Đầy đủ là a + b·x₀.']] }),
          pickQ('trust', 'T', `x₀ = ${x0} nằm rất xa mốc 80. Thái độ đúng với con số ${num(yhat, 1)} phút này là gì?`, [
            [`Cảnh báo NGOẠI SUY: ngoài [10; 80] không có dữ liệu bảo chứng, quan hệ thực có thể bẻ cong hoặc tràn bộ nhớ`, null, 'Chính xác: công thức không tự nhận ra khi mô hình bước ra ngoài miền dữ liệu!'],
            ['Tin tưởng hoàn toàn vì công thức vẫn ra đúng một con số đẹp', 'extrapolation-blind', 'Phương trình đường thẳng chạy đến vô cực, nhưng quy luật thực tế ngoài [10; 80] rất hay đổi chiều hoặc gãy!'],
            ['Chứng tỏ tăng thêm mẫu chắc chắn gây ra thời gian tăng tuyến tính mãi mãi', 'r-equals-causation', 'Vừa ngoại suy quá xa vừa gán quan hệ tuyến tính nhân quả vĩnh viễn.']
          ], 'p0 p2', 'Đối chiếu x₀ với vùng x có quan sát thật.',
          [`x₀ = ${x0} > 80.`, 'Vùng dữ liệu [10; 80].', 'Ngoài miền dữ liệu, đường thẳng có thể sai cực lớn.', 'Ví dụ thời gian tải server tăng tuyến tính tới 80k rồi tràn RAM vọt dựng đứng ở 120k!', 'Chiều cao trẻ em tăng tuyến tính từ 2–12 tuổi nhưng không thể ngoại suy tới 60 tuổi!', 'Kiểm lại chữ [10; 80].', 'Không bao giờ biến phép ngoại suy mù quáng thành cam kết hiệu năng.'])
        ]
      };
    }
  },
  {
    id: '8.1-S1-c', level: 'S1', context: 'đồ thị parabol y = x² cho đường OLS nằm ngang r = 0', structure: 'nonlinear-zero-corr', skills: ['leverage-outlier-miss', 'r-equals-causation'],
    sample: { shift: 0 },
    draw: drawFrom({ shift: [0, 1, 2] }),
    valid: () => true,
    build: ({ shift }) => {
      const pts = [[-2, 4 + shift], [-1, 1 + shift], [0, shift], [1, 1 + shift], [2, 4 + shift]];
      const meanY = pts.reduce((s, [, y]) => s + y, 0) / 5;
      return {
        prompt: `${DATA}Năm điểm đối xứng qua x = 0: (−2; ${4 + shift}), (−1; ${1 + shift}), (0; ${shift}), (1; ${1 + shift}), (2; ${4 + shift}) nằm trọn trên parabol y = x² + ${shift}. Đường OLS tốt nhất là ŷ = ${num(meanY, 1)}.`,
        fig: P(pts, [[meanY, 0, `ŷ = ${num(meanY, 1)}`]], { x: 'x', y: 'y' }),
        steps: [
          numQ('yhat', 'K', 'Tại x = 2, đường thẳng tốt nhất ŷ dự đoán giá trị bao nhiêu?', meanY, 'l0', 'Đường OLS nằm ngang ŷ = ' + num(meanY, 1) + '.',
            [`b = 0, a = ${num(meanY, 1)}.`, 'Đường nằm ngang.', 'ŷ(x) = a + 0·x.', `ŷ(2) = ${num(meanY, 1)}.`, 'Lệch hẳn so với y = ' + (4 + shift) + ' trên parabol!'],
            { tol: 1e-2, wrongs: [['leverage-outlier-miss', 4 + shift, 'Đọc giá trị y trên parabol thay vì đường ŷ', `Đường thẳng hồi quy dự đoán ${num(meanY, 1)}, hoàn toàn mù trước dáng cong!`]] }),
          pickQ('lesson', 'C', 'Hệ số tương quan tuyến tính ở đây bằng đúng r = 0. Kết luận nào ĐÚNG?', [
            ['r = 0 chỉ nói KHÔNG có quan hệ TUYẾN TÍNH; y vẫn phụ thuộc chặt chẽ vào x theo hình cong parabol', null, 'Chuẩn xác: luôn vẽ đồ thị phân tán trước khi dựa vào r hoặc đường thẳng!'],
            ['r = 0 chứng minh x và y hoàn toàn độc lập, không liên hệ gì với nhau', 'leverage-outlier-miss', 'y = x² là liên hệ tất định cực chặt, nhưng vì đối xứng chữ U nên tương quan tuyến tính bằng 0!'],
            ['Chỉ cần xoay chiều trục là được đường thẳng tốt hơn', 'r-equals-causation', 'Đường cong phi tuyến cần mô hình bậc 2 hoặc biến đổi biến, không phải xoay trục.']
          ], 'pts', 'Nhìn hình dạng 5 điểm trên mặt phẳng tọa độ.',
          ['Các điểm tạo thành chữ U hoàn hảo.', 'Toàn bộ cụm điểm.', 'r chỉ đo mức độ bám quanh ĐƯỜNG THẲNG.', 'Nếu không vẽ biểu đồ mà chỉ nhìn r = 0, nhà phân tích sẽ bỏ sót quy luật cực mạnh!', 'Đây cũng là lý do bộ tứ Anscombe nổi tiếng luôn nhắc phải vẽ đồ thị trước.', 'Kiểm lại chữ U parabol.', 'Tương quan r = 0 ≠ không có quan hệ; luôn trực quan hóa cặp (x, y) đầu tiên.'])
        ]
      };
    }
  },
  {
    id: '8.1-S2-a', level: 'S2', context: 'đánh giá trực tiếp tác động của một điểm đòn bẩy x = 80', structure: 'leverage-endpoint-shift', skills: ['leverage-outlier-miss', 'extrapolation-blind'],
    sample: { yBase: 25, jump: 15 },
    draw: drawFrom({ yBase: [25], jump: [15, 20] }),
    valid: ({ jump }) => jump >= 10,
    build: ({ yBase, jump }) => {
      const yNew = yBase + jump;
      return {
        prompt: `${DATA}Một đồ thị phân tán có x từ 10 đến 80, trung bình x̄ = 45; các điểm nằm sát đường hồi quy ban đầu. Chỉ điểm cuối tại x = 80 bị kéo từ y = ${yBase} lên y = ${yNew}, các điểm khác giữ nguyên. Đường hồi quy OLS sẽ thay đổi ra sao?`,
        fig: T(['Điểm biên x = 80', 'y = 25 (bình thường)', `y = ${yNew} (đột biến)`], [['Vị trí x', 'xa tâm x̄ = 45', 'xa tâm x̄ = 45 (đòn bẩy cao)'], ['Ảnh hưởng lên đường OLS', 'bám sát đám điểm', `kéo mạnh đường dốc lên, phần dư khác đi`]]),
        steps: [
          numQ('delta', 'K', 'Điểm biên x = 80 vừa bị kéo lệch lên thêm bao nhiêu đơn vị so với y = ' + yBase + '?', jump, 'r1', 'Lấy giá trị mới trừ 25.',
            [`${yNew} − ${yBase} = ${jump}.`, 'Hàng ảnh hưởng.', 'Biên x = 80 có đòn bẩy lớn.', 'Làm đường OLS xoay nghiêng theo nó.', 'Phải kiểm tra xem điểm đó là lỗi đo hay tín hiệu thật.'],
            { wrongs: [['leverage-outlier-miss', yNew, 'Trả về y mới', 'Đề hỏi độ chênh LỆCH THÊM.']] }),
          pickQ('lev', 'C', 'Tại sao một điểm nằm tận biên x = 80 lại xoay đường OLS mạnh hơn nhiều một điểm lệch cùng cỡ ở ngay giữa x̄ = 45?', [
            ['Vì nó có cánh tay đòn lớn theo trục x (xa tâm x̄), nên bình phương phần dư kéo hệ số góc b nghiêng mạnh về phía nó', null, 'Đúng: điểm xa tâm x̄ gọi là điểm đòn bẩy cao (high-leverage point).'],
            ['Vì điểm giữa x̄ không được tính vào công thức OLS', 'swap-x-y', 'Mọi điểm đều vào tổng SSE, nhưng trọng số xoay hệ số góc tỷ lệ với (xᵢ − x̄).'],
            ['Vì nó là ngoại suy nên đường OLS bỏ qua', 'extrapolation-blind', 'Ngược lại: nó nằm trong mẫu nên KÉO hẳn đường hồi quy đi lệch khỏi số đông!']
          ], 'r0 r1', 'Hình dung cây cầu bập bênh có tâm quay ở x̄.',
          ['x = 80 cách xa tâm x̄ = 45.', 'Hai hàng bảng.', 'Giống lực đặt ở đầu xa đòn bẩy.', 'Một điểm nhập nhầm số liệu ở rìa có thể làm hỏng hoàn toàn đường dự đoán và đảo dấu r!', 'Luôn vẽ đồ thị phát hiện điểm bất thường trước khi tin đường khớp.', 'Kiểm lại khoảng cách |x − x̄|.', 'Đừng để một điểm đòn bẩy đơn lẻ quyết định toàn bộ mô hình dự báo.'])
        ]
      };
    }
  },
  {
    id: '8.1-S2-b', level: 'S2', context: 'giá trị r cao giữa doanh số kem và số ca đuối nước (biến nhiễu ẩn)', structure: 'confounding-icecream-drown', skills: ['r-equals-causation', 'extrapolation-blind'],
    sample: { rVal: 0.92 },
    draw: drawFrom({ rVal: [0.89, 0.92, 0.95] }),
    valid: ({ rVal }) => rVal > 0.8,
    build: ({ rVal }) => ({
      prompt: `${DATA}Thống kê 12 tháng cho thấy lượng kem bán ra (x) và số ca đi bơi/đuối nước (y) có đường hồi quy đi lên rất đẹp với tương quan r = ${num(rVal, 2)} (R² = ${num(rVal * rVal, 2)}).`,
      fig: F([['Tương quan r', num(rVal, 2)], ['R²', `=${num(rVal * rVal, 2)}`], ['Biến ẩn thực sự', 'Nhiệt độ / mùa hè nóng']]),
      steps: [
        numQ('r2', 'K', 'Hệ số xác định R² = r² ứng với đường hồi quy đơn này bằng bao nhiêu?', rVal * rVal, '1', 'Bình phương r.',
          [`r = ${num(rVal, 2)}.`, 'Ô hai.', `${num(rVal, 2)}² = ${num(rVal * rVal, 3)}.`, 'Rất cao về mặt khớp số.', 'Nhưng chưa nói lên nhân quả!'],
          { pct: false, tol: 1e-3, wrongs: [['swap-x-y', rVal, 'Lấy luôn r', 'R² = r² trong hồi quy đơn.']] }),
        pickQ('causal', 'C', 'Có thể kiến nghị "cấm bán kem để giảm đuối nước" dựa trên r = ' + num(rVal, 2) + ' không?', [
          ['Không: cả hai cùng tăng vào mùa hè nóng (biến nhiễu ẩn); tương quan và đường hồi quy KHÔNG chứng minh nhân quả', null, 'Chuẩn xác: có biến thứ ba (nhiệt độ) cùng thúc đẩy cả x lẫn y!'],
          ['Có thể phần nào vì R² > 0,8 đã chứng minh kem gây ra đuối nước', 'r-equals-causation', 'R² cao mấy cũng chỉ đo độ bám đường thẳng, không biết chiều nhân quả hay biến ẩn!'],
          ['Vì thiếu dữ liệu mùa đông nên là ngoại suy', 'extrapolation-blind', 'Dữ liệu trải đủ 12 tháng rồi; lỗi sai ở đây là nhầm tương quan với nhân quả!']
        ], '0 2', 'Tìm biến thứ ba giải thích cả hai xu hướng.',
        ['Mùa hè nóng khiến người ta ăn nhiều kem VÀ đi bơi nhiều.', 'Ô đầu và ô cuối.', 'Muốn kết luận nhân quả cần thí nghiệm ngẫu nhiên hoặc kiểm soát biến nhiễu.', 'Trong kỹ thuật phần mềm cũng vậy: nhiều lỗi hay nhiều người dùng cùng tăng theo giờ cao điểm!', 'Đừng vội can thiệp nhầm nguyên nhân.', 'Kiểm lại khái niệm biến nhiễu.', 'Câu thần chú nhập môn: Tương quan không đồng nghĩa nhân quả!'])
      ]
    })
  },
  {
    id: '8.1-S2-c', level: 'S2', context: 'kiểm tra đơn vị biến và tính ngược x khi biết đường ŷ và phần dư', structure: 'unit-and-residual-check', skills: ['swap-x-y', 'extrapolation-blind'],
    sample: { a: 1, b: 1.5, x0: 4, e: -0.5 },
    draw: drawFrom({ a: [1, 2], b: [1.5, 2], x0: [4, 6], e: [-0.5, 0.5] }),
    valid: ({ a, b, x0, e }) => apart([a + b * x0, a + b * x0 + e, e], 0.2),
    build: ({ a, b, x0, e }) => {
      const yhat = a + b * x0; const yObs = yhat + e;
      return {
        prompt: `${DATA}Đường hồi quy: ŷ = ${a} + ${num(b, 1)}x (x: giờ học ∈ [1; 8], y: điểm ∈ [0; 10]). Một sinh viên học x = ${x0} giờ đạt điểm thực tế y = ${num(yObs, 1)}.`,
        fig: T(['Đại lượng', 'Giá trị'], [['ŷ(' + x0 + ')', `=${num(yhat, 2)}`], ['y thực tế', num(yObs, 1)], ['Phần dư e = y − ŷ', `=${num(e, 2)}`]]),
        steps: [
          numQ('yhat', 'K', `Dự đoán trên đường ŷ(${x0}) bằng bao nhiêu?`, yhat, 'r0', 'a + b·x.',
            [`${a} + ${num(b, 1)}×${x0}.`, 'Hàng 1.', 'ŷ = a + b·x.', `${num(yhat, 2)}.`, 'Trung bình mô hình đoán ở mức ' + x0 + ' giờ so với thực tế ở hàng 2.'],
            { tol: 1e-2, wrongs: [['swap-x-y', a + b * yObs, 'Thay y thực tế vào công thức x', 'x mới là biến giải thích đầu vào!']] }),
          numQ('resid', 'K', 'Phần dư e = y − ŷ bằng bao nhiêu?', e, 'r2', 'Thực tế y trừ dự đoán ŷ.',
            [`${num(yObs, 1)} − ${num(yhat, 2)}.`, 'Hàng 3.', 'e = y − ŷ.', `${num(e, 2)}.`, e < 0 ? 'Âm vì thực tế thấp hơn đường dự đoán.' : 'Dương vì thực tế cao hơn đường dự đoán.', 'Phần dư có dấu cho biết điểm thực tế nằm cao hay thấp hơn mô hình tuyến tính.'],
            { tol: 1e-2, wrongs: [['swap-x-y', -e, 'Lấy ngược ŷ − y', 'Đổi dấu làm ngược chiều so sánh cao/thấp hơn đường.']] })
        ]
      };
    }
  },
  {
    id: '8.1-S3-a', level: 'S3', context: 'chuyển giao dữ liệu độ trễ server ngoài miền quan sát', structure: 'server-load-extrapolation', skills: ['extrapolation-blind', 'swap-x-y'], transfer: true,
    sample: { a: 10, b: 0.5, x0: 120 },
    draw: drawFrom({ a: [10, 20], b: [0.5], x0: [120, 160] }),
    valid: () => true,
    build: ({ a, b, x0 }) => {
      const yhat = a + b * x0;
      return {
        prompt: `${DATA}Đo tải từ 10 đến 60 người dùng đồng thời cho đường OLS ŷ = ${a} + ${num(b, 1)}x (ms). Nhóm vận hành muốn dùng công thức này dự đoán ở mức ${x0} người dùng.`,
        fig: P([[10, a + 5], [35, a + 17.5], [60, a + 30]], [[a, b, `ŷ = ${a} + ${num(b, 1)}x`]], { x: 'số user [10; 60]', y: 'độ trễ (ms)' }),
        steps: [
          numQ('yhat', 'K', `Công thức đại số trả về con số bao nhiêu ms tại x₀ = ${x0}?`, yhat, 'l0', 'Thay x₀ vào phương trình.',
            [`x₀ = ${x0}.`, 'Đường thẳng kéo dài.', 'ŷ = a + b·x₀.', `${a} + ${num(b, 1)}×${x0} = ${num(yhat, 1)} ms.`, 'Về số học chỉ là phép nhân tuyến tính; độ tin cậy thực sự xét ở bước tiếp.'],
            { unit: 'ms', tol: 1e-2, wrongs: [['swap-x-y', b * x0, 'Bỏ quên hệ số chặn a', 'Cần cộng đầy đủ a + b·x₀.']] }),
          pickQ('risk', 'T', 'Vì sao không nên cam kết SLA dựa trên con số ngoại suy ở x₀ = ' + x0 + '?', [
            ['Vì ngoài [10; 60] hệ thống có thể nghẽn cổ chai (CPU 100%/timeout) làm độ trễ tăng phi tuyến vọt lên chứ không đi thẳng nữa', null, 'Đúng: hiệu năng máy tính cực hay gãy khúc hoặc tăng cấp số nhân ngoài vùng tải thử nghiệm!'],
            ['Vì độ dốc b = 0,5 luôn bị sai số làm tròn', 'swap-x-y', 'Không phải do làm tròn; vấn đề là vùng ngoài miền dữ liệu không có quan sát kiểm chứng.'],
            ['Vì nội suy trong [10; 60] mới nguy hiểm', 'extrapolation-blind', 'Ngược lại: nội suy có điểm bao quanh, ngoại suy mới thiếu bảo chứng!']
          ], 'p0 p2', 'Suy nghĩ thực tế về tải server ngoài miền đã kiểm thử.',
          ['Đã đo tối đa 60 user.', 'Miền điểm [10; 60].', 'Ngoài 60 dễ gặp ngưỡng giới hạn phần cứng.', 'Công thức tuyến tính không biết RAM đầy hay pool DB cạn.', 'Muốn chắc phải stress test lên vùng tải đó.', 'Kiểm lại khoảng [10; 60].', 'Ngoại suy trong kỹ thuật phần mềm rất dễ đánh giá thấp rủi ro sập hệ thống.'])
        ]
      };
    }
  },
  {
    id: '8.1-S3-b', level: 'S3', context: 'chuyển giao tương quan giờ học và điểm thi trong quan sát học vụ', structure: 'study-hours-causality', skills: ['r-equals-causation', 'swap-x-y'], transfer: true,
    sample: { a: 3, b: 0.6, x0: 5, yObs: 7 },
    draw: drawFrom({ a: [3, 4], b: [0.5, 0.6], x0: [5], yObs: [7, 8] }),
    valid: ({ a, b, x0, yObs }) => apart([a + b * x0, yObs - (a + b * x0)], 0.3),
    build: ({ a, b, x0, yObs }) => {
      const yhat = a + b * x0; const e = yObs - yhat;
      return {
        prompt: `${DATA}Dữ liệu quan sát lớp học (x ∈ [1; 8] giờ tự học/tuần): ŷ = ${a} + ${num(b, 1)}x (r = 0,72). Một bạn học ${x0} giờ đạt y = ${yObs} điểm.`,
        fig: T(['Hạng mục', 'Giá trị'], [['ŷ(' + x0 + ')', `=${num(yhat, 2)}`], ['y thực tế', String(yObs)], ['Phần dư e', `=${num(e, 2)}`]]),
        steps: [
          numQ('resid', 'K', 'Phần dư e = y − ŷ của sinh viên này bằng bao nhiêu?', e, 'r2', 'y − ŷ.',
            [`ŷ(${x0}) = ${num(yhat, 2)}.`, 'Hàng cuối.', 'e = y − ŷ.', `e = ${yObs} − ${num(yhat, 2)} = ${num(e, 2)}.`, 'Cao hơn dự đoán trung bình của nhóm cùng giờ học.', 'Phần dư có dấu cho biết điểm thực tế nằm cao hay thấp hơn mô hình tuyến tính.'],
            { tol: 1e-2, wrongs: [['swap-x-y', -e, 'Lấy ngược ŷ − y', 'Phần dư là y − ŷ.']] }),
          pickQ('causal', 'C', `Trưởng bộ môn muốn kết luận: "Chỉ cần ép sinh viên ngồi đủ 8 giờ, không đổi phương pháp, chắc chắn tăng đúng ${num(b, 1)} điểm mỗi giờ." Nhận xét nào đúng?`, [
            ['Không chắc nhân quả thuần túy: dữ liệu quan sát có biến nhiễu (nền tảng kiến thức, động lực), và mỗi người vẫn có phần dư lớn', null, 'Đúng: hồi quy trên dữ liệu quan sát mô tả xu hướng liên kết, chưa chứng minh tác động can thiệp nhân quả 100%.'],
            ['Đúng tuyệt đối vì r = 0,72 là tương quan dương mạnh', 'r-equals-causation', 'r chỉ đo độ thẳng và hướng tăng chung trên quan sát; nó không chứng minh ép tăng x sẽ đẩy y đi đúng b!'],
            ['Sai chỉ vì x = 8 nằm ngoài miền [1; 8]', 'extrapolation-blind', 'x = 8 vẫn nằm ở biên [1; 8]; cái sai nằm ở suy diễn nhân quả từ dữ liệu quan sát.']
          ], 'r0 r2', 'Xét bản chất dữ liệu quan sát vs thí nghiệm can thiệp ngẫu nhiên.',
          ['Sinh viên tự chọn số giờ học.', 'Cả bảng.', 'Người có nền tốt hoặc có gia sư có thể đạt điểm cao nhờ yếu tố khác.', 'Thêm phần dư từng người còn phân tán quanh đường.', 'Dùng hệ số b làm giá trị mô tả và dự đoán trong cùng phân phối.', 'Kiểm lại chữ "quan sát".', 'Không biến đường hồi quy quan sát thành công thức ép buộc nhân quả.'])
        ]
      };
    }
  },
  {
    id: '8.1-S3-c', level: 'S3', context: 'chuyển giao phát hiện dạng cong chữ U trên bài toán tối ưu chi phí vận tải', structure: 'u-shape-logistics', skills: ['leverage-outlier-miss', 'extrapolation-blind'], transfer: true,
    sample: { xMid: 50 },
    draw: drawFrom({ xMid: [40, 50] }),
    valid: () => true,
    build: ({ xMid }) => ({
      prompt: `${DATA}Đo chi phí vận hành theo tốc độ xe chạy (km/h): chậm quá tốn công, nhanh quá tốn nhiên liệu nên đồ thị thực chất hình chữ U đáy ở ${xMid} km/h, nhưng người báo cáo vẫn khớp đường OLS nằm ngang ŷ = 6,3.`,
      fig: P([[30, 8], [40, 5.5], [50, 4.5], [60, 5.5], [70, 8]], [[6.3, 0, 'đường OLS thẳng']], { x: 'tốc độ (km/h)', y: 'chi phí' }),
      steps: [
        numQ('mid', 'K', 'Ở tốc độ đáy ' + xMid + ' km/h, mô hình đường thẳng ngang đang dự đoán chi phí là bao nhiêu?', 6.3, 'l0', 'Đọc giá trị trên đường OLS nằm ngang đã cho ở đề.',
          ['Đường ngang luôn dự đoán một hằng số.', 'Đường thẳng.', 'ŷ(x) = a.', '6,3.', 'Lệch cao hơn đáy thực 4,5 khá nhiều!'],
          { tol: 1e-2, wrongs: [['leverage-outlier-miss', 4.5, 'Đọc đáy điểm thật thay vì đường OLS', 'Đường OLS thẳng không bám được đáy chữ U nên đoán sai ngay cả tại tâm!']] }),
        pickQ('fix', 'C', 'Điều gì bị bỏ lỡ nghiêm trọng khi dùng đường thẳng OLS trên bộ dữ liệu chữ U này?', [
          ['Mối quan hệ phi tuyến rõ rệt: đường thẳng làm sai ở cả tâm (đoán quá cao) lẫn hai đầu (đoán quá thấp)', null, 'Chuẩn xác: đồ thị phân tán chỉ ngay dạng chữ U mà một đường thẳng không thể nắm bắt.'],
          ['Chi phí đang bị âm nên sai', 'swap-x-y', 'Chi phí dương bình thường; sai ở dạng hàm tuyến tính ép lên quan hệ cong!'],
          ['Chỉ cần thu thập thêm dữ liệu ở 150 km/h (ngoại suy) là thành đường thẳng', 'extrapolation-blind', 'Dáng cong càng gắt hơn ở tốc độ cao, không thể vá bằng ngoại suy!']
        ], 'pts l0', 'So các điểm chữ U với đường thẳng ngang.',
        ['Hai đầu cao, giữa trũng xuống.', 'Điểm và đường OLS.', 'Đường thẳng chỉ thích hợp khi xu hướng đơn điệu gần tuyến tính.', 'Bắt buộc xem đồ thị phân tán và đồ thị phần dư.', 'Nếu không vẽ hình, người nhìn r ≈ 0 sẽ tưởng tốc độ chẳng ảnh hưởng chi phí!', 'Kiểm lại chữ U.', 'Hình dạng đồ thị phân tán luôn là lưới lọc đầu tiên chống chọn sai mô hình.'])
      ]
    })
  },
  {
    id: '8.1-F-a', level: 'F', context: 'nền tảng thay x vào đường ŷ = a + bx', structure: 'foundation-eval-line', skills: ['swap-x-y', 'unsure'],
    sample: { a: 4, b: 2, x0: 3 },
    draw: drawFrom({ a: [2, 4], b: [2, 3], x0: [3, 5] }),
    valid: () => true,
    build: ({ a, b, x0 }) => {
      const y = a + b * x0;
      return {
        prompt: `${DATA}Cho đường hồi quy ŷ = ${a} + ${b}x. Tính giá trị dự đoán ŷ tại x = ${x0}.`,
        fig: F([['Phương trình', `ŷ = ${a} + ${b}x`], [`Tại x = ${x0}`, `=${y}`]]),
        steps: [numQ('y', 'K', 'ŷ bằng bao nhiêu?', y, '1', 'Nhân b với x rồi cộng a.', [`${a} + ${b}×${x0}.`, 'Ô hai.', `${y}.`, 'Điểm nằm ngay trên đường.', 'Cơ sở tính phần dư.', 'Phép thế giúp đọc trung bình kỳ vọng theo đường hồi quy.'], { wrongs: [['swap-x-y', b * x0, 'Quên cộng hệ số chặn a', 'Đủ cả a + bx.']] })]
      };
    }
  },
  {
    id: '8.1-F-b', level: 'F', context: 'nền tảng tính phần dư e = y − ŷ', structure: 'foundation-residual-sign', skills: ['swap-x-y', 'unsure'],
    sample: { yhat: 10, d: 2 },
    draw: drawFrom({ yhat: [10, 15], d: [-3, 2] }),
    valid: ({ d = 2 }) => d !== 0,
    build: ({ yhat = 10, d = 2 }) => {
      const yObs = yhat + d;
      return {
        prompt: `${DATA}Tại một điểm, giá trị thực đo y = ${yObs} và giá trị trên đường hồi quy ŷ = ${yhat}. Tính phần dư e.`,
        fig: F([['Thực đo y', String(yObs)], ['Dự đoán ŷ', String(yhat)], ['Phần dư e = y − ŷ', `=${d}`]]),
        steps: [numQ('e', 'K', 'Phần dư e bằng bao nhiêu?', d, '2', 'Lấy thực đo trừ dự đoán: y − ŷ.', [`${yObs} − ${yhat}.`, 'Ô cuối.', `${d}.`, 'Trên đường thì dương, dưới đường thì âm.', 'Không đảo ngược ŷ − y.', 'Phần dư là cơ sở để tính SSE và chẩn đoán mô hình.'], { wrongs: [['swap-x-y', -d, 'Tính ngược ŷ − y', 'Phần dư luôn là quan sát y TRỪ dự đoán ŷ.']] })]
      };
    }
  },
  {
    id: '8.1-F-c', level: 'F', context: 'nền tảng nhận diện ngoại suy vs nội suy', structure: 'foundation-in-vs-out', skills: ['extrapolation-blind', 'unsure'],
    sample: { x0: 25 },
    draw: drawFrom({ x0: [5, 25] }),
    valid: () => true,
    build: ({ x0 }) => {
      const isOut = x0 > 10;
      return {
        prompt: `${DATA}Miền dữ liệu quan sát có x nằm từ 1 đến 10. Dự đoán tại x₀ = ${x0} là nội suy hay ngoại suy?`,
        fig: F([['Miền dữ liệu', '[1; 10]'], [`x₀ = ${x0}`, isOut ? 'Ngoài miền → Ngoại suy' : 'Trong miền → Nội suy']]),
        steps: [
      numQ('dist', 'K', `|x₀ − 10| (khoảng cách từ x₀ = ${x0} tới mốc biên trên 10) bằng bao nhiêu?`, Math.abs(x0 - 10), '1', 'Tính hiệu tuyệt đối với biên 10.', [`x₀ = ${x0}, biên = 10.`, 'Ô hai.', `|${x0} − 10| = ${Math.abs(x0 - 10)}.`, isOut ? 'Vượt ngoài đoạn [1; 10].' : 'Nằm trong đoạn [1; 10].', 'Xác định nội suy hay ngoại suy ở câu kế.'], { wrongs: [['extrapolation-blind', x0, 'Giữ nguyên x₀', 'Khoảng cách tới biên 10 là |x₀ − 10|.']] }),
      pickQ('kind', 'T', `x₀ = ${x0} so với [1; 10] thuộc loại nào?`,
          isOut
            ? [['Ngoại suy (nằm ngoài [1; 10], thiếu bảo chứng dữ liệu)', null, 'Đúng: vượt qua cận trên 10 rất xa.'], ['Nội suy bình thường', 'extrapolation-blind', '25 nằm ngoài đoạn [1; 10].'], ['Bằng chứng nhân quả', 'r-equals-causation', 'Không liên quan nhân quả.']]
            : [['Nội suy (nằm bên trong [1; 10])', null, 'Đúng: nằm giữa 1 và 10.'], ['Ngoại suy', 'extrapolation-blind', '5 nằm gọn bên trong [1; 10].'], ['Điểm bất khả thi', 'swap-x-y', 'Hoàn toàn nội suy được.']],
          '1', 'Kiểm tra xem x₀ nằm trong hay ngoài đoạn [x_min; x_max].',
          [`So ${x0} với [1; 10].`, 'Ô hai.', 'Trong là nội suy, ngoài là ngoại suy.', 'Ngoại suy luôn ẩn chứa rủi ro đổi hướng.', 'Luôn ghi rõ miền giá trị hợp lệ của mô hình.', 'Kiểm lại hai đầu mút.', 'Đánh dấu miền dữ liệu giúp tránh sai lầm khi dùng mô hình dự báo.'])]
      };
    }
  }
];

export default templates;

export const contrasts = {
  'extrapolation-blind': {
    title: 'Nội suy trong miền [10; 80] vs Ngoại suy xa ngoài miền', cases: [
      { name: 'Nội suy x₀ = 50 ∈ [10; 80]', fig: F([['Có dữ liệu bao quanh hai phía', 'Dự đoán bám theo xu hướng đã quan sát']]), hl: '0', text: 'Tin cậy hơn khi gần tuyến tính.' },
      { name: 'Ngoại suy x₀ = 150 > 80', fig: F([['Không có dữ liệu nào bảo chứng', 'Hệ thống có thể gãy khúc hoặc tràn RAM']]), hl: '0', text: 'Luôn cảnh báo rõ khi vượt miền dữ liệu.' }],
    ask: 'x₀ cần dự đoán nằm bên trong [x_min; x_max] hay đã bước ra ngoài?'
  },
  'r-equals-causation': {
    title: 'Tương quan r cao (biến nhiễu ẩn) vs Quan hệ nhân quả', cases: [
      { name: 'Kem bán ra vs ca đi bơi (r = 0,92)', fig: F([['Cùng tăng theo mùa hè nóng', 'Cấm bán kem không làm giảm ca đi bơi!']]), hl: '0', text: 'Có biến nhiễu ẩn thúc đẩy cả hai.' },
      { name: 'Can thiệp nhân quả', fig: F([['Chỉ xác nhận qua phân ngẫu nhiên', 'Hoặc kiểm soát chặt các biến nhiễu']]), hl: '0', text: 'Đường hồi quy quan sát chỉ mô tả liên kết.' }],
    ask: 'Bạn có đang suy diễn x gây ra y từ dữ liệu quan sát mà bỏ qua biến ẩn không?'
  },
  'swap-x-y': {
    title: 'Thay x₀ vào ŷ và tính phần dư e = y − ŷ', cases: [
      { name: 'Chuẩn: e = y − ŷ', fig: F([['Điểm trên đường (y > ŷ)', 'e > 0 · Thay x₀ đúng trục hoành']]), hl: '0', text: 'Quan sát trừ dự đoán.' },
      { name: 'Ngược: ŷ − y hoặc thay nhầm y', fig: F([['Sai dấu toàn bộ phần dư', 'Thay nhầm biến đáp ứng vào chỗ x₀']]), hl: '0', text: 'Đọc rõ đơn vị trục hoành x và trục tung y.' }],
    ask: 'Bạn đã tính đúng ŷ = a + bx₀ và lấy thực tế y trừ dự đoán ŷ chưa?'
  },
  'leverage-outlier-miss': {
    title: 'Parabol chữ U (r = 0) & Điểm đòn bẩy vs Đường thẳng mù', cases: [
      { name: '5 điểm trên parabol y = x²', fig: F([['r = 0 nhưng liên kết cực chặt', 'Đường ngang bỏ lỡ toàn bộ đáy chữ U']]), hl: '0', text: 'Luôn vẽ đồ thị phân tán trước.' },
      { name: '1 điểm lệch ở biên x = 80', fig: F([['Xa tâm x̄ = 45 (đòn bẩy cao)', 'Kéo lệch cả đường OLS theo nó']]), hl: '0', text: 'Kiểm tra điểm rìa trước khi khớp.' }],
    ask: 'Đồ thị phân tán có bị cong chữ U hoặc bị một điểm biên xa x̄ kéo lệch không?'
  }
};
contrasts.default = contrasts['extrapolation-blind'];
