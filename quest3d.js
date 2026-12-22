/* ================= WHISPER WOODS in 3D =================
   The same star-shard maze as before, now a real forest you walk through:
   trees and bushes for walls, a stream Lumi bridges, crystals Zuzu smashes,
   a fallen log Mochi squishes under, a gap Nova flies over, rocks Posie
   sketches steps up, thorns Taffy dashes through, and dark mist Sable lights.
   Same rules and maps as the old one, so nothing about winning changes. */
const Q3={on:false,T:3.4};
const Q3B={clue:{x:902,y:196,r:34}};
function q3Ok(){return typeof THREE!=="undefined"&&window.THREE&&typeof t3Can==="function"&&!T3.failed&&t3Init()}
function q3Pos(c,r){return {x:(c-(M.cols-1)/2)*Q3.T, z:(r-(M.rows-1)/2)*Q3.T}}
function q3Tile(x,z){const c=Math.floor(x/Q3.T+M.cols/2), r=Math.floor(z/Q3.T+M.rows/2);
  if(r<0||c<0||r>=M.rows||c>=M.cols)return {ch:"#",c:c,r:r}; return {ch:M.map[r][c],c:c,r:r}}
function q3Blocked(x,z){
  const q=q3Tile(x,z), ch=q.ch, k=q.c+","+q.r;
  if(ch==="#")return true;
  if(ch==="~")return !M.bridges[k];
  if(ch==="c")return true;
  if(ch==="l")return !M.squish;
  if(ch==="g")return !(Q3.fly>0);
  if(ch==="r")return !M.ramps[k];
  if(ch==="x")return !(Q3.dash>0);
  return false;
}
/* ---------- building the forest ---------- */
function q3Build(){
  const S=new THREE.Scene(), TH=T3_THEME[4]||{sky:["#1d2b5e","#4a5fa0","#f2a7c2","#ffd9c0"],fog:"#7d86b8",hemi:["#c9d4ff","#3f6b5a"],sun:"#ffd8b8"};
  Q3.scene=S; Q3.obj={}; Q3.anim=[];
  S.fog=new THREE.Fog("#5a6a9a",26,120);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(TH.sky[0])},mid:{value:new THREE.Color(TH.sky[1])},low:{value:new THREE.Color(TH.sky[2])},bot:{value:new THREE.Color(TH.sky[3])}},
    vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform vec3 top,mid,low,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):(h>0.0?mix(low,mid,smoothstep(0.0,0.18,h)):mix(low,bot,smoothstep(0.0,-0.35,h)));gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}"}));
  sky.renderOrder=-10; S.add(sky);
  if(typeof t3Pano==="function")t3Pano(S,4);
  S.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],1.7));
  const dl=new THREE.DirectionalLight(TH.sun,2.0); dl.castShadow=true; dl.shadow.mapSize.set(1536,1536);
  const sc=dl.shadow.camera; sc.left=-30;sc.right=30;sc.top=30;sc.bottom=-30;sc.near=1;sc.far=140; dl.shadow.bias=-0.0006; dl.shadow.normalBias=0.03;
  S.add(dl); S.add(dl.target); Q3.sun=dl;
  Q3.lamp=new THREE.PointLight("#ffe2b8",14,11,1.6); S.add(Q3.lamp);
  const T=Q3.T, Wd=M.cols*T, Hd=M.rows*T, R=t3Rng(55+stage*7);
  /* grass, and a soft mossy path wherever you can walk */
  const gr=t3Grass("#3f8a5f","#1f5236",["#ffd6f0","#fff2a8","#c9b8ff","#9ff0d0"]); gr.repeat.set(16,16);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(Wd+120,Hd+120),new THREE.MeshStandardMaterial({map:gr,roughness:0.95}));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; S.add(ground);
  const pc=document.createElement("canvas"); pc.width=M.cols*32; pc.height=M.rows*32; const pg=pc.getContext("2d");
  pg.filter="blur(7px)";
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){const ch=M.map[r][c]; if(ch==="#")continue;
    pg.fillStyle=ch==="d"?"rgba(30,40,60,.75)":"rgba(214,184,140,.62)"; pg.fillRect(c*32+3,r*32+3,26,26)}
  const ptx=new THREE.CanvasTexture(pc); ptx.colorSpace=THREE.SRGBColorSpace;
  const path=new THREE.Mesh(new THREE.PlaneGeometry(Wd,Hd),new THREE.MeshStandardMaterial({map:ptx,transparent:true,roughness:0.9,depthWrite:false}));
  path.rotation.x=-Math.PI/2; path.position.y=0.02; path.receiveShadow=true; S.add(path);
  /* hedges for every wall square, tall trees along the edge and here and there,
     with their leaves high up so you can always see her from behind */
  const walls=[]; for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++)if(M.map[r][c]==="#")walls.push([c,r]);
  const trees=walls.filter(function(w){const edge=w[0]===0||w[1]===0||w[0]===M.cols-1||w[1]===M.rows-1; return edge?R()<0.7:R()<0.2});
  const trunkG=new THREE.CylinderGeometry(0.2,0.34,5.2,8); trunkG.translate(0,2.6,0);
  const leafG=new THREE.IcosahedronGeometry(1,1), bushG=new THREE.IcosahedronGeometry(1,1), hedgeG=new THREE.BoxGeometry(1,1,1);
  const trunks=new THREE.InstancedMesh(trunkG,new THREE.MeshStandardMaterial({color:"#6b4a3a",roughness:0.9}),trees.length);
  const leaves=new THREE.InstancedMesh(leafG,new THREE.MeshStandardMaterial({color:"#ffffff",roughness:0.8,flatShading:true}),trees.length*3);
  const hedges=new THREE.InstancedMesh(hedgeG,new THREE.MeshStandardMaterial({color:"#ffffff",roughness:0.9}),walls.length);
  const bushes=new THREE.InstancedMesh(bushG,new THREE.MeshStandardMaterial({color:"#ffffff",roughness:0.85,flatShading:true}),walls.length*4);
  [trunks,leaves,hedges,bushes].forEach(function(m){m.castShadow=true;m.receiveShadow=true});
  const LEAF=["#2f8f6b","#3fae7e","#55c993","#2a6f63","#3a9c86","#ff9ec8","#b49cff","#68d6a8"], o=new THREE.Object3D(), col=new THREE.Color();
  let li=0, bi=0;
  walls.forEach(function(w,i){
    const p=q3Pos(w[0],w[1]);
    o.position.set(p.x,0.6,p.z); o.rotation.set(0,0,0); o.scale.set(T*1.01,1.2,T*1.01); o.updateMatrix(); hedges.setMatrixAt(i,o.matrix);
    col.set(i%2?"#2f7f5c":"#2a7556"); hedges.setColorAt(i,col);
    for(let k=0;k<4;k++){
      o.position.set(p.x+(R()-0.5)*T*0.75,1.2+R()*0.15,p.z+(R()-0.5)*T*0.75); o.rotation.set(0,R()*6,0); const bs=0.42+R()*0.3; o.scale.set(bs,bs*0.7,bs); o.updateMatrix();
      bushes.setMatrixAt(bi,o.matrix); col.set(R()<0.22?(R()<0.5?"#ff9ec8":"#c9a8ff"):(R()<0.5?"#3d9a6c":"#48ad79")); bushes.setColorAt(bi,col); bi++}
  });
  trees.forEach(function(w,i){
    const p=q3Pos(w[0],w[1]), s=0.9+R()*0.35, tx=p.x+(R()-0.5)*0.8, tz=p.z+(R()-0.5)*0.8;
    o.position.set(tx,0,tz); o.rotation.set(0,R()*6,0); o.scale.set(s,s*(0.95+R()*0.25),s); o.updateMatrix(); trunks.setMatrixAt(i,o.matrix);
    for(let k=0;k<3;k++){
      o.position.set(tx+(R()-0.5)*1.4,5.4*s+0.3+k*0.8*s,tz+(R()-0.5)*1.4); o.rotation.set(R(),R(),R());
      const ls=(1.7-k*0.3)*s*(0.9+R()*0.3); o.scale.set(ls,ls*0.8,ls); o.updateMatrix(); leaves.setMatrixAt(li,o.matrix);
      col.set(LEAF[(R()<0.18?5+Math.floor(R()*2):Math.floor(R()*5))]); col.offsetHSL(0,0,(R()-0.5)*0.06); leaves.setColorAt(li,col); li++}
  });
  S.add(trunks); S.add(leaves); S.add(hedges); S.add(bushes);
  /* remember each tree so the ones between the camera and her can step aside */
  Q3.trees=trees.map(function(w,i){const m=new THREE.Matrix4(); trunks.getMatrixAt(i,m); const ls=[0,1,2].map(function(k){const n=new THREE.Matrix4(); leaves.getMatrixAt(i*3+k,n); return n});
    const e=new THREE.Vector3().setFromMatrixPosition(m); return {x:e.x,z:e.z,m:m,ls:ls,hid:false}});
  Q3.trunks=trunks; Q3.leaves=leaves;
  /* glowing mushrooms and flowers along the paths */
  const mush=new THREE.Group(); S.add(mush);
  const capG=new THREE.SphereGeometry(0.28,12,8,0,Math.PI*2,0,Math.PI/2), stemG=new THREE.CylinderGeometry(0.07,0.09,0.3,6); stemG.translate(0,0.15,0);
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){ if(M.map[r][c]!=="."||R()>0.16)continue;
    const p=q3Pos(c,r), x=p.x+(R()-0.5)*T*0.8, z=p.z+(R()-0.5)*T*0.8, cc=["#ff8fd0","#7fe8ff","#ffd36b","#c9a8ff"][Math.floor(R()*4)];
    const g=new THREE.Group(); g.position.set(x,0,z); const k=0.7+R()*0.8; g.scale.setScalar(k);
    g.add(new THREE.Mesh(stemG,t3Mat("#fff3e0")));
    const cap=new THREE.Mesh(capG,new THREE.MeshStandardMaterial({color:cc,emissive:cc,emissiveIntensity:0.9,roughness:0.5})); cap.position.y=0.28; g.add(cap);
    mush.add(g)}
  /* the special squares */
  Q3.items=[];
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
    const ch=M.map[r][c], p=q3Pos(c,r), key=c+","+r; let g=null;
    if(ch==="~"){g=new THREE.Group();
      const wt=new THREE.Mesh(new THREE.BoxGeometry(T,0.1,T),new THREE.MeshStandardMaterial({color:"#4fb4ef",emissive:"#1a5a9a",emissiveIntensity:0.4,roughness:0.15,metalness:0.1,transparent:true,opacity:0.9}));
      wt.position.y=0.03; g.add(wt);
      const br=new THREE.Group(); br.visible=false; g.userData.bridge=br; g.add(br);
      ["#ff6f91","#ffa45c","#ffd23f","#7be08a","#5fe8ff","#8a7cff"].forEach(function(cl,i){const b=new THREE.Mesh(new THREE.BoxGeometry(T*0.98,0.12,T*0.15),new THREE.MeshStandardMaterial({color:cl,emissive:cl,emissiveIntensity:0.5}));
        b.position.set(0,0.2+Math.sin((i+0.5)/6*Math.PI)*0.12,-T*0.42+i*T*0.168); br.add(b)});
      Q3.anim.push(function(tt){wt.material.emissiveIntensity=0.35+Math.sin(tt*2+c)*0.1})}
    else if(ch==="c"){g=new THREE.Group();
      for(let i=0;i<7;i++){const h=0.9+R()*1.6, m=new THREE.Mesh(new THREE.ConeGeometry(0.22+R()*0.18,h,6),new THREE.MeshStandardMaterial({color:"#9ff0ff",emissive:"#2fa9d8",emissiveIntensity:0.8,roughness:0.15,metalness:0.2,transparent:true,opacity:0.92}));
        m.position.set((R()-0.5)*T*0.7,h/2,(R()-0.5)*T*0.7); m.rotation.set((R()-0.5)*0.5,0,(R()-0.5)*0.5); m.castShadow=true; g.add(m)}}
    else if(ch==="l"){g=new THREE.Group();
      const lg=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.46,T*1.15,12),t3Mat("#7a5238")); lg.rotation.z=Math.PI/2; lg.position.y=1.05; lg.castShadow=true; g.add(lg);
      [-1,1].forEach(function(sd){const st=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,0.9,10),t3Mat("#6b4a3a")); st.position.set(sd*T*0.5,0.45,0); g.add(st)});
      const moss=new THREE.Mesh(new THREE.SphereGeometry(0.5,10,6,0,6.3,0,1.2),t3Mat("#4fae6e")); moss.position.y=1.3; moss.scale.set(1.8,0.5,0.9); g.add(moss)}
    else if(ch==="g"){g=new THREE.Group();
      const hole=new THREE.Mesh(new THREE.BoxGeometry(T,0.05,T),new THREE.MeshBasicMaterial({color:"#05080c"})); hole.position.y=0.035; g.add(hole);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(T*0.5,0.08,6,4),new THREE.MeshStandardMaterial({color:"#ff7fc8",emissive:"#ff4fa3",emissiveIntensity:0.6})); rim.rotation.x=Math.PI/2; rim.rotation.z=Math.PI/4; rim.position.y=0.08; rim.scale.set(1.35,1.35,1); g.add(rim)}
    else if(ch==="r"){g=new THREE.Group();
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(T*0.55,0),t3Mat("#7d7494",{flatShading:true})); rock.position.y=0.9; rock.scale.set(1,1.1,1); rock.castShadow=true; g.add(rock);
      const steps=new THREE.Group(); steps.visible=false; g.userData.steps=steps; g.add(steps);
      for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(T*0.9,0.14,T*0.22),new THREE.MeshStandardMaterial({color:"#efe4ff",emissive:"#b47cff",emissiveIntensity:0.7,transparent:true,opacity:0.92}));
        s.position.set(0,0.35+i*0.42,-T*0.36+i*T*0.24); steps.add(s)}}
    else if(ch==="x"){g=new THREE.Group();
      for(let i=0;i<14;i++){const h=0.6+R()*1.1, m=new THREE.Mesh(new THREE.ConeGeometry(0.07,h,5),t3Mat("#c86bb0"));
        m.position.set((R()-0.5)*T*0.85,h/2,(R()-0.5)*T*0.85); m.rotation.set((R()-0.5)*0.9,0,(R()-0.5)*0.9); g.add(m)}
      const vine=new THREE.Mesh(new THREE.TorusKnotGeometry(0.6,0.06,64,6,2,3),t3Mat("#5a3a74")); vine.position.y=0.7; vine.scale.set(1.6,0.8,1.6); g.add(vine)}
    else if(ch==="d"){g=new THREE.Mesh(new THREE.BoxGeometry(T,3.4,T),new THREE.MeshBasicMaterial({color:"#04070a",transparent:true,opacity:0.86,depthWrite:false}));
      g.position.y=1.7; g.renderOrder=3; g.userData.dark=true}
    else if(ch==="S"){g=new THREE.Group();
      const st=new THREE.Mesh(new THREE.OctahedronGeometry(0.42,0),new THREE.MeshStandardMaterial({color:"#ffd23f",emissive:"#ffb000",emissiveIntensity:1.1,metalness:0.4,roughness:0.25}));
      st.position.y=1.1; st.scale.set(0.8,1.25,0.8); g.add(st);
      const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.45,9,10,1,true),new THREE.MeshBasicMaterial({color:"#ffe27a",transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide})); beam.position.y=4.5; g.add(beam);
      Q3.anim.push(function(tt){st.rotation.y=tt*1.6+c; st.position.y=1.1+Math.sin(tt*2+r)*0.12})}
    else if(ch==="o"){g=new THREE.Group();
      const gm=new THREE.Mesh(new THREE.OctahedronGeometry(0.26,0),new THREE.MeshStandardMaterial({color:"#9ff0ff",emissive:"#2fb8e8",emissiveIntensity:1,metalness:0.3,roughness:0.2}));
      gm.position.y=0.8; g.add(gm); Q3.anim.push(function(tt){gm.rotation.y=tt*2+c; gm.position.y=0.8+Math.sin(tt*2.5+c)*0.1})}
    else if(ch==="P"){g=new THREE.Group();
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.0,0.13,10,40),new THREE.MeshStandardMaterial({color:"#9fe8c8",emissive:"#3fae7e",emissiveIntensity:0.5}));
      ring.position.y=1.25; g.add(ring);
      const disc=new THREE.Mesh(new THREE.CircleGeometry(0.95,32),new THREE.MeshBasicMaterial({color:"#c8ffe8",transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false})); disc.position.y=1.25; g.add(disc);
      g.userData.ring=ring; g.userData.disc=disc;
      Q3.anim.push(function(tt){const on=M.shards>=M.need; ring.material.emissive.set(on?"#ffb000":"#3fae7e"); ring.material.emissiveIntensity=on?1.2+Math.sin(tt*5)*0.3:0.5;
        disc.material.color.set(on?"#fff2b0":"#c8ffe8"); disc.material.opacity=on?0.55+Math.sin(tt*4)*0.15:0.25; ring.rotation.z=tt*(on?2:0.4); g.rotation.y=Math.sin(tt*0.4)*0.3})}
    if(g){g.position.x+=p.x; g.position.z+=p.z; S.add(g); Q3.obj[key]=g}
  }
  /* fireflies */
  const N=180, fg=new THREE.BufferGeometry(), fp=new Float32Array(N*3), ff=new Float32Array(N);
  for(let i=0;i<N;i++){fp[i*3]=(R()-0.5)*Wd; fp[i*3+1]=0.4+R()*3.5; fp[i*3+2]=(R()-0.5)*Hd; ff[i]=R()*6.28}
  fg.setAttribute("position",new THREE.BufferAttribute(fp,3));
  const glowT=t3Canvas(64,64,function(g){const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,"rgba(255,255,220,1)");r.addColorStop(.35,"rgba(220,255,150,.7)");r.addColorStop(1,"rgba(160,255,120,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
  const flies=new THREE.Points(fg,new THREE.PointsMaterial({size:0.32,map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xeaffb0}));
  S.add(flies);
  Q3.anim.push(function(tt,dt){for(let i=0;i<N;i++){fp[i*3]+=Math.sin(tt*0.6+ff[i])*dt*0.4; fp[i*3+1]+=Math.cos(tt*0.9+ff[i]*2)*dt*0.25; fp[i*3+2]+=Math.cos(tt*0.5+ff[i])*dt*0.4} fg.attributes.position.needsUpdate=true;
    flies.material.opacity=0.6+Math.sin(tt*3)*0.3});
  /* sparkle bursts */
  const BN=200, bg=new THREE.BufferGeometry(); Q3.bp=new Float32Array(BN*3); Q3.bv=new Float32Array(BN*3); Q3.bl=new Float32Array(BN); Q3.bc=new Float32Array(BN*3); Q3.bi=0;
  for(let i=0;i<BN;i++)Q3.bp[i*3+1]=-999;
  bg.setAttribute("position",new THREE.BufferAttribute(Q3.bp,3)); bg.setAttribute("color",new THREE.BufferAttribute(Q3.bc,3));
  Q3.bpts=new THREE.Points(bg,new THREE.PointsMaterial({size:0.34,map:glowT,transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending}));
  Q3.bpts.frustumCulled=false; S.add(Q3.bpts);
  /* clue beam */
  Q3.clueBeam=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.6,14,12,1,true),new THREE.MeshBasicMaterial({color:"#ffd23f",transparent:true,opacity:0.35,depthWrite:false,side:THREE.DoubleSide,fog:false}));
  Q3.clueBeam.position.y=7; Q3.clueBeam.visible=false; S.add(Q3.clueBeam);
  /* shadow blob under the hero */
  Q3.shadow=new THREE.Mesh(new THREE.CircleGeometry(0.5,20),new THREE.MeshBasicMaterial({color:"#000",transparent:true,opacity:0.28,depthWrite:false}));
  Q3.shadow.rotation.x=-Math.PI/2; S.add(Q3.shadow);
  Q3.built=stage;
}
function q3Burst(x,y,z,n,cols){
  const c=new THREE.Color();
  for(let k=0;k<n;k++){const i=Q3.bi; Q3.bi=(Q3.bi+1)%Q3.bl.length;
    Q3.bp[i*3]=x;Q3.bp[i*3+1]=y;Q3.bp[i*3+2]=z; const a=Math.random()*6.283,s=1.5+Math.random()*3;
    Q3.bv[i*3]=Math.cos(a)*s;Q3.bv[i*3+1]=2+Math.random()*4;Q3.bv[i*3+2]=Math.sin(a)*s;
    Q3.bl[i]=0.8+Math.random()*0.7; c.setStyle(cols[k%cols.length]); Q3.bc[i*3]=c.r;Q3.bc[i*3+1]=c.g;Q3.bc[i*3+2]=c.b}
}
/* ---------- entering ---------- */
function q3Enter(){
  if(!q3Ok())return false;
  try{
    q3Build();
    let sx=0,sz=0;
    for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++)if(M.map[r][c]==="."&&!sx&&r===Math.floor((M.py-QOY)/TS)&&c===Math.floor((M.px-QOX)/TS)){const p=q3Pos(c,r);sx=p.x;sz=p.z}
    if(!sx){const c=Math.floor((M.px-QOX)/TS), r=Math.floor((M.py-QOY)/TS), p=q3Pos(c,r); sx=p.x; sz=p.z}
    Q3.P={x:sx,z:sz,y:0,vy:0,ground:true,face:Math.PI/2,spd:0,vx:0,vz:0,petX:sx-1.4,petZ:sz,petY:0,petV:0,petYaw:Math.PI/2};
    Q3.camYaw=Math.PI/2; Q3.camPitch=0.6; Q3.cd=7.6; Q3.last=performance.now(); Q3.tt=0; Q3.fly=0; Q3.dash=0; Q3.light=0; Q3.cd1=0; Q3.cd2=0; Q3.land=0; Q3.mag=0;
    Q3.rig=null; Q3.pet=null; Q3.on=true; JS.id=null; DR.id=null;
    return true;
  }catch(e){try{console.error(e)}catch(_){} Q3.on=false; return false}
}
function q3Rigs(){
  const id=CHARS[who].id;
  if(typeof h3Make==="function"&&(!Q3.rig||Q3.rig.id!==id)){if(Q3.rig&&Q3.rig.root.parent)Q3.rig.root.parent.remove(Q3.rig.root); Q3.rig=h3Make(id); Q3.scene.add(Q3.rig.root)}
  if(typeof p3Make==="function"){const pk=P3.kinds[PET[id]];
    if(!Q3.pet||Q3.pet.kind!==pk){if(Q3.pet&&Q3.pet.root&&Q3.pet.root.parent)Q3.pet.root.parent.remove(Q3.pet.root); Q3.pet=p3Make(pk); if(Q3.pet.root)Q3.scene.add(Q3.pet.root)}}
}
/* ---------- powers: each hero opens their own kind of path ---------- */
const Q3CD=[3.5,6];
function q3Ahead(n){ /* the squares in front of her, up to n */
  const P=Q3.P, out=[]; const dx=Math.sin(P.face), dz=Math.cos(P.face);
  for(let i=1;i<=n;i++){const q=q3Tile(P.x+dx*Q3.T*i,P.z+dz*Q3.T*i); out.push(q)}
  return out;
}
function q3Power(n){
  if(M.done)return;
  if((n===1?Q3.cd1:Q3.cd2)>0){sfx("nope");return}
  const c=CHARS[who], id=c.id, P=Q3.P;
  if(n===1)Q3.cd1=id==="mochi"?0.6:Q3CD[0]; else Q3.cd2=Q3CD[1];
  sfx("pop"); tone(n===1?660:520,0.28,"triangle",0.07,0.05,n===1?1320:1040);
  q3Burst(P.x,P.y+1.2,P.z,22,[c.tok,"#ffffff",GOLD]); say((n===1?c.power:c.power2)+"!");
  if(n===2){ /* every second power also pulls gems and shards close by to her */
    Q3.mag=id==="nova"?6:2.2; return}
  if(id==="lumi"){let k=0; q3Ahead(4).forEach(function(q){if(q.ch==="~"){M.bridges[q.c+","+q.r]=1;k++; const o=Q3.obj[q.c+","+q.r]; if(o&&o.userData.bridge)o.userData.bridge.visible=true}}); if(k)say("BRIDGE!")}
  else if(id==="zuzu"){let k=0; for(let r=0;r<M.rows;r++)for(let cc=0;cc<M.cols;cc++){if(M.map[r][cc]!=="c")continue; const p=q3Pos(cc,r);
      if(Math.hypot(p.x-P.x,p.z-P.z)<Q3.T*2.7){M.map[r][cc]="."; k++; const o=Q3.obj[cc+","+r]; if(o){Q3.scene.remove(o)} q3Burst(p.x,1,p.z,26,["#9ff0ff","#ffffff","#5fe8ff"])}}
    if(k)say("SMASH!")}
  else if(id==="mochi"){ const q=q3Tile(P.x,P.z); if(M.squish&&q.ch==="l")return; M.squish=!M.squish}
  else if(id==="nova"){Q3.fly=3.2}
  else if(id==="posie"){let k=0; q3Ahead(3).forEach(function(q){if(q.ch==="r"){M.ramps[q.c+","+q.r]=1;k++; const o=Q3.obj[q.c+","+q.r]; if(o&&o.userData.steps)o.userData.steps.visible=true}}); if(k)say("STEPS!")}
  else if(id==="taffy"){Q3.dash=1.1}
  else if(id==="sable"){Q3.light=8}
}
function q3Clue(){
  if(M.gems<=0||M.clueT>0||M.done)return;
  MODE_quest.useClue();
  if(M.clueTo){const c=Math.floor((M.clueTo.x-QOX)/TS), r=Math.floor((M.clueTo.y-QOY)/TS), p=q3Pos(c,r); Q3.clueAt=p}
}
/* ---------- every frame ---------- */
function q3Update(){
  const now=performance.now(); let dt=(now-Q3.last)/1000; Q3.last=now; dt=Math.min(0.05,Math.max(0.001,dt)); Q3.tt+=dt; Q3.dt=dt;
  const P=Q3.P, tt=Q3.tt;
  Q3.anim.forEach(function(f){f(tt,dt)});
  for(let i=0;i<Q3.bl.length;i++){if(Q3.bl[i]<=0)continue; Q3.bl[i]-=dt; Q3.bv[i*3+1]-=7*dt; Q3.bp[i*3]+=Q3.bv[i*3]*dt; Q3.bp[i*3+1]+=Q3.bv[i*3+1]*dt; Q3.bp[i*3+2]+=Q3.bv[i*3+2]*dt; if(Q3.bl[i]<=0)Q3.bp[i*3+1]=-999}
  Q3.bpts.geometry.attributes.position.needsUpdate=true; Q3.bpts.geometry.attributes.color.needsUpdate=true;
  if(typeof fxStep==="function")fxStep();
  Q3.cd1=Math.max(0,Q3.cd1-dt); Q3.cd2=Math.max(0,Q3.cd2-dt); Q3.light=Math.max(0,Q3.light-dt); Q3.mag=Math.max(0,Q3.mag-dt);
  if(M.clueT>0)M.clueT--;
  const here=q3Tile(P.x,P.z).ch;
  Q3.fly=Math.max(0,Q3.fly-dt); if(Q3.fly<=0&&here==="g")Q3.fly=0.05;
  Q3.dash=Math.max(0,Q3.dash-dt); if(Q3.dash<=0&&here==="x")Q3.dash=0.05;
  if(M.done)return;
  if(keys.KeyQ)Q3.camYaw+=1.9*dt; if(keys.KeyE&&!keys.ShiftLeft)Q3.camYaw-=1.9*dt;
  let ix=0, iy=0;
  if(JS.id!==null){ix=JS.dx;iy=-JS.dy}
  if(keys.ArrowLeft||keys.KeyA)ix-=1; if(keys.ArrowRight||keys.KeyD)ix+=1; if(keys.ArrowUp||keys.KeyW)iy+=1; if(keys.ArrowDown||keys.KeyS)iy-=1;
  const mag=Math.min(1,Math.hypot(ix,iy));
  const run=(JS.id!==null&&Math.hypot(JS.dx,JS.dy)>0.82)||keys.ShiftLeft||keys.ShiftRight;
  let top=(run?6.6:4.2)*(M.squish?1.15:1)*(Q3.dash>0?2.3:1)*(Q3.fly>0?1.3:1);
  if(mag>0.08){const s=Math.sin(Q3.camYaw), c=Math.cos(Q3.camYaw); let mx=s*iy-c*ix, mz=c*iy+s*ix; const l=Math.hypot(mx,mz)||1; mx/=l; mz/=l;
    let dd=Math.atan2(mx,mz)-P.face; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); P.face+=dd*Math.min(1,dt*12)}
  if(Q3.dash>0&&mag<0.08)top=top; /* a dash keeps going */
  const tgt=(mag>0.08?top*Math.max(0.45,mag):(Q3.dash>0?top:0));
  P.spd+=(tgt-P.spd)*Math.min(1,dt*(tgt>P.spd?7:5.5));
  const vx=Math.sin(P.face)*P.spd, vz=Math.cos(P.face)*P.spd, rad=0.42;
  const nx=P.x+vx*dt, nz=P.z+vz*dt;
  function free(x,z){return !q3Blocked(x-rad,z-rad)&&!q3Blocked(x+rad,z-rad)&&!q3Blocked(x-rad,z+rad)&&!q3Blocked(x+rad,z+rad)}
  if(free(nx,P.z))P.x=nx; else P.spd*=0.85;
  if(free(P.x,nz))P.z=nz;
  /* jump and fly */
  const flyY=Q3.fly>0?1.7+Math.sin(tt*3)*0.15:0;
  if(Q3.fly>0){P.vy=(flyY-P.y)*4; P.y+=P.vy*dt; P.ground=false}
  else {P.vy-=22*dt; P.y+=P.vy*dt; if(P.y<=0){if(!P.ground&&P.vy<-6)Q3.land=0.18; P.y=0;P.vy=0;P.ground=true}}
  Q3.land=Math.max(0,Q3.land-dt);
  if(Q3.dash>0&&tt%0.05<dt)q3Burst(P.x,P.y+0.8,P.z,3,["#ffd23f","#ffb06a","#ffffff"]);
  if(Q3.fly>0&&tt%0.06<dt)q3Burst(P.x,P.y+0.6,P.z,2,["#ff6fb5","#ffffff"]);
  /* camera swings round behind her as she walks */
  if(DR.id===null&&mag>0.08&&!keys.KeyQ&&!keys.KeyE){let dd=P.face-Q3.camYaw; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); if(Math.abs(dd)<2.6)Q3.camYaw+=dd*Math.min(1,dt*1.3*mag)}
  /* pet trots after her */
  const bx=P.x-Math.sin(P.face+0.5)*1.4, bz=P.z-Math.cos(P.face+0.5)*1.4, pdx=bx-P.petX, pdz=bz-P.petZ, pd=Math.hypot(pdx,pdz);
  if(pd>10){P.petX=bx;P.petZ=bz;P.petV=0} else {const want=pd>0.55?Math.min(9.5,(pd-0.45)*3.4):0; P.petV+=(want-P.petV)*Math.min(1,dt*(want>P.petV?5:7));
    if(P.petV>0.02&&pd>0.05){const st=Math.min(pd,P.petV*dt); P.petX+=pdx/pd*st; P.petZ+=pdz/pd*st}}
  P.petYaw=P.petV>0.3?Math.atan2(pdx,pdz):Math.atan2(P.x-P.petX,P.z-P.petZ);
  /* magnet: gems and shards nearby come to her */
  if(Q3.mag>0){const Rr=Q3.T*(CHARS[who].id==="nova"?4:2);
    for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){const ch=M.map[r][c]; if(ch!=="o"&&ch!=="S")continue; const p=q3Pos(c,r); if(Math.hypot(p.x-P.x,p.z-P.z)<Rr)q3Take(c,r,ch)}}
  /* picking things up */
  const q=q3Tile(P.x,P.z);
  if(q.ch==="o"||q.ch==="S")q3Take(q.c,q.r,q.ch);
  if(q.ch==="P"){ if(M.shards>=M.need&&!M.done){M.done=true; q3Burst(P.x,1.2,P.z,60,[GOLD,"#ffffff","#ff8ec0","#5fe8ff"]); finishStage(true,3,"all "+M.need+" shards")}
    else if(t%40===0)say("FIND ALL "+M.need+" SHARDS FIRST") }
}
function q3Take(c,r,ch){
  M.map[r][c]="."; const k=c+","+r, o=Q3.obj[k], p=q3Pos(c,r); if(o){Q3.scene.remove(o); delete Q3.obj[k]}
  if(ch==="o"){M.gems++; sfx("pop"); q3Burst(p.x,0.9,p.z,18,["#9ff0ff","#ffffff"]); say("GEM  "+M.gems+"  ·  tap CLUE to use one")}
  else {M.shards++; sfx("win"); q3Burst(p.x,1.1,p.z,36,[GOLD,"#ffffff","#ff8ec0"]); say("STAR SHARD  "+M.shards+" / "+M.need)}
}
function q3Render(){
  const P=Q3.P, cam=T3.cam, tt=Q3.tt;
  q3Rigs();
  if(T3.cam.fov!==58){T3.cam.fov=58;T3.cam.updateProjectionMatrix()}
  T3.r.toneMappingExposure=1.0;
  const pitch=Q3.camPitch, dist=Q3.cd, tx=P.x, ty=P.y+1.2, tz=P.z;
  const dx=Math.sin(Q3.camYaw)*Math.cos(pitch), dy=Math.sin(pitch), dz=Math.cos(Q3.camYaw)*Math.cos(pitch);
  cam.position.set(tx-dx*dist,ty+dy*dist,tz-dz*dist); cam.lookAt(tx,ty+0.1,tz);
  Q3.sun.position.set(P.x-24,44,P.z+28); Q3.sun.target.position.set(P.x,0,P.z);
  /* trees between the camera and her get out of the way */
  if(Q3.trees){const Z0=new THREE.Matrix4().makeScale(0,0,0); let ch=false;
    const ax=cam.position.x, az=cam.position.z, bx=P.x, bz=P.z, vx=bx-ax, vz=bz-az, vl=vx*vx+vz*vz||1;
    Q3.trees.forEach(function(tr,i){let u=((tr.x-ax)*vx+(tr.z-az)*vz)/vl; u=Math.max(0,Math.min(1,u)); const d=Math.hypot(ax+vx*u-tr.x,az+vz*u-tr.z);
      const hide=d<1.7&&u<0.96;
      if(hide!==tr.hid){tr.hid=hide; ch=true; Q3.trunks.setMatrixAt(i,hide?Z0:tr.m); for(let k=0;k<3;k++)Q3.leaves.setMatrixAt(i*3+k,hide?Z0:tr.ls[k])}});
    if(ch){Q3.trunks.instanceMatrix.needsUpdate=true; Q3.leaves.instanceMatrix.needsUpdate=true}}
  const lit=Q3.light>0;
  Q3.lamp.position.set(P.x,P.y+2.2,P.z); Q3.lamp.intensity=lit?60:12; Q3.lamp.distance=lit?24:10; Q3.lamp.color.set(lit?"#d8c8ff":"#ffe2b8");
  Object.keys(Q3.obj).forEach(function(k){const o=Q3.obj[k]; if(o.userData.dark)o.material.opacity+=((lit?0.12:0.86)-o.material.opacity)*0.08});
  /* the hero */
  const rig=Q3.rig;
  if(rig&&rig.ready){
    rig.root.scale.setScalar(M.squish?0.58:1);
    h3Step(rig,Q3.dt||0.016,{x:P.x,y:P.y,z:P.z,face:P.face,spd:P.spd,ground:P.ground,squash:Q3.land>0?Q3.land:0});
  } else if(rig&&rig.root){rig.root.position.set(P.x,P.y,P.z)}
  Q3.shadow.position.set(P.x,0.05,P.z); Q3.shadow.scale.setScalar(Math.max(0.4,1-P.y*0.2)*(M.squish?0.6:1));
  if(Q3.pet&&Q3.pet.root){const fy=Q3.fly>0?1:0; p3Step(Q3.pet,Q3.dt||0.016,{x:P.petX,y:0,z:P.petZ,face:P.petYaw,spd:P.petV,air:P.y})}
  Q3.clueBeam.visible=M.clueT>0&&!!Q3.clueAt; if(Q3.clueBeam.visible){Q3.clueBeam.position.x=Q3.clueAt.x;Q3.clueBeam.position.z=Q3.clueAt.z;Q3.clueBeam.material.opacity=0.25+Math.sin(tt*5)*0.12}
  try{if(typeof rsBuild==="function"){rsBuild(); rsPlace(Q3.dt||0.016)}}catch(e){}
  T3.r.render(Q3.scene,cam);
  ctx.drawImage(T3.cv,0,0,W,H);
}
function q3Hud(){
  hudQuest(); tokenWheel();
  /* thumb stick */
  const on=JS.id!==null, bx=on?JS.bx:120, by=on?JS.by:420;
  ctx.save(); ctx.globalAlpha=on?0.95:0.6;
  circ(bx,by,JS.R+6,"rgba(28,12,52,.42)");
  ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(bx,by,JS.R,0,7); ctx.stroke();
  const kx=on?JS.bx+JS.dx*JS.R:bx, ky=on?JS.by+JS.dy*JS.R:by;
  const kg=ctx.createRadialGradient(kx-8,ky-10,3,kx,ky,30); kg.addColorStop(0,"#ffffff"); kg.addColorStop(1,CHARS[who].tok);
  ctx.fillStyle=kg; ctx.beginPath(); ctx.arc(kx,ky,28,0,7); ctx.fill(); ctx.restore();
  if(!on&&Q3.tt<10){ctx.save();ctx.globalAlpha=0.7+Math.sin(t*0.1)*0.25;label("MOVE",120,334,13,"#fff");label("SWIPE TO LOOK",W*0.6,H-22,12,"#fff");ctx.restore()}
  button(T3B.jump,"JUMP",WORLDS[world].tint[0],.92);
  const c=CHARS[who];
  t3PowBtn(T3P.p1,c.power,c.tok,Q3.cd1,Q3CD[0]);
  t3PowBtn(T3P.p2,c.power2,GOLD,Q3.cd2,Q3CD[1]);
  button(Q3B.clue,"CLUE",M.gems>0?CYAN:"#6a5a84",M.gems>0?.95:.45,true);
  if(M.clueT>0&&M.clueMsg){panel(W/2-220,H-52,440,36,18); label(M.clueMsg,W/2,H-28,14,GOLD)}
  /* which obstacle is in front, and who can open it */
  const ah=q3Ahead(1)[0]; if(ah&&TIPS[ah.ch]&&!(ah.ch==="~"&&M.bridges[ah.c+","+ah.r])&&!(ah.ch==="r"&&M.ramps[ah.c+","+ah.r])&&M.clueT<=0){
    const tp=TIPS[ah.ch]; panel(W/2-190,H-52,380,36,18); label(tp[0]+"  ·  "+tp[1].toUpperCase(),W/2,H-28,13,"#ffd9f2")}
}
function q3Jump(){const P=Q3.P; if(P.ground&&Q3.fly<=0){P.vy=8.2;P.ground=false;sfx("jump");q3Burst(P.x,0.1,P.z,8,["#ffffff","#c8ffe8"])}}
function q3Tap(p,ph,id){
  if(ph==="up"){if(id===JS.id){JS.id=null;JS.dx=JS.dy=0} if(id===DR.id)DR.id=null; return}
  if(tokenTap(p))return;
  if(inCircle(p,T3P.p1)){q3Power(1);return}
  if(inCircle(p,T3P.p2)){q3Power(2);return}
  if(inCircle(p,Q3B.clue)){q3Clue();return}
  if(inCircle(p,T3B.jump)){q3Jump();return}
  if(p.x<W*0.45&&p.y>150&&JS.id===null){JS.id=id;JS.bx=Math.max(JS.R+14,Math.min(W*0.45-JS.R,p.x));JS.by=Math.max(170,Math.min(H-JS.R-10,p.y));JS.dx=JS.dy=0;return}
  if(DR.id===null){DR.id=id;DR.lx=p.x;DR.ly=p.y}
}
/* ---------- plug into the old quest ---------- */
(function(){
  const Q=MODE_quest, oInit=Q.init, oUpd=Q.update, oDraw=Q.draw, oTap=Q.tap, oPress=Q.press;
  Q.init=function(){ oInit.apply(this,arguments); Q3.on=false; Q3.want=true };
  Q.update=function(){ if(Q3.want&&!Q3.on){Q3.want=false; q3Enter()} if(!Q3.on)return oUpd.apply(this,arguments); q3Update() };
  Q.draw=function(){ if(!Q3.on)return oDraw.apply(this,arguments);
    try{q3Render()}catch(e){try{console.error(e)}catch(_){} Q3.on=false; return oDraw.apply(this,arguments)}
    q3Hud() };
  Q.tap=function(p,ph,id){ if(!Q3.on)return oTap.apply(this,arguments); q3Tap(p,ph,id) };
  Q.press=function(c){ if(!Q3.on)return oPress.apply(this,arguments);
    if(c==="Space"){q3Jump();return}
    if(c==="KeyR"){q3Power(1);return}
    if(c==="KeyG"){q3Power(2);return}
    if(c==="KeyH"){q3Clue();return}
    const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(c); if(n>=0)swapTo(n) };
  cv.addEventListener("pointermove",function(e){
    if(!Q3.on||scene!=="play")return;
    const p=toL(e);
    if(e.pointerId===JS.id){let dx=(p.x-JS.bx)/JS.R, dy=(p.y-JS.by)/JS.R; const l=Math.hypot(dx,dy); if(l>1){dx/=l;dy/=l} JS.dx=dx; JS.dy=dy; return}
    if(e.pointerId===DR.id){const dx=p.x-DR.lx, dy=p.y-DR.ly; DR.lx=p.x; DR.ly=p.y; Q3.camYaw-=dx*0.0105; Q3.camPitch=Math.max(0.15,Math.min(1.1,Q3.camPitch+dy*0.005))}
  });
})();
