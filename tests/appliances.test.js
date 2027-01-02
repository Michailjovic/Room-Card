#!/usr/bin/env node
// The appliances' panel: when to start, what an appliance does, the buttons
// (8.12.0, src/core/79-appliances.js).
// Usage: node tests/appliances.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
w.eval(fs.readFileSync(FILE,'utf8'));
const at=(h,m,d0)=>{const d=new Date();d.setDate(d.getDate()+(d0||0));d.setHours(h,m||0,0,0);return d.getTime();},MIN=60000;
const st=(s,a,c)=>({state:String(s),attributes:a||{},last_changed:new Date(c||Date.now()-6e5).toISOString(),last_updated:new Date().toISOString()});
const z=n=>('0'+n).slice(-2),stamp=x=>{const d=new Date(x);return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());};
const WASH={id:'washer',name:'Pračka',state:'sensor.w',power:'switch.w',door:'sensor.wd',remote:'binary_sensor.wr',program:'select.wp',remaining:'sensor.wl',progress:'sensor.wg',planned:'input_datetime.w',start:'script.w_start',cancel:'script.w_cancel',
  image:'/w.webp',image_active:'/w-on.webp',image_open:'/w-open.webp',
  programs:[{name:'Bavlna',option:'cotton',length:181,heat:60,action:{action:'perform-action',perform_action:'script.w_program',data:{program:'cotton'}}},{name:'Rychlý',option:'quick',length:30}],
  info:[{name:'Praní',value:'{{ 1 }}'},{name:'Nic',value:'{{ 0 }}'}],controls:[{entity:'switch.dose',name:'Dávkovat'}]};
const DISH={id:'dish',name:'Myčka',state:'sensor.d',power:'switch.d',door:'binary_sensor.dd',program:'select.dp',mode:'input_select.d',modes:['now','cheap','all'],autostart:true,waiting:'input_boolean.d',planned:'input_datetime.d',start:'script.d_start',cancel:'script.d_cancel',
  programs:[{name:'Auto',option:'auto',length:150,heat:95},{name:'Eco',option:'eco',length:275,heat:173}]};
const base=()=>({'sensor.w':st('inactive'),'switch.w':st('off'),'sensor.wd':st('unavailable'),'binary_sensor.wr':st('unavailable'),'select.wp':st('unknown'),'sensor.wl':st('unavailable'),'sensor.wg':st('unavailable'),'input_datetime.w':st('1970-01-01 00:00:00'),'switch.dose':st('on'),
  'sensor.d':st('ready'),'switch.d':st('on'),'binary_sensor.dd':st('off'),'select.dp':st('auto'),'input_select.d':st('Celé levně',{options:['Hned','Výhodně','Celé levně']}),'input_boolean.d':st('off'),'input_datetime.d':st('1970-01-01 00:00:00'),
  'sensor.oven':st('off')});
