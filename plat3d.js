/* ================= SQUISH VILLAGE JUMP STAGES in 3D =================
   The same seven jump courses, now a real path of frosted candy
   platforms you run along with the camera behind you: gaps to jump,
   raised blocks to climb, jelly pads that bounce you high, squishies
   and coins to grab, and the golden flag at the end. Same scoring. */
"use strict";
const PL={on:false,want:false,SC:0.03,GAP:4.2,LANE:2.5};
function pl3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Init==="function"&&!T3.failed&&t3Init()}

/* ---------- turning the old flat course into distances ---------- */
function pl3MakeMap(){
  const iv=M.solid.map(function(s){return [s.x,s.x+s.w]}).sort(function(a,b){return a[0]-b[0]});
  const u=[]; iv.forEach(function(a){if(u.length&&a[0]<=u[u.length-1][1])u[u.length-1][1]=Math.max(u[u.length-1][1],a[1]); else u.push([a[0],a[1]])});
  const pts=[[0,0]]; let z=0, x=0;
  u.forEach(function(a){
    if(a[0]>x){const g=a[0]-x, gm=Math.min(g*PL.SC,PL.GAP); z+=gm; x=a[0]; pts.push([x,z])}
    z+=(a[1]-x)*PL.SC; x=a[1]; pts.push([x,z]);
  });
  PL.pts=pts;
}
function pl3Z(x){
  const p=PL.pts; if(x<=p[0][0])return x*PL.SC;
  for(let i=1;i<p.length;i++){if(x<=p[i][0]){const a=p[i-1],b=p[i],k=(x-a[0])/((b[0]-a[0])||1); return a[1]+(b[1]-a[1])*k}}
  const l=p[p.length-1]; return l[1]+(x-l[0])*PL.SC;
}
function pl3H(y){return Math.max(0,(460-y)*0.0085)}

