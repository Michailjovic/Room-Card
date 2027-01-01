#!/usr/bin/env node
// The panel for a computer (8.16.0, src/core/79-computer.js).
// Usage: node tests/computer.test.js [path/to/room-overlay-card.js]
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
const P=n=>w.eval(n),N=new Date(2026,11,24,18,0).getTime(),iso=m=>new Date(N+m*6e4).toISOString();
const C={power:'sensor.p',energy:'sensor.e',turn_on:'button.wol',turn_off:'button.sd',since:'sensor.boot',load:[{entity:'sensor.cpu',name:'CPU'},{entity:'sensor.ram',name:'RAM'}],disks:[{entity:'sensor.c',name:'C'},{entity:'sensor.d',name:'D'},'sensor.z'],screens:[{entity:'switch.o',name:'OLED',power:'sensor.op'}],buttons:[{entity:'button.sleep',name:'Zhasnout'}],info:[{name:'Takt',value:'3,8 GHz'}]};
const W={unit_of_measurement:'W'},na={state:'unavailable',attributes:{}};
const ON={'sensor.p':{state:'142.4',attributes:W},'button.wol':{state:'unknown',attributes:{}},'button.sd':{state:'unknown',attributes:{}},'button.sleep':{state:'unknown',attributes:{}},'sensor.boot':{state:iso(-212),attributes:{}},'sensor.cpu':{state:'37',attributes:{}},'sensor.ram':{state:'65.6',attributes:{}},
  'sensor.c':{state:'C',attributes:{Name:'C',TotalSizeMB:1999146,AvailableSpaceMB:801275,AvailableSpacePercentage:40}},'sensor.d':{state:'x',attributes:{AvailableSpaceMB:40000,AvailableSpacePercentage:4}},'sensor.z':na,'switch.o':{state:'on',attributes:{}},'sensor.op':{state:'81',attributes:W}};
