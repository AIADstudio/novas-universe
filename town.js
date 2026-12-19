/* ===========================================================
   NOVA'S UNIVERSE — towns, task book, boutique, dress-up, art
   =========================================================== */
"use strict";

/* ---------------- painted art (loads quietly; vector art is the fallback) ---------------- */
const ART={};
/* 3D art: two sprite sheets (heroes, animal friends) + one painted backdrop per world */
const ATLAS={
 heroes:{file:"heroes.png",ids:["nova","lumi","mochi","posie","zuzu","taffy","sable"],
   r:[[0,0,202,480],[204,0,206,480],[412,0,184,480],[598,0,226,480],[826,0,203,480],[1031,0,212,480],[1245,0,240,480]]},
 pals:{file:"pals.png",ids:[0,1,2,3,4,5,6],
   r:[[0,0,141,230],[143,0,184,230],[329,0,181,230],[512,0,183,230],[697,0,179,230],[878,0,216,230],[1096,0,190,230]]}
};
function loadImg(key,file){
  let a=ART[key];
  if(!a){
    const im=new Image(); a=ART[key]={img:im,ok:false,bad:false};
    im.onload=function(){a.ok=true; for(const k in TOKC)delete TOKC[k]};
    im.onerror=function(){a.bad=true};
    im.src="art/"+file;
  }
  return a.ok?a.img:null;
}
function sheetSprite(sheet,id){
  const A=ATLAS[sheet], im=loadImg(sheet,A.file); if(!im)return null;
  const i=A.ids.indexOf(id); if(i<0)return null;
  const r=A.r[i]; return {img:im,x:r[0],y:r[1],w:r[2],h:r[3]};
}
function worldArt(i){return loadImg("w"+i,"w"+i+".jpg")}
function art(name){return null}
/* where the head, eyes and back sit on each hero, measured in pixels on her own picture
   (ex,ey = middle between the eyes, eh = half the gap between the eyes, fx,fy = middle of the face,
    st = top of the head under the hair, bx,by = middle of the upper back) */
const SPRMETA={
 nova: {ex:107,ey:110,eh:15,fx:104,fy:112,st:72,bx:104,by:165},
 lumi: {ex:94, ey:108,eh:16,fx:96, fy:110,st:72,bx:98, by:165},
 mochi:{ex:92, ey:113,eh:15,fx:92, fy:115,st:74,bx:92, by:170},
 posie:{ex:115,ey:98, eh:17,fx:115,fy:100,st:60,bx:118,by:160},
 zuzu: {ex:90, ey:110,eh:15,fx:91, fy:110,st:70,bx:94, by:165},
 taffy:{ex:95, ey:108,eh:15,fx:96, fy:110,st:72,bx:100,by:165},
 sable:{ex:83, ey:93, eh:15,fx:82, fy:92, st:55,bx:88, by:155}};
function heroArt(c){return sheetSprite("heroes",c.id)}
loadImg("heroes","heroes.png"); loadImg("pals","pals.png");
for(let i=0;i<7;i++)worldArt(i);

/* ---------------- sound: soft little blips ---------------- */
let AC=null, soundOn=true;
try{soundOn=localStorage.getItem("novaSound")!=="off"}catch(e){}
function audioWake(){
  if(AC)return;
  try{const C=window.AudioContext||window.webkitAudioContext; if(C)AC=new C()}catch(e){}
}
addEventListener("pointerdown",audioWake); addEventListener("keydown",audioWake);
function tone(f,d,type,vol,when,slide){
  if(!AC||!soundOn)return;
  try{
    if(AC.state==="suspended")AC.resume();
    const o=AC.createOscillator(), g=AC.createGain(), t0=AC.currentTime+(when||0);
    o.type=type||"sine"; o.frequency.setValueAtTime(f,t0);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.08,t0+0.015);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+d+0.05);
  }catch(e){}
}
function sfx(k){
  if(k==="tap")tone(660,0.08,"sine",0.06);
  else if(k==="jump")tone(420,0.16,"sine",0.06,0,760);
  else if(k==="pop"){tone(880,0.09,"triangle",0.08);tone(1320,0.12,"triangle",0.06,0.07)}
  else if(k==="talk")tone(520,0.07,"triangle",0.05);
  else if(k==="nope")tone(260,0.15,"sine",0.06,0,200);
  else if(k==="win")[523,659,784,1047].forEach(function(f,i){tone(f,0.22,"triangle",0.08,i*0.11)});
  else if(k==="snap"){tone(1600,0.05,"square",0.03);tone(900,0.25,"sine",0.05,0.05)}
}

/* ---------------- dress-up gear ---------------- */
/* every piece is drawn by code around a head (hx,hy, radius r) or the shoulders */
const GEAR=[
 {id:"bow",     cat:"head",name:"Big Bow"},
 {id:"clips",   cat:"head",name:"Star Clips"},
 {id:"kitty",   cat:"head",name:"Kitty Ears"},
 {id:"cupcake", cat:"head",name:"Cupcake Hat"},
 {id:"horn",    cat:"head",name:"Unicorn Horn"},
 {id:"flowers", cat:"head",name:"Flower Crown"},
 {id:"tiara",   cat:"head",name:"Sparkle Tiara"},
 {id:"bunny",   cat:"head",name:"Bunny Ears"},
 {id:"hearts",  cat:"head",name:"Heart Band"},
 {id:"hglass",  cat:"face",name:"Heart Glasses"},
 {id:"sglass",  cat:"face",name:"Star Glasses"},
 {id:"pglass",  cat:"face",name:"Pink Specs"},
 {id:"blush",   cat:"face",name:"Glitter Cheeks"},
 {id:"fairy",   cat:"back",name:"Fairy Wings"},
 {id:"cape",    cat:"back",name:"Star Cape"},
 {id:"butterfly",cat:"back",name:"Butterfly Wings"},
 {id:"backpack",cat:"back",name:"Unicorn Pack"},
 {id:"angel",   cat:"back",name:"Cloud Wings"},
 {id:"balloons",cat:"back",name:"Balloons"},
 {id:"apink",   cat:"aura",name:"Pink Sparkle"},
 {id:"agold",   cat:"aura",name:"Gold Glow"},
 {id:"arain",   cat:"aura",name:"Rainbow"},
 {id:"aheart",  cat:"aura",name:"Floaty Hearts"},
 {id:"abubble", cat:"aura",name:"Bubbles"},
 {id:"asnow",   cat:"aura",name:"Snowflakes"}];
const GI={}; GEAR.forEach(function(g){GI[g.id]=g});
const CATS=[["head","HATS"],["face","GLASSES"],["back","WINGS"],["aura","SPARKLE"]];
const STARTER=["bow","clips","hglass","fairy"];

/* ---------------- the towns: one friend, one lost thing, three tasks each ---------------- */
const TOWNS=[
 {name:"SQUISH VILLAGE SQUARE", pal:"Love",   kind:"bunny",  col:"#ffd6ec",col2:"#ff8ec0",
  item:"teacup",  itemName:"pink teacup",    rw:["kitty","cupcake","apink"]},
 {name:"GLITTER GARAGE",        pal:"Turbo",  kind:"kitten", col:"#ffcf9e",col2:"#ff8f5a",
  item:"scarf",   itemName:"racing scarf",   rw:["sglass","cape","agold"]},
 {name:"RAINBOW FARMYARD",      pal:"Clover", kind:"pony",   col:"#f6f0ff",col2:"#b9a2ff",
  item:"ribbon",  itemName:"rainbow ribbon", rw:["horn","flowers","arain"]},
 {name:"DREAM MALL",            pal:"Biscuit",kind:"puppy",  col:"#f3dcc0",col2:"#c98f5e",
  item:"ticket",  itemName:"golden ticket",  rw:["tiara","pglass","aheart"]},
 {name:"WHISPER GLEN",          pal:"Hazel",  kind:"fox",    col:"#ffb27a",col2:"#e2683a",
  item:"lantern", itemName:"glow lantern",   rw:["butterfly","bunny","blush"]},
 {name:"REEF BAY",              pal:"Coral",  kind:"seal",   col:"#dfefff",col2:"#8fb8e8",
  item:"shell",   itemName:"shell necklace", rw:["abubble","hearts","backpack"]},
 {name:"CLOUD TOWN",            pal:"Luna",   kind:"owl",    col:"#e6dcff",col2:"#9b7ce8",
  item:"locket",  itemName:"moon locket",    rw:["angel","asnow","balloons"]}];

/* ---------------- saved state ---------------- */
const TST={sq:[0,0,0,0,0,0,0],q:[0,0,0,0,0,0,0],done:[],seen:{}};
for(let i=0;i<7;i++)TST.done.push([0,0,0]);
const GS={own:STARTER.slice(),eq:{}};
CHARS.forEach(function(c,i){GS.eq[c.id]={head:i===0?"bow":null,face:null,back:null,aura:null}});
try{
  const a=JSON.parse(localStorage.getItem("novaTown")||"null");
  if(a&&a.sq&&a.sq.length===7){TST.sq=a.sq;TST.q=a.q;TST.done=a.done;TST.seen=a.seen||{}}
  const b=JSON.parse(localStorage.getItem("novaGear")||"null");
  if(b&&b.own){GS.own=b.own; CHARS.forEach(function(c){if(b.eq&&b.eq[c.id])GS.eq[c.id]=b.eq[c.id]})}
}catch(e){}
function saveTown(){try{
  localStorage.setItem("novaTown",JSON.stringify(TST));
  localStorage.setItem("novaGear",JSON.stringify(GS));
}catch(e){}}
function owns(id){return GS.own.indexOf(id)>=0}
function equip(c,cat,id){GS.eq[c.id][cat]=id; for(const k in TOKC)delete TOKC[k]; saveTown()}
function sqCount(w){let n=0;for(let i=0;i<5;i++)if(TST.sq[w]&(1<<i))n++;return n}
function stagesWon(w){return prog[w].reduce(function(a,b){return a+(b>0?1:0)},0)}
function flyFar(){try{return flyBest()}catch(e){return 0}}
function taskText(w,k){
  const T=TOWNS[w];
  if(k===0)return "Find 5 squishies  "+sqCount(w)+"/5";
  if(k===1)return "Help "+T.pal+" find the "+T.itemName;
  if(w===6)return "Fly 800 far  ("+Math.min(800,flyFar())+")";
  return "Win 3 stages  "+Math.min(3,stagesWon(w))+"/3";
}
function taskMet(w,k){
  if(k===0)return sqCount(w)>=5;
  if(k===1)return TST.q[w]>=3;
  if(w===6)return flyFar()>=800;
  return stagesWon(w)>=3;
}
function tasksDone(){let n=0;TST.done.forEach(function(r){r.forEach(function(v){n+=v?1:0})});return n}

