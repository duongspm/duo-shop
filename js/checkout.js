/* Urban Pulse: trang thanh toán. Thông tin nhận hàng, vận chuyển, thanh toán (VietQR chuyển khoản hoặc COD), xác nhận đơn.
   Đơn lưu bằng UP.orders (localStorage), sau này nối Firestore. */
(function(){
const cfg=UP.config,esc=UP.esc,vnd=UP.vnd,$=id=>document.getElementById(id),root=$('co'),qs=new URLSearchParams(location.search);
const state={ship:'standard',pay:'vietqr'};
const FIELDS=[['name','Họ và tên','text','name',1],['phone','Số điện thoại','tel','tel',1],['email','Email (không bắt buộc)','email','email',0],['city','Tỉnh / Thành phố','text','address-level1',1],['district','Quận / Huyện','text','address-level2',1],['ward','Phường / Xã','text','address-level3',1],['address','Số nhà, tên đường','text','street-address',1]];
const RULES={name:v=>v.length>=2||'Vui lòng nhập họ và tên.',phone:v=>/^(0|\+84)[35789]\d{8}$/.test(v.replace(/[\s.]/g,''))||'Số điện thoại chưa đúng (ví dụ 0912345678).',email:v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||'Email chưa đúng định dạng.',city:v=>!!v||'Vui lòng nhập tỉnh hoặc thành phố.',district:v=>!!v||'Vui lòng nhập quận hoặc huyện.',ward:v=>!!v||'Vui lòng nhập phường hoặc xã.',address:v=>v.length>=5||'Vui lòng nhập số nhà và tên đường.'};
const shipFee=sub=>state.ship==='express'?cfg.shipping.express.fee:(sub>=cfg.shipping.standard.freeFrom?0:cfg.shipping.standard.fee);
const bankReady=()=>!/[\[\]]/.test(cfg.bank.id+cfg.bank.account+cfg.bank.name);
const PAYS=[['vietqr','Chuyển khoản VietQR','Quét mã bằng app ngân hàng, số tiền và nội dung tự điền.'],['cod','Thanh toán khi nhận hàng (COD)','Trả tiền mặt cho người giao hàng.'],['ewallet','Ví điện tử','Sắp có'],['bnpl','Mua trước trả sau','Sắp có']];

function lines(its){return its.map(i=>'<li class="sl"><div class="sl__im" style="--c:'+esc(i.hex||'#ddd')+'"></div><div><b>'+esc(i.name)+'</b><p class="small">'+esc(i.color)+' · '+esc(i.size)+' · SL '+i.qty+'</p></div><span>'+vnd(i.price*i.qty)+'</span></li>').join('')}
function totals(sub,fee){return '<div class="tr"><span>Tạm tính</span><span>'+vnd(sub)+'</span></div><div class="tr"><span>Phí giao hàng</span><span>'+(fee?vnd(fee):'Miễn phí')+'</span></div><div class="tr tr--t"><span>Tổng cộng</span><b>'+vnd(sub+fee)+'</b></div>'}

/* ---------- Biểu mẫu thanh toán ---------- */
function showForm(){
 document.title='Thanh toán | Urban Pulse';
 root.innerHTML='<form class="co__form" id="coForm" novalidate>'+
 '<section class="cs"><h2 class="slab">1. Thông tin nhận hàng</h2><div class="fgrid">'+FIELDS.map(f=>'<div class="fi'+(f[0]==='address'?' fi--w':'')+'"><label for="f-'+f[0]+'">'+f[1]+'</label><input id="f-'+f[0]+'" name="'+f[0]+'" type="'+f[2]+'" autocomplete="'+f[3]+'" aria-describedby="e-'+f[0]+'"'+(f[4]?' required':'')+'><p class="ferr" id="e-'+f[0]+'" role="alert"></p></div>').join('')+
 '<div class="fi fi--w"><label for="f-note">Ghi chú đơn hàng (không bắt buộc)</label><textarea id="f-note" name="note" rows="3"></textarea></div></div></section>'+
 '<section class="cs"><h2 class="slab">2. Vận chuyển</h2><div class="opts">'+['standard','express'].map(k=>{const s=cfg.shipping[k];return '<label class="opt"><input type="radio" name="ship" value="'+k+'"'+(k===state.ship?' checked':'')+'><span><b>'+esc(s.label)+'</b><small>'+esc(s.eta)+'</small></span><em data-fee="'+k+'"></em></label>'}).join('')+'</div></section>'+
 '<section class="cs"><h2 class="slab">3. Thanh toán</h2><div class="opts">'+PAYS.map(p=>{const on=cfg.payments[p[0]];return '<label class="opt'+(on?'':' opt--off')+'"><input type="radio" name="pay" value="'+p[0]+'"'+(p[0]===state.pay?' checked':'')+(on?'':' disabled')+'><span><b>'+p[1]+'</b><small>'+p[2]+'</small></span></label>'}).join('')+'</div></section>'+
 '</form><aside class="sum" id="sum" aria-label="Tóm tắt đơn hàng"></aside>';
 drawSum();
}
function drawSum(){
 const its=UP.cart.items(),sub=UP.cart.total(),fee=its.length?shipFee(sub):0;
 document.querySelectorAll('[data-fee]').forEach(e=>{const k=e.dataset.fee;e.textContent=k==='express'?vnd(cfg.shipping.express.fee):(sub>=cfg.shipping.standard.freeFrom?'Miễn phí':vnd(cfg.shipping.standard.fee))});
 $('sum').innerHTML='<h2 class="slab">Đơn hàng</h2>'+(its.length?'<ul class="sls">'+lines(its)+'</ul>'+totals(sub,fee)+'<button type="button" class="pill pill--out sum__edit" id="editCart">Sửa giỏ hàng</button><button type="submit" form="coForm" class="pill sum__go" id="place">Đặt hàng</button><p class="small">Bằng việc đặt hàng, bạn đồng ý với các chính sách của '+esc(cfg.shop.name)+'.</p>':'<p>Giỏ hàng đang trống.</p><a class="pill" href="shop.html">Đi tới cửa hàng</a>');
}
function validate(form){
 let first=null;
 FIELDS.forEach(f=>{const el=form.elements[f[0]],r=RULES[f[0]](el.value.trim()),box=$('e-'+f[0]);
  if(r===true){box.textContent='';el.removeAttribute('aria-invalid')}else{box.textContent=r;el.setAttribute('aria-invalid','true');if(!first)first=el}});
 return first;
}
async function place(form){
 const its=UP.cart.items();
 if(!its.length){UP.toast('Giỏ hàng đang trống, hãy chọn vài món trước nhé.',{type:'error'});return}
 const bad=validate(form);
 if(bad){UP.toast('Vui lòng kiểm tra các ô được đánh dấu.',{type:'error',title:'Chưa đặt được hàng'});bad.focus();return}
 for(const i of its){const p=UP.find(i.slug),v=p&&p.variants.find(x=>x.sku===i.sku);
  if(!v||v.stock<i.qty){UP.toast(i.name+' ('+i.color+', '+i.size+') không đủ hàng. Bạn kiểm tra lại giỏ hàng nhé.',{type:'error',title:'Hết hàng',action:{label:'Mở giỏ hàng',onClick:UP.cart.open}});return}}
 const sub=UP.cart.total(),fee=shipFee(sub),g=n=>form.elements[n].value.trim();
 const order={code:UP.orders.newCode(),createdAt:new Date().toISOString(),status:'pending',
  customer:{name:g('name'),phone:g('phone').replace(/[\s.]/g,''),email:g('email'),city:g('city'),district:g('district'),ward:g('ward'),address:g('address'),note:g('note')},
  items:its.map(i=>({sku:i.sku,slug:i.slug,name:i.name,color:i.color,size:i.size,price:i.price,qty:i.qty})),
  shipping:{method:state.ship,label:cfg.shipping[state.ship].label,fee:fee},
  payment:{method:state.pay,status:state.pay==='vietqr'?'unpaid':'cod'},
  totals:{subtotal:sub,shipping:fee,total:sub+fee}};
 $('place').disabled=true;
 try{await UP.orders.add(order)}catch(e){$('place').disabled=false;UP.toast((e&&e.code==='permission-denied'?'Không gửi được đơn hàng do cấu hình bảo mật. Vui lòng liên hệ cửa hàng.':'Không gửi được đơn hàng, bạn kiểm tra mạng và thử lại nhé.'),{type:'error',title:'Chưa đặt được hàng'});return}
 UP.cart.clear();
 try{history.replaceState(null,'','?order='+order.id)}catch(e){}
 showDone(order);scrollTo(0,0);
 UP.toast('Mã đơn hàng của bạn là '+order.code+'.',{type:'success',title:'Đặt hàng thành công'});
}

/* ---------- Xác nhận đơn ---------- */
function row(label,val,copy){return '<div class="br"><span>'+label+'</span><b>'+esc(val)+'</b>'+(copy?'<button type="button" class="cp" data-copy="'+esc(val)+'">Sao chép</button>':'')+'</div>'}
function showDone(o){
 document.title='Đơn hàng '+o.code+' | Urban Pulse';
 const c=o.customer,vq=o.payment.method==='vietqr',claimed=o.payment.status==='claimed';
 let pay='';
 if(vq){
  pay='<section class="cs"><h2 class="slab">Thanh toán chuyển khoản</h2>';
  if(bankReady()){
   const url='https://img.vietqr.io/image/'+cfg.bank.id+'-'+cfg.bank.account+'-'+cfg.bank.template+'.png?amount='+o.totals.total+'&addInfo='+encodeURIComponent(o.code)+'&accountName='+encodeURIComponent(cfg.bank.name);
   pay+='<div class="qr"><div class="qr__img"><img src="'+esc(url)+'" alt="Mã VietQR thanh toán đơn '+esc(o.code)+', số tiền '+vnd(o.totals.total)+'" width="270"></div><div class="qr__info">'+row('Chủ tài khoản',cfg.bank.name)+row('Số tài khoản',cfg.bank.account,1)+row('Số tiền',String(o.totals.total),1)+row('Nội dung',o.code,1)+'<p class="small">Vui lòng ghi đúng nội dung chuyển khoản để shop đối soát đơn của bạn.</p></div></div>'+
   (claimed?'<p class="msg">Cảm ơn bạn, shop sẽ kiểm tra khoản chuyển khoản và xác nhận đơn.</p>':'<button type="button" class="pill" id="paidBtn">Tôi đã chuyển khoản</button>');
  }else pay+='<p class="warn">Chưa điền thông tin ngân hàng trong <b>js/config.js</b> (mục bank), nên chưa tạo được mã VietQR. Điền mã ngân hàng, số tài khoản và tên chủ tài khoản rồi tải lại trang.</p>';
  pay+='</section>';
 }else pay='<section class="cs"><h2 class="slab">Thanh toán khi nhận hàng</h2><p>Bạn thanh toán '+vnd(o.totals.total)+' cho người giao hàng. Shop sẽ liên hệ xác nhận đơn qua số điện thoại '+esc(c.phone)+'.</p></section>';
 root.innerHTML='<div class="done"><div class="done__h"><span class="done__i" aria-hidden="true">✓</span><div><h1 class="slab">Đặt hàng thành công</h1><p>Mã đơn hàng: <b>'+esc(o.code)+'</b></p></div></div>'+pay+
 '<section class="cs"><h2 class="slab">Chi tiết đơn hàng</h2><ul class="sls">'+lines(o.items)+'</ul>'+totals(o.totals.subtotal,o.totals.shipping)+'<p class="small" style="margin-top:1rem"><b>Giao tới:</b> '+esc(c.name)+', '+esc(c.phone)+', '+esc(c.address)+', '+esc(c.ward)+', '+esc(c.district)+', '+esc(c.city)+'<br><b>Vận chuyển:</b> '+esc(o.shipping.label)+(c.note?'<br><b>Ghi chú:</b> '+esc(c.note):'')+'</p></section>'+
 '<p><a class="pill" href="shop.html">Tiếp tục mua sắm</a></p></div>';
 const img=root.querySelector('.qr__img img');if(img)img.addEventListener('error',()=>{img.parentNode.innerHTML='<p class="warn">Không tải được mã QR. Bạn chuyển khoản theo thông tin bên cạnh nhé.</p>'});
}

/* ---------- Sự kiện ---------- */
root.addEventListener('submit',e=>{if(e.target.id==='coForm'){e.preventDefault();place(e.target)}});
root.addEventListener('input',e=>{const n=e.target.name;if(RULES[n]){$('e-'+n).textContent='';e.target.removeAttribute('aria-invalid')}});
root.addEventListener('change',e=>{if(e.target.name==='ship'){state.ship=e.target.value;drawSum()}else if(e.target.name==='pay')state.pay=e.target.value});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='editCart')UP.cart.open();
 else if(b.dataset.copy!==undefined){const t=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>UP.toast('Đã sao chép: '+t,{type:'success',duration:2200}),()=>UP.toast('Không sao chép được, bạn chép thủ công nhé.',{type:'error'}))}
 else if(b.id==='paidBtn'){b.disabled=true;UP.orders.update(new URLSearchParams(location.search).get('order'),{payment:{method:'vietqr',status:'claimed'}}).then(o=>{if(o){UP.toast('Cảm ơn bạn, shop sẽ kiểm tra khoản chuyển khoản.',{type:'success'});showDone(o)}}).catch(()=>{b.disabled=false;UP.toast('Chưa gửi được xác nhận, bạn thử lại nhé.',{type:'error'})})}
});
document.addEventListener('cart:change',()=>{if($('sum'))drawSum()});

const oid=qs.get('order');
if(oid){root.innerHTML='<p>Đang tải đơn hàng...</p>';UP.orders.fetch(oid).then(o=>{if(o)showDone(o);else{UP.toast('Không tìm thấy đơn hàng này.',{type:'error'});showForm()}}).catch(()=>{UP.toast('Không tải được đơn hàng.',{type:'error'});showForm()})}
else showForm();
})();
