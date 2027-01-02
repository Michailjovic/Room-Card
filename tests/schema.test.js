// Config schema registry (v6.40.0, V7_PLAN.md §5.2) — keeps src/schema/roc-schema.js honest.
//
//  1. The validator itself (types, enums, unknown keys, legacy keys, short forms).
//  2. Every reference config in the repo validates with no errors and no unknown keys.
//  3. Every key used in a documented YAML example (CONFIGURATION, PRESETS, LAYOUT, README,
//     EDITOR) is known to the schema.
//  4. The card's own key lists (ROOM_KEYS, EL_DEDICATED_KEYS, TILE_DEDICATED_KEYS,
//     ROC_ELEMENT_KEYS, action types) are all in the schema, in the right object.
//  5. Every snake_case property the card code reads is a schema key or a known Home Assistant
//     name — a new config key cannot ship without a schema entry.
//
// Usage: node tests/schema.test.js [path/to/room-overlay-card.js]
'use strict';
const fs=require('fs');
const path=require('path');
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const ROOT=path.join(__dirname,'..');
const cardFile=process.argv[2]||path.join(ROOT,'room-overlay-card.js');
const {ROC_SCHEMA,rocValidate,rocSchemaKeys}=require(path.join(ROOT,'src','schema','roc-schema.js'));

let fails=0;
function check(name,ok,extra){console.log((ok?'PASS ':'FAIL ')+name+(ok||!extra?'':'\n     '+extra));if(!ok)fails++;}

// the card's own vendored js-yaml and constant lists, read from the assembled card
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;w.requestIdleCallback=f=>setTimeout(f,0);
// top-level consts of an eval'd script are local to that eval — export what the test reads
w.eval(fs.readFileSync(cardFile,'utf8')+'\n;window.__rocT={rocJsYaml,ROOM_KEYS,ROC_ELEMENT_KEYS,EL_DEDICATED_KEYS,TILE_DEDICATED_KEYS,ROC_ACT_TYPES};');
const yamlLoad=t=>w.__rocT.rocJsYaml.load(t);
const G=n=>w.__rocT[n];

// ---- 1. validator --------------------------------------------------------------
const L=(cfg,level)=>rocValidate(cfg).filter(x=>!level||x.level===level);
check('valid minimal config → no findings',L({type:'custom:room-overlay-card',base_image:'/local/a.webp'}).length===0);
check('unknown top-level key → warn',L({type:'x',fooo:1},'warn').some(x=>x.path==='fooo'));
check('room keys are valid at the top level (shared defaults)',L({type:'x',overlays:[{id:'o',image:'/x.png'}]}).length===0);
check('room-only key at the top level → warn',L({type:'x',area_match:['Kitchen']},'warn').length===1);
check('nested unknown key → warn with full path',L({type:'x',rooms:[{id:'a',blinds:[{id:'b',entity:'cover.x',invert:true}]}]},'warn').some(x=>x.path==='rooms[0].blinds[0].invert'));
check('wrong type → error',L({type:'x',zones:[{id:'z',top:'nope'}]},'error').some(x=>x.path==='zones[0].top'));
check('enum outside the list → error',L({type:'x',image_fit:'stretch'},'error').length===1);
check('per-profile value accepted',L({type:'x',image_fit:{portrait:'contain',landscape:'cover'}}).length===0);
check('per-profile enum checked per profile',L({type:'x',image_fit:{portrait:'stretch'}},'error').length===1);
check('element profile override validated as the same element',L({type:'x',labels:[{id:'l',entity:'sensor.t',portrait:{top:'10%',font_size:'12px'}}]}).length===0
  &&L({type:'x',labels:[{id:'l',portrait:{bogus:1}}]},'warn').some(x=>x.path==='labels[0].portrait.bogus'));
