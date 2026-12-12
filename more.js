/* ===========================================================
   NOVA'S UNIVERSE — contest, arcade, quest, reef, skies
   =========================================================== */
"use strict";
function DIFF(){return M.diff===undefined?stage:M.diff}

/* ================= WORLD 3 — RAINBOW PASTURE (contest: 3 games) ================= */
const CONTEST_KIND=[0,1,2,0,1,2,0];
const CONTEST_NAME=["BULLSEYE","BALLOON POP","TARGET RUSH","BULLSEYE II",
                    "BALLOON POP II","TARGET RUSH II","GRAND FINAL"];
const ARC_BTN={up:{x:88,y:392,r:34},down:{x:88,y:468,r:34},shoot:{x:876,y:446,r:48}};
const MODE_contest={
 init:function(){
  const s=stage; M.kind=CONTEST_KIND[s]; M.sub=CONTEST_NAME[s];
  M.ang=-0.42; M.pow=0; M.charging=false; M.arrows=[];
  M.hits=0; M.shots=0; M.done=false; M.held={}; M.pops=[];
  M.wind=(s>=3)?((Math.random()-0.5)*0.085):0;
  let seed=s*613+31; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  M.rnd=rnd;
  if(M.kind===0){
    M.maxShots=7+s; M.time=(40-s*1.2)*60;
    M.tg=[]; const n=3+Math.floor(s*0.7);
    for(let i=0;i<n;i++)M.tg.push({x:470+rnd()*420,y:150+rnd()*280,r:26-Math.min(9,s*1.2),
      hit:false,bob:s>=2?(0.6+rnd()*0.8):0,ph:rnd()*9,bx:0,mv:0});
    M.need=n;
  } else if(M.kind===1){
    M.maxShots=999; M.time=(44-s*1.0)*60; M.need=5+s;
    M.spawn=0; M.rate=Math.max(44,84-s*4); M.escaped=0;
  } else {
    M.maxShots=999; M.time=(60-s*1.0)*60; M.need=4+Math.floor(s*0.7);
    M.tg=[{x:560,y:280,r:40-Math.min(10,s*1.0),hit:false,bob:0,ph:0,bx:0,mv:0}];
  }
  M.timeMax=M.time;
 },
 fire:function(){
  if(M.shots>=M.maxShots)return;
  /* a quick tap still fires a good arrow — nothing worse than pressing and nothing happens */
  if(M.pow<0.5)M.pow=0.5;
  M.shots++;
  const sp=6.4+M.pow*7.8;
  M.arrows.push({x:150,y:330,vx:Math.cos(M.ang)*sp,vy:Math.sin(M.ang)*sp,life:200});
  burst(160,330,8,[GOLD,"#fff"]); M.pow=0;
 },
 press:function(c){ if(c==="Space")M.charging=true },
 relkey:function(c){ if(c==="Space"&&M.charging){M.charging=false;this.fire()} },
 tap:function(p,ph,id){
  if(ph==="down"){
    if(inCircle(p,ARC_BTN.shoot)){M.charging=true;M.held[id]="s";return}
    if(inCircle(p,ARC_BTN.up)){M.held[id]="u";M.aimU=true;return}
    if(inCircle(p,ARC_BTN.down)){M.held[id]="d";M.aimD=true;return}
  } else {
    const k=M.held[id];
    if(k==="s"&&M.charging){M.charging=false;this.fire()}
    if(k==="u")M.aimU=false; if(k==="d")M.aimD=false;
    delete M.held[id];
  }
 },
 moveTarget:function(g){
  /* step nearby instead of jumping anywhere, so the next shot is a small adjustment */
  g.x=Math.max(440,Math.min(860, g.x+(M.rnd()-0.5)*300));
  g.y=Math.max(160,Math.min(400, g.y+(M.rnd()-0.5)*170));
  g.hit=false;
 },
 update:function(){
  if(M.done)return;
  M.time--;
  if(keys.ArrowUp||keys.KeyW||M.aimU)M.ang-=0.0095;
  if(keys.ArrowDown||keys.KeyS||M.aimD)M.ang+=0.0095;
  M.ang=Math.max(-1.15,Math.min(0.28,M.ang));
  if(M.charging)M.pow=Math.min(1,M.pow+0.0135);
  if(M.kind===1){
    M.spawn--;
    if(M.spawn<=0){M.spawn=M.rate;
      M.pops.push({x:420+M.rnd()*470,y:H+30,r:24,v:0.46+M.rnd()*(0.32+stage*0.06),
        sw:M.rnd()*9,c:[MAG,CYAN,GOLD,MINT,VIOLET][Math.floor(M.rnd()*5)]})}
    M.pops.forEach(function(b){b.y-=b.v;b.x+=Math.sin(t*0.03+b.sw)*0.7});
    const before=M.pops.length;
    M.pops=M.pops.filter(function(b){return b.y>-40});
    M.escaped+=(before-M.pops.length);
  }
  if(M.kind===0)M.tg.forEach(function(g){if(g.mv){g.bx+=g.mv;if(Math.abs(g.bx)>70)g.mv*=-1}});
  M.arrows.forEach(function(a){a.x+=a.vx;a.y+=a.vy;a.vy+=0.15;a.vx+=M.wind;a.life--;
    if(t%2===0)parts.push({x:a.x,y:a.y,vx:0,vy:0,life:12,c:"#ffe6a8",s:1.1})});
  const self=this;
  M.arrows=M.arrows.filter(function(a){
    if(a.life<=0||a.y>H+60||a.x>W+80)return false;
    if(M.kind===1){
      for(let i=0;i<M.pops.length;i++){const b=M.pops[i];
        if(Math.hypot(a.x-b.x,a.y-b.y)<b.r+8){
          M.pops.splice(i,1); M.hits++;
          ring(b.x,b.y,b.c,6); burst(b.x,b.y,24,[b.c,"#fff",GOLD]);
          say("POP!  "+M.hits+" / "+M.need); return false}}
    } else {
      for(let i=0;i<M.tg.length;i++){const g=M.tg[i];
        if(g.hit)continue;
        const gy=g.y+Math.sin(t*0.026+g.ph)*g.bob*13;
        if(Math.hypot(a.x-(g.x+g.bx),a.y-gy)<g.r+7){
          M.hits++; ring(g.x+g.bx,gy,GOLD,7);
          burst(g.x+g.bx,gy,30,[MAG,GOLD,CYAN,MINT]);
          if(M.kind===2){say("HIT!  "+M.hits+" / "+M.need); self.moveTarget(g)}
          else {g.hit=true; say("BULLSEYE  "+M.hits+" / "+M.need)}
          return false}}
    }
    return true});
  if(M.hits>=M.need&&!M.done){M.done=true;
    const bonus=M.kind===0?(M.maxShots-M.shots):Math.ceil(M.time/60);
    finishStage(true,1+(bonus>=2?1:0)+(bonus>=5?1:0),
      M.hits+" hits  ·  "+(M.kind===0?(bonus+" arrows left"):(bonus+"s to spare")));
  } else if(M.time<=0&&!M.done){
    M.done=true; finishStage(false,0,M.hits+" / "+M.need);
  } else if(M.kind===0&&M.shots>=M.maxShots&&M.arrows.length===0&&!M.done){
    M.done=true; finishStage(false,0,M.hits+" / "+M.need+" targets");
  }
 },
 draw:function(){
  drawBG("pasture",0);
  ctx.save();
  ctx.fillStyle=lg(0,392,0,H,"#c3a9ef","#64449f"); rr(-10,392,W+20,H-380,18); ctx.fill();
  ctx.fillStyle=lg(0,392,0,404,"#fffaf0","#ffd98f"); rr(-10,392,W+20,11,5); ctx.fill();
  ctx.restore();
  if(M.kind===1){
    M.pops.forEach(function(b){
      glow(b.x,b.y,b.r*2.2,b.c,.4);
      ctx.save();
      const g=ctx.createRadialGradient(b.x-b.r*0.35,b.y-b.r*0.4,1,b.x,b.y,b.r);
      g.addColorStop(0,"#ffffff"); g.addColorStop(.45,b.c); g.addColorStop(1,b.c);
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(b.x,b.y,b.r,b.r*1.14,0,0,7); ctx.fill();
      ctx.fillStyle=b.c; ctx.beginPath();
      ctx.moveTo(b.x-4,b.y+b.r*1.1); ctx.lineTo(b.x+4,b.y+b.r*1.1);
      ctx.lineTo(b.x,b.y+b.r*1.32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.6)"; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(b.x,b.y+b.r*1.3);
      ctx.quadraticCurveTo(b.x+8,b.y+b.r*1.7,b.x-2,b.y+b.r*2.1); ctx.stroke();
      ctx.restore();
    });
  } else {
    M.tg.forEach(function(g){
      if(g.hit&&M.kind===0){}
      const gy=g.y+Math.sin(t*0.026+g.ph)*g.bob*13, gx=g.x+g.bx;
      glow(gx,gy,g.r*2.8,g.hit?GOLD:MAG,g.hit?.5:.38);
      ctx.save();
      if(!g.hit){
        ctx.lineWidth=g.r*0.24;ctx.strokeStyle="#fffaf0";
        ctx.beginPath();ctx.arc(gx,gy,g.r,0,7);ctx.stroke();
        ctx.strokeStyle=MAG;ctx.beginPath();ctx.arc(gx,gy,g.r*0.6,0,7);ctx.stroke();
        circ(gx,gy,g.r*0.2,GOLD);
      } else {circ(gx,gy,g.r*0.82,GOLD);
        ctx.strokeStyle="#fffaf0";ctx.lineWidth=3.4;
        ctx.beginPath();ctx.arc(gx,gy,g.r,0,7);ctx.stroke();
        star(gx,gy,g.r*0.52,"#fffaf0")}
      ctx.restore();
    });
  }
  drawChar(CHARS[who],150,392,1,1,false,0,0,0);
  ctx.save(); ctx.translate(150,330); ctx.rotate(M.ang);
  ctx.strokeStyle=GOLD; ctx.lineWidth=4.4;
  ctx.beginPath(); ctx.arc(6,0,24,-1.25,1.25); ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.85)"; ctx.lineWidth=1.8;
  const pull=M.pow*12;
  ctx.beginPath(); ctx.moveTo(6+24*Math.cos(-1.25),24*Math.sin(-1.25));
  ctx.lineTo(6-pull,0); ctx.lineTo(6+24*Math.cos(1.25),24*Math.sin(1.25)); ctx.stroke();
  if(M.charging){ctx.fillStyle="#f6ecff";rr(-6-pull,-1.6,34,3.2,1.6);ctx.fill();
    ctx.fillStyle=GOLD;ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(22,-4.4);
    ctx.lineTo(22,4.4);ctx.closePath();ctx.fill()}
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.3;
  let gx2=150,gy2=330,gvx=Math.cos(M.ang)*(6.4+M.pow*7.8),gvy=Math.sin(M.ang)*(6.4+M.pow*7.8);
  for(let i=0;i<26;i++){gx2+=gvx*2.4;gy2+=gvy*2.4;gvy+=0.15*2.4;gvx+=M.wind*2.4;
    if(gy2>400)break; circ(gx2,gy2,2.2,"#fff")}
  ctx.restore();
  M.arrows.forEach(function(a){
    const ang=Math.atan2(a.vy,a.vx);
    glow(a.x,a.y,22,"rgba(255,224,150,.9)",.42);
    ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(ang);
    ctx.fillStyle="#f6ecff"; rr(-15,-1.7,24,3.4,1.7); ctx.fill();
    ctx.fillStyle=GOLD; ctx.beginPath();
    ctx.moveTo(13,0); ctx.lineTo(4,-4.8); ctx.lineTo(4,4.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle=MAG; ctx.beginPath();
    ctx.moveTo(-15,0); ctx.lineTo(-22,-4.6); ctx.lineTo(-19,0);
    ctx.lineTo(-22,4.6); ctx.closePath(); ctx.fill();
    ctx.restore()});
  fxDraw();
  panel(W/2-210,16,420,56,26);
  label(M.sub,W/2,40,14,GOLD);
  label("SCORE  "+M.hits+" / "+M.need,W/2-104,60,14);
  if(M.kind===0)label("ARROWS  "+(M.maxShots-M.shots),W/2+104,60,14,"#ffd9f2");
  else label("TIME  "+Math.max(0,Math.ceil(M.time/60))+"s",W/2+104,60,14,"#ffd9f2");
  bar(W/2-196,66,392,7,Math.max(0,M.time/M.timeMax),M.time<360?MAG:MINT);
  if(M.wind!==0){
    label("WIND",W-66,110,12,"#ffd9f2");
    ctx.save(); ctx.strokeStyle=CYAN; ctx.lineWidth=3; ctx.lineCap="round";
    const d=M.wind>0?1:-1;
    ctx.beginPath(); ctx.moveTo(W-100,128); ctx.lineTo(W-32,128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W-66+d*34,128); ctx.lineTo(W-66+d*20,121);
    ctx.moveTo(W-66+d*34,128); ctx.lineTo(W-66+d*20,135); ctx.stroke(); ctx.restore();
  }
  panel(24,96,150,40,20);
  label("POWER",38,122,12,"#ffd9f2","left");
  bar(94,106,66,16,M.pow,M.pow>0.8?MAG:GOLD);
  button(ARC_BTN.up,"▲",CYAN,.85);
  button(ARC_BTN.down,"▼",CYAN,.85);
  button(ARC_BTN.shoot,M.charging?"...":"SHOOT",GOLD);
  hint("↑ ↓ AIM   ·   HOLD SPACE, RELEASE TO FIRE");
 }
};

