# Gói cập nhật: trang thanh toán

Giải nén đè lên thư mục gốc dự án (đường dẫn trong gói khớp với dự án). Commit Git trước khi chép đè để xem `git diff`.

## File MỚI
- `checkout.html` : trang thanh toán và xác nhận đơn
- `css/checkout.css` : giao diện trang thanh toán
- `js/checkout.js` : biểu mẫu, kiểm tra dữ liệu, tạo đơn, hiện mã VietQR
- `js/config.js` : CẤU HÌNH cửa hàng (tài khoản ngân hàng, phí giao hàng). PHẢI điền thông tin thật
- `js/orders.js` : lưu đơn hàng trong localStorage (sau này thay bằng Firestore)

## File ĐÃ SỬA (ghi đè)
- `js/cart.js` : nút "Thanh toán" chuyển sang checkout.html; thêm hàm `UP.cart.clear()` và sự kiện `cart:change`
- `README.md` : cập nhật danh sách file

## Việc bạn cần làm
1. Mở `js/config.js`, điền mục `bank` (mã ngân hàng, số tài khoản, tên chủ tài khoản). Chưa điền thì trang chỉ báo "chưa cấu hình", không tạo mã QR.
2. Kiểm tra mục `shipping`: phí 30.000đ, 50.000đ, miễn phí từ 500.000đ và thời gian giao là GIÁ TRỊ MẪU.

## Nếu bạn đã tự sửa js/cart.js
Đừng ghi đè. Gửi lại file của bạn, mình sẽ ghép phần thay đổi vào.
