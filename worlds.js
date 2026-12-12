/* ===========================================================
   NOVA'S UNIVERSE — seven worlds, seven different games
   =========================================================== */
"use strict";

const WORLDS=[
 {name:"SQUISH VILLAGE",   type:"platform",kind:"JUMP",   theme:"village", tint:["#ff6fb5","#5c0f3e"]},
 {name:"GLITTER GRAND PRIX",type:"race",   kind:"RACE",   theme:"speedway",tint:["#ff9a4f","#53210b"]},
 {name:"RAINBOW PASTURE",  type:"contest", kind:"CONTEST",theme:"pasture", tint:["#5fd2ff","#0b4356"]},
 {name:"THE DREAM ARCADE", type:"brain",   kind:"BRAIN",  theme:"mall",    tint:["#ff8fd4","#5a1340"]},
 {name:"WHISPER WOODS",    type:"quest",   kind:"QUEST",  theme:"woods",   tint:["#5fe8b0","#0d4a38"]},
 {name:"RUNWAY REEF",      type:"swim",    kind:"SWIM",   theme:"reef",    tint:["#49d8ff","#06354f"]},
 {name:"AURORA SKIES",     type:"fly",     kind:"ENDLESS",theme:"aurora",  tint:["#c9a7ff","#2a1060"]}
];

let scene="title", world=0, stage=0, who=0, fade=1, msg="", msgT=0;
let M={};                                   /* current mode state */
let result={won:false,stars:0,line:""};
const prog=[];
for(let i=0;i<7;i++){prog.push([0,0,0,0,0,0,0])}
try{const sv=localStorage.getItem("novaProg");
  if(sv){const p=JSON.parse(sv); if(p&&p.length===7)for(let i=0;i<7;i++)for(let j=0;j<7;j++)prog[i][j]=p[i][j]|0}
}catch(e){}
function save(){try{localStorage.setItem("novaProg",JSON.stringify(prog))}catch(e){}}
function say(s){msg=s;msgT=140}
function totalStars(){let n=0;prog.forEach(function(r){r.forEach(function(v){n+=v})});return n}

