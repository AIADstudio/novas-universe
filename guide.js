/* ===========================================================
   NOVA'S UNIVERSE — Fairy Rossy, the guardian angel who flies
   beside the hero, says what to do next, and leads the way.
   Also: rainbow stars to find in every town.
   =========================================================== */
"use strict";
const ROSF={full:"fba53f77-4164-48c9-919c-42c92991cbba",wings:"3c0fda22-57e2-4188-a845-cf15e45db88a",face:"53fe5e46-9b83-4b44-b5de-5a6345683a7d"};
const ROS={card:null,key:"",lastGoalT:0,lead:0,leadT:null,quiet:0,btn:{x:62,y:198,r:34},n:10,
  stars:[0,0,0,0,0,0,0],trail:false,seenMap:false,input:0,tipAgain:0,tip:"",voice:null};
try{const s=JSON.parse(localStorage.getItem("novaRossy")||"{}"); if(s.stars)ROS.stars=s.stars; ROS.trail=!!s.trail}catch(e){}
function rsSave(){try{localStorage.setItem("novaRossy",JSON.stringify({stars:ROS.stars,trail:ROS.trail}))}catch(e){}}
cimg(ROSF.face); cimg(ROSF.wings); cimg(ROSF.full);
/* her main look is "rossy"; every other hair + outfit has its own 3D model, "rossy" + hair + outfit */
if(typeof H3_IDS!=="undefined"){
  if(H3_IDS.indexOf("rossy")<0)H3_IDS.push("rossy");
  Object.keys(window.H3_FILES||{}).forEach(function(k){if(/^rossy\d\d$/.test(k)&&H3_IDS.indexOf(k)<0)H3_IDS.push(k)});
}

/* ---------------- her voice ---------------- */
function rsVoice(){
  if(ROS.voice||!window.speechSynthesis)return ROS.voice;
  const vs=speechSynthesis.getVoices().filter(function(v){return /^en/i.test(v.lang)});
  const like=["Samantha","Karen","Tessa","Moira","Victoria","Google US English","Zira","Female","Serena","Allison","Ava"];
  for(let i=0;i<like.length&&!ROS.voice;i++)ROS.voice=vs.find(function(v){return v.name.indexOf(like[i])>=0})||null;
  if(!ROS.voice&&vs.length)ROS.voice=vs[0];
  return ROS.voice;
}
function rsSpeak(s){
  try{ if(!soundOn||!window.speechSynthesis)return; speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(s); const v=rsVoice(); if(v)u.voice=v;
    u.rate=0.96; u.pitch=1.12; u.volume=1; speechSynthesis.speak(u) }catch(e){}
}
/* say something: her face, big words, a little picture, and out loud */
function rsSay(text,icon,quiet){
  const words=text.split(" ").length;
  ROS.card={text:text,icon:icon||"",t:0,dur:scene==="play"?Math.min(5.5,Math.max(3.5,words*0.3+1.5)):Math.max(5,words*0.45+2),scene:scene};
  if(!quiet)rsSpeak(text.replace(/!/g,"! "));
}
function rsFace(x,y,r){
  const im=cimg(ROSF.face), L=ROS.look&&(ROS.look.h||ROS.look.o)?rsLookImg(ROS.look.h,ROS.look.o):null;
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r+3,0,7); ctx.fillStyle="#ff6fb5"; ctx.fill();
  ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fillStyle="#ffd6ec"; ctx.fill(); ctx.clip();
  if(L)ctx.drawImage(L.im,L.x+191-58,L.y+104-58,116,116,x-r,y-r,r*2,r*2);
  else if(im)ctx.drawImage(im,x-r,y-r,r*2,r*2);
  ctx.restore();
}
function rsIcon(k,x,y){
  ctx.save();
  if(k==="pal"){ctx.fillStyle="#ff4fa3";heartPath(x,y,18);ctx.fill()}
  else if(k==="item"){circ(x,y,15,GOLD);circ(x,y,7,"#fff")}
  else if(k==="sq")drawSq({hue:0},x,y,0.9);
  else if(k==="star")rsStar2D(x,y,17,t*0.03);
  else if(k==="gate"){star(x,y,18,GOLD)}
  else if(k==="flag"){ctx.fillStyle=GOLD;ctx.fillRect(x-10,y-18,4,36);ctx.fillStyle="#ff5aa8";ctx.beginPath();ctx.moveTo(x-6,y-18);ctx.lineTo(x+16,y-10);ctx.lineTo(x-6,y-2);ctx.fill()}
  else if(k==="bow"){ctx.strokeStyle="#ffd23f";ctx.lineWidth=4;ctx.beginPath();ctx.arc(x+6,y,16,Math.PI*0.6,Math.PI*1.4);ctx.stroke();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x+14,y);ctx.stroke()}
  else if(k==="car"){ctx.fillStyle="#ff5aa8";rr(x-18,y-6,36,14,6);ctx.fill();circ(x-10,y+9,5,"#333");circ(x+10,y+9,5,"#333")}
  else if(k==="gem"){ctx.fillStyle="#9ff0ff";ctx.beginPath();ctx.moveTo(x,y-16);ctx.lineTo(x+13,y);ctx.lineTo(x,y+16);ctx.lineTo(x-13,y);ctx.fill()}
  ctx.restore();
}
function rsStar2D(x,y,r,rot){
  const cols=RAINBOW; ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0);
  const g=ctx.createLinearGradient(-r,-r,r,r); cols.forEach(function(c,i){g.addColorStop(i/(cols.length-1),c)});
  ctx.fillStyle=g; ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5, rr2=i%2?r*0.45:r; ctx.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}
  ctx.closePath(); ctx.fill(); ctx.strokeStyle="#fff"; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
}
function rsCardDraw(){
  const c=ROS.card; if(!c)return;
  c.t+=1/60; if(c.t>c.dur||c.scene!==scene){ROS.card=null;return}
  if(scene==="town"&&typeof Z!=="undefined"&&Z.talk)return;
  if(POP&&POP.length)return;
  const a=Math.min(1,c.t*4,(c.dur-c.t)*2.5);
  const w=Math.min(620,W-260), h=96, x=W/2-w/2;
  const y=scene==="town"?H-h-14:(scene==="play"?(ROS.cardTop&&ROS.cardTop()?8:150):(scene==="closet"?16:H-h-14));
  ctx.save(); ctx.globalAlpha=Math.max(0,a);
  ctx.fillStyle="rgba(46,12,72,.9)"; rr(x,y,w,h,26); ctx.fill();
  ctx.strokeStyle="#ff8fd0"; ctx.lineWidth=3; rr(x,y,w,h,26); ctx.stroke();
  rsFace(x+50,y+h/2,36);
  label("FAIRY ROSSY",x+98,y+26,12,GOLD,"left");
  const lines=wrapText(c.text,w-(c.icon?190:130),"800 18px ui-rounded,Avenir,sans-serif");
  lines.slice(0,3).forEach(function(l,i){label(l,x+98,y+50+i*22-(lines.length>2?8:0),18,"#fff","left")});
  if(c.icon){circ(x+w-46,y+h/2,30,"rgba(255,255,255,.16)");rsIcon(c.icon,x+w-46,y+h/2)}
  ctx.restore();
}
const _rsPop=popDraw;
popDraw=function(){_rsPop(); try{rsCardDraw(); rsMapHint()}catch(e){}};

