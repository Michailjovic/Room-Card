#!/usr/bin/env node
// The water panel, the settings of a dehumidifier and the shared controls
// (8.11.0, src/core/79-water.js, 79-air.js, 79-controls.js).
// Usage: node tests/water.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{configurable:true,get(){return 600;}});Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{configurable:true,get(){return 160;}});
w.eval(fs.readFileSync(FILE,'utf8'));
const at=(h,m)=>{const d=new Date();d.setHours(h,m||0,0,0);return d.getTime();};
const st=(s,a,c)=>({state:String(s),attributes:a||{},last_changed:new Date(c||Date.now()-6e5).toISOString()});
const W={heater:{entity:'water_heater.b',name:'Bojler',heating:'binary_sensor.h',ready:'sensor.r',energy_today:'sensor.e',errors:'sensor.x',boost:53,rest:40,until:'tariff',image:'/b.webp',image_active:'/b-on.webp',
  info:[{name:'Měsíc',value:'{{ 1 }}'},{name:'Nic',value:'{{ 0 }}'},{name:'Pevné',value:'ano'}],more:{action:'navigate',navigation_path:'/x'}},
  boiler:{name:'Kotel',active:'binary_sensor.k',power:'sensor.p',energy_today:'sensor.ke',energy:'sensor.kt'}};
const WH=(c,g)=>st('GREEN',{current_temperature:c,temperature:g,min_temp:40,max_temp:65,target_temp_step:1});
const base=()=>({'water_heater.b':WH(51,40),'binary_sensor.h':st('off'),'sensor.r':st(new Date(at(9)).toISOString()),'sensor.e':st('0.36',{unit_of_measurement:'kWh'}),'sensor.x':st('0'),
  'binary_sensor.k':st('off'),'sensor.p':st('0.045',{unit_of_measurement:'kW'}),'sensor.ke':st('26.78',{unit_of_measurement:'kWh'}),'sensor.kt':st('100',{unit_of_measurement:'kWh'})});