/* ================= shared backdrops ================= */
function drawBG(theme,sx){
  sx=sx||0;
  const g=ctx.createLinearGradient(0,0,0,H);
  if(theme==="village"){g.addColorStop(0,"#9f85ff");g.addColorStop(.26,"#c68fe8");
    g.addColorStop(.52,"#f29cd0");g.addColorStop(.76,"#ffb8c4");g.addColorStop(1,"#ffe0b0")}
  else if(theme==="speedway"){g.addColorStop(0,"#5b3bc4");g.addColorStop(.3,"#a74fc0");
    g.addColorStop(.6,"#ff7a8a");g.addColorStop(.85,"#ffab5e");g.addColorStop(1,"#ffe3a8")}
  else if(theme==="pasture"){g.addColorStop(0,"#7ec8ff");g.addColorStop(.3,"#b7b6ff");
    g.addColorStop(.6,"#ebb0f0");g.addColorStop(.82,"#ffc9dd");g.addColorStop(1,"#fff0cc")}
  else if(theme==="mall"){g.addColorStop(0,"#ffd0ec");g.addColorStop(.45,"#f0a8e0");
    g.addColorStop(1,"#b06bd8")}
  else if(theme==="garden"){g.addColorStop(0,"#122a52");g.addColorStop(.45,"#2d4a86");
    g.addColorStop(1,"#6a4ea8")}
  else if(theme==="night"){g.addColorStop(0,"#0d0727");g.addColorStop(.5,"#241555");
    g.addColorStop(1,"#55267a")}
  else if(theme==="woods"){g.addColorStop(0,"#0f2a24");g.addColorStop(.45,"#1d4a3a");
    g.addColorStop(1,"#3c7a58")}
  else if(theme==="reef"){g.addColorStop(0,"#0a3f66");g.addColorStop(.4,"#0f6a96");
    g.addColorStop(.8,"#2aa6b8");g.addColorStop(1,"#6fe0d0")}
  else if(theme==="aurora"){g.addColorStop(0,"#0a0630");g.addColorStop(.4,"#241a64");
    g.addColorStop(1,"#5a2a86")}
  else {g.addColorStop(0,"#1a0a30");g.addColorStop(.6,"#3d1560");g.addColorStop(1,"#6b2168")}
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);

  if(theme==="village"||theme==="speedway"||theme==="pasture"){
    const sunX=W*0.72-((sx*0.02)%W);
    glow(sunX,theme==="speedway"?352:366,270,"rgba(255,238,190,.95)",.5);
    ctx.save();ctx.globalAlpha=.95;circ(sunX,theme==="speedway"?352:366,46,"#fff3cf");ctx.restore();
  }
  if(theme==="village"){
    for(let i=0;i<22;i++){
      const px=((i*261-sx*0.2)%(W+400)+W+400)%(W+400)-200;
      const r=52+(i%4)*26, base=430;
      ctx.save(); ctx.globalAlpha=.9;
      const gg=ctx.createLinearGradient(px-r,base-r*1.6,px+r*0.5,base);
      gg.addColorStop(0,i%2?"#ffd6ef":"#d8ddff"); gg.addColorStop(.5,i%2?"#f09ad0":"#a7a2ea");
      gg.addColorStop(1,i%2?"#9c4f9e":"#6356ab");
      ctx.fillStyle=gg; ctx.beginPath(); ctx.moveTo(px-r,base);
      ctx.quadraticCurveTo(px-r,base-r*1.7,px,base-r*1.7);
      ctx.quadraticCurveTo(px+r,base-r*1.7,px+r,base); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=.5;
      for(let k=0;k<3;k++){ctx.fillStyle=i%2?"#fff0c4":"#dff6ff";
        rr(px-10+((k%2)*20),base-40-k*30,10,9,3);ctx.fill()}
      ctx.restore();
    }
  }
  if(theme==="pasture"){
    ctx.save(); ctx.globalAlpha=.17; ctx.lineWidth=15;
    const rx=W*0.58-sx*0.05;
    ["#ff5aa8","#ffa15c","#ffe066","#5fe8b0","#5fd2ff","#a06bff"].forEach(function(cc,i){
      ctx.strokeStyle=cc;ctx.beginPath();ctx.arc(rx,520,320-i*15,Math.PI,0);ctx.stroke()});
    ctx.restore();
    for(let i=0;i<20;i++){
      const px=((i*233-sx*0.14)%(W+400)+W+400)%(W+400)-200, cy=180+(i%5)*44, cr=46+(i%3)*18;
      ctx.save(); ctx.globalAlpha=i%2?.7:.4; ctx.fillStyle=i%2?"#ffffff":"#f3e8ff";
      [[-1.1,.62],[-0.4,.95],[0.45,.8],[1.15,.56]].forEach(function(p){
        ctx.beginPath();ctx.ellipse(px+p[0]*cr,cy+(1-p[1])*14,cr*p[1],cr*p[1]*0.62,0,0,7);ctx.fill()});
      ctx.restore();
    }
  }
  if(theme==="speedway"){
    for(let i=0;i<16;i++){
      const px=((i*281-sx*0.12)%(W+400)+W+400)%(W+400)-200;
      const hh=90+(i%4)*46, base=416;
      ctx.save(); ctx.globalAlpha=.55; ctx.fillStyle="#6b2a86";
      rr(px-58,base-hh,116,hh,10); ctx.fill();
      ctx.globalAlpha=.6; ctx.fillStyle="#ffd9a8";
      for(let k=0;k<4;k++) rr(px-44+k*25,base-hh+14,16,hh-30,5),ctx.fill();
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha=.3;
    ctx.fillStyle=lg(0,370,0,440,"rgba(255,180,160,0)","rgba(255,170,150,.9)");
    ctx.fillRect(0,360,W,110); ctx.restore();
  }
  if(theme==="mall"){
    for(let i=0;i<10;i++){
      const px=70+i*104-((sx*0.1)%104);
      ctx.save(); ctx.globalAlpha=.4;
      ctx.fillStyle=lg(px-20,0,px+20,0,"#ffd9f2","#c87ad0");
      rr(px-20,60,40,420,12); ctx.fill();
      ctx.globalAlpha=.6; circ(px,52,13,"#fff6d8"); ctx.restore();
      glow(px,52,46,"rgba(255,240,200,.9)",.3);
    }
    ctx.save(); ctx.globalAlpha=.3; ctx.fillStyle="#fff";
    for(let i=0;i<5;i++) rr(40,110+i*78,W-80,8,4),ctx.fill();
    ctx.restore();
  }
  if(theme==="garden"){
    glow(W*0.78,110,170,"rgba(255,250,220,.95)",.55);
    ctx.save();ctx.globalAlpha=.95;circ(W*0.78,110,52,"#fdf6d8");ctx.restore();
    for(let i=0;i<34;i++){
      const px=((i*191-sx*0.2)%(W+200)+W+200)%(W+200)-100, hh=70+(i%5)*44;
      ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle="#2f6b57"; ctx.lineWidth=4;
      ctx.beginPath(); ctx.moveTo(px,520);
      ctx.quadraticCurveTo(px+Math.sin(i)*20,520-hh*0.6,px+Math.sin(i*2)*12,520-hh);
      ctx.stroke(); ctx.restore();
      const fc=[MAG,CYAN,GOLD,MINT][i%4];
      glow(px+Math.sin(i*2)*12,520-hh,22,fc,.4+0.25*Math.abs(Math.sin(t*0.04+i)));
      circ(px+Math.sin(i*2)*12,520-hh,5.5,fc);
    }
  }
  if(theme==="woods"){
    for(let i=0;i<16;i++){
      const px=((i*191-sx*0.18)%(W+300)+W+300)%(W+300)-150, hh=120+(i%5)*70;
      ctx.save(); ctx.globalAlpha=.5; ctx.fillStyle=i%2?"#2d6b4e":"#24573f";
      ctx.beginPath(); ctx.moveTo(px-hh*0.26,H); ctx.lineTo(px,H-hh);
      ctx.lineTo(px+hh*0.26,H); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.save();
    for(let i=0;i<30;i++){ctx.globalAlpha=.25+0.4*Math.abs(Math.sin(t*0.03+i));
      circ(((i*227-sx*0.3)%W+W)%W,80+(i*53)%340,2.2,"#cff0b4")}
    ctx.restore();
  }
  if(theme==="reef"){
    ctx.save(); ctx.globalCompositeOperation="lighter";
    for(let i=0;i<7;i++){ctx.globalAlpha=.05;
      ctx.fillStyle="#bdf4ff"; ctx.beginPath();
      const bx=((i*241-sx*0.1)%(W+300)+W+300)%(W+300)-150;
      ctx.moveTo(bx,-20); ctx.lineTo(bx-70,H+20); ctx.lineTo(bx+40,H+20);
      ctx.closePath(); ctx.fill()}
    ctx.restore();
    ctx.save();
    for(let i=0;i<26;i++){ctx.globalAlpha=.3;
      circ(((i*173-sx*0.5)%(W+60)+W+60)%(W+60)-30,
           ((i*97 - t*0.6)%H+H)%H, 2+(i%4),"rgba(220,250,255,.9)")}
    ctx.restore();
  }
  if(theme==="aurora"){
    ctx.save(); ctx.globalCompositeOperation="lighter";
    for(let i=0;i<5;i++){
      ctx.globalAlpha=.10+0.04*Math.sin(t*0.02+i);
      const g2=ctx.createLinearGradient(0,60+i*30,0,320+i*30);
      g2.addColorStop(0,"rgba(120,255,210,0)");
      g2.addColorStop(.5,[MINT,CYAN,VIOLET,MAG,GOLD][i]);
      g2.addColorStop(1,"rgba(120,255,210,0)");
      ctx.fillStyle=g2; ctx.beginPath();
      ctx.moveTo(0,80+i*34);
      for(let px=0;px<=W;px+=24)
        ctx.lineTo(px,80+i*34+Math.sin(px*0.006+t*0.012+i)*44);
      ctx.lineTo(W,300+i*34);
      for(let px=W;px>=0;px-=24)
        ctx.lineTo(px,300+i*34+Math.sin(px*0.006+t*0.012+i)*44);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  if(theme==="night"||theme==="stage"||theme==="aurora"){
    ctx.save();
    for(let i=0;i<90;i++){
      const px=((i*173-sx*0.05)%W+W)%W, py=(i*71)%H;
      ctx.globalAlpha=.25+0.5*Math.abs(Math.sin(t*0.02+i));
      circ(px,py,i%7?0.9:1.9,"#fff6ff");
    }
    ctx.restore();
  }
  if(theme==="night"){
    const cx=W/2, cy=300;
    ctx.save(); ctx.globalAlpha=.3;
    ctx.strokeStyle="#c9a7ff"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx,cy,190,Math.PI,0); ctx.stroke();
    for(let i=0;i<8;i++){const a=Math.PI+i*Math.PI/7;
      ctx.beginPath(); ctx.moveTo(cx,cy-20);
      ctx.lineTo(cx+Math.cos(a)*190,cy+Math.sin(a)*190); ctx.stroke()}
    ctx.restore();
    glow(cx,cy-40,160,"rgba(190,150,255,.6)",.3);
  }
  if(theme==="stage"){
    ctx.save();
    for(let i=0;i<5;i++){
      const a=-1.5+i*0.32, sxx=140+i*170;
      ctx.globalCompositeOperation="lighter"; ctx.globalAlpha=.07+0.03*Math.sin(t*0.03+i);
      ctx.fillStyle=CHARS[i].tok; ctx.beginPath();
      ctx.moveTo(sxx,-20); ctx.lineTo(sxx-110,H+20); ctx.lineTo(sxx+110,H+20);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.save(); ctx.fillStyle=lg(0,0,0,120,"#6b1240","rgba(107,18,64,0)");
    ctx.fillRect(0,0,W,120); ctx.restore();
  }
  /* unified grade */
  ctx.save();
  const v=ctx.createRadialGradient(W*0.46,H*0.44,H*0.3,W*0.5,H*0.5,H*1.0);
  v.addColorStop(0,"rgba(0,0,0,0)"); v.addColorStop(1,"rgba(40,16,70,.36)");
  ctx.fillStyle=v; ctx.fillRect(0,0,W,H); ctx.restore();
}

/* ================= WORLD 1 — JUMP ================= */
const PSTAGES=[
 /* ground segments [x,w,topY]; gates teach one power each */
 {g:[[0,760,460],[880,520,460],[1500,620,460]],jel:[[420,150,384],[1010,150,384]],
  sq:[[330,384],[640,300],[960,330],[1300,384],[1900,330]],goal:2050,gate:null},
 {g:[[0,700,460],[1000,520,460],[1660,640,460]],jel:[[300,150,380]],
  sq:[[260,380],[820,300],[1180,330],[1500,300],[2050,340]],goal:2200,gate:"lumi",
  sign:[[840,360,"lumi"],[1560,360,"lumi"]]},
 {g:[[0,640,460],[640,420,460],[640,420,300],[1060,560,460],[1760,600,460]],
  jel:[[1200,150,380]],
  sq:[[300,380],[760,428],[1300,330],[1560,384],[2150,330]],goal:2280,gate:"mochi",
  sign:[[660,344,"mochi"]]},
 {g:[[0,660,460],[660,420,300],[1080,560,460],[1740,620,460]],jel:[[1250,150,380]],
  sq:[[320,380],[840,250],[1320,330],[1620,384],[2150,320]],goal:2300,gate:"posie",
  sign:[[676,244,"posie"]]},
 {g:[[0,700,460],[700,520,460],[700,320,260],[1300,560,460],[1980,600,460]],
  frag:[[760,62,400],[822,62,400],[884,62,400]],jel:[[1450,150,380]],
  sq:[[330,380],[1000,392],[1420,330],[1700,384],[2380,330]],goal:2520,gate:"zuzu",
  sign:[[760,322,"zuzu"]]},
 {g:[[0,720,460],[1070,520,460],[1930,620,460]],jel:[[380,150,380],[1200,150,380]],
  sq:[[330,380],[880,360],[1320,330],[1620,384],[2350,330]],goal:2500,gate:"taffy",
  sign:[[760,392,"taffy"],[1640,392,"taffy"]]},
 {g:[[0,660,460],[880,480,460],[1360,420,460],[1360,420,300],[1780,420,460],
     [2680,620,460]],jel:[[1000,150,380]],
  hid:[[2280,130,420],[2450,130,372],[2620,130,420]],dark:[2200,2700],
  sq:[[320,380],[960,300],[1480,428],[1900,330],[2450,324]],goal:3180,gate:"sable",
  sign:[[760,392,"lumi"],[1420,344,"mochi"],[2240,392,"sable"]]}
];
const PLAT_BTN={left:{x:66,y:456,r:40},right:{x:162,y:456,r:40},
                jump:{x:894,y:452,r:46},power:{x:792,y:470,r:36}};
const MODE_platform={
 init:function(){
  const d=PSTAGES[stage];
  M.solid=d.g.map(function(s){return{x:s[0],w:s[1],y:s[2],h:600-s[2]}});
  M.jel=(d.jel||[]).map(function(s){return{x:s[0],w:s[1],y:s[2],h:26}});
  M.frag=(d.frag||[]).map(function(s){return{x:s[0],w:s[1],y:s[2],h:60,alive:true}});
  M.hid=(d.hid||[]).map(function(s){return{x:s[0],w:s[1],y:s[2],h:26}});
  M.dark=d.dark?{x0:d.dark[0],x1:d.dark[1]}:{x0:1e9,x1:1e9};
  M.sq=(d.sq||[]).map(function(s,i){return{x:s[0],y:s[1],got:false,hue:i}});
  M.sign=(d.sign||[]).map(function(s){return{x:s[0],y:s[1],id:s[2]}});
  M.goal=d.goal; M.width=d.goal+280; M.got=0;
  M.br=[]; M.st=[]; M.lightT=0; M.trail=[];
  M.P={x:120,y:380,vx:0,vy:0,w:40,h:58,face:1,ground:false,squish:false,
       jumps:0,dash:0,cool:0,walk:0,sqz:0,air:0,safe:{x:120,y:380}};
  M.cam=0; M.touch={l:false,r:false}; M.held={};
 },
 solids:function(){
  const a=M.solid.slice();
  M.frag.forEach(function(b){if(b.alive)a.push(b)});
  M.jel.forEach(function(b){a.push(b)});
  M.br.forEach(function(b){a.push(b)}); M.st.forEach(function(b){a.push(b)});
  if(M.lightT>0)M.hid.forEach(function(b){a.push(b)});
  return a;
 },
 power:function(){
  const P=M.P,id=CHARS[who].id;
  if(P.cool>0)return;
  if(id==="lumi"){const bx=P.x+P.face*46,by=P.y+P.h-4;
    for(let i=0;i<3;i++)M.br.push({x:bx+P.face*i*118-59,w:118,y:by,h:20,life:460,born:t});
    P.cool=70;ring(P.x,P.y+26,"#f0dcff")}
  else if(id==="mochi"){P.squish=!P.squish;P.cool=14;burst(P.x,P.y+P.h,8,["#fff"])}
  else if(id==="posie"){const bx=P.x+P.face*52,by=P.y+P.h-10;
    for(let i=0;i<3;i++)M.st.push({x:bx+P.face*i*62-34,w:68,y:by-i*52,h:18,life:560,born:t});
    P.cool=80;ring(P.x,P.y+26,"#b47cff")}
  else if(id==="zuzu"){ring(P.x,P.y+P.h/2,CYAN,8);
    M.frag.forEach(function(b){if(b.alive&&Math.hypot(b.x+b.w/2-P.x,b.y+b.h/2-(P.y+P.h/2))<190){
      b.alive=false;burst(b.x+b.w/2,b.y+b.h/2,20,[CYAN,"#fff"])}});P.cool=60}
  else if(id==="taffy"){P.dash=32;P.cool=70}
  else if(id==="sable"){M.lightT=400;P.cool=90;ring(P.x,P.y+26,"#c3a8ff")}
  else {P.vy=-13.4;P.cool=40;burst(P.x,P.y+P.h,8,["#fff"])}
 },
 jump:function(){
  const P=M.P,id=CHARS[who].id;
  if(P.squish){P.squish=false;P.vy=-15.6;P.ground=false;burst(P.x,P.y+P.h,8,["#fff"]);return}
  if(P.ground){P.vy=-13.4;P.ground=false;P.jumps=1;P.sqz=-0.2;burst(P.x,P.y+P.h,7,["#fff"])}
  else if(id==="nova"&&P.jumps<2){P.vy=-11.8;P.jumps=2;ring(P.x,P.y+32,CHARS[0].tok)}
 },
 press:function(code){
  if(code==="ArrowUp"||code==="KeyW")this.jump();
  if(code==="Space")this.jump();
  if(code==="KeyE"||code==="ShiftLeft")this.power();
  const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(n>=0)swapTo(n);
 },
 tap:function(p,ph,id){
  if(ph==="up"){const k=M.held[id];
    if(k==="l")M.touch.l=false; if(k==="r")M.touch.r=false; delete M.held[id]; return}
  if(tokenTap(p))return;
  if(inCircle(p,PLAT_BTN.left)){M.touch.l=true;M.held[id]="l";return}
  if(inCircle(p,PLAT_BTN.right)){M.touch.r=true;M.held[id]="r";return}
  if(inCircle(p,PLAT_BTN.jump)){this.jump();M.held[id]="j";return}
  if(inCircle(p,PLAT_BTN.power)){this.power();M.held[id]="p";return}
 },
 update:function(){
  const P=M.P, id=CHARS[who].id, self=this;
  if(P.cool>0)P.cool--; if(M.lightT>0)M.lightT--;
  M.br=M.br.filter(function(b){return t-b.born<b.life});
  M.st=M.st.filter(function(b){return t-b.born<b.life});
  M.trail.forEach(function(q){q.life--}); M.trail=M.trail.filter(function(q){return q.life>0});
  P.sqz+=(0-P.sqz)*0.16;
  P.h=P.squish?30:58;
  const spd=id==="taffy"?4.3:3.7;
  let mv=0;
  if(keys.ArrowLeft||keys.KeyA||M.touch.l)mv-=1;
  if(keys.ArrowRight||keys.KeyD||M.touch.r)mv+=1;
  if((keys.ArrowDown||keys.KeyS)&&id==="mochi")P.squish=true;
  if(P.dash>0){P.dash--;P.vx=P.face*12.4;
    if(t%2===0){spark(P.x,P.y+36,"#ffbe7a");M.trail.push({x:P.x,y:P.y+P.h,f:P.face,life:16})}}
  else {P.vx+=(mv*spd-P.vx)*0.3; if(mv)P.face=mv}
  P.vy=Math.min(P.vy+(P.dash>0?0.18:0.62),14);
  const wasAir=!P.ground;
  P.x+=P.vx;
  this.solids().forEach(function(b){
    if(P.x+P.w/2>b.x&&P.x-P.w/2<b.x+b.w&&P.y+P.h>b.y&&P.y<b.y+b.h){
      if(P.vx>0)P.x=b.x-P.w/2-0.01; else if(P.vx<0)P.x=b.x+b.w+P.w/2+0.01;
      P.vx=0; if(P.dash>0)P.dash=0}});
  P.ground=false; P.y+=P.vy;
  this.solids().forEach(function(b){
    if(P.x+P.w/2>b.x&&P.x-P.w/2<b.x+b.w&&P.y+P.h>b.y&&P.y<b.y+b.h){
      if(P.vy>0){P.y=b.y-P.h;P.ground=true;P.jumps=0;
        if(M.jel.indexOf(b)>=0&&P.vy>5){P.vy=-Math.min(P.vy*0.88,13.8);b.sq=14;P.ground=false}
        else {if(wasAir&&P.vy>7){P.sqz=0.28;burst(P.x,P.y+P.h,7,["#fff"])} P.vy=0}
        if(P.ground){P.safe.x=P.x;P.safe.y=P.y-4}}
      else if(P.vy<0){P.y=b.y+b.h;P.vy=0.6}}});
  M.jel.forEach(function(b){if(b.sq)b.sq*=0.87});
  P.air=P.ground?0:Math.min(1,P.air+0.1); if(P.ground)P.air*=0.7;
  P.walk+=P.ground?Math.abs(P.vx)*0.2:0.05;
  P.x=Math.max(P.w/2,Math.min(P.x,M.width-P.w/2));
  if(P.y>H+120){burst(P.safe.x,P.safe.y,26,["#ff8fc4",GOLD]);
    P.x=P.safe.x;P.y=P.safe.y-40;P.vx=P.vy=0;P.dash=0}
  M.sq.forEach(function(s){if(s.got)return;
    if(Math.abs(s.x-P.x)<38&&Math.abs(s.y-(P.y+P.h/2))<46){s.got=true;M.got++;
      ring(s.x,s.y,GOLD);burst(s.x,s.y,24,[MAG,VIOLET,GOLD,MINT]);
      say("SQUISHY  "+M.got+" / "+M.sq.length)}});
  if(P.x>M.goal) finishStage(true, 1+(M.got>=3?1:0)+(M.got===M.sq.length?1:0),
      M.got+" / "+M.sq.length+" squishies");
  M.cam+=(Math.max(0,Math.min(P.x-W*0.38,M.width-W))-M.cam)*0.12;
 },
 draw:function(){
  const P=M.P, self=this;
  drawBG("village",M.cam);
  ctx.save();
  ctx.fillStyle=lg(0,190,0,H,"rgba(92,40,122,0)","rgba(92,40,122,.34)");
  ctx.fillRect(0,190,W,H-190); ctx.restore();
  ctx.save(); ctx.translate(-M.cam,0);
  M.sign.forEach(function(s){
    const c=CHARS[CI[s.id]], b=Math.sin(t*0.05+s.x)*4;
    glow(s.x,s.y+b,46,c.tok,.4);
    ctx.save(); ctx.globalAlpha=.9; circ(s.x,s.y+b,22,"rgba(64,30,100,.78)");
    ctx.strokeStyle=c.tok; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.arc(s.x,s.y+b,22,0,7); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(s.x,s.y+b,21,0,7); ctx.clip();
    drawChar(c,s.x,s.y+b+34,0.52,1,false,0,0,0); ctx.restore();
  });
  M.solid.forEach(platDraw);
  M.frag.forEach(function(b){if(!b.alive)return;
    ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,"#2bd3e8","#0d4f6e");
    rr(b.x,b.y,b.w,b.h,8); ctx.fill();
    glow(b.x+b.w/2,b.y+b.h/2,52,"rgba(73,232,255,.5)",.3)});
  M.jel.forEach(function(b){const sq=b.sq||0;
    ctx.save(); ctx.globalAlpha=.92;
    ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,"#ff9ed2","#c22d7e");
    rr(b.x-sq*0.5,b.y+sq*0.5,b.w+sq,Math.max(9,b.h-sq),12); ctx.fill();
    ctx.globalAlpha=.6; ctx.fillStyle="#fff"; rr(b.x+7,b.y+4,b.w*0.34,4,2); ctx.fill();
    ctx.restore(); glow(b.x+b.w/2,b.y+8,58,"rgba(255,80,170,.6)",.32)});
  M.br.forEach(function(b){
    const age=(t-b.born)/b.life, f=age>0.82?(1-age)/0.18:1;
    const g=ctx.createLinearGradient(b.x,0,b.x+b.w,0);
    ["#ff3f96","#ff9a4f","#ffe066","#5fe8b0","#49e8ff","#a06bff"]
      .forEach(function(cc,i,a){g.addColorStop(i/(a.length-1),cc)});
    ctx.save(); ctx.globalAlpha=.97*f; ctx.fillStyle=g; rr(b.x,b.y,b.w,b.h,9); ctx.fill();
    ctx.restore(); glow(b.x+b.w/2,b.y+8,78,"rgba(255,140,220,.6)",.34*f)});
  M.st.forEach(function(b){
    const age=(t-b.born)/b.life, f=age>0.86?(1-age)/0.14:1;
    ctx.save(); ctx.globalAlpha=.95*f;
    ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,"#c79bff","#5a2ea8"); rr(b.x,b.y,b.w,b.h,7); ctx.fill();
    ctx.setLineDash([7,5]); ctx.strokeStyle=GOLD; ctx.lineWidth=2;
    rr(b.x,b.y,b.w,b.h,7); ctx.stroke(); ctx.restore()});
  M.hid.forEach(function(b){const on=M.lightT>0;
    ctx.save(); ctx.globalAlpha=on?.96:.1;
    ctx.fillStyle=on?lg(b.x,b.y,b.x,b.y+b.h,"#fff0c0",GOLD):"#6d5ab8";
    rr(b.x,b.y,b.w,b.h,9); ctx.fill(); ctx.restore();
    if(on)glow(b.x+b.w/2,b.y,76,"rgba(255,220,140,.8)",.45)});
  M.sq.forEach(function(s){if(!s.got)drawSq(s,s.x,s.y)});
  /* goal */
  glow(M.goal+40,400,130,"rgba(255,200,92,.9)",.5);
  ctx.save(); ctx.fillStyle=lg(M.goal,330,M.goal,460,GOLD,"#c98c22");
  rr(M.goal+32,330,12,132,6); ctx.fill();
  ctx.fillStyle=MAG; ctx.beginPath(); ctx.moveTo(M.goal+44,334);
  ctx.lineTo(M.goal+112,356); ctx.lineTo(M.goal+44,378); ctx.closePath(); ctx.fill();
  ctx.restore();
  for(let i=0;i<7;i++){ctx.save();ctx.globalAlpha=.5+Math.sin(t*0.07+i)*0.4;
    star(M.goal+10+i*18,300-Math.sin(t*0.05+i)*12,7,CHARS[i].tok);ctx.restore()}
  M.trail.forEach(function(q){ctx.save();ctx.globalAlpha=q.life/26;
    drawChar(CHARS[who],q.x,q.y,1,q.f,false,P.walk,1,0);ctx.restore()});
  glow(P.x,P.y+30,58,CHARS[who].tok,.28);
  petFollow(P.x,P.y+P.h,P.face,0.85);
  drawChar(CHARS[who],P.x,P.y+P.h,1,P.face,P.squish,P.walk,P.air,P.sqz);
  fxDraw();
  if(P.x>M.dark.x0-780){
    ctx.save(); ctx.globalAlpha=M.lightT>0?.34:.86; ctx.fillStyle="#07021a";
    ctx.fillRect(M.dark.x0,-300,M.dark.x1-M.dark.x0,H+560);
    if(M.lightT>0){const g=ctx.createRadialGradient(P.x,P.y+24,10,P.x,P.y+24,280);
      g.addColorStop(0,"rgba(255,228,160,.9)"); g.addColorStop(1,"rgba(255,228,160,0)");
      ctx.globalAlpha=1; ctx.globalCompositeOperation="lighter";
      ctx.fillStyle=g; ctx.fillRect(P.x-300,P.y-280,600,600)}
    ctx.restore();
  }
  ctx.restore();
  /* hud */
  hudSquish(M.got,M.sq.length);
  tokenWheel();
  button(PLAT_BTN.left,"◀",VIOLET,M.touch.l?1:.7);
  button(PLAT_BTN.right,"▶",VIOLET,M.touch.r?1:.7);
  button(PLAT_BTN.jump,"JUMP",MAG);
  button(PLAT_BTN.power,"POWER",P.cool>0?"#6a5a84":CHARS[who].tok,P.cool>0?.45:1);
  bar(W/2-150,112,300,9,P.x/M.goal,GOLD);
  hint("SPACE OR UP  JUMP   ·   E  POWER   ·   Q  POWER 2   ·   1-7 SWAP");
 }
};
function platDraw(b){
  ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,"#9348bd","#3f1c68");
  rr(b.x,b.y,b.w,b.h,10); ctx.fill();
  ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle="#ffd4f2"; ctx.lineWidth=1.8;
  rr(b.x+2,b.y+2,b.w-4,b.h-4,9); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha=.22; ctx.fillStyle="#ffe4fb";
  for(let i=40;i<b.w-20;i+=74) ctx.fillRect(b.x+i,b.y+20,2,b.h-34);
  ctx.restore();
  glow(b.x+b.w/2,b.y+3,Math.min(420,b.w*0.7),"rgba(255,80,170,.8)",.5);
  ctx.fillStyle=lg(b.x,b.y,b.x,b.y+12,"#ffd3ec",MAG);
  rr(b.x,b.y,b.w,11,5); ctx.fill();
  ctx.save(); ctx.globalAlpha=.95; ctx.fillStyle="#fff2fa";
  rr(b.x+3,b.y+1.5,b.w-6,2.6,1.3); ctx.fill();
  ctx.globalAlpha=.35; ctx.fillStyle="#2e1150"; rr(b.x,b.y+11,b.w,3,1.5); ctx.fill();
  ctx.restore();
}

