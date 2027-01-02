// ---- The panel for appliances (8.12.0) -----------------------------------------------------------
// `sections[].appliances` turns a section into a wide panel: a card per appliance, and behind "Details" its
// programmes, a time line of the programme over the low and high tariff, and when it should start:
//   now     at once
//   cheap   as soon as its heating fits into the low tariff (programs[].heat, minutes from the start)
//   all     as soon as the whole programme does
//   time    at a time of his own
// The card works out the time; a script (`start`) does it — with the appliance's own delayed start or with a helper.
// While it runs, the same line shows how far it is. rocAaModel, rocAaPlan and the drawing are pure.
const ROC_AA_STR={
  en:{title:'Appliances',idle:'The appliances rest',h_run:'{n} is running',h_wait:'{n} is waiting',
    s_off:'Off',s_ready:'Ready',s_run:'Running',s_wait:'Waiting',s_fin:'Done',s_act:'Needs you',s_err:'Error',s_na:'Not responding',s_pause:'Paused',
    m_run:'Done at about {t}.',m_wait_t:'Starts tomorrow at {a}, done about {b}.',m_wait:'Starts at {a}, done at about {b}.',m_wait0_t:'Starts tomorrow at {a}.',m_wait0:'Starts at {a}.',m_door:'The door is open.',m_fin:'You can empty it.',m_act:'Have a look at it.',m_na:'Check the plug and the Wi-Fi.',
    more:'Details',open:'Open',on:'Turn on',off:'Turn off',prog:'Program',opts:'More options',opts_x:'Fewer options',care:'Care',
    now:'Now',cheap:'Good value',all:'All cheap',time:'At a time',range:'{a} to {b}',len_m:'measured',len_a:'the appliance\'s estimate',left:'left',nolen:'The length of this program is not known yet.',
    lg_heat:'heating',lg_rest:'the rest',lg_done:'done',lg_low:'low tariff',lg_high:'high tariff',
    ok_all:'The whole program runs in the low tariff.',ok_heat:'The heating runs in the low tariff.',bad_heat:'{n} min of the heating fall into the high tariff.',bad_len:'{n} min fall into the high tariff.',no_all:'The whole program does not fit into the low tariff within twelve hours, so the heating decides.',est:'After midnight it counts with today\'s times.',
    go:'Start now',go_at_t:'Start tomorrow at {t}',go_at:'Start at {t}',cancel:'Cancel the start',sent:'Sent…',close:'Close the door, then it can start.',close_now:'Close the door and it starts at once.',close_at_t:'Close the door and it starts tomorrow at {t}.',close_at:'Close the door and it starts at {t}.',remote:'Press Remote Start on the appliance, then it can be started from here.',prev:'This is how it would go. The program is chosen once it is on.',pick:'Choose a program to see when it would run.',
    less:'A quarter of an hour earlier',mores:'A quarter of an hour later',all_x:'All about the appliance',r_fin:'Done: {n}',r_act:'Check: {n}',r_w_t:'{n} tomorrow at {t}',r_w:'{n} at {t}',r_wd:'Done at {t}',aria:'The program from {a} to {b}'},
  cs:{title:'Spotřebiče',idle:'Spotřebiče stojí',h_run:'{n} běží',h_wait:'{n} čeká na svůj čas',
    s_off:'Vypnuto',s_ready:'Připraveno',s_run:'Běží',s_wait:'Čeká',s_fin:'Hotovo',s_act:'Potřebuje tě',s_err:'Chyba',s_na:'Nehlásí se',s_pause:'Pozastaveno',
    m_run:'Hotovo asi v {t}.',m_wait_t:'Začne zítra v {a}, hotovo asi v {b}.',m_wait:'Začne v {a}, hotovo asi v {b}.',m_wait0_t:'Začne zítra v {a}.',m_wait0:'Začne v {a}.',m_door:'Dvířka jsou otevřená.',m_fin:'Můžeš to vyndat.',m_act:'Zkontroluj spotřebič.',m_na:'Zkontroluj zásuvku a Wi-Fi.',
    more:'Podrobnosti',open:'Otevřít',on:'Zapnout',off:'Vypnout',prog:'Program',opts:'Další volby',opts_x:'Méně voleb',care:'Péče',
    now:'Hned',cheap:'Výhodně',all:'Celé levně',time:'V určitý čas',range:'{a} až {b}',len_m:'podle měření',len_a:'odhad spotřebiče',left:'zbývá',nolen:'Délku tohohle programu zatím neznám.',
    lg_heat:'ohřev',lg_rest:'zbytek programu',lg_done:'hotovo',lg_low:'levný proud',lg_high:'drahý proud',
    ok_all:'Celý program proběhne v levném proudu.',ok_heat:'Ohřev proběhne v levném proudu.',bad_heat:'{n} min ohřevu spadne do drahého proudu.',bad_len:'{n} min spadne do drahého proudu.',no_all:'Celý program se v příštích 12 hodinách do levného proudu nevejde, rozhoduje proto ohřev.',est:'Po půlnoci počítám s dnešními časy.',
    go:'Spustit hned',go_at_t:'Spustit zítra v {t}',go_at:'Spustit v {t}',cancel:'Zrušit start',sent:'Posláno…',close:'Zavři dvířka, pak půjde spustit.',close_now:'Zavři dvířka a hned začne.',close_at_t:'Zavři dvířka a začne zítra v {t}.',close_at:'Zavři dvířka a začne v {t}.',remote:'Zmáčkni na spotřebiči Remote Start, pak půjde spustit odsud.',prev:'Takhle by to vyšlo. Program se zvolí, až spotřebič zapneš.',pick:'Vyber program a ukáže se, kdy to vyjde.',
    less:'O čtvrt hodiny dřív',mores:'O čtvrt hodiny později',all_x:'Všechno o spotřebiči',r_fin:'Hotovo: {n}',r_act:'Zkontroluj: {n}',r_w_t:'{n} zítra v {t}',r_w:'{n} v {t}',r_wd:'Hotovo v {t}',aria:'Program od {a} do {b}'},
};
function rocAaT(lang,k,v){const t=ROC_AA_STR[lang]||ROC_AA_STR.en;let s=t[k]!=null?t[k]:ROC_AA_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
// tomorrow has to be said: a bare 13:40 in the afternoon reads like a start that was missed (8.34.1)
function rocAaTmr(t,now){const d=new Date(now);d.setHours(24,0,0,0);return t>=d.getTime();}
function rocAaSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.appliances&&typeof s.appliances==='object'&&(id?s.id===id:true);})||null;}
function rocAaItems(sec){const a=sec&&sec.appliances,l=Array.isArray(a)?a:(a&&a.items);return(Array.isArray(l)?l:[]).filter(function(q){return q&&typeof q==='object'&&q.state;});}
function rocAaIds(items){const o=[];items.forEach(function(q){['state','power','door','waiting','planned','remaining'].forEach(function(k){if(typeof q[k]==='string'&&q[k])o.push(q[k]);});});return o;}
// ----- the tariff as spans of high in ms (pure) ----------------------------------------------------
// today's schedule, repeated: tomorrow's is not known, and the sentence says so
function rocAaHighs(segs,now,to){
  const o=[];if(!segs)return o;const d=new Date(now);d.setHours(0,0,0,0);
  for(let k=-1;k<4;k++){
    const m=new Date(d);m.setDate(m.getDate()+k);const t0=m.getTime();if(t0>to)break;
    segs.forEach(function(s){if(!s[2])return;const a=t0+s[0]*60000,b=t0+s[1]*60000,l=o[o.length-1];if(l&&a<=l[1])l[1]=Math.max(l[1],b);else o.push([a,b]);});
  }
  return o;
}
function rocAaOver(H,a,b){return H.reduce(function(n,h){return n+Math.max(0,Math.min(b,h[1])-Math.max(a,h[0]));},0);}
// when to start; min: the programme's and its heating's minutes. `all` waits twelve hours at most: the end of a programme is drying, and
// a day's wait for a few minutes of it is worth nothing. null = it does not fit by then (only for `all`)
const ROC_AA_WAIT=12*36e5;
function rocAaPlan(mode,now,len,heat,H,at){
  if(mode==='now'||!H.length&&mode!=='time')return now;
  if(mode==='time')return Math.max(now,at||now);
  const need=((mode==='all'?len:heat)||0)*60000+60000,c=[now].concat(H.map(function(h){return h[1];}).filter(function(t){return t>now&&t<now+(mode==='all'?ROC_AA_WAIT:86400000);}));
  const t=c.find(function(x){return rocAaOver(H,x,x+need)===0;});
  if(t!=null)return t;
  if(mode==='all')return null;
  return rocAaOver(H,now,now+60000)?(c[1]||now):(c[1]||now); // longer than any low tariff: at least from its beginning
}
// ----- what an appliance does (pure) ---------------------------------------------------------------
const ROC_AA_MODES=['now','cheap','all','time'];
function rocAaModeOf(st){ // an input_select with the modes, in words of any language the card knows
  const v=String(st&&st.state||'').toLowerCase();if(!v)return'';
  return ROC_AA_MODES.find(function(m){return m===v||Object.keys(ROC_AA_STR).some(function(l){return ROC_AA_STR[l][m].toLowerCase()===v;});})||'';
}
function rocAaModeOpt(st,m){return((st&&st.attributes&&st.attributes.options)||[]).find(function(o){return rocAaModeOf({state:o})===m;})||'';}
function rocAaDate(st){if(!st)return NaN;const t=Date.parse(String(st.state).replace(' ','T'));return t>86400000*365?t:NaN;}
function rocAaModel(lang,q,S,now){
  const T=function(k,v){return rocAaT(lang,k,v);},st=S[q.state],raw=String(st&&st.state||'').toLowerCase(),at=st&&st.attributes||{},on=function(id){return!!(id&&S[id]&&S[id].state==='on');};
  const o={q:q,name:String(q.name||at.friendly_name||q.state),kind:'',start:NaN,end:NaN,left:NaN,door:false,remote:true,p:NaN};
  const act=q.active_state!=null?[].concat(q.active_state).map(function(x){return String(x).toLowerCase();}):null,ds=q.door&&S[q.door]?String(S[q.door].state):'';
  o.door=ds==='on'||ds==='open'||ds==='ajar';o.remote=!(q.remote&&S[q.remote]&&S[q.remote].state==='off');
  const off=q.power&&S[q.power]&&S[q.power].state==='off';
  o.kind=on(q.waiting)||/^(delayedstart|delayed_start|appointing)$/.test(raw)?'wait'
    :!st||raw==='unavailable'||raw==='unknown'?'na'
    :(act?act.indexOf(raw)>=0:/^(run|running|on|cooking|heating|preheat|preheating|washing|drying|hold)$/.test(raw))?'run'
    :/^pause/.test(raw)?'pause':off||/^(off|inactive|standby|idle)$/.test(raw)?'off'
    :/^(finished|done|complete|completed|cooking_end|end)$/.test(raw)?'fin'
    :/^(actionrequired|action_required|pull_out)$/.test(raw)?'act':/^(error|aborting|fault)$/.test(raw)?'err':'ready';
  // the programme: the one the appliance has chosen
  const L=(Array.isArray(q.programs)?q.programs:[]).filter(function(p){return p&&p.name;}),sel=q.program&&S[q.program]?String(S[q.program].state):'';
  o.programs=L;o.cur=sel?L.findIndex(function(p){return p.active?evalCond(p.active,S):String(p.option||'')===sel;}):-1;
  if(o.cur<0&&sel)o.cur=L.findIndex(function(p){return String(p.option||'')===sel;});
  o.live=o.kind==='ready'?rocO2Left(S[q.duration||q.remaining],now):NaN;
  if(o.kind==='run'||o.kind==='pause'){
    const e=rocScEnd(S[q.remaining],now),pr=rocHcNum(q.progress&&S[q.progress]&&S[q.progress].state);
    o.p=isFinite(pr)?Math.max(0,Math.min(100,pr)):NaN;
    if(isFinite(e)&&e>now){
      o.end=e;o.left=(e-now)/60000;const c=Date.parse(st.last_changed||'');
      const g=o.p>=3&&o.p<=97?now-(e-now)*o.p/(100-o.p):NaN;o.start=isFinite(c)&&c<now?(isFinite(g)&&g<c-1200000?g:c):g; // a restart of Home Assistant moves last_changed
      if(!isFinite(o.start)||now-o.start>86400000)o.start=now;
    }
  }else if(o.kind==='wait'){
    const s=rocAaDate(S[q.planned]),p=L[o.cur],len=p&&p.length||NaN,fi=q.finish?rocO2Left(S[q.finish],now):NaN;
    o.start=s>now-120000?s:(isFinite(fi)&&isFinite(len)?now+(fi-len)*60000:NaN);o.end=isFinite(o.start)&&isFinite(len)?o.start+len*60000:(isFinite(fi)?now+fi*60000:NaN);
  }
  const tm=function(t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));},K={off:'s_off',ready:'s_ready',run:'s_run',wait:'s_wait',fin:'s_fin',act:'s_act',err:'s_err',na:'s_na',pause:'s_pause'};
  o.status=T(K[o.kind]);o.cls=o.kind==='run'||o.kind==='wait'||o.kind==='pause'?'on':o.kind==='err'||o.kind==='na'?'bad':o.kind==='act'||o.kind==='fin'?'on':'';
  o.msg=o.kind==='run'&&isFinite(o.end)?T('m_run',{t:tm(o.end)}):o.kind==='wait'&&isFinite(o.start)?(isFinite(o.end)?T('m_wait'+(rocAaTmr(o.start,now)?'_t':''),{a:tm(o.start),b:tm(o.end)}):T('m_wait0'+(rocAaTmr(o.start,now)?'_t':''),{a:tm(o.start)})):o.kind==='fin'?T('m_fin'):o.kind==='act'?T('m_act'):o.kind==='na'?T('m_na'):'';
  if(o.door&&(o.kind==='run'||o.kind==='wait'))o.msg=T('m_door')+(o.msg?' '+o.msg:'');
  return o;
}
function rocAaAll(card,sec){const lang=rocHcLang(card._hass),S=card._hass.states,now=Date.now();return rocAaItems(sec).map(function(q){return rocAaModel(lang,q,S,now);});}
function rocAaDevs(items,S,now){return items.map(function(q){const k=rocAaModel('en',q,S,now).kind;return{q:q,run:k==='run',want:k==='act'||k==='err',done:k==='fin'};});} // for the dock's picture
// the overview's row while nothing runs, but something needs somebody, has finished or waits for its time; null = nothing does
function rocAaRow(X){
  const secs=(Array.isArray(X.cAll.sections)?X.cAll.sections:[]).filter(function(s){return s&&s.appliances;});
  // 8.13.0: first one that needs somebody, then one that has finished
  const all=[];secs.forEach(function(sec){rocAaItems(sec).forEach(function(q){all.push({sec:sec,q:q,o:rocAaModel(X.lang,q,X.hass.states,X.now)});});});
  const w=all.find(function(x){return x.o.kind==='err'||x.o.kind==='act';})||all.find(function(x){return x.o.kind==='fin';});
  if(w)return{title:rocAaT(X.lang,w.o.kind==='fin'?'r_fin':'r_act',{n:w.o.name}),text:w.o.kind==='err'?w.o.status:w.o.msg,color:w.o.kind==='fin'?'var(--roc-active-c)':'var(--roc-alert-c)',active:true,tap:{action:'open-section',section:w.sec.id,item:w.q.id}};
  for(const sec of secs)for(const q of rocAaItems(sec)){
    const o=rocAaModel(X.lang,q,X.hass.states,X.now);if(o.kind!=='wait'||!isFinite(o.start))continue;
    const f=function(t){return rocO2Time(X.lang,new Date(Math.round(t/60000)*60000));};
    return{title:rocAaT(X.lang,'r_w'+(rocAaTmr(o.start,X.now)?'_t':''),{n:o.name,t:f(o.start)}),text:isFinite(o.end)?rocAaT(X.lang,'r_wd',{t:f(o.end)}):'',color:'var(--roc-active-c)',active:true,tap:{action:'open-section',section:sec.id,item:q.id}};
  }
  return null;
}
// ----- the time line (pure) ------------------------------------------------------------------------
// o: {from, to, now, start, end, heat (min), run, highs, small}
function rocAaLine(lang,o){
  const span=o.to-o.from,pc=function(t){return Math.round(Math.max(0,Math.min(100,(t-o.from)/span*100))*100)/100+'%';},wd=function(a,b){return Math.round(Math.max(0,Math.min(o.to,b)-Math.max(o.from,a))/span*10000)/100+'%';},box=function(a,b,c){return'<i style="left:'+pc(a)+';width:'+wd(a,b)+';background:'+c+'"></i>';};
  const has=isFinite(o.start)&&isFinite(o.end)&&o.end>o.start,h=span/3600000,st=h<=7?1:h<=14?2:h<=26?4:6;let tk='';
  if(!o.small){const d=new Date(o.from);d.setMinutes(0,0,0);for(let i=0;i<=h+1;i++){const t=d.getTime()+i*3600000,q=new Date(t);if(t<o.from||t>o.to||q.getHours()%st)continue;const x=(t-o.from)/span;tk+='<span style="left:'+pc(t)+(x<.02?';transform:none':x>.98?';transform:translateX(-100%)':'')+'">'+q.getHours()+'</span>';}}
  const f=function(t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));};
  return'<div class="aa-l'+(o.small?' sm':'')+'" role="img" aria-label="'+rocHcEsc(has?rocAaT(lang,'aria',{a:f(o.start),b:f(o.end)}):'')+'"><div class="p">'
    +(has?(o.run?box(o.start,o.end,'#3a3f48')+box(o.start,Math.min(o.now,o.end),'var(--roc-active-c)'):box(o.start,o.end,'#7a5c35')+(o.heat?box(o.start,Math.min(o.end,o.start+o.heat*60000),'var(--roc-active-c)'):'')):'')
    +'</div>'+(o.highs?'<div class="t">'+o.highs.filter(function(q){return q[1]>o.from&&q[0]<o.to;}).map(function(q){return box(q[0],q[1],'var(--roc-alert-c)');}).join('')+'</div>':'')+(o.now>=o.from&&o.now<=o.to?'<b style="left:'+pc(o.now)+'"></b>':'')+(tk?'<div class="k">'+tk+'</div>':'')+'</div>';
}
function rocAaLegend(lang,l){const C={heat:'var(--roc-active-c)',done:'var(--roc-active-c)',rest:'#7a5c35',low:'#4f9a70',high:'var(--roc-alert-c)'};return'<div class="aa-lg">'+l.map(function(k){return'<span><i style="background:'+C[k]+'"></i>'+rocHcEsc(rocAaT(lang,'lg_'+k))+'</span>';}).join('')+'</div>';}
// ----- the panel -----------------------------------------------------------------------------------
const ROC_AA_CSS='.aa-g{display:grid;gap:12px;}.aa-g[hidden]{display:none!important;}.aa-c{gap:10px!important;}.aa-c .wp-top{height:128px;}.aa-c .v{font-size:38px!important;}.aa-c .wp-m{min-height:0;}.aa-big{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;}.aa-big b{font-size:32px;line-height:1.15;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;}.aa-big span{font-size:14px;line-height:1.35;color:#aab2bd;text-align:right;}'
  +'.aa-l{position:relative;}.aa-l i{position:absolute;top:0;bottom:0;}.aa-l .p{position:relative;height:40px;}.aa-l .p i{border-radius:9px;}.aa-l .p i+i{border-radius:9px 0 0 9px;}.aa-l .t{position:relative;height:12px;margin-top:8px;border-radius:6px;overflow:hidden;background:#4f9a70;}.aa-l>b{position:absolute;top:-4px;height:68px;width:2px;margin-left:-1px;background:#fff;}.aa-l .k{position:relative;height:18px;margin-top:6px;font-size:13px;line-height:18px;color:#aab2bd;}.aa-l .k span{position:absolute;transform:translateX(-50%);}.aa-l.sm .p{height:14px;}.aa-l.sm .p i{border-radius:5px;}.aa-l.sm .p i+i{border-radius:5px 0 0 5px;}.aa-l.sm .t{height:5px;margin-top:4px;}.aa-l.sm>b{height:29px;top:-3px;}'
  +'.aa-lg{display:flex;flex-wrap:wrap;gap:3px 16px;font-size:13px;line-height:18px;color:#aab2bd;}.aa-lg span{display:inline-flex;align-items:center;gap:6px;}.aa-lg i{width:14px;height:10px;border-radius:3px;}.ap-b p.ok{color:#8fd0a5;}.ap-b p.bad{color:#ff9d7e;}.aa-pr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}.aa-pr button{min-height:50px;border:0;border-radius:13px;background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:15px;font-weight:600;line-height:1.2;padding:4px 6px;cursor:pointer;}.aa-pr button.on{background:#f1f3f5;color:#14171b;}'
  +'.aa-go{min-height:54px;font-size:17px;}.aa-go[disabled]{opacity:.5;cursor:default;}.aa-tm{display:flex;align-items:center;justify-content:space-between;gap:12px;}.aa-tm button{width:72px;}.aa-tm b{font-size:22px;font-variant-numeric:tabular-nums;}.aa-end{margin-top:auto;display:flex;flex-direction:column;gap:10px;}.aa-op .aa-end,.aa-op .ap-bt.end{margin-top:0;}@media (max-width:600px){.aa-big b{font-size:26px;white-space:nowrap;}}'
  +'@container (min-width:820px){.aa-g{grid-template-columns:repeat(auto-fit,minmax(240px,1fr));}.aa-c .wp-top{height:min(230px,var(--wp-ph,220px));}.roc-ws-appl .ap-d{grid-template-columns:minmax(190px,.8fr) minmax(0,1.7fr) minmax(280px,1.15fr);}.roc-ws-appl .ap-b .pc img{height:min(150px,var(--ap-ph,150px));}.aa-big b{font-size:36px;}}';
