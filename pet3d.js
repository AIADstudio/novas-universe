/* ---------------- 3D pets that move like real animals ----------------
   Each pet is a painted 3D model. We give it a little skeleton of our own
   (body, four legs or two wings, head, tail) worked out from its shape,
   then move those bones the way that animal moves: dogs and cats trot and
   gallop and sit down when you stop, the bunny hops, the seal humps along,
   the owl hops on the ground and flies when you run. */
const P3={cache:{},
 /* kind of motion, height in metres, turn so the nose points forward (+Z) */
 cfg:{
  bunny :{gait:"hop", h:0.55,yaw:0},
  kitten:{gait:"quad",h:0.50,yaw:0},
  pony  :{gait:"quad",h:0.85,yaw:0,pony:1},
  puppy :{gait:"quad",h:0.58,yaw:0},
  fox   :{gait:"quad",h:0.56,yaw:0},
  seal  :{gait:"seal",h:0.48,yaw:0},
  owl   :{gait:"owl", h:0.52,yaw:0}
 },
 kinds:["bunny","kitten","pony","puppy","fox","seal","owl"]};
function p3Url(kind){const f=window.H3_FILES&&H3_FILES.pets&&H3_FILES.pets[kind]; return f||null}
function p3Load(kind){
  if(P3.cache[kind])return P3.cache[kind];
  const url=p3Url(kind); if(!url||typeof h3Ok!=="function"||!h3Ok())return null;
  P3.cache[kind]=new Promise(function(res,rej){new THREE_GLTF().load(url,function(g){res(g.scene)},undefined,rej)});
  return P3.cache[kind];
}
/* bake every mesh into one space: nose +Z, feet on y=0, height cfg.h */
function p3Bake(src,cf){
  src.updateMatrixWorld(true);
  const parts=[];
  src.traverse(function(o){if(o.isMesh){const g=o.geometry.clone(); g.applyMatrix4(o.matrixWorld); parts.push({g:g,m:o.material})}});
  const box=new THREE.Box3(); parts.forEach(function(p){p.g.computeBoundingBox(); box.union(p.g.boundingBox)});
  const c=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3());
  const s=cf.h/sz.y, M=new THREE.Matrix4().makeRotationY(cf.yaw||0).multiply(new THREE.Matrix4().makeScale(s,s,s)).multiply(new THREE.Matrix4().makeTranslation(-c.x,-box.min.y,-c.z));
  parts.forEach(function(p){p.g.applyMatrix4(M)});
  /* line the body up with its nose: the long way of the body becomes front-to-back */
  if(cf.gait!=="owl"){
    let sxx=0,szz=0,sxz=0,n=0;
    parts.forEach(function(p){const a=p.g.attributes.position; for(let i=0;i<a.count;i+=3){const y=a.getY(i); if(y<cf.h*0.3)continue; const x=a.getX(i),z=a.getZ(i); sxx+=x*x;szz+=z*z;sxz+=x*z;n++}});
    if(n){const ang=0.5*Math.atan2(2*sxz,sxx-szz); let dx=Math.cos(ang), dz=Math.sin(ang); if(dz<0){dx=-dx;dz=-dz}
      const hd=Math.atan2(dx,dz); if(Math.abs(hd)<1.2){const R2=new THREE.Matrix4().makeRotationY(-hd); parts.forEach(function(p){p.g.applyMatrix4(R2)})}}
  }
  const b1=new THREE.Box3(); parts.forEach(function(p){p.g.computeBoundingBox(); b1.union(p.g.boundingBox)});
  const c1=b1.getCenter(new THREE.Vector3()), M2=new THREE.Matrix4().makeTranslation(-c1.x,-b1.min.y,-c1.z);
  const b2=new THREE.Box3(); parts.forEach(function(p){p.g.applyMatrix4(M2); p.g.computeBoundingBox(); b2.union(p.g.boundingBox)});
  return {parts:parts,box:b2};
}
/* our own bones, placed from the shape */
function p3Skel(box,gait){
  const mn=box.min, mx=box.max, L=mx.z-mn.z, Wd=mx.x-mn.x, H=mx.y-mn.y;
  const B={}, mk=function(n,x,y,z,par){const b=new THREE.Bone(); b.name=n; b.position.set(x,y,z); B[n]=b; if(par){par.add(b); b.userData.wx=x; b.userData.wy=y; b.userData.wz=z} return b};
  const cy=H*0.5;
  const root=mk("root",0,0,0); const body=mk("body",0,cy,0,null); root.add(body); body.userData.wx=0;body.userData.wy=cy;body.userData.wz=0;
  const rel=function(b,par){b.position.set(b.userData.wx-par.userData.wx,b.userData.wy-par.userData.wy,b.userData.wz-par.userData.wz)};
  const hipY=gait==="owl"?H*0.18:gait==="seal"?H*0.25:gait==="hop"?H*0.34:H*0.38;
  const fz=mn.z+L*(gait==="hop"?0.70:0.74), bz=mn.z+L*(gait==="hop"?0.30:0.25), lx=Wd*0.22;
  if(gait==="owl"){
    mk("wingL",-Wd*0.22,H*0.55,0,body); mk("wingR",Wd*0.22,H*0.55,0,body);
    mk("legL",-Wd*0.1,hipY,0,body); mk("legR",Wd*0.1,hipY,0,body);
    mk("head",0,H*0.62,mn.z+L*0.5,body);
  } else {
    mk("FL",-lx,hipY,fz,body); mk("FR",lx,hipY,fz,body); mk("BL",-lx,hipY,bz,body); mk("BR",lx,hipY,bz,body);
    mk("head",0,H*(gait==="seal"?0.55:0.62),mn.z+L*(gait==="seal"?0.72:0.78),body);
    mk("tail",0,H*0.5,mn.z+L*0.12,body);
  }
  Object.keys(B).forEach(function(k){const b=B[k]; if(b.parent&&b.parent!==root)rel(b,b.parent)});
  return {B:B,root:root,body:body,hipY:hipY,fz:fz,bz:bz,L:L,Wd:Wd,H:H,mn:mn,mx:mx};
}
function p3Weights(g,S,gait){
  const pos=g.attributes.position, n=pos.count, si=new Uint16Array(n*4), sw=new Float32Array(n*4);
  const names=Object.keys(S.B), idx={}; names.forEach(function(k,i){idx[k]=i});
  const sm=function(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const H=S.H, L=S.L, mn=S.mn, Wd=S.Wd;
  for(let i=0;i<n;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    let a="body", wa=1, b="body";
    if(gait==="owl"){
      const side=Math.abs(x)/(Wd*0.5);
      const wing=sm(0.42,0.6,side)*sm(H*0.15,H*0.3,y);
      const leg=(1-sm(H*0.1,H*0.2,y));
      if(wing>0){a=x<0?"wingL":"wingR"; wa=wing}
      else if(leg>0){a=x<0?"legL":"legR"; wa=leg}
      else {const hd=sm(H*0.55,H*0.66,y); if(hd>0){a="head"; wa=hd}}
    } else {
      const fr=z-mn.z>L*0.5, legW=1-sm(S.hipY-H*0.12,S.hipY+H*0.04,y);
      const headW=sm(L*0.62,L*0.74,z-mn.z)*sm(H*0.35,H*0.5,y);
      const tailW=(1-sm(L*0.1,L*0.2,z-mn.z))*sm(H*0.25,H*0.4,y);
      if(gait==="seal"){
        const flip=sm(Wd*0.22,Wd*0.36,Math.abs(x))*(1-sm(H*0.25,H*0.42,y));
        if(flip>0&&fr){a=x<0?"FL":"FR"; wa=flip}
        else if(flip>0&&!fr){a=x<0?"BL":"BR"; wa=flip}
        else if(headW>0){a="head"; wa=headW}
        else if(z-mn.z<L*0.3){a="tail"; wa=1-sm(L*0.12,L*0.3,z-mn.z)}
      } else if(legW>0.02){a=(fr?"F":"B")+(x<0?"L":"R"); wa=legW}
      else if(headW>0){a="head"; wa=headW}
      else if(tailW>0){a="tail"; wa=tailW}
    }
    si[i*4]=idx[a]; sw[i*4]=wa; si[i*4+1]=idx[b]; sw[i*4+1]=1-wa;
  }
  g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(si,4));
  g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(sw,4));
  return names;
}
function p3Make(kind){
  const cf=P3.cfg[kind]; const pet={kind:kind,cf:cf,root:null,ready:false,failed:false,ph:0,sit:0,air:0,fly:0,spd:0,face:0,t:0};
  if(!cf||typeof THREE==="undefined"){pet.failed=true;return pet}
  pet.root=new THREE.Group();
  const pr=p3Load(kind); if(!pr){pet.failed=true;return pet}
  pr.then(function(src){
    const bk=p3Bake(src,cf), S=p3Skel(bk.box,cf.gait);
    const bones=[]; Object.keys(S.B).forEach(function(k){bones.push(S.B[k])});
    S.root.updateMatrixWorld(true);
    const skel=new THREE.Skeleton(bones);
    pet.root.add(S.root);
    bk.parts.forEach(function(p){
      p3Weights(p.g,S,cf.gait);
      const m=Array.isArray(p.m)?p.m.map(function(x){return x.clone()}):p.m.clone();
      [].concat(m).forEach(function(x){x.roughness=Math.max(0.6,x.roughness||0.6); x.metalness=0});
      const sk=new THREE.SkinnedMesh(p.g,m); sk.castShadow=true; sk.frustumCulled=false;
      pet.root.add(sk); sk.bind(skel,new THREE.Matrix4());
    });
    pet.S=S; pet.B=S.B; pet.rest={}; Object.keys(S.B).forEach(function(k){pet.rest[k]=S.B[k].position.clone()});
    pet.ready=true;
  }).catch(function(e){pet.failed=true; console.warn("pet3d",kind,e)});
  return pet;
}
/* every frame: o={x,y,z,face,spd,ground,hx,hz} (hx,hz: where the hero is) */
function p3Step(pet,dt,o){
  if(!pet||!pet.root)return;
  pet.root.position.set(o.x,o.y,o.z);
  let dy=o.face-pet.root.rotation.y; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); pet.root.rotation.y+=dy*Math.min(1,dt*(o.spd>0.3?10:4));
  if(!pet.ready)return;
  const B=pet.B, R=pet.rest, cf=pet.cf, S=pet.S, H=S.H, sp=o.spd;
  pet.t+=dt; pet.spd+=(sp-pet.spd)*Math.min(1,dt*8);
  const s=pet.spd, moving=s>0.25;
  pet.sit=moving?Math.max(0,pet.sit-dt*4):Math.min(1,pet.sit+(pet.idle>1.2?dt*2.2:0));
  pet.idle=moving?0:(pet.idle||0)+dt;
  /* reset */
  Object.keys(B).forEach(function(k){B[k].rotation.set(0,0,0); B[k].position.copy(R[k])});
  const body=B.body, by=R.body.y;
  if(cf.gait==="quad"){
    const run=s>3.2, freq=run?(3.2+s*0.45):(1.6+s*1.15);
    pet.ph+=dt*freq*Math.PI*2*(moving?1:0.0);
    const amp=Math.min(0.55,s*0.15+(run?0.12:0)), p=pet.ph;
    if(moving){
      if(run){ /* gallop: front pair, then back pair */
        B.FL.rotation.x=Math.sin(p)*amp; B.FR.rotation.x=Math.sin(p+0.5)*amp;
        B.BL.rotation.x=Math.sin(p+Math.PI)*amp; B.BR.rotation.x=Math.sin(p+Math.PI+0.5)*amp;
        body.rotation.x=Math.sin(p+Math.PI/2)*0.07; body.position.y=by+Math.abs(Math.sin(p))*H*0.06;
      } else { /* trot: diagonal pairs */
        B.FL.rotation.x=B.BR.rotation.x=Math.sin(p)*amp; B.FR.rotation.x=B.BL.rotation.x=Math.sin(p+Math.PI)*amp;
        body.position.y=by+Math.abs(Math.sin(p))*H*0.03; body.rotation.z=Math.sin(p)*0.03;
      }
      B.head.rotation.x=Math.sin(p*2)*0.05; B.tail.rotation.x=-0.3; B.tail.rotation.y=Math.sin(p)*0.25;
    } else {
      /* sit down: back legs fold under, body leans back */
      const k=pet.sit;
      body.rotation.x=-0.38*k; body.position.y=by-H*0.12*k; body.position.z=R.body.z-S.L*0.08*k;
      B.BL.rotation.x=B.BR.rotation.x=-1.2*k; B.FL.rotation.x=B.FR.rotation.x=0.38*k;
      B.tail.rotation.y=Math.sin(pet.t*(cf.pony?2:7))*0.45*(0.4+k*0.6);
      B.head.rotation.y=Math.sin(pet.t*0.7)*0.25; B.head.rotation.x=Math.sin(pet.t*1.3)*0.06+0.1*k;
    }
  } else if(cf.gait==="hop"){
    /* bunny: real hops, back legs push, front legs reach */
    if(moving||pet.air>0){pet.ph+=dt*(2.2+s*0.5); }
    const q=pet.ph%1, up=moving?Math.sin(Math.min(1,q/0.7)*Math.PI):0;
    body.position.y=by+up*H*(0.25+Math.min(0.25,s*0.05));
    body.rotation.x=moving?(q<0.35?-0.25:q<0.7?0.2:0)*1:0;
    B.BL.rotation.x=B.BR.rotation.x=moving?(q<0.4?-0.9*Math.sin(q/0.4*Math.PI):0.2):0;
    B.FL.rotation.x=B.FR.rotation.x=moving?(q<0.7?0.7*Math.sin(q/0.7*Math.PI):0):0;
    if(!moving){B.head.rotation.x=Math.sin(pet.t*9)*0.025+Math.sin(pet.t*0.6)*0.08; B.head.rotation.y=Math.sin(pet.t*0.5)*0.3;
      body.position.y=by+Math.sin(pet.t*2)*H*0.01}
    B.tail.rotation.y=Math.sin(pet.t*12)*0.15;
  } else if(cf.gait==="seal"){
    /* seal: humps along, front flippers push, whole body rolls */
    pet.ph+=dt*(moving?1.8+s*0.6:0.6);
    const p=pet.ph*Math.PI*2;
    body.position.y=by+(moving?Math.abs(Math.sin(p))*H*0.12:Math.sin(p)*H*0.01);
    body.rotation.x=moving?Math.sin(p)*0.18:0; body.rotation.z=moving?Math.sin(p*0.5)*0.06:0;
    B.FL.rotation.z=-0.2-(moving?Math.max(0,Math.sin(p))*0.6:Math.sin(pet.t*1.5)*0.15); B.FR.rotation.z=0.2+(moving?Math.max(0,Math.sin(p))*0.6:Math.sin(pet.t*1.5)*0.15);
    B.FL.rotation.x=B.FR.rotation.x=moving?Math.sin(p)*0.5:0;
    B.tail.rotation.x=moving?Math.sin(p+1.4)*0.4:Math.sin(pet.t*1.2)*0.15;
    B.head.rotation.x=moving?Math.sin(p+0.6)*-0.15:Math.sin(pet.t*0.8)*0.1-0.08; if(!moving)B.head.rotation.y=Math.sin(pet.t*0.6)*0.35;
  } else if(cf.gait==="owl"){
    /* owl: hops on the ground; flies when her friend runs or flies */
    const wantFly=s>3.6||o.air>0.8; pet.fly+=((wantFly?1:0)-pet.fly)*Math.min(1,dt*(wantFly?3:1.5));
    const f=pet.fly;
    pet.ph+=dt*(f>0.2?7:(moving?3+s:0.8));
    const p=pet.ph*Math.PI*2;
    const flap=f>0.2?Math.sin(p)*1.1:(moving?Math.sin(p)*0.2:-0.05);
    B.wingL.rotation.z=-flap*(0.3+f*0.7)+0.15*(1-f); B.wingR.rotation.z=flap*(0.3+f*0.7)-0.15*(1-f);
    body.position.y=by+f*(1.0+Math.sin(p)*0.08)+(moving&&f<0.2?Math.abs(Math.sin(p*0.5))*H*0.15:0);
    body.rotation.x=f*0.35;
    B.legL.rotation.x=B.legR.rotation.x=f*0.6;
    if(!moving&&f<0.2){B.head.rotation.y=Math.sin(pet.t*0.45)*0.8; B.head.rotation.z=Math.sin(pet.t*0.9)*0.08}
  }
}
