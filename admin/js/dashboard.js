/* Urban Pulse Admin: tổng quan (số liệu, doanh thu 7 ngày, tồn kho thấp, đơn mới, bán chạy). */
(function(){
const $=id=>document.getElementById(id),esc=UP.esc,vnd=UP.vnd,LOW=3;
const day=d=>{const x=new Date(d);return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()};
async function seed(){
 const names=['Nguyễn Minh Anh','Trần Thu Hằng','Lê Quang Vũ','Phạm Gia Bảo','Võ Ngọc Lan','Đặng Hải Nam'],sts=['pending','pending','packing','shipping','done','done'],pool=[];
 UP.allProducts.filter(p=>(p.status||'active')==='active').forEach(p=>p.variants.forEach(v=>{if(v.stock>0)pool.push({p:p,v:v})}));
 if(!pool.length){UP.toast('Chưa có sản phẩm còn hàng để tạo đơn mẫu.',{type:'error'});return}
 for(let i=0;i<6;i++){
  const d=new Date(Date.now()-i*20*3600e3),pk=pool[(i*3+1)%pool.length],n=1+i%2,sub=pk.v.price*n,fee=sub>=500000?0:30000,vq=i%2===0;
  await UP.orders.add({code:UP.orders.newCode(),createdAt:d.toISOString(),status:sts[i],sample:true,
   customer:{name:names[i]+' (mẫu)',phone:('09'+(10000000+i*1234567)).slice(0,10),email:'',city:'TP.HCM',district:'Quận '+(i+1),ward:'Phường '+(i+2),address:(10+i)+' Đường mẫu',note:''},
   items:[{sku:pk.v.sku,slug:pk.p.slug,name:pk.p.name,color:pk.v.color,size:pk.v.size,price:pk.v.price,qty:n}],
   shipping:{method:'standard',label:'Giao tiêu chuẩn',fee:fee},payment:{method:vq?'vietqr':'cod',status:sts[i]==='done'?'paid':(vq?'unpaid':'cod')},totals:{subtotal:sub,shipping:fee,total:sub+fee}});
 }
 UP.refreshBadge&&UP.refreshBadge();render();UP.toast('Đã thêm 6 đơn mẫu (gắn nhãn "mẫu").',{type:'success'});
}
function render(){
 const orders=UP.orders.all().slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)),valid=orders.filter(o=>o.status!=='cancelled'),prods=UP.allProducts,active=prods.filter(p=>(p.status||'active')==='active');
 const rev=valid.reduce((a,o)=>a+o.totals.total,0),pend=orders.filter(o=>o.status==='pending').length,today=orders.filter(o=>day(o.createdAt)===day(Date.now())).length;
 $('stats').innerHTML=[['Doanh thu (đơn không hủy)',vnd(rev),valid.length+' đơn'],['Đơn chờ xác nhận',pend,'cần xử lý'],['Đơn hôm nay',today,'trong ngày'],['Sản phẩm đang bán',active.length,'trên tổng '+prods.length]].map(s=>'<div class="card stat"><small>'+s[0]+'</small><b>'+esc(s[1])+'</b><span>'+s[2]+'</span></div>').join('');
 const days=[];for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*864e5);days.push({k:day(d),l:String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0'),v:0})}
 valid.forEach(o=>{const t=days.find(x=>x.k===day(o.createdAt));if(t)t.v+=o.totals.total});
 const mx=Math.max.apply(null,days.map(d=>d.v).concat(1));
 $('bars').innerHTML=days.map(d=>'<div class="bar"><b>'+(d.v?UP.money(d.v):'')+'</b><i style="height:'+Math.round(d.v/mx*130)+'px"></i>'+d.l+'</div>').join('');
 const low=[];active.forEach(p=>p.variants.forEach(v=>{if(v.stock<=LOW)low.push({p:p,v:v})}));low.sort((a,b)=>a.v.stock-b.v.stock);
 $('low').innerHTML=low.length?low.slice(0,8).map(x=>'<div class="low"><span>'+esc(x.p.name)+'<br><span class="small">'+esc(x.v.color)+' · '+esc(x.v.size)+'</span></span><span class="st st--'+(x.v.stock?'warn':'bad')+'">'+(x.v.stock?'Còn '+x.v.stock:'Hết hàng')+'</span></div>').join('')+(low.length>8?'<p class="small" style="margin-top:.6rem">và '+(low.length-8)+' mục khác. <a href="products.html">Xem sản phẩm</a></p>':''):'<p class="small">Tồn kho ổn, chưa có mục nào từ '+LOW+' sản phẩm trở xuống.</p>';
 $('recent').innerHTML=orders.length?'<table class="tbl"><thead><tr><th>Mã đơn</th><th>Khách</th><th class="r">Tổng</th><th>Trạng thái</th></tr></thead><tbody>'+orders.slice(0,6).map(o=>'<tr><td><a href="orders.html?id='+esc(o.id)+'">'+esc(o.code)+'</a><br><span class="small">'+UP.date(o.createdAt)+'</span></td><td>'+esc(o.customer.name)+'</td><td class="r">'+vnd(o.totals.total)+'</td><td>'+UP.pill(o.status)+'</td></tr>').join('')+'</tbody></table>':'<div class="empty">Chưa có đơn hàng nào.<br>Đặt thử một đơn ở trang thanh toán, hoặc bấm "Thêm đơn mẫu".</div>';
 const agg={};valid.forEach(o=>o.items.forEach(i=>{agg[i.name]=(agg[i.name]||0)+i.qty}));
 const top=Object.keys(agg).map(k=>[k,agg[k]]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('top').innerHTML=top.length?top.map((t,i)=>'<div class="low"><span>'+(i+1)+'. '+esc(t[0])+'</span><b>'+t[1]+' đã bán</b></div>').join(''):'<p class="small">Chưa có dữ liệu bán hàng.</p>';
}
$('bSeed').addEventListener('click',()=>seed().catch(e=>UP.toast('Không thêm được đơn mẫu: '+(e&&e.message||e),{type:'error'})));
render();
})();