/* ================= WORLD 4 — THE DREAM ARCADE (the brain games) ================= */
const BRAIN_SUB =["style","rhythm","memory","style","rhythm","memory","finale"];
const BRAIN_DIFF=[1,1,1,4,4,4,5];
const BRAIN_NAME=["CANDY CLOUD","BEAT GARDEN","MIDNIGHT CAROUSEL",
                  "CANDY CLOUD  II","BEAT GARDEN  II","MIDNIGHT CAROUSEL  II","NOVA'S SHINE SHOW"];
const MODE_brain={
 init:function(){ M.sub=BRAIN_SUB[stage]; M.diff=BRAIN_DIFF[stage]; M.subName=BRAIN_NAME[stage];
   MODES[M.sub].init(); },
 press:function(c){const h=MODES[M.sub]; if(h.press)h.press(c)},
 relkey:function(c){const h=MODES[M.sub]; if(h.relkey)h.relkey(c)},
 tap:function(p,ph,id){const h=MODES[M.sub]; if(h.tap)h.tap(p,ph,id)},
 update:function(){MODES[M.sub].update()},
 draw:function(){MODES[M.sub].draw();
   label(M.subName,W/2,90,13,GOLD)}
};

/* ================= WORLD 5 — WHISPER WOODS (quest) ================= */
/* # wall  . floor  ~ water(lumi)  c crystal(zuzu)  l low(mochi)  g gap(nova)
   r ledge(posie)  x thorn(taffy)  d dark(sable)  S shard  P portal  @ start      */
