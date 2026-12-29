/** Bài 6.5 · Xác định cỡ mẫu tối thiểu n: làm tròn LÊN, nửa độ rộng E, p = 0,5 bảo thủ và giới hạn thực tế. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { T, B, F } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'round-down-n': { dim: 'K', label: 'Làm tròn xuống (hoặc làm tròn thường 96,04 → 96) thay vì luôn làm tròn LÊN ⌈n⌉' },
  'width-vs-margin': { dim: 'C', label: 'Thay toàn bộ độ rộng khoảng W = 2E vào chỗ của sai số biên E (làm cỡ mẫu thiếu 4 lần)' },
  'sample-size-algebra': { dim: 'K', label: 'Quên bình phương (z*σ/E)² hoặc quên dùng p = 0,5 (p(1−p) = 0,25) khi chưa biết tỷ lệ sơ bộ' },
  'n-fixes-selection-bias': { dim: 'T', label: 'Tưởng tính đủ cỡ mẫu lớn theo công thức là tự động bảo đảm không còn thiên lệch chọn mẫu hay bỏ trả lời' }
};
const DATA = 'Dữ liệu giả lập. ';
const Z = 1.96;

const templates = [
  {
    id: '6.5-S1-a', level: 'S1', context: 'cỡ mẫu ước lượng tỷ lệ chưa biết p với quy tắc làm tròn LÊN (1067,11 → 1068)', structure: 'prop-conservative-ceil', skills: ['round-down-n', 'sample-size-algebra'],
    sample: { ePct: 3 },
    draw: drawFrom({ ePct: [2, 3, 4, 5] }),
    valid: ({ ePct }) => { const raw = (Z * Z * 0.25) / ((ePct / 100) ** 2); return raw - Math.floor(raw) > 0.03 && raw - Math.floor(raw) < 0.45; },
    build: ({ ePct }) => {
      const e = ePct / 100; const raw = (Z * Z * 0.25) / (e * e);
      const nCeil = Math.ceil(raw); const nFloor = Math.floor(raw);
      return {
        prompt: `${DATA}Cần gán nhãn tập đánh giá để ước lượng tỷ lệ đúng với sai số biên E ≤ ${ePct} điểm % (E = ${num(e, 2)}) ở độ tin cậy 95% (lấy z* = 1,96), chưa biết sơ bộ p.`,
        fig: F([['Mức bảo thủ p = 0,5', 'p(1 − p) cực đại = 0,25'], ['Ngưỡng chưa làm tròn 1,96²·0,25/E²', `=${num(raw, 2)}`], ['Làm tròn LÊN n tối thiểu', `=${nCeil}`]]),
        steps: [
          numQ('n', 'K', 'Cần gán nhãn tối thiểu bao nhiêu mẫu (số nguyên)?', nCeil, '1 2', 'Tính 1,96² × 0,25 / E² rồi LUÔN LÀM TRÒN LÊN số nguyên kế tiếp!',
            [`z* = 1,96, p(1−p) = 0,25, E = ${num(e, 2)} ⇒ ngưỡng = ${num(raw, 2)}.`, 'Hai ô cuối.', 'n = ⌈z*² · 0,25 / E²⌉.', `⌈${num(raw, 2)}⌉ = ${nCeil}`, `Lớn hơn ${nFloor} để đảm bảo ME ≤ ${ePct}%.`],
            { unit: 'mẫu', wrongs: [['round-down-n', nFloor, `Làm tròn gần nhất ra ${nFloor}`, `Với n = ${nFloor} < ${num(raw, 2)}, sai số biên sẽ vượt quá ${ePct}%! Bắt buộc làm tròn LÊN ${nCeil}.`], ['sample-size-algebra', Math.ceil((Z * 0.25) / e), 'Quên bình phương z* và E', 'Công thức cỡ mẫu có bình phương: z*² · p(1−p) / E².']] }),
          pickQ('why05', 'C', 'Vì sao khi chưa biết trước tỷ lệ p, ta lại thay p = 0,5 vào công thức cỡ mẫu?', [
            ['Vì p(1 − p) đạt giá trị lớn nhất = 0,25 tại p = 0,5, giúp cỡ mẫu tính ra luôn đủ đạt sai số biên yêu cầu dù p thật bằng bao nhiêu', null, 'Đúng: thiết kế trường hợp xấu nhất (worst-case variance) để không bao giờ bị thiếu mẫu!'],
            ['Vì định lý xác suất nói mọi tỷ lệ chưa biết đều bằng đúng 50%', 'sample-size-algebra', 'Tỷ lệ thật có thể là 10% hay 90%; chọn 0,5 chỉ để chặn trên phương sai.'],
            ['Để tiết kiệm ngân sách với cỡ mẫu nhỏ nhất có thể', 'round-down-n', 'Ngược lại: p = 0,5 cho cỡ mẫu LỚN NHẤT (an toàn nhất), không phải nhỏ nhất!']
          ], '0 2', 'Xét giá trị của p(1 − p) trên đoạn [0; 1].',
          [`max p(1−p) = 0,25 ⇒ n = ${nCeil} đủ cho mọi p.`, 'Ô đầu và ô cuối.', 'Bất đẳng thức z*·SE ≤ E là điều kiện biên nên chỉ làm tròn lên mới giữ dấu ≤.', 'Nếu có nghiên cứu sơ bộ đáng tin rằng p ≤ 0,10 thì mới thay 0,09 để giảm ngân sách.', 'Lưu ý đây là xấp xỉ Chuẩn phục vụ lập kế hoạch.', 'Kiểm ngược ME tại nFloor và nCeil.', 'Hai quy tắc “chọn p = 0,5 khi chưa biết” và “luôn làm tròn LÊN” đều nhằm một mục đích: bảo đảm cam kết độ chính xác.'])
        ]
      };
    }
  },
  {
    id: '6.5-S1-b', level: 'S1', context: 'cỡ mẫu ước lượng trung bình biết σ dự kiến và quy tắc trần', structure: 'mean-sample-size-ceil', skills: ['round-down-n', 'sample-size-algebra', 'width-vs-margin'],
    sample: { sigma: 10, e: 2 },
    draw: drawFrom({ sigma: [10, 12, 15, 20], e: [2, 3] }),
    valid: ({ sigma, e }) => { const raw = (Z * sigma / e) ** 2; return raw - Math.floor(raw) > 0.02 && raw - Math.floor(raw) < 0.48 && apart([Math.ceil(raw), Math.floor(raw), Math.ceil(Z * sigma / e)], 0.5); },
    build: ({ sigma, e }) => {
      const raw = (Z * sigma / e) ** 2; const nCeil = Math.ceil(raw); const nFloor = Math.floor(raw);
      return {
        prompt: `${DATA}Độ trễ có độ lệch chuẩn dự kiến σ = ${sigma} ms. Cần đo tối thiểu bao nhiêu truy vấn độc lập để sai số biên của KTC 95% (lấy z* = 1,96) không vượt quá E = ${e} ms?`,
        fig: T(['Mốc kiểm tra', 'Sai số biên 1,96·σ/√n (ms)', `Đạt ≤ ${e} ms?`], [[`n_dưới = ${nFloor}`, `=${num(Z * sigma / Math.sqrt(nFloor), 4)}`, 'Chưa đạt (vượt ngưỡng)'], [`Cỡ mẫu tối thiểu n`, `=${nCeil} (ME ≤ ${e} ms)`, 'Đạt yêu cầu']]),
        steps: [
          numQ('n', 'K', 'Cỡ mẫu nguyên tối thiểu n cần thu thập là bao nhiêu?', nCeil, 'r0 r1', 'Tính (1,96 × σ / E)² rồi làm tròn LÊN.',
            [`(1,96 × ${sigma} / ${e})² = ${num(raw, 2)}.`, 'So hai hàng của bảng.', 'n = ⌈(z* · σ / E)²⌉.', `⌈${num(raw, 2)}⌉ = ${nCeil}`, `Tại ${nFloor} sai số biên vẫn lớn hơn ${e} ms!`, 'Luôn làm tròn LÊN số nguyên kế tiếp để bảo đảm sai số biên không vượt ngưỡng cam kết.'],
            { unit: 'truy vấn', wrongs: [['round-down-n', nFloor, `Làm tròn xuống ${nFloor}`, `Nhìn hàng 1: với n = ${nFloor}, sai số biên vẫn vượt ${e} ms!`], ['sample-size-algebra', Math.ceil(Z * sigma / e), 'Quên bình phương (z*·σ / E)', '1,96·σ/E mới là cận dưới của √n, phải bình phương lên!'], ['width-vs-margin', Math.ceil((Z * sigma / (2 * e)) ** 2), 'Chia thêm E cho 2', `Đề đã cho trực tiếp sai số biên E = ${e} ms.`]] })
        ]
      };
    }
  },
  {
    id: '6.5-S1-c', level: 'S1', context: 'đề cho toàn bộ độ rộng khoảng W = 2E thay vì sai số biên E', structure: 'full-width-to-margin', skills: ['width-vs-margin', 'round-down-n'],
    sample: { sigma: 12, width: 4 },
    draw: drawFrom({ sigma: [10, 12, 16], width: [4, 6, 8] }),
    valid: ({ sigma, width }) => { const e = width / 2; const raw = (Z * sigma / e) ** 2; const wrongW = (Z * sigma / width) ** 2; return apart([Math.ceil(raw), Math.ceil(wrongW), Math.floor(raw)], 0.5) && raw - Math.floor(raw) > 0.02; },
    build: ({ sigma, width }) => {
      const e = width / 2; const raw = (Z * sigma / e) ** 2;
      const nCeil = Math.ceil(raw); const nFloor = Math.floor(raw);
      const wrongW = Math.ceil((Z * sigma / width) ** 2);
      return {
        prompt: `${DATA}Biết σ dự kiến = ${sigma} g. Yêu cầu TOÀN BỘ ĐỘ RỘNG (từ cận dưới đến cận trên) của khoảng tin cậy 95% (z* = 1,96) không vượt quá ${width} g.`,
        fig: F([['Toàn bộ độ rộng W = U − L', `${width} g`], ['Sai số biên E = W / 2', `=${e} g (nửa độ rộng)`], ['Cỡ mẫu n = ⌈(1,96·σ/E)²⌉', `=${nCeil}`]]),
        steps: [
          numQ('e', 'K', 'Sai số biên E (bán kính nửa khoảng) đưa vào công thức bằng bao nhiêu gam?', e, '0 1', 'Toàn bộ độ rộng khoảng là 2E, nên E = W / 2!',
            [`Độ rộng toàn phần W = ${width} g.`, 'Hai ô đầu.', 'W = (x̄ + E) − (x̄ − E) = 2E ⇒ E = W / 2.', `${width} / 2 = ${e} g`, 'Nhỏ bằng một nửa độ rộng toàn khoảng.'],
            { unit: 'g', wrongs: [['width-vs-margin', width, `Dùng luôn W = ${width} làm E`, `${width} g là khoảng cách từ L tới U (2E), còn công thức dùng bán kính E = W/2!`]] }),
          numQ('n', 'K', 'Cỡ mẫu tối thiểu n cần cân là bao nhiêu gói?', nCeil, '1 2', 'Tính ⌈(1,96 × σ / E)²⌉ với E vừa tìm.',
            [`σ = ${sigma}, E = ${e} ⇒ (1,96×${sigma}/${e})² = ${num(raw, 2)}.`, 'Hai ô cuối.', 'n = ⌈(1,96·σ / E)²⌉.', `⌈${num(raw, 2)}⌉ = ${nCeil}`, `Nếu quên chia đôi W sẽ tính thiếu mất 4 lần mẫu (chỉ ra ${wrongW})!`, 'Đọc cực kỹ đề bài yêu cầu “sai số biên ±E” hay “toàn bộ độ rộng khoảng ≤ W” để không bị thiếu hụt 75% cỡ mẫu.'],
            { unit: 'gói', wrongs: [['width-vs-margin', wrongW, `Thay W = ${width} vào chỗ của E ra ${wrongW}`, 'Thay 2E thay cho E làm mẫu số lớn gấp 4 nên n bị hụt mất 4 lần!'], ['round-down-n', nFloor, `Làm tròn xuống ${nFloor}`, 'Phải làm tròn LÊN để độ rộng không vượt ngưỡng.']] })
        ]
      };
    }
  },
  {
    id: '6.5-S2-a', level: 'S2', context: 'giảm sai số mục tiêu đi một nửa làm chi phí mẫu tăng gấp 4 lần', structure: 'halve-error-quadruple-n', skills: ['sample-size-algebra', 'round-down-n'],
    sample: { n0: 100, k: 2 },
    draw: drawFrom({ n0: [100, 150, 250], k: [2, 3] }),
    valid: () => true,
    build: ({ n0, k }) => ({
      prompt: `${DATA}Để đạt sai số biên E₀ ở độ tin cậy 95%, kế hoạch ban đầu cần đúng n₀ = ${n0} mẫu. Lãnh đạo hỏi: nếu muốn siết sai số biên nhỏ đi ${k} lần (còn E₀ / ${k}) ở cùng độ tin cậy thì cần bao nhiêu mẫu?`,
      fig: B([['Cỡ mẫu cho E₀', n0], [`Cỡ mẫu cho E₀ / ${k}`, n0 * k * k, true]]),
      steps: [
        numQ('n1', 'K', `Cỡ mẫu cần thiết mới bằng bao nhiêu mẫu?`, n0 * k * k, '0 1', `Trong n = (z*σ / E)², E chia ${k} thì n nhân ${k}²!`,
          [`n₀ = ${n0}, hệ số thu hẹp sai số k = ${k}.`, 'Hai thanh.', 'n ∝ 1 / E² ⇒ E mới = E₀/k thì n mới = k² · n₀.', `${k * k} × ${n0} = ${n0 * k * k}`, `Gấp ${k * k} lần, không phải ${k} lần!`, 'Quan hệ bậc hai n ∝ 1/E² là lý do cần thương lượng ngưỡng sai số hợp lý trước khi cam kết ngân sách thu thập dữ liệu.'],
          { unit: 'mẫu', wrongs: [['sample-size-algebra', n0 * k, `Chỉ nhân ${k} ra ${n0 * k}`, `Nhân ${k} cỡ mẫu chỉ giảm sai số được √${k} lần; muốn giảm ${k} lần phải nhân ${k}² = ${k * k}!`], ['round-down-n', Math.round(n0 / k), 'Chia nhỏ cỡ mẫu', 'Sai số nhỏ hơn đòi hỏi cỡ mẫu lớn hơn.']] })
      ]
    })
  },
  {
    id: '6.5-S2-b', level: 'S2', context: 'tiết kiệm cỡ mẫu khi có ước lượng sơ bộ p khác xa 0,5', structure: 'pilot-p-savings', skills: ['sample-size-algebra', 'round-down-n', 'n-fixes-selection-bias'],
    sample: { pEst: 10, ePct: 3 },
    draw: drawFrom({ pEst: [10, 20], ePct: [2, 3, 4] }),
    valid: ({ pEst, ePct }) => { const p = pEst / 100; const raw = (Z * Z * p * (1 - p)) / ((ePct / 100) ** 2); return raw - Math.floor(raw) > 0.03; },
    build: ({ pEst, ePct }) => {
      const p = pEst / 100; const e = ePct / 100;
      const rawEst = (Z * Z * p * (1 - p)) / (e * e);
      const nEst = Math.ceil(rawEst);
      const nCons = Math.ceil((Z * Z * 0.25) / (e * e));
      return {
        prompt: `${DATA}Từ dữ liệu lịch sử đáng tin cậy, biết chắc chắn tỷ lệ lỗi của hệ thống không vượt quá p ≤ ${pEst}%. Cần lập KTC 95% (z* = 1,96) với sai số biên E = ${ePct}% (${num(e, 2)}).`,
        fig: T(['Giả định về p', 'Tích p(1 − p)', 'Cỡ mẫu tối thiểu n'], [['Chưa biết gì (lấy 0,5)', '0,25', nCons], [`Biết chắc p ≤ ${pEst}%`, `=${num(p * (1 - p), 2)}`, `=${nEst}`]]),
        steps: [
          numQ('n', 'K', `Sử dụng cận trên đáng tin p = ${num(p, 2)}, cỡ mẫu tối thiểu n cần kiểm tra là bao nhiêu?`, nEst, 'r1', 'Tính ⌈1,96² × p(1 − p) / E²⌉ rồi làm tròn LÊN.',
            [`p(1−p) = ${num(p * (1 - p), 2)}, E = ${num(e, 2)} ⇒ ngưỡng = ${num(rawEst, 2)}.`, 'Hàng 2.', 'n = ⌈1,96² · p(1−p) / E²⌉.', `⌈${num(rawEst, 2)}⌉ = ${nEst}`, `Tiết kiệm được ${nCons - nEst} mẫu so với mức mù thông tin p = 0,5!`],
            { unit: 'mẫu', wrongs: [['sample-size-algebra', nCons, `Vẫn thay p = 0,5 ra ${nCons}`, 'Đề đã cho cận trên đáng tin cậy p ≤ ' + pEst + '% (trên đoạn [0; 0,5] hàm p(1−p) tăng dần nên tại ' + pEst + '% là lớn nhất).'], ['round-down-n', Math.floor(rawEst), `Làm tròn xuống ${Math.floor(rawEst)}`, 'Luôn phải làm tròn LÊN.']] }),
          pickQ('caution', 'T', `Nếu ngoài thực tế khi thu mẫu xong phát hiện tỷ lệ lỗi thật vọt lên 35% (vượt xa dự kiến ${pEst}%), chuyện gì sẽ xảy ra với KTC trên ${nEst} mẫu này?`, [
            [`Sai số biên thực tế sẽ rộng hơn mục tiêu ±${ePct}% vì p(1−p) tại 0,35 lớn hơn tại ${num(p, 2)}; khi không chắc chắn về p sơ bộ thì dùng p = 0,5 vẫn an toàn hơn`, null, 'Đúng: tiết kiệm mẫu nhờ p sơ bộ đi kèm rủi ro thiếu mẫu nếu ước lượng sơ bộ quá lạc quan!'],
            [`Vẫn đảm bảo sai số ≤ ±${ePct}% vì đã làm tròn lên`, 'sample-size-algebra', 'Làm tròn lên chỉ bù phần lẻ thập phân, không bù được việc p(1−p) tăng hơn gấp đôi!'],
            ['Ước lượng điểm p̂ sẽ bị chệch hệ thống', 'n-fixes-selection-bias', 'p̂ vẫn không chệch nếu lấy mẫu ngẫu nhiên, chỉ có biên sai số rộng hơn dự kiến.']
          ], 'r0 r1', 'So tích p(1 − p) tại 0,35 (= 0,2275) với hàng 2.',
          [`0,35 × 0,65 = 0,2275 > ${num(p * (1 - p), 2)}.`, 'So hai hàng.', 'Chỉ dùng p < 0,5 khi có cận trên bảo thủ vững chắc (ví dụ thay p = 0,20 dù đoán p ≈ 0,10).', 'Nếu hoàn toàn chưa có pilot thì quay về p = 0,5.', 'Đó là cân bằng giữa chi phí gán nhãn và rủi ro không đạt chuẩn độ rộng.', 'Kiểm chiều đơn điệu của p(1−p) trên [0; 0,5].', 'Hiểu vai trò của p(1−p) giúp sử dụng linh hoạt thông tin sơ bộ mà vẫn kiểm soát được rủi ro thiếu mẫu.'])
        ]
      };
    }
  },
  {
    id: '6.5-S2-c', level: 'S2', context: 'bù trừ tỷ lệ không phản hồi (non-response) nhưng vẫn cảnh báo thiên lệch', structure: 'nonresponse-inflation-and-limit', skills: ['n-fixes-selection-bias', 'sample-size-algebra'],
    sample: { nValid: 400, respRate: 80 },
    draw: drawFrom({ nValid: [385, 400, 600], respRate: [50, 80] }),
    valid: ({ nValid, respRate }) => Number.isInteger(nValid * 100 / respRate) || apart([Math.ceil(nValid * 100 / respRate), Math.round(nValid * respRate / 100)], 5),
    build: ({ nValid, respRate }) => {
      const nSend = Math.ceil(nValid / (respRate / 100));
      return {
        prompt: `${DATA}Công thức thống kê yêu cầu thu được tối thiểu n = ${nValid} phiếu trả lời hợp lệ. Dự kiến chỉ có ${respRate}% người được mời chịu trả lời khảo sát.`,
        fig: F([['Số phiếu hợp lệ cần thu', `${nValid} phiếu`], ['Tỷ lệ phản hồi dự kiến', `${respRate}%`], ['Số lời mời cần gửi đi ⌈n / r⌉', `=${nSend} lời mời`]]),
        steps: [
          numQ('send', 'K', 'Cần gửi lời mời khảo sát tới tối thiểu bao nhiêu người để kỳ vọng thu đủ số phiếu hợp lệ (làm tròn LÊN)?', nSend, '0 1 2', 'Chia số phiếu cần thu cho tỷ lệ phản hồi r (không phải nhân!).',
            [`Cần ${nValid} phiếu, tỷ lệ trả lời ${respRate}%.`, 'Cả ba ô.', 'n_gửi = ⌈n_cần / r⌉.', `⌈${nValid} / ${num(respRate / 100, 2)}⌉ = ${nSend}`, `Kiểm ngược: ${nSend} × ${respRate}% ≥ ${nValid}.`],
            { unit: 'người', wrongs: [['sample-size-algebra', Math.round(nValid * respRate / 100), `Nhân ${nValid} với ${respRate}%`, 'Nhân với tỷ lệ < 1 làm số gửi nhỏ hơn cả số cần thu! Phải CHIA cho tỷ lệ phản hồi.']] }),
          pickQ('bias', 'T', `Sau khi gửi ${nSend} lời mời và thu đủ đúng ${nValid} phiếu trả lời, sai số nào VẪN CÓ THỂ còn tồn tại mà việc gửi bù thêm lời mời không tự xóa được?`, [
            [`Thiên lệch không phản hồi (non-response bias): nếu ${100 - respRate}% người từ chối trả lời có quan điểm khác hẳn nhóm chịu trả lời thì kết quả vẫn bị chệch`, null, 'Đúng: gửi bù chỉ khôi phục đủ cỡ mẫu n để giữ SE nhỏ, không xóa được sự khác biệt hệ thống giữa người trả lời và người im lặng!'],
            ['Không còn bất kỳ sai số hay thiên lệch nào nữa vì đã thu đủ đúng số phiếu công thức yêu cầu', 'n-fixes-selection-bias', 'Đủ số phiếu chỉ đảm bảo biên sai số ngẫu nhiên SE, không bảo đảm nhóm trả lời đại diện cho nhóm từ chối!'],
            ['Sai số chuẩn SE tăng vọt lên vô cực', 'sample-size-algebra', `Thu được ${nValid} phiếu độc lập thì SE vẫn tính trên ${nValid} phiếu.`]
          ], '1 2', `Nhóm ${100 - respRate}% không trả lời có chắc giống nhóm ${respRate}% trả lời không?`,
          [`${100 - respRate}% im lặng có thể bận rộn hơn hoặc bất mãn hơn.`, 'Hai ô cuối.', 'Trong khảo sát thực tế, tăng tỷ lệ phản hồi (nhắc lại, rút ngắn phiếu, khảo sát mẫu phụ nhóm im lặng) quan trọng hơn gửi tràn lan.', 'Công thức n = z²p(1−p)/E² chỉ giải quyết phần phương sai lấy mẫu ngẫu nhiên.', 'Báo cáo chuẩn luôn phải ghi rõ cả cỡ mẫu thu được LẪN tỷ lệ phản hồi.', 'Kiểm so sánh nhân khẩu học nhóm trả lời với khung tổng thể.', 'Lập kế hoạch cỡ mẫu chuyên nghiệp luôn gồm cả hai vế: số lượng phiếu cần thu và phương án kiểm soát thiên lệch bỏ trả lời.'])
        ]
      };
    }
  },
  {
    id: '6.5-S3-a', level: 'S3', transfer: true, context: 'ngân sách gán nhãn có trần cứng: báo cáo trung thực sai số biên đạt được', structure: 'budget-constrained-margin', skills: ['n-fixes-selection-bias', 'sample-size-algebra'],
    sample: { budget: 1200, costPer: 3 },
    draw: drawFrom({ budget: [1200, 1800, 2700], costPer: [3] }),
    valid: () => true,
    build: ({ budget, costPer }) => {
      const nMax = Math.floor(budget / costPer);
      const meAchieved = Z * 0.5 / Math.sqrt(nMax);
      return {
        prompt: `${DATA}Đội AI muốn ước lượng độ chính xác mô hình (chưa biết p, lấy p = 0,5, KTC 95% với z* = 1,96) với mong muốn ban đầu E = 2% (cần 2.401 mẫu). Tuy nhiên tổng ngân sách gán nhãn tối đa chỉ có ${budget} nghìn đồng, mỗi mẫu chuyên gia gán nhãn tốn ${costPer} nghìn đồng.`,
        fig: F([['Số mẫu tối đa ngân sách mua được', `${budget}/${costPer} =${nMax} mẫu (< 2.401)`], ['Sai số biên bảo thủ đạt được 1,96·0,5/√n', `=±${num(meAchieved * 100, 2)}%`]]),
        steps: [
          numQ('me', 'K', `Với cỡ mẫu tối đa mua được n = ${nMax} (lấy p = 0,5, z* = 1,96), sai số biên tối đa E đạt được là bao nhiêu?`, meAchieved, '0 1', 'Tính 1,96 × 0,5 / √n_max.',
            [`n_max = ${nMax} ⇒ √n_max = ${num(Math.sqrt(nMax), 2)}.`, 'Hai ô.', 'E = 1,96 × √(0,25 / n_max) = 0,98 / √n_max.', `0,98 / ${num(Math.sqrt(nMax), 4)} = ${num(meAchieved, 4)}`, `Rộng hơn mức mong muốn 2%, nhưng là con số trung thực!`],
            { pct: true, tol: 0.001, wrongs: [['sample-size-algebra', (Z * 0.25) / nMax, 'Chia cho n thay vì √n', 'Sai số biên chia cho √n!']] }),
          pickQ('decision', 'T', 'Khi ngân sách chuyên gia không đủ cho mức ±2%, phương án xử lý nào đúng chuẩn khoa học và kỹ thuật?', [
            [`Báo cáo minh bạch rằng với ngân sách hiện tại (n = ${nMax} mẫu ngẫu nhiên do chuyên gia gán), sai số biên đạt ±${num(meAchieved * 100, 2)}% (hoặc xin thêm ngân sách nếu quyết định bắt buộc cần ±2%)`, null, 'Đúng: báo cáo đúng độ bất định đạt được theo ngân sách, không đánh đổi chất lượng nhãn lấy số lượng ảo!'],
            ['Bỏ chuyên gia, nhờ 1 người gán bừa thật nhanh 2.500 mẫu kém chất lượng cho đủ con số n = 2.401', 'n-fixes-selection-bias', 'Nhãn sai làm chệch hoàn toàn độ chính xác ước lượng; n lớn với nhãn rác còn tệ hơn n vừa với nhãn chuẩn!'],
            [`Nhân bản ${nMax} mẫu đã có nhiều lần cho đủ 2.401 dòng rồi đưa vào công thức SE`, 'sample-size-algebra', 'Nhân bản dữ liệu cũ là gian lận thống kê: lượng thông tin độc lập vẫn chỉ là ' + nMax + ' mẫu!']
          ], '0 1', 'Nhân bản dòng dữ liệu hoặc gán nhãn ẩu có tăng thông tin thật không?',
          [`n = ${nMax} chuẩn xác tốt hơn 2.400 mẫu nhãn lỗi.`, 'Cả hai ô.', 'Ngân sách bị chặn trên thì làm tròn XUỐNG số mẫu mua được ⌊Ngân_sách / Giá⌋, rồi báo cáo đúng E tương ứng!', 'Chú ý sự đối lập rất hay: tìm n để đạt E thì làm tròn LÊN ⌈n⌉; tìm n tối đa trong ngân sách cố định thì làm tròn XUỐNG ⌊n⌋!', 'Chất lượng phép đo và tính ngẫu nhiên không bao giờ được hy sinh chỉ để làm đẹp n.', 'Kiểm lại E × √n = 0,98.', 'Biết quy đổi hai chiều giữa Ngân sách ↔ Sai số biên giúp người làm dữ liệu đối thoại sòng phẳng với quản lý dự án.'])
        ]
      };
    }
  },
  {
    id: '6.5-S3-b', level: 'S3', transfer: true, context: 'hiệu chỉnh quần thể hữu hạn khi khảo sát trong một trường/công ty cỡ N vừa phải', structure: 'finite-population-sample-size', skills: ['sample-size-algebra', 'round-down-n', 'n-fixes-selection-bias'],
    sample: { N: 500 },
    draw: drawFrom({ N: [400, 500, 1000] }),
    valid: () => true,
    build: ({ N }) => {
      const n0 = (Z * Z * 0.25) / (0.05 * 0.05); // 384.16
      const rawFpc = (n0 * N) / (n0 + N - 1);
      const nCeil = Math.ceil(rawFpc);
      return {
        prompt: `${DATA}Khảo sát ngẫu nhiên KHÔNG HOÀN LẠI trong một công ty chỉ có tổng cộng N = ${N} nhân viên (sai số biên E ≤ 5%, tin cậy 95%, p = 0,5). Cỡ mẫu quần thể vô hạn là n₀ = 1,96²·0,25/0,05² = 384,16. Với quần thể hữu hạn nhỏ, công thức hiệu chỉnh là n ≥ (n₀ · N) / (n₀ + N − 1).`,
        fig: F([['Nếu quần thể rất lớn (vô hạn)', '⌈384,16⌉ = 385 người'], [`Quần thể hữu hạn N = ${N} (ngưỡng ${num(rawFpc, 2)})`, `=${nCeil}`]]),
        steps: [
          numQ('nfpc', 'K', `Áp dụng hiệu chỉnh quần thể hữu hạn cho N = ${N} (và làm tròn LÊN), cần khảo sát tối thiểu bao nhiêu nhân viên?`, nCeil, '1', 'Tính (384,16 × N) / (384,16 + N − 1) rồi làm tròn LÊN.',
            [`n₀ = 384,16, N = ${N}.`, 'Ô thứ hai.', 'n = ⌈(n₀ · N) / (n₀ + N − 1)⌉.', `⌈${num(rawFpc, 2)}⌉ = ${nCeil}`, `Nhỏ hơn hẳn 385 (và luôn ≤ N = ${N})!`],
            { unit: 'nhân viên', wrongs: [['round-down-n', Math.floor(rawFpc), `Làm tròn xuống ${Math.floor(rawFpc)}`, 'Dù hiệu chỉnh hữu hạn vẫn phải làm tròn LÊN để không vượt sai số 5%.'], ['sample-size-algebra', 385, 'Giữ nguyên 385', `Với công ty chỉ ${N} người, rút không hoàn lại làm giảm phương sai nên cần ít hơn 385!`]] }),
          pickQ('million', 'C', 'Ngược lại, khi khảo sát toàn bộ thành phố 10 triệu dân với toàn quốc 100 triệu dân (cùng E = 5%, 95%), cỡ mẫu cần thiết giữa hai nơi chênh nhau thế nào?', [
            ['Gần như bằng nhau (đều là 385 người!): khi N >> n₀ thì N / (n₀ + N − 1) ≈ 1 nên cỡ mẫu hầu như không phụ thuộc quy mô dân số N', null, 'Đúng: nghịch lý trực giác nổi tiếng — nếm 1 thìa súp từ nồi 2 lít hay nồi 200 lít (đã khuấy đều) đều cần cỡ thìa như nhau!'],
            ['Toàn quốc gấp 10 lần dân số nên phải cần cỡ mẫu gấp 10 lần (3.850 người)', 'sample-size-algebra', 'Sai lầm rất phổ biến: khi N đã hàng trăm nghìn trở lên, cỡ mẫu chỉ phụ thuộc E và σ (hoặc p), gần như độc lập với N!'],
            ['Thành phố lớn nên mẫu thuận tiện ở 1 ngã tư cũng đại diện cho cả nước', 'n-fixes-selection-bias', 'Nồi súp phải được “khuấy đều” (lấy mẫu ngẫu nhiên bao phủ cả nước) thì 385 mẫu mới có giá trị!']
          ], '0 1', 'Thay N = 10.000.000 vào (384,16 × N) / (384,16 + N − 1) ra bao nhiêu?',
          [`Với N ≥ 100.000, n_hiệu_chỉnh ≈ 384,0 → vẫn tròn lên 385!`, 'Cả hai ô.', 'Chỉ khi n₀ chiếm trên 5% tổng thể N (như công ty 500 người) hiệu chỉnh hữu hạn mới giảm đáng kể.', 'Khi N rất lớn, thách thức không phải tăng n theo N, mà là xây dựng khung lấy mẫu ngẫu nhiên phủ khắp N!', 'Kết nối trực tiếp với hệ số hiệu chỉnh Siêu bội (Bài 4.2).', 'Kiểm tra: khi E → 0 (n₀ → ∞), công thức tự hội tụ về n = N (điều tra toàn bộ).', 'Ví dụ “thìa súp” giải thích vì sao một khảo sát quốc gia thiết kế tốt chỉ cần vài nghìn người thay vì hàng triệu người.'])
        ]
      };
    }
  },
  {
    id: '6.5-S3-c', level: 'S3', transfer: true, context: 'cảnh báo dùng z* thay t* khi cỡ mẫu tính ra cho trung bình quá nhỏ', structure: 'small-n-z-vs-t-planning', skills: ['sample-size-algebra', 'width-vs-margin', 'round-down-n'],
    sample: { sigma: 4, e: 4 },
    draw: drawFrom({ sigma: [4, 6], e: [4, 6] }),
    valid: ({ sigma, e }) => sigma === e,
    build: ({ sigma, e }) => {
      const rawZ = (Z * sigma / e) ** 2; // 3.8416
      const nZ = Math.ceil(rawZ); // 4
      // Với n = 4 và chưa biết σ thật (phải dùng s từ mẫu), df = 3 có t_0.975(3) = 3.182 >> 1.96!
      // n = 6 (df = 5, t = 2.571): 2.571 / sqrt(6) = 1.05 > 1; n = 7 (df = 6, t = 2.447): 2.447 / sqrt(7) = 0.925 <= 1!
      return {
        prompt: `${DATA}Thử nghiệm phá hủy đắt đỏ: σ dự kiến ≈ ${sigma}, muốn sai số biên E ≤ ${e} ở KTC 95% (khi lập KTC thực tế sẽ phải dùng s của mẫu vì chưa biết chắc σ). Công thức xấp xỉ Chuẩn cho n_Z = ⌈(1,96 × ${sigma} / ${e})²⌉ = ⌈3,84⌉ = 4.`,
        fig: T(['Cỡ mẫu n', 'df = n − 1', 't*₀,₉₇₅(df)', 't* / √n (cần ≤ 1,00)'], [[4, 3, '3,182', '=1,591 (vượt ngưỡng!)'], [6, 5, '2,571', '=1,050 (vẫn vượt!)'], [7, 6, '2,447', '=0,925 (ĐẠT ≤ 1)']]),
        steps: [
          numQ('nz', 'K', 'Công thức xấp xỉ Chuẩn ban đầu ⌈(1,96 × σ / E)²⌉ cho ra bao nhiêu mẫu?', nZ, 'r0', 'Tính ⌈1,96² × 1²⌉.',
            [`σ / E = 1 ⇒ 1,96² = 3,8416.`, 'Hàng n = 4.', '⌈3,8416⌉ = 4.', '4', 'Nhưng ở n = 4 thì t*(df = 3) = 3,182 lớn hơn 1,96 rất nhiều!'],
            { unit: 'mẫu', wrongs: [['round-down-n', 3, 'Làm tròn xuống 3', '3,84 làm tròn lên là 4.']] }),
          pickQ('iter', 'T', 'Nhìn bảng kiểm chứng theo phân phối Student t (cột cuối cần t* / √n ≤ E/σ = 1), vì sao chọn n = 4 chưa đủ và phải nâng lên n = 7?', [
            ['Vì khi chưa biết σ thật và cỡ mẫu nhỏ, KTC thực tế dùng t*(n − 1) lớn hơn hẳn 1,96; phải lặp kiểm với t* nên cần ít nhất n = 7 mới đạt sai số biên yêu cầu', null, 'Đúng: công thức (z*σ/E)² chỉ là xấp xỉ khởi đầu — khi n nhỏ (< 30) và chưa biết σ, phải cộng bù thêm bậc tự do cho phân phối t!'],
            ['Chỉ cần giữ n = 4 rồi lúc phân tích ép dùng Z = 1,96 thay vì Student t', 'sample-size-algebra', 'Chưa biết σ trên n = 4 mà ép dùng Z làm độ bao phủ thực tụt xuống chỉ còn ~86% thay vì 95%!'],
            ['Phải nhân n = 4 lên gấp 4 thành 16 vì toàn bộ độ rộng gấp đôi', 'width-vs-margin', `Đề đã cho trực tiếp sai số biên E = ${e}; bảng chỉ rõ n = 7 là đã đạt t*/√7 = 0,925 ≤ 1.`]
          ], 'r0 r1 r2', 'So cột cuối ở n = 4 (1,591), n = 6 (1,050) và n = 7 (0,925).',
          [`n = 4 cho ME kỳ vọng ≈ 1,59·σ > E; n = 7 mới xuống 0,93·σ ≤ E.`, 'Cả ba hàng.', 'Một mẹo thực hành rất nổi tiếng khi n_Z nhỏ: cộng thêm 2 đến 3 mẫu cho KTC 95% dùng t!', 'Ngoài ra bản thân s của mẫu nhỏ cũng dao động quanh σ dự kiến nên dư thêm vài mẫu càng an toàn.', 'Khi n_Z ≥ 100 thì t* ≈ z* nên chênh lệch chỉ ~1–2 mẫu.', 'Luôn nêu rõ công thức cỡ mẫu là ước tính lập kế hoạch (planning approximation).', 'Kiểm tra ngược bằng phân phối t khi mẫu nhỏ thể hiện sự cẩn trọng đúng mực của người thiết kế thực nghiệm.'])
        ]
      };
    }
  },
  {
    id: '6.5-F-a', level: 'F', context: 'làm tròn LÊN mọi kết quả cỡ mẫu có phần lẻ', structure: 'base-ceil-rule', skills: ['round-down-n', 'unsure'],
    sample: { whole: 96 },
    draw: drawFrom({ whole: [61, 96, 138, 384] }),
    valid: () => true,
    build: ({ whole }) => ({
      prompt: `${DATA}Giải bất đẳng thức sai số biên cho kết quả n ≥ ${whole},08.`,
      fig: F([['Bất đẳng thức', `n ≥ ${whole},08`], ['Số nguyên nhỏ nhất thỏa mãn', `=${whole + 1}`]]),
      steps: [numQ('n', 'K', 'Cỡ mẫu nguyên tối thiểu n phải chọn là bao nhiêu?', whole + 1, '0 1', 'Dù phần thập phân chỉ là ,08 vẫn phải làm tròn LÊN số nguyên kế tiếp!',
        [`n ≥ ${whole},08.`, 'Hai ô.', `n = ⌈${whole},08⌉.`, `${whole + 1}`, `${whole} < ${whole},08 nên không thỏa bất đẳng thức!`, 'Cỡ mẫu là bài toán giải bất đẳng thức n ≥ ngưỡng nên quy tắc duy nhất đúng là hàm trần ⌈·⌉.'],
        { unit: 'mẫu', wrongs: [['round-down-n', whole, `Làm tròn gần nhất xuống ${whole}`, `n = ${whole} nhỏ hơn ${whole},08 nên vi phạm ngưỡng sai số biên!`]] })]
    })
  },
  {
    id: '6.5-F-b', level: 'F', context: 'đổi từ toàn bộ độ rộng khoảng sang sai số biên E', structure: 'base-half-width', skills: ['width-vs-margin', 'unsure'],
    sample: { w: 6 },
    draw: drawFrom({ w: [4, 6, 8, 10] }),
    valid: () => true,
    build: ({ w }) => ({
      prompt: `${DATA}Khoảng tin cậy có dạng [x̄ − E; x̄ + E]. Đề yêu cầu toàn bộ chiều dài khoảng không vượt quá W = ${w} đơn vị.`,
      fig: F([['Chiều dài cả khoảng W = 2E', w], ['Sai số biên E = W / 2', `=${w / 2}`]]),
      steps: [numQ('e', 'K', 'Giá trị sai số biên E bằng bao nhiêu?', w / 2, '0 1', 'Chia chiều dài cả khoảng cho 2.',
        [`W = ${w}.`, 'Hai ô.', 'E = W / 2.', `${w} / 2 = ${w / 2}`, 'Khoảng trải sang trái E và sang phải E, tổng cộng là 2E.', 'Luôn chia đôi chiều dài toàn khoảng để lấy bán kính E trước khi thay vào công thức cỡ mẫu.'],
        { wrongs: [['width-vs-margin', w, `Giữ nguyên ${w}`, `${w} là cả hai bên cộng lại (2E), sai số biên E chỉ là một nửa.`]] })]
    })
  },
  {
    id: '6.5-F-c', level: 'F', context: 'bình phương tỷ số khi giải ngược từ SE ra cỡ mẫu n', structure: 'base-square-n', skills: ['sample-size-algebra', 'unsure'],
    sample: { z: 2, sig: 15, e: 3 },
    draw: drawFrom({ z: [2], sig: [12, 15, 18, 21], e: [3] }),
    valid: ({ z, sig, e }) => apart([(z * sig / e) ** 2, z * sig / e], 5),
    build: ({ z, sig, e }) => {
      const n = (z * sig / e) ** 2;
      return {
        prompt: `${DATA}Lấy hệ số z* = ${z}, độ lệch chuẩn σ = ${sig} và sai số biên mục tiêu E = ${e}. Giải bất đẳng thức z* · σ / √n ≤ E.`,
        fig: F([['√n ≥ z* · σ / E', `${z}×${sig}/${e} =${z * sig / e}`], ['Bình phương hai vế: n ≥', `=${n}`]]),
        steps: [numQ('n', 'K', 'Cỡ mẫu tối thiểu n bằng bao nhiêu?', n, '0 1', 'Tính (z* · σ / E)².',
          [`z*·σ/E = ${z * sig / e}.`, 'Hai ô.', 'n = (z* · σ / E)².', `(${z * sig / e})² = ${n}`, `Kiểm lại: ${z} × ${sig} / √${n} = ${e}.`, 'Vì n nằm dưới dấu căn trong SE nên khi giải tìm n luôn phải bình phương toàn bộ cụm (z*·σ/E).'],
          { wrongs: [['sample-size-algebra', z * sig / e, `Quên bình phương ra ${z * sig / e}`, `${z * sig / e} mới là √n, phải bình phương lên!`]] })]
      };
    }
  }
];
export default templates;

export const contrasts = {
  'round-down-n': {
    title: 'Làm tròn thường (sai) vs Luôn làm tròn LÊN ⌈n⌉ (đúng)', cases: [
      { name: 'Sai: 384,16 → 384', fig: F([['n = 384 < 384,16', 'ME = 5,001% (vượt ngưỡng 5%!)']]), hl: '0', text: 'Nhỏ hơn ngưỡng bất đẳng thức dù chỉ 0,16.' },
      { name: 'Đúng: ⌈384,16⌉ = 385', fig: F([['n = 385 ≥ 384,16', 'ME = 4,995% (đạt ≤ 5%)']]), hl: '0', text: 'Số nguyên nhỏ nhất thỏa mãn điều kiện.' }],
    ask: 'Kết quả chưa làm tròn có phần thập phân > 0 không? Bạn đã làm tròn LÊN chưa?'
  },
  'width-vs-margin': {
    title: 'Sai số biên E (nửa khoảng) vs Toàn bộ độ rộng W = 2E', cases: [
      { name: 'x̄ ± E', fig: F([['Bán kính 1 phía = E', 'Thay thẳng E vào mẫu số']]), hl: '0', text: 'Từ tâm tới một đầu mút.' },
      { name: 'Cả khoảng U − L ≤ W', fig: F([['W = 2E ⇒ E = W / 2', 'Phải chia đôi W trước khi tính!']]), hl: '0', text: 'Quên chia đôi làm cỡ mẫu thiếu mất 4 lần.' }],
    ask: 'Con số đề cho là bán kính ±E hay toàn bộ chiều dài khoảng 2E?'
  },
  'sample-size-algebra': {
    title: 'Chi phí bậc hai: muốn E giảm một nửa, cần n gấp BỐN', cases: [
      { name: 'E = ±4% (p = 0,5)', fig: F([['n = ⌈1,96²·0,25 / 0,04²⌉', '601 mẫu']]), hl: '0', text: 'Mức chi phí cơ sở.' },
      { name: 'E = ±2% (giảm nửa)', fig: F([['n = ⌈1,96²·0,25 / 0,02²⌉', '2.401 mẫu (gấp 4 lần!)']]), hl: '0', text: 'Do E² nằm dưới mẫu số.' }],
    ask: 'Bạn đã bình phương (z*σ/E)² và dùng p = 0,5 khi chưa biết p chưa?'
  }
};
contrasts['n-fixes-selection-bias'] = contrasts['sample-size-algebra'];
contrasts.default = contrasts['round-down-n'];