/* ---------------- treasure popup ---------------- */
const POP=[];
function checkTasks(){
  for(let w=0;w<7;w++)for(let k=0;k<3;k++){
    if(!TST.done[w][k]&&taskMet(w,k)){
      TST.done[w][k]=1; const id=TOWNS[w].rw[k];
      if(!owns(id))GS.own.push(id);
      POP.push({id:id,w:w,k:k,t:0}); saveTown();
    }
  }
}
const POPB={wear:{x:W/2-190,y:396,w:180,h:52},ok:{x:W/2+10,y:396,w:180,h:52}};
function popDraw(){
  if(!POP.length)return;
  const p=POP[0]; p.t++;
  if(p.t===1)sfx("win");
  ctx.save(); ctx.fillStyle="rgba(14,6,32,.72)"; ctx.fillRect(0,0,W,H); ctx.restore();
  if(p.t%4===0)parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,
    life:150,c:[MAG,VIOLET,GOLD,CYAN,"#fff"][p.t%5],s:2+Math.random()*3});
  if(scene!=="play"&&scene!=="result"){fxStep()}
  fxDraw();
  const k=Math.min(1,p.t/14);
  ctx.save(); ctx.translate(W/2,H/2); ctx.scale(0.7+k*0.3,0.7+k*0.3); ctx.translate(-W/2,-H/2);
  panel(W/2-260,70,520,390,30,0.96);
  label("NEW TREASURE!",W/2,124,34,GOLD);
  label(TOWNS[p.w].name+"  ·  TASK DONE",W/2,152,13,"#ffd9f2");
  glow(W/2,268,130,"#ff9ed8",.45);
  const c=CHARS[who], keep=GS.eq[c.id][GI[p.id].cat];
  GS.eq[c.id][GI[p.id].cat]=p.id;
  drawChar(c,W/2,338,1.5,1,false,Math.sin(t*0.06)*0.2,0,0);
  GS.eq[c.id][GI[p.id].cat]=keep;
  label(GI[p.id].name.toUpperCase(),W/2,376,22,"#fff");
  [[POPB.wear,"WEAR IT!",MAG],[POPB.ok,"YAY!",VIOLET]].forEach(function(q){
    ctx.save(); ctx.fillStyle="rgba(24,10,46,.9)"; rr(q[0].x,q[0].y,q[0].w,q[0].h,26); ctx.fill();
    ctx.strokeStyle=q[2]; ctx.lineWidth=2.6; rr(q[0].x,q[0].y,q[0].w,q[0].h,26); ctx.stroke(); ctx.restore();
    label(q[1],q[0].x+q[0].w/2,q[0].y+34,17);
  });
  ctx.restore();
}
function popAnswer(wear){
  const p=POP.shift(); if(!p)return;
  if(wear){equip(CHARS[who],GI[p.id].cat,p.id);say(CHARS[who].name+" looks amazing!")}
  sfx("pop");
}