const QMAPS=[
["########################",
 "#@......o.#............#",
 "#...#.....#.....S......#",
 "#...S.....~............#",
 "#..o....#.#............#",
 "#.........#............#",
 "#####c##################",
 "#.........#............#",
 "#..oS.....#....#.......#",
 "#.........c......P.....#",
 "#.........#.......#.o..#",
 "#.........#............#",
 "########################"],
["########################",
 "#@.........o.#.........#",
 "#............~.....#S..#",
 "#....#.......#.........#",
 "#...S........#...#..o..#",
 "#............#.........#",
 "########l###############",
 "#............#.........#",
 "#...o........#.........#",
 "#..S..#......#.........#",
 "#............c.....P...#",
 "#............#....o....#",
 "########################"],
["########################",
 "#@......o.#............#",
 "#..S..#...#............#",
 "#.........#......S.#...#",
 "#.........~............#",
 "#.........#....#...o...#",
 "#.........#............#",
 "####g###################",
 "#.........#............#",
 "#.#..o....#............#",
 "#.....S...r.......P....#",
 "#.........#.........o..#",
 "########################"],
["########################",
 "#@.........o.#.........#",
 "#....#.......#....S....#",
 "#............r.........#",
 "#.....S..#...#....o....#",
 "#............#.........#",
 "#########x##############",
 "#............#.........#",
 "#..o.........#...#.....#",
 "#............~.........#",
 "#...S........#......P..#",
 "#....#.......#......o..#",
 "########################"],
["########################",
 "#@..o.....#..dddddddd..#",
 "#.........~..dddddddd..#",
 "#.........#..ddddSdd#..#",
 "#..o......#..dddddddd..#",
 "#...S..#..#............#",
 "####c###################",
 "#.........#............#",
 "#..o..#...#............#",
 "#...S.....l............#",
 "#.........#......#..P..#",
 "#.........#........o...#",
 "########################"],
["########################",
 "#@.........o.#.....S...#",
 "#.....#......#......#..#",
 "#............r.........#",
 "#............#.........#",
 "#...S.....#..#.....o...#",
 "#............#.........#",
 "###g####################",
 "#............#.ddddddd.#",
 "#............#.dddSddd.#",
 "#..o.........x.ddddddP.#",
 "#...#........#......o..#",
 "########################"],
["########################",
 "#@......o.#............#",
 "#....#....#......#.S...#",
 "#.........~............#",
 "#.S.o...#.#............#",
 "#.........#............#",
 "########c###############",
 "#.........#..dddddddd..#",
 "#...o.....#..dddddPdd..#",
 "#....S....r..dddddddd..#",
 "#.........#..dddddddS..#",
 "#.........#......#..o..#",
 "########################"]
];

const TS=32, QOX=96, QOY=112;
const QUEST_BTN={up:{x:95,y:402,r:30},down:{x:95,y:502,r:30},
                 left:{x:40,y:452,r:30},right:{x:150,y:452,r:30},
                 power:{x:902,y:476,r:40},clue:{x:902,y:382,r:32}};
const TIPS={"~":["LUMI","she bridges the water"],
            "c":["ZUZU","her beat drop smashes crystal"],
            "l":["MOCHI","he squishes under low gaps"],
            "g":["NOVA","she double-jumps the gaps"],
            "r":["POSIE","she sketches ramps up ledges"],
            "x":["TAFFY","she dashes through thorns"],
            "d":["SABLE","her starlight shows the dark"]};
