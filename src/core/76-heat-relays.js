// ---- The heating's relays by hand (8.15.0) --------------------------------------------------------
// In the administration's settings check: the heater's relay and every valve the rooms' thermostats switch, with a
// button each. Nothing to set up: Versatile Thermostat names them (vtherm_over_switch.underlying_entities, the central
// boiler's service_activate). Two rules hold here: the heater is not turned on while every valve is closed, and the
// last open valve is not closed while the heater's relay is on. Turning the heater on asks once more.
const ROC_HR_STR={
  en:{title:'By hand',heater:'Heater',valve:'{r} · valve',on:'on',off:'off',open:'open',closed:'closed',na:'unavailable',
    b_on:'Turn on',b_off:'Turn off',b_open:'Open',b_close:'Close',b_sure:'Really turn on?',b_busy:'Sent…',
    no_valve:'open a valve first',last:'turn the heater off first',stopped:'heating is stopped now',err:'The command failed',
    note:'Versatile Thermostat runs them and puts them back itself: a valve in its next cycle{c}, the heater with its next command{k}. An opened valve may call the heater.'},
  cs:{title:'Ručně',heater:'Kotel',valve:'{r} · ventil',on:'zapnutý',off:'vypnutý',open:'otevřený',closed:'zavřený',na:'nedostupný',
    b_on:'Zapnout',b_off:'Vypnout',b_open:'Otevřít',b_close:'Zavřít',b_sure:'Opravdu zapnout?',b_busy:'Odesláno…',
    no_valve:'nejdřív otevři ventil',last:'nejdřív vypni kotel',stopped:'topení teď stojí',err:'Povel se nepovedl',
    note:'Řídí je Versatile Thermostat a sám je vrátí: ventil v dalším cyklu{c}, kotel s dalším povelem{k}. Otevřený ventil může kotel zavolat.'}
};
function rocHrT(lang,k,v){const t=ROC_HR_STR[lang]||ROC_HR_STR.en;let s=t[k]!=null?t[k]:(ROC_HR_STR.en[k]!=null?ROC_HR_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
const ROC_HR_ASK=6000,ROC_HR_WAIT=10000;
// The relays (pure): [{id, kind: heater | valve, name, on (a valve: open), ok, since, inv, block}], and what the note says
function rocHrModel(hass,cAll){
  const S=(hass&&hass.states)||{},house=rocHpHouse(hass,cAll),out=[];let cyc=NaN;
  const add=function(id,kind,name,inv){
    if(out.some(function(x){return x.id===id;}))return;
    const s=S[id],ok=!!s&&(s.state==='on'||s.state==='off'),t=Date.parse((s&&(s.last_changed||s.last_updated))||'');
    out.push({id:id,kind:kind,name:name,ok:ok,inv:inv,on:ok&&(s.state==='on')!==inv,since:t,block:''});
  };
  if(house.relay)add(house.relay,'heater','',false);
  rocHpRooms(cAll,null).forEach(function(r){
    const a=(S[r.entity]&&S[r.entity].attributes)||{},w=a.vtherm_over_switch,ids=(w&&Array.isArray(w.underlying_entities)?w.underlying_entities:[]).map(String).filter(function(x){return/^(switch|input_boolean)\.[a-z0-9_]+$/.test(x);});
    ids.forEach(function(id,i){add(id,'valve',rocHpName(hass,r)+(ids.length>1?' '+(i+1):''),w.is_inversed===true);});
    const c=rocHcNum(a.configuration&&a.configuration.cycle_min);if(ids.length&&c>0&&!(cyc>=c))cyc=c;
  });
  const V=out.filter(function(x){return x.kind==='valve';}),open=V.filter(function(x){return x.on;}),H=out.find(function(x){return x.kind==='heater';});
  if(H&&H.ok&&!H.on&&V.length&&!open.length)H.block='no_valve';
  if(H&&H.on&&open.length===1)open[0].block='last';
  const bm=((S[house.boiler]||{}).attributes||{}).central_boiler_manager,ka=rocHcNum(bm&&typeof bm==='object'?bm.keep_alive_boiler_delay_sec:NaN);
  return{list:out,cycle:cyc,keep:H&&ka>0?ka:NaN,stopped:!!(house.mode&&S[house.mode]&&S[house.mode].state==='Stopped')||!!rocHpHeld(hass,house)};
}
const ROC_HR_CSS='.hr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px}.hr{display:flex;align-items:center;gap:10px;min-height:56px;border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:6px 8px 6px 12px;box-sizing:border-box;background:rgba(255,255,255,.03)}'
  +'.hr>i{flex:none;width:9px;height:9px;border-radius:50%;background:#7d8590}.hr.on>i{background:#ffa24c}.hr>div{flex:1;min-width:0}.hr b{display:block;font-weight:600}.hr span{display:block;font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hr button{flex:none;min-height:44px;min-width:92px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:13px;font-weight:600;padding:0 14px;cursor:pointer}.hr button.ask{background:#ffa24c;border-color:#ffa24c;color:#1c1f24}.hr button:disabled{opacity:.45;cursor:default}'
  +'.hr-n{font-size:12px;color:var(--secondary-text-color,#9aa3ad);margin:-6px 0 0}';
function rocHrHtml(card){
  const A=card._ad,lang=A.lang,M=rocHrModel(card._hass,card._config),T=function(k,v){return rocHcEsc(rocHrT(lang,k,v));},now=Date.now();if(!M.list.length)return'';
  const P=A.hr||(A.hr={});
  return'<div class="hm-lbl">'+T('title')+'</div><div class="hr-g">'+M.list.map(function(x){
    const h=x.kind==='heater',p=P[x.id]||{};
    if(p.at&&(now-p.at>ROC_HR_WAIT||(x.ok&&x.on===p.to)))p.at=0;
    const ask=h&&!x.on&&p.ask&&now-p.ask<ROC_HR_ASK,busy=!!p.at,blk=x.block&&!busy;
    const st=[T(!x.ok?'na':h?(x.on?'on':'off'):(x.on?'open':'closed'))].concat(x.ok&&now-x.since>=60000?[rocHcEsc(rocAdDur(lang,Math.floor((now-x.since)/60000)))]:[],p.err?[T('err')]:blk?[T(x.block)]:h&&!x.on&&M.stopped?[T('stopped')]:[]).join(' · ');
    return'<div class="hr'+(x.on?' on':'')+'"><i></i><div><b>'+(h?T('heater'):T('valve',{r:x.name}))+'</b><span>'+st+'</span></div><button data-hm="relay" data-v="'+rocHcEsc(x.id)+'"'+(ask?' class="ask"':'')+(!x.ok||busy||blk?' disabled':'')+'>'
      +T(busy?'b_busy':ask?'b_sure':h?(x.on?'b_off':'b_on'):(x.on?'b_close':'b_open'))+'</button></div>';}).join('')
    +'</div><p class="hr-n">'+T('note',{c:isFinite(M.cycle)?' ('+rocAdDur(lang,M.cycle)+')':'',k:isFinite(M.keep)?' ('+Math.round(M.keep)+' s)':''})+'</p>';
}
// A tap: the state is read anew, so a rule that came to hold since the last paint still counts
function rocHrTap(card,id){
  const A=card._ad,x=A&&rocHrModel(card._hass,card._config).list.find(function(q){return q.id===id;});if(!x)return;
  const P=A.hr||(A.hr={}),p=P[id]||(P[id]={}),now=Date.now(),again=function(){if(card._ad===A)rocAdUpdate(card);};
  if(!x.ok||x.block||(p.at&&now-p.at<ROC_HR_WAIT)){again();return;}
  if(x.kind==='heater'&&!x.on&&!(p.ask&&now-p.ask<ROC_HR_ASK)){p.ask=now;p.err=false;again();setTimeout(again,ROC_HR_ASK+50);return;}
  p.ask=0;p.err=false;p.at=now;p.to=!x.on;
  const bad=function(e){p.at=0;p.err=true;console.warn('[room-overlay-card] '+id+' failed:',(e&&e.message)||e);again();};
  try{const r=card._hass.callService(id.split('.')[0],p.to!==x.inv?'turn_on':'turn_off',{entity_id:id});if(r&&r.catch)r.catch(bad);}catch(e){bad(e);}
  again();setTimeout(again,ROC_HR_WAIT+50);
}
