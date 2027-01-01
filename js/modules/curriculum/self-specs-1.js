/**
 * 04L · Đặc tả Tự giải (rút hỗ trợ), Tìm lỗi (2 ca/bài), Chuyển giao S3 và Dạy lại cho Chương 1–4 (21 bài: 1.1 → 4.4).
 * Toàn bộ đáp số và trường hợp sai được tính bằng công thức tường minh từ seed cố định, không chứa eval, không lộ tên lỗi trước khi nộp.
 */

const comb = (n, k) => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1));
const perm = (n, k) => (k < 0 || k > n ? 0 : Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1));
const phi = (z) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
};
const pick = (arr, seed) => arr[((seed % arr.length) + arr.length) % arr.length];

export const TREE11_VARIANTS = [
  // Seed 0: chuẩn mục D của 04L (150 chuyến giao, 90 ca sáng có 9 trễ, 60 ca chiều có 15 trễ → 9, 81, 15, 45; trễ 24/150 = 16%)
  { unit: 'chuyến giao', attrA: 'Ca giao', a1: 'Ca sáng', n1: 90, bad1: 9, a2: 'Ca chiều', n2: 60, bad2: 15, attrB: 'Trạng thái', b1: 'Trễ hạn', b2: 'Đúng hạn' },
  { unit: 'kiện hàng', attrA: 'Tuyến giao', a1: 'Tuyến Bắc', n1: 120, bad1: 18, a2: 'Tuyến Nam', n2: 80, bad2: 12, attrB: 'Trạng thái', b1: 'Trễ hạn', b2: 'Đúng hạn' },
  { unit: 'chuyến xe', attrA: 'Khung giờ', a1: 'Thấp điểm', n1: 150, bad1: 15, a2: 'Cao điểm', n2: 100, bad2: 25, attrB: 'Trạng thái', b1: 'Trễ hạn', b2: 'Đúng hạn' },
  { unit: 'đơn nội thành', attrA: 'Ca trực', a1: 'Ca ngày', n1: 100, bad1: 11, a2: 'Ca tối', n2: 100, bad2: 19, attrB: 'Trạng thái', b1: 'Trễ hạn', b2: 'Đúng hạn' }
];

export const BAYES21_VARIANTS = [
  // Tuyệt đối không dùng lại 9/99 từ 1.000 giao dịch đã giải mẫu!
  { unit: 'giao dịch thẻ', total: 2000, ratePct: 2, posName: 'Gian lận thật', negName: 'Hợp lệ', flagName: 'Bị cảnh báo', okName: 'Không cảnh báo', tprPct: 80, fprPct: 5 },
  { unit: 'giao dịch ví điện tử', total: 5000, ratePct: 1, posName: 'Gian lận thật', negName: 'Hợp lệ', flagName: 'Bị cảnh báo', okName: 'Không cảnh báo', tprPct: 84, fprPct: 4 },
  { unit: 'hồ sơ hoàn tiền', total: 4000, ratePct: 2.5, posName: 'Gian lận thật', negName: 'Hợp lệ', flagName: 'Bị cảnh báo', okName: 'Không cảnh báo', tprPct: 90, fprPct: 5 },
  { unit: 'lượt đăng nhập lạ', total: 2500, ratePct: 4, posName: 'Xâm nhập thật', negName: 'Hợp lệ', flagName: 'Bị cảnh báo', okName: 'Không cảnh báo', tprPct: 85, fprPct: 5 }
];

