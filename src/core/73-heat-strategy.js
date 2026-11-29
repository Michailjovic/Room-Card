// ---- Heating strategy (8.0.0-beta.2, HEATING_STRATEGY_PLAN.md) -----------------------------------
// Is the heater's flow temperature right? One flow temperature serves every loop, so the most
// demanding evaluated room — the bottleneck — decides. The measure is the share of the ALLOWED
// heating time a loop heats: time the heating may not run (VTherm's central mode Stopped by the
// tariff block, cooking, overload) is left out. The loop's heating comes from VTherm's own
// power-percent sensor (any VTherm type; time in safety mode is left out — it runs a fixed share),
// the room temperature from its EMA sensor. The verdict
// is a plain sentence: raise / lower / right / on the edge / wait (settle_days after a change) /
// "the water is not what limits it" (a room below target that did not use all the allowed time).
// The journal is a Home Assistant local calendar (heating.strategy.journal): one event per entry,
// machine data in the description after `roc-heating:` (JSON, v1). The tab lives in the heating
// administration (admins only). Everything here only reads, except "I changed the heater", which
// sets the flow helper and writes one journal event.
const ROC_ST_DEF={lower_below:60,ideal_to:90,raise_above:95,tolerance:0.3,settle_days:3,step_lower:1,step_raise:2};
const ROC_ST_PFX='roc-heating:';
const ROC_ST_STR={
  en:{t_strat:'Strategy',setup:'The heating strategy is not set up. In the Studio: Heating › Strategy › Use the heating strategy.',
    loading:'Reading the last days…',err:'Could not read the history: {e}',reload:'Reload',
    v_raise:'Raise the flow temperature',v_lower:'You can lower the flow temperature',v_hold:'The flow temperature is right',v_edge:'Right, but on the edge',v_settle:'Wait — evaluating',v_nodata:'Not enough data yet',v_short:'The water is not what limits it',
    x_short:'{r} is {d} below its target but heated only {p} of the allowed time — its thermostat still has reserve. A warmer heater would not help it.',
    short_x:'Look at the room in the Settings check (safety mode, learning).',
    x_raise:'{r} heated {p} of the time the heating could run and is still {d} below its target. The water from the heater is not enough for it.',
    x_lower:'Every room held its target and the most demanding one, {r}, heated only {p} of the allowed time. The water is warmer than needed.',
    x_hold:'{r} needs the most heat and heats {p} of the allowed time; every room holds its target.',
    x_edge:'{r} heats {p} of the allowed time and still holds its target — little reserve if it gets colder.',
    x_settle:'The heater was changed {when}. The floor settles and the thermostats relearn — the verdict comes {until}.',
    x_nodata:'So far the heating could run only {h}. The verdict needs at least half a day.',
    a_raise:'Raise it by {s}{ft}.',a_lower:'Lower it by {s}{ft}.',a_hold:'Change nothing.',a_settle:'Change nothing until then.',from_to:' — from {a} to {b} °C',
    others:'The other rooms are throttled by their own thermostats, so comfort stays everywhere.',
    bott:'bottleneck',role_passive:'measured only',role_excluded:'left out',off:'off',
    c_rooms:'How much the rooms heat',c_rooms_x:'Share of the time the heating could run · {w}',c_out:'Outside',now:'Now',mean:'Average',
    c_flow:'Heater flow temperature',c_last:'Last change',none_yet:'none yet',changed:'I changed the heater',save:'Save',cancel:'Cancel',
    flow_unknown:'not entered',flow_from:'from {e}',legend:'below {l} % warmer than needed · {l}–{i} % ideal · above {r} % below target: not enough heat',
    temp_v:'{c} / {t} °C',w_since:'since {d}',w_last:'last {n}',settle_n:'day {d} of {n}',j_heater:'Heater · flow {v} °C',no_journal:'The journal calendar {e} is missing — repair it in the Studio.'},
  cs:{t_strat:'Strategie',setup:'Strategie topení není nastavená. Ve Studiu: Topení › Strategie › Použít strategii topení.',
    loading:'Načítám poslední dny…',err:'Historii se nepodařilo načíst: {e}',reload:'Načíst znovu',
    v_raise:'Zvyš výstupní teplotu',v_lower:'Výstupní teplotu můžeš snížit',v_hold:'Výstupní teplota je správně',v_edge:'Správně, ale na hraně',v_settle:'Počkej — hodnotím',v_nodata:'Zatím málo dat',v_short:'Voda tu není ta brzda',
    x_short:'{r} je {d} pod cílem, ale topila jen {p} povoleného času — její termostat má ještě rezervu. Teplejší voda z kotle by jí nepomohla.',
    short_x:'Podívej se na ni v Kontrole nastavení (nouzový režim, učení).',
    x_raise:'{r} topila {p} času, kdy topení smělo běžet, a stejně je {d} pod cílem. Voda z kotle jí nestačí.',
    x_lower:'Všechny místnosti držely cíl a ta nejnáročnější, {r}, topila jen {p} povoleného času. Voda je teplejší, než je potřeba.',
    x_hold:'{r} potřebuje nejvíc tepla a topí {p} povoleného času; všechny místnosti drží cíl.',
    x_edge:'{r} topí {p} povoleného času a cíl ještě drží — při větším mrazu nemá rezervu.',
    x_settle:'Kotel byl změněn {when}. Podlaha se ustaluje a termostaty se přeučují — verdikt bude {until}.',
    x_nodata:'Topení zatím smělo běžet jen {h}. Verdikt potřebuje aspoň půl dne.',
    a_raise:'Zvyš ji o {s}{ft}.',a_lower:'Sniž ji o {s}{ft}.',a_hold:'Nic neměň.',a_settle:'Do té doby nic neměň.',from_to:' — z {a} na {b} °C',
    others:'Ostatní místnosti si přiškrtí jejich termostaty, komfort zůstane všude.',
    bott:'úzké hrdlo',role_passive:'jen měřená',role_excluded:'vyřazená',off:'vypnuto',
    c_rooms:'Kolik místnosti topí',c_rooms_x:'Podíl času, kdy topení smělo běžet · {w}',c_out:'Venku',now:'Teď',mean:'Průměr',
    c_flow:'Výstupní teplota kotle',c_last:'Poslední změna',none_yet:'zatím žádná',changed:'Změnil jsem kotel',save:'Uložit',cancel:'Zrušit',
    flow_unknown:'nezadáno',flow_from:'z {e}',legend:'pod {l} % zbytečně teplá voda · {l}–{i} % ideál · nad {r} % a pod cílem: málo tepla',
    temp_v:'{c} / {t} °C',w_since:'od {d}',w_last:'posledních {n}',settle_n:'den {d} z {n}',j_heater:'Kotel · výstup {v} °C',no_journal:'Kalendář deníku {e} chybí — oprav to ve Studiu.'}
};
// plural forms through Intl.PluralRules (1 den / 2 dny / 5 dní)
const ROC_ST_PL={en:{day:{one:'{n} day',other:'{n} days'},hour:{one:'{n} hour',other:'{n} hours'}},
  cs:{day:{one:'{n} den',few:'{n} dny',many:'{n} dne',other:'{n} dní'},hour:{one:'{n} hodina',few:'{n} hodiny',many:'{n} hodiny',other:'{n} hodin'}}};
