#!/usr/bin/env node
// The dehumidifiers' panel, their rows and the dock with pictures (8.10.0, src/core/79-air.js).
// Usage: node tests/air.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
w.eval(fs.readFileSync(FILE,'utf8'));
const at=(h,m)=>{const d=new Date();d.setHours(h,m||0,0,0);return d.getTime();};
const st=(s,a,c)=>({state:String(s),attributes:a||{},last_changed:new Date(c||Date.now()-6e5).toISOString()});
const AIR={start_above:60,stop_below:49,window:'binary_sensor.win',quiet_from:'input_datetime.a',quiet_to:'input_datetime.b',hours:[1,2],rooms:[
  {entity:'humidifier.a',name:'Obývák',humidity:'sensor.a',timer:'timer.a',quiet:'switch.qa',tank:'binary_sensor.ta',filter:'binary_sensor.fa',fault:'binary_sensor.ea',defrost:'binary_sensor.da',image:'/a.webp',image_active:'/a-on.webp',filter_note:'Hold Swing'},
  {entity:'humidifier.b',name:'Koupelna',humidity:'sensor.b'}]};
const base=()=>({'humidifier.a':st('off'),'humidifier.b':st('off'),'sensor.a':st(47),'sensor.b':st(55),'timer.a':st('idle'),'switch.qa':st('off'),'input_datetime.a':st('22:00:00'),'input_datetime.b':st('10:00:00'),'binary_sensor.win':st('off'),
  'binary_sensor.ta':st('off'),'binary_sensor.fa':st('off'),'binary_sensor.ea':st('off'),'binary_sensor.da':st('off')});
