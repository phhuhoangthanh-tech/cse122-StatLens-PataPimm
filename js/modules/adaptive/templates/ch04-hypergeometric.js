/** Bài 4.2 · Phân phối Siêu bội H(N, K, n). 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { combinations, hypergeometricPMF } from '../../lens-math.js';
import { binomialPMF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'use-binomial-instead': { dim: 'C', label: 'Dùng Nhị thức (có hoàn lại) cho bài rút không hoàn lại từ lô nhỏ' },
  'support-bounds': { dim: 'C', label: 'Cho rằng X luôn bắt đầu từ 0 và lên tới n, quên chặn dưới/trên của miền giá trị' },
  'wrong-hyper-count': { dim: 'K', label: 'Quên nhân C(N−K, n−k) (phần chọn sản phẩm tốt) hoặc sai mẫu C(N, n)' },
  'large-N-rule': { dim: 'T', label: 'Không nhận ra khi nào n/N nhỏ cho phép xấp xỉ Nhị thức' }
};
const DATA = 'Dữ liệu giả lập. ';
const n4 = (v) => num(v, 4);

const templates = [
  {
    id: '4.2-S1-a', level: 'S1', context: 'lô 5 linh kiện có 2 lỗi rút 2 không hoàn lại', structure: 'classic-5-2-2', skills: ['use-binomial-instead', 'wrong-hyper-count', 'support-bounds'],
    sample: { N: 5, K: 2, n: 2 },
    draw: drawFrom({ N: [5, 6, 8], K: [2, 3], n: [2, 3] }),
    valid: ({ N, K, n }) => { const h = hypergeometricPMF(2, N, K, n); const b = binomialPMF(2, n, K / N); return K >= 2 && n >= 2 && K < N && apart([h, b], 0.015); },
    build: ({ N, K, n }) => {
      const h = hypergeometricPMF(2, N, K, n); const b = binomialPMF(2, n, K / N);
      const num1 = combinations(K, 2); const num2 = combinations(N - K, n - 2); const den = combinations(N, n);
      return {
        prompt: `${DATA}Lô có N = ${N} linh kiện trong đó K = ${K} chiếc bị lỗi. Rút ngẫu nhiên n = ${n} chiếc KHÔNG HOÀN LẠI.`,
        fig: T(['Mô hình', 'Cơ chế rút', 'P(X = 2)'], [['Siêu bội H', 'Không hoàn lại', `=${n4(h)}`], ['Nhị thức B', 'Có hoàn lại (sai bối cảnh)', `=${n4(b)}`]]),
        steps: [
          numQ('den', 'K', `Có tất cả bao nhiêu cách chọn ${n} chiếc từ ${N} chiếc?`, den, 'r0', 'Tính C(N, n).',
            [`N = ${N}, n = ${n}.`, 'Hàng Siêu bội.', 'Mẫu số là C(N, n).', `C(${N}, ${n}) = ${den}`, 'Là không gian mẫu đồng khả năng.'],
            { unit: 'cách', wrongs: [['wrong-hyper-count', N ** n, 'Tính Nⁿ', 'Không hoàn lại và không kể thứ tự nên dùng tổ hợp C(N, n).']] }),
          numQ('prob', 'K', 'Xác suất gặp đúng 2 chiếc lỗi P(X = 2) là bao nhiêu?', h, 'r0 r1', 'Tử số gồm cả chọn 2 lỗi từ K và chọn (n−2) tốt từ (N−K).',
            [`C(${K},2) = ${num1}, C(${N - K},${n - 2}) = ${num2}, C(${N},${n}) = ${den}.`, 'So hai hàng.', 'P(X = 2) = C(K,2)·C(N−K, n−2) / C(N, n).', `${num1}×${num2}/${den} = ${n4(h)}`, `Nhỏ hơn Nhị thức (${n4(b)}) vì rút không hoàn lại.`, 'Rút không hoàn lại từ lô nhỏ luôn làm thay đổi tỷ lệ còn lại nên phải dùng Siêu bội.'],
            { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', b, 'Dùng công thức Nhị thức (có hoàn lại)', 'Lô nhỏ và rút không hoàn lại nên xác suất đổi sau mỗi lần rút.'], ['wrong-hyper-count', num1 / den, 'Quên nhân C(N−K, n−2)', 'Còn phải chọn đủ các sản phẩm tốt đi kèm.']] })
        ]
      };
    }
  },
  {
    id: '4.2-S1-b', level: 'S1', context: 'chặn dưới dương khi rút nhiều hơn số sản phẩm tốt', structure: 'nonzero-lower-bound', skills: ['support-bounds', 'use-binomial-instead', 'wrong-hyper-count'],
    sample: { N: 8, K: 6, n: 5 },
    draw: drawFrom({ N: [8, 9, 10], K: [6, 7], n: [5, 6] }),
    valid: ({ N, K, n }) => n - (N - K) >= 1 && K < N && n < N,
    build: ({ N, K, n }) => {
      const lo = Math.max(0, n - (N - K)); const hi = Math.min(n, K);
      return {
        prompt: `${DATA}Hộp có N = ${N} sản phẩm gồm K = ${K} lỗi và ${N - K} tốt. Rút không hoàn lại n = ${n} sản phẩm. Gọi X là số sản phẩm lỗi rút được.`,
        fig: F([['Số tốt N − K', N - K], ['Số rút n', n], ['Nhỏ nhất X', `=${lo}`], ['Lớn nhất X', `=${hi}`]]),
        steps: [
          numQ('lo', 'K', 'Giá trị nhỏ nhất mà X có thể nhận là bao nhiêu?', lo, '0 1 2', 'Ngay cả khi rút hết toàn bộ sản phẩm tốt, vẫn thiếu bao nhiêu sản phẩm?',
            [`Chỉ có ${N - K} sản phẩm tốt, nhưng rút tới ${n}.`, 'Ba ô đầu.', 'min X = max(0, n − (N − K)).', `${n} − ${N - K} = ${lo}`, 'Do đó P(X = 0) = 0 chắc chắn.'],
            { unit: 'lỗi', wrongs: [['support-bounds', 0, 'Nghĩ X luôn bắt đầu từ 0', `Chỉ có ${N - K} sản phẩm tốt nên không thể rút ${n} cái đều tốt.`]] }),
          numQ('hi', 'K', 'Giá trị lớn nhất mà X có thể nhận là bao nhiêu?', hi, '1 3', 'Không thể vượt quá cỡ mẫu n và cũng không vượt quá tổng lỗi K.',
            [`n = ${n}, K = ${K}.`, 'Ô 2 và ô 4.', 'max X = min(n, K).', `min(${n}, ${K}) = ${hi}`, `Miền giá trị là [${lo}; ${hi}].`, 'Xác định đúng miền giá trị [max(0, n−(N−K)); min(n, K)] giúp tránh tính xác suất ở các điểm bất khả thi.'],
            { unit: 'lỗi', wrongs: [['support-bounds', K, 'Lấy luôn K', 'Không thể rút nhiều lỗi hơn cỡ mẫu n.']] })
        ]
      };
    }
  },
  {
    id: '4.2-S1-c', level: 'S1', context: 'chặn trên nhỏ hơn n khi số lỗi ít', structure: 'upper-bound-cap', skills: ['support-bounds', 'wrong-hyper-count', 'use-binomial-instead'],
    sample: { N: 10, K: 2, n: 4 },
    draw: drawFrom({ N: [10, 12], K: [2, 3], n: [4, 5] }),
    valid: ({ N, K, n }) => K < n && n < N,
    build: ({ N, K, n }) => {
      const p1 = hypergeometricPMF(1, N, K, n); const b1 = binomialPMF(1, n, K / N);
      return {
        prompt: `${DATA}Lô có N = ${N} sản phẩm nhưng chỉ có K = ${K} sản phẩm lỗi. Rút không hoàn lại n = ${n} sản phẩm.`,
        fig: B(Array.from({ length: n + 1 }, (_, x) => [`k=${x}`, hypergeometricPMF(x, N, K, n), x <= K])),
        steps: [
          numQ('hi', 'K', 'Số sản phẩm lỗi lớn nhất có thể rút được là bao nhiêu?', K, `${K}`, 'Cả lô chỉ có K lỗi.',
            [`K = ${K} < n = ${n}.`, `Cột k=${K}.`, 'max X = min(n, K) = K.', `min(${n}, ${K}) = ${K}`, `Mọi cột k > ${K} đều có xác suất 0.`],
            { unit: 'lỗi', wrongs: [['support-bounds', n, 'Lấy luôn cỡ mẫu n', `Lô chỉ có ${K} lỗi, không thể rút được ${n} lỗi.`]] }),
          numQ('p1', 'K', 'Tính xác suất rút được đúng 1 lỗi P(X = 1)?', p1, '1', 'Dùng C(K,1)·C(N−K, n−1) / C(N, n).',
            [`C(${K},1)·C(${N - K},${n - 1}) / C(${N},${n}).`, 'Cột k=1.', 'Công thức PMF Siêu bội.', `${n4(p1)}`, `Khác với Nhị thức (${n4(b1)}).`, 'Chặn trên của X không bao giờ vượt quá tổng số phần tử lỗi K trong lô.'],
            { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', b1, 'Dùng Nhị thức B(n, K/N)', 'Lô nhỏ N nên không hoàn lại làm lệch rõ.'], ['wrong-hyper-count', K / combinations(N, n), 'Quên nhân C(N−K, n−1)', 'Phải nhân số cách chọn các sản phẩm tốt.']] })
        ]
      };
    }
  },
  {
    id: '4.2-S2-a', level: 'S2', context: 'ít nhất 1 lỗi bằng biến cố đối trong lô hữu hạn', structure: 'hyper-at-least-one', skills: ['use-binomial-instead', 'wrong-hyper-count', 'support-bounds'],
    sample: { N: 10, K: 3, n: 3 },
    draw: drawFrom({ N: [8, 10, 12], K: [2, 3, 4], n: [2, 3] }),
    valid: ({ N, K, n }) => { const p0 = hypergeometricPMF(0, N, K, n); const b0 = binomialPMF(0, n, K / N); return N - K >= n && apart([1 - p0, 1 - b0, p0], 0.015); },
    build: ({ N, K, n }) => {
      const p0 = hypergeometricPMF(0, N, K, n); const ge1 = 1 - p0; const bge1 = 1 - binomialPMF(0, n, K / N);
      return {
        prompt: `${DATA}Lô N = ${N} thiết bị có K = ${K} cái lỗi. Rút kiểm tra không hoàn lại n = ${n} cái. Lô bị trả lại nếu có ÍT NHẤT 1 lỗi.`,
        fig: B(Array.from({ length: Math.min(n, K) + 1 }, (_, x) => [`k=${x}`, hypergeometricPMF(x, N, K, n), x >= 1])),
        steps: [
          numQ('p0', 'K', 'Xác suất cả n thiết bị đều tốt P(X = 0) là bao nhiêu?', p0, '0', 'Chọn cả n cái từ (N − K) cái tốt.',
            [`Có ${N - K} cái tốt.`, 'Cột k=0.', 'P(X = 0) = C(N−K, n) / C(N, n).', `C(${N - K},${n})/C(${N},${n}) = ${n4(p0)}`, 'Nhỏ hơn 1.'],
            { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', binomialPMF(0, n, K / N), 'Tính ((N−K)/N)ⁿ', 'Rút không hoàn lại làm mẫu số giảm sau mỗi lần rút.']] }),
          numQ('ge1', 'K', 'Xác suất lô bị trả lại P(X ≥ 1) là bao nhiêu?', ge1, '1', 'Lấy 1 − P(X = 0).',
            [`P(X = 0) = ${n4(p0)}.`, 'Các cột k ≥ 1.', 'P(X ≥ 1) = 1 − P(X = 0).', `1 − ${n4(p0)} = ${n4(ge1)}`, `Cao hơn Nhị thức (${n4(bge1)}) vì rút không hoàn lại phát hiện lỗi tốt hơn.`, 'Kiểm tra không hoàn lại luôn cho xác suất phát hiện lỗi cao hơn có hoàn lại.'],
            { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', bge1, 'Dùng Nhị thức', 'Phải dùng Siêu bội cho lô nhỏ.'], ['wrong-hyper-count', p0, 'Quên lấy 1 trừ đi', 'Đề hỏi ít nhất 1 lỗi, không phải 0 lỗi.']] })
        ]
      };
    }
  },
  {
    id: '4.2-S2-b', level: 'S2', context: 'kỳ vọng và phương sai hiệu chỉnh lô hữu hạn', structure: 'fpc-variance', skills: ['use-binomial-instead', 'large-N-rule', 'wrong-hyper-count'],
    sample: { N: 10, K: 4, n: 5 },
    draw: drawFrom({ N: [10, 12, 16], K: [4, 6], n: [4, 5, 6] }),
    valid: ({ N, K, n }) => { const p = K / N; const vb = n * p * (1 - p); const vh = vb * (N - n) / (N - 1); return apart([vh, vb, n * p], 0.15); },
    build: ({ N, K, n }) => {
      const p = K / N; const e = n * p; const vb = n * p * (1 - p); const fpc = (N - n) / (N - 1); const vh = vb * fpc;
      return {
        prompt: `${DATA}Lô N = ${N} có K = ${K} lỗi (p = ${num(p, 2)}), rút không hoàn lại n = ${n}.`,
        fig: F([['Kỳ vọng E(X)', `=${num(e, 2)} (giống Nhị thức)`], ['Hệ số hiệu chỉnh (N−n)/(N−1)', `=${num(fpc, 4)}`], ['Var Siêu bội', `=${num(vh, 3)} < Var Nhị thức (${num(vb, 3)})`]]),
        steps: [
          numQ('mean', 'K', 'Kỳ vọng số lỗi rút được E(X) là bao nhiêu?', e, '0', 'Kỳ vọng Siêu bội vẫn bằng n·(K/N).',
            [`n = ${n}, K/N = ${num(p, 2)}.`, 'Ô đầu.', 'E(X) = n·K/N.', `${n} × ${num(p, 2)} = ${num(e, 2)}`, 'Giống công thức Nhị thức.'],
            { tol: 0.02, wrongs: [['wrong-hyper-count', K, 'Lấy luôn K', 'Chỉ rút n phần tử từ N.']] }),
          numQ('var', 'K', 'Phương sai Var(X) của Siêu bội là bao nhiêu?', vh, '1 2', 'Nhân np(1−p) với hệ số hiệu chỉnh (N−n)/(N−1).',
            [`np(1−p) = ${num(vb, 3)}, (N−n)/(N−1) = ${num(fpc, 4)}.`, 'Hai ô cuối.', 'Var = np(1−p)·(N−n)/(N−1).', `${num(vb, 3)} × ${num(fpc, 4)} = ${num(vh, 3)}`, 'Nhỏ hơn Nhị thức vì không hoàn lại giảm bất định.', 'Hệ số hiệu chỉnh (N−n)/(N−1) cho thấy mức thu hẹp phương sai khi rút không hoàn lại.'],
            { tol: 0.02, wrongs: [['use-binomial-instead', vb, 'Quên hệ số (N−n)/(N−1)', 'Đó là phương sai Nhị thức (có hoàn lại).']] })
        ]
      };
    }
  },
  {
    id: '4.2-S2-c', level: 'S2', context: 'chọn ngẫu nhiên thành viên hội đồng từ hai nhóm', structure: 'committee-selection', skills: ['wrong-hyper-count', 'use-binomial-instead', 'support-bounds'],
    sample: { N: 12, K: 5, n: 4 },
    draw: drawFrom({ N: [10, 12], K: [4, 5], n: [3, 4] }),
    valid: ({ N, K, n }) => { const p2 = hypergeometricPMF(2, N, K, n); const b2 = binomialPMF(2, n, K / N); return apart([p2, b2], 0.015); },
    build: ({ N, K, n }) => {
      const p2 = hypergeometricPMF(2, N, K, n); const b2 = binomialPMF(2, n, K / N);
      return {
        prompt: `${DATA}Nhóm có ${N} kỹ sư gồm ${K} người chuyên AI và ${N - K} người chuyên hệ thống. Chọn ngẫu nhiên một hội đồng ${n} người (không lặp người).`,
        fig: B(Array.from({ length: Math.min(n, K) + 1 }, (_, x) => [`${x} AI`, hypergeometricPMF(x, N, K, n), x === 2])),
        steps: [
          numQ('p2', 'K', 'Xác suất hội đồng có đúng 2 người chuyên AI là bao nhiêu?', p2, '2', 'C(K, 2)·C(N−K, n−2) / C(N, n).',
            [`K=${K}, N−K=${N - K}, n=${n}.`, 'Cột 2 AI.', 'PMF Siêu bội tại k = 2.', `C(${K},2)·C(${N - K},${n - 2})/C(${N},${n}) = ${n4(p2)}`, 'Khác với có hoàn lại.'],
            { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', b2, 'Dùng Nhị thức', 'Một người không thể được chọn hai lần vào cùng hội đồng.'], ['wrong-hyper-count', combinations(K, 2) / combinations(N, n), 'Quên nhân C(N−K, n−2)', 'Còn phải chọn người chuyên hệ thống cho đủ hội đồng.']] }),
          pickQ('why', 'C', 'Vì sao không thể dùng Nhị thức cho bài toán chọn hội đồng này?', [
            ['Một người chỉ được chọn tối đa 1 lần (không hoàn lại) và tỷ lệ n/N lớn', null, 'Đúng: bản chất là rút không hoàn lại từ tập nhỏ.'],
            ['Vì hội đồng có hai nhóm chuyên môn', 'support-bounds', 'Nhị thức cũng có hai kết cục, nhưng đòi hỏi độc lập.'],
            ['Vì n nhỏ hơn N', 'large-N-rule', 'n/N ở đây rất lớn (≥ 25%), không thỏa điều kiện xấp xỉ.']
          ], '0 2', 'Mỗi người có được chọn 2 lần không?',
          [`n/N = ${num(100 * n / N, 1)}% > 5%.`, 'Cột 0 và cột 2.', 'Không hoàn lại từ tập nhỏ ⇒ Siêu bội.', 'Khi N rất lớn so với n mới xấp xỉ Nhị thức.', 'Kiểm tra “có lặp lại đối tượng hay không”.', 'Tử số phải đủ hai tổ hợp.', 'Mọi bài toán chọn hội đồng hay kiểm mẫu không hoàn lại đều thuộc về Siêu bội.'])
        ]
      };
    }
  },
  {
    id: '4.2-S3-a', level: 'S3', transfer: true, context: 'khi nào lô lớn cho phép xấp xỉ Nhị thức', structure: 'approx-threshold', skills: ['large-N-rule', 'use-binomial-instead', 'support-bounds'],
    sample: { N1: 10, N2: 10000, n: 5 },
    draw: drawFrom({ N1: [10, 15], N2: [5000, 10000], n: [4, 5] }),
    valid: () => true,
    build: ({ N1, N2, n }) => ({
      prompt: `${DATA}Cùng rút không hoàn lại n = ${n} sản phẩm từ hai lô có tỷ lệ lỗi 20%: Lô A có N = ${N1}, Lô B có N = ${N2}.`,
      fig: T(['Lô', 'Cỡ lô N', 'Tỷ lệ n/N', 'Xấp xỉ B(n, 0,2)?'], [['A', N1, `=${num(100 * n / N1, 1)}%`, 'Không (sai lệch lớn)'], ['B', N2, `=${num(100 * n / N2, 3)}%`, 'Chấp nhận được']]),
      steps: [
        numQ('ratio', 'K', `Tỷ lệ lấy mẫu n/N của lô A là bao nhiêu?`, n / N1, 'r0', 'Chia cỡ mẫu n cho cỡ lô N của lô A.',
          [`n = ${n}, N = ${N1}.`, 'Hàng A.', 'Tỷ lệ lấy mẫu = n / N.', `${n}/${N1} = ${num(n / N1, 4)}`, 'Vượt xa ngưỡng 5%.'],
          { pct: true, tol: 0.005, wrongs: [['large-N-rule', 0.2, 'Lấy tỷ lệ lỗi 20%', 'Tỷ lệ lấy mẫu là n/N, không phải K/N.']] }),
        pickQ('approx', 'T', 'Với lô nào ta có thể dùng Nhị thức B(n, 0,2) để tính gần đúng nhanh mà sai số rất nhỏ?', [
          ['Lô B vì n/N ≤ 5% (rút vài cái hầu như không làm đổi tỷ lệ lỗi còn lại)', null, 'Đúng: quy tắc thực hành n/N ≤ 5%.'],
          ['Cả hai lô vì cùng tỷ lệ lỗi 20%', 'use-binomial-instead', 'Lô A rút gần nửa lô nên tỷ lệ còn lại thay đổi mạnh.'],
          ['Không lô nào vì rút không hoàn lại không bao giờ xấp xỉ được', 'large-N-rule', 'Khi N rất lớn, (N−n)/(N−1) ≈ 1 nên Siêu bội tiến sát Nhị thức.']
        ], 'r0 r1', 'So cột tỷ lệ n/N của hai lô.',
        [`Lô A rút ${n} trên ${N1} sản phẩm; Lô B rút ${n} trên ${N2} sản phẩm.`, 'Hai hàng.', 'Quy tắc thực hành: n/N ≤ 5% cho phép xấp xỉ Nhị thức.', 'Hệ số hiệu chỉnh lô B là ≈ 0,9995 ≈ 1.', 'Lô A bắt buộc dùng Siêu bội.', 'Luôn kiểm tra tỷ lệ lấy mẫu n/N.', 'Quy tắc n/N ≤ 5% là ranh giới thực hành giữa Siêu bội và xấp xỉ Nhị thức.'])
      ]
    })
  },
  {
    id: '4.2-S3-b', level: 'S3', transfer: true, context: 'ước lượng số cá trong hồ bằng bắt–đánh dấu–thả lại', structure: 'capture-recapture', skills: ['wrong-hyper-count', 'use-binomial-instead', 'large-N-rule'],
    sample: { K: 20, n: 15, x: 3 },
    draw: drawFrom({ K: [20, 30, 40], n: [15, 20], x: [3, 4, 5] }),
    valid: ({ K, n, x }) => Number.isInteger(K * n / x) && K * n / x > Math.max(K, n),
    build: ({ K, n, x }) => {
      const est = K * n / x;
      return {
        prompt: `${DATA}Bắt K = ${K} con cá, đánh dấu rồi thả lại hồ. Hôm sau bắt ngẫu nhiên (không hoàn lại) n = ${n} con thì thấy x = ${x} con có dấu.`,
        fig: F([['Đã đánh dấu K', K], ['Bắt lại n', n], ['Gặp có dấu x', x], ['Ước lượng N ≈ K·n / x', `=${est}`]]),
        steps: [
          numQ('est', 'K', 'Theo phương pháp cân bằng tỷ lệ x/n ≈ K/N, ước lượng tổng số cá N trong hồ là bao nhiêu?', est, '0 1 2 3', 'Giải K/N ≈ x/n ⇒ N ≈ K·n / x.',
            [`K = ${K}, n = ${n}, x = ${x}.`, 'Cả bốn ô.', 'E(X) = n·K/N ⇒ N ≈ K·n/x.', `${K}×${n}/${x} = ${est} con`, 'Lớn hơn cả K và n.'],
            { unit: 'con', wrongs: [['wrong-hyper-count', K + n - x, 'Lấy K + n − x', 'Đó chỉ là số con đã từng nhìn thấy, không phải cả hồ.']] }),
          pickQ('model', 'C', 'Số cá có dấu X trong lần bắt thứ hai tuân theo phân phối nào (nếu cá trộn đều)?', [
            ['Phân phối Siêu bội H(N, K, n) vì bắt một mẻ n con không hoàn lại', null, 'Đúng: mỗi con trong mẻ bắt chỉ tính 1 lần.'],
            ['Phân phối Nhị thức B(n, 0,5)', 'use-binomial-instead', 'Tỷ lệ cá đánh dấu chưa biết và bắt không hoàn lại.'],
            ['Phân phối Chuẩn luôn đúng với mọi n', 'large-N-rule', 'X là số đếm rời rạc từ quần thể hữu hạn.']
          ], '0 3', 'Một con cá có nằm hai lần trong cùng một mẻ lưới không?',
          ['Bắt mẻ lưới là rút không hoàn lại.', 'Ô đầu và ô cuối.', 'Ứng dụng kinh điển của Siêu bội trong sinh thái và kiểm toán.', 'Cần giả thiết cá đánh dấu trộn đều và không mất dấu.', 'Nếu cá có dấu dễ bị bắt lại hơn thì ước lượng N bị thiên thấp.', 'Kết nối công thức E(X) = nK/N với thực tế.', 'Phương pháp bắt–đánh dấu–thả lại cho thấy sức mạnh thực tiễn của phân phối Siêu bội.'])
        ]
      };
    }
  },
  {
    id: '4.2-S3-c', level: 'S3', transfer: true, context: 'khi nào P(X = 0) bằng đúng 0', structure: 'impossible-zero', skills: ['support-bounds', 'wrong-hyper-count', 'use-binomial-instead'],
    sample: { N: 10, K: 4 },
    draw: drawFrom({ N: [10, 12], K: [4, 5] }),
    valid: () => true,
    build: ({ N, K }) => {
      const good = N - K; const nNeed = good + 1;
      return {
        prompt: `${DATA}Lô có N = ${N} sản phẩm gồm K = ${K} lỗi và ${good} sản phẩm tốt. Rút kiểm tra không hoàn lại n sản phẩm.`,
        fig: F([['Sản phẩm tốt', good], ['Để chắc chắn gặp ≥ 1 lỗi', `Cần n ≥ ${nNeed}`]]),
        steps: [
          numQ('need', 'K', 'Phải rút tối thiểu bao nhiêu sản phẩm (không hoàn lại) để CHẮC CHẮN 100% gặp ít nhất 1 lỗi?', nNeed, '0 1', 'Trường hợp xấu nhất là rút sạch toàn bộ sản phẩm tốt trước.',
            [`Có ${good} sản phẩm tốt.`, 'Cả hai ô.', 'n = (N − K) + 1.', `${good} + 1 = ${nNeed}`, `Khi n = ${nNeed}, min X = 1 nên P(X = 0) = 0.`],
            { unit: 'sản phẩm', wrongs: [['support-bounds', K, 'Trả lời K', 'Có thể rút toàn sản phẩm tốt trước.'], ['use-binomial-instead', N, 'Nghĩ phải rút hết cả lô N', `Chỉ cần rút quá số sản phẩm tốt (${good}) một cái là đủ.`]] }),
          pickQ('cmp', 'C', 'Nếu rút CÓ HOÀN LẠI (Nhị thức), có cỡ mẫu hữu hạn n nào đảm bảo P(X ≥ 1) = 100% tuyệt đối không?', [
            ['Không: với mọi n hữu hạn, P(X = 0) = ((N−K)/N)ⁿ vẫn luôn > 0', null, 'Đúng: sự khác biệt căn bản giữa không hoàn lại và có hoàn lại.'],
            [`Có: cũng chỉ cần n = ${nNeed}`, 'use-binomial-instead', 'Có hoàn lại có thể rút trúng mãi sản phẩm tốt.'],
            ['Có: chỉ cần n = K', 'support-bounds', 'Với Nhị thức, P(X = 0) không bao giờ bằng đúng 0 khi p < 1.']
          ], '1', 'So (1−p)ⁿ với miền giá trị Siêu bội.',
          ['(1−p)ⁿ > 0 với mọi n hữu hạn.', 'Ô thứ hai.', 'Siêu bội có miền giá trị bị chặn bởi số phần tử thực trong lô.', 'Đây là lý do kiểm tra không hoàn lại hiệu quả hơn cho lô nhỏ.', 'Khi n = N, Siêu bội biết chính xác 100% số lỗi.', 'Nhớ kiểm tra chặn dưới và chặn trên.', 'Tính hữu hạn của tổng thể tạo ra sự khác biệt rõ rệt ở các biến cố biên.'])
        ]
      };
    }
  },
  {
    id: '4.2-F-a', level: 'F', context: 'rút 2 viên bi không hoàn lại', structure: 'base-no-replace', skills: ['use-binomial-instead', 'unsure'],
    sample: { N: 5, K: 2 },
    draw: drawFrom({ N: [5, 6], K: [2, 3] }),
    valid: () => true,
    build: ({ N, K }) => {
      const ans = (K / N) * ((K - 1) / (N - 1));
      return {
        prompt: `${DATA}Hộp có ${N} bi gồm ${K} bi đỏ. Rút liên tiếp 2 bi KHÔNG HOÀN LẠI.`,
        fig: F([['Lần 1 đỏ', `${K}/${N}`], ['Lần 2 cũng đỏ', `${K - 1}/${N - 1}`], ['Tích', `=${n4(ans)}`]]),
        steps: [numQ('p', 'K', 'Xác suất cả 2 bi đều đỏ là bao nhiêu?', ans, '0 1 2', 'Lần hai chỉ còn (K−1) bi đỏ trong (N−1) bi.',
          [`${K}/${N} rồi ${K - 1}/${N - 1}.`, 'Cả ba ô.', 'Nhân xác suất có điều kiện.', `(${K}/${N})×(${K - 1}/${N - 1}) = ${n4(ans)}`, 'Nhỏ hơn (K/N)².', 'Không hoàn lại làm cả tử số và mẫu số đều thay đổi sau mỗi lần rút.'],
          { pct: true, tol: 0.002, wrongs: [['use-binomial-instead', (K / N) ** 2, 'Tính (K/N)²', 'Đó là rút có hoàn lại.']] })]
      };
    }
  },
  {
    id: '4.2-F-b', level: 'F', context: 'tìm chặn trên của số lỗi', structure: 'base-cap', skills: ['support-bounds', 'unsure'],
    sample: { K: 2, n: 4 },
    draw: drawFrom({ K: [2, 3], n: [4, 5] }),
    valid: () => true,
    build: ({ K, n }) => ({
      prompt: `${DATA}Lô 10 chiếc chỉ có đúng ${K} chiếc lỗi. Rút ra ${n} chiếc.`,
      fig: F([['Số lỗi trong lô K', K], ['Số rút n', n], ['Nhiều nhất rút được', `=${K}`]]),
      steps: [numQ('hi', 'K', 'Nhiều nhất có thể rút được bao nhiêu chiếc lỗi?', K, '0 2', 'Lấy min(n, K).',
        [`K = ${K} < n = ${n}.`, 'Ô 1 và ô 3.', 'Không thể rút nhiều lỗi hơn số lỗi tồn tại.', `min(${n}, ${K}) = ${K}`, 'Chặn trên = K.', 'Kiểm tra chặn trên min(n, K) giúp tránh đáp án vô lý.'],
        { unit: 'chiếc', wrongs: [['support-bounds', n, 'Trả lời n', `Cả lô chỉ có ${K} chiếc lỗi.`]] })]
    })
  },
  {
    id: '4.2-F-c', level: 'F', context: 'đếm cách chọn cả lỗi và tốt', structure: 'base-two-comb', skills: ['wrong-hyper-count', 'large-N-rule', 'unsure'],
    sample: { K: 3, G: 5 },
    draw: drawFrom({ K: [3, 4], G: [4, 5, 6] }),
    valid: () => true,
    build: ({ K, G }) => ({
      prompt: `${DATA}Lô có ${K} lỗi và ${G} tốt. Cần chọn 1 lỗi và 1 tốt (tổng 2 chiếc).`,
      fig: F([['Chọn 1 lỗi', `C(${K}, 1) = ${K}`], ['Chọn 1 tốt', `C(${G}, 1) = ${G}`], ['Tổng cách', `=${K * G}`]]),
      steps: [numQ('ways', 'K', 'Có bao nhiêu cách chọn 1 lỗi và 1 tốt?', K * G, '0 1 2', 'Quy tắc nhân: nhân số cách chọn lỗi với số cách chọn tốt.',
        [`${K} cách chọn lỗi, ${G} cách chọn tốt.`, 'Cả ba ô.', 'C(K,1) × C(G,1).', `${K} × ${G} = ${K * G}`, 'Đây chính là tử số của PMF Siêu bội.', 'Luôn nhân đủ hai tổ hợp cho cả nhóm lỗi và nhóm tốt.'],
        { unit: 'cách', wrongs: [['wrong-hyper-count', K + G, 'Cộng K + G', 'Hai lựa chọn đồng thời phải nhân, không cộng.']] })]
    })
  }
];
export default templates;

export const contrasts = {
  'use-binomial-instead': {
    title: 'Không hoàn lại (Siêu bội) vs Có hoàn lại (Nhị thức)', cases: [
      { name: 'Không hoàn lại', fig: F([['N=5, K=2, n=2', 'P(X=2) = (2/5)(1/4) = 0,10']]), hl: '0', text: 'Mẫu số và tử số cùng giảm sau lần 1.' },
      { name: 'Có hoàn lại', fig: F([['n=2, p=0,4', 'P(X=2) = 0,4 × 0,4 = 0,16']]), hl: '0', text: 'p giữ nguyên ở cả hai lần.' }],
    ask: 'Lấy ra có trả lại không, và tỷ lệ n/N có lớn hơn 5% không?'
  },
  'support-bounds': {
    title: 'Miền giá trị bị chặn của Siêu bội', cases: [
      { name: 'Chặn dưới > 0', fig: F([['N=8, K=6, n=5', 'Chỉ 2 tốt ⇒ X ≥ 3']]), hl: '0', text: 'P(X = 0) = P(X = 1) = P(X = 2) = 0.' },
      { name: 'Chặn trên < n', fig: F([['N=10, K=2, n=4', 'Chỉ 2 lỗi ⇒ X ≤ 2']]), hl: '0', text: 'P(X = 3) = P(X = 4) = 0.' }],
    ask: 'Miền giá trị của X chạy từ max(0, n − (N−K)) đến min(n, K) là bao nhiêu?'
  },
  'wrong-hyper-count': {
    title: 'Đủ hai tổ hợp trên tử số', cases: [
      { name: 'Thiếu phần tốt', fig: F([['Sai', 'C(K, k) / C(N, n)']]), hl: '0', text: 'Quên đếm cách chọn (n − k) sản phẩm tốt.' },
      { name: 'Đủ hai phần', fig: F([['Đúng', 'C(K, k)·C(N−K, n−k) / C(N, n)']]), hl: '0', text: 'Tổng dưới hai tổ hợp tử bằng n.' }],
    ask: 'Bạn đã nhân thêm số cách chọn (n − k) sản phẩm tốt chưa?'
  }
};
contrasts['large-N-rule'] = contrasts['use-binomial-instead'];
contrasts.default = contrasts['use-binomial-instead'];
