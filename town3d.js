/* =========================================================
   TOWN 3D — walk anywhere in the world, the camera behind you.
   Squish Village first. Left thumb: walk (push far to run).
   Right side: swipe to look around. JUMP and an ACTION button
   that shows up next to friends, the mirror and the star gate.
   The tasks, squishies and the lost thing are the same as the
   2D town, so saved progress carries over both ways.
   ========================================================= */
"use strict";
const T3={on:false,ready:false,failed:false,built:-1,lvl:0};
const T3_WORLDS={0:true,1:true,2:true,3:true,4:true,5:true,6:true};
const T3B={jump:{x:880,y:440,r:54},act:{x:770,y:470,r:44}};
const JS={id:null,bx:120,by:420,kx:0,ky:0,dx:0,dy:0,R:64};
const DR={id:null,lx:0,ly:0};

function t3Can(w){
  if(!T3_WORLDS[w]||T3.failed)return false;
  if(typeof THREE==="undefined"||!window.THREE)return false;
  return t3Init();
}
function t3Init(){
  if(T3.ready)return true;
  try{
    const c=document.createElement("canvas");
    const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:false});
    r.outputColorSpace=THREE.SRGBColorSpace;
    r.toneMapping=THREE.NeutralToneMapping||THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.05;
    r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
    T3.r=r; T3.cv=c;
    T3.q=Math.min(window.devicePixelRatio||1,1.6);
    r.setPixelRatio(1); r.setSize(Math.round(W*T3.q),Math.round(H*T3.q),false);
    T3.cam=new THREE.PerspectiveCamera(58,W/H,0.1,900);
    T3.ray=new THREE.Raycaster();
  }catch(e){T3.failed=true;return false}
  T3.ready=true; return true;
}

/* ---------------- small helpers ---------------- */
const T3M={};
function t3Mat(col,o){
  const k=col+(o?JSON.stringify(o):"");
  if(T3M[k])return T3M[k];
  const m=new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:0.78,metalness:0.0},o||{}));
  T3M[k]=m; return m;
}
function t3Rng(seed){let s=seed|0;return function(){s=(s*1664525+1013904223)|0;return ((s>>>0)%100000)/100000}}
function t3Canvas(w,h,fn){
  const n=document.createElement("canvas"); n.width=w; n.height=h;
  const o=ctx; ctx=n.getContext("2d"); try{fn(ctx,w,h)}catch(e){} ctx=o;
  const tx=new THREE.CanvasTexture(n); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=4;
  tx.userData={cv:n}; return tx;
}
function t3Sprite(tex,sw,sh,cy){
  const m=new THREE.SpriteMaterial({map:tex,transparent:true,alphaTest:0.25,toneMapped:false});
  const s=new THREE.Sprite(m); s.scale.set(sw,sh,1); s.center.set(0.5,cy===undefined?0:cy); return s;
}
function t3Label(text,col){
  const tx=t3Canvas(512,96,function(g,w,h){
    g.font="900 52px ui-rounded,Avenir,'Trebuchet MS',sans-serif"; g.textAlign="center";
    g.lineWidth=12; g.strokeStyle="rgba(40,14,70,.85)"; g.lineJoin="round"; g.strokeText(text,w/2,66);
    g.fillStyle=col||"#fff"; g.fillText(text,w/2,66)});
  const s=t3Sprite(tx,2.4,0.45,0.5); s.material.alphaTest=0.05; s.material.depthTest=false; s.renderOrder=10; return s;
}

/* ---------------- painted ground textures ---------------- */
function t3Grass(base,dark,dots){
  const tx=t3Canvas(512,512,function(g,w,h){
    g.fillStyle=base; g.fillRect(0,0,w,h);
    const R=t3Rng(7);
    for(let i=0;i<2600;i++){g.fillStyle=R()<0.5?dark:"rgba(255,255,255,.22)";
      g.globalAlpha=0.18+R()*0.3; g.fillRect(R()*w,R()*h,2+R()*3,6+R()*8)}
    g.globalAlpha=1;
    for(let i=0;i<90;i++){const x=R()*w,y=R()*h,c=dots[i%dots.length];
      for(let k=0;k<5;k++){g.fillStyle=c;g.beginPath();g.arc(x+Math.cos(k*1.256)*4,y+Math.sin(k*1.256)*4,3.2,0,7);g.fill()}
      g.fillStyle="#fff6b0";g.beginPath();g.arc(x,y,2.6,0,7);g.fill()}
  });
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx;
}
function t3Cobble(a,b,line){
  const tx=t3Canvas(256,256,function(g,w,h){
    g.fillStyle=line; g.fillRect(0,0,w,h);
    const R=t3Rng(3);
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      const ox=(y%2)*16, cx=x*32+ox+16, cy=y*32+16;
      g.fillStyle=R()<0.5?a:b; g.beginPath();
      g.ellipse(((cx%w)+w)%w,cy,13+R()*2,12+R()*2,R(),0,7); g.fill();
      g.fillStyle="rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(((cx%w)+w)%w-3,cy-4,6,4,0,0,7); g.fill();
    }});
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx;
}

/* ---------------- the painted world all the way round (from each world's painting) ---------------- */
const T3_PAN=window.T3_PAN||[];
function t3Pano(S,w){
  const url=T3_PAN[w]; if(!url)return;
  const im=new Image(); im.crossOrigin="anonymous";
  im.onload=function(){
    const c=document.createElement("canvas"); c.width=2048; c.height=Math.round(2048*im.height/im.width);
    const g=c.getContext("2d"); g.drawImage(im,0,0,c.width,c.height);
    g.globalCompositeOperation="destination-out";
    const fh=c.height*0.34, gr=g.createLinearGradient(0,0,0,fh); gr.addColorStop(0,"rgba(0,0,0,1)"); gr.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gr; g.fillRect(0,0,c.width,fh);
    const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace; tx.wrapS=THREE.MirroredRepeatWrapping; tx.repeat.x=4;
    const R=430, hgt=2*Math.PI*R/(4*c.width/c.height);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,hgt,72,1,true),new THREE.MeshBasicMaterial({map:tx,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));
    m.position.y=hgt/2-(T3_THEME[w].panY||46); m.renderOrder=-9; S.add(m);
  };
  im.src=url;
}

/* ---------------- the world, piece by piece ---------------- */
function t3World(w){
  const S=new THREE.Scene(), L={solid:[],cols:[],sq:[],anim:[],mapHouses:[]};
  T3.scene=S; T3.L=L;
  const TH=T3_THEME[w];
  S.fog=new THREE.Fog(TH.fog,60,330);
  /* sky */
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(TH.sky[0])},mid:{value:new THREE.Color(TH.sky[1])},low:{value:new THREE.Color(TH.sky[2])},bot:{value:new THREE.Color(TH.sky[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}"}));
  sky.renderOrder=-10; S.add(sky);
  t3Pano(S,w);
  /* sun glow */
  const sun=t3Sprite(t3Canvas(256,256,function(g){const r=g.createRadialGradient(128,128,4,128,128,128);
    r.addColorStop(0,"rgba(255,250,225,1)");r.addColorStop(.18,"rgba(255,240,200,.95)");r.addColorStop(.45,"rgba(255,215,190,.35)");r.addColorStop(1,"rgba(255,200,200,0)");
    g.fillStyle=r;g.fillRect(0,0,256,256)}),160,160,0.5);
  sun.material.alphaTest=0; sun.material.fog=false; sun.material.depthWrite=false; sun.position.set(-260,120,-380); S.add(sun);
  /* light */
  S.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],1.55));
  const dl=new THREE.DirectionalLight(TH.sun,2.3);
  dl.castShadow=true; dl.shadow.mapSize.set(1536,1536);
  const sc=dl.shadow.camera; sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=160;
  dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  S.add(dl); S.add(dl.target); T3.sunL=dl;
  TH.build(S,L,w);
  /* sparkles in the air */
  const N=260, pg=new THREE.BufferGeometry(), pos=new Float32Array(N*3), R=t3Rng(99);
  for(let i=0;i<N;i++){const a=R()*6.283,d=8+R()*60;pos[i*3]=Math.sin(a)*d;pos[i*3+1]=0.6+R()*9;pos[i*3+2]=Math.cos(a)*d}
  pg.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const st=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.3,"rgba(255,230,250,.8)");r.addColorStop(1,"rgba(255,200,240,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:0.22,map:st,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffffff}));
  S.add(pts); L.anim.push(function(tt){pts.rotation.y=tt*0.01;pts.position.y=Math.sin(tt*0.4)*0.3});
  /* burst particles (hearts / stars when you find things) */
  const BN=240, bg=new THREE.BufferGeometry();
  T3.bp=new Float32Array(BN*3); T3.bv=new Float32Array(BN*3); T3.bl=new Float32Array(BN); T3.bc=new Float32Array(BN*3);
  for(let i=0;i<BN;i++)T3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(T3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(T3.bc,3));
  T3.bpts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.34,map:st,transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  T3.bpts.frustumCulled=false; S.add(T3.bpts); T3.bi=0;
  /* the hero, pet and friends */
  t3Cast(S,L,w);
  T3.built=w;
}
function t3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=T3.bi; T3.bi=(T3.bi+1)%T3.bl.length;
    T3.bp[i*3]=x;T3.bp[i*3+1]=y;T3.bp[i*3+2]=z;
    const a=Math.random()*6.283, s=1.5+Math.random()*3;
    T3.bv[i*3]=Math.cos(a)*s;T3.bv[i*3+1]=2+Math.random()*4;T3.bv[i*3+2]=Math.sin(a)*s;
    T3.bl[i]=0.8+Math.random()*0.7; c.setStyle(cols[k%cols.length]); T3.bc[i*3]=c.r;T3.bc[i*3+1]=c.g;T3.bc[i*3+2]=c.b}
}
function t3BurstStep(dt){
  if(!T3.bl)return;
  for(let i=0;i<T3.bl.length;i++){ if(T3.bl[i]<=0)continue;
    T3.bl[i]-=dt; T3.bv[i*3+1]-=7*dt;
    T3.bp[i*3]+=T3.bv[i*3]*dt;T3.bp[i*3+1]+=T3.bv[i*3+1]*dt;T3.bp[i*3+2]+=T3.bv[i*3+2]*dt;
    if(T3.bl[i]<=0)T3.bp[i*3+1]=-999}
  T3.bpts.geometry.attributes.position.needsUpdate=true; T3.bpts.geometry.attributes.color.needsUpdate=true;
}

/* collision shapes: round ones {x,z,r,top,bot} and turned boxes {x,z,hw,hd,a,top,bot} */
function t3Col(o){T3.L.cols.push(o);return o}

/* ---------------- building blocks ---------------- */
function t3House(S,L,o){
  /* o: x,z,a(turn),w,d,h,body,roof,trim,flat */
  const g=new THREE.Group(); g.position.set(o.x,0,o.z); g.rotation.y=o.a||0;
  const body=new THREE.Mesh(new THREE.BoxGeometry(o.w,o.h,o.d),t3Mat(o.body));
  body.position.y=o.h/2; body.castShadow=body.receiveShadow=true; g.add(body); L.solid.push(body);
  /* base trim */
  const base=new THREE.Mesh(new THREE.BoxGeometry(o.w+0.3,0.45,o.d+0.3),t3Mat(o.trim));
  base.position.y=0.22; base.castShadow=base.receiveShadow=true; g.add(base);
  const eave=new THREE.Mesh(new THREE.BoxGeometry(o.w+0.5,0.28,o.d+0.5),t3Mat(o.trim));
  eave.position.y=o.h; eave.castShadow=true; g.add(eave);
  let top=o.h+0.14;
  if(o.flat){
    /* roof terrace with a little rail */
    const rail=t3Mat(o.trim);
    [[0,o.d/2+0.2,o.w+0.4,0.12],[0,-o.d/2-0.2,o.w+0.4,0.12],[o.w/2+0.2,0,0.12,o.d+0.4],[-o.w/2-0.2,0,0.12,o.d+0.4]].forEach(function(r,i){
      if(i===0)return; /* open on the front so you can hop up */
      const m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.5,r[3]),rail); m.position.set(r[0],o.h+0.4,r[1]); m.castShadow=true; g.add(m)});
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.28,0.5,10),t3Mat(o.roof)); pot.position.set(o.w/2-0.6,o.h+0.4,-o.d/2+0.6); g.add(pot);
    const fl=new THREE.Mesh(new THREE.IcosahedronGeometry(0.42,1),t3Mat("#ff8ec0",{flatShading:true})); fl.position.set(o.w/2-0.6,o.h+0.85,-o.d/2+0.6); g.add(fl);
  } else {
    const rh=o.rh||o.h*0.75;
    const roof=new THREE.Mesh(new THREE.ConeGeometry(1,rh,4,1),t3Mat(o.roof,{flatShading:true}));
    roof.rotation.y=Math.PI/4; roof.scale.set((o.w+0.9)*0.72,1,(o.d+0.9)*0.72); roof.position.y=o.h+0.14+rh/2;
    roof.castShadow=true; g.add(roof); L.solid.push(roof);
    const ch=new THREE.Mesh(new THREE.BoxGeometry(0.6,1.3,0.6),t3Mat(o.trim)); ch.position.set(o.w*0.25,o.h+rh*0.55,-o.d*0.15); ch.castShadow=true; g.add(ch);
    top=99;
  }
  /* door, windows, awning */
  const door=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.1),t3Mat(o.door||"#a0567c"));
  door.position.set(0,1.05+0.05,o.d/2+0.01); g.add(door);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),t3Mat("#ffd470",{metalness:0.6,roughness:0.3})); knob.position.set(0.4,1.05,o.d/2+0.05); g.add(knob);
  const arch=new THREE.Mesh(new THREE.CircleGeometry(0.6,16,0,Math.PI),t3Mat(o.door||"#a0567c")); arch.position.set(0,2.15,o.d/2+0.01); g.add(arch);
  const win=t3Mat("#fff1b8",{emissive:"#ffcf7a",emissiveIntensity:0.55,roughness:0.3});
  const fr=t3Mat("#ffffff");
  function windowAt(x,y,z,ry){
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),fr); f.position.set(x,y,z); f.rotation.y=ry; g.add(f);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(0.85,0.85),win); p.position.set(x,y,z); p.rotation.y=ry;
    p.translateZ(0.01); g.add(p);
    const sh=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.12,0.3),t3Mat(o.roof)); sh.position.set(x,y-0.6,z); sh.rotation.y=ry; sh.translateZ(0.12); g.add(sh);
  }
  const fy=o.h>4.2?[1.7,o.h-1.1]:[Math.min(1.8,o.h-1.0)];
  fy.forEach(function(y,i){
    if(i===0){windowAt(-o.w/2+0.95,y,o.d/2+0.01,0); windowAt(o.w/2-0.95,y,o.d/2+0.01,0)}
    else windowAt(0,y,o.d/2+0.01,0);
    windowAt(o.w/2+0.01,y,0,Math.PI/2); windowAt(-o.w/2-0.01,y,0,-Math.PI/2);
  });
  if(o.awning){
    const aw=t3Canvas(128,64,function(g2,w,h){for(let i=0;i<8;i++){g2.fillStyle=i%2?"#fff":o.awning;g2.fillRect(i*16,0,16,h)}});
    const m=new THREE.Mesh(new THREE.BoxGeometry(o.w*0.8,0.08,1.2),new THREE.MeshStandardMaterial({map:aw,roughness:0.8}));
    m.position.set(0,2.75,o.d/2+0.55); m.rotation.x=0.32; m.castShadow=true; g.add(m);
  }
  S.add(g);
  t3Col({x:o.x,z:o.z,hw:o.w/2+0.2,hd:o.d/2+0.2,a:o.a||0,top:top,bot:0});
  L.mapHouses.push({x:o.x,z:o.z,w:o.w,d:o.d,a:o.a||0,c:o.body});
  return g;
}
function t3Mushroom(S,L,x,z,r,cap,dot){
  const g=new THREE.Group(); g.position.set(x,0,z);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(r*0.55,r*0.68,r*1.5,18),t3Mat("#fff6ee"));
  st.position.y=r*0.75; st.castShadow=st.receiveShadow=true; g.add(st); L.solid.push(st);
  const cp=new THREE.Mesh(new THREE.SphereGeometry(r,24,14,0,Math.PI*2,0,Math.PI/2),t3Mat(cap));
  cp.scale.set(1.15,0.8,1.15); cp.position.y=r*1.4; cp.castShadow=true; g.add(cp); L.solid.push(cp);
  for(let i=0;i<7;i++){const a=i*0.9, e=0.35+(i%3)*0.22;
    const d=new THREE.Mesh(new THREE.CircleGeometry(r*0.14,12),t3Mat(dot));
    const nx=Math.cos(a)*Math.sin(e*1.3), ny=Math.cos(e*1.3), nz=Math.sin(a)*Math.sin(e*1.3);
    d.position.set(nx*r*1.16,r*1.4+ny*r*0.81,nz*r*1.16); d.lookAt(nx*10,r*1.4+ny*10,nz*10); g.add(d)}
  const dr=new THREE.Mesh(new THREE.CircleGeometry(r*0.28,14,0,Math.PI),t3Mat("#b0607e")); dr.position.set(0,0.02,r*0.6+0.02);
  dr.scale.y=1.6; g.add(dr);
  const wn=new THREE.Mesh(new THREE.CircleGeometry(r*0.16,14),t3Mat("#fff1b8",{emissive:"#ffcf7a",emissiveIntensity:0.6}));
  wn.position.set(0,r*1.0,r*0.66); g.add(wn);
  S.add(g); t3Col({x:x,z:z,r:r*0.72,top:99,bot:0});
  L.mapHouses.push({x:x,z:z,w:r*1.4,d:r*1.4,a:0,c:cap,round:true});
}
function t3Tree(S,L,x,z,s,col,kind){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s);
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.24,2.2,8),t3Mat("#b07a8a"));
  tr.position.y=1.1; tr.castShadow=true; g.add(tr);
  if(kind===1){ /* cotton candy cloud tree */
    [[0,2.9,0,1.15],[0.7,2.6,0.3,0.8],[-0.65,2.7,-0.2,0.85],[0.1,3.6,-0.2,0.8]].forEach(function(b){
      const m=new THREE.Mesh(new THREE.IcosahedronGeometry(b[3],2),t3Mat(col,{roughness:0.95}));
      m.position.set(b[0],b[1],b[2]); m.castShadow=true; g.add(m)});
  } else if(kind===2){ /* swirl lollipop */
    const tx=t3Canvas(128,128,function(g2){g2.fillStyle="#fff";g2.fillRect(0,0,128,128);g2.lineWidth=14;g2.strokeStyle=col;
      g2.beginPath();for(let a=0;a<30;a+=0.1){const r=a*2.1;g2.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g2.stroke()});
    const m=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.36,28),[t3Mat(col),new THREE.MeshStandardMaterial({map:tx,roughness:0.5}),new THREE.MeshStandardMaterial({map:tx,roughness:0.5})]);
    m.rotation.x=Math.PI/2; m.position.y=3.0; m.castShadow=true; g.add(m);
    L.anim.push(function(tt){m.rotation.z=Math.sin(tt*0.8+x)*0.15});
  } else {
    const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),t3Mat(col,{flatShading:true,roughness:0.9}));
    m.position.y=3.0; m.scale.set(1,1.1,1); m.castShadow=true; g.add(m);
  }
  S.add(g); t3Col({x:x,z:z,r:0.32*s,top:99,bot:0});
}
function t3Cloud(S,L,x,y,z,r){
  const g=new THREE.Group(); g.position.set(x,y,z);
  const m=t3Mat("#ffffff",{roughness:1,emissive:"#efe3ff",emissiveIntensity:0.35});
  [[0,-0.25,0,r],[r*0.65,-0.3,0.2,r*0.7],[-r*0.6,-0.3,-0.15,r*0.72],[0.1,-0.3,r*0.6,r*0.65],[-0.1,-0.28,-r*0.6,r*0.62]].forEach(function(b){
    const s=new THREE.Mesh(new THREE.SphereGeometry(b[3],18,12),m); s.position.set(b[0],b[1],b[2]); s.scale.y=0.42; s.castShadow=true; g.add(s)});
  S.add(g);
  const c=t3Col({x:x,z:z,r:r*1.05,top:y,bot:y-0.55,cloud:g,by:y});
  L.anim.push(function(tt){const b=Math.sin(tt*1.1+x)*0.06; g.position.y=y+b; c.top=y+b; c.bot=y+b-0.55});
  return c;
}
function t3Lamp(S,x,z){
  const p=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.08,2.3,8),t3Mat("#fff3fa",{metalness:0.2,roughness:0.4}));
  p.position.set(x,1.15,z); p.castShadow=true; S.add(p);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.22,14,10),t3Mat("#fff6d0",{emissive:"#ffd98a",emissiveIntensity:1.3}));
  b.position.set(x,2.45,z); S.add(b);
  const c=new THREE.Mesh(new THREE.ConeGeometry(0.27,0.22,10),t3Mat("#ff8ec0")); c.position.set(x,2.7,z); S.add(c);
}
function t3Crate(S,x,y,z,s,col){
  const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),t3Mat(col));
  m.position.set(x,y+s/2,z); m.castShadow=m.receiveShadow=true; S.add(m); T3.L.solid.push(m);
  const bd=new THREE.Mesh(new THREE.BoxGeometry(s+0.04,0.1,s+0.04),t3Mat("#ffffff")); bd.position.set(x,y+s*0.5,z); S.add(bd);
  t3Col({x:x,z:z,hw:s/2,hd:s/2,a:0,top:y+s,bot:y});
}