/* ================= WORLD 2 — KART RACE (2 laps, items, arrows only) ================= */
const SEG=200, ROADW=2000, DRAW=180, CAMD=0.86, CAMH=1050;
const RACE_BTN={left:{x:78,y:452,r:44},right:{x:190,y:452,r:44},
                hop:{x:884,y:444,r:42},item:{x:760,y:474,r:38}};
const ITEMS=["star","shell","shield","storm"];
const ITEMNAME={star:"STAR DASH",shell:"GLITTER SHELL",shield:"BUBBLE SHIELD",storm:"SPARKLE STORM"};
function mkTrack(st){
  const S=[]; let y=0;
  let seed=st*1237+9; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  function add(n,curve,dy){
    for(let i=0;i<n;i++){const y1=y; y+=dy/n;
      S.push({i:S.length,curve:curve,y1:y1,y2:y,sp:[]})}
  }
  add(60,0,0);
  const pieces=17+st*2;
  for(let k=0;k<pieces;k++){
    const r=rnd();
    if(r<0.34) add(26+Math.floor(rnd()*30),0,(rnd()-0.5)*1100);
    else add(28+Math.floor(rnd()*26),(rnd()<0.5?-1:1)*(1.6+rnd()*(1.9+st*0.22)),(rnd()-0.5)*800);
  }
  add(70,0,0);
  /* ease the hills back to zero so the loop joins cleanly */
  const last=S[S.length-1].y2;
  for(let i=0;i<S.length;i++){const f=i/(S.length-1); S[i].y1-=last*f; S[i].y2-=last*((i+1)/(S.length-1))}
  /* items + scenery — sparse, like a real kart track */
  for(let i=70;i<S.length-60;i++){
    const r=rnd();
    if(r<0.030) S[i].sp.push({k:"box",x:(rnd()*1.3-0.65)});
    else if(r<0.030+0.030) S[i].sp.push({k:"pad",x:(rnd()*1.3-0.65)});
    else if(r<0.030+0.030+0.030+st*0.004) S[i].sp.push({k:"cone",x:(rnd()*1.5-0.75)});
    const sr=rnd();
    if(sr<0.24){
      const side=(rnd()<0.5?-1:1);
      S[i].sp.push({k:(rnd()<0.6?"tree":(rnd()<0.6?"shroom":"flag")),
                    x:side*(1.3+rnd()*1.5),h:rnd()});
    }
  }
  return S;
}
const MODE_race={
 init:function(){
  M.S=mkTrack(stage);
  M.len=M.S.length*SEG; M.laps=2; M.total=M.len*M.laps;
  M.pos=0; M.px=0; M.v=0;
  M.maxV=92+stage*4;
  M.hop=0; M.drift=0; M.driftDir=0; M.boost=0; M.off=0; M.bumpT=0;
  M.item=null; M.roll=0; M.shield=0; M.inv=0; M.shells=[];
  M.rivals=[];
  for(let i=0;i<3;i++)M.rivals.push({z:420+i*420,x:(i-1)*0.5,
    v:M.maxV*(0.86+i*0.03),c:CHARS[(i+2)%7],ph:i*2,slow:0,spin:0});
  M.place=4; M.done=false; M.touch={l:false,r:false,d:false}; M.held={};
 },
 segAt:function(z){return M.S[Math.floor((z%M.len)/SEG)%M.S.length]},
 press:function(code){
  if(code==="ArrowUp"||code==="KeyW")this.doHop();
  if(code==="Space"||code==="KeyE")this.useItem();
 },
 doHop:function(){ if(M.hop<=0&&M.off<=0){M.hop=26;burst(W/2,452,8,["#fff"])} },
 useItem:function(){
  if(!M.item||M.roll>0)return;
  const k=M.item; M.item=null;
  if(k==="star"){M.boost=Math.max(M.boost,170);M.inv=190;
    ring(W/2,450,GOLD,9);burst(W/2,450,30,[GOLD,"#fff",MAG]);say("STAR DASH!")}
  else if(k==="shell"){M.shells.push({z:M.pos+260,x:M.px,v:M.maxV*1.9});
    burst(W/2,440,14,[MAG,"#fff"]);say("SHELL AWAY!")}
  else if(k==="shield"){M.shield=520;ring(W/2,452,CYAN,8);say("SHIELD UP!")}
  else if(k==="storm"){M.rivals.forEach(function(r){r.slow=140;r.spin=34});
    burst(W/2,300,36,[CYAN,"#fff",VIOLET]);say("SPARKLE STORM!")}
 },
 tap:function(p,ph,id){
  if(ph==="up"){const k=M.held[id];
    if(k==="l")M.touch.l=false; if(k==="r")M.touch.r=false; if(k==="d")M.touch.d=false;
    delete M.held[id]; return}
  if(inCircle(p,RACE_BTN.left)){M.touch.l=true;M.held[id]="l";return}
  if(inCircle(p,RACE_BTN.right)){M.touch.r=true;M.held[id]="r";return}
  if(inCircle(p,RACE_BTN.hop)){this.doHop();M.held[id]="h";return}
  if(inCircle(p,RACE_BTN.item)){this.useItem();M.held[id]="i";return}
  if(p.y>380&&p.x<W/2){M.touch.d=true;M.held[id]="d";return}
 },
 update:function(){
  if(M.done)return;
  const L=keys.ArrowLeft||keys.KeyA||M.touch.l;
  const R=keys.ArrowRight||keys.KeyD||M.touch.r;
  const D=keys.ArrowDown||keys.KeyS||M.touch.d;
  const top=M.maxV*(M.boost>0?1.44:1)*(M.off>0?0.56:1);
  M.v+=(M.v<top?(M.boost>0?2.6:1.1):-2.4);
  if(D&&M.boost<=0)M.v-=1.1;
  M.v=Math.max(22,Math.min(M.v,top));
  if(M.boost>0){M.boost--; if(t%2===0)spark(W/2+(Math.random()-.5)*62,468,GOLD)}
  if(M.inv>0){M.inv--; if(t%3===0)spark(W/2+(Math.random()-.5)*70,452,[GOLD,MAG,CYAN][t%3])}
  if(M.shield>0)M.shield--;
  if(M.roll>0){M.roll--; if(M.roll===0){M.item=ITEMS[Math.floor(Math.random()*ITEMS.length)];
    ring(W/2,118,GOLD,6);say("GOT  "+ITEMNAME[M.item])}}
  const sp=M.v/M.maxV;
  const steer=0.0208*sp;
  if(L)M.px-=steer; if(R)M.px+=steer;
  if(D&&(L||R)&&M.v>M.maxV*0.45){
    if(!M.driftDir)M.driftDir=L?-1:1;
    M.drift=Math.min(100,M.drift+1.15);
    M.px+=M.driftDir*0.0028;
    if(t%3===0)spark(W/2+M.driftDir*36,470,M.drift>60?GOLD:CYAN);
  } else if(M.drift>0){
    if(M.drift>34){M.boost=Math.max(M.boost,Math.floor(M.drift*0.85));
      ring(W/2,452,GOLD,8);burst(W/2,458,22,[GOLD,"#fff",CYAN]);say("DRIFT BOOST!")}
    M.drift=0; M.driftDir=0;
  }
  const cur=this.segAt(M.pos).curve;
  M.px-=cur*sp*0.0016;
  M.px=Math.max(-2.4,Math.min(2.4,M.px));
  M.off=Math.abs(M.px)>1.06?6:Math.max(0,M.off-1);
  if(M.off>0&&t%4===0)spark(W/2+M.px*50,480,"#bfe8c8");
  if(M.hop>0)M.hop--;
  M.pos+=M.v;
  /* pickups on the segment we are in */
  const sg=this.segAt(M.pos);
  const self=this;
  sg.sp.forEach(function(s){
    if(s.cool>t)return;
    if(Math.abs(M.px-s.x)>0.40)return;
    if(s.k==="box"){s.cool=t+700;if(!M.item&&M.roll<=0){M.roll=42;
      ring(W/2,452,GOLD,7);burst(W/2,452,18,[GOLD,MAG,CYAN])}}
    else if(s.k==="pad"){s.cool=t+300;M.boost=Math.max(M.boost,86);
      ring(W/2,452,CYAN,8);burst(W/2,456,20,[CYAN,"#fff"]);say("BOOST!")}
    else if(s.k==="cone"&&M.hop<=0&&M.inv<=0){
      if(M.shield>0){M.shield=0;s.cool=t+400;burst(W/2,452,18,[CYAN,"#fff"]);say("SHIELD SAVED YOU!")}
      else {s.cool=t+400;M.v*=0.55;M.bumpT=16;
        burst(W/2,458,14,["#ffb36a","#fff"]);say("OOF!")}}
  });
  if(M.bumpT>0)M.bumpT--;
  /* shells */
  M.shells.forEach(function(sh){
    sh.z+=sh.v;
    M.rivals.forEach(function(r){
      if(sh.dead)return;
      if(Math.abs(r.z-sh.z)<160&&Math.abs(r.x-sh.x)<0.55){
        sh.dead=true;r.slow=150;r.spin=40;say("DIRECT HIT!")}
    });
    if(sh.z>M.pos+DRAW*SEG)sh.dead=true;
  });
  M.shells=M.shells.filter(function(s){return !s.dead});
  /* rivals */
  M.rivals.forEach(function(r){
    const rs=M.S[Math.floor((r.z%M.len)/SEG)%M.S.length];
    r.x-=rs.curve*0.00046;
    r.x+=Math.sin(t*0.012+r.ph)*0.0035;
    r.x=Math.max(-0.92,Math.min(0.92,r.x));
    if(r.slow>0){r.slow--; r.z+=r.v*0.42} else r.z+=r.v;
    if(r.spin>0)r.spin--;
  });
  let place=1; M.rivals.forEach(function(r){if(r.z>M.pos)place++});
  M.place=place;
  if(M.pos>=M.total&&!M.done){M.done=true;
    finishStage(place<=3,place===1?3:(place===2?2:1),
      place===1?"1ST PLACE!":(["","1ST","2ND","3RD","4TH"][place]+" PLACE"))}
 },
 draw:function(){
  const S=M.S, len=S.length;
  drawBG("speedway",M.pos*0.010+M.px*110);
  skyClouds(M.pos*0.02);
  const posM=M.pos%M.len;
  const base=Math.floor(posM/SEG), pct=(posM%SEG)/SEG;
  const bs=S[base%len];
  const camY=CAMH+(bs.y1+(bs.y2-bs.y1)*pct);
  let x=0, dx=-(bs.curve*pct), maxy=H;
  const seen=[];
  for(let n=0;n<DRAW;n++){
    const gi=base+n, s=S[gi%len];
    const p1=proj(s.y1, gi*SEG,     M.px*ROADW-x,      camY, posM);
    const p2=proj(s.y2,(gi+1)*SEG,  M.px*ROADW-x-dx,   camY, posM);
    x+=dx; dx+=s.curve;
    s._p1=p1; s._p2=p2; s._n=n; s._gi=gi;
    if(p1.cz<=CAMD||p2.y>=maxy)continue;
    seen.push(s);
    const alt=(Math.floor(gi/3)%2)===0;
    /* grass */
    ctx.fillStyle=alt?"#86d6a4":"#7bcb99";
    ctx.fillRect(0,p2.y,W,p1.y-p2.y+1);
    /* verge */
    quad(p1.x,p1.y,p1.w*1.3,p2.x,p2.y,p2.w*1.3, alt?"#6fbc8c":"#67b384");
    /* rumble */
    quad(p1.x,p1.y,p1.w*1.14,p2.x,p2.y,p2.w*1.14, alt?"#ff5aa8":"#fff4fa");
    /* road */
    quad(p1.x,p1.y,p1.w,p2.x,p2.y,p2.w, alt?"#8d7bbb":"#9684c4");
    if(!alt&&p1.w>12){
      quad(p1.x,p1.y,p1.w*0.014,p2.x,p2.y,p2.w*0.014,"rgba(255,252,255,.85)");
      quad(p1.x-p1.w*0.36,p1.y,p1.w*0.012,p2.x-p2.w*0.36,p2.y,p2.w*0.012,"rgba(255,252,255,.45)");
      quad(p1.x+p1.w*0.36,p1.y,p1.w*0.012,p2.x+p2.w*0.36,p2.y,p2.w*0.012,"rgba(255,252,255,.45)");
    }
    maxy=p2.y;
  }
  /* start / finish arch */
  const fin=S[0];
  if(fin._p1&&fin._gi!==undefined&&fin._gi-base<DRAW&&fin._gi>=base){
    const p=fin._p1;
    if(p.w>6&&p.w<900){
      ctx.save();
      const aw=p.w*1.26, ah=p.w*1.0;
      ctx.fillStyle="#b06bd8"; rr(p.x-aw-10,p.y-ah,18,ah,5); ctx.fill();
      rr(p.x+aw-8,p.y-ah,18,ah,5); ctx.fill();
      ctx.fillStyle=lg(0,p.y-ah,0,p.y-ah+p.w*0.26,"#ffd98f","#e08a2a");
      rr(p.x-aw-14,p.y-ah,aw*2+28,p.w*0.26,8); ctx.fill();
      for(let c2=0;c2<12;c2++){ctx.fillStyle=(c2%2)?"#fff":"#2a1340";
        ctx.fillRect(p.x-aw+c2*(aw*2/12),p.y-ah+p.w*0.07,aw*2/12,p.w*0.12)}
      glow(p.x,p.y-ah,p.w*0.9,"rgba(255,220,120,.8)",.45);
      ctx.restore();
    }
  }
  /* sprites + rivals + shells, far to near */
  const items=[];
  for(let k=seen.length-1;k>=0;k--){
    const s=seen[k];
    s.sp.forEach(function(o){ items.push({s:s,o:o,z:s._gi*SEG}) });
  }
  function placeOnRoad(zAbs){
    let dz=(zAbs-posM); dz=((dz%M.len)+M.len)%M.len;
    if(dz>DRAW*SEG)return null;
    const gi=base+Math.floor(dz/SEG);
    const s=S[gi%len];
    return (s&&s._p1&&s._gi===gi)?s:null;
  }
  M.rivals.forEach(function(r){
    const s=placeOnRoad(r.z); if(s)items.push({s:s,r:r,z:s._gi*SEG});
  });
  M.shells.forEach(function(sh){
    const s=placeOnRoad(sh.z); if(s)items.push({s:s,sh:sh,z:s._gi*SEG});
  });
  items.sort(function(a,b){return b.z-a.z});
  items.forEach(function(it){
    const p=it.s._p1; if(!p||p.w<2||p.cz<=CAMD*1.3)return;
    const q=Math.min(p.w,230), qs=Math.min(p.w,165);
    if(it.r){
      const ox=p.x+it.r.x*p.w;
      drawKart3D(it.r.c,ox,p.y,Math.min(116,q*0.33),it.r.spin?Math.sin(t*0.6)*0.5:0,false);
      if(it.r.spin){ctx.save();ctx.globalAlpha=.8;
        for(let k=0;k<3;k++)star(ox+Math.cos(t*0.3+k*2)*q*0.2,p.y-q*0.34,q*0.05,GOLD);
        ctx.restore()}
      return;
    }
    if(it.sh){
      const ox=p.x+it.sh.x*p.w;
      glow(ox,p.y-q*0.1,q*0.22,MAG,.6);
      ctx.save(); ctx.fillStyle=lg(ox-q*0.1,p.y-q*0.2,ox+q*0.1,p.y,"#ffd3ec",MAG);
      ctx.beginPath(); ctx.arc(ox,p.y-q*0.1,q*0.1,0,7); ctx.fill();
      ctx.fillStyle="#fff"; star(ox,p.y-q*0.1,q*0.05,"#fff"); ctx.restore();
      return;
    }
    const o=it.o, ox=p.x+o.x*p.w;
    if(o.cool>t&&(o.k==="box"||o.k==="pad"||o.k==="cone"))return;
    if(o.k==="box"){
      const sz=q*0.17, yy=p.y-sz-Math.abs(Math.sin(t*0.05))*q*0.05;
      glow(ox,yy,sz*2.6,GOLD,.5);
      ctx.save(); ctx.translate(ox,yy); ctx.rotate(t*0.03);
      const g=ctx.createLinearGradient(-sz,-sz,sz,sz);
      g.addColorStop(0,"#ff5aa8");g.addColorStop(.35,"#ffe066");
      g.addColorStop(.7,"#5fe8b0");g.addColorStop(1,"#5fd2ff");
      ctx.fillStyle=g; rr(-sz,-sz,sz*2,sz*2,sz*0.4); ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.9)"; star(0,0,sz*0.55,"rgba(255,255,255,.95)");
      ctx.restore();
    } else if(o.k==="pad"){
      ctx.save(); glow(ox,p.y,q*0.34,CYAN,.55);
      ctx.fillStyle=lg(ox-q*0.24,p.y,ox+q*0.24,p.y,"#8ff6ff","#1d9ab0");
      ctx.beginPath(); ctx.ellipse(ox,p.y,q*0.26,q*0.07,0,0,7); ctx.fill();
      ctx.fillStyle="#fff";
      for(let k=-1;k<2;k++){ctx.beginPath();
        ctx.moveTo(ox+k*q*0.12-q*0.04,p.y-q*0.03);
        ctx.lineTo(ox+k*q*0.12+q*0.03,p.y);
        ctx.lineTo(ox+k*q*0.12-q*0.04,p.y+q*0.03);ctx.closePath();ctx.fill()}
      ctx.restore();
    } else if(o.k==="cone"){
      const hgt=q*0.3;
      ctx.save(); shade(ox,p.y,q*0.1,0.25);
      ctx.fillStyle=lg(ox,p.y-hgt,ox,p.y,"#ffb27a","#ef7a2e");
      ctx.beginPath(); ctx.moveTo(ox-q*0.09,p.y);
      ctx.lineTo(ox,p.y-hgt); ctx.lineTo(ox+q*0.09,p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#fff6ee"; ctx.fillRect(ox-q*0.062,p.y-hgt*0.58,q*0.124,hgt*0.16);
      ctx.restore();
    } else if(o.k==="tree"){
      const hgt=qs*(0.40+o.h*0.32);
      ctx.save();
      ctx.fillStyle="#8a5a3a"; ctx.fillRect(ox-qs*0.026,p.y-hgt*0.4,qs*0.052,hgt*0.4);
      [[0,-0.66,0.34],[-0.2,-0.5,0.26],[0.2,-0.5,0.26]].forEach(function(b){
        const g2=ctx.createRadialGradient(ox+b[0]*hgt-hgt*0.1,p.y+b[1]*hgt-hgt*0.12,1,
                                          ox+b[0]*hgt,p.y+b[1]*hgt,hgt*b[2]);
        g2.addColorStop(0,"#b6f0c4"); g2.addColorStop(1,"#4fa872");
        ctx.fillStyle=g2; ctx.beginPath();
        ctx.arc(ox+b[0]*hgt,p.y+b[1]*hgt,hgt*b[2],0,7); ctx.fill()});
      ctx.restore();
    } else if(o.k==="shroom"){
      const hgt=qs*(0.30+o.h*0.26);
      ctx.save();
      ctx.fillStyle="#fff2e4"; rr(ox-qs*0.05,p.y-hgt*0.42,qs*0.1,hgt*0.42,qs*0.03); ctx.fill();
      const g2=ctx.createRadialGradient(ox-hgt*0.14,p.y-hgt*0.6,1,ox,p.y-hgt*0.48,hgt*0.46);
      g2.addColorStop(0,"#ff9ed2"); g2.addColorStop(1,"#d33b86");
      ctx.fillStyle=g2; ctx.beginPath();
      ctx.ellipse(ox,p.y-hgt*0.44,hgt*0.46,hgt*0.34,0,Math.PI,0); ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.85)";
      circ(ox-hgt*0.18,p.y-hgt*0.56,hgt*0.07,"rgba(255,255,255,.85)");
      circ(ox+hgt*0.16,p.y-hgt*0.5,hgt*0.055,"rgba(255,255,255,.85)");
      ctx.restore();
    } else {
      const hgt=qs*(0.42+o.h*0.3);
      ctx.save();
      ctx.fillStyle="#e8dcff"; ctx.fillRect(ox-qs*0.015,p.y-hgt,qs*0.03,hgt);
      const wv=Math.sin(t*0.08+o.x*4)*hgt*0.05;
      ctx.fillStyle=o.h<0.5?MAG:CYAN;
      ctx.beginPath(); ctx.moveTo(ox,p.y-hgt);
      ctx.lineTo(ox+hgt*0.4,p.y-hgt+hgt*0.1+wv);
      ctx.lineTo(ox,p.y-hgt+hgt*0.24); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  });
  /* player kart */
  const bump=M.bumpT>0?(Math.random()-.5)*7:0;
  const hopY=M.hop>0?-Math.sin((26-M.hop)/26*Math.PI)*32:0;
  const lean=(keys.ArrowLeft||M.touch.l?-0.12:0)+(keys.ArrowRight||M.touch.r?0.12:0)+M.driftDir*0.16;
  if(M.boost>0)glow(W/2,480+hopY,120,GOLD,.55);
  if(M.inv>0){ctx.save();ctx.globalAlpha=.5;
    glow(W/2,470+hopY,110,[GOLD,MAG,CYAN][Math.floor(t/4)%3],.8);ctx.restore()}
  drawKart3D(CHARS[who],W/2+bump,480+hopY,76,lean,M.boost>0,M.driftDir);
  if(M.shield>0){ctx.save();ctx.globalAlpha=.3+0.18*Math.sin(t*0.12);
    const g=ctx.createRadialGradient(W/2,452,10,W/2,452,86);
    g.addColorStop(0,"rgba(120,240,255,0)");g.addColorStop(.7,"rgba(120,240,255,.5)");
    g.addColorStop(1,"rgba(120,240,255,0)");
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(W/2,452,86,0,7);ctx.fill();ctx.restore()}
  fxDraw();
  /* hud */
  panel(W/2-200,16,400,52,24);
  const lap=Math.min(M.laps,Math.floor(M.pos/M.len)+1);
  label("LAP  "+lap+" / "+M.laps,W/2-106,48,18);
  label(["","1ST","2ND","3RD","4TH"][M.place],W/2+102,48,21,M.place===1?GOLD:"#fff");
  bar(W/2-160,58,320,7,M.pos/M.total,GOLD);
  M.rivals.forEach(function(r){const q=Math.max(0,Math.min(1,r.z/M.total));
    ctx.save(); circ(W/2-160+q*320,61.5,4.2,r.c.tok); ctx.restore()});
  ctx.save(); circ(W/2-160+Math.min(1,M.pos/M.total)*320,61.5,5.4,"#fff"); ctx.restore();
  /* item slot */
  ctx.save();
  const ix=W/2, iy=112;
  circ(ix,iy,32,M.item?"rgba(40,18,72,.78)":"rgba(92,58,140,.42)");
  ctx.strokeStyle=M.item?GOLD:"rgba(255,255,255,.45)"; ctx.lineWidth=M.item?4:2;
  ctx.beginPath(); ctx.arc(ix,iy,32,0,7); ctx.stroke(); ctx.restore();
  if(!M.item&&M.roll<=0) label("ITEM",ix,iy+5,12,"rgba(255,255,255,.55)");
  if(M.roll>0) drawItemIcon(ITEMS[Math.floor(t/3)%ITEMS.length],ix,iy,22);
  else if(M.item){glow(ix,iy,56,GOLD,.45); drawItemIcon(M.item,ix,iy,22)}
  if(M.item)label("SPACE",ix,iy+50,11,"#ffd9f2");
  panel(W-176,86,156,42,20);
  label("SPEED",W-160,112,12,"#ffd9f2","left");
  bar(W-104,100,72,13,M.v/(M.maxV*1.44),M.boost>0?GOLD:MAG);
  if(M.drift>0){panel(24,86,160,42,20);
    label("DRIFT",38,112,12,"#ffd9f2","left");
    bar(92,100,76,13,M.drift/100,M.drift>60?GOLD:CYAN)}
  if(M.off>0)label("OFF TRACK!",W/2,164,20,"#ffb36a");
  button(RACE_BTN.left,"◀",VIOLET,M.touch.l?1:.75);
  button(RACE_BTN.right,"▶",VIOLET,M.touch.r?1:.75);
  button(RACE_BTN.hop,"HOP",CYAN,.9);
  button(RACE_BTN.item,"ITEM",M.item?GOLD:"#6a5a84",M.item?1:.4);
  hint("← → STEER  ·  ↓ DRIFT  ·  ↑ HOP  ·  SPACE USE ITEM");
 }
};
function skyClouds(sx){
  ctx.save(); ctx.globalAlpha=.5;
  for(let i=0;i<9;i++){
    const px=((i*281-sx*0.4)%(W+420)+W+420)%(W+420)-210, cy=70+(i%4)*40, cr=42+(i%3)*18;
    ctx.fillStyle="#fff6ff";
    [[-1.0,.6],[-0.35,.95],[0.4,.78],[1.05,.54]].forEach(function(b){
      ctx.beginPath(); ctx.ellipse(px+b[0]*cr,cy+(1-b[1])*12,cr*b[1],cr*b[1]*0.6,0,0,7); ctx.fill()});
  }
  ctx.restore();
}
function drawItemIcon(k,x,y,r){
  ctx.save();
  if(k==="star"){star(x,y,r,GOLD); ctx.globalAlpha=.6; star(x,y,r*0.5,"#fff6d8")}
  else if(k==="shell"){
    const g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,1,x,y,r);
    g.addColorStop(0,"#ffd3ec"); g.addColorStop(1,MAG);
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    ctx.fillStyle="#fff"; star(x,y,r*0.45,"#fff");
  } else if(k==="shield"){
    ctx.strokeStyle=CYAN; ctx.lineWidth=r*0.3;
    ctx.beginPath(); ctx.arc(x,y,r*0.78,0,7); ctx.stroke();
    ctx.globalAlpha=.4; ctx.fillStyle=CYAN;
    ctx.beginPath(); ctx.arc(x,y,r*0.66,0,7); ctx.fill();
  } else {
    ctx.fillStyle=VIOLET;
    ctx.beginPath(); ctx.moveTo(x-r*0.4,y-r); ctx.lineTo(x+r*0.5,y-r*0.1);
    ctx.lineTo(x+r*0.05,y-r*0.1); ctx.lineTo(x+r*0.45,y+r);
    ctx.lineTo(x-r*0.55,y+r*0.05); ctx.lineTo(x-r*0.05,y+r*0.05);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha=.7; ctx.fillStyle="#e8dcff";
    ctx.beginPath(); ctx.moveTo(x-r*0.3,y-r*0.8); ctx.lineTo(x+r*0.2,y-r*0.15);
    ctx.lineTo(x-r*0.15,y-r*0.15); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function proj(wy,wz,camX,camY,camZ){
  const cz=wz-camZ;
  const sc=CAMD/cz;
  return {x:W/2+sc*(-camX)*W/2, y:H/2-sc*(wy-camY)*H/2,
          w:sc*ROADW*W/2, cz:cz, sc:sc};
}
function quad(x1,y1,w1,x2,y2,w2,col){
  ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(x1-w1,y1); ctx.lineTo(x2-w2,y2); ctx.lineTo(x2+w2,y2); ctx.lineTo(x1+w1,y1);
  ctx.closePath(); ctx.fill();
}
function drawKart3D(c,x,y,size,lean,boosting,drift){
  const s=size/86;
  ctx.save(); ctx.translate(x,y); ctx.rotate(lean*0.22); ctx.scale(s,s);
  shade(0,4,40,0.3);
  if(boosting){glow(-26,2,34,GOLD,.7); glow(26,2,34,GOLD,.7)}
  if(drift){glow(drift*30,8,30,GOLD,.5)}
  ctx.fillStyle="#241536"; rr(-48,-26,23,31,8); ctx.fill(); rr(25,-26,23,31,8); ctx.fill();
  ctx.fillStyle="#f3e6ff"; rr(-44,-19,15,15,5); ctx.fill(); rr(29,-19,15,15,5); ctx.fill();
  ctx.fillStyle="#9b6bff"; circ(-36.5,-11.5,4.6,"#9b6bff"); circ(36.5,-11.5,4.6,"#9b6bff");
  const g=ctx.createLinearGradient(0,-52,0,0);
  g.addColorStop(0,c.s1); g.addColorStop(1,c.s2);
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-31,0); ctx.lineTo(-27,-34);
  ctx.quadraticCurveTo(0,-43,27,-34); ctx.lineTo(31,0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha=.32; ctx.fillStyle="#fff";
  rr(-23,-32,17,23,7); ctx.fill(); ctx.restore();
  ctx.fillStyle=c.trim; rr(-35,-51,70,9,4); ctx.fill();
  ctx.fillStyle=c.s2; rr(-27,-51,6,15,2); ctx.fill(); rr(21,-51,6,15,2); ctx.fill();
  ctx.fillStyle="#3a2358"; circ(-18,-4,5.2,"#3a2358"); circ(18,-4,5.2,"#3a2358");
  if(boosting){circ(-18,-4,3.4,GOLD); circ(18,-4,3.4,GOLD)}
  ctx.save(); ctx.translate(0,-55); ctx.scale(0.9,0.9);
  const hrx=12, hry=13;
  ctx.fillStyle=c.skinSh; ctx.beginPath(); ctx.ellipse(0,0,hrx,hry,0,0,7); ctx.fill();
  drawHair(c,0,0,hrx,hry,1);
  ctx.restore();
  ctx.restore();
}

/* ================= WORLD 4 — STYLE MATCH ================= */
const SLOTN=["HAT","TOP","SHOES"];
function drawItem(kind,col,x,y,sc){
  sc=sc||1; ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc);
  const g=lg(-20,-20,16,20,"#ffffff",col);
  ctx.fillStyle=g;
  if(kind===0){ ctx.beginPath(); ctx.ellipse(0,2,22,9,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0,-5,14,11,0,Math.PI,0); ctx.fill();
    ctx.fillStyle=GOLD; rr(-14,-3,28,4,2); ctx.fill(); }
  else if(kind===1){ ctx.beginPath();
    ctx.moveTo(-17,-14); ctx.lineTo(-7,-17); ctx.lineTo(7,-17); ctx.lineTo(17,-14);
    ctx.lineTo(21,-4); ctx.lineTo(13,-1); ctx.lineTo(13,17); ctx.lineTo(-13,17);
    ctx.lineTo(-13,-1); ctx.lineTo(-21,-4); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha=.35; ctx.fillStyle="#fff";
    rr(-10,-12,8,20,4); ctx.fill(); ctx.restore(); }
  else { rr(-20,-2,20,16,5); ctx.fill(); rr(1,-2,19,16,5); ctx.fill();
    ctx.fillStyle="#fff"; rr(-22,10,44,5,2.5); ctx.fill();
    ctx.fillStyle=GOLD; circ(-11,4,2.4,GOLD); circ(10,4,2.4,GOLD); }
  ctx.restore();
}
const PALC=["#ff5aa8","#9b6bff","#5fe8ff","#ffc95c","#5fe8b0","#ff8f5a","#ff9ed8","#b4f05a"];
const MODE_style={
 init:function(){
  const s=DIFF();
  let seed=DIFF()*379+13; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  M.want=[0,1,2].map(function(k){return{kind:k,col:Math.floor(rnd()*PALC.length)}});
  M.found=[false,false,false];
  const n=6+Math.min(6,s);
  M.tray=[];
  M.want.forEach(function(w){M.tray.push({kind:w.kind,col:w.col,gone:false})});
  while(M.tray.length<n){
    const k=Math.floor(rnd()*3), c=Math.floor(rnd()*PALC.length);
    if(M.want.some(function(w){return w.kind===k&&w.col===c}))continue;
    M.tray.push({kind:k,col:c,gone:false});
  }
  for(let i=M.tray.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));
    const tmp=M.tray[i];M.tray[i]=M.tray[j];M.tray[j]=tmp}
  M.max=(26-s*1.4)*60; M.time=M.max; M.shake=0; M.done=false; M.miss=0;
 },
 slots:function(){
  const out=[], n=M.tray.length, cols=Math.min(5,n), rows=Math.ceil(n/cols);
  const cw=116, ch=104, x0=W/2-(cols*cw)/2, y0=300-(rows-2)*12;
  for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols;
    out.push({x:x0+c*cw+8,y:y0+r*ch,w:cw-16,h:ch-14,i:i})}
  return out;
 },
 choose:function(i){
  const it=M.tray[i]; if(!it||it.gone)return;
  const k=M.want.findIndex(function(w,j){return !M.found[j]&&w.kind===it.kind&&w.col===it.col});
  if(k>=0){M.found[k]=true;it.gone=true;
    const sl=this.slots()[i];
    ring(sl.x+sl.w/2,sl.y+sl.h/2,MINT,6);
    burst(sl.x+sl.w/2,sl.y+sl.h/2,20,[MINT,GOLD,"#fff"]);
    say("MATCH!  "+M.found.filter(Boolean).length+" / 3");
    if(M.found.every(Boolean)&&!M.done){M.done=true;
      finishStage(true,1+(M.miss<=2?1:0)+(M.miss===0?1:0),
        M.miss===0?"PERFECT LOOK":(M.miss+" wrong picks"))}
  } else {M.miss++;M.shake=14;M.time-=90;
    const sl=this.slots()[i];
    burst(sl.x+sl.w/2,sl.y+sl.h/2,12,["#ff6a6a"]); say("NOT THAT ONE")}
 },
 press:function(code){
  const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7","Digit8","Digit9"].indexOf(code);
  if(n>=0&&n<M.tray.length)this.choose(n);
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  const sl=this.slots();
  for(let i=0;i<sl.length;i++) if(inRect(p,sl[i])){this.choose(i);return}
 },
 update:function(){
  if(M.done)return;
  M.time--; if(M.shake>0)M.shake--;
  if(M.time<=0){M.done=true;
    finishStage(false,0,M.found.filter(Boolean).length+" / 3 matched")}
 },
 draw:function(){
  drawBG("mall",0);
  ctx.save();
  if(M.shake>0)ctx.translate((Math.random()-.5)*M.shake,(Math.random()-.5)*M.shake);
  /* the look to match */
  panel(W/2-250,18,500,112,26);
  label("MATCH THIS LOOK",W/2,44,16,"#ffd9f2");
  M.want.forEach(function(w,i){
    const x=W/2-150+i*150;
    ctx.save(); ctx.globalAlpha=M.found[i]?1:.95;
    circ(x,88,34,M.found[i]?"rgba(95,232,176,.3)":"rgba(28,12,50,.45)");
    ctx.strokeStyle=M.found[i]?MINT:"rgba(255,255,255,.4)"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(x,88,34,0,7); ctx.stroke(); ctx.restore();
    drawItem(w.kind,PALC[w.col],x,88,0.86);
    if(M.found[i]){ctx.save();ctx.globalAlpha=.9;star(x+26,66,10,MINT);ctx.restore()}
    label(SLOTN[i],x,124,10,"#ffd9f2");
  });
  /* tray */
  const sl=this.slots();
  M.tray.forEach(function(it,i){
    const b=sl[i]; if(it.gone)return;
    ctx.save();
    ctx.fillStyle="rgba(42,16,70,.55)"; rr(b.x,b.y,b.w,b.h,18); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.35)"; ctx.lineWidth=2;
    rr(b.x,b.y,b.w,b.h,18); ctx.stroke(); ctx.restore();
    drawItem(it.kind,PALC[it.col],b.x+b.w/2,b.y+b.h/2-2,0.92);
    label(String(i+1),b.x+b.w-14,b.y+18,11,"rgba(255,255,255,.55)");
  });
  ctx.restore();
  fxDraw();
  bar(W/2-200,H-46,400,14,M.time/M.max,M.time<300?MAG:MINT);
  label("TIME",W/2,H-54,11,"#ffd9f2");
  hint("TAP AN ITEM   ·   OR PRESS ITS NUMBER");
 }
};

