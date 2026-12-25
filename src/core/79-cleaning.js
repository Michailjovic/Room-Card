// ---- The panel for cleaning (8.13.0) --------------------------------------------------------------
// `sections[].cleaning` turns a section into a wide panel in place of the cleaning lens's one (69-lights-clean.js,
// whose helpers it uses): the rooms with when each was cleaned, what every vacuum will do or does on one time
// line, and the vacuums. "Details" of a vacuum has its buttons, its dock, its presets and its parts.
// With AnyVac everything goes through its planner (anyvac.plan / clean / edit_job); with plain vacuum entities the
// rooms are cleaned by their Home Assistant area. rocCvStatus, rocCvWhen, rocCvParts and the drawing are pure.
const ROC_CV_STR={
  en:{title:'Cleaning',idle:'The vacuums rest',h_dry:'{n} is vacuuming',h_wet:'{n} is mopping',h_any:'{n} is cleaning',h_n:'{n} vacuums are cleaning',h_err:'{n} needs help',
    longest:'Waiting longest: {r}, {t}.',done_at:'Done around {t}.',rooms:'Rooms',all_r:'Select all',none_r:'Clear the selection',vacs:'Vacuums',
    dry:'Vacuum',wet:'Mop',both:'Both',dry_l:'Vacuumed',wet_l:'Mopped',any_l:'Cleaned',today:'today',yest:'yesterday',days:'{n} days ago',never:'not known',ndays:'{n} days',n1:'a day',
    now_dry:'Being vacuumed',now_wet:'Being mopped',queued:'In the queue',
    s_clean:'Cleaning',s_dry:'Vacuuming',s_wet:'Mopping',s_ret:'On its way to the dock',s_gowash:'Going to wash the mop',s_wash:'Washing the mop',s_empty:'Emptying the bin',s_dryer:'Drying the mop',s_pause:'Paused',s_go:'On its way',s_ch:'Charging',s_full:'Charged',s_idle:'In the dock',s_stand:'Standing',s_err:'Error',s_na:'Not responding',
    pick:'Choose rooms and you will see which vacuum does what and how long it takes.',pick_p:'Choose the rooms to clean.',planning:'Working out the plan…',plan_err:'The plan failed: {e}',miss:'No vacuum can take: {r}.',est:'estimate',range:'{a} to {b}',
    left:'left',about:'done around {t}',busy:'Cleaning is running',go:'Start cleaning',add:'Add to the cleaning',stop:'Stop the cleaning',stop_q:'Stop the cleaning? The vacuums go back to their docks.',sent:'Sent…',then:'then {r}',done:'done',blocked:'held: {r}',waits:'waits',
    lg_dry:'vacuuming',lg_wet:'mopping',lg_left:'still to do',more:'Details',all_x:'All about the vacuum',map:'Map and zones',
    pause:'Pause',resume:'Resume',start:'Start',home:'Send to the dock',locate:'Find it',empty:'Empty the bin',empty_x:'Stop emptying',wash:'Wash the mop',wash_x:'Stop washing',dryb:'Dry the mop',dryb_x:'Stop drying',dock:'Dock',fix:'Problem solved',
    role:'What it does',r_dry:'Vacuums',r_wet:'Mops',r_both:'Both',r_auto:'Decides itself',preset:'Setting',bat:'Battery',health:'Battery health',last:'Last cleaned',lasts:'Last cleaning',lk_dry:'vacuumed',lk_wet:'mopped',parts:'Parts',
    p_main_brush:'Main brush',p_side_brush:'Side brush',p_filter:'Filter',p_sensor:'Sensors',hours:'{n} h left',over:'due',replaced:'Replaced',cleaned:'Cleaned',rep_q:'Start counting again for: {n}?',care_r:'Replace: {n}.',care_c:'Clean the sensors.',
    w_clean:'Fill up the clean water.',w_dirty:'Empty the dirty water.',no_area:'None of these vacuums can clean by area.',aria:'{n}: {r}',err:'It failed: {e}'},
  cs:{title:'Úklid',idle:'Vysavače stojí',h_dry:'{n} vysává',h_wet:'{n} vytírá',h_any:'{n} uklízí',h_n:'Uklízí {n} vysavače',h_err:'{n} potřebuje pomoc',
    longest:'Nejdéle čeká {r}, {t}.',done_at:'Hotovo kolem {t}.',rooms:'Místnosti',all_r:'Vybrat všechny',none_r:'Zrušit výběr',vacs:'Vysavače',
    dry:'Vysát',wet:'Vytřít',both:'Obojí',dry_l:'Vysáto',wet_l:'Vytřeno',any_l:'Uklizeno',today:'dnes',yest:'včera',days:'před {n} dny',never:'není známo',ndays:'{n} dní',n1:'1 den',
    now_dry:'Právě se vysává',now_wet:'Právě se vytírá',queued:'Je ve frontě',
    s_clean:'Uklízí',s_dry:'Vysává',s_wet:'Vytírá',s_ret:'Vrací se do doku',s_gowash:'Jede vyprat mop',s_wash:'Pere mop',s_empty:'Vysypává koš',s_dryer:'Suší mop',s_pause:'Pozastaveno',s_go:'Jede na místo',s_ch:'Nabíjí se',s_full:'Nabito',s_idle:'V doku',s_stand:'Stojí',s_err:'Chyba',s_na:'Nehlásí se',
    pick:'Vyber místnosti a ukáže se, který vysavač co udělá a jak dlouho to potrvá.',pick_p:'Vyber místnosti k úklidu.',planning:'Počítám plán…',plan_err:'Plán se nepodařil: {e}',miss:'Žádný vysavač nevezme: {r}.',est:'odhad',range:'{a} až {b}',
    left:'zbývá',about:'hotovo kolem {t}',busy:'Uklízí se',go:'Spustit úklid',add:'Přidat do úklidu',stop:'Ukončit úklid',stop_q:'Ukončit úklid? Vysavače se vrátí do doků.',sent:'Posláno…',then:'pak {r}',done:'hotovo',blocked:'stojí: {r}',waits:'čeká',
    lg_dry:'vysávání',lg_wet:'vytírání',lg_left:'zbývá',more:'Podrobnosti',all_x:'Všechno o vysavači',map:'Mapa a zóny',
    pause:'Pozastavit',resume:'Pokračovat',start:'Spustit',home:'Poslat do doku',locate:'Najít',empty:'Vysypat koš',empty_x:'Zastavit vysypávání',wash:'Vyprat mop',wash_x:'Zastavit praní',dryb:'Vysušit mop',dryb_x:'Zastavit sušení',dock:'Dok',fix:'Vyřešeno',
    role:'Co dělá',r_dry:'Vysává',r_wet:'Vytírá',r_both:'Obojí',r_auto:'Podle sebe',preset:'Nastavení',bat:'Baterie',health:'Kondice baterie',last:'Naposledy uklízel',lasts:'Poslední úklid',lk_dry:'vysávání',lk_wet:'vytírání',parts:'Díly',
    p_main_brush:'Hlavní kartáč',p_side_brush:'Boční kartáč',p_filter:'Filtr',p_sensor:'Senzory',hours:'zbývá {n} h',over:'je čas',replaced:'Vyměněno',cleaned:'Vyčištěno',rep_q:'Začít počítat znovu: {n}?',care_r:'Vyměnit: {n}.',care_c:'Vyčistit senzory.',
    w_clean:'Dolij čistou vodu.',w_dirty:'Vylij špinavou vodu.',no_area:'Žádný z vysavačů neumí úklid po oblastech.',aria:'{n}: {r}',err:'Nepodařilo se: {e}'},
};
function rocCvT(lang,k,v){const t=ROC_CV_STR[lang]||ROC_CV_STR.en;let s=t[k]!=null?t[k]:ROC_CV_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
function rocCvSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.cleaning&&typeof s.cleaning==='object'&&(id?s.id===id:true);})||null;}
// what a vacuum does, from its state words (Roborock's status, or a vacuum entity's state) (pure)
function rocCvStatus(raw,kind){
  const s=String(raw||'').toLowerCase();
  if(!s||s==='unavailable'||s==='unknown')return'na';
  if(/error|problem|offline|disconnected/.test(s))return'err';
  if(/going_to_wash/.test(s))return'gowash';if(/wash/.test(s))return'wash';if(/empty/.test(s))return'empty';if(/drying/.test(s))return'dryer';
  if(/charging_complete|fully/.test(s))return'full';if(/charging/.test(s))return'ch';
  if(/return|docking/.test(s))return'ret';if(/paus/.test(s))return'pause';if(/target/.test(s))return'go';
  if(/clean|mopping|sweep|mapping/.test(s))return kind==='dry'||kind==='wet'?kind:'clean';
  if(/docked/.test(s))return'idle';
  return'stand';
}
const ROC_CV_BUSY=['dry','wet','clean','gowash'];
// how long ago, by calendar days (pure)
function rocCvDays(iso,now){const t=Date.parse(iso||'');if(!isFinite(t))return NaN;const d=function(x){const q=new Date(x);q.setHours(12,0,0,0);return q.getTime();};return Math.max(0,Math.round((d(now)-d(t))/86400000));}
function rocCvWhen(lang,iso,now){const n=rocCvDays(iso,now);return!isFinite(n)?rocCvT(lang,'never'):n===0?rocCvT(lang,'today'):n===1?rocCvT(lang,'yest'):rocCvT(lang,'days',{n:n});}
// the entities of a vacuum's device whose id ends in one of these words: {main_brush_time_left: 'sensor.…'}
const ROC_CV_TAILS=['main_brush_time_left','side_brush_time_left','filter_time_left','sensor_time_left','reset_main_brush_consumable','reset_side_brush_consumable','reset_air_filter_consumable','reset_sensor_consumable','vacuum_error','dock_error'],ROC_CV_DEV=new WeakMap();
function rocCvDev(hass,vac){
  const E=hass&&hass.entities;if(!E||!vac||!E[vac]||!E[vac].device_id)return{};
  let m=ROC_CV_DEV.get(E);if(!m){m={};ROC_CV_DEV.set(E,m);}
  if(!m[vac]){const o=m[vac]={},dev=E[vac].device_id;for(const id in E)if(E[id]&&E[id].device_id===dev){const t=ROC_CV_TAILS.find(function(x){return id.slice(-x.length-1)==='_'+x;});if(t)o[t]=id;}}
  return m[vac];
}
function rocCvHours(st){const n=rocHcNum(st&&st.state),u=String(st&&st.attributes&&st.attributes.unit_of_measurement||'s').toLowerCase();return u==='h'?n:u==='min'||u==='m'?n/60:u==='d'?n*24:n/3600;}
// the parts that wear: the ones listed, else those of the device (their lives as the Roborock app counts them) (pure)
const ROC_CV_LIFE={main_brush:300,side_brush:200,filter:150,sensor:30};
function rocCvParts(lang,cfg,dev,S){
  const l=Array.isArray(cfg)?cfg.filter(function(p){return p&&p.entity;}).map(function(p){return{id:'',name:String(p.name||(S[p.entity]&&S[p.entity].attributes.friendly_name)||p.entity),e:p.entity,life:rocHcNum(p.life),reset:p.reset||''};})
    :Object.keys(ROC_CV_LIFE).filter(function(k){return dev[k+'_time_left'];}).map(function(k){return{id:k,name:rocCvT(lang,'p_'+k),e:dev[k+'_time_left'],life:ROC_CV_LIFE[k],reset:dev['reset_'+(k==='filter'?'air_filter':k)+'_consumable']||''};});
  return l.map(function(p){const h=rocCvHours(S[p.e]);p.h=h;p.pct=isFinite(h)&&p.life>0?Math.max(0,Math.min(100,Math.round(h/p.life*100))):NaN;p.low=isFinite(p.pct)?p.pct<=5:h<=0;return p;}).filter(function(p){return isFinite(p.h);});
}
// everything the panel shows, from the states
function rocCvData(card,sec,now){
  const hass=card._hass,S=hass.states,lang=rocHcLang(hass),cAll=card._config,def=rocFpCfgAny(cAll,card._roomIdx)||{};
  const c=sec.cleaning,own=Array.isArray(c.vacuums)?c.vacuums.map(function(x){return typeof x==='string'?{entity:x}:x;}).filter(function(x){return x&&x.entity;}):[];
  const ids=rocAvSensors(card,def),kind=rocCleanKind(card,def)||(own.some(function(x){return x.entity.indexOf('sensor.')===0;})?'anyvac':own.length?'plain':'');
  own.forEach(function(x){if(x.entity.indexOf('sensor.')===0&&ids.indexOf(x.entity)<0)ids.push(x.entity);});
  const job=kind==='anyvac'?rocAvJob(S,ids):null,qs=job&&job.queues&&typeof job.queues==='object'?job.queues:{};
  // the rooms of the plan; AnyVac knows them by the map's names, plain vacuums by the area
  const names={},rooms=rocFpPlanRooms(cAll,def).map(function(r){
    if(kind==='plain'){const a=rocCleanArea(hass,r.cfg,r.name,cAll);if(a)names[a]=r.name;return a?{name:r.name,key:a}:null;}
    const x=r.cfg.anyvac_room?rocAvRoom(S,ids,r.cfg.anyvac_room):null;if(!x||!x.name)return null;names[x.name]=r.name;
    return{name:r.name,key:String(x.name),dry:x.last_dry,wet:x.last_wet};
  }).filter(Boolean);
  const nm=function(k){return names[k]||String(k);};
  rooms.forEach(function(r){(job&&Array.isArray(job.rooms)?job.rooms:[]).forEach(function(j){if(j&&j.room===r.key&&j.state!=='done'){if(j.state==='active'||j.state==='sent'){r.job=j.kind;r.pct=rocHcNum(j.pct);}else if(!r.job)r.job='queued';}});});
  const vacs=(own.length?own:ids.map(function(id){return{entity:id};}).concat(rocPlainVacs(def).map(function(id){return{entity:id};}))).map(function(q){
    const av=q.entity.indexOf('vacuum.')!==0,st=S[q.entity],a=(st&&st.attributes)||{},vac=av?rocAvVacOf(hass,q.entity):q.entity,vs=S[vac],dev=rocCvDev(hass,vac);
    const Q=qs[vac]||null,act=Q&&(Q.items||[]).find(function(i){return i&&(i.state==='active'||i.state==='sent');}),re=a.role_effective&&typeof a.role_effective==='object'?a.role_effective:null;
    const pass=act?act.kind:(re&&re.wet&&!re.dry?'wet':(re&&re.dry&&!re.wet?'dry':''));
    const o={q:q,av:av,vac:vac,st:vs,dev:dev,job:Q,name:String(q.name||(av?rocAvName(st,q.entity):rocVacName(S,vac))),a:a};
    let s=rocCvStatus(!st||st.state==='unavailable'?'unavailable':av?(a.status_state||(vs&&vs.state)):st.state,pass);
    const word=function(e,raw){const x=S[e];if(x&&typeof hass.formatEntityState==='function')try{const t=hass.formatEntityState(x);if(t&&!/^(none|ok|žádn)/i.test(t))return String(t);}catch(_){}const y=String(raw).replace(/_/g,' ');return y.charAt(0).toUpperCase()+y.slice(1);};
    const dk=a.dock_status||{};o.dockErr=!!dk.dock_error;
    o.err=a.vacuum_error?word(dev.vacuum_error,a.vacuum_error):dk.dock_error?word(dev.dock_error,dk.dock_error):(s==='err'?(dev.vacuum_error&&S[dev.vacuum_error]&&!/^(none|ok|unknown|unavailable)$/.test(S[dev.vacuum_error].state)?word(dev.vacuum_error,S[dev.vacuum_error].state):rocCvT(lang,'s_err')):'');
    if(a.vacuum_error)s='err';
    o.s=s;o.busy=ROC_CV_BUSY.indexOf(s)>=0||!!a.in_cleaning;o.room=o.busy?nm((act&&act.room)||a.vacuum_room_name||''):'';
    const b=av?rocHcNum(a.battery):NaN;o.bat=isFinite(b)?b:rocVacBattery(hass,vac);
    o.dock=dk.features||{};o.run=dk.running||{};o.parts=rocCvParts(lang,q.parts,dev,S);
    const ok=function(x){return!x||/^(ok|okay|normal|unknown|none)$/i.test(String(x));},care=[];
    if(!ok(dk.clean_water_box))care.push(rocCvT(lang,'w_clean'));if(!ok(dk.dirty_water_box))care.push(rocCvT(lang,'w_dirty'));
    const lowR=o.parts.filter(function(p){return p.low&&p.id!=='sensor';}).map(function(p){return p.name.toLowerCase();});
    if(lowR.length)care.push(rocCvT(lang,'care_r',{n:lowR.join(', ')}));if(o.parts.some(function(p){return p.low&&p.id==='sensor';}))care.push(rocCvT(lang,'care_c'));
    o.care=care.join(' ');
    return o;
  });
  return{lang:lang,def:def,kind:kind,ids:ids,job:job,qs:qs,rooms:rooms,nm:nm,vacs:vacs,sel:kind==='plain'?(card._cleanSel||[]).slice():rocAvSel(S,ids)};
}
function rocCvIds(card,sec){const D=rocCvData(card,sec,Date.now()),o=[];D.vacs.forEach(function(v){o.push(v.q.entity);if(v.vac)o.push(v.vac);v.parts.forEach(function(p){o.push(p.e);});});return o;}
// ----- the time line (pure) ------------------------------------------------------------------------
// rows: [{name, text, bad, items: [{a, b, kind, p}]}] — p: the part done (0–100), null = a plan
function rocCvLines(lang,rows,from,to,now){
  const span=Math.max(60000,to-from),pc=function(t){return Math.round(Math.max(0,Math.min(100,(t-from)/span*100))*100)/100;},C={dry:'var(--roc-active-c)',wet:'#5aa7ea'};
  const h=rows.map(function(r){
    return'<div class="cv-r"><div class="h"><b>'+rocHcEsc(r.name)+'</b><span'+(r.bad?' class="bad"':'')+'>'+rocHcEsc(r.text)+'</span></div><div class="p" role="img" aria-label="'+rocHcEsc(rocCvT(lang,'aria',{n:r.name,r:r.text}))+'">'
      +r.items.map(function(i){const l=pc(i.a),w=Math.max(.6,pc(i.b)-l),c=C[i.kind]||C.dry;return'<i style="left:'+l+'%;width:'+w+'%;'+(i.p==null?'background:'+c:'background:linear-gradient(90deg,'+c+' '+i.p+'%,transparent '+i.p+'%),color-mix(in srgb,'+c+' 32%,#1a1d22)')+'"></i>';}).join('')
      +(now>from+1000&&now<to?'<b style="left:'+pc(now)+'%"></b>':'')+'</div></div>';
  }).join('');
  const m=span/60000,st=[5,10,15,30,60,120,240].find(function(x){return m/x<=6;})||480,d=new Date(from);d.setHours(0,0,0,0);let tk='';
  for(let t=d.getTime()+Math.ceil((from-d.getTime())/(st*60000))*st*60000;t<=to;t+=st*60000){const x=pc(t);if(x>95)break;tk+='<span style="left:'+x+'%'+(x<4?';transform:none':'')+'">'+rocHcEsc(rocO2Time(lang,new Date(t)))+'</span>';}
  return'<div class="cv-l">'+h+'<div class="k">'+tk+'</div></div>';
}
function rocCvLegend(lang,rows,left){const k={};rows.forEach(function(r){r.items.forEach(function(i){k[i.kind]=1;});});return'<div class="aa-lg">'+(k.dry?'<span><i style="background:var(--roc-active-c)"></i>'+rocHcEsc(rocCvT(lang,'lg_dry'))+'</span>':'')+(k.wet?'<span><i style="background:#5aa7ea"></i>'+rocHcEsc(rocCvT(lang,'lg_wet'))+'</span>':'')+(left?'<span><i style="background:#4a4d53"></i>'+rocHcEsc(rocCvT(lang,'lg_left'))+'</span>':'')+'</div>';}
// the rows of a running job (AnyVac's job_progress): what each vacuum has done, does and will do (pure)
function rocCvJobRows(lang,D,now,only){
  const t=function(x){const n=Date.parse(x||'');return isFinite(n)?n:NaN;},rows=[];
  D.vacs.forEach(function(v){
    const Q=v.job;if(!Q||(only&&v!==only))return;const it=(Array.isArray(Q.items)?Q.items:[]).filter(function(i){return i&&(i.kind==='dry'||i.kind==='wet');});if(!it.length)return;
    const act=it.find(function(i){return i.state==='active'||i.state==='sent';}),qd=it.filter(function(i){return i.state==='queued';}),bl=it.filter(function(i){return i.state==='blocked';}),w=[],rn=function(i){return(Array.isArray(i.rooms)&&i.rooms.length?i.rooms:[i.room]).map(D.nm).join(', ');};
    const bad=!!Q.robot_error||bl.length>0;
    if(Q.robot_error)w.push(v.err||String(Q.robot_error).replace(/_/g,' '));
    if(act){const p=rocHcNum(act.pct);w.push(rn(act)+(isFinite(p)?' '+Math.round(p)+'\u00a0%':''));}
    if(qd.length)w.push(act?rocCvT(lang,'then',{r:qd.map(rn).join(', ')}):qd.map(rn).join(', ')+' – '+rocCvT(lang,'waits'));
    if(bl.length)w.push(rocCvT(lang,'blocked',{r:bl.map(function(i){return rn(i)+(i.reason?' ('+String(i.reason).replace(/_/g,' ')+')':'');}).join(', ')}));
    if(!w.length)w.push(rocCvT(lang,'done'));
    rows.push({name:v.name,text:w.join(', '),bad:bad,items:it.map(function(i){
      const e=rocHcNum(i.est_min)*60000;let b=t(i.finish_at),a=t(i.start_at);if(!isFinite(a)&&isFinite(b)&&isFinite(e))a=b-e;if(!isFinite(b)&&isFinite(a)&&isFinite(e))b=a+e;
      const s0=t(D.job.started_at);if(isFinite(s0)&&a<s0)a=s0;if(i.state!=='done'&&i===act&&b<now)b=now;
      return isFinite(a)&&isFinite(b)&&b>a?{a:a,b:b,kind:i.kind,p:i.state==='done'?100:i===act?Math.max(0,Math.min(100,rocHcNum(i.pct)||0)):0}:null;}).filter(Boolean)});
  });
  return rows;
}
// the rows of a plan (anyvac.plan), its times counted from now (pure)
function rocCvPlanRows(D,plan,now){
  const q=plan&&plan.queues&&typeof plan.queues==='object'?plan.queues:{};
  return D.vacs.filter(function(v){return Array.isArray(q[v.vac])&&q[v.vac].length;}).map(function(v){return{name:v.name,text:q[v.vac].map(function(i){return D.nm(i.room||(i.rooms||[]).join(', '));}).filter(function(x,i,l){return l.indexOf(x)===i;}).join(', '),
    items:q[v.vac].filter(function(i){return isFinite(rocHcNum(i.finish_min));}).map(function(i){return{a:now+(rocHcNum(i.start_min)||0)*60000,b:now+rocHcNum(i.finish_min)*60000,kind:i.kind,p:null};})};});
}
// ----- the panel -----------------------------------------------------------------------------------
const ROC_CV_CSS='.cv-g{display:grid;gap:12px;}.cv-g[hidden]{display:none!important;}.cv-rs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}.cv-rs button{min-height:74px;border:0;border-radius:14px;background:rgba(255,255,255,.07);color:inherit;font:inherit;text-align:left;padding:9px 13px;cursor:pointer;display:flex;flex-direction:column;justify-content:center;gap:1px;}.cv-rs b{font-size:16px;font-weight:600;line-height:1.3;}.cv-rs span{font-size:13px;line-height:1.35;color:#aab2bd;}.cv-rs .old{color:var(--roc-active-c);}.cv-rs .now{color:#8fc7f5;}.cv-rs button.on{background:#f1f3f5;color:#14171b;}.cv-rs button.on span{color:#4d545d;}'
  +'.cv-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:-4px 0;}.cv-hd h5{margin:0!important;}.cv-hd button{min-height:44px;border:0;background:none;color:#8fc7f5;font:inherit;font-size:14px;font-weight:600;cursor:pointer;padding:0 4px;}'
  +'.cv-l{display:flex;flex-direction:column;gap:12px;}.cv-r .h{display:flex;gap:10px;align-items:baseline;font-size:14px;line-height:1.35;}.cv-r .h b{font-weight:600;flex:none;}.cv-r .h span{color:#aab2bd;min-width:0;}.cv-r .h .bad{color:#ff9d7e;}.cv-r .p{position:relative;height:26px;margin-top:5px;border-radius:8px;background:rgba(255,255,255,.05);}.cv-r .p i{position:absolute;top:0;bottom:0;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(20,23,27,.55);}.cv-r .p>b{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:#fff;}.cv-l .k{position:relative;height:18px;font-size:13px;line-height:18px;color:#aab2bd;margin-top:-4px;}.cv-l .k span{position:absolute;transform:translateX(-50%);white-space:nowrap;}'
  +'.cv-vs{display:flex;flex-direction:column;gap:8px;}.cv-v{display:flex;align-items:center;gap:13px;width:100%;border:0;border-radius:14px;background:rgba(255,255,255,.07);color:inherit;font:inherit;text-align:left;padding:9px 13px 9px 9px;min-height:78px;cursor:pointer;}.cv-v img{width:60px;height:60px;object-fit:contain;flex:none;}.cv-v>ha-icon{--mdc-icon-size:40px;width:60px;text-align:center;color:#aab2bd;flex:none;}.cv-v .t{flex:1;min-width:0;display:flex;flex-direction:column;}.cv-v b{font-size:16px;font-weight:600;line-height:1.3;}.cv-v .s{font-size:14px;line-height:1.35;color:#aab2bd;}.cv-v .s.on{color:var(--roc-active-c);}.cv-v .s.wet{color:#8fc7f5;}.cv-v .s.bad,.cv-v .c{color:#ff9d7e;}.cv-v .c{font-size:13px;line-height:1.35;}.cv-v .b{font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;color:#aab2bd;flex:none;}.cv-v .b.lo{color:#ff9d7e;}'
  +'.cv-bt{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;}.cv-ps{display:flex;flex-direction:column;gap:12px;}.cv-p .h{display:flex;justify-content:space-between;gap:10px;font-size:15px;line-height:1.35;}.cv-p .h b{font-weight:600;}.cv-p .h span{color:#aab2bd;font-variant-numeric:tabular-nums;}.cv-p .m{height:7px;border-radius:4px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden;}.cv-p .m i{display:block;height:100%;border-radius:4px;background:#8fd0a5;}.cv-p.lo .m i{background:#ff9d7e;}.cv-p.lo .h span{color:#ff9d7e;}.cv-p .ap-bt{width:100%;margin-top:8px;}'
  +'.roc-ws-clean button:focus-visible{outline:2px solid #fff;outline-offset:2px;}'
  +'.cv-g.job .cv-m{order:-1;}.cv-la{display:flex;flex-direction:column;}.cv-la>div{display:flex;justify-content:space-between;gap:14px;align-items:baseline;padding:9px 0;border-top:1px solid rgba(255,255,255,.09);font-size:15px;line-height:1.35;}.cv-la>div:first-child{border-top:0;}.cv-la b{font-weight:600;margin-right:8px;}.cv-la span span{color:#aab2bd;}.cv-la em{font-style:normal;color:#aab2bd;white-space:nowrap;}'
  +'@container (min-width:820px){.cv-g.job .cv-m{order:0;}.cv-g{grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,.95fr);}.cv-m{grid-column:2;grid-row:1;}.cv-ro{grid-column:1;grid-row:1;}.roc-ws-clean .ap-d{grid-template-columns:minmax(190px,.8fr) minmax(0,1.5fr) minmax(280px,1.1fr);}.roc-ws-clean .ap-b .pc img{height:min(150px,var(--ap-ph,150px));}}';