/* ---------------- themes ---------------- */
const T3_THEME={};
T3_THEME[0]={
 name:"SQUISH VILLAGE",
 sky:["#8d7cf2","#d6a2ee","#ffc7d6","#ffe9d0"], fog:"#f6c6e2", hemi:["#fff0ff","#c58fd8"], sun:"#fff0dc",
 R:66, spawn:{x:0,z:34,yaw:Math.PI}, gateSpawn:{x:0,z:-44,yaw:0},
 hello:"Welcome to Squish Village! Walk anywhere you like. Swipe to look around!",
 map:function(m,sc,o){
  ctx.fillStyle="#8fd39a"; ctx.beginPath(); ctx.arc(o[0],o[1],70*sc,0,7); ctx.fill();
  ctx.strokeStyle="#ffd9e6"; ctx.lineWidth=4.5*sc; ctx.beginPath(); ctx.arc(o[0],o[1],29.7*sc,0,7); ctx.stroke();
  ctx.fillStyle="#ffd9e6"; ctx.beginPath(); ctx.arc(o[0],o[1],11*sc,0,7); ctx.fill();
  ctx.lineWidth=4.4*sc; ctx.beginPath(); ctx.moveTo(o[0],o[1]-58*sc); ctx.lineTo(o[0],o[1]+28*sc); ctx.moveTo(o[0]-28*sc,o[1]); ctx.lineTo(o[0]+28*sc,o[1]); ctx.stroke();
 },
 build:function(S,L){
  const R=66;
  /* the floating island */
  const gt=t3Grass("#a8e6a0","#6fbf86",["#ff8ec0","#ffffff","#c9a7ff","#ffd470"]); gt.repeat.set(16,16);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(R+4,72),new THREE.MeshStandardMaterial({map:gt,roughness:0.95}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
  const cliff=new THREE.Mesh(new THREE.CylinderGeometry(R+4,R*0.25,34,48,3,true),t3Mat("#c79ad8",{flatShading:true,roughness:1}));
  cliff.position.y=-17; S.add(cliff);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(R+4,0.6,8,72),t3Mat("#8fd39a")); lip.rotation.x=Math.PI/2; lip.position.y=-0.3; S.add(lip);
  /* cloud sea far below */
  const sea=new THREE.Mesh(new THREE.CircleGeometry(700,40),new THREE.MeshBasicMaterial({color:"#fbe2f0",fog:true}));
  sea.rotation.x=-Math.PI/2; sea.position.y=-40; S.add(sea);
  const cm=t3Mat("#ffffff",{roughness:1,emissive:"#ffe6f4",emissiveIntensity:0.5});
  const RR=t3Rng(21);
  for(let i=0;i<46;i++){const a=RR()*6.283, d=110+RR()*260, s=10+RR()*22;
    const b=new THREE.Mesh(new THREE.SphereGeometry(s,14,10),cm); b.position.set(Math.sin(a)*d,-38+RR()*10,Math.cos(a)*d); b.scale.y=0.45; S.add(b)}
  /* far floating islands and squishy hills */
  for(let i=0;i<9;i++){const a=i*0.7+0.3, d=150+(i%3)*45;
    const g=new THREE.Group(); g.position.set(Math.sin(a)*d,6+(i%4)*7,Math.cos(a)*d);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(9,9,1.4,20),t3Mat("#a8e6a0")); g.add(top);
    const bot=new THREE.Mesh(new THREE.ConeGeometry(9,14,18),t3Mat("#c79ad8",{flatShading:true})); bot.rotation.x=Math.PI; bot.position.y=-7.6; g.add(bot);
    for(let k=0;k<3;k++){const tr=new THREE.Mesh(new THREE.IcosahedronGeometry(2.4,1),t3Mat(["#ff9ed8","#c9a7ff","#ffd1ec"][k],{flatShading:true}));tr.position.set(-4+k*4,3.4,(k-1)*2.5);g.add(tr)}
    S.add(g); L.anim.push(function(tt){g.position.y+=Math.sin(tt*0.3+i)*0.004});
  }
  [[-90,-220,70,"#d9b8ff"],[60,-260,95,"#ffc0e0"],[220,-120,75,"#c9b2ff"],[-230,60,80,"#ffd0ea"],[120,230,70,"#e2c4ff"]].forEach(function(h){
    const m=new THREE.Mesh(new THREE.SphereGeometry(h[2],28,18),t3Mat(h[3],{roughness:1}));
    m.scale.y=0.62; m.position.set(h[0],-30,h[1]); S.add(m)});
  /* roads: plaza, ring road, four lanes */
  const ct=t3Cobble("#ffd9e6","#f6c8dc","#e3a9c6");
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(11,48),new THREE.MeshStandardMaterial({map:ct,roughness:0.85}));
  ct.repeat.set(5,5); plaza.rotation.x=-Math.PI/2; plaza.position.y=0.03; plaza.receiveShadow=true; S.add(plaza);
  const ct2=ct.clone(); ct2.needsUpdate=true; ct2.repeat.set(26,26);
  const ring=new THREE.Mesh(new THREE.RingGeometry(27.5,32,96),new THREE.MeshStandardMaterial({map:ct2,roughness:0.85}));
  ring.rotation.x=-Math.PI/2; ring.position.y=0.025; ring.receiveShadow=true; S.add(ring);
  [[0,1],[Math.PI/2,0],[Math.PI,0],[-Math.PI/2,0]].forEach(function(r){
    const len=r[0]===Math.PI?47:17, ct3=ct.clone(); ct3.needsUpdate=true; ct3.repeat.set(1.6,len/2.8);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,len),new THREE.MeshStandardMaterial({map:ct3,roughness:0.85}));
    m.rotation.x=-Math.PI/2; m.rotation.z=r[0]; const mid=10.5+len/2-0.5;
    m.position.set(Math.sin(r[0])*mid,0.028,Math.cos(r[0])*mid); m.receiveShadow=true; S.add(m)});
  /* the fountain with the big squishy on top */
  const stone=t3Mat("#fff3fa",{roughness:0.6}), water=t3Mat("#9fe6ff",{emissive:"#7fd2ff",emissiveIntensity:0.35,roughness:0.15,transparent:true,opacity:0.88});
  const f1=new THREE.Mesh(new THREE.CylinderGeometry(4.4,4.6,0.8,40),stone); f1.position.y=0.4; f1.castShadow=f1.receiveShadow=true; S.add(f1); L.solid.push(f1);
  const w1=new THREE.Mesh(new THREE.CylinderGeometry(4.0,4.0,0.1,40),water); w1.position.y=0.72; S.add(w1);
  const f2=new THREE.Mesh(new THREE.CylinderGeometry(0.7,1.0,2.4,20),stone); f2.position.y=1.6; f2.castShadow=true; S.add(f2);
  const f3=new THREE.Mesh(new THREE.CylinderGeometry(2.1,1.3,0.5,32),stone); f3.position.y=2.9; f3.castShadow=true; S.add(f3);
  const w2=new THREE.Mesh(new THREE.CylinderGeometry(1.85,1.85,0.08,32),water); w2.position.y=3.12; S.add(w2);
  const sq=new THREE.Mesh(new THREE.SphereGeometry(1.1,32,20),t3Mat("#ffb8d8",{roughness:0.45}));
  sq.scale.set(1.15,0.85,1.15); sq.position.y=4.05; sq.castShadow=true; S.add(sq);
  [-0.34,0.34].forEach(function(dx){const e=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),t3Mat("#3a1a3a"));e.position.set(dx,4.2,1.02);S.add(e);
    const ch=new THREE.Mesh(new THREE.CircleGeometry(0.14,12),t3Mat("#ff7fb0"));ch.position.set(dx*1.6,4.02,0.98);ch.rotation.y=dx*0.4;S.add(ch)});
  for(let i=0;i<5;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,8),t3Mat("#ffd1e6",{roughness:0.45}));
    p.position.set(-0.6+i*0.3,4.85-Math.abs(i-2)*0.08,0); S.add(p)}
  L.anim.push(function(tt){sq.scale.y=0.85+Math.sin(tt*2.2)*0.04; sq.scale.x=sq.scale.z=1.15-Math.sin(tt*2.2)*0.03});
  /* fountain spray */
  const DN=120, dg=new THREE.BufferGeometry(), dp=new Float32Array(DN*3), dv=[];
  for(let i=0;i<DN;i++){dp[i*3+1]=-9;dv.push({t:Math.random()*1.4,a:Math.random()*6.283})}
  dg.setAttribute("position",new THREE.BufferAttribute(dp,3));
  const drops=new THREE.Points(dg,new THREE.PointsMaterial({color:"#e6f8ff",size:0.16,transparent:true,opacity:0.85}));
  S.add(drops);
  L.anim.push(function(tt,dt){for(let i=0;i<DN;i++){const d=dv[i]; d.t+=dt; if(d.t>1.4){d.t=0;d.a=Math.random()*6.283}
    const r=0.3+d.t*1.0; dp[i*3]=Math.cos(d.a)*r; dp[i*3+2]=Math.sin(d.a)*r; dp[i*3+1]=4.9+d.t*3.4-d.t*d.t*4.2}
    dg.attributes.position.needsUpdate=true});
  t3Col({x:0,z:0,r:4.5,top:0.8,bot:0}); t3Col({x:0,z:0,r:1.0,top:3.15,bot:0}); t3Col({x:0,z:0,r:2.1,top:3.15,bot:2.65});
  /* houses round the village */
  const P=[["#ffd6ec","#ff7fb5","#ffffff"],["#e8dcff","#9b7ce8","#ffffff"],["#fff0c8","#ff9e7a","#ffffff"],["#d8f4ff","#7cb2f0","#ffffff"],
           ["#ffe0f0","#c76bd6","#fff3fa"],["#e6ffe8","#ff8ec0","#ffffff"],["#ffe6d6","#e86b8f","#ffffff"],["#f3e6ff","#ff9ed8","#ffffff"]];
  const out=[[25,7,6,5.2],[62,6.5,7,4.6],[110,7,6,5.6],[150,6,6,4.4],[205,7.5,6.5,3.6,1],[248,6,6,5.0],[292,8,7,4.8,0,"#c76bd6"],[330,6.5,6,4.4]];
  out.forEach(function(h,i){const a=h[0]*Math.PI/180, d=41, x=Math.sin(a)*d, z=Math.cos(a)*d;
    const p=P[i%P.length];
    t3House(S,L,{x:x,z:z,a:a+Math.PI,w:h[1],d:h[2],h:h[3],body:p[0],roof:p[1],trim:p[2],flat:!!h[4],awning:h[5]||(i%3===0?p[1]:null)})});
  [[45,"#ff8ec0"],[135,"#a87ef0"],[225,"#ff9e7a"],[315,"#7cb2f0"]].forEach(function(m,i){
    const a=m[0]*Math.PI/180; t3Mushroom(S,L,Math.sin(a)*19,Math.cos(a)*19,2.2+(i%2)*0.4,m[1],"#ffffff")});
  /* crates up to the roof terrace (house at 205 degrees) */
  {const a=205*Math.PI/180, d=36.4, x=Math.sin(a)*d, z=Math.cos(a)*d, sx=Math.cos(a), sz=-Math.sin(a);
   t3Crate(S,x+sx*2.6,0,z+sz*2.6,1.2,"#ffcf9e"); t3Crate(S,x+sx*1.1,0,z+sz*1.1,1.2,"#ffb8d8"); t3Crate(S,x+sx*1.1,1.2,z+sz*1.1,1.2,"#c9a7ff");}
  /* cloud steps up to the high cloud */
  const cx=-17, cz=-22, steps=[];
  for(let i=0;i<7;i++){const a=-0.4+i*0.95, r=i===6?2.3:1.7;
    steps.push(t3Cloud(S,L,cx+Math.sin(a)*6.5,1.0+i*1.08,cz+Math.cos(a)*6.5,r))}
  L.steps=steps;
  /* fence round the edge */
  const post=new THREE.InstancedMesh(new THREE.BoxGeometry(0.2,1.0,0.2),t3Mat("#ffffff"),150), mm=new THREE.Matrix4();
  for(let i=0;i<150;i++){const a=i/150*6.283; mm.makeTranslation(Math.sin(a)*(R+1.5),0.5,Math.cos(a)*(R+1.5)); post.setMatrixAt(i,mm)}
  post.castShadow=true; S.add(post);
  [0.45,0.85].forEach(function(y){const rl=new THREE.Mesh(new THREE.TorusGeometry(R+1.5,0.06,6,150),t3Mat("#ffd6ec")); rl.rotation.x=Math.PI/2; rl.position.y=y; S.add(rl)});
  /* trees, lamps, flower beds */
  const TR=t3Rng(5), tc=["#ff9ed8","#c9a7ff","#ffd1ec","#a8e6ff","#ffb38a"];
  let placed=0, tries=0;
  while(placed<46&&tries<900){tries++;
    const a=TR()*6.283, d=8+TR()*(R-9), x=Math.sin(a)*d, z=Math.cos(a)*d;
    if(d<13)continue; if(d>25.5&&d<34)continue;
    if(Math.abs(x)<4&&z<-9)continue; if(Math.abs(x)<3.6||Math.abs(z)<3.6)continue;
    if(t3Blocked(x,z,2.2))continue;
    if(Math.hypot(x-cx,z-cz)<9.5)continue;
    t3Tree(S,L,x,z,0.85+TR()*0.5,tc[placed%tc.length],placed%3); placed++}
  for(let i=0;i<16;i++){const a=i/16*6.283+0.2, d=i%2?26.5:33; const x=Math.sin(a)*d,z=Math.cos(a)*d; if(!t3Blocked(x,z,1))t3Lamp(S,x,z)}
  const fb=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22,0),t3Mat("#ffffff",{flatShading:true}),420);
  const col=new THREE.Color(), FR=t3Rng(77); let n=0;
  for(let i=0;i<420;i++){const a=FR()*6.283, d=12+FR()*(R-13), x=Math.sin(a)*d, z=Math.cos(a)*d;
    if((d>26&&d<33)||t3Blocked(x,z,0.6))continue;
    mm.makeTranslation(x,0.18,z); fb.setMatrixAt(n,mm); fb.setColorAt(n,col.setStyle(["#ff8ec0","#ffffff","#c9a7ff","#ffd470","#ff6fb5"][i%5])); n++}
  fb.count=n; S.add(fb);
  /* the star gate */
  t3Gate(S,L,0,-56,WORLDS[0].tint,0);
  /* the dress-up mirror in front of the boutique */
  {const a=292*Math.PI/180, x=Math.sin(a)*35.2, z=Math.cos(a)*35.2; t3Mirror(S,L,x,z,a+Math.PI)}
  /* where everyone stands */
  const pa=62*Math.PI/180, ba=0.75;
  L.pal={x:Math.sin(pa)*35,z:Math.cos(pa)*35}; L.buddy={x:Math.sin(ba)*7.2,z:Math.cos(ba)*7.2};
  /* squishies to find, and the lost teacup up on the high cloud */
  const ra=205*Math.PI/180, rx=Math.sin(ra)*41, rz=Math.cos(ra)*41;
  L.sq=[{x:22,y:0.55,z:24},{x:steps[3].x,y:steps[3].top+0.55,z:steps[3].z},{x:rx,y:3.6+0.55,z:rz},
        {x:Math.sin(250*Math.PI/180)*55,y:0.55,z:Math.cos(250*Math.PI/180)*55},{x:24,y:0.55,z:-46}];
  L.item={x:steps[6].x,y:steps[6].top+0.7,z:steps[6].z};
 }
};
/* ---------------- Frosty Peaks: a snowy valley with the lodge ---------------- */
function t3SnowTex(){
  const tx=t3Canvas(512,512,function(g,w,h){
    g.fillStyle="#f3f7ff"; g.fillRect(0,0,w,h); const R=t3Rng(11);
    for(let i=0;i<1800;i++){g.fillStyle=R()<0.6?"rgba(150,185,235,.16)":"rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(R()*w,R()*h,2+R()*7,1+R()*3,R()*3,0,7); g.fill()}
    for(let i=0;i<160;i++){g.fillStyle="rgba(200,230,255,.9)"; g.fillRect(R()*w,R()*h,1.5,1.5)}
  }); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx;
}
function t3Pine(S,L,x,z,s){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s);
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.26,1.4,8),t3Mat("#7a5238")); tr.position.y=0.7; tr.castShadow=true; g.add(tr);
  const gm=t3Mat("#2f6f5e",{flatShading:true,roughness:0.9}), sm=t3Mat("#ffffff",{flatShading:true,roughness:0.85});
  [[1.7,1.9,1.4],[1.35,1.6,2.5],[0.95,1.4,3.5]].forEach(function(c){
    const m=new THREE.Mesh(new THREE.ConeGeometry(c[0],c[1],8),gm); m.position.y=c[2]; m.castShadow=true; g.add(m);
    const sn=new THREE.Mesh(new THREE.ConeGeometry(c[0]*0.62,c[1]*0.5,8),sm); sn.position.y=c[2]+c[1]*0.27; g.add(sn)});
  S.add(g); t3Col({x:x,z:z,r:0.35*s,top:99,bot:0});
}
function t3Snowman(S,L,x,z,a){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=a;
  const w=t3Mat("#ffffff",{roughness:0.9});
  [[0.75,0.7],[0.55,1.75],[0.4,2.55]].forEach(function(b){const m=new THREE.Mesh(new THREE.SphereGeometry(b[0],20,14),w); m.position.y=b[1]; m.castShadow=true; g.add(m)});
  const c=t3Mat("#2a1d33");
  [-0.14,0.14].forEach(function(dx){const e=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),c); e.position.set(dx,2.65,0.36); g.add(e)});
  const n=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.42,10),t3Mat("#ff8a3c")); n.rotation.x=Math.PI/2; n.position.set(0,2.55,0.55); g.add(n);
  const h=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.3,0.45,16),t3Mat("#6b3f8f")); h.position.y=3.05; g.add(h);
  const hb=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,0.06,18),t3Mat("#6b3f8f")); hb.position.y=2.85; g.add(hb);
  const sc=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.1,8,20),t3Mat("#ff5aa8")); sc.rotation.x=Math.PI/2; sc.position.y=2.2; g.add(sc);
  S.add(g); t3Col({x:x,z:z,r:0.8,top:99,bot:0});
}
function t3LogTex(){
  const tx=t3Canvas(256,256,function(g){for(let i=0;i<8;i++){const y=i*32; const gr=g.createLinearGradient(0,y,0,y+32);
    gr.addColorStop(0,"#b07a52");gr.addColorStop(.5,"#8f5a3a");gr.addColorStop(1,"#6b402a");g.fillStyle=gr;g.fillRect(0,y,256,32);
    g.fillStyle="rgba(255,230,200,.15)";g.fillRect(0,y+4,256,3)}});
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx;
}
function t3Cabin(S,L,o){
  const g=new THREE.Group(); g.position.set(o.x,0,o.z); g.rotation.y=o.a||0;
  const lt=T3.logTex||(T3.logTex=t3LogTex()), lm=new THREE.MeshStandardMaterial({map:lt,roughness:0.85});
  const body=new THREE.Mesh(new THREE.BoxGeometry(o.w,o.h,o.d),lm); body.position.y=o.h/2; body.castShadow=body.receiveShadow=true; g.add(body); L.solid.push(body);
  const ang=0.62, hs=o.d/2+0.55, sw=hs/Math.cos(ang), wood=t3Mat("#6b402a"), snow=t3Mat("#ffffff",{roughness:0.8});
  [-1,1].forEach(function(sd){
    const r=new THREE.Mesh(new THREE.BoxGeometry(o.w+1.0,0.32,sw),[wood,wood,snow,wood,wood,wood]);
    r.position.set(0,o.h+hs/2*Math.tan(ang),sd*hs/2); r.rotation.x=sd*ang; r.castShadow=true; g.add(r); L.solid.push(r)});
  const tri=new THREE.Shape(); tri.moveTo(-o.d/2,0); tri.lineTo(o.d/2,0); tri.lineTo(0,o.d/2*Math.tan(ang)); tri.closePath();
  [-1,1].forEach(function(sd){const m=new THREE.Mesh(new THREE.ShapeGeometry(tri),t3Mat("#8f5a3a",{side:THREE.DoubleSide})); m.rotation.y=Math.PI/2; m.position.set(sd*o.w/2,o.h,0); g.add(m)});
  const ch=new THREE.Mesh(new THREE.BoxGeometry(0.9,2.6,0.9),t3Mat("#9a8fa8",{roughness:1})); ch.position.set(o.w*0.28,o.h+1.2,-o.d*0.18); ch.castShadow=true; g.add(ch);
  const cs=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.25,1.0),snow); cs.position.set(o.w*0.28,o.h+2.55,-o.d*0.18); g.add(cs);
  const win=t3Mat("#ffe7a8",{emissive:"#ffb347",emissiveIntensity:0.9,roughness:0.3}), fr=t3Mat("#ffffff");
  function wnd(x,y,z,ry){const f=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),fr); f.position.set(x,y,z); f.rotation.y=ry; g.add(f);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(0.95,0.95),win); p.position.set(x,y,z); p.rotation.y=ry; p.translateZ(0.01); g.add(p);
    const c1=new THREE.Mesh(new THREE.PlaneGeometry(0.08,0.95),fr); c1.position.set(x,y,z); c1.rotation.y=ry; c1.translateZ(0.02); g.add(c1);
    const sl=new THREE.Mesh(new THREE.BoxGeometry(1.3,0.16,0.3),snow); sl.position.set(x,y-0.62,z); sl.rotation.y=ry; sl.translateZ(0.1); g.add(sl)}
  const fz=o.d/2+0.01;
  wnd(-o.w/2+1.2,1.8,fz,0); wnd(o.w/2-1.2,1.8,fz,0); if(o.w>9){wnd(-o.w/2+3.2,1.8,fz,0); wnd(o.w/2-3.2,1.8,fz,0)}
  wnd(o.w/2+0.01,1.8,0,Math.PI/2); wnd(-o.w/2-0.01,1.8,0,-Math.PI/2);
  const door=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.2),t3Mat("#5a3420")); door.position.set(0,1.1,fz); g.add(door);
  const wr=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.09,8,18),t3Mat("#2f8f5e")); wr.position.set(0,1.75,fz+0.05); g.add(wr);
  const bw=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),t3Mat("#ff3f6a")); bw.position.set(0,1.45,fz+0.1); g.add(bw);
  if(o.porch){
    const deck=new THREE.Mesh(new THREE.BoxGeometry(o.w,0.4,2.8),t3Mat("#9a6a46")); deck.position.set(0,0.2,o.d/2+1.4); deck.receiveShadow=deck.castShadow=true; g.add(deck);
    [-o.w/2+0.3,o.w/2-0.3,-1.2,1.2].forEach(function(x){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.6,8),wood); p.position.set(x,1.5,o.d/2+2.6); p.castShadow=true; g.add(p)});
    const pr=new THREE.Mesh(new THREE.BoxGeometry(o.w+0.4,0.25,3.2),[wood,wood,snow,wood,wood,wood]); pr.position.set(0,2.85,o.d/2+1.5); pr.rotation.x=0.12; pr.castShadow=true; g.add(pr);
    [-2.2,2.2].forEach(function(x){const l=new THREE.Mesh(new THREE.SphereGeometry(0.2,12,8),t3Mat("#fff3c4",{emissive:"#ffb347",emissiveIntensity:1.6})); l.position.set(x,2.4,o.d/2+2.55); g.add(l)});
    const pl=new THREE.PointLight("#ffb347",14,14,1.6); pl.position.set(0,2.2,o.d/2+2); g.add(pl);
    const sg=t3Label(o.sign||"LODGE","#ffe7a8"); sg.position.set(0,o.h+o.d/2*Math.tan(ang)+1.2,o.d/2); sg.scale.set(4.2,0.8,1); g.add(sg);
  }
  /* chimney smoke */
  const sm=[]; const st=T3.puff||(T3.puff=t3Canvas(64,64,function(g2){const r=g2.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,"rgba(255,255,255,.85)");r.addColorStop(1,"rgba(255,255,255,0)");g2.fillStyle=r;g2.fillRect(0,0,64,64)}));
  for(let i=0;i<5;i++){const p=t3Sprite(st,1,1,0.5); p.material.alphaTest=0; p.material.depthWrite=false; p.material.transparent=true; g.add(p); sm.push(p)}
  L.anim.push(function(tt){sm.forEach(function(p,i){const q=(tt*0.25+i/5)%1; p.position.set(o.w*0.28+Math.sin(q*6+i)*0.4,o.h+2.8+q*4,-o.d*0.18); const k=0.8+q*2; p.scale.set(k,k,1); p.material.opacity=0.75*(1-q)})});
  S.add(g);
  t3Col({x:o.x,z:o.z,hw:o.w/2+0.2,hd:o.d/2+0.2,a:o.a||0,top:99,bot:0});
  if(o.porch){const ca=Math.cos(o.a||0),sa=Math.sin(o.a||0),lz=o.d/2+1.4; t3Col({x:o.x+sa*lz,z:o.z+ca*lz,hw:o.w/2,hd:1.4,a:o.a||0,top:0.4,bot:0})}
  L.mapHouses.push({x:o.x,z:o.z,w:o.w,d:o.d,a:o.a||0,c:"#b07a52"});
}
function t3IcePillar(S,L,x,y,z,r){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.08,y,6),new THREE.MeshStandardMaterial({color:"#cdefff",emissive:"#8fd0ff",emissiveIntensity:0.25,roughness:0.1,metalness:0.1,transparent:true,opacity:0.9,flatShading:true}));
  m.position.set(x,y/2,z); m.castShadow=true; S.add(m); L.solid.push(m);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*1.02,r*1.02,0.18,6),t3Mat("#ffffff")); cap.position.set(x,y+0.05,z); S.add(cap);
  return t3Col({x:x,z:z,r:r*0.95,top:y+0.14,bot:0});
}
T3_THEME[5]={
 name:"FROSTY PEAKS",exp:0.8, 
 sky:["#6f8ee8","#b9c8f4","#ffd6e6","#fff0f4"], fog:"#e3e8fb", hemi:["#f2f6ff","#9fb0d8"], sun:"#fff2e2",
 R:66, spawn:{x:0,z:36,yaw:Math.PI}, gateSpawn:{x:0,z:-46,yaw:0}, ice:{x:0,z:-2,r:12.5},
 hello:"Welcome to Frosty Peaks! The pond is real ice, so you'll slide. Swipe to look around!",
 map:function(m,sc,o){
  ctx.fillStyle="#f3f7ff"; ctx.beginPath(); ctx.arc(o[0],o[1],70*sc,0,7); ctx.fill();
  const p=m(0,-2); ctx.fillStyle="#bfe6ff"; ctx.beginPath(); ctx.arc(p[0],p[1],12.5*sc,0,7); ctx.fill();
  ctx.strokeStyle="#d8cde6"; ctx.lineWidth=3.6*sc; ctx.beginPath(); ctx.arc(p[0],p[1],16*sc,0,7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(o[0],o[1]+36*sc); ctx.lineTo(o[0],o[1]+18*sc); ctx.moveTo(o[0],o[1]-18*sc); ctx.lineTo(o[0],o[1]-54*sc); ctx.stroke();
 },
 build:function(S,L){
  const R=66;
  const st=t3SnowTex(); st.repeat.set(14,14);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(400,72),new THREE.MeshStandardMaterial({map:st,roughness:0.9}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
  /* mountains all round */
  const RR=t3Rng(55), mw=t3Mat("#f6f8ff",{flatShading:true,roughness:0.9}), mb=t3Mat("#a9b8e6",{flatShading:true,roughness:1});
  for(let i=0;i<22;i++){const a=i/22*6.283+RR()*0.2, d=120+RR()*90, h=50+RR()*70, r=40+RR()*30;
    const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),i%3?mw:mb); m.position.set(Math.sin(a)*d,h/2-2,Math.cos(a)*d); m.rotation.y=RR()*3; S.add(m);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(r*0.42,h*0.42,7),mw); cap.position.set(m.position.x,h*0.79-2,m.position.z); cap.rotation.y=m.rotation.y; S.add(cap)}
  /* snowbank edge */
  const bank=new THREE.Mesh(new THREE.TorusGeometry(R+3,2.2,10,90),t3Mat("#ffffff",{roughness:0.95})); bank.rotation.x=Math.PI/2; bank.scale.z=0.55; S.add(bank);
  /* the frozen pond */
  const it=t3Canvas(512,512,function(g){g.fillStyle="#cfeeff";g.fillRect(0,0,512,512);const R2=t3Rng(9);
    for(let i=0;i<70;i++){g.strokeStyle="rgba(255,255,255,"+(0.3+R2()*0.4)+")";g.lineWidth=1+R2()*2;g.beginPath();const cx=R2()*512,cy=R2()*512,rr=40+R2()*160,a0=R2()*6;g.arc(cx,cy,rr,a0,a0+0.6+R2());g.stroke()}
    for(let i=0;i<40;i++){g.fillStyle="rgba(160,210,255,.35)";g.beginPath();g.arc(R2()*512,R2()*512,8+R2()*30,0,7);g.fill()}});
  const pond=new THREE.Mesh(new THREE.CircleGeometry(12.5,48),new THREE.MeshStandardMaterial({map:it,roughness:0.06,metalness:0.15,emissive:"#9fd8ff",emissiveIntensity:0.12}));
  pond.rotation.x=-Math.PI/2; pond.position.set(0,0.03,-2); pond.receiveShadow=true; S.add(pond);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(12.9,0.45,8,60),t3Mat("#ffffff")); rim.rotation.x=Math.PI/2; rim.scale.z=0.5; rim.position.set(0,0.05,-2); S.add(rim);
  /* trodden paths */
  const pt=t3Canvas(128,128,function(g){g.fillStyle="#e6def0";g.fillRect(0,0,128,128);const R2=t3Rng(2);for(let i=0;i<120;i++){g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.ellipse(R2()*128,R2()*128,4,2.5,R2()*3,0,7);g.fill()}});
  pt.wrapS=pt.wrapT=THREE.RepeatWrapping;
  const ring=new THREE.Mesh(new THREE.RingGeometry(14.6,17.4,80),new THREE.MeshStandardMaterial({map:pt,roughness:0.95})); pt.repeat.set(10,10);
  ring.rotation.x=-Math.PI/2; ring.position.set(0,0.025,-2); ring.receiveShadow=true; S.add(ring);
  [[0,26,20],[0,-36,36]].forEach(function(r){const t2=pt.clone(); t2.needsUpdate=true; t2.repeat.set(1.2,r[2]/4);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,r[2]),new THREE.MeshStandardMaterial({map:t2,roughness:0.95})); m.rotation.x=-Math.PI/2; m.position.set(r[0],0.028,r[1]); m.receiveShadow=true; S.add(m)});
  /* the lodge and chalets */
  const la=300*Math.PI/180; t3Cabin(S,L,{x:Math.sin(la)*38,z:Math.cos(la)*38,a:la+Math.PI,w:12,d:9,h:5.0,porch:true,sign:"FROSTY LODGE"});
  [[30,"#ff8ec0"],[75],[118],[160,0,1],[205],[250,"#7cb2f0"]].forEach(function(c,i){const a=c[0]*Math.PI/180, d=40;
    if(c[2]) t3House(S,L,{x:Math.sin(a)*d,z:Math.cos(a)*d,a:a+Math.PI,w:7,d:6,h:3.6,body:"#c99a74",roof:"#ffffff",trim:"#ffffff",flat:true,door:"#5a3420"});
    else t3Cabin(S,L,{x:Math.sin(a)*d,z:Math.cos(a)*d,a:a+Math.PI,w:6.5,d:5.5,h:3.6})});
  {const a=160*Math.PI/180, d=35.4, x=Math.sin(a)*d, z=Math.cos(a)*d, sx=Math.cos(a), sz=-Math.sin(a);
   t3Crate(S,x+sx*2.6,0,z+sz*2.6,1.2,"#cdefff"); t3Crate(S,x+sx*1.1,0,z+sz*1.1,1.2,"#ffffff"); t3Crate(S,x+sx*1.1,1.2,z+sz*1.1,1.2,"#cdefff");}
  /* igloo */
  {const g=new THREE.Group(); g.position.set(-26,0,16); g.rotation.y=0.9;
   const ig=new THREE.Mesh(new THREE.SphereGeometry(3,24,14,0,6.283,0,Math.PI/2),t3Mat("#f4f9ff",{roughness:0.6})); ig.castShadow=true; g.add(ig); L.solid.push(ig);
   const tn=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,2,16,1,false,0,Math.PI),t3Mat("#f4f9ff")); tn.rotation.x=Math.PI/2; tn.rotation.z=Math.PI/2; tn.position.set(0,0,3); g.add(tn);
   const dk=new THREE.Mesh(new THREE.CircleGeometry(0.95,16,0,Math.PI),t3Mat("#3a4a7a")); dk.position.set(0,0.02,4.01); g.add(dk);
   for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.TorusGeometry(3.01-i*0.15,0.03,4,40,Math.PI),t3Mat("#d6e6ff")); l.position.y=i*0.6; l.scale.set(1,1,1); l.rotation.x=0; g.add(l)}
   S.add(g); t3Col({x:-26,z:16,r:3.2,top:99,bot:0}); L.mapHouses.push({x:-26,z:16,w:6,d:6,a:0,c:"#ffffff",round:true})}
  /* snowmen */
  [[10,22,0.4],[-14,-22,2.2],[24,-34,3.5],[-36,-4,1.4]].forEach(function(s){t3Snowman(S,L,s[0],s[1],s[2])});
  /* ice pillars up to the pearl necklace */
  const cx=24, cz=-16, steps=[];
  for(let i=0;i<7;i++){const a=2.2+i*0.92, r=i===6?2.2:1.6; steps.push(t3IcePillar(S,L,cx+Math.sin(a)*6.4,1.0+i*1.08,cz+Math.cos(a)*6.4,r))}
  L.steps=steps;
  /* pine forest */
  const TR=t3Rng(8); let placed=0, tries=0;
  while(placed<70&&tries<1400){tries++; const a=TR()*6.283, d=17+TR()*(R-18), x=Math.sin(a)*d, z=Math.cos(a)*d;
    if(Math.abs(x)<3.5&&(z>14||z<-17))continue; if(t3Blocked(x,z,2.4))continue; if(Math.hypot(x-cx,z-cz)<9.5)continue; if(Math.hypot(x,z+2)<18)continue;
    t3Pine(S,L,x,z,0.85+TR()*0.7); placed++}
  for(let i=0;i<14;i++){const a=i/14*6.283+0.1, d=i%2?19:30, x=Math.sin(a)*d, z=Math.cos(a)*d-2; if(!t3Blocked(x,z,1))t3Lamp(S,x,z)}
  /* ski lift on the far slope */
  {const g=new THREE.Group(); const p0=new THREE.Vector3(30,0,-58), p1=new THREE.Vector3(95,40,-150);
   for(let i=0;i<=5;i++){const q=i/5, x=p0.x+(p1.x-p0.x)*q, z=p0.z+(p1.z-p0.z)*q, y=p0.y+(p1.y-p0.y)*q;
     const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,9,8),t3Mat("#7d6b9e")); tw.position.set(x,y+4.5,z); g.add(tw)}
   const chairs=[]; for(let i=0;i<10;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.9,0.9),t3Mat(["#ff5aa8","#5fc8ff","#ffd23f"][i%3])); g.add(c); chairs.push(c)}
   S.add(g); L.anim.push(function(tt){chairs.forEach(function(c,i){const q=((tt*0.02)+i/10)%1; c.position.set(p0.x+(p1.x-p0.x)*q,p0.y+(p1.y-p0.y)*q+7.5,p0.z+(p1.z-p0.z)*q)})})}
  /* falling snow */
  const SN=700, sg=new THREE.BufferGeometry(), sp=new Float32Array(SN*3), R3n=t3Rng(4);
  for(let i=0;i<SN;i++){sp[i*3]=(R3n()-0.5)*60;sp[i*3+1]=R3n()*24;sp[i*3+2]=(R3n()-0.5)*60}
  sg.setAttribute("position",new THREE.BufferAttribute(sp,3));
  const flake=t3Canvas(32,32,function(g){const r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,32,32)});
  const snow=new THREE.Points(sg,new THREE.PointsMaterial({size:0.18,map:flake,transparent:true,depthWrite:false})); snow.frustumCulled=false; S.add(snow);
  L.anim.push(function(tt,dt){const P=T3.P; if(!P)return; for(let i=0;i<SN;i++){let y=sp[i*3+1]-dt*(1.2+(i%5)*0.25); if(y<0)y+=24; sp[i*3+1]=y; sp[i*3]+=Math.sin(tt*0.7+i)*dt*0.3}
    snow.position.set(Math.round(P.x/60)*60,0,Math.round(P.z/60)*60); sg.attributes.position.needsUpdate=true;
    /* wrap flakes round her so it always snows where she is */
    for(let i=0;i<SN;i+=1){const wx=sp[i*3]+snow.position.x-P.x, wz=sp[i*3+2]+snow.position.z-P.z; if(wx>30)sp[i*3]-=60; if(wx<-30)sp[i*3]+=60; if(wz>30)sp[i*3+2]-=60; if(wz<-30)sp[i*3+2]+=60}});
  t3Gate(S,L,0,-58,WORLDS[5].tint,5);
  {const a=250*Math.PI/180, x=Math.sin(a)*34.6, z=Math.cos(a)*34.6; t3Mirror(S,L,x,z,a+Math.PI)}
  const pa=la, pd=29.5; L.pal={x:Math.sin(pa)*pd,z:Math.cos(pa)*pd}; L.buddy={x:7,z:14};
  const ra=160*Math.PI/180;
  L.sq=[{x:0,y:0.55,z:-2},{x:steps[3].x,y:steps[3].top+0.55,z:steps[3].z},{x:Math.sin(ra)*40,y:3.6+0.55,z:Math.cos(ra)*40},
        {x:-31,y:0.55,z:20},{x:-40,y:0.55,z:-36}];
  L.item={x:steps[6].x,y:steps[6].top+0.7,z:steps[6].z};
 }
};
/* ---------------- the other towns: one layout, each with its own look ---------------- */
function t3Tower(S,L,x,z,r,h,body,roof){
  const g=new THREE.Group(); g.position.set(x,0,z);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,h,20),t3Mat(body)); b.position.y=h/2; b.castShadow=b.receiveShadow=true; g.add(b); L.solid.push(b);
  const rf=new THREE.Mesh(new THREE.ConeGeometry(r*1.25,h*0.7,20),t3Mat(roof)); rf.position.y=h+h*0.35; rf.castShadow=true; g.add(rf);
  const fl=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.35,0.02),t3Mat("#ffd23f")); fl.position.set(0.3,h+h*0.7+0.6,0); g.add(fl);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1,6),t3Mat("#ffffff")); pole.position.set(0,h+h*0.7+0.4,0); g.add(pole);
  const win=t3Mat("#fff1b8",{emissive:"#ffcf7a",emissiveIntensity:0.7});
  for(let k=0;k<4;k++){const a=k*Math.PI/2+0.4, w=new THREE.Mesh(new THREE.CircleGeometry(0.4,16),win); w.position.set(Math.sin(a)*(r+0.01),h*0.62,Math.cos(a)*(r+0.01)); w.rotation.y=a; g.add(w)}
  const d=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.9),t3Mat("#9a5a8a")); d.position.set(0,0.95,r+0.02); g.add(d);
  S.add(g); t3Col({x:x,z:z,r:r+0.1,top:99,bot:0}); L.mapHouses.push({x:x,z:z,w:r*2,d:r*2,a:0,c:body,round:true});
  return g;
}
function t3Pillar(S,L,x,y,z,r,kind,col){
  let m;
  if(kind==="hay"){m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y,18),t3Mat("#f2cf6b",{roughness:1}));
    for(let k=1;k<y;k+=0.6){const b=new THREE.Mesh(new THREE.TorusGeometry(r+0.01,0.04,4,24),t3Mat("#c9a03e")); b.rotation.x=Math.PI/2; b.position.set(x,k,z); S.add(b)}}
  else if(kind==="tire"){m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y,18),t3Mat("#3a2a4a",{roughness:0.8}));
    for(let k=0.25;k<y;k+=0.5){const b=new THREE.Mesh(new THREE.TorusGeometry(r+0.02,0.09,6,24),t3Mat(col||"#ff5aa8")); b.rotation.x=Math.PI/2; b.position.set(x,k,z); S.add(b)}}
  else if(kind==="gift"){m=new THREE.Mesh(new THREE.BoxGeometry(r*1.6,y,r*1.6),t3Mat(col||"#ff8ec0"));
    const rb=new THREE.Mesh(new THREE.BoxGeometry(r*1.62,y,0.25),t3Mat("#ffffff")); rb.position.set(x,y/2,z); S.add(rb);
    const rb2=new THREE.Mesh(new THREE.BoxGeometry(0.25,y,r*1.62),t3Mat("#ffffff")); rb2.position.set(x,y/2,z); S.add(rb2)}
  else {m=new THREE.Mesh(new THREE.CylinderGeometry(r*0.35,r*0.45,y,12),t3Mat("#fff6ee"));
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*1.1,r*0.9,0.45,24),t3Mat(col||"#ff8ec0",{emissive:col||"#ff8ec0",emissiveIntensity:0.25})); cap.position.set(x,y,z); cap.castShadow=true; S.add(cap)}
  m.position.set(x,y/2,z); m.castShadow=true; S.add(m); L.solid.push(m);
  return t3Col({x:x,z:z,r:kind==="gift"?r*0.8:r*0.95,top:kind==="mush"?y+0.22:y,bot:0});
}
function t3Generic(S,L,C,w){
  const R=66;
  const gt=t3Grass(C.grass[0],C.grass[1],C.flowers); gt.repeat.set(16,16);
  const gm=new THREE.MeshStandardMaterial({map:gt,roughness:0.95});
  if(C.floating){
    const ground=new THREE.Mesh(new THREE.CircleGeometry(R+4,72),gm); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
    const cliff=new THREE.Mesh(new THREE.CylinderGeometry(R+4,R*0.25,34,48,3,true),t3Mat(C.cliff,{flatShading:true,roughness:1})); cliff.position.y=-17; S.add(cliff);
    const sea=new THREE.Mesh(new THREE.CircleGeometry(700,40),new THREE.MeshBasicMaterial({color:C.sea||"#ffffff"})); sea.rotation.x=-Math.PI/2; sea.position.y=-40; S.add(sea);
    const cm=t3Mat("#ffffff",{roughness:1,emissive:C.sea||"#ffffff",emissiveIntensity:0.5}), RR=t3Rng(21);
    for(let i=0;i<46;i++){const a=RR()*6.283, d=110+RR()*260, s=10+RR()*22; const b=new THREE.Mesh(new THREE.SphereGeometry(s,14,10),cm); b.position.set(Math.sin(a)*d,-38+RR()*10,Math.cos(a)*d); b.scale.y=0.45; S.add(b)}
  } else {
    gt.repeat.set(16,16); const big=gt.clone(); big.needsUpdate=true; big.repeat.set(90,90);
    const ground=new THREE.Mesh(new THREE.CircleGeometry(420,72),new THREE.MeshStandardMaterial({map:big,roughness:0.95})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
    const RR=t3Rng(33);
    for(let i=0;i<16;i++){const a=i/16*6.283+RR()*0.3, d=150+RR()*90, r=40+RR()*40;
      const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,14),t3Mat(C.hills[i%C.hills.length],{roughness:1})); m.scale.y=0.5+RR()*0.3; m.position.set(Math.sin(a)*d,-6,Math.cos(a)*d); S.add(m)}
  }
  /* fence */
  const post=new THREE.InstancedMesh(new THREE.BoxGeometry(0.2,1.0,0.2),t3Mat(C.fence||"#ffffff"),150), mm=new THREE.Matrix4();
  for(let i=0;i<150;i++){const a=i/150*6.283; mm.makeTranslation(Math.sin(a)*(R+1.5),0.5,Math.cos(a)*(R+1.5)); post.setMatrixAt(i,mm)}
  post.castShadow=true; S.add(post);
  [0.45,0.85].forEach(function(y){const rl=new THREE.Mesh(new THREE.TorusGeometry(R+1.5,0.06,6,150),t3Mat(C.rail||"#ffd6ec")); rl.rotation.x=Math.PI/2; rl.position.y=y; S.add(rl)});
  /* roads */
  const ct=t3Cobble(C.cobble[0],C.cobble[1],C.cobble[2]);
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(11,48),new THREE.MeshStandardMaterial({map:ct,roughness:0.85})); ct.repeat.set(5,5);
  plaza.rotation.x=-Math.PI/2; plaza.position.y=0.03; plaza.receiveShadow=true; S.add(plaza);
  const ct2=ct.clone(); ct2.needsUpdate=true; ct2.repeat.set(26,26);
  const ring=new THREE.Mesh(new THREE.RingGeometry(27.5,32,96),new THREE.MeshStandardMaterial({map:ct2,roughness:0.85})); ring.rotation.x=-Math.PI/2; ring.position.y=0.025; ring.receiveShadow=true; S.add(ring);
  [0,Math.PI/2,Math.PI,-Math.PI/2].forEach(function(r){const len=r===Math.PI?47:17, ct3=ct.clone(); ct3.needsUpdate=true; ct3.repeat.set(1.6,len/2.8);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,len),new THREE.MeshStandardMaterial({map:ct3,roughness:0.85})); m.rotation.x=-Math.PI/2; m.rotation.z=r; const mid=10.5+len/2-0.5;
    m.position.set(Math.sin(r)*mid,0.028,Math.cos(r)*mid); m.receiveShadow=true; S.add(m)});
  /* the big thing in the middle */
  C.center(S,L);
  /* houses */
  const out=[[25,7,6,5.2],[62,6.5,7,4.6],[110,7,6,5.6],[150,6,6,4.4],[205,7.5,6.5,3.6,1],[248,6,6,5.0],[292,8,7,4.8,0,1],[330,6.5,6,4.4]];
  out.forEach(function(h,i){const a=h[0]*Math.PI/180, d=41, x=Math.sin(a)*d, z=Math.cos(a)*d, p=C.pal[i%C.pal.length];
    if(C.house&&!h[4])C.house(S,L,{x:x,z:z,a:a+Math.PI,w:h[1],d:h[2],h:h[3],i:i,shop:!!h[5]});
    else t3House(S,L,{x:x,z:z,a:a+Math.PI,w:h[1],d:h[2],h:h[3],body:p[0],roof:p[1],trim:p[2]||"#ffffff",flat:!!h[4],awning:(h[5]||i%3===0)?p[1]:null})});
  [45,135,225,315].forEach(function(m,i){const a=m*Math.PI/180; C.inner(S,L,Math.sin(a)*19,Math.cos(a)*19,i)});
  {const a=205*Math.PI/180, d=36.4, x=Math.sin(a)*d, z=Math.cos(a)*d, sx=Math.cos(a), sz=-Math.sin(a);
   t3Crate(S,x+sx*2.6,0,z+sz*2.6,1.2,C.crate[0]); t3Crate(S,x+sx*1.1,0,z+sz*1.1,1.2,C.crate[1]); t3Crate(S,x+sx*1.1,1.2,z+sz*1.1,1.2,C.crate[0]);}
  const cx=-17, cz=-22, steps=[];
  for(let i=0;i<7;i++){const a=-0.4+i*0.95, r=i===6?2.3:1.7, x=cx+Math.sin(a)*6.5, y=1.0+i*1.08, z=cz+Math.cos(a)*6.5;
    steps.push(C.step?C.step(S,L,x,y,z,r,i):t3Cloud(S,L,x,y,z,r))}
  L.steps=steps;
  if(C.extra)C.extra(S,L);
  const TR=t3Rng(5+w); let placed=0, tries=0;
  while(placed<(C.trees||46)&&tries<1000){tries++;
    const a=TR()*6.283, d=8+TR()*(R-9), x=Math.sin(a)*d, z=Math.cos(a)*d;
    if(d<13)continue; if(d>25.5&&d<34)continue; if(Math.abs(x)<4&&z<-9)continue; if(Math.abs(x)<3.6||Math.abs(z)<3.6)continue;
    if(t3Blocked(x,z,2.2))continue; if(Math.hypot(x-cx,z-cz)<9.5)continue;
    C.tree(S,L,x,z,0.85+TR()*0.5,placed); placed++}
  for(let i=0;i<16;i++){const a=i/16*6.283+0.2, d=i%2?26.5:33, x=Math.sin(a)*d, z=Math.cos(a)*d; if(!t3Blocked(x,z,1))t3Lamp(S,x,z)}
  const fb=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22,0),t3Mat("#ffffff",{flatShading:true}),420), col=new THREE.Color(), FR=t3Rng(77); let n=0;
  for(let i=0;i<420;i++){const a=FR()*6.283, d=12+FR()*(R-13), x=Math.sin(a)*d, z=Math.cos(a)*d;
    if((d>26&&d<33)||t3Blocked(x,z,0.6))continue; mm.makeTranslation(x,0.18,z); fb.setMatrixAt(n,mm); fb.setColorAt(n,col.setStyle(C.flowers[i%C.flowers.length])); n++}
  fb.count=n; S.add(fb);
  t3Gate(S,L,0,-56,WORLDS[w].tint,w);
  {const a=292*Math.PI/180, x=Math.sin(a)*35.2, z=Math.cos(a)*35.2; t3Mirror(S,L,x,z,a+Math.PI)}
  const pa=62*Math.PI/180; L.pal={x:Math.sin(pa)*35,z:Math.cos(pa)*35}; L.buddy={x:Math.sin(0.75)*(C.buddyR||7.2),z:Math.cos(0.75)*(C.buddyR||7.2)};
  const ra=205*Math.PI/180;
  L.sq=[{x:22,y:0.55,z:24},{x:steps[3].x,y:steps[3].top+0.55,z:steps[3].z},{x:Math.sin(ra)*41,y:3.6+0.55,z:Math.cos(ra)*41},
        {x:Math.sin(250*Math.PI/180)*55,y:0.55,z:Math.cos(250*Math.PI/180)*55},{x:24,y:0.55,z:-46}];
  L.item={x:steps[6].x,y:steps[6].top+0.7,z:steps[6].z};
}
function t3GenMap(col,road){return function(m,sc,o){
  ctx.fillStyle=col; ctx.beginPath(); ctx.arc(o[0],o[1],70*sc,0,7); ctx.fill();
  ctx.strokeStyle=road; ctx.lineWidth=4.5*sc; ctx.beginPath(); ctx.arc(o[0],o[1],29.7*sc,0,7); ctx.stroke();
  ctx.fillStyle=road; ctx.beginPath(); ctx.arc(o[0],o[1],11*sc,0,7); ctx.fill();
  ctx.lineWidth=4.4*sc; ctx.beginPath(); ctx.moveTo(o[0],o[1]-58*sc); ctx.lineTo(o[0],o[1]+28*sc); ctx.moveTo(o[0]-28*sc,o[1]); ctx.lineTo(o[0]+28*sc,o[1]); ctx.stroke()}}
