/* Urban Pulse: trang chủ: hiển thị sản phẩm, lọc, bản tin, khởi chạy hiệu ứng. */
(function(){
UP.hasG=!!(window.gsap&&window.ScrollTrigger);
const grid=document.getElementById('productGrid');
grid.innerHTML=UP.products.map(UP.cardHTML).join('');
const cards=[...grid.querySelectorAll('.card')];

/* danh mục: ô lớn và nút lọc dựng từ UP.categoryList (quản lý ở admin) */
const esc=UP.esc,cnt=id=>UP.products.filter(p=>p.category===id).length;
document.getElementById('catTiles').innerHTML=UP.categoryList.map(c=>'<a class="cat" href="#drops" data-go="'+esc(c.id)+'"><b>'+esc(c.name)+'</b><span>'+cnt(c.id)+' mẫu'+(c.desc?' · '+esc(c.desc):'')+'</span></a>').join('');
document.getElementById('chips').innerHTML='<button class="chip" data-f="all" aria-pressed="true">Tất cả</button>'+UP.categoryList.map(c=>'<button class="chip" data-f="'+esc(c.id)+'" aria-pressed="false">'+esc(c.name)+'</button>').join('');
/* 2. Lọc theo danh mục, bản tin */
function filt(f){document.querySelectorAll('#chips .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));cards.forEach(c=>c.hidden=f!=='all'&&c.dataset.cat!==f)}
document.querySelectorAll('#chips .chip').forEach(b=>b.onclick=()=>filt(b.dataset.f));
document.querySelectorAll('.cat').forEach(a=>a.addEventListener('click',()=>filt(a.dataset.go)));


if(UP.initAnimations)UP.initAnimations();
})();
