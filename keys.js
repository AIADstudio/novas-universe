/* =========================================================
   KEYBOARD — every world, menu and game works from a computer
   keyboard. Arrow keys move or pick, SPACE does the main thing,
   and a small key strip shows the keys when no touch is in use.
   ========================================================= */
(function(){
  const KB={used:false};
  addEventListener("keydown",function(){KB.used=true});
  addEventListener("pointerdown",function(e){ if(e&&e.pointerType==="touch")KB.used=false });

  /* a key held while the window loses focus never sends its "let go": let go of everything */
  function letGo(){ for(const k in keys) if(keys[k]){ keys[k]=false; release.forEach(function(f){f(k)}) } }
  addEventListener("blur",letGo);
  if(document.addEventListener) document.addEventListener("visibilitychange",function(){ if(document.hidden)letGo() });

  /* clicking the game gives it the keyboard (needed when it sits inside another page) */
  try{ cv.tabIndex=0; cv.style.outline="none"; }catch(e){}
  cv.addEventListener("pointerdown",function(e){
    if(e&&e.pointerType==="touch")return;
    try{ cv.focus({preventScroll:true}) }catch(err){}
    try{ window.focus() }catch(err){}
  });
  try{ setTimeout(function(){ try{cv.focus({preventScroll:true})}catch(e){} },300) }catch(e){}
  /* keys that would scroll or move the page do nothing to the page */
  addEventListener("keydown",function(e){
    if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","PageUp","PageDown","Home","End","Backspace"].indexOf(e.code)>=0
       && e.preventDefault) e.preventDefault();
  });

  /* ---------- pick-with-arrows for the games that used number keys only ---------- */
  function ringAt(x,y,r){
    ctx.save(); ctx.strokeStyle=GOLD; ctx.lineWidth=5; ctx.globalAlpha=.6+Math.sin(t*0.18)*0.4;
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); ctx.restore();
  }
  function boxAt(b){
    ctx.save(); ctx.strokeStyle=GOLD; ctx.lineWidth=5; ctx.globalAlpha=.6+Math.sin(t*0.18)*0.4;
    rr(b.x-6,b.y-6,b.w+12,b.h+12,18); ctx.stroke(); ctx.restore();
  }
  function showKeys(){ return KB.used || !TOUCHY }

  /* dress-up match: arrows move around the clothes rack, SPACE picks */
  (function(S){
    const i0=S.init,p0=S.press,d0=S.draw;
    S.init=function(){i0.apply(this,arguments); M.kf=0};
    S.press=function(code){
      const n=M.tray.length, cols=Math.min(5,n); let i=M.kf||0;
      const step=function(d){ for(let k=0;k<n;k++){ i=(i+d+n)%n; if(!M.tray[i].gone)break } };
      if(code==="ArrowRight"||code==="KeyD"){step(1)}
      else if(code==="ArrowLeft"||code==="KeyA"){step(-1)}
      else if(code==="ArrowDown"||code==="KeyS"){ if(i+cols<n)i+=cols }
      else if(code==="ArrowUp"||code==="KeyW"){ if(i-cols>=0)i-=cols }
      else if(code==="Space"||code==="Enter"){ this.choose(M.kf||0); if(M.tray[M.kf]&&M.tray[M.kf].gone)step(1),M.kf=i; return }
      else return p0.call(this,code);
      if(i!==M.kf){M.kf=i; sfx("tap")}
    };
    S.draw=function(){ d0.apply(this,arguments); if(showKeys()&&!M.done){const b=this.slots()[M.kf||0]; if(b)boxAt(b)} };
  })(MODE_style);

  /* memory circle: arrows go round the circle, SPACE taps the friend */
  (function(S){
    const i0=S.init,p0=S.press,d0=S.draw;
    S.init=function(){i0.apply(this,arguments); M.kf=0};
    S.press=function(code){
      const n=M.n; let i=M.kf||0;
      if(code==="ArrowRight"||code==="ArrowDown"||code==="KeyD"||code==="KeyS")i=(i+1)%n;
      else if(code==="ArrowLeft"||code==="ArrowUp"||code==="KeyA"||code==="KeyW")i=(i+n-1)%n;
      else if(code==="Space"||code==="Enter"){ this.hitNode(M.kf||0); return }
      else return p0.call(this,code);
      M.kf=i; sfx("tap");
    };
    S.draw=function(){ d0.apply(this,arguments);
      if(showKeys()&&!M.done&&M.phase==="play"){const nd=this.nodes()[M.kf||0]; ringAt(nd.x,nd.y,nd.r+10)} };
  })(MODE_memory);

  /* finale: arrows move along the row of friends, SPACE answers (1 to 7 still work) */
  (function(S){
    const i0=S.init,p0=S.press,d0=S.draw;
    S.init=function(){i0.apply(this,arguments); M.kf=3; if(showKeys())M.win=Math.round(M.win*1.4), M.timer=M.win};
    S.press=function(code){
      let i=M.kf===undefined?3:M.kf;
      if(code==="ArrowRight"||code==="KeyD")i=Math.min(6,i+1);
      else if(code==="ArrowLeft"||code==="KeyA")i=Math.max(0,i-1);
      else if(code==="Space"||code==="Enter"||code==="ArrowUp"||code==="KeyW"){ this.answer(i); return }
      else return p0.call(this,code);
      M.kf=i; sfx("tap");
    };
    S.draw=function(){ d0.apply(this,arguments);
      if(showKeys()&&!M.done){const r=this.row(); const b=r[M.kf===undefined?3:M.kf]; ringAt(b.x,b.y,b.r+8);
        r.forEach(function(q,k){label(String(k+1),q.x+q.r-6,q.y-q.r+12,13,"#fff")})} };
  })(MODE_finale);

  /* starmap: arrows go to the nearest portal or button in that direction */
  function mapSpots(){
    const s=[];
    for(let i=0;i<7;i++){ const q=(typeof portalOf==="function")?portalOf(i):(function(d){return{x:d.x+d.w/2,y:d.y+d.h/2}})(doorBox(i)); s.push({x:q.x,y:q.y}) }
    s.push({x:MAP_BTN.shop.x+MAP_BTN.shop.w/2,y:MAP_BTN.shop.y+MAP_BTN.shop.h/2});
    s.push({x:MAP_BTN.book.x+MAP_BTN.book.w/2,y:MAP_BTN.book.y+MAP_BTN.book.h/2});
    return s;
  }
  mapMove=function(code){
    if(SF.map<0){SF.map=0; sfx("tap"); return}
    const s=mapSpots(), a=s[SF.map];
    const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[code]; if(!dir)return;
    let best=-1,bs=1e9;
    s.forEach(function(b,i){ if(i===SF.map)return;
      const dx=b.x-a.x, dy=b.y-a.y, along=dx*dir[0]+dy*dir[1]; if(along<=8)return;
      const side=Math.abs(dx*dir[1]-dy*dir[0]); const sc=along+side*2.2; if(sc<bs){bs=sc;best=i} });
    if(best<0){ /* nothing that way: wrap round in order */
      best=(code==="ArrowRight"||code==="ArrowDown")?(SF.map+1)%9:(SF.map+8)%9 }
    SF.map=best; sfx("tap");
  };

  /* ---------- the key strip ---------- */
  function hint(){
    if(POP.length) return "SPACE  YES      ESC  NO";
    if(scene==="title") return "PRESS ANY KEY";
    if(scene==="closet") return "ARROWS  CHOOSE      SPACE  GO      M  SOUND";
    if(scene==="stages") return "ARROWS  CHOOSE      SPACE  PLAY      ESC  BACK";
    if(scene==="result") return "SPACE  NEXT      R  AGAIN      ESC  STARMAP";
    if(scene==="town"&&typeof T3!=="undefined"&&T3.on) return "WASD  WALK      SHIFT  RUN      Q E  LOOK AROUND      SPACE  JUMP / TALK      R  POWER      G  POWER 2      T  TASKS      ESC  MAP";
    if(scene==="town") return "LEFT RIGHT  WALK      UP  JUMP      SPACE  TALK / ENTER      T  TASKS      1-7  FRIEND      ESC  MAP";
    if(scene==="tasks") return "UP DOWN  CHOOSE      SPACE  GO      ESC  BACK";
    if(scene==="boutique") return "ARROWS  CHOOSE      SPACE  WEAR      1-7  FRIEND      ESC  BACK";
    if(scene==="spin") return "LEFT RIGHT  SPIN      SPACE  POWER      Q  POWER 2      1-7  FRIEND      ESC  BACK";
    if(scene!=="play") return "";
    const ty=WORLDS[world].type;
    if(ty==="platform") return "LEFT RIGHT  RUN      UP / SPACE  JUMP      E  POWER      Q  POWER 2      1-7  FRIEND";
    if(ty==="race"&&M.r3) return "LEFT RIGHT  STEER      HOLD SPACE  DRIFT      E  ITEM      DOWN  BRAKE";
    if(ty==="race") return "LEFT RIGHT  STEER      UP  HOP      DOWN  SLOW      SPACE  ITEM";
    if(ty==="contest") return "UP DOWN  AIM      HOLD SPACE, LET GO  SHOOT";
    if(ty==="quest"&&typeof Q3!=="undefined"&&Q3.on) return "WASD  WALK      Q E  LOOK      SPACE  JUMP      R  POWER      G  POWER 2      H  CLUE";
    if(ty==="quest") return "ARROWS  MOVE      SPACE  POWER      H  CLUE      1-7  FRIEND";
    if(ty==="fly") return "ARROWS  FLY AND DODGE";
    if(ty==="swim") return "UP DOWN  SWIM";
    if(ty==="snow"){ const sp=SPORT[stage%3];
      if(sp==="skate") return "SPACE  JUMP ON THE RING      HOLD SPACE  SPIN, LET GO  STOP";
      if(sp==="blade") return "LEFT RIGHT  SKATE      UP / SPACE  JUMP      E  TRICK";
      return "LEFT RIGHT  STEER      SPACE  TRICK IN THE AIR"; }
    if(ty==="brain"){
      if(M.sub==="style") return "ARROWS  CHOOSE      SPACE  PICK";
      if(M.sub==="rhythm") return "LEFT DOWN UP RIGHT  HIT EACH LANE";
      if(M.sub==="memory") return "LEFT RIGHT  CHOOSE      SPACE  TAP";
      if(M.sub==="finale") return "LEFT RIGHT  CHOOSE      SPACE  ANSWER      1-7  QUICK";
    }
    return "";
  }
  KB.hint=hint;
  const fr=frame;
  frame=function(){
    fr.apply(this,arguments);
    if(!showKeys())return;
    let s=""; try{ s=hint() }catch(e){ s="" }
    if(!s)return;
    ctx.save(); ctx.font="800 12px ui-rounded,Avenir,sans-serif";
    const w=Math.min(W-20,(ctx.measureText(s).width||s.length*7)+34);
    ctx.globalAlpha=.82; ctx.fillStyle="rgba(24,8,48,.78)";
    rr(W/2-w/2,H-24,w,20,10); ctx.fill(); ctx.restore();
    label(s,W/2,H-10,12,"#ffe9f8");
  };
  window.__KB=KB;
})();
