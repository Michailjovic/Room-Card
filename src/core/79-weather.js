// ---- The panel for the weather, and any card in the wide panel (8.14.0) ---------------------------
// `sections[].weather` turns a section into a wide panel: the sky and the values now, the next 24 hours as a line with
// the rain under it, the coming days, a warning and a text of his own. The forecasts are read only while it is open.
// `wide: true` on a section with a `card` shows that card in the same frame. rocWeHours, rocWeDays, rocWeRain and the
// drawing are pure.
const ROC_WE_STR={
  en:{title:'Weather',today:'Today',tomorrow:'Tomorrow',head:'Today {a} to {b}, {c}',head_n:'{c}, {t}',tom:'Tomorrow {a} to {b}, {c}.',now:'Now',next:'The next 24 hours',days:'The coming days',feels:'feels like {t}',
    dry:'No rain or snow in the next 24 hours.',rain:'Rain from {a} to {b}, {m} in all.',rain_b:'Rain from {a} to {b} with breaks, {m} in all.',snow:'Snow from {a} to {b}, {m} in all.',snow_b:'Snow from {a} to {b} with breaks, {m} in all.',frost:'It will freeze, down to {t}.',
    wind:'Wind',gusts:'Gusts',hum:'Humidity',press:'Pressure',vis:'Visibility',uv:'UV index',dew:'Dew point',cloud:'Clouds',rise:'Sunrise',set:'Sunset',gust:'gusts of {w}',wait:'Reading the forecast…',none:'This weather entity has no forecast.',all:'All about the weather',aria:'Temperature over the next 24 hours from {a} to {b}'},
  cs:{title:'Počasí',today:'Dnes',tomorrow:'Zítra',head:'Dnes {a} až {b}, {c}',head_n:'{c}, {t}',tom:'Zítra {a} až {b}, {c}.',now:'Teď',next:'Příštích 24 hodin',days:'Další dny',feels:'pocitově {t}',
    dry:'V příštích 24 hodinách nemá pršet ani sněžit.',rain:'Déšť od {a} do {b}, celkem {m}.',rain_b:'Déšť od {a} do {b} s přestávkami, celkem {m}.',snow:'Sněžení od {a} do {b}, celkem {m}.',snow_b:'Sněžení od {a} do {b} s přestávkami, celkem {m}.',frost:'Bude mrznout, až {t}.',
    wind:'Vítr',gusts:'Nárazy',hum:'Vlhkost',press:'Tlak',vis:'Dohlednost',uv:'UV index',dew:'Rosný bod',cloud:'Oblačnost',rise:'Východ slunce',set:'Západ slunce',gust:'nárazy {w}',wait:'Načítám předpověď…',none:'Tahle entita počasí nemá předpověď.',all:'Všechno o počasí',aria:'Teplota v příštích 24 hodinách od {a} do {b}'},
};
function rocWeT(lang,k,v){const t=ROC_WE_STR[lang]||ROC_WE_STR.en;let s=t[k]!=null?t[k]:ROC_WE_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return rocCsAt(lang,s);}
// Home Assistant's own icons of its conditions
const ROC_WE_ICON={'clear-night':'weather-night',cloudy:'weather-cloudy',fog:'weather-fog',hail:'weather-hail',lightning:'weather-lightning','lightning-rainy':'weather-lightning-rainy',partlycloudy:'weather-partly-cloudy',pouring:'weather-pouring',rainy:'weather-rainy',snowy:'weather-snowy','snowy-rainy':'weather-snowy-rainy',sunny:'weather-sunny',windy:'weather-windy','windy-variant':'weather-windy-variant',exceptional:'alert-circle-outline'};
function rocWeIcon(c,night){return'mdi:'+(night&&c==='sunny'?ROC_WE_ICON['clear-night']:night&&c==='partlycloudy'?'weather-night-partly-cloudy':ROC_WE_ICON[c]||'weather-cloudy');}
function rocWeCond(lang,c){return(ROC_WX_NAME[lang]||ROC_WX_NAME.en)[c]||String(c||'');}
function rocWeSec(cAll,id){return(Array.isArray(cAll&&cAll.sections)?cAll.sections:[]).find(function(s){return s&&s.weather&&typeof s.weather==='object'&&(id?s.id===id:true);})||null;}
// a forecast as the panel uses it: the hours from this one on, the days from today on (pure)
function rocWeRow(d){return{t:Date.parse(d.datetime),c:d.condition,v:rocHcNum(d.temperature),lo:rocHcNum(d.templow),mm:rocHcNum(d.precipitation)||0,p:rocHcNum(d.precipitation_probability),g:rocHcNum(d.wind_gust_speed!=null?d.wind_gust_speed:d.wind_speed),day:d.is_daytime};}
function rocWeHours(l,now){return(Array.isArray(l)?l:[]).map(rocWeRow).filter(function(d){return isFinite(d.t)&&isFinite(d.v)&&d.t>now-3600000;}).slice(0,25);}
function rocWeDays(l,now,n){const m=new Date(now);m.setHours(0,0,0,0);return(Array.isArray(l)?l:[]).map(rocWeRow).filter(function(d){return isFinite(d.t)&&isFinite(d.v)&&d.t>=m.getTime();}).slice(0,n);}
// when it rains or snows (from 0.1 mm an hour): {a, b, mm, gaps, snow}, null = it stays dry (pure)
function rocWeRain(H){
  const w=H.map(function(d,i){return d.mm>=.1?i:-1;}).filter(function(i){return i>=0;});if(!w.length)return null;
  const a=w[0],b=w[w.length-1];return{a:H[a].t,b:H[b].t+3600000,mm:w.reduce(function(s,i){return s+H[i].mm;},0),gaps:b-a+1>w.length,snow:w.filter(function(i){return /snow/.test(H[i].c);}).length>w.length/2};
}
// the night spans of a window, from the sun's next events (pure)
function rocWeNights(sun,from,to){
  const a=sun&&sun.attributes||{},r=Date.parse(a.next_rising||''),s=Date.parse(a.next_setting||''),o=[];if(!isFinite(r)||!isFinite(s))return o;
  for(let k=-1;k<3;k++){const S=s+k*864e5,R=(r>s?r:r+864e5)+k*864e5;if(R>from&&S<to)o.push([Math.max(S,from),Math.min(R,to)]);}return o;
}
function rocWeMm(lang,v,u){return rocHcFmt(lang,v,v<10?1:0)+'\u00a0'+(u||'mm');}
// the next hours: the line, the night behind it, the rain under it (pure)
function rocWeChart(lang,H,nights,unit){
  if(H.length<2)return'';
  const a=H[0].t,b=H[H.length-1].t,n=function(x){return Math.round(x*100)/100;},X=function(t){return n((t-a)/(b-a)*100);},vs=H.map(function(d){return d.v;}),lo0=Math.min.apply(null,vs),hi0=Math.max.apply(null,vs),pad=Math.max(0,(6-(hi0-lo0))/2),lo=lo0-pad,hi=hi0+pad,Y=function(v){return n(30+(hi-v)/(hi-lo)*62);}; // of 100, room for the numbers above
  const p=H.map(function(d,i){return(i?'L':'M')+X(d.t)+' '+Y(d.v);}).join(''),mx=Math.max(1,Math.max.apply(null,H.map(function(d){return d.mm;}))),f=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'numeric'})).replace(/ h$/,'');};
  const night=function(t){return nights.some(function(q){return t>=q[0]&&t<q[1];});},st=H.length>13?3:2,on=H.map(function(d,i){return i%st===0&&i<H.length-1;});
  const at=function(i){return'left:'+X(H[i].t)+'%'+(i===0?';transform:none;text-align:left':'');};
  return'<div class="we-c" role="img" aria-label="'+rocHcEsc(rocWeT(lang,'aria',{a:rocO2Deg(lang,lo0,0),b:rocO2Deg(lang,hi0,0)}))+'"><div class="g">'+nights.map(function(q){return'<i class="n" style="left:'+X(q[0])+'%;width:'+n(X(q[1])-X(q[0]))+'%"></i>';}).join('')
    +'<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+p+'L100 100L0 100Z" fill="var(--roc-active-c)" opacity=".13"/><path d="'+p+'" fill="none" stroke="var(--roc-active-c)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
    +H.map(function(d,i){return on[i]?'<b style="'+at(i)+';top:'+Y(d.v)+'%">'+rocHcEsc(rocO2Deg(lang,d.v,0))+'</b>':'';}).join('')+'</div>'
    +'<div class="r">'+H.map(function(d,i){return d.mm>=.1&&i<H.length-1?'<i style="left:'+X(d.t)+'%;width:'+n(100/(H.length-1)*.8)+'%;height:'+Math.max(6,Math.round(d.mm/mx*100))+'%" title="'+rocHcEsc(rocWeMm(lang,d.mm,unit))+'"></i>':'';}).join('')+'</div>'
    +'<div class="x">'+H.map(function(d,i){return on[i]?'<span style="'+at(i)+'"><ha-icon icon="'+rocWeIcon(d.c,d.day===false||night(d.t))+'"></ha-icon>'+rocHcEsc(f(d.t))+'</span>':'';}).join('')+'</div></div>';
}
// the days: each from its low to its high on one scale (pure)
function rocWeDayRows(lang,D,now,units){
  const lo=Math.min.apply(null,D.map(function(d){return isFinite(d.lo)?d.lo:d.v;})),hi=Math.max.apply(null,D.map(function(d){return d.v;})),sp=Math.max(1,hi-lo),k=/m\/s/.test(units.wind||'')?3.6:/mph|mi\/h/.test(units.wind||'')?1.609:/kn/.test(units.wind||'')?1.852:1;
  return'<div class="we-ds">'+D.map(function(d){
    const t=new Date(d.t),td=t.toDateString()===new Date(now).toDateString(),x=[];if(d.mm>=.2)x.push(rocWeMm(lang,d.mm,units.rain));if(d.g*k>=60)x.push(rocWeT(lang,'gust',{w:rocHcFmt(lang,d.g,0)+' '+(units.wind||'')}));
    const L=isFinite(d.lo)?d.lo:d.v,l=Math.round((L-lo)/sp*100),w=Math.max(4,Math.round((d.v-L)/sp*100));
    return'<div><span class="d">'+rocHcEsc(td?rocWeT(lang,'today'):rocCap(t.toLocaleDateString(lang,{weekday:'short'}))+' '+t.toLocaleDateString(lang,{day:'numeric',month:'numeric'}))+'</span><ha-icon icon="'+rocWeIcon(d.c)+'" title="'+rocHcEsc(rocWeCond(lang,d.c))+'"></ha-icon>'
      +'<span class="lo">'+rocHcEsc(rocO2Deg(lang,L,0))+'</span><span class="m"><i style="left:'+Math.min(l,96)+'%;width:'+Math.min(w,100-Math.min(l,96))+'%"></i></span><span class="hi">'+rocHcEsc(rocO2Deg(lang,d.v,0))+'</span>'+(x.length?'<span class="x">'+rocHcEsc(x.join(', '))+'</span>':'')+'</div>';
  }).join('')+'</div>';
}
const ROC_WE_CSS='.we-g{display:grid;gap:12px;}.we-n{padding:0!important;overflow:hidden;gap:0!important;}.we-sky{position:relative;height:168px;overflow:hidden;}.we-sky room-weather-window{position:absolute;inset:0;aspect-ratio:auto;border-radius:0;height:100%;}.we-sky .t{position:absolute;inset:auto 0 0;padding:28px 18px 12px;background:linear-gradient(transparent,rgba(8,10,14,.62));display:flex;align-items:flex-end;gap:14px;text-shadow:0 1px 4px rgba(0,0,0,.6);}.we-sky b{font-size:52px;line-height:1;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;}.we-sky span{font-size:15px;line-height:1.35;font-weight:500;}.we-n .ap-kv{padding:4px 18px 8px;}.we-n .ap-kv>div{min-height:38px!important;font-size:15px!important;}'
  +'.we-c .g{position:relative;height:150px;border-radius:12px;overflow:hidden;background:rgba(255,255,255,.035);}.we-c svg{position:absolute;inset:0;width:100%;height:100%;}.we-c .n{position:absolute;top:0;bottom:0;background:rgba(70,95,150,.17);}.we-c .g b{position:absolute;transform:translate(-50%,0);margin-top:-25px;font-size:14px;font-weight:600;line-height:18px;font-variant-numeric:tabular-nums;}.we-c .g b[style*="none"]{padding-left:5px;}.we-c .r{position:relative;height:26px;margin-top:3px;}.we-c .r i{position:absolute;bottom:0;border-radius:3px 3px 0 0;background:#5aa7ea;}.we-c .x{position:relative;height:42px;margin-top:4px;}.we-c .x span{position:absolute;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:13px;line-height:16px;color:#aab2bd;white-space:nowrap;}.we-c .x span[style*="none"]{align-items:flex-start;}.we-c .x ha-icon{--mdc-icon-size:22px;color:#d5dae0;}'
  +'.we-ds{display:flex;flex-direction:column;}.we-ds>div{display:grid;grid-template-columns:78px 26px 34px minmax(40px,1fr) 34px;align-items:center;column-gap:9px;min-height:44px;border-top:1px solid rgba(255,255,255,.08);font-size:15px;padding:5px 0;}.we-ds>div:first-child{border-top:0;}.we-ds .d{font-weight:600;white-space:nowrap;}.we-ds ha-icon{--mdc-icon-size:24px;color:#d5dae0;}.we-ds .lo,.we-ds .hi{font-variant-numeric:tabular-nums;text-align:right;}.we-ds .lo{color:#aab2bd;}.we-ds .hi{font-weight:600;}.we-ds .m{position:relative;height:7px;border-radius:4px;background:rgba(255,255,255,.08);}.we-ds .m i{position:absolute;top:0;bottom:0;border-radius:4px;background:linear-gradient(90deg,#5aa7ea,var(--roc-active-c));}.we-ds .x{grid-column:3/-1;font-size:13px;line-height:1.3;color:#8fc7f5;}'
  +'.we-w{background:#3a2a16!important;}.we-w[hidden]{display:none!important;}.we-w p{color:#ffd9a3!important;}'
  +'@container (max-width:819px){.we-n .ap-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;}.we-n .ap-kv>div:nth-child(2){border-top:0;}}@container (min-width:820px){.we-g{grid-template-columns:minmax(240px,.85fr) minmax(0,1.6fr) minmax(300px,1.05fr);}.we-w{grid-column:1/-1;}}';
