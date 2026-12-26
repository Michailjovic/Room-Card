#!/usr/bin/env node
/**
 * Overview page (v6.30.0, OVERVIEW_PLAN.md §7) — jsdom render + editor tests.
 * Usage: node tests/overview.test.js [path-to-card.js]  (requires: npm i -D jsdom)
 */
'use strict';
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.log('jsdom not installed - skipping overview tests (npm i -D jsdom)');process.exit(0);}
const fs=require('fs');
const path=require('path');
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),'utf8');
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;
w.innerWidth=1920;w.innerHeight=1080;
w.requestIdleCallback=f=>setTimeout(f,0);
w.loadCardHelpers=undefined;
w.eval(code);
let fails=0;const t=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(c||x===undefined?'':'  → '+x));if(!c)fails++;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clone=o=>JSON.parse(JSON.stringify(o));

const calls=[];
const hass=()=>({states:{
  'light.a':{state:'on',attributes:{}},'light.a2':{state:'off',attributes:{}},'cover.a':{state:'closed',attributes:{}},
  'light.b':{state:'off',attributes:{}},'sensor.a_t':{state:'21.5',attributes:{}},'sensor.b_t':{state:'19',attributes:{}},
  'sensor.dhw':{state:'47.4',attributes:{unit_of_measurement:'°C'}},'media_player.tv':{state:'playing',attributes:{}}},
  callService(d,s,data,tg){calls.push([d,s,data,tg]);},user:{name:'x'}});
const BASE={type:'custom:room-overlay-card',
  layout:{landscape:{rows:['auto','1fr'],place:{nav:{row:1},image:{row:2}}},portrait:{rows:['auto','auto'],place:{nav:{row:1},image:{row:2}}}},
  nav:{style:'thumbnails',chips:[{entity:'sensor.{room}_t',suffix:'°'}],cards:[{card:{type:'markdown',content:'ticker'}}]},
  sections:[{id:'heat',title:'Heat',icon:'mdi:radiator'},{id:'media',title:'Media',icon:'mdi:music'}],
  rooms:[
    {id:'ov',name:'Overview',icon:'mdi:view-dashboard',overview:{
      header:{items:[{pill:{entity:'sensor.dhw',icon:'mdi:water-boiler',prefix:'DHW '}},{pill:{template:'{{ 1 }}'}},{nav_cards:true}]},
      left:{width:'25%',cards:[{card:{type:'markdown',content:'weather'},media:'landscape'},{card:{type:'markdown',content:'compact'},media:'portrait'}]},
      grid:{columns:{landscape:3,portrait:2}},dock:{},transition:'none'}},
    {id:'a',name:'A',base_image:'/a.png',light_controls:{entities:['light.a','light.a2']},blinds:[{id:'bl',entity:'cover.a',top:'1%',left:'1%',width:'5%',height:'5%',control:{placement:'float'}}],
      elements:[{id:'tv',top:'1%',left:'1%',width:'1%',height:'1%',card:{type:'media-control',entity:'media_player.tv'}}]},
    {id:'b',name:'B',base_image:'/b.png',light_controls:{entities:['light.b']},overview_tile:{name:'Bee',focus:'20% 80%'}},
    {id:'c',name:'C',base_image:'/c.png',overview_tile:{hidden:true}}
  ]};
const mk=(cfg)=>{const el=w.document.createElement('room-overlay-card');el.setConfig(clone(cfg));el.hass=hass();w.document.body.appendChild(el);return el;};
const sr=el=>el.shadowRoot;

