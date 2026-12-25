#!/usr/bin/env node
/**
 * Smoke tests for room-overlay-card pure functions.
 * Runs the card source in a sandboxed VM with stubbed browser globals,
 * then exercises the exported-by-declaration helper functions.
 *
 * Usage: node tests/smoke.test.js [path-to-card.js]
 */
'use strict';
const vm=require('vm');
const fs=require('fs');
const path=require('path');

const file=process.argv[2]||path.join(__dirname,'..','room-overlay-card.js');
const code=fs.readFileSync(file,'utf8');

const sandbox={
  console:console,
  document:{createElement:()=>({style:{},appendChild(){},setAttribute(){}})},
  customElements:{define(){},get(){const f=function(){};return f;},whenDefined(){return Promise.resolve();}},
  HTMLElement:class{},
  CustomEvent:class{constructor(t,o){this.type=t;Object.assign(this,o);}},
  Image:class{},
  Promise:Promise,
  setTimeout,clearTimeout,setInterval,clearInterval,
};
sandbox.window=sandbox;
vm.createContext(sandbox);
vm.runInContext(code,sandbox);
const g=sandbox;

let fails=0;
function t(name,cond){
  if(cond)console.log('PASS',name);
  else{fails++;console.log('FAIL',name);}
}

// ---- evalCond -------------------------------------------------------------
const states={'sensor.t':{state:'21.5',attributes:{hum:55}},'light.a':{state:'on',attributes:{}}};
t('evalCond state',g.evalCond({entity:'light.a',state:'on'},states)===true);
t('evalCond op >',g.evalCond({entity:'sensor.t',operator:'>',value:20},states)===true);
t('evalCond attr',g.evalCond({entity:'sensor.t',attribute:'hum',operator:'>=',value:55},states)===true);
t('evalCond and',g.evalCond({entity:'light.a',state:'on',and:{entity:'sensor.t',operator:'<',value:20}},states)===false);
t('evalCond or-fallback',g.evalCond({entity:'light.a',state:'off',or:{entity:'sensor.t',operator:'>',value:20}},states)===true);
t('evalCond missing entity',g.evalCond({entity:'x.y',state:'on'},states)===false);

// ---- gradients ------------------------------------------------------------
const grad=[{value:0,color:'#000000'},{value:100,color:'#ffffff'}];
t('lerp mid',g.lerpColorGradient(grad,50)==='rgb(128,128,128)');
t('lerp clamp low',g.lerpColorGradient(grad,-5)==='#000000');
t('lerp presorted',g.lerpColorGradient(grad,100,true)==='#ffffff');

// ---- CSS filter parse/build ------------------------------------------------
const pf=g.parseFilterStr('brightness(0.5) sepia(0.3)');
t('parseFilterStr',Math.abs(pf.brightness-0.5)<1e-9&&Math.abs(pf.sepia-0.3)<1e-9);
t('buildFilterStr none',g.buildFilterStr({brightness:1,sepia:0})==='none');

// ---- YAML subset ------------------------------------------------------------
const y1=g._yParse('action: navigate\nnavigation_path: /lovelace/2');
t('yaml simple map',y1&&y1.action==='navigate'&&y1.navigation_path==='/lovelace/2');
const y2=g._yParse('opacity:\n  - condition:\n      entity: light.a\n      state: "on"\n    value: 0.9\n  - value: 0');
t('yaml nested list',y2&&Array.isArray(y2.opacity)&&y2.opacity[0].condition.entity==='light.a'&&y2.opacity[0].condition.state==='on'&&y2.opacity[0].value===0.9&&y2.opacity[1].value===0);
const y3=g._yParse('entity: light.bed\ndirection: vertical\nlive: true\nmin: 0\nmax: 100');
t('yaml slider cfg',y3&&y3.live===true&&y3.max===100);
const y4=g._yParse('- condition:\n    entity: sun.sun\n    state: below_horizon\n  image: /local/night.png\n- image: /local/day.png');
t('yaml top list',Array.isArray(y4)&&y4[0].condition.entity==='sun.sun'&&y4[1].image==='/local/day.png');
const obj={action:'call-service',service:'light.turn_on',target:{entity_id:'light.a'},data:{brightness_pct:60},list:[{a:1},{b:'x y'}]};
t('yaml roundtrip',JSON.stringify(g._yParse(g._yDump(obj,0)))===JSON.stringify(obj));
const y5=g._yParse('{action: toggle, entity: light.a}');
t('yaml flow map',y5&&y5.action==='toggle'&&y5.entity==='light.a');

// ---- sizing / misc -----------------------------------------------------------
t('resolveSize pct',g.resolveSize('10%',300)==='30px');
t('resolveSize px',g.resolveSize('14px',300)==='14px');
const bg=g.blindToGaugeConfig({id:'b1',entity:'cover.x',blind_type:'roller'});
t('blind roller',bg.length===1&&bg[0].id==='__bl_b1'&&bg[0].orientation==='top');
const bgVt=g.blindToGaugeConfig({id:'b2',entity:'cover.x',blind_type:'roller',visible_template:'{{ 1 }}'});
t('blind passes visible_template',bgVt[0].visible_template==='{{ 1 }}');
const bgTo=g.blindToGaugeConfig({id:'b3',entity:'cover.x',blind_type:'roller',top_offset:3.4});
t('blind passes top_offset',bgTo[0].top_offset===3.4);
const bgNoTo=g.blindToGaugeConfig({id:'b4',entity:'cover.x',blind_type:'roller'});
t('blind omits top_offset when unset',bgNoTo[0].top_offset===undefined);
t('rocApplyTopOffset raw0 -> offset',g.rocApplyTopOffset(0,3.4)===3.4);
t('rocApplyTopOffset raw100 -> 100 (unaffected)',g.rocApplyTopOffset(100,3.4)===100);
t('rocApplyTopOffset raw50 -> midpoint',Math.abs(g.rocApplyTopOffset(50,3.4)-51.7)<0.001);
t('rocApplyTopOffset offset 0 = identity',g.rocApplyTopOffset(42,0)===42);
t('rocApplyTopOffset undefined offset = identity',g.rocApplyTopOffset(42,undefined)===42);
t('rocApplyTopOffset clamps runaway offset (100-><100 divide-by-zero guard)',isFinite(g.rocApplyTopOffset(0,100)));
t('rocApplyTopOffset clamps negative offset',g.rocApplyTopOffset(0,-10)===0);

// ---- day_night phase calibration — rocDayNightShift (v6.1.0) -----------------
// Returned value is in PERIODS. frac()==0 -> layers aligned (see-through),
// frac()==0.5 -> anti-phase (blackout).
const _dnFrac=x=>x-Math.floor(x);
const _dnOverlap=x=>1-Math.abs(2*_dnFrac(x)-1);   // 0 = see-through, 1 = blackout
t('rocDayNightShift open end = shift_start',g.rocDayNightShift(0,0.25,8.5,false)===0.25);
t('rocDayNightShift linear in raw',Math.abs(g.rocDayNightShift(0.5,0,8,false)-4)<1e-9);
t('rocDayNightShift closed end = start+turns',Math.abs(g.rocDayNightShift(1,0.25,8,false)-8.25)<1e-9);
t('rocDayNightShift clamps raw below 0',g.rocDayNightShift(-3,0,8.5,false)===0);
t('rocDayNightShift clamps raw above 1',Math.abs(g.rocDayNightShift(7,0,8.5,false)-8.5)<1e-9);
t('rocDayNightShift undefined turns = no movement',g.rocDayNightShift(1,0.3,undefined,false)===0.3);
// snap: nudge turns so fully closed lands exactly on anti-phase (full blackout)
t('rocDayNightShift snap: odd slat_count/2 already lands on blackout',
  Math.abs(_dnOverlap(g.rocDayNightShift(1,0,8.5,true))-1)<1e-9);
t('rocDayNightShift snap: even slat_count/2 gets nudged to blackout',
  Math.abs(_dnOverlap(g.rocDayNightShift(1,0,8,true))-1)<1e-9);
t('rocDayNightShift snap: nudged value stays within half a period of the measured one',
  Math.abs(g.rocDayNightShift(1,0,8,true)-8)<=0.5);
t('rocDayNightShift snap: composes with a non-zero shift_start',
  Math.abs(_dnOverlap(g.rocDayNightShift(1,0.3,8,true))-1)<1e-9);
t('rocDayNightShift snap: open end is still exactly shift_start',
  g.rocDayNightShift(0,0.3,8,true)===0.3);
t('rocDayNightShift snap: never returns a negative slope',
  g.rocDayNightShift(1,0.9,0,true)>=g.rocDayNightShift(0,0.9,0,true));
// the reserve must NOT move the phase — that was the pre-6.1.0 bug. Same raw
// position => same phase, whatever top_offset is, because the caller feeds rawPct.
t('rocDayNightShift is independent of top_offset by construction',
  g.rocDayNightShift(0,0,8.5,true)===0);
