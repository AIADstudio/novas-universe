/* ===========================================================
   NOVA'S UNIVERSE — Rainbow Pasture archery in 3D.
   The old contest rules (arrows, targets, balloons, timer)
   still run underneath; this draws them as a real field you
   stand in: your hero with a bow, boards on stands, balloons
   floating up, lucky clovers to shoot for an extra star, and
   Fairy Rossy pointing out what to aim at.
   =========================================================== */
"use strict";
const ARC3={on:false,want:false,SZ:0.028,HERO:{x:0,y:0,z:-0.3}};
function ac3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Init==="function"&&!T3.failed&&t3Init()}
function ac3Z(x){return (x-150)*ARC3.SZ}
function ac3Y(y){return 0.7+(430-y)*0.016}
function ac3Live(){return M.kind===1?M.pops.slice():M.tg.filter(function(g){return !g.hit})}
function ac3Q(o){ /* where the old game has it, on its 2D page */
  if(M.kind===1)return {x:o.x,y:o.y};
  return {x:o.x+o.bx,y:o.y+Math.sin(t*0.026+o.ph)*o.bob*13};
}
function ac3Lx(o){
  if(M.kind===1){if(o._lx===undefined)o._lx=((o.sw||0)/9-0.5)*2*Math.min(5,0.35*ac3Z(o.x)); return o._lx+Math.sin(t*0.02+(o.sw||0))*0.4}
  if(o._lx===undefined||o._px!==o.x){o._px=o.x; o._lx=(Math.random()-0.5)*2*Math.min(4.6,0.32*ac3Z(o.x))}
  return o._lx;
}
function ac3Pos(o){const q=ac3Q(o); return {x:ac3Lx(o),y:ac3Y(q.y),z:ac3Z(q.x)}}

