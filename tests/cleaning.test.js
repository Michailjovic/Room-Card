#!/usr/bin/env node
// The cleaning panel: AnyVac's plan and job on a time line, the vacuums and their parts, plain vacuums
// (8.13.0, src/core/79-cleaning.js).
// Usage: node tests/cleaning.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
w.eval(fs.readFileSync(FILE,'utf8'));
const P=n=>w.eval(n),iso=m=>new Date(Date.now()+m*6e4).toISOString(),st=(s,a)=>({state:String(s),attributes:a||{},last_changed:iso(-10),last_updated:iso(-1)});
if(SRC){
  const s=P('rocCvStatus');
  t('what a vacuum does, from its state words',s('segment_cleaning','wet')==='wet'&&s('cleaning','')==='clean'&&s('going_to_wash_the_mop')==='gowash'&&s('washing_the_mop_2')==='wash'&&s('emptying_the_bin')==='empty'&&s('charging_complete')==='full'&&s('charging')==='ch'&&s('returning_home')==='ret'&&s('charging_problem')==='err'&&s('docked')==='idle'&&s('idle')==='stand'&&s('unavailable')==='na'&&s('')==='na');
  const n=new Date();n.setHours(8,0,0,0);const at=(d,h)=>{const x=new Date(n);x.setDate(x.getDate()-d);x.setHours(h,0,0,0);return x.toISOString();},W=(d,h)=>P('rocCvWhen')('cs',at(d,h),n.getTime());
  t('when, by calendar days',W(0,1)==='dnes'&&W(1,23)==='včera'&&W(4,12)==='před 4 dny'&&P('rocCvWhen')('cs',null,n.getTime())==='není známo',[W(0,1),W(1,23),W(4,12)]);
  t('hours in any unit',P('rocCvHours')(st(7200,{unit_of_measurement:'s'}))===2&&P('rocCvHours')(st(90,{unit_of_measurement:'min'}))===1.5&&P('rocCvHours')(st(2,{unit_of_measurement:'d'}))===48);
  const dev={main_brush_time_left:'sensor.b',sensor_time_left:'sensor.s',reset_sensor_consumable:'button.s'},S={'sensor.b':st(150,{unit_of_measurement:'h'}),'sensor.s':st(3600,{unit_of_measurement:'s'})},l=P('rocCvParts')('cs',null,dev,S);
  t('the parts of the device: what is left, and which is due',l.length===2&&l[0].pct===50&&!l[0].low&&l[1].low&&l[1].reset==='button.s'&&l[0].name==='Hlavní kartáč',l);
  t('…or his own',P('rocCvParts')('cs',[{name:'Mop',entity:'sensor.b',life:200}],dev,S)[0].pct===75);
  const h=P('rocCvLines')('cs',[{name:'A',text:'x',items:[{a:0,b:18e5,kind:'dry',p:null},{a:18e5,b:36e5,kind:'wet',p:40}]}],0,36e5,9e5);
  t('the line: pieces by their kind, now, no invented number',(h.match(/<i /g)||[]).length===2&&/left:50%;width:50%/.test(h)&&/40%/.test(h)&&/<b style="left:25%/.test(h)&&!/NaN|undefined/.test(h),h);
}
const flush=n=>new Promise(r=>setTimeout(r,n||40));
const PLAN={dry:{'vacuum.a':['Kitchen']},wet:{'vacuum.b':['Kitchen']},eta_min:75,queues:{'vacuum.a':[{room:'Kitchen',kind:'dry',start_min:0,finish_min:20}],'vacuum.b':[{room:'Kitchen',kind:'wet',start_min:20,finish_min:75}]}};
const mk=async(cfg,S,E,D,areas,confirm)=>{
  const calls=[];let fail=null;const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},entities:E,devices:D,areas:areas||{},states:Object.assign({},S),callService(d,s,x,tg){calls.push([d+'.'+s,x,tg]);if(fail)return Promise.reject(new Error(fail));return Promise.resolve(s==='plan'?{response:{plan:PLAN}}:undefined);},callWS(){return Promise.resolve({});},connection:{subscribeMessage(){return Promise.resolve(()=>{});}}});
  const c=w.document.createElement('room-overlay-card');c.setConfig(cfg);c.hass=H();w.document.body.appendChild(c);await flush();c.hass=H();await flush();c._confirm=()=>Promise.resolve(confirm!==false);
  const sr=c.shadowRoot,q=x=>sr.querySelector(x);return{c,calls,q,S,fail:x=>{fail=x;},upd:async()=>{c.hass=H();await flush();},click:x=>q('.roc-ap '+x).click(),txt:x=>q(x||'.roc-ap').textContent};
};
(async()=>{
  const rooms=[{name:'Kitchen',home_room_id:'m_1',last_dry:iso(-60*24*2),last_wet:iso(-60*24*2)},{name:'Hall',home_room_id:'m_2',last_dry:iso(-1),last_wet:iso(-60*24*9)}];
  const map=(duid,wet,x)=>st(1,Object.assign({duid:duid,schema_version:3,friendly_name:duid+' AnyVac Map',rooms:rooms,selected_rooms:[],in_cleaning:false,battery:80,status_state:'charging',vacuum_error:null,role:wet?'wet':'dry',role_effective:{dry:!wet,wet:!!wet},presets:[{id:'p1',label:'Full'},{id:'p2',label:'Quiet'}],preset_active:'p1',job_progress:null,
    dock_status:wet?{features:{is_collectable:true,is_washable:true,is_dryable:true},running:{dry:true},clean_water_box:'okay',dirty_water_box:'okay'}:{features:{}},last_run:{kind:wet?'wet':'dry',finished_at:iso(-60*24*2),rooms:['Kitchen']}},x||{}));
  const S={'sensor.a_map':map('da'),'sensor.b_map':map('db',true),'vacuum.a':st('docked',{supported_features:30524}),'vacuum.b':st('docked',{supported_features:30524}),'sensor.a_sensor_time_left':st(1,{unit_of_measurement:'h'}),'sensor.b_filter_time_left':st(75,{unit_of_measurement:'h'}),'switch.dnd':st('on')};
  const E={'vacuum.a':{device_id:'A'},'vacuum.b':{device_id:'B'},'sensor.a_sensor_time_left':{device_id:'A'},'button.a_reset_sensor_consumable':{device_id:'A'},'sensor.b_filter_time_left':{device_id:'B'}},D={A:{identifiers:[['roborock','da']]},B:{identifiers:[['roborock','db']]}};
  const fp={rooms:[{room:'k',anyvac_room:'m_1',rect:[0,0,3,3]},{room:'h',anyvac_room:'m_2',rect:[3,0,3,3]}],vacuums:[{entity:'sensor.a_map'},{entity:'sensor.b_map'}],source:{anyvac:'sensor.a_map'},clean_mode:'both',clean_dashboard:'/vac'};
  const base=(f,cl)=>({type:'custom:room-overlay-card',layout:{height:'fill'},sections:[{id:'clean',title:'Úklid',cleaning:cl}],
    rooms:[{id:'ov',overview:{weather:false,status:{rows:['vacuums']},dock:{place:'side',items:[{section:'clean',icon:'mdi:robot-vacuum'}]}}},{id:'k',name:'Kuchyň',base_image:'/a.jpg'},{id:'h',name:'Chodba',base_image:'/a.jpg'},{id:'fp',floorplan:f}]});
  const X=await mk(base(fp,{vacuums:[{id:'a',entity:'sensor.a_map',name:'Suchý',controls:['switch.dnd']},{id:'b',entity:'sensor.b_map',name:'Mokrý'}]}),S,E,D),{c,q,calls,click,txt,upd}=X,set=async(e,a)=>{S[e]=Object.assign({},S[e],{attributes:Object.assign({},S[e].attributes,a)});await upd();};
  c._execAct({action:'cleaning'});await flush();
  t('the action cleaning opens the wide panel',!!q('.roc-ws-clean')&&!c._xp&&/Vysavače stojí/.test(txt('[data-ap-h]')));
  t('…what waits longest',/Chodba, 9 dní/.test(txt('[data-ap-x]')),txt('[data-ap-x]'));
  t('the rooms by the names of the card, one line when both passes are the same day',/KuchyňUklizeno před 2 dny/.test(txt('[data-cv="r"]'))&&/Chodba(Vysáto (dnes|včera))Vytřeno před 9 dny/.test(txt('[data-cv="r"]')),txt('[data-cv="r"]'));
  t('the vacuums: the state, the battery, a part that is due',/SuchýNabíjí seVyčistit senzory\.80/.test(txt('[data-cv="v"]').replace(/\u00a0/g,' ')),txt('[data-cv="v"]'));
  t('…the dock has a dot for it',!q('[data-dki="0"] .dot').hidden);
  click('[data-ap="room"][data-v="Kitchen"]');
  t('a tap on a room goes into AnyVac\'s selection and shows at once',calls[0][0]==='anyvac.select_rooms'&&JSON.stringify(calls[0][1])==='{"rooms":["Kitchen"],"mode":"set"}'&&q('[data-ap="room"].on').getAttribute('data-v')==='Kitchen',calls);
  await flush(400);t('the plan is asked for and drawn',calls.some(x=>x[0]==='anyvac.plan'&&x[1].mode==='both')&&/1 h 15 min/.test(txt('[data-cv="m"]').replace(/\u00a0/g,' '))&&q('[data-cv="m"]').querySelectorAll('.cv-r').length===2&&/SuchýKuchyň/.test(txt('[data-cv="m"]')),txt('[data-cv="m"]'));
  const n=calls.length;await set('sensor.a_map',{battery:81,selected_rooms:['Kitchen']});await flush(400);t('…and not again with every state',calls.filter(x=>x[0]==='anyvac.plan').length===1&&calls.length===n);
  PLAN.wet={};click('[data-ap="mode"][data-v="wet"]');await flush(400);t('a room no vacuum can take is said',/Žádný vysavač nevezme: Kuchyň/.test(txt('[data-cv="m"]')));PLAN.wet={'vacuum.b':['Kitchen']};
  calls.length=0;click('[data-ap="mode"][data-v="both"]');await flush(400);calls.length=0;click('[data-ap="go"]');t('start goes through the planner',calls[0][0]==='anyvac.clean'&&JSON.stringify(calls[0][1])==='{"rooms":["Kitchen"],"mode":"both"}'&&q('[data-ap="go"]').disabled,calls);
  const job={active:true,started_at:iso(-30),finish_at:iso(65),eta_min_left:65,warnings:[],rooms:[{room:'Kitchen',kind:'dry',state:'done'},{room:'Kitchen',kind:'wet',state:'active',pct:40},{room:'Hall',kind:'wet',state:'queued'}],queues:{'vacuum.a':{items:[{room:'Kitchen',kind:'dry',state:'done',pct:100,est_min:20,start_at:null,finish_at:iso(-10)}]},'vacuum.b':{items:[{room:'Kitchen',kind:'wet',state:'active',pct:40,est_min:40,start_at:iso(-9),finish_at:iso(30)},{room:'Hall',kind:'wet',state:'queued',est_min:30,start_at:iso(32),finish_at:iso(65)}]}}};
  await set('sensor.a_map',{job_progress:job,selected_rooms:[]});await set('sensor.b_map',{in_cleaning:true,status_state:'segment_cleaning',vacuum_room_name:'Kitchen'});c._ap.selP=null;await upd();
  t('the job: what is left, who does what',/Mokrý vytírá/.test(txt('[data-ap-h]'))&&/1:05/.test(txt('[data-cv="m"]'))&&/Kuchyň 40 %, pak Chodba/.test(txt('[data-cv="m"]').replace(/\u00a0/g,' '))&&/Suchýhotovo/.test(txt('[data-cv="m"]')),txt('[data-cv="m"]'));
  t('…the rooms say it, the dock runs',/Právě se vytírá, 40/.test(txt('[data-cv="r"]'))&&/Je ve frontě/.test(txt('[data-cv="r"]'))&&q('[data-dki="0"]').classList.contains('run'));
  calls.length=0;click('[data-ap="stop"]');await flush();t('stop asks first, then ends the job',calls[0]&&calls[0][0]==='anyvac.cancel',calls);
  click('[data-ap="details"][data-v="1"]');t('details of a vacuum that cleans: pause, no dock buttons',!!q('[data-ap="vac"][data-v="pause"]')&&!q('[data-ap="dock"]')&&/Filtrzbývá 75 h/.test(txt('[data-cv="dr"]')),txt('[data-cv="dm"]'));
  calls.length=0;click('[data-ap="vac"][data-v="pause"]');t('…pause',calls[0][0]==='vacuum.pause'&&calls[0][1].entity_id==='vacuum.b',calls);
  await set('sensor.a_map',{job_progress:null});await set('sensor.b_map',{in_cleaning:false,status_state:'charging'});
  t('in the dock: its programs, a running one can be stopped',!!q('[data-ap="dock"][data-v="empty:start"]')&&!!q('[data-ap="dock"][data-v="dry:stop"]'));
  calls.length=0;click('[data-ap="dock"][data-v="wash:start"]');t('…wash the mop',calls[0][0]==='anyvac.dock_wash'&&calls[0][1].action==='start'&&calls[0][1].entity_id==='vacuum.b',calls);
  calls.length=0;click('[data-ap="preset"][data-v="p2"]');t('a preset, shown at once',calls[0][0]==='anyvac.select_preset'&&calls[0][1].preset==='p2'&&q('[data-ap="preset"].on').getAttribute('data-v')==='p2',calls);
  X.fail('no');click('[data-ap="role"][data-v="both"]');await flush();t('a call that failed is said',/Nepodařilo se: no/.test(txt('[data-cv="dm"]')));X.fail(null);
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));click('[data-ap="details"][data-v="0"]');calls.length=0;click('[data-ap="part"]');await flush();t('a part that was looked after starts again',calls[0][0]==='button.press'&&calls[0][1].entity_id==='button.a_reset_sensor_consumable',calls);
  click('[data-ap="opt"]');t('more options',!!q('[data-ct="toggle"]'));
  click('[data-ap="back"]');await set('sensor.a_map',{vacuum_error:'main_brush_jammed',status_state:'error'});t('an error comes first',/Suchý potřebuje pomoc/.test(txt('[data-ap-h]'))&&/Main brush jammed/.test(txt('[data-ap-x]')));
  c._openSection('clean','b');await flush();t('one vacuum opened at once, by its id',c._ap.view===1&&/Mokrý/.test(txt('[data-ap-h]')));
  c.remove();t('leaving the page ends it',!c._ap&&!c._apT);
  // plain vacuums: by area, without a plan
  const S2={'vacuum.r':st('docked',{supported_features:30524,friendly_name:'Robo',battery_level:55})},Y=await mk(base({rooms:[{room:'k',rect:[0,0,3,3]}],vacuums:['vacuum.r']},{}),S2,{},{},{kuchyn:{area_id:'kuchyn',name:'Kuchyň'}});
  Y.c._openSection('clean');await flush();t('plain: the rooms with an area, the vacuum of the floor plan, no passes',/Kuchyň/.test(Y.txt('[data-cv="r"]'))&&/RoboV doku55/.test(Y.txt('[data-cv="v"]'))&&!Y.q('[data-ap="mode"]'),Y.txt());
  Y.click('[data-ap="room"]');await flush();Y.click('[data-ap="go"]');t('…cleaned by its area',Y.calls.length===1&&Y.calls[0][0]==='vacuum.clean_area'&&JSON.stringify(Y.calls[0][1])==='{"cleaning_area_id":["kuchyn"]}'&&Y.calls[0][2].entity_id==='vacuum.r',Y.calls);
  console.log(bad?bad+' CLEANING TEST(S) FAILED':'all cleaning tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
