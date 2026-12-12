/* ===========================================================
   NOVA'S UNIVERSE — FROSTY PEAKS: ice skating, roller blading, skiing
   (replaces the old reef world; stages rotate skate / blade / ski)
   =========================================================== */
"use strict";

WORLDS[5]={name:"FROSTY PEAKS",type:"snow",kind:"SNOW",theme:"snow",tint:["#bfe8ff","#1d3f6e"]};
TOWNS[5].name="FROSTY PEAKS LODGE"; TOWNS[5].pal="Pearl";
TOWNS[5].itemName="pearl necklace";

const SPORT=["skate","blade","ski"];
const SPORTNAME={skate:"ICE SKATING",blade:"ROLLER BLADING",ski:"SKIING"};
const SNOW_BTN={left:{x:78,y:452,r:44},right:{x:190,y:452,r:44},
                a:{x:884,y:440,r:48},b:{x:766,y:476,r:40}};
let SNOWBEST={skate:0,blade:0,ski:0};
try{const o=JSON.parse(localStorage.getItem("novaSnowBest")||"null");if(o)SNOWBEST=o}catch(e){}
function snowBest(k,v,low){
  const old=SNOWBEST[k];
  if(!old||(low?v<old:v>old)){SNOWBEST[k]=v;try{localStorage.setItem("novaSnowBest",JSON.stringify(SNOWBEST))}catch(e){}return true}
  return false;
}
function snowL(){return keys.ArrowLeft||keys.KeyA||M.touch.l}
function snowR(){return keys.ArrowRight||keys.KeyD||M.touch.r}
function snowA(){return keys.Space||keys.ArrowUp||keys.KeyW||M.touch.a}
function snowB(){return keys.KeyE||keys.ShiftLeft||M.touch.b}
/* hero drawn turning on her own axis (spin) and tipping (flip) around the waist */
function heroSpin(x,y,sc,spin,tip,walk,air){
  const c=CHARS[who], mid=56*sc;
  ctx.save(); ctx.translate(x,y-mid); ctx.rotate(tip||0);
  const k=Math.cos(spin||0);
  ctx.scale(Math.abs(k)<0.12?0.12*(k<0?-1:1):k,1);
  drawChar(c,0,mid,sc,1,false,walk||0,air||0,0);
  ctx.restore();
}
function snowFall(n){
  ctx.save(); ctx.fillStyle="rgba(255,255,255,.85)";
  for(let i=0;i<n;i++){
    const x=((i*97+t*(0.6+(i%5)*0.25))%(W+40))-20, y=((i*61+t*(0.9+(i%7)*0.2))%(H+20))-10;
    ctx.globalAlpha=.35+(i%4)*0.15; ctx.beginPath(); ctx.arc(x,y,1+(i%3),0,7); ctx.fill();
  }
  ctx.restore();
}
function gradeOf(err){return err<7?3:(err<15?2:(err<26?1:0))}
const GRADE=["WOBBLY","GOOD","GREAT","PERFECT"], GCOL=["#ffb36a","#bfe8ff",MINT,GOLD];

/* ======================= ICE SKATING ======================= */
const SK_JUMPS=[["TRIPLE TOE LOOP",4.2],["TRIPLE SALCHOW",4.3],["TRIPLE LOOP",4.9],
  ["TRIPLE FLIP",5.3],["TRIPLE LUTZ",5.9],["DOUBLE AXEL",3.3],["TRIPLE AXEL",8.0]];
