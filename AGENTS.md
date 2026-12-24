# AGENTS.md

StatLens: trang học Xác suất Thống kê, HTML/CSS và JavaScript ES Modules thuần, không build. Dữ liệu mẫu ở `db.json`, trạng thái người dùng ở LocalStorage.

## Chạy và kiểm thử
- Mở bằng một máy chủ tĩnh bất kỳ tại thư mục gốc (ES Modules không chạy qua `file://`).
- `node --test tests/`

## Quy tắc
- Làm việc trên nhánh `dev`; chỉ push khi chủ dự án cho phép.
- Không đổi framework; giữ route, khóa LocalStorage và dữ liệu cũ của người học.
- JavaScript ưu tiên higher-order function và callback.
- Escape mọi nội dung người dùng; không đưa khóa bí mật vào mã; không giả lập AI/API thành thật.
- Ghi nghiệm thu trung thực: PASS chỉ khi đã chạy thật.

## Tài liệu
- `docs/MASTER_PROMPT.md`: đặc tả hiện hành (V10.1).
- `docs/CURRICULUM_AUDIT.md`: trạng thái từng gate.
- `docs/DEVELOPER_LEARNING_GUIDE.md`: tài liệu học mã cho sinh viên.
- `docs/RESEARCH.md`: đề cương thực nghiệm (chưa chạy).
- `docs/archive/`: tài liệu các đợt trước.
