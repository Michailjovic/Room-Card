// ---- Lenses on the floor plan + the house heating panel (7.3.0, HEATING_PLAN.md decision 10) -----
// The floor plan page is the hub: one plan, switchable lenses. A lens is a preset over the plan's
// layers — what is emphasised, what a tap on a room does, which panel its dock button opens:
//   overview (default) — the plan as it always was, a tap switches to the room;
//   heating — loops and thermostats in front, now → target on every label, a tap opens the room's
//             heating controller (A, 67-heat-control.js) beside the plan.
// The lenses sit in a dock under the plan, next to optional section launchers (floorplan.dock).
// Every lens button carries a badge in every lens, so an event is seen without switching; a lens
// never switches by itself. A tap on the active lens's button opens its panel — for heating the
// house panel (C): rooms, the house mode (Versatile Thermostat's central mode), the boiler, the
// tariff and the main supply. A banner on the plan says when the central mode stopped the heating.
// Config: floorplan.lenses / lens / dock / pause_banner; the house entities in the card's
// `heating:` block (central_mode, boiler, tariff, supply), the VTherm ones found by themselves.
const ROC_LENSES={overview:{icon:'mdi:floor-plan'},lights:{icon:'mdi:lightbulb-group'},heating:{icon:'mdi:heating-coil'},cleaning:{icon:'roc:vacuum'}}; // 7.9.3: the vacuum widget's robot pictogram (was mdi:broom); 7.4.0: lights, cleaning (69-lights-clean.js)
const ROC_HP_STR={
  en:{lens_overview:'Overview',lens_heating:'Heating',house:'Heating · house',mode:'House mode',boiler:'Heater',b_on:'running',b_off:'off',
    hot_water:'Hot water',hw_heat:'heating',hw_target:'target {t}',
    tariff:'Tariff',high:'high (VT)',low:'low (NT)',supply:'Main supply',rooms:'Rooms',close:'Close',
    ban_central:'Heating paused by the central mode',ban_tariff:'The heating waits for the low tariff',ban_mode:'mode: {m}',since:'since {t}',
    heat_n:'{n} heating',none_heat:'Nothing heats',warn:'Check: {r}',
    m_Auto:'Auto','m_Stopped':'Stopped','m_Heat only':'Heat only','m_Cool only':'Cool only','m_Frost protection':'Frost protection'},
  cs:{lens_overview:'Přehled',lens_heating:'Topení',house:'Topení · dům',mode:'Režim domu',boiler:'Kotel',b_on:'běží',b_off:'stojí',
    hot_water:'Teplá voda',hw_heat:'ohřívá',hw_target:'cíl {t}',
    tariff:'Tarif',high:'vysoký (VT)',low:'nízký (NT)',supply:'Hlavní přívod',rooms:'Místnosti',close:'Zavřít',
    ban_central:'Topení pozastaveno centrálním režimem',ban_tariff:'Topení čeká na nízký tarif',ban_mode:'režim: {m}',since:'od {t}',
    heat_n:'Topí {n}',none_heat:'Nic netopí',warn:'Zkontroluj: {r}',
    m_Auto:'Automaticky','m_Stopped':'Zastaveno','m_Heat only':'Jen topení','m_Cool only':'Jen chlazení','m_Frost protection':'Proti mrazu'},
};
// 8.0.3: write a panel fragment only when its HTML changed. Comparing against innerHTML
// serialised the DOM back on every tick, and markup the browser re-serialises differently
// (an escaped apostrophe, say) never compared equal, so that fragment was rebuilt each time.
function rocHtml(el,h){
  if(!el||el._rocH===h)return;
  el._rocH=h;el.innerHTML=h;
}
function rocHpT(lang,k,v){const t=ROC_HP_STR[lang]||ROC_HP_STR.en;let s=t[k]!=null?t[k]:(ROC_HP_STR.en[k]!=null?ROC_HP_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// The lenses of a plan page: floorplan.lenses (known names, in order), else overview, then lights
// (a plan room with lights), heating (a thermostat) and cleaning (AnyVac on the plan) — each when
// the plan has something for it. One lens = no lens buttons.
function rocFpLenses(def){
  if(!def)return[];
  let l=Array.isArray(def.lenses)?def.lenses.map(String).filter(function(x,i,a){return ROC_LENSES[x]&&a.indexOf(x)===i;}):null;
  if(!l){
    const R=(Array.isArray(def.rooms)?def.rooms:[]).filter(function(r){return r&&typeof r==='object';});
    l=['overview'];
    if(R.some(function(r){return Array.isArray(r.lights)?r.lights.length:!!r.lights;}))l.push('lights');
    if(R.some(function(r){return r.climate;}))l.push('heating');
    if((def.source&&def.source.anyvac)||(Array.isArray(def.vacuums)&&def.vacuums.length)||R.some(function(r){return r.anyvac_room;}))l.push('cleaning');
  }
  return l;
}
// The lens shown now: the one picked on this page, else floorplan.lens, else the first. Null on a
// page with fewer than two lenses (the plan then draws as before 7.3.0).
function rocFpLensCur(card,def,idx){
  const l=rocFpLenses(def);if(l.length<2)return null;
  const by=card._fpLensBy||{},k=idx==null?card._roomIdx:idx;
  if(by[k]&&l.indexOf(by[k])>=0)return by[k];
  return l.indexOf(def.lens)>=0?def.lens:l[0];
}
// The thermostats the house panel lists: the plan's rooms (of this page, else the first plan in the
// card), then heating.rooms; each with the name the user knows the room by.
function rocHpRooms(cAll,def){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  if(!def){const r=rooms.find(function(x){return x&&x.floorplan&&!x.overview&&typeof x.floorplan==='object';});def=r?r.floorplan:null;}
  const out=[],seen={};
  const add=function(e,nm){if(!e||seen[e])return;seen[e]=1;const c=rocHcCfg(cAll,e);out.push({entity:e,name:c.name||nm||''});};
  (def&&Array.isArray(def.rooms)?def.rooms:[]).forEach(function(r){
    if(!r||!r.climate)return;
    const cr=r.room!=null?rooms.find(function(x){return x&&String(x.id)===String(r.room);}):null;
    add(String(r.climate),r.name||(cr&&cr.overview_tile&&cr.overview_tile.name)||(cr&&cr.name)||'');
  });
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{};
  (Array.isArray(H.rooms)?H.rooms:[]).forEach(function(r){if(r&&r.climate)add(String(r.climate),r.name);});
  return out;
}
function rocHpName(hass,r){const st=hass&&hass.states[r.entity];return r.name||(st&&st.attributes&&st.attributes.friendly_name)||r.entity;}
// House entities: the card's heating.central_mode / boiler, else Versatile Thermostat's own (its
// central configuration: a select with Auto / Stopped, the central boiler binary sensor).
function rocHpHouse(hass,cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{},E=(hass&&hass.entities)||{},S=(hass&&hass.states)||{};
  const vt=function(test){return Object.keys(E).find(function(id){return E[id]&&E[id].platform==='versatile_thermostat'&&S[id]&&test(id,S[id],E[id]);})||'';};
  const mode=typeof H.central_mode==='string'?H.central_mode:(H.central_mode===false?'':vt(function(id,st){const o=st.attributes&&st.attributes.options;return id.indexOf('select.')===0&&Array.isArray(o)&&o.indexOf('Auto')>=0&&o.indexOf('Stopped')>=0;}));
  const boiler=typeof H.boiler==='string'?H.boiler:(H.boiler===false?'':vt(function(id,st,e){return id.indexOf('binary_sensor.')===0&&(e.translation_key==='central_boiler_state'||/central_boiler/.test(id));}));
  const tf=H.tariff&&typeof H.tariff==='object'&&H.tariff.entity?{entity:String(H.tariff.entity),high:String(H.tariff.high_state!=null?H.tariff.high_state:'on'),blocks:H.tariff.blocks_heating===true}:null;
  // 7.4.0: the hot water (a water_heater — not the heating boiler): heating.water_heater, else the only one there is
  const whs=Object.keys(S).filter(function(id){return id.indexOf('water_heater.')===0;});
  const wh=typeof H.water_heater==='string'?H.water_heater:(H.water_heater===false?'':(whs.length===1?whs[0]:''));
  const sup=(Array.isArray(H.supply)?H.supply:[]).map(function(x){return x&&typeof x==='object'?{entity:String(x.entity||''),name:x.name||''}:{entity:String(x||''),name:''};}).filter(function(x){return x.entity;});
  return{mode:mode,boiler:boiler,relay:rocHgRelay(boiler&&S[boiler]),tariff:tf,supply:sup,water:wh};
}
// 8.26.0: heating.tariff.blocks_heating — the heater gets no power in the high tariff. The thermostats stay
// on (their valves work, SmartPI keeps learning), so the pause is read from the tariff, not from them.
function rocHpBlocks(house){return house&&house.tariff&&house.tariff.blocks?house.tariff:null;}
// {since} while the tariff holds the heating, else null (pure)
function rocHpHeld(hass,house){const t=rocHpBlocks(house),s=t&&hass&&hass.states[t.entity];return s&&String(s.state)===t.high?{since:s.last_changed||''}:null;}
// a thermostat's model that knows about it
function rocHpModel(hass,house,st){const m=rocHcModel(st);if(!m.na&&m.on&&rocHpHeld(hass,house))m.held=true;return m;}
// What the heating lens's badge and the banner say, from the thermostats' states (pure).
function rocHeatSum(hass,rooms,house,fault){
  const S=(hass&&hass.states)||{};
  const o={heat:0,pw:0,pause:false,held:false,since:'',warn:[],high:false},hd=rocHpHeld(hass,house);
  rooms.forEach(function(r){
    const st=S[r.entity],m=rocHpModel(hass,house,st);
    const a=(st&&st.attributes)||{},hf=a.heating_failure_detection_manager&&typeof a.heating_failure_detection_manager==='object'?a.heating_failure_detection_manager:null;
    if(!st||m.na||m.safety||(hf&&hf.heating_failure_state==='on'))o.warn.push(rocHpName(hass,r));
    if(m.held){o.pause=o.held=true;return;}
    if(m.on&&(m.action==='heating'||m.action==='preheating')){o.heat++;if(isFinite(m.pw))o.pw=Math.max(o.pw,m.pw);}
    if(m.pause&&/central/.test(m.reason)){o.pause=true;const lc=st.last_changed||'';if(lc&&(!o.since||lc<o.since))o.since=lc;}
  });
  if(o.held&&hd.since&&(!o.since||hd.since<o.since))o.since=hd.since;
  if(house&&house.tariff){const t=S[house.tariff.entity];o.high=!!t&&String(t.state)===house.tariff.high;}
  // one badge: ! (a thermostat to check) > ❚❚ (paused) > VT (high tariff) > how many heat
  if(fault)o.fault=rocHgT(rocHcLang(hass),'t_'+fault.kind); // 8.3.0: the heater guard
  o.badge=o.warn.length||o.fault?{t:'!',c:'var(--roc-alert-c)'}:(o.pause?{t:'II',c:'#f5b041'}:(o.high?{t:'VT',c:'#9aa3ad'}:(o.heat?{t:String(o.heat),c:''}:null)));
  return o;
}
const ROC_FPD_CSS='.roc-fp-dk{position:absolute;left:0;right:0;bottom:0;height:var(--roc-fpd-h,60px);display:flex;align-items:center;justify-content:safe center;gap:var(--roc-ov-dgap,clamp(6px,2.2vw,14px));padding:0 10px;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;z-index:2;}.roc-fp-dk::-webkit-scrollbar{display:none}.roc-fp-dk>*{flex:none}'
  +'.roc-fp-dk .ico{position:relative!important;}.roc-fp-dk .ico.roc-lens-on{box-shadow:0 0 0 2px var(--roc-active-c);}'
  +'.roc-fp-sep{width:1px;height:26px;background:rgba(255,255,255,.18);}'
  +'.roc-fp-ban{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:3;max-width:calc(100% - 24px);box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:16px;background:rgba(40,30,10,.82);border:1px solid #f5b041;color:#ffe2b0;font:600 13px/1.3 var(--paper-font-body1_-_font-family,system-ui,sans-serif);cursor:pointer;flex-wrap:wrap;justify-content:center;text-align:center;-webkit-tap-highlight-color:transparent;}'
  +'.roc-fp-ban.roc-fp-alarm{background:#4a1719;border-color:#ff8f8f;color:#fff;}.roc-fp-ban[hidden]{display:none;}.roc-fp-ban b{font-weight:800;letter-spacing:1px;}.roc-fp-ban span{opacity:.8;font-weight:500;}';
// The dock under the plan: lens buttons, then (floorplan.dock) section launchers. Its buttons go
// through the card's icon pipeline (listeners, section ring and badge), like the overview's dock.
function rocFpDockBuild(card,cAll,def){
  const lenses=rocFpLenses(def),lang=rocHcLang(card._hass),icons=[];
  const lensName=function(l){return l==='lights'||l==='cleaning'?rocLcT(lang,'lens_'+l):rocHpT(lang,'lens_'+l);};
  const cur=rocFpLensCur(card,def);
  const dk=def.dock&&typeof def.dock==='object'?def.dock:(def.dock===true?{}:null);
  const isz=(dk&&dk.size)||'24px';
  const btn=function(id,ic,ttl,extra){
    return'<div class="ico ico-chip'+(extra||'')+'" data-ico="'+escA(id)+'" tabindex="0" role="button" aria-label="'+escA(ttl)+'" title="'+escA(ttl)+'" style="position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:9px;box-sizing:content-box;">'
      +rocLensIconHtml(id,ic,isz)
      +'<span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span></div>';
  };
  let h='';
  if(lenses.length>1)lenses.forEach(function(l){
    const id='__fplens_'+l,ttl=lensName(l);
    icons.push({id:id,icon:ROC_LENSES[l].icon,size:isz,chip:true,tap_action:{action:'fp-lens',lens:l},_ovDock:true,_fpLens:l});
    h+=btn(id,ROC_LENSES[l].icon,ttl,l===cur?' roc-lens-on':'').replace('role="button"','role="button" aria-pressed="'+(l===cur)+'"');
  });
  if(dk){
    const all=card._getSections(cAll).map(function(sx){return sx.def;});
    const list=Array.isArray(dk.sections)?dk.sections.map(function(id){return all.find(function(d){return d.id===id;});}).filter(Boolean):all;
    if(h&&list.length)h+='<span class="roc-fp-sep" aria-hidden="true"></span>';
    list.forEach(function(d){
      const id='__fpdock_'+d.id,ic=d.icon||'mdi:view-dashboard';
      icons.push({id:id,icon:ic,size:isz,chip:true,tap_action:{action:'open-section',section:d.id},_ovDock:true});
      h+=btn(id,ic,d.title||d.id);
    });
  }
  const ban=lenses.indexOf('heating')>=0?'<div class="roc-fp-ban" data-fp-ban role="status" hidden></div>':'';
  return{html:(h?'<div class="roc-fp-dk" data-fp-dock>'+h+'</div>':'')+ban,icons:icons,dock:!!h};
}
// Badges, ring, the active lens and the banner — every state update while the plan page shows.
function rocFpDockUpdate(card){
  const sr=card.shadowRoot,cAll=card._config,hass=card._hass;if(!sr||!hass)return;
  const def=rocFpCfg(cAll,card._roomIdx);if(!def)return;
  const lenses=rocFpLenses(def),cur=rocFpLensCur(card,def),lang=rocHcLang(hass);
  const rooms=rocHpRooms(cAll,def),house=rocHgHouse(card),fault=rocHgNow(card,house),sum=rocHeatSum(hass,rooms,house,fault);
  rocHgWatch(card);
  const other=lenses.some(function(l){return l==='lights'||l==='cleaning';})?rocFpLensBadges(card,def,lang):{};
  lenses.forEach(function(l){
    const el=sr.querySelector('[data-ico="__fplens_'+l+'"]');if(!el)return;
    el.classList.toggle('roc-lens-on',l===cur);el.setAttribute('aria-pressed',String(l===cur));
    rocLensPaint(el,l,other[l],sum,lang); // 7.4.0 lights / cleaning, 7.3.0 heating (7.9.0: shared with the overview dock)
  });
  const ban=sr.querySelector('[data-fp-ban]');
  if(ban){
    ban.classList.toggle('roc-fp-alarm',!!fault);
    if(fault){const x=rocHgText(hass,lang,fault,rooms);rocHtml(ban,'<b>!</b>'+rocHcEsc(x.title)+'<span>· '+rocHcEsc(x.text)+'</span>');ban.hidden=false;return;}
    if(!sum.pause||def.pause_banner===false){ban.hidden=true;return;}
    const ms=house.mode&&hass.states[house.mode],d=sum.since?new Date(sum.since):null;
    const byT=sum.held&&!(ms&&ms.state==='Stopped');
    const parts=[ms&&!byT?rocHpT(lang,'ban_mode',{m:rocHpT(lang,'m_'+ms.state)}):'',d&&!isNaN(d)?rocHpT(lang,'since',{t:d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}))}):''].filter(Boolean);
    const html='<b>II</b>'+rocHcEsc(rocHpT(lang,byT?'ban_tariff':'ban_central'))+(parts.length?'<span>· '+rocHcEsc(parts.join(' · '))+'</span>':'');
    rocHtml(ban,html);
    ban.hidden=false;
  }
}
// 7.9.3: a lens button's icon — an MDI name in <ha-icon>, or `roc:vacuum`, the vacuum widget's
// robot pictogram (the same as on the vacuum widget and the cleaning section)
function rocLensIconHtml(id,ic,isz){
  const st='width:'+isz+';height:'+isz+';display:flex;color:var(--roc-icon-color,#fff);pointer-events:none;position:relative;z-index:2;';
  if(ic==='roc:vacuum')return'<svg data-icoicon="'+escA(id)+'" class="roc-lens-svg" viewBox="'+VW_ICON_VB+'" style="'+escA(st+'overflow:visible;')+'"><g transform="'+VW_ICON_TRANSFORM+'" fill="currentColor">'+VW_ICON_PATHS+'</g></svg>';
  return'<ha-icon data-icoicon="'+escA(id)+'" icon="'+escA(ic)+'" style="'+escA('--mdc-icon-size:'+isz+';'+st)+'"></ha-icon>';
}
// ---- 7.9.0: the lens panels in the overview dock (overview.dock.lenses) ----
// A button per lens panel — heating (the house panel), cleaning, lights — before the section
// launchers. A tap opens the panel straight away (the overview has no plan to switch); the badge
// and ring are the same as on the plan's lens buttons. Each needs what its panel lists: heating a
// thermostat (a plan room's climate or heating.rooms), lights and cleaning a floor plan page.
const ROC_OV_LENSES=['heating','cleaning','lights'];
function rocOvLenses(cAll,dk){
  if(!dk||typeof dk!=='object'||!Array.isArray(dk.lenses))return[];
  const def=rocFpCfgAny(cAll,-1);
  const has=def?rocFpLenses(Object.assign({},def,{lenses:null})):[];
  return dk.lenses.map(String).filter(function(l,i,a){
    if(ROC_OV_LENSES.indexOf(l)<0||a.indexOf(l)!==i)return false;
    return l==='heating'?rocHpRooms(cAll,def).length>0:has.indexOf(l)>=0;
  });
}
function rocOvLensAction(l){return l==='heating'?{action:'heating',view:'house'}:(l==='lights'?{action:'lights',view:'house'}:{action:'cleaning'});}
function rocOvLensName(lang,l){return l==='heating'?rocHpT(lang,'lens_heating'):rocLcT(lang,'lens_'+l);}
// badge, ring, colour and title of one lens button (the plan's dock and the overview's)
function rocLensPaint(el,l,o,sum,lang){
  const b=el.querySelector('[data-ico-badge]'),ring=el.querySelector('[data-ico-ring]'),ic=el.querySelector('ha-icon,.roc-lens-svg');
  if(o){
    const bt=o.badge?o.badge.t:'';
    if(b){if(b.textContent!==bt)b.textContent=bt;b.style.background=o.badge&&o.badge.c?o.badge.c:'';b.style.color=o.badge&&o.badge.c&&o.badge.t!=='!'?'#fff':'';}
    if(ring){const on=o.ring>=0;ring.style.display=on?'block':'none';if(on)ring.style.setProperty('--p',Math.round(o.ring)+'%');}
    if(ic)ic.style.color=o.active?'var(--roc-active-c)':'';
    el.setAttribute('title',o.title);el.setAttribute('aria-label',o.title);
    return;
  }
  if(l!=='heating'||!sum)return;
  const bt=sum.badge?sum.badge.t:'';
  if(b){if(b.textContent!==bt)b.textContent=bt;b.style.background=sum.badge&&sum.badge.c?sum.badge.c:'';b.style.color=sum.badge&&sum.badge.c&&sum.badge.t!=='!'?'#1a1206':'';}
  if(ring){ring.style.display=sum.heat?'block':'none';ring.style.setProperty('--p',Math.round(sum.pw||0)+'%');}
  if(ic)ic.style.color=sum.heat?'var(--roc-active-c)':'';
  const ttl=rocHpT(lang,'lens_heating')+' · '+(sum.heat?rocHpT(lang,'heat_n',{n:sum.heat}):rocHpT(lang,'none_heat'))+(sum.warn.length?' · '+rocHpT(lang,'warn',{r:sum.warn.join(', ')}):'')+(sum.fault?' · '+sum.fault:'');
  el.setAttribute('title',ttl);el.setAttribute('aria-label',ttl);
}
// every state update while the overview page shows
function rocOvLensUpdate(card){
  const sr=card.shadowRoot,cAll=card._config,hass=card._hass;if(!sr||!hass)return;
  rocHgWatch(card);rocHgPaint(card); // 8.3.0: the heater guard — whether or not the dock has the heating button
  const els=sr.querySelectorAll('[data-ico^="__ovlens_"]');if(!els.length)return;
  const lang=rocHcLang(hass),def=rocFpCfgAny(cAll,-1);
  let sum=null,other=null;
  els.forEach(function(el){
    const l=el.getAttribute('data-ico').slice(9);
    if(l==='heating'){if(!sum){const rooms=rocHpRooms(cAll,def);const hs=rocHgHouse(card);sum=rocHeatSum(hass,rooms,hs,rocHgNow(card,hs));}rocLensPaint(el,l,null,sum,lang);}
    else{if(!other)other=def?rocFpLensBadges(card,def,lang):{};rocLensPaint(el,l,other[l],null,lang);}
  });
}
// A lens button: another lens → switch to it; the active one → open its panel.
function rocFpLensTap(card,lens){
  const def=rocFpCfg(card._config,card._roomIdx);if(!def)return;
  const cur=rocFpLensCur(card,def);
  if(lens===cur){if(lens==='heating')rocHpOpen(card);else if(lens==='lights'||lens==='cleaning')rocXpOpen(card,lens);return;}
  if(rocFpLenses(def).indexOf(lens)<0)return;
  card._fpLensBy=Object.assign({},card._fpLensBy||{});card._fpLensBy[card._roomIdx]=lens;
  if(card._fpInst&&card._fpInst.setOptions)card._fpInst.setOptions({lens:lens});
  rocFpDockUpdate(card);
}
// ---- the house panel (C) ----
const ROC_HP_CSS='.roc-hp-bd{position:absolute;inset:0;z-index:408;background:rgba(0,0,0,.35);}'
  +'.roc-hp{position:absolute;z-index:409;left:0;right:0;bottom:0;max-height:78%;overflow-y:auto;box-sizing:border-box;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 14px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.45);padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.hp-hd{display:flex;align-items:center;gap:10px}.hp-hd h3{flex:1;margin:0;font-size:16px;font-weight:600}.hp-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.hp-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-bottom:-8px;text-transform:uppercase;letter-spacing:.04em}'
  +'.hp-modes{display:flex;flex-wrap:wrap;gap:8px}.hp-modes button{flex:1 1 0;min-width:104px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer}'
  +'.hp-modes button.on{background:rgba(255,122,92,.18);border-color:#ff7a5c;color:#ffd6cb}'
  +'.hp-facts{display:flex;flex-wrap:wrap;gap:6px 8px;font-size:13px}.hp-facts>div{border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.03);padding:3px 10px;white-space:nowrap}.hp-facts span{color:var(--secondary-text-color,#9aa3ad)}.hp-facts b{font-weight:600}.hp-facts b.hot{color:#ffb35c}.hp-facts b.bad{color:#ff8f8f}.hp-facts:empty{display:none}'
  +'.hp-rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'
  +'.hp-room{text-align:left;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-height:44px}'
  +'.hp-room .n{font-size:12px;font-weight:600;color:var(--secondary-text-color,#9aa3ad)}.hp-room .t{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}.hp-room .t small{font-size:13px;font-weight:400;color:var(--secondary-text-color,#9aa3ad);margin-left:6px}'
  +'.hp-room .s{display:flex;align-items:center;gap:6px;font-size:12px}.hp-room .s i{width:8px;height:8px;border-radius:50%;background:#7d8590;flex:none}'
  +'.hp-room.heat{border-color:rgba(255,122,92,.55)}.hp-room.heat .s i{background:#ff7a5c;box-shadow:0 0 6px #ff7a5c}.hp-room.pause .s i,.hp-room.warn .s i{background:#f5b041}.hp-room.off .s i,.hp-room.na .s i{background:#4b5260}'
  +'.hp-ad small{display:block;font-size:11px;opacity:.9;margin-top:1px}.hp-ad small.st-raise,.hp-ad small.st-short,.hp-ad small.st-edge{color:#ffb35c}.hp-ad small.st-lower,.hp-ad small.st-hold{color:#8fd9a6}.hp-ad small.st-settle{color:#6aa8ff}'
  +'.hp-ad{display:flex;gap:8px;border-top:1px solid rgba(255,255,255,.08);padding-top:12px}.hp-ad button{flex:1;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:none;color:inherit;font:inherit;cursor:pointer}.hp-ad b{display:inline-block;min-width:18px;margin-left:6px;border-radius:9px;background:#f5b041;color:#1c1f24;font-size:11px;line-height:18px}'
  +'.roc-hp button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
