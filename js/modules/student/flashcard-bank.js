/**
 * Ngân hàng thẻ ghi nhớ chính thức (đợt 06B).
 * db.json giữ cùng nội dung cho hồ sơ mới; hồ sơ cũ còn thẻ bản trước trong LocalStorage nên phủ lại
 * theo ID khi đọc. Không ghi LocalStorage: chạy bao nhiêu lần cũng ra một kết quả.
 */
export const BANK_VERSION = '06b-1';

/** Thẻ thôi dùng: vẫn nằm trong dữ liệu và trong lịch sử "đã thuộc", chỉ không còn được đưa ra ôn. */
export const RETIRED_CARDS = { 'fc-1-4': 'Định lý Bayes thuộc bài 2.1, đã có thẻ fc-2-9' };

const TOPICS = {
  1: 'Chương 1: Xác suất & Định lý',
  2: 'Chương 2: BNN 1D & 2D',
  3: 'Chương 3: Số đặc trưng BNN',
  4: 'Chương 4: Phân phối thông dụng',
  5: 'Chương 5: Mẫu & Thống kê mẫu',
  6: 'Chương 6: Ước lượng tham số',
  7: 'Chương 7: Kiểm định giả thuyết',
  8: 'Chương 8: Hồi quy tuyến tính đơn'
};

