/* =========================================================
   PHONE — Nova plays on a phone, sideways, by touch.
   Bigger buttons, easier taps, drawn arrows, readable words.
   ========================================================= */
const TOUCHY=("ontouchstart" in window)||((navigator.maxTouchPoints||0)>0);
/* arrows are drawn, not typed, so they never show as empty boxes */
const ARROWS={"◀":Math.PI,"▶":0,"▲":-Math.PI/2,"▼":Math.PI/2};
const buttonT=button;
button=function(b,lab,col,a,small){
  if(!(lab in ARROWS))return buttonT(b,lab,col,a,small);
  buttonT(b,"",col,a,small);
  const s=b.r*0.36, ang=ARROWS[lab];
  ctx.save(); ctx.globalAlpha=a===undefined?.95:a; ctx.translate(b.x,b.y); ctx.rotate(ang);
  ctx.fillStyle="#fff"; ctx.beginPath(); ctx.moveTo(s*1.1,0); ctx.lineTo(-s*0.7,-s); ctx.lineTo(-s*0.7,s); ctx.closePath();
  ctx.lineJoin="round"; ctx.lineWidth=4; ctx.strokeStyle="#fff"; ctx.stroke(); ctx.fill(); ctx.restore();
};
if(TOUCHY){
  /* spread the small arrow pads out so each arrow is a big target */
  QUEST_BTN.up.x=QUEST_BTN.down.x=110; QUEST_BTN.up.y=372; QUEST_BTN.down.y=496;
  QUEST_BTN.left.x=46; QUEST_BTN.right.x=174; QUEST_BTN.left.y=QUEST_BTN.right.y=434;
  QUEST_BTN.up.r=QUEST_BTN.down.r=QUEST_BTN.left.r=QUEST_BTN.right.r=38;
  /* grow every touch button as much as it can without bumping a neighbour */
  [PLAT_BTN,TOWN_BTN,SNOW_BTN,RACE_BTN,ARC_BTN,QUEST_BTN,SWIM_BTN].forEach(function(G){
    const bs=Object.keys(G).map(function(k){return G[k]}).filter(function(b){return b&&b.r});
    bs.forEach(function(b){b.r0=b.r});
    for(let add=12;add>=0;add--){
      bs.forEach(function(b){b.r=b.r0+add});
      let ok=true;
      for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){
        const a=bs[i],c=bs[j]; if(Math.hypot(a.x-c.x,a.y-c.y)<a.r+c.r+6)ok=false}
      if(ok)break;
    }
    bs.forEach(function(b){
      b.x=Math.max(b.r+6,Math.min(W-b.r-6,b.x)); b.y=Math.min(H-b.r-6,b.y)});
  });
  /* a little extra room around every tap target */
  inRect=function(p,r){return p.x>r.x-6&&p.x<r.x+r.w+6&&p.y>r.y-6&&p.y<r.y+r.h+6};
  /* no tiny words on a small screen */
  const labelT=label;
  label=function(s,x,y,size,col,align){return labelT(s,x,y,Math.max(size||18,12),col,align)};
  /* keyboard hints mean nothing on a phone: keep the world name and the back button */
  const hintT=hint;
  hint=function(){return hintT("")};
}

/* =========================================================
   ARCHERY, made easy for a 6-year-old on a phone:
   tap a target and the arrow flies to it. Bigger, slower
   targets, no wind, a few more arrows, more time.
   ========================================================= */
