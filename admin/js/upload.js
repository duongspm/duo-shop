/* Urban Pulse Admin: nén ảnh trong trình duyệt rồi tải lên Vercel Blob qua /api/upload (chỉ admin Firebase dùng được). */
(function(){
const MAXDIM=1600,MAXMB=15,isBlob=u=>/\.blob\.vercel-storage\.com\//.test(u||'');
UP.isBlob=isBlob;
UP.compressImage=async file=>{
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.');
 if(file.size>MAXMB*1048576)throw new Error('Ảnh quá lớn, tối đa '+MAXMB+'MB.');
 const bmp=await createImageBitmap(file),k=Math.min(1,MAXDIM/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');
 c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
 const toBlob=(t,q)=>new Promise(r=>c.toBlob(r,t,q));
 const b=await toBlob('image/webp',0.82);
 return(b&&b.type==='image/webp')?b:toBlob('image/jpeg',0.85);
};
UP.uploadImage=async file=>{
 const user=UP.auth&&UP.auth.currentUser;
 if(!user)throw Object.assign(new Error('Tải ảnh lên cần bật Firebase và đăng nhập admin. Bạn vẫn có thể dán đường dẫn ảnh.'),{code:'no-auth'});
 const blob=await UP.compressImage(file),token=await user.getIdToken();
 const name='products/'+(UP.slugify(file.name.replace(/\.[^.]+$/,''))||'anh')+'.'+(blob.type==='image/webp'?'webp':'jpg');
 const r=await fetch('/api/upload?filename='+encodeURIComponent(name),{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':blob.type},body:blob});
 if(!r.ok){let m='';try{m=(await r.json()).error}catch(e){}
  throw Object.assign(new Error(m||(r.status===404?'Máy chủ tải ảnh chưa chạy. Hãy triển khai lên Vercel (hoặc dùng "vercel dev"), hoặc dán đường dẫn ảnh.':'Không tải được ảnh (mã '+r.status+').')),{code:'upload-'+r.status})}
 return (await r.json()).url;
};
UP.deleteImage=async url=>{
 if(!isBlob(url)||!UP.auth||!UP.auth.currentUser)return;
 try{const t=await UP.auth.currentUser.getIdToken();await fetch('/api/upload?url='+encodeURIComponent(url),{method:'DELETE',headers:{Authorization:'Bearer '+t}})}catch(e){}
};
})();
