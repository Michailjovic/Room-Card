// ---- The dehumidifiers' panel and the dock with pictures (8.10.0) -------------------------------
// `sections[].air` turns a section into a wide panel for dehumidifiers: a card per room with its
// picture (another one, usually animated, while it runs), the humidity, one sentence that says what
// it does and why, and one button; beside them the quiet time. Everything the panel says comes from
// rocApModel (pure), so the panel, the overview's rows (type: dehumidifiers) and the dock agree.
// The card never decides when to dry: that is an automation's job. "For a time" starts the room's timer
// (`timer:`) and switches the dehumidifier on; the automation leaves it running while the timer runs.
// `overview.dock.items` is the dock as a list: a picture per panel, shown under a condition.
const ROC_AP_STR={
  en:{title:'Air',run_1:'Drying: {r}',idle:'Nothing is drying',low:'Low tariff until {t}.',low0:'Low tariff.',high:'High tariff until {t}.',high0:'High tariff.',win:'A window is open.',
    off:'Off',on:'Drying',man:'Drying by hand',fr:'Defrosting',tank:'Tank full',err:'Fault',na:'Not responding',wait:'Waiting',quiet:'Quiet time',
    m_man:'Runs until {t}, in the high tariff too. Then the automation takes over.',m_on:'Stops by itself below {p} %.',m_hi:' The high tariff stops it at {t}.',m_q:' The quiet time stops it at {t}.',m_fr:'Ice on the cooler. It goes on in a moment.',
    m_tank:'Empty it, then it can dry again.',m_na:'Check the plug and the Wi-Fi.',m_err:'It reports a fault.',m_errc:'It reports: {c}.',
    m_dry:'The air is dry, nothing to dry.',m_ok:'The air is fine.',m_auto:' It starts by itself above {p} %.',m_hum:'It is humid here.',m_soon:' It starts by itself in a moment.',m_w_hi:' It waits for the low tariff at {t}.',m_w_hi0:' It waits for the low tariff.',m_w_win:' It waits for the window to be closed.',m_w_q:' The quiet time ends at {t}.',
    m_x_hi:' In the high tariff it only runs for a time.',m_x_q:' In the quiet time it only runs for a time.',ask:'For how long? It runs in the high tariff too.',ask_win:'Close the window first, it would dry the air from outside.',ask_q:'It is the quiet time now. For how long should it run anyway?',
    b_off:'Turn off',b_on:'Turn on',b_time:'For a time',t_on:'Turn on: it stops by itself when the air is dry or the high tariff comes',h:'{n} h',cancel:'Cancel',dry:'dry',good:'fine',humid:'humid',
    q:'Quiet time',q_x:'A dehumidifier does not run at all in this time, so that it does not disturb.',from:'from',to:'to',less:'Half an hour earlier',more:'Half an hour later',q_none:'No room is chosen, so the quiet time does nothing now.',q_on:'Does not run from {a} to {b}: {r}.',
    t_filter:'Clean the dehumidifier\'s filter',t_tank:'Empty the dehumidifier\'s tank',t_err:'A dehumidifier has a fault',t_na:'A dehumidifier does not respond',x_filter:'{r}, it works meanwhile',x_more:'and {n} more',
    use:'Power',how:'How to',how_x:'Hide',h1:'Turn the dehumidifier off and unplug it.',h2:'Take the filter out, rinse it with lukewarm water or vacuum it, and let it dry.',h3:'Put it back and plug the dehumidifier in.',
    r_run:'Drying: {r}',r_stop:'Stops below {p} %',r_until:'Until {t}',r_hum:'Humid: {r}',lt:'low tariff',ht:'high tariff, they wait',now:'now',close:'Close',s_filter:'Filter',s_tank:'Tank full',s_err:'Fault',s_na:'No reply',
    set:'Settings',set_r:'Settings: {r}',back:'Back',st_air:'Cleaning the air',pr:'Program',tgt:'Target humidity',m_nodry:'The program {m} does not dry.',m_nodry2:' But the program {m} does not dry.',tgt_x:'It stops by itself at {t} %. The automation would dry to {p} %.',all:'All settings of the device',cont:'It dries all the time in this program and does not mind the target.'},
  cs:{title:'Vzduch',run_1:'Suší se {r}',idle:'Teď nic nesuší',low:'Levný proud do {t}.',low0:'Levný proud.',high:'Drahý proud do {t}.',high0:'Drahý proud.',win:'Je otevřené okno.',
    off:'Vypnuto',on:'Suší',man:'Suší ručně',fr:'Rozmrazuje se',tank:'Plná nádržka',err:'Porucha',na:'Nehlásí se',wait:'Čeká',quiet:'Má dobu klidu',
    m_man:'Poběží do {t}, i v drahém proudu. Pak ho převezme automatika.',m_on:'Vypne se sám pod {p} %.',m_hi:' V {t} ho zastaví drahý proud.',m_q:' V {t} ho zastaví doba klidu.',m_fr:'Na chladiči je námraza. Za chvíli bude pokračovat.',
    m_tank:'Vylij ji, pak může zase sušit.',m_na:'Zkontroluj zásuvku a Wi-Fi.',m_err:'Vysoušeč hlásí poruchu.',m_errc:'Vysoušeč hlásí: {c}.',
    m_dry:'Vzduch je suchý, není co sušit.',m_ok:'Vzduch je v pořádku.',m_auto:' Zapne se sám nad {p} %.',m_hum:'Je tu vlhko.',m_soon:' Za chvíli se zapne sám.',m_w_hi:' Čeká na levný proud v {t}.',m_w_hi0:' Čeká na levný proud.',m_w_win:' Čeká na zavření okna.',m_w_q:' Doba klidu končí v {t}.',
    m_x_hi:' V drahém proudu ho pustíš jen na čas.',m_x_q:' V době klidu ho pustíš jen na čas.',ask:'Na jak dlouho ho pustit? Poběží i v drahém proudu.',ask_win:'Nejdřív zavři okno, sušil by vzduch zvenku.',ask_q:'Teď je doba klidu. Na jak dlouho ho přesto pustit?',
    b_off:'Vypnout',b_on:'Zapnout',b_time:'Na čas',t_on:'Zapnout: vypne se sám, až bude sucho nebo začne drahý proud',h:'{n} h',cancel:'Zrušit',dry:'sucho',good:'v pořádku',humid:'vlhko',
    q:'Doba klidu',q_x:'V tuhle dobu vysoušeč neběží vůbec, aby nerušil.',from:'od',to:'do',less:'O půl hodiny dřív',more:'O půl hodiny později',q_none:'Není vybraná žádná místnost, takže doba klidu teď nic nedělá.',q_on:'Od {a} do {b} neběží: {r}.',
    t_filter:'Vyčistit filtr vysoušeče',t_tank:'Vylít nádržku vysoušeče',t_err:'Porucha vysoušeče',t_na:'Vysoušeč se nehlásí',x_filter:'{r}, jinak funguje dál',x_more:'a další {n}',
    use:'Spotřeba',how:'Jak na to',how_x:'Skrýt',h1:'Vypni vysoušeč a vytáhni ho ze zásuvky.',h2:'Vyndej filtr, opláchni ho vlažnou vodou nebo vysaj a nech uschnout.',h3:'Vrať ho zpátky a vysoušeč zapoj.',
    r_run:'Suší se {r}',r_stop:'Skončí pod {p} %',r_until:'Do {t}',r_hum:'Vlhko: {r}',lt:'levný proud',ht:'drahý, čekají',now:'teď',close:'Zavřít',s_filter:'Filtr',s_tank:'Nádržka',s_err:'Porucha',s_na:'Nehlásí se',
    set:'Nastavení',set_r:'Nastavení: {r}',back:'Zpět',st_air:'Čistí vzduch',pr:'Program',tgt:'Cílová vlhkost',m_nodry:'Program {m} nesuší.',m_nodry2:' Zvolený program {m} ale nesuší.',tgt_x:'Sám přestane na {t} %. Automatika by sušila až do {p} %.',all:'Všechna nastavení zařízení',cont:'V tomhle programu suší pořád a na cíl nehledí.'},
};
function rocApT(lang,k,v){const t=ROC_AP_STR[lang]||ROC_AP_STR.en;let s=t[k]!=null?t[k]:ROC_AP_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);s=rocCsAt(lang,s);return(lang==='cs'?s.replace(/(^|\s)V (?=(?:[234]|1[234]|2[0-3]):\d)/g,'$1Ve '):s).replace(/ %/g,'\u00a0%');}
// the section whose panel this is: by its id, or the first one with `air`
function rocApSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.air&&typeof s.air==='object'&&(id?s.id===id:true);})||null;}
function rocApRooms(a){return(a&&Array.isArray(a.rooms)?a.rooms:[]).map(function(r){return typeof r==='string'?{entity:r}:r;}).filter(function(r){return r&&r.entity;});}
function rocApWins(a){return[].concat(a&&a.window||[]).filter(function(x){return typeof x==='string'&&x;});}
// the tariff as the overview's row and `heating.tariff` know it → {high, until (ms), segs} or null
function rocApTariff(cAll,S,house){
  let row=null;(Array.isArray(cAll.rooms)?cAll.rooms:[]).some(function(r){row=rocOvRows(r&&r.overview).find(function(q){return q.type==='tariff';})||null;return!!row;});
  const t=house&&house.tariff,id=(row&&row.entity)||(t&&t.entity),st=id&&S[id];
  if(!st||st.state==='unavailable'||st.state==='unknown')return null;
  const high=String(st.state)===String(row&&row.high_state!=null?row.high_state:(t?t.high:'on')),e=row&&S[high?row.high_ends:row.low_ends],u=e?Date.parse(e.state):NaN;
  return{high:high,until:u,segs:row&&row.schedule?rocScSchedule(S[row.schedule]):null};
}
function rocApMin(st){const m=/(\d{1,2}):(\d{2})/.exec(String(st&&st.state||''));return m?+m[1]*60+ +m[2]:NaN;}
function rocApHm(m){m=((m%1440)+1440)%1440;return Math.floor(m/60)+':'+('0'+m%60).slice(-2);}
function rocApIn(n,a,b){return a===b?false:(a<b?n>=a&&n<b:n>=a||n<b);}
const ROC_AP_NODRY=/^(purify|purifier|purification|air_?clean(ing)?|fan|fan_only|ventilat(e|ion))$/i;
// What every room does and why (pure). a: section.air, tar: rocApTariff, now: ms
function rocApModel(lang,a,S,now,tar){
  const T=function(k,v){return rocApT(lang,k,v);},N=function(v,d){const n=rocHcNum(v);return isFinite(n)?n:d;};
  const hi=N(a.start_above,60),lo=N(a.stop_below,49),d=new Date(now),nm=d.getHours()*60+d.getMinutes();
  const on=function(id){return!!(id&&S[id]&&S[id].state==='on');},tm=function(ms){return rocO2Time(lang,ms);};
  const win=rocApWins(a).some(function(id){return S[id]&&(S[id].state==='on'||S[id].state==='open');});
  const qa=rocApMin(S[a.quiet_from]),qb=rocApMin(S[a.quiet_to]),hasQ=isFinite(qa)&&isFinite(qb),inQ=hasQ&&rocApIn(nm,qa,qb),high=!!(tar&&tar.high);
  const tasks=[];
  const rooms=rocApRooms(a).map(function(r,i){
    const st=S[r.entity],name=String(r.name||(st&&st.attributes&&st.attributes.friendly_name)||r.entity),na=!st||st.state==='unavailable'||st.state==='unknown';
    const hum=N(r.humidity&&S[r.humidity]&&S[r.humidity].state,N(st&&st.attributes&&st.attributes.current_humidity,NaN)),run=!na&&st.state==='on';
    const t=r.timer&&S[r.timer],until=t&&t.state==='active'?Date.parse(t.attributes&&t.attributes.finishes_at||''):NaN,man=run&&!!t&&t.state==='active';
    const quiet=on(r.quiet),q=quiet&&inQ,wet=isFinite(hum)&&hum>hi,fs=r.fault&&S[r.fault],fv=fs&&fs.state!=='off'&&!/^(ok|none|0|unknown|unavailable|)$/i.test(String(fs.state))?fs:null;
    const fc=fv?String(fv.attributes&&fv.attributes.description&&!/^ok$/i.test(fv.attributes.description)?fv.attributes.description:(fv.state!=='on'?fv.state:(fv.attributes&&fv.attributes.fault_code?fv.attributes.fault_code:''))):'';
    const o={i:i,r:r,name:name,hum:hum,on:run,manual:man,quiet:quiet,inQuiet:q,na:na,win:win,tank:on(r.tank),fault:!!fv,filter:on(r.filter),cls:run?'on':'off',pw:r.power&&S[r.power]?rocWpPow(lang,S[r.power]):'',until:until,mode:st&&st.attributes&&st.attributes.mode!=null?String(st.attributes.mode):''};
    o.nodry=ROC_AP_NODRY.test(o.mode.replace(/[\s-]+/g,'_'));const word=o.nodry?'„'+rocCtWord(lang,null,st,'mode',o.mode)+'“':'';
    if(na){o.status=T('na');o.msg=T('m_na');o.cls='bad';}
    else if(fv){o.status=T('err');o.msg=fc?T('m_errc',{c:fc}):T('m_err');o.cls='bad';}
    else if(o.tank){o.status=T('tank');o.msg=T('m_tank');o.cls='bad';}
    else if(run&&on(r.defrost)){o.status=T('fr');o.msg=T('m_fr');}
    else if(man){o.status=T('man');o.msg=isFinite(until)?T('m_man',{t:tm(until)}):T('m_on',{p:lo});}
    else if(run){
      const dq=quiet&&hasQ?((qa-nm)%1440+1440)%1440:Infinity,dt=tar&&!high&&isFinite(tar.until)?(tar.until-now)/60000:Infinity;
      o.status=T('on');o.msg=T('m_on',{p:lo})+(dq<dt?T('m_q',{t:rocApHm(qa)}):(isFinite(dt)?T('m_hi',{t:tm(tar.until)}):''));
    }else if(wet){
      o.status=T(q?'quiet':'wait');if(q)o.cls='quiet';
      o.msg=T('m_hum')+(win?T('m_w_win'):q?T('m_w_q',{t:rocApHm(qb)}):high?(isFinite(tar.until)?T('m_w_hi',{t:tm(tar.until)}):T('m_w_hi0')):T('m_soon'));
      if(!win&&!q&&!high)o.status=T('off');
    }else{o.status=T(q?'quiet':'off');if(q)o.cls='quiet';o.msg=isFinite(hum)?T(hum<lo?'m_dry':'m_ok')+T('m_auto',{p:hi}):T('m_auto',{p:hi}).trim();}
    // 8.16.4: turned on without a timer it stays on only where the automation would leave it on
    o.time=!!t;o.std=!o.time||!(high||q||(isFinite(hum)&&hum<lo));
    if(!run&&!na&&!fv&&!o.tank&&!win&&!wet&&!o.std&&!(hum<lo))o.msg+=T(q?'m_x_q':'m_x_hi');
    if(o.nodry&&!na&&!fv&&!o.tank){if(run){o.status=/purif|clean/i.test(o.mode)?T('st_air'):rocCtWord(lang,null,st,'mode',o.mode);o.msg=T('m_nodry',{m:word});}else o.msg+=T('m_nodry2',{m:word});o.warn=true;}
    if(o.fault)tasks.push({k:'err',room:o,title:T('t_err'),text:name+(fc?', '+fc:'')});
    else if(o.tank)tasks.push({k:'tank',room:o,title:T('t_tank'),text:name});
    else if(na&&st&&now-Date.parse(st.last_changed||'')>3600000)tasks.push({k:'na',room:o,title:T('t_na'),text:name}); // not for a short break of the connection
    if(o.filter)tasks.push({k:'filter',room:o,title:T('t_filter'),text:T('x_filter',{r:name})});
    return o;
  });
  const ord={err:0,na:1,tank:2,filter:3};tasks.sort(function(x,y){return ord[x.k]-ord[y.k];});
  const low=function(s){return lang==='cs'?s.charAt(0).toLowerCase()+s.slice(1):s;},run=rooms.filter(function(o){return o.on&&!o.nodry;}).map(function(o){return low(o.name);});
  return{rooms:rooms,tasks:tasks,running:run,win:win,high:high,start:hi,stop:lo,hasQ:hasQ,qa:qa,qb:qb,low:low,
    head:run.length?T('run_1',{r:run.join(', ')}):T('idle'),
    sub:[tar?(isFinite(tar.until)?T(high?'high':'low',{t:tm(tar.until)}):T(high?'high0':'low0')):'',win?T('win'):''].filter(Boolean).join(' ')};
}
function rocApNow(card,sec){
  const S=card._hass.states,cAll=card._config;return rocApModel(rocHcLang(card._hass),sec.air,S,Date.now(),rocApTariff(cAll,S,rocHpHouse(card._hass,cAll)));
}
// every entity the panel, the row and the dock read
function rocApIds(cAll){
  const o=[],add=function(x){if(typeof x==='string'&&x&&o.indexOf(x)<0)o.push(x);};
  (Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).forEach(function(s){
    const a=s&&s.air;if(!a||typeof a!=='object')return;
    rocApRooms(a).forEach(function(r){['entity','humidity','power','tank','defrost','filter','fault','quiet','timer'].forEach(function(k){add(r[k]);});});
    rocApWins(a).forEach(add);add(a.quiet_from);add(a.quiet_to);
  });
  return o;
}
function rocApSmall(s){return s.charAt(0).toLowerCase()+s.slice(1);} // a sentence that goes on after a comma
// the overview's row: a task (task: true), or what dries / where it is humid; null = nothing to say
function rocApRow(r,X){
  const sec=rocApSec(X.cAll,r.section);if(!sec)return null;
  const L=X.lang,T=function(k,v){return rocApT(L,k,v);},M=rocApModel(L,sec.air,X.hass.states,X.now,rocApTariff(X.cAll,X.hass.states,X.house)),tap={action:'open-section',section:sec.id};
  if(r.task){
    if(!M.tasks.length)return null;
    const t=M.tasks[0];return{title:t.title,text:t.text+(M.tasks.length>1?', '+T('x_more',{n:M.tasks.length-1}):''),color:t.k==='err'?'var(--roc-alert-c)':'var(--roc-active-c)',active:true,tap:tap,short:{title:T('s_'+t.k),text:t.room.name}};
  }
  const run=M.rooms.filter(function(o){return o.on&&!o.nodry;});
  if(run.length)return{title:T('r_run',{r:M.running.join(', ')}),text:run.length===1&&run[0].manual&&isFinite(run[0].until)?T('r_until',{t:rocO2Time(L,run[0].until)}):run.map(function(o){return isFinite(o.hum)?Math.round(o.hum)+'\u00a0%':'';}).filter(Boolean).join(', ')+', '+rocApSmall(T('r_stop',{p:M.stop})),color:'var(--roc-active-c)',active:true,tap:tap};
  const wet=M.rooms.filter(function(o){return isFinite(o.hum)&&o.hum>M.start;}).sort(function(a,b){return b.hum-a.hum;});
  if(!wet.length)return null;
  return{title:T('r_hum',{r:wet.map(function(o){return M.low(o.name);}).join(', ')}),text:Math.round(wet[0].hum)+'\u00a0%, '+rocApSmall(wet[0].msg.replace(T('m_hum'),'').trim()||wet[0].status),color:'var(--roc-cold-c)',active:true,tap:tap};
}
// ---- the panel ----
// the boxes of a detail in a wide panel, shared with the water panel (8.11.0)
const ROC_AP_BOX='.ap-bk{flex:none;width:46px;height:46px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:inherit;font:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;}.ap-bk[hidden],.ap-g[hidden],.ap-d[hidden]{display:none!important;}.ap-bk ha-icon{--mdc-icon-size:26px;}'
  +'.ap-d{display:grid;gap:12px;}.ap-b{background:rgba(255,255,255,.045);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:16px;min-width:0;}.ap-b h4{margin:0;font-size:19px;line-height:1.25;font-weight:600;}.ap-b p{margin:0;font-size:15px;line-height:1.4;color:#d5dae0;}.ap-b .ct p{margin-top:7px;font-size:14px;color:#aab2bd;}.ap-b p.mu{color:#aab2bd;}.ap-b p.warn{color:var(--roc-active-c);}'
  +'.ap-b .pc{display:flex;align-items:center;gap:16px;}.ap-b .pc img{height:128px;width:auto;max-width:45%;object-fit:contain;display:block;}.ap-b .pc ha-icon{--mdc-icon-size:64px;color:#aab2bd;}.ap-b .pc b{display:block;font-size:46px;line-height:1;font-weight:700;letter-spacing:-.03em;white-space:nowrap;}.ap-b .pc b small{font-size:20px;font-weight:500;letter-spacing:0;color:#aab2bd;margin-left:3px;}.ap-b .pc span{font-size:15px;font-weight:500;color:#aab2bd;}.ap-b .pc span.on{color:var(--roc-active-c);}.ap-b .pc span.bad{color:#ff9d93;}'
  +'.ap-bt{min-height:50px;border:0;border-radius:13px;background:rgba(255,255,255,.09);color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer;padding:6px 12px;}.ap-bt.on{background:var(--roc-active-c);color:#1a1206;}.ap-bt.end{margin-top:auto;}.ap-two{display:flex;gap:8px;margin-top:auto;}.ap-two .ap-bt{flex:1 1 0;min-width:0;}.ap-bt[disabled]{opacity:.45;cursor:default;}.ap-kv{display:flex;flex-direction:column;}.ap-kv>div{display:flex;justify-content:space-between;gap:14px;min-height:44px;align-items:center;border-top:1px solid rgba(255,255,255,.09);font-size:16px;}.ap-kv>div:first-child{border-top:0;}.ap-kv span{color:#aab2bd;}.ap-kv b{font-weight:600;text-align:right;}.ap-kv b.ok{color:#8fd0a5;}.ap-kv b.bad{color:#ff9d93;}'
  +'@container (min-width:820px){.ap-d{grid-template-columns:minmax(200px,.72fr) minmax(0,1.6fr) minmax(250px,1fr);}.ap-b{padding:18px;}.ap-b .pc{flex-direction:column-reverse;align-items:flex-start;}.ap-b .pc img{height:var(--ap-ph,210px);max-width:100%;align-self:center;}}';