if(SRC){
  const P=n=>w.eval(n),M=(o,now,tar,lang)=>P('rocApModel')(lang||'cs',AIR,Object.assign(base(),o||{}),now||at(12),tar===undefined?{high:false,until:at(14,40)}:tar),r=(m,i)=>m.rooms[i||0];
  let m=M();t('dry air, fine air: nothing runs and it says when it would',m.head==='Teď nic nesuší'&&/^Vzduch je suchý.*nad 60/.test(r(m).msg)&&/^Vzduch je v pořádku/.test(r(m,1).msg)&&m.tasks.length===0,m);
  t('…the tariff in the line under it',m.sub==='Levný proud do 14:40.',m.sub);
  {const s=(o,now,tar,i)=>r(M(o,now,tar),i),hi={high:true,until:at(12,40)};
    t('8.16.4: turning on without a timer only where the automation leaves it on',s({'sensor.a':st(52)}).std&&!s({'sensor.a':st(46)}).std&&!s({'sensor.a':st(52)},at(12),hi).std&&!s({'sensor.a':st(52),'switch.qa':st('on')},at(23)).std&&s({'sensor.a':st(52)}).time);
    t('…and why not, unless the air is dry',/V drahém proudu ho pustíš jen na čas/.test(s({'sensor.a':st(52)},at(12),hi).msg)&&/V době klidu ho pustíš/.test(s({'sensor.a':st(52),'switch.qa':st('on')},at(23)).msg)&&!/jen na čas/.test(s({'sensor.a':st(46)},at(12),hi).msg)&&!/jen na čas/.test(s({'sensor.a':st(52)}).msg));}
  m=M({'humidifier.a':st('on'),'sensor.a':st(52)});t('it dries: what stops it first is the high tariff',r(m).on&&/pod 49\u00a0%\. Ve 14:40 ho zastaví drahý proud/.test(r(m).msg)&&m.head==='Suší se obývák',r(m).msg);
  m=M({'humidifier.a':st('on'),'switch.qa':st('on')},at(21,30),{high:false,until:at(23)});t('…or the quiet time, when that comes sooner',/Ve 22:00 ho zastaví doba klidu/.test(r(m).msg),r(m).msg);
  m=M({'humidifier.a':st('on'),'timer.a':st('active',{finishes_at:new Date(at(13,30)).toISOString()})});t('dry now: until when, and that the tariff does not stop it',r(m).manual&&/Poběží do 13:30, i v drahém proudu/.test(r(m).msg),r(m).msg);
  m=M({'sensor.a':st(66)},at(12),{high:true,until:at(12,40)});t('humid in the high tariff: it waits',r(m).status==='Čeká'&&/levný proud ve 12:40/.test(r(m).msg),r(m).msg);
  m=M({'sensor.a':st(66),'binary_sensor.win':st('on')});t('…for a closed window',/zavření okna/.test(r(m).msg)&&/otevřené okno/.test(m.sub),r(m).msg);
  m=M({'sensor.a':st(66),'switch.qa':st('on')},at(23));t('…for the end of the quiet time, over midnight',r(m).inQuiet&&/končí v 10:00/.test(r(m).msg),r(m).msg);
  t('…also in the morning, and not after it',r(M({'switch.qa':st('on')},at(9,59))).inQuiet&&!r(M({'switch.qa':st('on')},at(10))).inQuiet);
  m=M({'binary_sensor.ta':st('on'),'binary_sensor.fa':st('on')});t('a full tank and the filter are tasks, the tank first',m.tasks.map(x=>x.k).join()==='tank,filter'&&r(m).status==='Plná nádržka',m.tasks.map(x=>x.k));
  m=M({'binary_sensor.ea':st('on',{description:'E2',fault_code:2})});t('a fault says which one',r(m).cls==='bad'&&/E2/.test(r(m).msg)&&/E2/.test(m.tasks[0].text),r(m).msg);
  t('…with the code alone when there is no description',/hlásí: 4/.test(r(M({'binary_sensor.ea':st('on',{fault_code:4})})).msg));
  t('no answer for a minute is no task, for two hours it is',M({'humidifier.a':st('unavailable',{},at(11,59))}).tasks.length===0&&M({'humidifier.a':st('unavailable',{},at(9))}).tasks[0].k==='na');
  if(P('typeof rocApRow')==='function')t('the row in English goes on in small letters after the comma (8.16.3)',P('rocApSmall')('Stops below 49 %')==='stops below 49 %');
  t('works without a tariff, a quiet time and in another language',/^The air is dry/.test(P('rocApModel')('de',{rooms:['humidifier.a']},{'humidifier.a':st('off',{current_humidity:40})},at(12),null).rooms[0].msg));
}
const flush=()=>new Promise(r=>setTimeout(r,40));
(async()=>{
  const S=base(),calls=[];S['sensor.out']=st(5);S['switch.hdo']=st('on');S['binary_sensor.fa']=st('on');S['sensor.c']=st(28);
  const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},states:Object.assign({},S),callService(d,s,x){calls.push([d,s,x]);return Promise.resolve();},callWS(){return Promise.resolve({});},connection:{subscribeMessage(){return Promise.resolve(()=>{});}}});
  const c=w.document.createElement('room-overlay-card');
  c.setConfig({type:'custom:room-overlay-card',layout:{height:'fill'},sections:[{id:'air',title:'Vzduch',air:AIR},{id:'water',title:'Voda',tiles:[{id:'x',entity:'sensor.out',active_state:'9'}]}],
    rooms:[{id:'ov',overview:{weather:false,status:{rows:[{type:'tariff',entity:'switch.hdo',high_state:'off'},{entity:'sensor.c',name:'Vyčistit',text:'x',task:true,visible:{entity:'sensor.c',operator:'>=',value:27}},{type:'dehumidifiers',task:true},{type:'dehumidifiers'}]},
      dock:{place:'side',items:[{section:'water',image:'/w.webp',image_active:'/w-on.webp',visible:{entity:'sensor.out',operator:'<',value:13}},{section:'air',image:'/a.webp',image_active:'/a-on.webp'},{section:'nothing'}]}}},{id:'a',name:'A',base_image:'/a.jpg'}]});
  c.hass=H();w.document.body.appendChild(c);await flush();c.hass=H();await flush();
  const sr=c.shadowRoot,q=x=>sr.querySelector(x),upd=async()=>{c.hass=H();await flush();};
  t('the rows to do stand in a block of their own above the others',q('.roc-ovs.tasks')&&q('.roc-ovs.tasks').querySelectorAll('.roc-ovs-r').length===2&&!!(q('.roc-ovs.tasks').compareDocumentPosition(q('[data-ov-st]'))&4));
  const vis=()=>[...sr.querySelectorAll('.roc-ovs-r')].filter(e=>!e.hidden).map(e=>e.querySelector('b').textContent);
  t('…and say what to do',vis().join('|')==='Vyčistit|Vyčistit filtr vysoušeče|Levný proud',vis());
  const it=i=>q('[data-dki="'+i+'"]');
  t('the dock: a picture per item, an unknown section left out',!!it(0)&&!!it(1)&&!it(2)&&it(1).querySelector('img').getAttribute('src')==='/a.webp');
  t('…a dot for the filter, nothing runs',!it(1).querySelector('.dot').hidden&&!it(1).classList.contains('run')&&it(1).querySelector('[data-b]').hidden&&!it(1).querySelector('[data-b]').getAttribute('src'));
  S['humidifier.b']=st('on');S['sensor.out']=st(13);await upd();
  t('it runs: the other picture, fetched only now',it(1).classList.contains('run')&&it(1).querySelector('[data-b]').getAttribute('src')==='/a-on.webp'&&it(1).querySelector('[data-a]').hidden);
  // 8.25.1: of several dehumidifiers the one that runs, in its own pictures
  {const src=()=>[...it(1).querySelectorAll('img')].filter(e=>!e.hidden).map(e=>e.getAttribute('src')).join(),R=c._config.sections[0].air.rooms;
    R[0].image='/ra.webp';R[0].image_active='/ra-on.webp';R[1].image='/rb.webp';R[1].image_active='/rb-on.webp';S['humidifier.b']=st('off');await upd();S['humidifier.b']=st('on');await upd();t('the dock: the picture of the dehumidifier that runs',src()==='/rb-on.webp',src());
    S['humidifier.a']=st('on');await upd();t('…of two the first',src()==='/ra-on.webp',src());
    S['humidifier.a']=st('off');S['humidifier.b']=st('off');await upd();t('…none runs: the one whose filter wants cleaning',src()==='/ra.webp',src());
    S['binary_sensor.fa']=st('off');await upd();t('…all at rest: the picture of the item',src()==='/a.webp',src());
    S['binary_sensor.fa']=st('on');S['humidifier.b']=st('on');R.forEach(r=>{delete r.image;delete r.image_active;});await upd();}
  t('an item leaves the dock with its condition',it(0).hidden===true);S['sensor.out']=st(12.9);await upd();t('…and comes back',it(0).hidden===false);
  t('the row says what dries',vis().includes('Suší se koupelna'),vis());
  c._openSection('air');await flush();
  t('the panel opens instead of tiles',!!q('.roc-ap')&&!c._sectionOpen&&q('.roc-ap').querySelectorAll('.ap-r').length===2);
  const click=x=>q('.roc-ap '+x).click();
  {const pw=()=>[...q('.roc-ap').querySelectorAll('.ap-r .st small')].map(e=>e.textContent);
   t('8.27.0: without `power` nothing about it',pw().length===0);
   AIR.rooms[1].power='sensor.pb';S['sensor.pb']=st(214.6,{unit_of_measurement:'W'});await upd();t('…with it what the dehumidifier draws, beside its state',pw().join()==='215 W',pw());
   t('…its sensor is followed',w.eval('rocApIds')({sections:[{id:'air',air:AIR}]}).includes('sensor.pb'));
   click('[data-ap="set"][data-v="1"]');t('…and in the corner of its settings',q('.roc-ap .pc .pw').textContent.trim()==='Spotřeba215 W',q('.roc-ap .pc').textContent);
   S['sensor.pb']=st('unavailable');await upd();t('…nothing when the plug does not answer',!q('.roc-ap .pc .pw'));click('[data-ap="back"]');
   delete AIR.rooms[1].power;await upd();}
  click('[data-ap="how"]');t('how to clean the filter, with the note of this dehumidifier',/Hold Swing/.test(q('.roc-ap ol').textContent));
  S['sensor.a']=st(52);await upd();click('[data-ap="on"][data-v="0"]');await flush();t('turned on at once, without a timer',JSON.stringify(calls)===JSON.stringify([['humidifier','turn_on',{entity_id:'humidifier.a'}]]),calls);calls.length=0;
  click('[data-ap="time"][data-v="0"]');t('for a time asks for how long',q('.roc-ap').querySelectorAll('[data-ap="run"]').length===2&&calls.length===0);
  click('[data-ap="run"][data-h="2"]');await flush();t('…the timer first, then the dehumidifier',JSON.stringify(calls)===JSON.stringify([['timer','start',{entity_id:'timer.a',duration:'02:00:00'}],['humidifier','turn_on',{entity_id:'humidifier.a'}]]),calls);
  S['humidifier.a']=st('on');S['timer.a']=st('active',{finishes_at:new Date(Date.now()+72e5).toISOString()});await upd();calls.length=0;click('[data-ap="off"][data-v="0"]');
  t('off cancels the timer too',calls.map(x=>x[0]+'.'+x[1]).join()==='timer.cancel,humidifier.turn_off',calls);calls.length=0;
  click('[data-ap="quiet"][data-v="0"]');click('[data-ap="from"][data-h="-30"]');click('[data-ap="to"][data-h="30"]');
  t('the quiet time: the room\'s switch and the two times',calls.map(x=>x[1]+' '+(x[2].time||'')).join()==='toggle ,set_datetime 21:30:00,set_datetime 10:30:00',calls);
  S['binary_sensor.win']=st('on');S['humidifier.a']=st('off');S['timer.a']=st('idle');await upd();t('an open window: it cannot be started',q('.roc-ap [data-ap="on"][data-v="0"]').disabled);
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));t('Escape closes it',!q('.roc-ap')&&!c._ap);
  c._openSection('air');await flush();c.remove();t('…and so does leaving the page',!c._ap&&!c._apT);
  console.log(bad?bad+' AIR TEST(S) FAILED':'all air tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