/* ================= WORLD 5 — RHYTHM ================= */
const LANEK=["KeyA","KeyS","KeyD","KeyF"];
const MODE_rhythm={
 init:function(){
  const s=DIFF();
  M.spd=2.2+s*0.3; M.notes=[]; M.hits=0; M.miss=0; M.combo=0; M.best=0;
  let seed=DIFF()*877+5; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  const n=16+s*6; let ty=-80;
  for(let i=0;i<n;i++){
    ty-=70+rnd()*(90-s*7);
    M.notes.push({l:Math.floor(rnd()*4),y:ty,hit:false,dead:false});
    if(s>=4&&rnd()<0.22){M.notes.push({l:Math.floor(rnd()*4),y:ty,hit:false,dead:false})}
  }
  M.total=M.notes.length; M.flash=[0,0,0,0]; M.done=false; M.tEnd=0;
 },
 lanes:function(){return [W/2-204,W/2-68,W/2+68,W/2+204]},
 hitLane:function(l){
  M.flash[l]=10;
  let best=null,bd=1e9;
  M.notes.forEach(function(n){ if(n.hit||n.dead||n.l!==l)return;
    const d=Math.abs(n.y-430); if(d<bd){bd=d;best=n}});
  if(best&&bd<34){best.hit=true;M.hits++;M.combo++;M.best=Math.max(M.best,M.combo);
    const lx=this.lanes()[l];
    ring(lx,430,bd<14?GOLD:MINT,5);
    burst(lx,430,bd<14?18:10,bd<14?[GOLD,"#fff"]:[MINT,"#fff"]);
    if(bd<14&&M.combo%5===0)say("COMBO  "+M.combo);
  } else {M.combo=0; burst(this.lanes()[l],430,6,["#ff6a6a"])}
 },
 press:function(code){
  const l=LANEK.indexOf(code);
  if(l>=0)this.hitLane(l);
  const a=["ArrowLeft","ArrowDown","ArrowUp","ArrowRight"].indexOf(code);
  if(a>=0)this.hitLane(a);
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  if(p.y<330)return;
  const lx=this.lanes();
  for(let i=0;i<4;i++) if(Math.abs(p.x-lx[i])<64){this.hitLane(i);return}
 },
 update:function(){
  if(M.done)return;
  M.notes.forEach(function(n){ if(n.hit)return; n.y+=M.spd;
    if(n.y>486&&!n.dead){n.dead=true;M.miss++;M.combo=0}});
  for(let i=0;i<4;i++) if(M.flash[i]>0)M.flash[i]--;
  const left=M.notes.filter(function(n){return !n.hit&&!n.dead});
  if(left.length===0){ M.tEnd++;
    if(M.tEnd>40&&!M.done){M.done=true;
      const acc=M.hits/M.total;
      finishStage(acc>=0.55,acc>=0.95?3:(acc>=0.8?2:(acc>=0.55?1:0)),
        Math.round(acc*100)+"%  ·  best combo "+M.best)}}
 },
 draw:function(){
  drawBG("garden",0);
  const lx=this.lanes();
  /* lanes */
  lx.forEach(function(x,i){
    ctx.save(); ctx.globalAlpha=.2+(M.flash[i]>0?0.4:0);
    ctx.fillStyle=lg(x,120,x,470,"rgba(255,255,255,0)",CHARS[(i+1)*2%7].tok);
    rr(x-58,110,116,370,16); ctx.fill(); ctx.restore();
  });
  /* hit line */
  ctx.save(); glow(W/2,430,320,"rgba(255,210,120,.6)",.35);
  ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(lx[0]-62,430); ctx.lineTo(lx[3]+62,430); ctx.stroke();
  ctx.restore();
  lx.forEach(function(x,i){
    const f=M.flash[i]>0;
    ctx.save(); ctx.globalAlpha=f?1:.6;
    circ(x,430,f?36:30,"rgba(26,12,48,.6)");
    ctx.strokeStyle=f?GOLD:"rgba(255,255,255,.6)"; ctx.lineWidth=f?5:3;
    ctx.beginPath(); ctx.arc(x,430,30,0,7); ctx.stroke(); ctx.restore();
    label(["A","S","D","F"][i],x,436,15,"rgba(255,255,255,.8)");
  });
  /* notes */
  M.notes.forEach(function(n){
    if(n.hit||n.y<-40)return;
    const x=lx[n.l];
    if(n.dead){ctx.save();ctx.globalAlpha=.18}else ctx.save();
    const c=CHARS[(n.l+1)*2%7].tok;
    glow(x,n.y,30,c,.5);
    const g=ctx.createRadialGradient(x-6,n.y-6,1,x,n.y,24);
    g.addColorStop(0,"#ffffff"); g.addColorStop(.5,c); g.addColorStop(1,"rgba(20,8,40,.9)");
    ctx.fillStyle=g; circ(x,n.y,22,g);
    ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.arc(x,n.y,22,0,7); ctx.stroke();
    ctx.restore();
  });
  /* dancer */
  drawChar(CHARS[who],92,500,0.9,1,false,t*0.12,0,Math.sin(t*0.2)*0.1);
  fxDraw();
  panel(W/2-190,16,380,52,24);
  label("HITS  "+M.hits+" / "+M.total,W/2-92,48,16);
  label("COMBO  "+M.combo,W/2+96,48,16,M.combo>4?GOLD:"#fff");
  bar(W/2-150,58,300,7,M.hits/M.total,MINT);
  hint("A S D F   ·   OR TAP THE FOUR PADS");
 }
};

