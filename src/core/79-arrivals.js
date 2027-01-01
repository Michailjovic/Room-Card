// ---- The panel of arrivals (8.31.0) ---------------------------------------------------------------
// `sections[].arrivals` turns a section into a wide panel: who unlocked the door last and how, and the list of the last
// unlocks, rings and alarms, day by day. It reads the history of the entities of the lock, so it goes as far back as the
// recorder does. `log`: [{entity, how, who}] – an event entity (its state is the time, its attribute `value`, `code_slot`…
// says which card), a lock (`changed_by`), or a sensor that is on. `who`: that number → a name. rocArRows and rocArModel are pure.
const ROC_AR_STR={
  en:{title:'Arrivals',last:'Last unlocked {t}.',none:'Nobody unlocked it lately.',wait:'Reading the history…',err:'The history could not be read.',h_last:'Last arrival',h_list:'Last {n} unlocks',h_who:'Last seen',h_lock:'Lock',
    today:'Today',yest:'Yesterday',at_today:'today at {t}',at_yest:'yesterday at {t}',at:'{d} at {t}',old:'Home Assistant has no older records.',somebody:'Somebody',lo:'locked',un:'unlocked',jam:'jammed',bat:'Battery',bat_low:'running low',bat_ok:'fine',
    card:'with a card',fingerprint:'with a fingerprint',code:'with a code',temporary:'with a one-time code',app:'from the app',key:'with a key',face:'with the face',unlock:'unlocked',bell:'Somebody rang',alarm:'Alarm of the lock',n_card:'Card {n}',n_fingerprint:'Fingerprint {n}',n_code:'Code {n}',n_temporary:'One-time code {n}',n_x:'No. {n}',
    names:'Names',names_h:'Whose cards and fingerprints',names_new:'A new card or fingerprint appears here once somebody unlocks with it.',names_p:'Name',save:'Save',cancel:'Cancel',saving:'Saving…',never:'not used lately',n_all:'All of them',
    wrong_finger:'Unknown fingerprint',wrong_password:'Wrong code',wrong_card:'Unknown card',wrong_face:'Unknown face',low_battery:'Low battery',pry:'Somebody tampers with the lock',unclosed_time:'The door stayed open',power_off:'The lock has no power',shock:'The door was shaken',key_in:'A key was left in the lock'},
  cs:{title:'Příchody',last:'Naposledy odemčeno {t}.',none:'V poslední době nikdo neodemykal.',wait:'Načítám historii…',err:'Historie se nepodařila načíst.',h_last:'Poslední příchod',h_list:'Posledních {n} odemčení',h_who:'Kdo přišel naposledy kdy',h_lock:'Zámek',
    today:'Dnes',yest:'Včera',at_today:'dnes v {t}',at_yest:'včera v {t}',at:'{d} v {t}',old:'Starší záznamy už Home Assistant nemá.',somebody:'Někdo',lo:'zamčeno',un:'odemčeno',jam:'zaseknutý',bat:'Baterie',bat_low:'dochází',bat_ok:'v pořádku',
    card:'kartou',fingerprint:'otiskem prstu',code:'kódem',temporary:'jednorázovým kódem',app:'z aplikace',key:'klíčem',face:'obličejem',unlock:'odemkl',bell:'Někdo zvonil',alarm:'Zámek hlásil poplach',n_card:'Karta {n}',n_fingerprint:'Otisk {n}',n_code:'Kód {n}',n_temporary:'Jednorázový kód {n}',n_x:'Číslo {n}',
    names:'Jména',names_h:'Čí jsou karty a otisky',names_new:'Nová karta nebo otisk se tu objeví, jakmile se jimi poprvé odemkne.',names_p:'Jméno',save:'Uložit',cancel:'Zrušit',saving:'Ukládám…',never:'dlouho nepoužito',n_all:'Všechny',
    wrong_finger:'Neznámý otisk prstu',wrong_password:'Špatný kód',wrong_card:'Neznámá karta',wrong_face:'Neznámý obličej',low_battery:'Slabá baterie',pry:'Se zámkem někdo manipuluje',unclosed_time:'Dveře zůstaly otevřené',power_off:'Zámek je bez napájení',shock:'Někdo dveřmi lomcoval',key_in:'V zámku zůstal klíč'},
};
const ROC_AR_ICON={card:'mdi:card-account-details-outline',fingerprint:'mdi:fingerprint',code:'mdi:dialpad',temporary:'mdi:dialpad',app:'mdi:cellphone-key',key:'mdi:key-variant',face:'mdi:face-recognition',unlock:'mdi:lock-open-variant',bell:'mdi:bell-ring',alarm:'mdi:shield-alert-outline'};
function rocArT(lang,k,v){const t=ROC_AR_STR[lang]||ROC_AR_STR.en;let s=t[k]!=null?t[k]:ROC_AR_STR.en[k];if(s==null)return'';if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
function rocArSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.arrivals&&typeof s.arrivals==='object'&&(id?s.id===id:true);})||null;}
function rocArLog(c){return(Array.isArray(c&&c.log)?c.log:[]).map(function(q){return typeof q==='string'?{entity:q}:q;}).filter(function(q){return q&&typeof q.entity==='string'&&q.entity;});}
// how it was unlocked, when the configuration does not say: from the name of the entity
function rocArHow(q,type){
  if(q.how&&ROC_AR_ICON[q.how])return q.how;const s=(q.entity+' '+(type||'')).toLowerCase();
  return/alarm|tamper|movement|hijack/.test(s)?'alarm':/bell|ring|zvon/.test(s)?'bell':/temp|one.?time|offline|dynamic/.test(s)?'temporary':/finger|otisk/.test(s)?'fingerprint':/card|nfc|rfid|tag/.test(s)?'card':/face/.test(s)?'face':/pass|code|pin|keypad/.test(s)?'code':/app|remote|phone/.test(s)?'app':/key/.test(s)?'key':'unlock';
}
// history → what happened, the newest first (pure). hist: {entity: [{s, a, lc, lu}]}, as the websocket gives it
function rocArRows(c,hist,now){
  const out=[],from=now-(rocHcNum(c.days)>0?rocHcNum(c.days):14)*864e5;
  rocArLog(c).forEach(function(q){
    const d=q.entity.split('.')[0];let prev='',last=-Infinity;const l=[];
    (hist&&hist[q.entity]||[]).forEach(function(r){
      const s=String(r.s!==undefined?r.s:r.state),a=r.a||r.attributes||{};if(s==='unavailable'||s==='unknown'||s===''){return;}
      const iso=/^\d{4}-\d\d-\d\dT/.test(s),t=iso?Date.parse(s):rocAnMs(r.lc!==undefined?r.lc:r.lu!==undefined?r.lu:r.last_changed),was=prev;prev=s;
      if(!isFinite(t)||t<from||t>now+6e4||s===was)return;
      if(!iso&&!(d==='lock'?/^(unlocked|open)$/.test(s)&&was!=='':/^(on|open|unlocked|ringing)$/.test(s)&&was!==''))return; // the first row is only how it was before
      const v=[a.value,a.code_slot,a.user_id,a.user,a.card_id,a.changed_by].find(function(x){return x!==undefined&&x!==null&&x!==''&&x!==true&&x!==false;});
      l.push({t:t,v:v===undefined?'':String(v).replace(/\.0+$/,''),type:String(a.event_type||'')});});
    l.sort(function(x,y){return x.t-y.t;}).forEach(function(x){if(x.t-last<1e4){last=x.t;return;}last=x.t; // a lock tells the same thing more than once
      const how=rocArHow(q,x.type),w=q.who&&typeof q.who==='object'?q.who[x.v]:typeof q.who==='string'?q.who:'';out.push({t:x.t,e:q.entity,how:how,v:x.v,type:x.type,who:w?String(w):'',un:how!=='bell'&&how!=='alarm'});});
  });
  return out.sort(function(a,b){return b.t-a.t;});
}
// 8.32.0: every card, fingerprint and code there is – with a name already, or seen in the history – and when it was last used (pure)
function rocArWho(c,rows){
  const out=[];rocArLog(c).forEach(function(q,i){
    const how=rocArHow(q,'');if(how==='bell'||how==='alarm')return;const w=q.who,own=(rows||[]).filter(function(r){return r.e===q.entity&&r.un;}),at={};own.forEach(function(r){if(!(at[r.v]>=r.t))at[r.v]=r.t;});
    if(typeof w==='string'){out.push({i:i,e:q.entity,how:how,v:'',name:w,t:Math.max.apply(null,own.map(function(r){return r.t;}).concat(0))});return;}
    const ids=Object.keys(w&&typeof w==='object'?w:{}).concat(Object.keys(at)).filter(function(x,k,l){return l.indexOf(x)===k;});
    ids.sort(function(a,b){return(parseFloat(a)||0)-(parseFloat(b)||0)||(a<b?-1:1);}).forEach(function(v){out.push({i:i,e:q.entity,how:how,v:v,name:w&&w[v]!=null?String(w[v]):'',t:at[v]||0});});});
  return out;
}
// the names into a `log` (pure): [{e, v, name}]
function rocArNames(log,l){
  return(Array.isArray(log)?log:[]).map(function(q){const e=typeof q==='string'?q:q&&q.entity,m=l.filter(function(x){return x.e===e;});if(!m.length)return q;
    const o=typeof q==='string'?{entity:q}:Object.assign({},q);if(m.length===1&&m[0].v===''){if(m[0].name)o.who=m[0].name;else delete o.who;}
    else{const w={};m.forEach(function(x){if(x.name&&x.v!=='')w[x.v]=x.name;});if(Object.keys(w).length)o.who=w;else delete o.who;}
    return Object.keys(o).length===1&&typeof q==='string'?q:o;});
}
function rocArDay(lang,t,now){const k=rocAnDay(t);return k===rocAnDay(now)?'today':k===rocAnDay(now-864e5)?'yest':'';}
function rocArWhen(lang,t,now){const k=rocArDay(lang,t,now),h=rocO2Time(lang,new Date(t));return k?rocArT(lang,'at_'+k,{t:h}):rocArT(lang,'at',{d:new Date(t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}),t:h});}
// what the panel says (pure)
function rocArModel(lang,c,S,rows,now){
  const T=function(k,v){return rocArT(lang,k,v);},n=Math.max(1,Math.min(100,Math.round(rocHcNum(c.count)>0?rocHcNum(c.count):10)));
  const name=function(r){return r.who||(r.v?T(ROC_AR_STR.en['n_'+r.how]?'n_'+r.how:'n_x',{n:r.v}):T('somebody'));};
  const out=[];let k=0;for(let i=0;i<(rows||[]).length&&k<n&&out.length<n*3;i++){const r=rows[i];if(r.un)k++;out.push(Object.assign({},r,{name:r.un?name(r):T(ROC_AR_STR.en[r.type]?r.type:r.how),text:r.un?T(r.how):'',icon:ROC_AR_ICON[r.how],time:rocO2Time(lang,new Date(r.t))}));}
  const days=[];out.forEach(function(r){const key=rocAnDay(r.t),l=days[days.length-1];if(l&&l.key===key)l.rows.push(r);else{const d=rocArDay(lang,r.t,now);days.push({key:key,name:d?T(d):new Date(r.t).toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'numeric'}),rows:[r]});}});
  const un=(rows||[]).filter(function(r){return r.un;}),L=un[0]||null,seen={},who=[];un.forEach(function(r){const m=name(r);if(r.who&&!seen[m]){seen[m]=1;who.push({name:m,when:rocArWhen(lang,r.t,now)});}});
  const ls=c.lock?S[c.lock]:null,bs=c.battery?S[c.battery]:null,bn=rocHcNum(bs&&bs.state),lock=[];
  if(!rocPcGone(ls))lock.push([T('h_lock'),T(/jam/.test(ls.state)?'jam':/^(unlocked|open|opening|unlocking)$/.test(ls.state)?'un':'lo'),/jam/.test(ls.state)]);
  if(!rocPcGone(bs)){const low=isFinite(bn)?bn<=20:/^(low|on|poweroff|critical)$/.test(bs.state);lock.push([T('bat'),isFinite(bn)?Math.round(bn)+' %':T(low?'bat_low':'bat_ok'),low]);}
  return{n:n,head:L?T('last',{t:rocArWhen(lang,L.t,now)}):rows?T('none'):T('wait'),last:L?{name:name(L),when:rocArWhen(lang,L.t,now),text:T(L.how),icon:ROC_AR_ICON[L.how]}:null,days:days,who:who.length>1?who:[],lock:lock,short:!!L&&un.length<n};
}
const ROC_AR_CSS='.ar-g{display:grid;gap:12px;}.ar-g .ap-b{gap:14px;align-content:start;}.ar-l{display:flex;align-items:center;gap:16px;}.ar-l b{display:block;font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-.02em;}.ar-l span{display:block;font-size:17px;color:#aab2bd;margin-top:3px;}'
  +'.ar-i{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,179,92,.16);color:var(--roc-active-c);--mdc-icon-size:23px;}.ar-l .ar-i{width:72px;height:72px;--mdc-icon-size:36px;}.ar-i.bell{background:rgba(94,179,255,.16);color:#8cc8ff;}.ar-i.alarm{background:rgba(255,122,110,.18);color:#ff9d93;}'
  +'.ar-d{display:grid;gap:2px;}.ar-d h5{margin:8px 0 2px;font-size:15px;font-weight:600;color:#aab2bd;}.ar-d h5::first-letter{text-transform:uppercase;}.ar-d:first-child h5{margin-top:0;}.ar-r{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:center;min-height:56px;}.ar-r+.ar-r{border-top:1px solid rgba(255,255,255,.07);}.ar-r b{font-size:18px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;}.ar-r small{font-size:15px;color:#aab2bd;}.ar-r time{font-size:18px;font-variant-numeric:tabular-nums;}.ar-r.alarm b{color:#ff9d93;}'
  +'.ar-n{display:grid;}.ar-n input{width:min(35vw,220px);box-sizing:border-box;min-height:46px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#e8ecf1;font:500 17px/1.2 inherit;font-family:inherit;font-size:17px;outline:none;}.ar-n input:focus{border-color:var(--roc-active-c);}.ar-b{display:flex;gap:10px;justify-content:flex-end;}.ar-m{margin:0;min-height:1.3em;font-size:15px;color:#aab2bd;}'
  +'.ar-g .ap-kv .low b{color:var(--roc-active-c);}@container (min-width:820px){.ar-g{grid-template-columns:minmax(280px,.8fr) minmax(0,1.3fr);align-items:start;}}';
