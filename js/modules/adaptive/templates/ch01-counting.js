/** Bài 1.3 · Quy tắc đếm. 9 mẫu S và 3 bài nền. Hai câu quyết định trước khi tính: có thứ tự không, có lặp không. */
import { T, B, F, G } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, span, apart, pc } from './steps.js';

export const errors = {
  'count-order': { dim: 'C', label: 'Nhầm có thứ tự với không thứ tự' },
  'count-replacement': { dim: 'C', label: 'Nhầm được lặp với không lặp' },
  'count-overlap': { dim: 'C', label: 'Đếm trùng một cách chọn nhiều lần' },
  'count-partition-label': { dim: 'C', label: 'Nhầm nhóm có tên với nhóm không tên', root: 'count-order' },
  'equiprobability-assumption': { dim: 'T', label: 'Coi mọi kết quả đếm được là đồng khả năng' },
  'add-not-multiply': { dim: 'K', label: 'Cộng số cách khi phải nhân' }
};
/** Tích giảm dần n(n−1)…, k thừa số. */
const falling = (n, k) => Array.from({ length: k }, (_, i) => n - i).reduce((s, v) => s * v, 1);
const choose = (n, k) => falling(n, k) / falling(k, k);
const chain = (n, k) => Array.from({ length: k }, (_, i) => n - i).join(' × ');
const DATA = 'Tình huống giả lập. ';