const MODE_quest={
 init:function(){
  const raw=QMAPS[stage];
  M.map=raw.map(function(r){return r.split("")});
  M.rows=M.map.length; M.cols=M.map[0].length;
  M.shards=0; M.need=0; M.bridges={}; M.ramps={}; M.lightT=0;
  M.hop=0; M.squish=false; M.dash=0; M.cool=0; M.done=false;
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
    if(M.map[r][c]==="S")M.need++;
    if(M.map[r][c]==="@"){M.px=QOX+c*TS+TS/2; M.py=QOY+r*TS+TS/2; M.map[r][c]="."}
  }
  M.got={}; M.face=1; M.walk=0; M.held={}; M.touch={};
  M.gems=0; M.clueT=0; M.clueTo=null; M.clueMsg="";
 },
 useClue:function(){
  if(M.gems<=0||M.clueT>0||M.done)return;
  M.gems--;
  let best=null,bd=1e9,door=null,dd=1e9;
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
    const ch=M.map[r][c];
    const cx=QOX+c*TS+TS/2, cy=QOY+r*TS+TS/2;
    const d=Math.hypot(cx-M.px,cy-M.py);
    if(ch==="S"&&d<bd){bd=d;best={x:cx,y:cy}}
    if(TIPS[ch]&&d<dd){dd=d;door=ch}
  }
  if(!best){for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++)
    if(M.map[r][c]==="P")best={x:QOX+c*TS+TS/2,y:QOY+r*TS+TS/2}}
  M.clueTo=best;
  M.clueMsg=door?("USE "+TIPS[door][0]+" — "+TIPS[door][1]):"HEAD FOR THE PORTAL";
  M.clueT=360; ring(M.px,M.py,GOLD,7); burst(M.px,M.py,18,[GOLD,"#fff"]);
 },
 tileAt:function(x,y){
  const c=Math.floor((x-QOX)/TS), r=Math.floor((y-QOY)/TS);
  if(r<0||c<0||r>=M.rows||c>=M.cols)return "#";
  return M.map[r][c];
 },
 key:function(x,y){
  return Math.floor((x-QOX)/TS)+","+Math.floor((y-QOY)/TS);
 },
 blocked:function(x,y){
  const k=this.key(x,y), ch=this.tileAt(x,y);
  if(ch==="#")return true;
  if(ch==="~")return !M.bridges[k];
  if(ch==="c")return true;
  if(ch==="l")return !M.squish;
  if(ch==="g")return M.hop<=0;
  if(ch==="r")return !M.ramps[k];
  if(ch==="x")return M.dash<=0;
  return false;
 },
 power:function(){
  if(M.cool>0)return;
  const id=CHARS[who].id;
  const fx=M.px+M.face*TS*0.9, fy=M.py;
  if(id==="lumi"){
    let n=0;
    for(let i=1;i<=3;i++){
      const tx=M.px+M.face*TS*i, k=this.key(tx,M.py);
      if(this.tileAt(tx,M.py)==="~"){M.bridges[k]=1;n++}
    }
    if(n){ring(M.px,M.py,"#f0dcff",6);burst(fx,fy,16,["#f0dcff",GOLD]);say("BRIDGE!")}
    M.cool=40;
  } else if(id==="zuzu"){
    let n=0;
    for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
      if(M.map[r][c]!=="c")continue;
      const cx=QOX+c*TS+TS/2, cy=QOY+r*TS+TS/2;
      if(Math.hypot(cx-M.px,cy-M.py)<TS*2.6){M.map[r][c]=".";n++;
        burst(cx,cy,10,[CYAN,"#fff"])}
    }
    ring(M.px,M.py,CYAN,8);
    if(n)say("SMASH!");
    M.cool=46;
  } else if(id==="mochi"){ M.squish=!M.squish; M.cool=16;
    burst(M.px,M.py+10,10,["#fff"]); }
  else if(id==="nova"){ M.hop=30; M.cool=44; ring(M.px,M.py,CHARS[0].tok,5); }
  else if(id==="posie"){
    let n=0;
    for(let i=1;i<=3;i++){
      const tx=M.px+M.face*TS*i, k=this.key(tx,M.py);
      if(this.tileAt(tx,M.py)==="r"){M.ramps[k]=1;n++}
    }
    if(n){ring(M.px,M.py,"#b47cff",6);burst(fx,fy,14,["#b47cff",GOLD]);say("RAMP!")}
    M.cool=40;
  } else if(id==="taffy"){ M.dash=30; M.cool=48; }
  else if(id==="sable"){ M.lightT=420; M.cool=60; ring(M.px,M.py,"#c3a8ff",7); say("LIGHT!") }
 },
 press:function(c){
  if(c==="Space"||c==="KeyE"||c==="ShiftLeft")this.power();
  if(c==="KeyH")this.useClue();
  const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(c);
  if(n>=0)swapTo(n);
 },
 tap:function(p,ph,id){
  if(ph==="up"){delete M.touch[M.held[id]];delete M.held[id];return}
  if(tokenTap(p))return;
  if(inCircle(p,QUEST_BTN.power)){this.power();return}
  if(inCircle(p,QUEST_BTN.clue)){this.useClue();return}
  const dirs=[["up",QUEST_BTN.up],["down",QUEST_BTN.down],
              ["left",QUEST_BTN.left],["right",QUEST_BTN.right]];
  for(let i=0;i<dirs.length;i++) if(inCircle(p,dirs[i][1])){
    M.touch[dirs[i][0]]=true; M.held[id]=dirs[i][0]; return}
 },
 update:function(){
  if(M.done)return;
  if(M.cool>0)M.cool--; if(M.hop>0)M.hop--; if(M.dash>0)M.dash--;
  if(M.lightT>0)M.lightT--; if(M.clueT>0)M.clueT--;
  const sp=(M.dash>0?4.2:2.15);
  let dx=0,dy=0;
  if(keys.ArrowLeft||keys.KeyA||M.touch.left)dx-=1;
  if(keys.ArrowRight||keys.KeyD||M.touch.right)dx+=1;
  if(keys.ArrowUp||keys.KeyW||M.touch.up)dy-=1;
  if(keys.ArrowDown||keys.KeyS||M.touch.down)dy+=1;
  if(dx)M.face=dx;
  if(dx&&dy){dx*=0.71;dy*=0.71}
  const nx=M.px+dx*sp, ny=M.py+dy*sp, rad=11;
  if(dx&&!this.blocked(nx+Math.sign(dx)*rad,M.py-rad)&&
        !this.blocked(nx+Math.sign(dx)*rad,M.py+rad))M.px=nx;
  if(dy&&!this.blocked(M.px-rad,ny+Math.sign(dy)*rad)&&
        !this.blocked(M.px+rad,ny+Math.sign(dy)*rad))M.py=ny;
  M.walk+=(dx||dy)?0.22:0;
  if(M.dash>0&&t%2===0)spark(M.px,M.py+8,"#ffbe7a");
  /* pickups */
  const c=Math.floor((M.px-QOX)/TS), r=Math.floor((M.py-QOY)/TS);
  if(r>=0&&c>=0&&r<M.rows&&c<M.cols){
    if(M.map[r][c]==="o"){M.map[r][c]=".";M.gems++;
      ring(M.px,M.py,CYAN,5);burst(M.px,M.py,16,[CYAN,"#fff"]);
      say("GEM  "+M.gems+"  —  spend one for a clue")}
    if(M.map[r][c]==="S"){M.map[r][c]=".";M.shards++;
      ring(M.px,M.py,GOLD,7);burst(M.px,M.py,26,[GOLD,MAG,CYAN]);
      say("STAR SHARD  "+M.shards+" / "+M.need)}
    if(M.map[r][c]==="P"&&M.shards>=M.need&&!M.done){M.done=true;
      finishStage(true,3,"all "+M.need+" shards")}
    else if(M.map[r][c]==="P"&&t%40===0)say("FIND ALL "+M.need+" SHARDS FIRST");
  }
 },
 draw:function(){
  drawBG("woods",0);
  ctx.save(); ctx.fillStyle="rgba(10,22,18,.42)"; ctx.fillRect(0,0,W,H); ctx.restore();
  const lit=M.lightT>0;
  for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
    const ch=M.map[r][c], x=QOX+c*TS, y=QOY+r*TS, k=c+","+r;
    if(ch==="#"){
      ctx.fillStyle=lg(x,y,x,y+TS,"#4b7a5e","#24402f"); rr(x,y,TS,TS,7); ctx.fill();
      ctx.save(); ctx.globalAlpha=.3; ctx.fillStyle="#9fd8b4";
      rr(x+3,y+3,TS-6,6,3); ctx.fill(); ctx.restore();
      continue;
    }
    ctx.fillStyle=((r+c)%2)?"#6b9a7e":"#659376"; rr(x,y,TS,TS,4); ctx.fill();
    if(ch==="~"){
      if(M.bridges[k]){ctx.fillStyle=lg(x,y,x+TS,y,"#ff9ed2","#a06bff");
        rr(x+1,y+10,TS-2,TS-20,5);ctx.fill()}
      else {ctx.fillStyle=lg(x,y,x,y+TS,"#5fc8ff","#2a6ea8"); rr(x,y,TS,TS,4); ctx.fill();
        ctx.save();ctx.globalAlpha=.4;ctx.strokeStyle="#cdf0ff";ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(x+6,y+14+Math.sin(t*0.06+c)*3);
        ctx.lineTo(x+TS-6,y+14+Math.cos(t*0.06+r)*3);ctx.stroke();ctx.restore()}
    } else if(ch==="c"){
      ctx.fillStyle=lg(x,y,x+TS,y+TS,"#9ff0ff","#2a8fb0"); rr(x+2,y+2,TS-4,TS-4,6); ctx.fill();
      ctx.save();ctx.globalAlpha=.75;ctx.fillStyle="#eafcff";
      [[0.5,0.18,0.5],[0.26,0.46,0.34],[0.76,0.5,0.3]].forEach(function(q){
        ctx.beginPath();
        ctx.moveTo(x+TS*q[0],y+TS*q[1]);
        ctx.lineTo(x+TS*(q[0]+q[2]*0.3),y+TS*0.84);
        ctx.lineTo(x+TS*(q[0]-q[2]*0.3),y+TS*0.84);
        ctx.closePath();ctx.fill()});
      ctx.restore();
    } else if(ch==="l"){
      ctx.fillStyle="#3c5c48"; rr(x,y,TS,TS,4); ctx.fill();
      ctx.fillStyle=lg(x,y,x,y+TS,"#7fb894","#46705a");
      rr(x,y,TS,13,4); ctx.fill(); rr(x,y+TS-6,TS,6,3); ctx.fill();
    } else if(ch==="g"){
      ctx.fillStyle="#17241e"; rr(x,y,TS,TS,4); ctx.fill();
      ctx.save();ctx.globalAlpha=.5;ctx.fillStyle="#0a120e";
      rr(x+3,y+3,TS-6,TS-6,4);ctx.fill();ctx.restore();
    } else if(ch==="r"){
      if(M.ramps[k]){ctx.fillStyle=lg(x,y,x,y+TS,"#e8d4ff","#8a5ad8");
        rr(x+1,y+8,TS-2,TS-16,5);ctx.fill()}
      else {ctx.fillStyle=lg(x,y,x,y+TS,"#8a7ad8","#473a7c"); rr(x,y,TS,TS,4); ctx.fill();
        ctx.save();ctx.globalAlpha=.5;ctx.fillStyle="#cdbcff";
        for(let i=0;i<3;i++)rr(x+5,y+7+i*10,TS-10,4,2),ctx.fill();ctx.restore()}
    } else if(ch==="x"){
      ctx.fillStyle="#44305c"; rr(x,y,TS,TS,4); ctx.fill();
      ctx.fillStyle="#c86bb0";
      for(let i=0;i<3;i++){ctx.beginPath();
        ctx.moveTo(x+7+i*11,y+TS-5);ctx.lineTo(x+11+i*11,y+9);
        ctx.lineTo(x+15+i*11,y+TS-5);ctx.closePath();ctx.fill()}
    } else if(ch==="d"){
      ctx.fillStyle=lit?"#5c8a70":"#101c16"; rr(x,y,TS,TS,4); ctx.fill();
    } else if(ch==="P"){
      const on=M.shards>=M.need;
      glow(x+TS/2,y+TS/2,on?60:30,on?GOLD:"#6b8a7a",on?.7:.3);
      ctx.save();ctx.strokeStyle=on?GOLD:"#89a898";ctx.lineWidth=4;
      ctx.beginPath();ctx.ellipse(x+TS/2,y+TS/2,TS*0.36,TS*0.44,0,0,7);ctx.stroke();
      ctx.globalAlpha=.4;ctx.fillStyle=on?GOLD:"#89a898";
      ctx.beginPath();ctx.ellipse(x+TS/2,y+TS/2,TS*0.3,TS*0.38,0,0,7);ctx.fill();
      ctx.restore();
      if(on)star(x+TS/2,y+TS/2,10,"#fff");
    }
    if(ch==="o"){
      const gy=y+TS/2+Math.sin(t*0.07+c)*3;
      glow(x+TS/2,gy,22,CYAN,.45);
      ctx.save();
      const g=ctx.createLinearGradient(x+8,gy-10,x+TS-8,gy+10);
      g.addColorStop(0,"#dffcff"); g.addColorStop(.5,"#5fe8ff"); g.addColorStop(1,"#1b8fc0");
      ctx.fillStyle=g; ctx.beginPath();
      ctx.moveTo(x+TS/2,gy-10); ctx.lineTo(x+TS/2+8,gy-2);
      ctx.lineTo(x+TS/2,gy+10); ctx.lineTo(x+TS/2-8,gy-2);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha=.8; ctx.fillStyle="#fff";
      ctx.beginPath(); ctx.moveTo(x+TS/2,gy-9); ctx.lineTo(x+TS/2+3,gy-3);
      ctx.lineTo(x+TS/2,gy+1); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if(ch==="S"){
      const inDark=false;
      glow(x+TS/2,y+TS/2,34,GOLD,.5+Math.sin(t*0.08+c)*0.2);
      star(x+TS/2,y+TS/2+Math.sin(t*0.06+c)*3,13,GOLD);
      star(x+TS/2,y+TS/2+Math.sin(t*0.06+c)*3,7,"#fff6d8");
    }
  }
  /* hero */
  glow(M.px,M.py,46,CHARS[who].tok,.3);
  if(M.hop>0)glow(M.px,M.py+14,30,CHARS[0].tok,.5);
  drawChar(CHARS[who],M.px,M.py+14-(M.hop>0?Math.sin((30-M.hop)/30*Math.PI)*16:0),
           0.62,M.face,M.squish,M.walk,M.hop>0?1:0,0);
  fxDraw();
  /* dark veil */
  if(!lit){
    ctx.save(); ctx.globalAlpha=.9;
    for(let r=0;r<M.rows;r++)for(let c=0;c<M.cols;c++){
      if(M.map[r][c]!=="d")continue;
      ctx.fillStyle="#060d0a"; ctx.fillRect(QOX+c*TS,QOY+r*TS,TS,TS)}
    ctx.restore();
  }
  /* clue arrow */
  if(M.clueT>0&&M.clueTo){
    const a=Math.atan2(M.clueTo.y-M.py,M.clueTo.x-M.px);
    const d=40+Math.sin(t*0.12)*8;
    ctx.save(); ctx.translate(M.px+Math.cos(a)*d,M.py+Math.sin(a)*d); ctx.rotate(a);
    glow(0,0,26,GOLD,.6);
    ctx.fillStyle=GOLD; ctx.beginPath();
    ctx.moveTo(16,0); ctx.lineTo(-8,-11); ctx.lineTo(-2,0); ctx.lineTo(-8,11);
    ctx.closePath(); ctx.fill(); ctx.restore();
    panel(W/2-220,H-52,440,36,18);
    label(M.clueMsg,W/2,H-28,14,GOLD);
  }
  hudQuest();
  tokenWheel();
  button(QUEST_BTN.up,"▲",VIOLET,.55); button(QUEST_BTN.down,"▼",VIOLET,.55);
  button(QUEST_BTN.left,"◀",VIOLET,.55); button(QUEST_BTN.right,"▶",VIOLET,.55);
  button(QUEST_BTN.power,"POWER",M.cool>0?"#6a5a84":CHARS[who].tok,M.cool>0?.45:1);
  button(QUEST_BTN.clue,"CLUE",M.gems>0?CYAN:"#6a5a84",M.gems>0?1:.4,true);
  hint("ARROWS · SPACE POWER · 1-7 SWAP");
 }
};
function hudQuest(){
  panel(18,18,176,46,23);
  star(44,41,13,GOLD);
  label(M.shards+" / "+M.need+" SHARDS",66,47,15,"#fff","left");
  panel(18,72,138,40,20);
  ctx.save();
  const g=ctx.createLinearGradient(36,82,52,104);
  g.addColorStop(0,"#dffcff"); g.addColorStop(.5,"#5fe8ff"); g.addColorStop(1,"#1b8fc0");
  ctx.fillStyle=g; ctx.beginPath();
  ctx.moveTo(44,80); ctx.lineTo(53,89); ctx.lineTo(44,103); ctx.lineTo(35,89);
  ctx.closePath(); ctx.fill(); ctx.restore();
  label(String(M.gems),68,98,16,"#fff","left");
  label("GEMS  ·  H FOR A CLUE",90,97,10,"#9fe8ff","left");
}

