// ---- Heating analysis (8.0.0-beta.4, HEATING_STRATEGY_PLAN.md S3) -------------------------------
// The flat's ENERGY SIGNATURE: the heater's daily energy (heating.strategy.energy, kWh; long-term
// statistics — they never purge) against the day's mean outdoor temperature. A line through the
// ordinary days; every day's deviation from it; the days more than 15 % off are asked "what changed
// that day?" — a note or "leave it out" (journal entries `note` / `exclude` with `day`). A slope near
// zero, or a balance point above 25 °C, means the heating is SATURATED: limited by the time it may
// run and the water temperature, not by what the flat needs.
// YOUR HEATING CURVE: a `point` (the window's mean outdoor temperature → the flow temperature) is
// written when a setting held every evaluated room with the bottleneck at lower_below–ideal_to %;
// one per setting and per 2 °C of outdoor temperature; points from before a manifold change are
// marked old. From 3 points spanning 4 °C the card estimates the flow for any outdoor temperature.
// The FROST OUTLOOK compares the forecast's lows (heating.strategy.forecast, a weather entity) with
// the temperature the setting was confirmed at.
// the last 30 days: long enough for a line, short enough to be one way of heating
const ROC_AN_DAYS=30;
const ROC_AN_STR={
  en:{t_an:'Analysis',loading:'Reading the statistics…',err:'The statistics could not be read: {e}',
    need:'The energy signature needs the heater\'s energy sensor (kWh) and the outdoor temperature — in the Studio: Heating › Strategy.',
    sig:'The flat\'s energy signature',sig_x:'The heater\'s energy per day against the day\'s mean outdoor temperature · the last {n}',sig_off:'Days with the heating off (grey) are not counted: {n}.',
    sig_k:'Each degree colder costs about {k} kWh a day; the heating would stop at about {t} °C outside.',
    sig_few:'Only {n} so far — a reliable signature needs {m}. Until then the line can still move.',
    sat:'The consumption barely grows with the frost — the heating runs at its ceiling: what limits it is the time it may run and the water temperature, not what the flat needs. The real signature shows once the bottleneck stops running at its limit.',
    odd:'Days that stand out',odd_none:'No day stands out from the line.',
    odd_x:'{d}: {e} at {o} — {p} against the line.',what:'What changed that day?',add_note:'Add a note',leave:'Leave it out',left:'left out',
    expected:'expected {e}',save:'Save',cancel:'Cancel',note_ph:'What happened? (guests, an open window, a test…)',
    curve:'Your heating curve',curve_n:'{n} of 3 points so far.',curve_x:'A point is saved when a setting held every room for the waiting days with the bottleneck at {l}–{i} % — the mean outdoor temperature and the flow temperature.',
    curve_ok:'At {o} outside about {f} °C; at {o2} about {f2} °C.',curve_span:'The points span only {s} — they need at least 4 °C between the coldest and the warmest.',
    pt:'{o} → {f} °C',old:'before a manifold change',
    out_h:'Outlook',o_cold:'{d}: down to {t} — {x} colder than the temperature the setting proved itself at.',o_set:'Set the heater to about {f} °C the evening before.',
    o_raise:'The bottleneck has no reserve already — raise the heater before then.',o_watch:'Keep an eye on the bottleneck; the verdict will say if it runs out.',
    o_calm:'No frost ahead: the coldest of the next days is {t}.',o_back:'The cold is over: your curve says about {f} °C is enough now (the heater is at {c} °C).',o_none:'No forecast — pick a weather entity in the Studio: Heating › Strategy.',
    j_point:'Curve point · {o} → {f} °C',j_excl:'Left out of the signature · {d}',j_noted:'Note · {d}: {x}'},
  cs:{t_an:'Analýza',loading:'Načítám statistiky…',err:'Statistiky se nepodařilo načíst: {e}',
    need:'Energetický podpis potřebuje senzor energie kotle (kWh) a venkovní teplotu — ve Studiu: Topení › Strategie.',
    sig:'Energetický podpis bytu',sig_x:'Energie kotle za den proti průměrné venkovní teplotě dne · posledních {n}',sig_off:'Dny s vypnutým topením (šedě) se nepočítají: {n}.',
    sig_k:'Každý stupeň mrazu navíc stojí asi {k} kWh denně; topení by se zastavilo zhruba při {t} °C venku.',
    sig_few:'Zatím jen {n} — spolehlivý podpis potřebuje {m}. Do té doby se čára ještě může posunout.',
    sat:'Spotřeba s mrazem skoro neroste — topení jede na strop: brzdí ho čas, kdy smí běžet, a teplota vody, ne potřeba bytu. Skutečný podpis se ukáže, až úzké hrdlo přestane jet na doraz.',
    odd:'Dny, které vybočují',odd_none:'Žádný den z čáry nevybočuje.',
    odd_x:'{d}: {e} při {o} — {p} proti čáře.',what:'Co se ten den změnilo?',add_note:'Přidat poznámku',leave:'Vynechat',left:'vynecháno',
    expected:'čekalo se {e}',save:'Uložit',cancel:'Zrušit',note_ph:'Co se stalo? (návštěva, otevřené okno, pokus…)',
    curve:'Tvoje topná křivka',curve_n:'Zatím {n} ze 3 bodů.',curve_x:'Bod se uloží, když nastavení po dobu čekání udrželo všechny místnosti a úzké hrdlo topilo {l}–{i} % — průměrná venkovní teplota a výstupní teplota.',
    curve_ok:'Při {o} venku asi {f} °C; při {o2} asi {f2} °C.',curve_span:'Body pokrývají jen {s} — mezi nejchladnějším a nejteplejším je potřeba aspoň 4 °C.',
    pt:'{o} → {f} °C',old:'před změnou rozdělovače',
    out_h:'Výhled',o_cold:'{d}: až {t} — o {x} chladněji než teplota, při které se nastavení osvědčilo.',o_set:'Večer předtím nastav kotel asi na {f} °C.',
    o_raise:'Úzké hrdlo už teď nemá rezervu — kotel zvyš ještě předtím.',o_watch:'Sleduj úzké hrdlo; verdikt řekne, kdyby nestačilo.',
    o_calm:'Mráz nehrozí: nejchladnější z příštích dnů bude {t}.',o_back:'Zima polevila: podle tvé křivky teď stačí asi {f} °C (kotel je na {c} °C).',o_none:'Chybí předpověď — vyber entitu počasí ve Studiu: Topení › Strategie.',
    j_point:'Bod křivky · {o} → {f} °C',j_excl:'Vynecháno z podpisu · {d}',j_noted:'Poznámka · {d}: {x}'}
};
function rocAnT(lang,k,v){const t=ROC_AN_STR[lang]||ROC_AN_STR.en;let s=t[k]!=null?t[k]:(ROC_AN_STR.en[k]!=null?ROC_AN_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocAnDay(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function rocAnDayLbl(lang,day){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(day||''));if(!m)return String(day||'');return new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'});}
function rocAnMs(v){return typeof v==='number'?(v<1e12?v*1000:v):Date.parse(v);}
// least squares y = k·x + b over [{x, y}] (pure); null when it cannot be fitted
function rocAnFit(pts){
  const n=pts.length;if(n<2)return null;
  let sx=0,sy=0,sxx=0,sxy=0;pts.forEach(function(p){sx+=p.x;sy+=p.y;sxx+=p.x*p.x;sxy+=p.x*p.y;});
  const den=n*sxx-sx*sx;if(Math.abs(den)<1e-9)return null;
  const k=(n*sxy-sx*sy)/den;return{k:k,b:(sy-k*sx)/n};
}
function rocAnMed(a){a=a.slice().sort(function(x,y){return x-y;});const n=a.length;return!n?NaN:(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2);}
// Theil–Sen: the median of the slopes between every two days — one odd day cannot tilt it (pure)
function rocAnRobust(pts){
  const sl=[];
  for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const dx=pts[b].x-pts[a].x;if(Math.abs(dx)>=0.5)sl.push((pts[b].y-pts[a].y)/dx);}
  if(sl.length<3)return rocAnFit(pts);
  const k=rocAnMed(sl);return{k:k,b:rocAnMed(pts.map(function(p){return p.y-k*p.x;}))};
}
// days [{day, out, kwh}], excl: Set of days left out → the signature (pure).
// A day with less than a quarter of the median energy is a day the heating was off (before the
// season, the heater switched off): drawn, not fitted, not asked about.
// fitFrom (a day, optional): only the days from it are fitted and shown (sig.win); every day gets its
// expected value (8.0.0-beta.5: the experiments compare older days too).
function rocAnSignature(days,excl,fitFrom){
  excl=excl||new Set();
  const ok=(days||[]).filter(function(d){return isFinite(d.out)&&isFinite(d.kwh)&&d.kwh>=0;});
  const inW=function(d){return!fitFrom||d.day>=fitFrom;};
  const lim=0.25*rocAnMed(ok.filter(inW).map(function(d){return d.kwh;}));
  const use=ok.filter(function(d){return inW(d)&&!excl.has(d.day)&&!(d.kwh<lim);});
  const f=rocAnRobust(use.map(function(d){return{x:d.out,y:d.kwh};}));
  const pts=ok.map(function(d){const e=f?f.k*d.out+f.b:NaN,dev=isFinite(e)&&e>0?d.kwh/e-1:NaN,x=excl.has(d.day),off=d.kwh<lim;
    return Object.assign({},d,{exp:e,dev:dev,excl:x,off:off,flag:!x&&!off&&isFinite(dev)&&Math.abs(dev)>0.15});});
  const T0=f&&f.k<0?-f.b/f.k:NaN;
  const win=pts.filter(inW);
  return{pts:pts,win:win,n:use.length,off:win.filter(function(p){return p.off;}).length,k:f?f.k:NaN,b:f?f.b:NaN,T0:T0,sat:!!f&&(f.k>-0.2||!isFinite(T0)||T0>25)};
}
// the curve points of the journal → the curve (pure)
function rocAnCurve(J){
  const lastM=(J||[]).filter(function(j){return j.type==='manifold'&&!j.baseline;}).reduce(function(m,j){return Math.max(m,j.t);},-Infinity);
  const P=(J||[]).filter(function(j){return j.type==='point'&&isFinite(rocHcNum(j.out))&&isFinite(rocHcNum(j.flow));})
    .map(function(j){return{x:rocHcNum(j.out),y:rocHcNum(j.flow),t:j.t,old:j.t<lastM};}).sort(function(a,b){return a.x-b.x;});
  const use=P.filter(function(p){return!p.old;});
  const span=use.length?use[use.length-1].x-use[0].x:0;
  const f=use.length>=3&&span>=4-1e-9?rocAnFit(use):null,ok=!!f&&f.k<0;
  return{pts:P,n:use.length,span:span,k:ok?f.k:NaN,b:ok?f.b:NaN,ok:ok,at:function(x){return ok?f.k*x+f.b:NaN;}};
}
// is a curve point due now? (pure) → {out, flow} or null
function rocAnPointDue(R,C,J,flow){
  if(!R||R.kind!=='hold'||!isFinite(flow)||!isFinite(R.out.mean))return null;
  const b=R.rooms.find(function(r){return r.entity===R.bott;});
  if(!b||!(b.duty>=C.lower-1e-9&&b.duty<=C.ideal+1e-9))return null;
  const lastC=(J||[]).filter(function(j){return j.type==='heater'||j.type==='manifold';}).reduce(function(m,j){return Math.max(m,j.t);},-Infinity);
  const out=Math.round(R.out.mean*10)/10;
  if((J||[]).some(function(j){return j.type==='point'&&j.t>lastC&&Math.abs(rocHcNum(j.out)-out)<2;}))return null; // one per setting and per 2 °C
  return{out:out,flow:flow};
}
// the frost outlook (pure) → {cls, text, act} or null. fc: [{t, low}]
function rocAnOutlook(lang,fc,C,R,curve,now){
  const T=function(k,v){return rocAnT(lang,k,v);},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  const t0=new Date(now||Date.now());t0.setHours(0,0,0,0);
  const next=(fc||[]).filter(function(d){return isFinite(d.low)&&d.t>=t0.getTime();}).slice(0,4);
  if(!next.length)return null;
  const min=next.reduce(function(m,d){return d.low<m.low?d:m;},next[0]);
  const pts=curve.pts.filter(function(p){return!p.old;}).sort(function(a,b){return b.t-a.t;});
  const ref=pts.length?pts[0].x:(R&&R.out?R.out.mean:NaN);
  if(!isFinite(ref))return null;
  const dd=ref-min.low,dl=new Date(min.t).toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'numeric'});
  if(dd>=C.frost-1e-9){
    let act;
    if(curve.ok){const f=Math.round(curve.at(min.low)*2)/2;act=T('o_set',{f:rocHcFmt(lang,f,f%1?1:0)});}
    else if(R&&(R.kind==='raise'||R.kind==='edge'))act=T('o_raise');
    else act=T('o_watch');
    const dr=Math.round(dd*10)/10;
    return{cls:'cold',text:T('o_cold',{d:dl.charAt(0).toUpperCase()+dl.slice(1),t:deg(min.low),x:rocHcFmt(lang,dr,dr%1?1:0)+' °C'}),act:act};
  }
  // 8.0.0-beta.5: after the cold — the curve says less is enough again
  const fl=R&&R.flow&&rocHcNum(R.flow.v);
  if(curve.ok&&isFinite(fl)){const f=Math.round(curve.at(min.low)*2)/2;if(fl-f>=C.stepL-1e-9)return{cls:'calm back',text:T('o_calm',{t:deg(min.low)}),act:T('o_back',{f:rocHcFmt(lang,f,f%1?1:0),c:rocHcFmt(lang,fl,fl%1?1:0)})};}
  return{cls:'calm',text:T('o_calm',{t:deg(min.low)}),act:''};
}
// the forecast's coming lows (one call)
function rocAnForecast(hass,F){
  if(!F||!hass||!hass.states||!hass.states[F]||typeof hass.callWS!=='function')return Promise.resolve([]);
  return hass.callWS({type:'call_service',domain:'weather',service:'get_forecasts',service_data:{type:'daily'},target:{entity_id:F},return_response:true}).then(function(r){
    const x=r&&r.response&&r.response[F];
    return(x&&Array.isArray(x.forecast)?x.forecast:[]).map(function(d){return{t:Date.parse(d.datetime),low:rocHcNum(d.templow!=null?d.templow:d.temperature)};});
  }).catch(function(){return[];});
}
// the statistics, the journal and the forecast (three calls) → the analysis
function rocAnFetch(hass,cAll){
  const C=rocStCfg(hass,cAll);if(!C)return Promise.resolve(null);
  if(!hass||typeof hass.callWS!=='function')return Promise.reject(new Error('callWS'));
  const now=Date.now(),day=86400000,mid=new Date(now);mid.setHours(0,0,0,0);
  const from=mid.getTime()-ROC_AN_DAYS*day,fitFrom=rocAnDay(from);
  return rocStJournal(hass,C.journal,now-365*day,now+day).then(function(J0){
  // 8.0.0-beta.5: an experiment whose time is up gets its result first; the days its comparison needs are read too
  return rocExFinish(hass,C,J0,now).then(function(w){
  const J=J0.concat(w),ex=rocExOpen(rocExList(J)),run=ex&&!ex.done&&!rocExCut(ex,J,now).over?ex:null;
  const exFrom=ex?ex.t-ex.days*day-day:Infinity;
  const stats=C.energy&&C.outdoor?hass.callWS({type:'recorder/statistics_during_period',start_time:new Date(Math.min(from,exFrom)).toISOString(),end_time:mid.toISOString(),
    statistic_ids:[C.energy,C.outdoor],period:'day',types:['change','mean']}):Promise.resolve(null);
  const live=run&&now-run.t>=day?rocExWindow(hass,C,run.t,now).then(rocExSnap,function(){return null;}):Promise.resolve(null);
  return Promise.all([stats,live,rocAnForecast(hass,C.forecast)]).then(function(res){
    const st=res[0]||{},om={};
    (st[C.outdoor]||[]).forEach(function(r){om[rocAnDay(rocAnMs(r.start))]=rocHcNum(r.mean);});
    // Home Assistant also returns the day in progress (start = end_time): only whole days count
    const days=(st[C.energy]||[]).filter(function(r){return rocAnMs(r.start)<mid.getTime();}).map(function(r){const d=rocAnDay(rocAnMs(r.start));return{day:d,kwh:rocHcNum(r.change),out:om[d]};})
      .filter(function(d){return isFinite(d.out)&&isFinite(d.kwh);});
    const excl=new Set(J.filter(function(j){return j.type==='exclude'&&j.day;}).map(function(j){return String(j.day);}));
    const notes={};J.filter(function(j){return j.type==='note'&&j.day;}).forEach(function(j){notes[j.day]=String(j.text||'');});
    const sig=rocAnSignature(days,excl,fitFrom);sig.pts.forEach(function(p){p.note=notes[p.day]||'';});
    return{C:C,sig:sig,curve:rocAnCurve(J),fc:res[2],journal:J,need:!(C.energy&&C.outdoor),at:now,exLive:res[1]};
  });
  });
  });
}
function rocAnLoad(card){
  const A=card._ad;if(!A)return;
  if(!rocStCfg(card._hass,card._config)){A.an={none:true};rocAdUpdate(card);return;}
  const now=Date.now();A.an={loading:true,at:now};rocAdUpdate(card);
  rocAnFetch(card._hass,card._config).then(function(r){if(card._ad!==A)return;A.an=r?Object.assign({data:r},{at:now}):{none:true};A.sig='';rocAdUpdate(card);})
    .catch(function(e){if(card._ad!==A)return;A.an={err:String((e&&(e.message||e.code))||e),at:now};A.sig='';rocAdUpdate(card);});
}
// the signature as a small SVG chart (the line, the days, the ones that stand out)
function rocAnSvg(lang,sig){
  const P=sig.win||sig.pts;if(!P.length)return'';
  const W=640,H=240,L=46,Rr=12,Tp=12,Bt=30;
  let x0=Math.min.apply(null,P.map(function(p){return p.out;})),x1=Math.max.apply(null,P.map(function(p){return p.out;}));
  if(x1-x0<4){const c=(x0+x1)/2;x0=c-2;x1=c+2;}x0=Math.floor(x0-1);x1=Math.ceil(x1+1);
  const y1=Math.ceil(Math.max.apply(null,P.map(function(p){return p.kwh;}))*1.15/10)*10||10;
  const X=function(v){return L+(v-x0)/(x1-x0)*(W-L-Rr);},Y=function(v){return Tp+(1-v/y1)*(H-Tp-Bt);};
  let g='';
  for(let v=0;v<=y1;v+=y1/4)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+Math.round(v)+'</text>';
  const st=Math.max(1,Math.round((x1-x0)/6));
  for(let v=Math.ceil(x0);v<=x1;v+=st)g+='<text x="'+X(v).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle">'+rocHcEsc(rocHcFmt(lang,v,0))+'</text>';
  if(isFinite(sig.k))g+='<line x1="'+X(x0).toFixed(1)+'" y1="'+Y(Math.max(0,sig.k*x0+sig.b)).toFixed(1)+'" x2="'+X(x1).toFixed(1)+'" y2="'+Y(Math.max(0,sig.k*x1+sig.b)).toFixed(1)+'" stroke="#6aa8ff" stroke-width="2" stroke-dasharray="6 5"/>';
  P.forEach(function(p){
    const c=p.excl?'none':(p.off?'#5b636d':(p.flag?'#ffb35c':'#d6d9de')),s=p.excl?' stroke="#7d8590" stroke-width="1.5"':'';
    g+='<circle cx="'+X(p.out).toFixed(1)+'" cy="'+Y(p.kwh).toFixed(1)+'" r="'+(p.flag?6:4.5)+'" fill="'+c+'"'+s+'><title>'+rocHcEsc(rocAnDayLbl(lang,p.day)+' · '+rocHcFmt(lang,p.kwh,1)+' kWh · '+rocHcFmt(lang,p.out,1)+' °C')+'</title></circle>';
  });
  return'<svg class="an-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+rocHcEsc(rocAnT(lang,'sig'))+'">'+g+'<text x="'+(W-Rr)+'" y="'+(H-10)+'" text-anchor="end">°C</text><text x="4" y="'+(Tp+4)+'">kWh</text></svg>';
}
function rocAnHtml(card){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocAnT(lang,k,v));};
  const an=A.an||{};
  if(an.none||!rocStCfg(card._hass,card._config))return'<div class="ad-msg">'+rocHcEsc(rocStT(lang,'setup'))+'</div>';
  if(an.err)return'<div class="ad-msg">'+T('err',{e:an.err})+'</div><button class="hl-back" data-ad="an-reload">'+rocHcEsc(rocStT(lang,'reload'))+'</button>';
  if(!an.data)return'<div class="ad-msg">'+T('loading')+'</div>';
  const D=an.data,S=D.sig,C=D.C,kwh=function(v){return rocHcFmt(lang,v,1)+' kWh';},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  let h='';
  if(D.need)h+='<div class="ad-msg">'+T('need')+'</div>';
  else{
    h+='<div class="ad-card an-sig"><h4>'+T('sig')+'</h4><div class="st-sub">'+T('sig_x',{n:rocHcEsc(rocStPl(lang,'day',ROC_AN_DAYS))})+'</div>'+rocAnSvg(lang,S);
    if(isFinite(S.k)&&!S.sat)h+='<p>'+T('sig_k',{k:rocHcFmt(lang,-S.k,1),t:rocHcFmt(lang,S.T0,0)})+'</p>';
    if(S.sat&&isFinite(S.k))h+='<p class="an-sat">'+T('sat')+'</p>';
    if(S.off)h+='<p class="st-sub">'+T('sig_off',{n:rocHcEsc(rocStPl(lang,'day',S.off))})+'</p>';
    if(S.n<C.sigDays)h+='<p class="st-sub">'+T('sig_few',{n:rocHcEsc(rocStPl(lang,'day',S.n)),m:rocHcEsc(rocStPl(lang,'day',C.sigDays))})+'</p>';
    h+='</div>';
    // the days that stand out: newest first; the ones without a note or a "leave out" ask what changed
    const odd=(S.win||S.pts).filter(function(p){return p.flag||p.excl;}).sort(function(a,b){return a.day<b.day?1:-1;});
    h+='<div class="ad-card an-odd"><h4>'+T('odd')+'</h4>'+(odd.length?odd.map(function(p){
      const pc=isFinite(p.dev)?(p.dev>0?'+':'−')+Math.abs(Math.round(p.dev*100))+' %':'';
      let x='<div class="an-d'+(p.excl?' ex':'')+'"><div><b>'+T('odd_x',{d:rocHcEsc(rocAnDayLbl(lang,p.day)),e:kwh(p.kwh),o:deg(p.out),p:pc})+'</b>'+(isFinite(p.exp)?' <span>'+T('expected',{e:kwh(p.exp)})+'</span>':'')+'</div>';
      if(p.excl)x+='<div class="st-sub">'+T('left')+(p.note?' · '+rocHcEsc(p.note):'')+'</div>';
      else if(p.note)x+='<div class="st-sub">'+rocHcEsc(p.note)+'</div>';
      else if(A.anNote===p.day)x+='<div class="st-ed"><input type="text" data-an-text maxlength="200" value="'+rocHcEsc(A.anText||'')+'" placeholder="'+T('note_ph')+'"><button data-ad="an-save">'+T('save')+'</button><button data-ad="an-cancel">'+T('cancel')+'</button></div>';
      else x+='<div class="an-q"><span>'+T('what')+'</span><button class="st-chg" data-ad="an-note" data-v="'+rocHcEsc(p.day)+'">'+T('add_note')+'</button><button class="st-chg" data-ad="an-excl" data-v="'+rocHcEsc(p.day)+'">'+T('leave')+'</button></div>';
      return x+'</div>';
    }).join(''):'<div class="st-sub">'+T('odd_none')+'</div>')+'</div>';
  }
  // your heating curve
  const K=D.curve;
  h+='<div class="ad-card an-cv"><h4>'+T('curve')+'</h4>';
  if(K.ok){const o1=-10,o2=5;h+='<p>'+T('curve_ok',{o:deg(o1),f:rocHcFmt(lang,Math.round(K.at(o1)*2)/2,1),o2:deg(o2),f2:rocHcFmt(lang,Math.round(K.at(o2)*2)/2,1)})+'</p>';}
  else if(K.n>=3)h+='<p>'+T('curve_span',{s:deg(K.span)})+'</p>';
  else h+='<p>'+T('curve_n',{n:K.n})+'</p>';
  if(K.pts.length)h+='<div class="an-pts">'+K.pts.map(function(p){return'<span class="'+(p.old?'old':'')+'" title="'+rocHcEsc(new Date(p.t).toLocaleDateString(lang)+(p.old?' · '+rocAnT(lang,'old'):''))+'">'+T('pt',{o:deg(p.x),f:rocHcFmt(lang,p.y,p.y%1?1:0)})+'</span>';}).join('')+'</div>';
  h+='<div class="st-sub">'+T('curve_x',{l:C.lowerP,i:C.idealP})+'</div></div>';
  return h+rocExHtml(card,D); // 8.0.0-beta.5
}
const ROC_AN_CSS='.an-sig,.an-odd,.an-cv{grid-column:1/-1}.an-svg{width:100%;height:auto;display:block;margin:6px 0}.an-svg text{font-size:11px;fill:var(--secondary-text-color,#9aa3ad)}'
  +'.ad-card p{margin:6px 0;font-size:13px;line-height:1.5}.an-sat{color:#ffb877}.an-d{padding:8px 0;border-top:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;gap:6px}.an-d b{font-weight:500;font-size:13px}.an-d span{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.an-d.ex b{opacity:.6}'
  +'.an-q{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.an-q span{flex:1 1 100%;color:#ffb877!important}.an-q .st-chg{width:auto}'
  +'.an-pts{display:flex;gap:6px;flex-wrap:wrap}.an-pts span{border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:3px 10px;font-size:12px;font-variant-numeric:tabular-nums}.an-pts span.old{opacity:.5;text-decoration:line-through}'
  +'.st-out{grid-column:1/-1}.st-out.cold{border-color:rgba(106,168,255,.5);background:rgba(106,168,255,.06)}.st-out b{color:#6aa8ff}';
// "what changed that day?" → a note with the day, or the day left out of the signature
function rocAnWrite(card,type,d){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!d||!d.day)return;
  if(type==='note'){d={day:d.day,text:String(d.text||'').trim()};if(!d.text)return;}
  else if(type==='exclude')d={day:d.day};else return;
  if(!C.journal||!hass.states[C.journal]){A.an={err:rocStT(A.lang,'no_journal',{e:C.journal||'calendar'}),at:Date.now()};A.sig='';rocAdUpdate(card);return;}
  A.anNote='';A.anText='';A.an={loading:true,at:Date.now()};A.sig='';rocAdUpdate(card);
  Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(type,d,rocStSummary(A.lang,C,Object.assign({type:type},d))))))
    .then(function(){setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},function(e){if(card._ad!==A)return;A.an={err:String((e&&e.message)||e),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
function rocAnSubmit(card){const A=card._ad;if(!A||!A.anNote)return;const i=A.el.querySelector('[data-an-text]');rocAnWrite(card,'note',{day:A.anNote,text:i?i.value:A.anText});}
