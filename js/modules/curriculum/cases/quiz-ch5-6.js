/**
 * Câu dự đoán gắn với hình của case mở đầu (10 bài chương 5 và 6).
 * Cùng định dạng với quiz-ch1-2.js và quiz-ch3-4.js: options [lời, dấu], test, hl/on, why, counter, pick.
 */
export const QUIZ_CH5_6 = {
  '5.1': {
    ask: 'Giảm tỷ trọng mobile trong MẪU test từ 50% xuống 10% (trong khi tổng thể người dùng thật vẫn là 70% mobile). Ước lượng ngây thơ từ mẫu và ước lượng theo trọng số tổng thể đổi thế nào?',
    options: [
      ['Ước lượng thô giảm, ước lượng theo trọng số giữ nguyên', '-0'],
      ['Ước lượng thô giảm, ước lượng theo trọng số giảm', '--'],
      ['Ước lượng thô giữ nguyên, ước lượng theo trọng số giảm', '0-'],
      ['Ước lượng thô tăng, ước lượng theo trọng số giữ nguyên', '+0']
    ],
    test: { s: 10 },
    hl: '2.2 c2',
    why: 'Mẫu test lệch càng nhiều về desktop (lỗi 1%) thì trung bình thô càng bị kéo thấp xuống (1,3%), nhưng gán lại đúng trọng số tổng thể 70/30 vẫn khôi phục đúng 3,1%.',
    counter: {
      set: { p: 70, s: 70 },
      hl: '2.1 2.2',
      say: 'Khi mẫu phân tầng đúng tỷ lệ tổng thể (s = p = 70%), ước lượng ngây thơ tự cân bằng và trùng khít 3,1%.'
    },
    pick: {
      ask: 'Chọn hai phần đóng góp có trọng số của tổng thể 70% mobile (lỗi 4%) và 30% desktop (lỗi 1%), đơn vị phần vạn (‱).',
      total: 310,
      unit: 'phần vạn (× 0,01%)',
      right: [0, 1],
      parts: ({ p }) => [
        ['đóng góp mobile (W_mobile · 4%)', Math.round(p * 4), '0.1'],
        ['đóng góp desktop (W_desktop · 1%)', Math.round(100 - p), '1.1']
      ]
    }
  },
  '5.2': {
    ask: 'Kéo giá trị thứ năm (ngoại lai) từ 10 lên 30 (bốn số đầu 1, 2, 3, 4 giữ nguyên). Trung bình, trung vị, s² và σ² đổi ra sao?',
    options: [
      ['Trung bình, s² và σ² đều tăng vọt, riêng trung vị đứng yên ở 3', '+0++'],
      ['Cả bốn đại lượng đều tăng mạnh theo giá trị 30', '++++'],
      ['Trung bình tăng nhưng s² giữ nguyên vì chỉ đổi một số', '+000']
    ],
    test: { x: 30 },
    hl: 'r4',
    why: 'Trung vị chỉ phụ thuộc phần tử đứng thứ 3 của dãy đã sắp (vẫn là 3), trong khi trung bình nhảy từ 4 lên 8 và bình phương độ lệch làm s² tăng từ 12,5 lên 152,5.',
    counter: {
      set: { x: 4 },
      hl: 'c0',
      say: 'Khi điểm cuối bằng 4 (không còn ngoại lai), trung bình (2,8) nằm sát trung vị (3) và s² chỉ còn 1,7.'
    }
  },
  '5.3': {
    ask: 'Tăng cỡ mẫu n gấp 4 lần từ 16 lên 64 (giữ σ tổng thể = 12 ms). SE(X̄), SE khi nhân bốn tiếp và σ của một quan sát đổi thế nào?',
    options: [
      ['SE giảm đúng một nửa (3 → 1,5 ms), còn σ tổng thể giữ nguyên 12 ms', '--0'],
      ['Cả SE lẫn σ của tổng thể đều giảm một nửa', '---'],
      ['SE giữ nguyên vì tổng thể vẫn có σ = 12 ms', '000']
    ],
    test: { n: 64 },
    on: ({ n, s }) => `${60 - s / Math.sqrt(n)}:${60 + s / Math.sqrt(n)}`,
    why: 'σ = 12 ms là độ biến động vốn có của từng quan sát trong tổng thể nên không phụ thuộc n; còn trung bình mẫu có SE = σ/√n nên n gấp 4 làm SE giảm √4 = 2 lần.',
    counter: {
      set: { n: 16, s: 24 },
      hl: '48:72',
      say: 'Nếu chính tổng thể biến động gấp đôi (σ từ 12 lên 24 ms) ở cùng n = 16, đường cong của X̄ bè rộng gấp đôi (SE từ 3 lên 6 ms).'
    }
  },
  '5.4': {
    ask: 'Cho thời gian sau của thiết bị 4 giảm từ 11 s xuống 9 s (tức D₄ từ 0 thành −2 s, đồng đều với các máy kia). D̄, s_D và SE(D̄) đổi thế nào?',
    options: [
      ['D̄ âm hơn (giảm thêm), đồng thời s_D và SE đều nhỏ lại vì 4 máy cải thiện đồng đều hơn', '---'],
      ['D̄ giảm nhưng s_D và SE tăng lên vì hiệu lớn hơn', '-++'],
      ['s_D và SE không đổi vì vẫn chỉ có 4 thiết bị', '-00']
    ],
    test: { a: 9 },
    hl: 'r3',
    why: 'Khi D = [−2, −1, −2, −2], mức giảm trung bình sâu hơn (D̄ = −1,75 s) và các hiệu gần nhau hơn nên độ phân tán s_D giảm từ 0,957 xuống 0,50 s.',
    counter: {
      set: { a: 14 },
      hl: 'r3',
      say: 'Ngược lại, nếu thiết bị 4 tăng lên 14 s (D₄ = +3 s ngược chiều ba máy kia), s_D vọt lên 2,31 s và SE tăng hơn gấp đôi.'
    }
  },
  '5.5': {
    ask: 'Tăng phương sai mẫu s² từ 4 lên 6 (giữ cỡ mẫu n = 10 và mốc σ₀² = 3). Thống kê χ², bậc tự do df và trung bình của phân phối χ² đổi thế nào?',
    options: [
      ['Thống kê χ² tăng (12 → 18), còn bậc tự do df = 9 và trung bình của χ² giữ nguyên', '+00'],
      ['Cả thống kê χ², df và trung bình của χ² đều tăng theo s²', '+++'],
      ['Thống kê χ² giảm vì chia cho df = 9', '-00']
    ],
    test: { v: 6 },
    on: ({ n, v, v0 }) => `${Number(((n - 1) * v / v0).toFixed(3))}:`,
    why: 'Hình dạng và tâm của đường cong tham chiếu χ²(n − 1) chỉ phụ thuộc cỡ mẫu n (df = 9); s² lớn hơn chỉ đẩy vạch thống kê quan sát (n − 1)s²/σ₀² ra xa hơn về đuôi phải.',
    counter: {
      set: { n: 20, v: 3, v0: 3 },
      hl: '19:',
      say: 'Khi đổi cỡ mẫu lên n = 20 (với s² = σ₀² = 3), chính bậc tự do df = 19 và toàn bộ đường cong χ² mới dịch sang phải.'
    }
  },
  '6.1': {
    ask: 'Tăng cỡ bộ test n gấp 4 lần từ 100 lên 400 (giữ p = 0,8). Giá trị p̂ = 0,8, SE(p̂) ở n đang chọn và SE ở n = 1000 đổi thế nào?',
    options: [
      ['p̂ và mốc SE(1000) giữ nguyên, còn SE(p̂) ở n đang chọn giảm một nửa (0,04 → 0,02)', '0-0'],
      ['Cả p̂ lẫn hai cột SE đều giảm theo n', '---'],
      ['SE(p̂) không đổi vì tỷ lệ p = 0,8 giữ nguyên', '000']
    ],
    test: { n: 400 },
    hl: '0',
    why: 'Cùng tỷ lệ 0,8 nhưng cỡ mẫu tăng gấp 4 làm phương sai p(1−p)/n giảm 4 lần, nên sai số chuẩn SE co lại đúng một nửa.',
    counter: {
      set: { n: 100, p: 0.5 },
      hl: '0 1',
      say: 'Ở p = 0,5 (tỷ lệ 50/50 khó đoán nhất), p(1−p) = 0,25 đạt cực đại nên cả hai cột SE đều cao hơn so với khi p = 0,8.'
    }
  },
  '6.2': {
    ask: 'Tăng cỡ mẫu n từ 16 lên 64 gói (giữ x̄ = 250,5 g và s = 4 g). SE, hệ số t*, cận dưới và cận trên của KTC 95% đổi thế nào?',
    options: [
      ['SE và t* cùng giảm, kéo cận dưới tăng lên và cận trên hạ xuống (khoảng co hẹp lại quanh 250,5 g)', '--+-'],
      ['SE giảm nhưng cả cận dưới lẫn cận trên đều giảm theo', '----'],
      ['Khoảng giữ nguyên độ rộng vì mức tin cậy vẫn là 95%', '0000']
    ],
    test: { n: 64 },
    hl: '0',
    why: 'Tăng n từ 16 lên 64 vừa làm SE giảm một nửa (1 → 0,5 g) vừa làm df tăng (15 → 63 nên t* giảm từ 2,131 xuống 1,998), khiến hai đầu khoảng co sát vào x̄.',
    counter: {
      set: { n: 4, s: 4 },
      hl: '0',
      say: 'Khi mẫu quá nhỏ n = 4 (df = 3), đuôi Student t rất dày (t* = 3,182) kết hợp SE = 2 g làm khoảng phình rộng hơn ±6,36 g.'
    }
  },
  '6.3': {
    ask: 'Kéo tỷ lệ đúng quan sát từ 80% lên sát biên 100% (10/10 đúng, n = 10). p̂, cận dưới Wilson, cận trên Wilson và cận trên Wald đổi ra sao?',
    options: [
      ['p̂ và hai cận Wilson tăng lên (cận trên Wilson chạm 1), nhưng cận trên Wald lại tụt từ 1,048 về 1 vì khoảng Wald sụp thành [1; 1]', '+++-'],
      ['Cả bốn con số đều tăng lên vượt quá 1', '++++'],
      ['Khoảng Wilson cũng co lại thành một điểm [1; 1] giống Wald', '++0-']
    ],
    test: { p: 100 },
    hl: '0 1',
    why: 'Tại x = n = 10 (p̂ = 1), công thức Wald tính SE = √(1·0/10) = 0 nên khoảng sụp thành [1; 1] (ảo tưởng chắc chắn 100%), trong khi Wilson vẫn giữ khoảng hợp lý [0,722; 1,000].',
    counter: {
      set: { n: 100, p: 80 },
      hl: '0 1',
      say: 'Khi n = 100 (80/100 đúng), dữ liệu đủ lớn và xa biên nên Wald [0,722; 0,878] không còn vượt 1 và xích lại gần Wilson.'
    }
  },
  '6.4': {
    ask: 'Tăng trung bình bản mới từ 2,6 s lên 3,4 s (chậm hơn bản cũ 3,0 s; giữ n = 25, SD = 0,5 s). Hiệu (cũ − mới), SE, cận dưới và cận trên đổi thế nào?',
    options: [
      ['SE giữ nguyên, còn hiệu đảo dấu (+0,4 → −0,4 s) kéo cả cận dưới lẫn cận trên sang phía âm [−0,684; −0,116]', '-0--'],
      ['Cả hiệu lẫn SE đều đổi sang âm', '----'],
      ['Khoảng giữ nguyên [0,116; 0,684] vì độ chênh tuyệt đối vẫn là 0,4 s', '0000']
    ],
    test: { m: 3.4 },
    hl: '0 v0',
    why: 'Đảo chiều chênh lệch từ +0,4 s sang −0,4 s giữ nguyên SE ≈ 0,1414 s nhưng lật đối xứng khoảng [L; U] qua mốc 0 thành [−U; −L] = [−0,684; −0,116] s.',
    counter: {
      set: { n: 25, m: 2.9, s: 0.5 },
      hl: '0 v0',
      say: 'Khi mức chênh nhỏ (m = 2,9 s, hiệu = +0,1 s), khoảng [−0,184; +0,384] chứa số 0: dữ liệu chưa đủ tách hai phiên bản.'
    }
  },
  '6.5': {
    ask: 'Siết sai số biên mục tiêu E giảm một nửa từ 3 điểm % xuống 1,5 điểm % (giữ p = 0,5). Giá trị trước làm tròn và cỡ mẫu tối thiểu n đổi thế nào?',
    options: [
      ['Cả hai cùng tăng gấp khoảng 4 lần (1.068 → 4.269 mẫu) do mẫu số chứa E²', '++'],
      ['Cả hai chỉ tăng gấp 2 lần vì E giảm 2 lần', '00'],
      ['Cỡ mẫu giảm đi một nửa vì sai số nhỏ hơn', '--']
    ],
    test: { e: 1.5 },
    hl: '0 1',
    why: 'Trong n ≥ z²p(1−p)/E², sai số biên E nằm ở mẫu số bậc hai nên muốn khoảng hẹp đi 2 lần phải trả giá bằng 2² = 4 lần số mẫu.',
    counter: {
      set: { e: 3, p: 0.1 },
      hl: '0',
      say: 'Nếu có ước lượng sơ bộ đáng tin p ≈ 0,10 thay vì p = 0,5, tích p(1−p) giảm từ 0,25 còn 0,09 nên n giảm từ 1.068 xuống 385.'
    }
  }
};
