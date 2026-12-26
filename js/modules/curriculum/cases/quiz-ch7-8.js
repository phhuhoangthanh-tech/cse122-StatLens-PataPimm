/**
 * Câu dự đoán gắn với hình của case mở đầu (11 bài chương 7 và 8).
 * Định dạng chuẩn QUIZ: options [lời, dấu], test, hl/on, why, counter.
 */
export const QUIZ_CH7_8 = {
  '7.1': {
    ask: 'Kéo thống kê z quan sát tăng từ 1,5 lên 2,0 (giữ α = 0,05 cố định). p-value (phía phải) và ngưỡng z tới hạn đổi thế nào?',
    options: [
      ['p-value giảm mạnh (0,0668 → 0,0228 < 0,05), còn ngưỡng z tới hạn cố định 1,645 giữ nguyên', '-0'],
      ['Cả p-value lẫn ngưỡng z tới hạn đều giảm theo', '--'],
      ['Cả hai đều giữ nguyên vì cùng phân phối chuẩn tắc', '00']
    ],
    test: { z: 2.0 },
    on: ({ z }) => `${z}:`,
    why: 'Ngưỡng z tới hạn = 1,645 được chốt bởi α = 0,05 trước khi xem dữ liệu; tăng z quan sát chỉ đẩy thống kê xa hơn vào đuôi nên p-value thu hẹp.',
    counter: {
      set: { z: 1.0 },
      hl: '1.0:',
      say: 'Khi z giảm về 1,0, diện tích đuôi phải mở rộng lên 15,87%, còn xa ngưỡng bác bỏ 1,645.'
    }
  },
  '7.2': {
    ask: 'Tăng cỡ mẫu n gấp 4 lần từ 16 lên 64 gói (giữ nguyên x̄ = 246 g và s = 8 g). t, df, p-value (trái) và giá trị tới hạn (âm) đổi ra sao?',
    options: [
      ['df tăng (15 → 63), t âm hơn gấp đôi (−2 → −4), p-value nhỏ đi rất mạnh và ngưỡng tới hạn âm bớt âm hơn (gần 0 hơn)', '-+-+'],
      ['Cả t, df, p-value lẫn giá trị tới hạn đều tăng lên', '++++'],
      ['t giữ nguyên −2 vì x̄ và s không đổi', '0+00']
    ],
    test: { n: 64 },
    on: ({ m, s, n }) => `:${Number(((m - 250) / (s / Math.sqrt(n))).toFixed(3))}`,
    why: 'Cùng mức lệch −4 g nhưng n tăng 4 lần làm SE giảm một nửa (2 → 1 g) nên t đi từ −2 ra −4, đồng thời df lớn làm phân phối t hẹp bớt nên ngưỡng tới hạn dịch từ −1,753 lên −1,669.',
    counter: {
      set: { m: 250, n: 16, s: 8 },
      hl: ':0',
      say: 'Khi trung bình mẫu đúng bằng μ₀ = 250 g, t = 0 và p một phía = 0,50 bất kể n lớn bao nhiêu.'
    }
  },
  '7.3': {
    ask: 'Tăng độ lệch chuẩn mỗi nhóm s từ 2 lên 4 s (giữ mức chênh 2 s và n = 10 mỗi nhóm). SE, t, df Welch và p-value hai phía đổi thế nào?',
    options: [
      ['df giữ nguyên 18, SE tăng gấp đôi, kéo t giảm một nửa và p-value hai phía tăng vọt (> 0,05)', '+-0+'],
      ['SE và t cùng tăng theo s', '++0-'],
      ['p-value giữ nguyên vì hiệu trung bình vẫn là 2 s', '0000']
    ],
    test: { s: 4 },
    on: ({ d, s, n }) => `${Number((d / (s * Math.sqrt(2 / n))).toFixed(3))}:`,
    why: 'Nhiễu trong từng nhóm gấp đôi làm SE tăng gấp đôi (0,894 → 1,789), khiến chênh 2 s chỉ còn bằng 1,118 SE (p = 0,278 chưa đủ bác bỏ H₀).',
    counter: {
      set: { d: 3, s: 1.5, n: 10 },
      hl: '4.472:',
      say: 'Nếu s giảm còn 1,5 s và chênh 3 s, t nhảy lên 4,47 và p tụt xuống ~0,0003.'
    }
  },
  '7.4': {
    ask: 'Đặt giả thuyết gốc khắt khe hơn: nâng p₀ từ 0,10 lên 0,15 (giữ đúng 30/200 lỗi tức p̂ = 0,15). p̂, z, p-value (phải) và số lỗi kỳ vọng đổi ra sao?',
    options: [
      ['p̂ giữ nguyên 0,15, số lỗi kỳ vọng tăng lên 30, kéo z giảm về 0 và p-value phải tăng lên 0,50', '0-++'],
      ['z và p-value giữ nguyên vì cùng 30/200 lỗi', '0000'],
      ['z tăng thêm vì p₀ lớn hơn', '0+-+']
    ],
    test: { p: 0.15 },
    on: () => '0:',
    why: 'Khi mốc kiểm định p₀ trùng đúng tỷ lệ quan sát p̂ = 0,15, hiệu số trên tử bằng 0 nên z = 0 và p-value một phía bằng đúng 0,50.',
    counter: {
      set: { x: 40, p: 0.1 },
      hl: '4.714:',
      say: 'Nếu tăng lên 40/200 lỗi so với p₀ = 0,10, z vọt lên ~4,71 và p-value gần như bằng 0.'
    }
  },
  '7.5': {
    ask: 'Tăng số chuyển đổi nhóm B từ 130 lên 150/1000 (giữ A ở 100/1000). Hiệu B − A, SE gộp, z và p-value hai phía đổi thế nào?',
    options: [
      ['Hiệu và SE gộp tăng, kéo z tăng mạnh (> 3) và p-value hai phía giảm rất sâu', '+++-'],
      ['Hiệu tăng nhưng p-value cũng tăng theo', '++++'],
      ['SE gộp giữ nguyên vì cỡ mẫu mỗi nhóm vẫn là 1.000', '+0+-']
    ],
    test: { b: 150 },
    hl: '1 2',
    why: 'p_pool tăng từ 0,115 lên 0,125 làm SE gộp tăng nhẹ, nhưng hiệu B − A tăng vọt từ 0,03 lên 0,05 khiến z nhảy từ 2,10 lên ~3,38 và p giảm dưới 0,001.',
    counter: {
      set: { a: 100, b: 100 },
      hl: '0 1',
      say: 'Khi hai nhóm cùng đạt 100/1000 chuyển đổi, hiệu bằng 0, z = 0 và p-value hai phía = 1.'
    }
  },
  '8.1': {
    ask: 'Kéo độ trễ tại tải 4 từ 6 s lên 10 s (ba điểm đầu giữ nguyên). x̄, ȳ và hệ số tương quan r đổi thế nào?',
    options: [
      ['x̄ giữ nguyên 2,5; ȳ tăng lên 5; còn r giảm nhẹ so với 0,9899 vì điểm thứ 4 bẻ cong lên trên đường thẳng', '0+-'],
      ['Cả x̄, ȳ và r đều tăng lên 1', '+++'],
      ['x̄ và r giữ nguyên vì chỉ đổi một điểm ở y', '0+0']
    ],
    test: { y: 10 },
    hl: 'p3 l1',
    why: 'Các giá trị x = [1,2,3,4] giữ nguyên nên x̄ = 2,5 bất biến; nâng điểm y cuối làm ȳ tăng và đường điểm lệch khỏi thẳng hàng nên r giảm từ 0,9899 xuống ~0,979.',
    counter: {
      set: { y: 7 },
      hl: 'p3 l1',
      say: 'Khi điểm cuối ở 7 s (gần tiếp nối 2, 3, 5), r giảm nhẹ hơn một chút vì độ dốc đều hơn.'
    }
  },
  '8.2': {
    ask: 'Nâng y tại x = 3 từ 5 s lên 8 s (hai điểm đầu (1,2) và (2,4) giữ nguyên). Hệ số góc b₁, hệ số chặn b₀ và SSE đổi thế nào?',
    options: [
      ['b₁ tăng lên 3; b₀ hạ xuống −2 và SSE tăng gấp 4 lần từ 1/6 lên 2/3', '+-+'],
      ['Cả b₁, b₀ lẫn SSE đều tăng', '+++'],
      ['Chỉ SSE tăng còn đường OLS b₁, b₀ giữ nguyên', '00+']
    ],
    test: { y: 8 },
    hl: 'l0 q0',
    why: 'Kéo điểm bên phải x = 3 vọt lên 8 làm đường thẳng OLS xoay dốc lên (b₁: 1,5 → 3), bập bênh kéo đầu trái xuống (b₀: 2/3 → −2) và làm tổng bình phương phần dư tăng gấp 4 lần lên 2/3.',
    counter: {
      set: { y: 6 },
      hl: 'l0 pts',
      say: 'Khi x = 3 có y = 6, ba điểm (1,2), (2,4), (3,6) thẳng hàng tuyệt đối nên b₁ = 2, b₀ = 0 và SSE = 0!'
    }
  },
  '8.3': {
    ask: 'Kéo y tại x = 3 từ 5 xuống còn 3 s (giữ (1,2) và (2,4)). SSE, R² và phương sai phần dư s² đổi thế nào?',
    options: [
      ['SSE và s² tăng gấp 3 lần (1/6 → 0,5), còn R² giảm mạnh từ 0,964 xuống 0,75 vì đường thẳng chỉ còn giải thích 75%', '+-+'],
      ['Cả SSE, R² lẫn s² đều giảm về 0', '---'],
      ['R² luôn tăng mỗi khi đổi điểm bất kỳ', '+++']
    ],
    test: { y: 3 },
    hl: 'c3',
    why: 'Khi điểm cuối gãy xuống y = 3, độ dốc tụt còn 0,5, SSE và s² phình gấp 3 lần lên 0,5 trong khi SST giảm còn 2 nên R² rơi xuống 0,75.',
    counter: {
      set: { y: 6 },
      hl: 'c3',
      say: 'Khi y = 6 (thẳng hàng hoàn hảo y = 2x), SSE = 0, s² = 0 và R² = 1 tròn.'
    }
  },
  '8.4': {
    ask: 'Tăng hệ số nhân mỗi ngày g từ 1,2 lên 1,4 (giữ xem tại ngày x = 2). Độ dốc của ln y, dự đoán ngày 2 và dự đoán ngày 4 đổi thế nào?',
    options: [
      ['Cả ba cùng tăng: độ dốc ln y tăng lên ln(1,4) ≈ 0,3365 và mức dự đoán ngày 4 nhảy vọt gấp gần đôi', '+++'],
      ['Độ dốc ln y giữ nguyên, chỉ dự đoán ngày 4 tăng', '0++'],
      ['Độ dốc ln y giảm đi vì lấy logarit', '-++']
    ],
    test: { g: 1.4 },
    hl: 'c2 c3',
    why: 'Trong ln y = ln 100 + x·ln(g), tăng tỷ số g nâng đồng thời độ dốc tuyến tính ln(g) và giá trị hàm mũ y = 100·gˣ ở mọi ngày x ≥ 1.',
    counter: {
      set: { g: 1.2, x: 0 },
      hl: 'r0',
      say: 'Tại x = 0 (gốc), y(0) = 100·g⁰ = 100 bất biến theo g.'
    }
  },
  '8.5': {
    ask: 'Kéo điểm cuối tại x = 5 từ y = 5 xuống y = 3 (giữ 4 điểm đầu). b₁, SE(b₁), t và p-value hai phía đổi thế nào?',
    options: [
      ['b₁ giảm (0,6 → 0,2), SE(b₁) tăng nhẹ (0,283 → 0,342), t tụt xuống +0,586 và p-value tăng vọt (> 0,5)', '-+-+'],
      ['b₁ và t cùng giảm, còn p-value cũng giảm', '-+--'],
      ['SE(b₁) giữ nguyên vì các giá trị x không đổi', '-0--']
    ],
    test: { y: 3 },
    hl: '0 v0',
    why: 'Đuôi điểm cuối kéo xuống làm độ dốc b₁ phẳng dần về 0 và độ tản quanh đường s tăng lên (làm SE(b₁) phình từ 0,283 lên 0,342), nên |t| nhỏ đi và p hai phía vọt lên ~0,60.',
    counter: {
      set: { y: 8 },
      hl: '0 v0',
      say: 'Nếu nâng y tại x = 5 lên 8, độ dốc tăng lên 1,2 và t vượt 3 (bằng chứng rõ ràng hơn).'
    }
  },
  '8.6': {
    ask: 'Dịch điểm cần dự đoán x₀ từ tâm x̄ = 3 ra sát rìa x₀ = 5 (trong miền [1; 5]). ŷ, SE trung bình, SE dự đoán và hai cận trên đổi thế nào?',
    options: [
      ['Cả năm đại lượng cùng tăng: ŷ tăng lên 5,2 và số hạng (x₀ − x̄)²/S_{xx} làm cả hai SE lẫn hai khoảng mở rộng ra', '+++++'],
      ['ŷ tăng nhưng hai khoảng không đổi độ rộng vì dùng cùng một đường', '+00++'],
      ['Chỉ PI mở rộng còn CI trung bình giữ nguyên', '+0+0+']
    ],
    test: { x: 5 },
    hl: '0 1',
    why: 'Càng dịch x₀ xa trọng tâm x̄ = 3, số hạng (x₀ − 3)²/10 càng tăng từ 0 lên 0,4, làm cả đường tin cậy CI lẫn dải dự đoán PI mở rộng hình loe đối xứng hai bên tâm.',
    counter: {
      set: { x: 1 },
      hl: '0 1',
      say: 'Tại rìa đối xứng x₀ = 1, ŷ hạ về 2,8 nhưng hai SE vẫn rộng y hệt như tại x₀ = 5 vì khoảng cách |x₀ − x̄| cùng bằng 2.'
    }
  }
};
