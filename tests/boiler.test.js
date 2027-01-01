#!/usr/bin/env node
// The boiler of the heating on the photo (8.29.0, src/core/89-boiler.js): what it shows, worked out from the states.
// Usage: node tests/boiler.test.js [path/to/room-overlay-card.js]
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
const st=(s,a)=>({state:String(s),attributes:a||{}}),NOW=new Date(2027,0,1,20).getTime(),kW={unit_of_measurement:'kW'};
const C={power:'sensor.p',max:6,rooms:[{entity:'climate.bed',icon:'mdi:bed'},{entity:'climate.living'},{entity:'valve.kitchen',icon:'mdi:pot-steam'}],blocked:{entity:'switch.hdo',state:'off'},blocked_until:'sensor.low',errors:'binary_sensor.e',display:[[20,110],[90,98],[90,124],[20,138]]};
const S=()=>({'sensor.p':st('0.006',kW),'climate.bed':st('heat',{hvac_action:'idle',temperature:22,current_temperature:22.2}),'climate.living':st('heat',{hvac_action:'idle',temperature:23,current_temperature:22.4,icon:'mdi:sofa'}),'valve.kitchen':st('closed'),'switch.hdo':st('on'),'sensor.low':st(new Date(2027,0,1,22,40).toISOString()),'binary_sensor.e':st('off')});
if(SRC){
  const M=(o,c,lang)=>w.eval('rocBoModel')(Object.assign({},C,c||{}),Object.assign(S(),o||{}),lang||'cs',NOW,'°C');
  let m=M();t('it stands: no rod, no number, the rooms in the dark',m.st==='off'&&!m.on&&!m.pump&&m.lit===0&&m.num===''&&m.rooms.every(r=>!r[1]),m);
  t('a room has its own sign, else the one of its entity',m.rooms.map(r=>r[0]).join()==='mdi:bed,mdi:sofa,mdi:pot-steam',m.rooms);
  m=M({'sensor.p':st('3.043',kW),'climate.bed':st('heat',{hvac_action:'heating'})});t('3 kW of 6 are three rods of six, and only the bedroom takes heat',m.on&&m.lit===3&&m.n===6&&m.num==='3'&&m.unit==='kW'&&m.rooms.map(r=>+r[1]).join()==='1,0,0'&&m.st==='heat',m);
  m=M({'sensor.p':st('2.6',kW)});t('between two steps: a part of a rod, and a decimal',Math.abs(m.lit-2.6)<1e-9&&m.num==='2,6',m);
  m=M({'sensor.p':st(5970,{unit_of_measurement:'W'})});t('watts are understood, full power is all of them',m.lit===6&&m.num==='6',m);m=M({'sensor.p':st('9',kW)});t('…never more than there are',m.lit===6,m.lit);
  m=M({'sensor.p':st('6',kW)},{max:9,steps:3});t('a boiler with three steps of 3 kW',m.n===3&&m.lit===2,m);
  m=M({'sensor.p':st('0.051',kW)});t('50 W: only the pump, the water still warm',!m.on&&m.pump&&m.st==='pump'&&m.num===''&&m.warm>0,m);
  m=M({'sensor.p':st('0.051',kW),'binary_sensor.pu':st('off')},{pump:'binary_sensor.pu'});t('a sensor of the pump is right over the power',!m.pump&&m.st==='off',m);
  m=M({'switch.hdo':st('off')});t('blocked while a room is too cold: it waits, and says until when',m.wait&&m.st==='wait'&&m.num==='22:40'&&m.unit===''&&m.say==='čeká do 22:40'&&m.rooms[1][1]&&!m.rooms[0][1],m);
  m=M({'switch.hdo':st('off'),'climate.living':st('heat',{hvac_action:'idle',temperature:22,current_temperature:22.4})});t('blocked, and nobody wants heat: it does not wait',!m.wait&&m.st==='off'&&m.num==='',m);
  m=M({'switch.hdo':st('off'),'climate.living':st('off',{temperature:23,current_temperature:20})});t('a thermostat that is off wants nothing',!m.wait,m);
  m=M({'switch.hdo':st('off')},{rooms:undefined});t('without rooms blocked is enough',m.wait,m);
  m=M({'switch.hdo':st('off'),'sensor.low':st(new Date(2027,0,1,19).toISOString())});t('a time that has passed is not said',m.wait&&m.num===''&&m.say==='čeká',m);
  m=M({'switch.hdo':st('off'),'sensor.p':st('3',kW)});t('what heats does not wait',!m.wait&&m.st==='heat',m);
  m=M({'binary_sensor.e':st('on'),'sensor.p':st('3',kW)},null,'de');t('a fault goes first, in English where there is no translation',m.err&&m.st==='err'&&m.num==='fault'&&m.unit==='',m);
  m=M({'binary_sensor.e':st('on')},{display:undefined});t('without a display its sign stands by the number',m.sign==='err',m.sign);
  m=M({'binary_sensor.h':st('on')},{power:undefined,heating:'binary_sensor.h'});t('no power meter: it heats or it does not',m.on&&m.lit===6&&m.num===''&&!m.na,m);
  m=M({'sensor.t':st('41.3',{unit_of_measurement:'°C'})},{temperature:'sensor.t'});t('the temperature of the water, when it is known, while it does not heat',m.num==='41'&&m.unit==='°'&&m.warm>.5&&m.warm<.6,m);
  m=M({'sensor.p':st('unavailable')});t('no answer: nothing is made up',m.na&&!m.on&&!m.pump,m);
  m=M(null,{rooms:[{when:{entity:'switch.hdo',state:'on'},icon:'mdi:home'}]});t('a room by a condition',m.rooms[0][1]===true,m.rooms);
}
(async()=>{
  const e=w.document.createElement('room-boiler'),no=(c,re,n)=>{let er='';try{e.setConfig(c);}catch(x){er=x.message;}t(n,re.test(er),er);};
  no({display:[1,2]},/`display` are four/,'a wrong display is refused with its name');no({corners:[[0,0],[100,100],[100,0],[0,100]]},/`corners` are four/,'corners with a fold are refused');no({rooms:['climate.x']},/`rooms` is a list/,'rooms are entries with an entity');
  const give=p=>{e.hass={language:'cs',locale:{language:'cs'},states:Object.assign(S(),p),config:{unit_system:{temperature:'°C'}}};};
  e.setConfig(C);give({'sensor.p':st('3.04',kW),'climate.bed':st('heat',{hvac_action:'heating'})});w.document.body.appendChild(e);await new Promise(r=>setTimeout(r,20));
  const q=s=>e.shadowRoot.querySelector(s),lab=()=>q('canvas').getAttribute('aria-label'),r=()=>[...e.shadowRoot.querySelectorAll('.r')].map(x=>x.className+':'+x.getAttribute('icon')).join();
  t('it says its state to a screen reader',lab()==='3 kW, topí',lab());t('the warm room is lit, the display says it heats',r()==='r flow:mdi:bed,r:mdi:sofa,r:mdi:pot-steam'&&q('.d ha-icon').getAttribute('icon')==='mdi:radiator'&&q('.d').className==='d heat',r());
  const n=q('.r');give({'switch.hdo':st('off'),'sensor.low':st(new Date(Date.now()+36e5).toISOString())});t('waiting: the cold room is marked, the display has an hourglass, no icon is made anew',r()==='r:mdi:bed,r want:mdi:sofa,r:mdi:pot-steam'&&q('.d ha-icon').getAttribute('icon')==='mdi:timer-sand'&&n===q('.r')&&/^čeká do \d\d?:\d\d$/.test(lab()),[r(),lab()]);
  e.remove();t('leaving the page stops it',!e._raf&&!e._vis&&!e._io);
  console.log(bad?bad+' BOILER TEST(S) FAILED':'all boiler tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