const ROC_AP_CSS=ROC_CT_CSS+'.roc-ap .ap-g{display:grid;gap:12px;}.ap-task{background:#3a2a12;border-radius:14px;padding:4px 6px 4px 16px;margin-bottom:12px;}.ap-task>div{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;font-size:15px;}.ap-task b{font-weight:600;}.ap-task span{color:#dcc7a4;}.ap-task button{flex:none;min-height:46px;padding:0 14px;border:0;border-radius:12px;background:none;color:var(--roc-active-c);font:inherit;font-weight:600;cursor:pointer;}.ap-task ol{margin:0 10px 12px 0;padding-left:20px;font-size:15px;line-height:1.5;color:#f1e6d3;}'
  +'.ap-task.bad{background:#3b1f1f;}.ap-task.bad span{color:#eec0bc;}'
  +'.ap-rs{display:grid;gap:12px;min-width:0;}.ap-r{background:rgba(255,255,255,.045);border-radius:14px;padding:14px;display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:10px 14px;align-items:center;min-width:0;}.ap-r .pic{width:76px;height:104px;display:flex;align-items:center;justify-content:center;}.ap-r .pic img{max-width:100%;max-height:100%;object-fit:contain;display:block;}.ap-r .pic ha-icon{--mdc-icon-size:46px;color:var(--roc-text-2-c);}.ap-r.on .pic ha-icon{color:var(--roc-active-c);}'
  +'.ap-r h4{margin:0;font-size:19px;line-height:1.25;font-weight:600;overflow-wrap:anywhere;}.ap-r .st{font-size:15px;color:#aab2bd;font-weight:500;}.ap-r.on .st{color:var(--roc-active-c);}.ap-r.bad .st{color:#ff9d93;}.ap-r.quiet .st{color:#b3adff;}.ap-r .h{font-size:42px;line-height:1;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap;}.ap-r .h small{font-size:20px;font-weight:500;letter-spacing:0;color:#aab2bd;margin-left:3px;}'
  +'.ap-r>.sc,.ap-r>p,.ap-r>.bt{grid-column:1/-1;}.ap-r p{margin:0;font-size:15px;line-height:1.4;color:#d5dae0;}.sc .b{position:relative;display:flex;gap:3px;height:8px;}.sc .b i{border-radius:3px;}.sc .b u{position:absolute;top:-6px;width:12px;height:12px;margin-left:-10px;border-radius:50%;background:#fff;border:4px solid #1c2026;}.sc .w{display:flex;gap:3px;margin-top:6px;font-size:13px;line-height:1.3;color:#aab2bd;}.sc .w span:last-child{text-align:right;}.sc .w span:nth-child(2){text-align:center;}'
  +'.ap-r .bt{display:flex;gap:8px;}.ap-r .bt button{flex:1 1 0;min-width:0;min-height:50px;border:0;border-radius:13px;background:rgba(255,255,255,.09);color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer;}.ap-r .bt button.on{background:var(--roc-active-c);color:#1a1206;}.ap-r .bt button[disabled]{opacity:.45;cursor:default;}'
  +'.ap-q{background:rgba(255,255,255,.045);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0;}.ap-q h4{margin:0;font-size:19px;line-height:1.25;font-weight:600;display:flex;align-items:center;gap:8px;}.ap-q h4 ha-icon{--mdc-icon-size:21px;color:#b3adff;}.ap-q p{margin:0;font-size:15px;line-height:1.4;color:#aab2bd;}.ap-q p.v{color:#b3adff;}.ap-q p.n{color:var(--roc-active-c);}'
  +'.ap-tl{position:relative;padding-top:34px;}.ap-tl .q{position:absolute;top:0;height:28px;border-radius:8px;background:#6a62d4;}.ap-tl.no .q{background:none;box-sizing:border-box;border:2px dashed #6a62d4;}.ap-tl .bar{position:relative;display:block;height:8px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.14);}.ap-tl .bar i{position:absolute;top:0;bottom:0;}.ap-tl .now{position:absolute;top:0;height:46px;width:2px;background:#fff;}.ap-tl .l{display:flex;justify-content:space-between;margin-top:6px;font-size:13px;color:#aab2bd;}'
  +'.ap-ts{display:flex;gap:8px;}.ap-ts>div{flex:1 1 0;min-width:0;background:rgba(255,255,255,.05);border-radius:13px;padding:5px;display:flex;align-items:center;justify-content:space-between;text-align:center;}.ap-ts button{flex:none;width:44px;height:46px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:inherit;font:inherit;font-size:22px;cursor:pointer;}.ap-ts small{display:block;font-size:13px;line-height:1.2;color:#aab2bd;}.ap-ts b{font-size:18px;font-weight:600;font-variant-numeric:tabular-nums;}'
  +'.ap-sw{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;border:0;border-top:1px solid rgba(255,255,255,.09);background:none;color:inherit;font:inherit;font-size:16px;cursor:pointer;padding:0;text-align:left;}.ap-sw i{flex:none;width:50px;height:30px;border-radius:15px;background:#4a525d;padding:3px;box-sizing:border-box;}.ap-sw i::before{content:"";display:block;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s;}.ap-sw[aria-checked=true] i{background:#7a72e6;}.ap-sw[aria-checked=true] i::before{transform:translateX(20px);}'
  +'.ap-r .st small{font-size:inherit;color:#aab2bd;margin-left:4px;white-space:nowrap;}.ap-b .pc .t{position:relative;flex:1 1 auto;min-width:0;}.ap-b .pc .pw{position:absolute;top:0;right:0;text-align:right;font-size:22px;line-height:1.25;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;}.ap-b .pc .pw small{display:block;font-size:14px;font-weight:500;color:#aab2bd;}'
  +'.ap-r p.warn{color:var(--roc-active-c);}.ap-r .bt button.ic{flex:0 0 54px;display:flex;align-items:center;justify-content:center;}.ap-r .bt ha-icon{--mdc-icon-size:22px;}'
  +ROC_AP_BOX
  +'@container (min-width:820px){.roc-ap .ap-g.q{grid-template-columns:minmax(0,1fr) minmax(300px,350px);gap:14px;}.ap-rs{grid-template-columns:repeat(auto-fit,minmax(230px,1fr));}.ap-r{grid-template-columns:minmax(0,1fr) minmax(0,46%);grid-template-rows:auto 1fr auto auto auto;padding:18px;gap:0 8px;align-items:start;}.ap-r .pic{grid-column:2;grid-row:1/3;width:100%;height:min(232px,var(--ap-h,232px));align-items:flex-end;justify-content:flex-end;}.ap-r .n{grid-column:1;grid-row:1;}.ap-r .h{grid-column:1;grid-row:2;align-self:end;font-size:60px;}.ap-b .pc .t{flex:none;align-self:stretch;}.ap-r .h small{font-size:24px;}.ap-r>.sc{margin-top:16px;}.ap-r>p{margin:14px 0;min-height:42px;}}';
