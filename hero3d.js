/* ===========================================================
   NOVA'S UNIVERSE — real 3D heroes: they stand, walk, run,
   ease into a stop and jump, with Nova's wings on her back
   =========================================================== */
"use strict";
const H3={base:window.H3_BASE||"models/",files:window.H3_FILES||null,gl:{},movesP:null,clips:null,H:1.8};
const H3_IDS=["nova","lumi","mochi","posie","zuzu","taffy","sable"];
function h3Url(n){return H3.files&&H3.files[n]?H3.files[n]:H3.base+n+(n==="moves"?".json":".glb")}
function h3Ok(){return !!(window.THREE&&window.THREE_GLTF&&window.THREE_SU)}
function h3Moves(){
  if(!H3.movesP)H3.movesP=fetch(h3Url("moves")).then(function(r){return r.json()}).then(function(j){
    H3.clips={}; for(const k in j)H3.clips[k]=THREE.AnimationClip.parse(j[k]); return H3.clips});
  return H3.movesP;
}
function h3Glb(id){
  if(!H3.gl[id])H3.gl[id]=new Promise(function(ok,no){
    new window.THREE_GLTF().load(h3Url(id),function(g){
      g.scene.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;
        if(o.material){o.material.roughness=Math.max(0.55,o.material.roughness||0.6);o.material.metalness=0}}});
      ok(g)},undefined,no)});
  return H3.gl[id];
}
/* start downloading the chosen hero early */
function h3Warm(id){if(h3Ok()&&H3_IDS.indexOf(id)>=0){h3Glb(id).catch(function(){});h3Moves().catch(function(){})}}

/* a hero you can place in a scene: rig.root goes in, rig.step(...) every frame */
function h3Make(id){
  const rig={id:id,root:new THREE.Group(),ready:false,failed:false,s:0,ls:0,lean:0,air:0,flap:0};
  rig.body=new THREE.Group(); rig.root.add(rig.body);
  if(!h3Ok()||H3_IDS.indexOf(id)<0||(H3.files&&!H3.files[id])){rig.failed=true;return rig}
  Promise.all([h3Glb(id),h3Moves()]).then(function(r){
    const g=r[0], clips=r[1];
    const m=window.THREE_SU.clone(g.scene);
    const box=new THREE.Box3().setFromObject(g.scene), hh=Math.max(0.3,box.max.y-box.min.y);
    m.scale.setScalar(H3.H/hh); m.position.y=-box.min.y*H3.H/hh;
    rig.body.add(m); rig.model=m;
    rig.mix=new THREE.AnimationMixer(m);
    const run=g.animations[0]?g.animations[0].clone():null;
    if(run)run.tracks=run.tracks.filter(function(t){return /quaternion$/.test(t.name)||t.name==="Hips.position"});
    if(run)run.tracks.forEach(function(t){if(t.name==="Hips.position"){const v=t.values; for(let i=0;i<v.length;i+=3){v[i]=0;v[i+2]=-3}}});
    rig.a={idle:rig.mix.clipAction(clips.idle),walk:rig.mix.clipAction(clips.walk),run:run?rig.mix.clipAction(run):rig.mix.clipAction(clips.walk),jump:rig.mix.clipAction(clips.jump)};
    ["idle","walk","run"].forEach(function(k){rig.a[k].play();rig.a[k].setEffectiveWeight(k==="idle"?1:0)});
    rig.a.walk.time=Math.random()*2;
    rig.a.jump.setLoop(THREE.LoopOnce,1); rig.a.jump.clampWhenFinished=true;
    m.traverse(function(o){if(o.isBone&&o.name==="Spine02")rig.back=o});
    if(id==="nova")h3Wings(rig);
    rig.ready=true;
  }).catch(function(e){rig.failed=true; console.warn("hero3d",id,e)});
  return rig;
}