/* any tap or key counts as playing */
addEventListener("pointerdown",function(){ROS.input=performance.now()},true);
addEventListener("keydown",function(){ROS.input=performance.now()},true);

/* ---------------- what to do next, in words a 6-year-old hears ---------------- */
function rsGoal(){
  const w=world, T=TOWNS[w], q=TST.q[w], hero=CHARS[who].name;
  if(q===0)return {k:"q0",icon:"pal",text:(TST.seen["r"+w]?"":"Hi "+hero+"! It's me, Fairy Rossy. ")+"Let's go say hi to "+T.pal+"! Follow my sparkles."};
  if(q===1)return {k:"q1",icon:"item",text:T.pal+" lost the "+T.itemName+"! It's up high. Follow my sparkles and jump to grab it."};
  if(q===2)return {k:"q2",icon:"pal",text:"You got it! Now take the "+T.itemName+" back to "+T.pal+"."};
  const n=5-sqCount(w);
  if(n>0)return {k:"sq"+n,icon:"sq",text:n===5?"Now find the 5 hidden squishies! Tap my picture and I'll show you where.":"Squishy hunt! "+n+" more to find. I'll show you the way."};
  if(!TST.done[w][2])return {k:"gate",icon:"gate",text:"Wonderful! Now go to the big star gate and play the games."};
  const s=ROS.n-rsCount(w);
  if(s>0)return {k:"star"+s,icon:"star",text:"Can you find my rainbow stars? "+s+" more are hiding here."};
  return {k:"all",icon:"gate",text:"You did everything here! Let's visit another world."};
}
function rsTarget(){
  const L=T3.L, P=T3.P, q=TST.q[world];
  if(q===0||q===2)return {x:L.pal.x,y:0,z:L.pal.z};
  if(q===1)return {x:L.item.x,y:L.item.y-0.8,z:L.item.z};
  function near(list,got){let b=null,bd=1e9; list.forEach(function(s,i){if(got(i))return; const d=Math.hypot(s.x-P.x,s.z-P.z); if(d<bd){bd=d;b=s}}); return b}
  const sq=near(L.sq,function(i){return TST.sq[world]&(1<<i)});
  if(sq)return {x:sq.x,y:Math.max(0,sq.y-0.8),z:sq.z};
  if(!TST.done[world][2])return {x:L.gate.x,y:0,z:L.gate.z};
  const st=ROS.L?near(ROS.L,function(i){return ROS.stars[world]&(1<<i)}):null;
  if(st)return {x:st.x,y:Math.max(0,st.y-0.8),z:st.z};
  return {x:L.gate.x,y:0,z:L.gate.z};
}
function rsCount(w){let n=0;for(let i=0;i<ROS.n;i++)if(ROS.stars[w]&(1<<i))n++;return n}