function rocWeOpen(card,id){
  const sec=rocWeSec(card&&card._config,id);if(!sec||!card._hass)return;
  const c=sec.weather,ent=c.entity||RoomWeatherWindow.getStubConfig(card._hass).entity,lang=rocHcLang(card._hass);
  const P=rocWsOpen(card,sec,'wx',sec.title||rocWeT(lang,'title'),ROC_AP_CSS+ROC_WE_CSS,'<div class="we-g"><section class="ap-b we-w" data-we="w" hidden></section><section class="ap-b we-n"><div class="we-sky"><room-weather-window></room-weather-window><div class="t"><b data-we="t"></b><span data-we="c"></span></div></div><div data-we="n"></div></section><section class="ap-b" data-we="h"></section><section class="ap-b" data-we="d"></section></div>',{update:rocWeUpdate,click:rocWeClick});
  if(!P)return;
  P.ent=ent;try{P.el.querySelector('room-weather-window').setConfig({entity:ent});}catch(_){}
  rocWsTpl(card,P,[c.text,c.warning].concat((Array.isArray(c.info)?c.info:[]).reduce(function(m,x){return m.concat(x?[x.name,x.value]:[]);},[])));
  // the two forecasts, live while the panel is open; an entity without one of them does without its picture
  const f=Number((card._hass.states[ent]&&card._hass.states[ent].attributes||{}).supported_features)||0;P.fc={hourly:f&2?null:[],daily:f&1?null:[]};
  ['hourly','daily'].forEach(function(k){
    if(P.fc[k]!==null||!card._hass.connection)return;const none=function(){P.fc[k]=[];if(card._ap===P)rocApUpdate(card);return null;};
    try{P.un.push(card._hass.connection.subscribeMessage(function(m){P.fc[k]=m&&Array.isArray(m.forecast)?m.forecast:[];if(card._ap===P)rocApUpdate(card);},{type:'weather/subscribe_forecast',entity_id:ent,forecast_type:k}).catch(none));}catch(_){none();}
  });
  rocApUpdate(card);
}
function rocWeClick(card,k){
  const P=card._ap,sec=rocWeSec(card._config,P.id);
  if(k==='all'&&sec){const a=sec.weather.more||{action:'more-info',entity:P.ent};rocApClose(card);card._exec(a,null);}
}
function rocWeUpdate(card){
  const P=card._ap,sec=rocWeSec(card._config,P.id);if(!sec){rocApClose(card);return;}if(!P.fc)return;
  const now=Date.now(),hass=card._hass,S=hass.states,lang=rocHcLang(hass),E=rocHcEsc,T=function(k,v){return E(rocWeT(lang,k,v));},q=function(k){return P.el.querySelector('[data-we="'+k+'"]');},c=sec.weather,st=S[P.ent],a=st&&st.attributes||{};
  const val=function(t){return rocTmpl(t)?P.tpl[t]||'':String(t==null?'':t);},deg=function(v,d){return rocO2Deg(lang,rocHcNum(v),d);},f=function(t){return rocO2Time(lang,new Date(t));};
  const sky=P.el.querySelector('room-weather-window');if(sky)sky.hass=hass;
  const H=rocWeHours(P.fc.hourly,now),D=rocWeDays(P.fc.daily,now,Math.max(1,Math.min(14,rocHcNum(c.days)||8))),rain=rocWeRain(H),low=function(s){return s.charAt(0).toLowerCase()+s.slice(1);};
  const day=function(d,k){return rocWeT(lang,k,{a:rocO2Deg(lang,isFinite(d.lo)?d.lo:d.v,0),b:rocO2Deg(lang,d.v,0),c:low(rocWeCond(lang,d.c))});},t0=D[0]&&new Date(D[0].t).toDateString()===new Date(now).toDateString();
  const falls=!H.length?'':!rain?rocWeT(lang,'dry'):rocWeT(lang,(rain.snow?'snow':'rain')+(rain.gaps?'_b':''),{a:f(Math.max(rain.a,now-now%60000)),b:f(rain.b),m:rocWeMm(lang,rain.mm,a.precipitation_unit)});
  rocHtml(P.el.querySelector('[data-ap-h]'),E(t0?day(D[0],'head'):st?rocWeT(lang,'head_n',{c:rocWeCond(lang,st.state),t:deg(a.temperature,0)}):rocWeT(lang,'title')));
  rocHtml(P.el.querySelector('[data-ap-x]'),E(t0&&D[1]?day(D[1],'tom'):''));
  const w=val(c.warning).trim(),we=q('w');we.hidden=!w;rocHtml(we,w?'<p>'+E(w)+'</p>':'');
  rocHtml(q('t'),E(deg(a.temperature,1)));rocHtml(q('c'),st?E(rocWeCond(lang,st.state))+(a.apparent_temperature!=null?'<br>'+T('feels',{t:deg(a.apparent_temperature,0)}):''):'');
  const kv=[],add=function(k,v,u,d){v=rocHcNum(v);if(isFinite(v))kv.push([rocWeT(lang,k),rocHcFmt(lang,v,d||0)+(u?'\u00a0'+u:'')]);},sun=S['sun.sun'],sa=sun&&sun.attributes||{};
  add('wind',a.wind_speed,a.wind_speed_unit);add('gusts',a.wind_gust_speed,a.wind_speed_unit);add('hum',a.humidity,'%');add('press',a.pressure,a.pressure_unit);add('vis',a.visibility,a.visibility_unit);if(rocHcNum(a.uv_index)>=1)add('uv',a.uv_index);
  [['rise','next_rising'],['set','next_setting']].forEach(function(x){const t=Date.parse(sa[x[1]]||'');if(isFinite(t))kv.push([rocWeT(lang,x[0]),f(t)]);});
  (Array.isArray(c.info)?c.info:[]).forEach(function(x){if(x){const y=[val(x.name),val(x.value)];if(y[0]&&y[1])kv.push(y);}});
  rocHtml(q('n'),'<div class="ap-kv">'+kv.map(function(r){return'<div><span>'+E(r[0])+'</span><b>'+E(r[1])+'</b></div>';}).join('')+'</div>');
  const mn=H.length?Math.min.apply(null,H.map(function(d){return d.v;})):NaN,fz=/F/.test(a.temperature_unit||'')?32:0,tx=val(c.text).trim();
  rocApHtml(q('h'),'<h5>'+T('next')+'</h5>'+(H.length>1?rocWeChart(lang,H,rocWeNights(sun,H[0].t,H[H.length-1].t),a.precipitation_unit)+'<p>'+E([falls,mn<fz?rocWeT(lang,'frost',{t:rocO2Deg(lang,mn,0)}):''].filter(Boolean).join(' '))+'</p>':'<p class="mu">'+T(P.fc.hourly===null?'wait':'none')+'</p>')
    +(tx?'<p class="mu">'+E(tx).replace(/\n/g,'<br>')+'</p>':'')+'<button class="ap-bt end" data-ap="all">'+T('all')+'</button>');
  rocHtml(q('d'),'<h5>'+T('days')+'</h5>'+(D.length?rocWeDayRows(lang,D,now,{wind:a.wind_speed_unit,rain:a.precipitation_unit}):'<p class="mu">'+T(P.fc.daily===null?'wait':'none')+'</p>'));
}
// ----- any card in the wide panel (`wide: true`) ---------------------------------------------------
function rocCwOpen(card,id){
  const sec=(card._config.sections||[]).find(function(s){return s&&s.id===id&&s.wide&&s.card;});if(!sec||!card._hass)return;
  const P=rocWsOpen(card,sec,'card',sec.title||sec.id,ROC_AP_CSS+'.cw{width:100%;box-sizing:border-box;max-width:1500px;margin:0 auto;}.roc-ws-card .hp-hd p:empty{display:none;}','<div class="cw" data-cw></div>',{update:rocCwUpdate,click:function(){}});if(!P)return;
  const el=makeHACard(sec.card,function(c){P.card=c;c.style.height='auto';if(card._ap===P)c.hass=card._hass;});
  if(el){el.style.height='auto';P.el.querySelector('[data-cw]').appendChild(el);}
  rocApUpdate(card);
}
function rocCwUpdate(card){
  const P=card._ap,sec=(card._config.sections||[]).find(function(s){return s&&s.id===P.id;});if(!sec||!sec.card){rocApClose(card);return;}
  const h=P.el.querySelector('[data-ap-h]'),t=String(sec.title||sec.id);if(h.textContent!==t)h.textContent=t;if(P.card)P.card.hass=card._hass;
}
