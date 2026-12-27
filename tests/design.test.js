#!/usr/bin/env node
/**
 * v6.16.0 design-refresh tests (jsdom): the shared value formatter
 * (rocFmtState) behind labels / nav chips / cockpit tiles, neutral idle tile
 * states, progress only while running, section-launcher status (ring + badge),
 * nav chip pill + inactive-thumbnail dimming, plus the five small logic fixes
 * from ANALYSIS_v6.15.9.md (state lists, per-room grouping_code, toggle-group
 * default, warn-once, fire-dom-event).
 *
 * Usage: node tests/design.test.js [path-to-card.js]   (requires: npm i -D jsdom)
 */
'use strict';
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.log('jsdom not installed - skipping design tests (npm i -D jsdom)');process.exit(0);}
const fs=require('fs');
const path=require('path');
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),'utf8');
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;
w.innerWidth=1920;w.innerHeight=1080;
w.requestIdleCallback=f=>setTimeout(f,0);
w.loadCardHelpers=undefined;
const warns=[];w.console.warn=function(m){warns.push(String(m));};
w.eval(code);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const t=(n,c,info)=>{console.log((c?'PASS ':'FAIL ')+n+(!c&&info!==undefined?'   → '+JSON.stringify(info):''));if(!c)fails++;};
const LY={portrait:{rows:[100],place:{image:{row:1}}},landscape:{rows:[100],place:{image:{row:1}}}};
const LYN={portrait:{rows:[15,85],place:{nav:{row:1},image:{row:2}}},landscape:{rows:[15,85],place:{nav:{row:1},image:{row:2}}}}; // nav must be placed or it isn't rendered
const st=(state,attrs,id)=>({entity_id:id||'x.x',state,attributes:Object.assign({friendly_name:'n'},attrs||{})});
// A minimal stand-in for HA's own formatters: capitalises, appends the unit.
const fmtState=function(s){
  const u=s.attributes&&s.attributes.unit_of_measurement;
  if(/^-?\d+(\.\d+)?$/.test(s.state))return s.state+(u?' '+u:'');
  if(s.attributes&&s.attributes.device_class==='door')return s.state==='on'?'Open':'Closed';
  return s.state.charAt(0).toUpperCase()+s.state.slice(1);
};
const mkHass=(states,extra)=>Object.assign({states,callService(){},user:{name:'x'},locale:{language:'en',number_format:'language'},formatEntityState:fmtState,formatEntityAttributeValue:(s,a)=>'attr:'+s.attributes[a]},extra||{});
const mount=async(cfg,states,extra)=>{const el=w.document.createElement('room-overlay-card');el.setConfig(cfg);el.hass=mkHass(states,extra);w.document.body.appendChild(el);await sleep(30);return el;};

