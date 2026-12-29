# Claude Code · StatLens SV1

@AGENTS.md

Nếu chưa thấy nội dung luật chung, đọc trực tiếp AGENTS.md. Đọc lại docs/agent/SV1-HANDOFF.md trên đĩa khi bắt đầu và khi tiếp quản. Không tự chạy nhiệm vụ cũ khi chưa được giao.

1. Xác minh Anti đã dừng, đúng thư mục, nhánh, HEAD, phiên Start của Phú. Đọc cả thay đổi chưa stage, đã stage và tệp mới. Tóm tắt 3 dòng về phần đã có, việc tiếp theo và phạm vi dự kiến sửa.
2. Chia theo mục tiêu nhỏ có thể kiểm thử. Trước khi sửa, thêm mục ĐANG LÀM vào bàn giao, ghi tệp/hàm và test dự kiến. Gắn mã bài khi làm giáo trình. Không chờ sắp hết token.
3. Sau mỗi lần sửa quan trọng, kiểm tra diff so với bản đầu phiên. Sau mỗi nhóm nhỏ hoặc chương, chạy test, thêm mục tiến độ và bước tiếp theo. Khi ngữ cảnh gần đầy, ưu tiên kết thúc bước dở, không mở refactor mới.
4. Khi chuyển Anti, dừng các tác vụ tự ghi do mình khởi chạy. Chạy Check đúng tên phiên, ghi cả cảnh báo, lỗi còn lại và đoạn chưa hoàn chỉnh. Chỉ ghi ĐÃ DỪNG sau khi kết thúc ghi. Không tự commit hay đồng bộ remote.
5. Khi nhận lại từ Anti, review những dòng mất, event listener, ID bài, dữ liệu lưu, import động và test bị thay đổi. Nếu thấy mất chức năng, giữ cả hai bản và báo trước khi sửa vùng tranh chấp.
