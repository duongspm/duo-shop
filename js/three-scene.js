/* Urban Pulse: cảnh Three.js: (1) tham quan cửa hàng 3D theo cuộn, (2) áo thun 3D ở hero. Cần three r128 và GSAP. */
(function(){
UP.initTour=function(){
  const sec=document.getElementById('store3d');if(!sec)return;
  if(!window.THREE){sec.remove();return}
  const mobile=matchMedia('(max-width:820px)').matches,PI=Math.PI;
  let R;try{R=new THREE.WebGLRenderer({canvas:document.getElementById('tour3d'),antialias:!mobile})}catch(err){sec.remove();return}
  R.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.75));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
  const scene=new THREE.Scene(),SKY=new THREE.Color(0xbcd3e6),DUSK=new THREE.Color(0x2a2623);
  scene.background=SKY.clone();scene.fog=new THREE.Fog(0xbcd3e6,24,80);
  const cam=new THREE.PerspectiveCamera(62,1,.1,150),look=new THREE.Vector3(0,1.8,5);cam.position.set(0,1.6,12);

  /* texture và vật liệu */
  function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
  const drawConc=(g,w,h)=>{g.fillStyle='#8f8d88';g.fillRect(0,0,w,h);for(let i=0;i<2400;i++){const v=118+Math.random()*50|0;g.fillStyle='rgba('+v+','+v+','+(v-4)+',.35)';g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*10,2+Math.random()*6)}};
  const drawWood=(g,w,h)=>{g.fillStyle='#c79a63';g.fillRect(0,0,w,h);for(let i=0;i<80;i++){g.strokeStyle='rgba(120,75,35,'+(.08+Math.random()*.12)+')';g.lineWidth=1+Math.random()*2;g.beginPath();const x=Math.random()*w;g.moveTo(x,0);g.bezierCurveTo(x+8,h*.3,x-8,h*.6,x+4,h);g.stroke()}};
  const std=o=>new THREE.MeshStandardMaterial(o);
  const mWood=std({map:tex(256,256,drawWood),roughness:.7}),mDark=std({color:0x2b2d31,roughness:.6,metalness:.2}),mMetal=std({color:0x1a1a1c,roughness:.4,metalness:.7}),mChrome=std({color:0xcfcfcf,metalness:.8,roughness:.3});
  const mGlass=std({color:0xbfe0f0,transparent:true,opacity:.14,roughness:.05,depthWrite:false}),mLed=std({color:0xffe2b0,emissive:0xffd08a,emissiveIntensity:.5});
  const mFloor=std({map:tex(256,256,drawConc,[5,6]),roughness:.55}),mWallC=std({map:tex(256,256,drawConc,[6,2]),roughness:.95}),mWalk=std({map:tex(256,256,drawConc,[18,3]),roughness:.95});
  const mSlat=std({map:tex(256,256,drawWood,[8,2]),roughness:.75}),mBackW=std({map:tex(256,256,drawWood,[5,2]),roughness:.75}),mAsph=std({color:0x2e2f33,roughness:.95}),mCeil=std({color:0x2c2926,roughness:.9});
  const add=(m,p)=>{(p||scene).add(m);return m};
  const box=(w,h,d,mat,x,y,z,p)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return add(m,p)};
  const plane=(w,h,mat,x,y,z,ry,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry||0;m.rotation.x=rx||0;return add(m)};
  const cyl=(r,h,mat,x,y,z,p,rz,rx)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat);m.position.set(x,y,z);m.rotation.z=rz||0;m.rotation.x=rx||0;return add(m,p)};
  const texts=[];
  function signMat(txt,w,h,fg,bg,size,glow){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
   const draw=()=>{const g=c.getContext('2d');g.clearRect(0,0,w,h);if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.font=size+"px 'Alfa Slab One',Georgia,serif";g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2);t.needsUpdate=true};
   draw();texts.push(draw);return std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:glow,roughness:.6,transparent:!bg})}
  if(document.fonts&&document.fonts.load)document.fonts.load("40px 'Alfa Slab One'").then(()=>texts.forEach(f=>f()));

  /* bên ngoài: vỉa hè, đường, nhà bên cạnh, cây */
  plane(300,300,std({color:0x9aa09a,roughness:1}),0,-.06,0,0,-PI/2);
  box(160,.02,26,mAsph,0,-.01,27);box(70,.15,9,mWalk,0,.075,9.5);box(70,.12,.3,std({color:0xb9b6ae}),0,.06,14.15);
  box(14,7,14,std({color:0xd3ccbf,roughness:.9}),-13.3,3.5,-2);box(14,7,14,std({color:0xb9b1a3,roughness:.9}),13.3,3.5,-2);
  [-7.6,7.6].forEach(x=>{cyl(.12,2.2,std({color:0x4a3a2a}),x,1.1,10);[[0,3.1],[.5,3.7],[-.4,3.8]].forEach(a=>{const s=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,10),std({color:0x3f7a3a,roughness:1}));s.position.set(x+a[0],a[1],10);scene.add(s)})});

  /* mặt tiền kính */
  const F=5;
  box(12,1.4,.4,mDark,0,4.3,F);box(12,.45,.42,mWood,0,4.78,F);
  [-5.6,5.6].forEach(x=>box(.8,3.6,.4,mDark,x,1.8,F));[-1.3,1.3].forEach(x=>box(.3,3.6,.4,mDark,x,1.8,F));box(2.4,1,.4,mDark,0,3.1,F);
  plane(2.9,.72,signMat('URBAN PULSE',1024,256,'#efe3c9','#3b3835',128,.5),0,3.1,F+.21);
  [-1,1].forEach(s=>{const cx=s*3.325;plane(3.75,2.9,mGlass,cx,1.6,F);box(3.75,.08,.1,mMetal,cx,3.07,F);box(3.75,.1,.1,mMetal,cx,.15,F);box(.06,2.9,.1,mMetal,cx,1.6,F)});
  function leaf(hx,dir){const g=new THREE.Group();g.position.set(hx,0,F+.03);box(1.05,.07,.06,mMetal,dir*.525,2.52,0,g);box(1.05,.07,.06,mMetal,dir*.525,.04,0,g);box(.06,2.55,.06,mMetal,0,1.28,0,g);box(.06,2.55,.06,mMetal,dir*1.04,1.28,0,g);
   const gl=new THREE.Mesh(new THREE.PlaneGeometry(.98,2.46),mGlass);gl.position.set(dir*.52,1.28,0);g.add(gl);cyl(.015,.5,mChrome,dir*.92,1.1,.07,g);scene.add(g);return g}
  const doorL=leaf(-1.1,1),doorR=leaf(1.1,-1);
  function mannequin(x,z,top,bot){const g=new THREE.Group(),sk=std({color:0xe6e6e6,roughness:.5}),t=std({color:top,roughness:.9}),b=std({color:bot,roughness:.9});
   [-.1,.1].forEach(dx=>cyl(.07,.88,b,dx,.46,0,g));cyl(.2,.62,t,0,1.22,0,g);[-.27,.27].forEach(dx=>cyl(.05,.6,t,dx,1.2,0,g));cyl(.05,.12,sk,0,1.6,0,g);
   const h=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),sk);h.scale.y=1.25;h.position.set(0,1.76,0);g.add(h);cyl(.2,.02,mDark,0,.01,0,g);g.position.set(x,0,z);scene.add(g)}
  mannequin(-3.9,3.6,0xcfc0a8,0xb7a68a);mannequin(-2.8,3.6,0x6b6a52,0x3d5a8a);

  /* nội thất: sàn, tường, trần, đường ray đèn */
  plane(12,14,mFloor,0,.002,-2,0,-PI/2);plane(12,14,mCeil,0,3.6,-2,0,PI/2);
  plane(14,3.6,mSlat,-6,1.8,-2,PI/2);plane(14,3.6,mWallC,6,1.8,-2,-PI/2);plane(12,3.6,mBackW,0,1.8,-9);
  [-3,0,3].forEach(x=>{box(.06,.05,13,mMetal,x,3.55,-2);for(let z=3;z>-8;z-=1.6){cyl(.06,.16,mMetal,x,3.45,z);cyl(.05,.01,mLed,x,3.37,z)}});

  /* kệ giày 3D bên trái, dải LED dưới mỗi tầng */
  const shoeS=new THREE.Shape();[[0,0],[.31,0],[.32,.035],[.27,.065],[.2,.08],[.15,.115],[.07,.125],[0,.11]].forEach((p,i)=>i?shoeS.lineTo(p[0],p[1]):shoeS.moveTo(p[0],p[1]));
  const shoeG=new THREE.ExtrudeGeometry(shoeS,{depth:.1,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2});shoeG.translate(-.16,.035,-.05);shoeG.rotateY(PI/2);
  const soleG=new THREE.BoxGeometry(.11,.04,.34),soleM=std({color:0xf4efe6,roughness:.6}),shoeMats={},pal=[0xf6f0e1,0x2a2a2e,0xcf3a21,0x3567d8,0xf2b31b,0x8ee0a8,0xc9a6e6,0xe8789e,0x7f8fae,0x9a6b3a];
  [.35,.95,1.55,2.15,2.75].forEach((y,r)=>{box(.46,.04,8,mWood,-5.77,y,-.2);box(.03,.03,7.8,mLed,-5.56,y-.04,-.2);
   if(r<4)for(let i=0;i<11;i++){const c=pal[(i*3+r*5)%pal.length],m=shoeMats[c]||(shoeMats[c]=std({color:c,roughness:.7})),z=3.4-i*.7;
    const s=new THREE.Mesh(shoeG,m);s.position.set(-5.77,y+.02,z);scene.add(s);const so=new THREE.Mesh(soleG,soleM);so.position.set(-5.77,y+.04,z);scene.add(so)}});
  box(.46,3,.04,mWood,-5.77,1.5,3.9);box(.46,3,.04,mWood,-5.77,1.5,-4.3);

  /* sào treo áo 3D: sào trung tâm kiểu ống thép và sào gắn tường bên phải */
  const teeS=new THREE.Shape();[[25,0],[40,8],[60,8],[75,0],[100,22],[86,38],[78,30],[78,100],[22,100],[22,30],[14,38],[0,22]].forEach((p,i)=>{const X=(p[0]-50)/50*.34,Y=(50-p[1])/50*.38;i?teeS.lineTo(X,Y):teeS.moveTo(X,Y)});
  const teeG=new THREE.ExtrudeGeometry(teeS,{depth:.03,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:2});teeG.translate(0,0,-.025);
  const gm={},hookG=new THREE.TorusGeometry(.03,.006,6,12,PI*1.5),mHang=std({color:0xd9b98a,roughness:.7});
  function garment(x,y,z,ry,col,s){const g=new THREE.Group(),m=gm[col]||(gm[col]=std({color:col,roughness:.95})),t=new THREE.Mesh(teeG,m);t.position.y=-.48;g.add(t);
   box(.34,.014,.014,mHang,0,-.1,0,g);const h=new THREE.Mesh(hookG,mMetal);h.position.y=.03;g.add(h);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s||1);scene.add(g)}
  const RZ=-2.5,RY=1.95;
  [-2.2,2.2].forEach(x=>cyl(.04,2.3,mMetal,x,1.15,RZ));box(4.9,.07,.7,mWood,0,2.32,RZ);cyl(.03,4.4,mMetal,0,RY,RZ,undefined,PI/2);
  garment(-1.85,RY,RZ+.06,0,0x14110f,1.35);plane(.5,.1,signMat('URBAN PULSE',512,100,'#ffffff',null,64,.1),-1.85,1.36,RZ+.077);
  [0xf4f1ee,0xf4f1ee,0xf4f1ee,0xb7b7b7,0x14110f,0x7a8a62,0x15295a,0x7a8a62,0x15295a,0x1c2a4a,0x14110f].forEach((c,i)=>garment(-1.2+i*.3,RY,RZ+.02-(i%2)*.02,-.5,c,1));
  box(4.6,.06,.78,mWood,0,.75,RZ+.02);[-2.15,2.15].forEach(x=>[-.3,.3].forEach(zz=>box(.05,.75,.05,mWood,x,.375,RZ+zz)));
  [[-1.6,0x14110f],[-.9,0xf4f1ee],[-.2,0x8f8d88],[.5,0x14110f],[1.2,0x1c2a4a],[1.8,0xf4f1ee]].forEach(p=>box(.34,.06,.3,std({color:p[1],roughness:.95}),p[0],.81,RZ+.05));
  cyl(.025,10,mMetal,5.55,1.95,-1,undefined,0,PI/2);
  const gcols=[0x14110f,0xf4f1ee,0x7a8a62,0x15295a,0x8f8d88,0x14110f,0xc2b79d,0x2b3350];
  for(let i=0;i<22;i++)garment(5.5,1.95,3.5-i*.42,-PI/2,gcols[i%gcols.length],1);
  plane(3.4,.7,signMat('URBAN PULSE',1024,210,'#ffe6b0','#6b6862',120,.8),5.97,2.9,-2.5,-PI/2);

  /* quầy thanh toán, khung ảnh thật trên tường */
  box(4,1.05,.9,mWood,0,.525,-7);box(4.3,.06,1.05,std({color:0x6b4a2a,roughness:.5}),0,1.08,-7);
  plane(3.4,.72,signMat('URBAN PULSE',1024,215,'#e9e2d2','#8d877c',118,.9),0,.55,-6.545);[.93,.17].forEach(y=>box(3.5,.03,.03,mLed,0,y,-6.54));
  box(.5,.32,.04,mMetal,.7,1.4,-7.1);box(.06,.2,.06,mMetal,.7,1.2,-7.1);
  const imgs=[...document.querySelectorAll('.slide img')],loader=new THREE.TextureLoader();
  [[-3.4,1],[0,3],[3.4,2]].forEach(f=>{const im=imgs[f[1]];if(!im)return;box(2.42,1.4,.04,mMetal,f[0],2.4,-8.97);
   loader.load(im.src,t=>{t.encoding=THREE.sRGBEncoding;plane(2.3,1.285,std({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.35,roughness:.8}),f[0],2.4,-8.94)})});

  /* ánh sáng: ngoài trời (nắng + môi trường) chuyển sang đèn spotlight ấm bên trong */
  const sun=new THREE.DirectionalLight(0xfff2dc,1.4),hemi=new THREE.HemisphereLight(0xdfeaf5,0x8a8a84,1),spots=[];sun.position.set(6,12,16);scene.add(sun,hemi);
  function spot(px,py,pz,tx,ty,tz,i,ang){const s=new THREE.SpotLight(0xffe0b0,0,16,ang,.6,1.2);s.position.set(px,py,pz);s.target.position.set(tx,ty,tz);scene.add(s,s.target);s.userData.i=i;spots.push(s)}
  spot(0,3.5,-.4,0,1.2,-2.5,3.2,.7);spot(-3.2,3.5,1.4,-5.9,1.3,1,2.6,.55);spot(-3.2,3.5,-2.6,-5.9,1.3,-2.6,2.6,.55);spot(3.4,3.5,-1.8,6,1.4,-2,2.4,.6);spot(0,3.5,-5.6,0,1,-7,2.6,.6);
  const entry=new THREE.PointLight(0xffd9a0,0,10,1.5);entry.position.set(0,3.2,2.5);scene.add(entry);
  const st={out:1,inn:.35,fov:62};
  function applyLight(){sun.intensity=.15+1.25*st.out;hemi.intensity=.2+.8*st.out;scene.background.copy(DUSK).lerp(SKY,st.out);scene.fog.color.copy(scene.background);
   spots.forEach(s=>{s.intensity=s.userData.i*st.inn});entry.intensity=.8*st.inn;mLed.emissiveIntensity=.35+1.4*st.inn;R.toneMappingExposure=.95+.2*st.out}

  /* kích thước, con trỏ, hotspot */
  let vis=true,mx=0,my=0,mxs=0,mys=0,prog=0;const tmp=new THREE.Vector3(),tp=new THREE.Vector3();
  function size(){const w=sec.clientWidth,h=sec.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  size();addEventListener('resize',size);
  sec.addEventListener('pointermove',e=>{const b=sec.getBoundingClientRect();mx=((e.clientX-b.left)/b.width-.5)*2;my=-((e.clientY-b.top)/b.height-.5)*2});
  const hs=[...sec.querySelectorAll('.hs')],hsPos=[new THREE.Vector3(-1.6,1.55,-2.2),new THREE.Vector3(-5.4,1.5,-.5),new THREE.Vector3(0,1.3,-6.6)];
  hs.forEach(b=>b.addEventListener('click',()=>{const t=document.querySelector(b.dataset.to);if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-72,behavior:'smooth'})}));
  function placeHS(){hs.forEach((e,i)=>{tp.copy(hsPos[i]).project(cam);e.style.left=((tp.x+1)/2*sec.clientWidth)+'px';e.style.top=((1-tp.y)/2*sec.clientHeight)+'px'})}
  new IntersectionObserver(a=>{vis=a[0].isIntersecting}).observe(sec);
  function frame(){requestAnimationFrame(frame);if(!vis)return;mxs+=(mx-mxs)*.06;mys+=(my-mys)*.06;applyLight();cam.fov=st.fov;cam.updateProjectionMatrix();
   tmp.set(look.x+mxs*.5,look.y+mys*.25,look.z);cam.lookAt(tmp);cam.updateMatrixWorld();if(prog>.9)placeHS();R.render(scene,cam)}
  frame();

  /* GSAP timeline gắn ScrollTrigger: camera.position + điểm nhìn + FOV + ánh sáng + chữ */
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=700%',pin:true,anticipatePin:1,scrub:1.2,
   onUpdate:s=>{prog=s.progress;document.getElementById('tprog').style.width=(prog*100)+'%'}}});
  tl.to(cam.position,{x:0,y:1.6,z:4,duration:.4},0).to(look,{x:0,y:1.5,z:-3,duration:.4},0)
    .to(cam.position,{x:.6,y:1.6,z:1.8,duration:.3},.4).to(look,{x:-5.2,y:1.4,z:-.2,duration:.3},.4)
    .to(cam.position,{x:0,y:1.5,z:0,duration:.3},.7).to(look,{x:0,y:1.35,z:-2.6,duration:.3},.7)
    .to(st,{fov:56,duration:.4},0).to(st,{fov:52,duration:.3},.4).to(st,{fov:48,duration:.3},.7)
    .to(doorL.rotation,{y:-1.45,duration:.25},.04).to(doorR.rotation,{y:1.45,duration:.25},.04)
    .to(st,{out:.15,duration:.25},.28).to(st,{inn:1,duration:.3},.3)
    .to('#tcue',{autoAlpha:0,duration:.04},.03)
    .to('.t1',{autoAlpha:0,y:-30,duration:.05},.24)
    .fromTo('.t2',{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.06},.36).to('.t2',{autoAlpha:0,y:-30,duration:.05},.6)
    .fromTo('.t3',{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.06},.7).to('.t3',{autoAlpha:0,y:-20,duration:.04},.9)
    .fromTo('.hs',{autoAlpha:0,scale:.4},{autoAlpha:1,scale:1,duration:.05,stagger:.01,ease:'back.out(2)'},.93);
  applyLight();
 };

