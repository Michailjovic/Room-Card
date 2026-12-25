// ----- Pages left out of a profile, and the room you are in (v8.7.0) -----------------------------
// hide: portrait | landscape | always on a room or a page — it is not in the strip, not among the overview's tiles
// and a swipe passes it by. A switch-room action or a link still opens it; its picture can still be used elsewhere
// (a status row's `picture`), and a floor plan's rooms still tell the heating and the cleaning what is where.
function rocHidden(r,prof){const h=r&&r.hide;return h==='always'||h===true||(!!h&&h===prof);}
// the next page in a direction that is not left out; `from` itself when there is no other
function rocStep(cAll,from,dir,prof){
  const R=(cAll&&cAll.rooms)||[],n=R.length;
  for(let k=1;k<n;k++){const i=(((from+dir*k)%n)+n)%n;if(!rocHidden(R[i],prof))return i;}
  return from;
}
// follow_mode: overview — on a phone (portrait) the room you are in is one wide tile above the others; in landscape,
// with whole photos, it is the big picture on top (8.7.1). Only for a
// device with a position of its own, by the follow button's rule; the card itself never switches rooms for it.
// A Bermuda area jumps between rooms for seconds at a time, so while the page is being looked at the tile changes
// only for a room that lasted follow_wait, and not sooner than follow_hold after a touch. When the page opens — or
// the phone wakes up — it takes the room that is true at that moment.
// Both waits are short: whoever wants to stay with a room opens it. Five seconds on a phone (portrait), whose display is
// off again after half a minute; ten in landscape, where the page is often on all day and a position that jumps shows.
// follow_wait / follow_hold set them, each per profile (8.9.0).
const ROC_FOLLOW_S={portrait:5,landscape:10},ROC_HERE_OPEN=6000;
// what counts in a profile: k = 'wait' | 'hold' → milliseconds (pure). Outside follow_mode: overview a switch by hand holds 60 s
function rocFollowMs(cAll,k,prof){
  const p=prof==='portrait'?'portrait':'landscape',d=k==='wait'||cAll.follow_mode==='overview'?ROC_FOLLOW_S[p]:60,n=parseFloat(rocOvPV(cAll['follow_'+k],p,d));
  return Math.max(0,isNaN(n)?d:n)*1000;
}
function rocHereOn(card){
  const c=card._config;
  return!!c&&c.follow_mode==='overview'&&!c._roc_mini&&!c._roc_ghost&&(!!c._roc_studio||!!card._followBtnEntity());
}
// the room of the position now, or -1: not known, or not one of the tiles. A device that never moves (a tablet on the
// wall) can name its room instead of a sensor (8.7.1).
function rocHereRead(card,rooms){
  const id=card._followBtnEntity(),s=id&&card._hass&&card._hass.states[id],i=s?roomMatch(card._config,s.state):(id&&String(id).indexOf('.')<0?roomMatch(card._config,id):-1);
  return rooms.indexOf(i)>=0?i:-1;
}
// Once a render of the overview: which room is the wide tile. Not known → on a phone the
// first one, so the page keeps its shape; in landscape (`lead`) none, the plain page, until it is known.
function rocHereStart(card,rooms,lead){
  const again=card._hereRooms&&rooms.indexOf(card._here)>=0,i=again?card._here:rocHereRead(card,rooms);
  if(!again){rocIdleListen();card._hereT0=Date.now();card._hereC=-1;}
  card._here=i>=0?i:(lead&&!(card._config&&card._config._roc_studio)?-1:rooms[0]);card._hereRooms=rooms.slice();
  rocHereWatch(card);
  return card._here;
}
function rocHereWatch(card){
  if(!card._hereRooms||card._hereVis)return;
  card._hereVis=function(){if(document.visibilityState==='visible')rocHereOpen(card);};document.addEventListener('visibilitychange',card._hereVis);
}
// off: another page is shown; without it the card only left the document and may come back
function rocHereStop(card,off){
  clearTimeout(card._hereTm);if(off)card._hereRooms=null;
  if(card._hereVis){document.removeEventListener('visibilitychange',card._hereVis);card._hereVis=null;}
}
// the page is seen again: what is true now, without waiting
function rocHereOpen(card){
  if(!card._hereRooms)return;
  card._hereT0=Date.now();card._hereC=-1;rocHereTick(card);
}
// With every state of the overview, and when a wait is over.
function rocHereTick(card){
  const L=card._hereRooms;if(!L)return;
  clearTimeout(card._hereTm);
  const now=Date.now(),i=rocHereRead(card,L);
  if(i<0||i===card._here){card._hereC=-1;return;}
  if(i!==card._hereC){card._hereC=i;card._hereCT=now;}
  const c=card._config,open=now-card._hereT0<ROC_HERE_OPEN&&ROC_ACTIVE_T<=card._hereT0; // the states come a moment after the phone wakes
  let due=open?now:Math.max(card._hereCT+rocFollowMs(c,'wait',card._profile),ROC_ACTIVE_T+rocFollowMs(c,'hold',card._profile));
  if(card._ovAnim)due=Math.max(due,now+500);
  if(now>=due)rocHereMove(card,i);
  else card._hereTm=setTimeout(function(){if(card.isConnected)rocHereTick(card);},due-now+20);
}
// Two tiles change places; nothing is rendered again, the live pictures move with them.
function rocHereMove(card,i){
  if(card._here<0){card._rendered=false;card._render();return;} // known at last: the page gets its big picture
  const sr=card.shadowRoot,host=sr&&sr.querySelector('[data-ov-me]'),grid=sr&&sr.querySelector('[data-ov-grid]');
  const at=function(ri){return grid.querySelector('.roc-ovt[data-ovt="'+ri+'"]');},lead=!host&&!!grid&&grid.hasAttribute('data-ov-lead'),neu=(host||lead)&&grid&&at(i);if(!neu)return;
  const old=lead?at(card._here):host.firstElementChild,L=card._hereRooms;let next=null;
  for(let k=L.indexOf(card._here)+1;k<L.length&&!next;k++)if(L[k]!==i)next=at(L[k]);
  if(lead){if(old)grid.insertBefore(old,next);grid.insertBefore(neu,grid.firstElementChild);}else{host.appendChild(neu);if(old)grid.insertBefore(old,next);}
  card._here=i;card._hereC=-1;
  rocOvLayout(card);
  if(!rocReducedMotion())[lead?neu:host,old].forEach(function(e){if(e&&e.animate)e.animate([{opacity:.25},{opacity:1}],{duration:350,easing:'ease'});});
}
// The room you are in shows all its buttons, the other tiles the first ones (8.9.0): the tiles trade places without a
// render, so every tile has them all and `more` are hidden. On a phone more than three get a line of their own.
const ROC_ME_CSS=".roc-ovc.more{display:none;}[data-ov-me] .roc-ovc.more,[data-ov-lead]>.roc-ovt:first-child .roc-ovc.more{display:flex;}"
  // a phone on its side: the big picture is too narrow for more than the first ones beside the name
  +"@container (max-width:520px){[data-ov-lead]>.roc-ovt:first-child .roc-ovc.more{display:none;}}@container (min-width:520.1px){[data-ov-lead]>.roc-ovt:first-child .many{flex:0 1 auto;min-width:0;}[data-ov-lead]>.roc-ovt:first-child .many .roc-ovc{flex:0 1 var(--roc-ovc,40px);min-width:28px;}}"
  +"[data-ov-me] .roc-ovt>.roc-ovt-chips.many{right:9px;}[data-ov-me] .roc-ovt>.roc-ovt-chips.many .roc-ovc{flex:0 1 var(--roc-ovc,40px);min-width:0;}"
  +".roc-ov-me{grid-area:me;position:relative;height:134px;min-width:0;}.roc-ov-me .roc-ovt{width:100%!important;height:100%;aspect-ratio:auto!important;}"
  +".roc-ov-me .roc-ovt-bar{position:absolute;left:0;right:0;bottom:0;height:auto;padding:34px 10px 9px 13px;align-items:flex-end;gap:8px;background:linear-gradient(transparent,rgba(0,0,0,.72) 62%);container-type:normal;}.roc-ov-me .roc-ovt-bar .roc-ovt-name{flex:0 1 auto;min-width:40px;font-size:17px;line-height:1.5;letter-spacing:-.2px;}"
  +".roc-ov-me .roc-ovt-bar .roc-ovt-info{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:auto auto;justify-content:start;align-items:center;gap:0 7px;font-size:11px;line-height:1.2;}.roc-ov-me .roc-ovt-bar .roc-ovt-info>*{background:none;padding:0;grid-column:2;white-space:nowrap;}.roc-ov-me .roc-ovt-bar .roc-ovt-info>:first-child{grid-column:1;grid-row:1/span 3;font-size:20px;}"
  +".roc-ov-me .roc-ovt-bar .roc-ovt-chips{gap:7px;}.roc-ov-me .roc-ovt-bar .roc-ovc{--roc-ovc:42px;background:rgba(40,42,48,.82);}.roc-ov-me .roc-ovt-bar .roc-ovc.on{background:var(--roc-active-c);}"
  +".roc-ov-me .roc-ovt-bar.many{flex-wrap:wrap;gap:4px 8px;}.roc-ov-me .roc-ovt-bar .many{flex:1 1 100%;}.roc-ov-me .roc-ovt-bar .many .roc-ovc{flex:1 1 0;min-width:0;width:auto;border-radius:21px;}";
