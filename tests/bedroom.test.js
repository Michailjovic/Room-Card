#!/usr/bin/env node
// The bedroom (8.33.0): a TV before its timer turns it off (src/core/87-tv.js), the charger and its panel (79-charger.js), the
// dehumidifier on the photo (89-bedroom.js), worked out from the states.
// Usage: node tests/bedroom.test.js [path/to/room-overlay-card.js]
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
const NOW=new Date(2027,0,2,12).getTime(),MIN=6e4,H=36e5,st=(s,a,ago)=>({state:String(s),attributes:a||{},last_changed:new Date(NOW-(ago||0)).toISOString()}),W={unit_of_measurement:'W'};
if(SRC){
  // ---- the TV ----
  const C={when:{entity:'media_player.tv',state:['on','paused','playing']},off_timer:{entity:'timer.a',after:120}},O=(S,c)=>w.eval('rocTvOff')(Object.assign({},C,c),S,NOW),run=(left,d)=>st('active',{duration:d||'0:05:00',finishes_at:new Date(NOW+left).toISOString()});
  let m=O({'timer.a':run(3*MIN)});t('a timer runs: what is left, with the wait after it',m.left===5*MIN&&m.all===7*MIN&&m.run,m);t('no timer: nothing',O({'timer.a':st('idle',{duration:'0:05:00'})})===null&&O({})===null&&w.eval('rocTvOff')({},{},NOW)===null);
  const F=(s,ago)=>({'timer.a':st('idle',{duration:'0:05:00',last_transition:s},ago),'media_player.tv':st('paused')});m=O(F('finished',30000));t('the timer is over, the TV still waits',m&&m.left===90000,m);t('…and then it is over',O(F('finished',121000))===null);t('a timer that was cancelled: nothing',O(F('cancelled',5000))===null);
  t('something plays again: nothing',O(Object.assign(F('finished',30000),{'media_player.tv':st('playing')}))===null);t('without `after` nothing follows the timer',O(F('finished',3000),{off_timer:'timer.a'})===null);
  m=O({'timer.a':run(3*MIN),'timer.b':run(MIN,'0:50:00')},{off_timer:[{entity:'timer.a',after:120},'timer.b']});t('of two the soonest counts',m.left===MIN&&m.all===50*MIN,m);m=O({'timer.a':st('paused',{duration:'0:05:00',remaining:'0:02:00'})});t('a paused timer stands still',m.left===4*MIN&&!m.run,m);
  const D=(l,a)=>w.eval('rocTvDark')({left:l,all:a});t('it grows dark as the time runs out',D(7*MIN,7*MIN)===0&&Math.abs(D(3.5*MIN,7*MIN)-.4)<.001&&D(1,7*MIN)>.79);t('a long timer only in its last ten minutes',D(40*MIN,50*MIN)===0&&D(11*MIN,50*MIN)===0&&Math.abs(D(5*MIN,50*MIN)-.4)<.001);

  // ---- the charger on the photo ----
  const P={switch:'switch.c',power:'sensor.c'},CH=(s,p,c)=>w.eval('rocChModel')(Object.assign({},P,c),{'switch.c':st(s),'sensor.c':st(p,W)},'cs',NOW,'',false);
  m=CH('on',42.4);t('it charges',m.st==='charge'&&m.txt==='42 W'&&m.say==='nabíjí se, 42 W'&&!m.na,m);t('nothing on it: the photo stays alone',CH('on',2.7).na);t('the plug is off: amber',CH('off',0).st==='wait'&&CH('off',0).txt==='');t('`waiting: false`',CH('off',0,{waiting:false}).na);t('`above`',CH('on',2.7,{above:2}).st==='charge'&&CH('on',42,{above:50}).na);t('no answer',CH('unavailable',0).na);
  t('only a meter, in kW',w.eval('rocChModel')({power:'sensor.c'},{'sensor.c':st(.05,{unit_of_measurement:'kW'})},'en',NOW,'',false).txt==='50 W');

  // ---- its panel ----
  const G=(s,p,tar,hist,lang,pend)=>w.eval('rocCgModel')(lang||'cs',Object.assign({until:'tariff'},P),{'switch.c':st(s),'sensor.c':st(p,W)},NOW,tar,hist,pend),LO={high:false,until:NOW+2*H},HI={high:true,until:NOW+45*MIN},row=(ago,v)=>[NOW-ago*MIN,v,5*MIN];
  const R=w.eval('rocCgRuns')([row(60,40),row(55,40),row(50,2),row(45,40),row(20,2),row(10,40),row(5,40)],8);t('a short pause belongs to a charge, a long one does not',R.length===2&&R[0].a===NOW-60*MIN&&R[0].b===NOW-40*MIN&&Math.abs(R[1].k-40*10*MIN/36e8)<1e-9,R);
  m=G('on',42,LO,{rows:[row(15,40),row(10,40),row(5,40)]});t('charging: since when, how much, and when it turns off',m.head==='Nabíjí se'&&m.line==='Od 11:45, zatím 0,01 kWh'&&m.hint==='Vypne se sama ve 14:00.'&&m.btn.to==='off'&&m.btn.text==='Vypnout'&&m.watts==='42 W'&&m.msg==='',m);
  m=G('on',2,LO,{rows:[row(65,40),row(60,1)],last:0});t('nothing charges: when it last did',m.head==='Nic se nenabíjí'&&m.msg==='Naposledy se nabíjelo v 11:00.',m);m=G('on',2,LO,{rows:[row(20*60,40),row(3,6)],last:NOW-H});t('…and yesterday; turning the plug on is no charging',m.msg==='Naposledy se nabíjelo včera v 16:05.',m);m=G('on',2,LO,{rows:[],last:NOW-3*24*H});t('…longer ago only the day is known',/^Naposledy se nabíjelo \S+ 30\. 12\.$/.test(m.msg),m);
  m=G('off',0,HI,null);t('off in the high tariff: it waits, and can charge now',m.kind==='wait'&&m.hint==='Teď je drahý proud. Zapne se sama ve 12:45.'&&m.btn.text==='Nabíjet hned',m);m=G('on',42,HI,null);t('on in the high tariff',m.hint==='Vypne se sama, až skončí příští levný proud.',m);
  m=G('off',0,LO,null);t('turned off in the low tariff',m.kind==='off'&&m.hint==='Zapne se sama s dalším levným proudem.'&&m.btn.text==='Zapnout',m);m=G('off',0,null,null);t('no tariff known: no promise',m.hint===''&&m.kind==='off',m);t('what was just asked for shows at once',G('off',0,LO,null,'cs',true).on&&G('off',0,LO,null,'cs',true).btn.to==='off');
  m=G('unavailable',0,LO,null);t('no answer: no button',m.kind==='na'&&m.btn===null,m);m=G('on',0,LO,{rows:[],days:[{v:.5},{v:NaN},{v:.25}]},'en');t('the days',m.kv.map(x=>x.join(' ')).join()==='Today 0.25 kWh,Last 14 days 0.75 kWh',m.kv);
  const pic=w.eval('rocCgPic')('cs',[row(20,40),row(15,40),row(10,0),row(5,0)],[[NOW-10*MIN,NOW]],NOW-24*H,NOW,600,220);t('the day: a line, and the time it was off',/class="cg-o"/.test(pic.h)&&/<path d="M/.test(pic.h)&&!/NaN/.test(pic.h),pic.h.slice(0,200));t('no history: no picture',w.eval('rocCgPic')('cs',[],[],NOW-24*H,NOW,600,220)===null);

  // ---- the dehumidifier ----
  const Q=(s,x,c,now)=>w.eval('rocDhModel')(Object.assign({entity:'humidifier.d',humidity:'sensor.h',tank:'binary_sensor.t',defrost:'binary_sensor.f',fault:'binary_sensor.p'},c),Object.assign({'humidifier.d':st(s,{current_humidity:70}),'sensor.h':st(49.3)},x),'cs',now||NOW,'',false);
  m=Q('on');t('it dries: the humidity of the room',m.st==='run'&&m.txt==='49 %'&&m.say==='vysouší, vlhkost 49 %',m);t('off: it stays there, dim',Q('off').st==='idle'&&Q('off').txt==='49 %'&&!Q('off').na);t('`idle: false`',Q('off',null,{idle:false}).na);t('its own humidity',Q('on',null,{humidity:undefined}).txt==='70 %');
  const a=Q('off',{'binary_sensor.t':st('on')}),b=Q('off',{'binary_sensor.t':st('on')},null,NOW+4000);t('a full tank is red, also when it is off, and takes turns with the humidity',a.st==='full'&&[a.txt,b.txt].sort().join()==='49 %,plná'&&a.until>NOW,[a,b]);t('it defrosts, a fault',Q('on',{'binary_sensor.f':st('on')}).st==='ice'&&Q('on',{'binary_sensor.p':st('on')}).st==='err');t('no answer',Q('unavailable').na);
}
for(const[n,c]of[['room-charger',{ring:[1,2]}],['room-charger',{display:[[0,0]]}],['room-dehumidifier',{air:'x'}],['room-dehumidifier',{display:[1]}],['room-tv-screen',{off_timer:[{}]}]]){let e='';try{w.document.createElement(n).setConfig(c);}catch(x){e=x.message;}t(n+' says what is wrong: '+Object.keys(c)[0],e.indexOf(n+': `'+Object.keys(c)[0])===0,e);}
console.log(bad?bad+' BEDROOM TEST(S) FAILED':'all bedroom tests passed');process.exit(bad?1:0);
