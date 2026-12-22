/* ===========================================================
   NOVA'S UNIVERSE — The Dream Arcade in 3D.
   Four games, each in its own little 3D place, with the old
   rules still running underneath:
     style   Candy Cloud boutique: tap the clothes on the rack
     rhythm  Beat Garden: notes roll down four glowing lanes
     memory  Midnight Carousel: a big wheel of six star lamps
     finale  Shine Show: a theater stage, call each hero on
   Gold arcade tickets float by in every game: grab all 3 for
   an extra star. Fairy Rossy flies along and gives tips.
   =========================================================== */
"use strict";
const DM3={on:false,want:false};
function dm3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Init==="function"&&!T3.failed&&t3Init()}
function dm3Sky(S,c){
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(c[0])},mid:{value:new THREE.Color(c[1])},low:{value:new THREE.Color(c[2])},bot:{value:new THREE.Color(c[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);}"}));
  sky.renderOrder=-10; S.add(sky);
}
function dm3Tex(sz,fn){
  const cv=document.createElement("canvas"); cv.width=cv.height=sz;
  const o=ctx; ctx=cv.getContext("2d"); try{fn(sz)}catch(e){} ctx=o;
  const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; return tx;
}
function dm3Glow(){
  if(!DM3.glowT)DM3.glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.35,"rgba(255,230,250,.7)");r.addColorStop(1,"rgba(255,200,240,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  return DM3.glowT;
}
function dm3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=DM3.bi; DM3.bi=(DM3.bi+1)%DM3.bl.length;
    DM3.bp[i*3]=x; DM3.bp[i*3+1]=y; DM3.bp[i*3+2]=z;
    const a=Math.random()*6.28, u=Math.random()*2-1, sp=1.5+Math.random()*3.5, r=Math.sqrt(1-u*u);
    DM3.bv[i*3]=Math.cos(a)*r*sp; DM3.bv[i*3+1]=u*sp+2.2; DM3.bv[i*3+2]=Math.sin(a)*r*sp; DM3.bl[i]=0.5+Math.random()*0.7;
    c.set(cols[k%cols.length]); DM3.bc[i*3]=c.r; DM3.bc[i*3+1]=c.g; DM3.bc[i*3+2]=c.b}
}
function dm3Lights(S,sky,ground,sun,k){
  S.add(new THREE.HemisphereLight(sky,ground,1.5*(k||1)));
  const dl=new THREE.DirectionalLight(sun,1.9*(k||1)); dl.castShadow=true; dl.shadow.mapSize.set(1024,1024);
  const sc=dl.shadow.camera; sc.left=-14;sc.right=14;sc.top=14;sc.bottom=-14;sc.near=1;sc.far=80; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  dl.position.set(6,22,-10); dl.target.position.set(0,0,4); S.add(dl); S.add(dl.target);
}
/* where the hero stands and where the camera looks, per game */
const DM3_SET={
  style: {hero:{x:1.25,z:4.3,face:Math.PI+0.45},cam:[0.0,2.0,0.5],look:[-1.55,1.55,5],ros:{pin:{x:-6.0,y:1.1,z:4.9}}},
  rhythm:{hero:{x:0,z:10.5,face:Math.PI},cam:[0,3.4,-3.0],look:[0,1.3,6.5],ros:{pin:{x:3.4,y:1.2,z:7.5}}},
  memory:{hero:{x:4.0,z:3.2,face:Math.PI-0.45},cam:[0,2.85,-1.6],look:[0,3.0,5.5],ros:{pin:{x:5.4,y:1.2,z:7.2}}},
  finale:{hero:{x:-3.4,z:3.2,face:Math.PI+0.5},cam:[0,1.95,-2.6],look:[0,1.45,4.5],ros:{pin:{x:4.7,y:1.5,z:5.6}}}
};
function dm3Build(){
  const sub=M.sub, S=new THREE.Scene(); DM3.scene=S; DM3.anim=[]; DM3.sub=sub; DM3.set=DM3_SET[sub]||DM3_SET.style;
  const R=t3Rng(91+stage*7);
  const saveL=T3.L; T3.L={cols:[],solid:[],anim:[],mapHouses:[]};
  try{
    if(sub==="style")dm3BuildStyle(S,R);
    else if(sub==="rhythm")dm3BuildRhythm(S,R);
    else if(sub==="memory")dm3BuildMemory(S,R);
    else dm3BuildFinale(S,R);
    T3.L.anim.forEach(function(f){DM3.anim.push(f)});
  }finally{T3.L=saveL}
  /* sparkles */
  const N=420, bg=new THREE.BufferGeometry(); DM3.bp=new Float32Array(N*3); DM3.bc=new Float32Array(N*3); DM3.bv=new Float32Array(N*3); DM3.bl=new Float32Array(N); DM3.bi=0;
  for(let i=0;i<N;i++)DM3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(DM3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(DM3.bc,3));
  DM3.pts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.32,map:dm3Glow(),transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  DM3.pts.frustumCulled=false; S.add(DM3.pts);
  /* three gold tickets float by, one after another */
  DM3.tix=[]; DM3.tgot=0;
  const tt=dm3Tex(128,function(){ctx.save(); ctx.translate(64,64); ctx.rotate(-0.12);
    ctx.fillStyle="#ffd23f"; rr(-56,-34,112,68,10); ctx.fill(); ctx.strokeStyle="#ff6fb5"; ctx.lineWidth=5; rr(-50,-28,100,56,8); ctx.stroke();
    ctx.fillStyle="#b4246f"; ctx.font="900 26px ui-rounded,Avenir,sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("TICKET",0,2);
    star(-40,0,8,"#ff6fb5"); star(40,0,8,"#ff6fb5"); ctx.restore()});
  const spots=dm3TicketSpots(sub);
  for(let i=0;i<3;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tt,transparent:true,depthWrite:false}));
    sp.scale.set(1.0,1.0,1); sp.visible=false; S.add(sp);
    const g=new THREE.Sprite(new THREE.SpriteMaterial({map:dm3Glow(),color:"#ffe27a",transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); g.scale.set(1.9,1.9,1); sp.add(g); g.scale.set(1.8,1.8,1);
    DM3.tix.push({sp:sp,p:spots[i],t0:3+i*7,life:7.5,got:false,gone:false})}
}
function dm3TicketSpots(sub){
  if(sub==="style")return [{x:-1.2,y:3.3,z:5},{x:1.0,y:3.0,z:6},{x:-3.4,y:2.8,z:5.5}];
  if(sub==="rhythm")return [{x:3.4,y:2.2,z:6},{x:-3.4,y:2.6,z:8},{x:2.8,y:3.0,z:10}];
  if(sub==="memory")return [{x:-5.2,y:1.5,z:3},{x:5.6,y:4.6,z:4},{x:-5.0,y:4.8,z:4}];
  return [{x:3.8,y:3.4,z:4},{x:-1.6,y:4.0,z:5},{x:4.5,y:1.6,z:3}];
}
/* ---------- Candy Cloud boutique ---------- */
function dm3BuildStyle(S,R){
  const TH=T3_THEME[3];
  S.fog=new THREE.Fog(TH.fog,30,140); dm3Sky(S,TH.sky); if(typeof t3Pano==="function")t3Pano(S,3);
  dm3Lights(S,TH.hemi[0],TH.hemi[1],TH.sun,1);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(60,48),t3Mat("#ffe0f0",{roughness:0.9})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; S.add(fl);
  const stg=new THREE.Mesh(new THREE.CylinderGeometry(7,7.3,0.3,48),t3Mat("#ffffff",{roughness:0.35})); stg.position.set(0,0.15,4); stg.receiveShadow=true; S.add(stg);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(7.05,0.09,8,64),t3Mat("#ff6fb5",{emissive:"#ff6fb5",emissiveIntensity:0.5})); rim.rotation.x=Math.PI/2; rim.position.set(0,0.3,4); S.add(rim);
  /* a candy-cloud rack with two rows of floating bubbles */
  const rack=new THREE.Group(); S.add(rack);
  [-5.3,1.3].forEach(function(x){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,2.0,10),t3Mat("#ffd23f",{metalness:0.5,roughness:0.3})); p.position.set(x,1.0,5.3); rack.add(p)});
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,6.6,10),t3Mat("#ffd23f",{metalness:0.5,roughness:0.3})); bar.rotation.z=Math.PI/2; bar.position.set(-2.0,2.05,5.3); rack.add(bar);
  for(let i=0;i<7;i++)t3Cloud(S,T3.L,-7+i*2.4+R(),0.2,9+R()*2,1.4+R()*0.8);
  for(let i=0;i<6;i++)t3Cloud(S,T3.L,(R()-0.5)*40,9+R()*6,14+R()*20,2+R()*2);
  /* shop fronts around */
  const HC=[["#ffd1e8","#ff6fb5","#fff3fa"],["#d9ccff","#9b7bff","#ffffff"],["#fff3b0","#ffb84f","#ffffff"]];
  [[-11,12,0.5],[11,14,-0.5],[-15,20,0.3],[14,22,-0.3]].forEach(function(a,i){const c=HC[i%3];
    t3House(S,T3.L,{x:a[0],z:a[1],a:a[2]+Math.PI,w:4.4,d:3.6,h:4.2,body:c[0],roof:c[1],trim:c[2],awning:c[1]})});
  /* the clothes, one bubble each */
  DM3.items=M.tray.map(function(it,i){
    const n=M.tray.length, per=Math.ceil(n/2), row=i<per?0:1, k=row?i-per:i, cnt=row?n-per:per;
    const x=-2.0+((cnt-1)/2-k)*1.05, y=row?0.78:1.62, z=5.0;
    const g=new THREE.Group(); g.position.set(x,y,z); S.add(g);
    const tx=dm3Tex(192,function(){ctx.clearRect(0,0,192,192); drawItem(it.kind,PALC[it.col],96,100,2.9)});
    const bub=new THREE.Mesh(new THREE.SphereGeometry(0.47,24,18),new THREE.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:0.32,roughness:0.08,metalness:0.1,emissive:"#ffd6f0",emissiveIntensity:0.25,depthWrite:false}));
    g.add(bub);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true})); sp.scale.set(0.92,0.92,1); g.add(sp);
    if(!row){const h=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.015,6,16,Math.PI),t3Mat("#ffd23f",{metalness:0.5})); h.position.y=0.6; g.add(h);
      const s2=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,0.3,4),t3Mat("#ffd23f")); s2.position.y=0.46; g.add(s2)}
    return {g:g,bub:bub,sp:sp,x:x,y:y,z:z,ph:i*0.7,gone:false,fly:0};
  });
}
/* ---------- Beat Garden ---------- */
function dm3BuildRhythm(S,R){
  S.fog=new THREE.Fog("#f3c6ff",26,110); dm3Sky(S,["#7a5cff","#d88cff","#ffc6e8","#ffe8f4"]); if(typeof t3Pano==="function")t3Pano(S,3);
  dm3Lights(S,"#fff0ff","#9fd08f","#ffe6f6",1);
  const gt=t3Grass("#a8e09a","#6fc07a",["#ffffff","#ffd6f0","#fff2a8"]); gt.repeat.set(20,20);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({map:gt,roughness:0.95})); gr.rotation.x=-Math.PI/2; gr.position.z=20; gr.receiveShadow=true; S.add(gr);
  DM3.lanes=[]; DM3.laneX=[1.95,0.65,-0.65,-1.95];
  for(let l=0;l<4;l++){const c=CHARS[(l+1)*2%7].tok;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,9.6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.32,depthWrite:false}));
    m.rotation.x=-Math.PI/2; m.position.set(DM3.laneX[l],0.03,5.6); S.add(m);
    const pad=new THREE.Mesh(new THREE.CylinderGeometry(0.52,0.52,0.12,32),t3Mat(c,{emissive:c,emissiveIntensity:0.4,roughness:0.3}));
    pad.position.set(DM3.laneX[l],0.08,1.6); S.add(pad);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.6,0.05,8,32),t3Mat("#ffffff",{emissive:"#ffffff",emissiveIntensity:0.6})); ring.rotation.x=Math.PI/2; ring.position.set(DM3.laneX[l],0.16,1.6); S.add(ring);
    DM3.lanes.push({m:m,pad:pad,ring:ring,c:c})}
  const line=new THREE.Mesh(new THREE.BoxGeometry(5.6,0.04,0.08),t3Mat("#ffffff",{emissive:"#ffe6a8",emissiveIntensity:0.8})); line.position.set(0,0.05,1.6); S.add(line);
  /* a flower stage at the far end where the hero dances */
  const st=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.6,0.4,40),t3Mat("#ffd6ec",{roughness:0.4})); st.position.set(0,0.2,10.5); st.receiveShadow=true; S.add(st);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2, p=new THREE.Mesh(new THREE.SphereGeometry(0.55,14,10),t3Mat(i%2?"#ff8ec0":"#ffffff",{roughness:0.5}));
    p.scale.set(1,0.35,1.5); p.position.set(Math.cos(a)*2.6,0.25,10.5+Math.sin(a)*2.6); p.rotation.y=-a; S.add(p)}
  t3Ring(S,0,0,13.5,4.2,RAINBOW,0.16,0);
  for(let i=0;i<16;i++){const d=i%2?1:-1, x=d*(4.5+R()*9), z=2+R()*22;
    if(R()<0.5)t3Tree(S,T3.L,x,z,0.8+R()*0.5,["#ffb3d9","#c9b8ff","#b6e6a0","#ffd6a8"][Math.floor(R()*4)],Math.floor(R()*3));
    else t3Mushroom(S,T3.L,x,z,0.8+R()*0.6,["#ff6fb5","#9b7bff","#5fd2a0","#ffb84f"][Math.floor(R()*4)],"#ffffff")}
  for(let i=0;i<6;i++)t3Cloud(S,T3.L,(R()-0.5)*50,10+R()*6,16+R()*20,2+R()*2);
  /* notes are glowing gems */
  DM3.noteG=new THREE.OctahedronGeometry(0.34,1); DM3.notes=new Map();
}
/* ---------- Midnight Carousel ---------- */
function dm3BuildMemory(S,R){
  S.fog=new THREE.Fog("#2a1a5a",30,120); dm3Sky(S,["#0d0830","#2a1760","#6a3a9a","#1a0e3a"]);
  S.add(new THREE.HemisphereLight("#b9a8ff","#2a1a4a",1.1));
  const dl=new THREE.DirectionalLight("#cfc4ff",1.0); dl.position.set(-6,18,-8); S.add(dl);
  /* the night sky full of stars */
  const n=600, sg=new THREE.BufferGeometry(), sp=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=R()*Math.PI*2, e=0.05+R()*1.2, r=200; sp[i*3]=Math.cos(a)*Math.cos(e)*r; sp[i*3+1]=Math.sin(e)*r*0.8; sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
  sg.setAttribute("position",new THREE.BufferAttribute(sp,3));
  S.add(new THREE.Points(sg,new THREE.PointsMaterial({size:1.4,map:dm3Glow(),transparent:true,depthWrite:false,color:"#fff6d8",fog:false})));
  const gr=new THREE.Mesh(new THREE.CircleGeometry(60,48),t3Mat("#3b2a6e",{roughness:0.9})); gr.rotation.x=-Math.PI/2; S.add(gr);
  /* the big wheel of six star lamps */
  const cx=0, cy=2.8, cz=5.5, RR=2.3; DM3.wc={x:cx,y:cy,z:cz};
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,0.3,24),t3Mat("#ffd23f",{metalness:0.6,roughness:0.25,emissive:"#ffb300",emissiveIntensity:0.3}));
  hub.rotation.x=Math.PI/2; hub.position.set(cx,cy,cz); S.add(hub);
  const rimM=t3Mat("#ffd6f8",{emissive:"#ff9ee0",emissiveIntensity:0.35,metalness:0.3});
  const rim=new THREE.Mesh(new THREE.TorusGeometry(RR,0.06,8,64),rimM); rim.position.set(cx,cy,cz+0.05); S.add(rim);
  [-1,1].forEach(function(d){const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,cy+0.2,10),t3Mat("#c9a7ff",{metalness:0.4})); leg.position.set(cx+d*0.9,cy/2,cz+0.4); leg.rotation.z=d*0.28; S.add(leg)});
  /* lights strung round the rim */
  const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.06,8,6),new THREE.MeshBasicMaterial({color:"#fff3b0"}),36), mm=new THREE.Matrix4();
  for(let i=0;i<36;i++){const a=i/36*Math.PI*2; mm.makeTranslation(cx+Math.cos(a)*RR,cy+Math.sin(a)*RR,cz-0.02); bulbs.setMatrixAt(i,mm)} S.add(bulbs);
  const sh=new THREE.Shape(); for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5, r=i%2?0.24:0.55; if(i)sh.lineTo(Math.cos(a)*r,Math.sin(a)*r); else sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const stG=new THREE.ExtrudeGeometry(sh,{depth:0.16,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:2}); stG.center();
  DM3.nodes=[];
  for(let i=0;i<6;i++){const a=Math.PI/2-i*Math.PI*2/6, x=cx+Math.cos(a)*RR, y=cy+Math.sin(a)*RR, c=CHARS[i].tok;
    const spoke=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,RR,6),rimM); spoke.position.set((cx+x)/2,(cy+y)/2,cz+0.03); spoke.rotation.z=a-Math.PI/2; S.add(spoke);
    const g=new THREE.Group(); g.position.set(x,y,cz-0.15); S.add(g);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.62,24,18),new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:0.35,roughness:0.1,emissive:c,emissiveIntensity:0.2,depthWrite:false}));
    g.add(lamp);
    const m=t3Mat(c,{emissive:c,emissiveIntensity:0.35,roughness:0.3,metalness:0.2}), s=new THREE.Mesh(stG,m); g.add(s);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dm3Glow(),color:c,transparent:true,opacity:0.0,depthWrite:false,blending:THREE.AdditiveBlending})); halo.scale.set(3,3,1); g.add(halo);
    const num=new THREE.Sprite(new THREE.SpriteMaterial({map:dm3Tex(64,function(){ctx.fillStyle="rgba(26,12,48,.75)";ctx.beginPath();ctx.arc(32,32,26,0,7);ctx.fill();ctx.fillStyle="#fff";ctx.font="900 34px ui-rounded,Avenir,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(i+1),32,34)}),transparent:true,depthWrite:false}));
    num.scale.set(0.42,0.42,1); num.position.set(0.55,-0.55,-0.1); g.add(num);
    DM3.nodes.push({g:g,s:s,m:m,lamp:lamp,halo:halo,c:c,x:x,y:y,z:cz-0.15,lit:0})}
  /* a little carousel down in front */
  const base=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.1,0.3,32),t3Mat("#ffd6f8",{roughness:0.4})); base.position.set(-7.5,0.15,12); S.add(base);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(2.3,1.3,24,1,true),new THREE.MeshStandardMaterial({map:t3Canvas(256,64,function(g2,w,h){for(let i=0;i<16;i++){g2.fillStyle=i%2?"#ff6fb5":"#ffffff";g2.fillRect(i*w/16,0,w/16,h)}}),side:THREE.DoubleSide,roughness:0.6}));
  cone.position.set(-7.5,3.5,12); S.add(cone);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,3,10),t3Mat("#ffd23f",{metalness:0.6})); pole.position.set(-7.5,1.6,12); S.add(pole);
  DM3.anim.push(function(tt){cone.rotation.y=tt*0.4});
  for(let i=0;i<8;i++){const x=(R()-0.5)*30, z=12+R()*20; t3Tree(S,T3.L,x,z,0.9+R()*0.5,["#6a4bb0","#8a5cc8","#5a3a9a"][Math.floor(R()*3)],Math.floor(R()*3))}
}
/* ---------- Shine Show theater ---------- */
function dm3BuildFinale(S,R){
  S.fog=new THREE.Fog("#2a0f3a",24,90); dm3Sky(S,["#1a0828","#3a1450","#6a2a70","#1a0828"]);
  S.add(new THREE.HemisphereLight("#ffd6f0","#3a1a40",0.9));
  const key=new THREE.SpotLight("#fff0d8",60,30,0.42,0.5,1.2); key.position.set(0,9,0.5); key.target.position.set(0,0,4.5); key.castShadow=true; key.shadow.mapSize.set(1024,1024); S.add(key); S.add(key.target);
  /* stage floor and the curtains */
  const wood=t3Canvas(256,256,function(g,w,h){for(let i=0;i<8;i++){g.fillStyle=i%2?"#c98c52":"#b8783e";g.fillRect(0,i*h/8,w,h/8)} g.strokeStyle="rgba(80,40,10,.25)";for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke()}});
  wood.repeat.set(3,2);
  const fl=new THREE.Mesh(new THREE.BoxGeometry(16,0.6,8),[t3Mat("#7a3a18"),t3Mat("#7a3a18"),new THREE.MeshStandardMaterial({map:wood,roughness:0.5}),t3Mat("#7a3a18"),t3Mat("#ffd23f",{emissive:"#ffb300",emissiveIntensity:0.4}),t3Mat("#7a3a18")]);
  fl.position.set(0,0.3,5); fl.receiveShadow=true; S.add(fl);
  const audF=new THREE.Mesh(new THREE.PlaneGeometry(60,40),t3Mat("#2a1236",{roughness:0.9})); audF.rotation.x=-Math.PI/2; audF.position.set(0,0,-6); S.add(audF);
  const curT=t3Canvas(256,256,function(g,w,h){for(let i=0;i<16;i++){const x=i*w/16, gr=g.createLinearGradient(x,0,x+w/16,0); gr.addColorStop(0,"#9a1458"); gr.addColorStop(0.5,"#ff4fa0"); gr.addColorStop(1,"#9a1458"); g.fillStyle=gr; g.fillRect(x,0,w/16,h)}});
  const curM=new THREE.MeshStandardMaterial({map:curT,roughness:0.7,side:THREE.DoubleSide});
  const back=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshStandardMaterial({color:"#3a1450",roughness:0.8})); back.position.set(0,4.8,9); back.rotation.y=Math.PI; S.add(back);
  [-1,1].forEach(function(d){const c=new THREE.Mesh(new THREE.PlaneGeometry(3.2,9),curM); c.position.set(d*6.6,4.8,2.2); c.rotation.y=Math.PI; S.add(c)});
  const top=new THREE.Mesh(new THREE.PlaneGeometry(16,1.6),curM); top.position.set(0,8.6,2.1); top.rotation.y=Math.PI; S.add(top);
  /* stars on the back wall, footlights, spotlight beams */
  for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dm3Glow(),color:["#ffd23f","#ff8ec0","#c9a7ff"][i%3],transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    s.scale.setScalar(0.6+R()*0.7); s.position.set((R()-0.5)*13,2+R()*6,8.9); S.add(s)}
  for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),new THREE.MeshBasicMaterial({color:"#fff3b0"})); b.position.set(-6+i*1.5,0.68,1.05); S.add(b)}
  DM3.beams=[];
  [-1,1].forEach(function(d){const cm=new THREE.Mesh(new THREE.ConeGeometry(1.6,9,24,1,true),new THREE.MeshBasicMaterial({color:"#fff2c8",transparent:true,opacity:0.08,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
    cm.position.set(d*3.5,4.8,4.5); S.add(cm); DM3.beams.push({m:cm,d:d})});
  /* a spotlight circle in the middle where the called hero appears */
  const spot=new THREE.Mesh(new THREE.CircleGeometry(1.4,40),new THREE.MeshBasicMaterial({color:"#fff6d8",transparent:true,opacity:0.35,depthWrite:false})); spot.rotation.x=-Math.PI/2; spot.position.set(0,0.62,4.5); S.add(spot); DM3.spot=spot;
  DM3.cast={}; DM3.castCur=-1; DM3.castT=0;
}
function dm3Enter(){
  if(!dm3Ok())return false;
  try{
    dm3Build();
    DM3.last=performance.now(); DM3.tt=0; DM3.yaw=0; DM3.idle=0; DM3.autoT=0; DM3.spin=0; DM3.hop=0;
    DM3.rig=null; DM3.pet=null; DM3.on=true; DR.id=null; DM3.lastFound=0; DM3.lastLit=-1; DM3.lastI=0;
    ROS.lead=0; ROS.tg=null; if(ROS.g)ROS.g.pos=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} DM3.on=false; return false}
}
function dm3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!DM3.rig||DM3.rig.id!==id)){if(DM3.rig&&DM3.rig.root.parent)DM3.rig.root.parent.remove(DM3.rig.root); DM3.rig=h3Make(id); DM3.scene.add(DM3.rig.root)}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!DM3.pet||DM3.pet.kind!==pk){if(DM3.pet&&DM3.pet.root&&DM3.pet.root.parent)DM3.pet.root.parent.remove(DM3.pet.root); DM3.pet=p3Make(pk); if(DM3.pet.root)DM3.scene.add(DM3.pet.root)}}
}
function dm3Screen(x,y,z){
  if(!DM3.V)DM3.V=new THREE.Vector3();
  const v=DM3.V.set(x,y,z).project(T3.cam); if(v.z>1)return null;
  return {x:(v.x+1)/2*W,y:(1-v.y)/2*H};
}
/* ---------- every frame ---------- */
function dm3Update(){
  const now=performance.now(); let dt=(now-DM3.last)/1000; DM3.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); DM3.tt+=dt; DM3.dt=dt;
  const tt=DM3.tt, sub=DM3.sub;
  DM3.anim.forEach(function(f){try{f(tt,dt)}catch(e){}});
  for(let i=0;i<DM3.bl.length;i++){if(DM3.bl[i]<=0)continue; DM3.bl[i]-=dt; DM3.bv[i*3+1]-=6*dt; DM3.bp[i*3]+=DM3.bv[i*3]*dt; DM3.bp[i*3+1]+=DM3.bv[i*3+1]*dt; DM3.bp[i*3+2]+=DM3.bv[i*3+2]*dt; if(DM3.bl[i]<=0)DM3.bp[i*3+1]=-999}
  DM3.pts.geometry.attributes.position.needsUpdate=true; DM3.pts.geometry.attributes.color.needsUpdate=true;
  DM3.idle+=dt; DM3.spin=Math.max(0,DM3.spin-dt); DM3.hop=Math.max(0,DM3.hop-dt);
  if(sub==="style")dm3UpStyle(dt,tt);
  else if(sub==="rhythm")dm3UpRhythm(dt,tt);
  else if(sub==="memory")dm3UpMemory(dt,tt);
  else dm3UpFinale(dt,tt);
  /* tickets */
  DM3.tix.forEach(function(k){
    if(k.got){if(k.sp.visible){k.sp.scale.multiplyScalar(Math.max(0,1-dt*6)); k.sp.position.y+=dt*3; if(k.sp.scale.x<0.05)k.sp.visible=false} return}
    const a=tt-k.t0; k.sp.visible=!M.done&&a>0&&a<k.life;
    if(a>=k.life)k.gone=true;
    if(k.sp.visible){const f=Math.min(1,a*3,(k.life-a)*2); k.sp.scale.set(f,f,1); k.sp.position.set(k.p.x+Math.sin(tt*1.3+k.t0)*0.4,k.p.y+Math.sin(tt*2+k.t0)*0.25,k.p.z); k.sp.material.rotation=Math.sin(tt*3)*0.15}
  });
  if(!M.done&&DM3.idle>8&&tt-DM3.autoT>14){DM3.autoT=tt; dm3Help(true)}
  if(ROS.lead>0)ROS.lead=Math.max(0,ROS.lead-dt);
}
function dm3UpStyle(dt,tt){
  const hero=DM3.set.hero;
  DM3.items.forEach(function(e,i){
    const it=M.tray[i];
    if(it&&it.gone&&!e.gone){e.gone=true; e.fly=0.001; dm3Burst(e.x,e.y,e.z,26,[PALC[it.col],"#ffffff","#ffd23f"]); DM3.spin=1.1; e.from={x:e.g.position.x,y:e.g.position.y,z:e.g.position.z}}
    if(e.gone){ if(e.fly>0&&e.g.visible){e.fly+=dt*1.6; const k=Math.min(1,e.fly);
        e.g.position.set(e.from.x+(hero.x-e.from.x)*k,e.from.y+(1.3-e.from.y)*k+Math.sin(k*Math.PI)*1.2,e.from.z+(hero.z-e.from.z)*k); e.g.scale.setScalar(1-k*0.8);
        if(k>=1){e.g.visible=false; dm3Burst(hero.x,1.3,hero.z,30,["#ffd23f","#ff8ec0","#ffffff"])}}
      return}
    const kf=(typeof showKeys==="function"&&showKeys()&&M.kf===i)?1.18:1;
    e.g.position.y=e.y+Math.sin(tt*1.6+e.ph)*0.08; e.g.rotation.y=Math.sin(tt*0.9+e.ph)*0.25; e.g.scale.setScalar(kf);
    if(M.shake>0&&DM3.wrong===i)e.g.position.x=e.x+Math.sin(tt*60)*0.06; else e.g.position.x=e.x;
  });
}
function dm3UpRhythm(dt,tt){
  const seen=new Set();
  M.notes.forEach(function(n){
    if(n.y<-130)return;
    let m=DM3.notes.get(n);
    if(!m){const c=CHARS[(n.l+1)*2%7].tok; m=new THREE.Mesh(DM3.noteG,t3Mat(c,{emissive:c,emissiveIntensity:0.6,roughness:0.2,metalness:0.2}));
      const h=new THREE.Sprite(new THREE.SpriteMaterial({map:dm3Glow(),color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); h.scale.set(1.5,1.5,1); m.add(h);
      DM3.scene.add(m); DM3.notes.set(n,m)}
    seen.add(n);
    if(n.hit&&!m.userData.hit){m.userData.hit=1; dm3Burst(m.position.x,m.position.y,m.position.z,20,[CHARS[(n.l+1)*2%7].tok,"#ffffff","#ffd23f"]); DM3.hop=0.25}
    m.visible=!n.hit&&n.y>-130; if(n.y<-60)m.scale.setScalar(Math.max(0.05,(n.y+130)/70)); else m.scale.setScalar(1);
    const z=1.6+(430-n.y)*0.0165;
    m.position.set(DM3.laneX[n.l],0.5+(n.dead?-0.3:0),z); m.rotation.y=tt*2+n.l; m.material.opacity=n.dead?0.3:1; m.material.transparent=!!n.dead;
  });
  DM3.notes.forEach(function(m,n){if(!seen.has(n))m.visible=false});
  DM3.lanes.forEach(function(L,l){const f=M.flash[l]>0; L.m.material.opacity=f?0.62:0.3; L.pad.position.y=f?0.02:0.08; L.ring.scale.setScalar(f?1.25:1)});
  if(M.combo>0&&M.combo%5===0&&DM3.lastCombo!==M.combo){DM3.lastCombo=M.combo; DM3.spin=1.0}
}
function dm3UpMemory(dt,tt){
  DM3.nodes.forEach(function(nd,i){
    const on=M.lit===i;
    nd.lit+=((on?1:0)-nd.lit)*Math.min(1,dt*14);
    nd.m.emissiveIntensity=0.35+nd.lit*1.6; nd.halo.material.opacity=nd.lit*0.95; nd.lamp.material.opacity=0.3+nd.lit*0.4;
    const kf=(typeof showKeys==="function"&&showKeys()&&M.phase==="play"&&M.kf===i)?0.2:0;
    nd.g.scale.setScalar(1+nd.lit*0.25+kf); nd.s.rotation.y=Math.sin(tt*1.2+i)*0.3+nd.lit*tt*4;
    if(on&&DM3.lastLit!==i)dm3Burst(nd.x,nd.y,nd.z-0.3,16,[nd.c,"#ffffff"]);
  });
  DM3.lastLit=M.lit;
}
function dm3UpFinale(dt,tt){
  const cur=M.cues[Math.min(M.i,M.cues.length-1)];
  if(DM3.lastI!==M.i){DM3.lastI=M.i; if(M.flash>0){dm3Burst(0,1.6,4.5,34,[CHARS[M.cues[M.i-1]]?CHARS[M.cues[M.i-1]].tok:"#ffd23f","#ffd23f","#ffffff"]); DM3.hop=0.4}}
  if(DM3.castCur!==cur){DM3.castCur=cur; DM3.castT=0;
    Object.keys(DM3.cast).forEach(function(k){DM3.cast[k].root.visible=false});
    const id=CHARS[cur].id;
    if(!DM3.cast[id]&&typeof h3Make==="function"){DM3.cast[id]=h3Make(id); DM3.scene.add(DM3.cast[id].root)}
    if(DM3.cast[id])DM3.cast[id].root.visible=!M.done;
    dm3Burst(0,1.2,4.5,30,[CHARS[cur].tok,"#ffffff","#ffd23f"]);
  }
  DM3.castT+=dt;
  DM3.beams.forEach(function(b){b.m.rotation.z=b.d*(0.32+Math.sin(tt*0.8+b.d)*0.12)});
  DM3.spot.material.color.set(CHARS[cur].tok); DM3.spot.material.opacity=0.28+Math.sin(tt*4)*0.06;
  const id=CHARS[cur].id, r=DM3.cast[id];
  if(r){const pop=Math.min(1,DM3.castT*4); r.root.scale.setScalar(Math.max(0.05,pop*1.35));
    if(r.ready){ac3Still(r); h3Step(r,dt,{x:0,y:0.6,z:4.5,face:Math.PI+Math.sin(tt*2.2)*0.5,spd:0,ground:true})}
    else r.root.position.set(0,0.6,4.5);
    if(M.done)r.root.visible=false}
}
/* ---------- drawing ---------- */
function dm3Render(){
  const cam=T3.cam, set=DM3.set, H0=set.hero;
  dm3Rigs();
  if(cam.fov!==56){cam.fov=56;cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=DM3.sub==="memory"||DM3.sub==="finale"?1.15:(T3_THEME[3].exp||0.95);
  const y=DM3.yaw, c=set.cam, l=set.look, cy=Math.cos(y), sy=Math.sin(y);
  const px=l[0]+(c[0]-l[0])*cy+(c[2]-l[2])*sy, pz=l[2]-(c[0]-l[0])*sy+(c[2]-l[2])*cy;
  cam.position.set(px,c[1],pz); cam.lookAt(l[0],l[1],l[2]);
  const rig=DM3.rig, dt=DM3.dt||0.016, tt=DM3.tt||0;
  let face=H0.face, hy=DM3.sub==="rhythm"?0.4:(DM3.sub==="style"?0.3:(DM3.sub==="finale"?0.6:0));
  if(DM3.spin>0)face+=(1-DM3.spin)*Math.PI*2;
  if(DM3.sub==="rhythm")face+=Math.sin(tt*4.2)*0.35;
  const bob=DM3.hop>0?Math.sin(DM3.hop/0.4*Math.PI)*0.35:(DM3.sub==="rhythm"?Math.abs(Math.sin(tt*4.2))*0.12:0);
  if(rig&&rig.ready)ac3Still(rig);
  if(rig&&rig.root)rig.root.scale.setScalar(DM3.sub==="rhythm"?1.6:1);
  if(rig&&rig.ready)h3Step(rig,dt,{x:H0.x,y:hy+bob,z:H0.z,face:face,spd:DM3.sub==="rhythm"?0.6+0.4*Math.sin(tt*2.1):0,ground:true});
  else if(rig&&rig.root)rig.root.position.set(H0.x,hy,H0.z);
  if(DM3.pet&&DM3.pet.root)p3Step(DM3.pet,dt,{x:H0.x+(DM3.sub==="finale"?1.3:-1.3),y:hy,z:H0.z-0.6,face:H0.face,spd:0,air:0});
  try{rsBuild(); rsPlace(dt)}catch(e){}
  T3.r.render(DM3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function dm3Hud(){
  const sub=DM3.sub;
  tokenWheel();
  if(sub==="style"){
    panel(W/2-230,108,460,66,24);
    label("MATCH",W/2-188,146,12,"#ffd9f2");
    M.want.forEach(function(w,i){const x=W/2-110+i*120, y=141;
      circ(x,y,22,M.found[i]?"rgba(95,232,176,.3)":"rgba(28,12,50,.45)");
      ctx.save(); ctx.strokeStyle=M.found[i]?MINT:"rgba(255,255,255,.4)"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(x,y,22,0,7); ctx.stroke(); ctx.restore();
      drawItem(w.kind,PALC[w.col],x,y,0.56);
      if(M.found[i]){ctx.save();ctx.globalAlpha=.9;star(x+17,y-15,7,MINT);ctx.restore()}
      label(SLOTN[i],x+30,y+5,11,M.found[i]?MINT:"#ffd9f2","left")});
    bar(W/2-200,H-30,400,12,M.time/M.max,M.time<300?MAG:MINT);
  } else if(sub==="rhythm"){
    panel(W/2-190,108,380,48,24);
    label("HITS  "+M.hits+" / "+M.total,W/2-92,138,15);
    label("COMBO  "+M.combo,W/2+96,138,15,M.combo>4?GOLD:"#fff");
    bar(W/2-150,148,300,6,M.hits/M.total,MINT);
    /* big tap pads at the bottom, lined up with the lanes */
    DM3.lanes.forEach(function(L,l){const s=dm3Screen(DM3.laneX[l],0.1,1.6); if(!s)return; const f=M.flash[l]>0;
      ctx.save(); ctx.globalAlpha=f?0.9:0.5; ctx.strokeStyle=f?GOLD:"#fff"; ctx.lineWidth=f?5:3; ctx.beginPath(); ctx.arc(s.x,s.y,40,0,7); ctx.stroke(); ctx.restore();
      label(["A","S","D","F"][l],s.x,s.y+6,15,"rgba(255,255,255,.85)")});
  } else if(sub==="memory"){
    panel(W/2-180,H-66,360,48,24);
    label(M.phase==="show"?"WATCH THE STARS":"YOUR TURN!",W/2-60,H-36,15,M.phase==="show"?"#fff":GOLD);
    for(let i=0;i<3;i++){ctx.save();ctx.globalAlpha=i<M.lives?1:.22; star(W/2+80+i*28,H-42,11,GOLD); ctx.restore()}
    bar(W/2-150,H-26,300,6,M.step/M.seq.length,VIOLET);
  } else {
    const cur=M.cues[Math.min(M.i,M.cues.length-1)];
    if(!M.done){const c=CHARS[cur];
      panel(W/2-200,104,400,64,26);
      label("CALL "+c.name.toUpperCase()+" TO THE STAGE!",W/2,132,17,c.tok);
      bar(W/2-150,150,300,9,M.timer/M.win,M.timer<M.win*0.3?MAG:GOLD)}
    MODE_finale.row().forEach(function(b,i){const c=CHARS[i];
      ctx.save(); circ(b.x,b.y,b.r,"rgba(20,8,40,.72)"); ctx.strokeStyle=c.tok; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(b.x,b.y,b.r-2,0,7); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r-4,0,7); ctx.clip(); drawChar(c,b.x,b.y+62,0.74,1,false,0,0,0); ctx.restore();
      if(typeof showKeys==="function"&&showKeys()&&M.kf===i){ctx.save();ctx.strokeStyle=GOLD;ctx.lineWidth=4;ctx.beginPath();ctx.arc(b.x,b.y,b.r+6,0,7);ctx.stroke();ctx.restore()}});
    label(M.ok+" / "+M.cues.length,W-70,128,16,GOLD);
  }
  /* tickets counter */
  panel(W-176,84,150,40,20);
  for(let i=0;i<3;i++){ctx.save(); ctx.globalAlpha=i<DM3.tgot?1:0.3; ctx.fillStyle="#ffd23f"; rr(W-160+i*34,95,28,18,4); ctx.fill(); ctx.restore()}
  label(String(DM3.tgot),W-46,110,14,"#ffe9a8","left");
  if(sub!=="finale"){const b=ROS.btn; rsFace(b.x,b.y,b.r);
    ctx.save(); ctx.fillStyle="rgba(46,12,72,.85)"; rr(b.x-30,b.y+b.r+2,60,20,10); ctx.fill(); ctx.restore();
    label("HELP",b.x,b.y+b.r+17,12,"#ffd9f2")}
  hint(sub==="style"?"TAP THE CLOTHES THAT MATCH  ·  1-9 KEYS":sub==="rhythm"?"TAP THE PADS AS THE GEMS ARRIVE  ·  A S D F":sub==="memory"?"WATCH, THEN TAP THE STARS IN ORDER  ·  1-6":"TAP THE HERO THE STAGE CALLS  ·  1-7");
}
function dm3Help(auto){
  const sub=DM3.sub;
  if(sub==="style"){const k=M.want.findIndex(function(w,j){return !M.found[j]}); if(k<0)return;
    const i=M.tray.findIndex(function(it){return !it.gone&&it.kind===M.want[k].kind&&it.col===M.want[k].col});
    if(i>=0){const e=DM3.items[i]; ROS.tg={x:e.x,y:e.y-0.4,z:e.z}; ROS.lead=4}
    rsSay(auto?"Look closely! Find the "+SLOTN[k].toLowerCase()+" with the same color.":"Match the look at the top! Tap the "+SLOTN[k].toLowerCase()+" that's the same color. I'll show you one.","star")}
  else if(sub==="rhythm")rsSay("Tap a pad right when a gem reaches the white line. Feel the beat!","star");
  else if(sub==="memory")rsSay(M.phase==="show"?"Watch which stars light up, and remember the order!":"Now tap the stars in the same order they lit up. Star "+(M.seq[M.step]+1)+" comes next!","star");
  else rsSay("Look at who the stage is calling, then tap that hero at the bottom!","star");
}
function dm3Tap(p,ph,id){
  if(ph!=="down"){if(id===DR.id)DR.id=null; return}
  if(tokenTap&&DM3.sub!=="finale"&&tokenTap(p))return;
  if(DM3.sub!=="finale"&&Math.hypot(p.x-ROS.btn.x,p.y-ROS.btn.y)<ROS.btn.r+8){dm3Help(false);return}
  DM3.idle=0;
  /* tickets first */
  for(let i=0;i<DM3.tix.length;i++){const k=DM3.tix[i]; if(!k.sp.visible||k.got)continue;
    const s=dm3Screen(k.sp.position.x,k.sp.position.y,k.sp.position.z); if(s&&Math.hypot(s.x-p.x,s.y-p.y)<58){
      k.got=true; DM3.tgot++; sfx("win"); dm3Burst(k.sp.position.x,k.sp.position.y,k.sp.position.z,30,["#ffd23f","#ff8ec0","#ffffff"]);
      say("GOLD TICKET  "+DM3.tgot+" / 3"); if(DM3.tgot===3)rsSay("All 3 gold tickets! That's an extra star for you!","star"); return}}
  const sub=DM3.sub;
  if(sub==="style"){let best=-1,bd=70;
    DM3.items.forEach(function(e,i){if(e.gone)return; const s=dm3Screen(e.g.position.x,e.g.position.y,e.g.position.z); if(!s)return; const d=Math.hypot(s.x-p.x,s.y-p.y); if(d<bd){bd=d;best=i}});
    if(best>=0){DM3.wrong=best; MODE_style.choose(best); return}}
  else if(sub==="rhythm"){if(p.y>H*0.55){let best=-1,bd=1e9;
      DM3.lanes.forEach(function(L,l){const s=dm3Screen(DM3.laneX[l],0.1,1.6); if(!s)return; const d=Math.abs(s.x-p.x); if(d<bd){bd=d;best=l}});
      if(best>=0){MODE_rhythm.hitLane(best); return}}}
  else if(sub==="memory"){let best=-1,bd=80;
    DM3.nodes.forEach(function(nd,i){const s=dm3Screen(nd.x,nd.y,nd.z); if(!s)return; const d=Math.hypot(s.x-p.x,s.y-p.y); if(d<bd){bd=d;best=i}});
    if(best>=0){MODE_memory.hitNode(best); return}}
  else {const row=MODE_finale.row(); for(let i=0;i<row.length;i++)if(inCircle(p,row[i])){MODE_finale.answer(i);return}
    const sp=tokenSpots(); for(let i=0;i<sp.length;i++)if(inCircle(p,sp[i])){MODE_finale.answer(i);return}}
  if(DR.id===null){DR.id=id;DR.lx=p.x;DR.ly=p.y}
}
/* ---------- plug into the old brain games ---------- */
(function(){
  const B=MODE_brain, oInit=B.init, oUpd=B.update, oDraw=B.draw, oTap=B.tap;
  ROS.cardTop=function(){return DM3.on};
  (ROS.hosts=ROS.hosts||[]).push({stage:true,get sd(){return (DM3.set&&DM3.set.ros.sd)||2},get fw(){return DM3.set?DM3.set.ros.fw:0},get pin(){return DM3.set?DM3.set.ros.pin:null},
    on:function(){return DM3.on&&scene==="play"},get scene(){return DM3.scene},
    get P(){const h=DM3.set.hero; return {x:h.x,y:DM3.sub==="rhythm"?0.4:0,z:h.z,face:h.face}},get tt(){return DM3.tt},get dt(){return DM3.dt||0.016},ground:function(){return 0}});
  B.init=function(){ oInit.apply(this,arguments); DM3.on=false; DM3.want=true };
  B.update=function(){ if(DM3.want&&!DM3.on){DM3.want=false; dm3Enter()} oUpd.apply(this,arguments); if(DM3.on)dm3Update() };
  B.draw=function(){ if(!DM3.on)return oDraw.apply(this,arguments);
    try{dm3Render()}catch(e){try{console.error(e)}catch(_){} DM3.on=false; return oDraw.apply(this,arguments)}
    dm3Hud() };
  B.tap=function(p,ph,id){ if(!DM3.on)return oTap.apply(this,arguments); dm3Tap(p,ph,id) };
  cv.addEventListener("pointermove",function(e){
    if(!DM3.on||scene!=="play"||e.pointerId!==DR.id)return;
    const p=toL(e), dx=p.x-DR.lx; DR.lx=p.x; DR.ly=p.y;
    DM3.yaw=Math.max(-0.35,Math.min(0.35,DM3.yaw-dx*0.004));
  });
  /* all three gold tickets add a star to a win */
  const _fs=finishStage; finishStage=function(win,stars){
    const was=DM3.on; DM3.on=false;
    if(was&&win&&DM3.tgot>=3){const a=Array.prototype.slice.call(arguments); a[1]=Math.min(3,(stars||1)+1); if(a[2])a[2]+="  ·  3 gold tickets"; return _fs.apply(this,a)}
    return _fs.apply(this,arguments)};
})();