function t3Ring(S,x,y,z,r,cols,tube,rotY){
  cols.forEach(function(c,i){const m=new THREE.Mesh(new THREE.TorusGeometry(r-i*tube*2,tube,10,64,Math.PI),t3Mat(c,{emissive:c,emissiveIntensity:0.25}));
    m.position.set(x,y,z); m.rotation.y=rotY||0; m.castShadow=true; S.add(m)});
}
const RAINBOW=["#ff6b8a","#ffa04f","#ffe156","#7be07b","#5fc8ff","#8f7bff","#d27bff"];

/* 1: Glitter Garage */
T3_THEME[1]={name:"GLITTER GARAGE",sky:["#5b3bc4","#c065c8","#ffab7e","#ffe3a8"],fog:"#ffc6b4",hemi:["#ffeef6","#c07fb4"],sun:"#ffe2c8",
 R:66,spawn:{x:0,z:34,yaw:Math.PI},gateSpawn:{x:0,z:-44,yaw:0},hello:"Welcome to Glitter Garage! Walk around, then race at the star gate!",
 map:t3GenMap("#a8dba0","#cfc4e0"),
 build:function(S,L){t3Generic(S,L,{grass:["#a8dba0","#6fbf86"],flowers:["#ffa04f","#ffffff","#ff5aa8","#ffd23f"],hills:["#ffc0a0","#d9b8ff","#ffb38a"],
  cobble:["#cfc4e0","#bfb2d6","#8f80a8"],fence:"#ffffff",rail:"#ff9a4f",crate:["#ffd23f","#ff9a4f"],
  pal:[["#ffe0c8","#ff7a3c"],["#ffd6ec","#ff5aa8"],["#fff3b0","#ff9a4f"],["#e8dcff","#9b7ce8"],["#d8f4ff","#ff5aa8"]],
  center:function(S,L){
   const gold=t3Mat("#ffd23f",{metalness:0.7,roughness:0.25,emissive:"#ff9a4f",emissiveIntensity:0.15});
   const ped=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.6,1.2,6),t3Mat("#7d6b9e")); ped.position.y=0.6; ped.castShadow=true; S.add(ped);
   const pts=[[0,0],[1.2,0],[0.5,0.4],[0.35,1.6],[1.4,2.4],[2.2,4.2],[2.0,4.6],[0,4.6]].map(function(p){return new THREE.Vector2(p[0],p[1])});
   const cup=new THREE.Mesh(new THREE.LatheGeometry(pts,32),gold); cup.position.y=1.2; cup.castShadow=true; S.add(cup);
   [-1,1].forEach(function(s){const h=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.18,10,24,Math.PI),gold); h.position.set(s*2.1,4.3,0); h.rotation.z=s>0?-Math.PI/2:Math.PI/2; S.add(h)});
   const st=t3Sprite(t3Canvas(64,64,function(){star(32,32,28,"#fff6c9")}),1.4,1.4,0.5); st.position.set(0,7.2,0); S.add(st);
   L.anim.push(function(tt){cup.rotation.y=tt*0.5; st.material.rotation=tt});
   t3Col({x:0,z:0,r:3.5,top:1.2,bot:0}); t3Col({x:0,z:0,r:1.6,top:99,bot:1.2});
  },
  house:function(S,L,o){const g=t3House(S,L,{x:o.x,z:o.z,a:o.a,w:o.w+1,d:o.d,h:o.h,body:["#ffe0c8","#e8dcff","#fff3b0","#d8f4ff"][o.i%4],roof:["#ff7a3c","#9b7ce8","#ff5aa8","#ff9a4f"][o.i%4],trim:"#ffffff",flat:true,awning:o.shop?"#ff5aa8":"#ff9a4f"});
    const door=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.6),t3Mat("#8f80a8")); door.position.set(0,1.3,o.d/2+0.02); g.add(door);
    for(let k=0;k<5;k++){const l=new THREE.Mesh(new THREE.PlaneGeometry(3.2,0.08),t3Mat("#ffffff")); l.position.set(0,0.4+k*0.5,o.d/2+0.03); g.add(l)}},
  inner:function(S,L,x,z,i){for(let k=0;k<3;k++){t3Pillar(S,L,x+(k-1)*1.4,0.5+k*0,z,0.6,"tire",["#ff5aa8","#ffd23f","#5fc8ff"][i%3])} },
  step:function(S,L,x,y,z,r,i){return t3Pillar(S,L,x,y,z,r,"tire",["#ff5aa8","#ffd23f","#5fc8ff","#7be07b"][i%4])},
  tree:function(S,L,x,z,s,i){t3Tree(S,L,x,z,s,["#ff9a4f","#ff8ec0","#ffd23f","#c9a7ff"][i%4],i%2?2:0)},
  extra:function(S){for(let k=0;k<6;k++){const a=k/6*6.283+0.5;const f=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.1),new THREE.MeshStandardMaterial({map:t3Canvas(64,48,function(g){for(let y=0;y<3;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?"#fff":"#2a1440";g.fillRect(x*16,y*16,16,16)}}),side:THREE.DoubleSide}));
    f.position.set(Math.sin(a)*24,4.3,Math.cos(a)*24); S.add(f); const p=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,4.8,6),t3Mat("#ffffff")); p.position.set(Math.sin(a)*24-0.8,2.4,Math.cos(a)*24); S.add(p)}}
 },1)}};

