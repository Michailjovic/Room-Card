// ---- The panel for a computer (8.16.0) ------------------------------------------------------------
// `sections[].computer` turns a section into a wide panel: whether the computer runs and the button that starts or shuts
// it down, its load, what it used on each of the last 14 days, its screens and its disks. Made for a measuring plug,
// Wake-on-LAN and an agent in the computer (HASS.Agent, System Bridge…); each of them can be left out. The agent's values
// are gone while the computer is off, so nothing of them is shown then. rocPcModel and rocPcDays are pure.
const ROC_PC_STR={
  en:{title:'Computer',on:'{n} is on',off:'{n} is off',starting:'{n} is starting',stopping:'{n} is shutting down',s_on:'Running',s_off:'Off',s_go:'Starting…',s_end:'Shutting down…',
    since:'On since {t}',last:'Last on {t}.',last0:'It was on today.',mute:'Its agent does not answer yet.',late_on:'It has not started. Try it again.',late_off:'It is still on. Maybe a program is waiting for an answer.',
    b_on:'Turn on',b_off:'Shut down',b_sure:'Really shut down?',load:'Load',use:'Energy per day, kWh',use0:'today {n} kWh',wait:'Reading the last days…',none:'No history yet.',a_use:'Energy per day over the last 14 days, at most {b} kWh',
    scr:'Screens',disks:'Disks',free:'{n} free',full:'nearly full',err:'The command failed. Try it again.'},
  cs:{title:'Počítač',on:'{n} běží',off:'{n} je vypnutý',starting:'{n} se zapíná',stopping:'{n} se vypíná',s_on:'Běží',s_off:'Vypnutý',s_go:'Zapíná se…',s_end:'Vypíná se…',
    since:'Běží od {t}',last:'Naposledy běžel {t}.',last0:'Dnes už běžel.',mute:'Program v počítači se zatím nehlásí.',late_on:'Nenaběhl. Zkus to znovu.',late_off:'Pořád běží. Možná některý program čeká na odpověď.',
    b_on:'Zapnout',b_off:'Vypnout',b_sure:'Opravdu vypnout?',load:'Vytížení',use:'Spotřeba za den, kWh',use0:'dnes {n} kWh',wait:'Načítám poslední dny…',none:'Historie zatím není.',a_use:'Spotřeba po dnech za posledních 14 dní, nejvíc {b} kWh',
    scr:'Obrazovky',disks:'Disky',free:'volno {n}',full:'skoro plný',err:'Povel se nepovedl. Zkus to znovu.'},
};
function rocPcT(lang,k,v){const t=ROC_PC_STR[lang]||ROC_PC_STR.en;let s=t[k]!=null?t[k]:ROC_PC_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
function rocPcSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.computer&&typeof s.computer==='object'&&(id?s.id===id:true);})||null;}
const ROC_PC_WAIT_ON=180000,ROC_PC_WAIT_OFF=180000,ROC_PC_ASK=6000,ROC_PC_DAYS=14;
function rocPcGone(s){return!s||s.state==='unavailable'||s.state==='unknown';}
function rocPcW(st){const v=rocHcNum(st&&st.state);return/^kW$/.test(String(st&&st.attributes&&st.attributes.unit_of_measurement))?v*1000:v;}
// today's time, else the day
function rocPcWhen(lang,t,now){const d=new Date(t);return d.toDateString()===new Date(now).toDateString()?rocO2Time(lang,d):d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}).replace(/\.$/,'');}
// free space of a disk: from the attributes of HASS.Agent, else the state in % or in a size (pure)
function rocPcDisk(lang,q,st){
  if(rocPcGone(st))return null;
  const a=st.attributes||{},low={};Object.keys(a).forEach(function(k){low[k.toLowerCase().replace(/[^a-z]/g,'')]=a[k];});
  const u=String(a.unit_of_measurement||''),v=rocHcNum(st.state),k={MB:1,MiB:1,GB:1024,GiB:1024,TB:1048576,TiB:1048576}[u],mb=isFinite(rocHcNum(low.availablespacemb))?rocHcNum(low.availablespacemb):(k&&isFinite(v)?v*k:NaN);
  let pc=rocHcNum(low.availablespacepercentage);if(!isFinite(pc)&&u==='%')pc=v;if(!isFinite(pc)&&rocHcNum(low.totalsizemb)>0&&isFinite(mb))pc=mb/rocHcNum(low.totalsizemb)*100;
  if(!isFinite(pc)&&!isFinite(mb))return null;
  const gb=mb/1024,s=isFinite(mb)?(gb>=1000?rocHcFmt(lang,gb/1024,1)+' TB':Math.round(gb)+' GB'):Math.round(pc)+' %';
  return{name:q.name||String(low.name||a.friendly_name||q.entity),free:s,used:isFinite(pc)?Math.max(0,Math.min(100,100-pc)):NaN,cls:!isFinite(pc)?'':pc<=5?'bad':pc<=10?'low':''};
}
// what the panel says (pure). act: {to: on | off, at, ask, err} — what was asked for; last: when it last ran (ms)
function rocPcModel(lang,c,S,now,act,last){
  act=act||{};
  const T=function(k,v){return rocPcT(lang,k,v);},list=function(l){return(Array.isArray(l)?l:[]).map(function(x){return typeof x==='string'?{entity:x}:x;}).filter(function(x){return x&&x.entity;});};
  const name=String(c.name||T('title')),pw=c.power?S[c.power]:null,w=rocPcW(pw),lim=rocHcNum(c.on_above)>0?rocHcNum(c.on_above):50;
  const loads=list(c.load).map(function(q){const s=S[q.entity],v=rocHcNum(s&&s.state);return rocPcGone(s)||!isFinite(v)?null:{e:q.entity,name:q.name||(s.attributes&&s.attributes.friendly_name)||q.entity,v:Math.max(0,Math.min(100,v))};}).filter(Boolean);
  const offS=c.turn_off?S[c.turn_off]:null,agent=loads.length>0||!!c.turn_off&&!!offS&&offS.state!=='unavailable'&&/^(button|input_button)\./.test(c.turn_off);
  const run=isFinite(w)?w>lim:agent,age=now-(act.at||0);
  const go=act.at&&act.to==='on'&&!run&&age<ROC_PC_WAIT_ON,end=act.at&&act.to==='off'&&run&&age<ROC_PC_WAIT_OFF,late=act.at&&!act.err&&age<900000&&(act.to==='on'?!run&&!go:run&&!end);
  const kind=go?'starting':end?'stopping':run?'on':'off',sc=run&&c.since?S[c.since]:null,st0=sc&&!rocPcGone(sc)?Date.parse(sc.state):NaN;
  const can=function(id){const s=id?S[id]:null;return!!id&&(/^(script|scene)\./.test(id)?!!s:!!s&&s.state!=='unavailable');};
  const btn=run?(c.turn_off?{to:'off',ok:can(c.turn_off)&&!end}:null):(c.turn_on?{to:'on',ok:can(c.turn_on)&&!go}:null);
  const ask=btn&&btn.to==='off'&&btn.ok&&act.ask&&now-act.ask<ROC_PC_ASK;
  return{run:run,busy:!!(go||end),kind:kind,name:name,head:T(kind,{n:name}),status:kind==='on'&&isFinite(st0)&&st0<=now?T('since',{t:rocPcWhen(lang,st0,now)}):T({on:'s_on',off:'s_off',starting:'s_go',stopping:'s_end'}[kind]),cls:run||go?'on':'',
    msg:act.err?T('err'):late?T(act.to==='on'?'late_on':'late_off'):kind==='on'&&c.turn_off&&!btn.ok?T('mute'):kind==='off'&&last>0?(new Date(last).toDateString()===new Date(now).toDateString()?T('last0'):T('last',{t:rocPcWhen(lang,last,now)})):'',
    warn:!!(act.err||late),power:isFinite(w)&&run?rocWpPow(lang,pw):'',btn:btn&&{to:btn.to,ok:btn.ok,ask:!!ask,text:T(ask?'b_sure':btn.to==='on'?'b_on':'b_off')},
    loads:run?loads:[],disks:run?list(c.disks).map(function(q){return rocPcDisk(lang,q,S[q.entity]);}).filter(Boolean):[],
    screens:list(c.screens).map(function(q){const s=S[q.entity],p=q.power?S[q.power]:null;return{e:q.entity,name:q.name||(s&&s.attributes&&s.attributes.friendly_name)||q.entity,na:rocPcGone(s),on:!!s&&s.state==='on',p:s&&s.state==='on'&&rocPcW(p)>=1?rocWpPow(lang,p):''};})};
}
// hourly statistics → the energy of each day and when it last ran (pure). en, pw: [{start, change | max}]
function rocPcDays(en,pw,now,lim){
  const d0=new Date(now);d0.setHours(12,0,0,0);const days=[],ix={};
  for(let i=ROC_PC_DAYS-1;i>=0;i--){const d=new Date(d0);d.setDate(d.getDate()-i);ix[rocAnDay(d.getTime())]=days.length;days.push({t:d.getTime(),v:NaN});}
  (en||[]).forEach(function(r){const v=rocHcNum(r.change),q=days[ix[rocAnDay(rocAnMs(r.start))]];if(q&&isFinite(v))q.v=(isFinite(q.v)?q.v:0)+Math.max(0,v);});
  let last=0;(pw||[]).forEach(function(r){if(rocHcNum(r.max)>lim)last=Math.max(last,rocAnMs(r.start));});
  return{days:days,last:last};
}
function rocPcChart(lang,days,now){
  const V=days.filter(function(d){return isFinite(d.v);});if(!V.length)return'';
  const mx=Math.max.apply(null,V.map(function(d){return d.v;}).concat([.1]));
  return'<div class="pq" role="img" aria-label="'+rocHcEsc(rocPcT(lang,'a_use',{b:rocHcFmt(lang,mx,1)}))+'">'+days.map(function(d,i){
    const D=new Date(d.t),v=isFinite(d.v)?d.v:0,top=v===mx&&v>=.1,l=i===days.length-1||(days.length-1-i)%2===0;
    return'<div title="'+rocHcEsc(D.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'})+': '+(isFinite(d.v)?rocHcFmt(lang,v,1)+' kWh':'–'))+'"><b>'+(top?rocHcEsc(rocHcFmt(lang,v,1)):'')+'</b><i class="'+(i===days.length-1?'t':'')+'" style="height:'+(isFinite(d.v)?Math.max(2,Math.round(v/mx*100)):0)+'%"></i><span>'+(l?rocHcEsc(D.toLocaleDateString(lang,{day:'numeric'}).replace(/\.$/,'')):'')+'</span></div>';}).join('')+'</div>';
}
const ROC_PC_CSS='.roc-ws-pc .hp-hd p:empty{display:none;}.pc-g{display:grid;gap:12px;}.pc-g .ap-b{gap:14px;}.pc-a .ic{position:relative;flex:1 1 auto;min-height:130px;display:flex;align-items:center;justify-content:center;}.pc-a .ic img{max-width:100%;height:min(var(--ap-ph,210px),240px);object-fit:contain;display:block;}.pc-a .ic ha-icon{--mdc-icon-size:112px;color:#59626e;transition:color .4s;}.pc-a .ic.on ha-icon{color:var(--roc-active-c);}'
  +'.pc-s{display:flex;justify-content:space-between;align-items:baseline;gap:12px;}.pc-s span{font-size:19px;font-weight:600;color:#aab2bd;}.pc-s span.on{color:var(--roc-active-c);}.pc-s b{font-size:34px;line-height:1.1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap;}'
  +'.ap-bt.pc-ask{background:var(--roc-active-c);color:#1a1206;}.ap-bt[disabled]{opacity:.45;cursor:default;}.pc-g p:empty{display:none;}'
  +'.pc-l{display:grid;gap:13px;}.pc-l>div{display:grid;grid-template-columns:minmax(52px,auto) minmax(0,1fr) 58px;gap:12px;align-items:center;font-size:16px;}.pc-l span{color:#aab2bd;}.pc-l b{font-weight:600;text-align:right;font-variant-numeric:tabular-nums;}.pc-l i{height:10px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;display:block;}.pc-l i::before{content:"";display:block;height:100%;width:var(--v);border-radius:5px;background:#5eb3ff;transition:width .6s;}'
  +'.pc-d>div{grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;}.pc-d i{grid-column:1/-1;}.pc-d span{color:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.pc-d b{color:#aab2bd;font-weight:500;}.pc-d .low i::before{background:var(--roc-active-c);}.pc-d .bad i::before{background:#ff7a6e;}.pc-d .low b{color:var(--roc-active-c);}.pc-d .bad b{color:#ff9d93;}'
  +'.pq{display:flex;gap:4px;flex:1 1 170px;min-height:170px;}.pq>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;}.pq b{flex:1 1 0;min-height:18px;display:flex;align-items:flex-end;justify-content:center;font-size:0;}.pq>div{position:relative;}.pq i{flex:none;display:block;border-radius:4px 4px 0 0;background:#c98a45;opacity:.6;max-height:calc(100% - 42px);}.pq i.t{opacity:1;}.pq b{font-size:13px;font-weight:600;line-height:1.3;white-space:nowrap;}.pq span{flex:none;height:22px;font-size:13px;line-height:26px;text-align:center;color:#aab2bd;border-top:1px solid rgba(255,255,255,.14);white-space:nowrap;}'
  +'.pc-g .ct-sw span small{display:block;font-size:14px;color:#aab2bd;margin-top:1px;}.pc-g .wp-ct{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:#aab2bd;}.pc-g .wp-ct b{font-weight:500;}.pc-bs{display:grid;gap:10px;}'
  +'@container (min-width:820px){.pc-g{grid-template-columns:minmax(230px,.8fr) minmax(0,1.5fr) minmax(250px,1fr);}.pq{min-height:190px;}}@container (max-width:819px){.pc-a .ic{min-height:112px;}.pc-a .ic ha-icon{--mdc-icon-size:88px;}}';
function rocPcOpen(card,id){
  const sec=rocPcSec(card&&card._config,id);if(!sec||!card._hass)return;const lang=rocHcLang(card._hass),c=sec.computer;
  const P=rocWsOpen(card,sec,'pc',sec.title||rocPcT(lang,'title'),ROC_AP_CSS+ROC_PC_CSS,'<div class="pc-g"><section class="ap-b pc-a" data-pc="a"></section><section class="ap-b" data-pc="b"><div data-pc="l" style="display:contents"></div><div data-pc="u" style="display:contents"></div></section><section class="ap-b" data-pc="c"></section></div>',{update:rocPcUpdate,click:rocPcClick});
  if(!P)return;P.act={};
  rocWsTpl(card,P,(Array.isArray(c.info)?c.info:[]).reduce(function(l,q){return l.concat(q?[q.name,q.value]:[]);},[]));
  rocPcLoad(card,c);rocApUpdate(card);
}
// the last 14 days from the long-term statistics, at most every 10 minutes
function rocPcLoad(card,c){
  const hass=card._hass,now=Date.now(),ids=[c.energy,c.power].filter(Boolean),k=ids.join();if(!ids.length||typeof hass.callWS!=='function')return;
  const D=card._pcSt;if(D&&D.k===k&&now-D.at<600000)return;
  const N=card._pcSt={k:k,at:now,en:D&&D.k===k?D.en:null,pw:D&&D.k===k?D.pw:null},from=new Date(now);from.setHours(0,0,0,0);from.setDate(from.getDate()-ROC_PC_DAYS+1);
  const done=function(){if(card._ap&&card._ap.kind==='pc')rocApUpdate(card);};let p;
  try{p=Promise.resolve(hass.callWS({type:'recorder/statistics_during_period',start_time:from.toISOString(),end_time:new Date(now).toISOString(),statistic_ids:ids,period:'hour',types:['change','max'],units:{energy:'kWh',power:'W'}}));}catch(e){p=Promise.reject(e);}
  p.then(function(r){N.en=r&&r[c.energy]||[];N.pw=r&&r[c.power]||[];done();}).catch(function(e){N.en=N.en||[];N.pw=N.pw||[];console.warn('[room-overlay-card] computer panel:',e);done();});
}
function rocPcState(card,sec,P){
  const c=sec.computer,now=Date.now(),lim=rocHcNum(c.on_above)>0?rocHcNum(c.on_above):50,D=card._pcSt,H=D&&D.en?rocPcDays(D.en,D.pw,now,lim):null;
  return{lang:rocHcLang(card._hass),c:c,now:now,H:H,M:rocPcModel(rocHcLang(card._hass),c,card._hass.states,now,P.act,H?H.last:0)};
}
// presses a button or runs a script; for anything that is switched it gives back the call, to be told how
function rocPcPress(card,id,bad){
  const d=id.split('.')[0],s=/^(button|input_button)$/.test(d)?[d,'press']:d==='script'||d==='scene'?[d,'turn_on']:null;
  const go=function(a,b){try{const r=card._hass.callService(a,b,{entity_id:id});if(r&&r.catch)r.catch(bad);}catch(e){bad(e);}};
  if(!s)return go;go(s[0],s[1]);return null;
}
function rocPcClick(card,k,v){
  const P=card._ap,sec=rocPcSec(card._config,P.id);if(!sec)return;const c=sec.computer,A=P.act,now=Date.now(),again=function(){if(card._ap===P)rocApUpdate(card);};
  const bad=function(e){A.at=0;A.err=true;console.warn('[room-overlay-card] computer:',(e&&e.message)||e);again();};
  if(k==='power'){
    const M=rocPcState(card,sec,P).M,b=M.btn;if(!b||!b.ok||b.to!==v){again();return;}
    if(b.to==='off'&&!b.ask){A.ask=now;A.err=false;again();setTimeout(again,ROC_PC_ASK+50);return;}
    A.ask=0;A.err=false;A.to=b.to;A.at=now;const id=b.to==='on'?c.turn_on:c.turn_off,go=rocPcPress(card,id,bad);
    if(go)go('homeassistant',b.to==='on'?'turn_on':'turn_off');
  }else if(k==='btn'){const q=(Array.isArray(c.buttons)?c.buttons:[])[+v];if(q&&q.entity){const go=rocPcPress(card,q.entity,bad);if(go)go('homeassistant','toggle');}}
  else if(k==='more'&&c.more){rocApClose(card);card._exec(c.more,null);return;}
  again();
}
function rocPcUpdate(card){
  const P=card._ap,sec=rocPcSec(card._config,P.id);if(!sec){rocApClose(card);return;}if(!P.act)P.act={};
  const X=rocPcState(card,sec,P),c=X.c,M=X.M,lang=X.lang,S=card._hass.states,E=rocHcEsc,T=function(k,v){return E(rocPcT(lang,k,v));},q=function(k){return P.el.querySelector('[data-pc="'+k+'"]');};
  if(P.act.at&&!M.busy&&(P.act.to==='on')===M.run)P.act.at=0; // it did what was asked
  rocHtml(P.el.querySelector('[data-ap-h]'),E(M.head));
  const im=M.run&&c.image_active||c.image,val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);};
  const bs=M.run?(Array.isArray(c.buttons)?c.buttons:[]).map(function(b,i){const s=b&&b.entity&&S[b.entity];return!s||s.state==='unavailable'?'':'<button class="ap-bt" data-ap="btn" data-v="'+i+'">'+E(b.name||(s.attributes&&s.attributes.friendly_name)||b.entity)+'</button>';}).join(''):'';
  rocApHtml(q('a'),'<div class="ic'+(M.cls?' on':'')+'">'+(im?'<img src="'+E(im)+'" alt="" draggable="false">':'<ha-icon icon="'+E(c.icon||'mdi:desktop-tower-monitor')+'"></ha-icon>')+'</div><div class="pc-s"><span class="'+M.cls+'">'+E(M.status)+'</span>'+(M.power?'<b>'+E(M.power)+'</b>':'')+'</div>'
    +(M.msg?'<p'+(M.warn?' class="warn"':'')+'>'+E(M.msg)+'</p>':'')+'<div class="pc-bs">'+bs+(M.btn?'<button class="ap-bt'+(M.btn.ask?' pc-ask':'')+'" data-ap="power" data-v="'+M.btn.to+'"'+(M.btn.ok?'':' disabled')+'>'+E(M.btn.text)+'</button>':'')+'</div>');
  const kv=[];if(M.run)(Array.isArray(c.info)?c.info:[]).forEach(function(x){const n=x&&val(x.name),v=x&&val(x.value);if(n&&v)kv.push([n,v]);});
  rocApHtml(q('l'),(M.loads.length?'<h4>'+T('load')+'</h4><div class="pc-l">'+M.loads.map(function(l){return'<div><span>'+E(l.name)+'</span><i style="--v:'+Math.round(l.v)+'%"></i><b>'+Math.round(l.v)+' %</b></div>';}).join('')+'</div>':'')
    +(kv.length?'<div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div>':''));
  const td=X.H&&X.H.days[X.H.days.length-1],ch=c.energy?(X.H?rocPcChart(lang,X.H.days,X.now):null):'';
  rocHtml(q('u'),c.energy?'<div class="wp-ct"><b>'+T('use')+'</b>'+(td&&isFinite(td.v)?'<span>'+T('use0',{n:rocHcFmt(lang,td.v,td.v<1?2:1)})+'</span>':'')+'</div>'+(ch||'<p class="mu">'+T(ch===null?'wait':'none')+'</p>'):'');
  q('b').hidden=!c.energy&&!M.loads.length&&!kv.length;q('b').style.display=q('b').hidden?'none':'';
  const now=X.now,scr=M.screens.map(function(s){
    if(s.na)return'<div class="ct-sw na"><span>'+E(s.name)+'</span><em>'+E(rocCtT(lang,'na'))+'</em></div>';
    const on=String(rocCtPend(P.pend,s.e,s.on,now))==='true';return'<button class="ct-sw" role="switch" aria-checked="'+on+'" data-ct="toggle" data-ce="'+E(s.e)+'" data-cv="'+!on+'"><span>'+E(s.name)+(s.p&&on?'<small>'+E(s.p)+'</small>':'')+'</span><i></i></button>';}).join('');
  rocApHtml(q('c'),(scr?'<h4>'+E(c.screens_title||T('scr'))+'</h4><div class="ct-sws">'+scr+'</div>':'')
    +(M.disks.length?'<h4>'+T('disks')+'</h4><div class="pc-l pc-d">'+M.disks.map(function(d){return'<div class="'+d.cls+'"><span>'+E(d.name)+'</span><b>'+T('free',{n:d.free})+(d.cls==='bad'?', '+T('full'):'')+'</b>'+(isFinite(d.used)?'<i style="--v:'+Math.round(d.used)+'%"></i>':'')+'</div>';}).join('')+'</div>':'')
    +(c.more?'<button class="ap-bt end" data-ap="more">'+E(rocWpT(lang,'more'))+'</button>':''));
  q('c').style.display=scr||M.disks.length||c.more?'':'none';
  rocPcLoad(card,c);
}
