// ---- The house panel's last 24 hours (v8.4.0) -----------------------------------------------------
// One sentence that says how the heating did, and the picture behind it: the rooms' temperatures, when
// heating was not allowed, and when the heater ran or was called and did not heat. Everything comes from
// what the strategy reads already (one history call and the phases' statistics); consumption stays in the
// administration.
const ROC_HD_H=24,ROC_HD_TTL=600000,ROC_HD_COLORS=['#c98500','#3987e5','#199e70','#9085e9'];
const ROC_HD_STR={
  en:{day:'Last 24 hours',pause:'Heating not allowed',heater:'Heater',fault:'Not heating',mode:'House mode',details:'Details',loading:'Reading the last day…',none:'No history to show yet.',
    h_out:'The heater did not heat for {d}',x_out:'It was called from {a} to {b} and did not heat.',x_drop:'{r} dropped by {d}°.',
    h_low:'{r} does not reach its target',x_low:'It heats at full power and is still {d}° short.',
    h_warm:'{r} is warming up',x_warm:'{c}°, target {g}°.',h_ok:'Every room holds its temperature',h_off:'The heating is off',h_pause:'The heating is paused',x_run:'In the last 24 hours the heater ran {d}.',x_runs:'In the last 24 hours the heater ran {d} in {n} runs, usually {m} long.',share:'{p}% of the day',aria:'Temperatures and the heater over the last 24 hours.'},
  cs:{day:'Posledních 24 hodin',pause:'Topit se nesmí',heater:'Kotel',fault:'Netopí',mode:'Režim domu',details:'Podrobnosti',loading:'Načítám poslední den…',none:'Zatím není z čeho kreslit.',
    h_out:'Kotel {d} netopil',x_out:'Od {a} do {b} ho termostat volal, ale netopil.',x_drop:'{r}: teplota klesla o {d}°.',
    h_low:'{r}: teplo nestačí',x_low:'Topí naplno, a přesto chybí {d}°.',
    h_warm:'Dohřívá se {r}',x_warm:'{c}°, cíl {g}°.',h_ok:'Všechny místnosti drží teplotu',h_off:'Topení je vypnuté',h_pause:'Topení má pauzu',x_run:'Za posledních 24 hodin kotel topil {d}.',x_runs:'Za posledních 24 hodin kotel topil {d}, počet startů {n}, obvykle na {m}.',share:'za den {p} % času',aria:'Teploty a chod kotle za posledních 24 hodin.'}
};
function rocHdT(lang,k,v){const t=ROC_HD_STR[lang]||ROC_HD_STR.en;let s=t[k]!=null?t[k]:(ROC_HD_STR.en[k]!=null?ROC_HD_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// what to read: the strategy's setup; without one the rooms and the house entities found by themselves
function rocHdCfg(hass,cAll){
  const C=rocStCfg(hass,cAll);if(C)return C;
  const h=rocHpHouse(hass,cAll),bt=rocHpBlocks(h),held=bt?{entity:bt.entity,state:bt.high}:null;
  return{rooms:rocHpRooms(cAll,null).map(function(r){return{entity:r.entity,name:rocHpName(hass,r),role:'evaluated',flowmeter:''};}),blocked:h.mode?{entity:h.mode,state:'Stopped'}:held,held:held,
    boiler:h.boiler||'',relay:h.relay||'',phases:rocAdLog(cAll).boilerPhases,outdoor:'',flow:''};
}
// the spans [from, to] in which test(state) held (pure); rows: [[ms, state]]
function rocHdSpans(rows,from,to,test){
  const o=[];
  (rows||[]).forEach(function(p,i){const a=Math.max(p[0],from),b=Math.min(i+1<rows.length?rows[i+1][0]:to,to);if(!(b>a)||!test(p[1]))return;const l=o[o.length-1];if(l&&a-l[1]<1000)l[1]=b;else o.push([a,b]);});
  return o;
}
// a minus b (pure)
function rocHdMinus(a,b){
  let o=a.map(function(p){return p.slice();});
  (b||[]).forEach(function(c){const n=[];o.forEach(function(p){if(c[1]<=p[0]||c[0]>=p[1]){n.push(p);return;}if(c[0]>p[0])n.push([p[0],c[0]]);if(c[1]<p[1])n.push([c[1],p[1]]);});o=n;});
  return o;
}
function rocHdLen(l){return l.reduce(function(s,p){return s+p[1]-p[0];},0);}
// the history → what the picture and the sentence need (pure). inp: {now, from, cfg, rooms:[{entity,name,role,ema,power}], blocked, boiler, relay, outages}
function rocHdModel(inp){
  const from=inp.from,to=inp.now,C=inp.cfg,bl=C.blocked;
  const pauses=bl?rocHdSpans(inp.blocked,from,to,function(s){return s===bl.state;}):[];
  const faults=(inp.outages||[]).map(function(p){return[Math.max(p[0],from),Math.min(p[1],to)];}).filter(function(p){return p[1]>p[0];});
  const src=(inp.relay||[]).length?inp.relay:inp.boiler,runs=rocHdMinus(rocHdSpans(src,from,to,function(s){return s==='on'||s==='heating';}),C.held?faults.concat(pauses):faults); // 8.26.0: called in a tariff that cuts it off is no run
  const allowed=to-from-rocHdLen(pauses);
  const rooms=inp.rooms.map(function(r){
    const T=(r.ema||[]).filter(function(p){return isFinite(p[1])&&p[1]>2;}),v0=rocStAt(T,from),pts=[];
    if(isFinite(v0))pts.push([from,v0]);
    T.forEach(function(p){if(p[0]>from&&p[0]<=to)pts.push(p);});
    if(pts.length)pts.push([to,pts[pts.length-1][1]]);
    // the mean power, weighted by time, over the time heating was allowed
    let e=0;const P=(r.power||[]).filter(function(p){return isFinite(p[1]);});
    P.forEach(function(p,i){const a=Math.max(p[0],from),b=Math.min(i+1<P.length?P[i+1][0]:to,to);if(b>a)e+=rocHdLen(rocHdMinus([[a,b]],pauses))*Math.max(0,Math.min(100,p[1]));});
    return{entity:r.entity,name:r.name,role:r.role,pts:pts,share:P.length&&allowed>3600000?e/allowed:NaN};
  });
  return{from:from,to:to,pauses:pauses,faults:faults,runs:runs,rooms:rooms,heater:!!src.length};
}
// 8.26.0: how long the heater ran, in how many runs and how long the usual one is (the median)
function rocHdRuns(lang,M){
  if(!M||!M.heater)return'';
  const L=M.runs.map(function(p){return p[1]-p[0];}).sort(function(a,b){return a-b;}),n=L.length,d=rocHcDur(lang,rocHdLen(M.runs)/60000)||'0 min';
  return n<3?rocHdT(lang,'x_run',{d:d}):rocHdT(lang,'x_runs',{d:d,n:n,m:rocHcDur(lang,Math.max(1,Math.round((n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2)/60000)))});
}
// The sentence at the top (pure): the last outage of the day, a room that falls short, one that warms up, or all is well.
function rocHdHead(lang,M,live,paused){
  const T=function(k,v){return rocHdT(lang,k,v);},E=live.filter(function(r){return r.role!=='excluded'&&r.role!=='passive';});
  const tm=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'}));},f1=function(v){return rocHcFmt(lang,v,1);};
  if(M){
    const F=M.faults.filter(function(p){return p[1]-p[0]>=1200000;}),f=F[F.length-1];
    if(f){
      let w=null;M.rooms.forEach(function(r){const a=rocStAt(r.pts,f[0]);let lo=Infinity;r.pts.forEach(function(p){if(p[0]>=f[0]&&p[0]<=f[1]+3600000)lo=Math.min(lo,p[1]);});if(isFinite(a)&&a-lo>=0.2&&(!w||a-lo>w.d))w={r:r.name,d:a-lo};});
      return{kind:'out',title:T('h_out',{d:rocHcDur(lang,Math.round((f[1]-f[0])/60000))}),text:T('x_out',{a:tm(f[0]),b:tm(f[1])})+(w?' '+T('x_drop',{r:w.r,d:f1(w.d)}):'')};
    }
  }
  if(paused)return{kind:'pause',title:T('h_pause'),text:rocHdRuns(lang,M)};
  const on=E.filter(function(r){return r.m.on;});
  if(live.length&&!live.some(function(r){return r.m.on;}))return{kind:'off',title:T('h_off'),text:''};
  const gap=on.filter(function(r){return r.m.target-r.m.cur>0.4;}).sort(function(a,b){return(b.m.target-b.m.cur)-(a.m.target-a.m.cur);})[0];
  if(gap){
    const q=M&&M.rooms.find(function(r){return r.entity===gap.entity;}),d=gap.m.target-gap.m.cur;
    return q&&q.share>=90?{kind:'low',title:T('h_low',{r:gap.name}),text:T('x_low',{d:f1(d)})}:{kind:'warm',title:T('h_warm',{r:gap.name}),text:T('x_warm',{c:f1(gap.m.cur),g:f1(gap.m.target)})};
  }
  return{kind:'ok',title:T('h_ok'),text:rocHdRuns(lang,M)};
}
// a line of at most n points: the mean of each slot (an EMA sensor writes every half a minute)
function rocHdThin(pts,from,to,n){
  if(pts.length<=n)return pts;
  const w=(to-from)/n,o=[];let k=-1,s=0,c=0;
  pts.forEach(function(p){const i=Math.min(n-1,Math.floor((p[0]-from)/w));if(i!==k){if(c)o.push([from+(k+0.5)*w,s/c]);k=i;s=0;c=0;}s+=p[1];c++;});
  if(c)o.push([to,pts[pts.length-1][1]]);
  return o;
}
function rocHdRange(M){
  let lo=Infinity,hi=-Infinity;M.rooms.forEach(function(r){if(r.role==='evaluated')r.pts.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);});});
  if(!isFinite(lo))return null;
  lo=Math.floor((lo-0.1)*2)/2;hi=Math.ceil((hi+0.1)*2)/2;if(hi-lo<1.5){hi=lo+1.5;}
  return{lo:lo,hi:hi,step:hi-lo>4?2:(hi-lo>2?1:0.5)};
}
const ROC_HD_PAD={l:40,r:10,t:12,b:26,strip:22,sg:30};
function rocHdSvg(lang,M,w,h){
  const P=ROC_HD_PAD,R=rocHdRange(M);if(!R||!(w>120))return'';
  const y1=h-P.b-(M.heater?P.strip+P.sg:0),X=function(t){return P.l+(t-M.from)/(M.to-M.from)*(w-P.l-P.r);},Y=function(v){return P.t+(R.hi-v)/(R.hi-R.lo)*(y1-P.t);},f=function(v){return v.toFixed(1);},E=rocHcEsc;
  const box=function(l,c,o){return l.map(function(p){return'<rect x="'+f(X(p[0]))+'" y="'+P.t+'" width="'+f(Math.max(1,X(p[1])-X(p[0])))+'" height="'+f(h-P.b-P.t)+'" fill="'+c+'"'+(o?' fill-opacity="'+o+'"':'')+'/>';}).join('');};
  let s=box(M.pauses,'#2a303b')+box(M.faults,'#d03b3b','.24');
  for(let v=R.lo;v<=R.hi+1e-9;v+=R.step)s+='<line x1="'+P.l+'" x2="'+(w-P.r)+'" y1="'+f(Y(v))+'" y2="'+f(Y(v))+'" stroke="#343b47"/><text x="'+(P.l-7)+'" y="'+f(Y(v)+4)+'" text-anchor="end">'+E(rocHcFmt(lang,v,1))+'°</text>';
  let k=0;M.rooms.forEach(function(r){
    if(r.role!=='evaluated'||!r.pts.length)return;
    const L=rocHdThin(r.pts,M.from,M.to,240),c=ROC_HD_COLORS[k++%ROC_HD_COLORS.length];
    s+='<path d="'+L.map(function(p,i){return(i?'L':'M')+f(X(p[0]))+' '+f(Y(p[1]));}).join('')+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  });
  if(M.heater){
    const y=h-P.b-P.strip,bar=function(l,c){return l.map(function(p){return'<rect x="'+f(X(p[0])+0.5)+'" y="'+y+'" width="'+f(Math.max(1.5,X(p[1])-X(p[0])-1))+'" height="'+P.strip+'" rx="3" fill="'+c+'"/>';}).join('');};
    s+='<text x="'+(P.l+2)+'" y="'+(y-8)+'" class="k">'+E(rocHdT(lang,'heater'))+'</text>'+bar(M.runs,'#f2b169')+bar(M.faults,'#e5484d');
    const F=M.faults.slice().sort(function(a,b){return(b[1]-b[0])-(a[1]-a[0]);})[0];
    if(F&&X(F[1])-X(F[0])>54)s+='<text x="'+f((X(F[0])+X(F[1]))/2)+'" y="'+(y-8)+'" text-anchor="middle" class="f">'+E(rocHdT(lang,'fault'))+'</text>';
  }
  const st=w<480?6:(w<720?4:3),d=new Date(M.from);d.setMinutes(0,0,0);
  for(let i=0;i<=ROC_HD_H+1;i++){const t=d.getTime()+i*3600000,q=new Date(t);if(t<M.from||t>M.to||q.getHours()%st)continue;const x=X(t);if(x<P.l+8||x>w-18)continue;s+='<text x="'+f(x)+'" y="'+(h-7)+'" text-anchor="middle">'+E(q.toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'})))+'</text>';}
  return'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+E(rocHdT(lang,'aria'))+'">'+s+'<line data-hd-x y1="'+P.t+'" y2="'+(h-P.b)+'" stroke="#eef1f5" stroke-opacity=".55" visibility="hidden"/></svg>';
}
// Reads the day (at most every 10 minutes while the panel is open).
function rocHdLoad(card){
  const hass=card._hass,D=card._hd;
  if(!hass||typeof hass.callWS!=='function'||(D&&(D.busy||(D.at&&Date.now()-D.at<ROC_HD_TTL)&&D.c===card._config)))return;
  const C=rocHdCfg(hass,card._config);if(!C.rooms.length)return;
  const now=Date.now(),from=now-ROC_HD_H*3600000,N=card._hd={busy:true,at:now,c:card._config,m:D&&D.m||null};
  const rooms=rocStRoomsNow(hass,C),noT=rooms.filter(function(r){return!r.emaId&&r.role!=='excluded';}).map(function(r){return r.entity;});
  // a thermostat without its own smoothed-temperature sensor: its attributes
  const att=noT.length?Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(now).toISOString(),entity_ids:noT,minimal_response:false,no_attributes:false,significant_changes_only:false})).catch(function(){return{};}):Promise.resolve({});
  Promise.all([rocStHist(hass,Object.assign({},C,{outdoor:'',flow:''}),rooms.map(function(r){return Object.assign({},r,{sfId:'',flowmeter:''});}),from,now),att]).then(function(res){
    const H=res[0]||{},A=res[1]||{};
    const boiler=C.boiler?rocStRows(H[C.boiler],false):[],relay=C.relay?rocStRows(H[C.relay],false):[];
    N.m=rocHdModel({now:now,from:from,cfg:C,blocked:rocStBlocked(C,H),boiler:boiler,relay:relay,
      outages:boiler.length?rocHgOutages(boiler,relay,H['#idle'],Math.max(from,boiler[0][0]),now):[],
      rooms:rooms.filter(function(r){return r.role!=='excluded';}).map(function(r){
        let ema=r.emaId?rocStRows(H[r.emaId],true):[],last=null;
        if(!ema.length&&Array.isArray(A[r.entity]))ema=A[r.entity].map(function(x){last=x.a||x.attributes||last;const t=x.lu!=null?x.lu*1000:Date.parse(x.last_updated||'');return[t,rocHcNum(last&&last.current_temperature)];}).filter(function(p){return isFinite(p[0])&&isFinite(p[1]);});
        return{entity:r.entity,name:r.name,role:r.role,ema:ema,power:rocStRows(H[r.power],true)};
      })});
    N.busy=false;if(card._hp)rocHpUpdate(card);
  }).catch(function(e){N.busy=false;N.err=true;if(card._hp)rocHpUpdate(card);console.warn('[room-overlay-card] heating day:',e);});
}
// the legend and the picture into the panel; drawn again only when the data or the size changed
function rocHdPaint(card){
  const P=card._hp,D=card._hd;if(!P)return;
  const box=P.el.querySelector('[data-hd]');if(!box)return;
  const lang=P.lang,M=D&&D.m,pic=box.querySelector('[data-hd-pic]'),w=Math.floor(pic.clientWidth),h=Math.floor(pic.clientHeight);
  const key=[M?M.to:(D&&D.busy?'b':'n'),w,h].join();if(P.hdKey===key)return;P.hdKey=key;
  const sv=M?rocHdSvg(lang,M,w,h):'';
  if(!sv){pic.innerHTML='<p>'+rocHcEsc(rocHdT(lang,D&&D.busy?'loading':'none'))+'</p>';box.querySelector('[data-hd-lg]').innerHTML='';return;}
  let k=0;
  box.querySelector('[data-hd-lg]').innerHTML=M.rooms.filter(function(r){return r.role==='evaluated'&&r.pts.length;}).map(function(r){return'<span><i style="background:'+ROC_HD_COLORS[k++%ROC_HD_COLORS.length]+'"></i>'+rocHcEsc(r.name)+'</span>';}).join('')
    +(M.pauses.length?'<span><i class="z"></i>'+rocHcEsc(rocHdT(lang,'pause'))+'</span>':'');
  pic.innerHTML=sv+'<div class="hd-tip" data-hd-tip hidden></div>';
}
// a finger or the pointer over the picture: the time and the temperatures there
function rocHdPoint(card,e){
  const P=card._hp,M=card._hd&&card._hd.m,pic=P&&P.el.querySelector('[data-hd-pic]'),tip=pic&&pic.querySelector('[data-hd-tip]'),ln=pic&&pic.querySelector('[data-hd-x]');if(!tip||!ln||!M)return;
  const r=pic.getBoundingClientRect(),w=r.width,x=e.clientX-r.left,p=ROC_HD_PAD;
  if(e.type==='pointerleave'||x<p.l||x>w-p.r){tip.hidden=true;ln.setAttribute('visibility','hidden');return;}
  const t=M.from+(x-p.l)/(w-p.l-p.r)*(M.to-M.from),inn=function(l){return l.some(function(q){return t>=q[0]&&t<q[1];});},lang=P.lang;
  ln.setAttribute('x1',x);ln.setAttribute('x2',x);ln.setAttribute('visibility','visible');
  tip.innerHTML='<b>'+rocHcEsc(new Date(t).toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'})))+'</b>'
    +M.rooms.filter(function(q){return q.role==='evaluated'&&q.pts.length;}).map(function(q){return'<span>'+rocHcEsc(q.name)+' <b>'+rocHcEsc(rocHcFmt(lang,rocStAt(q.pts,t),1))+'°</b></span>';}).join('')
    +(M.heater?'<span>'+rocHcEsc(rocHdT(lang,'heater'))+' <b>'+rocHcEsc(inn(M.faults)?rocHgT(lang,'b_fault'):rocHpT(lang,inn(M.runs)?'b_on':'b_off'))+'</b></span>':'');
  tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(w-tw,x>w/2?x-tw-12:x+12))+'px';
}
const ROC_HD_CSS='.roc-hp{container-type:inline-size;max-height:94%;gap:0;padding:16px 18px 18px;background:var(--roc-panel,#0f1217);}.roc-hp .hp-g{display:grid;gap:14px;}.roc-hp h3{font-size:22px!important;line-height:1.25;}.hp-hd{align-items:flex-start!important;margin-bottom:12px;}.hp-hd>div{flex:1;min-width:0;}.hp-hd p{margin:4px 0 0;font-size:15px;line-height:1.45;color:#c3cad3;}.hp-hd p:empty{display:none;}.hp-x{flex:none;background:rgba(255,255,255,.08)!important;width:46px!important;height:46px!important;}'
  +'.hp-side{display:contents;}.roc-hp .roc-hg{margin-bottom:14px;}.hp-g .hp-rooms{order:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;}.hd-c{order:2;background:rgba(255,255,255,.045);border-radius:14px;padding:14px 14px 8px;min-width:0;}.hp-g .hp-facts{order:3;}.hp-g .hp-bt{order:4;}.hp-g .hp-modew{order:5;}'
  +'.hd-hd{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 18px;font-size:15px;}.hd-hd>b{font-weight:600;}.hd-lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;color:#c3cad3;}.hd-lg span{display:inline-flex;align-items:center;gap:7px;}.hd-lg i{width:18px;height:3px;border-radius:2px;}.hd-lg i.z{width:14px;height:14px;border-radius:3px;background:#2a303b;}'
  +'.hd-p{position:relative;height:250px;margin-top:8px;touch-action:pan-y;}.hd-p svg{display:block;}.hd-p p{margin:0;padding-top:40px;text-align:center;color:#aab2bd;}.hd-p text{font-size:13px;fill:#aab2bd;}.hd-p text.k{font-size:14px;fill:#c3cad3;}.hd-p text.f{font-size:14px;font-weight:600;fill:#ffb4b4;}.hd-tip{position:absolute;top:6px;background:#232832;border-radius:10px;padding:8px 12px;display:flex;flex-direction:column;gap:2px;font-size:14px;color:#c3cad3;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4);}.hd-tip[hidden]{display:none;}.hd-tip b{color:#eef1f5;font-weight:600;}'
  +'.hp-g .hp-room{flex-direction:row;align-items:center;justify-content:space-between;gap:12px;border:0;border-radius:14px;background:rgba(255,255,255,.045);padding:12px 16px;min-height:68px;}.hp-room .l{min-width:0;display:flex;flex-direction:column;gap:3px;}.hp-room .r{flex:none;text-align:right;}.hp-g .hp-room .n{font-size:17px;color:inherit;}.hp-g .hp-room .s{font-size:14px;line-height:1.35;color:#aab2bd;display:block;}.hp-g .hp-room.heat .s{color:#f2b169;}.hp-g .hp-room.warn .s{color:#ffb4b4;}.hp-g .hp-room .t{display:block;font-size:26px;line-height:1.1;}.hp-g .hp-room .g{font-size:14px;color:#aab2bd;}'
  +'.hp-bt{display:flex;gap:10px;}.hp-bt button{flex:1 1 0;min-height:52px;border:0;border-radius:14px;background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:15px;font-weight:600;line-height:1.3;cursor:pointer;padding:6px 8px;}.hp-bt button[aria-expanded=true]{background:rgba(255,255,255,.16);}.hp-bt small{display:block;font-size:13px;font-weight:400;color:#c3cad3;}.hp-bt b{display:inline-block;min-width:20px;margin-left:7px;border-radius:10px;background:#f5b041;color:#1c1f24;font-size:12px;line-height:20px;}.hp-bt small.st-raise,.hp-bt small.st-short,.hp-bt small.st-edge{color:#ffb35c;}.hp-bt small.st-lower,.hp-bt small.st-hold{color:#8fd9a6;}'
  +'.hp-modew[hidden]{display:none;}.hp-modew .hp-modes button{min-height:48px;font-size:15px;}'
  +'@container (min-width:820px){.roc-hp .hp-g{grid-template-columns:minmax(0,1fr) minmax(300px,372px);gap:18px;}.hp-side{display:flex;flex-direction:column;gap:12px;min-width:0;}.hd-c{order:0;display:flex;flex-direction:column;padding:18px 18px 10px;}.hp-side{order:1;}.hd-p{flex:1 1 auto;height:auto;min-height:var(--hd-h,320px);}.hp-g .hp-rooms{grid-template-columns:1fr;}.roc-hp h3{font-size:27px!important;}.hp-hd p{font-size:16px;}.hp-g .hp-room{min-height:84px;}.hp-g .hp-room .t{font-size:28px;}}';
