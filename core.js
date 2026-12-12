/* ===========================================================
   NOVA'S UNIVERSE — core: canvas, palette, cast, art, input
   =========================================================== */
"use strict";
const W=960,H=540;
const cv=document.getElementById("c");
let ctx=cv.getContext("2d",{alpha:false});
function fit(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=W*dpr; cv.height=H*dpr;
  const s=Math.min(window.innerWidth/W, window.innerHeight/H);
  cv.style.width=(W*s)+"px"; cv.style.height=(H*s)+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener("resize",fit); fit();

const GOLD="#ffc95c", MAG="#ff5aa8", CYAN="#5fe8ff", VIOLET="#9b6bff", MINT="#5fe8b0";

/* ---------------- cast ---------------- */
const CHARS=[
{id:"nova",name:"Nova",power:"Double Jump",power2:"Heart Magnet",tok:"#ff6fb5",build:1.00,
 skin:"#a3693d",skinSh:"#75462a",hair:"#2b1a24",hairLt:"#59374a",
 s1:"#ff7cbe",s2:"#b63c86",pants:"#6b43b8",pantsSh:"#452a7c",trim:"#ffd470",boot:"#fff6ff"},
{id:"lumi",name:"Lumi",power:"Rainbow Bridge",power2:"Rainbow Glide",tok:"#f0dcff",build:0.99,
 skin:"#f0d2b4",skinSh:"#c79d79",hair:"#fdf4ff",hairLt:"#ffffff",
 s1:"#fdf4ff",s2:"#c5a8ec",pants:"#e6d6fa",pantsSh:"#b39fd8",trim:"#ffd470",boot:"#dcc8f4"},
{id:"mochi",name:"Mochi",power:"Squish",power2:"Giant Mochi",tok:"#c48cff",build:1.06,
 skin:"#ddbcff",skinSh:"#8a5ccf",hair:"#e8d2ff",hairLt:"#faf2ff",
 s1:"#cda2ff",s2:"#7a4bcc",pants:"#7a4bcc",pantsSh:"#5635a0",trim:"#6fe8ff",boot:"#7a4bcc"},
{id:"posie",name:"Posie",power:"Sketch Steps",power2:"Flower Spring",tok:"#b47cff",build:0.98,
 skin:"#edbd8f",skinSh:"#bd8c5f",hair:"#33202a",hairLt:"#60404f",
 s1:"#ff97cc",s2:"#8d4ad8",pants:"#5c38a0",pantsSh:"#3d2370",trim:"#ffd470",boot:"#fff6ff"},
{id:"zuzu",name:"Zuzu",power:"Beat Drop",power2:"Sound Wave",tok:"#5fe8ff",build:1.01,
 skin:"#bb7a47",skinSh:"#8a5530",hair:"#241c38",hairLt:"#4a3a74",
 s1:"#4fe0ec",s2:"#1d8ca6",pants:"#6b43b8",pantsSh:"#452a7c",trim:"#ff6fb5",boot:"#f2fcff"},
{id:"taffy",name:"Taffy",power:"Glitter Dash",power2:"Candy Rocket",tok:"#ffb06a",build:0.97,
 skin:"#f3cba3",skinSh:"#c69a73",hair:"#ff7ab4",hairLt:"#ffb0d4",
 s1:"#ffb673",s2:"#e05c93",pants:"#8a57c4",pantsSh:"#5c3690",trim:"#ffd470",boot:"#ffffff"},
{id:"sable",name:"Sable",power:"Starlight",power2:"Shooting Star",tok:"#9b7ce8",build:1.02,
 skin:"#7c4f33",skinSh:"#54351f",hair:"#221a3c",hairLt:"#473a7c",
 s1:"#8a6ad8",s2:"#3d2378",pants:"#3d2378",pantsSh:"#281550",trim:"#ffd470",boot:"#473a7c"}];
const CI={}; CHARS.forEach((c,i)=>CI[c.id]=i);

/* ---------------- draw helpers ---------------- */
let t=0;
function rr(x,y,w,h,r){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);ctx.beginPath();ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function lg(x1,y1,x2,y2,a,b){const g=ctx.createLinearGradient(x1,y1,x2,y2);
  g.addColorStop(0,a);g.addColorStop(1,b);return g}
function circ(x,y,r,f){ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function star(x,y,r,f){ctx.fillStyle=f;ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*0.42:r;
    ctx[i?"lineTo":"moveTo"](x+Math.cos(a)*q,y+Math.sin(a)*q)}
  ctx.closePath();ctx.fill()}
function glow(x,y,r,c,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.save();ctx.globalAlpha=a===undefined?.5:a;ctx.globalCompositeOperation="lighter";
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
function shade(x,y,rx,a){
  ctx.save();
  for(let i=3;i>=1;i--){ctx.globalAlpha=(a||0.3)/i*0.85;ctx.fillStyle="#13072a";
    ctx.beginPath();ctx.ellipse(x,y,rx*(1+i*0.2),rx*0.24*(1+i*0.2),0,0,7);ctx.fill()}
  ctx.restore()}
function limb(x1,y1,x2,y2,w1,w2,lit,dark){
  const a=Math.atan2(y2-y1,x2-x1), nx=Math.cos(a+Math.PI/2), ny=Math.sin(a+Math.PI/2);
  const g=ctx.createLinearGradient(x1-nx*w1*1.5,y1-ny*w1*1.5,x1+nx*w1*1.5,y1+ny*w1*1.5);
  g.addColorStop(0,lit); g.addColorStop(.62,lit); g.addColorStop(1,dark);
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(x1+nx*w1,y1+ny*w1); ctx.lineTo(x2+nx*w2,y2+ny*w2);
  ctx.lineTo(x2-nx*w2,y2-ny*w2); ctx.lineTo(x1-nx*w1,y1-ny*w1);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x1,y1,w1,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(x2,y2,w2,0,7); ctx.fill()}

/* ---------------- the figure ---------------- */
function drawChar(c,x,y,sc,face,sq,walk,air,sqz){
  walk=walk||0; air=air||0; sqz=sqz||0;
  const s=sc*0.88*(c.build||1);
  ctx.save();
  ctx.translate(x,y);
  if(sq) ctx.scale(face*1.26,0.46); else ctx.scale(face*(1+sqz*0.4),1-sqz*0.4);
  ctx.translate(-x,-y);
  shade(x,y+1*sc,16*sc*(sq?1.3:1),0.3-air*0.14);
  const hipY=y-40*s, shY=y-68*s, headY=y-84*s;
  const hrx=11.2*s, hry=12.4*s;
  const airy=air>0.25;
  function leg(ph,back){
    const sgn=Math.sin(walk+ph), lift=Math.max(0,Math.cos(walk+ph));
    let fx,fy,kx,ky;
    if(airy){ fx=x+(back?-6:7)*s; fy=y-(back?16:8)*s; kx=x+(back?-1:7)*s; ky=hipY+12*s; }
    else { fx=x+sgn*11*s; fy=y-lift*7*s; kx=x+sgn*6*s+2*s; ky=(hipY+fy)/2+2*s; }
    const l=back?c.pantsSh:c.pants;
    limb(x+(back?-4:4)*s,hipY,kx,ky,6.3*s,5.1*s,l,c.pantsSh);
    limb(kx,ky,fx,fy-4*s,5.1*s,4.2*s,l,c.pantsSh);
    ctx.save();
    ctx.fillStyle=lg(fx,fy-9*s,fx,fy,back?"#b9a8d4":"#ffffff",c.boot);
    rr(fx-5.4*s,fy-9.5*s,10.8*s,9.5*s,3.4*s); ctx.fill();
    rr(fx-6.4*s,fy-2.6*s,13.4*s,3.2*s,1.6*s); ctx.fill();
    if(c.id==="taffy"&&!back){circ(fx-3.4*s,fy+1.4*s,2.1*s,GOLD);circ(fx+3.4*s,fy+1.4*s,2.1*s,GOLD)}
    ctx.restore();
  }
  function arm(ph,back){
    const sgn=Math.sin(walk+ph); const sx=x+(back?-10:10)*s;
    let hx,hy,ex,ey;
    if(airy){ ex=sx+(back?-7:9)*s; ey=shY+11*s; hx=sx+(back?-10:13)*s; hy=shY+(back?2:0)*s; }
    else { ex=sx+sgn*6*s; ey=shY+12*s; hx=sx+sgn*11*s; hy=shY+23*s; }
    limb(sx,shY+3*s,ex,ey,5.8*s,4.7*s,back?c.s2:c.s1,c.s2);
    limb(ex,ey,hx,hy,4.7*s,3.9*s,back?c.s2:c.s1,c.s2);
    ctx.save(); ctx.fillStyle=back?c.skinSh:c.skin;
    ctx.beginPath(); ctx.arc(hx,hy+2*s,4.1*s,0,7); ctx.fill(); ctx.restore();
  }
  leg(Math.PI,true); arm(0,true);
  const shW=12.8*s, waW=9.6*s, hiW=10.8*s;
  const g=ctx.createLinearGradient(x-shW,shY,x+shW*0.9,hipY+6*s);
  g.addColorStop(0,c.s1); g.addColorStop(.55,c.s1); g.addColorStop(1,c.s2);
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(x-shW,shY+3*s);
  ctx.quadraticCurveTo(x-shW-1.4*s,shY+12*s,x-waW,shY+17*s);
  ctx.quadraticCurveTo(x-hiW,hipY-2*s,x-hiW,hipY+5*s);
  ctx.lineTo(x+hiW,hipY+5*s);
  ctx.quadraticCurveTo(x+hiW,hipY-2*s,x+waW,shY+17*s);
  ctx.quadraticCurveTo(x+shW+1.4*s,shY+12*s,x+shW,shY+3*s);
  ctx.quadraticCurveTo(x,shY-3.6*s,x-shW,shY+3*s);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha=.9;
  ctx.fillStyle=c.s2;
  ctx.beginPath(); ctx.moveTo(x-2.4*s,shY+1*s);
  ctx.lineTo(x+3.6*s,shY+9*s); ctx.lineTo(x+2.2*s,hipY+5*s); ctx.lineTo(x-2.6*s,hipY+5*s);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1; ctx.fillStyle=c.trim;
  rr(x-hiW+0.6*s,hipY-1.2*s,hiW*2-1.2*s,2.6*s,1.3*s); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.4; ctx.strokeStyle="#ffffff"; ctx.lineWidth=1.8*s;
  ctx.beginPath(); ctx.moveTo(x-shW+0.6*s,shY+18*s);
  ctx.quadraticCurveTo(x-shW-0.4*s,shY+7*s,x-shW*0.5,shY-1.2*s); ctx.stroke(); ctx.restore();
  if(c.id==="sable"){
    ctx.save(); ctx.globalAlpha=.96;
    ctx.fillStyle=lg(x-shW,shY,x+shW,hipY+14*s,c.s1,c.s2);
    ctx.beginPath(); ctx.moveTo(x-shW-1*s,shY+2*s);
    ctx.quadraticCurveTo(x-shW*2.1,hipY+4*s,x-shW*1.3,hipY+16*s);
    ctx.lineTo(x+shW*1.2,hipY+14*s);
    ctx.quadraticCurveTo(x+shW*1.8,hipY-2*s,x+shW+1*s,shY+2*s);
    ctx.closePath(); ctx.fill();
    for(let i=0;i<5;i++) star(x-shW+i*5.6*s,hipY+(i%2?2:9)*s,1.9*s,GOLD);
    ctx.restore();
  }
  if(c.id==="posie"){ ctx.save(); ctx.fillStyle=GOLD;
    rr(x-hiW,hipY-5*s,hiW*2,2.2*s,1.1*s); ctx.fill();
    ctx.fillStyle=c.s2; rr(x-2.2*s,hipY-6.4*s,4.4*s,5*s,1.4*s); ctx.fill(); ctx.restore(); }
  if(c.id==="zuzu"){ ctx.save(); ctx.globalAlpha=.85; ctx.fillStyle=c.trim;
    rr(x-shW*0.8,shY+13*s,3*s,10*s,1.5*s); ctx.fill();
    rr(x+shW*0.4,shY+16*s,2.4*s,7*s,1.2*s); ctx.fill(); ctx.restore(); }
  leg(0,false); arm(Math.PI,false);
  limb(x,shY-1*s,x,shY-5*s,5.0*s,4.8*s,c.skinSh,c.skinSh);
  const hg=ctx.createRadialGradient(x-hrx*0.4,headY-hry*0.45,hrx*0.1,x,headY,hrx*1.35);
  hg.addColorStop(0,c.skin); hg.addColorStop(.6,c.skin); hg.addColorStop(1,c.skinSh);
  ctx.fillStyle=hg; ctx.beginPath(); ctx.ellipse(x,headY,hrx,hry,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x-hrx*0.86,headY+hry*0.24);
  ctx.quadraticCurveTo(x,headY+hry*1.3,x+hrx*0.86,headY+hry*0.24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle=c.skinSh;
  ctx.beginPath(); ctx.ellipse(x+hrx*0.9,headY+hry*0.1,2.1*s,3.1*s,0,0,7); ctx.fill();
  drawHair(c,x,headY,hrx,hry,s);
  drawFace(c,x,headY,hrx,hry,s);
  ctx.restore();
}

function drawHair(c,x,hy,hrx,hry,s){
  const id=c.id, L=c.hairLt, D=c.hair;
  function mass(cx,cy,rx,ry,rot){
    const g=ctx.createLinearGradient(cx-rx,cy-ry,cx+rx*0.6,cy+ry);
    g.addColorStop(0,L); g.addColorStop(.55,D); g.addColorStop(1,D);
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(cx,cy,rx,ry,rot||0,0,7); ctx.fill();
  }
  if(id==="nova"){
    mass(x-hrx*0.92,hy-hry*0.98,hrx*0.62,hry*0.6,-0.3);
    mass(x+hrx*0.92,hy-hry*0.98,hrx*0.62,hry*0.6,0.3);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x,hy,hrx*1.04,hry*1.04,0,Math.PI,0); ctx.clip();
    mass(x,hy-hry*0.3,hrx*1.06,hry*0.92); ctx.restore();
    star(x-hrx*1.06,hy-hry*1.34,2.9*s,GOLD); star(x+hrx*1.06,hy-hry*1.34,2.9*s,GOLD);
  }
  if(id==="lumi"){
    mass(x-hrx*1.18,hy+hry*0.5,hrx*0.62,hry*2.1,-0.06);
    mass(x+hrx*1.14,hy+hry*0.45,hrx*0.54,hry*1.9,0.06);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x,hy,hrx*1.06,hry*1.06,0,Math.PI,0); ctx.clip();
    mass(x,hy-hry*0.3,hrx*1.1,hry*0.98); ctx.restore();
    ctx.fillStyle=L;
    ctx.beginPath(); ctx.ellipse(x-hrx*1.02,hy-hry*0.72,2.4*s,5*s,-0.5,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x+hrx*1.02,hy-hry*0.72,2.4*s,5*s,0.5,0,7); ctx.fill();
    const g=ctx.createLinearGradient(x,hy-hry*2.5,x,hy-hry*0.9);
    g.addColorStop(0,"#fff3cf"); g.addColorStop(.5,GOLD); g.addColorStop(1,"#d79a33");
    ctx.fillStyle=g; ctx.beginPath();
    ctx.moveTo(x+hrx*0.06,hy-hry*2.46); ctx.lineTo(x-hrx*0.3,hy-hry*0.98);
    ctx.lineTo(x+hrx*0.42,hy-hry*0.98); ctx.closePath(); ctx.fill();
    glow(x+hrx*0.06,hy-hry*2.2,13*s,"rgba(255,230,160,.9)",.5);
  }
  if(id==="mochi"){
    ctx.save(); ctx.globalAlpha=.75;
    const g=ctx.createRadialGradient(x-hrx*0.3,hy-hry*0.8,1,x,hy-hry*0.2,hrx*1.5);
    g.addColorStop(0,"#ffffff"); g.addColorStop(.45,L); g.addColorStop(1,D);
    ctx.fillStyle=g; ctx.beginPath();
    ctx.ellipse(x,hy-hry*0.18,hrx*1.16,hry*1.1,0,Math.PI,0); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha=.9;
    for(let i=0;i<3;i++){ const a=-0.9+i*0.9;
      ctx.fillStyle=i===1?CYAN:L;
      ctx.beginPath();
      ctx.ellipse(x+Math.sin(a)*hrx*0.7,hy-hry*1.1-Math.cos(a)*3*s,1.9*s,5.2*s,a,0,7); ctx.fill(); }
    ctx.restore();
    glow(x,hy-hry*0.4,16*s,"rgba(120,230,255,.8)",.4);
  }
  if(id==="posie"){
    mass(x,hy-hry*0.26,hrx*1.12,hry*1.04);
    mass(x-hrx*1.0,hy+hry*0.3,hrx*0.44,hry*1.0,-0.1);
    mass(x+hrx*1.0,hy+hry*0.3,hrx*0.44,hry*1.0,0.1);
    ctx.save();
    ctx.fillStyle=lg(x-hrx,hy-hry*1.5,x+hrx,hy-hry*0.6,"#a86bff",c.s2);
    ctx.beginPath(); ctx.ellipse(x,hy-hry*0.92,hrx*1.2,hry*0.56,-0.1,Math.PI,0); ctx.fill();
    rr(x-hrx*1.26,hy-hry*0.98,hrx*2.5,2.8*s,1.4*s); ctx.fill();
    ctx.fillStyle=GOLD; rr(x+hrx*0.5,hy-hry*1.22,4.6*s,2.2*s,1.1*s); ctx.fill();
    ctx.restore();
  }
  if(id==="zuzu"){
    mass(x,hy-hry*0.3,hrx*1.08,hry*0.98);
    [[-1,CYAN],[1,MAG]].forEach(function(p){ const d=p[0],cc=p[1];
      ctx.fillStyle=lg(x+d*hrx,hy,x+d*hrx,hy+hry*2.2,D,cc);
      rr(x+d*hrx*1.18-2.2*s,hy-hry*0.3,4.4*s,hry*2.3,2.2*s); ctx.fill(); });
    ctx.save(); ctx.strokeStyle="#2b2340"; ctx.lineWidth=4.4*s; ctx.lineCap="round";
    ctx.beginPath(); ctx.arc(x,hy-hry*0.16,hrx*1.3,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
    ctx.strokeStyle=CYAN; ctx.lineWidth=1.8*s;
    ctx.beginPath(); ctx.arc(x,hy-hry*0.16,hrx*1.3,Math.PI*1.16,Math.PI*1.84); ctx.stroke();
    ctx.restore();
    [-1,1].forEach(function(d){
      ctx.fillStyle=lg(x+d*hrx*1.3-4*s,hy-6*s,x+d*hrx*1.3+4*s,hy+6*s,"#3b3157","#1d1830");
      rr(x+d*hrx*1.32-4.4*s,hy-hry*0.46,8.8*s,hry*1.0,3.2*s); ctx.fill();
      circ(x+d*hrx*1.32,hy+hry*0.04,1.8*s,CYAN); });
  }
  if(id==="taffy"){
    mass(x,hy-hry*0.32,hrx*1.08,hry*0.96);
    ctx.save();
    const g=ctx.createLinearGradient(x-hrx*2.4,hy-hry*1.2,x,hy+hry*0.6);
    g.addColorStop(0,L); g.addColorStop(1,D);
    ctx.fillStyle=g; ctx.beginPath();
    ctx.moveTo(x-hrx*0.2,hy-hry*1.1);
    ctx.quadraticCurveTo(x-hrx*2.6,hy-hry*1.5,x-hrx*2.5,hy+hry*0.3);
    ctx.quadraticCurveTo(x-hrx*1.5,hy-hry*0.2,x-hrx*0.4,hy-hry*0.5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle=GOLD; rr(x-hrx*0.52,hy-hry*1.16,4.4*s,3.2*s,1.6*s); ctx.fill();
    ctx.restore();
    star(x+hrx*0.86,hy-hry*1.1,2.8*s,GOLD);
  }
  if(id==="sable"){
    mass(x,hy-hry*0.3,hrx*1.06,hry*0.96);
    ctx.save();
    ctx.fillStyle=lg(x-hrx*1.4,hy-hry*1.8,x+hrx*1.2,hy+hry*0.8,"#7a5ad0","#2a1750");
    ctx.beginPath();
    ctx.moveTo(x-hrx*1.42,hy+hry*0.5);
    ctx.quadraticCurveTo(x-hrx*1.5,hy-hry*1.9,x+hrx*0.1,hy-hry*1.72);
    ctx.quadraticCurveTo(x+hrx*1.5,hy-hry*1.5,x+hrx*1.4,hy+hry*0.5);
    ctx.quadraticCurveTo(x+hrx*0.9,hy-hry*0.42,x,hy-hry*0.52);
    ctx.quadraticCurveTo(x-hrx*0.9,hy-hry*0.42,x-hrx*1.42,hy+hry*0.5);
    ctx.closePath(); ctx.fill();
    for(let i=0;i<4;i++) star(x-hrx*1.1+i*hrx*0.62,hy-hry*(1.1+(i%2)*0.35),1.7*s,GOLD);
    ctx.restore();
  }
}

function drawFace(c,x,hy,hrx,hry,s){
  const blink=(t%300)<6;
  const ey=hy+hry*0.10, exo=hrx*0.46;
  if(c.id==="mochi"){
    ctx.save(); ctx.globalAlpha=.95;
    [-1,1].forEach(function(d){ circ(x+d*exo,ey,3.2*s,"#0e1c33");
      circ(x+d*exo-1*s,ey-1.1*s,1.2*s,CYAN) });
    ctx.restore(); return;
  }
  ctx.save(); ctx.globalAlpha=.8; ctx.strokeStyle=c.hair;
  ctx.lineWidth=1.8*s; ctx.lineCap="round";
  [-1,1].forEach(function(d){ ctx.beginPath();
    ctx.moveTo(x+d*exo-d*3.4*s,ey-5.6*s);
    ctx.quadraticCurveTo(x+d*exo,ey-7.0*s,x+d*exo+d*3.3*s,ey-5.4*s); ctx.stroke(); });
  ctx.restore();
  if(blink){
    ctx.save(); ctx.strokeStyle="#2e1b40"; ctx.lineWidth=2*s; ctx.lineCap="round";
    [-1,1].forEach(function(d){ctx.beginPath();
      ctx.arc(x+d*exo,ey-0.6*s,3.2*s,0.25,Math.PI-0.25);ctx.stroke()});
    ctx.restore();
  } else {
    [-1,1].forEach(function(d){
      const ex=x+d*exo;
      ctx.fillStyle="#fffafd"; ctx.beginPath();
      ctx.ellipse(ex,ey,3.6*s,4.0*s,d*0.12,0,7); ctx.fill();
      ctx.save(); ctx.clip();
      const ig=ctx.createLinearGradient(ex,ey-4*s,ex,ey+4*s);
      ig.addColorStop(0,c.tok); ig.addColorStop(1,"#3a1f5e");
      ctx.fillStyle=ig; ctx.beginPath();
      ctx.arc(ex+d*0.3*s,ey+0.5*s,2.8*s,0,7); ctx.fill();
      circ(ex+d*0.3*s,ey+0.7*s,1.5*s,"#1e1030");
      circ(ex-1.1*s,ey-1.5*s,1.15*s,"#ffffff");
      circ(ex+1.5*s,ey+1.6*s,0.6*s,"rgba(255,255,255,.75)");
      ctx.restore();
      ctx.strokeStyle="#2e1b40"; ctx.lineWidth=1.3*s; ctx.lineCap="round";
      ctx.beginPath(); ctx.moveTo(ex-3.6*s,ey-0.9*s);
      ctx.quadraticCurveTo(ex,ey-4.6*s,ex+3.6*s,ey-1.0*s); ctx.stroke();
    });
  }
  ctx.save(); ctx.globalAlpha=.2;
  circ(x-hrx*0.66,ey+4.4*s,2.7*s,"#ff8fc4");
  circ(x+hrx*0.66,ey+4.4*s,2.7*s,"#ff8fc4"); ctx.restore();
  ctx.save(); ctx.globalAlpha=.35; ctx.strokeStyle=c.skinSh; ctx.lineWidth=1.3*s;
  ctx.beginPath(); ctx.moveTo(x+1.2*s,ey+3.4*s); ctx.lineTo(x+0.2*s,ey+4.8*s); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.strokeStyle="#6d3752"; ctx.lineWidth=1.6*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(x-2.6*s,ey+7.0*s);
  ctx.quadraticCurveTo(x,ey+9.4*s,x+2.7*s,ey+6.8*s); ctx.stroke(); ctx.restore();
}

/* ---------------- DUMPLING SQUISHIES ---------------- */
const SQC=[["#fff0f6","#ffb8d8","#ff8ec0"],["#f4ecff","#cdb4ff","#a87ef0"],
           ["#eafff6","#a8ecd0","#6fd4ac"],["#fff4e2","#ffd49a","#f0ab5c"],
           ["#fff0f0","#ffb3b3","#f08a8a"],["#eef6ff","#b4d8ff","#7cb2f0"],
           ["#fdf2ff","#eab4ff","#c87ef0"]];
/* a plush dumpling: fat rounded belly, crimped pleat crown, tiny face */
function drawSq(s,x,y,scale){
  const k=scale||1, col=SQC[(s.hue||0)%7], b=Math.sin(t*0.06+(s.hue||0))*4*k, yy=y+b;
  shade(x,y+17*k,15*k,0.24);
  glow(x,yy,30*k,col[1],.22+Math.sin(t*0.09+(s.hue||0))*0.08);
  ctx.save();
  /* belly */
  const g=ctx.createRadialGradient(x-7*k,yy-4*k,1,x,yy+4*k,22*k);
  g.addColorStop(0,"#ffffff"); g.addColorStop(.42,col[0]); g.addColorStop(1,col[1]);
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(x-19*k,yy-3*k);
  ctx.bezierCurveTo(x-22*k,yy+14*k, x-11*k,yy+17*k, x,yy+17*k);
  ctx.bezierCurveTo(x+11*k,yy+17*k, x+22*k,yy+14*k, x+19*k,yy-3*k);
  ctx.closePath(); ctx.fill();
  /* crimped pleats along the top */
  for(let i=0;i<5;i++){
    const px=x-15*k+i*7.5*k, pr=5.6*k-Math.abs(i-2)*0.5*k;
    const pg=ctx.createRadialGradient(px-pr*0.4,yy-6*k-pr*0.4,1,px,yy-5*k,pr*1.5);
    pg.addColorStop(0,"#ffffff"); pg.addColorStop(.6,col[0]); pg.addColorStop(1,col[1]);
    ctx.fillStyle=pg;
    ctx.beginPath(); ctx.ellipse(px,yy-5*k,pr,pr*1.08,(i-2)*0.17,0,7); ctx.fill();
  }
  /* pleat seam */
  ctx.save(); ctx.globalAlpha=.3; ctx.strokeStyle=col[2]; ctx.lineWidth=1.3*k;
  ctx.beginPath(); ctx.moveTo(x-16*k,yy-2*k);
  ctx.quadraticCurveTo(x,yy+1.5*k,x+16*k,yy-2*k); ctx.stroke(); ctx.restore();
  /* face */
  circ(x-5.6*k,yy+5*k,2.7*k,"#3a2050"); circ(x+5.6*k,yy+5*k,2.7*k,"#3a2050");
  circ(x-6.4*k,yy+3.9*k,1*k,"#fff"); circ(x+4.8*k,yy+3.9*k,1*k,"#fff");
  ctx.strokeStyle="#3a2050"; ctx.lineWidth=1.5*k; ctx.lineCap="round";
  ctx.beginPath(); ctx.arc(x,yy+6.5*k,2.2*k,0.25,Math.PI-0.25); ctx.stroke();
  ctx.save(); ctx.globalAlpha=.45;
  circ(x-11.5*k,yy+7*k,3.1*k,col[2]); circ(x+11.5*k,yy+7*k,3.1*k,col[2]); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalAlpha=.45+Math.sin(t*0.1+(s.hue||0))*0.35;
  star(x+16*k,yy-14*k,4*k,GOLD); ctx.restore();
}

/* ---------------- input ---------------- */
const keys={};
const press=[];              /* listeners: fn(code) on fresh press */
const release=[];
addEventListener("keydown",function(e){
  const first=!keys[e.code]; keys[e.code]=true;
  if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault();
  if(first) press.forEach(function(f){f(e.code)});
});
addEventListener("keyup",function(e){
  keys[e.code]=false; release.forEach(function(f){f(e.code)});
});
const taps=[];               /* listeners: fn(p, phase) phase: down|up */
function toL(e){const r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
cv.addEventListener("pointerdown",function(e){e.preventDefault();
  taps.forEach(function(f){f(toL(e),"down",e.pointerId)})});
cv.addEventListener("pointerup",function(e){
  taps.forEach(function(f){f(toL(e),"up",e.pointerId)})});
cv.addEventListener("pointercancel",function(e){
  taps.forEach(function(f){f(toL(e),"up",e.pointerId)})});

/* ---------------- shared fx ---------------- */
let parts=[],rings=[];
function spark(x,y,c){parts.push({x:x,y:y,vx:(Math.random()-.5)*3.6,vy:-Math.random()*3-.6,
  life:30+Math.random()*28,c:c||"#fff",s:1.3+Math.random()*2.4})}
function burst(x,y,n,cols){for(let i=0;i<n;i++)spark(x,y,cols[i%cols.length])}
function ring(x,y,c,w){rings.push({x:x,y:y,r:8,max:110,c:c,w:w||5})}
function fxStep(){
  parts.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=0.12;p.life--});
  parts=parts.filter(function(p){return p.life>0});
  rings.forEach(function(r){r.r+=8});
  rings=rings.filter(function(r){return r.r<r.max});
}
function fxDraw(){
  rings.forEach(function(r){ctx.save();ctx.globalAlpha=Math.max(0,1-r.r/r.max)*.9;
    ctx.strokeStyle=r.c;ctx.lineWidth=r.w*(1-r.r/r.max)+1;
    ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke();ctx.restore()});
  parts.forEach(function(p){ctx.save();ctx.globalAlpha=Math.max(0,p.life/50);
    star(p.x,p.y,p.s*1.4,p.c);ctx.restore()});
}

/* ---------------- shared UI ---------------- */
function button(b,label,col,a,small){
  ctx.save(); ctx.globalAlpha=a===undefined?.95:a;
  glow(b.x,b.y,b.r*1.5,col,.3);
  circ(b.x,b.y,b.r,"rgba(62,30,98,.62)");
  ctx.strokeStyle=col; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r-2,0,7); ctx.stroke();
  const g=ctx.createRadialGradient(b.x-b.r*0.3,b.y-b.r*0.4,2,b.x,b.y,b.r);
  g.addColorStop(0,"rgba(255,255,255,.3)"); g.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(b.x,b.y,b.r-3,0,7); ctx.fill();
  ctx.fillStyle="#fff"; ctx.textAlign="center";
  ctx.font="800 "+(small?12:(b.r>40?18:13))+"px ui-rounded,Avenir,sans-serif";
  ctx.fillText(label,b.x,b.y+(b.r>40?6:4.5)); ctx.restore();
}
function inCircle(p,b){const dx=p.x-b.x,dy=p.y-b.y;return dx*dx+dy*dy<=b.r*b.r*1.3}
function inRect(p,r){return p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h}
function panel(x,y,w,h,r,a){
  ctx.save(); ctx.globalAlpha=a===undefined?.82:a;
  ctx.fillStyle="rgba(44,20,74,.78)"; rr(x,y,w,h,r); ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.3)"; ctx.lineWidth=1.6; rr(x,y,w,h,r); ctx.stroke();
  ctx.restore();
}
function label(s,x,y,size,col,align){
  ctx.save(); ctx.textAlign=align||"center"; ctx.fillStyle=col||"#fff";
  ctx.font="800 "+(size||18)+"px ui-rounded,Avenir,sans-serif";
  ctx.shadowColor="rgba(32,12,56,.8)"; ctx.shadowBlur=7;
  ctx.fillText(s,x,y); ctx.restore();
}
function bar(x,y,w,h,v,col){
  ctx.save();
  ctx.fillStyle="rgba(28,12,50,.6)"; rr(x,y,w,h,h/2); ctx.fill();
  const q=Math.max(0,Math.min(1,v));
  if(q>0){ ctx.fillStyle=col||GOLD; rr(x+2,y+2,(w-4)*q,h-4,(h-4)/2); ctx.fill(); }
  ctx.restore();
}