check('legacy v3 tier override → info, not warn',L({type:'x',icons:[{id:'i',mobile:{top:'5%'}}]},'info').length===1&&L({type:'x',icons:[{id:'i',mobile:{top:'5%'}}]},'warn').length===0);
check('short forms (entity strings) accepted',L({type:'x',light_controls:{entities:['light.a',{entity:'light.b',name:'B'}]},nav:{chips:['sensor.t']}}).length===0);
check('conditions recurse (and/or)',L({type:'x',filter_conditions:[{condition:{entity:'a.b',state:'on',or:{entity:'c.d',oprator:'<'}},filter:'none'}]},'warn').some(x=>/or\.oprator$/.test(x.path)));
check('actions: conditional then/else validated',L({type:'x',tap_action:{condition:{entity:'a.b',state:'on'},then:{action:'navigate',navigation_path:'/x'},else:{action:'teleport'}}},'error').some(x=>x.path==='tap_action.else.action'));
check('fire-dom-event actions are open-ended',L({type:'x',tap_action:{action:'fire-dom-event',browser_mod:{service:'x'}}}).length===0);
check('embedded cards are not validated',L({type:'x',elements:[{id:'e',card:{type:'tile',whatever:{deep:1}}}]}).length===0);
check('missing required id → warn',L({type:'x',zones:[{top:'1%'}]},'warn').some(x=>x.path==='zones[0].id'));

// ---- 2. reference configs ------------------------------------------------------
const refFiles=fs.readdirSync(path.join(ROOT,'tests','fixtures')).filter(f=>/\.ya?ml$/.test(f)).map(f=>'tests/fixtures/'+f).concat(['flat-multiroom.yaml']);
let refCards=0;
for(const f of refFiles){
  const p=path.join(ROOT,f);if(!fs.existsSync(p))continue;
  let doc;try{doc=yamlLoad(fs.readFileSync(p,'utf8'));}catch(e){check('parses: '+f,false,e.message.split('\n')[0]);continue;}
  const cards=[];JSON.stringify(doc,(k,v)=>{if(v&&typeof v==='object'&&String(v.type||'').includes('room-overlay-card'))cards.push(v);return v;});
  cards.forEach((c,i)=>{refCards++;
    const bad=rocValidate(c).filter(x=>x.level!=='info');
    check('reference config validates clean: '+f+(cards.length>1?' #'+i:''),bad.length===0,bad.slice(0,6).map(x=>x.level+' '+x.path+' — '+x.msg).join('\n     '));
  });
}
check('at least 4 reference configs found',refCards>=4,'found '+refCards);

// 7.0.0-beta.2: two shapes the card and its editor write were flagged as errors
check('brightness_model.source is a list of sources (what the editor writes), with an optional condition',
  L({type:'custom:room-overlay-card',brightness_model:{source:[{entity:'sensor.lux',min_input:0,max_input:800,condition:{entity:'sun.sun',state:'above_horizon'}},{entity:'sun.sun',attribute:'elevation'}],filter_gradient:[{value:0,filter:'brightness(0.3)'}]}}).filter(x=>x.level!=='info').length===0);
check('…a single entity there is an error (the card iterates the list)',L({type:'custom:room-overlay-card',brightness_model:{source:'sensor.lux',filter_gradient:[]}},'error').length===1);
check('visible_conditions takes one condition or a list, like visible',
  L({type:'custom:room-overlay-card',gauges:[{id:'g',visible_conditions:{entity:'a.b',state:'on'}},{id:'h',visible_conditions:[{entity:'a.b',state:'on'}]}]}).filter(x=>x.level!=='info').length===0);

