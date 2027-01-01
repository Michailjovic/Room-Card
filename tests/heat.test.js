#!/usr/bin/env node
/**
 * The heating controller (7.2.0, HEATING_PLAN.md) — jsdom tests: the pure parts (settings,
 * status, time limits) and the panel in the card (open, target, quick, ruler, durations through
 * VTherm's timed preset, pause, off, the 24 h chart, closing).
 * Usage: node tests/heat.test.js [card.js]   (requires jsdom)
 */
'use strict';
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.log('jsdom not installed - skipping heating controller tests (npm i -D jsdom)');process.exit(0);}
const fs=require('fs'),path=require('path');
const cardCode=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),'utf8');
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;w.requestIdleCallback=f=>setTimeout(f,0);w.loadCardHelpers=undefined;
w.eval(cardCode);
let fails=0;const t=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pure=n=>w.eval(n);
const calls=[];
const vt=(o)=>Object.assign({state:'heat',attributes:{current_temperature:21.6,temperature:22,current_humidity:47,hvac_action:'heating',min_temp:10,max_temp:30,
  power_percent:64,on_percent:0.64,friendly_name:'Versatile Bedroom',specific_states:{temperature_slope:0.8,hvac_off_reason:null},requested_state:{hvac_mode:'heat'},
  timed_preset_manager:{is_active:false},safety_manager:{safety_state:'off'}}},o||{});
const states=()=>({'climate.bed':vt(),'number.bed_preset_boost_temp':{state:'10',attributes:{}},'climate.plain':{state:'heat',attributes:{current_temperature:20,temperature:21,hvac_action:'idle'}}});
const mkHass=st=>({states:st||states(),entities:{'climate.bed':{device_id:'d1'},'number.bed_preset_boost_temp':{device_id:'d1'},'climate.plain':{device_id:'d2'}},
  callService(d,s,data){calls.push([d,s,data]);return Promise.resolve();},
  callWS(m){calls.push(['ws',m.type]);const n=Date.now()/1000;return Promise.resolve({'climate.bed':[{s:'heat',lu:n-80000,a:{current_temperature:21,temperature:22,hvac_action:'heating'}},{s:'heat',lu:n-40000,a:{current_temperature:21.8,temperature:22,hvac_action:'idle'}},{s:'heat',lu:n-100,a:{current_temperature:21.6,temperature:22,hvac_action:'heating'}}]});},
  language:'cs',locale:{language:'cs'},user:{name:'x',is_admin:true},themes:{darkMode:true}});
const CFG={type:'custom:room-overlay-card',base_image:'/x.png',heating:{quick:[21,22,22.5,23],rooms:[{climate:'climate.bed',name:'Ložnice',quick:[20,21,21.5,22]}]},
  icons:[{id:'h',icon:'mdi:radiator',top:'10%',left:'10%',tap_action:{action:'heating',entity:'climate.bed'}}]};
