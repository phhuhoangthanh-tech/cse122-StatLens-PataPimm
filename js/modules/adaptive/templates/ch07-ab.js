/** Bài 7.5 · Thử nghiệm A/B & hai tỷ lệ: p_pool = (k₁+k₂)/(n₁+n₂), SE gộp để kiểm định, SE KHÔNG gộp cho KTC, tương đối vs tuyệt đối và peeking. 9 mẫu S và 3 bài nền. Mọi dữ liệu là giả lập. */
import { F, T } from '../../visual-lens/examples.js';
import { numQ, pickQ, drawFrom, apart, pc } from './steps.js';
import { num } from '../../visual-lens/svg.js';

export const errors = {
  'pool-wrong-in-test': { dim: 'K', label: 'Lấy trung bình cộng (p̂₁+p̂₂)/2 khi n₁ ≠ n₂ hoặc quên gộp để tính SE_pool kiểm định H₀: p₁ = p₂' },
  'pool-in-ci': { dim: 'C', label: 'Dùng tỷ lệ gộp p_pool vào công thức Khoảng Tin Cậy cho p₂ − p₁ thay vì SE không gộp' },
  'relative-vs-absolute': { dim: 'K', label: 'Nhầm chênh lệch tuyệt đối (điểm phần trăm p₂ − p₁) với tỷ lệ tăng tương đối (p₂ − p₁)/p₁' },
  'peeking-no-random': { dim: 'T', label: 'Dừng thí nghiệm sớm khi thấy p < 0,05 (peeking) hoặc bỏ qua chi phí triển khai thực tế' }
};
const DATA = 'Dữ liệu giả lập. ';

