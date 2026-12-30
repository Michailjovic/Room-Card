// ---- A popup of our own (v8.25.0) ---------------------------------------------------------------------
// `action: popup` — title, size and a card as the content, what `browser-mod-popup` asked browser_mod for. One at a time.
// It hangs in <home-assistant>'s shadow root, where Home Assistant keeps its own dialogs, not in the card:
//  · the cards in it get their states from the context <home-assistant> provides (see 47-native-card.js);
//  · it lives on when the card is drawn anew, the room changes or the dashboard is saved;
//  · Home Assistant's dialogs (more-info opened from the popup) come later or lie in the top layer, so they are above it.
// Without browser_mod installed, everything that used to open its popup opens this one (rocPopOf), so nothing has to be rewritten.
let ROC_POP=null;
const ROC_POP_STR={en:{close:'Close',none:'This popup has no content.'},cs:{close:'Zavřít',none:'Tenhle popup nemá žádný obsah.'}};
// what an action asks a popup for: {title, size, content}, or null (pure)
function rocPopOf(a){
  if(!a||typeof a!=='object')return null;
  if(a.action==='popup'||a.action==='browser-mod-popup')return{title:a.title,size:a.size,content:a.content};
  const of=function(d){return d&&typeof d==='object'?{title:d.title,size:d.size||d.initial_style,content:d.content}:{};},svc=a.perform_action!==undefined?a.perform_action:a.service;
  if((a.action==='perform-action'||a.action==='call-service')&&svc==='browser_mod.popup')return of(a.data!==undefined?a.data:a.service_data);
  const b=a.action==='fire-dom-event'&&a.browser_mod;
  return b&&(b.service==='browser_mod.popup'||b.service==='popup')?of(b.data):null;
}
// does this action close a popup of browser_mod (pure)
function rocPopIsClose(a){
  const b=a&&a.action==='fire-dom-event'&&a.browser_mod,s=b?b.service:a&&(a.perform_action!==undefined?a.perform_action:a.service);
  return s==='browser_mod.close_popup'||(!!b&&s==='close_popup');
}
const rocPopNoBm=function(hass){return!!(hass&&hass.services&&!hass.services.browser_mod);};
// an action meant for browser_mod that is ours now → true when it was dealt with
function rocPopTake(card,a){
  if(a.action!=='popup'&&!rocPopNoBm(card._hass))return false;
  if(rocPopIsClose(a)){rocPopClose();return true;}
  const p=rocPopOf(a);if(!p)return false;
  rocPopOpen(card,p);return true;
}
const ROC_POP_CSS=':host{position:fixed;inset:0;z-index:7;display:block;color:var(--primary-text-color,#e8eaed);font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif));-webkit-tap-highlight-color:transparent;}'
  +'.bd{position:absolute;inset:0;background:var(--roc-popup-backdrop,rgba(0,0,0,.6));touch-action:none;animation:f .18s ease;}'
  +'.p{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;box-sizing:border-box;width:min(580px,calc(100vw - 32px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:hidden;outline:none;'
    +'background:var(--ha-dialog-surface-background,var(--mdc-theme-surface,var(--card-background-color,#1c1c1c)));border-radius:var(--ha-dialog-border-radius,24px);box-shadow:0 12px 48px rgba(0,0,0,.6);animation:c .2s cubic-bezier(.2,.8,.3,1);}'
  +'.p.wide{width:min(1100px,calc(100vw - 32px));}.p.fullscreen{width:100vw;height:100vh;height:100dvh;max-height:none;border-radius:0;}'
  +'header{flex:none;display:flex;align-items:center;gap:8px;min-height:56px;padding:4px 8px 4px 24px;box-sizing:border-box;user-select:none;-webkit-user-select:none;}'
  +'h2{flex:1;min-width:0;margin:0;font-size:22px;line-height:1.25;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
  +'button{flex:none;width:48px;height:48px;padding:12px;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;}button:hover{background:rgba(127,127,127,.16);}button:focus-visible{outline:2px solid currentColor;outline-offset:-3px;}button svg{display:block;width:24px;height:24px;pointer-events:none;}'
  +'.b{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 16px 16px;box-sizing:border-box;--ha-card-box-shadow:none;--ha-card-border-width:0;}.b>div{height:auto!important;}.e{padding:8px 8px 16px;color:var(--secondary-text-color,#9aa0a6);}'
  // a phone: from the bottom edge, and the header can be pulled down
  +'.sheet .p:not(.fullscreen){left:0;top:auto;bottom:0;transform:none;width:100%;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px));border-radius:var(--ha-dialog-border-radius,24px) var(--ha-dialog-border-radius,24px) 0 0;animation-name:s;}'
  +'.sheet .p{padding-bottom:env(safe-area-inset-bottom,0px);}.sheet .p.fullscreen{padding-top:env(safe-area-inset-top,0px);}.sheet .p:not(.fullscreen) header{position:relative;touch-action:none;padding-top:12px;}.sheet .p:not(.fullscreen) header::before{content:"";position:absolute;left:50%;top:7px;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:currentColor;opacity:.3;}'
  +'.sheet .b{padding:0 8px 8px;}.out .bd{opacity:0;transition:opacity .16s ease;}.out .p{opacity:0;transition:opacity .16s ease,transform .16s ease;}.out.sheet .p:not(.fullscreen){transform:translateY(100%)!important;opacity:1;}'
  +'@keyframes f{from{opacity:0}}@keyframes c{from{opacity:0;transform:translate(-50%,-47%)}}@keyframes s{from{transform:translateY(100%)}}@media(prefers-reduced-motion:reduce){.bd,.p{animation:none!important;transition:none!important;}}';
