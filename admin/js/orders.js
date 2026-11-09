/* Urban Pulse Admin: quản lý đơn hàng (lọc, tìm, chi tiết, đổi trạng thái, trừ và trả tồn kho, xuất CSV). */
(function(){
const $=id=>document.getElementById(id),esc=UP.esc,vnd=UP.vnd,dlg=$('odlg');
const NEXT={pending:['packing','Xác nhận và đóng gói'],packing:['shipping','Bắt đầu giao hàng'],shipping:['done','Đánh dấu hoàn thành']};
let tab='all',q='',cur=null;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const all=()=>UP.orders.all().slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
const fail=e=>UP.toast((e&&e.code==='permission-denied')?'Không có quyền ghi dữ liệu. Kiểm tra quy tắc Firestore và tài khoản admin.':'Không thực hiện được: '+(e&&e.message||e),{type:'error',title:'Lỗi'});
function filtered(){return all().filter(o=>(tab==='all'||o.status===tab)&&(!q||norm([o.code,o.customer.name,o.customer.phone].join(' ')).includes(norm(q))))}
function render(){
 const a=all();
 $('tabs').innerHTML=[['all','Tất cả']].concat(Object.keys(UP.ST).map(k=>[k,UP.ST[k][0]])).map(t=>'<button type="button" class="tab" data-tab="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+'<em>'+(t[0]==='all'?a.length:a.filter(o=>o.status===t[0]).length)+'</em></button>').join('');
 const f=filtered();
 $('list').innerHTML=f.length?'<table class="tbl"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th class="r">Tổng</th><th>Thanh toán</th><th>Trạng thái</th><th></th></tr></thead><tbody>'+f.map(o=>'<tr><td><b>'+esc(o.code)+'</b>'+(o.sample?' <span class="st st--mute">mẫu</span>':'')+'<br><span class="small">'+UP.date(o.createdAt)+'</span></td><td>'+esc(o.customer.name)+'<br><span class="small">'+esc(o.customer.phone)+'</span></td><td class="r">'+vnd(o.totals.total)+'</td><td>'+esc(UP.METHOD[o.payment.method]||o.payment.method)+'<br><span class="small">'+esc(UP.PAY[o.payment.status]||o.payment.status)+'</span></td><td>'+UP.pill(o.status)+'</td><td class="r"><button type="button" class="btn btn--ghost btn--sm" data-open="'+esc(o.id)+'">Xem</button></td></tr>').join('')+'</tbody></table>':'<div class="empty">'+(a.length?'Không có đơn phù hợp bộ lọc.':'Chưa có đơn hàng nào. Đơn khách đặt ở trang thanh toán sẽ hiện ở đây.')+'</div>';
 UP.refreshBadge&&UP.refreshBadge();
}
function detail(id){
 const o=UP.orders.get(id);if(!o)return;cur=id;const c=o.customer;
 $('oTitle').textContent='Đơn '+o.code;
 const hist=[{at:o.createdAt,text:'Khách đặt hàng'}].concat(o.history||[]);
 $('oBody').innerHTML='<p>'+UP.pill(o.status)+' <span class="small">'+UP.date(o.createdAt)+'</span></p>'+
 '<dl class="kv" style="margin-top:1rem"><dt>Khách hàng</dt><dd>'+esc(c.name)+'</dd><dt>Số điện thoại</dt><dd>'+esc(c.phone)+'</dd>'+(c.email?'<dt>Email</dt><dd>'+esc(c.email)+'</dd>':'')+'<dt>Địa chỉ</dt><dd>'+esc([c.address,c.ward,c.district,c.city].join(', '))+'</dd>'+(c.note?'<dt>Ghi chú</dt><dd>'+esc(c.note)+'</dd>':'')+'<dt>Vận chuyển</dt><dd>'+esc(o.shipping.label)+'</dd><dt>Thanh toán</dt><dd>'+esc(UP.METHOD[o.payment.method]||o.payment.method)+' · '+esc(UP.PAY[o.payment.status]||o.payment.status)+'</dd><dt>Tồn kho</dt><dd>'+(o.stockDeducted?'Đã trừ kho':'Chưa trừ kho (trừ khi xác nhận đơn)')+'</dd></dl>'+
 '<table class="tbl"><thead><tr><th>Sản phẩm</th><th class="r">SL</th><th class="r">Thành tiền</th></tr></thead><tbody>'+o.items.map(i=>'<tr><td>'+esc(i.name)+'<br><span class="small">'+esc(i.color)+' · '+esc(i.size)+'</span></td><td class="r">'+i.qty+'</td><td class="r">'+vnd(i.price*i.qty)+'</td></tr>').join('')+'<tr><td colspan="2" class="r small">Tạm tính</td><td class="r">'+vnd(o.totals.subtotal)+'</td></tr><tr><td colspan="2" class="r small">Phí giao hàng</td><td class="r">'+vnd(o.totals.shipping)+'</td></tr><tr><td colspan="2" class="r"><b>Tổng cộng</b></td><td class="r"><b>'+vnd(o.totals.total)+'</b></td></tr></tbody></table>'+
 '<h3 style="margin:1.2rem 0 .4rem;font-size:.9rem">Lịch sử</h3><ul class="tl">'+hist.map(h=>'<li><b>'+UP.date(h.at)+'</b> · '+esc(h.text)+'</li>').join('')+'</ul>';
 const open=o.status!=='done'&&o.status!=='cancelled',n=NEXT[o.status],unpaid=o.payment.status==='unpaid'||o.payment.status==='claimed';
 $('oFoot').innerHTML=(open?'<button type="button" class="btn btn--bad" data-act="cancel">Hủy đơn</button>':'')+(open&&unpaid?'<button type="button" class="btn btn--ghost" data-act="paid">Đã nhận tiền</button>':'')+(n?'<button type="button" class="btn" data-act="next">'+n[1]+'</button>':'<button type="button" class="btn btn--ghost" data-close>Đóng</button>');
 if(!dlg.open)dlg.showModal();
}
const log=(o,text,patch)=>UP.orders.update(o.id,Object.assign({history:(o.history||[]).concat({at:new Date().toISOString(),text:text})},patch||{}));
async function advance(){
 const o=UP.orders.get(cur),n=NEXT[o.status];if(!n)return;
 try{
  const patch={status:n[0]};
  if(o.status==='pending'&&!o.stockDeducted){await UP.store.deduct(o.items);patch.stockDeducted=true}
  if(n[0]==='done'&&o.payment.method==='cod')patch.payment=Object.assign({},o.payment,{status:'paid'});
  await log(o,'Chuyển sang: '+UP.ST[n[0]][0],patch);
 }catch(e){return fail(e)}
 UP.toast('Đơn '+o.code+': '+UP.ST[n[0]][0]+'.',{type:'success'});detail(cur);render();
}
function cancel(){
 UP.confirm('Hủy đơn '+UP.orders.get(cur).code+'?','Đơn sẽ chuyển sang "Đã hủy". Nếu đơn đã trừ kho thì số lượng được trả lại.','Hủy đơn',async()=>{
  const o=UP.orders.get(cur);
  try{if(o.stockDeducted)await UP.store.restock(o.items);await log(o,'Đơn bị hủy',{status:'cancelled',stockDeducted:false})}catch(e){return fail(e)}
  UP.toast('Đã hủy đơn '+o.code+'.',{type:'info'});detail(cur);render()})
}
async function paid(){const o=UP.orders.get(cur);try{await log(o,'Xác nhận đã nhận tiền',{payment:Object.assign({},o.payment,{status:'paid'})})}catch(e){return fail(e)}UP.toast('Đã ghi nhận thanh toán.',{type:'success'});detail(cur);render()}
function csv(){
 const rows=[['Mã đơn','Ngày','Khách hàng','Số điện thoại','Địa chỉ','Sản phẩm','Tổng tiền','Thanh toán','Trạng thái']].concat(filtered().map(o=>[o.code,UP.date(o.createdAt),o.customer.name,o.customer.phone,[o.customer.address,o.customer.ward,o.customer.district,o.customer.city].join(', '),o.items.map(i=>i.name+' ('+i.color+', '+i.size+') x'+i.qty).join('; '),o.totals.total,(UP.METHOD[o.payment.method]||'')+' - '+(UP.PAY[o.payment.status]||''),UP.ST[o.status][0]]));
 UP.download('urban-pulse-don-hang.csv','\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;render()}});
$('q').addEventListener('input',e=>{q=e.target.value.trim();render()});
$('list').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)detail(b.dataset.open)});
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))dlg.close();else if(b.dataset.act==='next')advance();else if(b.dataset.act==='cancel')cancel();else if(b.dataset.act==='paid')paid()});
$('bCsv').addEventListener('click',()=>{if(!filtered().length){UP.toast('Không có đơn nào để xuất.',{type:'info'});return}csv();UP.toast('Đã tạo file CSV.',{type:'success'})});
$('bClear').addEventListener('click',()=>{if(!all().length){UP.toast('Chưa có đơn nào để xóa.',{type:'info'});return}
 UP.confirm('Xóa tất cả đơn hàng?','Hành động này không hoàn tác được. Số lượng tồn kho sẽ không được trả lại.','Xóa tất cả',async()=>{try{await UP.orders.clearAll()}catch(e){return fail(e)}render();UP.toast('Đã xóa tất cả đơn hàng.',{type:'info'})})});
render();
const pre=new URLSearchParams(location.search).get('id');if(pre&&UP.orders.get(pre))detail(pre);
})();