/** id → [bài chính, mã ngộ nhận mà thẻ thật sự kiểm tra (mã LENS và mã bài tự giải)]. */
export const CARD_META = {
  'fc-1-1': ['ch01-independence', ['mutually-exclusive-vs-independent', 'indep_is_disjoint']],
  'fc-1-2': ['ch01-addition', ['union-double-count', 'add_without_overlap']],
  'fc-1-3': ['ch01-conditional', ['conditional-denominator']],
  'fc-1-5': ['ch01-total-prob-bridge', ['incomplete_partition', 'branch_weight_swapped']],
  'fc-1-6': ['ch01-counting', ['counting-order', 'counting-replacement', 'order_overcount']],
  'fc-1-7': ['ch01-addition', []],
  'fc-1-8': ['ch01-independence', []],
  'fc-1-9': ['ch01-sample-space', ['equiprobability-bias', 'equiprobable_bias']],
  'fc-1-10': ['ch01-event-algebra', ['de-morgan-negation', 'demorgan_confusion', 'union-double-count']],
  'fc-1-11': ['ch01-probability-model', ['sample-vs-model']],
  'fc-2-1': ['ch02-continuous', []],
  'fc-2-2': ['ch02-continuous', ['pmf-vs-pdf', 'density_is_prob']],
  'fc-2-3': ['ch02-discrete', []],
  'fc-2-4': ['ch02-discrete', []],
  'fc-2-5': ['ch02-discrete', []],
  'fc-2-6': ['ch02-conditional-rv', []],
  'fc-2-7': ['ch02-joint', []],
  'fc-2-8': ['ch02-joint', ['marginal_vs_joint']],
  'fc-2-9': ['ch02-bayes', ['bayes-inversion', 'bayes_inversion', 'base_rate_neglect', 'condition_inversion']],
  'fc-2-10': ['ch02-conditional-rv', ['conditional-denominator', 'joint_vs_conditional', 'cond_vs_joint']],
  'fc-3-1': ['ch03-linear-transform', ['shift_affects_variance']],
  'fc-3-2': ['ch03-expectation', []],
  'fc-3-3': ['ch03-variance', ['sd_vs_variance']],
  'fc-3-4': ['ch03-expectation', []],
  'fc-3-5': ['ch03-expectation', []],
  'fc-3-6': ['ch03-variance', []],
  'fc-3-7': ['ch03-variance', []],
  'fc-3-8': ['ch03-linear-transform', ['subtracted_variances']],
  'fc-3-9': ['ch03-correlation', []],
  'fc-4-1': ['ch04-binomial', []],
  'fc-4-2': ['ch04-select-model', []],
  'fc-4-3': ['ch04-normal', ['sd_vs_variance']],
  'fc-4-4': ['ch04-normal', ['density_is_prob']],
  'fc-4-5': ['ch04-normal', []],
  'fc-4-6': ['ch04-binomial', []],
  'fc-4-7': ['ch04-select-model', []],
  'fc-4-8': ['ch04-select-model', []],
  'fc-4-9': ['ch04-hypergeometric', ['forgot_without_replacement', 'replacement_error']],
  'fc-4-10': ['ch04-select-model', ['model_assumption_error']],
  'fc-5-1': ['ch05-clt', ['sampling-vs-data-spread', 'forgot_sqrt_n']],
  'fc-5-2': ['ch05-descriptive', ['statistic_confused_with_parameter']],
  'fc-5-3': ['ch05-descriptive', []],
  'fc-5-4': ['ch05-clt', ['confused_n_with_replications']],
  'fc-5-5': ['ch05-clt', []],
  'fc-5-6': ['ch05-sampling', ['coverage_bias_n_myth']],
  'fc-5-7': ['ch05-descriptive', []],
  'fc-5-8': ['ch05-clt', ['use-z-unknown-sigma']],
  'fc-5-9': ['ch05-difference', ['inconsistent_pair_direction', 'negative_se_on_swap']],
  'fc-5-10': ['ch05-chi-square', ['wrong-df-n', 'df_forgot_estimated_mean']],
  'fc-6-1': ['ch06-mean-ci', ['use-z-unknown-sigma']],
  'fc-6-2': ['ch06-mean-ci', []],
  'fc-6-3': ['ch06-mean-ci', ['misread-ci', 'ci_as_individual_coverage', 'random_parameter_fallacy']],
  'fc-6-4': ['ch06-proportion-ci', []],
  'fc-6-5': ['ch06-mean-ci', []],
  'fc-6-6': ['ch06-sample-size', ['rounded_down_sample_size']],
  'fc-6-7': ['ch06-point-estimate', []],
  'fc-6-8': ['ch06-point-estimate', ['point_estimate_as_certain_individual']],
  'fc-6-9': ['ch06-difference-ci', ['forgot_bound_swap_on_negation']],
  'fc-7-1': ['ch07-hypothesis-logic', ['accept-h0-fallacy', 'accept_h0_as_true']],
  'fc-7-2': ['ch07-hypothesis-logic', []],
  'fc-7-3': ['ch07-hypothesis-logic', ['misread-pvalue', 'pvalue_is_prob_h0_true']],
  'fc-7-4': ['ch07-one-mean', ['post_hoc_tail_selection']],
  'fc-7-5': ['ch07-one-proportion', []],
  'fc-7-6': ['ch07-one-mean', ['use-z-unknown-sigma']],
  'fc-7-7': ['ch07-two-means', []],
  'fc-7-8': ['ch07-hypothesis-logic', ['power_vs_alpha']],
  'fc-7-9': ['ch07-two-means', ['paired-vs-independent', 'paired_treated_as_independent']],
  'fc-7-10': ['ch07-ab', ['pct_vs_pct_points']],
  'fc-8-1': ['ch08-ols', ['ols_slope_formula']],
  'fc-8-2': ['ch08-ols', []],
  'fc-8-3': ['ch08-ols', ['ols_slope_formula']],
  'fc-8-4': ['ch08-diagnostics', []],
  'fc-8-5': ['ch08-diagnostics', []],
  'fc-8-6': ['ch08-coefficient-inference', ['ci_zero_means_beta_is_zero']],
  'fc-8-7': ['ch08-intervals', ['mean-vs-prediction-interval', 'ci_mean_used_for_individual']],
  'fc-8-8': ['ch08-diagnostics', ['ignored_heteroscedasticity_funnel', 'ignored_curved_residuals']],
  'fc-8-9': ['ch08-scatter', ['extrapolation-causation', 'correlation_is_causation']],
  'fc-8-10': ['ch08-transform', ['log_of_nonpositive']]
};