(function(){
  const C=MODE_contest, oInit=C.init, oUpd=C.update, oDraw=C.draw, oTap=C.tap, oFire=C.fire;
  if(TOUCHY){ARC_BTN.up.x=ARC_BTN.down.x=-999}       /* no aim arrows needed: tap to aim */
  ARC_BTN.shoot.r=Math.max(ARC_BTN.shoot.r,54);
  function aimPos(o){
    if(M.kind===1)return {x:o.x,y:o.y};
    return {x:o.x+o.bx,y:o.y+Math.sin(t*0.026+o.ph)*o.bob*13};
  }
  function live(){return M.kind===1?M.pops.slice():M.tg.filter(function(g){return !g.hit})}
  function nearestTo(x,y,maxD){
    let best=null,bd=maxD;
    live().forEach(function(o){const q=aimPos(o),dd=Math.hypot(q.x-x,q.y-y); if(dd<bd){bd=dd;best=o}});
    return best;
  }
  C.init=function(){
    oInit.call(this);
    M.wind=0; M.reload=0; M.idle=0;
    M.time=Math.round(M.time*1.3); M.timeMax=M.time;
    if(M.kind===0){M.maxShots+=3; M.tg.forEach(function(g){g.r+=14; g.bob*=0.45})}
    else if(M.kind===2){M.tg.forEach(function(g){g.r=Math.max(g.r,46)})}
    else {M.rate=Math.round(M.rate*1.2)}
  };
  /* every arrow gently steers into the target it was meant for */
  C.shootAt=function(o){
    if(M.done||M.reload>0||M.shots>=M.maxShots)return;
    const q=o?aimPos(o):null;
    if(q)M.ang=Math.max(-1.15,Math.min(0.28,Math.atan2(q.y-330,q.x-150)));
    M.pow=1; oFire.call(this);
    const a=M.arrows[M.arrows.length-1]; if(a)a.lock=o||null;
    M.reload=16; M.idle=0; tone(660,0.08,"triangle",0.05,0,990);
  };
  C.fire=function(){
    /* keyboard / controller: lock onto the target closest to where the bow points */
    let best=null,bd=0.5;
    live().forEach(function(o){const q=aimPos(o),d=Math.abs(Math.atan2(q.y-330,q.x-150)-M.ang); if(d<bd){bd=d;best=o}});
    this.shootAt(best);
  };
  C.tap=function(p,ph,id){
    if(ph==="down"&&!M.done){
      if(inCircle(p,ARC_BTN.shoot)){this.shootAt(nearestTo(W*0.65,280,2000));M.held[id]="x";return}
      if(p.x>230&&p.y>80){this.shootAt(nearestTo(p.x,p.y,150)||null);
        if(!M.arrows.length||!M.arrows[M.arrows.length-1].lock){
          const a=M.arrows[M.arrows.length-1]; if(a&&a.life===200){const ang=Math.atan2(p.y-330,p.x-150);
            a.vx=Math.cos(ang)*13; a.vy=Math.sin(ang)*13-2; M.ang=Math.max(-1.15,Math.min(0.28,ang))}}
        M.held[id]="x"; return}
    }
    if(ph!=="down"&&M.held[id]==="x"){delete M.held[id];return}
    oTap.call(this,p,ph,id);
  };
  C.update=function(){
    if(M.reload>0)M.reload--; M.idle++;
    M.arrows.forEach(function(a){
      if(!a.lock)return;
      const gone=M.kind===1?M.pops.indexOf(a.lock)<0:a.lock.hit;
      if(gone){a.lock=null;return}
      const q=aimPos(a.lock), dx=q.x-a.x, dy=q.y-a.y, d=Math.hypot(dx,dy)||1;
      a.vx+=(dx/d*12-a.vx)*0.22; a.vy+=(dy/d*12-a.vy)*0.22-0.15;
    });
    oUpd.call(this);
    if(M.kind===1)M.pops.forEach(function(b){if(!b.easy){b.easy=true;b.v*=0.6;b.r=34}});
  };
  C.draw=function(){
    oDraw.call(this);
    if(M.done)return;
    /* soft rings show what you can tap */
    live().forEach(function(o){const q=aimPos(o), r=(o.r||30)+16+Math.sin(t*0.12)*4;
      ctx.save(); ctx.globalAlpha=.35; ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.setLineDash([6,8]);
      ctx.beginPath(); ctx.arc(q.x,q.y,r,0,7); ctx.stroke(); ctx.restore()});
    if(M.idle<240||M.idle%240<120){ctx.save(); ctx.globalAlpha=.75+.25*Math.sin(t*0.12);
      label(TOUCHY?"TAP A TARGET TO SHOOT!":"SPACE SHOOTS  ·  ARROWS AIM",W/2,128,20,"#fff"); ctx.restore()}
  };
})();

