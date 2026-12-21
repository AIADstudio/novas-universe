/* ===========================================================
   NOVA'S UNIVERSE — arcade layer: painted worlds, pets, juice,
   music, coins + power stars, race speed lines, big finishes
   =========================================================== */
"use strict";

/* ---------------- painted world backdrops ---------------- */
const THEME_ART={village:0,speedway:1,pasture:2,mall:3,stage:3,woods:4,garden:4,
                 snow:5,reef:5,aurora:6,night:6};
const vecBG=drawBG;
drawBG=function(theme,sx){
  const i=THEME_ART[theme], im=i===undefined?null:worldArt(i);
  if(!im){vecBG(theme,sx);return}
  const s=H/im.height, iw=Math.ceil(im.width*s);
  let off=((sx||0)*0.5)%(iw*2); if(off<0)off+=iw*2;
  for(let k=-1;k<3;k++){
    const x=k*iw-off;
    if(x>W||x+iw<0)continue;
    ctx.save();
    if(((k%2)+2)%2===1){ctx.translate(x+iw,0);ctx.scale(-1,1);ctx.drawImage(im,0,0,iw,H)}
    else ctx.drawImage(im,x,0,iw,H);
    ctx.restore();
  }
  if(theme==="night"||theme==="garden"){ctx.save();ctx.fillStyle="rgba(12,4,40,.35)";ctx.fillRect(0,0,W,H);ctx.restore()}
};
/* the map cards show each world's painting */
const vecCard=cardArt;
cardArt=function(th,x,y,w,h,tint){
  const i=THEME_ART[th], im=i===undefined?null:worldArt(i);
  if(!im){vecCard(th,x,y,w,h,tint);return}
  ctx.save(); cardPath(x,y,w,h); ctx.clip();
  const s=Math.max(w/im.width,h/im.height)*1.12, dw=im.width*s, dh=im.height*s;
  const pan=Math.sin(t*0.01+i)*Math.max(0,(dw-w)/2-4);
  ctx.drawImage(im,x+(w-dw)/2+pan,y+(h-dh)/2,dw,dh);
  const g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(14,6,32,.55)");
  ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
  ctx.restore();
};

/* ---------------- pets: every hero has an animal buddy ---------------- */
/* pals sheet order: bunny, kitten, pony, puppy, fox, seal, owl */
const PET={nova:3,lumi:2,mochi:5,posie:4,zuzu:1,taffy:0,sable:6};
const PETNAME=["Love","Turbo","Clover","Biscuit","Hazel","Pearl","Luna"];
function drawPet(c,x,y,sc,face,moving){
  const im=sheetSprite("pals",PET[c.id]); if(!im)return;
  const hop=moving?Math.abs(Math.sin(t*0.22))*9*sc:Math.abs(Math.sin(t*0.05))*2*sc;
  const hh=42*sc, ww=hh*im.w/im.h;
  shade(x,y+1,ww*0.36,0.25);
  ctx.save(); ctx.translate(x,y-hop); ctx.scale(face,1);
  ctx.drawImage(im.img,im.x,im.y,im.w,im.h,-ww/2,-hh,ww,hh); ctx.restore();
}
const PETF={key:"",x:0,y:0};
function petFollow(px,py,face,sc){
  const c=CHARS[who], key=scene+"|"+world+"|"+who+"|"+stage;
  sc=sc||1;
  const tx=px-face*50*sc, ty=py;
  if(PETF.key!==key||Math.abs(PETF.x-tx)>600){PETF.key=key;PETF.x=tx;PETF.y=ty}
  PETF.x+=(tx-PETF.x)*0.09; PETF.y+=(ty-PETF.y)*0.14;
  const mv=Math.abs(tx-PETF.x)>2.5;
  drawPet(c,PETF.x,PETF.y,sc,PETF.x<px?1:-1,mv);
}

/* ---------------- juice: shake + floating score pops ---------------- */
let shakeT=0, shakeA=0;
function shake(a,n){shakeA=Math.max(shakeA,a);shakeT=Math.max(shakeT,n||14)}
const POPS=[];
function popText(x,y,s,col,size){POPS.push({x:x,y:y,s:s,c:col||GOLD,z:size||22,life:70})}
function popsDraw(){
  for(let i=POPS.length-1;i>=0;i--){
    const p=POPS[i]; p.life--; p.y-=0.9;
    if(p.life<=0){POPS.splice(i,1);continue}
    const k=p.life>60?(70-p.life)/10:1;
    ctx.save(); ctx.globalAlpha=Math.min(1,p.life/24);
    ctx.translate(p.x,p.y); ctx.scale(0.6+k*0.4,0.6+k*0.4);
    ctx.font="900 "+p.z+"px ui-rounded,Avenir,sans-serif"; ctx.textAlign="center";
    ctx.lineWidth=5; ctx.strokeStyle="rgba(30,10,60,.9)"; ctx.strokeText(p.s,0,0);
    ctx.fillStyle=p.c; ctx.fillText(p.s,0,0); ctx.restore();
  }
}
/* big centre banner, e.g. STAGE CLEAR */
let BANNER=null;
function banner(s,col){BANNER={s:s,c:col||GOLD,t:0}}
function bannerDraw(){
  if(!BANNER)return;
  const b=BANNER; b.t++;
  if(b.t>110){BANNER=null;return}
  const k=b.t<14?b.t/14:(b.t>90?(110-b.t)/20:1);
  ctx.save(); ctx.globalAlpha=Math.max(0,k);
  ctx.fillStyle="rgba(20,8,44,.55)"; ctx.fillRect(0,H/2-58,W,104);
  ctx.translate(W/2,H/2+14); const z=1+Math.max(0,1-b.t/14)*0.8; ctx.scale(z,z);
  ctx.font="900 54px ui-rounded,Avenir,sans-serif"; ctx.textAlign="center";
  ctx.lineWidth=9; ctx.strokeStyle="rgba(40,10,70,.95)"; ctx.strokeText(b.s,0,0);
  const g=ctx.createLinearGradient(0,-40,0,6); g.addColorStop(0,"#fff6c8"); g.addColorStop(1,b.c);
  ctx.fillStyle=g; ctx.fillText(b.s,0,0); ctx.restore();
}

/* ---------------- music: real little songs, one per place ----------------
   Each track has its own key, tempo, chords, drum groove and lead sound.
   A song runs 40 bars (intro, verse, chorus, verse, chorus, break) with a
   melody written from the chords, so it doesn't loop every few seconds. */