const OFF=Object.assign({},ON,{'sensor.p':{state:'3.6',attributes:W},'button.sd':na,'button.sleep':na,'sensor.boot':na,'sensor.cpu':na,'sensor.ram':na,'sensor.c':na,'sensor.d':na,'sensor.op':{state:'0',attributes:W}});
if(SRC){
  const M=(S,a,l)=>P('rocPcModel')('cs',C,S,N,a,l);let m=M(ON);
  t('it runs: since when, how much, the button that shuts it down',m.head==='Počítač běží'&&m.status==='Běží od 14:28'&&m.msg===''&&m.power==='142 W'&&m.btn.to==='off'&&m.btn.ok&&!m.btn.ask,m);
  t('the load and the disks; a disk without data is left out, a full one marked',m.loads.map(x=>x.name+x.v).join()==='CPU37,RAM65.6'&&m.disks.map(d=>d.name+' '+d.free+' '+d.used+d.cls).join()==='C 782 GB 60,D 39 GB 96bad',m.disks);
  m=M(OFF,{},new Date(2026,11,21,20).getTime());t('off: nothing of what the agent says, when it last ran, the button that starts it',m.head==='Počítač je vypnutý'&&!m.loads.length&&!m.disks.length&&m.btn.to==='on'&&m.btn.ok&&m.msg==='Naposledy běžel po 21. 12.'&&m.power===''&&m.screens[0].p==='',m);
  t('…today is said as today',M(OFF,{},N-36e5).msg==='Dnes už běžel.');
  m=M(Object.assign({},ON,{'button.sd':na}));t('on, but the agent does not answer: it cannot be shut down from here',!m.btn.ok&&/zatím nehlásí/.test(m.msg));
  m=M(OFF,{to:'on',at:N-60000});t('after the start: starting, the button waits',m.kind==='starting'&&!m.btn.ok&&m.cls==='on');
  m=M(OFF,{to:'on',at:N-200000});t('…three minutes later: it has not started, try again',m.kind==='off'&&m.warn&&/Nenaběhl/.test(m.msg)&&m.btn.ok);
  t('shutting down, then still on',M(ON,{to:'off',at:N-1000}).kind==='stopping'&&/Pořád běží/.test(M(ON,{to:'off',at:N-200000}).msg));
  m=P('rocPcModel')('en',{load:['sensor.cpu'],turn_off:'button.sd'},ON,N);t('without a plug the agent says whether it runs',m.run&&!P('rocPcModel')('en',{load:['sensor.cpu'],turn_off:'button.sd'},OFF,N).run&&m.head==='Computer is on');
  const D=P('rocPcDisk');t('disks of other agents: a size, a share',D('en',{entity:'a',name:'a'},{state:'1500',attributes:{unit_of_measurement:'GB'}}).free==='1.5 TB'&&D('en',{entity:'a'},{state:'8',attributes:{unit_of_measurement:'%',friendly_name:'Data'}}).cls==='low'&&D('en',{entity:'a'},{state:'what',attributes:{}})===null);
  const h=(d,hr)=>new Date(2026,11,d,hr).getTime(),R=P('rocPcDays')([{start:h(24,9),change:.2},{start:h(24,14),change:.31},{start:h(21,20),change:.8},{start:h(1,20),change:9}],[{start:h(21,20),max:224},{start:h(24,14),max:6}],N,50);
  t('14 days, today last; hours of a day add up; when it last ran',R.days.length===14&&Math.abs(R.days[13].v-.51)<1e-9&&R.days[10].v===.8&&!isFinite(R.days[12].v)&&R.last===h(21,20),R);
  const X=P('rocPcChart')('cs',R.days,N);t('the chart: a bar a day, the highest named, no invented number',(X.match(/<i /g)||[]).length===14&&/<b>0,8<\/b>/.test(X)&&!/NaN|undefined/.test(X)&&P('rocPcChart')('cs',P('rocPcDays')([],[],N,50).days,N)==='');
}
const flush=n=>new Promise(r=>setTimeout(r,n||30));
(async()=>{
  let S=ON;const calls=[],ws=[];
  const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},states:Object.assign({},S),callService(d,s,x){calls.push(d+'.'+s+' '+x.entity_id);return Promise.resolve();},callWS(m){ws.push(m);return Promise.resolve({'sensor.e':[{start:Date.now()-864e5,change:.8},{start:Date.now(),change:.2}]});},connection:{subscribeMessage(){return Promise.resolve(()=>{});}}});
  const c=w.document.createElement('room-overlay-card');c.setConfig({type:'custom:room-overlay-card',base_image:'/a.jpg',sections:[{id:'pc',title:'PC',computer:C}]});c.hass=H();w.document.body.appendChild(c);await flush();
  const sr=c.shadowRoot,q=x=>sr.querySelector('.roc-ap '+x),set=async s=>{S=s;c.hass=H();await flush();if(SRC)P('rocApUpdate')(c);await flush();};
  t('nothing is read before it opens',!ws.length);
  c._openSection('pc');await flush(60);
  t('the panel: head, load, a row of his own, a screen with what it takes, two disks',q('[data-ap-h]').textContent==='Počítač běží'&&sr.querySelectorAll('.roc-ap [data-pc="l"] .pc-l>div').length===2&&/Takt3,8 GHz/.test(q('[data-pc="l"]').textContent)&&/OLED81 W/.test(q('[data-pc="c"]').textContent)&&sr.querySelectorAll('.roc-ap .pc-d>div').length===2);
  t('one reading of hourly statistics, the days drawn',ws.filter(m=>m.type==='recorder/statistics_during_period').length===1&&sr.querySelectorAll('.roc-ap .pq>div').length===14&&/dnes 0,20 kWh/.test(q('[data-pc="u"]').textContent),q('[data-pc="u"]').textContent);
  q('[data-ap="btn"]').click();t('a button of his own is pressed',calls.join()==='button.press button.sleep');calls.length=0;
  q('[data-ap="power"]').click();const a=q('[data-ap="power"]').textContent,n=calls.length;q('[data-ap="power"]').click();
  t('shutting down asks once more',a==='Opravdu vypnout?'&&n===0&&calls.join()==='button.press button.sd'&&/se vypíná/.test(q('[data-ap-h]').textContent)&&q('[data-ap="power"]').disabled,[a,calls]);calls.length=0;
  if(SRC){const h=()=>[...sr.querySelectorAll('.roc-ap h4')].map(e=>e.textContent);t('the heading of the switches',h().includes('Obrazovky'));c._config.sections[0].computer.screens_title='Elektřina';await set(Object.assign({},ON));t('8.27.0: screens_title gives it another one',h().includes('Elektřina')&&!h().includes('Obrazovky'),h());delete c._config.sections[0].computer.screens_title;}
  await set(OFF);if(SRC)t('off: the start, no load, the screens stay',/je vypnutý/.test(q('[data-ap-h]').textContent)&&q('[data-ap="power"]').textContent==='Zapnout'&&!q('.pc-l')&&!!q('[data-ct="toggle"]'),q('[data-ap-h]').textContent);
  if(SRC){q('[data-ap="power"]').click();t('it starts at once',calls.join()==='button.press button.wol'&&/se zapíná/.test(q('[data-ap-h]').textContent));calls.length=0;
    q('[data-ct="toggle"]').click();t('a screen is switched',calls.join()==='homeassistant.turn_off switch.o'&&q('[data-ct="toggle"]').getAttribute('aria-checked')==='false');}
  c.remove();console.log(bad?bad+' COMPUTER TEST(S) FAILED':'all computer tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
