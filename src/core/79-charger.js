// ---- The panel for a charger (8.33.0) --------------------------------------------------------------
// `sections[].charger` turns a section into a wide panel for a plug with a meter that things are charged from: whether something
// charges and for how long, what it took over the last day with the hours the plug was off, and each of the last 14 days.
// `until: tariff`: an automation switches the plug by the tariff, so the panel says when it does it again. The card itself
// only turns the plug on and off. rocCgModel and rocCgRuns are pure.
const ROC_CG_STR={
  en:{title:'Charger',run:'Charging',idle:'Nothing is charging',wait:'Waiting for the low tariff',off:'Turned off',na:'Not responding',since:'Since {t}',sofar:'{n} kWh so far',last:'Last charged {t}.',at:'{d} at {t}',now:'now',
    on_at:'It turns on by itself at {t}.',on_next:'It turns on by itself with the next low tariff.',off_at:'It turns off by itself at {t}.',off_next:'It turns off by itself when the next low tariff ends.',na_h:'Check the plug and the Wi-Fi.',
    b_on:'Turn on',b_now:'Charge now',b_off:'Turn off',high:'It is the high tariff now.',c_p:'Power over the last 24 hours, W',c_off:'it was off',today:'Today',sum:'Last 14 days',err:'The command failed. Try it again.',a_p:'Power over the last 24 hours, at most {b} W',yest:'yesterday'},
  cs:{title:'Nabíječka',run:'Nabíjí se',idle:'Nic se nenabíjí',wait:'Čeká na levný proud',off:'Vypnuto',na:'Nehlásí se',since:'Od {t}',sofar:'zatím {n} kWh',last:'Naposledy se nabíjelo {t}.',at:'{d} v {t}',now:'teď',
    on_at:'Zapne se sama v {t}.',on_next:'Zapne se sama s dalším levným proudem.',off_at:'Vypne se sama v {t}.',off_next:'Vypne se sama, až skončí příští levný proud.',na_h:'Zkontroluj zásuvku a Wi-Fi.',
    b_on:'Zapnout',b_now:'Nabíjet hned',b_off:'Vypnout',high:'Teď je drahý proud.',c_p:'Příkon za posledních 24 hodin, W',c_off:'byla vypnutá',today:'Dnes',sum:'Za 14 dní',err:'Povel se nepovedl. Zkus to znovu.',a_p:'Příkon za posledních 24 hodin, nejvíc {b} W',yest:'včera'},
};
const ROC_CG_ABOVE=8;
function rocCgT(lang,k,v){const t=ROC_CG_STR[lang]||ROC_CG_STR.en;let s=t[k]!=null?t[k]:ROC_CG_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
function rocCgSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.charger&&typeof s.charger==='object'&&(id?s.id===id:true);})||null;}
function rocCgLim(c){const v=rocHcNum(c&&c.above);return v>=0?v:ROC_CG_ABOVE;}
// is it on, and does something charge: the same for the panel and for the picture on the photo (pure). null: it says nothing
function rocCgState(c,S){
  const s=c.switch?S[c.switch]:null,p=c.power?S[c.power]:null,w=rocPcGone(p)?NaN:rocPcW(p);
  if(c.switch?rocPcGone(s):!isFinite(w))return null;
  const on=!s||s.state==='on';return{on:on,w:isFinite(w)?w:NaN,run:on&&w>rocCgLim(c)};
}
// the times it charged (pure). rows: [[start, W, length]]; a short pause belongs to them
function rocCgRuns(rows,lim){
  const o=[];(rows||[]).forEach(function(r){if(!(r[1]>lim))return;const l=o[o.length-1],b=r[0]+r[2],k=r[1]*r[2]/36e8;if(l&&r[0]-l.b<=600001){l.b=b;l.k+=k;}else o.push({a:r[0],b:b,k:k});});return o;
}
function rocCgWhen(lang,t,now,day){const d=new Date(t),h=rocO2Time(lang,d);if(d.toDateString()===new Date(now).toDateString())return lang==='cs'?'v '+h:'at '+h;
  const n=d.toDateString()===new Date(now-864e5).toDateString()?rocCgT(lang,'yest'):d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'});return day?n.replace(/\.$/,''):rocCgT(lang,'at',{d:n,t:h});}
// what the panel says (pure). tar: rocApTariff, H: {rows, days, last} from the statistics, pend: what was just asked for
function rocCgModel(lang,c,S,now,tar,H,pend){
  const T=function(k,v){return rocCgT(lang,k,v);},X=rocCgState(c,S),lim=rocCgLim(c);if(!X)return{kind:'na',head:T('na'),line:'',msg:T('na_h'),hint:'',btn:null,watts:'',kv:[]};
  const on=pend===undefined?X.on:pend,run=on&&X.run,auto=c.until==='tariff'&&!!tar,high=!!(tar&&tar.high),end=tar&&tar.until>now?rocO2Time(lang,tar.until):'',R=rocCgRuns(H&&H.rows,lim),L=R[R.length-1];
  const kind=run?'run':on?'idle':auto&&high?'wait':'off',cur=run&&L&&now-L.b<9e5?L:null,last=run?'':L?rocCgWhen(lang,L.b,now):H&&H.last?rocCgWhen(lang,H.last,now,true):''; // the hours only know the day
  const auto_=!auto?'':on?(high?T('off_next'):end?T('off_at',{t:end}):''):high?(end?T('on_at',{t:end}):''):T('on_next');
  const D=H&&H.days?H.days.filter(function(d){return isFinite(d.v);}):[],kw=function(v){return rocHcFmt(lang,v,v<1?2:1)+' kWh';},kv=[];
  if(D.length){const t=H.days[H.days.length-1].v;if(isFinite(t))kv.push([T('today'),kw(t)]);kv.push([T('sum'),kw(D.reduce(function(a,d){return a+d.v;},0))]);}
  return{kind:kind,run:run,on:on,head:T(kind),watts:on&&isFinite(X.w)?Math.round(X.w)+' W':'',line:cur?[T('since',{t:rocO2Time(lang,cur.a)}),cur.k>=.005?T('sofar',{n:rocHcFmt(lang,cur.k,2)}):''].filter(Boolean).join(', '):'',
    msg:last?T('last',{t:last}):'',hint:[!on&&high&&auto?T('high'):'',auto_].filter(Boolean).join(' '),btn:c.switch?{to:on?'off':'on',text:T(on?'b_off':auto&&high?'b_now':'b_on')}:null,kv:kv};
}
// the day as a picture (pure): rows [[start, W, length]], off: [[from, to]]
function rocCgPic(lang,rows,off,from,to,w,h){
  const R=(rows||[]).filter(function(p){return isFinite(p[1])&&p[0]+p[2]>from&&p[0]<to;});if(!R.length||!(w>120))return null;
  const mx=Math.max.apply(null,R.map(function(p){return p[1];}).concat([10])),st=rocWpStep(mx,3),hi=Math.ceil(mx/st-1e-9)*st,f=function(v){return v.toFixed(1);},A=rocWpAxis(lang,from,to,w,h,0,hi,st,function(v){return rocHcFmt(lang,v,0);}),y0=A.y(0),P=ROC_WP_PAD;
  let d='',e=null,a='';const X=function(t){return A.x(Math.max(from,Math.min(to,t)));};
  R.forEach(function(p){const x=X(p[0]),y=A.y(Math.max(0,p[1]));if(e===null||p[0]-e>6e5){if(e!==null)a+='V'+f(y0)+'Z';d+='M'+f(x)+' '+f(y);a+='M'+f(x)+' '+f(y0)+'V'+f(y);}else{d+='L'+f(x)+' '+f(y);a+='L'+f(x)+' '+f(y);}e=p[0]+p[2];d+='H'+f(X(e));a+='H'+f(X(e));});a+='V'+f(y0)+'Z';
  return{pts:R,h:'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+rocHcEsc(rocCgT(lang,'a_p',{b:rocHcFmt(lang,mx,0)}))+'">'
    +(off||[]).map(function(s){return'<rect class="cg-o" x="'+f(X(s[0]))+'" y="'+P.t+'" width="'+f(Math.max(1,X(s[1])-X(s[0])))+'" height="'+f(y0-P.t)+'" fill="#8b95a3" fill-opacity=".17"/>';}).join('')+A.s
    +'<path d="'+a+'" fill="#4fd487" fill-opacity=".16"/><path d="'+d+'" fill="none" stroke="#4fd487" stroke-width="2.5" stroke-linejoin="round"/><line data-wp-x y1="'+P.t+'" y2="'+f(y0)+'" stroke="#eef1f5" stroke-opacity=".55" visibility="hidden"/></svg>'};
}
const ROC_CG_CSS='.cg-g{display:grid;gap:12px;}.cg-g .ap-b{gap:14px;align-content:start;}.cg-a .ic{flex:1 1 auto;min-height:130px;display:flex;align-items:center;justify-content:center;}.cg-a .ic img{max-width:100%;height:min(var(--ap-ph,210px),230px);object-fit:contain;display:block;}'
  +'.cg-r{position:relative;width:min(var(--ap-ph,200px),200px);aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-sizing:border-box;border:8px solid rgba(255,255,255,.09);color:#8b95a3;--mdc-icon-size:54px;}.cg-r b{font-size:38px;line-height:1;font-weight:700;letter-spacing:-.02em;color:#eef1f5;font-variant-numeric:tabular-nums;white-space:nowrap;}.cg-r.run{color:#4fd487;border-color:rgba(79,212,135,.22);}.cg-r.wait{color:var(--roc-active-c);border-color:rgba(255,179,92,.3);}'
  +'.cg-r.run::before{content:"";position:absolute;inset:-8px;border-radius:50%;background:conic-gradient(rgba(79,212,135,0) 20%,#4fd487 50%,rgba(79,212,135,0) 51%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 8px),#000 calc(100% - 7.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 8px),#000 calc(100% - 7.5px));animation:cg-t 3.4s linear infinite;}@keyframes cg-t{to{transform:rotate(360deg);}}@media(prefers-reduced-motion:reduce){.cg-r.run::before{animation:none;}}'
  +'.cg-g p{margin:0;font-size:16px;line-height:1.4;color:#d5dae0;}.cg-g p:empty{display:none;}.cg-g p.mu{color:#aab2bd;font-size:15px;}.cg-g .wp-ct{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;color:#aab2bd;font-weight:500;}.cg-g .wp-ct i{background:#8b95a3;opacity:.4;}.cg-g .wp-pic{flex:1 1 auto;height:auto;min-height:clamp(170px,var(--ap-ph,210px),240px);}.cg-g .wp-pic svg{position:absolute;left:0;top:0;}.cg-g .cg-d{display:grid;gap:14px;}'
  +'@container (min-width:820px){.cg-g{grid-template-columns:minmax(240px,.75fr) minmax(0,1.5fr) minmax(250px,1fr);}}@container (max-width:819px){.cg-r{width:150px;}.cg-r b{font-size:30px;}.cg-a .ic{min-height:0;}}';
function rocCgOpen(card,id){
  const sec=rocCgSec(card&&card._config,id);if(!sec||!card._hass)return;const lang=rocHcLang(card._hass),c=sec.charger;
  const P=rocWsOpen(card,sec,'cg',sec.title||c.name||rocCgT(lang,'title'),ROC_AP_CSS+ROC_WP_CSS+ROC_PC_CSS+ROC_CG_CSS,'<div class="cg-g"><section class="ap-b cg-a" data-cg="a"></section><section class="ap-b" data-cg="b"><div class="wp-ct"><b></b><span><i></i></span></div><div class="wp-pic" data-wp-pic="c"></div></section><section class="ap-b" data-cg="c"></section></div>',{update:rocCgUpdate,click:rocCgClick});
  if(!P)return;
  ['pointermove','pointerdown','pointerleave'].forEach(function(n){P.el.addEventListener(n,function(e){rocWpPoint(card,e);});});
  rocWsTpl(card,P,(Array.isArray(c.info)?c.info:[]).reduce(function(l,q){return l.concat(q?[q.name,q.value]:[]);},[]));rocApUpdate(card);
}
// five minutes at a time for the day, hours for the 14 days, and when the plug was on. Means only: a plug that is turned on
// takes more for a moment, and that is no charging (8.33.1)
function rocCgLoad(card,c){
  const hass=card._hass,now=Date.now(),k=[c.power,c.energy,c.switch,c.switch&&hass.states[c.switch]&&hass.states[c.switch].state].join();if(typeof hass.callWS!=='function')return;
  const D=card._cgSt;if(D&&D.k===k&&now-D.at<300000)return;
  const same=D&&D.ids===c.power,N=card._cgSt={k:k,ids:c.power,at:now,day:same?D.day:null,en:same?D.en:null,pw:same?D.pw:null,sw:same?D.sw:null},iso=function(t){return new Date(t).toISOString();},done=function(){if(card._ap&&card._ap.kind==='cg')rocApUpdate(card);};
  const ask=function(m,ok,no){let p;try{p=Promise.resolve(hass.callWS(m));}catch(e){p=Promise.reject(e);}p.then(ok).catch(function(e){no();console.warn('[room-overlay-card] charger panel:',e);}).then(done);};
  if(c.power)ask({type:'recorder/statistics_during_period',start_time:iso(now-864e5-3e5),end_time:iso(now),statistic_ids:[c.power],period:'5minute',types:['mean'],units:{power:'W'}},
    function(r){N.day=(r&&r[c.power]||[]).map(function(x){const a=rocAnMs(x.start),b=rocAnMs(x.end);return[a,rocHcNum(x.mean),b>a?b-a:3e5];});},function(){N.day=N.day||[];});else N.day=[];
  const from=new Date(now);from.setHours(0,0,0,0);from.setDate(from.getDate()-ROC_PC_DAYS+1);const ids=[c.energy,c.power].filter(Boolean);
  if(ids.length)ask({type:'recorder/statistics_during_period',start_time:from.toISOString(),end_time:iso(now),statistic_ids:ids,period:'hour',types:['change','mean'],units:{energy:'kWh',power:'W'}},function(r){N.en=r&&r[c.energy]||[];N.pw=(r&&r[c.power]||[]).map(function(x){return{start:x.start,max:x.mean};});},function(){N.en=N.en||[];N.pw=N.pw||[];});
  if(c.switch)ask({type:'history/history_during_period',start_time:iso(now-864e5),end_time:iso(now),entity_ids:[c.switch],minimal_response:true,no_attributes:true,significant_changes_only:false},
    function(r){N.sw=(r&&r[c.switch]||[]).map(function(x){return[rocAnMs(x.lc!==undefined?x.lc:x.lu!==undefined?x.lu:x.last_changed),String(x.s!==undefined?x.s:x.state)];});},function(){N.sw=N.sw||[];});
}
function rocCgNow(card,sec){
  const P=card._ap,c=sec.charger,lang=rocHcLang(card._hass),S=card._hass.states,now=Date.now(),D=card._cgSt,d=D&&D.en?rocPcDays(D.en,D.pw,now,rocCgLim(c)):null;let tar=null;
  if(c.until==='tariff')try{const X=rocOvStX(card);tar=rocApTariff(card._config,S,X.house);}catch(_){}
  const on=c.switch&&S[c.switch]&&S[c.switch].state==='on',pd=c.switch?rocCtPend(P.pend,'g'+c.switch,on,now):on;
  return{c:c,lang:lang,now:now,D:D,days:d,M:rocCgModel(lang,c,S,now,tar,{rows:D&&D.day,days:d&&d.days,last:d&&d.last},pd===on?undefined:String(pd)==='true')};
}
function rocCgClick(card,k,v){
  const P=card._ap,sec=rocCgSec(card._config,P.id);if(!sec)return;const c=sec.charger;
  if(k==='more'&&c.more){rocApClose(card);card._exec(c.more,null);return;}
  if(k==='plug'&&c.switch){const id='g'+c.switch,bad=function(e){delete P.pend[id];P.err=true;console.warn('[room-overlay-card] charger:',(e&&e.message)||e);if(card._ap===P)rocApUpdate(card);};P.err=false;P.pend[id]={v:v==='on',at:Date.now()};
    try{const r=card._hass.callService('homeassistant',v==='on'?'turn_on':'turn_off',{entity_id:c.switch});if(r&&r.catch)r.catch(bad);}catch(e){bad(e);}}
  rocApUpdate(card);
}
function rocCgUpdate(card){
  const P=card._ap,sec=rocCgSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  rocCgLoad(card,sec.charger);
  const X=rocCgNow(card,sec),c=X.c,M=X.M,lang=X.lang,now=X.now,E=rocHcEsc,T=function(k,v){return E(rocCgT(lang,k,v));},q=function(k){return P.el.querySelector('[data-cg="'+k+'"]');},val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);};
  rocHtml(P.el.querySelector('[data-ap-h]'),E(M.head));rocHtml(P.el.querySelector('[data-ap-x]'),E(M.line));
  const im=M.run&&c.image_active||c.image;
  rocApHtml(q('a'),'<div class="ic">'+(im?'<img src="'+E(im)+'" alt="" draggable="false">':'<div class="cg-r '+M.kind+'"><ha-icon icon="'+E(M.run?'mdi:lightning-bolt':c.icon||'mdi:power-plug')+'"></ha-icon>'+(M.watts?'<b>'+E(M.watts)+'</b>':'')+'</div>')+'</div>'+(im&&M.watts?'<div class="pc-s"><span></span><b>'+E(M.watts)+'</b></div>':'')
    +(P.err?'<p class="warn">'+T('err')+'</p>':'')+'<p>'+E(M.msg)+'</p>'+(M.btn?'<button class="ap-bt" data-ap="plug" data-v="'+M.btn.to+'">'+E(M.btn.text)+'</button>':'')+'<p class="mu">'+E(M.hint)+'</p>');
  const D=X.D,b=q('b'),pic=b.querySelector('[data-wp-pic]'),t1=Math.floor(now/6e4)*6e4,t0=t1-864e5,off=rocHdSpans(D&&D.sw||[],t0,t1,function(s){return s==='off';});b.style.display=c.power?'':'none';
  rocHtml(b.querySelector('.wp-ct b'),T('c_p'));const lg=b.querySelector('.wp-ct span');rocHtml(lg,'<i></i>'+T('c_off'));lg.style.visibility=off.length?'':'hidden';
  const W=Math.floor(pic.clientWidth),h=Math.floor(pic.clientHeight),key=[t1,W,h,D&&D.day?D.at+'.'+D.day.length:'-',off.length].join();
  if(pic._k!==key){pic._k=key;const o=D&&D.day?rocCgPic(lang,D.day,off,t0,t1,W,h):null;pic._c=o&&Object.assign(o,{fmt:function(v){return Math.round(v)+' W';}});pic._f=t0;pic._n=t1;pic.innerHTML=o?o.h+'<div class="hd-tip" data-wp-tip hidden></div>':'<p>'+E(rocWpT(lang,D&&D.day?'none':'load'))+'</p>';}
  const kv=M.kv.slice();(Array.isArray(c.info)?c.info:[]).forEach(function(x){const n=x&&val(x.name),v=x&&val(x.value);if(n&&v)kv.push([n,v]);});
  const ch=c.energy?(X.days?rocPcChart(lang,X.days.days,now):null):'';
  rocApHtml(q('c'),(c.energy?'<div class="wp-ct"><b>'+E(rocPcT(lang,'use'))+'</b></div>'+(ch||'<p class="mu">'+E(rocPcT(lang,ch===null?'wait':'none'))+'</p>'):'')
    +(kv.length?'<div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div>':'')+(c.more?'<button class="ap-bt end" data-ap="more">'+E(rocWpT(lang,'more'))+'</button>':''));
  q('c').style.display=q('c').firstChild?'':'none';
}