/* ================= WORLD 6 — MEMORY ================= */
const MODE_memory={
 init:function(){
  const s=DIFF();
  M.n=6; M.seq=[]; M.len=3+s;
  let seed=DIFF()*499+77; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<M.len;i++)M.seq.push(Math.floor(rnd()*M.n));
  M.step=0; M.phase="show"; M.showI=0; M.showT=0; M.lives=3;
  M.lit=-1; M.done=false; M.round=1;
 },
 nodes:function(){
  const out=[], cx=W/2, cy=310, R=152;
  for(let i=0;i<M.n;i++){const a=-Math.PI/2+i*Math.PI*2/M.n;
    out.push({x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,r:40,i:i})}
  return out;
 },
 hitNode:function(i){
  if(M.phase!=="play"||M.done)return;
  M.lit=i; M.litT=12;
  const nd=this.nodes()[i];
  if(M.seq[M.step]===i){
    M.step++; ring(nd.x,nd.y,CHARS[i].tok,5);
    burst(nd.x,nd.y,12,[CHARS[i].tok,"#fff"]);
    if(M.step>=M.seq.length){M.done=true;
      finishStage(true,1+(M.lives>=2?1:0)+(M.lives===3?1:0),
        M.lives===3?"FLAWLESS":"finished with "+M.lives+" stars left")}
  } else {
    M.lives--; burst(nd.x,nd.y,16,["#ff6a6a"]); say("OOPS — WATCH AGAIN");
    if(M.lives<=0){M.done=true;finishStage(false,0,"got "+M.step+" of "+M.seq.length)}
    else {M.phase="show";M.showI=0;M.showT=0;M.step=0}
  }
 },
 press:function(code){
  const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6"].indexOf(code);
  if(n>=0)this.hitNode(n);
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  const nd=this.nodes();
  for(let i=0;i<nd.length;i++) if(inCircle(p,nd[i])){this.hitNode(i);return}
 },
 update:function(){
  if(M.done)return;
  if(M.litT>0)M.litT--; else M.lit=-1;
  if(M.phase==="show"){
    M.showT++;
    const per=Math.max(32,56-DIFF()*2);
    if(M.showT%per===0){
      const k=Math.floor(M.showT/per)-1;
      if(k>=0&&k<M.seq.length){M.lit=M.seq[k];M.litT=per-8;
        const nd=this.nodes()[M.lit]; ring(nd.x,nd.y,CHARS[M.lit].tok,4)}
      if(k>=M.seq.length){M.phase="play";M.lit=-1;say("YOUR TURN")}
    }
  }
 },
 draw:function(){
  drawBG("night",0);
  /* constellation links */
  const nd=this.nodes();
  ctx.save(); ctx.globalAlpha=.25; ctx.strokeStyle="#c9a7ff"; ctx.lineWidth=2;
  for(let i=0;i<nd.length;i++){ctx.beginPath();
    ctx.moveTo(nd[i].x,nd[i].y); ctx.lineTo(nd[(i+1)%nd.length].x,nd[(i+1)%nd.length].y);
    ctx.stroke()}
  ctx.restore();
  nd.forEach(function(n,i){
    const on=M.lit===i, c=CHARS[i].tok;
    glow(n.x,n.y,on?92:52,c,on?.8:.3);
    ctx.save();
    circ(n.x,n.y,n.r,on?"rgba(255,255,255,.22)":"rgba(26,12,48,.6)");
    ctx.strokeStyle=on?"#fff":c; ctx.lineWidth=on?5:3;
    ctx.beginPath(); ctx.arc(n.x,n.y,n.r,0,7); ctx.stroke();
    ctx.restore();
    star(n.x,n.y,on?22:16,on?"#fff":c);
    label(String(i+1),n.x,n.y+n.r+20,12,"rgba(255,255,255,.6)");
  });
  drawChar(CHARS[6],74,H-18,0.74,1,false,0,0,0);
  fxDraw();
  panel(W/2-190,16,380,52,24);
  label(M.phase==="show"?"WATCH THE STARS":"REPEAT THE ORDER",W/2-74,48,15);
  for(let i=0;i<3;i++){ctx.save();ctx.globalAlpha=i<M.lives?1:.22;
    star(W/2+86+i*28,42,11,GOLD);ctx.restore()}
  bar(W/2-150,58,300,7,M.step/M.seq.length,VIOLET);
  hint("TAP A STAR   ·   OR PRESS 1-6");
 }
};