// ---- 3. documented YAML examples ------------------------------------------------
const known=new Set(Object.values(rocSchemaKeys()).flat());
const enumVals=new Set();
(function collect(t){for(const T of Object.values(ROC_SCHEMA))for(const d of Object.values(T.keys))for(const m of String(d.t).matchAll(/enum:([^|]+(?:\|[^|:]+)*)/g))m[1].split('|').forEach(v=>enumVals.add(v));})();
// keys that only ever appear inside an embedded card, an action's data, a transform map or a
// per-browser map — not card keys
const NOT_CARD_CONTEXT=new Set(['who','card','cards','content','map','from','to','data','service_data','target','by_browser','by_user','style','card_mod']);
const docMiss=[];
// v7.0: every guide in docs/ (not the release notes / archive), the root docs, and llms.txt's targets
const DOC_FILES=['PRESETS.md','LAYOUT.md','README.md'].concat(fs.readdirSync(path.join(ROOT,'docs')).filter(f=>/\.md$/.test(f)).map(f=>'docs/'+f));
const docErr=[];let docCards=0;
for(const f of DOC_FILES){
  const p=path.join(ROOT,f);if(!fs.existsSync(p))continue;
  const txt=fs.readFileSync(p,'utf8');
  for(const m of txt.matchAll(/```yaml\n([\s\S]*?)```/g)){
    let d;try{d=yamlLoad(m[1].replace(/…/g,''));}catch(_){continue;} // illustrative fragments with "…" placeholders
    // a whole card config in the docs must validate without errors (v7.0: the AI spec's recipes, presets)
    if(d&&typeof d==='object'&&!Array.isArray(d)&&d.type==='custom:room-overlay-card'&&!/…/.test(m[1])){docCards++;for(const x of rocValidate(d))if(x.level==='error')docErr.push(f+': '+x.path+' '+x.msg);}
    // a fragment (rooms:, icons:, …) is validated as the card's keys
    else if(d&&typeof d==='object'&&!Array.isArray(d)&&!d.type&&!/…/.test(m[1])&&Object.keys(d).every(k=>known.has(k))){docCards++;for(const x of rocValidate(Object.assign({type:'custom:room-overlay-card'},d)))if(x.level==='error')docErr.push(f+': '+x.path+' '+x.msg);}
    (function walk(o,foreign){
      if(Array.isArray(o)){o.forEach(x=>walk(x,foreign));return;}
      if(!o||typeof o!=='object')return;
      const isForeign=foreign||(typeof o.type==='string'&&!o.type.includes('room-overlay'));
      for(const k in o){
        if(!isForeign&&!known.has(k)&&!/^[a-z_]+\.[a-z0-9_]+$/.test(k))docMiss.push(f+': '+k);
        walk(o[k],isForeign||NOT_CARD_CONTEXT.has(k)||/^[a-z_]+\.[a-z0-9_]+$/.test(k)); // (8.24.0) what stands under an entity id is a map of values
      }
    })(d,false);
  }
  for(const m of txt.matchAll(/^\| *`([a-z_][a-z0-9_]*)`/gm))if(!known.has(m[1])&&!enumVals.has(m[1])&&!/^(unavailable|unknown)$/.test(m[1]))docMiss.push(f+' (table): '+m[1]);
}
check('every key in the documented examples is in the schema',docMiss.length===0,[...new Set(docMiss)].slice(0,15).join('\n     '));
check('documented card configs and fragments validate without errors ('+docCards+' checked)',docCards>=20&&docErr.length===0,docErr.slice(0,15).join('\n     '));

// ---- 4. the card's own key lists -------------------------------------------------
const K=t=>new Set(Object.keys(ROC_SCHEMA[t].keys));
const roomK=K('room');
const roomScoped=new Set(Object.entries(ROC_SCHEMA.room.keys).filter(([,d])=>d.room).map(([k])=>k));
check('ROOM_KEYS ⊆ schema room keys marked room-scoped',G('ROOM_KEYS').every(k=>roomScoped.has(k)),G('ROOM_KEYS').filter(k=>!roomScoped.has(k)).join(', '));
check('every room-scoped schema key is in ROOM_KEYS',[...roomScoped].every(k=>G('ROOM_KEYS').includes(k)),[...roomScoped].filter(k=>!G('ROOM_KEYS').includes(k)).join(', '));
check('ROC_ELEMENT_KEYS ⊆ room keys',G('ROC_ELEMENT_KEYS').every(k=>roomK.has(k)));
check('EL_DEDICATED_KEYS ⊆ element keys',G('EL_DEDICATED_KEYS').every(k=>K('element').has(k)),G('EL_DEDICATED_KEYS').filter(k=>!K('element').has(k)).join(', '));
check('TILE_DEDICATED_KEYS ⊆ tile keys',G('TILE_DEDICATED_KEYS').every(k=>K('tile').has(k)),G('TILE_DEDICATED_KEYS').filter(k=>!K('tile').has(k)).join(', '));
const actEnum=ROC_SCHEMA.action.keys.action.t.slice(5).split('|');
const builderActs=G('ROC_ACT_TYPES').map(a=>a[0]).filter(v=>v&&v!=='custom');
check('every action-builder type is in the schema action enum',builderActs.every(a=>actEnum.includes(a)),builderActs.filter(a=>!actEnum.includes(a)).join(', '));
const src=fs.readFileSync(cardFile,'utf8');
const execActs=[...src.matchAll(/case'([a-z-]+)'/g)].map(m=>m[1]).filter(a=>/^(navigate|url|more-info|toggle|call-service|perform-action|popup|browser-mod-popup|toggle-group|show-group|hide-group|switch-room|next-room|prev-room|follow-room|open-section|close-section|fire-dom-event|none)$/.test(a));
check('the card executes no action type missing from the schema',execActs.every(a=>actEnum.includes(a)));

