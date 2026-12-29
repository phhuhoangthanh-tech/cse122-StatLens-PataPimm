/**
 * StatLens LENS Pedagogical Content, Misconceptions & Scientific Sources (js/modules/lens-content.js)
 * Giữ nguyên 8 chương ID 1..8 khớp db.json. Mọi dữ liệu minh họa/giả lập đều gắn nhãn rõ dataStatus.
 */

export const SOURCES = {
  'gaise-2026': {
    id: 'gaise-2026',
    title: 'ASA — GAISE College Report 2026 & AI Guidelines',
    url: 'https://asacollegegaise.org/recommendations',
    role: 'Khung khuyến nghị dạy học thống kê hiện đại: điều tra từ vấn đề–dữ liệu–phân tích–kết luận, hiểu khái niệm, công nghệ, học tập chủ động và AI có trách nhiệm.',
    limit: 'Hướng dẫn chuyên môn ngành thống kê, không phải bằng chứng thực nghiệm riêng cho LENS.'
  },
  'chi-wylie-2014': {
    id: 'chi-wylie-2014',
    title: 'Chi & Wylie (2014), ICAP Framework — Educational Psychologist',
    url: 'https://doi.org/10.1080/00461520.2014.965823',
    role: 'Phân biệt mức tương tác nhận thức (Thụ động → Chủ động thao tác → Tự kiến tạo giải thích → Đối thoại lập luận); định hướng E/N/S không dừng ở kéo slider.',
    limit: 'Khung lý thuyết nhận thức; tương tác web không tự động đạt mức kiến tạo nếu thiếu nhiệm vụ giải thích.'
  },
  'ies-wwc-2007': {
    id: 'ies-wwc-2007',
    title: 'IES / What Works Clearinghouse (2007), Practice Guide',
    url: 'https://ies.ed.gov/ncee/wwc/practiceguide/1',
    role: 'Xen kẽ ví dụ mẫu (worked examples) với luyện tập giảm dần hỗ trợ, nối biểu diễn cụ thể–trừu tượng, câu hỏi giải thích sâu và ôn tập cách quãng.',
    limit: 'Mức chứng cứ khác nhau theo từng khuyến nghị; cần kiểm chứng riêng trên sinh viên AI.'
  },
  'dunlosky-2013': {
    id: 'dunlosky-2013',
    title: 'Dunlosky et al. (2013), Psychological Science in the Public Interest',
    url: 'https://doi.org/10.1177/1529100612453266',
    role: 'Cơ sở cho luyện nhớ lại (retrieval practice) và ôn phân tán bằng biến thể mới thay vì đọc lại giáo trình thụ động.',
    limit: 'Không chứng minh lịch 1–3–7 ngày là tối ưu phổ quát cho mọi người học.'
  },
  'freeman-2014': {
    id: 'freeman-2014',
    title: 'Freeman et al. (2014), PNAS',
    url: 'https://doi.org/10.1073/pnas.1319030111',
    role: 'Tổng hợp 225 nghiên cứu STEM đại học: học chủ động tăng trung bình 0,47 SD, tỷ lệ không đạt 21,8% so với 33,8% giảng truyền thống.',
    limit: 'Không phải số liệu của StatLens và không bảo đảm hiệu ứng tương đương ở mọi lớp.'
  },
  'wild-pfannkuch-1999': {
    id: 'wild-pfannkuch-1999',
    title: 'Wild & Pfannkuch (1999), International Statistical Review',
    url: 'https://doi.org/10.1111/j.1751-5823.1999.tb00442.x',
    role: 'Khung tư duy thống kê trong chu trình điều tra PPDAC (Problem → Plan → Data → Analysis → Conclusion).',
    limit: 'Nguồn khung lý thuyết về tư duy thống kê.'
  },
  'tintle-2012': {
    id: 'tintle-2012',
    title: 'Tintle et al. (2012), SERJ',
    url: 'https://doi.org/10.52041/serj.v11i1.340',
    role: 'Học thống kê qua mô phỏng và ngẫu nhiên hóa hỗ trợ lưu giữ một số khái niệm cốt lõi.',
    limit: 'Cần thận trọng khi suy rộng sang bối cảnh đào tạo khác.'
  },
  'ha-cuong-2024': {
    id: 'ha-cuong-2024',
    title: 'Trần Thị Thu Hà & Trần Cường (2024), HNUE Journal of Science',
    url: 'https://doi.org/10.18173/2354-1075.2024-0034',
    role: 'Dạy Xác suất Thống kê gắn thực tiễn nghề nghiệp theo hướng RME tại Việt Nam.',
    limit: 'Thực hiện trên sinh viên Y Dược, cần kiểm chứng riêng cho sinh viên ngành AI.'
  },
  'bastani-2025': {
    id: 'bastani-2025',
    title: 'Bastani et al. (2025), PNAS',
    url: 'https://doi.org/10.1073/pnas.2422633122',
    role: 'Cơ sở thiết kế AI Mentor có hàng rào bảo vệ (guardrails): tránh làm hộ để không làm suy giảm năng lực độc lập khi rút AI.',
    limit: 'Nghiên cứu trên học sinh toán trung học; không suy rộng trực tiếp sang sinh viên đại học Việt Nam.'
  },
  'uci-sms-spam': {
    id: 'uci-sms-spam',
    title: 'Almeida & Hidalgo (2011), UCI SMS Spam Collection (CC BY 4.0)',
    url: 'https://doi.org/10.24432/C5CC84',
    role: 'Tài liệu tham khảo cho bài toán phân loại thư rác. Các tỷ lệ trong Bayes Lab là dữ liệu giả lập minh họa, không phải kết quả huấn luyện mô hình trên tập UCI.',
    limit: 'Bộ 1.000 email trong lab là số kỳ vọng giả lập phục vụ trực quan hóa định lý Bayes.'
  },
  'repo-ds-quality': {
    id: 'repo-ds-quality',
    title: 'StatLens PataPimm — Bộ dữ liệu minh họa ds-quality (db.json)',
    url: 'https://github.com/phhuhoangthanh-tech/cse122-StatLens-PataPimm',
    role: 'Bộ 16 giá trị khối lượng gói cà phê (g) dùng xuyên suốt CH04–CH07.',
    limit: 'Dữ liệu minh họa của dự án, chưa xác minh thu thập thực địa.'
  }
};

/**
 * Danh mục ngộ nhận cụ thể (misconceptionId) đã kiểm duyệt, ánh xạ về 5 nhóm Error DNA gốc.
 */
