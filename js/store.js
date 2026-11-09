/* Urban Pulse: kho dữ liệu sản phẩm. Có Firebase thì đọc ghi Firestore, chưa có thì dùng localStorage (chế độ thử).
   Cửa hàng đọc UP.products (chỉ sản phẩm đang bán). Trang quản trị đọc UP.allProducts (tất cả). */
(function(){
const KEY='up_products_v1',clone=o=>JSON.parse(JSON.stringify(o)),strip=p=>{const c=clone(p);delete c.variants;return c};
const DEFAULTS=UP.products.map((p,i)=>Object.assign(strip(p),{sort:i}));
function build(p){p.variants=[];p.colors.forEach(c=>p.sizes.forEach((s,i)=>p.variants.push({sku:p.id+'-'+UP.slugify(c.name)+'-'+UP.slugify(s),color:c.name,size:s,price:p.price,compareAtPrice:p.compareAtPrice||null,stock:(c.stock||[])[i]||0})));return p}
function readLocal(){try{const j=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(j)&&j.length)return j}catch(e){}return clone(DEFAULTS)}
let list=readLocal();
const remote=()=>!!(UP.fb&&UP.fs),col=()=>UP.fs.collection('products');
function sortList(){if(list.some(p=>p.sort!==undefined))list.sort((a,b)=>(a.sort===undefined?1e9:a.sort)-(b.sort===undefined?1e9:b.sort))}
function publish(){sortList();list.forEach(build);UP.allProducts=list;UP.products=list.filter(p=>(p.status||'active')==='active')}
function saveLocal(){if(remote())return;try{localStorage.setItem(KEY,JSON.stringify(list.map(strip)))}catch(e){}}
const persist=async p=>{if(remote())await col().doc(p.id).set(strip(p))};
function adj(it,d){const p=list.find(x=>x.slug===it.slug);if(!p)return null;const c=p.colors.find(x=>x.name===it.color),k=p.sizes.indexOf(it.size);if(!c||k<0)return null;c.stock[k]=Math.max(0,(c.stock[k]||0)+d);return p}
async function change(items,sign){const t=new Set();items.forEach(i=>{const p=adj(i,sign*i.qty);if(p)t.add(p)});for(const p of t)await persist(p);saveLocal();publish()}
UP.store={
 all:()=>list,
 get:id=>list.find(p=>p.id===id)||null,
 load:async all=>{if(!remote())return list;const s=await(all?col():col().where('status','==','active')).get();list=s.docs.map(d=>Object.assign({id:d.id},d.data()));publish();return list},
 upsert:async p=>{
  if(p.sort===undefined)p.sort=Math.min.apply(null,list.map(x=>x.sort===undefined?0:x.sort).concat(0))-1;
  await persist(p);const i=list.findIndex(x=>x.id===p.id);if(i<0)list.unshift(p);else list[i]=p;saveLocal();publish();return p},
 remove:async id=>{const i=list.findIndex(x=>x.id===id),p=list[i];if(remote()&&p)await col().doc(id).delete();if(i>=0)list.splice(i,1);saveLocal();publish();return{item:p,index:i}},
 restoreAt:async(p,i)=>{await persist(p);list.splice(Math.min(i,list.length),0,p);saveLocal();publish()},
 deduct:items=>change(items,-1),
 restock:items=>change(items,1),
 replaceAll:async arr=>{
  const next=arr.map((p,i)=>Object.assign(strip(p),{sort:p.sort===undefined?i:p.sort}));
  if(remote()){const ex=(await col().get()).docs.map(d=>d.id),b=UP.fs.batch();ex.filter(id=>!next.some(p=>p.id===id)).forEach(id=>b.delete(col().doc(id)));next.forEach(p=>b.set(col().doc(p.id),p));await b.commit()}
  list=next;saveLocal();publish()},
 reset:async()=>{if(!remote()){try{localStorage.removeItem(KEY)}catch(e){}}await UP.store.replaceAll(clone(DEFAULTS));if(!remote())saveLocal()},
 exportJSON:()=>JSON.stringify(list.map(strip),null,1)
};
publish();
UP.dataReady=document.body.hasAttribute('data-admin')?Promise.resolve():(UP.fbReady||Promise.resolve(false)).then(on=>on?UP.store.load(false).catch(e=>console.error('Không đọc được sản phẩm từ Firestore',e)):0);
})();