/* ---------------- gamepad: Switch Pro Controller / Joy-Cons over Bluetooth ----
   Nintendo pads pair with an iPad, Mac, Android or PC, so Nova can hold real
   controllers while the game runs on a TV or tablet.                          */
const padHeld={};
let padSeen=false, padCycle=0;
function padKey(code,down){
  if(down===!!padHeld[code])return;
  padHeld[code]=down;
  if(down){ if(!keys[code]){keys[code]=true; press.forEach(function(f){f(code)})} }
  else { keys[code]=false; release.forEach(function(f){f(code)}) }
}
function pollPads(){
  if(!navigator.getGamepads)return;
  let gs; try{gs=navigator.getGamepads()}catch(e){return}
  let l=false,r=false,u=false,d=false,act=false,pe=false,pq=false,bk=false,st=false,sl=false,sr=false,any=false;
  for(let i=0;i<gs.length;i++){
    const g=gs[i]; if(!g||!g.connected)continue; any=true;
    const b=g.buttons||[], ax=g.axes||[];
    const on=function(k){return b[k]&&b[k].pressed};
    const x=ax[0]||0, y=ax[1]||0, x2=ax[2]||0, y2=ax[3]||0;
    if(x<-0.38||x2<-0.38||on(14))l=true;
    if(x> 0.38||x2> 0.38||on(15))r=true;
    if(y<-0.38||y2<-0.38||on(12))u=true;
    if(y> 0.38||y2> 0.38||on(13))d=true;
    /* face buttons: bottom = jump / go; left = power; top = power 2 (in worlds that have them) */
    const ty=(typeof scene!=="undefined"&&scene==="play"&&typeof WORLDS!=="undefined")?WORLDS[world].type:"";
    const p1=ty==="platform"||ty==="quest"||ty==="race"||ty==="snow", p2=ty==="platform";
    if(on(0)||on(7)||on(6))act=true;
    if(on(2)){if(p1)pe=true;else act=true}
    if(on(3)){if(p2)pq=true;else act=true}
    if(on(1))bk=true;                                 /* the odd one out backs up      */
    if(on(9))st=true;
    if(on(4))sl=true;
    if(on(5))sr=true;
  }
  if(any)padSeen=true;
  padKey("ArrowLeft",l); padKey("ArrowRight",r);
  padKey("ArrowUp",u);   padKey("ArrowDown",d);
  padKey("Space",act);   padKey("Enter",st);
  padKey("Backspace",bk);
  padKey("KeyE",pe); padKey("KeyQ",pq);
  /* shoulders cycle the character in worlds that allow a swap */
  if(sl&&!padHeld.__sl){padCycle=(padCycle+6)%7; padKey("Digit"+(padCycle+1),true)}
  if(!sl&&padHeld.__sl)padKey("Digit"+(padCycle+1),false);
  if(sr&&!padHeld.__sr){padCycle=(padCycle+1)%7; padKey("Digit"+(padCycle+1),true)}
  if(!sr&&padHeld.__sr)padKey("Digit"+(padCycle+1),false);
  padHeld.__sl=sl; padHeld.__sr=sr;
}
addEventListener("gamepadconnected",function(){padSeen=true});

/* ---------------- fullscreen, for playing on a TV ---------------- */
let FSTIP=null;
function fsTip(s){FSTIP={s:s,t:0}}
function goBig(){
  const el=document.documentElement;
  if(document.fullscreenElement||document.webkitFullscreenElement){
    (document.exitFullscreen||document.webkitExitFullscreen||function(){}).call(document); return }
  let inApp=false;
  try{inApp=navigator.standalone||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: standalone)").matches}catch(e){}
  if(inApp){fsTip("ALREADY FULL SCREEN");return}
  let framed=false; try{framed=window.top!==window}catch(e){framed=true}
  const tip=function(){fsTip(framed?"OPEN THE GAME'S OWN WEBSITE FOR TV MODE":"TAP SHARE, THEN ADD TO HOME SCREEN FOR FULL SCREEN")};
  const req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(!req){tip();return}
  try{const p=req.call(el); if(p&&p.catch)p.catch(tip)}catch(e){tip()}
}
addEventListener("keydown",function(e){if(e.code==="KeyF")goBig()});
