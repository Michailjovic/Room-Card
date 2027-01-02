#!/usr/bin/env node
// The living room and the bathroom (8.34.0): what the mirror, the rings, the chair, the caption (89-living.js), the fog, the shower and
// the toothbrush (89-bathroom.js) make of the states. The three showers are real ones, one value every half a minute.
// Usage: node tests/living.test.js [path/to/room-overlay-card.js]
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
const SHOWERS=['50 50 50 50 50 50 49 49 49 49 49 49 49 49 49 50 50 50 50 50 50 50 50 50 50 50 50 50 50 55 68 74 79 84 87 89 90 89 91 89 86 83 79 77 75 74 72 71 69 68 66 65 64 63 64 64 64 64 64 64 63 63 61 61 60 59 58 57 57 56 56 55 55 55 54 54 54 54 53 53 53 53 52 52 52 52 51 51 51 51 51 51 50 50 50 50 50 50 50 50 50 50 50 49 49 49 49 49 49 49 49 49 49 49 49 49 49 49 50 50 50 51 51 51 51 52 52 52 52 52',
  '48 48 48 48 48 48 48 48 48 48 48 48 47 47 47 47 46 46 45 45 46 46 46 46 46 46 46 46 46 47 59 56 68 78 82 84 84 83 81 82 81 82 81 79 79 78 78 76 74 75 74 75 75 75 74 74 74 75 73 73 73 72 72 71 73 71 71 70 69 69 69 69 68 69 69 69 68 69 68 67 68 67 67 67 66 67 66 66 66 67 66 66 66 66 65 66 65 66 66 66 66 66 65 65 65 64 65 65 65 64 65 64 64 65 64 64 64 64 63 63 63 63 63 62 62 62 62 61 61 60',
  '50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 49 50 49 49 49 50 49 50 50 50 50 50 51 54 66 75 84 88 90 92 92 90 88 85 84 82 81 80 79 78 76 75 74 73 72 71 70 69 69 67 66 65 64 64 63 62 62 62 62 61 61 60 60 60 60 59 58 58 58 57 57 57 56 56 56 55 55 55 55 54 54 54 54 54 53 53 53 53 53 53 53 52 52 52 52 52 51 51 51 51 51 51 51 51 51 51 50 50 50 50 50 50 50 50 50 50 50 49 49 49 49 49 49 49'].map(s=>s.split(' ').map(Number));