const SCALES={maj:[0,2,4,5,7,9,11],mix:[0,2,4,5,7,9,10],dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],lyd:[0,2,4,6,7,9,11]};
const TRACKS={
 title:{bpm:98, key:60,sc:"maj",V:[0,5,3,4],C:[3,4,2,5],dr:"dream", lead:"bell", seed:11},
 map:  {bpm:108,key:65,sc:"lyd",V:[0,4,5,3],C:[3,0,4,4],dr:"pop",   lead:"bell", seed:23},
 w0:   {bpm:118,key:67,sc:"maj",V:[0,3,4,0],C:[5,3,0,4],dr:"pop",   lead:"chip", seed:31},
 w1:   {bpm:140,key:57,sc:"mix",V:[0,6,3,0],C:[5,3,6,4],dr:"drive", lead:"saw",  seed:47},
 w2:   {bpm:104,key:62,sc:"maj",V:[0,3,0,4],C:[3,0,4,0],dr:"shuffle",lead:"pluck",seed:53},
 w3:   {bpm:124,key:64,sc:"aeo",V:[0,5,2,6],C:[3,6,0,4],dr:"synth", lead:"saw",  seed:61},
 w4:   {bpm:92, key:62,sc:"dor",V:[0,3,0,3],C:[6,3,4,0],dr:"mystic",lead:"flute",seed:71},
 w5:   {bpm:112,key:58,sc:"maj",V:[0,5,1,4],C:[3,4,2,5],dr:"sleigh",lead:"bell", seed:83},
 w6:   {bpm:120,key:56,sc:"lyd",V:[0,1,5,4],C:[3,4,0,0],dr:"pop",   lead:"flute",seed:97}
};
const GROOVE={
 dream:  {k:[0,10],      s:[8],     h:[0,4,8,12],              hv:.5},
 pop:    {k:[0,6,8],     s:[4,12],  h:[0,2,4,6,8,10,12,14],    hv:.6},
 drive:  {k:[0,4,8,12],  s:[4,12],  h:[2,6,10,14,1,3,5,7,9,11,13,15],hv:.5},
 shuffle:{k:[0,8],       s:[4,12],  h:[0,3,4,7,8,11,12,15],    hv:.7},
 synth:  {k:[0,8,10],    s:[4,12],  h:[0,2,4,6,8,10,12,14],    hv:.6},
 mystic: {k:[0,10],      s:[],      h:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],hv:.3},
 sleigh: {k:[0,8],       s:[4,12],  h:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],hv:.55,bell:true}
};
const RHY=[[0,4,6,8,12],[0,2,4,8,10,12],[0,6,8,14],[0,4,8,10,12,14],[2,4,6,10,12],[0,3,6,8,12],[0,4,8,12]];
let musicOn=true, mSong="", mCalm=false, mStep=0, mNext=0, mEv=null, mLen=0, mSpb=0;
try{musicOn=localStorage.getItem("novaMusic")!=="off"}catch(e){}
function midi(n){return 440*Math.pow(2,(n-69)/12)}
const MUS={bus:null};
function musBus(){
  if(MUS.bus||!AC)return MUS.bus;
  try{
    const g=AC.createGain(); g.gain.value=0.5;
    const lp=AC.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=6500;
    g.connect(lp); lp.connect(AC.destination);
    const dl=AC.createDelay(); dl.delayTime.value=0.28; const fb=AC.createGain(); fb.gain.value=0.3;
    const wet=AC.createGain(); wet.gain.value=0.25; MUS.send=AC.createGain();
    MUS.send.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(lp);
    const n=AC.createBuffer(1,Math.floor(AC.sampleRate*0.4),AC.sampleRate), d=n.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    MUS.noise=n; MUS.bus=g;
  }catch(e){MUS.bus=null}
  return MUS.bus;
}
function mNote(f,dur,type,vol,t0,send,cut,att){
  const bus=musBus(); if(!bus)return;
  try{
    const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t0);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+(att||0.01));
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    let last=g;
    if(cut){const fl=AC.createBiquadFilter(); fl.type="lowpass"; fl.frequency.value=cut; g.connect(fl); last=fl}
    o.connect(g); last.connect(bus); if(send)last.connect(MUS.send);
    o.start(t0); o.stop(t0+dur+0.05);
  }catch(e){}
}
function mDrum(k,t0,v){
  const bus=musBus(); if(!bus)return;
  try{
    if(k==="k"){const o=AC.createOscillator(),g=AC.createGain(); o.type="sine";
      o.frequency.setValueAtTime(150,t0); o.frequency.exponentialRampToValueAtTime(45,t0+0.12);
      g.gain.setValueAtTime(0.22*v,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+0.28);
      o.connect(g); g.connect(bus); o.start(t0); o.stop(t0+0.3); return}
    const src=AC.createBufferSource(); src.buffer=MUS.noise;
    const fl=AC.createBiquadFilter(), g=AC.createGain();
    fl.type=k==="s"?"bandpass":"highpass"; fl.frequency.value=k==="s"?1800:(k==="b"?9000:7000);
    const d=k==="s"?0.16:(k==="b"?0.09:0.04), vol=(k==="s"?0.09:(k==="b"?0.045:0.03))*v;
    g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    src.connect(fl); fl.connect(g); g.connect(bus); if(k==="s")g.connect(MUS.send);
    src.start(t0); src.stop(t0+d+0.02);
  }catch(e){}
}
function buildSong(T,calm){
  let seed=T.seed; const rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  const sc=SCALES[T.sc], deg=function(d){const o=Math.floor(d/7);return T.key+sc[((d%7)+7)%7]+12*o};
  const G=GROOVE[T.dr];
  const parts=[["intro","V",4],["verse","V",8],["chorus","C",8],["verse","V",8],["chorus","C",8],["break","V",4]];
  const motif={};
  function makeMotif(prog){
    const bars=[]; let cur=7+prog[0];
    for(let b=0;b<4;b++){
      const ch=prog[b%prog.length], r=RHY[Math.floor(rnd()*RHY.length)], notes=[];
      r.forEach(function(st,i){
        if(st===0||st===8){const tones=[ch,ch+2,ch+4,ch+7,ch+9]; let best=tones[0];
          tones.forEach(function(x){if(Math.abs(x+7-cur)<Math.abs(best+7-cur))best=x}); cur=best+7}
        else cur+=[-2,-1,-1,1,1,2][Math.floor(rnd()*6)];
        cur=Math.max(5,Math.min(16,cur));
        const nx=i<r.length-1?r[i+1]:16; notes.push({st:st,d:cur,len:nx-st});
      });
      bars.push(notes);
    }
    const end=bars[3]; end.length=Math.max(1,end.length-1); end[end.length-1].len=16-end[end.length-1].st;
    end[end.length-1].d=7+prog[0];
    return bars;
  }
  motif.V=makeMotif(T.V); motif.C=makeMotif(T.C);
  const ev=[]; let bar=0;
  parts.forEach(function(pt){
    const prog=T[pt[1]], m=motif[pt[1]];
    for(let b=0;b<pt[2];b++,bar++){
      const ch=prog[b%4], base=bar*16, chorus=pt[0]==="chorus", intro=pt[0]==="intro"||pt[0]==="break";
      const add=function(st,fn){(ev[base+st]=ev[base+st]||[]).push(fn)};
      /* pad */
      [ch,ch+2,ch+4].forEach(function(d){add(0,{k:"pad",f:midi(deg(d)),len:16})});
      /* bass */
      if(!intro){[0,8].concat(T.dr==="drive"||T.dr==="synth"?[6,14]:[]).forEach(function(st){
        add(st,{k:"bass",f:midi(deg(ch)-24+(st===6||st===14?12:0)),len:st%8?2:5})})}
      else add(0,{k:"bass",f:midi(deg(ch)-24),len:14});
      /* drums */
      if(!calm&&!intro){
        G.k.forEach(function(st){add(st,{k:"dk"})});
        G.s.forEach(function(st){add(st,{k:"ds",v:chorus?1:0.75})});
        G.h.forEach(function(st){add(st,{k:G.bell?"db":"dh",v:G.hv*(st%4===2?1.2:0.8)})});
        if(chorus&&b===7)[10,12,13,14,15].forEach(function(st){add(st,{k:"ds",v:0.7})});
      } else if(!intro) [0,4,8,12].forEach(function(st){add(st,{k:"dh",v:0.35})});
      /* arpeggio */
      if(chorus||intro){const ar=[ch,ch+2,ch+4,ch+7];
        for(let st=0;st<16;st+=(T.bpm>125?2:1))if(st%2===0||chorus)add(st,{k:"arp",f:midi(deg(ar[(st/ (T.bpm>125?2:1))%4]+7)),len:1})}
      /* lead melody: the motif, nudged onto this bar's chord */
      if(!intro){
        const mb=m[b%4], shift=(pt[0]==="verse"&&bar>20&&b>=4)?2:0;
        mb.forEach(function(n){add(n.st,{k:"lead",f:midi(deg(n.d+(n.st===0||n.st===8?0:shift))),len:n.len})});
      }
    }
  });
  return {ev:ev,len:bar*16};
}
function musicTick(){
  if(!AC||!soundOn||!musicOn)return;
  const wk="w"+world;
  let want="map", calm=false;
  if(scene==="title")want="title";
  else if(scene==="town"||scene==="stages"){want=wk;calm=true}
  else if(scene==="play"||scene==="result")want=wk;
  if(want!==mSong||calm!==mCalm){
    mSong=want; mCalm=calm; const T=TRACKS[want]||TRACKS.map, S=buildSong(T,calm);
    mEv=S.ev; mLen=S.len; mStep=0; mSpb=60/T.bpm/4; mNext=AC.currentTime+0.08;
  }
  const T=TRACKS[mSong]||TRACKS.map, lt={bell:["sine",.05,0],chip:["square",.022,2600],saw:["sawtooth",.03,2400],pluck:["triangle",.06,0],flute:["sine",.055,0]}[T.lead];
  while(mNext<AC.currentTime+0.15){
    const swing=(T.dr==="shuffle"&&mStep%2===1)?mSpb*0.33:0, t0=mNext+swing;
    (mEv[mStep%mLen]||[]).forEach(function(e){
      if(e.k==="pad"){mNote(e.f,e.len*mSpb*0.95,"triangle",0.012,t0,true,1800,0.25);mNote(e.f*1.004,e.len*mSpb*0.95,"sine",0.01,t0,false,0,0.3)}
      else if(e.k==="bass")mNote(e.f,e.len*mSpb,"triangle",0.07,t0,false,900,0.01);
      else if(e.k==="arp")mNote(e.f,mSpb*1.6,"sine",0.018,t0,true,0,0.005);
      else if(e.k==="lead"){const d=Math.min(e.len,6)*mSpb*0.92, v=mCalm?lt[1]*0.6:lt[1];
        mNote(e.f,d,lt[0],v,t0,true,lt[2],0.02);
        if(T.lead==="bell")mNote(e.f*2,d*0.5,"sine",v*0.25,t0,false,0,0.005)}
      else if(e.k==="dk")mDrum("k",t0,1);
      else if(e.k==="ds")mDrum("s",t0,e.v||1);
      else if(e.k==="dh")mDrum("h",t0,e.v||1);
      else if(e.k==="db")mDrum("b",t0,e.v||1);
    });
    mStep++; mNext+=mSpb;
  }
}

