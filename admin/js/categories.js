/* Urban Pulse Admin: quản lý danh mục (thêm, sửa, đổi thứ tự, xóa). Danh mục còn sản phẩm thì không xóa được. */
(function(){
const $=id=>document.getElementById(id),esc=UP.esc,S=UP.store,dlg=$('cdlg'),form=$('cform');
let editing=null,idTouched=false;
const fail=e=>UP.toast((e&&e.code==='permission-denied')?'Không có quyền ghi dữ liệu. Kiểm tra quy tắc Firestore và tài khoản admin.':'Không lưu được: '+(e&&e.message||e),{type:'error',title:'Lỗi'});
function render(){
 const L=S.cats();
 $('list').innerHTML=L.length?'<table class="tbl"><thead><tr><th>Danh mục</th><th>Mã</th><th class="r">Sản phẩm</th><th>Mô tả</th><th class="r">Thứ tự</th><th class="r">Thao tác</th></tr></thead><tbody>'+L.map((c,i)=>'<tr><td><b>'+esc(c.name)+'</b></td><td><span class="small">'+esc(c.id)+'</span></td><td class="r">'+S.catCount(c.id)+'</td><td>'+esc(c.desc||'')+'</td><td class="r" style="white-space:nowrap"><button type="button" class="btn btn--ghost btn--sm" data-a="up" data-id="'+esc(c.id)+'"'+(i?'':' disabled')+' aria-label="Chuyển lên">↑</button> <button type="button" class="btn btn--ghost btn--sm" data-a="down" data-id="'+esc(c.id)+'"'+(i<L.length-1?'':' disabled')+' aria-label="Chuyển xuống">↓</button></td><td class="r" style="white-space:nowrap"><button type="button" class="btn btn--ghost btn--sm" data-a="edit" data-id="'+esc(c.id)+'">Sửa</button> <button type="button" class="btn btn--bad btn--sm" data-a="del" data-id="'+esc(c.id)+'">Xóa</button></td></tr>').join('')+'</tbody></table>':'<div class="empty">Chưa có danh mục nào.</div>';
}
function setErr(k,m){$('e-'+k).textContent=m||'';const el=$('c-'+k);m?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid')}
function open(c){
 editing=c?c.id:null;idTouched=!!c;
 $('cTitle').textContent=c?'Sửa danh mục':'Thêm danh mục';
 $('c-name').value=c?c.name:'';$('c-id').value=c?c.id:'';$('c-id').disabled=!!c;$('c-desc').value=c?(c.desc||''):'';
 $('c-idnote').textContent=c?'Mã không đổi được vì sản phẩm đang dùng mã này.':'';
 setErr('name','');setErr('id','');dlg.showModal();$('c-name').focus();
}
form.addEventListener('submit',async e=>{
 e.preventDefault();setErr('name','');setErr('id','');
 const name=$('c-name').value.trim(),id=editing||UP.slugify($('c-id').value.trim()||name);let ok=true;
 if(!name){setErr('name','Vui lòng nhập tên danh mục.');ok=false}
 if(!id){setErr('id','Vui lòng nhập mã danh mục.');ok=false}
 else if(!editing&&S.cats().some(c=>c.id===id)){setErr('id','Mã này đã có danh mục khác dùng.');ok=false}
 if(!ok){UP.toast('Vui lòng kiểm tra các ô được đánh dấu.',{type:'error',title:'Chưa lưu được'});return}
 const cur=S.cats().find(c=>c.id===id),c={id:id,name:name,desc:$('c-desc').value.trim(),order:cur?cur.order:S.cats().length};
 try{await S.saveCat(c)}catch(err){return fail(err)}
 dlg.close();render();UP.toast('Đã lưu danh mục "'+name+'".',{type:'success'});
});
$('c-name').addEventListener('input',e=>{if(!idTouched)$('c-id').value=UP.slugify(e.target.value)});
$('c-id').addEventListener('input',()=>{idTouched=true});
dlg.addEventListener('click',e=>{if(e.target.closest('[data-close]'))dlg.close()});
$('bAdd').addEventListener('click',()=>open(null));
$('list').addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const L=S.cats().slice(),i=L.findIndex(c=>c.id===b.dataset.id),c=L[i];if(!c)return;
 if(b.dataset.a==='edit')open(c);
 else if(b.dataset.a==='up'||b.dataset.a==='down'){
  const j=b.dataset.a==='up'?i-1:i+1;if(j<0||j>=L.length)return;
  const t=L[i];L[i]=L[j];L[j]=t;const changed=L.map((x,k)=>Object.assign({},x,{order:k}));
  try{await S.saveCats(changed)}catch(err){return fail(err)}render();
 }else{
  const n=S.catCount(c.id);
  if(n>0){UP.toast('Danh mục "'+c.name+'" còn '+n+' sản phẩm. Chuyển các sản phẩm sang danh mục khác trước khi xóa.',{type:'error',title:'Chưa xóa được'});return}
  UP.confirm('Xóa danh mục?','Danh mục "'+c.name+'" sẽ bị xóa.','Xóa',async()=>{
   let removed;try{removed=await S.removeCat(c.id)}catch(err){return fail(err)}render();
   UP.toast('Đã xóa danh mục "'+c.name+'".',{type:'info',action:{label:'Hoàn tác',onClick:async()=>{try{await S.saveCat(removed)}catch(err){return fail(err)}render()}}})});
 }
});
render();
})();