// ---- 5. code → schema coverage -------------------------------------------------------
// Home Assistant / browser names the card reads off hass objects, not config keys.
const HA_NAMES=new Set(['changed_by','code_slot','event_type', /* a lock's own words, 79-arrivals.js */ 'light_only', /* room-weather-window */ 'last_transition','off_timer', /* a timer's own word, room-tv-screen */ 'traffic_max','battery_below','hot_above', /* room-network, room-lock, room-oven */
  'is_calling_for_boiler','step_progress_percent','waiting_for','close_popup','initial_style','brightness_pct','color_mode','effect_list','manual_control','is_inversed','underlying_entities','is_daytime','next_rising','next_setting','precipitation_probability','precipitation_unit','pressure_unit','temperature_unit','uv_index','visibility_unit','wind_gust_speed','battery_health','clean_water_box','dirty_water_box','eta_min_left','finish_min','finished_at','health_pct','is_collectable','is_dryable','is_washable','last_run','preset_active','start_at','start_min','started_at','available_modes','max_humidity','min_humidity','percentage_step','preset_modes','set_temperature','target_humidity_step','target_temp_step','fault_code','finishes_at','apparent_temperature','navigation_replace','browser_id','browser_mod','color_temp','color_temp_kelvin','current_position','entity_picture','friendly_name','max_temp','min_temp','number_format','time_format','rgb_color','set_cover_position','supported_color_modes','turn_off','turn_on','unit_of_measurement','current_temperature','hvac_action','media_title','app_name','battery_level','is_admin',
  'unit_system','element_above','heat_pump','showers_max', // the keys of custom:room-water-heater (8.28.0), a card of its own in `elements`
  'heat_above','pump_above','blocked_until', // …and of custom:room-boiler (8.29.0)
  // climate attributes the heating controller reads (7.2.0): Home Assistant's and Versatile Thermostat's
  'current_humidity','hvac_mode','device_id','last_updated','on_percent','power_percent','requested_state','specific_states','hvac_off_reason','hvac_mode_reason','create_event','flow_lmin','temperature_slope',
  'central_boiler_manager','keep_alive_boiler_delay_sec','service_activate','service_deactivate','service_domain','service_name', // VTherm's central boiler (8.3.0)
  'timed_preset_manager','is_active','end_time','safety_manager','safety_state',
  // …and the house panel (7.3.0): heating failure, the modes a thermostat has, the entity registry's display fields
  'heating_failure_detection_manager','heating_failure_state','hvac_modes','last_changed','translation_key',
  // …the light controller (7.4.0): a light's colour temperature range; the cleaning lens: AnyVac's map sensor
  'min_color_temp_kelvin','max_color_temp_kelvin','selected_rooms','status_state','vacuum_error','dock_status','dock_error',
  // …the cleaning panel (7.8.0): a vacuum's features and battery sensor, its HA service; AnyVac's roles, job and plan
  'supported_features','device_class','clean_area','role_effective','job_progress','passes_done','passes_total','finish_at','robot_error','waits_for','eta_min','edit_job','est_min','last_cleaned','open_wait',
  // …the 24 h chart (7.4.1): VTherm's requested target and its safety preset
  'preset_mode','target_temperature',
  // …the settings check and the event log (7.5.0): VTherm's diagnostic attributes, the logbook's context
  // 8.0.0-beta.7: the room-changes automation's template (trigger.from_state / to_state, context.user_id)
  'from_state','to_state','user_id',
  // 8.0.0-beta.6: SmartPI's diagnostics sensor and the VTherm keys that point to it
  'proportional_function','regulation_diagnostics','block_reason','bootstrap_progress_percent','bootstrap_status','deadtime_heat_s','deadtime_heat_reliable',
  'auto_tpi_learning','auto_tpi_state','autolearn_enabled','coeff_indoor_heat','coeff_outdoor_heat','cycle_min','detection_delay_min','device_power','ext_current_temperature',
  'is_controlled_by_central_mode','is_heating_failure_detection_configured','is_safety_configured','is_window_configured','last_learning_status','last_temperature_datetime',
  'learning_start_date','power_manager','preset_temperatures','safety_default_on_percent','safety_delay_min','total_cycles','tpi_coef_ext','tpi_coef_int',
  'unavailable_underlying_entities','vtherm_over_switch','window_manager','window_state','context_source','context_user_id',
  // 8.1.0: the weather entity's attributes the weather window reads
  'cloud_coverage','wind_speed','wind_speed_unit',
  // AnyVac's map sensor attributes (the integration's contract, V7_PLAN §7a)
  'home_frame','home_room_id','in_cleaning','schema_version','vacuum_room_name','view_layers','base_points','path_points','progress_pct','last_dry','last_wet','frame_id','home_anchors']);
