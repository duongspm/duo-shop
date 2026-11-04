/* Urban Pulse: hiệu ứng GSAP + ScrollTrigger (mở đầu hero, parallax, thang máy, hiện dần khi cuộn). */
(function(){
UP.initAnimations=function(){
 const reduce=UP.reduce,hasG=UP.hasG;
 if(hasG)gsap.registerPlugin(ScrollTrigger);
 if(hasG&&!reduce){
 const tl=gsap.timeline({defaults:{ease:'power4.out'}});
 tl.from('.hdr',{yPercent:-100,duration:.7,clearProps:'transform'})
  .from('.ann span',{opacity:0,y:-8,stagger:.1,duration:.5},'<')
  .from('.hero h1 .w',{yPercent:115,rotate:3,duration:1,stagger:.12},'-=.3')
  .from('.hero p,.hero .row,.trust span',{y:24,opacity:0,duration:.7,stagger:.07},'-=.6')
  .from('#patch',{scale:.6,rotate:-14,opacity:0,duration:1.1,ease:'elastic.out(1,.6)'},'-=1')
  .from('.stk',{scale:0,rotate:-40,duration:.6,stagger:.15,ease:'back.out(2)'},'-=.5');
 gsap.to('#patch',{yPercent:-10,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom top',scrub:true,onUpdate:s=>{UP.state.scrollRot=s.progress*Math.PI*1.2}});
 document.querySelector('.hdr').insertAdjacentHTML('beforeend','<i class="prog" id="prog"></i>');
 gsap.to('#prog',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.2}});
 ScrollTrigger.config({ignoreMobileResize:true});
 gsap.to('.hero h1',{yPercent:-8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

 if(UP.initTour)UP.initTour();   /* cảnh 3D tham quan cửa hàng, tạo ghim đầu tiên để thứ tự cuộn đúng */

 /* B. Dải chữ parallax ngược chiều */
 document.querySelectorAll('.bt').forEach((b,i)=>gsap.fromTo(b,{xPercent:i?-40:0},{xPercent:i?0:-40,ease:'none',scrollTrigger:{trigger:'.band',start:'top bottom',end:'bottom top',scrub:true}}));

 /* C. Thang máy: ghim màn hình, cửa đóng mở, đổi tầng khi cuộn */
 const el=document.querySelector('.elev'),vw=el.querySelector('.elev__track'),n=el.querySelectorAll('.slide').length,dl=el.querySelector('.dl'),dr=el.querySelector('.dr');
 el.classList.add('pin');
 const F=[['G','Drop 05 ngay lối vào','Bàn trưng bày hàng mới đặt ngay tầm mắt, vừa bước vào là thấy đồ của tháng này.'],['1','Tầng áo','Áo thun, hoodie, áo khoác treo theo màu để bạn chạm tay vào là biết chất vải.'],['2','Kệ giày','Sneaker trưng bày trên kệ gỗ có đèn, nhìn rõ từng đôi trước khi chọn size.'],['3','Phòng thử đồ','Thử trước khi mua, cần đổi size thì báo nhân viên.'],['4','Quầy thanh toán','Quét VietQR, ví điện tử hoặc mua trước trả sau, nhận túi và tem chính hãng.']];
 const lcd=document.getElementById('fn'),ft=document.getElementById('ft'),fd=document.getElementById('fd'),fb=[...document.querySelectorAll('#floors button')];
 let cur=0;
 function setFloor(i){if(i===cur)return;cur=i;gsap.to([ft,fd],{opacity:0,y:10,duration:.15,onComplete:()=>{lcd.textContent=F[i][0];ft.textContent=F[i][1];fd.textContent=F[i][2];gsap.to([ft,fd],{opacity:1,y:0,duration:.35})}});fb.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-current',k===i)})}
 fb[0].classList.add('on');
 gsap.set(dl,{xPercent:-100});gsap.set(dr,{xPercent:100});
 const etl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:el,start:'top top',end:'+='+(n-1)*90+'%',pin:true,scrub:.5,snap:{snapTo:'labels',duration:{min:.2,max:.6},delay:.05,ease:'power1.inOut'},onUpdate:s=>setFloor(Math.round(s.progress*(n-1)))}});
 etl.addLabel('f0',0);
 for(let i=1;i<n;i++){const s=i-1;
  etl.to([dl,dr],{xPercent:0,duration:.25,ease:'power2.in'},s).to(vw,{yPercent:-i*100/n,duration:.5},s+.25)
    .to(dl,{xPercent:-100,duration:.25,ease:'power2.out'},s+.75).to(dr,{xPercent:100,duration:.25,ease:'power2.out'},s+.75).addLabel('f'+i,i)}
 fb.forEach((b,i)=>b.addEventListener('click',()=>{const st=etl.scrollTrigger;scrollTo({top:st.start+(st.end-st.start)*(i/(n-1)),behavior:'smooth'})}));

 /* D. Parallax ảnh polaroid */
 gsap.utils.toArray('.pol .ph').forEach(p=>gsap.fromTo(p,{backgroundPositionY:'0%'},{backgroundPositionY:'100%',ease:'none',scrollTrigger:{trigger:p,start:'top bottom',end:'bottom top',scrub:true}}));
 addEventListener('load',()=>ScrollTrigger.refresh());

 function reveal(sel,y){const els=gsap.utils.toArray(sel);if(!els.length)return;gsap.set(els,{opacity:0,y:y||50});
  ScrollTrigger.batch(els,{start:'top 90%',once:true,onEnter:b=>gsap.to(b,{opacity:1,y:0,duration:.8,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'})})}
 reveal('.cat');reveal('#drops h2,#wall h2,.news h2',30);reveal('.card');reveal('.perk',30);reveal('.look h2,.look p,.look a',30);reveal('.pol',70);reveal('.news form',30);
 gsap.fromTo('.look .photo',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.3,ease:'power4.inOut',scrollTrigger:{trigger:'.look',start:'top 75%',once:true}});
 gsap.to('.look .photo',{yPercent:-8,ease:'none',scrollTrigger:{trigger:'.look',start:'top bottom',end:'bottom top',scrub:true}});
 const ch=document.getElementById('chips');ch&&ch.addEventListener('click',()=>setTimeout(()=>ScrollTrigger.refresh(),60));
}
if(!(hasG&&!reduce)){const s3=document.getElementById('store3d');s3&&s3.remove()}
 if(UP.initHeroTee)UP.initHeroTee();
};
})();