/* 2: Rainbow Farmyard */
T3_THEME[2]={name:"RAINBOW FARMYARD",sky:["#6fb8ff","#b7c6ff","#ffd0e0","#fff2d6"],fog:"#e7dcff",hemi:["#f4f0ff","#a6c98f"],sun:"#fff4dc",
 R:66,spawn:{x:0,z:34,yaw:Math.PI},gateSpawn:{x:0,z:-44,yaw:0},hello:"Welcome to Rainbow Farmyard! Walk anywhere. The rainbow is right in the middle!",
 map:t3GenMap("#9fdc8c","#e8d2a8"),
 build:function(S,L){t3Generic(S,L,{grass:["#9fdc8c","#5fb070"],flowers:["#ffe156","#ffffff","#ff8ec0","#c9a7ff"],hills:["#9fdc8c","#b6e6a0","#c9a7ff"],
  cobble:["#f0dcb4","#e6cfa2","#c9ab7a"],fence:"#ffffff",rail:"#ffffff",crate:["#f2cf6b","#e8b04a"],
  pal:[["#ffb3b3","#ffffff"],["#ffd6ec","#ffffff"],["#ff9ea8","#fff3fa"],["#e8dcff","#ffffff"]],
  center:function(S,L){t3Ring(S,0,0,0,9.5,RAINBOW,0.32,0);
   const pond=new THREE.Mesh(new THREE.CircleGeometry(4,32),t3Mat("#9fe6ff",{emissive:"#7fd2ff",emissiveIntensity:0.3,roughness:0.1})); pond.rotation.x=-Math.PI/2; pond.position.y=0.05; S.add(pond);
   t3Col({x:-9.5+1.1,z:0,r:1.2,top:99,bot:0}); t3Col({x:9.5-1.1,z:0,r:1.2,top:99,bot:0})},
  house:function(S,L,o){t3Cabin(S,L,{x:o.x,z:o.z,a:o.a,w:o.w,d:o.d,h:o.h}); },
  inner:function(S,L,x,z,i){t3Pillar(S,L,x,1.4,z,1.2,"hay"); t3Pillar(S,L,x+2.4,1.0,z+0.6,1.0,"hay")},
  step:function(S,L,x,y,z,r){return t3Pillar(S,L,x,y,z,r,"hay")},
  tree:function(S,L,x,z,s,i){t3Tree(S,L,x,z,s,["#7fcf74","#ffb3c8","#9be08c","#c9a7ff"][i%4],i%3===1?1:0)},
  extra:function(S,L){const g=new THREE.Group(); g.position.set(46,0,-30);
   const tw=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2.6,11,8),t3Mat("#ffffff")); tw.position.y=5.5; tw.castShadow=true; g.add(tw);
   const rf=new THREE.Mesh(new THREE.ConeGeometry(2.2,2.6,8),t3Mat("#ff8ec0")); rf.position.y=12.3; g.add(rf);
   const bl=new THREE.Group(); bl.position.set(0,10.5,2.4); g.add(bl);
   for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,6.5,0.15),t3Mat(RAINBOW[k*2])); b.position.y=3.25; const h=new THREE.Group(); h.rotation.z=k*Math.PI/2; h.add(b); bl.add(h)}
   S.add(g); L.anim.push(function(tt){bl.rotation.z=tt*0.8}); t3Col({x:46,z:-30,r:2.4,top:99,bot:0})}
 },2)}};