const cardCode=src.slice(0,src.indexOf('class RoomOverlayCardEditor'));
const props=new Set([...cardCode.matchAll(/\.([a-z][a-z0-9]*(?:_[a-z0-9]+)+)\b/g)].map(m=>m[1]));
const unknownProps=[...props].filter(p=>!known.has(p)&&!HA_NAMES.has(p)).sort();
check('every snake_case key the card reads is in the schema (or a Home Assistant name)',unknownProps.length===0,unknownProps.join(', '));

// ---- 7.0.2: the schema says only what the card reads; rocLint ---------------------------------
{const {rocLint}=require(path.join(ROOT,'src','schema','roc-schema.js'));
  const K=rocSchemaKeys();
  check('7.0.2: bottom / right are not offered where nothing reads them (bottom stays on an embedded card)',
    ['zone','icon','label','gauge','blind','glow','vacuumWidget'].every(t=>!K[t].includes('bottom')&&!K[t].includes('right'))&&K.element.includes('bottom')&&!K.element.includes('right'));
  check('7.0.2: slider and label list only the keys the card reads',['step','action','attribute','service','data'].every(k=>!K.slider.includes(k))&&!K.label.includes('orientation')&&!K.label.includes('alert_conditions')&&K.label.includes('text')&&K.gauge.includes('alert_conditions'));
  const v=rocValidate({type:'custom:room-overlay-card',base_image:'/x.webp',layout:{},tap_action:{action:'navigate',navigation_path:'/x',navigation_replace:true}}).filter(x=>x.level!=='info');
  check('7.0.2: navigation_replace (documented, read by the card) is a known key',v.length===0,JSON.stringify(v));
  check('7.0.2: rocLint is silent for a config without a layout block and for a non-object',rocLint({type:'x',base_image:'/x.webp'}).length===0&&rocLint(null).length===0);
  const L={rows:['1fr'],columns:['100%'],place:{image:{row:1}}};
  const lint=rocLint({type:'x',layout:{orientation:'landscape',landscape:L},cards_above:[{card:{type:'markdown',tap_action:{action:'switch-room',room:'zzz'}}}],rooms:[{id:'a',base_image:'/a.webp',area_match:'Kitchen'},{id:'b',base_image:'/b.webp',icons:[{id:'i',tap_action:{action:'switch-room',room:'kitchen'},hold_action:{action:'switch-room',room:'x'}}]}]}).map(x=>x.path);
  check('7.0.2: rocLint — a forced orientation checks that profile only; rooms match by id, name or area_match; embedded cards are skipped',
    JSON.stringify(lint.slice().sort())===JSON.stringify(['layout.landscape.place','layout.landscape.place','rooms[1].icons[0].hold_action.room'].sort()),JSON.stringify(lint));
}

