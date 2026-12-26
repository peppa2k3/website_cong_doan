# Soạn tin với Tiptap 3

## Triển khai

- Dùng Node.js 24. Chạy `npm ci` trong cả backend và frontend. Chạy `npm run build` trong frontend.
- Nâng cấp đồng thời API và giao diện. Khởi động lại backend và thay bản web tĩnh bằng nội dung mới của `frontend/dist`. Backend cũ sẽ lọc mất định dạng mới.
- Giữ nguyên MongoDB, hai thư mục tải lên và cấu hình môi trường. Sao lưu trước khi cập nhật. Không cần chạy seed hoặc chuyển đổi đồng loạt dữ liệu.
- Nếu đang dùng gói Windows đã đóng sẵn, phải đóng gói lại cả hai phần. Chỉ đổi nhánh Git không thay đổi thư mục cài đặt riêng của gói đó.

## Quy trình biên tập

Vào **Quản trị → Tin tức → Đăng tin mới** hoặc chọn biểu tượng sửa. Tài khoản phải có quyền quản lý tin. Trình soạn thảo có trang riêng. Dùng **Ẩn thiết lập** để mở rộng vùng viết. Trên điện thoại có thể vuốt ngang mỗi hàng công cụ.

- Chọn văn bản để đặt phông, cỡ chữ (px), màu và kiểu chữ. Đặt con trỏ trong đoạn để căn lề, giãn dòng hoặc thay đổi khoảng cách sau đoạn.
- Nhấn **Ảnh**, dán tệp ảnh hoặc thả ảnh vào nội dung. Mỗi lượt nhận tối đa 12 ảnh JPG, PNG, GIF hoặc WebP. Kích thước mỗi tệp tuân theo giới hạn máy chủ. Có thể chèn lại ảnh từ thư viện công khai. Tệp đã tải lên có URL công khai ngay cả khi bài còn là bản nháp. Không dùng cho tài liệu mật.
- Chọn ảnh rồi kéo góc dưới phải hoặc chỉnh phần trăm. Muốn ghép hai ảnh, chèn liền nhau trong cùng đoạn, chọn **Xếp cùng hàng** cho mỗi ảnh. Chú thích hiển thị dưới ảnh. Văn bản thay thế dành cho trình đọc màn hình.
- Chọn **Bảng** rồi chọn số cột. Đặt con trỏ trong bảng để thêm hoặc xóa hàng, cột, kéo chỉnh độ rộng. Chọn nhiều ô liền nhau để gộp.
- Khi dán từ bên ngoài, chỉ giữ các định dạng được hỗ trợ. Hãy tải lại ảnh từ Word nếu ảnh không được dán cùng văn bản. Ảnh dẫn từ website khác có thể hết hạn. Kiểm tra hai chế độ xem trước và liên kết trước khi đăng.
- Ảnh bìa có thể hiển thị toàn bộ hoặc cắt theo vị trí đã chọn. Có thể bỏ ảnh đầu bài nếu trùng với ảnh nội dung.

## Lưu và khôi phục

Bản tạm tự lưu trong sessionStorage của tab theo tài khoản và bài viết. Khi tải lại, chọn **Khôi phục** hoặc **Bỏ bản tạm**. Bản tạm có thể mất khi đóng tab hoặc nếu trình duyệt chặn lưu trữ. Chọn **Lưu nháp** để lưu trên máy chủ. Với bài đã đăng, **Cập nhật** thay nội dung công khai và **Chuyển về nháp** sẽ ẩn bài sau khi xác nhận.

## Kiểm tra trước khi đưa lên website

1. Thử một bài cũ có ảnh 50%, danh sách và chú thích. Kiểm tra bản sao trước khi sửa bài thật.
2. Soạn bài có căn giữa và căn đều, chèn bảng, chỉnh cỡ ảnh, thay ảnh đại diện. Tải lại sau khi thấy thông báo lưu tạm, khôi phục, lưu nháp và mở lại.
3. Đăng trên môi trường thử, kiểm tra định dạng và phóng to ảnh trên máy tính lẫn điện thoại. Xác nhận thanh lọc Hoạt động vẫn phản ánh đúng chuyên mục trên URL.
4. Trong backend, chạy `node --test test/newsFormatting.test.js` để kiểm tra bộ lọc. Bộ kiểm thử đầy đủ cần TEST_MONGO_URI trỏ đến MongoDB cục bộ dùng cho thử nghiệm.
