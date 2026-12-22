/* ===========================================================
   NOVA'S UNIVERSE — Frosty Peaks sports in 3D.
   The old skate / blade / ski rules still run underneath.
     skate  an ice rink in a snowy clearing by the log cabin
     blade  a snowy village street with rails, kickers, boxes
     ski    a real slope with slalom gates, pines and jumps
   Snowflake crystals float along each course: grab all 3 for
   an extra star. Fairy Rossy flies along and gives tips.
   =========================================================== */
"use strict";
const SN3={on:false,want:false};
function sn3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Init==="function"&&!T3.failed&&t3Init()}
function sn3Sky(S){
  const TH=T3_THEME[5];
  S.fog=new THREE.Fog(TH.fog,40,180);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(TH.sky[0])},mid:{value:new THREE.Color(TH.sky[1])},low:{value:new THREE.Color(TH.sky[2])},bot:{value:new THREE.Color(TH.sky[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);}"}));
  sky.renderOrder=-10; S.add(sky);
  if(typeof t3Pano==="function")t3Pano(S,5);
  S.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],1.55));
  const dl=new THREE.DirectionalLight(TH.sun,1.9); dl.castShadow=true; dl.shadow.mapSize.set(1024,1024);
  const sc=dl.shadow.camera; sc.left=-18;sc.right=18;sc.top=18;sc.bottom=-18;sc.near=1;sc.far=120; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  S.add(dl); S.add(dl.target); SN3.sun=dl;
}
function sn3Glow(){
  if(!SN3.glowT)SN3.glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(230,245,255,.7)");r.addColorStop(1,"rgba(200,230,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  return SN3.glowT;
}
function sn3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=SN3.bi; SN3.bi=(SN3.bi+1)%SN3.bl.length;
    SN3.bp[i*3]=x; SN3.bp[i*3+1]=y; SN3.bp[i*3+2]=z;
    const a=Math.random()*6.28, u=Math.random()*2-1, sp=1.5+Math.random()*3.5, r=Math.sqrt(1-u*u);
    SN3.bv[i*3]=Math.cos(a)*r*sp; SN3.bv[i*3+1]=u*sp+2; SN3.bv[i*3+2]=Math.sin(a)*r*sp; SN3.bl[i]=0.4+Math.random()*0.7;
    c.set(cols[k%cols.length]); SN3.bc[i*3]=c.r; SN3.bc[i*3+1]=c.g; SN3.bc[i*3+2]=c.b}
}
/* snow pines as two instanced meshes, so a long slope stays quick */
function sn3Pines(S,list){
  const n=list.length; if(!n)return;
  const cone=new THREE.ConeGeometry(1.5,3.6,8); cone.translate(0,3.0,0);
  const cap=new THREE.ConeGeometry(0.95,1.4,8); cap.translate(0,4.3,0);
  const trunk=new THREE.CylinderGeometry(0.16,0.24,1.3,6); trunk.translate(0,0.65,0);
  const g=new THREE.InstancedMesh(cone,t3Mat("#2f6f5e",{flatShading:true,roughness:0.9}),n), s=new THREE.InstancedMesh(cap,t3Mat("#ffffff",{flatShading:true}),n), tr=new THREE.InstancedMesh(trunk,t3Mat("#7a5238"),n);
  const m=new THREE.Matrix4();
  list.forEach(function(p,i){m.makeScale(p.s,p.s,p.s); m.setPosition(p.x,p.y||0,p.z); g.setMatrixAt(i,m); s.setMatrixAt(i,m); tr.setMatrixAt(i,m)});
  g.castShadow=true; S.add(g); S.add(s); S.add(tr);
}
function sn3Build(){
  const sp=M.sport, S=new THREE.Scene(); SN3.scene=S; SN3.anim=[]; SN3.sport=sp;
  sn3Sky(S);
  const R=t3Rng(71+stage*11);
  const saveL=T3.L; T3.L={cols:[],solid:[],anim:[],mapHouses:[]};
  try{
    if(sp==="skate")sn3BuildSkate(S,R); else if(sp==="blade")sn3BuildBlade(S,R); else sn3BuildSki(S,R);
    T3.L.anim.forEach(function(f){SN3.anim.push(f)});
  }finally{T3.L=saveL}
  /* sparkles + falling snow */
  const N=420, bg=new THREE.BufferGeometry(); SN3.bp=new Float32Array(N*3); SN3.bc=new Float32Array(N*3); SN3.bv=new Float32Array(N*3); SN3.bl=new Float32Array(N); SN3.bi=0;
  for(let i=0;i<N;i++)SN3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(SN3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(SN3.bc,3));
  SN3.pts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.3,map:sn3Glow(),transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  SN3.pts.frustumCulled=false; S.add(SN3.pts);
  const fn=500, fg=new THREE.BufferGeometry(); SN3.fp=new Float32Array(fn*3);
  for(let i=0;i<fn;i++){SN3.fp[i*3]=(R()-0.5)*40; SN3.fp[i*3+1]=R()*16; SN3.fp[i*3+2]=(R()-0.5)*40}
  fg.setAttribute("position",new THREE.BufferAttribute(SN3.fp,3));
  SN3.flakes=new THREE.Points(fg,new THREE.PointsMaterial({size:0.12,color:"#ffffff",transparent:true,opacity:0.85,depthWrite:false})); SN3.flakes.frustumCulled=false; S.add(SN3.flakes);
  /* three snowflake crystals to grab */
  SN3.cry=[]; SN3.cgot=0;
  const ct=t3Canvas(128,128,function(g){g.translate(64,64); g.strokeStyle="#ffffff"; g.lineWidth=7; g.lineCap="round";
    for(let k=0;k<6;k++){g.save(); g.rotate(k*Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-50); g.moveTo(0,-30); g.lineTo(-13,-42); g.moveTo(0,-30); g.lineTo(13,-42); g.stroke(); g.restore()}
    g.strokeStyle="#7fd8ff"; g.lineWidth=3; for(let k=0;k<6;k++){g.save(); g.rotate(k*Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-48); g.stroke(); g.restore()}});
  (SN3.crySpots||[]).forEach(function(p,i){
    const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false})); spr.scale.set(1.1,1.1,1); spr.position.set(p.x,p.y,p.z); S.add(spr);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:sn3Glow(),color:"#9fe6ff",transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); gl.scale.set(2.2,2.2,1); spr.add(gl);
    SN3.cry.push({s:spr,p:p,got:false,ph:i*2})});
}
/* ---------- the rink ---------- */
function sn3Rink(ang){return {x:-Math.cos(ang)*8.2,z:6-Math.sin(ang)*3.5}}
function sn3BuildSkate(S,R){
  const st=t3SnowTex(); st.repeat.set(16,16);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshStandardMaterial({map:st,roughness:0.9})); gr.rotation.x=-Math.PI/2; gr.position.z=20; gr.receiveShadow=true; S.add(gr);
  const iceT=t3Canvas(512,256,function(g,w,h){const gg=g.createLinearGradient(0,0,0,h); gg.addColorStop(0,"#e8f7ff"); gg.addColorStop(1,"#bfe2fb"); g.fillStyle=gg; g.fillRect(0,0,w,h);
    g.globalAlpha=0.35; g.strokeStyle="#ff6f9a"; g.lineWidth=5; g.beginPath(); g.moveTo(w/2,0); g.lineTo(w/2,h); g.stroke();
    g.strokeStyle="#5aa8ff"; g.beginPath(); g.ellipse(w/2,h/2,60,40,0,0,7); g.stroke(); g.globalAlpha=0.25; g.fillStyle="#fff";
    for(let i=0;i<14;i++){g.beginPath(); g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*40,3,Math.random(),0,7); g.fill()}});
  const ice=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({map:iceT,roughness:0.08,metalness:0.15}));
  ice.scale.set(10.2,5.4,1); ice.rotation.x=-Math.PI/2; ice.position.set(0,0.04,6); ice.receiveShadow=true; S.add(ice);
  /* low white boards with blue trim and fairy lights */
  const bm=t3Mat("#ffffff",{roughness:0.5}), tm=t3Mat("#3f7fd8"), N=64, bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:"#ffffff"}),N), mm=new THREE.Matrix4(), col=new THREE.Color();
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2, a2=(i+1)/N*Math.PI*2, x1=Math.cos(a)*10.5, z1=6+Math.sin(a)*5.7, x2=Math.cos(a2)*10.5, z2=6+Math.sin(a2)*5.7;
    const len=Math.hypot(x2-x1,z2-z1)+0.05, b=new THREE.Mesh(new THREE.BoxGeometry(len,0.7,0.14),bm); b.position.set((x1+x2)/2,0.35,(z1+z2)/2); b.rotation.y=-Math.atan2(z2-z1,x2-x1); b.castShadow=true; S.add(b);
    if(i%2===0){const t2=new THREE.Mesh(new THREE.BoxGeometry(len,0.08,0.16),tm); t2.position.set((x1+x2)/2,0.72,(z1+z2)/2); t2.rotation.y=b.rotation.y; S.add(t2)}
    mm.makeTranslation(x1,0.95+Math.sin(i*0.9)*0.06,z1); bulbs.setMatrixAt(i,mm); bulbs.setColorAt(i,col.set(["#ff8fc4","#ffd23f","#7fd8ff","#b9a2ff"][i%4]))}
  S.add(bulbs); SN3.bulbs=bulbs;
  /* the cabin H loves, pines, a snowman and lamps around the clearing */
  t3Cabin(S,T3.L,{x:-4,z:21,w:10,h:4.2,d:7,a:Math.PI,porch:true,sign:"FROSTY PEAKS"});
  t3Snowman(S,T3.L,12.5,4,-0.6); t3Snowman(S,T3.L,-13,9,0.8);
  [[-12,-1],[12,-1],[-12.5,13],[12.5,13]].forEach(function(p){t3Lamp(S,p[0],p[1])});
  const pines=[]; for(let i=0;i<40;i++){const a=R()*Math.PI*2, r=16+R()*26; const x=Math.cos(a)*r, z=8+Math.sin(a)*r; if(z<-8)continue; if(Math.abs(x+4)<8&&Math.abs(z-21)<6)continue; pines.push({x:x,z:z,s:0.9+R()*0.7})}
  sn3Pines(S,pines);
  /* a spotlight that follows the skater */
  const sl=new THREE.SpotLight("#fff2ff",40,30,0.32,0.6,1.3); sl.position.set(0,12,0); S.add(sl); S.add(sl.target); SN3.spot=sl;
  /* blade marks on the ice */
  SN3.trailN=90; const tg=new THREE.BufferGeometry(); SN3.trail=new Float32Array(SN3.trailN*3);
  tg.setAttribute("position",new THREE.BufferAttribute(SN3.trail,3));
  SN3.trailL=new THREE.Line(tg,new THREE.LineBasicMaterial({color:"#ffffff",transparent:true,opacity:0.7})); SN3.trailL.frustumCulled=false; S.add(SN3.trailL); SN3.trailI=0;
  SN3.crySpots=[{x:-6,y:1.9,z:3.2},{x:6.5,y:2.0,z:8.5},{x:0,y:2.2,z:9.2}];
}
/* ---------- the street ---------- */
const SN3B=0.0125;
function sn3BuildBlade(S,R){
  const L=M.len*SN3B+30;
  const st=t3SnowTex(); st.repeat.set(8,L/6);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(80,L+60),new THREE.MeshStandardMaterial({map:st,roughness:0.9})); gr.rotation.x=-Math.PI/2; gr.position.z=L/2-20; gr.receiveShadow=true; S.add(gr);
  const road=t3Canvas(256,256,function(g,w,h){g.fillStyle="#c9d3e6"; g.fillRect(0,0,w,h); g.fillStyle="rgba(95,108,143,.25)"; for(let i=0;i<8;i++)g.fillRect(0,i*32,w,2); g.fillStyle="#ffffff"; g.fillRect(0,0,10,h); g.fillRect(w-10,0,10,h)});
  road.wrapS=road.wrapT=THREE.RepeatWrapping; road.repeat.set(1,L/8);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(5,L+40),new THREE.MeshStandardMaterial({map:road,roughness:0.7})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.02,L/2-10); rd.receiveShadow=true; S.add(rd);
  /* snow banks */
  [-1,1].forEach(function(d){const b=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.9,L+40,10,1),t3Mat("#ffffff",{roughness:0.9})); b.rotation.x=Math.PI/2; b.position.set(d*3.4,0.1,L/2-10); b.scale.x=1.4; S.add(b)});
  /* features */
  const railM=t3Mat("#ff5aa8",{metalness:0.5,roughness:0.25,emissive:"#ff3d8b",emissiveIntensity:0.25}), postM=t3Mat("#ffffff"), rampM=t3Mat("#7fd8ff",{roughness:0.35}), boxM=t3Mat("#b9a2ff",{roughness:0.4}), capM=t3Mat("#ffd23f",{metalness:0.6,roughness:0.25});
  M.feat.forEach(function(f){
    const z0=f.x*SN3B, z1=(f.x+f.w)*SN3B;
    if(f.k==="rail"){const h=f.h*SN3B;
      const r=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,z1-z0,10),railM); r.rotation.x=Math.PI/2; r.position.set(0,h,(z0+z1)/2); r.castShadow=true; S.add(r);
      for(let z=z0+0.2;z<z1;z+=1.6){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,h,8),postM); p.position.set(0,h/2,z); S.add(p)}}
    else if(f.k==="kick"){const h=58*SN3B, len=z1-z0;
      const sh=new THREE.Shape(); sh.moveTo(0,0); sh.quadraticCurveTo(len*0.75,0.05,len,h); sh.lineTo(len,0); sh.closePath();
      const g=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:false}); g.translate(0,0,-1.2);
      const m=new THREE.Mesh(g,rampM); m.rotation.y=-Math.PI/2; m.position.set(0,0,z0); m.castShadow=true; S.add(m);
      const lip=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.06,0.12),capM); lip.position.set(0,h,z1); S.add(lip)}
    else {const h=f.h*SN3B, b=new THREE.Mesh(new THREE.BoxGeometry(1.4,h,z1-z0),boxM); b.position.set(0,h/2,(z0+z1)/2); b.castShadow=true; S.add(b);
      const c=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.05,z1-z0),capM); c.position.set(0,h+0.02,(z0+z1)/2); S.add(c)}
  });
  /* the village along the street */
  for(let z=4;z<L;z+=14+R()*8){[-1,1].forEach(function(d){
    if(R()<0.55)t3Cabin(S,T3.L,{x:d*(9+R()*3),z:z,w:6+R()*2,h:3.4+R()*0.8,d:5,a:d>0?-Math.PI/2:Math.PI/2});
    else t3Snowman(S,T3.L,d*(6+R()*2),z,d>0?-Math.PI/2:Math.PI/2)})}
  for(let z=2;z<L;z+=9)[-1,1].forEach(function(d){t3Lamp(S,d*4.6,z)});
  const pines=[]; for(let i=0;i<Math.min(260,L*1.2);i++){const d=R()<0.5?-1:1; pines.push({x:d*(14+R()*20),z:-10+R()*(L+30),s:0.9+R()*0.8})} sn3Pines(S,pines);
  /* finish arch */
  const fz=M.len*SN3B; [-1,1].forEach(function(d){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,4.6,10),t3Mat("#b06bd8")); p.position.set(d*3.2,2.3,fz); S.add(p)});
  const bn=t3Label("FINISH","#2a1340"); bn.position.set(0,4.6,fz); bn.scale.set(6.2,1.1,1); S.add(bn);
  /* sparks for grinds */
  SN3.crySpots=[0.3,0.55,0.8].map(function(k,i){const z=M.len*SN3B*k; return {x:0,y:2.4+i*0.3,z:z}});
}
/* ---------- the slope ---------- */
const SN3K={z:0.022,x:7.5,dy:0.16};
function sn3SkiY(z){return -z*SN3K.dy}
function sn3BuildSki(S,R){
  const L=M.len*SN3K.z+60;
  const st=t3SnowTex(); st.repeat.set(10,L/8);
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(90,L+80),new THREE.MeshStandardMaterial({map:st,roughness:0.85}));
  sl.rotation.x=-Math.PI/2+Math.atan(SN3K.dy); sl.position.set(0,sn3SkiY(L/2-20),L/2-20); sl.receiveShadow=true; S.add(sl);
  /* course edge lines */
  [-1,1].forEach(function(d){const ln=new THREE.Mesh(new THREE.PlaneGeometry(0.25,L+40),new THREE.MeshBasicMaterial({color:"#9ec0e8",transparent:true,opacity:0.6})); ln.rotation.copy(sl.rotation); ln.position.set(d*SN3K.x*1.2,sn3SkiY(L/2-20)+0.04,L/2-20); S.add(ln)});
  SN3.gates=[]; const pines=[];
  M.obj.forEach(function(o){
    const z=o.z*SN3K.z, x=-o.x*SN3K.x, y=sn3SkiY(z);
    if(o.k==="tree")pines.push({x:x,y:y,z:z,s:0.55+((o.z*7)%10)/30});
    else if(o.k==="gate"){const g=new THREE.Group(); g.position.set(x,y,z); S.add(g);
      const w=0.26*SN3K.x, pm=t3Mat("#ffffff"), fm=new THREE.MeshStandardMaterial({color:o.c,side:THREE.DoubleSide,roughness:0.5,emissive:o.c,emissiveIntensity:0.2});
      [-1,1].forEach(function(d){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.9,8),pm); p.position.set(d*w,0.95,0); p.castShadow=true; g.add(p);
        const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.75,0.6),fm); fl.position.set(d*(w-0.38),1.55,0); g.add(fl)});
      const ban=new THREE.Mesh(new THREE.PlaneGeometry(w*2,0.32),new THREE.MeshBasicMaterial({color:o.c,transparent:true,opacity:0.35,side:THREE.DoubleSide})); ban.rotation.x=-Math.PI/2+Math.atan(SN3K.dy); ban.position.y=0.05; g.add(ban);
      SN3.gates.push({o:o,g:g})}
    else if(o.k==="kick"){const h=1.0, len=3.2, sh=new THREE.Shape(); sh.moveTo(0,0); sh.quadraticCurveTo(len*0.7,0.05,len,h); sh.lineTo(len,0); sh.closePath();
      const gg=new THREE.ExtrudeGeometry(sh,{depth:0.3*SN3K.x*2,bevelEnabled:false}); gg.translate(0,0,-0.3*SN3K.x);
      const m=new THREE.Mesh(gg,t3Mat("#e8f6ff",{roughness:0.5})); m.rotation.y=-Math.PI/2; m.rotation.x=0; m.position.set(x,y,z-len); m.castShadow=true; S.add(m);
      const lip=new THREE.Mesh(new THREE.BoxGeometry(0.6*SN3K.x,0.06,0.12),t3Mat("#ffe066")); lip.position.set(x,y+h,z); S.add(lip)}
  });
  for(let i=0;i<120;i++){const d=R()<0.5?-1:1, z=-10+R()*(L+20); pines.push({x:d*(12+R()*24),y:sn3SkiY(z),z:z,s:0.9+R()*0.9})}
  sn3Pines(S,pines);
  /* finish */
  const fz=M.len*SN3K.z, fy=sn3SkiY(fz);
  [-1,1].forEach(function(d){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.24,5,10),t3Mat("#b06bd8")); p.position.set(d*7,fy+2.5,fz); S.add(p)});
  const bn=t3Label("FINISH","#2a1340"); bn.position.set(0,fy+5,fz); bn.scale.set(8,1.4,1); S.add(bn);
  t3Cabin(S,T3.L,{x:-12,z:fz+10,w:10,h:4.2,d:7,a:Math.PI,porch:true,sign:"LODGE"});
  /* skis and poles for the hero */
  SN3.skis=new THREE.Group(); S.add(SN3.skis);
  [-1,1].forEach(function(d){const k=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.04,1.6),t3Mat("#ff4f7a",{roughness:0.3})); k.position.set(d*0.13,0.02,0.1); SN3.skis.add(k);
    const tip=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.04,0.2),t3Mat("#ff4f7a")); tip.position.set(d*0.13,0.07,0.95); tip.rotation.x=-0.5; SN3.skis.add(tip)});
  SN3.crySpots=[0.28,0.52,0.76].map(function(k,i){const z=fz*k, x=[-3.5,3.8,-1.5][i]; return {x:x,y:sn3SkiY(z)+1.4,z:z}});
}
function sn3Enter(){
  if(!sn3Ok())return false;
  try{
    sn3Build();
    SN3.last=performance.now(); SN3.tt=0; SN3.idle=0; SN3.autoT=0; SN3.face=0; SN3.camX=0; SN3.camZ=0; SN3.camY=0;
    SN3.rig=null; SN3.pet=null; SN3.on=true; SN3.P={x:0,y:0,z:0,face:0}; SN3.pv={x:0,z:0};
    ROS.lead=0; ROS.tg=null; if(ROS.g)ROS.g.pos=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} SN3.on=false; return false}
}
function sn3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!SN3.rig||SN3.rig.id!==id)){if(SN3.rig&&SN3.rig.root.parent)SN3.rig.root.parent.remove(SN3.rig.root); SN3.rig=h3Make(id); SN3.scene.add(SN3.rig.root)}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!SN3.pet||SN3.pet.kind!==pk){if(SN3.pet&&SN3.pet.root&&SN3.pet.root.parent)SN3.pet.root.parent.remove(SN3.pet.root); SN3.pet=p3Make(pk); if(SN3.pet.root)SN3.scene.add(SN3.pet.root)}}
}
/* where the hero is, from the old game's numbers */
function sn3Hero(){
  const sp=SN3.sport, P=SN3.P;
  if(sp==="skate"){const q=sn3Rink(M.ang), q2=sn3Rink(M.ang+0.02);
    P.x=q.x; P.z=q.z; P.y=M.ph==="air"?M.air*1.5:0;
    const fv=Math.atan2(q2.x-q.x,q2.z-q.z);
    P.face=(M.ph==="spin"||M.ph==="air")?fv+M.spin:(M.ph==="bow"?Math.PI:fv);
    P.spd=(M.ph==="glide"||M.ph==="ring"||M.ph==="spinwait")?2.2:0; P.ground=M.ph!=="air"}
  else if(sp==="blade"){P.z=M.x*SN3B; P.x=0; P.y=Math.max(0,-M.y*SN3B); P.face=0; P.spd=M.v*0.55; P.ground=!M.air}
  else {P.z=M.z*SN3K.z; P.x=-M.px*SN3K.x; P.y=sn3SkiY(P.z)+M.air*2.4; P.face=-M.vx*6; P.spd=0; P.ground=M.airT<=0}
  return P;
}
/* ---------- every frame ---------- */
function sn3Update(){
  const now=performance.now(); let dt=(now-SN3.last)/1000; SN3.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); SN3.tt+=dt; SN3.dt=dt;
  const tt=SN3.tt, P=sn3Hero();
  SN3.anim.forEach(function(f){try{f(tt,dt)}catch(e){}});
  for(let i=0;i<SN3.bl.length;i++){if(SN3.bl[i]<=0)continue; SN3.bl[i]-=dt; SN3.bv[i*3+1]-=6*dt; SN3.bp[i*3]+=SN3.bv[i*3]*dt; SN3.bp[i*3+1]+=SN3.bv[i*3+1]*dt; SN3.bp[i*3+2]+=SN3.bv[i*3+2]*dt; if(SN3.bl[i]<=0)SN3.bp[i*3+1]=-999}
  SN3.pts.geometry.attributes.position.needsUpdate=true; SN3.pts.geometry.attributes.color.needsUpdate=true;
  /* snow falls around the hero */
  const fp=SN3.fp; for(let i=0;i<fp.length/3;i++){fp[i*3+1]-=dt*(1.2+(i%5)*0.25); fp[i*3]+=Math.sin(tt+i)*dt*0.3; if(fp[i*3+1]<P.y-2)fp[i*3+1]=P.y+14}
  SN3.flakes.position.set(P.x,0,P.z+8); SN3.flakes.geometry.attributes.position.needsUpdate=true;
  /* crystals */
  SN3.cry.forEach(function(c){
    if(c.got){c.s.scale.multiplyScalar(Math.max(0,1-dt*6)); c.s.position.y+=dt*3; return}
    c.s.position.y=c.p.y+Math.sin(tt*2+c.ph)*0.2; c.s.material.rotation=tt*0.8;
    if(Math.hypot(P.x-c.p.x,(P.y+0.9)-c.s.position.y,P.z-c.p.z)<(SN3.sport==="skate"?1.7:1.6)){c.got=true; SN3.cgot++; sfx("win");
      sn3Burst(c.p.x,c.s.position.y,c.p.z,30,["#ffffff","#9fe6ff","#ffd23f"]); say("SNOW CRYSTAL  "+SN3.cgot+" / 3");
      if(SN3.cgot===3)rsSay("You grabbed all 3 snow crystals! That's an extra star!","star")}
  });
  if(SN3.sport==="skate"){
    if(M.ph==="glide"||M.ph==="ring"||M.ph==="spinwait"){const i=SN3.trailI%SN3.trailN; SN3.trail[i*3]=P.x; SN3.trail[i*3+1]=0.06; SN3.trail[i*3+2]=P.z; SN3.trailI++;
      if(SN3.trailI<SN3.trailN)for(let k=SN3.trailI;k<SN3.trailN;k++){SN3.trail[k*3]=P.x;SN3.trail[k*3+1]=0.06;SN3.trail[k*3+2]=P.z}
      SN3.trailL.geometry.attributes.position.needsUpdate=true}
    if(M.ph==="air"&&M.pt===45)sn3Burst(P.x,0.2,P.z,16,["#ffffff","#e8fbff"]);
    if(M.g===3&&SN3.lastG!==M.ei){SN3.lastG=M.ei; sn3Burst(P.x,1.4,P.z,26,["#ffd23f","#ffffff","#7fd8ff"])}
  } else if(SN3.sport==="blade"){
    if(M.grind&&Math.random()<0.7)sn3Burst(P.x+(Math.random()-0.5)*0.2,P.y,P.z,1,["#ffd23f","#ffffff","#ffb347"]);
  } else {
    if(M.airT<=0&&(snowL()||snowR())&&Math.random()<0.6)sn3Burst(P.x,P.y+0.1,P.z-0.3,1,["#ffffff"]);
    SN3.gates.forEach(function(g){if(g.o.done&&!g.flash){g.flash=1; sn3Burst(g.g.position.x,g.g.position.y+1,g.g.position.z,14,[g.o.c,"#ffffff"])}});
  }
  /* Rossy pipes up if nothing is pressed for a while */
  const any=snowL()||snowR()||snowA()||snowB();
  if(any)SN3.idle=0; else SN3.idle+=dt;
  if(!M.done&&SN3.idle>9&&tt-SN3.autoT>14){SN3.autoT=tt; sn3Help(true)}
  if(ROS.lead>0)ROS.lead=Math.max(0,ROS.lead-dt);
}
function sn3Help(auto){
  const sp=SN3.sport;
  if(sp==="skate")rsSay(M.ph==="spin"||M.ph==="spinwait"?"Hold the SPIN button, then let go when the line is in the gold!":"Tap JUMP when the shrinking ring is gold. Grab the snow crystals as you skate!","star");
  else if(sp==="blade")rsSay("Tap JUMP to hop onto a rail and slide! Tap TRICK in the air for a spin. Grab the snow crystals up high!","star");
  else rsSay("Steer with the arrows and go between the two flags of each gate. Tap TRICK when you fly off a jump!","flag");
}
/* ---------- drawing ---------- */
function sn3Render(){
  const cam=T3.cam, P=sn3Hero(), dt=SN3.dt||0.016, tt=SN3.tt||0, sp=SN3.sport;
  sn3Rigs();
  if(cam.fov!==60){cam.fov=60;cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=T3_THEME[5].exp||0.85;
  if(sp==="skate"){
    SN3.camX+=(P.x*0.6-SN3.camX)*Math.min(1,dt*2); SN3.camZ+=(P.z*0.5-SN3.camZ)*Math.min(1,dt*2);
    cam.position.set(SN3.camX,4.4,-3.2+SN3.camZ*0.4); cam.lookAt(SN3.camX*1.1,0.7,P.z+1.5);
    SN3.spot.position.set(P.x,12,P.z-2); SN3.spot.target.position.set(P.x,0,P.z);
    SN3.sun.position.set(-10,30,-12); SN3.sun.target.position.set(0,0,6);
  } else if(sp==="blade"){
    SN3.camZ+=(P.z-SN3.camZ)*Math.min(1,dt*6); SN3.camY+=(P.y-SN3.camY)*Math.min(1,dt*3);
    cam.position.set(1.7,2.5+SN3.camY*0.7,SN3.camZ-4.6); cam.lookAt(0.0,1.0+SN3.camY*0.8,SN3.camZ+5);
    SN3.sun.position.set(-12,30,P.z-10); SN3.sun.target.position.set(0,0,P.z+6);
  } else {
    SN3.camX+=(P.x-SN3.camX)*Math.min(1,dt*7); SN3.camZ=P.z; const gy=sn3SkiY(P.z);
    SN3.camY+=((P.y-gy)*0.8-SN3.camY)*Math.min(1,dt*7);
    cam.position.set(SN3.camX,gy+2.7+SN3.camY,P.z-4.4); cam.lookAt(SN3.camX,gy+0.4+SN3.camY,P.z+6);
    SN3.sun.position.set(P.x-12,gy+30,P.z-10); SN3.sun.target.position.set(P.x,gy,P.z+6);
  }
  const rig=SN3.rig;
  if(rig&&rig.ready){
    ac3Still(rig);
    const gliding=(sp==="skate"&&(M.ph==="glide"||M.ph==="ring"||M.ph==="spinwait"))||(sp==="blade"&&!M.air&&!M.grind);
    h3Step(rig,dt,{x:P.x,y:P.y,z:P.z,face:P.face,spd:0,ground:true,squash:sp==="ski"&&M.airT<=0?0.05:0});
    /* a skater's push: sway side to side and dip a little with each stride */
    if(sp==="skate"&&(M.ph==="spin"||M.ph==="air"))rig.root.rotation.y=P.face;
    if(sp==="blade"&&M.trT>0)rig.root.rotation.y=(24-M.trT)/24*Math.PI*2;
    if(gliding){rig.body.rotation.z=Math.sin(tt*3.2)*0.14; rig.body.position.y=-Math.abs(Math.sin(tt*3.2))*0.05} else {rig.body.rotation.z=0; rig.body.position.y=0}
    /* lean into the turns, flip on tricks, wobble on a fall */
    if(sp==="ski"){rig.body.rotation.z=(snowR()?-0.22:0)+(snowL()?0.22:0); rig.body.rotation.x=M.trT>0&&M.tr&&/FLIP/.test(M.tr)?(26-M.trT)/26*Math.PI*2:0.12;
      if(M.trT>0&&M.tr&&!/FLIP/.test(M.tr))rig.root.rotation.y=P.face+(26-M.trT)/26*Math.PI*2}
    if(sp==="skate"&&M.fall>0)rig.body.rotation.z=Math.sin(M.fall*0.5)*0.3;
    if(sp==="blade"&&M.bail>0)rig.body.rotation.z=Math.sin(M.bail*0.4)*0.35;
  } else if(rig&&rig.root)rig.root.position.set(P.x,P.y,P.z);
  if(sp==="ski"&&SN3.skis){SN3.skis.position.set(P.x,P.y,P.z); SN3.skis.rotation.y=P.face; SN3.skis.rotation.x=-Math.atan(SN3K.dy)}
  /* the pet keeps up beside you */
  if(SN3.pet&&SN3.pet.root){
    let px,pz,py=0,pf=P.face;
    if(sp==="skate"){const q=sn3Rink(M.ang-0.45); px=q.x; pz=q.z; const q2=sn3Rink(M.ang-0.43); pf=Math.atan2(q2.x-q.x,q2.z-q.z)}
    else if(sp==="blade"){px=1.6; pz=P.z-1.4; pf=0}
    else {px=P.x+1.6; pz=P.z-1.2; py=sn3SkiY(pz); pf=0}
    p3Step(SN3.pet,dt,{x:px,y:py,z:pz,face:pf,spd:sp==="skate"&&M.ph==="spin"?0:3,air:0})}
  try{rsBuild(); rsPlace(dt)}catch(e){}
  T3.r.render(SN3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function sn3Screen(x,y,z){
  if(!SN3.V)SN3.V=new THREE.Vector3();
  const v=SN3.V.set(x,y,z).project(T3.cam); if(v.z>1)return null;
  return {x:(v.x+1)/2*W,y:(1-v.y)/2*H};
}
function sn3Hud(){
  const sp=SN3.sport, P=SN3.P;
  if(sp==="skate"){
    const hs=sn3Screen(P.x,P.y+2.2,P.z)||{x:W/2,y:200};
    if(M.ph==="ring"){ctx.save(); ctx.lineWidth=6;
      ctx.strokeStyle="rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(hs.x,hs.y,28,0,7); ctx.stroke();
      ctx.strokeStyle=Math.abs(M.r-28)<7?GOLD:CYAN; ctx.beginPath(); ctx.arc(hs.x,hs.y,Math.max(2,M.r),0,7); ctx.stroke(); ctx.restore();
      label("JUMP!",hs.x,hs.y-46,20,GOLD)}
    if(M.ph==="spinwait")label("HOLD SPIN, LET GO IN GOLD",hs.x,hs.y-20,18,CYAN);
    if(M.ph==="spin"){const bx=W/2-150, bw=300;
      panel(bx-12,150,bw+24,46,22);
      ctx.save(); ctx.fillStyle="rgba(255,255,255,.18)"; rr(bx,166,bw,14,7); ctx.fill();
      ctx.fillStyle="rgba(255,201,92,.75)"; rr(bx+bw*0.72/1.15,166,bw*0.16/1.15,14,7); ctx.fill();
      ctx.fillStyle="#fff"; rr(bx+bw*Math.min(1,M.hold/1.15)-3,160,6,26,3); ctx.fill(); ctx.restore();
      label("LET GO IN THE GOLD!",W/2,222,15,GOLD)}
    panel(18,18,230,64,24);
    label("FREE SKATE",34,44,13,"#d8f4ff","left"); label(M.total.toFixed(2),34,72,24,"#fff","left"); label("GOAL "+M.target,236,72,12,"#ffd9f2","right");
    const e=M.els[M.ei];
    if(e&&M.ph!=="bow"){panel(W/2-170,92,340,40,20); label("ELEMENT "+(M.ei+1)+"/8  ·  "+e.n,W/2,118,14,"#fff")}
    if(M.ph==="bow"){panel(W/2-250,150,500,150,28); label("JUDGES' SCORES",W/2,186,18,"#ffd9f2");
      const avg=M.grades.reduce(function(a,b){return a+b},0)/Math.max(1,M.grades.length);
      for(let j=0;j<5;j++){const v=Math.min(10,6.5+avg*1.05+((j*37)%7-3)*0.12);
        ctx.save(); ctx.fillStyle="rgba(10,4,30,.7)"; rr(W/2-220+j*90,204,76,56,12); ctx.fill(); ctx.restore();
        label(v.toFixed(1),W/2-182+j*90,242,22,j===2?GOLD:"#fff")}
      label("TOTAL  "+M.total.toFixed(2),W/2,288,20,GOLD)}
    button(SNOW_BTN.a,M.ph==="spin"||M.ph==="spinwait"?"SPIN":"JUMP",MAG,(M.ph==="ring"||M.ph==="spinwait"||M.ph==="spin")?1:.55);
  } else if(sp==="blade"){
    panel(18,18,250,64,24);
    label("STREET SESSION",34,44,13,"#d8f4ff","left"); label(String(M.score),34,72,24,"#fff","left"); label("GOAL "+M.target,256,72,12,"#ffd9f2","right");
    if(M.chain>0){panel(W/2-120,92,240,40,20); label("CHAIN x"+M.mult+"  ·  "+M.chainPts,W/2,118,15,M.mult>=4?MAG:GOLD)}
    if(M.grind){const hs=sn3Screen(P.x,P.y+2.3,P.z); if(hs)label(M.gname+" GRIND",hs.x,hs.y,16,GOLD)}
    bar(W/2-160,64,320,7,Math.min(1,M.x/M.len),CYAN);
    button(SNOW_BTN.left,"SLOW",VIOLET,M.touch.l?1:.7); button(SNOW_BTN.right,"FAST",VIOLET,M.touch.r?1:.7);
    button(SNOW_BTN.a,"JUMP",MAG,.9); button(SNOW_BTN.b,"TRICK",GOLD,M.air||M.grind?1:.5);
  } else {
    panel(18,18,250,64,24);
    label("SLALOM",34,44,13,"#d8f4ff","left"); label((M.time/60).toFixed(2)+"s",34,72,24,"#fff","left"); label("MISSED "+M.miss,256,72,12,M.miss?"#ffb36a":"#ffd9f2","right");
    bar(W/2-160,64,320,7,Math.min(1,M.z/M.len),CYAN);
    label(Math.round(M.v*6)+" KM/H",W-130,120,16,"#fff");
    /* show the next gate's side */
    const ng=M.obj.find(function(o){return o.k==="gate"&&!o.done});
    if(ng){const s=sn3Screen(-ng.x*SN3K.x,sn3SkiY(ng.z*SN3K.z)+2.3,ng.z*SN3K.z); if(s&&s.y>90){ctx.save(); ctx.globalAlpha=.85; ctx.fillStyle=ng.c; ctx.beginPath(); ctx.moveTo(s.x,s.y+18); ctx.lineTo(s.x-11,s.y); ctx.lineTo(s.x+11,s.y); ctx.closePath(); ctx.fill(); ctx.restore()}}
    button(SNOW_BTN.left,"◀",VIOLET,M.touch.l?1:.7); button(SNOW_BTN.right,"▶",VIOLET,M.touch.r?1:.7);
    button(SNOW_BTN.a,"TRICK",MAG,M.airT>0?1:.5);
  }
  /* crystals */
  panel(W-176,84,150,40,20);
  for(let i=0;i<3;i++){ctx.save(); ctx.globalAlpha=i<SN3.cgot?1:0.3; star(W-148+i*32,104,10,"#bfe8ff"); ctx.restore()}
  label(String(SN3.cgot),W-46,110,14,"#d8f4ff","left");
  const b=ROS.btn; rsFace(b.x,b.y,b.r);
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
  label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2");
  tokenWheel();
  hint(sp==="skate"?"SPACE  JUMP ON THE RING  ·  HOLD TO SPIN":sp==="blade"?"SPACE JUMP  ·  E TRICK  ·  ← → SLOW / FAST":"← → CARVE THROUGH THE GATES  ·  SPACE TRICK ON JUMPS");
}
/* ---------- plug into the old snow sports ---------- */
(function(){
  const Q=MODE_snow, oInit=Q.init, oUpd=Q.update, oDraw=Q.draw, oTap=Q.tap, oPress=Q.press;
  (ROS.hosts=ROS.hosts||[]).push({stage:true,sd:2.2,fw:-0.8,get snap(){return SN3.sport!=="skate"},
    get pin(){const P=SN3.P; if(SN3.sport==="blade")return {x:-2.1,y:P.y+0.6,z:P.z+3.2}; if(SN3.sport==="ski")return {x:P.x-3.2,y:sn3SkiY(P.z+7)+2.4,z:P.z+7}; return {x:P.x*0.25-3.6,y:1.0,z:9.8}},on:function(){return SN3.on&&scene==="play"},get scene(){return SN3.scene},
    get P(){const P=SN3.P; return {x:P.x,y:SN3.sport==="ski"?P.y:Math.max(0,P.y),z:P.z,face:SN3.sport==="skate"?P.face:0}},get tt(){return SN3.tt},get dt(){return SN3.dt||0.016},
    ground:function(x,z){return SN3.sport==="ski"?sn3SkiY(z):0}});
  const prevTop=ROS.cardTop; ROS.cardTop=function(){return SN3.on||(prevTop?prevTop():false)};
  Q.init=function(){ oInit.apply(this,arguments); SN3.on=false; SN3.want=true };
  Q.update=function(){ if(SN3.want&&!SN3.on){SN3.want=false; sn3Enter()} oUpd.apply(this,arguments); if(SN3.on)sn3Update() };
  Q.draw=function(){ if(!SN3.on)return oDraw.apply(this,arguments);
    try{sn3Render()}catch(e){try{console.error(e)}catch(_){} SN3.on=false; return oDraw.apply(this,arguments)}
    sn3Hud() };
  Q.tap=function(p,ph,id){ if(SN3.on&&ph==="down"){if(tokenTap(p))return; if(Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){sn3Help(false);return}} return oTap.apply(this,arguments) };
  Q.press=function(c){ if(SN3.on&&c==="KeyH"){sn3Help(false);return} return oPress.apply(this,arguments) };
  /* all three crystals add a star to a win */
  const _fs=finishStage; finishStage=function(win,stars){
    const was=SN3.on; SN3.on=false;
    if(was&&win&&SN3.cgot>=3){const a=Array.prototype.slice.call(arguments); a[1]=Math.min(3,(stars||1)+1); if(a[2])a[2]+="  ·  3 snow crystals"; return _fs.apply(this,a)}
    return _fs.apply(this,arguments)};
})();
