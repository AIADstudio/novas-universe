/* =========================================================
   GLITTER GRAND PRIX in 3D — a real kart race.
   Six racers, three laps, drift to charge a speed boost
   (blue, then orange, then pink sparks), item boxes,
   glitter stars that raise your top speed, boost pads.
   Phone: left thumb steers, hold DRIFT on the right, tap ITEM.
   Keys: arrows / A D steer, SPACE or SHIFT hold to drift,
   E or ENTER item, DOWN to brake.
   ========================================================= */
"use strict";
const R3={built:-1};
const R3_TRACKS=[
 {name:"GLITTER LOOP", pts:[[0,0],[80,0],[132,-18],[160,-70],[132,-122],[72,-122],[42,-92],[0,-112],[-52,-142],[-112,-112],[-124,-52],[-82,-10]]},
 {name:"CANDY CANYON", pts:[[0,0],[100,0],[152,28],[154,82],[112,104],[64,72],[22,92],[12,142],[-60,154],[-122,112],[-112,40],[-62,8]]},
 {name:"SPRINKLE SPEEDWAY", pts:[[0,0],[122,-10],[192,40],[172,122],[92,142],[30,110],[-40,150],[-122,122],[-152,40],[-92,-20]]}
];
const R3B={drift:{x:880,y:430,r:58},item:{x:770,y:470,r:40},brake:{x:770,y:370,r:30}};
const RS={id:null,bx:130,by:440,dx:0,R:70};
const R3_ITEMS={rocket:"ROCKET CANDY",bubble:"BUBBLE BLAST",squishy:"SQUISHY DROP",star:"STAR POWER"};

/* ---------------- the track ---------------- */
function r3Track(stage){
  const lay=R3_TRACKS[stage%3], rev=stage>=3;
  let pts=lay.pts.map(function(p){return new THREE.Vector3(p[0],0,p[1])});
  if(rev){pts=pts.slice().reverse()}
  const cur=new THREE.CatmullRomCurve3(pts,true,"centripetal");
  const N=Math.round(cur.getLength()/1.5), sp=cur.getSpacedPoints(N);
  const T={N:N,x:new Float32Array(N),z:new Float32Array(N),fx:new Float32Array(N),fz:new Float32Array(N),k:new Float32Array(N),hw:9,name:lay.name+(rev?"  ·  REVERSE":"")};
  for(let i=0;i<N;i++){T.x[i]=sp[i].x;T.z[i]=sp[i].z}
  for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N; let fx=T.x[b]-T.x[a], fz=T.z[b]-T.z[a]; const l=Math.hypot(fx,fz)||1; T.fx[i]=fx/l; T.fz[i]=fz/l}
  for(let i=0;i<N;i++){const b=(i+6)%N; const c=T.fx[i]*T.fz[b]-T.fz[i]*T.fx[b]; T.k[i]=c}
  return T;
}
function r3Near(T,k){
  let best=k.idx, bd=1e9;
  for(let j=-18;j<=34;j++){const i=((k.idx+j)%T.N+T.N)%T.N, dx=k.x-T.x[i], dz=k.z-T.z[i], d=dx*dx+dz*dz; if(d<bd){bd=d;best=i}}
  return best;
}
function r3Lat(T,i,x,z){return (x-T.x[i])*(-T.fz[i])+(z-T.z[i])*T.fx[i]}

