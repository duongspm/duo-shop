# Gói cập nhật: quản lý danh mục và nhiều ảnh sản phẩm (lưu trên Vercel)

Giải nén đè lên thư mục gốc dự án. Commit Git trước khi chép đè để xem `git diff`.

## File MỚI
- `admin/categories.html`, `admin/js/categories.js` : quản lý danh mục
- `admin/js/upload.js` : nén ảnh và tải lên Vercel Blob
- `api/upload.js` : Vercel Function nhận ảnh, chỉ cho admin Firebase
- `package.json` : khai báo thư viện `@vercel/blob` cho Function
- `SETUP-IMAGES.md` : hướng dẫn lưu ảnh trên Vercel (đọc trước)
- `images/products/.gitkeep` : thư mục để ảnh sản phẩm

## File ĐÃ SỬA (ghi đè)
- `js/store.js` : thêm danh mục, hàm ảnh (`UP.imagesFor`, `UP.cover`, `UP.allImages`)
- `js/ui.js`, `js/product.js`, `js/shop.js`, `js/home.js`, `index.html`, `css/home.css` : danh mục và ảnh lấy từ dữ liệu
- `admin/js/products.js`, `admin/products.html`, `admin/admin.css`, `admin/inc/sidebar.html`
- `firestore.rules` : thêm quy tắc cho danh mục (nhớ đăng lại trong Firestore console)
- `README.md`

## Việc bạn cần làm
1. Đăng lại `firestore.rules` trong Firebase console (có thêm phần categories).
2. Muốn tải ảnh thẳng trong admin: làm theo `SETUP-IMAGES.md` (tạo Blob store, thêm 2 biến môi trường, triển khai lại).
   Chưa làm thì vẫn dùng được cách dán đường dẫn ảnh trong `images/products/`.

## Nếu bạn đã tự sửa một trong các file ở trên
Đừng ghi đè file đó, gửi lại để mình ghép phần thay đổi vào.
