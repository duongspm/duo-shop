/* Urban Pulse: trang chi tiết sản phẩm. Đọc ?p=slug (hoặc #slug), vẽ ảnh, màu, size, giỏ hàng, mô tả, sản phẩm liên quan, SEO. */
(function(){
const slug=new URLSearchParams(location.search).get('p')||location.hash.slice(1),p=UP.find(slug),root=document.getElementById('pdp'),esc=UP.esc,vnd=UP.vnd;
addEventListener('hashchange',()=>location.reload());
if(!p){document.title='Không tìm thấy sản phẩm | Urban Pulse';root.innerHTML='<div class="nf"><h1 class="slab">Không tìm thấy sản phẩm</h1><p>Sản phẩm có thể đã ngừng bán hoặc đường dẫn bị sai.</p><a class="pill" href="index.html#drops">Xem Drop 05</a></div>';return}
const st={ci:0,gi:0,size:p.sizes.length===1?p.sizes[0]:null,qty:1},VIEWS=['Mặt trước','Mặt sau','Chi tiết','Người mặc'];
const col=()=>p.colors[st.ci],vOf=(c,s)=>p.variants.find(v=>v.color===c&&v.size===s),left=(c,s)=>{const v=vOf(c,s);return v?v.stock:0},anyLeft=c=>p.sizes.some(s=>left(c,s)>0);
const pct=p.compareAtPrice?Math.round((1-p.price/p.compareAtPrice)*100):0,chart=p.sizeChart&&UP.sizeCharts[p.sizeChart],cat=UP.categories[p.category];
if(!anyLeft(col().name)){const k=p.colors.findIndex(c=>anyLeft(c.name));if(k>0)st.ci=k}

document.getElementById('crumbs').innerHTML='<a href="index.html">Trang chủ</a><span aria-hidden="true">/</span><a href="index.html#drops">'+esc(cat)+'</a><span aria-hidden="true">/</span><b aria-current="page">'+esc(p.name)+'</b>';
const table=chart?'<table class="sz"><caption class="small">'+esc(chart.note)+'</caption><thead><tr>'+chart.cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+chart.rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Sản phẩm freesize, không cần chọn size.</p>';
root.innerHTML='<div class="gal"><div class="gal__main" id="gMain"></div><div class="gal__thumbs" id="gThumbs"></div></div>'+
'<div class="info"><h1 class="slab">'+esc(p.name)+'</h1><div class="price" id="price"></div><p>'+esc(p.short)+'</p>'+
'<div class="opt-h"><span>Màu: <b id="cName"></b></span></div><div class="swatches" id="cSw" role="group" aria-label="Chọn màu"></div>'+
'<div class="opt-h"><span>Size</span>'+(chart?'<button type="button" id="sizeBtn">Hướng dẫn chọn size</button>':'')+'</div><div class="sizes" id="sizes" role="group" aria-label="Chọn size"></div>'+
'<div class="buy"><div class="qty"><button type="button" id="qMinus" aria-label="Giảm số lượng">−</button><output id="qty" aria-live="polite">1</output><button type="button" id="qPlus" aria-label="Tăng số lượng">+</button></div><button type="button" class="pill pill--out" id="addBtn">Thêm vào giỏ</button><button type="button" class="pill" id="buyBtn">Mua ngay</button></div>'+
'<p class="msg" id="msg" role="status"></p>'+
'<ul class="trust-l"><li>Đổi size trong '+p.returnDays+' ngày nếu chưa giặt, còn tem mác</li><li>Giao nhanh 2 giờ nội thành, miễn phí từ 500k</li><li>Thanh toán VietQR, ví điện tử hoặc trả sau</li></ul>'+
'<details open><summary>Mô tả</summary><p>'+esc(p.short)+'</p><ul>'+p.highlights.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul></details>'+
'<details><summary>Chất liệu và bảo quản</summary><dl class="dl"><dt>Chất liệu</dt><dd>'+esc(p.material)+'</dd><dt>Form dáng</dt><dd>'+esc(p.fit)+'</dd><dt>Bảo quản</dt><dd>'+esc(p.care)+'</dd><dt>Xuất xứ</dt><dd>'+esc(p.origin)+'</dd>'+(p.type==='top'||p.type==='pants'?'<dt>Người mẫu</dt><dd>'+esc(p.model)+'</dd>':'')+'</dl></details>'+
'<details id="dSize"><summary>Bảng size</summary>'+table+'</details>'+
'<details><summary>Giao hàng và đổi trả</summary><p>Giao nhanh 2 giờ nội thành, các tỉnh khác theo đơn vị vận chuyển. Đổi size trong '+p.returnDays+' ngày với sản phẩm chưa giặt, còn tem mác và hóa đơn. Phí và điều kiện chi tiết xem ở các trang chính sách.</p></details></div>';

const $=id=>document.getElementById(id);
function drawGallery(){const c=col(),imgs=UP.imagesFor(p,c),n=imgs.length||4,gi=Math.min(st.gi,n-1);
 $('gMain').innerHTML=imgs.length?'<img src="'+esc(imgs[gi])+'" alt="'+esc(p.name)+' màu '+esc(c.name)+', ảnh '+(gi+1)+'">':'<div class="ph ph--'+p.type+'" style="--c:'+c.hex+'"><small>Ảnh sản phẩm · '+VIEWS[gi]+'</small></div>';
 $('gThumbs').innerHTML=Array.from({length:n},(_,i)=>'<button type="button" data-g="'+i+'" aria-label="Xem ảnh '+(i+1)+'" aria-current="'+(i===gi)+'">'+(imgs.length?'<img src="'+esc(imgs[i])+'" alt="">':'<span class="ph ph--'+p.type+'" style="--c:'+c.hex+'"></span>')+'</button>').join('')}
function drawColors(){$('cSw').innerHTML=p.colors.map((c,i)=>'<button type="button" class="sw" data-i="'+i+'" style="background:'+c.hex+'" aria-label="'+esc(c.name)+(anyLeft(c.name)?'':' (hết hàng)')+'" aria-pressed="'+(i===st.ci)+'"></button>').join('');
 $('cName').textContent=col().name+(anyLeft(col().name)?'':' (hết hàng)')}
function drawSizes(){const c=col().name;$('sizes').innerHTML=p.sizes.map(s=>'<button type="button" class="chip" data-s="'+esc(s)+'" aria-pressed="'+(st.size===s)+'"'+(left(c,s)?'':' disabled')+'>'+esc(s)+'</button>').join('')}
function drawPrice(){$('price').innerHTML='<b>'+vnd(p.price)+'</b>'+(p.compareAtPrice?'<s>'+vnd(p.compareAtPrice)+'</s><span class="pct">-'+pct+'%</span>':'')}
function drawBuy(){const c=col().name,ok=anyLeft(c),n=st.size?left(c,st.size):0,m=$('msg');
 st.qty=Math.max(1,Math.min(st.qty,n?Math.min(n,10):10));$('qty').textContent=st.qty;
 $('addBtn').disabled=$('buyBtn').disabled=!ok;
 m.className='msg';
 m.textContent=(!ok?'Màu này đã hết hàng':!st.size?'Chọn size để xem tình trạng':n<=5?'Chỉ còn '+n+' sản phẩm':'Còn hàng')}
function all(){drawGallery();drawColors();drawSizes();drawPrice();drawBuy()}
function add(quiet){const c=col(),v=st.size&&vOf(c.name,st.size);
 if(!st.size){UP.toast('Vui lòng chọn size trước khi thêm vào giỏ.',{type:'error',title:'Chưa chọn size'});const g=$('sizes');g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');const f=g.querySelector('.chip:not([disabled])');f&&f.focus();return false}
 if(!v||v.stock<1){UP.toast('Size này đã hết hàng, bạn chọn size khác nhé.',{type:'error'});return false}
 const r=UP.cart.add({sku:v.sku,id:p.id,slug:p.slug,name:p.name,color:c.name,hex:c.hex,size:st.size,price:v.price,max:v.stock,image:UP.imagesFor(p,c)[0]||''},st.qty);
 if(r.clamped)UP.toast('Trong kho chỉ còn '+v.stock+' sản phẩm này, giỏ hàng được giữ ở mức tối đa.',{type:'info'});
 else if(!quiet)UP.toast(p.name+' ('+c.name+', '+st.size+') đã được thêm vào giỏ hàng.',{type:'success',title:'Đã thêm vào giỏ',action:{label:'Xem giỏ hàng',onClick:UP.cart.open}});
 return true}
root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.i!==undefined){st.ci=+t.dataset.i;st.gi=0;if(st.size&&!left(col().name,st.size))st.size=null;all()}
 else if(t.dataset.s!==undefined){st.size=t.dataset.s;drawSizes();drawBuy()}
 else if(t.dataset.g!==undefined){st.gi=+t.dataset.g;drawGallery()}
 else if(t.id==='qMinus'){st.qty--;drawBuy()}else if(t.id==='qPlus'){const lim=st.size?Math.min(left(col().name,st.size),10):10;if(st.qty>=lim)UP.toast(st.size&&left(col().name,st.size)<10?'Trong kho chỉ còn '+left(col().name,st.size)+' sản phẩm này.':'Mỗi lần bạn chỉ mua tối đa 10 sản phẩm.',{type:'info'});else{st.qty++;drawBuy()}}
 else if(t.id==='sizeBtn'){const d=$('dSize');d.open=true;d.scrollIntoView({block:'center',behavior:UP.reduce?'auto':'smooth'})}
 else if(t.id==='addBtn'){if(add()){t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}}
 else if(t.id==='buyBtn'){if(add(true))UP.cart.open()}});
