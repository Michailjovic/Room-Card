// ---- The panel for hot water and the heating boiler (8.11.0) -------------------------------------
// `sections[].water` turns a section into a wide panel: the water heater on the left (its temperature over
// 24 hours, and when it heated), the boiler of the floor heating on the right (what it used hour by hour).
// "Details" opens the water heater alone: its target, and what it used. rocWpModel is pure.
// The card only sets the target; when the water is heated is an automation's job (`until: tariff` says so).
const ROC_WP_STR={
  en:{title:'Water',head:'Water {t}',h_on:'heating up',k_on:'the boiler heats',k_off:'the boiler is idle',k_bad:'the boiler has a fault',
    st_on:'Heating',st_idle:'Keeps warm',st_off:'Off',st_na:'Not responding',st_bad:'Reports an error',
    on_g:'It heats to {g}.',on_r:'It heats to {g}, ready at {t}.',idle:'It does not heat.',used:'It used {n} today.',na:'Check the plug and the Wi-Fi.',err_1:'It reports an error.',err_n:'It reports errors: {n}.',
    kt_on:'Heating',kt_off:'Idle',kt_bad:'Fault',takes:'It takes {p}.',warm:'It is warm enough everywhere.',today:'today',
    c_t:'Water temperature, last 24 hours',c_tl:'it was heating',c_k:'Energy per hour, kWh',load:'Reading the last day…',none:'No history yet.',nowx:'now',
    more:'Details',heat:'Open the heating',d_h:'The water has {t}',tgt:'Heat to',until_l:'It applies until {t} at the latest. Then the automation sets it again.',until_h:'The automation sets it again in the low tariff from {t}.',
    boost:'Heat to {g} now',rest:'Stop heating',vt:'It is the high tariff now, until {t}.',vt0:'It is the high tariff now.',day:'Today',en:'Used',err:'Errors',err_0:'none',all:'Measurements',a_t:'Water temperature over the last 24 hours, {a} to {b}',a_k:'Energy of the boiler per hour over the last 24 hours, at most {b} kWh'},
  cs:{title:'Voda',head:'Voda {t}',h_on:'ohřívá se',k_on:'kotel topí',k_off:'kotel stojí',k_bad:'kotel má poruchu',
    st_on:'Ohřívá',st_idle:'Drží teplo',st_off:'Vypnuto',st_na:'Nehlásí se',st_bad:'Hlásí chybu',
    on_g:'Ohřívá na {g}.',on_r:'Ohřívá na {g}, hotovo v {t}.',idle:'Teď neohřívá.',used:'Dnes spotřeboval {n}.',na:'Zkontroluj zásuvku a Wi-Fi.',err_1:'Hlásí chybu.',err_n:'Hlásí chyby: {n}.',
    kt_on:'Topí',kt_off:'Stojí',kt_bad:'Porucha',takes:'Odebírá {p}.',warm:'Všude je dost teplo.',today:'dnes',
    c_t:'Teplota vody za 24 hodin',c_tl:'kdy ohříval',c_k:'Spotřeba za hodinu, kWh',load:'Načítám poslední den…',none:'Historie zatím není.',nowx:'teď',
    more:'Podrobnosti',heat:'Otevřít topení',d_h:'Voda má {t}',tgt:'Ohřívat na',until_l:'Platí nejdéle do {t}, pak cíl zase nastaví automatika.',until_h:'V levném proudu od {t} cíl zase nastaví automatika.',
    boost:'Ohřát teď na {g}',rest:'Přestat ohřívat',vt:'Teď je drahý proud, až do {t}.',vt0:'Teď je drahý proud.',day:'Dnes',en:'Spotřeba',err:'Chyby',err_0:'žádné',all:'Měření a rozbor',a_t:'Teplota vody za posledních 24 hodin, {a} až {b}',a_k:'Spotřeba kotle po hodinách za posledních 24 hodin, nejvíc {b} kWh'},
};
function rocWpT(lang,k,v){const t=ROC_WP_STR[lang]||ROC_WP_STR.en;let s=t[k]!=null?t[k]:ROC_WP_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
function rocWpSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.water&&typeof s.water==='object'&&(id?s.id===id:true);})||null;}
function rocWpHeats(w,S){const h=w&&w.heater;if(!h||!h.entity)return false;const s=S[h.entity],a=h.heating?S[h.heating]:null;return a?a.state==='on'||a.state==='heating':!!s&&(s.state==='heating'||!!(s.attributes&&s.attributes.hvac_action==='heating'));}
function rocWpErr(w,S){const h=w&&w.heater,s=h&&h.errors&&S[h.errors];if(!s)return 0;const n=rocHcNum(s.state);return isFinite(n)?Math.max(0,n):(s.state==='on'?1:0);}
function rocWpBad(w,S){return rocWpErr(w,S)>0;}
function rocWpIds(w){const h=w&&w.heater||{};return[h.entity,h.heating,h.errors].filter(function(x){return typeof x==='string'&&x;});}
// a power as a person reads it: 45 W, 6,4 kW
function rocWpPow(lang,st){
  const v=rocHcNum(st&&st.state),u=String(st&&st.attributes&&st.attributes.unit_of_measurement||'W');if(!isFinite(v))return'';
  const w=u==='kW'?v*1000:(u==='MW'?v*1e6:v);return w<1000?Math.round(w)+' W':rocHcFmt(lang,w/1000,1)+' kW';
}
function rocWpKwh(lang,st){
  const v=rocHcNum(st&&st.state),u=String(st&&st.attributes&&st.attributes.unit_of_measurement||'kWh');if(!isFinite(v))return'';
  const k=u==='Wh'?v/1000:(u==='MWh'?v*1000:v);return rocHcFmt(lang,k,k<1?2:1);
}
// What both say (pure). w: section.water, tar: rocApTariff, X: {boiler: its on/off entity, fault, rooms: {title, text, active} — the heating's row}
function rocWpModel(lang,w,S,now,tar,X){
  X=X||{};const T=function(k,v){return rocWpT(lang,k,v);},deg=function(v,d){return rocO2Deg(lang,v,d||0);},out={heater:null,boiler:null};
  const h=w.heater,b=w.boiler,gone=function(s){return!s||s.state==='unavailable'||s.state==='unknown';};
  if(h&&h.entity){
    const s=S[h.entity],a=s&&s.attributes||{},na=gone(s),on=!na&&rocWpHeats(w,S),err=rocWpErr(w,S),cur=na?NaN:rocHcNum(a.current_temperature!=null?a.current_temperature:s.state),tgt=na?NaN:rocHcNum(a.temperature);
    const rd=h.ready&&S[h.ready]?Date.parse(S[h.ready].state):NaN,rt=on&&rd>now+60000?rocO2Time(lang,rd):'',e=rocWpKwh(lang,S[h.energy_today]),off=!na&&s.state==='off';
    const num=function(v,d){v=rocHcNum(v);return isFinite(v)?v:d;};
    out.heater={name:String(h.name||a.friendly_name||h.entity),na:na,on:on,off:off,err:err,cur:cur,tgt:tgt,min:num(a.min_temp,40),max:num(a.max_temp,65),step:num(a.target_temp_step,1)||1,energy:e,
      status:T(na?'st_na':err?'st_bad':off?'st_off':on?'st_on':'st_idle'),cls:na||err?'bad':on?'on':'',
      msg:na?T('na'):[err?T(err>1?'err_n':'err_1',{n:err}):'',on?T(rt?'on_r':'on_g',{g:deg(tgt),t:rt}):'',e?T('used',{n:e+' kWh'}):''].filter(Boolean).join(' '),
      line:na?T('na'):on?T(rt?'on_r':'on_g',{g:deg(tgt),t:rt}):T('idle')};
  }
  if(b&&typeof b==='object'){
    const id=b.active||X.boiler,s=id?S[id]:null,p=b.power?S[b.power]:null,kw=rocHcNum(p&&p.state)*(/^kW$/.test(String(p&&p.attributes&&p.attributes.unit_of_measurement))?1000:1),na=id?gone(s):gone(p);
    const on=!na&&(id?s.state==='on':kw>200),bad=!!X.fault,q=X.rooms,say=q?(q.active?q.title+(q.text?', '+q.text:''):q.text):'';
    out.boiler={name:String(b.name||T('title')),na:na,on:on,bad:bad,energy:rocWpKwh(lang,S[b.energy_today]),status:T(bad?'kt_bad':na?'st_na':on?'kt_on':'kt_off'),cls:bad||na?'bad':on?'on':'',
      msg:[on&&isFinite(kw)?T('takes',{p:rocWpPow(lang,p)}):'',say?say.replace(/[.\s]*$/,'')+'.':''].filter(Boolean).join(' ')};
  }
  const H=out.heater,K=out.boiler,hd=[];
  if(H&&!H.na)hd.push(T('head',{t:deg(H.cur)})+(H.on?', '+T('h_on'):''));
  if(K&&!K.na)hd.push(T(K.bad?'k_bad':K.on?'k_on':'k_off'));
  const hs=hd.join(', ');out.head=hs?hs.charAt(0).toUpperCase()+hs.slice(1):T('title');
  out.high=!!(tar&&tar.high);out.until=tar&&isFinite(tar.until)?rocO2Time(lang,tar.until):'';
  out.sub=tar?rocApT(lang,out.until?(out.high?'high':'low'):(out.high?'high0':'low0'),{t:out.until}):'';
  return out;
}
function rocWpNow(card,sec){
  const X=rocOvStX(card),S=X.hass.states;let q=null;
  try{q=rocOvRow({type:'heating'},X);}catch(_){}
  return rocWpModel(X.lang,sec.water,S,X.now,rocApTariff(card._config,S,X.house),{boiler:X.house.boiler,fault:X.fault,rooms:q&&!X.fault?q:null});
}
// ----- the pictures (pure): w × h in px ------------------------------------------------------------
const ROC_WP_PAD={l:38,r:12,t:10,b:26};
function rocWpStep(r,n){const p=Math.pow(10,Math.floor(Math.log10(r/n||1)));return[1,2,2.5,5,10].map(function(m){return m*p;}).find(function(s){return r/s<=n;})||10*p;}
function rocWpAxis(lang,from,to,w,h,lo,hi,step,fy){
  const P=ROC_WP_PAD,f=function(v){return v.toFixed(1);},y=function(v){return P.t+(hi-v)/(hi-lo)*(h-P.t-P.b);},x=function(t){return P.l+(t-from)/(to-from)*(w-P.l-P.r);};let s='';
  for(let v=lo;v<=hi+1e-9;v+=step)s+='<line x1="'+P.l+'" x2="'+(w-P.r)+'" y1="'+f(y(v))+'" y2="'+f(y(v))+'" stroke="#2f3641"/><text x="'+(P.l-8)+'" y="'+f(y(v)+4.5)+'" text-anchor="end">'+rocHcEsc(fy(v))+'</text>';
  const d=new Date(from);d.setMinutes(0,0,0);
  for(let i=1;i<=25;i++){const t=d.getTime()+i*3600000,hr=new Date(t).getHours(),q=x(t);if(hr%6||t>to||q<P.l+10||q>w-P.r-44)continue;s+='<text x="'+f(q)+'" y="'+(h-6)+'" text-anchor="middle">'+rocHcEsc(rocO2Time(lang,t))+'</text>';}
  return{s:s+'<text x="'+(w-P.r)+'" y="'+(h-6)+'" text-anchor="end">'+rocHcEsc(rocWpT(lang,'nowx'))+'</text>',x:x,y:y};
}
function rocWpLine(lang,rows,spans,from,to,w,h){
  const T=(rows||[]).filter(function(p){return isFinite(p[1]);});let pts=T.filter(function(p){return p[0]>=from&&p[0]<=to;}),v0=NaN;T.forEach(function(p){if(p[0]<from)v0=p[1];});
  if(isFinite(v0))pts.unshift([from,v0]);if(!pts.length||!(w>120))return null;pts.push([to,pts[pts.length-1][1]]);
  let a=Infinity,b=-Infinity;pts.forEach(function(p){a=Math.min(a,p[1]);b=Math.max(b,p[1]);});
  const st=Math.max(5,rocWpStep(Math.max(10,b-a),4)),lo=Math.floor((a-.5)/st)*st,hi=Math.max(lo+2*st,Math.ceil((b+.5)/st)*st),f=function(v){return v.toFixed(1);};
  const A=rocWpAxis(lang,from,to,w,h,lo,hi,st,function(v){return rocHcFmt(lang,v,0)+'°';}),L=rocHdThin(pts,from,to,240),yb=h-ROC_WP_PAD.b;
  let d='M'+f(A.x(L[0][0]))+' '+f(A.y(L[0][1]));for(let i=1;i<L.length;i++)d+='L'+f(A.x(L[i][0]))+' '+f(A.y(L[i][1]));
  return{pts:pts,h:'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+rocHcEsc(rocWpT(lang,'a_t',{a:rocO2Deg(lang,a,0),b:rocO2Deg(lang,b,0)}))+'">'
    +(spans||[]).map(function(s){return'<rect x="'+f(A.x(s[0]))+'" y="'+ROC_WP_PAD.t+'" width="'+f(Math.max(2,A.x(s[1])-A.x(s[0])))+'" height="'+(yb-ROC_WP_PAD.t)+'" fill="#c98a45" fill-opacity=".3"/>';}).join('')+A.s
    +'<path d="'+d+'L'+f(A.x(to))+' '+yb+'L'+f(A.x(L[0][0]))+' '+yb+'Z" fill="#5eb3ff" fill-opacity=".13"/><path d="'+d+'" fill="none" stroke="#5eb3ff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><line data-wp-x y1="'+ROC_WP_PAD.t+'" y2="'+yb+'" stroke="#eef1f5" stroke-opacity=".55" visibility="hidden"/></svg>'};
}
function rocWpBars(lang,rows,from,to,w,h){ // rows: [[start of the hour, kWh]]
  const R=(rows||[]).filter(function(p){return isFinite(p[1])&&p[0]>=from-1&&p[0]<to;});if(!R.length||!(w>120))return null;
  const mx=Math.max.apply(null,R.map(function(p){return p[1];}).concat([.1])),st=rocWpStep(mx,3),hi=Math.ceil(mx/st-1e-9)*st,dg=st<1?(st<.1?2:1):(st%1?1:0),f=function(v){return v.toFixed(1);};
  const A=rocWpAxis(lang,from,to,w,h,0,hi,st,function(v){return rocHcFmt(lang,v,v?dg:0);}),bw=Math.max(3,(A.x(from+3600000)-A.x(from))*.72),y0=A.y(0);
  return{pts:R,bars:true,h:'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+rocHcEsc(rocWpT(lang,'a_k',{b:rocHcFmt(lang,mx,1)}))+'">'+A.s
    +R.map(function(p){const x=A.x(p[0]+1800000)-bw/2,y=Math.min(y0-1,A.y(Math.max(0,p[1]))),r=Math.min(3,bw/2,y0-y);return'<path d="M'+f(x)+' '+f(y0)+'V'+f(y+r)+'Q'+f(x)+' '+f(y)+' '+f(x+r)+' '+f(y)+'H'+f(x+bw-r)+'Q'+f(x+bw)+' '+f(y)+' '+f(x+bw)+' '+f(y+r)+'V'+f(y0)+'Z" fill="#c98a45"/>';}).join('')
    +'<line data-wp-x y1="'+ROC_WP_PAD.t+'" y2="'+f(y0)+'" stroke="#eef1f5" stroke-opacity=".55" visibility="hidden"/></svg>'};
}
// ----- what is read: the heater's day (shared with the overview's row) and the boiler's hours --------
function rocWpRowOf(w){return{type:'hot_water',entity:w.heater&&w.heater.entity,active_entity:w.heater&&w.heater.heating};}
function rocWpLoad(card,w){
  const hass=card._hass,now=Date.now();if(!hass||typeof hass.callWS!=='function')return;
  if(w.heater&&w.heater.entity)rocScLoad(card,[rocWpRowOf(w)],{hass:hass,house:{}});
  const id=w.boiler&&w.boiler.energy,D=card._wpSt;if(!id||(D&&D.id===id&&now-D.at<600000))return;
  const N=card._wpSt={id:id,at:now,rows:D&&D.id===id?D.rows:null};
  const from=new Date(now-86400000);from.setMinutes(0,0,0);let p;
  try{p=Promise.resolve(hass.callWS({type:'recorder/statistics_during_period',start_time:from.toISOString(),end_time:new Date(now).toISOString(),statistic_ids:[id],period:'hour',types:['change'],units:{energy:'kWh'}}));}catch(e){p=Promise.reject(e);}
  p.then(function(r){N.rows=(r&&Array.isArray(r[id])?r[id]:[]).map(function(x){return[rocAnMs(x.start),rocHcNum(x.change)];});if(card._ap&&card._ap.kind==='water')rocApUpdate(card);})
    .catch(function(e){N.rows=N.rows||[];console.warn('[room-overlay-card] water panel:',e);if(card._ap&&card._ap.kind==='water')rocApUpdate(card);});
}
// draws the pictures of the open view into their places; only when the data, the minute or the size changed
function rocWpPics(card,w,lang){
  const P=card._ap;if(!P)return;const now=Math.floor(Date.now()/60000)*60000,from=now-86400000,S=card._hass.states;
  P.el.querySelectorAll('[data-wp-pic]').forEach(function(el){
    const k=el.getAttribute('data-wp-pic'),W=Math.floor(el.clientWidth),H=Math.floor(el.clientHeight);let raw,key;
    if(k==='t'){
      const n=rocScNeeds(rocWpRowOf(w),{hass:card._hass,house:{}})[0],cur=n?rocHcNum(n[1]?S[n[0]].attributes[n[1]]:S[n[0]].state):NaN;raw=n?rocScHist(card,n[0],n[1]):[];
      key=[now,W,H,cur,raw?raw.length:'b',w.heater.heating&&S[w.heater.heating]?S[w.heater.heating].state:''].join();if(el._k===key)return;el._k=key;
      const hs=w.heater.heating?rocScHist(card,w.heater.heating,''):[];
      el._c=raw?rocWpLine(lang,isFinite(cur)?raw.concat([[now,cur]]):raw,rocHdSpans(hs||[],from,now,function(v){return v==='on'||v==='heating';}),from,now,W,H):null;
    }else{
      raw=card._wpSt&&card._wpSt.rows;key=[Math.floor(now/3600000),W,H,raw?raw.length+':'+card._wpSt.at:'b'].join();if(el._k===key)return;el._k=key;
      const d=new Date(now-86400000);d.setMinutes(0,0,0);el._c=raw?rocWpBars(lang,raw,d.getTime(),now,W,H):null;
    }
    el.innerHTML=el._c?el._c.h+'<div class="hd-tip" data-wp-tip hidden></div>':'<p>'+rocHcEsc(rocWpT(lang,raw?'none':'load'))+'</p>';el._f=from;el._n=now;
  });
}
// a finger or the pointer over a picture: the time and the value there
function rocWpPoint(card,e){
  const el=e.target.closest&&e.target.closest('[data-wp-pic]'),P=card._ap;if(!P||!P.el)return;
  P.el.querySelectorAll('[data-wp-pic]').forEach(function(q){if(q!==el||e.type==='pointerleave'){const l=q.querySelector('[data-wp-x]'),t=q.querySelector('[data-wp-tip]');if(l)l.setAttribute('visibility','hidden');if(t)t.hidden=true;}});
  if(!el||!el._c||e.type==='pointerleave')return;
  const C=el._c,R=el.getBoundingClientRect(),sc=R.width/(el.clientWidth||1)||1,x=(e.clientX-R.left)/sc,w=el.clientWidth,Q=ROC_WP_PAD,lang=rocHcLang(card._hass);
  let from=el._f;if(C.bars){const d=new Date(el._n-86400000);d.setMinutes(0,0,0);from=d.getTime();}
  const t=from+(Math.max(Q.l,Math.min(w-Q.r,x))-Q.l)/(w-Q.l-Q.r)*(el._n-from);let p=null;
  if(C.bars)p=C.pts.find(function(q){return t>=q[0]&&t<q[0]+3600000;});else C.pts.forEach(function(q){if(q[0]<=t)p=q;});
  const l=el.querySelector('[data-wp-x]'),tip=el.querySelector('[data-wp-tip]');if(!p||!tip){if(tip)tip.hidden=true;if(l)l.setAttribute('visibility','hidden');return;}
  const tx=C.bars?Q.l+(p[0]+1800000-from)/(el._n-from)*(w-Q.l-Q.r):Math.max(Q.l,Math.min(w-Q.r,x));l.setAttribute('x1',tx);l.setAttribute('x2',tx);l.setAttribute('visibility','visible');
  tip.innerHTML=(C.bars?rocHcEsc(rocO2Time(lang,p[0])+'–'+rocO2Time(lang,p[0]+3600000)):rocHcEsc(rocO2Time(lang,t)))+'<b>'+rocHcEsc(C.bars?rocHcFmt(lang,p[1],2)+' kWh':rocO2Deg(lang,p[1],0))+'</b>';tip.hidden=false;
  const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(w-tw,tx+(tx>w/2?-tw-10:10)))+'px';
}
// ----- the panel -----------------------------------------------------------------------------------
const ROC_WP_CSS='.wp-g{display:grid;gap:12px;}.wp-g .ap-b{gap:12px;}.wp-top{display:flex;justify-content:space-between;gap:12px;height:150px;}.wp-top .l{display:flex;flex-direction:column;min-width:0;}.wp-top .st{font-size:15px;line-height:1.35;font-weight:500;color:#aab2bd;margin-top:2px;}.wp-top .st.on{color:var(--roc-active-c);}.wp-top .st.bad{color:#ff9d93;}.wp-top .v{margin-top:auto;font-size:52px;line-height:1;font-weight:700;letter-spacing:-.03em;white-space:nowrap;font-variant-numeric:tabular-nums;}.wp-top .v small{font-size:18px;font-weight:500;letter-spacing:0;color:#aab2bd;margin-left:6px;}.wp-top img{flex:none;height:100%;width:auto;max-width:44%;object-fit:contain;display:block;}.wp-top ha-icon{--mdc-icon-size:84px;color:#aab2bd;}'
  +'.wp-m{margin:0;font-size:15px;line-height:1.4;color:#d5dae0;min-height:21px;}.wp-ct{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;line-height:1.3;color:#aab2bd;font-weight:500;}.wp-ct span{display:inline-flex;align-items:center;gap:7px;font-weight:400;white-space:nowrap;}.wp-ct i{width:14px;height:12px;border-radius:3px;background:#c98a45;opacity:.55;}.wp-pic{position:relative;height:160px;touch-action:pan-y;min-width:0;overflow:hidden;}.wp-pic svg{display:block;}.wp-pic text{font-size:13px;fill:#aab2bd;}.wp-pic>p{margin:0;padding-top:58px;text-align:center;color:#aab2bd;font-size:15px;}'
  +'.wp-two{display:flex;gap:10px;}.wp-two .ap-bt{flex:1 1 0;}.roc-ws-water .ct-step b{font-size:50px;}'
  +'@container (min-width:820px){.wp-g{grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);}.wp-top{height:var(--wp-ph,220px);}.wp-top .v{font-size:60px;}}';