/* ---------------- building the race world ---------------- */
function r3Build(stage){
  const S=new THREE.Scene(), T=r3Track(stage); R3.scene=S; R3.T=T;
  const L={solid:[],cols:[],anim:[],mapHouses:[]}; R3.L=L; const keep=T3.L; T3.L=L;
  S.fog=new THREE.Fog("#ffb7a8",90,420);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color("#5b3bc4")},mid:{value:new THREE.Color("#c065c8")},low:{value:new THREE.Color("#ffab7e")},bot:{value:new THREE.Color("#ffe3a8")}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.15?mix(mid,top,smoothstep(0.15,0.7,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.15,h)):mix(low,bot,smoothstep(0.0,-0.3,h)));gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}"}));
  S.add(sky); if(typeof t3Pano==="function")t3Pano(S,1);
  const sun=t3Sprite(t3Canvas(256,256,function(g){const r=g.createRadialGradient(128,128,4,128,128,128);
    r.addColorStop(0,"rgba(255,248,220,1)");r.addColorStop(.2,"rgba(255,226,170,.95)");r.addColorStop(.5,"rgba(255,170,150,.3)");r.addColorStop(1,"rgba(255,150,150,0)");g.fillStyle=r;g.fillRect(0,0,256,256)}),220,220,0.5);
  sun.material.alphaTest=0; sun.material.fog=false; sun.material.depthWrite=false; sun.position.set(300,70,-420); S.add(sun);
  S.add(new THREE.HemisphereLight("#ffe9f4","#b77fc4",1.5));
  const dl=new THREE.DirectionalLight("#ffe2c8",2.4); dl.castShadow=true; dl.shadow.mapSize.set(1536,1536);
  const sc=dl.shadow.camera; sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=200; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  S.add(dl); S.add(dl.target); R3.sunL=dl;
  /* ground */
  const gt=t3Grass("#9fe0b4","#5fb88a",["#ff8ec0","#ffffff","#ffd470","#c9a7ff"]); gt.repeat.set(60,60);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(420,64),new THREE.MeshStandardMaterial({map:gt,roughness:0.95}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
  /* road ribbon, curbs */
  const rt=t3Canvas(256,256,function(g){g.fillStyle="#7d6b9e";g.fillRect(0,0,256,256);
    const R=t3Rng(4); for(let i=0;i<900;i++){g.fillStyle=["rgba(255,255,255,.14)","rgba(255,190,235,.18)","rgba(60,30,80,.12)"][i%3];g.fillRect(R()*256,R()*256,1+R()*1.5,1+R()*1.5)}
    for(let i=0;i<60;i++){g.fillStyle="rgba(255,240,250,.55)";g.fillRect(R()*256,R()*256,1.2,1.2)}
    g.fillStyle="rgba(255,255,255,.85)"; g.fillRect(124,0,8,120);
    g.fillStyle="rgba(255,255,255,.55)"; g.fillRect(6,0,5,256); g.fillRect(245,0,5,256)});
  rt.wrapS=rt.wrapT=THREE.RepeatWrapping;
  const ct=t3Canvas(64,128,function(g){for(let i=0;i<4;i++){g.fillStyle=i%2?"#ffffff":"#ff5aa8";g.fillRect(0,i*32,64,32)}});
  ct.wrapS=ct.wrapT=THREE.RepeatWrapping;
  function ribbon(a,b,y,tex,vrep){
    const N=T.N, pos=new Float32Array((N+1)*2*3), uv=new Float32Array((N+1)*2*2), idx=[]; let v=0;
    for(let j=0;j<=N;j++){const i=j%N, rx=-T.fz[i], rz=T.fx[i];
      pos.set([T.x[i]+rx*a,y,T.z[i]+rz*a, T.x[i]+rx*b,y,T.z[i]+rz*b],j*6);
      uv.set([0,v,1,v],j*4); v+=1.5/vrep;
      if(j<N){const o=j*2; idx.push(o,o+2,o+1,o+1,o+2,o+3)}}
    const gg=new THREE.BufferGeometry(); gg.setAttribute("position",new THREE.BufferAttribute(pos,3)); gg.setAttribute("uv",new THREE.BufferAttribute(uv,2));
    gg.setIndex(idx); gg.computeVertexNormals();
    const m=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({map:tex,roughness:0.7,side:THREE.DoubleSide})); m.receiveShadow=true; S.add(m); return m;
  }
  ribbon(-T.hw,T.hw,0.04,rt,18); ribbon(T.hw,T.hw+1.3,0.06,ct,2.5); ribbon(-T.hw-1.3,-T.hw,0.06,ct,2.5);
  /* start line and arch */
  const ck=t3Canvas(256,64,function(g){for(let y=0;y<4;y++)for(let x=0;x<16;x++){g.fillStyle=(x+y)%2?"#ffffff":"#2a1440";g.fillRect(x*16,y*16,16,16)}});
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(T.hw*2,2.2),new THREE.MeshStandardMaterial({map:ck,roughness:0.6}));
  sl.rotation.x=-Math.PI/2; sl.rotation.z=Math.atan2(T.fx[0],T.fz[0]); sl.position.set(T.x[0],0.07,T.z[0]); S.add(sl);
  {const g=new THREE.Group(); g.position.set(T.x[0],0,T.z[0]); g.rotation.y=Math.atan2(T.fx[0],T.fz[0]);
   const pm=t3Mat("#ffd470",{metalness:0.5,roughness:0.3});
   [-1,1].forEach(function(s){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.75,8,16),pm);p.position.set(s*(T.hw+2),4,0);p.castShadow=true;g.add(p);
     const b=new THREE.Mesh(new THREE.SphereGeometry(0.9,16,12),t3Mat("#ff5aa8"));b.position.set(s*(T.hw+2),8.6,0);g.add(b)});
   const bn=t3Canvas(1024,160,function(g2){g2.fillStyle="#2a1440";g2.fillRect(0,0,1024,160);for(let x=0;x<64;x++){g2.fillStyle=x%2?"#ffffff":"#2a1440";g2.fillRect(x*16,0,16,16);g2.fillRect(x*16+(x%2?-16:16),144,16,16)}
     g2.font="900 86px ui-rounded,Avenir,'Trebuchet MS',sans-serif";g2.textAlign="center";g2.fillStyle="#ffd23f";g2.fillText("GLITTER GRAND PRIX",512,112)});
   const ban=new THREE.Mesh(new THREE.BoxGeometry(T.hw*2+4,2.2,0.3),[t3Mat("#ff5aa8"),t3Mat("#ff5aa8"),t3Mat("#ff5aa8"),t3Mat("#ff5aa8"),new THREE.MeshStandardMaterial({map:bn}),new THREE.MeshStandardMaterial({map:bn})]);
   ban.position.y=7.2; ban.castShadow=true; g.add(ban); S.add(g)}
  /* bollards along both edges, lollipops and trees further out */
  const bm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28,0.34,1.0,10),t3Mat("#ffffff"),T.N);
  const mm=new THREE.Matrix4(), cc=new THREE.Color(); let bn=0;
  for(let i=0;i<T.N;i+=7)[-1,1].forEach(function(s){const d=T.hw+2.6; mm.makeTranslation(T.x[i]-T.fz[i]*d*s,0.5,T.z[i]+T.fx[i]*d*s); bm.setMatrixAt(bn,mm);
    bm.setColorAt(bn,cc.setStyle((i/7)%2?"#ff8ec0":"#ffd23f")); bn++});
  bm.count=bn; bm.castShadow=true; S.add(bm);
  function farFromTrack(x,z,d){for(let i=0;i<T.N;i+=4){const dx=x-T.x[i],dz=z-T.z[i]; if(dx*dx+dz*dz<d*d)return false}return true}
  const RR=t3Rng(31+stage), cols=["#ff9ed8","#c9a7ff","#ffd1ec","#a8e6ff","#ffb38a","#ffe066"];
  let n=0,tries=0;
  while(n<70&&tries<1500){tries++; const i=Math.floor(RR()*T.N), s=RR()<0.5?-1:1, d=T.hw+6+RR()*26;
    const x=T.x[i]-T.fz[i]*d*s, z=T.z[i]+T.fx[i]*d*s; if(!farFromTrack(x,z,T.hw+5))continue;
    if(n%4===3){r3Lolly(S,x,z,1+RR()*0.6,cols[n%cols.length])} else t3Tree(S,L,x,z,1.1+RR()*0.7,cols[n%cols.length],n%3); n++}
  /* grandstand by the start */
  {const i=6, s=-1, d=T.hw+9, x=T.x[i]-T.fz[i]*d*s, z=T.z[i]+T.fx[i]*d*s; const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=Math.atan2(T.fx[i],T.fz[i]);
   const crowd=t3Canvas(256,64,function(g2){g2.fillStyle="#7a4bcc";g2.fillRect(0,0,256,64);const R=t3Rng(8);for(let k=0;k<160;k++){g2.fillStyle=["#ffd1ec","#ffe066","#a8e6ff","#ffffff","#ff8ec0"][k%5];g2.beginPath();g2.arc(R()*256,R()*64,3.4,0,7);g2.fill()}});
   for(let k=0;k<4;k++){const st=new THREE.Mesh(new THREE.BoxGeometry(26,1,2.2),[t3Mat("#e8dcff"),t3Mat("#e8dcff"),t3Mat("#ffffff"),t3Mat("#e8dcff"),new THREE.MeshStandardMaterial({map:crowd}),t3Mat("#e8dcff")]);
     st.position.set(0,0.5+k*1.0,-k*2.2*s); st.castShadow=st.receiveShadow=true; g.add(st)}
   const roof=new THREE.Mesh(new THREE.BoxGeometry(27,0.4,10),t3Mat("#ff5aa8")); roof.position.set(0,6,-3.3*s); roof.castShadow=true; g.add(roof);
   S.add(g)}
  /* big wheel and hills far away */
  {const g=new THREE.Group(); g.position.set(-180,0,-220);
   const wh=new THREE.Group(); wh.position.y=36; g.add(wh);
   wh.add(new THREE.Mesh(new THREE.TorusGeometry(30,0.8,8,64),t3Mat("#ffd23f",{emissive:"#ff9ec8",emissiveIntensity:0.3})));
   for(let k=0;k<12;k++){const a=k/12*6.283; const sp=new THREE.Mesh(new THREE.BoxGeometry(0.4,30,0.4),t3Mat("#ffffff")); sp.position.set(Math.sin(a)*15,Math.cos(a)*15,0); sp.rotation.z=-a; wh.add(sp);
     const cab=new THREE.Mesh(new THREE.SphereGeometry(2.2,12,10),t3Mat(cols[k%6])); cab.position.set(Math.sin(a)*30,Math.cos(a)*30,0); wh.add(cab)}
   [-1,1].forEach(function(s){const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.8,1.2,40,8),t3Mat("#ffffff"));leg.position.set(s*10,18,0);leg.rotation.z=s*0.28;g.add(leg)});
   S.add(g); L.anim.push(function(tt){wh.rotation.z=tt*0.12})}
  [[260,-200,90,"#ffc0e0"],[-300,60,120,"#d9b8ff"],[120,330,100,"#ffd0ea"],[-120,-360,110,"#c9b2ff"],[340,160,80,"#ffb38a"]].forEach(function(h){
    const m=new THREE.Mesh(new THREE.SphereGeometry(h[2],28,18),t3Mat(h[3],{roughness:1})); m.scale.y=0.55; m.position.set(h[0],-10,h[1]); S.add(m)});
  /* balloons drifting up */
  for(let k=0;k<24;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(1.4,14,12),t3Mat(cols[k%6],{roughness:0.35}));
    const a=RR()*6.283, d=60+RR()*160, y0=10+RR()*40; b.scale.y=1.2; b.position.set(Math.sin(a)*d,y0,Math.cos(a)*d); S.add(b);
    L.anim.push(function(tt){b.position.y=y0+((tt*1.2+k*7)%40)})}
  /* boost pads */
  const at=t3Canvas(128,256,function(g){g.fillStyle="rgba(255,210,63,1)";g.fillRect(0,0,128,256);for(let k=0;k<3;k++){g.fillStyle="#ff5aa8";g.beginPath();g.moveTo(64,20+k*78);g.lineTo(118,80+k*78);g.lineTo(92,80+k*78);g.lineTo(64,48+k*78);g.lineTo(36,80+k*78);g.lineTo(10,80+k*78);g.closePath();g.fill()}});
  R3.pads=[]; [0.18,0.52,0.83].forEach(function(f,j){const i=Math.floor(T.N*f), lat=(j-1)*4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,6),new THREE.MeshStandardMaterial({map:at,emissive:"#ffb000",emissiveIntensity:0.6,transparent:true}));
    m.rotation.x=-Math.PI/2; m.rotation.z=Math.atan2(T.fx[i],T.fz[i])+Math.PI; m.position.set(T.x[i]-T.fz[i]*lat,0.08,T.z[i]+T.fx[i]*lat); S.add(m);
    R3.pads.push({i:i,lat:lat,m:m})});
  /* item boxes */
  const it=t3Canvas(128,128,function(g){const gr=g.createLinearGradient(0,0,128,128);["#ff6b8a","#ffa04f","#ffe156","#7be07b","#5fc8ff","#b47cff"].forEach(function(c,k){gr.addColorStop(k/5,c)});
    g.fillStyle=gr;g.fillRect(0,0,128,128);g.fillStyle="rgba(255,255,255,.35)";g.fillRect(8,8,112,112);g.font="900 84px ui-rounded,Avenir,sans-serif";g.textAlign="center";
    g.lineWidth=8;g.strokeStyle="#7a2ad0";g.strokeText("?",64,96);g.fillStyle="#fff";g.fillText("?",64,96)});
  const im=new THREE.MeshStandardMaterial({map:it,transparent:true,opacity:0.92,emissive:"#ffffff",emissiveIntensity:0.25,roughness:0.3});
  R3.boxes=[]; [0.33,0.7].forEach(function(f){const i=Math.floor(T.N*f);
    for(let k=0;k<4;k++){const lat=-T.hw*0.66+k*T.hw*0.44, m=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),im);
      const x=T.x[i]-T.fz[i]*lat, z=T.z[i]+T.fx[i]*lat; m.position.set(x,1.1,z); m.castShadow=true; S.add(m); R3.boxes.push({x:x,z:z,m:m,off:0})}});
  /* glitter stars to pick up */
  const gs=t3Canvas(64,64,function(){star(32,32,26,"#ffd23f")});
  R3.coins=[]; [0.08,0.25,0.44,0.6,0.77,0.92].forEach(function(f,j){const i0=Math.floor(T.N*f), lat=((j%3)-1)*4.5;
    for(let k=0;k<5;k++){const i=(i0+k*4)%T.N, s=t3Sprite(gs,0.9,0.9,0.5); s.material.alphaTest=0.1;
      const x=T.x[i]-T.fz[i]*lat, z=T.z[i]+T.fx[i]*lat; s.position.set(x,0.9,z); S.add(s); R3.coins.push({x:x,z:z,s:s,off:0})}});
  /* sparks behind karts when drifting, and burst bits */
  const st=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,255,255,.7)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  const BN=360, bg=new THREE.BufferGeometry();
  R3.bp=new Float32Array(BN*3); R3.bv=new Float32Array(BN*3); R3.bl=new Float32Array(BN); R3.bc=new Float32Array(BN*3);
  for(let i=0;i<BN;i++)R3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(R3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(R3.bc,3));
  R3.pts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.32,map:st,transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  R3.pts.frustumCulled=false; S.add(R3.pts); R3.bi=0;
  T3.L=keep; R3.built=stage;
}
function r3Lolly(S,x,z,s,col){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,5,8),t3Mat("#ffffff")); st.position.y=2.5; st.castShadow=true; g.add(st);
  const tx=t3Canvas(128,128,function(g2){g2.fillStyle="#fff";g2.fillRect(0,0,128,128);g2.lineWidth=16;g2.strokeStyle=col;g2.beginPath();for(let a=0;a<30;a+=0.1){const r=a*2.1;g2.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g2.stroke()});
  const c=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,0.4,28),[t3Mat(col),new THREE.MeshStandardMaterial({map:tx,roughness:0.4}),new THREE.MeshStandardMaterial({map:tx,roughness:0.4})]);
  c.rotation.x=Math.PI/2; c.position.y=5.6; c.castShadow=true; g.add(c); S.add(g);
}
function r3Burst(x,y,z,n,cols,spd){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=R3.bi; R3.bi=(R3.bi+1)%R3.bl.length;
    R3.bp[i*3]=x;R3.bp[i*3+1]=y;R3.bp[i*3+2]=z;
    const a=Math.random()*6.283, s=(spd||1)*(1+Math.random()*2.5);
    R3.bv[i*3]=Math.cos(a)*s;R3.bv[i*3+1]=1+Math.random()*3*(spd||1);R3.bv[i*3+2]=Math.sin(a)*s;
    R3.bl[i]=0.35+Math.random()*0.45; c.setStyle(cols[k%cols.length]); R3.bc[i*3]=c.r;R3.bc[i*3+1]=c.g;R3.bc[i*3+2]=c.b}
}

