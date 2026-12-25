// ----- Pictures of the numbers in the status rows (v8.8.0) ---------------------------------------
// overview.status.rows[].chart: true — the right half of the row shows what its words leave out:
//   hot_water  the temperature over the last 24 hours, and when it was being heated
//   tariff     today from 0 to 24: low, high, now
//   appliances how far a programme is (entities[].progress) and when it ends
//   vacuums    docked: the two rooms that wait longest for cleaning; at work: what is left of each vacuum's queue
//   entity     a number over the last 24 hours
// In the overview's left column in landscape and in the panel "the state of the home"; a phone's own overview has
// no room for it. In both places a row with a `picture` shows it too. The history is read once for all rows and
// kept for five minutes; the drawing is plain markup, written only when it changed.
const ROC_SC_TTL=300000,ROC_SC_DAY=86400000,ROC_SC_GOOD='#7fcf9a',ROC_SC_TYPES=['entity','hot_water','tariff','appliances','vacuums'];
const ROC_SC_STR={
  en:{ago:'24 h ago',now:'now',done:'done at {t}',donefrom:'done at {t} or later',min:'min',d0:'today',d1:'yesterday',dn:'{n} days',never:'never',allnew:'Everything cleaned today',dock:'Docked',vac:'Vacuums',cl:'Cleaning: {n}',till:'until {t}',hist:'Last 24 hours: {a} to {b}',day:'High tariff today: {l}'},
  cs:{ago:'před 24 h',now:'teď',done:'hotovo v {t}',donefrom:'hotovo nejdřív v {t}',min:'min',d0:'dnes',d1:'včera',dn:'{n} dny',dn5:'{n} dní',never:'nikdy',allnew:'Všude uklizeno dnes',dock:'V doku',vac:'Vysavače',cl:'Uklízí {n}',till:'do {t}',hist:'Posledních 24 hodin: {a} až {b}',day:'Vysoký tarif dnes: {l}'}
};
function rocScT(lang,k,v){const t=ROC_SC_STR[lang]||ROC_SC_STR.en;if(v&&v.n>4&&t[k+'5'])k+='5';let s=t[k]!=null?t[k]:ROC_SC_STR.en[k];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return rocCsAt(lang,s);}
// Czech says "ve 2:30" and "ve 14:37", but "v 5:00" (pure)
function rocCsAt(lang,s){return lang==='cs'?String(s).replace(/(^|\s)v (?=(?:[234]|1[234]|2[0-3]):\d)/g,'$1ve '):s;}
function rocScOn(r){return!!r&&r.chart===true&&ROC_SC_TYPES.indexOf(r.type)>=0;}
// ----- the history ---------------------------------------------------------------------------------
// what a row reads from the past: [[entity, attribute or '']] (pure)
function rocScNeeds(r,X){
  const S=X.hass.states;
  if(r.type==='hot_water'){const id=r.entity||X.house.water;return id&&S[id]?[[id,S[id].attributes&&S[id].attributes.current_temperature!=null?'current_temperature':'']].concat(r.active_entity?[[r.active_entity,'']]:[]):[];}
  if(r.type==='tariff'){const id=r.entity||(X.house.tariff&&X.house.tariff.entity);return id&&!rocScSchedule(S[r.schedule])?[[id,'']]:[];}
  if(r.type==='entity')return r.entity&&S[r.entity]&&isFinite(rocHcNum(S[r.entity].state))?[[r.entity,'']]:[];
  return[];
}
function rocScHist(card,id,attr){const h=card._scH&&card._scH[id+' '+attr];return h?h.rows:null;}
// Reads what the shown rows need and do not have; one call for states, one for attributes.
function rocScLoad(card,rows,X){
  const hass=card._hass;if(!hass||typeof hass.callWS!=='function')return;
  const H=card._scH=card._scH||{},now=Date.now(),miss=[];
  rows.forEach(function(r){rocScNeeds(r,X).forEach(function(n){const k=n[0]+' '+n[1],h=H[k];if(!h||now-h.at>ROC_SC_TTL){H[k]={at:now,rows:h?h.rows:null};miss.push(n);}});});
  if(!miss.length)return;
  const from=now-ROC_SC_DAY-60000,get=function(l,at){
    if(!l.length)return;
    let p;try{p=Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(now).toISOString(),entity_ids:l.map(function(n){return n[0];}),minimal_response:!at,no_attributes:!at,significant_changes_only:false}));}catch(e){p=Promise.reject(e);}
    p.then(function(res){
      l.forEach(function(n){
        const raw=res&&Array.isArray(res[n[0]])?res[n[0]]:[];let last=null;
        H[n[0]+' '+n[1]].rows=raw.map(function(x){last=x.a||x.attributes||last;const t=x.lu!=null?x.lu*1000:(x.lc!=null?x.lc*1000:Date.parse(x.last_updated||x.last_changed||''));return[t,at?rocHcNum(last&&last[n[1]]):(x.s!=null?x.s:x.state)];}).filter(function(q){return isFinite(q[0]);});
      });
      if(card.isConnected&&card._hass)rocScAgain(card);
    }).catch(function(e){console.warn('[room-overlay-card] status charts:',e);});
  };
  get(miss.filter(function(n){return!n[1];}),false);get(miss.filter(function(n){return!!n[1];}),true);
}
function rocScAgain(card){if(card._ap&&card._ap.kind==='water')rocApUpdate(card);rocOvStatusPaint(card);if(card._sectionOpen===ROC_NS)rocNsPaint(card);}
// "now" moves without a change of any entity: once a minute, while a chart is on the page
function rocScTick(card){
  if(card._scTm)return;
  card._scTm=setTimeout(function(){card._scTm=0;if(!card.isConnected||!card._hass)return;if(document.visibilityState==='hidden'){rocScTick(card);return;}rocScAgain(card);},60000);
}
function rocScStop(card){clearTimeout(card._scTm);card._scTm=0;}
// ----- the drawings (pure): → {h, text?, title?} or null ---------------------------------------------
// numbers over a day as a line, with the spans in which something ran behind it; min: the smallest range drawn
function rocScLine(lang,rows,from,to,spans,min,color,fmt){
  const T=(rows||[]).map(function(p){return[p[0],rocHcNum(p[1])];}).filter(function(p){return isFinite(p[1]);});if(!T.length)return null;
  let pts=T.filter(function(p){return p[0]>=from&&p[0]<=to;}),v0=NaN;T.forEach(function(p){if(p[0]<from)v0=p[1];});
  if(isFinite(v0))pts.unshift([from,v0]);if(!pts.length)return null;
  pts.push([to,pts[pts.length-1][1]]);pts=rocHdThin(pts,from,to,120);
  let lo=Infinity,hi=-Infinity;pts.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);});
  const a=lo,b=hi,m=Math.max(0,(min-(hi-lo))/2);lo-=m;hi+=m;
  const f=function(v){return Math.round(v*100)/100;},x=function(t){return f((t-from)/(to-from)*100);},y=function(v){return f(3+(hi-v)/(hi-lo||1)*25);};
  const d='M'+pts.map(function(p){return x(p[0])+' '+y(p[1]);}).join('L');
  return'<svg class="ln" viewBox="0 0 100 31" preserveAspectRatio="none" role="img" aria-label="'+rocHcEsc(rocScT(lang,'hist',{a:fmt(a),b:fmt(b)}))+'">'
    +(spans||[]).map(function(s){return'<rect x="'+x(s[0])+'" y="0" width="'+f(Math.max(.6,(s[1]-s[0])/(to-from)*100))+'" height="31" fill="var(--roc-active-c)" opacity=".17"/>';}).join('')
    +'<path d="'+d+'L100 31L'+x(pts[0][0])+' 31Z" fill="'+color+'" opacity=".14"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>'
    +'<span class="l" style="left:0">'+rocHcEsc(rocScT(lang,'ago'))+'</span><span class="l" style="right:0">'+rocHcEsc(rocScT(lang,'now'))+'</span>';
}
// an entity with today's switching times in an attribute: [{tariff, start: 'HH:MM', end: 'HH:MM'}] → [[from, to, high]] in minutes, or null (pure)
function rocScSchedule(st){
  const a=st&&st.attributes;if(!a)return null;
  const mm=function(v){const m=/^(\d{1,2}):(\d{2})/.exec(String(v));return m?+m[1]*60+ +m[2]:NaN;};
  for(const k of ['periods_today'].concat(Object.keys(a))){
    const l=a[k];if(!Array.isArray(l)||!l.length||!l[0]||typeof l[0]!=='object'||l[0].start==null||l[0].end==null||l[0].tariff==null)continue;
    const o=l.map(function(p){const s=mm(p.start);let e=mm(p.end);if(e<=s)e=1440;return[s,e,!/^(nt|low|t2|off.?peak|cheap)$/i.test(String(p.tariff).trim())];}).filter(function(p){return isFinite(p[0])&&isFinite(p[1]);});
    if(o.length)return o;
  }
  return null;
}
// today without a schedule: what the recorder saw, now, and the next change when it is known (pure)
function rocScToday(rows,high,cur,next,now){
  const d=new Date(now);d.setHours(0,0,0,0);const t0=d.getTime(),m=function(t){return(t-t0)/60000;},o=[],n=m(now);
  const R=(rows||[]).filter(function(p){return p[1]!=='unavailable'&&p[1]!=='unknown';});
  R.forEach(function(p,i){const a=Math.max(0,m(p[0])),b=Math.min(n,i+1<R.length?m(R[i+1][0]):n);if(b>a)o.push([a,b,String(p[1])===high]);});
  const e=next>now?Math.min(1440,m(next)):n;if(e>n)o.push([n,e,cur]);
  return o;
}
function rocScDayBar(lang,segs,now){
  if(!segs||!segs.length)return null;
  const d=new Date(now),n=d.getHours()*60+d.getMinutes(),pc=function(v){return Math.round(v/14.4*100)/100+'%';},hm=function(v){return Math.floor(v/60)+':'+('0'+Math.round(v%60)).slice(-2);};
  return'<span class="bar" style="background:rgba(255,255,255,.1)" role="img" aria-label="'+rocHcEsc(rocScT(lang,'day',{l:segs.filter(function(s){return s[2];}).map(function(s){return hm(s[0])+'–'+hm(s[1]);}).join(', ')||'—'}))+'">'
    +segs.map(function(s){return'<i style="left:'+pc(s[0])+';width:'+pc(s[1]-s[0])+';background:'+(s[2]?'var(--roc-alert-c)':ROC_SC_GOOD+';opacity:.62')+'"></i>';}).join('')+'</span><span class="now" style="left:'+pc(n)+'"></span>'
    +[0,6,12,18,24].map(function(h){return'<span class="l'+(h&&h<24?' c':'')+'" style="'+(h===24?'right:0':'left:'+pc(h*60))+'">'+h+'</span>';}).join('');
}
// when a programme ends, in ms: the time left counts from the moment it was said (pure)
function rocScEnd(st,now){
  if(!st||st.state==='unavailable'||st.state==='unknown')return NaN;
  const t=Date.parse(st.last_updated||st.last_changed||''),at=/^\d{4}-/.test(String(st.state))||!isFinite(t)||t>now?now:t,m=rocO2Left(st,at);
  return isFinite(m)&&m>0?at+m*60000:NaN;
}
function rocScAppl(r,X){
  const S=X.hass.states,L=X.lang,E=rocHcEsc;
  const run=rocOvRunning(r,S).slice(0,2).map(function(e){
    const p=e.progress?rocHcNum(S[e.progress]&&S[e.progress].state):NaN,t=rocScEnd(S[e.remaining],X.now);
    return{n:e.name||String((S[e.entity].attributes&&S[e.entity].attributes.friendly_name)||e.entity),p:isFinite(p)?Math.max(0,Math.min(100,p)):NaN,t:isFinite(t)?rocO2Time(L,new Date(Math.round(t/60000)*60000)):''};
  }).filter(function(q){return isFinite(q.p)||q.t;});
  if(!run.length)return null;
  const bar=function(p){return'<i style="left:0;width:'+Math.max(2,Math.round(p))+'%;background:var(--roc-active-c);border-radius:5px"></i>';};
  if(run.length===1&&isFinite(run[0].p))return{h:'<span class="bar">'+bar(run[0].p)+'</span><span class="l" style="left:0"><b>'+Math.round(run[0].p)+' %</b></span>'+(run[0].t?'<span class="l" style="right:0">'+E(rocScT(L,'done',{t:run[0].t})).replace(E(run[0].t),'<b>'+E(run[0].t)+'</b>')+'</span>':'')};
  if(run.length===1)return null; // only the end: the words say it
  return{h:'<span class="two">'+run.map(function(q){return'<em>'+E(q.n)+'</em><u>'+(isFinite(q.p)?'<i style="width:'+Math.max(2,Math.round(q.p))+'%;background:var(--roc-active-c)"></i>':'')+'</u><q>'+E(q.t||Math.round(q.p)+' %')+'</q>';}).join('')+'</span>'};
}
// the shortest beginnings (whole words) that tell the names apart: S6 Kitchen, S7 MaxV → S6, S7 (pure)
function rocScShort(names){
  return names.map(function(n){const w=String(n).split(/\s+/);for(let k=1;k<=w.length;k++){const s=w.slice(0,k).join(' ');if(names.filter(function(x){return x===s||String(x).indexOf(s+' ')===0;}).length<2)return s;}return String(n);});
}
// AnyVac's job: what is left of every vacuum's queue, in minutes, and how much of it is done (pure)
function rocScJob(job,S,now){
  const Q=job&&job.queues&&typeof job.queues==='object'?job.queues:{},ids=Object.keys(Q).filter(function(v){return Q[v]&&Array.isArray(Q[v].items)&&Q[v].items.length;}).slice(0,4);
  const nm=rocScShort(ids.map(function(v){return rocVacName(S,v);}));
  return ids.map(function(v,i){
    let all=0,done=0,end=0,open=0;
    Q[v].items.forEach(function(it){
      if(!it||it.type==='wait'||it.state==='blocked')return;
      const e=Math.max(1,rocHcNum(it.est_min)||1),o=it.state!=='done';all+=e;done+=e*(o?Math.max(0,Math.min(100,rocHcNum(it.pct)||0))/100:1);
      if(o){open++;const t=Date.parse(it.finish_at||'');if(isFinite(t))end=Math.max(end,t);}
    });
    return{n:nm[i],done:open===0,min:end>0?Math.max(1,Math.ceil((end-now)/60000)):NaN,p:all>0?Math.round(done/all*100):0};
  });
}
// the rooms that wait longest: a room is as clean as its older pass — vacuumed or mopped (pure) → [{n, d}] oldest first, d in days
function rocScRooms(rooms,name,now){
  const day=function(t){const d=new Date(t);d.setHours(12,0,0,0);return d.getTime();};
  return(rooms||[]).map(function(x){
    const t=[x.last_dry,x.last_wet].map(function(v){return Date.parse(v||'');}).filter(isFinite),l=t.length?Math.min.apply(null,t):Date.parse(x.last_cleaned||'');
    return isFinite(l)?{n:name(x),t:l,d:Math.max(0,Math.round((day(now)-day(l))/ROC_SC_DAY))}:null;
  }).filter(Boolean).sort(function(a,b){return a.t-b.t;});
}
function rocScVac(r,X){
  const S=X.hass.states,L=X.lang,T=function(k,v){return rocScT(L,k,v);},E=rocHcEsc;if(Array.isArray(r.entities)&&r.entities.length)return null; // vacuums of his own choice: no AnyVac
  const job=rocAvJob(S,X.avs);
  if(job){
    const V=rocScJob(job,S,X.now);if(!V.length)return null;
    const t=Date.parse(job.finish_at||''),at=isFinite(t)?rocO2Time(L,new Date(Math.round(t/60000)*60000)):'',run=V.filter(function(v){return!v.done;});
    return{text:at?rocCap(T(job.open_wait?'donefrom':'done',{t:at})):null,tiny:{title:T('cl',{n:run.length===1?run[0].n:run.length||V.length}),text:at?T('till',{t:at}):'',both:true},
      h:'<span class="vac">'+V.map(function(v){return'<span><span class="n">'+E(v.n)+'<em>'+(v.done?'✓':(isFinite(v.min)?v.min+'<span class="w"> '+E(T('min'))+'</span><span class="nw">′</span>':'—'))+'</em></span><u><i style="width:'+(v.done?100:Math.max(3,v.p))+'%;background:'+(v.done?ROC_SC_GOOD:'var(--roc-active-c)')+'"></i></u></span>';}).join('')+'</span>'};
  }
  if(X.avs.some(function(id){const a=S[id]&&S[id].attributes;return a&&(a.in_cleaning||a.vacuum_error||(a.dock_status&&a.dock_status.dock_error));}))return null;
  const src=X.avs.map(function(id){return S[id]&&S[id].attributes;}).find(function(a){return a&&Array.isArray(a.rooms)&&a.rooms.some(function(x){return x&&(x.last_dry||x.last_wet||x.last_cleaned);});});if(!src)return null;
  const plan=rocFpPlanRooms(X.cAll,X.def).filter(function(p){return p.cfg.anyvac_room;});
  const R=rocScRooms(src.rooms,function(x){const p=plan.find(function(q){return String(q.cfg.anyvac_room)===String(x.home_room_id||'');});return String(p&&p.name||x.name||'');},X.now);
  if(!R.length)return null;
  const tiny={title:T('vac'),text:T('dock'),both:true};
  if(R[0].d===0)return{h:'',text:T('allnew'),tiny:tiny};
  const ov=rocHcNum(r.overdue_days),lim=isFinite(ov)&&ov>0?ov:7,mx=Math.max(lim,R[0].d);
  return{tiny:tiny,h:'<span class="two">'+R.filter(function(q){return q.d>0;}).slice(0,2).map(function(q){return'<em>'+E(q.n)+'</em><u><i style="width:'+Math.max(6,Math.round(q.d/mx*100))+'%;background:'+(q.d>=lim?'var(--roc-active-c)':ROC_SC_GOOD)+'"></i></u><q>'+E(q.d===1?T('d1'):T('dn',{n:q.d}))+'</q>';}).join('')+'</span>'};
}
// one row's chart now; hist(id, attribute) → rows or null
function rocScRow(r,X,hist){
  const S=X.hass.states,L=X.lang,now=X.now,from=now-ROC_SC_DAY;
  if(r.type==='hot_water'){
    const n=rocScNeeds(r,X)[0];if(!n)return null;
    const s=S[n[0]],cur=rocHcNum(n[1]?s.attributes[n[1]]:s.state),a=r.active_entity?rocHdSpans(hist(r.active_entity,''),from,now,function(v){return v==='on'||v==='heating';}):[];
    const rows=hist(n[0],n[1]);if(!rows)return null;
    const h=rocScLine(L,isFinite(cur)?rows.concat([[now,cur]]):rows,from,now,a,6,'#6cb8ff',function(v){return rocO2Deg(L,v,0);});return h?{h:h}:null;
  }
  if(r.type==='tariff'){
    let g=rocScSchedule(S[r.schedule]);
    if(!g){
      const id=r.entity||(X.house.tariff&&X.house.tariff.entity),s=S[id];if(!s)return null;
      const hs=String(r.high_state!=null?r.high_state:(X.house.tariff?X.house.tariff.high:'on')),hi=String(s.state)===hs,nx=S[hi?r.high_ends:r.low_ends],rows=hist(id,'');if(!rows)return null;
      g=rocScToday(rows,hs,hi,nx?Date.parse(nx.state):NaN,now);
    }
    const h=rocScDayBar(L,g,now);return h?{h:h}:null;
  }
  if(r.type==='appliances')return rocScAppl(r,X);
  if(r.type==='vacuums')return rocScVac(r,X);
  const s=S[r.entity],v=s?rocHcNum(s.state):NaN,rows=hist(r.entity,'');if(!isFinite(v)||!rows)return null;
  const pct=s.attributes&&s.attributes.unit_of_measurement==='%',h=rocScLine(L,rows.concat([[now,v]]),from,now,[],pct?10:Math.max(1,Math.abs(v)*.05),'#6cb8ff',function(q){return rocHcFmt(L,q,1);});
  return h?{h:h}:null;
}
// ----- on the page -----------------------------------------------------------------------------------
// The row's words and its chart. A row that is too narrow for both says it shorter (`tiny`, else `short`).
function rocScFill(card,v,m,X){
  let c=null;
  if(v.c){
    try{c=rocScRow(v.r,X,function(id,a){return rocScHist(card,id,a);});}catch(e){console.warn('[room-overlay-card] status chart:',e);}
    if(c&&c.text&&v.r.text==null)m=Object.assign({},m,{text:c.text});if(c&&c.tiny)m=Object.assign({},m,{tiny:c.tiny});
    const h=c&&c.h||'';rocHtml(v.c,h);if(v.c.hidden!==!h){v.c.hidden=!h;v.fk='';}
  }
  if(!v.c&&!v.pic)return rocOvStFill(v,m);
  const w=v.el.clientWidth,k=[m.title,m.text,m.color,w].join('\u0001');if(k===v.fk)return;v.fk=k;v.key='';
  rocOvStFill(v,m);
  const t=!v.r.name&&v.r.text==null&&(m.tiny||m.short);
  if(!t||!(w>0))return;
  let a=v.b.scrollWidth>v.b.clientWidth+1,b=v.s.scrollWidth>v.s.clientWidth+1;if(!a&&!b)return;
  if(t.both)a=b=true; // the two lines belong together
  v.key='';rocOvStFill(v,Object.assign({},m,{title:a&&t.title||m.title,text:b&&t.text||m.text}));
}
// what a row element has beside its words; called once a render
function rocScWire(v){
  v.c=v.el&&v.el.querySelector('.ch')||null;v.pic=!!(v.el&&v.el.classList.contains('wp'));v.fk='';
}
// The column is too low for the forecast: the picture's row gives way first.
function rocScRoom(card){
  const sr=card.shadowRoot,L=sr&&sr.querySelector('.roc-ov-left .roc-ovs'),w=sr&&sr.querySelector('.roc-ov-left>.roc-ovx');
  if(!L||!w||card._profile==='portrait'||!L.querySelector('.wp'))return;
  L.classList.remove('low');if(w.querySelector('.x-fc')&&w.clientHeight>0&&w.clientHeight<=152)L.classList.add('low');
}
// The panel's pictures live only while it is open.
function rocScPanel(card,open){
  const sr=card.shadowRoot,M=card._nvMinis||[];
  clearTimeout(card._nvMinT);
  const drop=function(){M.forEach(function(m){if(card._nvRo)card._nvRo.unobserve(m.thumb);m.el.remove();});if(card._nvMinis===M)card._nvMinis=[];};
  if(!open){if(M.length)card._nvMinT=setTimeout(drop,320);return;} // after it has slid away
  drop();card._nvMinis=[];
  rocNsPaint(card);
  const c=rocNsCfg(card._config,true);if(!c||!sr)return;
  c.rows.forEach(function(r,i){
    const host=sr.querySelector('[data-nvs-pic="'+i+'"]'),ri=rocOvPicRoom(card._config,r);if(!host||ri<0)return;
    const tc=card._config.rooms[ri].overview_tile,m=card._mountMini(host,ri,Math.max(160,Math.ceil((host.clientWidth||0)/40)*40));
    if(m){m.thumb=host;m.focus=rocOvFocus(tc&&tc.focus);m.auto=true;card._nvMinis.push(m);}
  });
  if(window.ResizeObserver&&card._nvMinis.length){
    const L=card._nvMinis;if(card._nvRo)card._nvRo.disconnect();
    card._nvRo=new ResizeObserver(function(E){E.forEach(function(en){L.forEach(function(m){if(m.thumb===en.target||m.el===en.target)card._ovFit(m);});});});
    L.forEach(function(m){card._nvRo.observe(m.thumb);card._nvRo.observe(m.el);});
  }
}
const ROC_SC_CSS=".roc-ovs{container-type:inline-size;}.roc-ovs-r .ch{flex:0 0 49%;height:44px;position:relative;pointer-events:none;container-type:inline-size;font-size:11.5px;line-height:1;color:var(--roc-text-2-c);font-variant-numeric:tabular-nums;}.roc-ovs-r .ch[hidden]{display:none;}"
  +".ch .ln{position:absolute;left:0;right:0;top:0;width:100%;height:31px;overflow:visible;}.ch .l{position:absolute;bottom:0;white-space:nowrap;}.ch .l.c{transform:translateX(-50%);}.roc-ovs-r .ch .l b{font-size:inherit;line-height:1;color:var(--roc-text-c);}"
  +".ch .bar{position:absolute;left:0;right:0;top:12px;height:9px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;}.ch .bar i{position:absolute;top:0;bottom:0;}.ch .now{position:absolute;top:7px;height:19px;width:2px;margin-left:-1px;border-radius:1px;background:var(--roc-text-c);box-shadow:0 0 0 2px #14171b;}"
  +".ch em,.ch q{font-style:normal;quotes:none;}.ch u{display:block;text-decoration:none;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;}.ch u i{display:block;height:100%;border-radius:3px;}"
  +".ch .two{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,auto) minmax(24px,1fr) auto;gap:9px;align-items:center;align-content:center;font-size:12.5px;line-height:1.1;}.ch .two em{color:var(--roc-text-c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ch .two q{text-align:right;white-space:nowrap;}"
  +".ch .vac{display:flex;gap:9px;height:100%;align-items:center;}.ch .vac>span{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px;}.ch .vac .n{display:flex;justify-content:space-between;gap:4px;white-space:nowrap;}.ch .vac em{color:var(--roc-text-c);}.ch .nw{display:none;}@container (max-width:190px){.ch .vac .w{display:none;}.ch .vac .nw{display:inline;}}"
  // a very narrow column has no room for it
  +"@container (max-width:235px){.roc-ovs-r .ch{display:none;}}"
  // the row with a picture: in landscape, and in the panel on a phone
  +".roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp{overflow:hidden;min-height:clamp(78px,24cqw,112px);}.roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp .s,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp .s{margin-right:50%;}"
  +".roc-ovs.low .roc-ovs-r.wp{min-height:58px!important;}@container (max-width:360px){.roc-ovs .roc-ovs-r{padding-left:12px;padding-right:12px;gap:11px;}.roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp .s,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp .s{margin-right:54%;}}";
