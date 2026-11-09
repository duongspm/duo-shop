/* Urban Pulse Admin: hàm dùng chung (định dạng, tải file, thanh bên, trạng thái đơn). */
(function(){
UP.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
UP.vnd=n=>(Number(n)||0).toLocaleString('vi-VN')+'đ';
UP.money=n=>((Number(n)||0)/1000).toLocaleString('vi-VN')+'k';
UP.esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
UP.date=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})};
UP.ST={pending:['Chờ xác nhận','warn'],packing:['Đang đóng gói','info'],shipping:['Đang giao','info'],done:['Hoàn thành','ok'],cancelled:['Đã hủy','bad']};
UP.PAY={unpaid:'Chưa thanh toán',claimed:'Khách báo đã chuyển',paid:'Đã thanh toán',cod:'Thu khi nhận hàng'};
UP.METHOD={vietqr:'Chuyển khoản VietQR',cod:'COD'};
UP.pill=s=>'<span class="st st--'+UP.ST[s][1]+'">'+UP.ST[s][0]+'</span>';
UP.download=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove()};
UP.confirm=(title,body,okLabel,onOk)=>UP.modal({title:title,body:body,actions:[{label:'Hủy'},{label:okLabel||'Đồng ý',primary:true,onClick:onOk}]});
/* thanh bên: đánh dấu trang hiện tại, mở đóng trên điện thoại, số đơn chờ xác nhận */
const side=document.getElementById('side'),btn=document.getElementById('sideBtn'),scrim=document.getElementById('sideScrim');
if(side){
 const here=location.pathname.split('/').pop().replace('.html','')||'index';
 side.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===here||(here===''&&a.dataset.nav==='index'))a.setAttribute('aria-current','page')});
 const set=o=>{side.classList.toggle('open',o);scrim&&scrim.classList.toggle('on',o);btn&&btn.setAttribute('aria-expanded',o)};
 btn&&btn.addEventListener('click',()=>set(!side.classList.contains('open')));scrim&&scrim.addEventListener('click',()=>set(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 UP.refreshBadge=()=>{const n=UP.orders.all().filter(o=>o.status==='pending').length,b=document.getElementById('newCount');if(b){b.textContent=n||'';b.hidden=!n}};
 UP.refreshBadge();
}
})();