const bgDn=g.blindToGaugeConfig({id:'b5',entity:'cover.x',blind_type:'day_night',
  slat_count:17,shift_turns:6.5,shift_start:0.4,shift_snap:false,shift_legacy:true});
t('blind passes shift_turns',bgDn[0].shift_turns===6.5);
t('blind passes shift_start',bgDn[0].shift_start===0.4);
t('blind passes shift_snap',bgDn[0].shift_snap===false);
t('blind passes shift_legacy',bgDn[0].shift_legacy===true);
const bgDnBare=g.blindToGaugeConfig({id:'b6',entity:'cover.x',blind_type:'day_night',slat_count:17});
t('blind omits shift_* when unset',bgDnBare[0].shift_turns===undefined&&bgDnBare[0].shift_start===undefined
  &&bgDnBare[0].shift_snap===undefined&&bgDnBare[0].shift_legacy===undefined);
t('roller blind never carries shift_* keys',
  g.blindToGaugeConfig({id:'b7',entity:'cover.x',blind_type:'roller',shift_turns:3})[0].shift_turns===undefined);

// ---- nav.live: full — rocBuildMiniConfig (NAV_LIVE_FULL_PLAN.md §5) ----------
const _miniBase={
  type:'custom:room-overlay-card',url_sync:true,zoom:{enabled:true},parallax:{strength:5},
  cards_above:[{type:'markdown',content:'top'}],cards_below:[{type:'markdown',content:'bot'}],
  light_controls:{entities:['light.a']},elements:[{type:'entities',entities:['sensor.x']}],
  gauges:[{id:'g1',entity:'sensor.g'}],labels:[{id:'l1',entity:'sensor.l'}],icons:[{id:'i1',entity:'light.i'}],
  weather_entity:'weather.home',camera_refresh:10,
  blinds:[{id:'bl1',entity:'cover.x',control:{presets:[{position:50}]}}],
  nav:{style:'thumbnails',live:'full',mini:{templates:true,width_ref:480}},
  rooms:[
    {id:'r0',base_image:'/a.webp',cards_above:[{type:'markdown',content:'r0-top'}],
      blinds:[{id:'bl2',entity:'cover.y',control:{presets:[]}}]},
    {id:'r1',base_image:'/b.webp',base_camera:'camera.r1',camera_refresh:5,
      gauges:[{id:'g2',entity:'sensor.g2'}],elements:[{type:'entities',entities:['sensor.y']}]}
  ]
};
const mc0=g.rocBuildMiniConfig(_miniBase,0);
t('mini: flags set',mc0._roc_mini===true&&mc0._roc_preview===true&&mc0._roc_mini_templates===true);
t('mini: follow_mode manual, test_mode off',mc0.follow_mode==='manual'&&mc0.test_mode===false);
t('mini: nav wiped (recursion guard)',mc0.nav&&mc0.nav.style==='none');
t('mini: url_sync/zoom/parallax stripped',mc0.url_sync===undefined&&mc0.zoom===undefined&&mc0.parallax===undefined);
t('mini: cards_above/below/light_controls stripped top-level',mc0.cards_above===undefined&&mc0.cards_below===undefined&&mc0.light_controls===undefined);
t('mini: cards_above stripped per-room too',mc0.rooms[0].cards_above===undefined);
t('mini: blind control stripped (top-level + per-room)',mc0.blinds[0].control===undefined&&mc0.rooms[0].blinds[0].control===undefined);
t('mini: full = everything else kept (elements/gauges/labels/icons/weather)',
  Array.isArray(mc0.elements)&&mc0.elements.length===1&&
  Array.isArray(mc0.gauges)&&mc0.gauges.length===1&&
  Array.isArray(mc0.labels)&&mc0.labels.length===1&&
  Array.isArray(mc0.icons)&&mc0.icons.length===1&&
  mc0.weather_entity==='weather.home');
t('mini: camera_refresh untouched when room has no base_camera',mc0.rooms[0].camera_refresh===undefined);
const mc1=g.rocBuildMiniConfig(_miniBase,1);
t('mini: camera_refresh clamped >=30 when room has base_camera',mc1.rooms[1].camera_refresh===30);
const _miniNoTpl=g.rocBuildMiniConfig(Object.assign({},_miniBase,{nav:{style:'thumbnails',live:'full'}}),0);
t('mini: templates default false when nav.mini absent',_miniNoTpl._roc_mini_templates===false);
t('mini: original config untouched (deep clone, not mutated)',_miniBase.cards_above.length===1&&_miniBase.blinds[0].control!==undefined&&_miniBase.rooms[0].cards_above.length===1);

// ---- nav.live: custom — per-element nav_mini opt-in filtering (plan §13) ----
const _customBase={
  type:'custom:room-overlay-card',
  gauges:[{id:'g1',entity:'sensor.g',nav_mini:true},{id:'g2',entity:'sensor.g2'}],
  labels:[{id:'l1',entity:'sensor.l'}],
  icons:[{id:'i1',entity:'light.i',nav_mini:true},{id:'i2',entity:'light.i2',nav_mini:false}],
  badges:[{id:'bd1',icon:'mdi:x'},{id:'bd2',icon:'mdi:y',nav_mini:true}],
  blinds:[{id:'bl1',entity:'cover.x',nav_mini:true,control:{presets:[]}},{id:'bl2',entity:'cover.y'}],
  elements:[{id:'el1',card:{type:'markdown'}}],
  weather_overlay:{entity:'weather.home'},
  nav:{style:'thumbnails',live:'custom'},
  rooms:[
    {id:'r0',base_image:'/a.webp',weather_nav_mini:true},
    {id:'r1',base_image:'/b.webp',gauges:[{id:'g3',entity:'sensor.g3',nav_mini:true},{id:'g4',entity:'sensor.g4'}]}
  ]
};
const cc0=g.rocBuildMiniConfig(_customBase,0);
t('custom: only nav_mini:true gauges kept (top-level default array)',cc0.gauges.length===1&&cc0.gauges[0].id==='g1');
t('custom: labels with no nav_mini at all excluded (nothing opted in)',cc0.labels.length===0);
t('custom: icons — true kept, explicit false excluded',cc0.icons.length===1&&cc0.icons[0].id==='i1');
t('custom: badges filtered',cc0.badges.length===1&&cc0.badges[0].id==='bd2');
t('custom: blinds filtered (control still stripped separately, always-off)',cc0.blinds.length===1&&cc0.blinds[0].id==='bl1'&&cc0.blinds[0].control===undefined);
t('custom: elements with no nav_mini excluded',cc0.elements.length===0);
t('custom: weather kept — room 0 opts in via its OWN weather_nav_mini, overlay lives top-level',!!cc0.weather_overlay&&cc0.weather_overlay.entity==='weather.home');
const cc1=g.rocBuildMiniConfig(_customBase,1);
t('custom: weather stripped for a room that does not opt in (no fallback to another room)',cc1.weather_overlay===undefined);
t('custom: room-level gauge array filtered independently of the top-level one',cc1.rooms[1].gauges.length===1&&cc1.rooms[1].gauges[0].id==='g3');
const _customTopWx=g.rocBuildMiniConfig(Object.assign({},_customBase,{weather_nav_mini:true,rooms:[{id:'r0',base_image:'/a.webp'}]}),0);
t('custom: weather kept via top-level default when the room sets nothing of its own',!!_customTopWx.weather_overlay);
const cFull=g.rocBuildMiniConfig(Object.assign({},_customBase,{nav:{style:'thumbnails',live:'full'}}),0);
t('full (not custom) ignores nav_mini entirely — everything still kept',cFull.gauges.length===2&&cFull.labels.length===1&&cFull.badges.length===2&&!!cFull.weather_overlay);
t('escA',g.escA('a"b<c>')==='a&quot;b&lt;c&gt;');

// ---- v1.4: tmplTruthy ----------------------------------------------------------
t('tmplTruthy true',g.tmplTruthy(true)===true);
t('tmplTruthy "on"',g.tmplTruthy('on')===true);
t('tmplTruthy number',g.tmplTruthy(22.5)===true);
t('tmplTruthy false',g.tmplTruthy(false)===false);
t('tmplTruthy "off"',g.tmplTruthy('off')===false);
t('tmplTruthy "0"',g.tmplTruthy('0')===false);
t('tmplTruthy unavailable',g.tmplTruthy('unavailable')===false);
t('tmplTruthy empty',g.tmplTruthy('')===false);
t('tmplTruthy null',g.tmplTruthy(null)===false);

// ---- v1.4: relTime ---------------------------------------------------------------
const fiveMinAgo=new Date(Date.now()-5*60*1000).toISOString();
const rt=g.relTime(fiveMinAgo,'en');
t('relTime 5 min ago',typeof rt==='string'&&/5/.test(rt)&&/min/i.test(rt));
const twoHrs=new Date(Date.now()-2*3600*1000).toISOString();
t('relTime hours',/2/.test(g.relTime(twoHrs,'en')));
t('relTime invalid input',g.relTime('not-a-date','en')==='not-a-date');