const templates = [
  {
    id: '1.3-S1-a', level: 'S1', context: 'phân vai kiểm thử', structure: 'roles-vs-group', skills: ['count-order', 'count-replacement', 'add-not-multiply'],
    sample: { n: 8 },
    draw: drawFrom({ n: span(5, 14) }),
    valid: ({ n }) => n >= 5,
    build: ({ n }) => ({
      prompt: `${DATA}Đội có ${n} người. Chọn 3 người: một viết kịch bản, một chạy thử, một ghi lỗi. Mỗi người giữ nhiều nhất một vai.`,
      fig: G(['Viết', 'Chạy', 'Ghi'], [['An', 'Bình', 'Chi'], ['An', 'Bình', 'Dũng']], [['Có ba vai khác nhau', `=${falling(n, 3)}`], ['Chỉ chọn nhóm', `=${choose(n, 3)}`]]),
      steps: [
        pickQ('order', 'C', 'Đổi việc của An và Bình thì có thành một cách phân công khác không?', [['Có, vì ba vai khác nhau', null, 'Đúng: thứ tự có nghĩa.'], ['Không, vì vẫn ba người đó', 'count-order', 'Cùng nhóm người nhưng việc của mỗi người đã đổi.'], ['Có, vì một người được giữ hai vai', 'count-replacement', 'Đề nói mỗi người nhiều nhất một vai.']],
          '0', 'So hai dòng đầu trong nhóm {An, Bình, Chi}.',
          ['Ba vai: viết, chạy, ghi.', 'Một nhóm ba người, sáu dòng phân vai.', 'Đổi chỗ mà ra kết quả khác thì có thứ tự.', 'Dòng “Viết: An” và “Viết: Bình” là hai bản phân công.', 'Nếu cả ba cùng làm một việc như nhau thì đổi chỗ không tạo cách mới.', 'Thử đổi hai người rồi đọc lại bản phân công.']),
        numQ('roles', 'K', 'Có bao nhiêu cách phân ba vai?', falling(n, 3), 'c0', 'Mỗi vai chọn một người còn lại.',
          [`${n} người, 3 vai, không lặp.`, 'Ô “Có ba vai khác nhau”.', 'Chọn lần lượt thì nhân: n(n−1)(n−2).', `${chain(n, 3)} = ${falling(n, 3)}`, 'Đủ ba thừa số, giảm dần một đơn vị.'],
          { unit: 'cách', wrongs: [['count-order', choose(n, 3), 'Chia thêm cho 3!', 'Chia 3! là khi không phân vai.'], ['count-replacement', n ** 3, `Tính ${n}³`, 'Người đã nhận vai không được chọn lại.'], ['add-not-multiply', 3 * n - 3, 'Cộng số lựa chọn', 'Các lựa chọn nối tiếp nhau thì nhân.']] }),
        numQ('group', 'K', 'Nếu chỉ chọn 3 người, không phân vai, có bao nhiêu cách?', choose(n, 3), 'c0 c1', 'Mỗi nhóm đã xuất hiện mấy lần ở câu trên?',
          [`${falling(n, 3)} cách phân vai.`, 'Mỗi khối là một nhóm, bên trong có 6 dòng.', 'Mỗi nhóm bị đếm 3! = 6 lần nên chia 6.', `${falling(n, 3)} / 6 = ${choose(n, 3)}`, `Nhân lại với 6 được ${falling(n, 3)}.`, 'Bỏ vai đi, sáu dòng nhập thành một nhóm.'],
          { unit: 'cách', wrongs: [['count-order', falling(n, 3), 'Giữ nguyên số cách phân vai', 'Sáu cách phân vai của cùng ba người giờ chỉ là một.'], ['count-overlap', falling(n, 3) / 3, 'Chia cho 3', 'Ba người có 3! = 6 cách đổi chỗ, không phải 3.']] })
      ]
    })
  },
  {
    id: '1.3-S1-b', level: 'S1', context: 'mã khóa tủ đồ', structure: 'repeat-allowed', skills: ['count-replacement', 'count-order', 'add-not-multiply'],
    sample: { n: 6, k: 3 },
    draw: drawFrom({ n: span(4, 10), k: [2, 3, 4] }),
    valid: ({ n, k }) => k < n,
    build: ({ n, k }) => ({
      prompt: `${DATA}Khóa số có ${k} vòng, mỗi vòng ${n} ký hiệu như nhau. Một mã là một dãy ${k} ký hiệu.`,
      fig: F([...Array.from({ length: k }, (_, i) => [`Vòng ${i + 1}`, `${n} lựa chọn`]), ['Số mã được lặp', `=${n ** k}`], ['Số mã không lặp', `=${falling(n, k)}`]]),
      steps: [
        numQ('repeat', 'K', 'Có bao nhiêu mã nếu ký hiệu được phép lặp lại?', n ** k, [...span(0, k)].join(' '), 'Vòng sau vẫn đủ mọi ký hiệu.',
          [`${k} vòng, mỗi vòng ${n} ký hiệu.`, 'Các ô vòng đều ghi cùng một số lựa chọn.', 'Được lặp thì mỗi bước vẫn còn n lựa chọn.', `${Array.from({ length: k }, () => n).join(' × ')} = ${n ** k}`, `Có ${k} thừa số bằng nhau.`],
          { unit: 'mã', wrongs: [['count-replacement', falling(n, k), 'Giảm dần số lựa chọn', 'Ký hiệu đã dùng vẫn được dùng lại.'], ['add-not-multiply', n * k, `Tính ${n} × ${k}`, 'Đó là số ký hiệu trên cả khóa, không phải số mã.'], ['count-order', choose(n, k), 'Tính số tổ hợp', 'Mã 1-2 và 2-1 mở hai tủ khác nhau.']] }),
        numQ('distinct', 'K', 'Có bao nhiêu mã gồm toàn ký hiệu khác nhau?', falling(n, k), String(k + 1), 'Mỗi vòng sau bớt một lựa chọn.',
          [`${k} vị trí, không lặp.`, 'Ô cuối.', 'Không lặp thì số lựa chọn giảm dần.', `${chain(n, k)} = ${falling(n, k)}`, `Phải ít hơn ${n ** k}.`, `Cấm lặp làm mất ${n ** k - falling(n, k)} mã, khóa dễ đoán hơn.`],
          { unit: 'mã', wrongs: [['count-replacement', n ** k, 'Vẫn cho lặp', 'Đề đòi các ký hiệu khác nhau.'], ['count-order', choose(n, k), 'Bỏ qua thứ tự', 'Thứ tự các vòng vẫn quan trọng.']] })
      ]
    })
  },
  {
    id: '1.3-S1-c', level: 'S1', context: 'bắt tay và tặng quà', structure: 'pairs', skills: ['count-order', 'count-overlap', 'count-replacement'],
    sample: { n: 5 },
    draw: drawFrom({ n: span(5, 14) }),
    valid: ({ n }) => n >= 5,
    build: ({ n }) => {
      const two = falling(n, 2);
      const names = span(1, Math.min(n, 5)).map((i) => `B${i}`);
      return {
        prompt: `${DATA}${n} bạn gặp nhau. Mỗi cặp bắt tay một lần. Sau đó mỗi bạn tặng mỗi bạn khác một món quà.`,
        fig: T(['Tặng \\ Nhận', ...names], names.map((a, i) => [a, ...names.map((_, j) => (i === j ? '·' : i < j ? 'bắt tay, quà' : 'quà'))])),
        steps: [
          numQ('gifts', 'K', 'Có tất cả bao nhiêu món quà?', two, names.map((_, i) => `r${i}`).join(' '), 'Quà đi từ người tặng đến người nhận: có chiều.',
            [`${n} người tặng, mỗi người tặng ${n - 1} bạn.`, 'Mọi ô ngoài đường chéo (hình vẽ năm bạn đầu).', `Có thứ tự, không lặp: A(${n}, 2) = n(n − 1).`, `${n} × ${n - 1} = ${two}`, 'Không ai tặng chính mình.'],
            { unit: 'món', wrongs: [['count-order', two / 2, 'Chia đôi', 'An tặng Bình và Bình tặng An là hai món quà.'], ['count-replacement', n * n, `Tính ${n} × ${n}`, 'Đã đếm cả trường hợp tự tặng mình.']] }),
          numQ('shakes', 'K', 'Có bao nhiêu cái bắt tay?', two / 2, names.flatMap((_, i) => names.map((__, j) => (i < j ? `${i}.${j + 1}` : ''))).filter(Boolean).join(' '), 'An bắt tay Bình cũng là Bình bắt tay An.',
            [`${two} cặp có chiều.`, 'Nửa trên đường chéo.', `Không thứ tự: C(${n}, 2) = A(${n}, 2) / 2!.`, `${two} / 2 = ${two / 2}`, `Đếm lần lượt: ${n - 1} + … + 1.`, `C(${n}, 2) là một nửa A(${n}, 2) vì mỗi cặp có hai chiều.`],
            { unit: 'lần', wrongs: [['count-order', two, 'Giữ nguyên hai chiều', 'Mỗi cái bắt tay bị đếm hai lần.'], ['count-overlap', two - n, `Trừ ${n}`, 'Cần chia đôi, không trừ.']] })
        ]
      };
    }
  },
  {
    id: '1.3-S2-a', level: 'S2', context: 'chọn bài thử trước phát hành', structure: 'forced-item', skills: ['count-order', 'count-overlap', 'count-replacement'],
    sample: { n: 12, k: 3 },
    draw: drawFrom({ n: span(9, 15), k: [3, 4] }),
    valid: ({ n, k }) => n > 2 * k,
    build: ({ n, k }) => ({
      prompt: `${DATA}Có ${n} bài thử, chỉ kịp chạy ${k} bài. Các bài chạy song song nên thứ tự không quan trọng. Trong đó có bài “đăng nhập”.`,
      fig: B([['Mọi cách chọn', choose(n, k), true], ['Có bài đăng nhập', choose(n - 1, k - 1), true], ['Không có bài đăng nhập', choose(n - 1, k), true]]),
      steps: [
        numQ('all', 'K', `Có bao nhiêu cách chọn ${k} bài?`, choose(n, k), '0', 'Chạy song song thì không có thứ tự.',
          [`${n} bài, chọn ${k}, không lặp, không thứ tự.`, 'Thanh đầu.', 'Tổ hợp: C(n, k) = n(n−1)… / k!.', `${chain(n, k)} / ${falling(k, k)} = ${choose(n, k)}`, 'Kết quả luôn là số nguyên.'],
          { unit: 'cách', wrongs: [['count-order', falling(n, k), 'Không chia k!', `Cùng ${k} bài bị đếm ${falling(k, k)} lần.`], ['count-replacement', n ** k, `Tính ${n} lũy thừa ${k}`, 'Không chạy một bài hai lần.']] }),
        numQ('with', 'K', 'Bao nhiêu cách có bài đăng nhập?', choose(n - 1, k - 1), '1', 'Giữ sẵn một chỗ cho bài đăng nhập.',
          [`Còn ${k - 1} chỗ, còn ${n - 1} bài.`, 'Thanh thứ hai.', 'Cố định phần bắt buộc, đếm phần còn lại.', `C(${n - 1}, ${k - 1}) = ${choose(n - 1, k - 1)}`, `Cộng ${choose(n - 1, k)} cách không có bài này: ${choose(n, k)}.`],
          { unit: 'cách', wrongs: [['count-overlap', choose(n, k - 1), `Vẫn chọn từ ${n} bài`, 'Bài đăng nhập đã lấy rồi, không chọn lại.'], ['count-order', falling(n - 1, k - 1), 'Không chia giai thừa', 'Các bài còn lại cũng không có thứ tự.']] }),
        pickQ('chance', 'T', 'Nếu bốc bài ngẫu nhiên đồng khả năng, cơ hội có bài đăng nhập là bao nhiêu?', [[`${k}/${n}, vì mỗi bài có cơ hội như nhau`, null, 'Đúng: tỷ số hai số đếm rút gọn thành k/n.'], ['1/2, vì chỉ có “có” và “không”', 'equiprobability-assumption', 'Hai khả năng không đồng khả năng.'], [`1/${n}, vì chỉ có một bài đăng nhập`, 'count-overlap', `Mỗi lần chọn ${k} bài nên cơ hội lớn hơn.`]],
          '0 1', 'Chia hai số đếm vừa tìm.',
          [`${choose(n - 1, k - 1)} trên ${choose(n, k)} cách.`, 'Hai thanh cùng thang đo.', 'Đồng khả năng: số cách thuận lợi / tổng số cách.', `${choose(n - 1, k - 1)}/${choose(n, k)} = ${k}/${n}.`, 'Nếu nhóm luôn ưu tiên bài đăng nhập thì phép chia này không còn dùng được.', `Đổi ra phần trăm: ${pc(k / n)}.`, 'Chọn ngẫu nhiên dễ bỏ sót bài quan trọng; hãy ghim bài đó trước.'])
      ]
    })
  },
  {
    id: '1.3-S2-b', level: 'S2', context: 'chia nhóm thực hành', structure: 'partition', skills: ['count-partition-label', 'count-order', 'count-overlap'],
    sample: { m: 3, g: 2 },
    draw: drawFrom({ m: [2, 3, 4], g: [2, 3, 4] }),
    valid: ({ m, g }) => m * g <= 9 && m * g >= 4,
    build: ({ m, g }) => {
      const n = m * g; const named = falling(n, n) / falling(g, g) ** m; const plain = named / falling(m, m);
      const sizes = Array.from({ length: m }, (_, i) => `C(${n - i * g}, ${g})`).join(' × ');
      return {
        prompt: `${DATA}Chia ${n} bạn thành ${m} nhóm, mỗi nhóm ${g} bạn. Lần đầu mỗi nhóm nhận một đề tài khác nhau. Lần sau mọi nhóm làm cùng một đề.`,
        fig: B([['Nhóm có tên đề tài', named, true], ['Số cách đổi tên nhóm', falling(m, m)], ['Nhóm không tên', plain, true]]),
        steps: [
          numQ('named', 'K', 'Lần đầu có bao nhiêu cách chia?', named, '0', 'Chọn người cho đề tài 1, rồi đề tài 2, …',
            [`${n} bạn, ${m} đề tài khác nhau.`, 'Thanh đầu.', 'Chọn lần lượt cho từng đề tài rồi nhân.', `${sizes} = ${named}`, 'Bước cuối chỉ còn một cách.'],
            { unit: 'cách', wrongs: [['count-partition-label', plain, `Chia thêm ${m}!`, 'Đề tài khác nhau nên đổi hai nhóm cho nhau là cách mới.'], ['count-order', falling(n, n), 'Tính n giai thừa', 'Trong một nhóm, thứ tự các bạn không quan trọng.']] }),
          numQ('plain', 'K', 'Lần sau có bao nhiêu cách chia?', plain, '0 1 2', 'Đổi chỗ hai nhóm có tạo cách mới không?',
            [`${named} cách khi có tên.`, 'Thanh cuối ngắn hơn đúng số lần ở thanh giữa.', `Nhóm không tên: chia cho ${m}! cách đổi tên.`, `${named} / ${falling(m, m)} = ${plain}`, `Nhân lại ${falling(m, m)} được ${named}.`, 'Luôn hỏi: các nhóm có phân biệt được không?'],
            { unit: 'cách', wrongs: [['count-partition-label', named, 'Giữ nguyên kết quả có tên', 'Hai cách chỉ khác tên nhóm giờ là một.'], ['count-overlap', named / m, `Chia cho ${m}`, `Có ${m}! cách đổi tên, không phải ${m}.`]] })
        ]
      };
    }
  },
  {
    id: '1.3-S2-c', level: 'S2', context: 'mã giảm giá ngẫu nhiên', structure: 'distinct-probability', skills: ['count-replacement', 'equiprobability-assumption', 'count-order'],
    sample: { n: 10, k: 3 },
    draw: drawFrom({ n: [5, 6, 8, 10, 12], k: [2, 3, 4] }),
    valid: ({ n, k }) => k < n && apart([falling(n, k) / n ** k, 1 - falling(n, k) / n ** k, choose(n, k) / n ** k, 0.5], 0.008),
    build: ({ n, k }) => ({
      prompt: `${DATA}Máy sinh mã ${k} ký tự, mỗi vị trí chọn đồng khả năng và độc lập trong ${n} ký tự. Cần biết khả năng mã không có ký tự lặp.`,
      fig: B([['Mọi mã', n ** k, true], ['Mã không lặp', falling(n, k), true]]),
      steps: [
        numQ('all', 'K', 'Có tất cả bao nhiêu mã?', n ** k, '0', 'Mỗi vị trí đều đủ lựa chọn.',
          [`${k} vị trí, ${n} ký tự, được lặp.`, 'Thanh đầu.', 'Được lặp: nhân k thừa số bằng nhau.', `${Array.from({ length: k }, () => n).join(' × ')} = ${n ** k}`, 'Kể cả mã có ký tự giống nhau.'],
          { unit: 'mã', wrongs: [['count-replacement', falling(n, k), 'Loại mã có ký tự lặp', 'Câu này hỏi mọi mã.'], ['add-not-multiply', n * k, `Tính ${n} × ${k}`, 'Các vị trí nối tiếp thì nhân số cách.']] }),
        numQ('good', 'K', 'Bao nhiêu mã không có ký tự lặp?', falling(n, k), '1', 'Bớt dần số lựa chọn.',
          [`${k} vị trí, mỗi ký tự dùng một lần.`, 'Thanh thứ hai.', 'Không lặp, có thứ tự: chỉnh hợp.', `${chain(n, k)} = ${falling(n, k)}`, `Nhỏ hơn ${n ** k}.`],
          { unit: 'mã', wrongs: [['count-order', choose(n, k), 'Bỏ thứ tự', 'AB và BA là hai mã.'], ['count-replacement', n ** k, 'Vẫn cho lặp', 'Đề đòi không lặp.']] }),
        numQ('prob', 'K', 'Xác suất mã không có ký tự lặp?', falling(n, k) / n ** k, '0 1', 'Tử và mẫu phải đếm cùng một kiểu.',
          [`${falling(n, k)} trên ${n ** k} mã.`, 'Thanh hai so với thanh một.', 'Mọi mã đồng khả năng nên chia số mã.', `${falling(n, k)}/${n ** k} = ${pc(falling(n, k) / n ** k)}`, 'Cả tử lẫn mẫu đều tính thứ tự.', `Khoảng ${pc(1 - falling(n, k) / n ** k, 0)} mã có ký tự lặp, đừng coi đó là lỗi của máy.`],
          { pct: true, wrongs: [['count-order', choose(n, k) / n ** k, 'Tử không thứ tự, mẫu có thứ tự', 'Hai số đếm phải cùng kiểu.'], ['equiprobability-assumption', 0.5, 'Coi “lặp” và “không lặp” ngang nhau', 'Hai nhóm có số mã khác nhau.'], ['count-replacement', 1 - falling(n, k) / n ** k, 'Tính phần có lặp', 'Đó là biến cố đối.']] })
      ]
    })
  },
  {
    id: '1.3-S3-a', level: 'S3', transfer: true, context: 'cấu hình pipeline dữ liệu', structure: 'ordered-times', skills: ['count-order', 'add-not-multiply', 'count-replacement'],
    sample: { n: 5, k: 2, m: 3, t: 6 },
    draw: drawFrom({ n: [4, 5, 6], k: [2, 3], m: [2, 3, 4, 5], t: [4, 5, 6, 8, 10, 12] }),
    valid: ({ n, k, m, t }) => { const all = falling(n, k) * m; const h = all * t / 60; return k < n && h > 5 && h <= 60 && h * 4 % 1 === 0 && all / falling(k, k) * t / 60 < h - 1 && (falling(n, k) + m) * t / 60 < h - 1; },
    build: ({ n, k, m, t }) => {
      const pre = falling(n, k); const all = pre * m; const hours = all * t / 60;
      return {
        prompt: `${DATA}Pipeline gồm ${k} bước xử lý khác nhau chọn trong ${n} bước, chạy theo thứ tự có ảnh hưởng kết quả, rồi một trong ${m} mô hình. Thử một cấu hình mất ${t} phút.`,
        fig: F([['Cách xếp các bước', `=${pre}`], ['Số mô hình', String(m)], ['Tổng cấu hình', `=${all}`], ['Thời gian thử hết', `=${String(hours).replace('.', ',')} giờ`]]),
        steps: [
          numQ('pre', 'K', 'Có bao nhiêu cách xếp các bước xử lý?', pre, '0', 'Đổi thứ tự bước thì kết quả đổi.',
            [`${k} bước từ ${n}, không lặp, có thứ tự.`, 'Ô đầu.', 'Chỉnh hợp: nhân giảm dần.', `${chain(n, k)} = ${pre}`, 'Chuẩn hóa rồi lọc khác lọc rồi chuẩn hóa.'],
            { unit: 'cách', wrongs: [['count-order', choose(n, k), 'Bỏ qua thứ tự', 'Đề nói thứ tự có ảnh hưởng.'], ['count-replacement', n ** k, 'Cho lặp bước', 'Các bước phải khác nhau.']] }),
          numQ('hours', 'K', 'Thử hết mọi cấu hình mất bao nhiêu giờ?', hours, '0 1 2 3', 'Nhân với số mô hình trước, rồi đổi phút ra giờ.',
            [`${pre} cách xếp, ${m} mô hình, ${t} phút mỗi lần.`, 'Đi từ trái sang phải trên hình.', 'Hai lựa chọn độc lập thì nhân.', `${pre} × ${m} = ${all}; ${all} × ${t} / 60 = ${String(hours).replace('.', ',')}`, 'Kiểm đơn vị: phút chia 60 ra giờ.'],
            { unit: 'giờ', wrongs: [['add-not-multiply', (pre + m) * t / 60, `Cộng ${pre} + ${m}`, 'Mỗi cách xếp đi với mọi mô hình.'], ['count-order', choose(n, k) * m * t / 60, 'Bỏ thứ tự bước', 'Mất các cách chỉ khác thứ tự.']] }),
          pickQ('act', 'T', 'Bạn chỉ có 5 giờ máy. Nên làm gì?', [['Thử một phần ngẫu nhiên và ghi rõ đã bỏ gì', null, 'Đúng: giữ được tính đại diện và nói thật giới hạn.'], ['Bỏ thứ tự các bước cho ít cấu hình đi', 'count-order', 'Bỏ thứ tự là bỏ những cấu hình cho kết quả khác.'], ['Thử tới khi hết giờ theo thứ tự danh sách', 'equiprobability-assumption', 'Các cấu hình cuối danh sách không bao giờ được thử.']],
            '2 3', 'Phần không thử có bị chọn lệch không?',
            [`Cần ${String(hours).replace('.', ',')} giờ, có 5 giờ.`, 'Ô cuối vượt ngân sách.', 'Khi không thử hết, chọn ngẫu nhiên để không lệch về một kiểu.', 'Danh sách thường xếp theo bước đầu, nên dừng giữa chừng chỉ thử vài bước đầu.', 'Nếu biết trước vài bước vô ích thì loại chúng có lý do.', 'Ghi số cấu hình đã thử trên tổng số.', 'Kết luận chỉ là “tốt nhất trong số đã thử”.'])
        ]
      };
    }
  },
  {
    id: '1.3-S3-b', level: 'S3', transfer: true, context: 'hộp bánh nhiều vị', structure: 'multiset', skills: ['count-replacement', 'count-order', 'equiprobability-assumption'],
    sample: { n: 5 },
    draw: drawFrom({ n: span(4, 12) }),
    valid: ({ n }) => n >= 4 && n !== 6,
    build: ({ n }) => {
      const same = n; const diff = choose(n, 2); const all = same + diff;
      return {
        prompt: `${DATA}Hộp hai bánh, chọn trong ${n} vị. Hai bánh được cùng vị. Hộp không phân biệt bánh nào đặt trước.`,
        fig: B([['Hộp hai bánh cùng vị', same], ['Hộp hai vị khác nhau', diff, true], ['Mọi loại hộp', all, true], ['Dãy bốc lần lượt', n * n, true]]),
        steps: [
          numQ('diff', 'K', 'Có bao nhiêu loại hộp gồm hai vị khác nhau?', diff, '1', 'Dâu–chanh và chanh–dâu là một hộp.',
            [`Chọn 2 vị trong ${n}, không thứ tự.`, 'Thanh thứ hai.', 'Tổ hợp chập 2.', `${n} × ${n - 1} / 2 = ${diff}`, 'Mỗi hộp chỉ kể một lần.'],
            { unit: 'loại', wrongs: [['count-order', n * (n - 1), 'Tính cả thứ tự', 'Hộp không phân biệt bánh trước, bánh sau.'], ['count-replacement', n * n, `Tính ${n} × ${n}`, 'Đã tính cả hộp cùng vị và cả thứ tự.']] }),
          numQ('all', 'K', 'Tất cả có bao nhiêu loại hộp?', all, '0 1 2', 'Thêm các hộp cùng vị.',
            [`${same} hộp cùng vị, ${diff} hộp khác vị.`, 'Hai thanh đầu ghép lại.', 'Được lặp, không thứ tự: tách thành hai trường hợp rời nhau.', `${same} + ${diff} = ${all}`, `Công thức C(n + 1, 2) cũng cho ${all}.`],
            { unit: 'loại', wrongs: [['count-replacement', diff, 'Quên hộp cùng vị', 'Đề cho phép hai bánh cùng vị.'], ['count-order', n * n, 'Đếm dãy có thứ tự', 'Mỗi hộp khác vị bị đếm hai lần.']] }),
          pickQ('chance', 'T', `Máy bốc lần lượt hai bánh, mỗi lần đồng khả năng trong ${n} vị. Xác suất ra một hộp khác vị cho trước, ví dụ dâu–chanh?`, [[`2/${n * n}, vì có hai thứ tự bốc`, null, 'Đúng: dãy mới đồng khả năng, không phải loại hộp.'], [`1/${all}, vì có ${all} loại hộp`, 'equiprobability-assumption', 'Hộp khác vị dễ ra gấp đôi hộp cùng vị.'], [`1/${diff}, vì có ${diff} hộp khác vị`, 'count-replacement', 'Máy cũng có thể ra hộp cùng vị.']],
            '3', 'Cái gì đồng khả năng: loại hộp hay dãy bốc?',
            [`${n * n} dãy bốc đồng khả năng.`, 'Thanh cuối là số dãy.', 'Chỉ được chia khi mẫu số gồm các kết quả đồng khả năng.', 'Dâu–chanh ra từ hai dãy; dâu–dâu chỉ ra từ một dãy.', `Nếu máy chọn thẳng một loại hộp trong ${all} loại thì 1/${all} mới đúng.`, `Cộng thử: ${same} × 1 + ${diff} × 2 = ${n * n} dãy.`, 'Đếm đúng số loại chưa đủ để có xác suất đúng.'])
        ]
      };
    }
  },
  {
    id: '1.3-S3-c', level: 'S3', transfer: true, context: 'ca trực có người lâu năm', structure: 'at-least-one-count', skills: ['count-overlap', 'count-order', 'equiprobability-assumption'],
    sample: { n: 9, s: 3 },
    draw: drawFrom({ n: span(7, 13), s: [2, 3, 4] }),
    valid: ({ n, s }) => n - s >= 4 && apart([choose(n, 3) - choose(n - s, 3), s * choose(n - 1, 2), s * choose(n - s, 2), choose(n - s, 3)], 0.5),
    build: ({ n, s }) => {
      const all = choose(n, 3); const bad = choose(n - s, 3); const good = all - bad; const twice = s * choose(n - 1, 2);
      return {
        prompt: `${DATA}Tổ có ${n} người, ${s} người lâu năm. Ca trực gồm 3 người như nhau, cần ít nhất một người lâu năm.`,
        fig: B([['Mọi ca trực', all], ['Ca không có người lâu năm', bad, true], ['Ca hợp lệ', good, true], ['Chọn 1 lâu năm rồi 2 người bất kỳ', twice, true]]),
        steps: [
          numQ('bad', 'K', 'Bao nhiêu ca không có người lâu năm nào?', bad, '0 1', 'Chỉ chọn từ những người còn lại.',
            [`${n - s} người không lâu năm, chọn 3.`, 'Thanh thứ hai.', 'Tổ hợp chập 3.', `C(${n - s}, 3) = ${bad}`, `Ít hơn ${all}.`],
            { unit: 'ca', wrongs: [['count-order', falling(n - s, 3), 'Tính cả thứ tự', 'Ba người trong ca như nhau.'], ['count-overlap', choose(n, 3) - s, `Trừ ${s} khỏi tổng`, 'Phải loại cả các ca, không loại người.']] }),
          numQ('good', 'K', 'Bao nhiêu ca hợp lệ?', good, '0 1 2', 'Dùng phần bù.',
            [`${all} ca, ${bad} ca không đạt.`, 'Lấy thanh đầu bớt thanh thứ hai.', '“Ít nhất một” là phần bù của “không có ai”.', `${all} − ${bad} = ${good}`, `Không thể vượt ${all}.`],
            { unit: 'ca', wrongs: [['count-overlap', twice, 'Chọn 1 lâu năm rồi 2 người bất kỳ', 'Ca có hai người lâu năm bị đếm hai lần.'], ['count-overlap', s * choose(n - s, 2), 'Chỉ đếm ca có đúng một người lâu năm', 'Bỏ sót ca có hai người trở lên.'], ['count-order', good * 6, 'Nhân thêm 3!', 'Ca trực không có thứ tự.']] }),
          pickQ('why', 'C', `Vì sao cách “chọn 1 lâu năm rồi 2 người bất kỳ” cho số lớn hơn?`, [['Vì ca có hai người lâu năm được đếm hơn một lần', null, 'Đúng: ai được chọn “trước” không quan trọng nhưng cách này lại phân biệt.'], ['Vì cách này cho phép một người trực hai chỗ', 'count-replacement', 'Hai người sau chọn từ những người còn lại, không lặp.'], ['Vì cách này tính cả ca không đạt', 'count-order', 'Mọi ca tạo ra đều có người lâu năm.']],
            '2 3', 'Lấy một ca có An và Bình đều lâu năm, xem được tạo ra mấy lần.',
            [`${twice} so với ${good}.`, 'Hai thanh cuối.', 'Mỗi kết quả phải được tạo ra đúng một lần.', 'Ca {An, Bình, Chi}: chọn An trước hay Bình trước đều ra cùng ca.', 'Nếu tổ chỉ có một người lâu năm thì hai cách cho cùng kết quả.', 'Thử với tổ nhỏ rồi liệt kê.', 'Gặp “ít nhất một”, nghĩ tới phần bù trước.'])
        ]
      };
    }
  },
  {
    id: '1.3-F-a', level: 'F', context: 'cấu hình kiểm thử', structure: 'base-product', skills: ['add-not-multiply', 'count-replacement', 'unsure'],
    sample: { a: 4, b: 6 },
    draw: drawFrom({ a: span(3, 7), b: span(4, 9) }),
    valid: ({ a, b }) => a < b,
    build: ({ a, b }) => ({
      prompt: `Cần kiểm thử ứng dụng trên ${a} loại thiết bị và ${b} phiên bản hệ điều hành. Một cấu hình gồm một thiết bị và một phiên bản.`,
      fig: T(['', ...span(1, b).map((j) => `P${j}`)], span(1, a).map((i) => [`Máy ${i}`, ...span(1, b).map(() => '•')])),
      steps: [numQ('sets', 'K', 'Có bao nhiêu cấu hình khác nhau?', a * b, span(0, a - 1).map((i) => `r${i}`).join(' '), 'Mỗi thiết bị đi với mọi phiên bản.',
        [`${a} thiết bị, ${b} phiên bản.`, 'Mỗi dấu chấm là một cấu hình.', 'Chọn thiết bị rồi mới chọn phiên bản: nhân.', `${a} × ${b} = ${a * b}`, 'Đếm một hàng rồi nhân số hàng.', 'Chọn nối tiếp thì nhân; chọn một trong hai loại thì mới cộng.'],
        { unit: 'cấu hình', wrongs: [['add-not-multiply', a + b, `Cộng ${a} + ${b}`, 'Đó là số thiết bị cộng số phiên bản, không phải số cấu hình.']] })]
    })
  },
  {
    id: '1.3-F-b', level: 'F', context: 'thứ tự chạy tác vụ', structure: 'base-factorial', skills: ['count-replacement', 'count-order', 'add-not-multiply'],
    sample: { n: 4 },
    draw: drawFrom({ n: [3, 4, 5, 6] }),
    valid: ({ n }) => n >= 3,
    build: ({ n }) => ({
      prompt: `Có ${n} tác vụ khác nhau phải chạy lần lượt, mỗi tác vụ đúng một lần.`,
      fig: F([...span(1, n).map((i) => [`Lượt ${i}`, `còn ${n - i + 1} tác vụ để chọn`]), ['Số thứ tự chạy', `=${falling(n, n)}`]]),
      steps: [numQ('line', 'K', 'Có bao nhiêu thứ tự chạy khác nhau?', falling(n, n), span(0, n).join(' '), 'Tác vụ đã chạy thì không chọn lại.',
        [`${n} lượt, ${n} tác vụ.`, 'Số lựa chọn giảm dần từng lượt.', 'Nhân số lựa chọn ở mỗi lượt.', `${chain(n, n)} = ${falling(n, n)}`, 'Thừa số cuối là 1.', `Tích này viết gọn là ${n}!.`],
        { unit: 'thứ tự', wrongs: [['count-replacement', n ** n, 'Giữ nguyên số lựa chọn', 'Một tác vụ không chạy hai lần.'], ['add-not-multiply', n * (n + 1) / 2, 'Cộng các lựa chọn', 'Các lượt nối tiếp nhau thì nhân.']] })]
    })
  },
  {
    id: '1.3-F-c', level: 'F', context: 'danh sách bị lặp tên', structure: 'base-divide', skills: ['count-order', 'count-overlap', 'unsure'],
    sample: { g: 12, k: 2 },
    draw: drawFrom({ g: span(10, 30), k: [2, 3] }),
    valid: ({ g }) => g >= 10,
    build: ({ g, k }) => {
      const rep = falling(k, k);
      return {
        prompt: `Danh sách ghi ${g * rep} dòng. Mỗi nhóm ${k} bạn bị ghi lại theo mọi thứ tự, nên xuất hiện ${rep} dòng.`,
        fig: B([['Số dòng', g * rep], ['Số dòng của mỗi nhóm', rep], ['Số nhóm', g, true]]),
        steps: [numQ('groups', 'K', 'Thật ra có bao nhiêu nhóm?', g, '0 1 2', 'Mỗi nhóm chiếm bao nhiêu dòng?',
          [`${g * rep} dòng, mỗi nhóm ${rep} dòng.`, 'Thanh đầu chia cho thanh giữa.', 'Bị lặp đều thì chia cho số lần lặp.', `${g * rep} / ${rep} = ${g}`, `${g} × ${rep} = ${g * rep}.`, 'Đây chính là lý do tổ hợp chia cho k!.'],
          { unit: 'nhóm', wrongs: [['count-order', g * rep, 'Lấy số dòng', 'Các dòng của cùng một nhóm chỉ là một nhóm.'], ['count-overlap', g * rep - rep, 'Trừ số lần lặp', 'Mọi nhóm đều bị lặp nên phải chia.']] })]
      };
    }
  }
];
export default templates;

