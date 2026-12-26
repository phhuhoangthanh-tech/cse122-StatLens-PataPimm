/** Bài 7.1 · Logic kiểm định giả thuyết: p-value, α chốt trước, lực kiểm định 1 − β và sai lầm loại I/II. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { B, D, F, T } from '../../visual-lens/examples.js';
import { binomialPMF } from '../../distribution.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'pval-as-h0-prob': { dim: 'C', label: 'Hiểu nhầm p-value là xác suất H₀ đúng P(H₀ | dữ liệu)' },
  'change-alpha-after': { dim: 'T', label: 'Tưởng p-value phụ thuộc α hoặc định nâng α từ 0,05 lên 0,10 sau khi đã thấy p-value' },
  'confuse-type1-type2': { dim: 'K', label: 'Nhầm sai lầm loại I (bác bỏ oan H₀ đúng) với loại II β hoặc lực kiểm định 1 − β' },
  'accept-h0-proof': { dim: 'T', label: 'Kết luận không bác bỏ H₀ đồng nghĩa đã chứng minh H₀ chắc chắn đúng' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '7.1-S1-a', level: 'S1', context: 'tung đồng xu n lần liên tiếp ra ngửa dưới H₀: p = 0,5', structure: 'exact-coin-pval', skills: ['pval-as-h0-prob', 'change-alpha-after'],
    sample: { n: 5 },
    draw: drawFrom({ n: [5, 6, 7, 8] }),
    valid: ({ n }) => n >= 5 && n <= 8,
    build: ({ n }) => {
      const pVal = binomialPMF(n, n, 0.5);
      const cols = Array.from({ length: n + 1 }, (_, x) => [String(x), Number(binomialPMF(x, n, 0.5).toFixed(5))]);
      return {
        prompt: `${DATA}Nghi đồng xu lệch ngửa: H₀: p = 0,5; H₁: p > 0,5; chốt trước α = 0,05. Tung ${n} lần độc lập và được cả ${n} mặt ngửa.`,
        fig: F([['Số lần tung n', String(n)], ['Số mặt ngửa k', String(n)], ['p-value = 0,5ⁿ', `=${num(pVal, 5)}`]]),
        steps: [
          numQ('pval', 'K', `Tính p-value = P(X ≥ ${n} | H₀: p = 0,5).`, pVal, '2', 'Chỉ có đúng kết quả toàn ngửa nằm ở đuôi cực đoan phía phải: tính 0,5ⁿ.',
            [`n = ${n} lần ngửa dưới p₀ = 0,5.`, 'Ô cuối.', `p-value = 0,5^${n}.`, `0,5^${n} = ${num(pVal, 5)}.`, 'Phải nhỏ hơn 0,05 mới bác bỏ được H₀ ở α = 0,05.'],
            { pct: false, tol: 1e-4, wrongs: [['pval-as-h0-prob', 1 - pVal, `Lấy 1 − 0,5^${n}`, 'Đây là phần bù; p-value lấy đúng đuôi cực đoan trở lên, không lấy 1 − p-value.'], ['change-alpha-after', 0.05, 'Gán bằng mức ý nghĩa α = 0,05', 'α là ngưỡng quyết định đặt trước, không phải p-value đo từ dữ liệu!']] }),
          pickQ('decide', 'T', 'Với α = 0,05 chốt trước, quyết định nào đúng và hiểu p-value thế nào?', [
            [`Bác bỏ H₀ (p ≈ ${num(pVal, 4)} ≤ 0,05); p-value là xác suất gặp ${n}/${n} ngửa nếu đồng xu thật sự cân bằng`, null, 'Chính xác: bác bỏ ở mức 5% và đọc đúng nghĩa có điều kiện H₀.'],
            [`Bác bỏ H₀ vì xác suất H₀ đúng chỉ còn ${num(pVal * 100, 2)}%`, 'pval-as-h0-prob', 'p-value KHÔNG phải xác suất H₀ đúng; kiểm định tần suất không gán xác suất cho H₀.'],
            [`Đổi α sang 0,01 sau khi thấy p-value để kết quả chắc hơn`, 'change-alpha-after', 'Tuyệt đối không dời mức α sau khi đã xem số liệu!']
          ], String(n), 'So sánh p-value với α đã chốt và nhớ điều kiện "nếu H₀ đúng".',
          [`p-value ≈ ${num(pVal, 5)} ≤ 0,05.`, `Cột ${n}.`, 'Bác bỏ khi p ≤ α; luôn đọc p-value theo P(dữ liệu | H₀).', 'H₀ có phải là biến ngẫu nhiên đâu mà có xác suất đúng bằng p-value.', 'Ví dụ nếu thử nhiều đồng xu cân bằng thật, 1/32 lần vẫn có thể gặp 5/5 ngửa.', 'Kiểm lại dấu ≤ với 0,05.', 'p-value càng nhỏ càng mâu thuẫn với H₀, nhưng quy tắc α phải cố định từ đầu.'])
        ]
      };
    }
  },
  {
    id: '7.1-S1-b', level: 'S1', context: 'đối chiếu cùng giá trị p = 0,0668 dưới hai ngưỡng α chốt trước', structure: 'same-pval-two-alphas', skills: ['change-alpha-after', 'accept-h0-proof', 'pval-as-h0-prob'],
    sample: { pPct: 6.68 },
    draw: drawFrom({ pPct: [6.68, 7.21, 8.08, 9.12] }),
    valid: ({ pPct }) => pPct > 5 && pPct < 10,
    build: ({ pPct }) => {
      const pVal = pPct / 100; const gap = pVal - 0.05;
      return {
        prompt: `${DATA}Một nghiên cứu thu được p-value = ${num(pVal, 4)} (${num(pPct, 2)}%). So sánh kết luận khi đặt trước α = 0,05 với khi đặt trước α = 0,10.`,
        fig: F([['p-value từ mẫu', `=${num(pVal, 4)}`], ['Vượt α = 0,05', `=${num(gap, 4)}`], ['Ngưỡng α = 0,10', 'p ≤ 0,10 → bác bỏ']]),
        steps: [
          numQ('gap', 'K', 'p-value đang vượt mốc α = 0,05 một lượng bằng bao nhiêu?', gap, '1', 'Lấy p-value trừ 0,05.',
            [`p = ${num(pVal, 4)}, α = 0,05.`, 'Ô giữa.', `p − 0,05 = ${num(gap, 4)}.`, 'Dương nên chưa bác bỏ ở mức 5%.', 'Kiểm quyết định bên dưới.'],
            { pct: false, tol: 1e-4, wrongs: [['change-alpha-after', 0.1 - pVal, 'So với 0,10 sau khi sửa α', 'Chưa được dời α lên 0,10!']] }),
          pickQ('a05', 'T', `Nếu nghiên cứu đã chốt trước α = 0,05 thì với p = ${num(pVal, 4)} ta kết luận gì?`, [
            ['Chưa đủ bằng chứng bác bỏ H₀; không được nâng α lên 0,10 chỉ để bác bỏ', null, 'Đúng: α chốt trước không sửa theo dữ liệu, và không bác bỏ chưa chứng minh H₀ đúng.'],
            ['Đã chứng minh chắc chắn H₀ hoàn toàn đúng vì không bác bỏ được', 'accept-h0-proof', 'Không bác bỏ H₀ chỉ nghĩa là dữ liệu chưa đủ mâu thuẫn ở ngưỡng 5%, không phải bằng chứng H₀ đúng.'],
            ['Nâng α lên 0,10 vì 0,067 đã khá gần 0,05 rồi', 'change-alpha-after', 'Thay α sau khi nhìn thấy p-value làm hỏng tỷ lệ sai lầm loại I cam kết!']
          ], '0 1', 'Phân biệt hành động khoa học khi p nằm giữa 0,05 và 0,10.',
          [`p = ${num(pVal, 4)} nằm trong (0,05; 0,10).`, 'Hai dòng đầu.', 'Kỷ luật kiểm định bắt giữ nguyên α đã đăng ký trước.', 'Nếu ai cũng tự nâng α khi p ≈ 0,06 thì thực chất sai lầm loại I bị đội lên vượt 5%.', 'Một mẫu cỡ lớn hơn hoàn toàn có thể đưa ra kết luận khác.', 'Kiểm lại p > 0,05.', 'Báo cáo trung thực cả giá trị p chính xác và giữ nguyên α ban đầu.']),
          pickQ('invariant', 'C', 'Khi chuyển so sánh từ α = 0,05 sang α = 0,10 trên CÙNG một bộ dữ liệu, giá trị p-value thay đổi thế nào?', [
            [`Không đổi, vẫn bằng đúng ${num(pVal, 4)}; chỉ miền bác bỏ mới mở rộng`, null, 'Đúng: p-value tính từ mẫu dưới H₀, độc lập hoàn toàn với α.'],
            ['Tăng gấp đôi lên vì mức ý nghĩa tăng từ 5% lên 10%', 'change-alpha-after', 'α chỉ dời ranh giới bác bỏ; dữ liệu không đổi nên p-value giữ nguyên.'],
            [`Cho biết xác suất H₀ đúng đang giảm xuống còn ${num(pPct, 2)}%`, 'pval-as-h0-prob', 'p-value đo độ hiếm dữ liệu dưới H₀, không đo xác suất H₀ đúng.']
          ], '1 2', 'Nhớ tách công thức tính p-value ra khỏi bước so sánh với α.',
          [`Cùng dữ liệu ⇒ cùng thống kê kiểm định ⇒ cùng p = ${num(pVal, 4)}.`, 'Hai dòng dưới.', 'Đổi α chỉ dịch ngưỡng tới hạn trên trục, không dời mẫu.', 'Nếu p-value tự đổi theo α thì người đo không thể tách bằng chứng khỏi ngưỡng quyết định.', 'Đo nhiệt độ vẫn một con số, chỉ đổi ngưỡng báo sốt.', 'Kiểm chứng độc lập giữa tính p và so α.', 'Tách bạch bằng chứng (p-value) với ngưỡng quyết định (α) là nguyên tắc cốt lõi của kiểm định.'])
        ]
      };
    }
  },
  {
    id: '7.1-S1-c', level: 'S1', context: 'lực kiểm định và sai lầm loại I/II của bài kiểm định', structure: 'power-vs-beta', skills: ['confuse-type1-type2'],
    sample: { n: 5, p1: 0.8 },
    draw: drawFrom({ n: [4, 5], p1: [0.7, 0.8, 0.9] }),
    valid: ({ n, p1 }) => apart([p1 ** n, 1 - p1 ** n, 0.5 ** n], 0.03),
    build: ({ n, p1 }) => {
      const power = p1 ** n; const beta = 1 - power;
      return {
        prompt: `${DATA}Dùng quy tắc bác bỏ H₀: p = 0,5 khi cả ${n}/${n} lần tung đều ra ngửa. Nếu xác suất ngửa thật sự là p₁ = ${num(p1, 1)} (H₁ đúng), tính lực kiểm định 1 − β và xác suất bỏ sót β.`,
        fig: F([['Quy tắc bác bỏ', `X = ${n}`], [`Lực kiểm định 1 − β = ${num(p1, 1)}^${n}`, `=${num(power, 4)}`], ['Xác suất bỏ sót β = 1 − (1 − β)', `=${num(beta, 4)}`]]),
        steps: [
          numQ('power', 'K', `Lực kiểm định (1 − β) = P(bác bỏ H₀ | p = ${num(p1, 1)}) bằng bao nhiêu?`, power, '1', `Khi p thật = ${num(p1, 1)}, cần cả ${n} lần đều ngửa: tính ${num(p1, 1)}^${n}.`,
            [`p₁ = ${num(p1, 1)}, miền bác bỏ X = ${n}.`, 'Dòng giữa.', `1 − β = ${num(p1, 1)}^${n}.`, `${num(p1, 1)}^${n} = ${num(power, 4)}.`, 'Là xác suất phát hiện đúng đồng xu lệch.'],
            { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', beta, 'Lấy 1 − p₁ⁿ (nhầm lực kiểm định với β)', `${num(beta, 4)} là β (bỏ sót khi H₁ đúng); lực kiểm định là 1 − β = ${num(power, 4)}.`], ['confuse-type1-type2', 0.5 ** n, 'Tính 0,5ⁿ dưới H₀', '0,5ⁿ là xác suất sai lầm loại I α, không phải lực kiểm định dưới p₁!']] }),
          numQ('beta', 'K', 'Xác suất sai lầm loại II (β) khi p thật = p₁ là bao nhiêu?', beta, '2', 'β = 1 − lực kiểm định.',
            [`Lực kiểm định ≈ ${num(power, 4)}.`, 'Dòng cuối.', 'β = 1 − (1 − β).', `1 − ${num(power, 4)} = ${num(beta, 4)}.`, 'Hai số cộng lại bằng 1 vì đứng cùng dưới giả thiết H₁ đúng.', 'Biết β giúp đánh giá rủi ro bỏ lỡ hiệu ứng thật khi cỡ mẫu quá nhỏ.'],
            { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', power, 'Trả về chính lực kiểm định', 'Lực kiểm định là bác bỏ ĐÚNG H₀; sai lầm loại II là BỎ SÓT khi H₁ đúng.']] })
        ]
      };
    }
  },
  {
    id: '7.1-S2-a', level: 'S2', context: 'chọn ngưỡng bác bỏ X ≥ c cho kiểm định nhị thức và tính α thực tế', structure: 'discrete-rejection-region', skills: ['confuse-type1-type2', 'change-alpha-after'],
    sample: { n: 6, c: 6 },
    draw: drawFrom({ n: [5, 6, 7], c: [5, 6] }),
    valid: ({ n, c }) => c <= n && c >= n - 1 && apart([c < n ? (1 + n) * 0.5 ** n : 0.5 ** n, 1 - (c < n ? (1 + n) * 0.5 ** n : 0.5 ** n), 0.05], 0.005) && (c < n ? (1 + n) * 0.5 ** n <= 0.2 : true),
    build: ({ n, c }) => {
      const alphaActual = Array.from({ length: n - c + 1 }, (_, i) => binomialPMF(c + i, n, 0.5)).reduce((s, v) => s + v, 0);
      const cols = Array.from({ length: n + 1 }, (_, x) => [String(x), Number(binomialPMF(x, n, 0.5).toFixed(5))]);
      return {
        prompt: `${DATA}Xét n = ${n}, H₀: p = 0,5, H₁: p > 0,5. Chọn miền bác bỏ rời rạc X ≥ ${c}. Tính xác suất sai lầm loại I thực tế của quy tắc này.`,
        fig: F([['Miền bác bỏ chọn trước', `X ≥ ${c} (trên n = ${n})`], ['Xác suất loại I thực tế', `=${num(alphaActual, 5)}`]]),
        steps: [
          numQ('type1', 'K', `Xác suất sai lầm loại I P(X ≥ ${c} | p = 0,5) bằng bao nhiêu?`, alphaActual, '1', `Cộng xác suất nhị thức B(${n}; 0,5) từ ${c} đến ${n}.`,
            [`H₀: p = 0,5, miền bác bỏ X ≥ ${c}.`, 'Ô kết quả.', `Σ P(X = x | p = 0,5) với x ≥ ${c}.`, `Tổng = ${num(alphaActual, 5)}.`, 'Phải nhỏ hơn mức α danh nghĩa đề ra.'],
            { pct: false, tol: 1e-4, wrongs: [['confuse-type1-type2', 1 - alphaActual, 'Lấy phần bù P(X < c)', 'Phần còn lại bên trái là giữ H₀ đúng khi H₀ đúng, không phải sai lầm loại I.'], ['change-alpha-after', 0.05, 'Điền luôn ngưỡng α chuẩn 0,05', 'Với phân phối rời rạc, α thực tế bằng tổng xác suất của miền bác bỏ được chọn, thường khác 0,05 tròn.']] }),
          pickQ('meaning', 'C', 'Sai lầm loại I thực tế vừa tính mô tả tình huống nào?', [
            ['Đồng xu vốn cân bằng (p = 0,5) nhưng ta kết luận lệch ngửa', null, 'Đúng: H₀ đúng nhưng bác bỏ oan.'],
            ['Đồng xu lệch ngửa thật nhưng ta không phát hiện ra', 'confuse-type1-type2', 'Đó là sai lầm loại II (β) khi H₁ đúng!'],
            ['Xác suất H₀ sai trước khi tung đồng xu', 'pval-as-h0-prob', 'Kiểm định cổ điển không gán xác suất tiên nghiệm cho H₀.']
          ], String(c), 'Xác định trạng thái thật là H₀ đúng hay H₁ đúng.',
          ['Loại I luôn xét trên điều kiện H₀ đúng.', `Cột ${c}.`, 'Bác bỏ khi H₀ đúng = loại I; giữ H₀ khi H₁ đúng = loại II.', 'Nếu H₁ đúng thì mọi lỗi đều là loại II.', 'Đọc kỹ kịch bản để phân biệt hai hướng sai lầm.', 'Kiểm lại hai chữ “H₀ đúng”.', 'Phân phối rời rạc khiến α thực tế nhảy bậc, nên cần kiểm tra tổng cột miền bác bỏ.'])
        ]
      };
    }
  },
  {
    id: '7.1-S2-b', level: 'S2', context: 'siết α từ 0,05 xuống 0,01 trên cùng cỡ mẫu và đánh đổi α ↔ β', structure: 'tighten-alpha-tradeoff', skills: ['confuse-type1-type2', 'change-alpha-after'],
    sample: { b05: 0.2, b01: 0.42 },
    draw: drawFrom({ b05: [0.15, 0.2, 0.25], b01: [0.35, 0.42, 0.5] }),
    valid: ({ b05, b01 }) => b01 > b05 + 0.1,
    build: ({ b05, b01 }) => {
      const power01 = 1 - b01;
      return {
        prompt: `${DATA}Giữ nguyên cỡ mẫu n: khi α = 0,05 thì β = ${num(b05, 2)}; khi siết chặt α = 0,01 thì β tăng lên ${num(b01, 2)}. Tính lực kiểm định tại α = 0,01 và giải thích sự đánh đổi.`,
        fig: F([['α = 0,05', `β = ${num(b05, 2)} · lực = ${num(1 - b05, 2)}`], ['α = 0,01 (khắt khe hơn)', `=${num(power01, 2)}`]]),
        steps: [
          numQ('power', 'K', 'Ở mức α = 0,01 khắt khe hơn, lực kiểm định bằng bao nhiêu?', power01, '1', 'Lực kiểm định = 1 − β ở cùng mức α.',
            [`Tại α = 0,01, β = ${num(b01, 2)}.`, 'Dòng dưới.', 'Lực = 1 − β.', `1 − ${num(b01, 2)} = ${num(power01, 2)}.`, `Thấp hơn mức ${num(1 - b05, 2)} khi α = 0,05.`],
            { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', b01, 'Lấy luôn β', 'β là xác suất bỏ sót; lực phát hiện là 1 − β.'], ['confuse-type1-type2', 1 - b05, 'Dùng lực ở α = 0,05 cũ', 'Siết α nhỏ hơn làm miền bác bỏ thu hẹp, lực phát hiện cũng giảm theo.']] }),
          pickQ('tradeoff', 'C', 'Tại sao giảm α (chặt hơn) lại làm tăng β khi cỡ mẫu n không đổi?', [
            ['Vì ngưỡng bác bỏ lùi ra đuôi sâu hơn, nên khi H₁ đúng cũng khó lọt qua ngưỡng để bác bỏ H₀ hơn', null, 'Chính xác: cắt gắt báo động giả thì đồng thời bỏ sót nhiều ca thật hơn nếu chưa tăng n.'],
            ['Vì tổng α + β luôn phải bằng đúng 1', 'confuse-type1-type2', 'α xét dưới H₀ còn β xét dưới H₁; hai xác suất trên hai thế giới khác nhau nên KHÔNG cộng bằng 1!'],
            ['Nên phải tự nâng α lên sau khi chạy kiểm định để tăng lực', 'change-alpha-after', 'Cách hợp lệ để giảm cả α lẫn β là TĂNG CỠ MẪU n hoặc chọn chỉ số ít nhiễu hơn.']
          ], '0 1', 'Hình dung ranh giới bác bỏ dịch ra ngoài trên trục giá trị.',
          ['Cố định n: siết α ⇒ lùi ngưỡng ⇒ khó bác bỏ hơn.', 'Cả hai dòng.', 'Khó bác bỏ hơn giúp giảm báo nhầm khi H₀ đúng, nhưng tăng bỏ sót khi H₁ đúng.', 'Thực tế 1 − α chỉ bằng 0,99 chứ không hề dính dáng tới 1 − β trên đồ thị H₁.', 'Chỉ tăng n mới tách hai đường cong xa nhau.', 'Kiểm chiều biến thiên.', 'Muốn vừa ít báo nhầm vừa ít bỏ sót: tăng cỡ mẫu n trước khi thu thập chứ không chỉnh α sau.'])
        ]
      };
    }
  },
  {
    id: '7.1-S2-c', level: 'S2', context: 'giải thích p = 0,0668 chưa bác bỏ H₀ bằng phản chứng thiếu lực mẫu nhỏ', structure: 'nonreject-small-n', skills: ['accept-h0-proof', 'pval-as-h0-prob'],
    sample: { pPct: 6.68, powerPct: 35 },
    draw: drawFrom({ pPct: [6.68, 8.2], powerPct: [30, 35, 40] }),
    valid: ({ pPct, powerPct }) => pPct > 5 && apart([powerPct / 100, 1 - powerPct / 100], 0.05),
    build: ({ pPct, powerPct }) => {
      const pVal = pPct / 100; const beta = 1 - powerPct / 100;
      return {
        prompt: `${DATA}Một thử nghiệm cỡ mẫu nhỏ thu được p-value = ${num(pVal, 4)} (α = 0,05), lực kiểm định ước tính chỉ đạt ${powerPct}%. Tính β và kết luận hợp lý.`,
        fig: T(['Thông số', 'Giá trị'], [['p-value', num(pVal, 4)], ['α chốt trước', '0,05'], ['Lực kiểm định', `${powerPct}%`], ['Sai lầm loại II β', `=${num(beta, 2)}`]]),
        steps: [
          numQ('beta', 'K', 'Xác suất bỏ sót hiệu ứng thật β trong thử nghiệm này là bao nhiêu?', beta, 'r3', 'β = 1 − lực kiểm định.',
            [`Lực kiểm định = ${powerPct}% = ${num(powerPct / 100, 2)}.`, 'Hàng cuối.', 'β = 1 − lực.', `1 − ${num(powerPct / 100, 2)} = ${num(beta, 2)}.`, 'Rủi ro bỏ sót khá cao (> 50%).'],
            { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', powerPct / 100, 'Nhầm β với lực kiểm định', 'Lực kiểm định là phát hiện được; β là phần còn lại bị bỏ sót.'], ['pval-as-h0-prob', pVal, 'Lấy luôn p-value làm β', 'p-value tính dưới H₀, β tính dưới H₁.']] }),
          pickQ('interpret', 'T', 'Với p > 0,05 nhưng β lớn như vậy, phát biểu nào chuẩn xác nhất?', [
            ['Chưa đủ bằng chứng bác bỏ H₀; mẫu nhỏ và β cao nên KHÔNG được kết luận H₀ đúng (vắng mặt bằng chứng ≠ bằng chứng vắng mặt)', null, 'Tuyệt vời: thận trọng đúng mực trước bài kiểm định thiếu lực.'],
            ['Vì p > 0,05 nên đã chứng minh được không có hiệu ứng nào tồn tại (H₀ đúng)', 'accept-h0-proof', 'Đây là ngụy biện cổ điển: mẫu nhỏ yếu lực thường cho p > 0,05 kể cả khi hiệu ứng thật lớn!'],
            [`Xác suất hiệu ứng bằng 0 là ${num(100 - pPct, 2)}%`, 'pval-as-h0-prob', 'Không được đảo P(dữ liệu | H₀) thành P(H₀ | dữ liệu).']
          ], 'r0 r3', 'Nhớ câu: thiếu bằng chứng bác bỏ chưa phải bằng chứng khẳng định H₀.',
          ['p > 0,05 và lực thấp.', 'Hàng 0 và hàng 3.', 'Phân biệt kết quả chưa kết luận được với chứng minh vô hiệu.', 'Máy cân quá thô không thấy chênh lệch 2g không chứng minh hai vật nặng bằng hệt nhau.', 'Cần tăng n để nâng lực trước khi lặp lại thí nghiệm.', 'Kiểm lại vai trò của β.', 'Khi báo cáo “không có ý nghĩa thống kê”, hãy luôn đính kèm KTC hoặc thông tin lực kiểm định.'])
        ]
      };
    }
  },
  {
    id: '7.1-S3-a', level: 'S3', context: 'chuyển giao sang hệ thống cảnh báo gian lận thẻ', structure: 'fraud-type1-type2', skills: ['confuse-type1-type2', 'pval-as-h0-prob'], transfer: true,
    sample: { fp: 2, tp: 85 },
    draw: drawFrom({ fp: [1, 2, 3], tp: [80, 85, 90] }),
    valid: ({ fp, tp }) => apart([fp / 100, tp / 100, 1 - tp / 100], 0.05),
    build: ({ fp, tp }) => {
      const beta = 1 - tp / 100;
      return {
        prompt: `${DATA}Hệ thống chống gian lận đặt H₀: “Giao dịch hợp lệ”. Khi chạy thực tế, nó chặn nhầm ${fp}% giao dịch sạch (α = ${num(fp / 100, 2)}) và bắt được ${tp}% giao dịch gian lận thật.`,
        fig: F([['H₀: giao dịch hợp lệ (α)', `${fp}%`], ['H₁: bỏ sót gian lận (β)', `=${num(beta, 2)}`]]),
        steps: [
          numQ('beta', 'K', 'Xác suất sai lầm loại II β (để lọt giao dịch gian lận) là bao nhiêu?', beta, '1', 'Bỏ sót gian lận là phần bù của tỷ lệ bắt trúng gian lận.',
            [`Bắt trúng = ${tp}% dưới H₁.`, 'Dòng dưới.', 'β = 1 − lực.', `1 − ${num(tp / 100, 2)} = ${num(beta, 2)}.`, 'Nghĩa là còn 15% ca gian lận lọt lưới nếu giữ ngưỡng này.'],
            { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', fp / 100, 'Lấy nhầm tỷ lệ báo nhầm α', `Tỷ lệ ${fp}% là sai lầm loại I (khách sạch bị chặn oan), không phải bỏ sót gian lận.`], ['confuse-type1-type2', tp / 100, 'Lấy tỷ lệ bắt trúng', 'Đề hỏi xác suất BỎ SÓT (sai lầm loại II).']] }),
          pickQ('risk', 'C', 'Trong bài toán này, sai lầm loại I tương ứng với rủi ro kinh doanh nào?', [
            ['Khóa nhầm thẻ của khách hàng hợp lệ gây phiền hà (bác bỏ oan H₀ đúng)', null, 'Chính xác: H₀ = hợp lệ, bác bỏ = gắn cờ gian lận.'],
            ['Bỏ lọt kẻ gian làm ngân hàng mất tiền', 'confuse-type1-type2', 'Đó là sai lầm loại II (giữ H₀ dù H₁ gian lận đang xảy ra).'],
            ['Xác suất mọi thẻ đều gian lận là p-value', 'pval-as-h0-prob', 'Sai khái niệm p-value lẫn tỷ lệ nền.']
          ], '0', 'Xác định H₀ là trạng thái bình thường hay bất thường.',
          ['H₀ = hợp lệ; hành động bác bỏ H₀ = khóa/cảnh báo.', 'Dòng đầu.', 'Loại I = bác bỏ H₀ khi H₀ đúng.', 'Khách gian lận lọt qua là giữ H₀ khi H₀ sai (loại II).', 'Ngân hàng phải cân giữa mất khách (α) và mất tiền (β).', 'Kiểm lại nhãn H₀.', 'Chốt H₀ và tính chi phí hai loại sai lầm luôn phải đi trước việc chọn ngưỡng α.'])
        ]
      };
    }
  },
  {
    id: '7.1-S3-b', level: 'S3', context: 'chuyển giao sang phê duyệt thuốc điều trị khi p = 0,0668', structure: 'pharma-alpha-discipline', skills: ['change-alpha-after', 'accept-h0-proof'], transfer: true,
    sample: { pPct: 6.68 },
    draw: drawFrom({ pPct: [5.4, 6.68, 7.8] }),
    valid: ({ pPct }) => pPct > 5 && pPct < 10,
    build: ({ pPct }) => {
      const pVal = pPct / 100; const diff = pVal - 0.05;
      return {
        prompt: `${DATA}Thử nghiệm thuốc đăng ký trước α = 0,05 cho ra p-value = ${num(pVal, 4)}. Nhóm nghiên cứu đề xuất sửa báo cáo thành α = 0,10 để thuốc được duyệt.`,
        fig: T(['Hạng mục', 'Giá trị'], [['α đã đăng ký', '0,05'], ['p-value đo được', num(pVal, 4)], ['Chênh lệch p − 0,05', `=${num(diff, 4)}`]]),
        steps: [
          numQ('gap', 'K', 'p-value đang vượt ngưỡng α đã đăng ký bao nhiêu?', diff, 'r2', 'Lấy p-value trừ α = 0,05.',
            [`p = ${num(pVal, 4)}, α = 0,05.`, 'Hàng cuối.', `p − α = ${num(pVal, 4)} − 0,05.`, `=${num(diff, 4)}.`, 'Vẫn lớn hơn 0 nên không bác bỏ ở mức 5%.'],
            { pct: false, tol: 1e-4, wrongs: [['change-alpha-after', 0.1 - pVal, 'So với 0,10 sau khi tự sửa α', 'α = 0,10 chưa hề được chốt trước thí nghiệm!']] }),
          pickQ('verdict', 'T', 'Hội đồng thẩm định nên quyết định và giải thích ra sao?', [
            ['Giữ nguyên α = 0,05 và không phê duyệt ở ngưỡng này; bác đề xuất nâng α thành 0,10 hậu kiểm (p-hacking)', null, 'Chuẩn mực khoa học: giữ đúng giao thức đã đăng ký.'],
            ['Đồng ý nâng α lên 0,10 vì lệch rất ít', 'change-alpha-after', 'Nâng α theo kết quả làm tăng xác suất duyệt nhầm thuốc vô tác dụng vượt cam kết ban đầu.'],
            ['Kết luận thuốc hoàn toàn vô hại và không có tác dụng gì cả', 'accept-h0-proof', 'Chưa bác bỏ H₀ không chứng minh thuốc vô hiệu 100%; chỉ nói chưa đủ bằng chứng ở n và α hiện tại.']
          ], 'r0 r1', 'Phân biệt kỷ luật giao thức với khẳng định vô hiệu.',
          ['Đã đăng ký α = 0,05 từ đầu.', 'Hai hàng đầu.', 'Không đổi ngưỡng sau khi biết số liệu.', 'Nếu thử 20 lần và chỉ chọn ngưỡng sau khi thấy p, thuốc giả cũng dễ lọt.', 'Nếu còn kỳ vọng hiệu ứng nhỏ, giải pháp hợp lệ là chạy thử nghiệm mới cỡ mẫu lớn hơn.', 'Kiểm quy tắc p ≤ α.', 'Trong nghiên cứu y sinh và công nghiệp, đăng ký trước α và giả thuyết (preregistration) bảo vệ tính trung thực.'])
        ]
      };
    }
  },
  {
    id: '7.1-S3-c', level: 'S3', context: 'chuyển giao kiểm định dây chuyền và tính trực tiếp p-value nhị thức', structure: 'qa-binomial-audit', skills: ['pval-as-h0-prob', 'accept-h0-proof'], transfer: true,
    sample: { n: 5, k: 4 },
    draw: drawFrom({ n: [5, 6], k: [4, 5] }),
    valid: ({ n, k }) => k === n - 1 && n >= 5,
    build: ({ n, k }) => {
      const pVal = binomialPMF(k, n, 0.5) + binomialPMF(n, n, 0.5);
      return {
        prompt: `${DATA}Kiểm tra ${n} lô hàng độc lập: dưới H₀ tỷ lệ đạt sớm p = 0,5, có ${k}/${n} lô đạt sớm (H₁: p > 0,5, chốt α = 0,05).`,
        fig: B(Array.from({ length: n + 1 }, (_, x) => [String(x), Number(binomialPMF(x, n, 0.5).toFixed(5))])),
        steps: [
          numQ('pval', 'K', `Tính p-value = P(X ≥ ${k} | n = ${n}, p = 0,5).`, pVal, `${k} ${n}`, `Cộng xác suất tại X = ${k} và X = ${n}.`,
            [`n = ${n}, quan sát k = ${k}.`, `Hai cột cuối ${k} và ${n}.`, 'p-value cộng mọi kết quả ≥ k.', `${num(binomialPMF(k, n, 0.5), 5)} + ${num(binomialPMF(n, n, 0.5), 5)} = ${num(pVal, 5)}.`, 'Lớn hơn 0,05 nên chưa đủ để bác bỏ ở mức 5%.'],
            { pct: false, tol: 1e-4, wrongs: [['pval-as-h0-prob', binomialPMF(k, n, 0.5), `Chỉ lấy P(X = ${k}) mà quên đuôi ≥ ${k}`, `p-value phải tính độ cực đoan TỪ ${k} TRỞ LÊN: P(X=${k}) + P(X=${n}).`], ['pval-as-h0-prob', 1 - pVal, 'Lấy 1 − p-value', 'Đuôi phải cộng từ k đến n.']] }),
          pickQ('conclude', 'T', `Với p-value ≈ ${num(pVal, 4)} > 0,05, phát biểu nào chính xác?`, [
            ['Chưa bác bỏ H₀ ở mức 5%, nhưng chưa chứng minh dây chuyền đúng p = 0,5', null, 'Đúng: thiếu bằng chứng khác với bằng chứng phủ định.'],
            [`Chứng minh được 100% dây chuyền chạy đúng p = 0,5`, 'accept-h0-proof', 'Mẫu chỉ có n = 5 quá nhỏ; thiếu bằng chứng không phải chứng minh H₀.'],
            ['Bác bỏ H₀ bằng cách dời α sang 0,25', 'change-alpha-after', 'Không tự nâng α sau khi đã nhìn kết quả mẫu.']
          ], `${k} ${n}`, 'So p-value với α = 0,05 đã chốt.',
          [`p ≈ ${num(pVal, 4)} > 0,05.`, `Hai cột cuối.`, 'Chưa bác bỏ ≠ chứng minh.', 'Với n = 5, ngay cả p = 0,7 cũng dễ gặp 4/5.', 'Muốn phân biệt rõ cần lấy thêm lô kiểm tra.', 'Kiểm lại dấu so sánh với 0,05.', 'Báo cáo p-value minh bạch giúp nhóm kỹ thuật quyết định có lấy thêm mẫu hay không.'])
        ]
      };
    }
  },
  {
    id: '7.1-F-a', level: 'F', context: 'nền tảng xác suất n lần ngửa liên tiếp', structure: 'foundation-pow-half', skills: ['pval-as-h0-prob', 'unsure'],
    sample: { n: 4 },
    draw: drawFrom({ n: [3, 4, 5] }),
    valid: ({ n }) => n >= 3 && n <= 5,
    build: ({ n }) => ({
      prompt: `${DATA}Đồng xu cân bằng (p = 0,5). Tính xác suất tung ${n} lần độc lập đều ra mặt ngửa.`,
      fig: F([['Mỗi lần', '0,5'], [`${n} lần độc lập`, `=0,5^${n}`]]),
      steps: [numQ('p', 'K', `0,5^${n} bằng bao nhiêu?`, 0.5 ** n, '1', 'Nhân 0,5 với chính nó đúng n lần.', [`n = ${n}.`, 'Ô thứ hai.', `0,5^${n}.`, `${num(0.5 ** n, 5)}.`, 'Nhỏ dần một nửa sau mỗi lần tung.', 'Xác suất chuỗi kết quả độc lập giảm theo lũy thừa bậc n.'], { pct: false, tol: 1e-4, wrongs: [['pval-as-h0-prob', 0.5 * n, 'Nhân 0,5 × n', 'Các lần tung độc lập nhân xác suất lại (lũy thừa), không cộng.']] })]
    })
  },
  {
    id: '7.1-F-b', level: 'F', context: 'nền tảng liên hệ lực kiểm định = 1 − β', structure: 'foundation-power-complement', skills: ['confuse-type1-type2', 'unsure'],
    sample: { betaPct: 18 },
    draw: drawFrom({ betaPct: [12, 18, 25, 30] }),
    valid: ({ betaPct }) => betaPct > 0 && betaPct < 50,
    build: ({ betaPct }) => ({
      prompt: `${DATA}Biết xác suất sai lầm loại II là β = ${betaPct}%. Tính lực kiểm định 1 − β.`,
      fig: F([['β (bỏ sót)', `${betaPct}%`], ['Lực kiểm định 1 − β', `=${num(1 - betaPct / 100, 2)}`]]),
      steps: [numQ('power', 'K', 'Lực kiểm định (dạng thập phân từ 0 đến 1) bằng bao nhiêu?', 1 - betaPct / 100, '1', 'Lấy 1 trừ β.', [`β = ${num(betaPct / 100, 2)}.`, 'Ô hai.', `1 − β = ${num(1 - betaPct / 100, 2)}.`, 'Khá cao khi gần 1.', 'Cộng lại đúng bằng 1.', 'Lực kiểm định đo khả năng phát hiện hiệu ứng có thật.'], { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', betaPct / 100, 'Giữ nguyên β', 'Lực = 1 − β.']] })]
    })
  },
  {
    id: '7.1-F-c', level: 'F', context: 'nền tảng phân biệt điều kiện của hai loại sai lầm', structure: 'foundation-error-types', skills: ['confuse-type1-type2', 'unsure'],
    sample: { kind: 1, alphaPct: 5 },
    draw: drawFrom({ kind: [1, 2], alphaPct: [5, 10] }),
    valid: ({ kind }) => kind === 1 || kind === 2,
    build: ({ kind, alphaPct = 5 }) => ({
      prompt: `${DATA}Mức ý nghĩa chốt trước là α = ${alphaPct}%. Khi H₀ thật sự đúng nhưng ta bác bỏ H₀, hoặc ngược lại, cần phân biệt đúng loại sai lầm.`,
      fig: F([['H₀ đúng nhưng bác bỏ', `Loại I (α = ${num(alphaPct / 100, 2)})`], ['H₁ đúng nhưng giữ H₀', 'Loại II (β)']]),
      steps: [
        numQ('keep', 'K', `Với α = ${num(alphaPct / 100, 2)}, xác suất KHÔNG báo nhầm khi H₀ đúng (1 − α) là bao nhiêu?`, 1 - alphaPct / 100, '0', 'Lấy 1 trừ α.', [`α = ${num(alphaPct / 100, 2)}.`, 'Ô đầu.', `1 − ${num(alphaPct / 100, 2)}.`, `${num(1 - alphaPct / 100, 2)}.`, 'Tổng hai khả năng dưới H₀ bằng 1.'], { pct: false, tol: 1e-3, wrongs: [['confuse-type1-type2', alphaPct / 100, 'Trả về α', 'Xác suất giữ đúng H₀ là 1 − α.']] }),
        pickQ('type', 'C', kind === 1 ? 'Bác bỏ nhầm H₀ khi H₀ đúng gọi là gì?' : 'H₀ sai (H₁ đúng) nhưng ta không bác bỏ H₀ gọi là gì?',
        kind === 1
          ? [['Sai lầm loại I (ứng với α)', null, 'Đúng: báo động giả khi H₀ đúng.'], ['Sai lầm loại II (ứng với β)', 'confuse-type1-type2', 'Loại II là giữ H₀ khi H₁ đúng.'], ['Lực kiểm định (1 − β)', 'confuse-type1-type2', 'Lực là bác bỏ đúng khi H₁ đúng.']]
          : [['Sai lầm loại II (ứng với β)', null, 'Đúng: bỏ sót hiệu ứng thật khi H₁ đúng.'], ['Sai lầm loại I (ứng với α)', 'confuse-type1-type2', 'Loại I là bác bỏ oan khi H₀ đúng.'], ['p-value', 'confuse-type1-type2', 'p-value là độ hiếm dưới H₀, không phải loại sai lầm.']],
        kind === 1 ? '0' : '1', 'Nhớ cặp: I = báo nhầm (H₀ đúng); II = bỏ sót (H₁ đúng).',
        ['Xem trạng thái thật và quyết định.', 'Ô tương ứng.', 'Hai loại sai lầm xảy ra ở hai giả thiết đối lập.', 'Nhầm hai loại dễ đặt sai ngưỡng kiểm soát.', 'Bệnh án dương tính giả là loại I, âm tính giả là loại II.', 'Kiểm lại chữ “H₀ đúng/sai”.', 'Phân định đúng Loại I và Loại II là bước đầu của mọi thiết kế kiểm định.'])]
    })
  }
];

export default templates;

export const contrasts = {
  'pval-as-h0-prob': {
    title: 'P(dữ liệu | H₀) vs P(H₀ | dữ liệu)', cases: [
      { name: 'p-value = 0,031', fig: F([['Giả sử H₀ đúng', '1/32 lần vẫn gặp 5/5 ngửa']]), hl: '0', text: 'Điều kiện là H₀ đúng trước, tính độ hiếm của mẫu.' },
      { name: 'Ngộ nhận P(H₀) = 3,1%', fig: F([['Kiểm định tần suất', 'Không gán xác suất cho giả thuyết H₀']]), hl: '0', text: 'H₀ đúng hay sai là cố định, không phải biến ngẫu nhiên.' }],
    ask: 'Bạn đang đọc p-value theo chiều "nếu H₀ đúng" hay bị đảo ngược thành "xác suất H₀ đúng"?'
  },
  'change-alpha-after': {
    title: 'Chốt α trước vs Dời α sau khi thấy p = 0,0668', cases: [
      { name: 'Chốt trước α = 0,05', fig: F([['p = 0,0668 > 0,05', 'Chưa bác bỏ H₀ (p-value giữ nguyên)']]), hl: '0', text: 'Tỷ lệ báo nhầm đúng 5%.' },
      { name: 'Tự nâng α = 0,10 hậu kiểm', fig: F([['Chọn ngưỡng chiều theo p', 'Thổi phồng sai lầm loại I']]), hl: '0', text: 'α không được chạy theo dữ liệu vừa quan sát.' }],
    ask: 'Ngưỡng α đã được ấn định trước khi mở số liệu hay mới sửa sau khi thấy p?'
  },
  'confuse-type1-type2': {
    title: 'Sai lầm loại I (α) vs Sai lầm loại II (β) & Lực (1 − β)', cases: [
      { name: 'Loại I (dưới H₀)', fig: F([['H₀ đúng nhưng bác bỏ', 'Báo động giả (xác suất α)']]), hl: '0', text: 'Khóa nhầm thẻ hợp lệ.' },
      { name: 'Loại II (dưới H₁)', fig: F([['H₁ đúng nhưng giữ H₀', 'Bỏ sót β · Lực = 1 − β']]), hl: '0', text: 'Bỏ lọt gian lận hoặc máy lỗi.' }],
    ask: 'Tình huống này là báo nhầm khi H₀ đúng (α) hay bỏ sót khi H₁ đúng (β)?'
  },
  'accept-h0-proof': {
    title: 'Chưa bác bỏ H₀ vs Đã chứng minh H₀ đúng', cases: [
      { name: 'n nhỏ, lực 35%', fig: F([['p = 0,0668 > 0,05', 'Thiếu bằng chứng (β = 65%!)']]), hl: '0', text: 'Vắng mặt bằng chứng ≠ bằng chứng vắng mặt.' },
      { name: 'Khẳng định μ = μ₀', fig: F([['Ngụy biện chấp nhận H₀', 'Mẫu to hơn có thể bác bỏ ngay']]), hl: '0', text: 'Cần KTC hoặc tăng n.' }],
    ask: 'p > α do H₀ thật sự đúng hay do cỡ mẫu nhỏ thiếu lực phát hiện?'
  }
};
contrasts.default = contrasts['pval-as-h0-prob'];