function rocArOpen(card,id){
  const sec=rocArSec(card&&card._config,id);if(!sec||!card._hass)return;const lang=rocHcLang(card._hass),c=sec.arrivals;
  const P=rocWsOpen(card,sec,'ar',sec.title||rocArT(lang,'title'),ROC_AP_CSS+ROC_AR_CSS,'<div class="ar-g"><section class="ap-b" data-ar="a"></section><section class="ap-b" data-ar="b"></section></div>',{update:rocArUpdate,click:rocArClick});
  if(!P)return;rocWsTpl(card,P,(Array.isArray(c.info)?c.info:[]).reduce(function(l,q){return l.concat(q?[q.name,q.value]:[]);},[]));rocApUpdate(card);
}
// the history of the lock: again when one of its entities says something new, and after five minutes
function rocArLoad(card,c){
  const hass=card._hass,now=Date.now(),ids=rocArLog(c).map(function(q){return q.entity;}).filter(function(x,i,l){return l.indexOf(x)===i;}),days=rocHcNum(c.days)>0?Math.min(60,rocHcNum(c.days)):14;
  if(!ids.length||typeof hass.callWS!=='function')return;const k=days+ids.map(function(i){const s=hass.states[i];return i+'='+(s&&s.state);}).join(),D=card._arSt;if(D&&D.k===k&&now-D.at<300000)return;
  const N=card._arSt={k:k,ids:ids.join(),at:now,h:D&&D.ids===ids.join()?D.h:null},done=function(){if(card._ap&&card._ap.kind==='ar')rocApUpdate(card);};let p;
  try{p=Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(now-days*864e5).toISOString(),end_time:new Date(now).toISOString(),entity_ids:ids,minimal_response:false,no_attributes:false,significant_changes_only:false,include_start_time_state:true}));}catch(e){p=Promise.reject(e);}
  p.then(function(r){N.h=r||{};done();}).catch(function(e){N.err=!N.h;N.h=N.h||{};console.warn('[room-overlay-card] arrivals panel:',e);done();});
}
function rocArClick(card,k){const P=card._ap,sec=rocArSec(card._config,P.id);
  if(sec&&(k==='names'||k==='names-x')){P.edit=k==='names'?rocArWho(sec.arrivals,card._arSt&&card._arSt.h?rocArRows(sec.arrivals,card._arSt.h,Date.now()):[]):null;P.msg='';rocApUpdate(card);const i=P.el.querySelector('.ar-n input');if(i)try{i.focus();}catch(_){}return;}
  if(sec&&k==='names-ok'&&P.edit){
    const lang=rocHcLang(card._hass),l=P.edit;P.el.querySelectorAll('.ar-n input').forEach(function(x,i){l[i].name=x.value.trim();});
    const say=function(t){P.msg=t;const m=P.el.querySelector('.ar-m');if(m)m.textContent=t;};say(rocArT(lang,'saving'));
    rocCfgSave(card,function(c){const s=rocArSec(c,sec.id);if(!s)throw new Error(rocLsT(lang,'e_card'));s.arrivals.log=rocArNames(s.arrivals.log,l);})
      .then(function(){const s=rocArSec(card._config,sec.id);if(s)s.arrivals=Object.assign({},s.arrivals,{log:rocArNames(s.arrivals.log,l)});P.edit=null;rocApUpdate(card);},function(e){say((e&&e.message)||String(e));});
    return;
  }
  if(sec&&k==='more'&&sec.arrivals.more){rocApClose(card);card._exec(sec.arrivals.more,null);}}