(async()=>{
  // ---- 1. rocFmtState unit tests ------------------------------------------
  const F=w.rocFmtState;
  t('rocFmtState is a global function',typeof F==='function');
  const H=mkHass({});
  t('unavailable → "—" (no prefix/suffix)',F(H,st('unavailable'),{prefix:'T ',suffix:'°'})==='—');
  t('unknown → custom unavailable_text',F(H,st('unknown'),{unavailable_text:'n/a'})==='n/a');
  t('numeric + decimals → formatted, suffix kept',F(H,st('21.63'),{decimals:1,suffix:'°'})==='21.6°');
  t('numeric + suffix, no decimals → rounded (pre-v6.16.0 behaviour kept)',F(H,st('57.7'),{suffix:'%'})==='58%');
  t('suffix: auto → unit of measurement',F(H,st('57.7',{unit_of_measurement:'%'}),{suffix:'auto'})==='58 %');
  t('Czech locale → decimal comma',F(mkHass({},{locale:{language:'cs',number_format:'language'}}),st('21.63'),{decimals:1})==='21,6');
  t('number_format comma_decimal overrides language',F(mkHass({},{locale:{language:'cs',number_format:'comma_decimal'}}),st('21.63'),{decimals:1})==='21.6');
  t('ISO timestamp is never parsed into a number',F(mkHass({},{formatEntityState:undefined}),st('2026-10-01T05:00:00+00:00'),{suffix:'x'})==='2026-10-01T05:00:00+00:00');
  t('"12:30" is never parsed into 12',F(mkHass({},{formatEntityState:undefined}),st('12:30'),{})==='12:30');
  t('no explicit formatting → hass.formatEntityState (translated / device class)',F(H,st('on',{device_class:'door'}),{})==='Open');
  t('no explicit formatting, numeric → formatEntityState keeps precision + unit',F(H,st('21.6',{unit_of_measurement:'°C'}),{})==='21.6 °C');
  t('attribute → formatEntityAttributeValue',F(H,st('on',{brightness:128}),{attribute:'brightness'})==='attr:128');
  t('format: raw → exact legacy output',F(H,st('2026-10-01'),{format:'raw'})==='2026');
  t('no HA formatter → raw state string fallback',F(mkHass({},{formatEntityState:undefined}),st('heat'),{})==='heat');

  // ---- 2. labels + nav chips use it --------------------------------------
  const el=await mount({base_image:'/local/x.webp',layout:LY,labels:[
      {id:'l1',entity:'sensor.t',suffix:'°',decimals:1,top:'1%',left:'1%'},
      {id:'l2',entity:'binary_sensor.door',top:'5%',left:'1%'},
      {id:'l3',entity:'sensor.dead',suffix:'%',top:'9%',left:'1%'}]},
    {'sensor.t':st('21.04'),'binary_sensor.door':st('on',{device_class:'door'}),'sensor.dead':st('unavailable')});
  const L=id=>el.shadowRoot.querySelector('[data-lbl="'+id+'"]').textContent;
  t('label: numeric with decimals',L('l1')==='21.0°',L('l1'));
  t('label: binary sensor shows HA wording, not "on"',L('l2')==='Open',L('l2'));
  t('label: unavailable shows "—", not "unavailable%"',L('l3')==='—',L('l3'));

  const nav=await mount({base_image:'/local/x.webp',layout:LYN,nav:{chips:[{entity:'sensor.{room}_t',decimals:1,suffix:'°'},{entity:'sensor.{room}_h',suffix:'%'}]},
      rooms:[{id:'a',base_image:'/local/a.webp'},{id:'b',base_image:'/local/b.webp'}]},
    {'sensor.a_t':st('21.0'),'sensor.a_h':st('unavailable'),'sensor.b_t':st('19.24'),'sensor.b_h':st('55.4')});
  nav._updateNav();
  const chips=[...nav.shadowRoot.querySelectorAll('[data-thumb-chips] span')];
  t('nav chips rendered',chips.length===4,chips.length);
  t('nav chip: unavailable → "—"',chips[1]&&chips[1].textContent==='—',chips[1]&&chips[1].textContent);
  t('nav chip: numeric formatting kept',chips[2]&&chips[2].textContent==='19.2°',chips[2]&&chips[2].textContent);
  t('nav chip gets the default pill class',chips.every(c=>c.classList.contains('roc-navchip')));
  t('nav chip container no longer forces a monospace font',!/monospace/.test(nav.shadowRoot.querySelector('[data-thumb-chips]').getAttribute('style')));
  t('nav: inactive thumbnails dimmed by default (roc-dim + data-act on the active one)',
    nav.shadowRoot.querySelector('.roc-nav').classList.contains('roc-dim')&&nav.shadowRoot.querySelectorAll('.roc-thumb[data-act]').length===1);
  const nav2=await mount({base_image:'/local/x.webp',layout:LYN,nav:{dim_inactive:false},rooms:[{id:'a'},{id:'b'}]},{});
  t('nav.dim_inactive: false turns the dimming off',!nav2.shadowRoot.querySelector('.roc-nav').classList.contains('roc-dim'));

  // ---- 3. cockpit tiles ---------------------------------------------------
  const secCfg={base_image:'/local/x.webp',layout:LY,
    sections:[{id:'appl',title:'Appliances',tiles:[
      {id:'wash',name:'Washer',entity:'sensor.washer',active_state:['washing','drying'],progress:'sensor.washer_p'},
      {id:'oven',name:'Oven',entity:'sensor.oven',active_state:'run',progress:'sensor.oven_p'},
      {id:'fan',name:'Fan',entity:'sensor.fan',active_state:'on',progress:'sensor.fan_p',progress_always:true},
      {id:'tv',name:'TV',entity:'media_player.tv'}]}],
    icons:[{id:'launch',icon:'mdi:washing-machine',chip:true,top:'80%',left:'5%',tap_action:{action:'open-section',section:'appl'}},
           {id:'quiet',icon:'mdi:washing-machine',top:'80%',left:'15%',section_status:false,tap_action:{action:'open-section',section:'appl'}}]};
  const states={'sensor.washer':st('drying'),'sensor.washer_p':st('64'),'sensor.oven':st('inactive'),'sensor.oven_p':st('100'),
    'sensor.fan':st('off'),'sensor.fan_p':st('30'),'media_player.tv':st('unavailable')};
  const sc=await mount(secCfg,states);
  sc._openSection('appl');sc._updateSectionTiles();
  const tile=id=>sc.shadowRoot.querySelectorAll('[data-section-panel="appl"] .roc-tile')[['wash','oven','fan','tv'].indexOf(id)];
  const stTxt=id=>tile(id).querySelector('[data-tile-state]');
  const prog=id=>tile(id).querySelector('.roc-tile-progress');
  t('tile: running state via active_state list',tile('wash').classList.contains('is-active')&&stTxt('wash').classList.contains('ts-run'));
  t('tile: state text is HA-formatted ("Drying", not "drying")',stTxt('wash').textContent==='Drying',stTxt('wash').textContent);
  t('tile: idle state is neutral — no green "done" class in auto mode',!stTxt('oven').classList.contains('ts-done')&&!stTxt('oven').classList.contains('ts-run'));
  t('tile: idle tile hides its progress bar',prog('oven').style.display==='none');
  t('tile: running tile shows its progress bar',prog('wash').style.display!=='none');
  t('tile: progress_always keeps the bar on an idle tile',prog('fan').style.display!=='none');
  t('tile: unavailable entity shows "—"',stTxt('tv').textContent==='—',stTxt('tv').textContent);
  t('panel badge counts running tiles',sc.shadowRoot.querySelector('[data-section-panel="appl"] [data-section-badge]').textContent==='1');

  // ---- 4. section launcher status ------------------------------------------
  sc._update();
  const ico=sc.shadowRoot.querySelector('[data-ico="launch"]');
  const ring=ico.querySelector('[data-ico-ring]'),badge=ico.querySelector('[data-ico-badge]');
  t('launcher: ring markup present on an open-section icon',!!ring&&!!badge);
  t('launcher: one running tile with progress → ring at 64 %, no badge',ring.style.display==='block'&&ring.style.getPropertyValue('--p')==='64%'&&badge.textContent==='',[ring.style.display,ring.style.getPropertyValue('--p'),badge.textContent]);
  t('launcher: active class + active colour on the icon',ico.classList.contains('ico-active')&&/roc-active-c/.test(ico.querySelector('ha-icon').style.color));
  t('launcher: section_status:false → no ring/badge markup',!sc.shadowRoot.querySelector('[data-ico="quiet"] [data-ico-ring]'));
  // second tile starts running → badge 2
  sc.hass=mkHass(Object.assign({},states,{'sensor.oven':st('run')}));sc._update();
  t('launcher: two running tiles → badge "2"',badge.textContent==='2',badge.textContent);
  // nothing running → idle
  sc.hass=mkHass(Object.assign({},states,{'sensor.washer':st('idle'),'sensor.oven':st('inactive')}));sc._update();
  t('launcher: nothing running → no ring, no badge, neutral colour',ring.style.display==='none'&&badge.textContent===''&&!ico.classList.contains('ico-active'));

  // ---- 5. small logic fixes (ANALYSIS_v6.15.9.md #3–#7) ---------------------
  const ov=await mount({base_image:'/local/x.webp',layout:LY,overlays:[{id:'o',image:'/local/o.webp',conditions:{opacity:[{condition:{entity:'climate.x',state:['heat','heat_cool']},value:1},{value:0}]}}]},{'climate.x':st('heat')});
  t('#3 condition state: [list] matches',ov.shadowRoot.querySelector('[data-ov="o"]').style.opacity==='1');
  const gr=await mount({base_image:'/local/x.webp',layout:LY,rooms:[{id:'r1',groups:[{id:'g1',grouping_code:'a',visible:true},{id:'g2',grouping_code:'a'}],
    icons:[{id:'i1',icon:'mdi:x',group:'g1',top:'1%',left:'1%'}]}]},{});
  gr._exec({action:'show-group',group:'g2'});
  t('#4 grouping_code works with per-room groups',gr._groupState.g1===false&&gr._groupState.g2===true,gr._groupState);
  const tg=await mount({base_image:'/local/x.webp',layout:LY,icons:[{id:'i1',icon:'mdi:x',group:'undeclared',top:'1%',left:'1%'}]},{});
  tg._exec({action:'toggle-group',group:'undeclared'});
  t('#5 first toggle-group on an undeclared group hides it',tg._groupState.undeclared===false);
  warns.length=0;
  for(let i=0;i<3;i++)await mount({base_image:'/local/x.webp',layout:LY,icons:[{id:'bad id 2',icon:'mdi:x',top:'1%',left:'1%'}]},{});
  t('#6 config warning printed once per page',warns.filter(m=>m.indexOf('bad id 2')>=0).length===1);
  let got=null;const fe=await mount({base_image:'/local/x.webp',layout:LY},{});
  fe.addEventListener('ll-custom',e=>{got=e.detail;});
  fe._exec({action:'fire-dom-event',browser_mod:{service:'browser_mod.popup'}});
  t('#7 fire-dom-event dispatches ll-custom with the action as detail',!!got&&got.browser_mod&&got.browser_mod.service==='browser_mod.popup');

  // ---- 7. v6.17.0 native light pills -----------------------------------------
  const calls=[];
  const lcStates={
    'light.a':Object.assign(st('on',{brightness:128,rgb_color:[255,170,80],supported_color_modes:['brightness']}),{entity_id:'light.a'}),
    'light.b':Object.assign(st('off',{supported_color_modes:['color_temp']}),{entity_id:'light.b'}),
    'light.c':Object.assign(st('on',{supported_color_modes:['onoff']}),{entity_id:'light.c'}),
    'switch.d':Object.assign(st('on'),{entity_id:'switch.d'}),
    'light.e':Object.assign(st('unavailable'),{entity_id:'light.e'}),
    'sensor.lux':st('25')};
  const lcCfg={base_image:'/local/x.webp',
    layout:{portrait:{rows:[10,90],place:{lights:{row:1},image:{row:2}}},landscape:{rows:[10,90],place:{lights:{row:1},image:{row:2}}}},
    light_controls:{style:'native',height:30,lux_sensor:'sensor.lux',lux_max:50,
      entities:[{entity:'light.a',name:'Levá'},{entity:'light.b',name:'Střed'},{entity:'light.c',name:'Onoff'},{entity:'switch.d',name:'Zásuvka'},{entity:'light.e'}]}};
  const lc=await mount(lcCfg,lcStates,{callService:function(d,sv,data){calls.push([d,sv,data]);}});
  lc._update();
  const P=i=>lc.shadowRoot.querySelector('[data-lcp="'+i+'"]');
  t('pills: native style renders built-in pills, no material-slider-card hosts',!!P(0)&&!lc.shadowRoot.querySelector('[data-lc-card]'));
  t('pills: keep the configured height (no extra space)',P(0).style.height==='30px');
  t('pills: dimmable light at brightness 128 → 50 % fill + "50 %"',P(0).querySelector('[data-lcp-fill]').style.width==='50%'&&P(0).querySelector('[data-lcp-val]').textContent==='50 %',[P(0).querySelector('[data-lcp-fill]').style.width,P(0).querySelector('[data-lcp-val]').textContent]);
  t('pills: fill uses the light\'s own colour',/255,\s*170,\s*80/.test(P(0).style.getPropertyValue('--lcp-col')),P(0).style.getPropertyValue('--lcp-col'));
  t('pills: on → class on + filled bulb icon',P(0).classList.contains('on')&&P(0).querySelector('[data-lcp-icon]').getAttribute('icon')==='mdi:lightbulb');
  t('pills: off → HA-formatted value, empty fill, outline icon',P(1).querySelector('[data-lcp-val]').textContent==='Off'&&P(1).querySelector('[data-lcp-fill]').style.width==='0%'&&P(1).querySelector('[data-lcp-icon]').getAttribute('icon')==='mdi:lightbulb-outline');
  t('pills: on/off-only light → full fill, "On"',P(2).querySelector('[data-lcp-fill]').style.width==='100%'&&P(2).querySelector('[data-lcp-val]').textContent==='On');
  t('pills: switch → pill with power icon',P(3).querySelector('[data-lcp-icon]').getAttribute('icon')==='mdi:power');
  t('pills: unavailable → "—" + dimmed',P(4).classList.contains('unavailable')&&P(4).querySelector('[data-lcp-val]').textContent==='—');
  t('pills: name falls back to friendly_name',P(4).querySelector('.roc-lcp-nm').textContent==='n');
  t('pills: lux ring colours the border',/^(hsl|rgb)/.test(P(0).style.borderColor),P(0).style.borderColor);
  const pe=(el,type,x,y)=>el.dispatchEvent(new w.MouseEvent(type,{bubbles:true,clientX:x,clientY:y||10,button:0}));
  calls.length=0;pe(P(1),'pointerdown',50);pe(P(1),'pointerup',50);
  t('pills: tap toggles',calls.length===1&&calls[0][0]==='homeassistant'&&calls[0][1]==='toggle'&&calls[0][2].entity_id==='light.b',calls);
  Object.defineProperty(P(0),'clientWidth',{value:200});
  calls.length=0;pe(P(0),'pointerdown',20);pe(P(0),'pointermove',60);pe(P(0),'pointermove',70);pe(P(0),'pointerup',70); // 8.24.0: from where the light is (50 %), not from where the finger is
  t('pills: horizontal drag sets brightness (75 %) and does not toggle',calls.length===1&&calls[0][0]==='light'&&calls[0][1]==='turn_on'&&calls[0][2].brightness_pct===75,calls);
  calls.length=0;pe(P(0),'pointerdown',150);pe(P(0),'pointermove',100);pe(P(0),'pointermove',-60);pe(P(0),'pointerup',-60);
  t('pills: drag all the way down turns the light off',calls.length===1&&calls[0][1]==='turn_off',calls);
  P(2).getBoundingClientRect=()=>({left:0,top:0,width:200,height:30,right:200,bottom:30});
  calls.length=0;pe(P(2),'pointerdown',20);pe(P(2),'pointermove',120);pe(P(2),'pointerup',120);
  t('pills: on/off-only light ignores a drag (no dim, no accidental toggle)',calls.length===0,calls);
  calls.length=0;pe(P(1),'pointerdown',20,10);pe(P(1),'pointermove',22,60);pe(P(1),'pointerup',22,60);
  t('pills: vertical swipe (page scroll) over an unlit light does nothing',calls.length===0,calls);
  // ---- 8. v6.17.0 cover control uses the design tokens ---------------------------
  const cv=await mount({base_image:'/local/x.webp',layout:LY,blinds:[{id:'b',entity:'cover.x',top:'10%',left:'10%',width:'10%',height:'20%',control:{placement:'float'}}]},{'cover.x':st('open',{current_position:40})});
  const ccEl=cv.shadowRoot.querySelector('.roc-cc');
  t('cover control: surface + border tokens',!!ccEl&&/--roc-surface-c/.test(ccEl.getAttribute('style'))&&/--roc-border-c/.test(ccEl.getAttribute('style')));

  // ---- 9. v6.17.1 horizontal dock sizes to its buttons ----------------------------
  w.innerWidth=390;w.innerHeight=844;
  const dk=await mount({base_image:'/local/x.webp',
    layout:{height:'fill',portrait:{rows:['auto','auto','1fr'],place:{image:{row:1},cover:{row:2}}},landscape:{rows:[100],columns:[85,15],place:{image:{row:1,col:1},cover:{row:1,col:2}}}},
    blinds:[{id:'b',entity:'cover.x',top:'10%',left:'10%',width:'10%',height:'20%',control:{placement:'dock'}}]},{'cover.x':st('open',{current_position:40})});
  const dkEl=dk.shadowRoot.querySelector('.roc-cc[data-cc-mode="dock"]');
  t('portrait dock is a horizontal bar',!!dkEl&&dkEl.classList.contains('cc-h'));
  t('horizontal dock does not collapse below its buttons (flex:0 0 auto, not flex-basis 0)',!!dkEl&&/flex:\s*0 0 auto/.test(dkEl.getAttribute('style')),dkEl&&dkEl.getAttribute('style'));
  w.innerWidth=1920;w.innerHeight=1080;
  // jsdom's CSS parser drops the `flex:1 1 0` shorthand, so check the generated markup itself
  const vHtml=w.coverCtlHtml({id:'b',entity:'cover.x',buttons:['up','stop','down'],presets:[],slider:true,top:'1%',left:'1%',height:'10%',width:'52px',name:''},false,'dock');
  t('vertical dock still fills its column (flex:1 1 0)',/flex:1 1 0;/.test(vHtml)&&!/flex:0 0 auto/.test(vHtml));

  // ---- 13. v6.21.0 stub image ------------------------------------------------------
  const Card=w.customElements.get('room-overlay-card');
  const stub=Card.getStubConfig();
  t('stub: picker/new-card image is an inline SVG sketch, not /local/room.webp',/^data:image\/svg\+xml,/.test(stub.base_image));
  const stubCard=await mount(Object.assign({layout:LY},stub),{});
  const stubBase=stubCard.shadowRoot.querySelector('.base');
  // (the background is applied in the preload Image's onload — jsdom never loads images)
  t('stub: the card renders with the sketch configured as its background',!!stubBase&&/^data:image\/svg\+xml,/.test(stubCard._config.base_image));
  t('stub: a new card starts on the v4 layout (no "migrated v3 config" banner)',!!stub.layout&&typeof stub.layout==='object');
  const stubWrap=stubCard.shadowRoot.querySelector('.wrap');
  t('stub: sized by aspect ratio (16:9), not pinned to the viewport',!!stubWrap&&/aspect-ratio/.test(stubWrap.getAttribute('style')||'')&&/1\.7778/.test(stubWrap.getAttribute('style')||''),stubWrap&&stubWrap.getAttribute('style'));
  const realCard=await mount({base_image:'/local/x.webp',layout:{}},{});
  const realWrap=realCard.shadowRoot.querySelector('.wrap');
  t('stub sizing does not leak to a card with a real image (landscape stays viewport-pinned)',!!realWrap&&!/aspect-ratio/.test(realWrap.getAttribute('style')||''),realWrap&&realWrap.getAttribute('style'));
  // ---- 14. v6.22.0 real YAML parser (vendored js-yaml) ------------------------------
  const YY={P:w._yParse,D:w._yDump};
  t('yaml: js-yaml is embedded without leaking a global',typeof w.jsyaml==='undefined'&&typeof YY.P==='function');
  const mlT={template:"{% if is_state('a','on') %}\n  yes\n{% endif %}",n:1};
  t('yaml: its own dump of a multi-line template parses back (old #9)',JSON.stringify(YY.P(YY.D(mlT)))===JSON.stringify(mlT),YY.D(mlT));
  t('yaml: a trailing comment is not part of the value',YY.P('action: toggle # note').action==='toggle');
  t('yaml: block scalars | and > work',YY.P('a: |\n  x\n  y\nb: >\n  p\n  q').a==='x\ny\n'&&YY.P('a: |\n  x\nb: >\n  p\n  q').b==='p q\n');
  t('yaml: an unquoted Jinja value is still accepted as a string',YY.P("visible_template: {{ is_state('light.a','on') }}").visible_template==="{{ is_state('light.a','on') }}");
  t('yaml: Jinja inside a block scalar is left untouched',YY.P("t: |\n  {{ x }}\n  {% if y %}1{% endif %}").t==="{{ x }}\n{% if y %}1{% endif %}\n");
  t('yaml: flow maps / lists, quoted on stays a string',JSON.stringify(YY.P('target: {entity_id: [light.a, light.b]}\nstate: "on"'))==='{"target":{"entity_id":["light.a","light.b"]},"state":"on"}');
  let yErrMsg='';try{YY.P('a:\n - x\n  y: [');}catch(e){yErrMsg=w.rocYamlErr(e);}
  t('yaml: errors name the line',/line \d+/.test(yErrMsg),yErrMsg);
  // ---- 15. v6.23.0 persistent nav strip across room switches -------------------------
  const navRooms=[{id:'a',name:'A',base_image:'/a.webp',chips:[{entity:'sensor.t'}]},{id:'b',name:'B',base_image:'/b.webp'},{id:'c',name:'C',base_image:'/c.webp'}];
  const pn=await mount({layout:LYN,nav:{style:'thumbnails'},rooms:JSON.parse(JSON.stringify(navRooms))},{'sensor.t':st('21.5',{unit_of_measurement:'°C'},'sensor.t')});
  const nav0=pn.shadowRoot.querySelector('.roc-nav');
  const chip0=pn.shadowRoot.querySelector('[data-thumb-chips="0"] .roc-navchip');
  t('nav: thumbnail strip rendered, room 0 active',!!nav0&&pn.shadowRoot.querySelector('[data-thumb="0"]').hasAttribute('data-act'));
  pn._switchRoom(1,1,true);await sleep(10);
  const nav1=pn.shadowRoot.querySelector('.roc-nav');
  t('nav: a room switch keeps the same nav element',nav1===nav0&&pn._roomIdx===1);
  t('nav: chips survive (same elements, still filled)',pn.shadowRoot.querySelector('[data-thumb-chips="0"] .roc-navchip')===chip0&&chip0.textContent.length>0,chip0&&chip0.textContent);
  const th=i=>pn.shadowRoot.querySelector('[data-thumb="'+i+'"]');
  t('nav: the active marker moved',!th(0).hasAttribute('data-act')&&th(1).hasAttribute('data-act')&&th(1).getAttribute('aria-current')==='true'&&/primary-color/.test(th(1).style.borderColor)&&th(0).style.borderColor==='transparent',[th(0).style.borderColor,th(1).style.borderColor]);
  t('nav: the image region was rebuilt for the new room',pn._roomCfg&&pn._roomCfg.base_image==='/b.webp');
  th(2).dispatchEvent(new w.MouseEvent('click',{bubbles:true}));await sleep(10);
  t('nav: clicking a thumbnail of the kept strip still switches',pn._roomIdx===2&&pn.shadowRoot.querySelector('.roc-nav')===nav0&&th(2).hasAttribute('data-act'));
  pn._render();
  t('nav: any other full render (config change) rebuilds the strip',pn.shadowRoot.querySelector('.roc-nav')!==nav0&&pn.shadowRoot.querySelector('[data-thumb="2"]').hasAttribute('data-act'));
  // live minis stay mounted
  const pl=await mount({layout:LYN,nav:{style:'thumbnails',live:'full'},rooms:JSON.parse(JSON.stringify(navRooms))},{'sensor.t':st('21.5',{},'sensor.t')});
  const minis0=Object.keys(pl._navMiniEls).map(k=>pl._navMiniEls[k].el);
  t('nav live: minis mounted',minis0.length===3&&minis0.every(m=>m&&m.isConnected));
  pl._switchRoom(2,1,true);await sleep(10);
  const minis1=Object.keys(pl._navMiniEls).map(k=>pl._navMiniEls[k].el);
  t('nav live: a room switch keeps every mini card (no re-mount)',minis1.length===3&&minis1.every((m,i)=>m===minis0[i]&&m.isConnected));
  // dots
  const pd=await mount({layout:LYN,nav:{style:'dots'},rooms:JSON.parse(JSON.stringify(navRooms))},{});
  const dnav=pd.shadowRoot.querySelector('.roc-nav');
  pd._switchRoom(1,1,true);await sleep(10);
  const dots=pd.shadowRoot.querySelectorAll('[data-nav-room]');
  t('nav dots: strip kept, active dot recoloured',pd.shadowRoot.querySelector('.roc-nav')===dnav&&/primary-color/.test(dots[1].style.background)&&/divider-color/.test(dots[0].style.background),[dots[0].style.background,dots[1].style.background]);

  // ---- 16. v6.24.0 reduced motion, aria-modal + focus return -------------------------
  const rmCss=Array.from(pn.shadowRoot.querySelectorAll('style')).map(x=>x.textContent).join('');
  t('reduced motion: CSS block stops decorative animation (hold ring exempt)',/@media \(prefers-reduced-motion:reduce\)\{\*:not\(\.roc-hold\):not\(\.roc-hold \*\)\{animation:none!important;\}/.test(rmCss));
  const _mm=w.matchMedia,RP=w.customElements.get('room-overlay-card').prototype,_ap=RP._attachParallax;let apCalls=0;
  RP._attachParallax=function(){apCalls++;return _ap.apply(this,arguments);};
  w.matchMedia=q=>({matches:/reduce/.test(q),media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
  await mount({base_image:'/local/x.webp',layout:LY,parallax:true},{});
  t('reduced motion: parallax tilt not attached',apCalls===0);
  w.matchMedia=_mm;
  await mount({base_image:'/local/x.webp',layout:LY,parallax:true},{});
  t('without the preference parallax still attaches (control)',apCalls>0,apCalls);
  RP._attachParallax=_ap;
  // aria-modal + focus return
  const am=await mount({base_image:'/local/x.webp',layout:LY,
    sections:[{id:'s1',title:'One'},{id:'s2',title:'Two',backdrop:false},{id:'s3',title:'Three',placement:'full',backdrop:false}],
    icons:[{id:'i1',icon:'mdi:robot',top:'10%',left:'10%',tap_action:{action:'open-section',section:'s1'}}]},{});
  const pnl=id=>am.shadowRoot.querySelector('[data-section-panel="'+id+'"]');
  t('aria-modal on panels with a backdrop (and full-screen ones), not on non-modal sheets',
    pnl('s1').getAttribute('aria-modal')==='true'&&!pnl('s2').hasAttribute('aria-modal')&&pnl('s3').getAttribute('aria-modal')==='true');
  const amIco=am.shadowRoot.querySelector('[data-ico="i1"]');amIco.focus();
  am._openSection('s1');
  t('panel open moves focus to its close button',am.shadowRoot.activeElement===pnl('s1').querySelector('.roc-panel-close'));
  am._closeSection();
  t('closing hands focus back to the launcher that opened it',am.shadowRoot.activeElement===amIco);
  // ---- 17. v6.24.1 full-screen panels in portrait, backdrop click switches sections --------
  const pmCfg=()=>({base_image:'/local/x.webp',layout:LY,
    sections:[{id:'s1',title:'One'},{id:'s2',title:'Two',placement:'dialog'},{id:'s3',title:'Three',placement_portrait:'inline'}],
    icons:[{id:'l1',icon:'mdi:a',top:'10%',left:'10%',tap_action:{action:'open-section',section:'s1'}},{id:'l2',icon:'mdi:b',top:'10%',left:'30%',tap_action:{action:'open-section',section:'s2'}},{id:'l3',icon:'mdi:c',top:'10%',left:'50%',tap_action:{action:'toggle',entity:'light.x'}}]});
  w.innerWidth=390;w.innerHeight=844;
  const pp=await mount(pmCfg(),{});
  const ppn=id=>pp.shadowRoot.querySelector('[data-section-panel="'+id+'"]');
  t('portrait: panels cover the whole screen (roc-pm, fixed via CSS)',ppn('s1').classList.contains('roc-pm')&&ppn('s2').classList.contains('roc-pm')&&pp.shadowRoot.querySelector('[data-section-backdrop]').classList.contains('roc-pm'));
  t('portrait: placement_portrait: inline keeps the in-card panel',!ppn('s3').classList.contains('roc-pm'));
  t('phone: a section without columns: falls back to 1 column, one with columns: keeps it',!ppn('s1').classList.contains('roc-cols-set')&&/@media \(max-width:640px\)\{\.roc-panel:not\(\.roc-cols-set\) \.roc-panel-body\{grid-template-columns:1fr;\}/.test(Array.from(pp.shadowRoot.querySelectorAll('style')).map(x=>x.textContent).join('')));
  t('portrait: a full-screen panel is aria-modal',ppn('s1').getAttribute('aria-modal')==='true');
  const ppCss=Array.from(pp.shadowRoot.querySelectorAll('style')).map(x=>x.textContent).join('');
  t('portrait: the full-screen rule is position:fixed; inset:0',/\.roc-panel\.roc-pm\[data-section-panel\]\{position:fixed;inset:0;/.test(ppCss));
  w.innerWidth=1920;w.innerHeight=1080;
  const pl2=await mount(pmCfg(),{});
  t('landscape: panels stay inside the card',!pl2.shadowRoot.querySelector('[data-section-panel="s1"]').classList.contains('roc-pm'));
  // backdrop click-through
  const bd=pl2.shadowRoot.querySelector('[data-section-backdrop]');
  const icoEl=id=>pl2.shadowRoot.querySelector('[data-ico="'+id+'"]');
  let under=[];pl2.shadowRoot.elementsFromPoint=function(){return under;};
  pl2._openSection('s1');
  under=[bd,icoEl('l2')];bd.dispatchEvent(new w.MouseEvent('click',{bubbles:true,clientX:10,clientY:10}));
  t('backdrop click on another section\'s launcher switches straight to it',pl2._sectionOpen==='s2',pl2._sectionOpen);
  under=[bd,icoEl('l3')];bd.dispatchEvent(new w.MouseEvent('click',{bubbles:true,clientX:10,clientY:10}));
  t('backdrop click on a non-section icon only closes (no toggle fired)',pl2._sectionOpen===null);
  pl2._openSection('s2');
  under=[bd,icoEl('l2')];bd.dispatchEvent(new w.MouseEvent('click',{bubbles:true,clientX:10,clientY:10}));
  t('backdrop click on the open section\'s own launcher closes it',pl2._sectionOpen===null);

  // ---- 18. v6.25.0 nav.rows / nav.cards_position + HQ thumbnail images --------
  const r6=['a','b','c','d','e','f'].map(id=>({id,base_image:'/local/'+id+'.webp'}));
  const nrCfg=nav=>({base_image:'/local/x.webp',layout:LYN,nav:Object.assign({height:'75px',cards:[{card:{type:'custom:nope-card'}}]},nav),rooms:JSON.parse(JSON.stringify(r6))});
  const navOf=el=>el.shadowRoot.querySelector('.roc-nav');
  w.innerWidth=390;w.innerHeight=844;
  const n2=await mount(nrCfg({rows:2,cards_position:'side'}),{});
  const g2=navOf(n2).querySelector('.roc-thumbgrid');
  t('rows: 2 → thumbnails live in a grid',!!g2&&g2.querySelectorAll('.roc-thumb').length===6);
  t('rows: 2 with 6 rooms → 3 stretchy columns on portrait',!!g2&&/grid-template-columns:\s*repeat\(3,\s*minmax\(0(px)?,\s*1fr\)\)/.test(g2.getAttribute('style')),g2&&g2.getAttribute('style'));
  t('rows: each row is mobile_height (48px default) tall',!!g2&&/grid-auto-rows:\s*48px/.test(g2.getAttribute('style')));
  const nc2=navOf(n2).querySelector('[data-nav-card="0"]');
  t('cards_position: side → card spans both rows',!!nc2&&/height:\s*calc\(2 \* 48px \+ 6px\)/.test(nc2.getAttribute('style')),nc2&&nc2.getAttribute('style'));
  t('cards_position: side → no row break before the card',!navOf(n2).querySelector('div[style*="flex-basis:100%"]'));
  const nb=await mount(nrCfg({rows:2,cards_position:'below'}),{});
  t('cards_position: below → a row break, card back at nav.height',!!navOf(nb).querySelector('div[style*="flex-basis:100%"]')&&/height:\s*75px/.test(navOf(nb).querySelector('[data-nav-card="0"]').getAttribute('style')));
  const nd=await mount(nrCfg({rows:2}),{});
  t('portrait default (no cards_position) keeps the card on its own row, as before',!!navOf(nd).querySelector('div[style*="flex-basis:100%"]'));
  w.innerWidth=1920;w.innerHeight=1080;
  const base=await mount(nrCfg({}),{});
  const lp=await mount(nrCfg({rows:{portrait:2},cards_position:{portrait:'side'}}),{});
  t('rows/cards_position for portrait only leave the landscape strip byte-identical',navOf(lp).outerHTML===navOf(base).outerHTML);
  const l2=await mount(nrCfg({rows:2}),{});
  const lg=navOf(l2).querySelector('.roc-thumbgrid');
  t('landscape rows: fixed item width columns (derived from height × aspect)',!!lg&&/repeat\(3,\s*calc\(75px \* /.test(lg.getAttribute('style')),lg&&lg.getAttribute('style'));
  // HQ resampling helpers
  t('rocHqTarget: 1792 px wide pipes into a 172×97 device-px thumb → 176 px copy',w.rocHqTarget({w:1792,h:1008},172,97)===176,w.rocHqTarget({w:1792,h:1008},172,97));
  t('rocHqTarget: ≤2× downscale → no copy (0)',w.rocHqTarget({w:800,h:450},420,236)===0);
  t('rocHqUrl: no createImageBitmap (jsdom) → original URL',w.rocHqUrl('/local/p.webp',100,60)==='/local/p.webp');
  t('a full-size card never swaps its images (_hq is a no-op outside minis)',base._hq('/local/p.webp')==='/local/p.webp');

  console.log(fails?('FAILURES: '+fails):'ALL DESIGN TESTS PASSED');
  process.exit(fails?1:0);
})();
