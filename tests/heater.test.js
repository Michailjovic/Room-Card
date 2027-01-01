#!/usr/bin/env node
// A water heater on the photo (8.28.0, src/core/89-water-heater.js): what it shows, worked out from the states.
// Usage: node tests/heater.test.js [path/to/room-overlay-card.js]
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
const st=(s,a)=>({state:String(s),attributes:a||{}}),NOW=new Date(2027,0,1,17).getTime();
const C={entity:'water_heater.b',low:38,full:53,heating:'binary_sensor.h',heat_pump:true,power:'sensor.p',showers:'sensor.s',ready:'sensor.r',hygiene:'binary_sensor.l',errors:'sensor.e',drawing:{entity:'sensor.hum',operator:'>',value:60}};
const S=()=>({'water_heater.b':st('GREEN',{current_temperature:50,temperature:40}),'binary_sensor.h':st('off'),'sensor.p':st('0.003',{unit_of_measurement:'kW'}),'sensor.s':st(3),'sensor.r':st(new Date(2027,0,1,18,40).toISOString()),'binary_sensor.l':st('off'),'sensor.e':st(0),'sensor.hum':st(45)});
if(SRC){
  const M=(o,c,lang,unit)=>w.eval('rocWhModel')(Object.assign({},C,c||{}),Object.assign(S(),o||{}),lang||'cs',NOW,unit||'°C');
  let m=M();t('it only stands: the temperature, its share of hot water, the showers, nothing about heating',m.num==='50'&&Math.abs(m.f-.8)<1e-9&&m.sh===3&&!m.on&&!m.hp&&!m.el&&m.note===''&&!m.draw,m);
  m=M({'binary_sensor.h':st('on'),'sensor.p':st('0.204',{unit_of_measurement:'kW'})});t('the heat pump alone: coil and fan, no rod, until when',m.on&&m.hp&&!m.el&&m.note==='do 18:40',m);
  m=M({'binary_sensor.h':st('on'),'sensor.p':st('1.45',{unit_of_measurement:'kW'})});t('much power: the rod heats too',m.hp&&m.el,m);
  m=M({'binary_sensor.h':st('on')},{heat_pump:undefined});t('without a heat pump it is the rod that heats',!m.hp&&m.el&&!m.pump,m);
  m=M({'water_heater.b':st('heating',{current_temperature:50})},{heating:undefined});t('without a sensor the water heater says itself that it heats',m.on,m);
  m=M({'water_heater.b':st('GREEN',{current_temperature:30})});t('colder than `low`: no hot water, never less',m.f===0,m);
  m=M({'water_heater.b':st('GREEN',{current_temperature:65}),'binary_sensor.l':st('on')});t('hotter than `full`: all of it, never more; the cleaning is told',m.f===1&&m.hyg,m);
  m=M({'sensor.hum':st(72)});t('somebody takes hot water',m.draw,m);m=M({'sensor.hum':st(72),'binary_sensor.h':st('on')});t('…not while it heats',!m.draw,m);
  m=M({'sensor.e':st(2)});t('a fault is said',m.err&&m.note==='porucha',m);m=M({'sensor.e':st(1)},null,'de');t('…in English where there is no translation',m.note==='fault',m.note);
  m=M({'water_heater.b':st('unavailable')});t('no answer: a dash, no water level, no drops',m.na&&m.num==='–'&&m.f===0&&m.sh===null,m);
  m=M({'sensor.r':st(new Date(2027,0,1,16).toISOString()),'binary_sensor.h':st('on')});t('a time that has passed is not said',m.note==='',m.note);
  m=M({'water_heater.b':st('eco',{current_temperature:122})},{low:100,full:127},'en','°F');t('Fahrenheit: shown as it is, the picture counts in Celsius',m.num==='122'&&Math.abs(m.T-50)<1e-9&&Math.abs(m.f-22/27)<1e-9,m);
  m=M({'sensor.t':st('47.6',{unit_of_measurement:'°C'})},{entity:'sensor.t'});t('a plain temperature sensor will do',m.num==='48'&&!m.na,m);
  const sp=w.eval('rocWhSpot');t('a place is three numbers',JSON.stringify(sp(['118.7',16,12]))==='[118.7,16,12]'&&sp([1,2])===null&&sp([1,2,0])===null&&sp('x')===null);
}
(async()=>{
  const e=w.document.createElement('room-water-heater');let er='';try{e.setConfig({entity:'water_heater.b',dial:[1,2]});}catch(x){er=x.message;}t('a wrong place is refused with its name',/`dial` is \[x, y, radius\]/.test(er),er);
  e.setConfig(C);e.hass={language:'cs',locale:{language:'cs'},states:S(),config:{unit_system:{temperature:'°C'}}};w.document.body.appendChild(e);await new Promise(r=>setTimeout(r,20));
  t('it says its state to a screen reader',e.shadowRoot.querySelector('canvas').getAttribute('aria-label')==='50 °',e.shadowRoot.querySelector('canvas').getAttribute('aria-label'));
  e.remove();t('leaving the page stops it',!e._raf&&!e._vis&&!e._io);
  console.log(bad?bad+' HEATER TEST(S) FAILED':'all water heater tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
