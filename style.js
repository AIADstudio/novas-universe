/* ===========================================================
   NOVA'S UNIVERSE — style studio: new outfits, 360 spin view
   with each hero's powers, and Nova's flapping fairy wings
   =========================================================== */
"use strict";

/* ---------------- painted art made for the studio (loads quietly) ---------------- */
const CDN="https://d2ol7oe51mr4n9.cloudfront.net/user_39SGRwNc0e48OX4kwigxqQ4IUJy/";
const STUDIO={
 ch:680,
 spin:{nova:["3a14c2a9-ba86-4b88-94b1-3080bedb578a",343],lumi:["e9648811-8a8e-4f3f-9047-a5141f6b3ea9",330],
       mochi:["a43c8433-eebe-40aa-8c17-ac1c607b7a9d",327],posie:["46a47197-511b-454e-90d3-20bbf645d40d",368],
       zuzu:["08beba45-59ec-44ac-bea2-919e07352944",288],taffy:["2be14632-4d4b-4a2f-811b-e0c62188fc97",380],
       sable:["17f6d202-bc73-440d-a245-2718bb4db4f1",464]},
 fits:{nova:["de2bc15b-b428-44f0-98ce-23554acb2aef",574,85,["gown","pop","snow","sport","body"]],
       lumi:["09fe0f4e-7227-465a-ba56-3d6b08fb7e7f",590,89,["gown","pop","snow","sport"]],
       mochi:["2add9f3c-a7b6-43a9-beea-65fdd36658b7",584,108,["gown","pop","snow","sport"]],
       posie:["8d47b911-16e0-4b7f-9821-c8f2b4dc01e5",574,61,["gown","pop","snow","sport"]],
       zuzu:["b8e47b63-db35-448c-9d5c-231b91a147ab",548,71,["gown","pop","snow","sport"]],
       taffy:["cfd56715-89e6-4e4a-b55a-fc3ab62db941",560,68,["gown","pop","snow","sport"]],
       sable:["b7ac05c2-1d80-4729-9eff-b2fc420fce99",530,25,["gown","pop","snow","sport"]]},
 wings:"6af16dcf-5220-4501-8297-b58eff8baa81"
};
const CIMG={};
function cimg(id){
  let a=CIMG[id];
  if(!a){
    const im=new Image(); a=CIMG[id]={img:im,ok:false};
    im.crossOrigin="anonymous";
    im.onload=function(){a.ok=true; for(const k in TOKC)delete TOKC[k]};
    im.src=CDN+id+".webp";
  }
  return a.ok?a.img:null;
}
/* start the small things early so Nova is ready with her wings */
cimg(STUDIO.wings); cimg(STUDIO.fits.nova[0]);

/* ---------------- outfits: a new shelf in the boutique ---------------- */
const FITS=[["gown","Ball Gown"],["pop","Pop Star"],["snow","Snow Day"],["sport","Sporty"]];
FITS.forEach(function(f){
  if(!GI[f[0]]){const g={id:f[0],cat:"fit",name:f[1]};GEAR.push(g);GI[f[0]]=g}
  if(!owns(f[0]))GS.own.push(f[0]);
});
if(!CATS.some(function(c){return c[0]==="fit"}))CATS.unshift(["fit","OUTFITS"]);
CHARS.forEach(function(c){const e=GS.eq[c.id]; if(e&&e.fit===undefined)e.fit=null});
try{const b=JSON.parse(localStorage.getItem("novaGear")||"null");
  if(b&&b.eq)CHARS.forEach(function(c){if(b.eq[c.id]&&b.eq[c.id].fit)GS.eq[c.id].fit=b.eq[c.id].fit})}catch(e){}

