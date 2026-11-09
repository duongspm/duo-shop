/* Urban Pulse: nạp và khởi tạo Firebase (nếu đã điền js/firebase-config.js). Chỉ nạp thư viện đăng nhập trên trang admin. */
(function(){
const c=UP.firebaseConfig||{},admin=document.body.hasAttribute('data-admin');
UP.fb=!!(c.apiKey&&c.projectId);
const V='12.3.0',base='https://cdnjs.cloudflare.com/ajax/libs/firebase/'+V+'/';
const libs=['firebase-app-compat.min.js'].concat(admin?['firebase-auth-compat.min.js']:[],['firebase-firestore-compat.min.js']);
const load=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+f;s.onload=ok;s.onerror=()=>no(new Error('Không tải được '+f));document.body.appendChild(s)});
UP.fbReady=UP.fb?(async()=>{
 for(const f of libs)await load(f);
 firebase.initializeApp(c);UP.fs=firebase.firestore();if(admin)UP.auth=firebase.auth();
 return true;
})().catch(e=>{console.error(e);UP.fb=false;return false}):Promise.resolve(false);
})();