function rocPopOpen(card,o){
  if(ROC_POP)rocPopEnd(ROC_POP,true);
  const ha=document.querySelector('home-assistant'),root=(ha&&ha.shadowRoot)||document.body,T=ROC_POP_STR[rocHcLang(card._hass)]||ROC_POP_STR.en;
  const P=ROC_POP={n:Date.now(),path:location.pathname,href:location.href,hass:null,el:document.createElement('div'),card:null,off:[],back:document.activeElement};
  const sr=P.el.attachShadow({mode:'open'}),size=['wide','fullscreen'].indexOf(o.size)>=0?o.size:'normal';
  P.el.className='roc-popup';
  sr.innerHTML='<style>'+ROC_POP_CSS+'</style><div class="r"><div class="bd"></div><div class="p '+size+'" role="dialog" aria-modal="true" aria-label="'+rocHcEsc(o.title||'')+'" tabindex="-1"><header><h2>'+rocHcEsc(o.title||'')+'</h2>'
    +'<button type="button" aria-label="'+rocHcEsc(T.close)+'" title="'+rocHcEsc(T.close)+'"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button></header><div class="b"></div></div><span tabindex="0" data-end></span></div>';
  const r=P.r=sr.querySelector('.r'),p=sr.querySelector('.p'),b=sr.querySelector('.b'),x=sr.querySelector('button'),bd=sr.querySelector('.bd'),on=function(t,n,f,c){t.addEventListener(n,f,c);P.off.push(function(){t.removeEventListener(n,f,c);});};
  const shape=function(){r.classList.toggle('sheet',window.innerWidth<=600);};shape();on(window,'resize',shape);
  // the content: a card; a list of cards or a text as well
  const cfg=typeof o.content==='string'&&o.content.trim()?{type:'markdown',content:o.content}:Array.isArray(o.content)?{type:'vertical-stack',cards:o.content}:o.content;
  const w=makeHACard(cfg,function(el){P.card=el;if(P.hass)el.hass=P.hass;});
  if(w)b.appendChild(w);else b.innerHTML='<div class="e">'+rocHcEsc(T.none)+'</div>';
  rocPopHass(card._hass);
  x.addEventListener('click',function(){rocPopClose();});
  // only a press that began on the backdrop: the finger that opened the popup may still be down, and a drag on a remote may end beside it
  let down=false;bd.addEventListener('pointerdown',function(){down=true;});bd.addEventListener('click',function(e){if(down||e.detail===0)rocPopClose();down=false;});
  p.addEventListener('pointerdown',function(){down=false;});
  P.el.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(!e.defaultPrevented)rocPopClose();e.stopPropagation();}); // a panel of the card under it stays
  on(document,'keydown',function(e){if(e.key==='Escape'&&!e.defaultPrevented&&(e.target===document.body||e.target===document.documentElement))rocPopClose();});
  sr.querySelector('[data-end]').addEventListener('focus',function(){x.focus();}); // Tab stays in the popup
  // the header of the phone's sheet pulled down
  const h=sr.querySelector('header');let y=null;
  h.addEventListener('pointerdown',function(e){if(!r.classList.contains('sheet')||p.classList.contains('fullscreen')||(e.target.closest&&e.target.closest('button')))return;y=e.clientY;try{h.setPointerCapture(e.pointerId);}catch(_){}p.style.animation='none';});
  h.addEventListener('pointermove',function(e){if(y!==null){p.style.transition='none';p.style.transform='translateY('+Math.max(0,e.clientY-y)+'px)';}});
  ['pointerup','pointercancel'].forEach(function(t){h.addEventListener(t,function(e){if(y===null)return;const d=e.clientY-y;y=null;p.style.transition='';if(t==='pointerup'&&d>70)rocPopClose();else p.style.transform='';});});
  // back (the phone's button or gesture) closes it. The entry says whose it is: a dialog of Home Assistant's above adds one of its own.
  try{history.pushState(Object.assign(rocNavState(true)||{},{rocPop:P.n}),'');}catch(_){}
  on(window,'popstate',function(e){
    if(ROC_POP!==P)return;
    if(location.pathname!==P.path){rocPopEnd(P);return;}
    if(e.state&&e.state.rocPop===P.n)return; // a dialog above was closed
    rocPopStay(P.href);rocPopEnd(P);
  },true);
  on(window,'location-changed',function(){if(location.pathname!==P.path)rocPopEnd(P);}); // gone to another page
  root.appendChild(P.el);
  try{p.focus({preventScroll:true});}catch(_){}
}
// the room may have changed under the popup (the address follows it): going back one entry must not bring the old one
function rocPopStay(href){if(location.href!==href)try{history.replaceState(history.state,'',href);}catch(_){}}
function rocPopClose(){
  const P=ROC_POP;if(!P)return;
  const mine=history.state&&history.state.rocPop===P.n,href=location.href;
  rocPopEnd(P);
  if(mine){window.addEventListener('popstate',function(){rocPopStay(href);},{capture:true,once:true});history.back();}
}
function rocPopEnd(P,now){
  if(ROC_POP===P)ROC_POP=null;
  P.off.forEach(function(f){f();});P.off=[];
  const go=function(){P.el.remove();P.card=null;};
  if(now)go();else{P.r.classList.add('out');P.el.style.pointerEvents='none';setTimeout(go,200);}
  if(P.back&&P.back!==document.body&&P.back.isConnected)try{P.back.focus({preventScroll:true});}catch(_){}
}
// every state Home Assistant sends to a card goes to the popup too
function rocPopHass(h){
  const P=ROC_POP;if(!P||!h)return;P.href=location.href;
  if(P.hass===h)return;P.hass=h;if(P.card)try{P.card.hass=h;}catch(e){console.warn('[room-overlay-card] popup',e);}
}