const templates = [
  {
    id: '7.5-S1-a', level: 'S1', context: 'A/B chuẩn cân bằng (n₁ = n₂ = 200): tính p_pool, SE_pool và phân biệt KTC', structure: 'ab-balanced-pool-vs-ci', skills: ['pool-wrong-in-test', 'pool-in-ci', 'relative-vs-absolute'],
    sample: { n: 200, k1Pct: 10, k2Pct: 35 },
    draw: drawFrom({ n: [200, 300], k1Pct: [10, 15], k2Pct: [25, 35] }),
    valid: ({ n, k1Pct, k2Pct }) => {
      const k1 = Math.round((n * (k1Pct ?? 20)) / 100); const k2 = Math.round((n * (k2Pct ?? 30)) / 100);
      const p1 = k1 / n; const p2 = k2 / n; const diff = p2 - p1; const rel = diff / p1;
      const pp = (k1 + k2) / (2 * n);
      const sePool = Math.sqrt(pp * (1 - pp) * (2 / n));
      const seCi = Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n);
      return diff > 0.03 && apart([diff, rel, pp, sePool, seCi], 0.0005);
    },
    build: ({ n, k1, k2, k1Pct, k2Pct }) => {
      const kk1 = k1 ?? Math.round((n * k1Pct) / 100); const kk2 = k2 ?? Math.round((n * k2Pct) / 100);
      const p1 = kk1 / n; const p2 = kk2 / n; const diff = p2 - p1; const rel = diff / p1;
      const pp = (kk1 + kk2) / (2 * n);
      const sePool = Math.sqrt(pp * (1 - pp) * (2 / n));
      const seCi = Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n);
      const z = diff / sePool;
      return {
        prompt: `${DATA}Thử nghiệm A/B ngẫu nhiên: nhóm A có ${kk1}/${n} người bấm (${pc(p1)}), nhóm B có ${kk2}/${n} (${pc(p2)}).`,
        fig: T(['Nhóm', 'Bấm', 'n', 'Tỷ lệ'], [['A', String(kk1), String(n), `=${pc(p1)}`], ['B', String(kk2), String(n), `=${pc(p2)}`], ['Gộp', String(kk1 + kk2), String(2 * n), `=${num(pp, 4)}`]]),
        steps: [
          numQ('diff', 'K', 'Hiệu tuyệt đối p̂_B − p̂_A (dạng thập phân) bằng bao nhiêu?', diff, '0.3 1.3', 'Trừ hai tỷ lệ của B và A.',
            [`p̂_B = ${num(p2, 2)}, p̂_A = ${num(p1, 2)}.`, 'Cột tỷ lệ hai hàng A, B.', 'p̂_B − p̂_A.', `${num(p2, 2)} − ${num(p1, 2)} = ${num(diff, 2)}.`, `Đây là chênh lệch điểm phần trăm, KHÔNG phải tăng tương đối +${Math.round(rel * 100)}%.`],
            { pct: false, tol: 1e-4, wrongs: [['relative-vs-absolute', rel, 'Tính mức tăng tương đối (p_B − p_A)/p_A', `Số ${num(rel, 2)} (+${Math.round(rel * 100)}%) là mức TĂNG TƯƠNG ĐỐI; hiệu tuyệt đối là p̂_B − p̂_A = ${num(diff, 2)}.`]] }),
          numQ('ppool', 'K', 'Dưới H₀: p_A = p_B, tỷ lệ gộp p_pool bằng bao nhiêu?', pp, 'r2', 'Gộp tử với tử, mẫu với mẫu: (k₁ + k₂)/(n₁ + n₂).',
            [`(${kk1} + ${kk2})/(${n} + ${n}).`, 'Hàng Gộp.', `${num(pp, 4)}.`, 'Dùng để tính SE_pool kiểm định H₀.', 'Không dùng p_pool trong KTC!'],
            { pct: false, tol: 1e-4, wrongs: [['pool-wrong-in-test', diff, 'Lấy hiệu p_B − p_A', 'p_pool là tỷ lệ chung gộp cả hai nhóm dưới giả thiết p_A = p_B.']] }),
          numQ('sepool', 'K', 'Tính SE_pool = √[p_pool(1 − p_pool)(1/n₁ + 1/n₂)] và cho biết thống kê z = ' + num(z, 2) + '.', sePool, 'r2', 'Thay p_pool vừa tính vào công thức SE dưới H₀.',
            [`p_pool = ${num(pp, 4)}, n₁ = n₂ = ${n}.`, 'Hàng Gộp.', `SE_pool = ${num(sePool, 5)}.`, `⇒ z = ${num(diff, 2)}/${num(sePool, 5)} ≈ ${num(z, 2)}.`, 'Lưu ý KTC 95% lại dùng SE không gộp = ' + num(seCi, 5) + '.'],
            { pct: false, tol: 1e-4, wrongs: [['pool-in-ci', seCi, 'Dùng SE không gộp vào chỗ kiểm định', 'KTC mới dùng SE không gộp; kiểm định H₀: p_A = p_B phải gộp p_pool để tính SE_pool.']] }),
          pickQ('cise', 'C', 'Khi dựng KTC 95% cho hiệu (p_B − p_A), ta phải dùng SE nào ở công thức [hiệu ± 1,96·SE]?', [
            [`SE KHÔNG gộp = ${num(seCi, 4)} vì KTC không ép giả định p_A = p_B`, null, 'Đúng: ngoài H₀, hai nhóm có thể có tỷ lệ thật khác nhau nên không được gộp!'],
            [`Dùng lại đúng SE_pool = ${num(sePool, 4)} cho tiện`, 'pool-in-ci', 'Sai bản chất: KTC không đứng dưới giả thiết H₀ nên phải giữ phương sai riêng từng nhóm!'],
            ['Lấy tăng tương đối +50% làm tâm KTC', 'relative-vs-absolute', 'KTC chuẩn ở đây dựng quanh hiệu tuyệt đối p̂_B − p̂_A.']
          ], '0.3 1.3', 'Phân biệt trạng thái dưới H₀ (kiểm định) và tự do (KTC).',
          ['KTC 95% xét vùng giá trị hợp lý cho p_B − p_A.', 'Cột tỷ lệ hai hàng đầu.', 'Không gộp khi không ép p_A = p_B.', 'Nếu dùng SE_pool cho KTC mà p_A rất khác p_B, bề rộng KTC sẽ sai.', 'Chú ý hai số SE khác nhau rõ khi độ chênh lớn.', 'Kiểm lại chữ “KTC”.', 'Nhớ ranh giới: Kiểm định → SE_pool; Khoảng tin cậy → SE không gộp.'])
        ]
      };
    }
  },
  {
    id: '7.5-S1-b', level: 'S1', context: 'hai cỡ mẫu LỆCH nhau (n₁ ≠ n₂) phá bẫy trung bình cộng (p̂₁+p̂₂)/2', structure: 'unbalanced-pool-trap', skills: ['pool-wrong-in-test', 'pool-in-ci'],
    sample: { n1: 100, k1: 20, n2: 400, k2: 120 },
    draw: drawFrom({ n1: [100], k1: [20, 10], n2: [400], k2: [120, 80] }),
    valid: ({ n1, k1, n2, k2 }) => {
      const p1 = k1 / n1; const p2 = k2 / n2;
      const pp = (k1 + k2) / (n1 + n2);
      const meanNaive = (p1 + p2) / 2;
      const sePool = Math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2));
      const seCi = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
      return apart([pp, meanNaive, sePool, seCi], 0.001);
    },
    build: ({ n1, k1, n2, k2 }) => {
      const p1 = k1 / n1; const p2 = k2 / n2;
      const pp = (k1 + k2) / (n1 + n2); const meanNaive = (p1 + p2) / 2;
      const sePool = Math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2));
      return {
        prompt: `${DATA}Thử nghiệm bất đối xứng: nhóm A nhỏ hơn (${k1}/${n1} = ${pc(p1)}), nhóm B lớn gấp 4 (${k2}/${n2} = ${pc(p2)}). Tính p_pool và SE_pool đúng.`,
        fig: T(['Nhóm', 'Bấm', 'n', 'Tỷ lệ'], [['A', String(k1), String(n1), `=${pc(p1)}`], ['B', String(k2), String(n2), `=${pc(p2)}`], ['Gộp đúng', String(k1 + k2), String(n1 + n2), `=${num(pp, 4)}`]]),
        steps: [
          numQ('ppool', 'K', 'Tỷ lệ gộp p_pool = (k₁ + k₂)/(n₁ + n₂) bằng bao nhiêu?', pp, 'r2', 'Gộp tổng người bấm chia tổng cỡ mẫu hai nhóm — KHÔNG chia đôi hai tỷ lệ!',
            [`k₁+k₂ = ${k1 + k2}, n₁+n₂ = ${n1 + n2}.`, 'Hàng Gộp đúng.', 'p_pool = (k₁ + k₂)/(n₁ + n₂).', `${k1 + k2}/${n1 + n2} = ${num(pp, 4)}.`, `Khác hẳn trung bình cộng ${num(meanNaive, 4)} vì nhóm B đông gấp 4 lần nhóm A.`],
            { pct: false, tol: 1e-4, wrongs: [['pool-wrong-in-test', meanNaive, 'Lấy trung bình cộng (p̂_A + p̂_B)/2', `Khi n₁ ≠ n₂, lấy (${num(p1, 2)} + ${num(p2, 2)})/2 = ${num(meanNaive, 3)} coi trọng hai nhóm ngang nhau — SAI! Phải gộp tử/mẫu.`]] }),
          numQ('sepool', 'K', 'Tính SE_pool = √[p_pool(1 − p_pool)(1/n₁ + 1/n₂)].', sePool, 'r2', 'Thay p_pool và đúng n₁ = 100, n₂ = 400.',
            [`p_pool = ${num(pp, 4)}, 1/${n1} + 1/${n2}.`, 'Hàng cuối.', 'SE_pool = √[p_pool(1 − p_pool)(1/n₁ + 1/n₂)].', `${num(sePool, 5)}.`, 'Nhờ có p_pool nặng trọng số theo cỡ mẫu đúng.', 'Khi cỡ mẫu hai nhánh khác nhau, luôn gộp tử/mẫu thay vì lấy trung bình cộng.'],
            { pct: false, tol: 1e-4, wrongs: [['pool-wrong-in-test', Math.sqrt(meanNaive * (1 - meanNaive) * (1 / n1 + 1 / n2)), 'Dùng p̄ trung bình cộng vào SE_pool', 'Sai trọng số khi n₁ ≠ n₂.']] })
        ]
      };
    }
  },
  {
    id: '7.5-S1-c', level: 'S1', context: 'đổi thứ tự A−B sang B−A giữ nguyên p_pool, SE_pool và p hai phía', structure: 'swap-order-invariance', skills: ['pool-wrong-in-test', 'relative-vs-absolute'],
    sample: { n: 200, deltaPct: 10 },
    draw: drawFrom({ n: [200, 400], deltaPct: [8, 10] }),
    valid: ({ n, deltaPct }) => apart([deltaPct / 100, (deltaPct / 100) / 0.2], 0.05),
    build: ({ n, deltaPct }) => {
      const k1 = Math.round(n * 0.2); const k2 = Math.round(n * (0.2 + deltaPct / 100));
      const p1 = k1 / n; const p2 = k2 / n; const pp = (k1 + k2) / (2 * n);
      const sePool = Math.sqrt(pp * (1 - pp) * (2 / n));
      const zBA = (p2 - p1) / sePool; const zAB = (p1 - p2) / sePool;
      return {
        prompt: `${DATA}Xét A: ${k1}/${n} (${pc(p1)}) và B: ${k2}/${n} (${pc(p2)}). Nếu đảo thứ tự trừ từ (B − A) sang (A − B), thống kê z đổi ra sao?`,
        fig: T(['Thứ tự trừ', 'Hiệu Δ', 'SE_pool', 'z'], [['B − A', num(p2 - p1, 3), num(sePool, 4), `=${num(zBA, 3)}`], ['A − B', `=${num(p1 - p2, 3)}`, `=${num(sePool, 4)}`, `=${num(zAB, 3)}`]]),
        steps: [
          numQ('zab', 'K', 'Nếu đổi thứ tự trừ thành (A − B), thống kê z bằng bao nhiêu?', zAB, 'r1', 'z đổi dấu nhưng giữ nguyên độ lớn |z|.',
            [`z(B − A) = +${num(zBA, 3)}.`, 'Hàng thứ hai.', 'z(A − B) = −z(B − A).', `Đảo thứ tự chỉ đổi dấu mẫu số giữ nguyên ⇒ z(A − B) = ${num(zAB, 3)}.`, 'Cả p_pool, SE_pool và p-value hai phía KHÔNG HỀ THAY ĐỔI!'],
            { tol: 1e-2, wrongs: [['pool-wrong-in-test', zBA, 'Giữ nguyên dấu dương', 'Đảo thứ tự A − B làm hiệu tỷ lệ và z đổi dấu sang âm!']] }),
          pickQ('inv', 'C', 'Khi đảo A ↔ B như vậy, đại lượng nào BẤT BIẾN (không đổi)?', [
            ['p_pool, SE_pool và p-value hai phía giữ nguyên tuyệt đối; chỉ hiệu Δ và z đổi dấu', null, 'Đúng: đổi tên A/B không thể làm thay đổi kết quả kiểm định hai phía!'],
            ['Mức tăng tương đối giữ nguyên giá trị (50% vẫn là 50%)', 'relative-vs-absolute', 'Sai: (p₂ − p₁)/p₁ = +50% còn (p₁ − p₂)/p₂ = −33,3%! Tăng tương đối phụ thuộc mốc chọn làm mẫu!'],
            ['Cả z lẫn SE_pool đều đổi dấu âm', 'pool-wrong-in-test', 'SE_pool là độ lệch chuẩn nên luôn dương và không đổi.']
          ], '0.2 1.2', 'So từng cột giữa hai hàng B − A và A − B.',
          ['Đổi vai A và B.', 'Cột SE_pool và z.', 'Kiểm định hai phía luôn đối xứng.', 'Mức tăng tương đối lại bất đối xứng vì mẫu số thay đổi.', 'Hiểu rõ tính bất biến giúp tránh lỗi đổi tên làm đảo kết quả.', 'Kiểm lại p-value hai phía.', 'Nên viết rõ chiều trừ (mới − cũ) ngay từ đầu báo cáo A/B.'])
        ]
      };
    }
  },
  {
    id: '7.5-S2-a', level: 'S2', context: 'tăng tương đối +50% nhưng tuyệt đối chỉ +0,1 điểm %', structure: 'tiny-base-relative-trap', skills: ['relative-vs-absolute', 'peeking-no-random'],
    sample: { p1Pct: 0.2, mult: 1.5 },
    draw: drawFrom({ p1Pct: [0.2, 0.4], mult: [1.5, 2] }),
    valid: ({ p1Pct, mult }) => apart([p1Pct * (mult - 1) / 100, mult - 1], 0.05),
    build: ({ p1Pct, mult }) => {
      const p1 = p1Pct / 100; const p2 = (p1Pct * mult) / 100;
      const absDiff = p2 - p1; const rel = (p2 - p1) / p1;
      return {
        prompt: `${DATA}Tỷ lệ chuyển đổi gốc rất thấp: p_A = ${num(p1Pct, 1)}% lên p_B = ${num(p1Pct * mult, 1)}% trên 100.000 lượt truy cập mỗi nhóm.`,
        fig: F([['Chênh tuyệt đối (p_B − p_A)', `=${num(absDiff, 4)}`], ['Tăng tương đối', `=${num(rel, 2)}`]]),
        steps: [
          numQ('abs', 'K', 'Hiệu tuyệt đối p_B − p_A (dạng thập phân) bằng bao nhiêu?', absDiff, '0', 'Trừ hai tỷ lệ (đổi % ra thập phân).',
            [`p_B = ${num(p2, 4)}, p_A = ${num(p1, 4)}.`, 'Ô đầu.', 'Hiệu = p_B − p_A.', `${num(absDiff, 4)}.`, 'Chỉ tương đương 1–4 ca thêm trên 1000 lượt!'],
            { pct: false, tol: 1e-5, wrongs: [['relative-vs-absolute', rel, 'Đưa mức tăng tương đối', `Số +${Math.round(rel * 100)}% nghe khổng lồ vì nền gốc cực nhỏ; tăng tuyệt đối chỉ ${num(absDiff, 4)}.`]] }),
          numQ('rel', 'K', 'Tỷ lệ tăng tương đối (p_B − p_A)/p_A (dạng thập phân) bằng bao nhiêu?', rel, '1', 'Chia hiệu cho tỷ lệ nền p_A.',
            [`(${num(p2, 4)} − ${num(p1, 4)}) / ${num(p1, 4)}.`, 'Ô hai.', `${num(rel, 2)}.`, 'Dễ gây ngộ nhận truyền thông nếu không đính kèm mức nền tuyệt đối.', 'Luôn báo song song cả hai con số.'],
            { pct: false, tol: 1e-3, wrongs: [['relative-vs-absolute', absDiff, 'Đưa hiệu tuyệt đối', 'Tương đối phải chia cho tỷ lệ gốc p_A!']] }),
          pickQ('ship', 'T', 'Báo cáo khoe "tăng vọt +' + Math.round(rel * 100) + '% với p < 0,01" nhưng tính ra thêm chưa tới vài phần nghìn lượt chuyển đổi. Kết luận nào đúng?', [
            ['Phải xét thêm lợi ích tuyệt đối và chi phí vận hành/kỹ thuật trước khi quyết định triển khai B', null, 'Chuẩn xác: số % tương đối cao trên nền thấp cộng cỡ mẫu khổng lồ dễ đánh lừa cảm giác.'],
            ['Triển khai ngay vì tăng 50–100% và p < 0,01 là chắc thắng', 'peeking-no-random', 'Bỏ qua giá trị kinh tế tuyệt đối và chi phí bảo trì là bẫy lớn của A/B.'],
            ['p nhỏ chứng tỏ mức tăng tuyệt đối cũng rất lớn', 'relative-vs-absolute', 'Sai hoàn toàn; n = 100.000 khiến hiệu ứng tí hon cũng cho p < 0,01.']
          ], '0 1', 'So sánh hai khung thông tin: +50% tương đối vs +0,1 điểm % tuyệt đối.',
          ['nền 0,2% nâng lên 0,3%.', 'Cả hai ô.', 'Nền nhỏ làm tỷ lệ tương đối phóng đại.', 'Lợi nhuận thêm mỗi 1000 user có bù nổi chi phí tính toán tăng gấp đôi không?', 'Luôn gắn số đơn hàng/doanh thu thật.', 'Kiểm lại hai dòng.', 'Quản trị sản phẩm giỏi luôn đọc hiệu tuyệt đối và chi phí triển khai song song p-value.'])
        ]
      };
    }
  },
  {
    id: '7.5-S2-b', level: 'S2', context: 'cảnh báo peeking (ngó sớm dừng giữa chừng) và dựng KTC không gộp', structure: 'peeking-and-unpooled-ci', skills: ['peeking-no-random', 'pool-in-ci'],
    sample: { n: 200, p1Pct: 20, p2Pct: 30 },
    draw: drawFrom({ n: [200, 300], p1Pct: [20], p2Pct: [30] }),
    valid: () => true,
    build: ({ n, p1Pct = 20, p2Pct = 30 }) => {
      const k1 = Math.round((n * p1Pct) / 100); const k2 = Math.round((n * p2Pct) / 100);
      const p1 = k1 / n; const p2 = k2 / n;
      const seCi = Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n);
      const half = 1.96 * seCi;
      return {
        prompt: `${DATA}Đạt đúng cỡ mẫu định trước n_A = n_B = ${n}: A có ${k1} (${pc(p1)}), B có ${k2} (${pc(p2)}). Dựng sai số biên KTC 95% cho hiệu p_B − p_A (dùng z* = 1,96).`,
        fig: T(['Thành phần', 'Giá trị'], [['Hiệu p̂_B − p̂_A', num(p2 - p1, 3)], ['SE không gộp (KTC)', `=${num(seCi, 5)}`], ['Sai số biên 1,96·SE', `=${num(half, 4)}`]]),
        steps: [
          numQ('half', 'K', 'Nửa độ rộng (sai số biên) KTC 95% cho hiệu p_B − p_A bằng bao nhiêu?', half, 'r1 r2', 'Dùng SE không gộp √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂] rồi nhân 1,96.',
            [`SE_CI = ${num(seCi, 5)}.`, 'Hàng 2 và 3.', 'ME = z*·SE_CI.', `1,96 × ${num(seCi, 5)} = ${num(half, 4)}.`, 'Không dùng p_pool trong bước dựng KTC.'],
            { pct: false, tol: 1e-3, wrongs: [['pool-in-ci', 1.96 * Math.sqrt(((k1 + k2) / (2 * n)) * (1 - (k1 + k2) / (2 * n)) * (2 / n)), 'Lấy SE_pool thay cho SE không gộp', 'Sai số chuẩn của KTC hiệu hai tỷ lệ không gộp tỷ lệ hai nhóm!']] }),
          pickQ('peek', 'T', 'Trước khi đạt n = ' + n + ', nhóm phát triển xem kết quả mỗi ngày và định "nếu hôm nào thấy p < 0,05 là dừng thắng luôn". Việc đó có hại gì?', [
            ['Làm tỷ lệ báo động giả (sai lầm loại I) tăng vọt vượt xa 5% (peeking); chỉ ra quyết định tại cỡ mẫu cố định trước (hoặc dùng kiểm định tuần tự chuyên biệt)', null, 'Đúng bản chất A/B thực nghiệm: ngó liên tục và dừng khi gặp p < 0,05 là lỗi kinh điển.'],
            ['Giúp tiết kiệm mẫu mà vẫn giữ nguyên α = 0,05', 'peeking-no-random', 'Nếu có 20 cơ hội nhìn sớm khi H₀ đúng, xác suất ít nhất 1 lần tình cờ p < 0,05 thường vọt lên 20–30%!'],
            ['Chỉ cần đổi sang dùng KTC thay vì p-value thì nhìn hàng ngày vẫn đúng 95%', 'pool-in-ci', 'Dừng sớm khi KTC vừa tách khỏi 0 cũng là peeking!']
          ], 'r0 r2', 'Hình dung dao động ngẫu nhiên đường chạy p-value qua từng ngày.',
          ['Đo hàng ngày và hễ thấy < 0,05 là chốt.', 'Hàng 1 và 3.', 'Phải khóa cỡ mẫu n định sẵn từ đầu.', 'Nhiều đội ngũ tự hào "nhận định sớm", thực chất đang thu hoạch nhiễu ngày đầu.', 'Đọc hiệu cuối kỳ khi đủ mẫu n tránh được dao động theo thứ trong tuần.', 'Kiểm lại nguyên tắc cỡ mẫu cố định.', 'Kỷ luật không dừng non (no peeking) là nguyên tắc vàng trong vận hành A/B test.'])
        ]
      };
    }
  },
  {
    id: '7.5-S2-c', level: 'S2', context: 'cảnh báo mẫu quan sát không phân nhóm ngẫu nhiên và người dùng lặp', structure: 'observational-non-random-ab', skills: ['peeking-no-random', 'pool-wrong-in-test'],
    sample: { n: 300, k1: 30 },
    draw: drawFrom({ n: [300], k1: [30, 45] }),
    valid: ({ n, k1 }) => apart([k1 / n, 2 * k1 / n, ((k1 + 2 * k1) / (2 * n))], 0.01),
    build: ({ n, k1 }) => {
      const k2 = 2 * k1; const p1 = k1 / n; const p2 = k2 / n;
      const pp = (k1 + k2) / (2 * n); const sePool = Math.sqrt(pp * (1 - pp) * (2 / n));
      const z = (p2 - p1) / sePool;
      return {
        prompt: `${DATA}Công ty triển khai giao diện B chỉ cho người dùng nâng cấp app mới (${k2}/${n} bấm), so với nhóm còn lại dùng bản cũ (${k1}/${n} bấm).`,
        fig: T(['Nhóm', 'Bấm', 'n', 'Tỷ lệ'], [['Bản cũ A', String(k1), String(n), `=${pc(p1)}`], ['Bản mới B', String(k2), String(n), `=${pc(p2)}`], ['Gộp', String(k1 + k2), String(2 * n), `=${num(pp, 4)}`]]),
        steps: [
          numQ('z', 'K', 'Thống kê kiểm định z hai tỷ lệ trên bảng số liệu là bao nhiêu?', z, 'r2', 'Tính p_pool trước rồi SE_pool và z = (p̂_B − p̂_A)/SE_pool.',
            [`p_pool = ${num(pp, 4)}, SE_pool = ${num(sePool, 5)}.`, 'Hàng Gộp.', `z = ${num(z, 3)}.`, 'Về toán học có p-value rất nhỏ.', 'Nhưng xét thiết kế nguồn dữ liệu ở câu kế tiếp!'],
            { tol: 1e-2, wrongs: [['pool-in-ci', (p2 - p1) / Math.sqrt((p1 * (1 - p1) + p2 * (1 - p2)) / n), 'Không gộp trong z', 'Kiểm định H₀: p_A = p_B dùng SE_pool.']] }),
          pickQ('causal', 'T', 'Với cách chia nhóm "người chịu nâng cấp app mới dùng B, người lười nâng cấp ở lại A", thống kê z trên CÓ chứng minh giao diện B gây ra tỷ lệ bấm cao hơn không?', [
            ['Không: không phân nhóm ngẫu nhiên gây biến nhiễu (người chủ động nâng cấp vốn tích cực hơn); và người bấm nhiều lần phá vỡ tính độc lập', null, 'Xuất sắc: không ngẫu nhiên thì không kết luận nhân quả, dù z rất lớn!'],
            ['Có, vì z > 2,5 tức là đã loại bỏ hết yếu tố gây nhiễu', 'peeking-no-random', 'p-value hay z chỉ phản ánh sai số ngẫu nhiên NẾU ĐÃ phân ngẫu nhiên; nó hoàn toàn mù trước thiên lệch chọn mẫu!'],
            ['Chỉ không kết luận được khi p_pool < 0,2', 'pool-wrong-in-test', 'Vấn đề nằm ở khâu gán nhóm không ngẫu nhiên, không nằm ở độ lớn p_pool.']
          ], 'r0 r1', 'Phân biệt tự chọn nâng cấp (quan sát) với chia đồng xu ngẫu nhiên (thực nghiệm A/B).',
          ['Người dùng tự quyết định việc nâng cấp app.', 'Hai hàng A và B.', 'Người thích công nghệ vốn hay bấm khám phá hơn dù giao diện nào.', 'Chưa kể nếu tính theo lượt sự kiện chứ không phải theo từng người dùng (user-level), một người bấm 10 lần phá tính độc lập.', 'Phải chia ngẫu nhiên theo user ID mới suy được nhân quả.', 'Kiểm lại chữ "người dùng tự nâng cấp".', 'Không ngẫu nhiên = tương quan quan sát, tuyệt đối không tuyên bố A/B nhân quả.'])
        ]
      };
    }
  },
  {
    id: '7.5-S3-a', level: 'S3', context: 'chuyển giao A/B màn hình thanh toán không bằng cỡ mẫu', structure: 'checkout-ab-unequal', skills: ['pool-wrong-in-test', 'pool-in-ci'], transfer: true,
    sample: { n1: 300, k1: 60, n2: 600, k2: 180 },
    draw: drawFrom({ n1: [300], k1: [60, 45], n2: [600], k2: [180, 150] }),
    valid: ({ n1, k1, n2, k2 }) => {
      const p1 = k1 / n1; const p2 = k2 / n2; const pp = (k1 + k2) / (n1 + n2);
      const meanNaive = (p1 + p2) / 2;
      return p2 > p1 && apart([pp, meanNaive], 0.005);
    },
    build: ({ n1, k1, n2, k2 }) => {
      const p1 = k1 / n1; const p2 = k2 / n2; const pp = (k1 + k2) / (n1 + n2);
      const sePool = Math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2)); const z = (p2 - p1) / sePool;
      return {
        prompt: `${DATA}Thử nghiệm trang thanh toán chia lưu lượng 1:2: bản cũ (${k1}/${n1} đơn hoàn tất), bản mới (${k2}/${n2} đơn hoàn tất).`,
        fig: T(['Bản', 'Đơn', 'Lượt vào', 'Tỷ lệ'], [['Cũ', String(k1), String(n1), num(p1, 3)], ['Mới', String(k2), String(n2), num(p2, 3)], ['Gộp', String(k1 + k2), String(n1 + n2), `=${num(pp, 4)}`]]),
        steps: [
          numQ('ppool', 'K', 'Tỷ lệ gộp p_pool của hai nhánh bằng bao nhiêu?', pp, 'r2', 'Cộng tổng đơn chia tổng lượt của cả hai nhánh.',
            [`(${k1} + ${k2})/(${n1} + ${n2}).`, 'Hàng Gộp.', `${num(pp, 4)}.`, 'Không lấy trung bình cộng (p₁ + p₂)/2!', 'Sẵn sàng tính SE_pool.'],
            { pct: false, tol: 1e-4, wrongs: [['pool-wrong-in-test', (p1 + p2) / 2, 'Chia đôi (p₁ + p₂)/2', 'Lưu lượng hai nhánh chia 1:2 lệch nhau nên bắt buộc gộp tử/mẫu theo trọng số cỡ mẫu!']] }),
          numQ('z', 'K', 'Thống kê kiểm định z = (p̂_mới − p̂_cũ)/SE_pool bằng bao nhiêu?', z, 'r0 r1', 'Tính SE_pool = √[p_pool(1 − p_pool)(1/n₁ + 1/n₂)] rồi chia hiệu.',
            [`SE_pool = ${num(sePool, 5)}.`, 'Hai hàng đầu.', `z = ${num(z, 3)}.`, 'Xác nhận mức chênh dưới H₀.', 'Kiểm tra thêm KTC không gộp và giá trị đơn hàng trung bình trước khi chốt.', 'Gộp tỷ lệ khi n₁ ≠ n₂ bảo toàn đúng trọng số mẫu của hai phân nhánh.'],
            { tol: 1e-2, wrongs: [['pool-in-ci', (p2 - p1) / Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2), 'Không gộp ở bước kiểm định', 'Bước tính z kiểm định H₀: p₁ = p₂ dùng p_pool!']] })
        ]
      };
    }
  },
  {
    id: '7.5-S3-b', level: 'S3', context: 'chuyển giao thử nghiệm y tế so 2 phác đồ kèm KTC và mức tương đối', structure: 'clinical-two-prop', skills: ['relative-vs-absolute', 'pool-in-ci'], transfer: true,
    sample: { n: 200, p1Pct: 8 },
    draw: drawFrom({ n: [200, 400], p1Pct: [8, 10] }),
    valid: () => true,
    build: ({ n, p1Pct = 8 }) => {
      const k1 = Math.round((n * p1Pct) / 100); const k2 = Math.round(k1 * 1.5);
      const p1 = k1 / n; const p2 = k2 / n; const absDiff = p2 - p1; const rel = (p2 - p1) / p1;
      const seCi = Math.sqrt((p1 * (1 - p1)) / n + (p2 * (1 - p2)) / n);
      return {
        prompt: `${DATA}So sánh biến cố nhẹ ở phác đồ 1 (${k1}/${n} ca) và phác đồ 2 (${k2}/${n} ca). Người bệnh dễ hoang mang nếu chỉ nghe mức tăng tương đối.`,
        fig: F([['Chênh tuyệt đối (phác đồ 2 − 1)', `=${num(absDiff, 3)} (${num(absDiff * 100, 1)} điểm %)`], ['Tăng tương đối', `=${num(rel, 2)} (+50%)`], ['SE không gộp của KTC', `=${num(seCi, 5)}`]]),
        steps: [
          numQ('abs', 'K', 'Tỷ lệ tăng tuyệt đối p₂ − p₁ (dạng thập phân) bằng bao nhiêu?', absDiff, '0', 'Trừ trực tiếp hai tỷ lệ.',
            [`${num(p2, 2)} − ${num(p1, 2)}.`, 'Ô đầu.', 'p₂ − p₁.', `${num(absDiff, 3)}.`, `Tức tăng ${num(absDiff * 100, 1)} điểm % — giúp người đọc thấy rõ rủi ro thực tế trên 100 người.`],
            { pct: false, tol: 1e-4, wrongs: [['relative-vs-absolute', rel, 'Đưa mức tăng tương đối +50%', 'Tăng từ 8% lên 12% là tăng +4 điểm % tuyệt đối, khác +50% tương đối!']] }),
          numQ('seci', 'K', 'Tính SE không gộp để dựng KTC 95% cho mức tăng tuyệt đối (p₂ − p₁).', seCi, '2', 'SE_CI = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂].',
            [`p̂₁ = ${num(p1, 2)}, p̂₂ = ${num(p2, 2)}, n = ${n}.`, 'Ô ba.', 'SE_CI = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂].', `${num(seCi, 5)}.`, 'Nhân 1,96 cho sai số biên của rủi ro tuyệt đối.', 'Dùng SE không gộp để phản ánh đúng độ tản khi hai tỷ lệ khác nhau.'],
            { pct: false, tol: 1e-4, wrongs: [['pool-in-ci', Math.sqrt(((k1 + k2) / (2 * n)) * (1 - (k1 + k2) / (2 * n)) * (2 / n)), 'Dùng p_pool trong KTC', 'KTC không ép p₁ = p₂ nên dùng phương sai từng nhóm!']] })
        ]
      };
    }
  },
  {
    id: '7.5-S3-c', level: 'S3', context: 'chuyển giao kết luận kinh doanh khi hiệu A/B không đủ lớn bù chi phí', structure: 'ab-roi-decision', skills: ['peeking-no-random', 'relative-vs-absolute'], transfer: true,
    sample: { absPct: 2, minPct: 3, n: 5000 },
    draw: drawFrom({ absPct: [1.5, 2], minPct: [3, 4], n: [5000] }),
    valid: ({ absPct, minPct }) => minPct > absPct,
    build: ({ absPct, minPct }) => {
      const gap = minPct / 100 - absPct / 100;
      return {
        prompt: `${DATA}Thử nghiệm ngẫu nhiên cỡ lớn đủ kỳ cho thấy bản B tăng chuyển đổi thêm +${num(absPct, 1)} điểm phần trăm (KTC 95% [${num(absPct - 0.6, 1)}%; ${num(absPct + 0.6, 1)}%], p < 0,001), nhưng chi phí vận hành máy chủ AI đòi hỏi tăng ít nhất +${num(minPct, 1)} điểm % mới hòa vốn.`,
        fig: F([['Tăng thực tế', `+${num(absPct, 1)} điểm %`], ['Ngưỡng hòa vốn', `+${num(minPct, 1)} điểm %`], ['Thiếu so với hòa vốn', `=${num(gap, 4)}`]]),
        steps: [
          numQ('gap', 'K', 'Mức tăng thực tế đang THẤP HƠN ngưỡng hòa vốn bao nhiêu (dạng thập phân)?', gap, '2', 'Lấy ngưỡng hòa vốn trừ mức tăng quan sát.',
            [`${num(minPct / 100, 3)} − ${num(absPct / 100, 3)}.`, 'Ô ba.', `${num(gap, 4)}.`, 'Kể cả cận trên KTC cũng chưa đạt ngưỡng hòa vốn.', 'Sẵn sàng quyết định kinh doanh.'],
            { pct: false, tol: 1e-4, wrongs: [['relative-vs-absolute', minPct - absPct, 'Quên đổi điểm % sang thập phân', 'Đề hỏi dạng thập phân!']] }),
          pickQ('ship', 'T', 'Dù p < 0,001 cực nhỏ, ta nên khuyên ban giám đốc điều gì?', [
            ['Không triển khai bản B ở chi phí hiện tại: có ý nghĩa thống kê nhưng chưa đạt ý nghĩa thực tiễn / hòa vốn', null, 'Chuẩn xác: hiệu ứng thật sự khác 0 nhưng không bù được chi phí!'],
            ['Triển khai ngay vì p < 0,001 là bằng chứng không thể chối cãi', 'peeking-no-random', 'p < 0,001 là do cỡ mẫu 5000 mỗi nhánh đủ lớn; nó không bảo lãnh có lãi!'],
            ['Lọc lại các ngày tốt nhất để đẩy mức tăng vượt qua ngưỡng hòa vốn', 'peeking-no-random', 'Cắt dữ liệu chọn ngày đẹp để đẩy chỉ số là sai lệch dữ liệu (cherry-picking).']
          ], '0 1', 'Đối chiếu KTC với ngưỡng hòa vốn.',
          ['Cả KTC nằm dưới mức hòa vốn.', 'Hai ô đầu.', 'p nhỏ ≠ có lãi.', 'KTC mới nói kích thước hiệu ứng nằm đâu.', 'Phải tối ưu lại mô hình giảm chi phí trước khi triển khai.', 'Kiểm lại dấu so sánh.', 'Thử nghiệm A/B trưởng thành luôn gắn ngưỡng MDE (hiệu ứng tối thiểu có ý nghĩa kinh doanh) ngay từ trước khi chạy.'])
        ]
      };
    }
  },
  {
    id: '7.5-F-a', level: 'F', context: 'nền tảng tính tỷ lệ gộp đúng', structure: 'foundation-pool-calc', skills: ['pool-wrong-in-test', 'unsure'],
    sample: { k1: 30, n1: 200, k2: 70, n2: 300 },
    draw: drawFrom({ k1: [30, 40], n1: [200], k2: [70, 60], n2: [300] }),
    valid: ({ k1, n1, k2, n2 }) => apart([(k1 + k2) / (n1 + n2), (k1 / n1 + k2 / n2) / 2], 0.002),
    build: ({ k1, n1, k2, n2 }) => {
      const pp = (k1 + k2) / (n1 + n2);
      return {
        prompt: `${DATA}Nhóm 1: ${k1}/${n1}, Nhóm 2: ${k2}/${n2}. Tính tỷ lệ gộp p_pool = (k₁ + k₂)/(n₁ + n₂).`,
        fig: F([['Tổng thành công', `${k1} + ${k2} = ${k1 + k2}`], ['Tổng cỡ mẫu', `${n1} + ${n2} = ${n1 + n2}`], ['p_pool', `=${num(pp, 4)}`]]),
        steps: [numQ('pp', 'K', 'p_pool (dạng thập phân) bằng bao nhiêu?', pp, '2', 'Gộp tử chia tổng mẫu.', [`${k1 + k2}/${n1 + n2}.`, 'Ô ba.', `${num(pp, 4)}.`, 'Luôn nằm giữa hai tỷ lệ thành phần.', 'Gần phía nhóm đông mẫu hơn.', 'Tỷ lệ gộp làm trọng số đúng dưới giả thiết hai nhóm có chung tỷ lệ gốc.'], { pct: false, tol: 1e-4, wrongs: [['pool-wrong-in-test', (k1 / n1 + k2 / n2) / 2, 'Chia đôi (p̂₁ + p̂₂)/2', 'Cỡ mẫu khác nhau không được chia đôi đơn thuần!']] })]
      };
    }
  },
  {
    id: '7.5-F-b', level: 'F', context: 'nền tảng phân biệt chênh tuyệt đối và tăng tương đối', structure: 'foundation-abs-vs-rel', skills: ['relative-vs-absolute', 'unsure'],
    sample: { p1: 0.2, p2: 0.3 },
    draw: drawFrom({ p1: [0.1, 0.2], p2: [0.15, 0.3] }),
    valid: ({ p1, p2 }) => p2 > p1 && apart([p2 - p1, (p2 - p1) / p1], 0.05),
    build: ({ p1, p2 }) => {
      const diff = p2 - p1; const rel = diff / p1;
      return {
        prompt: `${DATA}Tỷ lệ chuyển đổi tăng từ ${pc(p1)} lên ${pc(p2)}. Tính mức tăng tuyệt đối (thập phân).`,
        fig: F([['Tỷ lệ đầu → sau', `${pc(p1)} → ${pc(p2)}`], ['Tăng tuyệt đối p₂ − p₁', `=${num(diff, 3)}`], ['Tăng tương đối', `+${Math.round(rel * 100)}%`]]),
        steps: [numQ('diff', 'K', 'Mức tăng tuyệt đối p₂ − p₁ (dạng thập phân) là bao nhiêu?', diff, '1', 'Trừ hai tỷ lệ gốc cho nhau.', [`${num(p2, 2)} − ${num(p1, 2)}.`, 'Ô hai.', `${num(diff, 3)}.`, 'Tính bằng điểm phần trăm.', 'Khác với tỷ lệ tăng tương đối.', 'Báo cáo hiệu tuyệt đối tránh gây hiểu nhầm quy mô tác động.'], { pct: false, tol: 1e-4, wrongs: [['relative-vs-absolute', rel, 'Tính mức tăng tương đối', 'Tương đối chia thêm cho p₁; tuyệt đối chỉ trừ p₂ − p₁.']] })]
      };
    }
  },
  {
    id: '7.5-F-c', level: 'F', context: 'nền tảng quy tắc gộp ở kiểm định vs không gộp ở KTC', structure: 'foundation-pool-when', skills: ['pool-in-ci', 'unsure'],
    sample: { askCi: 1, n: 200 },
    draw: drawFrom({ askCi: [0, 1], n: [200, 400] }),
    valid: () => true,
    build: ({ askCi, n = 200 }) => ({
      prompt: `${DATA}Xét hai nhánh cỡ ${n} mỗi nhóm. ${askCi ? 'Khi dựng KTC cho hiệu p₂ − p₁, ta có gộp p_pool vào SE không?' : 'Khi tính thống kê z kiểm định H₀: p₁ = p₂, ta dùng tỷ lệ nào trong SE?'}`,
      fig: F([['Kiểm định H₀: p₁ = p₂', 'Dùng p_pool → SE_pool'], ['KTC cho p₂ − p₁', 'Không gộp → dùng p̂₁ và p̂₂']]),
      steps: [
        numQ('ntot', 'K', 'Tổng số người dùng ở cả hai nhánh (n₁ + n₂) trong mẫu số của p_pool là bao nhiêu?', 2 * n, '0', 'Cộng cỡ mẫu hai nhóm.', [`${n} + ${n} = ${2 * n}.`, 'Ô đầu.', `${2 * n}.`, 'Mẫu số của tỷ lệ gộp p_pool.', 'Chọn quy tắc SE ở câu sau.'], { wrongs: [['pool-wrong-in-test', n, 'Chỉ lấy n một nhánh', 'Gộp tử chia TỔNG CỠ MẪU n₁ + n₂!']] }),
        pickQ('rule', 'C', askCi ? 'Dựng KTC cho (p₂ − p₁) chọn SE nào?' : 'Tính z kiểm định H₀: p₁ = p₂ chọn SE nào?',
        askCi
          ? [['Không gộp: dùng riêng p̂₁ và p̂₂', null, 'Đúng: ngoài H₀ hai tỷ lệ có thể khác nhau.'], ['Gộp p_pool giống kiểm định z', 'pool-in-ci', 'Sai: KTC không giả sử p₁ = p₂.'], ['Dùng hiệu (p̂₂ − p̂₁) làm xác suất trong công thức', 'pool-wrong-in-test', 'Không thể lấy hiệu thay p trong p(1−p)!']]
          : [['Gộp p_pool = (k₁+k₂)/(n₁+n₂) để tính SE_pool', null, 'Đúng: dưới giả thiết H₀ chung một tỷ lệ tổng thể.'], ['Không gộp p̂₁, p̂₂ dù đang kiểm định H₀', 'pool-in-ci', 'Dưới H₀ hai nhóm có chung tỷ lệ nên ước lượng chung tốt hơn bằng gộp tử/mẫu.'], ['Chia đôi p̂₁ và p̂₂ bất chấp cỡ mẫu', 'pool-wrong-in-test', 'Chỉ đúng nếu n₁ = n₂.']],
        askCi ? '1' : '0', 'Phân biệt trạng thái dưới giả thiết H₀ với bài toán ước lượng KTC.',
        ['Đọc đúng mục tiêu (KTC hay kiểm định).', 'Ô tương ứng.', 'Giả sử bằng nhau mới gộp.', 'Ước lượng khoảng không ép bằng nhau.', 'Nhớ ranh giới này giúp không dùng nhầm công thức.', 'Kiểm lại hai dòng.', 'Khác biệt nhỏ về công thức phản ánh khác biệt bản chất về giả định H₀.'])]
    })
  }
];