/* ---------------- platformer: coins, power star, big goal ---------------- */
(function(){
  const P0=MODE_platform, oInit=P0.init, oUpd=P0.update, oDraw=P0.draw;
  P0.init=function(){
    oInit.call(this);
    M.coins=[]; M.cn=0; M.combo=0; M.comboT=0; M.starT=0; M.cleared=false;
    M.solid.forEach(function(s){
      if(s.w<120)return;
      for(let x=s.x+50;x<s.x+s.w-40;x+=96)
        if(x<M.goal-60)M.coins.push({x:x,y:s.y-54,got:false,ph:x*0.01});
    });
    /* arcs of coins over gaps */
    for(let i=0;i<M.solid.length-1;i++){
      const a=M.solid[i], b=M.solid[i+1], gx=a.x+a.w, gw=b.x-gx;
      if(gw>40&&gw<420)for(let k=0;k<5;k++){
        const f=(k+0.5)/5; M.coins.push({x:gx+gw*f,y:Math.min(a.y,b.y)-70-Math.sin(f*Math.PI)*70,got:false,ph:k})}
    }
    /* one power star per stage, halfway along */
    const mid=M.solid[Math.floor(M.solid.length/2)];
    M.pstar={x:mid.x+mid.w/2,y:mid.y-120,got:false};
  };
  P0.update=function(){
    oUpd.call(this);
    if(scene!=="play"||!M.coins)return;
    const P=M.P, cx=P.x, cy=P.y+P.h/2;
    if(M.comboT>0){M.comboT--; if(M.comboT===0)M.combo=0}
    M.coins.forEach(function(c){
      if(c.got)return;
      const r=M.starT>0?150:34;
      if(Math.abs(c.x-cx)<r&&Math.abs(c.y-cy)<r+12){
        c.got=true; M.cn++; M.combo=Math.min(8,M.combo+1); M.comboT=70;
        burst(c.x,c.y,6,[GOLD,"#fff"]);
        popText(c.x-M.cam,c.y-10,M.combo>1?"+"+(10*M.combo)+"  x"+M.combo:"+10",M.combo>=8?MAG:GOLD,M.combo>=8?26:20);
        tone(988+M.combo*60,0.07,"square",0.03);
      }
    });
    if(M.pstar&&!M.pstar.got&&Math.abs(M.pstar.x-cx)<46&&Math.abs(M.pstar.y-cy)<60){
      M.pstar.got=true; M.starT=480; shake(6,16);
      ring(M.pstar.x,M.pstar.y,GOLD,10); banner("SUPER STAR!",GOLD);
      [523,659,784,1047,1319].forEach(function(f,i){tone(f,0.14,"square",0.04,i*0.06)});
    }
    if(M.starT>0){M.starT--; if(t%2===0)spark(P.x,P.y+P.h/2,[GOLD,MAG,CYAN][t%3])}
  };
  P0.draw=function(){
    oDraw.call(this);
    if(!M.coins)return;
    ctx.save(); ctx.translate(-M.cam,0);
    M.coins.forEach(function(c){
      if(c.got||c.x<M.cam-40||c.x>M.cam+W+40)return;
      const sx=Math.abs(Math.cos(t*0.06+c.ph)), y=c.y+Math.sin(t*0.05+c.ph)*4;
      glow(c.x,y,20,GOLD,.35);
      ctx.save(); ctx.translate(c.x,y); ctx.scale(Math.max(0.15,sx),1);
      ctx.fillStyle=lg(0,-12,0,12,"#fff3b0","#e0a020"); ctx.beginPath(); ctx.arc(0,0,12,0,7); ctx.fill();
      ctx.strokeStyle="#b8781a"; ctx.lineWidth=2; ctx.stroke();
      star(0,0,6,"#fff8d8"); ctx.restore();
    });
    if(M.pstar&&!M.pstar.got){
      const y=M.pstar.y+Math.sin(t*0.07)*8;
      glow(M.pstar.x,y,60,GOLD,.7);
      ctx.save(); ctx.translate(M.pstar.x,y); ctx.rotate(Math.sin(t*0.05)*0.3);
      star(0,0,24,GOLD); star(0,0,12,"#fff"); ctx.restore();
    }
    ctx.restore();
    /* hud: coins + combo */
    panel(180,18,150,46,23);
    ctx.save(); circ(208,41,11,GOLD); star(208,41,6,"#fff8d8"); ctx.restore();
    label(String(M.cn),232,49,21,"#fff","left");
    if(M.combo>1)label("x"+M.combo,300,49,19,M.combo>=8?MAG:GOLD);
    if(M.starT>0)label("SUPER STAR  "+Math.ceil(M.starT/60),W/2,120,18,GOLD);
  };
})();

