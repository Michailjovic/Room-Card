#!/usr/bin/env node
// The weather panel and any card in the wide panel (8.14.0, src/core/79-weather.js).
// Usage: node tests/weather.test.js [path/to/room-overlay-card.js]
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
const P=n=>w.eval(n),h0=new Date();h0.setMinutes(0,0,0);const N=Date.now(),hr=(i,x)=>Object.assign({datetime:new Date(h0.getTime()+i*36e5).toISOString(),condition:'cloudy',temperature:5+i%4,precipitation:0,precipitation_probability:10},x);
const dy=(i,x)=>{const d=new Date();d.setDate(d.getDate()+i);d.setHours(7,0,0,0);return Object.assign({datetime:d.toISOString(),condition:'cloudy',temperature:8+i,templow:2+i,precipitation:0,wind_gust_speed:20},x);};
if(SRC){
  const H=(l)=>P('rocWeHours')(l,N),R=P('rocWeRain');
  t('the hours start with this one, a day of them',H([hr(-3),hr(-1)].concat(Array.from({length:40},(_,i)=>hr(i)))).length===25&&H([hr(-3),hr(0),hr(1)])[0].t===h0.getTime());
  t('the days start with today',P('rocWeDays')([dy(-1),dy(0),dy(1),dy(2)],N,2).length===2&&new Date(P('rocWeDays')([dy(-1),dy(0),dy(1)],N,2)[0].t).toDateString()===new Date().toDateString());
  t('dry: also with a drizzle that no one notices',R(H([hr(0),hr(1,{precipitation:.08}),hr(2)]))===null);
  let r=R(H([hr(0),hr(1,{precipitation:.5,condition:'rainy'}),hr(2,{precipitation:1,condition:'rainy'}),hr(3)]));t('rain: from when to when, how much',r.a===h0.getTime()+36e5&&r.b===h0.getTime()+3*36e5&&r.mm===1.5&&!r.gaps&&!r.snow,r);
  r=R(H([hr(0,{precipitation:1,condition:'snowy'}),hr(1),hr(2,{precipitation:1,condition:'snowy-rainy'})]));t('snow with a break',r.gaps&&r.snow,r);
  t('icons are Home Assistant\'s, the night has its own',P('rocWeIcon')('partlycloudy')==='mdi:weather-partly-cloudy'&&P('rocWeIcon')('sunny',true)==='mdi:weather-night'&&P('rocWeIcon')('what')==='mdi:weather-cloudy');
  const n=P('rocWeNights')({attributes:{next_rising:new Date(N+15*36e5).toISOString(),next_setting:new Date(N+36e5).toISOString()}},N,N+24*36e5);t('one night in a day',n.length===1&&Math.abs(n[0][0]-N-36e5)<1000&&Math.abs(n[0][1]-N-15*36e5)<1000,n);
  const n2=P('rocWeNights')({attributes:{next_rising:new Date(N+5*36e5).toISOString(),next_setting:new Date(N+14*36e5).toISOString()}},N,N+24*36e5);t('…at night: the rest of this one and the beginning of the next',n2.length===2&&n2[0][0]===N&&n2[1][1]===N+24*36e5,n2);
  const C=P('rocWeChart')('cs',H(Array.from({length:25},(_,i)=>hr(i,{precipitation:i===5?2:0}))),n,'mm');t('the line: no invented number, the rain where it falls',!/NaN|undefined/.test(C)&&(C.match(/<ha-icon/g)||[]).length===8&&/2,0/.test(C),C.slice(0,200));
  t('…the same temperature all day does not break it',!/NaN|Infinity/.test(P('rocWeChart')('cs',H([hr(0,{temperature:5}),hr(1,{temperature:5}),hr(2,{temperature:5})]),[],'mm')));
  const Dd=P('rocWeDayRows')('cs',P('rocWeDays')([dy(0),dy(1,{precipitation:4,wind_gust_speed:76}),dy(2,{templow:null})],N,8),N,{wind:'km/h',rain:'mm'});t('the days: today, rain, strong gusts, a missing low',/Dnes/.test(Dd)&&/4,0.mm, nárazy 76 km\/h/.test(Dd)&&!/NaN|undefined/.test(Dd),Dd);
}
const flush=n=>new Promise(r=>setTimeout(r,n||40));
(async()=>{
  let gone=0,made=0;const subs=[],hs=[];w.customElements.define('test-wide-card',class extends w.HTMLElement{constructor(){super();made++;}setConfig(c){this.c=c;}set hass(h){hs.push(h);}});
  const S={'weather.a':{state:'cloudy',attributes:{temperature:6.8,apparent_temperature:4,humidity:88,pressure:1026.6,pressure_unit:'hPa',wind_speed:2,wind_speed_unit:'km/h',supported_features:3,temperature_unit:'°C',precipitation_unit:'mm'}},'weather.b':{state:'sunny',attributes:{temperature:1,supported_features:1}},'sun.sun':{state:'above_horizon',attributes:{next_rising:new Date(N+15*36e5).toISOString(),next_setting:new Date(N+36e5).toISOString(),elevation:10}}};let warn='';
  const H=()=>({language:'cs',locale:{language:'cs'},user:{name:'t'},states:Object.assign({},S),callService(){return Promise.resolve();},callWS(){return Promise.resolve({});},connection:{subscribeMessage(cb,m){subs.push(m);if(m.type==='weather/subscribe_forecast')setTimeout(()=>cb({forecast:m.forecast_type==='daily'?[dy(0),dy(1,{condition:'rainy'})]:Array.from({length:30},(_,i)=>hr(i,{temperature:i-3}))}),1);if(m.type==='render_template')setTimeout(()=>cb({result:/warn/.test(m.template)?warn:'Mlhy.\nČHMÚ'}),1);return Promise.resolve(()=>{gone++;});}}});
  const c=w.document.createElement('room-overlay-card');
  c.setConfig({type:'custom:room-overlay-card',layout:{height:'fill'},sections:[{id:'wx',title:'Počasí',weather:{entity:'weather.a',text:'{{ text }}',warning:'{{ warn }}',info:[{name:'Měsíc',value:'couvá'}]}},{id:'wb',weather:{entity:'weather.b'}},{id:'el',title:'Elektřina',wide:true,card:{type:'custom:test-wide-card'}}],
    rooms:[{id:'ov',overview:{weather:{entity:'weather.a',forecast:0,tap_action:{action:'open-section',section:'wx'}}}},{id:'a',name:'A',base_image:'/a.jpg'}]});
  c.hass=H();w.document.body.appendChild(c);await flush();c.hass=H();await flush();
  const sr=c.shadowRoot,q=x=>sr.querySelector(x),n0=subs.length,g0=gone;
  c._openSection('wx');await flush(60);
  t('the panel says today, then tomorrow',/^Dnes 2° až 8°, zataženo/.test(q('[data-ap-h]').textContent)&&/^Zítra 3° až 9°, déšť\./.test(q('[data-ap-x]').textContent),[q('[data-ap-h]').textContent,q('[data-ap-x]').textContent]);
  t('both forecasts and two templates, only now',subs.length-n0===4&&subs.slice(n0).filter(m=>m.type==='weather/subscribe_forecast').map(m=>m.forecast_type).sort().join()==='daily,hourly',subs.slice(n0));
  t('the values now, a row of his own',/6,8°/.test(q('[data-we="t"]').textContent)&&/Vlhkost88/.test(q('[data-we="n"]').textContent)&&/Měsíccouvá/.test(q('[data-we="n"]').textContent)&&!/UV/.test(q('[data-we="n"]').textContent));
  t('the hours, frost, the text',!!q('[data-we="h"] svg path')&&/nemá pršet ani sněžit\. Bude mrznout, až/.test(q('[data-we="h"]').textContent)&&/Mlhy\./.test(q('[data-we="h"]').textContent),q('[data-we="h"]').textContent);
  t('no warning: no empty strip',q('[data-we="w"]').hidden);
  q('.roc-ap [data-ap="close"]').click();await flush();t('closing ends the reading',!c._ap&&gone-g0===4,gone-g0);
  warn='Silný vítr';c._openSection('wx');await flush(60);t('a warning stands on top',!q('[data-we="w"]').hidden&&/Silný vítr/.test(q('[data-we="w"]').textContent));
  c._openSection('wb');await flush(60);t('an entity without hours still shows the days',/nemá předpověď/.test(q('[data-we="h"]').textContent)&&q('[data-we="d"]').querySelectorAll('.we-ds>div').length===2,q('[data-we="h"]').textContent);
  const m0=made;c._openSection('el');await flush(200);t('any card in the wide panel, made when it opens',!!q('.roc-ws-card test-wide-card')&&made===m0+1&&q('[data-ap-h]').textContent==='Elektřina'&&hs.length>0,[made-m0,hs.length]);
  const k=hs.length;c.hass=H();await flush();t('…it gets every state',hs.length>k);
  q('.roc-ap [data-ap="close"]').click();const k2=hs.length;c.hass=H();await flush();t('…and none once it is closed',!q('test-wide-card')&&hs.length===k2);
  c.remove();console.log(bad?bad+' WEATHER TEST(S) FAILED':'all weather tests passed');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