/* ================= WORLD 7 — THE SHOW (finale) ================= */
const MODE_finale={
 init:function(){
  const s=DIFF();
  M.cues=[]; M.n=4+s;
  let seed=DIFF()*733+41; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<M.n;i++)M.cues.push(Math.floor(rnd()*7));
  M.i=0; M.win=Math.max(66,128-s*8); M.timer=M.win; M.ok=0; M.bad=0;
  M.flash=0; M.done=false; M.shine=0;
 },
 answer:function(k){
  if(M.done)return;
  if(k===M.cues[M.i]){
    M.ok++; M.flash=12; M.shine=18;
    ring(W/2,290,CHARS[k].tok,7); burst(W/2,290,26,[CHARS[k].tok,GOLD,"#fff"]);
    say(["NICE!","YES!","PERFECT!","SHINE!"][M.ok%4]);
  } else {M.bad++; burst(W/2,290,14,["#ff6a6a"]); say("WRONG ONE")}
  this.next();
 },
 next:function(){
  M.i++; M.timer=M.win;
  if(M.i>=M.cues.length&&!M.done){M.done=true;
    const acc=M.ok/M.cues.length;
    finishStage(acc>=0.6,acc>=1?3:(acc>=0.8?2:(acc>=0.6?1:0)),
      M.ok+" / "+M.cues.length+" cues hit")}
 },
 press:function(code){
  const n=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(n>=0)this.answer(n);
 },
 tap:function(p,ph){
  if(ph!=="down")return;
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++) if(inCircle(p,sp[i])){this.answer(i);return}
  const row=this.row();
  for(let i=0;i<row.length;i++) if(inCircle(p,row[i])){this.answer(i);return}
 },
 row:function(){
  const out=[],g=116,x0=W/2-3*g;
  for(let i=0;i<7;i++)out.push({x:x0+i*g,y:452,r:46,i:i});
  return out;
 },
 update:function(){
  if(M.done)return;
  if(M.flash>0)M.flash--; if(M.shine>0)M.shine--;
  M.timer--;
  if(M.timer<=0){M.bad++;burst(W/2,290,10,["#ff6a6a"]);this.next()}
 },
 draw:function(){
  drawBG("stage",0);
  const cur=M.cues[Math.min(M.i,M.cues.length-1)];
  /* stage floor */
  ctx.save(); glow(W/2,470,420,"rgba(255,200,92,.6)",.4);
  ctx.fillStyle=lg(0,452,0,H,"#6b3a12","#2a1206"); rr(-20,452,W+40,H-440,20); ctx.fill();
  ctx.fillStyle=lg(0,452,0,464,"#ffe6ae","#c98c22"); rr(-20,452,W+40,12,6); ctx.fill();
  ctx.restore();
  /* the cue */
  if(!M.done){
    const c=CHARS[cur];
    glow(W/2,286,150+M.shine*4,c.tok,.5);
    ctx.save();
    circ(W/2,286,88,"rgba(24,10,44,.6)");
    ctx.strokeStyle=c.tok; ctx.lineWidth=5;
    ctx.beginPath(); ctx.arc(W/2,286,88,0,7); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(W/2,286,85,0,7); ctx.clip();
    drawChar(c,W/2,286+128,1.5,1,false,Math.sin(t*0.08)*0.3,0,0); ctx.restore();
    drawPet(c,W/2+118,414,1.35,-1,false);
    label("CALL "+c.name.toUpperCase()+" TO THE STAGE",W/2,120,20);
    label("PRESS "+(cur+1),W/2,150,14,"#ffd9f2");
    bar(W/2-130,166,260,11,M.timer/M.win,M.timer<M.win*0.3?MAG:GOLD);
  }
  /* roster row */
  this.row().forEach(function(b,i){
    const c=CHARS[i], on=(!M.done&&i===cur&&M.flash>0);
    ctx.save(); ctx.globalAlpha=on?1:.9;
    if(on)glow(b.x,b.y,70,c.tok,.7);
    circ(b.x,b.y,b.r,"rgba(20,8,40,.7)");
    ctx.strokeStyle=on?GOLD:c.tok; ctx.lineWidth=on?5:2.6;
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r-2,0,7); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r-4,0,7); ctx.clip();
    drawChar(c,b.x,b.y+62,0.74,1,false,0,0,0); ctx.restore();
    label(String(i+1),b.x,b.y+b.r+18,12,"rgba(255,255,255,.6)");
  });
  fxDraw();
  panel(W/2-150,16,300,46,22);
  label("CUE  "+Math.min(M.i+1,M.cues.length)+" / "+M.cues.length,W/2-54,45,15);
  label(String(M.ok),W/2+82,45,17,GOLD);
  hint("PRESS THE NUMBER OF THE CHARACTER SHOWN");
 }
};

const MODES={platform:MODE_platform,race:MODE_race,contest:MODE_contest,brain:MODE_brain,
             quest:MODE_quest,swim:MODE_swim,fly:MODE_fly,
             style:MODE_style,rhythm:MODE_rhythm,memory:MODE_memory,finale:MODE_finale};

/* ================= shared HUD bits ================= */
function tokenSpots(){const o=[],g=50,x0=W/2-3*g;
  for(let i=0;i<7;i++)o.push({x:x0+i*g,y:44,r:21,i:i});return o}
