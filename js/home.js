/* Urban Pulse: trang chủ: hiển thị sản phẩm, lọc, bản tin, khởi chạy hiệu ứng. */
(function(){
UP.hasG=!!(window.gsap&&window.ScrollTrigger);
const grid=document.getElementById('productGrid');
grid.innerHTML=UP.products.map(UP.cardHTML).join('');
const cards=[...grid.querySelectorAll('.card')];

/* 2. Lọc theo danh mục, bản tin */
function filt(f){document.querySelectorAll('#chips .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));cards.forEach(c=>c.hidden=f!=='all'&&c.dataset.cat!==f)}
document.querySelectorAll('#chips .chip').forEach(b=>b.onclick=()=>filt(b.dataset.f));
document.querySelectorAll('.cat').forEach(a=>a.addEventListener('click',()=>filt(a.dataset.go)));


if(UP.initAnimations)UP.initAnimations();
})();