all();

/* sản phẩm liên quan */
const rel=UP.products.filter(x=>x!==p&&x.category===p.category).concat(UP.products.filter(x=>x!==p&&x.category!==p.category)).slice(0,4);
$('moreGrid').innerHTML=rel.map(UP.cardHTML).join('');$('more').hidden=false;

/* SEO: tiêu đề, mô tả, Open Graph, dữ liệu có cấu trúc Product */
const url='https://urbanpulse.vercel.app/product-detail.html?p='+p.slug,desc=p.name+' - '+p.short+' Giá '+vnd(p.price)+'. Giao nhanh, đổi size '+p.returnDays+' ngày tại Urban Pulse.';
document.title=p.name+' | Urban Pulse';
const set=(s,a,v)=>{const n=document.querySelector(s);n&&n.setAttribute(a,v)};
set('meta[name=description]','content',desc);set('link[rel=canonical]','href',url);
const ld=document.createElement('script');ld.type='application/ld+json';
ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.name,description:p.short,sku:p.id,brand:{'@type':'Brand',name:p.brand},category:cat,
 image:UP.allImages(p).map(u=>new URL(u,location.href).href),
 offers:{'@type':'AggregateOffer',priceCurrency:'VND',lowPrice:p.price,highPrice:p.price,offerCount:p.variants.length,url:url,availability:UP.inStock(p)?'https://schema.org/InStock':'https://schema.org/OutOfStock'}});
document.head.appendChild(ld);
})();