/* ================= WORLD 6 — RUNWAY REEF (swim) ================= */
const SWIM_BTN={up:{x:96,y:402,r:40},down:{x:96,y:488,r:40}};
const MODE_swim={
 init:function(){
  const s=stage;
  M.x=0; M.y=270; M.vy=0; M.len=4600+s*700; M.v=2.2+s*0.16;
  M.need=5+s; M.got=0; M.bump=0; M.done=false; M.held={}; M.touch={};
  M.pearls=[]; M.jelly=[]; M.cur=[]; M.weed=[];
  let seed=s*331+17; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<M.need+7;i++)M.pearls.push({x:460+rnd()*(M.len-820),y:150+rnd()*250,
    got:false,h:i%7,ox:0,oy:0});
  for(let i=0;i<7+s*2;i++)M.jelly.push({x:700+rnd()*(M.len-1200),y:140+rnd()*270,
    ph:rnd()*9,amp:14+rnd()*26,hit:0});
  for(let i=0;i<4+s;i++)M.cur.push({x:700+rnd()*(M.len-1200),w:360+rnd()*300,
    dir:rnd()<0.5?-1:1});
  for(let i=0;i<60;i++)M.weed.push({x:rnd()*M.len,h:40+rnd()*110,ph:rnd()*9});
 },
 tap:function(p,ph,id){
  if(ph==="up"){delete M.touch[M.held[id]];delete M.held[id];return}
  if(inCircle(p,SWIM_BTN.up)){M.touch.up=true;M.held[id]="up";return}
  if(inCircle(p,SWIM_BTN.down)){M.touch.down=true;M.held[id]="down";return}
  if(p.y<H/2)M.touch.up=true,M.held[id]="up"; else M.touch.down=true,M.held[id]="down";
 },
 update:function(){
  if(M.done)return;
  let a=0;
  if(keys.ArrowUp||keys.KeyW||M.touch.up)a-=0.42;
  if(keys.ArrowDown||keys.KeyS||M.touch.down)a+=0.42;
  M.cur.forEach(function(c){ if(M.x>c.x&&M.x<c.x+c.w)a+=c.dir*0.34 });
  M.vy=Math.max(-4.4,Math.min(4.4,M.vy+a));
  M.vy*=0.94; M.y+=M.vy;
  if(M.y<96){M.y=96;M.vy=0} if(M.y>452){M.y=452;M.vy=0}
  M.x+=M.v*(M.bump>0?0.5:1);
  if(M.bump>0)M.bump--;
  if(t%4===0)parts.push({x:150+(Math.random()-.5)*20,y:M.y+10,vx:-1.4,vy:-0.5,
    life:40,c:"rgba(210,245,255,.9)",s:1.4});
  M.pearls.forEach(function(p){
    if(p.got)return;
    const sx=(p.x-M.x)+p.ox, dx=sx-150, dy=(p.y+p.oy)-M.y;
    const dist=Math.hypot(dx,dy);
    if(dist<96){ p.ox-=dx*0.09; p.oy-=dy*0.09; }       /* gentle magnet */
    if(dist<46){p.got=true;M.got++;
      ring(150,M.y,GOLD,6);burst(150,M.y,20,[GOLD,CYAN,"#fff"]);
      say("PEARL  "+M.got+" / "+M.need)}
  });
  M.jelly.forEach(function(j){
    const jy=j.y+Math.sin(t*0.03+j.ph)*j.amp;
    if(j.hit>0){j.hit--;return}
    if(Math.abs((j.x-M.x)-150)<30&&Math.abs(jy-M.y)<34){
      j.hit=90;M.bump=40;burst(150,M.y,14,["#ff8fd4","#fff"]);say("ZAP!")}
  });
  if(M.x>M.len&&!M.done){M.done=true;
    finishStage(M.got>=M.need,M.got>=M.need+3?3:(M.got>=M.need+1?2:1),
      M.got+" pearls")}
 },
 draw:function(){
  drawBG("reef",M.x);
  const cam=M.x-150;
  /* currents */
  M.cur.forEach(function(c){
    const sx=c.x-cam; if(sx>W||sx+c.w<0)return;
    ctx.save(); ctx.globalAlpha=.16; ctx.fillStyle=c.dir<0?CYAN:MAG;
    ctx.fillRect(sx,80,c.w,380); ctx.globalAlpha=.5;
    ctx.strokeStyle=c.dir<0?CYAN:MAG; ctx.lineWidth=2.4;
    for(let i=0;i<7;i++){const yy=110+i*52+((t*2*c.dir)%52);
      ctx.beginPath(); ctx.moveTo(sx+10,yy); ctx.lineTo(sx+c.w-10,yy); ctx.stroke()}
    ctx.restore();
  });
  /* weeds */
  M.weed.forEach(function(w){
    const sx=w.x-cam*0.92; if(sx<-40||sx>W+40)return;
    ctx.save(); ctx.globalAlpha=.55; ctx.strokeStyle="#3fa88a"; ctx.lineWidth=7;
    ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(sx,500);
    ctx.quadraticCurveTo(sx+Math.sin(t*0.02+w.ph)*18,500-w.h*0.6,
                         sx+Math.sin(t*0.02+w.ph)*26,500-w.h);
    ctx.stroke(); ctx.restore();
  });
  /* pearls */
  M.pearls.forEach(function(p){
    if(p.got)return; const sx=p.x-cam+p.ox; if(sx<-40||sx>W+40)return;
    drawPearl(sx,p.y+p.oy,p.h);
  });
  /* jellies */
  M.jelly.forEach(function(j){
    const sx=j.x-cam; if(sx<-60||sx>W+60)return;
    const jy=j.y+Math.sin(t*0.03+j.ph)*j.amp;
    ctx.save(); if(j.hit>0)ctx.globalAlpha=.3;
    glow(sx,jy,42,"#ff8fd4",.4);
    const g=ctx.createRadialGradient(sx-6,jy-8,1,sx,jy,26);
    g.addColorStop(0,"#fff"); g.addColorStop(.5,"#ffb3e4"); g.addColorStop(1,"#e06bb0");
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.ellipse(sx,jy,24,19,0,Math.PI,0); ctx.fill();
    ctx.strokeStyle="#ff8fd4"; ctx.lineWidth=3; ctx.lineCap="round";
    for(let i=-2;i<3;i++){ctx.beginPath(); ctx.moveTo(sx+i*8,jy);
      ctx.quadraticCurveTo(sx+i*8+Math.sin(t*0.08+i)*8,jy+20,
                           sx+i*8+Math.sin(t*0.08+i)*4,jy+38); ctx.stroke()}
    ctx.restore();
  });
  /* swimmer */
  ctx.save(); ctx.translate(150,M.y); ctx.rotate(Math.max(-0.5,Math.min(0.5,M.vy*0.09)));
  ctx.translate(-150,-M.y);
  glow(150,M.y,52,CHARS[who].tok,.3);
  drawChar(CHARS[who],150,M.y+34,0.78,1,false,t*0.2,1,0);
  ctx.restore();
  fxDraw();
  panel(W/2-190,16,380,52,24);
  label("PEARLS  "+M.got+" / "+M.need,W/2-88,48,16);
  label(Math.round(M.x/M.len*100)+"%",W/2+110,48,17,GOLD);
  bar(W/2-150,58,300,7,M.x/M.len,CYAN);
  button(SWIM_BTN.up,"▲",CYAN,.85);
  button(SWIM_BTN.down,"▼",CYAN,.85);
  hint("↑ ↓ SWIM   ·   WATCH THE CURRENTS");
 }
};

