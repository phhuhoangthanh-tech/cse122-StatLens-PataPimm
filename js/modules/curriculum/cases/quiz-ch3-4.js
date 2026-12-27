/**
 * Câu dự đoán gắn với hình của case mở đầu (8 bài chương 3 và 4).
 * Cùng định dạng với quiz-ch1-2.js: options [lời, dấu], test, hl/on, why, counter, pick.
 */
export const QUIZ_CH3_4 = {
  '3.1': {
    ask: 'Tăng tỷ trọng mô hình nhỏ từ 70% lên 90% (hai mức phí giữ nguyên). E(chi phí) và ngân sách 10.000 request đổi thế nào?',
    options: [
      ['Cả hai cùng giảm, vì dồn nhiều request hơn sang mức rẻ 0,5', '--'],
      ['Cả hai cùng tăng, vì mô hình nhỏ được dùng nhiều hơn', '++'],
      ['Giữ nguyên, vì hai mức giá 0,5 và 2 không đổi', '00']
    ],
    test: { p: 90 },
    hl: '0.3 1.3 2.3',
    why: 'Kỳ vọng là trung bình có trọng số. Dồn thêm 20% request từ mức 2 sang mức 0,5 làm E giảm 0,2 × (2 − 0,5) = 0,3 đơn vị mỗi request.',
    counter: {
      set: { p: 50 },
      hl: '0.3 1.3 2.3',
      say: 'Chỉ khi hai mức có cùng trọng số 50%–50% thì E(chi phí) mới bằng trung bình cộng (0,5 + 2)/2 = 1,25.'
    },
    pick: {
      ask: 'Chọn hai phần đóng góp cộng lại thành E(chi phí) mỗi request. Số ghi trên mỗi phần tính bằng phần trăm đơn vị chi phí: 35 nghĩa là 0,35 đơn vị.',
      total: 100,
      unit: 'phần trăm đơn vị (× 0,01)',
      right: [0, 1],
      parts: ({ p, a, b }) => [
        ['đóng góp mô hình nhỏ (p·a)', Math.round(p * a * 10) / 10, '0.3'],
        ['đóng góp mô hình lớn ((1−p)·b)', Math.round((100 - p) * b * 10) / 10, '1.3']
      ]
    }
  },
  '3.2': {
    ask: 'Tăng độ lệch của dịch vụ A từ 2 ms lên 10 ms quanh 100 ms (B giữ nguyên lệch 20 ms). Phương sai của A và B đổi thế nào?',
    options: [
      ['Cả phương sai mẫu lẫn phương sai tổng thể của A tăng gấp 25 lần, còn B giữ nguyên', '+0+'],
      ['Cả phương sai của A lẫn của B cùng tăng theo', '+++'],
      ['Cả A và B đều không đổi vì trung bình vẫn là 100 ms', '000']
    ],
    test: { a: 10 },
    hl: 'r0',
    why: 'Phương sai dùng bình phương độ lệch: độ lệch tăng 5 lần (2 → 10 ms) làm s² tăng 5² = 25 lần (4 → 100 ms²), còn B không đổi.',
    counter: {
      set: { a: 0, b: 0 },
      hl: 'c3 c4',
      say: 'Khi mọi lần đo đều bằng đúng 100 ms (độ lệch 0), cả hai phương sai đều bằng 0: không có dao động nào quanh trung bình.'
    }
  },
  '3.3': {
    ask: 'Xét thêm chi phí Z của một service khác, với Var(Z) = 9 và Cov(X, Z) = 2. Đổi hệ số a trong Y = aX + b từ 2 sang −2 (giữ b = 3). E(Y), Var(Y) và Var(X + Z) đổi ra sao?',
    options: [
      ['E(Y) giảm xuống âm, còn Var(Y) và Var(X + Z) giữ nguyên', '-00'],
      ['Cả E(Y) và Var(Y) cùng đổi sang dấu âm', '--0'],
      ['Cả ba đại lượng đều giữ nguyên vì |−2| = 2', '000']
    ],
    test: { a: -2 },
    hl: '1 3',
    why: 'Đổi dấu a làm E(Y) = −2·5 + 3 = −7, nhưng trong phương sai (−2)² = 4 vẫn bằng 2² nên Var(Y) = 16 không đổi.',
    counter: {
      set: { a: 0, b: 3, c: 2 },
      hl: '1 3',
      say: 'Khi a = 0 thì Y = 3 là hằng số: E(Y) = 3 và Var(Y) = 0, cộng thêm b không tạo ra độ phân tán.'
    }
  },
  '3.4': {
    ask: 'Kéo độ trễ tại tải 4 từ 6 xuống 0 (ba điểm đầu giữ nguyên). Sxy và hệ số tương quan r đổi thế nào?',
    options: [
      ['Sxy và r cùng giảm mạnh (đổi sang âm), trong khi Sxx không đổi', '-0+-'],
      ['Chỉ Sxy giảm, còn r luôn gần 1 vì ba điểm đầu vẫn tăng', '-000'],
      ['Sxx tăng theo vì điểm thứ tư rời xa đường thẳng', '.+.+']
    ],
    test: { y: 0 },
    hl: 'p3',
    why: 'Các giá trị x = 1, 2, 3, 4 không đổi nên Sxx = 5 giữ nguyên; kéo một điểm ngoại lai ở đầu x = 4 làm Sxy từ +7 rơi xuống −2 và r đổi dấu sang âm.',
    counter: {
      set: { y: 12 },
      hl: 'p3',
      say: 'Kéo y lên 12 tạo điểm ngoại lai cùng chiều: Sxy và Syy cùng vọt lên, cho thấy một điểm đơn lẻ chi phối mạnh cả Cov lẫn r.'
    }
  },
  '4.1': {
    ask: 'Tăng số request n từ 10 lên 20 (giữ p = 0,1). P(X = 0), P(X ≥ 1), E(X) và Var(X) đổi thế nào?',
    options: [
      ['P(X = 0) giảm, còn P(X ≥ 1), E(X) và Var(X) đều tăng', '-+++'],
      ['Cả bốn đại lượng cùng tăng gấp đôi theo n', '++++'],
      ['P(X = 0) và P(X ≥ 1) giữ nguyên vì p không đổi', '00++']
    ],
    test: { n: 20 },
    hl: '0 1 2 3 4 5',
    why: 'Thêm phép thử độc lập làm khả năng “không dính lỗi nào” (0,9ⁿ) nhỏ đi, nên biến cố đối P(X ≥ 1) tăng; cả E = np và Var = np(1−p) đều tăng gấp đôi.',
    counter: {
      set: { n: 10, p: 0 },
      hl: '0',
      say: 'Khi p = 0, mọi khối lượng dồn vào k = 0 (P(X = 0) = 1, E = 0, Var = 0): trường hợp biên suy biến.'
    },
    pick: {
      ask: 'X là số request lỗi. Với số request và xác suất lỗi đang đặt trên thanh trượt, chọn hai biến cố bù nhau, cộng lại đúng 100%.',
      total: 100,
      unit: '%',
      right: [0, 1],
      parts: ({ n, p }) => {
        const p0 = Math.round(((1 - p) ** n) * 1000) / 10;
        return [
          ['Không lỗi (X = 0)', p0, '0'],
          ['Ít nhất một lỗi (X ≥ 1)', Math.round((100 - p0) * 10) / 10, '1 2 3 4 5']
        ];
      }
    }
  },
  '4.2': {
    ask: 'Tăng số linh kiện rút n từ 4 lên 8 trong lô 20 cái có 5 lỗi. P(không lỗi), P(ít nhất 1 lỗi) và xấp xỉ nhị thức P(0) đổi ra sao?',
    options: [
      ['P(không lỗi) giảm mạnh hơn cả xấp xỉ nhị thức, còn P(ít nhất 1 lỗi) tăng', '-+-'],
      ['P(không lỗi) và P(ít nhất 1 lỗi) cùng giảm', '---'],
      ['P(không lỗi) luôn bằng đúng xấp xỉ nhị thức (0,75)ⁿ', '000']
    ],
    test: { n: 8 },
    hl: '0 1 2 3 4',
    why: 'Rút tới 8/20 lô mà không hoàn lại làm tỷ lệ sản phẩm tốt còn lại tụt nhanh sau mỗi lần rút, nên P(0) giảm nhanh hơn xấp xỉ có hoàn lại.',
    counter: {
      set: { K: 5, n: 10 },
      hl: '0 1 2 3 4',
      say: 'Khi rút tới n = 10/20 (50% lô), không hoàn lại cho P(0) ≈ 0,0163 còn nhị thức cho 0,0563 — sai lệch hơn 3 lần.'
    }
  },
  '4.3': {
    ask: 'Tăng độ lệch chuẩn σ từ 4 g lên 8 g (giữ μ = 250 g và ngưỡng 246 g). Điểm z, xác suất đuôi trái P(X < 246) và phương sai đổi thế nào?',
    options: [
      ['z tiến gần 0 hơn (−1 → −0,5), nên đuôi trái P(X < 246) rộng ra và phương sai tăng gấp 4', '+++'],
      ['z nhỏ đi nên P(X < 246) giảm xuống', '--+'],
      ['Chỉ phương sai tăng, còn P(X < 246) giữ nguyên vì μ và ngưỡng không đổi', '00+']
    ],
    test: { s: 8 },
    hl: ':246',
    why: 'Khoảng cách 4 g dưới trung bình chỉ còn bằng −0,5σ thay vì −1σ, nên diện tích đuôi trái tăng từ 15,87% lên 30,85%; còn σ² = 8² = 64 gấp 4 lần 16.',
    counter: {
      set: { m: 250, s: 4, c: 250 },
      hl: ':250',
      say: 'Khi ngưỡng đặt đúng tâm μ = 250 g thì z = 0 và diện tích bên trái luôn đúng 50% bất kể σ bằng bao nhiêu.'
    }
  },
  '4.4': {
    ask: 'Gọi N(t) là số request đến trong t phút và T là số phút chờ tới request đầu tiên. Tăng t từ 1 phút lên 2 phút (giữ tốc độ λ = 3/phút). P(N(t) = 0), P(T > t) và số request kỳ vọng λt đổi ra sao?',
    options: [
      ['P(N(t) = 0) và P(T > t) cùng giảm, còn kỳ vọng λt tăng gấp đôi', '--+-'],
      ['P(N(t) = 0) tăng vì thời gian dài hơn', '+++.'],
      ['P(N(t) = 0) giảm nhưng P(T > t) đứng yên', '-0+.']
    ],
    test: { t: 2 },
    on: ({ t }) => `${t}:`,
    why: 'Không có request nào trong [0; 2] phút cũng chính là thời gian chờ T > 2 phút, nên hai xác suất luôn bằng nhau và giảm từ e⁻³ xuống e⁻⁶, còn λt tăng từ 3 lên 6.',
    counter: {
      set: { l: 0.5, t: 2 },
      hl: '2:',
      say: 'Khi λ = 0,5/phút và t = 2 phút, tích λt = 1 ⇒ P(N = 0) = P(N = 1) = e⁻¹ ≈ 0,3679: chỉ cần biết λt nhưng nhớ đơn vị phải khớp nhau.'
    }
  }
};
