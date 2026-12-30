// ----- Shared actions and the return to the overview (v8.5.0) ------------------------------------
// actions: a list on the card — [{id, name, do: <an action>}]. Any action of the card may say
// {action: shared, id: …} instead of repeating a popup in five places. Resolved when it runs.
function rocSharedAct(cfg,id){
  const l=cfg&&Array.isArray(cfg.actions)?cfg.actions:[],k=String(id==null?'':id);
  const d=l.find(function(x){return x&&typeof x==='object'&&String(x.id)===k;});
  return d&&d.do&&typeof d.do==='object'&&!Array.isArray(d.do)?d.do:null;
}
// What an action is right now: conditions decided, shared ones looked up (a ring of them ends).
// `confirmation` written at the place wins over the shared one's.
function rocActNow(cfg,a,states){
  let conf;
  for(let i=0;i<10&&a&&typeof a==='object';i++){
    if('condition'in a)a=evalCond(a.condition,states)?a.then:(a.else??{action:'none'});
    else if(a.action==='shared'){
      if(conf===undefined&&a.confirmation!==undefined)conf=a.confirmation;
      const d=rocSharedAct(cfg,a.id);
      if(!d){console.warn('[room-overlay-card] shared action "'+a.id+'" is not in actions:');return{action:'none'};}
      a=d;
    }else return conf===undefined?a:Object.assign({},a,{confirmation:conf});
  }
  return a&&typeof a==='object'?{action:'none'}:a;
}

// ---- idle_return: seconds without a touch, a key or the pointer → back to the overview -----------
// (idle_room: another room). One set of listeners for the page, a timer a card; nothing runs
// while the option is off.
let ROC_ACTIVE_T=0,ROC_ACTIVE_ON=false;
function rocIdleListen(){
  if(ROC_ACTIVE_ON)return;ROC_ACTIVE_ON=true;ROC_ACTIVE_T=Date.now();
  const f=function(e){if(e.isTrusted!==false||e._rocTest)ROC_ACTIVE_T=Date.now();};
  ['pointerdown','pointermove','touchstart','touchmove','wheel','keydown'].forEach(function(n){window.addEventListener(n,f,{capture:true,passive:true});});
}
// the seconds that count for this card now; 0 = off
function rocIdleSecs(card){
  const c=card._config;
  if(!c||c.idle_return===undefined||c._roc_mini||c._roc_studio||c._roc_preview||c.test_mode||card._haEdit||!Array.isArray(c.rooms)||c.rooms.length<2)return 0;
  if(c.room_entity&&(c.follow_mode||'always')==='always')return 0; // the presence decides the room
  // a profile without a value of its own is off (a phone beside {landscape: 300})
  const v=c.idle_return,n=parseFloat(v&&typeof v==='object'?v[card._profile]:v);
  return n>0?Math.max(10,n):0;
}
function rocIdleRoom(c){
  if(c.idle_room!=null&&c.idle_room!==''){const i=roomMatch(c,c.idle_room);if(i>=0)return i;}
  return Math.max(0,c.rooms.findIndex(function(r){return r&&r.overview;}));
}
function rocIdleStop(card){
  clearTimeout(card._idleT);card._idleT=null;
  if(card._idleVis){document.removeEventListener('visibilitychange',card._idleVis);card._idleVis=null;}
}
function rocIdleSync(card){
  const s=card.isConnected?rocIdleSecs(card):0;
  if(!s){if(card._idleT||card._idleVis)rocIdleStop(card);return;}
  rocIdleListen();
  if(!card._idleVis){
    // a tablet whose screen was off: the timers slept, so it goes back the moment it wakes
    card._idleVis=function(){if(document.visibilityState==='visible')rocIdleTick(card);};
    document.addEventListener('visibilitychange',card._idleVis);
  }
  if(!card._idleT)rocIdleArm(card,s);
}
function rocIdleArm(card,s){
  clearTimeout(card._idleT);
  const left=ROC_ACTIVE_T+s*1000-Date.now();
  card._idleT=setTimeout(function(){rocIdleTick(card);},left>0?left+50:s*1000);
}
function rocIdleTick(card){
  const s=card.isConnected?rocIdleSecs(card):0;
  if(!s){rocIdleStop(card);return;}
  if(Date.now()-ROC_ACTIVE_T>=s*1000&&document.visibilityState!=='hidden'&&!RoomOverlayCard._rocStudioOpen)rocIdleGo(card);
  rocIdleArm(card,s);
}
function rocIdleGo(card){
  const i=rocIdleRoom(card._config);
  if(card._confirmDone)card._confirmDone(false);
  if(i!==card._roomIdx){card._switchRoom(i,i>card._roomIdx?1:-1,false);return;} // closes the panels too
  if(card._sectionOpen)card._closeSection();
  if(card._heat)rocHcClose(card);
  if(card._hp)rocHpClose(card);if(card._ap)rocApClose(card);
  if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);
  if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
}

// ----- Leaving for another page (v8.5.2) ---------------------------------------------------------
// Home Assistant's back arrow goes back only from an entry that says where it came from (`from` in the
// history state, common/navigate.ts); without it a subview's arrow leads to the first view of its own
// dashboard. Replacing an entry keeps what it said, as Home Assistant does.
function rocNavState(replace){
  const h=history.state;
  if(!replace)return{from:location.pathname+location.search+location.hash};
  const o={};if(h&&h.root)o.root=true;if(h&&h.from!==undefined)o.from=h.from;if(h&&h.rocPop)o.rocPop=h.rocPop; // …and an open popup its own (8.25.0)
  return Object.keys(o).length?o:null;
}