if(SRC){
  const P=n=>w.eval(n),M=(o,X,tar,lang)=>P('rocWpModel')(lang||'cs',W,Object.assign(base(),o||{}),at(12),tar===undefined?{high:false,until:at(14,40)}:tar,X);
  let m=M(null,{rooms:{title:'Topení odpočívá',text:'Všude je dost teplo',active:false}});
  t('at rest: one sentence for both, the tariff under it',m.head==='Voda 51°, kotel stojí'&&m.sub==='Levný proud do 14:40.',[m.head,m.sub]);
  t('the heater keeps warm and says what it used',m.heater.status==='Drží teplo'&&m.heater.msg==='Dnes spotřeboval 0,36 kWh.',m.heater);
  t('…a time from the past is not said',!/9:00/.test(m.heater.msg+m.heater.line));
  t('the boiler: energy today, and what the rooms say',m.boiler.energy==='26,8'&&m.boiler.msg==='Všude je dost teplo.',m.boiler);
  m=M({'binary_sensor.h':st('on'),'water_heater.b':WH(47,53),'sensor.r':st(new Date(at(14,20)).toISOString()),'binary_sensor.k':st('on'),'sensor.p':st('6.42',{unit_of_measurement:'kW'})},{rooms:{title:'Topí Obývák',text:'22,8°, cíl 23°',active:true}});
  t('both work: the target, the time and the power',m.head==='Voda 47°, ohřívá se, kotel topí'&&/^Ohřívá na 53°, hotovo ve 14:20\./.test(m.heater.msg)&&m.boiler.msg==='Odebírá 6,4 kW. Topí Obývák, 22,8°, cíl 23°.',[m.head,m.heater.msg,m.boiler.msg]);
  t('a power as a person reads it',P('rocWpPow')('cs',st('0.045',{unit_of_measurement:'kW'}))==='45 W'&&P('rocWpPow')('cs',st('2350',{unit_of_measurement:'W'}))==='2,4 kW'||P('rocWpPow')('cs',st('2350',{unit_of_measurement:'W'}))==='2,4 kW');
  m=M({'sensor.x':st('2')});t('errors come first',m.heater.cls==='bad'&&/^Hlásí chyby: 2\./.test(m.heater.msg),m.heater.msg);
  m=M({'water_heater.b':st('unavailable'),'binary_sensor.k':st('unavailable')});t('no answer: nothing is made up',m.heater.na&&m.boiler.na&&m.head==='Voda'&&!isFinite(m.heater.cur),m.head);
  m=M(null,{fault:{kind:'relay'}});t('a fault of the boiler is in the title',/kotel má poruchu/.test(m.head)&&m.boiler.status==='Porucha',m.head);
  t('no tariff, another language',/^Water 51°/.test(M(null,null,null,'de').head)&&M(null,null,null,'de').sub==='');
  t('only a heater, or only a boiler',!P('rocWpModel')('cs',{heater:W.heater},base(),at(12),null).boiler&&P('rocWpModel')('cs',{boiler:W.boiler},base(),at(12),null).head==='Kotel stojí');
  const now=at(12),day=864e5,L=P('rocWpLine')('cs',[[now-day-1,50],[now-36e5*6,46],[now-36e5,52]],[[now-36e5*6,now-36e5*2]],now-day,now,600,160);
  t('the line: a round scale, the heating behind it, no invented number',/>45°</.test(L.h)&&/>55°</.test(L.h)&&(L.h.match(/<rect/g)||[]).length===1&&!/NaN/.test(L.h),L.h.slice(0,300));
  const B=P('rocWpBars')('cs',Array.from({length:24},(_,i)=>[now-day+i*36e5,i===5?0:i*.18]),now-day,now,600,160);
  t('the bars: one an hour, from zero',(B.h.match(/<path/g)||[]).length===24&&/>0</.test(B.h)&&!/NaN/.test(B.h));
  t('nothing to draw is no picture',P('rocWpLine')('cs',[],[],now-day,now,600,160)===null&&P('rocWpBars')('cs',[],now-day,now,600,160)===null);
  const C=(e,o,run)=>P('rocCtHtml')({entity:e,name:'N'},{lang:'cs',hass:{states:{[e]:o}},pend:{},now:Date.now(),run:run});
  t('controls: a fan by its steps, not while the device is off',/Slabě[^]*Silně/.test(C('fan.a',st('on',{percentage:100,percentage_step:50}),true))&&/data-cv="2" aria-pressed="true"/.test(C('fan.a',st('on',{percentage:100,percentage_step:50}),true))&&/disabled/.test(C('fan.a',st('off',{percentage:50,percentage_step:50}),false)));
  t('…a select as buttons, a long one as a list',/data-ct="select"[^]*Slabě/.test(C('select.a',st('low',{options:['low','high']})))&&/<select/.test(C('select.a',st('1h',{options:Array.from({length:12},(_,i)=>i+'h')}))));
  t('…a number, a switch, a lock, a sensor, an entity that is gone',/ct-step/.test(C('number.a',st('30.0',{min:30,max:90,step:5})))&&/aria-checked="true"/.test(C('switch.a',st('on')))&&/aria-checked="true"/.test(C('lock.a',st('locked')))&&/<em>/.test(C('sensor.a',st('5')))&&/nedostupné/.test(C('switch.a',st('unavailable'))));
  const A=(mode,s)=>P('rocApModel')('cs',{rooms:[{entity:'humidifier.a',name:'Obývák'}]},{'humidifier.a':st(s,{current_humidity:55,mode:mode})},at(12),null);
  t('a program that does not dry is said, and does not count as drying',/„Čistit vzduch“ nesuší/.test(A('purify','on').rooms[0].msg)&&A('purify','on').rooms[0].status==='Čistí vzduch'&&A('purify','on').running.length===0&&/ale nesuší/.test(A('purify','off').rooms[0].msg)&&!A('continuous','on').rooms[0].warn,A('purify','on').rooms[0]);
}
const flush=n=>new Promise(r=>setTimeout(r,n||40));
(async()=>{
  const S=Object.assign(base(),{'humidifier.a':st('off',{available_modes:['normal','continuous','purify'],mode:'purify',humidity:55,min_humidity:30,max_humidity:80,target_humidity_step:5,current_humidity:58}),'timer.a':st('idle'),'fan.a':st('off',{percentage:50,percentage_step:50}),'switch.s':st('off'),'climate.r':st('heat',{current_temperature:22,temperature:22,hvac_action:'idle'})}),calls=[],ws=[];let gone=0;
  const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},states:Object.assign({},S),callService(d,s,x){calls.push([d+'.'+s,x]);return Promise.resolve();},
    callWS(m){ws.push(m);if(m.type==='recorder/statistics_during_period')return Promise.resolve({'sensor.kt':[{start:Date.now()-72e5,change:2.5}]});return Promise.resolve({'water_heater.b':[{s:'GREEN',a:{current_temperature:49},lu:Date.now()/1000-7200}],'binary_sensor.h':[{s:'on',lu:Date.now()/1000-7000},{s:'off',lu:Date.now()/1000-3600}]});},
    connection:{subscribeMessage(cb,m){if(m.type==='render_template')setTimeout(()=>cb({result:/1/.test(m.template)?'25,8 kWh':''}),1);return Promise.resolve(()=>{gone++;});}}});
  const c=w.document.createElement('room-overlay-card');
  c.setConfig({type:'custom:room-overlay-card',layout:{height:'fill'},heating:{rooms:[{climate:'climate.r',name:'R'}]},sections:[{id:'water',title:'Voda',water:W},{id:'air',title:'Vzduch',air:{rooms:[{entity:'humidifier.a',name:'Obývák',timer:'timer.a',dry_mode:'continuous',controls:[{entity:'fan.a',name:'Intenzita'},'switch.s']}]}}],
    rooms:[{id:'ov',overview:{weather:false,dock:{place:'side',items:[{section:'water',image:'/b.webp',image_active:'/b-on.webp'}]}}},{id:'a',name:'A',base_image:'/a.jpg'}]});
  c.hass=H();w.document.body.appendChild(c);await flush();c.hass=H();await flush();
  const sr=c.shadowRoot,q=x=>sr.querySelector(x),upd=async()=>{c.hass=H();await flush();},click=x=>q('.roc-ap '+x).click();
  c._openSection('water');await flush();
  t('the panel opens with both, instead of tiles',!!q('.roc-ws-water')&&!c._sectionOpen&&q('[data-wp-main]').querySelectorAll('section').length===2);
  t('…with the two pictures',!!q('[data-wp-pic="t"] svg path')&&!!q('[data-wp-pic="k"] svg path'),q('[data-wp-pic="t"]')&&q('[data-wp-pic="t"]').textContent);
  t('…read once',ws.filter(m=>m.type==='recorder/statistics_during_period').length===1);const n=ws.length;await upd();await upd();t('…and not again with every state',ws.length===n,ws.length-n);
  S['binary_sensor.h']=st('on');await upd();t('it heats: the other picture, the dock runs',q('[data-wp="ht"] img').getAttribute('src')==='/b-on.webp'&&q('[data-dki="0"]').classList.contains('run'));S['binary_sensor.h']=st('off');await upd();
  click('[data-ap="details"]');t('details: the target and what it used',/40°/.test(q('[data-wp="d2"]').textContent)&&!q('[data-ap="back"]').hidden&&q('[data-wp-main]').hidden);
  t('…rows of his own, an empty one left out',/Měsíc25,8 kWh/.test(q('[data-wp="d3"]').textContent)&&/Pevnéano/.test(q('[data-wp="d3"]').textContent)&&!/Nic/.test(q('[data-wp="d3"]').textContent)&&/Chybyžádné/.test(q('[data-wp="d3"]').textContent),q('[data-wp="d3"]').textContent);
  for(let i=0;i<3;i++)click('[data-ap="temp"]:last-of-type');
  t('three taps on + show at once and are not sent yet',/43°/.test(q('[data-wp="d2"]').textContent)&&calls.length===0,q('[data-wp="d2"]').textContent);
  await flush(1000);t('…then sent as one change',JSON.stringify(calls)===JSON.stringify([['water_heater.set_temperature',{entity_id:'water_heater.b',temperature:43}]]),calls);
  S['water_heater.b']=WH(51,43);await upd();calls.length=0;click('[data-ap="set"][data-v="53"]');t('heat now is sent at once',calls.length===1&&calls[0][1].temperature===53,calls);
  S['water_heater.b']=WH(51,53);await upd();t('…and can be stopped',!!q('[data-ap="set"][data-v="40"]')&&!q('[data-ap="set"][data-v="53"]'));
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));t('Escape goes back first',!!c._ap&&c._ap.view===null&&!q('[data-wp-main]').hidden);
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));await flush();t('…then closes, and the templates end',!c._ap&&!q('.roc-ap')&&gone===2,gone);
  c._openSection('water');await flush();click('[data-ap="heat"]');t('the way to the heating',!!q('[data-hp-h]')&&!c._ap);q('[data-hp="close"]').click();
  // a dehumidifier's settings
  calls.length=0;c._openSection('air');await flush();click('[data-ap="set"][data-v="0"]');
  t('settings: the programs, the chosen one marked',q('[data-ct="hmode"].on')&&q('[data-ct="hmode"].on').textContent==='Čistit vzduch'&&sr.querySelectorAll('[data-ct="hmode"]').length===3);
  click('[data-ct="hmode"][data-cv="continuous"]');t('…a tap chooses one and shows it at once',calls[0]&&calls[0][0]==='humidifier.set_mode'&&calls[0][1].mode==='continuous'&&q('[data-ct="hmode"].on').textContent==='Nepřetržitě',calls);
  calls.length=0;click('[data-ct="toggle"]');t('…a switch',calls[0]&&calls[0][0]==='homeassistant.turn_on'&&q('[data-ct="toggle"]').getAttribute('aria-checked')==='true',calls);
  t('…the speed only while it runs',q('[data-ct="speed"]').disabled);S['humidifier.a']=st('on',S['humidifier.a'].attributes);S['fan.a']=st('on',{percentage:50,percentage_step:50});await upd();
  calls.length=0;click('[data-ct="speed"][data-cv="2"]');t('…then in percent',calls[0]&&calls[0][0]==='fan.set_percentage'&&calls[0][1].percentage===100,calls);
  calls.length=0;click('[data-ct="htgt"]:last-of-type');await flush(800);t('…the target humidity by the step of the device',calls[0]&&calls[0][0]==='humidifier.set_humidity'&&calls[0][1].humidity===60,calls);
  S['humidifier.a']=st('off',S['humidifier.a'].attributes);await upd();click('[data-ap="time"][data-v="0"]');calls.length=0;click('[data-ap="run"][data-h="1"]');await flush();
  t('dry now also chooses the program that dries',calls.map(x=>x[0]).join()==='timer.start,humidifier.turn_on,humidifier.set_mode'&&calls[2][1].mode==='continuous',calls);
  c.remove();t('leaving the page ends it',!c._ap&&!c._apT);
  console.log(bad?bad+' WATER TEST(S) FAILED':'all water tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
