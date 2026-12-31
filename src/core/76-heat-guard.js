// ---- The heater guard (8.3.0) --------------------------------------------------------------------
// Does the heater really heat when Versatile Thermostat calls it? VTherm's central boiler sensor is
// only its REQUEST. On 2026-12-23 Home Assistant restarted while the heater's relay was unavailable:
// the one "turn on" was lost, VTherm said "on" for hours and the flat got cold without a word.
// Four faults, found from the states alone (and, for the third, the phases' last hour):
//   relay — called, but the relay VTherm switches is off;     gone  — called, the relay does not answer;
//   power — called, the relay is on (or unknown), no phase draws anything (heating.log.boiler_phases);
//   stuck — not called, but the relay is on.
// The relay is read from VTherm itself (central_boiler_manager.service_activate), nothing to set up.
// Shown on the overview, on the floor plan, in the house panel and on the heating button's badge;
// heating.heater_alert: false hides it there (the settings check still lists it).
// The same comparison over the past finds the OUTAGES the strategy leaves out of its verdict.
const ROC_HG_MIN={relay:3,gone:3,stuck:5};
const ROC_HG_JOIN=5*60000,ROC_HG_RECOVER=6*3600000;
const ROC_HG_STR={
  en:{t_relay:'The heater is not heating',t_gone:'The heater is not heating',t_power:'The heater draws no current',t_stuck:'The heater runs although no room calls it',
    x_relay:'Called since {t}, but its relay is off.',x_gone:'Called since {t}, but its relay does not answer.',x_power:'Called since {t}, but it draws no current. Check its breaker.',x_stuck:'Its relay has been on since {t}.',
    room:'{r} {c} °C, target {g} °C.',on:'Turn the heater on',off:'Turn the heater off',busy:'Sent…',open:'Open heating',
    b_fault:'not heating',waits:'Waiting for heat',b_idle:'on, drawing nothing now',b_held:'waits for the low tariff',s_out:'Left out of the verdict — the heater was called but did not heat: {l}.'},
  cs:{t_relay:'Kotel netopí',t_gone:'Kotel netopí',t_power:'Kotel nebere proud',t_stuck:'Kotel běží, i když ho nikdo nevolá',
    x_relay:'Od {t} ho termostat volá, ale relé je vypnuté.',x_gone:'Od {t} ho termostat volá, ale relé neodpovídá.',x_power:'Od {t} ho termostat volá, ale nebere proud. Zkontroluj jistič.',x_stuck:'Relé je zapnuté od {t}.',
    room:'{r} {c} °C, cíl {g} °C.',on:'Zapnout kotel',off:'Vypnout kotel',busy:'Odesláno…',open:'Otevřít topení',
    b_fault:'netopí',waits:'Čeká na teplo',b_idle:'zapnutý, teď nebere proud',b_held:'čeká na nízký tarif',s_out:'Do verdiktu se nepočítá doba, kdy byl kotel volaný, ale netopil: {l}.'}
};
function rocHgT(lang,k,v){const t=ROC_HG_STR[lang]||ROC_HG_STR.en;let s=t[k]!=null?t[k]:(ROC_HG_STR.en[k]!=null?ROC_HG_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// what VTherm calls to switch the heater: {domain, service, entity, data} for a switch it turns on / off, else null
function rocHgCall(bs,on){
  const m=bs&&bs.attributes&&bs.attributes.central_boiler_manager,s=m&&typeof m==='object'?m[on?'service_activate':'service_deactivate']:null;
  if(!s||typeof s!=='object'||!/^(switch|input_boolean)\.[a-z0-9_]+$/.test(String(s.entity_id||'')))return null;
  const d=String(s.service_domain||''),n=String(s.service_name||'');
  return n===(on?'turn_on':'turn_off')&&/^(switch|input_boolean|homeassistant)$/.test(d)?{domain:d,service:n,entity:String(s.entity_id),data:s.data&&typeof s.data==='object'?s.data:{}}:null;
}
function rocHgRelay(bs){const c=rocHgCall(bs,true);return c?c.entity:'';}
// the largest current of the heater's phases now; NaN when a phase is missing or unavailable
function rocHgAmps(hass,ids){
  let mx=NaN;for(const id of ids||[]){const v=rocHcNum(hass.states[id]&&hass.states[id].state);if(!isFinite(v))return NaN;mx=isFinite(mx)?Math.max(mx,Math.abs(v)):Math.abs(v);}
  return mx;
}
// The fault now, or null (pure). bz: rocAdBoilerLoad's result — how long the phases have been idle.
function rocHgState(hass,cAll,house,bz,now){
  now=now||Date.now();
  const S=(hass&&hass.states)||{},bs=house&&house.boiler&&S[house.boiler];if(!bs)return null;
  const id=rocHgRelay(bs),rs=id&&S[id],L=rocAdLog(cAll),A=rocHgAmps({states:S},L.boilerPhases);
  const at=function(st){const t=Date.parse((st&&(st.last_changed||st.last_updated))||'');return isFinite(t)?t:NaN;};
  const f=function(kind,since){return{kind:kind,since:since,relay:id,call:kind==='relay'?rocHgCall(bs,true):(kind==='stuck'?rocHgCall(bs,false):null)};};
  if(bs.state==='on'){
    if(rs&&rs.state!=='on'){
      const t=Math.max(at(bs),at(rs)),k=rs.state==='off'?'relay':'gone';
      return now-t>=ROC_HG_MIN[k]*60000&&!(A>=ROC_AD_IDLE_A)?f(k,t):null; // a heater that draws current heats, whatever the relay says
    }
    // 8.26.0: a tariff that cuts the heater off: no current is right then, and the wait starts anew after it
    const bt=rocHpBlocks(house),ts=bt&&S[bt.entity];if(ts&&String(ts.state)===bt.high)return null;
    const p=rocHgPower(bs,A,bz,now,ts?at(ts):NaN);
    return p?f('power',p.since):null;
  }
  if(bs.state==='off'&&rs&&rs.state==='on'){
    const t=Math.max(at(bs),at(rs));
    return now-t>=ROC_HG_MIN.stuck*60000&&!(A<ROC_AD_IDLE_A)?f('stuck',t):null;
  }
  return null;
}
// Called for ROC_AD_IDLE_MIN and no phase at ROC_AD_IDLE_A or more for as long — from the phases' history:
// a meter's noise of a few hundredths of an ampere keeps changing the state, so its last_changed says
// nothing. An electric heater idles on its own thermostat for a while — hence the long window.
function rocHgPower(bs,amps,bz,now,from){
  if(!bs||bs.state!=='on'||!(amps<ROC_AD_IDLE_A)||!bz||!isFinite(bz.idle)||now-bz.at>=ROC_AD_BZ_TTL*2)return null;
  let t=Date.parse(bs.last_changed||bs.last_updated||'');if(isFinite(from)&&from>t)t=from;
  const m=isFinite(t)?(now-t)/60000:NaN;
  return bz.idle>=ROC_AD_IDLE_MIN&&m>=ROC_AD_IDLE_MIN?{called:m,since:Math.max(t,now-(bz.full?m:bz.idle)*60000)}:null;
}
// title and sentence of a fault; the coldest room (against its target) says how much it matters
function rocHgText(hass,lang,f,rooms){
  const d=new Date(f.since),today=new Date().toDateString()===d.toDateString();
  const tm=d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'})),t=today?tm:d.toLocaleDateString(lang,{day:'numeric',month:'numeric'})+' '+tm;
  let w=null;
  if(f.kind!=='stuck')(rooms||[]).forEach(function(r){const m=rocHcModel(hass.states[r.entity]),g=m.target-m.cur;if(m.on&&isFinite(g)&&g>0&&(!w||g>w.g))w={g:g,r:r,m:m};});
  return{title:rocHgT(lang,'t_'+f.kind),text:rocHgT(lang,'x_'+f.kind,{t:t})+(w?' '+rocHgT(lang,'room',{r:rocHpName(hass,w.r),c:rocHcFmt(lang,w.m.cur),g:rocHcFmt(lang,w.m.target)}):'')};
}
// the house entities, remembered: finding VTherm's walks the whole registry, and the pages ask on every update
function rocHgHouse(card){
  const h=card._hass,c=card._hgH;
  if(c&&c.e===h.entities&&c.c===card._config&&(!c.h.boiler||h.states[c.h.boiler])&&c.h.relay===rocHgRelay(c.h.boiler&&h.states[c.h.boiler]))return c.h;
  const n=rocHpHouse(h,card._config);card._hgH={e:h.entities,c:card._config,h:n};return n;
}
// the card's fault now, as the pages show it (null: none, or heating.heater_alert: false)
function rocHgNow(card,house){
  const H=card._config&&card._config.heating;if(H&&H.heater_alert===false)return null;
  return rocHgState(card._hass,card._config,house||rocHgHouse(card),card._adBz);
}
// one word for the heater: what it does, not only what VTherm asks of it
function rocHgWord(lang,bs,f,amps,held){
  if(f&&f.kind!=='stuck')return{t:rocHgT(lang,'b_fault'),c:'bad'};
  if(bs.state==='on'&&held)return{t:rocHgT(lang,'b_held'),c:''}; // 8.26.0: called, but the tariff cuts it off
  if(bs.state==='on')return amps<ROC_AD_IDLE_A?{t:rocHgT(lang,'b_idle'),c:''}:{t:rocHpT(lang,'b_on'),c:'hot'};
  return f?{t:rocHpT(lang,'b_on'),c:'bad'}:{t:rocHpT(lang,'b_off'),c:''};
}
const ROC_HG_CSS='.roc-hg{display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap;box-sizing:border-box;border-radius:14px;padding:12px 14px 12px 18px;background:#4a1719;color:#fff;font:15px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);--mdc-icon-size:30px;}'
  +'.roc-hg[hidden]{display:none;}.roc-hg.stuck{background:#4a3410;}.roc-hg>ha-icon{flex:none;color:#ffb4b4;}.roc-hg.stuck>ha-icon{color:#ffd08a;}.roc-hg .hg-t{flex:1 1 220px;min-width:0;}.roc-hg .hg-t b{display:block;font-size:18px;font-weight:600;}.roc-hg .hg-t span{color:#ffd9d9;}.roc-hg.stuck .hg-t span{color:#ffe7c2;}'
  +'.roc-hg .hg-b{display:flex;gap:8px;flex-wrap:wrap;}.roc-hg button{min-height:46px;border:0;border-radius:12px;padding:0 18px;font:inherit;font-weight:600;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;-webkit-tap-highlight-color:transparent;}.roc-hg button.go{background:#ffd9d9;color:#3a0d0f;}.roc-hg.stuck button.go{background:#ffe0ad;color:#33230a;}.roc-hg button:disabled{opacity:.6;cursor:default;}.roc-hg button:focus-visible{outline:2px solid #fff;outline-offset:2px;}'
  +'.roc-ov>.roc-hg{grid-area:al;}.roc-ov-side>.roc-hg.in{flex:1 0 auto;border-radius:14px;padding:14px 16px;align-content:space-between;}.roc-hg.in>ha-icon{display:none;}.roc-hg.in .hg-t{flex:1 1 100%;}.roc-hg.in .hg-t b{font-size:21px;}.roc-hg.in .hg-b{flex:1 1 100%;}.roc-hg.in button{flex:1 1 auto;padding:0 10px;}';
function rocHgHtml(lang,f,x,open,busy){
  const E=rocHcEsc;
  return'<ha-icon icon="'+(f.kind==='stuck'?'mdi:alert-outline':'mdi:fire-off')+'"></ha-icon><div class="hg-t"><b>'+E(x.title)+'</b><span>'+E(x.text)+'</span></div>'
    +'<div class="hg-b">'+(f.call?'<button type="button" class="go" data-hg="call"'+(busy?' disabled':'')+'>'+E(rocHgT(lang,busy?'busy':(f.kind==='stuck'?'off':'on')))+'</button>':'')
    +(open?'<button type="button" data-hg="open">'+E(rocHgT(lang,'open'))+'</button>':'')+'</div>';
}
function rocHgClick(card,e){
  const b=e.target&&e.target.closest&&e.target.closest('[data-hg]');if(!b||b.disabled)return;
  if(e.stopPropagation)e.stopPropagation();
  if(b.getAttribute('data-hg')==='open'){rocHpOpen(card);return;}
  const f=rocHgNow(card);if(!f||!f.call)return;
  card._hgBusy=Date.now();
  Promise.resolve(card._hass.callService(f.call.domain,f.call.service,Object.assign({},f.call.data,{entity_id:f.call.entity}))).catch(function(){card._hgBusy=0;});
  rocHgPaint(card);if(card._hp)rocHpUpdate(card);
}
function rocHgBusy(card){return!!card._hgBusy&&Date.now()-card._hgBusy<20000;}
// The overview's alert: a row of its own above everything, there only while there is a fault.
function rocHgPaint(card){
  const sr=card.shadowRoot,root=sr&&sr.querySelector('[data-ov-root]');if(!root||!card._hass)return;
  const f=rocHgNow(card);let el=root.querySelector('[data-hg-ov]');
  // 8.4.0: a page with the weather in its column shows the alert in the weather's place — the rooms do not move
  const wx=root.querySelector('[data-ov-wx]');
  if(wx){
    wx.classList.toggle('min',!!f);
    if(!f){if(el)el.remove();return;}
    if(!el){el=document.createElement('div');el.setAttribute('data-hg-ov','');el.setAttribute('role','alert');el.addEventListener('click',function(e){rocHgClick(card,e);});const at=wx.closest('.roc-ovpair')||wx;at.parentNode.insertBefore(el,at);} // 8.7.0: over the whole line the weather shares
    const lg=rocHcLang(card._hass);el.className='roc-hg in '+f.kind;
    rocHtml(el,rocHgHtml(lg,f,rocHgText(card._hass,lg,f,rocHpRooms(card._config,rocFpCfgAny(card._config,-1))),true,rocHgBusy(card)));
    return;
  }
  if(!f){if(el){el.remove();if(card._hgGrid){root.style.gridTemplateAreas=card._hgGrid.a;root.style.gridTemplateRows=card._hgGrid.r;}}card._hgGrid=null;return;}
  if(!el){
    const a=root.style.gridTemplateAreas,n=(/"([^"]*)"|'([^']*)'/.exec(a)||['','gr'])[1]||'gr';
    card._hgGrid={a:a,r:root.style.gridTemplateRows};
    root.style.gridTemplateAreas='"'+n.trim().split(/\s+/).map(function(){return'al';}).join(' ')+'" '+a;
    root.style.gridTemplateRows='auto '+card._hgGrid.r;
    el=document.createElement('div');el.setAttribute('data-hg-ov','');el.setAttribute('role','alert');
    el.addEventListener('click',function(e){rocHgClick(card,e);});
    root.insertBefore(el,root.firstChild);
  }
  const lang=rocHcLang(card._hass);el.className='roc-hg '+f.kind;
  rocHtml(el,rocHgHtml(lang,f,rocHgText(card._hass,lang,f,rocHpRooms(card._config,rocFpCfgAny(card._config,-1))),true,rocHgBusy(card)));
}
// While the overview or the plan shows and there is a heater, look every minute: a fault is a state
// that LASTS, so no state change announces it. Reads the phases' history only when they are idle now.
function rocHgWatch(card){
  const hass=card._hass,cAll=card._config,house=hass&&rocHgHouse(card),bs=house&&house.boiler&&hass.states[house.boiler];
  const on=!!bs&&card.isConnected&&(card._ovActive||card._fpActive)&&!(cAll.heating&&cAll.heating.heater_alert===false);
  if(!on){if(card._hgT){clearTimeout(card._hgT);card._hgT=null;}return;}
  if(bs.state==='on'&&rocHgAmps(hass,rocAdLog(cAll).boilerPhases)<ROC_AD_IDLE_A)rocAdBoilerLoad(card);
  if(card._hgT)return;
  card._hgT=setTimeout(function(){card._hgT=null;
    if(!card.isConnected)return;
    if(card._ovActive)rocOvLensUpdate(card);else if(card._fpActive)rocFpDockUpdate(card);},60000);
}
// ---- the past: when was the heater called but did not heat (pure) ----
// boiler, relay: [[ms, state]]; idle: [[from, to]] spans in which no phase drew anything. → [[from, to]]
function rocHgOutages(boiler,relay,idle,from,to){
  const cut=[from,to],raw=[];
  (boiler||[]).concat(relay||[]).forEach(function(p){if(p[0]>from&&p[0]<to)cut.push(p[0]);});
  (idle||[]).forEach(function(p){p.forEach(function(t){if(t>from&&t<to)cut.push(t);});});
  cut.sort(function(a,b){return a-b;});
  const inI=function(t){return(idle||[]).some(function(p){return t>=p[0]&&t<p[1];});};
  const span=function(test,min){
    const o=[];for(let i=0;i<cut.length-1;i++){if(cut[i+1]<=cut[i]||!test(cut[i]))continue;const l=o[o.length-1];if(l&&cut[i]-l[1]<=ROC_HG_JOIN)l[1]=cut[i+1];else o.push([cut[i],cut[i+1]]);}
    return o.filter(function(p){return p[1]-p[0]>=min*60000;});
  };
  const called=function(t){return rocStAt(boiler||[],t)==='on';};
  if((relay||[]).length)span(function(t){const r=rocStAt(relay,t);return called(t)&&r!==undefined&&r!=='on';},5).forEach(function(p){raw.push(p);});
  span(function(t){return called(t)&&inI(t);},ROC_AD_IDLE_MIN).forEach(function(p){raw.push(p);});
  raw.sort(function(a,b){return a[0]-b[0];});
  const out=[];raw.forEach(function(p){const l=out[out.length-1];if(l&&p[0]<=l[1]+ROC_HG_JOIN)l[1]=Math.max(l[1],p[1]);else out.push(p.slice());});
  return out;
}
// five-minute statistics of the phases (their maximum) → the spans in which every phase was idle (pure)
function rocHgIdleSpans(stats,ids){
  const by={};
  for(const id of ids||[]){const R=stats&&stats[id];if(!Array.isArray(R)||!R.length)return[];R.forEach(function(r){const t=rocAnMs(r.start),v=rocHcNum(r.max);if(!isFinite(t)||!isFinite(v))return;const b=by[t]||(by[t]={n:0,m:0});b.n++;b.m=Math.max(b.m,Math.abs(v));});}
  const out=[],n=(ids||[]).length;if(!n)return out;
  Object.keys(by).map(Number).sort(function(a,b){return a-b;}).forEach(function(t){if(by[t].n<n||by[t].m>=ROC_AD_IDLE_A)return;const l=out[out.length-1];if(l&&t-l[1]<1000)l[1]=t+300000;else out.push([t,t+300000]);});
  return out;
}
function rocHgSpanText(lang,l){
  const d=function(t){return new Date(t).toLocaleDateString(lang,{day:'numeric',month:'numeric'});},h=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  return l.map(function(p){return d(p[0])+' '+h(p[0])+'–'+h(p[1])+' ('+rocHcDur(lang,Math.round((p[1]-p[0])/60000))+')';}).join(', ');
}