// ---- 7.0.4: point-placed elements, the vacuum widget's icon, the cover control ------------------
{
  const K=rocSchemaKeys();
  check('7.0.4: an icon and a vacuum widget are sized by size — no width / height offered',!K.icon.includes('width')&&!K.icon.includes('height')&&!K.vacuumWidget.includes('width')&&!K.vacuumWidget.includes('height')&&K.icon.includes('size')&&K.vacuumWidget.includes('size'));
  check('7.0.4: boxes keep theirs (zone, gauge, blind, glow, embedded card)',['zone','gauge','blind','glow','element'].every(t=>K[t].includes('width')&&K[t].includes('height')));
  check('7.0.4: a cover control has no position key (nothing read it)',!K.coverControl.includes('position'));
  const v=rocValidate({type:'custom:room-overlay-card',base_image:'/x.webp',layout:{},vacuum_widgets:[{id:'v',icon:'mdi:robot-vacuum',size:'44px',top:'1%',left:'1%',vacuums:[{entity:'sensor.s'}]}]}).filter(x=>x.level!=='info');
  check('7.0.4: a vacuum widget\'s icon (documented, and what the studio writes) is a known key',v.length===0,JSON.stringify(v));
}

// ---- 7.0.5: keys nothing read are gone; animation is one enum; a blind's actions vs its float control --
{
  const K=rocSchemaKeys();const {rocLint,ROC_SCHEMA:SC}=require(path.join(ROOT,'src','schema','roc-schema.js'));
  const gone={overlay:['className','fade','slide'],icon:['attribute'],label:['width','height'],blind:['label','label_template','value','animation','animation_color'],
    baseImageCond:['value'],lightControls:['top','left']};
  const left=[];for(const t in gone)for(const k of gone[t])if(K[t].includes(k))left.push(t+'.'+k);
  check('7.0.5: keys the card never read are not offered (overlay className / fade / slide, icon attribute, label width / height, blind label…, base image value, light controls top / left)',left.length===0,left.join(', '));
  check('7.0.5: …and the ones that work stay (overlay visible, label top / left, blind icon / group / actions, base image condition + image)',K.overlay.includes('visible')&&K.label.includes('top')&&K.blind.includes('icon')&&K.blind.includes('group')&&K.blind.includes('tap_action')&&K.baseImageCond.includes('condition')&&K.baseImageCond.includes('image'));
  check('7.0.5: badge, label, icon and gauge offer animation as none / pulse / blink',['badge','label','icon','gauge'].every(t=>SC[t].keys.animation.t==='enum:none|pulse|blink'));
  check('7.0.5: a label\'s format is raw or relative',SC.label.keys.format.t==='enum:raw|relative');
  const L=rocLint({blinds:[{id:'a',entity:'cover.x',control:true,tap_action:{action:'toggle'}},{id:'b',entity:'cover.x',control:{placement:'dock'},tap_action:{action:'toggle'}},{id:'c',entity:'cover.x',tap_action:{action:'toggle'}},
    {id:'d',entity:'cover.x',control:{placement:{portrait:'dock',landscape:'float'}},hold_action:{action:'more-info'}},{id:'e',entity:'cover.x',control:{placement:'off'},tap_action:{action:'toggle'}}],
    rooms:[{id:'r',blinds:[{id:'f',entity:'cover.y',control:{},double_tap_action:{action:'toggle'}}]}]});
  check('7.0.5: rocLint notes a blind action a float cover control makes unused — not with dock / off / no control',L.map(x=>x.path).join()==='blinds[0].tap_action,blinds[3].hold_action,rooms[0].blinds[0].double_tap_action',JSON.stringify(L.map(x=>x.path)));
}

{ // 8.8.1: the card takes one condition or a list
  const V=v=>L({type:'custom:room-overlay-card',rooms:[{id:'o',overview:{status:{rows:[{type:'tariff',visible:v}]}}},{id:'a',base_image:'/a.png'}]},'error').length,c={entity:'sensor.a',operator:'>',value:1};
  check('8.8.1: a status row\'s visible: a condition, or a list of them',V(c)===0&&V([c,c])===0&&V('x')>0);
}

console.log(fails?('\n'+fails+' SCHEMA TEST(S) FAILED'):'\nALL SCHEMA TESTS PASSED');
process.exit(fails?1:0);