/* ---------------- Rossy in 3D: her model, wings, halo, sparkle trail ---------------- */
function rsWings(rig){
  const im=cimg(ROSF.wings);
  if(rig.gone)return;
  if(!im){setTimeout(function(){if(rig.model)rsWings(rig)},400);return}
  const hw=im.width/2, wh=im.height, wy=1.25, ww=wy*hw/wh;
  rig.wings=new THREE.Group(); rig.body.add(rig.wings);
  [-1,1].forEach(function(side){
    const c=document.createElement("canvas"); c.width=Math.round(hw); c.height=wh;
    c.getContext("2d").drawImage(im,side>0?hw:0,0,hw,wh,0,0,hw,wh);
    const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0.93,side:THREE.DoubleSide,depthWrite:false,alphaTest:0.04});
    const geo=new THREE.PlaneGeometry(ww,wy); geo.translate(side*ww/2,wy*0.08,0);
    const pv=new THREE.Group(); pv.add(new THREE.Mesh(geo,mat)); rig.wings.add(pv);
    if(side<0)rig.wingL=pv; else rig.wingR=pv;
  });
}
/* where she is flying right now: a town, or a 3D star-gate stage that adds itself to ROS.hosts */
function rsHost(){
  const hs=ROS.hosts||[]; for(let i=0;i<hs.length;i++)if(hs[i].on())return hs[i];
  return {scene:T3.scene,P:T3.P,tt:T3.tt,dt:T3.dt||0.016,ground:t3GroundBelow};
}
function rsBuild(){
  const S=rsHost().scene; if(!S)return;
  if(!ROS.g){
    const g=ROS.g={root:new THREE.Group()};
    /* the painted picture of her, until the 3D one has loaded */
    g.cv=document.createElement("canvas"); g.cv.width=200; g.cv.height=330;
    g.tx=new THREE.CanvasTexture(g.cv); g.tx.colorSpace=THREE.SRGBColorSpace;
    g.spr=new THREE.Sprite(new THREE.SpriteMaterial({map:g.tx,transparent:true,depthWrite:false}));
    g.spr.scale.set(1.3,2.15,1); g.spr.center.set(0.5,0); g.root.add(g.spr);
    /* glowing halo */
    g.halo=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.028,8,28),new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:0.95}));
    g.halo.rotation.x=Math.PI/2; g.root.add(g.halo);
    g.glow=new THREE.PointLight(0xff9ad8,1.2,5,2); g.root.add(g.glow);
    /* the sparkle path she lays on the ground */
    const N=36; g.trail=new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.22,0),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.95,depthWrite:false,blending:THREE.AdditiveBlending}),N);
    g.trail.frustumCulled=false; g.trail.count=0; g.N=N;
    for(let i=0;i<N;i++)g.trail.setColorAt(i,new THREE.Color(RAINBOW[i%RAINBOW.length]));
    /* the beam and arrow over where to go */
    g.beam=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,16,20,1,true),new THREE.MeshBasicMaterial({color:0xff9ad8,transparent:true,opacity:0.32,depthWrite:false,side:THREE.DoubleSide}));
    g.arrow=new THREE.Mesh(new THREE.ConeGeometry(0.7,1.3,16),new THREE.MeshBasicMaterial({color:0xffd23f}));
    g.arrow.rotation.x=Math.PI;
    g.pos=null; g.rig=null;
  }
  const g=ROS.g;
  if(g.root.parent!==S)g.pos=null;   /* a new place: start beside the hero, don't fly in from the last one */
  [g.root,g.trail,g.beam,g.arrow].forEach(function(o){if(o.parent!==S){if(o.parent)o.parent.remove(o);S.add(o)}});
  rsDress(g);
}
/* which 3D model goes with the look picked in her closet */
function rsLookId(){
  const L=ROS.look||{h:0,o:0}, id=L.h||L.o?"rossy"+L.h+L.o:"rossy";
  return window.H3_FILES&&H3_FILES[id]?id:"rossy";
}
/* put her in the picked look. Only that one is downloaded; the old one stays on until it is ready, then is let go */
function rsDress(g){
  if(typeof h3Make!=="function"||!window.H3_FILES||!H3_FILES.rossy)return;
  let id=rsLookId(); if(g.bad&&g.bad[id])id="rossy";
  if(g.next&&g.next.id!==id){rsLetGo(g.next); g.next=null}
  if(!g.next&&(!g.rig||g.rig.id!==id)){g.next=h3Make(id); g.next.root.scale.setScalar(1.15)}
  const n=g.next; if(!n)return;
  if(n.failed){(g.bad=g.bad||{})[n.id]=1; delete H3.gl[n.id]; g.next=null; return}
  if(!n.ready)return;
  const had=g.rig; g.next=null; g.rig=n; g.root.add(n.root);
  if(had){rsLetGo(had); if(g.pos&&rsHost().stage!==true&&typeof t3Burst==="function")t3Burst(g.pos.x,g.pos.y+1.1,g.pos.z,30,RAINBOW)}
}
/* free an old look's memory on the phone */
function rsLetGo(r){
  if(r.root.parent)r.root.parent.remove(r.root);
  r.gone=true; r.mix=null;
  if(r.wings)r.wings.traverse(function(o){if(o.isMesh){o.geometry.dispose(); if(o.material.map)o.material.map.dispose(); o.material.dispose()}});
  const p=H3.gl[r.id]; delete H3.gl[r.id];
  if(p)p.then(function(gl){gl.scene.traverse(function(o){if(o.isMesh){o.geometry.dispose(); const m=o.material; if(m){if(m.map)m.map.dispose(); m.dispose()}}})}).catch(function(){});
}
function rsHeroPainted(){
  const g=ROS.g, im=cimg(ROSF.full); if(!im||g.drawn)return;
  const x=g.cv.getContext("2d"); x.clearRect(0,0,200,330);
  const s=Math.min(200/im.width,330/im.height); x.drawImage(im,100-im.width*s/2,330-im.height*s,im.width*s,im.height*s);
  g.tx.needsUpdate=true; g.drawn=true;
}
let ROSV=null;
function rsPlace(dt){
  const g=ROS.g; if(!g)return;
  const HO=rsHost(), P=HO.P, tt=HO.tt, f=P.face, fx=Math.sin(f), fz=Math.cos(f), rx=Math.cos(f), rz=-Math.sin(f);
  const stg=HO!==null&&HO.stage===true, sd=stg?(HO.sd||2.3):1.8, fw=stg?(HO.fw===undefined?1.6:HO.fw):0.6;
  let want={x:P.x-rx*sd+fx*fw, y:P.y+0.95+Math.sin(tt*2.1)*0.16, z:P.z-rz*sd+fz*fw};
  if(stg&&HO.pin){const pn=HO.pin; want={x:pn.x,y:pn.y+Math.sin(tt*2.1)*0.16,z:pn.z}}
  let face=f;
  if(ROS.lead>0&&ROS.tg){
    const dx=ROS.tg.x-P.x, dz=ROS.tg.z-P.z, d=Math.hypot(dx,dz)||1, k=Math.min(d-1.2,6.5);
    if(stg){const k2=Math.max(3.2,Math.min(d,6.5)); want={x:P.x+dx/d*k2-rx*1.7, y:Math.max(P.y,ROS.tg.y)+1.9+Math.sin(tt*3)*0.18, z:P.z+dz/d*k2-rz*1.7}}
    else want={x:P.x+dx/d*k, y:Math.max(P.y,ROS.tg.y)+0.9+Math.sin(tt*3)*0.18, z:P.z+dz/d*k};
    face=Math.atan2(dx,dz);
  }
  if(!g.pos)g.pos={x:want.x,y:want.y,z:want.z,face:face};
  const k=stg&&HO.snap&&ROS.lead<=0?Math.min(1,dt*14):Math.min(1,dt*(ROS.lead>0?2.6:3.4));
  g.pos.x+=(want.x-g.pos.x)*k; g.pos.y+=(want.y-g.pos.y)*k; g.pos.z+=(want.z-g.pos.z)*k;
  let df=face-g.pos.face; df=Math.atan2(Math.sin(df),Math.cos(df)); g.pos.face+=df*Math.min(1,dt*5);
  g.root.position.set(g.pos.x,g.pos.y,g.pos.z);
  const rig=g.rig, ready=rig&&rig.ready;
  /* the painted stand-in is her main look, so another look waits as a glowing halo instead */
  g.spr.visible=!ready&&rsLookId()==="rossy";
  if(!ready){if(g.spr.visible)rsHeroPainted(); g.halo.position.set(0,2.32,0)}
  else{
    if(!rig.wings&&!rig.wingTry){rig.wingTry=1; rsWings(rig)}
    h3Step(rig,dt,{x:0,y:0,z:0,face:g.pos.face,spd:0,ground:true});
    rig.flap+=dt*5;
    if(rig.wings&&rig.back){const f2=0.35+0.45*(0.5+0.5*Math.sin(rig.flap)); rig.wingL.rotation.y=-f2-0.35; rig.wingR.rotation.y=f2+0.35}
    if(!ROSV)ROSV=new THREE.Vector3();
    if(!rig.head)rig.model.traverse(function(o){if(o.isBone&&o.name==="Head")rig.head=o});
    if(rig.head){rig.head.getWorldPosition(ROSV); g.root.worldToLocal(ROSV); g.halo.position.set(ROSV.x,ROSV.y+0.36,ROSV.z)}
    else g.halo.position.set(0,2.4,0);
  }
  g.halo.rotation.z=tt*1.5;
  /* sparkle path from the hero to the place to go */
  const show=ROS.lead>0&&ROS.tg;
  g.beam.visible=g.arrow.visible=!!show;
  if(show){
    const tg=ROS.tg; g.beam.position.set(tg.x,tg.y+8,tg.z); g.arrow.position.set(tg.x,tg.y+3.4+Math.abs(Math.sin(tt*4))*0.5,tg.z); g.arrow.rotation.y=tt*2;
    const dx=tg.x-P.x, dz=tg.z-P.z, d=Math.hypot(dx,dz), n=Math.min(g.N,Math.floor(d/1.1));
    const m=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(), p=new THREE.Vector3();
    for(let i=0;i<n;i++){const u=(i+1)/(n+1), wave=(Math.sin(u*14-tt*8)+1)/2;
      const gx=P.x+dx*u, gz=P.z+dz*u, gy=HO.ground(gx,gz,Math.max(P.y,tg.y)+0.3)+0.35+wave*0.4;
      p.set(gx,gy,gz); q.setFromAxisAngle(new THREE.Vector3(0,1,0),tt*3+i); const sc=0.8+wave*0.9; s.set(sc,sc,sc);
      m.compose(p,q,s); g.trail.setMatrixAt(i,m)}
    g.trail.count=n; g.trail.instanceMatrix.needsUpdate=true;
  } else g.trail.count=0;
}