const SK_SPINS=[["CAMEL SPIN",3.2],["LAYBACK SPIN",2.7],["SIT SPIN",3.0],["FLYING CAMEL",3.2],["BIELLMANN SPIN",3.5]];
const SNOW_skate={
 init:function(){
  M.els=[]; let seed=stage*97+5;
  const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<8;i++){
    if(i%3===2){const s=SK_SPINS[Math.floor(rnd()*SK_SPINS.length)];M.els.push({k:"spin",n:s[0],b:s[1]})}
    else{const j=SK_JUMPS[Math.min(SK_JUMPS.length-1,Math.floor(rnd()*(4+stage/2)))];M.els.push({k:"jump",n:j[0],b:j[1]})}
  }
  M.ei=0; M.ph="glide"; M.pt=0; M.ang=Math.PI*0.5; M.total=0; M.grades=[];
  M.trail=[]; M.r=0; M.spin=0; M.spv=0; M.hold=0; M.held2=false; M.air=0; M.fall=0;
  M.speed=1+stage*0.06; M.target=Math.round(26+stage*3);
 },
 pos:function(){return{x:W/2+Math.cos(M.ang)*340,y:392+Math.sin(M.ang)*86}},
 press:function(code){if(code==="Space"||code==="ArrowUp"||code==="KeyW"||code==="KeyE")this.act(true)},
 release:function(code){if(code==="Space"||code==="ArrowUp"||code==="KeyW"||code==="KeyE")this.act(false)},
 act:function(down){
  if(M.ph==="ring"&&down){
    const err=Math.abs(M.r-28), g=gradeOf(err); this.jumpGo(g);
  } else if(M.ph==="spinwait"&&down){M.ph="spin";M.hold=0}
  else if(M.ph==="spin"&&!down){this.spinEnd()}
 },
 jumpGo:function(g){
  const e=M.els[M.ei]; M.ph="air"; M.pt=0; M.air=0; M.g=g;
  M.gain=+(e.b*(1+g*0.12)).toFixed(2); sfx("jump");
 },
 spinEnd:function(){
  const e=M.els[M.ei], q=M.hold, err=Math.abs(q-0.8)*100, g=gradeOf(err*0.9);
  M.g=g; M.gain=+(e.b*(1+g*0.12)).toFixed(2);
  M.ph="glide"; M.pt=0; M.spv=0; this.score();
 },
 score:function(){
  const e=M.els[M.ei], p=this.pos();
  M.total+=M.gain; M.grades.push(M.g);
  popText(p.x,p.y-150,e.n,"#fff",18);
  popText(p.x,p.y-124,GRADE[M.g]+"  +"+M.gain.toFixed(2),GCOL[M.g],22);
  if(M.g===3){ring(p.x,p.y-40,GOLD,8);burst(p.x,p.y-40,24,[GOLD,"#fff",CYAN]);shake(3,10);
    [784,988,1175].forEach(function(f,i){tone(f,0.12,"triangle",0.05,i*0.06)})}
  else if(M.g===0){M.fall=40;shake(5,12);sfx("nope")}
  else tone(660+M.g*120,0.12,"triangle",0.05);
  M.ei++;
  if(M.ei>=M.els.length){M.ph="bow";M.pt=0}
 },
 update:function(){
  M.pt++;
  const glideV=(M.ph==="spin"||M.ph==="bow")?0:0.0105*M.speed;
  M.ang+=glideV;
  const p=this.pos();
  if(glideV>0&&t%2===0){M.trail.push({x:p.x,y:p.y,l:90});}
  M.trail.forEach(function(q){q.l--}); M.trail=M.trail.filter(function(q){return q.l>0});
  if(M.fall>0)M.fall--;
  if(M.ph==="glide"&&M.pt>95){
    const e=M.els[M.ei];
    if(e.k==="jump"){M.ph="ring";M.r=110;M.pt=0}
    else {M.ph="spinwait";M.pt=0}
  } else if(M.ph==="ring"){
    M.r-=(1.15+stage*0.08);
    if(M.r<4){this.jumpGo(0)}
  } else if(M.ph==="air"){
    M.air=Math.sin(Math.min(1,M.pt/46)*Math.PI);
    if(M.pt===46){burst(p.x,p.y,18,["#e8fbff","#fff"]);M.ph="glide";M.pt=0;this.score()}
  } else if(M.ph==="spinwait"){
    if(M.pt>240){M.ph="spin";M.hold=0}
  } else if(M.ph==="spin"){
    M.hold=Math.min(1.15,M.hold+0.0075+stage*0.0006); M.spv=0.15+M.hold*0.55;
    if(t%3===0)spark(p.x+(Math.random()-.5)*40,p.y,"#e8fbff");
    if(M.hold>=1.15)this.spinEnd();
  } else if(M.ph==="bow"){
    if(M.pt%6===0)parts.push({x:Math.random()*W,y:240,vx:(Math.random()-.5)*3,vy:-2-Math.random()*2,
      life:120,c:["#ff8fc4","#fff","#ffd0ec",GOLD][M.pt%4],s:3});
    if(M.pt===150){
      const tot=+M.total.toFixed(2), best=snowBest("skate",tot);
      const avg=M.grades.reduce(function(a,b){return a+b},0)/M.grades.length;
      finishStage(tot>=M.target,avg>=2.4?3:(avg>=1.6?2:1),"SCORE "+tot.toFixed(2)+(best?"  ·  NEW BEST!":""));
    }
  }
  M.spin+=M.ph==="spin"?M.spv:(M.ph==="air"?0.55:0);
 },
 draw:function(){
  drawBG("snow",0);
  ctx.save(); ctx.fillStyle="rgba(10,14,50,.28)"; ctx.fillRect(0,0,W,H); ctx.restore();
  /* boards + fairy lights */
  ctx.save();
  const by=262;
  ctx.fillStyle=lg(0,by,0,by+44,"#2c5aa8","#173a78"); ctx.fillRect(0,by,W,44);
  ctx.fillStyle="rgba(255,255,255,.85)"; ctx.fillRect(0,by,W,4);
  for(let i=0;i<8;i++){ctx.fillStyle=i%2?"#ff8fc4":"#bfe8ff";
    label("FROSTY  PEAKS",60+i*130,by+29,12,i%2?"#ffd0ec":"#d8f4ff")}
  for(let i=0;i<40;i++){const x=i*25+8, y=by-18+Math.sin(i*0.7)*6;
    ctx.globalAlpha=.6+0.4*Math.sin(t*0.1+i);
    circ(x,y,3.5,["#ff8fc4",GOLD,CYAN,"#b9a2ff"][i%4])}
  ctx.restore();
  /* ice */
  ctx.save();
  ctx.fillStyle=lg(0,306,0,H,"#dff3ff","#a9d4f2"); ctx.fillRect(0,306,W,H-306);
  ctx.globalAlpha=.35; ctx.strokeStyle="#ff6f9a"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(W/2,306); ctx.lineTo(W/2,H); ctx.stroke();
  ctx.strokeStyle="#5aa8ff"; ctx.beginPath(); ctx.ellipse(W/2,410,90,30,0,0,7); ctx.stroke();
  ctx.globalAlpha=.25; ctx.fillStyle="#fff";
  for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(120+i*150,330+(i%3)*60,80,8,0,0,7);ctx.fill()}
  ctx.restore();
  /* blade marks */
  ctx.save(); ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=1.6;
  for(let i=1;i<M.trail.length;i++){const a=M.trail[i-1],b=M.trail[i];
    ctx.globalAlpha=b.l/90*0.7; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke()}
  ctx.restore();
  const p=this.pos(), sc=0.9+(p.y-306)/400;
  /* spotlight */
  ctx.save(); ctx.globalCompositeOperation="lighter";
  const g=ctx.createRadialGradient(p.x,p.y,10,p.x,p.y,170);
  g.addColorStop(0,"rgba(255,240,255,.42)"); g.addColorStop(1,"rgba(255,240,255,0)");
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(p.x,p.y,170,60,0,0,7); ctx.fill();
  ctx.globalAlpha=.08; ctx.fillStyle="#fff";
  ctx.beginPath(); ctx.moveTo(p.x-20,0); ctx.lineTo(p.x+20,0); ctx.lineTo(p.x+150,p.y); ctx.lineTo(p.x-150,p.y); ctx.closePath(); ctx.fill();
  ctx.restore();
  /* reflection */
  ctx.save(); ctx.globalAlpha=.18; ctx.translate(p.x,p.y); ctx.scale(1,-0.4);
  heroSpin(0,0,sc,M.spin,0,0,0); ctx.restore();
  const lift=M.ph==="air"?M.air*110:0, dir=Math.sin(M.ang)>0?-1:1;
  const tip=M.fall>0?Math.sin(M.fall*0.5)*0.3:(M.ph==="glide"?dir*0.08:0);
  heroSpin(p.x,p.y-lift,sc,M.ph==="glide"||M.ph==="ring"||M.ph==="spinwait"?(dir<0?Math.PI:0):M.spin,tip,M.ph==="glide"?t*0.1:0,M.ph==="air"?1:0);
  /* skate blades */
  ctx.save(); ctx.strokeStyle="#e8eef8"; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.moveTo(p.x-12*sc,p.y-lift+2); ctx.lineTo(p.x+12*sc,p.y-lift+2); ctx.stroke(); ctx.restore();
  if(M.ph!=="bow"&&M.ph!=="spin")petFollow(W/2+Math.cos(M.ang-0.5)*340,392+Math.sin(M.ang-0.5)*86,dir,0.7);
  fxDraw();
  /* cues */
  const e=M.els[M.ei];
  if(M.ph==="ring"){
    ctx.save(); ctx.lineWidth=6;
    ctx.strokeStyle="rgba(255,255,255,.4)"; ctx.beginPath(); ctx.arc(p.x,p.y-60,28,0,7); ctx.stroke();
    ctx.strokeStyle=Math.abs(M.r-28)<7?GOLD:CYAN; ctx.beginPath(); ctx.arc(p.x,p.y-60,Math.max(2,M.r),0,7); ctx.stroke();
    ctx.restore();
    label("JUMP!",p.x,p.y-110,20,GOLD);
  }
  if(M.ph==="spinwait")label("HOLD SPIN, LET GO IN GOLD",p.x,p.y-130,18,CYAN);
  if(M.ph==="spin"){
    const bx=W/2-150, bw=300;
    panel(bx-12,150,bw+24,46,22);
    ctx.save(); ctx.fillStyle="rgba(255,255,255,.18)"; rr(bx,166,bw,14,7); ctx.fill();
    ctx.fillStyle="rgba(255,201,92,.75)"; rr(bx+bw*0.72/1.15,166,bw*0.16/1.15,14,7); ctx.fill();
    ctx.fillStyle="#fff"; rr(bx+bw*Math.min(1,M.hold/1.15)-3,160,6,26,3); ctx.fill(); ctx.restore();
    label("LET GO IN THE GOLD!",W/2,222,15,GOLD);
  }
  /* hud */
  panel(18,18,230,64,24);
  label("FREE SKATE",34,44,13,"#d8f4ff","left");
  label(M.total.toFixed(2),34,72,24,"#fff","left");
  label("GOAL "+M.target,236,72,12,"#ffd9f2","right");
  if(e&&M.ph!=="bow"){panel(W/2-170,90,340,40,20);
    label("ELEMENT "+(M.ei+1)+"/8  ·  "+e.n,W/2,116,14,"#fff")}
  if(M.ph==="bow"){
    panel(W/2-250,150,500,150,28);
    label("JUDGES' SCORES",W/2,186,18,"#ffd9f2");
    const avg=M.grades.reduce(function(a,b){return a+b},0)/Math.max(1,M.grades.length);
    for(let j=0;j<5;j++){
      const v=Math.min(10,6.5+avg*1.05+((j*37)%7-3)*0.12);
      ctx.save(); ctx.fillStyle="rgba(10,4,30,.7)"; rr(W/2-220+j*90,204,76,56,12); ctx.fill(); ctx.restore();
      label(v.toFixed(1),W/2-182+j*90,242,22,j===2?GOLD:"#fff");
    }
    label("TOTAL  "+M.total.toFixed(2),W/2,288,20,GOLD);
  }
  button(SNOW_BTN.a,M.ph==="spin"||M.ph==="spinwait"?"SPIN":"JUMP",MAG,(M.ph==="ring"||M.ph==="spinwait"||M.ph==="spin")?1:.55);
  snowFall(30);
  hint("SPACE  JUMP ON THE RING  ·  HOLD TO SPIN");
 }
};

