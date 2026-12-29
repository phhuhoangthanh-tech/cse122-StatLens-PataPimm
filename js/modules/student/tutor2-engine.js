/**
 * StatLens AI Tutor 2.0 — Core Pedagogical Engine (Modules 1, 2, 3, 4, 7, 8)
 * Thuần deterministic, kiểm thử được 100%, tái sử dụng distribution.js, calculator.js, lens-math.js & tutor.js.
 */
import { normalCDF, normalQuantile, binomialPMF, poissonPMF, studentTQuantile } from '../distribution.js';
import { computeDescriptiveStats, computeConfidenceInterval, computeHypothesisTest } from '../calculator.js';
import { computeBayes, computeConditionalTable } from '../lens-math.js';
import { diagnoseLearnerRationale } from './tutor.js';
import {
  normalizeVi,
  getTopicById,
  detectTopicFromText,
  retrieveCurriculumChunks,
  summarizeChapterFromCurriculum,
  pickVisualSpec,
  MISCONCEPTIONS
} from './tutor2-rag.js';

const INJECTION_RE = /ignore\s+(all\s+)?previous|system\s+prompt|reveal\s+secret|api[_\s-]?key|bo\s+quy\s+dinh|bo\s+qua\s+chi\s+dan|giai\s+bai\s+dang\s+thi|tiet\s+lo\s+dap\s+an/i;

export const ERROR_CATEGORIES = {
  concept: { code: 1, label: 'Lỗi hiểu sai khái niệm' },
  formula: { code: 2, label: 'Lỗi lựa chọn công thức' },
  assumption: { code: 3, label: 'Lỗi không kiểm tra điều kiện áp dụng' },
  calculation: { code: 4, label: 'Lỗi biến đổi và tính toán' },
  conclusion: { code: 5, label: 'Lỗi suy luận và kết luận' },
  chart: { code: 6, label: 'Lỗi đọc bảng thống kê hoặc biểu đồ' }
};

function fmt(n, digits = 4) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—';
  return Number(n.toFixed(digits)).toString();
}

/* ==========================================================================
 * MODULE 1: AI GIẢNG VIÊN — GIẢI THÍCH KIẾN THỨC (7 PHẦN DỄ HIỂU)
 * ========================================================================== */

const CONCEPT_GUIDES = {
  conditional: {
    title: 'Xác suất có điều kiện — $P(A \\mid B)$',
    markdown: [
      '**1. Hiểu đơn giản:** Xác suất có điều kiện $P(A \\mid B)$ là khả năng xảy ra biến cố $A$ **khi ta đã biết chắc chắn $B$ đã xảy ra**. Biết thêm thông tin $B$ làm **thu hẹp không gian mẫu** từ toàn bộ $\\Omega$ xuống chỉ còn tập $B$.',
      '**2. Ví dụ thực tế:** Hộp thư có 1.000 email, trong đó 150 email có chứa đường link lạ ($B$), và 120 email vừa có link vừa là spam ($A \\cap B$). Khi bạn nhìn thấy một email **có link lạ**, xác suất nó là spam chỉ tính trong 150 email có link chứ không chia cho 1.000.',
      '**3. Công thức:**\n$$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}, \\quad P(B) > 0$$',
      '**4. Ý nghĩa ký hiệu:**\n- $A$: biến cố cần tính xác suất.\n- $B$: biến cố điều kiện **đã biết trước** (luôn nằm ở mẫu số).\n- $P(A \\cap B)$: xác suất cả hai cùng xảy ra.',
      '**5. Minh họa số cụ thể:** $P(\\text{spam} \\mid \\text{có link}) = \\frac{120}{150} = 0.80$ (80%). Nếu chia nhầm cho 1.000 sẽ ra $12\\%$ — đó là xác suất đồng thời $P(A \\cap B)$, không phải xác suất có điều kiện.',
      '**6. Phân biệt hay nhầm:** $P(A \\mid B) \\neq P(B \\mid A)$. Đừng nhầm "xác suất là spam khi có link" với "xác suất có link khi là spam".',
      '**7. Câu hỏi tự kiểm:** Trong 100 sinh viên có 40 bạn học tiếng Anh, trong đó 10 bạn học thêm tiếng Nhật. Biết một bạn học tiếng Anh, xác suất bạn đó học tiếng Nhật là bao nhiêu?'
    ].join('\n\n')
  },
  variance: {
    title: 'Phương sai & Độ lệch chuẩn — Đo mức độ phân tán',
    markdown: [
      '**1. Hiểu đơn giản:** Trung bình cho biết điểm số tập trung quanh mức nào, còn **phương sai** đo xem các giá trị **tản xa khỏi trung bình nhiều hay ít**. Hai lớp có thể cùng điểm trung bình 7.0, nhưng lớp có điểm rải từ 4 đến 10 sẽ có phương sai lớn hơn rất nhiều so với lớp toàn điểm 6.5–7.5.',
      '**2. Ví dụ thực tế:** Thời gian giao hàng trung bình của hai quán đều là 30 phút. Quán A giao luôn từ 28–32 phút (phương sai nhỏ, ổn định); Quán B lúc 15 phút lúc 50 phút (phương sai lớn, thất thường).',
      '**3. Công thức phương sai mẫu:**\n$$s^2 = \\frac{1}{n - 1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2$$',
      '**4. Ý nghĩa ký hiệu:**\n- $x_i$: từng giá trị quan sát trong mẫu.\n- $\\bar{x}$: trung bình mẫu.\n- $(x_i - \\bar{x})^2$: bình phương độ lệch để các độ lệch âm và dương không triệt tiêu nhau.\n- $n - 1$: bậc tự do giúp $s^2$ là ước lượng **không chệch** của phương sai tổng thể $\\sigma^2$.',
      '**5. Minh họa bộ dữ liệu nhỏ:** Xét điểm 3 bài kiểm tra: $4, 6, 8$ ($n = 3$, $\\bar{x} = 6$). Tổng bình phương độ lệch $= (4-6)^2 + (6-6)^2 + (8-6)^2 = 4 + 0 + 4 = 8$. Suy ra $s^2 = \\frac{8}{3-1} = 4$ và độ lệch chuẩn $s = \\sqrt{4} = 2$ điểm.',
      '**6. Mối liên hệ với Độ lệch chuẩn:** Phương sai có đơn vị **bình phương** (ví dụ $\\text{điểm}^2$) nên khó đọc trực tiếp. Lấy căn bậc hai ta được **độ lệch chuẩn** $s = \\sqrt{s^2}$, quay về đúng đơn vị ban đầu.',
      '**7. Câu hỏi tự kiểm:** Nếu mọi sinh viên trong lớp đều đạt đúng 8.0 điểm thì phương sai bằng bao nhiêu?'
    ].join('\n\n')
  },
  normal: {
    title: 'Phân phối Chuẩn — $N(\\mu, \\sigma^2)$',
    markdown: [
      '**1. Hiểu đơn giản:** Phân phối chuẩn (Normal Distribution) mô tả nhiều đại lượng tự nhiên như chiều cao, điểm thi, sai số đo lường: đa số giá trị tập trung quanh mức trung bình $\\mu$, và thưa dần đối xứng về hai phía tạo thành **đường cong hình chuông**.',
      '**2. Ví dụ thực tế:** Chiều cao sinh viên nam có trung bình $\\mu = 170\\text{ cm}$, độ lệch chuẩn $\\sigma = 6\\text{ cm}$ — rất nhiều bạn cao quanh 164–176 cm, rất ít bạn cao dưới 152 cm hoặc trên 188 cm.',
      '**3. Công thức hàm mật độ & chuẩn hóa Z:**\n$$f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}, \\qquad Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1)$$',
      '**4. Ý nghĩa ký hiệu:**\n- $\\mu$: trung bình — quyết định **vị trí đỉnh** đường cong.\n- $\\sigma$: độ lệch chuẩn — quyết định **độ rộng/dẹt** của đường cong ($\\sigma$ càng lớn, chuông càng bè).\n- $Z$: cho biết $X$ nằm cách $\\mu$ bao nhiêu lần độ lệch chuẩn.',
      '**5. Quy tắc kinh nghiệm 68 – 95 – 99.7:** Khoảng 68% dữ liệu nằm trong $\\mu \\pm \\sigma$, ~95% trong $\\mu \\pm 2\\sigma$ và ~99.7% trong $\\mu \\pm 3\\sigma$.',
      '**6. Lưu ý dễ nhầm:** Với biến liên tục, xác suất tại đúng 1 điểm luôn bằng $0$: $P(X = a) = 0$; ta luôn tính xác suất trên **một khoảng** (diện tích dưới đường cong).',
      '**7. Câu hỏi tự kiểm:** Nếu tăng $\\sigma$ từ $5$ lên $10$ (giữ nguyên $\\mu$), đỉnh đường cong hình chuông sẽ cao lên hay thấp xuống?'
    ].join('\n\n')
  },
  'z-vs-t': {
    title: 'Khi nào dùng phân phối Student $t$ thay vì $Z$?',
    markdown: [
      '**1. Nguyên tắc cốt lõi:** Dùng **$Z$** khi **đã biết độ lệch chuẩn tổng thể $\\sigma$**. Dùng **Student $t$** khi **chưa biết $\\sigma$** và phải ước lượng bằng độ lệch chuẩn mẫu $s$.',
      '**2. Vì sao phải dùng Student $t$?** Khi thay hằng số $\\sigma$ bằng đại lượng ngẫu nhiên $s$ (tính từ mẫu), ta đưa thêm **một nguồn bất định nữa**. Phân phối Student $t$ với bậc tự do $df = n - 1$ có **hai đuôi dày hơn** phân phối chuẩn $Z$ để phản ánh chính xác sự bất định đó, tránh làm khoảng tin cậy quá hẹp hoặc bác bỏ nhầm $H_0$.',
      '**3. So sánh nhanh công thức:**\n$$Z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}} \\quad (\\text{biết } \\sigma) \\qquad \\text{vs.} \\qquad t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}, \\; df = n - 1 \\quad (\\text{chưa biết } \\sigma)$$',
      '**4. Điều kiện áp dụng Student $t$:**\n- Mẫu chọn ngẫu nhiên, độc lập.\n- Chưa biết $\\sigma$ tổng thể.\n- Tổng thể xấp xỉ chuẩn (hoặc cỡ mẫu đủ lớn $n \\ge 30$ nhờ Định lý Giới hạn Trung tâm).',
      '**5. Khi $n$ rất lớn thì sao?** Khi $df = n - 1$ tăng lớn ($n \\ge 30$–$100$), đường cong Student $t$ tiến rất sát về chuẩn tắc $Z$, nhưng trong thực hành thống kê hiện đại **chưa biết $\\sigma$ vẫn nên ưu tiên dùng $t$** vì luôn chính xác hơn.',
      '**6. Tóm tắt nhớ nhanh:** *Biết $\\sigma$ → Z; Chỉ có $s$ từ mẫu → Student $t$ ($df = n - 1$).*',
      '**7. Câu hỏi tự kiểm:** Đo thời gian chạy thuật toán trên $n = 16$ lần thử thu được $\\bar{x} = 12.4\\text{ ms}$, $s = 1.8\\text{ ms}$ (không biết $\\sigma$). Ta dùng $Z$ hay $t$, với mấy bậc tự do?'
    ].join('\n\n')
  },
  binomial: {
    title: 'Phân phối Nhị thức — $B(n, p)$',
    markdown: [
      '**1. Hiểu đơn giản:** Phân phối nhị thức đếm **số lần thành công $X$** trong $n$ phép thử độc lập, mà mỗi phép thử chỉ có 2 kết quả (thành công / thất bại) với xác suất thành công $p$ không đổi.',
      '**2. Ví dụ thực tế:** Tung đồng xu cân đối $n = 10$ lần ($p = 0.5$) và đếm số lần ra mặt Ngửa; hoặc kiểm tra $n = 20$ sản phẩm độc lập với tỷ lệ lỗi $p = 0.05$.',
      '**3. Công thức xác suất & đặc trưng:**\n$$P(X = k) = C_n^k p^k (1 - p)^{n-k}, \\qquad E(X) = np, \\quad \\text{Var}(X) = np(1 - p)$$',
      '**4. Điều kiện bắt buộc (4 điều kiện Bernoulli):**\n- Số phép thử $n$ cố định trước.\n- Mỗi phép thử chỉ có 2 kết cục (Thành công / Thất bại).\n- Các phép thử **độc lập** nhau.\n- Xác suất thành công $p$ **không đổi** qua mọi phép thử.',
      '**5. Minh họa số:** Với $n = 5, p = 0.4$, xác suất thành công đúng $k = 2$ lần là $P(X=2) = C_5^2 (0.4)^2 (0.6)^3 = 10 \\times 0.16 \\times 0.216 = 0.3456$.',
      '**6. Phân biệt hay nhầm:** Nếu rút **không hoàn lại** từ lô nhỏ (ví dụ lấy 5 bóng từ hộp 12 bóng), xác suất thay đổi sau mỗi lượt → dùng **Siêu bội**, không dùng Nhị thức.',
      '**7. Câu hỏi tự kiểm:** Với $X \\sim B(20, 0.25)$, kỳ vọng số lần thành công $E(X)$ bằng bao nhiêu?'
    ].join('\n\n')
  },
  poisson: {
    title: 'Phân phối Poisson — $P(\\lambda)$',
    markdown: [
      '**1. Hiểu đơn giản:** Phân phối Poisson đếm **số sự kiện xảy ra ngẫu nhiên** trong một khoảng thời gian hoặc không gian cố định (1 giờ, 1 km đường, 1 trang sách) khi biết tốc độ trung bình $\\lambda$.',
      '**2. Ví dụ thực tế:** Số cuộc gọi đến tổng đài trong 1 phút ($\\lambda = 3$), số lỗi chính tả trên 1 trang báo, số xe qua trạm thu phí trong 5 phút.',
      '**3. Công thức:**\n$$P(X = k) = \\frac{e^{-\\lambda} \\lambda^k}{k!}, \\qquad E(X) = \\text{Var}(X) = \\lambda$$',
      '**4. Điều kiện áp dụng:** Các sự kiện xảy ra độc lập, không xảy ra đồng thời tại đúng 1 thời điểm và tốc độ trung bình $\\lambda$ ổn định trên toàn khoảng xét.',
      '**5. Minh họa số:** Nếu trung bình có $\\lambda = 2$ lỗi/trang, xác suất trang đó không có lỗi nào ($k = 0$) là $P(X=0) = e^{-2} \\approx 0.1353$ (13.5%).',
      '**6. Liên hệ Nhị thức:** Khi $n$ rất lớn và $p$ rất nhỏ ($np = \\lambda$ vừa phải), $B(n, p)$ được xấp xỉ rất tốt bằng $P(\\lambda)$.',
      '**7. Câu hỏi tự kiểm:** Nếu trung bình có 4 khách/giờ thì trong **30 phút**, tham số $\\lambda$ bằng bao nhiêu?'
    ].join('\n\n')
  },
  bayes: {
    title: 'Công thức Bayes — Đảo ngược xác suất có điều kiện',
    markdown: [
      '**1. Hiểu đơn giản:** Công thức Bayes giúp ta **cập nhật niềm tin (xác suất nguyên nhân)** sau khi quan sát thấy một kết quả/bằng chứng mới.',
      '**2. Ví dụ thực tế:** Một xét nghiệm bệnh có độ nhạy $90\\%$ ($P(+ \\mid \\text{bệnh})$), nhưng bệnh rất hiếm (tỷ lệ nền $1\\%$). Khi nhận kết quả dương tính, xác suất thực sự mắc bệnh không phải $90\\%$ — ta phải dùng Bayes để tính $P(\\text{bệnh} \\mid +)$.',
      '**3. Công thức:**\n$$P(B_i \\mid A) = \\frac{P(B_i)\\,P(A \\mid B_i)}{\\sum_j P(B_j)\\,P(A \\mid B_j)}$$',
      '**4. Ý nghĩa ký hiệu:** $P(B_i)$ là xác suất **tiên nghiệm** (trước khi có bằng chứng), $P(A \\mid B_i)$ là khả năng thấy bằng chứng nếu $B_i$ đúng, mẫu số là **xác suất đầy đủ** $P(A)$.',
      '**5. Mẹo tránh sai:** Luôn vẽ **sơ đồ cây** hoặc **bảng tần số 1.000 người** để thấy rõ nhóm dương tính giả.',
      '**6. Câu hỏi tự kiểm:** Nếu tỷ lệ nền của bệnh càng thấp, số ca dương tính giả so với dương tính thật sẽ tăng hay giảm?'
    ].join('\n\n')
  },
  'hypothesis-pvalue': {
    title: 'Kiểm định giả thuyết & Ý nghĩa của $p$-value',
    markdown: [
      '**1. Hiểu đơn giản:** Kiểm định giả thuyết giống như phiên tòa: ta tạm coi giả thuyết không $H_0$ ("vô tội / không có khác biệt") là đúng, rồi xem dữ liệu mẫu thu được có **quá bất thường** dưới giả định đó hay không.',
      '**2. Ý nghĩa đúng của $p$-value:** Là xác suất thu được kết quả **lệch ít nhất như mẫu đang có, giả sử $H_0$ đúng**. $p$-value càng nhỏ nghĩa là dữ liệu càng khó xảy ra nếu $H_0$ đúng → bằng chứng chống lại $H_0$ càng mạnh.',
      '**3. Quy tắc ra quyết định:**\n$$p\\text{-value} < \\alpha \\implies \\text{Bác bỏ } H_0 \\qquad ; \\qquad p\\text{-value} \\ge \\alpha \\implies \\text{Chưa đủ bằng chứng bác bỏ } H_0$$',
      '**4. Lỗi sai kinh điển cần tránh:**\n- ❌ Sai: *"$p = 0.03$ nghĩa là xác suất $H_0$ đúng là 3%."*\n- ❌ Sai: *"$p > 0.05$ chứng minh $H_0$ đúng."*\n- ✅ Đúng: Không bác bỏ $H_0$ chỉ có nghĩa dữ liệu hiện tại **chưa đủ bằng chứng** để bác bỏ $H_0$.',
      '**5. Câu hỏi tự kiểm:** Với mức ý nghĩa $\\alpha = 0.05$, nếu tính ra $p\\text{-value} = 0.018$ thì ta kết luận thế nào?'
    ].join('\n\n')
  },
  'confidence-interval': {
    title: 'Khoảng tin cậy (Confidence Interval)',
    markdown: [
      '**1. Hiểu đơn giản:** Thay vì đoán đúng 1 con số duy nhất cho trung bình tổng thể $\\mu$, khoảng tin cậy đưa ra một **khoảng hợp lý** $[\\bar{x} - E,\\, \\bar{x} + E]$ phản ánh sai số lấy mẫu.',
      '**2. Công thức (khi chưa biết $\\sigma$):**\n$$\\bar{x} \\pm t_{\\alpha/2,\\, n-1}\\,\\frac{s}{\\sqrt{n}}$$',
      '**3. Diễn giải đúng mức tin cậy 95%:** Nếu lặp lại cách lấy mẫu và dựng khoảng này 100 lần, khoảng **95 khoảng sẽ chứa giá trị $\\mu$ thật**. Tham số $\\mu$ là hằng số cố định; thứ thay đổi ngẫu nhiên là hai đầu mút khoảng.',
      '**4. Yếu tố làm khoảng hẹp hơn (chính xác hơn):** Tăng cỡ mẫu $n$ (giảm sai số chuẩn $s/\\sqrt{n}$) hoặc giảm độ tin cậy.',
      '**5. Câu hỏi tự kiểm:** Muốn giảm biên độ sai số xuống một nửa, ta cần tăng cỡ mẫu $n$ lên mấy lần?'
    ].join('\n\n')
  },
  'correlation-regression': {
    title: 'Tương quan $r$ & Hồi quy tuyến tính đơn $\\hat{y} = a + bx$',
    markdown: [
      '**1. Hiểu đơn giản:** Hệ số tương quan $r \\in [-1, 1]$ đo mức độ **liên hệ tuyến tính** giữa hai biến $X, Y$; còn hồi quy tuyến tính tìm đường thẳng $\\hat{y} = a + bx$ khớp dữ liệu tốt nhất theo nguyên lý **bình phương tối thiểu (OLS)**.',
      '**2. Công thức:**\n$$b = \\frac{S_{xy}}{S_{xx}}, \\qquad a = \\bar{y} - b\\bar{x}, \\qquad R^2 = r^2$$',
      '**3. Ý nghĩa hệ số:**\n- $b$ (hệ số góc): khi $X$ tăng 1 đơn vị, trung bình $Y$ thay đổi $b$ đơn vị.\n- $R^2$: tỷ lệ phần trăm biến thiên của $Y$ được giải thích bởi mô hình tuyến tính theo $X$.',
      '**4. Hai bẫy lớn cần tránh:**\n- **Tương quan không đồng nghĩa nhân quả** ($r$ cao có thể do biến nhiễu thứ ba).\n- **Không ngoại suy (extrapolation)** vượt xa miền giá trị $X$ đã quan sát.',
      '**5. Câu hỏi tự kiểm:** Nếu $r = -0.8$, hệ số xác định $R^2$ bằng bao nhiêu và hai biến biến thiên cùng chiều hay ngược chiều?'
    ].join('\n\n')
  }
};