/* ---------------- karts ---------------- */
const KPX=256,KPY=210;
function r3Kart(c){
  const g=new THREE.Group(), col=c.tok;
  const body=new THREE.Group(); g.add(body);
  const bm=t3Mat(col,{roughness:0.35,metalness:0.15}), wm=t3Mat("#ffffff",{roughness:0.4}), dm=t3Mat("#2a1440",{roughness:0.6});
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.36,2.4),bm); base.position.y=0.42; base.castShadow=true; body.add(base);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.75,18,12),bm); nose.scale.set(1,0.5,1.1); nose.position.set(0,0.5,1.05); nose.castShadow=true; body.add(nose);
  const bump=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.18,0.25),wm); bump.position.set(0,0.32,1.75); body.add(bump);
  const side=new THREE.Mesh(new THREE.BoxGeometry(1.75,0.2,1.4),wm); side.position.set(0,0.36,-0.1); body.add(side);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.5,0.3),bm); seat.position.set(0,0.8,-0.85); seat.castShadow=true; body.add(seat);
  const wing=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.12,0.5),wm); wing.position.set(0,0.98,-1.3); body.add(wing);
  [-0.6,0.6].forEach(function(x){const p=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.4,0.08),dm); p.position.set(x,0.78,-1.25); body.add(p)});
  const sw=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.05,8,18),dm); sw.position.set(0,0.95,0.45); sw.rotation.x=-0.9; body.add(sw);
  const lights=t3Mat("#fff6d0",{emissive:"#ffe08a",emissiveIntensity:1.2});
  [-0.45,0.45].forEach(function(x){const l=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),lights); l.position.set(x,0.55,1.6); body.add(l)});
  const wheels=[];
  [[-0.85,0.32,0.85,0.34],[0.85,0.32,0.85,0.34],[-0.88,0.38,-0.85,0.4],[0.88,0.38,-0.85,0.4]].forEach(function(w){
    const wg=new THREE.Group(); wg.position.set(w[0],w[1],w[2]);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(w[3],w[3],0.36,16),dm); tire.rotation.z=Math.PI/2; tire.castShadow=true; wg.add(tire);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(w[3]*0.5,w[3]*0.5,0.38,12),t3Mat("#ffd470",{metalness:0.6,roughness:0.3})); hub.rotation.z=Math.PI/2; wg.add(hub);
    body.add(wg); wheels.push(wg)});
  /* driver: the top half of her painted picture */
  const cvs=document.createElement("canvas"); cvs.width=KPX; cvs.height=KPY;
  const tex=new THREE.CanvasTexture(cvs); tex.colorSpace=THREE.SRGBColorSpace;
  const sp=t3Sprite(tex,KPX/300*2.3,KPY/300*2.3,0); sp.position.set(0,0.5,-0.15); g.add(sp);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(1.35,24),new THREE.MeshBasicMaterial({color:"#2a0f3a",transparent:true,opacity:0.3,depthWrite:false}));
  sh.rotation.x=-Math.PI/2; sh.scale.set(0.8,1.15,1); sh.position.y=0.05; g.add(sh);
  return {g:g,body:body,wheels:wheels,cv:cvs,tex:tex,sp:sp,key:""};
}
function r3Driver(k,camYaw){
  const deg=Math.round(t3HeroDeg(k.h,camYaw)/22.5)*22.5, nova=k.c.id==="nova";
  const key=k.c.id+"|"+deg+(nova?"|"+(t%3):"");
  if(k.m.key===key)return; k.m.key=key;
  t3DrawInto(k.m.cv,function(){drawSpinHero(k.c,KPX/2,330,300,deg)});
  k.m.tex.needsUpdate=true;
}