export default templates;

export const contrasts = {
  'pool-wrong-in-test': {
    title: 'Gộp tử/mẫu p_pool vs Trung bình cộng (p̂₁ + p̂₂)/2', cases: [
      { name: 'n₁ = 100 (20%), n₂ = 400 (30%)', fig: F([['p_pool = (20+120)/(100+400)', '= 0,28 (gần nhóm đông hơn)']]), hl: '0', text: 'Gộp tổng thành công chia tổng mẫu.' },
      { name: 'Chia đôi (0,2 + 0,3)/2', fig: F([['Sai = 0,25', 'Coi 100 ngang trọng số 400!']]), hl: '0', text: 'Chỉ trùng nhau khi n₁ = n₂.' }],
    ask: 'Bạn đã cộng tổng tử số rồi chia tổng mẫu số để tính p_pool chưa?'
  },
  'pool-in-ci': {
    title: 'Kiểm định (SE_pool) vs Khoảng tin cậy (SE không gộp)', cases: [
      { name: 'Kiểm định H₀: p₁ = p₂', fig: F([['Giả sử hai tỷ lệ bằng nhau', 'Dùng p_pool → SE_pool']]), hl: '0', text: 'Đứng trên giả thiết vô hiệu.' },
      { name: 'KTC 95% cho p₂ − p₁', fig: F([['Không ép p₁ = p₂', 'SE = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂]']]), hl: '0', text: 'Phản ánh phương sai riêng hai nhánh.' }],
    ask: 'Đang tính z dưới H₀ (dùng SE_pool) hay đang dựng KTC (SE không gộp)?'
  },
  'relative-vs-absolute': {
    title: 'Điểm phần trăm tuyệt đối vs Tăng tương đối (%)', cases: [
      { name: '0,2% → 0,3%', fig: F([['Tuyệt đối: +0,1 điểm % (0,001)', 'Chỉ thêm 1 ca mỗi 1.000 lượt']]), hl: '0', text: 'Đo giá trị kinh doanh trực tiếp.' },
      { name: 'Báo "+50% tăng vọt!"', fig: F([['Tương đối: (0,3−0,2)/0,2 = +50%', 'Đảo B − A thành −33,3%!']]), hl: '0', text: 'Nền nhỏ dễ gây ngộ nhận.' }],
    ask: 'Số đang tính là chênh lệch tuyệt đối (p₂ − p₁) hay tỷ lệ tương đối (p₂ − p₁)/p₁?'
  },
  'peeking-no-random': {
    title: 'Đủ mẫu cố định & Ngẫu nhiên vs Ngó sớm (Peeking) & Tự chọn', cases: [
      { name: 'Khóa n định trước + chia ngẫu nhiên', fig: F([['p = 0,021 tại đúng n = 400', 'Đúng cam kết α = 0,05 và kết luận nhân quả']]), hl: '0', text: 'Kỷ luật thực nghiệm chuẩn.' },
      { name: 'Ngó mỗi ngày thấy < 0,05 là dừng', fig: F([['Peeking đội α lên > 25%', 'Hoặc tự nâng cấp app gây nhiễu chọn mẫu']]), hl: '0', text: 'Không dừng sớm hoặc suy nhân quả khi chưa phân ngẫu nhiên.' }],
    ask: 'Thử nghiệm đã đủ mẫu định trước, chia ngẫu nhiên theo người dùng và tính tới chi phí triển khai chưa?'
  }
};
contrasts.default = contrasts['pool-wrong-in-test'];