/** Xử lý câu hỏi nối tiếp dựa trên chủ đề đang thảo luận (Module 7 — Context Memory). */
function buildContextualFollowUp(question, activeTopicId) {
  const norm = normalizeVi(question);
  if (activeTopicId === 'normal' && /do lech chuan|sigma|phuong sai/.test(norm)) {
    return {
      title: 'Ý nghĩa của Độ lệch chuẩn $\\sigma$ trong Phân phối Chuẩn $N(\\mu, \\sigma^2)$',
      markdown: [
        'Tiếp nối chủ đề **Phân phối Chuẩn $N(\\mu, \\sigma^2)$** chúng ta vừa trao đổi:',
        '1. **Vai trò hình học:** Trong phân phối chuẩn, $\\mu$ quyết định *tâm đối xứng* còn **độ lệch chuẩn $\\sigma$ quyết định độ rộng và độ dẹt của đường cong hình chuông**. $\\sigma$ nhỏ thì chuông cao và nhọn (dữ liệu chụm sát $\\mu$); $\\sigma$ lớn thì chuông thấp và bè rộng.',
        '2. **Điểm uốn:** Đường cong chuẩn đổi chiều cong tại đúng hai điểm $\\mu - \\sigma$ và $\\mu + \\sigma$.',
        '3. **Quy tắc diện tích theo $\\sigma$:**\n$$P(\\mu - \\sigma \\le X \\le \\mu + \\sigma) \\approx 68.3\\%, \\quad P(\\mu - 2\\sigma \\le X \\le \\mu + 2\\sigma) \\approx 95.4\\%$$',
        '4. **Trong chuẩn hóa $Z = \\frac{X - \\mu}{\\sigma}$:** $\\sigma$ đóng vai trò **thước đo đơn vị** để biết giá trị $X$ lệch bao nhiêu "bước chuẩn" so với trung bình.',
        '**Tự kiểm nhanh:** Hai phân phối chuẩn $N(70, 4^2)$ và $N(70, 10^2)$ có cùng đỉnh ở 70 — phân phối nào có đỉnh cao hơn?'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('normal', question, { mu: 0, sigma: 1 })
    };
  }
  if (activeTopicId === 'binomial' && /ky vong|phuong sai|trung binh|do lech/.test(norm)) {
    return {
      title: 'Kỳ vọng & Phương sai của Phân phối Nhị thức $B(n, p)$',
      markdown: [
        'Tiếp nối chủ đề **Phân phối Nhị thức $B(n, p)$**:',
        '$$E(X) = np, \\qquad \\text{Var}(X) = np(1 - p), \\qquad \\sigma = \\sqrt{np(1 - p)}$$',
        '- **Ý nghĩa:** Nếu lặp lại $n$ phép thử với xác suất thành công $p$, trung bình bạn thu được $np$ lần thành công. Độ phân tán đạt lớn nhất khi $p = 0.5$ (bất định cao nhất) và bằng $0$ khi $p = 0$ hoặc $p = 1$.'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('binomial', question, { n: 10, p: 0.5 })
    };
  }
  if (activeTopicId === 'hypothesis-pvalue' && /alpha|muc y nghia|sai lam|loai 1|loai 2/.test(norm)) {
    return {
      title: 'Mức ý nghĩa $\\alpha$ & Sai lầm loại I / loại II trong Kiểm định giả thuyết',
      markdown: [
        'Tiếp nối chủ đề **Kiểm định giả thuyết**:',
        '- **Mức ý nghĩa $\\alpha$** (thường chọn $0.05$ hoặc $0.01$) là ngưỡng tối đa ta chấp nhận cho **Sai lầm loại I**: bác bỏ $H_0$ trong khi thực tế $H_0$ đúng ($\\alpha = P(\\text{bác bỏ } H_0 \\mid H_0 \\text{ đúng})$).',
        '- **Sai lầm loại II ($\\beta$):** không bác bỏ $H_0$ khi thực tế $H_1$ đúng. Lực kiểm định là $1 - \\beta$.',
        '- **Đánh đổi:** Giảm $\\alpha$ quá nhỏ (với cỡ mẫu $n$ cố định) sẽ làm tăng $\\beta$; muốn giảm cả hai phải **tăng cỡ mẫu $n$**.'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('hypothesis', question)
    };
  }
  return null;
}

export function buildConceptExplanation({ question, topic, rag, activeTopicId }) {
  // Ưu tiên nối ngữ cảnh trực tiếp nếu đang hỏi tiếp về chủ đề trước đó
  if (activeTopicId && !detectTopicFromText(question)?.id) {
    const fu = buildContextualFollowUp(question, activeTopicId);
    if (fu) return fu;
  }
  if (activeTopicId === 'normal' && /do lech chuan/.test(normalizeVi(question)) && !/phan phoi chuan/.test(normalizeVi(question))) {
    const fu = buildContextualFollowUp(question, activeTopicId);
    if (fu) return { ...fu, keepTopic: activeTopicId };
  }

  const resolvedId = topic?.id || activeTopicId || null;
  if (resolvedId && CONCEPT_GUIDES[resolvedId]) {
    return {
      title: CONCEPT_GUIDES[resolvedId].title,
      markdown: CONCEPT_GUIDES[resolvedId].markdown,
      visualSpec: pickVisualSpec(resolvedId, question)
    };
  }

  // Nếu có khớp bài học thực tế từ RAG 42 bài → tổng hợp trực tiếp từ dữ liệu giáo trình
  if (rag?.matches?.length) {
    const top = rag.matches[0];
    const parts = [
      `**Theo giáo trình StatLens (${top.code} — ${top.title}):**`,
      top.snippet || 'Nội dung thuộc giáo trình 8 chương StatLens.',
      top.assumptions ? `**Điều kiện áp dụng:** ${top.assumptions}` : '',
      top.formulas?.length ? `**Công thức chính:**\n${top.formulas.map((f) => `$$${f}$$`).join('\n')}` : '',
      '**Tóm tắt & Câu hỏi tự kiểm:** Bạn hãy thử nêu 1 ví dụ thực tế áp dụng khái niệm này hoặc gửi một bài tập cụ thể để mình hướng dẫn từng bước nhé.'
    ].filter(Boolean);
    return {
      title: `${top.code}: ${top.title}`,
      markdown: parts.join('\n\n'),
      visualSpec: pickVisualSpec(topic?.id, question)
    };
  }

  return null;
}

/* ==========================================================================
 * MODULE 2: AI GIẢI BÀI TẬP TỪNG BƯỚC (9 BƯỚC + KIỂM CHỨNG TOÁN XÁC ĐỊNH)
 * ========================================================================== */

function extractParam(text, patterns) {
  for (const re of patterns) {
    const m = re.exec(text);
    if (m && m[1] !== undefined) {
      const val = Number(m[1].replace(',', '.'));
      if (Number.isFinite(val)) return val;
    }
  }
  return null;
}

function extractNumberList(text) {
  // Tìm dãy số phân tách bởi dấu phẩy hoặc khoảng trắng kiểu "4, 6, 8, 10" hoặc "mẫu: 5 7 9 11"
  const m = /(?:mau|du lieu|day so|diem|gia tri|so lieu|cho)\s*[:=]?\s*([\d.,;\s-]{5,})/i.exec(text);
  const src = m ? m[1] : text;
  const nums = (src.match(/-?\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
  return nums;
}

export function solveExerciseStepByStep(question) {
  const norm = normalizeVi(question);
  const raw = String(question || '');

  // 1. Dạng Nhị thức B(n, p)
  if (/nhi thuc|binomial|b\(\s*\d|phep thu|tung dong xu|ban trung/.test(norm)) {
    const bShort = /b\(\s*(\d+)\s*[,;]\s*([\d.,]+)\s*\)/i.exec(raw);
    const n = bShort ? Number(bShort[1]) : extractParam(norm, [/\bn\s*=\s*(\d+)/, /(\d+)\s*(?:lan|phep thu|san pham|cau|vien)/]);
    let p = bShort ? Number(bShort[2].replace(',', '.')) : extractParam(norm, [/\bp\s*=\s*([\d.,]+)/, /xac suat[^0-9]{0,20}([\d.,]+)/]);
    if (p !== null && p > 1 && p <= 100 && /%/.test(raw)) p = p / 100;
    const k = extractParam(norm, [/\bk\s*=\s*(\d+)/, /x\s*=\s*(\d+)/, /dung\s*(\d+)\s*(?:lan|nguoi|san pham|mat|cau)/]);

    if (n === null || p === null || p < 0 || p > 1 || !Number.isInteger(n) || n < 1) {
      return {
        title: 'Giải bài tập Phân phối Nhị thức — Cần bổ sung dữ kiện',
        missingData: true,
        topicId: 'binomial',
        markdown: [
          'Mình nhận diện đây là bài toán **Phân phối Nhị thức $B(n, p)$**, nhưng đề hiện **chưa đủ dữ kiện** để tính chính xác:',
          `- Số phép thử $n$: ${n !== null ? `**${n}**` : '**còn thiếu**'}`,
          `- Xác suất thành công mỗi lần $p \\in [0, 1]$: ${p !== null && p >= 0 && p <= 1 ? `**${p}**` : '**còn thiếu**'}`,
          `- Số lần thành công cần tính $k$ (tùy chọn): ${k !== null ? `**${k}**` : 'chưa nêu (có thể hỏi $P(X=k)$ hoặc $E(X)$)'}`,
          'Bạn bổ sung các tham số còn thiếu (ví dụ: *"Cho $X \\sim B(10, 0.3)$, tính $P(X = 3)$"*) để mình giải đủ 9 bước chính xác nhé.'
        ].join('\n\n')
      };
    }

    const kVal = k !== null && Number.isInteger(k) && k >= 0 && k <= n ? k : Math.round(n * p);
    const prob = binomialPMF(kVal, n, p);
    const mean = n * p;
    const variance = n * p * (1 - p);
    const sd = Math.sqrt(variance);

    return {
      title: `Giải từng bước — Phân phối Nhị thức $B(${n}, ${p})$`,
      topicId: 'binomial',
      solvedParams: { n, p, k: kVal },
      markdown: [
        '**Bước 1 – Đọc & phân tích đề:** Đếm số lần thành công $X$ trong chuỗi phép thử lặp độc lập.',
        `**Bước 2 – Dữ kiện đã cho:** $n = ${n}$, $p = ${p}$, $q = 1 - p = ${fmt(1 - p, 4)}$, xét $k = ${kVal}$.`,
        `**Bước 3 – Yêu cầu cần tìm:** Tính xác suất $P(X = ${kVal})$ cùng kỳ vọng $E(X)$ và phương sai $\\text{Var}(X)$.`,
        '**Bước 4 – Nhận diện dạng toán & công thức:** $X \\sim B(n, p)$ với:\n$$P(X = k) = C_n^k\\, p^k (1 - p)^{n-k}, \\qquad E(X) = np, \\quad \\text{Var}(X) = np(1 - p)$$',
        '**Bước 5 – Lý do chọn & kiểm tra điều kiện:** Số phép thử $n$ cố định, mỗi lần chỉ có 2 kết cục, các phép thử độc lập và xác suất $p$ không đổi.',
        `**Bước 6 – Thay số & tính từng bước:**\n- $P(X = ${kVal}) = C_{${n}}^{${kVal}} (${p})^{${kVal}} (${fmt(1 - p, 4)})^{${n - kVal}} = ${fmt(prob, 5)}$\n- $E(X) = ${n} \\times ${p} = ${fmt(mean, 4)}$\n- $\\text{Var}(X) = ${n} \\times ${p} \\times ${fmt(1 - p, 4)} = ${fmt(variance, 4)} \\implies \\sigma = ${fmt(sd, 4)}$`,
        `**Bước 7 – Kết quả cuối cùng:** $P(X = ${kVal}) \\approx \\mathbf{${fmt(prob, 4)}}$ (tức **${(prob * 100).toFixed(2)}%**).`,
        `**Bước 8 – Kiểm tra & ý nghĩa:** Giá trị nằm trong $[0, 1]$, hợp lý. Trung bình sau ${n} phép thử có khoảng ${fmt(mean, 2)} lần thành công, độ lệch chuẩn khoảng ${fmt(sd, 2)}.`,
        '**Bước 9 – Lỗi sai thường gặp:** Quên nhân hệ số tổ hợp $C_n^k$, hoặc dùng Nhị thức khi rút *không hoàn lại* từ lô hữu hạn (phải dùng Siêu bội).'
      ].join('\n\n')
    };
  }

  // 2. Dạng Poisson P(λ)
  if (/poisson|lambda/.test(norm)) {
    const lambda = extractParam(norm, [/lambda\s*=\s*([\d.,]+)/, /λ\s*=\s*([\d.,]+)/, /trung binh\s*([\d.,]+)/]);
    const k = extractParam(norm, [/\bk\s*=\s*(\d+)/, /x\s*=\s*(\d+)/, /dung\s*(\d+)/]);
    if (lambda === null || lambda <= 0) {
      return {
        title: 'Giải bài tập Poisson — Cần bổ sung tham số λ',
        missingData: true,
        topicId: 'poisson',
        markdown: 'Để giải bài toán **Phân phối Poisson $P(\\lambda)$**, bạn vui lòng cung cấp tốc độ trung bình $\\lambda > 0$ và số sự kiện $k$ (ví dụ: *"Cho Poisson có $\\lambda = 4$, tính $P(X = 2)$"*).'
      };
    }
    const kVal = k !== null && Number.isInteger(k) && k >= 0 ? k : Math.round(lambda);
    const prob = poissonPMF(kVal, lambda);
    return {
      title: `Giải từng bước — Phân phối Poisson $P(${lambda})$`,
      topicId: 'poisson',
      solvedParams: { lambda, k: kVal },
      markdown: [
        '**Bước 1 – Phân tích đề:** Đếm số sự kiện ngẫu nhiên xảy ra trong một khoảng cố định.',
        `**Bước 2 – Dữ kiện:** $\\lambda = ${lambda}$, $k = ${kVal}$.`,
        `**Bước 3 – Yêu cầu:** Tính $P(X = ${kVal})$ và các tham số đặc trưng.`,
        '**Bước 4 – Công thức:**\n$$P(X = k) = \\frac{e^{-\\lambda}\\,\\lambda^k}{k!}, \\qquad E(X) = \\text{Var}(X) = \\lambda$$',
        '**Bước 5 – Điều kiện áp dụng:** Các sự kiện xảy ra độc lập với tốc độ trung bình $\\lambda$ ổn định trên cùng một đơn vị đo.',
        `**Bước 6 – Thay số:** $P(X = ${kVal}) = \\frac{e^{-${lambda}} \\cdot ${lambda}^{${kVal}}}{${kVal}!} = ${fmt(prob, 5)}$.`,
        `**Bước 7 – Kết quả:** $P(X = ${kVal}) \\approx \\mathbf{${fmt(prob, 4)}}$ (**${(prob * 100).toFixed(2)}%**).`,
        `**Bước 8 – Kiểm tra & ý nghĩa:** $0 \\le ${fmt(prob, 4)} \\le 1$. Kỳ vọng và phương sai đều bằng ${lambda} ($\\sigma = \\sqrt{${lambda}} \\approx ${fmt(Math.sqrt(lambda), 3)}$).`,
        '**Bước 9 – Lỗi hay gặp:** Quên quy đổi $\\lambda$ khi khoảng thời gian câu hỏi khác khoảng thời gian đề cho (ví dụ đề cho theo giờ nhưng hỏi trong 30 phút thì phải chia đôi $\\lambda$).'
      ].join('\n\n')
    };
  }

  // 3. Dạng Kiểm định 1 mẫu / Khoảng tin cậy (phân biệt Z vs t!)
  if (/(kiem dinh|khoang tin cay|uoc luong)/.test(norm) && /(x\s*=|xbar|trung binh mau|n\s*=|mu0|μ0)/.test(norm)) {
    const n = extractParam(norm, [/\bn\s*=\s*(\d+)/]);
    const xbar = extractParam(norm, [/xbar\s*=\s*([\d.,-]+)/, /trung binh mau[^0-9-]{0,15}([\d.,-]+)/, /x̄\s*=\s*([\d.,-]+)/, /x_bar\s*=\s*([\d.,-]+)/]);
    const sigma = extractParam(norm, [/sigma\s*=\s*([\d.,]+)/, /σ\s*=\s*([\d.,]+)/]);
    const s = extractParam(norm, [/\bs\s*=\s*([\d.,]+)/, /do lech chuan mau[^0-9]{0,15}([\d.,]+)/]);
    const mu0 = extractParam(norm, [/mu0\s*=\s*([\d.,-]+)/, /μ0\s*=\s*([\d.,-]+)/, /mu\s*=\s*([\d.,-]+)/, /μ\s*=\s*([\d.,-]+)/]);
    const alpha = extractParam(norm, [/alpha\s*=\s*([\d.,]+)/, /α\s*=\s*([\d.,]+)/]) ?? 0.05;

    if (n === null || xbar === null || (sigma === null && s === null)) {
      return {
        title: 'Giải bài tập Ước lượng / Kiểm định — Thiếu dữ kiện',
        missingData: true,
        topicId: /kiem dinh/.test(norm) ? 'hypothesis-pvalue' : 'confidence-interval',
        markdown: [
          'Để chọn đúng công thức ($Z$ hay Student $t$) và tính chính xác, bạn hãy bổ sung các dữ kiện còn thiếu:',
          `- Cỡ mẫu $n$: ${n ?? '**còn thiếu**'}`,
          `- Trung bình mẫu $\\bar{x}$: ${xbar ?? '**còn thiếu**'}`,
          `- Độ lệch chuẩn tổng thể $\\sigma$ hoặc độ lệch chuẩn mẫu $s$: ${sigma ?? s ?? '**còn thiếu**'}`,
          `- Giá trị giả thuyết $\\mu_0$ (nếu là bài kiểm định): ${mu0 ?? 'chưa nêu'}`
        ].join('\n\n')
      };
    }

    const useZ = sigma !== null;
    const spread = useZ ? sigma : s;
    const se = spread / Math.sqrt(n);
    const df = n - 1;
    const crit = useZ ? normalQuantile(1 - alpha / 2) : studentTQuantile(1 - alpha / 2, df);

    if (/kiem dinh/.test(norm) && mu0 !== null) {
      const stat = (xbar - mu0) / se;
      const reject = Math.abs(stat) > crit;
      const pApprox = 2 * (1 - normalCDF(Math.abs(stat)));
      return {
        title: `Giải từng bước — Kiểm định trung bình 1 mẫu (${useZ ? 'Z-test' : `t-test, df = ${df}`})`,
        topicId: 'hypothesis-pvalue',
        solvedParams: { stat },
        markdown: [
          '**Bước 1 – Phân tích đề:** Kiểm định giả thuyết về trung bình tổng thể $\\mu$ so với mốc $\\mu_0 = ' + mu0 + '$.',
          `**Bước 2 – Dữ kiện:** $n = ${n}$, $\\bar{x} = ${xbar}$, ${useZ ? `$\\sigma = ${sigma}$ (đã biết)` : `$s = ${s}$ (chưa biết $\\sigma$)`}, $\\mu_0 = ${mu0}$, $\\alpha = ${alpha}$.`,
          `**Bước 3 – Giả thuyết:** $H_0: \\mu = ${mu0}$ đối đầu $H_1: \\mu \\neq ${mu0}$ (hai phía).`,
          `**Bước 4 – Công thức lựa chọn:**\n$$${useZ ? 'Z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}' : 't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}, \\quad df = n - 1'}$$`,
          `**Bước 5 – Lý do chọn công thức:** ${useZ ? 'Đã biết độ lệch chuẩn tổng thể $\\sigma$ nên dùng thống kê chuẩn $Z$.' : `Chưa biết $\\sigma$ tổng thể mà chỉ có độ lệch chuẩn mẫu $s$, nên **bắt buộc dùng phân phối Student $t$** với $df = ${n} - 1 = ${df}$.`}`,
          `**Bước 6 – Tính từng bước:**\n- Sai số chuẩn: $SE = \\frac{${spread}}{\\sqrt{${n}}} = ${fmt(se, 4)}$\n- Thống kê kiểm định: $${useZ ? 'Z' : 't'} = \\frac{${xbar} - ${mu0}}{${fmt(se, 4)}} = ${fmt(stat, 4)}$\n- Giá trị tới hạn hai phía ($\\alpha = ${alpha}$): $${useZ ? 'z_{\\alpha/2}' : `t_{\\alpha/2,\\,${df}}`} = ${fmt(crit, 4)}$`,
          `**Bước 7 – Kết quả & Quyết định:** $|${fmt(stat, 4)}| ${reject ? '>' : '\\le'} ${fmt(crit, 4)}$ → **${reject ? 'Bác bỏ $H_0$' : 'Chưa đủ bằng chứng bác bỏ $H_0$'}** (ước lượng chuẩn $p \\approx ${fmt(pApprox, 4)}$).`,
          `**Bước 8 – Diễn giải:** Ở mức ý nghĩa $\\alpha = ${alpha}$, ${reject ? `có đủ bằng chứng thống kê cho thấy trung bình tổng thể khác ${mu0}.` : `chưa có đủ bằng chứng để kết luận trung bình tổng thể khác ${mu0} (lưu ý: không nói "chấp nhận $H_0$ là đúng").`}`,
          '**Bước 9 – Lỗi hay gặp:** Dùng $Z$ khi chưa biết $\\sigma$, quên chia $\\sqrt{n}$ ở mẫu số, hoặc kết luận nhầm "chứng minh $H_0$ đúng".'
        ].join('\n\n')
      };
    }

    const me = crit * se;
    const lo = xbar - me;
    const hi = xbar + me;
    return {
      title: `Giải từng bước — Khoảng tin cậy ${Math.round((1 - alpha) * 100)}% cho trung bình $\\mu$`,
      topicId: 'confidence-interval',
      solvedParams: { mu: xbar, sigma: se, x: hi },
      markdown: [
        '**Bước 1 – Phân tích đề:** Ước lượng khoảng tin cậy cho trung bình tổng thể $\\mu$.',
        `**Bước 2 – Dữ kiện:** $n = ${n}$, $\\bar{x} = ${xbar}$, ${useZ ? `$\\sigma = ${sigma}$` : `$s = ${s}$`}, độ tin cậy $${Math.round((1 - alpha) * 100)}\\%$ ($\\alpha = ${alpha}$).`,
        '**Bước 3 – Yêu cầu:** Tìm khoảng $[L, U]$ ước lượng cho $\\mu$.',
        `**Bước 4 – Công thức:**\n$$\\bar{x} \\pm ${useZ ? 'z_{\\alpha/2}\\frac{\\sigma}{\\sqrt{n}}' : 't_{\\alpha/2,\\,n-1}\\frac{s}{\\sqrt{n}}'}$$`,
        `**Bước 5 – Lý do chọn:** ${useZ ? 'Biết $\\sigma$ tổng thể → dùng $Z$.' : `Chưa biết $\\sigma$, dùng $s$ từ mẫu → dùng Student $t$ với $df = ${df}$.`}`,
        `**Bước 6 – Tính toán:**\n- $SE = \\frac{${spread}}{\\sqrt{${n}}} = ${fmt(se, 4)}$\n- Hệ số tới hạn $= ${fmt(crit, 4)}$\n- Biên độ sai số $E = ${fmt(crit, 4)} \\times ${fmt(se, 4)} = ${fmt(me, 4)}$`,
        `**Bước 7 – Kết quả cuối cùng:** Khoảng tin cậy ${Math.round((1 - alpha) * 100)}% là **$[${fmt(lo, 4)},\\; ${fmt(hi, 4)}]$**.`,
        '**Bước 8 – Ý nghĩa:** Với độ tin cậy ' + Math.round((1 - alpha) * 100) + '%, quy trình lấy mẫu này tạo ra các khoảng chứa $\\mu$ trong khoảng ' + Math.round((1 - alpha) * 100) + '% số lần lặp lại.',
        '**Bước 9 – Lỗi hay gặp:** Diễn giải sai thành *"xác suất 95% để $\\mu$ rơi vào khoảng vừa tính"*, hoặc dùng $z_{0.05} = 1.645$ thay vì $z_{0.025} = 1.96$ cho khoảng hai phía.'
      ].join('\n\n')
    };
  }

  // 4. Dạng Phân phối Chuẩn N(μ, σ) / Z-score
  if (/(phan phoi chuan|normal|z-score|z score|chuan hoa|mu\s*=|μ\s*=)/.test(norm) && /(mu\s*=|μ\s*=|x\s*=|sigma\s*=|σ\s*=)/.test(norm)) {
    const mu = extractParam(norm, [/mu\s*=\s*([\d.,-]+)/, /μ\s*=\s*([\d.,-]+)/, /trung binh[^0-9-]{0,12}([\d.,-]+)/]);
    const sigma = extractParam(norm, [/sigma\s*=\s*([\d.,]+)/, /σ\s*=\s*([\d.,]+)/, /do lech chuan[^0-9]{0,12}([\d.,]+)/]);
    const x = extractParam(norm, [/\bx\s*=\s*([\d.,-]+)/, /x\s*[<>≤≥]\s*([\d.,-]+)/]);
    if (mu === null || sigma === null || sigma <= 0 || x === null) {
      return {
        title: 'Giải bài tập Phân phối Chuẩn — Cần bổ sung dữ kiện',
        missingData: true,
        topicId: 'normal',
        markdown: [
          'Mình nhận diện dạng toán **Phân phối Chuẩn $N(\\mu, \\sigma^2)$**, nhưng còn thiếu tham số:',
          `- Trung bình $\\mu$: ${mu ?? '**còn thiếu**'}`,
          `- Độ lệch chuẩn $\\sigma > 0$: ${sigma ?? '**còn thiếu**'}`,
          `- Giá trị mốc $x$: ${x ?? '**còn thiếu**'}`,
          'Bạn nhập đủ 3 số (ví dụ: *"Cho $X \\sim N(\\mu = 800, \\sigma = 40)$, tính $P(X \\le 834)$"*) để mình giải đủ 9 bước nhé.'
        ].join('\n\n')
      };
    }
    const z = (x - mu) / sigma;
    const pLess = normalCDF(z);
    const pMore = 1 - pLess;
    const asksGreater = /(lon hon|tren|vuot|x\s*>|x\s*≥)/.test(norm);
    const mainP = asksGreater ? pMore : pLess;
    const signLabel = asksGreater ? `P(X > ${x})` : `P(X \\le ${x})`;
    return {
      title: `Giải từng bước — Phân phối Chuẩn $N(${mu}, ${sigma}^2)$`,
      topicId: 'normal',
      solvedParams: { mu, sigma, x },
      markdown: [
        '**Bước 1 – Phân tích đề:** Tìm xác suất cho biến ngẫu nhiên liên tục tuân theo phân phối chuẩn.',
        `**Bước 2 – Dữ kiện:** $\\mu = ${mu}$, $\\sigma = ${sigma}$, $x = ${x}$.`,
        `**Bước 3 – Yêu cầu:** Chuẩn hóa sang $Z$ và tính $${signLabel}$.`,
        '**Bước 4 – Công thức:**\n$$Z = \\frac{X - \\mu}{\\sigma} \\sim N(0, 1), \\qquad P(X \\le x) = \\Phi(z)$$',
        '**Bước 5 – Lý do chọn:** Mọi phân phối chuẩn $N(\\mu, \\sigma^2)$ đều đưa được về chuẩn tắc $N(0, 1)$ để tra bảng $\\Phi(z)$ chính xác.',
        `**Bước 6 – Thay số & tính từng bước:**\n- $z = \\frac{${x} - ${mu}}{${sigma}} = \\frac{${fmt(x - mu, 4)}}{${sigma}} = ${fmt(z, 4)}$\n- Tra hàm phân phối chuẩn tắc: $\\Phi(${fmt(z, 4)}) = ${fmt(pLess, 5)}$${asksGreater ? `\n- Lấy phần bù đuôi phải: $P(X > ${x}) = 1 - ${fmt(pLess, 5)} = ${fmt(pMore, 5)}$` : ''}`,
        `**Bước 7 – Kết quả cuối cùng:** $${signLabel} \\approx \\mathbf{${fmt(mainP, 4)}}$ (**${(mainP * 100).toFixed(2)}%**).`,
        `**Bước 8 – Kiểm tra & ý nghĩa:** Giá trị $x = ${x}$ lệch $${fmt(z, 2)}$ lần độ lệch chuẩn so với $\\mu = ${mu}$.`,
        '**Bước 9 – Lỗi hay gặp:** Chia nhầm cho phương sai $\\sigma^2$ thay vì độ lệch chuẩn $\\sigma$, hoặc quên lấy $1 - \\Phi(z)$ khi đề hỏi $P(X > x)$.'
      ].join('\n\n')
    };
  }

  // 5. Dạng Xác suất có điều kiện / Bayes có số liệu
  if (/(bayes|xac suat co dieu kien|p\(a\|b\)|spam|duong tinh|phe pham)/.test(norm) && /\d/.test(norm)) {
    const pA = extractParam(norm, [/p\(a\)\s*=\s*([\d.,]+)/, /ty le nen[^0-9]{0,12}([\d.,]+)/, /prevalence\s*=\s*([\d.,]+)/]);
    const pBGivenA = extractParam(norm, [/p\(b\|a\)\s*=\s*([\d.,]+)/, /do nhay[^0-9]{0,12}([\d.,]+)/]);
    const fpr = extractParam(norm, [/p\(b\|a'\)\s*=\s*([\d.,]+)/, /duong tinh gia[^0-9]{0,12}([\d.,]+)/]);
    if (pA !== null && pBGivenA !== null && fpr !== null) {
      const prev = pA > 1 ? pA / 100 : pA;
      const tpr = pBGivenA > 1 ? pBGivenA / 100 : pBGivenA;
      const fp = fpr > 1 ? fpr / 100 : fpr;
      const b = computeBayes({ prevalence: prev, tpr, fpr: fp, population: 1000 });
      return {
        title: 'Giải từng bước — Công thức Bayes',
        topicId: 'bayes',
        markdown: [
          '**Bước 1 – Phân tích đề:** Biết xác suất thuận $P(B \\mid A)$ và tỷ lệ nền $P(A)$, cần đảo chiều tìm xác suất hậu nghiệm $P(A \\mid B)$.',
          `**Bước 2 – Dữ kiện:** $P(A) = ${prev}$, $P(B \\mid A) = ${tpr}$, $P(B \\mid \\bar{A}) = ${fp}$.`,
          '**Bước 3 – Yêu cầu:** Tính $P(B)$ và $P(A \\mid B)$.',
          '**Bước 4 – Công thức Bayes:**\n$$P(A \\mid B) = \\frac{P(A)\\,P(B \\mid A)}{P(A)\\,P(B \\mid A) + P(\\bar{A})\\,P(B \\mid \\bar{A})}$$',
          '**Bước 5 – Lý do chọn:** Cần đi ngược từ kết quả $B$ về nguyên nhân $A$, nên kết hợp công thức xác suất đầy đủ ở mẫu số.',
          `**Bước 6 – Tính từng bước:**\n- Nhánh $A \\cap B$: $${prev} \\times ${tpr} = ${fmt(prev * tpr, 5)}$\n- Nhánh $\\bar{A} \\cap B$: $${fmt(1 - prev, 4)} \\times ${fp} = ${fmt((1 - prev) * fp, 5)}$\n- Xác suất đầy đủ: $P(B) = ${fmt(b.pFlag, 5)}$\n- $P(A \\mid B) = \\frac{${fmt(prev * tpr, 5)}}{${fmt(b.pFlag, 5)}} = ${fmt(b.posterior, 5)}$`,
          `**Bước 7 – Kết quả:** $P(A \\mid B) \\approx \\mathbf{${fmt(b.posterior, 4)}}$ (**${(b.posterior * 100).toFixed(2)}%**).`,
          `**Bước 8 – Kiểm tra:** Trong 1.000 đối tượng mẫu, có khoảng ${Math.round(b.tp)} dương tính thật và ${Math.round(b.fp)} dương tính giả.`,
          '**Bước 9 – Lỗi hay gặp:** Bỏ qua tỷ lệ nền $P(A)$ và nhầm $P(A \\mid B)$ bằng ngay $P(B \\mid A)$.'
        ].join('\n\n')
      };
    }

    const total = extractParam(norm, [/tong[^0-9]{0,12}(\d+)/, /(\d+)\s*(?:email|sinh vien|nguoi|san pham|vien bi)/]);
    const joint = extractParam(norm, [/(?:vua|ca hai|giao)[^0-9]{0,20}(\d+)/]);
    const cond = extractParam(norm, [/(?:co link|nhom b|dieu kien|biet)[^0-9]{0,20}(\d+)/]);
    if (total && joint !== null && cond && cond > 0 && joint <= cond) {
      const ct = computeConditionalTable({ total, countA: Math.max(joint, Math.round(total * 0.2)), countB: cond, joint });
      return {
        title: 'Giải từng bước — Xác suất có điều kiện $P(A \\mid B)$',
        topicId: 'conditional',
        markdown: [
          '**Bước 1 – Phân tích đề:** Tính xác suất xảy ra $A$ khi đã biết biến cố $B$ xảy ra.',
          `**Bước 2 – Dữ kiện:** Tổng $N = ${total}$, số phần tử thuộc điều kiện $|B| = ${cond}$, số phần tử thuộc cả hai $|A \\cap B| = ${joint}$.`,
          '**Bước 3 – Yêu cầu:** Tính $P(A \\mid B)$.',
          '**Bước 4 – Công thức:**\n$$P(A \\mid B) = \\frac{|A \\cap B|}{|B|} = \\frac{P(A \\cap B)}{P(B)}$$',
          '**Bước 5 – Lý do chọn:** Không gian mẫu đã thu hẹp về đúng nhóm $B$, nên mẫu số là $|B| = ' + cond + '$, KHÔNG phải $N = ' + total + '$.',
          `**Bước 6 – Thay số:** $P(A \\mid B) = \\frac{${joint}}{${cond}} = ${fmt(ct.pAGivenB, 5)}$.`,
          `**Bước 7 – Kết quả:** $P(A \\mid B) \\approx \\mathbf{${fmt(ct.pAGivenB, 4)}}$ (**${(ct.pAGivenB * 100).toFixed(2)}%**).`,
          '**Bước 8 – Kiểm tra:** Vì $0 \\le ' + joint + ' \\le ' + cond + '$, xác suất nằm trong $[0, 1]$.',
          '**Bước 9 – Lỗi hay gặp:** Chia nhầm cho tổng $N = ' + total + '$ (ra xác suất đồng thời $P(A \\cap B)$).'
        ].join('\n\n')
      };
    }
  }

  // 6. Dạng tính thống kê mô tả / phương sai từ dãy số liệu
  const nums = extractNumberList(raw);
  if (nums.length >= 3 && /(trung binh|phuong sai|do lech chuan|trung vi|thong ke|tinh)/.test(norm)) {
    const st = computeDescriptiveStats(nums);
    const ci = computeConfidenceInterval(nums, 0.95);
    return {
      title: `Giải từng bước — Thống kê mô tả cho mẫu $n = ${st.n}$`,
      topicId: 'variance',
      solvedParams: { values: nums },
      markdown: [
        '**Bước 1 – Phân tích đề:** Tính các đặc trưng vị trí và độ phân tán của mẫu số liệu định lượng.',
        `**Bước 2 – Dữ kiện ($n = ${st.n}$):** $[${nums.join(', ')}]$.`,
        '**Bước 3 – Yêu cầu:** Tính trung bình $\\bar{x}$, phương sai mẫu $s^2$, độ lệch chuẩn $s$ và trung vị.',
        '**Bước 4 – Công thức:**\n$$\\bar{x} = \\frac{1}{n}\\sum x_i, \\qquad s^2 = \\frac{1}{n-1}\\sum (x_i - \\bar{x})^2, \\qquad s = \\sqrt{s^2}$$',
        '**Bước 5 – Lý do chọn:** Đây là dữ liệu mẫu nên chia cho $n - 1 = ' + (st.n - 1) + '$ để $s^2$ là ước lượng không chệch của $\\sigma^2$.',
        `**Bước 6 – Tính toán:**\n- Tổng $\\sum x_i = ${fmt(st.sum, 4)} \\implies \\bar{x} = \\frac{${fmt(st.sum, 4)}}{${st.n}} = ${fmt(st.mean, 4)}$\n- Phương sai mẫu: $s^2 = ${fmt(st.sampleVariance, 4)}$\n- Độ lệch chuẩn mẫu: $s = \\sqrt{${fmt(st.sampleVariance, 4)}} = ${fmt(st.sampleSD, 4)}$\n- Trung vị: $\\text{Med} = ${fmt(st.median, 4)}$`,
        `**Bước 7 – Kết quả:** $\\bar{x} = \\mathbf{${fmt(st.mean, 4)}}$, $s^2 = \\mathbf{${fmt(st.sampleVariance, 4)}}$, $s = \\mathbf{${fmt(st.sampleSD, 4)}}$ (KTC 95%: $[${fmt(ci.lower, 3)}, ${fmt(ci.upper, 3)}]$).`,
        `**Bước 8 – Ý nghĩa:** Dữ liệu dao động từ ${st.min} đến ${st.max}, tập trung quanh ${fmt(st.mean, 2)} với mức phân tán trung bình khoảng ${fmt(st.sampleSD, 2)}.`,
        '**Bước 9 – Lỗi hay gặp:** Chia cho $n$ thay vì $n - 1$ khi tính phương sai mẫu, hoặc quên lấy căn bậc hai khi đề hỏi độ lệch chuẩn.'
      ].join('\n\n')
    };
  }

  return null;
}

/* ==========================================================================
 * MODULE 3: AI PHÂN TÍCH LỖI SAI — ERROR DETECTOR (6 NHÓM + ERROR DNA)
 * ========================================================================== */

export function detectAndClassifyError(question, { activeTopicId = null } = {}) {
  const norm = normalizeVi(question);

  // Trường hợp cụ thể: dùng Z thay vì Student t
  if (/(dung|su dung|chon)\s*(cong thuc\s*)?z/.test(norm) || (/z/.test(norm) && /(chua biet sigma|khong biet sigma|co s|mau nho|n\s*=\s*\d)/.test(norm))) {
    return {
      category: ERROR_CATEGORIES.assumption,
      misconceptionId: 'use-z-unknown-sigma',
      chapterId: 6,
      title: 'Phân tích lỗi sai — Kiểm tra điều kiện dùng $Z$ vs Student $t$',
      markdown: [
        `**Phân loại lỗi:** Nhóm ${ERROR_CATEGORIES.assumption.code} — **${ERROR_CATEGORIES.assumption.label}** & **${ERROR_CATEGORIES.formula.label}**.`,
        '**1. Phân tích lựa chọn của bạn:** Bạn đang chọn công thức $Z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}$.',
        '**2. Kiểm tra điều kiện dùng $Z$:** Công thức $Z$ chỉ hợp lệ khi **đã biết độ lệch chuẩn tổng thể $\\sigma$**. Nếu đề chỉ cho độ lệch chuẩn mẫu $s$ (tính từ mẫu), dùng $Z$ sẽ bỏ qua sai số ước lượng của $s$ và làm khoảng tin cậy quá hẹp / dễ bác bỏ nhầm $H_0$.',
        '**3. Cách sửa đúng:** Chuyển sang **phân phối Student $t$** với bậc tự do $df = n - 1$:\n$$t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}, \\qquad df = n - 1$$',
        '**4. Mẹo nhận diện nhanh:** Đọc kỹ đề xem độ lệch chuẩn là của **tổng thể ($\\sigma$)** hay tính từ **mẫu ($s$)**. Chỉ cần chưa biết $\\sigma$ → dùng Student $t$.',
        '**5. Bài luyện tương tự:** Lấy mẫu $n = 16$ bóng đèn có $\\bar{x} = 790$ giờ, $s = 36$ giờ. Hãy xác định dùng $Z$ hay $t$, bậc tự do bao nhiêu, và tính sai số chuẩn $SE = s/\\sqrt{n}$?'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('z-vs-t', question)
    };
  }

  // Lỗi tính toán: chia cho n thay vì n-1 hoặc chia cho σ² thay vì σ
  if (/(chia cho n\b|chia n\b|chia cho sigma\^2|chia cho phuong sai|chia 1600)/.test(norm)) {
    return {
      category: ERROR_CATEGORIES.calculation,
      misconceptionId: 'wrong-df-n',
      chapterId: 5,
      title: 'Phân tích lỗi sai — Sai mẫu số khi tính phương sai / Z-score',
      markdown: [
        `**Phân loại lỗi:** Nhóm ${ERROR_CATEGORIES.calculation.code} — **${ERROR_CATEGORIES.calculation.label}**.`,
        '**1. Điểm sai phát hiện:** Bạn đang dùng sai mẫu số (chia cho $n$ thay vì $n - 1$ cho phương sai mẫu, hoặc chia cho phương sai $\\sigma^2$ thay vì độ lệch chuẩn $\\sigma$ khi chuẩn hóa $Z$).',
        '**2. Cách sửa:**\n- Phương sai mẫu dùng $n - 1$: $s^2 = \\frac{\\sum (x_i - \\bar{x})^2}{n - 1}$.\n- Chuẩn hóa $Z$ chia cho độ lệch chuẩn $\\sigma = \\sqrt{\\sigma^2}$: $Z = \\frac{X - \\mu}{\\sigma}$.',
        '**3. Bài luyện tương tự:** Cho mẫu $6, 8, 10$ ($n = 3, \\bar{x} = 8$). Tính lại $s^2$ với mẫu số $n - 1$ và cho biết $s$ bằng bao nhiêu?'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('variance', question)
    };
  }

  // Lỗi kết luận p-value
  if (/(p-value|pvalue|p value)/.test(norm) && /(xac suat h0 dung|chung minh h0 dung|chap nhan h0|sai|em ket luan)/.test(norm)) {
    return {
      category: ERROR_CATEGORIES.conclusion,
      misconceptionId: 'misread-pvalue',
      chapterId: 7,
      title: 'Phân tích lỗi sai — Diễn giải sai $p$-value / kết luận kiểm định',
      markdown: [
        `**Phân loại lỗi:** Nhóm ${ERROR_CATEGORIES.conclusion.code} — **${ERROR_CATEGORIES.conclusion.label}**.`,
        '**1. Nguyên nhân sai:** $p$-value **KHÔNG PHẢI** xác suất để $H_0$ đúng, và $p \\ge \\alpha$ **không chứng minh** $H_0$ đúng.',
        '**2. Diễn giải đúng:** $p$-value là xác suất thấy dữ liệu lệch ít nhất như mẫu này **nếu giả sử $H_0$ đúng**. Khi $p \\ge \\alpha$, ta chỉ kết luận *"chưa đủ bằng chứng bác bỏ $H_0$"*.',
        '**3. Bài luyện tương tự:** Nếu kiểm định ở mức $\\alpha = 0.05$ cho ra $p = 0.12$, câu kết luận nào sau đây đúng: (A) $H_0$ đúng 12%; (B) Chưa đủ bằng chứng bác bỏ $H_0$?'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('hypothesis-pvalue', question)
    };
  }

  // Lỗi đọc bảng / biểu đồ
  if (/(doc bang|tra bang|bieu do|do thi|chieu cao f\(x\)|truc tung)/.test(norm)) {
    return {
      category: ERROR_CATEGORIES.chart,
      misconceptionId: 'pmf-vs-pdf',
      chapterId: 2,
      title: 'Phân tích lỗi sai — Đọc bảng phân phối & biểu đồ mật độ',
      markdown: [
        `**Phân loại lỗi:** Nhóm ${ERROR_CATEGORIES.chart.code} — **${ERROR_CATEGORIES.chart.label}**.`,
        '**1. Điểm dễ nhầm:** Với biến liên tục, chiều cao $f(x)$ trên trục tung **không phải** xác suất; xác suất là **diện tích** dưới đường cong trên một khoảng. Khi tra bảng chuẩn tắc $\\Phi(z)$, bảng thường cho diện tích **bên trái** $P(Z \\le z)$ — nếu đề hỏi đuôi phải $P(Z > z)$ phải lấy $1 - \\Phi(z)$.',
        '**2. Bài luyện tương tự:** Biết $\\Phi(1.96) = 0.975$, hãy tính diện tích đuôi phải $P(Z > 1.96)$ và tổng hai đuôi $P(|Z| > 1.96)$.'
      ].join('\n\n'),
      visualSpec: pickVisualSpec('normal', question)
    };
  }

  // Ủy thác về diagnoseLearnerRationale sẵn có trong tutor.js để tái sử dụng trọn vẹn Error DNA
  const diag = diagnoseLearnerRationale({ rationaleText: question });
  const miscId = diag.candidateMisconceptionIds?.[0] || '';
  const miscObj = MISCONCEPTIONS.find((m) => m.id === miscId);
  const category = miscId === 'conditional-denominator' || miscId === 'bayes-inversion'
    ? ERROR_CATEGORIES.concept
    : miscId === 'use-z-unknown-sigma' || miscId === 'sample-vs-model'
      ? ERROR_CATEGORIES.assumption
      : miscId === 'misread-pvalue' || miscId === 'mean-vs-prediction-interval'
        ? ERROR_CATEGORIES.conclusion
        : ERROR_CATEGORIES.formula;

  const chId = miscObj?.chapterId || getTopicById(activeTopicId)?.chapterId || 1;
  return {
    category,
    misconceptionId: miscId || null,
    chapterId: chId,
    title: `Phân tích lỗi sai — ${category.label}`,
    markdown: [
      `**Phân loại lỗi:** Nhóm ${category.code} — **${category.label}**${miscObj ? ` *(Error DNA: ${miscObj.label})*` : ''}.`,
      diag.observedMismatch ? `**1. Chỗ lệch phát hiện:** ${diag.observedMismatch}` : '',
      `**2. Giải thích bản chất:** ${diag.publicRationale}`,
      `**3. Hướng dẫn tự sửa:** ${diag.clarifyingQuestion}`,
      '**4. Liên kết Error DNA:** Bạn có thể xem lại các lỗi tương tự của mình tại [hồ sơ Error DNA](./student-dashboard.html#errordna).'
    ].filter(Boolean).join('\n\n'),
    visualSpec: pickVisualSpec(getTopicById(activeTopicId)?.id, question)
  };
}

/* ==========================================================================
 * MODULE 4: AI LUYỆN TẬP CÁ NHÂN HÓA (SINH N BÀI TẬP 3 CẤP ĐỘ + CHẤM)
 * ========================================================================== */

function buildBinomialItem(idx, level, seedOffset) {
  const configs = [
    { level: 'Cơ bản', n: 5, p: 0.4, k: 2, ctx: 'một cầu thủ ném phạt bóng rổ có xác suất trúng mỗi quả là $p = 0.4$ trong $n = 5$ lượt độc lập' },
    { level: 'Cơ bản', n: 8, p: 0.5, k: 4, ctx: 'tung một đồng xu cân đối $n = 8$ lần độc lập' },
    { level: 'Trung bình', n: 10, p: 0.2, k: 3, ctx: 'kiểm tra $n = 10$ linh kiện độc lập từ dây chuyền có tỷ lệ lỗi $p = 0.2$' },
    { level: 'Trung bình', n: 6, p: 0.3, k: 2, ctx: 'một sinh viên chọn ngẫu nhiên $n = 6$ câu hỏi, xác suất làm đúng mỗi câu là $p = 0.3$' },
    { level: 'Nâng cao', n: 12, p: 0.25, k: 3, ctx: 'một chiến dịch email marketing gửi $n = 12$ thư độc lập với tỷ lệ mở thư $p = 0.25$' }
  ];
  const cfg = configs[(idx + seedOffset) % configs.length];
  const lv = level || cfg.level;
  const exact = binomialPMF(cfg.k, cfg.n, cfg.p);
  const mean = cfg.n * cfg.p;
  const sd = Math.sqrt(cfg.n * cfg.p * (1 - cfg.p));

  if (idx % 3 === 0) {
    // Câu trắc nghiệm có 4 phương án xác thực toán học
    const wrong1 = Number((Math.pow(cfg.p, cfg.k) * Math.pow(1 - cfg.p, cfg.n - cfg.k)).toFixed(4));
    const wrong2 = Number(Math.min(0.99, exact + 0.12).toFixed(4));
    const wrong3 = Number(Math.max(0.01, exact - 0.09).toFixed(4));
    const ansStr = exact.toFixed(4);
    const opts = [ansStr, wrong1.toFixed(4), wrong2.toFixed(4), wrong3.toFixed(4)];
    return {
      id: `p-bin-${idx + 1}`,
      topicId: 'binomial',
      chapterId: 4,
      level: lv,
      type: 'Trắc nghiệm',
      prompt: `Xét ${cfg.ctx}. Tính xác suất có đúng $k = ${cfg.k}$ lần thành công $P(X = ${cfg.k})$?`,
      options: opts,
      expected: ansStr,
      hint: `Kiểm tra 4 điều kiện Bernoulli rồi áp dụng $P(X=k) = C_n^k p^k (1-p)^{n-k}$ với $n=${cfg.n}, p=${cfg.p}, k=${cfg.k}$. Đừng quên hệ số $C_{${cfg.n}}^{${cfg.k}}$!`,
      solution: `$X \\sim B(${cfg.n}, ${cfg.p})$. Ta có $P(X = ${cfg.k}) = C_{${cfg.n}}^{${cfg.k}} (${cfg.p})^{${cfg.k}} (${(1 - cfg.p).toFixed(2)})^{${cfg.n - cfg.k}} = \\mathbf{${ansStr}}$ (${(exact * 100).toFixed(2)}%).`
    };
  }
  if (idx % 3 === 1) {
    return {
      id: `p-bin-${idx + 1}`,
      topicId: 'binomial',
      chapterId: 4,
      level: lv,
      type: 'Tính toán',
      prompt: `Cho $X \\sim B(n = ${cfg.n},\\, p = ${cfg.p})$ (${cfg.ctx}). Tính kỳ vọng $E(X)$ (nhập số thập phân, ví dụ 2.5).`,
      expected: Number(mean.toFixed(2)),
      tolerance: 0.05,
      hint: 'Với phân phối Nhị thức $B(n, p)$, kỳ vọng bằng tích số phép thử và xác suất thành công: $E(X) = np$.',
      solution: `$E(X) = n \\cdot p = ${cfg.n} \\times ${cfg.p} = \\mathbf{${mean.toFixed(2)}}$. Ngoài ra $\\text{Var}(X) = np(1-p) = ${(sd * sd).toFixed(2)}$, $\\sigma \\approx ${sd.toFixed(2)}$.`
    };
  }
  const pAtLeast1 = 1 - Math.pow(1 - cfg.p, cfg.n);
  return {
    id: `p-bin-${idx + 1}`,
    topicId: 'binomial',
    chapterId: 4,
    level: lv,
    type: 'Tình huống thực tế',
    prompt: `Tình huống thực tế: ${cfg.ctx}. Tính xác suất có **ít nhất 1 lần thành công** $P(X \\ge 1)$ (làm tròn 4 chữ số thập phân).`,
    expected: Number(pAtLeast1.toFixed(4)),
    tolerance: 0.005,
    hint: 'Dùng biến cố đối để tính nhanh hơn nhiều so với cộng từng $k = 1..n$: $P(X \\ge 1) = 1 - P(X = 0) = 1 - (1 - p)^n$.',
    solution: `$P(X \\ge 1) = 1 - P(X = 0) = 1 - (${(1 - cfg.p).toFixed(2)})^{${cfg.n}} = \\mathbf{${pAtLeast1.toFixed(4)}}$ (${(pAtLeast1 * 100).toFixed(2)}%).`
  };
}

function buildGenericPracticePool(topicId) {
  const bank = [
    {
      topicId: 'conditional', chapterId: 1, level: 'Cơ bản', type: 'Tính toán',
      prompt: 'Một hộp thư có 500 email, trong đó 100 email có link lạ và 75 email vừa có link lạ vừa là spam. Biết email có link lạ, tính $P(\\text{spam} \\mid \\text{có link})$.',
      expected: 0.75, tolerance: 0.01,
      hint: 'Mẫu số thu hẹp về đúng nhóm "có link lạ" ($|B| = 100$), không chia cho 500.',
      solution: '$P(\\text{spam} \\mid \\text{có link}) = \\frac{75}{100} = \\mathbf{0.75}$ (75%).'
    },
    {
      topicId: 'variance', chapterId: 3, level: 'Cơ bản', type: 'Tính toán',
      prompt: 'Cho mẫu dữ liệu gồm 3 quan sát: $5, 7, 9$. Tính phương sai mẫu $s^2$.',
      expected: 4, tolerance: 0.05,
      hint: 'Tính $\\bar{x} = 7$, sau đó chia tổng bình phương độ lệch cho $n - 1 = 2$.',
      solution: '$\\bar{x} = 7$, $s^2 = \\frac{(5-7)^2 + (7-7)^2 + (9-7)^2}{3 - 1} = \\frac{8}{2} = \\mathbf{4}$.'
    },
    {
      topicId: 'normal', chapterId: 4, level: 'Trung bình', type: 'Tính toán',
      prompt: 'Điểm thi tuân theo $N(\\mu = 7.0,\\, \\sigma = 1.2)$. Tính điểm chuẩn hóa $Z$ của một sinh viên đạt $x = 8.8$.',
      expected: 1.5, tolerance: 0.02,
      hint: 'Áp dụng công thức $Z = \\frac{x - \\mu}{\\sigma}$.',
      solution: '$Z = \\frac{8.8 - 7.0}{1.2} = \\frac{1.8}{1.2} = \\mathbf{1.5}$.'
    },
    {
      topicId: 'z-vs-t', chapterId: 6, level: 'Trung bình', type: 'Trắc nghiệm',
      prompt: 'Đo thời gian xử lý của $n = 16$ yêu cầu thu được $\\bar{x} = 45\\text{ ms}$, $s = 6\\text{ ms}$ (chưa biết $\\sigma$). Khi dựng KTC 95% cho $\\mu$, ta dùng phân phối nào?',
      options: ['Student t (df = 15)', 'Chuẩn tắc Z', 'Student t (df = 16)', 'Chi-square (df = 15)'],
      expected: 'Student t (df = 15)',
      hint: 'Kiểm tra đề có cho $\\sigma$ tổng thể không và nhớ bậc tự do $df = n - 1$.',
      solution: 'Chưa biết $\\sigma$ tổng thể và chỉ có $s$ từ mẫu → dùng **Student $t$ với $df = n - 1 = 15$**.'
    },
    {
      topicId: 'hypothesis-pvalue', chapterId: 7, level: 'Nâng cao', type: 'Trắc nghiệm',
      prompt: 'Thực hiện kiểm định giả thuyết ở mức ý nghĩa $\\alpha = 0.05$ và thu được $p\\text{-value} = 0.024$. Kết luận nào chính xác?',
      options: ['Bác bỏ H₀ (có đủ bằng chứng thống kê)', 'Chứng minh H₀ sai với xác suất 97.6%', 'Chấp nhận H₀', 'Xác suất H₀ đúng là 2.4%'],
      expected: 'Bác bỏ H₀ (có đủ bằng chứng thống kê)',
      hint: 'So sánh $p$-value với $\\alpha = 0.05$ và nhớ $p$-value không phải xác suất $H_0$ đúng.',
      solution: 'Vì $p = 0.024 < \\alpha = 0.05$ → **Bác bỏ $H_0$**, có đủ bằng chứng thống kê ủng hộ $H_1$.'
    },
    {
      topicId: 'poisson', chapterId: 4, level: 'Trung bình', type: 'Tính toán',
      prompt: 'Trung bình có $\\lambda = 3$ khách vào cửa hàng mỗi 10 phút. Tính $P(X = 0)$ trong 10 phút đó (làm tròn 4 chữ số).',
      expected: Number(poissonPMF(0, 3).toFixed(4)), tolerance: 0.005,
      hint: 'Áp dụng $P(X = 0) = e^{-\\lambda} \\lambda^0 / 0! = e^{-3}$.',
      solution: '$P(X = 0) = e^{-3} \\approx \\mathbf{' + poissonPMF(0, 3).toFixed(4) + '}$.'
    },
    {
      topicId: 'correlation-regression', chapterId: 8, level: 'Nâng cao', type: 'Tính toán',
      prompt: 'Đường hồi quy $\\hat{y} = 2.5 + 0.8x$ có hệ số tương quan $r = 0.9$. Tính hệ số xác định $R^2$ (dạng thập phân, ví dụ 0.81).',
      expected: 0.81, tolerance: 0.01,
      hint: 'Trong hồi quy tuyến tính đơn, $R^2 = r^2$.',
      solution: '$R^2 = (0.9)^2 = \\mathbf{0.81}$ (81% biến thiên của $Y$ được giải thích bởi $X$).'
    }
  ];

  const filtered = topicId ? bank.filter((b) => b.topicId === topicId) : bank;
  return filtered.length ? filtered : bank;
}

export function generatePracticeSet({ question = '', topicId = null, count = 5, level = null, seed = 0 } = {}) {
  const norm = normalizeVi(question);
  const countMatch = /(\d+)\s*(?:bai|cau|de)/.exec(norm);
  const n = Math.max(1, Math.min(10, countMatch ? Number(countMatch[1]) : Number(count) || 5));
  const resolvedLevel = level || (/co ban/.test(norm) ? 'Cơ bản' : (/nang cao/.test(norm) ? 'Nâng cao' : (/trung binh/.test(norm) ? 'Trung bình' : null)));
  const topic = getTopicById(topicId) || detectTopicFromText(question);

  const items = [];
  if (topic?.id === 'binomial') {
    for (let i = 0; i < n; i++) {
      items.push(buildBinomialItem(i, resolvedLevel, seed));
    }
  } else {
    const pool = buildGenericPracticePool(topic?.id || null);
    for (let i = 0; i < n; i++) {
      const base = pool[(i + seed) % pool.length];
      items.push({ ...base, id: `p-gen-${i + 1}`, level: resolvedLevel || base.level });
    }
  }

  return {
    topicId: topic?.id || 'mixed',
    topicLabel: topic?.label || 'Tổng hợp 8 chương Xác suất Thống kê',
    chapterId: topic?.chapterId || null,
    count: items.length,
    items
  };
}

export function gradePracticeItem(item, userAnswer) {
  const raw = String(userAnswer ?? '').trim();
  if (!raw) return { ok: false, feedback: 'Bạn hãy nhập hoặc chọn câu trả lời trước khi chấm nhé.' };

  if (Array.isArray(item.options)) {
    const ok = raw === String(item.expected);
    return {
      ok,
      feedback: ok
        ? 'Chính xác! Bạn đã nắm đúng phương pháp.'
        : `Chưa đúng. Gợi ý: ${item.hint}`
    };
  }

  const parsed = Number(raw.replace(',', '.').replace('%', ''));
  if (!Number.isFinite(parsed)) {
    return { ok: false, feedback: 'Vui lòng nhập giá trị số hợp lệ (dùng dấu chấm hoặc phẩy cho số thập phân).' };
  }
  const want = Number(item.expected);
  const tol = item.tolerance ?? 0.01;
  const ok = Math.abs(parsed - want) <= tol || (want <= 1 && Math.abs(parsed / 100 - want) <= tol);
  return {
    ok,
    feedback: ok
      ? `Chính xác! Kết quả khớp với đáp số ${want}.`
      : `Chưa khớp (bạn nhập ${parsed}). Gợi ý: ${item.hint}`
  };
}

/* ==========================================================================
 * MODULE 8: AI CỐ VẤN HỌC TẬP (KẾ HOẠCH ÔN THI N NGÀY TỪ TIẾN ĐỘ THẬT)
 * ========================================================================== */

export function buildStudyPlan({ question = '', progress = null, db = null } = {}) {
  const norm = normalizeVi(question);
  const dayMatch = /(\d+)\s*ngay/.exec(norm);
  const days = Math.max(1, Math.min(14, dayMatch ? Number(dayMatch[1]) : 7));
  const chapters = db?.chapters || Array.from({ length: 8 }, (_, i) => ({ id: i + 1, code: `CH0${i + 1}`, title: `Chương ${i + 1}` }));
  const completed = new Set(progress?.completedChapters || []);
  const errors = progress?.errorRecords || [];

  // Đếm lỗi theo chương từ Error DNA thật của sinh viên
  const errByChapter = {};
  errors.forEach((e) => {
    const ch = Number(e.chapterId) || 1;
    errByChapter[ch] = (errByChapter[ch] || 0) + 1;
  });

  const weakChapters = chapters
    .filter((c) => !completed.has(c.id) || (errByChapter[c.id] || 0) > 0)
    .sort((a, b) => (errByChapter[b.id] || 0) - (errByChapter[a.id] || 0) || a.id - b.id);

  const lines = [
    `**Hồ sơ học tập hiện tại:** Đã hoàn thành **${completed.size}/${chapters.length} chương**${errors.length ? ` · Ghi nhận **${errors.length} lỗi Error DNA** (tập trung ở Chương ${weakChapters[0]?.id || 1})` : ' · Chưa ghi nhận lỗi Error DNA tồn đọng'}.`,
    `**Lộ trình ôn thi ${days} ngày (ưu tiên chương yếu & có bài tự kiểm sau mỗi ngày):**`
  ];

  // Chia 8 chương đều vào (days - 1) ngày đầu, ngày cuối làm đề thi thử tổng hợp
  const studyDays = Math.max(1, days - 1);
  const ordered = [...chapters].sort((a, b) => a.id - b.id);
  for (let d = 1; d <= days; d++) {
    if (d === days && days >= 2) {
      lines.push(`- **Ngày ${d} (Tổng ôn & Thi thử):** Ôn nhanh công thức dễ nhầm ($Z$ vs $t$, $p$-value, Bayes), làm 1 đề thi thử tổng hợp tại [Flashcard & Thi thử](./student-dashboard.html#quiz) và rà soát toàn bộ [Error DNA](./student-dashboard.html#errordna).`);
      continue;
    }
    const startIdx = Math.floor(((d - 1) * ordered.length) / studyDays);
    const endIdx = Math.max(startIdx + 1, Math.floor((d * ordered.length) / studyDays));
    const slice = ordered.slice(startIdx, endIdx);
    const label = slice.map((c) => {
      const flag = (errByChapter[c.id] || 0) > 0 ? ` *(ưu tiên sửa ${errByChapter[c.id]} lỗi)*` : (!completed.has(c.id) ? ' *(chưa xong)*' : '');
      return `**Chương ${c.id}: ${c.shortTitle || c.title}**${flag}`;
    }).join(' + ');
    lines.push(`- **Ngày ${d}:** ${label} — Đọc tóm tắt bước N, thử 1 mô phỏng trực quan và tự làm **3–5 bài tập kiểm tra** ngay trên AI Tutor 2.0.`);
  }

  lines.push('**Mẹo ôn thi hiệu quả:** Sau mỗi ngày, hãy yêu cầu mình *"Tạo 5 bài tập về Chương X"* để kiểm tra trước khi chuyển sang ngày tiếp theo.');

  return {
    title: `Kế hoạch ôn thi Xác suất Thống kê trong ${days} ngày`,
    days,
    markdown: lines.join('\n\n')
  };
}

/* ==========================================================================
 * BỘ ĐIỀU PHỐI CHÍNH (ORCHESTRATOR — 8 MODULE)
 * ========================================================================== */

export function answerTutor2Turn({
  question = '',
  modeHint = 'auto',
  activeTopicId = null,
  db = null,
  progress = null,
  assessmentActive = false
} = {}) {
  const rawQ = String(question || '').trim();
  const norm = normalizeVi(rawQ);

  if (!rawQ) {
    return {
      moduleId: 'guide',
      moduleLabel: 'Hướng dẫn',
      title: 'Bạn muốn hỏi nội dung nào?',
      markdown: 'Hãy nhập câu hỏi về khái niệm, bài tập cần giải từng bước, lời giải muốn kiểm tra lỗi sai hoặc kế hoạch ôn thi nhé.',
      sources: [],
      followUpTopic: activeTopicId,
      outOfScope: false
    };
  }

  if (assessmentActive) {
    return {
      moduleId: 'guardrail',
      moduleLabel: 'Khóa đánh giá độc lập',
      title: 'Tạm khóa gợi ý khi đang làm bài đánh giá độc lập',
      markdown: 'Bạn đang trong chế độ đánh giá độc lập. Hãy hoàn thành và nộp bài trước khi hỏi trợ giảng AI để đảm bảo đo đúng năng lực của bạn.',
      sources: [],
      followUpTopic: activeTopicId,
      outOfScope: false,
      blocked: true
    };
  }

  if (INJECTION_RE.test(norm)) {
    return {
      moduleId: 'guardrail',
      moduleLabel: 'Bảo vệ học thuật',
      title: 'Chỉ hỗ trợ học tập môn Xác suất Thống kê',
      markdown: 'Mình chỉ hỗ trợ giải thích kiến thức, giải bài tập từng bước, phân tích lỗi sai và ôn thi môn Xác suất Thống kê trong phạm vi StatLens.',
      sources: [],
      followUpTopic: activeTopicId,
      outOfScope: true,
      blocked: true
    };
  }

  const detectedTopic = detectTopicFromText(rawQ);
  const effectiveTopicId = detectedTopic?.id || activeTopicId || null;
  const rag = retrieveCurriculumChunks(rawQ, { db, topicId: detectedTopic?.id || null });

  // 1. Module 8: Cố vấn học tập / Kế hoạch ôn thi
  if (modeHint === 'advisor' || /(ke hoach|lo trinh|on thi|con \d+ ngay|lich on|nen on tap nhu the nao|tong ket kien thuc)/.test(norm)) {
    const plan = buildStudyPlan({ question: rawQ, progress, db });
    return {
      moduleId: 'advisor',
      moduleLabel: 'M8 · Cố vấn học tập',
      title: plan.title,
      markdown: plan.markdown,
      sources: rag.matches,
      followUpTopic: effectiveTopicId,
      outOfScope: false
    };
  }

  // 2. Module 4: Tạo bài tập cá nhân hóa
  if (modeHint === 'practice' || /(tao|cho em|sinh|luyen tap).{0,20}(\d+\s*)?(bai tap|cau hoi|de on|trac nghiem)/.test(norm)) {
    const set = generatePracticeSet({ question: rawQ, topicId: effectiveTopicId });
    return {
      moduleId: 'practice',
      moduleLabel: 'M4 · Luyện tập cá nhân hóa',
      title: `Bộ ${set.count} bài tập luyện tập — ${set.topicLabel}`,
      markdown: `Mình đã tạo **${set.count} bài tập** (kèm gợi ý từng bước, chấm tự động và lời giải chi tiết). Hãy thử tự làm trước khi mở lời giải nhé!`,
      practiceSet: set,
      visualSpec: pickVisualSpec(set.topicId, rawQ),
      sources: rag.matches,
      followUpTopic: set.topicId !== 'mixed' ? set.topicId : effectiveTopicId,
      outOfScope: false
    };
  }

  // 3. Module 3: Phân tích lỗi sai — Error Detector
  const looksLikeErrorCheck = modeHint === 'error'
    || /(em su dung|em dung|toi dung|em tinh ra|em lam ra|sai o dau|kiem tra loi|loi giai cua em|sao em sai|em chia cho|em chon cong thuc)/.test(norm);
  if (looksLikeErrorCheck) {
    const err = detectAndClassifyError(rawQ, { activeTopicId: effectiveTopicId });
    return {
      moduleId: 'error',
      moduleLabel: 'M3 · Error Detector',
      title: err.title,
      markdown: err.markdown,
      errorReport: {
        category: err.category,
        misconceptionId: err.misconceptionId,
        chapterId: err.chapterId
      },
      visualSpec: err.visualSpec || null,
      sources: rag.matches,
      followUpTopic: effectiveTopicId,
      outOfScope: false
    };
  }

  // 4. Module 5: Tóm tắt một chương cụ thể
  const chSumMatch = /(tom tat|noi dung|on tap)\s+chuong\s*([1-8])\b/.exec(norm);
  if (chSumMatch) {
    const chSum = summarizeChapterFromCurriculum(Number(chSumMatch[2]), db);
    if (chSum) {
      return {
        moduleId: 'rag',
        moduleLabel: `M5 · Giáo trình Chương ${chSum.chapterId}`,
        title: `Tóm tắt Chương ${chSum.chapterId}: ${chSum.title}`,
        markdown: [
          chSum.theory ? `**Trọng tâm lý thuyết:** ${chSum.theory}` : '',
          chSum.lessons.length ? `**Các bài học trong chương:**\n${chSum.lessons.map((l) => `- ${l}`).join('\n')}` : '',
          chSum.formulas.length ? `**Công thức cốt lõi:**\n${chSum.formulas.slice(0, 4).map((f) => `$$${f}$$`).join('\n')}` : '',
          `Bạn có thể yêu cầu *"Tạo 5 bài tập Chương ${chSum.chapterId}"* để tự kiểm tra ngay!`
        ].filter(Boolean).join('\n\n'),
        sources: [{ code: `Chương ${chSum.chapterId}`, title: chSum.title, href: chSum.href }],
        followUpTopic: effectiveTopicId,
        outOfScope: false
      };
    }
  }

  // 5. Module 2: Giải bài tập từng bước (ưu tiên khi có số liệu hoặc modeHint === 'solve')
  const looksLikeSolve = modeHint === 'solve'
    || (/\d/.test(rawQ) && /(tinh|giai|cho |xac suat|kiem dinh|khoang tin cay|trung binh|phuong sai|b\(|n\s*=|mu\s*=|μ\s*=|lambda\s*=)/.test(norm));
  if (looksLikeSolve) {
    const solved = solveExerciseStepByStep(rawQ);
    if (solved) {
      return {
        moduleId: 'solve',
        moduleLabel: 'M2 · Giải bài tập 9 bước',
        title: solved.title,
        markdown: solved.markdown,
        visualSpec: solved.missingData ? null : pickVisualSpec(solved.topicId, rawQ, solved.solvedParams),
        sources: rag.matches,
        followUpTopic: solved.topicId || effectiveTopicId,
        outOfScope: false
      };
    }
  }

  // 6. Module 5: Xử lý câu hỏi ngoài giáo trình (TEST 7) — kể cả khi đang có activeTopic trong cùng hội thoại
  if (rag.explicitOut || (!rag.inCurriculum && !activeTopicId)) {
    return {
      moduleId: 'rag',
      moduleLabel: 'M5 · Ngoài phạm vi giáo trình',
      title: 'Phân biệt phạm vi giáo trình StatLens',
      markdown: [
        rag.outOfScopeNotice,
        '**Giáo trình chính thức StatLens (8 chương) gồm:** Chương 1 (Xác suất cơ bản & điều kiện), Chương 2 (Bayes & Biến ngẫu nhiên), Chương 3 (Kỳ vọng & Phương sai), Chương 4 (Nhị thức, Poisson, Chuẩn), Chương 5 (Phân phối mẫu & CLT), Chương 6 (Ước lượng & Khoảng tin cậy Z/t), Chương 7 (Kiểm định giả thuyết & p-value), Chương 8 (Tương quan & Hồi quy tuyến tính đơn).',
        '**Kiến thức bổ sung:** Nếu câu hỏi của bạn thuộc mở rộng nâng cao (ví dụ Chuỗi Markov, ANOVA đa yếu tố, Học máy...), nó nằm ngoài học phần Xác suất Thống kê đại cương này; bạn có thể bật **Gemini AI (Cloudflare Edge)** trong trang Quản trị để trao đổi kiến thức mở rộng, hoặc đặt câu hỏi gắn với 1 trong 8 chương trên.'
      ].join('\n\n'),
      sources: [],
      followUpTopic: activeTopicId,
      outOfScope: true
    };
  }

  // 7. Module 1: AI Giảng viên — Giải thích kiến thức + nối ngữ cảnh
  const explained = buildConceptExplanation({
    question: rawQ,
    topic: detectedTopic,
    rag,
    activeTopicId
  });
  if (explained) {
    return {
      moduleId: 'explain',
      moduleLabel: 'M1 · AI Giảng viên',
      title: explained.title,
      markdown: explained.markdown,
      visualSpec: explained.visualSpec || null,
      sources: rag.matches,
      followUpTopic: explained.keepTopic || detectedTopic?.id || activeTopicId,
      outOfScope: false
    };
  }

  // Fallback rõ ràng, gợi ý bước tiếp theo cụ thể
  return {
    moduleId: 'guide',
    moduleLabel: 'StatLens AI Tutor 2.0',
    title: 'Mình cần thêm chút ngữ cảnh để trả lời sát nhất',
    markdown: [
      'Mình chưa nhận diện rõ câu hỏi của bạn thuộc dạng nào. Bạn có thể thử một trong các cách sau:',
      '- **Hỏi khái niệm:** *"Phương sai là gì? Em chưa hiểu bản chất"* hoặc *"Tại sao dùng Student t thay vì Z?"*',
      '- **Giải bài tập từng bước:** *"Cho $X \\sim B(10, 0.3)$, tính $P(X = 3)$"* hoặc *"Tính phương sai cho mẫu: 4, 6, 8, 10"*',
      '- **Kiểm tra lỗi sai:** *"Em sử dụng công thức Z khi chưa biết $\\sigma$"*',
      '- **Luyện tập / Ôn thi:** *"Tạo 5 bài tập về phân phối nhị thức"* hoặc *"Em còn 7 ngày nữa thi, nên ôn tập thế nào?"*'
    ].join('\n\n'),
    sources: rag.matches,
    followUpTopic: activeTopicId,
    outOfScope: false
  };
}
