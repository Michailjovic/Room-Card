// ---- Heating experiments (8.0.0-beta.5, HEATING_STRATEGY_PLAN.md decision 11, S4) --------------
// Change ONE thing ("heat the kitchen to 21 °C"), let it run a few days; the card compares those
// days with as many days before: the heater's energy corrected for the weather (against the
// signature), each room's share of the allowed time, each room against its target. Then keep it
// or revert it.
// Journal entries `experiment` (one id): `start` {change, room?, days, before} — the before is a
// snapshot taken at the start, because the recorder forgets after ~10 days; `done` {after, cut} —
// written by the card (an admin opening the sheet) once the days are over or a heater / manifold
// change cut the experiment short (a change mixes two changes); then `keep` / `revert` / `stop`.
// A snapshot: {rooms: {climate: [share, how far below target °C]}, h: allowed hours, o: outdoor °C}.
const ROC_EX_DEF_DAYS=5,ROC_EX_MAX_DAYS=10; // the recorder keeps ~10 days: the "after" must still be there
const ROC_EX_STR={
  en:{ex:'Experiments',ex_x:'Change one thing — say, heat the kitchen to 21 °C — and let it run. The card compares those days with as many days before: the heater\'s energy corrected for the weather, each room\'s share of the allowed time, each room against its target. Leave the heater and the manifold alone meanwhile.',
    ex_start:'Start an experiment',ex_what:'What you change',ex_ph:'e.g. heat the kitchen to 21 °C',ex_room:'The room it concerns',ex_none:'— none —',ex_days:'Days',
    ex_go:'Start',ex_need:'Say what you change.',ex_busy:'Reading the days before…',ex_self:'Make the change yourself — the card only records and compares.',
    ex_run:'Running: {c}',ex_day:'Day {d} of {n} · since {s}',ex_soon:'The comparison starts after the first day.',ex_sofar:'So far, against the {n} before:',ex_stop:'Stop it',
    ex_done:'Finished: {c}',ex_keep:'Keep it',ex_revert:'Revert it',ex_rev_x:'Reverting is up to you: change it back, the card records it.',
    ex_cut:'Cut short on {d} by a change of the {w} — compared over {n}.',ex_w_heater:'heater',ex_w_manifold:'manifold',
    ex_spoilt:'The {w} was changed on {d}, less than a day into the experiment — two changes cannot be told apart. Stop it and start again.',
    ex_nohist:'Home Assistant no longer has the history of these days — the comparison could not be made.',
    v_better:'It helped',v_worse:'It made things worse',v_same:'No clear effect',
    a_better:'Keep it.',a_worse:'Revert it.',a_same:'It made no difference you could measure — keep it only if you like it better.',
    t_bott:'{r}, the bottleneck, heated {a} → {b} of the allowed time.',t_lost:'Stopped holding its target: {r}.',t_gained:'Holds its target now: {r}.',t_hold:'Every room held its target.',
    t_en:'The heater used {p} {m} than the weather would say ({ka} → {kb} kWh a day at {oa} → {ob}).',t_more:'more',t_less:'less',t_en_same:'The heater used as much as the weather would say ({ka} → {kb} kWh a day at {oa} → {ob}).',
    t_en_none:'The heater\'s energy needs at least 2 whole days on each side.',
    th_room:'Room',th_share:'Share of the allowed time',th_temp:'Below the target',holds:'holds',
    past:'Past experiments',st_keep:'kept',st_revert:'reverted',st_stop:'stopped',
    banner_run:'An experiment is running: {c} · day {d} of {n}. No curve point is saved meanwhile.',banner_done:'The experiment "{c}" is over — the result is in the Analysis tab.',
    j_start:'Experiment · {c} ({n})',j_done:'Experiment over · {c}',j_keep:'Experiment kept · {c}',j_revert:'Experiment reverted · {c}',j_stop:'Experiment stopped · {c}'},
  cs:{ex:'Pokusy',ex_x:'Změň jednu věc — třeba dotápěj kuchyň na 21 °C — a nech ji běžet. Karta porovná ty dny se stejným počtem dní předtím: energii kotle očištěnou o počasí, kolik povoleného času topila která místnost a jak držela cíl. Kotel ani rozdělovač mezitím neměň.',
    ex_start:'Začít pokus',ex_what:'Co měníš',ex_ph:'např. kuchyň na 21 °C',ex_room:'Místnost, které se týká',ex_none:'— žádná —',ex_days:'Dní',
    ex_go:'Začít',ex_need:'Napiš, co měníš.',ex_busy:'Načítám dny předtím…',ex_self:'Změnu udělej sám — karta ji jen zapíše a porovná.',
    ex_run:'Běží: {c}',ex_day:'Den {d} z {n} · od {s}',ex_soon:'Porovnání začne po prvním dni.',ex_sofar:'Zatím, proti {n} předtím:',ex_stop:'Ukončit',
    ex_done:'Skončil: {c}',ex_keep:'Ponechat',ex_revert:'Vrátit',ex_rev_x:'Vrácení je na tobě: nastav to zpět, karta to zapíše.',
    ex_cut:'Předčasně ukončeno {d} změnou {w} — porovnáno za {n}.',ex_w_heater:'kotle',ex_w_manifold:'rozdělovače',
    ex_spoilt:'Změna {w} {d} přišla ani ne den po začátku pokusu — dvě změny od sebe nejde odlišit. Ukonči ho a začni znovu.',
    ex_nohist:'Home Assistant už historii těch dní nemá — porovnat to nešlo.',
    v_better:'Pomohlo to',v_worse:'Zhoršilo to',v_same:'Bez jasného účinku',
    a_better:'Ponech to.',a_worse:'Vrať to.',a_same:'Měřitelný rozdíl to neudělalo — ponech to, jen když ti to tak vyhovuje víc.',
    t_bott:'{r}, úzké hrdlo, topila {a} → {b} povoleného času.',t_lost:'Přestala držet cíl: {r}.',t_gained:'Teď drží cíl: {r}.',t_hold:'Všechny místnosti cíl udržely.',
    t_en:'Kotel spotřeboval o {p} {m}, než by odpovídalo počasí ({ka} → {kb} kWh denně při {oa} → {ob}).',t_more:'víc',t_less:'méně',t_en_same:'Kotel spotřeboval tolik, kolik odpovídá počasí ({ka} → {kb} kWh denně při {oa} → {ob}).',
    t_en_none:'Energie kotle potřebuje aspoň 2 celé dny na každé straně.',
    th_room:'Místnost',th_share:'Podíl povoleného času',th_temp:'Pod cílem',holds:'drží',
    past:'Předchozí pokusy',st_keep:'ponecháno',st_revert:'vráceno',st_stop:'ukončeno',
    banner_run:'Běží pokus: {c} · den {d} z {n}. Body křivky se mezitím neukládají.',banner_done:'Pokus „{c}“ skončil — výsledek je v záložce Analýza.',
    j_start:'Pokus · {c} ({n})',j_done:'Pokus skončil · {c}',j_keep:'Pokus ponechán · {c}',j_revert:'Pokus vrácen · {c}',j_stop:'Pokus ukončen · {c}'}
};
function rocExT(lang,k,v){const t=ROC_EX_STR[lang]||ROC_EX_STR.en;let s=t[k]!=null?t[k]:(ROC_EX_STR.en[k]!=null?ROC_EX_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocExSummary(lang,e){const c=String(e.change||'');return e.state==='start'?rocExT(lang,'j_start',{c:c,n:rocStPl(lang,'day',rocHcNum(e.days)||ROC_EX_DEF_DAYS)}):rocExT(lang,'j_'+(/^(done|keep|revert|stop)$/.test(e.state)?e.state:'done'),{c:c});}
// the journal → the experiments, oldest first (pure)
function rocExList(J){
  const by={},L=[];
  (J||[]).filter(function(j){return j.type==='experiment'&&j.id;}).sort(function(a,b){return a.t-b.t;}).forEach(function(j){
    if(j.state==='start'){if(!by[j.id]){by[j.id]={id:String(j.id),t:j.t,change:String(j.change||''),room:j.room||'',days:Math.max(1,Math.min(ROC_EX_MAX_DAYS,rocHcNum(j.days)||ROC_EX_DEF_DAYS)),before:j.before||null,done:null,decision:null};L.push(by[j.id]);}}
    else{const x=by[j.id];if(!x)return;if(j.state==='done'){if(!x.done)x.done=j;}else if(/^(keep|revert|stop)$/.test(j.state)&&!x.decision)x.decision={state:j.state,t:j.t};}
  });
  return L;
}
function rocExOpen(L){for(let i=L.length-1;i>=0;i--)if(!L[i].decision)return L[i];return null;}         // not decided yet
function rocExActive(L,now,J){const x=rocExOpen(L);return x&&!x.done&&!rocExCut(x,J,now).over?x:null;} // running now
// where the experiment ends: its days, or the first heater / manifold change after it began (pure)
function rocExCut(ex,J,now){
  const D=86400000,end=ex.t+ex.days*D;
  const by=(J||[]).filter(function(j){return(j.type==='heater'||j.type==='manifold')&&!j.baseline&&j.t>ex.t&&j.t<end;}).sort(function(a,b){return a.t-b.t;})[0]||null;
  const e=by?by.t:end;
  return{end:e,by:by,over:(now||Date.now())>=e};
}
// a window of rocStWindow → a snapshot (pure)
function rocExSnap(W){
  const r={};(W.rooms||[]).forEach(function(x){r[x.entity]=[isFinite(x.duty)?Math.round(x.duty*1000)/1000:null,isFinite(x.deficit)?Math.round(x.deficit*100)/100:null];});
  return{rooms:r,h:Math.round(W.allowedMs/360000)/10,o:isFinite(W.out)?Math.round(W.out*10)/10:null};
}
// before × after → the verdict (pure). sig: the signature (rocAnSignature) for the energy, or null
function rocExVerdict(ex,after,afterEnd,C,sig){
  const B=ex.before&&ex.before.rooms||{},A=after&&after.rooms||{},tol=C.tol+1e-9;
  const rooms=C.rooms.map(function(r){const b=B[r.entity]||[],a=A[r.entity]||[];
    return{entity:r.entity,name:r.name,role:r.role,dA:rocHcNum(b[0]),dB:rocHcNum(a[0]),gA:rocHcNum(b[1]),gB:rocHcNum(a[1])};});
  const ev=rooms.filter(function(r){return r.role==='evaluated'&&isFinite(r.dA)&&isFinite(r.dB);});
  const bott=ev.reduce(function(m,r){return!m||r.dA>m.dA?r:m;},null);
  const holds=function(g){return!isFinite(g)||g<=tol;};
  const lost=ev.filter(function(r){return holds(r.gA)&&!holds(r.gB);}),gained=ev.filter(function(r){return!holds(r.gA)&&holds(r.gB);});
  const dB=bott?bott.dB-bott.dA:NaN;
  // the heater's energy against the signature, the whole days on each side (a day counts by its middle)
  let energy=null;
  if(sig&&isFinite(sig.k)){
    const len=afterEnd-ex.t,mid=function(p){const m=/^(\d+)-(\d+)-(\d+)$/.exec(p.day);return m?new Date(+m[1],+m[2]-1,+m[3],12).getTime():NaN;};
    const pick=function(a,b){return sig.pts.filter(function(p){const t=mid(p);return t>=a&&t<b&&!p.off&&!p.excl&&isFinite(p.exp)&&p.exp>0;});};
    const pA=pick(ex.t-len,ex.t),pB=pick(ex.t,afterEnd);
    if(pA.length>=2&&pB.length>=2){
      const sum=function(l,k){return l.reduce(function(s,p){return s+p[k];},0);};
      const rA=sum(pA,'kwh')/sum(pA,'exp'),rB=sum(pB,'kwh')/sum(pB,'exp');
      energy={pct:rB/rA-1,ka:sum(pA,'kwh')/pA.length,kb:sum(pB,'kwh')/pB.length,oa:sum(pA,'out')/pA.length,ob:sum(pB,'out')/pB.length};
    }else energy={none:true};
  }
  let kind='same';
  if(lost.length||dB>=0.05)kind='worse';
  else if(dB<=-0.05||gained.length)kind='better';
  return{kind:kind,rooms:rooms,bott:bott,lost:lost,gained:gained,energy:energy};
}
// the verdict as sentences (pure) → {cls, title, lines[], advice}
function rocExText(lang,V,C){
  const T=function(k,v){return rocExT(lang,k,v);},pc=function(v){return isFinite(v)?Math.round(v*100)+' %':'—';},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  const L=[];
  if(V.bott)L.push(T('t_bott',{r:V.bott.name,a:pc(V.bott.dA),b:pc(V.bott.dB)}));
  if(V.lost.length)L.push(T('t_lost',{r:V.lost.map(function(r){return r.name;}).join(', ')}));
  if(V.gained.length)L.push(T('t_gained',{r:V.gained.map(function(r){return r.name;}).join(', ')}));
  if(!V.lost.length&&!V.gained.length&&V.rooms.some(function(r){return r.role==='evaluated';}))L.push(T('t_hold'));
  const E=V.energy;
  if(E&&E.none)L.push(T('t_en_none'));
  else if(E){const v={ka:rocHcFmt(lang,E.ka,1),kb:rocHcFmt(lang,E.kb,1),oa:deg(E.oa),ob:deg(E.ob)};
    L.push(Math.abs(E.pct)<0.03?T('t_en_same',v):T('t_en',Object.assign(v,{p:Math.round(Math.abs(E.pct)*100)+' %',m:T(E.pct>0?'t_more':'t_less')})));}
  return{cls:V.kind,title:T('v_'+V.kind),lines:L,advice:T('a_'+V.kind)};
}
// the history over [a, b] → a snapshot (one call)
function rocExWindow(hass,C,a,b){
  const rooms=rocStRoomsNow(hass,C);
  return rocStHist(hass,C,rooms,a,b).then(function(H){
    const sr=rocStSeries(C,rooms,H||{},b);
    return rocStWindow({cfg:C,rooms:sr.rooms,blocked:sr.blocked,outdoor:sr.outdoor,outages:sr.outages},a,b);
  });
}
// admins: an experiment whose time is up (or that a change cut short) gets its "after" → Promise [entries written]
const rocExWriting=new Set();
function rocExFinish(hass,C,J,now){
  const S=hass&&hass.states||{};
  if(!C.journal||!S[C.journal]||!hass.user||!hass.user.is_admin)return Promise.resolve([]);
  const x=rocExOpen(rocExList(J));if(!x||x.done)return Promise.resolve([]);
  const cut=rocExCut(x,J,now);if(!cut.over||rocExWriting.has(x.id))return Promise.resolve([]);
  rocExWriting.add(x.id);
  const lang=rocHcLang(hass),D=86400000;
  const write=function(d){const e=Object.assign({state:'done',id:x.id,change:x.change},d);
    return Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(lang,e),cut.end)))).then(function(){return[Object.assign({type:'experiment',t:cut.end},e)];});};
  const by=cut.by?{by:cut.by.type}:{};
  if(cut.end-x.t<D)return write(Object.assign({spoilt:true,cut:cut.end},by)).catch(function(){rocExWriting.delete(x.id);return[];});
  return rocExWindow(hass,C,x.t,cut.end).then(function(W){
    return write(Object.assign(W.allowedMs<6*3600000?{nohist:true}:{after:rocExSnap(W)},{cut:cut.end},by));
  }).catch(function(){rocExWriting.delete(x.id);return[];});
}
// start: the snapshot of the days before, then the entry
function rocExStart(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C)return;
  const q=function(s){return A.el.querySelector(s);};
  const ch=String((q('[data-ex-change]')||{}).value||A.exChange||'').trim(),room=String((q('[data-ex-room]')||{}).value||''),days=Math.max(1,Math.min(ROC_EX_MAX_DAYS,Math.round(parseFloat((q('[data-ex-days]')||{}).value)||ROC_EX_DEF_DAYS)));
  if(!ch){A.exMsg=rocExT(A.lang,'ex_need');A.sig='';rocAdUpdate(card);return;}
  if(!C.journal||!hass.states[C.journal]){A.exMsg=rocStT(A.lang,'no_journal',{e:C.journal||'calendar'});A.sig='';rocAdUpdate(card);return;}
  const now=Date.now(),D=86400000;
  A.exMsg=rocExT(A.lang,'ex_busy');A.exBusy=true;A.sig='';rocAdUpdate(card);
  rocExWindow(hass,C,now-days*D,now).then(function(W){
    const e={state:'start',id:'x'+now,change:ch,days:days,before:rocExSnap(W)};if(room)e.room=room;
    return hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(A.lang,e),now,now+days*D)));
  }).then(function(){if(card._ad!==A)return;A.exForm=false;A.exMsg='';A.exBusy=false;A.exChange='';setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},
    function(e){if(card._ad!==A)return;A.exBusy=false;A.exMsg=String((e&&e.message)||e);A.sig='';rocAdUpdate(card);});
}
// keep / revert / stop
function rocExDecide(card,state){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!A.an||!A.an.data)return;
  const x=rocExOpen(rocExList(A.an.data.journal));if(!x||!/^(keep|revert|stop)$/.test(state))return;
  const e={state:state,id:x.id,change:x.change};
  A.an={loading:true,at:Date.now()};A.sig='';rocAdUpdate(card);
  Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(A.lang,e)))))
    .then(function(){setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},function(err){if(card._ad!==A)return;A.an={err:String((err&&err.message)||err),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
// the Analysis tab's Experiments card
function rocExHtml(card,D){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocExT(lang,k,v));},C=D.C,now=D.at,Dm=86400000;
  const L=rocExList(D.journal),x=rocExOpen(L);
  const dl=function(t){return rocHcEsc(new Date(t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}));};
  let h='<div class="hm-card ex-c"><h4>'+T('ex')+'</h4>';
  const table=function(V){
    const pc=function(v){return isFinite(v)?Math.round(v*100)+' %':'—';},g=function(v){return!isFinite(v)?'—':(v<=C.tol+1e-9?T('holds'):rocHcEsc(rocHcFmt(lang,v,1))+' °C');};
    return'<table class="ex-t"><tr><th>'+T('th_room')+'</th><th>'+T('th_share')+'</th><th>'+T('th_temp')+'</th></tr>'+V.rooms.filter(function(r){return r.role!=='excluded';}).map(function(r){
      return'<tr'+(x&&x.room===r.entity?' class="on"':'')+'><td>'+rocHcEsc(r.name)+'</td><td>'+pc(r.dA)+' → '+pc(r.dB)+'</td><td>'+g(r.gA)+' → '+g(r.gB)+'</td></tr>';}).join('')+'</table>';
  };
  const verdict=function(V,cls){const X=rocExText(lang,V,C);
    return'<div class="ex-v '+X.cls+(cls?' '+cls:'')+'"><b>'+rocHcEsc(X.title)+'</b>'+X.lines.map(function(l){return'<p>'+rocHcEsc(l)+'</p>';}).join('')+'</div>'+table(V);};
  if(x&&!x.done){
    const cut=rocExCut(x,D.journal,now),d=Math.min(x.days,Math.floor((now-x.t)/Dm)+1);
    h+='<div class="ex-h"><b>'+T('ex_run',{c:x.change})+'</b><span>'+T('ex_day',{d:d,n:x.days,s:dl(x.t)})+'</span></div>';
    if(cut.over)h+='<p class="st-sub">'+rocHcEsc(rocAnT(lang,'loading'))+'</p>';
    else if(D.exLive&&now-x.t>=Dm){h+='<p class="st-sub">'+T('ex_sofar',{n:rocHcEsc(rocStPl(lang,'day',x.days))})+'</p>'+verdict(rocExVerdict(x,D.exLive,now,C,D.need?null:D.sig),'sofar');}
    else h+='<p class="st-sub">'+T('ex_soon')+'</p>';
    h+='<div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
  }else if(x&&x.done){
    const dn=x.done;
    h+='<div class="ex-h"><b>'+T('ex_done',{c:x.change})+'</b><span>'+dl(x.t)+' – '+dl(rocHcNum(dn.cut)||dn.t)+'</span></div>';
    const w=T(dn.by==='manifold'?'ex_w_manifold':'ex_w_heater');
    if(dn.spoilt)h+='<p class="an-sat">'+T('ex_spoilt',{w:w,d:dl(rocHcNum(dn.cut)||dn.t)})+'</p><div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
    else if(dn.nohist||!dn.after)h+='<p class="an-sat">'+T('ex_nohist')+'</p><div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
    else{
      const V=rocExVerdict(x,dn.after,rocHcNum(dn.cut)||dn.t,C,D.need?null:D.sig),X=rocExText(lang,V,C);
      if(dn.by)h+='<p class="st-sub">'+T('ex_cut',{d:dl(rocHcNum(dn.cut)),w:w,n:rocHcEsc(rocStPl(lang,'day',Math.round((rocHcNum(dn.cut)-x.t)/Dm*2)/2))})+'</p>';
      h+=verdict(V)+'<p class="st-a">'+rocHcEsc(X.advice)+'</p><div class="an-q"><button class="st-chg" data-hm="ex-keep">'+T('ex_keep')+'</button><button class="st-chg" data-hm="ex-revert">'+T('ex_revert')+'</button></div><div class="st-sub">'+T('ex_rev_x')+'</div>';
    }
  }else if(A.exForm){
    const rs=C.rooms.filter(function(r){return r.role!=='excluded';});
    h+='<div class="ex-f"><label>'+T('ex_what')+'<input type="text" data-ex-change maxlength="120" value="'+rocHcEsc(A.exChange||'')+'" placeholder="'+T('ex_ph')+'"></label>'
      +'<label>'+T('ex_room')+'<select data-ex-room><option value="">'+T('ex_none')+'</option>'+rs.map(function(r){return'<option value="'+rocHcEsc(r.entity)+'"'+(A.exRoom===r.entity?' selected':'')+'>'+rocHcEsc(r.name)+'</option>';}).join('')+'</select></label>'
      +'<label>'+T('ex_days')+'<input type="number" data-ex-days min="1" max="'+ROC_EX_MAX_DAYS+'" step="1" value="'+rocHcEsc(A.exDays||ROC_EX_DEF_DAYS)+'"></label></div>'
      +'<div class="st-sub">'+T('ex_self')+'</div>'+(A.exMsg?'<p class="an-sat">'+rocHcEsc(A.exMsg)+'</p>':'')
      +'<div class="an-q"><button class="st-chg" data-hm="ex-go"'+(A.exBusy?' disabled':'')+'>'+T('ex_go')+'</button><button class="st-chg" data-hm="ex-cancel">'+rocHcEsc(rocAnT(lang,'cancel'))+'</button></div>';
  }else h+='<p>'+T('ex_x')+'</p><div class="an-q"><button class="st-chg" data-hm="ex-new">'+T('ex_start')+'</button></div>';
  const past=L.filter(function(e){return e.decision;}).slice(-5).reverse();
  if(past.length)h+='<div class="hm-lbl">'+T('past')+'</div>'+past.map(function(e){
    const V=e.done&&e.done.after?rocExVerdict(e,e.done.after,rocHcNum(e.done.cut)||e.done.t,C,null):null;
    return'<div class="hm-row"><span>'+dl(e.t)+' · '+rocHcEsc(e.change)+'</span><b>'+T('st_'+e.decision.state)+(V?' · '+T('v_'+V.kind):'')+'</b></div>';}).join('');
  return h+'</div>';
}
// the Strategy tab's line about an experiment
function rocExBanner(lang,J,now){
  const L=rocExList(J),x=rocExOpen(L);if(!x)return'';
  if(x.done||rocExCut(x,J,now).over)return rocExT(lang,'banner_done',{c:x.change});
  return rocExT(lang,'banner_run',{c:x.change,d:Math.min(x.days,Math.floor((now-x.t)/86400000)+1),n:x.days});
}
const ROC_EX_CSS='.ex-c{grid-column:1/-1}.ex-h{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:4px 0}.ex-h b{font-weight:600}.ex-h span{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.ex-v{border-left:3px solid #7d8590;padding:4px 0 4px 10px;margin:8px 0}.ex-v.better{border-color:#5fd38d}.ex-v.worse{border-color:#ff7a6b}.ex-v.sofar{opacity:.85}.ex-v b{font-size:14px}.ex-v p{margin:4px 0}'
  +'.ex-t{width:100%;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums;margin:6px 0}.ex-t th{text-align:left;font-weight:500;color:var(--secondary-text-color,#9aa3ad);padding:3px 6px 3px 0}.ex-t td{padding:3px 6px 3px 0;border-top:1px solid rgba(255,255,255,.06)}.ex-t tr.on td{color:#8fd9a6}'
  +'.ex-f{display:grid;grid-template-columns:2fr 1.4fr .6fr;gap:8px;margin:6px 0}.ex-f label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.ex-f input,.ex-f select{font:inherit;font-size:13px;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 8px}@media(max-width:560px){.ex-f{grid-template-columns:1fr}}';
