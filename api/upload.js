/* Vercel Function: tải ảnh sản phẩm lên Vercel Blob, chỉ cho admin đã đăng nhập Firebase.
   Cần biến môi trường: BLOB_READ_WRITE_TOKEN (tự có khi nối Blob store), FIREBASE_API_KEY, FIREBASE_PROJECT_ID. Xem SETUP-IMAGES.md. */
const TYPES={'image/webp':1,'image/jpeg':1,'image/png':1};
const MAX=4*1024*1024;

/* null = chưa đăng nhập hoặc token sai, false = không phải admin, object = admin */
async function whoAdmin(req){
 const h=req.headers.authorization||'',token=h.startsWith('Bearer ')?h.slice(7):'';
 if(!token)return null;
 const key=process.env.FIREBASE_API_KEY,proj=process.env.FIREBASE_PROJECT_ID;
 if(!key||!proj)throw new Error('Thiếu FIREBASE_API_KEY hoặc FIREBASE_PROJECT_ID');
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(key),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken:token})});
 if(!r.ok)return null;
 const u=((await r.json()).users||[])[0];if(!u||!u.localId)return null;
 /* đọc admins/<uid> bằng chính token của người dùng, quy tắc Firestore sẽ quyết định */
 const a=await fetch('https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(proj)+'/databases/(default)/documents/admins/'+encodeURIComponent(u.localId),{headers:{authorization:'Bearer '+token}});
 return a.ok?u:false;
}

module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 try{
  if(req.method!=='POST'&&req.method!=='DELETE'){res.setHeader('Allow','POST, DELETE');return res.status(405).json({error:'Phương thức không được hỗ trợ.'})}
  const who=await whoAdmin(req);
  if(who===null)return res.status(401).json({error:'Chưa đăng nhập hoặc phiên đã hết hạn.'});
  if(who===false)return res.status(403).json({error:'Tài khoản không có quyền quản trị.'});
  const blobLib=await import('@vercel/blob');
  const q=req.query||new URL(req.url,'http://x').searchParams&&Object.fromEntries(new URL(req.url,'http://x').searchParams);
  if(req.method==='POST'){
   const type=String(req.headers['content-type']||'').split(';')[0].trim().toLowerCase();
   if(!TYPES[type])return res.status(415).json({error:'Chỉ nhận ảnh WebP, JPEG hoặc PNG.'});
   if((+req.headers['content-length']||0)>MAX)return res.status(413).json({error:'Ảnh quá lớn (tối đa 4MB sau khi nén).'});
   const name=String(q.filename||'anh').toLowerCase().replace(/[^a-z0-9._/-]/g,'-').replace(/\.{2,}/g,'.').replace(/^\/+/,'').replace(/\/+/g,'/');
   const path=(name.startsWith('products/')?name:'products/'+name.replace(/\//g,'-')).replace(/^products\/[.\-]+/,'products/');
   const blob=await blobLib.put(path,req,{access:'public',addRandomSuffix:true,contentType:type});
   return res.status(200).json({url:blob.url,pathname:blob.pathname});
  }
  const url=String(q.url||'');let host='';try{host=new URL(url).hostname}catch(e){}
  if(!/\.public\.blob\.vercel-storage\.com$/.test(host))return res.status(400).json({error:'Đường dẫn ảnh không hợp lệ.'});
  await blobLib.del(url);
  return res.status(200).json({ok:true});
 }catch(e){
  console.error(e);
  return res.status(500).json({error:'Lỗi máy chủ khi xử lý ảnh.'});
 }
};