/* the hero picture now knows about outfits (and Nova's own wings) */
function fitSprite(c,key){
  const F=STUDIO.fits[c.id]; if(!F)return null;
  const i=F[3].indexOf(key); if(i<0)return null;
  const im=cimg(F[0]); if(!im)return null;
  return {img:im,x:i*F[1],y:0,w:F[1],h:960,sc:2,ox:F[2],wings:c.id==="nova"};
}
const heroArtPainted=heroArt;
heroArt=function(c){
  const e=GS.eq[c.id]||{};
  const key=e.fit||(c.id==="nova"?"body":null);
  if(key){const f=fitSprite(c,key); if(f)return f}
  return heroArtPainted(c);
};
/* outfit pictures on the boutique shelf */
function fitThumb(c,key,x,y){
  const r=key?fitSprite(c,key):(c.id==="nova"?fitSprite(c,"body"):null)||heroArtPainted(c);
  if(!r){circ(x,y,20,"rgba(255,255,255,.2)");return}
  const h=70, w=h*r.w/r.h;
  if(r.wings)drawWings(x,y-h/2+h*0.34,h*0.86,0,0.35);
  ctx.drawImage(r.img,r.x,r.y,r.w,r.h,x-w/2,y-h/2,w,h);
}
const gearIconPainted=gearIcon;
gearIcon=function(id,x,y,s,c){
  if(GI[id]&&GI[id].cat==="fit"){fitThumb(c||CHARS[who],id,x,y);return}
  gearIconPainted(id,x,y,s,c);
};

/* ---------------- Nova's wings: two painted halves that flap ---------------- */
function flapNow(c){return 0.5+0.5*Math.sin(t*0.16+(c?c.build*7:0))}
/* rx,ry: where the wings meet her back; H: her height; th: which way her body faces (0 = us);
   fl: 0 open .. 1 swept back */
function drawWings(rx,ry,H,th,fl){
  const im=cimg(STUDIO.wings); if(!im)return;
  const hw=im.width/2, wh=im.height, s=(H*0.62)/wh;
  const phi=0.12+0.95*fl, ct=Math.cos(th), st=Math.sin(th);
  [-1,1].forEach(function(side){
    const sx=side*Math.cos(phi)*ct-Math.sin(phi)*st;
    if(Math.abs(sx)<0.02)return;
    ctx.save(); ctx.translate(rx,ry); ctx.scale(sx,1);
    ctx.globalAlpha=0.94;
    if(side>0)ctx.drawImage(im,hw,0,hw,wh,-hw*s*0.04,-wh*s*0.45,hw*s,wh*s);
    else{ctx.scale(-1,1);ctx.drawImage(im,0,0,hw,wh,-hw*s*0.96,-wh*s*0.45,hw*s,wh*s)}
    ctx.restore();
  });
}

/* ================= 360 SPIN STUDIO ================= */
const SP={a:0,v:0.7,auto:true,drag:null,lastX:0,pw:null,idle:0,from:"boutique",next:0};
const SP_L={x:110,y:438,r:32}, SP_R={x:540,y:438,r:32};
const SP_P1={x:606,y:206,w:330,h:96}, SP_P2={x:606,y:318,w:330,h:96};
const POWER_TXT={
 "Double Jump":"Two big jumps, one right after the other",
 "Heart Magnet":"Pulls every heart and star to her",
 "Rainbow Bridge":"Builds a rainbow you can walk on",
 "Rainbow Glide":"Floats down slowly on a rainbow",
 "Squish":"Squishes flat to slip under things",
 "Giant Mochi":"Grows super big and super strong",
 "Sketch Steps":"Draws magic steps in the air",
 "Flower Spring":"Plants a flower that bounces you sky high",
 "Beat Drop":"A big beat that breaks blocks around her",
 "Sound Wave":"Sends a wave that pushes things away",
 "Glitter Dash":"A super fast sparkly dash",
 "Candy Rocket":"Rides a candy rocket up and away",
 "Starlight":"Lights up dark places with star glow",
 "Shooting Star":"Zips forward like a shooting star"};
function openSpin(){SP.from=scene; scene="spin"; SP.a=0; SP.auto=true; SP.pw=null; SP.idle=0; SP.next=200;
  cimg(STUDIO.spin[CHARS[who].id][0]); sfx("pop")}