/* ---------------- rainbow stars to find in every town ---------------- */
function rsStars(w){
  const S=T3.scene, L=T3.L, TH=T3_THEME[w];
  if(ROS.mesh){ROS.mesh.forEach(function(o){if(o.parent)o.parent.remove(o)})}
  ROS.L=[]; ROS.mesh=[];
  let seed=w*977+131; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  const avoid=[TH.spawn,L.gate,L.pal,L.buddy].filter(Boolean);
  for(let tries=0;tries<900&&ROS.L.length<ROS.n;tries++){
    const a=rnd()*Math.PI*2, r=Math.sqrt(0.08+rnd()*0.92)*TH.R*0.86, x=Math.cos(a)*r, z=Math.sin(a)*r;
    if(t3Blocked(x,z,1.1))continue;
    if(avoid.some(function(o){return Math.hypot(o.x-x,o.z-z)<4}))continue;
    if(ROS.L.some(function(o){return Math.hypot(o.x-x,o.z-z)<5.5}))continue;
    if(L.sq.some(function(o){return Math.hypot(o.x-x,o.z-z)<3}))continue;
    ROS.L.push({x:x,z:z,y:ROS.L.length%3===2?2.5:1.0});
  }
  const sh=new THREE.Shape();
  for(let i=0;i<10;i++){const aa=Math.PI/2+i*Math.PI/5, rr2=i%2?0.17:0.4; if(i)sh.lineTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2); else sh.moveTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2)}
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.12,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2}); geo.center();
  ROS.L.forEach(function(s,i){
    const col=new THREE.Color(RAINBOW[i%RAINBOW.length]);
    const st=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.75,roughness:0.35,metalness:0.1}));
    st.position.set(s.x,s.y,s.z); st.castShadow=true;
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,6,8,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide}));
    beam.position.set(s.x,s.y+3,s.z);
    S.add(st); S.add(beam); ROS.mesh.push(st,beam); s.st=st; s.beam=beam;
  });
}
function rsStarStep(dt){
  const P=T3.P, w=world;
  ROS.L.forEach(function(s,i){
    const got=ROS.stars[w]&(1<<i); s.st.visible=s.beam.visible=!got; if(got)return;
    s.st.rotation.y=T3.tt*2+i; s.st.position.y=s.y+Math.sin(T3.tt*2.2+i)*0.12;
    if(Math.hypot(P.x-s.x,P.z-s.z)<1.25&&Math.abs(P.y+0.8-s.y)<1.4){
      ROS.stars[w]|=(1<<i); rsSave(); sfx("pop"); t3Burst(s.x,s.y,s.z,34,RAINBOW.concat(["#ffffff"]));
      const n=rsCount(w);
      if(n<ROS.n){say("Rainbow star!  "+n+" / "+ROS.n); if(n===1)rsSay("You found a rainbow star! There are "+ROS.n+" in every world.","star")}
      else{ ROS.trail=true; rsSave(); sfx("win");
        rsSay("You found all my rainbow stars! Here's a rainbow sparkle trail, just for you!","star");
        for(let k=0;k<6;k++)setTimeout(function(){t3Burst(P.x,P.y+1.5,P.z,30,RAINBOW)},k*180)}
    }
  });
  /* the reward: a rainbow sparkle trail behind the hero */
  if(ROS.trail&&P.spd>2.5&&t%3===0)t3Burst(P.x-Math.sin(P.face)*0.4,P.y+0.5,P.z-Math.cos(P.face)*0.4,2,RAINBOW);
}