/* ---------------- the race mode ---------------- */
const MODE_race3d={
 init:function(){
  t3Init(); if(R3.built!==stage)r3Build(stage); T3.r.toneMappingExposure=1.05;
  const T=R3.T;
  M.r3=true; M.laps=stage===0?2:3; M.t=0; M.go=3.4; M.done=false; M.endT=0; M.item=null; M.roll=0; M.msgT=0;
  M.shots=[]; M.drops=[]; M.coinsOn=true;
  R3.boxes.forEach(function(b){b.off=0;b.m.visible=true}); R3.coins.forEach(function(c){c.off=0;c.s.visible=true});
  /* the field: you start fourth of six */
  const others=[]; for(let i=1;i<7&&others.length<5;i++){const c=CHARS[(who+i)%7]; others.push(c)}
  const field=[CHARS[who]].concat(others), grid=[3,0,1,2,4,5];
  (R3.old||[]).forEach(function(g){R3.scene.remove(g)}); R3.old=[];
  M.karts=field.map(function(c,n){
    const slot=grid[n], row=Math.floor(slot/2), lat=(slot%2?1:-1)*3.2, i=(T.N-6-row*5)%T.N;
    const k={c:c,me:n===0,x:T.x[i]-T.fz[i]*lat,z:T.z[i]+T.fx[i]*lat,h:Math.atan2(T.fx[i],T.fz[i]),v:0,y:0,vy:0,idx:i,lap:0,half:false,
      prog:0,drift:0,dch:0,boost:0,spin:0,coins:0,lane:lat,laneT:2+Math.random()*3,item:null,itemT:0,inv:0,place:n+1,fin:false,ft:0,
      wheel:0,slide:0};
    k.m=r3Kart(c); R3.scene.add(k.m.g); R3.old.push(k.m.g); return k});
  M.me=M.karts[0];
  M.skill=0.9+stage*0.021;
  R3.cy=M.me.h; R3.cx=null;
  RS.id=null; RS.dx=0; M.driftHeld=false; M.held={};
  say(T.name);
 },
 press:function(code){
  if(code==="Space"||code==="ShiftLeft"||code==="ShiftRight"||code==="KeyX"){r3DriftDown()}
  if(code==="KeyE"||code==="Enter"||code==="KeyZ"){r3UseItem(M.me)}
 },
 relkey:function(code){ if(code==="Space"||code==="ShiftLeft"||code==="ShiftRight"||code==="KeyX")r3DriftUp() },
 tap:function(p,ph,id){
  if(ph==="up"){ if(id===RS.id){RS.id=null;RS.dx=0} if(M.held[id]==="d")r3DriftUp(); if(M.held[id]==="b")M.brake=false; delete M.held[id]; return }
  if(M.done&&M.endT>1.2){r3End();return}
  if(inCircle(p,R3B.drift)){M.held[id]="d";r3DriftDown();return}
  if(inCircle(p,R3B.item)){r3UseItem(M.me);return}
  if(inCircle(p,R3B.brake)){M.held[id]="b";M.brake=true;return}
  if(p.x<W*0.5&&p.y>200&&RS.id===null){RS.id=id;RS.bx=Math.max(RS.R+16,Math.min(W*0.5-RS.R,p.x));RS.by=Math.max(260,Math.min(H-50,p.y));RS.dx=0}
 },
 update:function(){r3Update()},
 draw:function(){
  try{r3Render()}catch(e){try{console.error(e)}catch(_){}}
  r3Hud();
 }
};
function r3DriftDown(){
  const k=M.me; M.driftHeld=true; if(M.go>0||k.fin)return;
  if(k.y<=0.001&&k.v>4){k.vy=3.6;sfx("jump")}
}
function r3DriftUp(){
  const k=M.me; M.driftHeld=false;
  if(k.drift){r3Release(k)}
}
function r3Release(k){
  const lv=k.dch>2.4?3:(k.dch>1.5?2:(k.dch>0.75?1:0));
  if(lv){k.boost=Math.max(k.boost,[0,0.7,1.15,1.6][lv]); r3Burst(k.x,0.5,k.z,18,[["#5fc8ff"],["#ffa04f"],["#ff5aa8"]][lv-1].concat(["#fff"]),1.4);
    if(k.me){sfx("pop"); say(["","MINI BOOST!","SUPER BOOST!","ULTRA BOOST!"][lv])}}
  k.drift=0; k.dch=0;
}
function r3UseItem(k){
  if(!k.item||(k.me&&M.roll>0)||M.go>0)return;
  const it=k.item; k.item=null; const T=R3.T;
  if(it==="rocket"){k.boost=Math.max(k.boost,1.6); r3Burst(k.x,0.6,k.z,24,["#ffd23f","#ff5aa8","#fff"],1.6); if(k.me)say("ROCKET CANDY!")}
  else if(it==="star"){k.boost=Math.max(k.boost,3); k.inv=3.2; if(k.me)say("STAR POWER!")}
  else if(it==="bubble"){
    const m=new THREE.Mesh(new THREE.SphereGeometry(0.75,18,12),new THREE.MeshStandardMaterial({color:"#a8e6ff",transparent:true,opacity:0.6,emissive:"#5fc8ff",emissiveIntensity:0.5,roughness:0.05}));
    R3.scene.add(m); M.shots.push({x:k.x+Math.sin(k.h)*2.5,z:k.z+Math.cos(k.h)*2.5,idx:k.idx,lat:r3Lat(T,k.idx,k.x,k.z),v:Math.max(34,k.v+12),from:k,m:m,life:5});
    if(k.me)say("BUBBLE BLAST!")}
  else if(it==="squishy"){
    const s=t3Sprite(t3Canvas(128,128,function(){drawSq({hue:Math.floor(Math.random()*7)},64,60,2.4)}),1.4,1.4,0.1); s.material.alphaTest=0.1;
    const x=k.x-Math.sin(k.h)*2.6, z=k.z-Math.cos(k.h)*2.6; s.position.set(x,0,z); R3.scene.add(s); M.drops.push({x:x,z:z,s:s,from:k,safe:0.6});
    if(k.me)say("SQUISHY DROP!")}
}
function r3Hit(k){
  if(k.inv>0||k.spin>0)return;
  k.spin=1.25; k.drift=0; k.dch=0; k.boost=0; k.coins=Math.max(0,k.coins-3);
  r3Burst(k.x,0.8,k.z,26,["#ffd23f","#ffffff","#ff8ec0"],1.4);
  if(k.me){sfx("talk");shake(6,16);say("Oops! Spin out!")}
}