function rocWpOpen(card,id){
  const sec=rocWpSec(card&&card._config,id);if(!sec||!card._hass)return;
  const lang=rocHcLang(card._hass),w=sec.water,h=w.heater||{},P=rocWsOpen(card,sec,'water',sec.title||rocWpT(lang,'title'),ROC_AP_CSS+ROC_WP_CSS,'<div class="wp-g" data-wp-main></div><div class="ap-d" data-wp-det hidden></div>');
  if(!P)return;
  P.el.style.setProperty('--wp-ph',Math.max(120,Math.min(230,Math.round((P.el.parentNode.clientHeight||700)*0.94-440)))+'px');
  ['pointermove','pointerdown','pointerleave'].forEach(function(n){P.el.addEventListener(n,function(e){rocWpPoint(card,e);});});
  P.tpl={};P.un=[]; // the rows of his own: templates live while the panel is open
  (Array.isArray(h.info)?h.info:[]).forEach(function(q){['name','value'].forEach(function(k){
    const t=q&&q[k];if(!rocTmpl(t)||P.tpl[t]!==undefined||!card._hass.connection)return;P.tpl[t]='';
    try{P.un.push(card._hass.connection.subscribeMessage(function(m){P.tpl[t]=m&&m.result!=null?String(m.result).trim():'';if(card._ap===P)rocApUpdate(card);},{type:'render_template',template:t}).catch(function(e){console.warn('[room-overlay-card] template failed:',t,e);return null;}));}catch(_){}
  });});
  rocWpLoad(card,w);rocApUpdate(card);
}
function rocWpClosed(P){(P.un||[]).forEach(function(p){Promise.resolve(p).then(function(u){if(typeof u==='function')u();}).catch(function(){});});P.un=[];}
function rocWpSet(card,h,v,wait){
  const P=card._ap,id=h.entity;P.pend['w'+id]={v:v,at:Date.now()};clearTimeout(P.pend['#w'+id]);
  const go=function(){delete P.pend['#w'+id];const p=card._hass.callService('water_heater','set_temperature',{entity_id:id,temperature:v});if(p&&p.catch)p.catch(function(e){delete P.pend['w'+id];console.warn('[room-overlay-card] water_heater.set_temperature failed:',(e&&e.message)||e);});};
  if(wait)P.pend['#w'+id]=setTimeout(go,900);else go(); // a few taps in a row are one change
}
function rocWpClick(card,k,v){
  const P=card._ap,sec=rocWpSec(card._config,P.id);if(!sec)return;const h=sec.water.heater||{};
  const v0=P.view;
  if(k==='details'){P.view='heater';P.el.scrollTop=0;}
  else if(k==='back')P.view=null;
  else if(k==='heat'){rocApClose(card);rocHpOpen(card);return;}
  else if(k==='temp')rocWpSet(card,h,+v,true);
  else if(k==='set')rocWpSet(card,h,+v,false);
  else if(k==='more'&&h.more){rocApClose(card);card._exec(h.more,null);return;}
  rocApUpdate(card);rocApFocus(P,v0);
}
function rocWpUpdate(card){
  const P=card._ap,sec=rocWpSec(card._config,P.id);if(!sec){rocApClose(card);return;}
  const w=sec.water,lang=rocHcLang(card._hass),E=rocHcEsc,T=function(k,v){return E(rocWpT(lang,k,v));},M=rocWpNow(card,sec),H=M.heater,K=M.boiler,q=function(s){return P.el.querySelector(s);},D=P.view==='heater'&&H;
  q('[data-ap="back"]').hidden=!D;q('[data-wp-main]').hidden=!!D;q('[data-wp-main]').style.display=D?'none':'';q('[data-wp-det]').hidden=!D;
  rocHtml(q('[data-ap-h]'),E(D?(H.na?H.name:rocWpT(lang,'d_h',{t:rocO2Deg(lang,H.cur,0)})):M.head));rocHtml(q('[data-ap-x]'),E(D?(H.na?'':H.line):M.sub));
  // the frames are written once; words, numbers and pictures have their own places, so that a picture is not drawn again with every word
  const pic=function(c,on,ic){const i=on&&c.image_active||c.image;return i?'<img src="'+E(i)+'" alt="" draggable="false">':'<ha-icon icon="'+ic+'"></ha-icon>';};
  if(!D){
    const top=function(o,c,v,ic){return'<div class="l"><h4>'+E(o.name)+'</h4><span class="st '+o.cls+'">'+E(o.status)+'</span><span class="v">'+v+'</span></div>'+pic(c,o.on,ic);};
    if(!P.main){P.main=true;q('[data-wp-main]').innerHTML=(H?'<section class="ap-b"><div class="wp-top" data-wp="ht"></div><p class="wp-m" data-wp="hm"></p><div class="wp-ct"><b>'+T('c_t')+'</b>'+(w.heater.heating?'<span><i></i>'+T('c_tl')+'</span>':'')+'</div><div class="wp-pic" data-wp-pic="t"></div><button class="ap-bt" data-ap="details">'+T('more')+'</button></section>':'')
      +(K?'<section class="ap-b"><div class="wp-top" data-wp="kt"></div><p class="wp-m" data-wp="km"></p>'+(w.boiler.energy?'<div class="wp-ct"><b>'+T('c_k')+'</b></div><div class="wp-pic" data-wp-pic="k"></div>':'')+(rocHpRooms(card._config,rocFpCfgAny(card._config,-1)).length?'<button class="ap-bt end" data-ap="heat">'+T('heat')+'</button>':'')+'</section>':'');}
    if(H){rocHtml(q('[data-wp="ht"]'),top(H,w.heater,E(rocO2Deg(lang,H.cur,0)),'mdi:water-boiler'));rocHtml(q('[data-wp="hm"]'),E(H.msg));}
    if(K){rocHtml(q('[data-wp="kt"]'),top(K,w.boiler,K.energy?E(K.energy)+'<small>kWh '+T('today')+'</small>':E(rocWpPow(lang,card._hass.states[w.boiler.power])),'mdi:fire'));rocHtml(q('[data-wp="km"]'),E(K.msg));}
  }else{
    const now=Date.now(),tg=rocHcNum(rocCtPend(P.pend,'w'+w.heater.entity,H.tgt,now)),bo=rocHcNum(w.heater.boost),re=isFinite(rocHcNum(w.heater.rest))?rocHcNum(w.heater.rest):H.min,st=H.step,up=isFinite(tg)&&tg>re;
    if(!q('[data-wp="d1"]'))q('[data-wp-det]').innerHTML='<section class="ap-b" data-wp="d1"></section><section class="ap-b"><div data-wp="d2" style="display:contents"></div><div class="wp-ct"><b>'+T('c_t')+'</b>'+(w.heater.heating?'<span><i></i>'+T('c_tl')+'</span>':'')+'</div><div class="wp-pic" data-wp-pic="t"></div></section><section class="ap-b" data-wp="d3"></section>';
    rocApHtml(q('[data-wp="d1"]'),'<div class="pc">'+pic(w.heater,H.on,'mdi:water-boiler')+'<div><b>'+E(rocO2Deg(lang,H.cur,0))+'</b><span class="'+H.cls+'">'+E(H.status)+'</span></div></div>');
    const step=isFinite(tg)&&!H.na?'<div class="ct-step"><button data-ap="temp" data-v="'+Math.max(H.min,tg-st)+'" aria-label="'+T('tgt')+': '+E(rocCtT(lang,'less'))+'"'+(tg<=H.min?' disabled':'')+'>−</button><b>'+E(rocO2Deg(lang,tg,st%1?1:0))+'</b><button data-ap="temp" data-v="'+Math.min(H.max,tg+st)+'" aria-label="'+T('tgt')+': '+E(rocCtT(lang,'more'))+'"'+(tg>=H.max?' disabled':'')+'>+</button></div>':'';
    const can=isFinite(bo)&&tg<bo&&H.cur<bo&&!H.on,bt=(can?'<button class="ap-bt" data-ap="set" data-v="'+bo+'">'+T('boost',{g:rocO2Deg(lang,bo,0)})+'</button>':'')+(up?'<button class="ap-bt" data-ap="set" data-v="'+re+'">'+T('rest')+'</button>':'');
    const note=[w.heater.until==='tariff'&&M.until?rocWpT(lang,M.high?'until_h':'until_l',{t:M.until}):''].filter(Boolean).join(' ');
    rocApHtml(q('[data-wp="d2"]'),step?'<h4>'+T('tgt')+'</h4>'+step+(bt?'<div class="wp-two">'+bt+'</div>':'')+(M.high&&(can||up)?'<p class="warn">'+(M.until?T('vt',{t:M.until}):T('vt0'))+'</p>':'')+(note?'<p class="mu">'+E(note)+'</p>':''):'<p>'+T('na')+'</p>');
    const val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);},kv=[];
    if(H.energy)kv.push([rocWpT(lang,'en'),H.energy+' kWh','']);
    (Array.isArray(w.heater.info)?w.heater.info:[]).forEach(function(x){const n=x&&val(x.name),v=x&&val(x.value);if(n&&v)kv.push([n,v,'']);});
    if(w.heater.errors&&card._hass.states[w.heater.errors])kv.push([rocWpT(lang,'err'),H.err?String(H.err):rocWpT(lang,'err_0'),H.err?'bad':'ok']);
    rocApHtml(q('[data-wp="d3"]'),'<h4>'+T('day')+'</h4><div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b class="'+r[2]+'">'+E(r[1])+'</b></div>';}).join('')+'</div>'+(w.heater.more?'<button class="ap-bt end" data-ap="more">'+T('all')+'</button>':''));
  }
  rocWpLoad(card,w);rocWpPics(card,w,lang);
}
