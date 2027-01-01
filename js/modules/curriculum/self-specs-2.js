/**
 * 04L · Đặc tả Tự giải (rút hỗ trợ), Tìm lỗi (2 ca/bài), Chuyển giao S3 và Dạy lại cho Chương 5–8 (21 bài: 5.1 → 8.6).
 * Toàn bộ đáp số tính từ công thức tường minh theo seed cố định, khớp K3/K4 và bảng E của 04L.
 */

const pick = (arr, seed) => arr[((seed % arr.length) + arr.length) % arr.length];

export const SELF_SPECS_2 = {
  /* ==================== CHƯƠNG 5 ==================== */
  '5.1': {
    title: 'Thiết kế khung lấy mẫu phân tầng hai ca & phân biệt thiên lệch với dao động mẫu',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { w1: 0.70, p1: 0.20, w2: 0.30, p2: 0.80 }, // 0.14 + 0.24 = 0.38
          { w1: 0.60, p1: 0.25, w2: 0.40, p2: 0.75 }, // 0.15 + 0.30 = 0.45
          { w1: 0.80, p1: 0.15, w2: 0.20, p2: 0.65 }, // 0.12 + 0.13 = 0.25
          { w1: 0.55, p1: 0.20, w2: 0.45, p2: 0.60 }  // 0.11 + 0.27 = 0.38
        ], seed);
        const ans = d.w1 * d.p1 + d.w2 * d.p2;
        return {
          story: `Trường có ${(d.w1 * 100).toFixed(0)}% sinh viên học ca ngày và ${(d.w2 * 100).toFixed(0)}% sinh viên học ca tối. Khảo sát phân tầng ngẫu nhiên ở cả hai ca cho thấy tỷ lệ cần mở thư viện sau 21h ở ca ngày là ${(d.p1 * 100).toFixed(0)}%, còn ở ca tối là ${(d.p2 * 100).toFixed(0)}%.`,
          buildAsk: 'Chọn đúng nguyên tắc thiết kế khung lấy mẫu và tổng hợp tỷ lệ toàn trường:',
          pieces: [
            ['coverBoth', 'Khung lấy mẫu phải bao phủ cả hai tầng (ca ngày và ca tối), chọn ngẫu nhiên trong từng ca'],
            ['weightStrata', 'Gộp tỷ lệ toàn trường theo trọng số quy mô từng tầng: W₁·p̂₁ + W₂·p̂₂'],
            ['moreOneShift', 'Chỉ cần khảo sát thật nhiều người ở riêng ca ngày (tăng n lên 5.000) là tự hết thiên lệch bao phủ'],
            ['equalHalf', 'Lấy trung bình cộng giản đơn (p̂₁ + p̂₂)/2']
          ],
          needPieces: ['coverBoth', 'weightStrata'],
          calcAsk: 'Ước lượng tỷ lệ ủng hộ mở thư viện tối của TOÀN TRƯỜNG là bao nhiêu? (Thập phân hoặc %, dung sai ±0,001):',
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [d.p1, 'coverage_bias', 'Đó chỉ là tỷ lệ của riêng ca ngày (thiên lệch thiếu bao phủ ca tối).'],
            [(d.p1 + d.p2) / 2, 'unweighted_strata', 'Hai ca có quy mô khác nhau nên không lấy trung bình chia 2 không trọng số.']
          ],
          hint: 'Nhân tỷ lệ ủng hộ của mỗi ca với tỷ trọng sinh viên của ca đó trong toàn trường rồi cộng lại.',
          why: `Ước lượng phân tầng có trọng số: ${d.w1}×${d.p1} + ${d.w2}×${d.p2} = ${ans.toFixed(4).replace('.', ',')} (${(ans * 100).toFixed(1).replace('.', ',')}%).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Tăng cỡ mẫu n trong một ca để chữa thiên lệch thiếu bao phủ',
        problem: 'Trường có 70% sinh viên ca sáng (tỷ lệ cần xe buýt đêm 10%) và 30% sinh viên ca tối (tỷ lệ cần xe buýt đêm 70%). Nhóm khảo sát chỉ đứng phát phiếu vào buổi sáng; bị góp ý thiếu ca tối, nhóm tăng số phiếu buổi sáng từ 100 lên 2.000 phiếu và khẳng định sai số đã gần bằng 0.',
        steps: [
          'Bước 1: Khi n tăng từ 100 lên 2.000 phiếu, sai số chuẩn SE giảm đi √20 ≈ 4,47 lần.',
          'Bước 2: Vì SE rất nhỏ nên kết quả mẫu (≈ 10%) hội tụ chính xác về tỷ lệ toàn trường.',
          'Bước 3: Kết luận toàn trường chỉ có 10% sinh viên cần xe buýt đêm.'
        ],
        badStep: 1,
        violations: [
          'Tăng n trên khung mẫu bị lệch chỉ làm kết quả tụ hội chặt hơn quanh con số SAI 10% của ca sáng, hoàn toàn không xóa được thiên lệch bao phủ (30% ca tối bị bỏ ngoài khung mẫu)',
          'Cỡ mẫu 2.000 vẫn còn quá nhỏ, phải tăng lên 10.000 phiếu buổi sáng mới hội tụ về 28%',
          'Lẽ ra phải lấy trung bình (10% + 70%)/2 = 40%'
        ],
        fixAsk: 'Tỷ lệ cần xe buýt đêm đúng của toàn trường (70% ca sáng ở mức 10% và 30% ca tối ở mức 70%) là bao nhiêu?',
        fixAnswer: 0.28, tol: 0.001, pct: true, errorCode: 'coverage_bias_n_myth',
        explain: '0,70 × 0,10 + 0,30 × 0,70 = 0,07 + 0,21 = 0,28 (28%). Tăng n ở riêng ca sáng chỉ khóa chặt sai lệch ở mức 10%!'
      },
      {
        title: 'Tình huống B · Lấy mẫu tự nguyện trên mạng làm đại diện tổng thể',
        problem: 'Để đo tỷ lệ người dùng gặp lỗi ứng dụng, nhóm sản phẩm đăng bình chọn tự nguyện lên trang báo lỗi; trong 400 người tự vào bấm có 320 người báo gặp lỗi (80%). Nhóm báo cáo 80% toàn bộ 100.000 người dùng đang bị lỗi.',
        steps: [
          'Bước 1: Cỡ mẫu n = 400 khá lớn, cho p̂ = 320 / 400 = 0,80.',
          'Bước 2: Vì n = 400 > 30 nên mẫu tự nguyện này đại diện không chệch cho 100.000 người dùng.',
          'Bước 3: Kết luận 80% toàn bộ người dùng bị lỗi.'
        ],
        badStep: 1,
        violations: [
          'Thiên lệch tự chọn (self-selection bias): người đang gặp lỗi có động lực vào trang báo lỗi cao gấp nhiều lần người dùng bình thường, ngưỡng n > 30 không chữa được mẫu phi xác suất',
          'Cần nhân 80% với 400/100.000',
          'Chỉ khi n ≥ 1.000 trên trang báo lỗi thì mới đại diện được'
        ],
        fixAsk: 'Chọn cách sửa thiết kế thu thập dữ liệu đúng để ước lượng không chệch tỷ lệ lỗi toàn bộ người dùng:',
        fixOptions: [
          ['Rút mẫu ngẫu nhiên đơn hoặc phân tầng trực tiếp từ danh sách toàn bộ tài khoản hoạt động rồi kiểm tra log/hỏi cả người không báo lỗi', true],
          ['Giữ nguyên bình chọn tự nguyện trên trang báo lỗi nhưng đợi đủ 5.000 lượt bấm', false],
          ['Chỉ lấy 30 lượt bấm đầu tiên trên trang báo lỗi', false]
        ],
        errorCode: 'voluntary_response_bias',
        explain: 'Chỉ cơ chế chọn ngẫu nhiên có xác suất biết trước từ khung mẫu đầy đủ mới bảo đảm tính đại diện không chệch.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { wFree: 0.80, pFree: 0.10, wPro: 0.20, pPro: 0.60 }, // 0.08 + 0.12 = 0.20
        { wFree: 0.75, pFree: 0.12, wPro: 0.25, pPro: 0.52 }, // 0.09 + 0.13 = 0.22
        { wFree: 0.90, pFree: 0.05, wPro: 0.10, pPro: 0.55 }, // 0.045 + 0.055 = 0.10
        { wFree: 0.70, pFree: 0.10, wPro: 0.30, pPro: 0.50 }  // 0.07 + 0.15 = 0.22
      ], seed);
      const ans = d.wFree * d.pFree + d.wPro * d.pPro;
      return {
        story: `Bối cảnh mới (Khảo sát phân tầng SaaS): Nền tảng có ${(d.wFree * 100).toFixed(0)}% người dùng gói Miễn phí và ${(d.wPro * 100).toFixed(0)}% người dùng gói Doanh nghiệp. Nhóm nghiên cứu lấy mẫu ngẫu nhiên 200 người mỗi tầng: tỷ lệ dùng tính năng xuất API ở tầng Miễn phí là ${(d.pFree * 100).toFixed(0)}%, ở tầng Doanh nghiệp là ${(d.pPro * 100).toFixed(0)}%.`,
        ask: 'Ước lượng tỷ lệ dùng tính năng xuất API trên TOÀN BỘ người dùng nền tảng (dung sai ±0,001):',
        answer: ans, tol: 0.001, pct: true, errorCode: 'unweighted_strata',
        wrongs: [[(d.pFree + d.pPro) / 2, 'unweighted_strata', 'Dù mỗi tầng lấy 200 người bằng nhau trong mẫu, khi suy ra tổng thể vẫn phải nhân trọng số quy mô thật W_h của từng tầng!']],
        hint: 'Phân bổ đều 200 người/tầng khi khảo sát vẫn phải tổng hợp bằng trọng số tổng thể W_Free·p̂_Free + W_Pro·p̂_Pro.',
        why: `p̂_chung = ${d.wFree}×${d.pFree} + ${d.wPro}×${d.pPro} = ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: “sai số ngẫu nhiên do cỡ mẫu nhỏ” khác gì với “thiên lệch hệ thống do khung mẫu thiếu bao phủ”, và tăng cỡ mẫu n giải quyết được cái nào?',
      criteria: [
        'Sai số ngẫu nhiên là độ dao động vô hướng quanh giá trị thật giữa các lần lấy mẫu; tăng n làm giảm SE theo 1/√n.',
        'Thiên lệch bao phủ là độ chệch có hướng cố định do cả một bộ phận tổng thể bị loại khỏi cơ hội được chọn.',
        'Tăng n KHÔNG giảm được thiên lệch hệ thống — chỉ làm ước lượng chụm chặt hơn quanh một tâm bị lệch.'
      ],
      sample: 'Sai số ngẫu nhiên giống như các phát bắn tản mác quanh hồng tâm và sẽ thu hẹp lại khi ta tăng cỡ mẫu n. Ngược lại, thiên lệch bao phủ giống như thước ngắm bị lệch sẵn sang một góc (do bỏ sót cả một nhóm như ca học tối): bắn thêm hàng nghìn phát nữa (tăng n) chỉ làm các vết đạn chụm đặc lại ở đúng chỗ lệch chứ không bao giờ tự dịch về hồng tâm.'
    }
  },

  '5.2': {
    title: 'Chọn thước đo đại diện (Trung vị vs Trung bình) khi có giá trị ngoại lệ',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { raw: [15, 93, 12, 16, 14], med: 15, mean: 30 },
          { raw: [18, 12, 104, 14, 12], med: 14, mean: 32 },
          { raw: [20, 16, 110, 18, 16], med: 18, mean: 36 },
          { raw: [11, 13, 85, 15, 11], med: 13, mean: 27 }
        ], seed);
        return {
          story: `Thu nhập tháng (triệu đồng) của 5 thành viên trong một tổ dự án (ghi theo thứ tự ngẫu nhiên chưa sắp xếp) là: [${d.raw.join('; ')}]. Cần báo cáo một con số đại diện cho mức thu nhập ĐIỂN HÌNH của đa số thành viên trong tổ.`,
          buildAsk: 'Chọn đúng quy trình xử lý và thước đo tâm phù hợp cho dữ liệu có ngoại lệ cực lớn:',
          pieces: [
            ['sortFirst', 'Sắp xếp dãy số theo thứ tự tăng dần trước khi xác định vị trí chính giữa'],
            ['useMedian', 'Chọn TRUNG VỊ (median) làm mức điển hình vì trung vị bền vững, không bị 1 giá trị ngoại lệ kéo vọt lên'],
            ['pickUnsortedMid', 'Lấy ngay con số đang đứng ở vị trí thứ 3 của dãy chưa sắp xếp làm trung vị'],
            ['meanAlwaysBest', 'Luôn dùng trung bình cộng làm mức điển hình vì trung bình dùng hết mọi con số']
          ],
          needPieces: ['sortFirst', 'useMedian'],
          calcAsk: 'Giá trị TRUNG VỊ đúng của bộ 5 mức thu nhập trên là bao nhiêu triệu đồng?',
          answer: d.med, tol: 1e-6, pct: false, unit: 'triệu đồng',
          wrongs: [
            [d.mean, 'mean_with_outlier', `Trung bình cộng ${d.mean} triệu bị 1 giá trị ngoại lệ kéo vượt cao hơn thu nhập của cả 4/5 thành viên trong tổ!`],
            [d.raw[2], 'unsorted_median', `Bạn lấy phần tử đứng thứ 3 (${d.raw[2]}) khi CHƯA sắp xếp dãy số tăng dần!`]
          ],
          hint: 'Sắp xếp 5 con số từ nhỏ đến lớn rồi lấy con số đứng thứ 3 (chính giữa).',
          why: `Sau khi sắp xếp thành [${[...d.raw].sort((a, b) => a - b).join('; ')}], trung vị là ${d.med} triệu đồng (phản ánh sát 4/5 thành viên, trong khi trung bình bị kéo lên ${d.mean} triệu).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Khẳng định trung bình luôn đại diện tốt khi có lương ngoại lệ',
        problem: 'Năm nhân viên có lương [10; 12; 12; 14; 102] triệu đồng. Bản tin tuyển dụng viết: “Mức lương điển hình mà đa số nhân viên trong nhóm đang nhận là 30 triệu đồng/tháng”.',
        steps: [
          'Bước 1: Cộng tổng lương 10 + 12 + 12 + 14 + 102 = 150 triệu đồng.',
          'Bước 2: Chia đều 150 / 5 = 30 triệu đồng.',
          'Bước 3: Kết luận đa số nhân viên có mức lương quanh 30 triệu đồng.'
        ],
        badStep: 2,
        violations: [
          'Dùng trung bình cộng (30 triệu) để mô tả “mức điển hình của đa số” trên dữ liệu lệch phải cực mạnh có ngoại lệ 102 triệu (thực tế 80% nhân viên chỉ nhận 10–14 triệu)',
          'Cộng tổng 5 số bị sai',
          'Với mẫu 5 người phải chia tổng cho n − 1 = 4'
        ],
        fixAsk: 'Con số TRUNG VỊ phản ánh đúng mức lương ở vị trí giữa của nhóm 5 người này là bao nhiêu triệu đồng?',
        fixAnswer: 12, tol: 1e-6, pct: false, unit: 'triệu đồng', errorCode: 'mean_with_outlier',
        explain: 'Dãy đã sắp xếp [10; 12; 12; 14; 102] có trung vị = 12 triệu đồng; trung bình 30 triệu chỉ dùng khi cần tính tổng quỹ lương (5 × 30 = 150).'
      },
      {
        title: 'Tình huống B · Tính trung vị trên dãy số chẵn chưa sắp xếp',
        problem: 'Bốn lần đo độ trễ ghi theo thứ tự thời gian: [20; 100; 16; 24] ms. Một bạn tìm trung vị bằng cách lấy trung bình hai số đứng giữa của dãy gốc: (100 + 16)/2 = 58 ms.',
        steps: [
          'Bước 1: Dãy có n = 4 số (chẵn), hai số đứng giữa trong danh sách đang viết là 100 và 16.',
          'Bước 2: Trung bình hai số giữa là (100 + 16) / 2 = 58.',
          'Bước 3: Kết luận trung vị là 58 ms.'
        ],
        badStep: 0,
        violations: [
          'Chưa sắp xếp dữ liệu theo thứ tự tăng dần trước khi lấy hai phần tử đứng giữa (thứ 2 và thứ 3)',
          'Với n = 4 chẵn chỉ được lấy phần tử thứ 2 mà không chia đôi',
          'Phải bỏ số lớn nhất và nhỏ nhất rồi nhân hai số còn lại'
        ],
        fixAsk: 'Sau khi sắp xếp đúng [16; 20; 24; 100], trung vị thực sự bằng bao nhiêu ms?',
        fixAnswer: 22, tol: 0.01, pct: false, unit: 'ms', errorCode: 'unsorted_median',
        explain: 'Sắp xếp [16; 20; 24; 100] → hai giá trị giữa là 20 và 24 → trung vị = (20 + 24)/2 = 22 ms.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { arr: [45, 50, 40, 480, 55, 48], ans: 49 },   // sorted: 40, 45, 48, 50, 55, 480 -> (48+50)/2 = 49
        { arr: [30, 620, 28, 34, 32, 26], ans: 31 },   // sorted: 26, 28, 30, 32, 34, 620 -> (30+32)/2 = 31
        { arr: [60, 52, 58, 900, 54, 62], ans: 59 },   // sorted: 52, 54, 58, 60, 62, 900 -> (58+60)/2 = 59
        { arr: [22, 18, 25, 400, 20, 24], ans: 23 }    // sorted: 18, 20, 22, 24, 25, 400 -> (22+24)/2 = 23
      ], seed);
      return {
        story: `Bối cảnh mới (Độ trễ P50 của API): Sáu truy vấn liên tiếp có thời gian phản hồi (chưa sắp xếp) là [${d.arr.join('; ')}] ms, trong đó có 1 truy vấn vướng thu gom bộ nhớ (GC spike).`,
        ask: 'Tính chỉ số P50 (trung vị mẫu) của 6 truy vấn này (đơn vị ms):',
        answer: d.ans, tol: 0.01, pct: false, unit: 'ms', errorCode: 'unsorted_median',
        wrongs: [[d.arr.reduce((a, b) => a + b, 0) / 6, 'mean_with_outlier', 'Đó là trung bình cộng bị kéo vọt bởi GC spike, không phải P50 (trung vị)!']],
        hint: 'Sắp xếp 6 số theo thứ tự tăng dần rồi lấy trung bình cộng của số đứng thứ 3 và thứ 4.',
        why: `Sắp xếp thành [${[...d.arr].sort((a, b) => a - b).join('; ')}] → trung vị P50 = ${d.ans} ms.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: khi nào nên báo cáo Trung vị thay vì Trung bình, và ngược lại khi nào bắt buộc vẫn phải biết Trung bình (chứ Trung vị không thay được)?',
      criteria: [
        'Dùng Trung vị khi dữ liệu lệch mạnh hoặc có ngoại lệ (lương, giá nhà, độ trễ mạng) để phản ánh giá trị điển hình của phần đông.',
        'Dùng Trung bình khi cần bảo toàn TỔNG quy mô (Tổng = n × Trung bình, ví dụ dự toán tổng quỹ lương hay tổng tải điện năng).',
        'Khuyến nghị thực tế: trên dữ liệu lệch, báo cáo song song cả Trung vị (điển hình) và Trung bình (gánh nặng tổng).'
      ],
      sample: 'Khi phân phối bị lệch mạnh hoặc có vài điểm ngoại lệ đột biến (như thu nhập hay độ trễ đuôi), trung vị phản ánh đúng trải nghiệm điển hình ở chính giữa đám đông còn trung bình bị kéo lệch hẳn. Tuy nhiên nếu bài toán cần tính tổng ngân sách hay tổng tài nguyên tiêu thụ (Tổng = n × x̄) thì bắt buộc phải dùng trung bình vì các ngoại lệ tiêu tốn tài nguyên thật.'
    }
  },

  '5.3': {
    title: 'Sai số chuẩn SE = σ/√n và Định lý giới hạn trung tâm (ba phân phối)',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { mu: 60, sd: 12, n: 64, M: 5000 },  // SE = 1.5
          { mu: 60, sd: 12, n: 16, M: 10000 }, // SE = 3
          { mu: 80, sd: 20, n: 25, M: 4000 },  // SE = 4
          { mu: 50, sd: 18, n: 36, M: 2500 }   // SE = 3
        ], seed);
        const ans = d.sd / Math.sqrt(d.n);
        return {
          story: `Tổng thể thời gian xử lý gốc bị lệch phải có trung bình μ = ${d.mu} ms và độ lệch chuẩn σ = ${d.sd} ms. Ta rút độc lập các mẫu cỡ n = ${d.n} quan sát và lặp lại thí nghiệm lấy mẫu M = ${d.M.toLocaleString('vi-VN')} lượt để vẽ phân phối của trung bình mẫu X̄.`,
          buildAsk: 'Phác thảo đúng hành vi của phân phối gốc và phân phối trung bình mẫu X̄ trước khi chạy:',
          pieces: [
            ['popFixed', `Phân phối tổng thể gốc vẫn giữ nguyên hình dạng lệch phải và độ lệch chuẩn σ = ${d.sd} ms dù n lớn đến đâu`],
            ['seByN', `Độ lệch chuẩn của X̄ (sai số chuẩn SE) bằng σ / √n (tính theo cỡ mẫu n = ${d.n}, KHÔNG chia cho √M)`],
            ['cltShape', 'Khi n đủ lớn và lấy mẫu độc lập cùng phân phối, phân phối của X̄ xấp xỉ gần chuẩn quanh tâm μ'],
            ['popBecomesNormal', 'Tăng n làm bản thân từng quan sát trong tổng thể gốc tự biến thành hình chuông chuẩn']
          ],
          needPieces: ['popFixed', 'seByN', 'cltShape'],
          calcAsk: `Sai số chuẩn lý thuyết SE(X̄) ở cỡ mẫu n = ${d.n} bằng bao nhiêu ms? (Dung sai ±0,01):`,
          answer: ans, tol: 0.01, pct: false, unit: 'ms',
          wrongs: [
            [d.sd / Math.sqrt(d.M), 'confused_n_with_replications', `Bạn chia cho √M (${d.M} lượt lặp mô phỏng) thay vì cỡ của mỗi mẫu n = ${d.n}!`],
            [d.sd / d.n, 'forgot_sqrt_n', `SE giảm theo √n chứ không chia thẳng cho n = ${d.n}.`]
          ],
          hint: `SE(X̄) = σ / √n = ${d.sd} / √${d.n}; số lượt mô phỏng M chỉ quyết định độ mịn của biểu đồ thực nghiệm.`,
          why: `SE(X̄) = ${d.sd} / √${d.n} = ${ans} ms (không phụ thuộc vào số lượt lặp M = ${d.M.toLocaleString('vi-VN')}).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nhầm cỡ mẫu n với số lượt lặp mô phỏng M và nói tổng thể tự hóa chuẩn',
        problem: 'Tổng thể thời gian phục vụ lệch phải có μ = 60 ms, σ = 12 ms. Mỗi lần chỉ lấy mẫu rất nhỏ n = 4 khách, nhưng máy tính lặp lại M = 1.600 mẫu như vậy. Một bạn viết báo cáo:',
        steps: [
          'Bước 1: Vì chạy tới 1.600 mẫu nên theo CLT, phân phối gốc của từng khách tự biến thành đường chuẩn.',
          'Bước 2: Sai số chuẩn của trung bình mẫu là SE = 12 / √1.600 = 12 / 40.',
          'Bước 3: Kết luận SE(X̄) = 0,30 ms.'
        ],
        badStep: 0,
        violations: [
          'Nhầm số lượt lặp mô phỏng M = 1.600 với cỡ của mỗi mẫu n = 4, đồng thời hiểu sai rằng CLT làm đổi phân phối gốc của từng cá thể',
          'Lẽ ra SE = 12 / 1.600 = 0,0075 ms',
          'Tâm của X̄ phải giảm từ 60 ms xuống 60 / √4 = 30 ms'
        ],
        fixAsk: 'Với mỗi mẫu chỉ gồm n = 4 quan sát độc lập (σ = 12 ms), giá trị đúng của SE(X̄) bằng bao nhiêu ms?',
        fixAnswer: 6, tol: 0.01, pct: false, unit: 'ms', errorCode: 'confused_n_with_replications',
        explain: 'Mỗi trung bình mẫu chỉ gộp n = 4 quan sát nên SE(X̄) = 12 / √4 = 6 ms (lặp M = 1.600 lần chỉ giúp vẽ rõ phân phối có SE = 6 ms đó, và với n = 4 nhỏ thì X̄ vẫn còn lệch phải chứ chưa chuẩn khít).'
      },
      {
        title: 'Tình huống B · Tưởng tăng n gấp 4 thì SE giảm đi 4 lần',
        problem: 'Cùng tổng thể μ = 60 ms, σ = 12 ms. Ở cỡ mẫu n = 16 đã tính đúng SE = 3 ms. Khi tăng cỡ mẫu lên n = 64 (gấp 4 lần), sinh viên nhẩm SE mới = 3 / 4 = 0,75 ms.',
        steps: [
          'Bước 1: Cỡ mẫu tăng từ 16 lên 64, tức tăng gấp 4 lần.',
          'Bước 2: Cỡ mẫu gấp 4 thì sai số chuẩn giảm 4 lần: 3 / 4 = 0,75 ms.',
          'Bước 3: Ghi SE(X̄) = 0,75 ms.'
        ],
        badStep: 1,
        violations: [
          'Phương sai trung bình mẫu mới chia cho 4 (σ²/n), còn sai số chuẩn SE chia cho √n nên n gấp 4 chỉ làm SE giảm √4 = 2 lần',
          'Khi tăng n lên 64 thì SE phải tăng gấp 2 lần thành 6 ms',
          'SE giữ nguyên 3 ms vì σ = 12 ms không đổi'
        ],
        fixAsk: 'Giá trị đúng của SE(X̄) tại n = 64 (với σ = 12 ms) là bao nhiêu ms?',
        fixAnswer: 1.5, tol: 0.01, pct: false, unit: 'ms', errorCode: 'forgot_sqrt_n',
        explain: 'SE = 12 / √64 = 12 / 8 = 1,5 ms (giảm đúng một nửa so với 3 ms ở n = 16).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { sd: 15, targetSe: 3 }, // n = 25
        { sd: 20, targetSe: 2 }, // n = 100
        { sd: 12, targetSe: 2 }, // n = 36
        { sd: 24, targetSe: 3 }  // n = 64
      ], seed);
      const ans = (d.sd / d.targetSe) ** 2;
      return {
        story: `Bối cảnh mới (Kiểm soát khối lượng kiện hàng): Khối lượng từng kiện hàng lẻ có độ lệch chuẩn tổng thể σ = ${d.sd} kg. Mỗi xe tải chở n kiện hàng độc lập.`,
        ask: `Cần xếp mỗi xe bao nhiêu kiện hàng (cỡ mẫu n) để trung bình khối lượng mỗi kiện trên xe có sai số chuẩn SE(X̄) = ${d.targetSe} kg?`,
        answer: ans, tol: 1e-6, pct: false, unit: 'kiện', errorCode: 'forgot_sqrt_n',
        wrongs: [[d.sd / d.targetSe, 'forgot_sqrt_n', 'Bạn mới tính √n = σ / SE mà quên bình phương lên để tìm n!']],
        hint: 'Từ σ / √n = SE suy ra √n = σ / SE → n = (σ / SE)².',
        why: `√n = ${d.sd} / ${d.targetSe} = ${d.sd / d.targetSe} → n = (${d.sd / d.targetSe})² = ${ans} kiện.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: ba biểu đồ (1) Tổng thể gốc, (2) Một mẫu cỡ n, và (3) Phân phối của hàng nghìn giá trị trung bình mẫu X̄ khác nhau thế nào khi cỡ mẫu n tăng từ 16 lên 64?',
      criteria: [
        'Biểu đồ (1) Tổng thể gốc đứng yên không đổi hình dạng (vẫn lệch nếu gốc lệch) và giữ độ lệch chuẩn σ.',
        'Biểu đồ (2) Một mẫu cỡ n có các cá thể rải tương tự hình dạng tổng thể gốc.',
        'Chỉ biểu đồ (3) của thống kê trung bình mẫu X̄ mới co hẹp bề rộng theo SE = σ/√n (từ 3 xuống 1,5) và tiến gần hình chuông đối xứng quanh μ.'
      ],
      sample: 'Khi tăng n từ 16 lên 64, phân phối của tổng thể gốc hoàn toàn không đổi (vẫn lệch phải với độ lệch chuẩn σ = 12 ms), và một mẫu 64 cá thể riêng lẻ vẫn trải rộng quanh hình dạng gốc đó. Thứ duy nhất co hẹp lại và hóa gần hình chuông là phân phối của con số TRUNG BÌNH MẪU X̄ qua các lần lấy mẫu, với bề rộng SE giảm một nửa từ 3 ms xuống 1,5 ms.'
    }
  },

  '5.4': {
    title: 'Hiệu hai trung bình mẫu độc lập: đảo chiều so sánh & cộng phương sai',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { mA: 52, mB: 48, vA: 9, nA: 9, vB: 16, nB: 16, swap: true },   // B - A = -4, SE = sqrt(1+1) = sqrt(2)
          { mA: 30, mB: 24, vA: 36, nA: 9, vB: 45, nB: 9, swap: true },   // B - A = -6, SE = sqrt(4+5) = 3
          { mA: 105, mB: 100, vA: 16, nA: 16, vB: 24, nB: 8, swap: false },// A - B = 5, SE = sqrt(1+3) = 2
          { mA: 80, mB: 86, vA: 50, nA: 25, vB: 42, nB: 6, swap: false }  // A - B = -6, SE = sqrt(2+7) = 3
        ], seed);
        const se = Math.sqrt(d.vA / d.nA + d.vB / d.nB);
        return {
          story: `Hai nhóm máy chủ ĐỘC LẬP: Nhóm A (n_A = ${d.nA}, trung bình ${d.mA} ms, phương sai mẫu s²_A = ${d.vA}) và Nhóm B (n_B = ${d.nB}, trung bình ${d.mB} ms, phương sai mẫu s²_B = ${d.vB}). Xét hiệu theo chiều ${d.swap ? 'X̄_B − X̄_A' : 'X̄_A − X̄_B'}.`,
          buildAsk: 'Chọn các quy tắc đúng cho hiệu của hai trung bình mẫu độc lập:',
          pieces: [
            ['signFlip', 'Khi đảo thứ tự từ (A − B) sang (B − A) thì hiệu trung bình đổi dấu ngược lại'],
            ['sePosSum', 'Sai số chuẩn của hiệu hai mẫu độc lập CỘNG hai phương sai trung bình √(s²_A/n_A + s²_B/n_B) > 0 và giữ nguyên không đổi dấu khi đảo chiều'],
            ['indepOnly', 'Công thức này chỉ áp dụng khi hai nhóm độc lập (không áp dụng cho dữ liệu ghép cặp trên cùng đối tượng)'],
            ['subVar', 'Hiệu hai biến thì lấy phương sai trừ phương sai: s²_A/n_A − s²_B/n_B']
          ],
          needPieces: ['signFlip', 'sePosSum', 'indepOnly'],
          calcAsk: `Tính sai số chuẩn SE(${d.swap ? 'X̄_B − X̄_A' : 'X̄_A − X̄_B'}) (nhập số thập phân, dung sai ±0,005):`,
          answer: se, tol: 0.005, pct: false, unit: 'ms',
          wrongs: [
            [-se, 'negative_se_on_swap', 'Sai số chuẩn là độ lệch chuẩn nên LUÔN DƯƠNG, không bao giờ đổi thành số âm khi đảo chiều hiệu!'],
            [Math.sqrt(Math.abs(d.vA / d.nA - d.vB / d.nB)), 'subtracted_variances', 'Hiệu của hai mẫu độc lập vẫn cộng gộp hai nguồn bất định, không được trừ phương sai!']
          ],
          hint: 'Var(U − V) = Var(U) + (−1)²·Var(V) = Var(U) + Var(V) khi U, V độc lập; SE là căn bậc hai dương.',
          why: `SE = √(${d.vA}/${d.nA} + ${d.vB}/${d.nB}) = √${(d.vA / d.nA + d.vB / d.nB).toFixed(2).replace('.', ',')} ≈ ${se.toFixed(4).replace('.', ',')} ms (luôn dương ở cả hai chiều A − B và B − A).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Đảo chiều hiệu rồi đổi dấu luôn cả sai số chuẩn SE',
        problem: 'So sánh hai nhóm độc lập: hiệu x̄_A − x̄_B = +2,0 ms có sai số chuẩn SE = 1,5 ms. Khi chuyển báo cáo sang chiều x̄_B − x̄_A, một bạn ghi: hiệu = −2,0 ms và SE = −1,5 ms.',
        steps: [
          'Bước 1: Ta có x̄_B − x̄_A = −(x̄_A − x̄_B) = −2,0 ms.',
          'Bước 2: Nhân hệ số −1 vào đại lượng nên sai số chuẩn cũng nhân −1: SE mới = −1,5 ms.',
          'Bước 3: Báo cáo x̄_B − x̄_A = −2,0 ms, SE = −1,5 ms.'
        ],
        badStep: 1,
        violations: [
          'Nhân hệ số −1 làm độ lệch chuẩn nhân với |−1| = +1: SE đo độ phân tán nên luôn không âm và giữ nguyên 1,5 ms khi đảo chiều',
          'Khi đảo sang B − A thì cả hiệu vẫn phải giữ +2,0 ms',
          'Khi đảo chiều thì SE phải giảm đi một nửa còn 0,75 ms'
        ],
        fixAsk: 'Giá trị đúng của SE(X̄_B − X̄_A) là bao nhiêu ms?',
        fixAnswer: 1.5, tol: 0.001, pct: false, unit: 'ms', errorCode: 'negative_se_on_swap',
        explain: 'SD(−D) = |−1|·SD(D) = SD(D) = +1,5 ms; chỉ có tâm hiệu đổi dấu từ +2,0 sang −2,0 ms.'
      },
      {
        title: 'Tình huống B · Trừ hai phương sai khi tính phương sai của hiệu X̄_A − X̄_B',
        problem: 'Hai mẫu độc lập có Var(X̄_A) = s²_A/n_A = 9/9 = 1 và Var(X̄_B) = s²_B/n_B = 16/16 = 1. Sinh viên tính SE(X̄_A − X̄_B) như sau:',
        steps: [
          'Bước 1: Xét hiệu D = X̄_A − X̄_B.',
          'Bước 2: Phương sai của hiệu bằng hiệu hai phương sai: Var(D) = 1 − 1 = 0.',
          'Bước 3: Suy ra SE(X̄_A − X̄_B) = 0, hiệu mẫu không hề có sai số ngẫu nhiên!'
        ],
        badStep: 1,
        violations: [
          'Hai mẫu độc lập có sai số ngẫu nhiên không triệt tiêu nhau: Var(X̄_A − X̄_B) = Var(X̄_A) + (−1)²Var(X̄_B) = 1 + 1 = 2',
          'Lẽ ra phải cộng thẳng hai độ lệch chuẩn 1 + 1 = 2',
          'Phải nhân hai phương sai 1 × 1 = 1'
        ],
        fixAsk: 'Giá trị đúng của SE(X̄_A − X̄_B) bằng bao nhiêu? (Dung sai ±0,005):',
        fixAnswer: Math.SQRT2, tol: 0.005, pct: false, errorCode: 'subtracted_variances',
        explain: 'Hai nguồn dao động độc lập cộng phương sai: Var(D) = 1 + 1 = 2 → SE = √2 ≈ 1,4142.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { s1: 6, n1: 9, s2: 8, n2: 4 },   // sqrt(36/9 + 64/4) = sqrt(4+16) = sqrt(20)
        { s1: 6, n1: 4, s2: 8, n2: 16 },  // sqrt(9 + 4) = sqrt(13)
        { s1: 9, n1: 9, s2: 12, n2: 9 },  // sqrt(9 + 16) = 5
        { s1: 12, n1: 16, s2: 8, n2: 4 }  // sqrt(9 + 16) = 5
      ], seed);
      const ans = Math.sqrt((d.s1 * d.s1) / d.n1 + (d.s2 * d.s2) / d.n2);
      return {
        story: `Bối cảnh mới (Độ bền hai lô vật liệu độc lập): Lô hợp kim 1 thử n₁ = ${d.n1} thanh (độ lệch chuẩn mẫu s₁ = ${d.s1} MPa); lô hợp kim 2 độc lập thử n₂ = ${d.n2} thanh (độ lệch chuẩn mẫu s₂ = ${d.s2} MPa).`,
        ask: 'Tính sai số chuẩn SE(X̄₁ − X̄₂) của hiệu hai độ bền trung bình mẫu (đơn vị MPa, dung sai ±0,005):',
        answer: ans, tol: 0.005, pct: false, unit: 'MPa', errorCode: 'subtracted_variances',
        wrongs: [[d.s1 / Math.sqrt(d.n1) + d.s2 / Math.sqrt(d.n2), 'added_sds_directly', 'Cộng phương sai rồi mới lấy căn bậc hai, không cộng trực tiếp hai SE!']],
        hint: 'SE = √(s₁²/n₁ + s₂²/n₂). Lưu ý đề cho độ lệch chuẩn s₁, s₂ nên nhớ bình phương lên thành s₁², s₂².',
        why: `SE = √(${d.s1}²/${d.n1} + ${d.s2}²/${d.n2}) = √${((d.s1 * d.s1) / d.n1 + (d.s2 * d.s2) / d.n2).toFixed(2).replace('.', ',')} ≈ ${ans.toFixed(4).replace('.', ',')} MPa.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao khi lấy hiệu của hai trung bình mẫu độc lập (X̄_A − X̄_B), độ bất định (phương sai) lại CỘNG thêm chứ không trừ bớt đi?',
      criteria: [
        'Mỗi trung bình mẫu đều mang một nguồn sai số ngẫu nhiên riêng, không biết trước lần này lệch dương hay lệch âm.',
        'Vì hai mẫu độc lập, trường hợp A lệch cao đồng thời B lệch thấp sẽ làm hiệu bị kéo giãn rộng hơn cả từng mẫu lẻ.',
        'Về đại số, hệ số −1 của B khi đưa vào phương sai được bình phương thành (−1)² = +1 nên Var(X̄_A − X̄_B) = Var(X̄_A) + Var(X̄_B).'
      ],
      sample: 'Vì A và B lấy mẫu độc lập nên sai số ngẫu nhiên của B không hề biết để đi cùng chiều triệt tiêu giúp A — trái lại, khi A tình cờ lệch lên còn B tình cờ lệch xuống thì khoảng cách hiệu càng bị kéo rộng ra. Về mặt toán học, hệ số (−1) trước X̄_B khi bình phương trở thành (−1)² = +1, nên hai phương sai luôn cộng gộp vào nhau.'
    }
  },

  '5.5': {
    title: 'Thống kê Khi-bình phương (χ²): ràng buộc tuyến tính & bậc tự do df',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 10, estMean: true },  // df = 9
          { n: 15, estMean: true },  // df = 14
          { n: 12, estMean: false }, // df = 12 (known mu)
          { n: 20, estMean: true }   // df = 19
        ], seed);
        const ans = d.estMean ? d.n - 1 : d.n;
        return {
          story: `Rút mẫu ngẫu nhiên độc lập gồm n = ${d.n} quan sát từ phân phối chuẩn N(μ, σ²). Ta lập thống kê tổng bình phương chuẩn hóa bằng cách ${d.estMean ? 'thay tâm bằng TRUNG BÌNH MẪU X̄ vừa ước lượng từ chính n quan sát đó: Σ((Xᵢ − X̄)/σ)²' : 'đối chiếu trực tiếp với TÂM TỔNG THỂ μ₀ ĐÃ BIẾT TRƯỚC: Σ((Xᵢ − μ₀)/σ)²'}.`,
          buildAsk: 'Chọn đúng các điều kiện và cơ chế xác định bậc tự do df:',
          pieces: [
            ['normIndep', 'Các quan sát X₁, …, Xₙ phải độc lập và có phân phối Chuẩn'],
            ['constraintRule', d.estMean ? 'Ước lượng X̄ áp đặt 1 ràng buộc tuyến tính Σ(Xᵢ − X̄) = 0 nên mất 1 bậc tự do (df = n − 1)' : 'Tâm μ₀ đã biết cố định từ ngoài mẫu, không có ràng buộc tổng độ lệch bằng 0 nên giữ đủ n bậc tự do (df = n)'],
            ['alwaysN', 'Mọi tổng có n số hạng bình phương đều luôn có bậc tự do bằng n'],
            ['alwaysNminus2', 'Ước lượng trung bình làm mất 2 bậc tự do (df = n − 2)']
          ],
          needPieces: ['normIndep', 'constraintRule'],
          calcAsk: 'Bậc tự do df ( đồng thời là kỳ vọng lý thuyết E[χ²] của thống kê này ) bằng bao nhiêu?',
          answer: ans, tol: 1e-6, pct: false, unit: 'df',
          wrongs: [
            [d.estMean ? d.n : d.n - 1, 'df_constraint_confusion', d.estMean ? 'Khi đã dùng X̄ từ mẫu thì độ lệch thứ n bị khóa cứng bởi n − 1 độ lệch đầu (Σ(Xᵢ − X̄) = 0), nên df = n − 1!' : 'Khi tâm μ₀ đã biết sẵn từ ngoài mẫu thì cả n độ lệch đều tự do, không trừ 1!']
          ],
          hint: 'Bậc tự do = số quan sát độc lập n trừ đi số tham số trung bình phải ước lượng từ chính mẫu đó.',
          why: `${d.estMean ? `Ước lượng 1 tham số trung bình bằng X̄ mất 1 bậc tự do → df = ${d.n} − 1 = ${ans}` : `Không ước lượng tham số nào từ mẫu → df = ${ans}`}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Bỏ qua ràng buộc ước lượng trung bình (lấy df = n thay vì n − 1)',
        problem: 'Mẫu chuẩn độc lập cỡ n = 16 có phương sai mẫu hiệu chỉnh s² = 18 và phương sai tổng thể giả thuyết σ² = 15. Tính bậc tự do của thống kê χ² = (n − 1)s² / σ².',
        steps: [
          'Bước 1: Mẫu có n = 16 quan sát chuẩn độc lập.',
          'Bước 2: Vì tổng Σ(Xᵢ − X̄)² cộng qua đủ 16 chỉ số i = 1..16 nên có 16 biến tự do.',
          'Bước 3: Tra bảng phân phối χ² với bậc tự do df = 16.'
        ],
        badStep: 1,
        violations: [
          'Quên rằng 16 độ lệch (Xᵢ − X̄) bị trói bởi đẳng thức Σ(Xᵢ − X̄) = 0: biết 15 độ lệch đầu tự động suy ra độ lệch thứ 16, chỉ còn df = 15',
          'Lẽ ra phải trừ cả trung bình lẫn phương sai nên df = 16 − 2 = 14',
          'Phải chia n = 16 cho 2 còn df = 8'
        ],
        fixAsk: 'Bậc tự do đúng df của thống kê (n − 1)s² / σ² với n = 16 là bao nhiêu?',
        fixAnswer: 15, tol: 1e-6, pct: false, errorCode: 'df_forgot_estimated_mean',
        explain: 'Thay μ bằng X̄ làm mất đúng 1 bậc tự do → df = 16 − 1 = 15.'
      },
      {
        title: 'Tình huống B · Dùng mẫu số n của phương sai mô tả trong công thức (n − 1)s² / σ²',
        problem: 'Với mẫu chuẩn n = 10 quan sát, tổng bình phương độ lệch quanh trung bình mẫu là Σ(xᵢ − x̄)² = 90, và biết σ² = 9. Một bạn tính giá trị thống kê χ² như sau:',
        steps: [
          'Bước 1: Tính phương sai mô tả v = 90 / 10 = 9.',
          'Bước 2: Thay v = 9 vào vị trí s² trong công thức (n − 1)·s² / σ² = 9 × 9 / 9.',
          'Bước 3: Ra giá trị χ² = 9 (thay vì 90 / 9 = 10).'
        ],
        badStep: 1,
        violations: [
          'Trong (n − 1)s²/σ², s² là phương sai mẫu chia cho (n − 1) nên (n − 1)s² chính là Σ(xᵢ − x̄)² = 90; thay v = Σ/n vào làm nhân nhầm hệ số (n − 1)/n',
          'Lẽ ra phải chia 90 cho σ = 3 thay vì σ² = 9',
          'Giá trị thống kê χ² có thể nhận số âm'
        ],
        fixAsk: 'Với n = 10, Σ(xᵢ − x̄)² = 90 và σ² = 9, giá trị đúng của thống kê χ² = Σ(xᵢ − x̄)² / σ² là bao nhiêu?',
        fixAnswer: 10, tol: 0.001, pct: false, errorCode: 'wrong_variance_denom',
        explain: '(n − 1)s² = Σ(xᵢ − x̄)² = 90 → χ² = 90 / 9 = 10.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { n: 11, s2: 12, sig2: 10 }, // 10 * 12 / 10 = 12
        { n: 16, s2: 8, sig2: 6 },   // 15 * 8 / 6 = 20
        { n: 21, s2: 9, sig2: 12 },  // 20 * 9 / 12 = 15
        { n: 13, s2: 15, sig2: 9 }   // 12 * 15 / 9 = 20
      ], seed);
      const ans = ((d.n - 1) * d.s2) / d.sig2;
      return {
        story: `Bối cảnh mới (Độ đồng đều cảm biến áp suất): Kiểm định độ ổn định trên n = ${d.n} cảm biến chuẩn độc lập thu được phương sai mẫu hiệu chỉnh s² = ${d.s2} (kPa)². Mức phương sai thiết kế chuẩn là σ²₀ = ${d.sig2} (kPa)².`,
        ask: 'Tính giá trị thống kê kiểm định χ² = (n − 1)·s² / σ²₀:',
        answer: ans, tol: 0.01, pct: false, errorCode: 'df_forgot_estimated_mean',
        wrongs: [[(d.n * d.s2) / d.sig2, 'df_forgot_estimated_mean', 'Tử số phải nhân (n − 1) với s², không nhân n!']],
        hint: `Nhân bậc tự do (n − 1) = ${d.n - 1} với s² rồi chia cho σ²₀.`,
        why: `χ² = (${d.n} − 1) × ${d.s2} / ${d.sig2} = ${ans} (với df = ${d.n - 1} bậc tự do).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu bằng ví dụ đời thường: “bậc tự do df = n − 1” nghĩa là gì khi trung bình mẫu x̄ đã được chốt, và vì sao thống kê phương sai mẫu lại cần giả định tổng thể gần Chuẩn nhạy hơn nhiều so với trung bình mẫu?',
      criteria: [
        'Ví dụ trực quan: nếu 3 số phải có trung bình bằng 10 (tổng bằng 30), ta chỉ được chọn tự do 2 số đầu, số thứ 3 bị ép cứng để bù đủ tổng 30 → df = 3 − 1 = 2.',
        'Giải thích vì Σ(xᵢ − x̄) luôn bằng 0 nên mất 1 chiều tự do so với khi biết sẵn μ thật.',
        'Phương sai bình phương các độ lệch nên rất nhạy với đuôi dày/ngoại lệ nếu phân phối gốc không Chuẩn.'
      ],
      sample: 'Hãy tưởng tượng bạn chọn 3 con số sao cho trung bình của chúng bằng 10 (tức tổng bằng 30): bạn chỉ được tự do chọn 2 số đầu (ví dụ 8 và 15), còn số thứ 3 lập tức bị khóa cứng là 7 để tổng độ lệch bằng 0 — đó là lý do chỉ còn n − 1 bậc tự do. Khác với trung bình mẫu được CLT đỡ lưng, thống kê χ² cho phương sai lấy bình phương độ lệch nên rất nhạy với điểm ngoại lệ ở hai đuôi nếu tổng thể gốc lệch xa phân phối Chuẩn.'
    }
  },

  /* ==================== CHƯƠNG 6 ==================== */
  '6.1': {
    title: 'Phân biệt Tham số tổng thể, Thống kê mẫu và Con số ước lượng điểm',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 25, xbar: 480, s: 30 }, // SE = 6
          { n: 16, xbar: 250, s: 12 }, // SE = 3
          { n: 36, xbar: 120, s: 18 }, // SE = 3
          { n: 100, xbar: 75, s: 20 }  // SE = 2
        ], seed);
        const se = d.s / Math.sqrt(d.n);
        return {
          story: `Để tìm thời lượng pin trung bình chưa biết μ của toàn bộ lô sản xuất hàng vạn chiếc, kỹ sư rút ngẫu nhiên n = ${d.n} chiếc, dùng công thức trung bình mẫu X̄ = (X₁ + … + Xₙ)/n và sau khi đo xong tính ra con số x̄ = ${d.xbar} phút (độ lệch chuẩn mẫu s = ${d.s} phút).`,
          buildAsk: 'Gán đúng vai trò cho ba khái niệm cốt lõi của ước lượng điểm:',
          pieces: [
            ['paramFixed', 'μ là THAM SỐ tổng thể: hằng số cố định nhưng chưa biết của toàn bộ lô'],
            ['statRandom', 'Công thức X̄ trước khi đo là THỐNG KÊ (biến ngẫu nhiên thay đổi tùy theo mẫu rút được)'],
            ['estRealized', `Con số ${d.xbar} phút sau khi đo là GIÁ TRỊ ƯỚC LƯỢNG ĐIỂM cụ thể của đợt lấy mẫu này (đi kèm sai số chuẩn ước lượng s/√n)`],
            ['nextItemExact', `Chiếc pin thứ ${d.n + 1} lấy ra tiếp theo chắc chắn chạy đúng ${d.xbar} phút không lệch phút nào`]
          ],
          needPieces: ['paramFixed', 'statRandom', 'estRealized'],
          calcAsk: `Sai số chuẩn ước lượng của X̄ (tức s / √n) trên mẫu n = ${d.n} chiếc này bằng bao nhiêu phút?`,
          answer: se, tol: 0.01, pct: false, unit: 'phút',
          wrongs: [
            [d.s, 'sd_instead_of_se', `s = ${d.s} phút là độ dao động của từng chiếc pin lẻ, chưa chia cho √${d.n} để ra sai số chuẩn của trung bình mẫu!`],
            [d.xbar, 'estimate_as_se', `${d.xbar} là giá trị ước lượng điểm x̄, không phải sai số chuẩn.`]
          ],
          hint: 'Sai số chuẩn ước lượng của trung bình mẫu là SE = s / √n.',
          why: `Ước lượng điểm x̄ = ${d.xbar} phút có sai số chuẩn ước lượng SE = ${d.s} / √${d.n} = ${se} phút.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Coi ước lượng điểm trung bình là giá trị chắc chắn của lần đo tiếp theo',
        problem: 'Đo thử n = 20 cuộn cáp cho độ bền kéo trung bình x̄ = 850 N và độ lệch chuẩn mẫu s = 40 N. Kỹ sư viết cam kết: “Cuộn cáp thứ 21 xuất kho ngày mai chắc chắn có độ bền đúng bằng 850 N”.',
        steps: [
          'Bước 1: Trung bình mẫu không chệch E[X̄] = μ, và mẫu vừa đo cho x̄ = 850 N.',
          'Bước 2: Vì X̄ là ước lượng không chệch tốt nhất nên mọi quan sát mới đều bằng đúng 850 N.',
          'Bước 3: Cam kết cuộn thứ 21 đạt chính xác 850 N.'
        ],
        badStep: 1,
        violations: [
          'Nhầm ước lượng cho tâm tổng thể μ với giá trị của một cá thể đơn lẻ mới X₂₁ (bản thân x̄ đã có sai số lấy mẫu SE = 40/√20, còn cá thể mới dao động thêm với độ lệch chuẩn s ≈ 40 N)',
          'Cuộn thứ 21 phải có độ bền bằng 850 / 20 = 42,5 N',
          'Chỉ khi n = 30 thì cuộn thứ 31 mới chắc chắn bằng đúng x̄'
        ],
        fixAsk: 'Tính sai số chuẩn ước lượng SE = s / √n của trung bình mẫu x̄ = 850 N trên (đơn vị N, dung sai ±0,05):',
        fixAnswer: 40 / Math.sqrt(20), tol: 0.05, pct: false, unit: 'N', errorCode: 'point_estimate_as_certain_individual',
        explain: 'Ngay cả trung bình mẫu x̄ = 850 N cũng có độ bất định SE = 40/√20 ≈ 8,94 N quanh μ, còn một cuộn cáp lẻ mới còn dao động rộng quanh μ với s ≈ 40 N!'
      },
      {
        title: 'Tình huống B · Gọi tỷ lệ mẫu p̂ = 17/20 = 85% là tham số bất biến của toàn tổng thể',
        problem: 'Khảo sát ngẫu nhiên 20 sinh viên thấy 17 bạn đạt chuẩn đầu ra (17/20 = 85%). Báo cáo viết: “Tham số tổng thể p của toàn khóa chắc chắn bằng đúng 0,85 không có sai số”.',
        steps: [
          'Bước 1: Tỷ lệ trong mẫu 20 bạn là 17 / 20 = 0,85.',
          'Bước 2: Gán thẳng tham số tổng thể p = 0,85.',
          'Bước 3: Kết luận nếu lấy một mẫu 20 sinh viên khác cũng sẽ ra đúng 17 bạn.'
        ],
        badStep: 1,
        violations: [
          'Đồng nhất giá trị thống kê mẫu p̂ = 0,85 (thay đổi theo từng mẫu 20 người) với tham số tổng thể chưa biết p',
          'Tính sai 17 / 20 = 85%',
          'Tỷ lệ mẫu không phải là ước lượng không chệch của p'
        ],
        fixAsk: 'Tính sai số chuẩn ước lượng SE(p̂) = √[p̂(1 − p̂)/n] với p̂ = 0,85 và n = 20 (dung sai ±0,002):',
        fixAnswer: Math.sqrt((0.85 * 0.15) / 20), tol: 0.002, pct: false, errorCode: 'statistic_confused_with_parameter',
        explain: '0,85 là ước lượng điểm p̂ từ một mẫu nhỏ n = 20, mang sai số chuẩn khá lớn SE = √(0,85×0,15/20) ≈ 0,0798 (≈ 8 điểm phần trăm).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { n: 400, x: 80 },  // p_hat = 0.20, SE = sqrt(0.16/400) = 0.02
        { n: 100, x: 36 },  // p_hat = 0.36, SE = 0.048
        { n: 225, x: 45 },  // p_hat = 0.20, SE = 0.4/15 = 0.02667
        { n: 256, x: 64 }   // p_hat = 0.25, SE = sqrt(3/16 / 256) = 0.02706
      ], seed);
      const ph = d.x / d.n;
      const se = Math.sqrt((ph * (1 - ph)) / d.n);
      return {
        story: `Bối cảnh mới (Kiểm tra mẫu linh kiện quang): Rút ngẫu nhiên độc lập n = ${d.n} linh kiện từ dây chuyền lớn thấy có ${d.x} linh kiện cần hiệu chỉnh lại (ước lượng điểm p̂ = ${(ph * 100).toFixed(0)}%).`,
        ask: 'Tính sai số chuẩn ước lượng SE(p̂) = √[p̂(1 − p̂) / n] của ước lượng điểm này (nhập số thập phân, dung sai ±0,001):',
        answer: se, tol: 0.001, pct: false, errorCode: 'statistic_confused_with_parameter',
        wrongs: [[ph, 'estimate_as_se', 'Đó là ước lượng điểm p̂, đề hỏi sai số chuẩn SE(p̂)!']],
        hint: `Thay p̂ = ${ph} và n = ${d.n} vào √[p̂(1 − p̂)/n].`,
        why: `SE(p̂) = √(${ph} × ${(1 - ph).toFixed(2).replace('.', ',')} / ${d.n}) ≈ ${se.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: trong một nghiên cứu thực tế, đại lượng nào là cố định nhưng ta không nhìn thấy được, còn đại lượng nào ta tính ra được nhưng lại nhảy múa nếu lấy lại mẫu khác?',
      criteria: [
        'Tham số tổng thể (μ, p) là con số cố định của cả tổng thể tại thời điểm xét nhưng ta không biết.',
        'Thống kê mẫu (X̄, p̂) tính được từ mẫu cụ thể nhưng là biến ngẫu nhiên: rút mẫu khác sẽ ra con số ước lượng hơi khác.',
        'Vì ước lượng điểm một mình không cho biết lệch bao xa nên luôn phải báo cáo kèm SE hoặc khoảng tin cậy.'
      ],
      sample: 'Tham số tổng thể (như trung bình thật μ của cả kho hàng) là một hằng số cố định nhưng bị che khuất vì ta không đo hết toàn kho. Ngược lại, con số trung bình mẫu x̄ ta tính được từ vài chục sản phẩm là giá trị của một biến ngẫu nhiên — hễ rút sang nhóm mẫu khác là nó dịch chuyển nhẹ, nên ước lượng điểm luôn phải đi kèm sai số chuẩn SE để biết biên độ bất định.'
    }
  },

  '6.2': {
    title: 'Khoảng tin cậy t cho trung bình (K3: 16 gói cà phê) & diễn giải độ phủ đúng chuẩn',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // Seed 0 bảo toàn mẫu K3: n=16, xbar=250.5, s=4, df=15, t*=2.13145 -> cận trên 252.63145
          { n: 16, xbar: 250.5, s: 4, tStar: 2.13145, level: 95 },
          { n: 16, xbar: 250.5, s: 4, tStar: 2.94671, level: 99 },
          { n: 25, xbar: 500.0, s: 10, tStar: 2.06390, level: 95 },
          { n: 9, xbar: 100.0, s: 6, tStar: 2.30600, level: 95 }
        ], seed);
        const se = d.s / Math.sqrt(d.n);
        const hi = d.xbar + d.tStar * se;
        return {
          story: `Kiểm tra ngẫu nhiên độc lập n = ${d.n} gói sản phẩm từ tổng thể gần chuẩn (chưa biết σ tổng thể) thu được x̄ = ${d.xbar} g và độ lệch chuẩn mẫu s = ${d.s} g. Tra phân phối Student với df = ${d.n - 1} ở mức tin cậy ${d.level}% hai phía được t* = ${d.tStar}.`,
          buildAsk: `Chọn đúng cấu trúc và cách giải nghĩa khoảng tin cậy ${d.level}% cho trung bình tổng thể μ:`,
          pieces: [
            ['useTDist', `Chưa biết σ tổng thể nên dùng phân phối t với df = n − 1 = ${d.n - 1} và SE = s / √n = ${se} g`],
            ['interpMethod', `Nếu lặp lại quy trình lấy mẫu rất nhiều lần, khoảng ${d.level}% số khoảng lập ra sẽ phủ đúng hằng số μ`],
            ['interpIndiv', `Hiểu thành ${d.level}% các gói sản phẩm riêng lẻ trong kho có khối lượng nằm trong khoảng này`],
            ['exact100', `Bắt buộc cứ lấy đúng 100 mẫu thì phải có chính xác không sai một khoảng nào là ${d.level} khoảng chứa μ`]
          ],
          needPieces: ['useTDist', 'interpMethod'],
          calcAsk: `Tính CẬN TRÊN (x̄ + t* · s/√n) của khoảng tin cậy ${d.level}% này (đơn vị g, dung sai ±0,005):`,
          answer: hi, tol: 0.005, pct: false, unit: 'g',
          wrongs: [
            [d.xbar + 1.96 * se, 'z_instead_of_t', `Bạn đã dùng z* = 1,96 thay vì t* = ${d.tStar} (với df = ${d.n - 1} chưa biết σ) làm khoảng bị hẹp giả tạo!`],
            [d.xbar + d.tStar * d.s, 'forgot_sqrt_n', `Bạn nhân t* với s = ${d.s} mà quên chia cho √${d.n}!`]
          ],
          hint: `Tính SE = ${d.s} / √${d.n} = ${se} g, rồi cộng t* × SE vào x̄ = ${d.xbar} g.`,
          why: `SE = ${se} g → khoảng ${d.level}% là [${(d.xbar - d.tStar * se).toFixed(3).replace('.', ',')}; ${hi.toFixed(3).replace('.', ',')}] g.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nói “95% số gói cà phê riêng lẻ nằm trong khoảng tin cậy”',
        problem: 'Từ mẫu n = 16 gói cà phê (x̄ = 250,5 g, s = 4 g, df = 15, t* = 2,13145), khoảng tin cậy 95% cho khối lượng trung bình μ là [248,369; 252,631] g. Một bản báo cáo kết luận: “95% các gói cà phê xuất xưởng nặng từ 248,37 g đến 252,63 g”.',
        steps: [
          'Bước 1: Tính SE = 4 / √16 = 1 g và biên sai số ME = 2,13145 × 1 ≈ 2,131 g.',
          'Bước 2: Lập khoảng [248,369; 252,631] g ở độ tin cậy 95%.',
          'Bước 3: Diễn giải rằng 95% các gói cà phê riêng lẻ trên dây chuyền nằm trong [248,369; 252,631] g.'
        ],
        badStep: 2,
        violations: [
          'Khoảng tin cậy ước lượng VỊ TRÍ TÂM TRUNG BÌNH μ của tổng thể (SE = 1 g), không phải dải phân bố của từng gói lẻ (từng gói dao động với s = 4 g nên 95% gói lẻ trải rộng khoảng ±8 g!)',
          'Tính sai SE = 4 / 16 = 0,25 g',
          'Khoảng 99% trên cùng mẫu sẽ hẹp hơn khoảng 95% này'
        ],
        fixAsk: 'Mẫu 16 gói có x̄ = 250,5 g, s = 4 g nên SE = 1 g. Nếu nâng độ tin cậy lên 99% (t* = 2,94671) thì bán kính sai số ME = t* × SE tăng lên bằng bao nhiêu g? (Dung sai ±0,005):',
        fixAnswer: 2.94671, tol: 0.005, pct: false, unit: 'g', errorCode: 'ci_as_individual_coverage',
        explain: 'Ở mức 99% trên cùng mẫu (SE = 1 g), bán kính mở rộng lên 2,947 g → [247,553; 253,447] g: muốn tin cậy cao hơn trên cùng lượng dữ liệu thì khoảng phải rộng hơn.'
      },
      {
        title: 'Tình huống B · Gán xác suất ngẫu nhiên 95% cho hằng số μ sau khi đã chốt khoảng số',
        problem: 'Sau khi tính ra hai con số cụ thể [248,37; 252,63] g, sinh viên viết: “Tham số trung bình thật μ là biến ngẫu nhiên có 95% thời gian nhảy vào trong đoạn [248,37; 252,63] và 5% thời gian nhảy ra ngoài”.',
        steps: [
          'Bước 1: Khoảng vừa tìm được là [248,37; 252,63] g với mức tin cậy 95%.',
          'Bước 2: Coi hai đầu mút 248,37 và 252,63 là cố định còn tham số μ dao động ngẫu nhiên.',
          'Bước 3: Kết luận μ rơi vào đoạn này trong 95% các ngày.'
        ],
        badStep: 1,
        violations: [
          'Trong thống kê tần suất, tham số μ là hằng số cố định (đoạn cụ thể này hoặc đã chứa μ, hoặc không); thứ ngẫu nhiên là hai đầu mút X̄ ± t*·SE thay đổi qua các lần lấy mẫu',
          'Tham số μ luôn bằng đúng tâm 250,5 g của mẫu',
          'Bắt buộc trong 100 mẫu thực nghiệm bất kỳ phải có đúng 95 mẫu chứa μ không lệch mẫu nào'
        ],
        fixAsk: 'Chọn phát biểu diễn giải chuẩn xác về độ tin cậy 95%:',
        fixOptions: [
          ['95% là tỷ lệ dài hạn các khoảng ngẫu nhiên X̄ ± t*·SE phủ trúng hằng số μ cố định khi lặp lại quy trình lấy mẫu', true],
          ['Tham số μ dao động ngẫu nhiên và nằm trong đoạn [248,37; 252,63] 95% thời gian', false],
          ['95% trung bình mẫu của các lần lấy mẫu sau chắc chắn rơi vào [248,37; 252,63]', false]
        ],
        errorCode: 'random_parameter_fallacy',
        explain: 'μ đứng yên còn chiếc vòng [X̄ − ME; X̄ + ME] được ném ngẫu nhiên theo mẫu: 95% là tỷ lệ ném trúng dài hạn của phương pháp.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { n: 25, xbar: 420, s: 15, t: 2.0639 }, // SE=3, lo = 420 - 6.1917 = 413.8083
        { n: 16, xbar: 300, s: 8, t: 2.13145 }, // SE=2, lo = 300 - 4.2629 = 295.7371
        { n: 36, xbar: 150, s: 12, t: 2.0301 }, // SE=2, lo = 150 - 4.0602 = 145.9398
        { n: 9, xbar: 80, s: 9, t: 2.3060 }     // SE=3, lo = 80 - 6.918 = 73.082
      ], seed);
      const ans = d.xbar - d.t * (d.s / Math.sqrt(d.n));
      return {
        story: `Bối cảnh mới (Độ bền thanh thép): Kiểm định n = ${d.n} thanh thép độc lập (giả định tổng thể gần chuẩn) cho độ bền trung bình mẫu x̄ = ${d.xbar} MPa, độ lệch chuẩn mẫu s = ${d.s} MPa. Với df = ${d.n - 1}, hệ số t* ở mức 95% hai phía là ${d.t}.`,
        ask: 'Tính CẬN DƯỚI của khoảng tin cậy 95% cho độ bền trung bình tổng thể μ (đơn vị MPa, dung sai ±0,01):',
        answer: ans, tol: 0.01, pct: false, unit: 'MPa', errorCode: 'z_instead_of_t',
        wrongs: [[d.xbar + d.t * (d.s / Math.sqrt(d.n)), 'upper_instead_of_lower', 'Đó là cận trên (x̄ + t*·SE), đề hỏi CẬN DƯỚI (x̄ − t*·SE)!']],
        hint: 'Cận dưới = x̄ − t* × (s / √n).',
        why: `SE = ${d.s / Math.sqrt(d.n)} MPa → cận dưới = ${d.xbar} − ${d.t}×${d.s / Math.sqrt(d.n)} ≈ ${ans.toFixed(3).replace('.', ',')} MPa.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao khi chưa biết σ phải dùng hệ số t* lớn hơn 1,96, và vì sao muốn tăng độ tin cậy từ 95% lên 99% trên cùng một mẫu thì khoảng ước lượng bắt buộc phải rộng ra?',
      criteria: [
        'Thay σ chưa biết bằng s từ mẫu nhỏ làm tăng thêm một nguồn bất định, khiến phân phối t có đuôi dày hơn chuẩn tắc (t* > 1,96).',
        'Trên cùng một mẫu cố định (SE không đổi), muốn xác suất phủ trúng μ cao hơn (99% thay vì 95%) thì “lưới vợt” bắt buộc phải mở rộng hơn.',
        'Muốn vừa tin cậy cao vừa hẹp chỉ có cách thu thập cỡ mẫu n lớn hơn.'
      ],
      sample: 'Khi cỡ mẫu nhỏ và chưa biết σ thật, việc phải ước lượng thêm s từ mẫu tạo thêm độ bất định làm đuôi phân phối t dày hơn chuẩn tắc, nên t* phải lớn hơn 1,96 để bù lại. Cũng giống như dùng vợt bắt một điểm cố định: trên cùng lượng thông tin mẫu, muốn tỷ lệ chụp trúng nâng từ 95% lên 99% thì miệng vợt (độ rộng khoảng tin cậy) bắt buộc phải mở rộng hơn.'
    }
  },

  '6.3': {
    title: 'Khoảng tin cậy cho tỷ lệ: kiểm điều kiện cỡ mẫu & giới hạn xấp xỉ gần biên 0 hoặc 1',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 100, ph: 0.40, z: 1.96 }, // SE = 0.0489898, ME = 0.09602
          { n: 400, ph: 0.40, z: 1.96 }, // SE = 0.0244949, ME = 0.04801 (n gấp 4 -> ME giảm nửa)
          { n: 200, ph: 0.20, z: 1.96 }, // SE = 0.0282843, ME = 0.05544
          { n: 250, ph: 0.30, z: 1.96 }  // SE = 0.0289828, ME = 0.05681
        ], seed);
        const se = Math.sqrt((d.ph * (1 - d.ph)) / d.n);
        const me = d.z * se;
        return {
          story: `Khảo sát ngẫu nhiên độc lập n = ${d.n} người dùng thu được tỷ lệ hài lòng mẫu p̂ = ${d.ph.toFixed(2).replace('.', ',')} (số thành công n·p̂ = ${Math.round(d.n * d.ph)}, số thất bại n(1 − p̂) = ${Math.round(d.n * (1 - d.ph))}). Xét khoảng tin cậy chuẩn (Wald) 95% với z* = ${d.z}.`,
          buildAsk: 'Chọn đúng các bước kiểm tra điều kiện và tính bán kính sai số ME của tỷ lệ:',
          pieces: [
            ['check10', 'Kiểm tra cả số thành công n·p̂ lẫn số thất bại n(1 − p̂) đều đủ lớn (≥ 5) trước khi dùng xấp xỉ chuẩn Wald'],
            ['seFormula', 'Tính SE(p̂) = √[p̂(1 − p̂) / n] và bán kính sai số ME = z* · SE(p̂)'],
            ['wilsonNote', 'Nếu x gần 0 hoặc gần n (như x = 0 trên mẫu nhỏ), phải chuyển sang khoảng Wilson/chính xác thay vì Wald'],
            ['ignoreFailCount', 'Chỉ cần tổng cỡ mẫu n ≥ 30 là dùng được Wald ngay cả khi số ca lỗi x = 0']
          ],
          needPieces: ['check10', 'seFormula', 'wilsonNote'],
          calcAsk: `Bán kính sai số ME = 1,96 · √[p̂(1 − p̂)/n] ở mẫu n = ${d.n}, p̂ = ${d.ph} bằng bao nhiêu? (Nhập số thập phân, dung sai ±0,001):`,
          answer: me, tol: 0.001, pct: false,
          wrongs: [
            [se, 'forgot_z_multiplier', `Đó mới là SE ≈ ${se.toFixed(4).replace('.', ',')}, bạn chưa nhân với z* = 1,96 để ra bán kính sai số ME!`],
            [1.96 * ((d.ph * (1 - d.ph)) / d.n), 'forgot_sqrt', 'Bạn quên lấy căn bậc hai khi tính SE(p̂)!']
          ],
          hint: `Tính SE = √(${d.ph} × ${(1 - d.ph).toFixed(2).replace('.', ',')} / ${d.n}) rồi nhân với 1,96.`,
          why: `Cả n·p̂ và n(1−p̂) đều ≥ 5 → SE ≈ ${se.toFixed(4).replace('.', ',')}, bán kính sai số 95% ME ≈ ${me.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Bỏ qua số thành công bằng 0 (áp Wald cho KTC [0; 0])',
        problem: 'Thử nghiệm n = 10 sản phẩm mới thấy x = 0 sản phẩm hỏng (p̂ = 0). Một bạn thay vào công thức Wald p̂ ± 1,96√[p̂(1−p̂)/n] = 0 ± 0 và báo cáo: “Ở độ tin cậy 95%, tỷ lệ hỏng của cả dây chuyền chắc chắn nằm trong [0%; 0%], tức tuyệt đối bằng 0”.',
        steps: [
          'Bước 1: Từ x = 0, n = 10 tính được p̂ = 0.',
          'Bước 2: Thay vào SE_Wald = √(0 × 1 / 10) = 0 → KTC 95% là [0; 0].',
          'Bước 3: Kết luận tỷ lệ hỏng tổng thể chắc chắn bằng 0%.'
        ],
        badStep: 1,
        violations: [
          'Vi phạm điều kiện xấp xỉ chuẩn n·p̂ ≥ 5 (ở đây x = 0 < 5 làm SE_Wald suy biến giả tạo về 0; với khoảng Wilson 95% với z = 1,96, cận trên vẫn lên tới z²/(n + z²) ≈ 27,75%!)',
          'Lẽ ra với x = 0 thì p̂ phải bằng 0,5',
          'Chỉ cần nâng z* từ 1,96 lên 2,576 trong công thức Wald là khoảng không còn bằng 0'
        ],
        fixAsk: 'Theo công thức Wilson tại x = 0, n = 10, z = 1,96, cận trên 95% bằng z² / (n + z²) = 3,8416 / 13,8416 là bao nhiêu? (Thập phân hoặc %, dung sai ±0,002):',
        fixAnswer: 3.8416 / 13.8416, tol: 0.002, pct: true, errorCode: 'wald_zero_count_collapse',
        explain: '10 lần thử chưa gặp lỗi không hề chứng minh lỗi = 0%: khoảng Wilson 95% là [0; 0,2775], tức tỷ lệ lỗi thật vẫn có thể tới gần 27,8%!'
      },
      {
        title: 'Tình huống B · Tăng n gấp 4 lần nhưng tưởng độ rộng khoảng giảm 4 lần',
        problem: 'Ở n = 100 và p̂ = 0,40, sai số chuẩn là SE₁ ≈ 0,0490. Khi tăng cỡ mẫu gấp 4 lần lên n = 400 và vẫn thu được p̂ = 0,40, sinh viên chia SE cho 4 được 0,01225.',
        steps: [
          'Bước 1: Giữ nguyên p̂ = 0,40, cỡ mẫu n tăng từ 100 lên 400 (gấp 4 lần).',
          'Bước 2: Chia sai số chuẩn cho 4: SE₂ = 0,0490 / 4 = 0,01225.',
          'Bước 3: Kết luận độ rộng KTC 95% giảm đi 4 lần.'
        ],
        badStep: 1,
        violations: [
          'n nằm dưới dấu căn bậc hai nên tăng n gấp 4 lần chỉ làm SE và độ rộng KTC giảm đi √4 = 2 lần',
          'Tăng n gấp 4 lần không làm giảm SE nếu p̂ giữ nguyên 0,40',
          'SE phải tăng gấp 2 lần khi n tăng 4 lần'
        ],
        fixAsk: 'Giá trị đúng của SE(p̂) tại n = 400, p̂ = 0,40 là bao nhiêu? (Dung sai ±0,0005):',
        fixAnswer: Math.sqrt(0.24 / 400), tol: 0.0005, pct: false, errorCode: 'forgot_sqrt_n',
        explain: 'SE₂ = √(0,40 × 0,60 / 400) = √0,0006 ≈ 0,0245 (giảm đúng một nửa so với 0,0490).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { n: 200, x: 50 },  // ph=0.25, hi = 0.25 + 1.96*sqrt(0.1875/200) = 0.31001
        { n: 400, x: 80 },  // ph=0.20, hi = 0.20 + 1.96*0.02 = 0.2392
        { n: 100, x: 30 },  // ph=0.30, hi = 0.30 + 1.96*0.045826 = 0.38982
        { n: 500, x: 100 }  // ph=0.20, hi = 0.20 + 1.96*0.0178885 = 0.23506
      ], seed);
      const ph = d.x / d.n;
      const hi = ph + 1.96 * Math.sqrt((ph * (1 - ph)) / d.n);
      return {
        story: `Bối cảnh mới (Tỷ lệ rời bỏ dịch vụ): Trong mẫu ngẫu nhiên n = ${d.n} thuê bao tháng qua có x = ${d.x} thuê bao hủy gia hạn (cả x và n − x đều ≥ 30). Dùng xấp xỉ chuẩn 95% (z* = 1,96).`,
        ask: 'Tính CẬN TRÊN của khoảng tin cậy 95% cho tỷ lệ hủy gia hạn p (nhập thập phân hoặc %, dung sai ±0,002):',
        answer: hi, tol: 0.002, pct: true, errorCode: 'forgot_z_multiplier',
        wrongs: [[ph - 1.96 * Math.sqrt((ph * (1 - ph)) / d.n), 'lower_instead_of_upper', 'Đó là cận dưới, đề hỏi cận trên!']],
        hint: 'Cận trên = p̂ + 1,96 × √[p̂(1 − p̂)/n].',
        why: `p̂ = ${ph.toFixed(2).replace('.', ',')} → cận trên 95% ≈ ${hi.toFixed(4).replace('.', ',')} (${(hi * 100).toFixed(2).replace('.', ',')}%).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao công thức KTC chuẩn p̂ ± z*√[p̂(1−p̂)/n] lại hỏng khi p̂ rất gần 0 hoặc 1 trên mẫu nhỏ, và khoảng Wilson khắc phục điều đó bằng ý tưởng gì?',
      criteria: [
        'Khi mẫu nhỏ và p̂ gần 0 hoặc 1, phân phối nhị thức rất lệch (không đối xứng như hình chuông) và SE_Wald tụt về 0 (thậm chí vượt ranh giới < 0 hoặc > 1).',
        'Điều kiện an toàn tối thiểu cho Wald là cả số thành công n·p̂ và số thất bại n(1 − p̂) đều đủ lớn (≥ 5).',
        'Khoảng Wilson giải bất phương trình từ SE dưới tham số p thay vì cắm cứng p̂ vào SE, nên luôn nằm trong [0; 1] và hợp lý ngay cả khi x = 0.'
      ],
      sample: 'Khi cỡ mẫu nhỏ mà số ca xảy ra bằng 0 (hoặc gần 0), phân phối thật bị dồn lệch sát vách 0 chứ không cân đối hình chuông, làm công thức Wald bị sập SE = 0 hoặc cho cận dưới âm vô nghĩa. Khoảng Wilson khắc phục bằng cách giữ tham số p trong mẫu số chuẩn hóa rồi giải ngược bất phương trình bậc hai, nhờ đó cận luôn nằm gọn trong [0; 1] ngay cả khi chưa gặp ca lỗi nào.'
    }
  },

  '6.4': {
    title: 'Khoảng tin cậy cho hiệu hai phương án: đảo chiều so sánh & mốc 0',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { loAB: 1.0, hiAB: 3.0 },   // B - A -> [-3.0, -1.0]
          { loAB: -1.5, hiAB: 4.5 },  // B - A -> [-4.5, 1.5]
          { loAB: 2.4, hiAB: 5.6 },   // B - A -> [-5.6, -2.4]
          { loAB: -4.0, hiAB: -0.8 }  // B - A -> [0.8, 4.0]
        ], seed);
        const newLo = -d.hiAB;
        return {
          story: `Khoảng tin cậy 95% cho hiệu hiệu năng theo chiều (Phương án A − Phương án B) đã tính được là [${d.loAB}; ${d.hiAB}] điểm. Nay hội đồng yêu cầu viết lại khoảng tin cậy 95% theo chiều ngược lại (Phương án B − Phương án A) = [Cận dưới mới; Cận trên mới] với Cận dưới ≤ Cận trên.`,
          buildAsk: 'Chọn các quy tắc bắt buộc khi đảo chiều khoảng tin cậy từ (A − B) sang (B − A):',
          pieces: [
            ['flipBothSigns', 'Đổi dấu cả hai đầu mút của khoảng cũ'],
            ['swapBounds', 'Đảo thứ tự hai cận để đảm bảo Cận dưới mới = −(Cận trên cũ) ≤ Cận trên mới = −(Cận dưới cũ)'],
            ['zeroRule', 'Kiểm tra khoảng có chứa số 0 hay không giữ nguyên kết luận về sự khác biệt có ý nghĩa thống kê ở cả hai chiều'],
            ['keepOrder', 'Chỉ thêm dấu trừ vào từng số mà giữ nguyên vị trí trái–phải [−cận dưới; −cận trên]']
          ],
          needPieces: ['flipBothSigns', 'swapBounds', 'zeroRule'],
          calcAsk: `Giá trị CẬN DƯỚI MỚI (số nhỏ hơn) của khoảng tin cậy 95% cho (B − A) là bao nhiêu?`,
          answer: newLo, tol: 1e-6, pct: false,
          wrongs: [
            [-d.loAB, 'forgot_bound_swap_on_negation', `Bạn đổi dấu −(${d.loAB}) = ${-d.loAB} nhưng quên đảo thứ tự bất đẳng thức: ${-d.hiAB} mới nhỏ hơn ${-d.loAB} nên ${-d.hiAB} là cận dưới!`],
            [d.loAB, 'forgot_sign_flip', 'Khi đảo từ A − B sang B − A thì dấu của hiệu đã đảo ngược.']
          ],
          hint: 'Từ lo ≤ A − B ≤ hi, nhân cả hai vế với (−1) làm đổi chiều bất đẳng thức: −hi ≤ B − A ≤ −lo.',
          why: `Nhân (−1) đổi chiều bất đẳng thức nên khoảng cho (B − A) là [${-d.hiAB}; ${-d.loAB}], cận dưới mới là ${newLo}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Đổi dấu nhưng không đảo thứ tự hai cận',
        problem: 'Khoảng tin cậy 95% cho μ_A − μ_B là [1; 3] ms. Khi viết lại cho μ_B − μ_A, sinh viên ghi khoảng là [−1; −3] ms với cận dưới −1 và cận trên −3.',
        steps: [
          'Bước 1: Hiệu mới là μ_B − μ_A = −(μ_A − μ_B).',
          'Bước 2: Đổi dấu hai đầu mút 1 và 3 thành −1 và −3.',
          'Bước 3: Viết khoảng tin cậy là [−1; −3] ms (cận dưới = −1).'
        ],
        badStep: 2,
        violations: [
          'Trong ký hiệu đoạn [a; b] bắt buộc a ≤ b: nhân (−1) đảo chiều bất đẳng thức 1 ≤ Δ ≤ 3 thành −3 ≤ −Δ ≤ −1 nên phải viết [−3; −1]',
          'Khi đảo chiều thì hai cận vẫn giữ nguyên dấu dương [1; 3]',
          'Khoảng mới phải là [−2; +2] để đối xứng quanh 0'
        ],
        fixAsk: 'Cận dưới đúng (đầu mút bên trái nhỏ hơn) của khoảng tin cậy cho μ_B − μ_A là bao nhiêu?',
        fixAnswer: -3, tol: 1e-6, pct: false, errorCode: 'forgot_bound_swap_on_negation',
        explain: '−3 < −1 nên đoạn đúng là [−3; −1] ms, có cận dưới bằng −3 ms và cận trên bằng −1 ms.'
      },
      {
        title: 'Tình huống B · Kết luận phương án B vượt trội chắc chắn khi khoảng chứa số 0',
        problem: 'Khoảng tin cậy 95% cho hiệu tỷ lệ chuyển đổi (p_B − p_A) là [−0,02; +0,06] (tức từ −2 đến +6 điểm phần trăm). Nhóm marketing kết luận: “Đã có bằng chứng thống kê ở mức 95% rằng B tốt hơn A vì cận trên lên tới +6%”.',
        steps: [
          'Bước 1: Trung tâm khoảng là +0,02 (> 0) và cận trên đạt +0,06.',
          'Bước 2: Phần dương của khoảng dài gấp 3 lần phần âm.',
          'Bước 3: Kết luận ở mức ý nghĩa 5% hai phía rằng B chắc chắn cao hơn A.'
        ],
        badStep: 2,
        violations: [
          'Khoảng [−0,02; +0,06] vẫn chứa giá trị 0 (và cả các giá trị âm như −1%), nên dữ liệu vẫn tương thích với khả năng hai phương án bằng nhau hoặc B kém hơn A ở mức 95%',
          'Khoảng chứa 0 chứng minh p_B chắc chắn bằng p_A',
          'Chỉ cần đổi sang chiều p_A − p_B thì khoảng sẽ không còn chứa 0'
        ],
        fixAsk: 'Chọn kết luận thống kê đúng cho khoảng tin cậy 95% [−0,02; +0,06]:',
        fixOptions: [
          ['Chưa đủ bằng chứng bác bỏ p_A = p_B ở mức 5% hai phía vì số 0 nằm trong khoảng tin cậy', true],
          ['B chắc chắn tốt hơn A vì tâm khoảng dương (+0,02)', false],
          ['Đã chứng minh chắc chắn p_A = p_B không chênh lệch gì', false]
        ],
        errorCode: 'ci_contains_zero_misread',
        explain: 'Mốc 0 nằm trong khoảng nghĩa là “chênh lệch bằng 0” vẫn là một giá trị hợp lý chưa thể bác bỏ ở mức 95%.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { dMean: -4.0, se: 1.5, z: 2.0 }, // [-7, -1], hi = -1
        { dMean: -5.0, se: 2.0, z: 1.96 },// [-8.92, -1.08], hi = -1.08
        { dMean: -3.0, se: 1.0, z: 1.96 },// [-4.96, -1.04], hi = -1.04
        { dMean: -6.0, se: 2.0, z: 1.96 } // [-9.92, -2.08], hi = -2.08
      ], seed);
      const hi = d.dMean + d.z * d.se;
      return {
        story: `Bối cảnh mới (Giảm thời gian tải trang): Thử nghiệm độc lập hai máy chủ cho hiệu thời gian tải (Máy mới − Máy cũ) ước lượng là ${d.dMean} ms (âm nghĩa là máy mới nhanh hơn) với sai số chuẩn SE = ${d.se} ms, hệ số tới hạn ${d.z}.`,
        ask: 'Tính CẬN TRÊN (số lớn hơn, gần 0 hơn) của khoảng tin cậy cho hiệu (Máy mới − Máy cũ) (đơn vị ms, dung sai ±0,01):',
        answer: hi, tol: 0.01, pct: false, unit: 'ms', errorCode: 'forgot_bound_swap_on_negation',
        wrongs: [[d.dMean - d.z * d.se, 'lower_instead_of_upper', `Số ${d.dMean - d.z * d.se} âm sâu hơn nên là cận dưới; cận trên là ${hi}!`]],
        hint: 'Trên trục số âm, −1 lớn hơn −7 nên Cận trên = hiệu ước lượng + hệ số × SE.',
        why: `Khoảng là [${(d.dMean - d.z * d.se).toFixed(2).replace('.', ',')}; ${hi.toFixed(2).replace('.', ',')}] ms (toàn bộ nằm bên trái 0, xác nhận máy mới giảm thời gian tải).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: khi nhìn khoảng tin cậy 95% của hiệu (μ₁ − μ₂), con số mốc nào ta cần tìm đầu tiên để biết hai nhóm có khác biệt có ý nghĩa thống kê không, và vì sao không phải là số 1?',
      criteria: [
        'Đối với HIỆU (μ₁ − μ₂), hai nhóm bằng nhau tương ứng với μ₁ − μ₂ = 0 nên mốc quyết định là số 0 (khác với tỷ số mới so với 1).',
        'Nếu toàn bộ khoảng nằm hẳn bên phải 0 (cả hai cận dương) hoặc bên trái 0 (cả hai cận âm) thì có khác biệt có ý nghĩa thống kê.',
        'Nếu khoảng bắc ngang qua số 0 (cận dưới âm, cận trên dương) thì chưa đủ bằng chứng kết luận nhóm nào hơn.'
      ],
      sample: 'Vì ta đang ước lượng phép trừ (μ₁ − μ₂), trạng thái “hai nhóm ngang nhau” chính là hiệu bằng 0 (chứ không phải 1 như khi xét tỷ số). Nếu cả hai đầu khoảng cùng dương hoặc cùng âm (không chứa 0) thì một nhóm cao hơn có ý nghĩa thống kê; còn nếu khoảng bắc cầu qua số 0 thì sự chênh lệch quan sát được vẫn có thể chỉ do ngẫu nhiên lấy mẫu.'
    }
  },

  '6.5': {
    title: 'Tìm cỡ mẫu tối thiểu n = ⌈(z*·σ / E)²⌉ và kiểm chứng tại n − 1',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { z: 1.96, sd: 10, E: 2 },   // (9.8)^2 = 96.04 -> 97
          { z: 1.96, sd: 10, E: 1 },   // (19.6)^2 = 384.16 -> 385
          { z: 1.96, sd: 15, E: 3 },   // (9.8)^2 = 96.04 -> 97
          { z: 1.96, sd: 12, E: 2 }    // (11.76)^2 = 138.2976 -> 139
        ], seed);
        const raw = ((d.z * d.sd) / d.E) ** 2;
        const ans = Math.ceil(raw - 1e-9);
        return {
          story: `Cần thiết kế khảo sát ước lượng trung bình (biết σ ≈ ${d.sd}, mức tin cậy 95% với z* = ${d.z}) sao cho bán kính sai số KHÔNG VƯỢT QUÁ E = ${d.E}.`,
          buildAsk: 'Chọn đúng quy tắc giải bất phương trình cỡ mẫu z*·σ / √n ≤ E:',
          pieces: [
            ['solveInequality', 'Giải từ bất phương trình n ≥ (z* · σ / E)² trước khi làm tròn'],
            ['ceilAlways', 'Luôn LÀM TRÒN LÊN số nguyên kế tiếp ⌈n⌉ dù phần thập phân nhỏ như ,04 (vì làm tròn xuống n − 1 sẽ làm sai số vượt trần E)'],
            ['quadScale', 'Muốn ép biên sai số E giảm đi một nửa thì cỡ mẫu chưa làm tròn phải tăng gấp 2² = 4 lần'],
            ['roundNearest', 'Làm tròn tới số nguyên gần nhất (ví dụ 96,04 làm tròn xuống 96)']
          ],
          needPieces: ['solveInequality', 'ceilAlways', 'quadScale'],
          calcAsk: `Cỡ mẫu nguyên NHỎ NHẤT n thỏa mãn E ≤ ${d.E} là bao nhiêu?`,
          answer: ans, tol: 1e-6, pct: false, unit: 'quan sát',
          wrongs: [
            [ans - 1, 'rounded_down_sample_size', `Bạn làm tròn xuống ${ans - 1}: kiểm lại tại n = ${ans - 1} thì ME = ${(d.z * d.sd / Math.sqrt(ans - 1)).toFixed(4).replace('.', ',')} > ${d.E} (vi phạm trần sai số!)`],
            [Math.ceil((d.z * d.sd) / d.E), 'forgot_square_n', 'Bạn quên bình phương vế (z*·σ / E) khi bỏ dấu căn của √n!']
          ],
          hint: `Tính (${d.z} × ${d.sd} / ${d.E})² = ${raw.toFixed(4).replace('.', ',')}, rồi làm tròn LÊN số nguyên kế tiếp.`,
          why: `(z*·σ/E)² = ${raw.toFixed(4).replace('.', ',')} → làm tròn lên được n = ${ans} (kiểm tại n − 1 = ${ans - 1} cho ME = ${(d.z * d.sd / Math.sqrt(ans - 1)).toFixed(4).replace('.', ',')} > ${d.E}, không đạt!).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Làm tròn xuống 96,04 thành 96 khiến sai số vượt ngưỡng',
        problem: 'Cần bán kính sai số 95% (z* = 1,96) không quá E = 2 đơn vị khi biết σ = 10. Sinh viên tính (1,96 × 10 / 2)² = 96,04 rồi làm tròn theo quy tắc thông thường xuống n = 96.',
        steps: [
          'Bước 1: Lập ngưỡng n ≥ (1,96 × 10 / 2)² = 9,8² = 96,04.',
          'Bước 2: Vì chữ số thập phân .04 nhỏ hơn .5 nên làm tròn thành n = 96.',
          'Bước 3: Kết luận lấy n = 96 là đủ đảm bảo ME ≤ 2.'
        ],
        badStep: 1,
        violations: [
          'Điều kiện là bất phương trình n ≥ 96,04 chứ không phải xấp xỉ gần đúng: lấy n = 96 < 96,04 làm ME = 19,6/√96 ≈ 2,0004 > 2 (vượt trần cho phép!)',
          'Tính sai 9,8² = 96,04',
          'Phải làm tròn lên chục gần nhất là n = 100'
        ],
        fixAsk: 'Số nguyên nhỏ nhất n thực sự thỏa mãn ME ≤ 2 là bao nhiêu?',
        fixAnswer: 97, tol: 1e-6, pct: false, errorCode: 'rounded_down_sample_size',
        explain: 'Tại n = 96 có ME ≈ 2,0004 > 2 (hỏng); tại n = 97 có ME = 19,6/√97 ≈ 1,9901 ≤ 2 (đạt!).'
      },
      {
        title: 'Tình huống B · Nhân 4 vào con số đã làm tròn thay vì tính từ biểu thức gốc',
        problem: 'Ở mức E₁ = 2 (z* = 1,96, σ = 10) cỡ mẫu tối thiểu là n₁ = 97. Khi sếp yêu cầu siết biên sai số giảm một nửa xuống E₂ = 1, sinh viên lấy ngay 97 × 4 = 388.',
        steps: [
          'Bước 1: Giảm E đi 2 lần thì cỡ mẫu cần gấp 4 lần.',
          'Bước 2: Lấy kết quả đã làm tròn trước đó nhân 4: 97 × 4 = 388.',
          'Bước 3: Khẳng định 388 là cỡ mẫu nguyên NHỎ NHẤT đạt E ≤ 1.'
        ],
        badStep: 1,
        violations: [
          'Nhân 4 trên con số đã làm tròn lên (97) làm đội phần dư làm tròn lên 4 lần; tính trực tiếp từ công thức gốc (1,96×10/1)² = 384,16 chỉ cần ⌈384,16⌉ = 385',
          'Giảm E một nửa thì chỉ cần nhân đôi 97 × 2 = 194',
          'Cỡ mẫu tối thiểu cho E = 1 là 384'
        ],
        fixAsk: 'Cỡ mẫu nguyên nhỏ nhất thực sự để đạt E ≤ 1 (với z* = 1,96, σ = 10) là bao nhiêu?',
        fixAnswer: 385, tol: 1e-6, pct: false, errorCode: 'premature_rounding_amplification',
        explain: '(1,96 × 10 / 1)² = 96,04 × 4 = 384,16 → làm tròn lên ở bước cuối cùng được n = 385 (tiết kiệm 3 mẫu đắt tiền so với 388).'
      }
    ],
    transfer: (seed) => {
      const E = pick([0.04, 0.05, 0.02, 0.025], seed);
      // Worst-case proportion p = 0.5: n = ceil((1.96 * 0.5 / E)^2)
      const ans = Math.ceil(((1.96 * 0.5) / E) ** 2 - 1e-9);
      return {
        story: `Bối cảnh mới (Khảo sát tỷ lệ khi chưa có ước lượng sơ bộ): Cần ước lượng tỷ lệ cử tri/người dùng ở mức tin cậy 95% (z* = 1,96) sao cho biên sai số trong MỌI TRƯỜNG HỢP (dùng mức thận trọng nhất p = 0,5 cho p(1−p) = 0,25 lớn nhất) không vượt quá E = ${E}.`,
        ask: 'Tìm cỡ mẫu nguyên tối thiểu n = ⌈0,25 · (1,96 / E)²⌉:',
        answer: ans, tol: 1e-6, pct: false, unit: 'người', errorCode: 'rounded_down_sample_size',
        wrongs: [[ans - 1, 'rounded_down_sample_size', 'Không được làm tròn xuống dưới ngưỡng bất phương trình!']],
        hint: `Tính (1,96 × 0,5 / ${E})² rồi làm tròn LÊN số nguyên tiếp theo.`,
        why: `(0,98 / ${E})² = ${(((0.98) / E) ** 2).toFixed(2).replace('.', ',')} → làm tròn lên được n = ${ans}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao bài toán tìm cỡ mẫu tối thiểu luôn phải làm tròn LÊN (kể cả 96,01 → 97), và vì sao muốn tăng độ chính xác gấp đôi lại phải tốn chi phí lấy mẫu gấp bốn?',
      criteria: [
        'Biên sai số E là mức trần tối đa cho phép (ME ≤ E), tương đương bất phương trình n ≥ n₀.',
        'Mọi số nguyên nhỏ hơn n₀ (như 96 < 96,01) đều làm mẫu số √n nhỏ hơn ngưỡng, kéo ME vượt quá E.',
        'Vì độ chính xác tỉ lệ với √n nên muốn giảm sai số 2 lần phải tăng n lên 2² = 4 lần.'
      ],
      sample: 'Ngưỡng cỡ mẫu n ≥ (z*σ/E)² là một bất phương trình chặn dưới chứ không phải phép làm tròn gần đúng: hễ lùi xuống 96 khi ngưỡng là 96,01 thì mẫu số √n bị hụt, đẩy biên sai số vượt trần E ngay lập tức. Đồng thời vì cỡ mẫu n nằm trong căn bậc hai của mẫu số SE = σ/√n, muốn cắt đôi sai số thì số lượng mẫu phải gánh bình phương lên gấp 4 lần.'
    }
  },

  /* ==================== CHƯƠNG 7 ==================== */
  '7.1': {
    title: 'Logic kiểm định giả thuyết: ấn định α trước, đọc đúng p-value & quyết định',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { alpha: 0.05, pval: 0.02, reject: 1 },
          { alpha: 0.05, pval: 0.14, reject: 0 },
          { alpha: 0.01, pval: 0.03, reject: 0 },
          { alpha: 0.01, pval: 0.004, reject: 1 }
        ], seed);
        return {
          story: `Trước khi thu thập dữ liệu, nhóm kiểm định khóa trước mức ý nghĩa α = ${d.alpha}. Sau khi chạy thí nghiệm, giá trị p-value tính được từ mẫu là p = ${d.pval} (quy ước bác bỏ H₀ khi p ≤ α).`,
          buildAsk: 'Chọn các nguyên tắc đúng trong quy trình suy luận kiểm định giả thuyết:',
          pieces: [
            ['preAlpha', 'Ngưỡng α (trần xác suất sai lầm loại I khi H₀ đúng) phải ấn định TRƯỚC khi nhìn p-value'],
            ['pDef', 'p-value là xác suất gặp dữ liệu lệch ít nhất bằng mẫu vừa thấy NẾU giả định H₀ đúng'],
            ['notProveH0', 'Khi p > α, kết luận là “chưa đủ bằng chứng bác bỏ H₀”'],
            ['pIsProbH0', `p = ${d.pval} nghĩa là H₀ có ${(d.pval * 100).toFixed(1).replace('.', ',')}% khả năng là đúng`]
          ],
          needPieces: ['preAlpha', 'pDef', 'notProveH0'],
          calcAsk: `Với α = ${d.alpha} và p = ${d.pval}, nhập 1 nếu quyết định BÁC BỎ H₀, hoặc nhập 0 nếu KHÔNG BÁC BỎ H₀:`,
          answer: d.reject, tol: 1e-6, pct: false,
          wrongs: [
            [1 - d.reject, 'alpha_comparison_reversed', d.reject ? `p = ${d.pval} ≤ α = ${d.alpha}: bằng chứng mẫu rất hiếm dưới H₀ nên phải bác bỏ H₀ (nhập 1)!` : `p = ${d.pval} > α = ${d.alpha}: chưa đủ hiếm ở ngưỡng ${d.alpha} nên không bác bỏ H₀ (nhập 0)!`]
          ],
          hint: 'So sánh p với α đã khóa trước: p ≤ α ⇒ Bác bỏ H₀ (1); p > α ⇒ Chưa bác bỏ H₀ (0).',
          why: `p = ${d.pval} ${d.reject ? '≤' : '>'} α = ${d.alpha} → ${d.reject ? 'Bác bỏ H₀ (1)' : 'Chưa đủ bằng chứng bác bỏ H₀ (0)'}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Xem p-value là xác suất giả thuyết gốc H₀ đúng',
        problem: 'Kiểm định thuốc mới so với giả dược (H₀: không có tác dụng) ở mức α = 0,05 cho p-value = 0,03. Bản tin tóm tắt viết: “Có đúng 3% xác suất thuốc không có tác dụng (H₀ đúng) và 97% xác suất thuốc có tác dụng”.',
        steps: [
          'Bước 1: Ghi nhận kết quả kiểm định p-value = 0,03 < α = 0,05.',
          'Bước 2: Đọc p = 0,03 là P(H₀ đúng | Dữ liệu) = 3%.',
          'Bước 3: Lấy 1 − 0,03 = 97% làm xác suất H₁ đúng.'
        ],
        badStep: 1,
        violations: [
          'Đảo điều kiện Bayes: p-value là P(Dữ liệu cực đoan | H₀ đúng), KHÔNG phải P(H₀ đúng | Dữ liệu) — trong thống kê tần suất H₀ không có xác suất 3%',
          'Vì p = 0,03 < 0,05 nên không được bác bỏ H₀',
          'Xác suất H₀ đúng phải bằng α = 5%'
        ],
        fixAsk: 'Chọn diễn giải đúng duy nhất cho con số p-value = 0,03:',
        fixOptions: [
          ['Nếu thuốc thực sự không có tác dụng (H₀ đúng), chỉ có 3% khả năng ngẫu nhiên tạo ra kết quả mẫu chênh lệch ít nhất như vừa quan sát → bác bỏ H₀ ở mức α = 0,05', true],
          ['Xác suất H₀ đúng là 3% và xác suất H₁ đúng là 97%', false],
          ['Tỷ lệ bệnh nhân khỏi bệnh tăng thêm đúng 3%', false]
        ],
        errorCode: 'pvalue_is_prob_h0_true',
        explain: 'p-value luôn được tính dưới điều kiện giả định H₀ đang đúng: nó đo độ hiếm của dữ liệu dưới H₀, không đo xác suất H₀ đúng.'
      },
      {
        title: 'Tình huống B · Đồng nhất “chưa bác bỏ H₀” với “chứng minh H₀ đúng”',
        problem: 'Chỉ thử nghiệm vỏn vẹn n = 6 sản phẩm, kiểm định cho p-value = 0,24 > α = 0,05. Kỹ sư tuyên bố: “Đã chứng minh khoa học rằng hai dây chuyền hoàn toàn giống hệt nhau 100% (H₀ chắc chắn đúng)”.',
        steps: [
          'Bước 1: So sánh p = 0,24 > α = 0,05 → không bác bỏ H₀.',
          'Bước 2: Không bác bỏ H₀ đồng nghĩa với việc chấp nhận H₀ là sự thật đã được chứng minh.',
          'Bước 3: Khẳng định hiệu thật giữa hai dây chuyền chắc chắn bằng 0.'
        ],
        badStep: 1,
        violations: [
          'Mẫu quá nhỏ (n = 6) có lực kiểm định (1 − β) rất thấp, dễ mắc sai lầm loại II; p > α chỉ nói “chưa đủ bằng chứng bác bỏ H₀”, không chứng minh H₀ đúng',
          'Với p = 0,24 > 0,05 lẽ ra phải bác bỏ H₀',
          'Sai lầm loại I xảy ra khi không bác bỏ H₀ sai'
        ],
        fixAsk: 'Việc KHÔNG bác bỏ H₀ trong khi thực tế H₀ SAI (do mẫu nhỏ thiếu lực kiểm định) được gọi là lỗi gì?',
        fixOptions: [
          ['Sai lầm loại II (xác suất β; lực kiểm định = 1 − β)', true],
          ['Sai lầm loại I (xác suất α)', false],
          ['Không phải sai lầm vì p > α', false]
        ],
        errorCode: 'accept_h0_as_true',
        explain: 'Thiếu bằng chứng kết tội không có nghĩa đã chứng minh vô tội: bỏ lọt H₁ thật do mẫu yếu là sai lầm loại II (β).'
      }
    ],
    transfer: (seed) => {
      const beta = pick([0.20, 0.15, 0.25, 0.10], seed);
      const power = 1 - beta;
      return {
        story: `Bối cảnh mới (Lực kiểm định cổng chất lượng): Tại mức chênh lệch lỗi thực sự cần phát hiện θ₁, thiết kế mẫu hiện tại có xác suất bỏ lọt lô xấu (sai lầm loại II) là β(θ₁) = ${beta}.`,
        ask: 'Lực kiểm định (Power = xác suất bác bỏ đúng H₀ khi lô thực sự xấu ở mức θ₁) bằng bao nhiêu? (Thập phân hoặc %, dung sai ±0,001):',
        answer: power, tol: 0.001, pct: true, errorCode: 'power_vs_alpha',
        wrongs: [[beta, 'beta_as_power', 'Đó là xác suất bỏ lọt β, lực kiểm định là 1 − β!']],
        hint: 'Lực kiểm định = 1 − β(θ₁).',
        why: `Lực kiểm định = 1 − ${beta} = ${power.toFixed(2).replace('.', ',')} (${(power * 100).toFixed(0)}%).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu thông qua phép ẩn dụ phiên tòa suy đoán vô tội: H₀, bác bỏ H₀, “chưa bác bỏ H₀”, sai lầm loại I và sai lầm loại II tương ứng với điều gì?',
      criteria: [
        'H₀ là giả định mặc định “vô tội” cho tới khi có bằng chứng vượt ngưỡng nghi ngờ hợp lý (p ≤ α).',
        '“Không bác bỏ H₀” giống tuyên “chưa đủ bằng chứng kết tội”, khác hẳn với chứng minh chắc chắn người đó trong sạch.',
        'Sai lầm loại I (α) là kết án nhầm người vô tội; sai lầm loại II (β) là bỏ lọt người có tội.'
      ],
      sample: 'Kiểm định giả thuyết giống phiên tòa đặt mặc định bị cáo vô tội (H₀): chỉ khi bằng chứng mẫu quá khó xảy ra bằng ngẫu nhiên dưới giả định vô tội (p ≤ α) tòa mới bác bỏ H₀. Nếu bằng chứng yếu (p > α), tòa tuyên “chưa đủ chứng cứ kết tội” chứ không khẳng định đã chứng minh vô tội; kết án oan người vô tội là sai lầm loại I (α), còn để lọt tội phạm là sai lầm loại II (β).'
    }
  },

  '7.2': {
    title: 'Kiểm định một trung bình: chọn đuôi từ câu hỏi thực tế TRƯỚC khi mở mẫu',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { mu0: 250, n: 16, xbar: 248, s: 4 },   // t = -2
          { mu0: 500, n: 25, xbar: 494, s: 10 },  // t = -3
          { mu0: 100, n: 9, xbar: 96, s: 6 },     // t = -2
          { mu0: 330, n: 36, xbar: 327, s: 9 }    // t = -2
        ], seed);
        const tStat = (d.xbar - d.mu0) / (d.s / Math.sqrt(d.n));
        return {
          story: `Bao bì ghi khối lượng chuẩn μ₀ = ${d.mu0} g. Cơ quan bảo vệ người tiêu dùng kiểm tra nghi ngờ nhà máy ĐÓNG GÓI THIẾU CÂN (tức trung bình thật thấp hơn ${d.mu0} g). Cân ngẫu nhiên độc lập n = ${d.n} gói (giả định gần chuẩn, chưa biết σ) được x̄ = ${d.xbar} g và s = ${d.s} g.`,
          buildAsk: 'Chọn đúng giả thuyết đối H₁, phân phối và công thức thống kê kiểm định:',
          pieces: [
            ['leftTail', `Câu hỏi nghi ngờ “thiếu cân” xác định trước H₁: μ < ${d.mu0} g (kiểm định một phía đuôi trái)`],
            ['tStatRule', `Chưa biết σ nên dùng thống kê t = (x̄ − μ₀) / (s / √n) với df = ${d.n - 1}, cùng đơn vị g ở tử và mẫu`],
            ['peekDataTail', 'Đợi xem x̄ lớn hay nhỏ hơn μ₀ rồi mới chọn dấu cho H₁'],
            ['divideByS', 'Tính t = (x̄ − μ₀) / s không cần chia cho √n']
          ],
          needPieces: ['leftTail', 'tStatRule'],
          calcAsk: `Giá trị thống kê t = (x̄ − μ₀) / (s / √n) của mẫu này bằng bao nhiêu? (Giữ đúng dấu âm/dương, dung sai ±0,01):`,
          answer: tStat, tol: 0.01, pct: false,
          wrongs: [
            [-tStat, 'sign_reversed_t', 'x̄ < μ₀ nên tử số x̄ − μ₀ phải mang dấu ÂM!'],
            [(d.xbar - d.mu0) / d.s, 'forgot_sqrt_n', `Bạn chia cho s = ${d.s} thay vì sai số chuẩn s/√${d.n}!`]
          ],
          hint: `SE = ${d.s} / √${d.n} = ${d.s / Math.sqrt(d.n)} g; lấy (${d.xbar} − ${d.mu0}) chia cho SE.`,
          why: `SE = ${d.s / Math.sqrt(d.n)} g → t = (${d.xbar} − ${d.mu0}) / ${d.s / Math.sqrt(d.n)} = ${tStat} (với df = ${d.n - 1}, hướng đuôi trái H₁: μ < ${d.mu0} g).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nhìn kết quả mẫu rồi đổi hướng H₁ để lấy p-value nhỏ',
        problem: 'Đoàn thanh tra lập biên bản kiểm tra nghi ngờ gói hàng 500 g bị THIẾU CÂN (H₀: μ = 500 g, H₁: μ < 500 g, α = 0,05). Nhưng khi cân n = 25 gói lại ra x̄ = 504 g, s = 10 g (t = +2,0). Thấy t dương lớn, một thành viên gạch H₁ sửa lại thành H₁: μ > 500 g để được p ≈ 0,028 < 0,05 và kết luận bác bỏ H₀!',
        steps: [
          'Bước 1: Tính t = (504 − 500) / (10 / √25) = +2,0.',
          'Bước 2: Đổi giả thuyết đối ban đầu từ μ < 500 sang μ > 500 theo chiều của mẫu vừa đo.',
          'Bước 3: Lấy diện tích một đuôi phải p ≈ 0,028 < 0,05 và kết luận bác bỏ H₀ ở mức α = 5%.'
        ],
        badStep: 1,
        violations: [
          'Chọn đuôi một phía SAU khi nhìn dấu của mẫu làm tỷ lệ báo động giả thực tế tăng gấp đôi từ α = 5% lên 10% (p-hacking); với H₁: μ < 500 g ban đầu thì x̄ = 504 g nằm ngược chiều nghi ngờ (p > 0,97) nên KHÔNG bác bỏ H₀',
          'Tính sai t = +2,0 (lẽ ra bằng +0,4)',
          'Khi x̄ > 500 g thì tự động chứng minh máy đóng thiếu cân'
        ],
        fixAsk: 'Giữ đúng câu hỏi thanh tra ban đầu H₁: μ < 500 g (α = 0,05), nhập 0 nếu KHÔNG bác bỏ H₀, nhập 1 nếu bác bỏ H₀:',
        fixAnswer: 0, tol: 1e-6, pct: false, errorCode: 'post_hoc_tail_selection',
        explain: 'Mẫu trung bình 504 g nặng HƠN 500 g nên hoàn toàn không có bằng chứng đóng gói thiếu cân → p_trái = P(T₂₄ ≤ +2,0) ≈ 0,972 > 0,05 → Không bác bỏ H₀ (0)!'
      },
      {
        title: 'Tình huống B · Lệch đơn vị kg và g giữa μ₀ và x̄ khi lập thống kê t',
        problem: 'Chuẩn đóng gói là μ₀ = 0,25 kg (tức 250 g). Mẫu n = 16 gói đo theo gam cho x̄ = 248 g, s = 4 g. Sinh viên thay trực tiếp vào công thức: t = (248 − 0,25) / (4 / 4) = 247,75!',
        steps: [
          'Bước 1: Ghi μ₀ = 0,25, x̄ = 248, SE = 4 / √16 = 1.',
          'Bước 2: Tính t = (248 − 0,25) / 1 = 247,75.',
          'Bước 3: Bác bỏ H₀ với t cực lớn.'
        ],
        badStep: 0,
        violations: [
          'Không đồng bộ đơn vị giữa μ₀ (0,25 kg = 250 g) với x̄ (248 g) và s (4 g) trước khi trừ',
          'SE phải đổi sang kg còn tử số giữ nguyên g',
          'Phải chia 248 cho 16 trước khi trừ 0,25'
        ],
        fixAsk: 'Sau khi đổi cùng về đơn vị gam (μ₀ = 250 g), giá trị thống kê t đúng là bao nhiêu?',
        fixAnswer: -2, tol: 0.001, pct: false, errorCode: 'unit_mismatch',
        explain: 'μ₀ = 250 g → t = (248 − 250) / (4 / √16) = −2 / 1 = −2,0.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { mu0: 4000, n: 25, xbar: 3940, s: 120 }, // SE=24, t = -2.5
        { mu0: 5000, n: 16, xbar: 4910, s: 120 }, // SE=30, t = -3.0
        { mu0: 3000, n: 36, xbar: 2955, s: 90 },  // SE=15, t = -3.0
        { mu0: 4500, n: 9, xbar: 4410, s: 135 }   // SE=45, t = -2.0
      ], seed);
      const ans = (d.xbar - d.mu0) / (d.s / Math.sqrt(d.n));
      return {
        story: `Bối cảnh mới (Kiểm định dung lượng pin quảng cáo): Hãng công bố dung lượng trung bình μ₀ = ${d.mu0} mAh. Phòng thử nghiệm nghi ngờ pin thực tế THẤP HƠN mức công bố (H₁: μ < ${d.mu0} mAh). Đo độc lập n = ${d.n} viên pin mới thu được x̄ = ${d.xbar} mAh, s = ${d.s} mAh.`,
        ask: 'Tính thống kê kiểm định t = (x̄ − μ₀) / (s / √n) (giữ đúng dấu, dung sai ±0,01):',
        answer: ans, tol: 0.01, pct: false, errorCode: 'forgot_sqrt_n',
        wrongs: [[-ans, 'sign_reversed_t', 'x̄ nhỏ hơn μ₀ nên t phải mang dấu âm!']],
        hint: `SE = ${d.s} / √${d.n} = ${d.s / Math.sqrt(d.n)} mAh.`,
        why: `t = (${d.xbar} − ${d.mu0}) / ${d.s / Math.sqrt(d.n)} = ${ans} (df = ${d.n - 1}).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao việc chọn kiểm định một phía hay hai phía bắt buộc phải chốt từ câu hỏi nghiệp vụ TRƯỚC khi nhìn dữ liệu mẫu?',
      criteria: [
        'Nếu đợi nhìn mẫu xem lệch sang bên nào rồi mới chọn kiểm định 1 phía về bên đó, ta thực chất đang đặt bẫy ở cả hai đuôi nhưng lại cắt nửa p-value như một đuôi.',
        'Hành vi đó làm xác suất báo động giả (sai lầm loại I) tăng gấp đôi từ α = 5% lên 10%.',
        'Khi chưa có lý do chuyên môn chỉ quan tâm đúng 1 chiều rủi ro duy nhất trước khi đo, chuẩn mặc định an toàn là kiểm định hai phía.'
      ],
      sample: 'Nếu bạn chờ thấy mẫu lệch lên hay lệch xuống rồi mới xoay H₁ một phía theo chiều đó để giảm một nửa p-value, thực chất bạn sẵn sàng bác bỏ ở cả hai đầu nhưng lại dùng ngưỡng dễ của một đầu — làm tỷ lệ kết luận oan (sai lầm loại I) phình gấp đôi từ 5% lên 10%. Vì vậy hướng của H₁ phải khóa cứng từ câu hỏi rủi ro thực tế trước khi mở dữ liệu; nếu cần phát hiện lệch ở cả hai chiều thì phải dùng kiểm định hai phía.'
    }
  },

  '7.3': {
    title: 'Kiểm định ghép cặp theo ID vs hai mẫu độc lập',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // 4 cặp có hiệu d_i: [4, 6, 4, 6] -> dbar = 5, s_d = sqrt(4/3), SE = sqrt(1/3), t = 5*sqrt(3) ≈ 8.6603
          { diffs: [4, 6, 4, 6] },
          // [3, 5, 3, 5] -> dbar = 4, s_d^2 = 4/3, SE = 1/sqrt(3), t = 4*sqrt(3) ≈ 6.9282
          { diffs: [3, 5, 3, 5] },
          // [2, 6, 4, 4] -> dbar = 4, s_d^2 = (4+4+0+0)/3 = 8/3, SE = sqrt(2/3), t = 4/sqrt(2/3) ≈ 4.8990
          { diffs: [2, 6, 4, 4] },
          // [5, 7, 5, 7] -> dbar = 6, s_d^2 = 4/3, SE = 1/sqrt(3), t = 6*sqrt(3) ≈ 10.3923
          { diffs: [5, 7, 5, 7] }
        ], seed);
        const n = d.diffs.length;
        const dbar = d.diffs.reduce((a, b) => a + b, 0) / n;
        const sd2 = d.diffs.reduce((s, x) => s + (x - dbar) ** 2, 0) / (n - 1);
        const se = Math.sqrt(sd2 / n);
        const tStat = dbar / se;
        return {
          story: `Đo thời gian xử lý TRƯỚC và SAU khi bật bộ nhớ đệm trên CÙNG n = ${n} máy chủ (ghép đúng theo mã máy ID-1..ID-4), hiệu tiết kiệm dᵢ = Trướcᵢ − Sauᵢ của từng máy lần lượt là [${d.diffs.join('; ')}] ms (lưu ý mức nền giữa các máy vốn chênh nhau hàng chục ms).`,
          buildAsk: 'Chọn đúng quy trình xử lý dữ liệu trước–sau trên cùng đối tượng:',
          pieces: [
            ['pairById', 'Ghép đúng từng cặp theo ID đối tượng, kiểm tra không thiếu/trùng ID và giữ nhất quán một chiều hiệu dᵢ = Trướcᵢ − Sauᵢ'],
            ['oneSampleOnD', `Đưa về kiểm định t một mẫu trên dãy hiệu dᵢ với d̄ = ${dbar} ms, SE(d̄) = s_d / √n và df = n − 1 = ${n - 1}`],
            ['treatIndep', 'Coi 4 số Trước và 4 số Sau là hai mẫu độc lập (df = 6) và cộng phương sai nền giữa các máy'],
            ['mixOrder', 'Cặp nào Trước lớn hơn thì lấy Trước − Sau, cặp nào Sau lớn hơn thì đổi thành Sau − Trước cho mọi dᵢ đều dương']
          ],
          needPieces: ['pairById', 'oneSampleOnD'],
          calcAsk: `Tính thống kê t ghép cặp t = d̄ / (s_d / √${n}) của dãy hiệu [${d.diffs.join('; ')}] (dung sai ±0,02):`,
          answer: tStat, tol: 0.02, pct: false,
          wrongs: [
            [dbar, 'mean_diff_as_t', `Đó mới là hiệu trung bình d̄ = ${dbar} ms, chưa chia cho SE(d̄) ≈ ${se.toFixed(4).replace('.', ',')} ms!`],
            [dbar / Math.sqrt(sd2), 'forgot_sqrt_n', 'Bạn chia cho s_d mà quên chia s_d cho √n!']
          ],
          hint: `Tính d̄ = ${dbar}, phương sai của dãy hiệu s²_d = Σ(dᵢ − d̄)² / ${n - 1} = ${sd2.toFixed(4).replace('.', ',')}, rồi t = d̄ / √(s²_d / ${n}).`,
          why: `Ghép cặp khử sạch nhiễu chênh lệch nền giữa các máy: d̄ = ${dbar} ms, SE(d̄) ≈ ${se.toFixed(4).replace('.', ',')} ms → t ≈ ${tStat.toFixed(3).replace('.', ',')} (df = ${n - 1}).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Coi hai lần đo trước–sau trên cùng người/máy là hai mẫu độc lập',
        problem: 'Bốn vận động viên có thời gian chạy (giây) Trước tập [60, 80, 100, 120] và Sau tập trên đúng 4 người đó theo thứ tự là [55, 75, 95, 115]. Một bạn dùng kiểm định 2 mẫu độc lập với s₁² = 666,7; s₂² = 666,7 → SE_độc_lập = √(666,7/4 + 666,7/4) ≈ 18,26 → t = 0,27 và kết luận “tập luyện hoàn toàn không có hiệu quả”.',
        steps: [
          'Bước 1: Tính x̄₁ = 90, x̄₂ = 85, s₁² = 666,67, s₂² = 666,67.',
          'Bước 2: Áp công thức hai mẫu độc lập SE = √(s₁²/4 + s₂²/4) ≈ 18,26 giây.',
          'Bước 3: t = 0,27 rất nhỏ → kết luận không có cải thiện.'
        ],
        badStep: 1,
        violations: [
          'Hai phép đo thực hiện trên CÙNG từng người nên phụ thuộc dương rất mạnh; dùng công thức độc lập đã trộn phương sai chênh lệch cơ địa giữa 4 người (60..120s) làm chìm mất hiệu cải thiện đồng loạt 5 giây/người',
          'Với hai mẫu độc lập phải trừ hai phương sai 666,7 − 666,7 = 0',
          'Bậc tự do của bài toán ghép cặp 4 người phải bằng 4 + 4 − 2 = 6'
        ],
        fixAsk: 'Khi ghép đúng theo từng vận động viên, hiệu trung bình d̄ = Trước − Sau của 4 cặp bằng bao nhiêu giây?',
        fixAnswer: 5, tol: 0.001, pct: false, unit: 'giây', errorCode: 'paired_treated_as_independent',
        explain: 'Mọi cặp đều có dᵢ = 5 giây (d̄ = 5 giây, s_d = 0), khử hoàn toàn chênh lệch cơ địa 60..120 giây giữa các cá nhân (bậc tự do ghép cặp là n − 1 = 3).'
      },
      {
        title: 'Tình huống B · Lấy trị tuyệt đối từng cặp làm giả tạo hiệu dương',
        problem: 'Bốn cặp trước–sau có số liệu: Cặp 1 (10 → 14, hiệu −4), Cặp 2 (14 → 10, hiệu +4), Cặp 3 (12 → 16, hiệu −4), Cặp 4 (16 → 12, hiệu +4). Sinh viên lấy chênh lệch không dấu |Trước − Sau| = [4, 4, 4, 4] rồi báo cáo d̄ = +4 > 0 có ý nghĩa thống kê!',
        steps: [
          'Bước 1: Tính độ lệch từng cặp không kể dấu được 4, 4, 4, 4.',
          'Bước 2: Trung bình d̄ = +4.',
          'Bước 3: Kết luận phương pháp làm giảm trung bình 4 đơn vị.'
        ],
        badStep: 0,
        violations: [
          'Phá vỡ quy tắc giữ một chiều hiệu có dấu dᵢ = Trướcᵢ − Sauᵢ: lấy |dᵢ| biến nhiễu ngẫu nhiên hai chiều âm–dương thành số dương giả tạo (thực tế d̄ = (−4 + 4 − 4 + 4)/4 = 0!)',
          'Lẽ ra d̄ phải bằng −4',
          'Với 4 cặp không được tính trung bình cộng'
        ],
        fixAsk: 'Giữ đúng dấu một chiều dᵢ = Trướcᵢ − Sauᵢ, hiệu trung bình thật sự d̄ của 4 cặp trên bằng bao nhiêu?',
        fixAnswer: 0, tol: 1e-6, pct: false, errorCode: 'inconsistent_pair_direction',
        explain: 'd = [−4, +4, −4, +4] → d̄ = 0 (hai cặp tăng, hai cặp giảm cân bằng nhau, hoàn toàn không có dịch chuyển trung bình).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { n: 9, dbar: 6, sd: 6 },   // t = 6 / (6/3) = 3
        { n: 16, dbar: 5, sd: 8 },  // t = 5 / 2 = 2.5
        { n: 25, dbar: 4, sd: 10 }, // t = 4 / 2 = 2.0
        { n: 9, dbar: -8, sd: 6 }   // t = -8 / 2 = -4.0
      ], seed);
      const ans = d.dbar / (d.sd / Math.sqrt(d.n));
      return {
        story: `Bối cảnh mới (Benchmark hai thuật toán nén trên CÙNG bộ tệp): Chạy cả hai thuật toán A và B trên cùng n = ${d.n} tệp dữ liệu chuẩn (ghép cặp theo mã tệp), dãy hiệu dung lượng dᵢ = Aᵢ − Bᵢ có trung bình d̄ = ${d.dbar} MB và độ lệch chuẩn của hiệu s_d = ${d.sd} MB.`,
        ask: 'Tính thống kê kiểm định t ghép cặp t = d̄ / (s_d / √n) (dung sai ±0,01):',
        answer: ans, tol: 0.01, pct: false, errorCode: 'paired_treated_as_independent',
        wrongs: [[d.dbar / d.sd, 'forgot_sqrt_n', 'Nhớ chia s_d cho √n để ra sai số chuẩn của hiệu trung bình!']],
        hint: `n là số CẶP tệp (${d.n} cặp, df = ${d.n - 1}), SE(d̄) = ${d.sd} / √${d.n}.`,
        why: `SE(d̄) = ${d.sd / Math.sqrt(d.n)} MB → t = ${d.dbar} / ${d.sd / Math.sqrt(d.n)} = ${ans} (df = ${d.n - 1}).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: dấu hiệu thực tế nào cho biết dữ liệu là “ghép cặp” chứ không phải “hai mẫu độc lập”, và ghép cặp mang lại lợi ích thống kê gì?',
      criteria: [
        'Dấu hiệu nhận biết: mỗi quan sát ở nhóm 1 gắn 1–1 theo mã định danh (ID) với đúng một quan sát tương ứng ở nhóm 2 (cùng người trước–sau, cùng máy, cùng bộ dữ liệu test).',
        'Khi ghép cặp, ta trừ từng cặp trước (dᵢ = X₁ᵢ − X₂ᵢ) để rút bài toán về 1 mẫu các hiệu số với df = n − 1 (n là số cặp).',
        'Lợi ích: phép trừ từng cặp triệt tiêu hoàn toàn phương sai nhiễu nền giữa các cá thể, giúp SE nhỏ đi và phát hiện tín hiệu nhạy hơn nhiều.'
      ],
      sample: 'Dữ liệu là ghép cặp khi hai con số ở hai cột gắn chung một mã ID đối tượng (ví dụ đo huyết áp trước và sau trên cùng một bệnh nhân, hoặc chạy hai mô hình trên cùng từng tập test). Khi lấy hiệu từng cặp dᵢ trước, toàn bộ sự chênh lệch bẩm sinh rất lớn giữa đối tượng này với đối tượng kia bị trừ khử sạch, giúp sai số chuẩn SE(d̄) nhỏ hơn hẳn so với gộp độc lập.'
    }
  },

  '7.4': {
    title: 'Kiểm định một tỷ lệ: dựng SE₀ dưới giả thuyết gốc H₀ (K4: p₀ = 0,5, n = 100, x = 60 ⇒ z = 2)',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // Seed 0 đúng mốc K4: p0=0.5, n=100, x=60 -> z = 2
          { p0: 0.50, n: 100, x: 60 },
          { p0: 0.20, n: 100, x: 28 }, // SE0 = 0.04 -> z = 0.08/0.04 = 2
          { p0: 0.10, n: 225, x: 30 }, // p_hat = 2/15 = 0.13333, SE0 = 0.3/15 = 0.02 -> z = (1/30)/0.02 = 5/3 = 1.6667
          { p0: 0.50, n: 400, x: 230 } // ph = 0.575, SE0 = 0.025 -> z = 3
        ], seed);
        const ph = d.x / d.n;
        const se0 = Math.sqrt((d.p0 * (1 - d.p0)) / d.n);
        const zStat = (ph - d.p0) / se0;
        return {
          story: `Kiểm định giả thuyết gốc H₀: p = ${d.p0} trên mẫu ngẫu nhiên độc lập cỡ n = ${d.n} có x = ${d.x} lần thành công (tỷ lệ mẫu p̂ = ${(ph).toLocaleString('vi-VN', { maximumFractionDigits: 4 })}).`,
          buildAsk: 'Chọn đúng điều kiện xấp xỉ và cách lập sai số chuẩn SE₀ cho kiểm định z một tỷ lệ:',
          pieces: [
            ['checkNp0', `Kiểm tra điều kiện xấp xỉ chuẩn theo giả thuyết gốc: n·p₀ = ${d.n * d.p0} ≥ 5 và n(1 − p₀) = ${d.n * (1 - d.p0)} ≥ 5`],
            ['useP0inSe', `Vì thống kê kiểm định tính DƯỚI GIẢ ĐỊNH H₀ ĐÚNG nên mẫu số phải dùng p₀: SE₀ = √[p₀(1 − p₀) / n]`],
            ['usePhatInSe', 'Thay tỷ lệ mẫu p̂ vào mẫu số √[p̂(1 − p̂)/n] của kiểm định z cơ bản'],
            ['noSqrt', 'Chia (p̂ − p₀) cho p₀(1 − p₀)/n không lấy căn']
          ],
          needPieces: ['checkNp0', 'useP0inSe'],
          calcAsk: `Tính thống kê kiểm định z = (p̂ − p₀) / √[p₀(1 − p₀)/n] (nhập số thập phân, dung sai ±0,005):`,
          answer: zStat, tol: 0.005, pct: false,
          wrongs: [
            [(ph - d.p0) / Math.sqrt((ph * (1 - ph)) / d.n), 'used_phat_in_null_se', `Bạn đã thay p̂ = ${ph.toFixed(3).replace('.', ',')} vào SE (đó là SE của khoảng tin cậy); trong kiểm định H₀: p = ${d.p0}, ta giả định H₀ đang đúng nên SE₀ phải tính bằng p₀ = ${d.p0}!`]
          ],
          hint: `SE₀ = √[${d.p0} × ${(1 - d.p0).toFixed(2).replace('.', ',')} / ${d.n}] = ${se0.toFixed(4).replace('.', ',')}, rồi lấy (p̂ − ${d.p0}) / SE₀.`,
          why: `SE₀ = ${se0.toFixed(4).replace('.', ',')} → z = (${ph.toFixed(4).replace('.', ',')} − ${d.p0}) / ${se0.toFixed(4).replace('.', ',')} ≈ ${zStat.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Thay p₀ bằng tỷ lệ mẫu p̂ trong mẫu số kiểm định z cơ bản',
        problem: 'Kiểm định đồng xu cân đối H₀: p = 0,50 với n = 100 lần tung được x = 60 mặt Ngửa (p̂ = 0,60). Một bạn tính SE = √(0,60 × 0,40 / 100) = 0,04899 rồi suy ra z = (0,60 − 0,50) / 0,04899 ≈ 2,041.',
        steps: [
          'Bước 1: Ghi p₀ = 0,50 và tỷ lệ mẫu p̂ = 60 / 100 = 0,60.',
          'Bước 2: Tính sai số chuẩn từ p̂: SE = √(0,60 × 0,40 / 100) ≈ 0,04899.',
          'Bước 3: Kết luận thống kê kiểm định z = 0,10 / 0,04899 ≈ 2,041.'
        ],
        badStep: 1,
        violations: [
          'Mọi thống kê kiểm định đều xét phân phối mẫu DƯỚI GIẢ ĐỊNH H₀ ĐÚNG (p = p₀ = 0,50), nên mẫu số chuẩn của kiểm định z phải là SE₀ = √(0,5×0,5/100) = 0,05 (cho z = 2,00)',
          'Lẽ ra tử số phải lấy 60 − 0,50 = 59,5',
          'Với n = 100 không được dùng phân phối chuẩn cho tỷ lệ'
        ],
        fixAsk: 'Khi dùng đúng SE₀ dưới H₀: p = 0,50, giá trị thống kê z bằng đúng bao nhiêu?',
        fixAnswer: 2, tol: 0.001, pct: false, errorCode: 'used_phat_in_null_se',
        explain: 'Dưới H₀: p = 0,50 → SE₀ = √(0,25 / 100) = 0,05 → z = (0,60 − 0,50) / 0,05 = 2,00.'
      },
      {
        title: 'Tình huống B · Áp dụng kiểm định z chuẩn khi n·p₀ quá nhỏ (< 5)',
        problem: 'Cam kết tỷ lệ lỗi p₀ = 0,02 (2%). Chỉ mới kiểm tra n = 15 sản phẩm thấy 1 lỗi (p̂ = 1/15 ≈ 6,67%), sinh viên dùng ngay kiểm định z chuẩn và tra bảng chuẩn tắc N(0, 1).',
        steps: [
          'Bước 1: Tính n·p₀ = 15 × 0,02 = 0,30.',
          'Bước 2: Vẫn dùng công thức xấp xỉ chuẩn z = (1/15 − 0,02) / √(0,02×0,98/15) ≈ 1,29.',
          'Bước 3: Khẳng định phân phối chuẩn xấp xỉ chính xác ở mẫu này.'
        ],
        badStep: 1,
        violations: [
          'Số thành công kỳ vọng dưới H₀ chỉ là n·p₀ = 0,30 (nhỏ hơn xa ngưỡng tối thiểu 5 hoặc 10), phân phối nhị thức cực lệch và rời rạc nên phải dùng kiểm định Nhị thức chính xác (exact binomial test)',
          'Ở n = 15 phải thay z bằng phân phối t với df = 14',
          'Tỷ lệ mẫu 1/15 nhỏ hơn 0,02'
        ],
        fixAsk: 'Với n = 15 và p₀ = 0,02, số lỗi kỳ vọng dưới H₀ (tức n · p₀) chỉ bằng bao nhiêu?',
        fixAnswer: 0.3, tol: 0.001, pct: false, errorCode: 'normal_approx_invalid_small_np0',
        explain: 'n·p₀ = 15 × 0,02 = 0,30 << 10 → xấp xỉ chuẩn không hợp lệ, phải tính trực tiếp từ phân phối Nhị thức Binomial(15; 0,02).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { p0: 0.10, n: 400, x: 52 }, // ph=0.13, SE0=0.3/20=0.015, z = 0.03/0.015 = 2.0
        { p0: 0.20, n: 400, x: 64 }, // ph=0.16, SE0=0.4/20=0.02, z = -0.04/0.02 = -2.0
        { p0: 0.25, n: 300, x: 90 }, // ph=0.30, SE0=sqrt(0.1875/300)=0.025, z = 2.0
        { p0: 0.50, n: 225, x: 135 } // ph=0.60, SE0=0.5/15=1/30, z = 0.1/(1/30) = 3.0
      ], seed);
      const ph = d.x / d.n;
      const se0 = Math.sqrt((d.p0 * (1 - d.p0)) / d.n);
      const ans = (ph - d.p0) / se0;
      return {
        story: `Bối cảnh mới (Giám sát SLA tỷ lệ rớt gói): Ngưỡng lịch sử của tuyến cáp là p₀ = ${d.p0}. Kiểm tra ngẫu nhiên độc lập n = ${d.n} khung truyền (thỏa n·p₀ ≥ 30) ghi nhận x = ${d.x} khung cần truyền lại.`,
        ask: 'Tính thống kê kiểm định z = (p̂ − p₀) / √[p₀(1 − p₀)/n] (giữ đúng dấu, dung sai ±0,01):',
        answer: ans, tol: 0.01, pct: false, errorCode: 'used_phat_in_null_se',
        wrongs: [[(ph - d.p0) / Math.sqrt((ph * (1 - ph)) / d.n), 'used_phat_in_null_se', 'Dùng p₀ ở mẫu số SE₀ dưới H₀, không dùng p̂!']],
        hint: `Tính p̂ = ${d.x}/${d.n} = ${ph.toFixed(4).replace('.', ',')} và SE₀ = √[${d.p0}×${(1 - d.p0).toFixed(2).replace('.', ',')}/${d.n}].`,
        why: `SE₀ = ${se0.toFixed(4).replace('.', ',')} → z = (${ph.toFixed(4).replace('.', ',')} − ${d.p0}) / ${se0.toFixed(4).replace('.', ',')} = ${ans.toFixed(2).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao khi lập Khoảng tin cậy cho p ta dùng p̂ trong căn √[p̂(1−p̂)/n], nhưng khi Kiểm định H₀: p = p₀ ta lại dùng p₀ trong căn √[p₀(1−p₀)/n]?',
      criteria: [
        'Khi lập Khoảng tin cậy, không có giả thuyết p₀ nào được đặt trước nên ta buộc phải ước lượng SE bằng thông tin tốt nhất từ mẫu là p̂.',
        'Khi Kiểm định H₀: p = p₀, toàn bộ phép tính p-value bắt đầu bằng câu “Giả sử H₀ đang đúng, tức p thật bằng đúng p₀”.',
        'Đã giả sử p = p₀ thì độ lệch chuẩn lý thuyết của p̂ dưới thế giới H₀ biết chính xác là √[p₀(1−p₀)/n], không cần ước lượng bằng p̂.'
      ],
      sample: 'Khi xây khoảng tin cậy, ta chưa hề có giả thuyết p bằng bao nhiêu nên đành lấy p̂ từ mẫu để ước lượng sai số chuẩn. Ngược lại, bước đầu tiên của kiểm định giả thuyết luôn là “Tạm giả sử H₀ đúng, tức p = p₀”; trong thế giới giả định đó ta đã biết chính xác p = p₀ nên sai số chuẩn lý thuyết của p̂ phải tính trực tiếp từ p₀.'
    }
  },

  '7.5': {
    title: 'Thử nghiệm A/B: báo cáo hai thang đo (điểm phần trăm vs % tương đối) & tách SE gộp / không gộp',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // Seed 0 khớp K3: A 100/1000 (10%), B 130/1000 (13%) -> +3 điểm %, +30% tương đối
          { nA: 1000, kA: 100, nB: 1000, kB: 130, askRel: false },
          { nA: 1000, kA: 100, nB: 1000, kB: 130, askRel: true },
          { nA: 2000, kA: 160, nB: 2000, kB: 200, askRel: false }, // 8% -> 10%: +2 đpt, +25%
          { nA: 2000, kA: 160, nB: 2000, kB: 200, askRel: true }
        ], seed);
        const pA = d.kA / d.nA;
        const pB = d.kB / d.nB;
        const diffPts = (pB - pA) * 100;
        const relPct = ((pB - pA) / pA) * 100;
        const ans = d.askRel ? relPct : diffPts;
        return {
          story: `Thử nghiệm A/B ngẫu nhiên độc lập: Bản gốc A có ${d.kA}/${d.nA} lượt chuyển đổi (${(pA * 100).toFixed(1).replace('.', ',')}%), Bản mới B có ${d.kB}/${d.nB} lượt chuyển đổi (${(pB * 100).toFixed(1).replace('.', ',')}%).`,
          buildAsk: 'Chọn đúng các quy tắc chuẩn mực khi báo cáo và suy luận thử nghiệm A/B:',
          pieces: [
            ['twoScales', `Tách rõ chênh lệch tuyệt đối (p̂_B − p̂_A tính bằng ĐIỂM PHẦN TRĂM) và mức tăng tương đối ((p̂_B − p̂_A)/p̂_A tính bằng % so với nền A, không xác định nếu p̂_A = 0)`],
            ['twoSes', 'Kiểm định H₀: p_A = p_B dùng SE gộp p̂_pool; còn khoảng tin cậy cho p_B − p_A dùng SE không gộp √[p̂_A(1−p̂_A)/n_A + p̂_B(1−p̂_B)/n_B]'],
            ['statVsPrac', 'Phân biệt “có ý nghĩa thống kê” (p ≤ α) với “đáng chi phí triển khai thực tế”'],
            ['mixScales', 'Tăng từ 10% lên 13% nghĩa là tăng thêm 30 điểm phần trăm']
          ],
          needPieces: ['twoScales', 'twoSes', 'statVsPrac'],
          calcAsk: d.askRel
            ? 'Mức tăng TƯƠNG ĐỐI so với bản A ((p̂_B − p̂_A) / p̂_A × 100) là bao nhiêu %? (Nhập con số theo đơn vị %, không nhập ký hiệu %):'
            : 'Mức tăng TUYỆT ĐỐI (p̂_B − p̂_A) tính theo đơn vị ĐIỂM PHẦN TRĂM là bao nhiêu điểm phần trăm? (Nhập số điểm phần trăm, không nhập ký hiệu %):',
          answer: ans, tol: 0.01, pct: false, unit: d.askRel ? '% tương đối' : 'điểm %',
          wrongs: [
            [d.askRel ? diffPts : relPct, 'pct_vs_pct_points', d.askRel ? `Đó là số điểm phần trăm (${diffPts}), còn mức tăng tương đối phải chia cho nền p̂_A = ${(pA * 100).toFixed(1).replace('.', ',')}%!` : `Đó là mức tăng tương đối (${relPct}%), còn hiệu tuyệt đối chỉ là ${diffPts} điểm phần trăm!`]
          ],
          hint: d.askRel ? 'Tăng tương đối (%) = [(p̂_B − p̂_A) / p̂_A] × 100.' : 'Điểm phần trăm = (p̂_B × 100) − (p̂_A × 100).',
          why: `Từ ${(pA * 100).toFixed(1).replace('.', ',')}% lên ${(pB * 100).toFixed(1).replace('.', ',')}% là tăng +${diffPts} điểm phần trăm, tương ứng tăng tương đối +${relPct.toFixed(1).replace('.', ',')}% so với mức nền A.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nhầm 30% tăng tương đối thành +30 điểm phần trăm',
        problem: 'Thử nghiệm A/B có Bản A đạt 100/1.000 (10%) và Bản B đạt 130/1.000 (13%). Bản thuyết trình ghi: “Bản B giúp tăng tỷ lệ chuyển đổi thêm 30 điểm phần trăm so với Bản A, dự kiến đạt 40% khách mua”.',
        steps: [
          'Bước 1: Tính (13% − 10%) / 10% = 0,30 = 30%.',
          'Bước 2: Ghi mức chênh lệch là +30 điểm phần trăm.',
          'Bước 3: Cộng 10% + 30% = 40% cho dự báo doanh thu.'
        ],
        badStep: 1,
        violations: [
          'Đánh đồng mức tăng tương đối 30% (trên nền 10%) với mức tăng tuyệt đối tính bằng điểm phần trăm (13% − 10% chỉ bằng +3 điểm phần trăm)',
          'Tính sai (13 − 10)/10 = 30%',
          'Lẽ ra mức tăng tương đối phải là (13 − 10)/13 ≈ 23,08%'
        ],
        fixAsk: 'Hiệu tuyệt đối thực sự giữa Bản B (13%) và Bản A (10%) là bao nhiêu ĐIỂM PHẦN TRĂM? (Nhập số điểm phần trăm, không nhập ký hiệu %):',
        fixAnswer: 3, tol: 0.001, pct: false, unit: 'điểm %', errorCode: 'pct_vs_pct_points',
        explain: '13% − 10% = 3 điểm phần trăm (tương đương +30 lượt mua trên mỗi 1.000 khách, tức tăng tương đối 30% so với 100 lượt của A).'
      },
      {
        title: 'Tình huống B · Tính % tăng tương đối khi nhóm đối chứng A có 0 chuyển đổi & lẫn SE gộp/không gộp',
        problem: 'Ở một phân khúc nhỏ thử nghiệm sớm, Bản A có 0/200 chuyển đổi (p̂_A = 0) và Bản B có 4/200 chuyển đổi (p̂_B = 2%). Mã tự động chia (p̂_B − p̂_A)/p̂_A ra Infinity rồi ép hiển thị “tăng +100%”, đồng thời dùng SE gộp p̂_pool để vẽ khoảng tin cậy 95%.',
        steps: [
          'Bước 1: Gặp p̂_A = 0 làm phép chia (0,02 − 0)/0 tràn vô cực nên gán cứng mức tăng tương đối = 100%.',
          'Bước 2: Tính p̂_pool = 4 / 400 = 0,01 và dùng SE_pool cho khoảng tin cậy của p_B − p_A.',
          'Bước 3: Báo cáo KTC 95% theo SE_pool.'
        ],
        badStep: 0,
        violations: [
          'Khi p̂_A = 0 thì tỷ lệ tăng tương đối KHÔNG XÁC ĐỊNH (chỉ báo cáo được hiệu điểm phần trăm +2 đpt), và khoảng tin cậy cho p_B − p_A không giả định H₀: p_A = p_B nên phải dùng SE không gộp (hoặc Newcombe/Wilson khi số đếm nhỏ)',
          'Khi p̂_A = 0 thì mức tăng tương đối đúng bằng 200%',
          'SE gộp luôn bằng chính xác SE không gộp ở mọi dữ liệu'
        ],
        fixAsk: 'Bản A có 100/1.000 = 0,10 người chuyển đổi, bản B có 130/1.000 = 0,13. Tính SE KHÔNG GỘP √[0,10×0,90/1.000 + 0,13×0,87/1.000] dùng cho khoảng tin cậy (nhập thập phân, dung sai ±0,0005):',
        fixAnswer: Math.sqrt((0.10 * 0.90) / 1000 + (0.13 * 0.87) / 1000), tol: 0.0005, pct: false, errorCode: 'pooled_vs_unpooled_se',
        explain: 'SE_không_gộp = √(0,00009 + 0,0001131) = √0,0002031 ≈ 0,01425 (khác với SE_gộp dưới H₀ tại p̂_pool = 0,115 là √(2×0,115×0,885/1000) ≈ 0,01427).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { pA: 0.05, pB: 0.065 }, // +1.5 đpt, rel = 30%
        { pA: 0.08, pB: 0.10 },  // +2.0 đpt, rel = 25%
        { pA: 0.20, pB: 0.23 },  // +3.0 đpt, rel = 15%
        { pA: 0.04, pB: 0.05 }   // +1.0 đpt, rel = 25%
      ], seed);
      const ans = ((d.pB - d.pA) / d.pA) * 100;
      return {
        story: `Bối cảnh mới (Tối ưu màn hình đăng ký): Thử nghiệm A/B độc lập ghi nhận tỷ lệ hoàn tất đăng ký tăng từ ${(d.pA * 100).toFixed(1).replace('.', ',')}% ở bản A lên ${(d.pB * 100).toFixed(1).replace('.', ',')}% ở bản B (tức tăng +${((d.pB - d.pA) * 100).toFixed(1).replace('.', ',')} điểm phần trăm).`,
        ask: 'Mức tăng TƯƠNG ĐỐI so với bản gốc A bằng bao nhiêu %? (Nhập con số theo %, ví dụ 25 cho 25%):',
        answer: ans, tol: 0.05, pct: false, unit: '%', errorCode: 'pct_vs_pct_points',
        wrongs: [[(d.pB - d.pA) * 100, 'pct_vs_pct_points', 'Đó là hiệu điểm phần trăm, chưa chia cho mức nền của bản A!']],
        hint: 'Lấy hiệu (p̂_B − p̂_A) chia cho p̂_A rồi nhân 100.',
        why: `[(${d.pB} − ${d.pA}) / ${d.pA}] × 100 = ${ans.toFixed(1).replace('.', ',')}%.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao một thử nghiệm A/B trên 2 triệu người dùng có thể cho p-value = 0,001 (rất có ý nghĩa thống kê) nhưng đội ngũ kỹ thuật vẫn quyết định KHÔNG triển khai bản B?',
      criteria: [
        'Khi cỡ mẫu n cực lớn (hàng triệu), SE = √[p(1−p)/n] trở nên siêu nhỏ nên một mức chênh cực bé (ví dụ +0,05 điểm phần trăm) cũng cho z lớn và p-value rất nhỏ.',
        '“Ý nghĩa thống kê” chỉ nói hiệu ứng khác 0 (không phải ngẫu nhiên), chưa nói hiệu ứng đủ lớn về mặt kinh tế/kỹ thuật.',
        'Quyết định triển khai phải đối chiếu cả cận dưới của KTC hiệu ứng thực tế với chi phí bảo trì, độ trễ và rủi ro vận hành.'
      ],
      sample: 'Với cỡ mẫu khổng lồ 2 triệu người, sai số chuẩn SE cực nhỏ nên dù bản B chỉ nhích hơn bản A 0,05 điểm phần trăm thì kiểm định vẫn báo p = 0,001 (khác 0 có ý nghĩa thống kê). Nhưng nếu phần lợi ích nhỏ xíu đó không bù nổi chi phí vận hành và độ phức tạp mã nguồn mới (thiếu ý nghĩa thực tiễn), quyết định đúng đắn vẫn là không triển khai.'
    }
  },

  /* ==================== CHƯƠNG 8 ==================== */
  '8.1': {
    title: 'Đọc biểu đồ phân tán (Scatter): hai cách giải thích đám điểm, ngoại lệ & biến nhiễu',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { x: 'số giờ mở máy điều hòa', y: 'doanh số kem giải khát', z: 'nhiệt độ thời tiết ngoài trời', r: 0.84 },
          { x: 'số cửa hàng sách trong quận', y: 'điểm thi ngoại ngữ trung bình', z: 'thu nhập và điều kiện học tập của hộ gia đình', r: 0.78 },
          { x: 'số nhân viên cứu hỏa được điều tới hiện trường', y: 'thiệt hại tài sản của đám cháy', z: 'quy mô ban đầu của đám cháy', r: 0.88 },
          { x: 'thời gian bật chế độ giao diện tối trên IDE', y: 'số bài lập trình giải đúng', z: 'tổng số giờ luyện lập trình mỗi tuần', r: 0.73 }
        ], seed);
        return {
          story: `Dữ liệu quan sát cho thấy giữa X (${d.x}) và Y (${d.y}) có đám điểm đi lên rõ rệt với hệ số tương quan mẫu r = ${d.r}.`,
          buildAsk: 'Chọn đủ các nguyên tắc phân tích đúng khi đọc đám điểm quan sát này:',
          pieces: [
            ['descTrend', `Mô tả trực tiếp từ hình: X và Y có mối liên hệ đồng biến gần tuyến tính (r = ${d.r} > 0)`],
            ['altConfound', `Nêu ít nhất một cách giải thích cạnh tranh qua biến gây nhiễu thứ ba Z (${d.z}) cùng đẩy cả X lẫn Y tăng`],
            ['checkOutlier', 'Kiểm tra trên trục xem có điểm ngoại lệ đơn lẻ nào đang kéo lệch hệ số r hay không'],
            ['claimCause', `Kết luận rằng chủ động tăng ${d.x} sẽ trực tiếp làm tăng ${d.y}`]
          ],
          needPieces: ['descTrend', 'altConfound', 'checkOutlier'],
          calcAsk: 'Trên dữ liệu quan sát chưa ngẫu nhiên hóa này, có bao nhiêu kết luận NHÂN QUẢ trực tiếp “X gây ra Y” được phép khẳng định chắc chắn chỉ từ con số r? (Nhập số nguyên):',
          answer: 0, tol: 1e-9, pct: false,
          wrongs: [
            [1, 'correlation_is_causation', 'Từ riêng hệ số tương quan r trên dữ liệu quan sát thì có 0 kết luận nhân quả nào được chứng minh!']
          ],
          hint: 'Tương quan trên dữ liệu quan sát không tách được tác động trực tiếp khỏi biến nhiễu thứ ba hay nhân quả ngược.',
          why: `Số kết luận nhân quả khẳng định được chỉ từ r = ${d.r} là 0: cả cơ chế trực tiếp lẫn biến nhiễu (${d.z}) đều tạo ra được cùng đám điểm đi lên đó.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Suy diễn nhân quả trực tiếp từ tương quan cao',
        problem: 'Thống kê 120 vụ cháy cho thấy số xe cứu hỏa có mặt (X) và tổng thiệt hại của vụ cháy (Y) có tương quan dương rất mạnh r = +0,86. Một bài viết kết luận: “Để giảm thiệt hại khi cháy, nên điều ít xe cứu hỏa hơn”.',
        steps: [
          'Bước 1: Ghi nhận r = +0,86 > 0 (xe cứu hỏa càng nhiều thì thiệt hại càng lớn).',
          'Bước 2: Coi X là nguyên nhân trực tiếp làm tăng Y.',
          'Bước 3: Đề xuất cắt giảm số xe cứu hỏa điều tới đám cháy.'
        ],
        badStep: 1,
        violations: [
          'Bỏ qua biến gây nhiễu thứ ba Z (quy mô/mức độ dữ dội của đám cháy): đám cháy lớn vừa làm thiệt hại Y lớn vừa buộc trung tâm phải điều nhiều xe X tới',
          'Hệ số r = +0,86 nghĩa là tương quan nghịch',
          'Chỉ khi r ≥ 0,95 mới được phép giảm số xe cứu hỏa'
        ],
        fixAsk: 'Chọn cách kiểm chứng/phân tích hợp lý nhất để tách vai trò của biến nhiễu Z (quy mô đám cháy):',
        fixOptions: [
          ['So sánh thiệt hại giữa các vụ cháy CÓ CÙNG QUY MÔ BAN ĐẦU Z (phân tầng/kiểm soát theo Z) thay vì gộp chung đám cháy nhỏ với đám cháy lớn', true],
          ['Tính lại r chính xác tới 6 chữ số thập phân trên cùng bảng gộp', false],
          ['Đổi đơn vị thiệt hại từ triệu đồng sang tỷ đồng để xóa biến nhiễu', false]
        ],
        errorCode: 'correlation_is_causation',
        explain: 'Khi giữ cố định cùng một quy mô đám cháy Z, nhiều xe cứu hỏa hơn giúp dập nhanh và GIẢM thiệt hại — tương quan dương gộp hoàn toàn do biến nhiễu Z gây ra.'
      },
      {
        title: 'Tình huống B · Tin vào hệ số r cao do một điểm ngoại lệ cực đoan tạo ra',
        problem: 'Chín điểm dữ liệu là mọi cặp (x; y) với x và y nhận các giá trị 1, 2, 3, nhưng điểm thứ 10 bị gõ nhầm đơn vị thành (100; 100) kéo r của cả 10 điểm vọt lên 0,99. Người phân tích không vẽ hình mà báo cáo “mối liên hệ tuyến tính hoàn hảo trên toàn miền”.',
        steps: [
          'Bước 1: Chạy lệnh cor(X, Y) trên 10 dòng được r = 0,99.',
          'Bước 2: Không cần vẽ biểu đồ phân tán vì r = 0,99 đã sát 1.',
          'Bước 3: Kết luận mọi điểm dữ liệu đều xếp thẳng hàng.'
        ],
        badStep: 1,
        violations: [
          'Pearson r dùng trung bình và độ lệch bình phương nên cực kỳ nhạy với 1 điểm ngoại lệ xa tâm: không vẽ scatter plot sẽ tưởng lầm một lỗi nhập liệu là xu hướng tuyến tính của đám đông',
          'Một điểm ngoại lệ chỉ có thể làm giảm r chứ không bao giờ làm tăng r',
          'Nếu bỏ điểm (100; 100) thì r của 9 điểm còn lại vẫn bằng 0,99'
        ],
        fixAsk: 'Sau khi sửa/loại bỏ điểm gõ nhầm đơn vị (100; 100), hệ số tương quan thật của 9 điểm gốc bằng bao nhiêu?',
        fixAnswer: 0, tol: 0.001, pct: false, errorCode: 'outlier_driven_correlation',
        explain: 'Bỏ điểm ngoại lệ sai đơn vị thì đám 9 điểm gốc trở về đúng trạng thái không tương quan r = 0.'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ n: 12, r: 0.6 }, { n: 20, r: -0.4 }, { n: 15, r: 0.8 }, { n: 8, r: 0 }], seed);
      return {
        story: `Bối cảnh mới (Kiểm tra đám điểm trước khi hồi quy): Một tập dữ liệu gồm ${d.n} điểm có hệ số tương quan mẫu r = ${d.r}; cả hai trục X và Y đều có độ lệch chuẩn dương.`,
        ask: 'Nếu thêm 1 điểm nằm đúng tại tâm (x̄; ȳ) của đám điểm đó, hệ số tương quan Pearson r bằng bao nhiêu?',
        answer: d.r, tol: 0.001, pct: false, errorCode: 'outlier_driven_correlation',
        wrongs: [[d.r ? 0 : 0.5, 'arbitrary_corr', 'Điểm tại đúng tâm (x̄; ȳ) có độ lệch bằng 0 ở cả hai trục: không cộng gì vào tử số lẫn hai tổng bình phương, nên r giữ nguyên.']],
        hint: 'Điểm (x̄; ȳ) có x − x̄ = 0 và y − ȳ = 0, và trung bình mẫu không đổi khi thêm nó.',
        why: `Thêm điểm tại tâm không đổi x̄, ȳ, Σ(x − x̄)(y − ȳ), Σ(x − x̄)² và Σ(y − ȳ)² nên r vẫn bằng ${d.r}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: khi thấy đám điểm (X, Y) đi lên rất đẹp, hãy nêu đủ 3 khả năng cơ chế khác nhau có thể sinh ra đám điểm đó và cách duy nhất để chứng minh nhân quả.',
      criteria: [
        'Ba cơ chế có thể cùng tạo đám điểm đi lên: (1) X gây ra Y; (2) Nhân quả ngược Y gây ra X; hoặc (3) Biến gây nhiễu thứ ba Z cùng tác động lên cả X và Y (hoặc trùng hợp/ngoại lệ).',
        'Riêng biểu đồ phân tán và hệ số r trên dữ liệu quan sát không phân biệt được ba cơ chế này.',
        'Muốn kết luận nhân quả cần thiết kế thí nghiệm can thiệp gán ngẫu nhiên (RCT / A-B test) hoặc thiết kế suy luận nhân quả kiểm soát nhiễu.'
      ],
      sample: 'Một đám điểm (X, Y) cùng đi lên có thể do X thật sự làm tăng Y, nhưng cũng có thể do chiều ngược lại Y dẫn tới X, hoặc do một biến nhiễu thứ ba Z đứng sau kéo cả hai cùng tăng. Con số r chỉ chụp lại sự đi kèm chứ không phân biệt được ba kịch bản đó; muốn kết luận nhân quả, ta phải chủ động gán ngẫu nhiên X (như thử nghiệm A/B) để cắt đứt ảnh hưởng của các biến nhiễu.'
    }
  },

  '8.2': {
    title: 'Bình phương tối thiểu (OLS): phần dư có dấu eᵢ = yᵢ − ŷᵢ & tối thiểu hóa SSE = Σ eᵢ²',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { pts: [[1, 5], [2, 4], [3, 6]], b0: 1, b1: 2 },   // yhat: 3, 5, 7 -> e: 2, -1, -1 -> SSE = 6, (sum)^2 = 0, SAD = 4
          { pts: [[1, 2], [2, 5], [3, 7]], b0: 0, b1: 2.5 }, // yhat: 2.5, 5, 7.5 -> e: -0.5, 0, -0.5 -> SSE = 0.5, (sum)^2 = 1, SAD = 1
          { pts: [[1, 4], [2, 4], [3, 7]], b0: 2, b1: 1.5 }, // yhat: 3.5, 5, 6.5 -> e: 0.5, -1, 0.5 -> SSE = 1.5, (sum)^2 = 0, SAD = 2
          { pts: [[1, 5], [2, 3], [3, 9]], b0: 0, b1: 2 }    // yhat: 2, 4, 6 -> e: 3, -1, 3 -> SSE = 19, (sum)^2 = 25, SAD = 7
        ], seed);
        const res = d.pts.map(([x, y]) => y - (d.b0 + d.b1 * x));
        const sse = res.reduce((s, e) => s + e * e, 0);
        return {
          story: `Cho 3 điểm quan sát ${d.pts.map(([x, y]) => `(${x}; ${y})`).join(', ')} và một đường dự báo ứng viên ŷ = ${d.b0} + ${d.b1}x.`,
          buildAsk: 'Chọn đúng định nghĩa phần dư, tiêu chí OLS và điều kiện tồn tại duy nhất hệ số góc:',
          pieces: [
            ['resDef', 'Phần dư từng điểm đo theo phương THẲNG ĐỨNG: eᵢ = yᵢ − ŷᵢ (điểm nằm trên đường có eᵢ > 0, dưới đường có eᵢ < 0)'],
            ['minSse', 'OLS chọn đường làm nhỏ nhất tổng BÌNH PHƯƠNG các phần dư SSE = Σ(yᵢ − ŷᵢ)²'],
            ['needSxx', 'Hệ số góc OLS b₁ = Sxy / Sxx chỉ xác định duy nhất khi biến giải thích X có biến thiên (Sxx = Σ(xᵢ − x̄)² > 0)'],
            ['minSignedSum', 'Chỉ cần tổng phần dư có dấu Σ(yᵢ − ŷᵢ) = 0 là đường đó đã tối ưu duy nhất']
          ],
          needPieces: ['resDef', 'minSse', 'needSxx'],
          calcAsk: `Tính tổng bình phương phần dư SSE = e₁² + e₂² + e₃² của đường ŷ = ${d.b0} + ${d.b1}x trên 3 điểm đã cho (dung sai ±0,001):`,
          answer: sse, tol: 0.001, pct: false,
          wrongs: [
            [res.reduce((a, b) => a + b, 0) ** 2, 'square_of_sum_residuals', 'Bạn đã cộng các phần dư có dấu TRƯỚC rồi mới bình phương (Σeᵢ)² thay vì bình phương từng phần dư Σ(eᵢ²)!'],
            [res.reduce((s, e) => s + Math.abs(e), 0), 'sad_instead_of_sse', 'Đó là tổng trị tuyệt đối Σ|eᵢ|, còn tiêu chí OLS là tổng BÌNH PHƯƠNG Σ(eᵢ²)!']
          ],
          hint: `Tính ŷ tại x = 1, 2, 3, lấy eᵢ = yᵢ − ŷᵢ, bình phương từng số rồi cộng lại.`,
          why: `Các phần dư lần lượt là [${res.join('; ')}] → bình phương từng phần dư cộng lại được SSE = ${sse}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Dùng tổng sai số có dấu Σ(yᵢ − ŷᵢ) = 0 thay cho tổng bình phương SSE',
        problem: 'Cho 3 điểm nằm thẳng hàng hoàn hảo: (1; 2), (2; 4), (3; 6). Một bạn đề xuất đường nằm ngang ŷ = 4 và lập luận rằng đường này tốt ngang đường ŷ = 2x vì tổng sai số của cả hai đường đều bằng 0!',
        steps: [
          'Bước 1: Với đường ngang ŷ = 4, ba phần dư yᵢ − ŷᵢ lần lượt là (2 − 4) = −2, (4 − 4) = 0 và (6 − 4) = +2.',
          'Bước 2: Cộng ba phần dư: (−2) + 0 + (+2) = 0.',
          'Bước 3: Vì tổng sai số bằng 0 nên đường ŷ = 4 khớp tốt ngang đường ŷ = 2x.'
        ],
        badStep: 2,
        violations: [
          'Tổng phần dư có dấu Σeᵢ = 0 cho phép sai số âm −2 và dương +2 lớn tự xóa nhau (mọi đường đi qua trọng tâm (x̄; ȳ) đều có Σeᵢ = 0!); OLS phải so SSE = Σeᵢ² (ŷ = 4 có SSE = 8 >> SSE = 0 của ŷ = 2x)',
          'Phần dư phải lấy ŷᵢ − yᵢ nên tổng của đường ŷ = 4 khác 0',
          'Đường ŷ = 2x không đi qua điểm (2; 4)'
        ],
        fixAsk: 'Tổng bình phương phần dư SSE = Σ(yᵢ − ŷᵢ)² của đường nằm ngang ŷ = 4 trên 3 điểm (1;2), (2;4), (3;6) bằng bao nhiêu?',
        fixAnswer: 8, tol: 0.001, pct: false, errorCode: 'signed_residual_cancellation',
        explain: 'SSE(ŷ = 4) = (−2)² + 0² + (+2)² = 4 + 0 + 4 = 8, tệ hơn hẳn SSE(ŷ = 2x) = 0!'
      },
      {
        title: 'Tình huống B · Lộn dấu phần dư eᵢ = ŷᵢ − yᵢ và chia khi Sxx = 0',
        problem: 'Tại x = 3, giá trị thực tế đo được là y = 10 nhưng đường hồi quy dự báo ŷ = 7. Sinh viên ghi phần dư e = 7 − 10 = −3 và giải thích “điểm thực tế nằm thấp hơn đường dự báo 3 đơn vị”.',
        steps: [
          'Bước 1: Ghi y = 10 (thực tế) và ŷ = 7 (dự báo).',
          'Bước 2: Tính phần dư e = ŷ − y = 7 − 10 = −3.',
          'Bước 3: Kết luận điểm thực tế nằm dưới đường hồi quy.'
        ],
        badStep: 1,
        violations: [
          'Quy ước chuẩn của phần dư là e = Thực tế − Dự báo = y − ŷ = 10 − 7 = +3 > 0 (điểm thực tế y = 10 nằm CAO HƠN đường dự báo ŷ = 7 đúng 3 đơn vị)',
          'Phần dư không bao giờ được mang dấu âm',
          'Phải lấy e = (y − ŷ)² = 9 làm phần dư có dấu'
        ],
        fixAsk: 'Theo định nghĩa chuẩn e = y − ŷ, giá trị phần dư có dấu tại điểm (y = 10, ŷ = 7) bằng bao nhiêu?',
        fixAnswer: 3, tol: 1e-6, pct: false, errorCode: 'residual_sign_reversed',
        explain: 'e = y − ŷ = 10 − 7 = +3 (dương nghĩa là mô hình đang dự báo thấp hơn giá trị thực tế 3 đơn vị).'
      }
    ],
    transfer: (seed) => {
      // OLS exact slope b1 = Sxy / Sxx on 3 points (1, y1), (2, y2), (3, y3) -> xbar=2, Sxx = 2, Sxy = (y3 - y1) -> b1 = (y3 - y1)/2!
      const d = pick([
        { y1: 10, y2: 13, y3: 18 }, // b1 = 4, ybar = 41/3? Let's make ybar integer! (10, 14, 18) -> b1=4; (10, 15, 17) -> sum=42, ybar=14, Sxy = 7, b1 = 3.5!
        { y1: 10, y2: 15, y3: 17 }, // xbar=2, ybar=14, Sxx=2, Sxy = (-1)(-4)+0+(1)(3) = 7 -> b1 = 3.5
        { y1: 4, y2: 9, y3: 11 },   // ybar=8, Sxy = (-1)(-4)+0+(1)(3) = 7 -> b1 = 3.5 -> let's pick distinct b1: (4, 8, 12) -> 4; (5, 7, 12) -> ybar=8, Sxy=(-1)(-3)+(1)(4)=7 -> let's pick (2, 6, 10)->4, (3, 5, 10)->ybar=6, Sxy=3+4=7, (4, 7, 13)->ybar=8, Sxy=4+5=9 -> b1=4.5
        { y1: 4, y2: 7, y3: 13 }
      ], seed);
      const b1 = (d.y3 - d.y1) / 2;
      return {
        story: `Bối cảnh mới (Hiệu chuẩn cảm biến áp suất): Đo điện áp đầu ra Y (mV) tại 3 mức áp suất chuẩn X = 1, 2, 3 bar thu được 3 điểm: (1; ${d.y1}), (2; ${d.y2}), (3; ${d.y3}). (Gợi ý: x̄ = 2 nên Sxx = (1−2)² + (2−2)² + (3−2)² = 2).`,
        ask: 'Tính hệ số góc hồi quy OLS b₁ = Sxy / Sxx (đơn vị mV/bar, dung sai ±0,01):',
        answer: b1, tol: 0.01, pct: false, unit: 'mV/bar', errorCode: 'ols_slope_formula',
        wrongs: [[(d.y3 - d.y1), 'forgot_divide_sxx', 'Đó mới là tử số Sxy = (1−2)y₁ + 0 + (3−2)y₃, chưa chia cho Sxx = 2!']],
        hint: 'Sxy = (1 − 2)(y₁ − ȳ) + 0 + (3 − 2)(y₃ − ȳ) = y₃ − y₁; chia cho Sxx = 2.',
        why: `Sxy = ${d.y3 - d.y1}, Sxx = 2 → b₁ = ${d.y3 - d.y1} / 2 = ${b1} mV/bar.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao có vô số đường thẳng khác nhau đều cho tổng phần dư Σ(yᵢ − ŷᵢ) = 0, và việc bình phương phần dư trong OLS giải quyết triệt để điểm yếu đó như thế nào?',
      criteria: [
        'Mọi đường thẳng đi qua điểm trọng tâm (x̄; ȳ) — kể cả đường xoay ngang hay xoay ngược dốc — đều có phần âm và phần dương triệt tiêu cho Σ(yᵢ − ŷᵢ) = 0.',
        'Khi bình phương từng phần dư eᵢ², mọi độ lệch âm hay dương đều biến thành số dương và điểm lệch xa bị phạt nặng theo bình phương.',
        'Nhờ đó khi X có biến thiên (Sxx > 0), chỉ có duy nhất một đường OLS đạt tổng bình phương SSE nhỏ nhất.'
      ],
      sample: 'Bất kỳ đường thẳng nào xoay quanh điểm trọng tâm (x̄; ȳ) cũng làm các sai số âm một bên tự bù trừ với sai số dương bên kia để cho tổng phần dư có dấu bằng 0, dù đường đó lệch dốc rất nặng. Phép bình phương từng phần dư biến mọi sai số thành không âm và phạt nặng các điểm lệch xa, nhờ đó khóa duy nhất một đường thẳng khớp sát đám điểm nhất (khi Sxx > 0).'
    }
  },

  '8.3': {
    title: 'Chẩn đoán đồ thị phần dư: phát hiện hình phễu & dạng cong dù trung bình phần dư bằng 0',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { pattern: 'funnel', desc: 'Phần dư rải đối xứng quanh trục 0 nhưng bề rộng loe dần từ ±1 ở ŷ nhỏ lên ±18 ở ŷ lớn (hình chiếc phễu)', code: 2 },
          { pattern: 'curve', desc: 'Phần dư có tổng bằng 0 nhưng âm ở hai đầu và dương cao ở đoạn giữa (hình vòm cong ngược chữ U)', code: 1 },
          { pattern: 'good', desc: 'Phần dư rải ngẫu nhiên như dải băng ngang đều quanh 0, không cong, không loe phễu, không ngoại lệ cực đoan', code: 0 },
          { pattern: 'funnel2', desc: 'Trung bình phần dư bằng 0,000 nhưng độ phân tán tăng gấp 6 lần khi x tăng từ đầu trái sang đầu phải', code: 2 }
        ], seed);
        return {
          story: `Sau khi khớp hồi quy tuyến tính OLS (có hệ số chặn b₀), kỹ sư vẽ đồ thị phần dư eᵢ theo giá trị dự báo ŷᵢ và quan sát thấy: “${d.desc}”.`,
          buildAsk: 'Chọn các nguyên tắc đúng khi chẩn đoán đồ thị phần dư sau hồi quy OLS:',
          pieces: [
            ['zeroAuto', 'Mọi đường OLS có hệ số chặn LUÔN tự động có trung bình phần dư ē = 0, nên ē = 0 KHÔNG chứng minh mô hình đúng'],
            ['checkCurve', 'Dạng chữ U hoặc vòm cong báo hiệu mô hình tuyến tính bỏ sót cấu trúc phi tuyến (sai dạng hàm kỳ vọng)'],
            ['checkFunnel', 'Dạng hình phễu loe dần báo hiệu phương sai sai số thay đổi (heteroscedasticity), làm sai lệch SE và khoảng tin cậy chuẩn'],
            ['r2Enough', 'Chỉ cần trung bình phần dư bằng 0 là yên tâm dùng mọi kiểm định t mà không cần nhìn đồ thị']
          ],
          needPieces: ['zeroAuto', 'checkCurve', 'checkFunnel'],
          calcAsk: 'Mã hóa chẩn đoán cho đồ thị đang xét: nhập 0 nếu đồ thị ổn, nhập 1 nếu sai dạng hàm (cong), nhập 2 nếu phương sai không đều (hình phễu):',
          answer: d.code, tol: 1e-6, pct: false,
          wrongs: [
            [d.code === 0 ? 2 : 0, 'mean_zero_implies_valid_ols', d.code === 0 ? 'Đồ thị dải băng ngang đều không bị hình phễu (mã đúng là 0)!' : 'Trung bình phần dư bằng 0 là hệ quả đại số tự động của OLS, không được bỏ qua cấu trúc cong/hình phễu trên đồ thị!']
          ],
          hint: 'Đọc kỹ mô tả: dải băng đều → 0; cong vòm/chữ U → 1; độ rộng loe dần theo trục ngang → 2.',
          why: `Chẩn đoán đúng là mã ${d.code}: ${d.code === 2 ? 'hình phễu vi phạm phương sai không đổi (cần biến đổi thang như log hoặc dùng SE vững)' : d.code === 1 ? 'dạng cong vi phạm tính tuyến tính (cần thêm hạng bậc cao hoặc đổi biến)' : 'dải băng ngẫu nhiên độ rộng đều thỏa giả định'}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Bỏ qua hình phễu vì thấy trung bình phần dư bằng 0',
        problem: 'Hồi quy chi tiêu giải trí Y theo thu nhập X cho trung bình phần dư ē = 0,000. Tuy nhiên trên đồ thị phần dư, nhóm thu nhập thấp chỉ lệch ±0,5 triệu còn nhóm thu nhập cao lệch tới ±15 triệu (hình phễu rất rõ). Sinh viên kết luận: “Vì ē = 0 nên giả định sai số đồng nhất hoàn toàn thỏa mãn, SE chuẩn và khoảng dự đoán độ rộng cố định dùng tốt ở mọi mức thu nhập”.',
        steps: [
          'Bước 1: Kiểm tra tổng và trung bình các phần dư Σeᵢ = 0, ē = 0.',
          'Bước 2: Từ ē = 0 suy ra sai số phân bố đồng đều quanh đường hồi quy.',
          'Bước 3: Dùng một độ lệch chuẩn phần dư s chung để lập dải dự đoán có bề rộng như nhau cho cả thu nhập thấp lẫn thu nhập cao.'
        ],
        badStep: 1,
        violations: [
          'OLS có hệ số chặn luôn ép Σeᵢ = 0 bằng đại số dù dữ liệu méo cỡ nào; hình phễu cho thấy Var(ε | X) tăng theo X (phương sai thay đổi), làm SE chuẩn bị chệch và dải cố định quá rộng ở đầu nhỏ nhưng quá hẹp ở đầu lớn',
          'Khi có hình phễu thì trung bình phần dư bắt buộc phải dương',
          'Chỉ cần xóa hệ số chặn b₀ khỏi mô hình là hình phễu tự biến mất'
        ],
        fixAsk: 'Chọn hướng khắc phục phù hợp nhất khi gặp phần dư loe hình phễu trên dữ liệu dương tăng theo quy mô:',
        fixOptions: [
          ['Cân nhắc biến đổi thang đo (như ln Y), hồi quy có trọng số hoặc dùng sai số chuẩn vững (robust SE) trước khi suy luận', true],
          ['Giữ nguyên OLS chuẩn vì Σeᵢ = 0 đã bảo đảm khoảng tin cậy chính xác', false],
          ['Nhân mọi giá trị Y với 100 để làm phẳng hình phễu', false]
        ],
        errorCode: 'ignored_heteroscedasticity_funnel',
        explain: 'Biến đổi log hoặc mô hình phương sai thay đổi mới xử lý được độ dao động tỉ lệ thuận với quy mô.'
      },
      {
        title: 'Tình huống B · Khớp đường thẳng qua parabol có R² khá nhưng phần dư hình chữ U',
        problem: 'Khớp đường thẳng qua dữ liệu tăng chậm dần có R² = 0,85 và Σeᵢ = 0, nhưng phần dư xếp thành đường cong parabol rõ rệt (âm → dương → âm). Bạn báo cáo “dạng tuyến tính hoàn toàn phù hợp vì R² > 0,80”.',
        steps: [
          'Bước 1: Ghi nhận R² = 0,85 khá cao và Σeᵢ = 0.',
          'Bước 2: Bỏ qua hình dạng cong có hệ thống của phần dư.',
          'Bước 3: Dùng đường thẳng để ngoại suy tiếp ra xa.'
        ],
        badStep: 1,
        violations: [
          'R² cao không chứng minh dạng đường thẳng là đúng: khi phần dư còn quy luật cong rõ rệt, mô hình đang sai dạng hàm (misspecification) và ngoại suy tuyến tính sẽ lệch nghiêm trọng',
          'Khi phần dư có dạng cong thì R² bắt buộc phải bằng 0',
          'Phần dư tốt phải xếp thành một đường thẳng đi lên theo ŷ'
        ],
        fixAsk: 'Trên một đồ thị phần dư eᵢ theo ŷᵢ ĐẠT CHUẨN của OLS tuyến tính, hệ số góc hồi quy tuyến tính giữa e và ŷ bằng bao nhiêu?',
        fixAnswer: 0, tol: 1e-6, pct: false, errorCode: 'ignored_curved_residuals',
        explain: 'Trong OLS, phần dư e vuông góc với dự báo ŷ nên đường xu hướng tuyến tính của e theo ŷ luôn nằm ngang có hệ số góc bằng 0 — nhưng ta còn phải kiểm tra không cong và không loe phễu!'
      }
    ],
    transfer: (seed) => {
      const s = pick([
        { res: [-1, 2, -2, 1, 0], maxAbs: 2 },
        { res: [3, -1, -2, 4, -4], maxAbs: 4 },
        { res: [-2, 5, -3, 1, -1], maxAbs: 5 },
        { res: [1, -6, 3, 2, 0], maxAbs: 6 }
      ], seed);
      return {
        story: `Bối cảnh mới (Kiểm tra thang trục khi so hai đồ thị phần dư): Mô hình trên 5 điểm cho dãy phần dư e = [${s.res.join('; ')}] (kiểm tra thấy tổng đúng bằng 0). Để vẽ trục tung đối xứng [−M; +M] không cắt mất điểm nào khi đối chiếu giữa hai mô hình, cần tìm biên độ lệch tuyệt đối lớn nhất max|eᵢ|.`,
        ask: 'Giá trị độ lệch phần dư tuyệt đối lớn nhất max|eᵢ| của dãy trên bằng bao nhiêu?',
        answer: s.maxAbs, tol: 1e-6, pct: false, errorCode: 'mean_zero_implies_valid_ols',
        wrongs: [[0, 'mean_zero_implies_valid_ols', '0 là trung bình có dấu ē, không phải biên độ lệch lớn nhất max|eᵢ|!']],
        hint: 'Lấy trị tuyệt đối |eᵢ| của từng phần dư rồi chọn con số lớn nhất.',
        why: `Các trị tuyệt đối là [${s.res.map((v) => Math.abs(v)).join('; ')}] → max|eᵢ| = ${s.maxAbs} (giữ cùng thang trục giúp không bị đánh lừa thị giác khi so hai đồ thị phần dư).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao kiểm tra “trung bình phần dư bằng 0” hoàn toàn vô dụng để phát hiện mô hình OLS sai, và hai hình thù nào trên đồ thị phần dư là còi báo động đỏ?',
      criteria: [
        'Công thức tìm b₀ của OLS đã tự giải phương trình Σ(yᵢ − ŷᵢ) = 0, nên dù khớp đường thẳng vào bất kỳ đám điểm cong hay phễu nào thì trung bình phần dư vẫn luôn bằng 0.',
        'Còi báo động 1: Hình chữ U / dạng cong có quy luật → mô hình bỏ sót quan hệ phi tuyến.',
        'Còi báo động 2: Hình chiếc phễu loe rộng dần → phương sai sai số không đồng nhất, làm hỏng các công thức SE và KTC chuẩn.'
      ],
      sample: 'Trong OLS có hệ số chặn, phương trình chuẩn đã ép cứng tổng phần dư bằng 0 về mặt đại số, nên dù dữ liệu có cong gập hay loe rộng đến đâu thì trung bình phần dư vẫn luôn ra 0 tròn trĩnh. Muốn biết mô hình có thật sự hợp lệ không, phải nhìn đồ thị phần dư để săn hai dấu hiệu nguy hiểm: hình chữ U (báo hiệu bỏ sót dạng phi tuyến) và hình chiếc phễu loe dần (báo hiệu phương sai sai số không đều).'
    }
  },

  '8.4': {
    title: 'Biến đổi Logarit cho chuỗi tăng trưởng theo tỷ số: miền dương & quy đổi ngược đơn vị gốc',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { y1: 2, y2: 4 },     // ln(4) - ln(2) = ln(2) ≈ 0.6931
          { y1: 10, y2: 30 },   // ln(3) ≈ 1.0986
          { y1: 50, y2: 100 },  // ln(2) ≈ 0.6931
          { y1: 20, y2: 50 }    // ln(2.5) ≈ 0.9163
        ], seed);
        const ans = Math.log(d.y2 / d.y1);
        return {
          story: `Lưu lượng truy cập tăng theo cấp số nhân từ y₁ = ${d.y1} nghìn lên y₂ = ${d.y2} nghìn lượt/ngày (mọi giá trị đều dương ngặt y > 0). Ta biến đổi sang thang logarit tự nhiên z = ln(y) để tuyến tính hóa tốc độ tăng theo tỷ lệ.`,
          buildAsk: 'Chọn đúng điều kiện miền xác định, tính chất tuyến tính hóa và quy tắc đổi ngược về đơn vị gốc:',
          pieces: [
            ['posDomain', 'Chỉ lấy ln(y) khi dữ liệu DƯƠNG NGẶT (y > 0); tại y = 0 hoặc y < 0 thì ln(y) không xác định trên tập số thực'],
            ['ratioToDiff', 'Nhân gấp k lần không đổi trên thang gốc biến thành cộng thêm hằng số ln(k) trên thang log (biến đường mũ thành đường thẳng)'],
            ['backExp', 'Dự báo ẑ trên thang ln(y) muốn đưa về đơn vị gốc nghìn lượt phải lấy hàm mũ e^(ẑ)'],
            ['lnZeroIsZero', 'Nếu gặp quan sát y = 0 thì cứ thay ln(0) = 0 vào hồi quy bình thường']
          ],
          needPieces: ['posDomain', 'ratioToDiff', 'backExp'],
          calcAsk: `Độ tăng trên thang logarit tự nhiên ln(${d.y2}) − ln(${d.y1}) bằng bao nhiêu? (Dung sai ±0,002):`,
          answer: ans, tol: 0.002, pct: false,
          wrongs: [
            [d.y2 - d.y1, 'raw_diff_instead_of_log_diff', `Đó là hiệu trên thang gốc (${d.y2 - d.y1}), chưa biến đổi sang hiệu ln(y₂) − ln(y₁) = ln(y₂/y₁)!`],
            [Math.log(d.y1) + Math.log(d.y2), 'added_logs_instead_of_subtracted', 'Cộng hai logarit là ln(y₁·y₂); độ thay đổi cần lấy HIỆU ln(y₂) − ln(y₁)!']
          ],
          hint: `ln(${d.y2}) − ln(${d.y1}) = ln(${d.y2} / ${d.y1}) = ln(${d.y2 / d.y1}).`,
          why: `ln(${d.y2}) − ln(${d.y1}) = ln(${d.y2 / d.y1}) ≈ ${ans.toFixed(4).replace('.', ',')} (mỗi chu kỳ nhân ${d.y2 / d.y1} đều cộng đúng ${ans.toFixed(4).replace('.', ',')} trên trục ln).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Lấy logarit của dữ liệu bằng 0 hoặc số âm (gán bừa ln 0 = 0)',
        problem: 'Chuỗi lợi nhuận ròng theo tuần (triệu đồng) gồm: [12; 0; −5; 18; 30]. Để chạy hồi quy log-tuyến tính ln(Y) = b₀ + b₁X, một kịch bản tiền xử lý viết: “Với y ≤ 0 thì gán ln(y) = 0 rồi chạy OLS như bình thường”.',
        steps: [
          'Bước 1: Thấy ln(0) và ln(−5) báo NaN / −Infinity trong phần mềm.',
          'Bước 2: Viết lệnh thay mọi NaN / −Infinity bằng con số 0 (coi ln(0) = 0 và ln(−5) = 0).',
          'Bước 3: Khớp đường thẳng trên cột đã thay thế.'
        ],
        badStep: 1,
        violations: [
          'Hàm ln(y) chỉ xác định khi y > 0, và số 0 trên thang ln thực chất tương ứng với e⁰ = +1 triệu đồng! Gán ln(0) = 0 và ln(−5) = 0 đã biến tuần hòa vốn và tuần lỗ 5 triệu thành tuần lãi 1 triệu, làm sai lệch hoàn toàn dữ liệu',
          'Lẽ ra ln(0) = 1 và ln(−5) = −ln(5)',
          'Chỉ cần xóa im lặng mọi tuần lỗ và tuần bằng 0 rồi kết luận cho toàn bộ các tuần'
        ],
        fixAsk: 'Trên thang logarit tự nhiên, giá trị ln(y) = 0 thực chất tương ứng với con số dương y = e⁰ bằng bao nhiêu ở thang gốc?',
        fixAnswer: 1, tol: 1e-9, pct: false, errorCode: 'log_of_nonpositive',
        explain: 'e⁰ = 1 (chứ không phải 0!). Khi biến có giá trị 0 hoặc âm (như lợi nhuận ròng), không được áp thẳng ln(Y) mà phải giữ thang gốc hoặc chọn mô hình phù hợp với miền âm–dương.'
      },
      {
        title: 'Tình huống B · Quên đổi ngược e^(ẑ) từ thang ln(Y) về đơn vị thực tế',
        problem: 'Mô hình hồi quy ln(Doanh thu, tính bằng triệu đồng) = 1,0 + 0,5·x. Tại x = 4, mô hình cho giá trị khớp bằng 1,0 + 0,5×4 = 3,0. Báo cáo gửi giám đốc ghi: “Dự báo doanh thu tại x = 4 chỉ đạt 3,0 triệu đồng”.',
        steps: [
          'Bước 1: Thay x = 4 vào phương trình được 1,0 + 0,5 × 4 = 3,0.',
          'Bước 2: Gắn thẳng đơn vị triệu đồng vào con số 3,0.',
          'Bước 3: Báo cáo doanh thu dự báo là 3,0 triệu đồng.'
        ],
        badStep: 1,
        violations: [
          '3,0 là giá trị dự báo của ln(Doanh thu) chứ không phải Doanh thu; muốn về đơn vị triệu đồng phải lấy lũy thừa cơ số e: e³ ≈ 20,09 triệu đồng',
          'Muốn đổi ngược từ ln(y) = 3,0 về y phải lấy 10³ = 1.000 triệu đồng',
          'Phải lấy ln(3,0) ≈ 1,10 triệu đồng'
        ],
        fixAsk: 'Quy đổi đúng e^(3,0) về đơn vị gốc triệu đồng cho kết quả bằng bao nhiêu? (Dung sai ±0,05):',
        fixAnswer: Math.exp(3), tol: 0.05, pct: false, unit: 'triệu đồng', errorCode: 'forgot_exp_backtransform',
        explain: 'ln(ŷ) = 3,0 ⇒ mức tâm quy đổi về thang gốc (trung vị theo sai số đối xứng trên thang log) là e³ ≈ 20,09 triệu đồng!'
      }
    ],
    transfer: (seed) => {
      const b1 = pick([0.10, 0.20, 0.25, 0.15], seed);
      // Khi ln(y) tăng thêm b1 mỗi giờ thì y nhân với e^(b1), tức tăng (e^b1 - 1)*100 %
      const mult = Math.exp(b1);
      return {
        story: `Bối cảnh mới (Tốc độ nhân sinh khối): Hồi quy tuyến tính trên thang log tự nhiên cho phương trình ước lượng ln(M) = 2,0 + ${b1}·t (với M > 0 là khối lượng tế bào tính bằng mg, t là số giờ).`,
        ask: `Khi thời gian tăng thêm Δt = 1 giờ, khối lượng quy đổi M trên thang gốc nhân lên gấp bao nhiêu lần (hệ số nhân e^(${b1}))? (Dung sai ±0,002):`,
        answer: mult, tol: 0.002, pct: false, errorCode: 'forgot_exp_backtransform',
        wrongs: [[b1, 'log_slope_as_raw_multiplier', `${b1} là hiệu cộng thêm trên thang ln(M); hệ số nhân trên thang gốc phải là e^(${b1}) > 1!`]],
        hint: `ln(M_{t+1}) − ln(M_t) = ${b1} ⇒ M_{t+1} / M_t = e^(${b1}).`,
        why: `M_{t+1} / M_t = e^(${b1}) ≈ ${mult.toFixed(4).replace('.', ',')} lần (tức tăng tương đối khoảng ${((mult - 1) * 100).toFixed(2).replace('.', ',')}% mỗi giờ).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao chuỗi dữ liệu “cứ mỗi tháng lại tăng gấp đôi” (2, 4, 8, 16, 32) vẽ trên trục gốc bị cong vọt lên nhưng khi lấy logarit lại xếp thành một đường thẳng tăm tắp?',
      criteria: [
        'Trên thang gốc, khoảng cộng thêm mỗi tháng nhảy vọt ngày càng lớn (+2, +4, +8, +16) nên đồ thị cong dốc lên.',
        'Phép logarit biến phép NHÂN thành phép CỘNG: ln(2·y) = ln(y) + ln(2).',
        'Vì tháng nào cũng nhân cùng hệ số 2 nên trên trục ln(y), mỗi tháng chỉ cộng thêm đúng một hằng số không đổi ln(2) ≈ 0,693 — đó chính là hệ số góc cố định của đường thẳng.'
      ],
      sample: 'Trên trục gốc, chuỗi 2, 4, 8, 16 cộng thêm lượng ngày càng phình to (+2, +4, +8) nên vọt cong lên theo hàm mũ. Nhưng nhờ tính chất ln(a × b) = ln(a) + ln(b), việc “nhân gấp đôi mỗi tháng” được dịch sang trục logarit thành “cộng thêm đúng một bước hằng số ln(2) ≈ 0,693 mỗi tháng”, mà mỗi bước ngang cộng thêm một bước dọc không đổi thì chính là một đường thẳng.'
    }
  },

  '8.5': {
    title: 'Suy luận hệ số góc hồi quy β₁: đọc khoảng tin cậy b₁ ± t*·SE so với mốc 0',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // Seed 0 khớp n-specs 8.5: b1=0.6, SE=0.283, t*=3.182 -> lo ≈ -0.3005 (chứa 0!)
          { b1: 0.60, se: 0.283, tStar: 3.182, df: 3 },
          { b1: 2.00, se: 0.500, tStar: 2.101, df: 18 }, // lo = 0.9495 (> 0)
          { b1: 1.20, se: 0.400, tStar: 2.228, df: 10 }, // lo = 0.3088 (> 0)
          { b1: 0.50, se: 0.300, tStar: 2.306, df: 8 }   // lo = -0.1918 (chứa 0)
        ], seed);
        const lo = d.b1 - d.tStar * d.se;
        const hi = d.b1 + d.tStar * d.se;
        return {
          story: `Trong hồi quy tuyến tính đơn (df = n − 2 = ${d.df}), hệ số góc ước lượng là b₁ = ${d.b1}, sai số chuẩn SE(b₁) = ${d.se}, và giá trị tới hạn hai phía mức 95% là t* = ${d.tStar}.`,
          buildAsk: 'Chọn đúng quy tắc xây dựng và giải nghĩa khoảng tin cậy 95% cho hệ số góc β₁:',
          pieces: [
            ['ciFormula', `Lập khoảng hai phía b₁ ± t* · SE(b₁) với bậc tự do hồi quy đơn df = n − 2 = ${d.df}`],
            ['dualTest', 'Đối chiếu mốc 0: khoảng 95% chứa 0 khi và chỉ khi kiểm định hai phía H₀: β₁ = 0 ở α = 5% trên cùng mô hình & cùng SE KHÔNG bác bỏ H₀'],
            ['notExactZero', 'Nếu khoảng chứa 0 thì chỉ nói “chưa đủ bằng chứng β₁ ≠ 0”, KHÔNG được kết luận “chắc chắn β₁ = 0”'],
            ['dfNminus1', 'Hồi quy đơn ước lượng cả b₀ và b₁ nhưng vẫn dùng df = n − 1']
          ],
          needPieces: ['ciFormula', 'dualTest', 'notExactZero'],
          calcAsk: `Tính CẬN DƯỚI (b₁ − t* · SE(b₁)) của khoảng tin cậy 95% cho β₁ (giữ dấu âm nếu âm, dung sai ±0,005):`,
          answer: lo, tol: 0.005, pct: false,
          wrongs: [
            [hi, 'upper_instead_of_lower', `Đó là cận trên (${hi.toFixed(3).replace('.', ',')}), đề hỏi cận dưới!`],
            [d.b1 - d.se, 'forgot_t_multiplier', `Bạn quên nhân SE với giá trị tới hạn t* = ${d.tStar}!`]
          ],
          hint: `Lấy ${d.b1} − ${d.tStar} × ${d.se}.`,
          why: `Khoảng 95% cho β₁ là [${lo.toFixed(3).replace('.', ',')}; ${hi.toFixed(3).replace('.', ',')}] (${lo <= 0 && hi >= 0 ? 'chứa 0 → chưa bác bỏ H₀: β₁ = 0 ở α = 5%' : 'không chứa 0 → bác bỏ H₀: β₁ = 0 ở α = 5%'}).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Kết luận hệ số góc chắc chắn bằng 0 khi khoảng tin cậy chứa 0',
        problem: 'Trên mẫu nhỏ n = 5 điểm (df = 3), ước lượng b₁ = 0,60, SE = 0,283, t* = 3,182 cho KTC 95% của β₁ là [−0,30; +1,50]. Bản nhận xét viết: “Vì số 0 nằm trong khoảng tin cậy nên đã chứng minh β₁ = 0, biến X hoàn toàn không liên quan gì tới Y”.',
        steps: [
          'Bước 1: Tính KTC 95% được [−0,30; +1,50], nhận thấy 0 ∈ [−0,30; +1,50].',
          'Bước 2: Vì 0 nằm trong khoảng nên giá trị thật của β₁ bắt buộc bằng 0.',
          'Bước 3: Kết luận X chắc chắn có tác động bằng 0 lên Y.'
        ],
        badStep: 1,
        violations: [
          'Khoảng [−0,30; +1,50] rất rộng do mẫu nhỏ (n = 5): nó vừa chứa 0 vừa chứa cả các tác động dương lớn như +0,8 hay +1,2, nên chỉ có nghĩa “chưa đủ bằng chứng khẳng định β₁ ≠ 0”, hoàn toàn không chứng minh β₁ = 0',
          'Khoảng [−0,30; +1,50] không chứa số 0',
          'Với b₁ = 0,60 > 0 thì luôn bác bỏ được H₀: β₁ = 0 bất kể SE lớn bao nhiêu'
        ],
        fixAsk: 'Trên đúng mô hình này (b₁ = 0,60; SE = 0,283), giá trị thống kê kiểm định t = b₁ / SE(b₁) bằng bao nhiêu? (Nhỏ hơn t* = 3,182, dung sai ±0,01):',
        fixAnswer: 0.60 / 0.283, tol: 0.01, pct: false, errorCode: 'ci_zero_means_beta_is_zero',
        explain: 't = 0,60 / 0,283 ≈ 2,120 < t* = 3,182 (với df = 3) → kiểm định t hai phía ở α = 5% không bác bỏ H₀, khớp tuyệt đối với KTC 95% chứa 0!'
      },
      {
        title: 'Tình huống B · Dùng sai bậc tự do df = n thay vì n − 2 trong hồi quy tuyến tính đơn',
        problem: 'Khớp đường thẳng ŷ = b₀ + b₁x trên n = 10 cặp quan sát (X, Y). Để tra hệ số tới hạn t*, một bạn lấy bậc tự do df = 10.',
        steps: [
          'Bước 1: Mẫu có n = 10 điểm dữ liệu (xᵢ; yᵢ).',
          'Bước 2: Tra phân phối Student với bậc tự do df = 10.',
          'Bước 3: Dùng t*₁₀ để lập khoảng tin cậy cho b₁.'
        ],
        badStep: 1,
        violations: [
          'Hồi quy tuyến tính đơn ước lượng ĐỒNG THỜI 2 tham số từ mẫu (hệ số chặn b₀ và hệ số góc b₁), đặt 2 ràng buộc tuyến tính lên phần dư nên bậc tự do còn lại là df = n − 2',
          'Bậc tự do của hồi quy đơn phải là df = 2n − 2 = 18',
          'Bậc tự do của hồi quy đơn luôn là df = n − 1 = 9'
        ],
        fixAsk: 'Với n = 10 cặp quan sát trong hồi quy tuyến tính đơn (có hệ số chặn), bậc tự do đúng df của phương sai phần dư và kiểm định t cho b₁ là bao nhiêu?',
        fixAnswer: 8, tol: 1e-6, pct: false, errorCode: 'wrong_regression_df',
        explain: 'Ước lượng 2 tham số (b₀, b₁) làm mất 2 bậc tự do → df = 10 − 2 = 8.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { b1: 1.50, se: 0.50 }, // t = 3.0
        { b1: -2.40, se: 0.60 },// t = -4.0
        { b1: 0.90, se: 0.36 }, // t = 2.5
        { b1: 1.75, se: 0.50 }  // t = 3.5
      ], seed);
      const ans = d.b1 / d.se;
      return {
        story: `Bối cảnh mới (Điện năng tiêu thụ theo tải CPU): Hồi quy công suất điện Y (W) theo phần trăm tải CPU X (%) trên n = 22 thời điểm độc lập (df = 20) cho hệ số góc ước lượng b₁ = ${d.b1} W/% và sai số chuẩn SE(b₁) = ${d.se} W/%.`,
        ask: 'Tính thống kê kiểm định t = b₁ / SE(b₁) cho giả thuyết H₀: β₁ = 0 (giữ đúng dấu, dung sai ±0,01):',
        answer: ans, tol: 0.01, pct: false, errorCode: 'ci_zero_means_beta_is_zero',
        wrongs: [[d.b1 * d.se, 'multiplied_instead_of_divided', 'Thống kê t là tỷ số b₁ chia cho SE(b₁), không phải nhân!']],
        hint: 'Chia độ lớn hệ số ước lượng b₁ cho sai số chuẩn SE(b₁).',
        why: `t = ${d.b1} / ${d.se} = ${ans.toFixed(2).replace('.', ',')} (với df = 22 − 2 = 20).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: mối quan hệ tương đương giữa “khoảng tin cậy 95% của β₁ có chứa 0 hay không” với “kết quả kiểm định hai phía H₀: β₁ = 0 ở mức α = 5%” là gì?',
      criteria: [
        'Khi tính trên cùng một mô hình, cùng SE(b₁) và cùng phân phối t(df = n − 2), hai công cụ này cho kết luận khớp nhau 100%.',
        'Số 0 nằm ngoài KTC 95% ⇔ |b₁ − 0| > t*·SE(b₁) ⇔ |t| > t* ⇔ p ≤ 0,05 (bác bỏ H₀: β₁ = 0).',
        'Khoảng tin cậy giàu thông tin hơn p-value vì nó cho thấy luôn cả độ lớn thực tế của hệ số và độ rộng bất định.'
      ],
      sample: 'Trên cùng mô hình và cùng sai số chuẩn SE(b₁), điều kiện “0 nằm ngoài khoảng b₁ ± t*·SE” hoàn toàn tương đương đại số với “|b₁|/SE > t*”, tức p-value hai phía nhỏ hơn 5% (bác bỏ H₀: β₁ = 0). Hơn nữa, khoảng tin cậy còn vượt trội ở chỗ cho ta nhìn thấy ngay độ lớn tác động thực tế đang rộng hay hẹp, tránh hiểu nhầm “chưa bác bỏ H₀” thành “β₁ chắc chắn bằng 0”.'
    }
  },

  '8.6': {
    title: 'Chọn đúng dải cho Trung bình E[Y | x₀] và dải Dự đoán một cá nhân mới Y_new (K3: ŷ = 2,2 + 0,6x)',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          // Seed 0 bảo toàn K3: ŷ = 2,2 + 0,6x tại x0 = 3 -> ŷ = 4, s^2 = 0,8, SE_mean = 0,4 -> SE_pred = sqrt(0.8 + 0.16) = sqrt(0.96) ≈ 0.9798
          { x0: 3, s2: 0.8, seMean: 0.4, askPredSe: true },
          // Seed 1 kiểm K3 tại x0 = 1 (không chỉ tại x=3 nơi 1+x trùng!): ŷ = 2.2 + 0.6(1) = 2.8!
          { x0: 1, s2: 0.8, seMean: Math.sqrt(0.8 * (1 / 5 + 4 / 10)), askPredSe: false },
          // Seed 2 kiểm K3 tại x0 = 5: ŷ = 2.2 + 0.6(5) = 5.2, SE_pred = sqrt(0.8 + 0.48) = sqrt(1.28) ≈ 1.1314
          { x0: 5, s2: 0.8, seMean: Math.sqrt(0.8 * (1 / 5 + 4 / 10)), askPredSe: true },
          // Seed 3: s = 3 (s^2 = 9), SE_mean = 4 -> SE_pred = 5
          { x0: 5, s2: 9.0, seMean: 4.0, customYhat: 5.2, askPredSe: true }
        ], seed);
        const yhat = d.customYhat ?? (2.2 + 0.6 * d.x0);
        const sePred = Math.sqrt(d.s2 + d.seMean * d.seMean);
        const ans = d.askPredSe ? sePred : yhat;
        return {
          story: `Từ mẫu gốc n = 5 điểm (x = 1..5, x̄ = 3, Sxx = 10, df = 3) có đường hồi quy OLS nhất quán ŷ = 2,2 + 0,6·x và phương sai phần dư s² = ${d.s2}. Xét tại mốc x₀ = ${d.x0} có sai số chuẩn của trung bình ước lượng là SE_mean(x₀) = ${d.seMean.toFixed(4).replace('.', ',')}.`,
          buildAsk: 'Chọn đúng bản chất của hai loại dải khoảng tại cùng một giá trị đầu vào x₀:',
          pieces: [
            ['sameCenter', `Cả khoảng tin cậy cho trung bình E[Y|x₀] lẫn khoảng dự đoán cho một quan sát mới Y_new tại x₀ đều có CÙNG TÂM ŷ(x₀) = 2,2 + 0,6·x₀`],
            ['predWider', 'Khoảng dự đoán cá nhân mới LUÔN RỘNG HƠN vì phải cộng thêm phương sai nhiễu riêng s² của cá thể mới: SE_pred = √(s² + SE²_mean)'],
            ['hourglass', 'Cả hai dải hẹp nhất tại tâm mẫu x₀ = x̄ = 3 và loe rộng khi rời xa x̄; ngoại suy ra xa ngoài miền [1; 5] không còn đáng tin cậy'],
            ['useMeanForIndiv', 'Dùng luôn SE_mean làm sai số chuẩn khi cam kết cho một khách hàng/quan sát đơn lẻ mới']
          ],
          needPieces: ['sameCenter', 'predWider', 'hourglass'],
          calcAsk: d.askPredSe
            ? `Tính sai số chuẩn DỰ ĐOÁN cho MỘT QUAN SÁT MỚI SE_pred = √(s² + SE²_mean) tại x₀ = ${d.x0} (dung sai ±0,005):`
            : `Tính giá trị dự báo tâm ŷ = 2,2 + 0,6·x₀ tại x₀ = ${d.x0} (lưu ý khác với đường sai 1 + x vốn cho 2 tại x₀ = 1!):`,
          answer: ans, tol: 0.005, pct: false,
          wrongs: [
            [d.askPredSe ? d.seMean : 1 + d.x0, d.askPredSe ? 'ci_mean_used_for_individual' : 'wrong_line_equation', d.askPredSe ? `Đó là SE_mean = ${d.seMean.toFixed(4).replace('.', ',')} chỉ dành cho TRUNG BÌNH đám đông, thiếu phần biến thiên cá thể s² = ${d.s2}!` : 'Bạn đang tính theo đường sai 1 + x thay vì ŷ = 2,2 + 0,6x!'],
            [d.askPredSe ? Math.sqrt(d.s2) + d.seMean : 4, 'added_sds_directly', d.askPredSe ? 'Phải cộng hai PHƯƠNG SAI s² + SE²_mean rồi mới lấy căn bậc hai, không cộng thẳng hai độ lệch chuẩn!' : '4 là giá trị tại x₀ = 3, không phải tại x₀ = ' + d.x0 + '!']
          ],
          hint: d.askPredSe ? `Lấy căn bậc hai của (${d.s2} + ${d.seMean.toFixed(4).replace('.', ',')}²).` : `Thay x₀ = ${d.x0} vào ŷ = 2,2 + 0,6·x₀.`,
          why: d.askPredSe
            ? `SE_pred = √(${d.s2} + ${(d.seMean * d.seMean).toFixed(4).replace('.', ',')}) ≈ ${sePred.toFixed(4).replace('.', ',')} > SE_mean = ${d.seMean.toFixed(4).replace('.', ',')}.`
            : `Tại x₀ = ${d.x0}, ŷ = 2,2 + 0,6×${d.x0} = ${yhat.toFixed(1).replace('.', ',')} (kiểm đúng đường 2,2 + 0,6x trên toàn miền x = 1, 3, 5 → 2,8 / 4,0 / 5,2).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Dùng dải ước lượng trung bình cho một cá nhân mới',
        problem: 'Trên mô hình ŷ = 2,2 + 0,6x (n = 5, df = 3, t*₉₅% = 3,182, s² = 0,8), tại x₀ = 3 giờ học có ŷ = 4,0 điểm, SE_mean = 0,40 (dải trung bình 4,0 ± 1,273). Một cố vấn nói với một sinh viên mới học 3 giờ: “95% chắc chắn điểm cá nhân của riêng em sẽ nằm trong khoảng hẹp [2,73; 5,27]”.',
        steps: [
          'Bước 1: Tại x₀ = 3, tính ŷ = 2,2 + 0,6×3 = 4,0 và SE_mean = 0,40.',
          'Bước 2: Nhân t* = 3,182 × 0,40 = 1,273 → lập khoảng [2,727; 5,273].',
          'Bước 3: Áp khoảng [2,73; 5,27] làm khoảng dự đoán 95% cho điểm của một sinh viên đơn lẻ mới.'
        ],
        badStep: 2,
        violations: [
          '[2,73; 5,27] là khoảng tin cậy cho ĐIỂM TRUNG BÌNH của toàn bộ nhóm sinh viên học 3 giờ; một cá nhân mới còn có dao động ngẫu nhiên riêng ε_new (phương sai s² = 0,8) nên phải dùng SE_pred ≈ 0,9798',
          'Tại x₀ = 3 lẽ ra ŷ phải bằng 5,2',
          'Khoảng dự đoán cho một cá nhân mới phải hẹp hơn [2,73; 5,27]'
        ],
        fixAsk: 'Bán kính đúng ME_pred = 3,182 × √(0,8 + 0,16) của khoảng dự đoán 95% cho MỘT sinh viên mới tại x₀ = 3 bằng bao nhiêu điểm? (Dung sai ±0,02):',
        fixAnswer: 3.182 * Math.sqrt(0.96), tol: 0.02, pct: false, errorCode: 'ci_mean_used_for_individual',
        explain: 'SE_pred = √0,96 ≈ 0,9798 → ME_pred = 3,182 × 0,9798 ≈ 3,118 điểm (khoảng dự đoán cá nhân [0,88; 7,12] rộng gấp gần 2,45 lần dải trung bình!).'
      },
      {
        title: 'Tình huống B · Tưởng tăng cỡ mẫu n thật lớn sẽ ép dải dự đoán cá nhân co hẹp về 0',
        problem: 'Một kỹ sư dữ liệu có mô hình hồi quy với độ lệch chuẩn sai số nội tại của từng cá thể s ≈ σ = 2,0 GB. Kỹ sư đề xuất thu thập thêm dữ liệu lên n = 1.000.000 bản ghi để khoảng dự đoán 95% cho MỘT lần chạy mới co hẹp về ±0,01 GB.',
        steps: [
          'Bước 1: Khi n → ∞, sai số chuẩn của đường trung bình SE_mean(x₀) → 0.',
          'Bước 2: Vì đường hồi quy đã biết chính xác nên sai số dự đoán một cá thể mới SE_pred cũng tiến về 0.',
          'Bước 3: Kết luận thu thêm mẫu sẽ ép khoảng dự đoán cá nhân hẹp tùy ý (±0,01 GB).'
        ],
        badStep: 1,
        violations: [
          'Khi n → ∞ thì chỉ SE_mean → 0, nhưng trong SE_pred = √(s² + SE²_mean) vẫn còn nguyên hạng tử biến thiên cá thể s² ≈ σ² = 4,0 không giảm theo n (SE_pred chỉ giảm về sàn σ = 2,0 GB chứ không bao giờ về 0!)',
          'Khi n → ∞ thì SE_mean tiến ra vô cùng',
          'Khoảng tin cậy cho trung bình cũng không thu hẹp được khi tăng n'
        ],
        fixAsk: 'Khi n rất lớn làm SE_mean ≈ 0 nhưng độ lệch chuẩn nhiễu cá thể vẫn là σ = 2,0 GB, giá trị sàn giới hạn của SE_pred bằng bao nhiêu GB?',
        fixAnswer: 2, tol: 0.001, pct: false, unit: 'GB', errorCode: 'prediction_interval_shrinks_to_zero_myth',
        explain: 'SE_pred = √(σ² + 0) = σ = 2,0 GB: biết chính xác đường trung bình không xóa được sự ngẫu nhiên vốn có của từng lần chạy đơn lẻ mới.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { s: 3, seMean: 4 },   // sqrt(9+16) = 5
        { s: 6, seMean: 8 },   // 10
        { s: 5, seMean: 12 },  // 13
        { s: 8, seMean: 6 }    // 10
      ], seed);
      const ans = Math.sqrt(d.s * d.s + d.seMean * d.seMean);
      return {
        story: `Bối cảnh mới (Dự báo tài nguyên một cụm triển khai mới): Tại quy mô đầu vào x₀ (nằm trong miền dữ liệu đã quan sát), mô hình hồi quy có độ lệch chuẩn phần dư s = ${d.s} ms và sai số chuẩn ước lượng đường trung bình tại x₀ là SE_mean(x₀) = ${d.seMean} ms.`,
        ask: 'Để lập cam kết khoảng dự đoán cho MỘT lần triển khai mới đơn lẻ tại x₀, sai số chuẩn dự đoán SE_pred bằng bao nhiêu ms?',
        answer: ans, tol: 0.01, pct: false, unit: 'ms', errorCode: 'ci_mean_used_for_individual',
        wrongs: [
          [d.seMean, 'ci_mean_used_for_individual', 'Đó chỉ là SE cho mức trung bình của hàng loạt lần triển khai, thiếu biến thiên s² của lần mới!'],
          [d.s + d.seMean, 'added_sds_directly', 'Cộng phương sai s² + SE²_mean rồi mới lấy căn bậc hai!']
        ],
        hint: 'SE_pred = √(s² + SE²_mean).',
        why: `SE_pred = √(${d.s}² + ${d.seMean}²) = √${d.s * d.s + d.seMean * d.seMean} = ${ans} ms.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao tại cùng một mốc x₀, khoảng dự đoán cho một trường hợp mới luôn rộng hơn khoảng tin cậy cho mức trung bình, và vì sao cả hai khoảng đều phình to hình đồng hồ cát khi x₀ rời xa trung bình x̄?',
      criteria: [
        'Khoảng cho trung bình chỉ gánh độ bất định của vị trí đường thẳng (SE_mean), còn dự đoán một cá thể mới phải gánh thêm cả dao động riêng s² của chính cá thể đó quanh đường thẳng.',
        'Độ dốc ước lượng b₁ có sai số nhỏ: gần điểm tựa tâm (x̄; ȳ) thì sai số góc ít làm lệch đường, nhưng càng đi xa x̄ cánh tay đòn (x₀ − x̄)² càng phóng đại độ chao đảo của đường thẳng.',
        'Cảnh báo: khi x₀ vượt hẳn ra ngoài miền dữ liệu đã học (ngoại suy), ngay cả giả định đường vẫn thẳng cũng có thể gãy đổ.'
      ],
      sample: 'Ước lượng mức trung bình tại x₀ chỉ chịu sai số do chưa biết thật chính xác đường thẳng nằm ở đâu, còn dự đoán một cá nhân mới phải gánh chồng thêm sự thất thường riêng (s²) của cá nhân đó quanh đường trung bình nên luôn rộng hơn. Cả hai dải đều thắt eo hẹp nhất tại tâm x̄ và loe ra như đồng hồ cát ở hai biên vì bất kỳ sai số nhỏ nào của độ dốc b₁ cũng bị cánh tay đòn (x₀ − x̄)² khuếch đại mạnh khi đi xa tâm.'
    }
  }
};