/* 3: Dream Mall */
T3_THEME[3]={name:"DREAM MALL",exp:0.92,sky:["#b08cff","#f0a8e0","#ffd0ec","#fff0f8"],fog:"#f6cfe8",hemi:["#fff0ff","#d28fc8"],sun:"#fff0e8",
 R:66,spawn:{x:0,z:34,yaw:Math.PI},gateSpawn:{x:0,z:-44,yaw:0},hello:"Welcome to Dream Mall! Shops, a carousel, and the big wheel. Explore!",
 map:t3GenMap("#ffd6ec","#ffffff"),
 build:function(S,L){t3Generic(S,L,{grass:["#ffd6ec","#f3a8d4"],flowers:["#ffffff","#c9a7ff","#ffd23f","#5fc8ff"],hills:["#ffc0e0","#d9b8ff"],
  cobble:["#ffffff","#ffe6f4","#f3b8d8"],fence:"#ffd23f",rail:"#ffffff",crate:["#ff8ec0","#c9a7ff"],trees:30,
  pal:[["#ffe6f4","#ff5aa8"],["#e8dcff","#9b7ce8"],["#fff3b0","#ff8ec0"],["#d8f4ff","#7cb2f0"]],
  center:function(S,L){const g=new THREE.Group();
   const base=new THREE.Mesh(new THREE.CylinderGeometry(5,5.2,0.6,32),t3Mat("#ffffff")); base.position.y=0.3; base.castShadow=base.receiveShadow=true; g.add(base);
   const top=new THREE.Mesh(new THREE.ConeGeometry(5.6,2.6,24),new THREE.MeshStandardMaterial({map:t3Canvas(256,64,function(g2){for(let i=0;i<16;i++){g2.fillStyle=i%2?"#ffffff":"#ff5aa8";g2.fillRect(i*16,0,16,64)}})}));
   top.position.y=5.6; top.castShadow=true; g.add(top);
   const spin=new THREE.Group(); g.add(spin);
   for(let k=0;k<8;k++){const a=k/8*6.283; const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,4.4,8),t3Mat("#ffd23f",{metalness:0.6,roughness:0.3})); p.position.set(Math.sin(a)*3.8,2.6,Math.cos(a)*3.8); spin.add(p);
     const h=new THREE.Mesh(new THREE.SphereGeometry(0.55,14,10),t3Mat(RAINBOW[k%7])); h.scale.set(0.7,0.8,1.3); h.position.set(Math.sin(a)*3.8,1.6,Math.cos(a)*3.8); h.rotation.y=a+Math.PI/2; spin.add(h)}
   const col=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,4.4,16),t3Mat("#c9a7ff")); col.position.y=2.6; g.add(col);
   S.add(g); L.anim.push(function(tt){spin.rotation.y=tt*0.6; spin.children.forEach(function(c,i){if(i%2)c.position.y=1.6+Math.sin(tt*2+i)*0.4})});
   t3Col({x:0,z:0,r:5.2,top:0.6,bot:0}); t3Col({x:0,z:0,r:4.6,top:99,bot:0.6})},
  inner:function(S,L,x,z,i){t3Tree(S,L,x,z,1.3,["#ff8ec0","#c9a7ff","#5fc8ff","#ffd23f"][i],1)},
  step:function(S,L,x,y,z,r,i){return t3Pillar(S,L,x,y,z,r,"gift",["#ff8ec0","#c9a7ff","#5fc8ff","#ffd23f"][i%4])},
  tree:function(S,L,x,z,s,i){t3Tree(S,L,x,z,s*0.9,["#ff9ed8","#c9a7ff","#ffd1ec"][i%3],i%2?2:0)},
  extra:function(S,L){const g=new THREE.Group(); g.position.set(-70,0,-100); const wh=new THREE.Group(); wh.position.y=30; g.add(wh);
   wh.add(new THREE.Mesh(new THREE.TorusGeometry(24,0.7,8,64),t3Mat("#ffd23f",{emissive:"#ff9ec8",emissiveIntensity:0.3})));
   for(let k=0;k<10;k++){const a=k/10*6.283, cab=new THREE.Mesh(new THREE.SphereGeometry(1.8,12,10),t3Mat(RAINBOW[k%7])); cab.position.set(Math.sin(a)*24,Math.cos(a)*24,0); wh.add(cab)}
   S.add(g); L.anim.push(function(tt){wh.rotation.z=tt*0.1})}
 },3)}};

/* 4: Whisper Glen */
T3_THEME[4]={name:"WHISPER GLEN",sky:["#1d2b5e","#4a5fa0","#f2a7c2","#ffd9c0"],fog:"#7d86b8",hemi:["#c9d4ff","#3f6b5a"],sun:"#ffd8b8",
 R:66,spawn:{x:0,z:34,yaw:Math.PI},gateSpawn:{x:0,z:-44,yaw:0},hello:"Welcome to Whisper Glen! Follow the fireflies and the glowing mushrooms.",
 map:t3GenMap("#6fbf96","#d8c8a8"),
 build:function(S,L){t3Generic(S,L,{grass:["#6fbf96","#3f8f6e"],flowers:["#ffe68a","#c9a7ff","#8ff0ff","#ff9ed8"],hills:["#3f6b8a","#5a5a9a","#2f5a6a"],
  cobble:["#d8c8a8","#c9b893","#9a8a6a"],fence:"#8f6a4a",rail:"#a07a5a",crate:["#a07a5a","#c9a07a"],trees:56,
  pal:[["#ffb38a","#8f5a3a"],["#d8f4ff","#5f9aa0"]],
  center:function(S,L){
   const tr=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2.6,9,14),t3Mat("#8a6a5a",{roughness:1})); tr.position.y=4.5; tr.castShadow=true; S.add(tr); L.solid.push(tr);
   [[0,10,0,5.5],[3.5,8.5,1,3.6],[-3.4,8.8,-0.8,3.8],[0.5,12.4,-0.5,3.8]].forEach(function(b){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(b[3],1),t3Mat("#4fae8a",{flatShading:true,emissive:"#2f7f6a",emissiveIntensity:0.2})); m.position.set(b[0],b[1],b[2]); m.castShadow=true; S.add(m)});
   const lt=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,"rgba(255,250,200,1)");r.addColorStop(.4,"rgba(255,220,140,.7)");r.addColorStop(1,"rgba(255,200,120,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
   for(let k=0;k<14;k++){const s=t3Sprite(lt,0.9,0.9,0.5); s.material.alphaTest=0; s.material.depthWrite=false; s.material.blending=THREE.AdditiveBlending; const a=k*2.4;
     s.position.set(Math.sin(a)*(3+k%3),7+(k%4),Math.cos(a)*(3+k%3)); S.add(s); L.anim.push(function(tt){s.position.y=7+(k%4)+Math.sin(tt+k)*0.3})}
   const pl=new THREE.PointLight("#ffd98a",40,26,1.4); pl.position.set(0,8,0); S.add(pl);
   t3Col({x:0,z:0,r:2.4,top:99,bot:0})},
  house:function(S,L,o){t3Mushroom(S,L,o.x,o.z,3.1+(o.i%2)*0.4,["#ff7a8a","#c9a7ff","#ffb38a","#5fc8ff"][o.i%4],"#ffffff")},
  inner:function(S,L,x,z,i){t3Mushroom(S,L,x,z,1.6,["#8ff0ff","#ffe68a","#ff9ed8","#c9a7ff"][i],"#ffffff")},
  step:function(S,L,x,y,z,r,i){return t3Pillar(S,L,x,y,z,r,"mush",["#8ff0ff","#ff9ed8","#ffe68a","#c9a7ff"][i%4])},
  tree:function(S,L,x,z,s,i){if(i%3===0)t3Pine(S,L,x,z,s*1.1); else t3Tree(S,L,x,z,s*1.2,["#3f8f6e","#5aa080","#4a7f9a"][i%3],0)},
  extra:function(S,L){const FN=160, fg=new THREE.BufferGeometry(), fp=new Float32Array(FN*3), R=t3Rng(3);
   for(let i=0;i<FN;i++){const a=R()*6.283, d=6+R()*55; fp[i*3]=Math.sin(a)*d; fp[i*3+1]=0.5+R()*4; fp[i*3+2]=Math.cos(a)*d}
   fg.setAttribute("position",new THREE.BufferAttribute(fp,3)); const base=fp.slice();
   const ft=t3Canvas(32,32,function(g){const r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,"rgba(255,255,200,1)");r.addColorStop(.4,"rgba(230,255,120,.8)");r.addColorStop(1,"rgba(200,255,100,0)");g.fillStyle=r;g.fillRect(0,0,32,32)});
   const pts=new THREE.Points(fg,new THREE.PointsMaterial({size:0.35,map:ft,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); S.add(pts);
   L.anim.push(function(tt){for(let i=0;i<FN;i++){fp[i*3]=base[i*3]+Math.sin(tt*0.6+i)*0.8; fp[i*3+1]=base[i*3+1]+Math.sin(tt*0.9+i*1.7)*0.5; fp[i*3+2]=base[i*3+2]+Math.cos(tt*0.5+i)*0.8} fg.attributes.position.needsUpdate=true})}
 },4)}};

/* 6: Cloud Town */
T3_THEME[6]={name:"CLOUD TOWN",exp:0.88,sky:["#5a4ab8","#b49cf2","#ffd6ec","#ffffff"],fog:"#e9dcff",hemi:["#fff6ff","#b8a6e8"],sun:"#fff4e8",
 R:66,spawn:{x:0,z:34,yaw:Math.PI},gateSpawn:{x:0,z:-44,yaw:0},hello:"Welcome to Cloud Town, high above the sky! Fly through the star gate when you're ready.",
 map:t3GenMap("#f1ecff","#ffd6ec"),
 build:function(S,L){t3Generic(S,L,{floating:true,cliff:"#e6dcff",sea:"#f3ecff",grass:["#f4f0ff","#d6ccf2"],flowers:["#ffd23f","#ff8ec0","#c9a7ff","#8fdcff"],
  cobble:["#fff3fa","#ffe0f0","#e8c6e0"],fence:"#ffd23f",rail:"#ffffff",crate:["#c9a7ff","#ffd6ec"],trees:34,
  pal:[["#fff3fa","#9b7ce8"],["#e8dcff","#ff8ec0"]],
  center:function(S,L){
   const moon=new THREE.Mesh(new THREE.TorusGeometry(3.2,0.9,16,48,Math.PI*1.25),t3Mat("#ffe08a",{emissive:"#ffcf5a",emissiveIntensity:0.5,roughness:0.4}));
   moon.position.y=5.2; moon.rotation.z=0.8; moon.castShadow=true; S.add(moon);
   const ped=new THREE.Mesh(new THREE.CylinderGeometry(2.6,3,1.0,24),t3Mat("#ffffff")); ped.position.y=0.5; ped.castShadow=true; S.add(ped);
   const st=t3Canvas(64,64,function(){star(32,32,26,"#fff6c9")});
   for(let k=0;k<8;k++){const s=t3Sprite(st,0.8,0.8,0.5); S.add(s); L.anim.push(function(tt){const a=tt*0.5+k*0.785; s.position.set(Math.sin(a)*4.6,4+Math.sin(tt*2+k)*0.6,Math.cos(a)*4.6)})}
   L.anim.push(function(tt){moon.position.y=5.2+Math.sin(tt)*0.25});
   t3Col({x:0,z:0,r:3,top:1.0,bot:0})},
  house:function(S,L,o){t3Tower(S,L,o.x,o.z,2.6,o.h+2.5,["#fff3fa","#e8dcff","#ffe6f4","#e6f4ff"][o.i%4],["#9b7ce8","#ff8ec0","#7cb2f0","#c76bd6"][o.i%4])},
  inner:function(S,L,x,z,i){t3Tower(S,L,x,z,1.5,4,"#ffffff",["#ffd23f","#ff8ec0","#9b7ce8","#5fc8ff"][i])},
  tree:function(S,L,x,z,s,i){t3Tree(S,L,x,z,s,["#ffffff","#ffd6ec","#e8dcff"][i%3],1)},
  extra:function(S,L){t3Ring(S,30,0,-60,22,RAINBOW,0.6,0.4)}
 },6)}};
