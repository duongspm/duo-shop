# Urban Pulse

Trang bán hàng streetwear (HTML, CSS, JavaScript thuần + GSAP, ScrollTrigger, Three.js).

## Chạy trên máy
Mở thư mục bằng VS Code, cài tiện ích **Live Server**, bấm "Go Live" ở `index.html`.
Không mở trực tiếp bằng đường dẫn `file://`, vì ảnh trong cảnh 3D cần chạy qua máy chủ (http).

## Phần dùng chung (thư mục `inc/`)
Header, footer, khung đăng ký, giỏ hàng, thông báo và nút nổi nằm trong `inc/*.html`. Mỗi trang chỉ ghi
`<div data-include="inc/header.html"></div>`, `js/boot.js` sẽ thay bằng nội dung file rồi nạp script theo thứ tự.
Sửa menu hay chân trang chỉ cần sửa một file. Trang mới: copy `product-detail.html`, đổi phần giữa và dòng `data-scripts` trên `<body>`.
Lưu ý SEO: phần dùng chung được nạp bằng JavaScript. Google đọc được, nhưng nếu muốn HTML tĩnh hoàn toàn thì dùng bước build ghép trước khi lên Vercel.

## Thông báo
`UP.toast('Nội dung',{type:'success|error|info',title,action:{label,onClick}})` và `UP.modal({title,body,actions})` (file `js/notify.js`), dùng được ở mọi trang.

## Firebase
Làm theo `SETUP-FIREBASE.md` để bật đăng nhập admin (email và mật khẩu), Firestore và quy tắc bảo mật (`firestore.rules`). Chưa làm thì trang chạy chế độ thử bằng localStorage.

## Ảnh sản phẩm
Xem `SETUP-IMAGES.md`: ảnh để trong `images/products/` hoặc tải thẳng trong admin lên Vercel Blob (`api/upload.js`, cần `package.json`).

## Trang quản trị (`admin/`)
Mở `admin/index.html` (Live Server). Tổng quan, Sản phẩm (thêm, sửa, ẩn, xóa, sao lưu JSON), Đơn hàng (lọc, đổi trạng thái, xuất CSV).
Hiện chạy bằng localStorage của trình duyệt: sửa sản phẩm ở admin thì cửa hàng đổi theo ngay trong cùng trình duyệt, đơn khách đặt hiện ở admin.
CHƯA có đăng nhập, nên chưa được đưa lên mạng thật. Bước sau: Firebase Authentication và Firestore.

## Cấu trúc
- `admin/`: trang quản trị (`index.html`, `products.html`, `categories.html`, `orders.html`, `admin.css`, `js/`, `inc/`)
- `inc/`: header, footer, newsletter, overlays (giỏ hàng, toast, modal, nút nổi)
- `index.html`: trang chủ
- `checkout.html`: trang thanh toán (thông tin nhận hàng, vận chuyển, VietQR hoặc COD, xác nhận đơn)
- `shop.html`: trang Shop (lọc, sắp xếp, tìm kiếm; địa chỉ dạng `shop.html?cat=ao&sort=price-asc`)
- `product-detail.html`: trang chi tiết sản phẩm (mở bằng `product-detail.html?p=<slug>`)
- `css/main.css`: biến màu, reset, chữ, bố cục chung
- `css/components.css`: menu, nút, thẻ sản phẩm, form, các khu vực trang
- `css/home.css`: hiệu ứng riêng trang chủ (cảnh 3D, thang máy, dải chữ)
- `css/checkout.css`: riêng trang thanh toán
- `css/shop.css`: riêng trang Shop
- `css/pdp.css`: riêng trang chi tiết sản phẩm
- `js/mock-data.js`: dữ liệu sản phẩm mẫu, gồm sản phẩm + biến thể (màu x size, tồn kho riêng). Sau này thay bằng Firebase
- `js/ui.js`: dùng chung mọi trang (thẻ sản phẩm, menu, tìm kiếm)
- `js/boot.js`: nhúng `inc/` và nạp script theo thứ tự
- `js/notify.js`: toast và modal
- `js/cart.js`: giỏ hàng lưu `localStorage`
- `js/home.js`: trang chủ (hiển thị sản phẩm, lọc, bản tin)
- `js/config.js`: cấu hình cửa hàng (ngân hàng VietQR, phí giao hàng). Điền thông tin thật trước khi chạy thật
- `js/store.js`: kho sản phẩm trong localStorage (admin sửa, cửa hàng đọc)
- `js/orders.js`: lưu đơn hàng (localStorage, sau này Firestore)
- `js/checkout.js`: logic thanh toán
- `js/shop.js`: logic trang Shop
- `js/product.js`: trang chi tiết (ảnh, màu, size, thêm giỏ, SEO)
- `js/animations.js`: hiệu ứng GSAP và ScrollTrigger
- `js/three-scene.js`: cảnh 3D tham quan cửa hàng và áo 3D ở hero
- `images/`: ảnh WebP (đã nén) và `og-cover.jpg` cho chia sẻ mạng xã hội

## Việc cần thay bằng dữ liệu thật
- Sản phẩm: sửa `js/mock-data.js`. Điền ảnh vào `images:['images/ten-anh.webp']` của từng màu để hiện ảnh thật. Mô tả, chất liệu, bảng size, xuất xứ hiện là NỘI DUNG MẪU.
- Chân trang: địa chỉ, hotline, tên công ty, số giấy phép (trong ngoặc vuông ở `index.html`).
- Tên miền: `canonical`, `og:url`, `og:image` đang là `urbanpulse.vercel.app`.
- Liên kết Zalo và hotline (nút nổi) đang là `#`.

## Đưa lên Vercel
Đẩy thư mục lên GitHub rồi import vào Vercel (không cần cấu hình build), hoặc dùng `vercel` trong thư mục dự án.