function drawPearl(x,y,h){
  const b=Math.sin(t*0.05+h)*3, yy=y+b, r=15;
  glow(x,yy,r*2.4,["#bff6ff","#ffd9f2","#e6dcff"][h%3],.4);
  ctx.save();
  const g=ctx.createRadialGradient(x-r*0.38,yy-r*0.44,1,x,yy,r);
  g.addColorStop(0,"#ffffff"); g.addColorStop(.35,["#eafaff","#fff0fb","#f4efff"][h%3]);
  g.addColorStop(.72,["#9fe4ff","#ffb8e4","#c9b8ff"][h%3]);
  g.addColorStop(1,["#4aa8d8","#d87ab0","#8a6fd8"][h%3]);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,yy,r,0,7); ctx.fill();
  ctx.globalAlpha=.9; circ(x-r*0.34,yy-r*0.4,r*0.26,"#ffffff");
  ctx.globalAlpha=.45; ctx.strokeStyle="#ffffff"; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.arc(x,yy,r*0.84,Math.PI*0.25,Math.PI*0.8); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.4+Math.sin(t*0.1+h)*0.3;
  star(x+r*0.9,yy-r*0.9,3.6,"#ffffff"); ctx.restore();
}

/* ================= WORLD 7 — AURORA SKIES (flight) ================= */
const FLYD=0.9, RINGR=520;
function fproj(wx,wy,wz,cx,cy,cz){
  const d=wz-cz; const s=FLYD/d;
  return {x:W/2+s*(wx-cx)*W/2, y:H*0.5-s*(wy-cy)*H/2, s:s, d:d};
}
/* ---- Aurora Skies props: everything Nova loves, floating in the way ---- */
function flyProp(kind,c){
 /* drawn in a 200x200 box centred on 0,0 — caller scales it */
 ctx.lineJoin="round"; ctx.lineCap="round";
 if(kind===0){                                   /* dumpling squishy */
   const g=ctx.createRadialGradient(-30,-20,4,0,20,104);
   g.addColorStop(0,"#ffffff"); g.addColorStop(.42,c); g.addColorStop(1,"#6b2a6e");
   ctx.fillStyle=g;
   ctx.beginPath();
   ctx.moveTo(-92,-14);
   ctx.bezierCurveTo(-106,66,-52,82,0,82);
   ctx.bezierCurveTo(52,82,106,66,92,-14);
   ctx.closePath(); ctx.fill();
   for(let i=0;i<5;i++){
     const px=-72+i*36, pr=27-Math.abs(i-2)*2.5;
     const pg=ctx.createRadialGradient(px-pr*0.4,-30-pr*0.4,1,px,-24,pr*1.5);
     pg.addColorStop(0,"#ffffff"); pg.addColorStop(.6,c); pg.addColorStop(1,"#6b2a6e");
     ctx.fillStyle=pg;
     ctx.beginPath(); ctx.ellipse(px,-24,pr,pr*1.08,(i-2)*0.17,0,7); ctx.fill();
   }
   ctx.fillStyle="#3a2050";
   ctx.beginPath(); ctx.ellipse(-27,24,13,14,0,0,7); ctx.fill();
   ctx.beginPath(); ctx.ellipse(27,24,13,14,0,0,7); ctx.fill();
   ctx.fillStyle="#fff";
   ctx.beginPath(); ctx.ellipse(-31,19,5,5,0,0,7); ctx.fill();
   ctx.beginPath(); ctx.ellipse(23,19,5,5,0,0,7); ctx.fill();
   ctx.strokeStyle="#3a2050"; ctx.lineWidth=7;
   ctx.beginPath(); ctx.arc(0,31,11,0.25,Math.PI-0.25); ctx.stroke();
   ctx.save(); ctx.globalAlpha=.4; ctx.fillStyle="#ff8fc4";
   ctx.beginPath(); ctx.ellipse(-56,34,15,10,0,0,7); ctx.fill();
   ctx.beginPath(); ctx.ellipse(56,34,15,10,0,0,7); ctx.fill(); ctx.restore();
 } else if(kind===1){                            /* unicorn */
   ctx.fillStyle="#f3c0ff";                      /* mane behind */
   ctx.beginPath();
   ctx.moveTo(10,-66); ctx.quadraticCurveTo(84,-46,62,14);
   ctx.quadraticCurveTo(96,34,54,66); ctx.quadraticCurveTo(40,20,16,4);
   ctx.closePath(); ctx.fill();
   ctx.fillStyle=c; ctx.globalAlpha=.55;
   ctx.beginPath(); ctx.moveTo(18,-50); ctx.quadraticCurveTo(70,-32,52,12);
   ctx.quadraticCurveTo(44,-8,20,-16); ctx.closePath(); ctx.fill();
   ctx.globalAlpha=1;
   const hg=ctx.createLinearGradient(-70,-40,40,70);
   hg.addColorStop(0,"#ffffff"); hg.addColorStop(1,"#e4d4f7");
   ctx.fillStyle=hg;                             /* head + muzzle */
   ctx.beginPath();
   ctx.moveTo(-6,-64); ctx.quadraticCurveTo(34,-54,32,-6);
   ctx.quadraticCurveTo(26,46,-26,70); ctx.quadraticCurveTo(-78,84,-82,44);
   ctx.quadraticCurveTo(-84,10,-44,-22); ctx.quadraticCurveTo(-30,-50,-6,-64);
   ctx.closePath(); ctx.fill();
   ctx.fillStyle="#ffffff";                      /* ear */
   ctx.beginPath(); ctx.moveTo(14,-54); ctx.lineTo(40,-78); ctx.lineTo(34,-40);
   ctx.closePath(); ctx.fill();
   const gg=ctx.createLinearGradient(-30,-130,10,-56);  /* horn */
   gg.addColorStop(0,"#fff3cf"); gg.addColorStop(1,GOLD);
   ctx.fillStyle=gg;
   ctx.beginPath(); ctx.moveTo(-14,-128); ctx.lineTo(4,-56); ctx.lineTo(-34,-52);
   ctx.closePath(); ctx.fill();
   ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=5;
   ctx.beginPath(); ctx.moveTo(-26,-70); ctx.lineTo(-6,-76);
   ctx.moveTo(-22,-92); ctx.lineTo(-8,-96); ctx.stroke();
   ctx.strokeStyle="#4a2a63"; ctx.lineWidth=7;   /* happy eye */
   ctx.beginPath(); ctx.arc(-26,-6,13,Math.PI*1.1,Math.PI*1.95); ctx.stroke();
   ctx.fillStyle="#d9a7e8";                      /* nostril */
   ctx.beginPath(); ctx.ellipse(-62,44,7,5,-0.3,0,7); ctx.fill();
   ctx.save(); ctx.globalAlpha=.35; ctx.fillStyle="#ff8fc4";
   ctx.beginPath(); ctx.ellipse(-40,26,16,11,0,0,7); ctx.fill(); ctx.restore();
 } else if(kind===2){                            /* star balloon */
   const g=ctx.createRadialGradient(-30,-30,4,0,0,100);
   g.addColorStop(0,"#ffffff"); g.addColorStop(.5,GOLD); g.addColorStop(1,"#d1700f");
   ctx.fillStyle=g;
   ctx.beginPath();
   for(let i=0;i<10;i++){
     const a=-Math.PI/2+i*Math.PI/5, r=(i%2?38:98);
     i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);
   }
   ctx.closePath(); ctx.fill();
   ctx.save(); ctx.globalAlpha=.55; ctx.fillStyle="#fff";
   ctx.beginPath(); ctx.ellipse(-30,-34,17,11,-0.5,0,7); ctx.fill(); ctx.restore();
   ctx.strokeStyle="#3a2050"; ctx.lineWidth=6;
   ctx.beginPath(); ctx.arc(0,16,13,0.3,Math.PI-0.3); ctx.stroke();
   ctx.fillStyle="#3a2050";
   ctx.beginPath(); ctx.ellipse(-22,-2,8,9,0,0,7); ctx.fill();
   ctx.beginPath(); ctx.ellipse(22,-2,8,9,0,0,7); ctx.fill();
 } else {                                        /* cupcake */
   ctx.fillStyle="#ffd38f";                      /* wrapper */
   ctx.beginPath();
   ctx.moveTo(-72,6); ctx.lineTo(72,6); ctx.lineTo(50,92); ctx.lineTo(-50,92);
   ctx.closePath(); ctx.fill();
   ctx.save(); ctx.globalAlpha=.35; ctx.strokeStyle="#b9731b"; ctx.lineWidth=6;
   for(let i=-1;i<2;i++){ctx.beginPath();ctx.moveTo(i*34,8);ctx.lineTo(i*24,90);ctx.stroke()}
   ctx.restore();
   const fg=ctx.createLinearGradient(-60,-80,60,20);
   fg.addColorStop(0,"#ffffff"); fg.addColorStop(.45,c); fg.addColorStop(1,"#8a2a74");
   ctx.fillStyle=fg;                             /* frosting swirl */
   ctx.beginPath();
   ctx.moveTo(-74,8);
   ctx.quadraticCurveTo(-78,-34,-30,-36);
   ctx.quadraticCurveTo(-44,-76,4,-70);
   ctx.quadraticCurveTo(20,-104,46,-72);
   ctx.quadraticCurveTo(86,-62,74,-14);
   ctx.quadraticCurveTo(80,6,40,8);
   ctx.closePath(); ctx.fill();
   ctx.fillStyle=MAG;                            /* cherry */
   ctx.beginPath(); ctx.ellipse(16,-92,16,16,0,0,7); ctx.fill();
   ctx.save(); ctx.globalAlpha=.6; ctx.fillStyle="#fff";
   ctx.beginPath(); ctx.ellipse(11,-97,5,4,0,0,7); ctx.fill(); ctx.restore();
   ctx.strokeStyle="#3a2050"; ctx.lineWidth=6;   /* face on the wrapper */
   ctx.beginPath(); ctx.arc(0,48,12,0.3,Math.PI-0.3); ctx.stroke();
   ctx.fillStyle="#3a2050";
   ctx.beginPath(); ctx.ellipse(-24,36,8,9,0,0,7); ctx.fill();
   ctx.beginPath(); ctx.ellipse(24,36,8,9,0,0,7); ctx.fill();
 }
}