function r3Update(){
  const now=performance.now(); let dt=(now-(R3.last||now))/1000; R3.last=now; dt=Math.min(0.05,Math.max(0.001,dt));
  if(dt<0.2&&!document.hidden&&typeof t3Speed==="function")t3Speed(dt);
  const T=R3.T, me=M.me;
  M.t+=dt; R3.tt=(R3.tt||0)+dt;
  R3.L.anim.forEach(function(f){f(R3.tt,dt)});
  fxStep();
  if(M.go>0){M.go-=dt; const s=Math.ceil(M.go); if(s!==M.lastGo&&s<=3&&s>0){M.lastGo=s;tone(392,0.18,"square",0.05)} if(M.go<=0){tone(784,0.3,"square",0.06);say("GO!")}}
  if(M.roll>0){M.roll-=dt; if(M.roll<=0)sfx("pop")}
  /* steering input */
  let st=0;
  if(RS.id!==null)st=RS.dx;
  if(keys.ArrowLeft||keys.KeyA)st-=1; if(keys.ArrowRight||keys.KeyD)st+=1;
  st=Math.max(-1,Math.min(1,st));
  me.input=st; me.brake=M.brake||keys.ArrowDown||keys.KeyS;
  M.karts.forEach(function(k){r3Drive(k,dt)});
  /* karts bump each other */
  for(let a=0;a<M.karts.length;a++)for(let b=a+1;b<M.karts.length;b++){
    const A=M.karts[a],B=M.karts[b], dx=B.x-A.x, dz=B.z-A.z, d=Math.hypot(dx,dz);
    if(d<1.9&&d>0.001){const p=(1.9-d)/2, nx=dx/d, nz=dz/d; A.x-=nx*p;A.z-=nz*p;B.x+=nx*p;B.z+=nz*p;
      if(A.inv>0&&!(B.inv>0))r3Hit(B); else if(B.inv>0&&!(A.inv>0))r3Hit(A);
      else{A.v*=0.985;B.v*=0.985; if((A.me||B.me)&&t%10===0)sfx("tap")}}}
  /* bubbles fly along the road */
  M.shots=M.shots.filter(function(s){
    s.life-=dt; let move=s.v*dt;
    while(move>0){const nx=(s.idx+1)%T.N; move-=1.5; s.idx=nx}
    s.x=T.x[s.idx]-T.fz[s.idx]*s.lat; s.z=T.z[s.idx]+T.fx[s.idx]*s.lat; s.lat*=0.985;
    s.m.position.set(s.x,0.9+Math.sin(M.t*8)*0.1,s.z);
    let hit=null; M.karts.forEach(function(k){if(k!==s.from&&!hit&&Math.hypot(k.x-s.x,k.z-s.z)<2.1)hit=k});
    if(hit){r3Hit(hit); if(s.from.me&&hit!==me)say("Bubble hit "+hit.c.name+"!")}
    if(hit||s.life<=0){R3.scene.remove(s.m);return false} return true});
  M.drops=M.drops.filter(function(d){d.safe-=dt; d.s.material.rotation=Math.sin(M.t*3)*0.1;
    let hit=null; M.karts.forEach(function(k){if(!hit&&(k!==d.from||d.safe<=0)&&Math.hypot(k.x-d.x,k.z-d.z)<1.7)hit=k});
    if(hit){r3Hit(hit);R3.scene.remove(d.s);return false} return true});
  /* item boxes and glitter stars come back */
  R3.boxes.forEach(function(b){ if(b.off>0){b.off-=dt; if(b.off<=0)b.m.visible=true} b.m.rotation.y=M.t*1.4; b.m.rotation.x=M.t*0.7; b.m.position.y=1.1+Math.sin(M.t*2+b.x)*0.15;
    if(b.off>0)return; M.karts.forEach(function(k){ if(b.off>0)return; if(Math.hypot(k.x-b.x,k.z-b.z)<1.9){b.off=3;b.m.visible=false;
      r3Burst(b.x,1.2,b.z,16,["#ff6b8a","#ffe156","#5fc8ff","#b47cff"],1.2);
      if(!k.item){const pool=k.place>=4?["rocket","rocket","star","bubble","squishy"]:(k.place===1?["squishy","bubble","squishy"]:["rocket","bubble","squishy","bubble"]);
        k.item=pool[Math.floor(Math.random()*pool.length)]; k.itemT=1.5+Math.random()*4; if(k.me){M.roll=1.0;sfx("tap")}}}})});
  R3.coins.forEach(function(c){ if(c.off>0){c.off-=dt; if(c.off<=0)c.s.visible=true; return} c.s.material.rotation=M.t*2;
    M.karts.forEach(function(k){ if(c.off>0)return; if(Math.hypot(k.x-c.x,k.z-c.z)<1.6){c.off=8;c.s.visible=false; if(k.coins<10)k.coins++;
      if(k.me){tone(1046,0.08,"triangle",0.05);tone(1318,0.1,"triangle",0.04,0.06)}}})});
  /* places */
  M.karts.forEach(function(k){k.prog=k.fin?1e9-k.ft*1000:k.lap*T.N+k.idx-(!k.half&&k.idx>T.N*0.6?T.N:0)});
  const order=M.karts.slice().sort(function(a,b){return b.prog-a.prog});
  order.forEach(function(k,i){k.place=i+1});
  /* finish */
  if(me.fin&&!M.done){M.done=true;M.endT=0;M.final=me.place; sfx(me.place<=3?"win":"talk");
    say(me.place===1?"YOU WON THE CUP!":(me.place<=3?"You made the podium!":"Nice race! Try again for the top 3!"))}
  if(M.done){M.endT+=dt; if(M.endT>4.2)r3End()}
}
function r3End(){
  if(M.ended)return; M.ended=true;
  const p=M.final||M.me.place;
  M.karts.forEach(function(k){R3.scene.remove(k.m.g)}); M.shots.forEach(function(s){R3.scene.remove(s.m)}); M.drops.forEach(function(d){R3.scene.remove(d.s)});
  finishStage(p<=3,p===1?3:(p===2?2:1),p===1?"First place! The Glitter Cup is yours!":(p<=3?"Place "+p+" — on the podium!":"Place "+p+" of 6. Drift for boosts and grab the stars!"));
}
function r3Drive(k,dt){
  const T=R3.T;
  k.idx=r3Near(T,k);
  const lat=r3Lat(T,k.idx,k.x,k.z), off=Math.abs(lat)>T.hw+0.6;
  /* laps: you must pass the far side before the line counts */
  if(k.idx>T.N*0.45&&k.idx<T.N*0.6)k.half=true;
  if(k.half&&k.idx<T.N*0.15&&k.lastIdx>T.N*0.85){k.half=false;k.lap++;
    if(k.lap>=M.laps&&!k.fin){k.fin=true;k.ft=M.t}
    else if(k.me){say(k.lap===M.laps-1?"FINAL LAP!":"LAP "+(k.lap+1)+" / "+M.laps);sfx("pop")}}
  k.lastIdx=k.idx;
  if(k.inv>0)k.inv-=dt; if(k.boost>0)k.boost-=dt;
  const auto=!k.me||k.fin;
  let steer=0, top=24*(1+k.coins*0.011), brake=false;
  if(auto){
    /* drive along the road, change lanes now and then */
    k.laneT-=dt; if(k.laneT<=0){k.laneT=2+Math.random()*4; k.lane=(Math.random()*2-1)*T.hw*0.55}
    const look=Math.round(6+k.v*0.45), ti=(k.idx+look)%T.N;
    let tl=k.lane; M.drops.forEach(function(d){if(Math.hypot(d.x-k.x,d.z-k.z)<14)tl=r3Lat(T,ti,d.x,d.z)>0?-T.hw*0.6:T.hw*0.6});
    const tx=T.x[ti]-T.fz[ti]*tl, tz=T.z[ti]+T.fx[ti]*tl;
    let dh=Math.atan2(tx-k.x,tz-k.z)-k.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh));
    steer=Math.max(-1,Math.min(1,-dh*2.4));
    if(!k.me){
      const me=M.me, gap=(me.prog||0)-(k.prog||0);
      const rub=gap>40?1.09:(gap<-60?0.9:1);
      const bend=Math.abs(T.k[(k.idx+12)%T.N]);
      top*=M.skill*rub*(1-Math.min(0.12,bend*1.4));
      if(k.item){k.itemT-=dt; if(k.itemT<=0)r3UseItem(k)}
    } else top*=0.9;
  } else { steer=k.input; brake=k.brake }
  if(M.go>0){top=0;steer=0}
  if(k.spin>0){k.spin-=dt; steer=0; top=4}
  if(off&&!(k.inv>0))top*=0.55;
  if(k.boost>0)top*=1.38;
  /* drifting (you) */
  if(k.me&&!k.fin){
    if(M.driftHeld&&!k.drift&&k.y<0.05&&k.vy<=0&&Math.abs(steer)>0.25&&k.v>8&&k.spin<=0){k.drift=steer>0?1:-1;k.dch=0}
    if(k.drift&&(!M.driftHeld||k.v<6||k.spin>0)){if(k.spin>0){k.drift=0;k.dch=0}else r3Release(k)}
  }
  /* speed */
  const tgt=brake?Math.min(6,top):top;
  const acc=k.v<tgt?(k.boost>0?30:9.5):(brake?26:5);
  k.v+=Math.sign(tgt-k.v)*Math.min(Math.abs(tgt-k.v),acc*dt);
  /* turning */
  const sp=Math.min(1,k.v/9);
  let turn;
  if(k.drift){const into=steer*k.drift; turn=k.drift*(1.35+0.95*into); k.dch+=dt*(1+0.6*Math.max(0,into));
    k.slide+=((k.drift*0.42)-k.slide)*Math.min(1,dt*8);
    if(t%2===0){const lvl=k.dch>2.4?"#ff5aa8":(k.dch>1.5?"#ffa04f":(k.dch>0.75?"#5fc8ff":"#ffffff"));
      [-0.9,0.9].forEach(function(s){r3Burst(k.x-Math.sin(k.h)*1.2+Math.cos(k.h)*s,0.25,k.z-Math.cos(k.h)*1.2-Math.sin(k.h)*s,1,[lvl],0.5)})}}
  else {turn=steer*2.05*(k.v>14?1-(k.v-14)*0.02:1); k.slide+=(steer*0.12*sp-k.slide)*Math.min(1,dt*6)}
  k.h-=turn*sp*dt;
  /* moving */
  const mh=k.h-(k.drift?k.drift*0.1:0);
  k.x+=Math.sin(mh)*k.v*dt; k.z+=Math.cos(mh)*k.v*dt;
  /* hop */
  if(k.y>0||k.vy>0){k.vy-=18*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;k.vy=0}}
  /* keep near the road */
  const lim=T.hw+7, l2=r3Lat(T,k.idx,k.x,k.z);
  if(Math.abs(l2)>lim){const s=Math.sign(l2); k.x+=(-T.fz[k.idx])*(lim-Math.abs(l2))*s; k.z+=T.fx[k.idx]*(lim-Math.abs(l2))*s; k.v*=0.96}
  /* boost pads */
  R3.pads.forEach(function(p){const d=(k.idx-p.i+T.N)%T.N; if(d<3&&Math.abs(l2-p.lat)<2.2&&k.boost<0.9){k.boost=1.0; if(k.me){sfx("pop");say("BOOST!")}}});
  k.wheel+=k.v*dt*2.6;
}