/* ---------- building the course ---------- */
function pl3Mat(c,o){return t3Mat(c,o)}
function pl3Build(){
  const S=new THREE.Scene(), TH=T3_THEME[0]; PL.scene=S; PL.anim=[]; PL.box=[];
  S.fog=new THREE.Fog(TH.fog,40,170);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(TH.sky[0])},mid:{value:new THREE.Color(TH.sky[1])},low:{value:new THREE.Color(TH.sky[2])},bot:{value:new THREE.Color(TH.sky[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}"}));
  sky.renderOrder=-10; S.add(sky);
  if(typeof t3Pano==="function")t3Pano(S,0);
  S.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],1.6));
  const dl=new THREE.DirectionalLight(TH.sun,2.1); dl.castShadow=true; dl.shadow.mapSize.set(1536,1536);
  const sc=dl.shadow.camera; sc.left=-24;sc.right=24;sc.top=24;sc.bottom=-24;sc.near=1;sc.far=140; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  S.add(dl); S.add(dl.target); PL.sun=dl;
  const R=t3Rng(31+stage*13), LANE=PL.LANE, zEnd=pl3Z(M.goal)+14;
  PL.zGoal=pl3Z(M.goal); PL.zEnd=zEnd;
  /* the meadow far below, a candy stream under the gaps */
  const gr=t3Grass("#8fd98a","#5fae6a",["#ffd6f0","#fff2a8","#c9b8ff","#ff9ec8"]); gr.repeat.set(26,26);
  const low=new THREE.Mesh(new THREE.PlaneGeometry(260,zEnd+160),new THREE.MeshStandardMaterial({map:gr,roughness:0.95}));
  low.rotation.x=-Math.PI/2; low.position.set(0,-14,zEnd/2-20); low.material.color.set("#d8c4ff"); low.receiveShadow=true; S.add(low);
  const river=new THREE.Mesh(new THREE.PlaneGeometry(LANE*2+5,zEnd+60),new THREE.MeshStandardMaterial({color:"#ff8ec8",emissive:"#ff6fb5",emissiveIntensity:0.35,roughness:0.25,metalness:0.1,transparent:true,opacity:0.92}));
  river.rotation.x=-Math.PI/2; river.position.set(0,-13.9,zEnd/2-10); S.add(river);
  PL.anim.push(function(tt){river.material.emissiveIntensity=0.3+Math.sin(tt*2)*0.08});
  /* the frosted path pieces */
  const topT=t3Grass("#9be38f","#5fbf72",["#ffd6f0","#ffffff","#fff2a8"]); topT.repeat.set(2,2);
  const side=t3Canvas(128,128,function(g,w,h){g.fillStyle="#f7b6d2";g.fillRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle=i%2?"#ffd3e6":"#f39cc5";g.fillRect(0,i*13,w,7)}
    g.fillStyle="#fff3fa";g.fillRect(0,0,w,20);for(let i=0;i<8;i++){g.beginPath();g.arc(8+i*16,20,7,0,Math.PI);g.fill()}});
  const sideM=new THREE.MeshStandardMaterial({map:side,roughness:0.75}), topM=new THREE.MeshStandardMaterial({map:topT,roughness:0.9});
  function block(z0,z1,top,kind,xc,w){
    xc=xc||0; w=w||LANE*2; const bot=kind==="pad"||kind==="crumb"||kind==="hid"?top-0.5:-14;
    const h=top-bot, geo=new THREE.BoxGeometry(w,h,z1-z0);
    let mats=[sideM,sideM,topM,sideM,sideM,sideM];
    if(kind==="pad"){const jm=pl3Mat("#5fe8ff",{emissive:"#5fe8ff",emissiveIntensity:0.45,roughness:0.25,transparent:true,opacity:0.92}); mats=[jm,jm,jm,jm,jm,jm]}
    if(kind==="crumb"){const cm=pl3Mat("#e0b07a",{roughness:0.8}); mats=[cm,cm,pl3Mat("#f6d39a"),cm,cm,cm]}
    if(kind==="hid"){const hm=pl3Mat("#c3a8ff",{emissive:"#9b7bff",emissiveIntensity:0.6,transparent:true,opacity:0.85}); mats=[hm,hm,hm,hm,hm,hm]}
    const m=new THREE.Mesh(geo,mats); m.position.set(xc,bot+h/2,(z0+z1)/2); m.castShadow=true; m.receiveShadow=true; S.add(m);
    const b={x0:xc-w/2,x1:xc+w/2,z0:z0,z1:z1,top:top,bot:bot,kind:kind,m:m,top0:top}; PL.box.push(b); return b;
  }
  M.solid.forEach(function(s){ block(pl3Z(s.x),pl3Z(s.x+s.w),pl3H(s.y),"ground") });
  /* pads and cookies sit low on the path (step onto them) or float over a gap */
  function lowTop(s){const z0=pl3Z(s.x),z1=pl3Z(s.x+s.w), g=Math.max(pl3Top(0,z0+0.2,99),pl3Top(0,(z0+z1)/2,99),pl3Top(0,z1-0.2,99)); return g>-1?g+0.3:pl3H(s.y)}
  M.jel.map(function(s){return [s,lowTop(s)]}).forEach(function(a){ block(pl3Z(a[0].x)+0.1,pl3Z(a[0].x+a[0].w)-0.1,a[1],"pad",0,2.6) });
  M.frag.map(function(s){return [s,lowTop(s)]}).forEach(function(a){ block(pl3Z(a[0].x)+0.05,pl3Z(a[0].x+a[0].w)-0.05,a[1],"crumb",0,2.4) });
  M.hid.map(function(s){return [s,lowTop(s)]}).forEach(function(a){ block(pl3Z(a[0].x)+0.05,pl3Z(a[0].x+a[0].w)-0.05,a[1],"hid",0,2.4) });
  /* low candy rails along the edges so you only fall in the gaps */
  const railM=pl3Mat("#fff3fa"), postM=pl3Mat("#ff8ec0");
  M.solid.forEach(function(s){ if(s.y<460)return; const z0=pl3Z(s.x), z1=pl3Z(s.x+s.w);
    [-1,1].forEach(function(d){
      const r=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,z1-z0-0.3),railM); r.position.set(d*(LANE-0.1),0.62,(z0+z1)/2); S.add(r);
      for(let z=z0+0.3;z<z1-0.2;z+=1.6){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,0.7,8),postM); p.position.set(d*(LANE-0.1),0.35,z); p.castShadow=true; S.add(p);
        const k=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),pl3Mat(RAINBOW[Math.floor(z)%7])); k.position.set(d*(LANE-0.1),0.74,z); S.add(k)}})});
  /* the village down below on both sides */
  const deco=new THREE.Group(); deco.position.y=-14; S.add(deco);
  const saveL=T3.L; T3.L={cols:[],solid:[],anim:[],mapHouses:[]};
  try{
    const HC=[["#ffd1e8","#ff6fb5","#fff3fa"],["#d9ccff","#9b7bff","#ffffff"],["#c9f3e0","#5fd2a0","#fff3fa"],["#ffe7b8","#ff9a4f","#ffffff"],["#cfe9ff","#5fb8ff","#ffffff"]];
    for(let z=-10;z<zEnd+20;z+=9+R()*6){[-1,1].forEach(function(d){
      const x=d*(9+R()*14), k=R();
      if(k<0.35){const c=HC[Math.floor(R()*HC.length)]; t3House(deco,T3.L,{x:x,z:z,a:d>0?-Math.PI/2:Math.PI/2,w:3.4+R()*1.5,d:3.2+R()*1.2,h:3.2+R()*1.6,body:c[0],roof:c[1],trim:c[2],awning:R()<0.5?c[1]:null})}
      else if(k<0.6)t3Mushroom(deco,T3.L,x,z,1.0+R()*0.9,["#ff6fb5","#ff9a4f","#9b7bff","#5fd2a0"][Math.floor(R()*4)],"#ffffff");
      else t3Tree(deco,T3.L,x,z,0.9+R()*0.5,["#ffb3d9","#c9b8ff","#ffd6a8","#a8f0d0"][Math.floor(R()*4)],Math.floor(R()*3));
    })}
    for(let i=0;i<10;i++)t3Cloud(S,T3.L,(R()-0.5)*80,9+R()*8,R()*zEnd,2+R()*2);
    T3.L.anim.forEach(function(f){PL.anim.push(f)});
  }catch(e){try{console.warn("plat3d deco",e)}catch(_){}}
  T3.L=saveL;
  /* coins, squishies, the super star */
  const coinG=new THREE.CylinderGeometry(0.28,0.28,0.07,20); coinG.rotateX(Math.PI/2);
  PL.coins=new THREE.InstancedMesh(coinG,pl3Mat("#ffd23f",{metalness:0.55,roughness:0.3,emissive:"#ffb300",emissiveIntensity:0.3}),M.coins.length);
  PL.coins.castShadow=true; S.add(PL.coins);
  PL.cpos=M.coins.map(function(c){const z=pl3Z(c.x), g=pl3Top(0,z,99); return {x:0,y:Math.max(g,pl3H(c.y)*0.5)+1.0+(460-c.y)*0.004,z:z}});
  PL.sqS=M.sq.map(function(s,i){
    const z=pl3Z(s.x), x=[-1.3,1.3,0,-1.1,1.1][i%5], g=pl3Top(x,z,99), y=Math.max(g,0)+0.9+Math.max(0,(460-s.y)*0.006);
    const cv=document.createElement("canvas"); cv.width=128; cv.height=128;
    const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace;
    const o=ctx; ctx=cv.getContext("2d"); try{ctx.translate(64,70); ctx.scale(2.2,2.2); drawSq({hue:i},0,0,1.1)}catch(e){} ctx=o; tx.needsUpdate=true;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true})); sp.scale.set(1.1,1.1,1); sp.position.set(x,y,z); S.add(sp);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,7,8,1,true),new THREE.MeshBasicMaterial({color:"#ff8ec0",transparent:true,opacity:0.18,depthWrite:false,side:THREE.DoubleSide}));
    beam.position.set(x,y+3.5,z); S.add(beam);
    return {x:x,y:y,z:z,sp:sp,beam:beam};
  });
  if(M.pstar){const z=pl3Z(M.pstar.x), y=Math.max(0,pl3Top(0,z,99))+2.1;
    const sh=new THREE.Shape(); for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5, r=i%2?0.22:0.5; if(i)sh.lineTo(Math.cos(a)*r,Math.sin(a)*r); else sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.16,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:2}); g.center();
    PL.star=new THREE.Mesh(g,pl3Mat("#ffd23f",{emissive:"#ffb300",emissiveIntensity:0.8,metalness:0.4,roughness:0.3})); PL.star.position.set(0,y,z); S.add(PL.star); PL.starP={x:0,y:y,z:z}}
  /* the golden flag arch */
  const zg=PL.zGoal, gy=Math.max(0,pl3Top(0,zg+0.5,99));
  [-1,1].forEach(function(d){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.22,5,12),pl3Mat("#ffd23f",{metalness:0.5,roughness:0.3})); p.position.set(d*2.2,gy+2.5,zg); p.castShadow=true; S.add(p)});
  const arch=new THREE.Mesh(new THREE.TorusGeometry(2.2,0.2,10,32,Math.PI),pl3Mat("#ff6fb5",{emissive:"#ff6fb5",emissiveIntensity:0.4})); arch.position.set(0,gy+5,zg); S.add(arch);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshStandardMaterial({color:"#ff5aa8",side:THREE.DoubleSide,emissive:"#ff5aa8",emissiveIntensity:0.3}));
  flag.position.set(1.0,gy+6.6,zg); S.add(flag);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.2,8),pl3Mat("#ffffff")); pole.position.set(0.2,gy+6.3,zg); S.add(pole);
  PL.anim.push(function(tt){flag.rotation.y=Math.sin(tt*3)*0.35; arch.rotation.z=Math.sin(tt*1.5)*0.03});
  const fin=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,0.06,32),pl3Mat("#ffd23f",{emissive:"#ffd23f",emissiveIntensity:0.5,transparent:true,opacity:0.5}));
  fin.position.set(0,gy+0.04,zg); S.add(fin);
  /* sparkles */
  const N=500, bg=new THREE.BufferGeometry(); PL.bp=new Float32Array(N*3); PL.bc=new Float32Array(N*3); PL.bv=new Float32Array(N*3); PL.bl=new Float32Array(N); PL.bi=0;
  for(let i=0;i<N;i++)PL.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(PL.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(PL.bc,3));
  const glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,230,250,.7)");r.addColorStop(1,"rgba(255,200,240,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  PL.bpts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.36,map:glowT,transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  PL.bpts.frustumCulled=false; S.add(PL.bpts);
  PL.shadow=new THREE.Mesh(new THREE.CircleGeometry(0.5,20),new THREE.MeshBasicMaterial({color:"#000",transparent:true,opacity:0.28,depthWrite:false}));
  PL.shadow.rotation.x=-Math.PI/2; S.add(PL.shadow);
  PL.temp=[];
}
function pl3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=PL.bi; PL.bi=(PL.bi+1)%PL.bl.length;
    PL.bp[i*3]=x;PL.bp[i*3+1]=y;PL.bp[i*3+2]=z; const a=Math.random()*6.283,s=1.5+Math.random()*3;
    PL.bv[i*3]=Math.cos(a)*s;PL.bv[i*3+1]=2+Math.random()*4;PL.bv[i*3+2]=Math.sin(a)*s;
    PL.bl[i]=0.8+Math.random()*0.7; c.setStyle(cols[k%cols.length]); PL.bc[i*3]=c.r;PL.bc[i*3+1]=c.g;PL.bc[i*3+2]=c.b}
}
/* the highest standing place under a spot (only places at or below y) */
function pl3Top(x,z,y){
  let g=-99;
  for(let i=0;i<PL.box.length;i++){const b=PL.box[i]; if(b.gone)continue;
    if(x>=b.x0-0.3&&x<=b.x1+0.3&&z>=b.z0-0.25&&z<=b.z1+0.25&&b.top<=y+0.05&&b.top>g)g=b.top}
  return g;
}
function pl3Ground(x,z,y){return Math.max(-14,pl3Top(x,z,y===undefined?99:y))}

