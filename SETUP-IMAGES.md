# Lưu ảnh sản phẩm trên Vercel

Mỗi màu của sản phẩm có thể có nhiều ảnh (ảnh đầu tiên là ảnh bìa), ngoài ra có "ảnh chung" dùng khi một màu chưa có ảnh riêng.
Có hai cách đưa ảnh lên Vercel. Cả hai đều dùng được cùng lúc, trong admin ô nhập chấp nhận đường dẫn tương đối hoặc địa chỉ đầy đủ.

## Cách 1: ảnh nằm trong dự án (đơn giản, không cần cài thêm)
1. Bỏ ảnh vào thư mục `images/products/` (nên dùng WebP, cạnh dài tối đa khoảng 1600px, mỗi ảnh dưới 300KB).
2. Trong admin, ở màu cần thêm ảnh bấm **Dán đường dẫn**, nhập `images/products/ten-anh.webp`.
3. Đẩy dự án lên GitHub, Vercel tự triển khai và phục vụ ảnh như file tĩnh.
Nhược điểm: mỗi lần thêm ảnh phải sửa dự án và triển khai lại.

## Cách 2: tải ảnh thẳng trong admin lên Vercel Blob
Admin bấm **Tải ảnh lên**, ảnh được nén (WebP, tối đa 1600px) rồi lưu ở Vercel Blob, không cần triển khai lại. Cần làm một lần:
1. Trong Vercel: dự án, tab **Storage**, **Create**, chọn **Blob**, chọn kiểu **Public**, rồi **Connect** vào dự án. Vercel tự thêm biến `BLOB_READ_WRITE_TOKEN`.
2. Settings, **Environment Variables**, thêm hai biến:
   - `FIREBASE_API_KEY` = apiKey trong `js/firebase-config.js`
   - `FIREBASE_PROJECT_ID` = projectId trong `js/firebase-config.js`
3. Có file `package.json` và thư mục `api/` trong dự án (đã có trong gói), triển khai lại.
4. Thử: vào admin, sửa sản phẩm, bấm **Tải ảnh lên**.
Khi chạy trên máy: cài Vercel CLI, chạy `vercel link`, `vercel env pull` rồi `vercel dev` (Live Server không chạy được thư mục `api/`; lúc đó nút tải ảnh báo lỗi và bạn dùng cách 1 hoặc dán địa chỉ ảnh).

Chức năng tải ảnh chỉ cho tài khoản admin Firebase (kiểm tra token và quyền `admins/<UID>` ở phía máy chủ). Ảnh bị xóa trong form rồi lưu sản phẩm thì tệp trên Blob cũng được xóa. Xóa cả sản phẩm thì ảnh Blob vẫn còn (xóa thủ công trong Vercel nếu cần).
Dung lượng và giá của Vercel Blob thay đổi theo gói, bạn kiểm tra trang giá của Vercel trước khi dùng nhiều ảnh.
