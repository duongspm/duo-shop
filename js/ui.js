/* Urban Pulse: dùng chung mọi trang: định dạng tiền, thẻ sản phẩm, menu, tìm kiếm, cuộn mượt. */
(function(){
UP.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
UP.state=UP.state||{scrollRot:0};
UP.vnd=n=>n.toLocaleString('vi-VN')+'đ';
UP.money=n=>(n/1000).toLocaleString('vi-VN')+'k';
UP.esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
UP.cardHTML=function(p){
 const out=!UP.inStock(p),esc=UP.esc;
 const tag=out?'<span class="tg out">Hết hàng</span>':p.tag?'<span class="tg">'+esc(p.tag)+'</span>':'';
 const img=(p.colors[0].images||[])[0];
 const media=img?'<img src="'+esc(img)+'" alt="'+esc(p.name)+'" loading="lazy">':'Ảnh sản phẩm';
 const price='<b>'+(p.compareAtPrice?'<s class="old">'+UP.money(p.compareAtPrice)+'</s>':'')+UP.money(p.price)+'</b>';
 const opts=p.colors.map(c=>c.name).join(' · ')+(p.sizes.length>1?' · Size '+p.sizes[0]+'–'+p.sizes[p.sizes.length-1]:'');
 return '<a class="card" href="product-detail.html?p='+esc(p.slug)+'" data-cat="'+p.category+'" data-id="'+esc(p.id)+'"><div class="im">'+media+tag+'</div><div class="in"><div><h3>'+esc(p.name)+'</h3><p class="opt">'+esc(opts)+'</p></div>'+price+'</div></a>';
};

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
document.getElementById('sf').onsubmit=e=>{e.preventDefault();const q=sp.querySelector('input').value.trim();setSearch(false);location.href='shop.html'+(q?'?q='+encodeURIComponent(q):'')};
sp.querySelectorAll('.q button').forEach(b=>b.onclick=()=>{sp.querySelector('input').value=b.textContent;sp.querySelector('input').focus()});


/* 4. Cuộn mượt đến mục (tắt khi người dùng bật giảm chuyển động) */
/* Cuộn mượt khi bấm liên kết #mục trong cùng trang (kể cả dạng index.html#mục), tắt khi bật giảm chuyển động */
const norm=x=>x.replace(/index\.html$/,'');
if(!UP.reduce)document.querySelectorAll('a[href*="#"]').forEach(a=>a.addEventListener('click',e=>{const u=new URL(a.href,location.href);if(norm(u.pathname)!==norm(location.pathname)||u.hash.length<2)return;const tg=document.querySelector(u.hash);if(tg){e.preventDefault();scrollTo({top:tg.getBoundingClientRect().top+scrollY-72,behavior:'smooth'})}}));
/* Đăng ký nhận tin: hiện thông báo (chưa lưu email, sẽ nối Firebase sau) */
const nf=document.getElementById('nf');
if(nf)nf.addEventListener('submit',e=>{e.preventDefault();const em=nf.querySelector('input');
 if(!em.checkValidity()){UP.toast('Email chưa đúng định dạng, bạn kiểm tra lại nhé.',{type:'error',title:'Chưa đăng ký được'});em.focus();return}
 UP.toast('Cảm ơn bạn đã đăng ký nhận tin drop mới.',{type:'success',title:'Đăng ký thành công'});nf.reset()});


})();