function rocHpOpen(card){
  if(!card||!card._hass)return;
  rocHpClose(card);if(card._heat)rocHcClose(card);if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocHpT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-hp-bd';bd.addEventListener('click',function(){rocHpClose(card);});
  const el=document.createElement('div');el.className='roc-hp';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',rocHpT(lang,'house'));
  // 8.4.0: a sentence and the last day in one picture (77-heat-day.js), the rooms beside it; the modes and
  // the administration behind two buttons
  el.innerHTML='<style>'+ROC_HP_CSS+ROC_HG_CSS+ROC_HD_CSS+'</style><div class="roc-hg" data-hp-hg role="alert" hidden></div>'
    +'<div class="hp-hd"><div><h3 data-hp-h></h3><p data-hp-x></p></div><button class="hp-x" data-hp="close" aria-label="'+T('close')+'">×</button></div>'
    +'<div class="hp-g"><div class="hd-c" data-hd><div class="hd-hd"><b>'+rocHcEsc(rocHdT(lang,'day'))+'</b><span class="hd-lg" data-hd-lg></span></div><div class="hd-p" data-hd-pic></div></div>'
    +'<div class="hp-side"><div class="hp-rooms" data-hp-rooms></div><div class="hp-facts" data-hp-facts></div>'
    +'<div class="hp-bt"><button data-hp="modes" aria-expanded="false" data-hp-mb>'+T('mode')+'</button>'
    +(rocAdAllowed(card._hass,card._config)?'<button data-hp="admin" data-v="'+(rocStCfg(card._hass,card._config)?'strategy':'check')+'" data-hp-hm>'+rocHcEsc(rocHdT(lang,'details'))+'</button>':'')+'</div>' // 7.5.0: admins only
    +'<div class="hp-modew" data-hp-modew hidden><div class="hp-modes" data-hp-modes></div></div></div></div>';
  el.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('[data-hg]')){rocHgClick(card,e);return;} // 8.3.0
    const b=e.target.closest&&e.target.closest('[data-hp]');if(!b)return;
    const k=b.getAttribute('data-hp');
    if(k==='close')rocHpClose(card);
    else if(k==='modes'){const w=el.querySelector('[data-hp-modew]');w.hidden=!w.hidden;b.setAttribute('aria-expanded',String(!w.hidden));if(!w.hidden&&w.scrollIntoView)w.scrollIntoView({block:'nearest'});} // 8.4.0
    else if(k==='mode'){const P=card._hp;if(P&&P.house.mode)card._hass.callService('select','select_option',{entity_id:P.house.mode,option:b.getAttribute('data-v')});}
    else if(k==='room'){const ent=b.getAttribute('data-v');rocHpClose(card);rocHeatOpen(card,ent);} // 7.5.0: B on a phone when heating.simple says so
    else if(k==='admin'){const v=b.getAttribute('data-v');rocHpClose(card);rocAdOpen(card,v);} // 7.5.0: the administration
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  card._hp={el:el,bd:bd,lang:lang,sig:''};
  el.style.setProperty('--hd-h',Math.max(200,Math.min(460,(wrap.clientHeight||600)*0.94-250))+'px');
  const pic=el.querySelector('[data-hd-pic]');['pointermove','pointerdown','pointerleave'].forEach(function(n){pic.addEventListener(n,function(e){rocHdPoint(card,e);});});
  if(!card._hpKey){card._hpKey=function(e){if(e.key==='Escape'&&card._hp)rocHpClose(card);};document.addEventListener('keydown',card._hpKey);}
  rocHdLoad(card);rocHpUpdate(card);
  rocStBadge(card); // 8.0.0-beta.3: admins see the strategy's verdict on its button
  const x=el.querySelector('[data-hp="close"]');if(x)try{x.focus();}catch(_){}
}
function rocHpClose(card){
  const P=card&&card._hp;if(!P)return;
  if(P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);
  if(P.bd&&P.bd.parentNode)P.bd.parentNode.removeChild(P.bd);
  card._hp=null;card._hpCkN=null;
  if(card._hpKey){document.removeEventListener('keydown',card._hpKey);card._hpKey=null;}
}
function rocHpUpdate(card){
  const P=card._hp;if(!P)return;
  if(!P.el.isConnected){rocHpClose(card);return;} // the card re-rendered: the panel goes with the old DOM
  const hass=card._hass,S=hass.states,lang=P.lang,cAll=card._config;
  const rooms=rocHpRooms(cAll,rocFpCfgAny(cAll,card._roomIdx)),house=rocHpHouse(hass,cAll);P.house=house;
  const q=function(s){return P.el.querySelector(s);};
  // house mode
  const ms=house.mode&&S[house.mode],opts=ms&&Array.isArray(ms.attributes&&ms.attributes.options)?ms.attributes.options:[];
  const cool=rooms.some(function(r){const st=S[r.entity];return st&&Array.isArray(st.attributes.hvac_modes)&&st.attributes.hvac_modes.indexOf('cool')>=0;});
  const mb=q('[data-hp-mb]');mb.style.display=opts.length?'':'none';
  rocHtml(mb,rocHcEsc(rocHpT(lang,'mode'))+(ms?'<small>'+rocHcEsc(rocHpT(lang,'m_'+ms.state)).replace(/^m_/,'')+'</small>':''));
  const mh=opts.filter(function(o){return o!=='Cool only'||cool;}).map(function(o){return'<button data-hp="mode" data-v="'+rocHcEsc(o)+'"'+(ms.state===o?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+rocHcEsc(rocHpT(lang,'m_'+o))+'</button>';}).join('');
  rocHtml(q('[data-hp-modes]'),mh);
  // 8.3.0: the heater guard — the fault, and what the heater does rather than what it is told
  const hgE=q('[data-hp-hg]'),hgF=rocHgNow(card,house),amps=rocHgAmps(hass,rocAdLog(cAll).boilerPhases);
  hgE.hidden=!hgF;hgE.className='roc-hg'+(hgF?' '+hgF.kind:'');
  rocHtml(hgE,hgF?rocHgHtml(lang,hgF,rocHgText(hass,lang,hgF,rooms),false,rocHgBusy(card)):'');
  // boiler · tariff · main supply
  const facts=[];
  const bs=house.boiler&&S[house.boiler];
  if(bs){const w=rocHgWord(lang,bs,hgF,amps,!!rocHpHeld(hass,house));facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'boiler'))+'</span> <b'+(w.c?' class="'+w.c+'"':'')+'>'+rocHcEsc(w.t)+'</b></div>');}
  const ws=house.water&&S[house.water];
  if(ws){const wa=ws.attributes||{},wc=rocHcNum(wa.current_temperature),wt=rocHcNum(wa.temperature),wh=wa.hvac_action==='heating'||ws.state==='heating';
    facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'hot_water'))+'</span> <b'+(wh?' class="hot"':'')+'>'+rocHcEsc(rocHcFmt(lang,wc))+' °C</b>'+(isFinite(wt)?' <span>'+rocHcEsc(rocHpT(lang,'hw_target',{t:rocHcFmt(lang,wt,0)+' °C'}))+'</span>':'')+'</div>');}
  const ts=house.tariff&&S[house.tariff.entity];
  if(ts){const hi=String(ts.state)===house.tariff.high;facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'tariff'))+'</span> <b'+(hi?' class="hot"':'')+'>'+rocHcEsc(rocHpT(lang,hi?'high':'low'))+'</b></div>');}
  house.supply.forEach(function(x){
    const st=S[x.entity];if(!st)return;
    const nm=x.name||(st.attributes&&st.attributes.friendly_name)||x.entity;
    const n=rocHcNum(st.state),u=(st.attributes&&st.attributes.unit_of_measurement)||'';
    facts.push('<div><span>'+rocHcEsc(nm)+'</span> <b>'+rocHcEsc(isFinite(n)?n.toLocaleString(lang,{maximumFractionDigits:n<10?1:0}):st.state)+(u?' '+rocHcEsc(u):'')+'</b></div>');
  });
  const fh=facts.join('');rocHtml(q('[data-hp-facts]'),fh);
  // 8.4.0: the sentence — with a fault the alert above says it
  const cf=rocHdCfg(hass,cAll),role={};cf.rooms.forEach(function(r){role[r.entity]=r.role;});
  const live=rooms.map(function(r){return{entity:r.entity,name:rocHpName(hass,r),role:role[r.entity]||'evaluated',m:rocHpModel(hass,house,S[r.entity])};}),M=card._hd&&card._hd.m;
  const paused=!!(cf.blocked&&S[cf.blocked.entity]&&S[cf.blocked.entity].state===cf.blocked.state)||live.some(function(r){return r.m.held;});
  const hd=hgF?{title:rocHpT(lang,'house'),text:''}:rocHdHead(lang,M,live,paused);
  rocHtml(q('[data-hp-h]'),rocHcEsc(hd.title));rocHtml(q('[data-hp-x]'),rocHcEsc(hd.text));
  // the rooms: now, target, status — a tap opens the room's controller
  const rh=live.map(function(r){
    const m=r.m,s=rocHcStatus(lang,m,m.target),d=M&&M.rooms.find(function(x){return x.entity===r.entity;});
    if(hgF&&hgF.kind!=='stuck'&&s.cls==='heat'){s.cls='warn';s.text=rocHgT(lang,'waits');} // 8.3.0: its valve is open, the water is cold
    const sh=d&&r.role!=='passive'&&isFinite(d.share)&&s.cls!=='warn'?rocHdT(lang,'share',{p:Math.round(d.share)}):'';
    return'<button class="hp-room '+s.cls+'" data-hp="room" data-v="'+rocHcEsc(r.entity)+'"><span class="l"><span class="n">'+rocHcEsc(r.name)+'</span>'
      +'<span class="s">'+rocHcEsc(sh?s.text.replace(/ · \d+ %/,'')+', '+sh:s.text)+'</span></span><span class="r"><span class="t">'+rocHcEsc(rocHcFmt(lang,m.cur))+'°</span>'
      +(isFinite(m.target)?'<span class="g">'+rocHcEsc(rocO2T(lang,'target',{t:rocHcFmt(lang,m.target)+'°'}))+'</span>':'')+'</span></button>';
  }).join('');
  rocHtml(q('[data-hp-rooms]'),rh);
  rocHdLoad(card);rocHdPaint(card);
  // the administration: how many findings the settings check has, and the strategy's verdict in a few words
  const adb=q('[data-hp-hm]');
  if(adb){
    // 8.0.3: the full settings check is a badge count here, not a live view — run it at most every 15 s
    const now=Date.now();
    if(card._hpCkN==null||now-(card._hpCkT||0)>=15000){rocAdBoilerLoad(card);card._hpCkT=now;card._hpCkN=rocAdCheck(hass,cAll,lang,null,card._adBz).checks.filter(function(c){return c.lvl==='warn'||c.lvl==='alert';}).length;}
    const n=card._hpCkN,sm=card._stSum; // 8.0.0-beta.3: rocStBadge reads the verdict at most every 30 min
    rocHtml(adb,rocHcEsc(rocHdT(lang,'details'))+(n?'<b>'+n+'</b>':'')+(sm&&sm.short?'<small class="st-'+sm.kind+'">'+rocHcEsc(sm.short)+'</small>':''));
  }
}