export const SELF_SPECS_1 = {
  '1.1': {
    title: 'Tự dựng không gian mẫu & trọng số từ vùng trống',
    model: { kind: 'tree11', variants: TREE11_VARIANTS },
    errors: [
      {
        title: 'Tình huống A · Lập luận trên cây giao hàng 150 chuyến',
        problem: 'Trong 150 chuyến giao có 90 chuyến ca sáng (9 chuyến trễ hạn) và 60 chuyến ca chiều (15 chuyến trễ hạn). Chọn ngẫu nhiên đều 1 chuyến trong 150 chuyến. Tìm xác suất chuyến đó bị trễ hạn.',
        steps: [
          'Bước 1: Ghi mỗi kết quả theo cặp (Ca giao, Trạng thái) gồm: (Ca sáng, Trễ), (Ca sáng, Đúng hạn), (Ca chiều, Trễ), (Ca chiều, Đúng hạn).',
          'Bước 2: Biến cố “chuyến bị trễ” gồm 2 lá có chữ Trễ trên tổng số 4 lá của cây.',
          'Bước 3: Suy ra xác suất chuyến giao bị trễ là 2 / 4 = 50% (0,50).'
        ],
        badStep: 2,
        violations: [
          'Áp công thức đếm số lá chia tổng số lá khi 4 lá có số chuyến (trọng số 9, 81, 15, 45) không đồng khả năng',
          'Chưa tách thêm nhánh thứ ba cho các chuyến bị hủy đơn',
          'Lẽ ra phải nhân xác suất của hai lá trễ (9/150) × (15/150) thay vì cộng'
        ],
        fixAsk: 'Tính lại xác suất đúng một chuyến bất kỳ bị trễ hạn (chấp nhận phân số, số thập phân hoặc %, dung sai ±0,001):',
        fixAnswer: 24 / 150, tol: 0.001, pct: true, errorCode: 'equiprobable_bias',
        explain: 'Chọn đều từng chuyến trong 150 chuyến chứ không chọn đều từng lá: tổng số chuyến trễ là 9 + 15 = 24 trên 150 chuyến → 24/150 = 0,16 (16%).'
      },
      {
        title: 'Tình huống B · Gộp tỷ lệ hai ca bằng trung bình cộng',
        problem: 'Vẫn với 150 chuyến giao: 90 chuyến ca sáng có 9 chuyến trễ (10%), 60 chuyến ca chiều có 15 chuyến trễ (25%). Tìm tỷ lệ trễ chung của toàn bộ 150 chuyến.',
        steps: [
          'Bước 1: Tỷ lệ trễ trong ca sáng là 9/90 = 10%, tỷ lệ trễ trong ca chiều là 15/60 = 25%.',
          'Bước 2: Lấy trung bình cộng hai tỷ lệ của hai ca: (10% + 25%) / 2 = 17,5%.',
          'Bước 3: Kết luận xác suất chọn ngẫu nhiên 1 chuyến trong 150 chuyến gặp chuyến trễ là 17,5%.'
        ],
        badStep: 1,
        violations: [
          'Lấy trung bình không trọng số khi hai ca có quy mô khác nhau (90 chuyến và 60 chuyến)',
          'Tính sai tỷ lệ 15/60 = 25% của ca chiều',
          'Quên cộng thẳng 10% + 25% = 35%'
        ],
        fixAsk: 'Tính lại xác suất trễ chung đúng của cả 150 chuyến (phân số, thập phân hoặc %, dung sai ±0,001):',
        fixAnswer: 0.16, tol: 0.001, pct: true, errorCode: 'unweighted_average',
        explain: 'Ca sáng đông hơn (90/150 = 60%) nên kéo tỷ lệ chung về gần 10% hơn: (9 + 15)/150 = 24/150 = 0,16 (16%), thấp hơn 17,5%.'
      }
    ],
    transfer: (seed) => {
      const s = pick([
        { n1: 240, b1: 12, n2: 160, b2: 20, src: 'phòng thu A', src2: 'phòng thu B', item: 'mẫu xét nghiệm', ev: 'hỏng mẫu' },
        { n1: 300, b1: 15, n2: 200, b2: 25, src: 'cổng thanh toán nội địa', src2: 'cổng quốc tế', item: 'phiên giao dịch', ev: 'treo kết nối' },
        { n1: 180, b1: 18, n2: 120, b2: 24, src: 'máy chủ cụm 1', src2: 'máy chủ cụm 2', item: 'tác vụ huấn luyện', ev: 'quá hạn bộ nhớ' },
        { n1: 350, b1: 21, n2: 150, b2: 29, src: 'kho miền Bắc', src2: 'kho miền Nam', item: 'lô linh kiện', ev: 'sai nhãn mã vạch' }
      ], seed);
      const tot = s.n1 + s.n2;
      const ans = s.b1 / tot;
      return {
        story: `Bối cảnh mới: Hệ thống kiểm định ${tot} ${s.item}, gồm ${s.n1} ${s.item} từ ${s.src} (có ${s.b1} ${s.ev}) và ${s.n2} ${s.item} từ ${s.src2} (có ${s.b2} ${s.ev}). Mỗi ${s.item} thuộc đúng một nguồn. Chọn ngẫu nhiên đều 1 ${s.item} trong cả ${tot} ${s.item}.`,
        ask: `Xác suất ${s.item} được chọn VỪA thuộc ${s.src} VỪA bị ${s.ev} là bao nhiêu? (Nhập phân số, số thập phân hoặc %, dung sai ±0,001)`,
        answer: ans, tol: 0.001, pct: true, errorCode: 'wrong_denominator',
        wrongs: [
          [s.b1 / s.n1, 'cond_vs_joint', `Bạn đang chia ${s.b1}/${s.n1}: đó là tỷ lệ ${s.ev} TRONG riêng ${s.src}, không phải trên toàn bộ ${tot} ${s.item}.`],
          [(s.b1 + s.b2) / tot, 'total_vs_leaf', `Đó là tỷ lệ ${s.ev} chung của cả hai nguồn, còn đề hỏi riêng nhánh (${s.src} và ${s.ev}).`]
        ],
        hint: `Xác định mẫu số tham chiếu (toàn bộ ${tot} ${s.item}) và số phần tử thuộc đúng lá (${s.src}, ${s.ev}).`,
        why: `Có ${s.b1} ${s.item} vừa thuộc ${s.src} vừa bị ${s.ev} trên tổng ${tot} ${s.item} → xác suất là ${s.b1}/${tot} = ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}% (khác với ${s.b1}/${s.n1} trong riêng ${s.src}).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu cho một bạn chưa học XSTK: vì sao cùng 70 đơn trả trước bị hủy lại vừa cho con số 10%, vừa cho con số 7%, và khi nào đếm số lá trên cây chia cho tổng số lá sẽ ra kết quả sai?',
      criteria: [
        'Chỉ rõ hai mẫu số tham chiếu khác nhau: 70/700 = 10% là tính riêng trong nhóm trả trước, còn 70/1.000 = 7% là tính trên toàn bộ cửa hàng.',
        'Nêu đúng điều kiện: chỉ được lấy “số lá thuận lợi / tổng số lá” khi mọi lá đồng khả năng (có cùng trọng số/số lượng).',
        'Lấy được ví dụ hoặc chỉ ra 4 lá đơn hàng (70, 630, 75, 225) không bằng nhau nên đếm 2/4 = 50% là sai.'
      ],
      sample: 'Con số 70 đơn không đổi nhưng mẫu số đang xét đã đổi: trong riêng 700 đơn trả trước thì 70 đơn chiếm 10%, còn đặt trong toàn bộ 1.000 đơn của cửa hàng thì nhóm đó chỉ chiếm 7%. Ta không thể lấy 2 lá hủy chia 4 lá = 50% vì phép thử chọn đều từng đơn hàng chứ không chọn đều từng lá (bốn lá có 70, 630, 75 và 225 đơn, rất chênh lệch nhau).'
    }
  },

  '1.2': {
    title: 'Tự dựng các miền rời nhau của tập hợp & luật De Morgan',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { N: 80, a: 42, b: 34, j: 16, A: 'CLB AI', B: 'CLB Web', unit: 'sinh viên' },
          { N: 100, a: 55, b: 40, j: 20, A: 'CLB Dữ liệu', B: 'CLB An toàn mạng', unit: 'sinh viên' },
          { N: 120, a: 60, b: 48, j: 18, A: 'gói Lưu trữ đám mây', B: 'gói Bảo mật 2 lớp', unit: 'khách hàng' },
          { N: 90, a: 45, b: 36, j: 15, A: 'nhóm Python', B: 'nhóm SQL', unit: 'học viên' }
        ], seed);
        const union = d.a + d.b - d.j;
        const outside = d.N - union;
        return {
          story: `Tổng thể có ${d.N} ${d.unit}: ${d.a} thuộc ${d.A}, ${d.b} thuộc ${d.B}, và ${d.j} thuộc đồng thời cả hai.`,
          buildAsk: 'Chọn đúng bộ các miền RỜI NHAU tạo nên phần “tham gia ít nhất một trong hai nhóm” (A ∪ B) để không ai bị đếm hai lần:',
          pieces: [
            ['onlyA', `Chỉ ${d.A} (A \\ B)`],
            ['onlyB', `Chỉ ${d.B} (B \\ A)`],
            ['both', 'Phần giao cả hai (A ∩ B)'],
            ['rawSum', `Cộng nguyên hai danh sách ${d.a} + ${d.b} không trừ`],
            ['outside', 'Phần ngoài cả hai (A ∪ B)ᶜ']
          ],
          needPieces: ['onlyA', 'onlyB', 'both'],
          calcAsk: `Có bao nhiêu ${d.unit} KHÔNG thuộc bất kỳ nhóm nào trong hai nhóm trên — tức miền ngoài hợp (A ∪ B)ᶜ? (Nhập số nguyên):`,
          answer: outside, tol: 1e-6, pct: false, unit: d.unit,
          wrongs: [
            [d.N - d.j, 'demorgan_confusion', `Bạn lấy ${d.N} − ${d.j} = ${d.N - d.j}: đó là phủ định của GIAO (A ∩ B)ᶜ (những người không tham gia đồng thời cả hai), vẫn còn chứa người chỉ ở 1 nhóm.`],
            [union, 'union_vs_complement', `${union} là số ${d.unit} ở trong hợp A ∪ B, chưa lấy phần bù trong ${d.N}.`],
            [d.N - (d.a + d.b), 'double_subtract', 'Bạn trừ thẳng tổng hai danh sách chưa khử trùng lặp phần giao.']
          ],
          hint: 'Tính số phần tử của hợp |A ∪ B| = |A| + |B| − |A ∩ B| trước, rồi lấy tổng thể trừ đi hợp đó.',
          why: `Hợp có ${d.a} + ${d.b} − ${d.j} = ${union} ${d.unit}. Phần ngoài cả hai nhóm là (A ∪ B)ᶜ = ${d.N} − ${union} = ${outside} ${d.unit} (khác hẳn phủ định giao ${d.N} − ${d.j} = ${d.N - d.j}).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nhầm ngoài hợp (A ∪ B)ᶜ với phủ định giao (A ∩ B)ᶜ',
        problem: 'Lớp có 60 sinh viên: 30 bạn tham gia CLB AI, 25 bạn tham gia CLB Web, 12 bạn tham gia cả hai CLB. Hỏi có bao nhiêu bạn không tham gia bất kỳ CLB nào trong hai CLB trên?',
        steps: [
          'Bước 1: Gọi A là tập sinh viên CLB AI (|A| = 30), B là CLB Web (|B| = 25), giao |A ∩ B| = 12.',
          'Bước 2: Nhóm “không tham gia CLB nào” là phần bù của nhóm tham gia cả hai, tức 60 − |A ∩ B|.',
          'Bước 3: Tính được 60 − 12 = 48 sinh viên không tham gia CLB nào.'
        ],
        badStep: 1,
        violations: [
          'Đồng nhất “không ở CLB nào” (Aᶜ ∩ Bᶜ = (A ∪ B)ᶜ) với “không ở đồng thời cả hai CLB” ((A ∩ B)ᶜ)',
          'Quên cộng thêm 12 sinh viên ở phần giao vào tổng lớp',
          'Không thể tính được vì chưa biết hai CLB có độc lập không'
        ],
        fixAsk: 'Số sinh viên thực sự không tham gia CLB nào là bao nhiêu?',
        fixAnswer: 17, tol: 1e-6, pct: false, errorCode: 'demorgan_confusion',
        explain: 'Số bạn ở ít nhất một CLB là |A ∪ B| = 30 + 25 − 12 = 43. Số bạn không ở CLB nào là 60 − 43 = 17 bạn (còn 48 là số bạn không ở đồng thời cả hai CLB).'
      },
      {
        title: 'Tình huống B · Đếm nhóm “chỉ tham gia đúng một CLB”',
        problem: 'Cùng lớp 60 sinh viên (30 CLB AI, 25 CLB Web, 12 cả hai). Tìm số sinh viên CHỈ tham gia ĐÚNG MỘT trong hai CLB.',
        steps: [
          'Bước 1: Cộng danh sách hai CLB được 30 + 25 = 55 lượt tên.',
          'Bước 2: Trừ đi 12 bạn bị lặp một lần: 55 − 12 = 43 bạn.',
          'Bước 3: Kết luận có 43 bạn chỉ tham gia đúng một CLB.'
        ],
        badStep: 2,
        violations: [
          '43 vẫn còn chứa 12 bạn tham gia cả hai CLB; muốn chỉ giữ người ở đúng 1 CLB phải tách (30 − 12) + (25 − 12)',
          'Lẽ ra phải lấy 60 − 43 = 17 bạn',
          'Phải chia đôi 43 cho 2 CLB'
        ],
        fixAsk: 'Số sinh viên chỉ tham gia đúng một CLB là bao nhiêu?',
        fixAnswer: 31, tol: 1e-6, pct: false, errorCode: 'union_vs_symmetric_diff',
        explain: 'Chỉ AI có 30 − 12 = 18 bạn; chỉ Web có 25 − 12 = 13 bạn → chỉ đúng một CLB là 18 + 13 = 31 bạn.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { N: 200, a: 110, b: 90, j: 40 },
        { N: 150, a: 80, b: 70, j: 30 },
        { N: 240, a: 130, b: 100, j: 50 },
        { N: 160, a: 90, b: 60, j: 25 }
      ], seed);
      const ans = d.N - (d.a + d.b - d.j);
      return {
        story: `Bối cảnh mới (Phân nhóm khách hàng): Trong ${d.N} tài khoản khách hàng tháng này, ${d.a} tài khoản từng mua qua Ứng dụng di động, ${d.b} tài khoản từng mua qua Website, và ${d.j} tài khoản mua ở cả hai kênh.`,
        ask: `Có bao nhiêu tài khoản CHƯA mua hàng ở bất kỳ kênh nào trong hai kênh trên?`,
        answer: ans, tol: 1e-6, pct: false, errorCode: 'demorgan_confusion',
        wrongs: [[d.N - d.j, 'demorgan_confusion', 'Đó là số khách không mua đồng thời ở cả hai kênh ((A∩B)ᶜ), không phải ngoài hợp.']],
        hint: 'Tìm số khách mua ở ít nhất một kênh (hợp) trước, rồi trừ khỏi tổng số tài khoản.',
        why: `Hợp hai kênh là ${d.a} + ${d.b} − ${d.j} = ${d.a + d.b - d.j}. Số tài khoản ngoài hợp là ${d.N} − ${d.a + d.b - d.j} = ${ans}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu cho người mới học: “không tham gia cả hai CLB” khác gì với “không tham gia CLB nào”, và nhìn trên sơ đồ Venn hai miền này khác nhau ở đâu?',
      criteria: [
        'Phân biệt ngôn ngữ & ký hiệu: “không ở CLB nào” là ngoài toàn bộ vòng hợp (A ∪ B)ᶜ.',
        'Chỉ ra “không ở đồng thời cả hai” là (A ∩ B)ᶜ, vẫn bao gồm những người chỉ tham gia đúng 1 CLB.',
        'Nêu được hệ quả số lượng: (A ∩ B)ᶜ luôn lớn hơn hoặc bằng (A ∪ B)ᶜ.'
      ],
      sample: '“Không tham gia CLB nào” là vùng nằm hẳn bên ngoài cả hai vòng tròn (A ∪ B)ᶜ, tức 0 CLB. Ngược lại, “không tham gia đồng thời cả hai” là (A ∩ B)ᶜ, chỉ loại bỏ phần giao ở giữa nên vẫn tính cả những người tham gia đúng 1 CLB.'
    }
  },

  '1.3': {
    title: 'Chọn quy tắc lập đội có phân vai và không phân vai',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 7, k: 3, roles: false },
          { n: 8, k: 3, roles: true },
          { n: 9, k: 2, roles: false },
          { n: 6, k: 3, roles: true }
        ], seed);
        const ans = d.roles ? perm(d.n, d.k) : comb(d.n, d.k);
        return {
          story: `Nhóm kỹ thuật có ${d.n} thành viên đủ điều kiện. Cần chọn ${d.k} người khác nhau ${d.roles ? 'để giao ' + d.k + ' vai trò chuyên trách khác nhau (trưởng ca, trực log, báo cáo)' : 'vào một tổ kiểm thử chung không phân biệt vai trò'}.`,
          buildAsk: 'Chọn đúng các điều kiện cấu trúc của bài đếm này trước khi lập phép tính:',
          pieces: [
            ['noRepeat', 'Không chọn lặp một người hai lần'],
            ['orderMatters', 'Đổi chỗ hai người giữa các vị trí tạo ra phương án phân công mới (có vai)'],
            ['orderIgnored', 'Đổi thứ tự ghi tên không làm đổi tập người được chọn (không vai, phải khử k! hoán vị)'],
            ['withReplacement', 'Một người được nhận đồng thời mọi vị trí (n^k)']
          ],
          needPieces: d.roles ? ['noRepeat', 'orderMatters'] : ['noRepeat', 'orderIgnored'],
          calcAsk: `Có tất cả bao nhiêu phương án hợp lệ? (Nhập số nguyên):`,
          answer: ans, tol: 1e-6, pct: false, unit: 'phương án',
          wrongs: [
            [d.roles ? comb(d.n, d.k) : perm(d.n, d.k), 'order_confusion', d.roles ? 'Bạn đã chia cho k! như thể không phân vai.' : 'Bạn chưa chia cho k! nên cùng một đội đang bị đếm lặp theo mọi thứ tự ghi tên.'],
            [d.n ** d.k, 'replacement_error', `Tính ${d.n}^${d.k} là cho phép một người nhận lặp nhiều vị trí.`]
          ],
          hint: d.roles ? 'Mỗi vai chọn lần lượt từ số người còn lại (quy tắc nhân không hoàn lại).' : 'Lấy số cách xếp có thứ tự chia cho số hoán vị k! của cùng một nhóm.',
          why: d.roles ? `Phân ${d.k} vai khác nhau từ ${d.n} người: A(${d.n}, ${d.k}) = ${ans} phương án.` : `Không phân vai nên mỗi nhóm bị lặp ${d.k}! lần: C(${d.n}, ${d.k}) = ${ans} đội.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Đếm lại cùng một đội sau hoán vị',
        problem: 'Từ 8 sinh viên chọn ra một nhóm 3 người cùng đi khảo sát thực địa (cả ba làm chung một nhiệm vụ, không phân vai). Hỏi lập được bao nhiêu nhóm khác nhau?',
        steps: [
          'Bước 1: Vị trí chọn đầu tiên có 8 cách, người thứ hai có 7 cách, người thứ ba có 6 cách.',
          'Bước 2: Nhân theo quy tắc nhân: 8 × 7 × 6 = 336.',
          'Bước 3: Kết luận có 336 nhóm khảo sát khác nhau.'
        ],
        badStep: 2,
        violations: [
          'Không chia cho 3! = 6 nên cùng một bộ 3 người (ví dụ An–Bình–Chi) bị đếm lặp 6 lần theo thứ tự gọi tên',
          'Lẽ ra người thứ hai và thứ ba vẫn có đủ 8 cách chọn (8³ = 512)',
          'Phải chia cho 3 thay vì chia cho 3! = 6'
        ],
        fixAsk: 'Số nhóm khảo sát 3 người thực sự khác nhau là bao nhiêu?',
        fixAnswer: 56, tol: 1e-6, pct: false, errorCode: 'order_overcount',
        explain: 'Ba người không phân vai đổi chỗ cho nhau được 3! = 6 cách vẫn là một nhóm: C(8, 3) = 336 / 6 = 56 nhóm.'
      },
      {
        title: 'Tình huống B · Cho phép trùng người khi phân vai khác nhau',
        problem: 'Đội có 6 kỹ sư, cần chọn 1 người làm Trưởng nhóm và 1 người khác làm Thư ký độc lập kiểm chéo. Có bao nhiêu cách phân công?',
        steps: [
          'Bước 1: Trưởng nhóm có 6 lựa chọn từ 6 kỹ sư.',
          'Bước 2: Thư ký cũng chọn từ đội 6 kỹ sư nên có 6 lựa chọn.',
          'Bước 3: Số cách phân công là 6 × 6 = 36 cách.'
        ],
        badStep: 1,
        violations: [
          'Không loại người đã làm Trưởng nhóm khỏi tập chọn Thư ký, vi phạm điều kiện hai người độc lập kiểm chéo',
          'Hai vai trò không phân biệt thứ tự nên phải chia cho 2! = 2 còn 18 cách',
          'Phải cộng 6 + 6 = 12 cách thay vì nhân'
        ],
        fixAsk: 'Số cách phân công hợp lệ là bao nhiêu?',
        fixAnswer: 30, tol: 1e-6, pct: false, errorCode: 'replacement_error',
        explain: 'Người đã nhận vai Trưởng nhóm không thể tự kiểm chéo mình: 6 × 5 = 30 cách.'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ n: 10, k: 3 }, { n: 9, k: 3 }, { n: 8, k: 4 }, { n: 7, k: 2 }], seed);
      const ans = comb(d.n, d.k);
      return {
        story: `Bối cảnh mới (Triển khai phần mềm): Hệ thống có ${d.n} dịch vụ vi mô. Kỹ sư muốn chọn đồng thời một gói gồm ${d.k} dịch vụ khác nhau để bật thử nghiệm cùng lúc trong đợt Canary (không phân thứ tự trước sau).`,
        ask: `Có bao nhiêu gói ${d.k} dịch vụ khác nhau có thể chọn?`,
        answer: ans, tol: 1e-6, pct: false, errorCode: 'order_overcount',
        wrongs: [[perm(d.n, d.k), 'order_overcount', 'Đó là số chuỗi bật lần lượt có thứ tự; gói bật đồng thời không phân biệt thứ tự nên phải chia k!.']],
        hint: 'Gói bật đồng thời chỉ quan tâm tập dịch vụ nào góp mặt → dùng tổ hợp C(n, k).',
        why: `C(${d.n}, ${d.k}) = ${perm(d.n, d.k)} / ${perm(d.k, d.k)} = ${ans} gói.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu cho bạn cùng lớp: khi nào bài toán chọn k người từ n người ra kết quả A(n, k), khi nào phải chia tiếp cho k! để thành C(n, k)?',
      criteria: [
        'Nêu phép thử kiểm tra trực tiếp: thử đổi chỗ 2 người trong nhóm vừa chọn xem phương án thực tế có thay đổi không.',
        'Nếu đổi chỗ làm đổi vai trò/trách nhiệm thì thứ tự có ý nghĩa → giữ A(n, k).',
        'Nếu đổi chỗ vẫn là cùng một tập người làm chung việc thì mỗi nhóm đang bị đếm k! lần → chia cho k!.'
      ],
      sample: 'Hãy lấy thử một nhóm vừa chọn rồi hoán đổi vị trí hai người: nếu việc ai làm vai nào thay đổi (như đổi Trưởng nhóm với Thư ký) thì đó là phương án mới nên dùng chỉnh hợp A(n, k). Nếu hoán đổi xong vẫn chỉ là cùng nhóm người đi làm chung một việc thì mỗi nhóm đã bị đếm lặp k! lần, nên phải chia cho k! để ra tổ hợp C(n, k).'
    }
  },

  '1.4': {
    title: 'Dựng mô hình xác suất hợp lệ & tách xác suất khỏi tần suất ngắn hạn',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { w: [5, 3, 2], names: ['A', 'B', 'C'], askIdx: 0 },
          { w: [4, 4, 2], names: ['A', 'B', 'C'], askIdx: 2 },
          { w: [6, 3, 3], names: ['A', 'B', 'C'], askIdx: 0 },
          { w: [3, 5, 2], names: ['A', 'B', 'C'], askIdx: 1 }
        ], seed);
        const tot = d.w[0] + d.w[1] + d.w[2];
        const p = d.w[d.askIdx] / tot;
        return {
          story: `Bạn thiết kế vòng quay điều phối tải cho 3 máy chủ A, B, C theo tỷ lệ diện tích (trọng số) lần lượt là ${d.w.join(' : ')}.`,
          buildAsk: 'Chọn đúng các tiên đề và tính chất bắt buộc để phân bố xác suất trên {A, B, C} hợp lệ:',
          pieces: [
            ['nonneg', 'Xác suất mỗi kết quả không âm: P(ω) ≥ 0'],
            ['sumOne', 'Tổng xác suất trên toàn bộ không gian mẫu Ω bằng đúng 1'],
            ['propWeight', 'Xác suất mỗi ô tỷ lệ với trọng số diện tích của ô đó trên tổng số phần'],
            ['shortFreq', 'Quay đúng 10 lượt bắt buộc số lần trúng phải khớp chính xác tỷ lệ lý thuyết']
          ],
          needPieces: ['nonneg', 'sumOne', 'propWeight'],
          calcAsk: `Xác suất lý thuyết để một yêu cầu đơn lẻ được điều phối vào máy ${d.names[d.askIdx]} là bao nhiêu? (Phân số, thập phân hoặc %, dung sai ±0,001):`,
          answer: p, tol: 0.001, pct: true,
          wrongs: [
            [1 / 3, 'equiprobable_bias', 'Có 3 máy nhưng trọng số diện tích khác nhau nên không thể gán mỗi máy 1/3.'],
            [d.w[d.askIdx] / (tot - d.w[d.askIdx]), 'odds_vs_prob', 'Bạn đang chia cho phần còn lại (tỷ số chênh odds) thay vì tổng toàn bộ các phần.']
          ],
          hint: 'Tổng số phần bằng tổng ba trọng số; xác suất của một máy là số phần của máy đó chia tổng số phần.',
          why: `Tổng trọng số là ${tot} phần, máy ${d.names[d.askIdx]} chiếm ${d.w[d.askIdx]} phần → P(${d.names[d.askIdx]}) = ${d.w[d.askIdx]}/${tot} = ${p.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Ngụy biện bù trừ tần suất ngắn hạn',
        problem: 'Vòng quay cân chuẩn có ô A chiếm 40% diện tích (P(A) = 0,4), các lượt quay độc lập. Trong 10 lượt đầu tiên đã ra tới 6 lần A. Hỏi ở lượt quay thứ 11, xác suất ra ô A là bao nhiêu?',
        steps: [
          'Bước 1: Theo mô hình, trong 20 lượt thì số lần ra A phải đúng bằng 20 × 0,4 = 8 lần.',
          'Bước 2: Vì 10 lượt đầu đã ra 6 lần A nên 10 lượt sau chỉ được ra thêm đúng 2 lần A.',
          'Bước 3: Suy ra xác suất ra A ở lượt thứ 11 giảm xuống còn 2 / 10 = 0,20.'
        ],
        badStep: 0,
        violations: [
          'Ép tần suất trong mẫu hữu hạn 20 lượt phải bằng khít kỳ vọng và quên các lượt quay độc lập không có trí nhớ bù trừ',
          'Tính sai 20 × 0,4 = 8',
          'Lẽ ra lượt 11 phải tăng lên 0,60 vì ô A đang vào cầu đỏ'
        ],
        fixAsk: 'Xác suất đúng để lượt quay thứ 11 trúng ô A là bao nhiêu?',
        fixAnswer: 0.4, tol: 0.001, pct: true, errorCode: 'gambler_fallacy',
        explain: 'Vòng quay không có trí nhớ: các lượt độc lập nên lượt thứ 11 vẫn có xác suất trúng A đúng bằng P(A) = 0,40 (40%). Luật số lớn là hội tụ khi số lượt tiến ra rất lớn, không phải bù trừ cưỡng bức.'
      },
      {
        title: 'Tình huống B · Gán đồng khả năng cho ba kết quả lệch trọng số',
        problem: 'Bộ cân bằng tải chia yêu cầu cho 3 cổng A, B, C theo trọng số cấu hình 5 : 3 : 2. Tính xác suất một yêu cầu rơi vào cổng A.',
        steps: [
          'Bước 1: Không gian mẫu của mỗi yêu cầu có 3 kết quả Ω = {A, B, C}.',
          'Bước 2: Áp dụng công thức cổ điển: cổng A là 1 kết quả trong 3 kết quả.',
          'Bước 3: Suy ra P(A) = 1 / 3 ≈ 33,33%.'
        ],
        badStep: 1,
        violations: [
          'Dùng công thức cổ điển 1/|Ω| khi ba kết quả trong Ω không đồng khả năng (trọng số 5 : 3 : 2)',
          'Chưa cộng thêm trường hợp yêu cầu không vào cổng nào',
          'Phải lấy 5 / (3 + 2) = 1,0'
        ],
        fixAsk: 'Xác suất đúng để yêu cầu vào cổng A là bao nhiêu?',
        fixAnswer: 0.5, tol: 0.001, pct: true, errorCode: 'equiprobable_bias',
        explain: 'Tổng trọng số là 5 + 3 + 2 = 10 phần; cổng A chiếm 5 phần nên P(A) = 5/10 = 0,50 (50%).'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ a: 6, b: 3, c: 1 }, { a: 5, b: 2, c: 3 }, { a: 4, b: 2, c: 2 }, { a: 9, b: 4, c: 3 }], seed);
      const tot = d.a + d.b + d.c;
      const ans = (d.a + d.b) / tot;
      return {
        story: `Bối cảnh mới (Cụm GPU suy luận): Bộ điều phối gửi mỗi truy vấn ngẫu nhiên theo trọng số ${d.a} : ${d.b} : ${d.c} vào 3 nút GPU-1, GPU-2, GPU-3. Trong 20 truy vấn vừa qua, GPU-3 tình cờ chưa nhận truy vấn nào.`,
        ask: `Ở truy vấn tiếp theo (độc lập), xác suất truy vấn được gửi vào GPU-1 HOẶC GPU-2 là bao nhiêu? (Phân số, thập phân hoặc %, dung sai ±0,001)`,
        answer: ans, tol: 0.001, pct: true, errorCode: 'gambler_fallacy',
        wrongs: [[2 / 3, 'equiprobable_bias', 'Ba nút GPU không có trọng số bằng nhau nên không lấy 2/3.']],
        hint: 'Mỗi truy vấn chỉ vào đúng 1 nút (xung khắc) và không phụ thuộc lịch sử 20 truy vấn trước.',
        why: `Hai nút đầu rời nhau chiếm ${d.a} + ${d.b} = ${d.a + d.b} trên ${tot} phần → xác suất là ${d.a + d.b}/${tot} = ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu cho bạn chưa học: xác suất theo mô hình khác gì với tần suất đếm được trong 10 lần thử, và vì sao quay 10 lần ra 7 lần A chưa chứng minh mô hình P(A) = 0,5 bị sai?',
      criteria: [
        'Tách rõ bản chất: xác suất là tham số cố định do cơ chế/mô hình quy định, còn tần suất k/n là kết quả ngẫu nhiên của một đợt thử hữu hạn.',
        'Giải thích ở cỡ mẫu nhỏ (n = 10), tần suất tự nhiên dao động mạnh quanh xác suất lý thuyết.',
        'Nêu xu hướng dài hạn: chỉ khi tăng n rất lớn mà tần suất vẫn lệch xa 0,5 một cách hệ thống mới nghi ngờ mô hình.'
      ],
      sample: 'Xác suất P(A) = 0,5 là tỷ lệ cơ hội cố định do cấu tạo vòng quay quy định trước, còn 7/10 chỉ là tần suất quan sát ngẫu nhiên trong một mẫu rất nhỏ 10 lượt. Với ít lượt thử, tần suất dao động lên xuống quanh 0,5 là hoàn toàn bình thường; chỉ khi quay hàng nghìn lượt mà tần suất vẫn tụ hội lệch hẳn khỏi 0,5 mới có bằng chứng vòng quay không cân.'
    }
  },

  '1.5': {
    title: 'Công thức cộng xác suất & báo cáo lỗi trùng từ hai nguồn',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 200, a: 48, b: 30, j: 12 },
          { n: 250, a: 50, b: 40, j: 15 },
          { n: 100, a: 28, b: 22, j: 10 },
          { n: 400, a: 80, b: 60, j: 20 }
        ], seed);
        const ans = (d.a + d.b - d.j) / d.n;
        return {
          story: `Nhật ký kiểm thử ${d.n} phiên ứng dụng ghi nhận: ${d.a} phiên gặp lỗi giao diện (A), ${d.b} phiên gặp lỗi API (B), trong đó ${d.j} phiên gặp đồng thời cả hai lỗi.`,
          buildAsk: 'Chọn các hạng tử cần đưa vào biểu thức tính P(gặp ít nhất một lỗi) = P(A ∪ B):',
          pieces: [
            ['pA', 'Cộng xác suất biên P(A)'],
            ['pB', 'Cộng xác suất biên P(B)'],
            ['subAB', 'Trừ xác suất giao P(A ∩ B) một lần'],
            ['sub2AB', 'Trừ xác suất giao P(A ∩ B) hai lần']
          ],
          needPieces: ['pA', 'pB', 'subAB'],
          calcAsk: 'Xác suất chọn ngẫu nhiên 1 phiên gặp ÍT NHẤT MỘT lỗi là bao nhiêu? (Phân số, thập phân hoặc %, dung sai ±0,001):',
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [(d.a + d.b) / d.n, 'add_without_overlap', 'Bạn cộng thẳng P(A) + P(B) khiến nhóm gặp cả hai lỗi bị tính hai lần.'],
            [(d.a + d.b - 2 * d.j) / d.n, 'only_one_vs_at_least_one', 'Trừ 2 lần giao là xác suất chỉ gặp ĐÚNG MỘT lỗi, bỏ sót phiên bị cả hai lỗi.']
          ],
          hint: 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
          why: `P(A ∪ B) = (${d.a} + ${d.b} − ${d.j}) / ${d.n} = ${d.a + d.b - d.j}/${d.n} = ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Cộng hai lần phần giao dương',
        problem: 'Trong một đợt kiểm thử hệ thống, 24% phiên bị chậm mạng, 15% phiên bị lỗi giải mã JSON, và 6% phiên bị đồng thời cả hai lỗi. Tính tỷ lệ phiên gặp ít nhất một trong hai sự cố.',
        steps: [
          'Bước 1: Gọi A là biến cố chậm mạng (P(A) = 0,24), B là lỗi JSON (P(B) = 0,15).',
          'Bước 2: Biến cố “gặp ít nhất một sự cố” là hợp A ∪ B nên lấy P(A) + P(B).',
          'Bước 3: Tính được 24% + 15% = 39% phiên gặp sự cố.'
        ],
        badStep: 1,
        violations: [
          'Áp dụng công thức cộng xung khắc P(A) + P(B) khi hai biến cố có giao dương P(A ∩ B) = 6% > 0',
          'Lẽ ra phải nhân 0,24 × 0,15 = 3,6%',
          'Phải cộng thêm 6% thành 45%'
        ],
        fixAsk: 'Tỷ lệ đúng của các phiên gặp ít nhất một sự cố là bao nhiêu? (Thập phân hoặc %, dung sai ±0,001):',
        fixAnswer: 0.33, tol: 0.001, pct: true, errorCode: 'add_without_overlap',
        explain: '6% phiên bị cả hai sự cố đã nằm trong cả 24% lẫn 15%: P(A ∪ B) = 0,24 + 0,15 − 0,06 = 0,33 (33%).'
      },
      {
        title: 'Tình huống B · Lấy biến cố đối sai cho “không gặp lỗi nào”',
        problem: 'Cùng hệ thống trên (24% chậm mạng, 15% lỗi JSON, 6% bị cả hai). Tính xác suất một phiên hoàn toàn KHÔNG gặp lỗi nào trong hai lỗi.',
        steps: [
          'Bước 1: Biến cố gặp cả hai lỗi có xác suất P(A ∩ B) = 0,06.',
          'Bước 2: Lấy biến cố đối 1 − P(A ∩ B) = 1 − 0,06.',
          'Bước 3: Kết luận 94% phiên không gặp lỗi nào.'
        ],
        badStep: 1,
        violations: [
          'Lấy phần bù của phần giao 1 − P(A ∩ B) thay vì phần bù của hợp 1 − P(A ∪ B)',
          'Lẽ ra phải lấy (1 − 0,24) + (1 − 0,15) = 1,61',
          'Không thể tính được biến cố đối khi hai lỗi không độc lập'
        ],
        fixAsk: 'Xác suất đúng để một phiên không gặp lỗi nào là bao nhiêu?',
        fixAnswer: 0.67, tol: 0.001, pct: true, errorCode: 'demorgan_confusion',
        explain: 'Không gặp lỗi nào là đối của “gặp ít nhất một lỗi”: 1 − P(A ∪ B) = 1 − 0,33 = 0,67 (67%).'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ a: 0.18, b: 0.14, j: 0.05 }, { a: 0.22, b: 0.16, j: 0.08 }, { a: 0.15, b: 0.12, j: 0.04 }, { a: 0.30, b: 0.20, j: 0.10 }], seed);
      const ans = 1 - (d.a + d.b - d.j);
      return {
        story: `Bối cảnh mới (Kho vận): Kiểm tra kiện hàng nhập kho thấy ${(d.a * 100).toFixed(0)}% kiện bị móp vỏ ngoài, ${(d.b * 100).toFixed(0)}% kiện bị ẩm nhãn, và ${(d.j * 100).toFixed(0)}% kiện bị cả hai lỗi.`,
        ask: 'Xác suất chọn ngẫu nhiên 1 kiện đạt chuẩn (KHÔNG bị móp vỏ và KHÔNG bị ẩm nhãn) là bao nhiêu?',
        answer: ans, tol: 0.001, pct: true, errorCode: 'add_without_overlap',
        wrongs: [[d.a + d.b - d.j, 'complement_missing', 'Đó là xác suất bị ít nhất một lỗi; đề hỏi kiện ĐẠT CHUẨN không bị lỗi nào.']],
        hint: 'Tính P(bị ít nhất một lỗi) = P(A) + P(B) − P(A ∩ B), rồi lấy 1 trừ đi kết quả đó.',
        why: `P(ít nhất 1 lỗi) = ${(d.a + d.b - d.j).toFixed(2).replace('.', ',')} → P(đạt chuẩn) = 1 − ${(d.a + d.b - d.j).toFixed(2).replace('.', ',')} = ${ans.toFixed(2).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao P(A ∪ B) phải trừ đi P(A ∩ B), và trong trường hợp đặc biệt nào ta mới được cộng thẳng P(A) + P(B)?',
      criteria: [
        'Giải thích mỗi phần tử thuộc A ∩ B xuất hiện một lần trong P(A) và một lần nữa trong P(B) nên bị đếm gấp đôi.',
        'Trừ một lần P(A ∩ B) giúp phần giao được tính đúng một lần.',
        'Nêu điều kiện đặc biệt: chỉ cộng thẳng khi A và B xung khắc (không thể cùng xảy ra, P(A ∩ B) = 0).'
      ],
      sample: 'Khi cộng P(A) + P(B), mọi trường hợp xảy ra đồng thời cả A lẫn B đã được tính một lần trong A và thêm một lần nữa trong B. Vì vậy ta phải trừ đi đúng một lần P(A ∩ B) để mỗi kết quả trong hợp chỉ được tính một lần; chỉ khi A và B xung khắc (P(A ∩ B) = 0) thì mới được cộng thẳng.'
    }
  },

  '1.6': {
    title: 'Thu hẹp nhóm tham chiếu & chống đảo chiều điều kiện',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 1000, flag: 80, tp: 60, missed: 40 },
          { n: 800, flag: 100, tp: 75, missed: 50 },
          { n: 1200, flag: 120, tp: 90, missed: 60 },
          { n: 500, flag: 50, tp: 35, missed: 35 }
        ], seed);
        const ans = d.tp / d.flag;
        return {
          story: `Trong ${d.n} phiên truy cập, hệ thống bật cảnh báo ở ${d.flag} phiên; kiểm tra lại thấy ${d.tp} phiên trong nhóm cảnh báo là tấn công thật. Ngoài ra ở ${d.n - d.flag} phiên không cảnh báo vẫn còn lọt ${d.missed} phiên tấn công thật.`,
          buildAsk: 'Để tính P(Tấn công thật | Có cảnh báo), chọn đúng tử số và mẫu số tham chiếu:',
          pieces: [
            ['numJoint', `Số phiên vừa có cảnh báo vừa là tấn công thật (${d.tp})`],
            ['denFlag', `Số phiên có cảnh báo (${d.flag})`],
            ['denTotal', `Số phiên truy cập (${d.n})`],
            ['denReal', `Số phiên tấn công thật (${d.tp + d.missed})`]
          ],
          needPieces: ['numJoint', 'denFlag'],
          calcAsk: 'Tính P(Tấn công thật | Có cảnh báo) (phân số, thập phân hoặc %, dung sai ±0,001):',
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [d.tp / (d.tp + d.missed), 'condition_inversion', `Bạn chia cho ${d.tp + d.missed}: đó là chiều ngược lại P(Có cảnh báo | Tấn công thật).`],
            [d.tp / d.n, 'joint_vs_conditional', `Bạn chia cho ${d.n}: đó là xác suất đồng thời P(Tấn công ∩ Cảnh báo) trên toàn bộ hệ thống.`]
          ],
          hint: 'Sau dấu gạch đứng “| Có cảnh báo” là điều kiện đã biết → thu hẹp không gian mẫu về đúng nhóm Có cảnh báo.',
          why: `Chỉ xét ${d.flag} phiên có cảnh báo, trong đó ${d.tp} phiên là tấn công thật → P(Tấn công | Cảnh báo) = ${d.tp}/${d.flag} = ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Đảo điều kiện P(A | B) thành P(B | A)',
        problem: 'Trong 1.000 ảnh kiểm tra có 100 ảnh lỗi thật (gồm 60 ảnh bị máy gắn cờ và 40 ảnh máy bỏ sót) và 900 ảnh bình thường (gồm 20 ảnh bị máy gắn cờ nhầm và 880 ảnh không cờ). Hỏi: trong các ảnh BỊ GẮN CỜ, tỷ lệ ảnh lỗi thật là bao nhiêu?',
        steps: [
          'Bước 1: Số ảnh vừa bị gắn cờ vừa là ảnh lỗi thật là 60 ảnh.',
          'Bước 2: Tổng số ảnh lỗi thật trong cả đợt là 60 + 40 = 100 ảnh.',
          'Bước 3: Vậy xác suất cần tìm là 60 / 100 = 60%.'
        ],
        badStep: 1,
        violations: [
          'Lấy mẫu số là tổng ảnh lỗi thật (100) thay vì nhóm điều kiện đã biết là tổng ảnh bị gắn cờ (60 + 20 = 80)',
          'Chưa chia cho tổng 1.000 ảnh của toàn bộ lô',
          'Quên cộng thêm 20 ảnh gắn cờ nhầm vào tử số'
        ],
        fixAsk: 'Tỷ lệ ảnh lỗi thật TRONG nhóm ảnh bị gắn cờ là bao nhiêu?',
        fixAnswer: 0.75, tol: 0.001, pct: true, errorCode: 'condition_inversion',
        explain: 'Nhóm đã biết là “bị gắn cờ” có 60 + 20 = 80 ảnh; trong đó 60 ảnh lỗi thật → P(Lỗi | Có cờ) = 60/80 = 0,75 (75%), còn 60/100 = 60% là P(Có cờ | Lỗi).'
      },
      {
        title: 'Tình huống B · Không thu hẹp mẫu số khi đã có điều kiện',
        problem: 'Có 1.000 ảnh kiểm tra: 100 ảnh lỗi thật và 900 ảnh bình thường; máy gắn cờ 80 ảnh, trong đó 60 ảnh lỗi thật. Một kỹ thuật viên chỉ mở danh sách 80 ảnh bị gắn cờ và chọn đều 1 ảnh trong danh sách đó. Xác suất ảnh chọn ra là ảnh lỗi thật?',
        steps: [
          'Bước 1: Có 60 ảnh vừa bị gắn cờ vừa là ảnh lỗi thật.',
          'Bước 2: Lô gốc có tất cả 1.000 ảnh.',
          'Bước 3: Xác suất cần tìm là 60 / 1.000 = 6%.'
        ],
        badStep: 1,
        violations: [
          'Giữ nguyên mẫu số 1.000 của toàn bộ lô thay vì thu hẹp về danh sách 80 ảnh bị gắn cờ đang rút mẫu',
          'Lẽ ra phải chia cho 900 ảnh bình thường',
          'Tử số phải là 100 ảnh lỗi thật'
        ],
        fixAsk: 'Xác suất đúng khi chọn đều từ danh sách 80 ảnh bị gắn cờ là bao nhiêu?',
        fixAnswer: 0.75, tol: 0.001, pct: true, errorCode: 'joint_vs_conditional',
        explain: '920 ảnh không cờ đã bị loại khỏi danh sách chọn; mẫu số mới là 80 ảnh có cờ → 60/80 = 0,75 (75%).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { N: 600, hiRisk: 120, badInHi: 48, badInLo: 12 },
        { N: 1000, hiRisk: 200, badInHi: 70, badInLo: 30 },
        { N: 800, hiRisk: 160, badInHi: 64, badInLo: 16 },
        { N: 500, hiRisk: 100, badInHi: 45, badInLo: 15 }
      ], seed);
      const ans = d.badInHi / (d.badInHi + d.badInLo);
      return {
        story: `Bối cảnh mới (Thẩm định tín dụng): Ngân hàng theo dõi ${d.N} khoản vay: ${d.hiRisk} khoản từng bị chấm “rủi ro cao” (sau đó có ${d.badInHi} khoản quá hạn thật) và ${d.N - d.hiRisk} khoản chấm “rủi ro thấp” (vẫn có ${d.badInLo} khoản quá hạn thật).`,
        ask: 'Đổi chiều câu hỏi: TRONG TẤT CẢ các khoản vay bị quá hạn thật, tỷ lệ khoản vay trước đó đã được chấm “rủi ro cao” là bao nhiêu?',
        answer: ans, tol: 0.001, pct: true, errorCode: 'condition_inversion',
        wrongs: [[d.badInHi / d.hiRisk, 'condition_inversion', `Bạn chia cho ${d.hiRisk}: đó là P(Quá hạn | Rủi ro cao), ngược với điều kiện đề đang hỏi.`]],
        hint: 'Đọc kỹ nhóm đứng sau chữ “TRONG TẤT CẢ…”: tổng số khoản quá hạn thật ở cả hai nhóm là mẫu số.',
        why: `Tổng số khoản quá hạn thật là ${d.badInHi} + ${d.badInLo} = ${d.badInHi + d.badInLo}. Trong đó ${d.badInHi} khoản từng chấm rủi ro cao → ${d.badInHi}/${d.badInHi + d.badInLo} = ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: P(A | B) khác P(B | A) và khác P(A ∩ B) ở điểm cốt lõi nào? Khi chỉ biết 50 thư có cờ chứa 45 thư rác, vì sao chưa thể tính P(Có cờ | Rác)?',
      criteria: [
        'Chỉ ra cả ba đại lượng có cùng phần giao A ∩ B ở tử số nhưng khác hẳn mẫu số tham chiếu.',
        'P(A ∩ B) chia cho toàn bộ tổng thể Ω; P(A | B) chia cho nhóm B; P(B | A) chia cho nhóm A.',
        'Giải thích thiếu dữ kiện: muốn tính P(Có cờ | Rác) phải biết tổng số thư rác (kể cả thư rác lọt lưới không bị gắn cờ).'
      ],
      sample: 'Ba xác suất này cùng đếm phần giao A ∩ B ở tử số nhưng chia cho ba mẫu số hoàn toàn khác nhau: P(A ∩ B) chia cho cả tổng thể, P(A | B) chỉ chia cho nhóm B, còn P(B | A) chia cho nhóm A. Nếu chỉ biết 50 thư có cờ chứa 45 thư rác thì mới biết P(Rác | Có cờ) = 45/50, còn muốn tính chiều ngược lại P(Có cờ | Rác) bắt buộc phải biết thêm có bao nhiêu thư rác đã lọt qua không bị gắn cờ.'
    }
  },

  '1.7': {
    title: 'Dựng bảng độc lập có giao dương & phân biệt với xung khắc',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { N: 200, a: 80, b: 50 },
          { N: 100, a: 60, b: 40 },
          { N: 300, a: 120, b: 75 },
          { N: 250, a: 100, b: 50 }
        ], seed);
        const joint = (d.a * d.b) / d.N;
        return {
          story: `Khảo sát ${d.N} người dùng có ${d.a} người dùng giao diện tối (A) và ${d.b} người hoàn tất đơn hàng (B). Bạn cần dựng bảng 2×2 sao cho hai biến cố A và B ĐỘC LẬP chính xác với nhau.`,
          buildAsk: 'Chọn đúng các mệnh đề đặc trưng cho hai biến cố A, B độc lập có xác suất dương:',
          pieces: [
            ['prodRule', 'Xác suất đồng thời bằng tích: P(A ∩ B) = P(A) · P(B) > 0'],
            ['sameRate', 'Tỷ lệ B trong nhóm A bằng đúng tỷ lệ B trên toàn bộ tổng thể: P(B | A) = P(B)'],
            ['disjointZero', 'Hai biến cố không thể cùng xảy ra nên ô giao phải bằng 0'],
            ['equalMarg', 'Bắt buộc P(A) phải bằng P(B)']
          ],
          needPieces: ['prodRule', 'sameRate'],
          calcAsk: `Để A và B độc lập trong bảng ${d.N} người này, ô giao “vừa dùng giao diện tối vừa hoàn tất đơn” phải có đúng bao nhiêu người?`,
          answer: joint, tol: 1e-6, pct: false, unit: 'người',
          wrongs: [
            [0, 'indep_is_disjoint', 'Đặt ô giao bằng 0 làm hai biến cố xung khắc (biết A xảy ra thì xác suất B tụt từ >0 về 0, tức phụ thuộc chặt!).'],
            [Math.min(d.a, d.b), 'max_overlap', 'Đó là trường hợp tập nhỏ nằm trọn trong tập lớn, phụ thuộc hoàn toàn.']
          ],
          hint: 'Tỷ lệ B chung là |B|/N; để độc lập, trong |A| người dùng giao diện tối cũng phải có đúng tỷ lệ đó hoàn tất đơn.',
          why: `P(A) = ${d.a}/${d.N}, P(B) = ${d.b}/${d.N} → khi độc lập, số người ở ô giao là ${d.N} × (${d.a}/${d.N}) × (${d.b}/${d.N}) = ${joint} người (> 0).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Cho rằng độc lập nghĩa là xung khắc (giao bằng 0)',
        problem: 'Hai máy chủ A và B đặt ở hai trung tâm dữ liệu độc lập. Trong một ngày bão tải, P(A quá tải) = 0,20 và P(B quá tải) = 0,30. Tìm xác suất cả hai máy cùng quá tải trong ngày đó.',
        steps: [
          'Bước 1: Đề cho hoạt động của máy A và máy B độc lập với nhau.',
          'Bước 2: Vì hai máy độc lập, không liên quan nhau nên chúng không thể quá tải trùng nhau.',
          'Bước 3: Suy ra P(A ∩ B) = 0.'
        ],
        badStep: 1,
        violations: [
          'Nhầm “độc lập” (P(A ∩ B) = P(A)P(B)) với “xung khắc” (P(A ∩ B) = 0)',
          'Lẽ ra phải cộng 0,20 + 0,30 = 0,50',
          'Không thể tính được nếu không biết máy nào quá tải trước'
        ],
        fixAsk: 'Xác suất đúng để cả hai máy độc lập cùng quá tải là bao nhiêu?',
        fixAnswer: 0.06, tol: 0.001, pct: true, errorCode: 'indep_is_disjoint',
        explain: 'Độc lập nghĩa là máy A quá tải không cản cũng không kéo máy B: P(A ∩ B) = 0,20 × 0,30 = 0,06 (6%). Nếu P(A ∩ B) = 0 với P(A), P(B) > 0 thì chúng lại phụ thuộc nhau!'
      },
      {
        title: 'Tình huống B · Quên trừ phần giao khi tính hợp hai biến cố độc lập',
        problem: 'Vẫn hai máy độc lập với P(A quá tải) = 0,20 và P(B quá tải) = 0,30. Tính xác suất có ÍT NHẤT MỘT máy bị quá tải.',
        steps: [
          'Bước 1: P(A) = 0,20 và P(B) = 0,30.',
          'Bước 2: Vì A và B độc lập nên P(A ∪ B) = P(A) + P(B).',
          'Bước 3: Kết quả P(A ∪ B) = 0,20 + 0,30 = 0,50.'
        ],
        badStep: 1,
        violations: [
          'Cộng thẳng P(A) + P(B) mà quên trừ phần giao P(A ∩ B) = 0,06 > 0 của hai biến cố độc lập',
          'Lẽ ra P(A ∪ B) phải bằng 0,20 × 0,30 = 0,06',
          'Phải lấy trung bình (0,20 + 0,30)/2 = 0,25'
        ],
        fixAsk: 'Xác suất đúng có ít nhất một máy quá tải là bao nhiêu?',
        fixAnswer: 0.44, tol: 0.001, pct: true, errorCode: 'add_without_overlap',
        explain: 'P(A ∪ B) = 0,20 + 0,30 − 0,20×0,30 = 0,44 (hoặc bằng biến cố đối 1 − 0,80×0,70 = 1 − 0,56 = 0,44).'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ p1: 0.1, p2: 0.2 }, { p1: 0.2, p2: 0.25 }, { p1: 0.15, p2: 0.2 }, { p1: 0.3, p2: 0.1 }], seed);
      const ans = 1 - d.p1 * d.p2;
      return {
        story: `Bối cảnh mới (Độ tin cậy cảm biến kép): Phòng máy lắp 1 cảm biến khói (xác suất hỏng độc lập ${d.p1}) và 1 cảm biến nhiệt nguồn riêng (xác suất hỏng độc lập ${d.p2}). Hệ thống báo cháy vẫn hoạt động nếu CÓ ÍT NHẤT MỘT cảm biến không hỏng.`,
        ask: 'Xác suất hệ thống báo cháy vẫn hoạt động khi có sự cố là bao nhiêu? (Dung sai ±0,001)',
        answer: ans, tol: 0.001, pct: true, errorCode: 'indep_is_disjoint',
        wrongs: [[d.p1 * d.p2, 'complement_missing', 'Đó là xác suất cả hai cảm biến cùng hỏng (hệ thống tê liệt), chưa lấy phần bù.']],
        hint: 'Hệ thống chỉ tê liệt khi CẢ HAI cảm biến độc lập cùng hỏng: P(hoạt động) = 1 − P(hỏng 1)·P(hỏng 2).',
        why: `Xác suất cả hai cùng hỏng là ${d.p1} × ${d.p2} = ${(d.p1 * d.p2).toFixed(4).replace('.', ',')} → xác suất ít nhất một cảm biến hoạt động là 1 − ${(d.p1 * d.p2).toFixed(4).replace('.', ',')} = ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao hai biến cố có xác suất dương mà XUNG KHẮC thì chắc chắn KHÔNG thể ĐỘC LẬP?',
      criteria: [
        'Nêu nghĩa của xung khắc: hai biến cố không thể cùng xảy ra (P(A ∩ B) = 0).',
        'Thử đặt giả sử biết A đã xảy ra: lập tức biết chắc B không thể xảy ra nữa → P(B | A) = 0.',
        'Đối chiếu với độc lập: ban đầu P(B) > 0 mà biết A làm P(B | A) tụt về 0 (khác P(B)), nên A đã làm thay đổi hoàn toàn thông tin về B.'
      ],
      sample: 'Khi A và B xung khắc (với P(A), P(B) > 0), chúng không bao giờ xảy ra cùng lúc. Vì vậy nếu ta biết A vừa xảy ra thì xác suất của B lập tức tụt từ P(B) > 0 xuống còn 0 — tức việc biết A đã thay đổi hoàn toàn khả năng của B, trái ngược với định nghĩa độc lập P(B | A) = P(B).'
    }
  },

  '1.8': {
    title: 'Công thức xác suất toàn phần trên phân hoạch khác quy mô',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { w1: 0.75, p1: 0.02, w2: 0.25, p2: 0.06 },
          { w1: 0.80, p1: 0.01, w2: 0.20, p2: 0.06 },
          { w1: 0.70, p1: 0.03, w2: 0.30, p2: 0.08 },
          { w1: 0.60, p1: 0.02, w2: 0.40, p2: 0.07 }
        ], seed);
        const ans = d.w1 * d.p1 + d.w2 * d.p2;
        return {
          story: `Kho tổng gộp sản phẩm từ hai dây chuyền: Dây chuyền A đóng góp ${(d.w1 * 100).toFixed(0)}% sản lượng (tỷ lệ lỗi ${(d.p1 * 100).toFixed(0)}%), Dây chuyền B đóng góp ${(d.w2 * 100).toFixed(0)}% sản lượng (tỷ lệ lỗi ${(d.p2 * 100).toFixed(0)}%). Mỗi sản phẩm thuộc đúng một dây chuyền.`,
          buildAsk: 'Chọn đủ các điều kiện và bước để áp dụng đúng công thức xác suất toàn phần:',
          pieces: [
            ['partition', 'Hai nguồn A, B xung khắc từng đôi và hợp lại phủ kín 100% kho (phân hoạch)'],
            ['weighted', 'Nhân tỷ lệ lỗi trong từng nguồn với đúng tỷ trọng sản lượng của nguồn đó rồi cộng lại'],
            ['simpleAvg', 'Lấy trung bình cộng trực tiếp hai tỷ lệ lỗi (p₁ + p₂)/2'],
            ['rawAdd', 'Cộng thẳng hai tỷ lệ lỗi có điều kiện p₁ + p₂']
          ],
          needPieces: ['partition', 'weighted'],
          calcAsk: 'Xác suất chọn ngẫu nhiên 1 sản phẩm từ kho tổng gặp sản phẩm lỗi là bao nhiêu? (Thập phân hoặc %, dung sai ±0,0005):',
          answer: ans, tol: 0.0005, pct: true,
          wrongs: [
            [(d.p1 + d.p2) / 2, 'unweighted_average', 'Trung bình cộng không trọng số bỏ qua việc dây chuyền A chiếm tỷ trọng lớn hơn nhiều.'],
            [d.p1 + d.p2, 'cond_sum_error', 'Hai tỷ lệ lỗi thuộc hai mẫu số khác nhau nên không cộng thẳng được.']
          ],
          hint: 'P(Lỗi) = P(A)·P(Lỗi | A) + P(B)·P(Lỗi | B).',
          why: `P(Lỗi) = ${d.w1}×${d.p1} + ${d.w2}×${d.p2} = ${ans.toFixed(4).replace('.', ',')} (${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Lấy trung bình cộng khi hai nguồn khác quy mô',
        problem: 'Nhà máy nhận 80% chip từ Nguồn 1 (tỷ lệ lỗi 2%) và 20% chip từ Nguồn 2 (tỷ lệ lỗi 12%). Chọn đều 1 con chip trong lô gộp, tính xác suất chip bị lỗi.',
        steps: [
          'Bước 1: Tỷ lệ lỗi của Nguồn 1 là 2%, của Nguồn 2 là 12%.',
          'Bước 2: Tỷ lệ lỗi trung bình của hai nguồn là (2% + 12%) / 2 = 7%.',
          'Bước 3: Kết luận xác suất chọn phải chip lỗi là 7%.'
        ],
        badStep: 1,
        violations: [
          'Bỏ qua trọng số quy mô 80% và 20%, đánh đồng hai nguồn như thể đóng góp 50%–50%',
          'Lẽ ra phải nhân 2% × 12% = 0,24%',
          'Thiếu tỷ lệ chip lỗi đồng thời ở cả hai nguồn'
        ],
        fixAsk: 'Tỷ lệ lỗi đúng của lô gộp là bao nhiêu? (Thập phân hoặc %, dung sai ±0,0005):',
        fixAnswer: 0.04, tol: 0.0005, pct: true, errorCode: 'unweighted_average',
        explain: '0,80 × 0,02 + 0,20 × 0,12 = 0,016 + 0,024 = 0,04 (4%), thấp hơn nhiều so với 7% vì 80% lô đến từ nguồn ít lỗi.'
      },
      {
        title: 'Tình huống B · Gộp thiếu một nhánh trong phân hoạch',
        problem: 'Hệ thống gọi 3 mô hình: M1 xử lý 50% yêu cầu (lỗi 2%), M2 xử lý 30% (lỗi 5%), M3 dự phòng xử lý 20% còn lại (lỗi 10%). Tính tỷ lệ lỗi toàn hệ thống.',
        steps: [
          'Bước 1: Hai mô hình chính M1 và M2 có phần góp lỗi là 0,50×0,02 + 0,30×0,05 = 0,01 + 0,015 = 0,025.',
          'Bước 2: Vì M3 chỉ là nhánh dự phòng nên không đưa vào phân hoạch chính.',
          'Bước 3: Báo cáo tỷ lệ lỗi toàn hệ thống là 2,5%.'
        ],
        badStep: 1,
        violations: [
          'Phân hoạch chưa phủ kín không gian mẫu (0,50 + 0,30 = 0,80 < 1), bỏ sót 20% lưu lượng qua M3 vốn có tỷ lệ lỗi cao',
          'Không được cộng 0,01 với 0,015 vì M1 và M2 không độc lập',
          'Phải chia 0,025 cho 2 mô hình còn 1,25%'
        ],
        fixAsk: 'Tỷ lệ lỗi đúng của toàn bộ 100% lưu lượng hệ thống là bao nhiêu?',
        fixAnswer: 0.045, tol: 0.0005, pct: true, errorCode: 'incomplete_partition',
        explain: 'Cộng đủ cả 3 nhánh rời nhau phủ kín 100%: 0,01 + 0,015 + 0,20×0,10 = 0,045 (4,5%).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { w1: 0.5, p1: 0.04, w2: 0.3, p2: 0.10, w3: 0.2, p3: 0.15 },
        { w1: 0.6, p1: 0.05, w2: 0.25, p2: 0.08, w3: 0.15, p3: 0.20 },
        { w1: 0.5, p1: 0.02, w2: 0.4, p2: 0.05, w3: 0.1, p3: 0.20 },
        { w1: 0.7, p1: 0.03, w2: 0.2, p2: 0.10, w3: 0.1, p3: 0.19 }
      ], seed);
      const ans = d.w1 * d.p1 + d.w2 * d.p2 + d.w3 * d.p3;
      return {
        story: `Bối cảnh mới (Phân luồng khám bệnh): Bệnh nhân đến khoa cấp cứu thuộc đúng một trong 3 mức phân loại: Nhẹ chiếm ${(d.w1 * 100).toFixed(0)}% (tỷ lệ phải nhập viện ${(d.p1 * 100).toFixed(0)}%), Vừa chiếm ${(d.w2 * 100).toFixed(0)}% (nhập viện ${(d.p2 * 100).toFixed(0)}%), Nặng chiếm ${(d.w3 * 100).toFixed(0)}% (nhập viện ${(d.p3 * 100).toFixed(0)}%).`,
        ask: 'Xác suất một bệnh nhân bất kỳ đến khoa phải nhập viện là bao nhiêu?',
        answer: ans, tol: 0.0005, pct: true, errorCode: 'unweighted_average',
        wrongs: [[(d.p1 + d.p2 + d.p3) / 3, 'unweighted_average', 'Ba mức không có số bệnh nhân bằng nhau nên không lấy trung bình cộng chia 3.']],
        hint: 'Nhân tỷ trọng từng mức với tỷ lệ nhập viện trong mức đó rồi cộng đủ 3 nhánh.',
        why: `Tổng có trọng số = ${ans.toFixed(4).replace('.', ',')} (${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: hai điều kiện nào giúp một họ các nguồn {B₁, B₂, …, Bₖ} trở thành một “phân hoạch” hợp lệ để áp dụng công thức xác suất toàn phần?',
      criteria: [
        'Điều kiện 1 (Rời nhau / xung khắc từng đôi): không phần tử nào thuộc hai nguồn cùng lúc để khi cộng không bị trùng.',
        'Điều kiện 2 (Phủ kín Ω): tổng tỷ trọng các nguồn phải bằng 100% để không bỏ sót trường hợp nào.',
        'Giải thích ý nghĩa công thức: kết quả là trung bình có trọng số theo quy mô từng nguồn, không phải trung bình cộng giản đơn.'
      ],
      sample: 'Để dùng công thức xác suất toàn phần, các nhánh {B₁, …, Bₖ} phải rời nhau từng đôi (mỗi đối tượng chỉ đi qua đúng một nhánh, không đếm trùng) và hợp lại phủ kín 100% tổng thể (không bỏ sót nhánh nào). Khi đó tỷ lệ chung là tổng có trọng số P(Bᵢ)·P(A | Bᵢ), phản ánh đúng quy mô lớn nhỏ của từng nguồn.'
    }
  },

  /* ==================== CHƯƠNG 2 ==================== */
  '2.1': {
    title: 'Tự lập bảng sàng lọc 2×2 & suy luận ngược Bayes',
    model: { kind: 'bayes21', variants: BAYES21_VARIANTS },
    errors: [
      {
        title: 'Tình huống A · Nhầm độ nhạy 90/100 với xác suất sau cảnh báo 90/585',
        problem: 'Trong 10.000 email có 1% là thư rác (100 thư rác, 9.900 thư thường). Bộ lọc bắt đúng 90% thư rác (TPR = 90%) và gắn cờ nhầm 5% thư thường (FPR = 5%). Khi một email bị gắn cờ, xác suất nó thật sự là thư rác là bao nhiêu?',
        steps: [
          'Bước 1: Trong 100 thư rác, bộ lọc bắt đúng 90% tức 90 thư rác bị gắn cờ.',
          'Bước 2: Vì bộ lọc có độ nhạy bắt đúng 90% nên hễ email bị gắn cờ thì khả năng là rác bằng 90/100.',
          'Bước 3: Kết luận P(Rác | Bị gắn cờ) = 90%.'
        ],
        badStep: 1,
        violations: [
          'Đảo điều kiện P(Có cờ | Rác) = 90/100 thành P(Rác | Có cờ), bỏ quên 495 thư thường bị gắn cờ nhầm trong mẫu số 585',
          'Lẽ ra phải lấy 100% − 5% = 95%',
          'Quên nhân 90% với 95%'
        ],
        fixAsk: 'Tính xác suất đúng P(Rác | Bị gắn cờ) (chấp nhận phân số 90/585, số thập phân hoặc %, dung sai ±0,002):',
        fixAnswer: 90 / 585, tol: 0.002, pct: true, errorCode: 'bayes_inversion',
        explain: 'Trong 9.900 thư thường có 5% = 495 thư bị gắn cờ nhầm → tổng thư bị gắn cờ là 90 + 495 = 585. Vậy P(Rác | Có cờ) = 90/585 ≈ 0,1538 (15,38%).'
      },
      {
        title: 'Tình huống B · Bỏ qua tỷ lệ nền (base-rate neglect)',
        problem: 'Cùng hệ thống lọc 10.000 email (tỷ lệ nền thư rác 1%, bắt đúng TPR = 90%, báo nhầm FPR = 5%). Một bạn dùng công thức tỷ số trực tiếp giữa TPR và FPR như sau:',
        steps: [
          'Bước 1: Khả năng gắn cờ khi là rác là 0,90; khả năng gắn cờ khi là thư thường là 0,05.',
          'Bước 2: Tính tỷ trọng của nhánh rác trên tổng hai tỷ lệ: 0,90 / (0,90 + 0,05).',
          'Bước 3: Suy ra xác suất email có cờ là rác bằng 0,90 / 0,95 ≈ 94,74%.'
        ],
        badStep: 1,
        violations: [
          'Bỏ qua tỷ lệ nền P(Rác) = 0,01 và P(Thường) = 0,99 (công thức 0,90/(0,90+0,05) ngầm giả định rác và thư thường đông ngang nhau 50%–50%)',
          'Lẽ ra phải lấy 0,05 / (0,90 + 0,05)',
          'Phải chia 0,90 cho 10.000 email'
        ],
        fixAsk: 'Khi nhân đúng tỷ lệ nền 1% và 99%, xác suất P(Rác | Có cờ) bằng bao nhiêu? (Dung sai ±0,002):',
        fixAnswer: 90 / 585, tol: 0.002, pct: true, errorCode: 'base_rate_neglect',
        explain: '0,9474 chỉ đúng khi tỷ lệ nền là 50%! Ở tỷ lệ nền 1%, mẫu số là 0,01×0,90 + 0,99×0,05 = 0,0585 → 0,009 / 0,0585 = 90/585 ≈ 15,38%.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { N: 5000, p: 0.02, tpr: 0.90, fpr: 0.03 }, // 100 lỗi -> 90 TP; 4900 tốt -> 147 FP => 90/237
        { N: 4000, p: 0.01, tpr: 0.85, fpr: 0.02 }, // 40 lỗi -> 34 TP; 3960 tốt -> 79.2 -> dùng 5000, 0.01, 0.80, 0.02 => 40/(40+99)=40/139
        { N: 6000, p: 0.015, tpr: 0.90, fpr: 0.04 }, // 90 lỗi -> 81 TP; 5910*0.04=236.4 -> dùng N:10000, p:0.02, tpr:0.85, fpr:0.04 => 170/(170+392)=170/562
        { N: 8000, p: 0.01, tpr: 0.90, fpr: 0.03 }  // 80 lỗi -> 72 TP; 7920*0.03 -> 237.6 -> dùng N:3000, p:0.02, tpr:0.90, fpr:0.05 => 54/(54+147)=54/201
      ], 0); // map cleanly to integer counts for every seed!
      const clean = pick([
        { N: 5000, pPct: 2, tprPct: 90, fprPct: 3 },   // 100 lỗi -> 90 TP; 4900 tốt -> 147 FP => 90/237
        { N: 5000, pPct: 1, tprPct: 80, fprPct: 2 },   // 50 lỗi -> 40 TP; 4950 tốt -> 99 FP => 40/139
        { N: 10000, pPct: 2, tprPct: 85, fprPct: 4 },  // 200 lỗi -> 170 TP; 9800 tốt -> 392 FP => 170/562
        { N: 3000, pPct: 2, tprPct: 90, fprPct: 5 }    // 60 lỗi -> 54 TP; 2940 tốt -> 147 FP => 54/201
      ], seed);
      const pos = (clean.N * clean.pPct) / 100;
      const tp = (pos * clean.tprPct) / 100;
      const fp = ((clean.N - pos) * clean.fprPct) / 100;
      const ans = tp / (tp + fp);
      return {
        story: `Bối cảnh mới (Kiểm tra quang học bo mạch SMT): Dây chuyền xuất xưởng ${clean.N.toLocaleString('vi-VN')} bo mạch, tỷ lệ bo mạch lỗi hàn ngầm thật sự là ${clean.pPct}%. Camera AI phát hiện đúng ${clean.tprPct}% bo mạch lỗi, nhưng báo động nhầm ${clean.fprPct}% bo mạch tốt.`,
        ask: 'Khi camera AI báo động một bo mạch, xác suất bo mạch đó THẬT SỰ bị lỗi hàn ngầm là bao nhiêu? (Nhập phân số, thập phân hoặc %, dung sai ±0,002)',
        answer: ans, tol: 0.002, pct: true, errorCode: 'bayes_inversion',
        wrongs: [
          [clean.tprPct / 100, 'bayes_inversion', 'Đó là độ nhạy P(Báo động | Lỗi), chưa tính số bo mạch tốt bị báo động nhầm ở mẫu số.'],
          [clean.tprPct / (clean.tprPct + clean.fprPct), 'base_rate_neglect', 'Bạn quên nhân với quy mô bo mạch lỗi và bo mạch tốt (bỏ qua tỷ lệ nền).']
        ],
        hint: `Đổi ra số lượng bo mạch: có bao nhiêu bo mạch lỗi bị báo động (TP) và bao nhiêu bo mạch tốt bị báo nhầm (FP)?`,
        why: `Có ${pos} bo mạch lỗi → bắt đúng ${tp}; có ${clean.N - pos} bo mạch tốt → báo nhầm ${fp}. Tổng báo động là ${tp + fp} → xác suất lỗi thật là ${tp}/${tp + fp} ≈ ${(ans * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%.`,
        _unused: d
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu cho người chưa học: vì sao bộ lọc bắt đúng tới 90% thư rác (và chỉ nhầm 5% thư thường), nhưng khi thấy một thư bị gắn cờ thì khả năng nó là rác lại chỉ khoảng 15,38%?',
      criteria: [
        'Nêu sự chênh lệch quy mô nền (tỷ lệ nền hiếm 1%): thư thường đông gấp 99 lần thư rác (9.900 so với 100).',
        'Chỉ ra 5% báo nhầm đánh trên nhóm 9.900 thư thường rất đông tạo ra tới 495 cờ nhầm, áp đảo 90 cờ thật.',
        'Kết luận mẫu số sau cảnh báo là tổng cờ (90 + 495 = 585), nên 90/585 chỉ khoảng 15,38%.'
      ],
      sample: 'Vì thư rác rất hiếm (chỉ 100 thư) còn thư thường cực đông (9.900 thư), nên dù bộ lọc chỉ nhầm 5% trên thư thường thì con số tuyệt đối vẫn lên tới 495 thư bị gắn cờ nhầm — nhiều gấp hơn 5 lần 90 thư rác bắt đúng. Khi một email bị gắn cờ, nó nằm trong 585 thư có cờ (90 thật + 495 nhầm), nên khả năng là rác thật chỉ là 90/585 ≈ 15,38%.'
    }
  },

  '2.2': {
    title: 'Gom các chuỗi kết quả thành phân phối biến ngẫu nhiên rời rạc',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { p: 0.6, k: 2 },
          { p: 0.5, k: 1 },
          { p: 0.7, k: 2 },
          { p: 0.4, k: 1 }
        ], seed);
        const q = 1 - d.p;
        const ans = 3 * (d.k === 2 ? d.p * d.p * q : d.p * q * q);
        return {
          story: `Máy khách gửi 3 gói tin độc lập, mỗi gói thành công với xác suất p = ${d.p}. Gọi biến ngẫu nhiên X là TỔNG SỐ gói thành công (X nhận giá trị trong {0, 1, 2, 3}).`,
          buildAsk: `Chọn đúng quy tắc gom từ không gian mẫu 8 chuỗi (S/F) sang khối lượng xác suất P(X = ${d.k}):`,
          pieces: [
            ['mapStrings', `Tìm tất cả các chuỗi 3 lượt có đúng ${d.k} chữ S (có 3 chuỗi rời nhau)`],
            ['sumWeights', 'Tính tích xác suất của từng chuỗi rồi cộng khối lượng của 3 chuỗi đó lại'],
            ['checkSum1', 'Kiểm tra tổng P(X = 0) + P(X = 1) + P(X = 2) + P(X = 3) = 1'],
            ['divide4', 'Vì X có 4 giá trị {0, 1, 2, 3} nên lấy ngay 1/4 = 0,25 cho mỗi giá trị']
          ],
          needPieces: ['mapStrings', 'sumWeights', 'checkSum1'],
          calcAsk: `Tính P(X = ${d.k}) (nhập số thập phân hoặc %, dung sai ±0,0005):`,
          answer: ans, tol: 0.0005, pct: true,
          wrongs: [
            [0.25, 'uniform_values_bias', 'Bốn giá trị 0, 1, 2, 3 của X không có số chuỗi và trọng số bằng nhau nên không được chia đều 1/4.'],
            [ans / 3, 'single_sequence_only', `Bạn mới tính 1 chuỗi thứ tự cố định mà quên cộng đủ 3 chuỗi cùng cho X = ${d.k}.`]
          ],
          hint: `Có 3 vị trí cho gói khác loại → 3 chuỗi rời nhau, mỗi chuỗi có xác suất ${d.k === 2 ? 'p²(1−p)' : 'p(1−p)²'}.`,
          why: `Có 3 chuỗi rời nhau cho X = ${d.k}, cộng lại được 3 × ${(ans / 3).toFixed(4).replace('.', ',')} = ${ans.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Chia đều 1/4 cho số giá trị của biến ngẫu nhiên',
        problem: 'Tung một đồng xu cân đối 3 lần độc lập. Gọi X là số mặt Ngửa xuất hiện, X nhận 4 giá trị {0, 1, 2, 3}. Tính P(X = 1).',
        steps: [
          'Bước 1: Biến ngẫu nhiên X có tập giá trị gồm 4 số: 0, 1, 2, 3.',
          'Bước 2: Đồng xu cân đối nên mỗi giá trị của X có cơ hội như nhau.',
          'Bước 3: Suy ra P(X = 1) = 1 / 4 = 0,25.'
        ],
        badStep: 1,
        violations: [
          'Nhầm đồng khả năng của 8 chuỗi kết quả gốc (NNN…SSS) với đồng khả năng của 4 giá trị sau khi gom (X=1 gồm 3 chuỗi còn X=0 chỉ có 1 chuỗi)',
          'Lẽ ra tập giá trị của X chỉ có 3 số {1, 2, 3} nên P(X = 1) = 1/3',
          'Tổng xác suất của X phải bằng 3 thay vì bằng 1'
        ],
        fixAsk: 'Giá trị đúng của P(X = 1) là bao nhiêu?',
        fixAnswer: 0.375, tol: 0.001, pct: true, errorCode: 'uniform_values_bias',
        explain: 'Trong 8 chuỗi đồng khả năng (mỗi chuỗi 1/8), biến cố {X = 1} gom đúng 3 chuỗi {NSS, SNS, SSN} → P(X = 1) = 3/8 = 0,375.'
      },
      {
        title: 'Tình huống B · Bảng phân phối xác suất có tổng khác 1',
        problem: 'Một biến ngẫu nhiên rời rạc Y chỉ nhận 3 giá trị {0, 1, 2} với P(Y = 0) = 0,20 và P(Y = 1) = 0,50. Một báo cáo ghi P(Y = 2) = 0,40.',
        steps: [
          'Bước 1: Kiểm tra từng giá trị 0,20; 0,50; 0,40 đều nằm trong đoạn [0; 1].',
          'Bước 2: Vì từng số đều hợp lệ nên bảng phân phối này dùng được.',
          'Bước 3: Giữ P(Y = 2) = 0,40.'
        ],
        badStep: 1,
        violations: [
          'Chưa kiểm tra điều kiện chuẩn hóa Σ P(Y = y) = 1 (0,20 + 0,50 + 0,40 = 1,10 > 1)',
          'Biến ngẫu nhiên không được phép nhận giá trị Y = 0',
          'Ba xác suất bắt buộc phải giảm dần'
        ],
        fixAsk: 'Nếu P(Y = 0) = 0,20 và P(Y = 1) = 0,50 đúng trên tập đầy đủ {0, 1, 2}, thì P(Y = 2) phải bằng bao nhiêu?',
        fixAnswer: 0.3, tol: 0.001, pct: true, errorCode: 'pmf_sum_not_one',
        explain: 'Tổng khối lượng xác suất trên mọi giá trị của Y phải bằng 1 → P(Y = 2) = 1 − (0,20 + 0,50) = 0,30.'
      }
    ],
    transfer: (seed) => {
      const p = pick([0.5, 0.6, 0.8, 0.7], seed);
      const ans = 1 - (1 - p) ** 3;
      return {
        story: `Bối cảnh mới (Cơ chế gửi lại thông báo): Hệ thống gửi tối đa 3 thông báo độc lập, mỗi lần người dùng đọc với xác suất ${p}. Gọi X ∈ {0, 1, 2, 3} là số thông báo được đọc nếu gửi đủ 3 lần.`,
        ask: 'Tính xác suất P(X ≥ 1) — tức người dùng đọc ít nhất 1 lần (dung sai ±0,001):',
        answer: ans, tol: 0.001, pct: true, errorCode: 'uniform_values_bias',
        wrongs: [[3 / 4, 'uniform_values_bias', 'Không được đếm 3 giá trị {1,2,3} chia 4 giá trị!']],
        hint: 'Dùng phần bù P(X ≥ 1) = 1 − P(X = 0), trong đó {X = 0} chỉ gồm duy nhất chuỗi (trượt, trượt, trượt).',
        why: `P(X = 0) = (1 − ${p})³ = ${((1 - p) ** 3).toFixed(4).replace('.', ',')} → P(X ≥ 1) = 1 − ${((1 - p) ** 3).toFixed(4).replace('.', ',')} = ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: biến ngẫu nhiên rời rạc X làm nhiệm vụ gì trên không gian mẫu Ω, và vì sao X nhận 4 giá trị {0, 1, 2, 3} không có nghĩa mỗi giá trị có xác suất 1/4?',
      criteria: [
        'Nêu vai trò ánh xạ: X gán mỗi kết quả sơ cấp ω ∈ Ω thành một con số thực và gom các ω có cùng con số về một nhóm.',
        'Giải thích một giá trị của X có thể gom nhiều chuỗi ω, trong khi giá trị khác chỉ gom 1 chuỗi.',
        'Nhắc điều kiện kiểm tra: P(X = x) ≥ 0 và tổng xác suất qua mọi giá trị của X luôn bằng 1.'
      ],
      sample: 'Biến ngẫu nhiên X giống như chiếc phễu gom các kết quả sơ cấp trong Ω về những con số tóm tắt (ví dụ đếm số lần thành công). Vì số lượng chuỗi kết quả rơi vào mỗi con số khác nhau (như tung 3 xu thì X = 0 chỉ có 1 chuỗi SSS, còn X = 1 gom tới 3 chuỗi), nên xác suất các giá trị của X không bằng 1/4 mà bằng tổng trọng số các chuỗi rơi vào nó.'
    }
  },

  '2.3': {
    title: 'Dựng diện tích mật độ xác suất trên miền thời gian chờ',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { L: 10, a: 2, b: 6 },
          { L: 20, a: 5, b: 13 },
          { L: 8, a: 1, b: 5 },
          { L: 12, a: 3, b: 9 }
        ], seed);
        const ans = (d.b - d.a) / d.L;
        return {
          story: `Thời gian chờ xe buýt T (phút) có phân phối đều liên tục trên đoạn [0; ${d.L}] với hàm mật độ f(t) = 1/${d.L} trên [0; ${d.L}] và bằng 0 ngoài đoạn đó.`,
          buildAsk: `Chọn đúng cách dựng xác suất thời gian chờ nằm trong khoảng từ ${d.a} đến ${d.b} phút:`,
          pieces: [
            ['intersect', `Lấy phần giao giữa khoảng cần tính [${d.a}; ${d.b}] với miền giá trị [0; ${d.L}]`],
            ['area', 'Tính DIỆN TÍCH phần dưới đường mật độ f(t) trên khoảng đó (chiều rộng × độ cao mật độ)'],
            ['pointZero', 'Nhớ rằng xác suất tại một điểm đơn lẻ P(T = a) = 0 nên dấu < hay ≤ cho cùng diện tích'],
            ['readHeight', 'Đọc thẳng độ cao f(t) = 1/' + d.L + ' làm xác suất của mọi khoảng']
          ],
          needPieces: ['intersect', 'area', 'pointZero'],
          calcAsk: `Tính P(${d.a} ≤ T ≤ ${d.b}) (nhập phân số, thập phân hoặc %, dung sai ±0,001):`,
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [1 / d.L, 'density_is_prob', `1/${d.L} là độ cao hàm mật độ f(t) (đơn vị 1/phút), chưa nhân độ dài khoảng thời gian (${d.b} − ${d.a}).`],
            [(d.b - d.a + 1) / d.L, 'discrete_lattice_error', 'Biến liên tục lấy độ dài đoạn b − a, không cộng thêm 1 như đếm số nguyên rời rạc!']
          ],
          hint: 'Diện tích hình chữ nhật dưới f(t) = (cận trên − cận dưới) × (1 / L).',
          why: `Độ dài đoạn là ${d.b} − ${d.a} = ${d.b - d.a} phút; nhân mật độ 1/${d.L} được diện tích ${d.b - d.a}/${d.L} = ${ans.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Đọc độ cao mật độ f(x) như xác suất tại một điểm',
        problem: 'Thời gian phản hồi X (giây) phân phối đều liên tục trên đoạn [0; 0,5] giây, có hàm mật độ f(x) = 2 trên [0; 0,5]. Tìm xác suất P(X = 0,2).',
        steps: [
          'Bước 1: Điểm x = 0,2 nằm trong đoạn [0; 0,5].',
          'Bước 2: Thay x = 0,2 vào hàm công thức f(0,2) = 2.',
          'Bước 3: Kết luận xác suất P(X = 0,2) = 2 (hoặc 200%).'
        ],
        badStep: 1,
        violations: [
          'Đọc độ cao hàm mật độ f(x) như xác suất điểm (f(x) có thể > 1, còn xác suất tại một điểm đơn lẻ của biến liên tục bằng 0 vì bề rộng đoạn bằng 0)',
          'Hàm mật độ f(x) = 2 bị cho sai vì không hàm nào được lớn hơn 1',
          'Phải chia f(0,2) cho 100 thành 0,02'
        ],
        fixAsk: 'Với biến ngẫu nhiên liên tục X, xác suất đúng tại đúng một điểm P(X = 0,2) bằng bao nhiêu?',
        fixAnswer: 0, tol: 1e-9, pct: false, errorCode: 'density_is_prob',
        explain: 'Mật độ f(x) = 2 hoàn toàn hợp lệ vì diện tích 0,5 × 2 = 1; nhưng tại một điểm đơn lẻ bề rộng bằng 0 nên diện tích P(X = 0,2) = 0.'
      },
      {
        title: 'Tình huống B · Không lấy phần giao với miền hỗ trợ của hàm mật độ',
        problem: 'Biến liên tục T có mật độ đều f(t) = 0,2 trên đoạn [0; 5] phút và f(t) = 0 khi t < 0 hoặc t > 5. Tính P(3 ≤ T ≤ 7).',
        steps: [
          'Bước 1: Khoảng cần tính từ 3 đến 7 có độ dài 7 − 3 = 4 phút.',
          'Bước 2: Nhân độ dài với mật độ 0,2: 4 × 0,2 = 0,8.',
          'Bước 3: Kết luận P(3 ≤ T ≤ 7) = 0,8.'
        ],
        badStep: 0,
        violations: [
          'Nhân mật độ 0,2 trên cả phần [5; 7] nơi f(t) = 0 (không lấy phần giao [3; 7] ∩ [0; 5] = [3; 5])',
          'Lẽ ra phải lấy (7 − 3 + 1) × 0,2 = 1,0',
          'Trên đoạn [3; 5] mật độ phải tăng lên 0,5'
        ],
        fixAsk: 'Giá trị đúng của P(3 ≤ T ≤ 7) là bao nhiêu?',
        fixAnswer: 0.4, tol: 0.001, pct: true, errorCode: 'support_overflow',
        explain: 'Từ 5 đến 7 mật độ bằng 0; phần giao có mật độ dương chỉ là [3; 5] dài 2 phút → diện tích 2 × 0,2 = 0,4.'
      }
    ],
    transfer: (seed) => {
      const d = pick([{ L: 15, c: 9 }, { L: 20, c: 15 }, { L: 10, c: 7 }, { L: 16, c: 12 }], seed);
      const ans = (d.L - d.c) / d.L;
      return {
        story: `Bối cảnh mới (Chu kỳ đồng bộ bản sao): Hệ thống sao lưu chạy định kỳ cứ mỗi ${d.L} phút một lần. Một bản ghi mới xuất hiện tại thời điểm ngẫu nhiên phân phối đều trong chu kỳ [0; ${d.L}] phút.`,
        ask: `Xác suất bản ghi phải chờ HƠN ${d.c} phút mới tới đợt sao lưu kế tiếp P(T > ${d.c}) là bao nhiêu?`,
        answer: ans, tol: 0.001, pct: true, errorCode: 'density_is_prob',
        wrongs: [[d.c / d.L, 'tail_inversion', `Đó là P(T ≤ ${d.c}), ngược phía với câu hỏi chờ HƠN ${d.c} phút.`]],
        hint: `Giao của (c; ∞) với [0; ${d.L}] là đoạn (${d.c}; ${d.L}] có độ dài ${d.L} − ${d.c}.`,
        why: `Diện tích trên (${d.c}; ${d.L}] là (${d.L} − ${d.c}) / ${d.L} = ${ans.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao với biến ngẫu nhiên liên tục, hàm mật độ f(x) có thể lớn hơn 1 mà không vi phạm quy tắc xác suất ≤ 1?',
      criteria: [
        'Phân biệt f(x) là mật độ (xác suất trên một đơn vị độ dài), KHÔNG phải xác suất.',
        'Xác suất của một khoảng là DIỆN TÍCH tích phân dưới đường f(x) (độ cao × bề rộng).',
        'Khi miền tập trung hẹp (ví dụ rộng 0,5), độ cao bằng 2 vẫn cho tổng diện tích đúng bằng 0,5 × 2 = 1.'
      ],
      sample: 'Hàm mật độ f(x) chỉ đo mức độ tập trung trên mỗi đơn vị chiều dài chứ bản thân nó không phải là xác suất. Xác suất thực sự là diện tích dưới đường cong (chiều cao nhân bề rộng): nếu biến chỉ trải trên đoạn hẹp 0,5 giây thì chiều cao f(x) = 2 nhân bề rộng 0,5 vẫn cho tổng diện tích toàn miền đúng bằng 1.'
    }
  },

  '2.4': {
    title: 'Khôi phục bảng phân phối đồng thời từ tổng biên',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { p00: 0.25, row0: 0.60, col0: 0.40 },
          { p00: 0.30, row0: 0.55, col0: 0.50 },
          { p00: 0.15, row0: 0.45, col0: 0.35 },
          { p00: 0.20, row0: 0.50, col0: 0.45 }
        ], seed);
        const p01 = d.row0 - d.p00;
        return {
          story: `Bảng mua hàng 2×2 theo Thiết bị (X=0 Điện thoại, X=1 Máy tính) và Mua gói Pro (Y=0 Không, Y=1 Có) có tổng hàng P(X=0) = ${d.row0}, tổng cột P(Y=0) = ${d.col0}, và biết ô chung P(X=0, Y=0) = ${d.p00}.`,
          buildAsk: 'Chọn các ràng buộc đúng của bảng phân phối đồng thời 2×2 để khôi phục ô còn thiếu P(X=0, Y=1):',
          pieces: [
            ['rowSum', 'Tổng các ô chung trên cùng một hàng phải bằng xác suất biên của hàng đó: P(X=0,Y=0) + P(X=0,Y=1) = P(X=0)'],
            ['nonNeg', 'Mọi ô chung khôi phục được phải không âm (≥ 0) và tổng cả 4 ô bằng 1'],
            ['assumeIndep', 'Lấy tích hai biên P(X=0)·P(Y=1) làm ô còn thiếu'],
            ['rowEqCell', 'Ô chung P(X=0, Y=1) bằng luôn tổng hàng P(X=0)']
          ],
          needPieces: ['rowSum', 'nonNeg'],
          calcAsk: 'Giá trị của ô chung P(X = 0, Y = 1) (vừa dùng Điện thoại vừa mua gói Pro) là bao nhiêu? (Dung sai ±0,0005):',
          answer: p01, tol: 0.0005, pct: true,
          wrongs: [
            [d.row0, 'marginal_vs_joint', 'Đó là tổng cả hàng Điện thoại P(X=0), gồm cả người không mua gói Pro.'],
            [d.row0 * (1 - d.col0), 'unjustified_independence', 'Bạn tự nhân hai biên trong khi bảng đã khóa P(X=0, Y=0), hai biến ở đây không độc lập.']
          ],
          hint: 'Hàng X = 0 chỉ có hai ô rời nhau Y = 0 và Y = 1 cộng lại bằng tổng hàng P(X = 0).',
          why: `P(X=0, Y=1) = P(X=0) − P(X=0, Y=0) = ${d.row0} − ${d.p00} = ${p01.toFixed(2).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Nhầm tổng hàng (xác suất biên) với ô chung',
        problem: 'Khảo sát khách hàng cho bảng tỷ lệ: hàng “Khách mới” có tổng biên 0,60 (gồm 0,42 không mua thêm và 0,18 có mua thêm); hàng “Khách cũ” có tổng biên 0,40 (gồm 0,18 không mua thêm và 0,22 có mua thêm). Hỏi xác suất chọn 1 khách VỪA là khách mới VỪA có mua thêm?',
        steps: [
          'Bước 1: Đề nhắc tới nhóm Khách mới trong bảng.',
          'Bước 2: Nhìn cột Tổng hàng của dòng Khách mới thấy giá trị 0,60.',
          'Bước 3: Kết luận P(Khách mới ∩ Có mua thêm) = 0,60.'
        ],
        badStep: 1,
        violations: [
          'Lấy xác suất biên P(Khách mới) = 0,60 của cả hàng thay vì ô giao P(Khách mới, Có mua thêm) = 0,18',
          'Lẽ ra phải lấy tổng cột Có mua thêm là 0,18 + 0,22 = 0,40',
          'Phải chia 0,18 cho 0,60 = 0,30'
        ],
        fixAsk: 'Xác suất đồng thời P(Khách mới ∩ Có mua thêm) bằng bao nhiêu?',
        fixAnswer: 0.18, tol: 0.001, pct: true, errorCode: 'marginal_vs_joint',
        explain: 'Ô nằm đúng tại giao điểm hàng Khách mới và cột Có mua thêm là 0,18 (còn 0,60 là biên hàng, 0,30 là xác suất có điều kiện).'
      },
      {
        title: 'Tình huống B · Đặt ô chung vượt biên gây phát sinh ô âm',
        problem: 'Bảng 2×2 có biên hàng P(X=0) = 0,35 và biên cột P(Y=0) = 0,40. Một sinh viên điền thử ô chung P(X=0, Y=0) = 0,45 rồi suy ra các ô còn lại.',
        steps: [
          'Bước 1: Đặt P(X=0, Y=0) = 0,45 (vẫn nhỏ hơn 1 nên hợp lệ).',
          'Bước 2: Tính P(X=0, Y=1) = P(X=0) − 0,45 = 0,35 − 0,45 = −0,10.',
          'Bước 3: Giữ bảng vì tổng 4 ô vẫn cộng lại bằng 1.'
        ],
        badStep: 0,
        violations: [
          'Ô giao P(X=0, Y=0) không bao giờ được vượt quá min(P(X=0), P(Y=0)) = 0,35 vì sẽ sinh ra xác suất âm −0,10 < 0',
          'Tổng 4 ô của bảng 2×2 phải bằng 2 thay vì bằng 1',
          'Chỉ cần đổi dấu −0,10 thành +0,10 rồi giữ nguyên các ô khác'
        ],
        fixAsk: 'Với hai biên P(X=0) = 0,35 và P(Y=0) = 0,40 cố định, giá trị LỚN NHẤT hợp lệ mà ô P(X=0, Y=0) có thể nhận là bao nhiêu?',
        fixAnswer: 0.35, tol: 0.001, pct: true, errorCode: 'negative_cell_bound',
        explain: 'Mọi ô còn lại phải ≥ 0 nên P(X=0, Y=0) ≤ min(0,35; 0,40) = 0,35.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { r0: 0.50, c0: 0.60, p00: 0.35 }, // p11 = 1 - r0 - c0 + p00 = 0.25
        { r0: 0.65, c0: 0.55, p00: 0.40 }, // p11 = 0.20
        { r0: 0.45, c0: 0.50, p00: 0.25 }, // p11 = 0.30
        { r0: 0.70, c0: 0.60, p00: 0.45 }  // p11 = 0.15
      ], seed);
      const p11 = 1 - d.r0 - d.c0 + d.p00;
      return {
        story: `Bối cảnh mới (Phân loại phiên đám mây): Mọi tác vụ thuộc 2 loại CPU (X=0) hoặc GPU (X=1), và kết thúc Nhanh (Y=0) hoặc Chậm (Y=1). Biết P(X=0) = ${d.r0}, P(Y=0) = ${d.c0} và P(X=0, Y=0) = ${d.p00}.`,
        ask: 'Khôi phục xác suất đồng thời ở góc đối diện P(X = 1, Y = 1) (tác vụ GPU kết thúc Chậm):',
        answer: p11, tol: 0.0005, pct: true, errorCode: 'marginal_vs_joint',
        wrongs: [[(1 - d.r0) * (1 - d.c0), 'unjustified_independence', 'Không được tự nhân hai biên khi ô (0,0) đã cố định bảng!']],
        hint: 'Tìm P(X=1, Y=0) = P(Y=0) − P(X=0, Y=0) trước, rồi lấy P(X=1) = 1 − P(X=0) trừ đi ô đó.',
        why: `P(X=1) = ${(1 - d.r0).toFixed(2).replace('.', ',')}, P(X=1, Y=0) = ${(d.c0 - d.p00).toFixed(2).replace('.', ',')} → P(X=1, Y=1) = ${p11.toFixed(2).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: trong bảng phân phối đồng thời 2×2, xác suất chung ở ô trong bảng khác gì xác suất biên ở lề bảng, và vì sao biết hai lề chưa đủ xác định duy nhất 4 ô bên trong?',
      criteria: [
        'Xác suất chung P(X=x, Y=y) đòi hỏi xảy ra đồng thời cả hàng x lẫn cột y.',
        'Xác suất biên P(X=x) là tổng cả hàng x (gộp mọi giá trị của Y).',
        'Khi chưa biết X, Y có độc lập hay không, còn 1 bậc tự do có thể dịch chuyển giữa các ô mà tổng hàng/cột vẫn giữ nguyên.'
      ],
      sample: 'Ô bên trong bảng là xác suất đồng thời P(X=x, Y=y) khi cả hai đặc trưng cùng xảy ra, còn số ở lề là xác suất biên thu được bằng cách cộng gộp cả hàng hoặc cả cột. Chỉ biết các tổng lề chưa khóa cứng được 4 ô bên trong vì nếu chưa có giả định độc lập, ta vẫn có thể tăng-giảm chéo các ô trong miền không âm mà tổng hàng và tổng cột không hề đổi.'
    }
  },

  '2.5': {
    title: 'Tự chuẩn hóa phân phối có điều kiện trong một hàng đã khóa',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { row: [0.10, 0.20, 0.10], idx: 1, name: 'Khách VIP' },
          { row: [0.15, 0.25, 0.10], idx: 0, name: 'Khách Doanh nghiệp' },
          { row: [0.05, 0.15, 0.05], idx: 1, name: 'Khách Học sinh' },
          { row: [0.12, 0.18, 0.30], idx: 2, name: 'Khách Cũ' }
        ], seed);
        const rSum = d.row[0] + d.row[1] + d.row[2];
        const ans = d.row[d.idx] / rSum;
        return {
          story: `Trong bảng phân phối đồng thời toàn cửa hàng (tổng cả bảng bằng 1), riêng hàng “${d.name}” có 3 ô ứng với số món mua Y ∈ {1, 2, 3} lần lượt là ${d.row.map((v) => v.toFixed(2)).join('; ')}.`,
          buildAsk: `Chọn các bước bắt buộc để dựng phân phối có điều kiện của Y khi đã biết khách thuộc nhóm “${d.name}”:`,
          pieces: [
            ['lockRow', `Khóa riêng hàng “${d.name}” và tính tổng biên của hàng đó P(${d.name}) > 0`],
            ['normRow', 'Chia từng ô trong hàng cho tổng của chính hàng đó'],
            ['keepJoint', 'Giữ nguyên các số của hàng làm phân phối có điều kiện (chia cho tổng cả bảng = 1)'],
            ['zeroRow', 'Chia bình thường ngay cả khi tổng hàng bằng 0']
          ],
          needPieces: ['lockRow', 'normRow'],
          calcAsk: `Sau khi chuẩn hóa, xác suất có điều kiện P(Y = ${d.idx + 1} | ${d.name}) bằng bao nhiêu? (Dung sai ±0,001):`,
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [d.row[d.idx], 'unnormalized_row', `Bạn giữ nguyên ${d.row[d.idx]} (chia cho 1 của cả bảng): khi đó tổng ba xác suất của hàng chỉ bằng ${rSum.toFixed(2).replace('.', ',')} ≠ 1!`],
            [rSum, 'row_marginal_only', 'Đó là xác suất biên của cả hàng, chưa phải tỷ lệ của Y ở cột đang hỏi trong hàng đó.']
          ],
          hint: 'Tổng hàng đang khóa là mẫu số chuẩn hóa mới: lấy ô cần tìm chia cho tổng hàng đó.',
          why: `Tổng hàng “${d.name}” là ${rSum.toFixed(2).replace('.', ',')} → chuẩn hóa P(Y = ${d.idx + 1} | ${d.name}) = ${d.row[d.idx]} / ${rSum.toFixed(2).replace('.', ',')} = ${ans.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Chia cho tổng cả bảng khiến phân phối điều kiện không cộng bằng 1',
        problem: 'Bảng 300 khách có hàng “Dùng App” gồm: 30 người mua 0 món, 60 người mua 1 món, 30 người mua 2 món (tổng hàng Dùng App = 120 người trên 300 khách). Lập P(Y = 1 | Dùng App).',
        steps: [
          'Bước 1: Ô giao (Dùng App, Y = 1) có 60 người.',
          'Bước 2: Chia cho tổng số khách cả bảng là 300 người.',
          'Bước 3: Kết luận P(Y = 1 | Dùng App) = 60 / 300 = 0,20.'
        ],
        badStep: 1,
        violations: [
          'Chia cho tổng cả bảng (300) thay vì chuẩn hóa theo tổng hàng đã khóa (120), làm tổng phân phối có điều kiện chỉ đạt (30+60+30)/300 = 0,40 ≠ 1',
          'Lẽ ra phải cộng 60 + 120 = 180 rồi chia 300',
          'Phải chia 120 cho 60 = 2,0'
        ],
        fixAsk: 'Giá trị đúng của P(Y = 1 | Dùng App) là bao nhiêu?',
        fixAnswer: 0.5, tol: 0.001, pct: true, errorCode: 'unnormalized_row',
        explain: 'Trong hàng Dùng App (120 người), tỷ lệ mua 1 món là 60/120 = 0,50 (các mức 0, 1, 2 sau chuẩn hóa là 0,25; 0,50; 0,25 cộng lại đúng bằng 1).'
      },
      {
        title: 'Tình huống B · Chia cho hàng rỗng có xác suất biên bằng 0',
        problem: 'Trong bảng phân phối, hàng “Phiên bản thử nghiệm cũ X = 9” không còn ai sử dụng nên các ô trong hàng lần lượt là (0; 0; 0), tổng biên P(X = 9) = 0. Một đoạn mã tự tính P(Y = 1 | X = 9) = 1/3.',
        steps: [
          'Bước 1: Hàng X = 9 có 3 cột Y ∈ {0, 1, 2} đều bằng 0.',
          'Bước 2: Vì 3 cột bằng nhau nên phân phối điều kiện chia đều 1/3 cho mỗi cột.',
          'Bước 3: Trả về P(Y = 1 | X = 9) = 1/3.'
        ],
        badStep: 1,
        violations: [
          'Khi biến cố điều kiện có xác suất biên P(X = 9) = 0 (hàng rỗng), phép chia P(X=9, Y=y)/P(X=9) là 0/0 — phân phối có điều kiện không xác định!',
          'Lẽ ra P(Y = 1 | X = 9) phải bằng 0 cho cả 3 cột để tổng bằng 0',
          'Phải lấy phân phối của hàng kế bên đắp sang'
        ],
        fixAsk: 'Chọn kết luận toán học đúng khi tổng biên của hàng điều kiện P(X = x₀) = 0:',
        fixOptions: [
          ['Không xác định (không được chia cho 0 và không được tự bịa 1/3)', true],
          ['Mọi cột đều có xác suất có điều kiện bằng 0', false],
          ['Tự chia đều 1/3 vì ba ô đều bằng nhau', false]
        ],
        errorCode: 'zero_marginal_division',
        explain: 'Phân phối có điều kiện P(Y = y | X = x₀) chỉ xác định khi P(X = x₀) > 0; hàng rỗng không có quan sát nào để chuẩn hóa.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { cells: [15, 45, 20], askIdx: 1 }, // 45/80 = 0.5625
        { cells: [20, 30, 50], askIdx: 2 }, // 50/100 = 0.5
        { cells: [12, 24, 24], askIdx: 0 }, // 12/60 = 0.2
        { cells: [10, 50, 20], askIdx: 1 }  // 50/80 = 0.625
      ], seed);
      const totRow = d.cells[0] + d.cells[1] + d.cells[2];
      const ans = d.cells[d.askIdx] / totRow;
      return {
        story: `Bối cảnh mới (Độ trễ theo khu vực máy chủ): Trong tổng 500 truy vấn toàn cầu, riêng cụm máy chủ Singapore ghi nhận ${d.cells[0]} truy vấn Nhanh (Y=0), ${d.cells[1]} truy vấn Vừa (Y=1), và ${d.cells[2]} truy vấn Chậm (Y=2). (${500 - totRow} truy vấn còn lại nằm ở các cụm Âu/Mỹ).`,
        ask: `Chuẩn hóa riêng trong cụm Singapore: tính P(Y = ${d.askIdx} | Cụm Singapore) (dung sai ±0,001):`,
        answer: ans, tol: 0.001, pct: true, errorCode: 'unnormalized_row',
        wrongs: [[d.cells[d.askIdx] / 500, 'unnormalized_row', 'Bạn chia cho 500 truy vấn toàn cầu thay vì tổng hàng của riêng cụm Singapore!']],
        hint: 'Tổng số truy vấn của riêng hàng Singapore là mẫu số chuẩn hóa.',
        why: `Tổng cụm Singapore là ${totRow} → P(Y = ${d.askIdx} | Singapore) = ${d.cells[d.askIdx]}/${totRow} = ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: “chuẩn hóa một hàng” trong bảng hai chiều nghĩa là làm phép tính gì, và vì sao đổi số liệu ở một hàng khác không làm thay đổi tỷ lệ bên trong hàng đang khóa?',
      criteria: [
        'Chuẩn hóa một hàng là chia từng ô của hàng đó cho tổng biên của chính hàng đó (khi tổng hàng > 0).',
        'Mục đích để tổng các xác suất có điều kiện trong hàng mới bằng đúng 1.',
        'Vì cả tử số lẫn mẫu số đều chỉ lấy từ hàng đang khóa nên mọi thay đổi ở hàng khác bị loại hoàn toàn khỏi phép tính.'
      ],
      sample: 'Chuẩn hóa một hàng là khóa riêng hàng điều kiện đó lại rồi chia mỗi ô cho tổng của chính hàng ấy (miễn tổng hàng dương) để các tỷ lệ mới cộng lại bằng 1. Vì phép tính chỉ dùng các ô nằm trong hàng đã khóa nên việc hàng khác tăng hay giảm số lượng không làm đổi tỷ lệ nội bộ của hàng này.'
    }
  },

  /* ==================== CHƯƠNG 3 ==================== */
  '3.1': {
    title: 'Dựng kỳ vọng toán học & điểm cân bằng thưởng – chi phí',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { p: 0.25, win: 120, fee: 20 }, // E = 0.25*120 - 20 = 10
          { p: 0.20, win: 200, fee: 25 }, // E = 40 - 25 = 15
          { p: 0.40, win: 100, fee: 35 }, // E = 40 - 35 = 5
          { p: 0.30, win: 150, fee: 30 }  // E = 45 - 30 = 15
        ], seed);
        const ans = d.p * d.win - d.fee;
        return {
          story: `Một chiến dịch chào hàng tốn chi phí cố định ${d.fee} nghìn đồng mỗi lượt gửi. Xác suất khách chốt đơn là ${d.p} (mang về ${d.win} nghìn đồng doanh thu gộp), còn lại ${1 - d.p} không chốt đơn (doanh thu 0 nghìn đồng).`,
          buildAsk: 'Chọn đúng cách xây dựng kỳ vọng lợi nhuận ròng E[Lợi nhuận] (đơn vị: nghìn đồng/lượt):',
          pieces: [
            ['weightSum', 'Nhân mỗi mức thu với xác suất tương ứng rồi cộng lại, sau đó trừ chi phí mỗi lượt'],
            ['keepUnit', 'Giữ đúng đơn vị nghìn đồng và hiểu đây là trung bình dài hạn qua rất nhiều lượt, không phải số tiền nhận được trong 1 lượt'],
            ['simpleMid', 'Lấy trung bình cộng của hai mức thu: (thắng + thua)/2'],
            ['certainOne', 'Khẳng định ngay ở lượt gửi đầu tiên chắc chắn thu ròng đúng bằng con số E[X]']
          ],
          needPieces: ['weightSum', 'keepUnit'],
          calcAsk: `Kỳ vọng lợi nhuận ròng E[Lợi nhuận] mỗi lượt gửi là bao nhiêu nghìn đồng? (Nhập số, dung sai ±0,01):`,
          answer: ans, tol: 0.01, pct: false, unit: 'nghìn đồng',
          wrongs: [
            [(d.win + 0) / 2 - d.fee, 'unweighted_average', 'Bạn lấy trung bình cộng hai mức thu mà bỏ qua xác suất chốt đơn p.'],
            [d.p * d.win, 'forgot_cost', `Đó mới là doanh thu kỳ vọng ${d.p * d.win} nghìn, chưa trừ chi phí ${d.fee} nghìn.`]
          ],
          hint: 'Lợi nhuận ròng khi chốt = doanh thu − phí; khi trượt = −phí. Hoặc E[Doanh thu] − phí.',
          why: `E[Lợi nhuận] = ${d.p} × ${d.win} − ${d.fee} = ${ans} nghìn đồng/lượt (trong 1 lượt thật chỉ lãi +${d.win - d.fee} hoặc lỗ −${d.fee} nghìn).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Coi kỳ vọng là số tiền chắc chắn nhận được trong một lượt',
        problem: 'Vé thưởng khuyến mãi có xác suất 0,20 trúng 100 nghìn đồng và 0,80 nhận 0 đồng (kỳ vọng E[X] = 20 nghìn đồng). Một bạn rút đúng 1 vé duy nhất và lập luận:',
        steps: [
          'Bước 1: Tính kỳ vọng E[X] = 0,20 × 100 + 0,80 × 0 = 20 nghìn đồng.',
          'Bước 2: Vì kỳ vọng của vé là 20 nghìn đồng nên lượt rút này sẽ trả ra tờ 20 nghìn đồng.',
          'Bước 3: Kết luận xác suất nhận được đúng 20 nghìn đồng trong 1 lượt rút là 100%.'
        ],
        badStep: 1,
        violations: [
          'Đồng nhất tâm trung bình dài hạn E[X] = 20 với giá trị có thể xảy ra trong 1 lượt thử (tập giá trị chỉ gồm {0; 100}, không có mức 20)',
          'Tính sai kỳ vọng: lẽ ra E[X] = (100 + 0)/2 = 50 nghìn đồng',
          'Xác suất nhận 20 nghìn đồng trong 1 lượt phải bằng 0,20'
        ],
        fixAsk: 'Trong 1 lượt rút đơn lẻ, xác suất thực tế P(X = 20 nghìn đồng) bằng bao nhiêu?',
        fixAnswer: 0, tol: 1e-9, pct: false, errorCode: 'expectation_as_certain_outcome',
        explain: 'Tập giá trị của X chỉ có 0 và 100 nghìn đồng nên P(X = 20) = 0! Số 20 nghìn đồng chỉ là mức trung bình mỗi vé khi lặp lại rất nhiều lượt.'
      },
      {
        title: 'Tình huống B · Tính mức phí hòa vốn bằng trung bình không trọng số',
        problem: 'Gói bảo hành thiết bị có 5% khả năng phải đền bù 2.000 nghìn đồng và 95% không phải đền bù (0 đồng). Tìm mức phí hòa vốn (điểm cân bằng kỳ vọng bằng 0).',
        steps: [
          'Bước 1: Có hai trường hợp chi trả là 2.000 nghìn đồng và 0 đồng.',
          'Bước 2: Lấy điểm giữa của hai mức chi: (2.000 + 0) / 2 = 1.000 nghìn đồng.',
          'Bước 3: Đặt phí hòa vốn là 1.000 nghìn đồng/gói.'
        ],
        badStep: 1,
        violations: [
          'Không nhân trọng số xác suất 5% và 95% của từng kịch bản chi trả',
          'Lẽ ra phí hòa vốn phải bằng 2.000 nghìn đồng để phòng trường hợp xấu nhất',
          'Quên đổi nghìn đồng sang đồng làm sai kỳ vọng'
        ],
        fixAsk: 'Mức phí hòa vốn đúng theo kỳ vọng chi trả là bao nhiêu nghìn đồng?',
        fixAnswer: 100, tol: 0.01, pct: false, unit: 'nghìn đồng', errorCode: 'unweighted_average',
        explain: 'Chi trả kỳ vọng mỗi gói là 0,05 × 2.000 + 0,95 × 0 = 100 nghìn đồng → phí hòa vốn là 100 nghìn đồng.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { p: 0.10, fine: 500 }, // break-even reserve = 50
        { p: 0.04, fine: 1500 }, // 60
        { p: 0.08, fine: 1000 }, // 80
        { p: 0.05, fine: 800 }   // 40
      ], seed);
      const ans = d.p * d.fine;
      return {
        story: `Bối cảnh mới (Cam kết SLA đám mây): Mỗi tháng cụm máy chủ có xác suất ${d.p} bị gián đoạn vượt ngưỡng cam kết và phải bồi thường ${d.fine} USD; với xác suất ${(1 - d.p).toFixed(2).replace('.', ',')} cụm chạy ổn định, bồi thường 0 USD.`,
        ask: 'Nếu có phương án thuê nút dự phòng giúp loại bỏ hoàn toàn rủi ro bồi thường này, mức phí thuê TỐI ĐA mỗi tháng để kỳ vọng chi phí không cao hơn tự chịu phạt là bao nhiêu USD?',
        answer: ans, tol: 0.01, pct: false, unit: 'USD', errorCode: 'unweighted_average',
        wrongs: [[d.fine / 2, 'unweighted_average', 'Không lấy trung bình chia 2 khi xác suất sự cố nhỏ hơn 50% rất nhiều.']],
        hint: 'Điểm cân bằng (hòa vốn theo kỳ vọng) đúng bằng chi phí phạt kỳ vọng E[Phạt] = p × Mức phạt.',
        why: `Chi phí phạt kỳ vọng là ${d.p} × ${d.fine} = ${ans} USD/tháng → mức thuê điểm cân bằng là ${ans} USD.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao tung xúc xắc cân đối có kỳ vọng số chấm là 3,5 dù không mặt nào có 3,5 chấm, và con số 3,5 dùng để làm gì?',
      criteria: [
        'Kỳ vọng E[X] là trọng tâm (trung bình có trọng số) của phân phối xác suất, không bắt buộc trùng với một giá trị trong Ω.',
        'Một lần tung đơn lẻ không bao giờ ra 3,5 chấm.',
        'Ý nghĩa thực tiễn: nếu tung hàng nghìn lần, trung bình số chấm mỗi lần sẽ xấp xỉ sát 3,5 — giúp định giá và ra quyết định dài hạn.'
      ],
      sample: 'Con số 3,5 không phải là dự đoán cho một lần gieo đơn lẻ, mà là điểm trọng tâm cân bằng của 6 mặt 1..6. Dù không mặt nào có 3,5 chấm, khi lặp lại phép thử rất nhiều lần thì trung bình số chấm trên mỗi lượt sẽ hội tụ sát 3,5 — đó là cơ sở tính mức hòa vốn dài hạn.'
    }
  },

  '3.2': {
    title: 'Phương sai, độ lệch chuẩn: chọn đúng mẫu số n hay n − 1 và đơn vị',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { d: 4, sample: true },   // [96,100,104] -> /(n-1) = 32/2 = 16 ms^2
          { d: 6, sample: true },   // [94,100,106] -> 72/2 = 36 ms^2
          { d: 3, sample: false },  // [97,100,103] -> /n = 18/3 = 6 ms^2
          { d: 9, sample: false }   // [91,100,109] -> /n = 162/3 = 54 ms^2
        ], seed);
        const ss = 2 * d.d * d.d;
        const ans = d.sample ? ss / 2 : ss / 3;
        return {
          story: `Ba lần đo độ trễ của một dịch vụ cho kết quả [${100 - d.d}, 100, ${100 + d.d}] ms (trung bình đúng bằng 100 ms). Yêu cầu tính ${d.sample ? 'PHƯƠNG SAI MẪU HIỆU CHỈNH s² (chia cho n − 1 để ước lượng không chệch)' : 'PHƯƠNG SAI MÔ TẢ trên đúng 3 số đã ghi (chia cho n)'}.`,
          buildAsk: 'Chọn đúng quy trình tính phương sai và đơn vị tương ứng:',
          pieces: [
            ['sqDev', 'Tính độ lệch từng điểm so với tâm 100 ms rồi bình phương từng độ lệch trước khi cộng'],
            ['denom', d.sample ? 'Chia tổng bình phương độ lệch cho (n − 1) = 2 (phương sai mẫu hiệu chỉnh s²)' : 'Chia tổng bình phương độ lệch cho n = 3 (phương sai mô tả của đúng bộ 3 số)'],
            ['unitSq', 'Đơn vị của phương sai là bình phương đơn vị gốc: ms² (muốn về ms phải lấy căn bậc hai)'],
            ['signedSum', 'Cộng trực tiếp các độ lệch có dấu (−d + 0 + d) rồi mới bình phương']
          ],
          needPieces: ['sqDev', 'denom', 'unitSq'],
          calcAsk: `Giá trị phương sai cần tìm bằng bao nhiêu ms²? (Dung sai ±0,01):`,
          answer: ans, tol: 0.01, pct: false, unit: 'ms²',
          wrongs: [
            [d.sample ? ss / 3 : ss / 2, 'wrong_variance_denom', d.sample ? 'Bạn đã chia cho n = 3 thay vì n − 1 = 2 của phương sai mẫu hiệu chỉnh s².' : 'Đề hỏi phương sai mô tả chia cho n = 3, còn bạn chia cho n − 1 = 2.'],
            [Math.sqrt(ans), 'sd_vs_variance', 'Đó là độ lệch chuẩn (đơn vị ms), còn đề hỏi PHƯƠNG SAI (đơn vị ms²).']
          ],
          hint: `Tổng bình phương độ lệch là (−${d.d})² + 0² + ${d.d}² = ${ss} ms², rồi chia cho ${d.sample ? '2' : '3'}.`,
          why: `Tổng bình phương độ lệch = ${ss} ms²; chia cho ${d.sample ? 'n − 1 = 2' : 'n = 3'} được ${ans} ms².`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Lẫn mẫu số n với n − 1 và đơn vị ms với ms²',
        problem: 'Mẫu ngẫu nhiên n = 3 lần đo độ trễ của Dịch vụ B cho [80, 100, 120] ms (trung bình x̄ = 100 ms). Cần tính phương sai mẫu hiệu chỉnh s² (chia cho n − 1) kèm đúng đơn vị.',
        steps: [
          'Bước 1: Độ lệch quanh trung bình 100 ms lần lượt là −20, 0, +20; bình phương cộng lại được 400 + 0 + 400 = 800.',
          'Bước 2: Chia cho cỡ mẫu n = 3 được 800 / 3 ≈ 266,67.',
          'Bước 3: Ghi kết quả phương sai mẫu hiệu chỉnh s² = 266,67 ms.'
        ],
        badStep: 1,
        violations: [
          'Chia cho n = 3 thay vì n − 1 = 2 khi tính phương sai mẫu hiệu chỉnh s², đồng thời ghi sai đơn vị ms thay vì ms²',
          'Bình phương số âm (−20)² phải ra −400 nên tổng bằng 0',
          'Phải đổi 20 ms sang 0,02 giây trước khi tính mới hợp lệ'
        ],
        fixAsk: 'Giá trị đúng của phương sai mẫu hiệu chỉnh s² (theo đơn vị ms²) là bao nhiêu?',
        fixAnswer: 400, tol: 0.01, pct: false, unit: 'ms²', errorCode: 'wrong_variance_denom',
        explain: 's² = 800 / (3 − 1) = 400 ms² (và độ lệch chuẩn mẫu mới là s = √400 = 20 ms).'
      },
      {
        title: 'Tình huống B · Chỉ nhìn trung bình mà kết luận hai dịch vụ ổn định như nhau',
        problem: 'Dịch vụ A có 3 lần đo [98, 100, 102] ms; Dịch vụ B có 3 lần đo [80, 100, 120] ms. Một báo cáo viết: “Cả A và B đều có trung bình 100 ms nên mức độ ổn định như nhau, s_B gấp s_A đúng 1 lần.”',
        steps: [
          'Bước 1: Trung bình của A là 100 ms, trung bình của B cũng là 100 ms.',
          'Bước 2: Vì tâm bằng nhau nên độ lệch chuẩn mẫu s_B / s_A = 1.',
          'Bước 3: Kết luận hai dịch vụ có độ biến động ngang nhau.'
        ],
        badStep: 1,
        violations: [
          'Đồng nhất trung bình (vị trí tâm) với độ phân tán: cùng tâm 100 ms nhưng độ lệch chuẩn mẫu của B (20 ms) gấp 10 lần của A (2 ms)',
          'Trung bình của B thực ra lớn hơn 100 ms',
          'Phương sai của B chỉ gấp 10 lần phương sai của A'
        ],
        fixAsk: 'Tỷ số phương sai mẫu s²_B / s²_A giữa dịch vụ B và dịch vụ A bằng bao nhiêu lần?',
        fixAnswer: 100, tol: 0.01, pct: false, errorCode: 'mean_ignores_spread',
        explain: 's²_A = 4 ms² (s_A = 2 ms), còn s²_B = 400 ms² (s_B = 20 ms) → độ lệch chuẩn gấp 10 lần và phương sai gấp 10² = 100 lần!'
      }
    ],
    transfer: (seed) => {
      const d = pick([2, 5, 10, 3], seed);
      const ans = d; // s = sqrt(2*d^2 / 2) = d!
      return {
        story: `Bối cảnh mới (Điện áp pin): Mẫu n = 3 viên pin đo được điện áp [${(370 - d)}0, 3700, ${(370 + d)}0] mV (tức lệch −${d * 10}, 0, +${d * 10} mV quanh trung bình 3.700 mV).`,
        ask: 'Tính ĐỘ LỆCH CHUẨN MẪU HIỆU CHỈNH s (chia n − 1 rồi lấy căn bậc hai, đơn vị mV):',
        answer: ans * 10, tol: 0.01, pct: false, unit: 'mV', errorCode: 'sd_vs_variance',
        wrongs: [[(ans * 10) ** 2, 'sd_vs_variance', 'Đó là phương sai s² (đơn vị mV²), chưa lấy căn bậc hai để về đơn vị mV!']],
        hint: 'Tính s² = [(−Δ)² + 0² + Δ²] / (3 − 1) = Δ², rồi lấy căn bậc hai.',
        why: `s² = 2 × (${d * 10})² / 2 = ${(d * 10) ** 2} mV² → độ lệch chuẩn mẫu s = ${d * 10} mV.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao khi tính phương sai phải bình phương các độ lệch (xᵢ − x̄) trước khi cộng, và vì sao phương sai có đơn vị bình phương còn độ lệch chuẩn quay về đơn vị gốc?',
      criteria: [
        'Nếu không bình phương thì các độ lệch âm và dương quanh trung bình x̄ luôn triệt tiêu nhau thành 0.',
        'Bình phương làm cả dữ liệu lẫn đơn vị bị bình phương lên (ví dụ ms thành ms²).',
        'Lấy căn bậc hai của phương sai tạo ra độ lệch chuẩn (SD) có cùng đơn vị gốc với dữ liệu để so sánh trực tiếp.'
      ],
      sample: 'Nếu chỉ cộng thẳng các độ lệch (xᵢ − x̄) thì phần dương và phần âm quanh trung bình sẽ luôn triệt tiêu nhau bằng 0 dù dữ liệu dao động rất mạnh. Phép bình phương giúp mọi độ lệch đều dương nhưng đồng thời kéo đơn vị thành bình phương (như ms²), nên ta lấy căn bậc hai để thu được độ lệch chuẩn có cùng đơn vị ms với dữ liệu gốc.'
    }
  },

  '3.3': {
    title: 'Đổi đơn vị & cộng phí cố định: quy tắc biến đổi tuyến tính Y = aX + b',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { a: 2, b: 15, varX: 9 },    // Var(Y) = 36
          { a: -3, b: 50, varX: 4 },   // Var(Y) = 36
          { a: 5, b: 20, varX: 4 },    // Var(Y) = 100
          { a: -2, b: 100, varX: 16 }  // Var(Y) = 64
        ], seed);
        const ans = d.a * d.a * d.varX;
        return {
          story: `Biến ngẫu nhiên X có phương sai Var(X) = ${d.varX}. Xét biến mới Y = ${d.a}·X + ${d.b} (co giãn thang đo theo hệ số a = ${d.a} rồi tịnh tiến cộng hằng số b = ${d.b}).`,
          buildAsk: 'Chọn các quy tắc đúng khi áp phép biến đổi tuyến tính Y = aX + b:',
          pieces: [
            ['shiftNoSpread', 'Cộng hằng số b chỉ tịnh tiến toàn bộ phân phối sang vị trí mới, KHÔNG làm đổi phương sai hay độ lệch chuẩn'],
            ['scaleSq', 'Nhân hệ số a làm phương sai nhân với a²: Var(aX + b) = a²·Var(X) ≥ 0 (kể cả khi a âm)'],
            ['sdAbs', 'Độ lệch chuẩn nhân với trị tuyệt đối |a|: SD(aX + b) = |a|·SD(X) ≥ 0'],
            ['addBtoVar', 'Phương sai mới bằng a²·Var(X) + b']
          ],
          needPieces: ['shiftNoSpread', 'scaleSq', 'sdAbs'],
          calcAsk: `Tính phương sai mới Var(Y) = Var(${d.a}X + ${d.b}):`,
          answer: ans, tol: 0.01, pct: false,
          wrongs: [
            [ans + d.b, 'shift_affects_variance', `Cộng hằng số +${d.b} dịch cả dữ liệu lẫn trung bình đi cùng một đoạn nên hiệu (Y − E[Y]) triệt tiêu mất ${d.b}!`],
            [Math.abs(d.a) * d.varX, 'linear_scale_variance', 'Phương sai mang bậc bình phương nên phải nhân với a², không chỉ nhân |a|.']
          ],
          hint: 'Hằng số cộng b bị triệt tiêu trong Y − E[Y]; hệ số nhân a khi bình phương thành a².',
          why: `Var(${d.a}X + ${d.b}) = (${d.a})² × ${d.varX} = ${ans} (và độ lệch chuẩn SD(Y) = |${d.a}| × ${Math.sqrt(d.varX)} = ${Math.sqrt(ans)}).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Cho phương sai tăng theo hằng số phí cố định cộng thêm',
        problem: 'Chi phí vận chuyển biến đổi X có phương sai Var(X) = 9 (nghìn đồng)². Công ty cộng thêm phụ phí đóng gói cố định 10 nghìn đồng cho mọi đơn và nhân hệ số 2: Y = 2X + 10. Tính Var(Y).',
        steps: [
          'Bước 1: Hệ số nhân là a = 2 nên phần biến đổi nhân 2² = 4 lần: 4 × 9 = 36.',
          'Bước 2: Cộng thêm hằng số phụ phí b = 10 vào phương sai: 36 + 10 = 46.',
          'Bước 3: Kết luận Var(Y) = 46.'
        ],
        badStep: 1,
        violations: [
          'Cộng hằng số cố định 10 cho mọi đơn chỉ đẩy toàn bộ phân phối dịch sang phải 10 đơn vị mà không làm các đơn cách xa nhau thêm',
          'Lẽ ra phải cộng 10² = 100 thành 136',
          'Hệ số nhân 2 chỉ làm phương sai nhân 2 thành 18 + 10 = 28'
        ],
        fixAsk: 'Giá trị đúng của phương sai Var(Y) là bao nhiêu?',
        fixAnswer: 36, tol: 0.01, pct: false, errorCode: 'shift_affects_variance',
        explain: 'Y − E[Y] = (2X + 10) − (2E[X] + 10) = 2(X − E[X]) → hằng số 10 triệt tiêu hoàn toàn, Var(Y) = 4 × 9 = 36.'
      },
      {
        title: 'Tình huống B · Nhân hệ số âm làm độ lệch chuẩn mang dấu âm',
        problem: 'Điểm còn lại Y = 100 − 3X, biết độ lệch chuẩn của số lỗi X là SD(X) = 4. Tính độ lệch chuẩn SD(Y).',
        steps: [
          'Bước 1: Viết Y = (−3)X + 100, hằng số 100 không ảnh hưởng độ phân tán.',
          'Bước 2: Nhân hệ số a = −3 với SD(X): (−3) × 4 = −12.',
          'Bước 3: Kết luận SD(Y) = −12.'
        ],
        badStep: 1,
        violations: [
          'Quên lấy trị tuyệt đối |a| = |−3| = 3: độ lệch chuẩn là căn bậc hai không âm √(a²·Var(X)) = |a|·SD(X) ≥ 0',
          'Lẽ ra phải lấy 100 − 12 = 88',
          'Khi a âm thì phương sai cũng âm (−9 × 16 = −144)'
        ],
        fixAsk: 'Giá trị đúng của độ lệch chuẩn SD(Y) là bao nhiêu?',
        fixAnswer: 12, tol: 0.01, pct: false, errorCode: 'negative_sd',
        explain: 'Lật dấu phân phối không làm giảm hay âm độ trải rộng: SD(Y) = |−3| × 4 = 12.'
      }
    ],
    transfer: (seed) => {
      const sdC = pick([2, 3, 5, 4], seed);
      // F = 1.8 * C + 32 -> SD(F) = 1.8 * sdC
      const ans = 1.8 * sdC;
      return {
        story: `Bối cảnh mới (Đổi nhiệt độ phòng máy từ °C sang °F): Công thức đổi là F = 1,8·C + 32. Trong tuần qua độ lệch chuẩn nhiệt độ phòng máy là SD(C) = ${sdC} °C.`,
        ask: 'Độ lệch chuẩn nhiệt độ khi báo cáo theo đơn vị °F (SD(F)) bằng bao nhiêu °F? (Dung sai ±0,01)',
        answer: ans, tol: 0.01, pct: false, unit: '°F', errorCode: 'shift_affects_variance',
        wrongs: [[1.8 * sdC + 32, 'shift_affects_variance', 'Mốc +32 chỉ dịch điểm 0 của thang nhiệt độ, không cộng vào độ lệch chuẩn!']],
        hint: 'SD(a·C + b) = |a| · SD(C); hằng số +32 không làm nhiệt độ dao động rộng hơn.',
        why: `SD(F) = |1,8| × ${sdC} = ${ans.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} °F.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao cộng thêm 500 nghìn đồng tiền thưởng đồng loạt cho mọi nhân viên làm tăng lương trung bình thêm 500 nghìn nhưng phương sai và độ lệch chuẩn lương lại đứng yên không đổi?',
      criteria: [
        'Cộng cùng một hằng số b đẩy mọi điểm dữ liệu và cả điểm trung bình dịch đi đúng cùng một đoạn 500 nghìn.',
        'Khoảng cách từ lương từng người tới mức lương trung bình mới (xᵢ + b) − (x̄ + b) = xᵢ − x̄ không hề thay đổi.',
        'Vì phương sai và độ lệch chuẩn chỉ đo khoảng cách quanh trung bình nên chúng giữ nguyên.'
      ],
      sample: 'Khi ai cũng được cộng thêm đúng 500 nghìn, toàn bộ đám điểm lương và cả mức trung bình cùng trượt sang phải đúng 500 nghìn. Khoảng cách chênh lệch giữa từng người với mức trung bình mới vẫn y hệt như cũ, nên độ trải rộng (phương sai và độ lệch chuẩn) hoàn toàn không đổi.'
    }
  },

  '3.4': {
    title: 'Hệ số tương quan tuyến tính Pearson r: quan hệ cong r = 0 & biến hằng',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const k = pick([1, 2, 3, 4], seed);
        // 5 điểm đối xứng (-2, 4k), (-1, k), (0, 0), (1, k), (2, 4k) -> r = 0!
        return {
          story: `Xét 5 cặp quan sát đối xứng quanh 0 theo hàm bậc hai Y = ${k}·X²: (−2; ${4 * k}), (−1; ${k}), (0; 0), (1; ${k}), (2; ${4 * k}).`,
          buildAsk: 'Chọn đúng các nhận định toán học về hệ số tương quan Pearson r trên bộ dữ liệu cong đối xứng này:',
          pieces: [
            ['covZero', 'Nhánh trái đi xuống và nhánh phải đi lên đối xứng triệt tiêu tích độ lệch (xᵢ − x̄)(yᵢ − ȳ) làm tử số hiệp phương sai bằng 0'],
            ['notIndep', 'Dù r = 0 nhưng Y phụ thuộc hàm số hoàn toàn vào X (biết X tính chắc chắn được Y), nên r = 0 KHÔNG suy ra độc lập'],
            ['linearOnly', 'Hệ số Pearson r chỉ đo mức độ gắn kết theo ĐƯỜNG THẲNG (tuyến tính)'],
            ['rMeansIndep', 'Hễ r = 0 thì X và Y hoàn toàn không có mối liên hệ nào']
          ],
          needPieces: ['covZero', 'notIndep', 'linearOnly'],
          calcAsk: 'Giá trị hệ số tương quan tuyến tính Pearson r của 5 điểm đối xứng trên bằng bao nhiêu?',
          answer: 0, tol: 1e-6, pct: false,
          wrongs: [
            [1, 'nonlinear_as_r1', 'Y xác định theo X nhưng là parabol đối xứng chứ không phải đường thẳng tăng đơn điệu nên r không bằng 1!']
          ],
          hint: 'x̄ = 0; với mỗi điểm (x, y) bên phải luôn có (−x, y) bên trái làm tổng xᵢ(yᵢ − ȳ) triệt tiêu bằng 0.',
          why: 'Tử số Σ(xᵢ − 0)(yᵢ − ȳ) = 0 trong khi cả X và Y đều có độ lệch chuẩn dương → r = 0 dù Y = ' + k + 'X² phụ thuộc chặt vào X.'
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Kết luận hai biến độc lập chỉ vì r = 0',
        problem: 'Đo hiệu suất pin Y theo độ lệch nhiệt độ X ∈ {−2, −1, 0, +1, +2} thu được Y = 100 − 5X² (đạt đỉnh ở 0, giảm đều hai bên). Tính ra hệ số tương quan Pearson r = 0, một bạn kết luận:',
        steps: [
          'Bước 1: Tính hiệp phương sai mẫu giữa X và Y được 0 → hệ số tương quan r = 0.',
          'Bước 2: Theo lý thuyết, hai biến độc lập thì có hệ số tương quan bằng 0.',
          'Bước 3: Vậy r = 0 chứng minh hiệu suất pin Y độc lập, không phụ thuộc gì vào độ lệch nhiệt độ X.'
        ],
        badStep: 2,
        violations: [
          'Đảo chiều mệnh đề sai: “Độc lập ⇒ r = 0” đúng, nhưng “r = 0 ⇒ Độc lập” SAI vì r chỉ phát hiện xu hướng đường thẳng, bỏ sót quan hệ cong parabol Y = 100 − 5X²',
          'Tính sai: với Y = 100 − 5X² trên miền đối xứng thì r phải bằng −1',
          'Hệ số tương quan r không bao giờ nhận giá trị 0'
        ],
        fixAsk: 'Tại X = −2 và X = +2 thì Y đều giảm xuống đúng bao nhiêu (chứng tỏ biết X dự báo chính xác Y)?',
        fixAnswer: 80, tol: 1e-6, pct: false, errorCode: 'zero_corr_means_indep',
        explain: 'Tại X = ±2, Y = 100 − 5×4 = 80 hoàn toàn xác định theo X! r = 0 chỉ nói đường thẳng khớp tốt nhất nằm ngang, không hề nói hai biến độc lập.'
      },
      {
        title: 'Tình huống B · Gán r = 0 khi một biến là hằng số không đổi',
        problem: 'Trong 5 lần đo, kỹ sư khóa cố định điện áp đầu vào X = 12 V không đổi: (12; 10), (12; 12), (12; 9), (12; 11), (12; 13). Phần mềm tự báo lỗi chia 0, nhưng sinh viên sửa tay thành r = 0.',
        steps: [
          'Bước 1: Vì mọi xᵢ = 12 = x̄ nên tử số Σ(xᵢ − x̄)(yᵢ − ȳ) = 0.',
          'Bước 2: Tử số bằng 0 chia cho bất kỳ mẫu số nào cũng bằng 0.',
          'Bước 3: Ghi báo cáo hệ số tương quan r = 0.'
        ],
        badStep: 1,
        violations: [
          'Khi X là hằng số thì độ lệch chuẩn s_X = 0 làm mẫu số s_X·s_Y = 0 → phép chia 0/0 làm hệ số tương quan r KHÔNG XÁC ĐỊNH, khác với r = 0 trong quan hệ cong',
          'Khi X hằng số thì r phải bằng 1',
          'Chỉ cần đổi 12 V sang 12.000 mV thì s_X sẽ khác 0'
        ],
        fixAsk: 'Chọn kết luận đúng khi một trong hai biến giữ giá trị hằng số ở mọi quan sát (s_X = 0):',
        fixOptions: [
          ['Hệ số tương quan Pearson r không xác định (mẫu số bằng 0)', true],
          ['Hệ số tương quan r = 0', false],
          ['Hệ số tương quan r = 1 vì X hoàn toàn ổn định', false]
        ],
        errorCode: 'constant_var_corr',
        explain: 'Công thức r = Cov(X,Y)/(s_X·s_Y) đòi hỏi cả s_X > 0 và s_Y > 0; khi X không biến thiên thì không thể đo tương quan.'
      }
    ],
    transfer: (seed) => {
      const r0 = pick([0.75, -0.60, 0.82, -0.45], seed);
      return {
        story: `Bối cảnh mới (Đổi đơn vị tiền tệ và khoảng cách): Giữa quãng đường giao hàng X (tính bằng km) và thời gian giao Y (tính bằng phút), hệ số tương quan mẫu là r = ${r0}. Nay bộ phận quốc tế đổi X sang mét (X' = 1.000·X) và cộng thêm 5 phút xử lý kho cố định vào Y (Y' = Y + 5).`,
        ask: 'Hệ số tương quan Pearson mới r(X\', Y\') bằng bao nhiêu? (Dung sai ±0,001)',
        answer: r0, tol: 0.001, pct: false, errorCode: 'scale_changes_r',
        wrongs: [[r0 * 1000, 'scale_changes_r', 'Hệ số r là đại lượng chuẩn hóa không thứ nguyên (nằm trong [−1; 1]), nhân 1.000 ở cả tử và mẫu đã tự giản ước!']],
        hint: 'Phép đổi thang đo dương a > 0 giữ nguyên dấu và triệt tiêu ở cả tử lẫn mẫu của r.',
        why: `Với a = 1.000 > 0 và b = +5, chuẩn hóa z của từng điểm không đổi nên r(X', Y') = ${r0}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: sự khác nhau giữa “r = 0 trong quan hệ cong Y = X²” và “r không xác định khi X là hằng số” là gì, và vì sao luôn phải vẽ biểu đồ phân tán trước khi tin vào con số r?',
      criteria: [
        'Ở quan hệ cong đối xứng Y = X², cả X và Y đều biến thiên (mẫu số > 0) nhưng hai nhánh âm–dương triệt tiêu hiệp phương sai làm r = 0.',
        'Khi X là hằng số, X không biến thiên làm mẫu số s_X = 0 nên r dạng 0/0 không xác định.',
        'Chỉ nhìn một số r = 0 mà không vẽ scatter plot sẽ bỏ lọt một quy luật phi tuyến cực mạnh.'
      ],
      sample: 'Trong quan hệ parabol đối xứng Y = X², cả hai biến đều thay đổi (mẫu số dương) nhưng độ dốc âm bên trái triệt tiêu độ dốc dương bên phải làm r = 0; còn khi X giữ hằng số thì s_X = 0 khiến mẫu số bằng 0 nên r không xác định. Vì r chỉ nhìn thấy xu hướng đường thẳng, ta luôn phải vẽ đồ thị phân tán để không bỏ sót các quan hệ cong chặt chẽ.'
    }
  },

  /* ==================== CHƯƠNG 4 ==================== */
  '4.1': {
    title: 'Phân phối Nhị thức: liệt kê đủ C(n, k) đường rồi gom trọng số',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { n: 4, k: 2, p: 0.5 }, // 6 * 0.0625 = 0.375
          { n: 3, k: 2, p: 0.8 }, // 3 * 0.64 * 0.2 = 0.384
          { n: 4, k: 3, p: 0.5 }, // 4 * 0.0625 = 0.25
          { n: 5, k: 2, p: 0.4 }  // 10 * 0.16 * 0.216 = 0.3456
        ], seed);
        const ways = comb(d.n, d.k);
        const ans = ways * (d.p ** d.k) * ((1 - d.p) ** (d.n - d.k));
        return {
          story: `Thực hiện n = ${d.n} phép thử độc lập, mỗi phép thử có xác suất thành công cố định p = ${d.p}. Cần tìm xác suất có ĐÚNG k = ${d.k} lần thành công ở bất kỳ vị trí nào.`,
          buildAsk: 'Chọn đủ giả định và các thừa số tạo nên công thức Nhị thức P(X = k):',
          pieces: [
            ['iid', 'Các phép thử độc lập và xác suất thành công p giữ cố định ở mọi lượt'],
            ['combFactor', `Nhân hệ số tổ hợp C(${d.n}, ${d.k}) = ${ways} đường rời nhau có đúng ${d.k} thành công`],
            ['pathProb', `Mỗi đường cụ thể có cùng xác suất p^k · (1 − p)^(n − k)`],
            ['onePathOnly', 'Chỉ cần tính p^k · (1 − p)^(n − k) của một thứ tự đầu tiên']
          ],
          needPieces: ['iid', 'combFactor', 'pathProb'],
          calcAsk: `Tính P(X = ${d.k}) với n = ${d.n}, p = ${d.p} (dung sai ±0,0005):`,
          answer: ans, tol: 0.0005, pct: true,
          wrongs: [
            [(d.p ** d.k) * ((1 - d.p) ** (d.n - d.k)), 'missing_binomial_coeff', `Bạn mới tính 1 đường thứ tự cố định (ví dụ ${d.k} lần đầu thành công rồi trượt hết), thiếu hệ số C(${d.n}, ${d.k}) = ${ways} đường!`],
            [d.p ** d.k, 'ignored_failures', `Bạn quên nhân xác suất (1 − p)^(${d.n - d.k}) cho ${d.n - d.k} lần thất bại còn lại.`]
          ],
          hint: `Số đường thỏa đúng ${d.k} thành công là C(${d.n}, ${d.k}) = ${ways}; nhân với p^${d.k}·(1−p)^${d.n - d.k}.`,
          why: `C(${d.n}, ${d.k}) × ${d.p}^${d.k} × ${(1 - d.p).toFixed(1).replace('.', ',')}^${d.n - d.k} = ${ways} × ${(ans / ways).toFixed(4).replace('.', ',')} = ${ans.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Chỉ tính một thứ tự thay vì gom đủ C(n, k) đường',
        problem: 'Một cầu thủ ném phạt 3 quả độc lập, mỗi quả vào rổ với xác suất p = 0,80. Tính xác suất cầu thủ ném vào ĐÚNG 2 quả trong 3 quả.',
        steps: [
          'Bước 1: Đúng 2 quả vào và 1 quả trượt có xác suất 0,80 × 0,80 × 0,20.',
          'Bước 2: Thực hiện phép nhân: 0,64 × 0,20 = 0,128.',
          'Bước 3: Kết luận xác suất ném vào đúng 2 quả là 0,128 (12,8%).'
        ],
        badStep: 0,
        violations: [
          '0,128 mới là xác suất của RIÊNG 1 thứ tự (Vào–Vào–Trượt); đề không cố định quả nào trượt nên phải nhân C(3, 2) = 3 đường (VVT, VTV, TVV)',
          'Lẽ ra phải tính 0,80 × 0,80 = 0,64 vì quả trượt không tính',
          'Ba quả ném của cùng một người không bao giờ tính bằng phép nhân'
        ],
        fixAsk: 'Xác suất đúng để vào đúng 2 trong 3 quả là bao nhiêu?',
        fixAnswer: 0.384, tol: 0.0005, pct: true, errorCode: 'missing_binomial_coeff',
        explain: 'Ba đường rời nhau (VVT, VTV, TVV) mỗi đường 0,128 → P(X = 2) = 3 × 0,128 = 0,384 (38,4%).'
      },
      {
        title: 'Tình huống B · Nhầm “2 lần đầu thành công bất kể lần 3” với “đúng 2 lần trong 3 lần”',
        problem: 'Vẫn 3 lần gửi gói tin độc lập với p = 0,80. Câu hỏi lần này hỏi: “Tính xác suất 2 LẦN ĐẦU TIÊN đều thành công (bất kể lần thứ 3 thành công hay thất bại)”. Bạn áp công thức C(3, 2)×0,8²×0,2 = 0,384.',
        steps: [
          'Bước 1: Thấy có chữ “2 lần thành công” và “3 lần thử” nên gọi X ~ Binomial(3; 0,8).',
          'Bước 2: Tính P(X = 2) = C(3, 2) × 0,8² × 0,2 = 0,384.',
          'Bước 3: Kết luận xác suất 2 lần đầu thành công là 0,384.'
        ],
        badStep: 0,
        violations: [
          'Đề đã khóa cứng vị trí 2 lần đầu thành công và để tự do lần 3 (gồm cả S-S-F lẫn S-S-S), không phải biến cố “đúng 2 lần bất kỳ”',
          'Phải nhân thêm C(3, 3) vào 0,384',
          'Lẽ ra chỉ bằng 0,8² × 0,2 = 0,128'
        ],
        fixAsk: 'Xác suất đúng để 2 lần đầu tiên đều thành công (bất kể lần 3) bằng bao nhiêu?',
        fixAnswer: 0.64, tol: 0.001, pct: true, errorCode: 'order_vs_count_event',
        explain: 'P(S₁ ∩ S₂) = 0,8 × 0,8 = 0,64 (kiểm lại trên cây 3 lượt: P(SSF) + P(SSS) = 0,128 + 0,512 = 0,64).'
      }
    ],
    transfer: (seed) => {
      const p = pick([0.9, 0.8, 0.7, 0.75], seed);
      // 4 nút độc lập, hệ thống sống khi >= 3 nút sống: C(4,3)p^3(1-p) + p^4
      const ans = 4 * (p ** 3) * (1 - p) + (p ** 4);
      return {
        story: `Bối cảnh mới (Cụm đồng thuận 4 nút): Một cụm lưu trữ gồm 4 nút hoạt động độc lập, trong một giờ cao điểm mỗi nút phản hồi kịp với xác suất p = ${p}. Cụm ghi dữ liệu thành công nếu có ÍT NHẤT 3 nút phản hồi kịp (tức k = 3 hoặc k = 4).`,
        ask: 'Tính xác suất cụm ghi dữ liệu thành công (dung sai ±0,001):',
        answer: ans, tol: 0.001, pct: true, errorCode: 'missing_binomial_coeff',
        wrongs: [[(p ** 3) * (1 - p) + (p ** 4), 'missing_binomial_coeff', 'Bạn quên nhân C(4, 3) = 4 cách chọn nút duy nhất bị trễ ở trường hợp k = 3!']],
        hint: 'Cộng hai biến cố rời nhau: P(X = 3) + P(X = 4) = 4·p³(1−p) + p⁴.',
        why: `P(X = 3) + P(X = 4) = ${(4 * (p ** 3) * (1 - p)).toFixed(4).replace('.', ',')} + ${(p ** 4).toFixed(4).replace('.', ',')} = ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: mỗi phần trong công thức C(n, k)·p^k·(1 − p)^(n − k) đóng vai trò gì trên cây phép thử n bước, và hai điều kiện nào bị phá vỡ thì không được dùng công thức này?',
      criteria: [
        'p^k·(1 − p)^(n − k) là xác suất của MỘT đường cụ thể gồm k thành công và n − k thất bại.',
        'C(n, k) đếm số đường rời nhau trên cây cùng có đúng k lần thành công để cộng gom lại.',
        'Hai giả định bắt buộc: các lượt phải độc lập và xác suất thành công p không đổi qua các lượt.'
      ],
      sample: 'Trên cây n lượt thử, tích p^k·(1 − p)^(n − k) là trọng số của đúng một nhánh thứ tự có k thành công và n − k thất bại, còn C(n, k) đếm tổng số nhánh rời nhau như thế để cộng lại. Công thức này lập tức sai nếu các lượt phụ thuộc nhau hoặc xác suất p thay đổi sau mỗi lượt (ví dụ rút không hoàn lại từ lô nhỏ).'
    }
  },

  '4.2': {
    title: 'Rút không hoàn lại (Siêu bội): cập nhật cả tử số lẫn mẫu số sau mỗi lượt',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { N: 20, M: 5, askJoint: false },  // P(L2|L1) = 4/19
          { N: 15, M: 6, askJoint: true },   // P(L1 & L2) = 6/15 * 5/14 = 1/7
          { N: 16, M: 4, askJoint: false },  // P(L2|L1) = 3/15 = 0.2
          { N: 12, M: 4, askJoint: true }    // P(L1 & L2) = 4/12 * 3/11 = 1/11
        ], seed);
        const cond = (d.M - 1) / (d.N - 1);
        const joint = (d.M / d.N) * cond;
        const ans = d.askJoint ? joint : cond;
        return {
          story: `Lô kiểm tra có N = ${d.N} linh kiện, trong đó có M = ${d.M} linh kiện lỗi. Kỹ thuật viên lấy lần lượt 2 linh kiện KHÔNG HOÀN LẠI.`,
          buildAsk: 'Chọn đúng cơ chế cập nhật trạng thái lô hàng khi rút không hoàn lại:',
          pieces: [
            ['decTotal', `Sau lượt đầu, tổng số linh kiện còn lại trong lô giảm từ ${d.N} xuống ${d.N - 1}`],
            ['decBad', `Nếu lượt đầu đã rút ra linh kiện lỗi, số linh kiện lỗi còn lại giảm từ ${d.M} xuống ${d.M - 1}`],
            ['distinguish', 'Phân biệt P(lần 2 lỗi | biết lần 1 lỗi) với xác suất đồng thời P(cả 2 lần cùng lỗi)'],
            ['constP', `Giữ nguyên xác suất ${d.M}/${d.N} cho lượt thứ hai như rút có hoàn lại`]
          ],
          needPieces: ['decTotal', 'decBad', 'distinguish'],
          calcAsk: d.askJoint
            ? `Tính xác suất ĐỒNG THỜI cả hai lần rút đều gặp linh kiện lỗi P(L₁ ∩ L₂) (phân số, thập phân hoặc %, dung sai ±0,001):`
            : `Biết lần đầu ĐÃ rút phải linh kiện lỗi, tính xác suất có điều kiện lần thứ hai cũng gặp lỗi P(L₂ | L₁) (phân số, thập phân hoặc %, dung sai ±0,001):`,
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [d.askJoint ? (d.M / d.N) ** 2 : d.M / d.N, 'forgot_without_replacement', 'Bạn quên cập nhật số linh kiện còn lại (tính như có hoàn lại)!'],
            [d.askJoint ? cond : joint, 'cond_vs_joint', d.askJoint ? 'Đó mới là P(L₂ | L₁), chưa nhân xác suất lượt đầu P(L₁)!' : 'Đó là P(L₁ ∩ L₂) trước khi rút, còn đề đã cho biết lần 1 chắc chắn lỗi rồi!']
          ],
          hint: d.askJoint ? 'P(L₁ ∩ L₂) = P(L₁) × P(L₂ | L₁) = (M/N) × ((M−1)/(N−1)).' : 'Lần 1 đã lấy đi 1 linh kiện lỗi nên lô còn N − 1 chiếc với M − 1 chiếc lỗi.',
          why: d.askJoint
            ? `P(L₁ ∩ L₂) = (${d.M}/${d.N}) × (${d.M - 1}/${d.N - 1}) ≈ ${ans.toFixed(4).replace('.', ',')}.`
            : `Sau lượt đầu lỗi, còn ${d.M - 1} lỗi trong ${d.N - 1} linh kiện → P(L₂ | L₁) = ${d.M - 1}/${d.N - 1} ≈ ${ans.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Quên giảm mẫu số và tử số khi không hoàn lại',
        problem: 'Hộp có 20 linh kiện gồm 5 linh kiện lỗi và 15 linh kiện tốt. Rút không hoàn lại 2 linh kiện liên tiếp. Biết linh kiện đầu tiên rút ra bị lỗi, tính xác suất linh kiện thứ hai cũng bị lỗi.',
        steps: [
          'Bước 1: Ban đầu tỷ lệ linh kiện lỗi trong hộp là 5 / 20 = 25%.',
          'Bước 2: Lần rút thứ hai cũng lấy ngẫu nhiên từ hộp đó nên xác suất lỗi vẫn là 5 / 20.',
          'Bước 3: Kết luận P(L₂ | L₁) = 0,25.'
        ],
        badStep: 1,
        violations: [
          'Quên cập nhật trạng thái hộp khi rút KHÔNG hoàn lại: đã lấy ra 1 chiếc lỗi thì hộp chỉ còn 19 chiếc với 4 chiếc lỗi',
          'Lẽ ra chỉ giảm tử số thành 4/20 = 0,20 còn mẫu số giữ nguyên 20',
          'Phải lấy (5/20) × (4/19) = 1/19 cho câu hỏi đã biết lần 1 lỗi'
        ],
        fixAsk: 'Giá trị đúng của P(L₂ | L₁) là bao nhiêu? (Nhập 4/19 hoặc số thập phân/%, dung sai ±0,001):',
        fixAnswer: 4 / 19, tol: 0.001, pct: true, errorCode: 'forgot_without_replacement',
        explain: 'Hộp còn 19 linh kiện trong đó còn 4 chiếc lỗi → P(L₂ | L₁) = 4/19 ≈ 0,2105 (21,05%), thấp hơn 5/20 = 25%.'
      },
      {
        title: 'Tình huống B · Lẫn P(L₂ | L₁) với P(cả hai lần cùng lỗi)',
        problem: 'Vẫn hộp 20 linh kiện có 5 chiếc lỗi, rút không hoàn lại 2 chiếc. Đề hỏi trước khi rút: “Tính xác suất CẢ HAI chiếc rút ra đều là linh kiện lỗi”. Bạn trả lời 4/19.',
        steps: [
          'Bước 1: Chiếc thứ hai rút không hoàn lại sau chiếc lỗi đầu có xác suất 4/19.',
          'Bước 2: Vì cả hai chiếc phải lỗi nên kết quả cần tìm chính là 4/19.',
          'Bước 3: Đáp số 4/19 ≈ 21,05%.'
        ],
        badStep: 1,
        violations: [
          'Thiếu thừa số P(L₁) = 5/20 của lượt đầu: trước khi rút, lượt đầu chưa chắc ra lỗi nên phải nhân (5/20) × (4/19)',
          'Lẽ ra phải cộng 5/20 + 4/19',
          'Phải tính (5/20)² = 1/16'
        ],
        fixAsk: 'Xác suất đúng để cả hai chiếc rút không hoàn lại đều lỗi là bao nhiêu? (Nhập 1/19 hoặc thập phân/%, dung sai ±0,001):',
        fixAnswer: 1 / 19, tol: 0.001, pct: true, errorCode: 'cond_vs_joint',
        explain: 'P(L₁ ∩ L₂) = (5/20) × (4/19) = 20/380 = 1/19 ≈ 0,0526 (hoặc C(5,2)/C(20,2) = 10/190 = 1/19).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { N: 10, M: 3, k: 2 }, // C(3,2)/C(10,2) = 3/45 = 1/15
        { N: 12, M: 4, k: 2 }, // 6/66 = 1/11
        { N: 10, M: 4, k: 2 }, // 6/45 = 2/15
        { N: 9, M: 3, k: 2 }   // 3/36 = 1/12
      ], seed);
      const ans = comb(d.M, 2) / comb(d.N, 2);
      return {
        story: `Bối cảnh mới (Kiểm toán chứng từ): Tập hồ sơ thanh toán có ${d.N} hóa đơn, trong đó có ${d.M} hóa đơn ghi sai mã thuế. Kiểm toán viên chọn ngẫu nhiên 2 hóa đơn khác nhau (không hoàn lại) để đối chiếu chi tiết.`,
        ask: 'Tính xác suất CẢ 2 hóa đơn được chọn đều là hóa đơn ghi sai mã thuế (phân số, thập phân hoặc %, dung sai ±0,001):',
        answer: ans, tol: 0.001, pct: true, errorCode: 'forgot_without_replacement',
        wrongs: [[(d.M / d.N) ** 2, 'forgot_without_replacement', 'Chọn 2 hóa đơn khác nhau là không hoàn lại, không được dùng (M/N)²!']],
        hint: 'Dùng C(M, 2) / C(N, 2) hoặc tích (M / N) × ((M − 1) / (N − 1)).',
        why: `(${d.M}/${d.N}) × (${d.M - 1}/${d.N - 1}) = ${comb(d.M, 2)}/${comb(d.N, 2)} ≈ ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: vì sao khi rút không hoàn lại từ một lô nhỏ, các lượt rút không còn độc lập, nhưng nếu lô cực lớn (ví dụ 1 triệu sản phẩm, rút 2 chiếc) thì kết quả lại xấp xỉ rút có hoàn lại?',
      criteria: [
        'Ở lô nhỏ (như 20 chiếc), kết quả lượt 1 làm đổi đáng kể tỷ lệ còn lại cho lượt 2 (từ 5/20 xuống 4/19 hoặc lên 5/19), tức lượt 2 phụ thuộc lượt 1.',
        'Ở lô cực lớn (N = 1.000.000), việc bớt đi 1 chiếc làm tỷ lệ M/N và (M−1)/(N−1) lệch nhau không đáng kể.',
        'Nhờ đó khi n/N rất nhỏ (thường < 5%), nhị thức xấp xỉ tốt siêu bội.'
      ],
      sample: 'Khi rút không hoàn lại từ lô nhỏ 20 chiếc, lượt đầu ra lỗi làm tỷ lệ lỗi cho lượt hai tụt ngay từ 5/20 (25%) xuống 4/19 (21,05%), nghĩa là kết quả lượt trước làm đổi xác suất lượt sau nên không còn độc lập. Nhưng nếu lô có 1 triệu chiếc thì bớt đi 1 chiếc hầu như không làm nhúc nhích tỷ lệ phần trăm của lô, nên siêu bội lúc đó xấp xỉ rất sát nhị thức.'
    }
  },

  '4.3': {
    title: 'Chuẩn hóa z = (x − μ)/σ và tô đúng miền đuôi phân phối Chuẩn',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { mu: 500, sd: 50, x: 550, upper: true },   // z = 1, P = 1 - Phi(1) ≈ 0.1587
          { mu: 100, sd: 10, x: 120, upper: true },   // z = 2, P ≈ 0.0228
          { mu: 250, sd: 4, x: 246, upper: false },   // z = -1, P(X < 246) ≈ 0.1587
          { mu: 60, sd: 12, x: 78, upper: true }      // z = 1.5, P ≈ 0.0668
        ], seed);
        const z = (d.x - d.mu) / d.sd;
        const ans = d.upper ? 1 - phi(z) : phi(z);
        return {
          story: `Đại lượng X tuân theo phân phối chuẩn N(μ = ${d.mu}, σ² = ${d.sd * d.sd}), trong đó ${d.mu} là trung bình và ${d.sd * d.sd} là phương sai. Cần tính xác suất miền đuôi ${d.upper ? `P(X > ${d.x})` : `P(X < ${d.x})`}.`,
          buildAsk: 'Chọn đúng các bước chuẩn hóa và đọc diện tích đuôi trên đường cong Chuẩn:',
          pieces: [
            ['useSd', 'Lấy căn phương sai để được độ lệch chuẩn σ (cùng đơn vị với X và μ) rồi đặt ở mẫu số của z = (x − μ)/σ'],
            ['shadeTail', d.upper ? 'Miền X > x là đuôi BÊN PHẢI nên lấy 1 − Φ(z)' : 'Miền X < x là đuôi BÊN TRÁI nên lấy đúng Φ(z)'],
            ['useVar', `Chia trực tiếp (x − μ) cho phương sai σ² = ${d.sd * d.sd}`],
            ['swapTail', d.upper ? 'Đọc thẳng Φ(z) làm diện tích đuôi phải' : 'Lấy 1 − Φ(z) cho miền bên trái']
          ],
          needPieces: ['useSd', 'shadeTail'],
          calcAsk: `Tính ${d.upper ? `P(X > ${d.x})` : `P(X < ${d.x})`} (nhập số thập phân hoặc %, dung sai ±0,002):`,
          answer: ans, tol: 0.002, pct: true,
          wrongs: [
            [d.upper ? phi(z) : 1 - phi(z), 'tail_inversion', 'Bạn đang lấy ngược phía đuôi của đường cong chuẩn (nhầm Φ(z) với 1 − Φ(z))!'],
            [d.upper ? 1 - phi((d.x - d.mu) / (d.sd * d.sd)) : phi((d.x - d.mu) / (d.sd * d.sd)), 'variance_instead_of_sd', `Bạn đã chia cho phương sai σ² = ${d.sd * d.sd} thay vì độ lệch chuẩn σ = ${d.sd}!`]
          ],
          hint: `Tính z = (${d.x} − ${d.mu}) / ${d.sd} = ${z}, rồi dùng Φ(1) ≈ 0,8413; Φ(1,5) ≈ 0,9332; Φ(2) ≈ 0,9772.`,
          why: `z = ${z} → diện tích đuôi cần tìm là ${ans.toFixed(4).replace('.', ',')} (${(ans * 100).toFixed(2).replace('.', ',')}%).`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Dùng phương sai σ² thay cho độ lệch chuẩn σ khi chuẩn hóa z',
        problem: 'Điểm đánh giá X tuân theo phân phối chuẩn N(100; 25), trong đó ký hiệu tham số thứ hai là phương sai σ² = 25. Tính điểm chuẩn hóa z tại ngưỡng x = 110.',
        steps: [
          'Bước 1: Đọc từ N(100; 25) được trung bình μ = 100 và tham số thứ hai là 25.',
          'Bước 2: Thay vào công thức chuẩn hóa: z = (110 − 100) / 25.',
          'Bước 3: Kết luận ngưỡng 110 chỉ cách trung bình z = 0,4 độ lệch chuẩn.'
        ],
        badStep: 1,
        violations: [
          'Chia (x − μ) cho phương sai σ² = 25 (khác đơn vị!) thay vì độ lệch chuẩn σ = √25 = 5',
          'Lẽ ra phải tính z = (100 − 110) / 5 = −2 cho điểm x = 110 > μ',
          'Phải bình phương tử số (110 − 100)² trước khi chia'
        ],
        fixAsk: 'Giá trị điểm chuẩn hóa z đúng tại x = 110 là bao nhiêu?',
        fixAnswer: 2, tol: 0.001, pct: false, errorCode: 'variance_instead_of_sd',
        explain: 'σ = √25 = 5 → z = (110 − 100) / 5 = +2 (cao hơn trung bình đúng 2 độ lệch chuẩn).'
      },
      {
        title: 'Tình huống B · Đảo đuôi phải P(X > c) thành diện tích bên trái Φ(z)',
        problem: 'Thời gian tải trang X ~ N(μ = 2,0 giây; σ = 0,5 giây). Tính xác suất trang tải CHẬM HƠN 2,5 giây, tức P(X > 2,5).',
        steps: [
          'Bước 1: Chuẩn hóa ngưỡng 2,5 giây: z = (2,5 − 2,0) / 0,5 = +1,0.',
          'Bước 2: Tra hàm phân phối tích lũy chuẩn tắc được Φ(1,0) ≈ 0,8413.',
          'Bước 3: Kết luận xác suất trang tải chậm hơn 2,5 giây là 84,13%.'
        ],
        badStep: 2,
        violations: [
          'Φ(1,0) = P(Z ≤ 1,0) là diện tích BÊN TRÁI ngưỡng 2,5 giây; câu hỏi hỏi P(X > 2,5) trên miền > μ thì diện tích đuôi phải nhỏ hơn 0,5 (bằng 1 − Φ(1,0))',
          'Tính sai z: lẽ ra z = (2,5 − 2,0) / 0,25 = 2,0',
          'Với phân phối chuẩn đối xứng thì P(X > 2,5) luôn bằng 0,50'
        ],
        fixAsk: 'Xác suất đúng P(X > 2,5) bằng bao nhiêu? (Dung sai ±0,002):',
        fixAnswer: 1 - phi(1), tol: 0.002, pct: true, errorCode: 'tail_inversion',
        explain: 'Ngưỡng 2,5 nằm bên phải tâm 2,0 nên đuôi phải chỉ chiếm 1 − 0,8413 = 0,1587 (15,87%).'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { mu: 250, sd: 5, cut: 240 },  // z = -2, P(X < 240) ≈ 0.0228
        { mu: 500, sd: 10, cut: 490 }, // z = -1, P ≈ 0.1587
        { mu: 1000, sd: 20, cut: 970 },// z = -1.5, P ≈ 0.0668
        { mu: 330, sd: 4, cut: 322 }   // z = -2, P ≈ 0.0228
      ], seed);
      const z = (d.cut - d.mu) / d.sd;
      const ans = phi(z);
      return {
        story: `Bối cảnh mới (Kiểm soát thiếu hụt đóng gói): Máy chiết rót tự động có lượng dung dịch X ~ N(μ = ${d.mu} ml, σ = ${d.sd} ml). Một chai bị loại nếu lượng dung dịch THẤP HƠN ${d.cut} ml.`,
        ask: `Tính tỷ lệ chai bị loại P(X < ${d.cut}) (nhập số thập phân hoặc %, dung sai ±0,002):`,
        answer: ans, tol: 0.002, pct: true, errorCode: 'tail_inversion',
        wrongs: [[1 - ans, 'tail_inversion', `Ngưỡng ${d.cut} nằm bên trái tâm ${d.mu} nên tỷ lệ thiếu hụt phải nhỏ hơn 50%!`]],
        hint: `Tính z = (${d.cut} − ${d.mu}) / ${d.sd} < 0; kiểm nhanh kết quả phải < 0,50.`,
        why: `z = ${z} → Φ(${z}) ≈ ${ans.toFixed(4).replace('.', ',')} (${(ans * 100).toFixed(2).replace('.', ',')}%).`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: điểm chuẩn hóa z = (x − μ)/σ có ý nghĩa thực tế là gì, và mẹo kiểm nhanh nào giúp không bao giờ bị lấy nhầm đuôi 84% thay vì 16%?',
      criteria: [
        'z đo xem giá trị x nằm cách tâm μ bao nhiêu lần độ lệch chuẩn σ (và nằm về phía phải hay trái tâm).',
        'Nhờ chia cùng đơn vị cho σ > 0 nên z không còn phụ thuộc đơn vị gốc (gam, ml, giây).',
        'Mẹo kiểm tra đối xứng: đường chuẩn chia đôi 50%–50% tại tâm μ; hễ miền đuôi không chứa tâm μ thì diện tích bắt buộc phải < 50%.'
      ],
      sample: 'Chỉ số z = (x − μ)/σ cho biết điểm x đang đứng cách tâm trung bình μ bao nhiêu bước độ lệch chuẩn σ (dương là bên phải tâm, âm là bên trái tâm). Để không bao giờ đảo nhầm đuôi, hãy vẽ trục đối xứng tại μ chia diện tích làm hai nửa 50%–50%: nếu miền đang tô nằm hoàn toàn một phía không chứa tâm μ thì xác suất bắt buộc phải nhỏ hơn 50%.'
    }
  },

  '4.4': {
    title: 'Chọn đúng mô hình xác suất từ cơ chế vật lý của quy trình kiểm tra lô',
    model: {
      kind: 'faded',
      variants: (seed) => {
        const d = pick([
          { N: 12, M: 3, n: 3, replace: false }, // P(0 bad) = C(9,3)/C(12,3) = 84/220
          { N: 10, M: 4, n: 2, replace: false }, // P(0 bad) = C(6,2)/C(10,2) = 15/45 = 1/3
          { N: 10, M: 2, n: 3, replace: true },  // P(0 bad) = 0.8^3 = 0.512
          { N: 15, M: 5, n: 2, replace: false }  // P(0 bad) = C(10,2)/C(15,2) = 45/105 = 3/7
        ], seed);
        const ans = d.replace ? ((d.N - d.M) / d.N) ** d.n : comb(d.N - d.M, d.n) / comb(d.N, d.n);
        return {
          story: `Kho có lô nhỏ N = ${d.N} thiết bị, trong đó có M = ${d.M} thiết bị lỗi. Kỹ sư lấy n = ${d.n} lượt kiểm tra theo quy trình ${d.replace ? 'CÓ HOÀN LẠI (ghi mã xong trả lại lô, xáo đều rồi mới lấy lượt sau)' : 'KHÔNG HOÀN LẠI (chọn đồng thời một nhóm ' + d.n + ' thiết bị khác nhau)'}.`,
          buildAsk: 'Chọn đúng mô hình và lý do khớp với cơ chế lấy mẫu trong đề:',
          pieces: [
            ['checkMech', d.replace ? 'Có hoàn lại ⇒ các lượt độc lập, p = M/N không đổi ⇒ dùng Nhị thức' : 'Không hoàn lại trên lô nhỏ ⇒ tỷ lệ đổi sau mỗi chiếc và n ≤ N ⇒ dùng Siêu bội'],
            ['domainCheck', 'Kiểm tra miền hợp lệ: nếu không hoàn lại thì số chiếc rút n không thể vượt cỡ lô N'],
            ['wrongModel', d.replace ? 'Dùng Siêu bội C(N−M, n)/C(N, n) dù đã trả lại thiết bị sau mỗi lượt' : 'Dùng Nhị thức (1 − M/N)^n'],
            ['normalAuto', 'Mọi bài đếm thiết bị rời rạc n = 2 hoặc 3 đều thay ngay bằng phân phối Chuẩn liên tục']
          ],
          needPieces: ['checkMech', 'domainCheck'],
          calcAsk: `Theo đúng mô hình vừa chọn, tính xác suất cả ${d.n} thiết bị kiểm tra đều ĐẠT CHUẨN (0 thiết bị lỗi) (phân số, thập phân hoặc %, dung sai ±0,001):`,
          answer: ans, tol: 0.001, pct: true,
          wrongs: [
            [d.replace ? comb(d.N - d.M, d.n) / comb(d.N, d.n) : ((d.N - d.M) / d.N) ** d.n, 'wrong_replacement_model', d.replace ? 'Quy trình có hoàn lại nên phải dùng Nhị thức!' : 'Quy trình chọn nhóm không hoàn lại trên lô nhỏ nên phải dùng Siêu bội, không dùng (1 − p)^n!']
          ],
          hint: d.replace ? 'Mỗi lượt độc lập đều có xác suất tốt (N − M)/N → lũy thừa n.' : 'Dùng C(N − M, n) / C(N, n).',
          why: d.replace
            ? `Có hoàn lại → Nhị thức: ((${d.N - d.M})/${d.N})^${d.n} = ${ans.toFixed(4).replace('.', ',')}.`
            : `Không hoàn lại → Siêu bội: C(${d.N - d.M}, ${d.n}) / C(${d.N}, ${d.n}) = ${comb(d.N - d.M, d.n)}/${comb(d.N, d.n)} ≈ ${ans.toFixed(4).replace('.', ',')}.`
        };
      }
    },
    errors: [
      {
        title: 'Tình huống A · Bỏ qua cơ chế không hoàn lại trên lô nhỏ',
        problem: 'Một tủ có 10 bo mạch gồm 4 bo lỗi và 6 bo tốt. Kỹ sư rút ra cùng lúc 3 bo mạch khác nhau để lắp vào một cụm máy. Tính xác suất cả 3 bo đều tốt.',
        steps: [
          'Bước 1: Tỷ lệ bo tốt trong tủ là p = 6/10 = 0,60.',
          'Bước 2: Áp dụng phân phối Nhị thức cho n = 3: P(cả 3 tốt) = 0,60³.',
          'Bước 3: Kết luận xác suất là 0,216 (21,6%).'
        ],
        badStep: 1,
        violations: [
          'Lắp 3 bo khác nhau vào máy là rút KHÔNG hoàn lại trên lô rất nhỏ N = 10 (n/N = 30%), các lượt phụ thuộc mạnh nên phải dùng Siêu bội C(6,3)/C(10,3)',
          'Lẽ ra phải tính 0,40³ = 0,064',
          'Với n = 3 phải dùng xấp xỉ Chuẩn N(np, np(1−p))'
        ],
        fixAsk: 'Xác suất đúng theo mô hình Siêu bội C(6, 3) / C(10, 3) bằng bao nhiêu? (Nhập 1/6 hoặc thập phân/%, dung sai ±0,001):',
        fixAnswer: 20 / 120, tol: 0.001, pct: true, errorCode: 'wrong_replacement_model',
        explain: 'C(6, 3)/C(10, 3) = 20/120 = 1/6 ≈ 0,1667 (16,67%), thấp hơn đáng kể so với 21,6% của Nhị thức!'
      },
      {
        title: 'Tình huống B · Rút không hoàn lại số lượng vượt quá cỡ lô (n > N)',
        problem: 'Lô hàng tồn kho chỉ còn đúng N = 8 cảm biến (trong đó 2 chiếc lỗi, p = 0,25). Một biểu mẫu đặt câu hỏi: lấy không hoàn lại n = 10 cảm biến khác nhau từ lô này, tính xác suất có đúng 2 chiếc lỗi. Sinh viên vẫn bấm công thức Nhị thức C(10, 2)×0,25²×0,75⁸ ≈ 0,2816.',
        steps: [
          'Bước 1: Ghi p = 2/8 = 0,25 và n = 10.',
          'Bước 2: Thay vào công thức Nhị thức C(10, 2) × 0,25² × 0,75⁸.',
          'Bước 3: Trả lời xác suất bằng 0,2816.'
        ],
        badStep: 0,
        violations: [
          'Không thể rút không hoàn lại n = 10 chiếc khác nhau từ một lô chỉ có N = 8 chiếc (vượt miền vật lý n ≤ N)',
          'Tính sai C(10, 2) = 45',
          'Phải đổi p = 0,75 thay cho 0,25'
        ],
        fixAsk: 'Nếu kho chỉ có 8 chiếc mà đòi lấy ra 10 chiếc khác nhau không hoàn lại, số cách chọn hợp lệ C(8, 10) bằng bao nhiêu?',
        fixAnswer: 0, tol: 1e-9, pct: false, errorCode: 'sample_exceeds_lot',
        explain: 'Khi n > N trong lấy mẫu không hoàn lại, tập phương án rỗng (C(8, 10) = 0) — đề/quy trình bất khả thi, không được cắm mù vào Nhị thức.'
      }
    ],
    transfer: (seed) => {
      const d = pick([
        { N: 14, M: 4, n: 2 }, // P(1 bad) = 4*10 / C(14,2) = 40/91
        { N: 12, M: 3, n: 2 }, // 3*9 / 66 = 27/66 = 9/22
        { N: 15, M: 5, n: 2 }, // 5*10 / 105 = 50/105 = 10/21
        { N: 10, M: 3, n: 2 }  // 3*7 / 45 = 21/45 = 7/15
      ], seed);
      const ans = (d.M * (d.N - d.M)) / comb(d.N, 2);
      return {
        story: `Bối cảnh mới (Đấu thầu gói kiểm định): Có ${d.N} nhà cung cấp nộp hồ sơ, trong đó ${d.M} hồ sơ thiếu chứng chỉ bảo mật. Hội đồng rút ngẫu nhiên cùng lúc 2 hồ sơ khác nhau để thẩm định vòng đầu.`,
        ask: 'Tính xác suất trong 2 hồ sơ rút ra có ĐÚNG 1 hồ sơ thiếu chứng chỉ và 1 hồ sơ đủ chứng chỉ (phân số, thập phân hoặc %, dung sai ±0,001):',
        answer: ans, tol: 0.001, pct: true, errorCode: 'wrong_replacement_model',
        wrongs: [[2 * (d.M / d.N) * ((d.N - d.M) / d.N), 'wrong_replacement_model', 'Hai hồ sơ khác nhau được rút không hoàn lại từ tập nhỏ, phải dùng Siêu bội C(M,1)·C(N−M,1)/C(N,2)!']],
        hint: 'Chọn 1 trong M hồ sơ thiếu và 1 trong (N − M) hồ sơ đủ, chia cho C(N, 2).',
        why: `[C(${d.M}, 1) × C(${d.N - d.M}, 1)] / C(${d.N}, 2) = ${d.M * (d.N - d.M)}/${comb(d.N, 2)} ≈ ${ans.toFixed(4).replace('.', ',')}.`
      };
    },
    teachBack: {
      prompt: 'Giải thích bằng 2–3 câu: đứng trước một bài toán đếm số lỗi trong n lần kiểm tra, 3 câu hỏi kiểm tra điều kiện nào giúp bạn chọn đúng giữa Nhị thức, Siêu bội và Chuẩn?',
      criteria: [
        'Hỏi biến đang đo là số đếm rời rạc (0, 1, …, n) hay đại lượng đo liên tục (khối lượng, thời gian → Chuẩn/đều/mũ).',
        'Nếu là số đếm trong n lượt: hỏi lấy mẫu CÓ hoàn lại / các lượt độc lập (→ Nhị thức) hay KHÔNG hoàn lại từ lô hữu hạn N (→ Siêu bội).',
        'Kiểm tra biên và quy mô: không hoàn lại phải thỏa n ≤ N; chỉ khi lô N rất lớn so với n (n/N rất nhỏ) Nhị thức mới xấp xỉ được Siêu bội.'
      ],
      sample: 'Trước hết hãy hỏi đại lượng cần tìm là số đếm rời rạc hay phép đo liên tục (nếu là đo lường liên tục quanh tâm đối xứng mới xét Chuẩn). Nếu là đếm số thành công trong n lượt, hãy kiểm tra cơ chế lấy mẫu: các lượt độc lập hoặc có hoàn lại với p cố định thì dùng Nhị thức, còn lấy không hoàn lại từ một lô hữu hạn N chiếc (với n ≤ N) thì phải dùng Siêu bội.'
    }
  }
};