(async()=>{
  // ---- 1. a config without an overview room injects nothing -----------------
  {
    const plain=clone(BASE);plain.rooms=plain.rooms.slice(1);
    const el=mk(plain);await sleep(40);
    t('no overview room → no overview CSS',sr(el).querySelector('style').textContent.indexOf('.roc-ov')<0);
    t('no overview room → no overview DOM',!sr(el).querySelector('.roc-ov,.roc-thumb-ov'));
    el.remove();
  }
  // ---- 2. the overview page --------------------------------------------------
  const el=mk(BASE);await sleep(60);
  const S=sr(el);
  t('overview renders its root',!!S.querySelector('[data-ov-root]'));
  t('_ovActive flag',el._ovActive===true);
  t('no nav strip on the overview page',!S.querySelector('.roc-nav'));
  t('only the image region is placed (O3)',[...S.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg).join(',')==='image');
  t('.content fills the box (no photo stage)',/inset:\s*0/.test(S.querySelector('.content').getAttribute('style')||''));
  const tiles=[...S.querySelectorAll('.roc-ovt')].map(x=>x.dataset.ovt);
  t('tiles: every room except overview + hidden, in order',tiles.join(',')==='1,2');
  t('tile name: overview_tile.name wins',S.querySelector('.roc-ovt[data-ovt="2"] .roc-ovt-name').textContent==='Bee');
  t('tile focus becomes the photo position',/--roc-ov-focus:\s*20% 80%/.test(S.querySelector('[data-ovt-ph="2"]').getAttribute('style')));
  t('off tier: photo tile carries its base image',/a\.png/.test(S.querySelector('[data-ovt-ph="1"]').getAttribute('style')));
  t('grid columns (landscape 3)',/--roc-ov-cols:\s*3/.test(S.querySelector('[data-ov-grid]').getAttribute('style')));
  t('landscape photo tiles fill the height',S.querySelector('[data-ov-grid]').classList.contains('roc-ov-fill'));
  const root=S.querySelector('[data-ov-root]').getAttribute('style');
  t('regions: header / left+grid / dock',/grid-template-areas:\s*'hd hd' 'lt gr' 'dk dk'/.test(root)||/grid-template-areas:\s*"hd hd" "lt gr" "dk dk"/.test(root));
  t('left width on the column track',/grid-template-columns:\s*25% minmax\(0(px)?, ?1fr\)/.test(root));
  t('left column: only the landscape card',S.querySelectorAll('.roc-ov-left [data-ovc-card]').length===1);
  t('header: pill, pill, nav strip card',S.querySelectorAll('.roc-ov-hd .roc-ovp').length===2&&S.querySelectorAll('.roc-ov-hd [data-ovc-card]').length===1);
  t('pill value: entity through the shared formatter',S.querySelector('[data-ovp="0"] [data-ovp-v]').textContent.indexOf('DHW 47')===0);
  const chipsA=[...S.querySelectorAll('.roc-ovt[data-ovt="1"] .roc-ovc')];
  t('auto chips for room A: lights, blind, media',chipsA.length===3);
  t('lights chip lit (one light on)',chipsA[0].classList.contains('on')&&chipsA[0].getAttribute('aria-pressed')==='true');
  t('closed blind chip not lit',!chipsA[1].classList.contains('on'));
  t('info chips are registered nav chips and formatted',S.querySelector('[data-ovt-info="1"]').textContent==='22°'&&el._navChipEls.length===2);
  t('dock: one launcher per section',S.querySelectorAll('.roc-ov-dock [data-ico]').length===2);
  t('dock launchers join the icon pipeline',el._roomCfg.icons.length===2&&el._roomCfg.icons[0].tap_action.action==='open-section');
  t('chip/pill entities drive full updates',el._relevantEntities.indexOf('light.a2')>=0&&el._relevantEntities.indexOf('sensor.dhw')>=0&&el._relevantEntities.indexOf('media_player.tv')>=0);
  // chip tap: service call, no room switch
  calls.length=0;
  chipsA[0].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('lights chip tap → turn_off all (one was on), no room switch',calls.length===1&&calls[0][0]==='homeassistant'&&calls[0][1]==='turn_off'&&JSON.stringify(calls[0][3].entity_id)==='["light.a","light.a2"]'&&el._roomIdx===0);
  // dock opens a section
  S.querySelector('[data-ico="__ovdock_media"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('dock launcher opens its section',el._sectionOpen==='media');
  el._closeSection();
  // state update reaches chips
  const h2=hass();h2.states['light.a']={state:'off',attributes:{}};el.hass=h2;await sleep(60);
  t('state change: lights chip goes dark',!S.querySelector('.roc-ovt[data-ovt="1"] .roc-ovc').classList.contains('on'));
  // tile tap → room A (transition none → plain switch)
  S.querySelector('.roc-ovt[data-ovt="1"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  await sleep(40);
  t('tile tap switches to its room',el._roomIdx===1&&el._ovActive===false);
  t('room view is the ordinary one again (nav strip back)',!!sr(el).querySelector('.roc-nav')&&!sr(el).querySelector('[data-ov-root]'));
  t('overview page shows as an icon thumbnail in the strip',!!sr(el).querySelector('.roc-thumb-ov[data-thumb="0"]'));
  t('no frozen layers left behind',sr(el).querySelector('ha-card').children.length===1);
  el.remove();

  // ---- 3. nav_hidden, ghost placeholder ----------------------------------------
  {
    const c=clone(BASE);c.rooms[0].nav_hidden=true;
    const el2=mk(c);el2._switchRoom(1,1,true);await sleep(40);
    t('nav_hidden keeps the overview page out of the strip',!sr(el2).querySelector('.roc-thumb-ov')&&sr(el2).querySelectorAll('.roc-thumb').length===3);
    el2.remove();
    const g=clone(BASE);g._roc_ghost=true;g._roc_preview=true;
    const gh=mk(g);await sleep(30);
    t('swipe ghost of the overview draws a placeholder, never the grid',!!sr(gh).querySelector('.roc-ov-ph')&&!sr(gh).querySelector('[data-ov-root]'));
    gh.remove();
  }

  // ---- 4. live minis, persistent strip across the overview ---------------------
  {
    const c=clone(BASE);c.nav.live='full';c.rooms[0].overview.transition='none';
    const el3=mk(c);await sleep(60);
    t('live tier: tiles mount live minis',Object.keys(el3._ovMiniEls).length===2&&!!sr(el3).querySelector('[data-ovt-mini="1"] room-overlay-card'));
    t('live minis get hass forwarded',!!el3._ovMiniEls[1].el._hass);
    el3._switchRoom(1,1,true);await sleep(40);
    const mini=el3._navMiniEls[2]&&el3._navMiniEls[2].el;
    el3._switchRoom(0,-1,true);await sleep(40);
    t('entering the overview parks the strip',!!el3._navStash&&Object.keys(el3._navMiniEls).length===0);
    el3._switchRoom(2,1,true);await sleep(40);
    t('leaving it puts the SAME strip back (no re-mount)',!!mini&&el3._navMiniEls[2]&&el3._navMiniEls[2].el===mini&&mini.isConnected);
    t('stash consumed',!el3._navStash);
    el3.setConfig(clone(c));await sleep(30);
    t('a config change drops any parked strip',!el3._navStash);
    el3.remove();
  }

  // ---- 5. composite tier + row style on portrait -----------------------------------
  {
    w.innerWidth=390;w.innerHeight=844;
    const c=clone(BASE);c.rooms[0].overview.grid={style:{portrait:'row'},live:'composite'};
    c.rooms[1].overlays=[{id:'lamp',image:'/lamp.png',conditions:{opacity:[{condition:{entity:'light.a',state:'on'},value:1},{value:0}]}}];
    const el4=mk(c);await sleep(60);
    const S4=sr(el4);
    t('portrait: row tiles',S4.querySelectorAll('.roc-ovt-row').length===2&&!S4.querySelector('.roc-ovt-card'));
    t('portrait: single column',/--roc-ov-cols:\s*1/.test(S4.querySelector('[data-ov-grid]').getAttribute('style')));
    t('portrait: left column above the grid, portrait card only',/'hd' 'lt' 'gr' 'dk'|"hd" "lt" "gr" "dk"/.test(S4.querySelector('[data-ov-root]').getAttribute('style'))&&S4.querySelectorAll('.roc-ov-left [data-ovc-card]').length===1);
    t('portrait: big chips class',S4.querySelector('[data-ov-root]').classList.contains('roc-ov-pm'));
    t('composite tier: thumbs painted with base + active overlay',/lamp\.png.*a\.png/.test(S4.querySelector('[data-ovt-ph="1"]').style.backgroundImage||''));
    t('composite tier: other rooms\' overlay entities tracked',el4._navEntities.indexOf('light.a')>=0||el4._relevantEntities.indexOf('light.a')>=0);
    el4.remove();
    w.innerWidth=1920;w.innerHeight=1080;
  }

  // ---- 6. templates ---------------------------------------------------------------
  {
    const subs=[];
    const el5=w.document.createElement('room-overlay-card');el5.setConfig(clone(BASE));
    const h=hass();h.connection={subscribeMessage(cb,msg){subs.push([cb,msg]);return Promise.resolve(()=>{});}};
    el5.hass=h;w.document.body.appendChild(el5);await sleep(60);
    const s=subs.find(x=>x[1].template==='{{ 1 }}');
    if(s)s[0]({result:'Michael'});
    t('pill template subscribed and rendered',!!s&&sr(el5).querySelector('[data-ovp="1"] [data-ovp-v]').textContent==='Michael');
    el5.remove();
  }

  // ---- 8. v6.31.0: room names on/off, the grid order ----------------------
  {
    const c=clone(BASE);c.rooms[0].overview.grid={names:false};c.rooms[2].overview_tile={show_name:true};
    const el6=mk(c);await sleep(40);
    t('grid.names: false hides the tile names',!sr(el6).querySelector('.roc-ovt[data-ovt="1"] .roc-ovt-name'));
    t('overview_tile.show_name: true still shows that one',!!sr(el6).querySelector('.roc-ovt[data-ovt="2"] .roc-ovt-name'));
    t('a hidden name keeps the info chips (aria-label keeps the name)',!!sr(el6).querySelector('[data-ovt-info="1"]')&&sr(el6).querySelector('.roc-ovt[data-ovt="1"]').getAttribute('aria-label')==='A');
    el6.remove();
    const c2=clone(BASE);c2.rooms[0].overview.grid={rooms:['b','a']};
    const el7=mk(c2);await sleep(40);
    t('grid.rooms sets the grid order independently of rooms:',[...sr(el7).querySelectorAll('.roc-ovt')].map(x=>x.dataset.ovt).join(',')==='2,1');
    el7.remove();
  }

  // ---- 9. 7.9.0: the floor plan's panels in the overview dock ------------------
  {
    const c=clone(BASE);
    c.rooms[0].overview.dock={lenses:['heating','cleaning','lights','lights','bogus'],sections:['media']};
    c.rooms.push({id:'plan',name:'Plan',icon:'mdi:floor-plan',floorplan:{rooms:[{room:'a',polygon:[[0,0],[2,0],[2,2],[0,2]],lights:['light.a'],climate:'climate.a'}]}});
    const h=hass();h.states['climate.a']={state:'heat',attributes:{hvac_action:'heating',current_temperature:20.5,temperature:22}};
    h.states['vacuum.x']={state:'docked',attributes:{friendly_name:'X'}};
    const el8=w.document.createElement('room-overlay-card');el8.setConfig(clone(c));el8.hass=h;w.document.body.appendChild(el8);await sleep(60);
    const S8=sr(el8);
    const ids=[...S8.querySelectorAll('.roc-ov-dock [data-ico]')].map(x=>x.getAttribute('data-ico'));
    t('dock.lenses: heating and lights before the sections; cleaning without vacuums and unknown names left out',ids.join(',')==='__ovlens_heating,__ovlens_lights,__ovdock_media');
    // 7.9.3: with a vacuum on the plan the cleaning button comes, drawn as the vacuum widget's robot
    {const c2=clone(c);c2.rooms[c2.rooms.length-1].floorplan.vacuums=['vacuum.x'];
      const e2=w.document.createElement('room-overlay-card');e2.setConfig(c2);e2.hass=h;w.document.body.appendChild(e2);await sleep(60);
      const s2=sr(e2);
      t('dock.lenses: cleaning with a vacuum on the plan',[...s2.querySelectorAll('.roc-ov-dock [data-ico]')].map(x=>x.getAttribute('data-ico')).join(',')==='__ovlens_heating,__ovlens_cleaning,__ovlens_lights,__ovdock_media');
      t('7.9.3: the cleaning button is the vacuum widget\'s robot (an SVG, not mdi:broom)',!!s2.querySelector('[data-ico="__ovlens_cleaning"] svg.roc-lens-svg')&&!s2.querySelector('[data-ico="__ovlens_cleaning"] ha-icon'));
      e2._profile='portrait';e2._execAct({action:'cleaning'});await sleep(10);
      t('7.9.3: in portrait a panel is pinned to the screen (not cut off by a short photo)',!!e2._xp&&e2._xp.el.style.position==='fixed'&&e2._xp.bd.style.position==='fixed');
      e2._profile='landscape';e2._execAct({action:'heating',view:'house'});await sleep(10);
      t('7.9.3: in landscape it stays in the card',!!e2._hp&&e2._hp.el.style.position!=='fixed');
      e2.remove();}
    t('dock.lenses: a separator between the panels and the sections',!!S8.querySelector('.roc-ov-dock .roc-ov-sep'));
    el8.hass=Object.assign({},h); await sleep(20);
    t('dock.lenses: the lights button counts the lit rooms',S8.querySelector('[data-ico="__ovlens_lights"] [data-ico-badge]').textContent==='1');
    t('dock.lenses: the heating button counts the heating rooms',S8.querySelector('[data-ico="__ovlens_heating"] [data-ico-badge]').textContent==='1');
    S8.querySelector('[data-ico="__ovlens_heating"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(20);
    t('dock.lenses: heating opens the house panel on the overview',!!el8._hp&&!!S8.querySelector('.roc-hp'));
    S8.querySelector('[data-ico="__ovlens_lights"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(20);
    t('dock.lenses: lights opens every room\'s lights (the house panel gives way)',!!el8._xp&&el8._xp.kind==='lights'&&!el8._hp&&!!S8.querySelector('.roc-xp [data-xp="lroom"]'));
    el8._execAct({action:'cleaning'});await sleep(10);
    t('{action: cleaning} opens the cleaning panel',!!el8._xp&&el8._xp.kind==='cleaning');
    el8._execAct({action:'heating',view:'house'});await sleep(10);
    t('{action: heating, view: house} opens the house panel',!!el8._hp&&!el8._xp);
    el8.remove();
  }

  // ---- 10. 7.9.1: action names are not media chips --------------------------------
  {
    const c=clone(BASE);
    c.rooms[2].zones=[{id:'rc',top:'1%',left:'1%',width:'5%',height:'5%',tap_action:{action:'browser-mod-popup',content:{type:'vertical-stack',cards:[
      {type:'custom:universal-remote-card',media_player_id:'media_player.tv',custom_actions:[{name:'up',tap_action:{action:'perform-action',perform_action:'media_player.volume_up',target:{entity_id:'media_player.tv'}}},
        {name:'src',tap_action:{action:'call-service',service:'media_player.select_source'}}]}]}}}];
    const el9=mk(c);await sleep(40);
    const chips=[...sr(el9).querySelectorAll('.roc-ovt[data-ovt="2"] [data-ovchip]')].map(b=>b.getAttribute('aria-label'));
    t('auto chips: the remote\'s media player is a chip, its action names are not',chips.includes('media_player.tv')&&!chips.some(x=>/volume_up|select_source/.test(x)));
    el9.remove();
  }

  // ---- 11. 8.0.0: settled after a render, the time format, no "Clean 0 rooms" -------------------
  {
    const c=clone(BASE);c.rooms[1].filter_conditions=[{condition:{entity:'light.a',state:'on'},filter:'brightness(1.4)'},{filter:'brightness(0.5)'}];
    c.rooms.push({id:'plan',name:'Plan',floorplan:{rooms:[{room:'a',polygon:[[0,0],[2,0],[2,2],[0,2]]}],vacuums:['vacuum.x']}});
    const h=hass();h.states['vacuum.x']={state:'docked',attributes:{friendly_name:'X',supported_features:16384|8192}};
    h.locale={language:'en',time_format:'24'};h.areas={a:{name:'A'}};
    const e=w.document.createElement('room-overlay-card');e.setConfig(clone(c));e.hass=h;w.document.body.appendChild(e);await sleep(40);
    e._switchRoom(1,0,false);await sleep(60);
    const ct=sr(e).querySelector('.content'),bs=sr(e).querySelector('.layer.base');
    t('8.0.0: after a render the photo has its filter at once and the layers their transitions back',!!bs&&bs.style.filter==='brightness(1.4)'&&!ct.classList.contains('roc-settle'));
    t('8.0.0: the stylesheet holds the transitions off while settling',sr(e).querySelector('style').textContent.indexOf('.roc-settle .layer')>=0);
    t('8.0.0: Home Assistant\'s 24-hour profile → the panels\' times in 24 hours',w.rocTO({hour:'2-digit'}).hourCycle==='h23');
    h.locale={language:'en',time_format:'12'};e.hass=Object.assign({},h);
    t('…and its 12-hour profile → 12 hours',w.rocTO({hour:'2-digit'}).hour12===true);
    e._execAct({action:'cleaning'});await sleep(20);
    t('8.0.0: the cleaning panel with nothing queued has no start button ("Clean 0 rooms")',!!e._xp&&!e._xp.el.querySelector('[data-xp="go"]'));
    e._cleanSel=['a'];e._xp.sig='';w.rocXpUpdate(e);
    t('…and has it with a room queued',!!e._xp.el.querySelector('[data-xp="go"]'));
    e.remove();
  }

  // ---- 12. 8.4.0: whole photos, the weather, the status rows, launchers with names ----------------
  {
    const g=n=>w.eval(n),J=g('rocOvJustify');
    const ars=[2.12,1.88,1.88,2.12,2.36,1.78],a=J(ars,730,720,14,52,0,true);
    const okAr=j=>j.rows.every(r=>r.tiles.every(q=>Math.abs(q.w/r.h-ars[q.i])<1e-6));
    t('8.4.0: whole photos — every tile has its photo\'s ratio, the page fits the height, rows are equally wide',a.cols===2&&okAr(a)&&a.h<=720.001&&a.rows.every(r=>Math.abs(r.tiles.reduce((s,q)=>s+q.w,0)+14-a.w)<1e-6));
    const b=J(ars,900,720,14,0,2,true),b2=J(ars,900,720,14,52,2,true);
    t('…without a label strip the photos are bigger; a wide low page gets more tiles a row',b.rows[0].h>b2.rows[0].h&&J(ars,1300,500,14,52,0,true).cols===3);
    const c5=J(ars.slice(0,5),700,2000,14,52,2,true);
    t('…an unfinished last row keeps the size of the others',c5.rows.length===3&&c5.rows[2].tiles.length===1&&c5.rows[2].h<=c5.rows[0].h*1.05);
    t('…a phone page is as high as it needs (width decides)',J(ars,390,300,8,76,2,false).h>300&&J([],1,1,1,1,0,true)===null);
    const L=g('rocO2Left');
    t('time left: a finish timestamp, h:mm:ss, hours, seconds; nothing for unknown',Math.round(L({state:'2026-01-01T10:30:00Z'},Date.parse('2026-01-01T10:00:00Z')))===30&&L({state:'1:05:00'})===65&&L({state:'0.75',attributes:{unit_of_measurement:'h'}})===45&&L({state:'90',attributes:{unit_of_measurement:'s'}})===1.5&&isNaN(L({state:'unknown'}))&&isNaN(L(undefined)));
    const S={'water_heater.w':{state:'eco',attributes:{current_temperature:47.6,temperature:53}},'binary_sensor.h':{state:'on',attributes:{}},'sensor.r':{state:'2026-01-01T05:08:00Z',attributes:{}},'switch.hdo':{state:'on',attributes:{}},
      'sensor.wm':{state:'run',attributes:{}},'sensor.wl':{state:'0.75',attributes:{unit_of_measurement:'h'}},'sensor.dw':{state:'ready',attributes:{}},
      'vacuum.a':{state:'docked',attributes:{friendly_name:'Robo'}},'sensor.b1':{state:'12',attributes:{device_class:'battery',friendly_name:'Door Battery'}},'sensor.b2':{state:'90',attributes:{device_class:'battery'}},'sensor.b3':{state:'5',attributes:{device_class:'battery'}},
      'update.x':{state:'on',attributes:{title:'Core'}},'sensor.p':{state:'Zítra papír',attributes:{friendly_name:'Papír'}}};
    const X=(lang,h)=>({hass:{states:S,language:lang},cAll:{rooms:[]},lang:lang,now:Date.now(),def:null,house:Object.assign({water:'water_heater.w',tariff:{entity:'switch.hdo',high:'off'}},h),fault:null,avs:[]}),R=(r,l)=>g('rocOvRow')(r,X(l||'cs'));
    const hw=R({type:'hot_water',active_entity:'binary_sensor.h',ready:'sensor.r'});
    t('status rows: hot water found by the house, heating by its own sensor, with the target and the time',hw.title==='Voda 48°, ohřívá se'&&/^Na 53°, hotovo v /.test(hw.text)&&hw.active&&hw.tap.entity==='water_heater.w'&&R({type:'hot_water'}).title==='Teplá voda 48°');
    t('…tariff; an entity that is missing says nothing',R({type:'tariff'}).title==='Levný proud'&&!R({type:'tariff'}).active&&R({type:'hot_water',entity:'water_heater.no'})===null&&R({type:'entity',entity:'sensor.no'})===null);
    const ap=[{entity:'sensor.wm',name:'Pračka',active_state:'run',remaining:'sensor.wl'},{entity:'sensor.dw',name:'Myčka',active_state:'run'}];
    t('…appliances: who runs and how long still; at rest by name',R({type:'appliances',entities:ap}).title==='Pračka běží'&&R({type:'appliances',entities:ap}).text==='Zbývá 45 min'&&R({type:'appliances',entities:[ap[1]]}).title==='Spotřebiče stojí'&&R({type:'appliances',entities:[ap[1]]}).text==='Myčka');
    S['sensor.wl'].last_updated=new Date(Date.now()-20*60000).toISOString();
    t('…the time left counts from when it was said (8.16.3)',R({type:'appliances',entities:ap}).text==='Zbývá 25 min',R({type:'appliances',entities:ap}).text);delete S['sensor.wl'].last_updated;
    t('…vacuums at rest; low batteries without the left-out ones; updates',R({type:'vacuums',entities:['vacuum.a']}).title==='Vysavače v doku'&&R({type:'battery',exclude:['sensor.b3']}).title==='Slabá baterie 12 %'&&R({type:'battery',exclude:['sensor.b3']}).text==='Door'&&R({type:'battery',below:3})===null&&R({type:'updates'}).text==='Core'&&R({type:'updates',exclude:['update.x']})===null);
    t('…and in English, with plurals in Czech',R({type:'appliances',entities:ap},'en').title==='Pračka is running'&&g('rocO2T')('cs','ap_n',{n:2})==='Běží 2 spotřebiče'&&g('rocO2T')('cs','ap_n',{n:5})==='Běží 5 spotřebičů');

    const c=clone(BASE);c.language='cs';
    c.rooms[0].overview={transition:'none',weather:{entity:'weather.home'},grid:{photo:'whole'},dock:{place:'side',labels:true},
      status:{rows:[{type:'hot_water',entity:'water_heater.w'},{type:'battery',exclude:['sensor.b3']},{entity:'sensor.p',icon:'mdi:trash-can',name:'Svoz',visible:{entity:'sensor.p',state:'Zítra papír'}}]}};
    const h=hass();Object.assign(h.states,JSON.parse(JSON.stringify(S)),{'weather.home':{state:'rainy',attributes:{temperature:4.6,apparent_temperature:0.2,wind_speed:23,wind_speed_unit:'km/h'}}});
    let fcCb=null;const conn=h.connection;h.connection=Object.assign({},conn,{subscribeMessage(cb,m){if(m.type==='weather/subscribe_forecast'){fcCb=cb;fcCb.m=m;}return conn&&conn.subscribeMessage?conn.subscribeMessage(cb,m):Promise.resolve(()=>{});}});
    const e=w.document.createElement('room-overlay-card');e.setConfig(clone(c));e.hass=h;w.document.body.appendChild(e);await sleep(60);
    const R0=sr(e),root=R0.querySelector('[data-ov-root]'),rows=()=>[...R0.querySelectorAll('.roc-ovs-r')].filter(x=>!x.hidden).map(x=>x.querySelector('b').textContent+'|'+x.querySelector('.s span').textContent);
    t('the page: the weather, the rows and the dock share the left column; the labels are under the photos',!!root.querySelector('.roc-ov-left [data-ov-wx]')&&!!root.querySelector('.roc-ov-left [data-ov-st]')&&!!root.querySelector('.roc-ov-left .roc-ov-dock.lab .lb')&&root.querySelectorAll('.roc-ov-dock').length===1&&!!root.querySelector('.roc-ov-under .roc-ovt-bar .roc-ovt-name'));
    t('…in the card\'s language, not Home Assistant\'s',R0.querySelector('[data-wx-t]').textContent==='4,6°'&&/Déšť, pocitově 0°/.test(R0.querySelector('[data-wx-s]').textContent)&&/vítr 23 km\/h/.test(R0.querySelector('[data-wx-s]').textContent));
    t('…the rows that have something to say',rows().join(';')==='Teplá voda 48°|Cíl 53°;Slabá baterie 12 %|Door;Svoz|Zítra papír');
    t('…every row\'s entities drive full updates',['water_heater.w','sensor.b1','weather.home','sensor.p'].every(x=>e._relevantEntities.indexOf(x)>=0));
    fcCb({forecast:[{datetime:new Date().toISOString(),temperature:8,templow:5},{datetime:new Date(Date.now()+864e5).toISOString(),temperature:7,templow:3}]});
    t('…the forecast is one subscription; today first',fcCb.m.forecast_type==='daily'&&/^Dnes8° 5°/.test(R0.querySelector('[data-wx-f]').textContent));
    const h3=Object.assign({},h,{states:Object.assign({},h.states,{'sensor.b1':{state:'80',attributes:{device_class:'battery'}},'sensor.p':{state:'Papír za 5 dní',attributes:{}}})});e.hass=h3;await sleep(60);
    t('…a row goes when it has nothing to say or its condition fails',rows().join(';')==='Teplá voda 48°|Cíl 53°');
    let mi='';e.addEventListener('hass-more-info',ev=>{mi=ev.detail.entityId;});
    R0.querySelector('[data-ovs="0"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(20);
    const mi1=mi;R0.querySelector('[data-ov-wx]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(20);
    t('…a tap opens what the row is about, on the weather its entity',mi1==='water_heater.w'&&mi==='weather.home');
    e.remove();
    const c2=clone(c);c2.rooms[0].overview.grid.labels='over';const e2=w.document.createElement('room-overlay-card');e2.setConfig(c2);e2.hass=h;w.document.body.appendChild(e2);await sleep(40);
    t('labels: over — on the photo, no strip under it',!sr(e2).querySelector('.roc-ovt-bar')&&!!sr(e2).querySelector('.roc-ov-whole .roc-ovt-top .roc-ovt-name'));
    e2.remove();
    // 8.6.0: the state of the home in the strip, the overview's sky and a floor plan with its own picture
    {
      const cs=clone(c);cs.nav={style:'thumbnails',status:{main:'hot_water'}};cs.rooms.push({id:'plan',name:'Plan',floorplan:{rooms:[]},base_image:'/plan.png',overlays:[{id:'o',image:'/warm.png'}]});
      const ri=cs.rooms.findIndex(r=>!r.overview),mkS=(cf,st)=>{const x=w.document.createElement('room-overlay-card');x.setConfig(clone(cf));x._roomIdx=ri;x.hass=st||h;w.document.body.appendChild(x);return x;};
      const s1=mkS(cs);await sleep(60);
      const T=()=>sr(s1).querySelector('[data-nav-status]'),say=()=>[T().querySelector('b').textContent,T().querySelector('.s span').textContent,T().querySelector('.n').textContent,T().querySelector('.n').classList.contains('bad')].join('|');
      t('nav.status: the main row and how many others have something to say (a low battery in red)',say()==='Teplá voda 48°|Cíl 53°|+2|true',say());
      T().dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(30);
      const P=()=>sr(s1).querySelector('[data-section-panel="__status"]'),pr=()=>[...P().querySelectorAll('.roc-ovs-r')].filter(x=>!x.hidden).map(x=>x.querySelector('b').textContent).join(';');
      t('…a tap opens the panel with every row of the overview',P().classList.contains('open')&&pr()==='Teplá voda 48°;Slabá baterie 12 %;Svoz',pr());
      t('…what the rows read is watched from any room, in the cheap set',['water_heater.w','sensor.b1','sensor.p','weather.home'].every(x=>(s1._navEntities||[]).concat(s1._relevantEntities).indexOf(x)>=0));
      s1.hass=h3;await sleep(60);
      t('…both follow the states; nothing more to say: no number',say()==='Teplá voda 48°|Cíl 53°||false'&&pr()==='Teplá voda 48°',say()+' / '+pr());
      T().dispatchEvent(new w.MouseEvent('click',{bubbles:true}));const shut=s1._sectionOpen;T().dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
      t('8.6.1: a tap on the tile closes its panel again',shut===null&&s1._sectionOpen==='__status');
      const pd=g('rocPageDef'),jd=x=>JSON.stringify([x.rows,x.columns,Object.keys(x.place)]);
      t('8.6.1: the floor plan page keeps the strip where the profile has it and takes the rest',jd(pd({rows:['auto','auto','1fr','auto'],columns:['1fr','auto'],place:{nav:{row:1,col:'1/3'},lights:{row:2,col:'1/3'},image:{row:3},cover:{row:'3/5',col:2}}}))==='[["auto","auto","minmax(0,1fr)","auto"],["minmax(0,1fr)","auto"],["nav","image"]]'
        &&jd(pd({rows:['60px','auto','1fr'],place:{nav:{row:3},image:{row:2}}}))==='[["auto","minmax(0,1fr)","auto"],["minmax(0,1fr)"],["nav","image"]]'
        &&jd(pd({rows:['100%'],columns:['12%','1fr'],place:{nav:{row:1,col:1},image:{row:1,col:'2/-1'}}}))==='[["minmax(0,1fr)"],["12%","minmax(0,1fr)"],["nav","image"]]'&&pd({rows:['1fr'],place:{image:{row:1}}})===null&&pd(null)===null);
      let m2='';s1.addEventListener('hass-more-info',ev=>{m2=ev.detail.entityId;});P().querySelector('[data-nvs="0"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(20);
      t('…a row there does what it does on the overview',m2==='water_heater.w');
      const tile=T();s1._switchRoom(cs.rooms.findIndex((r,i)=>i>ri&&!r.overview&&!r.floorplan),1,true);await sleep(900);
      t('…another room: the panel closes, the strip and its tile stay and still work',s1._sectionOpen===null&&T()===tile&&(T().dispatchEvent(new w.MouseEvent('click',{bubbles:true})),s1._sectionOpen==='__status'),String(s1._sectionOpen)+(T()===tile));
      const th=i=>sr(s1).querySelector('[data-thumb="'+i+'"]'),pi=cs.rooms.length-1,oi=cs.rooms.findIndex(r=>r.overview);
      t('the overview\'s thumbnail is its weather',!!th(oi).querySelector('room-weather-window')&&th(oi).querySelector('[data-nav-skyt]').textContent==='4,6°');
      t('a floor plan with a picture of its own is a thumbnail like a room, a live mini without the plan',!th(pi).classList.contains('roc-thumb-ov')&&g('rocBuildMiniConfig')(cs,pi).rooms[pi].floorplan===undefined&&!!g('rocBuildMiniConfig')(cs,ri).rooms[pi].floorplan);
      const names=g('rocOvRooms');
      t('…and an overview tile only when grid.rooms names it',names(cs,{}).indexOf(pi)<0&&names(cs,{grid:{rooms:['plan']}}).join()===String(pi)&&names({rooms:[{id:'p',floorplan:{}}]},{grid:{rooms:['p']}}).length===0);
      t('…without buttons made up from what is on the plan',g('rocOvChips')({rooms:[{id:'p',base_image:'/p.png',floorplan:{rooms:[{room:'a',media_player:'media_player.tv'}]}}]},0,4).length===0);
      s1.remove();
      const cn=clone(cs);cn.nav={style:'thumbnails'};const s2=mkS(cn);await sleep(30);
      t('without nav.status the strip has no tile and the card no panel',!sr(s2).querySelector('[data-nav-status]')&&!sr(s2).querySelector('[data-section-panel="__status"]')&&g('rocNsCfg')({nav:{status:true},rooms:[{id:'a'}]})===null);
      s2.remove();
    }
    // 8.7.0: pages left out of a profile, the room you are in, a status row with a picture
    {
      const R3={rooms:[{id:'ov',overview:true},{id:'p',hide:'portrait'},{id:'a'},{id:'b',hide:'always'},{id:'c'}]},hid=g('rocHidden'),stp=g('rocStep');
      t('hide: a profile, or always; nothing else changes',hid(R3.rooms[1],'portrait')&&!hid(R3.rooms[1],'landscape')&&hid(R3.rooms[3],'landscape')&&!hid(R3.rooms[2],'portrait')&&!hid(null,'portrait'));
      t('…a swipe steps over it, round the ends',[stp(R3,0,1,'portrait'),stp(R3,0,1,'landscape'),stp(R3,2,1,'portrait'),stp(R3,2,-1,'portrait'),stp(R3,4,1,'portrait'),stp({rooms:[{id:'x'},{id:'y',hide:'always'}]},0,1,'portrait')].join()==='2,1,4,0,0,0');
      t('…and the overview has no tile for it, even named in grid.rooms',g('rocOvRooms')(R3,{},'portrait').join()==='2,4'&&g('rocOvRooms')(R3,{grid:{rooms:['b','c','a']}},'landscape').join()==='4,2');
      const W0=w.innerWidth,H0=w.innerHeight;w.innerWidth=400;w.innerHeight=860;
      const cp=clone(c);cp.follow_mode='overview';cp.room_entity='sensor.me';cp.nav={style:'thumbnails',status:true};
      cp.rooms.forEach(r=>{if(!r.overview)r.area_match=['Area '+r.id];});
      cp.rooms.push({id:'plan',name:'Plan',hide:'portrait',floorplan:{rooms:[]},base_image:'/plan.png'});cp.rooms[0].overview.status.rows[0]=Object.assign({},cp.rooms[0].overview.status.rows[0],{picture:'plan'});
      const ids=cp.rooms.filter(r=>!r.overview&&!r.hide&&!(r.overview_tile||{}).hidden).map(r=>r.id),h4=(a,x)=>Object.assign({},h,{states:Object.assign({},h.states,{'sensor.me':{state:a,attributes:{}}},x)});
      const p=w.document.createElement('room-overlay-card');p.setConfig(clone(cp));p.hass=h4('Area '+ids[1]);w.document.body.appendChild(p);await sleep(60);
      const Q=x=>sr(p).querySelector(x),me=()=>{const e=Q('[data-ov-me] .roc-ovt');return e?cp.rooms[+e.dataset.ovt].id:null;},rest=()=>[...sr(p).querySelectorAll('[data-ov-grid] .roc-ovt')].map(e=>cp.rooms[+e.dataset.ovt].id).join();
      t('follow_mode: overview — on a phone the room you are in is above the others, which keep their order',me()===ids[1]&&rest()===ids.filter(x=>x!==ids[1]).join(),me()+' '+rest());
      t('…the card itself does not switch',p._ovActive===true&&p._roomIdx===0);
      const e0=Q('[data-ov-me] .roc-ovt'),gen=p._renderGen;p._hereT0-=60000;p.hass=h4('Area '+ids[0]);await sleep(40);
      t('…a new room waits until it has lasted',me()===ids[1]&&!!p._hereTm&&p._here!==p._hereC);
      p._hereCT-=4000;p._config.follow_hold=0;g('rocHereTick')(p);const w4=me();p._hereCT-=1500;g('rocHereTick')(p);
      t('8.9.0: on a phone five seconds are enough, four are not',w4===ids[1]&&me()===ids[0],w4+' '+me());
      t('…then the two tiles change places without a render',me()===ids[0]&&rest()===ids.filter(x=>x!==ids[0]).join()&&p._renderGen===gen&&e0.isConnected,me()+' '+rest());
      p.hass=h4('unknown');await sleep(30);t('…an unknown position moves nothing',me()===ids[0]);
      {
        const ms=g('rocFollowMs'),o={follow_mode:'overview'},x=(c2,k)=>['portrait','landscape'].map(q=>ms(Object.assign({},o,c2),k,q)/1000).join();
        t('8.9.0: follow_wait / follow_hold: 5 and 10 by default, a number for both, or one for each profile',x({},'wait')==='5,10'&&x({},'hold')==='5,10'&&x({follow_wait:20},'wait')==='20,20'&&x({follow_hold:{portrait:0}},'hold')==='0,10'&&x({follow_wait:{landscape:'7'}},'wait')==='5,7'&&x({follow_wait:-3},'wait')==='0,0'&&x({follow_wait:'x'},'wait')==='5,10',[x({},'wait'),x({follow_hold:{portrait:0}},'hold'),x({follow_wait:'x'},'wait')].join(' '));
        t('…a card that switches rooms still holds a minute',ms({},'hold','portrait')===60000&&ms({follow_mode:'always',follow_hold:{portrait:15}},'hold','portrait')===15000&&ms({follow_hold:{portrait:15}},'hold','landscape')===60000);
        // more buttons where you are
        const many=n=>Array.from({length:n},(_,i)=>({entity:'switch.c'+i,icon:'mdi:numeric-'+i})),kc=clone(cp),ra=kc.rooms.find(r=>r.id===ids[0]),rb=kc.rooms.find(r=>r.id===ids[1]);
        ra.overview_tile=Object.assign({},ra.overview_tile,{chips:many(6)});rb.overview_tile=Object.assign({},rb.overview_tile,{chips:many(11)});kc.follow_wait=0;kc.follow_hold=0;
        const m=w.document.createElement('room-overlay-card');m.setConfig(clone(kc));m.hass=h4('Area '+ids[0]);w.document.body.appendChild(m);await sleep(60);
        const css=sr(m).querySelector('style').textContent,tl=id=>sr(m).querySelector('.roc-ovt[data-ovt="'+cp.rooms.findIndex(r=>r.id===id)+'"]'),n=id=>{const e=tl(id);return[...e.querySelectorAll('.roc-ovc')].filter(b=>!b.classList.contains('more')||!!e.closest('[data-ov-me]')).length;};
        t('8.9.0: the room you are in has all its buttons, eight at most; the others the first three',n(ids[0])===6&&n(ids[1])===3&&tl(ids[1]).querySelectorAll('.roc-ovc').length===8&&css.indexOf('.roc-ovc.more{display:none;}')>=0&&css.indexOf('[data-ov-me] .roc-ovc.more')>=0,n(ids[0])+' '+n(ids[1]));
        const g1=m._renderGen;m._hereT0-=60000;m.hass=h4('Area '+ids[1]);await sleep(60);
        t('…they change with the room, without a render; follow_wait 0 is at once',n(ids[0])===3&&n(ids[1])===8&&m._renderGen===g1,n(ids[0])+' '+n(ids[1]));
        t('…a button that was hidden works',(()=>{const calls=[];const h5=h4('Area '+ids[1]);h5.callService=(d,s2,x2)=>{calls.push([d,s2,JSON.stringify(x2)].join());return Promise.resolve();};m.hass=h5;const b=[...tl(ids[1]).querySelectorAll('.roc-ovc')][5];return!!b&&b.classList.contains('more')&&m._ovTiles.find(q=>q.el===tl(ids[1])).chips.length===8;})());
        m.remove();
        const k0=clone(kc);k0.rooms[0].overview.grid=Object.assign({},k0.rooms[0].overview.grid,{chips_max:0});const m0=w.document.createElement('room-overlay-card');m0.setConfig(k0);m0.hass=h4('Area '+ids[0]);w.document.body.appendChild(m0);await sleep(40);
        t('…chips_max: 0 is no buttons anywhere',!sr(m0).querySelector('.roc-ovc'));m0.remove();
        const kn=clone(kc);delete kn.follow_mode;const mn=w.document.createElement('room-overlay-card');mn.setConfig(kn);mn.hass=h4('Area '+ids[0]);w.document.body.appendChild(mn);await sleep(40);
        t('…without a room of its own place nothing changes: the first three, none hidden',[...sr(mn).querySelectorAll('.roc-ovt')].every(e=>e.querySelectorAll('.roc-ovc').length<=3)&&!sr(mn).querySelector('.roc-ovc.more'));mn.remove();
      }
      p.hass=h4('Area '+ids[1]);await sleep(30);const w1=me();w.document.dispatchEvent(new w.Event('visibilitychange'));await sleep(20);
      t('…a phone that wakes up shows where you are at once',w1===ids[0]&&me()===ids[1]);
      t('status.rows[].picture: the row is wide and holds the room\'s live picture, the plan left out',!!Q('.roc-ovs-r.wp[data-ovs="0"] [data-ovs-pic="0"] room-overlay-card')&&sr(p).querySelectorAll('.roc-ovs-r[data-ovs]').length===1&&rest().indexOf('plan')<0);
      const nt=Q('.roc-ovpair .roc-nst.ovp');
      t('…one tile beside the weather stands for the other rows, in short words',!!Q('.roc-ovpair [data-ov-wx]')&&!!nt&&nt.querySelector('b').textContent==='Baterie'&&nt.querySelector('.s span').textContent==='12 %'&&nt.querySelector('.n').textContent==='+1',nt&&nt.textContent);
      nt.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(30);
      const pn=Q('[data-section-panel="__status"]');t('…a tap opens all of them',!!pn&&pn.classList.contains('open')&&pn.querySelectorAll('.roc-ovs-r').length===cp.rooms[0].overview.status.rows.length);
      p._closeSection();p._execAct({action:'prev-room'});await sleep(40);
      t('…prev-room passes the page left out of the phone',p._roomIdx!==cp.rooms.length-1&&!Q('.roc-nav [data-nav-room="'+(cp.rooms.length-1)+'"]')&&p._hereRooms===null);
      p._execAct({action:'switch-room',room:'plan'});await sleep(40);t('…an action still opens it',p._roomIdx===cp.rooms.length-1);
      p.remove();t('…nothing keeps listening',!p._hereVis);
      const q=clone(cp);q.room_entity={default:'sensor.me'};const p2=w.document.createElement('room-overlay-card');p2.setConfig(q);p2.hass=h4('Area '+ids[1]);w.document.body.appendChild(p2);await sleep(40);
      t('…a device without a position of its own has the plain grid',!sr(p2).querySelector('[data-ov-me]')&&p2._roomIdx===0);p2.remove();
      { // 8.7.2: by user — every device the person is signed in on; an entry for the device itself wins
        const u=clone(cp);u.room_entity={default:'sensor.other',by_user:{EVA:'sensor.me'},by_browser:{'pc-1':'sensor.pc'}};
        const as=function(name){const p3=w.document.createElement('room-overlay-card');p3.setConfig(u);p3.hass=Object.assign({},h4('Area '+ids[1]),{user:{name:name}});return p3._followBtnEntity();};
        t('8.7.2: a user\'s position on whatever device they are signed in',as('Eva')==='sensor.me'&&as('Adam')===null);
        w.browser_mod={browserID:'pc-1'};t('…but the device\'s own entry wins',as('Eva')==='sensor.pc');delete w.browser_mod;
      }
      w.innerWidth=W0;w.innerHeight=H0;
      // 8.8.0: the humidity outside
      {
        const wx=async(cfg,x)=>{const k=clone(c);k.rooms[0].overview.weather=Object.assign({entity:'weather.home'},cfg);const o=w.document.createElement('room-overlay-card');o.setConfig(k);o.hass=Object.assign({},h,{states:Object.assign({},h.states,{'weather.home':{state:'cloudy',attributes:Object.assign({temperature:6,wind_speed:11,wind_speed_unit:'km/h'},x)},'sensor.out':{state:'71.6',attributes:{}}})});w.document.body.appendChild(o);await sleep(40);const s=sr(o).querySelector('[data-wx-s]').textContent;o.remove();return s;};
        t('8.8.0: the weather says the humidity outside, a sensor\'s when one is given; without either nothing',/89 %/.test(await wx({},{humidity:89}))&&/72 %/.test(await wx({humidity:'sensor.out'},{humidity:89}))&&!/%/.test(await wx({humidity:false},{humidity:89}))&&!/%/.test(await wx({},{})));
      }
      // 8.8.0: charts in the rows — in landscape and in the panel, read once, only what is on the page
      {
        w.innerWidth=1480;w.innerHeight=822;
        const calls=[],now=Date.now(),iso=m=>new Date(now+m*60000).toISOString(),k=clone(cp);k.follow_mode='manual';
        k.rooms[0].overview.status.rows=[{type:'heating',picture:'plan'},{type:'hot_water',entity:'water_heater.w',active_entity:'binary_sensor.wh',chart:true},{type:'tariff',entity:'switch.hdo',schedule:'binary_sensor.low',chart:true},
          {type:'appliances',chart:true,entities:[{entity:'sensor.w1',name:'Washer',active_state:'run',progress:'sensor.w1p',remaining:'sensor.w1r'},{entity:'sensor.w2',name:'Dish',active_state:'run',progress:'sensor.w2p'}]},
          {entity:'sensor.hum',name:'Damp',chart:true},{entity:'sensor.txt',name:'Bin',chart:true}];
        const st={'water_heater.w':{state:'eco',attributes:{current_temperature:52,temperature:55}},'binary_sensor.wh':{state:'off',attributes:{}},'switch.hdo':{state:'on',attributes:{}},'binary_sensor.low':{state:'on',attributes:{periods_today:[{tariff:'NT',start:'00:00',end:'12:00'},{tariff:'VT',start:'12:00',end:'00:00'}]}},
          'sensor.w1':{state:'run',attributes:{}},'sensor.w1p':{state:'40',attributes:{}},'sensor.w1r':{state:'30',attributes:{unit_of_measurement:'min'},last_updated:iso(0)},'sensor.w2':{state:'ready',attributes:{}},'sensor.w2p':{state:'70',attributes:{}},'sensor.hum':{state:'58',attributes:{unit_of_measurement:'%'}},'sensor.txt':{state:'paper',attributes:{}}};
        const hh=x=>Object.assign({},h4('a',Object.assign({},st,x)),{callWS(q){if(q.type!=='history/history_during_period')return Promise.resolve({});calls.push(q);const r={};q.entity_ids.forEach(id=>{r[id]=id==='water_heater.w'?[{s:'eco',a:{current_temperature:47},lu:now/1000-80000},{s:'eco',a:{current_temperature:52},lu:now/1000-40000}]:[{s:id==='sensor.hum'?'50':'on',lu:now/1000-70000},{s:id==='sensor.hum'?'55':'off',lu:now/1000-50000}];});return Promise.resolve(r);}});
        const a=w.document.createElement('room-overlay-card');a.setConfig(clone(k));a.hass=hh();w.document.body.appendChild(a);await sleep(80);
        const ch=i=>sr(a).querySelector('[data-ovs="'+i+'"] .ch'),mine=()=>calls.filter(q=>q.entity_ids.some(x=>/water_heater.w|sensor.hum|binary_sensor.wh/.test(x)));
        t('8.8.0: a chart beside the words: water, tariff, a programme, a number',!!ch(1).querySelector('svg.ln rect')&&ch(2).querySelectorAll('.bar i').length===2&&/40 %/.test(ch(3).textContent)&&!!ch(4).querySelector('svg.ln')&&[1,2,3,4].every(i=>!ch(i).hidden));
        t('…a row that has nothing to draw keeps its words alone',ch(5).hidden&&!sr(a).querySelector('[data-ovs="0"] .ch'));
        t('…the history in two calls, for what needs it; nothing for a tariff with its switching times',mine().length===2&&mine().some(q=>q.no_attributes===false&&q.entity_ids.join()==='water_heater.w')&&mine().some(q=>q.no_attributes&&q.entity_ids.join()==='binary_sensor.wh,sensor.hum'),JSON.stringify(mine().map(q=>q.entity_ids)));
        a.hass=hh({'sensor.w1p':{state:'60',attributes:{}},'sensor.w2':{state:'run',attributes:{}}});await sleep(40);
        t('…it follows its entities; two programmes are two lines; no new reading',ch(3).querySelectorAll('.two em').length===2&&/width:60%/.test(ch(3).innerHTML)&&mine().length===2);
        const pc=clone(k);pc.rooms[0].overview.status.rows=[{type:'tariff',entity:'switch.hdo',schedule:'binary_sensor.low',chart:true,visible:[{entity:'sensor.hum',operator:'>',value:55}]}];
        const z=w.document.createElement('room-overlay-card');z.setConfig(pc);z.hass=hh();w.document.body.appendChild(z);await sleep(40);const zr=()=>sr(z).querySelector('[data-ovs="0"]'),z0=zr().querySelector('b').textContent;
        z.hass=hh({'sensor.hum':{state:'40',attributes:{}}});await sleep(20);const zh=zr().hidden;z.hass=hh();await sleep(20);
        t('8.8.1: a row that hid and came back has its words again',!!z0&&zh&&!zr().hidden&&zr().querySelector('b').textContent===z0,z0+' / '+zr().querySelector('b').textContent);z.remove();
        a.remove();t('…and stops when the card is gone',!a._scTm);
        // a phone: the page itself without charts and without reading, the panel with them and with the picture
        w.innerWidth=400;w.innerHeight=860;calls.length=0;
        const b=w.document.createElement('room-overlay-card');b.setConfig(clone(k));b.hass=hh();w.document.body.appendChild(b);await sleep(80);
        const P=()=>sr(b).querySelector('[data-section-panel="__status"]');
        t('…a phone\'s overview has none and reads nothing',!sr(b).querySelector('[data-ov-st] .ch')&&!mine().length&&!P().querySelector('room-overlay-card'));
        b._openSection('__status');await sleep(60);
        t('…its panel shows them, and the picture live',P().querySelectorAll('.ch:not([hidden])').length===4&&!!P().querySelector('.wp [data-nvs-pic="0"] room-overlay-card')&&mine().length===2);
        b._closeSection();await sleep(380);t('…the picture goes when it is closed',!P().querySelector('room-overlay-card')&&!b._nvMinis.length);b.remove();
        w.innerWidth=W0;w.innerHeight=H0;
      }
      // 8.7.1: landscape with whole photos — the room you are in is first, on a row of its own
      {
        const L=clone(cp);L.rooms[0].overview.grid=Object.assign({},L.rooms[0].overview.grid,{photo:'whole'});delete L.rooms[0].overview.grid.columns;
        const mkL=(cfg,s0)=>{const x=w.document.createElement('room-overlay-card');x.setConfig(clone(cfg));x.hass=h4(s0);w.document.body.appendChild(x);return x;},O=x=>[...sr(x).querySelectorAll('[data-ov-grid] .roc-ovt')].map(e=>cp.rooms[+e.dataset.ovt].id).join(),ld=x=>sr(x).querySelector('[data-ov-grid]').hasAttribute('data-ov-lead');
        const a=mkL(L,'Area '+ids[1]);await sleep(50);const full=ids,exp=k=>[ids[k]].concat(full.filter(x=>x!==ids[k])).join();
        t('8.7.1: in landscape the room you are in comes first',ld(a)&&O(a)===exp(1),O(a));
        const g0=a._renderGen;a.hass=h4('Area '+ids[0]);w.document.dispatchEvent(new w.Event('visibilitychange'));await sleep(30);
        t('…and trades places without a render',O(a)===exp(0)&&a._renderGen===g0,O(a));
        a._config.follow_hold=0;a._hereT0-=60000;a.hass=h4('Area '+ids[1]);await sleep(30);a._hereCT-=9000;g('rocHereTick')(a);const l20=O(a);a._hereCT-=1500;g('rocHereTick')(a);
        t('…in landscape ten',l20===exp(0)&&O(a)===exp(1),l20+' '+O(a));a.remove();
        const b=mkL(L,'unknown');await sleep(50);t('…an unknown position leaves the plain page',!ld(b)&&O(b)===full.join(),O(b));
        b.hass=h4('Area '+ids[1]);await sleep(60);t('…until it is known',ld(b)&&O(b)===exp(1),O(b));b.remove();
        const q2=clone(L);q2.room_entity=ids[1];const d=mkL(q2,'unknown');await sleep(50);t('…a device that never moves names its room instead of a sensor',ld(d)&&O(d)===exp(1),O(d));d.remove();
        const q3=clone(L);q3.rooms[0].overview.grid.columns=3;const e=mkL(q3,'Area '+ids[1]);await sleep(50);t('…a set number of columns keeps the grid as it was',!ld(e)&&O(e)===full.join());e.remove();
        const cm=g('rocOvCalm')();let ok=0;for(let i=0;i<60;i++)if(cm('1480x769',1000+i*16))ok++;
        t('8.8.4: a layout that answers itself ends; another size, or a change a second later, is laid out',ok===8&&cm('1479x769',1960)&&cm('1480x769',1970)&&cm('1480x769',4000),ok);
        const F=g('rocOvFill'),bar=()=>52,sz=x=>x.rows.map(r=>r.tiles.length).join();
        const f5=F([1.9,2.1,1.9,2.1,2.4],1157,742,12,bar),f6=F([1.9,1.9,1.9,1.9,1.9,1.9],1157,742,12,bar),fl=F([1.9,2.1,1.9,2.1,2.4],958,720,12,x=>x<300?76:52,true);
        t('rocOvFill: five rooms are two big ones and three, every row as wide as the page',sz(f5)==='2,3'&&f5.rows.every(r=>Math.abs(r.tiles.reduce((s,q)=>s+q.w,0)+12*(r.tiles.length-1)-1157)<.5)&&f5.h<=742.5,sz(f5));
        t('…six are three and three; never higher than the page',sz(f6)==='3,3'&&f6.h<=742.5,sz(f6));
        t('…with your room first: one big photo, the others below it with their own labels',sz(fl)==='1,4'&&fl.rows[0].bar===52&&fl.rows[1].bar===76&&fl.h<=720.5,JSON.stringify(fl.rows.map(r=>[r.h,r.bar])));
        t('…nothing to lay out: null',F([],900,700,8,bar)===null&&F([1.8],0,700,8,bar)===null&&F([1.8],900,20,8,bar)===null);
      }
      const p3=w.document.createElement('room-overlay-card');p3.setConfig(clone(cp));p3.hass=h4('Area '+ids[1]);w.document.body.appendChild(p3);await sleep(40);
      t('…in landscape every row is there, the one with a picture shows it too (8.8.0)',!sr(p3).querySelector('[data-ov-me]')&&!sr(p3).querySelector('.roc-ovpair')&&sr(p3).querySelectorAll('.roc-ovs-r.wp').length===1&&sr(p3).querySelectorAll('[data-ovs]').length===cp.rooms[0].overview.status.rows.length);p3.remove();
    }
    const e3=mk(clone(BASE));await sleep(30);
    t('a config without the new keys renders the page as before',!sr(e3).querySelector('.roc-ov-whole')&&!sr(e3).querySelector('[data-ov-wx]')&&!sr(e3).querySelector('.roc-ovt-bar')&&!e3._ovSt);
    e3.remove();
  }

  console.log(fails?('FAILURES: '+fails):'ALL OVERVIEW TESTS PASSED');
  process.exit(fails?1:0);
})();