(async()=>{
  // ---- pure parts
  {
    const cfg=pure('rocHcCfg')(CFG,'climate.bed'),def=pure('rocHcCfg')(CFG,'climate.other'),none=pure('rocHcCfg')({},'climate.x');
    t('settings: a room\'s own quick temperatures win, the defaults fill the rest',JSON.stringify(cfg.quick)==='[20,21,21.5,22]'&&cfg.name==='Ložnice'&&cfg.step===0.5&&cfg.range[1]===26);
    t('settings: another thermostat gets the card\'s defaults; no heating block → built-in ones',JSON.stringify(def.quick)==='[21,22,22.5,23]'&&none.durations.length===4&&none.evening==='22:00');
    const M=pure('rocHcModel'),S=pure('rocHcStatus');
    const m=M(vt());
    t('status: heating with power and the time to the target',S('cs',m,22).text==='Topí · 64 % · cíl za ~30 min'&&S('cs',m,22).cls==='heat');
    t('status: off with a heating request = paused by the central mode',S('cs',M(vt({state:'off',attributes:Object.assign({},vt().attributes,{hvac_action:'off',specific_states:{hvac_off_reason:'hvac_off_central_mode'}})})),NaN).text==='Pozastaveno centrálním režimem');
    t('status: off, idle at target, unavailable, silent sensor',S('cs',M({state:'off',attributes:{}}),NaN).text==='Vypnuto'&&S('en',M(vt({attributes:Object.assign({},vt().attributes,{hvac_action:'idle',current_temperature:22})})),NaN).text==='Holding 22.0 °C'
      &&S('cs',M({state:'unavailable',attributes:{}}),NaN).cls==='na'&&S('cs',M(vt({attributes:Object.assign({},vt().attributes,{safety_manager:{safety_state:'on'},power_percent:25})})),NaN).text==='Čidlo mlčí – nouzový chod 25 %');
    const U=pure('rocHcUntil'),c={evening:'22:00',morning:'06:00'};
    t('time limits: 2 h; until 22:00 from 20:30; until morning from 23:00 runs past midnight',U('2h',c)===120&&U('evening',c,new w.Date(2026,10,28,20,30))===90&&U('morning',c,new w.Date(2026,10,28,23,0))===420);
    t('time limits: an evening already past means tomorrow evening',U('evening',c,new w.Date(2026,10,28,22,30))===1410);
    t('the boost preset number of the same device',pure('rocHcBoost')(mkHass(),'climate.bed')==='number.bed_preset_boost_temp'&&pure('rocHcBoost')(mkHass(),'climate.plain')===null);
  }
  // ---- the panel in the card
  const el=w.document.createElement('room-overlay-card');el.setConfig(JSON.parse(JSON.stringify(CFG)));
  const h=mkHass();el.hass=h;w.document.body.appendChild(el);await sleep(30);
  el._execAct({action:'heating',entity:'climate.bed'});await sleep(20);
  const S=el.shadowRoot,P=()=>S.querySelector('.roc-hc'),q=s=>P().querySelector(s);
  t('the heating action opens the controller over the card',!!P()&&!!S.querySelector('.roc-hc-bd')&&P().getAttribute('role')==='dialog');
  t('it names the room, shows now / status / target',q('[data-hc-name]').textContent==='Ložnice'&&/21,6 °C/.test(q('[data-hc-cur]').textContent)&&/47 %/.test(q('[data-hc-cur]').textContent)
    &&q('[data-hc-st] span').textContent.indexOf('Topí · 64 %')===0&&q('[data-hc-val] b').textContent==='22,0');
  t('quick temperatures from the room\'s settings; the current one is marked',[...P().querySelectorAll('[data-hc="q"]')].map(b=>b.textContent).join(' ')==='20,0° 21,0° 21,5° 22,0°'&&P().querySelector('[data-hc="q"].on').getAttribute('data-v')==='22');
  t('the 24 h chart is drawn from the history',calls.some(c=>c[0]==='ws'&&c[1]==='history/history_during_period')&&/<path/.test(q('[data-hc-ch]').innerHTML)&&/<rect/.test(q('[data-hc-ch]').innerHTML));
  // + + → one call, 23.0 kept
  calls.length=0;
  q('[data-hc="plus"]').click();q('[data-hc="plus"]').click();
  t('− / + change the shown target at once (marked as pending)',q('[data-hc-val] b').textContent==='23,0'&&q('[data-hc-val]').classList.contains('pend')&&calls.length===0);
  await sleep(1000);
  t('…and send one set_temperature after the pause',calls.length===1&&calls[0][0]==='climate'&&calls[0][1]==='set_temperature'&&calls[0][2].temperature===23);
  // a duration: boost number + timed preset
  calls.length=0;
  q('[data-hc="d"][data-v="2h"]').click();await sleep(30);
  t('a duration writes the °C into the boost preset and runs the timed preset',calls[0]&&calls[0][1]==='set_value'&&calls[0][2].entity_id==='number.bed_preset_boost_temp'&&calls[0][2].value===23
    &&calls[1]&&calls[1][1]==='set_timed_preset'&&calls[1][2].preset==='boost'&&calls[1][2].duration_minutes===120);
  // the thermostat reports a running timed preset
  const st2=states();st2['climate.bed']=vt({attributes:Object.assign({},vt().attributes,{temperature:23,timed_preset_manager:{is_active:true,end_time:'2026-11-28T03:30:00+01:00'}})});
  const h2=mkHass(st2);el.hass=h2;await sleep(10);
  t('a running timed preset shows until when, with Cancel',/Dočasně do/.test(q('[data-hc-timed]').textContent)&&!!q('[data-hc="cancel"]')&&!q('[data-hc-val]').classList.contains('pend'));
  calls.length=0;q('[data-hc="cancel"]').click();
  t('Cancel ends the timed preset',calls.length===1&&calls[0][1]==='cancel_timed_preset');
  // keep: a running timed preset is cancelled first, then set_temperature
  calls.length=0;q('[data-hc="d"][data-v="always"]').click();await sleep(30);
  t('"keep" over a timed preset: cancel it first, then set the target',calls.map(c=>c[1]).join()==='cancel_timed_preset,set_temperature');
  // the ruler
  calls.length=0;const r=q('[data-hc-rng]');r.value='19.5';r.dispatchEvent(new w.Event('input'));
  t('the ruler sets the target (within the room\'s range)',q('[data-hc-val] b').textContent==='19,5');
  await sleep(1000);
  // power
  calls.length=0;q('[data-hc="power"]').click();
  t('Turn off sets hvac_mode off',calls[0]&&calls[0][1]==='set_hvac_mode'&&calls[0][2].hvac_mode==='off');
  // closing
  q('[data-hc="close"]').click();
  t('× closes it',!P()&&!S.querySelector('.roc-hc-bd')&&!el._heat);
  el._execAct({action:'heating',entity:'climate.plain'});await sleep(10);
  t('a plain thermostat: no durations (no boost preset), defaults for quick',q('[data-hc-durw]').style.display==='none'&&P().querySelectorAll('[data-hc="q"]').length===4&&q('[data-hc="q"]').getAttribute('data-v')==='21');
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  t('Escape closes it',!P());
  el._execAct({action:'heating',entity:'climate.bed'});await sleep(10);
  S.querySelector('.roc-hc-bd').click();
  t('a tap beside it closes it',!P());
  // 7.4.1: the 24 h chart — the wanted target (VTherm drops its own to 10 °C in the safety mode and
  // when the central mode stops it), power as bars, pauses and the safety mode as strips
  {
    const n=Date.now()/1000,rq={hvac_mode:'heat',target_temperature:22};
    const rows=[{s:'heat',lu:n-80000,a:{current_temperature:21.5,temperature:22,hvac_action:'heating',power_percent:100,requested_state:rq,preset_mode:'none'}},
      {s:'heat',lu:n-60000,a:{current_temperature:21.7,temperature:10,hvac_action:'heating',power_percent:0,on_percent:0.25,requested_state:rq,preset_mode:'safety'}},
      {s:'heat',lu:n-58000,a:{current_temperature:21.8,temperature:22,hvac_action:'heating',power_percent:60,requested_state:rq,preset_mode:'none'}},
      {s:'off',lu:n-40000,a:{current_temperature:21.9,temperature:10,hvac_action:'off',power_percent:0,requested_state:rq,preset_mode:'none'}},
      {s:'heat',lu:n-30000,a:{current_temperature:21.4,temperature:22,hvac_action:'heating',power_percent:80,requested_state:rq,preset_mode:'none'}}];
    const h3=mkHass();h3.callWS=function(){return Promise.resolve({'climate.bed':rows});};
    el.hass=h3;el._execAct({action:'heating',entity:'climate.bed'});await sleep(30);
    const svg=q('[data-hc-ch]').innerHTML;
    const dashed=(svg.match(/stroke-dasharray="4 3"[^>]*>|d="([^"]*)"[^>]*stroke-dasharray/)||[''])[0];
    const gPath=(/<path d="([^"]*)" fill="none" stroke="#9aa3ad"/.exec(svg)||[])[1]||'';
    const ys=gPath.match(/ ([\d.]+)H/g)||[];
    {const rows2=[{s:'heat',lu:n-7200,a:{current_temperature:21.1,temperature:10,hvac_action:'idle',power_percent:0,requested_state:{hvac_mode:'heat',target_temperature:10},preset_mode:'none'}},
        {s:'heat',lu:n-3600,a:{current_temperature:21.2,temperature:22,hvac_action:'heating',power_percent:100,requested_state:{hvac_mode:'heat',target_temperature:10},preset_mode:'boost'}}];
      const h4=mkHass();h4.callWS=function(){return Promise.resolve({'climate.bed':rows2});};
      el.hass=h4;el._execAct({action:'heating',entity:'climate.bed'});await sleep(30);
      t('chart: a timed preset draws the target it holds (22 °C), not the requested one it goes back to',q('[data-hc-yhi]').textContent==='22,5°'||q('[data-hc-yhi]').textContent==='23,0°');
      S.querySelector('.roc-hc-bd').click();el.hass=h3;el._execAct({action:'heating',entity:'climate.bed'});await sleep(30);}
    t('chart: the target is the wanted 22 °C throughout — no dive to 10 °C in the safety mode or the pause',ys.length>=3&&new Set(ys.map(x=>x.trim())).size===1);
    t('chart: the range follows the temperature and the target (at least 2 °C, not down to 10)',q('[data-hc-ylo]').textContent==='20,5°'&&q('[data-hc-yhi]').textContent==='22,5°');
    t('chart: power as bars, the pause and the safety mode as strips, named in the legend',/fill="#ff7a5c"/.test(svg)&&/fill="#6d7480"/.test(svg)&&/fill="#f5b041"/.test(svg)
      &&!q('[data-lg="z"]').hidden&&!q('[data-lg="s"]').hidden);
    t('chart: bars per quarter hour, not one per state row',(svg.match(/fill="#ff7a5c"/g)||[]).length<=96);
    S.querySelector('.roc-hc-bd').click();
  }
  // ---- 7.5.0: the settings check, the event log, the quick mode (B)
  {
    const now=Date.now(),iso=ms=>new Date(ms).toISOString();
    const vtx=(o)=>({state:'heat',attributes:Object.assign({current_temperature:21.7,temperature:22,hvac_action:'heating',power_percent:100,on_percent:1,min_temp:10,max_temp:30,friendly_name:'Versatile Bedroom',
      requested_state:{hvac_mode:'heat'},timed_preset_manager:{is_active:false},
      specific_states:{hvac_off_reason:null,temperature_slope:0.11,last_temperature_datetime:iso(now-120000),ext_current_temperature:-1.1,unavailable_underlying_entities:[],messages:[],auto_tpi_state:'on',
        auto_tpi_learning:{coeff_indoor_heat:1.1,coeff_outdoor_heat:0.06,total_cycles:6,learning_start_date:iso(now-86400000),last_learning_status:'power_out_of_range(100.0% vs Saturation 100.0%)',autolearn_enabled:true}},
      configuration:{cycle_min:45,is_controlled_by_central_mode:true},preset_temperatures:{frost_temp:10,eco_temp:10,boost_temp:10,comfort_temp:10},
      is_safety_configured:true,safety_manager:{safety_state:'off',safety_delay_min:60,safety_default_on_percent:0.25},
      is_heating_failure_detection_configured:false,heating_failure_detection_manager:{heating_failure_state:'off',detection_delay_min:120},
      is_window_configured:true,window_manager:{window_state:'off'},power_manager:{device_power:0.01}},o||{})});
    const st={'climate.bed':vtx(),'number.bed_preset_boost_temp':{state:'10',attributes:{}},
      'climate.liv':vtx({friendly_name:'Living',temperature:22.5,current_temperature:22.6,power_percent:22,hvac_action:'heating',is_heating_failure_detection_configured:true,
        specific_states:Object.assign({},vtx().attributes.specific_states,{last_temperature_datetime:iso(now-3*3600000),auto_tpi_learning:{coeff_indoor_heat:0.79,coeff_outdoor_heat:0.013,total_cycles:44,last_learning_status:'ok'}})}),
      'select.central_mode':{state:'Heat only',attributes:{options:['Auto','Stopped','Heat only','Cool only','Frost protection']}},'switch.hdo':{state:'on',attributes:{}},
      'binary_sensor.cook':{state:'off',attributes:{friendly_name:'Cooking'}},
      'sensor.l1':{state:'6.1',attributes:{}},'sensor.l2':{state:'4.7',attributes:{}},'sensor.l3':{state:'23',attributes:{}},'sensor.b1':{state:'4.2',attributes:{}},'sensor.b2':{state:'4.3',attributes:{}},'sensor.b3':{state:'4.1',attributes:{}}};
    const ent={'climate.bed':{device_id:'d1'},'number.bed_preset_boost_temp':{device_id:'d1'},'climate.liv':{device_id:'d3'},'select.central_mode':{platform:'versatile_thermostat'}};
    const C2={type:'custom:room-overlay-card',base_image:'/x.png',heating:{central_mode:'select.central_mode',tariff:{entity:'switch.hdo',high_state:'off'},simple:'always',normal:21.5,
      rooms:[{climate:'climate.bed',name:'Ložnice',normal:21},{climate:'climate.liv',name:'Obývák'}],log:{cooking:['binary_sensor.cook'],phases:['sensor.l1','sensor.l2','sensor.l3'],boiler_phases:['sensor.b1','sensor.b2','sensor.b3'],breaker:25,boiler_amps:12.8}}};
    const ck=pure('rocAdCheck')({states:st,entities:ent,user:{is_admin:true}},C2,'cs',now);
    const titles=ck.checks.map(c=>c.lvl+':'+c.title);
    t('check: the presets left at 10 °C, the stuck learning, no failure detection, a silent sensor — named per room',
      titles.includes('warn:Ložnice, Obývák: presety mají všude 10 °C')&&titles.includes('warn:Ložnice: učení auto-TPI stojí')&&titles.includes('warn:Ložnice: detekce poruchy topení je vypnutá')&&titles.includes('warn:Obývák: teploměr se neozývá'));
    t('check: what is fine is said too, the info last; no ok line for what failed',titles.includes('ok:Nouzový režim všude')&&titles.includes('ok:Všechny místnosti poslouchají centrální režim')
      &&!titles.some(x=>/Detekce poruchy topení všude|Všechny teploměry/.test(x))&&titles.includes('info:Obývák: bez slotu pro dočasnou teplotu')&&ck.checks[ck.checks.length-1].lvl==='info'
      &&ck.checks.findIndex(c=>c.lvl==='ok')>ck.checks.findIndex(c=>c.lvl==='warn'));
    const reg=ck.cards[0].rows.map(r=>r.k+'='+r.v).join('|');
    t('check: the cards — auto-TPI per room (learning since…), the cycle, sensors, safety, the house',/Ložnice=učí se od .* · 6 cyklů/.test(reg)&&/Obývák=0,79 \/ 0,013 · 44 cyklů/.test(reg)&&/Cyklus=45 min/.test(reg)
      &&ck.cards[1].rows.some(r=>r.k==='Venku'&&r.v==='-1,1 °C'||r.v==='−1,1 °C')&&ck.cards[2].rows[0].v==='60 min → 25 % · bez detekce poruchy · okno'&&ck.cards[3].rows[0].v==='Jen topení');
    const ckNo=pure('rocAdCheck')({states:st,entities:ent,user:{is_admin:true}},Object.assign({},C2,{heating:Object.assign({},C2.heating,{failure_detection:false})}),'cs',now);
    const tNo=ckNo.checks.map(c=>c.lvl+':'+c.title);
    t('check: heating.failure_detection: false — the detection off on purpose is a note, not a warning; no ok line either',
      tNo.includes('info:Ložnice: detekce poruchy topení vědomě vypnutá')&&!tNo.some(x=>/detekce poruchy topení je vypnutá|Detekce poruchy topení všude/.test(x))
      &&ckNo.cards[2].rows[0].c==='ok'&&ck.cards[2].rows[0].c==='warn');
    // 8.0.0-beta.6: SmartPI from its diagnostics sensor, the links to the rooms' devices, the heater drawing nothing
    const ago=m=>iso(now-m*60000);
    const spiSt=Object.assign({},st,{
      'climate.liv':vtx({friendly_name:'Living',is_heating_failure_detection_configured:true,configuration:{cycle_min:20,is_controlled_by_central_mode:true,proportional_function:'smartpi'},
        specific_states:Object.assign({},vtx().attributes.specific_states,{auto_tpi_state:'off',auto_tpi_learning:undefined,regulation_diagnostics:'sensor.liv_spi'})}),
      'sensor.liv_spi':{state:'bootstrap_hysteresis',attributes:{live:{learning:{enabled:true,block_reason:null,stage:'bootstrap',bootstrap_progress_percent:0,bootstrap_status:'step1 - waiting response model'},
        model:{deadtime_heat_s:5194.8,deadtime_heat_reliable:true}}}},
      'binary_sensor.boiler':{state:'on',attributes:{},last_changed:ago(70)},
      'sensor.b1':{state:'0',attributes:{},last_changed:ago(50)},'sensor.b2':{state:'0.0',attributes:{},last_changed:ago(55)},'sensor.b3':{state:'0',attributes:{},last_changed:ago(60)}});
    const C3=Object.assign({},C2,{heating:Object.assign({},C2.heating,{boiler:'binary_sensor.boiler'})});
    const ckS=pure('rocAdCheck')({states:spiSt,entities:ent,user:{is_admin:true}},C3,'cs',now);
    const tS=ckS.checks.map(c=>c.lvl+':'+c.title),regS=ckS.cards[0].rows.map(r=>r.k+'='+r.v).join('|');
    t('check: SmartPI — its stage and the dead time in the regulation card, a note while it bootstraps',
      /Obývák=SmartPI · čeká na první odezvu · zap\/vyp · mrtvá doba 1 h 27 min/.test(regS)&&tS.includes('info:Obývák: SmartPI se teprve učí'));
    const spiOff=Object.assign({},spiSt,{'sensor.liv_spi':{state:'stable',attributes:{live:{learning:{enabled:false,stage:'monitoring'},model:{}}}}});
    const tO=pure('rocAdCheck')({states:spiOff,entities:ent,user:{is_admin:true}},C3,'cs',now).checks.map(c=>c.lvl+':'+c.title);
    t('check: SmartPI learning turned off is a warning; a learned one says nothing',tO.includes('warn:Obývák: učení SmartPI je vypnuté')&&!tO.some(x=>/SmartPI se teprve/.test(x)));
    const fw=ckS.checks.find(c=>c.title==='Ložnice: detekce poruchy topení je vypnutá');
    t('check: a room finding links to the room\'s device',!!fw&&fw.links.length===1&&fw.links[0].dev==='d1'&&fw.links[0].name==='Ložnice');
    // the heater drawing nothing: from the phases' history (a meter's noise keeps changing the state — 0.056 A)
    const nowS=now/1000,H=(rows)=>rows.map(([m,v])=>({s:String(v),lu:nowS-m*60}));
    const idle=pure('rocAdIdleFrom')({'sensor.b1':H([[60,0],[40,0.05]]),'sensor.b2':H([[60,4.2],[52,0.056],[30,0.02]]),'sensor.b3':H([[60,0]])},['sensor.b1','sensor.b2','sensor.b3'],now,60);
    t('idle: no phase at 0.3 A since 52 min ago (noise under it does not count)',Math.round(idle.idle)===52&&!idle.full);
    const full=pure('rocAdIdleFrom')({'sensor.b1':H([[60,0.01]])},['sensor.b1','sensor.b2'],now,60);
    t('idle: none busy in the whole window → the window, marked full',full.idle===60&&full.full);
    const ckB=(st,bz)=>pure('rocAdCheck')({states:st,entities:ent,user:{is_admin:true}},C3,'cs',now,bz).checks.some(c=>c.title==='Kotel nebere proud');
    const noisy=Object.assign({},spiSt,{'sensor.b2':{state:'0.056',attributes:{},last_changed:ago(1)}});
    t('check: the heater called for 70 min, no phase busy for 52 min — no current, though the meter\'s noise changed the state a minute ago',
      ckB(noisy,{at:now,idle:52})&&ckB(spiSt,{at:now,idle:60,full:true}));
    const busy=Object.assign({},spiSt,{'sensor.b2':{state:'4.1',attributes:{},last_changed:ago(55)}});
    const off=Object.assign({},spiSt,{'binary_sensor.boiler':{state:'off',attributes:{},last_changed:ago(70)}});
    t('check: …not after only 20 idle min, with current on a phase now, not called, without the history or with an old one',
      !ckB(spiSt,{at:now,idle:20})&&!ckB(busy,{at:now,idle:60})&&!ckB(off,{at:now,idle:60})&&!ckB(spiSt,undefined)&&!ckB(spiSt,{at:now-3600000,idle:60}));
    // consumption: per day and per degree-day, the 7-day mean, yesterday / 7 / 30 days
    const dayOf=k=>{const d=new Date(now);d.setHours(12,0,0,0);d.setDate(d.getDate()-k);return pure('rocAnDay')(d.getTime());};
    const ud=[];for(let k=10;k>=1;k--)ud.push({day:dayOf(k),kwh:k===5?2:50,out:8});
    const U=pure('rocAnUse')(ud,dayOf(30));
    t('use: yesterday, 7 and 30 days; a day with the heating off has no degree-day value; per degree-day = kWh ÷ (18 − outside)',
      U.y===50&&U.w7===302&&U.m30===452&&!isFinite(U.days[5].dd)&&U.days[0].dd===5&&U.dd7===5);
    const UH=pure('rocAnUseHtml')('cs',{use:U,journal:[{type:'heater',t:new Date(dayOf(3)+'T10:00').getTime(),summary:'Kotel 35 °C'}],sig:{sat:true},full:'Ložnice'});
    t('use: the card — KPIs, the two charts, the outdoor line on its own scale, the journal mark, the note about the room at full time',
      /Včera<\/span><b>50,0 kWh/.test(UH)&&(UH.match(/<svg/g)||[]).length===2&&/class="r"/.test(UH)&&/Kotel 35 °C/.test(UH)&&/Ložnice teď topí celý povolený čas/.test(UH));
    {const box=w.document.createElement('div');box.innerHTML=UH;const hits=box.querySelectorAll('.an-hit');
      pure('rocAnTip')(box,hits[9]);const tip=box.querySelector('.an-ch .an-tip');
      const ok1=hits.length===20&&!tip.hidden&&/50,0 kWh/.test(tip.textContent)&&/venku 8,0 °C/.test(tip.textContent)&&box.querySelector('.an-gd').getAttribute('visibility')==='visible'&&!box.querySelectorAll('.an-tip')[1].hidden===false;
      pure('rocAnTip')(box,null);
      t('use: hovering a day column shows its values (day, kWh, outside) and the guide line; leaving hides them',ok1&&box.querySelector('.an-tip').hidden);}
    t('admins only; heating.admin: false hides it',pure('rocAdAllowed')({user:{is_admin:true}},C2)&&!pure('rocAdAllowed')({user:{is_admin:false}},C2)&&!pure('rocAdAllowed')({user:{is_admin:true}},{heating:{admin:false}}));
    // the event log from logbook entries (the shape of logbook/get_events)
    const s0=now/1000-7200,src=e=>({context_event_type:'automation_triggered',context_source:'state of '+e,context_entity_id:'automation.x'});
    const LB=[
      {entity_id:'switch.hdo',state:'off',when:s0-0.5},
      Object.assign({entity_id:'select.central_mode',state:'Stopped',when:s0},src('switch.hdo')),
      Object.assign({entity_id:'select.central_mode',name:'Topení',message:'změna HDO → pozastaveno (VT (HDO)) · kuchyň 0,0 kW · L1 4,3 A · L2 0,9 A · L3 6,1 A',when:s0+0.002},src('switch.hdo')),
      {entity_id:'climate.bed',state:'off',when:s0+1},
      Object.assign({entity_id:'select.central_mode',state:'Heat only',when:s0+2400},src('switch.hdo')),
      Object.assign({entity_id:'select.central_mode',name:'Topení',message:'změna HDO → topení obnoveno · kuchyň 0,0 kW',when:s0+2400.003},src('switch.hdo')),
      {entity_id:'climate.bed',state:'heat',when:s0+2430},
      {entity_id:'binary_sensor.cook',state:'on',when:s0+3600},
      Object.assign({entity_id:'select.central_mode',state:'Stopped',when:s0+3602},src('binary_sensor.cook')),
      Object.assign({entity_id:'select.central_mode',name:'Topení',message:'začalo vaření → pozastaveno (vaří se) · kuchyň 2,4 kW · L1 3,1 A · L2 6,3 A · L3 16,8 A',when:s0+3602.01},src('binary_sensor.cook')),
      {entity_id:'climate.liv',state:'unavailable',when:s0+4000},{entity_id:'climate.liv',state:'heat',when:s0+4900},{entity_id:'climate.bed',state:'unavailable',when:s0+4950},{entity_id:'climate.bed',state:'off',when:s0+4951},
      {entity_id:'select.central_mode',state:'Frost protection',when:s0+5000,context_user_id:'u1'}];
    const ctx={mode:'select.central_mode',tariff:'switch.hdo',cooking:['binary_sensor.cook'],overload:[],rooms:{'climate.bed':'Ložnice','climate.liv':'Obývák'}};
    const ev=pure('rocHlBuild')(LB,ctx);
    t('log: one event per pause, newest first; its cause from the triggering entity',ev.length===3&&ev.map(e=>e.type).join(',')==='sensor,cooking,tariff'&&ev[2].steps.length===7);
    t('log: the pause by hand into Frost protection ends the cooking pause (no separate mode event)',ev[1].kind==='pause'&&Math.round(ev[1].min)===23);
    t('log: duration, reaction, kW and phase currents out of the message',Math.round(ev[2].min)===40&&Math.round(ev[1].react)===2&&ev[1].kw===2.4&&ev[1].ph.join()==='3.1,6.3,16.8');
    t('log: titles and subs',pure('rocHlTitle')('cs',ev[1])==='Vaří se → kotel pozastaven'&&pure('rocHlSub')('cs',ev[1])==='pauza 23 min · reakce 2 s · kuchyň 2,4 kW'&&pure('rocHlTitle')('cs',ev[0])==='Obývák: termostat nedostupný'&&pure('rocHlSub')('cs',ev[0])==='na 15 min');
    t('log: a thermostat unavailable for a second (a restart, a reload) is no event',!ev.some(e=>e.room==='Ložnice'));
    const k=pure('rocHlKpi')(ev,now);
    t('log: KPIs over the pauses',k.n===2&&Math.round(k.sum)===63&&Math.round(k.max)===40);
    const ev2=pure('rocHlBuild')(LB.slice(0,-1).concat([{entity_id:'select.central_mode',state:'Heat only',when:s0+5000},{entity_id:'select.central_mode',state:'Frost protection',when:s0+5100,context_user_id:'u1'}]),ctx);
    const tie=[Object.assign({entity_id:'select.central_mode',name:'Topení',message:'změna HDO → pozastaveno (VT) · L1 1 A',when:s0},src('switch.hdo')),Object.assign({entity_id:'select.central_mode',state:'Stopped',when:s0},src('switch.hdo'))];
    const ev3=pure('rocHlBuild')(tie,ctx),ev4=pure('rocHlBuild')([Object.assign({},tie[0],{when:s0-1}),tie[1]],ctx);
    t('log: a message logged with (or a moment before) the change is the pause\'s, not an event of its own',ev3.length===1&&ev3[0].kind==='pause'&&/pozastaveno/.test(ev3[0].msg)&&ev4.length===1&&ev4[0].steps.length===2);
    t('log: the house mode set by hand is its own event',ev2[0].kind==='mode'&&pure('rocHlTitle')('cs',ev2[0])==='Režim domu → Proti mrazu · ručně');
    t('log: the entities read — central mode, tariff, rooms, cooking',JSON.stringify(pure('rocHlEntities')({states:st,entities:ent},C2))==='["select.central_mode","switch.hdo","climate.bed","climate.liv","binary_sensor.cook"]');
    t('log: phase bars with the boiler\'s share and the breaker',/stroke-dasharray="3 2"/.test(pure('rocHlPhaseSvg')('cs',[3.1,6.3,16.8],{breaker:25,boilerA:12.8}))&&/jistič 25 A/.test(pure('rocHlPhaseSvg')('cs',[3.1,6.3,16.8],{breaker:25,boilerA:12.8})));
    // the sheet in the card
    const ws=[];
    const hA={states:st,entities:ent,user:{is_admin:true},language:'cs',locale:{language:'cs'},themes:{darkMode:true},callService(d,s2,data){calls.push([d,s2,data]);return Promise.resolve();},
      callWS(m){ws.push(m);if(m.type==='logbook/get_events')return Promise.resolve(LB);if(m.type==='history/history_during_period')return Promise.resolve({'sensor.l1':[{s:'3.1'},{s:'5'}],'sensor.l2':[{s:'6'}],'sensor.l3':[{s:'18.2'},{s:'12'}]});return Promise.resolve({});}};
    const e2=w.document.createElement('room-overlay-card');e2.setConfig(JSON.parse(JSON.stringify(C2)));e2.hass=hA;w.document.body.appendChild(e2);await sleep(30);
    e2._execAct({action:'heating',view:'check'});await sleep(20);
    const AD=()=>e2.shadowRoot.querySelector('.roc-hm');
    t('view: check opens the administration on the settings check; its tab counts the warnings',!!AD()&&AD().querySelector('[data-v="check"]').classList.contains('on')&&/Kontrola nastavení<b>4<\/b>/.test(AD().querySelector('[data-v="check"]').innerHTML)
      &&AD().querySelectorAll('.hm-card').length===4&&AD().querySelectorAll('.hm-ck.warn').length===4);
    AD().querySelector('[data-v="log"]').click();await sleep(30);
    t('the log tab reads the logbook once, of 7 days, for the house entities',ws.filter(m=>m.type==='logbook/get_events').length===1&&ws[0].entity_ids.includes('binary_sensor.cook')
      &&Math.round((Date.parse(ws[0].end_time)-Date.parse(ws[0].start_time))/86400000)===7);
    t('the log: KPIs, filters by what happened, a list by day',AD().querySelectorAll('.hl-kpi div').length===3&&[...AD().querySelectorAll('[data-hm="filter"]')].map(b=>b.getAttribute('data-v')).join()==='all,cooking,tariff,sensor'
      &&AD().querySelectorAll('.hl-ev').length===3&&!!AD().querySelector('.hl-day'));
    {const mt=AD().querySelector('.hl-mt'),cs=mt?mt.querySelectorAll('.mt-c'):[];
      t('7.5.1: the meters on top — the main supply with the boiler\'s share and the breaker, the boiler beside it',cs.length===2&&/Hlavní přívod/.test(cs[0].textContent)&&/nejvíc 23,0 A z 25 A/.test(cs[0].textContent)
        &&cs[0].querySelectorAll('.mt-b').length===3&&!!cs[0].querySelector('.mt-o.hot')&&cs[0].querySelectorAll('.mt-br').length===3&&/Kotel/.test(cs[1].textContent)&&/12,6 A na třech fázích/.test(cs[1].textContent));}
    AD().querySelector('[data-hm="filter"][data-v="cooking"]').click();await sleep(5);
    t('a filter keeps its events',AD().querySelectorAll('.hl-ev').length===1);
    AD().querySelector('.hl-ev').click();await sleep(30);
    const dt=AD().querySelector('.hl-dt');
    t('the detail: the message, the steps, the phase maxima from the history with the boiler and the breaker',!!dt&&/začalo vaření/.test(dt.textContent)&&dt.querySelectorAll('.hl-st time').length>=3
      &&ws.some(m=>m.type==='history/history_during_period'&&m.entity_ids.length===3)&&/18,2 A/.test(dt.innerHTML)&&/nejvyšší fáze ~31,0 A/.test(dt.textContent)&&/jistič 25 A/.test(dt.innerHTML));
    AD().querySelector('[data-hm="close"]').click();
    t('a non-admin gets nothing',(e2.hass=Object.assign({},hA,{user:{is_admin:false}}),e2._execAct({action:'heating',view:'log'}),!AD()));
    e2.hass=hA;
    // the house panel has the admin buttons
    pure('rocHpOpen')(e2);await sleep(5);
    const HP=e2.shadowRoot.querySelector('.roc-hp');
    t('the house panel: one button to the administration for admins, with the count of the settings check',HP.querySelectorAll('[data-hp="admin"]').length===1&&/Podrobnosti<b>4<\/b>/.test(HP.querySelector('[data-hp-hm]').innerHTML));
    {
      const orig=w.rocAdCheck;let n=0;w.rocAdCheck=function(){n++;return orig.apply(this,arguments);};
      const room0=HP.querySelector('[data-hp-rooms] button'),ck0=HP.querySelector('[data-hp-hm] b');
      pure('rocHpUpdate')(e2);pure('rocHpUpdate')(e2);
      w.rocAdCheck=orig;
      t('8.0.3: the house panel re-runs the settings check for its badge at most every 15 s ('+n+')',n===0&&/<b>4<\/b>/.test(HP.querySelector('[data-hp-hm]').innerHTML));
      t('8.0.3: …and an unchanged fragment is not rewritten (the same nodes stay)',!!room0&&HP.querySelector('[data-hp-rooms] button')===room0&&HP.querySelector('[data-hp-hm] b')===ck0);
    }
    HP.querySelector('[data-hp="admin"]').click();await sleep(20);
    t('…which opens the administration (on the settings check without a strategy)',!e2.shadowRoot.querySelector('.roc-hp')&&AD().querySelector('[data-v="check"]').classList.contains('on'));
    AD().querySelector('[data-hm="close"]').click();
    // 7.5.1: in the controller, admins find the log under the footer's second button; Keep is not lit during a timed target
    e2.hass=Object.assign({},hA,{states:Object.assign({},st,{'climate.bed':vtx({timed_preset_manager:{is_active:true,end_time:iso(now+3600000)}})})});
    e2._execAct({action:'heating',entity:'climate.bed',view:'controller'});await sleep(10);
    const HC=()=>e2.shadowRoot.querySelector('.roc-hc');
    t('7.5.1: a running time-limited target lights no duration; the second button says Záznam a kontrola',!HC().querySelector('[data-hc="d"].on')&&HC().querySelector('[data-hc="more"]').textContent==='Záznam a kontrola');
    HC().querySelector('[data-hc="d"][data-v="2h"]').click();await sleep(10);
    t('…a picked duration is lit',HC().querySelector('[data-hc="d"].on').getAttribute('data-v')==='2h');
    HC().querySelector('[data-hc="more"]').click();await sleep(20);
    t('…which opens the event log for an admin',!HC()&&!!AD()&&AD().querySelector('[data-v="log"]').classList.contains('on'));
    AD().querySelector('[data-hm="close"]').click();e2.hass=hA;
    {const got=[];e2.addEventListener('hass-more-info',x=>got.push(x.detail.entityId));e2.hass=Object.assign({},hA,{user:{is_admin:false}});
      e2._execAct({action:'heating',entity:'climate.bed',view:'controller'});await sleep(10);
      t('…and for everyone else Podrobnosti is Home Assistant\'s more-info',HC().querySelector('[data-hc="more"]').textContent==='Podrobnosti'&&(HC().querySelector('[data-hc="more"]').click(),got[0]==='climate.bed')&&!AD());
      e2.hass=hA;}
    // ---- B
    const c=pure('rocHsCfg')(C2,'climate.bed'),c2=pure('rocHsCfg')(C2,'climate.liv'),c3=pure('rocHsCfg')({},'climate.x');
    t('B: the answers from the room\'s usual temperature',c.normal===21&&c.warm===22&&c.eco===19.5&&c.guard===16&&c2.normal===21.5&&c3.show==='never'&&c3.normal===21.5);
    const HM=pure('rocHsMode');
    t('B: which answer the target is',HM(22,c,true)==='warm'&&HM(21,c,false)==='normal'&&HM(19.5,c)==='eco'&&HM(16,c)==='guard'&&HM(23,c)===''&&HM(22,c,false)==='');
    const TX=pure('rocHsText');
    const t1=TX('cs',st['climate.liv'],c2,'normal',21.5,now);
    t('B: a silent thermometer → on an estimate, with when it last reported',t1.alert&&t1.s==='Topí se zatím odhadem, bez měření.'&&/před 3 h/.test(t1.x));
    const okSt=vtx({current_temperature:21,temperature:21,power_percent:22});
    const t2=TX('cs',okSt,c,'normal',21,now),t3=TX('cs',vtx({temperature:16,current_temperature:19,power_percent:0,hvac_action:'idle'}),c,'guard',16,now);
    t('B: holding — the loop open 10 of 45 min; guard — no heating',t2.s==='Je tu teplo, jak má být.'&&t2.ft==='Topí mírně'&&t2.fx==='Okruh je otevřený 10 z každých 45 minut.'&&t3.s==='Tady se teď netopí.'&&t3.x==='Topení naskočí jen kdyby teplota klesla pod 16,0 °C.'&&t3.ft==='Okruh zavřený');
    const t4=TX('cs',Object.assign(vtx({hvac_action:'off',specific_states:Object.assign({},vtx().attributes.specific_states,{hvac_off_reason:'hvac_off_central_mode'})}),{state:'off'}),c,'normal',21,now);
    t('B: paused by the central mode',t4.s==='Topení čeká.'&&/centrální režim/.test(t4.x)&&t4.ft==='Okruh čeká');
    // in the card: heating.simple: always → B
    calls.length=0;
    e2._execAct({action:'heating',entity:'climate.bed'});await sleep(10);
    const HS=()=>e2.shadowRoot.querySelector('.roc-hs');
    t('heating.simple: always → the action opens B with room tabs and four answers',!!HS()&&!e2.shadowRoot.querySelector('.roc-hc')&&HS().querySelectorAll('[data-hs="room"]').length===2&&HS().querySelectorAll('[data-hs="mode"]').length===4
      &&[...HS().querySelectorAll('[data-hs="mode"] b')].map(b=>b.textContent).join('|')==='22,0 °C|21,0 °C|19,5 °C|16,0 °C');
    HS().querySelector('[data-hs="mode"][data-v="warm"]').click();await sleep(20);
    t('B: warmer = the boost slot + 3 h of the timed preset',calls.some(x=>x[0]==='number'&&x[2].value===22)&&calls.some(x=>x[1]==='set_timed_preset'&&x[2].duration_minutes===180)&&HS().querySelector('[data-hs="mode"].on').getAttribute('data-v')==='warm');
    calls.length=0;
    HS().querySelector('[data-hs="away"]').click();await sleep(5);
    t('B: "we are leaving" asks for a second tap first',!calls.length&&HS().querySelector('[data-hs="away"]').classList.contains('sure'));
    HS().querySelector('[data-hs="away"]').click();await sleep(5);
    t('…then puts the central mode on Frost protection',calls.some(x=>x[0]==='select'&&x[2].option==='Frost protection'));
    HS().querySelector('[data-hs="room"][data-v="climate.liv"]').click();await sleep(5);
    t('B: a room tab switches the room',HS().querySelector('[data-hs="room"].on').getAttribute('data-v')==='climate.liv'&&HS().classList.length>0&&e2.shadowRoot.querySelector('.hs-hero').classList.contains('al'));
    HS().querySelector('[data-hs="more"]').click();await sleep(10);
    t('B: "More" opens the full controller of that room',!HS()&&!!e2.shadowRoot.querySelector('.roc-hc'));
    e2._execAct({action:'heating',entity:'climate.bed',view:'controller'});await sleep(10);
    t('view: controller wins over heating.simple',!HS()&&!!e2.shadowRoot.querySelector('.roc-hc'));
  }
  // ---- the heating strategy (8.0.0-beta.2, HEATING_STRATEGY_PLAN.md)
  {
    const C=pure('rocStCfg'),K=pure('rocStCompute'),X=pure('rocStText'),PL=pure('rocStPl'),PA=pure('rocStParse');
    const H0={states:{'select.central_mode':{state:'Heat only',attributes:{options:['Auto','Stopped','Heat only']}}},entities:{}};
    const SC={heating:{rooms:[{climate:'climate.liv',name:'Obývák'},{climate:'climate.bed',name:'Ložnice'},{climate:'climate.kit',name:'Kuchyň'}],
      strategy:{flow:'input_number.flow',journal:'calendar.j',blocked:'select.central_mode',rooms:[{climate:'climate.kit',role:'passive'}]}}};
    const cfg=C(H0,SC);
    t('strategy: no heating.strategy → not set up',C(H0,{heating:{}})===null);
    t('strategy: defaults 60 / 90 / 95 %, 0.3 °C, 3 days, steps 1 / 2; roles; the blocked state',cfg.lower===0.6&&cfg.ideal===0.9&&cfg.raise===0.95&&cfg.tol===0.3&&cfg.settle===3&&cfg.stepL===1&&cfg.stepR===2
      &&cfg.rooms.map(r=>r.role).join()==='evaluated,evaluated,passive'&&cfg.blocked.entity==='select.central_mode'&&cfg.blocked.state==='Stopped');
    const now=Date.UTC(2026,10,29,6,30),H=3600000,D=24*H;
    // the author's flat on 2026-11-29: the tariff block takes 2.4 h a day here, the bedroom heats all the allowed time and is 0.4 °C short
    const bl=[];for(let d=3;d>=0;d--){const b=now-d*D;bl.push([b-10*H,'Heat only'],[b-8*H,'Stopped'],[b-7*H,'Heat only'],[b-3*H,'Stopped'],[b-1.6*H,'Heat only']);}
    const pw=v=>bl.map(p=>[p[0],p[1]==='Stopped'?0:v]); // VTherm is off while the central mode stops it
    const rooms=(bed,liv,bedT)=>[
      {entity:'climate.liv',name:'Obývák',role:'evaluated',target:23,cur:23.1,power:pw(liv),ema:[[now-4*D,23.1]]},
      {entity:'climate.bed',name:'Ložnice',role:'evaluated',target:22,cur:bedT,power:pw(bed),ema:[[now-4*D,bedT]]},
      {entity:'climate.kit',name:'Kuchyň',role:'passive',target:19,cur:21.3,power:pw(0),ema:[[now-4*D,21.3]]}];
    const base=[{t:now-10*D,type:'heater',flow:35}];
    const run=(rs,j,b)=>K({now:now,cfg:cfg,rooms:rs,blocked:b||bl,outdoor:[[now-4*D,-5]],journal:j||base,flow:{v:35}});
    const R=run(rooms(100,47,21.6));
    const bed=R.rooms.find(r=>r.entity==='climate.bed'),liv=R.rooms.find(r=>r.entity==='climate.liv');
    t('strategy: only the allowed time counts — the bedroom heats 100 % of it, the living room 47 %',Math.abs(bed.duty-1)<1e-9&&Math.abs(liv.duty-0.47)<1e-9&&Math.abs(R.allowedH-64.8)<1e-6);
    t('strategy: the author\'s data → raise; the bedroom is the bottleneck (the passive kitchen never is)',R.kind==='raise'&&R.bott==='climate.bed');
    const tx=X('cs',R,cfg);
    t('strategy: the sentence in Czech, with the flow temperature from → to',tx.title==='Zvyš výstupní teplotu'&&tx.action==='Zvyš ji o 2,0 °C — z 35 na 37 °C.'&&/Ložnice topila 100 %/.test(tx.text)&&/0,4 °C pod cílem/.test(tx.text));
    t('strategy: …and in English',X('en',R,cfg).action==='Raise it by 2.0 °C — from 35 to 37 °C.');
    t('strategy: every room holds its target, the bottleneck heats under 60 % → lower',run(rooms(52,40,22)).kind==='lower'&&X('cs',run(rooms(52,40,22)),cfg).action==='Sniž ji o 1,0 °C — z 35 na 34 °C.');
    t('strategy: 60–90 % and holding → right; above 90 % and holding → on the edge',run(rooms(75,40,22)).kind==='hold'&&run(rooms(93,40,22)).kind==='edge');
    t('strategy: 100 % but holding its target → on the edge, not raise',run(rooms(100,40,21.8)).kind==='edge');
    t('strategy: a heater change a day ago → wait (settle) whatever the numbers say',run(rooms(100,47,21.6),base.concat([{t:now-D,type:'heater',flow:37}])).kind==='settle');
    const sR=run(rooms(100,47,21.6),base.concat([{t:now-D,type:'heater',flow:37}]));
    t('strategy: the settle verdict names the day the verdict comes',/verdikt bude/.test(X('cs',sR,cfg).text)&&sR.settleEnd===now+2*D);
    const sh=run(rooms(76,27,21.44));
    t('strategy: a room below target that did not use all the allowed time → the water is not the limit (real data, 26.–29. 11.)',sh.kind==='short'&&sh.short==='climate.bed'
      &&/Ložnice je 0,6 °C pod cílem, ale když pod ním byla, topila jen 76 %/.test(X('cs',sh,cfg).text)&&X('cs',sh,cfg).action==='Nic neměň.');
    const rs2=rooms(100,47,21.6);rs2[1].power=bl.concat([[now-D,'Heat only']]).sort((x,y)=>x[0]-y[0]).map(p=>[p[0],p[1]==='Stopped'?0:(p[0]<now-D?25:100)]);rs2[1].safety=[[now-4*D,'on'],[now-D,'off']];
    const R2=run(rs2),b2=R2.rooms.find(r=>r.entity==='climate.bed');
    t('strategy: time in safety mode (a fixed 25 %) is left out of the room\'s share',Math.abs(b2.duty-1)<1e-9&&R2.kind==='raise');
    t('strategy: the setup\'s baseline starts no wait',run(rooms(100,47,21.6),[{t:now-3600000,type:'heater',flow:35,baseline:true}]).kind==='raise');
    t('strategy: less than half a day allowed → not enough data',run(rooms(100,47,21.6),base,[[now-4*D,'Stopped'],[now-5*H,'Heat only']]).kind==='nodata');
    t('strategy: plural forms (1 den / 2 dny / 5 dní, 1 day / 2 days)',PL('cs','day',1)==='1 den'&&PL('cs','day',2)==='2 dny'&&PL('cs','day',5)==='5 dní'&&PL('en','day',1)==='1 day'&&PL('en','day',2)==='2 days');
    const pe=PA({start:'2026-11-29T07:50:00+01:00',summary:'Kotel',description:'roc-heating:{"v":1,"type":"heater","flow":35}'});
    t('strategy: a journal event is read; someone else\'s event is ignored',pe&&pe.type==='heater'&&pe.flow===35&&pe.t===Date.parse('2026-11-29T07:50:00+01:00')&&PA({start:'2026-11-29',description:'party'})===null);
    const ev=pure('rocStEvent')('heater',{flow:37},'Kotel · výstup 37 °C',new w.Date(2026,10,29,8,5).getTime());
    t('strategy: a journal event is written with the prefix and local times',ev.description==='roc-heating:{"v":1,"type":"heater","flow":37}'&&ev.start_date_time==='2026-11-29 08:05:00'&&ev.end_date_time==='2026-11-29 08:06:00');
  }
  // ---- 8.3.0: the heater guard and the verdicts that listen to it
  {
    const now=Date.now(),MIN=60000,ago=m=>new Date(now-m*MIN).toISOString();
    const boiler=(state,m,o)=>({state:state,last_changed:ago(m),attributes:{central_boiler_manager:Object.assign({keep_alive_boiler_delay_sec:0,
      service_activate:{service_domain:'switch',service_name:'turn_on',entity_id:'switch.heater',data:{}},service_deactivate:{service_domain:'switch',service_name:'turn_off',entity_id:'switch.heater',data:{}}},o||{})}});
    const CG={type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed',name:'Ložnice'}],boiler:'binary_sensor.boiler',log:{boiler_phases:['sensor.p1','sensor.p2']}}};
    const st=(b,relay,m,amps)=>({'climate.bed':vt(),'binary_sensor.boiler':b,'switch.heater':{state:relay,last_changed:ago(m),attributes:{}},
      'sensor.p1':{state:String(amps||0),attributes:{}},'sensor.p2':{state:'0.05',attributes:{}}});
    const G=(s,bz)=>{const h={states:s,entities:{},language:'cs'};return pure('rocHgState')(h,CG,pure('rocHpHouse')(h,CG),bz,now);};
    const lost=G(st(boiler('on',10),'off',12));
    t('guard: called, the relay VTherm switches is off → a fault since the later of the two, with the call that fixes it',lost&&lost.kind==='relay'&&Math.round((now-lost.since)/MIN)===10&&lost.relay==='switch.heater'&&lost.call.service==='turn_on'&&lost.call.entity==='switch.heater');
    t('guard: not in the first 3 minutes, not when the relay is on, not when nothing calls',!G(st(boiler('on',2),'off',30))&&!G(st(boiler('on',30),'on',29,4.2))&&!G(st(boiler('off',30),'off',30)));
    t('guard: the relay does not answer → a fault without a button',(f=>f&&f.kind==='gone'&&f.call===null)(G(st(boiler('on',10),'unavailable',9))));
    t('guard: a heater that draws current heats, whatever its relay says',!G(st(boiler('on',30),'off',30,4.2)));
    const stuck=G(st(boiler('off',44),'on',44,8.5));
    t('guard: nobody calls and the relay stays on for 5 min → stuck, with "turn off"; quiet when it draws nothing',stuck&&stuck.kind==='stuck'&&stuck.call.service==='turn_off'&&!G(st(boiler('off',44),'on',44,0))&&!G(st(boiler('off',4),'on',44,8.5)));
    t('guard: relay on, no current for 45 min → power (from the phases\' history)',(f=>f&&f.kind==='power')(G(st(boiler('on',80),'on',80),{at:now,idle:50}))&&!G(st(boiler('on',80),'on',80),{at:now,idle:20}));
    t('guard: another kind of command (a script, a climate) is no relay',pure('rocHgRelay')(boiler('on',1,{service_activate:{service_domain:'climate',service_name:'set_hvac_mode',entity_id:'climate.x'}}))===''&&pure('rocHgRelay')({state:'on',attributes:{}})==='');
    const CK=(s)=>pure('rocAdCheck')({states:s,entities:{'binary_sensor.boiler':{device_id:'cc'}},user:{is_admin:true},language:'cs'},CG,'cs',now).checks;
    const ck1=CK(st(boiler('on',10),'off',12)),ck2=CK(st(boiler('on',10,{keep_alive_boiler_delay_sec:60}),'on',9,4));
    t('check: keep-alive 0 → a warning with a link to the central configuration; 60 s → none',ck1.some(c=>c.lvl==='warn'&&/nezopakuje/.test(c.title)&&c.links[0].dev==='cc')&&!ck2.some(c=>/nezopakuje/.test(c.title)));
    t('check: the fault comes first and names the relay',ck1[0].lvl==='alert'&&ck1[0].title==='Kotel netopí'&&/switch\.heater/.test(ck1[0].text));
    // 8.15.0: the relays by hand
    {
      const RC=Object.assign({type:'custom:room-overlay-card',base_image:'/x.png'},{heating:{boiler:'binary_sensor.boiler',central_mode:'select.cm',rooms:[{climate:'climate.bed',name:'Ložnice'},{climate:'climate.liv',name:'Obývák'}]}});
      const cl=(u,inv)=>({state:'heat',attributes:{current_temperature:21,temperature:22,vtherm_over_switch:{underlying_entities:u,is_inversed:!!inv},configuration:{cycle_min:20},specific_states:{}}});
      const R=(h,b,l,o)=>Object.assign(st(boiler(h,10),h,10,h==='on'?4:0),{'climate.bed':cl(['switch.v1']),'climate.liv':cl(['switch.v2'],true),'switch.v1':{state:b,last_changed:new Date(now-5*MIN).toISOString()},'switch.v2':{state:l,last_changed:new Date(now-5*MIN).toISOString()},'select.cm':{state:'Auto',attributes:{options:['Auto','Stopped']}}},o||{});
      const M=s=>pure('rocHrModel')({states:s,entities:{}},RC),br=m=>m.list.map(x=>x.id+'='+x.on+(x.block?'!'+x.block:'')).join(' ');
      t('relays: found on VTherm — the heater and each room\'s valve; an inverted one is open when off',br(M(R('off','on','on')))==='switch.heater=false switch.v1=true switch.v2=false'&&M(R('off','on','on')).cycle===20);
      t('relays: no heater with every valve closed; the last open valve stays open while the heater is on',br(M(R('off','off','on')))==='switch.heater=false!no_valve switch.v1=false switch.v2=false'&&br(M(R('on','on','on')))==='switch.heater=true switch.v1=true!last switch.v2=false'&&!/!/.test(br(M(R('on','on','off')))));
      t('relays: an unavailable valve does not count as open',/no_valve/.test(br(M(R('off','unavailable','on')))));
      const calls=[],mk=s=>({states:s,entities:{},language:'cs',user:{is_admin:true},callWS:()=>Promise.resolve([]),callService:(d,n,x)=>{calls.push(d+'.'+n+' '+x.entity_id);return Promise.resolve();}});
      const eR=w.document.createElement('room-overlay-card');eR.setConfig(RC);w.document.body.appendChild(eR);eR.hass=mk(R('off','on','on'));await sleep(30);
      eR._execAct({action:'heating',view:'check'});await sleep(30);
      const B=id=>eR.shadowRoot.querySelector('.roc-hm [data-hm="relay"][data-v="'+id+'"]');
      B('switch.heater').click();const ask=B('switch.heater').textContent,n0=calls.length;B('switch.heater').click();
      t('relays: turning the heater on asks once more, then sends it',ask==='Opravdu zapnout?'&&n0===0&&calls.join()==='switch.turn_on switch.heater'&&B('switch.heater').disabled);
      eR.hass=mk(R('on','on','on'));await sleep(60);if(eR._ad)w.rocAdUpdate?w.rocAdUpdate(eR):0;
      t('relays: with the heater on, the only open valve cannot be closed',B('switch.v1').disabled&&/nejdřív vypni kotel/.test(B('switch.v1').parentNode.textContent)&&B('switch.heater').textContent==='Vypnout');
      B('switch.v2').click();B('switch.heater').click();
      t('relays: an inverted valve opens with turn_off; the heater turns off at once',calls.slice(1).join()==='switch.turn_off switch.v2,switch.turn_off switch.heater');
      eR.remove();
    }
    // the past: 2026-12-23, as Home Assistant recorded it
    const T=x=>Date.parse('2026-12-'+x+':00+01:00'),O=pure('rocHgOutages');
    const bo=[[T('23T20:00'),'on'],[T('23T21:14'),'off'],[T('23T22:01'),'on'],[T('23T22:32'),'off'],[T('23T22:33'),'on'],[T('24T01:44'),'off'],[T('24T02:15'),'on']];
    const re=[[T('23T20:00'),'on'],[T('23T21:14'),'off'],[T('23T22:28'),'unavailable'],[T('23T22:33'),'off'],[T('24T02:15'),'on']];
    const ou=O(bo,re,[],T('23T20:00'),T('24T03:00'));
    t('outages (real data): one, 22:01 – 1:44; a restart in the middle does not split it, the tariff pause is none',ou.length===1&&ou[0][0]===T('23T22:01')&&ou[0][1]===T('24T01:44'));
    t('outages: from the phases alone — idle for 45 min while called; shorter idling is the heater\'s own thermostat',O(bo,[],[[T('23T20:10'),T('23T20:40')],[T('23T22:05'),T('24T01:40')]],T('23T20:00'),T('24T03:00')).length===1);
    const B0=T('23T20:00'),sp=pure('rocHgIdleSpans')({a:[0,1,2,3].map(i=>({start:B0+i*300000,max:i===1?4:0.05})),b:[0,1,2,3].map(i=>({start:B0+i*300000,max:0}))},['a','b']);
    t('outages: five-minute maxima → idle spans; a phase without statistics → none',JSON.stringify(sp.map(p=>p.map(x=>x-B0)))==='[[0,300000],[600000,1200000]]'&&pure('rocHgIdleSpans')({a:[{start:0,max:0}]},['a','b']).length===0);
    // the verdict: two days at full power and still short, one mild day before them
    const CF=pure('rocStCfg')({states:{},entities:{}},{heating:{rooms:[{climate:'climate.bed',name:'Ložnice'}],strategy:{flow:'input_number.f',journal:'calendar.j'}}});
    const H=3600000,D=24*H,n0=Date.UTC(2026,11,23,20);
    const run=(ema,power,out)=>pure('rocStCompute')({now:n0,cfg:CF,rooms:[{entity:'climate.bed',name:'Ložnice',role:'evaluated',target:22.5,cur:22.1,power:power,ema:ema}],blocked:[],outdoor:[[n0-4*D,3]],outages:out||[],journal:[],flow:{v:36}});
    const v1=run([[n0-4*D,22.4],[n0-2*D,22]],[[n0-4*D,60],[n0-2*D,98]]);
    t('strategy: a mild day in the window no longer hides two days at full power → raise, not "the water is not the limit" (the share is 85 %)',v1.kind==='raise'&&v1.raise==='climate.bed'&&Math.abs(v1.rooms[0].duty-0.8533)<0.01&&Math.abs(v1.rooms[0].lowDuty-0.98)<1e-9);
    const x1=pure('rocStText')('cs',v1,CF);
    t('…and says why: how long it was below and how hard it heated then',/48 hodin pod cílem/.test(x1.text)&&/topila 98 %/.test(x1.text)&&x1.action==='Zvyš ji o 2,0 °C — z 36 na 38 °C.');
    const v2=run([[n0-4*D,22.7],[n0-D,22.1]],[[n0-4*D,60],[n0-D,98]]);
    t('strategy: it holds on average, but at full power whenever it was below → on the edge',v2.kind==='edge'&&/nemá rezervu/.test(pure('rocStText')('cs',v2,CF).text)&&/24 hodin/.test(pure('rocStText')('cs',v2,CF).text));
    const v3=run([[n0-4*D,22.4],[n0-10*H,21.6]],[[n0-4*D,70],[n0-10*H,100]],[[n0-10*H,n0-5*H]]);
    t('strategy: an outage and as long after it are left out — the cold it made is not the water\'s fault',v3.kind==='hold'&&v3.outages.length===1&&Math.abs(v3.rooms[0].duty-0.7)<1e-9&&v3.rooms[0].lowMs===0);
    // odd days
    const RN=pure('rocAnRuns'),dy=(d,dev,o)=>Object.assign({day:'2026-11-'+d,dev:dev,kwh:46,out:0,exp:58,excl:false,note:''},o||{});
    const rn=RN([dy(30,0.2),dy(27,-0.2),dy(26,-0.19),dy(25,-0.21),dy(24,-0.2),dy(20,-0.2),dy(19,-0.2)]);
    t('odd days: four neighbours off the line the same way are one period, asked about once; two stay two days',rn.length===4&&rn[1].run===true&&rn[1].days.join()==='2026-11-24,2026-11-25,2026-11-26,2026-11-27'&&!rn[2].run);
    t('the room that heats all the time it may comes from the strategy, not from the slope',pure('rocAnFull')({bott:'a',rooms:[{entity:'a',name:'A',duty:0.97}]},CF)==='A'&&pure('rocAnFull')({bott:'a',rooms:[{entity:'a',name:'A',duty:0.88}]},CF)===''&&pure('rocAnFull')(null,CF)==='');
    // the overview: a strip while it lasts, the grid as it was after it
    const OV=Object.assign({type:'custom:room-overlay-card',heating:CG.heating},{rooms:[{id:'ov',name:'Přehled',overview:{header:{items:[{pill:{text:'x'}}]},dock:{lenses:['heating'],sections:[]}}},{id:'bed',name:'Ložnice',base_image:'/x.png'}]});
    const e=w.document.createElement('room-overlay-card');e.setConfig(JSON.parse(JSON.stringify(OV)));
    const mk=s=>{const h=mkHass(s);h.entities={'climate.bed':{device_id:'d1'}};return h;};
    e.hass=mk(st(boiler('on',30),'on',29,4.2));w.document.body.appendChild(e);await sleep(30);
    const R=()=>e.shadowRoot.querySelector('[data-ov-root]'),strip=()=>R().querySelector('[data-hg-ov]'),rows=R().style.gridTemplateRows;
    t('overview: nothing while the heater heats',!strip());
    e.hass=mk(st(boiler('on',30),'off',30,0));await sleep(30);
    t('overview: the alert has a row of its own, above everything, with the room it matters to',!!strip()&&R().firstElementChild===strip()&&strip().getAttribute('role')==='alert'&&/Kotel netopí/.test(strip().textContent)&&/Ložnice 21,6 °C, cíl 22,0 °C/.test(strip().textContent)&&R().style.gridTemplateRows==='auto '+rows);
    t('overview: the heating button carries "!" and says why',e.shadowRoot.querySelector('[data-ico="__ovlens_heating"] [data-ico-badge]').textContent==='!'&&/Kotel netopí/.test(e.shadowRoot.querySelector('[data-ico="__ovlens_heating"]').title));
    calls.length=0;strip().querySelector('[data-hg="call"]').click();
    t('overview: "Zapnout kotel" repeats VTherm\'s own command, once',calls.filter(c=>c[1]==='turn_on').length===1&&calls[0][0]==='switch'&&calls[0][2].entity_id==='switch.heater'&&strip().querySelector('[data-hg="call"]').disabled);
    strip().querySelector('[data-hg="open"]').click();await sleep(20);
    const hp=()=>e.shadowRoot.querySelector('.roc-hp');
    t('house panel: the same alert on top, and the heater "netopí", not "běží"',!!hp()&&!hp().querySelector('[data-hp-hg]').hidden&&/Kotel netopí/.test(hp().querySelector('[data-hp-facts]').textContent)&&!!hp().querySelector('[data-hp-facts] .bad')&&/Čeká na teplo/.test(hp().querySelector('[data-hp-rooms]').textContent));
    e.hass=mk(st(boiler('on',30),'on',0,4.2));await sleep(30);
    t('it heats again → the strip goes, the grid is as it was; the panel says it runs',!strip()&&R().style.gridTemplateRows===rows&&hp().querySelector('[data-hp-hg]').hidden&&/Kotel běží/.test(hp().querySelector('[data-hp-facts]').textContent));
    e.remove();
    t('guard: the minute timer stops with the card',!e._hgT);
    const e2=w.document.createElement('room-overlay-card');const c2=JSON.parse(JSON.stringify(OV));c2.heating.heater_alert=false;e2.setConfig(c2);e2.hass=mk(st(boiler('on',30),'off',30,0));w.document.body.appendChild(e2);await sleep(30);
    t('heating.heater_alert: false → no strip, no timer',!e2.shadowRoot.querySelector('[data-hg-ov]')&&!e2._hgT);e2.remove();
  }
  // ---- the Strategy tab in the administration
  {
    const n=Date.now()/1000,calls2=[];
    const st={'climate.bed':{state:'heat',attributes:{current_temperature:21.6,temperature:22,friendly_name:'Bed',specific_states:{ext_current_temperature:-5}}},
      'climate.liv':{state:'heat',attributes:{current_temperature:23.1,temperature:23,friendly_name:'Liv',specific_states:{}}},
      'select.central_mode':{state:'Heat only',attributes:{options:['Auto','Stopped','Heat only']}},
      'input_number.flow':{state:'35.0',attributes:{}},'calendar.j':{state:'off',attributes:{}}};
    const ent={'climate.bed':{device_id:'b'},'sensor.bed_power_percent':{device_id:'b'},'sensor.bed_ema_temperature':{device_id:'b'},
      'climate.liv':{device_id:'l'},'sensor.liv_power_percent':{device_id:'l'},'sensor.liv_ema_temperature':{device_id:'l'}};
    const hs={states:st,entities:ent,language:'cs',locale:{language:'cs'},user:{name:'x',is_admin:true},themes:{darkMode:true},
      callService(d,s,data){calls2.push([d,s,data]);return Promise.resolve();},
      callWS(m){calls2.push(['ws',m.type,m]);
        if(m.type==='history/history_during_period')return Promise.resolve({'sensor.bed_power_percent':[{s:'100',lu:n-4*86400}],'sensor.liv_power_percent':[{s:'47',lu:n-4*86400}],
          'sensor.bed_ema_temperature':[{s:'21.6',lu:n-4*86400}],'sensor.liv_ema_temperature':[{s:'23.1',lu:n-4*86400}],'select.central_mode':[{s:'Heat only',lu:n-4*86400}]});
        if(m.type==='call_service')return Promise.resolve({response:{'calendar.j':{events:[{start:new w.Date((n-10*86400)*1000).toISOString(),summary:'Kotel',description:'roc-heating:{"v":1,"type":"heater","flow":35}'}]}}});
        return Promise.resolve({});}};
    const SCFG={type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed',name:'Ložnice'},{climate:'climate.liv',name:'Obývák'}],strategy:{flow:'input_number.flow',journal:'calendar.j',blocked:'select.central_mode'}}};
    const e3=w.document.createElement('room-overlay-card');e3.setConfig(JSON.parse(JSON.stringify(SCFG)));e3.hass=hs;w.document.body.appendChild(e3);await sleep(30);
    e3._execAct({action:'heating',view:'strategy'});await sleep(40);
    const AD=()=>e3.shadowRoot.querySelector('.roc-hm');
    t('view: strategy opens the administration on the Strategy tab',!!AD()&&AD().querySelector('[data-v="strategy"]').classList.contains('on'));
    t('the tab reads the power-percent and EMA sensors of the same device and the journal calendar',calls2.some(c=>c[1]==='history/history_during_period'&&c[2].entity_ids.indexOf('sensor.bed_power_percent')>=0&&c[2].entity_ids.indexOf('select.central_mode')>=0)
      &&calls2.some(c=>c[1]==='call_service'&&c[2].domain==='calendar'&&c[2].service==='get_events'&&c[2].return_response===true));
    const V=AD().querySelector('.st-v');
    t('the verdict: raise, with the bedroom as the bottleneck and the flow 35 °C',!!V&&V.classList.contains('raise')&&/Zvyš ji o 2,0 °C — z 35 na 37 °C/.test(V.textContent)&&/35 °C/.test(AD().querySelector('.st-fl b').textContent)
      &&AD().querySelectorAll('.st-r').length===2&&/úzké hrdlo/.test(AD().querySelector('.st-r').textContent));
    AD().querySelector('[data-hm="st-edit"]').click();await sleep(5);
    const inp=AD().querySelector('[data-st-in]');
    t('"I changed the heater" asks for the new flow temperature',!!inp&&inp.value==='35');
    inp.value='37';inp.dispatchEvent(new w.Event('input',{bubbles:true}));calls2.length=0;
    AD().querySelector('[data-hm="st-save"]').click();await sleep(10);
    const sv=calls2.find(c=>c[0]==='input_number'),ce=calls2.find(c=>c[0]==='calendar');
    t('…saving sets the helper and writes one journal event',!!sv&&sv[1]==='set_value'&&sv[2].value===37&&sv[2].entity_id==='input_number.flow'
      &&!!ce&&ce[1]==='create_event'&&ce[2].entity_id==='calendar.j'&&ce[2].summary==='Kotel · výstup 37 °C'&&ce[2].description==='roc-heating:{"v":1,"type":"heater","flow":37}');
    const e4=w.document.createElement('room-overlay-card');e4.setConfig({type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed'}]}});e4.hass=hs;w.document.body.appendChild(e4);await sleep(20);
    e4._execAct({action:'heating',view:'strategy'});await sleep(10);
    t('without heating.strategy the tab says where to set it up',/Použít strategii topení/.test(e4.shadowRoot.querySelector('.roc-hm .hm-bd').textContent));    // 8.0.0-beta.7: room changes into the journal by an automation the card makes
    const api=[];hs.callApi=(m,p,b)=>{api.push([m,p,b]);return Promise.resolve(m==='GET'?{description:'Made by the card. roc:old'}:{});};
    e3._execAct({action:'heating',view:'strategy'});await sleep(40);
    const au=()=>AD().querySelector('.st-au');
    t('room changes: not set up yet — a button sets it up',!!au()&&/Zatím není nastaveno/.test(au().textContent)&&!!au().querySelector('[data-hm="st-auto"]'));
    au().querySelector('[data-hm="st-auto"]').click();await sleep(10);
    const po=api.find(a=>a[0]==='POST');
    t('…it saves the automation by the config API: the rooms\' requested_state → a calendar event in the journal',!!po&&po[1]==='config/automation/config/roc_heating_journal_rooms'
      &&po[2].triggers[0].attribute==='requested_state'&&po[2].triggers[0].entity_id.join()==='climate.bed,climate.liv'&&po[2].actions[2].action==='calendar.create_event'
      &&po[2].actions[2].target.entity_id==='calendar.j'&&po[2].actions[2].data.description.indexOf('roc-heating:')===0&&/ roc:\w+$/.test(po[2].description)
      &&po[2].variables.names['climate.liv']==='Obývák'&&po[2].variables.dec===','&&po[2].mode==='queued'&&/Zapnuto/.test(au().textContent));
    st['automation.rc_rooms']={state:'on',attributes:{id:'roc_heating_journal_rooms'}};api.length=0;
    e3._execAct({action:'heating',view:'strategy'});await sleep(40);
    t('…an automation with another signature (rooms changed) is out of date — "Aktualizovat"',api.some(a=>a[0]==='GET')&&/zastaralá/.test(au().textContent)&&/Aktualizovat/.test(au().textContent));
    const SC=pure('rocStCfg')(hs,SCFG),want=pure('rocStAutoCfg')(SC,'cs').description;hs.callApi=(m)=>Promise.resolve(m==='GET'?{description:want}:{});
    e3._execAct({action:'heating',view:'strategy'});await sleep(40);
    t('…the same signature: on, no button',/Zapnuto/.test(au().textContent)&&!au().querySelector('[data-hm="st-auto"]'));
    const SCx=Object.assign({},SC,{rooms:SC.rooms.slice(0,1)});
    t('…the signature follows the rooms',pure('rocStAutoCfg')(SCx,'cs').description!==want);
    t('the journal line of a room change',pure('rocStSummary')('cs',SC,{type:'room',room:'climate.bed',from:22.5,to:23,by:'system'})==='Ložnice: 22,5 → 23,0 °C (automatizace)'
      &&pure('rocStSummary')('cs',SC,{type:'room',room:'climate.liv',on:false,by:'user'})==='Obývák: vypnuto');
    const chk=x=>pure('rocAdCheck')(Object.assign({},hs,{states:x}),SCFG,'cs').checks.map(c=>c.lvl+':'+c.title);
    const noA=Object.assign({},st);delete noA['automation.rc_rooms'];
    t('settings check: journal without the automation is a note; with it on, nothing',chk(noA).includes('info:Změny místností se nezapisují do deníku')&&!chk(st).some(x=>/Změny místností|zápisu změn/.test(x)));
  }
  // ---- 8.0.0-beta.3: the journal — manifold, notes, changes made outside the card, the Journal tab, the house panel
  {
    const EX=pure('rocStExternal'),SM=pure('rocStSummary'),D=86400000,t0=Date.UTC(2026,10,20);
    const ex=EX([{type:'heater',rows:[[t0,35],[t0+D,35],[t0+2*D,37]]},{type:'manifold',room:'climate.bed',rows:[[t0,1.5],[t0+D,1.8]]}],[{type:'manifold',room:'climate.bed',flow_lmin:1.8,t:t0+D+120000}]);
    t('journal: a helper changed outside the card is found (37 °C); one already written (± 10 min) is not',ex.length===1&&ex[0].type==='heater'&&ex[0].flow===37&&ex[0].auto===true&&ex[0].t===t0+2*D);
    t('journal: unknown → a value is no change; the first row is the state at the start',EX([{type:'heater',rows:[[t0,NaN],[t0+D,35]]}],[]).length===0);
    const Cr={rooms:[{entity:'climate.bed',name:'Ložnice'}]};
    t('journal: the human lines (cs)',SM('cs',Cr,{type:'manifold',room:'climate.bed',flow_lmin:1.8})==='Rozdělovač · Ložnice 1,8 l/min'&&SM('cs',Cr,{type:'note',text:'Koberec v ložnici'})==='Poznámka · Koberec v ložnici'
      &&SM('cs',Cr,{type:'heater',flow:37,auto:true})==='Kotel · výstup 37 °C (změněno mimo kartu)'&&SM('en',Cr,{type:'heater',flow:36.5})==='Heater · flow 36.5 °C');
    const n=Date.now()/1000,cl=[];
    const st={'climate.bed':{state:'heat',attributes:{current_temperature:21.6,temperature:22,friendly_name:'Bed',specific_states:{}}},
      'select.central_mode':{state:'Heat only',attributes:{options:['Auto','Stopped','Heat only']}},
      'input_number.flow':{state:'36.0',attributes:{}},'input_number.fm_bed':{state:'1.6',attributes:{}},'calendar.j':{state:'off',attributes:{}}};
    const hs={states:st,entities:{'climate.bed':{device_id:'b'},'sensor.bed_power_percent':{device_id:'b'}},language:'cs',locale:{language:'cs'},user:{name:'x',is_admin:true},themes:{darkMode:true},
      callService(d,sv,data){cl.push([d,sv,data]);return Promise.resolve();},
      callWS(m){cl.push(['ws',m.type,m]);
        if(m.type==='history/history_during_period')return Promise.resolve({'sensor.bed_power_percent':[{s:'100',lu:n-4*86400}],'select.central_mode':[{s:'Heat only',lu:n-4*86400}],
          'input_number.flow':[{s:'35.0',lu:n-4*86400},{s:'36.0',lu:n-86400}]});
        if(m.type==='call_service')return Promise.resolve({response:{'calendar.j':{events:[{start:new w.Date((n-10*86400)*1000).toISOString(),summary:'Kotel',description:'roc-heating:{"v":1,"type":"heater","flow":35,"baseline":true}'}]}}});
        if(m.type==='logbook/get_events')return Promise.resolve([]);
        return Promise.resolve({});}};
    const CF={type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed',name:'Ložnice'}],
      strategy:{flow:'input_number.flow',journal:'calendar.j',blocked:'select.central_mode',rooms:[{climate:'climate.bed',flowmeter:'input_number.fm_bed'}]}}};
    const e5=w.document.createElement('room-overlay-card');e5.setConfig(JSON.parse(JSON.stringify(CF)));e5.hass=hs;w.document.body.appendChild(e5);await sleep(30);
    e5._execAct({action:'heating',view:'strategy'});await sleep(40);
    const AD=()=>e5.shadowRoot.querySelector('.roc-hm');
    const auto=cl.find(c=>c[0]==='calendar'&&c[1]==='create_event');
    t('journal: the heater changed outside the card (35 → 36 °C yesterday) is written into the journal once, marked',!!auto&&auto[2].description==='roc-heating:{"v":1,"type":"heater","flow":36,"auto":true}'
      &&auto[2].summary==='Kotel · výstup 36 °C (změněno mimo kartu)'&&cl.filter(c=>c[1]==='create_event').length===1);
    t('…and the verdict waits (a change a day ago)',AD().querySelector('.st-v').classList.contains('settle'));
    t('the flow box offers the heater, the manifold and a note',['heater','manifold','note'].every(v=>!!AD().querySelector('[data-hm="st-edit"][data-v="'+v+'"]')));
    AD().querySelector('[data-hm="st-edit"][data-v="manifold"]').click();await sleep(5);
    const sel=AD().querySelector('[data-st-room]'),fin=AD().querySelector('[data-st-in]');
    t('…the manifold form: the loops with what their flowmeter shows',!!sel&&/Ložnice · 1,6 l\/min/.test(sel.textContent)&&fin.value==='1.6');
    fin.value='1.9';fin.dispatchEvent(new w.Event('input',{bubbles:true}));cl.length=0;
    AD().querySelector('[data-hm="st-save"]').click();await sleep(10);
    const fs=cl.find(c=>c[0]==='input_number'),fe=cl.find(c=>c[0]==='calendar');
    t('…saving sets the loop\'s flowmeter helper and writes a manifold entry',!!fs&&fs[2].entity_id==='input_number.fm_bed'&&fs[2].value===1.9
      &&!!fe&&fe[2].description==='roc-heating:{"v":1,"type":"manifold","room":"climate.bed","flow_lmin":1.9}'&&fe[2].summary==='Rozdělovač · Ložnice 1,9 l/min');
    await sleep(900);
    AD().querySelector('[data-hm="st-edit"][data-v="note"]').click();await sleep(5);
    const ni=AD().querySelector('[data-st-note]');ni.value='Koberec v ložnici';ni.dispatchEvent(new w.Event('input',{bubbles:true}));cl.length=0;
    ni.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await sleep(10);
    const ne=cl.find(c=>c[0]==='calendar');
    t('…a note (Enter) writes a note entry, no helper',!!ne&&ne[2].description==='roc-heating:{"v":1,"type":"note","text":"Koberec v ložnici"}'&&!cl.some(c=>c[0]==='input_number'));
    // the Journal tab: the log with the strategy's changes
    AD().querySelector('[data-hm="tab"][data-v="log"]').click();await sleep(30);
    t('the Event log is the Journal (Deník) and reads the journal calendar too',AD().querySelector('[data-hm="tab"][data-v="log"]').textContent==='Deník'
      &&cl.some(c=>c[1]==='logbook/get_events')&&cl.some(c=>c[1]==='call_service'&&c[2].service==='get_events'));
    t('…the journal entries are in the list with a Changes filter',!!AD().querySelector('[data-hm="filter"][data-v="change"]')&&/Kotel/.test(AD().querySelector('.hl-ev').textContent));
    e5._execAct({action:'heating',view:'house'});await sleep(40);
    const sb=e5.shadowRoot.querySelector('.roc-hp [data-hp-hm]');
    t('the house panel\'s Details button shows the verdict in a few words',!!sb&&sb.getAttribute('data-v')==='strategy'&&!!sb.querySelector('small'));
  }
  // ---- 8.0.0-beta.4: the analysis — the energy signature, the curve points, the frost outlook
  {
    const SG=pure('rocAnSignature'),CV=pure('rocAnCurve'),PD=pure('rocAnPointDue'),OL=pure('rocAnOutlook'),CF0=pure('rocStCfg'),SM=pure('rocStSummary');
    // the author's ten days (19.–28. 11. 2026): the heater's kWh and OpenWeatherMap's daily mean
    const K=[39.0,38.28,44.7,35.34,43.33,46.1,46.43,47.2,47.1,59.22],O=[8.61,9.30,4.10,2.91,1.17,-0.24,-0.48,-0.16,-1.06,-0.89];
    const days=K.map((k,i)=>({day:'2026-11-'+(19+i),kwh:k,out:O[i]}));
    const sg=SG(days),f=sg.pts.filter(p=>p.flag).map(p=>p.day);
    t('signature (real data): saturated — the line would stop the heating far above 25 °C',sg.sat===true&&sg.n===10&&sg.T0>25&&sg.k<0);
    t('signature (real data): 22. 11. (−18 %) and 28. 11. (+25 %) stand out, the rest within 15 %',f.join()==='2026-11-22,2026-11-28'
      &&Math.round(sg.pts[3].dev*100)===-18&&Math.round(sg.pts[9].dev*100)===25);
    const pre=[{day:'2026-10-01',kwh:0.16,out:16.5},{day:'2026-10-02',kwh:2.8,out:13.7}].concat(days),sp=SG(pre);
    t('signature: days with the heating off (before the season) are drawn, not fitted, not asked about',sp.off===2&&sp.n===10&&!sp.pts[0].flag&&sp.pts[0].off&&Math.abs(sp.k-sg.k)<1e-9);
    const sk=SG(days.map((d,i)=>i===4?Object.assign({},d,{kwh:5*d.kwh}):d));
    t('signature: one wild day does not tilt the line (median of slopes)',Math.abs(sk.k-sg.k)<0.5&&sk.pts[4].flag);
    const sg2=SG(days,new w.Set(['2026-11-28']));
    t('signature: a day left out is not fitted and not flagged again',sg2.n===9&&sg2.pts[9].excl===true&&sg2.pts[9].flag===false);
    const lin=SG([-5,0,5,10].map((o,i)=>({day:'d'+i,out:o,kwh:2*(15-o)})));
    t('signature: an ordinary flat — 2 kWh per degree, heating stops at 15 °C, not saturated',Math.abs(lin.k+2)<1e-9&&Math.abs(lin.T0-15)<1e-9&&lin.sat===false);
    const D=86400000,t0=Date.UTC(2026,10,1);
    const pts=[{type:'point',out:5,flow:33,t:t0},{type:'point',out:0,flow:35,t:t0+D},{type:'point',out:-5,flow:37.5,t:t0+2*D}];
    const cv=CV(pts);
    t('curve: 3 points spanning 10 °C → the flow for any outdoor temperature',cv.ok&&cv.n===3&&Math.abs(cv.k+0.45)<1e-9&&Math.round(cv.at(-7.5)*2)/2===38.5);
    t('curve: points closer than 4 °C are not a curve yet',CV([0,1,2].map((o,i)=>({type:'point',out:o,flow:35-i,t:t0+i}))).ok===false);
    const cvo=CV(pts.concat([{type:'manifold',room:'x',flow_lmin:1.5,t:t0+3*D}]));
    t('curve: points from before a manifold change are old and not used',cvo.pts.every(p=>p.old)&&cvo.n===0&&cvo.ok===false);
    const C=CF0({states:{}},{heating:{strategy:{journal:'calendar.j',flow:'input_number.f'}}});
    const R=(o)=>Object.assign({kind:'hold',bott:'a',rooms:[{entity:'a',duty:0.75}],out:{mean:1.23}},o||{});
    t('curve point: due when a setting holds with the bottleneck at 60–90 %',JSON.stringify(PD(R(),C,[{type:'heater',flow:35,t:t0}],35))==='{"out":1.2,"flow":35}');
    t('curve point: not for another verdict, nor outside the ideal range',PD(R({kind:'lower'}),C,[],35)===null&&PD(R({rooms:[{entity:'a',duty:0.5}]}),C,[],35)===null);
    t('curve point: one per setting and per 2 °C; a new setting may add another',PD(R(),C,[{type:'heater',flow:35,t:t0},{type:'point',out:2,flow:35,t:t0+D}],35)===null
      &&!!PD(R(),C,[{type:'point',out:2,flow:35,t:t0},{type:'heater',flow:36,t:t0+D}],36));
    const now=new w.Date(2026,10,29,12).getTime(),day=i=>new w.Date(2026,10,30+i).getTime();
    const fc=[{t:day(0),low:-3.2},{t:day(1),low:-7.4},{t:day(2),low:-7.5},{t:day(3),low:-3.2}];
    const o1=OL('cs',fc,C,R({kind:'raise',out:{mean:0.5}}),CV([]),now);
    t('outlook (real forecast): a frost 8 °C colder than now → raise before then (no curve yet)',o1.cls==='cold'&&/až -7,5 °C — o 8 °C chladněji/.test(o1.text)&&o1.act==='Úzké hrdlo už teď nemá rezervu — kotel zvyš ještě předtím.');
    const o2=OL('cs',fc,C,R({out:{mean:0.5}}),cv,now);
    t('outlook: with a curve, the flow to set the evening before',o2.act==='Večer předtím nastav kotel asi na 38,5 °C.');
    const o3=OL('en',[{t:day(0),low:-0.5}],C,R({out:{mean:0.5}}),CV([]),now);
    t('outlook: no frost ahead',o3.cls==='calm'&&o3.text==='No frost ahead: the coldest of the next days is -0.5 °C.'&&OL('en',[],C,R(),cv,now)===null);
    const o4=OL('cs',[{t:day(0),low:4},{t:day(1),low:5}],C,R({out:{mean:3},flow:{v:38}}),cv,now);
    t('outlook (8.0.0-beta.5): after the cold the curve says less is enough again',o4.cls==='calm back'&&o4.act==='Zima polevila: podle tvé křivky teď stačí asi 33,5 °C (kotel je na 38 °C).');
    t('journal: the analysis\'s lines (cs)',SM('cs',C,{type:'point',out:-2.5,flow:37})==='Bod křivky · -2,5 °C → 37 °C'&&/^Vynecháno z podpisu · /.test(SM('cs',C,{type:'exclude',day:'2026-11-28'}))
      &&/^Poznámka · .*: Návštěva$/.test(SM('cs',C,{type:'note',day:'2026-11-28',text:'Návštěva'})));
    // the tabs, end to end
    const n=Date.now()/1000,cl=[];
    const mid=new w.Date();mid.setHours(0,0,0,0);
    const E=K.map((k,i)=>({start:mid.getTime()-(10-i)*D,change:k})).concat([{start:mid.getTime(),change:22.7}]),M=O.map((o,i)=>({start:mid.getTime()-(10-i)*D,mean:o}));
    const mk=(power,cur)=>({states:{'climate.bed':{state:'heat',attributes:{current_temperature:cur,temperature:22,friendly_name:'Bed',specific_states:{}}},
        'select.central_mode':{state:'Heat only',attributes:{}},'input_number.flow':{state:'36.0',attributes:{}},'calendar.j':{state:'off',attributes:{}},
        'sensor.kotel':{state:'12',attributes:{}},'sensor.owm':{state:'0.5',attributes:{}},'weather.home':{state:'cloudy',attributes:{}}},
      entities:{'climate.bed':{device_id:'b'},'sensor.bed_power_percent':{device_id:'b'}},language:'cs',locale:{language:'cs'},user:{name:'x',is_admin:true},themes:{darkMode:true},
      callService(d,sv,data){cl.push([d,sv,data]);return Promise.resolve();},
      callWS(m){cl.push(['ws',m.type,m]);
        if(m.type==='history/history_during_period')return Promise.resolve({'sensor.bed_power_percent':[{s:String(power),lu:n-4*86400}],'select.central_mode':[{s:'Heat only',lu:n-4*86400}],
          'input_number.flow':[{s:'36.0',lu:n-20*86400}],'sensor.owm':[{s:'0.5',lu:n-4*86400}]});
        if(m.type==='recorder/statistics_during_period')return Promise.resolve({'sensor.kotel':E,'sensor.owm':M});
        if(m.type==='call_service'&&m.domain==='weather')return Promise.resolve({response:{'weather.home':{forecast:[1,2,3].map(i=>({datetime:new w.Date(mid.getTime()+i*D).toISOString(),templow:i===2?-7.5:-1,temperature:2}))}}});
        if(m.type==='call_service')return Promise.resolve({response:{'calendar.j':{events:[{start:new w.Date((n-20*86400)*1000).toISOString(),summary:'Kotel',description:'roc-heating:{"v":1,"type":"heater","flow":36,"baseline":true}'}]}}});
        return Promise.resolve({});}});
    const CF={type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed',name:'Ložnice'}],
      strategy:{flow:'input_number.flow',journal:'calendar.j',blocked:'select.central_mode',outdoor:'sensor.owm',energy:'sensor.kotel',forecast:'weather.home'}}};
    const e6=w.document.createElement('room-overlay-card');e6.setConfig(JSON.parse(JSON.stringify(CF)));e6.hass=mk(100,21.4);w.document.body.appendChild(e6);await sleep(30);
    e6._execAct({action:'heating',view:'analysis'});await sleep(40);
    const AD=()=>e6.shadowRoot.querySelector('.roc-hm');
    const sq=cl.find(c=>c[1]==='recorder/statistics_during_period');
    t('Analysis tab (Analýza): daily statistics of the energy and the outdoor temperature',AD().querySelector('[data-hm="tab"][data-v="analysis"]').textContent==='Analýza'
      &&!!sq&&sq[2].period==='day'&&sq[2].statistic_ids.join()==='sensor.kotel,sensor.owm');
    t('…the signature chart with the ten days; the part that does not follow the frost is named, no "at its ceiling" from the slope alone (8.3.0)',AD().querySelectorAll('.an-sig .an-svg circle').length===10&&!AD().querySelector('.an-sig .an-sat')&&/na mrazu nezávisí/.test(AD().querySelector('.an-sig').textContent));
    t('…and above it the consumption card (8.0.0-beta.6): KPIs and two day charts',!!AD().querySelector('.an-use .hl-kpi')&&AD().querySelectorAll('.an-use .an-svg').length===2&&AD().querySelector('.an-use').compareDocumentPosition(AD().querySelector('.an-sig'))===4);
    t('…the two days that stand out ask what changed',AD().querySelectorAll('.an-odd .an-q').length===2&&/čekalo se/.test(AD().querySelector('.an-odd').textContent));
    cl.length=0;
    const day22=w.eval('rocAnDay')(E[3].start),day28=w.eval('rocAnDay')(E[9].start);
    AD().querySelector('[data-hm="an-excl"][data-v="'+day22+'"]').click();await sleep(10);
    const xe=cl.find(c=>c[0]==='calendar');
    t('…"Leave it out" writes an exclude entry for the day',!!xe&&xe[2].description==='roc-heating:{"v":1,"type":"exclude","day":"'+day22+'"}'&&/^Vynecháno z podpisu/.test(xe[2].summary));
    await sleep(900);
    AD().querySelector('[data-hm="an-note"][data-v="'+day28+'"]').click();await sleep(5);
    const ai=AD().querySelector('[data-an-text]');ai.value='Sušení prádla';ai.dispatchEvent(new w.Event('input',{bubbles:true}));cl.length=0;
    AD().querySelector('[data-hm="an-save"]').click();await sleep(10);
    const ne=cl.find(c=>c[0]==='calendar');
    t('…"Add a note" writes a note with the day',!!ne&&ne[2].description==='roc-heating:{"v":1,"type":"note","day":"'+day28+'","text":"Sušení prádla"}');
    await sleep(900);
    AD().querySelector('[data-hm="tab"][data-v="strategy"]').click();await sleep(40);
    const so=AD().querySelector('.st-out');
    t('Strategy tab: the frost outlook (-7.5 °C, 8 °C colder) and what to do',!!so&&so.classList.contains('cold')&&/-7,5 °C/.test(so.textContent)&&/zvyš ještě předtím/.test(so.textContent));
    t('…no curve point for a raise verdict',!cl.some(c=>c[0]==='calendar'&&/"type":"point"/.test(c[2].description)));
    e6.hass=mk(75,21.9);cl.length=0;w.eval('rocStLoad')(e6);await sleep(40);
    const pe=cl.find(c=>c[0]==='calendar'&&/"type":"point"/.test(c[2].description));
    t('…a setting that holds every room with the bottleneck at 75 % writes a curve point once',!!pe&&pe[2].description==='roc-heating:{"v":1,"type":"point","out":0.5,"flow":36,"auto":true}'
      &&pe[2].summary==='Bod křivky · 0,5 °C → 36 °C'&&cl.filter(c=>c[0]==='calendar').length===1);
  }
  // ---- 8.0.0-beta.5: experiments
  {
    const LS=pure('rocExList'),CU=pure('rocExCut'),VE=pure('rocExVerdict'),TX=pure('rocExText'),CF0=pure('rocStCfg'),SM=pure('rocStSummary'),D=86400000,t0=new w.Date(2026,11,1,1).getTime();
    const C=CF0({states:{'climate.bed':{state:'heat',attributes:{friendly_name:'Bed'}},'climate.liv':{state:'heat',attributes:{friendly_name:'Living'}},'climate.kit':{state:'heat',attributes:{friendly_name:'Kitchen'}}}},
      {heating:{rooms:[{climate:'climate.bed',name:'Ložnice'},{climate:'climate.liv',name:'Obývák'},{climate:'climate.kit',name:'Kuchyň'}],strategy:{journal:'calendar.j',flow:'input_number.f',rooms:[{climate:'climate.kit',role:'passive'}]}}});
    const before={rooms:{'climate.bed':[1,0.4],'climate.liv':[0.47,-0.1],'climate.kit':[0,0.2]},h:19.6,o:0.5};
    const J=[{type:'experiment',state:'start',id:'x1',change:'Kuchyň na 21 °C',room:'climate.kit',days:5,before:before,t:t0},
      {type:'experiment',state:'done',id:'x1',after:{rooms:{}},cut:t0+5*D,t:t0+5*D},{type:'experiment',state:'keep',id:'x1',t:t0+6*D},
      {type:'experiment',state:'start',id:'x2',change:'Obývák vypnout',days:3,before:before,t:t0+7*D}];
    const L=LS(J);
    t('experiments: the journal → one experiment per id with its result and decision',L.length===2&&!!L[0].done&&L[0].decision.state==='keep'&&L[1].days===3&&!L[1].done&&!L[1].decision);
    t('experiments: the open one is the last undecided',pure('rocExOpen')(L).id==='x2'&&pure('rocExActive')(L,t0+8*D,J).id==='x2'&&pure('rocExActive')(L,t0+11*D,J)===null);
    const cu=CU(L[1],J.concat([{type:'heater',flow:37,t:t0+8.5*D},{type:'heater',flow:35,baseline:true,t:t0+7.5*D}]),t0+9*D);
    t('experiments: a heater change cuts it short (the baseline does not)',cu.over&&cu.end===t0+8.5*D&&cu.by.flow===37);
    const ex={t:t0,days:5,before:before,room:'climate.kit'};
    const v1=VE(ex,{rooms:{'climate.bed':[0.75,0.1],'climate.liv':[0.5,0],'climate.kit':[0.3,-0.4]}},t0+5*D,C,null);
    const x1=TX('cs',v1,C);
    t('experiments: the bottleneck heats less and now holds its target → it helped',v1.kind==='better'&&v1.bott.entity==='climate.bed'&&x1.title==='Pomohlo to'
      &&x1.lines[0]==='Ložnice, úzké hrdlo, topila 100 % → 75 % povoleného času.'&&x1.lines[1]==='Teď drží cíl: Ložnice.'&&x1.advice==='Ponech to.');
    const v2=VE(ex,{rooms:{'climate.bed':[0.98,0.45],'climate.liv':[0.6,0.5]}},t0+5*D,C,null);
    t('experiments: another room stops holding its target → worse',v2.kind==='worse'&&v2.lost[0].name==='Obývák'&&TX('en',v2,C).title==='It made things worse');
    const v3=VE(ex,{rooms:{'climate.bed':[0.98,0.42],'climate.liv':[0.45,-0.1]}},t0+5*D,C,null);
    t('experiments: within 5 points and the same rooms holding → no clear effect',v3.kind==='same'&&TX('cs',v3,C).title==='Bez jasného účinku');
    const day=i=>{const d=new w.Date(t0+i*D);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
    const sig={k:-1,b:40,pts:[-5,-4,-3,-2,-1,0,1,2,3,4].map(i=>({day:day(i),out:0,kwh:i<0?40:44,exp:40,off:false,excl:false}))};
    const v4=VE(ex,{rooms:{'climate.bed':[0.98,0.42],'climate.liv':[0.45,-0.1]}},t0+5*D,C,sig);
    t('experiments: the heater\'s energy against the signature, the days on each side',Math.abs(v4.energy.pct-0.1)<1e-9&&v4.energy.ka===40&&v4.energy.kb===44
      &&/^Kotel spotřeboval o 10 % víc, než by odpovídalo počasí \(40,0 → 44,0 kWh denně/.test(TX('cs',v4,C).lines.slice(-1)[0]));
    t('journal: the experiments\' lines',SM('cs',C,{type:'experiment',state:'start',change:'Kuchyň na 21 °C',days:5})==='Pokus · Kuchyň na 21 °C (5 dní)'&&SM('en',C,{type:'experiment',state:'keep',change:'Kitchen'})==='Experiment kept · Kitchen');
    // end to end: start, the result once the days are over, keep
    const n=Date.now()/1000,cl=[],evs=[];let pw=100;
    const st={'climate.bed':{state:'heat',attributes:{current_temperature:21.9,temperature:22,friendly_name:'Bed',specific_states:{}}},
      'select.central_mode':{state:'Heat only',attributes:{}},'input_number.flow':{state:'36.0',attributes:{}},'calendar.j':{state:'off',attributes:{}}};
    const hs={states:st,entities:{'climate.bed':{device_id:'b'},'sensor.bed_power_percent':{device_id:'b'}},language:'cs',locale:{language:'cs'},user:{name:'x',is_admin:true},themes:{darkMode:true},
      callService(d,sv,data){cl.push([d,sv,data]);if(d==='calendar'){const o=JSON.parse(data.description.slice('roc-heating:'.length));evs.push({start:data.start_date_time.replace(' ','T'),summary:data.summary,description:data.description});}return Promise.resolve();},
      callWS(m){cl.push(['ws',m.type,m]);
        if(m.type==='history/history_during_period')return Promise.resolve({'sensor.bed_power_percent':[{s:String(pw),lu:n-12*86400}],'select.central_mode':[{s:'Heat only',lu:n-12*86400}],'input_number.flow':[{s:'36.0',lu:n-20*86400}]});
        if(m.type==='call_service')return Promise.resolve({response:{'calendar.j':{events:evs.slice()}}});
        return Promise.resolve({});}};
    const CF={type:'custom:room-overlay-card',base_image:'/x.png',heating:{rooms:[{climate:'climate.bed',name:'Ložnice'}],strategy:{flow:'input_number.flow',journal:'calendar.j',blocked:'select.central_mode'}}};
    const e7=w.document.createElement('room-overlay-card');e7.setConfig(JSON.parse(JSON.stringify(CF)));e7.hass=hs;w.document.body.appendChild(e7);await sleep(30);
    e7._execAct({action:'heating',view:'analysis'});await sleep(40);
    const AD=()=>e7.shadowRoot.querySelector('.roc-hm');
    t('Analysis › Experiments: explained, with a Start button',/Pokusy/.test(AD().querySelector('.ex-c h4').textContent)&&!!AD().querySelector('[data-hm="ex-new"]'));
    AD().querySelector('[data-hm="ex-new"]').click();await sleep(5);
    const ci=AD().querySelector('[data-ex-change]');ci.value='Kuchyň na 21 °C';ci.dispatchEvent(new w.Event('input',{bubbles:true}));
    const di=AD().querySelector('[data-ex-days]');di.value='5';di.dispatchEvent(new w.Event('input',{bubbles:true}));
    cl.length=0;AD().querySelector('[data-hm="ex-go"]').click();await sleep(30);
    const hq=cl.find(c=>c[1]==='history/history_during_period'),se=cl.find(c=>c[0]==='calendar');
    const sd=se&&JSON.parse(se[2].description.slice('roc-heating:'.length));
    t('…starting reads the 5 days before and writes the start with their snapshot, spanning the 5 days',!!hq&&Math.abs(Date.parse(hq[2].end_time)-Date.parse(hq[2].start_time)-5*D)<1000
      &&!!sd&&sd.type==='experiment'&&sd.state==='start'&&sd.days===5&&sd.change==='Kuchyň na 21 °C'&&Math.abs(sd.before.rooms['climate.bed'][0]-1)<1e-9&&se[2].summary==='Pokus · Kuchyň na 21 °C (5 dní)'
      &&Date.parse(se[2].end_date_time.replace(' ','T'))-Date.parse(se[2].start_date_time.replace(' ','T'))===5*D);
    await sleep(900);
    t('…then it is running: day 1 of 5, the comparison after the first day',/Běží: Kuchyň na 21 °C/.test(AD().querySelector('.ex-c').textContent)&&/Den 1 z 5/.test(AD().querySelector('.ex-c').textContent)&&!!AD().querySelector('[data-hm="ex-stop"]'));
    AD().querySelector('[data-hm="tab"][data-v="strategy"]').click();await sleep(40);
    t('…the Strategy tab says an experiment runs, and no curve point is saved',/Běží pokus: Kuchyň na 21 °C · den 1 z 5/.test(AD().querySelector('.ex-b').textContent)&&!cl.some(c=>c[0]==='calendar'&&/"point"/.test(c[2].description)));
    // the same experiment, begun 6 days ago: over → the card writes its result
    const old=JSON.parse(evs[0].description.slice('roc-heating:'.length));
    const t6=Date.now()-6*D;pw=75;
    evs.length=0;evs.push({start:new w.Date(t6).toISOString(),summary:'Pokus',description:'roc-heating:'+JSON.stringify(Object.assign(old,{id:'x'+t6}))});
    cl.length=0;AD().querySelector('[data-hm="tab"][data-v="analysis"]').click();await sleep(5);w.eval('rocAnLoad')(e7);await sleep(60);
    const de=cl.find(c=>c[0]==='calendar'&&/"state":"done"/.test(c[2].description)),dd=de&&JSON.parse(de[2].description.slice('roc-heating:'.length));
    t('…once its days are over the card writes the result (the after snapshot) once',!!dd&&dd.id==='x'+t6&&!!dd.after&&Math.abs(dd.after.rooms['climate.bed'][0]-0.75)<1e-9&&cl.filter(c=>c[0]==='calendar').length===1);
    await sleep(20);w.eval('rocAnLoad')(e7);await sleep(60);
    const ec=AD().querySelector('.ex-c');
    t('…the verdict: Ložnice 100 % → 75 %, it helped, Keep / Revert',/Skončil: Kuchyň na 21 °C/.test(ec.textContent)&&/Pomohlo to/.test(ec.textContent)&&/100 % → 75 %/.test(ec.textContent)
      &&!!ec.querySelector('[data-hm="ex-keep"]')&&!!ec.querySelector('[data-hm="ex-revert"]')&&!!ec.querySelector('table.ex-t'));
    cl.length=0;ec.querySelector('[data-hm="ex-keep"]').click();await sleep(10);
    const ke=cl.find(c=>c[0]==='calendar');
    t('…Keep writes the decision',!!ke&&JSON.parse(ke[2].description.slice('roc-heating:'.length)).state==='keep'&&ke[2].summary==='Pokus ponechán · Kuchyň na 21 °C');
    await sleep(900);
    t('…and it moves to the past experiments',/Předchozí pokusy/.test(AD().querySelector('.ex-c').textContent)&&/ponecháno · Pomohlo to/.test(AD().querySelector('.ex-c').textContent)&&!!AD().querySelector('[data-hm="ex-new"]'));
  }
  // ---- 8.4.0: the house panel's last 24 hours
  {
    const MD=pure('rocHdModel'),HD=pure('rocHdHead'),SV=pure('rocHdSvg'),H=3600000,now=Date.parse('2026-12-24T03:00:00Z'),at=h=>now-h*H;
    const inp=(o)=>Object.assign({now:now,from:at(24),cfg:{blocked:{entity:'select.m',state:'Stopped'}},blocked:[[at(30),'Heat only'],[at(20),'Stopped'],[at(19),'Heat only']],
      boiler:[[at(30),'on'],[at(20),'off'],[at(19),'on']],relay:[[at(30),'on'],[at(20),'off'],[at(19),'on'],[at(5),'off'],[at(1),'on']],outages:[[at(5),at(1)]],
      rooms:[{entity:'climate.a',name:'Ložnice',role:'evaluated',ema:[[at(26),22.3],[at(5.5),22.3],[at(3),22],[at(1),21.7],[at(0.5),21.8]],power:[[at(30),100]]},{entity:'climate.k',name:'Kuchyň',role:'passive',ema:[[at(25),21]],power:[]}]},o);
    const m=MD(inp()),hrs=l=>l.reduce((s,p)=>s+(p[1]-p[0])/H,0);
    t('day: pauses, runs without the outage, the outage; the power only over the allowed time',hrs(m.pauses)===1&&hrs(m.faults)===4&&hrs(m.runs)===19&&Math.round(m.rooms[0].share)===100&&isNaN(m.rooms[1].share)&&m.rooms[0].pts[0][0]===at(24));
    const L=(c,g)=>[{entity:'climate.a',name:'Ložnice',role:'evaluated',m:{on:true,cur:c,target:g}},{entity:'climate.k',name:'Kuchyň',role:'passive',m:{on:true,cur:15,target:21}}];
    const o=HD('cs',m,L(22,22.5),false);
    t('sentence: an outage of the last day comes first, with the times and the drop',o.kind==='out'&&o.title==='Kotel 4 h netopil'&&/Ložnice: teplota klesla o 0,6°/.test(o.text));
    const m2=MD(inp({outages:[]}));
    t('…at full power and short of the target / warming up / all hold (a passive room does not count)',HD('cs',m2,L(21.8,22.5),false).title==='Ložnice: teplo nestačí'&&HD('cs',null,L(21.8,22.5),false).title==='Dohřívá se Ložnice'&&HD('cs',m2,L(22.4,22.5),false).kind==='ok'&&/kotel topil 19 h/.test(HD('cs',m2,L(22.4,22.5),false).text));
    t('…paused, off',HD('en',m2,L(20,22),true).title==='The heating is paused'&&HD('en',m2,[{name:'A',m:{on:false}}],false).kind==='off');
    const s=SV('cs',m,816,460);
    t('picture: evaluated rooms only, the pause, the heater\'s strip and the fault; no NaN',(s.match(/<path/g)||[]).length===1&&/Netopí/.test(s)&&/>Kotel</.test(s)&&!/NaN|undefined/.test(s));
    t('…nothing to draw without temperatures',SV('cs',MD(inp({rooms:[]})),816,460)==='');
    const el9=w.document.createElement('room-overlay-card');el9.setConfig(JSON.parse(JSON.stringify(CFG)));el9.hass=mkHass();w.document.body.appendChild(el9);await sleep(20);
    calls.length=0;el9._execAct({action:'heating',view:'house'});await sleep(40);
    const Q=x=>el9.shadowRoot.querySelector('.roc-hp '+x);
    t('panel: reads the day once, says one sentence, a room opens its controller',!!Q('[data-hd]')&&calls.filter(c=>c[0]==='ws'&&c[1]==='history/history_during_period').length>=1&&Q('[data-hp-h]').textContent.length>3&&!!Q('[data-hp="room"]'));
    const n1=calls.filter(c=>c[0]==='ws').length;el9.hass=mkHass();el9.hass=mkHass();await sleep(60);
    t('…state changes do not read it again',calls.filter(c=>c[0]==='ws').length===n1);
    el9.remove();
  }
  // ---- 8.26.0: a tariff that cuts the heater off, SmartPI's own summary, the heater's runs
  {
    const now=Date.now(),iso=ms=>new Date(ms).toISOString(),mn=60000,H=3600000;
    const th=(o,ss,cf)=>({state:'heat',last_changed:iso(now-9*H),attributes:Object.assign({current_temperature:21.7,temperature:22,hvac_action:'heating',power_percent:46,requested_state:{hvac_mode:'heat'},is_safety_configured:true,
      safety_manager:{safety_state:'off',safety_delay_min:120},configuration:Object.assign({cycle_min:20,is_controlled_by_central_mode:true,proportional_function:'smartpi'},cf),
      specific_states:Object.assign({last_temperature_datetime:iso(now-mn),is_calling_for_boiler:true,regulation_diagnostics:'sensor.spi_a'},ss)},o)});
    const spi=(sum,le)=>({state:'stable',attributes:{live:{summary:sum,learning:Object.assign({enabled:true,block_reason:null,stage:'learning'},le),model:{}}}});
    const S=(hdo,o)=>Object.assign({'climate.a':th(),'climate.b':th({},{is_calling_for_boiler:false,regulation_diagnostics:'sensor.spi_b'}),'switch.hdo':{state:hdo,last_changed:iso(now-20*mn),attributes:{}},
      'select.m':{state:'Heat only',attributes:{options:['Auto','Stopped','Heat only']}},'binary_sensor.boil':{state:'on',last_changed:iso(now-3*H),attributes:{central_boiler_manager:{service_activate:{service_domain:'switch',service_name:'turn_on',entity_id:'switch.k'},service_deactivate:{service_domain:'switch',service_name:'turn_off',entity_id:'switch.k'},keep_alive_boiler_delay_sec:60}}},
      'switch.k':{state:'on',last_changed:iso(now-3*H),attributes:{}},'sensor.p1':{state:'0',attributes:{}},
      'sensor.spi_a':spi({step:'learning',step_progress_percent:32,activity:'at setpoint',waiting_for:'setpoint changes'}),'sensor.spi_b':spi({step:'learning',step_progress_percent:14,activity:'approaching setpoint',waiting_for:'steady heating'})},o);
    const CC=(bl)=>({type:'custom:room-overlay-card',base_image:'/x.png',heating:{central_mode:'select.m',boiler:'binary_sensor.boil',tariff:Object.assign({entity:'switch.hdo',high_state:'off'},bl?{blocks_heating:true}:{}),
      rooms:[{climate:'climate.a',name:'A'},{climate:'climate.b',name:'B'}],log:{boiler_phases:['sensor.p1']},strategy:{flow:'input_number.f'}}});
    const hs=(hdo,o)=>({states:S(hdo,o),entities:{},user:{is_admin:true},language:'cs',locale:{language:'cs'}}),HO=(h,c)=>pure('rocHpHouse')(h,c),RM=[{entity:'climate.a'},{entity:'climate.b'}];
    const sum=(hdo,bl,o)=>{const h=hs(hdo,o),c=CC(bl);return pure('rocHeatSum')(h,RM,HO(h,c),null);};
    t('tariff: with blocks_heating the high tariff is a pause, since its change; without it, or in the low one, nothing changes',sum('off',true).pause&&sum('off',true).heat===0&&sum('off',true).badge.t==='II'&&sum('off',true).since===S('off')['switch.hdo'].last_changed
      &&!sum('off',false).pause&&sum('off',false).heat===2&&!sum('on',true).pause&&sum('on',true).heat===2);
    t('…with every thermostat off there is no pause',!sum('off',true,{'climate.a':{state:'off',attributes:{}},'climate.b':{state:'off',attributes:{}}}).pause);
    const h1=hs('off'),m1=pure('rocHpModel')(h1,HO(h1,CC(true)),h1.states['climate.a']);
    t('…the room says it waits; the controller keeps it turned on',pure('rocHcStatus')('cs',m1,22).text==='Čeká na nízký tarif'&&m1.on&&!m1.pause);
    t('…the quick mode too',pure('rocHsText')('cs',h1.states['climate.a'],pure('rocHsCfg')(CC(true),'climate.a'),'',22,now,true).x==='Teď je vysoký tarif, v nízkém pokračuje samo.');
    const G=(hdo,bl,ch)=>{const o=ch?{'switch.hdo':{state:hdo,last_changed:iso(now-ch*mn),attributes:{}}}:{},h=hs(hdo,o),c=CC(bl);return pure('rocHgState')(h,c,HO(h,c),{at:now,idle:60,full:true},now);};
    t('guard: no current in a tariff that cuts the heater off is no fault, nor right after it; an hour later it is',G('off',true)===null&&G('on',true,10)===null&&!!G('on',true,50)&&G('on',true,50).kind==='power'&&!!G('off',false));
    // the log: the tariff alone, the tariff with the central mode (as an automation does it), cooking inside the tariff
    const s0=(now-20*H)/1000,ctx={mode:'select.m',tariff:'switch.hdo',tariffHigh:'off',cooking:['binary_sensor.cook'],overload:[],rooms:{}},LB=pure('rocHlBuild');
    const e=(id,s,at)=>({entity_id:id,state:s,when:s0+at*60});
    const l1=LB([e('select.m','Heat only',0),e('switch.hdo','off',10),e('switch.hdo','unavailable',12),e('switch.hdo','off',13),e('switch.hdo','on',55)],ctx);
    t('log: the tariff alone is a pause of its length',l1.length===1&&l1[0].type==='tariff'&&Math.round(l1[0].min)===45);
    const l2=LB([e('select.m','Heat only',0),e('switch.hdo','off',10),e('select.m','Stopped',10.01),e('switch.hdo','on',55),e('select.m','Heat only',55.01)],ctx);
    t('…with the central mode stopped by it, still one',l2.length===1&&Math.round(l2[0].min)===45);
    const l3=LB([e('select.m','Heat only',0),e('switch.hdo','off',10),e('select.m','Stopped',20),e('select.m','Heat only',30),e('switch.hdo','on',55),e('select.m','Stopped',70),e('select.m','Heat only',80)],ctx);
    t('…cooking inside the tariff does not end it; a later stop is its own event',l3.length===2&&Math.round(l3[1].min)===45&&Math.round(l3[0].min)===10);
    const l4=LB([e('select.m','Heat only',0),e('switch.hdo','off',10),e('select.m','Stopped',50),e('switch.hdo','on',55),e('select.m','Heat only',65)],ctx);
    t('…a stop that outlasts the tariff ends it',l4.length===1&&Math.round(l4[0].min)===55);
    // the strategy and the day: both kinds of a pause in one series
    const cf=pure('rocStCfg')(hs('on'),CC(true)),R=l=>l.map(x=>({s:x[1],lu:x[0]}));
    const bl=pure('rocStBlocked')(cf,{'select.m':R([[0,'Heat only'],[100,'Stopped'],[200,'Heat only']]),'switch.hdo':R([[0,'on'],[150,'off'],[300,'on']])});
    t('strategy: time without heating = the central mode stopped or the tariff',JSON.stringify(bl.map(x=>[x[0]/1000,x[1]]))==='[[0,"Heat only"],[100,"Stopped"],[300,"Heat only"]]');
    t('…without blocks_heating as before; blocked: false still counts the whole day',pure('rocStCfg')(hs('on'),CC(false)).held===null&&pure('rocStCfg')(hs('on'),(()=>{const c=CC(true);c.heating.strategy.blocked=false;return c;})()).blocked===null);
    const D=pure('rocHdRuns'),mk=l=>({heater:true,runs:l.map((x,i)=>[i*H,i*H+x*mn])});
    t('day: how many times the heater ran and how long as a rule',D('cs',mk([9,11,30]))==='Za posledních 24 hodin kotel topil 50 min, počet startů 3, obvykle na 11 min.'&&D('cs',mk([50]))==='Za posledních 24 hodin kotel topil 50 min.'&&D('cs',null)==='');
    const md=pure('rocHdModel')({now:10*H,from:0,cfg:{blocked:{entity:'select.m',state:'Stopped'},held:{entity:'switch.hdo',state:'off'}},blocked:[[0,'Heat only'],[4*H,'Stopped'],[5*H,'Heat only']],boiler:[[0,'on']],relay:[[0,'on']],outages:[],rooms:[]});
    t('day: the heater called through such a tariff has two runs, not one',md.runs.length===2&&md.runs[0][1]===4*H&&md.runs[1][0]===5*H);
    t('…and the panel does not say that it runs',pure('rocHgWord')('cs',{state:'on'},null,0,true).t==='čeká na nízký tarif'&&pure('rocHgWord')('cs',{state:'on'},null,5,false).c==='hot');
    // the settings check
    const ck=pure('rocAdCheck')(hs('off'),CC(true),'cs',now),row=(k)=>{let v=null;ck.cards.forEach(c=>c.rows.forEach(r=>{if(r.k===k&&v===null)v=r;}));return v;},ti=ck.checks.map(c=>c.lvl+':'+c.title);
    t('check: SmartPI in percent and what its learning waits for, a note per reason',row('A').v==='SmartPI · učí se místnost, 32 %'&&ti.includes('info:A: učení SmartPI čeká')&&ti.includes('info:B: učení SmartPI čeká')&&/při jeho změnách/.test(ck.checks.find(c=>c.title==='A: učení SmartPI čeká').text));
    t('check: with blocks_heating the central mode is not said to stop the rooms at the high tariff',!ck.checks.some(c=>/Stopped při VT/.test(c.text))&&ck.checks.some(c=>/čekají na nízký/.test(c.text)));
    t('check: whose valve asks for the heater',row('O teplo žádá').v==='A');
    t('check: VTherm without its failure detection (13+) is no finding and no row',!ti.some(x=>/detekce poruchy/.test(x))&&!ck.cards.some(c=>c.rows.some(r=>/detekce poruchy/.test(r.v))));
    const ck2=pure('rocAdCheck')(hs('off',{'sensor.spi_a':spi({waiting_for:'heating unavailable'},{block_reason:'heating unavailable'})}),CC(true),'en',now);
    t('check: SmartPI told that the heater is cut off goes on learning',ck2.checks.some(c=>c.title==='A: SmartPI knows that the heater is cut off')&&!ck2.checks.some(c=>/learning paused/.test(c.title)));
    const W=pure('rocAdSpiWait'),codes=['outdoor temperature','larger temperature changes','clearer heating response','night or cloudy period','room settling','confirming measurement','larger indoor-outdoor difference','steady setpoint','steady heating','setpoint changes','consistent measurements','hotter water','waiting for water sample','next heating stop'];
    t('check: every reason of SmartPI has a sentence in both languages; an unknown one is shown as it is',codes.every(c=>W('en',c)!==c&&W('cs',c)!==c&&W('cs',c)!==W('en',c))&&W('cs','new one')==='new one');
  }
  console.log(fails?'\n'+fails+' FAILED':'\nall heating controller tests passed');
  process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