function spinBack(){scene=SP.from==="spin"?"boutique":SP.from; sfx("tap")}
function spinPower(k){
  const c=CHARS[who]; SP.pw={k:k,name:k===1?c.power:c.power2,t:0,dur:k===1?120:140,fired:{}};
  SP.idle=0; SP.next=420;
  [0,4,7,12].forEach(function(n,i){tone((k===1?523:392)*Math.pow(2,n/12),0.14,"triangle",0.05,i*0.06)});
}
/* drag to turn her around */
cv.addEventListener("pointermove",function(e){
  if(scene!=="spin"||!SP.drag)return;
  const p=toL(e), dx=p.x-SP.lastX; SP.lastX=p.x;
  SP.a+=dx*0.55; SP.v=dx*0.5; SP.auto=false; SP.idle=0;
});

/* one painted view of her: 8 turns from 5 pictures (the far side is the mirror) */
function spinFrame(c,deg,x,y,H,alpha){
  const S=STUDIO.spin[c.id], im=cimg(S[0]); if(!im)return false;
  const cw=S[1], ch=STUDIO.ch, i=((Math.round(deg/45)%8)+8)%8;
  const cell=[0,1,2,3,4,3,2,1][i], mir=i>4;
  const w=H*cw/ch;
  ctx.save(); ctx.globalAlpha=alpha; ctx.translate(x,y);
  if(mir)ctx.scale(-1,1);
  ctx.drawImage(im,cell*cw,0,cw,ch,-w/2,-H,w,H);
  ctx.restore(); return true;
}
function drawSpinHero(c,x,y,H,deg){
  const d=((deg%360)+360)%360, f=d/45, i0=Math.floor(f), w=f-i0;
  const th=d*Math.PI/180;
  const nova=c.id==="nova", wingY=y-H*0.655, wingX=x-Math.sin(th)*H*0.045;
  const fl=SP.pw&&SP.pw.k===1&&nova?0.5+0.5*Math.sin(t*0.5):flapNow(c);
  const front=Math.cos(th)>-0.15;
  if(nova&&front)drawWings(wingX,wingY,H*0.92,th,fl);
  const a=w<0.5?i0:i0+1, b=w<0.5?i0+1:i0, mix=0.5-Math.abs(w-0.5);
  const ok=spinFrame(c,a*45,x,y,H,1);
  if(ok&&mix>0.06)spinFrame(c,b*45,x,y,H,Math.min(0.55,mix*1.1));
  if(!ok){ /* pictures still loading: show her usual look */
    drawChar(c,x,y,H/138/0.88/(c.build||1),Math.cos(th)>=0?1:-1,false,0,0,0);
  }
  if(nova&&!front)drawWings(wingX,wingY,H*0.92,th,fl);
}

