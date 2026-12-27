// ---- The light strip that does it all (v8.24.0) -------------------------------------------------------
// The built-in pills (`light_controls.style: native`) as the room's light controller. A pill is filled in the light's own
// colour as far as it is bright. Tap: on / off, with nothing else sent, so Adaptive Lighting (or the lamp's own memory) says
// how. Drag left / right: brightness. Drag up / down: colder / warmer white, with a scale at the finger. Hold: the light's own
// panel (82-light-sheet.js). `all`: a bulb at the start of the strip, the same gestures for the whole room, hold: moods.
//
// Adaptive Lighting (`adaptive: switch.x`) is only ever told what the user did, never set up. Its rules (1.35): a light.turn_on
// with values on a light that is on takes the light over by itself, off gives it back; a light that is being switched ON by a
// drag would be overwritten a moment later, so it is taken over just before.
const ROC_LS_STR={
  en:{room:'Whole room',on:'on',off:'Off',color:'colour',colder:'colder',warmer:'warmer',hint_l:'Tap: on / off. Left, right: brightness. Up, down: colder, warmer white. Hold: details.',hint_ln:'Tap: on / off. Left, right: brightness. Hold: details.',
    hint_a:'The whole room. Tap: on / off. Drag: brightness and warmth. Hold: moods.',auto:'Automatic',white:'White',colour:'Colour',bright:'Brightness',presets:'Presets',add_preset:'Save this colour',others:'Same for the others',
    more:'More…',effect:'Effect',no_effect:'No effect',close:'Close',cold_l:'cold',warm_l:'warm',more_l:'brighter',undo:'As it was',save:'Save',save_t:'Save as a mood',name_ph:'Name of the mood',mine:'My mood {n}',saved:'Saved',saving:'Saving…',
    m_bright:'Full',m_cozy:'Cosy',m_film:'Film',m_night:'Night',m_colors:'Colours',
    e_admin:'Only an administrator can save it.',e_yaml:'This dashboard is written in YAML, so it cannot be saved from here.',e_card:'The card was not found on the dashboard. Reload the page and try again.',e_err:'Not saved: {e}'},
  cs:{room:'Celá místnost',on:'zap.',off:'Vyp.',color:'barva',colder:'studenější',warmer:'teplejší',hint_l:'Klepnutí: zapnout / vypnout. Do stran: jas. Nahoru a dolů: studenější a teplejší bílá. Podržení: podrobnosti.',hint_ln:'Klepnutí: zapnout / vypnout. Do stran: jas. Podržení: podrobnosti.',
    hint_a:'Celá místnost. Klepnutí: zapnout / vypnout. Tah: jas a teplota. Podržení: nálady.',auto:'Automaticky',white:'Bílá',colour:'Barva',bright:'Jas',presets:'Předvolby',add_preset:'Uložit tuhle barvu',others:'Stejně i ostatní',
    more:'Víc…',effect:'Efekt',no_effect:'Bez efektu',close:'Zavřít',cold_l:'studená',warm_l:'teplá',more_l:'víc světla',undo:'Jak to bylo',save:'Uložit',save_t:'Uložit jako náladu',name_ph:'Název nálady',mine:'Moje {n}',saved:'Uloženo',saving:'Ukládám…',
    m_bright:'Naplno',m_cozy:'Pohoda',m_film:'Film',m_night:'Noční',m_colors:'Barvy',
    e_admin:'Uložit ji může jen správce.',e_yaml:'Dashboard je psaný v YAML, odsud ho uložit nejde.',e_card:'Karta se na dashboardu nenašla. Načti stránku znovu a zkus to ještě jednou.',e_err:'Neuloženo: {e}'},
};
function rocLsT(lang,k,v){const t=ROC_LS_STR[lang]||ROC_LS_STR.en;let s=t[k]!=null?t[k]:(ROC_LS_STR.en[k]!=null?ROC_LS_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
const rocLsClamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
const ROC_LS_DEAD=26,ROC_LS_KPX=26,ROC_LS_PEND=4500; // px a drag must go up or down before it means warmth · kelvin per px · ms a sent value is shown while the light has not answered
// the bulb of the strip: null | {entity, name, icon}. true → the strip's own lights
function rocLsAll(lc){
  const a=lc&&lc.all;if(!a||(lc&&lc.style!=='native'))return null;
  return typeof a==='string'?{entity:a}:a===true?{}:typeof a==='object'?{entity:a.entity,name:a.name,icon:a.icon}:null;
}
// the strip's lights (not its switches)
function rocLsLights(lc){return lcNormEnts(lc).map(function(e){return e.entity;}).filter(lcUsesSlider);}
// ---- a light as {on, b 0–1, k kelvin | rgb, fx} (pure) ----
function rocLsRead(st){
  const a=(st&&st.attributes)||{},on=!!st&&st.state==='on',b=typeof a.brightness==='number'?a.brightness/255:(on?1:0);
  const rgb=Array.isArray(a.rgb_color)&&a.rgb_color.length===3?a.rgb_color:null,k=rocHcNum(a.color_temp_kelvin),white=a.color_mode?a.color_mode==='color_temp'||a.color_mode==='white':isFinite(k);
  return{on:on,b:on?b:0,k:isFinite(k)&&white?k:null,rgb:rgb&&!white?rgb:null,fx:a.effect&&!/^(none|off)$/i.test(a.effect)?a.effect:null};
}
function rocLsRgb(x,st){
  if(x.rgb)return x.rgb;
  if(x.k){const a=(st&&st.attributes)||{};return Array.isArray(a.rgb_color)&&a.color_temp_kelvin===x.k?a.rgb_color:kelvinToRgb(x.k);}
  return st&&st.state==='on'?lcLightRgb(st):[255,179,92];
}
const rocLsHex=function(c){return'#'+c.map(function(v){return('0'+Math.round(rocLsClamp(v,0,255)).toString(16)).slice(-2);}).join('');};
function rocLsHsv(h,s){return[5,3,1].map(function(n){const k=(n+h/60)%6;return Math.round(255*(1-s*Math.max(0,Math.min(k,4-k,1))));});}
function rocLsHs(c){const mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),d=mx-mn;let h=0;if(d)h=mx===c[0]?(c[1]-c[2])/d%6:mx===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;return[(h*60+360)%360,mx?d/mx:0];}
// what the strip shows of a light: the value just sent, until the light reports it
function rocLsNow(card,id){
  const st=card._hass&&card._hass.states[id],p=card._lsPend&&card._lsPend[id],real=rocLsRead(st);
  if(!p)return real;
  const near=p.x.on===real.on&&(!real.on||(Math.abs(p.x.b-real.b)<.0075&&(!p.x.k||(real.k&&Math.abs(real.k-p.x.k)<75))&&(!p.x.rgb||(!!real.rgb&&p.x.rgb.every(function(v,i){return Math.abs(v-real.rgb[i])<14;})))));
  const flip=real.on!==p.seen&&real.on!==p.x.on;p.seen=real.on; // switched the other way meanwhile, by someone else
  if(!p.drag&&(near||flip||Date.now()>p.until)){delete card._lsPend[id];return real;}
  return p.x;
}
function rocLsShow(card,id,x,drag){
  const P=card._lsPend=card._lsPend||{};P[id]={x:x,until:Date.now()+ROC_LS_PEND,drag:!!drag,seen:rocLsRead(card._hass.states[id]).on};
  if(!drag){clearTimeout(card._lsT);card._lsT=setTimeout(function(){if(card.isConnected){rocLsPaint(card);}},ROC_LS_PEND+60);} // the light never answered: show what it says
}
// does Adaptive Lighting hold this light now
function rocLsAdaptive(card){const lc=card._lcCfg,id=lc&&lc.adaptive,st=id&&card._hass&&card._hass.states[id];return st&&st.state==='on'?st:null;}
function rocLsIsAuto(card,id){
  const st=rocLsAdaptive(card);if(!st||!Array.isArray(st.attributes.manual_control))return false;
  return rocLsNow(card,id).on&&!(card._lsPend&&card._lsPend[id])&&st.attributes.manual_control.indexOf(id)<0;
}
// ---- sending ----
function rocLsCall(card,d,s,data){try{const p=card._hass.callService(d,s,data);return Promise.resolve(p).catch(function(e){console.warn('[room-overlay-card] '+d+'.'+s,e);});}catch(e){console.warn('[room-overlay-card] '+d+'.'+s,e);return Promise.resolve();}}
const rocLsIds=function(l){return l.length===1?l[0]:l;};
// the values of x as light.turn_on takes them, and only what this light can do (pure)
function rocLsData(x,caps,what){
  const d={},w=what||'bc';
  if(w.indexOf('b')>=0&&caps.dim)d.brightness_pct=Math.max(1,Math.round(x.b*100));
  if(w.indexOf('c')>=0){
    if(x.rgb&&caps.col)d.rgb_color=x.rgb.map(Math.round);
    else if(x.k&&caps.ct)d.color_temp_kelvin=Math.round(rocLsClamp(x.k,caps.kmin,caps.kmax));
    else if(x.k&&caps.col&&!caps.ct)d.rgb_color=kelvinToRgb(x.k);
    if(x.fx)d.effect=x.fx;
  }
  return d;
}
// set: {id: x}; what: 'b' brightness, 'c' colour, 'bc' both. Lights that get the same go in one call.
function rocLsSend(card,set,what,o){
  const S=card._hass.states,off=[],groups={},take=[],al=rocLsAdaptive(card),w=what||'bc';
  Object.keys(set).forEach(function(id){
    const x=set[id],st=S[id];if(!st||st.state==='unavailable')return;
    if(!(o&&o.live))rocLsShow(card,id,x,false);
    if(!x.on){if(st.state!=='off')off.push(id);return;}
    if(!lcUsesSlider(id)){groups['sw']=(groups['sw']||[]).concat(id);return;}
    const d=rocLsData(x,rocLcCaps(st),w),k=JSON.stringify(d);
    (groups[k]=groups[k]||[]).push(id);
    if(al&&st.state!=='on'&&Object.keys(d).length)take.push(id);
  });
  if(off.length)rocLsCall(card,'homeassistant','turn_off',{entity_id:rocLsIds(off)});
  const go=function(){Object.keys(groups).forEach(function(k){
    if(k==='sw')rocLsCall(card,'homeassistant','turn_on',{entity_id:rocLsIds(groups[k])});
    else rocLsCall(card,'light','turn_on',Object.assign({entity_id:rocLsIds(groups[k])},JSON.parse(k)));
  });};
  if(take.length)rocLsCall(card,'adaptive_lighting','set_manual_control',{entity_id:card._lcCfg.adaptive,lights:take,manual_control:w==='b'?'brightness':true}).then(go);
  else go();
}
// back to automatic: a light that is on is given back, one that is off is just switched on
function rocLsAuto(card,ids){
  const S=card._hass.states,al=rocLsAdaptive(card),on=ids.filter(function(id){return S[id]&&S[id].state==='on';}),off=ids.filter(function(id){return S[id]&&S[id].state==='off';});
  ids.forEach(function(id){if(card._lsPend)delete card._lsPend[id];});
  if(al&&on.length)rocLsCall(card,'adaptive_lighting','set_manual_control',{entity_id:card._lcCfg.adaptive,lights:on,manual_control:false});
  if(off.length)rocLsCall(card,'light','turn_on',{entity_id:rocLsIds(off)});
}
// ---- as it was: every change made here can be taken back, the last twenty of them ----
function rocLsKeep(card,ids){
  const U=card._lsUndo=card._lsUndo||[],e={at:Date.now(),l:{}};
  ids.forEach(function(id){if(card._hass.states[id]&&lcUsesSlider(id))e.l[id]=Object.assign({auto:rocLsIsAuto(card,id)},rocLsNow(card,id));});
  U.push(e);if(U.length>20)U.shift();
}
function rocLsUndoLast(card){
  const e=(card._lsUndo||[]).pop();if(!e)return false;
  const set={},auto=[];
  Object.keys(e.l).forEach(function(id){const x=e.l[id],n=rocLsNow(card,id);
    if(x.auto&&x.on){auto.push(id);return;}
    if(x.on===n.on&&(!x.on||(Math.abs(x.b-n.b)<.01&&x.k===n.k&&String(x.rgb)===String(n.rgb))))return;
    set[id]=x;});
  if(Object.keys(set).length)rocLsSend(card,set);
  if(auto.length)rocLsAuto(card,auto);
  return true;
}
// ---- a change by a drag (pure): from x0, dx and dy in px, `w` the px of the whole brightness, `m` {h, v} the axes that count ----
function rocLsDrag(x0,dx,dy,w,m,caps,k0){
  const x={on:x0.on,b:x0.b,k:x0.k,rgb:x0.rgb,fx:null};
  if(!m.h&&!m.v){if(Math.abs(dx)>=Math.abs(dy))m.h=1;else if(caps.ct||caps.col)m.v=Math.abs(dy)>ROC_LS_DEAD?1:0;} // the first direction counts at once…
  else if(!m.h&&Math.abs(dx)>22)m.h=2;                                             // …the other only when it is meant
  if(!m.v&&(caps.ct||caps.col)&&m.warm!==false&&Math.abs(dy)>ROC_LS_DEAD)m.v=1;
  if(m.warm===false)m.v=0;
  if(m.h){const d=m.h===2?dx-Math.sign(dx)*Math.min(Math.abs(dx),22):dx;x.b=rocLsClamp(x0.b+d/Math.max(60,w),0,1);}
  if(m.v){const d=dy-Math.sign(dy)*Math.min(Math.abs(dy),ROC_LS_DEAD);x.rgb=null;x.k=Math.round(rocLsClamp((x0.k||k0||3000)-d*ROC_LS_KPX,caps.kmin,caps.kmax)/50)*50;}
  x.on=x.b>=.01;return x;
}
// ---- the scale at the finger ----
function rocLsHint(card,ev,x,caps,scale){
  const wr=card.shadowRoot&&card.shadowRoot.querySelector('.wrap');if(!wr)return;
  let h=card._lsHint;
  if(!h||!h.isConnected){h=card._lsHint=document.createElement('div');h.className='roc-ls-hint';h.setAttribute('aria-hidden','true');h.innerHTML='<i></i><b></b>';wr.appendChild(h);}
  const r=wr.getBoundingClientRect(),z=r.width/(wr.offsetWidth||r.width)||1,px=(ev.clientX-r.left)/z,py=(ev.clientY-r.top)/z,left=px>wr.offsetWidth-200,vh=Math.min(wr.offsetHeight,((window.innerHeight||r.bottom)-r.top)/z),lang=rocHcLang(card._hass);
  h.classList.toggle('l',left);h.classList.toggle('bare',!scale);h.classList.add('on');
  h.style.left=rocLsClamp(px+(left?-74:40),6,wr.offsetWidth-44)+'px';h.style.top=rocLsClamp(py-75,Math.max(6,-r.top/z+6),Math.max(6,vh-160))+'px';
  if(scale)h.firstChild.style.top=((caps.kmax-(x.k||3000))/Math.max(1,caps.kmax-caps.kmin)*100).toFixed(1)+'%';
  h.lastChild.innerHTML=rocHcEsc(x.on?Math.round(x.b*100)+' %':rocLsT(lang,'off'))+(scale?'<br>'+rocHcEsc(x.k?x.k.toLocaleString(lang)+' K':rocLsT(lang,'color')):'');
}
function rocLsUnhint(card){if(card._lsHint)card._lsHint.classList.remove('on');}
// ---- gestures: tap, hold, drag; `h`: {ids() , w() px of the whole brightness, tap(), hold(), warm()} ----
function rocLsWire(card,el,h){
  let p=null;
  const end=function(ev,ok){
    const q=p;if(!q)return;clearTimeout(q.t);p=null;el.classList.remove('dragging');rocLsUnhint(card);
    if(!card._hass)return;
    if(q.on){rocLsSend(card,q.set,q.what);rocLsPaint(card);}
    else if(ok&&!q.held)h.tap();
  };
  el.addEventListener('pointerdown',function(ev){
    if((ev.button!=null&&ev.button>0)||!card._hass)return;
    ev.stopPropagation();if(p&&ev.isPrimary===false)return;if(p)clearTimeout(p.t);
    const q=p={id:ev.pointerId,x:ev.clientX,y:ev.clientY,m:{warm:h.warm()},from:{},set:null,on:false};
    if(ev.pointerType!=='touch')try{el.setPointerCapture(ev.pointerId);}catch(_){} // let go anywhere, it is still this pill's (a finger is by itself)
    h.ids().forEach(function(id){q.from[id]=rocLsNow(card,id);});
    q.t=setTimeout(function(){
      if(p!==q||q.on)return;q.held=true;
      if(card._config.haptic!==false)try{window.dispatchEvent(new CustomEvent('haptic',{detail:'medium'}));}catch(_){}
      h.hold();
    },Number(card._config&&card._config.hold_delay)||450);
  });
  el.addEventListener('pointermove',function(ev){
    const q=p;if(!q||ev.pointerId!==q.id||q.held)return;
    const dx=ev.clientX-q.x,dy=ev.clientY-q.y,S=card._hass.states;
    if(!q.on){
      if(Math.hypot(dx,dy)<7)return;
      clearTimeout(q.t);
      const ids=Object.keys(q.from).filter(function(id){return S[id]&&rocLcCaps(S[id]).dim&&S[id].state!=='unavailable';}),ver=Math.abs(dy)>Math.abs(dx);
      if(!ids.length||(ver&&!ids.some(function(id){const c=rocLcCaps(S[id]);return q.from[id].on&&(c.ct||c.col)&&q.m.warm!==false;}))){p=null;try{el.releasePointerCapture(q.id);}catch(_){}return;} // nothing to set this way (an unlit light has no warmth): the page scrolls
      q.on=true;q.ids=ids;el.classList.add('dragging');rocLsKeep(card,ids);
      try{el.setPointerCapture(q.id);}catch(_){}
    }
    ev.preventDefault();ev.stopPropagation();
    const al=rocLsAdaptive(card),k0=al&&rocHcNum(al.attributes.color_temp_kelvin)||3000,w=h.w();
    // several at once keep their ratio: the brightest is moved, the others follow it
    const top=q.ids.reduce(function(a,id){return q.from[id].b>q.from[a].b?id:a;},q.ids[0]),b0=q.from[top].b;
    const c0=rocLcCaps(S[top]),lead=rocLsDrag(q.from[top],dx,dy,w,q.m,c0,k0),set={};
    q.ids.forEach(function(id){
      if(id===top){set[id]=lead;return;}
      const f=q.from[id],c=rocLcCaps(S[id]),x=rocLsDrag(f,0,dy,w,{h:0,v:q.m.v,warm:q.m.v?undefined:false},c,k0);
      x.b=b0>.01?rocLsClamp(f.b*lead.b/b0,0,1):lead.b;x.on=x.b>=.01;set[id]=x;
    });
    q.set=set;q.what=(q.m.h||!q.from[top].on?'b':'')+(q.m.v?'c':'')||'b';
    if(b0<=.01&&q.m.v)q.what='bc';
    q.ids.forEach(function(id){rocLsShow(card,id,set[id],true);});
    rocLsPaint(card);rocLsHint(card,ev,lead,c0,!!q.m.v);
    // the lamp follows while the finger moves, at most twice a second
    const now=Date.now();if(!q.sent)q.sent=now;
    if(now-q.sent>550&&q.ids.some(function(id){return set[id].on;})){q.sent=now;const live={};q.ids.forEach(function(id){if(set[id].on)live[id]=set[id];});rocLsSend(card,live,q.what,{live:true});}
  });
  el.addEventListener('pointerup',function(ev){if(!p||ev.pointerId!==p.id)return;ev.stopPropagation();end(ev,true);});
  el.addEventListener('pointercancel',function(ev){if(p&&ev.pointerId===p.id)end(ev,false);});
  el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
  el.addEventListener('click',function(ev){ev.stopPropagation();}); // never the room's tap_action
  el.addEventListener('keydown',function(ev){
    if(!card._hass)return;
    if((ev.key==='Enter'&&ev.shiftKey)||ev.key==='ContextMenu'){ev.preventDefault();h.hold();return;}
    if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();h.tap();return;}
    const d={ArrowRight:[.1,0],ArrowLeft:[-.1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[ev.key];if(!d)return;
    const S=card._hass.states,ids=h.ids().filter(function(id){const c=rocLcCaps(S[id]);return d[1]?(c.ct||c.col)&&h.warm()!==false&&rocLsNow(card,id).on:c.dim;});if(!ids.length)return;
    ev.preventDefault();const set={},m=Math.max.apply(null,ids.map(function(id){return rocLsNow(card,id).b;})),t=rocLsClamp(m+d[0],0,1);
    rocLsKeep(card,ids);
    ids.forEach(function(id){const f=rocLsNow(card,id),c=rocLcCaps(S[id]),x=Object.assign({},f,{fx:null});
      if(d[1]){x.k=rocLsClamp((f.k||3000)+d[1]*200,c.kmin,c.kmax);x.rgb=null;}else{x.b=m>.01?rocLsClamp(f.b*t/m,0,1):t;x.on=x.b>=.01;}set[id]=x;});
    rocLsSend(card,set,d[1]?'c':'b');rocLsPaint(card);
  });
}
// ---- the look ----
// A lit pill: from a hint of the light's colour to the full colour at the edge of the brightness, the border in that colour.
function rocLsFill(rgb){const c=rgb.map(Math.round).join(',');return'linear-gradient(90deg,rgba('+c+',.14),rgba('+c+',.62) calc(100% - 5px),rgb('+c+') calc(100% - 3px))';}
const ROC_LS_A='<svg class="roc-lcp-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20 12 4l7 16M8 14h8"/></svg>';
// everything here that shows the lights: the pills, the bulb, the lit surfaces of the photo, the open panel
function rocLsPaint(card){
  if(!card._hass||!card.shadowRoot)return;
  const S=card._hass.states,lc=card._lcCfg,lang=rocHcLang(card._hass),ring=lc&&lc.lux_sensor?lcBorderColor(S[lc.lux_sensor]&&S[lc.lux_sensor].state,lc):'var(--roc-border-c)';
  (card._lcPills||[]).forEach(function(p){
    const st=S[p.entity],un=!st||st.state==='unavailable'||st.state==='unknown',light=lcUsesSlider(p.entity),dim=light&&(lcIsDimmable(st)||rocLcCaps(st).dim);
    const x=light?rocLsNow(card,p.entity):{on:!un&&st.state!=='off',b:1},on=!un&&x.on,pct=on?(dim?Math.max(1,Math.round(x.b*100)):100):0,rgb=light?rocLsRgb(x,st):[255,179,92],auto=on&&light&&rocLsIsAuto(card,p.entity);
    p.el.classList.toggle('on',on);p.el.classList.toggle('unavailable',un);
    p.el.style.setProperty('--lcp-col',lcFillCss(rgb));p.el.style.setProperty('--lcp-solid','rgb('+rgb.join(',')+')');
    setSt(p.el,'borderColor',on?'rgba('+rgb.map(Math.round).join(',')+',.75)':ring);
    if(p.fill){setSt(p.fill,'width',pct+'%');const bg=rocLsFill(rgb);if(p._bg!==bg){p._bg=bg;p.fill.style.background=bg;}setSt(p.fill,'boxShadow',on?'0 0 18px rgba('+rgb.map(Math.round).join(',')+',.45)':'none');}
    const txt=un?'—':(on&&dim?pct+' %':rocFmtState(card._hass,light&&st.state!==(on?'on':'off')?Object.assign({},st,{state:on?'on':'off'}):st,{})),key=txt+(auto?'|a':'');
    if(p.val&&p._txt!==key){p._txt=key;p.val.innerHTML=(auto?ROC_LS_A:'')+'<span>'+rocHcEsc(txt)+'</span>';}
    const lab=p.name+', '+txt+(auto?', '+rocLsT(lang,'auto'):'')+(on&&light&&x.k?', '+x.k+' K':'');if(p._lab!==lab){p._lab=lab;p.el.setAttribute('aria-label',lab);}
    const c=light?rocLcCaps(st):null,free=!!c&&c.dim&&(c.ct||c.col)&&(lc&&lc.warmth)!==false;setSt(p.el,'touchAction',free&&on?'none':'pan-y');
    if(light&&!p.tip){p.tip=1;p.el.title=rocLsT(lang,free?'hint_l':'hint_ln');}
    if(p.icon&&!p.cfg.icon){
      const ic=light?(on?'mdi:lightbulb':'mdi:lightbulb-outline'):(on?'mdi:power':'mdi:power-off');
      if(p.icon.getAttribute('icon')!==ic)p.icon.setAttribute('icon',ic);
    }
  });
  const A=card._lcAll;
  if(A){
    const ids=A.ids(),l=ids.map(function(id){return{id:id,x:rocLsNow(card,id)};}).filter(function(o){return o.x.on;}),m=l.reduce(function(a,o){return!a||o.x.b>a.x.b?o:a;},null);
    const gr=A.cfg.entity&&S[A.cfg.entity],on=l.length>0||(!ids.length&&!!gr&&gr.state==='on'),c=m?rocLsRgb(m.x,S[m.id]).map(Math.round).join(','):'255,179,92';
    A.el.classList.toggle('on',on);A.el.setAttribute('aria-pressed',String(on));setSt(A.el,'borderColor',on?'rgba('+c+',.75)':ring);setSt(A.el,'color',on?'rgb('+c+')':'');setSt(A.el,'touchAction',on&&(lc&&lc.warmth)!==false?'none':'pan-y');
    setSt(A.el,'boxShadow',on?'inset 0 0 14px rgba('+c+',.35)':'');
  }
  if(card._lsPend){const P=card._lsPend;for(const k in card._cardEls){const e=card._cardEls[k];if(e&&typeof e.rocSim==='function')e.rocSim(P);}}
  if(card._ls)rocLsSync(card);
}
// the strip's pills and its bulb, once they are in the page
function rocLsMount(card,pills){
  const lc=card._lcCfg||{},warm=function(){return lc.warmth!==false;};card._lsPend={};card._lsHint=null;card._lcAll=null;
  pills.forEach(function(rec){
    const id=rec.entity,light=lcUsesSlider(id);
    rocLsWire(card,rec.el,{ids:function(){return light?[id]:[];},w:function(){return rec.el.clientWidth;},warm:warm,
      tap:function(){if(light)rocLsKeep(card,[id]);if(card._lsPend)delete card._lsPend[id];card._exec({action:'toggle',entity:id});},
      hold:function(){if(!light||lc.hold==='more-info')card._exec({action:'more-info',entity:id});else rocLsOpen(card,id);}});
  });
  const a=rocLsAll(lc),el=a&&card.shadowRoot.querySelector('[data-lca]');
  if(el){
    const ids=function(){return rocLsLights(lc).filter(function(id){const s=card._hass&&card._hass.states[id];return s&&s.state!=='unavailable';});};
    card._lcAll={el:el,cfg:a,ids:ids};
    rocLsWire(card,el,{ids:ids,w:function(){const f=pills[0]&&pills[0].el.clientWidth;return(f||120)*1.5;},warm:warm,
      tap:function(){
        const S=card._hass.states,L=ids(),t=a.entity&&S[a.entity]?[a.entity]:L,on=L.some(function(id){return rocLsNow(card,id).on;})||(!!a.entity&&!!S[a.entity]&&S[a.entity].state==='on');if(!t.length)return;
        rocLsKeep(card,L);L.forEach(function(id){delete card._lsPend[id];});
        if(card._config.haptic!==false)try{window.dispatchEvent(new CustomEvent('haptic',{detail:'light'}));}catch(_){}
        rocLsCall(card,'homeassistant',on?'turn_off':'turn_on',{entity_id:rocLsIds(t)});
      },
      hold:function(){if(lc.hold==='more-info'&&a.entity)card._exec({action:'more-info',entity:a.entity});else rocLsOpen(card,null);}});
    el.setAttribute('aria-label',a.name||rocLsT(rocHcLang(card._hass),'room'));el.title=rocLsT(rocHcLang(card._hass),'hint_a');
  }
  const R=RocLsAgain;if(R&&R.key===cfgKey(card._config)&&Date.now()-R.at<8000&&!card._config._roc_mini){RocLsAgain=null;setTimeout(function(){if(card.isConnected&&card._hass)rocLsOpen(card,R.id,R.msg);},60);}
}
let RocLsAgain=null; // a panel open while the dashboard was saved opens again in the card Home Assistant builds anew