/* ---------------- powers: every hero has 2, all 14 different ---------------- */
PLAT_BTN.power2={x:792,y:380,r:34};
let HGROW=1;
const drawCharG=drawChar;
drawChar=function(c,x,y,sc,face,sq,walk,air,sqz){
  if(HGROW!==1&&c===CHARS[who])sc*=HGROW;
  return drawCharG(c,x,y,sc,face,sq,walk,air,sqz);
};
function castFX(name,col,x,y){
  const sx=x-(M.cam||0);
  popText(sx,y-70,name.toUpperCase()+"!",col,26);
  ring(x,y,col,10); ring(x,y,"#fff",6);
  burst(x,y,26,[col,"#fff",GOLD]);
  shake(4,10); M.flashT=8; M.flashC=col;
  [0,4,7,12].forEach(function(n,i){tone(523*Math.pow(2,n/12),0.12,"triangle",0.04,i*0.05)});
}
(function(){
  const P0=MODE_platform, oPow=P0.power, oPress=P0.press, oTap=P0.tap, oUpd=P0.update, oDraw=P0.draw, oInit=P0.init;
  P0.init=function(){
    oInit.call(this);
    M.cool2=0; M.magT=0; M.flyT=0; M.glideT=0; M.bigT=0; M.springs=[]; M.waves=[]; M.flashT=0; M.fx2=[];
  };
  /* power 1: same idea as before, now stronger and with a big show */
  P0.power=function(){
    const P=M.P, c=CHARS[who], id=c.id, c0=P.cool, nb=M.br.length, ns=M.st.length;
    oPow.call(this);
    if(P.cool<=c0)return;
    if(id==="lumi")M.br.slice(nb).forEach(function(b){b.life=640});
    if(id==="posie"){M.st.slice(ns).forEach(function(b){b.life=760});
      const l=M.st[M.st.length-1]; if(l)M.st.push({x:l.x+P.face*62,w:68,y:l.y-52,h:18,life:760,born:t})}
    if(id==="zuzu")M.frag.forEach(function(b){if(b.alive&&Math.hypot(b.x+b.w/2-P.x,b.y+b.h/2-(P.y+P.h/2))<260){
      b.alive=false;burst(b.x+b.w/2,b.y+b.h/2,20,[CYAN,"#fff"])}});
    if(id==="taffy")P.dash=40;
    if(id==="sable")M.lightT=560;
    if(id==="nova"){M.flyT=330;P.vy=-7;P.ground=false;P.cool=420;M.fx2.push({k:"hearts",x:P.x,y:P.y+P.h,life:40})}
    if(id==="mochi"&&!P.squish)return;
    castFX(c.power,c.tok,P.x,P.y+P.h/2);
  };
  /* power 2: brand new for each hero */
  P0.power2=function(){
    const P=M.P, c=CHARS[who], id=c.id;
    if(M.cool2>0||scene!=="play")return;
    if(id==="nova"){M.magT=420;M.cool2=300}
    else if(id==="lumi"){M.glideT=240;P.vy=-9;P.ground=false;M.cool2=260}
    else if(id==="mochi"){M.bigT=420;P.squish=false;M.cool2=320}
    else if(id==="posie"){
      M.springs.push({x:P.x+P.face*70,y:P.y+P.h,born:t,life:540,sq:0});
      if(M.springs.length>2)M.springs.shift(); M.cool2=120}
    else if(id==="zuzu"){M.waves.push({x:P.x+P.face*30,y:P.y+P.h/2,f:P.face,life:70});M.cool2=90}
    else if(id==="taffy"){P.dash=26;P.vy=-11;P.ground=false;M.cool2=150}
    else if(id==="sable"){
      const sol=this.solids(); let x=P.x, ok=x;
      for(let k=0;k<22;k++){x+=P.face*10;
        const hit=sol.some(function(b){return x+P.w/2>b.x&&x-P.w/2<b.x+b.w&&P.y+P.h>b.y&&P.y<b.y+b.h});
        if(hit||x<P.w/2||x>M.width-P.w/2)break; ok=x}
      for(let k=0;k<10;k++)M.fx2.push({k:"star",x:P.x+(ok-P.x)*k/10,y:P.y+P.h/2+Math.sin(k)*8,life:30+k*2});
      P.x=ok; P.vy=Math.min(P.vy,-2); M.cool2=110}
    castFX(c.power2,c.tok,P.x,P.y+P.h/2);
  };
  P0.press=function(code){
    if(code==="KeyQ"||code==="KeyR"){this.power2();return}
    oPress.call(this,code);
  };
  P0.tap=function(p,ph,id){
    if(ph!=="up"&&M.P&&inCircle(p,PLAT_BTN.power2)){this.power2();M.held[id]="p2";return}
    oTap.call(this,p,ph,id);
  };
  P0.update=function(){
    const P=M.P;
    if(M.cool2>0)M.cool2--; if(M.flashT>0)M.flashT--;
    oUpd.call(this);
    if(scene!=="play"||!M.P)return;
    const cx=P.x, cy=P.y+P.h/2;
    /* Heart Magnet: coins and squishies fly to her */
    if(M.magT>0){M.magT--;
      (M.coins||[]).forEach(function(c){if(c.got)return;const dx=cx-c.x,dy=cy-c.y;
        if(dx*dx+dy*dy<320*320){c.x+=dx*0.12;c.y+=dy*0.12}});
      M.sq.forEach(function(s){if(s.got)return;const dx=cx-s.x,dy=cy-s.y;
        if(dx*dx+dy*dy<320*320){s.x+=dx*0.08;s.y+=dy*0.08}});
      if(t%4===0)M.fx2.push({k:"heart",x:cx+(Math.random()-.5)*60,y:cy-30,life:34})}
    /* Flying: Nova's wings hold her up, tap jump to climb */
    if(M.flyT>0){M.flyT--; if(M.flyT>300)P.vy=-6.5; else if(P.vy>0.35)P.vy=0.35; P.ground=false;
      if(t%3===0)M.fx2.push({k:"heart",x:P.x-P.face*16,y:P.y+P.h*0.5,life:30})}
    /* Rainbow Glide: float down slowly */
    if(M.glideT>0){M.glideT--; if(!P.ground&&P.vy>1.1)P.vy=1.1;
      if(t%2===0)M.fx2.push({k:"rb",x:P.x-P.face*14,y:P.y+P.h*0.6,life:40})}
    /* Giant Mochi: big, smashes crystal blocks, grabs coins from further away */
    if(M.bigT>0){M.bigT--;
      M.frag.forEach(function(b){if(b.alive&&Math.abs(b.x+b.w/2-cx)<b.w/2+60&&Math.abs(b.y+b.h/2-cy)<b.h/2+70){
        b.alive=false;burst(b.x+b.w/2,b.y+b.h/2,24,[CYAN,"#fff",VIOLET]);shake(5,10)}});
      (M.coins||[]).forEach(function(c){if(!c.got&&Math.abs(c.x-cx)<70&&Math.abs(c.y-cy)<80){c.x=cx;c.y=cy}})}
    /* Flower Spring: super bounce */
    M.springs=M.springs.filter(function(s){return t-s.born<s.life});
    M.springs.forEach(function(s){if(s.sq>0)s.sq--;
      if(P.vy>=0&&Math.abs(P.x-s.x)<34&&Math.abs(P.y+P.h-s.y)<20){
        P.vy=-19.5;P.ground=false;s.sq=14;burst(s.x,s.y-20,16,["#ff97cc","#fff",GOLD]);tone(392,0.18,"sine",0.05,0,880)}});
    /* Sound Wave: flies forward, breaks crystals, collects coins */
    M.waves.forEach(function(w){w.life--;w.x+=w.f*11;
      M.frag.forEach(function(b){if(b.alive&&w.x>b.x-20&&w.x<b.x+b.w+20&&Math.abs(w.y-(b.y+b.h/2))<90){
        b.alive=false;burst(b.x+b.w/2,b.y+b.h/2,20,[CYAN,"#fff"])}});
      (M.coins||[]).forEach(function(c){if(!c.got&&Math.abs(c.x-w.x)<26&&Math.abs(c.y-w.y)<80){c.x=cx;c.y=cy}})});
    M.waves=M.waves.filter(function(w){return w.life>0});
    /* Candy Rocket trail */
    if(CHARS[who].id==="taffy"&&P.dash>0&&M.cool2>100)M.fx2.push({k:"candy",x:P.x,y:P.y+P.h*0.6,life:36,h:t%6});
    M.fx2.forEach(function(f){f.life--}); M.fx2=M.fx2.filter(function(f){return f.life>0});
  };
  P0.draw=function(){
    HGROW=M.bigT>0?(M.bigT<30?1+0.5*M.bigT/30:1.5):1;
    oDraw.call(this);
    HGROW=1;
    if(!M.P||!M.fx2)return;
    const P=M.P;
    ctx.save(); ctx.translate(-M.cam,0);
    M.springs.forEach(function(s){
      const k=s.sq>0?0.6:1, fade=Math.min(1,(s.life-(t-s.born))/40);
      ctx.save(); ctx.globalAlpha=fade; glow(s.x,s.y-20,46,"rgba(255,150,210,.7)",.45);
      ctx.strokeStyle="#5fe8b0"; ctx.lineWidth=4; ctx.beginPath();
      for(let i=0;i<=4;i++){const yy=s.y-i*7*k; ctx.lineTo(s.x+(i%2?9:-9),yy)} ctx.stroke();
      const fy=s.y-30*k;
      for(let i=0;i<6;i++){const a=i*Math.PI/3+t*0.03; ctx.fillStyle=i%2?"#ff97cc":"#ffc0e0";
        ctx.beginPath(); ctx.ellipse(s.x+Math.cos(a)*11,fy+Math.sin(a)*6,10,6,a,0,7); ctx.fill()}
      circ(s.x,fy,7,GOLD); ctx.restore()});
    M.waves.forEach(function(w){
      ctx.save(); ctx.globalCompositeOperation="lighter"; ctx.globalAlpha=Math.min(1,w.life/20);
      for(let i=0;i<3;i++){ctx.strokeStyle=i%2?"#fff":CYAN; ctx.lineWidth=6-i*1.5;
        ctx.beginPath(); ctx.arc(w.x-w.f*i*16,w.y,40-i*6,w.f>0?-1.1:Math.PI-1.1,w.f>0?1.1:Math.PI+1.1,false); ctx.stroke()}
      ctx.restore()});
    M.fx2.forEach(function(f){
      ctx.save(); ctx.globalAlpha=Math.min(1,f.life/20);
      if(f.k==="heart"||f.k==="hearts"){const n=f.k==="hearts"?5:1;
        for(let i=0;i<n;i++){const hx=f.x+(n>1?(i-2)*18:0), hy=f.y-(40-f.life)*(n>1?1.6:1.2);
          ctx.fillStyle="#ff5aa8"; ctx.save(); ctx.translate(hx,hy); ctx.beginPath();
          ctx.moveTo(0,7);ctx.bezierCurveTo(-12,-2,-7,-11,0,-4);ctx.bezierCurveTo(7,-11,12,-2,0,7);ctx.fill(); ctx.restore()}}
      else if(f.k==="rb"){["#ff3f96","#ffe066","#5fe8b0","#49e8ff","#a06bff"].forEach(function(cc,i){
        ctx.fillStyle=cc; ctx.fillRect(f.x-6,f.y-10+i*4,12,4)})}
      else if(f.k==="star"){ctx.globalCompositeOperation="lighter"; glow(f.x,f.y,22,GOLD,.6); star(f.x,f.y,7,"#fff8d8")}
      else if(f.k==="candy"){circ(f.x,f.y,7,["#ff6fb5","#ffe066","#5fe8ff"][f.h%3]); circ(f.x-2,f.y-2,2.5,"#fff")}
      ctx.restore()});
    if(M.magT>0){ctx.save(); ctx.globalAlpha=.25+.15*Math.sin(t*0.2); ctx.strokeStyle="#ff5aa8"; ctx.lineWidth=3;
      ctx.setLineDash([8,10]); ctx.lineDashOffset=t; ctx.beginPath(); ctx.arc(P.x,P.y+P.h/2,120+Math.sin(t*0.1)*10,0,7); ctx.stroke(); ctx.restore()}
    ctx.restore();
    if(M.flashT>0){ctx.save(); ctx.globalAlpha=M.flashT/8*0.35; ctx.fillStyle="#fff"; ctx.fillRect(0,0,W,H); ctx.restore()}
    /* power 2 button with a filling ring while it charges */
    const c=CHARS[who], b=PLAT_BTN.power2, rdy=M.cool2<=0;
    button(b,"POWER 2",rdy?c.tok:"#6a5a84",rdy?1:.5,true);
    if(!rdy){ctx.save(); ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.beginPath();
      ctx.arc(b.x,b.y,b.r+3,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-M.cool2/320)); ctx.stroke(); ctx.restore()}
    /* which powers this hero has */
    label(c.power2.toUpperCase(),b.x,b.y-b.r-8,12,"#fff");
    const pb=PLAT_BTN.power; label(c.power.toUpperCase(),pb.x-pb.r-6,pb.y+5,12,"#fff","right");
    let tm=M.magT||M.glideT||M.bigT, fl=M.flyT>0;
    if(fl){const pb2=PLAT_BTN.power; bar(pb2.x-50,pb2.y-pb2.r-22,100,8,M.flyT/330,c.tok)}
    if(tm>0)bar(b.x-50,b.y-b.r-34,100,8,tm/420,c.tok);
  };
})();