// ---- v1.5: legacy mobile block (v4: read via the portrait profile) -----------
const mi={top:'10%',left:'20%',size:'20px',mobile:{top:'50%',size:'30px'}};
const ma=g.tApply(mi,'portrait');
t('tApply legacy mobile via portrait',ma.top==='50%'&&ma.size==='30px'&&ma.left==='20%');
t('tApply null profile inactive',g.tApply(mi,null).top==='10%');
t('tApply no override key',g.tApply({top:'1%'},'portrait').top==='1%');

// ---- v3.0.7: rocRatio, escSel, Jinja YAML guard ------------------------------
t('rocRatio W/H string',Math.abs(g.rocRatio('16/9')-16/9)<1e-9);
t('rocRatio number',g.rocRatio(1.78)===1.78);
t('rocRatio numeric string',g.rocRatio('1.5')===1.5);
t('rocRatio invalid',g.rocRatio('abc')===null&&g.rocRatio('0/9')===null&&g.rocRatio(null)===null&&g.rocRatio('')===null);
t('rocRatio negative',g.rocRatio(-2)===null);
t('escSel plain id untouched',g.escSel('plain_id-1')==='plain_id-1');
t('escSel escapes double quote',/\\/.test(g.escSel('a"b')));
t('yaml Jinja scalar kept as string',g._yParseScalar("{{ states('sensor.x') == 'on' }}")==="{{ states('sensor.x') == 'on' }}");
t('yaml Jinja statement kept as string',g._yParseScalar('{% if x %}1{% endif %}')==='{% if x %}1{% endif %}');
t('yaml inline map still parses',JSON.stringify(g._yParseScalar('{a: 1}'))==='{"a":1}');
t('yaml Jinja roundtrip via parse',(function(){const o=g._yParse('visible_template: {{ is_state(\'light.a\',\'on\') }}');return o&&o.visible_template==="{{ is_state('light.a','on') }}";})());

// ---- v3.1.0: bmFilter (brightness model → CSS filter) ------------------------
const bmStates={'sensor.lux':{state:'50',attributes:{}},'sun.sun':{state:'below_horizon',attributes:{}}};
const bm={source:[{entity:'sensor.lux',min_input:0,max_input:100}],filter_gradient:[{value:0,filter:'brightness(0.4)'},{value:100,filter:'brightness(1)'}]};
t('bmFilter null when model absent',g.bmFilter(null,bmStates)===null&&g.bmFilter({source:[]},bmStates)===null);
t('bmFilter interpolates midpoint',g.bmFilter(bm,bmStates)==='brightness(0.7)');
t('bmFilter none when no source matches',g.bmFilter({source:[{entity:'sensor.missing'}],filter_gradient:bm.filter_gradient},bmStates)==='none');
t('bmFilter respects source condition',g.bmFilter({source:[{entity:'sensor.lux',condition:{entity:'sun.sun',state:'above_horizon'}}],filter_gradient:bm.filter_gradient},bmStates)==='none');
t('bmFilter clamps below min',g.bmFilter({source:[{entity:'sensor.lux',min_input:60,max_input:160}],filter_gradient:bm.filter_gradient},bmStates)==='brightness(0.4)');