/* ---------------- each power, shown off on the stage ---------------- */
function easeOut(p){return 1-Math.pow(1-p,3)}
function powerShow(c,P,x,y,H){
  /* returns how to move her this frame; draws the magic around her */
  const p=Math.min(1,P.t/P.dur), o={dx:0,dy:0,sx:1,sy:1,alpha:1,before:null,after:null};
  const id=c.id, k=P.k, col=c.tok;
  function once(key,fn){if(!P.fired[key]){P.fired[key]=1;fn()}}
  if(id==="nova"&&k===1){
    const a=p<0.45?Math.sin(p/0.45*Math.PI)*0.28:(p<0.95?Math.sin((p-0.45)/0.5*Math.PI)*0.42:0);
    o.dy=-a*H;
    once("j1",function(){burst(x,y,16,["#ff6fb5","#fff",GOLD]);sfx("jump")});
    if(p>0.45)once("j2",function(){burst(x,y-H*0.28,20,["#ff6fb5","#fff",GOLD]);sfx("jump")});
    o.after=function(){for(let i=0;i<6;i++){const q=(p*6+i*0.17)%1;ctx.save();ctx.globalAlpha=(1-q)*0.8;
      ctx.fillStyle="#ff6fb5";heartPath(x+Math.sin(i*2.3)*40,y-q*H*0.5,9+i);ctx.fill();ctx.restore()}};
  }
  else if(id==="nova"&&k===2){
    o.before=function(){
      for(let r=0;r<3;r++){const q=(p*2+r/3)%1;ctx.save();ctx.globalAlpha=(1-q)*0.6;ctx.strokeStyle="#ff8fd0";ctx.lineWidth=5;
        ctx.beginPath();ctx.ellipse(x,y-H*0.55,30+q*220,20+q*150,0,0,7);ctx.stroke();ctx.restore()}
      glow(x,y-H*0.55,160,"#ff6fb5",0.4);
    };
    o.after=function(){for(let i=0;i<14;i++){const a=i/14*Math.PI*2+t*0.01, R=(1-easeOut(Math.min(1,p*1.3+(i%3)*0.05)))*300+10;
      const hx=x+Math.cos(a)*R, hy=y-H*0.55+Math.sin(a)*R*0.7;
      ctx.save();ctx.globalAlpha=R>14?1:0;if(i%2){ctx.fillStyle="#ff4fa3";heartPath(hx,hy,11);ctx.fill()}else star(hx,hy,10,GOLD);ctx.restore()}};
  }
  else if(id==="lumi"&&k===1){
    o.before=function(){const cols=["#ff6b8a","#ffa04f","#ffe156","#7be07b","#5fc8ff","#8f7bff","#d27bff"];
      const end=Math.PI+easeOut(p)*Math.PI;
      cols.forEach(function(cc,i){ctx.save();ctx.strokeStyle=cc;ctx.lineWidth=9;ctx.globalAlpha=0.9;
        ctx.beginPath();ctx.arc(x+170,y,170-i*9,Math.PI,end);ctx.stroke();ctx.restore()})};
  }
  else if(id==="lumi"&&k===2){
    o.dy=-Math.sin(p*Math.PI)*H*0.35; o.dx=Math.sin(p*Math.PI*2)*50;
    o.before=function(){const cols=["#ff6b8a","#ffe156","#5fc8ff","#d27bff"];
      for(let i=0;i<24;i++){const q=Math.max(0,p-i*0.012), yy=y-Math.sin(q*Math.PI)*H*0.35-H*0.4, xx=x+Math.sin(q*Math.PI*2)*50;
        ctx.save();ctx.globalAlpha=(1-i/24)*0.6;ctx.fillStyle=cols[i%4];ctx.beginPath();ctx.arc(xx-i*6,yy,8,0,7);ctx.fill();ctx.restore()}};
  }
  else if(id==="mochi"&&k===1){
    const w=Math.sin(p*Math.PI*6)*(1-p)*0.4; o.sx=1+w; o.sy=1-w*0.8;
    once("s",function(){burst(x,y,22,["#cda2ff","#6fe8ff","#fff"])});
  }
  else if(id==="mochi"&&k===2){
    const g=p<0.2?easeOut(p/0.2):(p>0.8?1-easeOut((p-0.8)/0.2):1); o.sx=o.sy=1+g*0.45;
    once("g",function(){shake&&shake(6,20);ring(x,y,"#cda2ff",10)});
    o.before=function(){glow(x,y-H*0.6,240,"#c48cff",0.35*g)};
  }
  else if(id==="posie"&&k===1){
    o.after=function(){for(let s=0;s<5;s++){const q=Math.min(1,Math.max(0,p*6-s));if(q<=0)continue;
      const bx=x+60+s*64, by=y-30-s*52;ctx.save();ctx.globalAlpha=0.95;
      ctx.setLineDash([8,6]);ctx.strokeStyle="#8d4ad8";ctx.lineWidth=4;rr(bx,by,60*q,18,8);ctx.stroke();ctx.setLineDash([]);
      if(q>=1){ctx.fillStyle="rgba(255,151,204,.75)";rr(bx,by,60,18,8);ctx.fill()}ctx.restore()}};
  }
  else if(id==="posie"&&k===2){
    const sq=p<0.25?Math.sin(p/0.25*Math.PI)*0.25:0; o.sy=1-sq; o.sx=1+sq*0.6;
    o.dy=p>0.25?-Math.sin((p-0.25)/0.75*Math.PI)*H*0.5:0;
    o.before=function(){const g=Math.min(1,p*4);ctx.save();ctx.translate(x,y+6);
      for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*Math.PI/3);ctx.fillStyle=i%2?"#ff97cc":"#ffb8de";
        ctx.beginPath();ctx.ellipse(0,-26*g,16*g,28*g,0,0,7);ctx.fill();ctx.restore()}
      circ(0,0,14*g,GOLD);ctx.restore()};
  }
  else if(id==="zuzu"&&k===1){
    once("b",function(){shake&&shake(8,18);ring(x,y,"#5fe8ff",12);ring(x,y,"#fff",6)});
    o.sy=1-Math.max(0,Math.sin(p*Math.PI*8))*0.05;
    o.before=function(){for(let r=0;r<4;r++){const q=(p*2+r/4)%1;ctx.save();ctx.globalAlpha=(1-q)*0.8;
      ctx.strokeStyle=r%2?"#ff6fb5":"#5fe8ff";ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(x,y,40+q*260,12+q*70,0,0,7);ctx.stroke();ctx.restore()}};
    o.after=function(){for(let i=0;i<6;i++){const q=(p*1.5+i/6)%1;label(i%2?"♪":"♫",x-120+i*48,y-H*0.4-q*160,26+i*2,i%2?"#5fe8ff":"#ff6fb5")}};
  }
  else if(id==="zuzu"&&k===2){
    o.after=function(){for(let i=0;i<5;i++){const q=(p*1.6-i*0.15);if(q<0||q>1)continue;
      ctx.save();ctx.globalAlpha=1-q;ctx.strokeStyle=i%2?"#5fe8ff":"#ffffff";ctx.lineWidth=7;
      ctx.beginPath();ctx.arc(x+20+q*340,y-H*0.5,50+q*60,-0.7,0.7);ctx.stroke();ctx.restore()}};
  }
  else if(id==="taffy"&&k===1){
    const g=p<0.4?easeOut(p/0.4):(p<0.6?1:1-easeOut((p-0.6)/0.4)); o.dx=g*230;
    o.before=function(){for(let i=0;i<30;i++){const gx=x+Math.random()*o.dx, gy=y-Math.random()*H*0.9;
      ctx.save();ctx.globalAlpha=0.7;star(gx,gy,3+Math.random()*4,i%2?GOLD:"#ffb06a");ctx.restore()}
      ctx.save();ctx.globalAlpha=0.35;ctx.fillStyle="#ffb06a";rr(x-10,y-H*0.7,o.dx,H*0.5,20);ctx.fill();ctx.restore()};
  }
  else if(id==="taffy"&&k===2){
    o.dy=-Math.sin(Math.min(1,p*3)*Math.PI)*H*0.1;
    o.after=function(){const q=easeOut(p), rx=x+60+q*300, ry=y-H*0.3-q*H*0.9;
      ctx.save();ctx.translate(rx,ry);ctx.rotate(-0.8);
      ctx.fillStyle="#fff";rr(-12,-40,24,64,12);ctx.fill();
      ctx.strokeStyle="#ff6fb5";ctx.lineWidth=6;for(let s=-32;s<20;s+=14){ctx.beginPath();ctx.moveTo(-12,s);ctx.lineTo(12,s+10);ctx.stroke()}
      ctx.fillStyle="#ff6fb5";ctx.beginPath();ctx.moveTo(-12,-40);ctx.lineTo(0,-62);ctx.lineTo(12,-40);ctx.fill();
      ctx.fillStyle=GOLD;ctx.beginPath();ctx.moveTo(-8,24);ctx.lineTo(0,40+Math.random()*18);ctx.lineTo(8,24);ctx.fill();ctx.restore();
      for(let i=0;i<10;i++){const s=Math.max(0,q-i*0.04);ctx.save();ctx.globalAlpha=0.5*(1-i/10);
        circ(x+60+s*300+8,y-H*0.3-s*H*0.9+30,10+i*2,"#fff2fb");ctx.restore()}};
  }
  else if(id==="sable"&&k===1){
    o.before=function(){ctx.save();ctx.globalAlpha=0.45*Math.sin(p*Math.PI);ctx.fillStyle="#120a2e";ctx.fillRect(-W,-H,W*3,H*3);ctx.restore();
      ctx.save();ctx.translate(x,y-H*0.55);ctx.rotate(t*0.01);ctx.globalAlpha=0.6*Math.sin(p*Math.PI);
      for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.fillStyle=i%2?"rgba(255,232,150,.5)":"rgba(190,170,255,.5)";
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-14,-260);ctx.lineTo(14,-260);ctx.fill()}ctx.restore();
      glow(x,y-H*0.55,200,"#ffe7a6",0.6*Math.sin(p*Math.PI))};
  }
  else if(id==="sable"&&k===2){
    o.alpha=p>0.35&&p<0.55?0.15:1; o.dx=p>0.45?Math.min(1,(p-0.45)*4)*120-120*Math.max(0,(p-0.7)/0.3):0;
    o.after=function(){for(let i=0;i<3;i++){const q=(p*1.4-i*0.18);if(q<0||q>1)continue;
      const sx=-40+q*700, sy=60+i*70+q*120;ctx.save();ctx.globalAlpha=1-q;
      ctx.strokeStyle="rgba(255,232,150,.8)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx-120,sy-40);ctx.lineTo(sx,sy);ctx.stroke();
      star(sx,sy,12,GOLD);ctx.restore()}};
  }
  return o;
}