export const MISCONCEPTIONS = {
  'bayes-inversion': {
    id: 'bayes-inversion',
    label: 'Đảo chiều xác suất có điều kiện (nhầm P(B|A) với P(A|B))',
    errorType: 'Sai suy luận',
    tutorTopicId: 'bayes',
    chapterId: 2,
    lessonId: 'ch02-ai-spam-bayes',
    diagnosis: 'Bạn đang đảo chiều điều kiện, lấy P(B | A) làm P(A | B). Hãy xác định nhóm đã biết trước rồi mới chọn mẫu số, và tính cả tỷ lệ nền.',
    hints: [
      'Khái niệm: P(cảnh báo | spam) chỉ xét riêng nhóm thư rác, còn câu hỏi đang xét nhóm “tất cả email bị AI cảnh báo”.',
      'Dữ kiện: Trong 1.000 email (10% spam, TPR 90%, FPR 5%), có 90 spam bị bắt và 45 thư thường bị báo nhầm → tổng 135 email bị cảnh báo.',
      'Biểu thức: P(spam | cảnh báo) = TP / (TP + FP) = 90 / (90 + 45) ≈ 66,67%.'
    ],
    nextAction: 'Mở Bayes Lab ở Chương 2, giảm tỷ lệ spam xuống 1% để quan sát tác động của base rate.'
  },
  'mutually-exclusive-vs-independent': {
    id: 'mutually-exclusive-vs-independent',
    label: 'Nhầm biến cố xung khắc với biến cố độc lập',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-prob-bayes-intro',
    diagnosis: 'Hai biến cố xung khắc (AB = ∅, P(A)>0, P(B)>0) không thể cùng xảy ra nên thực ra phụ thuộc chặt chẽ (nếu A xảy ra thì P(B|A) = 0 ≠ P(B)).',
    hints: [
      'Khái niệm: Xung khắc nghĩa là không thể cùng xảy ra (A ∩ B = ∅). Độc lập nghĩa là biết A xảy ra không làm đổi xác suất của B.',
      'Kiểm tra nhanh: Nếu A và B xung khắc với P(A) > 0, P(B) > 0 thì P(AB) = 0, trong khi P(A)·P(B) > 0.',
      'Kết luận: Chỉ dùng P(AB) = P(A)·P(B) khi độc lập; dùng P(A + B) = P(A) + P(B) khi xung khắc.'
    ],
    nextAction: 'Ôn lại Chương 1 và thử câu chuyển giao phân biệt xung khắc – độc lập.'
  },
  'sample-vs-model': {
    id: 'sample-vs-model',
    label: 'Đồng nhất mô hình phân phối lý thuyết với tỷ lệ quan sát trong mẫu',
    errorType: 'Sai đọc biểu đồ',
    tutorTopicId: 'z-score',
    chapterId: 4,
    lessonId: 'ch04-coffee-normal',
    diagnosis: 'Tỷ lệ đếm được trong mẫu và con số của một mô hình xác suất là hai thứ khác nhau. Mô hình chỉ xấp xỉ khi giả định của nó đúng.',
    hints: [
      'Khái niệm: Mẫu hữu hạn (n = 16) cho ta tỷ lệ quan sát cụ thể; mô hình chuẩn N(μ, σ²) cho xác suất lý thuyết.',
      'Dữ kiện: Trong 16 gói ds-quality có 15 gói nhẹ hơn 250g (93,75%), còn mô hình chuẩn khớp theo x̄ và s cho ~95%.',
      'Lưu ý: Không trình bày xác suất từ mô hình khớp mẫu như thể là tỷ lệ đo được hay cam kết chắc chắn cho tương lai.'
    ],
    nextAction: 'Mở bước E của Chương 4 hoặc Chương 5 để đối chiếu dot plot 16 gói với mô hình chuẩn.'
  },
  'sampling-vs-data-spread': {
    id: 'sampling-vs-data-spread',
    label: 'Nhầm độ phân tán của dữ liệu (s) với sai số chuẩn của trung bình mẫu (SE)',
    errorType: 'Sai suy luận',
    tutorTopicId: 'phuong-sai-mau',
    chapterId: 5,
    lessonId: 'ch05-coffee-sampling-clt',
    diagnosis: 'Tăng cỡ mẫu n không làm các cá thể trong tổng thể bớt phân tán (σ giữ nguyên), mà làm trung bình mẫu x̄ bớt dao động hơn nhờ SE = σ / √n.',
    hints: [
      'Khái niệm: σ đo mức biến thiên của từng quan sát Xᵢ; SE = σ / √n đo mức biến thiên của trung bình mẫu X̄ khi lặp lại việc lấy mẫu.',
      'Quan sát CLT Lab: Khi tăng n từ 5 lên 30 rồi 100, histogram của X̄ co hẹp quanh μ theo tỷ lệ 1/√n.',
      'Công thức: SE = σ / √n (ước lượng bằng s / √n khi chưa biết σ).'
    ],
    nextAction: 'Chạy CLT Lab ở Chương 5 với n = 1, 5, 30, 100 và so sánh SE lý thuyết với SE thực nghiệm.'
  },
  'use-z-unknown-sigma': {
    id: 'use-z-unknown-sigma',
    label: 'Dùng phân phối chuẩn Z khi chưa biết σ tổng thể',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'z-hay-t',
    chapterId: 6,
    lessonId: 'ch06-coffee-ci',
    diagnosis: 'Kiểm lại phân phối đang dùng: chưa biết σ mà chỉ có s từ mẫu thì suy luận cho trung bình dùng Student t; suy luận cho tỷ lệ dùng công thức riêng của tỷ lệ.',
    hints: [
      'Khái niệm: Kiểm tra trong đề xem ta có sẵn σ của cả dây chuyền hay đang phải ước lượng bằng s từ mẫu.',
      'Dữ kiện: Với n = 16 gói cà phê, σ chưa biết nên phải dùng s ≈ 0,831 g; việc ước lượng thêm s làm tăng bất định ở hai đuôi.',
      'Biểu thức: Dùng Student t với df = n − 1 = 15 (t*₀,₀₂₅,₁₅ ≈ 2,131 > z₀,₀₂₅ = 1,96).'
    ],
    nextAction: 'Mở Máy tính thống kê với ds-quality (để trống ô σ) để xem từng bước tính t* và CI.'
  },
  'wrong-df-n': {
    id: 'wrong-df-n',
    label: 'Nhầm bậc tự do df = n thay vì n − 1',
    errorType: 'Sai công thức',
    tutorTopicId: 'phuong-sai-mau',
    chapterId: 6,
    lessonId: 'ch06-coffee-ci',
    diagnosis: 'Kiểm lại cỡ mẫu, mẫu số hoặc bậc tự do: nó phụ thuộc số quan sát và số tham số đã phải ước lượng từ chính dữ liệu.',
    hints: [
      'Khái niệm: Bậc tự do bằng số quan sát độc lập trừ số tham số trung gian đã ước lượng từ mẫu.',
      'Dữ kiện: Mẫu có n = 16 gói và ta đã dùng 1 tham số là trung bình mẫu x̄.',
      'Biểu thức: df = n − 1 = 16 − 1 = 15.'
    ],
    nextAction: 'Xem lại Chương 6 bước N và kiểm tra bảng giá trị tới hạn t(df = 15).'
  },
  'misread-ci': {
    id: 'misread-ci',
    label: 'Diễn giải sai khoảng tin cậy 95% thành xác suất của tham số cố định μ',
    errorType: 'Sai suy luận',
    tutorTopicId: 'tin-cay-95',
    chapterId: 6,
    lessonId: 'ch06-coffee-ci',
    diagnosis: 'μ là hằng số chưa biết của tổng thể, không ngẫu nhiên; 95% là tần suất bao phủ của quy trình dựng khoảng khi lặp lại việc lấy mẫu nhiều lần.',
    hints: [
      'Khái niệm: Sau khi đã tính ra [248,18; 249,07], khoảng này cố định và μ cũng cố định — hoặc chứa μ, hoặc không.',
      'Tần suất lặp: Nếu lặp lại quy trình lấy mẫu 16 gói và dựng khoảng CI 95% rất nhiều lần, khoảng 95% số khoảng thu được sẽ chứa μ.',
      'Kết luận: Dùng cách diễn đạt về độ tin cậy của phương pháp ước lượng, không nói “95% xác suất μ nằm trong khoảng này”.'
    ],
    nextAction: 'Hỏi AI về chủ đề “Khoảng tin cậy 95% nghĩa là gì?” và làm câu chuyển giao Chương 6.'
  },
  'misread-pvalue': {
    id: 'misread-pvalue',
    label: 'Nhầm p-value là xác suất H₀ đúng hoặc kết luận mọi gói đều thiếu',
    errorType: 'Sai suy luận',
    tutorTopicId: 'p-value',
    chapterId: 7,
    lessonId: 'ch07-coffee-hypothesis',
    diagnosis: 'p-value là P(thấy dữ liệu cực đoan ít nhất như hiện tại | H₀ đúng), không phải P(H₀ đúng | dữ liệu). Kết luận nói về tham số của tổng thể, không về từng cá thể.',
    hints: [
      'Khái niệm: Hãy kiểm tra chiều điều kiện: p-value luôn được tính trong giả định H₀ đang đúng.',
      'Đối tượng kiểm định: H₀ nói về trung bình tổng thể μ = 250 g, không khẳng định 100% số gói đều dưới 250 g.',
      'Quyết định: Với p < 0,0001 ≤ α = 0,05, ta bác bỏ H₀ và đề xuất kiểm tra máy, lấy mẫu xác nhận — không kết luận nguyên nhân.'
    ],
    nextAction: 'Mở Kiểm định giả thuyết (ds-quality) và thử bài chuyển giao Chương 7.'
  },
  'accept-h0-fallacy': {
    id: 'accept-h0-fallacy',
    label: 'Nhầm “không bác bỏ H₀” thành “chứng minh H₀ đúng”',
    errorType: 'Sai suy luận',
    tutorTopicId: 'kiem-dinh',
    chapterId: 7,
    lessonId: 'ch07-coffee-hypothesis',
    diagnosis: 'Khi p-value > α, dữ liệu hiện tại chưa đủ bằng chứng chống lại H₀ (có thể do mẫu nhỏ hoặc hiệu ứng bé), chứ không chứng minh H₀ tuyệt đối đúng.',
    hints: [
      'Khái niệm: Kiểm định giả thuyết giống phiên tòa: “không đủ chứng cứ kết tội” khác với “chứng minh vô tội”.',
      'Dữ kiện: Với mẫu nhỏ, sai số chuẩn SE lớn nên độ lệch nhỏ khó đạt ngưỡng bác bỏ ở α = 0,05.',
      'Cách viết đúng: “Ở mức ý nghĩa α = 0,05, chưa đủ bằng chứng thống kê để bác bỏ H₀”.'
    ],
    nextAction: 'Làm lại câu chuyển giao dây chuyền B ở Chương 7 (trường hợp không bác bỏ H₀).'
  },
  'extrapolation-causation': {
    id: 'extrapolation-causation',
    label: 'Ngoại suy ngoài miền dữ liệu hoặc suy tương quan thành nhân quả',
    errorType: 'Sai suy luận',
    tutorTopicId: 'hoi-quy',
    chapterId: 8,
    lessonId: 'ch08-ols-training-time',
    diagnosis: 'Đường hồi quy OLS chỉ đáng tin trong miền giá trị x đã quan sát và chỉ mô tả mối liên hệ tuyến tính, không tự chứng minh x gây ra y.',
    hints: [
      'Khái niệm: Kiểm tra xem giá trị x muốn dự đoán có nằm trong đoạn [min(x), max(x)] của dữ liệu huấn luyện hay không.',
      'Rủi ro ngoại suy: Ngoài miền dữ liệu, xu hướng có thể phi tuyến (ví dụ tràn RAM/GPU khi kích thước dữ liệu tăng gấp 10 lần).',
      'Tương quan vs nhân quả: Hệ số r cao chỉ cho thấy hai biến cùng biến thiên tuyến tính.'
    ],
    nextAction: 'Thử nhập x ngoài miền ở OLS Mini-Lab Chương 8 để xem cảnh báo ngoại suy.'
  },
  'union-double-count': {
    id: 'union-double-count',
    label: 'Cộng P(A) + P(B) nhưng quên trừ phần giao P(A ∩ B)',
    errorType: 'Sai công thức',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-addition',
    diagnosis: 'Khi A và B có thể cùng xảy ra, phần giao A ∩ B bị đếm hai lần nếu chỉ cộng trực tiếp P(A) + P(B).',
    hints: [
      'Biểu diễn: Nhìn bảng 2×2 — ô A ∩ B vừa nằm trong tổng hàng A, vừa nằm trong tổng cột B.',
      'Công thức: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
      'Kiểm tra hợp lý: Xác suất không bao giờ vượt quá 1.'
    ],
    nextAction: 'Mở bài 1.5 Quy tắc cộng để thao tác bảng 2×2 và làm biến thể mới.'
  },
  'de-morgan-negation': {
    id: 'de-morgan-negation',
    label: 'Phủ định sai hợp/giao theo luật De Morgan',
    errorType: 'Sai công thức',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-event-algebra',
    diagnosis: 'Phủ định của “A hoặc B” là “không A VÀ không B”: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ, không phải Aᶜ ∪ Bᶜ.',
    hints: [
      'Ngôn ngữ tự nhiên: Để không có lỗi A lẫn lỗi B, cả hai lỗi đều phải vắng mặt đồng thời.',
      'Kiểm tra bằng tập hợp: Chọn một phần tử chỉ thuộc A — nó nằm ngoài A ∪ B không?',
      'Công thức: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ và (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ.'
    ],
    nextAction: 'Ôn bài 1.2 Phép toán biến cố & De Morgan và thử lại bài biến thể.'
  },
  'equiprobability-bias': {
    id: 'equiprobability-bias',
    label: 'Áp dụng công thức cổ điển 1/N khi các kết quả không đồng khả năng',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-sample-space',
    diagnosis: 'Công thức P(A) = |A|/|Ω| chỉ đúng khi mọi điểm mẫu trong Ω có xác suất như nhau.',
    hints: [
      'Kiểm tra cây xác suất: Nhân xác suất dọc theo từng nhánh xem các lá có bằng nhau không.',
      'Ví dụ: Nhánh đồng xu (1/4) khác trọng số với nhánh xúc xắc (1/12).',
      'Quy tắc: Luôn cộng trọng số pᵢ của các kết quả thuộc biến cố A.'
    ],
    nextAction: 'Mở bài 1.1 Không gian mẫu & 1.4 Mô hình xác suất để kiểm tra trọng số nhánh.'
  },
  'counting-order': {
    id: 'counting-order',
    label: 'Nhầm chỉnh hợp A(n,k) (có thứ tự) với tổ hợp C(n,k) (không thứ tự)',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-counting',
    diagnosis: 'Hai điều kiện quyết định mô hình đếm: đổi thứ tự có tạo phương án mới không, và một phần tử có được chọn lại không.',
    hints: [
      'Câu hỏi kiểm tra: Nhóm {An, Bình} có khác nhóm {Bình, An} không? Nếu giống nhau thì không tính thứ tự.',
      'Nếu không tính thứ tự, phải chia cho k! để loại các cách xếp trùng.',
      'Khi KHÔNG lặp: chọn nhóm dùng C(n,k) = n!/(k!(n−k)!); phân vai/xếp hàng dùng A(n,k) = n!/(n−k)!. Được lặp thì hai công thức này không còn đúng.'
    ],
    nextAction: 'Mở bài 1.3 Quy tắc đếm để dùng cây quyết định thứ tự & hoàn lại.'
  },
  'counting-replacement': {
    id: 'counting-replacement',
    label: 'Bỏ qua điều kiện được lặp hay không được lặp',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-counting',
    diagnosis: 'A(n,k) và C(n,k) giả định không lặp. Khi một phần tử được chọn lại, số lựa chọn ở vị trí sau không giảm.',
    hints: [
      'Sau khi chọn phần tử đầu, phần tử đó còn được chọn ở vị trí thứ hai không?',
      'Nếu còn: mỗi vị trí vẫn có n lựa chọn, dãy có thứ tự có n^k cách.',
      'Được lặp nhưng không xét thứ tự (chỉ đếm mỗi loại lấy mấy): C(n+k−1,k).'
    ],
    nextAction: 'Mở bài 1.3, “Thử trường hợp khác”: so mã được lặp với mã các chữ số khác nhau.'
  },
  'counting-partition-label': {
    id: 'counting-partition-label',
    label: 'Nhầm nhóm có tên với nhóm không tên khi phân hoạch',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-counting',
    diagnosis: 'Nhóm có tên thì đổi tên nhóm tạo cách chia mới; nhóm không tên, cùng cỡ thì các hoán vị của nhóm chỉ là một cách.',
    hints: [
      'Đổi hai nhóm cùng cỡ cho nhau: danh sách ai làm gì có khác không?',
      'Nếu không khác, chia thêm cho số hoán vị của các nhóm cùng cỡ.',
      'Chia 6 người thành 3 nhóm 2: có tên 90 cách, không tên 90/3! = 15 cách.'
    ],
    nextAction: 'Mở bài 1.3, phần “Vì sao công thức đúng?”: bảng quyết định và phân hoạch.'
  },
  'counting-overlap': {
    id: 'counting-overlap',
    label: 'Cộng các trường hợp còn chồng lấn',
    errorType: 'Sai suy luận',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-counting',
    diagnosis: 'Quy tắc cộng chỉ cộng thẳng khi các trường hợp rời nhau; phần giao bị đếm hai lần.',
    hints: [
      'Có cách nào thuộc đồng thời cả hai trường hợp bạn đang cộng không?',
      'Nếu có, trừ phần giao một lần, hoặc chia lại thành các trường hợp rời nhau.'
    ],
    nextAction: 'Mở bài 1.3 và 1.5: kiểm tra phần giao trước khi cộng.'
  },
  'conditional-denominator': {
    id: 'conditional-denominator',
    label: 'Chọn sai mẫu số trong xác suất có điều kiện P(A|B)',
    errorType: 'Sai công thức',
    tutorTopicId: 'bayes',
    chapterId: 1,
    lessonId: 'ch01-conditional',
    diagnosis: 'Khi đã biết B xảy ra, không gian mẫu thu hẹp về đúng tập B nên mẫu số phải là P(B), không phải toàn bộ Ω hay P(A).',
    hints: [
      'Đọc kỹ vế sau dấu gạch đứng “|”: đó là điều kiện đã biết và là mẫu số.',
      'Tử số là phần giao P(A ∩ B), mẫu số là P(B) (yêu cầu P(B) > 0).',
      'Phân biệt P(A ∩ B) (mẫu số là toàn bộ N) với P(A|B) (mẫu số là số phần tử thuộc B).'
    ],
    nextAction: 'Mở bài 1.6 Xác suất có điều kiện để thao tác thu hẹp mẫu số trên bảng 2×2.'
  },
  'pmf-vs-pdf': {
    id: 'pmf-vs-pdf',
    label: 'Nhầm chiều cao hàm mật độ f(x) với xác suất P(X = x)',
    errorType: 'Sai đọc biểu đồ',
    tutorTopicId: 'z-score',
    chapterId: 2,
    lessonId: 'ch02-continuous',
    diagnosis: 'Với BNN liên tục, xác suất là DIỆN TÍCH tích phân ∫ f(x)dx; giá trị mật độ f(x) có thể lớn hơn 1 và P(X = x) = 0.',
    hints: [
      'Khái niệm: Chiều cao f(x) có đơn vị nghịch đảo của x; nhân với bề rộng dx mới ra xác suất không đơn vị.',
      'Ví dụ: Uniform(0; 0,5) có f(x) = 2 > 1 nhưng tổng diện tích 2 × 0,5 = 1.',
      'Tính xác suất khoảng bằng F(b) − F(a) = ∫ₐᵇ f(x)dx.'
    ],
    nextAction: 'Mở bài 2.3 BNN liên tục, PDF & CDF để kéo cận tính diện tích.'
  },
  'paired-vs-independent': {
    id: 'paired-vs-independent',
    label: 'Áp dụng công thức hai mẫu độc lập cho dữ liệu ghép cặp (hoặc ngược lại)',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'kiem-dinh',
    chapterId: 7,
    lessonId: 'ch07-two-means',
    diagnosis: 'Khi hai phép đo thực hiện trên cùng một đối tượng / cùng bộ đề test, chúng phụ thuộc theo cặp nên phải lấy hiệu Dᵢ = Xᵢ − Yᵢ rồi dùng t một mẫu.',
    hints: [
      'Kiểm tra thiết kế: Mỗi quan sát ở nhóm A có tương ứng 1-1 với một quan sát ở nhóm B không?',
      'Nếu ghép cặp, tính hiệu từng cặp Dᵢ trước để loại bỏ nhiễu giữa các đối tượng.',
      'Công thức độc lập SE = √(s₁²/n₁ + s₂²/n₂) bỏ qua hiệp phương sai giữa cặp.'
    ],
    nextAction: 'Mở bài 5.4 & 7.3 để so sánh thiết kế ghép cặp và hai mẫu độc lập.'
  },
  'mean-vs-prediction-interval': {
    id: 'mean-vs-prediction-interval',
    label: 'Nhầm khoảng tin cậy trung bình E(Y|x₀) với khoảng dự đoán một quan sát mới Y₀',
    errorType: 'Sai điều kiện áp dụng',
    tutorTopicId: 'hoi-quy',
    chapterId: 8,
    lessonId: 'ch08-intervals',
    diagnosis: 'Dự đoán một quan sát cá lẻ mới Y₀ có thêm phương sai nhiễu ngẫu nhiên ε (số hạng “+ 1” dưới căn) nên khoảng dự đoán PI luôn rộng hơn CI trung bình.',
    hints: [
      'Phân biệt câu hỏi: “trung bình nhiều lần chạy tại x₀” (CI) vs “thời gian của một lần chạy mới cụ thể” (PI).',
      'Công thức: SE_CI = s√(1/n + (x₀−x̄)²/Sxx), còn SE_PI = s√(1 + 1/n + (x₀−x̄)²/Sxx).',
      'Khi n → ∞, CI co về 0 nhưng PI vẫn giữ độ rộng tối thiểu do nhiễu cá thể.'
    ],
    nextAction: 'Mở bài 8.6 CI trung bình vs Khoảng dự đoán PI để so sánh trực quan.'
  }
};