function t3Blocked(x,z,pad){
  const C=T3.L.cols;
  for(let i=0;i<C.length;i++){const c=C[i];
    if(c.r!==undefined){if(Math.hypot(x-c.x,z-c.z)<c.r+pad)return true}
    else{const ca=Math.cos(-c.a),sa=Math.sin(-c.a),dx=x-c.x,dz=z-c.z,lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;
      if(Math.abs(lx)<c.hw+pad&&Math.abs(lz)<c.hd+pad)return true}}
  return false;
}
function t3Gate(S,L,x,z,tint,w){
  const g=new THREE.Group(); g.position.set(x,0,z);
  const gold=t3Mat("#ffd470",{metalness:0.55,roughness:0.28,emissive:"#ff9ec8",emissiveIntensity:0.18});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.42,18,64),gold); ring.position.y=4.1; ring.castShadow=true; g.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(3.95,0.12,10,64),t3Mat(tint[0],{emissive:tint[0],emissiveIntensity:0.8})); ring2.position.y=4.1; g.add(ring2);
  const mat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{tm:{value:0},a:{value:new THREE.Color(tint[0])},b:{value:new THREE.Color(tint[1])}},
    vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform float tm;uniform vec3 a,b;varying vec2 vU;void main(){vec2 p=vU-0.5;float r=length(p)*2.0;float an=atan(p.y,p.x);float s=sin(an*5.0+r*9.0-tm*2.6)*0.5+0.5;vec3 c=mix(b,a,s*0.75+0.25*(1.0-r));c=mix(c,vec3(1.0),pow(1.0-r,3.0)*0.9);gl_FragColor=vec4(c,0.92);\n#include <colorspace_fragment>\n}"});
  const disc=new THREE.Mesh(new THREE.CircleGeometry(3.05,48),mat); disc.position.y=4.1; g.add(disc);
  [-1,1].forEach(function(s){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.7,1.2,16),gold); p.position.set(s*3.4,0.6,0); p.castShadow=true; g.add(p)});
  const stars=[];
  for(let i=0;i<7;i++){const a=Math.PI*0.08+i*(Math.PI*0.84/6);
    const s=t3Sprite(t3Canvas(64,64,function(g2){star(32,32,26,"#ffffff")}),0.7,0.7,0.5);
    s.position.set(Math.cos(a)*4.4,4.1+Math.sin(a)*4.4,0); g.add(s); stars.push(s)}
  const lab=t3Label("PLAY  ·  "+WORLDS[w].kind,"#ffffff"); lab.position.set(0,9.4,0); lab.scale.set(3.6,0.68,1); g.add(lab);
  S.add(g);
  L.anim.push(function(tt){mat.uniforms.tm.value=tt; ring2.rotation.z=tt*0.4;
    const won=stagesWon(world); stars.forEach(function(s,i){s.material.color.set(i<won?"#ffd23f":"#9c8cc4"); const k=0.7+(i<won?Math.sin(tt*3+i)*0.08:0); s.scale.set(k,k,1)})});
  t3Col({x:x-3.4,z:z,r:0.7,top:1.2,bot:0}); t3Col({x:x+3.4,z:z,r:0.7,top:1.2,bot:0});
  L.gate={x:x,z:z};
}
function t3Mirror(S,L,x,z,a){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=a;
  const gold=t3Mat("#ffd470",{metalness:0.55,roughness:0.28});
  const fr=new THREE.Mesh(new THREE.TorusGeometry(1,0.12,12,40),gold); fr.scale.set(0.95,1.6,1); fr.position.y=2.1; fr.castShadow=true; g.add(fr);
  const gl=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshStandardMaterial({color:"#d8f6ff",emissive:"#a7c7ff",emissiveIntensity:0.45,metalness:0.6,roughness:0.08}));
  gl.scale.set(0.92,1.56,1); gl.position.set(0,2.1,0.01); g.add(gl);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.6,0.5,16),gold); st.position.y=0.25; g.add(st);
  const lab=t3Label("DRESS UP","#ffd9f2"); lab.position.set(0,4.2,0); g.add(lab);
  S.add(g); L.mirror={x:x,z:z};
  t3Col({x:x,z:z,r:0.7,top:99,bot:0});
}

/* ---------------- hero, pet and friends as painted cut-outs ---------------- */
const HPX=320,HPY=336,HPH=270,HPM=1.9;
function t3Cast(S,L,w){
  /* the hero: redrawn each frame so she turns and her wings flap */
  T3.hc=document.createElement("canvas"); T3.hc.width=HPX; T3.hc.height=HPY;
  T3.htx=new THREE.CanvasTexture(T3.hc); T3.htx.colorSpace=THREE.SRGBColorSpace;
  const k=HPM/HPH;
  T3.hero=t3Sprite(T3.htx,HPX*k,HPY*k,(HPY-330)/HPY); S.add(T3.hero);
  T3.shadow=new THREE.Mesh(new THREE.CircleGeometry(0.45,24),new THREE.MeshBasicMaterial({color:"#2a0f3a",transparent:true,opacity:0.32,depthWrite:false}));
  T3.shadow.rotation.x=-Math.PI/2; S.add(T3.shadow);
  /* pet */
  T3.pc=document.createElement("canvas"); T3.pc.width=T3.pc.height=192;
  T3.ptx=new THREE.CanvasTexture(T3.pc); T3.ptx.colorSpace=THREE.SRGBColorSpace;
  T3.pet=t3Sprite(T3.ptx,0.74,0.74,0.02); S.add(T3.pet); T3.petKey="";
  T3.pshadow=T3.shadow.clone(); T3.pshadow.scale.setScalar(0.6); S.add(T3.pshadow);
  /* the town's pal and the buddy hero */
  T3.palc=document.createElement("canvas"); T3.palc.width=T3.palc.height=256;
  T3.paltx=new THREE.CanvasTexture(T3.palc); T3.paltx.colorSpace=THREE.SRGBColorSpace;
  T3.palS=t3Sprite(T3.paltx,1.45,1.45,0.02); T3.palS.position.set(L.pal.x,0,L.pal.z); S.add(T3.palS);
  const ps=T3.shadow.clone(); ps.position.set(L.pal.x,0.04,L.pal.z); ps.scale.setScalar(0.9); S.add(ps);
  T3.bc=document.createElement("canvas"); T3.bc.width=HPX; T3.bc.height=HPY;
  T3.btx=new THREE.CanvasTexture(T3.bc); T3.btx.colorSpace=THREE.SRGBColorSpace;
  T3.bud=t3Sprite(T3.btx,HPX*k,HPY*k,(HPY-330)/HPY); T3.bud.position.set(L.buddy.x,0,L.buddy.z); S.add(T3.bud);
  const bs=T3.shadow.clone(); bs.position.set(L.buddy.x,0.04,L.buddy.z); S.add(bs);
  T3.palName=t3Label(TOWNS[w].pal,"#ffffff"); S.add(T3.palName);
  T3.budName=t3Label(buddyOf(w).name,"#ffffff"); S.add(T3.budName); T3.budId="";
  /* question / heart bubbles */
  T3.bub=t3Sprite(t3Canvas(96,96,function(){}),0.8,0.8,0.5); T3.bub.material.alphaTest=0.05; S.add(T3.bub); T3.bubKey="";
  /* squishies */
  T3.sqS=L.sq.map(function(s,i){
    const sp=t3Sprite(t3Canvas(128,128,function(){drawSq({hue:i+w},64,58,2.4)}),0.95,0.95,0.5);
    sp.material.alphaTest=0.05; sp.position.set(s.x,s.y,s.z); S.add(sp);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.5,7,12,1,true),new THREE.MeshBasicMaterial({color:SQC[(i+w)%7][2],transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide}));
    beam.position.set(s.x,s.y+3.2,s.z); S.add(beam);
    return {s:sp,b:beam}});
  /* the lost thing */
  const T=TOWNS[w];
  T3.item=t3Sprite(t3Canvas(128,128,function(){drawLost(T.item,64,64,30)}),0.9,0.9,0.5); T3.item.material.alphaTest=0.05;
  T3.item.position.set(L.item.x,L.item.y,L.item.z); S.add(T3.item);
  T3.carry=t3Sprite(T3.item.material.map,0.6,0.6,0.5); T3.carry.material.alphaTest=0.05; S.add(T3.carry);
}
function t3DrawInto(cv,fn){const o=ctx; ctx=cv.getContext("2d"); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); try{fn()}catch(e){} ctx=o}
function t3HeroDeg(faceYaw,camYaw){
  /* 0 = facing us, 180 = her back to us */
  let d=(faceYaw-camYaw)*180/Math.PI; d=180-d; return ((d%360)+360)%360;
}
/* the 3D hero and the buddy hero for this town */
function t3Rigs(){
  if(typeof h3Make!=="function"||!T3.scene)return;
  const id=CHARS[who].id, bid=buddyOf(world).id;
  if(!T3.rig||T3.rig.id!==id){if(T3.rig&&T3.rig.root.parent)T3.rig.root.parent.remove(T3.rig.root); T3.rig=h3Make(id)}
  if(T3.rig.root.parent!==T3.scene)T3.scene.add(T3.rig.root);
  if(!T3.budRig||T3.budRig.id!==bid){if(T3.budRig&&T3.budRig.root.parent)T3.budRig.root.parent.remove(T3.budRig.root); T3.budRig=h3Make(bid)}
  if(T3.budRig.root.parent!==T3.scene)T3.scene.add(T3.budRig.root);
  /* 3D pets: hers follows her, the town's own friend waits by its home */
  if(typeof p3Make==="function"){
    const pk=P3.kinds[PET[id]], wk=P3.kinds[world];
    if(!T3.petRig||T3.petRig.kind!==pk){if(T3.petRig&&T3.petRig.root&&T3.petRig.root.parent)T3.petRig.root.parent.remove(T3.petRig.root); T3.petRig=p3Make(pk)}
    if(T3.petRig.root&&T3.petRig.root.parent!==T3.scene)T3.scene.add(T3.petRig.root);
    if(!T3.palRig||T3.palRig.kind!==wk){if(T3.palRig&&T3.palRig.root&&T3.palRig.root.parent)T3.palRig.root.parent.remove(T3.palRig.root); T3.palRig=p3Make(wk)}
    if(T3.palRig.root&&T3.palRig.root.parent!==T3.scene)T3.scene.add(T3.palRig.root);
  }
}
function t3PetDraw(){
  const c=CHARS[who], key=c.id+"|"+(T3.P.petMv?1:0)+"|"+(T3.P.petFace>0?1:0);
  const im=sheetSprite("pals",PET[c.id]); if(!im)return;
  t3DrawInto(T3.pc,function(){const hh=180, ww=hh*im.w/im.h;
    ctx.translate(96,188); ctx.scale(T3.P.petFace,1); ctx.drawImage(im.img,im.x,im.y,im.w,im.h,-ww/2,-hh,ww,hh)});
  T3.ptx.needsUpdate=true; T3.petKey=key;
}

/* ---------------- entering the town ---------------- */
function goTown3D(w){
  world=w; scene="town"; fade=1; M={}; T3.on=true; if(T3.cam){T3.cam.fov=58;T3.cam.updateProjectionMatrix()} T3.r.toneMappingExposure=T3_THEME[w].exp||1.05;
  if(T3.built!==w)t3World(w);
  const TH=T3_THEME[w], L=T3.L, fromGate=Z.from==="gate", sp=fromGate?TH.gateSpawn:TH.spawn;
  Z.L=townLayout(w);
  Z.talk=null; Z.carry=TST.q[w]===2; Z.near=null; Z.from=null; Z.cheer=0; Z.held={}; Z.touch={l:false,r:false};
  T3.P={x:sp.x,y:0,z:sp.z,vy:0,ground:true,jumps:0,yaw:sp.yaw,face:sp.yaw,spd:0,walk:0,petX:sp.x-Math.sin(sp.yaw)*1.6,petZ:sp.z-Math.cos(sp.yaw)*1.6,petY:0,petFace:1,petMv:false};
  T3.camYaw=sp.yaw; T3.camPitch=0.24; T3.camDist=5.4; T3.idle=0; T3.last=performance.now(); T3.tt=0; T3.land=0;
  if(T3.pw&&T3.pw.lightObj&&T3.pw.lightObj.parent)T3.pw.lightObj.parent.remove(T3.pw.lightObj); t3PowReset();
  JS.id=null; DR.id=null;
  if(!TST.seen["t"+w]){TST.seen["t"+w]=1; saveTown();
    Z.talk={who:"buddy",text:TH.hello||"Welcome! Walk anywhere you like. Swipe to look around!"}}
  checkTasks();
}
const goTown2D=goTown;
goTown=function(w){ if(t3Can(w)){try{return goTown3D(w)}catch(e){T3.failed=true;T3.on=false;try{console.error(e)}catch(_){}}} T3.on=false; return goTown2D(w) };

/* ---------------- moving about ---------------- */
function t3Collide(P,oldY){
  const C=T3.L.cols; let ground=0;
  for(let i=0;i<C.length;i++){const c=C[i];
    let inside=false, lx=0, lz=0, ca=1, sa=0;
    if(c.r!==undefined){const dx=P.x-c.x,dz=P.z-c.z,d=Math.hypot(dx,dz);
      inside=d<c.r+0.3;
      if(inside&&P.y<c.top-0.42&&P.y+1.6>c.bot){ /* push out sideways */
        const k=(c.r+0.3)/(d||0.001); P.x=c.x+dx*k; P.z=c.z+dz*k; continue}
      if(d<c.r+0.05&&oldY>=c.top-0.45&&P.y<=c.top+0.02&&P.vy<=0)ground=Math.max(ground,c.top);
      else if(d<c.r+0.05&&P.ground&&P.y<c.top&&c.top-P.y<0.42)ground=Math.max(ground,c.top);
    } else {
      ca=Math.cos(-c.a); sa=Math.sin(-c.a);
      const dx=P.x-c.x,dz=P.z-c.z; lx=dx*ca-dz*sa; lz=dx*sa+dz*ca;
      const hw=c.hw+0.3, hd=c.hd+0.3;
      inside=Math.abs(lx)<hw&&Math.abs(lz)<hd;
      if(inside&&P.y<c.top-0.42&&P.y+1.6>c.bot){
        const px=hw-Math.abs(lx), pz=hd-Math.abs(lz);
        if(px<pz)lx=(lx<0?-1:1)*hw; else lz=(lz<0?-1:1)*hd;
        const ca2=Math.cos(c.a), sa2=Math.sin(c.a);
        P.x=c.x+lx*ca2-lz*sa2; P.z=c.z+lx*sa2+lz*ca2; continue}
      const on=Math.abs(lx)<c.hw+0.05&&Math.abs(lz)<c.hd+0.05;
      if(on&&oldY>=c.top-0.45&&P.y<=c.top+0.02&&P.vy<=0)ground=Math.max(ground,c.top);
      else if(on&&P.ground&&P.y<c.top&&c.top-P.y<0.42)ground=Math.max(ground,c.top);
    }
  }
  return ground;
}
function t3Jump(){
  const P=T3.P;
  if(Z.talk||POP.length)return;
  if(P.ground){P.vy=8.4*(T3.pw&&T3.pw.big>0?1.25:1);P.ground=false;P.jumps=1;sfx("jump");t3Burst(P.x,P.y+0.1,P.z,8,["#ffffff","#ffe6f4"])}
  else if(T3.pw&&T3.pw.fly>0){T3.pw.flyY=Math.min(T3.pw.flyY+2.4,T3.pw.flyBase+13);sfx("jump");t3Burst(P.x,P.y+0.6,P.z,10,["#ff6fb5","#ffffff"])}
  else if(P.jumps<2&&P.coyote>0){P.vy=7.8;P.jumps=2;sfx("jump");t3Burst(P.x,P.y+0.6,P.z,14,[CHARS[who].tok,"#ffffff",GOLD])}
}
function t3Near(){
  const P=T3.P, L=T3.L;
  function d(o){return Math.hypot(P.x-o.x,P.z-o.z)}
  if(P.y>1.2)return null;
  if(d(L.pal)<3.2)return "pal";
  if(d(L.buddy)<2.8)return "buddy";
  if(d(L.mirror)<2.8)return "mirror";
  if(d(L.gate)<5.5)return "gate";
  return null;
}
function t3Speed(raw){
  /* slower phones: fewer pixels, then no soft shadows, so walking stays smooth */
  T3.fa=(T3.fa===undefined?raw:T3.fa*0.95+raw*0.05); T3.fn=(T3.fn||0)+1;
  if(T3.fn>150&&T3.fa>1/42&&T3.lvl<3){T3.lvl=(T3.lvl||0)+1; T3.fn=0;
    T3.q=Math.min(T3.q,[1.6,1.2,1.0,0.8][T3.lvl]);
    T3.r.setSize(Math.round(W*T3.q),Math.round(H*T3.q),false)}
}
function t3Update(){
  const now=performance.now(); let dt=(now-T3.last)/1000; T3.last=now; if(dt<0.2&&!document.hidden)t3Speed(dt); dt=Math.min(0.05,Math.max(0.001,dt));
  T3.tt+=dt; T3.dt=dt;
  const P=T3.P, L=T3.L;
  L.anim.forEach(function(f){f(T3.tt,dt)});
  t3BurstStep(dt);
  t3PowStep(dt);
  fxStep();
  if(Z.cheer>0)Z.cheer--;
  /* camera turning: keys or swipe */
  if(keys.KeyQ)T3.camYaw+=1.9*dt; if(keys.KeyE)T3.camYaw-=1.9*dt;
  const busy=Z.talk||POP.length;
  if(POP.length){JS.id=null;JS.dx=JS.dy=0;DR.id=null}
  /* walking direction from the stick or the keys */
  let ix=0, iy=0;
  if(!busy){
    if(JS.id!==null){ix=JS.dx;iy=-JS.dy}
    if(keys.ArrowLeft||keys.KeyA)ix-=1; if(keys.ArrowRight||keys.KeyD)ix+=1;
    if(keys.ArrowUp||keys.KeyW)iy+=1; if(keys.ArrowDown||keys.KeyS)iy-=1;
  }
  let mag=Math.min(1,Math.hypot(ix,iy));
  const run=(JS.id!==null&&Math.hypot(JS.dx,JS.dy)>0.82)||keys.ShiftLeft||keys.ShiftRight;
  const top=(CHARS[who].id==="taffy"?1.15:1)*(run?7.4:4.6)*(T3.pw?T3.pw.spd:1);
  let mx=0, mz=0;
  if(mag>0.08){
    const fy=T3.camYaw, s=Math.sin(fy), c=Math.cos(fy);
    mx=s*iy-c*ix; mz=c*iy+s*ix; const l=Math.hypot(mx,mz)||1; mx/=l; mz/=l;
    const want=Math.atan2(mx,mz); let dd=want-P.face; dd=Math.atan2(Math.sin(dd),Math.cos(dd));
    P.face+=dd*Math.min(1,dt*12);
    T3.idle=0;
  } else T3.idle+=dt;
  const tgt=mag>0.08?top*Math.max(0.45,mag):0;
  P.spd+=(tgt-P.spd)*Math.min(1,dt*(tgt>P.spd?7:5.5));
  /* on ice you keep sliding where you were going */
  const ice=T3_THEME[world].ice, onIce=ice&&P.y<0.08&&Math.hypot(P.x-ice.x,P.z-ice.z)<ice.r;
  const wx=Math.sin(P.face)*P.spd, wz=Math.cos(P.face)*P.spd, kk=onIce?Math.min(1,dt*1.5):1;
  P.vx=(P.vx||0)+(wx-(P.vx||0))*kk; P.vz=(P.vz||0)+(wz-(P.vz||0))*kk; P.onIce=onIce;
  P.x+=P.vx*dt; P.z+=P.vz*dt;
  /* gravity and landing */
  const oldY=P.y;
  P.vy-=22*dt; P.y+=P.vy*dt;
  const gr=t3Collide(P,oldY);
  P.coyote=Math.max(0,(P.coyote||0)-dt);
  if(P.y<=gr){ if(!P.ground&&P.vy<-6){T3.land=0.18;t3Burst(P.x,gr+0.1,P.z,6,["#ffffff"])}
    P.y=gr;P.vy=0;P.ground=true;P.jumps=0;P.coyote=0.12} else { if(P.ground)P.coyote=0.12; P.ground=false }
  /* stay on the island */
  const TH=T3_THEME[world], rr0=Math.hypot(P.x,P.z);
  if(rr0>TH.R){P.x*=TH.R/rr0;P.z*=TH.R/rr0}
  P.walk+=P.ground?P.spd*dt*2.2:0;
  if(T3.land>0)T3.land-=dt;
  /* camera follows from behind, swings round slowly when you walk */
  if(DR.id===null&&T3.idle<0.4&&mag>0.08&&!keys.KeyQ&&!keys.KeyE){
    let dd=P.face-T3.camYaw; dd=Math.atan2(Math.sin(dd),Math.cos(dd));
    if(Math.abs(dd)<2.6)T3.camYaw+=dd*Math.min(1,dt*1.2*mag);
  }
  /* pet trots after you */
  const bx=P.x-Math.sin(P.face+0.5)*1.5, bz=P.z-Math.cos(P.face+0.5)*1.5;
  const pdx=bx-P.petX, pdz=bz-P.petZ, pd=Math.hypot(pdx,pdz);
  if(pd>12){P.petX=bx;P.petZ=bz;P.petV=0}
  else { const want=pd>0.55?Math.min(9.5,(pd-0.45)*3.4):0; P.petV=(P.petV||0)+(want-(P.petV||0))*Math.min(1,dt*(want>(P.petV||0)?5:7));
    if(P.petV>0.02&&pd>0.05){const st=Math.min(pd,P.petV*dt); P.petX+=pdx/pd*st; P.petZ+=pdz/pd*st}
    P.petMv=P.petV>0.3 }
  { let yy=P.petV>0.3?Math.atan2(pdx,pdz):Math.atan2(P.x-P.petX,P.z-P.petZ); P.petYaw=yy }
  P.petY+=((P.ground?P.y:Math.max(0,P.y-1))-P.petY)*Math.min(1,dt*6);
  /* things to find */
  if(!busy){
    L.sq.forEach(function(s,i){
      if(TST.sq[world]&(1<<i))return;
      if(Math.hypot(P.x-s.x,P.z-s.z)<1.1&&Math.abs(P.y+0.8-s.y)<1.3){
        TST.sq[world]|=(1<<i); saveTown(); sfx("pop"); t3Burst(s.x,s.y,s.z,30,["#ff8ec0","#ffd23f","#ffffff"]);
        const n=sqCount(world); say(n<5?"Squishy found!  "+n+" / 5":"All 5 squishies!"); checkTasks()}
    });
    if(TST.q[world]===1&&Math.hypot(P.x-L.item.x,P.z-L.item.z)<1.3&&Math.abs(P.y+0.8-L.item.y)<1.5){
      TST.q[world]=2; Z.carry=true; saveTown(); sfx("pop"); t3Burst(L.item.x,L.item.y,L.item.z,30,["#ffd23f","#ffffff"]);
      say("You found the "+TOWNS[world].itemName+"! Take it to "+TOWNS[world].pal+"!")}
    Z.near=t3Near();
    if(Z.carry&&Z.near==="pal"){townAct(); t3Burst(L.pal.x,1.2,L.pal.z,40,["#ff6fb5","#ffd23f","#ffffff"])}
  }
  if(t%90===0)checkTasks();
}

