/* Urban Pulse: lưu đơn hàng trong localStorage (tạm thời). Sau này thay bằng Firestore, giữ nguyên tên hàm.
   Trạng thái đơn theo kế hoạch: pending (Chờ xác nhận), packing (Đang đóng gói), shipping (Đang giao), done (Hoàn thành), cancelled. */
(function(){
const KEY='up_orders_v1';
const all=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
UP.orders={
 all:all,
 get:code=>all().find(o=>o.code===code)||null,
 add:o=>{const a=all();a.unshift(o);save(a);return o},
 update:(code,patch)=>{const a=all(),o=a.find(x=>x.code===code);if(!o)return null;Object.assign(o,patch);save(a);return o},
 newCode:()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return 'UP'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+Math.random().toString(36).slice(2,6).toUpperCase()}
};
})();
