// ---- The lights lens, the light controller and the cleaning lens (7.4.0) --------------------------
// Two more lenses on the floor plan (68-heat-house.js has the lens machinery):
//   lights   — the light pools, windows and blinds in front; each label says on (how bright) / off;
//              a tap on a room opens its light controller (L) beside the plan, hold toggles them;
//              the lens's panel: every room's lights, all off.
//   cleaning — vacuums, trails and when each room was cleaned; a tap queues / unqueues the room in
//              AnyVac's shared selection (the same one its own card's dock uses), hold cleans it now;
//              the lens's panel: the vacuums, the mode, the queued rooms, start.
//              7.8.0: with AnyVac the panel shows AnyVac's plan before the start, the running job
//              (stop it; new rooms join it) and the vacuums' roles; without AnyVac it cleans with
//              plain vacuum entities by Home Assistant area (rocCleanStart, below).
// The light controller also opens on its own: {action: lights, entities: [light.a, …] | entity,
// name, room} — the lights of a card room's light_controls when only `room` is given.
const ROC_LC_STR={
  en:{lens_lights:'Lights',lens_cleaning:'Cleaning',on_s:'on',off_s:'off',n_on:'{n} of {m} on',none_on:'All off',all_on:'All on',all_off:'All off',bright:'Brightness',
    warm:'Warm',neutral:'Neutral',cold:'Cold',close:'Close',house_l:'Lights · house',off_q:'Turn off every light on the plan?',rooms:'Rooms',
    house_c:'Cleaning',vacuums:'Vacuums',mode:'Mode',dry:'Vacuum',wet:'Mop',both:'Both',queue:'Rooms to clean',start:'Clean {n} rooms',start1:'Clean 1 room',clear:'Clear',
    nothing:'Tap rooms on the plan or here to queue them',bat:'{n} %',cleaning_in:'cleaning {r}',
    st_charging:'charging',st_cleaning:'cleaning',st_returning:'returning',st_idle:'idle',st_paused:'paused',st_error:'error',st_docked:'docked',st_charging_complete:'charged',
    l_lit:'{n} lit',l_none:'No light on',c_run:'{n} cleaning',c_q:'{n} queued',c_err:'Vacuum error',
    // 7.8.0: AnyVac's plan, the running job, its link; plain vacuums (vacuum.clean_area)
    open_av:'Open AnyVac',open_dash:'Open the vacuums',plan:'Plan',plan_wait:'Planning…',plan_err:'The plan failed: {e}',plan_none:'No vacuum can take: {r}',plan_eta:'about {n} min · done around {t}',
    role_dry:'vacuums',role_wet:'mops',role_both:'vacuums and mops',
    job:'Cleaning now',job_sum:'{d} of {n} done · done around {t}',job_cancel:'Stop the cleaning',job_cancel_q:'Stop the cleaning? The vacuums go back to their docks.',
    add:'Add {n} rooms',add1:'Add 1 room',q_next:'then {r}',q_blocked:'blocked: {r}',q_waits:'waits for {v}',q_idle:'waits',
    v_start:'Start',v_pause:'Pause',v_resume:'Resume',v_dock:'Dock',v_target:'Cleans the queued rooms',
    area_hint:'Give the plan rooms a Home Assistant area (Studio → the room on the plan → Area) and map the vacuum\'s segments to areas in Home Assistant (the vacuum\'s settings → Map vacuum segments to areas).',
    no_area_vac:'None of these vacuums can clean by area (vacuum.clean_area).',err:'Failed: {e}'},
  cs:{lens_lights:'Světla',lens_cleaning:'Úklid',on_s:'zap.',off_s:'vyp.',n_on:'Svítí {n} z {m}',none_on:'Vše zhasnuto',all_on:'Rozsvítit vše',all_off:'Zhasnout vše',bright:'Jas',
    warm:'Teplá',neutral:'Neutrální',cold:'Studená',close:'Zavřít',house_l:'Světla · dům',off_q:'Zhasnout všechna světla na půdorysu?',rooms:'Místnosti',
    house_c:'Úklid',vacuums:'Vysavače',mode:'Režim',dry:'Vysát',wet:'Vytřít',both:'Obojí',queue:'Místnosti k úklidu',start:'Uklidit {n} místnosti',start1:'Uklidit 1 místnost',clear:'Zrušit výběr',
    nothing:'Klepni na místnosti na plánu nebo tady a zařadí se',bat:'{n} %',cleaning_in:'uklízí {r}',
    st_charging:'nabíjí',st_cleaning:'uklízí',st_returning:'vrací se',st_idle:'stojí',st_paused:'pozastaven',st_error:'chyba',st_docked:'v doku',st_charging_complete:'nabito',
    l_lit:'Svítí {n}',l_none:'Nic nesvítí',c_run:'Uklízí {n}',c_q:'Ve frontě {n}',c_err:'Chyba vysavače',
    open_av:'Otevřít AnyVac',open_dash:'Otevřít vysavače',plan:'Plán',plan_wait:'Plánuji…',plan_err:'Plán se nepodařil: {e}',plan_none:'Žádný vysavač nevezme: {r}',plan_eta:'asi {n} min · hotovo kolem {t}',
    role_dry:'vysává',role_wet:'vytírá',role_both:'vysává i vytírá',
    job:'Právě se uklízí',job_sum:'Hotovo {d} z {n} · kolem {t}',job_cancel:'Ukončit úklid',job_cancel_q:'Ukončit úklid? Vysavače se vrátí do doků.',
    add:'Přidat {n} místnosti',add1:'Přidat 1 místnost',q_next:'pak {r}',q_blocked:'blokováno: {r}',q_waits:'čeká na {v}',q_idle:'čeká',
    v_start:'Spustit',v_pause:'Pauza',v_resume:'Pokračovat',v_dock:'Do doku',v_target:'Uklidí místnosti ve frontě',
    area_hint:'Dej místnostem na plánu oblast Home Assistantu (Studio → místnost na plánu → Oblast) a vysavači v Home Assistantu přiřaď segmenty k oblastem (nastavení vysavače → Přiřadit segmenty k oblastem).',
    no_area_vac:'Žádný z vysavačů neumí úklid po oblastech (vacuum.clean_area).',err:'Nepodařilo se: {e}'},
};
function rocLcT(lang,k,v){const t=ROC_LC_STR[lang]||ROC_LC_STR.en;let s=t[k]!=null?t[k]:(ROC_LC_STR.en[k]!=null?ROC_LC_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// What a light can do, from its supported_color_modes (a switch: on / off only).
function rocLcCaps(st){
  const a=(st&&st.attributes)||{},m=Array.isArray(a.supported_color_modes)?a.supported_color_modes:[];
  const isLight=!!st&&String(st.entity_id||'').indexOf('light.')===0||m.length>0;
  const col=m.some(function(x){return['hs','rgb','rgbw','rgbww','xy'].indexOf(x)>=0;});
  return{dim:isLight&&m.length>0&&!(m.length===1&&m[0]==='onoff'),ct:m.indexOf('color_temp')>=0,col:col,
    kmin:rocHcNum(a.min_color_temp_kelvin)||2200,kmax:rocHcNum(a.max_color_temp_kelvin)||6500};
}
// The lights a `lights` action means, each with the name the user gave it (a card room's
// light_controls), and the room's name.
function rocLcResolve(cAll,a){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  let ents=Array.isArray(a.entities)?a.entities.map(function(x){return x&&typeof x==='object'?x.entity:x;}):(a.entity||a.entity_id?[a.entity||a.entity_id]:[]);
  ents=ents.filter(function(x,i,l){return typeof x==='string'&&x&&l.indexOf(x)===i;});
  let room=a.room!=null&&a.room!==''?rooms.find(function(r){return r&&String(r.id)===String(a.room);}):null;
  const lc=function(r){const c=r&&r.light_controls;return c&&Array.isArray(c.entities)?c.entities.map(function(x){return x&&typeof x==='object'?x:{entity:x};}).filter(function(x){return x.entity;}):[];};
  if(!ents.length&&room)ents=lc(room).map(function(x){return x.entity;});
  if(!room&&ents.length)room=rooms.find(function(r){return lc(r).some(function(x){return ents.indexOf(x.entity)>=0;});})||null;
  const names={};lc(room).forEach(function(x){if(x.name)names[x.entity]=x.name;});
  return{entities:ents,names:names,name:a.name||(room&&((room.overview_tile&&room.overview_tile.name)||room.name))||''};
}
const ROC_LC_CSS='.roc-lc-bd{position:absolute;inset:0;z-index:410;background:rgba(0,0,0,.4);}.roc-lc-bd.lc-lite{background:rgba(0,0,0,.12);}'
  +'.roc-lc[role=dialog]{position:absolute;z-index:411;top:0;right:0;bottom:0;width:min(380px,92%);box-sizing:border-box;overflow-y:auto;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 0 0 14px;box-shadow:0 8px 30px rgba(0,0,0,.5);padding:16px 18px 18px;display:flex;flex-direction:column;gap:14px;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.roc-lc[role=dialog].lc-bottom{top:auto;left:0;width:auto;max-height:88%;border-radius:14px 14px 0 0;}'
  +'.lc-hd{display:flex;align-items:flex-start;gap:10px}.lc-hd>div{flex:1;min-width:0}.lc-room{font-size:18px;font-weight:600}.lc-sum{font-size:13px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.lc-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.lc-all{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-weight:600;cursor:pointer}.lc-all.on{background:rgba(255,190,90,.16);border-color:#ffbe5a;color:#ffe0b0}'
  +'.lc-lt{display:flex;flex-direction:column;gap:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);padding:10px 12px;background:rgba(255,255,255,.03)}'
  +'.lc-lt.on{border-color:color-mix(in srgb,var(--lc-c,#ffbe5a) 60%,transparent);background:color-mix(in srgb,var(--lc-c,#ffbe5a) 10%,transparent)}'
  +'.lc-r1{display:flex;align-items:center;gap:10px}.lc-r1 b{flex:1;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lc-r1 span{font-size:12px;color:var(--secondary-text-color,#9aa3ad);font-variant-numeric:tabular-nums}'
  +'.lc-sw{position:relative;width:46px;height:26px;border-radius:13px;border:0;background:rgba(255,255,255,.18);cursor:pointer;flex:none}.lc-sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s ease}'
  +'.lc-sw.on{background:var(--lc-c,#ffbe5a)}.lc-sw.on::after{transform:translateX(20px)}'
  +'.lc-rng{width:100%;margin:0;accent-color:var(--lc-c,#ffbe5a)}'
  +'.lc-chips{display:flex;flex-wrap:wrap;gap:6px}.lc-chips button{min-height:32px;min-width:32px;border-radius:16px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:inherit;font:12px/1 inherit;padding:0 10px;cursor:pointer}'
  +'.lc-chips button.sw{padding:0;width:32px;border-color:rgba(255,255,255,.25)}'
  +'.lc-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-bottom:-8px}'
  +'.roc-lc button:focus-visible,.roc-lc input:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
const ROC_LC_COLORS=[[255,183,107],[255,110,80],[255,60,120],[170,90,255],[70,140,255],[60,220,160]];
function rocLcOpen(card,a){
  if(!card||!card._hass||!a)return;
  const R=rocLcResolve(card._config,a);if(!R.entities.length)return;
  rocLcClose(card);if(card._heat)rocHcClose(card);if(card._hp)rocHpClose(card);if(card._xp)rocXpClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);if(card._ls)rocLsClose(card);
  card._lc={ents:R.entities,names:R.names,name:R.name};
  if(!card._lcKey){card._lcKey=function(e){if(e.key==='Escape'&&card._lc)rocLcClose(card);};document.addEventListener('keydown',card._lcKey);}
  rocLcMount(card);rocLcUpdate(card);
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus(R.entities[0]);
}
function rocLcClose(card){
  const L=card&&card._lc;if(!L)return;
  if(L.el&&L.el.parentNode)L.el.parentNode.removeChild(L.el);
  if(L.bd&&L.bd.parentNode)L.bd.parentNode.removeChild(L.bd);
  card._lc=null;
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus('');
  if(card._lcKey){document.removeEventListener('keydown',card._lcKey);card._lcKey=null;}
}
function rocLcCall(card,d,s,data){try{const p=card._hass.callService(d,s,data);if(p&&p.catch)p.catch(function(e){console.warn('[room-overlay-card] lights',e);});}catch(e){console.warn('[room-overlay-card] lights',e);}}
function rocLcOn(card,ids,data){
  const L=ids.filter(function(x){return x.indexOf('light.')===0;}),O=ids.filter(function(x){return x.indexOf('light.')!==0;});
  if(L.length)rocLcCall(card,'light','turn_on',Object.assign({entity_id:L.length===1?L[0]:L},data||{}));
  if(O.length&&!data)rocLcCall(card,'homeassistant','turn_on',{entity_id:O.length===1?O[0]:O});
}
function rocLcOff(card,ids){if(ids.length)rocLcCall(card,'homeassistant','turn_off',{entity_id:ids.length===1?ids[0]:ids});}
function rocLcMount(card){
  const L=card._lc,sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass);
  const bd=document.createElement('div');bd.className='roc-lc-bd'+(card._fpActive?' lc-lite':'');bd.addEventListener('click',function(){rocLcClose(card);});
  const el=document.createElement('div');el.className='roc-lc'+(wrap.clientWidth&&wrap.clientWidth<600?' lc-bottom':'');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML='<style>'+ROC_LC_CSS+'</style><div class="lc-hd"><div><div class="lc-room" data-lc-name></div><div class="lc-sum" data-lc-sum></div></div><button class="lc-x" data-lc="close" aria-label="'+rocHcEsc(rocLcT(lang,'close'))+'">×</button></div>'
    +'<button class="lc-all" data-lc="all"></button><div data-lc-mw><div class="lc-lbl">'+rocHcEsc(rocLcT(lang,'bright'))+'</div><input class="lc-rng" type="range" min="1" max="100" step="1" data-lc-master aria-label="'+rocHcEsc(rocLcT(lang,'bright'))+'" style="margin-top:12px"></div>'
    +'<div data-lc-list style="display:flex;flex-direction:column;gap:8px"></div>';
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-lc]');if(!b)return;
    const k=b.getAttribute('data-lc'),id=b.getAttribute('data-e'),S=card._hass.states;
    if(k==='close')rocLcClose(card);
    else if(k==='all'){const on=L.ents.some(function(x){return S[x]&&S[x].state==='on';});if(on)rocLcOff(card,L.ents);else rocLcOn(card,L.ents);}
    else if(k==='sw'){if(S[id]&&S[id].state==='on')rocLcOff(card,[id]);else rocLcOn(card,[id]);}
    else if(k==='ct')rocLcOn(card,[id],{color_temp_kelvin:+b.getAttribute('data-v')});
    else if(k==='rgb')rocLcOn(card,[id],{rgb_color:b.getAttribute('data-v').split(',').map(Number)});
  });
  // sliders send on release (change), the label follows while dragging
  // 7.4.2: a slider being dragged keeps its place; the row's % follows it; when it is let go the
  // panel follows the light again (it used to wait until the panel was opened anew — the slider kept
  // the focus, and a focused slider blocked every update)
  el.addEventListener('pointerdown',function(e){if(e.target&&e.target.matches&&e.target.matches('input[type=range]'))L.drag=true;});
  const endDrag=function(){if(!L.drag)return;L.drag=false;setTimeout(function(){if(card._lc===L)rocLcUpdate(card);},0);};
  el.addEventListener('pointerup',endDrag);el.addEventListener('pointercancel',endDrag);
  el.addEventListener('input',function(e){
    const t=e.target;if(!t||!t.matches||!t.matches('[data-lc-bri]'))return;
    const sp=t.closest('.lc-lt')&&t.closest('.lc-lt').querySelector('.lc-r1 span');if(sp)sp.textContent=t.value+' %';
  });
  el.addEventListener('change',function(e){
    const t=e.target;if(!t||!t.matches)return;
    L.drag=false;
    if(t.matches('[data-lc-bri]')){L.pend[t.getAttribute('data-e')]={v:+t.value,at:Date.now()};setTimeout(function(){if(card._lc===L){L.sig='';rocLcUpdate(card);}},5100);} // the light never answered: show what it says
    if(t.matches('[data-lc-master]')){const S=card._hass.states,on=L.ents.filter(function(x){return S[x]&&S[x].state==='on'&&rocLcCaps(S[x]).dim;});rocLcOn(card,on.length?on:L.ents.filter(function(x){return rocLcCaps(S[x]).dim;}),{brightness_pct:+t.value});}
    else if(t.matches('[data-lc-bri]'))rocLcOn(card,[t.getAttribute('data-e')],{brightness_pct:+t.value});
    L.sig='';rocLcUpdate(card); // the row shows the sent level until the light reports
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  L.el=el;L.bd=bd;L.lang=lang;L.sig='';L.drag=false;L.pend=L.pend||{};
  const x=el.querySelector('[data-lc="close"]');if(x)try{x.focus();}catch(_){}
}
function rocLcUpdate(card){
  const L=card._lc;if(!L)return;
  if(!L.el||!L.el.isConnected){const sr=card.shadowRoot;if(sr&&sr.querySelector('.wrap')){L.el=null;rocLcMount(card);}if(!L.el)return;}
  const S=card._hass.states,lang=L.lang,el=L.el,q=function(s){return el.querySelector(s);};
  const on=L.ents.filter(function(x){return S[x]&&S[x].state==='on';});
  q('[data-lc-name]').textContent=L.name||((S[L.ents[0]]&&S[L.ents[0]].attributes.friendly_name)||L.ents[0]);
  el.setAttribute('aria-label',q('[data-lc-name]').textContent);
  q('[data-lc-sum]').textContent=on.length?rocLcT(lang,'n_on',{n:on.length,m:L.ents.length}):rocLcT(lang,'none_on');
  const all=q('[data-lc="all"]');all.textContent=rocLcT(lang,on.length?'all_off':'all_on');all.classList.toggle('on',!!on.length);
  const dims=L.ents.filter(function(x){return rocLcCaps(S[x]).dim;});
  q('[data-lc-mw]').style.display=dims.length>1?'':'none';
  const mr=q('[data-lc-master]');
  if(mr&&!L.drag){const b=on.map(function(x){return rocHcNum(S[x].attributes.brightness);}).filter(isFinite);mr.value=String(b.length?Math.round(Math.max.apply(null,b)/2.55):100);}
  // the rows are rebuilt only when something they show changed (a slider being dragged keeps its place)
  const sig=JSON.stringify(L.ents.map(function(x){const s=S[x];return s?[s.state,s.attributes.brightness,s.attributes.rgb_color,s.attributes.color_temp_kelvin,s.attributes.supported_color_modes]:null;}));
  if(L.drag)return; // not under the finger; the drag's end brings it up to date
  // a value just sent is shown until the light reports it (or 5 s pass)
  const now=Date.now(),pv=function(id,real){const p=L.pend[id];if(!p)return real;if(now-p.at>5000||(isFinite(real)&&Math.abs(real-p.v)<=1)){delete L.pend[id];return real;}return p.v;};
  const psig=JSON.stringify(L.pend);
  if(sig+psig===L.sig)return;L.sig=sig+psig;
  const act=card.shadowRoot.activeElement,refocus=act&&el.contains(act)&&act.getAttribute?[act.getAttribute('data-e'),act.hasAttribute('data-lc-bri')?'[data-lc-bri]':'[data-lc="sw"]']:null;
  q('[data-lc-list]').innerHTML=L.ents.map(function(id){
    const s=S[id],a=(s&&s.attributes)||{},c=rocLcCaps(s),isOn=!!s&&s.state==='on';
    const bri=rocHcNum(a.brightness),pct=pv(id,isFinite(bri)?Math.max(1,Math.round(bri/2.55)):(isOn?100:0));
    const rgb=Array.isArray(a.rgb_color)?a.rgb_color:null,col=isOn?(rgb?'rgb('+rgb.join(',')+')':'#ffbe5a'):'#ffbe5a';
    const nm=L.names[id]||a.friendly_name||id;
    let h='<div class="lc-lt'+(isOn?' on':'')+'" style="--lc-c:'+col+'"><div class="lc-r1"><b>'+rocHcEsc(nm)+'</b><span>'+rocHcEsc(s?(isOn?(c.dim?pct+' %':rocLcT(lang,'on_s')):rocLcT(lang,'off_s')):'—')+'</span>'
      +'<button class="lc-sw'+(isOn?' on':'')+'" data-lc="sw" data-e="'+rocHcEsc(id)+'" role="switch" aria-checked="'+isOn+'" aria-label="'+rocHcEsc(nm)+'"></button></div>';
    if(c.dim)h+='<input class="lc-rng" type="range" min="1" max="100" step="1" value="'+(pct||1)+'" data-lc-bri data-e="'+rocHcEsc(id)+'" aria-label="'+rocHcEsc(nm+' · '+rocLcT(lang,'bright'))+'">';
    if(c.ct||c.col){
      h+='<div class="lc-chips">';
      if(c.ct)[['warm',2700],['neutral',4000],['cold',6000]].forEach(function(t){const k=Math.max(c.kmin,Math.min(c.kmax,t[1]));h+='<button data-lc="ct" data-e="'+rocHcEsc(id)+'" data-v="'+k+'">'+rocHcEsc(rocLcT(lang,t[0]))+'</button>';});
      if(c.col)ROC_LC_COLORS.forEach(function(v){h+='<button class="sw" data-lc="rgb" data-e="'+rocHcEsc(id)+'" data-v="'+v.join(',')+'" style="background:rgb('+v.join(',')+')" aria-label="rgb('+v.join(',')+')"></button>';});
      h+='</div>';
    }
    return h+'</div>';
  }).join('');
  // the keyboard keeps its place across the rebuild
  if(refocus&&refocus[0]){const n=[].slice.call(el.querySelectorAll(refocus[1])).find(function(x){return x.getAttribute('data-e')===refocus[0];});if(n)try{n.focus();}catch(_){}}
}
// ---- the lights lens's panel: every plan room's lights ----
function rocFpPlanRooms(cAll,def){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  return(def&&Array.isArray(def.rooms)?def.rooms:[]).filter(function(r){return r&&typeof r==='object';}).map(function(r){
    const cr=r.room!=null?rooms.find(function(x){return x&&String(x.id)===String(r.room);}):null;
    const L=(Array.isArray(r.lights)?r.lights:(r.lights?[r.lights]:[])).map(function(x){return x&&typeof x==='object'?String(x.entity||''):String(x);}).filter(Boolean);
    return{cfg:r,card:cr,name:r.name||(cr&&cr.overview_tile&&cr.overview_tile.name)||(cr&&cr.name)||r.room||'',lights:L};
  });
}
const ROC_XP_CSS=ROC_HP_CSS.replace(/roc-hp/g,'roc-xp').replace(/hp-/g,'xp-')
  +'.xp-room.lit{border-color:rgba(255,190,90,.6);background:rgba(255,190,90,.08)}.xp-room.lit .s i{background:#ffbe5a;box-shadow:0 0 6px #ffbe5a}'
  +'.xp-room.q{border-color:#03a9f4;background:rgba(3,169,244,.1)}.xp-room.q .s i{background:#03a9f4}'
  +'.xp-go{min-height:44px;border-radius:12px;border:0;background:var(--primary-color,#03a9f4);color:#fff;font:inherit;font-weight:600;cursor:pointer;flex:1}.xp-go:disabled{opacity:.4;cursor:default}'
  +'.xp-sec{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;font:inherit;cursor:pointer;padding:0 16px}'
  +'.xp-acts{display:flex;gap:8px}.xp-vac{display:flex;align-items:center;gap:10px;font-size:13px}.xp-vac i{width:10px;height:10px;border-radius:50%;flex:none;background:#7d8590}.xp-vac b{font-weight:600}.xp-vac span{color:var(--secondary-text-color,#9aa3ad)}.xp-vac.err span{color:var(--roc-alert-c,#ff7a6e)}'
  +'.xp-hint{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  // 7.8.0: the AnyVac link, the vacuums' role and buttons, the job, warnings
  +'.xp-open{display:inline-flex;align-items:center;gap:6px;min-height:36px;margin-left:auto;margin-right:4px;padding:0 12px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;font:inherit;font-size:13px;cursor:pointer}.xp-open ha-icon{--mdc-icon-size:18px}'
  +'.xp-vac{min-height:28px}.xp-vac span{flex:1;min-width:0}.xp-role{font-style:normal;font-size:11px;padding:2px 8px;border-radius:10px;background:rgba(255,255,255,.08);color:var(--secondary-text-color,#9aa3ad);white-space:nowrap}'
  +'.xp-vbs{display:flex;gap:6px;flex:none!important}.xp-vb{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.xp-vb:disabled{opacity:.35;cursor:default}.xp-vb ha-icon{--mdc-icon-size:20px}'
  +'.xp-vac.pick{cursor:pointer;border-radius:10px;padding:2px 6px;margin:0 -6px;border:1px solid transparent}.xp-vac.pick.on{border-color:#03a9f4;background:rgba(3,169,244,.08)}'
  +'.xp-job{font-size:13px}.xp-hint.warn{color:var(--roc-alert-c,#ff7a6e)}.xp-stop{flex:1;border-color:rgba(255,122,110,.5)}'
  +'.roc-xp button:focus-visible,.roc-xp .xp-vac.pick:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
// one bottom panel at a time for the lights and cleaning lenses (the house panel has its own)
function rocXpOpen(card,kind,item){
  if(!card||!card._hass)return;
  if(kind==='cleaning'){const cs=rocCvSec(card._config);if(cs){rocCvOpen(card,cs.id,item);return;}} // 8.13.0: the wide panel, when a section has one
  rocXpClose(card);if(card._hp)rocHpClose(card);if(card._heat)rocHcClose(card);if(card._lc)rocLcClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-xp-bd';bd.addEventListener('click',function(){rocXpClose(card);});
  const el=document.createElement('div');el.className='roc-xp';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  const ttl=kind==='lights'?T('house_l'):T('house_c');el.setAttribute('aria-label',kind==='lights'?rocLcT(lang,'house_l'):rocLcT(lang,'house_c'));
  // 7.8.0: the cleaning panel links to the vacuums' own dashboard (floorplan.clean_dashboard)
  const def0=rocFpCfgAny(card._config,card._roomIdx)||{},dash=kind==='cleaning'&&typeof def0.clean_dashboard==='string'&&def0.clean_dashboard.trim()?def0.clean_dashboard.trim():'';
  const openT=dash?T(rocCleanKind(card,def0)==='anyvac'?'open_av':'open_dash'):'';
  el.innerHTML='<style>'+ROC_XP_CSS+'</style><div class="xp-hd"><h3>'+ttl+'</h3>'+(dash?'<button class="xp-open" data-xp="open" title="'+openT+'"><ha-icon icon="mdi:open-in-new"></ha-icon><span>'+openT+'</span></button>':'')
    +'<button class="xp-x" data-xp="close" aria-label="'+T('close')+'">×</button></div><div data-xp-body style="display:flex;flex-direction:column;gap:14px"></div>';
  // a vacuum row that picks who cleans the queue is a radio: Enter / Space choose it
  el.addEventListener('keydown',function(e){const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('data-xp')==='vtarget'){e.preventDefault();t.click();}});
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-xp]');if(!b)return;
    const k=b.getAttribute('data-xp'),P=card._xp;if(!P)return;
    if(k==='close')rocXpClose(card);
    else if(k==='alloff'){const ids=P.lit||[];card._confirm(rocLcT(lang,'off_q')).then(function(ok){if(ok)rocLcOff(card,ids);});}
    else if(k==='lroom'){const i=+b.getAttribute('data-v'),r=P.rooms[i];rocXpClose(card);if(r)rocLcOpen(card,{entities:r.lights,name:r.name,room:r.card&&r.card.id});}
    else if(k==='mode'){P.mode=b.getAttribute('data-v');P.sig='';rocXpUpdate(card);}
    else{
      // the cleaning panel (7.8.0: plain vacuums, AnyVac's job, the link)
      const dv=rocFpCfgAny(card._config,card._roomIdx)||{},plainK=rocCleanKind(card,dv)==='plain',e=b.getAttribute('data-e');
      P.err='';
      if(k==='q')rocCleanCall(card,'anyvac','select_rooms',{rooms:[b.getAttribute('data-v')],mode:'toggle'});
      else if(k==='pq')rocCleanToggle(card,b.getAttribute('data-v'));
      else if(k==='clear'){if(plainK){card._cleanSel=[];rocCleanRefresh(card);}else rocCleanCall(card,'anyvac','select_rooms',{rooms:[],mode:'clear'});}
      else if(k==='go'&&P.sel&&P.sel.length)rocCleanStart(card,plainK?{areas:P.sel.slice()}:{rooms:P.sel.slice(),mode:P.mode});
      else if(k==='cancel')card._confirm(rocLcT(lang,'job_cancel_q')).then(function(ok){if(ok)rocCleanCall(card,'anyvac','cancel',{});});
      else if(k==='open'){const u=String(dv.clean_dashboard||'');rocXpClose(card);if(u)card._execAct(/^https?:/i.test(u)?{action:'url',url_path:u}:{action:'navigate',navigation_path:u});}
      else if(k==='vtarget'&&e){card._cleanVac=e;P.sig='';rocXpUpdate(card);}
      else if(k==='vstart'&&e)rocCleanCall(card,'vacuum','start',{},{entity_id:e});
      else if(k==='vpause'&&e)rocCleanCall(card,'vacuum','pause',{},{entity_id:e});
      else if(k==='vdock'&&e)rocCleanCall(card,'vacuum','return_to_base',{},{entity_id:e});
    }
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  const def=rocFpCfgAny(card._config,card._roomIdx)||{};
  card._xp={kind:kind,el:el,bd:bd,lang:lang,sig:'',mode:['dry','wet','both'].indexOf(def.clean_mode)>=0?def.clean_mode:'dry'};
  if(!card._xpKey){card._xpKey=function(e){if(e.key==='Escape'&&card._xp)rocXpClose(card);};document.addEventListener('keydown',card._xpKey);}
  rocXpUpdate(card);
  const x=el.querySelector('[data-xp="close"]');if(x)try{x.focus();}catch(_){}
}
function rocXpClose(card){
  const P=card&&card._xp;if(!P)return;
  if(P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);
  if(P.bd&&P.bd.parentNode)P.bd.parentNode.removeChild(P.bd);
  clearTimeout(P.planT);
  card._xp=null;
  if(card._xpKey){document.removeEventListener('keydown',card._xpKey);card._xpKey=null;}
}
// ---- 7.8.0: cleaning with AnyVac, or with plain vacuum entities -------------------------------
// With AnyVac (its map sensors) every clean goes through AnyVac's planner: the card sends the
// rooms and the mode, AnyVac picks the vacuums by their roles (AnyVac 1.66), shows its plan and
// runs the job. While a job runs, new rooms join it (anyvac.edit_job) — a second anyvac.clean
// would replace the job. Without AnyVac, `floorplan.vacuums` may list plain `vacuum.*` entities:
// a room cleans by its Home Assistant area (vacuum.clean_area, the segment-to-area mapping lives
// in the vacuum's settings in HA), and each vacuum has start / pause / dock.
const ROC_VAC_F={pause:4,home:16,start:8192,area:16384};
function rocVacHas(st,f){return!!st&&((Number(st.attributes&&st.attributes.supported_features)||0)&ROC_VAC_F[f])!==0;}
// the plain vacuum entities of a plan (floorplan.vacuums entries in the vacuum domain)
function rocPlainVacs(def){
  const l=def&&Array.isArray(def.vacuums)?def.vacuums:[];
  return l.map(function(x){return x&&typeof x==='object'?x.entity:x;}).filter(function(x,i,a){return typeof x==='string'&&x.indexOf('vacuum.')===0&&a.indexOf(x)===i;});
}
// how this plan cleans: 'anyvac' (its AnyVac maps), 'plain' (vacuum entities only) or ''
function rocCleanKind(card,def){return rocAvSensors(card,def).length?'anyvac':(rocPlainVacs(def).length?'plain':'');}
// The Home Assistant area of a plan room: its own `area`; else the area of its name, or of its card
// room (that room's area_match, name, id) — an area's name, alias or id, diacritics and case do not
// matter ("Ložnice" = "loznice"). '' when none fits.
function rocNorm(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function rocCleanArea(hass,cfg,name,cAll){
  if(cfg&&typeof cfg.area==='string'&&cfg.area.trim())return cfg.area.trim();
  const rooms=cAll&&Array.isArray(cAll.rooms)?cAll.rooms:[];
  const cr=cfg&&cfg.room!=null&&cfg.room!==''?rooms.find(function(r){return r&&String(r.id)===String(cfg.room);}):null;
  const A=(hass&&hass.areas)||{},want=[cfg&&cfg.name,name].concat(cr?rocAsArr(cr.area_match).concat([cr.name,cr.id]):[]).filter(function(x){return x!=null&&x!=='';}).map(rocNorm).filter(Boolean);
  if(!want.length)return'';
  for(const id in A){
    const a=A[id]||{},names=[a.name,id.replace(/_/g,' ')].concat(Array.isArray(a.aliases)?a.aliases:[]).map(rocNorm);
    if(names.some(function(n){return n&&want.indexOf(n)>=0;}))return id;
  }
  return'';
}
function rocAreaName(hass,id){const a=hass&&hass.areas&&hass.areas[id];return(a&&a.name)||id;}
// a vacuum's battery: its own attribute, else the battery sensor of its device
const ROC_BAT_CACHE=new WeakMap();
function rocVacBattery(hass,id){
  const S=(hass&&hass.states)||{},st=S[id],a=st&&st.attributes;
  if(a&&isFinite(rocHcNum(a.battery_level)))return rocHcNum(a.battery_level);
  const E=hass&&hass.entities;if(!E||typeof E!=='object')return NaN;
  let m=ROC_BAT_CACHE.get(E);if(!m){m={};ROC_BAT_CACHE.set(E,m);}
  if(!(id in m)){
    const dev=E[id]&&E[id].device_id;m[id]='';
    if(dev)for(const x in E){if(x.indexOf('sensor.')===0&&E[x]&&E[x].device_id===dev&&S[x]&&S[x].attributes&&S[x].attributes.device_class==='battery'){m[id]=x;break;}}
  }
  const b=m[id]&&S[m[id]];return b?rocHcNum(b.state):NaN;
}
// The vacuum entity of an AnyVac map sensor: the device whose identifiers carry the map's duid
const ROC_DUID_CACHE=new WeakMap();
function rocAvVacOf(hass,sensorId){
  const S=(hass&&hass.states)||{},a=S[sensorId]&&S[sensorId].attributes,duid=a&&a.duid?String(a.duid):'';
  const E=hass&&hass.entities,D=hass&&hass.devices;if(!duid||!E||!D)return'';
  let m=ROC_DUID_CACHE.get(E);
  if(!m){
    m={};ROC_DUID_CACHE.set(E,m);
    for(const x in E){
      if(x.indexOf('vacuum.')!==0||!E[x]||!E[x].device_id)continue;
      const d=D[E[x].device_id],ids=d&&Array.isArray(d.identifiers)?d.identifiers:[];
      ids.forEach(function(p){if(Array.isArray(p)&&p[1]!=null&&!(String(p[1]) in m))m[String(p[1])]=x;});
    }
  }
  return m[duid]||'';
}
// the running AnyVac job (job_progress v2), from any of the plan's maps; null when none
function rocAvJob(S,ids){for(const id of ids){const a=S[id]&&S[id].attributes,j=a&&a.job_progress;if(j&&j.active)return j;}return null;}
// a clock time `min` minutes from now
function rocAtTime(lang,min){const d=new Date(Date.now()+min*60000);try{return d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));}catch(_){return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');}}
function rocIsoTime(lang,iso){const t=Date.parse(iso);return isFinite(t)?rocAtTime(lang,(t-Date.now())/60000):'';}
function rocVacName(S,id){return String((S[id]&&S[id].attributes&&S[id].attributes.friendly_name)||id);}
function rocCleanCall(card,d,s,data,target){
  const P=card._xp;
  try{
    const pr=card._hass.callService(d,s,data,target);
    if(pr&&pr.catch)pr.catch(function(e){console.warn('[room-overlay-card] '+d+'.'+s,e);if(card._xp===P&&P){P.err=String((e&&e.message)||e);P.sig='';rocXpUpdate(card);}});
  }catch(e){console.warn('[room-overlay-card] '+d+'.'+s,e);}
}
// "clean these rooms": AnyVac's planner (into the running job, if one runs), else vacuum.clean_area
// on the plan's vacuum that can (the one chosen in the panel first)
function rocCleanStart(card,o){
  const def=rocFpCfgAny(card._config,card._roomIdx)||{},S=card._hass.states;
  if(rocCleanKind(card,def)==='anyvac'){
    const rooms=(o.rooms||[]).map(String).filter(Boolean);if(!rooms.length)return;
    const md=['dry','wet','both'].indexOf(o.mode)>=0?o.mode:(['dry','wet','both'].indexOf(def.clean_mode)>=0?def.clean_mode:'dry');
    if(rocAvJob(S,rocAvSensors(card,def)))rocCleanCall(card,'anyvac','edit_job',{add:rooms,mode:md});
    else rocCleanCall(card,'anyvac','clean',{rooms:rooms,mode:md});
    return;
  }
  const areas=(o.areas||[]).map(String).filter(Boolean);if(!areas.length)return;
  const vac=rocPlainTarget(card,def);if(!vac)return;
  rocCleanCall(card,'vacuum','clean_area',{cleaning_area_id:areas},{entity_id:vac});
  card._cleanSel=(card._cleanSel||[]).filter(function(x){return areas.indexOf(x)<0;});
  rocCleanRefresh(card);
}
// the plain vacuum that cleans areas: the one chosen in the panel, else the first that can
function rocPlainTarget(card,def){
  const S=(card._hass&&card._hass.states)||{},l=rocPlainVacs(def).filter(function(id){return rocVacHas(S[id],'area');});
  return card._cleanVac&&l.indexOf(card._cleanVac)>=0?card._cleanVac:(l[0]||'');
}
// the card's own queue of areas (plain vacuums; AnyVac keeps its shared selection itself)
function rocCleanToggle(card,area){
  if(!area)return;
  const l=(card._cleanSel||[]).slice(),i=l.indexOf(area);
  if(i>=0)l.splice(i,1);else l.push(area);
  card._cleanSel=l;rocCleanRefresh(card);
}
function rocCleanRefresh(card){
  if(card._fpInst&&card._fpInst.setHass)try{card._fpInst.setHass(card._hass);}catch(_){}
  if(card._xp){card._xp.sig='';rocXpUpdate(card);}
  try{rocFpDockUpdate(card);}catch(_){}
  try{if(card._ovActive)rocOvLensUpdate(card);}catch(_){} // 7.9.0
}
// {action: clean-now | clean-queue} from the floor plan (7.8.0)
function rocCleanExec(card,a){
  if(a.action==='clean-queue')rocCleanToggle(card,a.area?String(a.area):'');
  else rocCleanStart(card,{rooms:a.rooms,areas:a.areas,mode:a.mode});
}
// What the floor plan asks the card about cleaning (passed to the view as `clean`)
function rocCleanHooks(card,def){
  return{
    plain:function(){return rocCleanKind(card,rocFpCfgAny(card._config,card._roomIdx)||def||{})==='plain';},
    area:function(cfg,name){return rocCleanArea(card._hass,cfg,name,card._config);},
    sel:function(){return(card._cleanSel||[]).slice();}
  };
}
// AnyVac's plan for the queue (anyvac.plan, a response-only service), fetched when the queue,
// the mode or a vacuum's role changes; the panel shows who vacuums and mops what, and when done
function rocAvPlanFetch(card,P,rooms,mode,roles){
  const sig=JSON.stringify([rooms.slice().sort(),mode,roles]);
  if(P.planSig===sig)return;
  P.planSig=sig;P.plan=null;P.planErr='';clearTimeout(P.planT);
  if(!rooms.length)return;
  P.planT=setTimeout(function(){
    const h=card._hass;if(!h||card._xp!==P)return;
    let pr;try{pr=h.callService('anyvac','plan',{rooms:rooms,mode:mode},undefined,false,true);}catch(e){pr=Promise.reject(e);}
    Promise.resolve(pr).then(function(r){
      if(card._xp!==P||P.planSig!==sig)return;
      const res=r&&r.response;P.plan=res&&res.plan&&typeof res.plan==='object'?res.plan:{};P.sig='';rocXpUpdate(card);
    },function(e){if(card._xp!==P||P.planSig!==sig)return;P.planErr=String((e&&e.message)||e);P.sig='';rocXpUpdate(card);});
  },350);
}
// AnyVac: the map sensors of the plan and the shared selection (room names on the map)
function rocAvSensors(card,def){return typeof card._sigAnyvac==='function'?card._sigAnyvac(def||{}):[];}
function rocAvSel(S,ids){for(const id of ids){const a=S[id]&&S[id].attributes;if(a&&Array.isArray(a.selected_rooms))return a.selected_rooms.map(function(x){return String(x&&typeof x==='object'?x.name:x);});}return[];}
function rocAvRoom(S,ids,key){for(const id of ids){const a=S[id]&&S[id].attributes;const x=a&&Array.isArray(a.rooms)?a.rooms.find(function(q){return q&&String(q.home_room_id||'')===String(key);}):null;if(x)return x;}return null;}
function rocAvName(st,id){return String((st&&st.attributes&&st.attributes.friendly_name)||id).replace(/\s*-?\s*AnyVac Map$/i,'').trim()||id;}
function rocXpUpdate(card){
  const P=card._xp;if(!P)return;
  if(!P.el.isConnected){rocXpClose(card);return;}
  const S=card._hass.states,lang=P.lang,T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const def=rocFpCfgAny(card._config,card._roomIdx)||{};
  const rooms=P.rooms=rocFpPlanRooms(card._config,def);
  let h='';
  if(P.kind==='lights'){
    const lit=[];
    const cells=rooms.map(function(r,i){
      if(!r.lights.length)return'';
      const on=r.lights.filter(function(x){return S[x]&&S[x].state==='on';});on.forEach(function(x){lit.push(x);});
      const b=on.map(function(x){return rocHcNum(S[x].attributes.brightness);}).filter(isFinite);
      return'<button class="xp-room'+(on.length?' lit':'')+'" data-xp="lroom" data-v="'+i+'"><span class="n">'+rocHcEsc(r.name)+'</span>'
        +'<span class="t">'+on.length+'<small>/ '+r.lights.length+'</small></span>'
        +'<span class="s"><i></i>'+rocHcEsc(on.length?rocLcT(lang,'n_on',{n:on.length,m:r.lights.length})+(b.length?' · '+Math.round(Math.max.apply(null,b)/2.55)+' %':''):rocLcT(lang,'none_on'))+'</span></button>';
    }).join('');
    P.lit=lit;
    h='<div class="xp-acts"><button class="xp-go" data-xp="alloff"'+(lit.length?'':' disabled')+'>'+T('all_off')+'</button></div>'
      +'<div class="xp-lbl">'+T('rooms')+'</div><div class="xp-rooms">'+cells+'</div>';
  }else h=rocXpCleanBody(card,P,def,rooms);
  if(h!==P.sig){P.el.querySelector('[data-xp-body]').innerHTML=h;P.sig=h;}
}
// The cleaning lens's panel (7.4.0; 7.8.0: AnyVac's plan and job, plain vacuums, the AnyVac link)
function rocXpCleanBody(card,P,def,rooms){
  const S=card._hass.states,lang=P.lang,T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const kind=rocCleanKind(card,def),ids=rocAvSensors(card,def),plain=rocPlainVacs(def);
  const vc=Array.isArray(def.vacuums)?def.vacuums:[];
  const colorOf=function(id){const e=vc.find(function(x){return x&&typeof x==='object'&&x.entity===id;})||{};return e.color||(card._fpInst&&card._fpInst._vacColors?card._fpInst._vacColors(id).robot:'');};
  const stTxt=function(ss){let t=ss?rocLcT(lang,'st_'+String(ss).replace(/[^a-z_]/gi,'_').toLowerCase()):'';if(t.indexOf('st_')===0)t=String(ss);return t;};
  const ago=function(t){const ms=Date.now()-Date.parse(t);if(!isFinite(ms)||ms<0)return'';const m=Math.round(ms/60000);return m<60?Math.max(1,m)+' min':(m<2880?Math.round(m/60)+' h':Math.round(m/1440)+' d');};
  const job=kind==='anyvac'?rocAvJob(S,ids):null;
  let h='';
  // the vacuums: AnyVac's (state, battery, role) and plain ones (state, battery, start / pause / dock)
  const avRows=ids.map(function(id){
    const st=S[id],a=(st&&st.attributes)||{};
    const err=a.vacuum_error||(a.dock_status&&a.dock_status.dock_error)||'';
    let txt=stTxt(a.status_state);
    if(a.in_cleaning&&a.vacuum_room_name)txt=rocLcT(lang,'cleaning_in',{r:a.vacuum_room_name});
    const bat=rocHcNum(a.battery),re=a.role_effective&&typeof a.role_effective==='object'?a.role_effective:null;
    const role=re?(re.dry&&re.wet?'role_both':(re.wet?'role_wet':(re.dry?'role_dry':''))):'';
    const col=colorOf(id);
    return'<div class="xp-vac'+(err?' err':'')+'"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocAvName(st,id))+'</b><span>'+rocHcEsc([err?String(err):txt,isFinite(bat)?rocLcT(lang,'bat',{n:Math.round(bat)}):''].filter(Boolean).join(' · '))+'</span>'
      +(role?'<em class="xp-role">'+T(role)+'</em>':'')+'</div>';
  });
  const tgt=kind==='plain'?rocPlainTarget(card,def):'';
  const areaVacs=plain.filter(function(id){return rocVacHas(S[id],'area');});
  const plRows=plain.map(function(id){
    const st=S[id],s=st?st.state:'';
    const bat=rocVacBattery(card._hass,id),col=colorOf(id),run=s==='cleaning',err=s==='error';
    const btn=function(k,ic,lab,dis){return'<button class="xp-vb" data-xp="'+k+'" data-e="'+rocHcEsc(id)+'" aria-label="'+T(lab)+'" title="'+T(lab)+'"'+(dis?' disabled':'')+'><ha-icon icon="'+ic+'"></ha-icon></button>';};
    let b='';
    if(run&&rocVacHas(st,'pause'))b+=btn('vpause','mdi:pause','v_pause');
    else if(rocVacHas(st,'start'))b+=btn('vstart','mdi:play',s==='paused'?'v_resume':'v_start',!st);
    if(rocVacHas(st,'home'))b+=btn('vdock','mdi:home-import-outline','v_dock',!st||s==='docked');
    const pick=kind==='plain'&&areaVacs.length>1&&areaVacs.indexOf(id)>=0;
    return'<div class="xp-vac'+(err?' err':'')+(pick?' pick':'')+(pick&&tgt===id?' on':'')+'"'+(pick?' data-xp="vtarget" data-e="'+rocHcEsc(id)+'" role="radio" aria-checked="'+(tgt===id)+'" tabindex="0" title="'+T('v_target')+'"':'')+'><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocVacName(S,id))+'</b><span>'+rocHcEsc([stTxt(s)||'—',isFinite(bat)?rocLcT(lang,'bat',{n:Math.round(bat)}):''].filter(Boolean).join(' · '))+'</span><span class="xp-vbs">'+b+'</span></div>';
  });
  const allRows=avRows.concat(plRows);
  if(allRows.length)h+='<div class="xp-lbl">'+T('vacuums')+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">'+allRows.join('')+'</div>';
  // the running job: what is done, who is where, when it ends; stop it
  if(job){
    const jl=[];
    const qs=job.queues&&typeof job.queues==='object'?job.queues:{};
    Object.keys(qs).forEach(function(vac){
      const q=qs[vac]||{},items=Array.isArray(q.items)?q.items:[];
      const act=items.find(function(it){return it&&(it.state==='active'||it.state==='sent');}),next=items.find(function(it){return it&&it.state==='queued';});
      const blk=items.filter(function(it){return it&&it.state==='blocked';});
      const kindT=function(it){return rocLcT(lang,it.kind==='wet'?'wet':'dry');};
      const roomT=function(it){return String(it.room||(Array.isArray(it.rooms)?it.rooms.join(', '):''));};
      const parts=[];
      if(q.robot_error)parts.push(String(q.robot_error));
      if(act)parts.push(roomT(act)+' · '+kindT(act)+(isFinite(rocHcNum(act.pct))?' '+Math.round(rocHcNum(act.pct))+' %':''));
      if(next)parts.push(act?rocLcT(lang,'q_next',{r:roomT(next)}):roomT(next)+' · '+kindT(next)+(Array.isArray(next.waits_for)&&next.waits_for.length?' · '+rocLcT(lang,'q_waits',{v:next.waits_for.map(function(x){return rocVacName(S,x);}).join(', ')}):''));
      if(!act&&!next&&!blk.length)return;
      blk.forEach(function(it){parts.push(rocLcT(lang,'q_blocked',{r:roomT(it)+(it.reason?' ('+it.reason+')':'')}));});
      const sid=ids.find(function(x){return rocAvVacOf(card._hass,x)===vac;}),col=sid?colorOf(sid):'';
      jl.push('<div class="xp-vac'+(q.robot_error?' err':'')+'"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocVacName(S,vac))+'</b><span>'+rocHcEsc(parts.join(' · ')||rocLcT(lang,'q_idle'))+'</span></div>');
    });
    const fin=job.finish_at?rocIsoTime(lang,job.finish_at):'';
    h+='<div class="xp-lbl">'+T('job')+'</div><div class="xp-job"><b>'+T('job_sum',{d:rocHcNum(job.passes_done)||0,n:rocHcNum(job.passes_total)||0,t:fin||'—'})+'</b></div>'
      +(jl.length?'<div style="display:flex;flex-direction:column;gap:8px">'+jl.join('')+'</div>':'')
      +(Array.isArray(job.warnings)&&job.warnings.length?'<div class="xp-hint warn">'+job.warnings.map(function(x){return rocHcEsc(String(x));}).join('<br>')+'</div>':'')
      +'<div class="xp-acts"><button class="xp-sec xp-stop" data-xp="cancel">'+T('job_cancel')+'</button></div>';
  }
  let n=0,cells='';
  if(kind==='anyvac'){
    const sel=rocAvSel(S,ids);
    const av=rooms.map(function(r){const x=r.cfg.anyvac_room?rocAvRoom(S,ids,r.cfg.anyvac_room):null;return x&&x.name?{r:r,x:x}:null;}).filter(Boolean);
    P.sel=av.filter(function(o){return sel.indexOf(String(o.x.name))>=0;}).map(function(o){return String(o.x.name);});
    cells=av.map(function(o){
      const q=sel.indexOf(String(o.x.name))>=0,lt=[o.x.last_dry?rocLcT(lang,'dry')+' '+ago(o.x.last_dry):'',o.x.last_wet?rocLcT(lang,'wet')+' '+ago(o.x.last_wet):''].filter(function(v){return v&&!/ $/.test(v);}).join(' · ');
      return'<button class="xp-room'+(q?' q':'')+'" data-xp="q" data-v="'+rocHcEsc(o.x.name)+'" aria-pressed="'+q+'"><span class="n">'+rocHcEsc(o.r.name)+'</span><span class="s"><i></i>'+rocHcEsc(lt||'—')+'</span></button>';
    }).join('');
    n=P.sel.length;
    h+='<div class="xp-lbl">'+T('mode')+'</div><div class="xp-modes" style="margin-top:8px">'+['dry','wet','both'].map(function(m){return'<button data-xp="mode" data-v="'+m+'"'+(P.mode===m?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+T(m)+'</button>';}).join('')+'</div>';
  }else if(kind==='plain'){
    const sel=card._cleanSel||[];
    const pr=rooms.map(function(r){const ar=rocCleanArea(card._hass,r.cfg,r.name,card._config);return ar?{r:r,a:ar}:null;}).filter(Boolean);
    P.sel=sel.filter(function(a){return pr.some(function(o){return o.a===a;});});
    cells=pr.map(function(o){
      const q=sel.indexOf(o.a)>=0;
      return'<button class="xp-room'+(q?' q':'')+'" data-xp="pq" data-v="'+rocHcEsc(o.a)+'" aria-pressed="'+q+'"><span class="n">'+rocHcEsc(o.r.name)+'</span><span class="s"><i></i>'+rocHcEsc(rocAreaName(card._hass,o.a))+'</span></button>';
    }).join('');
    n=P.sel.length;
    if(!pr.length)h+='<div class="xp-hint">'+T('area_hint')+'</div>';
    if(!areaVacs.length)h+='<div class="xp-hint warn">'+T('no_area_vac')+'</div>';
  }
  if(kind){
    h+='<div class="xp-lbl">'+T('queue')+'</div><div class="xp-rooms">'+cells+'</div>';
    // AnyVac's plan for the queue: who vacuums and mops which room, about how long
    if(kind==='anyvac'&&n&&!job){
      const roles=ids.map(function(id){const a=S[id]&&S[id].attributes;return a&&a.role_effective?[a.role_effective.dry?1:0,a.role_effective.wet?1:0]:null;});
      rocAvPlanFetch(card,P,P.sel,P.mode,roles);
      let ph='';
      if(P.planErr)ph='<div class="xp-hint warn">'+T('plan_err',{e:P.planErr})+'</div>';
      else if(!P.plan)ph='<div class="xp-hint">'+T('plan_wait')+'</div>';
      else{
        const pl=P.plan,need=P.mode==='both'?['dry','wet']:[P.mode],miss=[];
        need.forEach(function(k){
          const as=pl[k]&&typeof pl[k]==='object'?pl[k]:{},got=[];
          Object.keys(as).forEach(function(vac){const rs=Array.isArray(as[vac])?as[vac]:[];if(!rs.length)return;rs.forEach(function(x){got.push(String(x));});
            const sid=ids.find(function(x){return rocAvVacOf(card._hass,x)===vac;}),col=sid?colorOf(sid):'';
            ph+='<div class="xp-vac"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+T(k)+'</b><span>'+rocHcEsc(rocVacName(S,vac)+' · '+rs.join(', '))+'</span></div>';});
          P.sel.forEach(function(x){if(got.indexOf(x)<0&&miss.indexOf(x)<0)miss.push(x);});
        });
        if(isFinite(rocHcNum(pl.eta_min)))ph+='<div class="xp-hint">'+T('plan_eta',{n:Math.round(rocHcNum(pl.eta_min)),t:rocAtTime(lang,rocHcNum(pl.eta_min))})+'</div>';
        if(miss.length)ph+='<div class="xp-hint warn">'+T('plan_none',{r:miss.join(', ')})+'</div>';
      }
      h+='<div class="xp-lbl">'+T('plan')+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">'+ph+'</div>';
    }
    if(!n)h+='<div class="xp-hint">'+T('nothing')+'</div>';
    const goT=job?(n===1?T('add1'):T('add',{n:n})):(n===1?T('start1'):T('start',{n:n}));
    const noVac=kind==='plain'&&!areaVacs.length;
    if(n)h+='<div class="xp-acts"><button class="xp-go" data-xp="go"'+(noVac?' disabled':'')+'>'+goT+'</button><button class="xp-sec" data-xp="clear">'+T('clear')+'</button></div>'; // 8.0.0: nothing queued → the hint only, no "Clean 0 rooms"
  }
  if(P.err)h+='<div class="xp-hint warn" role="alert">'+T('err',{e:P.err})+'</div>';
  return h;
}
// ---- dock badges of the lights and cleaning lenses ----
function rocFpLensBadges(card,def,lang){
  const S=card._hass.states,out={};
  const rooms=rocFpPlanRooms(card._config,def);
  const lit=rooms.filter(function(r){return r.lights.some(function(x){return S[x]&&S[x].state==='on';});}).length;
  out.lights={badge:lit?{t:String(lit),c:''}:null,active:lit>0,title:rocLcT(lang,'lens_lights')+' · '+(lit?rocLcT(lang,'l_lit',{n:lit}):rocLcT(lang,'l_none'))};
  const ids=rocAvSensors(card,def);
  let run=0,err=false,prog=-1;
  ids.forEach(function(id){
    const a=S[id]&&S[id].attributes;if(!a)return;
    if(a.vacuum_error||(a.dock_status&&a.dock_status.dock_error))err=true;
    if(a.in_cleaning){run++;const r=Array.isArray(a.rooms)?a.rooms.find(function(x){return x&&x.name===a.vacuum_room_name;}):null;const p=r?rocHcNum(r.progress_pct):NaN;if(isFinite(p))prog=Math.max(prog,p);}
  });
  let q=rocAvSel(S,ids).length;
  // 7.8.0: plain vacuums — how many clean, an error, the card's own queue
  if(!ids.length){
    rocPlainVacs(def).forEach(function(id){const st=S[id];if(!st)return;if(st.state==='error')err=true;if(st.state==='cleaning')run++;});
    q=(card._cleanSel||[]).length;
  }
  out.cleaning={badge:err?{t:'!',c:'var(--roc-alert-c)'}:(run?{t:String(run),c:''}:(q?{t:String(q),c:'#03a9f4'}:null)),active:run>0,ring:run&&prog>=0?prog:-1,
    title:rocLcT(lang,'lens_cleaning')+' · '+(err?rocLcT(lang,'c_err'):(run?rocLcT(lang,'c_run',{n:run}):(q?rocLcT(lang,'c_q',{n:q}):'—')))};
  return out;
}