if(SRC){
  // ---- the shower ----
  const find=w.eval('rocShFind');
  SHOWERS.forEach((v,n)=>{
    const R=v.map((x,i)=>[NOW+i*3e4,x]),seen=[];let on=0;
    R.forEach((p,i)=>{const o=find(R.slice(0,i+1),p[0],8,4),k=o?o.from+'/'+o.to:'';if(o&&!o.to)on++;if(k&&seen[seen.length-1]!==k)seen.push(k);});
    const f=find(R,R[R.length-1][0],8,4),m=(f.to-f.from)/6e4;
    t('a real shower '+(n+1)+': found once, '+m+' min, seen at once',seen.length<=3&&new Set(seen.map(k=>k.split('/')[0])).size===1&&m>=2&&m<=9&&on>=6&&R[v.findIndex((x,i)=>i>5&&x>v[i-1]+4)][0]-f.from<=12e4,[seen.length,m,on]);});
  t('a slow rise is no shower',find(Array.from({length:120},(_,i)=>[NOW+i*6e4,48+i*.2]),NOW+2*H,8,4)===null);t('nothing measured',find([],NOW,8,4)===null&&find(null,NOW,8,4)===null);
  {const two=SHOWERS[2].concat(SHOWERS[0]).map((x,i)=>[NOW+i*3e4,x]),o=find(two,two[two.length-1][0],8,4);t('the second one of two',o&&o.to>0&&o.from>two[SHOWERS[2].length][0],o&&(o.from-NOW)/3e4);}
  {const big=Array.from({length:4000},(_,i)=>[NOW+i*1800,48+(i%7)*.1]),a=Date.now();for(let i=0;i<50;i++)find(big,NOW+2*H,8,4);t('quick with thousands of values',Date.now()-a<1500,Date.now()-a);}
  const SH=(c,S,f,since)=>w.eval('rocShModel')(Object.assign({humidity:'sensor.h'},c),S,'cs',NOW,'',false,f,since);
  let m=SH({},{'sensor.h':st(88)},{from:NOW-6.2*MIN,to:0});t('it runs: how long, and steam',m.run&&m.txt==='6 min'&&m.steam===1&&m.say==='sprcha běží 6 min'&&m.until>NOW&&m.until<=NOW+MIN,m);
  m=SH({},{'sensor.h':st(70)},{from:NOW-20*MIN,to:NOW-12*MIN});t('over: only the steam is left',!m.run&&m.txt===''&&m.steam>.3&&m.steam<.6&&!m.na,m);t('dry again: nothing',SH({},{'sensor.h':st(50)},null).na);
  m=SH({when:{entity:'binary_sensor.flow',state:'on'}},{'binary_sensor.flow':st('on'),'sensor.h':st(50)},null,NOW-3*MIN);t('with a sensor of its own',m.run&&m.txt==='3 min'&&m.steam===.45,m);t('no answer',SH({},{'sensor.h':st('unavailable')},null).na);
  // ---- the fog ----
  const FG=(h,c,x)=>w.eval('rocFgModel')(Object.assign({humidity:'sensor.h',light:'switch.m'},c),Object.assign({'sensor.h':st(h)},x),'cs',NOW,'',false);
  m=FG(91.4,null,{'switch.m':st('on')});t('the mirror is fogged, lit, the humidity in it',m.a===1&&m.txt==='91'&&m.lit&&m.say==='zrcadlo je zamlžené, 91 %',m);m=FG(64);t('a little fog, no writing yet',m.a>0&&m.a<.3&&m.txt==='',m);t('clear',FG(55).na&&FG('unknown').na);t('fog without the number',FG(91,{number:false}).txt===''&&FG(91,{from:95,to:99}).na);
  // ---- the toothbrush ----
  const TB=(S,c,now,mem)=>w.eval('rocTbModel')(Object.assign({brushes:['sensor.a',{entity:'sensor.b',name:'Eva',pressure:'sensor.p'}]},c),S,'cs',now||NOW,'',false,mem||{});
  m=TB({'sensor.a':st('selection_menu',{},24000),'sensor.b':st('charging')});t('it left the charger 24 s ago',m.on&&m.txt==='1:36'&&m.p===.2&&m.n===4&&m.until>NOW&&m.say==='čistí se zuby, zbývá 1:36',m);
  {const M={};TB({'sensor.a':st('initializing',{},500)},null,NOW,M);TB({'sensor.a':st('selection_menu')},null,NOW+3000,M);TB({'sensor.a':st('idle')},null,NOW+9000,M);m=TB({'sensor.a':st('running')},null,NOW+12000,M);t('another state of it does not start it again',m.txt==='1:48',m);
    TB({'sensor.a':st('charging')},null,NOW+20000,M);t('back in the charger: gone',TB({'sensor.a':st('charging')},null,NOW+20000,M).na&&!Object.keys(M).length);}
  {const M={};TB({'sensor.a':st('running')},null,NOW,M);t('left lying about: gone by itself',TB({'sensor.a':st('running')},null,NOW+122000,M).done&&TB({'sensor.a':st('running')},null,NOW+130000,M).na);}
  m=TB({'sensor.a':st('running',{},60000),'sensor.b':st('running',{},10000),'sensor.p':st('high')});t('two people: who picked it up last',m.name==='Eva'&&m.txt==='1:50'&&m.hard&&m.say==='Eva: moc velký tlak',m);t('nobody brushes',TB({}).na&&TB({'sensor.a':st('unavailable')}).na);
  // ---- the rings, the chair, the caption ----
  m=w.eval('rocRgModel')({rings:['sensor.pc_cpu',{entity:'sensor.g',name:'Graf',max:200}]},{'sensor.pc_cpu':st(37.6),'sensor.g':st(50)},'cs',NOW,'',false);t('the rings',m.l.length===2&&m.l[0].n==='CPU'&&m.l[0].t==='38'&&m.l[1].n==='Graf'&&m.l[1].v===.25,m);
  t('the computer is off: no rings',w.eval('rocRgModel')({rings:['sensor.c']},{'sensor.c':st('unavailable')},'cs',NOW,'',false).na);
  const CR=(s,p)=>w.eval('rocCrModel')({switch:'switch.k',power:'sensor.k'},{'switch.k':st(s),'sensor.k':st(p,W)},'cs',NOW,'',false).st;t('the chair: off, on, a massage over 50 W',CR('off',0)==='off'&&CR('on',4)!=='work'&&CR('on',4)!=='off'&&CR('on',68)==='work',[CR('off',0),CR('on',4),CR('on',68)]);
  const CP=(s,c,ago)=>w.eval('rocCpModel')(Object.assign({entity:'sensor.m'},c),{'sensor.m':st(s)},'cs',NOW,'',false,NOW-(ago||0));
  t('the caption: for 12 s',CP('Dolby Atmos').txt==='Dolby Atmos'&&!CP('Dolby Atmos').na&&CP('Dolby Atmos',null,13000).na&&!CP('Dolby Atmos',{hold:0},9e6).na&&CP('off').na);
  t('its own short name, whatever the spaces',CP('Dolby Audio - DD +   + Neural:X',{names:{'dolby audio - DD + + Neural:X':'Dolby'}}).txt==='Dolby'&&CP('Direct',{names:{Direct:''}}).na);
  const LN=w.eval('rocCpLines');t('a long one shrinks, or takes two lines when that is larger',LN('Dolby Atmos',300,34).l.length===1&&LN('Dolby Audio - DD + + Neural:X',200,40).l.join('|')==='Dolby Audio|DD + + Neural:X'&&LN('Auro 3D',300,34).l.length===1,LN('Dolby Audio - DD + + Neural:X',200,40));
  // ---- the mirror ----
  const box=(l,t,w,h,x)=>Object.assign({left:l+'%',top:t+'%',width:w+'%',height:h+'%'},x),V={elements:[box(40,20,20,30,{id:'win',card:{type:'custom:room-weather-window'}}),box(0,0,5,5,{id:'x',card:{type:'tile'}})],blinds:[box(40,20,20,30,{id:'b',entity:'cover.a',control:{},tap_action:{}}),box(30,10,40,60,{id:'s',entity:'cover.s',blind_type:'screen'}),box(80,20,10,20,{id:'far',entity:'cover.f'})]};
  m=w.eval('rocMiStage')(V);t('the mirror: the window with all that hangs in front of it',m.stage.l===30&&m.stage.w===40&&m.blinds.length===2&&m.elements.length===1&&!m.blinds[0].control&&!m.blinds[0].tap_action&&Math.abs(m.win.l-.25)<1e-6,m);t('only what it is told to show',w.eval('rocMiStage')(V,['win','b']).blinds.length===1);t('a room without a window',w.eval('rocMiStage')({elements:[],blinds:[]})===null);
}
for(const[n,c]of[['room-mirror',{window:[[1,2]]}],['room-rings',{rings:[{}]}],['room-chair',{head:[1]}],['room-fog',{number:[1,2]}],['room-shower',{head:'x'}],['room-shower',{display:[1]}],['room-toothbrush',{cup:[1]}],['room-weather-window',{light_only:'yes'}]]){let e='';try{w.document.createElement(n).setConfig(c);}catch(x){e=x.message;}t(n+' says what is wrong: '+Object.keys(c)[0],e.indexOf(n+': `'+Object.keys(c)[0])===0,e);}
console.log(bad?bad+' LIVING ROOM / BATHROOM TEST(S) FAILED':'all living room and bathroom tests passed');process.exit(bad?1:0);