function rocAaOpen(card,id,item){
  const sec=rocAaSec(card&&card._config,id);if(!sec||!card._hass)return;
  const lang=rocHcLang(card._hass),items=rocAaItems(sec),P=rocWsOpen(card,sec,'appl',sec.title||rocAaT(lang,'title'),ROC_AP_CSS+ROC_WP_CSS+ROC_AA_CSS,'<div class="aa-g" data-aa-main></div><div class="ap-d" data-aa-det hidden></div>',{update:rocAaUpdate,click:rocAaClick});
  if(!P)return;
  P.el.style.setProperty('--wp-ph',Math.max(110,Math.min(230,Math.round((P.el.parentNode.clientHeight||700)*0.94-370)))+'px');
  P.mode={};P.prog={};P.at={};P.opt=false;P.sent=0;
  rocWsTpl(card,P,items.reduce(function(l,q){return l.concat([q.text],(Array.isArray(q.info)?q.info:[]).reduce(function(m,x){return m.concat(x?[x.name,x.value]:[]);},[]));},[]));
  if(item!=null){const i=items.findIndex(function(q){return String(q.id)===String(item);});if(i>=0&&rocAaDetailed(items[i]))P.view=i;}
  rocApUpdate(card);
}
function rocAaDetailed(q){return!!((Array.isArray(q.programs)&&q.programs.length)||q.start||(Array.isArray(q.controls)&&q.controls.length)||(Array.isArray(q.info)&&q.info.length));}
function rocAaX(card){const S=card._hass.states,tar=rocApTariff(card._config,S,rocHpHouse(card._hass,card._config));return{tar:tar,segs:tar&&tar.segs||null,S:S,now:Date.now()};}
// the plan the detail shows: the programme, the mode, from when to when
function rocAaPlanOf(card,P,o,X){
  const q=o.q,i=P.prog[P.view]!=null?P.prog[P.view]:o.cur,p=o.programs[i]||null,m0=P.mode[P.view]||rocAaModeOf(X.S[q.mode])||'cheap';
  const len=p&&p.length||((i===o.cur||i<0)&&isFinite(o.live)?Math.round(o.live):NaN),heat=p&&p.heat?Math.min(p.heat,len||p.heat):len,H=rocAaHighs(X.segs,X.now,X.now+3*86400000);
  let modes=(Array.isArray(q.modes)&&q.modes.length?q.modes:(q.start?ROC_AA_MODES:['now','cheap','all'])).filter(function(m){return ROC_AA_MODES.indexOf(m)>=0;});
  const noAll=isFinite(len)&&H.length>0&&rocAaPlan('all',X.now,len,heat,H)===null;let mode=modes.indexOf(m0)>=0?m0:modes[0];
  if(!H.length)modes=modes.filter(function(m){return m!=='cheap'&&m!=='all';});
  const lost=noAll&&mode==='all';if(noAll)modes=modes.filter(function(m){return m!=='all';});if(modes.indexOf(mode)<0)mode=modes.indexOf('cheap')>=0?'cheap':modes[0]||'now';
  const s=rocAaPlan(mode,X.now,len||0,heat||0,H,P.at[P.view]),e=s+(len||0)*60000,hv=p&&p.heat?heat:0;
  return{i:i,p:p,len:len,own:!!(p&&p.length),heat:hv,mode:mode,modes:modes,start:s,end:e,H:H,lost:lost,over:Math.round(rocAaOver(H,s,s+(hv||len||0)*60000)/60000),overAll:Math.round(rocAaOver(H,s,e)/60000)};
}
function rocAaClick(card,k,v){
  const P=card._ap,sec=rocAaSec(card._config,P.id);if(!sec)return;const items=rocAaItems(sec),hass=card._hass,v0=P.view;
  const call=function(id,data){const d=id.split('.'),run=d[0]==='script';try{const p=run?hass.callService('script',d[1],data||{}):hass.callService(d[0]==='button'?'button':'homeassistant',d[0]==='button'?'press':data,{entity_id:id});if(p&&p.catch)p.catch(function(e){P.sent=0;console.warn('[room-overlay-card] '+id+' failed:',(e&&e.message)||e);});}catch(e){console.warn('[room-overlay-card] '+id+':',e);}};
  if(k==='details'){const q=items[+v];if(!q)return;if(rocAaDetailed(q)){P.view=+v;P.opt=false;P.el.scrollTop=0;}else{rocApClose(card);card._exec(q.more||{action:'more-info',entity:q.state},null);return;}}
  else if(k==='back')P.view=null;
  else{
    const q=items[P.view];if(!q)return;const o=rocAaModel(rocHcLang(hass),q,hass.states,Date.now()),X=rocAaX(card);
    if(k==='power'&&q.power)call(q.power,v==='on'?'turn_on':'turn_off');
    else if(k==='opt')P.opt=!P.opt;
    else if(k==='all'){rocApClose(card);card._exec(q.more||{action:'more-info',entity:q.state},null);return;}
    else if(k==='prog'){const p=o.programs[+v];if(!p)return;P.prog[P.view]=+v;P.sent=0;
      if(o.kind==='ready'){P.progAt=Date.now();if(p.action)card._exec(p.action,null);else if(q.program&&p.option)hass.callService('select','select_option',{entity_id:q.program,option:p.option});}}
    else if(k==='mode'){const st=X.S[q.mode],op=st&&rocAaModeOpt(st,v);if(v==='time'&&!P.at[P.view]){const s=rocAaPlanOf(card,P,o,X).start;P.at[P.view]=Math.ceil(s/900000)*900000;}P.mode[P.view]=v;if(op)hass.callService(q.mode.split('.')[0],'select_option',{entity_id:q.mode,option:op});}
    else if(k==='at')P.at[P.view]=Math.max(Math.ceil(X.now/900000)*900000,Math.min(X.now+82800000,(P.at[P.view]||X.now)+(+v)*60000));
    else if(k==='cancel'&&q.cancel){P.sent=0;call(q.cancel,{});}
    else if((k==='go'||k==='gonow')&&q.start){
      const L=rocAaPlanOf(card,P,o,X),s=k==='gonow'?X.now:L.start,min=s-X.now<60000?0:Math.ceil((s-X.now)/60000),d=new Date(min?s:X.now),z=function(n){return('0'+n).slice(-2);};
      P.sent=Date.now();call(q.start,{minutes:min,at:d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds()),mode:k==='gonow'?'now':L.mode});
    }
  }
  rocApUpdate(card);rocApFocus(P,v0);
}
function rocAaUpdate(card){
  const P=card._ap,sec=rocAaSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  const lang=rocHcLang(card._hass),E=rocHcEsc,T=function(k,v){return E(rocAaT(lang,k,v));},X=rocAaX(card),M=rocAaAll(card,sec),q=function(s){return P.el.querySelector(s);},o=P.view!=null?M[P.view]:null;if(P.view!=null&&!o)P.view=null;
  const val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);},tm=function(t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));};
  const low=function(s){return lang==='cs'?s.charAt(0).toLowerCase()+s.slice(1):s;},cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1);};
  q('[data-ap="back"]').hidden=!o;q('[data-aa-main]').hidden=!!o;q('[data-aa-det]').hidden=!o;
  const tar=X.tar?rocApT(lang,isFinite(X.tar.until)?(X.tar.high?'high':'low'):(X.tar.high?'high0':'low0'),{t:isFinite(X.tar.until)?tm(X.tar.until):''}):'';
  const pic=function(m){const i=(m.door&&m.kind!=='run'&&m.q.image_open)||(m.kind==='run'&&(m.q.image_dry&&m.q.phase&&card._hass.states[m.q.phase]&&rocWaPhase(card._hass.states[m.q.phase].state)==='dry'&&m.q.image_dry||m.q.image_active))||m.q.image;return i?'<img src="'+E(i)+'" alt="" draggable="false">':'<ha-icon icon="'+E(m.q.icon||'mdi:power-socket-eu')+'"></ha-icon>';};
  const hourly=function(a,b,min){const f=new Date(a);f.setMinutes(0,0,0);let t=Math.max(b,f.getTime()+min*3600000);t=Math.ceil(t/3600000)*3600000;return[f.getTime(),t];};
  if(!o){
    const act=M.filter(function(m){return m.kind==='run'||m.kind==='wait';}).map(function(m){return rocAaT(lang,m.kind==='run'?'h_run':'h_wait',{n:low(m.name)});});
    rocHtml(q('[data-ap-h]'),E(act.length?cap(act.join(', ')):rocAaT(lang,'idle')));rocHtml(q('[data-ap-x]'),E(tar));
    rocApHtml(q('[data-aa-main]'),M.map(function(m,i){
      const v=m.kind==='run'&&isFinite(m.left)?Math.floor(Math.round(m.left)/60)+':'+('0'+Math.round(m.left)%60).slice(-2)+'<small>'+T('left')+'</small>':m.kind==='wait'&&isFinite(m.start)?E(tm(m.start)):'';
      const F=isFinite(m.start)&&isFinite(m.end)?hourly(Math.min(X.now,m.start),m.end,m.kind==='run'?1:6):null,x=val(m.q.text);
      return'<section class="ap-b aa-c"><div class="wp-top"><div class="l"><h4>'+E(m.name)+'</h4><span class="st '+m.cls+'">'+E(m.status)+'</span><span class="v">'+v+'</span></div>'+pic(m)+'</div>'
        +((m.msg||x)?'<p class="wp-m">'+E([m.msg,x].filter(Boolean).join(' '))+'</p>':'')+(F?rocAaLine(lang,{from:F[0],to:F[1],now:X.now,start:m.start,end:m.end,run:m.kind==='run',highs:X.segs?rocAaHighs(X.segs,X.now,F[1]):null,small:true}):'')
        +'<button class="ap-bt end" data-ap="details" data-v="'+i+'">'+T(rocAaDetailed(m.q)?'more':'open')+'</button></section>';
    }).join(''));
    return;
  }
  // ---- one appliance ----
  const Q=o.q,det=q('[data-aa-det]');
  // a programme chosen here while it was off: it is set once the appliance is on
  const pi=P.prog[P.view],pp=o.programs[pi];
  if(pp&&o.kind==='ready'&&pi!==o.cur&&!P.progAt){P.progAt=X.now;if(pp.action)card._exec(pp.action,null);else if(Q.program&&pp.option)card._hass.callService('select','select_option',{entity_id:Q.program,option:pp.option});}
  if(pp&&(pi===o.cur||(P.progAt&&X.now-P.progAt>20000))){delete P.prog[P.view];P.progAt=0;}
  if(P.sent&&(X.now-P.sent>25000||o.kind==='wait'||o.kind==='run'))P.sent=0;
  if(Q.mode&&P.mode[P.view]&&rocAaModeOf(X.S[Q.mode])===P.mode[P.view])delete P.mode[P.view]; // the helper has it: from now on it leads
  const L=rocAaPlanOf(card,P,o,X),run=o.kind==='run'||o.kind==='pause',plan=o.kind==='ready'||o.kind==='off',auto=!!Q.autostart;
  rocHtml(q('[data-ap-h]'),E(o.name));rocHtml(q('[data-ap-x]'),E([o.msg,val(Q.text),tar].filter(Boolean).slice(0,2).join(' ')));
  let mid='';
  if(run||o.kind==='wait'){
    const ok=isFinite(o.start)&&isFinite(o.end),F=ok?hourly(run?o.start:X.now,o.end+(run?600000:0),run?2:8):null,cp=o.programs[o.cur];
    mid='<div class="aa-big"><b>'+(run&&isFinite(o.left)?Math.floor(Math.round(o.left)/60)+':'+('0'+Math.round(o.left)%60).slice(-2):isFinite(o.start)&&!run?(isFinite(o.end)?T('range',{a:tm(o.start),b:tm(o.end)}):E(tm(o.start))):E(o.status))+'</b><span>'+(run&&isFinite(o.left)?T('left'):'')+(isFinite(o.p)&&o.p>0?'<br>'+Math.round(o.p)+'\u00a0%':'')+'</span></div>'
      +(F?rocAaLine(lang,{from:F[0],to:F[1],now:X.now,start:o.start,end:o.end,heat:!run&&cp?cp.heat:0,run:run,highs:X.segs?rocAaHighs(X.segs,X.now,F[1]):null})+rocAaLegend(lang,(run?['done']:cp&&cp.heat?['heat','rest']:['rest']).concat(X.segs?['low','high']:[])):'')
      +(o.kind==='wait'?'<div class="aa-end">'+(Q.start?'<button class="ap-bt aa-go" data-ap="gonow"'+(P.sent?' disabled':'')+'>'+T(P.sent?'sent':'go')+'</button>':'')+(Q.cancel?'<button class="ap-bt" data-ap="cancel">'+T('cancel')+'</button>':'')+'</div>':'');
  }else if(plan){
    const F=hourly(X.now,isFinite(L.len)?L.end:X.now,12),near=L.start-X.now<60000,mid0=new Date(X.now);mid0.setHours(24,0,0,0);
    const say=!isFinite(L.len)?['mu',T(!L.p&&o.programs.length?'pick':'nolen')]:!L.H.length?null:L.over>0?['bad',T(L.heat?'bad_heat':'bad_len',{n:L.over})]:L.overAll===0?['ok',T('ok_all')]:['ok',T('ok_heat')];
    const why=o.kind==='off'?'':o.door?T(auto?(near?'close_now':'close_at'+(rocAaTmr(L.start,X.now)?'_t':'')):'close',{t:tm(L.start)}):!o.remote?T('remote'):'';
    mid=(isFinite(L.len)?'<div class="aa-big"><b>'+T('range',{a:tm(L.start),b:tm(L.end)})+'</b><span>'+E(rocO2Dur(lang,L.len))+'<br>'+E(L.p&&L.p.note||rocAaT(lang,L.own?'len_m':'len_a'))+'</span></div>':'')
      +rocAaLine(lang,{from:F[0],to:F[1],now:X.now,start:isFinite(L.len)?L.start:NaN,end:L.end,heat:L.heat,highs:X.segs?L.H:null})+rocAaLegend(lang,(L.heat?['heat','rest']:isFinite(L.len)?['rest']:[]).concat(X.segs?['low','high']:[]))
      +(say?'<p class="'+say[0]+'">'+say[1]+(L.lost?' '+T('no_all'):'')+(X.segs&&L.end>mid0.getTime()&&isFinite(L.len)?' '+T('est'):'')+'</p>':'')
      +'<div class="aa-end">'+(L.modes.length>1?'<div class="ct-seg'+(L.modes.length>3?' wide':'')+'" style="--n:'+Math.min(4,L.modes.length)+'">'+L.modes.map(function(m){return'<button data-ap="mode" data-v="'+m+'" aria-pressed="'+(m===L.mode)+'"'+(m===L.mode?' class="on"':'')+'>'+T(m)+'</button>';}).join('')+'</div>':'')
      +(L.mode==='time'?'<div class="aa-tm"><button class="ap-bt" data-ap="at" data-v="-15" aria-label="'+T('less')+'">−</button><b>'+E(tm(L.start))+'</b><button class="ap-bt" data-ap="at" data-v="15" aria-label="'+T('mores')+'">+</button></div>':'')
      +(o.kind==='off'?(L.p?'<p class="mu">'+T('prev')+'</p>':'')+(Q.power?'<button class="ap-bt on aa-go" data-ap="power" data-v="on">'+T('on')+'</button>':'')
        :(why?'<p class="warn">'+why+'</p>':'')+(Q.start&&!(auto&&o.door)?'<button class="ap-bt on aa-go" data-ap="go"'+(why||P.sent?' disabled':'')+'>'+(P.sent?T('sent'):near?T('go'):T('go_at'+(rocAaTmr(L.start,X.now)?'_t':''),{t:tm(L.start)}))+'</button>':''))+'</div>';
  }else mid='<div class="aa-big"><b>'+E(o.status)+'</b></div>'+(o.msg?'<p>'+E(o.msg)+'</p>':'')+(X.segs?rocAaLine(lang,{from:hourly(X.now,X.now,12)[0],to:hourly(X.now,X.now,12)[1],now:X.now,start:NaN,end:NaN,highs:L.H}):'');
  const kv=(Array.isArray(Q.info)?Q.info:[]).map(function(x){return x?[val(x.name),val(x.value)]:['',''];}).filter(function(x){return x[0]&&x[1];});
  const left='<section class="ap-b"><div class="pc">'+pic(o)+'<div><h4>'+E(o.status)+'</h4></div></div>'+(kv.length?'<div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div>':'')
    +(Q.power&&o.kind!=='off'&&o.kind!=='na'&&!run?'<button class="ap-bt end" data-ap="power" data-v="off">'+T('off')+'</button>':'')+'</section>';
  const ct=rocCtList(Q.controls),show=plan||o.kind==='wait';
  const right='<section class="ap-b">'+(o.programs.length?'<div><h5>'+T('prog')+'</h5><div class="aa-pr">'+o.programs.map(function(p,i){const on=(plan?L.i:o.cur)===i;return'<button data-ap="prog" data-v="'+i+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+(plan?'':' disabled')+'>'+E(p.name)+'</button>';}).join('')+'</div></div>':'')
    +(ct.length&&show?(o.programs.length?'<button class="ap-bt" data-ap="opt" aria-expanded="'+P.opt+'">'+T(P.opt?'opts_x':'opts')+'</button>':'')+(P.opt||!o.programs.length?rocCtAll(ct,{lang:lang,hass:card._hass,pend:P.pend,now:X.now,run:true}):''):'')
    +(Q.more?'<button class="ap-bt end" data-ap="all">'+T('all_x')+'</button>':'')+'</section>';
  if(!det.firstChild)det.innerHTML='<div data-aa="l" style="display:contents"></div><div data-aa="m" style="display:contents"></div><div data-aa="r" style="display:contents"></div>';
  det.classList.toggle('aa-op',!!P.opt);rocApHtml(q('[data-aa="l"]'),left);rocApHtml(q('[data-aa="m"]'),'<section class="ap-b">'+mid+'</section>');rocApHtml(q('[data-aa="r"]'),right);
}
