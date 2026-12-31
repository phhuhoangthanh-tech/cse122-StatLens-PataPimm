/** Giải nghĩa ký hiệu dùng chung cho L, E, N, S: [ký hiệu, nghĩa kèm ví dụ và đơn vị, mẫu nhận ra trong văn bản]. */
const GLOSSARY = [
  ['Ω', 'Không gian mẫu: tập mọi kết quả có thể của phép thử. Ví dụ gieo xúc xắc: Ω = {1, …, 6}.', /Ω/],
  ['A ∪ B, A ∩ B', '“∪” là A hoặc B (ít nhất một); “∩” là cả A và B. Ví dụ A = chậm, B = lỗi.', /[∪∩]/],
  ['Aᶜ', 'Biến cố đối của A: A không xảy ra. P(Aᶜ) = 1 − P(A).', /ᶜ/],
  ['P(A | B)', 'Xác suất A khi đã biết B: mẫu số chỉ là nhóm B. Ví dụ P(rác | có cờ) xét các thư có cờ.', /P\(\s*[^()|\s][^()|]*\|/],
  ['C(n, k)', 'Số cách chọn k trong n, không kể thứ tự. Ví dụ C(3, 2) = 3 cặp.', /C\(/],
  ['A(n, k)', 'Số cách chọn k trong n, có kể thứ tự. Ví dụ A(3, 2) = 6.', /(?<![A-Za-z_])A\((\d|n)/],
  ['BNN', 'Biến ngẫu nhiên: đại lượng nhận giá trị số theo kết quả phép thử. Ví dụ số request lỗi.', /BNN|biến ngẫu nhiên/i],
  ['PMF', 'Hàm xác suất của biến rời rạc: P(X = x) cho từng giá trị x. Ví dụ P(X = 0) = 0,5.', /PMF/],
  ['CDF, F(x)', 'Hàm phân phối tích lũy F(x) = P(X ≤ x), từ 0 đến 1. Ví dụ F(1) = P(X ≤ 1).', /CDF|F\(/],
  ['f(x)', 'Hàm mật độ của biến liên tục: xác suất là diện tích dưới f, không phải chiều cao f.', /(?<![A-Za-z])f\(/],
  ['E(X)', 'Kỳ vọng: trung bình dài hạn, cùng đơn vị với X. Ví dụ nhận 100 nghìn đồng với xác suất 0,3 thì E(X) = 30 nghìn đồng.', /(?<![A-Za-z])E\(/],
  ['Var', 'Phương sai: trung bình bình phương độ lệch quanh kỳ vọng; đơn vị là bình phương đơn vị gốc (ms²).', /Var(?![A-Za-zÀ-ỹ])/],
  ['Cov', 'Hiệp phương sai: hai biến cùng lệch cùng chiều (dương) hay ngược chiều (âm).', /Cov(?![A-Za-z])/],
  ['ρ, r', 'Hệ số tương quan tuyến tính, không có đơn vị, nằm từ −1 đến 1 (r tính từ mẫu).', /ρ|hệ số tương quan/i],
  ['λ', 'Số sự kiện trung bình trong một đơn vị thời gian. Ví dụ λ = 3 request mỗi phút.', /λ/],
  ['μ', 'Trung bình thật của tổng thể, cùng đơn vị dữ liệu. Ví dụ μ = 60 ms.', /μ/],
  ['σ', 'Độ lệch chuẩn tổng thể: mức phân tán của từng quan sát, cùng đơn vị dữ liệu. Ví dụ σ = 12 ms.', /σ/],
  ['x̄', 'Trung bình của mẫu đã thu, cùng đơn vị dữ liệu. Ví dụ mẫu 2, 4, 6 giây có x̄ = 4 giây.', /x̄|X̄/],
  ['p̂', 'Tỷ lệ tính từ mẫu. Ví dụ 40 thành công trong 100 lượt: p̂ = 0,4.', /p̂/],
  ['SE', 'Sai số chuẩn: độ dao động của một thống kê (như trung bình mẫu) qua các lần lấy mẫu. Ví dụ σ = 12 ms, n = 16 thì SE = 3 ms.', /(?<!S)SE(?![A-Za-z])/],
  ['Φ', 'Hàm phân phối của chuẩn tắc: Φ(z) = P(Z ≤ z). Ví dụ Φ(1) ≈ 0,8413.', /Φ/],
  ['χ²', 'Phân phối khi bình phương, dùng cho phương sai mẫu; giá trị không âm.', /χ²/],
  ['df', 'Bậc tự do: số giá trị còn được tự do thay đổi sau ràng buộc. Ví dụ 10 số đã biết trung bình thì df = 9.', /(?<![A-Za-z])df(?![A-Za-z])|bậc tự do/i],
  ['KTC (CI)', 'Khoảng tin cậy: khoảng ước lượng cho tham số tổng thể ở mức tin cậy đã chọn, cùng đơn vị tham số.', /KTC|(?<![A-Za-z])CI(?![A-Za-z])|khoảng tin cậy/i],
  ['PI', 'Khoảng dự đoán cho một quan sát mới; rộng hơn khoảng tin cậy của trung bình.', /(?<![A-Za-z\\])PI(?![A-Za-z])|[Kk]hoảng dự đoán/],
  ['ME', 'Sai số biên: nửa độ rộng khoảng tin cậy. Ví dụ 50 ± 2 ms thì ME = 2 ms.', /(?<![A-Za-z])ME(?![A-Za-z])|sai số biên/i],
  ['H₀, H₁', 'H₀ là giả thuyết gốc đem kiểm; H₁ là điều cần tìm bằng chứng. Ví dụ H₀: μ = 250 g, H₁: μ < 250 g.', /H₀|H₁/],
  ['α', 'Mức ý nghĩa chọn trước khi xem dữ liệu: xác suất bác bỏ H₀ khi H₀ đúng. Thường 0,05.', /α/],
  ['β', 'Trong kiểm định: xác suất bỏ sót khi H₁ đúng. Trong hồi quy: β₁ là hệ số góc thật của tổng thể.', /β/],
  ['TPR', 'Tỷ lệ phát hiện đúng (độ nhạy, recall): tỷ lệ bị gắn cờ trong nhóm thật sự dương tính.', /TPR/],
  ['FPR', 'Tỷ lệ báo nhầm: tỷ lệ bị gắn cờ trong nhóm thật sự âm tính.', /FPR/],
  ['ŷ', 'Giá trị y do đường hồi quy dự đoán, cùng đơn vị với y. Phần dư là y − ŷ.', /ŷ/],
  ['Sxx, Sxy', 'Sxx = Σ(xᵢ − x̄)²; Sxy = Σ(xᵢ − x̄)(yᵢ − ȳ). Hệ số góc b = Sxy / Sxx.', /S_?\{?x[xy]/],
  ['SSE, SST, R²', 'SSE: tổng bình phương phần dư; SST: tổng bình phương quanh ȳ; R² = 1 − SSE/SST, không đơn vị.', /SSE|SST|R²/],
  ['ω', 'Một kết quả cụ thể trong Ω. Ví dụ ω = “ra mặt 3”.', /ω/],
  ['z*, t*', 'Giá trị tới hạn để lập khoảng. Ví dụ z* = 1,96 cho mức tin cậy 95%; t* phụ thuộc df.', /[zt]\*/],
  ['z₀', 'Hệ số tra bảng hoặc thống kê z tính theo giả thuyết H₀, không có đơn vị.', /z₀/],
  ['s², SD', 's² là phương sai mẫu (đơn vị bình phương, ví dụ ms²); SD là độ lệch chuẩn, cùng đơn vị dữ liệu.', /s²|(?<![A-Za-z])SD(?![A-Za-z])/],
  ['ȳ, b₁', 'ȳ là trung bình của y trong mẫu; b₁ là hệ số góc ước lượng từ mẫu (đơn vị y trên một đơn vị x).', /ȳ|b₁/],
  ['CLT', 'Định lý giới hạn trung tâm: với n đủ lớn, trung bình mẫu dao động gần chuẩn.', /CLT/],
  ['OLS', 'Bình phương tối thiểu: chọn đường có tổng bình phương phần dư nhỏ nhất.', /OLS/],
  ['MSE', 'Sai số bình phương trung bình, đơn vị bình phương. Ví dụ MSE = phương sai + chệch².', /MSE/],
  ['TP, FP, FN, TN', 'Đúng dương tính, báo nhầm, bỏ sót, đúng âm tính: bốn ô đếm của bộ lọc (đơn vị: số trường hợp).', /(?<![A-Za-z])(TP|FP|FN|TN)(?![A-Za-z])/],
  ['π', 'Tỷ lệ nền: phần dương tính trong toàn bộ, trước khi xét cảnh báo. Ví dụ π = 1% thư rác.', /π\s*[=từ]/],
  ['ε, θ', 'ε là sai số ngẫu nhiên quanh mô hình; θ là tham số chưa biết cần ước lượng.', /[εθ]/],
  ['SLA', 'Cam kết mức dịch vụ. Ví dụ phản hồi không quá 0,35 giây.', /SLA/],
  ['x₀', 'Giá trị đầu vào cụ thể tại đó ta ước lượng trung bình hoặc dự đoán một quan sát mới.', /x₀/]
];

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const symbolsIn = (text) => GLOSSARY.filter(([, , seen]) => seen.test(text));

export function glossaryHtml(text) {
  const used = symbolsIn(text);
  if (!used.length) return '';
  return `<details class="mt-2" data-glossary><summary>Giải nghĩa ký hiệu trong bài (${used.map(([s]) => esc(s)).join(', ')})</summary><ul>${used.map(([s, d]) => `<li><code>${esc(s)}</code>: ${esc(d)}</li>`).join('')}</ul></details>`;
}