/* ---------------- plug into the 3D towns ---------------- */
const _rsGo=goTown3D;
goTown3D=function(w){
  _rsGo(w);
  ROS.key=""; ROS.lead=0; ROS.tg=null; ROS.lastGoalT=performance.now(); ROS.autoT=performance.now(); ROS.card=null;
  if(ROS.g)ROS.g.pos=null;
  rsBuild(); rsStars(w);
};
const _rsUpd=t3Update;
t3Update=function(){
  _rsUpd();
  const dt=T3.dt||0.016, now=performance.now();
  rsStarStep(dt);
  if(ROS.lead>0){ROS.lead-=dt; ROS.tg=rsTarget()}
  if(Z.talk||POP.length)return;
  const g=rsGoal();
  if(g.k!==ROS.key){
    const first=ROS.key==="";
    ROS.key=g.k; ROS.lastGoalT=now; ROS.autoT=now;
    rsSay(g.text,g.icon); ROS.lead=Math.max(ROS.lead,first?7:5); ROS.tg=rsTarget();
    TST.seen["r"+world]=1;
  }
  /* stuck? she shows the way again by herself */
  if(now-ROS.autoT>24000&&T3.idle>5&&ROS.lead<=0){ROS.autoT=now; ROS.lead=6; ROS.tg=rsTarget(); rsSay(["This way! Follow my sparkles.","Over here! Come follow me.","I'll show you! Follow the sparkles."][Math.floor(now/1000)%3],g.icon)}
};
function rsHelp(){
  const g=rsGoal(); ROS.lead=8; ROS.tg=rsTarget(); ROS.autoT=performance.now(); rsSay(g.text,g.icon); sfx("pop");
  if(ROS.g&&ROS.g.pos)t3Burst(ROS.g.pos.x,ROS.g.pos.y+1.4,ROS.g.pos.z,20,["#ff9ad8","#ffffff",GOLD]);
}
const _rsRender=t3Render;
t3Render=function(){ try{rsBuild(); rsPlace(T3.dt||0.016)}catch(e){try{console.warn("rossy",e)}catch(_){}} _rsRender() };
const _rsHud=t3Hud;
t3Hud=function(){
  _rsHud();
  /* rainbow star counter */
  panel(176,18,128,46,23); rsStar2D(204,41,14,t*0.02); label(rsCount(world)+" / "+ROS.n,224,48,21,"#fff","left");
  rsMapStars();
  if(Z.talk)return;
  /* tap Rossy for help */
  const b=ROS.btn, k=ROS.lead>0?1:1+Math.sin(t*0.12)*0.05;
  ctx.save(); ctx.translate(b.x,b.y); ctx.scale(k,k); ctx.translate(-b.x,-b.y);
  if(ROS.lead<=0&&performance.now()-ROS.autoT>14000){ctx.globalAlpha=0.35+0.35*Math.abs(Math.sin(t*0.08));circ(b.x,b.y,b.r+12,"#ff9ad8");ctx.globalAlpha=1}
  rsFace(b.x,b.y,b.r); ctx.restore();
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
  label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2");
};
function rsMapStars(){
  if(!ROS.L)return;
  const P=T3.P, cx=W-76, cy=172, R=56, sc=1.15, a=Math.PI+T3.camYaw, ca=Math.cos(a), sa=Math.sin(a);
  function pos(x,z){const px=-(x-P.x)*sc, pz=(z-P.z)*sc; return [px*ca-pz*sa, px*sa+pz*ca]}
  ctx.save();
  ROS.L.forEach(function(s,i){if(ROS.stars[world]&(1<<i))return; const p=pos(s.x,s.z); if(Math.hypot(p[0],p[1])>R-6)return; rsStar2D(cx+p[0],cy+p[1],5,0)});
  if(ROS.lead>0&&ROS.tg){const p=pos(ROS.tg.x,ROS.tg.z); let d=Math.hypot(p[0],p[1]); if(d>R-8){p[0]*=(R-8)/d;p[1]*=(R-8)/d}
    ctx.strokeStyle="#ffd23f"; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(cx+p[0],cy+p[1],6+Math.abs(Math.sin(t*0.15))*4,0,7); ctx.stroke()}
  ctx.restore();
}
const _rsTap=EXTRA.town.tap;
EXTRA.town.tap=function(p,ph,id){
  if(T3.on&&ph==="down"&&!Z.talk&&!POP.length&&Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){rsHelp();return}
  return _rsTap(p,ph,id);
};
const _rsPress=EXTRA.town.press;
EXTRA.town.press=function(code){ if(T3.on&&code==="KeyH"&&!Z.talk){rsHelp();return} return _rsPress(code) };

