/* Urban Pulse: kho dữ liệu sản phẩm và danh mục. Có Firebase thì đọc ghi Firestore, chưa có thì dùng localStorage (chế độ thử).
   Cửa hàng đọc UP.products (chỉ sản phẩm đang bán) và UP.categoryList. Trang quản trị đọc UP.allProducts (tất cả). */
(function(){
const KEY='up_products_v1',CKEY='up_categories_v1',clone=o=>JSON.parse(JSON.stringify(o)),strip=p=>{const c=clone(p);delete c.variants;return c};
const DEFAULTS=UP.products.map((p,i)=>Object.assign(strip(p),{sort:i}));
const CAT_DEFAULTS=Object.keys(UP.categories).map((id,i)=>({id:id,name:UP.categories[id],order:i,desc:''}));
function build(p){p.variants=[];p.colors.forEach(c=>p.sizes.forEach((s,i)=>p.variants.push({sku:p.id+'-'+UP.slugify(c.name)+'-'+UP.slugify(s),color:c.name,size:s,price:p.price,compareAtPrice:p.compareAtPrice||null,stock:(c.stock||[])[i]||0})));return p}
const readLocal=(k,d)=>{try{const j=JSON.parse(localStorage.getItem(k));if(Array.isArray(j)&&j.length)return j}catch(e){}return clone(d)};
let list=readLocal(KEY,DEFAULTS),cats=readLocal(CKEY,CAT_DEFAULTS),catsDefault=false;
const remote=()=>!!(UP.fb&&UP.fs),col=()=>UP.fs.collection('products'),ccol=()=>UP.fs.collection('categories');
function sortList(){if(list.some(p=>p.sort!==undefined))list.sort((a,b)=>(a.sort===undefined?1e9:a.sort)-(b.sort===undefined?1e9:b.sort))}
function publish(){sortList();list.forEach(build);UP.allProducts=list;UP.products=list.filter(p=>(p.status||'active')==='active')}
function publishCats(){cats.sort((a,b)=>(a.order||0)-(b.order||0));UP.categoryList=cats;UP.categories={};cats.forEach(c=>{UP.categories[c.id]=c.name})}
const saveLocal=()=>{if(remote())return;try{localStorage.setItem(KEY,JSON.stringify(list.map(strip)))}catch(e){}};
const saveLocalCats=()=>{if(remote())return;try{localStorage.setItem(CKEY,JSON.stringify(cats))}catch(e){}};
const persist=async p=>{if(remote())await col().doc(p.id).set(strip(p))};
function adj(it,d){const p=list.find(x=>x.slug===it.slug);if(!p)return null;const c=p.colors.find(x=>x.name===it.color),k=p.sizes.indexOf(it.size);if(!c||k<0)return null;c.stock[k]=Math.max(0,(c.stock[k]||0)+d);return p}
async function change(items,sign){const t=new Set();items.forEach(i=>{const p=adj(i,sign*i.qty);if(p)t.add(p)});for(const p of t)await persist(p);saveLocal();publish()}
async function seedCats(){if(remote()&&catsDefault){const b=UP.fs.batch();CAT_DEFAULTS.forEach(c=>b.set(ccol().doc(c.id),c));await b.commit();catsDefault=false}}

/* ảnh: ảnh theo màu, nếu màu chưa có ảnh thì dùng ảnh chung của sản phẩm */
UP.imagesFor=(p,c)=>(c&&c.images&&c.images.length)?c.images:(p.images||[]);
UP.cover=p=>{for(const c of p.colors){if(c.images&&c.images.length)return c.images[0]}return (p.images||[])[0]||''};
UP.allImages=p=>{const a=(p.images||[]).slice();p.colors.forEach(c=>(c.images||[]).forEach(u=>a.indexOf(u)<0&&a.push(u)));return a};

UP.store={
 all:()=>list,
 get:id=>list.find(p=>p.id===id)||null,
 load:async all=>{
  if(!remote())return list;
  const s=await(all?col():col().where('status','==','active')).get();list=s.docs.map(d=>Object.assign({id:d.id},d.data()));publish();
  try{const c=await ccol().get();if(c.docs.length){cats=c.docs.map(d=>Object.assign({id:d.id},d.data()));catsDefault=false}else{cats=clone(CAT_DEFAULTS);catsDefault=true}}catch(e){console.error('Không đọc được danh mục',e)}
  publishCats();return list},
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
 reset:async()=>{
  if(!remote()){try{localStorage.removeItem(KEY);localStorage.removeItem(CKEY)}catch(e){}}
  await UP.store.replaceAll(clone(DEFAULTS));
  if(remote()){const ex=(await ccol().get()).docs.map(d=>d.id),b=UP.fs.batch();ex.filter(id=>!CAT_DEFAULTS.some(c=>c.id===id)).forEach(id=>b.delete(ccol().doc(id)));CAT_DEFAULTS.forEach(c=>b.set(ccol().doc(c.id),c));await b.commit();catsDefault=false}
  cats=clone(CAT_DEFAULTS);saveLocalCats();publishCats()},
 exportJSON:()=>JSON.stringify(list.map(strip),null,1),
 /* danh mục */
 cats:()=>cats,
 saveCat:async c=>{await seedCats();if(remote())await ccol().doc(c.id).set(c);const i=cats.findIndex(x=>x.id===c.id);if(i<0)cats.push(c);else cats[i]=c;saveLocalCats();publishCats();return c},
 saveCats:async arr=>{await seedCats();if(remote()){const b=UP.fs.batch();arr.forEach(c=>b.set(ccol().doc(c.id),c));await b.commit()}arr.forEach(c=>{const i=cats.findIndex(x=>x.id===c.id);if(i>=0)cats[i]=c});saveLocalCats();publishCats()},
 removeCat:async id=>{await seedCats();const i=cats.findIndex(x=>x.id===id),c=cats[i];if(remote()&&c)await ccol().doc(id).delete();if(i>=0)cats.splice(i,1);saveLocalCats();publishCats();return c},
 catCount:id=>list.filter(p=>p.category===id).length
};
publish();publishCats();
UP.dataReady=document.body.hasAttribute('data-admin')?Promise.resolve():(UP.fbReady||Promise.resolve(false)).then(on=>on?UP.store.load(false).catch(e=>console.error('Không đọc được dữ liệu từ Firestore',e)):0);
})();