/* ---------------- drawing the gear ---------------- */
function gearCol(c){return c.tok}
function heartPath(x,y,s){
  ctx.beginPath(); ctx.moveTo(x,y+s*0.9);
  ctx.bezierCurveTo(x-s*1.4,y-s*0.1,x-s*0.7,y-s*1.1,x,y-s*0.35);
  ctx.bezierCurveTo(x+s*0.7,y-s*1.1,x+s*1.4,y-s*0.1,x,y+s*0.9);
  ctx.closePath();
}
function gearAura(id,cx,cy,R){
  const T=t*0.03;
  if(id==="apink"||id==="agold"){
    glow(cx,cy,R*1.5,id==="apink"?"rgba(255,120,200,.9)":"rgba(255,210,110,.9)",.42);
    for(let i=0;i<6;i++){const a=T*1.4+i*1.047, q=.5+Math.sin(t*0.12+i)*0.5;
      ctx.save(); ctx.globalAlpha=.4+q*.6;
      star(cx+Math.cos(a)*R*0.95,cy+Math.sin(a)*R*0.6,R*0.07+q*R*0.04,id==="apink"?"#ffd1ec":GOLD); ctx.restore()}
  }
  if(id==="arain"){
    ctx.save(); ctx.globalAlpha=.5; ctx.lineWidth=R*0.07;
    ["#ff5aa8","#ffa15c","#ffe066","#5fe8b0","#5fd2ff","#a06bff"].forEach(function(cc,i){
      ctx.strokeStyle=cc; ctx.beginPath(); ctx.arc(cx,cy+R*0.35,R*1.05-i*R*0.075,Math.PI*1.08,Math.PI*1.92); ctx.stroke()});
    ctx.restore();
  }
  if(id==="aheart"){
    for(let i=0;i<5;i++){const ph=(t*0.012+i/5)%1, x=cx+Math.sin(i*2.3+t*0.03)*R*0.8, y=cy+R*0.6-ph*R*1.8;
      ctx.save(); ctx.globalAlpha=Math.sin(ph*Math.PI)*.85; ctx.fillStyle=i%2?"#ff5aa8":"#ff9ed8";
      heartPath(x,y,R*0.09); ctx.fill(); ctx.restore()}
  }
  if(id==="abubble"){
    for(let i=0;i<6;i++){const ph=(t*0.01+i/6)%1, x=cx+Math.sin(i*1.9+t*0.02)*R*0.85, y=cy+R*0.7-ph*R*1.9;
      ctx.save(); ctx.globalAlpha=Math.sin(ph*Math.PI)*.8; ctx.strokeStyle="#bff4ff"; ctx.lineWidth=R*0.018;
      ctx.beginPath(); ctx.arc(x,y,R*(0.05+i%3*0.025),0,7); ctx.stroke();
      circ(x-R*0.02,y-R*0.02,R*0.015,"#fff"); ctx.restore()}
  }
  if(id==="asnow"){
    for(let i=0;i<7;i++){const ph=(t*0.008+i/7)%1, x=cx+Math.sin(i*2.7)*R*0.9+Math.sin(t*0.03+i)*R*0.08, y=cy-R*1.0+ph*R*1.9;
      ctx.save(); ctx.globalAlpha=Math.sin(ph*Math.PI)*.9; ctx.strokeStyle="#ffffff"; ctx.lineWidth=R*0.016;
      ctx.translate(x,y); ctx.rotate(t*0.02+i);
      for(let k=0;k<3;k++){ctx.rotate(1.047);ctx.beginPath();ctx.moveTo(-R*0.05,0);ctx.lineTo(R*0.05,0);ctx.stroke()}
      ctx.restore()}
  }
}
function gearBack(id,c,bx,by,r){
  /* bx,by = between the shoulders; r = head radius (sets the size) */
  if(id==="fairy"||id==="butterfly"||id==="angel"){
    const flap=Math.sin(t*0.12)*0.12;
    [-1,1].forEach(function(d){
      ctx.save(); ctx.translate(bx+d*r*0.3,by); ctx.rotate(d*(0.15+flap)); ctx.scale(d,1);
      if(id==="fairy"){
        ctx.globalAlpha=.78;
        ctx.fillStyle=lg(0,-r*2,r*2.2,r,"#e3fbff","#c9a7ff");
        ctx.beginPath(); ctx.ellipse(r*1.05,-r*0.85,r*1.15,r*0.62,-0.6,0,7); ctx.fill();
        ctx.fillStyle=lg(0,0,r*1.6,r*1.4,"#ffe3f6","#ff9ed8");
        ctx.beginPath(); ctx.ellipse(r*0.85,r*0.35,r*0.8,r*0.45,0.5,0,7); ctx.fill();
        ctx.globalAlpha=1; ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=r*0.06;
        ctx.beginPath(); ctx.ellipse(r*1.05,-r*0.85,r*1.15,r*0.62,-0.6,0,7); ctx.stroke();
      } else if(id==="butterfly"){
        ctx.fillStyle=lg(0,-r*2,r*2,r,"#ffb06a","#ff5aa8");
        ctx.beginPath(); ctx.moveTo(0,0);
        ctx.bezierCurveTo(r*0.6,-r*2.2,r*2.4,-r*1.9,r*1.7,-r*0.4);
        ctx.bezierCurveTo(r*2.2,r*0.4,r*1.5,r*1.5,r*0.5,r*0.9); ctx.closePath(); ctx.fill();
        circ(r*1.25,-r*1.05,r*0.28,"#fff3cf"); circ(r*1.1,r*0.45,r*0.18,"#fff3cf");
        ctx.strokeStyle="#7a2a6a"; ctx.lineWidth=r*0.07; ctx.stroke();
      } else {
        ctx.fillStyle=lg(0,-r*1.5,0,r,"#ffffff","#dcd2ff");
        for(let k=0;k<4;k++){ctx.beginPath();
          ctx.ellipse(r*(0.6+k*0.42),-r*(0.75-k*0.12),r*(0.55-k*0.06),r*0.32,-0.35+k*0.12,0,7); ctx.fill()}
        for(let k=0;k<3;k++){ctx.beginPath();
          ctx.ellipse(r*(0.5+k*0.4),r*(0.0+k*0.1),r*0.42,r*0.26,0.2,0,7); ctx.fill()}
      }
      ctx.restore();
    });
  }
  if(id==="cape"){
    const sw=Math.sin(t*0.07)*r*0.12;
    ctx.save();
    ctx.fillStyle=lg(bx,by,bx,by+r*3.2,"#ff5aa8","#6d2ee0");
    ctx.beginPath(); ctx.moveTo(bx-r*0.9,by-r*0.15);
    ctx.quadraticCurveTo(bx-r*1.7,by+r*1.8,bx-r*1.4+sw,by+r*3.1);
    ctx.lineTo(bx+r*1.4+sw,by+r*3.1);
    ctx.quadraticCurveTo(bx+r*1.7,by+r*1.8,bx+r*0.9,by-r*0.15); ctx.closePath(); ctx.fill();
    for(let i=0;i<5;i++)star(bx-r*1.0+i*r*0.5+sw*0.6,by+r*(1.2+(i%2)*1.1),r*0.16,GOLD);
    ctx.restore();
  }
  if(id==="backpack"){
    ctx.save();
    ctx.fillStyle=lg(bx-r,by,bx+r,by+r*1.8,"#ffffff","#e5d5ff");
    rr(bx-r*1.25,by-r*0.1,r*0.9,r*1.5,r*0.35); ctx.fill();
    circ(bx-r*1.12,by-r*0.05,r*0.34,"#ffffff");
    ctx.fillStyle=GOLD; ctx.beginPath(); ctx.moveTo(bx-r*1.2,by-r*0.85);
    ctx.lineTo(bx-r*1.24,by-r*0.3); ctx.lineTo(bx-r*1.02,by-r*0.32); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#ff8ec0"; rr(bx-r*1.45,by-r*0.25,r*0.22,r*0.9,r*0.1); ctx.fill();
    ctx.restore();
  }
  if(id==="balloons"){
    const cols=["#ff5aa8","#ffc95c","#5fd2ff"];
    cols.forEach(function(cc,i){
      const ox=bx-r*1.3+(i-1)*r*0.75+Math.sin(t*0.03+i)*r*0.12, oy=by-r*(3.6+(i===1?0.6:0));
      ctx.save(); ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=r*0.04;
      ctx.beginPath(); ctx.moveTo(bx-r*1.2,by+r*0.4); ctx.quadraticCurveTo(ox,oy+r*1.4,ox,oy+r*0.62); ctx.stroke();
      ctx.fillStyle=lg(ox-r*0.4,oy-r*0.5,ox+r*0.4,oy+r*0.6,"#fff",cc);
      ctx.beginPath(); ctx.ellipse(ox,oy,r*0.48,r*0.6,0,0,7); ctx.fill();
      ctx.restore();
    });
  }
}
function gearHead(id,c,hx,hy,r){
  ctx.save();
  if(id==="bow"){
    const cx=hx+r*0.55, cy=hy-r*0.95;
    ctx.fillStyle=lg(cx-r,cy-r*0.5,cx+r,cy+r*0.5,"#ffb3d9","#ff4f9e");
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.bezierCurveTo(cx-r*0.9,cy-r*0.75,cx-r*0.95,cy+r*0.55,cx,cy); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.bezierCurveTo(cx+r*0.9,cy-r*0.75,cx+r*0.95,cy+r*0.55,cx,cy); ctx.fill();
    circ(cx,cy,r*0.17,"#ff79b8");
    ctx.globalAlpha=.6; circ(cx-r*0.45,cy-r*0.18,r*0.1,"#fff"); circ(cx+r*0.38,cy-r*0.2,r*0.08,"#fff");
  }
  if(id==="clips"){
    star(hx-r*0.62,hy-r*0.78,r*0.26,GOLD); star(hx+r*0.66,hy-r*0.72,r*0.22,"#ff9ed8");
    star(hx+r*0.15,hy-r*1.02,r*0.16,"#bff4ff");
  }
  if(id==="kitty"||id==="bunny"){
    [-1,1].forEach(function(d){
      ctx.save(); ctx.translate(hx+d*r*0.55,hy-r*0.78); ctx.rotate(d*(id==="kitty"?0.35:0.18));
      if(id==="kitty"){
        ctx.fillStyle="#fff0f8"; ctx.beginPath(); ctx.moveTo(-r*0.4,r*0.15); ctx.lineTo(0,-r*0.65); ctx.lineTo(r*0.4,r*0.15); ctx.closePath(); ctx.fill();
        ctx.fillStyle="#ff9ed8"; ctx.beginPath(); ctx.moveTo(-r*0.22,r*0.05); ctx.lineTo(0,-r*0.4); ctx.lineTo(r*0.22,r*0.05); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle="#ffffff"; ctx.beginPath(); ctx.ellipse(0,-r*0.75,r*0.28,r*0.85,0,0,7); ctx.fill();
        ctx.fillStyle="#ffc1e4"; ctx.beginPath(); ctx.ellipse(0,-r*0.72,r*0.14,r*0.62,0,0,7); ctx.fill();
      }
      ctx.restore();
    });
    if(id==="kitty"){ctx.strokeStyle="#ff9ed8";ctx.lineWidth=r*0.12;ctx.beginPath();ctx.arc(hx,hy+r*0.05,r*1.0,Math.PI*1.15,Math.PI*1.85);ctx.stroke()}
  }
  if(id==="cupcake"){
    const cx=hx+r*0.1, cy=hy-r*1.05;
    ctx.fillStyle=lg(cx,cy,cx,cy+r*0.5,"#ffd470","#e9a83a");
    ctx.beginPath(); ctx.moveTo(cx-r*0.55,cy); ctx.lineTo(cx+r*0.55,cy); ctx.lineTo(cx+r*0.42,cy+r*0.42); ctx.lineTo(cx-r*0.42,cy+r*0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle=lg(cx,cy-r*0.7,cx,cy,"#ffe3f2","#ff8ec0");
    ctx.beginPath(); ctx.ellipse(cx,cy-r*0.12,r*0.62,r*0.32,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx,cy-r*0.38,r*0.44,r*0.26,0,0,7); ctx.fill();
    circ(cx,cy-r*0.66,r*0.14,"#ff3b6e");
    ["#5fe8ff","#ffe066","#5fe8b0"].forEach(function(cc,i){circ(cx-r*0.3+i*r*0.3,cy-r*0.15-(i%2)*r*0.12,r*0.045,cc)});
  }
  if(id==="horn"){
    const g=ctx.createLinearGradient(hx,hy-r*2.3,hx,hy-r*0.9);
    g.addColorStop(0,"#fff3cf"); g.addColorStop(.5,"#ff9ed8"); g.addColorStop(1,"#c9a7ff");
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(hx,hy-r*2.25); ctx.lineTo(hx-r*0.26,hy-r*0.9); ctx.lineTo(hx+r*0.26,hy-r*0.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=r*0.05;
    for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(hx-r*0.2+k*r*0.06,hy-r*(1.05+k*0.35));ctx.lineTo(hx+r*0.18-k*r*0.05,hy-r*(1.2+k*0.35));ctx.stroke()}
    glow(hx,hy-r*1.9,r*0.8,"rgba(255,220,250,.9)",.45);
  }
  if(id==="flowers"){
    const cols=["#ff8ec0","#ffe066","#c9a7ff","#ffffff","#ffb06a","#5fe8b0"];
    for(let i=0;i<6;i++){const a=Math.PI*1.08+i*(Math.PI*0.84/5), x=hx+Math.cos(a)*r*1.0, y=hy+Math.sin(a)*r*0.98;
      for(let k=0;k<5;k++){const b=k*1.257; circ(x+Math.cos(b)*r*0.13,y+Math.sin(b)*r*0.13,r*0.12,cols[i])}
      circ(x,y,r*0.08,"#ffd470")}
  }
  if(id==="tiara"){
    ctx.fillStyle=lg(hx,hy-r*1.6,hx,hy-r*0.8,"#fffbe8",GOLD);
    ctx.beginPath(); ctx.moveTo(hx-r*0.75,hy-r*0.78);
    ctx.lineTo(hx-r*0.6,hy-r*1.15); ctx.lineTo(hx-r*0.32,hy-r*0.98);
    ctx.lineTo(hx,hy-r*1.5); ctx.lineTo(hx+r*0.32,hy-r*0.98);
    ctx.lineTo(hx+r*0.6,hy-r*1.15); ctx.lineTo(hx+r*0.75,hy-r*0.78);
    ctx.quadraticCurveTo(hx,hy-r*0.98,hx-r*0.75,hy-r*0.78); ctx.fill();
    circ(hx,hy-r*1.08,r*0.12,"#ff5aa8"); circ(hx-r*0.4,hy-r*0.95,r*0.07,"#5fe8ff"); circ(hx+r*0.4,hy-r*0.95,r*0.07,"#5fe8ff");
    glow(hx,hy-r*1.2,r*0.9,"rgba(255,240,180,.9)",.35);
  }
  if(id==="hearts"){
    ctx.strokeStyle="#ff5aa8"; ctx.lineWidth=r*0.13;
    ctx.beginPath(); ctx.arc(hx,hy+r*0.08,r*1.02,Math.PI*1.12,Math.PI*1.88); ctx.stroke();
    [-1,1].forEach(function(d){ctx.save();ctx.translate(hx+d*r*0.5,hy-r*1.4);
      ctx.strokeStyle="#ff9ed8";ctx.lineWidth=r*0.05;ctx.beginPath();ctx.moveTo(-d*r*0.1,r*0.55);ctx.lineTo(0,r*0.1);ctx.stroke();
      ctx.fillStyle="#ff5aa8"; heartPath(0,0,r*0.26); ctx.fill();
      ctx.globalAlpha=.6; circ(-r*0.08,-r*0.06,r*0.05,"#fff"); ctx.restore()});
  }
  ctx.restore();
}
function gearFace(id,c,hx,ey,r){
  ctx.save();
  const ex=r*0.42;
  if(id==="hglass"||id==="sglass"||id==="pglass"){
    ctx.strokeStyle=id==="sglass"?"#ffb020":(id==="pglass"?"#ff5aa8":"#e0307a"); ctx.lineWidth=r*0.07;
    ctx.beginPath(); ctx.moveTo(hx-ex+r*0.25,ey); ctx.quadraticCurveTo(hx,ey-r*0.1,hx+ex-r*0.25,ey); ctx.stroke();
    [-1,1].forEach(function(d){
      const x=hx+d*ex;
      ctx.save(); ctx.globalAlpha=.55;
      if(id==="hglass"){ctx.fillStyle="#ff6fb5";heartPath(x,ey-r*0.05,r*0.27);ctx.fill()}
      else if(id==="sglass"){star(x,ey,r*0.36,"#ffd470")}
      else {ctx.fillStyle="#ffc1e4";ctx.beginPath();ctx.arc(x,ey,r*0.27,0,7);ctx.fill()}
      ctx.restore();
      ctx.save(); ctx.lineWidth=r*0.07;
      if(id==="hglass"){heartPath(x,ey-r*0.05,r*0.27);ctx.stroke()}
      else if(id==="pglass"){ctx.beginPath();ctx.arc(x,ey,r*0.27,0,7);ctx.stroke()}
      ctx.restore();
      ctx.save(); ctx.globalAlpha=.7; circ(x-r*0.1,ey-r*0.1,r*0.05,"#fff"); ctx.restore();
    });
  }
  if(id==="blush"){
    [-1,1].forEach(function(d){
      ctx.save(); ctx.globalAlpha=.55; circ(hx+d*r*0.58,ey+r*0.32,r*0.17,"#ff8ec0"); ctx.restore();
      star(hx+d*r*0.66,ey+r*0.24,r*0.09,"#fff3cf"); star(hx+d*r*0.5,ey+r*0.4,r*0.06,"#ffffff");
    });
  }
  ctx.restore();
}

/* ---------------- the hero figure: painted when the art is there, drawn by code if not ---------------- */
const vecChar=drawChar;
drawChar=function(c,x,y,sc,face,sq,walk,air,sqz){
  walk=walk||0; air=air||0; sqz=sqz||0; face=face||1;
  const s=sc*0.88*(c.build||1);
  const img=heroArt(c), eq=GS.eq[c.id]||{};
  let fx=face*(1+sqz*0.4), fy=1-sqz*0.4;
  if(sq){fx=face*1.26;fy=0.46}
  if(!img){
    /* drawn fallback: old anchors */
    const hy=-84*s, hr=12*s, ey=hy+12.4*s*0.10, by=-62*s;
    ctx.save(); ctx.translate(x,y); ctx.scale(fx,fy);
    if(eq.aura)gearAura(eq.aura,0,-50*s,62*s);
    if(eq.back)gearBack(eq.back,c,0,by,hr);
    ctx.restore();
    vecChar(c,x,y,sc,face,sq,walk,air,sqz);
    ctx.save(); ctx.translate(x,y); ctx.scale(fx,fy);
    if(eq.face)gearFace(eq.face,c,0,ey,hr*1.15);
    if(eq.head)gearHead(eq.head,c,0,hy,hr*1.12);
    ctx.restore();
    return;
  }
  /* painted hero: every piece of gear is pinned to her own head, eyes and back,
     and moves with exactly the same bob, lean and breath as her picture */
  const hh=138*s, k=hh/img.h, half=img.w/2, ms=img.sc||1, mo=img.ox||0;
  const m=SPRMETA[c.id]||{ex:half,ey:110,eh:15,fx:half,fy:112,st:72,bx:half,by:165};
  const X=function(v){return (v*ms+mo-half)*k}, Y=function(v){return -hh+v*ms*k};
  const eyeX=X(m.ex), eyeY=Y(m.ey), faceR=m.eh*ms/0.42*k;
  const headX=X(m.fx), headY=Y(m.fy), headR=Math.max(40,Math.min(48,(m.fy-m.st)/0.85))*ms*k;
  const backX=X(m.bx), backY=Y(m.by);
  const bob=!air?Math.abs(Math.sin(walk))*2.4*s:0;
  const breathe=1+Math.sin(t*0.06+c.build*9)*0.012;
  const tilt=air>0.25?-0.06:Math.sin(walk)*0.035;
  function pose(){ctx.translate(x,y); ctx.scale(fx,fy); ctx.translate(0,-bob); ctx.rotate(tilt); ctx.scale(1/breathe,breathe)}
  ctx.save(); ctx.translate(x,y); ctx.scale(fx,fy);
  shade(0,1*sc,17*sc*(sq?1.3:1),0.3-air*0.14);
  ctx.restore();
  ctx.save(); pose();
  if(eq.aura)gearAura(eq.aura,0,-hh*0.52,hh*0.62);
  if(img.wings&&!eq.back&&typeof drawWings==="function")drawWings(backX,backY-hh*0.02,hh*0.86,0,flapNow(c));
  if(eq.back)gearBack(eq.back,c,backX,backY,headR*0.9);
  ctx.drawImage(img.img,img.x,img.y,img.w,img.h,-half*k,-hh,img.w*k,hh);
  if(eq.face)gearFace(eq.face,c,eyeX,eyeY,faceR);
  if(eq.head)gearHead(eq.head,c,headX,headY,headR);
  ctx.restore();
};

/* little gear icon on a pretend head, for the boutique shelves */
function gearIcon(id,x,y,R,c){
  const g=GI[id];
  ctx.save();
  if(g.cat==="aura"){circ(x,y,R*0.55,"rgba(255,255,255,.12)");gearAura(id,x,y,R*0.75)}
  else if(g.cat==="back"){
    if(id==="balloons")gearBack(id,c,x+R*0.55,y+R*0.55,R*0.42);
    else gearBack(id,c,x,y-R*0.35,R*0.3);
    circ(x,y+R*0.05,R*0.18,"rgba(255,255,255,.25)");
  } else {
    const hr=R*0.42, hy=y+R*0.14;
    ctx.save(); ctx.globalAlpha=.85;
    const gg=ctx.createRadialGradient(x-hr*0.3,hy-hr*0.4,1,x,hy,hr*1.2);
    gg.addColorStop(0,c.skin); gg.addColorStop(1,c.skinSh);
    ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(x,hy,hr,0,7); ctx.fill(); ctx.restore();
    if(g.cat==="head")gearHead(id,c,x,hy,hr); else gearFace(id,c,x,hy+hr*0.05,hr);
  }
  ctx.restore();
}

/* ---------------- critter friends ---------------- */
function drawPal(w,x,y,sc,face,happy){
  const T=TOWNS[w], im=sheetSprite("pals",w);
  const hop=happy?Math.abs(Math.sin(t*0.15))*8*sc:Math.abs(Math.sin(t*0.05))*2*sc;
  shade(x,y+2,22*sc,0.28);
  if(im){
    const hh=96*sc, ww=hh*im.w/im.h;
    ctx.save(); ctx.translate(x,y-hop); ctx.scale(face,1);
    ctx.drawImage(im.img,im.x,im.y,im.w,im.h,-ww/2,-hh,ww,hh); ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x,y-hop); ctx.scale(face*sc,sc);
  const a=T.col, b=T.col2, k=T.kind;
  /* tail */
  if(k==="fox"||k==="pony"||k==="kitten"){
    ctx.fillStyle=k==="pony"?lg(-40,-40,-20,0,"#ff9ed8","#a06bff"):b;
    ctx.beginPath(); ctx.ellipse(-30,-26,k==="fox"?18:10,k==="fox"?10:16,0.6,0,7); ctx.fill();
    if(k==="fox"){circ(-42,-34,6,"#fff")}
  }
  /* body */
  ctx.fillStyle=lg(0,-60,0,0,a,b);
  ctx.beginPath(); ctx.ellipse(0,-24,k==="seal"?32:24,k==="seal"?22:24,0,0,7); ctx.fill();
  circ(-10,-4,7,b); circ(10,-4,7,b);
  /* head */
  const hy=-62;
  if(k==="bunny"){[-1,1].forEach(function(d){ctx.fillStyle=a;ctx.beginPath();ctx.ellipse(d*10,hy-34,7,20,d*0.15,0,7);ctx.fill();
    ctx.fillStyle="#ff9ed8";ctx.beginPath();ctx.ellipse(d*10,hy-32,3.5,13,d*0.15,0,7);ctx.fill()})}
  if(k==="kitten"||k==="fox"){[-1,1].forEach(function(d){ctx.fillStyle=k==="fox"?b:a;ctx.beginPath();
    ctx.moveTo(d*6,hy-20);ctx.lineTo(d*20,hy-40);ctx.lineTo(d*24,hy-12);ctx.closePath();ctx.fill()})}
  if(k==="puppy"){[-1,1].forEach(function(d){ctx.fillStyle=b;ctx.beginPath();ctx.ellipse(d*24,hy+2,8,17,d*0.3,0,7);ctx.fill()})}
  if(k==="owl"){[-1,1].forEach(function(d){ctx.fillStyle=b;ctx.beginPath();
    ctx.moveTo(d*8,hy-22);ctx.lineTo(d*20,hy-36);ctx.lineTo(d*22,hy-16);ctx.closePath();ctx.fill()})}
  if(k==="pony"){[-1,1].forEach(function(d){ctx.fillStyle=a;ctx.beginPath();ctx.ellipse(d*16,hy-20,6,11,d*0.4,0,7);ctx.fill()});
    ctx.fillStyle=lg(0,hy-50,0,hy-20,"#fff3cf",GOLD);ctx.beginPath();ctx.moveTo(0,hy-50);ctx.lineTo(-5,hy-22);ctx.lineTo(5,hy-22);ctx.closePath();ctx.fill();
    ctx.fillStyle="#c9a7ff"; ctx.beginPath(); ctx.ellipse(-4,hy-18,14,7,-0.3,0,7); ctx.fill()}
  ctx.fillStyle=lg(0,hy-24,0,hy+24,"#ffffff",a);
  ctx.beginPath(); ctx.ellipse(0,hy,25,22,0,0,7); ctx.fill();
  if(k==="fox"){ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(0,hy+10,14,9,0,0,7);ctx.fill()}
  if(k==="owl"){circ(-10,hy-2,10,"#fff");circ(10,hy-2,10,"#fff")}
  const blink=(t%260)<6;
  [-1,1].forEach(function(d){
    if(happy||blink){ctx.strokeStyle="#3a2050";ctx.lineWidth=2.6;ctx.lineCap="round";ctx.beginPath();
      ctx.arc(d*10,hy,4.6,Math.PI*1.15,Math.PI*1.85);ctx.stroke()}
    else {circ(d*10,hy,5.4,"#3a2050");circ(d*10-1.6,hy-2,1.9,"#fff")}
  });
  ctx.fillStyle=k==="owl"?GOLD:"#ff6f9f";
  ctx.beginPath(); ctx.moveTo(-3,hy+7); ctx.lineTo(3,hy+7); ctx.lineTo(0,hy+11); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha=.45; circ(-17,hy+8,4.5,"#ff6fa8"); circ(17,hy+8,4.5,"#ff6fa8"); ctx.restore();
  ctx.restore();
}
function drawLost(kind,x,y,r){
  ctx.save(); glow(x,y,r*2.6,"rgba(255,240,180,.9)",.4+Math.sin(t*0.1)*0.15);
  if(kind==="teacup"){ctx.fillStyle="#ff8ec0";rr(x-r*0.7,y-r*0.4,r*1.2,r*0.9,r*0.3);ctx.fill();
    ctx.strokeStyle="#ff8ec0";ctx.lineWidth=r*0.18;ctx.beginPath();ctx.arc(x+r*0.55,y,r*0.28,-1.4,1.4);ctx.stroke();
    ctx.fillStyle="#fff";rr(x-r*0.9,y+r*0.45,r*1.6,r*0.18,r*0.09);ctx.fill();circ(x-r*0.1,y,r*0.16,"#fff")}
  else if(kind==="scarf"){ctx.fillStyle="#ff5aa8";rr(x-r,y-r*0.3,r*2,r*0.5,r*0.25);ctx.fill();
    ctx.fillStyle="#ffd470";rr(x+r*0.3,y-r*0.2,r*0.45,r*1.1,r*0.15);ctx.fill();
    for(let i=0;i<4;i++)rr(x-r*0.8+i*r*0.4,y-r*0.3,r*0.18,r*0.5,0),ctx.fill()}
  else if(kind==="ribbon"){["#ff5aa8","#ffa15c","#ffe066","#5fe8b0","#5fd2ff","#a06bff"].forEach(function(cc,i){
    ctx.strokeStyle=cc;ctx.lineWidth=r*0.2;ctx.beginPath();ctx.arc(x,y+r*0.6,r*1.1-i*r*0.17,Math.PI,0);ctx.stroke()})}
  else if(kind==="ticket"){ctx.fillStyle=lg(x,y-r,x,y+r,"#fff3cf",GOLD);rr(x-r,y-r*0.6,r*2,r*1.2,r*0.2);ctx.fill();
    star(x,y,r*0.45,"#ff5aa8")}
  else if(kind==="lantern"){ctx.fillStyle="#7a4a2a";rr(x-r*0.5,y-r*0.95,r,r*0.2,r*0.1);ctx.fill();
    ctx.fillStyle=lg(x,y-r*0.8,x,y+r,"#fff6c9","#ffc95c");rr(x-r*0.55,y-r*0.75,r*1.1,r*1.5,r*0.4);ctx.fill();
    glow(x,y,r*1.4,"rgba(255,230,140,1)",.6)}
  else if(kind==="shell"){ctx.strokeStyle="#fff";ctx.lineWidth=r*0.1;ctx.beginPath();ctx.arc(x,y-r*0.4,r*0.9,0.3,Math.PI-0.3);ctx.stroke();
    ctx.fillStyle=lg(x,y-r*0.4,x,y+r*0.9,"#ffe3f2","#ff9ed8");ctx.beginPath();ctx.moveTo(x,y+r*0.9);
    ctx.lineTo(x-r*0.7,y+r*0.05);ctx.quadraticCurveTo(x,y-r*0.6,x+r*0.7,y+r*0.05);ctx.closePath();ctx.fill();
    for(let i=0;i<5;i++){ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=r*0.06;ctx.beginPath();ctx.moveTo(x,y+r*0.85);ctx.lineTo(x-r*0.5+i*r*0.25,y);ctx.stroke()}}
  else {ctx.fillStyle=lg(x,y-r,x,y+r,"#ffffff","#c9a7ff");ctx.beginPath();ctx.arc(x,y,r*0.8,0,7);ctx.fill();
    ctx.fillStyle="#6d2ee0";ctx.beginPath();ctx.arc(x+r*0.15,y-r*0.05,r*0.5,0,7);ctx.fill();
    ctx.fillStyle="#fff3cf";ctx.beginPath();ctx.arc(x+r*0.35,y-r*0.1,r*0.45,0,7);ctx.fill()}
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.5+Math.sin(t*0.12)*0.4; star(x+r*1.1,y-r*1.1,r*0.35,"#fff"); ctx.restore();
}

/* ================= TOWN: walk around each world ================= */
const TW=2400, GY=446;
const TOWN_BTN={left:{x:66,y:466,r:40},right:{x:162,y:466,r:40},jump:{x:894,y:462,r:46},act:{x:788,y:476,r:38}};
const TASK_BTN={x:20,y:76,w:128,h:30};
function townLayout(w){
  /* cloud steps: low ones from the path, a high one from a low one (no hard jumps) */
  const off=(w*137)%220;
  const plats=[
    {x:360+off*0.3,w:150,y:GY-108},{x:980+off*0.4,w:160,y:GY-112},{x:1180+off*0.4,w:150,y:GY-214},
    {x:1560+off*0.2,w:150,y:GY-104},{x:1780+off*0.2,w:160,y:GY-206}];
  const sq=[
    {x:250+off,y:GY-30},{x:plats[0].x+plats[0].w/2,y:plats[0].y-30},
    {x:plats[2].x+plats[2].w/2,y:plats[2].y-30},{x:1420-off*0.5,y:GY-30},
    {x:plats[3].x+plats[3].w/2,y:plats[3].y-30}];
  const item={x:plats[4].x+plats[4].w/2,y:plats[4].y-34};
  return {plats:plats,sq:sq,item:item,pal:{x:560},mirror:{x:820},buddy:{x:1360},gate:{x:TW-240}};
}
function goTown(w){
  world=w; scene="town"; fade=1; M={};
  const L=townLayout(w);
  const fromGate=Z.from==="gate";
  Z.L=L; Z.P={x:fromGate?L.gate.x-90:140,y:GY-58,vx:0,vy:0,w:40,h:58,face:fromGate?-1:1,ground:true,jumps:0,walk:0,sqz:0};
  Z.cam=Math.max(0,Math.min(TW-W,Z.P.x-W*0.4)); Z.touch={l:false,r:false}; Z.held={};
  Z.talk=null; Z.carry=TST.q[w]===2; Z.near=null; Z.from=null; Z.cheer=0;
  if(!TST.seen["t"+w]){TST.seen["t"+w]=1; saveTown();
    Z.talk={who:"buddy",text:"Welcome to "+TOWNS[w].name.toLowerCase().replace(/\b\w/g,function(m){return m.toUpperCase()})+"! Let's explore!"}}
  checkTasks();
}
const Z={from:null};
function buddyOf(w){return CHARS[(w+1)%7]===CHARS[who]?CHARS[(w+2)%7]:CHARS[(w+1)%7]}
function buddyLine(w){
  const n=5-sqCount(w), T=TOWNS[w];
  if(n>0)return "I saw "+n+" squish"+(n>1?"ies":"y")+" hiding around here. Can you find "+(n>1?"them":"it")+"?";
  if(TST.q[w]<3)return T.pal+" looks a little sad. Go say hi!";
  if(!TST.done[w][2])return w===6?"Let's fly through the star gate! Try to go 800 far!":"The star gate has games! Win 3 stages for a prize!";
  return "You did every task here! You're a superstar!";
}
function palLine(w){
  const T=TOWNS[w];
  if(TST.q[w]===0)return "Oh no! I lost my "+T.itemName+"! Can you help me find it? It's somewhere up high!";
  if(TST.q[w]===1)return "My "+T.itemName+" is somewhere up on the clouds. Thank you for looking!";
  if(TST.q[w]===2)return "My "+T.itemName+"! You found it! Thank you, thank you!";
  return "You're my best friend! Come play any time!";
}
function townAct(){
  const n=Z.near; if(!n)return false;
  sfx("talk");
  if(n==="pal"){
    if(TST.q[world]===0){Z.talk={who:"pal",text:palLine(world)};TST.q[world]=1;saveTown();return true}
    if(TST.q[world]===2){Z.talk={who:"pal",text:palLine(world)};TST.q[world]=3;Z.carry=false;Z.cheer=120;saveTown();
      burst(Z.L.pal.x,GY-60,30,[GOLD,MAG,"#fff"]);checkTasks();return true}
    Z.talk={who:"pal",text:palLine(world)}; return true;
  }
  if(n==="buddy"){Z.talk={who:"buddy",text:buddyLine(world)};return true}
  if(n==="mirror"){openBoutique("town");return true}
  if(n==="gate"){sfx("pop");Z.from="gate";if(world===6){startStage(6,0)}else{scene="stages";SF.i=firstOpenStage()}return true}
  return false;
}
function firstOpenStage(){for(let i=0;i<7;i++)if(!prog[world][i])return i;return 0}
function townJump(){
  const P=Z.P;
  if(P.ground){P.vy=-13.2;P.ground=false;P.jumps=1;P.sqz=-0.2;sfx("jump");burst(P.x,P.y+P.h,6,["#fff"])}
  else if(CHARS[who].id==="nova"&&P.jumps<2){P.vy=-11.6;P.jumps=2;sfx("jump");ring(P.x,P.y+30,CHARS[0].tok)}
}
const EXTRA={};
EXTRA.town={
 press:function(code){
  if(Z.talk){if(code==="Space"||code==="Enter"||code==="ArrowUp"||code==="KeyW"||code==="Escape"||code==="Backspace"){Z.talk=null;sfx("tap")}return}
  if(code==="Escape"||code==="Backspace"){scene="closet";return}
  if(code==="ArrowUp"||code==="KeyW"){townJump();return}
  if(code==="Space"||code==="Enter"||code==="KeyE"){if(!townAct())townJump();return}
  if(code==="KeyT"){openTasks("town");return}
  const k=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(k>=0&&k!==who){who=k;burst(Z.P.x,Z.P.y+24,18,[CHARS[k].tok]);say(CHARS[k].name+"!");sfx("pop")}
 },
 tap:function(p,ph,id){
  if(ph==="up"){const k=Z.held[id]; if(k==="l")Z.touch.l=false; if(k==="r")Z.touch.r=false; delete Z.held[id]; return}
  if(Z.talk){Z.talk=null;sfx("tap");return}
  if(inRect(p,BACK_BTN)){scene="closet";sfx("tap");return}
  if(inRect(p,TASK_BTN)){openTasks("town");sfx("tap");return}
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++)if(inCircle(p,sp[i])){if(i!==who){who=i;burst(Z.P.x,Z.P.y+24,18,[CHARS[i].tok]);sfx("pop")}return}
  if(inCircle(p,TOWN_BTN.left)){Z.touch.l=true;Z.held[id]="l";return}
  if(inCircle(p,TOWN_BTN.right)){Z.touch.r=true;Z.held[id]="r";return}
  if(inCircle(p,TOWN_BTN.jump)){townJump();Z.held[id]="j";return}
  if(Z.near&&inCircle(p,TOWN_BTN.act)){townAct();Z.held[id]="a";return}
  /* tapping a friend, the mirror or the gate walks you there and talks */
  const wx=p.x+Z.cam;
  [["pal",Z.L.pal.x],["buddy",Z.L.buddy.x],["mirror",Z.L.mirror.x],["gate",Z.L.gate.x]].forEach(function(o){
    if(Math.abs(wx-o[1])<70&&p.y>GY-190&&p.y<GY+20){Z.goto={x:o[1],what:o[0]}}});
 },
 update:function(){
  const P=Z.P, L=Z.L;
  if(Z.talk||POP.length){P.vx*=0.7;return}
  let mv=0;
  if(keys.ArrowLeft||keys.KeyA||Z.touch.l)mv-=1;
  if(keys.ArrowRight||keys.KeyD||Z.touch.r)mv+=1;
  if(mv)Z.goto=null;
  if(Z.goto){const dx=Z.goto.x-P.x; if(Math.abs(dx)<50){P.vx*=0.5;Z.near=Z.goto.what;Z.goto=null;townAct()} else mv=dx>0?1:-1}
  const spd=CHARS[who].id==="taffy"?3.6:3.1;
  P.vx+=(mv*spd-P.vx)*0.25; if(mv)P.face=mv;
  P.vy=Math.min(P.vy+0.6,13);
  P.x=Math.max(40,Math.min(TW-40,P.x+P.vx));
  const oy=P.y; P.y+=P.vy; P.ground=false;
  if(P.y+P.h>=GY){P.y=GY-P.h;if(P.vy>4)P.sqz=0.18;P.vy=0;P.ground=true;P.jumps=0}
  L.plats.forEach(function(b){
    if(P.vy>=0&&P.x+P.w/2>b.x+6&&P.x-P.w/2<b.x+b.w-6&&oy+P.h<=b.y+2&&P.y+P.h>=b.y){
      P.y=b.y-P.h;if(P.vy>4)P.sqz=0.18;P.vy=0;P.ground=true;P.jumps=0}});
  P.sqz+=(0-P.sqz)*0.16;
  P.walk=Math.abs(P.vx)>0.4&&P.ground?P.walk+Math.abs(P.vx)*0.075:P.walk*0.8;
  Z.cam+=((Math.max(0,Math.min(TW-W,P.x-W*0.42)))-Z.cam)*0.12;
  /* squishies */
  L.sq.forEach(function(s,i){
    if(TST.sq[world]&(1<<i))return;
    if(Math.abs(P.x-s.x)<34&&Math.abs(P.y+P.h/2-s.y)<50){TST.sq[world]|=(1<<i);saveTown();sfx("pop");
      burst(s.x,s.y,22,[MAG,GOLD,"#fff"]);ring(s.x,s.y,"#ffd1ec");
      const n=sqCount(world);say(n<5?"Squishy found! "+n+" / 5":"All 5 squishies!");checkTasks()}
  });
  /* lost thing */
  if(TST.q[world]===1&&Math.abs(P.x-L.item.x)<36&&Math.abs(P.y+P.h/2-L.item.y)<54){
    TST.q[world]=2;Z.carry=true;saveTown();sfx("pop");burst(L.item.x,L.item.y,24,[GOLD,"#fff"]);
    say("You found the "+TOWNS[world].itemName+"! Take it to "+TOWNS[world].pal+"!")}
  /* who is close enough to talk to */
  Z.near=null;
  if(P.ground||P.y+P.h>GY-30){
    if(Math.abs(P.x-L.pal.x)<80)Z.near="pal";
    else if(Math.abs(P.x-L.buddy.x)<70)Z.near="buddy";
    else if(Math.abs(P.x-L.mirror.x)<70)Z.near="mirror";
    else if(Math.abs(P.x-L.gate.x)<110)Z.near="gate";
  }
  if(Z.carry&&Z.near==="pal")townAct();
  if(Z.cheer>0)Z.cheer--;
  fxStep();
  if(t%90===0)checkTasks();
 },
 draw:function(){townDraw()},
};
function townBG(){
  const im=worldArt(world);
  if(im){
    const s=H/im.height, iw=im.width*s, maxX=Math.max(0,iw-W);
    ctx.drawImage(im,-maxX*(Z.cam/(TW-W)),0,iw,H);
  } else drawBG(WORLDS[world].theme,Z.cam*0.6);
}
function townDraw(){
  const L=Z.L, P=Z.P, T=TOWNS[world], wd=WORLDS[world], cam=Z.cam;
  townBG();
  /* path */
  ctx.save();
  ctx.fillStyle=lg(0,GY-6,0,H,"rgba(255,255,255,.35)","rgba(40,16,70,.35)");
  ctx.fillRect(0,GY-4,W,H-GY+4);
  ctx.fillStyle=lg(0,GY-8,0,GY+16,wd.tint[0],"rgba(255,255,255,0)");
  ctx.globalAlpha=.7; ctx.fillRect(0,GY-6,W,14);
  ctx.globalAlpha=.35;
  for(let x=-((cam*1)%80);x<W;x+=80){ctx.fillStyle="#fff";rr(x+20,GY+34,40,8,4);ctx.fill()}
  ctx.restore();
  ctx.save(); ctx.translate(-Math.round(cam),0);
  /* flower bushes along the path */
  for(let i=0;i<18;i++){const x=60+i*137+(i%3)*31; if(x<cam-60||x>cam+W+60)continue;
    ctx.save(); ctx.globalAlpha=.95;
    circ(x,GY-6,22,shadeHex(wd.tint[0],-30)); circ(x+18,GY-10,18,wd.tint[0]); circ(x-16,GY-8,16,shadeHex(wd.tint[0],20));
    for(let k=0;k<4;k++)circ(x-14+k*10,GY-18-(k%2)*8,3.6,k%2?"#fff":"#ffe066");
    ctx.restore()}
  /* cloud steps */
  L.plats.forEach(function(b){
    ctx.save(); shade(b.x+b.w/2,b.y+30,b.w*0.35,0.18);
    ctx.fillStyle=lg(0,b.y-10,0,b.y+24,"#ffffff","#e3d4ff");
    rr(b.x,b.y,b.w,22,11); ctx.fill();
    for(let k=0;k<4;k++)circ(b.x+18+k*(b.w-36)/3,b.y+4,14-(k%2)*3,"#ffffff");
    ctx.restore()});
  /* wardrobe mirror */
  const mx=L.mirror.x;
  ctx.save();
  glow(mx,GY-90,110,"#ff9ed8",.25);
  ctx.fillStyle=lg(mx-50,GY-180,mx+50,GY,"#fff3cf","#e9a83a");
  rr(mx-48,GY-178,96,172,44); ctx.fill();
  ctx.fillStyle=lg(mx-38,GY-168,mx+38,GY-16,"#d8f6ff","#a7c7ff");
  rr(mx-38,GY-166,76,150,36); ctx.fill();
  ctx.globalAlpha=.55; ctx.fillStyle="#fff"; ctx.beginPath(); ctx.moveTo(mx-24,GY-150);ctx.lineTo(mx-6,GY-150);ctx.lineTo(mx-28,GY-60);ctx.lineTo(mx-34,GY-90);ctx.closePath();ctx.fill();
  ctx.globalAlpha=1; star(mx,GY-188,12,"#ff5aa8");
  ctx.restore();
  label("DRESS UP",mx,GY-196-6,13,"#ffd9f2");
  /* star gate */
  const gx=L.gate.x;
  ctx.save();
  glow(gx,GY-110,170,wd.tint[0],.35+Math.sin(t*0.06)*0.1);
  ctx.lineWidth=20; ctx.strokeStyle=lg(gx-90,0,gx+90,0,"#ffe066","#ff5aa8");
  ctx.beginPath(); ctx.arc(gx,GY-96,88,Math.PI,0); ctx.lineTo(gx+88,GY); ctx.moveTo(gx-88,GY); ctx.lineTo(gx-88,GY-96); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(gx,GY-96,78,Math.PI,0); ctx.lineTo(gx+78,GY); ctx.lineTo(gx-78,GY); ctx.closePath(); ctx.clip();
  const pg=ctx.createRadialGradient(gx,GY-80,4,gx,GY-80,140); pg.addColorStop(0,"#ffffff"); pg.addColorStop(.4,wd.tint[0]); pg.addColorStop(1,wd.tint[1]);
  ctx.fillStyle=pg; ctx.fillRect(gx-80,GY-180,160,180);
  for(let i=0;i<8;i++){const a=t*0.02+i*0.785; star(gx+Math.cos(a)*50,GY-90+Math.sin(a)*50,5,"#fff")}
  ctx.restore();
  for(let i=0;i<7;i++){const a=Math.PI+i*(Math.PI/6); star(gx+Math.cos(a)*88,GY-96+Math.sin(a)*88,7,i<stagesWon(world)||world===6?GOLD:"rgba(255,255,255,.5)")}
  ctx.restore();
  label(world===6?"FLY!":"PLAY  ·  "+wd.kind,gx,GY-206,15,"#fff");
  /* squishies */
  L.sq.forEach(function(s,i){if(!(TST.sq[world]&(1<<i)))drawSq({hue:i+world},s.x,s.y+Math.sin(t*0.06+i)*4,0.9)});
  /* lost thing waiting on its cloud */
  if(TST.q[world]===1)drawLost(T.item,L.item.x,L.item.y+Math.sin(t*0.08)*4,16);
  /* friends */
  const pf=P.x<L.pal.x?-1:1;
  drawPal(world,L.pal.x,GY,1,pf,Z.cheer>0||TST.q[world]>=3);
  if(TST.q[world]<3&&!Z.talk){bubble(L.pal.x+10,GY-126,TST.q[world]===0?"!":"?")}
  const bd=buddyOf(world);
  drawChar(bd,L.buddy.x,GY,1,P.x<L.buddy.x?-1:1,false,Math.sin(t*0.03)*0.2,0,0);
  if(!Z.talk&&(5-sqCount(world)>0))bubble(L.buddy.x+6,GY-130,"♥");
  /* hero */
  if(PET[CHARS[who].id]!==world)petFollow(P.x,P.y+P.h,P.face,1);
  drawChar(CHARS[who],P.x,P.y+P.h,1,P.face,false,P.walk,P.ground?0:1,P.sqz);
  if(Z.carry)drawLost(T.item,P.x,P.y-30+Math.sin(t*0.1)*3,13);
  fxDraw();
  ctx.restore();
  /* names over friends */
  ctx.save(); ctx.translate(-Math.round(cam),0);
  label(T.pal,L.pal.x,GY+24,13,"#fff"); label(bd.name,L.buddy.x,GY+24,13,"#fff");
  ctx.restore();
  /* HUD */
  tokenWheel();
  panel(18,18,150,46,23); drawSq({hue:0},50,40,0.78); label(sqCount(world)+" / 5",82,48,21,"#fff","left");
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(TASK_BTN.x,TASK_BTN.y,TASK_BTN.w,TASK_BTN.h,15); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6; rr(TASK_BTN.x,TASK_BTN.y,TASK_BTN.w,TASK_BTN.h,15); ctx.stroke(); ctx.restore();
  const dn=TST.done[world].reduce(function(a,b){return a+b},0);
  label("TASKS  "+dn+" / 3",TASK_BTN.x+TASK_BTN.w/2,TASK_BTN.y+20,12,"#ffd9f2");
  ctx.save(); ctx.textAlign="right"; ctx.globalAlpha=.8; ctx.fillStyle="#fff"; ctx.font="800 12px ui-rounded,Avenir,sans-serif";
  ctx.shadowColor="rgba(20,8,42,.9)"; ctx.shadowBlur=6; ctx.fillText(T.name,W-24,40); ctx.restore();
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.stroke(); ctx.restore();
  label("<  MAP",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
  button(TOWN_BTN.left,"◀","#ffd9f2",.85); button(TOWN_BTN.right,"▶","#ffd9f2",.85);
  button(TOWN_BTN.jump,"JUMP",wd.tint[0],.9);
  if(Z.near&&!Z.talk){
    const lb={pal:"TALK",buddy:"HI!",mirror:"DRESS",gate:"GO!"}[Z.near];
    ctx.save(); const k=1+Math.sin(t*0.15)*0.05; ctx.translate(TOWN_BTN.act.x,TOWN_BTN.act.y); ctx.scale(k,k); ctx.translate(-TOWN_BTN.act.x,-TOWN_BTN.act.y);
    button(TOWN_BTN.act,lb,GOLD,.95); ctx.restore();
  }
  if(Z.talk)talkBox(Z.talk);
}
function bubble(x,y,s){
  const b=Math.sin(t*0.1)*3;
  ctx.save(); ctx.fillStyle="#fff"; rr(x-16,y-18+b,32,30,14); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x-6,y+10+b); ctx.lineTo(x-12,y+20+b); ctx.lineTo(x+2,y+11+b); ctx.fill(); ctx.restore();
  if(s==="♥"){ctx.save();ctx.fillStyle="#ff5aa8";ctx.translate(x,y-3+b);ctx.beginPath();
    ctx.moveTo(0,8);ctx.bezierCurveTo(-14,-2,-8,-12,0,-5);ctx.bezierCurveTo(8,-12,14,-2,0,8);ctx.fill();ctx.restore();return}
  label(s,x,y+4+b,18,"#7a2ad0");
}
function wrapText(s,maxW,font){
  ctx.save(); ctx.font=font; const words=s.split(" "), out=[]; let line="";
  words.forEach(function(w){const tt=line?line+" "+w:w; if(ctx.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt});
  if(line)out.push(line); ctx.restore(); return out;
}
function talkBox(tk){
  const x=150,y=296,w=W-300,h=126;
  panel(x,y,w,h,26,0.95);
  ctx.save(); ctx.beginPath(); ctx.arc(x+62,y+h/2,48,0,7); ctx.fillStyle="rgba(255,255,255,.15)"; ctx.fill(); ctx.clip();
  if(tk.who==="pal")drawPal(world,x+62,y+h/2+52,0.82,1,false);
  else drawChar(buddyOf(world),x+62,y+h/2+90,1.25,1,false,0,0,0);
  ctx.restore();
  label(tk.who==="pal"?TOWNS[world].pal:buddyOf(world).name,x+124,y+34,16,GOLD,"left");
  const lines=wrapText(tk.text,w-150,"800 19px ui-rounded,Avenir,sans-serif");
  lines.slice(0,3).forEach(function(l,i){label(l,x+124,y+64+i*26,19,"#fff","left")});
  ctx.save(); ctx.globalAlpha=.5+Math.sin(t*0.1)*0.4; label("TAP >",x+w-36,y+h-14,12,"#ffd9f2"); ctx.restore();
}
function shadeHex(hex,d){
  const n=parseInt(hex.slice(1),16);
  const f=function(v){return Math.max(0,Math.min(255,v+d))};
  return "rgb("+f(n>>16)+","+f((n>>8)&255)+","+f(n&255)+")";
}

/* ================= TASK BOOK ================= */
const TB={from:"closet",f:0};
function openTasks(from){TB.from=from;TB.f=from==="town"?world:0;scene="tasks";checkTasks()}
function taskRow(i){return {x:40,y:96+i*62,w:W-80,h:56}}
EXTRA.tasks={
 press:function(code){
  if(code==="Escape"||code==="Backspace"){scene=TB.from==="town"?"town":"closet";return}
  if(code==="ArrowUp")TB.f=(TB.f+6)%7; if(code==="ArrowDown")TB.f=(TB.f+1)%7;
  if(code==="Space"||code==="Enter"){goTown(TB.f)}
  if(code.indexOf("Arrow")===0)sfx("tap");
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  if(inRect(p,BACK_BTN)){scene=TB.from==="town"?"town":"closet";sfx("tap");return}
  for(let i=0;i<7;i++)if(inRect(p,taskRow(i))){sfx("tap");goTown(i);return}
 },
 update:function(){fxStep()},
 draw:function(){
  drawBG("mall",t*0.2);
  ctx.save(); ctx.fillStyle="rgba(30,10,56,.35)"; ctx.fillRect(0,0,W,H); ctx.restore();
  label("TASK BOOK",W/2,56,34,"#fff");
  label(tasksDone()+" / 21 DONE  ·  EVERY TASK GIVES A TREASURE",W/2,80,13,"#ffd9f2");
  for(let i=0;i<7;i++){
    const r=taskRow(i), wd=WORLDS[i], foc=TB.f===i;
    ctx.save(); ctx.fillStyle=lg(r.x,r.y,r.x+r.w,r.y,wd.tint[1],"rgba(24,10,46,.85)");
    rr(r.x,r.y,r.w,r.h,18); ctx.fill();
    ctx.strokeStyle=foc?GOLD:wd.tint[0]; ctx.lineWidth=foc?3.4:1.8; rr(r.x,r.y,r.w,r.h,18); ctx.stroke(); ctx.restore();
    label(String(i+1),r.x+24,r.y+36,22,wd.tint[0]);
    label(TOWNS[i].name,r.x+46,r.y+24,12,"#fff","left");
    ctx.save(); ctx.beginPath(); ctx.arc(r.x+70,r.y+40,13,0,7); ctx.clip(); drawPal(i,r.x+70,r.y+64,0.32,1,false); ctx.restore();
    for(let k=0;k<3;k++){
      const cx=r.x+250+k*214, d=TST.done[i][k];
      ctx.save(); ctx.fillStyle=d?"rgba(95,232,176,.25)":"rgba(255,255,255,.07)"; rr(cx-8,r.y+7,206,42,14); ctx.fill(); ctx.restore();
      circ(cx+14,r.y+28,11,d?MINT:"rgba(255,255,255,.2)");
      if(d){ctx.save();ctx.strokeStyle="#0d3b2c";ctx.lineWidth=3;ctx.lineCap="round";ctx.beginPath();
        ctx.moveTo(cx+8,r.y+28);ctx.lineTo(cx+13,r.y+33);ctx.lineTo(cx+21,r.y+22);ctx.stroke();ctx.restore()}
      const txt=taskText(i,k), lines=wrapText(txt,128,"800 11px ui-rounded,Avenir,sans-serif");
      lines.slice(0,2).forEach(function(l,j){label(l,cx+32,r.y+(lines.length>1?24:32)+j*14,11,d?"#c9ffe6":"#fff","left")});
      ctx.save(); if(!d)ctx.globalAlpha=.45; gearIcon(TOWNS[i].rw[k],cx+176,r.y+28,24,CHARS[who]); ctx.restore();
    }
  }
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y-40,BACK_BTN.w,BACK_BTN.h,14); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6; rr(BACK_BTN.x,BACK_BTN.y-40,BACK_BTN.w,BACK_BTN.h,14); ctx.stroke(); ctx.restore();
  label("<  BACK",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y-21,12,"#ffd9f2");
  fxDraw();
 }
};
/* task book's back button sits higher (rows start at 96) */
const TB_BACK={x:BACK_BTN.x,y:BACK_BTN.y-40,w:BACK_BTN.w,h:BACK_BTN.h};
EXTRA.tasks.tap=function(p,ph){
  if(ph!=="down")return;
  if(inRect(p,TB_BACK)){scene=TB.from==="town"?"town":"closet";sfx("tap");return}
  for(let i=0;i<7;i++)if(inRect(p,taskRow(i))){sfx("tap");goTown(i);return}
};

