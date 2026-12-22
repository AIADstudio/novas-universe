/* ===========================================================
   NOVA'S UNIVERSE — Aurora Skies flying in 3D.
   The old endless-flight rules still run underneath; this
   draws a real night sky: northern lights, stars, clouds far
   below, your hero flying on a glider (Nova on her own wings),
   and sweets and crystals to dodge. Fly through the 3 gold
   star rings for an extra star. Fairy Rossy flies alongside.
   =========================================================== */
"use strict";
const FL3={on:false,want:false,K:0.004};
function fl3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Init==="function"&&!T3.failed&&t3Init()}
function fl3Glow(){
  if(!FL3.glowT)FL3.glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,235,255,.7)");r.addColorStop(1,"rgba(220,200,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  return FL3.glowT;
}
function fl3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=FL3.bi; FL3.bi=(FL3.bi+1)%FL3.bl.length;
    FL3.bp[i*3]=x; FL3.bp[i*3+1]=y; FL3.bp[i*3+2]=z;
    const a=Math.random()*6.28, u=Math.random()*2-1, sp=2+Math.random()*4, r=Math.sqrt(1-u*u);
    FL3.bv[i*3]=Math.cos(a)*r*sp; FL3.bv[i*3+1]=u*sp; FL3.bv[i*3+2]=Math.sin(a)*r*sp+6; FL3.bl[i]=0.5+Math.random()*0.6;
    c.set(cols[k%cols.length]); FL3.bc[i*3]=c.r; FL3.bc[i*3+1]=c.g; FL3.bc[i*3+2]=c.b}
}
function fl3Build(){
  const S=new THREE.Scene(); FL3.scene=S; FL3.anim=[];
  S.fog=new THREE.Fog("#2a1a5e",60,260);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color("#0b0a2e")},mid:{value:new THREE.Color("#2a1a6a")},low:{value:new THREE.Color("#8a4fb8")},bot:{value:new THREE.Color("#f0c8f0")}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.12?mix(mid,top,smoothstep(0.12,0.7,h)):(h>-0.05?mix(low,mid,smoothstep(-0.05,0.12,h)):mix(low,bot,smoothstep(-0.05,-0.25,h)));gl_FragColor=vec4(c,1.0);}"}));
  sky.renderOrder=-10; FL3.sky=sky; S.add(sky);
  if(typeof t3Pano==="function")t3Pano(S,6);
  S.add(new THREE.HemisphereLight("#d8c8ff","#3a2a6a",1.3));
  const dl=new THREE.DirectionalLight("#ffe8ff",1.4); dl.position.set(-10,20,-10); S.add(dl); S.add(dl.target); FL3.sun=dl;
  /* stars */
  const R=t3Rng(301), n=900, sg=new THREE.BufferGeometry(), sp=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=R()*Math.PI*2, e=-0.1+R()*1.4, r=420; sp[i*3]=Math.cos(a)*Math.cos(e)*r; sp[i*3+1]=Math.sin(e)*r; sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  sg.setAttribute("position",new THREE.BufferAttribute(sp,3));
  FL3.stars=new THREE.Points(sg,new THREE.PointsMaterial({size:2.2,map:fl3Glow(),transparent:true,depthWrite:false,color:"#fff6e0",fog:false})); S.add(FL3.stars);
  /* the northern lights: soft curtains that ripple */
  FL3.aur=[];
  const at=t3Canvas(256,256,function(g,w,h){const gr=g.createLinearGradient(0,h,0,0); gr.addColorStop(0,"rgba(120,255,200,0)"); gr.addColorStop(0.15,"rgba(120,255,200,.9)"); gr.addColorStop(0.5,"rgba(200,140,255,.55)"); gr.addColorStop(1,"rgba(255,120,220,0)"); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.globalCompositeOperation="destination-in"; for(let x=0;x<w;x+=4){g.fillStyle="rgba(0,0,0,"+(0.35+0.65*Math.abs(Math.sin(x*0.07)))+")"; g.fillRect(x,0,4,h)}});
  [["#ffffff",-60,0.0],["#ffd6ff",40,1.7],["#d6fff0",-10,3.1]].forEach(function(a,i){
    const geo=new THREE.PlaneGeometry(260,70,40,1), m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:at,color:a[0],transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));
    m.position.set(a[1],38+i*8,170+i*30); m.rotation.y=(i-1)*0.25; S.add(m);
    FL3.aur.push({m:m,base:geo.attributes.position.array.slice(),ph:a[2]})});
  /* a sea of soft clouds far below */
  const sea=t3Canvas(512,512,function(g,w,h){g.fillStyle="#e8c8f4"; g.fillRect(0,0,w,h); const r2=t3Rng(5);
    for(let i=0;i<220;i++){const x=r2()*w, y=r2()*h, rr2=20+r2()*60, gr=g.createRadialGradient(x,y,2,x,y,rr2); gr.addColorStop(0,r2()<0.5?"rgba(255,255,255,.9)":"rgba(255,214,240,.85)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(x-rr2,y-rr2,rr2*2,rr2*2)}});
  sea.wrapS=sea.wrapT=THREE.RepeatWrapping; sea.repeat.set(6,6); FL3.seaT=sea;
  FL3.sea=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({map:sea,roughness:1,emissive:"#5a3a8a",emissiveIntensity:0.25}));
  FL3.sea.rotation.x=-Math.PI/2; FL3.sea.position.y=-18; S.add(FL3.sea);
  /* clouds far below, recycled as you fly */
  FL3.clouds=[]; const saveL=T3.L; T3.L={cols:[],solid:[],anim:[],mapHouses:[]};
  try{for(let i=0;i<14;i++){const g=new THREE.Group(); S.add(g); t3Cloud(g,T3.L,0,0,0,3+R()*3); g.position.set((R()-0.5)*90,-14-R()*6,R()*240); FL3.clouds.push(g)}}finally{T3.L=saveL}
  /* sparkles */
  const N=420, bg=new THREE.BufferGeometry(); FL3.bp=new Float32Array(N*3); FL3.bc=new Float32Array(N*3); FL3.bv=new Float32Array(N*3); FL3.bl=new Float32Array(N); FL3.bi=0;
  for(let i=0;i<N;i++)FL3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(FL3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(FL3.bc,3));
  FL3.pts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.4,map:fl3Glow(),transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  FL3.pts.frustumCulled=false; S.add(FL3.pts);
  /* the glider under the hero */
  const c=CHARS[who], sh=new THREE.Shape();
  sh.moveTo(-1.6,0.1); sh.quadraticCurveTo(-0.7,0.42,0,0.2); sh.quadraticCurveTo(0.7,0.42,1.6,0.1); sh.quadraticCurveTo(0.7,-0.28,0,-0.24); sh.quadraticCurveTo(-0.7,-0.28,-1.6,0.1);
  const gg=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:2}); gg.rotateX(-Math.PI/2); gg.center();
  FL3.glider=new THREE.Mesh(gg,t3Mat(c.s1,{emissive:c.s2,emissiveIntensity:0.35,roughness:0.35,metalness:0.2})); S.add(FL3.glider);
  FL3.trail=[]; for(let i=0;i<2;i++){const tg=new THREE.BufferGeometry(); const arr=new Float32Array(14*3); tg.setAttribute("position",new THREE.BufferAttribute(arr,3));
    const l=new THREE.Line(tg,new THREE.LineBasicMaterial({color:c.tok,transparent:true,opacity:0.6})); l.frustumCulled=false; S.add(l); FL3.trail.push({l:l,a:arr,n:0})}
  /* the obstacles are made as they come near */
  FL3.objs=new Map();
  /* three gold star rings */
  FL3.rings=[]; FL3.rgot=0;
  [150,450,800].forEach(function(d,i){const z=d*46, x=[-500,600,-200][i], y=[200,-250,350][i];
    const g=new THREE.Group(); g.position.set(x*FL3.K,y*FL3.K,z*FL3.K); S.add(g);
    const r=new THREE.Mesh(new THREE.TorusGeometry(1.6,0.14,10,40),t3Mat("#ffd23f",{emissive:"#ffb300",emissiveIntensity:0.9,metalness:0.4,roughness:0.3})); g.add(r);
    const st=new THREE.Sprite(new THREE.SpriteMaterial({map:fl3Glow(),color:"#ffe27a",transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); st.scale.set(5,5,1); g.add(st);
    FL3.rings.push({g:g,x:x,y:y,z:z,got:false,passed:false})});
}
function fl3Prop(r){
  const g=new THREE.Group(), s=r.r*FL3.K, c=r.c;
  if(r.k===0){ /* a crystal cluster */
    const m=t3Mat(c,{emissive:c,emissiveIntensity:0.45,roughness:0.15,metalness:0.2,transparent:true,opacity:0.92,flatShading:true});
    [[0,0,0,1],[0.55,-0.2,0.1,0.6],[-0.5,-0.25,-0.1,0.65],[0.1,0.5,0.2,0.5]].forEach(function(a){const o=new THREE.Mesh(new THREE.OctahedronGeometry(s*a[3],0),m); o.scale.y=1.6; o.position.set(a[0]*s,a[1]*s,a[2]*s); o.rotation.z=a[0]*0.8; g.add(o)})}
  else if(r.k===1){ /* a wrapped sweet */
    const m=t3Mat(c,{roughness:0.3,emissive:c,emissiveIntensity:0.2}), w=t3Mat("#ffffff",{roughness:0.4});
    const b=new THREE.Mesh(new THREE.SphereGeometry(s*0.7,20,14),m); b.scale.x=1.3; g.add(b);
    [-1,1].forEach(function(d){const e=new THREE.Mesh(new THREE.ConeGeometry(s*0.45,s*0.6,10),w); e.rotation.z=d*Math.PI/2; e.position.x=d*s*1.1; g.add(e)})}
  else if(r.k===2){ /* a lollipop */
    const tx=t3Canvas(128,128,function(gx,w,h){gx.translate(64,64); for(let i=0;i<8;i++){gx.fillStyle=i%2?c:"#ffffff"; gx.beginPath(); gx.moveTo(0,0); gx.arc(0,0,62,i*Math.PI/4+0.3,(i+1)*Math.PI/4+0.3); gx.closePath(); gx.fill()}});
    const d=new THREE.Mesh(new THREE.CylinderGeometry(s*0.85,s*0.85,s*0.25,28),[t3Mat(c),new THREE.MeshStandardMaterial({map:tx,roughness:0.3}),new THREE.MeshStandardMaterial({map:tx,roughness:0.3})]); d.rotation.x=Math.PI/2; g.add(d);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(s*0.06,s*0.06,s*1.6,8),t3Mat("#ffffff")); st.position.y=-s*1.4; g.add(st)}
  else { /* a cupcake */
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(s*0.65,s*0.45,s*0.7,16),t3Mat("#ffd6a8",{roughness:0.6})); cup.position.y=-s*0.35; g.add(cup);
    const ic=new THREE.Mesh(new THREE.SphereGeometry(s*0.72,18,12,0,Math.PI*2,0,Math.PI/2),t3Mat(c,{roughness:0.45})); ic.position.y=-0.02; g.add(ic);
    const ch=new THREE.Mesh(new THREE.SphereGeometry(s*0.18,12,8),t3Mat("#ff3d6a",{emissive:"#ff3d6a",emissiveIntensity:0.3})); ch.position.y=s*0.75; g.add(ch)}
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:fl3Glow(),color:c,transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending})); gl.scale.set(s*3.2,s*3.2,1); g.add(gl);
  return g;
}
function fl3Enter(){
  if(!fl3Ok())return false;
  try{
    fl3Build();
    FL3.last=performance.now(); FL3.tt=0; FL3.idle=0; FL3.autoT=0; FL3.lastLives=M.lives;
    FL3.rig=null; FL3.pet=null; FL3.on=true; FL3.P={x:0,y:0,z:0,face:0}; FL3.cx=0; FL3.cy=0;
    ROS.lead=0; ROS.tg=null; if(ROS.g)ROS.g.pos=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} FL3.on=false; return false}
}
function fl3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!FL3.rig||FL3.rig.id!==id)){if(FL3.rig&&FL3.rig.root.parent)FL3.rig.root.parent.remove(FL3.rig.root); FL3.rig=h3Make(id); FL3.scene.add(FL3.rig.root)}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!FL3.pet||FL3.pet.kind!==pk){if(FL3.pet&&FL3.pet.root&&FL3.pet.root.parent)FL3.pet.root.parent.remove(FL3.pet.root); FL3.pet=p3Make(pk); if(FL3.pet.root)FL3.scene.add(FL3.pet.root)}}
}
function fl3Update(){
  const now=performance.now(); let dt=(now-FL3.last)/1000; FL3.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); FL3.tt+=dt; FL3.dt=dt;
  const tt=FL3.tt, K=FL3.K, P=FL3.P;
  P.x=M.x*K; P.y=M.y*K; P.z=M.z*K;
  FL3.anim.forEach(function(f){try{f(tt,dt)}catch(e){}});
  for(let i=0;i<FL3.bl.length;i++){if(FL3.bl[i]<=0)continue; FL3.bl[i]-=dt; FL3.bp[i*3]+=FL3.bv[i*3]*dt; FL3.bp[i*3+1]+=FL3.bv[i*3+1]*dt; FL3.bp[i*3+2]+=FL3.bv[i*3+2]*dt; if(FL3.bl[i]<=0)FL3.bp[i*3+1]=-999}
  FL3.pts.geometry.attributes.position.needsUpdate=true; FL3.pts.geometry.attributes.color.needsUpdate=true;
  /* sky things travel with you */
  FL3.sky.position.set(P.x,0,P.z); FL3.stars.position.set(P.x,0,P.z); FL3.sea.position.set(P.x,-18,P.z+100); FL3.seaT.offset.set(P.x/700*6,-P.z/700*6);
  FL3.aur.forEach(function(a,i){a.m.position.z=P.z+170+i*30; const arr=a.m.geometry.attributes.position.array;
    for(let k=0;k<arr.length;k+=3){arr[k+2]=a.base[k+2]+Math.sin(a.base[k]*0.05+tt*0.6+a.ph)*8} a.m.geometry.attributes.position.needsUpdate=true;
    a.m.material.opacity=0.45+Math.sin(tt*0.4+a.ph)*0.12});
  FL3.clouds.forEach(function(c){if(c.position.z<P.z-30){c.position.z+=260; c.position.x=P.x+(Math.random()-0.5)*90}});
  /* obstacles near you */
  const seen=new Set();
  M.rocks.forEach(function(r){
    const dz=(r.z-M.z)*K; if(dz<-6||dz>130)return;
    let g=FL3.objs.get(r); if(!g){g=fl3Prop(r); FL3.scene.add(g); FL3.objs.set(r,g)}
    seen.add(r);
    g.position.set(r.x*K,r.y*K+Math.sin(tt*1.2+r.sp)*0.3,r.z*K); g.rotation.z=Math.sin(tt*0.8+r.sp)*0.3; g.rotation.y=tt*0.4+r.sp;
  });
  FL3.objs.forEach(function(g,r){if(!seen.has(r)){FL3.scene.remove(g); FL3.objs.delete(r)}});
  /* bumped into something */
  if(M.lives<FL3.lastLives){fl3Burst(P.x,P.y,P.z+1,40,["#ff6fb5","#ffffff","#c9a7ff"]); rsSay(M.lives>0?"Oops! Steer around the sweets and crystals. You have one heart left!":"Great flying! Let's try again!","star")}
  FL3.lastLives=M.lives;
  /* rings */
  FL3.rings.forEach(function(rg){
    rg.g.rotation.z=tt*0.8; rg.g.rotation.y=Math.sin(tt*0.7)*0.3;
    if(!rg.passed&&M.z>=rg.z){rg.passed=true;
      if(Math.hypot(M.x-rg.x,M.y-rg.y)<420){rg.got=true; FL3.rgot++; sfx("win"); fl3Burst(rg.g.position.x,rg.g.position.y,rg.g.position.z,50,["#ffd23f","#ffffff","#ff8ec0"]);
        say("STAR RING  "+FL3.rgot+" / 3"); if(FL3.rgot===3)rsSay("All 3 star rings! That's an extra star for you!","star")}
      else rsSay("Steer into the next gold ring to catch it!","star")}
    if(rg.got)rg.g.scale.multiplyScalar(Math.max(0,1-dt*4));
  });
  /* point Rossy at the next ring when it's close */
  const nx=FL3.rings.find(function(rg){return !rg.passed});
  if(nx&&nx.z-M.z<46*60&&nx.z-M.z>0&&!FL3.ringTold){FL3.ringTold=nx; rsSay("A gold star ring is coming! Steer into it!","star")}
  if(nx&&FL3.ringTold&&FL3.ringTold!==nx)FL3.ringTold=null;
  if(M.touch||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown||keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS)FL3.idle=0; else FL3.idle+=dt;
  if(!M.done&&FL3.idle>9&&tt-FL3.autoT>14){FL3.autoT=tt; fl3Help(true)}
  if(ROS.lead>0)ROS.lead=Math.max(0,ROS.lead-dt);
}
function fl3Help(auto){rsSay(TOUCHY?"Hold your finger on the side you want to fly to, and steer around the sweets and crystals!":"Use the arrow keys to fly around the sweets and crystals!","star")}
function fl3Render(){
  const cam=T3.cam, P=FL3.P, dt=FL3.dt||0.016, tt=FL3.tt||0;
  fl3Rigs();
  if(cam.fov!==64){cam.fov=64;cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=1.1;
  FL3.cx+=(P.x-FL3.cx)*Math.min(1,dt*5); FL3.cy+=(P.y-FL3.cy)*Math.min(1,dt*5);
  cam.position.set(FL3.cx*0.85,FL3.cy*0.85+1.5,P.z-5.4); cam.lookAt(FL3.cx*0.95,FL3.cy*0.95+0.4,P.z+12);
  FL3.sun.position.set(P.x-10,P.y+20,P.z-10); FL3.sun.target.position.set(P.x,P.y,P.z+6);
  const bank=Math.max(-0.6,Math.min(0.6,-M.vx*0.025)), pitch=Math.max(-0.35,Math.min(0.35,-M.vy*0.012));
  const rig=FL3.rig, blink=M.inv>0&&Math.floor(tt*12)%2===0;
  if(rig&&rig.ready){
    ac3Still(rig);
    h3Step(rig,dt,{x:P.x,y:P.y-0.15,z:P.z-0.5,face:0,spd:0,ground:true});
    rig.body.rotation.x=1.15+pitch; rig.root.rotation.z=bank; rig.root.visible=!blink;
    if(rig.wings){rig.flap+=dt*8; const f=0.35+0.45*(0.5+0.5*Math.sin(rig.flap)); rig.wingL.rotation.y=-f-0.35; rig.wingR.rotation.y=f+0.35}
  } else if(rig&&rig.root)rig.root.position.set(P.x,P.y,P.z);
  const nova=CHARS[who].id==="nova";
  FL3.glider.visible=!nova&&!blink; FL3.glider.position.set(P.x,P.y-0.22,P.z); FL3.glider.rotation.set(pitch,0,bank);
  /* ribbon trails from the wingtips */
  FL3.trail.forEach(function(tr,i){const d=i?1:-1, a=tr.a; for(let k=a.length/3-1;k>0;k--){a[k*3]=a[(k-1)*3];a[k*3+1]=a[(k-1)*3+1];a[k*3+2]=a[(k-1)*3+2]-0.0}
    a[0]=P.x+d*1.5*Math.cos(bank); a[1]=P.y-0.2+d*1.5*Math.sin(bank); a[2]=P.z; if(tr.n<14){for(let k=1;k<14;k++){a[k*3]=a[0];a[k*3+1]=a[1];a[k*3+2]=a[2]} tr.n=14}
    tr.l.geometry.attributes.position.needsUpdate=true});
  if(FL3.pet&&FL3.pet.root){FL3.pet.root.visible=!blink; p3Step(FL3.pet,dt,{x:P.x+1.3,y:P.y-0.2,z:P.z-1.6,face:0,spd:0,air:1}); if(FL3.pet.root)FL3.pet.root.position.y=P.y-0.1+Math.sin(tt*3)*0.15}
  try{rsBuild(); rsPlace(dt)}catch(e){}
  T3.r.render(FL3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
  if(M.shake>0){ctx.save(); ctx.globalAlpha=M.shake/26*0.35; ctx.fillStyle="#ff6fb5"; ctx.fillRect(0,0,W,H); ctx.restore()}
}
function fl3Hud(){
  panel(W/2-190,92,380,56,24);
  label(Math.round(M.dist)+" m",W/2+14,124,24);
  label("BEST  "+Math.max(M.best,Math.round(M.dist))+" m",W/2+2,144,11,"#cbb6ff");
  for(let i=0;i<2;i++){const hx=W/2-150+i*32, hy=122, on=i<M.lives;
    ctx.save(); ctx.globalAlpha=on?1:.22; ctx.fillStyle=on?MAG:"#ffffff"; ctx.beginPath();
    ctx.moveTo(hx,hy+8); ctx.bezierCurveTo(hx-13,hy-2,hx-7,hy-12,hx,hy-5); ctx.bezierCurveTo(hx+7,hy-12,hx+13,hy-2,hx,hy+8); ctx.closePath(); ctx.fill(); ctx.restore()}
  /* the rings caught */
  panel(W-176,84,150,40,20);
  for(let i=0;i<3;i++){ctx.save(); ctx.globalAlpha=i<FL3.rgot?1:0.3; ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(W-150+i*32,104,9,0,7); ctx.stroke(); ctx.restore()}
  label(String(FL3.rgot),W-46,110,14,"#ffe9a8","left");
  /* an arrow toward the next ring */
  const nx=FL3.rings.find(function(rg){return !rg.passed});
  if(nx&&nx.z-M.z<46*80){if(!FL3.V)FL3.V=new THREE.Vector3(); const v=FL3.V.set(nx.g.position.x,nx.g.position.y,nx.g.position.z).project(T3.cam);
    if(v.z<1){const sx=(v.x+1)/2*W, sy=(1-v.y)/2*H; ctx.save(); ctx.globalAlpha=.8; ctx.strokeStyle=GOLD; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(sx,sy,30+Math.sin(t*0.2)*4,0,7); ctx.stroke(); ctx.restore()}}
  if(M.touch){ctx.save(); ctx.globalAlpha=.35; ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W/2,H/2); ctx.lineTo(M.touch.x,M.touch.y); ctx.stroke(); circ(M.touch.x,M.touch.y,16,"rgba(255,255,255,.4)"); ctx.restore()}
  const b=ROS.btn; rsFace(b.x,b.y,b.r);
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
  label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2");
  tokenWheel();
  hint(TOUCHY?"HOLD WHERE YOU WANT TO FLY  ·  DODGE EVERYTHING":"ARROWS STEER   ·   DODGE EVERYTHING   ·   GO FAR");
}
/* ---------- plug into the old flying ---------- */
(function(){
  const Q=MODE_fly, oInit=Q.init, oUpd=Q.update, oDraw=Q.draw, oTap=Q.tap;
  const prevTop=ROS.cardTop; ROS.cardTop=function(){return FL3.on||(prevTop?prevTop():false)};
  (ROS.hosts=ROS.hosts||[]).push({stage:true,sd:-2,fw:1,snap:true,get pin(){const P=FL3.P; return {x:P.x-3.0,y:P.y+0.7,z:P.z+4.5}},
    on:function(){return FL3.on&&scene==="play"},get scene(){return FL3.scene},get P(){return FL3.P},get tt(){return FL3.tt},get dt(){return FL3.dt||0.016},ground:function(){return -99}});
  Q.init=function(){ oInit.apply(this,arguments); FL3.on=false; FL3.want=true };
  Q.update=function(){ if(FL3.want&&!FL3.on){FL3.want=false; fl3Enter()} oUpd.apply(this,arguments); if(FL3.on)fl3Update() };
  Q.draw=function(){ if(!FL3.on)return oDraw.apply(this,arguments);
    try{fl3Render()}catch(e){try{console.error(e)}catch(_){} FL3.on=false; return oDraw.apply(this,arguments)}
    fl3Hud() };
  Q.tap=function(p,ph,id){ if(FL3.on&&ph==="down"){if(tokenTap(p))return; if(Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){fl3Help(false);return}} return oTap.apply(this,arguments) };
  if(!Q.press)Q.press=function(c){if(FL3.on&&c==="KeyH")fl3Help(false)};
  /* all three star rings add a star to a finished flight */
  const _fs=finishStage; finishStage=function(win,stars){
    const was=FL3.on; FL3.on=false;
    if(was&&win&&FL3.rgot>=3){const a=Array.prototype.slice.call(arguments); a[1]=Math.min(3,(stars||1)+1); if(a[2])a[2]+="  ·  3 star rings"; return _fs.apply(this,a)}
    return _fs.apply(this,arguments)};
})();