/**
 * 8 bài học LENS tương ứng đúng 8 chương ID 1..8 trong db.json.
 */
export const LENS_LESSONS = {
  1: {
    id: 'ch01-prob-bayes-intro',
    chapterId: 1,
    badge: 'CH01 · Xác suất & Định lý',
    title: 'Khoanh bừa trắc nghiệm và nghịch lý điều kiện',
    prerequisites: [],
    objectiveIds: ['ch1-counting', 'ch1-conditional', 'ch1-exclusive-vs-independent'],
    dataStatus: 'synthetic',
    dataNote: 'Tình huống minh họa học tập, không lấy từ điểm thi cá nhân thật.',
    sourceIds: ['gaise-2026', 'wild-pfannkuch-1999'],
    locate: {
      scenario: 'Một bài kiểm tra nhanh gồm 4 câu trắc nghiệm (mỗi câu 4 đáp án A/B/C/D). Ngoài ra, hệ thống lọc cảnh báo lớp học cho biết hai biến cố A (“SV nghỉ quá 20%”) và B (“SV trượt môn”) có thể cùng xảy ra.',
      decisionQuestion: 'Nếu hai biến cố A và B có P(A) = 0,3 và P(B) = 0,4, liệu “xung khắc” và “độc lập” có phải cùng một khái niệm không?',
      predictionPrompt: 'Dự đoán trước khi xem lý thuyết: Nếu A và B xung khắc (P(A) = 0,3; P(B) = 0,4), thì xác suất cả hai cùng xảy ra P(AB) bằng bao nhiêu?',
      predictionOptions: [
        { id: 'p1-a', label: 'Bằng 0 (vì xung khắc nghĩa là không thể cùng xảy ra)', isCorrect: true },
        { id: 'p1-b', label: 'Bằng 0,3 × 0,4 = 0,12', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
        { id: 'p1-c', label: 'Bằng 0,3 + 0,4 = 0,7', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
      ],
      predictionReveal: 'Khi A và B xung khắc (A ∩ B = ∅), P(AB) = 0. Công thức nhân P(AB) = P(A)P(B) = 0,12 chỉ đúng khi A và B độc lập!'
    },
    explore: {
      widget: 'prob-tree',
      intro: 'Quan sát nhanh sơ đồ cây cho 2 tình huống: (1) Độc lập khi tung đồng xu / khoanh bừa câu trắc nghiệm; (2) Có điều kiện khi dẫn nhập sang Bayes ở Chương 2.',
      toolHref: 'student-distribution-explorer.html?dist=binomial&scenario=1&lesson=ch01-prob-bayes-intro',
      toolLabel: 'Mở Lab Nhị thức: Khoanh bừa 10 câu trắc nghiệm',
      guidePrompt: 'Nhận xét: Xác suất khoanh bừa đúng 1 câu là 0,25. Vì các câu độc lập, xác suất đúng liên tiếp 2 câu là 0,25 × 0,25 = 0,0625 (6,25%).'
    },
    navigate: {
      assumptions: [
        'Định nghĩa cổ điển P(A) = n_A / N chỉ áp dụng khi các kết quả đồng khả năng.',
        'Công thức cộng rút gọn P(A + B) = P(A) + P(B) đòi hỏi A, B xung khắc; tổng quát luôn trừ P(AB).',
        'Xác suất có điều kiện P(B|A) = P(AB)/P(A) yêu cầu P(A) > 0 và thường khác P(A|B).'
      ],
      keyFormulas: [
        'P(A + B) = P(A) + P(B) - P(AB)',
        'P(B|A) = \\frac{P(AB)}{P(A)} \\quad (P(A) > 0)'
      ],
      pdfNote: 'Đọc chi tiết Bài 1–2 (trang 1–7) trong mục Đọc giáo trình để xem đầy đủ quy tắc đếm và sơ đồ cây.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch1-case',
        objectiveId: 'ch1-exclusive-vs-independent',
        prompt: 'Hai biến cố A và B có P(A) = 0,5 và P(B) = 0,4 đều dương. Nếu A và B xung khắc, phát biểu nào đúng?',
        options: [
          { id: 'c1-1', label: 'A và B không độc lập vì P(AB) = 0 ≠ P(A)·P(B) = 0,20', isCorrect: true },
          { id: 'c1-2', label: 'A và B chắc chắn độc lập vì chúng tách rời nhau', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' },
          { id: 'c1-3', label: 'P(A|B) = 0,5 vì B không ảnh hưởng đến A', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
        ],
        explanation: 'Vì P(AB) = 0 trong khi P(A)P(B) = 0,20 > 0, hai biến cố xung khắc (có xác suất dương) luôn phụ thuộc: biết B xảy ra thì chắc chắn A không xảy ra (P(A|B) = 0).'
      },
      transferQuestion: {
        id: 'lens-ch1-transfer',
        objectiveId: 'ch1-conditional',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập — không gợi ý trước khi nộp): Một hệ thống kiểm thử tự động báo lỗi ở 10% bản build. Biết 6% tổng số bản build vừa có bug thật vừa bị báo lỗi. Tính P(có bug thật | bị báo lỗi).',
        options: [
          { id: 't1-1', label: '0,60 (60%)', isCorrect: true },
          { id: 't1-2', label: '0,06 (6%)', isCorrect: false, misconceptionId: 'bayes-inversion' },
          { id: 't1-3', label: '0,16 (16%)', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
        ],
        explanation: 'Áp dụng trực tiếp định nghĩa xác suất có điều kiện: P(bug | báo lỗi) = P(bug ∩ báo lỗi) / P(báo lỗi) = 0,06 / 0,10 = 0,60 (60%). Đây chính là nền tảng cho định lý Bayes ở Chương 2.'
      }
    }
  },

  2: {
    id: 'ch02-ai-spam-bayes',
    chapterId: 2,
    badge: 'CH02 · Biến ngẫu nhiên & Bayes trong AI',
    title: 'AI lọc thư rác có đáng tin không?',
    prerequisites: [1],
    objectiveIds: ['ch2-bayes-posterior', 'ch2-base-rate', 'ch2-joint-marginal'],
    dataStatus: 'synthetic',
    dataNote: 'Mô phỏng 1.000 email giả lập (số kỳ vọng) minh họa định lý Bayes; không phải metric huấn luyện từ UCI SMS Spam Collection.',
    sourceIds: ['uci-sms-spam', 'gaise-2026', 'bastani-2025'],
    locate: {
      scenario: 'Một mô hình AI lọc thư rác được quảng cáo có độ nhạy (TPR / Recall) = 90% — tức phát hiện đúng 90% thư rác — và tỷ lệ báo nhầm thư thường (FPR) = 5%. Trong hộp thư thực tế, chỉ 10% email là thư rác (tỷ lệ nền π = 10%).',
      decisionQuestion: 'Khi AI gắn cờ cảnh báo một email là spam, liệu xác suất email đó thật sự là spam có bằng 90% không?',
      predictionPrompt: 'Dự đoán trước khi kéo mô phỏng: Với π = 10% spam, TPR = 90%, FPR = 5%, tỷ lệ email THẬT SỰ là spam trong số các email bị AI cảnh báo P(spam | cảnh báo) gần giá trị nào nhất?',
      predictionOptions: [
        { id: 'p2-a', label: 'Khoảng 90% (bằng đúng độ nhạy của AI)', isCorrect: false, misconceptionId: 'bayes-inversion' },
        { id: 'p2-b', label: 'Khoảng 67% (vì có khá nhiều thư thường bị báo nhầm)', isCorrect: true },
        { id: 'p2-c', label: 'Khoảng 10% (bằng tỷ lệ thư rác ban đầu)', isCorrect: false, misconceptionId: 'bayes-inversion' }
      ],
      predictionReveal: 'Trong 1.000 email: 100 thư rác → bắt đúng 90 (TP = 90, FN = 10); 900 thư thường → báo nhầm 45 (FP = 45, TN = 855). Precision = 90 / (90 + 45) = 66,67%, thấp hơn nhiều so với 90%!'
    },
    explore: {
      widget: 'bayes-lab',
      intro: 'Kéo thanh trượt Tỷ lệ spam (π), Độ nhạy (TPR) và Báo nhầm (FPR) trên 1.000 email giả lập. Sau đó thử giảm π từ 10% xuống 1% để thấy nghịch lý tỷ lệ nền (base rate fallacy)!',
      defaultParams: { prevalence: 0.10, tpr: 0.90, fpr: 0.05, population: 1000 }
    },
    navigate: {
      assumptions: [
        'Cần phân biệt rõ chiều điều kiện: Recall = P(cảnh báo | spam) khác với Precision = P(spam | cảnh báo).',
        'Khi P(cảnh báo) = 0 (mẫu số bằng 0), xác suất hậu nghiệm P(spam | cảnh báo) không xác định.',
        'Bảng 2×2 (TP, FN, FP, TN) chia cho N chính là phân phối xác suất đồng thời P(X, Y) của hai biến ngẫu nhiên rời rạc; tổng hàng/cột là phân phối biên (nội dung Chương 2).'
      ],
      keyFormulas: [
        'P(\\text{spam}\\mid\\text{cảnh báo}) = \\frac{\\text{TPR}\\cdot \\pi}{\\text{TPR}\\cdot \\pi + \\text{FPR}\\cdot(1-\\pi)}',
        'P(X=x_i, Y=y_j) = p_{ij},\\quad P(X=x_i) = \\sum_j p_{ij}'
      ],
      pdfNote: 'Xem thêm Chương 2 PDF (trang 8–22) về PMF, PDF, CDF, phân phối đồng thời, phân phối biên và kiểm tra độc lập của biến ngẫu nhiên 2 chiều.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch2-case',
        objectiveId: 'ch2-base-rate',
        prompt: 'Giữ nguyên AI có TPR = 90%, FPR = 5%, nhưng hệ thống lọc mới tốt hơn nên tỷ lệ thư rác lọt vào hộp thư giảm xuống chỉ còn π = 1%. Khi đó P(spam | cảnh báo) xấp xỉ bao nhiêu?',
        options: [
          { id: 'c2-1', label: '15,38% (chỉ khoảng 9 trên 58,5 email bị cảnh báo là spam thật)', isCorrect: true },
          { id: 'c2-2', label: '66,67% (không đổi vì chất lượng AI giữ nguyên)', isCorrect: false, misconceptionId: 'bayes-inversion' },
          { id: 'c2-3', label: '90,00% (vì độ nhạy vẫn là 90%)', isCorrect: false, misconceptionId: 'bayes-inversion' }
        ],
        explanation: 'Với π = 0,01: TP = 9, FP = 0,05 × 990 = 49,5. Do đó P(spam | cảnh báo) = 9 / (9 + 49,5) ≈ 0,1538 (15,38%). Khi sự kiện hiếm, ngay cả FPR 5% cũng tạo ra rất nhiều báo động giả.'
      },
      transferQuestion: {
        id: 'lens-ch2-transfer',
        objectiveId: 'ch2-bayes-posterior',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập — không gợi ý trước khi nộp): Mô hình AI phát hiện giao dịch gian lận có độ nhạy 80% và báo nhầm 2%. Biết tỷ lệ giao dịch gian lận thực tế là 0,5% (π = 0,005). Nếu một giao dịch bị chặn cảnh báo, xác suất đó thật sự là gian lận gần nhất với:',
        options: [
          { id: 't2-1', label: '16,74% (khoảng 1 trong 6 giao dịch bị chặn là gian lận thật)', isCorrect: true },
          { id: 't2-2', label: '80,00% (theo độ nhạy của mô hình)', isCorrect: false, misconceptionId: 'bayes-inversion' },
          { id: 't2-3', label: '98,00% (vì độ chính xác tổng thể rất cao)', isCorrect: false, misconceptionId: 'bayes-inversion' }
        ],
        explanation: 'Trên 10.000 giao dịch: 50 gian lận → TP = 40; 9.950 bình thường → FP = 199. Precision = 40 / (40 + 199) = 40 / 239 ≈ 16,74%. Đừng nhầm Accuracy (~97,9%) với Precision!'
      }
    }
  },

  3: {
    id: 'ch03-risk-variance',
    chapterId: 3,
    badge: 'CH03 · Kỳ vọng, Phương sai & Tương quan',
    title: 'Cùng trung bình nhưng rủi ro có giống nhau?',
    prerequisites: [2],
    objectiveIds: ['ch3-expectation-variance', 'ch3-correlation-vs-causation'],
    dataStatus: 'synthetic',
    dataNote: 'Dữ liệu minh họa hai phương án chi tiêu / độ trễ API có cùng kỳ vọng nhưng phương sai khác nhau.',
    sourceIds: ['gaise-2026', 'ha-cuong-2024'],
    locate: {
      scenario: 'Hai máy chủ suy luận AI cùng có thời gian phản hồi trung bình E(X) = 120 ms. Máy chủ A dao động trong [110, 130] ms (σ = 5 ms), còn máy chủ B dao động từ 40 ms đến 300 ms (σ = 65 ms).',
      decisionQuestion: 'Nếu chỉ nhìn giá trị trung bình E(X) = 120 ms, ta có đủ cơ sở chọn máy chủ cho ứng dụng thời gian thực không?',
      predictionPrompt: 'Dự đoán: Hai phân phối có cùng kỳ vọng μ = 120 ms nhưng σ_B gấp 13 lần σ_A. Đại lượng nào phản ánh rủi ro bị trễ đột biến?',
      predictionOptions: [
        { id: 'p3-a', label: 'Phương sai Var(X) và độ lệch chuẩn σ (máy chủ B rủi ro cao hơn nhiều)', isCorrect: true },
        { id: 'p3-b', label: 'Cả hai như nhau vì cùng kỳ vọng 120 ms', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
        { id: 'p3-c', label: 'Chỉ cần xem giá trị nhỏ nhất (40 ms < 110 ms nên B tốt hơn)', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
      ],
      predictionReveal: 'Trung bình chỉ cho biết vị trí tâm; phương sai Var(X) và độ lệch chuẩn σ mới đo mức độ biến động và rủi ro.'
    },
    explore: {
      widget: 'variance-compare',
      intro: 'So sánh 2 mẫu minh họa có cùng trung bình = 4,0 triệu/tháng nhưng độ phân tán rất khác nhau, kèm công cụ Máy tính thống kê.',
      toolHref: 'student-stats-calculator.html?ds=ds-spending&lesson=ch03-risk-variance',
      toolLabel: 'Mở Máy tính với bộ chi tiêu sinh viên (ds-spending)'
    },
    navigate: {
      assumptions: [
        'Var(aX + b) = a²·Var(X): cộng hằng số b không làm đổi độ phân tán, nhưng nhân a làm phương sai tăng a² lần.',
        'Cov(X, Y) = 0 chưa chắc X và Y độc lập (chỉ nói không có tương quan tuyến tính).',
        'Hệ số tương quan r ∈ [−1, 1] chỉ đo mức liên hệ tuyến tính, không chứng minh quan hệ nhân quả.'
      ],
      keyFormulas: [
        '\\text{Var}(X) = E(X^2) - [E(X)]^2,\\quad \\sigma = \\sqrt{\\text{Var}(X)}',
        '\\rho(X,Y) = \\frac{\\text{Cov}(X,Y)}{\\sigma_X \\sigma_Y}'
      ],
      pdfNote: 'Xem Chương 3 PDF (trang 23–31) để ôn thêm tính chất kỳ vọng, phương sai, hiệp phương sai và hệ số tương quan.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch3-case',
        objectiveId: 'ch3-expectation-variance',
        prompt: 'Nếu chi tiêu X (triệu đồng) có E(X) = 4 và Var(X) = 0,25, thì khi đổi sang biến Y = 2X + 1, giá trị Var(Y) bằng:',
        options: [
          { id: 'c3-1', label: '1,00 (vì Var(2X + 1) = 2² · 0,25 = 1)', isCorrect: true },
          { id: 'c3-2', label: '0,50 (vì chỉ nhân 2)', isCorrect: false, misconceptionId: 'wrong-df-n' },
          { id: 'c3-3', label: '2,00 (vì cộng thêm 1 vào phương sai)', isCorrect: false, misconceptionId: 'wrong-df-n' }
        ],
        explanation: 'Hằng số +1 chỉ dịch chuyển vị trí, không làm đổi độ phân tán; hệ số 2 bình phương lên thành 4 nên Var(2X + 1) = 4 × 0,25 = 1.'
      },
      transferQuestion: {
        id: 'lens-ch3-transfer',
        objectiveId: 'ch3-correlation-vs-causation',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập): Quan sát thấy số giờ bật điều hòa và số lượt bán kem trong thành phố có hệ số tương quan r = +0,86. Kết luận nào hợp lý nhất?',
        options: [
          { id: 't3-1', label: 'Hai biến có tương quan tuyến tính dương mạnh, nhưng không suy ra bật điều hòa làm tăng mua kem (có biến nhiễu là nhiệt độ)', isCorrect: true },
          { id: 't3-2', label: 'Bật điều hòa là nguyên nhân trực tiếp gây ra 86% lượng mua kem', isCorrect: false, misconceptionId: 'extrapolation-causation' },
          { id: 't3-3', label: 'Hai biến chắc chắn độc lập vì không liên quan vật lý', isCorrect: false, misconceptionId: 'mutually-exclusive-vs-independent' }
        ],
        explanation: 'Tương quan tuyến tính cao (r = 0,86) không đồng nghĩa nhân quả; biến thứ ba (nhiệt độ mùa hè) tác động đồng thời lên cả hai.'
      }
    }
  },

  4: {
    id: 'ch04-coffee-normal',
    chapterId: 4,
    badge: 'CH04 · Hành trình vàng 1/4 (16 gói cà phê)',
    title: 'Máy đóng cà phê 250g có bao nhiêu gói đạt chuẩn?',
    prerequisites: [2, 3],
    objectiveIds: ['ch4-normal-prob', 'ch4-model-vs-sample', 'ch4-choose-distribution'],
    caseId: 'coffee-quality',
    datasetId: 'ds-quality',
    dataStatus: 'demo',
    dataNote: 'Mô hình chuẩn N(250, 2,2²) là kịch bản dây chuyền định mức; tách biệt rõ với mẫu cân thử 16 gói ds-quality (dữ liệu minh họa).',
    sourceIds: ['repo-ds-quality', 'gaise-2026'],
    locate: {
      scenario: 'Một dây chuyền đóng gói cà phê định mức μ = 250 g với độ lệch chuẩn thiết kế σ = 2,2 g. Gói đạt chuẩn phải nằm trong khoảng [245 g; 255 g] (sai số ±5 g).',
      decisionQuestion: 'Theo mô hình chuẩn N(250; 2,2²), khoảng bao nhiêu phần trăm số gói đạt chuẩn? Và điều gì xảy ra nếu máy bị rung làm σ tăng lên?',
      predictionPrompt: 'Dự đoán trước khi mở Lab: Với X ~ N(250; 2,2²), sai số ±5 g tương ứng khoảng ±2,27σ. Vậy tỷ lệ gói đạt chuẩn P(245 ≤ X ≤ 255) nằm trong khoảng nào?',
      predictionOptions: [
        { id: 'p4-a', label: 'Khoảng 97,7% (lớn hơn 95% vì ±5 g rộng hơn ±2σ = ±4,4 g)', isCorrect: true },
        { id: 'p4-b', label: 'Đúng 68,27% (theo quy tắc 1σ)', isCorrect: false, misconceptionId: 'sample-vs-model' },
        { id: 'p4-c', label: 'Đúng 50% vì tâm là 250 g', isCorrect: false, misconceptionId: 'sample-vs-model' }
      ],
      predictionReveal: 'Chuẩn hóa Z = (255 − 250)/2,2 ≈ +2,273 ⇒ P(245 ≤ X ≤ 255) = P(−2,273 ≤ Z ≤ 2,273) ≈ 97,70%. Còn khoảng μ ± σ = [247,8; 252,2] luôn là 68,27%.'
    },
    explore: {
      widget: 'coffee-normal-mini',
      intro: 'Mở Phòng thí nghiệm phân phối ở kịch bản “Đóng gói cà phê 250g”, kéo σ từ 2,2 g lên 4,0 g và quan sát diện tích đạt chuẩn [245; 255] giảm mạnh như thế nào.',
      toolHref: 'student-distribution-explorer.html?dist=normal&scenario=2&lesson=ch04-coffee-normal',
      toolLabel: 'Mở Phòng thí nghiệm phân phối (kịch bản Cà phê 250g)'
    },
    navigate: {
      assumptions: [
        'Phân phối chuẩn là mô hình lý thuyết liên tục; với đại lượng hữu hạn như điểm thi 0–10, chuẩn chỉ là xấp xỉ gần đúng.',
        'Lấy mẫu có hoàn lại hoặc từ lô rất lớn dùng Nhị thức B(n, p); lấy KHÔNG hoàn lại từ lô nhỏ cần dùng phân phối Siêu bội.',
        'Phân biệt mô hình thiết kế N(250; 2,2²) với mẫu cân thực tế 16 gói (sẽ phân tích ở CH05–CH07).'
      ],
      keyFormulas: [
        'Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)',
        'P(a \\le X \\le b) = \\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right) - \\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)'
      ],
      pdfNote: 'Xem Chương 4 PDF (trang 32–42) để ôn Nhị thức, Siêu bội, Poisson, Chuẩn, Student t và Chi bình phương.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch4-case',
        objectiveId: 'ch4-normal-prob',
        prompt: 'Nếu máy đóng gói giữ nguyên tâm μ = 250 g nhưng bộ phận cân bị lỏng làm σ tăng từ 2,2 g lên 4,0 g, điều nào xảy ra với tỷ lệ gói đạt chuẩn [245; 255] g?',
        options: [
          { id: 'c4-1', label: 'Giảm từ 97,70% xuống còn khoảng 78,87% vì ±5 g nay chỉ bằng ±1,25σ', isCorrect: true },
          { id: 'c4-2', label: 'Giữ nguyên 97,70% vì trung bình μ vẫn bằng 250 g', isCorrect: false, misconceptionId: 'sample-vs-model' },
          { id: 'c4-3', label: 'Tăng lên gần 100% vì đường cong trải rộng hơn', isCorrect: false, misconceptionId: 'sample-vs-model' }
        ],
        explanation: 'Khi σ = 4,0 g, chuẩn hóa cho Z = ±5/4 = ±1,25 ⇒ P(−1,25 ≤ Z ≤ 1,25) ≈ 78,87%. Độ lệch chuẩn tăng làm tỷ lệ sản phẩm vượt ngưỡng sai số tăng vọt.'
      },
      transferQuestion: {
        id: 'lens-ch4-transfer',
        objectiveId: 'ch4-choose-distribution',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập): Một thùng chỉ có đúng 12 gói cà phê trong đó 3 gói bị rách bao. Rút ngẫu nhiên 4 gói KHÔNG hoàn lại để kiểm tra. Mô hình phân phối nào chính xác nhất cho số gói rách rút được?',
        options: [
          { id: 't4-1', label: 'Phân phối Siêu bội (Hypergeometric), vì lấy không hoàn lại từ tổng thể nhỏ N = 12', isCorrect: true },
          { id: 't4-2', label: 'Phân phối Nhị thức B(4; 0,25), vì mỗi lần rút độc lập hoàn toàn', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
          { id: 't4-3', label: 'Phân phối Chuẩn N(1; 1), vì đây là biến đếm rời rạc', isCorrect: false, misconceptionId: 'sample-vs-model' }
        ],
        explanation: 'Khi lấy không hoàn lại từ lô nhỏ (n/N = 4/12 > 10%), xác suất rút trúng gói rách thay đổi sau mỗi lượt nên phải dùng phân phối Siêu bội.'
      }
    }
  },

  5: {
    id: 'ch05-coffee-sampling-clt',
    chapterId: 5,
    badge: 'CH05 · Hành trình vàng 2/4 & CLT Lab',
    title: 'Một mẫu 16 gói có đại diện cho cả dây chuyền không?',
    prerequisites: [4],
    objectiveIds: ['ch5-sample-stats', 'ch5-clt-se', 'ch5-sample-vs-model'],
    caseId: 'coffee-quality',
    datasetId: 'ds-quality',
    dataStatus: 'demo',
    dataNote: 'Mẫu 16 gói cà phê lấy từ ds-quality trong db.json (dữ liệu minh họa); CLT Lab dùng tổng thể giả lập Exponential(λ=0,5) có μ = 2, σ = 2 đã biết.',
    sourceIds: ['repo-ds-quality', 'tintle-2012', 'gaise-2026'],
    locate: {
      scenario: 'Kỹ sư cân ngẫu nhiên n = 16 gói cà phê từ dây chuyền định mức 250 g (bộ ds-quality). Kết quả có 15/16 gói (93,75%) nhẹ hơn 250 g, trung bình mẫu x̄ = 248,625 g và độ lệch chuẩn mẫu s ≈ 0,831 g.',
      decisionQuestion: 'Nếu lấy một mẫu 16 gói khác từ cùng dây chuyền, trung bình mẫu x̄ mới có giống hệt 248,625 g không? Cỡ mẫu n tăng sẽ làm giảm độ phân tán của cái gì?',
      predictionPrompt: 'Dự đoán trước khi chạy CLT Lab: Khi tăng cỡ mẫu n từ 5 lên 30 rồi 100 (rút từ tổng thể lệch phải), điều nào xảy ra với phân phối của TRUNG BÌNH MẪU X̄?',
      predictionOptions: [
        { id: 'p5-a', label: 'Phân phối của X̄ thu hẹp dần quanh μ (theo SE = σ/√n) và tiến gần hình chuông', isCorrect: true },
        { id: 'p5-b', label: 'Bản thân từng gói hàng trong tổng thể trở nên đồng đều hơn (σ giảm)', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
        { id: 'p5-c', label: 'Phân phối của X̄ luôn giữ nguyên độ lệch và độ rộng như tổng thể', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
      ],
      predictionReveal: 'Định lý Giới hạn Trung tâm (CLT): tăng n không đổi tổng thể, nhưng làm sai số chuẩn của trung bình mẫu SE = σ/√n giảm đi và hình dáng phân phối của X̄ cân đối dần quanh μ.'
    },
    explore: {
      widget: 'clt-lab',
      intro: '1) Xem tóm tắt mẫu 16 gói ds-quality (phân biệt tỷ lệ quan sát 15/16 = 93,75% với xác suất ~95% từ mô hình chuẩn khớp mẫu). 2) Chạy mô phỏng CLT bên dưới với n = 1, 5, 30, 100 trên cùng một trục tọa độ cố định.',
      toolHref: 'student-stats-calculator.html?ds=ds-quality&lesson=ch05-coffee-sampling-clt',
      toolLabel: 'Xem dot plot & bảng tính s của 16 gói trong Máy tính'
    },
    navigate: {
      assumptions: [
        'Tỷ lệ quan sát dưới 250 g trong mẫu là 15/16 = 93,75%, khác với xác suất lý thuyết ~95% từ mô hình N(248,625; 0,831²).',
        '16 gói chỉ là một mẫu hữu hạn, không phải cả tổng thể; sai số chuẩn SE = s / √16 ≈ 0,208 g đo độ dao động của x̄.',
        'Mốc n = 30 chỉ là quy tắc kinh nghiệm cho tổng thể lệch vừa phải — tổng thể lệch rất mạnh có thể cần n lớn hơn.'
      ],
      keyFormulas: [
        '\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i,\\qquad s^2 = \\frac{1}{n-1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2',
        '\\text{SE}(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} \\approx \\frac{s}{\\sqrt{n}}'
      ],
      pdfNote: 'Xem Chương 5 PDF (trang 43–51) về mẫu ngẫu nhiên, phương sai mẫu chia (n − 1) và phân phối mẫu của trung bình.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch5-case',
        objectiveId: 'ch5-clt-se',
        prompt: 'Muốn giảm sai số chuẩn SE = σ / √n của trung bình mẫu đi MỘT NỬA (giảm 2 lần), bạn cần tăng cỡ mẫu n lên bao nhiêu lần?',
        options: [
          { id: 'c5-1', label: 'Tăng gấp 4 lần (vì √4 = 2)', isCorrect: true },
          { id: 'c5-2', label: 'Tăng gấp 2 lần', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' },
          { id: 'c5-3', label: 'Tăng thêm 2 quan sát', isCorrect: false, misconceptionId: 'sampling-vs-data-spread' }
        ],
        explanation: 'Vì SE tỷ lệ nghịch với √n, để SE giảm 2 lần thì √n phải tăng 2 lần ⇒ n tăng 4 lần (ví dụ từ 16 gói lên 64 gói).'
      },
      transferQuestion: {
        id: 'lens-ch5-transfer',
        objectiveId: 'ch5-sample-vs-model',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập): Trong 16 gói cà phê cân mẫu (ds-quality), có 15 gói nhẹ hơn 250 g (93,75%), còn đường cong chuẩn N(248,625; 0,831²) cho P(X < 250) ≈ 95,1%. Phát biểu nào chính xác?',
        options: [
          { id: 't5-1', label: '93,75% là tỷ lệ quan sát thực tế trên 16 gói; 95,1% là ước lượng theo mô hình chuẩn khớp mẫu (chỉ là xấp xỉ)', isCorrect: true },
          { id: 't5-2', label: 'Chắc chắn 95,1% mọi gói sản xuất trong tương lai sẽ nhẹ hơn 250 g', isCorrect: false, misconceptionId: 'sample-vs-model' },
          { id: 't5-3', label: 'Hai số khác nhau nên phép tính s hoặc x̄ bị sai', isCorrect: false, misconceptionId: 'sample-vs-model' }
        ],
        explanation: 'Mô hình chuẩn khớp mẫu luôn khác nhẹ tỷ lệ đếm hữu hạn 15/16 và không phải lời đảm bảo tuyệt đối cho tương lai nếu dây chuyền thay đổi.'
      }
    }
  },

  6: {
    id: 'ch06-coffee-ci',
    chapterId: 6,
    badge: 'CH06 · Hành trình vàng 3/4 (Ước lượng CI)',
    title: 'Trung bình thực của máy cà phê nằm trong khoảng nào?',
    prerequisites: [4, 5],
    objectiveIds: ['ch6-choose-t', 'ch6-interpret-ci'],
    caseId: 'coffee-quality',
    datasetId: 'ds-quality',
    dataStatus: 'demo',
    dataNote: 'Tính trực tiếp bằng calculator.js trên 16 giá trị ds-quality: n=16, x̄=248,625, s≈0,831, SE≈0,208, df=15, t*≈2,131, CI 95%≈[248,18; 249,07] g.',
    sourceIds: ['repo-ds-quality', 'gaise-2026', 'wild-pfannkuch-1999'],
    locate: {
      scenario: 'Từ mẫu n = 16 gói cà phê (x̄ = 248,625 g, s ≈ 0,831 g), ta chưa biết độ lệch chuẩn thực σ của cả dây chuyền. Quản lý cần khoảng ước lượng 95% cho khối lượng trung bình thực μ.',
      decisionQuestion: 'Ta phải dùng phân phối Z hay Student t? Và khoảng tin cậy 95% [248,18; 249,07] g có nghĩa là gì?',
      predictionPrompt: 'Dự đoán trước khi tính: Với n = 16 và CHƯA BIẾT σ tổng thể, công thức khoảng tin cậy 95% cần dùng giá trị tới hạn nào?',
      predictionOptions: [
        { id: 'p6-a', label: 'Student t với df = 15 (t* ≈ 2,131)', isCorrect: true },
        { id: 'p6-b', label: 'Phân phối chuẩn Z (z* = 1,96)', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
        { id: 'p6-c', label: 'Student t với df = 16 (bằng đúng n)', isCorrect: false, misconceptionId: 'wrong-df-n' }
      ],
      predictionReveal: 'Vì chưa biết σ tổng thể và phải thay bằng s từ mẫu n = 16, ta dùng Student t với df = n − 1 = 15 (t* ≈ 2,131), cho CI 95% ≈ [248,18; 249,07] g — toàn bộ khoảng nằm dưới 250 g.'
    },
    explore: {
      widget: 'coffee-ci-live',
      intro: 'Mở Máy tính thống kê với bộ dữ liệu ds-quality (để trống ô σ để dùng Student t). Thử đổi độ tin cậy 90% → 95% → 99% để thấy độ rộng khoảng thay đổi thế nào.',
      toolHref: 'student-stats-calculator.html?ds=ds-quality&lesson=ch06-coffee-ci',
      toolLabel: 'Mở Máy tính thống kê với 16 gói cà phê (ds-quality)'
    },
    navigate: {
      assumptions: [
        'Các gói được lấy mẫu ngẫu nhiên, độc lập; tổng thể khối lượng gần chuẩn (quan trọng khi n = 16 < 30).',
        'Chưa biết σ ⇒ Student t (df = n − 1); chỉ dùng Z khi đề cho sẵn σ tổng thể (và đáp ứng giả định chuẩn / n đủ lớn).',
        'Diễn giải tần suất lặp: 95% là tỷ lệ các khoảng dựng theo cùng quy trình chứa μ khi lặp lại việc lấy mẫu nhiều lần — không phải “xác suất 95% μ nằm trong khoảng cụ thể vừa tính”.'
      ],
      keyFormulas: [
        '\\bar{x} \\pm t_{\\alpha/2,\\,n-1}\\,\\frac{s}{\\sqrt{n}}',
        '248{,}625 \\pm 2{,}131 \\times \\frac{0{,}831}{\\sqrt{16}} \\approx [248{,}18;\\; 249{,}07]\\text{ g}'
      ],
      pdfNote: 'Xem Chương 6 PDF (trang 52–60) để ôn ước lượng khoảng cho trung bình (Z/t), tỷ lệ p và công thức xác định cỡ mẫu.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch6-case',
        objectiveId: 'ch6-interpret-ci',
        prompt: 'Khoảng tin cậy 95% cho trung bình khối lượng cà phê là [248,18; 249,07] g. Cách diễn giải nào ĐÚNG về mặt thống kê?',
        options: [
          { id: 'c6-1', label: 'Nếu lặp lại quy trình lấy mẫu 16 gói và dựng khoảng 95% nhiều lần, khoảng 95% số khoảng thu được sẽ chứa trung bình thực μ; và khoảng này không chứa 250 g.', isCorrect: true },
          { id: 'c6-2', label: 'Có 95% số gói cà phê trên dây chuyền nặng từ 248,18 g đến 249,07 g.', isCorrect: false, misconceptionId: 'misread-ci' },
          { id: 'c6-3', label: 'Xác suất để hằng số μ tự dịch chuyển vào đoạn [248,18; 249,07] là 95%.', isCorrect: false, misconceptionId: 'misread-ci' }
        ],
        explanation: 'CI là khoảng ước lượng cho TRUNG BÌNH tổng thể μ theo nghĩa tần suất lặp của phương pháp, không phải khoảng chứa 95% số gói đơn lẻ.'
      },
      transferQuestion: {
        id: 'lens-ch6-transfer',
        objectiveId: 'ch6-choose-t',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập): Đo thời gian phản hồi của một mô hình AI mới trên n = 20 yêu cầu độc lập (phân bố gần chuẩn), thu được x̄ = 84 ms, s = 12 ms (chưa biết σ). Để dựng khoảng tin cậy 95%, cần dùng:',
        options: [
          { id: 't6-1', label: 'Student t với df = 19 và SE = 12 / √20 ≈ 2,683 ms', isCorrect: true },
          { id: 't6-2', label: 'Phân phối chuẩn Z với z* = 1,96 và SE = 12 / √20', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' },
          { id: 't6-3', label: 'Student t với df = 20 và SE = 12 / 20', isCorrect: false, misconceptionId: 'wrong-df-n' }
        ],
        explanation: 'Chưa biết σ và n = 20 ⇒ dùng Student t với df = n − 1 = 19, sai số chuẩn SE = s / √n = 12 / √20 ≈ 2,683 ms.'
      }
    }
  },

  7: {
    id: 'ch07-coffee-hypothesis',
    chapterId: 7,
    badge: 'CH07 · Hành trình vàng 4/4 (Kiểm định & A/B)',
    title: 'Máy có thật sự đóng thiếu hay chỉ do ngẫu nhiên?',
    prerequisites: [5, 6],
    objectiveIds: ['ch7-setup-hypotheses', 'ch7-interpret-pvalue', 'ch7-ab-test'],
    caseId: 'coffee-quality',
    datasetId: 'ds-quality',
    dataStatus: 'demo',
    dataNote: 'Kiểm định 1 phía trên ds-quality (n=16, μ₀=250, α=0,05) tính động từ calculator.js: t ≈ −6,61, p < 0,0001. Kèm bài chuyển giao dây chuyền B (không bác bỏ H₀) và A/B test minh họa.',
    sourceIds: ['repo-ds-quality', 'gaise-2026', 'wild-pfannkuch-1999'],
    locate: {
      scenario: 'Dây chuyền cam kết trung bình μ₀ = 250 g. Khách hàng khiếu nại gói bị nhẹ hơn định mức. Trước khi nhìn p-value, ta cần thiết lập giả thuyết H₀, đối thuyết H₁ và mức ý nghĩa α = 0,05.',
      decisionQuestion: 'Vì sao bài toán này dùng kiểm định một phía trái (H₁: μ < 250), và p-value < 0,0001 thực sự nói lên điều gì?',
      predictionPrompt: 'Dự đoán trước khi chạy kiểm định: Cặp giả thuyết nào phù hợp với câu hỏi “máy có đang đóng THIẾU so với 250 g không?”',
      predictionOptions: [
        { id: 'p7-a', label: 'H₀: μ = 250 g  và  H₁: μ < 250 g (kiểm định phía trái)', isCorrect: true },
        { id: 'p7-b', label: 'H₀: μ < 250 g  và  H₁: μ = 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' },
        { id: 'p7-c', label: 'H₀: x̄ = 248,625 g  và  H₁: x̄ < 250 g', isCorrect: false, misconceptionId: 'misread-pvalue' }
      ],
      predictionReveal: 'Giả thuyết luôn phát biểu về tham số tổng thể μ (không phải x̄), và H₀ luôn chứa dấu bằng (=). Câu hỏi “đóng thiếu” tương ứng đối thuyết một phía trái H₁: μ < 250 g.'
    },
    explore: {
      widget: 'coffee-ht-and-ab',
      intro: '1) Xem kết quả kiểm định động trên 16 gói ds-quality (hoặc mở trang Kiểm định giả thuyết). 2) Thử thêm ví dụ A/B testing hai giao diện (40/200 vs 54/200) bên dưới.',
      toolHref: 'pages/student/student-hypothesis-test.html?ds=ds-quality&mu0=250&tail=left&alpha=0.05&lesson=ch07-coffee-hypothesis',
      toolLabel: 'Mở công cụ Kiểm định giả thuyết với ds-quality'
    },
    navigate: {
      assumptions: [
        'Mẫu độc lập, tổng thể gần chuẩn; chưa biết σ nên dùng kiểm định Student t một mẫu (df = 15).',
        'p-value = P(thấy t ≤ −6,61 | H₀ đúng) < 0,0001 — KHÔNG phải xác suất để H₀ đúng.',
        'Bác bỏ H₀ cho thấy có bằng chứng trung bình μ < 250 g → đề xuất kiểm tra/hiệu chỉnh máy và lấy mẫu xác nhận, KHÔNG khẳng định mọi gói đều thiếu hay suy diễn nguyên nhân.'
      ],
      keyFormulas: [
        't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}} = \\frac{248{,}625 - 250}{0{,}831 / \\sqrt{16}} \\approx -6{,}61',
        '\\text{Bác bỏ } H_0 \\text{ khi } p\\text{-value} \\le \\alpha'
      ],
      pdfNote: 'Xem Chương 7 PDF (trang 61–70) về sai lầm loại I/II, kiểm định trung bình, tỷ lệ, hai mẫu độc lập và thực hành thêm 3 vụ án Statistical Detective.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch7-case',
        objectiveId: 'ch7-interpret-pvalue',
        prompt: 'Kiểm tra khối lượng 16 gói cà phê: H₀: μ ≥ 250 g, H₁: μ < 250 g (μ là khối lượng trung bình mọi gói của dây chuyền), α = 0,05. Mẫu cho t ≈ −6,61 và p-value < 0,0001. Kết luận nào ĐÚNG?',
        options: [
          { id: 'c7-1', label: 'Bác bỏ H₀ ở mức α = 0,05: có bằng chứng thống kê mạnh rằng trung bình khối lượng thấp hơn 250 g; cần kiểm tra máy và lấy mẫu xác nhận.', isCorrect: true },
          { id: 'c7-2', label: 'Xác suất để máy đóng đúng 250 g là nhỏ hơn 0,01%, và mọi gói cà phê đều bị thiếu.', isCorrect: false, misconceptionId: 'misread-pvalue' },
          { id: 'c7-3', label: 'Cần đổi sang kiểm định Z vì t = −6,61 quá lớn.', isCorrect: false, misconceptionId: 'use-z-unknown-sigma' }
        ],
        explanation: 'p-value đo mức độ hiếm gặp của dữ liệu dưới giả định H₀ đúng; bác bỏ H₀ phản ánh trung bình μ < 250 g chứ không khẳng định từng gói đều thiếu.'
      },
      transferQuestion: {
        id: 'lens-ch7-transfer',
        objectiveId: 'ch7-setup-hypotheses',
        isTransfer: true,
        transferDataset: [249.6, 250.2, 248.9, 251.0, 249.4, 250.5, 249.8, 250.1, 249.2, 250.3],
        prompt: 'Chuyển giao (độc lập — dây chuyền B chưa từng thấy): Cân n = 10 gói ở dây chuyền B thu được x̄ = 249,90 g, s ≈ 0,636 g. Kiểm định H₀: μ = 250 g với H₁: μ < 250 g ở α = 0,05 cho t ≈ −0,497, p-value ≈ 0,315. Kết luận nào chính xác?',
        options: [
          { id: 't7-1', label: 'Vì p-value ≈ 0,315 > 0,05, chưa đủ bằng chứng để bác bỏ H₀ (nhưng điều này không chứng minh μ chắc chắn bằng đúng 250 g)', isCorrect: true },
          { id: 't7-2', label: 'Chứng minh chắc chắn 100% dây chuyền B đóng đúng 250,00 g', isCorrect: false, misconceptionId: 'accept-h0-fallacy' },
          { id: 't7-3', label: 'Vì x̄ = 249,90 < 250 nên vẫn bác bỏ H₀ và dừng máy ngay', isCorrect: false, misconceptionId: 'misread-pvalue' }
        ],
        explanation: 'p-value = 0,315 > 0,05 nghĩa là độ lệch −0,10 g hoàn toàn có thể xảy ra do biến thiên chọn mẫu ngẫu nhiên. Không bác bỏ H₀ không đồng nghĩa chứng minh H₀ đúng.'
      }
    }
  },

  8: {
    id: 'ch08-ols-training-time',
    chapterId: 8,
    badge: 'CH08 · Hồi quy tuyến tính đơn (OLS)',
    title: 'Dự đoán thời gian huấn luyện AI từ kích thước dữ liệu?',
    prerequisites: [3, 7],
    objectiveIds: ['ch8-ols-fit', 'ch8-extrapolation-warning'],
    dataStatus: 'synthetic',
    dataNote: 'Bộ 8 điểm (kích thước tập huấn luyện nghìn mẫu, thời gian huấn luyện phút) là dữ liệu giả lập minh họa cho hồi quy OLS.',
    sourceIds: ['gaise-2026', 'wild-pfannkuch-1999'],
    locate: {
      scenario: 'Một nhóm sinh viên AI ghi lại thời gian huấn luyện mô hình (phút) theo kích thước tập dữ liệu (từ 10 đến 80 nghìn mẫu) trên cùng một cấu hình GPU.',
      decisionQuestion: 'Đường hồi quy OLS ŷ = a + bx giúp dự đoán thời gian huấn luyện thế nào, và vì sao dự đoán ở mức 500 nghìn mẫu lại nguy hiểm?',
      predictionPrompt: 'Dự đoán trước khi khớp đường thẳng: Dữ liệu quan sát nằm trong miền [10; 80] nghìn mẫu. Khi dùng đường thẳng OLS để dự đoán ở x = 500 nghìn mẫu, điều gì đáng lo nhất?',
      predictionOptions: [
        { id: 'p8-a', label: 'Ngoại suy xa ngoài miền dữ liệu: xu hướng có thể không còn tuyến tính (ví dụ nghẽn bộ nhớ GPU)', isCorrect: true },
        { id: 'p8-b', label: 'Không có vấn đề gì miễn là R² > 0,9 trong miền [10; 80]', isCorrect: false, misconceptionId: 'extrapolation-causation' },
        { id: 'p8-c', label: 'Bậc tự do của phương sai phần dư là n thay vì n − 2', isCorrect: false, misconceptionId: 'wrong-df-n' }
      ],
      predictionReveal: 'Ngay cả khi R² rất cao trong miền [10; 80], ngoại suy ra x = 500 có thể sai lệch nghiêm trọng vì hành vi ngoài miền chưa từng được quan sát.'
    },
    explore: {
      widget: 'ols-lab',
      intro: 'Quan sát biểu đồ phân tán (scatter), đường thẳng OLS, phần dư và thử nhập giá trị x trong miền [10; 80] vs ngoài miền (vd: 200) để xem cảnh báo ngoại suy.',
      points: [
        { x: 10, y: 4.2 }, { x: 20, y: 7.5 }, { x: 30, y: 10.8 }, { x: 40, y: 13.4 },
        { x: 50, y: 16.9 }, { x: 60, y: 19.8 }, { x: 70, y: 23.1 }, { x: 80, y: 26.0 }
      ]
    },
    navigate: {
      assumptions: [
        'Phương pháp bình phương tối thiểu (OLS) tìm a, b sao cho tổng bình phương phần dư SSE = Σ(yᵢ − ŷᵢ)² nhỏ nhất.',
        'Phương sai phần dư s² = SSE / (n − 2) có bậc tự do n − 2 (do ước lượng 2 tham số a và b).',
        'Chỉ nên dự đoán trong miền [min(x), max(x)]; hồi quy tuyến tính không tự chứng minh quan hệ nhân quả.'
      ],
      keyFormulas: [
        '\\hat{y} = a + bx,\\quad b = \\frac{S_{xy}}{S_{xx}},\\quad a = \\bar{y} - b\\bar{x}',
        's^2 = \\frac{\\sum (y_i - \\hat{y}_i)^2}{n - 2}'
      ],
      pdfNote: 'Xem Chương 8 PDF (trang 71–78) để ôn kiểm định hệ số góc β, khoảng tin cậy cho trung bình và dự đoán giá trị mới.'
    },
    solve: {
      caseQuestion: {
        id: 'lens-ch8-case',
        objectiveId: 'ch8-ols-fit',
        prompt: 'Trong hồi quy tuyến tính đơn ŷ = 1,10 + 0,312x (x tính bằng nghìn mẫu, y tính bằng phút), ý nghĩa của hệ số góc b = 0,312 là:',
        options: [
          { id: 'c8-1', label: 'Trong miền dữ liệu quan sát, khi tăng thêm 1 nghìn mẫu, thời gian huấn luyện dự đoán tăng trung bình khoảng 0,312 phút', isCorrect: true },
          { id: 'c8-2', label: 'Mọi lần huấn luyện có 0 mẫu đều mất đúng 0,312 phút', isCorrect: false, misconceptionId: 'extrapolation-causation' },
          { id: 'c8-3', label: 'Hệ số tương quan r bằng 0,312', isCorrect: false, misconceptionId: 'extrapolation-causation' }
        ],
        explanation: 'Hệ số góc b là độ thay đổi trung bình của ŷ khi x tăng thêm 1 đơn vị trong miền quan sát.'
      },
      transferQuestion: {
        id: 'lens-ch8-transfer',
        objectiveId: 'ch8-extrapolation-warning',
        isTransfer: true,
        prompt: 'Chuyển giao (độc lập): Khớp OLS cho n = 12 điểm dữ liệu (x từ 2 đến 10) thu được R² = 0,94. Khi kiểm định hệ số góc β với Student t, bậc tự do bằng bao nhiêu và dự đoán tại x = 30 có đáng tin không?',
        options: [
          { id: 't8-1', label: 'df = 10 (= n − 2); không nên tin dự đoán tại x = 30 vì ngoại suy xa miền [2; 10]', isCorrect: true },
          { id: 't8-2', label: 'df = 11 (= n − 1); dự đoán tại x = 30 rất chính xác vì R² = 0,94', isCorrect: false, misconceptionId: 'extrapolation-causation' },
          { id: 't8-3', label: 'df = 12 (= n); dự đoán luôn đúng với mọi x > 0', isCorrect: false, misconceptionId: 'wrong-df-n' }
        ],
        explanation: 'Hồi quy tuyến tính đơn ước lượng 2 tham số (a, b) nên df = n − 2 = 10. Dự đoán tại x = 30 nằm rất xa miền [2; 10] nên rủi ro ngoại suy cao.'
      }
    }
  }
};

export function getLensLesson(chapterId) {
  return LENS_LESSONS[Number(chapterId)] || null;
}

export function getMisconception(id) {
  return MISCONCEPTIONS[id] || null;
}