// ---- v8.8.0: the charts of the status rows ------------------------------------
{
  const J=x=>JSON.stringify(x),now=new Date(2026,11,25,14,30).getTime(),iso=m=>new Date(now+m*60000).toISOString();
  t('8.8.0: Czech times: ve 2:30, ve 14:37, v 5:00, v 1:40',['hotovo v 2:30','hotovo v 14:37','v 5:00','hotovo v 1:40','hotovo v 21:05'].map(s=>g.rocCsAt('cs',s)).join('|')==='hotovo ve 2:30|hotovo ve 14:37|v 5:00|hotovo v 1:40|hotovo ve 21:05'&&g.rocCsAt('en','v 2:30')==='v 2:30');
  t('…today\'s switching times from an attribute, to the end of the day',J(g.rocScSchedule({attributes:{periods_today:[{tariff:'NT',start:'00:00',end:'01:40'},{tariff:'VT',start:'01:40',end:'02:20'},{tariff:'NT',start:'22:40',end:'00:00'}]}}))==='[[0,100,false],[100,140,true],[1360,1440,false]]'&&g.rocScSchedule({attributes:{a:[1,2],b:'x'}})===null&&g.rocScSchedule(null)===null);
  const d0=new Date(2026,11,25).getTime(),h=x=>d0+x*3600000;
  t('…without them: what was, and until the next change',J(g.rocScToday([[h(-3),'off'],[h(6),'on'],[h(7),'off']],'on',false,h(18),now))==='[[0,360,false],[360,420,true],[420,870,false],[870,1080,false]]',J(g.rocScToday([[h(-3),'off'],[h(6),'on'],[h(7),'off']],'on',false,h(18),now)));
  t('…a day bar: the high tariff in red, now where it is',/left:10%;width:5%;background:var\(--roc-alert-c\)/.test(g.rocScDayBar('en',[[0,144,false],[144,216,true]],now))&&/class="now" style="left:60.42%/.test(g.rocScDayBar('en',[[0,144,false]],now)));
  const job={queues:{'vacuum.s6':{items:[{state:'done',est_min:10,pct:100},{state:'active',est_min:10,pct:50,finish_at:iso(5)}]},'vacuum.s7':{items:[{state:'done',est_min:9}]},'vacuum.s8':{items:[{state:'queued',est_min:20,pct:0,finish_at:null,held:'x'}]},'vacuum.idle':{items:[]}}};
  const V=g.rocScJob(job,{'vacuum.s6':{attributes:{friendly_name:'S6 Kitchen'}},'vacuum.s7':{attributes:{friendly_name:'S7 MaxV'}},'vacuum.s8':{attributes:{friendly_name:'S8 MaxV Ultra'}}},now);
  t('…a cleaning job: what is left of each queue and how much is done',J(V)==='[{"n":"S6","done":false,"min":5,"p":75},{"n":"S7","done":true,"min":null,"p":100},{"n":"S8","done":false,"min":null,"p":0}]',J(V));
  t('…names as short as they can be told apart',g.rocScShort(['S7 MaxV','S7 Bunker','Rocky']).join()==='S7 MaxV,S7 Bunker,Rocky'&&g.rocScShort(['A','A B']).join()==='A,A B');
  const R=g.rocScRooms([{name:'Hall',last_dry:iso(-60),last_wet:iso(-30)},{name:'Living',last_dry:iso(-9*1440),last_wet:iso(-3*1440)},{name:'Bath',last_wet:iso(-3*1440-10)},{name:'New'}],x=>x.name,now);
  t('…a room is as clean as its older pass; the oldest first, one never cleaned left out',J(R.map(r=>[r.n,r.d]))==='[["Living",9],["Bath",3],["Hall",0]]',J(R));
  const e=g.rocScEnd({state:'1.5',attributes:{unit_of_measurement:'h'},last_updated:iso(-10)},now);
  t('…a programme ends when the sensor said, not later with every minute',Math.round((e-now)/60000)===80&&isNaN(g.rocScEnd({state:'unavailable',attributes:{}},now)));
  const l=g.rocScLine('en',[[now-90000000,50],[now-43200000,'52'],[now,51]],now-86400000,now,[[now-86400000,now-43200000]],6,'red',v=>v+'°');
  t('…a line over 24 hours with the heating behind it; nothing to draw, nothing drawn',/<rect x="0" y="0" width="50"/.test(l)&&/M0 /.test(l)&&/50° to 52°/.test(l)&&g.rocScLine('en',[],0,1,[],1,'red',String)===null);
}
// ---- v8.8.2: animated pictures are not resampled ------------------------------
{
  const B=(...p)=>Uint8Array.from([].concat(...p.map(x=>typeof x==='string'?[...x].map(c=>c.charCodeAt(0)):x))),Z=[0,0,0,0],sig=[137].concat([...'PNG\r\n\x1a\n'].map(c=>c.charCodeAt(0))),ch=(t,n)=>[0,0,0,n].concat([...t].map(c=>c.charCodeAt(0)),Array(n+4).fill(0));
  t('8.8.2: an animated WebP, GIF, APNG or AVIF is known by its first bytes',g.rocHqAnimated(B('RIFF',Z,'WEBPVP8X',[10,0,0,0,2+16,0,0,0]))&&g.rocHqAnimated(B('GIF89a',Z))&&g.rocHqAnimated(B(sig,ch('IHDR',13),ch('acTL',8),ch('IDAT',9)))&&g.rocHqAnimated(B(Z,'ftypavis')));
  t('…a still one is not',!g.rocHqAnimated(B('RIFF',Z,'WEBPVP8X',[10,0,0,0,16,0,0,0]))&&!g.rocHqAnimated(B('RIFF',Z,'WEBPVP8 ',[10,0,0,0,2,0]))&&!g.rocHqAnimated(B(sig,ch('IHDR',13),ch('IDAT',9),ch('acTL',8)))&&!g.rocHqAnimated(B(Z,'ftypavif'))&&!g.rocHqAnimated(B([255,216,255]))&&!g.rocHqAnimated(B([])));
}
// ---- v4.0: layout profiles ---------------------------------------------------
t('rocProfile portrait by ratio',g.rocProfile({},390,750)==='portrait');
t('rocProfile landscape by ratio',g.rocProfile({},1920,1000)==='landscape');
t('rocProfile threshold',g.rocProfile({layout:{threshold:1.4}},1300,1000)==='portrait');
t('rocProfile force portrait',g.rocProfile({layout:{orientation:'portrait'}},1920,1000)==='portrait');
t('rocProfile force landscape',g.rocProfile({layout:{orientation:'landscape'}},390,750)==='landscape');
t('rocProfile zero dims → landscape',g.rocProfile({},0,0)==='landscape');
t('rocProfile by_browser default auto',g.rocProfile({layout:{orientation:{by_browser:{tabX:'landscape'},default:'auto'}}},390,750)==='portrait');
g.browser_mod={browserID:'tab1'};
t('rocProfile by_browser pin wins',g.rocProfile({layout:{orientation:{by_browser:{tab1:'landscape'}}}},390,750)==='landscape');
delete g.browser_mod;
const _ti={top:'10%',size:'20px',portrait:{top:'8%'},desktop:{top:'12%',size:'30px'}};
t('tApply portrait merges over base',g.tApply(_ti,'portrait').top==='8%'&&g.tApply(_ti,'portrait').size==='20px');
t('tApply landscape reads legacy desktop',g.tApply(_ti,'landscape').top==='12%'&&g.tApply(_ti,'landscape').size==='30px');
t('tApply null = base',g.tApply(_ti,null).top==='10%');
t('tVal scalar passthrough',g.tVal('16/9','portrait')==='16/9');
t('tVal per-profile exact',g.tVal({portrait:'4/3',landscape:'16/9'},'portrait')==='4/3');
t('tVal legacy mobile→portrait',g.tVal({mobile:'4/3',desktop:'16/9'},'portrait')==='4/3');
t('tVal legacy desktop→landscape',g.tVal({mobile:'4/3',desktop:'16/9'},'landscape')==='16/9');
t('tVal cross-profile fallback',g.tVal({landscape:'21/9'},'portrait')==='21/9');
t('tVal empty → undefined',g.tVal({},'portrait')===undefined);
t('tVal null profile → landscape',g.tVal({desktop:'16/9',mobile:'4/3'},null)==='16/9');
// grid + stage helpers
t('rocGridCss tracks',(function(){const s=g.rocGridCss({columns:[85,15],rows:[10,90]},'');return s.indexOf('grid-template-columns:85% 15%;')>=0&&s.indexOf('grid-template-rows:10% 90%;')>=0;})());
t('rocGridCss gap',/gap:8px;/.test(g.rocGridCss({rows:[100]},'8px')));
t('rocGridCss default 100%',/grid-template-columns:100%;/.test(g.rocGridCss({},'')));
t('rocRegionCss row/col',g.rocRegionCss({row:'1/6',col:2}).indexOf('grid-row:1/6;grid-column:2;')===0);
t('rocRegionCss default col 1',/grid-column:1;/.test(g.rocRegionCss({row:3})));
t('rocRegionCss overflow auto',/overflow:auto/.test(g.rocRegionCss({row:1,overflow:'auto'})));
t('rocRegionCss default hidden',/overflow:hidden/.test(g.rocRegionCss({row:1})));
t('containStage letterboxes',(function(){const s=g.containStage(1000,1000,2);return s.w===1000&&s.h===500&&s.top===250&&s.left===0;})());
t('coverStage covers',(function(){const s=g.coverStage(1000,1000,2);return s.h===1000&&s.w===2000&&s.left===-500;})());
// v3 → v4 auto-migration
const _m=g.rocMigrateLayout({base_image:'/local/x.webp',aspect_ratio:{mobile:'4/3',desktop:'16/9'},max_height:'70vh',breakpoints:{mobile:500},mobile_breakpoint:600,cards_above:[{type:'x',media:'mobile'}],zones:[{id:'z',mobile:{top:'5%'},ultrawide:{top:'7%'}}],light_controls:{entities:['light.a'],height:{mobile:20,desktop:60}}});
t('mig adds layout',!!_m.layout&&!!_m.layout.portrait&&!!_m.layout.landscape);
t('mig height viewport',_m.layout.height==='viewport');
t('mig scalar → per-profile',_m.aspect_ratio.portrait==='4/3'&&_m.aspect_ratio.landscape==='16/9');
t('mig drops max_height/breakpoints',_m.max_height===undefined&&_m.breakpoints===undefined&&_m.mobile_breakpoint===undefined);
t('mig strip media',_m.cards_above[0].media==='portrait');
t('mig element blocks',_m.zones[0].portrait.top==='5%'&&_m.zones[0].landscape.top==='7%'&&_m.zones[0].mobile===undefined&&_m.zones[0].ultrawide===undefined);
t('mig lc height',_m.light_controls.height.portrait===20&&_m.light_controls.height.landscape===60);
t('mig image placed',_m.layout.landscape.place.image.row>=1);
t('mig rows sum ≤100',_m.layout.landscape.rows.reduce(function(a,b){return a+b;},0)<=100);
t('mig respects existing layout',(function(){const c={base_image:'x',layout:{portrait:{rows:[100]}}};return g.rocMigrateLayout(c)===c;})());
t('mig nav side rail',(function(){const c=g.rocMigrateLayout({rooms:[{id:'a',base_image:'x'},{id:'b',base_image:'y'}],nav:{position:'left'}});return c.layout.landscape.columns.length===2&&c.layout.landscape.place.nav.col===1&&c.layout.portrait.columns.length===1;})());
const warm=g.kelvinToRgb(2700),cold=g.kelvinToRgb(6500);
t('kelvin warm is reddish',warm[0]===255&&warm[2]<warm[0]);
t('kelvin cold has blue',cold[2]>200);
const tf=g.tintFilter([255,0,0]);
t('tintFilter format',/sepia\(1\) saturate\([\d.]+\) hue-rotate\(-?\d+deg\) brightness\([\d.]+\)/.test(tf));
const tfB=g.tintFilter([0,0,255]);
t('tintFilter blue rotates further',tfB.includes('hue-rotate(202deg)'));

// ---- v1.6: multiroom helpers -------------------------------------------------
const mc={aspect_ratio:'16/9',haptic:false,rooms:[{id:'livingroom',name:'Obývák',base_image:'/local/a.webp',zones:[{id:'z1'}]},{id:'bedroom',name:'Bedroom',base_image:'/local/b.webp',area_match:['Ložnice','Bed Room']}]};
const m0=g.roomMerge(mc,0),m1=g.roomMerge(mc,1);
t('roomMerge room 0 inherits shared keys',m0.base_image==='/local/a.webp'&&m0.aspect_ratio==='16/9'&&m0.haptic===false&&m0.zones.length===1);
t('roomMerge room 1 does not leak room 0',m1.base_image==='/local/b.webp'&&m1.zones===undefined);
t('roomMerge passthrough without rooms',g.roomMerge({base_image:'/x.png'},0).base_image==='/x.png');
t('roomMerge clamps index',g.roomMerge(mc,99).base_image==='/local/b.webp');
t('roomMatch by id',g.roomMatch(mc,'bedroom')===1);
t('roomMatch by name',g.roomMatch(mc,'Obývák')===0);
t('roomMatch by area alias (ci)',g.roomMatch(mc,'ložnice')===1);
t('roomMatch miss',g.roomMatch(mc,'garage')===-1);
t('roomMatch empty/null',g.roomMatch(mc,'')===-1&&g.roomMatch(mc,null)===-1);
t('cfgKey from rooms[0]',g.cfgKey(mc)==='img:/local/a.webp|');
t('cfgKey card_id wins',g.cfgKey({card_id:'flat1',base_image:'/x'})==='id:flat1');
t('cfgKey single-room',g.cfgKey({base_image:'/x.png'})==='img:/x.png|');
t('shared defaults: top-level zones inherited by rooms',g.roomMerge({zones:[{id:'s'}],rooms:[{id:'a',base_image:'/a'}]},0).zones[0].id==='s');

// ---- v2.1: coverStage (lock_aspect) ----------------------------------------
// Box wider than design → scaled by width, overflows vertically (top/bottom crop)
const cs1=g.coverStage(1000,400,1); // da=1 (square design) in a 1000x400 box
t('coverStage wide box: width fills',cs1.w===1000&&cs1.h===1000);
t('coverStage wide box: centered vertically',cs1.left===0&&cs1.top===-300);
// Box taller than design → scaled by height, overflows horizontally
const cs2=g.coverStage(400,1000,1);
t('coverStage tall box: height fills',cs2.h===1000&&cs2.w===1000);
t('coverStage tall box: centered horizontally',cs2.top===0&&cs2.left===-300);
// Exact match → no crop, no offset
const cs3=g.coverStage(1600,900,1600/900);
t('coverStage exact: no offset',Math.abs(cs3.left)<1e-6&&Math.abs(cs3.top)<1e-6&&Math.round(cs3.w)===1600&&Math.round(cs3.h)===900);
t('coverStage guards bad input',g.coverStage(0,100,1)===null&&g.coverStage(100,100,0)===null&&g.coverStage(100,100,-1)===null);

// ---- v3.2.0: light_controls lux ring ----------------------------------------
t('rgbToHsl blue',(function(){const h=g.rgbToHsl(38,26,102);return Math.round(h[0])===249&&Math.round(h[1])===59&&Math.round(h[2])===25;})());
t('toHslParts hex',(function(){const h=g.toHslParts('#f4c025');return Math.round(h[0])===45&&Math.round(h[1])===90&&Math.round(h[2])===55;})());
t('toHslParts passes hsl through',(function(){const h=g.toHslParts('hsl(200,50%,20%)');return h[0]===200&&h[1]===50&&h[2]===20;})());
t('toHslParts null on garbage',g.toHslParts('not-a-color')===null&&g.toHslParts(null)===null);
t('lcBorderColor low anchor (lux 0)',g.lcBorderColor(0,{lux_max:50})==='hsl(249.5,59.4%,25.1%)');
t('lcBorderColor midpoint (lux 25)',g.lcBorderColor(25,{lux_max:50})==='hsl(147.2,74.9%,40.1%)');
t('lcBorderColor high anchor (lux 50)',g.lcBorderColor(50,{lux_max:50})==='hsl(44.9,90.4%,55.1%)');
t('lcBorderColor clamps above max',g.lcBorderColor(999,{lux_max:50})===g.lcBorderColor(50,{lux_max:50}));
t('lcBorderColor clamps below 0',g.lcBorderColor(-10,{lux_max:50})===g.lcBorderColor(0,{lux_max:50}));
t('lcBorderColor custom anchors',g.lcBorderColor(50,{lux_max:100,color_low:'hsl(200,50%,20%)',color_high:'#ff0000'})==='hsl(100,75%,35%)');
t('lcBorderColor bad/missing lux is low anchor',g.lcBorderColor(undefined,{lux_max:50})===g.lcBorderColor(0,{lux_max:50}));
t('lcNormEnts strings + objects',JSON.stringify(g.lcNormEnts({entities:['light.a',{entity:'light.b',name:'B'}]}))==='[{"entity":"light.a"},{"entity":"light.b","name":"B"}]');
t('lcNormEnts drops entryless items',g.lcNormEnts({entities:[{name:'x'},null,'light.c']}).length===1);
t('lcNormEnts empty/absent',g.lcNormEnts({}).length===0&&g.lcNormEnts(null).length===0);

t('lcResolveHeight px number',g.lcResolveHeight(20,'desktop')===20);
t('lcResolveHeight px string',g.lcResolveHeight('40px','desktop')===40);
t('lcResolveHeight vh (800 vp fallback)',g.lcResolveHeight('5vh','desktop')===40);
t('lcResolveHeight % of screen height',g.lcResolveHeight('10%','desktop')===80);
t('lcResolveHeight per-profile object',g.lcResolveHeight({portrait:20,landscape:60},'landscape')===60&&g.lcResolveHeight({mobile:20,desktop:60},'landscape')===60);
t('lcResolveHeight default when empty',g.lcResolveHeight(null,'desktop')===20&&g.lcResolveHeight('','desktop')===20);
t('lcResolveHeight garbage falls back',g.lcResolveHeight('abc','desktop')===20);

t('lcSliderCss bg + border !important',(function(){const c=g.lcSliderCss('#000000','hsl(45,90%,55%)');return c.indexOf('--bsc-background:#000000 !important')>=0&&c.indexOf('--bsc-border-color:hsl(45,90%,55%) !important')>=0&&c.indexOf('#container')>=0;})());
t('lcSliderCss omits empty border',g.lcSliderCss('#111','').indexOf('--bsc-border-color')<0);

// ---- v3.3.0: cover control (roleta) ----------------------------------------
t('ccColor HA name',g.ccColor('indigo')==='#4e5cb5'&&g.ccColor('blue-grey')==='#607d8b');
t('ccColor passthrough css',g.ccColor('#abcdef')==='#abcdef'&&g.ccColor('rgba(1,2,3,0.5)')==='rgba(1,2,3,0.5)');
t('ccColor empty',g.ccColor('')===''&&g.ccColor(null)==='');
t('coverControlNorm none',g.coverControlNorm({id:'b',entity:'cover.x'})===null);
t('coverControlNorm off',g.coverControlNorm({id:'b',entity:'cover.x',control:{display:'off'}})===null);
t('coverControlNorm no entity',g.coverControlNorm({id:'b',control:{display:'dock'}})===null);
const _ccn=g.coverControlNorm({id:'b1',entity:'cover.x',control:{display:'dock',dock_side:'left',slider:false,presets:[{position:150,icon:'mdi:sun',color:'amber',name:'Open'},{position:-5}]}});
t('coverControlNorm normalizes',_ccn&&_ccn.placement==='dock'&&_ccn.slider===false);
// v5.10.1: dock_side is accepted (old configs still have it) but produces NO
// field — a docked control is flex:1 1 0 and fills its whole cover region, so
// there is nothing to align. The side comes from the layout grid instead.
t('coverControlNorm drops the dead dock_side/side field',_ccn&&_ccn.side===undefined);
t('coverControlNorm clamps presets',_ccn.presets[0].position===100&&_ccn.presets[1].position===0);
t('coverControlNorm defaults',(function(){const n=g.coverControlNorm({id:'b',entity:'cover.x',control:true});return n.placement==='float'&&n.slider===true&&n.buttons.join(',')==='up,stop,down';})());
t('coverControlNorm legacy display popover',g.coverControlNorm({id:'b',entity:'cover.x',control:{display:'popover'}}).placement==='float');
t('coverControlNorm legacy display dock',g.coverControlNorm({id:'b',entity:'cover.x',control:{display:'dock'}}).placement==='dock');
t('coverCtlHtml horizontal (mobile) class',g.coverCtlHtml(g.coverControlNorm({id:'h',entity:'cover.x',control:{placement:'float'}}),true).indexOf('cc-h')>=0);
t('coverCtlHtml icon-only (no label span)',g.coverCtlHtml(g.coverControlNorm({id:'r',entity:'cover.x',control:{placement:'float',presets:[{position:50,icon:'mdi:blinds',name:'Half'}]}})).indexOf('cc-preset-lbl')<0);
const _cch=g.coverCtlHtml(g.coverControlNorm({id:'roll',entity:'cover.x',name:'Bedroom',control:{display:'popover',presets:[{position:65,icon:'mdi:sun',color:'orange',name:'Day'}]}}));
t('coverCtlHtml structure',/data-cc="roll"/.test(_cch)&&_cch.indexOf('data-cc-rail')>=0&&_cch.indexOf('data-cc-up')>=0&&_cch.indexOf('data-cc-down')>=0&&_cch.indexOf('data-cc-stop')>=0);
t('coverCtlHtml preset',/data-pos="65"/.test(_cch)&&_cch.indexOf('mdi:sun')>=0&&_cch.indexOf('#ff9800')>=0);
// v4: packed tracks + intrinsic image row
t('grid packs from top',/align-content:start;/.test(g.rocGridCss({rows:['auto','auto']},'')));
t('imgAutoRow true',g.rocImgAutoRow({rows:['auto','auto','auto'],place:{image:{row:2}}})===true);
t('imgAutoRow false for %',g.rocImgAutoRow({rows:[10,70,20],place:{image:{row:2}}})===false);
t('imgAutoRow false for 1fr',g.rocImgAutoRow({rows:['auto','1fr'],place:{image:{row:2}}})===false);
t('imgAutoRow span uses start line',g.rocImgAutoRow({rows:['auto',10],place:{image:{row:'1/3'}}})===true);
// v4: dock orientation from the grid definition
t('coverHoriz bottom row full width',g.rocCoverHoriz({columns:[100],rows:[10,80,10],place:{cover:{row:3}}})===true);
t('coverHoriz side column',g.rocCoverHoriz({columns:['1fr','auto'],rows:[10,90],place:{cover:{row:'1/3',col:2}}})===false);
t('coverHoriz single row in side col',g.rocCoverHoriz({columns:[85,15],rows:[100],place:{cover:{row:1,col:2}}})===false);
t('coverHoriz col span all = bar',g.rocCoverHoriz({columns:[50,50],rows:[10,90],place:{cover:{row:1,col:'1/3'}}})===true);
t('coverHoriz direction override',g.rocCoverHoriz({columns:[100],rows:[100],place:{cover:{row:1,direction:'vertical'}}})===false&&g.rocCoverHoriz({columns:['1fr','auto'],rows:[100],place:{cover:{row:1,col:2,direction:'horizontal'}}})===true);
t('coverHoriz no cover',g.rocCoverHoriz({columns:[100],rows:[100],place:{image:{row:1}}})===false);
// v4: per-profile cover placement + dock mode
const _ccP=g.coverControlNorm({id:'b',entity:'cover.x',control:{placement:{portrait:'dock',landscape:'float'}}},'portrait');
t('ccNorm per-profile dock',!!_ccP&&_ccP.placement==='dock');
const _ccL=g.coverControlNorm({id:'b',entity:'cover.x',control:{placement:{portrait:'dock',landscape:'float'}}},'landscape');
t('ccNorm per-profile float',!!_ccL&&_ccL.placement==='float');
t('ccNorm per-profile off',g.coverControlNorm({id:'b',entity:'cover.x',control:{placement:{portrait:'off',landscape:'dock'}}},'portrait')===null);
t('ccHtml dock always visible',(function(){const h=g.coverCtlHtml(_ccP,false,'dock');return h.indexOf('display:none')<0&&h.indexOf('data-cc-mode="dock"')>=0;})());
t('ccHtml float tap-reveal hidden',(function(){const h=g.coverCtlHtml(_ccL,false,'float');return h.indexOf('display:none')>=0&&h.indexOf('data-cc-mode="float"')>=0;})());
t('coverCtlHtml no rail when slider off',g.coverCtlHtml(g.coverControlNorm({id:'r',entity:'cover.x',control:{display:'dock',slider:false}})).indexOf('data-cc-rail')<0);

// ---- v6.6.0: light glow (glowParseColor / glowRgb / glowBg) -----------------
t('glowParseColor #rrggbb',JSON.stringify(g.glowParseColor('#ffb46e'))==='[255,180,110]');
t('glowParseColor #rgb',JSON.stringify(g.glowParseColor('#fb7'))==='[255,187,119]');
t('glowParseColor rgb()',JSON.stringify(g.glowParseColor('rgb(10, 20, 30)'))==='[10,20,30]');
t('glowParseColor bare triplet',JSON.stringify(g.glowParseColor('1,2,3'))==='[1,2,3]');
t('glowParseColor kelvin',(function(){const k=g.glowParseColor('2700K');return!!k&&k.length===3&&k[0]>k[2];})());
t('glowParseColor auto → null (derive from the entity)',g.glowParseColor('auto')===null&&g.glowParseColor('')===null&&g.glowParseColor(null)===null);
t('glowParseColor rejects nonsense',g.glowParseColor('not-a-colour')===null);
t('glowRgb prefers an explicit colour over the entity',
  JSON.stringify(g.glowRgb({color:'#010203'},{attributes:{rgb_color:[9,9,9]}}))==='[1,2,3]');
t('glowRgb takes rgb_color from the light',
  JSON.stringify(g.glowRgb({},{attributes:{rgb_color:[9,8,7]}}))==='[9,8,7]');
t('glowRgb falls back to colour temperature (kelvin)',
  (function(){const c=g.glowRgb({},{attributes:{color_temp_kelvin:2700}});return c[0]===255&&c[2]<200;})());
t('glowRgb converts legacy mired color_temp',
  (function(){const c=g.glowRgb({},{attributes:{color_temp:370}});return c[0]===255&&c[2]<200;})());
// (GLOW_STOPS / GLOW_DEFAULT_RGB are `const` — not reachable as sandbox globals,
// unlike function declarations — so these assert on the values they produce.)
t('glowRgb default is a warm bulb when the light says nothing',
  JSON.stringify(g.glowRgb({},{attributes:{}}))==='[255,180,110]');
t('glowBg circle by default',/^radial-gradient\(circle closest-side,/.test(g.glowBg({},[1,2,3])));
t('glowBg ellipse shape',/^radial-gradient\(ellipse closest-side,/.test(g.glowBg({shape:'ellipse'},[1,2,3])));
t('glowBg wash spills from the top edge by default (180deg = downward)',
  /^radial-gradient\(ellipse farthest-side at 50% 0%,/.test(g.glowBg({shape:'wash'},[1,2,3])));
t('glowBg wash anchors on the edge the light comes from (90deg = from the left, rightward)',
  /at 0% 50%,/.test(g.glowBg({shape:'wash',angle:90},[1,2,3])));
t('glowBg wash accepts an angle string',
  g.glowBg({shape:'wash',angle:'0deg'},[1,2,3])===g.glowBg({shape:'wash',angle:0},[1,2,3])&&
  /at 50% 100%,/.test(g.glowBg({shape:'wash',angle:0},[1,2,3])));
t('glowBg wash has no hard edges (never a linear-gradient)',!/linear-gradient/.test(g.glowBg({shape:'wash',angle:20},[1,2,3])));
t('glowBg carries the rgb through every stop',(g.glowBg({},[4,5,6]).match(/rgba\(4,5,6,/g)||[]).length===3);
t('glowBg falloff presets differ',g.glowBg({falloff:'tight'},[1,2,3])!==g.glowBg({falloff:'wide'},[1,2,3]));
t('glowBg unknown falloff falls back to soft',g.glowBg({falloff:'nope'},[1,2,3])===g.glowBg({falloff:'soft'},[1,2,3]));
t('every falloff starts at the centre and fades to fully transparent',
  ['soft','tight','wide'].every(function(f){
    const bg=g.glowBg({falloff:f},[1,2,3]);
    return /rgba\(1,2,3,[\d.]+\) 0%/.test(bg)&&/rgba\(1,2,3,0\) \d+%\)$/.test(bg);
  }));

// ---- v6.7.0: overlay transform engine (tfSplit / tfLerp / tfResolve) --------
t('tfSplit parses a transform chain',
  JSON.stringify(g.tfSplit('perspective(800px) rotateY(-72deg)'))==='[{"fn":"perspective","args":["800px"]},{"fn":"rotateY","args":["-72deg"]}]');
t('tfSplit of an empty/none value is empty',g.tfSplit('').length===0&&g.tfSplit(null).length===0);
t('tfLerp interpolates the numbers and keeps the unit',
  g.tfLerp('translateY(0%)','translateY(-92%)',0.5)==='translateY(-46%)');
t('tfLerp at the ends returns the ends',
  g.tfLerp('rotateY(0deg)','rotateY(-72deg)',0)==='rotateY(0deg)'&&
  g.tfLerp('rotateY(0deg)','rotateY(-72deg)',1)==='rotateY(-72deg)');
t('tfLerp handles multi-argument functions',
  g.tfLerp('translate(0px, 0px)','translate(10px, 20px)',0.5)==='translate(5px, 10px)');
t('tfLerp snaps at the midpoint when the two sides are not the same functions',
  g.tfLerp('rotateY(0deg)','translateY(9%)',0.4)==='rotateY(0deg)'&&
  g.tfLerp('rotateY(0deg)','translateY(9%)',0.6)==='translateY(9%)');
t('tfResolve state map picks the matching state',
  g.tfResolve({map:{'off':'rotateY(0deg)','on':'rotateY(-72deg)'}},{state:'on',attributes:{}}).transform==='rotateY(-72deg)');
t('tfResolve state map falls back to the * entry',
  g.tfResolve({map:{'on':'rotateY(-72deg)','*':'none'}},{state:'weird',attributes:{}}).transform==='none');
t('tfResolve state map with no match and no * is none',
  g.tfResolve({map:{'on':'rotateY(-72deg)'}},{state:'off',attributes:{}}).transform==='none');
t('tfResolve prepends perspective',
  /^perspective\(900px\) rotateY/.test(g.tfResolve({perspective:'900px',map:{'on':'rotateY(-72deg)'}},{state:'on',attributes:{}}).transform));
t('tfResolve range interpolates a numeric attribute',
  g.tfResolve({attribute:'current_position',from:{value:0,transform:'translateY(0%)'},to:{value:100,transform:'translateY(-92%)'}},
    {state:'open',attributes:{current_position:50}}).transform==='translateY(-46%)');
t('tfResolve range clamps outside its own value window',
  g.tfResolve({attribute:'p',from:{value:0,transform:'translateY(0%)'},to:{value:100,transform:'translateY(-92%)'}},
    {state:'x',attributes:{p:180}}).transform==='translateY(-92%)');
t('tfResolve range with a missing attribute stays at "from"',
  g.tfResolve({attribute:'nope',from:{value:0,transform:'translateY(0%)'},to:{value:100,transform:'translateY(-92%)'}},
    {state:'x',attributes:{}}).transform==='translateY(0%)');
t('map/range modes leave the overlay animation slot alone (null, not "none")',
  g.tfResolve({map:{'on':'none'}},{state:'on',attributes:{}}).animation===null);
t('tfResolve spin: full scale spins at min_duration',
  /roc-tf-spin 0\.35s linear infinite/.test(g.tfResolve({attribute:'percentage',spin:{min_duration:'0.35s',max_duration:'2.5s'}},
    {state:'on',attributes:{percentage:100}}).animation));
t('tfResolve spin: half scale lands between the two durations',
  (function(){const a=g.tfResolve({attribute:'percentage',spin:{min_duration:'0.4s',max_duration:'2.4s'}},
    {state:'on',attributes:{percentage:50}}).animation;const d=parseFloat(/([\d.]+)s/.exec(a)[1]);return d>1.3&&d<1.5;})());
t('tfResolve spin stops when the entity is off or unavailable',
  g.tfResolve({spin:{}},{state:'off',attributes:{}}).animation==='none'&&
  g.tfResolve({spin:{}},{state:'unavailable',attributes:{}}).animation==='none'&&
  g.tfResolve({spin:{}},null).animation==='none');
t('tfResolve spin at 0 % is stopped even though the entity is on',
  g.tfResolve({attribute:'percentage',spin:{}},{state:'on',attributes:{percentage:0}}).animation==='none');
t('tfResolve spin on a plain on/off entity runs at full speed',
  /roc-tf-spin 0\.35s/.test(g.tfResolve({spin:{min_duration:'0.35s'}},{state:'on',attributes:{}}).animation));
t('tfResolve spin picks the axis keyframes and reverse',
  /roc-tf-spin-y .* reverse$/.test(g.tfResolve({spin:{axis:'y',reverse:true}},{state:'on',attributes:{}}).animation));
t('tfResolve spin owns the transform slot (empty, the keyframes drive it)',
  g.tfResolve({spin:{}},{state:'on',attributes:{}}).transform==='');
t('tfResolve of a missing block is null',g.tfResolve(null,{state:'on'})===null&&g.tfResolve({},{state:'on'})===null);

// ---- Cockpit sections: collection engine (v6.8.0) --------------------------
(function(){
  const cfg={
    sections:[{id:'appliances'},{id:'media'},{id:'empty'}],
    rooms:[
      {id:'kitchen',name:'Kitchen',zones:[{id:'washer',section:'appliances'}],icons:[{id:'fan',section:'media'}]},
      {id:'hall',name:'Hall',elements:[{id:'tv',section:'media'}],blinds:[{id:'roller',section:'appliances'}]},
    ]
  };
  const secs=g.rocCollectSections(cfg);
  t('rocCollectSections returns one entry per declared section, in declared order',secs.length===3&&secs[0].def.id==='appliances'&&secs[1].def.id==='media'&&secs[2].def.id==='empty');
  t('rocCollectSections collects tagged zones/icons/elements/blinds',secs[0].tiles.length===2&&secs[1].tiles.length===2);
  t('rocCollectSections preserves room order then element order',secs[0].tiles[0].kind==='zones'&&secs[0].tiles[0].room.id==='kitchen'&&secs[0].tiles[1].kind==='blinds'&&secs[0].tiles[1].room.id==='hall');
  t('a section nothing is tagged into collects an empty tile list, not an error',secs[2].tiles.length===0);
  t('a config with no sections: returns []',g.rocCollectSections({rooms:[{zones:[{id:'x',section:'y'}]}]}).length===0);
  t('a single-room (no rooms:) config still collects',g.rocCollectSections({sections:[{id:'a'}],zones:[{id:'z1',section:'a'}]})[0].tiles.length===1);
  t('an item tagged with an undeclared section id is silently ignored',(function(){
    const r=g.rocCollectSections({sections:[{id:'a'}],zones:[{id:'z1',section:'nope'}]});
    return r.length===1&&r[0].tiles.length===0;
  })());

  // Section-declared tiles (v6.11.0): a section can own tiles directly via
  // `tiles:` -- no room/zone anchor needed at all (a TV summary, a projector
  // remote -- pure dashboard content with nowhere natural to hang a room icon).
  const declCfg={
    sections:[{id:'media',tiles:[{name:'Ložnice',entity:'media_player.tv1'},{id:'custom_id',name:'Plátno'}]}],
    zones:[{id:'z1',section:'media'}]
  };
  const declSecs=g.rocCollectSections(declCfg);
  t('a section with tiles: collects them with no room/element anchor',
    declSecs[0].tiles.length===3&&declSecs[0].tiles[0].kind==='declared'&&declSecs[0].tiles[0].room===null);
  t('declared tiles come before room-tagged ones (most deliberate authoring first)',
    declSecs[0].tiles[0].item.tile.name==='Ložnice'&&declSecs[0].tiles[1].item.tile.name==='Plátno'&&declSecs[0].tiles[2].kind==='zones');
  t('a declared tile without its own id falls back to "<section>_tile_<index>"',
    declSecs[0].tiles[0].item.id==='media_tile_0');
  t('a declared tile keeps an explicit id',declSecs[0].tiles[1].item.id==='custom_id');
  t('rocTileDef reads a declared tile exactly like a tagged element\'s tile: block',
    g.rocTileDef(declSecs[0].tiles[0]).entity==='media_player.tv1');
  t('a section with no tiles: is unaffected (back-compat)',
    g.rocCollectSections({sections:[{id:'a'}],zones:[{id:'z1',section:'a'}]})[0].tiles[0].kind==='zones');

  // rocTileDef: defaults derived from the tagged element when `tile:` omits them (§3.2)
  const withTile=g.rocTileDef({kind:'zones',item:{id:'washer',icon:'mdi:washing-machine',entity:'sensor.washer',tile:{name:'Pračka',active_state:'run'}}});
  t('rocTileDef keeps explicit tile fields',withTile.name==='Pračka'&&withTile.active_state==='run');
  t('rocTileDef defaults entity/icon from the tagged element when tile: omits them',withTile.entity==='sensor.washer'&&withTile.icon==='mdi:washing-machine');
  const noTile=g.rocTileDef({kind:'icons',item:{id:'lamp',icon:'mdi:lamp'}});
  t('rocTileDef with no tile: block derives name from the element id',noTile.name==='lamp'&&noTile.icon==='mdi:lamp');
  const bare=g.rocTileDef({kind:'zones',item:{id:'x'}});
  t('rocTileDef falls back to a generic icon when the element has none',bare.icon==='mdi:help-box');

  // rocTileDef: image mode (v6.9.0, D3 scheme b) -- `image`/`overlays` pass
  // through untouched (Object.assign already carries them), and a tile
  // without `image:` stays in icon mode regardless of what else is set.
  const imgTile=g.rocTileDef({kind:'zones',item:{id:'pracka',icon:'mdi:washing-machine',entity:'sensor.pracka',tile:{
    image:'/local/pracka.webp',
    overlays:[{id:'buben',image:'/local/pracka_buben.png',transform:{entity:'sensor.pracka',spin:{min_duration:'1.2s'}}}]
  }}});
  t('rocTileDef carries tile.image through untouched',imgTile.image==='/local/pracka.webp');
  t('rocTileDef carries tile.overlays through untouched (array, same entries)',Array.isArray(imgTile.overlays)&&imgTile.overlays.length===1&&imgTile.overlays[0].id==='buben');
  const iconTile=g.rocTileDef({kind:'zones',item:{id:'y',icon:'mdi:fan',tile:{name:'Fan'}}});
  t('rocTileDef with no tile.image stays icon mode (image undefined)',iconTile.image===undefined);

  // rocAutoTiles (v6.10.0, COCKPIT_PLAN.md kap.3.1/4) -- `source: auto` +
  // `domain:` derives tiles straight from hass.states.
  const autoHass={states:{
    'climate.obyvak':{state:'heat',attributes:{friendly_name:'Obývák'}},
    'climate.loznice':{state:'off',attributes:{friendly_name:'Ložnice'}},
    'climate.already_tagged':{state:'off',attributes:{friendly_name:'Už tagováno'}},
    'cover.blind1':{state:'closed',attributes:{friendly_name:'Roleta'}},
  }};
  const autoNone=g.rocAutoTiles({domain:'climate'},null,new Set());
  t('rocAutoTiles with no hass returns []',Array.isArray(autoNone)&&autoNone.length===0);
  const autoTiles=g.rocAutoTiles({domain:'climate'},autoHass,new Set(['climate.already_tagged']));
  t('rocAutoTiles filters by domain',autoTiles.every(function(e){return e.item.entity.indexOf('climate.')===0;}));
  t('rocAutoTiles excludes already-collected entities',!autoTiles.some(function(e){return e.item.entity==='climate.already_tagged';}));
  t('rocAutoTiles sorts by friendly name (Loznice < Obyvak)',autoTiles.length===2&&autoTiles[0].item.entity==='climate.loznice'&&autoTiles[1].item.entity==='climate.obyvak');
  t('rocAutoTiles gives a domain default icon',autoTiles[0].item.icon==='mdi:thermostat');
  t('rocAutoTiles other domains are untouched by a climate filter',g.rocAutoTiles({domain:'cover'},autoHass,new Set()).length===1);
})();

// ---- Overview page (v6.30.0, OVERVIEW_PLAN.md §7 smoke) -------------------
(function(){
  const cAll={
    nav:{live:'full'},
    light_controls:{entities:['light.default']},
    rooms:[
      {id:'ov',overview:{grid:{}}},
      {id:'a',light_controls:{entities:['light.a1',{entity:'switch.a2'},'fan.not_a_light']},blinds:[{id:'b',entity:'cover.a',control:{placement:'dock'}},{id:'b2',entity:'cover.nocontrol'}],elements:[{id:'e',card:{type:'media-control',entity:'media_player.tv_a'}}]},
      {id:'b',overview_tile:{hidden:true}},
      {id:'c',overview_tile:{chips:'none'}},
      {id:'d',overview_tile:{chips:['light.d',{entity:'media_player.x',icon:'mdi:cast'},{entity:'sensor.t',active_state:['on','heat']}]}},
      {id:'e2',overview:true}
    ]
  };
  t('rocOvCfg: a room\'s own overview block',!!g.rocOvCfg(cAll,0)&&g.rocOvCfg(cAll,1)===null);
  t('rocOvCfg: overview: true is an empty config object',JSON.stringify(g.rocOvCfg(cAll,5))==='{}');
  t('rocOvAny',g.rocOvAny(cAll)===true&&g.rocOvAny({rooms:[{id:'x'}]})===false&&g.rocOvAny({})===false);
  t('rocOvRooms auto: every room except overview pages and hidden tiles',JSON.stringify(g.rocOvRooms(cAll,{}))==='[1,3,4]');
  t('rocOvRooms explicit ids keep their order, skip unknown/hidden/overview',JSON.stringify(g.rocOvRooms(cAll,{grid:{rooms:['d','zzz','a','b','ov','a']}}))==='[4,1]');
  t('rocOvPV plain value',g.rocOvPV(3,'portrait',2)===3);
  t('rocOvPV per profile with fallback',g.rocOvPV({landscape:4},'portrait',2)===2&&g.rocOvPV({landscape:4},'landscape',2)===4);
  t('rocOvPV empty → default',g.rocOvPV('', 'landscape','card')==='card');
  const f=g.rocOvFocus('30% 70%');
  t('rocOvFocus parses x y',Math.abs(f.x-0.3)<1e-9&&Math.abs(f.y-0.7)<1e-9);
  t('rocOvFocus default centre',g.rocOvFocus(undefined).x===0.5&&g.rocOvFocus('junk').y===0.5);
  t('rocOvFocus clamps',g.rocOvFocus('150% -20%').x===1&&g.rocOvFocus('150% -20%').y===0);
  t('rocOvMs: ms, s and bare numbers',g.rocOvMs('450ms',0)===450&&g.rocOvMs('0.6s',0)===600&&g.rocOvMs(300,0)===300&&g.rocOvMs(undefined,450)===450&&g.rocOvMs('x',450)===450);
  t('rocOvLive inherits nav.live for photo tiles',g.rocOvLive(cAll,{},'card')==='full');
  t('rocOvLive: list rows take composite instead of a full live mini',g.rocOvLive(cAll,{},'row')==='composite');
  t('rocOvLive: grid.live wins, off → ""',g.rocOvLive(cAll,{grid:{live:'composite'}},'card')==='composite'&&g.rocOvLive(cAll,{grid:{live:'off'}},'card')==='');
  const ch=g.rocOvChips(cAll,1,8);
  t('auto chips: ONE lights chip from light_controls (lights and switches only)',ch[0].kind==='lights'&&JSON.stringify(ch[0].entities)==='["light.a1","switch.a2"]');
  t('auto chips: lights tap = any on → turn_off all, else turn_on all',ch[0].tap_action.condition.entity==='light.a1'&&ch[0].tap_action.condition.or.entity==='switch.a2'&&ch[0].tap_action.then.perform_action==='homeassistant.turn_off'&&ch[0].tap_action.else.perform_action==='homeassistant.turn_on'&&JSON.stringify(ch[0].tap_action.then.target.entity_id)==='["light.a1","switch.a2"]');
  t('auto chips: only blinds with a cover control',ch.some(function(c){return c.entities[0]==='cover.a';})&&!ch.some(function(c){return c.entities[0]==='cover.nocontrol';}));
  t('auto chips: media players found anywhere in the room, tap = more-info',ch.some(function(c){return c.entities[0]==='media_player.tv_a'&&c.tap_action.action==='more-info';}));
  t('auto chips: capped by chips_max',g.rocOvChips(cAll,1,2).length===2);
  t('auto chips: a room without its own light_controls inherits the top-level one',g.rocOvChips(cAll,3,8).length===0&&g.rocOvChips({light_controls:{entities:['light.default']},rooms:[{id:'x'}]},0,8)[0].entities[0]==='light.default');
  t('chips: none',g.rocOvChips(cAll,3,8).length===0);
  const cc=g.rocOvChips(cAll,4,8);
  t('custom chips: strings and objects',cc.length===3&&cc[0].entities[0]==='light.d'&&cc[1].icon==='mdi:cast');
  t('custom chips: default tap toggles a toggleable domain, more-info otherwise',cc[0].tap_action.action==='toggle'&&cc[1].tap_action.action==='more-info'&&cc[2].tap_action.action==='more-info');
  t('custom chips: default hold = more-info',cc[0].hold_action.action==='more-info');
  const st={'light.d':{state:'off'},'media_player.x':{state:'playing'},'sensor.t':{state:'heat'},'light.a1':{state:'off'},'switch.a2':{state:'on'}};
  t('chip active: off is inactive',g.rocOvChipActive(cc[0],st)===false);
  t('chip active: playing is active',g.rocOvChipActive(cc[1],st)===true);
  t('chip active: active_state list',g.rocOvChipActive(cc[2],st)===true);
  t('chip active: lights chip is on when any light is on',g.rocOvChipActive(ch[0],st)===true);
  t('rocOvHdKind',g.rocOvHdKind({pill:{}})==='pill'&&g.rocOvHdKind({nav_cards:true})==='nav_cards'&&g.rocOvHdKind({card:{type:'x'}})==='card'&&g.rocOvHdKind({type:'markdown'})==='card'&&g.rocOvHdKind({})==='');
  t('rocOvMediaIds dedupes',JSON.stringify(g.rocOvMediaIds({a:'media_player.x',b:['media_player.x',{c:'media_player.y'}],d:'light.z'}))==='["media_player.x","media_player.y"]');
})();

// ---- names an ad blocker hides (8.8.3) ------------------------------------
// EasyList hides .ad-card, .ad-row, .ad-tabs, .ad-msg … on every page, and a blocker's style sheet reaches
// into shadow roots: half of the heating administration was gone. No class, id or data attribute may
// begin with ad / ads / advert / sponsor / promo.
(function(){
  const re=/(?:["'`\s.#[]|class=|id=)(?:data-)?(?:ads?|adverts?|sponsor(?:ed)?|promo)(?:[-_][a-z][\w-]*|(?==["'\\]))/g;
  t('the ad-name check finds one','<div class="x ad-card">'.match(re)&&"'<button data-ad=\"tab\"'".match(re)&&!'load-more head-x pad-2 roc-hm'.match(re));
  ['room-overlay-card.js','room-overlay-card-studio.js','room-overlay-card-floorplan.js'].forEach(function(n){
    const p=path.join(path.dirname(file),n);if(!fs.existsSync(p))return;
    const src=fs.readFileSync(p,'utf8').replace(/^\s*\/\/.*$/gm,'').replace(/\s\/\/ .*$/gm,''),m=src.match(re)||[];
    t(n+': no name an ad blocker hides'+(m.length?' — '+m.slice(0,8).join(' '):''),!m.length);
  });
})();

// ---- version single-source check (v5.0 C5) --------------------------------
// ROC_VERSION in the card source must match package.json — the two used to be
// bumped by hand independently and could drift.
(function(){
  try{
    // package.json lives next to the card file under test (repo root), which
    // may differ from this test's own directory when a copy is tested.
    let pkgPath=path.join(path.dirname(file),'package.json');
    if(!fs.existsSync(pkgPath))pkgPath=path.join(__dirname,'..','package.json');
    const pkg=JSON.parse(fs.readFileSync(pkgPath,'utf8'));
    // Read the version at RUNTIME, from the customCards registration the card
    // performs on load, rather than by matching `const ROC_VERSION='…'` in the
    // text. This file also runs against the minified bundle (npm run
    // build:verify), where the identifier is gone and the quote style differs —
    // a source regex would report a phantom failure there.
    const reg=(g.customCards||[]).find(c=>c&&c.type==='room-overlay-card');
    const vm2=reg&&/\(v([0-9][^)]*)\)/.exec(reg.description||'');
    t('ROC_VERSION matches package.json version',!!vm2&&vm2[1]===pkg.version);
  }catch(e){t('ROC_VERSION matches package.json version (readable)',false);}
})();

console.log(fails?('FAILURES: '+fails):'ALL TESTS PASSED ('+(fails===0)+')');
process.exit(fails?1:0);
