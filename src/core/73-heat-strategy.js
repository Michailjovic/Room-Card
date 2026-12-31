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
const ROC_ST_DEF={lower_below:60,ideal_to:90,raise_above:95,tolerance:0.3,settle_days:3,step_lower:1,step_raise:2,frost_delta:2,signature_days:21};
// 8.3.0: from this many hours below its target a room is judged by how it heated THEN, not by the window's average:
// a mild day in the window hid two days at full power
const ROC_ST_LOW_H=6;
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
    x_raise_low:'{r} was below its target for {h} when the heating could run, heated {p} of that time and is still {d} short on average. The water from the heater is not enough for it.',
    x_edge_low:'{r} holds its target on average, but was below it for {h} and heated {p} of that time — it has no reserve if it gets colder.',
    x_short_low:'{r} is {d} below its target, but while it was below, it heated only {p} of the allowed time — its thermostat still has reserve. A warmer heater would not help it.',
    x_settle:'The heater was changed {when}. The floor settles and the thermostats relearn — the verdict comes {until}.',
    x_nodata:'So far the heating could run only {h}. The verdict needs at least half a day.',
    a_raise:'Raise it by {s}{ft}.',a_lower:'Lower it by {s}{ft}.',a_hold:'Change nothing.',a_settle:'Change nothing until then.',from_to:' — from {a} to {b} °C',
    others:'The other rooms are throttled by their own thermostats, so comfort stays everywhere.',
    bott:'bottleneck',role_passive:'measured only',role_excluded:'left out',off:'off',
    c_rooms:'How much the rooms heat',c_rooms_x:'Share of the time the heating could run · {w}',c_out:'Outside',now:'Now',mean:'Average',
    c_flow:'Heater flow temperature',c_last:'Last change',none_yet:'none yet',changed:'I changed the heater',save:'Save',cancel:'Cancel',
    flow_unknown:'not entered',flow_from:'from {e}',legend:'below {l} % warmer than needed · {l}–{i} % ideal · above {r} % below target: not enough heat',
    temp_v:'{c} / {t} °C',w_since:'since {d}',w_last:'last {n}',settle_n:'day {d} of {n}',j_heater:'Heater · flow {v} °C',
    j_manifold:'Manifold · {r} {v} l/min',j_note:'Note · {x}',j_auto:' (changed outside the card)',
    j_room_t:'{r}: {a} → {b} °C',j_room_on:'turned on',j_room_off:'turned off',j_room_sys:' (an automation)',
    au_h:'Room changes in the journal',au_x:'Every change of a room\'s target temperature and every turning off / on by hand goes into the journal — from the card, the app or an automation. A Home Assistant automation does it, so nothing is missed while the card is closed.',
    au_none:'Not set up yet.',au_ok:'On — the automation writes them.',au_stale:'The automation is out of date (the rooms or the journal changed).',au_off:'The automation is turned off in Home Assistant.',au_err:'The automation could not be saved: {e}',
    au_make:'Set it up',au_upd:'Update it',au_busy:'Saving…',au_alias:'Room Card · heating journal · room changes',
    au_desc:'Made by the Room Card card (Heating › Strategy). Writes every change of a room\'s target temperature and every turning off / on by hand into the heating journal. Do not edit it — the card rewrites it when the rooms change.',manifold:'I changed the manifold',note:'Note',note_ph:'What changed? (a rug, a window…)',loop:'Loop',lmin:'Flow (l/min)',
    s_raise:'raise {s}',s_lower:'lower {s}',s_hold:'right',s_edge:'on the edge',s_settle:'evaluating',s_short:'check a room',no_journal:'The journal calendar {e} is missing — repair it in the Studio.'},
  cs:{t_strat:'Strategie',setup:'Strategie topení není nastavená. Ve Studiu: Topení › Strategie › Použít strategii topení.',
    loading:'Načítám poslední dny…',err:'Historii se nepodařilo načíst: {e}',reload:'Načíst znovu',
    v_raise:'Zvyš výstupní teplotu',v_lower:'Výstupní teplotu můžeš snížit',v_hold:'Výstupní teplota je správně',v_edge:'Správně, ale na hraně',v_settle:'Počkej — hodnotím',v_nodata:'Zatím málo dat',v_short:'Voda tu není ta brzda',
    x_short:'{r} je {d} pod cílem, ale topila jen {p} povoleného času — její termostat má ještě rezervu. Teplejší voda z kotle by jí nepomohla.',
    short_x:'Podívej se na ni v Kontrole nastavení (nouzový režim, učení).',
    x_raise:'{r} topila {p} času, kdy topení smělo běžet, a stejně je {d} pod cílem. Voda z kotle jí nestačí.',
    x_lower:'Všechny místnosti držely cíl a ta nejnáročnější, {r}, topila jen {p} povoleného času. Voda je teplejší, než je potřeba.',
    x_hold:'{r} potřebuje nejvíc tepla a topí {p} povoleného času; všechny místnosti drží cíl.',
    x_edge:'{r} topí {p} povoleného času a cíl ještě drží — při větším mrazu nemá rezervu.',
    x_raise_low:'{r} byla v době, kdy se smělo topit, {h} pod cílem. Z toho topila {p} a v průměru jí pořád chybí {d}. Voda z kotle jí nestačí.',
    x_edge_low:'{r} v průměru cíl drží, ale {h} byla pod ním a z toho topila {p} — při větším mrazu nemá rezervu.',
    x_short_low:'{r} je {d} pod cílem, ale když pod ním byla, topila jen {p} povoleného času — její termostat má ještě rezervu. Teplejší voda z kotle by jí nepomohla.',
    x_settle:'Kotel byl změněn {when}. Podlaha se ustaluje a termostaty se přeučují — verdikt bude {until}.',
    x_nodata:'Topení zatím smělo běžet jen {h}. Verdikt potřebuje aspoň půl dne.',
    a_raise:'Zvyš ji o {s}{ft}.',a_lower:'Sniž ji o {s}{ft}.',a_hold:'Nic neměň.',a_settle:'Do té doby nic neměň.',from_to:' — z {a} na {b} °C',
    others:'Ostatní místnosti si přiškrtí jejich termostaty, komfort zůstane všude.',
    bott:'úzké hrdlo',role_passive:'jen měřená',role_excluded:'vyřazená',off:'vypnuto',
    c_rooms:'Kolik místnosti topí',c_rooms_x:'Podíl času, kdy topení smělo běžet · {w}',c_out:'Venku',now:'Teď',mean:'Průměr',
    c_flow:'Výstupní teplota kotle',c_last:'Poslední změna',none_yet:'zatím žádná',changed:'Změnil jsem kotel',save:'Uložit',cancel:'Zrušit',
    flow_unknown:'nezadáno',flow_from:'z {e}',legend:'pod {l} % zbytečně teplá voda · {l}–{i} % ideál · nad {r} % a pod cílem: málo tepla',
    temp_v:'{c} / {t} °C',w_since:'od {d}',w_last:'posledních {n}',settle_n:'den {d} z {n}',j_heater:'Kotel · výstup {v} °C',
    j_manifold:'Rozdělovač · {r} {v} l/min',j_note:'Poznámka · {x}',j_auto:' (změněno mimo kartu)',
    j_room_t:'{r}: {a} → {b} °C',j_room_on:'zapnuto',j_room_off:'vypnuto',j_room_sys:' (automatizace)',
    au_h:'Změny místností v deníku',au_x:'Každá změna cílové teploty místnosti a každé ruční vypnutí / zapnutí se zapíše do deníku — z karty, z aplikace i z automatizace. Zapisuje to automatizace v Home Assistantu, takže se nic neztratí, ani když je karta zavřená.',
    au_none:'Zatím není nastaveno.',au_ok:'Zapnuto — zapisuje automatizace.',au_stale:'Automatizace je zastaralá (změnily se místnosti nebo deník).',au_off:'Automatizace je v Home Assistantu vypnutá.',au_err:'Automatizaci se nepodařilo uložit: {e}',
    au_make:'Nastavit',au_upd:'Aktualizovat',au_busy:'Ukládám…',au_alias:'Room Card · deník topení · změny místností',
    au_desc:'Vytvořila karta Room Card (Topení › Strategie). Zapisuje do deníku topení každou změnu cílové teploty místnosti a každé ruční vypnutí / zapnutí. Neupravuj ji — karta ji při změně místností přepíše.',manifold:'Změnil jsem rozdělovač',note:'Poznámka',note_ph:'Co se změnilo? (koberec, okno…)',loop:'Okruh',lmin:'Průtok (l/min)',
    s_raise:'zvyš o {s}',s_lower:'sniž o {s}',s_hold:'správně',s_edge:'na hraně',s_settle:'hodnotím',s_short:'zkontroluj místnost',no_journal:'Kalendář deníku {e} chybí — oprav to ve Studiu.'}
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
  const bt=rocHpBlocks(house),held=bt?{entity:bt.entity,state:bt.high}:null; // 8.26.0: the tariff without heat is no allowed time either
  if(!bl&&held&&S.blocked!==false)bl=held;
  const roles={};
  (Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&typeof r==='object'&&r.climate)roles[String(r.climate)]=String(r.role||'evaluated');else if(typeof r==='string'&&r)roles[r]='evaluated';});
  const rooms=rocHpRooms(cAll,null).map(function(r){const ro=roles[r.entity];return{entity:r.entity,name:rocHpName(hass,r),role:ro==='passive'||ro==='excluded'?ro:'evaluated'};});
  const fm={};(Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&typeof r==='object'&&r.climate&&typeof r.flowmeter==='string'&&r.flowmeter)fm[String(r.climate)]=r.flowmeter;});
  rooms.forEach(function(r){r.flowmeter=fm[r.entity]||'';});
  return{flow:typeof S.flow==='string'?S.flow:'',journal:typeof S.journal==='string'?S.journal:'',outdoor:typeof S.outdoor==='string'?S.outdoor:'',blocked:bl,held:held,rooms:rooms,boiler:house.boiler||'',relay:house.relay||'',phases:rocAdLog(cAll).boilerPhases,
    energy:typeof S.energy==='string'?S.energy:'',forecast:typeof S.forecast==='string'?S.forecast:'',frost:n('frost_delta'),sigDays:Math.max(3,n('signature_days')), // 8.0.0-beta.4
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
// The times heating was not allowed, as rows of C.blocked (pure): its own, and the tariff's (C.held) laid over them.
function rocStBlocked(C,H){
  const b=C.blocked?rocStRows(H[C.blocked.entity],false):[];
  if(!C.blocked||!C.held||C.held.entity===C.blocked.entity)return b;
  const h=rocStRows(H[C.held.entity],false);if(!h.length)return b;
  const ts=b.concat(h).map(function(p){return p[0];}).sort(function(x,y){return x-y;}),out=[];
  ts.forEach(function(t){const v=rocStAt(h,t)===C.held.state?C.blocked.state:String(rocStAt(b,t)||''),l=out[out.length-1];if(!l||l[1]!==v)out.push([t,v]);});
  return out;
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
// Each room's share of the allowed time and how far below its target it stayed, over [ws, now]
// (pure; 8.0.0-beta.5: also the experiments' before / after). inp: as rocStCompute's.
function rocStWindow(inp,ws,now){
  const C=inp.cfg;
  const bl=inp.blocked||[],blockedState=C.blocked&&C.blocked.state;
  const allowed=function(t){if(!blockedState||!bl.length)return true;const s=rocStAt(bl,t);return s===undefined||s!==blockedState;};
  const bps=[ws,now];
  const addB=function(s){(s||[]).forEach(function(p){if(p[0]>ws&&p[0]<now)bps.push(p[0]);});};
  // 8.3.0: while the heater was called but did not heat, and for as long after it (6 h at most) while the floor
  // catches up, the rooms say nothing about the water temperature
  const lost=(inp.outages||[]).map(function(p){return[p[0],p[1]+Math.min(p[1]-p[0],ROC_HG_RECOVER)];});
  const isLost=function(t){return lost.some(function(p){return t>=p[0]&&t<p[1];});};
  lost.forEach(function(p){addB([[p[0]],[p[1]]]);});
  addB(bl);addB(inp.outdoor);(inp.rooms||[]).forEach(function(r){addB(r.power);addB(r.ema);addB(r.safety);});
  bps.sort(function(a,b){return a-b;});
  let allowedMs=0,oN=0,oD=0;
  const R=(inp.rooms||[]).map(function(r){return Object.assign({},r,{on:0,den:0,gap:0,gapD:0,lowOn:0,lowMs:0});});
  for(let i=0;i<bps.length-1;i++){
    const a=bps[i],b=bps[i+1],dt=b-a;if(!(dt>0))continue;
    const ov=rocStAt(inp.outdoor||[],a);if(isFinite(ov)){oN+=ov*dt;oD+=dt;}
    if(isLost(a))continue;
    const ok=allowed(a);if(ok)allowedMs+=dt;
    R.forEach(function(r){
      // safety mode (a silent sensor) runs a fixed share, not what the room asks for: left out
      const p=rocStAt(r.power||[],a),sf=rocStAt(r.safety||[],a)==='on',e=rocStAt(r.ema||[],a);
      if(ok&&!sf&&isFinite(p)){
        const q=dt*Math.max(0,Math.min(100,p))/100;r.on+=q;r.den+=dt;
        if(isFinite(e)&&isFinite(r.target)&&r.target-e>=C.tol-1e-9){r.lowOn+=q;r.lowMs+=dt;} // 8.3.0: how hard it heats when it needs to
      }
      if(isFinite(e)&&isFinite(r.target)){r.gap+=dt*(r.target-e);r.gapD+=dt;}
    });
  }
  R.forEach(function(r){
    r.duty=r.den>3600000?r.on/r.den:NaN;
    r.lowDuty=r.lowMs>0?r.lowOn/r.lowMs:NaN;
    r.need=r.lowMs>=ROC_ST_LOW_H*3600000?r.lowDuty:r.duty;
    r.deficit=r.gapD>0?r.gap/r.gapD:(isFinite(r.target)&&isFinite(r.cur)?r.target-r.cur:NaN);
    r.holding=!isFinite(r.deficit)||r.deficit<=C.tol+1e-9;
  });
  return{rooms:R,allowedMs:allowedMs,out:oD?oN/oD:NaN,outages:(inp.outages||[]).filter(function(p){return p[1]>ws&&p[0]<now;})};
}
// The verdict (pure). inp: {now, cfg, rooms:[{entity,name,role,off,target,cur,power,ema}], blocked, outdoor, journal, flow}
function rocStCompute(inp){
  const C=inp.cfg,now=inp.now,day=86400000;
  const J=(inp.journal||[]).filter(function(j){return j&&(j.type==='heater'||j.type==='manifold')&&j.t<=now;});
  const latest=function(l){return l.reduce(function(m,j){return j.t>m.t?j:m;},{t:-Infinity});};
  const lastAny=latest(J),lastJ=latest(J.filter(function(j){return!j.baseline;})); // the setup's baseline is no change: it starts no wait
  const last=lastJ.t,settleEnd=isFinite(last)?last+C.settle*day:-Infinity,settling=now<settleEnd;
  const ws=settling?last:Math.max(isFinite(last)?last:-Infinity,now-C.settle*day);
  const W=rocStWindow(inp,ws,now),R=W.rooms,allowedMs=W.allowedMs;
  const ev=R.filter(function(r){return r.role==='evaluated'&&!r.off&&isFinite(r.duty);});
  const bott=ev.reduce(function(m,r){return!m||r.duty>m.duty?r:m;},null);
  // a room below its target that did NOT use all the allowed time: its thermostat still has
  // reserve (safety mode, learning, a low TPI) — warmer water would not help it
  const worst=function(l){return l.reduce(function(m,r){return!m||r.deficit>m.deficit?r:m;},null);};
  const short=worst(ev.filter(function(r){return!r.holding&&r.need<C.raise-1e-9;}));
  const thirsty=worst(ev.filter(function(r){return!r.holding&&r.need>=C.raise-1e-9;}));
  const tight=worst(ev.filter(function(r){return r.holding&&r.lowMs>=ROC_ST_LOW_H*3600000&&r.lowDuty>=C.raise-1e-9;}));
  let kind;
  if(settling)kind='settle';
  else if(!bott||allowedMs<12*3600000)kind='nodata';
  else if(thirsty)kind='raise';
  else if(short)kind='short';
  else if(bott.duty<C.lower&&!tight&&ev.every(function(r){return r.holding;}))kind='lower';
  else if(bott.duty>C.ideal||tight)kind='edge';
  else kind='hold';
  const outNow=(inp.outdoor&&inp.outdoor.length)?inp.outdoor[inp.outdoor.length-1][1]:NaN;
  return{kind:kind,rooms:R,bott:bott?bott.entity:'',short:short?short.entity:'',raise:thirsty?thirsty.entity:'',tight:tight?tight.entity:'',outages:W.outages,ws:ws,now:now,allowedH:allowedMs/3600000,out:{now:outNow,mean:W.out},
    last:isFinite(lastAny.t)?lastAny:null,change:isFinite(last)?lastJ:null,settleEnd:settleEnd,flow:inp.flow};
}
// The sentences of a verdict (pure) → {cls, title, text, action, extra}
function rocStText(lang,R,C){
  const T=function(k,v){return rocStT(lang,k,v);},b=R.rooms.find(function(r){return r.entity===R.bott;});
  const pct=function(x){return Math.round(x*100)+' %';},deg=function(x){return rocHcFmt(lang,x,1)+' °C';};
  const dstr=function(t){const d=new Date(t);return d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'})+' '+d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  const fv=R.flow&&isFinite(R.flow.v)?R.flow.v:NaN;
  const ft=function(s){return isFinite(fv)?T('from_to',{a:rocHcFmt(lang,fv,fv%1?1:0),b:rocHcFmt(lang,fv+s,(fv+s)%1?1:0)}):'';};
  const low=function(r){return r.lowMs>=ROC_ST_LOW_H*3600000;},hrs=function(r){return rocStPl(lang,'hour',Math.round(r.lowMs/3600000));};
  const o={cls:R.kind,title:T('v_'+R.kind),text:'',action:'',extra:''};
  if(R.kind==='settle'){o.text=T('x_settle',{when:dstr(R.change.t),until:dstr(R.settleEnd)});o.action=T('a_settle');}
  else if(R.kind==='short'){const s=R.rooms.find(function(r){return r.entity===R.short;});o.text=low(s)?T('x_short_low',{r:s.name,p:pct(s.lowDuty),d:deg(s.deficit)}):T('x_short',{r:s.name,p:pct(s.duty),d:deg(s.deficit)});o.action=T('a_hold');o.extra=T('short_x');}
  else if(R.kind==='nodata'){o.text=T('x_nodata',{h:rocStPl(lang,'hour',Math.round(R.allowedH))});}
  else if(R.kind==='raise'){const s=R.rooms.find(function(r){return r.entity===R.raise;})||b;o.text=low(s)&&s.duty<C.raise-1e-9?T('x_raise_low',{r:s.name,h:hrs(s),p:pct(s.lowDuty),d:deg(s.deficit)}):T('x_raise',{r:s.name,p:pct(s.duty),d:deg(s.deficit)});o.action=T('a_raise',{s:deg(C.stepR),ft:ft(C.stepR)});o.extra=T('others');}
  else if(R.kind==='lower'){o.text=T('x_lower',{r:b.name,p:pct(b.duty)});o.action=T('a_lower',{s:deg(C.stepL),ft:ft(-C.stepL)});}
  else if(R.kind==='edge'&&R.tight&&!(b.duty>C.ideal)){const s=R.rooms.find(function(r){return r.entity===R.tight;});o.text=T('x_edge_low',{r:s.name,h:hrs(s),p:pct(s.lowDuty)});o.action=T('a_hold');}
  else{o.text=T('x_'+R.kind,{r:b.name,p:pct(b.duty)});o.action=T('a_hold');}
  return o;
}
// local "YYYY-MM-DD HH:MM:SS" for calendar.create_event
function rocStLocal(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
function rocStEvent(type,data,summary,t,end){
  t=t||Date.now();
  return{summary:summary,description:ROC_ST_PFX+JSON.stringify(Object.assign({v:1,type:type},data||{})),start_date_time:rocStLocal(t),end_date_time:rocStLocal(end>t?end:t+60000)}; // an experiment spans its days
}
// the flow temperature now: a number from the helper / the smart heater's sensor
function rocStFlow(hass,C){
  const st=C.flow&&hass&&hass.states?hass.states[C.flow]:null;
  return{entity:C.flow,v:st?rocHcNum(st.state):NaN,writable:/^(input_number|number)\./.test(C.flow||'')&&!!st};
}
// The journal's events of a time range (one call) → parsed, oldest first
function rocStJournal(hass,J,from,to){
  if(!J||!hass||!hass.states||!hass.states[J]||typeof hass.callWS!=='function')return Promise.resolve([]);
  return hass.callWS({type:'call_service',domain:'calendar',service:'get_events',target:{entity_id:J},
    service_data:{start_date_time:rocStLocal(from),end_date_time:rocStLocal(to)},return_response:true}).then(function(r){
    const x=r&&r.response&&r.response[J];
    return(x&&Array.isArray(x.events)?x.events:[]).map(rocStParse).filter(Boolean).sort(function(a,b){return a.t-b.t;});
  });
}
// 8.0.0-beta.3: changes of the flow helper / a flowmeter made OUTSIDE the card (pure) — a value that
// differs from the one before it, with no journal entry of that value within 10 minutes.
// series: [{type:'heater'|'manifold', room, rows:[[t, v]]}]
function rocStExternal(series,journal){
  const out=[];
  (series||[]).forEach(function(s){
    for(let i=1;i<s.rows.length;i++){
      const v=s.rows[i][1],p=s.rows[i-1][1],t=s.rows[i][0];
      if(!isFinite(v)||!isFinite(p)||Math.abs(v-p)<1e-9)continue;
      const key=s.type==='heater'?'flow':'flow_lmin';
      const hit=(journal||[]).some(function(j){return j.type===s.type&&(s.type==='heater'||j.room===s.room)&&Math.abs(rocHcNum(j[key])-v)<1e-9&&Math.abs(j.t-t)<=600000;});
      if(!hit)out.push(s.type==='heater'?{type:'heater',flow:v,t:t,auto:true}:{type:'manifold',room:s.room,flow_lmin:v,t:t,auto:true});
    }
  });
  return out;
}
// the human line of a journal entry (its summary in HA's Calendar), in the writer's language
function rocStSummary(lang,C,e){
  const T=function(k,v){return rocStT(lang,k,v);},n=function(v){return rocHcFmt(lang,v,Math.abs(v%1)>1e-9?1:0);};
  const r=C&&e.room?C.rooms.find(function(x){return x.entity===e.room;}):null;
  const deg=function(v){return rocHcFmt(lang,rocHcNum(v),1)+' °C';},dl=function(d){return rocAnDayLbl(lang,d);};
  let s=e.type==='heater'?T('j_heater',{v:n(e.flow)}):(e.type==='manifold'?T('j_manifold',{r:r?r.name:String(e.room||''),v:rocHcFmt(lang,rocHcNum(e.flow_lmin),1)}):
    (e.type==='point'?rocAnT(lang,'j_point',{o:deg(e.out),f:n(rocHcNum(e.flow))}):(e.type==='exclude'?rocAnT(lang,'j_excl',{d:dl(e.day)}): // 8.0.0-beta.4
    (e.type==='experiment'?rocExSummary(lang,e): // 8.0.0-beta.5
    (e.type==='room'?(r?r.name:String(e.room||''))+': '+(e.on!=null?T(e.on?'j_room_on':'j_room_off'):rocHcFmt(lang,rocHcNum(e.from),1)+' → '+rocHcFmt(lang,rocHcNum(e.to),1)+' °C')+(e.by==='system'?T('j_room_sys'):''): // 8.0.0-beta.7
    (e.day?rocAnT(lang,'j_noted',{d:dl(e.day),x:String(e.text||'')}):T('j_note',{x:String(e.text||'')})))))));
  if(e.auto&&(e.type==='heater'||e.type==='manifold'))s+=T('j_auto');
  return s;
}
// Reads the history and the journal (two calls) and computes the verdict → {C, R, journal, auto}.
// write: admins write changes made outside the card into the journal (the next read finds them).
function rocStFetch(hass,cAll,write){
  const C=rocStCfg(hass,cAll);if(!C)return Promise.resolve(null);
  if(!hass||typeof hass.callWS!=='function')return Promise.reject(new Error('callWS'));
  const now=Date.now(),day=86400000,start=new Date(now-(C.settle+0.5)*day);
  const S=hass.states||{};
  const rooms=rocStRoomsNow(hass,C);
  const hist=rocStHist(hass,C,rooms,start.getTime(),now);
  return Promise.all([hist,rocStJournal(hass,C.journal,now-365*day,now+day),rocAnForecast(hass,C.forecast)]).then(function(res){
    const H=res[0]||{};
    const ser=[];
    if(C.flow)ser.push({type:'heater',rows:rocStRows(H[C.flow],true)});
    C.rooms.forEach(function(r){if(r.flowmeter)ser.push({type:'manifold',room:r.entity,rows:rocStRows(H[r.flowmeter],true)});});
    const ext=rocStExternal(ser,res[1]);
    if(ext.length&&write&&C.journal&&S[C.journal]&&hass.user&&hass.user.is_admin){
      const lang=rocHcLang(hass);
      ext.forEach(function(e){
        const d=e.type==='heater'?{flow:e.flow,auto:true}:{room:e.room,flow_lmin:e.flow_lmin,auto:true};
        Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(e.type,d,rocStSummary(lang,C,e),e.t)))).catch(function(){});
      });
    }
    const J=res[1].concat(ext).sort(function(a,b){return a.t-b.t;});
    const sr=rocStSeries(C,rooms,H,now);
    const R=rocStCompute({now:now,cfg:C,rooms:sr.rooms,blocked:sr.blocked,outdoor:sr.outdoor,outages:sr.outages,journal:J,flow:rocStFlow(hass,C)});
    // 8.0.0-beta.5: an experiment running is no clean setting — no curve point from it
    const exRun=rocExActive(rocExList(J),now,J);
    // 8.0.0-beta.4: a setting that held every room is a point of the heating curve (admins write it once)
    const pt=exRun?null:rocAnPointDue(R,C,J,R.flow&&R.flow.v);let pts=[];
    if(pt&&write&&C.journal&&S[C.journal]&&hass.user&&hass.user.is_admin){
      const d={out:pt.out,flow:pt.flow,auto:true};pts=[Object.assign({type:'point',t:now},d)];
      Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('point',d,rocStSummary(rocHcLang(hass),C,Object.assign({type:'point'},d)),now)))).catch(function(){});
    }
    const J2=J.concat(pts),curve=rocAnCurve(J2);
    if(write)rocExFinish(hass,C,J2,now); // 8.0.0-beta.5: an experiment whose time is up gets its result
    return{C:C,R:R,journal:J2,auto:ext,noJournal:!!C.journal&&!S[C.journal],curve:curve,fc:res[2],point:pts[0]||null,ex:exRun};
  });
}
// the strategy's rooms with their VTherm sensors, as they are now
function rocStRoomsNow(hass,C){
  const S=hass.states||{};
  return C.rooms.map(function(r){
    const st=S[r.entity],a=(st&&st.attributes)||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
    return Object.assign({},r,{power:rocStSib(hass,r.entity,/^sensor\..*_power_percent$/),emaId:rocStSib(hass,r.entity,/^sensor\..*_ema_temperature$/),sfId:rocStSib(hass,r.entity,/^binary_sensor\..*_safety_state$/),
      target:rocHcNum(a.temperature),cur:rocHcNum(a.current_temperature),off:!!st&&st.state==='off'&&!/central/.test(String(ss.hvac_off_reason||ss.hvac_mode_reason||'')),ext:rocHcNum(ss.ext_current_temperature)});
  });
}
// the history the strategy reads, over [from, to] (one call)
function rocStHist(hass,C,rooms,from,to){
  const ids=[];const add=function(e){if(e&&ids.indexOf(e)<0)ids.push(e);};
  rooms.forEach(function(r){add(r.power);add(r.emaId);add(r.sfId);add(r.flowmeter);});
  if(C.blocked)add(C.blocked.entity);if(C.held)add(C.held.entity);add(C.outdoor);add(C.flow);add(C.boiler);add(C.relay);
  // 8.3.0: the heater's phases as five-minute statistics (their raw history is many times bigger)
  const ph=C.boiler&&C.phases.length?Promise.resolve(hass.callWS({type:'recorder/statistics_during_period',start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString(),statistic_ids:C.phases,period:'5minute',types:['max']})).catch(function(){return{};}):Promise.resolve({});
  const hi=ids.length?hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString(),entity_ids:ids,minimal_response:true,no_attributes:true,significant_changes_only:false}):Promise.resolve({});
  return Promise.all([hi,ph]).then(function(r){
    const H=r[0]||{},idle=rocHgIdleSpans(r[1],C.phases);
    // 8.26.0: no current in a tariff that cuts the heater off is no outage
    return Object.assign({},H,{'#idle':C.held?rocHdMinus(idle,rocHdSpans(rocStRows(H[C.held.entity],false),from,to,function(s){return s===C.held.state;})):idle});
  });
}
// the history → the series rocStCompute / rocStWindow take
function rocStSeries(C,rooms,H,now){
  const rs=rooms.map(function(r){return Object.assign({},r,{power:rocStRows(H[r.power],true),ema:rocStRows(H[r.emaId],true),safety:rocStRows(H[r.sfId],false)});});
  let out=C.outdoor?rocStRows(H[C.outdoor],true):[];
  if(!out.length){const e=rooms.find(function(r){return isFinite(r.ext);});if(e)out=[[now-1,e.ext]];} // VTherm's own outdoor value, now only
  const bo=C.boiler?rocStRows(H[C.boiler],false):[],re=C.relay?rocStRows(H[C.relay],false):[];
  const t0=bo.length?bo[0][0]:now;
  return{rooms:rs,blocked:rocStBlocked(C,H),outdoor:out,outages:rocHgOutages(bo,re,H['#idle'],t0,now)};
}
// the verdict in a few words, for the house panel's button
function rocStShort(lang,R,C){
  const d=function(v){return rocHcFmt(lang,v,Math.abs(v%1)>1e-9?1:0)+' °C';};
  if(R.kind==='raise')return rocStT(lang,'s_raise',{s:d(C.stepR)});
  if(R.kind==='lower')return rocStT(lang,'s_lower',{s:d(C.stepL)});
  return R.kind==='nodata'?'':rocStT(lang,'s_'+R.kind);
}
function rocStLoad(card){
  const A=card._ad;if(!A)return;
  const hass=card._hass;
  if(!rocStCfg(hass,card._config)){A.st={none:true};rocAdUpdate(card);return;}
  const now=Date.now();A.st={loading:true,at:now};rocAdUpdate(card);
  rocStAutoCheck(card); // 8.0.0-beta.7
  rocStFetch(hass,card._config,true).then(function(r){
    if(card._ad!==A)return;
    if(!r){A.st={none:true};}
    else{A.st={data:r.R,journal:r.journal,at:now,noJournal:r.noJournal,curve:r.curve,fc:r.fc,C:r.C};card._stSum={at:now,kind:r.R.kind,short:rocStShort(A.lang,r.R,r.C)};}
    A.sig='';rocAdUpdate(card);
  }).catch(function(e){if(card._ad!==A)return;A.st={err:String((e&&(e.message||e.code))||e),at:now};A.sig='';rocAdUpdate(card);});
}
// the house panel's Strategy button shows the verdict (admins; read at most every 30 min)
function rocStBadge(card){
  const hass=card&&card._hass;
  if(!hass||!rocAdAllowed(hass,card._config)||!rocStCfg(hass,card._config))return;
  if((card._stSum&&Date.now()-card._stSum.at<1800000)||card._stBusy)return;
  card._stBusy=true;
  rocStFetch(hass,card._config,true).then(function(r){
    card._stBusy=false;
    if(r)card._stSum={at:Date.now(),kind:r.R.kind,short:rocStShort(rocHcLang(card._hass),r.R,r.C)};
    if(card._hp)rocHpUpdate(card);
  },function(){card._stBusy=false;});
}
// An entry from the sheet: the helper's new value (heater, a loop's flowmeter) + one journal event,
// then a fresh verdict. type: heater {flow} · manifold {room, flow_lmin} · note {text}
function rocStWrite(card,type,d){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C)return;
  const lang=A.lang,calls=[];
  const setNum=function(ent,v){const dom=String(ent||'').split('.')[0];if(/^(input_number|number)$/.test(dom)&&hass.states[ent])calls.push(hass.callService(dom,'set_value',{entity_id:ent,value:v}));};
  if(type==='heater'){if(!isFinite(d.flow))return;setNum(C.flow,d.flow);}
  else if(type==='manifold'){if(!d.room||!isFinite(d.flow_lmin))return;const r=C.rooms.find(function(x){return x.entity===d.room;});if(r&&r.flowmeter)setNum(r.flowmeter,d.flow_lmin);}
  else if(type==='note'){if(!String(d.text||'').trim())return;d={text:String(d.text).trim()};}
  else return;
  if(C.journal&&hass.states[C.journal])calls.push(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(type,d,rocStSummary(lang,C,Object.assign({type:type},d))))));
  A.stEdit=false;A.stVal=null;A.stNote=null;card._stSum=null;A.st={loading:true,at:Date.now()};rocAdUpdate(card);
  Promise.all(calls).then(function(){setTimeout(function(){if(card._ad===A)rocStLoad(card);},800);},function(e){if(card._ad!==A)return;A.st={err:String((e&&e.message)||e),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
function rocStSave(card,v){rocStWrite(card,'heater',{flow:v});}
// ---- 8.0.0-beta.7: room changes into the journal, by a Home Assistant automation ----------------------------
// The card makes one automation (id ROC_ST_AUTO_ID, by the config API — admins) that writes a `room` entry
// {room, from, to} or {room, on} with by: user | system for every change of the rooms' requested_state:
// VTherm's requested target / mode, which a central-mode pause, the window and the safety mode leave alone.
// Left out: a restart (is_ready false, attributes missing) and the time-limited target (preset boost — the
// card's "for 2 h / until the evening"). The card rewrites the automation when its rooms or journal change
// (the signature `roc:<hash>` at the end of its description).
const ROC_ST_AUTO_ID='roc_heating_journal_rooms';
const ROC_ST_AUTO_E="{%- set f = trigger.from_state -%}{%- set t = trigger.to_state -%}"
  +"{%- set fr = (f.attributes.requested_state if f is not none else none) or {} -%}{%- set rq = t.attributes.requested_state or {} -%}"
  +"{%- set ok = f is not none and f.attributes.get('is_ready') == true and t.attributes.get('is_ready') == true and fr.get('preset') != 'boost' and rq.get('preset') != 'boost' and fr.get('hvac_mode') and rq.get('hvac_mode') -%}"
  +"{%- set by = 'user' if t.context.user_id else 'system' -%}"
  +"{%- if not ok -%}{{ none }}"
  +"{%- elif (fr.get('hvac_mode') == 'off') != (rq.get('hvac_mode') == 'off') -%}{{ {'type':'room','room':trigger.entity_id,'on':rq.get('hvac_mode') != 'off','by':by} }}"
  +"{%- elif rq.get('target_temperature') is number and fr.get('target_temperature') is number and (rq.get('target_temperature') - fr.get('target_temperature'))|abs > 0.01 -%}"
  +"{{ {'type':'room','room':trigger.entity_id,'from':fr.get('target_temperature'),'to':rq.get('target_temperature'),'by':by} }}"
  +"{%- else -%}{{ none }}{%- endif -%}";
const ROC_ST_AUTO_S="{%- set n = names.get(e.room, e.room) -%}{%- set d = '%.1f' -%}"
  +"{{ n }}: {% if e.on is defined %}{{ l_on if e.on else l_off }}{% else %}{{ (d|format(e['from'])).replace('.', dec) }} → {{ (d|format(e['to'])).replace('.', dec) }} °C{% endif %}{{ l_sys if e.by == 'system' else '' }}";
function rocStHash(x){let h=5381;const s=JSON.stringify(x);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36);}
// the automation's config (pure)
function rocStAutoCfg(C,lang){
  const T=function(k){return rocStT(lang,k);},names={};C.rooms.forEach(function(r){names[r.entity]=r.name;});
  const dec=rocHcFmt(lang,1.5,1).indexOf(',')>=0?',':'.';
  const ids=C.rooms.map(function(r){return r.entity;}),sig=rocStHash({v:1,j:C.journal,ids:ids,names:names,lang:lang});
  return{id:ROC_ST_AUTO_ID,alias:T('au_alias'),description:T('au_desc')+' roc:'+sig,mode:'queued',max:25,
    variables:{names:names,l_on:T('j_room_on'),l_off:T('j_room_off'),l_sys:T('j_room_sys'),dec:dec},
    triggers:[{trigger:'state',entity_id:ids,attribute:'requested_state'}],conditions:[],
    actions:[{variables:{e:ROC_ST_AUTO_E}},{condition:'template',value_template:'{{ e is mapping }}'},
      {action:'calendar.create_event',target:{entity_id:C.journal},data:{summary:ROC_ST_AUTO_S,description:ROC_ST_PFX+"{{ dict(e, v=1) | to_json }}",
        start_date_time:"{{ now().strftime('%Y-%m-%d %H:%M:%S') }}",end_date_time:"{{ (now() + timedelta(minutes=1)).strftime('%Y-%m-%d %H:%M:%S') }}"}}]};
}
// the automation's entity, by its id (state attributes carry it)
function rocStAutoEnt(hass){
  const S=(hass&&hass.states)||{};
  return Object.keys(S).find(function(id){return id.indexOf('automation.')===0&&S[id].attributes&&S[id].attributes.id===ROC_ST_AUTO_ID;})||'';
}
// none / ok / stale / off — reads the stored config (admins) to compare its signature
function rocStAutoCheck(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!C.journal)return;
  const ent=rocStAutoEnt(hass);
  if(!ent){A.stAuto={state:'none'};return;}
  if(typeof hass.callApi!=='function'){A.stAuto={state:hass.states[ent].state==='off'?'off':'ok'};return;}
  const want=rocStAutoCfg(C,A.lang).description;
  Promise.resolve(hass.callApi('GET','config/automation/config/'+ROC_ST_AUTO_ID)).then(function(cfg){
    if(card._ad!==A)return;
    const sig=function(d){const m=/roc:(\w+)\s*$/.exec(String(d||''));return m?m[1]:'';};
    A.stAuto={state:sig(cfg&&cfg.description)!==sig(want)?'stale':(card._hass.states[ent]&&card._hass.states[ent].state==='off'?'off':'ok')};A.sig='';rocAdUpdate(card);
  },function(){if(card._ad!==A)return;A.stAuto={state:'ok'};A.sig='';rocAdUpdate(card);});
}
// set up / update (admins): HA saves it and reloads the automations
function rocStAutoSave(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!C.journal||typeof hass.callApi!=='function')return;
  A.stAuto={state:'busy'};A.sig='';rocAdUpdate(card);
  Promise.resolve(hass.callApi('POST','config/automation/config/'+ROC_ST_AUTO_ID,rocStAutoCfg(C,A.lang))).then(function(){
    if(card._ad!==A)return;A.stAuto={state:'ok'};A.sig='';rocAdUpdate(card);
  },function(e){if(card._ad!==A)return;A.stAuto={state:'err',e:String((e&&(e.body&&e.body.message||e.message))||e)};A.sig='';rocAdUpdate(card);});
}
function rocStAutoHtml(card,C){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));},a=A.stAuto||{state:'none'};
  if(!C.journal||!card._hass.states[C.journal])return'';
  const msg=a.state==='busy'?T('au_busy'):(a.state==='err'?T('au_err',{e:a.e||''}):T('au_'+a.state));
  const btn=a.state==='none'||a.state==='err'?T('au_make'):(a.state==='stale'?T('au_upd'):'');
  return'<div class="hm-card st-au"><h4>'+T('au_h')+'</h4><p class="'+(a.state==='ok'?'ok':(a.state==='busy'?'':'warn'))+'">'+msg+'</p>'
    +(btn?'<button class="st-chg" data-hm="st-auto">'+btn+'</button>':'')+'<div class="st-sub">'+T('au_x')+'</div></div>';
}
// the open form of the sheet → rocStWrite
function rocStSubmit(card){
  const A=card._ad;if(!A||!A.stEdit)return;
  const q=function(s){return A.el.querySelector(s);},num=function(el){return el?parseFloat(String(el.value).replace(',','.')):NaN;};
  if(A.stEdit==='heater')rocStWrite(card,'heater',{flow:num(q('[data-st-in]'))});
  else if(A.stEdit==='manifold'){const sel=q('[data-st-room]');rocStWrite(card,'manifold',{room:sel?sel.value:'',flow_lmin:num(q('[data-st-in]'))});}
  else if(A.stEdit==='note'){const i=q('[data-st-note]');rocStWrite(card,'note',{text:i?i.value:''});}
}
// the flow box's buttons, or the open form: heater (°C) · manifold (a loop's flowmeter, l/min) · note
function rocStForm(card,C,fl){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));},E=A.stEdit;
  const sv='<button data-hm="st-save">'+T('save')+'</button><button data-hm="st-cancel">'+T('cancel')+'</button>';
  if(E==='heater')return'<div class="st-ed"><input type="number" step="0.5" min="10" max="90" inputmode="decimal" data-st-in value="'+rocHcEsc(A.stVal!=null?A.stVal:(isFinite(fl.v)?fl.v:''))+'" aria-label="'+T('c_flow')+'">'+sv+'</div>';
  if(E==='manifold'){
    const rs=C.rooms.filter(function(r){return r.role!=='excluded';}),S=(card._hass&&card._hass.states)||{};
    const cur=A.stRoom||(rs[0]&&rs[0].entity)||'',cr=rs.find(function(r){return r.entity===cur;}),cv=cr&&cr.flowmeter&&S[cr.flowmeter]?rocHcNum(S[cr.flowmeter].state):NaN;
    return'<div class="st-ed"><select data-st-room aria-label="'+T('loop')+'">'+rs.map(function(r){const v=r.flowmeter&&S[r.flowmeter]?rocHcNum(S[r.flowmeter].state):NaN;
        return'<option value="'+rocHcEsc(r.entity)+'"'+(r.entity===cur?' selected':'')+'>'+rocHcEsc(r.name)+(isFinite(v)?' · '+rocHcEsc(rocHcFmt(lang,v,1))+' l/min':'')+'</option>';}).join('')+'</select>'
      +'<input type="number" step="0.1" min="0" max="20" inputmode="decimal" data-st-in value="'+rocHcEsc(A.stVal!=null?A.stVal:(isFinite(cv)?cv:''))+'" aria-label="'+T('lmin')+'"><small>l/min</small>'+sv+'</div>';
  }
  if(E==='note')return'<div class="st-ed"><input type="text" data-st-note maxlength="200" value="'+rocHcEsc(A.stNote||'')+'" placeholder="'+T('note_ph')+'" aria-label="'+T('note')+'">'+sv+'</div>';
  return(fl.writable?'<button class="st-chg" data-hm="st-edit" data-v="heater">'+T('changed')+'</button>':(fl.entity?'<small>'+T('flow_from',{e:rocHcEsc(fl.entity)})+'</small>':''))
    +'<button class="st-chg" data-hm="st-edit" data-v="manifold">'+T('manifold')+'</button><button class="st-chg" data-hm="st-edit" data-v="note">'+T('note')+'</button>';
}
function rocStHtml(card){
  const A=card._ad,lang=A.lang,hass=card._hass,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));};
  const C=rocStCfg(hass,card._config);
  if(!C)return'<div class="hm-msg">'+T('setup')+'</div>';
  const st=A.st||{};
  if(st.err)return'<div class="hm-msg">'+T('err',{e:st.err})+'</div><button class="hl-back" data-hm="st-reload">'+T('reload')+'</button>';
  if(!st.data)return'<div class="hm-msg">'+T('loading')+'</div>';
  const R=st.data,x=rocStText(lang,R,C),fl=rocStFlow(hass,C);
  const pct=function(d){return isFinite(d)?Math.round(d*100)+' %':'—';};
  let h='<div class="st-v '+x.cls+'"><div class="st-vt"><b>'+rocHcEsc(x.title)+'</b><p>'+rocHcEsc(x.text)+'</p>'+(x.action?'<p class="st-a">'+rocHcEsc(x.action)+'</p>':'')+(x.extra?'<p class="st-x">'+rocHcEsc(x.extra)+'</p>':'')+'</div>'
    +'<div class="st-fl"><span>'+T('c_flow')+'</span><b>'+(isFinite(fl.v)?rocHcEsc(rocHcFmt(lang,fl.v,fl.v%1?1:0))+' °C':T('flow_unknown'))+'</b>'
    +rocStForm(card,C,fl)+'</div></div>';
  if(st.noJournal)h+='<div class="hm-msg">'+T('no_journal',{e:C.journal})+'</div>';
  const exb=rocExBanner(lang,st.journal,R.now);if(exb)h+='<div class="hm-msg ex-b">'+rocHcEsc(exb)+'</div>'; // 8.0.0-beta.5
  if(R.outages&&R.outages.length)h+='<div class="hm-msg st-lost">'+rocHcEsc(rocHgT(lang,'s_out',{l:rocHgSpanText(lang,R.outages)}))+'</div>'; // 8.3.0
  // 8.0.0-beta.4: the frost outlook (74-heat-analysis.js)
  if(C.forecast){const o=st.curve?rocAnOutlook(lang,st.fc,C,R,st.curve,R.now):null;
    h+='<div class="hm-card st-out'+(o?' '+o.cls:'')+'"><h4>'+rocHcEsc(rocAnT(lang,'out_h'))+'</h4><p>'+rocHcEsc(o?o.text:rocAnT(lang,'o_none'))+'</p>'+(o&&o.act?'<p><b>'+rocHcEsc(o.act)+'</b></p>':'')+'</div>';}
  const wl=R.kind==='settle'?T('w_since',{d:new Date(R.ws).toLocaleDateString(lang,{day:'numeric',month:'numeric'})}):T('w_last',{n:rocHcEsc(rocStPl(lang,'day',Math.round((R.now-R.ws)/86400000*2)/2))});
  h+='<div class="hm-cards"><div class="hm-card st-rooms"><h4>'+T('c_rooms')+'</h4><div class="st-sub">'+T('c_rooms_x',{w:wl})+'</div>'
    +R.rooms.map(function(r){
      const isB=r.entity===R.bott,ev=r.role==='evaluated'&&!r.off;
      const cls=!ev?'mute':(r.duty>=C.raise-1e-9&&!r.holding?'alert':(r.duty<C.lower?'low':(r.duty>C.ideal?'warn':'ok')));
      const tag=r.off?T('off'):(r.role!=='evaluated'?T('role_'+r.role):(isB?T('bott'):''));
      const w=isFinite(r.duty)?Math.round(Math.max(0,Math.min(1,r.duty))*100):0;
      return'<div class="st-r"><div class="st-rh"><span>'+rocHcEsc(r.name)+(tag?' <em>'+tag+'</em>':'')+'</span><b class="'+cls+'">'+pct(r.duty)+'</b></div>'
        +'<div class="st-bar"><i class="'+cls+'" style="width:'+w+'%"></i><u style="left:'+C.lowerP+'%"></u><u style="left:'+C.idealP+'%"></u></div>'
        +'<div class="st-sub">'+T('temp_v',{c:rocHcFmt(lang,r.cur,1),t:rocHcFmt(lang,r.target,1)})+'</div></div>';
    }).join('')+'<div class="st-sub st-lg">'+T('legend',{l:C.lowerP,i:C.idealP,r:C.raiseP})+'</div></div>';
  h+='<div class="hm-card"><h4>'+T('c_out')+'</h4><div class="hm-row"><span>'+T('now')+'</span><b>'+(isFinite(R.out.now)?rocHcEsc(rocHcFmt(lang,R.out.now,1))+' °C':'—')+'</b></div>'
    +'<div class="hm-row"><span>'+T('mean')+' · '+wl+'</span><b>'+(isFinite(R.out.mean)?rocHcEsc(rocHcFmt(lang,R.out.mean,1))+' °C':'—')+'</b></div></div>';
  const L=R.last;
  h+='<div class="hm-card"><h4>'+T('c_last')+'</h4>'+(L?'<div class="hm-row"><span>'+rocHcEsc(new Date(L.t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}))+'</span><b>'+rocHcEsc(rocStSummary(lang,C,L))+'</b></div>'
      +(R.kind==='settle'?'<div class="hm-row"><span></span><b class="warn">'+T('settle_n',{d:Math.min(Math.ceil(C.settle),Math.floor((R.now-L.t)/86400000)+1),n:Math.ceil(C.settle)})+'</b></div>':''):'<div class="hm-row"><span>'+T('none_yet')+'</span></div>')+'</div>'+rocStAutoHtml(card,C)+'</div>';
  return h;
}
const ROC_ST_CSS='.st-v{display:flex;gap:16px;flex-wrap:wrap;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 16px;background:rgba(255,255,255,.03)}'
  +'.st-v.raise{border-color:rgba(255,179,92,.5);background:rgba(255,179,92,.07)}.st-v.short{border-color:rgba(255,179,92,.3)}.st-v.lower{border-color:rgba(127,212,139,.5);background:rgba(127,212,139,.07)}.st-v.edge{border-color:rgba(255,179,92,.3)}.st-v.settle{border-color:rgba(106,168,255,.4);background:rgba(106,168,255,.06)}'
  +'.st-vt{flex:1 1 300px;min-width:0}.st-vt b{display:block;font-size:20px;font-weight:700;margin-bottom:4px}.st-vt p{margin:4px 0;font-size:14px;line-height:1.5;color:var(--secondary-text-color,#c3c9d1)}.st-vt p.st-a{color:inherit;font-weight:600}.st-v.raise .st-a{color:#ffb35c}.st-v.lower .st-a{color:#8fd9a6}'
  +'.st-fl{flex:0 0 190px;display:flex;flex-direction:column;gap:6px;border-left:1px solid rgba(255,255,255,.1);padding-left:16px}.st-fl span{font-size:11px;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em}.st-fl b{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums}.st-fl small{font-size:12px;color:var(--secondary-text-color,#9aa3ad);word-break:break-all}'
  +'.st-chg,.st-ed button{min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}'
  +'.st-au .st-chg{width:auto;margin:4px 0 6px}.st-au p.ok{color:#8fd9a6}.st-au p.warn{color:#ffb877}' // 8.0.0-beta.7
  +'.st-fl .st-chg{width:100%}.st-ed small{align-self:center;font-size:12px}.st-ed select{width:100%;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:14px;padding:0 8px}.st-ed input[type=text]{width:100%}'
  +'.st-ed{display:flex;gap:6px;flex-wrap:wrap}.st-ed input{width:80px;min-height:40px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;padding:0 8px}.st-ed button[data-hm="st-save"]{background:#6aa8ff;border-color:#6aa8ff;color:#0b1220;font-weight:600}'
  +'.st-rooms{grid-column:1/-1}.st-sub{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.st-r{padding:8px 0;border-top:1px solid rgba(255,255,255,.06)}.st-rh{display:flex;justify-content:space-between;gap:10px;font-size:14px}.st-rh em{font-style:normal;font-size:11px;color:var(--secondary-text-color,#9aa3ad);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:0 6px;margin-left:4px}'
  +'.st-rh b{font-variant-numeric:tabular-nums}.st-rh b.alert{color:#ff7a6c}.st-rh b.warn{color:#ffb877}.st-rh b.ok{color:#8fd9a6}.st-rh b.low{color:#6aa8ff}.st-rh b.mute{color:var(--secondary-text-color,#9aa3ad)}'
  +'.st-bar{position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.08);margin:6px 0 4px}.st-bar i{display:block;height:8px;border-radius:4px;background:#8fd9a6}.st-bar i.alert{background:#ff7a6c}.st-bar i.warn{background:#ffb877}.st-bar i.low{background:#6aa8ff}.st-bar i.mute{background:rgba(255,255,255,.25)}'
  +'.st-bar u{position:absolute;top:-2px;width:2px;height:12px;background:rgba(0,0,0,.55)}.st-lg{padding-top:8px;border-top:1px solid rgba(255,255,255,.06)}';