// The frame of a wide section panel: the head, the body, closing, focus. `kind` says whose it is
// (air, water), so that one slot, one key handler and one timer serve them all (8.11.0).
function rocWsOpen(card,sec,kind,ttl,css,body,fn){
  rocApClose(card);[['_hp',rocHpClose],['_heat',rocHcClose],['_lc',rocLcClose],['_xp',rocXpClose],['_hs',rocHsClose],['_ad',rocAdClose]].forEach(function(x){if(card[x[0]])x[1](card);});
  if(card._sectionOpen)card._closeSection();
  const wrap=card.shadowRoot&&card.shadowRoot.querySelector('.wrap');if(!wrap)return null;
  const lang=rocHcLang(card._hass);
  const bd=document.createElement('div');bd.className='roc-hp-bd';bd.addEventListener('click',function(){rocApClose(card);});
  const el=document.createElement('div');el.className='roc-hp roc-ap roc-ws-'+kind;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',ttl);
  el.innerHTML='<style>'+ROC_HP_CSS+ROC_HD_CSS+css+'</style><div class="hp-hd"><button class="ap-bk" data-ap="back" aria-label="'+rocHcEsc(rocApT(lang,'back'))+'" hidden><ha-icon icon="mdi:chevron-left"></ha-icon></button><div><h3 data-ap-h></h3><p data-ap-x></p></div><button class="hp-x" data-ap="close" aria-label="'+rocHcEsc(rocApT(lang,'close'))+'">×</button></div>'+body;
  el.addEventListener('click',function(e){
    const c=e.target.closest&&e.target.closest('button[data-ct]');
    if(c&&!c.disabled){rocApCtl(card,c.getAttribute('data-ct'),c.getAttribute('data-ce'),c.getAttribute('data-cv'));return;}
    const b=e.target.closest&&e.target.closest('[data-ap]');if(b&&!b.disabled)rocApClick(card,b.getAttribute('data-ap'),b.getAttribute('data-v'),b.getAttribute('data-h'));
  });
  el.addEventListener('change',function(e){const c=e.target;if(c&&c.getAttribute&&c.getAttribute('data-ct')==='select')rocApCtl(card,'select',c.getAttribute('data-ce'),c.value);});
  let rf=null;try{rf=card.shadowRoot.activeElement;}catch(_){}
  rocPanelAttach(card,wrap,bd,el);
  card._ap={el:el,bd:bd,id:sec.id,kind:kind,fn:fn||null,tpl:{},un:[],pick:null,how:false,view:null,pend:{},rf:rf};
  el.style.setProperty('--ap-h',Math.max(130,Math.round((wrap.clientHeight||700)*0.94-400))+'px');
  el.style.setProperty('--ap-ph',Math.max(110,Math.min(230,Math.round((wrap.clientHeight||700)*0.94-330)))+'px');
  if(!card._apKey){card._apKey=function(e){if(e.key!=='Escape'||!card._ap)return;if(card._ap.view!=null)rocApClick(card,'back');else rocApClose(card);};document.addEventListener('keydown',card._apKey);}
  rocApUpdate(card);
  card._apT=setInterval(function(){rocApUpdate(card);},30000); // the times in the sentences
  const x=el.querySelector('[data-ap="close"]');if(x)try{x.focus();}catch(_){}
  return card._ap;
}
// the templates a panel shows live only while it is open: P.tpl[template] = its last result
function rocWsTpl(card,P,l){
  l.forEach(function(t){
    if(!rocTmpl(t)||P.tpl[t]!==undefined||!card._hass.connection)return;P.tpl[t]='';
    try{P.un.push(card._hass.connection.subscribeMessage(function(m){P.tpl[t]=m&&m.result!=null?String(m.result).trim():'';if(card._ap===P)rocApUpdate(card);},{type:'render_template',template:t}).catch(function(e){console.warn('[room-overlay-card] template failed:',t,e);return null;}));}catch(_){}
  });
}
function rocApOpen(card,id){
  const sec=rocApSec(card&&card._config,id);if(!sec||!card._hass)return;
  rocWsOpen(card,sec,'air',sec.title||rocApT(rocHcLang(card._hass),'title'),ROC_AP_CSS,'<div data-ap-t></div><div class="ap-g" data-ap-g><div class="ap-rs" data-ap-rs></div><div class="ap-q" data-ap-q hidden></div></div><div class="ap-d" data-ap-d hidden></div>');
}
// a control of the detail: the dehumidifier's own ones, the rest by their entity
function rocApCtl(card,k,id,v){
  const P=card._ap;if(!P)return;
  if(k==='hmode'||k==='htgt'){
    const key=k+id,call=function(s,d){const p=card._hass.callService('humidifier',s,Object.assign({entity_id:id},d));if(p&&p.catch)p.catch(function(e){delete P.pend[key];console.warn('[room-overlay-card] humidifier.'+s+' failed:',(e&&e.message)||e);});};
    P.pend[key]={v:v,at:Date.now()};
    if(k==='hmode')call('set_mode',{mode:v});
    else{clearTimeout(P.pend['#'+key]);P.pend['#'+key]=setTimeout(function(){delete P.pend['#'+key];call('set_humidity',{humidity:+v});},700);}
  }else rocCtClick(card,P.pend,k,id,v);
  rocApUpdate(card);
}
// a view that opens gets the focus on its way back; the one before it on the button that led there
function rocApFocus(P,v0){
  if(P.view===v0)return;const b=P.view!=null?P.el.querySelector('[data-ap="back"]'):P.el.querySelector(P.pick!=null?'[data-ap="run"]':P.kind==='appl'||P.kind==='clean'?'[data-ap="details"][data-v="'+v0+'"]':P.kind==='water'?'[data-ap="details"]':'[data-ap="set"][data-v="'+v0+'"]');if(b)try{b.focus({preventScroll:true});}catch(_){}
}
// writes a fragment and gives the focus back to the button that had it
function rocApHtml(el,h){
  if(!el||el._rocH===h)return;
  let i=-1;const q='button,select';try{const f=el.getRootNode().activeElement;if(f&&el.contains(f))i=[].indexOf.call(el.querySelectorAll(q),f);}catch(_){}
  rocHtml(el,h);
  if(i>=0){const n=el.querySelectorAll(q)[i];if(n)try{n.focus({preventScroll:true});}catch(_){}}
}
function rocApClose(card){
  const P=card&&card._ap;if(!P)return;
  P.un.forEach(function(p){Promise.resolve(p).then(function(u){if(typeof u==='function')u();}).catch(function(){});});P.un=[];
  P.el.remove();P.bd.remove();card._ap=null;clearInterval(card._apT);card._apT=null;
  if(card._apKey){document.removeEventListener('keydown',card._apKey);card._apKey=null;}
  if(P.rf&&P.rf.isConnected&&P.rf.focus)try{P.rf.focus();}catch(_){}
}
function rocApClick(card,k,v,h){
  const P=card._ap;if(!P)return;
  if(P.fn&&k!=='close'){P.fn.click(card,k,v);return;}
  const sec=rocApSec(card._config,P.id),r=sec&&rocApRooms(sec.air)[+v],hass=card._hass,S=hass.states;
  const call=function(d,s,data){const p=hass.callService(d,s,data);if(p&&p.catch)p.catch(function(e){console.warn('[room-overlay-card] '+d+'.'+s+' failed:',(e&&e.message)||e);});return p;};
  if(k==='close'){rocApClose(card);return;}
  const v0=P.view;
  if(k==='how')P.how=!P.how;
  else if(k==='cancel')P.pick=null;
  else if(k==='set'&&r){P.view=+v;P.pick=null;P.el.scrollTop=0;}
  else if(k==='back')P.view=null;
  else if(k==='all'&&r){card._exec({action:'more-info',entity:r.entity});return;}
  else if(k==='off'&&r){if(r.timer&&S[r.timer]&&S[r.timer].state!=='idle')call('timer','cancel',{entity_id:r.timer});call('humidifier','turn_off',{entity_id:r.entity});}
  else if(k==='time'&&r){P.pick=+v;P.view=null;}
  else if(k==='on'&&r){ // like the automation does it; a program that only cleans the air gives way to the drying one
    const st=S[r.entity],m=String(st&&st.attributes&&st.attributes.mode),q=call('humidifier','turn_on',{entity_id:r.entity}),set=function(){call('humidifier','set_mode',{entity_id:r.entity,mode:r.dry_mode});};
    P.pick=null;if(r.dry_mode&&ROC_AP_NODRY.test(m.replace(/[\s-]+/g,'_'))){if(q&&q.then)q.then(set,function(){});else set();}
  }
  else if(k==='run'&&r){ // the timer first: the automation asks it when the dehumidifier comes on
    P.pick=null;const p=call('timer','start',{entity_id:r.timer,duration:('0'+Math.floor(+h)).slice(-2)+':'+('0'+Math.round((+h%1)*60)).slice(-2)+':00'}),go=function(){const st=S[r.entity],q=call('humidifier','turn_on',{entity_id:r.entity});
      // 8.11.0: the program that dries, if another one is chosen
      if(r.dry_mode&&st&&st.attributes&&String(st.attributes.mode)!==String(r.dry_mode)){const set=function(){call('humidifier','set_mode',{entity_id:r.entity,mode:r.dry_mode});};if(q&&q.then)q.then(set,function(){});else set();}};
    if(p&&p.then)p.then(go,function(){});else go();
  }
  else if(k==='quiet'&&r&&r.quiet)call('homeassistant','toggle',{entity_id:r.quiet});
  else if((k==='from'||k==='to')&&sec){
    const a=sec.air,id=k==='from'?a.quiet_from:a.quiet_to,m=rocApMin(S[id]),o=rocApMin(S[k==='from'?a.quiet_to:a.quiet_from]),n=((m+ +h)%1440+1440)%1440;
    if(isFinite(m)&&n!==o)call('input_datetime','set_datetime',{entity_id:id,time:('0'+Math.floor(n/60)).slice(-2)+':'+('0'+n%60).slice(-2)+':00'});
  }
  rocApUpdate(card);rocApFocus(P,v0);
}
// one dehumidifier with all it can be set to: its program, the target humidity, and `controls`
function rocApDetail(card,lang,o,M,P){
  const E=rocHcEsc,T=function(k,v){return E(rocApT(lang,k,v));},hass=card._hass,st=hass.states[o.r.entity],a=st&&st.attributes||{},now=Date.now(),id=o.r.entity;
  const img=o.on&&o.r.image_active||o.r.image,no=o.na||o.tank||(!o.on&&o.win);
  const mode=rocCtPend(P.pend,'hmode'+id,o.mode,now),modes=Array.isArray(a.available_modes)?a.available_modes:[],cont=/^contin/i.test(mode);
  const step=rocHcNum(a.target_humidity_step)>0?rocHcNum(a.target_humidity_step):5,mn=isFinite(rocHcNum(a.min_humidity))?rocHcNum(a.min_humidity):30,mx=isFinite(rocHcNum(a.max_humidity))?rocHcNum(a.max_humidity):80,tg=rocHcNum(rocCtPend(P.pend,'htgt'+id,a.humidity,now));
  const L=rocCtList(o.r.controls),blk=L.filter(function(c){return!/^(switch|input_boolean|light|lock)\./.test(c.entity);}),sw=L.filter(function(c){return blk.indexOf(c)<0;}),X={lang:lang,hass:hass,pend:P.pend,now:now,run:o.on};
  return'<section class="ap-b"><div class="pc">'+(img?'<img src="'+E(img)+'" alt="" draggable="false">':'<ha-icon icon="mdi:air-humidifier"></ha-icon>')+'<div class="t"><b>'+(isFinite(o.hum)?Math.round(o.hum):'–')+'<small>%</small></b><span class="'+(o.cls==='bad'?'bad':o.on?'on':'')+'">'+E(o.status)+'</span>'+(o.pw?'<div class="pw"><small>'+T('use')+'</small>'+E(o.pw)+'</div>':'')+'</div></div>'
      +'<p'+(o.warn?' class="warn"':'')+'>'+E(o.msg)+'</p>'+(o.on?'<button class="ap-bt on end" data-ap="off" data-v="'+o.i+'">'+T('b_off')+'</button>':'<div class="ap-two end"><button class="ap-bt" data-ap="on" data-v="'+o.i+'" title="'+T('t_on')+'"'+(no||!o.std?' disabled':'')+'>'+T('b_on')+'</button>'+(o.time?'<button class="ap-bt" data-ap="time" data-v="'+o.i+'"'+(no?' disabled':'')+'>'+T('b_time')+'</button>':'')+'</div>')+'</section>'
    +'<section class="ap-b">'+(o.na?'<p>'+T('m_na')+'</p>':(modes.length?'<div class="ct"><h5>'+T('pr')+'</h5>'+rocCtSeg(id,'hmode',modes.map(function(m){return[m,rocCtWord(lang,hass,st,'mode',m)];}),mode)+'</div>':'')
      +rocCtAll(blk,X)
      +(isFinite(tg)?'<div class="ct"><h5>'+T('tgt')+'</h5>'+rocCtStep(lang,id,'htgt',tg,'%',mn,mx,step,rocApT(lang,'tgt'))+(cont?'<p>'+T('cont')+'</p>':(tg>M.stop&&!o.nodry?'<p>'+T('tgt_x',{t:Math.round(tg),p:M.stop})+'</p>':''))+'</div>':''))+'</section>'
    +'<section class="ap-b">'+(sw.length?rocCtAll(sw,X):'')+'<button class="ap-bt end" data-ap="all" data-v="'+o.i+'">'+T('all')+'</button></section>';
}
function rocApUpdate(card){
  const P=card._ap;if(!P)return;
  if(!P.el.isConnected){rocApClose(card);return;}
  if(P.fn){P.fn.update(card);return;}
  const sec=rocApSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  const a=sec.air,lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocApT(lang,k,v));},E=rocHcEsc,M=rocApNow(card,sec),q=function(s){return P.el.querySelector(s);};
  const D=P.view!=null?M.rooms[P.view]:null;if(P.view!=null&&!D)P.view=null;
  q('[data-ap="back"]').hidden=!D;q('[data-ap-g]').hidden=q('[data-ap-t]').hidden=!!D;q('[data-ap-d]').hidden=!D;
  rocHtml(q('[data-ap-h]'),E(D?D.name:M.head));rocHtml(q('[data-ap-x]'),E(D?rocApT(lang,'set'):M.sub));
  if(D){rocApHtml(q('[data-ap-d]'),rocApDetail(card,lang,D,M,P));return;}
  rocHtml(q('[data-ap-t]'),M.tasks.map(function(t){
    const f=t.k==='filter';
    return'<div class="ap-task'+(t.k==='err'||t.k==='na'?' bad':'')+'"><div><p style="margin:0"><b>'+E(t.title)+'.</b> <span>'+E(t.text)+'</span></p>'+(f?'<button data-ap="how" aria-expanded="'+P.how+'">'+T(P.how?'how_x':'how')+'</button>':'')+'</div>'
      +(f&&P.how?'<ol><li>'+[T('h1'),T('h2'),T('h3')].concat(t.room.r.filter_note?[E(t.room.r.filter_note)]:[]).join('</li><li>')+'</li></ol>':'')+'</div>';
  }).join(''));
  const hrs=(Array.isArray(a.hours)?a.hours:[]).map(rocHcNum).filter(function(n){return n>0&&n<=24;}).slice(0,4);if(!hrs.length)hrs.push(1,2,4);
  const p0=function(v){return Math.max(0,Math.min(100,(v-30)/50*100));},A=p0(M.stop),B=p0(M.start);
  rocHtml(q('[data-ap-rs]'),M.rooms.map(function(o){
    const pick=P.pick===o.i&&!o.on,img=o.on&&o.r.image_active||o.r.image,no=o.na||o.tank||(!o.on&&o.win);
    return'<section class="ap-r '+o.cls+'"><div class="pic">'+(img?'<img src="'+E(img)+'" alt="" draggable="false">':'<ha-icon icon="mdi:air-humidifier"></ha-icon>')+'</div><div class="n"><h4>'+E(o.name)+'</h4><div class="st">'+E(o.status)+(o.pw?' <small>'+E(o.pw)+'</small>':'')+'</div></div>'
      +'<div class="h">'+(isFinite(o.hum)?Math.round(o.hum):'–')+'<small>%</small></div>'
      +'<div class="sc"><div class="b" aria-hidden="true"><i style="width:'+A+'%;background:#59626d"></i><i style="width:'+(B-A)+'%;background:#58b98a"></i><i style="flex:1;background:#2f7fd1"></i>'+(isFinite(o.hum)?'<u style="left:'+p0(o.hum)+'%"></u>':'')+'</div><div class="w" aria-hidden="true"><span style="width:'+A+'%">'+T('dry')+'</span><span style="width:'+(B-A)+'%">'+T('good')+'</span><span style="flex:1">'+T('humid')+'</span></div></div>'
      +'<p'+(o.warn&&!pick?' class="warn"':'')+'>'+E(pick?rocApT(lang,o.inQuiet?'ask_q':'ask'):(!o.on&&o.win&&!o.na&&!o.tank&&!o.fault?rocApT(lang,'ask_win'):o.msg))+'</p>'
      +'<div class="bt">'+(o.on?'<button class="on" data-ap="off" data-v="'+o.i+'">'+T('b_off')+'</button>':pick?hrs.map(function(h){return'<button data-ap="run" data-v="'+o.i+'" data-h="'+h+'">'+T('h',{n:rocHcFmt(lang,h,h%1?1:0)})+'</button>';}).join('')+'<button data-ap="cancel" aria-label="'+T('cancel')+'">×</button>':'<button data-ap="on" data-v="'+o.i+'" title="'+T('t_on')+'"'+(no||!o.std?' disabled':'')+'>'+T('b_on')+'</button>'+(o.time?'<button data-ap="time" data-v="'+o.i+'"'+(no?' disabled':'')+'>'+T('b_time')+'</button>':''))+(pick?'':'<button class="ic" data-ap="set" data-v="'+o.i+'" aria-label="'+T('set_r',{r:o.name})+'" title="'+T('set')+'"><ha-icon icon="mdi:tune-variant"></ha-icon></button>')+'</div></section>';
  }).join(''));
  const hq=M.hasQ&&M.rooms.some(function(o){return o.r.quiet;}),qe=q('[data-ap-q]');qe.hidden=!hq;q('[data-ap-g]').classList.toggle('q',hq);
  if(!hq)return;
  const sel=M.rooms.filter(function(o){return o.quiet;}),pc=function(m){return Math.round(m/14.4*100)/100+'%';},d=new Date(),n=d.getHours()*60+d.getMinutes();
  const spans=M.qa<M.qb?[[M.qa,M.qb]]:[[0,M.qb],[M.qa,1440]],tar=rocApTariff(card._config,card._hass.states,rocHpHouse(card._hass,card._config));
  const step=function(k,l,m){return'<div><button data-ap="'+k+'" data-h="-30" aria-label="'+T(l)+': '+T('less')+'">−</button><span><small>'+T(l)+'</small><b>'+rocApHm(m)+'</b></span><button data-ap="'+k+'" data-h="30" aria-label="'+T(l)+': '+T('more')+'">+</button></div>';};
  rocHtml(qe,'<h4><ha-icon icon="mdi:weather-night"></ha-icon>'+T('q')+'</h4><p>'+T('q_x')+'</p>'
    +'<div class="ap-tl'+(sel.length?'':' no')+'" aria-hidden="true">'+spans.filter(function(s){return s[1]>s[0];}).map(function(s){return'<span class="q" style="left:'+pc(s[0])+';width:'+pc(s[1]-s[0])+'"></span>';}).join('')
    +'<span class="bar">'+((tar&&tar.segs)||[]).map(function(s){return'<i style="left:'+pc(s[0])+';width:'+pc(s[1]-s[0])+';background:'+(s[2]?'var(--roc-alert-c)':ROC_SC_GOOD)+';opacity:'+(s[2]?1:.62)+'"></i>';}).join('')+'</span><span class="now" style="left:'+pc(n)+'"></span><div class="l"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>'
    +'<div class="ap-ts">'+step('from','from',M.qa)+step('to','to',M.qb)+'</div>'
    +'<div>'+M.rooms.filter(function(o){return o.r.quiet;}).map(function(o){return'<button class="ap-sw" role="switch" aria-checked="'+o.quiet+'" data-ap="quiet" data-v="'+o.i+'">'+E(o.name)+'<i></i></button>';}).join('')+'</div>'
    +'<p class="'+(sel.length?'v':'n')+'">'+(sel.length?T('q_on',{a:rocApHm(M.qa),b:rocApHm(M.qb),r:sel.map(function(o){return M.low(o.name);}).join(', ')}):T('q_none'))+'</p>');
}
// ---- the dock as a list of pictures (overview.dock.items) ----
const ROC_DK_CSS=".roc-ov-dock.pics{grid-template-columns:repeat(var(--roc-dk,4),minmax(0,1fr))!important;gap:6px!important;padding:6px!important;}.roc-ov-dock.pics .ico{height:104px!important;padding:9px 4px 8px!important;box-sizing:border-box!important;border-radius:11px!important;justify-content:space-between!important;gap:4px!important;background:rgba(255,255,255,.045)!important;overflow:hidden;}.roc-ov-pm .roc-ov-dock.pics .ico{height:82px!important;padding:7px 3px 6px!important;}"
  +".roc-ov-dock.pics .im{flex:none;height:62px;max-width:100%;display:flex;align-items:center;justify-content:center;pointer-events:none;}.roc-ov-pm .roc-ov-dock.pics .im{height:47px;}.roc-ov-dock.pics .im img{max-width:100%;height:100%;object-fit:contain;display:block;}.roc-ov-dock.pics .im img[hidden]{display:none;}.roc-ov-dock.pics .lb{flex:none;font-size:14px!important;line-height:18px!important;font-weight:500;}.roc-ov-pm .roc-ov-dock.pics .lb{font-size:13px!important;}.roc-ov-dock.pics.sm .lb{font-size:12px!important;letter-spacing:-.2px;}.roc-ov-dock.pics.sm .ico{padding-left:1px!important;padding-right:1px!important;}.roc-ov-dock.pics .ico-badge,.roc-ov-dock.pics .ico-ring{display:none!important;}"
  +".roc-ov-dock.pics .ico.run{background:#2b2418!important;}.roc-ov-dock.pics .ico.run .lb,.roc-ov-dock.pics .ico.run ha-icon{color:var(--roc-active-c)!important;}.roc-ov-dock.pics .dot{position:absolute;top:8px;right:10px;width:10px;height:10px;border-radius:50%;background:var(--roc-active-c);}.roc-ov-dock .ico[hidden],.roc-ov-dock.pics .dot[hidden]{display:none!important;}"
  // 8.16.1: a page with little height, a phone — the picture beside its name, in one low line (rocOvDockFit); where the names do not fit, above it and smaller
  +".roc-ov-dock.pics.line.line{display:flex!important;flex-wrap:nowrap!important;gap:5px!important;padding:5px!important;}.roc-ov-dock.pics.line.line .ico{flex:1 0 auto;flex-direction:row!important;height:44px!important;padding:0 4px!important;gap:5px!important;justify-content:center!important;}.roc-ov-dock.pics.line.line .im{width:24px;height:33px;}.roc-ov-dock.pics.line.line .im ha-icon{--mdc-icon-size:24px!important;}.roc-ov-dock.pics.line.line .lb{max-width:none;letter-spacing:-.1px;}.roc-ov-dock.pics.line.line .dot{top:5px;right:5px;width:8px;height:8px;}"
  +".roc-ov-dock.pics.low.low .ico{height:58px!important;padding:5px 2px 3px!important;gap:1px!important;}.roc-ov-dock.pics.low.low .im{height:31px;}.roc-ov-dock.pics.low.low .im ha-icon{--mdc-icon-size:26px!important;}"
  // 8.16.2: a tablet held upright with height to spare (rocOvDockGrow)
  +".roc-ov-dock.pics.big.big .ico{height:var(--roc-dh)!important;padding:10px 4px 9px!important;}.roc-ov-dock.pics.big.big .im{height:calc(var(--roc-dh) - 45px);}.roc-ov-dock.pics.big.big .im ha-icon{--mdc-icon-size:calc(var(--roc-dh) - 55px)!important;}.roc-ov-dock.pics.big.big .lb{font-size:15px!important;line-height:20px!important;}"
  // …and on its side: the column scrolls, nothing lies over anything
  +"@media (max-height:440px) and (orientation:landscape){.roc-ov-left.roc-ov2{overflow-y:auto!important;scrollbar-width:none;}.roc-ov-left.roc-ov2>*{flex-shrink:0!important;}.roc-ov-left.roc-ov2>.roc-ovs{overflow:visible!important;}}"
  // the rows with something to do: a card each, above the other rows
  +".roc-ovs.tasks{background:none!important;border-radius:0!important;overflow:visible!important;display:flex;flex-direction:column;gap:8px;}.roc-ovs.tasks:not(:has(.roc-ovs-r:not([hidden]))){display:none;}.roc-ovs.tasks .roc-ovs-r{border:0!important;border-radius:14px;background:#3a2a12;}.roc-ovs.tasks .roc-ovs-r .s span{color:#dcc7a4;}";
