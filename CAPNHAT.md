# Gói cập nhật: Firebase (đăng nhập admin, Firestore) và tra cứu đơn

Giải nén đè lên thư mục gốc dự án. Commit Git trước khi chép đè để xem `git diff`.

## File MỚI
- `SETUP-FIREBASE.md` : hướng dẫn cài đặt từng bước (đọc trước)
- `firestore.rules` : quy tắc bảo mật Firestore (dán vào console)
- `js/firebase-config.js` : nơi dán cấu hình Firebase (để trống = chế độ thử)
- `js/firebase-init.js` : nạp và khởi tạo Firebase
- `admin/js/auth.js` : đăng nhập admin (email, mật khẩu), đổi mật khẩu, quên mật khẩu, đăng xuất
- `track.html`, `js/track.js`, `css/track.css` : trang Tra cứu đơn cho khách (không cần đăng nhập)

## File ĐÃ SỬA (ghi đè)
- `js/boot.js` : nạp Firebase, chờ dữ liệu và đăng nhập trước khi chạy script trang
- `js/store.js`, `js/orders.js` : lưu Firestore khi đã cấu hình, localStorage khi chưa (cùng một bộ hàm)
- `js/checkout.js` : tạo đơn bất đồng bộ, báo lỗi khi gửi thất bại, không còn trừ kho lúc đặt hàng
- `admin/index.html`, `admin/products.html`, `admin/orders.html`, `admin/admin.css`, `admin/inc/sidebar.html`
- `admin/js/dashboard.js`, `admin/js/products.js`, `admin/js/orders.js`
- `inc/header.html`, `inc/footer.html` : liên kết "Tra cứu đơn" trỏ tới track.html
- `README.md`

## Thay đổi cách trừ tồn kho
Tồn kho trừ khi admin bấm "Xác nhận và đóng gói", trả lại khi hủy đơn đã xác nhận (không để khách tự sửa tồn kho).

## Nếu bạn đã tự sửa một trong các file ở trên
Đừng ghi đè file đó, gửi lại để mình ghép phần thay đổi vào.