function rocStT(lang,k,v){const t=ROC_ST_STR[lang]||ROC_ST_STR.en;let s=t[k]!=null?t[k]:(ROC_ST_STR.en[k]!=null?ROC_ST_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocStPl(lang,unit,n){
  const T=(ROC_ST_PL[lang]||ROC_ST_PL.en)[unit]||ROC_ST_PL.en[unit];let c='other';
  try{c=new Intl.PluralRules(lang).select(n);}catch(_){c=n===1?'one':'other';}
  return(T[c]||T.other).split('{n}').join(n.toLocaleString(lang,{maximumFractionDigits:1}));
}
// heating.strategy → a resolved setup, or null when the strategy is not set up (pure)
function rocStCfg(hass,cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{},S=H.strategy;
  if(!S||typeof S!=='object')return null;
  const n=function(k){const v=rocHcNum(S[k]);return isFinite(v)?v:ROC_ST_DEF[k];};
  const house=rocHpHouse(hass,cAll);
  let bl=null;
  if(S.blocked&&typeof S.blocked==='object'&&S.blocked.entity)bl={entity:String(S.blocked.entity),state:String(S.blocked.state!=null?S.blocked.state:'Stopped')};
  else if(typeof S.blocked==='string'&&S.blocked)bl={entity:S.blocked,state:'Stopped'};
  else if(S.blocked!==false&&house.mode)bl={entity:house.mode,state:'Stopped'};
  const roles={};
  (Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&typeof r==='object'&&r.climate)roles[String(r.climate)]=String(r.role||'evaluated');else if(typeof r==='string'&&r)roles[r]='evaluated';});
  const rooms=rocHpRooms(cAll,null).map(function(r){const ro=roles[r.entity];return{entity:r.entity,name:rocHpName(hass,r),role:ro==='passive'||ro==='excluded'?ro:'evaluated'};});
  return{flow:typeof S.flow==='string'?S.flow:'',journal:typeof S.journal==='string'?S.journal:'',outdoor:typeof S.outdoor==='string'?S.outdoor:'',blocked:bl,rooms:rooms,
    lower:n('lower_below')/100,ideal:n('ideal_to')/100,raise:n('raise_above')/100,tol:n('tolerance'),settle:Math.max(0.5,n('settle_days')),stepL:n('step_lower'),stepR:n('step_raise'),
    lowerP:n('lower_below'),idealP:n('ideal_to'),raiseP:n('raise_above')};
}
// a sensor of the same device as the thermostat (VTherm: <name>_power_percent, <name>_ema_temperature)
function rocStSib(hass,climate,re){
  const E=(hass&&hass.entities)||{},e=E[climate],dev=e&&e.device_id;if(!dev)return'';
  return Object.keys(E).find(function(id){return id!==climate&&E[id]&&E[id].device_id===dev&&re.test(id);})||'';
}
// history rows (compressed {s,lu} or full {state,last_updated}) → [[ms, value]] sorted
function rocStRows(rows,num){
  return(Array.isArray(rows)?rows:[]).map(function(x){
    const t=x.lu!=null?x.lu*1000:Date.parse(x.last_updated||x.last_changed||'');const s=x.s!=null?x.s:x.state;
    return[t,num?rocHcNum(s):String(s)];
  }).filter(function(p){return isFinite(p[0]);}).sort(function(a,b){return a[0]-b[0];});
}
function rocStAt(s,t){let v;for(let i=0;i<s.length&&s[i][0]<=t;i++)v=s[i][1];return v;}
// one journal event → {t, type, …} or null (only ours, v1)
function rocStParse(ev){
  const d=String(ev&&ev.description||'');if(d.indexOf(ROC_ST_PFX)!==0)return null;
  let o=null;try{o=JSON.parse(d.slice(ROC_ST_PFX.length));}catch(_){return null;}
  const t=Date.parse(ev.start&&ev.start.dateTime?ev.start.dateTime:ev.start);
  if(!o||typeof o!=='object'||!isFinite(t))return null;
  return Object.assign({},o,{t:t,summary:String(ev.summary||'')});
}
// The verdict (pure). inp: {now, cfg, rooms:[{entity,name,role,off,target,cur,power,ema}], blocked, outdoor, journal, flow}
function rocStCompute(inp){
  const C=inp.cfg,now=inp.now,day=86400000;
  const J=(inp.journal||[]).filter(function(j){return j&&(j.type==='heater'||j.type==='manifold')&&j.t<=now;});
  const latest=function(l){return l.reduce(function(m,j){return j.t>m.t?j:m;},{t:-Infinity});};
  const lastAny=latest(J),lastJ=latest(J.filter(function(j){return!j.baseline;})); // the setup's baseline is no change: it starts no wait
  const last=lastJ.t,settleEnd=isFinite(last)?last+C.settle*day:-Infinity,settling=now<settleEnd;
  const ws=settling?last:Math.max(isFinite(last)?last:-Infinity,now-C.settle*day);
  const bl=inp.blocked||[],blockedState=C.blocked&&C.blocked.state;
  const allowed=function(t){if(!blockedState||!bl.length)return true;const s=rocStAt(bl,t);return s===undefined||s!==blockedState;};
  const bps=[ws,now];
  const addB=function(s){(s||[]).forEach(function(p){if(p[0]>ws&&p[0]<now)bps.push(p[0]);});};
  addB(bl);addB(inp.outdoor);(inp.rooms||[]).forEach(function(r){addB(r.power);addB(r.ema);addB(r.safety);});
  bps.sort(function(a,b){return a-b;});
  let allowedMs=0,oN=0,oD=0;
  const R=(inp.rooms||[]).map(function(r){return Object.assign({},r,{on:0,den:0,gap:0,gapD:0});});
  for(let i=0;i<bps.length-1;i++){
    const a=bps[i],b=bps[i+1],dt=b-a;if(!(dt>0))continue;
    const ok=allowed(a);if(ok)allowedMs+=dt;
    const ov=rocStAt(inp.outdoor||[],a);if(isFinite(ov)){oN+=ov*dt;oD+=dt;}
    R.forEach(function(r){
      // safety mode (a silent sensor) runs a fixed share, not what the room asks for: left out
      const p=rocStAt(r.power||[],a),sf=rocStAt(r.safety||[],a)==='on';if(ok&&!sf&&isFinite(p)){r.on+=dt*Math.max(0,Math.min(100,p))/100;r.den+=dt;}
      const e=rocStAt(r.ema||[],a);if(isFinite(e)&&isFinite(r.target)){r.gap+=dt*(r.target-e);r.gapD+=dt;}
    });
  }
  R.forEach(function(r){
    r.duty=r.den>3600000?r.on/r.den:NaN;
    r.deficit=r.gapD>0?r.gap/r.gapD:(isFinite(r.target)&&isFinite(r.cur)?r.target-r.cur:NaN);
    r.holding=!isFinite(r.deficit)||r.deficit<=C.tol+1e-9;
  });
  const ev=R.filter(function(r){return r.role==='evaluated'&&!r.off&&isFinite(r.duty);});
  const bott=ev.reduce(function(m,r){return!m||r.duty>m.duty?r:m;},null);
  // a room below its target that did NOT use all the allowed time: its thermostat still has
  // reserve (safety mode, learning, a low TPI) — warmer water would not help it
  const short=ev.filter(function(r){return!r.holding&&r.duty<C.raise-1e-9;}).reduce(function(m,r){return!m||r.deficit>m.deficit?r:m;},null);
  let kind;
  if(settling)kind='settle';
  else if(!bott||allowedMs<12*3600000)kind='nodata';
  else if(bott.duty>=C.raise-1e-9&&!bott.holding)kind='raise';
  else if(short)kind='short';
  else if(bott.duty<C.lower&&ev.every(function(r){return r.holding;}))kind='lower';
  else if(bott.duty>C.ideal)kind='edge';
  else kind='hold';
  const outNow=(inp.outdoor&&inp.outdoor.length)?inp.outdoor[inp.outdoor.length-1][1]:NaN;
  return{kind:kind,rooms:R,bott:bott?bott.entity:'',short:short?short.entity:'',ws:ws,now:now,allowedH:allowedMs/3600000,out:{now:outNow,mean:oD?oN/oD:NaN},
    last:isFinite(lastAny.t)?lastAny:null,change:isFinite(last)?lastJ:null,settleEnd:settleEnd,flow:inp.flow};
}
// The sentences of a verdict (pure) → {cls, title, text, action, extra}
function rocStText(lang,R,C){
  const T=function(k,v){return rocStT(lang,k,v);},b=R.rooms.find(function(r){return r.entity===R.bott;});
  const pct=function(x){return Math.round(x*100)+' %';},deg=function(x){return rocHcFmt(lang,x,1)+' °C';};
  const dstr=function(t){const d=new Date(t);return d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'})+' '+d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  const fv=R.flow&&isFinite(R.flow.v)?R.flow.v:NaN;
  const ft=function(s){return isFinite(fv)?T('from_to',{a:rocHcFmt(lang,fv,fv%1?1:0),b:rocHcFmt(lang,fv+s,(fv+s)%1?1:0)}):'';};
  const o={cls:R.kind,title:T('v_'+R.kind),text:'',action:'',extra:''};
  if(R.kind==='settle'){o.text=T('x_settle',{when:dstr(R.change.t),until:dstr(R.settleEnd)});o.action=T('a_settle');}
  else if(R.kind==='short'){const s=R.rooms.find(function(r){return r.entity===R.short;});o.text=T('x_short',{r:s.name,p:pct(s.duty),d:deg(s.deficit)});o.action=T('a_hold');o.extra=T('short_x');}
  else if(R.kind==='nodata'){o.text=T('x_nodata',{h:rocStPl(lang,'hour',Math.round(R.allowedH))});}
  else if(R.kind==='raise'){o.text=T('x_raise',{r:b.name,p:pct(b.duty),d:deg(b.deficit)});o.action=T('a_raise',{s:deg(C.stepR),ft:ft(C.stepR)});o.extra=T('others');}
  else if(R.kind==='lower'){o.text=T('x_lower',{r:b.name,p:pct(b.duty)});o.action=T('a_lower',{s:deg(C.stepL),ft:ft(-C.stepL)});}
  else{o.text=T('x_'+R.kind,{r:b.name,p:pct(b.duty)});o.action=T('a_hold');}
  return o;
}
// local "YYYY-MM-DD HH:MM:SS" for calendar.create_event
function rocStLocal(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
function rocStEvent(type,data,summary,t){
  t=t||Date.now();
  return{summary:summary,description:ROC_ST_PFX+JSON.stringify(Object.assign({v:1,type:type},data||{})),start_date_time:rocStLocal(t),end_date_time:rocStLocal(t+60000)};
}
// the flow temperature now: a number from the helper / the smart heater's sensor
function rocStFlow(hass,C){
  const st=C.flow&&hass&&hass.states?hass.states[C.flow]:null;
  return{entity:C.flow,v:st?rocHcNum(st.state):NaN,writable:/^(input_number|number)\./.test(C.flow||'')&&!!st};
}
// Reads the history and the journal (two calls), then computes the verdict into card._ad.st.
function rocStLoad(card){
  const A=card._ad;if(!A)return;
  const hass=card._hass,C=rocStCfg(hass,card._config);
  if(!C){A.st={none:true};rocAdUpdate(card);return;}
  if(!hass||typeof hass.callWS!=='function'){A.st={err:'callWS'};rocAdUpdate(card);return;}
  const now=Date.now(),day=86400000,start=new Date(now-(C.settle+0.5)*day);
  const S=hass.states||{};
  const rooms=C.rooms.map(function(r){
    const st=S[r.entity],a=(st&&st.attributes)||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
    return Object.assign({},r,{power:rocStSib(hass,r.entity,/^sensor\..*_power_percent$/),emaId:rocStSib(hass,r.entity,/^sensor\..*_ema_temperature$/),sfId:rocStSib(hass,r.entity,/^binary_sensor\..*_safety_state$/),
      target:rocHcNum(a.temperature),cur:rocHcNum(a.current_temperature),off:!!st&&st.state==='off'&&!/central/.test(String(ss.hvac_off_reason||ss.hvac_mode_reason||'')),ext:rocHcNum(ss.ext_current_temperature)});
  });
  const ids=[];const add=function(e){if(e&&ids.indexOf(e)<0)ids.push(e);};
  rooms.forEach(function(r){add(r.power);add(r.emaId);add(r.sfId);});
  if(C.blocked)add(C.blocked.entity);add(C.outdoor);
  A.st={loading:true,at:now};rocAdUpdate(card);
  const hist=ids.length?hass.callWS({type:'history/history_during_period',start_time:start.toISOString(),end_time:new Date(now).toISOString(),entity_ids:ids,minimal_response:true,no_attributes:true,significant_changes_only:false}):Promise.resolve({});
  const jrn=C.journal&&S[C.journal]?hass.callWS({type:'call_service',domain:'calendar',service:'get_events',target:{entity_id:C.journal},
    service_data:{start_date_time:rocStLocal(now-120*day),end_date_time:rocStLocal(now+day)},return_response:true}).then(function(r){
      const x=r&&r.response&&r.response[C.journal];return(x&&Array.isArray(x.events)?x.events:[]).map(rocStParse).filter(Boolean);
    }):Promise.resolve([]);
  Promise.all([hist,jrn]).then(function(res){
    if(card._ad!==A)return;
    const H=res[0]||{};
    const rs=rooms.map(function(r){return Object.assign({},r,{power:rocStRows(H[r.power],true),ema:rocStRows(H[r.emaId],true),safety:rocStRows(H[r.sfId],false)});});
    let out=C.outdoor?rocStRows(H[C.outdoor],true):[];
    if(!out.length){const e=rooms.find(function(r){return isFinite(r.ext);});if(e)out=[[now-1,e.ext]];} // VTherm's own outdoor value, now only
    const R=rocStCompute({now:now,cfg:C,rooms:rs,blocked:C.blocked?rocStRows(H[C.blocked.entity],false):[],outdoor:out,journal:res[1],flow:rocStFlow(card._hass,C)});
    A.st={data:R,journal:res[1],at:now,noJournal:!!C.journal&&!S[C.journal]};A.sig='';rocAdUpdate(card);
  }).catch(function(e){if(card._ad!==A)return;A.st={err:String((e&&(e.message||e.code))||e),at:now};A.sig='';rocAdUpdate(card);});
}
// "I changed the heater": the helper's new value + one journal event, then a fresh verdict
function rocStSave(card,v){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!isFinite(v))return;
  const lang=A.lang,dom=(C.flow||'').split('.')[0],calls=[];
  if(/^(input_number|number)$/.test(dom)&&hass.states[C.flow])calls.push(hass.callService(dom,'set_value',{entity_id:C.flow,value:v}));
  if(C.journal&&hass.states[C.journal])calls.push(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('heater',{flow:v},rocStT(lang,'j_heater',{v:rocHcFmt(lang,v,v%1?1:0)})))));
  A.stEdit=false;A.st={loading:true,at:Date.now()};rocAdUpdate(card);
  Promise.all(calls).then(function(){setTimeout(function(){if(card._ad===A)rocStLoad(card);},800);},function(e){if(card._ad!==A)return;A.st={err:String((e&&e.message)||e),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
function rocStHtml(card){
  const A=card._ad,lang=A.lang,hass=card._hass,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));};
  const C=rocStCfg(hass,card._config);
  if(!C)return'<div class="ad-msg">'+T('setup')+'</div>';
  const st=A.st||{};
  if(st.err)return'<div class="ad-msg">'+T('err',{e:st.err})+'</div><button class="hl-back" data-ad="st-reload">'+T('reload')+'</button>';
  if(!st.data)return'<div class="ad-msg">'+T('loading')+'</div>';
  const R=st.data,x=rocStText(lang,R,C),fl=rocStFlow(hass,C);
  const pct=function(d){return isFinite(d)?Math.round(d*100)+' %':'—';};
  let h='<div class="st-v '+x.cls+'"><div class="st-vt"><b>'+rocHcEsc(x.title)+'</b><p>'+rocHcEsc(x.text)+'</p>'+(x.action?'<p class="st-a">'+rocHcEsc(x.action)+'</p>':'')+(x.extra?'<p class="st-x">'+rocHcEsc(x.extra)+'</p>':'')+'</div>'
    +'<div class="st-fl"><span>'+T('c_flow')+'</span><b>'+(isFinite(fl.v)?rocHcEsc(rocHcFmt(lang,fl.v,fl.v%1?1:0))+' °C':T('flow_unknown'))+'</b>'
    +(fl.writable?(A.stEdit?'<div class="st-ed"><input type="number" step="0.5" min="10" max="90" inputmode="decimal" data-st-in value="'+rocHcEsc(A.stVal!=null?A.stVal:(isFinite(fl.v)?fl.v:''))+'" aria-label="'+T('c_flow')+'"><button data-ad="st-save">'+T('save')+'</button><button data-ad="st-cancel">'+T('cancel')+'</button></div>'
      :'<button class="st-chg" data-ad="st-edit">'+T('changed')+'</button>'):(fl.entity?'<small>'+T('flow_from',{e:rocHcEsc(fl.entity)})+'</small>':''))+'</div></div>';
  if(st.noJournal)h+='<div class="ad-msg">'+T('no_journal',{e:C.journal})+'</div>';
  const wl=R.kind==='settle'?T('w_since',{d:new Date(R.ws).toLocaleDateString(lang,{day:'numeric',month:'numeric'})}):T('w_last',{n:rocHcEsc(rocStPl(lang,'day',Math.round((R.now-R.ws)/86400000*2)/2))});
  h+='<div class="ad-cards"><div class="ad-card st-rooms"><h4>'+T('c_rooms')+'</h4><div class="st-sub">'+T('c_rooms_x',{w:wl})+'</div>'
    +R.rooms.map(function(r){
      const isB=r.entity===R.bott,ev=r.role==='evaluated'&&!r.off;
      const cls=!ev?'mute':(r.duty>=C.raise-1e-9&&!r.holding?'alert':(r.duty<C.lower?'low':(r.duty>C.ideal?'warn':'ok')));
      const tag=r.off?T('off'):(r.role!=='evaluated'?T('role_'+r.role):(isB?T('bott'):''));
      const w=isFinite(r.duty)?Math.round(Math.max(0,Math.min(1,r.duty))*100):0;
      return'<div class="st-r"><div class="st-rh"><span>'+rocHcEsc(r.name)+(tag?' <em>'+tag+'</em>':'')+'</span><b class="'+cls+'">'+pct(r.duty)+'</b></div>'
        +'<div class="st-bar"><i class="'+cls+'" style="width:'+w+'%"></i><u style="left:'+C.lowerP+'%"></u><u style="left:'+C.idealP+'%"></u></div>'
        +'<div class="st-sub">'+T('temp_v',{c:rocHcFmt(lang,r.cur,1),t:rocHcFmt(lang,r.target,1)})+'</div></div>';
    }).join('')+'<div class="st-sub st-lg">'+T('legend',{l:C.lowerP,i:C.idealP,r:C.raiseP})+'</div></div>';
  h+='<div class="ad-card"><h4>'+T('c_out')+'</h4><div class="ad-row"><span>'+T('now')+'</span><b>'+(isFinite(R.out.now)?rocHcEsc(rocHcFmt(lang,R.out.now,1))+' °C':'—')+'</b></div>'
    +'<div class="ad-row"><span>'+T('mean')+' · '+wl+'</span><b>'+(isFinite(R.out.mean)?rocHcEsc(rocHcFmt(lang,R.out.mean,1))+' °C':'—')+'</b></div></div>';
  const L=R.last;
  h+='<div class="ad-card"><h4>'+T('c_last')+'</h4>'+(L?'<div class="ad-row"><span>'+rocHcEsc(new Date(L.t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}))+'</span><b>'+(isFinite(rocHcNum(L.flow))?rocHcEsc(rocHcFmt(lang,rocHcNum(L.flow),L.flow%1?1:0))+' °C':rocHcEsc(L.summary))+'</b></div>'
      +(R.kind==='settle'?'<div class="ad-row"><span></span><b class="warn">'+T('settle_n',{d:Math.min(Math.ceil(C.settle),Math.floor((R.now-L.t)/86400000)+1),n:Math.ceil(C.settle)})+'</b></div>':''):'<div class="ad-row"><span>'+T('none_yet')+'</span></div>')+'</div></div>';
  return h;
}
const ROC_ST_CSS='.st-v{display:flex;gap:16px;flex-wrap:wrap;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 16px;background:rgba(255,255,255,.03)}'
  +'.st-v.raise{border-color:rgba(255,179,92,.5);background:rgba(255,179,92,.07)}.st-v.short{border-color:rgba(255,179,92,.3)}.st-v.lower{border-color:rgba(127,212,139,.5);background:rgba(127,212,139,.07)}.st-v.edge{border-color:rgba(255,179,92,.3)}.st-v.settle{border-color:rgba(106,168,255,.4);background:rgba(106,168,255,.06)}'
  +'.st-vt{flex:1 1 300px;min-width:0}.st-vt b{display:block;font-size:20px;font-weight:700;margin-bottom:4px}.st-vt p{margin:4px 0;font-size:14px;line-height:1.5;color:var(--secondary-text-color,#c3c9d1)}.st-vt p.st-a{color:inherit;font-weight:600}.st-v.raise .st-a{color:#ffb35c}.st-v.lower .st-a{color:#8fd9a6}'
  +'.st-fl{flex:0 0 190px;display:flex;flex-direction:column;gap:6px;border-left:1px solid rgba(255,255,255,.1);padding-left:16px}.st-fl span{font-size:11px;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em}.st-fl b{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums}.st-fl small{font-size:12px;color:var(--secondary-text-color,#9aa3ad);word-break:break-all}'
  +'.st-chg,.st-ed button{min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}'
  +'.st-ed{display:flex;gap:6px;flex-wrap:wrap}.st-ed input{width:80px;min-height:40px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;padding:0 8px}.st-ed button[data-ad="st-save"]{background:#6aa8ff;border-color:#6aa8ff;color:#0b1220;font-weight:600}'
  +'.st-rooms{grid-column:1/-1}.st-sub{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.st-r{padding:8px 0;border-top:1px solid rgba(255,255,255,.06)}.st-rh{display:flex;justify-content:space-between;gap:10px;font-size:14px}.st-rh em{font-style:normal;font-size:11px;color:var(--secondary-text-color,#9aa3ad);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:0 6px;margin-left:4px}'
  +'.st-rh b{font-variant-numeric:tabular-nums}.st-rh b.alert{color:#ff7a6c}.st-rh b.warn{color:#ffb877}.st-rh b.ok{color:#8fd9a6}.st-rh b.low{color:#6aa8ff}.st-rh b.mute{color:var(--secondary-text-color,#9aa3ad)}'
  +'.st-bar{position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.08);margin:6px 0 4px}.st-bar i{display:block;height:8px;border-radius:4px;background:#8fd9a6}.st-bar i.alert{background:#ff7a6c}.st-bar i.warn{background:#ffb877}.st-bar i.low{background:#6aa8ff}.st-bar i.mute{background:rgba(255,255,255,.25)}'
  +'.st-bar u{position:absolute;top:-2px;width:2px;height:12px;background:rgba(0,0,0,.55)}.st-lg{padding-top:8px;border-top:1px solid rgba(255,255,255,.06)}';