/* Nova's fairy wings: the two painted halves on thin cards that flap */
function h3Wings(rig){
  const im=typeof cimg==="function"?cimg(STUDIO.wings):null;
  if(!im){setTimeout(function(){if(rig.model)h3Wings(rig)},400);return}
  const hw=im.width/2, wh=im.height, wy=0.5*H3.H, ww=wy*hw/wh;
  rig.wings=new THREE.Group(); rig.body.add(rig.wings); rig.wingL=null;
  [-1,1].forEach(function(side){
    const c=document.createElement("canvas"); c.width=Math.round(hw); c.height=wh;
    const x=c.getContext("2d"); x.drawImage(im,side>0?hw:0,0,hw,wh,0,0,hw,wh);
    const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0.95,side:THREE.DoubleSide,depthWrite:false,alphaTest:0.04});
    const geo=new THREE.PlaneGeometry(ww,wy); geo.translate(side*ww/2,wy*0.05,0);
    const pv=new THREE.Group(); const p=new THREE.Mesh(geo,mat); pv.add(p); rig.wings.add(pv);
    pv.userData.side=side; if(side<0)rig.wingL=pv; else rig.wingR=pv;
  });
}

/* every frame: where she is, how fast she goes, is she on the ground */
let H3V=null;
function h3Step(rig,dt,o){
  rig.root.position.set(o.x,o.y,o.z);
  let dy=o.face-rig.root.rotation.y; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); rig.root.rotation.y+=dy*Math.min(1,dt*16);
  if(!rig.ready)return;
  const sp=o.spd||0;
  rig.ls=rig.s; rig.s+=(sp-rig.s)*Math.min(1,dt*9);
  const s=rig.s, acc=(rig.s-rig.ls)/Math.max(dt,0.001);
  /* lean into a start, lean back as she brakes */
  const want=o.ground?Math.max(-0.2,Math.min(0.14,acc*0.011)):0;
  rig.lean+=(want-rig.lean)*Math.min(1,dt*8);
  rig.body.rotation.x=rig.lean;
  /* turning tilt */
  rig.body.rotation.z+=(-Math.max(-0.12,Math.min(0.12,dy*s*0.05))-rig.body.rotation.z)*Math.min(1,dt*6);
  const a=rig.a;
  if(o.ground){
    if(rig.air>0){rig.air=0; a.jump.fadeOut(0.12)}
    const wa=Math.min(1,s/1.0), wb=Math.max(0,Math.min(1,(s-1.2)/1.6));
    a.idle.setEffectiveWeight(1-wa); a.walk.setEffectiveWeight(wa*(1-wb)); a.run.setEffectiveWeight(wa*wb);
    a.walk.timeScale=Math.max(0.6,Math.min(1.6,s/1.3));
    a.run.timeScale=Math.max(0.75,Math.min(1.3,0.5+s/7.4*0.75));
  } else {
    if(rig.air===0){a.jump.reset(); a.jump.time=a.jump.getClip().duration*0.32; a.jump.timeScale=1.5; a.jump.setEffectiveWeight(1); a.jump.fadeIn(0.08).play()}
    rig.air+=dt;
    const k=Math.max(0,1-rig.air*6);
    a.idle.setEffectiveWeight(a.idle.getEffectiveWeight()*k); a.walk.setEffectiveWeight(a.walk.getEffectiveWeight()*k); a.run.setEffectiveWeight(a.run.getEffectiveWeight()*k);
  }
  if(o.squash){rig.body.scale.set(1+o.squash*0.5,1-o.squash*0.8,1+o.squash*0.5)} else rig.body.scale.set(1,1,1);
  rig.mix.update(dt);
  /* wings ride on her back and flap, faster in the air */
  if(rig.wings&&rig.back){
    if(!H3V)H3V=new THREE.Vector3();
    rig.back.getWorldPosition(H3V); rig.body.worldToLocal(H3V);
    rig.wings.position.set(0,H3V.y-0.02,H3V.z-0.14);
    rig.flap+=dt*(o.ground?(s>3?7:3.2):11);
    const f=0.35+0.45*(0.5+0.5*Math.sin(rig.flap));
    rig.wingL.rotation.y=-f-0.35; rig.wingR.rotation.y=f+0.35;
  }
}
/* a hero who stands still and turns to look at someone */
function h3Idle(rig,dt,x,y,z,face){h3Step(rig,dt,{x:x,y:y,z:z,face:face,spd:0,ground:true})}
