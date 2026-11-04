# Urban Pulse

Trang bán hàng streetwear (HTML, CSS, JavaScript thuần + GSAP, ScrollTrigger, Three.js).

## Chạy trên máy
Mở thư mục bằng VS Code, cài tiện ích **Live Server**, bấm "Go Live" ở `index.html`.
Không mở trực tiếp bằng đường dẫn `file://`, vì ảnh trong cảnh 3D cần chạy qua máy chủ (http).

## Cấu trúc
- `index.html`: trang chủ
- `css/main.css`: biến màu, reset, chữ, bố cục chung
- `css/components.css`: menu, nút, thẻ sản phẩm, form, các khu vực trang
- `css/home.css`: hiệu ứng riêng trang chủ (cảnh 3D, thang máy, dải chữ)
- `js/mock-data.js`: dữ liệu sản phẩm mẫu (sau này thay bằng Firebase)
- `js/main.js`: hiển thị sản phẩm, lọc, menu, tìm kiếm, bản tin
- `js/animations.js`: hiệu ứng GSAP và ScrollTrigger
- `js/three-scene.js`: cảnh 3D tham quan cửa hàng và áo 3D ở hero
- `images/`: ảnh WebP (đã nén) và `og-cover.jpg` cho chia sẻ mạng xã hội

## Việc cần thay bằng dữ liệu thật
- Sản phẩm: sửa `js/mock-data.js` (điền `image:'images/ten-anh.webp'` để hiện ảnh thật).
- Chân trang: địa chỉ, hotline, tên công ty, số giấy phép (trong ngoặc vuông ở `index.html`).
- Tên miền: `canonical`, `og:url`, `og:image` đang là `urbanpulse.vercel.app`.
- Liên kết Zalo và hotline (nút nổi) đang là `#`.

## Đưa lên Vercel
Đẩy thư mục lên GitHub rồi import vào Vercel (không cần cấu hình build), hoặc dùng `vercel` trong thư mục dự án.
