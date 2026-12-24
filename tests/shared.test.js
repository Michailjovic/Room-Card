#!/usr/bin/env node
/**
 * Shared actions and the return to the overview (v8.5.0) — jsdom.
 * Usage: node tests/shared.test.js [path-to-card.js]
 */
'use strict';
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.log('jsdom not installed - skipping (npm i -D jsdom)');process.exit(0);}
const fs=require('fs');
const path=require('path');
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;
w.innerWidth=1280;w.innerHeight=800;
w.requestIdleCallback=f=>setTimeout(f,0);
const warns=[];w.console.warn=(...a)=>warns.push(a.join(' '));
const real=w.setTimeout.bind(w);
w.eval(fs.readFileSync(process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),'utf8'));
let fails=0;const t=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':'\n     '+x));if(!c)fails++;};
const sleep=ms=>new Promise(r=>real(r,ms));
const calls=[];
const S0={'light.a':{state:'on',attributes:{}},'switch.x':{state:'off',attributes:{}},'media_player.tv':{state:'playing',attributes:{}},'climate.a':{state:'heat',attributes:{}}};
const hass=s=>({states:Object.assign({},S0,s),user:{name:'x'},callService(d,sv,data){calls.push(d+'.'+sv+' '+JSON.stringify(data));return Promise.resolve();},callWS(){return Promise.resolve({});}});
const CFG=o=>Object.assign({type:'custom:room-overlay-card',url_sync:false,haptic:false,
  actions:[{id:'tv',name:'TV',do:{condition:{entity:'switch.x',state:'on'},then:{action:'more-info',entity:'media_player.tv'},else:{action:'shared',id:'on'}}},
    {id:'on',do:{action:'perform-action',perform_action:'switch.turn_on',data:{a:1}}},{id:'ring',do:{action:'shared',id:'ring'}},{id:'own',do:{action:'toggle'}},{id:'sec',do:{action:'open-section',section:'s'}}],
  sections:[{id:'s',title:'S',tiles:[{entity:'light.a',active_state:'on'}]}],
  rooms:[{id:'ov',overview:{transition:'none'}},
    {id:'a',base_image:'/a.png',zones:[{id:'z1',top:'0%',left:'0%',width:'10%',height:'10%',tap_action:{action:'shared',id:'tv'}},{id:'z2',top:'0%',left:'20%',width:'10%',height:'10%',entity:'light.a',tap_action:{action:'shared',id:'own'}},
      {id:'z3',top:'0%',left:'40%',width:'10%',height:'10%',tap_action:{action:'shared',id:'on',confirmation:{text:'Sure?'}}},{id:'z4',top:'0%',left:'60%',width:'10%',height:'10%',tap_action:{action:'shared',id:'ring'}},{id:'z5',top:'0%',left:'80%',width:'10%',height:'10%',tap_action:{action:'shared',id:'nope'}}],
      icons:[{id:'i1',icon:'mdi:x',top:'50%',left:'50%',tap_action:{action:'shared',id:'sec'}}]},
    {id:'b',base_image:'/b.png'}]},o||{});