/* ---------------- every game at the star gate: she tells you how to play ---------------- */
function rsTip(){
  const ty=WORLDS[world].type;
  if(ty==="platform")return {icon:"flag",text:"Run to the golden flag! Tap JUMP to hop over gaps, and tap it again in the air to go higher. Grab the 5 squishies on the way!"};
  if(ty==="race")return {icon:"car",text:"Race to the finish line! Drive through the rainbow boxes for surprises. Try to come first!"};
  if(ty==="contest"){if(M.kind===1)return {icon:"bow",text:"Tap the balloons to pop them before they float away! Shoot the green lucky clovers for an extra star."};
    return {icon:"bow",text:"Tap a target and your arrow flies to it! Hit them all to win. Shoot the green lucky clovers for an extra star."}}
  if(ty==="quest")return {icon:"gem",text:"Find all the gold star shards in the forest, then go through the portal! Blue gems give you clues."};
  if(ty==="fly")return {icon:"star",text:"Fly as far as you can! Steer up and down and dodge the clouds."};
  if(ty==="snow"){const sp=M.sport||"";
    if(sp==="skate")return {icon:"star",text:"Skate to the music! Tap JUMP on the glowing rings, and hold it to spin."};
    if(sp==="blade")return {icon:"star",text:"Roll along and tap JUMP over things! Land on the rails to slide."};
    return {icon:"flag",text:"Ski through the gates! Steer left and right, and jump for tricks."}}
  if(ty==="brain"){const sb=M.sub||"";
    if(sb==="style")return {icon:"star",text:"Look at the outfit at the top. Tap the clothes that match it, quick!"};
    if(sb==="rhythm")return {icon:"star",text:"Tap the pad when the note reaches the line. Keep the beat!"};
    if(sb==="memory")return {icon:"star",text:"Watch the stars light up, then tap them in the same order."};
    return {icon:"star",text:"Tap the hero that shows up, as fast as you can!"}}
  return {icon:"star",text:"You can do it! Have fun!"};
}
const _rsStart=startStage;
startStage=function(w,s){
  /* a stage left half way must not keep Rossy: she belongs to the one being played */
  if(typeof PL!=="undefined")PL.on=false; if(typeof ARC3!=="undefined")ARC3.on=false; if(typeof DM3!=="undefined")DM3.on=false;
  if(typeof SN3!=="undefined")SN3.on=false; if(typeof FL3!=="undefined")FL3.on=false; if(typeof Q3!=="undefined")Q3.on=false;
  _rsStart(w,s);
  try{const tp=rsTip(); ROS.tip=tp; ROS.tipAt=performance.now(); ROS.tipAgain=0; rsSay(tp.text,tp.icon)}catch(e){}
};
/* playing but not touching anything for a while? she says it again */
setInterval(function(){
  if(scene!=="play"||!ROS.tip||document.hidden)return;
  const now=performance.now();
  if(now-Math.max(ROS.input,ROS.tipAt)>9000&&ROS.tipAgain<2){ROS.tipAt=now; ROS.tipAgain++; rsSay(ROS.tip.text,ROS.tip.icon)}
},1000);