/* ---------- entering ---------- */
function pl3Enter(){
  if(!pl3Ok())return false;
  try{
    pl3MakeMap(); pl3Build();
    PL.P={x:0,y:pl3Top(0,1,99),z:1,vy:0,ground:true,face:0,spd:0,jumps:0,coyote:0,petX:-1.2,petZ:-0.5,petY:0,petV:0,petYaw:0,safe:{x:0,z:1}};
    PL.camYaw=0; PL.camPitch=0.32; PL.cd=6.4; PL.last=performance.now(); PL.tt=0; PL.land=0;
    PL.fly=0; PL.dash=0; PL.mag=0; PL.cd1=0; PL.cd2=0; PL.fell=0; PL.idle=0; PL.won=false;
    PL.rig=null; PL.pet=null; PL.on=true; JS.id=null; DR.id=null;
    ROS.lead=0; ROS.tg=null; if(ROS.g)ROS.g.pos=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} PL.on=false; return false}
}
function pl3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!PL.rig||PL.rig.id!==id)){if(PL.rig&&PL.rig.root.parent)PL.rig.root.parent.remove(PL.rig.root); PL.rig=h3Make(id); PL.scene.add(PL.rig.root)}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!PL.pet||PL.pet.kind!==pk){if(PL.pet&&PL.pet.root&&PL.pet.root.parent)PL.pet.root.parent.remove(PL.pet.root); PL.pet=p3Make(pk); if(PL.pet.root)PL.scene.add(PL.pet.root)}}
}
/* ---------- powers: every hero gets over the gaps her own way ---------- */
function pl3TempBox(z0,z1,top,col,life){
  const w=2.4, m=new THREE.Mesh(new THREE.BoxGeometry(w,0.3,z1-z0),pl3Mat(col,{emissive:col,emissiveIntensity:0.45,transparent:true,opacity:0.9}));
  m.position.set(PL.P.x,top-0.15,(z0+z1)/2); m.castShadow=true; PL.scene.add(m);
  const b={x0:PL.P.x-w/2,x1:PL.P.x+w/2,z0:z0,z1:z1,top:top,bot:top-0.3,kind:"temp",m:m,life:life}; PL.box.push(b); PL.temp.push(b); return b;
}
function pl3Power(n){
  if(PL.won)return;
  const c=CHARS[who], id=c.id, P=PL.P, cd=(typeof T3PCD!=="undefined"&&T3PCD[id])||[6,8];
  if((n===1?PL.cd1:PL.cd2)>0){sfx("nope");return}
  if(n===1)PL.cd1=cd[0]; else PL.cd2=cd[1];
  sfx("pop"); pl3Burst(P.x,P.y+1,P.z,24,[c.tok,"#ffffff",GOLD]);
  if(n===2){PL.mag=id==="nova"?7:5; say(c.power2+"!"); return}
  say(c.power+"!");
  const base=P.ground?P.y:Math.max(P.y-0.6,pl3Ground(P.x,P.z,P.y));
  if(id==="nova"){PL.fly=5.5; PL.flyY=Math.max(P.y,0)+2.2}
  else if(id==="lumi"){pl3TempBox(P.z+0.6,P.z+9,Math.max(base,0),"#ff9ec8",7)}
  else if(id==="posie"){for(let k=0;k<4;k++)pl3TempBox(P.z+1+k*1.8,P.z+2.6+k*1.8,Math.max(base,0)+0.45*(k+1),["#9ff0d0","#ffd6f0","#c9b8ff","#fff2a8"][k],7)}
  else if(id==="mochi"){P.vy=12.5;P.ground=false;P.jumps=2}
  else if(id==="taffy"){PL.dash=0.9}
  else {PL.mag=6}
}
/* ---------- every frame ---------- */
function pl3Update(){
  const now=performance.now(); let dt=(now-PL.last)/1000; PL.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); PL.tt+=dt; PL.dt=dt;
  const P=PL.P, tt=PL.tt;
  PL.anim.forEach(function(f){try{f(tt,dt)}catch(e){}});
  for(let i=0;i<PL.bl.length;i++){if(PL.bl[i]<=0)continue; PL.bl[i]-=dt; PL.bv[i*3+1]-=7*dt; PL.bp[i*3]+=PL.bv[i*3]*dt; PL.bp[i*3+1]+=PL.bv[i*3+1]*dt; PL.bp[i*3+2]+=PL.bv[i*3+2]*dt; if(PL.bl[i]<=0)PL.bp[i*3+1]=-999}
  PL.bpts.geometry.attributes.position.needsUpdate=true; PL.bpts.geometry.attributes.color.needsUpdate=true;
  if(typeof fxStep==="function")fxStep();
  PL.cd1=Math.max(0,PL.cd1-dt); PL.cd2=Math.max(0,PL.cd2-dt); PL.mag=Math.max(0,PL.mag-dt); PL.fly=Math.max(0,PL.fly-dt); PL.dash=Math.max(0,PL.dash-dt);
  if(M.starT>0)M.starT--;
  /* helper bridges fade away */
  PL.temp.forEach(function(b){b.life-=dt; if(b.life<1.2)b.m.material.opacity=Math.max(0,b.life/1.2*0.9); if(b.life<=0&&!b.gone){b.gone=true; PL.scene.remove(b.m)}});
  PL.temp=PL.temp.filter(function(b){return !b.gone});
  /* crumbly cookies drop a moment after you land on them */
  PL.box.forEach(function(b){ if(b.kind!=="crumb")return;
    if(b.fall>0){b.fall-=dt; b.m.position.x=(Math.random()-0.5)*0.08; if(b.fall<=0){b.gone=true; b.respawn=3}}
    if(b.gone){b.respawn-=dt; b.m.position.y-=dt*6; if(b.respawn<=0){b.gone=false; b.m.position.y=b.bot+0.25; b.m.position.x=0}}});
  if(PL.won)return;
  if(keys.KeyQ)PL.camYaw+=1.9*dt; if(keys.KeyE)PL.camYaw-=1.9*dt;
  let ix=0, iy=0;
  if(JS.id!==null){ix=JS.dx;iy=-JS.dy}
  if(keys.ArrowLeft||keys.KeyA)ix-=1; if(keys.ArrowRight||keys.KeyD)ix+=1; if(keys.ArrowUp||keys.KeyW)iy+=1; if(keys.ArrowDown||keys.KeyS)iy-=1;
  const mag=Math.min(1,Math.hypot(ix,iy));
  const run=(JS.id!==null&&Math.hypot(JS.dx,JS.dy)>0.82)||keys.ShiftLeft||keys.ShiftRight;
  let top=(CHARS[who].id==="taffy"?1.12:1)*(run?7.4:4.8)*(M.starT>0?1.2:1);
  if(mag>0.08){const s=Math.sin(PL.camYaw), c=Math.cos(PL.camYaw); let mx=s*iy-c*ix, mz=c*iy+s*ix; const l=Math.hypot(mx,mz)||1; mx/=l; mz/=l;
    let dd=Math.atan2(mx,mz)-P.face; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); P.face+=dd*Math.min(1,dt*12); PL.idle=0} else PL.idle+=dt;
  let tgt=mag>0.08?top*Math.max(0.45,mag):0;
  if(PL.dash>0)tgt=13;
  P.spd+=(tgt-P.spd)*Math.min(1,dt*(tgt>P.spd?7:(P.ground?5.5:1.2)));
  const oldY=P.y;
  P.x+=Math.sin(P.face)*P.spd*dt; P.z+=Math.cos(P.face)*P.spd*dt;
  P.x=Math.max(-PL.LANE+0.35,Math.min(PL.LANE-0.35,P.x)); P.z=Math.max(-2,Math.min(PL.zEnd,P.z));
  /* walls: you can't run into the side of a taller block */
  PL.box.forEach(function(b){ if(b.gone)return; if(P.x>b.x0-0.3&&P.x<b.x1+0.3&&P.z>b.z0-0.3&&P.z<b.z1+0.3&&P.y<b.top-0.45&&P.y+1.5>b.bot){
    const dz0=P.z-(b.z0-0.3), dz1=(b.z1+0.3)-P.z; if(dz0<dz1)P.z=b.z0-0.31; else P.z=b.z1+0.31; P.spd*=0.5}});
  /* up and down */
  if(PL.fly>0){const g0=pl3Ground(P.x,P.z,P.y+0.5); PL.flyY=Math.max(PL.flyY,g0+1.6); P.vy=(PL.flyY-P.y)*4; P.y+=P.vy*dt; P.ground=false;
    if(tt%0.06<dt)pl3Burst(P.x,P.y+0.6,P.z,2,["#ff6fb5","#ffffff"])}
  else if(PL.dash>0){P.vy=Math.max(P.vy,0)*0.5; P.y+=P.vy*dt; if(tt%0.05<dt)pl3Burst(P.x,P.y+0.8,P.z,3,["#ffd23f","#ffb06a","#ffffff"])}
  else {P.vy-=22*dt; P.y+=P.vy*dt}
  const gr=pl3Top(P.x,P.z,oldY+0.45);
  P.coyote=Math.max(0,P.coyote-dt);
  if(P.y<=gr&&P.vy<=0){
    const pad=PL.box.find(function(b){return b.kind==="pad"&&!b.gone&&Math.abs(b.top-gr)<0.01&&P.x>=b.x0-0.3&&P.x<=b.x1+0.3&&P.z>=b.z0-0.25&&P.z<=b.z1+0.25});
    if(pad&&oldY>gr+0.05){P.y=gr; P.vy=13; P.ground=false; P.jumps=1; sfx("jump"); pl3Burst(P.x,gr+0.2,P.z,18,["#5fe8ff","#ffffff"]); pad.m.scale.y=0.5}
    else{ if(!P.ground&&P.vy<-6){PL.land=0.18;pl3Burst(P.x,gr+0.1,P.z,6,["#ffffff"])}
      P.y=gr;P.vy=0;P.ground=true;P.jumps=0;P.coyote=0.12;
      const under=PL.box.find(function(b){return !b.gone&&Math.abs(b.top-gr)<0.01&&P.x>=b.x0-0.3&&P.x<=b.x1+0.3&&P.z>=b.z0-0.25&&P.z<=b.z1+0.25});
      if(under&&under.kind==="crumb"&&!(under.fall>0))under.fall=0.7;
      if(under&&under.kind==="ground"){P.safe.x=P.x;P.safe.z=P.z} }
  } else { if(P.ground)P.coyote=0.12; P.ground=false }
  PL.box.forEach(function(b){if(b.kind==="pad")b.m.scale.y+=(1-b.m.scale.y)*Math.min(1,dt*8)});
  PL.land=Math.max(0,PL.land-dt);
  /* fell into the candy stream: back to the last safe spot */
  if(P.y<-5.5){PL.fell++; P.x=P.safe.x; P.z=Math.max(-1,P.safe.z-0.6); P.y=pl3Ground(P.x,P.z,99)+0.2; P.vy=0; P.spd=0; sfx("nope");
    pl3Burst(P.x,P.y+1,P.z,26,["#ff8fc4",GOLD,"#ffffff"]);
    if(PL.fell===1||PL.fell%4===0)rsSay(PL.fell===1?"Oops! Run fast, then tap JUMP at the edge. Tap JUMP again in the air to go higher!":"You can do it! Run and jump twice to get across.","flag")}
  /* camera stays behind her */
  if(DR.id===null&&mag>0.08&&!keys.KeyQ&&!keys.KeyE){let dd=P.face-PL.camYaw; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); if(Math.abs(dd)<2.4)PL.camYaw+=dd*Math.min(1,dt*1.4*mag)}
  if(DR.id===null&&mag<0.08){let dd=0-PL.camYaw; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); PL.camYaw+=dd*Math.min(1,dt*0.35)}
  /* pet follows */
  const bx=P.x-Math.sin(P.face+0.5)*1.3, bz=P.z-Math.cos(P.face+0.5)*1.3, pdx=bx-P.petX, pdz=bz-P.petZ, pd=Math.hypot(pdx,pdz);
  if(pd>7||P.petY<-4){P.petX=bx;P.petZ=bz;P.petV=0;P.petY=pl3Ground(bx,bz,P.y+0.5)} else {const want=pd>0.55?Math.min(10,(pd-0.45)*3.6):0; P.petV+=(want-P.petV)*Math.min(1,dt*(want>P.petV?5:7));
    if(P.petV>0.02&&pd>0.05){const st=Math.min(pd,P.petV*dt); P.petX+=pdx/pd*st; P.petZ+=pdz/pd*st}}
  P.petYaw=P.petV>0.3?Math.atan2(pdx,pdz):Math.atan2(P.x-P.petX,P.z-P.petZ);
  const pg=Math.max(pl3Ground(P.petX,P.petZ,P.y+0.6),P.ground?P.y:P.y-1.2); P.petY+=(pg-P.petY)*Math.min(1,dt*8);
  /* grabbing things */
  const R0=PL.mag>0?(CHARS[who].id==="nova"?8:5):(M.starT>0?4:0.9);
  const m=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(1,1,1), pp=new THREE.Vector3();
  M.coins.forEach(function(c,i){const cp=PL.cpos[i];
    if(!c.got){ const d=Math.hypot(cp.x-P.x,cp.z-P.z), dy=Math.abs(cp.y-(P.y+0.9));
      if(R0>1&&d<R0&&d>0.6){cp.x+=(P.x-cp.x)*Math.min(1,dt*6); cp.z+=(P.z-cp.z)*Math.min(1,dt*6); cp.y+=(P.y+0.9-cp.y)*Math.min(1,dt*6)}
      if(d<0.85&&dy<1.1){c.got=true; M.cn++; M.combo=Math.min(8,(M.combo||0)+1); M.comboT=70; tone(988+M.combo*60,0.07,"square",0.03); pl3Burst(cp.x,cp.y,cp.z,6,[GOLD,"#ffffff"])}}
    q.setFromAxisAngle(new THREE.Vector3(0,1,0),tt*3+i); pp.set(cp.x,c.got?-999:cp.y+Math.sin(tt*3+i)*0.08,cp.z); m.compose(pp,q,sc); PL.coins.setMatrixAt(i,m)});
  PL.coins.instanceMatrix.needsUpdate=true;
  if(M.comboT>0){M.comboT--; if(M.comboT===0)M.combo=0}
  M.sq.forEach(function(s,i){const o=PL.sqS[i]; o.sp.visible=o.beam.visible=!s.got; if(s.got)return;
    o.sp.position.y=o.y+Math.sin(tt*2.4+i)*0.12; o.sp.material.rotation=Math.sin(tt*1.6+i)*0.15;
    const d=Math.hypot(o.x-P.x,o.z-P.z);
    if(R0>1&&d<R0){o.x+=(P.x-o.x)*Math.min(1,dt*5); o.z+=(P.z-o.z)*Math.min(1,dt*5); o.sp.position.x=o.x; o.sp.position.z=o.z; o.beam.position.x=o.x; o.beam.position.z=o.z}
    if(d<1.0&&Math.abs(o.y-(P.y+0.9))<1.3){s.got=true; M.got++; sfx("pop"); pl3Burst(o.x,o.y,o.z,30,["#ff8ec0","#ffd23f","#ffffff","#9b7bff"]);
      say("SQUISHY  "+M.got+" / "+M.sq.length); if(M.got===M.sq.length)rsSay("All the squishies! Now run to the golden flag!","flag")}});
  if(PL.star&&!M.pstar.got){PL.star.rotation.y=tt*2; PL.star.position.y=PL.starP.y+Math.sin(tt*2)*0.15;
    if(Math.hypot(PL.starP.x-P.x,PL.starP.z-P.z)<1.1&&Math.abs(PL.starP.y-(P.y+0.9))<1.3){M.pstar.got=true; M.starT=480; PL.star.visible=false; sfx("win");
      pl3Burst(PL.starP.x,PL.starP.y,PL.starP.z,50,[GOLD,"#ffffff","#ff6fb5","#5fe8ff"]); rsSay("Super star! Coins fly to you and you run faster!","star")}}
  if(M.starT>0&&tt%0.08<dt)pl3Burst(P.x,P.y+0.9,P.z,2,[GOLD,"#ff6fb5","#5fe8ff"]);
  /* Rossy: point at the next squishy ahead, or the flag */
  ROS.lead=Math.max(0,(ROS.lead||0)-dt);
  if(PL.idle>8&&ROS.lead<=0&&(!PL.autoT||tt-PL.autoT>16)){PL.autoT=tt; pl3Help(true)}
  if(ROS.lead>0)ROS.tg=pl3Target();
  /* the golden flag */
  if(P.z>=PL.zGoal&&!PL.won){PL.won=true; sfx("win"); pl3Burst(P.x,P.y+1.5,P.z,70,[GOLD,"#ffffff","#ff8ec0","#5fe8ff"]);
    setTimeout(function(){ if(scene==="play"&&PL.on)finishStage(true,1+(M.got>=3?1:0)+(M.got===M.sq.length?1:0),M.got+" / "+M.sq.length+" squishies") },900)}
}
function pl3Target(){
  const P=PL.P; let best=null;
  M.sq.forEach(function(s,i){if(s.got)return; const o=PL.sqS[i]; if(o.z<P.z-3)return; if(!best||o.z<best.z)best={x:o.x,y:o.y-0.9,z:o.z}});
  return best||{x:0,y:pl3Top(0,PL.zGoal+0.4,99),z:PL.zGoal};
}
function pl3Help(auto){
  const tg=pl3Target(); ROS.tg=tg; ROS.lead=7;
  const left=M.sq.filter(function(s){return !s.got}).length;
  rsSay(auto?"This way! Follow my sparkles.":(left?"There's a squishy up ahead! Follow my sparkles. Tap JUMP twice for a big jump.":"Run to the golden flag at the end!"),left?"sq":"flag");
}
function pl3Render(){
  const P=PL.P, cam=T3.cam;
  pl3Rigs();
  if(cam.fov!==60){cam.fov=60;cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=T3_THEME[0].exp||1.05;
  const pitch=PL.camPitch, dist=PL.cd, tx=P.x, ty=P.y+1.3, tz=P.z;
  const dx=Math.sin(PL.camYaw)*Math.cos(pitch), dy=Math.sin(pitch), dz=Math.cos(PL.camYaw)*Math.cos(pitch);
  cam.position.set(tx-dx*dist,ty+dy*dist,tz-dz*dist); cam.lookAt(tx+Math.sin(PL.camYaw)*1.5,ty+0.2,tz+Math.cos(PL.camYaw)*1.5);
  PL.sun.position.set(P.x-20,40,P.z-18); PL.sun.target.position.set(P.x,0,P.z+6);
  const rig=PL.rig;
  if(rig&&rig.ready)h3Step(rig,PL.dt||0.016,{x:P.x,y:P.y,z:P.z,face:P.face,spd:P.spd,ground:P.ground,squash:PL.land>0?PL.land:0});
  else if(rig&&rig.root)rig.root.position.set(P.x,P.y,P.z);
  const gy=pl3Ground(P.x,P.z,P.y+0.05); PL.shadow.visible=gy>-13; PL.shadow.position.set(P.x,gy+0.04,P.z); PL.shadow.scale.setScalar(Math.max(0.35,1-(P.y-gy)*0.15));
  if(PL.pet&&PL.pet.root)p3Step(PL.pet,PL.dt||0.016,{x:P.petX,y:P.petY,z:P.petZ,face:P.petYaw,spd:P.petV,air:P.y-P.petY});
  try{rsBuild(); rsPlace(PL.dt||0.016)}catch(e){}
  T3.r.render(PL.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function pl3Hud(){
  hudSquish(M.got,M.sq.length);
  panel(176,18,120,46,23); circ(202,41,13,GOLD); circ(202,41,6,"#fff3b0"); label(String(M.cn||0),222,48,21,"#fff","left");
  tokenWheel();
  /* how far to the flag */
  const k=Math.max(0,Math.min(1,PL.P.z/PL.zGoal));
  panel(W/2-160,78,320,22,11); ctx.save(); ctx.fillStyle=GOLD; rr(W/2-154,83,308*k,12,6); ctx.fill(); ctx.restore();
  ctx.save(); ctx.fillStyle="#ff5aa8"; ctx.beginPath(); ctx.moveTo(W/2+158,72); ctx.lineTo(W/2+176,79); ctx.lineTo(W/2+158,86); ctx.fill(); ctx.restore();
  /* thumb stick */
  const on=JS.id!==null, bx=on?JS.bx:120, by=on?JS.by:420;
  ctx.save(); ctx.globalAlpha=on?0.95:0.6;
  circ(bx,by,JS.R+6,"rgba(28,12,52,.42)");
  ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(bx,by,JS.R,0,7); ctx.stroke();
  const kx=on?JS.bx+JS.dx*JS.R:bx, ky=on?JS.by+JS.dy*JS.R:by;
  const kg=ctx.createRadialGradient(kx-8,ky-10,3,kx,ky,30); kg.addColorStop(0,"#ffffff"); kg.addColorStop(1,CHARS[who].tok);
  ctx.fillStyle=kg; ctx.beginPath(); ctx.arc(kx,ky,28,0,7); ctx.fill(); ctx.restore();
  if(!on&&PL.tt<10){ctx.save();ctx.globalAlpha=0.7+Math.sin(t*0.1)*0.25;label("MOVE",120,334,13,"#fff");ctx.restore()}
  button(T3B.jump,"JUMP",WORLDS[world].tint[0],.92);
  const c=CHARS[who], cd=(typeof T3PCD!=="undefined"&&T3PCD[c.id])||[6,8];
  t3PowBtn(T3P.p1,c.power,c.tok,PL.cd1,cd[0]);
  t3PowBtn(T3P.p2,c.power2,GOLD,PL.cd2,cd[1]);
  /* tap Rossy for help */
  const b=ROS.btn; rsFace(b.x,b.y,b.r);
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
  label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2");
  if(M.comboT>0&&M.combo>1){label("x"+M.combo+" COMBO",W/2,128,16,M.combo>=8?MAG:GOLD)}
  hint("STICK OR ARROWS  MOVE   ·   SPACE  JUMP   ·   R G  POWERS   ·   H  HELP");
}
function pl3Jump(){
  const P=PL.P; if(PL.won)return;
  if(P.ground||P.coyote>0){P.vy=8.6;P.ground=false;P.jumps=1;P.coyote=0;sfx("jump");pl3Burst(P.x,P.y+0.1,P.z,8,["#ffffff","#ffe6f4"])}
  else if(PL.fly>0){PL.flyY+=2.2;sfx("jump")}
  else if(P.jumps<2){P.vy=7.6;P.jumps=2;sfx("jump");pl3Burst(P.x,P.y+0.6,P.z,14,[CHARS[who].tok,"#ffffff",GOLD])}
}
function pl3Tap(p,ph,id){
  if(ph==="up"){if(id===JS.id){JS.id=null;JS.dx=JS.dy=0} if(id===DR.id)DR.id=null; return}
  if(tokenTap(p))return;
  if(Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){pl3Help(false);return}
  if(inCircle(p,T3P.p1)){pl3Power(1);return}
  if(inCircle(p,T3P.p2)){pl3Power(2);return}
  if(inCircle(p,T3B.jump)){pl3Jump();return}
  if(p.x<W*0.45&&p.y>150&&JS.id===null){JS.id=id;JS.bx=Math.max(JS.R+14,Math.min(W*0.45-JS.R,p.x));JS.by=Math.max(170,Math.min(H-JS.R-10,p.y));JS.dx=JS.dy=0;return}
  if(DR.id===null){DR.id=id;DR.lx=p.x;DR.ly=p.y}
}
/* ---------- plug into the old jump stages ---------- */
(function(){
  const Q=MODE_platform, oInit=Q.init, oUpd=Q.update, oDraw=Q.draw, oTap=Q.tap, oPress=Q.press;
  (ROS.hosts=ROS.hosts||[]).push({stage:true,on:function(){return PL.on&&scene==="play"},get scene(){return PL.scene},get P(){return PL.P},get tt(){return PL.tt},get dt(){return PL.dt||0.016},ground:function(x,z,y){return pl3Ground(x,z,y)}});
  Q.init=function(){ oInit.apply(this,arguments); PL.on=false; PL.want=true };
  Q.update=function(){ if(PL.want&&!PL.on){PL.want=false; pl3Enter()} if(!PL.on)return oUpd.apply(this,arguments); pl3Update() };
  Q.draw=function(){ if(!PL.on)return oDraw.apply(this,arguments);
    try{pl3Render()}catch(e){try{console.error(e)}catch(_){} PL.on=false; return oDraw.apply(this,arguments)}
    pl3Hud() };
  Q.tap=function(p,ph,id){ if(!PL.on)return oTap.apply(this,arguments); pl3Tap(p,ph,id) };
  Q.press=function(c){ if(!PL.on)return oPress.apply(this,arguments);
    if(c==="Space"){pl3Jump();return}
    if(c==="KeyR"){pl3Power(1);return}
    if(c==="KeyG"){pl3Power(2);return}
    if(c==="KeyH"){pl3Help(false);return}
    const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(c); if(n>=0)swapTo(n) };
  cv.addEventListener("pointermove",function(e){
    if(!PL.on||scene!=="play")return;
    const p=toL(e);
    if(e.pointerId===JS.id){let dx=(p.x-JS.bx)/JS.R, dy=(p.y-JS.by)/JS.R; const l=Math.hypot(dx,dy); if(l>1){dx/=l;dy/=l} JS.dx=dx; JS.dy=dy; return}
    if(e.pointerId===DR.id){const dx=p.x-DR.lx, dy=p.y-DR.ly; DR.lx=p.x; DR.ly=p.y; PL.camYaw-=dx*0.0105; PL.camPitch=Math.max(0.1,Math.min(0.95,PL.camPitch+dy*0.005))}
  });
  /* leaving the stage turns the 3D course off */
  const _fs=finishStage; finishStage=function(){PL.on=false; return _fs.apply(this,arguments)};
})();
