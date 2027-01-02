#!/usr/bin/env node
// The kitchen (8.32.0): the oven, the dishwasher, cooking and the parked robot on the photo (src/core/89-kitchen.js), and what the
// lock, the glass doors and the names of the arrivals learned with it, worked out from the states.
// Usage: node tests/kitchen.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs'),path=require('path');
let JSDOM;try{({JSDOM}=require('jsdom'));}catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const FILE=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),SRC=!/dist/.test(FILE);
let bad=0;const t=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(ok||x===undefined?'':' — '+JSON.stringify(x)));if(!ok)bad++;};
const dom=new JSDOM('<!doctype html><body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'http://ha.test/'}),w=dom.window;
w.matchMedia=w.matchMedia||(()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}));
w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
w.HTMLCanvasElement.prototype.getContext=()=>null;
w.eval(fs.readFileSync(FILE,'utf8'));
const NOW=new Date(2027,0,1,20).getTime(),MIN=6e4,DAY=864e5,st=(s,a,ago)=>({state:String(s),attributes:a||{},last_changed:new Date(NOW-(ago||0)).toISOString()}),iso=ago=>new Date(NOW-ago).toISOString(),C1={unit_of_measurement:'°C'};
if(SRC){
  const OC={state:'s.o',temperature:'s.t',target:'n.t',remaining:'s.r',progress:'s.p',light:'l.o'},OS=(o,t,p,r)=>({'s.o':st(o),'s.t':st(t,C1),'n.t':st(180,C1),'s.p':st(p===undefined?'unavailable':p),'s.r':st(r===undefined?'unavailable':r,{unit_of_measurement:'min'})}),O=(S,c,l,now)=>w.eval('rocOvModel')(Object.assign({},OC,c||{}),S,l||'cs',now||NOW,'°C');
  let m=O(OS('run',96,8,40));t('an oven on its way to 180°: it heats up, and says how hot it is',m.st==='heat'&&m.txt==='96°'&&m.p===.08&&m.say==='nahřívá se, 96°, do 20:40',m);
  const a=O(OS('run',179,50,20)),b=O(OS('run',179,50,20),null,'cs',NOW+6000);t('hot: it bakes, the temperature and the end take turns',a.st==='bake'&&b.st==='bake'&&[a.txt,b.txt].sort().join()==='179°,20:20'&&a.until>NOW&&a.until<=NOW+6000,[a,b]);
  m=O(OS('run',150));t('without a programme: no progress, no end',m.p===-1&&m.txt==='150°',m);m=O(OS('inactive',39));t('off and cool: the photo stays alone',m.na,m);m=O(OS('inactive',88));t('off and still hot: it warns',!m.na&&m.st==='hot'&&m.txt==='88°',m);
  t('`hot_above` moves it',O(OS('inactive',88),{hot_above:100}).na);m=O(Object.assign(OS('inactive',30),{'l.o':st('on')}));t('its lamp is on',m.st==='light'&&m.txt==='',m);m=O(OS('finished',170,100));t('done',m.st==='fin'&&m.txt==='hotovo'&&m.p===1,m);
  m=O({'s.o':st('run'),'s.t':st(355,{unit_of_measurement:'°F'}),'n.t':st(356,{unit_of_measurement:'°F'})});t('Fahrenheit',m.st==='bake'&&m.txt==='355°'&&m.hot>.6,m);m=O({'s.o':st('run')},{temperature:undefined,target:undefined});t('no thermometer: it bakes',m.st==='bake'&&m.hot>0,m);t('no oven',O({}).na);

  const DC={state:'s.o',phase:'s.ph',remaining:'s.r',progress:'s.p',door:'b.d',planned:'i.p',waiting:'i.w'},DS=(o,ph,d)=>({'s.o':st(o),'s.ph':st(ph||'none'),'s.r':st(50,{unit_of_measurement:'min'}),'b.d':st(d?'on':'off')}),D=(S,c,l)=>w.eval('rocDwModel')(Object.assign({},DC,c||{}),S,l||'cs',NOW,'');
  for(const[p,x]of[['none','wash'],['prerinse','rinse'],['mainwash','wash'],['finalrinse','rinse'],['drying','dry']])t('the dishwasher: '+p+' is '+x,D(DS('run',p)).st===x,D(DS('run',p)));
  m=D(DS('run','mainwash'));t('when it ends stands on the floor',m.txt==='do 20:50'&&m.say==='myje, do 20:50'&&!m.open,m);m=D(DS('run','drying',1));t('its door ajar while it dries',m.open);t('…but not while it washes',!D(DS('run','mainwash',1)).open);
  m=D(DS('ready','none',1));t('ready: nothing, also with the door open',m.na,m);m=D(Object.assign(DS('ready'),{'i.w':st('on'),'i.p':st(new Date(NOW+2*36e5).toISOString())}));t('it waits for the cheap tariff',m.st==='wait'&&m.txt==='od 22:00',m);
  m=D(Object.assign(DS('ready'),{'i.w':st('on'),'i.p':st(new Date(NOW+20*36e5).toISOString())}));t('…tomorrow is said',/^zítra 1[0-9]:/.test(m.txt),m);
  m=D(Object.assign(DS('inactive'),{'i.l':st('on')}),{done:{entity:'i.l',state:'on'}});t('the dishes are still in it',m.st==='fin'&&m.txt==='hotovo',m);

  const K=(S,last,c)=>w.eval('rocCkModel')(Object.assign({when:{entity:'s.h',operator:'>',value:200}},c),S,'cs',NOW,'',false,last);
  t('somebody cooks',K({'s.h':st(900)}).on&&K({'s.h':st(900)}).say==='vaří se');m=K({'s.h':st(3)},NOW-50000);t('the hob is off for a moment: it goes on',m.on&&!m.na&&m.until===NOW+70000,m);t('…and then it ends',K({'s.h':st(3)},NOW-121000).na&&K({'s.h':st(3)}).na);t('`hold: 0` ends at once',K({'s.h':st(3)},NOW-1000,{hold:0}).na);

  const V=(v,b,c,x)=>w.eval('rocRdModel')(Object.assign({vacuum:'vacuum.a',battery:'s.b'},c),Object.assign({'vacuum.a':st(v),'s.b':st(b)},x),'cs',NOW,'',false);
  t('the robot: charging, full',V('docked',60).st==='charge'&&V('docked',100).st==='home'&&V('docked',60).say==='nabíjí se, 60 %');t('it works, or is on its way: its place is empty',V('cleaning',80).away&&V('returning',30).away&&V('paused',50).away&&V('idle',50).away);t('a fault, in its dock and out of it',V('error',50).st==='bad'&&!V('error',50).away&&V('cleaning',50,{error:'s.e'},{'s.e':st('bumper_stuck')}).st==='lost'&&V('docked',100,{error:'s.e'},{'s.e':st('none')}).st==='home');
  t('busy in its dock',V('docked',100,{status:'s.s'},{'s.s':st('washing_the_mop')}).st==='busy');t('no answer',V('unavailable',0).na);

  // ---- the lock ----
  const L=(S,c)=>w.eval('rocLkModel')(Object.assign({unlocked:'event.c',battery:'s.b',alarm:'event.a'},c),S,'cs',NOW,'',false);
  for(const[v,x]of[['high',''],['medium',''],['low','bat'],['poweroff','bat'],['12','bat'],['55',''],['unavailable','']])t('the battery of the lock: '+v,L({'s.b':st(v)}).st===x,L({'s.b':st(v)}));t('`battery_below`',L({'s.b':st(30)},{battery_below:35}).st==='bat');
  m=L({'event.a':st(iso(5*MIN))});t('an alarm is red for ten minutes',m.st==='bad'&&m.until===NOW+5*MIN&&m.c[0]>m.c[1]*2,m);t('…and then not',L({'event.a':st(iso(11*MIN))}).na);t('a problem by a condition',L({'b.p':st('on')},{problem:{entity:'b.p',state:'on'}}).st==='bad');t('who comes goes first',L({'s.b':st('low'),'event.c':st(iso(5000))}).st==='open');

  // ---- doors in a small picture ----
  const big={rooms:[{id:'hall',elements:[{id:'d',card:{type:'custom:room-glass-door',room:'kitchen'}},{id:'e',card:{type:'custom:room-glass-door',lights:'light.own'}}]},{id:'kitchen',light_controls:{entities:['light.k']}}]},mini=w.eval('rocBuildMiniConfig')(big,0);
  t('a door in the room strip knows its lights',[].concat(mini.rooms[0].elements[0].card.lights).join()==='light.k'&&mini.rooms[0].elements[1].card.lights==='light.own'&&!mini.rooms[1].light_controls,mini.rooms[0].elements);t('…and the card itself is not changed',big.rooms[0].elements[0].card.lights===undefined&&!!big.rooms[1].light_controls);
  t('a wall of glass blocks may be long',w.eval('rocGdBars')(13,2).length===13&&w.eval('rocGdBars')(99,2).length===24);

  // ---- names ----
  const log=[{entity:'event.card',how:'card',who:{10:'Anna'}},'event.finger',{entity:'event.app',how:'app',who:'Petr'},{entity:'event.bell',how:'bell'}],AC={log},H={'event.card':[{s:iso(DAY),a:{value:10}},{s:iso(MIN),a:{value:12}}],'event.finger':[{s:iso(2*MIN),a:{value:1}}]},R=w.eval('rocArRows')(AC,H,NOW),W=w.eval('rocArWho')(AC,R);
  t('every card there is, also the new one',W.map(x=>x.e.slice(6)+x.v+x.name).join()==='card10Anna,card12,finger1,appPetr',W);t('…and when it was last used',W[1].t===NOW-MIN&&W[3].t===0);
  const N=w.eval('rocArNames')(log,W.map(x=>({e:x.e,v:x.v,name:x.v==='12'?'Eva':x.v==='1'?'Anna':x.v==='10'?'':x.name})));t('the names go where they belong',JSON.stringify(N)===JSON.stringify([{entity:'event.card',how:'card',who:{12:'Eva'}},{entity:'event.finger',who:{1:'Anna'}},{entity:'event.app',how:'app',who:'Petr'},{entity:'event.bell',how:'bell'}]),N);
  t('without names nothing is written',JSON.stringify(w.eval('rocArNames')(['event.finger'],[{e:'event.finger',v:'1',name:''}]))==='["event.finger"]');
}
(async()=>{
  const no=(tag,c,re,n)=>{let er='';try{w.document.createElement(tag).setConfig(c);}catch(x){er=x.message;}t(n,re.test(er),er);};
  no('room-dishwasher',{state:'s.x',window:[1,2]},/window/,'a wrong window is said');no('room-dishwasher',{state:'s.x',floor:[[0,0]]},/floor/,'a wrong floor is said');no('room-dishwasher',{state:'s.x',floor:false,crop:[0,0,50,50]},/^$/,'no floor is fine');no('room-oven',{state:'s.x',display:[1]},/display/,'a wrong display is said');no('room-cooking',{steam:[1]},/steam/,'wrong steam is said');no('room-robot-dock',{dot:3},/dot/,'a wrong dot is said');
  for(const g of['room-oven','room-dishwasher','room-cooking','room-robot-dock']){const e=w.document.createElement(g);let er='';try{e.setConfig(Object.assign({type:'custom:'+g},e.constructor.getStubConfig({states:{}})));e.hass={language:'en',states:{}};w.document.body.appendChild(e);}catch(x){er=x.message;}t(g+' starts empty',!er,er);e.remove();}
  console.log(bad?bad+' KITCHEN TEST(S) FAILED':'all kitchen tests passed');process.exit(bad?1:0);
})();