/* ======================= ROLLER BLADING ======================= */
const BL_GRAB=["MUTE GRAB","SAFETY GRAB","TAIL GRAB","TOP SOUL GRAB","LIU KANG","STALEFISH"];
const BL_GRIND=["SOUL","MIZOU","TOP SOUL","UNITY","ROYALE","FISHBRAIN","TORQUE","BACKSLIDE"];
const SNOW_blade={
 init:function(){
  let seed=stage*131+7; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  M.len=8600+stage*600; M.feat=[]; let x=700;
  while(x<M.len-600){
    const r=rnd();
    if(r<0.42){M.feat.push({k:"rail",x:x,w:320+rnd()*260,h:70+rnd()*40});x+=M.feat[M.feat.length-1].w+300}
    else if(r<0.75){M.feat.push({k:"kick",x:x,w:150});x+=520}
    else {M.feat.push({k:"box",x:x,w:260,h:46});x+=560}
    x+=rnd()*220;
  }
  M.x=0; M.v=5.4; M.y=0; M.vy=0; M.gy=0; M.air=false; M.grind=null; M.gname="";
  M.tr=null; M.trT=0; M.rot=0; M.score=0; M.chain=0; M.mult=1; M.chainPts=0; M.bank=0;
  M.bail=0; M.done=false; M.endT=0; M.target=1400+stage*250; M.best=0;
 },
 ground:function(x){
  let g=0;
  M.feat.forEach(function(f){
    if(f.k==="kick"&&x>f.x&&x<f.x+f.w)g=Math.max(g,(x-f.x)/f.w*58);
    if(f.k==="box"&&x>f.x&&x<f.x+f.w)g=Math.max(g,f.h);
  });
  return g;
 },
 press:function(code){
  if(code==="Space"||code==="ArrowUp"||code==="KeyW")this.jump();
  if(code==="KeyE"||code==="ShiftLeft")this.trick();
 },
 jump:function(){
  if(M.done)return;
  if(M.grind){this.leaveGrind();M.vy=-10.5;M.air=true;sfx("jump");return}
  if(!M.air){M.vy=-11.2;M.air=true;sfx("jump");burst(240,M.screenY||440,6,["#fff"])}
 },
 trick:function(){
  if(M.done)return;
  if(M.grind){M.gname=BL_GRIND[(BL_GRIND.indexOf(M.gname)+1+Math.floor(Math.random()*3))%BL_GRIND.length];
    this.add(60,"SWITCH TO "+M.gname);return}
  if(M.air&&M.trT<=0){
    M.tr=BL_GRAB[Math.floor(Math.random()*BL_GRAB.length)]; M.trT=24; M.rot+=Math.PI*2;
    this.add(120,M.tr+" 360");
  }
 },
 add:function(pts,name){
  M.chain++; M.mult=Math.min(8,1+Math.floor(M.chain/2)); M.chainPts+=pts;
  popText(250,(M.screenY||440)-140-((M.chain%3)*24),name,"#fff",17);
  tone(700+M.chain*40,0.08,"square",0.03);
 },
 leaveGrind:function(){M.grind=null},
 landed:function(){
  if(M.trT>0||Math.abs(Math.sin(M.rot%(Math.PI*2)))>0.5){
    M.bail=50; shake(6,14); sfx("nope");
    popText(250,(M.screenY||440)-120,"BAIL!","#ffb36a",26);
    M.chain=0;M.mult=1;M.chainPts=0;M.rot=0;M.trT=0;return;
  }
  M.rot=0;
  if(M.chainPts>0){
    const got=M.chainPts*M.mult; M.score+=got;
    popText(250,(M.screenY||440)-120,"+"+got+(M.mult>1?"  x"+M.mult:""),M.mult>=8?MAG:GOLD,26);
    if(M.mult>=4){shake(3,8);ring(250,(M.screenY||440)-30,GOLD,7)}
    M.chain=0;M.mult=1;M.chainPts=0;
  }
 },
 update:function(){
  if(M.done){M.endT++;M.v*=0.96;M.x+=M.v;
    if(M.endT===80){const best=snowBest("blade",M.score);
      const r=M.score/M.target;
      finishStage(r>=1,r>=1.8?3:(r>=1.3?2:1),M.score+" POINTS"+(best?"  ·  NEW BEST!":""))}
    return}
  const tv=5.4+(snowR()?1.6:0)-(snowL()?1.6:0);
  M.v+=(tv-M.v)*0.05;
  if(M.bail>0){M.bail--;M.v*=0.97}
  M.x+=M.v;
  if(M.trT>0)M.trT--;
  const g=this.ground(M.x);
  if(M.grind){
    const f=M.grind; M.y=-f.h; M.chainPts+=2;
    if(t%2===0)spark(250+Math.random()*16,(M.screenY||440)+2,[GOLD,"#fff","#ffd36a"][t%3]);
    if(M.x>f.x+f.w){M.grind=null;M.air=true;M.vy=-6}
  } else if(M.air){
    M.vy+=0.52; M.y+=M.vy;
    if(M.trT<=0&&M.rot>0){M.rot=Math.max(0,M.rot-0.0)}
    /* lock onto a rail or box top */
    if(M.vy>0)M.feat.forEach(function(f){
      if((f.k==="rail"||f.k==="box")&&M.x>f.x+10&&M.x<f.x+f.w-20&&Math.abs(M.y+f.h)<14&&!M.grind){
        if(M.trT>0)return;
        M.grind=f;M.air=false;M.vy=0;M.y=-f.h;M.rot=0;
        M.gname=BL_GRIND[Math.floor(Math.random()*BL_GRIND.length)];
        SNOW_blade.add(80,M.gname+" GRIND");shake(2,6);
      }
    });
    if(!M.grind&&M.y>=-g){M.y=-g;M.air=false;M.vy=0;this.landed()}
  } else {
    const prevG=-M.y; M.y=-g;
    /* off the lip of a kicker = big air */
    if(prevG>40&&g<4){M.air=true;M.vy=-13.5;M.y=-prevG;this.add(50,"BIG AIR")}
  }
  if(M.x>M.len&&!M.done){M.done=true;if(M.chainPts>0&&!M.air)this.landed();banner("FINISH!",CYAN);shake(4,14)}
 },
 draw:function(){
  const cam=M.x-250;
  drawBG("snow",cam*0.6);
  ctx.save(); ctx.fillStyle="rgba(14,10,46,.22)"; ctx.fillRect(0,0,W,H); ctx.restore();
  const GY=440; M.screenY=GY+M.y;
  /* ground slab */
  ctx.save();
  ctx.fillStyle=lg(0,GY,0,H,"#c9d3e6","#8e9ab8"); ctx.fillRect(0,GY,W,H-GY);
  ctx.fillStyle="#f4f8ff"; ctx.fillRect(0,GY,W,5);
  ctx.globalAlpha=.25; ctx.fillStyle="#5f6c8f";
  for(let i=0;i<14;i++){const x=((i*120-cam)%(W+120)+W+120)%(W+120)-60; ctx.fillRect(x,GY+8,3,H-GY)}
  ctx.restore();
  /* features */
  M.feat.forEach(function(f){
    const x=f.x-cam; if(x>W+40||x+f.w<-40)return;
    ctx.save();
    if(f.k==="rail"){
      const y=GY-f.h;
      ctx.fillStyle="#6c7896";
      for(let p=0;p<=f.w;p+=Math.max(80,f.w/3))ctx.fillRect(x+p-3,y,6,f.h);
      ctx.fillStyle=lg(0,y-6,0,y+6,"#ffffff","#8fa0c8"); rr(x,y-5,f.w,10,5); ctx.fill();
      glow(x+f.w/2,y,60,"rgba(180,220,255,.6)",.15);
    } else if(f.k==="kick"){
      ctx.fillStyle=lg(x,GY-58,x+f.w,GY,"#7ab8ff","#3567c8");
      ctx.beginPath(); ctx.moveTo(x,GY); ctx.quadraticCurveTo(x+f.w*0.7,GY-6,x+f.w,GY-58); ctx.lineTo(x+f.w,GY); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#ffe066"; ctx.fillRect(x+f.w-6,GY-58,6,58);
    } else {
      ctx.fillStyle=lg(0,GY-f.h,0,GY,"#ff9ed2","#b8448a"); rr(x,GY-f.h,f.w,f.h,8); ctx.fill();
      ctx.fillStyle="#fff"; ctx.fillRect(x,GY-f.h,f.w,4);
      ctx.fillStyle="rgba(255,255,255,.25)"; ctx.fillRect(x+10,GY-f.h+14,f.w-20,6);
    }
    ctx.restore();
  });
  /* finish arch */
  const fx=M.len-cam;
  if(fx<W+100){ctx.save();ctx.fillStyle="#b06bd8";ctx.fillRect(fx-6,GY-170,12,170);
    ctx.fillStyle=lg(0,GY-190,0,GY-150,"#ffd98f","#e08a2a"); rr(fx-90,GY-196,180,42,10); ctx.fill();
    label("FINISH",fx,GY-168,18,"#2a1340"); ctx.restore()}
  /* skater */
  petFollow(250-60,GY+M.y*0.2,1,0.7);
  const tip=M.bail>0?Math.sin(M.bail*0.4)*0.6:(M.grind?-0.12:0);
  const spin=M.trT>0?(24-M.trT)/24*Math.PI*2:0;
  heroSpin(250,GY+M.y,0.92,spin,tip+(M.air&&M.trT<=0?-0.08:0),M.air?0:M.x*0.04,M.air?1:0);
  /* inline skates */
  ctx.save(); ctx.fillStyle="#2a1340";
  [-9,7].forEach(function(o){rr(250+o-8,GY+M.y-6,18,7,3);ctx.fill();
    circ(250+o-5,GY+M.y+2,2.6,"#ff8fc4");circ(250+o+1,GY+M.y+2,2.6,"#ff8fc4");circ(250+o+7,GY+M.y+2,2.6,"#ff8fc4")});
  ctx.restore();
  fxDraw();
  /* hud */
  panel(18,18,250,64,24);
  label("SKATE PARK",34,44,13,"#d8f4ff","left");
  label(String(M.score),34,72,24,"#fff","left");
  label("GOAL "+M.target,256,72,12,"#ffd9f2","right");
  if(M.chainPts>0){panel(W/2-140,96,280,44,22);
    label(M.chainPts+"  x"+M.mult,W/2,126,20,M.mult>=8?MAG:GOLD)}
  bar(W/2-160,64,320,7,Math.min(1,M.x/M.len),CYAN);
  button(SNOW_BTN.left,"◀",VIOLET,M.touch.l?1:.7);
  button(SNOW_BTN.right,"▶",VIOLET,M.touch.r?1:.7);
  button(SNOW_BTN.a,"JUMP",MAG,.95);
  button(SNOW_BTN.b,"TRICK",CYAN,M.air||M.grind?1:.5);
  snowFall(18);
  hint("SPACE JUMP  ·  E TRICK IN THE AIR  ·  LAND ON RAILS TO GRIND");
 }
};

