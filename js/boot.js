/* Urban Pulse: nhúng phần dùng chung (thư mục inc/) rồi nạp script theo đúng thứ tự.
   Trong trang: <div data-include="inc/header.html"></div>  (được thay bằng nội dung file, sửa một nơi là mọi trang đổi theo)
   Trên <body>: data-libs="..."    thư viện ngoài (CDN) cần nạp trước
                data-scripts="..." script riêng của trang, nạp sau phần lõi
                data-core="..."    (tùy chọn) thay danh sách phần lõi mặc định, dùng cho trang quản trị
                data-base="../"    (tùy chọn) tiền tố đường dẫn cho script, dùng khi trang nằm trong thư mục con */
(function(){
const CORE=['js/firebase-config.js','js/firebase-init.js','js/mock-data.js','js/store.js','js/ui.js','js/notify.js','js/cart.js'];
const list=s=>(s||'').split(',').map(x=>x.trim()).filter(Boolean),abs=s=>/^(https?:)?\/\//.test(s);
function load(src){return new Promise(done=>{const s=document.createElement('script');s.src=src;s.onload=done;s.onerror=()=>{console.warn('Không nạp được',src);done()};document.body.appendChild(s)})}
async function includes(){
 const holes=[...document.querySelectorAll('[data-include]')];
 const html=await Promise.all(holes.map(h=>fetch(h.dataset.include).then(r=>{if(!r.ok)throw new Error(r.status+' '+h.dataset.include);return r.text()})));
 holes.forEach((h,i)=>{const t=document.createElement('template');t.innerHTML=html[i];h.replaceWith(t.content)});
}
(async()=>{
 try{await includes()}catch(e){
  console.error(e);const m=document.createElement('p');
  m.style.cssText='margin:0;padding:.8rem 1rem;background:#cf3a21;color:#fff;font:700 14px sans-serif';
  m.textContent='Không nạp được phần dùng chung. Hãy chạy bằng máy chủ (Live Server hoặc Vercel), không mở trực tiếp file.';
  document.body.prepend(m);
 }
 const b=document.body.dataset,base=b.base||'';
 const L=s=>load(abs(s)?s:base+s);
 for(const s of [...list(b.libs),...(b.core?list(b.core):CORE)])await L(s);
 if(window.UP&&UP.dataReady)await UP.dataReady;   // chờ dữ liệu (Firestore hoặc localStorage) và đăng nhập admin
 for(const s of list(b.scripts))await L(s);
})();
})();