/* ---------------- the starmap: where to start ---------------- */
function rsMapHint(){
  if(scene!=="closet"||ROS.mapSaid)return;
  ROS.mapSaid=true;
  if(!TST.seen.t0)rsSay("Hi! I'm Fairy Rossy, your guardian angel. Tap Squish Village to start your adventure!","");
}

/* ---------------- Rossy's closet: 3 hairstyles, 5 grown-up outfits ---------------- */
const ROS_HAIR=["Long Curls","Long Braid","High Ponytail"];
const ROS_FIT=["Butterfly Gown","Evening Gown","Pink Jacket","Winter Coat","Tracksuit"];
const ROS_ATLAS={id:"85b4d3c9-862f-471d-8a1a-cce736333a90",cw:400,ch:533};   /* one picture: a row per hairstyle, a column per outfit */
ROS.look={h:0,o:0};
try{const s=JSON.parse(localStorage.getItem("novaRossyLook")||"{}"); if(s.h>=0&&s.h<3)ROS.look.h=s.h; if(s.o>=0&&s.o<5)ROS.look.o=s.o}catch(e){}
function rsLookSave(){try{localStorage.setItem("novaRossyLook",JSON.stringify(ROS.look))}catch(e){} cimg(ROS_ATLAS.id);
  if(ROS.g&&ROS.g.bad)ROS.g.bad=null}