/* ================= BOUTIQUE ================= */
const BQ={from:"closet",cat:0,f:0,row:"grid",flash:0};
function openBoutique(from){BQ.from=from;BQ.f=0;BQ.row="grid";scene="boutique";sfx("pop")}
function bqItems(){const c=CATS[BQ.cat][0];return [null].concat(GEAR.filter(function(g){return g.cat===c}).map(function(g){return g.id}))}
function bqTab(i){const n=CATS.length,g=Math.floor(456/n);return {x:470+i*g,y:112,w:g-8,h:42}}
function bqCell(i){return {x:470+(i%4)*114,y:166+Math.floor(i/4)*98,w:106,h:90}}
const BQ_PHOTO={x:470,y:466,w:140,h:50}, BQ_MIX={x:618,y:466,w:140,h:50}, BQ_SPIN={x:766,y:466,w:148,h:50};
function bqBack(){scene=BQ.from==="town"?"town":"closet"}
function bqPick(i){
  const its=bqItems(); if(i>=its.length)return;
  const id=its[i], c=CHARS[who], cat=CATS[BQ.cat][0];
  if(id&&!owns(id)){
    let where=""; TOWNS.forEach(function(T,w){const k=T.rw.indexOf(id);if(k>=0)where=TOWNS[w].name.toLowerCase().replace(/\b\w/g,function(m){return m.toUpperCase()})});
    say("Finish a task in "+where+" to get this!"); sfx("nope"); return}
  equip(c,cat,id); sfx("pop"); burst(250,300,14,[c.tok,"#fff",GOLD]);
}
function bqMix(){
  const c=CHARS[who];
  CATS.forEach(function(cc){const mine=GEAR.filter(function(g){return g.cat===cc[0]&&owns(g.id)});
    GS.eq[c.id][cc[0]]=mine.length&&Math.random()<0.8?mine[Math.floor(Math.random()*mine.length)].id:null});
  for(const k in TOKC)delete TOKC[k]; saveTown(); sfx("pop"); burst(250,300,24,[MAG,GOLD,CYAN,"#fff"]);
}
function bqPhoto(){BQ.flash=26;sfx("snap");say(["So stylish!","Gorgeous!","Fashion star!","Love that look!"][Math.floor(Math.random()*4)])}
EXTRA.boutique={
 press:function(code){
  if(code==="Escape"||code==="Backspace"){bqBack();return}
  const k=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(k>=0){who=k;sfx("tap");return}
  const n=bqItems().length;
  if(BQ.row==="tabs"){
    if(code==="ArrowLeft"){BQ.cat=(BQ.cat+CATS.length-1)%CATS.length;BQ.f=0}
    if(code==="ArrowRight"){BQ.cat=(BQ.cat+1)%CATS.length;BQ.f=0}
    if(code==="ArrowDown"||code==="Space"||code==="Enter")BQ.row="grid";
  } else if(BQ.row==="grid"){
    if(code==="ArrowLeft")BQ.f=Math.max(0,BQ.f-1);
    if(code==="ArrowRight")BQ.f=Math.min(n-1,BQ.f+1);
    if(code==="ArrowUp"){if(BQ.f<4)BQ.row="tabs";else BQ.f-=4}
    if(code==="ArrowDown"){if(BQ.f+4<n)BQ.f+=4;else BQ.row="btns",BQ.f=0}
    if(code==="Space"||code==="Enter")bqPick(BQ.f);
  } else {
    if(code==="ArrowLeft")BQ.f=Math.max(0,BQ.f-1); if(code==="ArrowRight")BQ.f=Math.min(2,BQ.f+1);
    if(code==="ArrowUp"){BQ.row="grid";BQ.f=0}
    if(code==="Space"||code==="Enter"){if(BQ.f===0)bqPhoto();else if(BQ.f===1)bqMix();else if(typeof openSpin==="function")openSpin()}
  }
  if(code.indexOf("Arrow")===0)sfx("tap");
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  if(inRect(p,BACK_BTN)){bqBack();sfx("tap");return}
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++)if(inCircle(p,sp[i])){who=i;sfx("tap");return}
  for(let i=0;i<CATS.length;i++)if(inRect(p,bqTab(i))){BQ.cat=i;BQ.f=0;BQ.row="grid";sfx("tap");return}
  const n=bqItems().length;
  for(let i=0;i<n;i++)if(inRect(p,bqCell(i))){BQ.f=i;BQ.row="grid";bqPick(i);return}
  if(inRect(p,BQ_PHOTO)){bqPhoto();return}
  if(inRect(p,BQ_MIX)){bqMix();return}
  if(inRect(p,BQ_SPIN)&&typeof openSpin==="function"){openSpin();return}
  if(p.x<440&&p.y>130){if(typeof openSpin==="function")openSpin();else bqPhoto();return}
 },
 update:function(){fxStep();if(BQ.flash>0)BQ.flash--},
 draw:function(){
  const c=CHARS[who];
  /* room */
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#ffd6ef"); g.addColorStop(.6,"#f3a8dc"); g.addColorStop(1,"#b86ad8");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalAlpha=.18;
  for(let i=0;i<14;i++){ctx.fillStyle=i%2?"#fff":"#ff8ec0";ctx.fillRect(i*72,0,36,H)} ctx.restore();
  /* curtains */
  [-1,1].forEach(function(d){const x=d<0?0:W;
    ctx.save(); ctx.fillStyle=lg(x,0,x-d*90,0,"#a0328a","#e05cb3");
    ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x-d*110,0); ctx.quadraticCurveTo(x-d*40,H*0.5,x-d*70,H); ctx.lineTo(x,H); ctx.closePath(); ctx.fill(); ctx.restore()});
  /* stage + spotlight */
  ctx.save(); ctx.globalAlpha=.35; ctx.fillStyle=lg(250,0,250,H,"rgba(255,255,255,.9)","rgba(255,255,255,0)");
  ctx.beginPath(); ctx.moveTo(200,0); ctx.lineTo(300,0); ctx.lineTo(400,470); ctx.lineTo(100,470); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.fillStyle=lg(0,450,0,500,"#fff3cf","#e9a83a"); ctx.beginPath(); ctx.ellipse(250,470,150,30,0,0,7); ctx.fill();
  ctx.fillStyle="#ffe7a6"; ctx.beginPath(); ctx.ellipse(250,462,150,26,0,0,7); ctx.fill(); ctx.restore();
  glow(250,330,180,c.tok,.3);
  drawChar(c,250,466,2.45,1,false,Math.sin(t*0.05)*0.15,0,0);
  /* shelves */
  panel(456,100,472,362,24,0.9);
  CATS.forEach(function(cc,i){const b=bqTab(i), on=BQ.cat===i;
    ctx.save(); ctx.fillStyle=on?"#ff5aa8":"rgba(255,255,255,.1)"; rr(b.x,b.y,b.w,b.h,20); ctx.fill();
    if(BQ.row==="tabs"&&on){ctx.strokeStyle=GOLD;ctx.lineWidth=3;rr(b.x-2,b.y-2,b.w+4,b.h+4,22);ctx.stroke()}
    ctx.restore(); label(cc[1],b.x+b.w/2,b.y+27,CATS.length>4?12:14,"#fff")});
  const its=bqItems(), cat=CATS[BQ.cat][0], worn=GS.eq[c.id][cat];
  its.forEach(function(id,i){const b=bqCell(i), have=!id||owns(id), on=worn===id;
    ctx.save(); ctx.fillStyle=on?"rgba(255,201,92,.3)":"rgba(255,255,255,.1)"; rr(b.x,b.y,b.w,b.h,18); ctx.fill();
    ctx.strokeStyle=on?GOLD:"rgba(255,255,255,.25)"; ctx.lineWidth=on?3:1.4; rr(b.x,b.y,b.w,b.h,18); ctx.stroke();
    if(BQ.row==="grid"&&BQ.f===i){ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.globalAlpha=.6+Math.sin(t*0.15)*0.4;rr(b.x-3,b.y-3,b.w+6,b.h+6,20);ctx.stroke()}
    ctx.restore();
    if(!id){if(cat==="fit"&&typeof fitThumb==="function"){fitThumb(c,null,b.x+b.w/2,b.y+40);label("CLASSIC",b.x+b.w/2,b.y+b.h-8,10,"#fff")}
      else label("NONE",b.x+b.w/2,b.y+52,14,"#ffd9f2");return}
    ctx.save(); if(!have)ctx.globalAlpha=.3; gearIcon(id,b.x+b.w/2,b.y+40,40,c); ctx.restore();
    if(!have){ctx.save();ctx.fillStyle="#ffd470";rr(b.x+b.w/2-9,b.y+36,18,15,4);ctx.fill();
      ctx.strokeStyle="#ffd470";ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x+b.w/2,b.y+36,6,Math.PI,0);ctx.stroke();ctx.restore()}
    label(GI[id].name,b.x+b.w/2,b.y+b.h-8,10,have?"#fff":"rgba(255,255,255,.55)")});
  [[BQ_PHOTO,"PHOTO",0],[BQ_MIX,"SURPRISE",1],[BQ_SPIN,"360 SPIN",2]].forEach(function(q){const b=q[0], f=BQ.row==="btns"&&BQ.f===q[2];
    ctx.save(); ctx.fillStyle="rgba(60,20,90,.85)"; rr(b.x,b.y,b.w,b.h,25); ctx.fill();
    ctx.strokeStyle=f?GOLD:MAG; ctx.lineWidth=f?3.4:2.4; rr(b.x,b.y,b.w,b.h,25); ctx.stroke(); ctx.restore();
    label(q[1],b.x+b.w/2,b.y+32,17,"#fff")});
  tokenWheel();
  label("BOUTIQUE",120,48,24,"#7a1f6a");
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill(); ctx.restore();
  label("<  BACK",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
  if(msgT>0){ctx.save();ctx.globalAlpha=Math.min(1,msgT/30);panel(60,494,380,38,19,.9);label(msg,250,519,14,"#fff");ctx.restore()}
  fxDraw();
  if(BQ.flash>0){ctx.save();ctx.globalAlpha=BQ.flash/26;ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.restore()}
 }
};