function rocCvOpen(card,id,item){
  const sec=rocCvSec(card&&card._config,id);if(!sec||!card._hass)return;
  const lang=rocHcLang(card._hass),P=rocWsOpen(card,sec,'clean',sec.title||rocCvT(lang,'title'),ROC_AP_CSS+ROC_WP_CSS+ROC_AA_CSS+ROC_CV_CSS,'<div class="cv-g" data-cv-main><section class="ap-b cv-ro" data-cv="r"></section><section class="ap-b cv-m" data-cv="m"></section><section class="ap-b" data-cv="v"></section></div><div class="ap-d" data-cv-det hidden><div data-cv="dl" style="display:contents"></div><div data-cv="dm" style="display:contents"></div><div data-cv="dr" style="display:contents"></div></div>',{update:rocCvUpdate,click:rocCvClick});
  if(!P)return;
  const def=rocFpCfgAny(card._config,card._roomIdx)||{};P.mode=['dry','wet','both'].indexOf(def.clean_mode)>=0?def.clean_mode:'both';P.sent=0;P.pick=null;P.selP=null;P.err='';P.opt=false;
  const vs=Array.isArray(sec.cleaning.vacuums)?sec.cleaning.vacuums:[];
  rocWsTpl(card,P,vs.reduce(function(l,q){return l.concat((Array.isArray(q&&q.info)?q.info:[]).reduce(function(m,x){return m.concat(x?[x.name,x.value]:[]);},[]));},[]));
  if(item!=null){const i=vs.findIndex(function(q){return q&&(String(q.id)===String(item)||q.entity===item);});if(i>=0)P.view=i;}
  rocApUpdate(card);
}
// a call whose failure the panel says
function rocCvCall(card,d,s,data,target){
  const P=card._ap,bad=function(e){console.warn('[room-overlay-card] '+d+'.'+s+' failed:',(e&&e.message)||e);if(card._ap===P&&P){P.err=String((e&&e.message)||e);P.sent=0;P.selP=null;rocApUpdate(card);}};
  try{const p=card._hass.callService(d,s,data||{},target);if(p&&p.catch)p.catch(bad);}catch(e){bad(e);}
}
// AnyVac's plan for the selection; asked again when the rooms, the pass, a role or a preset change
function rocCvPlan(card,P,D,sel){
  const S=card._hass.states,sig=JSON.stringify([sel.slice().sort(),P.mode,D.ids.map(function(id){const a=S[id]&&S[id].attributes;return a?[a.role_effective,a.preset_active]:0;})]);
  if(P.planSig===sig)return;P.planSig=sig;P.plan=null;P.planErr='';P.planAt=0;clearTimeout(P.planT);if(!sel.length)return;
  P.planT=setTimeout(function(){
    if(card._ap!==P||!card._hass)return;let pr;try{pr=card._hass.callService('anyvac','plan',{rooms:sel,mode:P.mode},undefined,false,true);}catch(e){pr=Promise.reject(e);}
    Promise.resolve(pr).then(function(r){if(card._ap!==P||P.planSig!==sig)return;const x=r&&r.response;P.plan=(x&&x.plan)||{};rocApUpdate(card);},function(e){if(card._ap!==P||P.planSig!==sig)return;P.planErr=String((e&&e.message)||e);rocApUpdate(card);});
  },300);
}
function rocCvSel(P,D){ // the selection, a tap shown before the sensor has it
  if(P.selP&&(Date.now()-P.selP.at>5000||JSON.stringify(D.sel.slice().sort())===JSON.stringify(P.selP.v.slice().sort())))P.selP=null;
  const l=P.selP?P.selP.v:D.sel;return D.rooms.map(function(r){return r.key;}).filter(function(k){return l.indexOf(k)>=0;});
}
function rocCvClick(card,k,v){
  const P=card._ap,sec=rocCvSec(card._config,P.id);if(!sec)return;const D=rocCvData(card,sec,Date.now()),sel=rocCvSel(P,D),v0=P.view,T=function(a,b){return rocCvT(D.lang,a,b);};P.err='';
  const set=function(l){if(D.kind==='plain'){card._cleanSel=l;rocCleanRefresh(card);}else{P.selP={v:l,at:Date.now()};rocCvCall(card,'anyvac','select_rooms',{rooms:l,mode:l.length?'set':'clear'});}};
  if(k==='details'){if(D.vacs[+v]){P.view=+v;P.el.scrollTop=0;}}
  else if(k==='back')P.view=null;
  else if(k==='room')set(sel.indexOf(v)>=0?sel.filter(function(x){return x!==v;}):sel.concat([v]));
  else if(k==='allr')set(sel.length?[]:D.rooms.map(function(r){return r.key;}));
  else if(k==='mode')P.mode=v;
  else if(k==='go'&&sel.length){
    P.sent=Date.now();
    if(D.kind==='plain')rocCleanStart(card,{areas:sel});
    else if(D.job)rocCvCall(card,'anyvac','edit_job',{add:sel,mode:P.mode});else rocCvCall(card,'anyvac','clean',{rooms:sel,mode:P.mode});
    if(D.kind!=='plain'&&D.job)set([]);
  }
  else if(k==='stop'){card._confirm(T('stop_q')).then(function(ok){if(ok)rocCvCall(card,'anyvac','cancel',{});});return;}
  else if(k==='map'){const a=sec.cleaning.more,u=String(D.def.clean_dashboard||'');rocApClose(card);card._exec(a||(/^https?:/i.test(u)?{action:'url',url_path:u}:{action:'navigate',navigation_path:u}),null);return;}
  else{
    const o=D.vacs[P.view];if(!o)return;
    if(k==='vac')rocCvCall(card,'vacuum',v,{entity_id:o.vac});
    else if(k==='dock'){const x=String(v).split(':');rocCvCall(card,'anyvac','dock_'+x[0],{entity_id:o.vac,action:x[1]});}
    else if(k==='fix')rocCvCall(card,'anyvac','dock_resolve_error',{entity_id:o.vac});
    else if(k==='role'){P.pend['r'+P.view]={v:v,at:Date.now()};rocCvCall(card,'anyvac','set_vacuum_role',{vacuum:o.vac,role:v});}
    else if(k==='preset'){P.pend['p'+P.view]={v:v,at:Date.now()};rocCvCall(card,'anyvac','select_preset',{vacuum:o.vac,preset:v});}
    else if(k==='opt')P.opt=!P.opt;
    else if(k==='part'){const p=o.parts[+v];if(p&&p.reset)card._confirm(T('rep_q',{n:p.name.toLowerCase()})).then(function(ok){if(ok)rocCvCall(card,'button','press',{entity_id:p.reset});});return;}
    else if(k==='all'){rocApClose(card);card._exec(o.q.more||{action:'more-info',entity:o.vac||o.q.entity},null);return;}
  }
  rocApUpdate(card);rocApFocus(P,v0);
}
function rocCvUpdate(card){
  const P=card._ap,sec=rocCvSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  const now=Date.now(),D=rocCvData(card,sec,now),lang=D.lang,E=rocHcEsc,T=function(k,v){return E(rocCvT(lang,k,v));},q=function(s){return P.el.querySelector(s);},S=card._hass.states;
  const o=P.view!=null?D.vacs[P.view]:null;if(P.view!=null&&!o)P.view=null;
  const tm=function(t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));},val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);};
  q('[data-ap="back"]').hidden=!o;q('[data-cv-main]').hidden=!!o;q('[data-cv-det]').hidden=!o;
  if(P.sent&&now-P.sent>20000)P.sent=0;
  const sel=rocCvSel(P,D),seg=function(k,l,cur){return'<div class="ct-seg'+(l.length>3?' wide':'')+'" style="--n:'+Math.min(4,l.length)+'">'+l.map(function(x){const on=x[0]===cur;return'<button data-ap="'+k+'" data-v="'+E(x[0])+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'>'+E(x[1])+'</button>';}).join('')+'</div>';};
  const pic=function(v){const i=(v.busy&&v.q.image_active)||v.q.image;return i?'<img src="'+E(i)+'" alt="" draggable="false">':'<ha-icon icon="mdi:robot-vacuum"></ha-icon>';};
  const status=function(v){return v.err&&(v.s==='err'||v.dockErr)?v.err:rocCvT(lang,'s_'+v.s)+(v.room&&ROC_CV_BUSY.indexOf(v.s)>=0&&v.s!=='gowash'?', '+v.room:'');};
  const cls=function(v){return v.s==='err'||v.s==='na'||v.dockErr?'bad':v.s==='wet'||v.s==='wash'||v.s==='gowash'?'wet':v.busy?'on':'';};
  const fin=D.job&&Date.parse(D.job.finish_at||''),line=function(rows,a,b){return rows.length?rocCvLines(lang,rows,a,b,now):'';};
  const jobWin=function(rows){let a=Infinity,b=-Infinity;rows.forEach(function(r){r.items.forEach(function(i){a=Math.min(a,i.a);b=Math.max(b,i.b);});});return isFinite(a)?[Math.min(a,now),Math.max(b,now)+Math.max(60000,(b-a)*.02)]:null;};
  if(!o){
    const bad=D.vacs.filter(function(v){return v.s==='err';}),run=D.vacs.filter(function(v){return v.busy;});
    rocHtml(q('[data-ap-h]'),bad.length?T('h_err',{n:bad[0].name}):run.length===1?T(run[0].s==='wet'||run[0].s==='gowash'?'h_wet':run[0].s==='dry'?'h_dry':'h_any',{n:run[0].name}):run.length?T('h_n',{n:run.length}):D.job?T('busy'):T('idle'));
    const worst=D.rooms.map(function(r){const l=[r.dry,r.wet].map(function(x){return rocCvDays(x,now);}).filter(isFinite);return{n:r.name,d:l.length?Math.max.apply(null,l):NaN};}).filter(function(x){return x.d>=1;}).sort(function(a,b){return b.d-a.d;})[0];
    rocHtml(q('[data-ap-x]'),bad.length?E(bad[0].err):D.job?(isFinite(fin)?T('done_at',{t:tm(Math.max(fin,now))}):''):worst?T('longest',{r:worst.n,t:worst.d===1?rocCvT(lang,'n1'):rocCvT(lang,'ndays',{n:worst.d}).replace(/^([234]) dní/,'$1 dny')}):'');
    // the rooms and the pass
    rocApHtml(q('[data-cv="r"]'),'<div class="cv-hd"><h5>'+T('rooms')+'</h5>'+(D.rooms.length>1?'<button data-ap="allr">'+T(sel.length?'none_r':'all_r')+'</button>':'')+'</div><div class="cv-rs">'+D.rooms.map(function(r){
      const on=sel.indexOf(r.key)>=0,ln=function(k,x){const n=rocCvDays(x,now);return'<span'+(n>=7&&!on?' class="old"':'')+'>'+T(k)+' '+E(rocCvWhen(lang,x,now))+'</span>';};
      const w=r.job?'<span class="now">'+(r.job==='queued'?T('queued'):T(r.job==='wet'?'now_wet':'now_dry')+(isFinite(r.pct)?', '+Math.round(r.pct)+'\u00a0%':''))+'</span>':D.kind==='plain'?'':rocCvDays(r.dry,now)===rocCvDays(r.wet,now)?ln('any_l',r.dry):ln('dry_l',r.dry)+ln('wet_l',r.wet);
      return'<button data-ap="room" data-v="'+E(r.key)+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'><b>'+E(r.name)+'</b>'+w+'</button>';}).join('')+'</div>'
      +(D.kind==='anyvac'?seg('mode',[['dry',rocCvT(lang,'dry')],['wet',rocCvT(lang,'wet')],['both',rocCvT(lang,'both')]],P.mode):''));
    // the job, or the plan of what is selected
    q('[data-cv-main]').classList.toggle('job',!!D.job);
    const add=sel.filter(function(k){const r=D.rooms.find(function(x){return x.key===k;});return r&&!r.job;});let h='',bt='';
    if(D.job){
      const rows=rocCvJobRows(lang,D,now),W=jobWin(rows),m=rocHcNum(D.job.eta_min_left),l=isFinite(m)?m:(fin-now)/60000;
      h=(isFinite(l)&&l>=.5?'<div class="aa-big"><b>'+Math.floor(Math.round(l)/60)+':'+('0'+Math.round(l)%60).slice(-2)+'</b><span>'+T('left')+'<br>'+(isFinite(fin)?T('about',{t:tm(fin)}):'')+'</span></div>':'<div class="aa-big"><b>'+T('busy')+'</b></div>')+(W?line(rows,W[0],W[1]):'')+rocCvLegend(lang,rows,true)
        +(Array.isArray(D.job.warnings)?D.job.warnings:[]).map(function(x){return'<p class="bad">'+E(String(x))+'</p>';}).join('');
      bt=(add.length?'<button class="ap-bt on aa-go" data-ap="go"'+(P.sent?' disabled':'')+'>'+T(P.sent?'sent':'add')+'</button>':'')+'<button class="ap-bt" data-ap="stop">'+T('stop')+'</button>';
    }else if(!sel.length){
      const la=D.vacs.map(function(v){const l=v.a.last_run,t=l&&Date.parse(l.finished_at||'');if(!isFinite(t)||!l)return null;
        // AnyVac also lists the rooms it only drove through: keep those whose own time belongs to this run
        const rs=(Array.isArray(l.rooms)?l.rooms:[]).map(String),k=l.kind==='wet'?'wet':'dry',own=rs.filter(function(n){const r=D.rooms.find(function(x){return x.key===n;}),d=r&&Date.parse(r[k]||'');return isFinite(d)&&Math.abs(d-t)<144e5;});return{v:v,l:l,t:t,rs:(own.length?own:rs).map(D.nm)};}).filter(Boolean).sort(function(x,y){return y.t-x.t;});
      h='<p class="mu">'+T(D.kind==='plain'?'pick_p':'pick')+'</p>'+(la.length?'<div><h5>'+T('lasts')+'</h5><div class="cv-la">'+la.map(function(x){const n=rocCvDays(x.l.finished_at,now);return'<div><span><b>'+E(x.v.name)+'</b><span>'+T(x.l.kind==='wet'?'lk_wet':'lk_dry')+(x.rs.length?': '+E(x.rs.join(', ')):'')+'</span></span><em>'+E(rocCvWhen(lang,x.l.finished_at,now)+(n<2?' '+tm(x.t):''))+'</em></div>';}).join('')+'</div></div>':'');
    }
    else if(D.kind==='plain'){const can=!!rocPlainTarget(card,D.def);h='<p>'+E(sel.map(D.nm).join(', '))+'</p>'+(can?'':'<p class="bad">'+T('no_area')+'</p>');bt='<button class="ap-bt on aa-go" data-ap="go"'+(can&&!P.sent?'':' disabled')+'>'+T(P.sent?'sent':'go')+'</button>';}
    else{
      rocCvPlan(card,P,D,sel);
      if(P.planErr)h='<p class="bad">'+T('plan_err',{e:P.planErr})+'</p>';
      else if(!P.plan)h='<p class="mu">'+T('planning')+'</p>';
      else{
        const rows=rocCvPlanRows(D,P.plan,now),m=rocHcNum(P.plan.eta_min),end=now+(isFinite(m)?m:0)*60000,need=P.mode==='both'?['dry','wet']:[P.mode],miss=sel.filter(function(k){return need.some(function(p){const x=P.plan[p]||{};return!Object.keys(x).some(function(e){return(x[e]||[]).indexOf(k)>=0;});});}).map(D.nm);
        h=(isFinite(m)&&rows.length?'<div class="aa-big"><b>'+T('range',{a:tm(now),b:tm(end)})+'</b><span>'+E(rocO2Dur(lang,m))+'<br>'+T('est')+'</span></div>':'')+line(rows,now,end+m*1200)+rocCvLegend(lang,rows,false)+(miss.length?'<p class="bad">'+T('miss',{r:miss.join(', ')})+'</p>':'');
      }
      bt='<button class="ap-bt on aa-go" data-ap="go"'+(P.sent||(P.plan&&!Object.keys(P.plan.queues||{}).length)?' disabled':'')+'>'+T(P.sent?'sent':'go')+'</button>';
    }
    if(P.err)h+='<p class="bad" role="alert">'+T('err',{e:P.err})+'</p>';
    if(D.job)P.planSig='';
    rocApHtml(q('[data-cv="m"]'),h+(bt?'<div class="aa-end">'+bt+'</div>':''));
    rocApHtml(q('[data-cv="v"]'),'<h5>'+T('vacs')+'</h5><div class="cv-vs">'+D.vacs.map(function(v,i){return'<button class="cv-v" data-ap="details" data-v="'+i+'">'+pic(v)+'<span class="t"><b>'+E(v.name)+'</b><span class="s '+cls(v)+'">'+E(status(v))+'</span>'+(v.care?'<span class="c">'+E(v.care)+'</span>':'')+'</span>'+(isFinite(v.bat)?'<span class="b'+(v.bat<=20?' lo':'')+'">'+Math.round(v.bat)+'\u00a0%</span>':'')+'</button>';}).join('')+'</div>'
      +(sec.cleaning.more||D.def.clean_dashboard?'<button class="ap-bt end" data-ap="map">'+T('map')+'</button>':''));
    return;
  }
  // ---- one vacuum ----
  const Q=o.q,a=o.a,pend=function(k,cur){return rocCtPend(P.pend,k+P.view,cur,now);};
  rocHtml(q('[data-ap-h]'),E(o.name));rocHtml(q('[data-ap-x]'),E([status(o)+'.',o.care].filter(Boolean).join(' ')));
  const kv=[],hp=a.battery_health&&rocHcNum(a.battery_health.health_pct),lr=a.last_run&&a.last_run.finished_at;
  if(isFinite(o.bat))kv.push([rocCvT(lang,'bat'),Math.round(o.bat)+'\u00a0%']);if(isFinite(hp))kv.push([rocCvT(lang,'health'),Math.min(100,Math.round(hp))+'\u00a0%']);
  if(lr){const n=rocCvDays(lr,now);kv.push([rocCvT(lang,'last'),rocCvWhen(lang,lr,now)+(n<2?' '+tm(Date.parse(lr)):'')]);}
  (Array.isArray(Q.info)?Q.info:[]).forEach(function(x){if(x){const y=[val(x.name),val(x.value)];if(y[0]&&y[1])kv.push(y);}});
  rocApHtml(q('[data-cv="dl"]'),'<section class="ap-b"><div class="pc">'+pic(o)+'<div><h4>'+E(rocCvT(lang,'s_'+o.s))+'</h4></div></div><div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div></section>');
  const b=function(k,v,l,on){return'<button class="ap-bt'+(on?' on':'')+'" data-ap="'+k+'" data-v="'+v+'">'+T(l)+'</button>';},vs=o.st,has=function(f){return rocVacHas(vs,f);},home=o.s==='ch'||o.s==='full'||o.s==='idle'||o.s==='dryer'||o.s==='empty'||o.s==='wash';
  let bs='';
  if(vs&&vs.state!=='unavailable'){
    if(o.busy&&has('pause'))bs+=b('vac','pause','pause');else if(o.s==='pause'&&has('start'))bs+=b('vac','start','resume',true);else if(D.kind==='plain'&&home&&has('start'))bs+=b('vac','start','start',true);
    if(!home&&has('home'))bs+=b('vac','return_to_base','home');
    if((Number(vs.attributes&&vs.attributes.supported_features)&512)!==0)bs+=b('vac','locate','locate');
  }
  const f=o.dock,r=o.run,dk=o.av&&home?(f.is_collectable?b('dock','empty:'+(r.empty?'stop':'start'),r.empty?'empty_x':'empty'):'')+(f.is_washable?b('dock','wash:'+(r.wash?'stop':'start'),r.wash?'wash_x':'wash'):'')+(f.is_dryable?b('dock','dry:'+(r.dry?'stop':'start'),r.dry?'dryb_x':'dryb'):''):'';
  const jr=rocCvJobRows(lang,D,now,o),jw=jobWin(jr),ps=Array.isArray(a.presets)?a.presets.filter(function(p){return p&&p.id;}):[];
  rocApHtml(q('[data-cv="dm"]'),'<section class="ap-b">'+(o.err?'<p class="bad">'+E(o.err)+'</p>':'')+(jw?line(jr,jw[0],jw[1]):'')+(bs?'<div class="cv-bt">'+bs+'</div>':'')
    +(o.dockErr?'<button class="ap-bt" data-ap="fix">'+T('fix')+'</button>':'')+(dk?'<div><h5>'+T('dock')+'</h5><div class="cv-bt">'+dk+'</div></div>':'')
    +(ps.length>1?'<div><h5>'+T('preset')+'</h5>'+seg('preset',ps.map(function(p){return[String(p.id),String(p.label||p.id)];}),String(pend('p',a.preset_active)))+'</div>':'')
    +(o.av&&a.role!=null?'<div><h5>'+T('role')+'</h5>'+seg('role',[['dry',rocCvT(lang,'r_dry')],['wet',rocCvT(lang,'r_wet')],['both',rocCvT(lang,'r_both')],['auto',rocCvT(lang,'r_auto')]],String(pend('r',a.role)))+'</div>':'')
    +(P.err?'<p class="bad" role="alert">'+T('err',{e:P.err})+'</p>':'')+'</section>');
  const ct=rocCtList(Q.controls);
  rocApHtml(q('[data-cv="dr"]'),'<section class="ap-b">'+(o.parts.length?'<div><h5>'+T('parts')+'</h5><div class="cv-ps">'+o.parts.map(function(p,i){return'<div class="cv-p'+(p.low?' lo':'')+'"><div class="h"><b>'+E(p.name)+'</b><span>'+(p.h<=0?T('over'):T('hours',{n:Math.round(p.h)}))+'</span></div>'+(isFinite(p.pct)?'<div class="m"><i style="width:'+Math.max(2,p.pct)+'%"></i></div>':'')+(p.low&&p.reset?'<button class="ap-bt" data-ap="part" data-v="'+i+'">'+T(p.id==='sensor'?'cleaned':'replaced')+'</button>':'')+'</div>';}).join('')+'</div></div>':'')
    +(ct.length?'<button class="ap-bt" data-ap="opt" aria-expanded="'+P.opt+'">'+E(rocAaT(lang,P.opt?'opts_x':'opts'))+'</button>'+(P.opt?rocCtAll(ct,{lang:lang,hass:card._hass,pend:P.pend,now:now,run:true}):''):'')
    +'<button class="ap-bt end" data-ap="all">'+T('all_x')+'</button></section>');
}
