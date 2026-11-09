/* Urban Pulse: tra cứu đơn đã đặt trên trình duyệt này (khách không cần đăng nhập). */
(function(){
const $=id=>document.getElementById(id),esc=UP.esc,vnd=UP.vnd;
const ST={pending:'Chờ xác nhận',packing:'Đang đóng gói',shipping:'Đang giao',done:'Hoàn thành',cancelled:'Đã hủy'};
const ids=UP.orders.mine();
if(!ids.length){$('trk').innerHTML='<div class="empty2"><p>Bạn chưa có đơn hàng nào trên trình duyệt này.</p><a class="pill" href="shop.html">Đi tới cửa hàng</a></div>';return}
$('trk').innerHTML='<p>Đang tải đơn hàng...</p>';
Promise.all(ids.map(id=>UP.orders.fetch(id).catch(()=>null))).then(list=>{
 list=list.filter(Boolean);
 $('trk').innerHTML=list.length?'<ul class="tl2">'+list.map(o=>'<li><a href="checkout.html?order='+esc(o.id)+'"><b>'+esc(o.code)+'</b><span class="small">'+new Date(o.createdAt).toLocaleDateString('vi-VN')+' · '+o.items.length+' sản phẩm</span><span>'+vnd(o.totals.total)+'</span><em class="stt stt--'+esc(o.status)+'">'+esc(ST[o.status]||o.status)+'</em></a></li>').join('')+'</ul>':'<div class="empty2"><p>Không tìm thấy đơn nào. Đơn có thể đã bị xóa.</p></div>';
});
})();
