/** Bài 3.4 · Hiệp phương sai Cov(X, Y) và hệ số tương quan r. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'r-zero-independent': { dim: 'C', label: 'Thấy r = 0 liền kết luận hai biến độc lập (quên quan hệ phi tuyến)' },
  'corr-is-causation': { dim: 'T', label: 'Nhầm tương quan cao với quan hệ nhân quả' },
  'cov-vs-r': { dim: 'K', label: 'Nhầm Cov (có đơn vị, vượt quá ±1) với r (không đơn vị, trong [−1; 1])' },
  'outlier-blind': { dim: 'C', label: 'Tin con số r mà không nhìn biểu đồ phân tán và điểm ngoại lệ' }
};
const DATA = 'Dữ liệu giả lập. ';
const n2 = (v) => num(v, 2);

const templates = [
  {
    id: '3.4-S1-a', level: 'S1', context: 'tính r từ Cov và hai độ lệch chuẩn', structure: 'r-from-cov', skills: ['cov-vs-r', 'r-zero-independent', 'corr-is-causation'],
    sample: { cov: 12, sx: 4, sy: 5 },
    draw: drawFrom({ cov: [6, 12, 18, -12, -18], sx: [3, 4, 5], sy: [5, 6] }),
    valid: ({ cov, sx, sy }) => Math.abs(cov) < sx * sy && apart([cov / (sx * sy), cov / (sx * sx * sy * sy), cov], 0.05),
    build: ({ cov, sx, sy }) => {
      const r = cov / (sx * sy);
      return {
        prompt: `${DATA}Giờ học X và điểm Y có Cov(X, Y) = ${cov}, SD(X) = ${sx}, SD(Y) = ${sy}.`,
        fig: F([['Cov(X, Y)', cov], ['SD(X) × SD(Y)', sx * sy], ['r = Cov / (SDx·SDy)', `=${n2(r)}`]]),
        steps: [
          numQ('r', 'K', 'Hệ số tương quan r bằng bao nhiêu?', r, '0 1 2', 'Chia Cov cho tích hai độ lệch chuẩn (không phải phương sai).',
            [`Cov = ${cov}, SD(X) = ${sx}, SD(Y) = ${sy}.`, 'Cả ba ô.', 'r = Cov(X, Y) / [SD(X)·SD(Y)].', `${cov} / (${sx}×${sy}) = ${n2(r)}`, 'Nằm trong [−1; 1] và cùng dấu với Cov.'],
            { tol: 0.01, wrongs: [['cov-vs-r', cov, 'Trả lời nguyên Cov', 'Cov chưa chuẩn hóa, còn phụ thuộc đơn vị.'], ['cov-vs-r', cov / (sx * sx * sy * sy), 'Chia cho tích hai phương sai', 'Mẫu số là tích hai độ lệch chuẩn, không phải phương sai.']] }),
          pickQ('unit', 'C', 'Nếu đổi X sang đơn vị phút (nhân 60), giá trị r thay đổi thế nào?', [
            ['Không đổi: cả tử Cov và mẫu SD(X) đều nhân 60 nên triệt tiêu', null, 'Đúng: r không phụ thuộc đơn vị tuyến tính dương.'],
            ['Tăng gấp 60 lần', 'cov-vs-r', 'Chỉ Cov tăng 60 lần, còn r giữ nguyên.'],
            ['Giảm 60 lần', 'cov-vs-r', 'Tử và mẫu cùng nhân 60.']
          ], '1 2', 'Nhìn tử số và mẫu số của r.',
          ['Cov(60X, Y) = 60·Cov(X, Y); SD(60X) = 60·SD(X).', 'Hai ô cuối.', 'Hệ số dương 60 triệt tiêu ở tử và mẫu.', 'Vì vậy r không có đơn vị.', 'Nếu nhân số âm (như −60) thì r đổi dấu.', 'Nhờ đó so sánh được các cặp biến khác đơn vị.', 'Tính bất biến theo đơn vị là ưu điểm lớn nhất của r so với Cov.'])
        ]
      };
    }
  },
  {
    id: '3.4-S1-b', level: 'S1', context: 'quan hệ hình chữ U có r = 0', structure: 'ushape-zero', skills: ['r-zero-independent', 'outlier-blind', 'cov-vs-r'],
    sample: { k: 2 },
    draw: drawFrom({ k: [1, 2, 3] }),
    valid: () => true,
    build: ({ k }) => ({
      prompt: `${DATA}X nhận {−${k}; 0; +${k}} đều xác suất 1/3, và Y = X² nhận {${k * k}; 0; ${k * k}}. Tính từ ba cặp giá trị này được hệ số tương quan r = 0.`,
      fig: T(['Điểm', 'X', 'Y = X²', 'X·Y'], [['1', -k, k * k, -k * k * k], ['2', 0, 0, 0], ['3', k, k * k, k * k * k]]),
      steps: [
        pickQ('indep', 'C', 'r = 0 có nghĩa là X và Y độc lập không?', [
          ['Không: Y phụ thuộc hoàn toàn vào X (Y = X²), chỉ là không có xu hướng tuyến tính', null, 'Đúng: r chỉ đo liên hệ đường thẳng.'],
          ['Có: r = 0 tương đương hai biến độc lập', 'r-zero-independent', 'Độc lập suy ra r = 0, nhưng chiều ngược lại sai.'],
          ['Có: vì tổng X·Y bằng 0', 'cov-vs-r', 'Nhánh trái âm và nhánh phải dương triệt tiêu nhau.']
        ], 'r0 r2', 'Nhìn cột Y = X²: biết X có biết chắc Y không?',
        ['Biết X là biết chắc Y = X².', 'Hàng 1 và hàng 3.', 'r = 0 chỉ nói không có quan hệ tuyến tính.', 'Hai nhánh đối xứng làm độ dốc trung bình bằng 0.', 'Độc lập ⇒ r = 0, nhưng r = 0 ⇏ độc lập.', 'Luôn vẽ biểu đồ phân tán trước khi kết luận.']),
        numQ('cov', 'K', 'Hiệp phương sai Cov(X, Y) = E(XY) − E(X)E(Y) của X và Y ở đề bài bằng bao nhiêu?', 0, 'c3', 'Vì E(X) = 0 nên Cov(X, Y) = E(XY).',
          [`E(X) = 0; tổng X·Y = −${k * k * k} + 0 + ${k * k * k} = 0.`, 'Cột X·Y.', 'Cov = E(XY) − E(X)E(Y).', '0 − 0 = 0', 'Khớp với r = 0.', 'r = 0 chỉ phủ định quan hệ đường thẳng, không phủ định quan hệ cong.'],
          { wrongs: [['cov-vs-r', k * k, 'Lấy giá trị Y', 'Phải lấy trung bình của X·Y.']] })
      ]
    })
  },
  {
    id: '3.4-S1-c', level: 'S1', context: 'kem bán chạy và số vụ đuối nước', structure: 'spurious-corr', skills: ['corr-is-causation', 'r-zero-independent', 'outlier-blind'],
    sample: { r: 85 },
    draw: drawFrom({ r: [78, 82, 85, 89] }),
    valid: () => true,
    build: ({ r }) => ({
      prompt: `${DATA}Dữ liệu 12 tháng cho thấy doanh số kem và số ca đi bơi có hệ số tương quan r = 0,${r}.`,
      fig: F([['Tương quan quan sát', `r = 0,${r}`], ['Biến ẩn (nhiễu)', 'Nhiệt độ mùa hè'], ['Kết luận đúng', 'Đồng biến, chưa đủ chứng minh nhân quả']]),
      steps: [
        pickQ('cause', 'T', 'Có thể kết luận “ăn kem làm người ta đi bơi nhiều hơn” không?', [
          ['Không: cả hai cùng tăng vào mùa nắng nóng (biến nhiễu nhiệt độ)', null, 'Đúng: tương quan cao không chứng minh nguyên nhân.'],
          [`Có: vì r = 0,${r} rất gần 1`, 'corr-is-causation', 'Giá trị r lớn chỉ đo mức đi cùng chiều.'],
          ['Không: vì r chưa đạt đúng 1', 'r-zero-independent', 'Ngay cả r = 0,99 vẫn có thể do biến thứ ba gây ra.']
        ], '0 1', 'Có yếu tố thứ ba nào tác động lên cả hai không?',
        [`r = 0,${r} nhưng có biến mùa/nhiệt độ.`, 'Ô 1 và ô 2.', 'Tương quan ≠ nhân quả.', 'Mùa hè nóng khiến cả hai cùng tăng.', 'Muốn kết luận nhân quả cần thiết kế thí nghiệm có đối chứng.', 'Luôn tìm biến nhiễu (confounder).']),
        numQ('r2', 'K', `Bình phương hệ số tương quan r² = (0,${r})² bằng bao nhiêu?`, (r / 100) ** 2, '0', 'Bình phương giá trị r.',
          [`r = 0,${r}.`, 'Ô đầu.', 'r² đo phần phương sai tuyến tính chung (chưa phải nhân quả).', `0,${r}² = ${num((r / 100) ** 2, 4)}`, 'Luôn nằm trong [0; 1].'],
          { tol: 0.002, wrongs: [['cov-vs-r', r / 100, 'Giữ nguyên r', 'Cần bình phương r.']] }),
        pickQ('sign', 'C', `Dấu dương của r = +0,${r} nói lên điều gì?`, [
          ['Tháng nào doanh số kem cao hơn trung bình thì số ca đi bơi cũng có xu hướng cao hơn trung bình', null, 'Đúng: đó là toàn bộ ý nghĩa của tương quan tuyến tính dương.'],
          [`Cứ bán thêm 1 que kem thì thêm 0,${r} người đi bơi`, 'cov-vs-r', 'r không phải hệ số góc hồi quy.'],
          ['Không có mối liên hệ nào', 'r-zero-independent', 'Có đồng biến tuyến tính mạnh, chỉ chưa kết luận nhân quả.']
        ], '0 2', 'Phân biệt đồng biến với nhân quả.',
        ['r > 0 chỉ mô tả xu hướng cùng tăng.', 'Ô đầu và ô cuối.', 'Không gán hệ số góc hay nhân quả cho r.', 'r là số không đơn vị trong [−1; 1].', 'Để biết độ dốc cần hệ số hồi quy b₁.', 'Diễn giải đúng giúp tránh tin giả.', 'Tương quan cao là điểm khởi đầu để đặt giả thuyết, không phải bằng chứng nhân quả.'])
      ]
    })
  },
  {
    id: '3.4-S2-a', level: 'S2', context: 'tính Cov trực tiếp từ 3 cặp số', structure: 'cov-from-pairs', skills: ['cov-vs-r', 'outlier-blind', 'r-zero-independent'],
    sample: { d: 2, k: 3 },
    draw: drawFrom({ d: [1, 2, 3], k: [2, 3, 4] }),
    valid: ({ d, k }) => apart([2 * d * k / 3, 1, 2 * d * d / 3], 0.1),
    build: ({ d, k }) => {
      const cov = 2 * d * k / 3;
      return {
        prompt: `${DATA}Ba cặp (X, Y) có xác suất bằng nhau 1/3: (−${d}; −${k}), (0; 0), (+${d}; +${k}). Biết E(X) = 0, E(Y) = 0.`,
        fig: T(['Điểm', 'X', 'Y', 'X·Y'], [['1', -d, -k, d * k], ['2', 0, 0, 0], ['3', d, k, d * k]]),
        steps: [
          numQ('cov', 'K', 'Cov(X, Y) bằng bao nhiêu?', cov, 'c3', 'Trung bình của tích (X − μx)(Y − μy).',
            [`E(X) = E(Y) = 0; tích X·Y là ${d * k}, 0, ${d * k}.`, 'Cột X·Y.', 'Cov = E(XY) − E(X)E(Y).', `(${d * k} + 0 + ${d * k})/3 = ${n2(cov)}`, 'Dương vì X, Y tăng cùng chiều.'],
            { tol: 0.02, wrongs: [['cov-vs-r', 1, 'Trả lời r = 1', 'Đề hỏi Cov(X, Y), chưa chia cho SD(X)·SD(Y).']] }),
          numQ('r', 'K', 'Hệ số tương quan r bằng bao nhiêu?', 1, 'r0 r2', 'Cả ba điểm nằm đúng trên đường thẳng Y = (k/d)X có hệ số góc dương.',
            [`Y = (${k}/${d})X đi qua cả 3 điểm.`, 'Hàng 1 và 3.', 'Tuyến tính hoàn hảo với độ dốc dương ⇒ r = +1.', `Cov / (SDx·SDy) = 1`, 'Không phụ thuộc vào k hay d dương.', 'Đường thẳng đi lên hoàn hảo luôn đạt r = +1 bất kể độ dốc lớn hay nhỏ.'],
            { wrongs: [['cov-vs-r', cov, 'Giữ nguyên Cov', 'r luôn nằm trong [−1; 1].'], ['r-zero-independent', 0, 'Cho rằng bằng 0', 'Ba điểm thẳng hàng đi lên.']] })
        ]
      };
    }
  },
  {
    id: '3.4-S2-b', level: 'S2', context: 'một điểm ngoại lệ phá hỏng hệ số tương quan', structure: 'outlier-flips-r', skills: ['outlier-blind', 'r-zero-independent', 'corr-is-causation'],
    sample: { shift: 20 },
    draw: drawFrom({ shift: [15, 20, 25, 30] }),
    valid: () => true,
    build: ({ shift }) => ({
      prompt: `${DATA}Bốn điểm (1;2), (2;4), (3;6), (4;8) thẳng hàng hoàn hảo (r = +1). Thêm một điểm nhập nhầm (5; −${shift}) làm r tụt xuống âm.`,
      fig: T(['Bộ điểm', 'Số điểm', 'r'], [['Không có ngoại lệ', 4, '+1,00'], [`Thêm (5; −${shift})`, 5, '< 0 (đảo dấu)']]),
      steps: [
        numQ('r0', 'K', 'Trước khi thêm điểm ngoại lệ, r của 4 điểm thẳng hàng (1;2), (2;4), (3;6), (4;8) bằng bao nhiêu?', 1, 'r0', '4 điểm nằm đúng trên Y = 2X với độ dốc dương.',
          ['Y = 2X đi qua cả 4 điểm.', 'Hàng đầu.', 'Tuyến tính dương hoàn hảo ⇒ r = +1.', '1', 'Mọi điểm đều không có sai số khỏi đường thẳng.'],
          { wrongs: [['cov-vs-r', 2, 'Trả lời độ dốc 2', 'Hệ số tương quan r tối đa là 1, không phải độ dốc 2.']] }),
        pickQ('act', 'T', 'Thấy r đột ngột đổi dấu âm, bước đầu tiên cần làm là gì?', [
          ['Vẽ biểu đồ phân tán và kiểm tra điểm ngoại lệ (5; −' + shift + ') xem có phải lỗi nhập liệu không', null, 'Đúng: không bao giờ kết luận chỉ từ một con số r.'],
          ['Kết luận ngay X tăng thì Y giảm', 'outlier-blind', 'Xu hướng của 4 điểm gốc là tăng mạnh.'],
          ['Kết luận X và Y độc lập', 'r-zero-independent', 'Một điểm lạ đã kéo độ dốc và r bị lệch.']
        ], 'r0 r1', 'So hai hàng của bảng.',
        ['4 điểm gốc có r = +1; thêm 1 điểm r đổi dấu.', 'Hai hàng.', 'r không kháng ngoại lệ (non-robust).', 'Một điểm xa tâm đóng góp (x−μx)(y−μy) khổng lồ.', 'Cần kiểm tra nguồn gốc điểm ngoại lệ trước khi phân tích.', 'Luôn kèm biểu đồ phân tán.', 'Một điểm ngoại lệ có thể đảo ngược hoàn toàn kết luận nếu chỉ nhìn con số r.'])
      ]
    })
  },
  {
    id: '3.4-S2-c', level: 'S2', context: 'phát hiện số liệu r vô lý vượt quá 1', structure: 'r-bounds', skills: ['cov-vs-r', 'outlier-blind', 'r-zero-independent'],
    sample: { cov: 20, sx: 4, sy: 4 },
    draw: drawFrom({ cov: [18, 20, 25], sx: [3, 4], sy: [4, 5] }),
    valid: ({ cov, sx, sy }) => cov > sx * sy,
    build: ({ cov, sx, sy }) => ({
      prompt: `${DATA}Một báo cáo ghi: SD(X) = ${sx}, SD(Y) = ${sy}, và Cov(X, Y) = ${cov}.`,
      fig: F([['Tích SD(X)·SD(Y)', `=${sx * sy}`], ['Cov báo cáo', cov], ['r tính ra', `=${n2(cov / (sx * sy))} > 1`]]),
      steps: [
        numQ('maxcov', 'K', `Với SD(X) = ${sx} và SD(Y) = ${sy}, |Cov(X, Y)| lớn nhất có thể là bao nhiêu?`, sx * sy, '0', 'Bất đẳng thức Cauchy-Schwarz: |Cov| ≤ SD(X)·SD(Y).',
          [`SD(X) = ${sx}, SD(Y) = ${sy}.`, 'Ô đầu.', '|r| ≤ 1 ⇔ |Cov| ≤ SD(X)·SD(Y).', `${sx} × ${sy} = ${sx * sy}`, `Báo cáo ghi ${cov} là bất khả thi.`],
          { wrongs: [['cov-vs-r', 1, 'Trả lời 1', '1 là giới hạn của r, còn giới hạn của |Cov| là SD(X)·SD(Y).']] }),
        pickQ('judge', 'C', 'Ta kết luận gì về bảng số liệu trên?', [
          ['Số liệu chắc chắn có lỗi tính toán hoặc nhầm đơn vị vì |r| không bao giờ vượt 1', null, 'Đúng: r luôn thuộc [−1; 1].'],
          ['Hai biến có tương quan siêu mạnh hơn tuyến tính', 'cov-vs-r', 'Tuyến tính hoàn hảo chỉ đạt tối đa r = ±1.'],
          ['Hai biến độc lập', 'r-zero-independent', 'Độc lập cho r = 0.']
        ], '1 2', 'Kiểm tra điều kiện −1 ≤ r ≤ 1.',
        [`r = ${n2(cov / (sx * sy))} > 1 là vô lý.`, 'Hai ô cuối.', 'Bất đẳng thức |r| ≤ 1 giúp phát hiện sai số báo cáo.', 'Thường do nhầm phương sai với độ lệch chuẩn.', 'Kiểm lại đơn vị của Cov, SD(X), SD(Y).', 'Không dùng số liệu vô lý để mô hình hóa.', 'Mọi hệ số tương quan hợp lệ đều phải nằm trong đoạn [−1; 1].'])
      ]
    })
  },
  {
    id: '3.4-S3-a', level: 'S3', transfer: true, context: 'kiểm tra r khi một biến là hằng số', structure: 'constant-var-undef', skills: ['cov-vs-r', 'r-zero-independent', 'outlier-blind'],
    sample: { c: 5 },
    draw: drawFrom({ c: [3, 5, 7, 10] }),
    valid: () => true,
    build: ({ c }) => ({
      prompt: `${DATA}Cả 5 ngày đều giữ nhiệt độ lò đúng bằng X = ${c}0°C (không đổi), còn sản lượng Y thay đổi 100, 104, 98, 102, 101.`,
      fig: F([['X', `luôn bằng ${c}0 ⇒ SD(X) = 0`], ['Mẫu số r', 'SD(X)·SD(Y) = 0'], ['Hệ số r', 'Vô nghĩa (chia cho 0)']]),
      steps: [
        numQ('sdx', 'K', 'Độ lệch chuẩn SD(X) của nhiệt độ lò trong 5 ngày này bằng bao nhiêu?', 0, '0', 'Cả 5 ngày có cùng một giá trị nên không có độ lệch nào.',
          [`X = ${c}0 ở mọi ngày.`, 'Ô đầu.', 'Biến hằng có độ lệch chuẩn bằng 0.', '0', 'Chính vì vậy mẫu số của r bằng 0.'],
          { wrongs: [['cov-vs-r', c * 10, 'Trả lời giá trị nhiệt độ', 'Độ lệch chuẩn đo mức biến thiên quanh trung bình, không phải giá trị trung bình.']] }),
        pickQ('undef', 'C', 'Hệ số tương quan r giữa X và Y trong trường hợp này là gì?', [
          ['Không tồn tại vì SD(X) = 0 (mẫu số bằng 0)', null, 'Đúng: không thể đo sự cùng biến thiên khi X không hề biến thiên.'],
          ['Bằng 0 vì X không đổi', 'r-zero-independent', 'Cov = 0 nhưng mẫu số cũng bằng 0 (0/0), không phải r = 0.'],
          ['Bằng 1 vì X rất ổn định', 'cov-vs-r', 'Biến hằng không có độ biến thiên để tương quan.']
        ], '0 1 2', 'Tính SD(X) trước khi chia.',
        ['X là hằng số ⇒ SD(X) = 0.', 'Cả ba ô.', 'r = Cov / (SDx·SDy) đòi hỏi cả SDx > 0 và SDy > 0.', 'Biểu thức 0/0 là phép chia cho 0, vô nghĩa.', 'Muốn biết nhiệt độ ảnh hưởng sản lượng, phải thử ở nhiều mức nhiệt khác nhau.', 'Đây là lỗi hay gặp khi phân tích biến không biến thiên.', 'Muốn đo tương quan, cả hai biến bắt buộc phải có biến thiên dương.'])
      ]
    })
  },
  {
    id: '3.4-S3-b', level: 'S3', transfer: true, context: 'tính ngược Cov để đánh giá phương sai tổng', structure: 'cov-from-r', skills: ['cov-vs-r', 'corr-is-causation', 'outlier-blind'],
    sample: { r: -5, sx: 4, sy: 6 },
    draw: drawFrom({ r: [-5, -2, 5, 8], sx: [4, 5], sy: [5, 6] }),
    valid: ({ r, sx, sy }) => { const cov = (r / 10) * sx * sy; return apart([cov, r / 10, sx * sy], 1); },
    build: ({ r, sx, sy }) => {
      const rv = r / 10; const cov = rv * sx * sy; const vsum = sx * sx + sy * sy + 2 * cov;
      return {
        prompt: `${DATA}Hai khoản lợi nhuận X, Y có SD(X) = ${sx}, SD(Y) = ${sy} và hệ số tương quan r = ${n2(rv)}.`,
        fig: F([['Cov = r·SD(X)·SD(Y)', `=${n2(cov)}`], ['Var(X) + Var(Y)', sx * sx + sy * sy], ['Var(X + Y)', `=${n2(vsum)}`]]),
        steps: [
          numQ('cov', 'K', 'Hiệp phương sai Cov(X, Y) bằng bao nhiêu?', cov, '0', 'Đảo công thức r: Cov = r · SD(X) · SD(Y).',
            [`r = ${n2(rv)}, SD(X) = ${sx}, SD(Y) = ${sy}.`, 'Ô đầu.', 'Cov = r·SDx·SDy.', `${n2(rv)} × ${sx} × ${sy} = ${n2(cov)}`, 'Cùng dấu với r.'],
            { tol: 0.05, wrongs: [['cov-vs-r', rv, 'Giữ nguyên r', 'Phải nhân thêm SD(X)·SD(Y).']] }),
          numQ('vsum', 'K', 'Phương sai của tổng Var(X + Y) bằng bao nhiêu?', vsum, '1 2', 'Dùng Var(X) + Var(Y) + 2·Cov(X, Y).',
            [`Var(X)=${sx * sx}, Var(Y)=${sy * sy}, 2Cov=${n2(2 * cov)}.`, 'Hai ô cuối.', 'Var(X + Y) = SDx² + SDy² + 2Cov.', `${sx * sx} + ${sy * sy} + ${n2(2 * cov)} = ${n2(vsum)}`, 'Luôn ≥ 0.', 'Quy đổi r sang Cov là cầu nối giữa tương quan và tính toán rủi ro danh mục.'],
            { tol: 0.05, wrongs: [['cov-vs-r', sx * sx + sy * sy, 'Quên 2·Cov', 'r ≠ 0 nên phải cộng 2·Cov.'], ['cov-vs-r', sx * sx + sy * sy + 2 * rv, 'Cộng 2·r thay vì 2·Cov', 'Phải dùng Cov, không dùng r.']] })
        ]
      };
    }
  },
  {
    id: '3.4-S3-c', level: 'S3', transfer: true, context: 'tương quan cao nhưng quan hệ cong nhẹ', structure: 'policy-from-corr', skills: ['corr-is-causation', 'outlier-blind', 'r-zero-independent'],
    sample: { r: 75 },
    draw: drawFrom({ r: [65, 70, 75, 80] }),
    valid: () => true,
    build: ({ r }) => ({
      prompt: `${DATA}Khảo sát các trường học thấy số máy tính trong thư viện và điểm trung bình học sinh có tương quan r = 0,${r}.`,
      fig: F([['Tương quan', `r = +0,${r}`], ['Biến nhiễu khả dĩ', 'Ngân sách trường, điều kiện gia đình'], ['Hành động đúng', 'Kiểm soát biến nhiễu hoặc thử nghiệm ngẫu nhiên']]),
      steps: [
        numQ('r2', 'K', `Tính r² = (0,${r})²?`, (r / 100) ** 2, '0', 'Bình phương giá trị r.',
          [`r = 0,${r}.`, 'Ô đầu.', 'r² là tỷ lệ phương sai giải thích bởi mô hình tuyến tính.', `0,${r}² = ${num((r / 100) ** 2, 4)}`, 'Nằm trong [0; 1].'],
          { tol: 0.002, wrongs: [['cov-vs-r', r / 100, 'Giữ nguyên r', 'Cần bình phương r.']] }),
        pickQ('policy', 'T', 'Nếu một sở giáo dục chỉ mua thêm máy tính đặt ở thư viện mà không đổi gì khác, có chắc điểm sẽ tăng mạnh không?', [
          ['Chưa chắc: trường giàu thường vừa có nhiều máy tính vừa có nguồn lực dạy học tốt hơn', null, 'Đúng: phải tách tác động của biến nhiễu.'],
          [`Chắc chắn tăng vì r = 0,${r} rất cao`, 'corr-is-causation', 'Tương quan quan sát chưa chứng minh can thiệp sẽ tạo ra kết quả.'],
          ['Chắc chắn không đổi vì r chưa bằng 1', 'r-zero-independent', 'Có thể có hoặc không có tác động thật; cần thí nghiệm để biết.']
        ], '0 1', 'Tìm biến ẩn đi kèm cả hai đại lượng.',
        [`r = 0,${r} từ dữ liệu quan sát.`, 'Hai ô đầu.', 'Dữ liệu quan sát dễ bị biến nhiễu chi phối.', 'Mua máy tính không tự động tạo ra giáo viên giỏi hay gia đình khá giả.', 'Cần thử nghiệm đối chứng (RCT) hoặc phân tích nhân quả.', 'Phân biệt dự báo (dùng r) với can thiệp (cần nhân quả).', 'Ra chính sách dựa trên tương quan quan sát mà bỏ qua biến nhiễu dễ gây lãng phí lớn.'])
      ]
    })
  },
  {
    id: '3.4-F-a', level: 'F', context: 'đọc dấu của tương quan', structure: 'base-sign', skills: ['cov-vs-r', 'unsure'],
    sample: { cov: -8 },
    draw: drawFrom({ cov: [-8, -5, 6, 9] }),
    valid: () => true,
    build: ({ cov }) => ({
      prompt: `${DATA}Hai biến X và Y có Cov(X, Y) = ${cov}, SD(X) = 4, SD(Y) = 5.`,
      fig: F([['Cov(X, Y)', cov], ['SD(X)·SD(Y)', 20], ['r', `=${n2(cov / 20)}`]]),
      steps: [
        numQ('r', 'K', 'Hệ số tương quan r bằng bao nhiêu?', cov / 20, '0 1 2', 'Chia Cov cho 4×5 = 20.',
          [`Cov = ${cov}, SDx·SDy = 20.`, 'Cả ba ô.', 'r = Cov / (SDx·SDy).', `${cov} / 20 = ${n2(cov / 20)}`, 'Cùng dấu với Cov.', 'Mẫu số dương nên r luôn giữ nguyên dấu của Cov.'],
          { tol: 0.01, wrongs: [['cov-vs-r', cov, 'Giữ nguyên Cov', 'Phải chia cho 20.']] })
      ]
    })
  },
  {
    id: '3.4-F-b', level: 'F', context: 'phân biệt tuyến tính và phi tuyến', structure: 'base-nonlinear', skills: ['r-zero-independent', 'outlier-blind', 'unsure'],
    sample: { n: 2 },
    draw: drawFrom({ n: [1, 2, 3, 4] }),
    valid: () => true,
    build: ({ n }) => ({
      prompt: `${DATA}Ba điểm (−${n}; ${n * n}), (0; 0), (+${n}; ${n * n}) xếp thành hình chữ U đối xứng Y = X².`,
      fig: F([['Hình dạng', 'Parabol chữ U'], ['Hệ số r', '=0']]),
      steps: [
        numQ('r', 'K', 'Hệ số tương quan tuyến tính r của ba điểm đối xứng này bằng bao nhiêu?', 0, '0 1', 'Nhánh trái đi xuống và nhánh phải đi lên triệt tiêu nhau.',
          ['Hai nhánh đối xứng quanh 0.', 'Hai ô.', 'Cov = 0 ⇒ r = 0.', '0', 'Không có xu hướng đường thẳng dù Y = X² chặt chẽ.', 'Luôn vẽ biểu đồ phân tán để nhận ra quan hệ phi tuyến.'],
          { wrongs: [['r-zero-independent', 1, 'Nghĩ r = 1 vì có quy luật chặt', 'r chỉ đo độ chặt của đường thẳng, không đo đường cong.']] })
      ]
    })
  },
  {
    id: '3.4-F-c', level: 'F', context: 'tách tương quan và nguyên nhân', structure: 'base-cause', skills: ['corr-is-causation', 'unsure'],
    sample: { r: 90 },
    draw: drawFrom({ r: [75, 80, 85, 90] }),
    valid: () => true,
    build: ({ r }) => ({
      prompt: `${DATA}Chiều cao và vốn từ vựng của học sinh tiểu học có r = 0,${r}.`,
      fig: F([['r', `0,${r}`], ['Biến chung', 'Độ tuổi học sinh']]),
      steps: [
        numQ('r2', 'K', `Tính r² = (0,${r})²?`, (r / 100) ** 2, '0', 'Bình phương hệ số tương quan.',
          [`r = 0,${r}.`, 'Ô đầu.', 'r² = (0,r)².', `${num((r / 100) ** 2, 4)}`, 'Dù r² cao vẫn chưa chứng minh nhân quả.'],
          { tol: 0.002, wrongs: [['corr-is-causation', 1, 'Cho rằng bằng 1', 'Phải bình phương đúng giá trị r.']] }),
        pickQ('c', 'T', 'Tăng chiều cao có trực tiếp làm tăng vốn từ vựng không?', [
          ['Không: học sinh lớn tuổi hơn thường vừa cao hơn vừa học nhiều từ hơn', null, 'Đúng: tuổi là biến nhiễu.'],
          ['Có: vì r rất gần 1', 'corr-is-causation', 'Tương quan không chứng minh nhân quả.']
        ], '0 1', 'Có yếu tố nào cùng làm tăng cả hai không?',
        ['Độ tuổi tăng làm cả chiều cao và vốn từ tăng.', 'Hai ô.', 'Tương quan ≠ nhân quả.', 'Luôn kiểm biến nền.', 'Nếu xét trong cùng một lứa tuổi, r sẽ giảm mạnh.', 'Đừng vội kết luận nguyên nhân.', 'Phát hiện biến nhiễu là chìa khóa đọc số liệu thống kê tỉnh táo.'])
      ]
    })
  }
];
export default templates;

export const contrasts = {
  'r-zero-independent': {
    title: 'Độc lập vs Phi tuyến (cùng r = 0)', cases: [
      { name: 'Độc lập', fig: F([['Đám mây điểm', 'Tản đều, không quy luật'], ['r', '0']]), hl: '0 1', text: 'Biết X không giúp đoán Y.' },
      { name: 'Hình chữ U', fig: F([['Quy luật', 'Y = X²'], ['r', '0']]), hl: '0 1', text: 'Biết X biết chắc Y, nhưng r vẫn bằng 0!' }],
    ask: 'r = 0 là do không có liên hệ hay do liên hệ cong?'
  },
  'corr-is-causation': {
    title: 'Đồng biến vs Nhân quả', cases: [
      { name: 'Biến nhiễu', fig: F([['Nhiệt độ ↑', 'Kem ↑ và Bơi ↑']]), hl: '0', text: 'r cao nhưng kem không gây đi bơi.' },
      { name: 'Can thiệp', fig: F([['Thử nghiệm ngẫu nhiên', 'Đổi X rồi đo Y']]), hl: '0', text: 'Cần đối chứng mới kết luận nguyên nhân.' }],
    ask: 'Có biến thứ ba nào kéo cả X và Y cùng tăng không?'
  },
  'cov-vs-r': {
    title: 'Cov(X, Y) vs Hệ số r', cases: [
      { name: 'Cov(X, Y)', fig: F([['Đơn vị', 'đơn vị X × đơn vị Y'], ['Miền giá trị', 'Từ −∞ đến +∞']]), hl: '0 1', text: 'Đổi đơn vị là Cov đổi.' },
      { name: 'r', fig: F([['Đơn vị', 'Không đơn vị'], ['Miền giá trị', 'Luôn trong [−1; 1]']]), hl: '0 1', text: 'Đổi đơn vị dương, r đứng yên.' }],
    ask: 'Bạn đã chia Cov cho SD(X)·SD(Y) chưa?'
  }
};
contrasts['outlier-blind'] = contrasts['r-zero-independent'];
contrasts.default = contrasts['r-zero-independent'];