/* ---------------- the spin studio scene ---------------- */
EXTRA.spin={
 press:function(code){
  if(code==="Escape"||code==="Backspace"){spinBack();return}
  const k=["Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7"].indexOf(code);
  if(k>=0){who=k;SP.pw=null;cimg(STUDIO.spin[CHARS[who].id][0]);sfx("tap");return}
  if(code==="ArrowLeft"){SP.a-=45;SP.auto=false;SP.idle=0;sfx("tap")}
  if(code==="ArrowRight"){SP.a+=45;SP.auto=false;SP.idle=0;sfx("tap")}
  if(code==="ArrowDown"||code==="KeyA"){SP.auto=!SP.auto}
  if(code==="Space"||code==="Enter"||code==="KeyE")spinPower(1);
  if(code==="KeyQ"||code==="KeyR")spinPower(2);
 },
 tap:function(p,ph){
  if(ph!=="down"){SP.drag=null;return}
  if(inRect(p,BACK_BTN)){spinBack();return}
  const sp=tokenSpots();
  for(let i=0;i<sp.length;i++)if(inCircle(p,sp[i])){who=i;SP.pw=null;cimg(STUDIO.spin[CHARS[who].id][0]);sfx("tap");return}
  if(inCircle(p,SP_L)){SP.a-=45;SP.auto=false;SP.idle=0;sfx("tap");return}
  if(inCircle(p,SP_R)){SP.a+=45;SP.auto=false;SP.idle=0;sfx("tap");return}
  if(inRect(p,SP_P1)){spinPower(1);return}
  if(inRect(p,SP_P2)){spinPower(2);return}
  if(p.x<580&&p.y>90){SP.drag=1;SP.lastX=p.x;SP.auto=false;SP.idle=0}
 },
 update:function(){
  fxStep();
  if(!SP.drag){
    if(SP.auto)SP.a+=0.9;
    else{SP.a+=SP.v;SP.v*=0.9;
      /* settle on the nearest view, then start turning again after a while */
      if(Math.abs(SP.v)<0.2){const tgt=Math.round(SP.a/45)*45;SP.a+=(tgt-SP.a)*0.12}
      SP.idle++; if(SP.idle>360)SP.auto=true}
  }
  if(SP.pw){SP.pw.t++; if(SP.pw.t>SP.pw.dur)SP.pw=null}
  else{SP.next--; if(SP.next<=0){spinPower(SP.lastK===1?2:1);SP.lastK=SP.pw.k}}
 },
 draw:function(){
  const c=CHARS[who];
  /* dreamy studio */
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#2a1450"); g.addColorStop(.55,"#5a2a86"); g.addColorStop(1,"#b45cc8");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalCompositeOperation="lighter";
  for(let i=0;i<40;i++){const x=(i*157)%W, y=(i*89)%(H*0.7); ctx.globalAlpha=.25+.25*Math.sin(t*0.05+i); star(x,y,1.5+(i%3),i%2?"#ffe7a6":"#c9f2ff")}
  ctx.restore();
  glow(330,280,300,c.tok,.35);
  /* spotlight + turntable */
  ctx.save(); ctx.globalAlpha=.22; ctx.fillStyle=lg(330,0,330,H,"rgba(255,255,255,.9)","rgba(255,255,255,0)");
  ctx.beginPath(); ctx.moveTo(270,0); ctx.lineTo(390,0); ctx.lineTo(520,470); ctx.lineTo(140,470); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.fillStyle=lg(0,440,0,500,"#fff3cf","#c98bdc"); ctx.beginPath(); ctx.ellipse(330,470,190,34,0,0,7); ctx.fill();
  ctx.fillStyle="#fbe3ff"; ctx.beginPath(); ctx.ellipse(330,462,190,30,0,0,7); ctx.fill();
  /* little lights around the turntable that move as she turns */
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2+SP.a*Math.PI/180; ctx.globalAlpha=Math.sin(a)>0?1:.35;
    circ(330+Math.cos(a)*172,462+Math.sin(a)*24,4,i%2?GOLD:c.tok)}
  ctx.restore();
  /* her, with her power */
  const Hh=360, x=330, y=462;
  const o=SP.pw?powerShow(c,SP.pw,x,y,Hh):null;
  if(o&&o.before)o.before();
  ctx.save(); ctx.globalAlpha=o?o.alpha:1;
  ctx.translate(x+(o?o.dx:0),y+(o?o.dy:0)); ctx.scale(o?o.sx:1,o?o.sy:1);
  drawSpinHero(c,0,0,Hh,SP.a);
  ctx.restore();
  if(o&&o.after)o.after();
  fxDraw();
  /* turn buttons */
  [[SP_L,"‹"],[SP_R,"›"]].forEach(function(q){const b=q[0];
    ctx.save(); circ(b.x,b.y,b.r,"rgba(40,16,70,.8)"); ctx.strokeStyle="rgba(255,255,255,.6)"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,7); ctx.stroke(); ctx.restore(); label(q[1],b.x,b.y+12,36,"#fff")});
  label("SWIPE TO SPIN",330,520,13,"rgba(255,255,255,.75)");
  /* side panel: name + powers */
  panel(590,92,356,372,26,.88);
  label(c.name.toUpperCase(),768,140,30,"#fff");
  label("360° VIEW  ·  TAP A POWER",768,172,12,"#ffd9f2");
  label("Swipe her to spin her around",768,444,12,"rgba(255,255,255,.7)");
  [[SP_P1,c.power,1],[SP_P2,c.power2,2]].forEach(function(q){const b=q[0], on=SP.pw&&SP.pw.k===q[2];
    ctx.save(); glow(b.x+b.w/2,b.y+b.h/2,b.w*0.55,c.tok,on?.5:.15);
    ctx.fillStyle=on?"rgba(255,111,181,.55)":"rgba(255,255,255,.1)"; rr(b.x,b.y,b.w,b.h,22); ctx.fill();
    ctx.strokeStyle=on?GOLD:c.tok; ctx.lineWidth=on?3.4:2.2; rr(b.x,b.y,b.w,b.h,22); ctx.stroke();
    circ(b.x+40,b.y+b.h/2,24,c.tok); star(b.x+40,b.y+b.h/2,14,"#fff");
    ctx.restore();
    label(q[1].toUpperCase(),b.x+76,b.y+38,19,"#fff","left");
    label(POWER_TXT[q[1]]||"",b.x+76,b.y+64,11.5,"#ffe3f5","left")});
  if(SP.pw){ctx.save();const a=Math.min(1,SP.pw.t/10,(SP.pw.dur-SP.pw.t)/12);ctx.globalAlpha=Math.max(0,a);
    label(SP.pw.name.toUpperCase()+"!",330,118,32,GOLD);ctx.restore()}
  tokenWheel();
  ctx.save(); ctx.fillStyle="rgba(28,12,52,.72)"; rr(BACK_BTN.x,BACK_BTN.y,BACK_BTN.w,BACK_BTN.h,14); ctx.fill(); ctx.restore();
  label("<  BACK",BACK_BTN.x+BACK_BTN.w/2,BACK_BTN.y+19,12,"#ffd9f2");
 }
};