function rocArUpdate(card){
  const P=card._ap,sec=rocArSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  const c=sec.arrivals,lang=rocHcLang(card._hass),now=Date.now(),E=rocHcEsc,T=function(k,v){return E(rocArT(lang,k,v));},q=function(k){return P.el.querySelector('[data-ar="'+k+'"]');};
  rocArLoad(card,c);const D=card._arSt,rows=D&&D.h?rocArRows(c,D.h,now):null,M=rocArModel(lang,c,card._hass.states,rows,now),val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);};
  rocHtml(P.el.querySelector('[data-ap-h]'),E(D&&D.err?rocArT(lang,'err'):M.head));
  const kv=M.lock.slice();(Array.isArray(c.info)?c.info:[]).forEach(function(x){const n=x&&val(x.name),v=x&&val(x.value);if(n&&v)kv.push([n,v]);});
  const KV=function(l){return'<div class="ap-kv">'+l.map(function(r){return'<div'+(r[2]?' class="low"':'')+'><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div>';};
  rocApHtml(q('a'),(M.last?'<h4>'+T('h_last')+'</h4><div class="ar-l"><i class="ar-i"><ha-icon icon="'+M.last.icon+'"></ha-icon></i><div><b>'+E(M.last.name)+'</b><span>'+E(M.last.when)+'</span><span>'+E(M.last.text)+'</span></div></div>':'')
    +(M.who.length?'<h4>'+T('h_who')+'</h4>'+KV(M.who.map(function(w){return[w.name,w.when];})):'')+(kv.length?KV(kv):'')+(!P.edit&&D&&D.h&&card._hass.user&&card._hass.user.is_admin?'<button class="ap-bt end" data-ap="names">'+T('names')+'</button>':'')+(c.more?'<button class="ap-bt end" data-ap="more">'+E(rocWpT(lang,'more'))+'</button>':''));
  q('a').style.display=q('a').firstChild?'':'none';
  if(P.edit){rocApHtml(q('b'),'<h4>'+T('names_h')+'</h4><div class="ar-n">'+P.edit.map(function(r){const t=r.v===''?rocArT(lang,'n_all'):rocArT(lang,ROC_AR_STR.en['n_'+r.how]?'n_'+r.how:'n_x',{n:r.v});
    return'<label class="ar-r"><i class="ar-i"><ha-icon icon="'+ROC_AR_ICON[r.how]+'"></ha-icon></i><div><b>'+E(t)+'</b><small>'+(r.t?E(rocArWhen(lang,r.t,now)):T('never'))+'</small></div><input type="text" autocomplete="off" aria-label="'+E(t)+'" placeholder="'+T('names_p')+'" value="'+E(r.name)+'"></label>';}).join('')+'</div><p class="mu">'+T('names_new')+'</p><p class="ar-m" role="status">'+E(P.msg||'')+'</p><div class="ar-b"><button class="ap-bt" data-ap="names-x">'+T('cancel')+'</button><button class="ap-bt on" data-ap="names-ok">'+T('save')+'</button></div>');return;}
  rocApHtml(q('b'),'<h4>'+T('h_list',{n:M.n})+'</h4>'+(M.days.length?M.days.map(function(d){return'<div class="ar-d"><h5>'+E(d.name)+'</h5>'+d.rows.map(function(r){const x=r.how==='bell'||r.how==='alarm'?' '+r.how:'';return'<div class="ar-r'+x+'"><i class="ar-i'+x+'"><ha-icon icon="'+r.icon+'"></ha-icon></i><div><b>'+E(r.name)+'</b>'+(r.text?'<small>'+E(r.text)+'</small>':'')+'</div><time>'+E(r.time)+'</time></div>';}).join('')+'</div>';}).join('')+(M.short?'<p class="mu">'+T('old')+'</p>':''):'<p class="mu">'+T(rows?'none':'wait')+'</p>'));
}