const FLY_BADGE=[400,800,1300,1900,2600,3400,4300];
function flyBest(v){
  try{
    if(v===undefined)return parseInt(localStorage.getItem("novaFlyBest")||"0",10)||0;
    localStorage.setItem("novaFlyBest",String(v));
  }catch(e){}
  return v||0;
}
const MODE_fly={
 init:function(){
  const s=stage;
  M.z=0; M.x=0; M.y=0; M.vx=0; M.vy=0;
  M.dist=0; M.best=flyBest();
  M.vmin=44; M.vmax=196;                  /* starts slow, builds the further you get */
  M.v=M.vmin;
  M.lives=2; M.inv=0; M.shake=0; M.done=false; M.touch=null;
  M.rocks=[]; M.nextZ=13000; M.id=0;
  let seed=(Date.now()%100000)+67;
  M.rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  M.stars=[];
  for(let i=0;i<70;i++)M.stars.push({x:(M.rnd()*2-1)*4200,y:(M.rnd()*2-1)*2600,z:M.rnd()*90000});
 },
 /* keep the sky ahead stocked with crystals to dodge */
 stock:function(){
  const rnd=M.rnd, p=Math.min(1,M.dist/3000);
  if(M.rocks.length>120)M.rocks=M.rocks.filter(function(r){return r.z>M.z-2000});
  while(M.nextZ < M.z+34000){
    const n=1+(p>0.55?Math.floor(rnd()*2):0)+(p>0.85?1:0);
    const lane=[-1,0,1]; 
    for(let k=lane.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));const tmp=lane[k];lane[k]=lane[j];lane[j]=tmp}
    for(let i=0;i<n;i++){
      M.rocks.push({z:M.nextZ+(rnd()-0.5)*520,
        x:lane[i]*(700+rnd()*460)+(rnd()-0.5)*220,
        y:(rnd()*2-1)*760,
        r:250+rnd()*170, sp:rnd()*7, hit:false, k:Math.floor(rnd()*4),
        c:[MAG,"#ff8fd4",VIOLET,"#8ad8ff"][Math.floor(rnd()*4)]});
    }
    /* seconds of warning between crystals — roomy early, tighter later */
    M.nextZ += M.v*(160-p*86)+rnd()*900;
  }
 },
 tap:function(p,ph,id){
  if(ph==="up"){M.touch=null;return}
  M.touch={x:p.x,y:p.y};
 },
 update:function(){
  if(M.done)return;
  let ax=0,ay=0;
  if(keys.ArrowLeft||keys.KeyA)ax-=1;
  if(keys.ArrowRight||keys.KeyD)ax+=1;
  if(keys.ArrowUp||keys.KeyW)ay+=1;
  if(keys.ArrowDown||keys.KeyS)ay-=1;
  if(M.touch){ax+=(M.touch.x-W/2)/(W/2)*1.2; ay-=(M.touch.y-H/2)/(H/2)*1.2}
  M.vx=Math.max(-20,Math.min(20,M.vx+ax*1.8)); M.vy=Math.max(-20,Math.min(20,M.vy+ay*1.8));
  M.vx*=0.93; M.vy*=0.93;
  M.x+=M.vx*1.7; M.y+=M.vy*1.7;
  M.x=Math.max(-1700,Math.min(1700,M.x)); M.y=Math.max(-1050,Math.min(1050,M.y));

  const p=Math.min(1,M.dist/3000);
  M.v=M.vmin+(M.vmax-M.vmin)*p*p;       /* slow for a good while, then it really moves */
  M.z+=M.v; M.dist=M.z/46;
  if(M.inv>0)M.inv--;
  if(M.shake>0)M.shake--;
  this.stock();

  for(let i=0;i<M.rocks.length;i++){
    const r=M.rocks[i];
    if(r.hit||r.z>M.z||r.z<M.z-900)continue;
    r.hit=true;
    if(M.inv>0)continue;
    if(Math.hypot(M.x-r.x,M.y-r.y) < r.r+210){
      M.lives--; M.inv=96; M.shake=26; M.z-=700;
      burst(W/2,H*0.5,34,[r.c,"#fff",MAG]); ring(W/2,H*0.5,MAG,10);
      if(M.lives<=0){this.endRun()}
      else say("CAREFUL!   1 LEFT");
    }
  }
  for(let i=0;i<7;i++){
    if(!M.badge&&M.dist>=FLY_BADGE[i]&&prog[6][i]<3){prog[6][i]=3; save(); say("NEW BADGE!")}
  }
 },
 endRun:function(){
  M.done=true;
  const d=Math.round(M.dist);
  for(let i=0;i<7;i++) if(d>=FLY_BADGE[i])prog[6][i]=3;
  save();
  const rec=d>M.best;
  if(rec)flyBest(d);
  finishStage(d>=FLY_BADGE[0], d>=1900?3:(d>=800?2:(d>=400?1:0)),
    d+" m"+(rec?"   ·   NEW BEST!":"   ·   best "+Math.max(d,M.best)+" m"));
 },
 draw:function(){
  ctx.save();
  if(M.shake>0)ctx.translate((Math.random()-.5)*M.shake,(Math.random()-.5)*M.shake);
  drawBG("aurora",M.z*0.02);
  M.stars.forEach(function(s){
    let dz=s.z-M.z; if(dz<60){s.z=M.z+70000+Math.random()*20000; dz=s.z-M.z}
    if(dz>60000)return;
    const p=fproj(s.x,s.y,s.z,M.x*0.3,M.y*0.3,M.z);
    if(p.x<0||p.x>W||p.y<0||p.y>H)return;
    ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(.9,p.s*900));
    circ(p.x,p.y,Math.max(0.6,p.s*700),"#fff6ff"); ctx.restore();
  });
  /* crystals, far to near */
  const list=M.rocks.filter(function(r){return r.z>M.z-300&&r.z-M.z<30000})
                    .sort(function(a,b){return b.z-a.z});
  list.forEach(function(r){
    const p=fproj(r.x,r.y,r.z,M.x,M.y,M.z);
    if(p.d<120)return;
    const rw=p.s*r.r*W/2, rh=p.s*r.r*H/2;
    if(rw<1.2||rw>3000)return;
    const sp=Math.sin(t*0.013+r.sp)*0.13, bob=Math.sin(t*0.02+r.sp)*rh*0.05;
    ctx.save(); ctx.translate(p.x,p.y+bob); ctx.rotate(sp);
    glow(0,0,Math.min(rw,rh)*1.45,r.c,.3);
    ctx.scale(rw/100,rh/100);
    flyProp(r.k,r.c);
    ctx.restore();
  });
  /* glider */
  const gy=H*0.5, gx=W/2;
  ctx.save();
  ctx.globalAlpha=(M.inv>0&&t%8<4)?.35:1;
  ctx.translate(gx,gy); ctx.rotate(Math.max(-0.5,Math.min(0.5,-M.vx*0.016)));
  const c=CHARS[who];
  ctx.fillStyle=lg(-70,0,70,0,c.s1,c.s2);
  ctx.beginPath(); ctx.moveTo(-74,6); ctx.quadraticCurveTo(-30,-18,0,-8);
  ctx.quadraticCurveTo(30,-18,74,6); ctx.quadraticCurveTo(30,14,0,10);
  ctx.quadraticCurveTo(-30,14,-74,6); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha=.35; ctx.fillStyle="#fff";
  rr(-58,-2,40,7,3); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0,-18); ctx.scale(0.72,0.72);
  drawChar(c,0,34,0.84,1,false,0,1,0); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.4; ctx.strokeStyle=c.tok; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(gx-6,gy+12);
  ctx.quadraticCurveTo(gx-M.vx*2.4,gy+54,gx-M.vx*5,gy+96); ctx.stroke(); ctx.restore();
  fxDraw();
  ctx.restore();

  panel(W/2-190,16,380,56,24);
  label(Math.round(M.dist)+" m",W/2+14,48,24);
  label("BEST  "+Math.max(M.best,Math.round(M.dist))+" m",W/2+2,68,11,"#cbb6ff");
  for(let i=0;i<2;i++){
    const hx=W/2-150+i*32, hy=46, on=i<M.lives;
    ctx.save(); ctx.globalAlpha=on?1:.22;
    ctx.fillStyle=on?MAG:"#ffffff";
    ctx.beginPath();
    ctx.moveTo(hx,hy+8); ctx.bezierCurveTo(hx-13,hy-2,hx-7,hy-12,hx,hy-5);
    ctx.bezierCurveTo(hx+7,hy-12,hx+13,hy-2,hx,hy+8);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  hint("ARROWS STEER   ·   DODGE EVERYTHING   ·   GO FAR");
 }
};