/* ---------------- drawing a frame ---------------- */
function t3Render(){
  const P=T3.P, L=T3.L, cam=T3.cam, tt=T3.tt;
  /* camera */
  const pitch=T3.camPitch, dist=T3.camDist;
  const psc0=T3.pw?T3.pw.scale:1, tx=P.x, ty=P.y+1.3*psc0, tz=P.z;
  const dx=Math.sin(T3.camYaw)*Math.cos(pitch), dy=Math.sin(pitch), dz=Math.cos(T3.camYaw)*Math.cos(pitch);
  let d=dist*(0.75+0.25*psc0);
  const o=new THREE.Vector3(tx,ty,tz), dir=new THREE.Vector3(-dx,dy,-dz);
  T3.ray.set(o,dir); T3.ray.far=d;
  const hit=T3.ray.intersectObjects(L.solid,false);
  if(hit.length)d=Math.max(1.6,hit[0].distance-0.35);
  T3.cd=T3.cd===undefined?d:T3.cd+(d-T3.cd)*(d<T3.cd?0.5:0.08);
  cam.position.set(tx-dx*T3.cd,Math.max(0.5,ty+dy*T3.cd),tz-dz*T3.cd);
  cam.lookAt(tx,ty+0.15,tz);
  /* sun follows so the shadows stay sharp near her */
  T3.sunL.position.set(P.x-26,48,P.z+30); T3.sunL.target.position.set(P.x,0,P.z);
  /* hero: the real 3D one when she has loaded, the painted cut-out until then */
  const c=CHARS[who];
  t3Rigs();
  const rig3=T3.rig&&T3.rig.ready;
  T3.hero.visible=!rig3;
  const psc=T3.pw?T3.pw.scale:1;
  if(T3.rig)T3.rig.root.scale.setScalar(psc);
  if(!T3.hsc)T3.hsc=T3.hero.scale.clone(); T3.hero.scale.set(T3.hsc.x*psc,T3.hsc.y*psc,1);
  if(rig3)h3Step(T3.rig,T3.dt||0.016,{x:P.x,y:P.y,z:P.z,face:P.face,spd:P.spd,ground:P.ground,squash:T3.land>0?T3.land:0});
  const deg=t3HeroDeg(P.face,T3.camYaw);
  if(!rig3)t3DrawInto(T3.hc,function(){
    const sq=T3.land>0?1-T3.land*0.9:1, st=P.ground&&P.spd>0.4?Math.abs(Math.sin(P.walk*2.4))*0.05:0;
    ctx.translate(HPX/2,330); ctx.scale(1+(1-sq)*0.6,sq*(1-st*0.4)); ctx.translate(-HPX/2,-330);
    drawSpinHero(c,HPX/2,330,HPH,deg)});
  T3.htx.needsUpdate=true;
  const bob=P.ground&&P.spd>0.4?Math.abs(Math.sin(P.walk*2.4))*0.07:0;
  T3.hero.position.set(P.x,P.y+bob,P.z);
  T3.hero.material.rotation=P.ground&&P.spd>0.4?Math.sin(P.walk*2.4)*0.04:0;
  const gy=t3GroundBelow(P.x,P.z,P.y);
  T3.shadow.position.set(P.x,gy+0.04,P.z); const sh=Math.max(0.35,1-(P.y-gy)*0.18); T3.shadow.scale.setScalar(sh);
  /* carried thing */
  T3.carry.visible=!!Z.carry; if(Z.carry)T3.carry.position.set(P.x,P.y+2.25+Math.sin(tt*5)*0.06,P.z);
  /* pet (none if the town's own pal is her pet) */
  const petHere=PET[c.id]!==world, pet3=T3.petRig&&T3.petRig.ready;
  T3.pet.visible=petHere&&!pet3; T3.pshadow.visible=petHere;
  if(T3.petRig&&T3.petRig.root)T3.petRig.root.visible=petHere&&pet3;
  if(petHere&&pet3){p3Step(T3.petRig,T3.dt||0.016,{x:P.petX,y:P.petY,z:P.petZ,face:P.petYaw||0,spd:P.petV||0,air:P.y-P.petY});
    T3.pshadow.position.set(P.petX,t3GroundBelow(P.petX,P.petZ,P.petY)+0.04,P.petZ)}
  else if(petHere){
    const sx=(P.petX-cam.position.x)*Math.cos(T3.camYaw)-(P.petZ-cam.position.z)*Math.sin(T3.camYaw);
    const px=(P.x-cam.position.x)*Math.cos(T3.camYaw)-(P.z-cam.position.z)*Math.sin(T3.camYaw);
    P.petFace=px<sx?-1:1;
    t3PetDraw();
    const hop=P.petMv?Math.abs(Math.sin(tt*11))*0.2:Math.abs(Math.sin(tt*3))*0.03;
    T3.pet.position.set(P.petX,P.petY+hop,P.petZ);
    T3.pshadow.position.set(P.petX,t3GroundBelow(P.petX,P.petZ,P.petY)+0.04,P.petZ);
  }
  /* pal */
  const pim=sheetSprite("pals",world);
  if(pim){const happy=Z.cheer>0||TST.q[world]>=3, hop=happy?Math.abs(Math.sin(tt*9))*0.25:Math.abs(Math.sin(tt*3))*0.04;
    if(!T3.palDrawn){t3DrawInto(T3.palc,function(){const hh=240, ww=hh*pim.w/pim.h; ctx.drawImage(pim.img,pim.x,pim.y,pim.w,pim.h,128-ww/2,250-hh,ww,hh)});T3.paltx.needsUpdate=true;T3.palDrawn=true}
    T3.palS.position.y=hop}
  const pal3=T3.palRig&&T3.palRig.ready; T3.palS.visible=!pal3;
  if(pal3){const happy=Z.cheer>0||TST.q[world]>=3, py=Math.atan2(P.x-L.pal.x,P.z-L.pal.z), near=Math.hypot(P.x-L.pal.x,P.z-L.pal.z)<9;
    p3Step(T3.palRig,T3.dt||0.016,{x:L.pal.x,y:0,z:L.pal.z,face:near?py:(L.pal.face||0),spd:happy&&Z.cheer>0?2.5:0,air:0})}
  T3.palName.position.set(L.pal.x,2.0,L.pal.z);
  /* buddy turns to look at you */
  const bd=buddyOf(world);
  const by=Math.atan2(P.x-L.buddy.x,P.z-L.buddy.z), bdeg=Math.round(t3HeroDeg(by,T3.camYaw)/15)*15;
  const bkey=bd.id+"|"+bdeg+"|"+(t%4===0?t:0);
  const brig=T3.budRig&&T3.budRig.ready&&T3.budRig.id===bd.id;
  T3.bud.visible=!brig;
  if(brig)h3Idle(T3.budRig,T3.dt||0.016,L.buddy.x,0,L.buddy.z,by);
  if(!brig&&T3.budId!==bkey&&(T3.budId.split("|")[1]!==String(bdeg)||t%4===0||T3.budId.split("|")[0]!==bd.id)){
    t3DrawInto(T3.bc,function(){drawSpinHero(bd,HPX/2,330,HPH,bdeg)}); T3.btx.needsUpdate=true; T3.budId=bkey}
  T3.bud.position.y=Math.abs(Math.sin(tt*2))*0.03;
  if(T3.budNameId!==bd.id){T3.scene.remove(T3.budName);T3.budName=t3Label(bd.name,"#ffffff");T3.scene.add(T3.budName);T3.budNameId=bd.id}
  T3.budName.position.set(L.buddy.x,2.15,L.buddy.z);
  [T3.palName,T3.budName].forEach(function(s){const dd=Math.hypot(s.position.x-P.x,s.position.z-P.z); s.material.opacity=Math.max(0,Math.min(1,(16-dd)/5))});
  /* bubble over the pal (or the buddy) */
  let bk="", bp=null;
  if(!Z.talk){ if(TST.q[world]<3){bk=TST.q[world]===0?"!":"?";bp=L.pal} else if(5-sqCount(world)>0){bk="♥";bp=L.buddy} }
  T3.bub.visible=!!bp;
  if(bp){ if(T3.bubKey!==bk){t3DrawInto(T3.bub.material.map.userData.cv,function(){ctx.scale(2.6,2.6);bubble(18,24,bk)}); T3.bub.material.map.needsUpdate=true; T3.bubKey=bk}
    T3.bub.position.set(bp.x,(bp===L.pal?2.6:2.75)+Math.sin(tt*3)*0.08,bp.z)}
  /* squishies spin and bob */
  T3.sqS.forEach(function(o,i){const got=TST.sq[world]&(1<<i); o.s.visible=o.b.visible=!got;
    if(!got){o.s.position.y=L.sq[i].y+Math.sin(tt*2.4+i)*0.12; o.s.material.rotation=Math.sin(tt*1.6+i)*0.15; o.b.material.opacity=(T3.pw&&T3.pw.light>0?0.42:0.1)+Math.sin(tt*2+i)*0.05; o.b.scale.y=T3.pw&&T3.pw.light>0?2.2:1}});
  T3.item.visible=TST.q[world]===1; if(T3.item.visible){T3.item.position.y=L.item.y+Math.sin(tt*2.6)*0.12}
  /* draw it */
  T3.r.render(T3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function t3GroundBelow(x,z,y){
  const C=T3.L.cols; let g=0;
  for(let i=0;i<C.length;i++){const c=C[i]; if(c.top>y+0.05||c.top>50)continue;
    if(c.r!==undefined){if(Math.hypot(x-c.x,z-c.z)<c.r)g=Math.max(g,c.top)}
    else{const ca=Math.cos(-c.a),sa=Math.sin(-c.a),dx=x-c.x,dz=z-c.z,lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;
      if(Math.abs(lx)<c.hw&&Math.abs(lz)<c.hd)g=Math.max(g,c.top)}}
  return g;
}

/* ---------------- what to do next ---------------- */
function t3Goal(){
  const w=world, T=TOWNS[w];
  if(TST.q[w]===0)return "Say hi to "+T.pal+" (the heart on the map)";
  if(TST.q[w]===1)return "Find "+T.pal+"'s "+T.itemName+" up on the high cloud";
  if(TST.q[w]===2)return "Take the "+T.itemName+" back to "+T.pal;
  if(sqCount(w)<5)return "Find the hidden squishies  "+sqCount(w)+" / 5";
  if(!TST.done[w][2])return "Win 3 games at the star gate";
  return "Every task done here!";
}

/* ---------------- the map in the corner (turns with you) ---------------- */
function t3Minimap(){
  const P=T3.P, L=T3.L, cx=W-76, cy=172, R=56, sc=1.15;
  ctx.save();
  ctx.fillStyle="rgba(28,12,52,.6)"; ctx.beginPath(); ctx.arc(cx,cy,R+5,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.clip();
  ctx.translate(cx,cy); ctx.rotate(Math.PI+T3.camYaw);
  function m(x,z){return [-(x-P.x)*sc,(z-P.z)*sc]}
  const o=m(0,0);
  T3_THEME[world].map(m,sc,o);
  L.mapHouses.forEach(function(h){const p=m(h.x,h.z); ctx.save(); ctx.translate(p[0],p[1]); ctx.rotate(-h.a);
    ctx.fillStyle=h.c; ctx.strokeStyle="rgba(60,20,80,.5)"; ctx.lineWidth=1;
    if(h.round){ctx.beginPath();ctx.arc(0,0,h.w*sc*0.5,0,7);ctx.fill();ctx.stroke()} else {ctx.fillRect(-h.w*sc/2,-h.d*sc/2,h.w*sc,h.d*sc);ctx.strokeRect(-h.w*sc/2,-h.d*sc/2,h.w*sc,h.d*sc)}
    ctx.restore()});
  ctx.restore();
  /* markers, kept on the rim when far away */
  function mark(x,z,draw,keep){
    const p=m(x,z), a=Math.PI+T3.camYaw, ca=Math.cos(a), sa=Math.sin(a);
    let rx=p[0]*ca-p[1]*sa, ry=p[0]*sa+p[1]*ca; const d=Math.hypot(rx,ry);
    if(d>R-7){if(!keep)return; rx*=(R-7)/d; ry*=(R-7)/d}
    draw(cx+rx,cy+ry);
  }
  mark(L.gate.x,L.gate.z,function(x,y){star(x,y,7,GOLD)},true);
  mark(L.mirror.x,L.mirror.z,function(x,y){circ(x,y,5,"#ff9ed8");circ(x,y,2.4,"#fff")},false);
  if(TST.q[world]<3||Z.carry)mark(L.pal.x,L.pal.z,function(x,y){ctx.save();ctx.fillStyle="#ff4fa3";heartPath(x,y,8);ctx.fill();ctx.restore()},true);
  if(TST.q[world]===1)mark(L.item.x,L.item.z,function(x,y){circ(x,y,5.5,GOLD);circ(x,y,2.4,"#fff")},true);
  L.sq.forEach(function(s,i){if(TST.sq[world]&(1<<i))return; if(Math.hypot(s.x-P.x,s.z-P.z)>(T3.pw&&T3.pw.light>0?999:24))return;
    mark(s.x,s.z,function(x,y){circ(x,y,4.5,"#ff8ec0");circ(x,y,1.8,"#fff")},false)});
  /* you */
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(-(P.face-T3.camYaw));
  ctx.fillStyle="#fff"; ctx.strokeStyle=CHARS[who].tok; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(6,6); ctx.lineTo(0,3); ctx.lineTo(-6,6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,R+3,0,7); ctx.stroke();
}

/* ---------------- the screen on top ---------------- */
function t3Hud(){
  const T=TOWNS[world];
  tokenWheel();
  panel(18,18,150,46,23); drawSq({hue:0},50,40,0.78); label(sqCount(world)+" / 5",82,48,21,"#fff","left");
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(TASK_BTN.x,TASK_BTN.y,TASK_BTN.w,TASK_BTN.h,15); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6; rr(TASK_BTN.x,TASK_BTN.y,TASK_BTN.w,TASK_BTN.h,15); ctx.stroke(); ctx.restore();
  const dn=TST.done[world].reduce(function(a,b){return a+b},0);
  label("TASKS  "+dn+" / 3",TASK_BTN.x+TASK_BTN.w/2,TASK_BTN.y+20,12,"#ffd9f2");
  /* goal line */
  const g=t3Goal();
  ctx.save(); ctx.font="800 13px ui-rounded,Avenir,sans-serif"; const gw=ctx.measureText(g).width+34;
  ctx.fillStyle="rgba(28,12,52,.66)"; rr(18,114,gw,28,14); ctx.fill(); ctx.restore();
  star(32,128,6,GOLD); label(g,44,133,13,"#fff","left");
  ctx.save(); ctx.textAlign="right"; ctx.globalAlpha=.85; ctx.fillStyle="#fff"; ctx.font="800 12px ui-rounded,Avenir,sans-serif";
  ctx.shadowColor="rgba(20,8,42,.9)"; ctx.shadowBlur=6; ctx.fillText(T3_THEME[world].name,W-24,40); ctx.restore();
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.stroke(); ctx.restore();
  label("<  MAP",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
  t3Minimap();
  if(Z.talk){talkBox(Z.talk);return}
  /* thumb stick */
  const on=JS.id!==null, bx=on?JS.bx:120, by=on?JS.by:420;
  ctx.save(); ctx.globalAlpha=on?0.95:0.6;
  circ(bx,by,JS.R+6,"rgba(28,12,52,.42)");
  ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(bx,by,JS.R,0,7); ctx.stroke();
  for(let i=0;i<4;i++){const a=i*Math.PI/2; ctx.save(); ctx.translate(bx+Math.cos(a)*(JS.R-14),by+Math.sin(a)*(JS.R-14)); ctx.rotate(a);
    ctx.fillStyle="rgba(255,255,255,.6)"; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-6); ctx.lineTo(-4,6); ctx.closePath(); ctx.fill(); ctx.restore()}
  const kx=on?JS.bx+JS.dx*JS.R:bx, ky=on?JS.by+JS.dy*JS.R:by;
  const kg=ctx.createRadialGradient(kx-8,ky-10,3,kx,ky,30); kg.addColorStop(0,"#ffffff"); kg.addColorStop(1,CHARS[who].tok);
  ctx.fillStyle=kg; ctx.beginPath(); ctx.arc(kx,ky,28,0,7); ctx.fill();
  ctx.restore();
  if(!on&&T3.tt<12){ctx.save();ctx.globalAlpha=0.7+Math.sin(t*0.1)*0.25;label("MOVE",120,334,13,"#fff");label("SWIPE TO LOOK",W*0.62,H-22,12,"#fff");ctx.restore()}
  if(on&&Math.hypot(JS.dx,JS.dy)>0.82){ctx.save();ctx.globalAlpha=0.9;label("RUN!",JS.bx,JS.by-JS.R-12,13,GOLD);ctx.restore()}
  button(T3B.jump,"JUMP",WORLDS[world].tint[0],.92);
  t3PowHud();
  if(Z.near){
    const lb={pal:"TALK",buddy:"HI!",mirror:"DRESS",gate:"GO!"}[Z.near];
    ctx.save(); const k=1+Math.sin(t*0.15)*0.06; ctx.translate(T3B.act.x,T3B.act.y); ctx.scale(k,k); ctx.translate(-T3B.act.x,-T3B.act.y);
    button(T3B.act,lb,GOLD,.96); ctx.restore();
  }
}

/* ---------------- hero powers in 3D: two buttons, every hero different ---------------- */
const T3P={p1:{x:902,y:298,r:44},p2:{x:788,y:360,r:41}};
const T3PCD={nova:[10,8],lumi:[6,7],mochi:[7,9],posie:[6,8],zuzu:[4,6],taffy:[3,6],sable:[8,5]};
function t3PowReset(){T3.pw={fly:0,flyY:0,flyBase:0,cd1:0,cd2:0,m1:1,m2:1,scale:1,tscale:1,spd:1,small:0,big:0,glide:0,mag:0,light:0,dash:0,dx:0,dz:0,trail:0,tcol:null,steps:[],rings:[],spring:null}}
function t3PowStep(dt){
  const w=T3.pw, P=T3.P; if(!w)return;
  w.cd1=Math.max(0,w.cd1-dt); w.cd2=Math.max(0,w.cd2-dt);
  w.small=Math.max(0,w.small-dt); w.big=Math.max(0,w.big-dt); w.glide=Math.max(0,w.glide-dt);
  w.mag=Math.max(0,w.mag-dt); w.light=Math.max(0,w.light-dt); w.trail=Math.max(0,w.trail-dt);
  w.tscale=w.small>0?0.55:w.big>0?1.7:1; w.scale+=(w.tscale-w.scale)*Math.min(1,dt*8);
  w.spd=w.small>0?1.35:w.big>0?1.15:w.fly>0?1.45:1;
  /* Flying: her wings carry her up; JUMP takes her higher */
  if(w.fly>0){w.fly-=dt; const base=t3GroundBelow(P.x,P.z,P.y); w.flyBase=base; if(w.flyY<base+1.6)w.flyY=base+1.6;
    const want=(w.flyY-P.y)*3+Math.sin(T3.tt*3)*0.5; P.vy=Math.max(-4,Math.min(8,want))+22*dt; P.ground=false;
    if(w.fly<=0){w.fly=0;w.glide=3.5}}
  /* dashing forward (Glitter Dash, Shooting Star, Candy Rocket) */
  if(w.dash>0){w.dash-=dt; P.x+=w.dx*dt; P.z+=w.dz*dt}
  if(w.trail>0&&T3.tt%0.05<dt)t3Burst(P.x,P.y+0.9*w.scale,P.z,3,w.tcol||[CHARS[who].tok,"#ffffff"]);
  /* Rainbow Glide: float down slowly */
  if(w.glide>0&&!P.ground&&P.vy<-1.6){P.vy=-1.6; if(T3.tt%0.06<dt)t3Burst(P.x,P.y+0.6,P.z,2,["#ff6f91","#ffd23f","#5fe8ff","#b47cff"])}
  if(w.glide>0&&P.ground&&w.glide<4.6)w.glide=0;
  /* Heart Magnet: squishies fly to her */
  if(w.mag>0)t3Pull(P.x,P.z,18,dt*9);
  /* Starlight glow */
  if(w.lightObj){w.lightObj.visible=w.light>0; w.lightObj.position.set(P.x,P.y+1.6*w.scale,P.z); w.lightObj.intensity=w.light>0?Math.min(1,w.light)*40:0}
  /* stairs and bridges fade away */
  for(let i=w.steps.length-1;i>=0;i--){const s=w.steps[i]; s.life-=dt;
    s.mesh.material.opacity=Math.min(0.9,s.life)*(s.life<1.2?0.5+0.5*Math.sin(T3.tt*20):1);
    if(s.life<=0){T3.scene.remove(s.mesh); const k=T3.L.cols.indexOf(s.col); if(k>=0)T3.L.cols.splice(k,1); w.steps.splice(i,1)}}
  /* sound rings */
  for(let i=w.rings.length-1;i>=0;i--){const r=w.rings[i]; r.life-=dt;
    if(r.move){r.x+=r.vx*dt; r.z+=r.vz*dt; r.mesh.position.set(r.x,r.y,r.z); t3Pull(r.x,r.z,3.4,1,true); t3Grab(r.x,r.y,r.z,3)}
    else {r.size+=dt*22; r.mesh.scale.setScalar(r.size)}
    r.mesh.material.opacity=Math.max(0,r.life/r.max)*0.85;
    if(r.life<=0){T3.scene.remove(r.mesh); w.rings.splice(i,1)}}
  /* Flower Spring: land on the flower and bounce high */
  if(w.spring){const f=w.spring; f.life-=dt; f.mesh.rotation.y+=dt*1.5;
    if(P.ground&&Math.hypot(P.x-f.x,P.z-f.z)<1.3&&Math.abs(P.y-f.y)<0.6){P.vy=15;P.ground=false;P.jumps=1;sfx("jump");t3Burst(f.x,f.y+0.3,f.z,24,["#ff8ec0","#ffd23f","#b4ff9a","#fff"]);f.mesh.scale.y=0.5}
    f.mesh.scale.y+=(1-f.mesh.scale.y)*Math.min(1,dt*8);
    if(f.life<=0){T3.scene.remove(f.mesh); w.spring=null}}
}
/* pull squishies that are still hidden toward a spot */
function t3Pull(x,z,R,k,snap){
  const L=T3.L;
  L.sq.forEach(function(s,i){ if(TST.sq[world]&(1<<i))return;
    const dx=x-s.x, dz=z-s.z, d=Math.hypot(dx,dz); if(d>R||d<0.05)return;
    const f=snap?1:Math.min(1,k/Math.max(d,1));
    s.x+=dx*f; s.z+=dz*f; s.y+=((T3.P.y+0.8)-s.y)*(snap?1:Math.min(1,k*0.12));
    const o=T3.sqS[i]; if(o){o.s.position.x=s.x;o.s.position.z=s.z;o.b.position.set(s.x,s.y+3.2,s.z)}
    if(T3.tt%0.08<0.02)t3Burst(s.x,s.y,s.z,2,["#ff6fb5","#ffffff"]) });
}
/* a sound wave can also bring back the lost thing */
function t3Grab(x,y,z,R){
  const L=T3.L, P=T3.P;
  if(TST.q[world]===1&&Math.hypot(L.item.x-x,L.item.z-z)<R){L.item.x=P.x;L.item.z=P.z;L.item.y=P.y+0.8;T3.item.position.set(L.item.x,L.item.y,L.item.z)}
}
function t3PMat(col,op){return new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op===undefined?0.9:op,depthWrite:false})}
/* steps in the air in front of her; each one you can stand on */
function t3Steps(n,rise,gap,cols,w2,life){
  const P=T3.P, w=T3.pw, f=P.face, sx=Math.sin(f), cz=Math.cos(f);
  for(let i=0;i<n;i++){
    const d=1.6+i*gap, top=P.y+rise*(i+1), x=P.x+sx*d, z=P.z+cz*d;
    const g=new THREE.BoxGeometry(w2,0.22,1.25), m=new THREE.Mesh(g,t3PMat(cols[i%cols.length],0.9));
    m.position.set(x,top-0.11,z); m.rotation.y=f; T3.scene.add(m);
    const col=t3Col({x:x,z:z,hw:w2/2,hd:0.62,a:f,top:top,bot:top-0.3});
    w.steps.push({mesh:m,col:col,life:life+i*0.15});
    t3Burst(x,top,z,5,[cols[i%cols.length],"#ffffff"]);
  }
}
function t3PRing(col,move){
  const P=T3.P, w=T3.pw;
  const m=new THREE.Mesh(new THREE.TorusGeometry(1,0.09,8,40),t3PMat(col,0.85));
  m.rotation.x=move?0:Math.PI/2;
  if(move){m.rotation.y=P.face}
  m.position.set(P.x,P.y+(move?1.1:0.3),P.z); T3.scene.add(m);
  const r={mesh:m,life:move?1.6:0.9,max:move?1.6:0.9,size:1,move:move,x:P.x,y:P.y+1.1,z:P.z,vx:Math.sin(P.face)*16,vz:Math.cos(P.face)*16};
  if(move)m.scale.setScalar(1.6);
  w.rings.push(r);
}
function t3Dash(speed,time,cols){
  const P=T3.P, w=T3.pw; w.dash=time; w.dx=Math.sin(P.face)*speed; w.dz=Math.cos(P.face)*speed; w.trail=time+0.25; w.tcol=cols;
}
function t3Power(n){
  const P=T3.P, w=T3.pw, c=CHARS[who], id=c.id;
  if(!w||Z.talk||POP.length)return;
  if((n===1?w.cd1:w.cd2)>0){sfx("nope");return}
  const cd=T3PCD[id]||[5,8], name=n===1?c.power:c.power2;
  if(n===1)w.cd1=cd[0]; else w.cd2=cd[1];
  say(name+"!"); sfx("pop"); tone(n===1?660:520,0.28,"triangle",0.07,0.05,n===1?1320:1040);
  t3Burst(P.x,P.y+1.2*w.scale,P.z,22,[c.tok,"#ffffff",GOLD]);
  const k=id+n;
  if(k==="nova1"){w.fly=8;w.flyBase=t3GroundBelow(P.x,P.z,P.y);w.flyY=Math.max(P.y,w.flyBase)+4.2;P.ground=false;P.jumps=2;w.trail=8;w.tcol=["#ff6fb5","#ffb3d9","#ffffff"];t3Burst(P.x,P.y+0.3,P.z,30,["#ff6fb5","#ffb3d9","#ffffff"])}
  else if(k==="nova2"){w.mag=7;w.trail=7;w.tcol=["#ff6fb5","#ffb3d9"]}
  else if(k==="lumi1"){t3Steps(7,0.55,1.25,["#ff6f91","#ffa45c","#ffd23f","#7be08a","#5fe8ff","#8a7cff","#d07cff"],1.7,12)}
  else if(k==="lumi2"){P.vy=Math.max(P.vy,9.5);P.ground=false;w.glide=5;w.trail=5;w.tcol=["#ff6f91","#ffd23f","#5fe8ff","#b47cff"]}
  else if(k==="mochi1"){w.small=6;w.big=0}
  else if(k==="mochi2"){w.big=7;w.small=0;T3.land=0.18;t3Burst(P.x,P.y+0.1,P.z,40,["#c48cff","#ffffff","#e8d6ff"])}
  else if(k==="posie1"){t3Steps(6,0.75,1.05,["#ffffff","#e6d4ff","#fff3b0"],1.2,10)}
  else if(k==="posie2"){
    const g=new THREE.Group(), petals=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.2,0.18,10),t3PMat("#ff8ec0",0.95)), mid=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,0.24,16),t3PMat("#ffd23f",1));
    g.add(petals); g.add(mid); g.position.set(P.x,t3GroundBelow(P.x,P.z,P.y)+0.1,P.z); T3.scene.add(g);
    if(w.spring)T3.scene.remove(w.spring.mesh);
    w.spring={mesh:g,x:P.x,y:g.position.y-0.1,z:P.z,life:9};
    P.vy=15;P.ground=false;P.jumps=1}
  else if(k==="zuzu1"){t3PRing("#5fe8ff",false);t3Pull(P.x,P.z,11,1,true)}
  else if(k==="zuzu2"){t3PRing("#ff6fb5",true)}
  else if(k==="taffy1"){t3Dash(17,0.45,["#ffd23f","#ffb06a","#ffffff","#ff8ec0"])}
  else if(k==="taffy2"){P.vy=15;P.ground=false;P.jumps=2;t3Dash(9,0.8,["#ff8ec0","#ffb06a","#ffffff"])}
  else if(k==="sable1"){w.light=10; if(!w.lightObj){w.lightObj=new THREE.PointLight("#cdb8ff",40,14,1.6);T3.scene.add(w.lightObj)}}
  else if(k==="sable2"){t3Dash(26,0.35,["#ffffff","#cdb8ff","#ffd23f"]);P.vy=Math.max(P.vy,3)}
}
/* the two buttons: name inside, a dark slice while it charges */
function t3PowBtn(b,name,col,cdLeft,cdMax){
  const ready=cdLeft<=0;
  ctx.save();
  if(ready){const k=1+Math.sin(t*0.12+b.x)*0.04; ctx.translate(b.x,b.y); ctx.scale(k,k); ctx.translate(-b.x,-b.y)}
  button(b,"",col,ready?.95:.7);
  if(!ready){ctx.fillStyle="rgba(20,8,42,.55)"; ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.arc(b.x,b.y,b.r-3,-Math.PI/2,-Math.PI/2+Math.PI*2*(cdLeft/cdMax)); ctx.closePath(); ctx.fill()}
  const ws=name.toUpperCase().split(" ");
  ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.font="900 "+(b.r>42?13:12)+"px ui-rounded,Avenir,sans-serif";
  ctx.shadowColor="rgba(20,8,42,.9)"; ctx.shadowBlur=4;
  if(ws.length>1){ctx.fillText(ws[0],b.x,b.y-2);ctx.fillText(ws.slice(1).join(" "),b.x,b.y+13)} else ctx.fillText(ws[0],b.x,b.y+5);
  ctx.restore();
}
function t3PowHud(){
  const w=T3.pw; if(!w)return; const c=CHARS[who], cd=T3PCD[c.id]||[5,8];
  t3PowBtn(T3P.p1,c.power,c.tok,w.cd1,cd[0]);
  t3PowBtn(T3P.p2,c.power2,GOLD,w.cd2,cd[1]);
}