/* ================= STARMAP extras: buttons, sound, keyboard focus ================= */
const MAP_BTN={shop:{x:W/2-250,y:474,w:240,h:50},book:{x:W/2+10,y:474,w:240,h:50}};
const SND_BTN={x:W-70,y:20,w:50,h:30};
const SF={map:-1,i:0};       /* focus on the starmap (-1 = none yet) and on stage cards */
function mapActivate(i){
  if(i<7){world=i;goTown(i);return}
  if(i===7)openBoutique("closet"); else openTasks("closet");
}
function drawMapExtras(){
  const newCount=GS.own.length-STARTER.length;
  [[MAP_BTN.shop,"BOUTIQUE",MAG,7],[MAP_BTN.book,"TASK BOOK  "+tasksDone()+"/21",VIOLET,8]].forEach(function(q){
    const b=q[0];
    ctx.save(); glow(b.x+b.w/2,b.y+b.h/2,b.w*0.6,q[2],.18);
    ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,"rgba(70,26,110,.95)","rgba(28,10,52,.95)"); rr(b.x,b.y,b.w,b.h,25); ctx.fill();
    ctx.strokeStyle=SF.map===q[3]?GOLD:q[2]; ctx.lineWidth=SF.map===q[3]?3.6:2.4; rr(b.x,b.y,b.w,b.h,25); ctx.stroke(); ctx.restore();
    label(q[1],b.x+b.w/2+12,b.y+32,17,"#fff");
  });
  /* hanger + book icons */
  ctx.save(); ctx.strokeStyle="#ffd9f2"; ctx.lineWidth=3; ctx.lineCap="round";
  const hx=MAP_BTN.shop.x+38, hy=MAP_BTN.shop.y+25;
  ctx.beginPath(); ctx.arc(hx,hy-8,4,Math.PI,Math.PI*2.3); ctx.moveTo(hx,hy-4); ctx.lineTo(hx-14,hy+8); ctx.lineTo(hx+14,hy+8); ctx.closePath(); ctx.stroke();
  const bx=MAP_BTN.book.x+30, by=MAP_BTN.book.y+14;
  ctx.fillStyle="#c9a7ff"; rr(bx,by,22,24,3); ctx.fill(); ctx.strokeStyle="#fff"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(bx+6,by+12); ctx.lineTo(bx+10,by+16); ctx.lineTo(bx+17,by+7); ctx.stroke(); ctx.restore();
  if(newCount>0){circ(MAP_BTN.shop.x+MAP_BTN.shop.w-14,MAP_BTN.shop.y+6,12,GOLD);label(String(newCount),MAP_BTN.shop.x+MAP_BTN.shop.w-14,MAP_BTN.shop.y+11,13,"#5a1340")}
  /* sound */
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.6)"; rr(SND_BTN.x,SND_BTN.y,SND_BTN.w,SND_BTN.h,15); ctx.fill(); ctx.restore();
  label(soundOn?"MUSIC":"QUIET",SND_BTN.x+SND_BTN.w/2,SND_BTN.y+20,11,"#ffd9f2");
  if(SF.map>=0&&SF.map<7&&typeof portalOf!=="function"){const d=doorBox(SF.map);
    ctx.save(); ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.globalAlpha=.6+Math.sin(t*0.15)*0.4;
    rr(d.x-6,d.y-6,d.w+12,d.h+12,18); ctx.stroke(); ctx.restore()}
}
function mapMove(code){
  let i=SF.map<0?0:SF.map;
  if(SF.map<0){SF.map=0;return}
  if(code==="ArrowRight")i=i===3?4:(i===6?7:(i===8?0:i+1));
  if(code==="ArrowLeft")i=i===0?8:(i===4?3:(i===7?6:i-1));
  if(code==="ArrowDown")i=i<4?Math.min(4+i,6):(i<7?(i<5?7:8):i);
  if(code==="ArrowUp")i=i>=7?(i===7?4:6):(i>=4?i-4:i);
  SF.map=i; sfx("tap");
}
function stageFocusDraw(){
  const b=stageBox(SF.i);
  ctx.save(); ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.globalAlpha=.6+Math.sin(t*0.15)*0.4;
  rr(b.x-5,b.y-5,b.w+10,b.h+10,20); ctx.stroke(); ctx.restore();
  label("TOWN  >  "+TOWNS[world].name,W/2,H-24,11,"rgba(255,217,242,.7)");
}

/* ---------------- start the loop ---------------- */
// frame() now starts at the end of winter.js