function r3Render(){
  const me=M.me, cam=T3.cam, T=R3.T;
  /* chase camera */
  const lag=me.drift?3.2:6;
  let dh=me.h-R3.cy; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); R3.cy+=dh*Math.min(1,lag/60);
  const back=6.2+me.v*0.03, up=2.5;
  const cx=me.x-Math.sin(R3.cy)*back, cz=me.z-Math.cos(R3.cy)*back;
  if(M.go>0){const k=Math.max(0,(M.go-0.8)/2.6); cam.position.set(cx+Math.sin(R3.cy)*k*-14,up+k*10,cz+Math.cos(R3.cy)*k*-14)}
  else cam.position.set(cx,up+me.y*0.5,cz);
  cam.lookAt(me.x+Math.sin(R3.cy)*4,0.9+me.y*0.4,me.z+Math.cos(R3.cy)*4);
  const fov=62+(me.boost>0?10:0)+Math.min(6,me.v*0.12);
  cam.fov+=(fov-cam.fov)*0.1; cam.updateProjectionMatrix();
  R3.sunL.position.set(me.x-30,60,me.z+36); R3.sunL.target.position.set(me.x,0,me.z);
  /* karts */
  M.karts.forEach(function(k){
    k.m.g.position.set(k.x,k.y,k.z);
    const spinA=k.spin>0?k.spin*14:0;
    k.m.g.rotation.y=k.h+spinA;
    k.m.body.rotation.y=k.slide; k.m.body.rotation.z=-(k.drift?k.drift*0.08:k.input?k.input*0.04:0);
    k.m.wheels.forEach(function(w,i){w.rotation.x=k.wheel; if(i<2)w.rotation.y=-(k.input||0)*0.35});
    k.m.body.position.y=Math.abs(Math.sin(R3.tt*20+k.x))*0.02*(k.v>2?1:0);
    k.m.body.visible=true;
    if(k.inv>0){k.m.body.children[0].material=t3Mat(["#ffd23f","#ff5aa8","#5fc8ff","#7be07b"][Math.floor(R3.tt*12)%4],{emissive:"#ffffff",emissiveIntensity:0.3})}
    else if(k.m.body.children[0].material!==t3Mat(k.c.tok,{roughness:0.35,metalness:0.15}))k.m.body.children[0].material=t3Mat(k.c.tok,{roughness:0.35,metalness:0.15});
    r3Driver(k,R3.cy+(k.spin>0?spinA:0));
    if(k.boost>0&&t%2===0)r3Burst(k.x-Math.sin(k.h)*1.6,0.55,k.z-Math.cos(k.h)*1.6,2,["#ffd23f","#ff5aa8","#ffffff"],0.4);
  });
  /* sparks */
  const dt=1/60;
  for(let i=0;i<R3.bl.length;i++){ if(R3.bl[i]<=0)continue; R3.bl[i]-=dt; R3.bv[i*3+1]-=6*dt;
    R3.bp[i*3]+=R3.bv[i*3]*dt;R3.bp[i*3+1]+=R3.bv[i*3+1]*dt;R3.bp[i*3+2]+=R3.bv[i*3+2]*dt; if(R3.bl[i]<=0)R3.bp[i*3+1]=-999}
  R3.pts.geometry.attributes.position.needsUpdate=true; R3.pts.geometry.attributes.color.needsUpdate=true;
  try{if(typeof rsBuild==="function"){rsBuild(); rsPlace(0.016)}}catch(e){}
  T3.r.render(R3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function r3Ord(n){return n+(n===1?"st":(n===2?"nd":(n===3?"rd":"th")))}
function r3Hud(){
  const me=M.me, T=R3.T;
  /* speed lines when boosting */
  if(me.boost>0){ctx.save();ctx.globalAlpha=0.35;ctx.strokeStyle="#fff";ctx.lineWidth=3;
    for(let i=0;i<18;i++){const a=(i*137.5+t*9)%360*Math.PI/180, r1=230+((t*23+i*41)%90), r2=r1+90;
      ctx.beginPath();ctx.moveTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1*0.6);ctx.lineTo(W/2+Math.cos(a)*r2,H/2+Math.sin(a)*r2*0.6);ctx.stroke()}ctx.restore()}
  /* place and lap */
  ctx.save(); ctx.font="900 54px ui-rounded,Avenir,sans-serif"; ctx.textAlign="left"; ctx.lineWidth=8; ctx.strokeStyle="rgba(40,14,70,.85)"; ctx.lineJoin="round";
  const pl=me.place, pc=pl===1?"#ffd23f":(pl<=3?"#ffffff":"#ffc1e4");
  ctx.strokeText(r3Ord(pl),22,66); ctx.fillStyle=pc; ctx.fillText(r3Ord(pl),22,66);
  ctx.font="800 15px ui-rounded,Avenir,sans-serif"; ctx.lineWidth=5; const lp="LAP "+Math.min(M.laps,me.lap+1)+" / "+M.laps;
  ctx.strokeText(lp,26,92); ctx.fillStyle="#fff"; ctx.fillText(lp,26,92);
  const cs="★ "+me.coins; ctx.strokeText(cs,26,116); ctx.fillStyle="#ffd23f"; ctx.fillText(cs,26,116); ctx.restore();
  /* item box */
  const ix=W/2, iy=46;
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.66)"; rr(ix-38,iy-34,76,68,18); ctx.fill(); ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=2.5; rr(ix-38,iy-34,76,68,18); ctx.stroke(); ctx.restore();
  const show=M.roll>0?["rocket","bubble","squishy","star"][Math.floor(t/4)%4]:me.item;
  if(show)r3ItemIcon(show,ix,iy,M.roll>0?0.8:1);
  if(me.item&&M.roll<=0)label(R3_ITEMS[me.item],ix,iy+50,11,"#ffd9f2");
  /* map */
  r3Map();
  /* back */
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill(); ctx.restore();
  label("<  BACK",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
  /* countdown */
  if(M.go>0){const s=Math.ceil(M.go); if(s<=3){ctx.save();const k=1+(M.go%1)*0.4;ctx.translate(W/2,H*0.42);ctx.scale(k,k);
    ctx.font="900 110px ui-rounded,Avenir,sans-serif";ctx.textAlign="center";ctx.lineWidth=12;ctx.strokeStyle="rgba(40,14,70,.9)";ctx.strokeText(String(s),0,38);ctx.fillStyle=["#7be07b","#ffd23f","#ff5aa8"][s-1];ctx.fillText(String(s),0,38);ctx.restore()}}
  /* drift charge bar */
  if(me.drift){const lv=me.dch>2.4?3:(me.dch>1.5?2:(me.dch>0.75?1:0)), col=["#ffffff","#5fc8ff","#ffa04f","#ff5aa8"][lv];
    ctx.save(); ctx.fillStyle="rgba(28,12,52,.6)"; rr(W/2-90,H-44,180,16,8); ctx.fill(); ctx.fillStyle=col; rr(W/2-88,H-42,176*Math.min(1,me.dch/2.4),12,6); ctx.fill(); ctx.restore();
    label(["DRIFT...","MINI","SUPER","ULTRA!"][lv],W/2,H-52,12,col)}
  /* finish card */
  if(M.done){const p=M.final; ctx.save(); ctx.globalAlpha=Math.min(1,M.endT*2);
    panel(W/2-190,H/2-70,380,120,30,0.9);
    label(r3Ord(p)+" PLACE!",W/2,H/2-10,40,p===1?"#ffd23f":"#fff");
    label(p<=3?"Tap to see your stars":"Tap to keep going",W/2,H/2+26,14,"#ffd9f2"); ctx.restore(); return}
  /* thumbs */
  const on=RS.id!==null, bx=on?RS.bx:130, by=on?RS.by:440;
  ctx.save(); ctx.globalAlpha=on?0.95:0.55;
  ctx.fillStyle="rgba(28,12,52,.42)"; rr(bx-RS.R-10,by-30,RS.R*2+20,60,30); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3; rr(bx-RS.R-10,by-30,RS.R*2+20,60,30); ctx.stroke();
  [-1,1].forEach(function(s){ctx.save();ctx.translate(bx+s*(RS.R-6),by);ctx.scale(s,1);ctx.fillStyle="rgba(255,255,255,.7)";ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-4,-8);ctx.lineTo(-4,8);ctx.closePath();ctx.fill();ctx.restore()});
  const kx=bx+(on?RS.dx:(me.input||0))*RS.R*0.8;
  const kg=ctx.createRadialGradient(kx-8,by-10,3,kx,by,30); kg.addColorStop(0,"#ffffff"); kg.addColorStop(1,CHARS[who].tok);
  ctx.fillStyle=kg; ctx.beginPath(); ctx.arc(kx,by,26,0,7); ctx.fill(); ctx.restore();
  if(M.t<8&&!on){ctx.save();ctx.globalAlpha=0.8;label("STEER",bx,by-44,13,"#fff");ctx.restore()}
  button(R3B.drift,"DRIFT",me.drift?["#ffffff","#5fc8ff","#ffa04f","#ff5aa8"][me.dch>2.4?3:(me.dch>1.5?2:(me.dch>0.75?1:0))]:"#ff9a4f",.92);
  button(R3B.item,"ITEM",me.item&&M.roll<=0?GOLD:"#9c8cc4",me.item?.95:.6);
  button(R3B.brake,"BRAKE","#ffd9f2",.7,true);
  if(M.t<9&&M.go<=0){ctx.save();ctx.globalAlpha=0.85;label("Hold DRIFT and steer round bends for a boost!",W/2,H-16,13,"#fff");ctx.restore()}
}
function r3ItemIcon(k,x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(k==="rocket"){ctx.fillStyle="#ff5aa8";rr(-10,-22,20,36,10);ctx.fill();ctx.fillStyle="#fff";for(let i=0;i<3;i++){ctx.fillRect(-10,-14+i*10,20,4)}
    ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.moveTo(-8,14);ctx.lineTo(0,28);ctx.lineTo(8,14);ctx.closePath();ctx.fill()}
  else if(k==="bubble"){const g=ctx.createRadialGradient(-6,-8,2,0,0,22);g.addColorStop(0,"#ffffff");g.addColorStop(1,"#5fc8ff");ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.fill()}
  else if(k==="squishy"){drawSq({hue:2},0,2,0.95)}
  else {star(0,0,22,"#ffd23f")}
  ctx.restore();
}
function r3Map(){
  const T=R3.T, cx=W-84, cy=180, R=62;
  let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9; for(let i=0;i<T.N;i+=6){mnx=Math.min(mnx,T.x[i]);mxx=Math.max(mxx,T.x[i]);mnz=Math.min(mnz,T.z[i]);mxz=Math.max(mxz,T.z[i])}
  const s=R*2/Math.max(mxx-mnx,mxz-mnz), ox=(mnx+mxx)/2, oz=(mnz+mxz)/2;
  function P(x,z){return [cx+(x-ox)*s,cy+(z-oz)*s]}
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.5)"; rr(cx-R-10,cy-R-10,R*2+20,R*2+20,20); ctx.fill();
  ctx.lineJoin="round"; ctx.strokeStyle="rgba(255,255,255,.85)"; ctx.lineWidth=5; ctx.beginPath();
  for(let i=0;i<=T.N;i+=4){const p=P(T.x[i%T.N],T.z[i%T.N]); if(i===0)ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1])} ctx.closePath(); ctx.stroke();
  const f=P(T.x[0],T.z[0]); ctx.fillStyle="#2a1440"; ctx.fillRect(f[0]-4,f[1]-4,8,8);
  M.karts.slice().reverse().forEach(function(k){const p=P(k.x,k.z); circ(p[0],p[1],k.me?6:4.5,k.c.tok); if(k.me){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],7,0,7);ctx.stroke()}});
  ctx.restore();
}

