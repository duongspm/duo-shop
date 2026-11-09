/* Urban Pulse: đơn hàng. Có Firebase thì lưu Firestore, chưa có thì localStorage (chế độ thử).
   Trạng thái: pending (Chờ xác nhận), packing (Đang đóng gói), shipping (Đang giao), done (Hoàn thành), cancelled (Đã hủy).
   Mỗi đơn có id (mã tài liệu, khó đoán, dùng trong đường dẫn xem đơn) và code (mã ngắn để khách và shop đối chiếu). */
(function(){
const KEY='up_orders_v1',MINE='up_my_orders',clone=o=>JSON.parse(JSON.stringify(o));
const remote=()=>!!(UP.fb&&UP.fs),col=()=>UP.fs.collection('orders');
const lread=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]').map(o=>Object.assign({id:o.code},o))}catch(e){return[]}};
const lwrite=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const strip=o=>{const c=clone(o);delete c.id;return c};
const mine=()=>{try{return JSON.parse(localStorage.getItem(MINE)||'[]')}catch(e){return[]}};
const remember=id=>{try{localStorage.setItem(MINE,JSON.stringify([id].concat(mine().filter(x=>x!==id)).slice(0,30)))}catch(e){}};
let cache=[];
UP.orders={
 all:()=>cache,
 get:id=>cache.find(o=>o.id===id)||null,
 mine:mine,
 load:async()=>{if(remote()){const s=await col().orderBy('createdAt','desc').limit(500).get();cache=s.docs.map(d=>Object.assign({id:d.id},d.data()))}else cache=lread();return cache},
 fetch:async id=>{if(remote()){const d=await col().doc(id).get();return d.exists?Object.assign({id:d.id},d.data()):null}return lread().find(o=>o.id===id)||null},
 add:async o=>{
  if(remote()){const r=await col().add(strip(o));o.id=r.id}else{o.id=o.id||o.code;const a=lread();a.unshift(o);lwrite(a)}
  cache.unshift(o);remember(o.id);return o},
 update:async(id,patch)=>{
  if(remote())await col().doc(id).update(patch);else{const a=lread(),o=a.find(x=>x.id===id);if(o){Object.assign(o,patch);lwrite(a)}}
  const c=cache.find(x=>x.id===id);if(c)Object.assign(c,patch);
  return c||(await UP.orders.fetch(id))},
 clearAll:async()=>{
  if(remote()){const b=UP.fs.batch();cache.forEach(o=>b.delete(col().doc(o.id)));await b.commit()}else{try{localStorage.removeItem(KEY)}catch(e){}}
  cache=[]},
 newCode:()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return 'UP'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+Math.random().toString(36).slice(2,6).toUpperCase()}
};
})();