if(SRC){
  const P=n=>w.eval(n);
  const segs=[[0,100,false],[100,140,true],[140,880,false],[880,920,true],[920,1100,false],[1100,1140,true],[1140,1440,false]]; // high 1:40–2:20, 14:40–15:20, 18:20–19:00
  const H=(now)=>P('rocAaHighs')(segs,now,now+3*864e5),plan=(m,now,l,h,x)=>P('rocAaPlan')(m,now,l,h,H(now),x);
  t('now is now, also in the high tariff',plan('now',at(15),150,95)===at(15));
  t('whole programme in the low tariff: it fits at once',plan('all',at(15,30),150,95)===at(15,30));
  t('…does not fit any more: the next low tariff',plan('all',at(16),150,95)===at(19),new Date(plan('all',at(16),150,95)).toString());
  t('only the heating has to fit: at once',plan('cheap',at(16),150,95)===at(16));
  t('…a start in the high tariff waits for its end',plan('cheap',at(14,50),150,95)===at(15,20));
  t('over midnight',plan('all',at(23),181,60)===at(2,20,1),new Date(plan('all',at(23),181,60)).toString());
  { // 2. 1. 2027: an Eco of 275 min closed at 14:24, 16 min too long for the low tariff to 18:40, waited 23 hours for the next afternoon
    const sg=[[0,120,false],[120,160,true],[160,340,false],[340,380,true],[380,560,false],[560,600,true],[600,780,false],[780,820,true],[820,1120,false],[1120,1160,true],[1160,1340,false],[1340,1380,true],[1380,1440,false]],Q=(m,n)=>P('rocAaPlan')(m,n,275,173,P('rocAaHighs')(sg,n,n+3*864e5));
    t('all: no day of waiting for a few minutes of drying',Q('all',at(14,24))===null&&Q('cheap',at(14,24))===at(14,24));t('…but a few hours are fine',Q('all',at(8))===at(13,40),new Date(Q('all',at(8))).toString());}
  t('longer than every low tariff: all says no',P('rocAaPlan')('all',at(12),2000,60,H(at(12)))===null);
  t('no tariff: at once, and the chosen time holds',P('rocAaPlan')('all',5e6,150,95,[])===5e6&&P('rocAaPlan')('time',5e6,150,95,[],9e6)===9e6&&P('rocAaPlan')('time',5e6,150,95,[],1e6)===5e6);
  t('high tariff that touches midnight is one span',P('rocAaHighs')([[0,60,true],[60,1380,false],[1380,1440,true]],at(12),at(12)+864e5).filter(x=>x[1]-x[0]===120*MIN).length>=1);
  const mo=s=>P('rocAaModeOf')(st(s));t('the modes in the words of a helper',mo('Celé levně')==='all'&&mo('Výhodně')==='cheap'&&mo('Hned')==='now'&&mo('Whole program cheap')!=='now'&&mo('xyz')===''&&P('rocAaModeOpt')(base()['input_select.d'],'cheap')==='Výhodně');
  const M=(q,o,now)=>P('rocAaModel')('cs',q,Object.assign(base(),o||{}),now||Date.now());
  let m=M(WASH);t('off, with everything unavailable: nothing is made up',m.kind==='off'&&m.cur===-1&&!m.door&&m.msg==='',m);
  t('…the entity itself gone is said',M(WASH,{'sensor.w':st('unavailable')}).kind==='na');
  m=M(WASH,{'sensor.w':st('ready'),'switch.w':st('on'),'select.wp':st('quick'),'sensor.wd':st('open'),'binary_sensor.wr':st('off')});t('ready: the programme, the door, Remote Start',m.kind==='ready'&&m.cur===1&&m.door&&!m.remote,m);
  const now=Date.now();
  m=M(WASH,{'sensor.w':st('run',{},now-65*MIN),'switch.w':st('on'),'sensor.wl':st('1.5',{unit_of_measurement:'h'}),'sensor.wg':st('42',{unit_of_measurement:'%'})},now);
  t('running: what is left and since when',m.kind==='run'&&Math.abs(m.left-90)<1&&Math.abs(m.start-(now-65*MIN))<MIN&&/^Hotovo/.test(m.msg),[m.left,m.msg]);
  m=M(WASH,{'sensor.w':st('delayedstart'),'switch.w':st('on'),'select.wp':st('cotton'),'input_datetime.w':st(stamp(now+40*MIN))},now);
  t('waiting: from when to when',m.kind==='wait'&&Math.abs(m.start-now-40*MIN)<2000&&Math.abs(m.end-m.start-181*MIN)<2000,m.msg);
  m=M(DISH,{'sensor.d':st('inactive'),'switch.d':st('off'),'input_boolean.d':st('on'),'input_datetime.d':st(stamp(now+40*MIN))},now);t('waiting by a helper, although it is off',m.kind==='wait'&&isFinite(m.start));
  t('a planned time from the past is not shown',!isFinite(M(DISH,{'input_boolean.d':st('on')}).start));
  t('finished, wants something, in error',M(WASH,{'sensor.w':st('finished'),'switch.w':st('on')}).kind==='fin'&&M(WASH,{'sensor.w':st('actionrequired'),'switch.w':st('on')}).kind==='act'&&M(WASH,{'sensor.w':st('error'),'switch.w':st('on')}).kind==='err');
  const Rw=o=>P('rocAaRow')({lang:'cs',cAll:{sections:[{id:'s',appliances:{items:[WASH,DISH]}}]},hass:{states:Object.assign(base(),o)},now:now});
  t('the overview\'s row: nothing at rest, a finished one, one that needs somebody first',Rw({})===null&&Rw({'sensor.w':st('finished'),'switch.w':st('on')}).title==='Hotovo: Pračka'&&Rw({'sensor.w':st('finished'),'switch.w':st('on'),'sensor.d':st('error')}).title==='Zkontroluj: Myčka',Rw({'sensor.w':st('finished'),'switch.w':st('on')}));
  const L=P('rocAaLine')('cs',{from:at(14),to:at(24),now:at(14,30),start:at(15,20),end:at(17,50),heat:95,highs:H(at(14))});
  t('the time line: programme, heating, high tariff, now, hours',(L.match(/<i /g)||[]).length===4&&/<b style="left:5%/.test(L)&&/>16</.test(L)&&/15:20/.test(L)&&!/NaN/.test(L),L);
  t('…and nothing for a programme of unknown length',!/NaN/.test(P('rocAaLine')('cs',{from:at(14),to:at(24),now:at(14,30),start:NaN,end:NaN,highs:null})));
}
const flush=n=>new Promise(r=>setTimeout(r,n||40));
(async()=>{
  // a tariff that is high now and low from +30 min on, whatever the clock says
  const S=base(),calls=[];let gone=0;const d=new Date(),nm=d.getHours()*60+d.getMinutes(),hm=x=>z(Math.floor(((x+1440)%1440)/60))+':'+z(((x+1440)%1440)%60);
  const a=(nm-30+1440)%1440,b=(nm+30)%1440,per=(a<b?[['NT',0,a],['VT',a,b],['NT',b,1440]]:[['VT',0,b],['NT',b,a],['VT',a,1440]]).filter(x=>x[1]!==x[2]).map(x=>({tariff:x[0],start:hm(x[1]),end:hm(x[2])}));
  S['binary_sensor.low']=st('off',{periods_today:per});S['climate.r']=st('heat',{current_temperature:22,temperature:22,hvac_action:'idle'});
  const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},states:Object.assign({},S),callService(d,s,x){calls.push([d+'.'+s,x]);return Promise.resolve();},callWS(){return Promise.resolve({});},
    connection:{subscribeMessage(cb,m){if(m.type==='render_template')setTimeout(()=>cb({result:/1/.test(m.template)?'12 z 20':''}),1);return Promise.resolve(()=>{gone++;});}}});
  const c=w.document.createElement('room-overlay-card');
  c.setConfig({type:'custom:room-overlay-card',layout:{height:'fill'},heating:{rooms:[{climate:'climate.r',name:'R'}],tariff:{entity:'binary_sensor.low',high_state:'off'}},
    sections:[{id:'appl',title:'Spotřebiče',appliances:{items:[WASH,DISH,{name:'Trouba',state:'sensor.oven'}]}}],
    rooms:[{id:'ov',overview:{weather:false,status:{rows:[{type:'tariff',schedule:'binary_sensor.low'},{type:'appliances',entities:[{entity:'sensor.w',name:'Pračka',active_state:'run'}]}]},dock:{place:'side',items:[{section:'appl',icon:'mdi:washing-machine'},{section:'appl',image:'/dk.webp',image_active:'/dk-on.webp'},{section:'appl',image:'/dk.webp'}]}}},{id:'a',name:'A',base_image:'/a.jpg'}]});
  c.hass=H();w.document.body.appendChild(c);await flush();c.hass=H();await flush();
  const sr=c.shadowRoot,q=x=>sr.querySelector(x),upd=async()=>{c.hass=H();await flush();},click=x=>q('.roc-ap '+x).click(),txt=()=>q('.roc-ap').textContent;
  c._openSection('appl');await flush();
  t('the panel: a card per appliance',q('[data-aa-main]').querySelectorAll('section').length===3&&/Spotřebiče stojí/.test(q('[data-ap-h]').textContent),q('.roc-ap')&&q('[data-ap-h]').textContent);
  click('[data-ap="details"][data-v="0"]');await flush();
  t('off: programmes to look at, a button to switch it on',q('[data-aa-main]').hidden&&!!q('[data-ap="power"][data-v="on"]')&&!q('[data-ap="go"]')&&/Vyber program/.test(txt()));
  t('…rows of his own, an empty one left out',/Praní12 z 20/.test(txt())&&!/Nic/.test(txt()));
  click('[data-ap="prog"][data-v="0"]');t('a programme chosen while it is off is only shown',calls.length===0&&/3 h 1 min/.test(txt())&&/podle měření/.test(txt()),calls);
  click('[data-ap="power"][data-v="on"]');t('switch on',calls[0]&&calls[0][0]==='homeassistant.turn_on'&&calls[0][1].entity_id==='switch.w',calls);
  calls.length=0;S['switch.w']=st('on');S['sensor.w']=st('ready');S['sensor.wd']=st('closed');S['binary_sensor.wr']=st('off');S['select.wp']=st('quick');await upd();
  t('…then the chosen programme is set, once',calls.length===1&&calls[0][0]==='script.w_program',calls);await upd();t('…really once',calls.length===1);
  S['select.wp']=st('cotton');await upd();t('Remote Start off: said, and the start is closed',/Remote Start/.test(txt())&&q('[data-ap="go"]').disabled);
  S['binary_sensor.wr']=st('on');await upd();calls.length=0;
  t('it proposes the low tariff',!q('[data-ap="go"]').disabled&&/Spustit v /.test(q('[data-ap="go"]').textContent)&&/Ohřev proběhne v levném/.test(txt())||/Celý program proběhne/.test(txt()),q('[data-ap="go"]').textContent);
  click('[data-ap="go"]');const g=calls[0];
  t('start: minutes, the time and the mode for the script',g&&g[0]==='script.w_start'&&g[1].minutes>=28&&g[1].minutes<=31&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(g[1].at)&&g[1].mode==='cheap',calls);
  t('…a second tap is not possible',q('[data-ap="go"]').disabled);
  S['sensor.w']=st('delayedstart');S['input_datetime.w']=st(g[1].at);await upd();
  t('it waits: start now or cancel',!!q('[data-ap="gonow"]')&&!!q('[data-ap="cancel"]')&&/Začne (zítra )?v/.test(txt()));
  {const tm=new Date();tm.setDate(tm.getDate()+1);tm.setHours(13,40,0,0);const was=S['input_datetime.w'],z=n=>('0'+n).slice(-2);S['input_datetime.w']=st(tm.getFullYear()+'-'+z(tm.getMonth()+1)+'-'+z(tm.getDate())+' 13:40:20');await upd();t('a start tomorrow says so',/Začne zítra ve? 13:40/.test(txt()),txt().slice(0,200));S['input_datetime.w']=was;await upd();}
  const row=[...sr.querySelectorAll('.roc-ovs-r')].map(x=>x.textContent).join('|');t('…the overview says it too',/Pračka/.test(row)&&/\d:\d\d/.test(row),row);
  calls.length=0;click('[data-ap="cancel"]');t('cancel',calls[0]&&calls[0][0]==='script.w_cancel',calls);
  calls.length=0;click('[data-ap="gonow"]');t('start now',calls[0]&&calls[0][0]==='script.w_start'&&calls[0][1].minutes===0&&calls[0][1].mode==='now',calls);
  S['sensor.w']=st('ready');await upd();click('[data-ap="mode"][data-v="time"]');const t0=q('.aa-tm b').textContent;click('[data-ap="at"][data-v="15"]');
  t('a chosen time by quarters of an hour',/[:](00|15|30|45)$/.test(t0)&&q('.aa-tm b').textContent!==t0,[t0,q('.aa-tm b').textContent]);
  click('[data-ap="opt"]');t('more settings',!!q('[data-ct="toggle"]'));
  S['sensor.w']=st('run',{},Date.now()-3e6);S['sensor.wl']=st('1.5',{unit_of_measurement:'h'});await upd();
  t('running: the time left, no programme can be changed, the other picture',/1:30/.test(txt())&&q('[data-ap="prog"]').disabled&&q('[data-aa="l"] img').getAttribute('src')==='/w-on.webp'&&!q('[data-ap="power"]'));
  t('the dock runs',q('[data-dki="0"]').classList.contains('run'));
  // 8.25.1: the dock shows the appliance that runs
  const pic=i=>[...sr.querySelectorAll('[data-dki="'+i+'"] img')].filter(x=>!x.hidden).map(x=>x.getAttribute('src')).join();
  t('the dock: the picture of the one that runs',pic(1)==='/w-on.webp'&&pic(2)==='/w-on.webp',[pic(1),pic(2)]);
  const keepW=S['sensor.w'],keepD=S['sensor.d'];S['sensor.d']=st('run');await upd();t('…of several the first in the list',pic(1)==='/w-on.webp',pic(1));
  S['sensor.w']=st('ready');await upd();t('…then the other one; without a picture of its own the item\'s',pic(1)===(DISH.image_active||DISH.image||'/dk-on.webp')&&pic(2)===(DISH.image_active||DISH.image||'/dk.webp'),[pic(1),pic(2)]);
  S['sensor.d']=st('ready');await upd();t('…all at rest: the picture of the item',pic(1)==='/dk.webp'&&pic(2)==='/dk.webp',[pic(1),pic(2)]);
  S['sensor.w']=st('finished');await upd();t('…finished: the one with the dot, at rest',pic(1)===WASH.image&&!q('[data-dki="1"]').classList.contains('run')&&!q('[data-dki="1"] .dot').hidden,pic(1));
  S['sensor.w']=keepW;S['sensor.d']=keepD;await upd();
  click('[data-ap="back"]');click('[data-ap="details"][data-v="1"]');await flush();
  t('the mode comes from the helper',q('[data-ap="mode"].on').getAttribute('data-v')==='all',txt());
  calls.length=0;click('[data-ap="mode"][data-v="cheap"]');t('…and goes back into it, in its words',calls[0]&&calls[0][0]==='input_select.select_option'&&calls[0][1].option==='Výhodně',calls);
  S['input_select.d']=st('Výhodně',S['input_select.d'].attributes);await upd();S['input_select.d']=st('Celé levně',S['input_select.d'].attributes);await upd();t('…a change made elsewhere is taken over',q('[data-ap="mode"].on').getAttribute('data-v')==='all');
  S['binary_sensor.dd']=st('on');await upd();t('the door open and closing starts it: no button, a sentence',!q('[data-ap="go"]')&&/Zavři dvířka a/.test(txt()));
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));t('Escape goes back first',!!c._ap&&c._ap.view===null);
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));await flush();t('…then closes, and the templates end',!c._ap&&gone===2,gone);
  c._openSection('appl','dish');await flush();t('one appliance opened at once, by its id',!!c._ap&&c._ap.view===1&&/Myčka/.test(q('[data-ap-h]').textContent));
  c.remove();t('leaving the page ends it',!c._ap&&!c._apT);
  console.log(bad?bad+' APPLIANCES TEST(S) FAILED':'all appliances tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
