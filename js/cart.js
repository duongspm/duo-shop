/* Urban Pulse: giỏ hàng (lưu localStorage), số lượng trên header. Giao diện ngăn kéo nằm trong inc/overlays.html. */
(function(){
const KEY='up_cart_v1';let items=[];
try{items=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){items=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}};
const count=()=>items.reduce((a,i)=>a+i.qty,0),total=()=>items.reduce((a,i)=>a+i.qty*i.price,0),esc=UP.esc,vnd=UP.vnd;
const el=id=>document.getElementById(id),panel=el('cartp'),scrim=el('cartScrim'),list=el('cartList');
let opener=null;
function draw(){
 document.querySelectorAll('.cart-n').forEach(n=>{n.textContent=count()});
 el('cartSub').textContent=vnd(total());
 document.dispatchEvent(new CustomEvent('cart:change'));
 list.innerHTML=items.length?items.map(i=>'<div class="ci"><div class="ci__im" style="--c:'+esc(i.hex||'#ddd')+'">'+(i.image?'<img src="'+esc(i.image)+'" alt="">':'')+'</div><div><h3>'+esc(i.name)+'</h3><p class="small">'+esc(i.color)+' · '+esc(i.size)+'</p><div class="q"><button type="button" data-a="dec" data-s="'+esc(i.sku)+'" aria-label="Giảm số lượng">−</button><output>'+i.qty+'</output><button type="button" data-a="inc" data-s="'+esc(i.sku)+'" aria-label="Tăng số lượng">+</button></div><button type="button" class="rm" data-a="rm" data-s="'+esc(i.sku)+'">Xóa</button></div><b>'+vnd(i.price*i.qty)+'</b></div>').join(''):'<div class="cartp__empty"><p>Giỏ hàng đang trống.</p><a class="pill" href="index.html#drops">Xem Drop 05</a></div>';
}
function add(it,qty){
 const q=qty||1,max=it.max||99,f=items.find(x=>x.sku===it.sku);let clamped=false;
 if(f){if(f.qty+q>max)clamped=true;f.qty=Math.min(f.qty+q,max);f.max=max}
 else{if(q>max)clamped=true;items.push(Object.assign({},it,{qty:Math.min(q,max)}))}
 save();draw();return{clamped:clamped};
}
function remove(sku){
 const i=items.find(x=>x.sku===sku);if(!i)return;const idx=items.indexOf(i);items.splice(idx,1);save();draw();
 UP.toast(i.name+' ('+i.color+', '+i.size+') đã được xóa khỏi giỏ.',{type:'info',action:{label:'Hoàn tác',onClick:()=>{items.splice(Math.min(idx,items.length),0,i);save();draw()}}});
}
function setQty(sku,n){
 const i=items.find(x=>x.sku===sku);if(!i)return;
 if(n<1){remove(sku);return}
 const max=i.max||99;if(n>max){UP.toast('Trong kho chỉ còn '+max+' sản phẩm này.',{type:'info'});n=max}
 i.qty=n;save();draw();
}
function open(){opener=document.activeElement;panel.classList.add('open');panel.setAttribute('aria-hidden','false');scrim.classList.add('on');document.body.style.overflow='hidden';el('cartClose').focus()}
function close(){panel.classList.remove('open');panel.setAttribute('aria-hidden','true');scrim.classList.remove('on');document.body.style.overflow='';opener&&opener.focus&&opener.focus()}
list.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=b.dataset.s,i=items.find(x=>x.sku===s);if(!i)return;
 if(b.dataset.a==='inc')setQty(s,i.qty+1);else if(b.dataset.a==='dec')setQty(s,i.qty-1);else remove(s)});
el('cartClose').onclick=close;scrim.onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))close()});
el('cartCheckout').onclick=()=>{
 if(!items.length){UP.toast('Giỏ hàng đang trống, hãy chọn vài món trước nhé.',{type:'info'});return}
 location.href='checkout.html';
};
document.querySelectorAll('.tools .pill').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();open()}));
function clear(){items.length=0;save();draw()}
UP.cart={clear:clear,add:add,setQty:setQty,remove:remove,open:open,close:close,count:count,total:total,items:()=>items};
draw();
})();