/* ---------------- plug into the town scene ---------------- */
const TOWN2D=EXTRA.town;
EXTRA.town={
 press:function(code){
  if(!T3.on)return TOWN2D.press(code);
  if(Z.talk){if(code==="Space"||code==="Enter"||code==="KeyF"||code==="Escape"||code==="Backspace"){Z.talk=null;sfx("tap")}return}
  if(code==="Escape"||code==="Backspace"){T3.on=false;scene="closet";return}
  if(code==="Space"){if(Z.near&&T3.P.ground){townAct()}else t3Jump();return}
  if(code==="Enter"||code==="KeyF"){townAct();return}
  if(code==="KeyT"){openTasks("town");return}
  if(code==="KeyR"){t3Power(1);return}
  if(code==="KeyG"){t3Power(2);return}
  const k=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(k>=0&&k!==who){who=k;t3Burst(T3.P.x,T3.P.y+1,T3.P.z,24,[CHARS[k].tok,"#fff"]);say(CHARS[k].name+"!");sfx("pop")}
 },
 tap:function(p,ph,id){
  if(!T3.on)return TOWN2D.tap(p,ph,id);
  if(ph==="up"){ if(id===JS.id){JS.id=null;JS.dx=JS.dy=0} if(id===DR.id)DR.id=null; return }
  if(Z.talk){Z.talk=null;sfx("tap");return}
  if(inRect(p,BACK_BTN)){T3.on=false;scene="closet";sfx("tap");return}
  if(inRect(p,TASK_BTN)){openTasks("town");sfx("tap");return}
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++)if(inCircle(p,sp[i])){if(i!==who){who=i;t3Burst(T3.P.x,T3.P.y+1,T3.P.z,24,[CHARS[i].tok,"#fff"]);sfx("pop")}return}
  if(inCircle(p,T3P.p1)){t3Power(1);return}
  if(inCircle(p,T3P.p2)){t3Power(2);return}
  if(inCircle(p,T3B.jump)){t3Jump();return}
  if(Z.near&&inCircle(p,T3B.act)){townAct();return}
  if(p.x<W*0.45&&p.y>150&&JS.id===null){JS.id=id;JS.bx=Math.max(JS.R+14,Math.min(W*0.45-JS.R,p.x));JS.by=Math.max(170,Math.min(H-JS.R-10,p.y));JS.dx=JS.dy=0;return}
  if(DR.id===null){DR.id=id;DR.lx=p.x;DR.ly=p.y}
 },
 update:function(){ if(!T3.on)return TOWN2D.update(); t3Update() },
 draw:function(){
  if(!T3.on)return TOWN2D.draw();
  try{t3Render()}catch(e){T3.failed=true;T3.on=false;try{console.error(e)}catch(_){} goTown2D(world);return}
  t3Hud();
 }
};
/* moving fingers: the thumb stick and swiping to look */
cv.addEventListener("pointermove",function(e){
  if(scene!=="town"||!T3.on)return;
  const p=toL(e);
  if(e.pointerId===JS.id){let dx=(p.x-JS.bx)/JS.R, dy=(p.y-JS.by)/JS.R; const l=Math.hypot(dx,dy);
    if(l>1){dx/=l;dy/=l} JS.dx=dx; JS.dy=dy; return}
  if(e.pointerId===DR.id){const dx=p.x-DR.lx, dy=p.y-DR.ly; DR.lx=p.x; DR.ly=p.y;
    T3.camYaw-=dx*0.0105; T3.camPitch=Math.max(0.06,Math.min(0.95,T3.camPitch+dy*0.005)); T3.idle=1}
});
