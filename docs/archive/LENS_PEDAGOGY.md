# Cơ sở sư phạm LENS × Error DNA (StatLens)

> **Lưu ý trung thực:** LENS không được tuyên bố là một lý thuyết sư phạm mới đã kiểm chứng độc lập. Đóng góp của StatLens là tích hợp các nguyên lý dạy học thống kê có căn cứ vào một hành trình thống nhất trên nền 8 chương giáo trình tiếng Việt, kết nối với hệ thống chẩn đoán lỗi Error DNA.

## 1. Bốn giai đoạn LENS và ánh xạ sản phẩm

| Giai đoạn | Mục tiêu sư phạm | Hiện thực hóa trên StatLens | Minh chứng đo được |
|---|---|---|---|
| **L — Locate** | Đặt câu hỏi thực tiễn & kích hoạt dự đoán | Tình huống Việt Nam/AI, câu hỏi quyết định, dự đoán trước khi hiện đáp án | Lựa chọn dự đoán & nhận diện lệch trực giác |
| **E — Explore** | Khám phá bằng chứng qua dữ liệu & mô phỏng | Distribution Explorer, Bayes Lab (1.000 email), CLT Lab, Calculator, Hypothesis Test, OLS Mini-Lab | Tương tác có mục tiêu, phân biệt mô hình vs mẫu |
| **N — Navigate** | Chuẩn hóa ký hiệu, công thức và giả định | Công thức KaTeX, điều kiện áp dụng (Z vs t, df, base rate, ngoại suy), PDF giáo trình 8 chương | Chọn đúng công thức và nêu được giả định |
| **S — Solve & Transfer** | Giải quyết tình huống & vận dụng độc lập | Câu hỏi tình huống (có gợi ý theo tầng) + câu hỏi chuyển giao mới **tắt gợi ý trước khi nộp** | Phân tách số câu đúng độc lập vs có gợi ý, transfer đạt, lịch ôn 1–3–7 ngày |

## 2. Bản đồ 8 chương (giữ nguyên ID 1–8 trong `db.json`)

| Chương | Bài LENS | Công cụ / Lab tái sử dụng | Trạng thái dữ liệu |
|---|---|---|---|
| CH01 | Khoanh bừa trắc nghiệm & xung khắc vs độc lập | Distribution Explorer (Nhị thức) | `synthetic` |
| CH02 | **Bayes Lab**: AI lọc thư rác có đáng tin? | Bayes Lab tích hợp (1.000 email) | `synthetic` (tham khảo UCI SMS Spam DOI) |
| CH03 | Hai phương án cùng trung bình, khác rủi ro | Stats Calculator (`ds-spending`) | `synthetic` / `demo` |
| CH04 | **Hành trình cà phê 1/4**: N(250, 2.2²) đạt chuẩn? | Distribution Explorer (Cà phê 250g) | `demo` |
| CH05 | **Hành trình cà phê 2/4 + CLT Lab**: Mẫu 16 gói & SE | CLT Lab tích hợp + Calculator (`ds-quality`) | `demo` + `synthetic` |
| CH06 | **Hành trình cà phê 3/4**: KTC 95% Student t (df=15) | Stats Calculator (`ds-quality`) | `demo` |
| CH07 | **Hành trình cà phê 4/4 + A/B**: Kiểm định 1 phía & transfer không bác bỏ | Hypothesis Test (`ds-quality`) + A/B mini-lab + Detective | `demo` + `synthetic` |
| CH08 | Dự đoán thời gian huấn luyện AI (OLS & ngoại suy) | OLS Scatter + Residual Mini-Lab | `synthetic` |

## 3. Tài liệu nguồn

Xem đầy đủ bảng nguồn, vai trò và giới hạn chứng cứ tại trang công khai `pages/visitor/methodology.html` và module `js/modules/lens-content.js` (`SOURCES`).