UP.initHeroTee=function(){
 const reduce=UP.reduce;
 const patch=document.getElementById('patch'),teeEl=document.getElementById('tee');
 if(!window.THREE||!patch)return;
 try{
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;border-radius:50%;pointer-events:none';
  const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50);cam.position.set(0,0,6.2);
  scene.add(new THREE.AmbientLight(0xffffff,.75));
  const key=new THREE.DirectionalLight(0xfff1dc,.9);key.position.set(3,4,5);scene.add(key);
  const rim=new THREE.PointLight(0xcf3a21,1.6,14);rim.position.set(-3,-2,3);scene.add(rim);
  const pts=[[25,0],[40,8],[60,8],[75,0],[100,22],[86,38],[78,30],[78,100],[22,100],[22,30],[14,38],[0,22]],sh=new THREE.Shape();
  pts.forEach((q,i)=>{const X=(q[0]-50)/50*1.35,Y=(50-q[1])/50*1.6;i?sh.lineTo(X,Y):sh.moveTo(X,Y)});sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.38,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:4});geo.center();
  const g=new THREE.Group();g.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xf6f0e1,roughness:.75,metalness:.05})));
  const badge=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.05,48),new THREE.MeshStandardMaterial({color:0xcf3a21,roughness:.5}));badge.rotation.x=Math.PI/2;badge.position.set(-.32,.3,.3);g.add(badge);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,12,48),new THREE.MeshStandardMaterial({color:0x15295a}));ring.position.set(-.32,.3,.325);g.add(ring);
  g.scale.setScalar(.62);scene.add(g);
  patch.insertBefore(cv,patch.querySelector('.stk'));
  function size(){const w=patch.clientWidth;r.setSize(w,w,false);cam.aspect=1;cam.updateProjectionMatrix();r.render(scene,cam)}
  size();addEventListener('resize',size);
  let tx=0,ty=0,cx=0,cy=0,vis=true;
  patch.addEventListener('pointermove',e=>{const b=patch.getBoundingClientRect();tx=((e.clientX-b.left)/b.width-.5)*1.1;ty=((e.clientY-b.top)/b.height-.5)*.7});
  patch.addEventListener('pointerleave',()=>{tx=0;ty=0});
  new IntersectionObserver(a=>{vis=a[0].isIntersecting}).observe(patch);
  const clock=new THREE.Clock();
  function frame(){requestAnimationFrame(frame);if(!vis)return;const t=clock.getElapsedTime();
   cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;g.rotation.y=cx+UP.state.scrollRot+Math.sin(t*.6)*.12;g.rotation.x=cy;g.position.y=Math.sin(t*1.2)*.06;rim.position.x=-3+Math.sin(t*.8);r.render(scene,cam)}
  if(!reduce)frame();
  teeEl.style.display='none';
 }catch(err){}
 const tp=document.getElementById('patch'),tt=document.getElementById('tee');
 if(tp&&tt&&!reduce){
  tp.addEventListener('mousemove',e=>{const r=tp.getBoundingClientRect();tt.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*50+'deg');tt.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*30+'deg')});
  tp.addEventListener('mouseleave',()=>{tt.style.setProperty('--rx','0deg');tt.style.setProperty('--ry','0deg')});
 }
};
})();