/* ======================= SKIING ======================= */
const SK_FAR=2600, SK_HOR=214;
function skProj(dz,dx){
  const p=1/(1+dz/260);
  return {x:W/2+dx*560*p, y:SK_HOR+(H-SK_HOR+60)*p, s:p};
}
const SNOW_ski={
 init:function(){
  let seed=stage*211+3; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  M.len=15000+stage*1600; M.obj=[]; let side=1;
  for(let z=900;z<M.len-500;z+=560-stage*14){
    side=-side; const gx=side*(0.25+rnd()*0.35);
    M.obj.push({k:"gate",z:z,x:gx,c:side>0?"#ff4f7a":"#4f8dff",done:false});
    if(rnd()<0.28)M.obj.push({k:"kick",z:z+280,x:-gx*0.6,done:false});
  }
  for(let z=200;z<M.len+400;z+=90){
    M.obj.push({k:"tree",z:z+rnd()*60,x:(rnd()<0.5?-1:1)*(1.25+rnd()*1.2)});
  }
  M.obj.sort(function(a,b){return a.z-b.z});
  M.z=0; M.px=0; M.vx=0; M.v=9; M.time=0; M.miss=0; M.gates=0; M.air=0; M.airT=0;
  M.tr=null; M.trT=0; M.flip=0; M.style=0; M.done=false; M.endT=0;
  M.par=Math.round(M.len/12/60*10)/10;
 },
 press:function(code){if(code==="KeyE"||code==="ShiftLeft"||code==="Space"||code==="ArrowUp"||code==="KeyW")this.trick()},
 trick:function(){
  if(M.airT>0&&M.trT<=0){
    const tr=["BACKFLIP","360","DAFFY","IRON CROSS","MUTE 540","FRONT FLIP"][Math.floor(Math.random()*6)];
    M.tr=tr; M.trT=26; M.style+=100; popText(W/2,250,tr+"  +100",GOLD,22); tone(900,0.1,"square",0.03);
  }
 },
 update:function(){
  if(M.done){M.endT++;M.v*=0.95;M.z+=M.v;
    if(M.endT===80){const sec=+(M.time/60).toFixed(2), best=snowBest("ski",sec,true);
      const won=M.miss<=Math.ceil(M.gates/3);
      finishStage(won,M.miss===0&&sec<=M.par+2?3:(M.miss<=1?2:1),
        sec.toFixed(2)+"s  ·  "+(M.gates-M.miss)+"/"+M.gates+" GATES"+(best?"  ·  NEW BEST!":""))}
    return}
  M.time++;
  const L=snowL(), R=snowR(), carve=L||R;
  if(M.airT<=0){
    M.vx+=(R?0.0016:0)-(L?0.0016:0); M.vx*=0.9;
    M.v=Math.min(15+stage*0.4,M.v+(carve?0.02:0.06));
    if(carve&&t%2===0)parts.push({x:W/2+(L?14:-14),y:478,vx:(L?2:-2)+(Math.random()-.5),vy:-1.5-Math.random()*2,life:30,c:"#fff",s:2.5});
  }
  M.px=Math.max(-1.15,Math.min(1.15,M.px+M.vx*8));
  M.z+=M.v;
  if(M.airT>0){M.airT--;M.air=Math.sin((1-M.airT/54)*Math.PI);
    if(M.trT>0)M.trT--;
    if(M.airT===0){M.air=0;
      if(M.trT>0){shake(5,12);sfx("nope");popText(W/2,260,"WOBBLY LANDING","#ffb36a",20);M.v*=0.7;M.style-=100}
      else {burst(W/2,480,16,["#fff","#e8fbff"])} M.trT=0}}
  const self=this;
  M.obj.forEach(function(o){
    if(o.done||o.z>M.z+40)return;
    o.done=true;
    if(o.k==="gate"){M.gates++;
      if(Math.abs(M.px-o.x)<0.26){popText(W/2,300,"GATE!",MINT,20);tone(1046,0.08,"triangle",0.05);M.style+=20}
      else {M.miss++;M.time+=60;popText(W/2,300,"MISSED  +1s","#ffb36a",20);sfx("nope")}}
    else if(o.k==="kick"&&Math.abs(M.px-o.x)<0.3&&M.airT<=0){M.airT=54;popText(W/2,280,"AIR!",CYAN,22);shake(3,8)}
    else if(o.k==="tree"&&Math.abs(M.px-o.x)<0.12){M.v*=0.5;shake(6,14);burst(W/2,440,20,["#fff","#9fd8b0"]);popText(W/2,300,"OOPS!","#ffb36a",20)}
  });
  if(M.z>=M.len&&!M.done){M.done=true;banner("FINISH!",CYAN);shake(4,16)}
 },
 draw:function(){
  drawBG("snow",M.px*-200);
  /* slope */
  ctx.save();
  ctx.fillStyle=lg(0,SK_HOR,0,H,"#eef6ff","#c4dcf4"); ctx.fillRect(0,SK_HOR,W,H-SK_HOR);
  ctx.globalAlpha=.3; ctx.strokeStyle="#9ec0e8"; ctx.lineWidth=1.4;
  for(let k=-6;k<=6;k++){const a=skProj(SK_FAR,k*0.4-M.px),b=skProj(0,k*0.4-M.px);
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
  for(let i=0;i<14;i++){const zz=((i*200-M.z)%2800+2800)%2800, p=skProj(zz,0);
    ctx.globalAlpha=.18*p.s+.05; ctx.fillStyle="#9ec0e8"; ctx.fillRect(0,p.y,W,2)}
  ctx.restore();
  /* objects far to near */
  for(let i=M.obj.length-1;i>=0;i--){
    const o=M.obj[i], dz=o.z-M.z; if(dz<-30||dz>SK_FAR)continue;
    const p=skProj(Math.max(0,dz),o.x-M.px), s=p.s;
    ctx.save();
    if(o.k==="tree"){
      const h=220*s;
      ctx.fillStyle="#6b4a33"; ctx.fillRect(p.x-5*s,p.y-30*s,10*s,30*s);
      for(let k=0;k<3;k++){ctx.fillStyle=k%2?"#2f7a5a":"#24684c";
        ctx.beginPath();ctx.moveTo(p.x,p.y-h+k*55*s);ctx.lineTo(p.x+(60+k*22)*s,p.y-h*0.35+k*40*s-40*s);
        ctx.lineTo(p.x-(60+k*22)*s,p.y-h*0.35+k*40*s-40*s);ctx.closePath();ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.85)";ctx.beginPath();ctx.moveTo(p.x,p.y-h+k*55*s);
        ctx.lineTo(p.x+18*s,p.y-h+k*55*s+24*s);ctx.lineTo(p.x-18*s,p.y-h+k*55*s+24*s);ctx.closePath();ctx.fill()}
    } else if(o.k==="gate"){
      const w=0.26*560*s, h=120*s;
      [-1,1].forEach(function(d){
        ctx.fillStyle="#fff"; ctx.fillRect(p.x+d*w-2*s,p.y-h,4*s+1,h);
        ctx.fillStyle=o.c; ctx.beginPath(); ctx.moveTo(p.x+d*w,p.y-h);
        ctx.lineTo(p.x+d*w-d*34*s,p.y-h+16*s); ctx.lineTo(p.x+d*w,p.y-h+34*s); ctx.closePath(); ctx.fill();
      });
      if(dz<600){ctx.globalAlpha=.25*(1-dz/600);ctx.fillStyle=o.c;ctx.fillRect(p.x-w,p.y-4*s,w*2,8*s)}
    } else if(o.k==="kick"){
      const w=0.3*560*s;
      ctx.fillStyle=lg(0,p.y-30*s,0,p.y,"#ffffff","#a9cdee");
      ctx.beginPath(); ctx.moveTo(p.x-w,p.y); ctx.quadraticCurveTo(p.x,p.y-60*s,p.x+w,p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#ffe066"; ctx.fillRect(p.x-w*0.6,p.y-30*s,w*1.2,4*s);
    }
    ctx.restore();
  }
  /* finish */
  const fd=M.len-M.z;
  if(fd<SK_FAR&&fd>-40){const p=skProj(Math.max(0,fd),-M.px), s=p.s;
    ctx.save(); ctx.fillStyle="#b06bd8"; ctx.fillRect(p.x-320*s,p.y-200*s,14*s,200*s); ctx.fillRect(p.x+306*s,p.y-200*s,14*s,200*s);
    ctx.fillStyle=lg(0,p.y-220*s,0,p.y-170*s,"#ffd98f","#e08a2a"); rr(p.x-330*s,p.y-224*s,660*s,56*s,10*s); ctx.fill();
    label("FINISH",p.x,p.y-186*s,Math.max(8,34*s),"#2a1340"); ctx.restore()}
  /* skier */
  const lean=(snowR()?0.22:0)-(snowL()?0.22:0);
  const flip=M.trT>0?(26-M.trT)/26*Math.PI*2:0;
  const y=480-M.air*120;
  ctx.save(); ctx.globalAlpha=.25; ctx.fillStyle="#3a4a7a"; ctx.beginPath(); ctx.ellipse(W/2,486,34,8,0,0,7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(W/2,y-50); ctx.rotate(lean+(M.tr&&M.trT>0&&/FLIP/.test(M.tr)?flip:0)); ctx.translate(-W/2,-(y-50));
  heroSpin(W/2,y,0.95,M.tr&&M.trT>0&&!/FLIP/.test(M.tr)?flip:0,0,0,M.airT>0?1:0);
  ctx.fillStyle="#ff4f7a"; rr(W/2-26,y-2,20,5,2); ctx.fill(); rr(W/2+6,y-2,20,5,2); ctx.fill();
  ctx.strokeStyle="#c9d3e6"; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.moveTo(W/2-30,y-70); ctx.lineTo(W/2-36,y); ctx.moveTo(W/2+30,y-70); ctx.lineTo(W/2+36,y); ctx.stroke();
  ctx.restore();
  fxDraw();
  /* hud */
  panel(18,18,250,64,24);
  label("SLALOM",34,44,13,"#d8f4ff","left");
  label((M.time/60).toFixed(2)+"s",34,72,24,"#fff","left");
  label("MISSED "+M.miss,256,72,12,M.miss?"#ffb36a":"#ffd9f2","right");
  bar(W/2-160,64,320,7,Math.min(1,M.z/M.len),CYAN);
  label(Math.round(M.v*6)+" KM/H",W-130,120,16,"#fff");
  button(SNOW_BTN.left,"◀",VIOLET,M.touch.l?1:.7);
  button(SNOW_BTN.right,"▶",VIOLET,M.touch.r?1:.7);
  button(SNOW_BTN.a,"TRICK",MAG,M.airT>0?1:.5);
  snowFall(40);
  hint("← → CARVE THROUGH THE GATES  ·  SPACE TRICK ON JUMPS");
 }
};

/* ======================= the world's mode: picks the sport by stage ======================= */
const SNOWSUB={skate:SNOW_skate,blade:SNOW_blade,ski:SNOW_ski};
function snowSub(){return SNOWSUB[SPORT[stage%3]]}
const MODE_snow={
 init:function(){M.touch={l:false,r:false,a:false,b:false};M.held={};M.sport=SPORT[stage%3];snowSub().init();
   banner(SPORTNAME[M.sport],CYAN)},
 press:function(code){const s=snowSub(); if(s.press)s.press(code)},
 tap:function(p,ph,id){
  const s=snowSub();
  if(ph==="up"){const k=M.held[id]; if(k)M.touch[k]=false; delete M.held[id];
    if(k==="a"&&s.release)s.release("Space"); return}
  if(inCircle(p,SNOW_BTN.left)){M.touch.l=true;M.held[id]="l";return}
  if(inCircle(p,SNOW_BTN.right)){M.touch.r=true;M.held[id]="r";return}
  if(inCircle(p,SNOW_BTN.b)){M.touch.b=true;M.held[id]="b";if(s.trick)s.trick();else if(s.press)s.press("KeyE");return}
  if(inCircle(p,SNOW_BTN.a)||p.x>W/2){M.touch.a=true;M.held[id]="a";if(s.press)s.press("Space");return}
 },
 relkey:function(code){const s=snowSub(); if(s.release)s.release(code)},
 update:function(){snowSub().update()},
 draw:function(){snowSub().draw()}
};
MODES.snow=MODE_snow;

/* stage cards name the sport */
const baseStages=drawStages;
drawStages=function(){
  baseStages();
  if(world!==5)return;
  for(let i=0;i<7;i++){const b=stageBox(i);
    label(["SKATE","BLADE","SKI"][i%3],b.x+b.w/2,b.y+b.h+18,11,"#d8f4ff")}
  ["skate","blade","ski"].forEach(function(k,i){
    const v=SNOWBEST[k]; if(!v)return;
    label("BEST "+SPORTNAME[k]+": "+(k==="ski"?v.toFixed(2)+"s":v),W/2-300+i*300,400,12,"#ffd9f2")});
};
/* the card art for the old reef picture now shows the snow painting */

frame();
