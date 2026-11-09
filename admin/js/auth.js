/* Urban Pulse Admin: đăng nhập admin bằng Firebase Authentication (email và mật khẩu).
   Tài khoản admin do chủ shop tự tạo trong Firebase console, không có trang đăng ký. Admin tự đổi mật khẩu và đặt lại qua email.
   Quyền admin = có tài liệu admins/<uid> trong Firestore (chỉ tạo được trong console). Chưa cấu hình Firebase thì chạy chế độ thử. */
(function(){
const ERR={'auth/invalid-credential':'Email hoặc mật khẩu chưa đúng.','auth/wrong-password':'Mật khẩu chưa đúng.','auth/user-not-found':'Email hoặc mật khẩu chưa đúng.','auth/invalid-email':'Email chưa đúng định dạng.','auth/too-many-requests':'Bạn thử quá nhiều lần. Hãy đợi một lúc rồi thử lại, hoặc đặt lại mật khẩu.','auth/network-request-failed':'Không kết nối được mạng.','auth/weak-password':'Mật khẩu mới quá yếu, cần ít nhất 8 ký tự.','auth/requires-recent-login':'Phiên đăng nhập đã cũ, hãy đăng xuất và đăng nhập lại.','permission-denied':'Không có quyền đọc dữ liệu. Kiểm tra quy tắc Firestore đã đăng chưa.'};
const msg=e=>ERR[e&&e.code]||('Có lỗi xảy ra: '+((e&&e.message)||e));
const esc=s=>UP.esc(s);
function gate(html){let g=document.getElementById('gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g)}g.innerHTML='<div class="gate__box"><h1>Urban Pulse<small>Quản trị</small></h1>'+html+'</div>';return g}
function showLogin(){
 const g=gate('<form id="gform" novalidate><div class="f"><label for="g-mail">Email</label><input class="in" id="g-mail" type="email" autocomplete="username"></div><div class="f" style="margin-top:.8rem"><label for="g-pw">Mật khẩu</label><input class="in" id="g-pw" type="password" autocomplete="current-password"></div><p class="err" id="g-err" role="alert"></p><button class="btn" type="submit" id="g-go" style="width:100%">Đăng nhập</button><p style="margin-top:1rem;text-align:center"><button type="button" class="lnk" id="g-forgot">Quên mật khẩu?</button></p></form>');
 const $=id=>g.querySelector('#'+id),mail=$('g-mail'),pw=$('g-pw'),err=$('g-err'),go=$('g-go');
 $('gform').onsubmit=async e=>{e.preventDefault();err.textContent='';err.className='err';
  if(!mail.value.trim()||!pw.value){err.textContent='Vui lòng nhập email và mật khẩu.';return}
  go.disabled=true;try{await UP.auth.signInWithEmailAndPassword(mail.value.trim(),pw.value)}catch(x){err.textContent=msg(x);go.disabled=false}};
 $('g-forgot').onclick=async()=>{err.className='err';if(!mail.value.trim()){err.textContent='Nhập email của bạn rồi bấm "Quên mật khẩu".';return}
  try{await UP.auth.sendPasswordResetEmail(mail.value.trim());err.className='err ok';err.textContent='Nếu email này có tài khoản, thư đặt lại mật khẩu đã được gửi.'}catch(x){err.textContent=msg(x)}};
 mail.focus();
}
function showDenied(u){const g=gate('<p>Tài khoản <b>'+esc(u.email)+'</b> đăng nhập được nhưng chưa có quyền quản trị.</p><p class="small" style="margin:.6rem 0 1rem">Chủ cửa hàng cần tạo tài liệu <b>admins/'+esc(u.uid)+'</b> trong Firestore (xem SETUP-FIREBASE.md).</p><button type="button" class="btn btn--ghost" id="g-out">Đăng xuất</button>');g.querySelector('#g-out').onclick=out}
function showError(e){const g=gate('<p class="err" role="alert">'+esc(msg(e))+'</p><button type="button" class="btn" id="g-retry" style="margin-top:1rem">Thử lại</button> <button type="button" class="btn btn--ghost" id="g-out" style="margin-top:1rem">Đăng xuất</button>');g.querySelector('#g-retry').onclick=()=>location.reload();g.querySelector('#g-out').onclick=out}
const out=async()=>{try{await UP.auth.signOut()}catch(e){}location.reload()};
function pwDialog(u){
 let d=document.getElementById('pwdlg');
 if(!d){d=document.createElement('dialog');d.className='dlg';d.id='pwdlg';d.setAttribute('aria-labelledby','pwT');
  d.innerHTML='<form id="pwform" novalidate><header class="dlg__h"><h2 id="pwT">Đổi mật khẩu</h2><button type="button" class="x" data-close aria-label="Đóng">✕</button></header><div class="dlg__b"><div class="f"><label for="pw-cur">Mật khẩu hiện tại</label><input class="in" id="pw-cur" type="password" autocomplete="current-password"></div><div class="f" style="margin-top:.8rem"><label for="pw-new">Mật khẩu mới (ít nhất 8 ký tự)</label><input class="in" id="pw-new" type="password" autocomplete="new-password"></div><div class="f" style="margin-top:.8rem"><label for="pw-cf">Nhập lại mật khẩu mới</label><input class="in" id="pw-cf" type="password" autocomplete="new-password"></div><p class="err" id="pw-err" role="alert"></p></div><footer class="dlg__f"><button type="button" class="btn btn--ghost" data-close>Hủy</button><button type="submit" class="btn" id="pw-go">Đổi mật khẩu</button></footer></form>';
  document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.close()});
  d.querySelector('#pwform').onsubmit=async e=>{e.preventDefault();const g=id=>d.querySelector('#'+id),err=g('pw-err'),cur=g('pw-cur').value,nw=g('pw-new').value,cf=g('pw-cf').value;err.textContent='';
   if(!cur){err.textContent='Vui lòng nhập mật khẩu hiện tại.';return}
   if(nw.length<8){err.textContent='Mật khẩu mới cần ít nhất 8 ký tự.';return}
   if(nw!==cf){err.textContent='Hai mật khẩu mới chưa giống nhau.';return}
   if(nw===cur){err.textContent='Mật khẩu mới phải khác mật khẩu hiện tại.';return}
   g('pw-go').disabled=true;
   try{await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,cur));await u.updatePassword(nw);d.close();d.querySelector('#pwform').reset();UP.toast('Mật khẩu đã được thay đổi.',{type:'success'})}
   catch(x){err.textContent=(x&&(x.code==='auth/invalid-credential'||x.code==='auth/wrong-password'))?'Mật khẩu hiện tại chưa đúng.':msg(x)}
   g('pw-go').disabled=false};}
 d.querySelector('#pwform').reset();d.querySelector('#pw-err').textContent='';d.showModal();d.querySelector('#pw-cur').focus();
}
function account(u){
 const a=document.getElementById('acct');if(!a)return;a.hidden=false;
 document.getElementById('acctMail').textContent=u.email;
 const n=document.getElementById('localNote');n&&(n.hidden=true);
 document.getElementById('btnPw').onclick=()=>pwDialog(u);document.getElementById('btnOut').onclick=out;
}
function login(){return new Promise(resolve=>{let done=false;
 UP.auth.onAuthStateChanged(async u=>{
  if(done){if(!u)location.reload();return}
  if(!u){showLogin();return}
  try{const d=await UP.fs.collection('admins').doc(u.uid).get();
   if(d.exists){done=true;const g=document.getElementById('gate');g&&g.remove();account(u);resolve(u)}else showDenied(u)}
  catch(e){showError(e)}})})}
UP.dataReady=(async()=>{
 const on=await UP.fbReady;
 if(on)await login();
 await Promise.all([UP.store.load(true),UP.orders.load()]);
 UP.refreshBadge&&UP.refreshBadge();
})();
})();