/* a small note when full screen can't open here */
(function(){
  const of=frame;
  frame=function(){
    of();
    if(!FSTIP)return;
    FSTIP.t++; if(FSTIP.t>220){FSTIP=null;return}
    const a=Math.min(1,FSTIP.t/12,(220-FSTIP.t)/20);
    ctx.save(); ctx.globalAlpha=a; ctx.font="800 18px ui-rounded,Avenir,sans-serif";
    const w=Math.min(W-40,ctx.measureText(FSTIP.s).width+48);
    ctx.fillStyle="rgba(26,11,51,.92)"; rr(W/2-w/2,64,w,50,25); ctx.fill();
    ctx.strokeStyle="#ff8fd0"; ctx.lineWidth=2; rr(W/2-w/2,64,w,50,25); ctx.stroke();
    ctx.fillStyle="#ffd9f2"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(FSTIP.s,W/2,90);
    ctx.restore();
  };
})();

/* ---------- no text selection, copy menu or magnifier on a long press ----------
   iPhone treats a held finger as "select this", which grabbed the whole page and
   cancelled the button press. Stop the phone's own touch actions on the game; the
   game's own button presses (pointer events) still come through as before. */
(function(){
  function stop(e){ if(e.cancelable) e.preventDefault(); }
  ["touchstart","touchmove","touchend","touchcancel"].forEach(function(t){
    document.addEventListener(t,stop,{passive:false});
  });
  ["selectstart","contextmenu","dragstart","gesturestart","gesturechange","dblclick"].forEach(function(t){
    document.addEventListener(t,stop,{passive:false});
  });
  /* keep each finger's press tied to the game even if it slides off the edge */
  cv.addEventListener("pointerdown",function(e){
    try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  });
  /* the iPhone only lets sound start on a finger lift, so wake it there too */
  document.addEventListener("touchend",function(){
    try{
      audioWake();
      if(AC && AC.state==="suspended") AC.resume();
    }catch(err){}
  },{passive:true});
  /* clear anything that did get selected before this loaded */
  try{ var s=window.getSelection&&window.getSelection(); if(s&&s.removeAllRanges) s.removeAllRanges(); }catch(err){}
})();

/* ---------- keep the right-hand buttons clear of the host's badge ----------
   On the public website the host puts a small "Powered by" badge in the bottom-right
   corner of the screen, on top of the game. Lift the right-hand thumb buttons (jump,
   power, shoot...) above that corner, keeping a safe gap. Inside Claude there is no
   badge, so nothing moves there. Buttons only move while a badge is really on screen. */
(function(){
  var host=(typeof location!=="undefined"&&location.hostname)||"";
  if(!host || /claude/i.test(host)) return;
  var BADGE_W=170, BADGE_H=72;               /* screen points kept clear, from the corner */
  var GROUPS=[PLAT_BTN,TOWN_BTN,SNOW_BTN,RACE_BTN,ARC_BTN,QUEST_BTN];
  GROUPS.forEach(function(G){Object.keys(G).forEach(function(k){var b=G[k];
    if(b&&b.r&&b.y0===undefined)b.y0=b.y})});
  function place(){
    var r=cv.getBoundingClientRect(); if(!r||!r.width||!r.height) return;
    var vw=window.innerWidth, vh=window.innerHeight;
    var badge=false; try{ [].forEach.call(document.querySelectorAll("iframe"),function(f){
      var b=f.getBoundingClientRect(); if(b.width>0&&b.height>0&&b.right>vw-260&&b.bottom>vh-140) badge=true }) }catch(e){}
    var zl=(vw-BADGE_W-r.left)/r.width*W, zt=(vh-BADGE_H-r.top)/r.height*H;
    GROUPS.forEach(function(G){
      var right=Object.keys(G).map(function(k){return G[k]})
        .filter(function(b){return b&&b.r&&b.x>W/2});
      var need=0;
      if(badge) right.forEach(function(b){ if(b.x+b.r>zl) need=Math.max(need,b.y0+b.r-zt) });
      var top=Math.min.apply(null,right.map(function(b){return b.y0-b.r}));
      need=Math.max(0,Math.min(need,top-96));  /* never push past the top bar */
      right.forEach(function(b){ b.y=b.y0-need });
    });
  }
  window.addEventListener("resize",place);
  window.addEventListener("orientationchange",function(){setTimeout(place,300)});
  if(typeof setInterval==="function")setInterval(place,1000); place();
})();