const mk=async(o,ri,s)=>{const e=w.document.createElement('room-overlay-card');e.setConfig(JSON.parse(JSON.stringify(CFG(o))));if(ri)e._roomIdx=ri;e.hass=hass(s);w.document.body.appendChild(e);await sleep(40);return e;};
const tap=async(e,z)=>{e.shadowRoot.querySelector('[data-z="'+z+'"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(10);};

(async()=>{
  // ---- shared actions -----------------------------------------------------------------------------
  let e=await mk({},1),mi='';e.addEventListener('hass-more-info',ev=>{mi=ev.detail.entityId;});
  await tap(e,'z1');
  t('a shared action runs; one may lead to another through a condition',calls.join('|')==='switch.turn_on {"a":1}'&&mi==='');
  e.hass=hass({'switch.x':{state:'on',attributes:{}}});await sleep(20);await tap(e,'z1');
  t('…decided at the tap, not when the card was drawn',mi==='media_player.tv');
  calls.length=0;await tap(e,'z2');
  t('…toggle without an entity takes the element\'s own',calls.join('|')==='homeassistant.toggle {"entity_id":"light.a"}',calls.join('|'));
  calls.length=0;await tap(e,'z3');const dlg=e.shadowRoot.querySelector('.roc-confirm');
  t('…a confirmation written at the place asks first',!!dlg&&/Sure\?/.test(dlg.textContent)&&!calls.length);
  if(dlg)dlg.querySelector('[data-yes]').click();await sleep(20);t('…and runs after yes',calls.length===1);
  calls.length=0;warns.length=0;await tap(e,'z4');await tap(e,'z5');
  t('…a ring of shared actions ends, an unknown one does nothing and says so',!calls.length&&warns.some(x=>/shared action "nope"/.test(x)));
  t('an icon that opens a section through a shared action still shows what runs in it',e.shadowRoot.querySelector('[data-ico="i1"] [data-ico-badge]').textContent==='1');
  e.remove();
  const chips=w.eval('rocOvChips')({actions:[{id:'p',do:{action:'browser-mod-popup',content:{type:'media-control',entity:'media_player.tv'}}}],rooms:[{id:'a',zones:[{id:'z',tap_action:{action:'shared',id:'p'}}]}]},0,3);
  t('the overview still finds the media player a room\'s shared popup holds',chips.some(c=>c.entities[0]==='media_player.tv'));

  // ---- back to the overview -----------------------------------------------------------------------
  let skew=0;
  w.eval('Date.now=(function(n){return function(){return n()+(window.__skew||0);};})(Date.now)');
  const ff=async(c,sec)=>{skew+=sec*1000;w.__skew=skew;w.eval('rocIdleTick')(c);await sleep(30);};
  const act=n=>{const ev=new w.Event(n,{bubbles:true});ev._rocTest=true;w.document.body.dispatchEvent(ev);};
  e=await mk({idle_return:60},1);
  t('idle: a timer is armed only with the option',!!e._idleT);
  await ff(e,40);t('…nothing before the time',e._roomIdx===1);
  act('pointerdown');await ff(e,40);t('…a touch starts it again',e._roomIdx===1);
  await ff(e,25);t('…then the overview',e._roomIdx===0);
  await ff(e,120);t('…and stays there',e._roomIdx===0);
  e._openSection('s');await sleep(10);await ff(e,120);t('…an open panel closes there',!e._sectionOpen);
  act('keydown');e._switchRoom(2,1,true);await sleep(20);
  e.remove();t('…no timer after the card has left the page',!e._idleT&&!e._idleVis);
  w.document.body.appendChild(e);await sleep(20);t('…and one again when it comes back',!!e._idleT);
  e.editMode=true;t('…none while the dashboard is edited',!e._idleT);e.editMode=false;t('…and back after it',!!e._idleT);
  e.remove();
  act('pointerdown');e=await mk({idle_return:{portrait:60},idle_room:'b'},1);t('idle: per profile — off in landscape',!e._idleT);e.remove();
  act('pointerdown');e=await mk({idle_return:{landscape:30},idle_room:'b'},1);await ff(e,31);t('idle_room: another room',e._roomIdx===2);e.remove();
  act('pointerdown');e=await mk({},1);await ff(e,99999);t('without the option nothing happens',e._roomIdx===1&&!e._idleT);e.remove();
  e=await mk({idle_return:60,room_entity:'light.a'},1);t('with presence follow the presence decides',!e._idleT);e.remove();
  e=await mk({idle_return:60,room_entity:'light.a',follow_mode:'manual'},1);t('…not when it follows only on a button',!!e._idleT);e.remove();
  console.log(fails?'\n'+fails+' SHARED TEST(S) FAILED':'\nALL SHARED TESTS PASSED');
  process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
