/* Urban Pulse: trang Shop. Lọc theo danh mục, giá, size, màu, còn hàng, giảm giá, tìm kiếm; sắp xếp; đồng bộ lên địa chỉ (?cat=ao&sort=price-asc...). */
(function(){
const P=UP.products,esc=UP.esc,$=id=>document.getElementById(id),qs=new URLSearchParams(location.search);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const SORTS={new:'Nổi bật','price-asc':'Giá tăng dần','price-desc':'Giá giảm dần',sale:'Giảm giá nhiều',name:'Tên A-Z'};
const PRICE=[['','Tất cả mức giá',0,1e12],['lt300','Dưới 300k',0,299999],['300-600','300k - 600k',300000,600000],['600-1000','600k - 1 triệu',600001,1000000],['gt1000','Trên 1 triệu',1000001,1e12]];
const sizes=['S','M','L','XL','Free size'].filter(s=>P.some(p=>p.sizes.includes(s)));
const colors=[];P.forEach(p=>p.colors.forEach(c=>{if(!colors.some(x=>x.name===c.name))colors.push({name:c.name,hex:c.hex})}));
const list=k=>(qs.get(k)||'').split(',').filter(Boolean);
const st={cat:qs.get('cat')||'all',sort:qs.get('sort')||'new',sizes:list('size'),colors:list('color'),price:qs.get('price')||'',stock:qs.get('stock')==='1',sale:qs.get('sale')==='1',q:(qs.get('q')||'').trim()};
if(st.cat!=='all'&&!UP.categories[st.cat])st.cat='all';
if(!SORTS[st.sort])st.sort='new';
if(!PRICE.some(x=>x[0]===st.price))st.price='';
st.sizes=st.sizes.filter(s=>sizes.includes(s));st.colors=st.colors.filter(c=>colors.some(x=>x.name===c));

/* dựng giao diện bộ lọc từ dữ liệu */
$('catChips').innerHTML='<button type="button" class="chip" data-cat="all" aria-pressed="false">Tất cả</button>'+Object.keys(UP.categories).map(k=>'<button type="button" class="chip" data-cat="'+k+'" aria-pressed="false">'+esc(UP.categories[k])+'</button>').join('');
$('sort').innerHTML=Object.keys(SORTS).map(k=>'<option value="'+k+'">'+SORTS[k]+'</option>').join('');
$('filters').innerHTML=
 '<fieldset class="fg"><legend>Mức giá</legend><div class="fopts">'+PRICE.map(x=>'<label class="fopt"><input type="radio" name="price" value="'+x[0]+'"> '+x[1]+'</label>').join('')+'</div></fieldset>'+
 '<fieldset class="fg"><legend>Size</legend><div class="frow">'+sizes.map(s=>'<button type="button" class="chip" data-size="'+esc(s)+'" aria-pressed="false">'+esc(s)+'</button>').join('')+'</div></fieldset>'+
 '<fieldset class="fg"><legend>Màu sắc</legend><div class="frow">'+colors.map(c=>'<button type="button" class="fsw" data-color="'+esc(c.name)+'" style="background:'+c.hex+'" aria-label="'+esc(c.name)+'" title="'+esc(c.name)+'" aria-pressed="false"></button>').join('')+'</div></fieldset>'+
 '<fieldset class="fg"><legend>Khác</legend><div class="fopts"><label class="fopt"><input type="checkbox" id="fStock"> Chỉ sản phẩm còn hàng</label><label class="fopt"><input type="checkbox" id="fSale"> Đang giảm giá</label></div></fieldset>'+
 '<button type="button" class="freset" id="fReset">Xóa tất cả bộ lọc</button>';

function match(p){
 if(st.cat!=='all'&&p.category!==st.cat)return false;
 if(st.sale&&!p.compareAtPrice)return false;
 const pr=PRICE.find(x=>x[0]===st.price);if(p.price<pr[2]||p.price>pr[3])return false;
 if(st.q){const hay=norm([p.name,p.short,UP.categories[p.category],p.fit,(p.tags||[]).join(' '),p.colors.map(c=>c.name).join(' ')].join(' '));if(!norm(st.q).split(/\s+/).every(w=>hay.includes(w)))return false}
 const need=st.stock||st.sizes.length||st.colors.length;
 return p.variants.some(v=>(!st.colors.length||st.colors.includes(v.color))&&(!st.sizes.length||st.sizes.includes(v.size))&&(!need||v.stock>0));
}
const disc=p=>p.compareAtPrice?1-p.price/p.compareAtPrice:0;
const SORT={new:null,'price-asc':(a,b)=>a.price-b.price,'price-desc':(a,b)=>b.price-a.price,sale:(a,b)=>disc(b)-disc(a),name:(a,b)=>a.name.localeCompare(b.name,'vi')};

function activeList(){
 const a=[];
 if(st.q)a.push(['Từ khóa: '+st.q,()=>{st.q=''}]);
 if(st.price)a.push([PRICE.find(x=>x[0]===st.price)[1],()=>{st.price=''}]);
 st.sizes.forEach(s=>a.push(['Size '+s,()=>{st.sizes=st.sizes.filter(x=>x!==s)}]));
 st.colors.forEach(c=>a.push(['Màu '+c,()=>{st.colors=st.colors.filter(x=>x!==c)}]));
 if(st.stock)a.push(['Còn hàng',()=>{st.stock=false}]);
 if(st.sale)a.push(['Đang giảm giá',()=>{st.sale=false}]);
 return a;
}
function setMeta(title,desc,canon){
 document.title=title+' | Urban Pulse';
 const set=(s,a,v)=>{const n=document.querySelector(s);n&&n.setAttribute(a,v)};
 set('meta[name=description]','content',desc);set('link[rel=canonical]','href',canon);
}
let actions=[];
function render(){
 const out=P.filter(match);if(SORT[st.sort])out.sort(SORT[st.sort]);
 $('shopGrid').innerHTML=out.map(UP.cardHTML).join('');
 $('empty').hidden=!!out.length;
 $('count').textContent=out.length?out.length+' sản phẩm':'Không có sản phẩm phù hợp';
 actions=activeList();
 $('active').innerHTML=actions.map((x,i)=>'<button type="button" class="ax" data-i="'+i+'" aria-label="Bỏ lọc '+esc(x[0])+'">'+esc(x[0])+'</button>').join('');
 $('fCount').textContent=actions.length?'('+actions.length+')':'';
 /* trạng thái điều khiển */
 document.querySelectorAll('#catChips .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===st.cat));
 $('sort').value=st.sort;
 document.querySelectorAll('input[name=price]').forEach(r=>{r.checked=r.value===st.price});
 document.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',st.sizes.includes(b.dataset.size)));
 document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',st.colors.includes(b.dataset.color)));
 $('fStock').checked=st.stock;$('fSale').checked=st.sale;
 /* tiêu đề và địa chỉ */
 const title=st.q?'Kết quả cho “'+st.q+'”':st.cat!=='all'?UP.categories[st.cat]:'Cửa hàng';
 $('shopTitle').textContent=title;
 const cc=st.cat!=='all'&&(UP.categoryList||[]).find(c=>c.id===st.cat);
 $('shopSub').textContent=st.q?'Tìm thấy '+out.length+' sản phẩm phù hợp.':(cc&&cc.desc)||'Drop 05: áo, quần và phụ kiện streetwear Urban Pulse.';
 const u=new URLSearchParams();
 if(st.cat!=='all')u.set('cat',st.cat);if(st.sort!=='new')u.set('sort',st.sort);if(st.sizes.length)u.set('size',st.sizes.join(','));if(st.colors.length)u.set('color',st.colors.join(','));
 if(st.price)u.set('price',st.price);if(st.stock)u.set('stock','1');if(st.sale)u.set('sale','1');if(st.q)u.set('q',st.q);
 try{history.replaceState(null,'',u.toString()?'?'+u:location.pathname)}catch(e){}
 const base='https://urbanpulse.vercel.app/shop.html';
 setMeta(title,(st.cat!=='all'?UP.categories[st.cat]+' streetwear: ':'Streetwear: ')+'áo thun, hoodie, quần cargo và phụ kiện Urban Pulse. Giao nhanh, đổi size 7 ngày.',st.cat!=='all'&&!u.has('q')?base+'?cat='+st.cat:base);
 const old=document.getElementById('ldList');old&&old.remove();
 const ld=document.createElement('script');ld.type='application/ld+json';ld.id='ldList';
 ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'ItemList',name:title,itemListElement:out.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:'https://urbanpulse.vercel.app/product-detail.html?p='+p.slug}))});
 document.head.appendChild(ld);
}
/* sự kiện */
$('catChips').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){st.cat=b.dataset.cat;render()}});
$('sort').addEventListener('change',e=>{st.sort=e.target.value;render()});
$('filters').addEventListener('click',e=>{
 const s=e.target.closest('[data-size]'),c=e.target.closest('[data-color]');
 if(s){const v=s.dataset.size;st.sizes=st.sizes.includes(v)?st.sizes.filter(x=>x!==v):st.sizes.concat(v);render()}
 else if(c){const v=c.dataset.color;st.colors=st.colors.includes(v)?st.colors.filter(x=>x!==v):st.colors.concat(v);render()}
 else if(e.target.id==='fReset')reset();
});
$('filters').addEventListener('change',e=>{const t=e.target;if(t.name==='price')st.price=t.value;else if(t.id==='fStock')st.stock=t.checked;else if(t.id==='fSale')st.sale=t.checked;render()});
$('active').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){actions[+b.dataset.i][1]();render()}});
function reset(){st.sizes=[];st.colors=[];st.price='';st.stock=false;st.sale=false;st.q='';render()}
$('emptyReset').addEventListener('click',()=>{st.cat='all';reset()});
$('fToggle').addEventListener('click',e=>{const o=$('filters').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)});
render();
})();
