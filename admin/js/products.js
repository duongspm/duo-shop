/* Urban Pulse Admin: quản lý sản phẩm (danh sách, thêm, sửa, ẩn, xóa, sao lưu). Dữ liệu lưu qua UP.store (localStorage). */
(function(){
const $=id=>document.getElementById(id),esc=UP.esc,vnd=UP.vnd,S=UP.store,SIZES=['S','M','L','XL','Free size'],LOW=3;
const STL={active:['Đang bán','ok'],draft:['Nháp','mute'],hidden:['Đã ẩn','mute']};
const dlg=$('pdlg'),form=$('pform');
const fail=e=>UP.toast((e&&e.code==='permission-denied')?'Không có quyền ghi dữ liệu. Kiểm tra quy tắc Firestore và tài khoản admin.':'Không lưu được: '+(e&&e.message||e),{type:'error',title:'Lỗi'});
const total=p=>p.colors.reduce((a,c)=>a+c.stock.reduce((x,y)=>x+(+y||0),0),0);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
$('fcat').innerHTML='<option value="">Mọi danh mục</option>'+Object.keys(UP.categories).map(k=>'<option value="'+k+'">'+esc(UP.categories[k])+'</option>').join('');
$('p-cat').innerHTML=Object.keys(UP.categories).map(k=>'<option value="'+k+'">'+esc(UP.categories[k])+'</option>').join('');

function render(){
 const q=norm($('q').value.trim()),cat=$('fcat').value,st=$('fst').value;
 const rows=S.all().filter(p=>(!cat||p.category===cat)&&(!st||(p.status||'active')===st)&&(!q||norm(p.name+' '+p.slug).includes(q)));
 $('list').innerHTML=rows.length?'<table class="tbl"><thead><tr><th>Sản phẩm</th><th>Danh mục</th><th class="r">Giá</th><th class="r">Tồn kho</th><th>Trạng thái</th><th class="r">Thao tác</th></tr></thead><tbody>'+rows.map(p=>{
  const s=p.status||'active',t=total(p);
  return '<tr><td><span class="dots">'+p.colors.map(c=>'<i style="background:'+esc(c.hex)+'" title="'+esc(c.name)+'"></i>').join('')+'</span><b>'+esc(p.name)+'</b><br><span class="small">'+esc(p.slug)+'</span></td><td>'+esc(UP.categories[p.category]||p.category)+'</td><td class="r">'+vnd(p.price)+(p.compareAtPrice?'<br><span class="small"><s>'+vnd(p.compareAtPrice)+'</s></span>':'')+'</td><td class="r"><span class="st st--'+(t===0?'bad':t<=LOW*p.colors.length?'warn':'ok')+'">'+t+'</span></td><td><span class="st st--'+STL[s][1]+'">'+STL[s][0]+'</span></td><td class="r" style="white-space:nowrap"><button type="button" class="btn btn--ghost btn--sm" data-a="edit" data-id="'+esc(p.id)+'">Sửa</button> <button type="button" class="btn btn--ghost btn--sm" data-a="vis" data-id="'+esc(p.id)+'">'+(s==='active'?'Ẩn':'Hiện')+'</button> <button type="button" class="btn btn--bad btn--sm" data-a="del" data-id="'+esc(p.id)+'">Xóa</button></td></tr>'}).join('')+'</tbody></table>':'<div class="empty">Không có sản phẩm phù hợp.</div>';
}

/* ---- trình sửa sản phẩm ---- */
let editing=null,slugTouched=false,sizes=[],cols=[];
function setErr(id,msg){$('e-'+id).textContent=msg||'';const el=$('p-'+id);el&&(msg?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid'))}
function renderSizes(){
 $('p-sizes').innerHTML=SIZES.map(s=>'<label class="chk"><input type="checkbox" data-size="'+esc(s)+'"'+(sizes.includes(s)?' checked':'')+'> '+esc(s)+'</label>').join('');
}
function renderColors(){
 $('p-colors').innerHTML=cols.map((c,i)=>'<div class="crow"><div class="crow__h"><input class="in" data-ci="'+i+'" data-k="name" value="'+esc(c.name)+'" placeholder="Tên màu (ví dụ Đen)" aria-label="Tên màu"><input type="color" data-ci="'+i+'" data-k="hex" value="'+esc(c.hex)+'" aria-label="Mã màu"><button type="button" class="btn btn--bad btn--sm" data-rm="'+i+'">Xóa màu</button></div>'+
  '<div class="stk">'+sizes.map(s=>'<label>'+esc(s)+'<input class="in" type="number" min="0" step="1" data-ci="'+i+'" data-k="stock" data-s="'+esc(s)+'" value="'+(c.stock[s]||0)+'"></label>').join('')+(sizes.length?'':'<span class="small">Chọn size ở trên để nhập tồn kho.</span>')+'</div>'+
  '<textarea class="in" data-ci="'+i+'" data-k="images" placeholder="Đường dẫn ảnh, mỗi dòng một ảnh (ví dụ images/ao-kem-1.webp)" aria-label="Ảnh">'+esc(c.images)+'</textarea></div>').join('');
}
function open(p){
 editing=p?p.id:null;slugTouched=!!p;
 $('pTitle').textContent=p?'Sửa sản phẩm':'Thêm sản phẩm';
 const d=p||{category:'ao',type:'top',status:'active',sizes:['S','M','L','XL'],colors:[{name:'',hex:'#14110f',stock:[],images:[]}]};
 $('p-name').value=d.name||'';$('p-slug').value=d.slug||'';$('p-cat').value=d.category;$('p-type').value=d.type||'top';$('p-status').value=d.status||'active';
 $('p-price').value=d.price||'';$('p-compare').value=d.compareAtPrice||'';$('p-tag').value=d.tag||'';$('p-short').value=d.short||'';$('p-hl').value=(d.highlights||[]).join('\n');
 $('p-material').value=d.material||'';$('p-fit').value=d.fit||'';$('p-care').value=d.care||'';$('p-origin').value=d.origin||'';$('p-chart').value=d.sizeChart||'';$('p-tags').value=(d.tags||[]).join(', ');
 sizes=d.sizes.slice();
 cols=d.colors.map(c=>({name:c.name,hex:c.hex,stock:Object.fromEntries(d.sizes.map((s,i)=>[s,(c.stock||[])[i]||0])),images:(c.images||[]).join('\n')}));
 ['name','slug','price','compare','sizes','colors'].forEach(k=>setErr(k,''));
 renderSizes();renderColors();dlg.showModal();$('p-name').focus();
}
function collect(){
 const g=id=>$('p-'+id).value.trim();let ok=true;const bad=(k,m)=>{setErr(k,m);ok=false};
 ['name','slug','price','compare','sizes','colors'].forEach(k=>setErr(k,''));
 const name=g('name'),slug=UP.slugify(g('slug')||name),price=+g('price'),cmp=g('compare')===''?null:+g('compare');
 if(!name)bad('name','Vui lòng nhập tên sản phẩm.');
 if(!slug)bad('slug','Vui lòng nhập đường dẫn.');else if(S.all().some(p=>p.slug===slug&&p.id!==editing))bad('slug','Đường dẫn này đã có sản phẩm khác dùng.');
 if(!(price>0))bad('price','Giá bán phải lớn hơn 0.');
 if(cmp!==null&&!(cmp>price))bad('compare','Giá gốc phải lớn hơn giá bán.');
 const sz=SIZES.filter(s=>sizes.includes(s));if(!sz.length)bad('sizes','Chọn ít nhất một size.');
 if(!cols.length)bad('colors','Thêm ít nhất một màu.');
 const names=cols.map(c=>c.name.trim());
 if(cols.length&&names.some(n=>!n))bad('colors','Mỗi màu cần có tên.');else if(new Set(names.map(n=>n.toLowerCase())).size!==names.length)bad('colors','Tên các màu không được trùng nhau.');
 if(!ok)return null;
 const base=editing?Object.assign({},S.get(editing)):{brand:'Urban Pulse',gender:'unisex',returnDays:7,model:'[Điền thông tin người mẫu]'};delete base.variants;
 const p=Object.assign(base,{id:editing||slug,slug:slug,name:name,category:g('cat'),type:g('type'),status:g('status'),price:price,short:g('short'),highlights:$('p-hl').value.split('\n').map(x=>x.trim()).filter(Boolean),material:g('material'),fit:g('fit'),care:g('care'),origin:g('origin'),sizeChart:g('chart'),tags:g('tags').split(',').map(x=>x.trim()).filter(Boolean),sizes:sz,
  colors:cols.map(c=>({name:c.name.trim(),hex:c.hex,stock:sz.map(s=>Math.max(0,Math.floor(+c.stock[s]||0))),images:c.images.split('\n').map(x=>x.trim()).filter(Boolean)}))});
 if(cmp!==null)p.compareAtPrice=cmp;else delete p.compareAtPrice;
 if(g('tag'))p.tag=g('tag');else delete p.tag;
 return p;
}
form.addEventListener('submit',async e=>{e.preventDefault();const p=collect();
 if(!p){UP.toast('Vui lòng kiểm tra các ô được đánh dấu.',{type:'error',title:'Chưa lưu được'});return}
 try{await S.upsert(p)}catch(err){return fail(err)}dlg.close();render();UP.toast('Đã lưu "'+p.name+'".',{type:'success'})});
$('p-name').addEventListener('input',e=>{if(!slugTouched)$('p-slug').value=UP.slugify(e.target.value)});
$('p-slug').addEventListener('input',()=>{slugTouched=true});
$('p-sizes').addEventListener('change',e=>{const s=e.target.dataset.size;if(!s)return;sizes=e.target.checked?sizes.concat(s):sizes.filter(x=>x!==s);renderColors()});
$('p-colors').addEventListener('input',e=>{const t=e.target,i=t.dataset.ci;if(i===undefined)return;const c=cols[+i];if(t.dataset.k==='stock')c.stock[t.dataset.s]=t.value;else c[t.dataset.k]=t.value});
$('p-colors').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){cols.splice(+b.dataset.rm,1);renderColors()}});
$('addColor').addEventListener('click',()=>{cols.push({name:'',hex:'#14110f',stock:{},images:''});renderColors()});
dlg.addEventListener('click',e=>{if(e.target.closest('[data-close]'))dlg.close()});

/* ---- thao tác trên danh sách ---- */
$('list').addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const p=S.get(b.dataset.id);if(!p)return;
 if(b.dataset.a==='edit')open(p);
 else if(b.dataset.a==='vis'){p.status=(p.status||'active')==='active'?'hidden':'active';try{await S.upsert(p)}catch(err){return fail(err)}render();UP.toast('"'+p.name+'" '+(p.status==='active'?'đang bán trở lại.':'đã được ẩn khỏi cửa hàng.'),{type:'info'})}
 else UP.confirm('Xóa sản phẩm?','"'+p.name+'" sẽ bị xóa khỏi cửa hàng.','Xóa',async()=>{let r;try{r=await S.remove(p.id)}catch(err){return fail(err)}render();UP.toast('Đã xóa "'+p.name+'".',{type:'info',action:{label:'Hoàn tác',onClick:async()=>{try{await S.restoreAt(r.item,r.index)}catch(err){return fail(err)}render()}}})});
});
['q','fcat','fst'].forEach(id=>$(id).addEventListener('input',render));
$('bAdd').addEventListener('click',()=>open(null));
$('bExport').addEventListener('click',()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');UP.download('urban-pulse-san-pham-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'.json',S.exportJSON(),'application/json');UP.toast('Đã tạo file sao lưu.',{type:'success'})});
$('bImport').addEventListener('click',()=>$('fImport').click());
$('fImport').addEventListener('change',e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 f.text().then(t=>{let a;try{a=JSON.parse(t)}catch(x){a=null}
  const okp=p=>p&&p.id&&p.slug&&p.name&&p.price>0&&Array.isArray(p.sizes)&&Array.isArray(p.colors)&&p.colors.every(c=>c.name&&Array.isArray(c.stock));
  if(!Array.isArray(a)||!a.length||!a.every(okp)){UP.toast('File không đúng định dạng sao lưu sản phẩm.',{type:'error',title:'Không khôi phục được'});return}
  UP.confirm('Khôi phục '+a.length+' sản phẩm?','Toàn bộ danh sách sản phẩm hiện tại sẽ được thay bằng nội dung file.','Khôi phục',async()=>{try{await S.replaceAll(a)}catch(err){return fail(err)}render();UP.toast('Đã khôi phục '+a.length+' sản phẩm.',{type:'success'})})})});
$('bReset').addEventListener('click',()=>UP.confirm('Quay về dữ liệu mẫu?','Toàn bộ sản phẩm hiện có sẽ bị thay bằng 8 sản phẩm mẫu (kể cả trên Firestore nếu đã kết nối). Nên sao lưu JSON trước.','Dùng dữ liệu mẫu',async()=>{try{await S.reset()}catch(err){return fail(err)}render();UP.toast('Đã quay về dữ liệu mẫu.',{type:'info'})}));
render();
})();