// 8.17.0: an item for some screens only. A phone is a screen under 600 px on its shorter side, `large` anything else;
// a tablet held upright has the phone's profile, so portrait / landscape alone cannot tell them apart. (pure)
function rocDkAt(prof,w,h){return{prof:prof,phone:w>0&&h>0&&Math.min(w,h)<600};}
function rocDkOn(x,at){const m=x&&x.media;if(!at||!m||m==='all')return true;return m==='phone'?at.phone:(m==='large'?!at.phone:m===at.prof);}
// `at` leaves out the items of other screens; without it all of them (the entities to follow)
function rocDkItems(cAll,dk,at){
  if(!dk||typeof dk!=='object'||!Array.isArray(dk.items))return[];
  const secs=Array.isArray(cAll.sections)?cAll.sections:[],ok=rocOvLenses(cAll,{lenses:ROC_OV_LENSES});
  return dk.items.map(function(x){
    if(!x||typeof x!=='object'||!rocDkOn(x,at))return null;
    if(x.section){const s=secs.find(function(q){return q&&q.id===x.section;});return s?{x:x,id:'__ovdock_'+s.id,sec:s,icon:x.icon||s.icon||'mdi:view-dashboard',name:x.name||s.title||s.id,tap:{action:'open-section',section:s.id}}:null;}
    const l=String(x.lens||'');return ok.indexOf(l)>=0?{x:x,id:'__ovlens_'+l,lens:l,icon:x.icon||ROC_LENSES[l].icon,name:x.name||'',tap:rocOvLensAction(l)}:null;
  }).filter(Boolean);
}
function rocDkHtml(card,items,lang){
  const S=(card._hass&&card._hass.states)||{};
  return items.map(function(o,i){
    const nm=o.name||rocOvLensName(lang,o.lens),im=o.x.image||o.x.image_active;
    return'<div class="ico ico-chip" data-ico="'+escA(o.id)+'" data-dki="'+i+'"'+(!o.x.visible||evalCond(o.x.visible,S)?'':' hidden')+' tabindex="0" role="button" aria-label="'+escA(nm)+'" title="'+escA(nm)+'" style="position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;">'
      +'<span class="im">'+(im?'<img data-a src="'+escA(o.x.image||im)+'" alt="" draggable="false">'+(o.x.image_active&&o.x.image?'<img data-b data-src="'+escA(o.x.image_active)+'" alt="" draggable="false" hidden>':''):rocLensIconHtml(o.id,o.icon,'34px'))+'</span>'
      +'<span class="lb">'+escA(nm)+'</span><span class="dot" hidden></span><span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span></div>';
  }).join('');
}
function rocCondIds(c,add){const l=[c];while(l.length){const x=l.pop();if(Array.isArray(x))l.push.apply(l,x);else if(x&&typeof x==='object'){if(x.entity)add(x.entity,x.attribute);if(x.and)l.push(x.and);if(x.or)l.push(x.or);}}}
function rocDkIds(cAll,dk,add){
  rocDkItems(cAll,dk).forEach(function(o){
    ['visible','active','attention'].forEach(function(k){if(o.x[k]&&typeof o.x[k]==='object')rocCondIds(o.x[k],add);});
    if(o.sec&&o.sec.cleaning)(Array.isArray(o.sec.cleaning.vacuums)?o.sec.cleaning.vacuums:[]).forEach(function(q){const e=typeof q==='string'?q:q&&q.entity;if(e)add(e);}); // 8.13.0
    else if(o.sec&&o.sec.appliances)rocAaIds(rocAaItems(o.sec)).forEach(function(id){add(id);}); // 8.12.0
    else if(o.sec&&o.sec.water)rocWpIds(o.sec.water).forEach(function(id){add(id);}); // 8.11.0
    else if(o.sec&&!o.sec.air&&!o.x.active)(o.sec.tiles||[]).forEach(function(t){if(t&&t.entity&&t.active_state!==undefined)add(t.entity);});
    if(o.lens==='heating')rocHpRooms(cAll,rocFpCfgAny(cAll,-1)).forEach(function(r){add(r.entity,'hvac_action');});
  });
}
// of several devices the one whose picture the item shows: the first that runs, else that needs somebody, else that has finished (pure)
function rocDkShown(devs){return devs.length<2?null:devs.find(function(d){return d.run;})||devs.find(function(d){return d.want;})||devs.find(function(d){return d.done;})||null;}
// which items show, which run (their animated picture), which want something — on every state update of the page
function rocDkPaint(card){
  const d=card.shadowRoot&&card.shadowRoot.querySelector('.roc-ov-dock.pics');if(!d||!card._hass)return;
  const cAll=card._config,ov=rocOvCfg(cAll,card._roomIdx),S=card._hass.states,items=rocDkItems(cAll,ov&&ov.dock,card._dkAt);let moved=false;
  items.forEach(function(o,i){
    const el=d.querySelector('[data-dki="'+i+'"]');if(!el)return;
    const show=!o.x.visible||evalCond(o.x.visible,S);if(el.hidden===show){el.hidden=!show;moved=true;}
    if(!show)return;
    let run=false,att=false,devs=null;
    if(o.sec&&o.sec.air){const N=rocApNow(card,o.sec);devs=N.rooms.map(function(r){return{q:r.r,run:r.on,want:N.tasks.some(function(t){return t.room===r;})};});}
    else if(o.sec&&o.sec.cleaning)devs=rocCvData(card,o.sec,Date.now()).vacs.map(function(x){return{q:x.q,run:x.busy,want:x.s==='err'||x.dockErr||!!x.care};});
    else if(o.sec&&o.sec.appliances)devs=rocAaDevs(rocAaItems(o.sec),S,Date.now());
    const some=function(k){return devs.some(function(x){return x[k];});};
    if(o.x.active)run=evalCond(o.x.active,S);
    else if(devs)run=some('run');
    else if(o.sec&&o.sec.water)run=rocWpHeats(o.sec.water,S);
    else if(o.sec)run=(o.sec.tiles||[]).some(function(t){return t&&rocTileActive(t,S[t.entity]);});
    else if(o.lens==='heating')run=rocHpRooms(cAll,rocFpCfgAny(cAll,-1)).some(function(r){const s=S[r.entity];return s&&s.state!=='off'&&s.attributes&&s.attributes.hvac_action==='heating';});
    if(o.x.attention)att=evalCond(o.x.attention,S);else if(devs)att=some('want')||some('done');else if(o.sec&&o.sec.water)att=rocWpBad(o.sec.water,S);
    el.classList.toggle('run',run);const dot=el.querySelector('.dot');if(dot)dot.hidden=!att;
    const a=el.querySelector('img[data-a]'),b=el.querySelector('img[data-b]');
    // 8.25.1: a section with more devices shows the one that runs, in its own pictures; the item's are for when all of them rest
    const w=a?rocDkShown(devs||(o.sec?(o.sec.tiles||[]).map(function(t){return{q:t||{},run:!!t&&rocTileActive(t,S[t.entity])};}):[])):null,own=w&&!!w.run===run?(run&&w.q.image_active)||w.q.image||'':'';
    const src=function(m,u){if(u&&m.getAttribute('src')!==u)m.src=u;};
    if(a&&!(b&&run))src(a,own||o.x.image||o.x.image_active);
    if(b){if(run)src(b,own||b.getAttribute('data-src'));b.hidden=!run;if(a)a.hidden=run;} // the animation is fetched when it is first needed
  });
  if(moved){rocOvDockFit(card);if(card._profile!=='portrait')rocScRoom(card);}
}
