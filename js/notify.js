/* Urban Pulse: thông báo dạng toast (góc màn hình) và hộp thoại modal. Giao diện nằm trong inc/overlays.html.
   UP.toast('Nội dung',{type:'success|error|info',title:'Tiêu đề',action:{label:'Xem',onClick:fn},duration:ms})
   UP.modal({title:'...',body:'...',actions:[{label:'Đóng',primary:true,onClick:fn}]}) */
(function(){
const box=document.getElementById('toasts'),dlg=document.getElementById('upModal'),ICON={success:'✓',error:'!',info:'i'};
function close(t){if(!t.parentNode)return;if(UP.reduce){t.remove();return}t.classList.add('out');setTimeout(()=>t.remove(),220)}
UP.toast=function(msg,o){
 o=o||{};const type=o.type||'info',t=document.createElement('div'),ms=o.duration||(type==='error'?5200:3800);
 t.className='up-toast up-toast--'+type;t.setAttribute('role',type==='error'?'alert':'status');
 t.innerHTML='<span class="up-toast__i" aria-hidden="true">'+ICON[type]+'</span><div class="up-toast__b">'+(o.title?'<b></b>':'')+'<p></p></div>'+(o.action?'<button type="button" class="up-toast__a"></button>':'')+'<button type="button" class="up-toast__x" aria-label="Đóng thông báo">✕</button><i class="up-toast__t"></i>';
 if(o.title)t.querySelector('b').textContent=o.title;
 t.querySelector('p').textContent=msg;
 if(o.action){const a=t.querySelector('.up-toast__a');a.textContent=o.action.label;a.onclick=()=>{close(t);o.action.onClick&&o.action.onClick()}}
 t.querySelector('.up-toast__x').onclick=()=>close(t);
 const bar=t.querySelector('.up-toast__t');bar.style.animationDuration=ms+'ms';bar.addEventListener('animationend',()=>close(t));
 if(UP.reduce)setTimeout(()=>close(t),ms);
 [...box.children].forEach(c=>{if(c.querySelector('p').textContent===msg)c.remove()});
 box.appendChild(t);while(box.children.length>3)box.firstElementChild.remove();
 return t;
};
UP.modal=function(o){
 o=o||{};
 if(!dlg||!dlg.showModal){alert((o.title?o.title+'\n':'')+(o.body||''));return}
 dlg.querySelector('.up-modal__t').textContent=o.title||'';dlg.querySelector('.up-modal__b').textContent=o.body||'';
 const a=dlg.querySelector('.up-modal__a');a.innerHTML='';
 (o.actions||[{label:'Đóng',primary:true}]).forEach(x=>{const b=document.createElement('button');b.type='button';b.className='pill'+(x.primary?'':' pill--out');b.textContent=x.label;b.onclick=()=>{dlg.close();x.onClick&&x.onClick()};a.appendChild(b)});
 dlg.showModal();
};
if(dlg)dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
})();