/** Thẻ sửa nội dung (giữ ID, giữ kiến thức) và thẻ mới: [mặt trước, mặt sau, gợi ý]. */
export const CARD_TEXT = {
  'fc-1-1': ['Phân biệt biến cố xung khắc và biến cố độc lập?', 'Xung khắc: không cùng xảy ra (A ∩ B = ∅), nên P(A ∪ B) = P(A) + P(B). Độc lập: biết B xảy ra không làm đổi xác suất của A, tức P(A ∩ B) = P(A)·P(B).', 'Tự hỏi: hai biến cố có cùng xảy ra được không, và biết một cái đã xảy ra thì cái kia có đổi khả năng không?'],
  'fc-1-2': ['Công thức cộng xác suất cho hai biến cố bất kỳ?', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Phần giao nằm trong cả P(A) lẫn P(B) nên phải trừ một lần; nếu xung khắc thì phần giao bằng 0.', 'Vẽ sơ đồ Venn rồi xem cộng P(A) với P(B) thì vùng nào bị đếm lặp.'],
  'fc-1-7': ['Tính xác suất biến cố đối và biến cố “ít nhất một” thế nào?', 'P(Ā) = 1 − P(A), vì A và Ā chia hết không gian mẫu. Do đó P(ít nhất một) = 1 − P(không có cái nào).', 'Thử phát biểu phủ định của “ít nhất một”.'],
  'fc-1-8': ['Ba biến cố độc lập từng đôi khác độc lập toàn phần thế nào?', 'Từng đôi: P(AB) = P(A)P(B), P(AC) = P(A)P(C), P(BC) = P(B)P(C). Toàn phần cần thêm P(ABC) = P(A)P(B)P(C), vì ba đẳng thức theo cặp chưa bảo đảm đẳng thức này.', 'Ba đẳng thức theo cặp có tự kéo theo đẳng thức cho cả ba biến cố cùng xảy ra không?'],
  'fc-1-9': ['Tung một đồng xu cân đối: ra sấp thì tung thêm một lần, ra ngửa thì gieo một xúc xắc cân đối. Có 8 kết quả cuối. P(sấp rồi sấp) có bằng 1/8 không?', 'Không, P = 1/2 × 1/2 = 1/4. Các kết quả cuối không đồng khả năng, nên phải nhân xác suất dọc theo nhánh chứ không đếm lá.', 'Đường đi tới mỗi kết quả cuối có cùng khả năng không?'],
  'fc-1-10': ['60 sinh viên, 30 ở CLB AI, 25 ở CLB Web, 12 ở cả hai. Bao nhiêu người tham gia ít nhất một CLB?', '43 người. Tổng 30 + 25 tính 12 người hai lần, nên trừ 12 một lần. Còn 60 − 43 = 17 người không ở CLB nào, khác với 60 − 12 = 48 người không ở cả hai.', 'Ai xuất hiện trong cả hai danh sách?'],
  'fc-1-11': ['Một mô hình cho P(xúc xắc ra mặt 6) = 1/6. Gieo 60 lần thì mặt 6 ra 14 lần. Mô hình đã chắc chắn sai chưa?', 'Chưa đủ để kết luận. Theo mô hình, trung bình khoảng 10 lần, nhưng tần suất ngắn hạn 14/60 vẫn có thể lệch khỏi 1/6 do ngẫu nhiên.', 'Tần suất của một mẫu hữu hạn có buộc phải đúng bằng xác suất không?'],
  'fc-2-3': ['Biết hàm phân phối F(x) = P(X ≤ x), tính P(a < X ≤ b) và P(a < X < b) thế nào?', 'P(a < X ≤ b) = F(b) − F(a). Nếu X liên tục, P(a < X < b) cũng bằng vậy; nếu X rời rạc, phải trừ thêm P(X = b).', 'F(b) và F(a) mỗi cái gom những giá trị nào của X?'],
  'fc-2-4': ['Các tính chất của hàm phân phối F(x) = P(X ≤ x)?', 'Không giảm, liên tục phải, F(−∞) = 0, F(+∞) = 1 và 0 ≤ F(x) ≤ 1. Đó là vì F(x) tích lũy xác suất của mọi giá trị không vượt quá x.', 'Khi x tăng dần, tập giá trị được gom vào F(x) thay đổi ra sao?'],
  'fc-2-9': ['1% email là thư rác. Bộ lọc gắn cờ 90% thư rác và 5% thư thường. Một email bị gắn cờ: xác suất nó là rác có phải 90% không?', 'Không, khoảng 15,4%. 90% là P(cờ | rác); câu hỏi là P(rác | cờ) = 0,009/(0,009 + 0,0495). Thư thường nhiều hơn hẳn nên báo nhầm chiếm đa số.', 'Lấy 1.000 email rồi đếm số bị gắn cờ từ mỗi nhóm.'],
  'fc-2-10': ['100 đơn: online có 6 đơn hủy và 54 đơn không hủy; tại quầy có 2 đơn hủy và 38 đơn không hủy. Trong các đơn online, tỷ lệ hủy là bao nhiêu?', '0,10 = 6/(6 + 54). Đã biết đơn là online nên mẫu số là 60 đơn online; 6/100 là xác suất đồng thời “online và hủy”.', 'Điều kiện đã cho thu hẹp bảng về nhóm nào?'],
  'fc-3-1': ['Cho Y = aX + b. Phương sai của Y bằng gì?', 'Var(aX + b) = a²·Var(X). Cộng b chỉ tịnh tiến nên không đổi độ phân tán; nhân a làm độ lệch chuẩn nhân |a|.', 'Dời cả dữ liệu đi b đơn vị thì khoảng cách tới trung bình đổi ra sao? Còn khi nhân a?'],
  'fc-3-2': ['Kỳ vọng của aX + b bằng gì?', 'E(aX + b) = a·E(X) + b, vì mọi giá trị đều được nhân a rồi cộng b nên trung bình cũng vậy.', 'Lấy trung bình sau khi biến đổi từng giá trị.'],
  'fc-3-6': ['Hệ số biến thiên CV dùng để làm gì?', 'CV = σ/μ × 100% (dùng khi μ > 0). Nó so mức phân tán tương đối giữa các đại lượng khác đơn vị hoặc khác cỡ giá trị.', 'Làm sao so độ dao động của lương (triệu đồng) với tuổi thọ (năm)?'],
  'fc-3-9': ['X nhận −1, 0, 1 với xác suất bằng nhau và Y = X². Hệ số tương quan ρ = 0. X và Y có độc lập không?', 'Không. Biết X là biết chắc Y. ρ = 0 chỉ cho biết không có quan hệ tuyến tính, không loại trừ quan hệ khác.', 'Nếu đã biết X = 0 thì Y còn ngẫu nhiên không?'],
  'fc-4-4': ['Với biến ngẫu nhiên liên tục, P(X = a) bằng bao nhiêu?', 'Bằng 0. Xác suất là diện tích dưới đường mật độ, chỉ khác 0 trên một khoảng: P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx.', 'Diện tích dưới mật độ ứng với một điểm rộng bao nhiêu?'],
  'fc-4-5': ['Quy tắc 68–95–99,7 của phân phối chuẩn?', 'P(μ ± σ) ≈ 68%, P(μ ± 2σ) ≈ 95%, P(μ ± 3σ) ≈ 99,7%. Muốn đúng 95% thì dùng 1,96σ thay cho 2σ.', 'Ba con số ứng với mấy độ lệch chuẩn quanh μ?'],
  'fc-4-9': ['Lô 20 linh kiện có 5 cái lỗi. Lấy 2 cái không hoàn lại. Xác suất cả hai đều lỗi là bao nhiêu?', '(5/20)·(4/19) = 1/19 ≈ 0,053. Rút xong không trả lại nên lần hai còn 19 cái, trong đó 4 cái lỗi.', 'Sau lần rút đầu, trong lô còn lại những gì?'],
  'fc-4-10': ['Hộp 12 gói có 3 gói rách. Lấy 4 gói không hoàn lại, X là số gói rách lấy được. X theo nhị thức hay siêu bội?', 'Siêu bội. Không hoàn lại từ hộp nhỏ nên tỷ lệ gói rách đổi sau mỗi lần rút, các lần không độc lập như nhị thức yêu cầu.', 'Xác suất rút trúng gói rách ở lần hai có giữ nguyên như lần một không?'],
  'fc-5-1': ['Phân biệt độ lệch chuẩn mẫu s và sai số chuẩn của X̄?', 's đo độ phân tán của các quan sát; sai số chuẩn σ/√n (ước lượng bằng s/√n) đo độ biến động của X̄ qua các mẫu, nên giảm khi n tăng.', 'Đại lượng nào giảm khi lấy mẫu lớn hơn?'],
  'fc-5-4': ['Định lý giới hạn trung tâm (CLT) nói gì?', 'Với mẫu độc lập cùng phân phối, phương sai hữu hạn và n đủ lớn, X̄ xấp xỉ N(μ, σ²/n) dù phân phối gốc không chuẩn. n ≥ 30 chỉ là mốc kinh nghiệm.', 'Lấy rất nhiều mẫu cỡ n: biểu đồ của các trung bình mẫu trông thế nào khi n lớn?'],
  'fc-5-6': ['Thế nào là mẫu ngẫu nhiên đơn giản?', 'Mọi nhóm n cá thể đều có cùng khả năng được chọn; khi lấy có hoàn lại hoặc tổng thể rất lớn, các quan sát coi như độc lập cùng phân phối. Nếu khung chọn mẫu bỏ sót một nhóm thì tăng n không chữa được thiên lệch.', 'Mỗi cá thể, mỗi nhóm cá thể được đối xử ra sao khi chọn?'],
  'fc-5-9': ['Đo cùng 4 thiết bị: hiệu sau − trước có trung bình D̄ = −1,25 s, sai số chuẩn SE ≈ 0,48 s. Đổi sang trước − sau thì D̄ và SE bằng bao nhiêu?', 'D̄ = +1,25 s, SE vẫn ≈ 0,48 s. Đổi thứ tự trừ chỉ đổi dấu các hiệu; SE là căn của phương sai nên không âm.', 'Đổi dấu mọi số thì trung bình và độ phân tán, cái nào đổi?'],
  'fc-5-10': ['Mẫu n = 10 từ tổng thể chuẩn. (n − 1)S²/σ² theo phân phối nào, bậc tự do bao nhiêu?', 'Chi bình phương với 9 bậc tự do. Trung bình đã được ước lượng từ chính mẫu nên mất một bậc tự do.', 'Khi tính S², bạn đã phải ước lượng đại lượng nào trước?'],
  'fc-6-1': ['Tổng thể chuẩn, chưa biết σ, mẫu nhỏ: khoảng tin cậy cho μ viết thế nào?', 'x̄ ± t(α/2, n−1)·s/√n. Dùng Student t vì thay σ bằng s làm tăng thêm bất định.', 'σ thật có được cho không, và khi thay bằng s thì cần phân phối nào?'],
  'fc-6-2': ['Khoảng tin cậy cho μ khi đã biết σ?', 'x̄ ± z(α/2)·σ/√n, với 95% thì z = 1,96 và 99% thì z = 2,576. Dùng được khi tổng thể chuẩn hoặc n đủ lớn.', 'Độ lệch chuẩn dùng ở đây là số đã biết hay số ước lượng?'],
  'fc-6-3': ['“Khoảng tin cậy 95% cho μ” nên hiểu thế nào cho đúng?', 'Lặp lại việc lấy mẫu nhiều lần thì khoảng 95% các khoảng dựng được chứa μ. Không phải xác suất μ nằm trong khoảng vừa tính, cũng không phải 95% gói hàng nằm trong đó.', 'Khi lấy mẫu lại, cái gì thay đổi: μ hay hai đầu khoảng?'],
  'fc-6-9': ['Khoảng tin cậy 95% cho μA − μB là (−5; −1) phút. Khoảng cho μB − μA là gì?', '(1; 5) phút. Đổi chiều hiệu thì đổi dấu hai cận và đảo thứ tự để cận dưới vẫn nhỏ hơn cận trên.', 'Lấy số đối của mọi giá trị trong khoảng thì đầu nào trở thành cận dưới?'],
  'fc-7-1': ['Sai lầm loại I và sai lầm loại II là gì?', 'Loại I: bác bỏ H₀ khi H₀ đúng (xác suất tối đa α). Loại II: không bác bỏ H₀ khi H₀ sai (xác suất β). Không bác bỏ không có nghĩa là đã chứng minh H₀.', 'Lập bảng 2×2: H₀ đúng hay sai, và quyết định có bác bỏ hay không.'],
  'fc-7-5': ['Kiểm định z cho một tỷ lệ p với H₀: p = p₀ tính thế nào?', 'Z = (p̂ − p₀)/√(p₀(1 − p₀)/n); hai phía thì bác bỏ khi |Z| > z(α/2). Sai số chuẩn dùng p₀ vì thống kê được tính trong giả thiết H₀ đúng, cần np₀ và n(1 − p₀) đủ lớn.', 'Sai số chuẩn được tính trong thế giới nào: H₀ đúng hay dữ liệu mẫu đúng?'],
  'fc-7-9': ['Đo thời gian phản hồi của cùng 12 người trước và sau khi tập. Dùng kiểm định t hai mẫu độc lập hay t ghép cặp?', 'Ghép cặp: tính hiệu cho từng người rồi dùng t = d̄/(s_d/√12) với 11 bậc tự do. Hai lần đo cùng người không độc lập với nhau.', 'Mỗi số đo “sau” có gắn với một số đo “trước” cụ thể không?'],
  'fc-7-10': ['Tỷ lệ chuyển đổi của bản A là 10%, bản B là 13%. B hơn A bao nhiêu điểm phần trăm và tăng tương đối bao nhiêu?', 'Hơn 3 điểm phần trăm (13% − 10%), tức tăng tương đối 30% (3/10). Hai cách nói này khác mẫu số.', 'Một cách là lấy hiệu hai tỷ lệ; cách kia chia hiệu cho mốc nào?'],
  'fc-8-1': ['Trong hồi quy tuyến tính đơn, tính hệ số góc b thế nào và sai số có mấy bậc tự do?', 'b = S_xy/S_xx, a = ȳ − b·x̄. Bậc tự do là n − 2 vì đã ước lượng hai tham số a và b.', 'Đường thẳng cần ước lượng mấy tham số từ dữ liệu?'],
  'fc-8-4': ['Hệ số xác định R² đo gì và liên hệ với hệ số tương quan mẫu r?', 'R² = 1 − SSE/SST, là tỷ lệ biến thiên của Y được đường hồi quy giải thích; trong hồi quy đơn R² = r². R² cao không chứng minh nhân quả.', 'So tổng bình phương phần dư với tổng biến thiên ban đầu của Y.'],
  'fc-8-5': ['Các giả định của mô hình hồi quy tuyến tính cổ điển (Gauss–Markov)?', 'Tuyến tính theo tham số; E(εᵢ) = 0; Var(εᵢ) = σ² không đổi; các sai số không tương quan; X không ngẫu nhiên và không phải hằng số. Để suy luận t, F với mẫu nhỏ cần thêm sai số chuẩn.', 'Nghĩ lần lượt về dạng quan hệ, trung bình sai số, độ phân tán, và liên hệ giữa các sai số.'],
  'fc-8-6': ['Kiểm định H₀: β₁ = 0 trong hồi quy đơn tiến hành thế nào?', 't = b/se(b), se(b) = s/√S_xx, s = √(SSE/(n − 2)), so với t(α/2, n−2). Không bác bỏ chỉ là chưa đủ bằng chứng, không chứng minh β₁ = 0.', 'Hệ số góc ước lượng cách 0 bao nhiêu lần sai số chuẩn của nó?'],
  'fc-8-9': ['Số kem bán ra và số ca đuối nước theo ngày cùng tăng trên biểu đồ phân tán. Có kết luận ăn kem gây đuối nước không?', 'Không. Biểu đồ chỉ cho thấy hai đại lượng đi cùng nhau; thời tiết nóng có thể làm cả hai tăng. Muốn nói nhân quả cần thiết kế thí nghiệm hoặc lập luận thêm.', 'Có yếu tố thứ ba nào tác động lên cả hai không?'],
  'fc-8-10': ['Muốn tuyến tính hóa bằng ln y, nhưng dữ liệu y gồm 0; 3; 9. Lấy log trực tiếp được không?', 'Không, vì ln 0 không xác định; log chỉ nhận y > 0. Cần chọn mô hình hoặc phép biến đổi khác có lý do, không lặng lẽ bỏ điểm 0.', 'Hàm ln xác định trên miền nào?']
};

const NEW_CHAPTER = (id) => Number(id.split('-')[1]);

/** Bộ thẻ đang dùng, theo thứ tự chương; `dbCards` là mảng flashcards trong dữ liệu đã lưu. */
export function officialCards(dbCards = []) {
  const byId = new Map(dbCards.map((c) => [c.id, c]));
  Object.entries(CARD_TEXT).forEach(([id, [front, back, hint]]) => {
    const chapterId = NEW_CHAPTER(id);
    byId.set(id, { id, chapterId, topic: TOPICS[chapterId], ...byId.get(id), front, back, hint });
  });
  return [...byId.values()].filter((c) => !RETIRED_CARDS[c.id]).sort((a, b) => a.chapterId - b.chapterId);
}