/* ---------------- plug in ---------------- */
const MODE_race2d=MODES.race;
MODES.race={
 init:function(){ M.r3=false; if(typeof THREE!=="undefined"&&t3Can0()){try{MODE_race3d.init();return}catch(e){try{console.error(e)}catch(_){}}} M.r3=false; MODE_race2d.init() },
 press:function(c){ return M.r3?MODE_race3d.press(c):MODE_race2d.press&&MODE_race2d.press(c) },
 relkey:function(c){ return M.r3?MODE_race3d.relkey(c):MODE_race2d.relkey&&MODE_race2d.relkey(c) },
 tap:function(p,ph,id){ return M.r3?MODE_race3d.tap(p,ph,id):MODE_race2d.tap(p,ph,id) },
 update:function(){ return M.r3?MODE_race3d.update():MODE_race2d.update() },
 draw:function(){ return M.r3?MODE_race3d.draw():MODE_race2d.draw() }
};
function t3Can0(){ if(T3.failed)return false; return t3Init() }
/* the 2D race's own steering buttons and drift draw on top unless we hide them */
cv.addEventListener("pointermove",function(e){
  if(scene!=="play"||!M.r3||RS.id!==e.pointerId)return;
  const p=toL(e); let dx=(p.x-RS.bx)/(RS.R*0.8); RS.dx=Math.max(-1,Math.min(1,dx));
});