if(ROS.look.h||ROS.look.o)cimg(ROS_ATLAS.id);
function rsLookImg(h,o){const im=ROS_ATLAS.id?cimg(ROS_ATLAS.id):null; return im?{im:im,x:o*ROS_ATLAS.cw,y:h*ROS_ATLAS.ch,w:ROS_ATLAS.cw,h:ROS_ATLAS.ch}:null}
function rsLookCover(L,x,y,w,h,fy){ /* draw one look to fill a box, keeping her face in view */
  if(!L.im){L={im:L,x:0,y:0,w:L.width,h:L.height}}
  const s=Math.max(w/L.w,h/L.h), sw=w/s, sh=h/s;
  ctx.drawImage(L.im,L.x+(L.w-sw)/2,L.y+Math.max(0,Math.min(L.h-sh,L.h*(fy||0)-sh*0.2)),sw,sh,x,y,w,h);
}
const RC={back:{x:24,y:20,w:110,h:40}};
function rcHair(i){return {x:470+i*152,y:132,w:140,h:120}}
function rcFit(i){return {x:470+(i%3)*152,y:300+Math.floor(i/3)*110,w:140,h:100}}
const RC_BTN={x:24,y:76,w:206,h:48};
function openRossyCloset(){ROS.from=scene;scene="rossy";sfx("pop");rsSpeak("Pick my hair and my outfit!")}
EXTRA.rossy={
 press:function(code){
  if(code==="Escape"||code==="Backspace"){scene="boutique";return}
  const k=["Digit1","Digit2","Digit3"].indexOf(code); if(k>=0){ROS.look.h=k;rsLookSave();sfx("pop")}
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  if(inRect(p,RC.back)||inRect(p,BACK_BTN)){scene="boutique";sfx("tap");return}
  for(let i=0;i<3;i++)if(inRect(p,rcHair(i))){ROS.look.h=i;rsLookSave();sfx("pop");burst(250,260,18,RAINBOW);return}
  for(let i=0;i<5;i++)if(inRect(p,rcFit(i))){ROS.look.o=i;rsLookSave();sfx("pop");burst(250,260,18,RAINBOW);return}
 },
 update:function(){fxStep()},
 draw:function(){
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#ffd6ef"); g.addColorStop(.6,"#f3a8dc"); g.addColorStop(1,"#b86ad8");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalAlpha=.16; for(let i=0;i<14;i++){ctx.fillStyle=RAINBOW[i%7];ctx.fillRect(i*72,0,36,H)} ctx.restore();
  /* the big mirror with her in it */
  const mx=60,my=70,mw=340,mh=440;
  ctx.save(); ctx.fillStyle="#fff3cf"; rr(mx-10,my-10,mw+20,mh+20,36); ctx.fill();
  ctx.beginPath(); rr(mx,my,mw,mh,28); ctx.clip(); ctx.fillStyle="#f6d3ee"; ctx.fillRect(mx,my,mw,mh);
  const im=rsLookImg(ROS.look.h,ROS.look.o)||cimg(RSF_FULL());
  if(im)rsLookCover(im,mx,my,mw,mh,0);
  ctx.restore();
  ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(mx+40,my+mh-44,mw-80,36,18); ctx.fill(); ctx.restore();
  label(ROS_HAIR[ROS.look.h]+"  ·  "+ROS_FIT[ROS.look.o],mx+mw/2,my+mh-20,13,"#fff");
  panel(456,70,472,460,24,0.9);
  label("ROSSY'S CLOSET",692,104,20,GOLD);
  label("HAIR",470,126,13,"#ffd9f2","left");
  for(let i=0;i<3;i++){const b=rcHair(i), on=ROS.look.h===i, pic=rsLookImg(i,ROS.look.o)||rsLookImg(i,0);
    ctx.save(); ctx.fillStyle=on?"rgba(255,201,92,.35)":"rgba(255,255,255,.12)"; rr(b.x,b.y,b.w,b.h,18); ctx.fill();
    ctx.beginPath(); rr(b.x+6,b.y+6,b.w-12,b.h-30,14); ctx.clip(); if(pic)rsLookCover(pic,b.x+6,b.y+6,b.w-12,b.h-30,0.02); ctx.restore();
    ctx.save(); ctx.strokeStyle=on?GOLD:"rgba(255,255,255,.3)"; ctx.lineWidth=on?4:1.5; rr(b.x,b.y,b.w,b.h,18); ctx.stroke(); ctx.restore();
    label(ROS_HAIR[i],b.x+b.w/2,b.y+b.h-8,12,"#fff")}
  label("OUTFIT",470,294,13,"#ffd9f2","left");
  for(let i=0;i<5;i++){const b=rcFit(i), on=ROS.look.o===i, pic=rsLookImg(ROS.look.h,i)||rsLookImg(0,i);
    ctx.save(); ctx.fillStyle=on?"rgba(255,201,92,.35)":"rgba(255,255,255,.12)"; rr(b.x,b.y,b.w,b.h,18); ctx.fill();
    ctx.beginPath(); rr(b.x+6,b.y+6,b.w-12,b.h-30,14); ctx.clip(); if(pic)rsLookCover(pic,b.x+6,b.y+6,b.w-12,b.h-30,0.35); ctx.restore();
    ctx.save(); ctx.strokeStyle=on?GOLD:"rgba(255,255,255,.3)"; ctx.lineWidth=on?4:1.5; rr(b.x,b.y,b.w,b.h,18); ctx.stroke(); ctx.restore();
    label(ROS_FIT[i],b.x+b.w/2,b.y+b.h-8,12,"#fff")}
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill(); ctx.restore();
  label("<  BACK",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
  fxDraw();
 }
};
function RSF_FULL(){return ROSF.full}
/* she also flies along in the forest maze and beside the kart */
(ROS.hosts=ROS.hosts||[]).push({stage:true,sd:1.7,fw:0.5,on:function(){return scene==="play"&&typeof Q3!=="undefined"&&Q3.on},get scene(){return Q3.scene},get P(){return Q3.P},
  get tt(){return Q3.tt},get dt(){return Q3.dt||0.016},ground:function(){return 0}});
(ROS.hosts=ROS.hosts||[]).push({stage:true,snap:true,on:function(){return scene==="play"&&!!(M&&M.r3&&M.me)},get scene(){return R3.scene},
  get P(){const k=M.me; return {x:k.x,y:k.y,z:k.z,face:k.h}},get pin(){const k=M.me,s=Math.sin(k.h),c=Math.cos(k.h); return {x:k.x+c*3.1+s*3.6,y:k.y+0.7,z:k.z-s*3.1+c*3.6}},
  get tt(){return R3.tt||0},get dt(){return 0.016},ground:function(){return 0}});
/* a door to her closet from the boutique */
const _rsBqDraw=EXTRA.boutique.draw, _rsBqTap=EXTRA.boutique.tap;
EXTRA.boutique.draw=function(){
  _rsBqDraw();
  const b=RC_BTN, k=1+Math.sin(t*0.1)*0.03;
  ctx.save(); ctx.translate(b.x+b.w/2,b.y+b.h/2); ctx.scale(k,k); ctx.translate(-b.x-b.w/2,-b.y-b.h/2);
  ctx.fillStyle="rgba(60,20,90,.9)"; rr(b.x,b.y,b.w,b.h,24); ctx.fill(); ctx.strokeStyle=GOLD; ctx.lineWidth=2.4; rr(b.x,b.y,b.w,b.h,24); ctx.stroke();
  rsFace(b.x+26,b.y+b.h/2,19); ctx.restore();
  label("ROSSY'S CLOSET",b.x+128,b.y+30,13,"#fff");
};
EXTRA.boutique.tap=function(p,ph){
  if(ph==="down"&&inRect(p,RC_BTN)){openRossyCloset();return}
  return _rsBqTap(p,ph);
};
