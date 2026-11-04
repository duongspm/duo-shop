/* Urban Pulse: khởi tạo, hiển thị sản phẩm, lọc, menu, tìm kiếm, bản tin. */
(function(){
UP.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
UP.hasG=!!(window.gsap&&window.ScrollTrigger);
UP.state={scrollRot:0};

/* 1. Sản phẩm: vẽ thẻ từ UP.products (mock-data.js) */
const money=n=>(n/1000).toLocaleString('vi-VN')+'k';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function cardHTML(p){
 const tag=p.soldOut?'<span class="tg out">Hết hàng</span>':p.tag?'<span class="tg">'+esc(p.tag)+'</span>':'';
 const media=p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" loading="lazy">':'Ảnh sản phẩm';
 const price='<b>'+(p.oldPrice?'<s class="old">'+money(p.oldPrice)+'</s>':'')+money(p.price)+'</b>';
 const name=p.options?'<div><h3>'+esc(p.name)+'</h3><p class="opt">'+esc(p.options)+'</p></div>':'<h3>'+esc(p.name)+'</h3>';
 return '<a class="card" href="#" data-cat="'+p.cat+'" data-id="'+esc(p.id)+'"><div class="im">'+media+tag+'</div><div class="in">'+name+price+'</div></a>';
}
const grid=document.getElementById('productGrid');
grid.innerHTML=UP.products.map(cardHTML).join('');
const cards=[...grid.querySelectorAll('.card')];

/* 2. Lọc theo danh mục, bản tin */
function filt(f){document.querySelectorAll('#chips .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));cards.forEach(c=>c.hidden=f!=='all'&&c.dataset.cat!==f)}
document.querySelectorAll('#chips .chip').forEach(b=>b.onclick=()=>filt(b.dataset.f));
document.querySelectorAll('.cat').forEach(a=>a.addEventListener('click',()=>filt(a.dataset.go)));
document.getElementById('nf').onsubmit=e=>{e.preventDefault();document.getElementById('nmsg').textContent='Đã đăng ký. Bạn sẽ nhận email ở drop tiếp theo.';e.target.reset()};

/* 3. Menu, submenu, hamburger, tìm kiếm */
const menu=document.getElementById('menu'),burger=document.getElementById('burger'),scrim=document.getElementById('scrim'),sbtn=document.getElementById('sbtn'),sp=document.getElementById('search'),mq=matchMedia('(max-width:1120px)');
function closeSubs(){document.querySelectorAll('.has-sub.open').forEach(x=>{x.classList.remove('open');x.querySelector('.top').setAttribute('aria-expanded','false')})}
function setSearch(o){sp.classList.toggle('open',o);sbtn.setAttribute('aria-expanded',o);if(o){closeSubs();sp.querySelector('input').focus()}}
function setMenu(o){menu.classList.toggle('open',o);burger.classList.toggle('is-open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Đóng menu':'Mở menu');scrim.classList.toggle('on',o);document.body.style.overflow=o?'hidden':'';if(o){setSearch(false);menu.querySelector('a,button').focus()}else closeSubs()}
burger.onclick=()=>setMenu(!menu.classList.contains('open'));scrim.onclick=()=>{setMenu(false);setSearch(false)};
sbtn.onclick=()=>setSearch(!sp.classList.contains('open'));
document.querySelectorAll('.has-sub>.top').forEach(b=>b.addEventListener('click',()=>{const li=b.parentElement,o=!li.classList.contains('open');closeSubs();li.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.has-sub,#search,#sbtn'))closeSubs();if(!e.target.closest('#search,#sbtn'))setSearch(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const was=menu.classList.contains('open');closeSubs();setSearch(false);setMenu(false);if(was)burger.focus()}});
mq.addEventListener('change',()=>{if(!mq.matches)setMenu(false)});
document.getElementById('sf').onsubmit=e=>{e.preventDefault();setSearch(false);location.hash='#drops'};
sp.querySelectorAll('.q button').forEach(b=>b.onclick=()=>{sp.querySelector('input').value=b.textContent;sp.querySelector('input').focus()});

/* 4. Cuộn mượt đến mục (tắt khi người dùng bật giảm chuyển động) */
if(!UP.reduce)document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href'),tg=id.length>1&&document.querySelector(id);if(tg){e.preventDefault();scrollTo({top:tg.getBoundingClientRect().top+scrollY-72,behavior:'smooth'})}}));

/* 5. Chạy hiệu ứng */
if(UP.initAnimations)UP.initAnimations();
})();