/* ---------------- race: speed lines + finish fireworks ---------------- */
(function(){
  const R=MODE_race, oDraw=R.draw, oUpd=R.update;
  R.update=function(){
    const wasDone=M.done, b=M.boost, it=M.item;
    oUpd.call(this);
    if(M.boost>b+20)shake(3,10);
    if(M.bumpT===16)shake(7,14);
    if(!wasDone&&M.done){banner(M.place===1?"1ST PLACE!":"FINISH!",M.place===1?GOLD:CYAN);shake(5,20)}
  };
  R.draw=function(){
    oDraw.call(this);
    const sp=M.v/(M.maxV||1);
    if(sp>0.9||M.boost>0){
      ctx.save(); ctx.strokeStyle="rgba(255,255,255,"+(M.boost>0?.55:.25)+")"; ctx.lineWidth=2;
      for(let i=0;i<(M.boost>0?26:12);i++){
        const a=(i*137.5+t*7)%360*Math.PI/180, r0=120+((i*53+t*23)%260), r1=r0+60+(M.boost>0?80:30);
        ctx.beginPath(); ctx.moveTo(W/2+Math.cos(a)*r0,260+Math.sin(a)*r0*0.6);
        ctx.lineTo(W/2+Math.cos(a)*r1,260+Math.sin(a)*r1*0.6); ctx.stroke();
      }
      ctx.restore();
    }
    if(M.drift>60&&t%3===0)popText(W/2+(M.driftDir||1)*60,430,"+","#ffe066",20);
  };
})();