const PAIR = T(['Có thứ tự', 'Không thứ tự'], [['A rồi B', '{A, B}'], ['B rồi A', '{A, B}'], ['A rồi C', '{A, C}'], ['C rồi A', '{A, C}']]);
export const contrasts = {
  'count-order': {
    title: 'Có vai và không vai', cases: [
      { name: 'Có vai', fig: PAIR, hl: 'c0', text: 'Bốn dòng là bốn kết quả.' },
      { name: 'Không vai', fig: PAIR, hl: 'c1', text: 'Chỉ còn hai nhóm, mỗi nhóm lặp 2! = 2 lần.' }],
    ask: 'Đổi chỗ hai người thì kết quả có khác không?'
  },
  'count-replacement': {
    title: 'Dùng lại được và không dùng lại được', cases: [
      { name: 'Được lặp', fig: F([['Chỗ 1', '4 lựa chọn'], ['Chỗ 2', '4 lựa chọn']]), hl: '1', text: '4 × 4 = 16.' },
      { name: 'Không lặp', fig: F([['Chỗ 1', '4 lựa chọn'], ['Chỗ 2', '3 lựa chọn']]), hl: '1', text: '4 × 3 = 12. Cái đã dùng bị loại.' }],
    ask: 'Sau khi chọn lần một, cái đó còn được chọn nữa không?'
  },
  'count-overlap': {
    title: 'Mỗi kết quả phải được đếm đúng một lần', cases: [
      { name: 'Đếm trùng', fig: T(['Chọn trước', 'Chọn sau', 'Ca trực'], [['An', 'Bình', '{An, Bình}'], ['Bình', 'An', '{An, Bình}']]), hl: 'r0 r1', text: 'Hai dòng cho cùng một ca.' },
      { name: 'Dùng phần bù', fig: B([['Mọi ca', 10], ['Ca không đạt', 3], ['Ca đạt', 7]]), hl: '0 1 2', text: '10 − 3 = 7, không ca nào bị lặp.' }],
    ask: 'Một kết quả có thể sinh ra theo mấy đường?'
  },
  'equiprobability-assumption': {
    title: 'Loại kết quả và kết quả đồng khả năng', cases: [
      { name: 'Loại kết quả', fig: T(['Hai đồng xu', 'Số dãy'], [['Hai sấp', 1], ['Một sấp', 2], ['Không sấp', 1]]), hl: 'c0', text: 'Có ba loại, nhưng không phải mỗi loại 1/3.' },
      { name: 'Dãy đồng khả năng', fig: T(['Hai đồng xu', 'Số dãy'], [['Hai sấp', 1], ['Một sấp', 2], ['Không sấp', 1]]), hl: 'c1', text: '“Một sấp” gồm hai dãy nên xác suất 2/4.' }],
    ask: 'Cái đang nằm ở mẫu số có đồng khả năng không?'
  }
};
contrasts['count-partition-label'] = contrasts['count-order'];
contrasts['add-not-multiply'] = contrasts['count-replacement'];
contrasts.default = contrasts['count-order'];