function ac3BoardTex(){
  return t3Canvas(256,256,function(g){
    const cols=["#ffffff","#ff6fb5","#ffffff","#8f7bff","#ffffff","#ffd23f"];
    for(let i=0;i<cols.length;i++){g.fillStyle=cols[i]; g.beginPath(); g.arc(128,128,124-i*20,0,7); g.fill()}
    g.fillStyle="#ff3d8b"; g.beginPath(); g.arc(128,128,12,0,7); g.fill();
    g.strokeStyle="rgba(120,60,160,.35)"; g.lineWidth=3; g.beginPath(); g.arc(128,128,124,0,7); g.stroke();
  });
}
function ac3Build(){
  const S=new THREE.Scene(), TH=T3_THEME[2]; ARC3.scene=S; ARC3.anim=[];
  S.fog=new THREE.Fog(TH.fog,45,190);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(TH.sky[0])},mid:{value:new THREE.Color(TH.sky[1])},low:{value:new THREE.Color(TH.sky[2])},bot:{value:new THREE.Color(TH.sky[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);}"}));
  sky.renderOrder=-10; S.add(sky);
  if(typeof t3Pano==="function")t3Pano(S,2);
  S.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],1.6));
  const dl=new THREE.DirectionalLight(TH.sun,2.1); dl.castShadow=true; dl.shadow.mapSize.set(1536,1536);
  const sc=dl.shadow.camera; sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.near=1;sc.far=150; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  dl.position.set(-18,40,-14); dl.target.position.set(0,0,14); S.add(dl); S.add(dl.target);
  const R=t3Rng(57+stage*17);
  /* the pasture: soft grass, a mown shooting lane, white fences */
  const gr=t3Grass("#9fdc8c","#5fb070",["#ffe156","#ffffff","#ff8ec0","#c9a7ff"]); gr.repeat.set(30,30);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshStandardMaterial({map:gr,roughness:0.95}));
  ground.rotation.x=-Math.PI/2; ground.position.z=40; ground.receiveShadow=true; S.add(ground);
  const lane=t3Grass("#b4e89e","#8fd47f",["#ffffff","#fff2a8"]); lane.repeat.set(3,10);
  const ln=new THREE.Mesh(new THREE.PlaneGeometry(13,38),new THREE.MeshStandardMaterial({map:lane,roughness:0.9}));
  ln.rotation.x=-Math.PI/2; ln.position.set(0,0.02,16); ln.receiveShadow=true; S.add(ln);
  const mat=new THREE.Mesh(new THREE.CircleGeometry(1.4,32),t3Mat("#ffd6ec",{roughness:0.8})); mat.rotation.x=-Math.PI/2; mat.position.set(0,0.03,-0.3); S.add(mat);
  const matR=new THREE.Mesh(new THREE.RingGeometry(1.4,1.6,32),t3Mat("#ff6fb5")); matR.rotation.x=-Math.PI/2; matR.position.set(0,0.035,-0.3); S.add(matR);
  const postM=t3Mat("#ffffff"), railM=t3Mat("#ffffff");
  [-1,1].forEach(function(d){
    const x=d*8.5;
    for(let z=-3;z<36;z+=2.4){const p=new THREE.Mesh(new THREE.BoxGeometry(0.18,1.0,0.18),postM); p.position.set(x,0.5,z); p.castShadow=true; S.add(p)}
    [0.45,0.85].forEach(function(h){const r=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,39),railM); r.position.set(x,h,16.5); S.add(r)});
  });
  /* the big rainbow at the end of the field */
  t3Ring(S,0,0,40,15,RAINBOW,0.45,0);
  const cl1=new THREE.Group(); S.add(cl1);
  const saveL=T3.L; T3.L={cols:[],solid:[],anim:[],mapHouses:[]};
  try{
    t3Cloud(S,T3.L,-15,1.2,40,3.2); t3Cloud(S,T3.L,15,1.2,40,3.2);
    /* farm houses, trees and hay on both sides */
    t3House(S,T3.L,{x:-17,z:14,a:Math.PI/2,w:5,d:4.4,h:4.4,body:"#ffb3b3",roof:"#ff6b8a",trim:"#ffffff",awning:"#ff6b8a"});
    t3House(S,T3.L,{x:18,z:24,a:-Math.PI/2,w:4.2,d:3.8,h:3.8,body:"#ffd6ec",roof:"#c9a7ff",trim:"#ffffff"});
    for(let i=0;i<16;i++){const d=i%2?1:-1, x=d*(12+R()*24), z=-6+R()*46;
      if(Math.abs(x+17)<4&&Math.abs(z-14)<5)continue; if(Math.abs(x-18)<4&&Math.abs(z-24)<5)continue;
      t3Tree(S,T3.L,x,z,0.9+R()*0.6,["#ffb3d9","#c9b8ff","#b6e6a0","#ffd6a8"][Math.floor(R()*4)],Math.floor(R()*3))}
    for(let i=0;i<7;i++){const d=i%2?1:-1; t3Crate(S,d*(10+R()*3),0,2+i*4.5,1.1,["#f2cf6b","#e8b04a"][i%2])}
    for(let i=0;i<9;i++)t3Cloud(S,T3.L,(R()-0.5)*110,14+R()*10,10+R()*60,2.4+R()*2.2);
    T3.L.anim.forEach(function(f){ARC3.anim.push(f)});
  }catch(e){try{console.warn("arch3d deco",e)}catch(_){}}
  T3.L=saveL;
  /* flower patches along the fence */
  const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(0.13,8,6),t3Mat("#ffffff",{roughness:0.6}),180), mm=new THREE.Matrix4(), col=new THREE.Color();
  for(let i=0;i<180;i++){const d=i%2?1:-1; mm.makeTranslation(d*(7.4+R()*0.9)+(R()-0.5)*0.4,0.14+R()*0.12,-2+R()*37); fl.setMatrixAt(i,mm);
    fl.setColorAt(i,col.set(["#ff8ec0","#ffe156","#c9a7ff","#ffffff","#ffa04f"][Math.floor(R()*5)]))}
  S.add(fl);
  /* the bow */
  const bow=new THREE.Group(); ARC3.bow=bow; S.add(bow); bow.scale.setScalar(1.25);
  const limbG=new THREE.TorusGeometry(0.52,0.045,8,28,2.3); limbG.rotateZ(-1.15);
  const limb=new THREE.Mesh(limbG,t3Mat("#ff4fa8",{emissive:"#ff3d8b",emissiveIntensity:0.55,metalness:0.2,roughness:0.4})); limb.position.x=-0.36; bow.add(limb);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.2,10),t3Mat("#ffd23f",{metalness:0.5,roughness:0.3})); grip.position.x=0.16; bow.add(grip);
  [1,-1].forEach(function(s){const g=new THREE.Mesh(new THREE.SphereGeometry(0.06,10,8),t3Mat("#ffd23f",{emissive:"#ffb300",emissiveIntensity:0.5})); g.position.set(-0.36+Math.cos(1.15)*0.52,s*Math.sin(1.15)*0.52,0); bow.add(g)});
  ARC3.tipY=Math.sin(1.15)*0.52; ARC3.tipX=-0.36+Math.cos(1.15)*0.52;
  const sg=new THREE.BufferGeometry(); sg.setAttribute("position",new THREE.BufferAttribute(new Float32Array(9),3));
  ARC3.str=new THREE.Line(sg,new THREE.LineBasicMaterial({color:"#fff7fd"})); ARC3.str.frustumCulled=false; S.add(ARC3.str);
  ARC3.nocked=ac3ArrowMesh(); S.add(ARC3.nocked);
  /* targets, balloons and arrows live here */
  ARC3.tex=ac3BoardTex(); ARC3.objs=new Map(); ARC3.arrows=[]; ARC3.free=[];
  /* three lucky clovers to shoot */
  ARC3.clov=[]; ARC3.cgot=0;
  const sh=new THREE.Shape(); sh.moveTo(0,0);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4, cx=Math.cos(a)*0.26, cy=Math.sin(a)*0.26; sh.moveTo(cx+0.2,cy); sh.absarc(cx,cy,0.2,0,Math.PI*2,false)}
  const cg=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:2}); cg.center();
  const cm=t3Mat("#4fd26f",{emissive:"#2fbf58",emissiveIntensity:0.45,roughness:0.35,metalness:0.1});
  const spots=[[-4.6,1.4,8],[5.2,3.4,14],[-3.2,4.6,21],[4.4,1.1,25],[-5.6,2.6,17]];
  for(let i=0;i<3;i++){const s=spots[(stage+i*2)%spots.length]; const g=new THREE.Group(); g.position.set(s[0],s[1],s[2]);
    const m=new THREE.Mesh(cg,cm); m.scale.setScalar(1.6); g.add(m);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.5,6),cm); st.position.set(0,-0.55,0); g.add(st);
    const hl=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.04,8,40),new THREE.MeshBasicMaterial({color:"#fff3a8",transparent:true,opacity:0.7})); g.add(hl);
    S.add(g); ARC3.clov.push({g:g,m:m,hl:hl,got:false,x:s[0],y:s[1],z:s[2],ph:i*2})}
  /* sparkles */
  const N=420, bg=new THREE.BufferGeometry(); ARC3.bp=new Float32Array(N*3); ARC3.bc=new Float32Array(N*3); ARC3.bv=new Float32Array(N*3); ARC3.bl=new Float32Array(N); ARC3.bi=0;
  for(let i=0;i<N;i++)ARC3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(ARC3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(ARC3.bc,3));
  const glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,230,250,.7)");r.addColorStop(1,"rgba(255,200,240,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  ARC3.pts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.4,map:glowT,transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  ARC3.pts.frustumCulled=false; S.add(ARC3.pts);
  /* ponies grazing in the field */
  ARC3.grazers=[];
  if(typeof p3Make==="function"){
    [["pony",-12,6],["pony",12.5,10],["bunny",-10.5,24]].forEach(function(a,i){const p=p3Make(a[0]); if(p.root){S.add(p.root); ARC3.grazers.push({p:p,x:a[1],z:a[2],hx:a[1],hz:a[2],ph:i*2.1,face:i})}});
  }
}
function ac3ArrowMesh(){
  const g=new THREE.Group();
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.9,6),t3Mat("#fff3fa")); sh.rotation.x=Math.PI/2; g.add(sh);
  const hd=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.18,8),t3Mat("#ffd23f",{emissive:"#ffb300",emissiveIntensity:0.6,metalness:0.4})); hd.rotation.x=Math.PI/2; hd.position.z=0.52; g.add(hd);
  [0,1,2].forEach(function(k){const f=new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.2),new THREE.MeshBasicMaterial({color:"#ff6fb5",side:THREE.DoubleSide}));
    f.position.set(0,0,-0.38); f.rotation.z=k*Math.PI/3; f.rotation.y=Math.PI/2; f.translateX(0.05); g.add(f)});
  return g;
}
function ac3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=ARC3.bi; ARC3.bi=(ARC3.bi+1)%ARC3.bl.length;
    ARC3.bp[i*3]=x; ARC3.bp[i*3+1]=y; ARC3.bp[i*3+2]=z;
    const a=Math.random()*6.28, u=Math.random()*2-1, sp=2+Math.random()*4, r=Math.sqrt(1-u*u);
    ARC3.bv[i*3]=Math.cos(a)*r*sp; ARC3.bv[i*3+1]=u*sp+2.5; ARC3.bv[i*3+2]=Math.sin(a)*r*sp; ARC3.bl[i]=0.5+Math.random()*0.7;
    c.set(cols[k%cols.length]); ARC3.bc[i*3]=c.r; ARC3.bc[i*3+1]=c.g; ARC3.bc[i*3+2]=c.b}
}
/* one target board, or one balloon */
function ac3Make(o){
  const S=ARC3.scene, g=new THREE.Group(); S.add(g);
  const e={g:g,o:o};
  if(M.kind===1){
    const r=0.55, m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),t3Mat(o.c,{roughness:0.25,metalness:0.05,emissive:o.c,emissiveIntensity:0.18}));
    m.scale.y=1.15; m.castShadow=true; g.add(m);
    const k=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.12,8),t3Mat(o.c)); k.position.y=-r*1.15-0.04; k.rotation.x=Math.PI; g.add(k);
    const sg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-r*1.15-0.08,0),new THREE.Vector3(0.08,-1.2,0),new THREE.Vector3(-0.05,-1.9,0)]);
    g.add(new THREE.Line(sg,new THREE.LineBasicMaterial({color:"#ffffff"})));
    e.r=r*1.1;
  } else {
    const r=Math.max(0.7,(o.r||30)*0.028); e.r=r;
    const face=new THREE.MeshStandardMaterial({map:ARC3.tex,roughness:0.6});
    const b=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.14,36),t3Mat("#e8dcff")); b.rotation.x=Math.PI/2; b.castShadow=true;
    const fc=new THREE.Mesh(new THREE.CircleGeometry(r*0.98,40),face); fc.position.z=0.075;
    const board=new THREE.Group(); board.add(b); board.add(fc); g.add(board); e.board=board; e.face=face;
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r,0.05,8,40),t3Mat("#ffd23f",{metalness:0.4,roughness:0.3})); board.add(rim);
    if(!o.bob){ /* wooden easel down to the grass */
      e.legs=new THREE.Group(); g.add(e.legs);
      [-1,1].forEach(function(d){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1,8),t3Mat("#c98a5a")); l.userData.d=d; e.legs.add(l)});
      const bl=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1,8),t3Mat("#c98a5a")); bl.userData.d=0; e.legs.add(bl);
    } else { /* a floating board gets little wings */
      [-1,1].forEach(function(d){const w=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,8),new THREE.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:0.92,roughness:0.5}));
        w.scale.set(1.3,0.5,0.2); w.position.set(d*(r+0.3),0.15,0.1); board.add(w); if(d<0)e.wl=w; else e.wr=w});
    }
    const starSh=new THREE.Shape(); for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5, rr=(i%2?0.22:0.5)*r; if(i)starSh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); else starSh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
    const st=new THREE.Mesh(new THREE.ShapeGeometry(starSh),new THREE.MeshBasicMaterial({color:"#ffd23f",side:THREE.DoubleSide})); st.position.z=0.09; st.visible=false; board.add(st); e.star=st;
  }
  const p=ac3Pos(o); g.position.set(p.x,p.y,p.z); e.last=p;
  ARC3.objs.set(o,e); return e;
}
function ac3Enter(){
  if(!ac3Ok())return false;
  try{
    ac3Build();
    ARC3.last=performance.now(); ARC3.tt=0; ARC3.yaw=0; ARC3.pitch=0.06; ARC3.face=0; ARC3.aim=0; ARC3.aimTg=null; ARC3.draw=0;
    ARC3.idle=0; ARC3.autoT=0; ARC3.lastHits=0; ARC3.won=false; ARC3.flash=0;
    ARC3.rig=null; ARC3.pet=null; ARC3.on=true; DR.id=null;
    ROS.lead=0; ROS.tg=null; if(ROS.g)ROS.g.pos=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} ARC3.on=false; return false}
}
/* the hero's idle clip looks all around; on a stage she holds still and faces her goal */
function ac3Still(rig){if(rig&&rig.ready&&rig.a&&rig.a.idle){rig.a.idle.paused=true; rig.a.idle.time=0.02}}
function ac3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!ARC3.rig||ARC3.rig.id!==id)){if(ARC3.rig&&ARC3.rig.root.parent)ARC3.rig.root.parent.remove(ARC3.rig.root); ARC3.rig=h3Make(id); ARC3.scene.add(ARC3.rig.root); ARC3.bones=null}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!ARC3.pet||ARC3.pet.kind!==pk){if(ARC3.pet&&ARC3.pet.root&&ARC3.pet.root.parent)ARC3.pet.root.parent.remove(ARC3.pet.root); ARC3.pet=p3Make(pk); if(ARC3.pet.root)ARC3.scene.add(ARC3.pet.root)}}
}
/* ---------- shooting ---------- */
function ac3Cands(){
  const out=[];
  ac3Live().forEach(function(o){const p=ac3Pos(o); if(p.y>0.2)out.push({o:o,p:p})});
  ARC3.clov.forEach(function(c){if(!c.got&&!c.fly)out.push({c:c,p:{x:c.g.position.x,y:c.g.position.y,z:c.g.position.z}})});
  return out;
}
function ac3Screen(p){
  if(!ARC3.V)ARC3.V=new THREE.Vector3();
  const v=ARC3.V.set(p.x,p.y,p.z).project(T3.cam); if(v.z>1)return null;
  return {x:(v.x+1)/2*W,y:(1-v.y)/2*H};
}
function ac3Pick(x,y,maxD,noClover){
  let best=null,bd=maxD;
  ac3Cands().forEach(function(k){if(noClover&&k.c)return; const s=ac3Screen(k.p); if(!s)return; const d=Math.hypot(s.x-x,s.y-y); if(d<bd){bd=d;best=k}});
  return best;
}
function ac3Shoot(k){
  if(!k||M.done||ARC3.won)return;
  if(M.reload>0)return;
  ARC3.idle=0; ARC3.aim=1; ARC3.aimTg=k.p; ARC3.draw=0;
  ARC3.face=Math.atan2(k.p.x-ARC3.HERO.x,k.p.z-ARC3.HERO.z);
  if(k.c){ /* a clover: a free arrow straight to it */
    k.c.fly=true; M.reload=16; sfx("pop");
    const m=ac3ArrowMesh(); ARC3.scene.add(m);
    ARC3.free.push({m:m,c:k.c,t:0,from:ac3Hand(),to:{x:k.c.g.position.x,y:k.c.g.position.y,z:k.c.g.position.z}});
    return;
  }
  const n=M.arrows.length; MODE_contest.shootAt(k.o);
  if(M.arrows.length>n){const a=M.arrows[M.arrows.length-1]; a._lx0=ac3Lx(k.o)}
}
function ac3Hand(){
  const H0=ARC3.HERO, f=ARC3.face;
  return {x:H0.x+Math.sin(f)*0.55-Math.cos(f)*0.05,y:1.32,z:H0.z+Math.cos(f)*0.55+Math.sin(f)*0.05};
}
function ac3Help(auto){
  const ks=ac3Cands().filter(function(k){return !k.c}); if(!ks.length)return;
  ks.sort(function(a,b){return a.p.z-b.p.z}); const k=ks[0];
  ROS.tg={x:k.p.x,y:k.p.y-0.6,z:k.p.z}; ROS.lead=5;
  const left=ARC3.clov.filter(function(c){return !c.got}).length;
  if(M.kind===1)rsSay(auto?"Pop that balloon! Tap it before it flies away.":"Tap a balloon to pop it! Get "+M.need+" before the time runs out.","bow");
  else rsSay(auto?"Tap the target I'm showing you!":"Tap a target and your arrow flies to it!"+(left?" Shoot the green lucky clovers for an extra star.":""),"bow");
}
/* ---------- arms that really hold the bow ---------- */
function ac3Bones(rig){
  if(ARC3.bones||!rig.model)return ARC3.bones;
  const b={}; rig.model.traverse(function(o){if(!o.isBone)return; const n=o.name.replace(/^mixamorig:?/i,"");
    if(/^LeftArm$/i.test(n))b.la=o; else if(/^LeftForeArm$/i.test(n))b.lf=o; else if(/^LeftHand$/i.test(n))b.lh=o;
    else if(/^RightArm$/i.test(n))b.ra=o; else if(/^RightForeArm$/i.test(n))b.rf=o; else if(/^RightHand$/i.test(n))b.rh=o});
  ARC3.bones=(b.la&&b.lf&&b.lh&&b.ra&&b.rf&&b.rh)?b:{none:true};
  return ARC3.bones;
}
function ac3Point(bone,child,dir,w){
  /* turn one bone so its child sits along dir (in the world), blended by w */
  const V=ARC3.tmp||(ARC3.tmp={a:new THREE.Vector3(),b:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),pq:new THREE.Quaternion(),wq:new THREE.Quaternion()});
  bone.getWorldPosition(V.a); child.getWorldPosition(V.b); V.b.sub(V.a).normalize();
  V.q.setFromUnitVectors(V.b,dir); if(w<1)V.q.slerp(V.q2.identity(),1-w);
  bone.getWorldQuaternion(V.wq); bone.parent.getWorldQuaternion(V.pq);
  V.wq.premultiply(V.q); bone.quaternion.copy(V.pq.invert().multiply(V.wq)); bone.updateMatrixWorld(true);
}
function ac3Arms(rig){
  const b=ac3Bones(rig); if(!b||b.none||ARC3.aim<=0.01)return null;
  const f=ARC3.face, T=new THREE.Vector3(Math.sin(f),0,Math.cos(f)), Rt=new THREE.Vector3(-Math.cos(f),0,Math.sin(f));
  if(ARC3.aimTg){const tg=ARC3.aimTg; T.set(tg.x-ARC3.HERO.x,(tg.y-1.4)*0.6,tg.z-ARC3.HERO.z).normalize()}
  const w=Math.min(1,ARC3.aim);
  ac3Point(b.la,b.lf,T,w); ac3Point(b.lf,b.lh,T,w);
  const pull=0.35+0.65*ARC3.draw;
  const d1=Rt.clone().multiplyScalar(0.75).addScaledVector(T,-0.55*pull).add(new THREE.Vector3(0,-0.15,0)).normalize();
  ac3Point(b.ra,b.rf,d1,w);
  const d2=T.clone().multiplyScalar(0.25).addScaledVector(Rt,-0.95).normalize();
  ac3Point(b.rf,b.rh,d2,w);
  return b;
}
/* ---------- every frame ---------- */
function ac3Update(){
  const now=performance.now(); let dt=(now-ARC3.last)/1000; ARC3.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); ARC3.tt+=dt; ARC3.dt=dt;
  const tt=ARC3.tt;
  ARC3.anim.forEach(function(f){try{f(tt,dt)}catch(e){}});
  for(let i=0;i<ARC3.bl.length;i++){if(ARC3.bl[i]<=0)continue; ARC3.bl[i]-=dt; ARC3.bv[i*3+1]-=7*dt; ARC3.bp[i*3]+=ARC3.bv[i*3]*dt; ARC3.bp[i*3+1]+=ARC3.bv[i*3+1]*dt; ARC3.bp[i*3+2]+=ARC3.bv[i*3+2]*dt; if(ARC3.bl[i]<=0)ARC3.bp[i*3+1]=-999}
  ARC3.pts.geometry.attributes.position.needsUpdate=true; ARC3.pts.geometry.attributes.color.needsUpdate=true;
  ARC3.idle+=dt; ARC3.flash=Math.max(0,ARC3.flash-dt);
  /* the draw of the bow eases in, holds, then relaxes */
  if(M.reload>0){ARC3.draw=Math.max(0,ARC3.draw-dt*8)} else ARC3.draw=Math.min(1,ARC3.draw+dt*2.2);
  if(ARC3.idle>3.5)ARC3.aim=Math.max(0.0,ARC3.aim-dt*0.8); else ARC3.aim=Math.min(1,ARC3.aim+dt*6);
  if(ARC3.idle>3.5){let df=ARC3.yaw-ARC3.face; df=Math.atan2(Math.sin(df),Math.cos(df)); ARC3.face+=df*Math.min(1,dt*3)}
  /* sync boards, balloons and arrows with the game underneath */
  const seen=new Set();
  const live=M.kind===1?M.pops:M.tg;
  live.forEach(function(o){
    let e=ARC3.objs.get(o); if(!e)e=ac3Make(o); seen.add(o);
    const p=ac3Pos(o);
    if(M.kind!==1&&e.last&&Math.hypot(p.z-e.last.z,p.y-e.last.y)>1.5&&!o.hit){ /* rush target hopped after a hit */
      ac3Burst(e.last.x,e.last.y,e.last.z,30,["#ff6fb5","#ffd23f","#5fc8ff","#7be07b"]); sfx("pop"); e.g.scale.setScalar(0.2)}
    e.g.position.set(p.x,p.y,p.z); e.last=p;
    if(e.g.scale.x<1)e.g.scale.setScalar(Math.min(1,e.g.scale.x+dt*3.5));
    if(M.kind===1){e.g.visible=p.y>-0.5; e.g.rotation.y=Math.sin(tt*1.3+(o.sw||0))*0.3}
    else {
      e.board.lookAt(ARC3.HERO.x,p.y,ARC3.HERO.z);
      if(e.legs){e.legs.children.forEach(function(l){const d=l.userData.d, h=Math.max(0.2,p.y-e.r*0.4);
        l.scale.y=h+0.15; l.position.set(d*e.r*0.5,-(h+0.15)/2,d===0?0.35:0); l.rotation.z=d*0.12; l.rotation.x=d===0?-0.32:0})}
      if(e.wl){const fl=Math.sin(tt*10+(o.ph||0))*0.5; e.wl.rotation.z=fl; e.wr.rotation.z=-fl}
      if(o.hit&&!e.done){e.done=true; e.star.visible=true; e.face.emissive=new THREE.Color("#ffd23f"); e.face.emissiveIntensity=0.5;
        ac3Burst(p.x,p.y,p.z,34,["#ff6fb5","#ffd23f","#5fc8ff","#7be07b","#ffffff"]); ARC3.flash=0.3}
      if(e.done)e.board.rotation.z+=dt*2;
    }
  });
  ARC3.objs.forEach(function(e,o){
    if(seen.has(o))return;
    /* a balloon that left the list: popped if it was still low, gone if it floated away */
    if(M.kind===1&&e.last&&e.last.y<ac3Y(-30)){ac3Burst(e.last.x,e.last.y,e.last.z,30,[o.c,"#ffffff","#ffd23f"]); ARC3.flash=0.25}
    ARC3.scene.remove(e.g); ARC3.objs.delete(o);
  });
  /* the flying arrows */
  while(ARC3.arrows.length<M.arrows.length){const m=ac3ArrowMesh(); ARC3.scene.add(m); ARC3.arrows.push(m)}
  ARC3.arrows.forEach(function(m,i){
    const a=M.arrows[i]; if(!a){m.visible=false;return}
    m.visible=true;
    let tx=a.lock?ac3Q(a.lock).x:a.x+300, lx=a.lock?ac3Lx(a.lock):(a._lx0||0);
    if(a.lock)a._lx0=lx;
    const f=Math.max(0,Math.min(1,(a.x-150)/Math.max(60,tx-150)));
    const h=ac3Hand();
    const x=h.x+(lx-h.x)*f, y=ac3Y(a.y)+(h.y-ac3Y(330))*(1-f), z=Math.max(h.z,ac3Z(a.x));
    if(m.userData.px!==undefined)m.lookAt(x+(x-m.userData.px)*5,y+(y-m.userData.py)*5,z+(z-m.userData.pz)*5);
    m.position.set(x,y,z); m.userData.px=x; m.userData.py=y; m.userData.pz=z;
    if(Math.random()<0.5)ac3Burst(x,y,z,1,["#ffe6a8"]);
  });
  for(let i=M.arrows.length;i<ARC3.arrows.length;i++){ARC3.arrows[i].visible=false; ARC3.arrows[i].userData.px=undefined}
  /* arrows to the clovers */
  ARC3.free=ARC3.free.filter(function(fa){
    fa.t+=dt*2.2; const k=Math.min(1,fa.t), x=fa.from.x+(fa.to.x-fa.from.x)*k, y=fa.from.y+(fa.to.y-fa.from.y)*k+Math.sin(k*Math.PI)*0.6, z=fa.from.z+(fa.to.z-fa.from.z)*k;
    fa.m.lookAt(fa.to.x,fa.to.y,fa.to.z); fa.m.position.set(x,y,z);
    if(k>=1){ARC3.scene.remove(fa.m); fa.c.got=true; ARC3.cgot++;
      ac3Burst(fa.to.x,fa.to.y,fa.to.z,40,["#4fd26f","#ffd23f","#ffffff","#a8f0d0"]); sfx("win"); ARC3.flash=0.3;
      say("LUCKY CLOVER  "+ARC3.cgot+" / 3");
      if(ARC3.cgot===3)rsSay("You found all 3 lucky clovers! That's an extra star for you!","star");
      return false}
    return true});
  ARC3.clov.forEach(function(c){
    if(c.got){c.g.scale.multiplyScalar(Math.max(0,1-dt*5)); c.g.position.y+=dt*2; return}
    c.g.rotation.y=tt*1.4+c.ph; c.g.position.y=c.y+Math.sin(tt*1.8+c.ph)*0.25; c.hl.lookAt(T3.cam.position); c.hl.scale.setScalar(1+Math.sin(tt*4+c.ph)*0.08)});
  /* grazing ponies wander a little */
  ARC3.grazers.forEach(function(gz){
    const tx=gz.hx+Math.sin(tt*0.13+gz.ph)*2.5, tz=gz.hz+Math.cos(tt*0.11+gz.ph)*3;
    const dx=tx-gz.x, dz=tz-gz.z, d=Math.hypot(dx,dz), sp=d>0.4?0.7:0;
    if(sp){gz.x+=dx/d*sp*dt; gz.z+=dz/d*sp*dt; gz.face=Math.atan2(dx,dz)}
    if(gz.p.root)p3Step(gz.p,dt,{x:gz.x,y:0,z:gz.z,face:gz.face,spd:sp,air:0})});
  /* Rossy points the way when you wait */
  if(!M.done&&ARC3.idle>8&&tt-ARC3.autoT>14){ARC3.autoT=tt; ac3Help(true)}
  if(ROS.lead>0)ROS.lead=Math.max(0,ROS.lead-dt);
}
function ac3Render(){
  const cam=T3.cam, H0=ARC3.HERO;
  ac3Rigs();
  if(cam.fov!==58){cam.fov=58;cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=T3_THEME[2].exp||1.05;
  const y=ARC3.yaw, sy=Math.sin(y), cy=Math.cos(y);
  /* over the right shoulder, looking down the field */
  const ox=-1.35, oz=-3.9, oy=2.75;
  cam.position.set(H0.x+ox*cy+oz*sy, oy, H0.z-ox*sy+oz*cy);
  const fx=H0.x+sy*14+cy*-1.4, fz=H0.z+cy*14-sy*-1.4;
  cam.lookAt(fx,1.25+ARC3.pitch*14,fz);
  const rig=ARC3.rig, dt=ARC3.dt||0.016;
  if(rig&&rig.ready){ac3Still(rig); rig.body.position.y=Math.sin(ARC3.tt*2.2)*0.012; h3Step(rig,dt,{x:H0.x,y:0,z:H0.z,face:ARC3.face,spd:0,ground:true}); rig.root.updateMatrixWorld(true)}
  else if(rig&&rig.root)rig.root.position.set(H0.x,0,H0.z);
  /* bow in the left hand, string to the right hand */
  const bw=ARC3.bow, b=rig&&rig.ready?ac3Arms(rig):null, f=ARC3.face;
  const T=ARC3.aimTg?new THREE.Vector3(ARC3.aimTg.x-H0.x,(ARC3.aimTg.y-1.4)*0.6,ARC3.aimTg.z-H0.z).normalize():new THREE.Vector3(Math.sin(f),0,Math.cos(f));
  const hp=new THREE.Vector3(), rp=new THREE.Vector3();
  if(b){b.lh.getWorldPosition(hp); b.rh.getWorldPosition(rp)}
  else {const h=ac3Hand(); hp.set(h.x,h.y,h.z); rp.set(h.x-Math.sin(f)*0.4,h.y,h.z-Math.cos(f)*0.4)}
  const up=new THREE.Vector3(0,1,0), side=new THREE.Vector3().crossVectors(up,T).normalize(), yy=new THREE.Vector3().crossVectors(side,T).normalize();
  bw.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T,yy,side));
  bw.position.copy(hp).addScaledVector(T,-0.2); bw.updateMatrixWorld(true);
  const top=new THREE.Vector3(ARC3.tipX,ARC3.tipY,0).applyMatrix4(bw.matrixWorld), bot=new THREE.Vector3(ARC3.tipX,-ARC3.tipY,0).applyMatrix4(bw.matrixWorld);
  const mid=top.clone().add(bot).multiplyScalar(0.5);
  const nock=ARC3.aim>0.3&&b?mid.clone().lerp(rp,Math.min(1,ARC3.draw*0.95)):mid;
  const ps=ARC3.str.geometry.attributes.position.array; ps[0]=top.x;ps[1]=top.y;ps[2]=top.z; ps[3]=nock.x;ps[4]=nock.y;ps[5]=nock.z; ps[6]=bot.x;ps[7]=bot.y;ps[8]=bot.z;
  ARC3.str.geometry.attributes.position.needsUpdate=true;
  const na=ARC3.nocked; na.visible=ARC3.aim>0.3&&M.reload<=0&&!M.done&&!!b;
  if(na.visible){na.position.copy(nock).addScaledVector(T,0.45); na.lookAt(na.position.clone().add(T))}
  /* the pet sits beside you and watches */
  if(ARC3.pet&&ARC3.pet.root)p3Step(ARC3.pet,dt,{x:H0.x-1.3,y:0,z:H0.z+0.4,face:ARC3.face*0.6,spd:0,air:0});
  try{rsBuild(); rsPlace(dt)}catch(e){}
  T3.r.render(ARC3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
  if(ARC3.flash>0){ctx.save(); ctx.globalAlpha=ARC3.flash*0.5; ctx.fillStyle="#fff7d6"; ctx.fillRect(0,0,W,H); ctx.restore()}
}
const AC3B={shoot:{x:868,y:440,r:60}};
function ac3Hud(){
  /* score, arrows or time, clovers */
  panel(16,14,236,74,24);
  label(M.sub,134,36,13,GOLD);
  label((M.kind===1?"POPPED  ":"HITS  ")+M.hits+" / "+M.need,32,60,15,"#fff","left");
  if(M.kind===0)label("ARROWS  "+(M.maxShots-M.shots),236,60,13,"#ffd9f2","right");
  else label(Math.max(0,Math.ceil(M.time/60))+"s",236,60,15,"#ffd9f2","right");
  bar(30,70,208,7,Math.max(0,M.time/M.timeMax),M.time<360?MAG:MINT);
  panel(W-196,84,172,44,22);
  for(let i=0;i<3;i++){const x=W-168+i*30, got=ARC3.clov[i]&&ARC3.clov[i].got;
    ctx.save(); ctx.globalAlpha=got?1:0.35; for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4; circ(x+Math.cos(a)*6,106+Math.sin(a)*6,6,got?"#4fd26f":"#ffffff")} ctx.restore()}
  label("x"+ARC3.cgot,W-66,113,15,"#c9ffd6","left");
  tokenWheel();
  /* the aim dot in the middle and rings round what you can hit */
  if(!M.done){
    ac3Cands().forEach(function(k){const s=ac3Screen(k.p); if(!s)return; const r=k.c?22:30;
      ctx.save(); ctx.globalAlpha=.55; ctx.strokeStyle=k.c?"#c9ffd6":"#fff"; ctx.lineWidth=2.5; ctx.setLineDash([6,7]);
      ctx.beginPath(); ctx.arc(s.x,s.y,r+Math.sin(t*0.12)*3,0,7); ctx.stroke(); ctx.restore()});
    button(AC3B.shoot,"SHOOT",WORLDS[world].tint[0],.92);
    if(ARC3.idle<4||ARC3.idle%4<2){ctx.save(); ctx.globalAlpha=.7+.25*Math.sin(t*0.12);
      label(TOUCHY?"TAP A TARGET TO SHOOT!":"CLICK A TARGET  ·  SPACE SHOOTS",W/2,150,18,"#fff"); ctx.restore()}
  }
  const b=ROS.btn; rsFace(b.x,b.y,b.r);
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
  label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2");
  hint("TAP TARGETS  ·  DRAG TO LOOK  ·  SPACE SHOOT  ·  H HELP");
}
function ac3Tap(p,ph,id){
  if(ph!=="down"){if(id===DR.id)DR.id=null; return}
  if(tokenTap(p))return;
  if(Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){ac3Help(false);return}
  if(inCircle(p,AC3B.shoot)){ac3Shoot(ac3Pick(W/2,H*0.45,W,true)); return}
  const k=ac3Pick(p.x,p.y,120)||(p.y<H*0.8?ac3Pick(p.x,p.y,230):null);
  if(k){ac3Shoot(k); return}
  if(DR.id===null){DR.id=id;DR.lx=p.x;DR.ly=p.y}
}
/* ---------- plug into the old archery ---------- */
(function(){
  const C=MODE_contest, oInit=C.init, oUpd=C.update, oDraw=C.draw, oTap=C.tap, oPress=C.press, oRel=C.relkey;
  (ROS.hosts=ROS.hosts||[]).push({stage:true,sd:-3.1,fw:4.4,on:function(){return ARC3.on&&scene==="play"},get scene(){return ARC3.scene},
    get P(){return {x:ARC3.HERO.x,y:0,z:ARC3.HERO.z,face:ARC3.face}},get tt(){return ARC3.tt},get dt(){return ARC3.dt||0.016},ground:function(){return 0}});
  C.init=function(){ oInit.apply(this,arguments); ARC3.on=false; ARC3.want=true };
  C.update=function(){ if(ARC3.want&&!ARC3.on){ARC3.want=false; ac3Enter()} oUpd.apply(this,arguments); if(ARC3.on)ac3Update() };
  C.draw=function(){ if(!ARC3.on)return oDraw.apply(this,arguments);
    try{ac3Render()}catch(e){try{console.error(e)}catch(_){} ARC3.on=false; return oDraw.apply(this,arguments)}
    ac3Hud() };
  C.tap=function(p,ph,id){ if(!ARC3.on)return oTap.apply(this,arguments); ac3Tap(p,ph,id) };
  C.press=function(c){ if(!ARC3.on)return oPress.apply(this,arguments);
    if(c==="Space"){ac3Shoot(ac3Pick(W/2,H*0.45,W,true));return}
    if(c==="KeyH"){ac3Help(false);return}
    if(c==="ArrowLeft"||c==="KeyA"){ARC3.yaw=Math.max(-0.75,ARC3.yaw+0.12);return}
    if(c==="ArrowRight"||c==="KeyD"){ARC3.yaw=Math.min(0.75,ARC3.yaw-0.12);return}
    if(c==="ArrowUp"||c==="KeyW"){ARC3.pitch=Math.min(0.3,ARC3.pitch+0.03);return}
    if(c==="ArrowDown"||c==="KeyS"){ARC3.pitch=Math.max(-0.08,ARC3.pitch-0.03);return}
    const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(c); if(n>=0)swapTo(n) };
  C.relkey=function(c){ if(!ARC3.on&&oRel)return oRel.apply(this,arguments) };
  cv.addEventListener("pointermove",function(e){
    if(!ARC3.on||scene!=="play"||e.pointerId!==DR.id)return;
    const p=toL(e), dx=p.x-DR.lx, dy=p.y-DR.ly; DR.lx=p.x; DR.ly=p.y;
    ARC3.yaw=Math.max(-0.75,Math.min(0.75,ARC3.yaw-dx*0.006)); ARC3.pitch=Math.max(-0.08,Math.min(0.3,ARC3.pitch+dy*0.002));
  });
  /* all three lucky clovers add a star to a win */
  const _fs=finishStage; finishStage=function(win,stars){
    const was=ARC3.on; ARC3.on=false;
    if(was&&win&&ARC3.cgot>=3){const a=Array.prototype.slice.call(arguments); a[1]=Math.min(3,(stars||1)+1); if(a[2])a[2]+="  ·  3 lucky clovers"; return _fs.apply(this,a)}
    return _fs.apply(this,arguments)};
})();