/* ---------------- frame wrapper: shake, pops, banner, music, sound button ---------------- */
const baseFrame=frame;
frame=function(){
  const sx=shakeT>0?(Math.random()-.5)*shakeA*2:0, sy=shakeT>0?(Math.random()-.5)*shakeA*2:0;
  if(shakeT>0){shakeT--; if(shakeT===0)shakeA=0}
  ctx.save(); ctx.translate(sx,sy);
  baseFrame();
  ctx.restore();
  popsDraw(); bannerDraw();
  try{musicTick()}catch(e){}
};
/* KeyN toggles the music on its own */
press.push(function(code){
  if(code==="KeyN"){musicOn=!musicOn;try{localStorage.setItem("novaMusic",musicOn?"on":"off")}catch(e){}}
});

/* =========================================================
   STARMAP — painted worlds, their hero + pet, glowing trail
   ========================================================= */
function portalOf(i){const d=doorBox(i);return {x:d.x+d.w-64,y:d.y+64,r:58}}
function mapPath(){
  const pts=[]; for(let i=0;i<7;i++){const q=portalOf(i);pts.push({x:q.x,y:q.y})}
  return pts;
}
function mapTrail(){
  const p=mapPath();
  ctx.save(); ctx.lineCap="round";
  function route(){ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
    for(let i=1;i<7;i++){const a=p[i-1],b=p[i];
      if(i===4)ctx.bezierCurveTo(a.x+120,a.y+90,b.x-160,b.y-90,b.x,b.y);
      else ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-26,b.x,b.y)}}
  ctx.globalCompositeOperation="lighter";
  route(); ctx.strokeStyle="rgba(255,120,210,.16)"; ctx.lineWidth=22; ctx.stroke();
  route(); ctx.strokeStyle="rgba(140,200,255,.22)"; ctx.lineWidth=10; ctx.stroke();
  route(); ctx.setLineDash([2,16]); ctx.lineDashOffset=-t*0.8;
  ctx.strokeStyle="rgba(255,240,200,.95)"; ctx.lineWidth=5; ctx.stroke();
  ctx.restore();
  /* comets running along the trail */
  for(let k=0;k<3;k++){
    const u=((t*0.004+k/3)%1)*6, i=Math.floor(u), f=u-i, a=p[i], b=p[i+1];
    const x=a.x+(b.x-a.x)*f, y=a.y+(b.y-a.y)*f-Math.sin(f*Math.PI)*(i===3?-40:20);
    ctx.save(); ctx.globalCompositeOperation="lighter";
    glow(x,y,26,"rgba(255,230,160,.9)",.9); circ(x,y,3.5,"#fff"); ctx.restore();
  }
}
function mapSky(){
  const im=worldArt(6);
  if(im){const s=Math.max(W/im.width,H/im.height)*1.15, dw=im.width*s, dh=im.height*s;
    ctx.drawImage(im,(W-dw)/2+Math.sin(t*0.004)*(dw-W)/2,(H-dh)/2,dw,dh)}
  else vecBG("night",t*0.3);
  ctx.save();
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"rgba(14,6,40,.72)"); g.addColorStop(.5,"rgba(20,8,52,.45)"); g.addColorStop(1,"rgba(10,4,30,.85)");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){const x=(i*157)%W, y=(i*83)%(H*0.9), tw=.3+.7*Math.abs(Math.sin(t*0.03+i));
    ctx.globalAlpha=tw*0.8; circ(x,y,i%7===0?2:1.1,"#fff")}
  ctx.restore();
}
drawCloset=function(){
  mapSky();
  /* title */
  const got=totalStars();
  ctx.save(); ctx.textAlign="center"; ctx.font="900 46px ui-rounded,Avenir,sans-serif";
  ctx.lineJoin="round"; ctx.lineWidth=10; ctx.strokeStyle="#2a0d55"; ctx.strokeText("STARMAP",W/2,66);
  const tg=ctx.createLinearGradient(0,30,0,70); tg.addColorStop(0,"#fff6c8"); tg.addColorStop(.5,"#ffc95c"); tg.addColorStop(1,"#ff7ac0");
  ctx.fillStyle=tg; ctx.fillText("STARMAP",W/2,66);
  ctx.globalCompositeOperation="lighter"; ctx.globalAlpha=.25+.15*Math.sin(t*0.06);
  ctx.fillStyle="#fff"; ctx.fillText("STARMAP",W/2,66); ctx.restore();
  star(W/2-150,52,12+Math.sin(t*0.1)*2,GOLD); star(W/2+150,52,12+Math.cos(t*0.1)*2,GOLD);
  const mw=300, mx=W/2-mw/2;
  ctx.save(); ctx.fillStyle="rgba(20,8,42,.75)"; rr(mx,84,mw,22,11); ctx.fill();
  const q=got/147; if(q>0){ctx.fillStyle=lg(mx,0,mx+mw,0,GOLD,MAG); rr(mx+3,87,Math.max(16,(mw-6)*q),16,8); ctx.fill()}
  ctx.strokeStyle="rgba(255,220,150,.6)"; ctx.lineWidth=2; rr(mx,84,mw,22,11); ctx.stroke(); ctx.restore();
  star(W/2-44,96,7,GOLD); label(got+" / 147",W/2+8,101,13,"#fff");
  mapTrail();
  for(let i=0;i<7;i++){
    const d=doorBox(i), wd=WORLDS[i], c=CHARS[i], foc=SF.map===i, po=portalOf(i);
    const bob=Math.sin(t*0.035+i*0.9)*3+(foc?-5:0);
    const cx=po.x, cy=po.y+bob, r=po.r*(foc?1.07:1);
    const done=prog[i].reduce(function(a,b){return a+(b>0?1:0)},0);
    const stars=prog[i].reduce(function(a,b){return a+b},0);
    /* outer glow */
    ctx.save(); ctx.globalCompositeOperation="lighter";
    glow(cx,cy,r*1.7,wd.tint[0],foc?.55:.28); ctx.restore();
    /* the painting, seen through a round portal */
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,r,0,7); ctx.clip();
    const im=worldArt(THEME_ART[wd.theme]);
    if(im){const s=Math.max(2*r/im.width,2*r/im.height)*1.25, dw=im.width*s, dh=im.height*s;
      ctx.drawImage(im,cx-dw/2+Math.sin(t*0.008+i)*(dw/2-r-2),cy-dh/2,dw,dh)}
    else vecCard(wd.theme,cx-r,cy-r,2*r,2*r,wd.tint[0]);
    /* slow swirl of light inside the portal */
    ctx.globalCompositeOperation="lighter";
    for(let k=0;k<6;k++){const a=t*0.01+k*Math.PI/3;
      ctx.globalAlpha=.07; ctx.fillStyle="#fff"; ctx.beginPath(); ctx.moveTo(cx,cy);
      ctx.arc(cx,cy,r,a,a+0.25); ctx.closePath(); ctx.fill()}
    ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1;
    const vg=ctx.createRadialGradient(cx,cy-r*0.3,r*0.2,cx,cy,r);
    vg.addColorStop(0,"rgba(255,255,255,.18)"); vg.addColorStop(.7,"rgba(255,255,255,0)"); vg.addColorStop(1,"rgba(20,6,46,.55)");
    ctx.fillStyle=vg; ctx.fillRect(cx-r,cy-r,2*r,2*r);
    ctx.restore();
    /* gold ring */
    ctx.save();
    ctx.lineWidth=foc?9:7; ctx.strokeStyle=lg(cx,cy-r,cx,cy+r,"#fff3c4","#d18a1e");
    ctx.beginPath(); ctx.arc(cx,cy,r+3,0,7); ctx.stroke();
    ctx.lineWidth=2; ctx.strokeStyle=wd.tint[0]; ctx.globalAlpha=.9;
    ctx.beginPath(); ctx.arc(cx,cy,r-3,0,7); ctx.stroke();
    if(foc){ctx.globalAlpha=.55+.45*Math.sin(t*0.15); ctx.strokeStyle=GOLD; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(cx,cy,r+12,0,7); ctx.stroke()}
    ctx.restore();
    /* 8 star studs that turn slowly round the ring */
    for(let k=0;k<8;k++){const a=t*0.006*(i%2?1:-1)+k*Math.PI/4;
      star(cx+Math.cos(a)*(r+3),cy+Math.sin(a)*(r+3),k%2?4:5.5,k%2?"#fff8d8":GOLD)}
    /* world number gem */
    const gx=cx-r*0.74, gy=cy-r*0.74;
    ctx.save(); ctx.fillStyle=lg(gx,gy-15,gx,gy+15,"#fff3c4","#e8952a"); ctx.beginPath(); ctx.arc(gx,gy,15,0,7); ctx.fill();
    ctx.strokeStyle="#5a2a10"; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
    label(String(i+1),gx,gy+6,16,"#4a1a08");
    /* genre chip on top of the ring */
    ctx.save(); ctx.font="800 11px ui-rounded,Avenir,sans-serif"; const kw=ctx.measureText(wd.kind).width+18;
    ctx.fillStyle="rgba(10,4,24,.85)"; rr(cx-kw/2,cy-r-13,kw,20,10); ctx.fill();
    ctx.strokeStyle=wd.tint[0]; ctx.lineWidth=1.5; rr(cx-kw/2,cy-r-13,kw,20,10); ctx.stroke(); ctx.restore();
    label(wd.kind,cx,cy-r+1,11,wd.tint[0]);
    /* ribbon banner with the name */
    ctx.save(); ctx.font="900 11px ui-rounded,Avenir,sans-serif";
    const nw=Math.max(104,ctx.measureText(wd.name).width+22), ry=cy+r-8;
    ctx.fillStyle=shadeHex(wd.tint[1]);
    ctx.beginPath(); ctx.moveTo(cx-nw/2-12,ry+2); ctx.lineTo(cx-nw/2+4,ry+2); ctx.lineTo(cx-nw/2+4,ry+20); ctx.lineTo(cx-nw/2-12,ry+20); ctx.lineTo(cx-nw/2-5,ry+11); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx+nw/2+12,ry+2); ctx.lineTo(cx+nw/2-4,ry+2); ctx.lineTo(cx+nw/2-4,ry+20); ctx.lineTo(cx+nw/2+12,ry+20); ctx.lineTo(cx+nw/2+5,ry+11); ctx.closePath(); ctx.fill();
    ctx.fillStyle=lg(0,ry-4,0,ry+18,wd.tint[0],shadeHex(wd.tint[1])); rr(cx-nw/2,ry-4,nw,22,6); ctx.fill();
    ctx.strokeStyle="rgba(255,240,200,.85)"; ctx.lineWidth=1.5; rr(cx-nw/2,ry-4,nw,22,6); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.lineJoin="round"; ctx.textAlign="center"; ctx.font="900 11px ui-rounded,Avenir,sans-serif";
    ctx.lineWidth=3; ctx.strokeStyle="rgba(20,6,40,.8)"; ctx.strokeText(wd.name,cx,ry+11); ctx.fillStyle="#fff"; ctx.fillText(wd.name,cx,ry+11); ctx.restore();
    /* 7 progress stars under the ribbon */
    for(let k=0;k<7;k++){const v=prog[i][k];
      ctx.save(); ctx.globalAlpha=v>0?1:.35; star(cx-39+k*13,ry+30,v>=3?6:4.6,v>=3?GOLD:(v>0?MINT:"#fff")); ctx.restore()}
    /* the hero who lives here, big, with her little pet at her feet */
    const hx=d.x+48, hy=d.y+d.h+2;
    ctx.save(); ctx.globalCompositeOperation="lighter"; glow(hx,hy-56,64,"rgba(255,200,255,.5)",foc?.45:.3); ctx.restore();
    drawChar(c,hx,hy,foc?1.0:0.92,1,false,foc?Math.sin(t*0.08)*0.3:0,0,0);
    drawPet(c,hx-34,hy+3,foc?0.82:0.74,1,foc);
    if(done===7){ctx.save();ctx.globalAlpha=.6+.4*Math.sin(t*0.1);star(cx+r*0.74,cy-r*0.74,12,GOLD);ctx.restore()}
    if(stars>0&&foc){label(String(stars),cx+r*0.74-8,cy-r*0.74+5,13,GOLD);star(cx+r*0.74+10,cy-r*0.74,6,GOLD)}
  }
  /* floating sparkles */
  ctx.save(); ctx.globalCompositeOperation="lighter";
  for(let i=0;i<18;i++){const x=(i*211+t*0.4*(1+i%3))%W, y=H-((i*97+t*0.6*(1+i%2))%H);
    ctx.globalAlpha=.4+.4*Math.sin(t*0.08+i); star(x,y,2+(i%3),i%2?"#ffd6f4":"#c9f2ff")}
  ctx.restore();
  drawMapExtras();
  if(msgT>0){ctx.save();ctx.globalAlpha=Math.min(1,msgT/30);label(msg,W/2,128,15,"#ffc1e4");ctx.restore()}
};
function shadeHex(h){const n=parseInt(h.slice(1),16);
  return "rgb("+Math.round(((n>>16)&255)*0.9)+","+Math.round(((n>>8)&255)*0.9)+","+Math.round((n&255)*0.9)+")"}

