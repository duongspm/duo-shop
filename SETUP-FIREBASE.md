# Cài đặt Firebase cho Urban Pulse

Chưa làm các bước này thì trang vẫn chạy "chế độ thử" bằng localStorage (dữ liệu chỉ nằm trong trình duyệt). Làm xong thì khách đặt hàng được thật và admin nhận đơn thật.
Dùng gói Spark (miễn phí) là đủ. Bản này CHƯA dùng Firebase Storage (hiện yêu cầu gói trả phí), ảnh sản phẩm vẫn để trong thư mục `images/`.

## 1. Tạo dự án và ứng dụng web
1. Vào https://console.firebase.google.com, tạo dự án mới.
2. Trong dự án: Project settings, mục "Your apps", thêm ứng dụng Web (biểu tượng `</>`).
3. Copy 4 giá trị `apiKey`, `authDomain`, `projectId`, `appId` vào file `js/firebase-config.js`.
   (apiKey của web app không phải bí mật, bảo mật nằm ở quy tắc Firestore ở bước 4.)

## 2. Bật đăng nhập email và mật khẩu (chỉ cho admin)
1. Build, Authentication, Get started, tab Sign-in method, bật **Email/Password**.
2. Tab Users, **Add user**: nhập email và mật khẩu của bạn. Đây là tài khoản admin cố định, trang không có chỗ đăng ký.
3. Copy **User UID** của tài khoản vừa tạo (cột "User UID").

## 3. Tạo Firestore và cấp quyền admin
1. Build, Firestore Database, Create database, chọn production mode và vùng gần Việt Nam (ví dụ asia-southeast1).
2. Tạo collection tên **admins**, tài liệu có Document ID = **User UID** ở bước 2, thêm một trường bất kỳ (ví dụ `role` = `admin`).
   Chỉ tài liệu này mới cho tài khoản quyền quản trị.

## 4. Đăng quy tắc bảo mật
1. Firestore Database, tab **Rules**, xóa nội dung cũ, dán toàn bộ file `firestore.rules`, bấm Publish.
2. Nên thử bằng Rules Playground trong console sau khi đăng.

## 5. Chạy thử
1. Mở `admin/index.html` bằng Live Server, đăng nhập bằng tài khoản ở bước 2.
2. Vào **Sản phẩm**, bấm **Dữ liệu mẫu** để nạp 8 sản phẩm mẫu lên Firestore (hoặc tự thêm sản phẩm).
3. Mở trang chủ, đặt thử một đơn, rồi xem đơn ở admin.
4. Khi đưa lên mạng: Authentication, Settings, **Authorized domains**, thêm tên miền của bạn (ví dụ `urbanpulse.vercel.app`).

## Đổi mật khẩu admin
- Đang đăng nhập: thanh bên trái, nút **Đổi mật khẩu** (nhập mật khẩu hiện tại và mật khẩu mới, ít nhất 8 ký tự).
- Quên mật khẩu: ở màn hình đăng nhập bấm **Quên mật khẩu?**, thư đặt lại gửi tới email admin.
- Đổi email hoặc thêm admin thứ hai: tạo user mới trong Authentication rồi tạo thêm tài liệu `admins/<UID mới>`.

## Khách hàng
Không có đăng nhập cho khách: khách đặt hàng không cần tài khoản. Sau khi đặt, đơn lưu trong trình duyệt của khách và xem lại ở trang **Tra cứu đơn** (`track.html`), hoặc bằng đường dẫn `checkout.html?order=...` hiện trên trang xác nhận.
Muốn thêm tài khoản khách (đăng ký bằng email hoặc Google) để xem đơn trên mọi thiết bị thì làm ở bước sau.

## Lưu ý an toàn
- Quy tắc cho phép khách tạo đơn nhưng không đọc được danh sách đơn của người khác. Mỗi đơn có mã tài liệu dài ngẫu nhiên, ai có đường dẫn đó thì xem được đơn đó, nên đừng đăng đường dẫn đơn lên nơi công khai.
- Giá trong đơn do trình duyệt khách gửi lên, quy tắc không kiểm lại với giá sản phẩm. Admin luôn đối chiếu đơn trước khi xác nhận.
- Tồn kho chỉ bị trừ khi admin bấm "Xác nhận và đóng gói", nên hai khách có thể cùng đặt món cuối cùng. Admin xử lý khi xác nhận.
- Đừng bỏ thư mục `admin/` lên mạng nếu chưa làm xong các bước trên.