const TOKC={};
function tokenCanvas(c){
  if(TOKC[c.id])return TOKC[c.id];
  const n=document.createElement("canvas"); n.width=n.height=128;
  const o=ctx; ctx=n.getContext("2d"); ctx.clearRect(0,0,128,128);
  drawChar(c,64,210,2.0,1,false,0,0,0);
  ctx=o; TOKC[c.id]=n; return n;
}
function tokenWheel(){
  tokenSpots().forEach(function(s){
    const c=CHARS[s.i], on=s.i===who;
    ctx.save();
    if(on){glow(s.x,s.y,34,c.tok,.6)} else ctx.globalAlpha=.72;
    circ(s.x,s.y,s.r+2,"rgba(60,28,96,.86)");
    ctx.save(); ctx.beginPath(); ctx.arc(s.x,s.y,s.r-1,0,7); ctx.clip();
    const gg=ctx.createLinearGradient(s.x,s.y-s.r,s.x,s.y+s.r);
    gg.addColorStop(0,c.tok); gg.addColorStop(1,"rgba(20,8,42,.9)");
    ctx.fillStyle=gg; ctx.fillRect(s.x-s.r,s.y-s.r,s.r*2,s.r*2);
    ctx.drawImage(tokenCanvas(c),22,22,84,84,s.x-21,s.y-19,42,42);
    ctx.restore();
    ctx.strokeStyle=on?GOLD:"rgba(255,255,255,.4)"; ctx.lineWidth=on?3:1.6;
    ctx.beginPath(); ctx.arc(s.x,s.y,s.r+1,0,7); ctx.stroke();
    ctx.restore();
  });
  label(CHARS[who].name.toUpperCase()+"   ·   "+CHARS[who].power+"  +  "+CHARS[who].power2,W/2,88,14);
}
function tokenTap(p){
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++) if(inCircle(p,sp[i])){swapTo(i);return true}
  return false;
}
function swapTo(i){
  if(i<0||i>6||who===i)return; who=i;
  if(M.P){M.P.squish=false;M.P.cool=0;burst(M.P.x,M.P.y+24,18,[CHARS[i].tok])}
  say(CHARS[i].name+":  "+CHARS[i].power+"  +  "+CHARS[i].power2);
}
function hudSquish(g,n){
  panel(18,18,150,46,23);
  drawSq({hue:0},50,40,0.78);
  label(g+" / "+n,82,48,21,"#fff","left");
}
const BACK_BTN={x:W-108,y:62,w:90,h:28};
function hint(s){
  ctx.save(); ctx.textAlign="right"; ctx.globalAlpha=.72;
  ctx.fillStyle="#fff"; ctx.font="700 11px ui-rounded,Avenir,sans-serif";
  ctx.shadowColor="rgba(20,8,42,.9)"; ctx.shadowBlur=6;
  ctx.fillText(WORLDS[world].name+(world===6?"  ·  ENDLESS":"  ·  STAGE "+(stage+1)),W-24,34);
  ctx.fillText(s,W-24,52); ctx.restore();
  ctx.save();
  ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=1.6;
  rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.stroke(); ctx.restore();
  label("\u2039  MAP",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
}

/* ================= shell ================= */
function startStage(w,s){
  world=w; stage=s; M={}; result={won:false,stars:0,line:""};
  MODES[WORLDS[w].type].init();
  scene="play"; fade=1;
}
function finishStage(won,stars,line){
  result={won:won,stars:won?Math.max(1,stars):0,line:line||""};
  if(won&&result.stars>prog[world][stage]){prog[world][stage]=result.stars;save()}
  scene="result"; M.endT=0;
  checkTasks();
}
function doorBox(i){
  const w=214,h=148,gx=18,gy=18;
  if(i<4){const tw=4*w+3*gx; return {x:(W-tw)/2+i*(w+gx),y:146,w:w,h:h}}
  const tw=3*w+2*gx; return {x:(W-tw)/2+(i-4)*(w+gx),y:146+h+gy,w:w,h:h};
}
/* sharp card: bevelled top-right + bottom-left corners */
function cardPath(x,y,w,h,c){
  c=c||22;
  ctx.beginPath();
  ctx.moveTo(x+10,y); ctx.lineTo(x+w-c,y); ctx.lineTo(x+w,y+c);
  ctx.lineTo(x+w,y+h-10); ctx.quadraticCurveTo(x+w,y+h,x+w-10,y+h);
  ctx.lineTo(x+c,y+h); ctx.lineTo(x,y+h-c);
  ctx.lineTo(x,y+10); ctx.quadraticCurveTo(x,y,x+10,y);
  ctx.closePath();
}
/* each world shows a slice of its own game */
function cardArt(th,x,y,w,h,tint){
  ctx.save(); cardPath(x,y,w,h); ctx.clip();
  ctx.translate(x,y);
  if(th==="village"){
    for(let i=0;i<5;i++){const cx=16+i*48, r=20+(i%3)*12;
      ctx.globalAlpha=.5; ctx.fillStyle=i%2?"#f09ad0":"#a7a2ea";
      ctx.beginPath(); ctx.moveTo(cx-r,h-34);
      ctx.quadraticCurveTo(cx-r,h-34-r*1.5,cx,h-34-r*1.5);
      ctx.quadraticCurveTo(cx+r,h-34-r*1.5,cx+r,h-34); ctx.closePath(); ctx.fill()}
    ctx.globalAlpha=1; ctx.fillStyle="#6b3fa0"; ctx.fillRect(0,h-34,w,34);
    ctx.fillStyle=MAG; ctx.fillRect(0,h-34,w,5);
  } else if(th==="speedway"){
    ctx.globalAlpha=.9; ctx.fillStyle="#86d6a4"; ctx.fillRect(0,h-66,w,66);
    ctx.fillStyle="#9684c4"; ctx.beginPath();
    ctx.moveTo(w/2-16,h-66); ctx.lineTo(w/2+16,h-66); ctx.lineTo(w,h); ctx.lineTo(0,h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle=MAG; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(w/2-16,h-66); ctx.lineTo(0,h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w/2+16,h-66); ctx.lineTo(w,h); ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.8)";
    for(let i=0;i<3;i++)ctx.fillRect(w/2-2,h-58+i*22,4,10);
  } else if(th==="pasture"){
    for(let i=0;i<3;i++){const cx=46+i*62, cy=h-74+(i%2)*22, r=20-i*3;
      ctx.globalAlpha=.95; ctx.strokeStyle="#fffaf0"; ctx.lineWidth=5;
      ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.stroke();
      ctx.strokeStyle=MAG; ctx.beginPath(); ctx.arc(cx,cy,r*0.55,0,7); ctx.stroke()}
    ctx.globalAlpha=1; ctx.fillStyle=GOLD; ctx.fillRect(14,h-46,70,4);
    ctx.beginPath(); ctx.moveTo(90,h-44); ctx.lineTo(76,h-51);
    ctx.lineTo(76,h-37); ctx.closePath(); ctx.fill();
  } else if(th==="mall"){
    const cols=[MAG,VIOLET,CYAN];
    for(let i=0;i<3;i++){
      ctx.globalAlpha=.95;
      ctx.fillStyle="rgba(28,10,50,.45)"; rr(22+i*62,h-96,50,56,14); ctx.fill();
      drawItem(i,cols[i],47+i*62,h-68,0.74);
    }
  } else if(th==="garden"){
    for(let i=0;i<4;i++){const cx=34+i*48;
      ctx.globalAlpha=.25; ctx.fillStyle="#fff"; rr(cx-16,20,32,h-50,10); ctx.fill();
      ctx.globalAlpha=1; const c=CHARS[(i+1)*2%7].tok;
      glow(cx,h-72+((i*23)%40),16,c,.5); circ(cx,h-72+((i*23)%40),11,c)}
    ctx.globalAlpha=.9; ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(10,h-34); ctx.lineTo(w-10,h-34); ctx.stroke();
  } else if(th==="night"){
    const pts=[];
    for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3;
      pts.push({x:w/2+Math.cos(a)*54,y:h/2+10+Math.sin(a)*42})}
    ctx.globalAlpha=.4; ctx.strokeStyle="#c9a7ff"; ctx.lineWidth=2;
    ctx.beginPath(); pts.forEach(function(p,i){i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});
    ctx.closePath(); ctx.stroke();
    ctx.globalAlpha=1;
    pts.forEach(function(p,i){glow(p.x,p.y,20,CHARS[i].tok,.5);star(p.x,p.y,9,CHARS[i].tok)});
  } else if(th==="woods"){
    ctx.fillStyle="#2a5a44"; ctx.fillRect(0,h-56,w,56);
    for(let r=0;r<2;r++)for(let c=0;c<7;c++){
      ctx.globalAlpha=.9; ctx.fillStyle=((r+c)%2)?"#6b9a7e":"#5c8c70";
      rr(6+c*30,h-54+r*26,26,22,4); ctx.fill()}
    ctx.globalAlpha=1;
    ctx.fillStyle="#5fc8ff"; rr(96,h-54,30,48,5); ctx.fill();
    glow(50,h-72,30,GOLD,.6); star(50,h-72,13,GOLD);
    ctx.fillStyle="#9ff0ff"; rr(160,h-52,26,44,6); ctx.fill();
  } else if(th==="reef"){
    ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle="#3fa88a"; ctx.lineWidth=6;
    ctx.lineCap="round";
    for(let i=0;i<6;i++){ctx.beginPath(); ctx.moveTo(14+i*36,h);
      ctx.quadraticCurveTo(22+i*36,h-30,16+i*36,h-54); ctx.stroke()}
    ctx.restore();
    for(let i=0;i<3;i++) drawSq({hue:i*2},40+i*62,h-74,0.62);
    ctx.save(); ctx.globalAlpha=.6; ctx.fillStyle="#ffb3e4";
    ctx.beginPath(); ctx.ellipse(168,h-96,18,14,0,Math.PI,0); ctx.fill(); ctx.restore();
  } else if(th==="aurora"){
    ctx.save(); ctx.globalCompositeOperation="lighter";
    for(let i=0;i<3;i++){ctx.globalAlpha=.22; 
      const g2=ctx.createLinearGradient(0,20+i*22,0,h-20);
      g2.addColorStop(0,"rgba(0,0,0,0)"); g2.addColorStop(.5,[MINT,CYAN,VIOLET][i]);
      g2.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=g2; ctx.beginPath(); ctx.moveTo(0,30+i*26);
      for(let px=0;px<=w;px+=14)ctx.lineTo(px,30+i*26+Math.sin(px*0.05+i)*14);
      ctx.lineTo(w,h-30); ctx.lineTo(0,h-30); ctx.closePath(); ctx.fill()}
    ctx.restore();
    [[56,h-78,26],[116,h-54,20],[172,h-86,16]].forEach(function(r,i){
      ctx.save(); ctx.strokeStyle=[MAG,CYAN,GOLD][i]; ctx.lineWidth=5;
      ctx.beginPath(); ctx.ellipse(r[0],r[1],r[2],r[2]*0.92,0,0,7); ctx.stroke();
      ctx.restore()});
  } else {
    for(let i=0;i<3;i++){
      ctx.globalAlpha=.16; ctx.fillStyle=[MAG,GOLD,CYAN][i];
      ctx.beginPath(); ctx.moveTo(40+i*62,-10);
      ctx.lineTo(10+i*62,h-28); ctx.lineTo(94+i*62,h-28); ctx.closePath(); ctx.fill()}
    ctx.globalAlpha=1; ctx.fillStyle=lg(0,h-28,0,h,"#ffe6ae","#c98c22");
    ctx.fillRect(0,h-28,w,28);
    glow(w/2,h-28,80,"rgba(255,200,92,.8)",.5);
    star(w/2,h-62,20,GOLD);
  }
  ctx.restore();
}
function stageBox(i){
  const w=108,h=96,gx=14,tw=7*w+6*gx;
  return {x:(W-tw)/2+i*(w+gx),y:250,w:w,h:h};
}

/* --- title --- */
function drawTitle(){
  drawBG("village",t*0.6);
  ctx.save(); ctx.textAlign="center";
  const yy=168+Math.sin(t*0.026)*4;
  ctx.font="800 72px ui-rounded,Avenir,sans-serif";
  ctx.save(); ctx.globalAlpha=.42; ctx.fillStyle="#3d1263";
  ctx.fillText("NOVA'S",W/2+4,yy+6); ctx.restore();
  ctx.fillStyle=lg(0,yy-56,0,yy+6,"#ffffff","#ffc1e4"); ctx.fillText("NOVA'S",W/2,yy);
  ctx.font="800 84px ui-rounded,Avenir,sans-serif";
  ctx.save(); ctx.globalAlpha=.42; ctx.fillStyle="#3d1263";
  ctx.fillText("UNIVERSE",W/2+4,yy+86); ctx.restore();
  ctx.fillStyle=lg(0,yy+16,0,yy+84,"#ff5aa8","#6d2ee0");
  ctx.fillText("UNIVERSE",W/2,yy+80);
  ctx.globalAlpha=1; ctx.fillStyle="#4a1d78";
  ctx.font="700 16px ui-rounded,Avenir,sans-serif";
  ctx.fillText("SEVEN WORLDS   ·   SEVEN GAMES   ·   ENDLESS SKIES",W/2,yy+116);
  ctx.restore();
  CHARS.forEach(function(c,i){
    const hx=W/2-3*88+i*88, hy=470+Math.sin(t*0.04+i*0.8)*5;
    drawChar(c,hx,hy,0.98,1,false,Math.sin(t*0.02+i)*0.25,0,0);
    if(typeof drawPet==="function")drawPet(c,hx+30,hy+8,0.46,-1,false)});
  ctx.save(); ctx.textAlign="center"; ctx.globalAlpha=.5+Math.sin(t*0.07)*0.35;
  ctx.fillStyle="#4a1d78"; ctx.font="800 16px ui-rounded,Avenir,sans-serif";
  ctx.fillText("TAP  /  PRESS ANY KEY",W/2,516); ctx.restore();
  /* controller + fullscreen, for playing on a TV */
  ctx.save(); ctx.textAlign="center"; ctx.globalAlpha=.75;
  ctx.fillStyle="#4a1d78"; ctx.font="700 12px ui-rounded,Avenir,sans-serif";
  ctx.fillText(padSeen?"CONTROLLER READY":"WORKS WITH A GAME CONTROLLER",W/2,537);
  ctx.restore();
  ctx.save();
  ctx.fillStyle="rgba(74,29,120,.14)"; rr(FULL_BTN.x,FULL_BTN.y,FULL_BTN.w,FULL_BTN.h,14); ctx.fill();
  ctx.strokeStyle="rgba(74,29,120,.45)"; ctx.lineWidth=1.6;
  rr(FULL_BTN.x,FULL_BTN.y,FULL_BTN.w,FULL_BTN.h,14); ctx.stroke(); ctx.restore();
  label("TV MODE",FULL_BTN.x+FULL_BTN.w/2,FULL_BTN.y+21,12,"#4a1d78");
}
const FULL_BTN={x:W-132,y:22,w:112,h:30};

/* --- world select: STARMAP --- */
function drawCloset(){
  drawBG("night",t*0.3);
  /* header */
  const got=totalStars();
  ctx.save(); ctx.textAlign="center";
  ctx.font="800 40px ui-rounded,Avenir,sans-serif";
  ctx.save(); ctx.globalAlpha=.5; ctx.fillStyle="#2a0d55";
  ctx.fillText("STARMAP",W/2+3,72); ctx.restore();
  ctx.fillStyle=lg(0,42,0,78,"#ffffff","#c9a7ff"); ctx.fillText("STARMAP",W/2,70);
  ctx.restore();
  /* star meter */
  const mw=320, mx=W/2-mw/2;
  ctx.save();
  ctx.fillStyle="rgba(20,8,42,.6)"; rr(mx,86,mw,20,10); ctx.fill();
  const q=got/147;
  if(q>0){ctx.fillStyle=lg(mx,0,mx+mw,0,GOLD,MAG); rr(mx+3,89,(mw-6)*q,14,7); ctx.fill()}
  ctx.strokeStyle="rgba(255,255,255,.3)"; ctx.lineWidth=1.5; rr(mx,86,mw,20,10); ctx.stroke();
  ctx.restore();
  star(mx-16,96,10,GOLD);
  label(got+" / 147",mx+mw+40,101,14,"#ffd9f2");

  for(let i=0;i<7;i++){
    const d=doorBox(i), wd=WORLDS[i];
    const stars=prog[i].reduce(function(a,b){return a+b},0);
    const done=prog[i].reduce(function(a,b){return a+(b>0?1:0)},0);
    const pulse=.5+Math.sin(t*0.05+i)*0.2;
    /* glow bed */
    glow(d.x+d.w/2,d.y+d.h/2,d.w*0.62,wd.tint[0],.16+(done===7?pulse*0.2:0));
    /* body */
    ctx.save();
    cardPath(d.x,d.y,d.w,d.h);
    ctx.fillStyle=lg(d.x,d.y,d.x+d.w*0.4,d.y+d.h,"#2b1450",wd.tint[1]);
    ctx.fill(); ctx.restore();
    cardArt(wd.theme,d.x,d.y,d.w,d.h,wd.tint[0]);
    /* scrim so text reads over the art */
    ctx.save(); cardPath(d.x,d.y,d.w,d.h); ctx.clip();
    ctx.fillStyle=lg(d.x,d.y,d.x,d.y+d.h,"rgba(16,6,36,.86)","rgba(16,6,36,.1)");
    ctx.fillRect(d.x,d.y,d.w,d.h*0.62);
    ctx.fillStyle=lg(d.x,d.y+d.h-54,d.x,d.y+d.h,"rgba(16,6,36,0)","rgba(16,6,36,.9)");
    ctx.fillRect(d.x,d.y+d.h-54,d.w,54);
    ctx.restore();
    /* border */
    ctx.save(); cardPath(d.x,d.y,d.w,d.h);
    ctx.strokeStyle=wd.tint[0]; ctx.lineWidth=2.4; ctx.stroke();
    ctx.globalAlpha=.5; ctx.lineWidth=5; ctx.stroke(); ctx.restore();
    /* world number plate */
    ctx.save();
    ctx.fillStyle=wd.tint[0];
    ctx.beginPath(); ctx.moveTo(d.x,d.y+10); ctx.quadraticCurveTo(d.x,d.y,d.x+10,d.y);
    ctx.lineTo(d.x+44,d.y); ctx.lineTo(d.x+32,d.y+30); ctx.lineTo(d.x,d.y+30);
    ctx.closePath(); ctx.fill(); ctx.restore();
    label(String(i+1),d.x+19,d.y+22,17,"#1b0a34");
    /* genre badge */
    ctx.save();
    const bw=ctx.measureText(wd.kind).width;
    ctx.fillStyle="rgba(10,4,24,.72)";
    rr(d.x+d.w-70,d.y+9,60,20,10); ctx.fill();
    ctx.strokeStyle=wd.tint[0]; ctx.lineWidth=1.4; rr(d.x+d.w-70,d.y+9,60,20,10); ctx.stroke();
    ctx.restore();
    label(wd.kind,d.x+d.w-40,d.y+23,10,wd.tint[0]);
    /* name sits clear above the portrait row */
    ctx.save(); cardPath(d.x,d.y,d.w,d.h); ctx.clip();
    ctx.fillStyle="rgba(12,4,32,.72)"; ctx.fillRect(d.x,d.y+d.h-86,d.w,30); ctx.restore();
    label(wd.name,d.x+d.w-12,d.y+d.h-66,13,"#fff","right");
    /* portrait */
    ctx.save(); ctx.beginPath(); ctx.arc(d.x+36,d.y+d.h-30,23,0,7); ctx.clip();
    ctx.fillStyle="rgba(12,4,30,.6)"; ctx.fillRect(d.x+12,d.y+d.h-54,48,48);
    drawChar(CHARS[i],d.x+36,d.y+d.h+2,0.5,1,false,0,0,0); ctx.restore();
    ctx.save(); ctx.strokeStyle="rgba(255,255,255,.45)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(d.x+36,d.y+d.h-30,23,0,7); ctx.stroke(); ctx.restore();
    /* progress pips */
    for(let k=0;k<7;k++){
      const v=prog[i][k];
      ctx.save(); ctx.globalAlpha=v>0?1:.26;
      ctx.fillStyle=v>=3?GOLD:(v>0?MINT:"#fff");
      rr(d.x+d.w-12-(7-k)*15,d.y+d.h-44,10,10,3); ctx.fill(); ctx.restore();
    }
    label(done+" / 7 CLEARED",d.x+d.w-12,d.y+d.h-16,10,"#ffd9f2","right");
    if(done===7){ctx.save();ctx.globalAlpha=pulse+0.3;star(d.x+d.w-16,d.y+46,11,GOLD);ctx.restore()}
  }
  drawMapExtras();
  if(msgT>0){ctx.save();ctx.globalAlpha=Math.min(1,msgT/30);
    label(msg,W/2,128,15,"#ffc1e4");ctx.restore()}
}

/* --- stage select --- */
function drawStages(){
  const wd=WORLDS[world];
  drawBG(wd.theme,t*0.3);
  ctx.save(); ctx.fillStyle="rgba(14,6,32,.45)"; ctx.fillRect(0,0,W,H); ctx.restore();
  label(wd.name,W/2,78,32);
  label(wd.kind+" GAME   ·   PICK A STAGE",W/2,106,14,wd.tint[0]);
  for(let i=0;i<7;i++){
    const b=stageBox(i), st=prog[world][i];
    ctx.save();
    ctx.fillStyle=lg(b.x,b.y,b.x,b.y+b.h,st>0?wd.tint[1]:"rgba(40,20,70,.8)","rgba(10,4,24,.95)");
    rr(b.x,b.y,b.w,b.h,16); ctx.fill();
    ctx.strokeStyle=st>0?wd.tint[0]:"rgba(255,255,255,.35)"; ctx.lineWidth=2.4;
    rr(b.x,b.y,b.w,b.h,16); ctx.stroke(); ctx.restore();
    label(String(i+1),b.x+b.w/2,b.y+48,30,"#fff");
    for(let k=0;k<3;k++){ctx.save();ctx.globalAlpha=k<st?1:.2;
      star(b.x+b.w/2-20+k*20,b.y+74,8,GOLD);ctx.restore()}
  }
  label("<  BACK TO TOWN",W/2,H-50,15,"#ffd9f2");
  stageFocusDraw();
}

/* --- result --- */
function drawResult(){
  const wd=WORLDS[world];
  drawBG(wd.theme,0);
  ctx.save(); ctx.fillStyle="rgba(14,6,32,.55)"; ctx.fillRect(0,0,W,H); ctx.restore();
  M.endT=(M.endT||0)+1;
  if(result.won&&M.endT%5===0)
    parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,
      life:190,c:[MAG,VIOLET,GOLD,CYAN,"#fff"][M.endT%5],s:2+Math.random()*3});
  fxStep(); fxDraw();
  label(world===6?(result.won?"GREAT FLIGHT!":"SO CLOSE!"):(result.won?"STAGE CLEAR!":"SO CLOSE!"),W/2,140,46);
  label(world===6?(wd.name+"  ·  ENDLESS"):(wd.name+"  ·  STAGE "+(stage+1)),W/2,176,15,wd.tint[0]);
  for(let k=0;k<3;k++){
    const on=k<result.stars;
    ctx.save(); ctx.globalAlpha=on?1:.2;
    if(on)glow(W/2-80+k*80,250,70,GOLD,.6);
    star(W/2-80+k*80,250,on?36:28,on?GOLD:"#fff"); ctx.restore();
  }
  label(result.line,W/2,330,17,"#ffd9f2");
  const b1={x:W/2-230,y:382,w:210,h:58}, b2={x:W/2-10,y:382,w:240,h:58};
  [[b1,world===6?"FLY AGAIN":"RETRY",VIOLET],[b2,world===6?"BACK TO TOWN":(stage<6?"NEXT STAGE  >":"BACK TO STARMAP"),MAG]].forEach(function(q){
    ctx.save();
    ctx.fillStyle="rgba(24,10,46,.8)"; rr(q[0].x,q[0].y,q[0].w,q[0].h,26); ctx.fill();
    ctx.strokeStyle=q[2]; ctx.lineWidth=2.6; rr(q[0].x,q[0].y,q[0].w,q[0].h,26); ctx.stroke();
    ctx.restore();
    label(q[1],q[0].x+q[0].w/2,q[0].y+36,16);
  });
  label("ESC  ·  STARMAP",W/2,H-36,13,"#ffd9f2");
}
function resultBoxes(){return [{x:W/2-230,y:382,w:210,h:58},{x:W/2-10,y:382,w:240,h:58}]}

/* ================= routing ================= */
press.push(function(code){
  if(POP.length){ if(code==="Space"||code==="Enter")popAnswer(true); else if(code==="Escape"||code==="Backspace")popAnswer(false); return }
  if(EXTRA[scene]){ EXTRA[scene].press(code); return }
  if(scene==="title"){scene="closet";SF.map=-1;return}
  if(scene==="closet"){
    if(code==="Escape"){scene="title";return}
    if(code.indexOf("Arrow")===0){mapMove(code);return}
    if((code==="Space"||code==="Enter")&&SF.map>=0){mapActivate(SF.map);return}
    if(code==="KeyM"){soundOn=!soundOn;return}
    return }
  if(scene==="stages"){
    if(code==="Escape"||code==="Backspace"){goTown(world);return}
    if(code==="ArrowLeft"||code==="ArrowUp")SF.i=(SF.i+6)%7;
    if(code==="ArrowRight"||code==="ArrowDown")SF.i=(SF.i+1)%7;
    if(code==="Space"||code==="Enter")startStage(world,SF.i);
    return }
  if(scene==="result"){
    if(code==="Escape"){scene="closet";return}
    if(code==="Space"||code==="Enter"){
      if(world===6){goTown(6);return}
      if(stage<6&&result.won)startStage(world,stage+1); else scene="stages"; return}
    if(code==="KeyR"){startStage(world,stage);return}
    return;
  }
  if(scene==="play"){
    if(code==="Escape"||code==="Backspace"){if(world===6)goTown(6);else scene="stages";return}
    const h=MODES[WORLDS[world].type];
    if(h.press)h.press(code);
  }
});
release.push(function(code){
  if(EXTRA[scene]&&EXTRA[scene].relkey){EXTRA[scene].relkey(code);return}
  if(scene!=="play")return;
  const h=MODES[WORLDS[world].type];
  if(h.relkey)h.relkey(code);
});
taps.push(function(p,ph,id){
  if(POP.length){ if(ph==="down"){ if(inRect(p,POPB.wear))popAnswer(true); else if(inRect(p,POPB.ok))popAnswer(false) } return }
  if(EXTRA[scene]){ EXTRA[scene].tap(p,ph,id); return }
  if(scene==="title"){if(ph==="down"){if(inRect(p,FULL_BTN)){goBig();return}scene="closet";SF.map=-1;sfx("tap")}return}
  if(scene==="closet"){
    if(ph!=="down")return;
    if(inRect(p,SND_BTN)){soundOn=!soundOn;try{localStorage.setItem("novaSound",soundOn?"on":"off")}catch(e){}sfx("tap");return}
    for(let i=0;i<7;i++) if(inRect(p,doorBox(i))){sfx("pop");mapActivate(i);return}
    if(inRect(p,MAP_BTN.shop)){mapActivate(7);return}
    if(inRect(p,MAP_BTN.book)){sfx("tap");mapActivate(8);return}
    return;
  }
  if(scene==="stages"){
    if(ph!=="down")return;
    for(let i=0;i<7;i++) if(inRect(p,stageBox(i))){sfx("pop");startStage(world,i);return}
    if(p.y>H-80){goTown(world);return}
    return;
  }
  if(scene==="result"){
    if(ph!=="down")return;
    const b=resultBoxes();
    if(inRect(p,b[0])){startStage(world,stage);return}
    if(inRect(p,b[1])){ if(world===6){goTown(6);return}
      if(stage<6&&result.won)startStage(world,stage+1); else scene="stages"; return}
    if(p.y>H-60){scene="closet"}
    return;
  }
  if(scene==="play"){
    if(ph==="down"&&inRect(p,BACK_BTN)){if(world===6)goTown(6);else scene="stages";return}
    const h=MODES[WORLDS[world].type];
    if(h.tap)h.tap(p,ph,id);
  }
});

/* ================= loop ================= */
function frame(){
  t++;
  pollPads();
  if(msgT>0)msgT--;
  if(fade>0)fade-=0.03;
  if(scene==="play"){
    fxStep();
    MODES[WORLDS[world].type].update();
    if(scene==="play")MODES[WORLDS[world].type].draw();
  }
  if(EXTRA[scene]){EXTRA[scene].update();EXTRA[scene].draw()}
  else if(scene==="title")drawTitle();
  else if(scene==="closet")drawCloset();
  else if(scene==="stages")drawStages();
  else if(scene==="result")drawResult();
  if((scene==="play"||scene==="town")&&msgT>0){
    ctx.save(); ctx.globalAlpha=Math.min(1,msgT/30); ctx.textAlign="center";
    ctx.font="800 19px ui-rounded,Avenir,sans-serif";
    const w2=Math.max(220,ctx.measureText(msg).width+56);
    ctx.fillStyle="rgba(26,10,48,.84)"; rr(W/2-w2/2,126,w2,42,21); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.35)"; ctx.lineWidth=1.6;
    rr(W/2-w2/2,126,w2,42,21); ctx.stroke();
    ctx.fillStyle="#fff"; ctx.fillText(msg,W/2,153); ctx.restore();
  }
  if(scene!=="play"&&scene!=="town"&&msgT>0&&scene!=="closet"&&scene!=="boutique"){ctx.save();ctx.globalAlpha=Math.min(1,msgT/30);label(msg,W/2,H-16,14,"#ffc1e4");ctx.restore()}
  popDraw();
  if(fade>0){ctx.save();ctx.globalAlpha=Math.max(0,fade);ctx.fillStyle="#140830";
    ctx.fillRect(0,0,W,H);ctx.restore()}
  requestAnimationFrame(frame);
}

