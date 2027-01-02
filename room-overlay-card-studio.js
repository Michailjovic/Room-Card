/**
 * room-overlay-card — Room Card Studio — MIT License (see ROC_STUDIO_VERSION below)
 * https://github.com/Michailjovic/Room-Card
 *
 * GENERATED FILE — assembled from src/studio/ (plus src/schema/roc-schema.js) by
 * `npm run assemble` (tools/assemble.js). Edit the parts and re-assemble.
 *
 * The full-screen editor (V7_PLAN.md §5). room-overlay-card.js loads this file with import()
 * the first time someone opens the studio (rocLoadStudio), so a dashboard that only shows the
 * card never downloads it (D5). Everything here lives in one closure: the card's helpers are
 * reached only through the handle the card class exposes (RoomOverlayCard._rocInternals), and
 * this file registers itself back on the card class as RoomOverlayCard._rocStudio.
 *
 * Phase 2 (v6.41.0) — the studio shell: a modal <dialog> on document.body above HA's own editor
 * dialog (spike S1), the real card on a canvas in a device frame, today's editor hosted
 * unchanged as the inspector (§5.5), undo/redo, an unsaved-changes guard and the two save paths
 * (§5.4): back through HA's card editor, or straight to the dashboard with a conflict check.
 *
 * Phase 3a (v6.42.0) — canvas editing, first part: selection shared by canvas, outline and
 * inspector; the outline lists every element (with search); add by clicking / drawing on the
 * image (every positioned type); duplicate, copy / paste across rooms, delete; edge and centre
 * snapping lives in the card (_snapPos).
 *
 * Phase 3b (v6.43.0) — multi-selection (Shift / Ctrl click, Ctrl+A), group move, align /
 * distribute, hide / lock layers on the canvas (studio view only), duplicate / copy / paste /
 * delete whole rooms.
 *
 * Phase 4a (v6.44.0) — the Properties form (§5.7): the selected element, the room or the card's
 * shared defaults as a form generated from the schema registry, with the studio's own entity
 * picker, icon picker (Home Assistant's MDI list), colour, length, action builder and YAML for
 * structured keys; validation pinned to fields, outline rows and the canvas. (7.6.0: the classic
 * editor that sat one tab away, All settings, is gone — the Properties form is the inspector.)
 *
 * Phase 4b (v6.45.0) — sub-forms and list editors for every `obj:` / `list:` key the schema
 * describes (section tiles, light controls, nav chips, the overview page, cover controls…); the
 * room form grows to navigation, overview, image & weather, light controls and cards; card-level
 * forms in the outline: Card settings, Navigation and Sections (add from the editor's recipes,
 * reorder, delete, rename with their references, the elements tagged into each).
 *
 * Phase 4c (v6.46.0) — the new-card wizard (50-wizard.js): rooms from Home Assistant's areas
 * (names, icons, pictures, aliases), pictures by URL, upload or camera, the areas' lights as light
 * controls and devices as icons, the editor's section recipes, nav / overview / presence. A fresh
 * card starts in it; on an existing card it adds rooms for the areas it does not have yet.
 *
 * Phase 5 (v6.47.0) — floor plan pages (55-floorplan.js): add a page, import its rooms from an
 * AnyVac vacuum map (clean-up, links to the card's rooms, entities, doors), draw and edit rooms,
 * corners and doors on the canvas in any projection, trace over an image; Properties for a plan
 * room, a door and the page's theme settings.
 */
(function(){
'use strict';
const ROC_STUDIO_VERSION='8.34.1';
// The schema registry (src/schema/roc-schema.js) is bundled here for the validation status. Its
// UMD footer exports to `module.exports` when `module` exists — this wrapper provides one, so the
// registry stays private to the studio instead of becoming window globals.
const RocSchema=(function(module){
// ---- Config schema registry (v6.40.0, V7_PLAN.md §5.2) --------------------------
// One declarative description of every config key the card understands. It is NOT part of
// the card the dashboard loads (src/manifest.json lists it as `standalone`); it is used by the
// tests today and by the studio, the generated configuration reference and docs/AI_SPEC.md
// later. When you add a config key to the card, add it here — tests/schema.test.js fails on
// any key that a reference config, a documented example or the card's own key lists use
// without a schema entry.
//
// Notation (kept terse on purpose — this file is data):
//   type   'str' 'num' 'bool' 'len' (number or CSS length) 'url' 'entity' 'tmpl' (string,
//          may be a Jinja template) 'color' 'any' 'card' (an embedded Lovelace card config,
//          not validated) 'action' 'cond' (one condition object) 'enum:a|b|c',
//          'obj:<Type>', 'list:<Type or scalar type>', 'map' (free-form object)
//   unions 'str|obj:X'   per-profile 'prof:<type>' = <type> or {portrait, landscape} of it
//   flags  {t, d: default, room: true (room-scoped, top-level value is the default for every
//          room), legacy: true (v3 key, auto-migrated on load), since: 'x.y.z'}
// Every element type also accepts its own keys under `portrait:` / `landscape:` (profile
// overrides) and the legacy tiers `mobile:` / `tablet:` / `desktop:` / `ultrawide:`.
(function(root){
'use strict';
const PROF_OVR={portrait:{t:'self'},landscape:{t:'self'},mobile:{t:'self',legacy:true},tablet:{t:'self',legacy:true},desktop:{t:'self',legacy:true},ultrawide:{t:'self',legacy:true}};
// keys every positioned element shares
// (7.0.2: `bottom` / `right` were listed here for every element, but only an embedded card reads `bottom` and nothing reads `right`)
const POS={id:{t:'str',req:true},top:{t:'len'},left:{t:'len'},width:{t:'len'},height:{t:'len'},z_index:{t:'num'}};
// elements placed at a point and sized by `size` (7.0.4: an icon or a vacuum widget never read width / height)
const PT={id:{t:'str',req:true},top:{t:'len'},left:{t:'len'},z_index:{t:'num'}};
// 7.0.5: the animation a badge, a label and an icon share (blink / pulse; a colour makes pulse glow)
const ANIM={animation:{t:'enum:none|pulse|blink'},animation_color:{t:'color'}};
const VIS={group:{t:'str'},visible:{t:'cond|list:cond'},visible_conditions:{t:'cond|list:cond'},visible_template:{t:'tmpl'},fade:{t:'bool|str'},slide:{t:'bool|str'},nav_mini:{t:'bool'}};
// 7.0.5: an overlay shows and hides at once (its opacity follows `conditions` / `transition`) — no fade / slide
const VIS_OV=Object.assign({},VIS);delete VIS_OV.fade;delete VIS_OV.slide;
const ACTS={tap_action:{t:'action'},hold_action:{t:'action'},double_tap_action:{t:'action'},hold_delay:{t:'num'}};
const COCKPIT={section:{t:'str'},tile:{t:'obj:tile'}};
const COND_VAL={condition:{t:'cond'},value:{t:'any'}};
const S={
  // ---------------------------------------------------------------- top level
  card:{keys:Object.assign({
    type:{t:'str',req:true},
    card_id:{t:'str'},
    layout:{t:'obj:layout'},
    aspect_ratio:{t:'prof:str'},
    lock_aspect:{t:'str|bool'},
    border_radius:{t:'prof:len'},
    image_fit:{t:'prof:enum:cover|contain'},
    image_align:{t:'prof:enum:top|center|bottom'},
    filter_transition:{t:'str',d:'2s ease'},
    rooms:{t:'list:room'},
    nav:{t:'obj:nav'},
    sections:{t:'list:section'},
    heating:{t:'obj:heating',since:'7.2.0'},
    room_entity:{t:'entity|obj:roomEntity'},
    room_state_entity:{t:'entity|obj:roomEntity'},
    follow_mode:{t:'enum:always|overview|initial|manual',d:'always'}, // overview: since 8.7.0
    // seconds, per profile. follow_wait: how long a new room must last (follow_mode: overview; 5 portrait, 10 landscape).
    // follow_hold: how long a touch / a switch by hand stops the following (overview: the same 5 / 10; otherwise 60)
    follow_wait:{t:'prof:num',since:'8.9.0'},follow_hold:{t:'prof:num'},
    url_sync:{t:'bool|str'},
    // 8.4.0: the language of the card's own words (cs, en); without it Home Assistant's
    language:{t:'str',since:'8.4.0'},
    // 8.5.0: back to the overview after so many seconds without a touch (a wall tablet); another room by idle_room
    idle_return:{t:'prof:num',since:'8.5.0'},idle_room:{t:'str|num',since:'8.5.0'},
    // 8.5.0: actions written once and used in many places as {action: shared, id: …}
    actions:{t:'list:sharedAction',since:'8.5.0'},
    test_mode:{t:'bool',d:false},
    zoom:{t:'bool',d:false},
    parallax:{t:'bool|obj:parallax'},
    haptic:{t:'bool',d:true},
    hold_feedback:{t:'bool',d:true},
    hold_color:{t:'color'},
    weather_nav_mini:{t:'bool'},
    grid_options:{t:'map'},
    view_layout:{t:'map'},
    card_mod:{t:'map'},
    // v3 (pre-layout engine) keys — migrated in memory on load
    max_height:{t:'any',legacy:true},breakpoints:{t:'any',legacy:true},mobile_breakpoint:{t:'any',legacy:true},
  },{}),room:true},   // + every ROOM key (see room below) as a shared default
  roomEntity:{keys:{default:{t:'entity'},by_browser:{t:'map'},by_user:{t:'map'}}},
  parallax:{keys:{source:{t:'enum:auto|orientation|pointer',d:'auto'},strength:{t:'num',d:6},scale:{t:'num',d:1.04}}},
  // ---------------------------------------------------------------- layout (v4)
  layout:{keys:{
    height:{t:'len|enum:viewport|fill|container',d:'viewport'},
    orientation:{t:'enum:auto|portrait|landscape|obj:orientation',d:'auto'},
    threshold:{t:'num',d:1},
    gap:{t:'len'},
    portrait:{t:'obj:layoutProfile'},landscape:{t:'obj:layoutProfile'},
  }},
  orientation:{keys:{default:{t:'enum:auto|portrait|landscape'},by_browser:{t:'map'}}},
  layoutProfile:{keys:{rows:{t:'list:len'},columns:{t:'list:len'},gap:{t:'len'},place:{t:'obj:place'}}},
  place:{keys:{nav:{t:'obj:region'},cards_above:{t:'obj:region'},image:{t:'obj:region'},lights:{t:'obj:region'},cards_below:{t:'obj:region'},cover:{t:'obj:region'}}},
  region:{keys:{row:{t:'num|str'},col:{t:'num|str'},align:{t:'enum:stretch|start|center|end'},overflow:{t:'enum:hidden|auto'}}},
  // ---------------------------------------------------------------- room (ROOM_KEYS + per-room-only)
  room:{keys:{
    id:{t:'str'},name:{t:'str'},icon:{t:'str'},area_match:{t:'list:str|str'},
    chips:{t:'list:navChip'},nav_hidden:{t:'bool'},nav_mini:{t:'bool'},hide:{t:'enum:portrait|landscape|always',since:'8.7.0'},
    overview:{t:'bool|obj:overview',since:'6.30.0'},overview_tile:{t:'obj:overviewTile',since:'6.30.0'},
    floorplan:{t:'bool|obj:floorplan',since:'6.47.0'},
    weather_nav_mini:{t:'bool'},
    // ROOM_KEYS — also valid at the top level as defaults
    base_image:{t:'url',room:true},base_camera:{t:'entity',room:true},camera_refresh:{t:'num',d:10,room:true},
    base_image_conditions:{t:'list:baseImageCond',room:true},weather_overlay:{t:'entity|obj:weather',room:true},
    filter_conditions:{t:'list:filterCond',room:true},brightness_model:{t:'obj:brightnessModel',room:true},
    overlays:{t:'list:overlay',room:true},zones:{t:'list:zone',room:true},badges:{t:'list:badge',room:true},
    elements:{t:'list:element',room:true},icons:{t:'list:icon',room:true},labels:{t:'list:label',room:true},
    gauges:{t:'list:gauge',room:true},vacuum_widgets:{t:'list:vacuumWidget',room:true},glows:{t:'list:glow',room:true},
    blinds:{t:'list:blind',room:true},groups:{t:'list:group',room:true},tap_action:{t:'action',room:true},
    cards_above:{t:'list:companion',room:true},cards_below:{t:'list:companion',room:true},
    light_controls:{t:'obj:lightControls',room:true},
  }},
  // the heating controller (7.2.0): defaults for every thermostat, and per-room settings
  heating:{keys:{quick:{t:'list:num'},step:{t:'num',d:0.5},range:{t:'list:num'},durations:{t:'list:str'},evening:{t:'str',d:'22:00'},morning:{t:'str',d:'06:00'},rooms:{t:'list:hcRoom'},
    // the house panel (7.3.0): VTherm's central mode and central boiler are found by themselves; false hides one
    central_mode:{t:'entity|bool',since:'7.3.0'},water_heater:{t:'entity|bool',since:'7.4.0'},boiler:{t:'entity|bool',since:'7.3.0'},tariff:{t:'obj:hcTariff',since:'7.3.0'},supply:{t:'list:hcSupply',since:'7.3.0'},
    // 7.5.0: the quick mode (B) and the administration (admins only: settings check, event log)
    simple:{t:'enum:never|phone|always',d:'never',since:'7.5.0'},normal:{t:'num',d:21.5,since:'7.5.0'},guard:{t:'num',d:16,since:'7.5.0'},away:{t:'bool',d:true,since:'7.5.0'},
    admin:{t:'bool',d:true,since:'7.5.0'},log:{t:'obj:hcLog',since:'7.5.0'},
    // 8.0.0-beta.6: false = VTherm's heating failure detection is off on purpose — the check notes it, does not warn
    failure_detection:{t:'bool',d:true,since:'8.0.0'},
    // 8.3.0: the heater guard — called but not heating: the alert on the overview, the plan and the house panel
    heater_alert:{t:'bool',d:true,since:'8.3.0'},
    // 8.0.0: the heating strategy — is the heater's flow temperature right (HEATING_STRATEGY_PLAN.md)
    strategy:{t:'obj:hcStrategy',since:'8.0.0'}}},
  hcStrategy:{keys:{flow:{t:'entity'},journal:{t:'entity'},outdoor:{t:'entity'},blocked:{t:'entity|bool|obj:hcBlocked'},rooms:{t:'list:hcStratRoom'},
    lower_below:{t:'num',d:60},ideal_to:{t:'num',d:90},raise_above:{t:'num',d:95},tolerance:{t:'num',d:0.3},settle_days:{t:'num',d:3},step_lower:{t:'num',d:1},step_raise:{t:'num',d:2},
    energy:{t:'entity'},forecast:{t:'entity'},frost_delta:{t:'num',d:2},signature_days:{t:'num',d:21}}}, // 8.0.0-beta.4: the analysis
  hcBlocked:{keys:{entity:{t:'entity'},state:{t:'str',d:'Stopped'}},scalar:'entity'},
  hcStratRoom:{keys:{climate:{t:'entity'},role:{t:'enum:evaluated|passive|excluded',d:'evaluated'},flowmeter:{t:'entity',since:'8.0.0'}},scalar:'climate'},
  hcLog:{keys:{days:{t:'num',d:7},cooking:{t:'list:hcEnt'},overload:{t:'list:hcEnt'},phases:{t:'list:hcEnt'},boiler_phases:{t:'list:hcEnt',since:'7.5.1'},breaker:{t:'num'},boiler_amps:{t:'num'},entities:{t:'list:hcEnt'}}},
  hcEnt:{keys:{entity:{t:'entity'}},scalar:'entity'},
  hcTariff:{keys:{entity:{t:'entity'},high_state:{t:'str',d:'on'},blocks_heating:{t:'bool',d:false,since:'8.26.0'}},scalar:'entity'},
  hcSupply:{keys:{entity:{t:'entity'},name:{t:'str'}},scalar:'entity'},
  hcRoom:{keys:{climate:{t:'entity'},name:{t:'str'},quick:{t:'list:num'},step:{t:'num'},range:{t:'list:num'},evening:{t:'str'},morning:{t:'str'},normal:{t:'num',since:'7.5.0'}},scalar:'climate'},
  baseImageCond:{keys:{condition:{t:'cond'},image:{t:'url'}}}, // 7.0.5: `value` was never read — the image is `image`
  filterCond:{keys:{condition:{t:'cond'},filter:{t:'str'},
    daylight:{t:'entity',since:'8.1.0'},night:{t:'str',since:'8.1.0'},day:{t:'str',since:'8.1.0'},cover:{t:'entity',since:'8.1.0'}}}, // 8.1.0: blends night ↔ day by the light outside
  weather:{keys:{entity:{t:'entity'},effect:{t:'enum:auto|rain|snow|fog|lightning'},opacity:{t:'num'},z_index:{t:'num'},angle:{t:'num|str'}}},
  brightnessModel:{keys:{source:{t:'list:bmSource'},filter_gradient:{t:'list:bmStop'}}}, // 7.0.0-beta.2: source is a list (the card reads the first that has a value)
  bmSource:{keys:{entity:{t:'entity'},attribute:{t:'str'},min_input:{t:'num',d:0},max_input:{t:'num',d:100},condition:{t:'cond'}}},
  bmStop:{keys:{value:{t:'num'},filter:{t:'str'}}},
  companion:{keys:{card:{t:'card'},media:{t:'str'},height:{t:'len'},type:{t:'str'}},open:true},
  // ---------------------------------------------------------------- shared value objects
  cond:{keys:{entity:{t:'entity'},attribute:{t:'str'},state:{t:'any'},state_not:{t:'any'},
    operator:{t:'enum:<|>|<=|>=|==|!='},value:{t:'any'},above:{t:'num',since:'7.0.0'},below:{t:'num',since:'7.0.0'},and:{t:'cond'},or:{t:'cond'}}},
  condVal:{keys:COND_VAL},
  gradStop:{keys:{value:{t:'num'},color:{t:'color'}}},
  action:{keys:{action:{t:'enum:none|navigate|url|more-info|toggle|call-service|perform-action|popup|browser-mod-popup|toggle-group|show-group|hide-group|switch-room|next-room|prev-room|follow-room|open-section|close-section|fire-dom-event|heating|lights|cleaning|shared'},id:{t:'str',since:'8.5.0'},
    entity:{t:'entity'},entity_id:{t:'entity'},navigation_path:{t:'str'},navigation_replace:{t:'bool',since:'7.0.0'},path:{t:'str'},url:{t:'str'},url_path:{t:'str'},new_tab:{t:'bool'},
    service:{t:'str'},perform_action:{t:'str'},data:{t:'map'},service_data:{t:'map'},target:{t:'map'},
    title:{t:'str'},size:{t:'str'},content:{t:'card'},room:{t:'str|num'},entities:{t:'list:str',since:'7.4.0'},name:{t:'str',since:'7.4.0'},view:{t:'enum:controller|simple|check|log|house|strategy|analysis',since:'7.5.0'},section:{t:'str'},item:{t:'str',since:'8.12.0'},group:{t:'str'},
    confirmation:{t:'bool|map'},haptic:{t:'str'},condition:{t:'cond'},then:{t:'action'},else:{t:'action'}},open:'fire-dom-event'},
  transform:{keys:{entity:{t:'entity'},attribute:{t:'str'},origin:{t:'str'},transition:{t:'str'},perspective:{t:'len'},map:{t:'map'},from:{t:'map'},to:{t:'map'},spin:{t:'obj:spin'}}},
  spin:{keys:{min_duration:{t:'num|str'},max_duration:{t:'num|str'},axis:{t:'enum:x|y|z'},reverse:{t:'bool'},min_value:{t:'num'},max_value:{t:'num'}}},
  // ---------------------------------------------------------------- elements
  overlay:{keys:Object.assign({id:{t:'str',req:true},image:{t:'url'},state_images:{t:'list:stateImage'},conditions:{t:'obj:overlayConds'},
    transition:{t:'str'},z_index:{t:'num'},animation:{t:'enum:none|pulse|blink'},color_from:{t:'entity'},transform:{t:'obj:transform',since:'6.7.0'}},VIS_OV,COCKPIT,PROF_OVR)}, // 7.0.5: `className` / `fade` / `slide` were never read
  stateImage:{keys:{entity:{t:'entity'},attribute:{t:'str'},state:{t:'any'},image:{t:'url'}}},
  overlayConds:{keys:{opacity:{t:'list:condVal'},filter:{t:'list:condVal'}}},
  zone:{keys:Object.assign({},POS,ACTS,VIS,COCKPIT,{slider:{t:'obj:slider'}},PROF_OVR)},
  slider:{keys:{entity:{t:'entity'},direction:{t:'enum:horizontal|vertical'},min:{t:'num'},max:{t:'num'},
    live:{t:'bool'},invert:{t:'bool'},color:{t:'color'}}}, // 7.0.2: action / attribute / step / service / data were never read
  badge:{keys:Object.assign({id:{t:'str',req:true},position:{t:'enum:top-left|top-right|bottom-left|bottom-right'},icon:{t:'str'},icon_color:{t:'color|list:condVal'},
    label:{t:'str|list:condVal'},label_template:{t:'tmpl'}},ANIM,ACTS,VIS,COCKPIT,PROF_OVR)},
  icon:{keys:Object.assign({},PT,{icon:{t:'str|list:condVal'},entity:{t:'entity'},size:{t:'len'},color:{t:'color|list:condVal'},background:{t:'color'},
    chip:{t:'bool'},section_status:{t:'bool',since:'6.16.0'}},ANIM,ACTS,VIS,COCKPIT,PROF_OVR)}, // 7.0.5: `attribute` was never read; the animation is drawn now
  label:{keys:Object.assign({},PT,{entity:{t:'entity'},attribute:{t:'str'},template:{t:'tmpl'},text:{t:'str'},prefix:{t:'str'},suffix:{t:'str'},unit:{t:'str'},
    decimals:{t:'num'},format:{t:'enum:raw|relative'},unavailable_text:{t:'str'},color:{t:'color|list:condVal'},color_gradient:{t:'list:gradStop'},
    background:{t:'color'},padding:{t:'str'},border_radius:{t:'len'},font_size:{t:'len'},font_weight:{t:'str|num'},font_family:{t:'str'},text_shadow:{t:'str'},
    },ANIM,ACTS,VIS,COCKPIT,PROF_OVR)}, // 7.0.2: orientation / alert_conditions are a gauge's keys, a label never read them; 7.0.5: nor width / height (a label is placed at a point)
  gauge:{keys:Object.assign({},POS,{entity:{t:'entity'},attribute:{t:'str'},min:{t:'num'},max:{t:'num'},
    orientation:{t:'enum:vertical|top|horizontal|left|right|radial'},color:{t:'color'},color_gradient:{t:'list:gradStop'},background:{t:'color'},border_radius:{t:'len'},
    arc:{t:'num'},thickness:{t:'num|len'},target:{t:'num'},target_color:{t:'color'},
    animation:{t:'enum:none|pulse|blink'},animation_color:{t:'color'},alert_conditions:{t:'cond'},transition:{t:'str'}},ACTS,VIS,COCKPIT,PROF_OVR)},
  blind:{keys:Object.assign({},POS,{entity:{t:'entity'},attribute:{t:'str'},min:{t:'num'},max:{t:'num'},
    blind_type:{t:'enum:roller|venetian|day_night|screen'},travel:{t:'num',since:'8.17.0'},film:{t:'obj:blindFilm',since:'8.18.0'},clip_path:{t:'str',since:'8.18.0'},slat_color:{t:'color'},slat_count:{t:'num'},slat_gap:{t:'len'},slat_width:{t:'len'},gap_color:{t:'color'},
    top_offset:{t:'num',since:'5.1.0'},shift_turns:{t:'num'},shift_start:{t:'num'},shift_snap:{t:'bool'},shift_legacy:{t:'bool'},
    icon:{t:'str'}, // the tile icon when the blind is collected into a section
    // 7.0.5: label / label_template / value / animation / animation_color were never read
    control:{t:'bool|obj:coverControl'}},ACTS,VIS,COCKPIT,PROF_OVR)},
  blindFilm:{keys:{when:{t:'cond|list:cond',req:true},player:{t:'entity|list:str',since:'8.19.0'},image:{t:'url'},light:{t:'num',d:50,since:'8.20.0'}}},
  coverControl:{keys:{placement:{t:'prof:bool|enum:off|float|dock'},display:{t:'prof:bool|enum:off|popover|float|dock',legacy:true},slider:{t:'bool'},presets:{t:'list:coverPreset'},buttons:{t:'any'},
    name:{t:'str'},top:{t:'len'},left:{t:'len'},width:{t:'len'},height:{t:'len'}}},
  coverPreset:{keys:{position:{t:'num'},icon:{t:'str'},color:{t:'color'},name:{t:'str'}}},
  element:{keys:Object.assign({},POS,{bottom:{t:'len'},card:{t:'card'},overflow:{t:'str'},border_radius:{t:'len'},background:{t:'color'},clip_path:{t:'str',since:'8.34.0'}},ACTS,VIS,COCKPIT,PROF_OVR),fromEl:true},
  glow:{keys:Object.assign({},POS,{entity:{t:'entity'},size:{t:'len'},shape:{t:'enum:circle|ellipse|wash'},angle:{t:'num|str'},intensity:{t:'num'},
    falloff:{t:'enum:soft|tight|wide'},color:{t:'color'},fallback_color:{t:'color'},blend:{t:'str'},animation:{t:'enum:none|flicker|pulse'},animation_speed:{t:'str'},
    min_brightness:{t:'num'},anchor:{t:'enum:center|corner'},transition:{t:'str'}},VIS,COCKPIT,PROF_OVR)},
  sharedAction:{keys:{id:{t:'str',req:true},name:{t:'str'},do:{t:'action',req:true}}},
  group:{keys:Object.assign({id:{t:'str',req:true},grouping_code:{t:'str|num'},style:{t:'map'},visible:{t:'bool'}},PROF_OVR)},
  vacuumWidget:{keys:Object.assign({},PT,{size:{t:'len'},icon:{t:'str'},vacuums:{t:'list:vacuumRef'}},ACTS,VIS,COCKPIT,PROF_OVR)}, // 7.0.4: icon (documented, read, written by the studio) was missing
  vacuumRef:{keys:{entity:{t:'entity'},name:{t:'str'}}},
  lightControls:{keys:{entities:{t:'list:lightEntity'},style:{t:'enum:native'},columns:{t:'num'},height:{t:'prof:len'},
    lux_sensor:{t:'entity'},lux_max:{t:'num'},color_low:{t:'color'},color_high:{t:'color'},bg_off:{t:'color'},
    all:{t:'bool|obj:lightAll',since:'8.24.0'},adaptive:{t:'entity',since:'8.24.0'},hold:{t:'enum:controls|more-info',d:'controls',since:'8.24.0'},warmth:{t:'bool',d:true,since:'8.24.0'},
    presets:{t:'list:str',since:'8.24.0'},moods:{t:'list:lightMood',since:'8.24.0'}}}, // 7.0.5: top / left were never read (the strip sits in its layout region)
  // 8.24.0: the bulb of the whole room, and a mood: a built-in one (`base`), the user's own lights, or both
  lightAll:{keys:{entity:{t:'entity'},name:{t:'str'},icon:{t:'str'}}},
  lightMood:{keys:{base:{t:'enum:bright|cozy|film|night|colors'},name:{t:'str'},lights:{t:'map'}},scalar:'base'},
  lightEntity:{keys:{entity:{t:'entity'},name:{t:'str'},icon:{t:'str'}},scalar:'entity'},
  // ---------------------------------------------------------------- nav
  nav:{keys:{style:{t:'enum:thumbnails|tabs|dots|none'},position:{t:'enum:top|bottom|left|right'},live:{t:'enum:off|composite|full|custom'},
    height:{t:'len'},width:{t:'len'},mobile_height:{t:'len'},rows:{t:'prof:num'},cards_position:{t:'prof:enum:side|below'},
    wheel:{t:'bool|enum:horizontal|vertical|both'},follow_button:{t:'bool'},dim_inactive:{t:'bool'},chips:{t:'list:navChip'},cards:{t:'list:companion'},status:{t:'bool|obj:navStatus',since:'8.6.0'},
    mini:{t:'obj:navMini'},auto_breakpoint:{t:'any',legacy:true}}},
  navStatus:{keys:{main:{t:'str',d:'tariff',since:'8.6.0'}}},
  navMini:{keys:{width_ref:{t:'num'},templates:{t:'bool'},camera_refresh:{t:'num'}}},
  navChip:{keys:{entity:{t:'entity'},attribute:{t:'str'},template:{t:'tmpl'},icon:{t:'str'},prefix:{t:'str'},suffix:{t:'str'},decimals:{t:'num'},format:{t:'str'},
    color:{t:'color'},color_gradient:{t:'list:gradStop'},background:{t:'color'},border_radius:{t:'len'},padding:{t:'str'},
    active_state:{t:'any'},tap_action:{t:'action'},hold_action:{t:'action'}},scalar:'entity'},
  // ---------------------------------------------------------------- cockpit sections (v6.8.0)
  section:{keys:{id:{t:'str',req:true},title:{t:'str'},icon:{t:'str'},subtitle:{t:'str'},placement:{t:'enum:sheet-right|sheet-bottom|full|dialog'},
    placement_portrait:{t:'enum:screen|inline'},size:{t:'len'},columns:{t:'num'},badge:{t:'enum:auto|none'},backdrop:{t:'bool'},
    visible_template:{t:'tmpl'},source:{t:'enum:auto'},domain:{t:'str'},card:{t:'card'},tiles:{t:'list:tile'},air:{t:'obj:airPanel',since:'8.10.0'},water:{t:'obj:waterPanel',since:'8.11.0'},appliances:{t:'obj:applPanel',since:'8.12.0'},cleaning:{t:'obj:cleanPanel',since:'8.13.0'},weather:{t:'obj:weatherPanel',since:'8.14.0'},wide:{t:'bool',d:false,since:'8.14.0'},computer:{t:'obj:pcPanel',since:'8.16.0'},arrivals:{t:'obj:arrPanel',since:'8.31.0'},charger:{t:'obj:cgPanel',since:'8.33.0'}}},
  // 8.33.0: a wide panel for a plug that things are charged from
  cgPanel:{keys:{switch:{t:'entity'},power:{t:'entity',req:true},energy:{t:'entity'},above:{t:'num',d:8},until:{t:'enum:tariff'},name:{t:'str'},icon:{t:'str'},image:{t:'url'},image_active:{t:'url'},info:{t:'list:waterInfo'},more:{t:'action'}}},
  // 8.31.0: a wide panel for a door lock: who unlocked it, when and how
  arrPanel:{keys:{log:{t:'list:arrLog',req:true},count:{t:'num',d:10},days:{t:'num',d:14},lock:{t:'entity'},battery:{t:'entity'},info:{t:'list:waterInfo'},more:{t:'action'}}},
  arrLog:{keys:{entity:{t:'entity',req:true},how:{t:'enum:card|fingerprint|code|temporary|app|key|face|unlock|bell|alarm'},who:{t:'map|str'}},scalar:'entity'},
  // 8.10.0: a wide panel for the dehumidifiers instead of tiles
  airPanel:{keys:{rooms:{t:'list:airRoom',req:true},start_above:{t:'num',d:60},stop_below:{t:'num',d:49},window:{t:'entity|list:str'},quiet_from:{t:'entity'},quiet_to:{t:'entity'},hours:{t:'list:num'}}},
  airRoom:{keys:{entity:{t:'entity',req:true},name:{t:'str'},humidity:{t:'entity'},power:{t:'entity',since:'8.27.0'},image:{t:'url'},image_active:{t:'url'},timer:{t:'entity'},quiet:{t:'entity'},
    tank:{t:'entity'},filter:{t:'entity'},filter_note:{t:'str'},defrost:{t:'entity'},fault:{t:'entity'},
    dry_mode:{t:'str',since:'8.11.0'},controls:{t:'list:devControl',since:'8.11.0'}},scalar:'entity'},
  // 8.11.0: an entity as a big control in a wide panel
  devControl:{keys:{entity:{t:'entity',req:true},name:{t:'str'}},scalar:'entity'},
  // 8.12.0: a wide panel for the appliances: programmes, a time line over the tariff, when to start
  applPanel:{keys:{items:{t:'list:appliance',req:true}}},
  appliance:{keys:{id:{t:'str'},name:{t:'str'},icon:{t:'str'},state:{t:'entity',req:true},active_state:{t:'str|list:str'},power:{t:'entity'},door:{t:'entity'},remote:{t:'entity'},image:{t:'url'},image_active:{t:'url'},image_open:{t:'url'},phase:{t:'entity',since:'8.32.0'},image_dry:{t:'url',since:'8.32.0'},
    text:{t:'tmpl'},remaining:{t:'entity'},progress:{t:'entity'},duration:{t:'entity'},finish:{t:'entity'},program:{t:'entity'},programs:{t:'list:applProgram'},modes:{t:'list:str'},mode:{t:'entity'},
    start:{t:'entity'},cancel:{t:'entity'},waiting:{t:'entity'},planned:{t:'entity'},autostart:{t:'bool',d:false},info:{t:'list:waterInfo'},controls:{t:'list:devControl'},more:{t:'action'}}},
  // 8.14.0: a wide panel for the weather
  weatherPanel:{keys:{entity:{t:'entity'},days:{t:'num',d:8},text:{t:'tmpl'},warning:{t:'tmpl'},info:{t:'list:waterInfo'},more:{t:'action'}}},
  // 8.16.0: a wide panel for a computer
  pcPanel:{keys:{name:{t:'str'},icon:{t:'str'},image:{t:'url'},image_active:{t:'url'},power:{t:'entity'},on_above:{t:'num',d:50},energy:{t:'entity'},turn_on:{t:'entity'},turn_off:{t:'entity'},since:{t:'entity'},
    load:{t:'list:devControl'},screens:{t:'list:pcScreen'},screens_title:{t:'str',since:'8.27.0'},disks:{t:'list:devControl'},buttons:{t:'list:devControl'},info:{t:'list:waterInfo'},more:{t:'action'}}},
  pcScreen:{keys:{entity:{t:'entity',req:true},name:{t:'str'},power:{t:'entity'}},scalar:'entity'},
  // 8.13.0: a wide panel for cleaning: the rooms, the plan on a time line, the vacuums
  cleanPanel:{keys:{vacuums:{t:'list:cleanVacuum'},more:{t:'action'}}},
  cleanVacuum:{keys:{entity:{t:'entity',req:true},id:{t:'str'},name:{t:'str'},image:{t:'url'},image_active:{t:'url'},parts:{t:'list:cleanPart'},info:{t:'list:waterInfo'},controls:{t:'list:devControl'},more:{t:'action'}},scalar:'entity'},
  cleanPart:{keys:{entity:{t:'entity',req:true},name:{t:'str'},life:{t:'num'},reset:{t:'entity'}}},
  applProgram:{keys:{name:{t:'str',req:true},option:{t:'str'},length:{t:'num'},heat:{t:'num'},note:{t:'str'},action:{t:'action'},active:{t:'cond|list:cond'}}},
  // 8.11.0: a wide panel for the water heater and the boiler of the floor heating
  waterPanel:{keys:{heater:{t:'obj:waterHeater'},boiler:{t:'obj:waterBoiler'}}},
  waterHeater:{keys:{entity:{t:'entity',req:true},name:{t:'str'},heating:{t:'entity'},ready:{t:'entity'},energy_today:{t:'entity'},errors:{t:'entity'},image:{t:'url'},image_active:{t:'url'},
    boost:{t:'num'},rest:{t:'num'},until:{t:'enum:tariff'},info:{t:'list:waterInfo'},more:{t:'action'}}},
  waterInfo:{keys:{name:{t:'tmpl',req:true},value:{t:'tmpl',req:true}}},
  waterBoiler:{keys:{name:{t:'str'},active:{t:'entity'},power:{t:'entity'},energy_today:{t:'entity'},energy:{t:'entity'},image:{t:'url'},image_active:{t:'url'}}},
  tile:{keys:{id:{t:'str'},name:{t:'str'},entity:{t:'entity'},icon:{t:'str'},icon_animation:{t:'enum:none|spin|pulse|blink'},state:{t:'tmpl'},
    state_class:{t:'enum:auto|run|done|'},active_state:{t:'any'},value:{t:'tmpl'},progress:{t:'entity'},progress_always:{t:'bool'},quick:{t:'list:quick'},
    tap_action:{t:'action'},hold_action:{t:'action'},double_tap_action:{t:'action'},hold_delay:{t:'num'},
    image:{t:'url'},image_ratio:{t:'str'},overlays:{t:'list:tileOverlay'}}},
  quick:{keys:{name:{t:'str'},icon:{t:'str'},service:{t:'str'},data:{t:'map'},target:{t:'map'}}},
  tileOverlay:{keys:{id:{t:'str'},image:{t:'url'},state_images:{t:'list:stateImage'},conditions:{t:'obj:overlayConds'},transition:{t:'str'},transform:{t:'obj:transform'}}},
  // ---------------------------------------------------------------- overview page (v6.30.0)
  overview:{keys:{background:{t:'url'},transition:{t:'enum:zoom|fade|none'},transition_duration:{t:'num|str'},gap:{t:'len'},padding:{t:'len'},
    header:{t:'obj:ovHeader'},left:{t:'obj:ovSide'},right:{t:'obj:ovSide'},grid:{t:'obj:ovGrid'},dock:{t:'obj:ovPageDock'},
    signals:{t:'bool|obj:ovSignals',since:'6.48.0'},
    // 8.4.0: the card's own weather and the home's state in words, in the left column (on a phone at the top)
    weather:{t:'bool|obj:ovWeather',since:'8.4.0'},status:{t:'obj:ovStatus',since:'8.4.0'}}},
  ovWeather:{keys:{entity:{t:'entity'},forecast:{t:'num',d:4},sky:{t:'bool',d:true},humidity:{t:'bool|entity',d:true,since:'8.8.0'},tap_action:{t:'action'},hold_action:{t:'action'}}},
  ovStatus:{keys:{rows:{t:'list:ovRow'}}},
  ovRow:{keys:{type:{t:'enum:entity|heating|hot_water|tariff|appliances|vacuums|dehumidifiers|battery|updates',d:'entity'},entity:{t:'entity'},name:{t:'tmpl'},text:{t:'tmpl'},icon:{t:'str'},color:{t:'color'},picture:{t:'str',since:'8.7.0'},chart:{t:'bool',d:false,since:'8.8.0'},schedule:{t:'entity',since:'8.8.0'},overdue_days:{t:'num',d:7,since:'8.8.0'},
    active_state:{t:'any'},show:{t:'enum:always|active',d:'always'},visible:{t:'cond|list:cond'},entities:{t:'list:ovAppl'},ready:{t:'entity'},active_entity:{t:'entity'},low_ends:{t:'entity'},high_ends:{t:'entity'},high_state:{t:'str'},
    below:{t:'num',d:20},exclude:{t:'list:str'},task:{t:'bool',d:false,since:'8.10.0'},section:{t:'str',since:'8.10.0'},tap_action:{t:'action'},hold_action:{t:'action'},double_tap_action:{t:'action'}},scalar:'type'},
  ovAppl:{keys:{entity:{t:'entity'},name:{t:'str'},active_state:{t:'any'},remaining:{t:'entity'},progress:{t:'entity',since:'8.8.0'},tap_action:{t:'action'}},scalar:'entity'},
  ovSignals:{keys:{presence:{t:'bool|entity|list:fpEntity'},attention:{t:'bool',d:true},vacuum:{t:'bool',d:true}}},
  ovHeader:{keys:{height:{t:'len'},items:{t:'list:ovHeaderItem'}}},
  ovHeaderItem:{keys:{pill:{t:'obj:ovPill'},nav_cards:{t:'bool'},card:{t:'card'},width:{t:'len'},media:{t:'enum:landscape|portrait|all'},type:{t:'str'}},open:'type'},
  ovPill:{keys:{entity:{t:'entity'},attribute:{t:'str'},template:{t:'tmpl'},icon:{t:'str'},prefix:{t:'str'},suffix:{t:'str'},decimals:{t:'num'},format:{t:'str'},
    color:{t:'color'},text:{t:'str'},tap_action:{t:'action'},hold_action:{t:'action'},double_tap_action:{t:'action'}}},
  ovSide:{keys:{width:{t:'len'},portrait:{t:'enum:top|bottom|hidden'},cards:{t:'list:ovSideCard'}}},
  ovSideCard:{keys:{card:{t:'card'},height:{t:'len'},media:{t:'enum:landscape|portrait|all'},type:{t:'str'}},open:'type'},
  ovGrid:{keys:{rooms:{t:'list:str'},photo:{t:'enum:crop|whole',d:'crop',since:'8.4.0'},labels:{t:'prof:enum:under|over',d:'under',since:'8.4.0'},columns:{t:'prof:num'},style:{t:'prof:enum:card|row'},live:{t:'enum:inherit|full|custom|composite|off'},
    width_ref:{t:'num|enum:auto'},chips_max:{t:'prof:num'},info:{t:'bool'},names:{t:'bool',since:'6.31.0'},gap:{t:'len'},fill:{t:'bool'},
    min_height:{t:'len'},aspect_ratio:{t:'str'}}},
  ovPageDock:{keys:{lenses:{t:'list:str',since:'7.9.0'},sections:{t:'list:str'},size:{t:'len'},place:{t:'enum:bottom|side',d:'bottom',since:'8.4.0'},labels:{t:'bool',d:false,since:'8.4.0'},items:{t:'list:ovDockItem',since:'8.10.0'}}},
  ovDockItem:{keys:{section:{t:'str'},lens:{t:'enum:heating|cleaning|lights'},name:{t:'str'},image:{t:'url'},image_active:{t:'url'},icon:{t:'str'},
    media:{t:'enum:all|phone|large|portrait|landscape',d:'all',since:'8.17.0'},visible:{t:'cond|list:cond'},active:{t:'cond|list:cond'},attention:{t:'cond|list:cond'}}},
  ovDock:{keys:{lenses:{t:'list:str',since:'7.9.0'},sections:{t:'list:str'},size:{t:'len'}}},
  overviewTile:{keys:{name:{t:'str'},hidden:{t:'bool'},focus:{t:'str'},chips:{t:'enum:auto|none|list:ovChip'},show_name:{t:'bool',since:'6.31.0'},
    tap_action:{t:'action'},hold_action:{t:'action'},double_tap_action:{t:'action'},hold_delay:{t:'num'}}},
  ovChip:{keys:{entity:{t:'entity'},icon:{t:'str'},active_state:{t:'any'},tap_action:{t:'action'},hold_action:{t:'action'}},scalar:'entity'},
  // ---------------------------------------------------------------- floor plan page (v6.47.0, V7_PLAN §6)
  floorplan:{keys:{strip:{t:'bool',d:true,since:'8.6.1'},theme:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch',d:'night'},theme_by:{t:'obj:fpThemeBy'},projection:{t:'enum:auto|top|oblique|iso',d:'auto'},
    rotate:{t:'prof:num|enum:auto',d:'auto'},mirror:{t:'enum:none|horizontal|vertical|both',d:'none',since:'6.49.0'},quality:{t:'enum:auto|high|low',d:'auto'},wall:{t:'obj:fpWall'},temperature_range:{t:'list:num'},overrides:{t:'map'},
    transition:{t:'enum:zoom|fade|none'},transition_duration:{t:'num|str'},
    source:{t:'obj:fpSource'},trace:{t:'obj:fpTrace'},rooms:{t:'list:fpRoom'},openings:{t:'list:fpOpening'},
    presence:{t:'bool|entity|list:fpEntity',since:'6.48.0'},layers:{t:'obj:fpLayers',since:'6.48.0'},items:{t:'list:fpItem',since:'6.48.0'},
    vacuums:{t:'list:fpVacuum',since:'6.50.0'},attention_sections:{t:'list:str',since:'6.50.0'},clean_mode:{t:'enum:dry|wet|both',d:'dry',since:'6.50.0'},clean_dashboard:{t:'str',since:'7.8.0'},trail_mode:{t:'enum:always|cleaning',d:'always',since:'6.50.0'},
    background:{t:'obj:fpBackground',since:'6.50.0'},heating:{t:'obj:fpHeating',since:'7.1.0'},
    lenses:{t:'list:str',since:'7.3.0'},lens:{t:'enum:overview|lights|heating|cleaning',d:'overview',since:'7.3.0'},dock:{t:'bool|obj:ovDock',since:'7.3.0'},pause_banner:{t:'bool',d:true,since:'7.3.0'}}},
  // the floor plan page's own settings as the studio's form shows them (rooms / doors are edited on the canvas)
  fpPage:{keys:{strip:{t:'bool',d:true,since:'8.6.1'},theme:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch',d:'night'},theme_by:{t:'obj:fpThemeBy'},projection:{t:'enum:auto|top|oblique|iso',d:'auto'},
    rotate:{t:'prof:num|enum:auto',d:'auto'},mirror:{t:'enum:none|horizontal|vertical|both',d:'none'},quality:{t:'enum:auto|high|low',d:'auto'},wall:{t:'obj:fpWall'},temperature_range:{t:'list:num'},overrides:{t:'map'},
    transition:{t:'enum:zoom|fade|none'},transition_duration:{t:'num|str'},trace:{t:'obj:fpTrace'},
    presence:{t:'bool|entity|list:fpEntity'},layers:{t:'obj:fpLayers'},attention_sections:{t:'list:str'},clean_mode:{t:'enum:dry|wet|both',d:'dry'},clean_dashboard:{t:'str'},trail_mode:{t:'enum:always|cleaning',d:'always'},
    background:{t:'obj:fpBackground'},heating:{t:'obj:fpHeatPage'},lenses:{t:'list:str'},lens:{t:'enum:overview|lights|heating|cleaning',d:'overview'},dock:{t:'bool|obj:ovDock'},pause_banner:{t:'bool',d:true}},hide:['rooms','openings','source','items','vacuums']},
  // floor heating loops and feeds (7.1.0): pitch = pipe to pipe, margin = loop to wall (m); with a
  // manifold every loop gets its feed, which crosses a wall only at a pass
  fpHeating:{keys:{pitch:{t:'num',d:0.2},margin:{t:'num',d:0.25},flow:{t:'bool',d:true},manifold:{t:'list:num'},passes:{t:'list:fpPass'}}},
  // the same in the studio's form: the manifold and the passes are placed on the canvas
  fpHeatPage:{keys:{pitch:{t:'num',d:0.2},margin:{t:'num',d:0.25},flow:{t:'bool',d:true}},hide:['manifold','passes']},
  fpPass:{keys:{at:{t:'list:num'}}},
  // an AnyVac map on the plan; transform = its home frame → plan metres (another frame, set by the studio).
  // 7.8.0: a vacuum.* entity instead — a plain vacuum that cleans by Home Assistant area (no AnyVac)
  fpVacuum:{keys:{entity:{t:'entity'},transform:{t:'obj:fpTransform'},color:{t:'color',since:'6.51.0'},mop_color:{t:'color',since:'6.51.0'},mop_opacity:{t:'num',since:'6.51.0'}},scalar:'entity'},
  fpTransform:{keys:{rotation:{t:'num'},x:{t:'num'},y:{t:'num'},rooms:{t:'num'},rms:{t:'num'},frame:{t:'str',since:'7.4.0'}}},
  // the photo background (D11): an image in plan metres
  fpBackground:{keys:{image:{t:'url'},x:{t:'num'},y:{t:'num'},scale:{t:'num'},width_px:{t:'num'},height_px:{t:'num'},rotation:{t:'num'},opacity:{t:'num'},
    floors:{t:'bool'},fiducials:{t:'list:any'},frame:{t:'str'}}},
  fpLayers:{keys:{lights:{t:'bool',d:true},heating:{t:'bool',d:true},labels:{t:'bool',d:true},presence:{t:'bool',d:true},media:{t:'bool',d:true},
    attention:{t:'bool',d:true},vacuum:{t:'bool',d:true},items:{t:'bool',d:true},openings:{t:'bool',d:true,since:'6.49.0'},cleaning:{t:'bool',d:false,since:'6.50.0'},trail:{t:'bool',d:true,since:'6.50.0'}}},
  fpEntity:{keys:{entity:{t:'entity'}},scalar:'entity'},
  // a marker (icon chip) or a text label placed on the plan (v6.48.0)
  fpItem:{keys:{type:{t:'enum:marker|label',d:'marker'},at:{t:'list:num'},entity:{t:'entity'},attribute:{t:'str'},icon:{t:'str'},name:{t:'str'},
    show_state:{t:'bool'},prefix:{t:'str'},suffix:{t:'str'},decimals:{t:'num'},active_state:{t:'any'},color:{t:'color'},size:{t:'len'},text:{t:'str'},
    tap_action:{t:'action'},hold_action:{t:'action'}}},
  fpThemeBy:{keys:{portrait:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch'},landscape:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch'},dark:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch'},light:{t:'enum:night|clay|neon|blueprint|thermal|tiles|sketch'}}},
  fpWall:{keys:{height:{t:'num'}}},
  fpSource:{keys:{anyvac:{t:'entity'},frame:{t:'str'},imported:{t:'str'},origin_px:{t:'list:num'},mm_per_px:{t:'num'}}},
  fpTrace:{keys:{image:{t:'url'},x:{t:'num'},y:{t:'num'},scale:{t:'num'},width_px:{t:'num'},height_px:{t:'num'},opacity:{t:'num'}}},
  fpRoom:{keys:{room:{t:'str'},name:{t:'str'},polygon:{t:'list:any'},floor:{t:'enum:wood|vinyl|tile|carpet|concrete|none',d:'wood'},floor_color:{t:'color',since:'6.49.0'},label_at:{t:'list:num',since:'6.50.0'},anyvac_room:{t:'str'},area:{t:'str',since:'7.8.0'},
    lights:{t:'entity|list:fpLight'},climate:{t:'entity'},temperature:{t:'entity'},humidity:{t:'entity'},media:{t:'entity|list:fpEntity',since:'6.48.0'},
    loop:{t:'bool',d:true,since:'7.1.0'},tap_action:{t:'action'},hold_action:{t:'action'}}},
  fpLight:{keys:{entity:{t:'entity'}},scalar:'entity'},
  fpOpening:{keys:{type:{t:'enum:door|window',d:'door'},at:{t:'list:num'},width:{t:'num',d:0.8},
    entity:{t:'entity',since:'6.49.0'},cover:{t:'entity',since:'6.49.0'},blind_type:{t:'enum:roller|venetian|day_night',d:'roller',since:'6.49.0'},invert:{t:'bool',since:'6.49.0'},
    mirror:{t:'bool',since:'6.49.0'},outward:{t:'bool',since:'6.49.0'},tap_action:{t:'action',since:'6.49.0'},hold_action:{t:'action',since:'6.49.0'}}},
};

// ---- validator ----------------------------------------------------------------
// rocValidate(config) → [{path, level: 'error'|'warn'|'info', msg}]
//   error: a value of the wrong type / outside an enum on a key the schema knows
//   warn:  a key the schema does not know (typo, removed feature, or a schema gap)
//   info:  a legacy v3 key the card migrates on load
const LEN_RE=/^-?\d*\.?\d+(px|%|em|rem|vh|vw|vmin|vmax|fr|ch)?$|^(auto|calc\(.+\)|min\(.+\)|max\(.+\)|clamp\(.+\)|var\(.+\))$/;
function typeOk(t,v,path,out){
  const alts=t.startsWith('prof:')?[t]:splitAlts(t);
  for(const a of alts){if(single(a,v,path,null)){if(out)single(a,v,path,out);return true;}}
  // report with the most specific alternative that structurally matches
  const objAlt=alts.find(a=>(a.startsWith('obj:')&&isObj(v))||(a.startsWith('list:')&&Array.isArray(v))||(a.startsWith('prof:')&&isObj(v)));
  if(objAlt){single(objAlt,v,path,out);return true;}
  out.push({path,level:'error',msg:'expected '+t+', got '+JSON.stringify(v).slice(0,60)});
  return false;
}
function splitAlts(t){ // 'enum:a|b|obj:x' → ['enum:a|b','obj:x']
  const parts=t.split('|');const out=[];
  for(const p of parts){
    const prev=out.length?out[out.length-1]:'';
    // inside an enum every bare word is a value ('url', 'none'…), only `x:` starts a new type
    if(prev.includes('enum:')&&!/^(enum|obj|list|prof):/.test(p))out[out.length-1]+='|'+p;
    else out.push(p);
  }
  return out;
}
const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function single(a,v,path,out){
  if(a==='any'||a==='card'||a==='map')return a!=='map'||isObj(v);
  if(a==='str'||a==='url'||a==='entity'||a==='tmpl')return typeof v==='string';
  if(a==='color')return typeof v==='string';
  if(a==='num')return typeof v==='number'||(typeof v==='string'&&/^-?\d*\.?\d+$/.test(v.trim()));
  if(a==='bool')return typeof v==='boolean';
  if(a==='len')return typeof v==='number'||(typeof v==='string'&&(LEN_RE.test(v.trim())||/^[\d.]+(px|%)\s*$/.test(v.trim())));
  if(a.startsWith('enum:'))return a.slice(5).split('|').includes(typeof v==='string'?v:String(v));
  if(a==='action'){if(!isObj(v))return false;if(out)obj('action',v,path,out);return true;}
  if(a==='cond'){if(!isObj(v))return false;if(out)obj('cond',v,path,out);return true;}
  if(a.startsWith('obj:')){if(!isObj(v))return false;if(out)obj(a.slice(4),v,path,out);return true;}
  if(a.startsWith('list:')){
    if(!Array.isArray(v))return false;
    if(out){const it=a.slice(5);v.forEach((x,i)=>{
      const T=S[it];
      if(T&&T.scalar&&typeof x==='string')return;                 // short form: '- light.x'
      if(it==='str'&&typeof x==='number')return;                  // 8.24.0: an unquoted number in a list of words (a preset of 2700 K)
      if(T)return isObj(x)?obj(it,x,path+'['+i+']',out):out.push({path:path+'['+i+']',level:'error',msg:'expected an object ('+it+')'});
      typeOk(it,x,path+'['+i+']',out);
    });}
    return true;
  }
  if(a.startsWith('prof:')){
    const inner=a.slice(5);
    if(isObj(v)&&(('portrait'in v)||('landscape'in v))&&!inner.startsWith('obj:')){
      if(out)for(const k in v){if(k!=='portrait'&&k!=='landscape'){out.push({path:path+'.'+k,level:'warn',msg:'unknown profile key (portrait / landscape)'});continue}typeOk(inner,v[k],path+'.'+k,out);}
      return true;
    }
    return out?typeOk(inner,v,path,out):splitAlts(inner).some(x=>single(x,v,path,null));
  }
  return false;
}
function obj(type,v,path,out,self){
  const T=S[type];if(!T)return;
  if(T.open&&(T.open===true||(typeof T.open==='string'&&(v.action===T.open||v.type!==undefined&&T.open==='type'&&!v.card))))return; // open-ended (embedded card configs, fire-dom-event)
  for(const k of Object.keys(v)){
    let d=T.keys[k];
    if(!d&&type==='card')d=S.room.keys[k]&&S.room.keys[k].room?S.room.keys[k]:null;
    const p=path?path+'.'+k:k;
    if(!d){out.push({path:p,level:'warn',msg:'unknown key'});continue}
    if(d.legacy){out.push({path:p,level:'info',msg:'v3 key — migrated on load'});continue}
    if(d.t==='self'){if(isObj(v[k]))obj(type,v[k],p,out,true);continue}
    typeOk(d.t,v[k],p,out);
  }
  if(!self)for(const k in T.keys)if(T.keys[k].req&&v[k]===undefined)out.push({path:(path?path+'.':'')+k,level:'warn',msg:'missing required key'});
}
function rocValidate(cfg){const out=[];if(!isObj(cfg))return[{path:'',level:'error',msg:'config must be an object'}];obj('card',cfg,'',out);return out;}
// ---- lint (7.0.2) --------------------------------------------------------------
// rocLint(config) → [{path, level: 'warn', msg}] — what the types cannot see: references that
// point at nothing, and things that are configured but have no region in any layout profile (the
// card then never shows them). Kept apart from rocValidate: such a config is valid.
function rocLint(cfg){
  const out=[];if(!isObj(cfg))return out;
  const lo=function(v){return String(v==null?'':v).trim().toLowerCase();};
  const warn=function(path,msg){out.push({path:path,level:'warn',msg:msg});};
  const rooms=Array.isArray(cfg.rooms)?cfg.rooms:[];
  const roomKeys=new Set();
  rooms.forEach(function(r){if(!isObj(r))return;[r.id,r.name].concat(Array.isArray(r.area_match)?r.area_match:(r.area_match==null?[]:[r.area_match])).forEach(function(x){if(x!=null&&x!=='')roomKeys.add(lo(x));});});
  const roomIds=new Set(rooms.filter(isObj).map(function(r){return String(r.id);})); // the grid and the plan match by id alone
  const secIds=new Set((Array.isArray(cfg.sections)?cfg.sections:[]).filter(isObj).map(function(s){return String(s.id);}));
  const actIds=new Set((Array.isArray(cfg.actions)?cfg.actions:[]).filter(isObj).map(function(s){return String(s.id);}));
  if(cfg.idle_room!=null&&cfg.idle_room!==''&&rooms.length&&!roomKeys.has(lo(cfg.idle_room)))warn('idle_room','no room has this id or name');
  (function walk(o,path){
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']');});return;}
    if(!isObj(o))return;
    if(o.action==='switch-room'&&o.room!=null&&typeof o.room!=='object'&&rooms.length&&!roomKeys.has(lo(o.room)))warn(path+'.room','no room has this id or name');
    if(o.action==='shared'&&!actIds.has(String(o.id)))warn(path+'.id','no shared action has this id');
    if(o.action==='open-section'&&o.section!=null&&!secIds.has(String(o.section)))warn(path+'.section','no section has this id');
    if(o.action===undefined&&typeof o.section==='string'&&o.id!==undefined&&!secIds.has(o.section))warn(path+'.section','no section has this id');
    Object.keys(o).forEach(function(k){if(k!=='card'&&k!=='content')walk(o[k],path?path+'.'+k:k);}); // not into embedded cards
  })(cfg,'');
  rooms.forEach(function(r,i){
    if(!isObj(r))return;
    const ov=isObj(r.overview)?r.overview:null,fp=isObj(r.floorplan)?r.floorplan:null,p='rooms['+i+']';
    if(ov&&isObj(ov.grid)&&Array.isArray(ov.grid.rooms))ov.grid.rooms.forEach(function(x,k){if(!roomIds.has(String(x)))warn(p+'.overview.grid.rooms['+k+']','no room has this id — it is left out of the grid');});
    if(ov&&isObj(ov.status)&&Array.isArray(ov.status.rows))ov.status.rows.forEach(function(x,k){if(!isObj(x)||x.picture==null||x.picture==='')return;const pr=rooms.find(function(q){return isObj(q)&&String(q.id)===String(x.picture);});if(!pr||!pr.base_image||pr.overview)warn(p+'.overview.status.rows['+k+'].picture',pr?'this room has no base_image — there is no picture to show':'no room has this id');});
    if(ov&&isObj(ov.dock)&&Array.isArray(ov.dock.sections))ov.dock.sections.forEach(function(x,k){if(!secIds.has(String(x)))warn(p+'.overview.dock.sections['+k+']','no section has this id');});
    if(fp&&Array.isArray(fp.attention_sections))fp.attention_sections.forEach(function(x,k){if(!secIds.has(String(x)))warn(p+'.floorplan.attention_sections['+k+']','no section has this id');});
    if(fp&&Array.isArray(fp.rooms))fp.rooms.forEach(function(x,k){if(isObj(x)&&x.room!=null&&x.room!==''&&!roomIds.has(String(x.room)))warn(p+'.floorplan.rooms['+k+'].room','no room has this id — the plan room opens nothing');});
  });
  // 7.0.5: a blind with a float cover control — the tap reveals the controller, so the blind's own actions never run
  const floatCtl=function(ctl){
    if(ctl===true)return true;if(!isObj(ctl))return false;
    const pv=function(v){return isObj(v)?[v.portrait,v.landscape]:[v];};
    const pl=pv(ctl.placement),dp=pv(ctl.display);
    return pl.some(function(v,i){const d=dp.length>1?dp[i]:dp[0];
      if(v==='off'||v===false||d==='off'||d===false)return false;
      return v===undefined?d!=='dock':v!=='dock';});
  };
  [cfg].concat(rooms).forEach(function(h,hi){
    if(!isObj(h)||!Array.isArray(h.blinds))return;
    h.blinds.forEach(function(b,i){
      if(!isObj(b)||!b.entity||!floatCtl(b.control))return;
      const a=['tap_action','hold_action','double_tap_action'].filter(function(k){return b[k]!==undefined;});
      if(a.length)warn((hi?'rooms['+(hi-1)+'].':'')+'blinds['+i+'].'+a[0],'not used: the float cover control takes the tap on this blind (placement: dock lets the blind\'s own actions run)');
    });
  });
  // regions: a profile shows only what its `place` holds
  const L=isObj(cfg.layout)?cfg.layout:null;
  if(L){
    const holders=[cfg].concat(rooms.filter(isObj));
    const want=[];
    const pages=rooms.filter(function(r){return isObj(r)&&!r.nav_hidden;}).length;
    if(pages>1&&!(isObj(cfg.nav)&&cfg.nav.style==='none'))want.push(['nav','the room navigation']);
    if(holders.some(function(h){return isObj(h.light_controls)&&Array.isArray(h.light_controls.entities)&&h.light_controls.entities.length;}))want.push(['lights','light_controls']);
    ['cards_above','cards_below'].forEach(function(k){if(holders.some(function(h){return Array.isArray(h[k])&&h[k].length;}))want.push([k,k]);});
    const o=L.orientation;
    const profs=(o==='landscape'||o==='portrait')?[o]:['landscape','portrait'];
    // only when NO profile places it: one profile without the navigation is a design, none is a mistake
    want.forEach(function(w){
      const placed=profs.some(function(pf){const def=isObj(L[pf])?L[pf]:null;return!!(def&&isObj(def.place)&&isObj(def.place[w[0]]));});
      if(!placed)warn(profs.length===1?'layout.'+profs[0]+'.place':'layout',w[1]+' has no "'+w[0]+'" region in '+(profs.length===1?'the '+profs[0]+' profile':'any layout profile')+' — it is never shown');
    });
  }
  return out;
}
// every key name the schema knows, per type (for coverage tests and the docs generator)
function rocSchemaKeys(){const o={};for(const t in S)o[t]=Object.keys(S[t].keys);return o;}
const api={ROC_SCHEMA:S,rocValidate,rocLint,rocSchemaKeys};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else Object.assign(root,api);
})(typeof window!=='undefined'?window:globalThis);
return module.exports;
})({exports:{}});
// ---- Strings (V7_PLAN §5.8: EN first; CS is added before 7.0.0) ----------------------------
// Every user-visible studio string goes through t(). Language comes from hass.language; a
// language without a table (or a missing key) falls back to English.
const ROC_STUDIO_STR={en:{
  title:'Room Card Studio',
  room:'Room',global:'All rooms (defaults)',
  frame_fit:'Fit',frame_landscape:'Tablet',frame_portrait:'Tablet portrait',frame_phone:'Phone',
  frame_hint:'Preview size — the card picks its layout profile from this frame like it does from a screen',
  mode_arrange:'Arrange',mode_arrange_hint:'Edit mode: drag elements on the canvas, tap/hold actions do nothing',
  mode_live:'Live',mode_live_hint:'The card exactly as on the dashboard — taps run their real actions',
  undo:'Undo (Ctrl+Z)',redo:'Redo (Ctrl+Y)',yaml:'YAML',history:'History',close:'Close (Esc)',
  outline:'Outline',inspector:'Inspector',
  apply:'Apply & close',apply_hint:'Hand the config back to Home Assistant\'s card editor — then press Save there',
  save:'Save',save_hint:'Save this card to the dashboard (Ctrl+S)',
  copy_yaml:'Copy YAML',
  rooms:'Rooms',elements:'Elements',inherited:'shared',
  k_overlays:'Overlay images',k_zones:'Zones',k_badges:'Badges',k_icons:'Icons',k_labels:'Labels',k_gauges:'Gauges',
  k_glows:'Light glows',k_blinds:'Blinds',k_elements:'Embedded cards',k_groups:'Groups',k_vacuum_widgets:'Vacuum widgets',
  k_lights:'Light controls',
  valid_ok:'No problems',valid_err:'{e} errors',valid_warn:'{w} warnings',
  valid_title:'Check',cc_written:'How it is written',cc_n:'{n} tips',cc_wait:'Looking at the pictures and the touch targets…',cc_ok:'The content is fine too: every entity and picture is there.',
  cc_missing:'Entities that do not exist',cc_missing_h:'Renamed or removed in Home Assistant. What uses them shows nothing.',cc_silent:'Devices silent for more than a day',cc_silent_h:'Every entity of the device is unavailable. It is switched off, has a flat battery, or is gone.',cc_silent_x:'{d} days · entities used: {n}',
  cc_noimg:'Pictures that are not there',cc_noimg_h:'The server answers that the file does not exist.',cc_dup:'The same action written more than once',cc_dup_h:'A shared action is written once; a change then shows everywhere.',cc_dup_x:'{n}× · saves {s}',cc_share:'Share it',
  cc_zone:'Zones that do nothing',cc_zone_h:'They have no tap, hold or double tap action.',cc_small:'Small touch targets on a phone',cc_small_h:'Smaller than 32 px on one side. 44 px is comfortable for a finger.',cc_bigimg:'Heavy pictures',cc_bigimg_h:'Over 700 kB. WebP of the same size is usually several times smaller.',
  p_actions:'Shared actions',d_p_actions:'Actions and popups written once and used in many places. In any action choose Shared action.',g_shared_actions:'Shared actions',g_idle:'Return after a while',
  f_shared:'Shared action',sh_none:'There is no shared action yet. Make one from an existing popup with Share this action.',sh_edit:'Edit the shared action (used {n}×)',sh_copy:'Put a copy here',sh_share:'Share this action',sh_share_h:'Moves it to Shared actions and uses it from here and from every place where it is written the same',
valid_none:'The schema found nothing to report.',
  dirty:'Unsaved changes',clean:'No unsaved changes',saved_at:'Saved {t}',applied:'Applied',
  tgt_editor:'Returns to HA\'s card editor',tgt_dash:'Saves to dashboard “{d}” · {p}',tgt_yaml:'Read-only — copy the YAML ({r})',
  r_admin:'not an administrator',r_yaml:'YAML-mode dashboard',r_strategy:'generated dashboard',r_notfound:'card not found in the dashboard',r_nows:'no connection to Home Assistant',
  guard_title:'Unsaved changes',guard_body:'Close the studio and lose the changes made here?',
  discard:'Discard changes',keep:'Keep editing',
  conflict_title:'The card changed elsewhere',
  conflict_body:'Someone (another tab or device) changed this card on the dashboard after the studio opened it. Saving now would overwrite that change.',
  overwrite:'Overwrite anyway',cancel:'Cancel',
  save_failed:'Save failed: {m}',saving:'Saving…',
  yaml_title:'Card YAML',yaml_body:'The full card config as it is in the studio right now.',copied:'Copied',copy:'Copy',
  hist_title:'Restore a previous version',hist_body:'The last 10 versions saved or applied from the studio in this browser (a convenience, not a backup).',
  hist_empty:'Nothing saved from the studio in this browser yet.',restore:'Restore',
  canvas_err:'The card cannot render this config: {m}',
  ver_mismatch:'Studio v{s} with card v{c} — reload the page (browser cache)',
  // Phase 3 (v6.42.0)
  add:'Add',add_hint:'Add an element — then click or drag on the image to place it',add_title:'Add an element',
  add_body:'Pick a type. Elements that sit on the image are placed with a click (or a drag for a box); the others are added to the inspector.',
  add_body_room:'Pick a type. It is added to the room shown — for an element every room shares, open All rooms first. Elements on the image are placed with a click (or a drag for a box).',
  t_zone:'Zone',t_icon:'Icon',t_label:'Label',t_gauge:'Gauge',t_glow:'Light glow',t_blind:'Blind',t_weather_window:'Weather window',d_weather_window:'The sky outside, drawn in the window of the photo.',
  wx_h:'Sun, clouds, rain, snow and storms come from this entity. Left empty: the first one Home Assistant has.',wx_day:'Light in the room by the daylight…',
  day_t:'The photo follows the daylight',day_h:'Blends a night and a day look by the sun, the clouds and the blind. A lamp with a filter of its own still wins.',
  day_wx:'Weather entity',day_cover:'Blind of the window',day_cover_h:'A lowered blind keeps the light out. Optional.',day_night:'Night',day_day:'Day',day_show:'Show',
  day_bm:'Filters by brightness are set too, and they win over this one.',fl_brightness:'Brightness',fl_saturate:'Colour',fl_sepia:'Warmth',
  wi:'What if',wi_hint:'See the card at night, in the rain or with the blinds down. Only here: nothing is switched or saved.',wi_real:'As it is',wi_reset:'Back to reality',
  wi_sun:'Sun',wi_sun_night:'night',wi_sun_dusk:'dusk',wi_sun_day:'day',wi_weather:'Weather',wi_blind:'Blinds',wi_blind_open:'open',wi_blind_half:'half',wi_blind_closed:'closed',
  wi_light:'Lights',wi_light_off:'off',wi_light_on:'on',t_element:'Embedded card',
  t_vacuum_widget:'Vacuum widget',t_badge:'Badge',t_overlay:'Overlay image',t_group:'Group',
  zoom_in:'Zoom',zoom_out:'Whole picture',zoom_hint:'Zoom in to place it exactly (Esc: back)', // 8.22.0
  // 8.24.0
  t_water_heater:'Water heater',d_water_heater:'Look inside the boiler on the photo: how much hot water is left, for how many showers, and what heats it.',wi_heat:'Devices on the photo',wi_heat_on:'at work',wh_try:'Show it at work',
  wh_entity:'Water heater',wh_entity_h:'A water heater, or a sensor of its temperature.',wh_low:'Without hot water (°)',wh_full:'Full of hot water (°)',wh_heating:'Heats when',wh_heating_h:'A sensor that is on while it heats. Empty: the water heater says it itself.',
  wh_heat_pump:'Heated by',wh_kind_rod:'A heating rod',wh_kind_pump:'A heat pump (and a rod)',wh_power:'Its power',wh_power_h:'Tells the rod from the heat pump.',wh_element_above:'The rod heats above (W)',
  wh_showers:'Number of showers',wh_showers_h:'Shown as drops.',wh_showers_max:'Drops in all',wh_ready:'Hot at',wh_ready_h:'A sensor with the time.',wh_hygiene:'Cleaning against legionella',wh_errors:'Faults',
  wh_drawing:'Somebody takes hot water when',wh_drawing_h:'For example the humidity in the bathroom over 60 %.',wh_dial:'Thermometer on the photo',wh_dial_h:'Drawn over the one in the photo, with the right needle.',wh_fan:'Fan of the heat pump',wh_fan_h:'Turns while the heat pump works.',wh_none:'None',wh_shown:'Shown',wh_sp_x:'from the left',wh_sp_y:'from the top',wh_sp_r:'size',
  see_fit:'Fit it on the photo',see_fit_h:'Move it, resize it and turn it with the mouse or a finger',under:'Under it: {n}',under_hint:'The same as another click on the same place',
  wh_bow:'Arch of the top',wh_bow_h:'As the round top of the boiler looks on the photo.',wh_round:'Roundness of the corners',wh_round_h:'0 for square corners.',
  who_n:'Number',who_name:'Name',
  t_washer:'Washing machine',d_washer:'The laundry tumbles behind the glass of the door: in foam, in clear water, in the spin. The edge shows how far it is.',
  t_glass_door:'Glass door, glass blocks',d_glass_door:'Lights up when there is light in the room behind it. A tap goes to that room.',
  t_network:'Network cabinet',d_network:'The lights of the switches flicker with the real traffic, and turn red without the internet.',
  t_power_display:'Power of the home',d_power_display:'How much the home takes, in light on the door of the switchboard.',
  t_door_lock:'Door lock',d_door_lock:'The keypad lights up when somebody unlocks the door or rings.',
  se_state:'Its state',se_phase:'What it is doing',se_phase_h:'Washing, rinsing, spinning… Without it the laundry just washes.',se_remaining:'Time left',se_progress:'How far it is',se_planned:'Planned start',se_power:'Power',se_washer_power:'Turned on',se_washer_power_h:'Its switch or a socket, if it has one.',se_dryer:'It is',se_washes:'A washing machine',se_dries:'A dryer',se_done:'The laundry waits in it when',se_done_h:'For a machine that turns itself off: it goes on showing it is done.',
  se_room:'Leads to',se_room_none:'— choose a room —',se_room_h:'The door shines when this room is lit, and a tap opens the room.',se_lights:'Lights behind it',se_lights_h:'Empty: all lights of that room.',se_columns:'Columns',se_columns_p:'A number, or the widths: 54, 46',se_rows:'Rows',se_rows_p:'A number, or the heights: 36, 32, 32',se_bar:'Bar between the panes (% of the width)',se_tap:'A tap',se_tap_go:'Goes to the room',se_tap_no:'Does nothing',
  se_online:'The internet works',se_online_h:'A sensor that is off when it does not.',se_traffic:'Traffic',se_traffic_h:'Sensors of the download and upload.',se_traffic_max:'Full speed (Mbit/s)',se_problem:'A problem when',se_problem_h:'One of the lights turns orange.',
  se_high:'The expensive tariff when',se_high_h:'Then the number is red, otherwise green.',se_overload:'Overload when',se_unlocked:'Somebody unlocked',se_unlocked_h:'What the lock reports: events, or the lock itself.',se_doorbell:'The doorbell',se_lock:'The state of the lock',se_lock_h:'Only if the lock really reports it: green when locked, orange when not.',se_hold:'Stays lit (s)',
  t_oven:'Oven',d_oven:'Look inside: the heating glows, the loaf rises and browns, and the display says how hot it is.',
  t_dishwasher:'Dishwasher',d_dishwasher:'Look inside while it washes, rinses and dries. On the floor in front of it stands when it ends.',
  t_cooking:'Cooking',d_cooking:'The light of the cooker hood and steam from the pot while somebody cooks.',
  t_charger:'Charger',d_charger:'A ring of light and the power while something charges, amber while it waits turned off.',t_dehumidifier:'Dehumidifier',d_dehumidifier:'The humidity on its front, air above it while it dries, red with a full tank.',
  se_switch:'Its plug',se_above:'Charges above (W)',se_above_h:'Chargers take a little also with nothing on them.',se_waiting:'While the plug is off',se_wait_yes:'An amber ring',se_wait_no:'Nothing',se_tilt:'How flat the ring is (%)',se_tilt_h:'Its height to its width: 100 is seen from above, 10 from the side.',se_entity:'Dehumidifier',se_humidity:'Humidity',se_humidity_h:'A sensor in the room; empty = its own.',se_tank:'Full tank',se_defrost:'Defrosting',se_fault:'Fault',se_idle:'While it is off',se_idle_yes:'Shows the humidity dimly',se_idle_no:'Nothing',
  t_mirror:'Mirror',d_mirror:'The window of the room in a mirror on the photo: the same sky, the same blinds.',t_rings:'Rings',d_rings:'How busy a computer is, as rings of light on a cabinet or a wall.',t_chair:'Massage chair',d_chair:'A ring while its plug is on, waves along the back while it works.',t_caption:'Caption',d_caption:'A word on a table or a wall for a while when it changes: the sound mode, a scene.',
  t_fog:'Fogged mirror',d_fog:'The mirror fogs up with the humidity, which is written in it with a finger.',t_shower:'Shower',d_shower:'Water, steam and how long it has been running. The humidity alone tells.',t_toothbrush:'Toothbrush',d_toothbrush:'Two minutes counted down from when a toothbrush leaves its charger.',
  se_mirror_about:'It shows the weather window and the blinds of this room by itself. Set the corners of the glass and where the window is in it; that may reach beyond the glass.',se_window_set:'Where the window is in it',se_window_hint:'Drag the four corners of the window as the mirror shows it; they may lie outside the glass.',se_window_reset:'Back to the default place',
  se_rings:'Rings',se_rings_h:'Up to four sensors in %, or with their own maximum.',se_r_name:'Name',se_r_color:'Color',se_r_max:'Maximum',se_r_pressure:'Pressure',se_names:'Names',se_names_yes:'Under the rings',se_names_no:'No names',se_layout:'One after another',se_lay_auto:'By the shape',se_lay_col:'Top to bottom',se_lay_row:'Side by side',se_color:'Color',
  se_chair_above:'Massages above (W)',se_caption_entity:'What it says',se_caption_attribute:'From an attribute',se_caption_names:'Shorter names',se_caption_names_h:'A long text shrinks to fit, or takes two lines. Or say it your way.',se_caption_hold:'Shown for (s)',se_caption_hold_h:'After each change; 0 = always.',se_map_from:'What the sensor says',se_map_to:'What to show',se_map_add:'Add a name',
  se_fog_humidity:'Humidity in the room',se_fog_humidity_h:'A sensor that answers within a minute.',se_from:'Begins at (%)',se_to:'All of it at (%)',se_fog_light:'Light of the mirror',se_fog_light_h:'Lit from inside, the fog is white.',se_number:'Humidity in the fog',se_number_yes:'Written with a finger',se_number_no:'Only fog',
  se_shower_humidity:'Humidity in the room',se_shower_humidity_h:'A shower is where it climbs fast; the end is where it starts to fall.',se_shower_when:'Or it runs while',se_shower_when_h:'With a sensor of its own, such as a flow meter, the humidity is used only for the steam.',se_rise:'Begins with a rise of (%)',se_fall:'Ends with a fall of (%)',
  se_brushes:'Toothbrushes',se_brushes_h:'The state sensor of each: the countdown runs from when it leaves the charger.',se_seconds:'How long (s)',se_sectors:'Parts of the ring',
  tv_off:'Turns itself off by',tv_off_h:'While this timer runs, the picture grows dark and a thin line shows what is left.',tv_after:'and then waits (s)',tv_off_try:'Show how it goes dark',wi_off:'TV',wi_off_on:'about to turn off',
  t_robot_dock:'Parked robot vacuum',d_robot_dock:'Its light says how it is. While it works, its place is empty.',
  se_temperature:'Temperature inside',se_target:'Set temperature',se_light:'Its light',se_cooking_light:'Light of the hood',se_light_yes:'Shown',se_light_no:'Not shown',se_food:'The loaf',se_food_yes:'Shown',se_food_no:'Without it',se_door:'Its door',se_door_h:'Ajar while it dries: steam comes out.',
  se_image:'Picture of the inside',se_image_h:'May move. Empty: it is drawn.',se_image_dry:'Picture while it dries',se_crop:'Part of the picture (%)',se_crop_h:'Left, top, width, height.',se_window:'Window in the door (%)',se_window_h:'Left, top, width, height.',
  se_floor_set:'Set the time on the floor',se_floor_hint:'Drag the four corners to where the time should lie on the floor.',se_nofloor:'Without the time',
  se_when:'Somebody cooks when',se_when_h:'For example the power of the hob over 200 W.',se_cooking_hold:'Goes on for (s)',se_vacuum:'Vacuum',se_battery:'Battery',se_status:'What it does in its dock',se_error:'Fault',se_gap:'While it is away',se_gap_yes:'Its place is empty',se_gap_no:'Only the light goes out',
  se_dishwasher_done:'The dishes wait in it when',se_dishwasher_done_h:'For a machine that turns itself off: it goes on showing it is done.',
  se_style:'It is',se_st_door:'A door or a window',se_st_blocks:'A wall of glass blocks',se_door_lock_battery:'Battery of the lock',se_door_lock_battery_h:'The keypad turns red when it runs low.',se_alarm:'The lock raises an alarm',se_alarm_h:'Red for ten minutes.',se_door_lock_problem:'A problem when',
  t_boiler:'Heating boiler',d_boiler:'Look inside the boiler of the heating on the photo: how much it takes, which rooms the heat goes to, and what it waits for.',bo_hint:'Inside: move it. An edge: resize it. A corner: turn it the way the device stands.',
  bo_display:'Set its display on the photo',bo_disp_hint:'Drag the four corners onto the display of the boiler. A sign shows there what it does.',bo_nodisp:'Without a display',
  bo_power:'Its power',bo_power_h:'A sensor in W or kW.',bo_max:'Full power (kW)',bo_steps:'Rods (steps of power)',bo_heating:'Heats when',bo_heating_h:'Only for a boiler without a power meter.',bo_rooms:'Rooms',bo_rooms_h:'A thermostat or a valve, and below it its sign.',
  bo_blocked:'Blocked when',bo_blocked_h:'For example in the expensive tariff.',bo_blocked_until:'Blocked until',bo_blocked_until_h:'A sensor with the time.',bo_temperature:'Temperature of the water',bo_errors:'Fault',bo_heat_above:'Heats above (W)',bo_pump_above:'The pump runs above (W)',bo_pump:'Pump',bo_pump_h:'Empty: told from the power.',
  t_room_light:'Lit surface',d_room_light:'The shade or panel of a lamp on the photo: it shines in the lamp’s colour while the light is on.',rl_hint:'Drag the four corners onto the corners of the lamp’s surface. Inside, the whole surface moves.',
  rl_entity:'Light',rl_entity_h:'A light or a group; the surface has its colour and brightness.',rl_shape:'Shape',rl_corners:'With corners',rl_round:'Round',rl_radius:'Rounded corners',rl_glow:'Glow around it',rl_glow_h:'A faint one is enough; 0 turns it off.',wi_lit:'Surface',wi_lit_on:'lit surface',g_lc_room:'The whole room',g_lc_ctl:'Gestures, colours and moods',
  // 8.21.0
  t_tv_screen:'TV',d_tv_screen:'What the TV plays, on the TV of the photo, in its perspective.',tv_corners:'Set the corners on the photo',tv_hint:'Drag the four corners onto the corners of the TV’s screen. Inside, the whole picture moves.',tv_all:'Straight again',
  tv_player:'Picture of what plays',tv_player_h:'A media player or an image entity. With several, the one that plays is shown.',player_more:'Another source…',tv_when:'The TV is on when',tv_when_h:'Without a picture a drawn film runs on it. Empty: the player says whether it is on.',
  tv_image:'Picture instead of the drawn film',tv_light:'Light around the TV',tv_light_h:'How strongly it lights the wall; 0 turns the light off',
  // 8.20.0
  co_mode:'Which of them must hold',co_all:'All of these hold',co_any:'At least one of these holds',co_op:'Test',co_is:'is',co_not:'is not',co_between:'between',co_above:'more than',co_below:'less than',
  co_val:'State; more of them with commas',co_num:'Number',co_attr:'Attribute',co_attr_add:'Test an attribute instead of the state',co_add:'Add a condition',co_yes:'Holds now',co_no:'Does not hold now',
  co_mixed:'This condition mixes “and” with “or”, so it is edited as YAML.',co_then:'Then',
  cv_when:'When',cv_or_when:'Otherwise, when',cv_else:'Otherwise',cv_value:'Value',cv_add:'Add another case',act_when:'Depending on a condition',
  film_try:'Show it on the canvas',clip_draw:'Draw it on the photo',clip_hint:'Drag the corners. The point in the middle of an edge adds a corner, Delete or a double click removes one.',clip_all:'Whole area',clip_done:'Done',
  wi_film:'Film',wi_film_on:'the film runs',
  place_hint:'{t}: click on the image, or drag a box — Esc cancels',
  dup:'Duplicate',dup_hint:'Duplicate (Ctrl+D)',copy_hint:'Copy (Ctrl+C) — paste into any room or card',
  del:'Delete',del_hint:'Delete (Del)',paste:'Paste',paste_hint:'Paste (Ctrl+V) into the room shown',
  search_ph:'Search elements…',no_match:'Nothing matches.',no_elements:'No elements yet — Add places the first one.',
  // Phase 3b (v6.43.0)
  n_selected:'{n} selected',
  al_left:'Align left edges',al_center:'Align centres (horizontally)',al_right:'Align right edges',
  al_top:'Align top edges',al_middle:'Align middles (vertically)',al_bottom:'Align bottom edges',
  dist_h:'Distribute horizontally (equal gaps)',dist_v:'Distribute vertically (equal gaps)',
  al_skipped:'{n} not moved (position not in %)',
  copy_suffix:'(copy)',room_dup:'Duplicate this room',fw_portrait:'Portrait (phone)',fw_landscape:'Landscape (tablet, PC)',bm_this:'This device ({id}) follows',bm_sum:'Exception for one device (browser_mod)',bm_hint:'Only for a device that should differ from the user signed in on it, or several devices on one account — it wins over the user. The browser_mod ID changes when the app\'s or browser\'s data is cleared; then it has to be set again.',pu_title:'Whose position is whose',pu_you:'you',pu_gone:'No user of this name in Home Assistant (renamed or removed?)',pu_hint:'Every device a user is signed in on follows their sensor — a laptop then shows the room their phone is in. Give a wall tablet an account of its own. Empty: no position of their own.',room_add_btn:'Room',room_add:'Add an empty room',room_add_single:'Add a room — this card becomes a card with rooms; what it shows now is the first room',ov_add_btn:'Overview page',ov_add:'Add an overview page: every room as a tile, tap opens the room',room_up:'Move this room up',room_down:'Move this room down',room_n:'Room {n}',ov_name:'Overview',room_copy:'Copy this room (paste into any card)',
  room_del:'Delete room',room_del_title:'Delete the room “{r}”?',room_del_body:'The room and everything in it is removed from the card. Undo brings it back.',
  room_paste:'Paste room “{r}”',
  layer_hide:'Hide on the canvas (studio only)',layer_show:'Show on the canvas',layer_lock:'Lock — cannot be selected or dragged',layer_unlock:'Unlock',
  // Phase 4a (v6.44.0) — the Properties form
  
  props_multi:'{n} selected — the form edits “{id}”',
  
  
  ent_missing:'Not found in Home Assistant',dflt:'default',not_set:'not set',choose:'choose',
  f_entity:'Entity',f_room:'Room (its light controls)',f_view:'Opens',hv_controller:'the controller (A)',hv_simple:'the quick mode (B)',hv_check:'the settings check (admins)',hv_log:'the event log (admins)',f_path:'Path',f_service:'Action',f_target:'Target entity',f_data:'Data (YAML)',f_section:'Section',f_group:'Group',
  one_value:'One value for both profiles',as_simple:'Use a single value',per_profile:'Different per profile (portrait / landscape)',as_conditions:'Depends on a state…',
  g_position:'Position & size',g_actions:'Actions',g_visibility:'Visibility',g_advanced:'Advanced (YAML)',g_room_more:'More (YAML)',
  adv_hint:'Profile overrides (portrait / landscape) and keys the form does not list — kept exactly as they are',
  adv_room_hint:'Room keys the schema does not know — kept exactly as they are',
  
  mark_err:'Has errors',mark_warn:'Has warnings',
  // Phase 4b (v6.45.0) — card-level forms, sub-forms and lists
  card_h:'Card',card_settings:'Card settings',g_heating:'Heating controller',t_section:'Section',
  sec_add:'Add a section',sec_add_body:'A section is a panel that opens over the card (appliances, media, heating…). Start blank or from a recipe — the same ones as the editor\'s.',
  sec_blank:'Blank',sec_needs:'Needs its card to be installed',sec_del:'Delete this section (Undo brings it back)',
  sec_members:'In this section: {n}',sec_members_none:'Nothing yet — set an element\'s Section field (Links) to this id.',
  move_up:'Move up',move_down:'Move down',remove:'Remove',add_item:'Add',add_value:'Add…',
  n_options:'Options ({n})',as_yaml:'Edit as YAML',nc_edit:'Visual editor',nc_edit_hint:'Open in the card\'s own editor, as on a dashboard',nc_cards:'Cards here — click to open in their own editor',nc_no:'no visual editor',nc_no_hint:'This card has no visual editor of its own — opens as YAML',nc_add:'Add a card…',nc_choose:'Choose a card…',nc_title:'Card editor',nc_new:'new card',nc_preview:'Preview',nc_apply:'Apply',nc_cancel:'Cancel',nc_yaml:'YAML',nc_visual:'Visual editor',nc_loading:'Loading the card\'s editor…',nc_then:'if true',nc_else:'otherwise',nc_none:'{type} has no visual editor — its YAML:',nc_missing:'{type} is not loaded in Home Assistant — is its resource installed?',nc_bad:'The card\'s editor cannot show this configuration ({e}) — its YAML:',nc_nopicker:'Home Assistant\'s card picker is not available — write the card here:',nc_yaml_err:'YAML: {e}',nc_yaml_type:'A card needs its type: (e.g. type: tile)',nc_changed:'Unapplied changes — Apply writes them into the card, Cancel drops them.',nc_new_ready:'Apply adds the card.',nc_same:'No changes yet.',f_title:'Title',f_size:'Size',f_content:'Content (a card)',as_form:'Edit as a form',more_options:'More options…',other_keys:'Other keys (kept as they are)',
  shared_ph:'shared: {v}',auto_ph:'found: {v}',auto_none:'none found — set one',inh_shared:'Uses the shared setting from All rooms.',inh_edit:'Edit it in All rooms',inh_copy:'Give this room its own copy',
  g_defaults:'Room defaults',g_lights:'Light controls',g_cards:'Cards above / below',
  g_room_nav:'Navigation',g_overview:'Overview page',g_card:'Card',g_layout:'Layout',g_ha:'Dashboard & advanced',g_panel:'Panel',g_content:'Content',g_behaviour:'Behaviour',
  g_nav_chips:'Chips',g_nav_status:'State of the home',g_nav_cards:'Cards in the nav',g_nav_mini:'Mini previews',
  // Phase 4c (v6.46.0) — the new-card wizard
  stub_img:'the placeholder sketch',
  wiz_btn:'Wizard',wiz_hint:'Build the card from Home Assistant\'s areas — or add rooms for the areas it does not have yet',
  wiz_title:'New card',wiz_title_add:'Add rooms from Home Assistant',
  wiz_s_rooms:'Rooms',wiz_s_images:'Pictures',wiz_s_contents:'Contents',wiz_s_nav:'Navigation',wiz_s_review:'Review',
  wiz_back:'Back',wiz_next:'Next',wiz_create:'Create the card',wiz_add:'Add to the card',
  wiz_mode_rooms:'Several rooms',wiz_mode_single:'One room',
  wiz_rooms_body:'One room per Home Assistant area. Pick the ones this card shows — names, icons and pictures come from the areas.',
  wiz_rooms_add_body:'Areas the card does not have yet. Pick the ones to add as rooms.',
  wiz_no_areas:'Home Assistant has no areas yet — name the rooms here (or create areas in Settings → Areas, then come back).',
  wiz_single_body:'A card for one room. Pick the area it shows (its picture and devices are used).',
  wiz_all:'All',wiz_none:'None',wiz_has:'already in the card',wiz_n_dev:'{n} devices',wiz_room_n:'Room {n}',wiz_add_room:'Room without an area',
  wiz_images_body:'A photo or a floor-plan render for each room — a URL (/local/… for files in config/www), an upload, or a live camera. The area\'s own picture is already filled in.',
  wiz_images_note:'A room without a picture shows a placeholder sketch until you set one (Properties → the room).',
  pic_done:'{a} → {b} ({w} × {h})',pic_alpha:'Home Assistant takes no WebP, so a picture with transparent places went in as a PNG. A WebP in /local would be smaller.',
  pic_kind:'Home Assistant takes JPEG, PNG and GIF',pic_moving:'The picture moves. A smaller copy would stand still, so it is left as it is. Home Assistant takes JPEG, PNG and GIF; put a moving WebP into config/www.',
  pic_go:'Make it smaller',pic_store:'Picture uploaded to Home Assistant',pic_title:'A smaller {n}',pic_working:'Making it smaller…',pic_was:'Now {a}, {w} × {h} points.',pic_dim:'The smaller one has {w} × {h}, enough for a wall tablet.',
  pic_webp:'WebP for your own folder',pic_webp_h:'Download it and put it next to the original as {n}. The card then uses it everywhere the original was.',pic_dl:'Download',pic_there:'It is there, use it',pic_not:'Not found: {u}',
  pic_ha:'Upload to Home Assistant',pic_ha_h:'Goes to the picture store as {n}, and the card starts using it everywhere the original was. The original file stays.',pic_ha_go:'Upload and use',pic_no:'A smaller copy would save nothing worth having.',pic_err:'It could not be made smaller: {m}',
  wiz_upload:'Upload',wiz_upload_hint:'Upload a picture to Home Assistant (the same store as area pictures)',wiz_uploading:'Uploading…',wiz_upload_err:'Upload failed: {m}',wiz_camera_ph:'or a camera: camera.living_room',
  wiz_c_rooms:'In each room',wiz_lights:'Its lights as light controls (slider pills under the picture)',wiz_icons:'Its devices as icons, to arrange on the picture',wiz_found:'{n} found',
  wiz_c_sections:'Sections',wiz_sections_body:'Panels that open over the card. A recipe that fills itself from a kind of device is offered when Home Assistant has such devices.',
  wiz_recipe_none:'No such devices in Home Assistant',
  wiz_nav_body:'How the rooms are switched.',wiz_nav_style:'Room strip',wiz_nav_pos:'Position',
  wiz_overview:'An overview page first',wiz_overview_sub:'every room as a tile, tap to zoom in',
  wiz_presence:'Follow presence (optional)',wiz_presence_note:'A sensor whose state is the room you are in (its name or id) — the card switches to that room.',
  wiz_sum_rooms:'{n} rooms: {names}',wiz_sum_single:'One room',wiz_sum_lights:'Light controls in {n} rooms',wiz_sum_icons:'{n} icons to arrange',wiz_sum_sections:'Sections: {s}',
  wiz_sum_stub:'Rooms without a picture use the placeholder sketch for now',
  wiz_review_note:'Creating replaces the placeholder card. Undo brings it back; nothing is saved until you press Save / Apply.',
  wiz_review_note_add:'The rooms are added to this card; everything it has stays. Undo takes them out again.',
  // v6.47.0 — the floor plan page
  ok:'OK',fp_add:'Add a floor plan page',fp_add_btn:'Floor plan',fp_page_name:'Floor plan',
  fp_add_norooms:'A floor plan page is one of the card\'s rooms. This card has a single room — add rooms first (the wizard creates them from your Home Assistant areas).',
  fp_tools:'Floor plan tools',fp_tool_select:'Select and move (rooms, corners, doors, windows, markers)',fp_tool_rect:'Draw a rectangular room',fp_tool_poly:'Draw a room corner by corner',fp_tool_marker:'Place a marker or a label (any entity)',fp_tool_window:'Place a window',fp_tool_door:'Place a door on a wall',
  fp_import:'Import the rooms from an AnyVac vacuum map',fp_import_l:'AnyVac',fp_trace:'Trace over a floor plan image',fp_trace_l:'Image',
  fp_doors:'Propose doors where rooms touch',fp_doors_l:'Doors',fp_delete:'Delete the selection (Del)',fp_delete_l:'',
  fp_hint_select:'Click a room to select it, drag it to move. Drag a corner; a dot in the middle of a wall adds one. Alt = no snapping.',
  fp_hint_rect:'Drag a rectangle on the plan.',fp_hint_poly:'Click the corners; click the first one (or double-click) to close the room. Esc cancels.',
  fp_hint_door:'Click a wall to place a door.',fp_hint_marker:'Click where the marker goes, then pick its entity in Properties.',fp_hint_window:'Click a wall to place a window.',
  fp_window_n:'Window {n}',
  fp_rot:'Turn the plan (for the layout profile shown: landscape or portrait)',fp_rot_l:'',fp_rot_angle:'Angle',fp_rot_m90:'Turn 90° left',fp_rot_p90:'Turn 90° right',fp_rot_auto:'Auto',fp_rot_auto_t:'Auto: a quarter turn when it makes the plan clearly bigger',fp_rot_for_l:'Landscape',fp_rot_for_p:'Portrait',fp_rot_p:'Turned for portrait',fp_rot_l2:'Turned for landscape',fp_flip:'Mirror the plan (none → horizontal → vertical → both)',fp_flip_l:'',
  fp_flip_none:'Mirror: none',fp_flip_horizontal:'Mirror: horizontal',fp_flip_vertical:'Mirror: vertical',fp_flip_both:'Mirror: both',
  fp_vacs:'Vacuums on this plan',fp_vacs_l:'Vacuums',fp_vacs_auto:'Automatic',fp_vac_color:'Colour of the vacuum (robot, dry line, badge)',fp_vac_mop:'Colour of its mop trail',
  fp_vacs_body:'Which AnyVac vacuums this plan shows (the robot, its trail, the badge). A vacuum mapped in another home frame is aligned to this plan by the rooms both maps share (same names in the Roborock app); the fit can be tuned in YAML (floorplan.vacuums[].transform). Automatic = every vacuum in the frame the plan was imported from.',
  fp_vac_same:'the plan\'s own frame',fp_vacs_plain:'Without AnyVac (7.8.0): a vacuum entity cleans a room by its Home Assistant area (vacuum.clean_area). Give the plan rooms an area and map the vacuum\'s segments to areas in Home Assistant.',fp_vac_area:'cleans by area',fp_vac_noarea:'cannot clean by area — start, pause and dock only',fp_vac_fit:'aligned by {n} rooms, ± {e} m',fp_vac_few:'cannot be aligned — fewer than 2 of its rooms are on the plan',fp_vac_nosrc:'cannot be aligned — the plan was not imported from AnyVac',
  fp_bg:'Photo background',fp_bg_l:'Background',fp_bg_body:'An image under the plan (e.g. your render of the home). AnyVac snapshot: a picture of the vacuum map exactly in place — edit it outside (keep the canvas, or keep the PNG transparency for the markers) and use the edited file here. Fit by markers places an edited, cropped or resized snapshot by AnyVac\'s invisible markers.',
  fp_bg_snap:'AnyVac snapshot',fp_bg_fit:'Fit by markers',fp_bg_floors:'Draw the floors over it',fp_bg_working:'Working…',fp_bg_snapped:'Snapshot placed. Edit the file, then use it here.',
  fp_bg_fitted:'Placed by {n} markers.',fp_bg_bad:'AnyVac gave nothing to place the image by.',fp_bg_err:'Could not do that: {m}',t_fpwindow:'Window',fp_openings_h:'Doors and windows',
  fp_items_h:'Markers and labels',fp_marker:'Marker',fp_label:'Label',fp_marker_n:'Marker {n}',fp_label_n:'Label {n}',g_fp_shows:'Shows',fp_hint_calib:'Click two points on the image whose real distance you know.',
  fp_hint_empty:'The plan is empty — import it from AnyVac, trace an image or draw the rooms.',
  fp_door_nowall:'No wall there — click closer to a room\'s edge.',
  // 7.1.0 — floor heating: the manifold and the passes through walls
  fp_tool_manifold:'Place the heating manifold (the feeds start there); click it again to remove it',fp_tool_pass:'Passes through walls for the heating feeds: click a wall to add one, click one to remove it',
  fp_hint_manifold:'Click inside the room where the heating manifold is.',fp_hint_pass:'Click a wall where the heating pipes pass under it; click a pass to remove it. Esc when done.',
  fp_manifold_out:'The manifold goes inside a room.',fp_heat_missing:'No feed reaches: {rooms} — add a pass in a wall on the way.',
  fp_page:'Floor plan page',fp_rooms:'Rooms on the plan',fp_doors_h:'Doors',fp_door_n:'Door {n}',fp_room_n:'Room {n}',
  fp_planonly:'plan only (no room)',fp_badlink:'⚠ {r} is not a room of this card',fp_ol_empty:'No rooms yet.',
  fp_imp_none:'No AnyVac map sensor found. AnyVac (a Home Assistant integration for Roborock vacuums) publishes the map as sensor.<vacuum>_anyvac_map — install it, or draw the plan / trace an image instead.',
  fp_imp_sensor:'Map',fp_imp_links:'Which card room is each room of the map?',fp_imp_skip:'leave out',
  fp_imp_clean:'Clean up the outlines (furniture, steps)',fp_imp_doors:'Propose doors (where the robot drove between rooms)',fp_imp_entities:'Fill in lights, heating and sensors from the rooms',
  fp_imp_reimport:'Rooms already on the plan keep their settings; only their outlines are replaced. Rooms you drew yourself stay.',
  fp_imp_info:'{n} rooms · registration: {s} · {f}',fp_imp_unaligned:'This map is not aligned to the home frame — pick a reference or aligned vacuum.',fp_imp_go:'Import',
  fp_doors_replace:'The plan has {n} doors. Replace them with {m} proposed doors? Windows stay.',fp_doors_go:'Replace',
  fp_trace_body:'An image to draw over in the studio (a floor plan picture or a scan). It is never shown on the dashboard.',
  fp_trace_go:'Use this image',fp_trace_err:'The image could not be loaded.',
  fp_trace_calib:'Now click two points on the image whose distance you know.',fp_trace_calib_btn:'Set the scale',fp_trace_remove:'Remove the image',
  fp_trace_calib_t:'Scale of the image',fp_trace_calib_q:'The two points are {d} m apart on the plan now. How far apart are they really (m)?',
  g_floorplan:'Floor plan',g_fp_states:'Shows',g_fp_geom:'Geometry',g_fp_actions:'Actions',g_fp_clean:'Cleaning',t_fproom:'Room on the plan',t_fpdoor:'Door',
  // 7.7.0: the outline in four places, the inspector's path, description and reach
  all_rooms:'All rooms (defaults)',all_rooms_hint:'What every room gets unless it has its own: elements on the image, photo, weather, light pills, cards',
  ol_pages:'Pages',ol_onimg:'{r} · on the image',ol_onimg_s:'On the image',ol_onplan:'On the plan',ol_around:'{r} · around the image',ol_around_s:'Around the image',ol_card:'Whole card',
  p_image:'Weather & filters',p_cards:'Cards above / below',p_strip:'In the room strip',p_layout:'Layout',p_behaviour:'Behaviour',p_ha:'Dashboard & advanced',p_sections:'Section panels',
  nav_form:'Room strip',lc_form:'Light pills',tile_form:'Tile on the overview',hc_form:'Heating',sections_h:'Section panels',card_form:'This card',ov_page:'Overview page',
  fn_nav:'Navigation',fn_ctl:'Control',fn_info:'Information',fn_mood:'Atmosphere',fn_heat:'Heating',fn_tech:'Settings',
  scope_room:'this room only',scope_all:'all rooms',scope_card:'whole card',
  scope_room_hint:'A change here is this room\'s own',scope_all_hint:'A change here reaches every room that has no own value',scope_card_hint:'A change here is the card\'s, the same in every room',
  sub_inherited:'This room has no light pills of its own — these are the ones every room gets. A change here changes them for every room without its own.',
  sub_own:'Own for this room',sub_edit_all:'Open in All rooms',
  d_zone:'A tap area on the photo; it can also be a slider.',d_icon:'An icon on the photo; its colour and animation can follow an entity.',
  d_label:'Text on the photo — a value, a template or your own text.',d_gauge:'A bar or an arc that shows a number.',
  d_glow:'Light that spills from a lamp onto the photo, in its colour and brightness.',d_blind:'Draws a blind by the position of a cover; beside the image it can have its control.',
  d_element:'Any Home Assistant card placed on the photo.',d_vacuum_widget:'The state of your vacuums in one round button.',
  d_badge:'A small pill in a corner of the photo.',d_overlay:'An image laid over the photo — by state, condition or movement.',d_group:'Elements that show and hide together.',
  d_room:'The room: its name, its area in Home Assistant and its photo.',
  d_fppage:'A floor plan page; its rooms, doors and markers are drawn on the canvas.',d_global:'What every room gets unless it has its own.',
  d_card:'The card\'s photo. Elements on the image are in the outline.',d_section:'A panel that opens from an icon or the overview dock.',
  d_nav:'The strip that switches the rooms — its look, its chips and the minis.',d_heating:'The heating controller: its rooms, the quick setting, the house panel and the log for admins.',
  d_lights:'The row of light pills beside the image.',d_tile:'How this room\'s tile looks on the overview page and what a tap on it does.',
  d_p_image:'The photo by state or weather, filters by time of day, and what a tap on the photo does.',d_p_cards:'Home Assistant cards above and below the image.',
  d_p_strip:'This room in the room strip: hidden, its own mini, its chips.',d_p_layout:'Rows, columns and regions per orientation; the frame of the image.',
  d_p_behaviour:'Following presence, the room in the address, haptics and the image effects.',d_p_ha:'Keys for the dashboard (grid, view layout, card_mod) and the card id.',
  g_shows:'What drives it',g_look:'Look',g_control:'Control beside the image',g_links:'Links',g_calib:'Calibration (day / night)',g_photo:'Photo',
  g_strip:'In the room strip',g_frame:'Image frame',g_presence:'Following presence',g_feedback:'Feedback',g_image_fx:'Image effects',g_main:'General',
  g_hc_rooms:'Rooms',g_hc_quick:'Quick setting',g_hc_simple:'Quick mode',g_hc_house:'House panel',g_hc_admin:'Administration',g_hc_strategy:'Strategy (flow temperature)',g_lc_lights:'Lights',g_lc_lux:'By the light in the room',
  g_image:'Weather & filters',g_room_tap:'Tap on the photo',
  // 8.0.0-beta.2 — the heating strategy's setup (HEATING_STRATEGY_PLAN.md)
  st_intro:'Is the heater\'s flow temperature right? The card watches how much each room heats and says when to lower it and when to raise it. One button sets up what it needs.',
  st_use:'Use the heating strategy',st_repair:'Repair the setup',st_broken:'Something the strategy needs is missing (the journal calendar or the flow temperature). The button finds or creates it again.',
  st_ready:'Set up: journal {j}, flow temperature {f}. The verdict is in the heating administration, tab Strategy.',
  st_title:'Use the heating strategy',st_body:'The card creates a journal calendar (every change of the heater is written there) and a helper for the heater\'s flow temperature. What already exists is used again.',
  st_body2:'If your heater reports its flow temperature, pick its entity instead — then no helper is created.',
  st_flow_now:'Heater flow temperature now (°C)',st_flow_ent:'…or the heater\'s own entity',st_create:'Set it up',st_need:'Enter the flow temperature, or pick the heater\'s entity.',
  st_working:'Setting up…',st_failed:'It did not work: {e}',st_err_cal:'The journal calendar could not be created (Local Calendar).',st_j_base:'Heater · flow {v} °C (baseline)',
  st_more:'Flowmeters, analysis and repair…',st_body3:'Optional, for the Analysis tab: the heater\'s energy meter draws the flat\'s energy signature, a weather forecast warns before a frost.',st_energy:'Heater energy (kWh)',st_fc:'Weather forecast',st_fm:'Flowmeters on the manifold',st_fm_x:'Tick the loops whose flowmeter you read; enter what it shows now. A helper (l/min) is created for each.',st_j_fm:'Manifold · {r} {v} l/min (baseline)',
  props_card_hint:'Select an element on the canvas or in the outline. Click the strip, the light pills or the cards around the image to open their settings.',
  props_global_hint:'What every room gets unless it has its own. The elements, the weather and the pills of All rooms are in the outline.',
  room_more_hint:'What is on the image and around it is in the outline below the pages; a click on the canvas opens it too.',
  all_rooms_s:'All rooms',ol_onpage:'{r} · on the page',ol_onpage_s:'On the page',
  g_ov_grid:'Room tiles',g_ov_status:'Weather and the home',d_ov_status:'The weather drawn by the card and rows that say how the home is doing. On a wide screen in the left column, on a phone at the top.',
  ovn_intro:'The new overview shows every room whole, with its name and temperature under the photo, the weather and the state of the home beside them. The weather card, the strip\'s cards and the weather pill leave this page; everything else stays. Undo brings the old page back.',ovn_use:'Use the new overview',
  ovr_heating:'Heating',ovr_hot_water:'Hot water',ovr_tariff:'Tariff',ovr_appliances:'Appliances',ovr_vacuums:'Vacuums',ovr_dehumidifiers:'Dehumidifiers',ovr_battery:'Low batteries',ovr_updates:'Updates',
g_ov_header:'Header',g_ov_sides:'Side cards',g_ov_dock:'Dock and signals',g_ov_look:'Look',
  d_ovpage:'The overview page: the room tiles, the header, the side cards and the dock.',d_ov_grid:'Which rooms have a tile, how many columns and what a tile shows.',
  d_ov_header:'The row at the top: pills (weather, the heater…) and cards.',d_ov_sides:'Cards beside the tiles, left and right.',
  d_ov_dock:'The buttons at the bottom — the floor plan\'s panels (heating, cleaning, lights) and the section panels — and the signals on the tiles (presence, attention, the vacuum).',
  d_ov_look:'The page\'s background, the gaps and the transition into a room.',
  cv_strip:'Room strip',cv_lights:'Light pills',cv_cards:'Cards above / below',cv_blind:'Blind control',cv_card:'Card — opens in its own editor',
}};
function rocT(lang,key,vars){
  const tb=ROC_STUDIO_STR[lang]||ROC_STUDIO_STR.en;
  let s=tb[key];if(s==null)s=ROC_STUDIO_STR.en[key];if(s==null)s=key;
  if(vars)s=s.replace(/\{(\w+)\}/g,function(m,k){return vars[k]!=null?String(vars[k]):m;});
  return s;
}

// ---- Small DOM / data helpers --------------------------------------------------------------
function rsEl(tag,attrs,kids){
  const e=document.createElement(tag);
  if(attrs)for(const k in attrs){
    const v=attrs[k];if(v==null||v===false)continue;
    if(k==='text')e.textContent=v;
    else if(k==='html')e.innerHTML=v;
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
    else e.setAttribute(k,v===true?'':v);
  }
  (kids||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c);});
  return e;
}
function rsIcon(name){return rsEl('ha-icon',{icon:name});}
// next node up the composed tree (crosses shadow-root boundaries)
function rsUp(n){return n.parentNode||n.host||null;}
function rsFindUp(start,pred){let n=start,g=0;while(n&&g++<300){if(n.nodeType===1&&pred(n))return n;n=rsUp(n);}return null;}
function rsDeepFind(root,pred){
  const q=[root];let g=0;
  while(q.length&&g++<20000){const x=q.shift();if(!x)continue;if(x.nodeType===1&&pred(x))return x;if(x.shadowRoot)q.push(x.shadowRoot);const ch=x.children||[];for(let i=0;i<ch.length;i++)q.push(ch[i]);}
  return null;
}
// path of `needle` inside `root` by object identity, e.g. ['views',7,'cards',0]
function rsPathOf(root,needle){
  let found=null;
  (function walk(o,p){
    if(found||!o||typeof o!=='object')return;
    if(o===needle){found=p;return;}
    for(const k of Object.keys(o))walk(o[k],p.concat(Array.isArray(o)?+k:k));
  })(root,[]);
  return found;
}
// every path inside `root` whose object satisfies pred (cards found by content, 7.0.0-beta.4)
function rsPathsWhere(root,pred){
  const out=[];
  (function walk(o,p){
    if(!o||typeof o!=='object')return;
    if(!Array.isArray(o)&&pred(o))out.push(p);
    for(const k of Object.keys(o))walk(o[k],p.concat(Array.isArray(o)?+k:k));
  })(root,[]);
  return out;
}
function rsAt(o,path){return path.reduce(function(a,k){return a==null?a:a[k];},o);}
function rsJ(o){return JSON.stringify(o);}
function rsTime(ms){const d=new Date(ms);const p=function(n){return String(n).padStart(2,'0');};return p(d.getHours())+':'+p(d.getMinutes());}
function rsDate(ms){const d=new Date(ms);return d.toLocaleDateString()+' '+rsTime(ms);}
// ---- Czech (7.7.0) ---------------------------------------------------------------------------
// The studio in Czech when Home Assistant's language is Czech. A key missing here falls back to
// English (rocT). Field labels and their hints are in 12-fields.js.
ROC_STUDIO_STR.cs={
  title:'Room Card Studio',
  room:'Místnost',global:'Všechny místnosti (výchozí)',
  frame_fit:'Přizpůsobit',frame_landscape:'Tablet',frame_portrait:'Tablet na výšku',frame_phone:'Telefon',
  frame_hint:'Velikost náhledu — karta si podle ní vybere rozvržení stejně jako podle obrazovky',
  mode_arrange:'Úpravy',mode_arrange_hint:'Režim úprav: prvky se na plátně přetahují, ťuknutí a podržení nic nespouští',
  mode_live:'Naživo',mode_live_hint:'Karta přesně jako na dashboardu — ťuknutí spouští skutečné akce',
  undo:'Zpět (Ctrl+Z)',redo:'Znovu (Ctrl+Y)',yaml:'YAML',history:'Historie',close:'Zavřít (Esc)',
  outline:'Přehled prvků',inspector:'Vlastnosti',apply:'Použít a zavřít',apply_hint:'Vrátí konfiguraci do editoru karty v Home Assistantu — tam pak stiskni Uložit',
  save:'Uložit',save_hint:'Uloží kartu do dashboardu (Ctrl+S)',copy_yaml:'Kopírovat YAML',
  rooms:'Místnosti',elements:'Prvky',inherited:'sdílené',
  k_overlays:'Překryvné obrázky',k_zones:'Zóny',k_badges:'Odznaky',k_icons:'Ikony',k_labels:'Popisky',k_gauges:'Ukazatele',k_glows:'Záře světel',
  k_blinds:'Rolety',k_elements:'Vložené karty',k_groups:'Skupiny',k_vacuum_widgets:'Vysavače',k_lights:'Pilulky světel',
  valid_ok:'Bez problémů',valid_err:'Chyby: {e}',valid_warn:'Varování: {w}',valid_title:'Kontrola',cc_written:'Zápis',cc_n:'tipy: {n}',cc_wait:'Prohlížím obrázky a dotykové plochy…',cc_ok:'V pořádku je i obsah: všechny entity a obrázky existují.',
  cc_missing:'Entity, které neexistují',cc_missing_h:'V Home Assistantu jsou přejmenované nebo smazané. Co je používá, nic neukazuje.',cc_silent:'Zařízení mlčící déle než den',cc_silent_h:'Nedostupné jsou všechny entity zařízení. Je vypnuté, má vybitou baterii, nebo už tu není.',cc_silent_x:'dní: {d} · použitých entit: {n}',
  cc_noimg:'Obrázky, které chybí',cc_noimg_h:'Server odpovídá, že soubor neexistuje.',cc_dup:'Stejná akce zapsaná víckrát',cc_dup_h:'Sdílená akce je zapsaná jednou, změna se pak projeví všude.',cc_dup_x:'{n}× · ušetří {s}',cc_share:'Sdílet',
  cc_zone:'Zóny, které nic nedělají',cc_zone_h:'Nemají akci pro klepnutí, podržení ani dvojklik.',cc_small:'Malé dotykové plochy na telefonu',cc_small_h:'Na jedné straně méně než 32 px. Pro prst je pohodlných 44 px.',cc_bigimg:'Velké obrázky',cc_bigimg_h:'Přes 700 kB. WebP ve stejném rozlišení bývá několikrát menší.',
  p_actions:'Sdílené akce',d_p_actions:'Akce a popupy zapsané jednou a použité na víc místech. V libovolné akci vyber Sdílenou akci.',g_shared_actions:'Sdílené akce',g_idle:'Návrat po chvíli',
  f_shared:'Sdílená akce',sh_none:'Zatím tu žádná není. Vytvoříš ji z existujícího popupu tlačítkem Sdílet tuto akci.',sh_edit:'Upravit sdílenou akci (použitá {n}×)',sh_copy:'Vložit sem kopii',sh_share:'Sdílet tuto akci',sh_share_h:'Přesune ji mezi sdílené akce a použije ji odsud i ze všech míst, kde je zapsaná stejně',valid_none:'Kontrola nic nenašla.',
  dirty:'Neuložené změny',clean:'Bez neuložených změn',saved_at:'Uloženo {t}',applied:'Použito',
  tgt_editor:'Vrátí se do editoru karty v HA',tgt_dash:'Ukládá do dashboardu „{d}“ · {p}',tgt_yaml:'Jen ke čtení — zkopíruj YAML ({r})',
  r_admin:'nejsi administrátor',r_yaml:'dashboard v režimu YAML',r_strategy:'generovaný dashboard',r_notfound:'karta nebyla v dashboardu nalezena',r_nows:'bez spojení s Home Assistantem',
  guard_title:'Neuložené změny',guard_body:'Zavřít Studio a přijít o změny, které tu jsou?',discard:'Zahodit změny',keep:'Pokračovat v úpravách',
  conflict_title:'Karta se změnila jinde',conflict_body:'Někdo (jiná karta prohlížeče nebo jiné zařízení) změnil tuto kartu v dashboardu poté, co ji Studio otevřelo. Uložení teď by tu změnu přepsalo.',
  overwrite:'Přesto přepsat',cancel:'Zrušit',save_failed:'Uložení selhalo: {m}',saving:'Ukládám…',
  yaml_title:'YAML karty',yaml_body:'Celá konfigurace karty tak, jak je teď ve Studiu.',copied:'Zkopírováno',copy:'Kopírovat',
  hist_title:'Obnovit dřívější verzi',hist_body:'Posledních 10 verzí uložených nebo použitých ze Studia v tomto prohlížeči (pro pohodlí, ne jako záloha).',
  hist_empty:'Z tohoto prohlížeče ještě nic uloženo nebylo.',restore:'Obnovit',
  canvas_err:'Karta tuto konfiguraci nedokáže vykreslit: {m}',ver_mismatch:'Studio v{s} a karta v{c} — obnov stránku (mezipaměť prohlížeče)',
  add:'Přidat',add_hint:'Přidá prvek — pak klikni nebo táhni na obrázku, kam ho umístit',add_title:'Přidat prvek',
  add_body:'Vyber druh. Prvky na obrázku umístíš kliknutím (nebo tažením obdélníku); ostatní se přidají do vlastností.',
  add_body_room:'Vyber druh. Přidá se do zobrazené místnosti — prvek společný všem místnostem přidáš ve Všech místnostech. Prvky na obrázku umístíš kliknutím (nebo tažením obdélníku).',
  t_zone:'Zóna',t_icon:'Ikona',t_label:'Popisek',t_gauge:'Ukazatel',t_glow:'Záře světla',t_blind:'Roleta',t_weather_window:'Okno s počasím',d_weather_window:'Obloha venku, nakreslená v okně na fotce.',
  wx_h:'Slunce, mraky, déšť, sníh i bouřku určuje tahle entita. Prázdné pole: první, kterou Home Assistant má.',wx_day:'Světlo v místnosti podle denního světla…',
  day_t:'Fotka sleduje denní světlo',day_h:'Plynule přechází mezi nočním a denním vzhledem podle slunce, mraků a rolety. Světlo s vlastním filtrem má dál přednost.',
  day_wx:'Entita počasí',day_cover:'Roleta v okně',day_cover_h:'Stažená roleta světlo nepustí. Nepovinné.',day_night:'Noc',day_day:'Den',day_show:'Ukázat',
  day_bm:'Jsou nastavené i filtry podle jasu a ty mají přednost.',fl_brightness:'Jas',fl_saturate:'Barevnost',fl_sepia:'Teplý odstín',
  wi:'Co kdyby',wi_hint:'Ukáže kartu v noci, za deště nebo se staženými roletami. Jen tady: nic se nepřepne ani neuloží.',wi_real:'Skutečnost',wi_reset:'Zpět do skutečnosti',
  wi_sun:'Slunce',wi_sun_night:'noc',wi_sun_dusk:'soumrak',wi_sun_day:'den',wi_weather:'Počasí',wi_blind:'Rolety',wi_blind_open:'otevřené',wi_blind_half:'napůl',wi_blind_closed:'zavřené',
  wi_light:'Světla',wi_light_off:'zhasnutá',wi_light_on:'rozsvícená',t_element:'Vložená karta',
  t_vacuum_widget:'Vysavač',t_badge:'Odznak',t_overlay:'Překryvný obrázek',t_group:'Skupina',
  zoom_in:'Zoom',zoom_out:'Celý obrázek',zoom_hint:'Přiblížit a usadit přesně (Esc: zpět)', // 8.22.0
  // 8.24.0
  t_water_heater:'Bojler',d_water_heater:'Pohled dovnitř bojleru na fotce: kolik horké vody zbývá, na kolik sprch vystačí a co ho ohřívá.',wi_heat:'Přístroje na fotce',wi_heat_on:'v provozu',wh_try:'Ukázat v provozu',
  wh_entity:'Bojler',wh_entity_h:'Bojler (water_heater), nebo čidlo jeho teploty.',wh_low:'Bez horké vody (°)',wh_full:'Plný horké vody (°)',wh_heating:'Ohřívá, když',wh_heating_h:'Čidlo, které je zapnuté při ohřevu. Prázdné: řekne to bojler sám.',
  wh_heat_pump:'Čím se ohřívá',wh_kind_rod:'Topnou tyčí',wh_kind_pump:'Tepelným čerpadlem (a tyčí)',wh_power:'Odběr',wh_power_h:'Pozná podle něj tyč od čerpadla.',wh_element_above:'Tyč topí nad (W)',
  wh_showers:'Počet sprch',wh_showers_h:'Ukáže se jako kapky.',wh_showers_max:'Kapek celkem',wh_ready:'Hotovo v',wh_ready_h:'Čidlo s časem.',wh_hygiene:'Čištění proti legionele',wh_errors:'Poruchy',
  wh_drawing:'Někdo odebírá horkou vodu, když',wh_drawing_h:'Třeba když je v koupelně vlhkost nad 60 %.',wh_dial:'Teploměr na fotce',wh_dial_h:'Nakreslí se přes ten na fotce a ručička ukazuje správně.',wh_fan:'Ventilátor čerpadla',wh_fan_h:'Točí se, když čerpadlo pracuje.',wh_none:'Není',wh_shown:'Je vidět',wh_sp_x:'zleva',wh_sp_y:'shora',wh_sp_r:'velikost',
  see_fit:'Usadit na fotce',see_fit_h:'Posunout, zvětšit a natočit myší nebo prstem',under:'Pod ní: {n}',under_hint:'Stejné jako další kliknutí na stejné místo',
  wh_bow:'Oblouk nahoře',wh_bow_h:'Jak je na fotce vyklenutý vršek bojleru.',wh_round:'Zaoblení rohů',wh_round_h:'0 pro hranaté rohy.',
  who_n:'Číslo',who_name:'Jméno',
  t_washer:'Pračka',d_washer:'Za sklem dvířek se převaluje prádlo: v pěně, v čisté vodě i při ždímání. Okraj ukazuje, jak je daleko.',
  t_glass_door:'Prosklené dveře, luxfery',d_glass_door:'Rozsvítí se, když se svítí v místnosti za nimi. Klepnutí tam přejde.',
  t_network:'Síťová skříňka',d_network:'Diody switchů blikají podle skutečného provozu a bez internetu zčervenají.',
  t_power_display:'Spotřeba domácnosti',d_power_display:'Kolik domácnost právě bere, světlem na dvířkách rozvaděče.',
  t_door_lock:'Zámek dveří',d_door_lock:'Klávesnice se rozsvítí, když někdo odemkne nebo zazvoní.',
  se_state:'Její stav',se_phase:'Co právě dělá',se_phase_h:'Praní, máchání, ždímání… Bez toho prádlo jen pere.',se_remaining:'Zbývá',se_progress:'Jak je daleko',se_planned:'Plánovaný start',se_power:'Spotřeba',se_washer_power:'Je zapnutá',se_washer_power_h:'Její vypínač nebo zásuvka, pokud ji má.',se_dryer:'Je to',se_washes:'Pračka',se_dries:'Sušička',se_done:'Prádlo v ní čeká, když',se_done_h:'Pro pračku, která se po dokončení sama vypne: dál ukazuje, že je hotovo.',
  se_room:'Kam vedou',se_room_none:'— vyber místnost —',se_room_h:'Dveře svítí, když se v té místnosti svítí, a klepnutí ji otevře.',se_lights:'Světla za nimi',se_lights_h:'Prázdné: všechna světla té místnosti.',se_columns:'Sloupce',se_columns_p:'Počet, nebo šířky: 54, 46',se_rows:'Řady',se_rows_p:'Počet, nebo výšky: 36, 32, 32',se_bar:'Příčka mezi skly (% šířky)',se_tap:'Klepnutí',se_tap_go:'Přejde do místnosti',se_tap_no:'Nedělá nic',
  se_online:'Internet funguje',se_online_h:'Čidlo, které je vypnuté, když nejde.',se_traffic:'Provoz',se_traffic_h:'Čidla stahování a odesílání.',se_traffic_max:'Plná rychlost (Mbit/s)',se_problem:'Problém, když',se_problem_h:'Jedna z diod zoranžoví.',
  se_high:'Drahý tarif, když',se_high_h:'Číslo je pak červené, jinak zelené.',se_overload:'Přetížení, když',se_unlocked:'Někdo odemkl',se_unlocked_h:'Co zámek hlásí: události, nebo zámek sám.',se_doorbell:'Zvonek',se_lock:'Stav zámku',se_lock_h:'Jen když ho zámek opravdu hlásí: zamčeno zeleně, odemčeno oranžově.',se_hold:'Jak dlouho svítí (s)',
  t_oven:'Trouba',d_oven:'Pohled dovnitř: topné těleso žhne, bochník kyne a zlátne a displej ukazuje teplotu.',
  t_dishwasher:'Myčka',d_dishwasher:'Pohled dovnitř při mytí, oplachu i sušení. Na podlaze před ní svítí, kdy skončí.',
  t_cooking:'Vaření',d_cooking:'Světlo digestoře a pára z hrnce, když se vaří.',
  t_charger:'Nabíječka',d_charger:'Při nabíjení světelný kroužek a watty, oranžová, když čeká vypnutá.',t_dehumidifier:'Vysoušeč',d_dehumidifier:'Vlhkost na jeho čele, při vysoušení proud vzduchu, s plnou nádržkou zčervená.',
  se_switch:'Její zásuvka',se_above:'Nabíjí nad (W)',se_above_h:'Trochu bere nabíječka i naprázdno.',se_waiting:'Když je zásuvka vypnutá',se_wait_yes:'Oranžový kroužek',se_wait_no:'Nic',se_tilt:'Jak plochý je kroužek (%)',se_tilt_h:'Výška ku šířce: 100 je pohled shora, 10 ze strany.',se_entity:'Vysoušeč',se_humidity:'Vlhkost',se_humidity_h:'Čidlo v místnosti; prázdné = jeho vlastní.',se_tank:'Plná nádržka',se_defrost:'Odmrazování',se_fault:'Porucha',se_idle:'Když je vypnutý',se_idle_yes:'Tlumeně ukazuje vlhkost',se_idle_no:'Nic',
  t_mirror:'Zrcadlo',d_mirror:'Okno místnosti v zrcadle na fotce: stejná obloha, stejné rolety.',t_rings:'Kroužky',d_rings:'Vytížení počítače jako světelné kroužky na skříni nebo na zdi.',t_chair:'Masážní křeslo',d_chair:'Kroužek, když je zásuvka zapnutá, při masáži vlny po opěradle.',t_caption:'Nápis',d_caption:'Slovo na stole nebo na zdi, na chvíli po změně: zvukový režim, scéna.',
  t_fog:'Zamlžené zrcadlo',d_fog:'Zrcadlo se zamlží podle vlhkosti a ta je v něm napsaná prstem.',t_shower:'Sprcha',d_shower:'Voda, pára a jak dlouho už teče. Stačí čidlo vlhkosti.',t_toothbrush:'Zubní kartáček',d_toothbrush:'Dvě minuty odpočtu od chvíle, kdy kartáček opustí nabíječku.',
  se_mirror_about:'Okno s počasím a rolety z téhle místnosti ukazuje samo. Nastav rohy skla a kde v něm okno je; klidně může přesahovat přes okraj.',se_window_set:'Kde je v něm okno',se_window_hint:'Táhni čtyři rohy okna tak, jak ho zrcadlo ukazuje; mohou ležet i mimo sklo.',se_window_reset:'Vrátit na výchozí místo',
  se_rings:'Kroužky',se_rings_h:'Až čtyři čidla v %, nebo s vlastním maximem.',se_r_name:'Název',se_r_color:'Barva',se_r_max:'Maximum',se_r_pressure:'Tlak',se_names:'Názvy',se_names_yes:'Pod kroužky',se_names_no:'Bez názvů',se_layout:'Uspořádání',se_lay_auto:'Podle tvaru',se_lay_col:'Pod sebou',se_lay_row:'Vedle sebe',se_color:'Barva',
  se_chair_above:'Masíruje nad (W)',se_caption_entity:'Co říká',se_caption_attribute:'Z atributu',se_caption_names:'Kratší názvy',se_caption_names_h:'Dlouhý text se zmenší nebo rozdělí do dvou řádků. Nebo ho napiš po svém.',se_caption_hold:'Svítí (s)',se_caption_hold_h:'Po každé změně; 0 = pořád.',se_map_from:'Co hlásí čidlo',se_map_to:'Co ukázat',se_map_add:'Přidat název',
  se_fog_humidity:'Vlhkost v místnosti',se_fog_humidity_h:'Čidlo, které reaguje do minuty.',se_from:'Začíná na (%)',se_to:'Naplno od (%)',se_fog_light:'Světlo zrcadla',se_fog_light_h:'Když svítí, je mlha bílá.',se_number:'Vlhkost v mlze',se_number_yes:'Napsaná prstem',se_number_no:'Jen mlha',
  se_shower_humidity:'Vlhkost v místnosti',se_shower_humidity_h:'Sprcha je tam, kde rychle stoupá; konec tam, kde začne klesat.',se_shower_when:'Nebo teče, když',se_shower_when_h:'S vlastním čidlem, třeba průtokoměrem, se podle vlhkosti řídí už jen pára.',se_rise:'Začíná vzestupem o (%)',se_fall:'Končí poklesem o (%)',
  se_brushes:'Kartáčky',se_brushes_h:'Stavové čidlo každého z nich: odpočet běží od chvíle, kdy opustí nabíječku.',se_seconds:'Jak dlouho (s)',se_sectors:'Dílků kroužku',
  tv_off:'Sama se vypne podle',tv_off_h:'Když tenhle časovač běží, obraz tmavne a tenká čárka ukazuje, kolik zbývá.',tv_after:'a pak ještě čeká (s)',tv_off_try:'Ukázat ztmavení',wi_off:'Televize',wi_off_on:'za chvíli se vypne',
  t_robot_dock:'Zaparkovaný vysavač',d_robot_dock:'Dioda ukazuje, jak na tom je. Když uklízí, jeho místo je prázdné.',
  se_temperature:'Teplota uvnitř',se_target:'Nastavená teplota',se_light:'Její světlo',se_cooking_light:'Světlo digestoře',se_light_yes:'Ukázat',se_light_no:'Neukazovat',se_food:'Bochník',se_food_yes:'Ukázat',se_food_no:'Bez něj',se_door:'Dvířka',se_door_h:'Pootevřená při sušení: jde z nich pára.',
  se_image:'Obrázek vnitřku',se_image_h:'Může být pohyblivý. Prázdné: nakreslí se.',se_image_dry:'Obrázek při sušení',se_crop:'Část obrázku (%)',se_crop_h:'Zleva, shora, šířka, výška.',se_window:'Okno ve dvířkách (%)',se_window_h:'Zleva, shora, šířka, výška.',
  se_floor_set:'Umístit čas na podlahu',se_floor_hint:'Přetáhni čtyři rohy tam, kde má čas na podlaze ležet.',se_nofloor:'Bez času',
  se_when:'Vaří se, když',se_when_h:'Třeba když varná deska bere přes 200 W.',se_cooking_hold:'Doznívá (s)',se_vacuum:'Vysavač',se_battery:'Baterie',se_status:'Co dělá v doku',se_error:'Porucha',se_gap:'Když je pryč',se_gap_yes:'Jeho místo je prázdné',se_gap_no:'Jen zhasne dioda',
  se_dishwasher_done:'Nádobí v ní čeká, když',se_dishwasher_done_h:'Pro myčku, která se po dokončení sama vypne: dál ukazuje, že je hotovo.',
  se_style:'Je to',se_st_door:'Dveře nebo okno',se_st_blocks:'Stěna z luxfer',se_door_lock_battery:'Baterie zámku',se_door_lock_battery_h:'Když dochází, klávesnice zčervená.',se_alarm:'Zámek hlásí poplach',se_alarm_h:'Červeně na deset minut.',se_door_lock_problem:'Problém, když',
  t_boiler:'Kotel',d_boiler:'Pohled dovnitř kotle na fotce: kolik bere, do kterých místností teplo jde a na co čeká.',bo_hint:'Uvnitř celé posuneš, okrajem změníš velikost, rohem ho natočíš podle zařízení.',
  bo_display:'Nastavit jeho displej na fotce',bo_disp_hint:'Přetáhni čtyři rohy na displej kotle. Znak na něm ukáže, co kotel dělá.',bo_nodisp:'Bez displeje',
  bo_power:'Výkon',bo_power_h:'Čidlo ve W nebo kW.',bo_max:'Plný výkon (kW)',bo_steps:'Topné tyče (stupně výkonu)',bo_heating:'Topí, když',bo_heating_h:'Jen pro kotel bez měření výkonu.',bo_rooms:'Místnosti',bo_rooms_h:'Termostat nebo ventil, pod ním jeho ikona.',
  bo_blocked:'Blokovaný, když',bo_blocked_h:'Například v drahém tarifu.',bo_blocked_until:'Blokovaný do',bo_blocked_until_h:'Čidlo s časem.',bo_temperature:'Teplota vody',bo_errors:'Porucha',bo_heat_above:'Topí nad (W)',bo_pump_above:'Čerpadlo běží nad (W)',bo_pump:'Čerpadlo',bo_pump_h:'Prázdné: pozná se z výkonu.',
  t_room_light:'Svítící plocha',d_room_light:'Stínidlo nebo panel svítidla na fotce: svítí jeho barvou, když je světlo zapnuté.',rl_hint:'Přetáhni čtyři rohy na rohy svítící plochy svítidla. Uvnitř posuneš celou plochu.',
  rl_entity:'Světlo',rl_entity_h:'Světlo nebo skupina; plocha má jeho barvu a jas.',rl_shape:'Tvar',rl_corners:'S rohy',rl_round:'Kulatý',rl_radius:'Zaoblení rohů',rl_glow:'Svit okolo',rl_glow_h:'Stačí slabý, 0 ho vypne.',wi_lit:'Plocha',wi_lit_on:'plocha svítí',g_lc_room:'Celá místnost',g_lc_ctl:'Gesta, barvy a nálady',
  // 8.21.0
  t_tv_screen:'Televize',d_tv_screen:'Co televize hraje, na televizi z fotky a v její perspektivě.',tv_corners:'Nastavit rohy na fotce',tv_hint:'Přetáhni čtyři rohy na rohy obrazovky televize. Uvnitř posuneš celý obraz.',tv_all:'Zase rovně',
  tv_player:'Obrázek toho, co hraje',tv_player_h:'Přehrávač médií nebo obrázková entita. Když jich je víc, ukáže se ta, která právě hraje.',player_more:'Další zdroj…',tv_when:'Televize je zapnutá, když',tv_when_h:'Když obrázek není, běží na ní kreslený film. Prázdné: řídí se přehrávačem.',
  tv_image:'Obrázek místo kresleného filmu',tv_light:'Světlo kolem televize',tv_light_h:'Jak silně osvětluje stěnu; 0 světlo vypne',
  // 8.20.0
  co_mode:'Které z nich musí platit',co_all:'Platí všechny',co_any:'Platí aspoň jedna',co_op:'Porovnání',co_is:'je',co_not:'není',co_between:'v rozmezí',co_above:'víc než',co_below:'míň než',
  co_val:'Stav, víc jich odděl čárkou',co_num:'Číslo',co_attr:'Atribut',co_attr_add:'Porovnat atribut místo stavu',co_add:'Přidat podmínku',co_yes:'Teď platí',co_no:'Teď neplatí',
  co_mixed:'Podmínka kombinuje „a“ s „nebo“, proto se upravuje jako YAML.',co_then:'Potom',
  cv_when:'Když',cv_or_when:'Jinak když',cv_else:'Jinak',cv_value:'Hodnota',cv_add:'Přidat další případ',act_when:'Podle podmínky',
  film_try:'Ukázat na plátně',clip_draw:'Nakreslit na fotce',clip_hint:'Táhni za rohy. Bod uprostřed hrany přidá roh, Delete nebo dvojklik roh odebere.',clip_all:'Celá plocha',clip_done:'Hotovo',
  wi_film:'Film',wi_film_on:'film běží',
  place_hint:'{t}: klikni na obrázek nebo táhni obdélník — Esc zruší',
  dup:'Duplikovat',dup_hint:'Duplikovat (Ctrl+D)',copy_hint:'Kopírovat (Ctrl+C) — vložíš do kterékoli místnosti nebo karty',del:'Smazat',del_hint:'Smazat (Del)',
  paste:'Vložit',paste_hint:'Vložit (Ctrl+V) do zobrazené místnosti',search_ph:'Hledat prvky…',no_match:'Nic neodpovídá.',
  no_elements:'Zatím žádné prvky — první umístí tlačítko Přidat.',n_selected:'Vybráno: {n}',
  al_left:'Zarovnat levé okraje',al_center:'Zarovnat středy (vodorovně)',al_right:'Zarovnat pravé okraje',al_top:'Zarovnat horní okraje',
  al_middle:'Zarovnat středy (svisle)',al_bottom:'Zarovnat dolní okraje',dist_h:'Rozmístit vodorovně (stejné mezery)',dist_v:'Rozmístit svisle (stejné mezery)',
  al_skipped:'{n} neposunuto (poloha není v %)',copy_suffix:'(kopie)',room_dup:'Duplikovat tuto místnost',
  fw_portrait:'Na výšku (telefon)',fw_landscape:'Na šířku (tablet, PC)',bm_this:'Toto zařízení ({id}) sleduje',bm_sum:'Výjimka pro jedno zařízení (browser_mod)',bm_hint:'Jen když se má zařízení chovat jinak než přihlášený uživatel, nebo když je víc zařízení pod jedním účtem — má přednost před uživatelem. ID browser_mod se změní, když se smažou data aplikace nebo prohlížeče; pak je potřeba ho nastavit znovu.',pu_title:'Čí poloha je čí',pu_you:'ty',pu_gone:'Uživatel s tímhle jménem v Home Assistantu není (přejmenovaný nebo smazaný?)',pu_hint:'Každé zařízení, kde je uživatel přihlášený, sleduje jeho senzor — notebook tak ukáže místnost, kde má telefon. Tabletu na zdi dej vlastní účet. Prázdné: uživatel vlastní polohu nemá.',
  room_add_btn:'Místnost',room_add:'Přidat prázdnou místnost',room_add_single:'Přidat místnost — z karty se stane karta s místnostmi; co teď ukazuje, bude první místnost',
  ov_add_btn:'Přehled',ov_add:'Přidat stránku přehledu: každá místnost jako dlaždice, ťuknutí ji otevře',
  room_up:'Posunout místnost nahoru',room_down:'Posunout místnost dolů',room_n:'Místnost {n}',ov_name:'Přehled',
  room_copy:'Kopírovat tuto místnost (vložíš do kterékoli karty)',room_del:'Smazat místnost',room_del_title:'Smazat místnost „{r}“?',
  room_del_body:'Místnost se vším, co obsahuje, z karty zmizí. Zpět ji vrátí.',room_paste:'Vložit místnost „{r}“',
  layer_hide:'Skrýt na plátně (jen ve Studiu)',layer_show:'Zobrazit na plátně',layer_lock:'Zamknout — nejde vybrat ani přetáhnout',layer_unlock:'Odemknout',
  card_form:'Tato karta',props_multi:'Vybráno {n} — formulář upravuje „{id}“',
  props_card_hint:'Vyber prvek na plátně nebo v seznamu vlevo. Klik na pruh místností, pilulky světel nebo karty kolem obrázku otevře jejich nastavení.',
  props_global_hint:'Co dostane každá místnost, která nemá vlastní. Prvky, počasí a pilulky Všech místností jsou v seznamu vlevo.',
  ent_missing:'V Home Assistantu nenalezeno',dflt:'výchozí',not_set:'nenastaveno',choose:'vybrat',
  f_entity:'Entita',f_room:'Místnost (její pilulky světel)',f_view:'Otevře',hv_controller:'ovladač (A)',hv_simple:'rychlý režim (B)',
  hv_check:'kontrolu nastavení (admini)',hv_log:'záznam událostí (admini)',f_path:'Cesta',f_service:'Akce',f_target:'Cílová entita',f_data:'Data (YAML)',
  f_section:'Sekce',f_group:'Skupina',one_value:'Jedna hodnota pro obě orientace',as_simple:'Použít jednu hodnotu',
  per_profile:'Jinak na výšku a na šířku',as_conditions:'Podle stavu…',
  g_main:'Obecné',g_position:'Poloha a velikost',g_actions:'Akce',g_visibility:'Kdy je vidět',g_advanced:'Pokročilé (YAML)',g_room_more:'Další (YAML)',
  adv_hint:'Přepsání pro orientace (na výšku / na šířku) a klíče, které formulář neuvádí — zůstanou přesně tak, jak jsou',
  adv_room_hint:'Klíče místnosti, které kontrola nezná — zůstanou přesně tak, jak jsou',
  room_more_hint:'Co je na obrázku a kolem něj, najdeš v seznamu vlevo pod stránkami; otevře to i klik na plátno.',
  mark_err:'Obsahuje chyby',mark_warn:'Obsahuje varování',card_h:'Karta',card_settings:'Nastavení karty',g_heating:'Topení',
  nav_form:'Pruh místností',sections_h:'Panely sekcí',t_section:'Sekce',sec_add:'Přidat sekci',
  sec_add_body:'Sekce je panel, který se otevře přes kartu (spotřebiče, média, topení…). Začni prázdnou nebo z receptu.',
  sec_blank:'Prázdná',sec_needs:'Potřebuje nainstalovanou kartu',sec_del:'Smazat tuto sekci (Zpět ji vrátí)',sec_members:'V této sekci: {n}',
  sec_members_none:'Zatím nic — nastav prvku v Propojení pole Sekce na toto id.',move_up:'Posunout nahoru',move_down:'Posunout dolů',remove:'Odebrat',
  add_item:'Přidat',add_value:'Přidat…',n_options:'Možnosti ({n})',as_yaml:'Upravit jako YAML',nc_edit:'Vizuální editor',nc_edit_hint:'Otevřít ve vlastním editoru karty, stejně jako na dashboardu',nc_cards:'Karty v tomto poli — kliknutím otevřeš jejich vlastní editor',nc_no:'bez vizuálního editoru',nc_no_hint:'Tato karta nemá vlastní vizuální editor — otevře se jako YAML',nc_add:'Přidat kartu…',nc_choose:'Vybrat kartu…',nc_title:'Editor karty',nc_new:'nová karta',nc_preview:'Náhled',nc_apply:'Použít',nc_cancel:'Zrušit',nc_yaml:'YAML',nc_visual:'Vizuální editor',nc_loading:'Načítám editor karty…',nc_then:'když platí',nc_else:'jinak',nc_none:'{type} nemá vizuální editor — její YAML:',nc_missing:'{type} není v Home Assistantu načtená — je nainstalovaný její zdroj (resource)?',nc_bad:'Editor karty tuto konfiguraci neumí zobrazit ({e}) — její YAML:',nc_nopicker:'Výběr karet z Home Assistantu není k dispozici — napiš kartu sem:',nc_yaml_err:'YAML: {e}',nc_yaml_type:'Karta potřebuje svůj type: (např. type: tile)',nc_changed:'Nepoužité změny — Použít je zapíše do karty, Zrušit je zahodí.',nc_new_ready:'Použít kartu přidá.',nc_same:'Zatím beze změn.',f_title:'Titulek',f_size:'Velikost',f_content:'Obsah (karta)',as_form:'Upravit formulářem',more_options:'Další možnosti…',
  other_keys:'Další klíče (zůstanou, jak jsou)',shared_ph:'sdílené: {v}',auto_ph:'nalezeno: {v}',auto_none:'nic nenalezeno — nastav',
  inh_shared:'Používá sdílené nastavení ze Všech místností.',inh_edit:'Upravit ve Všech místnostech',inh_copy:'Dát této místnosti vlastní kopii',
  g_defaults:'Výchozí pro místnosti',g_image:'Počasí a filtry',g_lights:'Pilulky světel',g_cards:'Karty nad / pod',g_room_tap:'Ťuknutí na fotku',
  g_room_nav:'Pruh místností',g_overview:'Stránka přehledu',g_card:'Karta',g_layout:'Rozvržení',g_ha:'Dashboard a pokročilé',g_panel:'Panel',g_content:'Obsah',
  g_behaviour:'Chování',g_nav_chips:'Čipy',g_nav_status:'Stav domácnosti',g_nav_cards:'Karty v pruhu',g_nav_mini:'Miniatury',stub_img:'zástupný náčrt',
  wiz_btn:'Průvodce',wiz_hint:'Sestaví kartu z oblastí Home Assistantu — nebo přidá místnosti pro oblasti, které ještě nemá',
  wiz_title:'Nová karta',wiz_title_add:'Přidat místnosti z Home Assistantu',wiz_s_rooms:'Místnosti',wiz_s_images:'Obrázky',wiz_s_contents:'Obsah',
  wiz_s_nav:'Navigace',wiz_s_review:'Shrnutí',wiz_back:'Zpět',wiz_next:'Další',wiz_create:'Vytvořit kartu',wiz_add:'Přidat do karty',
  wiz_mode_rooms:'Více místností',wiz_mode_single:'Jedna místnost',
  wiz_rooms_body:'Jedna místnost na každou oblast Home Assistantu. Vyber ty, které karta ukáže — jména, ikony a obrázky se vezmou z oblastí.',
  wiz_rooms_add_body:'Oblasti, které karta ještě nemá. Vyber ty, které přidat jako místnosti.',
  wiz_no_areas:'Home Assistant zatím nemá oblasti — pojmenuj místnosti tady (nebo vytvoř oblasti v Nastavení → Oblasti a vrať se).',
  wiz_single_body:'Karta pro jednu místnost. Vyber oblast, kterou ukazuje (použije se její obrázek a zařízení).',
  wiz_all:'Vše',wiz_none:'Nic',wiz_has:'už v kartě je',wiz_n_dev:'zařízení: {n}',wiz_room_n:'Místnost {n}',wiz_add_room:'Místnost bez oblasti',
  wiz_images_body:'Fotka nebo vizualizace pro každou místnost — URL (/local/… pro soubory v config/www), nahraný soubor nebo živá kamera. Obrázek oblasti už je vyplněný.',
  wiz_images_note:'Místnost bez obrázku ukazuje zástupný náčrt, dokud ho nenastavíš (Vlastnosti → místnost).',
  pic_done:'{a} → {b} ({w} × {h})',pic_alpha:'Home Assistant nebere WebP, takže obrázek s průhlednými místy šel nahoru jako PNG. WebP v /local by byl menší.',
  pic_kind:'Home Assistant bere JPEG, PNG a GIF',pic_moving:'Obrázek se hýbe. Zmenšená kopie by stála, proto zůstává, jak je. Home Assistant bere JPEG, PNG a GIF; pohyblivý WebP dej do config/www.',
  pic_go:'Zmenšit',pic_store:'Obrázek nahraný do Home Assistantu',pic_title:'Zmenšení: {n}',pic_working:'Zmenšuji…',pic_was:'Teď {a}, {w} × {h} bodů.',pic_dim:'Zmenšený má {w} × {h}, to na tablet na zdi stačí.',
  pic_webp:'WebP do vlastní složky',pic_webp_h:'Stáhni ho a dej vedle původního jako {n}. Karta ho pak použije všude, kde byl původní.',pic_dl:'Stáhnout',pic_there:'Už tam je, použít',pic_not:'Nenalezeno: {u}',
  pic_ha:'Nahrát do Home Assistantu',pic_ha_h:'Půjde do úložiště obrázků jako {n} a karta ho začne používat všude, kde byl původní. Původní soubor zůstane.',pic_ha_go:'Nahrát a použít',pic_no:'Zmenšení by nic podstatného neušetřilo.',pic_err:'Zmenšení se nepovedlo: {m}',
  wiz_upload:'Nahrát',wiz_upload_hint:'Nahraje obrázek do Home Assistantu (tam, kde jsou obrázky oblastí)',wiz_uploading:'Nahrávám…',wiz_upload_err:'Nahrání selhalo: {m}',
  wiz_camera_ph:'nebo kamera: camera.obyvak',wiz_c_rooms:'V každé místnosti',wiz_lights:'Její světla jako pilulky (posuvníky pod obrázkem)',
  wiz_icons:'Její zařízení jako ikony k rozmístění na obrázku',wiz_found:'nalezeno: {n}',wiz_c_sections:'Sekce',
  wiz_sections_body:'Panely, které se otevírají přes kartu. Recept, který se plní sám z určitého druhu zařízení, je nabídnut, když je Home Assistant má.',
  wiz_recipe_none:'Takové zařízení Home Assistant nemá',wiz_nav_body:'Jak se mezi místnostmi přepíná.',wiz_nav_style:'Pruh místností',wiz_nav_pos:'Umístění',
  wiz_overview:'Nejdřív stránka přehledu',wiz_overview_sub:'každá místnost jako dlaždice, ťuknutí ji přiblíží',wiz_presence:'Sledovat přítomnost (volitelné)',
  wiz_presence_note:'Senzor, jehož stav je místnost, ve které jsi (její jméno nebo id) — karta se do té místnosti přepne.',
  wiz_sum_rooms:'Místností {n}: {names}',wiz_sum_single:'Jedna místnost',wiz_sum_lights:'Pilulky světel v {n} místnostech',wiz_sum_icons:'Ikon k rozmístění: {n}',
  wiz_sum_sections:'Sekce: {s}',wiz_sum_stub:'Místnosti bez obrázku zatím používají zástupný náčrt',
  wiz_review_note:'Vytvořením se nahradí zástupná karta. Zpět ji vrátí; nic se neuloží, dokud nestiskneš Uložit / Použít.',
  wiz_review_note_add:'Místnosti se přidají do této karty; vše, co má, zůstane. Zpět je zase odebere.',ok:'OK',
  fp_add:'Přidat stránku s půdorysem',fp_add_btn:'Půdorys',fp_page_name:'Půdorys',
  fp_add_norooms:'Stránka s půdorysem je jednou z místností karty. Tato karta má jen jednu místnost — nejdřív přidej místnosti (průvodce je vytvoří z oblastí Home Assistantu).',
  fp_tools:'Nástroje půdorysu',fp_tool_select:'Vybrat a posunout (místnosti, rohy, dveře, okna, značky)',fp_tool_rect:'Nakreslit obdélníkovou místnost',
  fp_tool_poly:'Nakreslit místnost roh po rohu',fp_tool_marker:'Umístit značku nebo popisek (libovolná entita)',fp_tool_window:'Umístit okno',fp_tool_door:'Umístit dveře do zdi',
  fp_import:'Načíst místnosti z mapy vysavače AnyVac',fp_import_l:'AnyVac',fp_trace:'Obkreslit obrázek půdorysu',fp_trace_l:'Obrázek',
  fp_doors:'Navrhnout dveře, kde se místnosti dotýkají',fp_doors_l:'Dveře',fp_delete:'Smazat výběr (Del)',fp_delete_l:'',
  fp_hint_select:'Klik vybere místnost, tažení ji posune. Táhni roh; tečka uprostřed zdi přidá nový. Alt = bez přichytávání.',
  fp_hint_rect:'Táhni obdélník na plánu.',fp_hint_poly:'Klikej na rohy; klik na první (nebo dvojklik) místnost uzavře. Esc zruší.',
  fp_hint_door:'Klikni na zeď, kam dát dveře.',fp_hint_marker:'Klikni, kam značka patří, a ve Vlastnostech vyber její entitu.',fp_hint_window:'Klikni na zeď, kam dát okno.',
  fp_window_n:'Okno {n}',fp_rot:'Otočit plán (pro zobrazenou orientaci: na šířku nebo na výšku)',fp_rot_l:'',fp_rot_angle:'Úhel',
  fp_rot_m90:'Otočit o 90° doleva',fp_rot_p90:'Otočit o 90° doprava',fp_rot_auto:'Automaticky',fp_rot_auto_t:'Automaticky: o čtvrt otáčky, když tím plán zřetelně zvětší',
  fp_rot_for_l:'Na šířku',fp_rot_for_p:'Na výšku',fp_rot_p:'Otočeno pro výšku',fp_rot_l2:'Otočeno pro šířku',
  fp_flip:'Zrcadlit plán (žádné → vodorovně → svisle → obojí)',fp_flip_l:'',fp_flip_none:'Zrcadlení: žádné',fp_flip_horizontal:'Zrcadlení: vodorovně',
  fp_flip_vertical:'Zrcadlení: svisle',fp_flip_both:'Zrcadlení: obojí',fp_vacs:'Vysavače na tomto plánu',fp_vacs_l:'Vysavače',fp_vacs_auto:'Automaticky',
  fp_vac_color:'Barva vysavače (robot, suchá stopa, odznak)',fp_vac_mop:'Barva stopy mopu',
  fp_vacs_body:'Které vysavače AnyVac tento plán ukazuje (robot, jeho stopa, odznak). Vysavač zmapovaný v jiném rámci domu se k plánu zarovná podle místností, které mají obě mapy společné (stejná jména v aplikaci Roborock); doladit jde v YAML (floorplan.vacuums[].transform). Automaticky = každý vysavač z rámce, ze kterého byl plán načten.',
  fp_vac_same:'vlastní rámec plánu',fp_vacs_plain:'Bez AnyVac (7.8.0): vysavač uklidí místnost podle její oblasti Home Assistantu (vacuum.clean_area). Dej místnostem na plánu oblast a vysavači v Home Assistantu přiřaď segmenty k oblastem.',fp_vac_area:'uklízí po oblastech',fp_vac_noarea:'neumí uklízet po oblastech — jen spustit, pauza a do doku',fp_vac_fit:'zarovnáno podle {n} místností, ± {e} m',fp_vac_few:'nejde zarovnat — na plánu jsou méně než 2 jeho místnosti',
  fp_vac_nosrc:'nejde zarovnat — plán nebyl načten z AnyVac',fp_bg:'Fotka pod plánem',fp_bg_l:'Pozadí',
  fp_bg_body:'Obrázek pod plánem (např. tvoje vizualizace bytu). Snímek AnyVac: obrázek mapy vysavače přesně na místě — uprav ho jinde (zachovej plátno nebo průhlednost PNG kvůli značkám) a upravený soubor použij tady. Umístit podle značek umístí upravený, oříznutý nebo zmenšený snímek podle neviditelných značek AnyVac.',
  fp_bg_snap:'Snímek AnyVac',fp_bg_fit:'Umístit podle značek',fp_bg_floors:'Kreslit podlahy přes něj',fp_bg_working:'Pracuji…',
  fp_bg_snapped:'Snímek umístěn. Uprav soubor a pak ho použij tady.',fp_bg_fitted:'Umístěno podle {n} značek.',fp_bg_bad:'AnyVac nedal nic, podle čeho obrázek umístit.',
  fp_bg_err:'To nešlo: {m}',t_fpwindow:'Okno',fp_openings_h:'Dveře a okna',fp_items_h:'Značky a popisky',fp_marker:'Značka',fp_label:'Popisek',
  fp_marker_n:'Značka {n}',fp_label_n:'Popisek {n}',g_fp_shows:'Ukazuje',fp_hint_calib:'Klikni na dva body obrázku, jejichž skutečnou vzdálenost znáš.',
  fp_hint_empty:'Plán je prázdný — načti ho z AnyVac, obkresli obrázek nebo nakresli místnosti.',fp_door_nowall:'Tam není zeď — klikni blíž k okraji místnosti.',
  fp_tool_manifold:'Umístit rozdělovač topení (odtud vedou přívody); dalším klikem ho odebereš',
  fp_tool_pass:'Průchody zdí pro přívody topení: klik na zeď přidá, klik na průchod odebere',fp_hint_manifold:'Klikni do místnosti, kde je rozdělovač topení.',
  fp_hint_pass:'Klikni na zeď, kudy pod ní vedou trubky topení; klik na průchod ho odebere. Esc až budeš hotov.',fp_manifold_out:'Rozdělovač patří do místnosti.',
  fp_heat_missing:'Přívod nedosáhne do: {rooms} — přidej průchod ve zdi po cestě.',fp_page:'Stránka s půdorysem',fp_rooms:'Místnosti na plánu',fp_doors_h:'Dveře',
  fp_door_n:'Dveře {n}',fp_room_n:'Místnost {n}',fp_planonly:'jen na plánu (bez místnosti)',fp_badlink:'⚠ {r} není místnost této karty',fp_ol_empty:'Zatím žádné místnosti.',
  fp_imp_none:'Senzor mapy AnyVac nenalezen. AnyVac (integrace Home Assistantu pro vysavače Roborock) publikuje mapu jako sensor.<vysavač>_anyvac_map — nainstaluj ji, nebo plán nakresli či obkresli obrázek.',
  fp_imp_sensor:'Mapa',fp_imp_links:'Která místnost karty je která místnost mapy?',fp_imp_skip:'vynechat',fp_imp_clean:'Vyčistit obrysy (nábytek, schody)',
  fp_imp_doors:'Navrhnout dveře (kudy robot projížděl mezi místnostmi)',fp_imp_entities:'Doplnit světla, topení a senzory z místností',
  fp_imp_reimport:'Místnosti, které už na plánu jsou, si nechají nastavení; nahradí se jen jejich obrysy. Místnosti, které jsi nakreslil sám, zůstanou.',
  fp_imp_info:'místností {n} · registrace: {s} · {f}',fp_imp_unaligned:'Tato mapa není zarovnaná k rámci domu — vyber referenční nebo zarovnaný vysavač.',
  fp_imp_go:'Načíst',fp_doors_replace:'Plán má {n} dveří. Nahradit je {m} navrženými? Okna zůstanou.',fp_doors_go:'Nahradit',
  fp_trace_body:'Obrázek, přes který budeš ve Studiu kreslit (obrázek půdorysu nebo sken). Na dashboardu se nikdy nezobrazí.',
  fp_trace_go:'Použít tento obrázek',fp_trace_err:'Obrázek se nepodařilo načíst.',
  fp_trace_calib:'Teď klikni na dva body obrázku, jejichž vzdálenost znáš.',fp_trace_calib_btn:'Nastavit měřítko',fp_trace_remove:'Odebrat obrázek',
  fp_trace_calib_t:'Měřítko obrázku',fp_trace_calib_q:'Ty dva body jsou teď na plánu {d} m od sebe. Jak daleko jsou ve skutečnosti (m)?',
  g_floorplan:'Půdorys',g_fp_states:'Ukazuje',g_fp_geom:'Tvar',g_fp_actions:'Akce',g_fp_clean:'Úklid',t_fproom:'Místnost na plánu',t_fpdoor:'Dveře',
  all_rooms:'Všechny místnosti (výchozí)',all_rooms_s:'Všechny místnosti',
  all_rooms_hint:'Co dostane každá místnost, která nemá vlastní: prvky na obrázku, fotku, počasí, pilulky světel, karty',
  ol_pages:'Stránky',ol_onimg:'{r} · na obrázku',ol_onimg_s:'Na obrázku',ol_onplan:'Na plánu',ol_around:'{r} · kolem obrázku',ol_around_s:'Kolem obrázku',
  ol_card:'Celá karta',ol_onpage:'{r} · na stránce',ol_onpage_s:'Na stránce',
  p_image:'Počasí a filtry',p_cards:'Karty nad / pod',p_strip:'V pruhu místností',p_layout:'Rozvržení',p_behaviour:'Chování',p_ha:'Dashboard a pokročilé',
  p_sections:'Panely sekcí',lc_form:'Pilulky světel',tile_form:'Dlaždice na přehledu',hc_form:'Topení',ov_page:'Stránka přehledu',
  fn_nav:'Navigace',fn_ctl:'Ovládání',fn_info:'Informace',fn_mood:'Atmosféra',fn_heat:'Topení',fn_tech:'Nastavení',
  scope_room:'jen tato místnost',scope_all:'všechny místnosti',scope_card:'celá karta',
  scope_room_hint:'Změna tady patří jen této místnosti',scope_all_hint:'Změna tady platí pro každou místnost, která nemá vlastní hodnotu',
  scope_card_hint:'Změna tady patří kartě, stejně ve všech místnostech',
  sub_inherited:'Tato místnost nemá vlastní pilulky světel — tohle jsou ty, které dostává každá místnost. Změna tady je změní všem místnostem bez vlastních.',
  sub_own:'Vlastní pro tuto místnost',sub_edit_all:'Otevřít ve Všech místnostech',
  d_zone:'Plocha na fotce, na kterou se ťuká; může být i posuvník.',d_icon:'Ikona na fotce; barva a animace se mohou řídit entitou.',
  d_label:'Text na fotce — hodnota, šablona nebo vlastní text.',d_gauge:'Sloupec nebo oblouk, který ukazuje číslo.',
  d_glow:'Světlo, které se z lampy rozlévá po fotce, v její barvě a jasu.',d_blind:'Kreslí roletu podle polohy krytu; vedle obrázku může mít svůj ovladač.',
  d_element:'Libovolná karta Home Assistantu umístěná na fotce.',d_vacuum_widget:'Stav tvých vysavačů v jednom kulatém tlačítku.',
  d_badge:'Malá pilulka v rohu fotky.',d_overlay:'Obrázek přes fotku — podle stavu, podmínky nebo pohybu.',d_group:'Prvky, které se ukazují a skrývají spolu.',
  d_room:'Místnost: její jméno, oblast v Home Assistantu a fotka.',d_ovpage:'Stránka přehledu: dlaždice místností, hlavička, boční karty a dok.',
  d_fppage:'Stránka s půdorysem; místnosti, dveře a značky se kreslí na plátně.',d_global:'Co dostane každá místnost, která nemá vlastní.',
  d_card:'Fotka karty. Prvky na obrázku najdeš v seznamu vlevo.',d_section:'Panel, který se otevře z ikony nebo z doku přehledu.',
  d_nav:'Pruh, kterým se přepínají místnosti — vzhled, čipy a miniatury.',d_heating:'Ovladač topení: jeho místnosti, rychlé nastavení, panel domu a záznam pro adminy.',
  d_lights:'Řada pilulek světel vedle obrázku.',d_tile:'Jak vypadá dlaždice této místnosti na přehledu a co udělá ťuknutí na ni.',
  d_p_image:'Fotka podle stavu nebo počasí, filtry podle denní doby a co udělá ťuknutí na fotku.',d_p_cards:'Karty Home Assistantu nad a pod obrázkem.',
  d_p_strip:'Tato místnost v pruhu místností: skrytá, vlastní miniatura, její čipy.',d_p_layout:'Řádky, sloupce a oblasti pro každou orientaci; rámeček obrázku.',
  d_p_behaviour:'Sledování přítomnosti, místnost v adrese, vibrace a efekty obrázku.',d_p_ha:'Klíče pro dashboard (mřížka, rozvržení pohledu, card_mod) a id karty.',
  d_ov_grid:'Které místnosti mají dlaždici, kolik sloupců a co dlaždice ukazuje.',d_ov_header:'Řada nahoře: pilulky (počasí, kotel…) a karty.',
  d_ov_sides:'Karty vedle dlaždic, vlevo a vpravo.',d_ov_dock:'Tlačítka dole — panely z půdorysu (topení, úklid, světla) a panely sekcí — a signály na dlaždicích (přítomnost, pozornost, vysavač).',
  d_ov_look:'Pozadí stránky, mezery a přechod do místnosti.',
  g_shows:'Čím se řídí',g_look:'Vzhled',g_control:'Ovladač vedle obrázku',g_links:'Propojení',g_calib:'Kalibrace (den / noc)',g_photo:'Fotka',
  g_strip:'V pruhu místností',g_frame:'Rámeček obrázku',g_presence:'Sledování přítomnosti',g_feedback:'Odezva',g_image_fx:'Efekty obrázku',
  g_hc_rooms:'Místnosti',g_hc_quick:'Rychlé nastavení',g_hc_simple:'Rychlý režim',g_hc_house:'Panel domu',g_hc_admin:'Administrace',g_hc_strategy:'Strategie (výstupní teplota)',
  g_lc_lights:'Světla',g_lc_lux:'Podle světla v místnosti',
  g_ov_grid:'Dlaždice místností',g_ov_status:'Počasí a stav domu',d_ov_status:'Počasí, které kreslí sama karta, a řádky o tom, jak se domu daří. Na široké obrazovce v levém sloupci, na telefonu nahoře.',
  ovn_intro:'Nový přehled ukáže každou místnost celou, jméno a teplotu pod fotkou a vedle počasí a stav domu. Karta počasí, karty z pruhu místností a pilulka počasí z téhle stránky odejdou, ostatní zůstane. Zpět vrátí původní podobu.',ovn_use:'Použít nový přehled',
  ovr_heating:'Topení',ovr_hot_water:'Teplá voda',ovr_tariff:'Tarif',ovr_appliances:'Spotřebiče',ovr_vacuums:'Vysavače',ovr_dehumidifiers:'Vysoušeče',ovr_battery:'Slabé baterie',ovr_updates:'Aktualizace',
g_ov_header:'Hlavička',g_ov_sides:'Boční karty',g_ov_dock:'Dok a signály',g_ov_look:'Vzhled',
  st_intro:'Je výstupní teplota kotle správně? Karta sleduje, kolik která místnost topí, a řekne, kdy ji snížit a kdy zvýšit. Co k tomu potřebuje, založí jedno tlačítko.',
  st_use:'Použít strategii topení',st_repair:'Opravit nastavení',st_broken:'Něco, co strategie potřebuje, chybí (kalendář deníku nebo výstupní teplota). Tlačítko to znovu najde nebo založí.',
  st_ready:'Nastaveno: deník {j}, výstupní teplota {f}. Verdikt je v administraci topení, záložka Strategie.',
  st_title:'Použít strategii topení',st_body:'Karta založí kalendář deníku (zapisuje se do něj každá změna kotle) a helper pro výstupní teplotu kotle. Co už existuje, použije znovu.',
  st_body2:'Když tvůj kotel výstupní teplotu hlásí sám, vyber místo toho jeho entitu — helper se pak nezakládá.',
  st_flow_now:'Výstupní teplota kotle teď (°C)',st_flow_ent:'…nebo vlastní entita kotle',st_create:'Nastavit',st_need:'Zadej výstupní teplotu, nebo vyber entitu kotle.',
  st_working:'Nastavuji…',st_failed:'Nepovedlo se: {e}',st_err_cal:'Kalendář deníku se nepodařilo založit (Místní kalendář).',st_j_base:'Kotel · výstup {v} °C (výchozí stav)',
  st_more:'Průtokoměry, analýza a oprava…',st_body3:'Volitelné, pro záložku Analýza: elektroměr kotle nakreslí energetický podpis bytu, předpověď počasí varuje před mrazem.',st_energy:'Energie kotle (kWh)',st_fc:'Předpověď počasí',st_fm:'Průtokoměry na rozdělovači',st_fm_x:'Zaškrtni okruhy, jejichž průtokoměr odečítáš, a zadej, co teď ukazuje. Každý dostane helper (l/min).',st_j_fm:'Rozdělovač · {r} {v} l/min (výchozí stav)',
  cv_strip:'Pruh místností',cv_lights:'Pilulky světel',cv_cards:'Karty nad / pod',cv_blind:'Ovladač rolety',cv_card:'Karta — otevře se ve vlastním editoru',
};
// ---- Field labels and hints (7.7.0) ---------------------------------------------------------
// What a form field is called, in words, and a one-line hint where the name alone does not say
// what it does. 'Label|hint'. A 'schema.key' entry wins over the key alone (the same key can mean
// another thing in another object). English lists only what reads better than the key itself;
// a key without an entry shows its name in words (rsLabel).
const RS_FIELD_TXT={
en:{
  z_index:'Z-index|Higher is in front',hold_delay:'Hold delay (ms)',
  area_match:'Home Assistant area|The room\'s devices and the wizard come from these areas',
  base_image:'Photo|URL of the picture (/local/… for files in config/www)',base_camera:'Live camera|Shown instead of the photo',
  camera_refresh:'Camera refresh (s)',base_image_conditions:'Photo by state|Another picture while a condition holds',
  weather_overlay:'Weather on the photo|Rain, snow, fog and lightning from a weather entity',filter_conditions:'Filters by state|Darken or tint the photo while a condition holds',
  brightness_model:'Filters by brightness|The filter follows a sensor (e.g. the sun or a lux sensor)',
  hide:'Leave out|portrait: on a phone · landscape: on a tablet and a PC · always. Not in the strip, on the overview or in the swipe; its picture can still be used in a status row',nav_hidden:'Hide from the room strip',nav_mini:'Show in the mini|Whether this shows in the room\'s live thumbnail',weather_nav_mini:'Weather in the mini',
  chips:'Chips|Small values on the room\'s thumbnail (temperature, humidity…)',
  layout:'Layout|Rows, columns and regions; different for portrait and landscape',lock_aspect:'Lock the aspect|The image keeps this ratio when the height changes',
  image_fit:'Image fit|cover fills the frame, contain shows all of it',filter_transition:'Filter transition|How fast the photo changes its filter',
  room_entity:'Presence sensor|Its state is the room you are in; the card switches there',room_state_entity:'Room state sensor',
  follow_mode:'Follow|always: the card switches to your room · overview: your room is the big one on the overview, the card does not switch · initial: only when it opens · manual: never',follow_wait:'A new room has to last (s)|So long you have to be in a room before it becomes the big one. Longer = a position that jumps does not show; 0 = at once',follow_hold:'Pause after a switch by hand (s)|After you switch rooms by hand the card waits this long before it follows again',
  follow_hold_ov:'Pause after a touch (s)|After a touch the big room stays this long, so nothing moves under your finger; 0 = no pause',
  url_sync:'Room in the address|#room=… in the URL, bookmarks and Back work',zoom:'Pinch to zoom',parallax:'Parallax|A slight tilt with the pointer or the device',
  haptic:'Vibrate on tap',hold_feedback:'Hold ring|The ring that fills while you hold',hold_color:'Hold ring colour',
  card_id:'Card id|Finds the card in the dashboard and keeps its history',grid_options:'Grid options|Size in a sections dashboard',view_layout:'View layout|Placement in a layout-card view',card_mod:'card_mod',
  test_mode:'Edit mode (legacy)|The old on-dashboard editing; the studio replaces it',
  light_controls:'Light pills',cards_above:'Cards above the image',cards_below:'Cards below the image',tap_action:'Tap',hold_action:'Hold',double_tap_action:'Double tap',
  section:'Section|This element is also a tile in that section\'s panel',tile:'Tile in the section|How it looks in the panel (name, state, quick buttons)',
  visible:'Visible',visible_conditions:'Visible when|Shown only while the conditions hold',visible_template:'Visible by template',
  fade:'Fade in / out',slide:'Slide in / out',group:'Group|Shows and hides with its group',
  'blind.attribute':'Attribute|current_position by default',
  'blind.control':'Control|Buttons, slider and presets beside the image',
  film:'Film on the screen|A film runs on it while the condition holds and the screen is down','blindFilm.when':'Runs when|For example the projector is on','blindFilm.player':'Picture of what plays|A media player or an image entity. With several, the one that plays is shown.','blindFilm.image':'Picture instead of the drawn film|May be animated','blindScreen.slat_color':'Cloth colour','blindScreen.gap_color':'Edge colour','blindFilm.light':'Light around the screen|How strongly the film lights its surroundings; 0 turns the light off',clip_path:'Visible part|CSS clip-path in % of the screen, e.g. polygon(…): what stands in front of it on the photo stays in front',
  travel:'Travel time (s)|For a cover that reports no position: how long it takes from one end to the other. The picture then moves as long',
  top_offset:'Top offset',shift_turns:'Slat turns',shift_start:'Shift start',shift_snap:'Shift snap',shift_legacy:'Legacy shift (before 6.1)',
  'gauge.target':'Target|A value or an entity drawn as a mark',
  'heating.quick':'Quick temperatures|The buttons beside the target (°C)','heating.step':'Step (°C)|− / + change the target by this much',
  'heating.range':'Ruler range (°C)|The lowest and the highest on the ruler','heating.durations':'How long|The duration buttons',
  'heating.evening':'Evening at|"Until the evening" ends then','heating.morning':'Morning at|"Until the morning" ends then',
  'heating.rooms':'Rooms|One per thermostat; each can change the quick temperatures, the step and the range',
  'heating.central_mode':'Central mode|VTherm\'s central mode select — found by itself; off hides it','heating.water_heater':'Water heater',
  'heating.boiler':'Heater|VTherm\'s central heater sensor — found by itself; off hides it','heating.tariff':'Tariff (HDO)|High / low tariff','hcTariff.blocks_heating':'Heater has no power in the high tariff|The heating then waits for the low tariff although the thermostats stay on; the pause shows everywhere and counts as time without heating',
  'heating.heater_alert':'Heater alert|Called but not heating: a red strip on the overview, the plan and the heating panel',
  'heating.supply':'Main supply|Sensors shown in the house panel, one row each',
  'heating.simple':'Quick mode (B)|never · on phones (under 600 px) · always','heating.normal':'Usual temperature (°C)|The quick mode\'s "usual"',
  'heating.guard':'Guarding temperature (°C)|"No heating, only guarding"','heating.away':'"We are leaving" button|Frost protection for the whole home',
  'heating.admin':'Administration|Settings check and event log for admins','heating.log':'Event log',
  'heating.failure_detection':'Heating failure detection|Off = VTherm\'s detection is off on purpose; the settings check only notes it',
  'hcRoom.climate':'Thermostat','hcRoom.normal':'Usual temperature (°C)',
  'heating.strategy':'Heating strategy|Is the heater\'s flow temperature right — the verdict is in the administration',
  'hcStrategy.flow':'Flow temperature|A helper you set by hand, or the heater\'s own sensor','hcStrategy.journal':'Journal|A local calendar: every change of the heater',
  'hcStrategy.outdoor':'Outdoor temperature|For the average beside the verdict; empty = what VTherm shows now','hcStrategy.blocked':'Heating not allowed while|VTherm\'s central mode is Stopped (found by itself); off = the whole day counts',
  'hcStrategy.rooms':'Rooms|Role (evaluated: decides the verdict · passive: measured only · excluded) and the loop\'s flowmeter','hcStratRoom.role':'Role','hcStratRoom.flowmeter':'Flowmeter (l/min)|A helper with what the loop\'s flowmeter on the manifold shows',
  'hcStrategy.lower_below':'Lower below (%)|The bottleneck heats less of the allowed time and every room holds its target','hcStrategy.ideal_to':'Ideal up to (%)',
  'hcStrategy.raise_above':'Raise above (%)|…and the bottleneck is below its target','hcStrategy.tolerance':'Holds its target within (°C)|How far below the target still counts as holding it',
  'hcStrategy.settle_days':'Wait after a change (days)|The floor settles and the thermostats relearn','hcStrategy.step_lower':'Lower by (°C)','hcStrategy.step_raise':'Raise by (°C)',
  'hcStrategy.energy':'Heater energy (kWh)|An energy sensor with long-term statistics — the energy signature in the Analysis tab','hcStrategy.forecast':'Weather forecast|A weather entity — the frost outlook',
  'hcStrategy.frost_delta':'Warn of frost colder by (°C)|Than the outdoor temperature the setting was confirmed at','hcStrategy.signature_days':'Reliable signature after (days)',
  'hcBlocked.entity':'Entity','hcBlocked.state':'State that stops the heating',
  'hcLog.cooking':'Cooking|Sensors that say someone cooks (they explain a peak)','hcLog.overload':'Overload|Sensors of an overloaded supply',
  'hcLog.phases':'Main supply phases|The three phase currents','hcLog.boiler_phases':'Heater phases|The heater\'s three phase currents',
  'hcLog.breaker':'Main breaker (A)','hcLog.boiler_amps':'Heater current (A)|Its full power per phase','hcLog.days':'Days',
  'lightControls.all':'Bulb for the whole room|At the start of the strip: tap on / off, drag, hold for moods','lightControls.adaptive':'Adaptive Lighting|Its main switch. The strip then marks what is automatic and can give a light back','lightControls.hold':'Hold opens','lightControls.warmth':'Up / down sets the warmth',
  'lightControls.presets':'Colours to pick from|Kelvin (2700) or a colour (#ff8a5c). Empty = nine ready ones','lightControls.moods':'Moods|Empty = the built-in ones. Your own are easiest to save from the bulb on the card',
  'lightAll.entity':'Group|Switched as one; empty = the lights of the strip','lightAll.name':'Name','lightAll.icon':'Icon','lightMood.base':'Built-in mood','lightMood.name':'Name','lightMood.lights':'Lights|light.x: {brightness: 40, kelvin: 2700} or {brightness: 40, color: "#ff8a5c"} or "off"',
  'lightControls.entities':'Lights','lightControls.lux_sensor':'Lux sensor|The pills\' colour follows the light in the room','lightControls.lux_max':'Lux for full',
  'lightControls.color_low':'Colour in the dark','lightControls.color_high':'Colour in full light','lightControls.bg_off':'Background when off',
  idle_return:'Return to the overview (s)|After so many seconds without a touch; empty = never. Can differ for portrait and landscape',idle_room:'Return to another room|Empty = the overview page','sharedAction.do':'Action','sharedAction.id':'Id|Places that use it follow a rename','sharedAction.name':'Name',actions:'Shared actions',
  'overview.weather':'Weather|Drawn by the card itself','overview.status':'State of the home','ovStatus.rows':'Rows',
  'ovGrid.photo':'Photos|crop: the tile is filled, edges are cut · whole: the entire photo is visible','ovGrid.labels':'Labels|under: below the photo · over: on it. Can differ for portrait and landscape',
  'ovGrid.chips_max':'Buttons on a tile|Empty = 3 on a phone, 4 in landscape; 3 on both when your room is the big one, which shows all of its own (up to 8)','overviewTile.chips':'Buttons|The order counts: the first ones are always on the tile, the rest shows only while you are in the room (follow: overview)',
  'ovGrid.columns':'Columns|With whole photos: empty = as many as show the photos biggest',
  'ovWeather.forecast':'Days of forecast|0 hides them','ovWeather.sky':'Moving sky','ovWeather.humidity':'Humidity outside|The weather\'s own; or a sensor outside',
  'ovRow.picture':'Picture of a room|The row shows the picture of this room (e.g. the floor plan with the heating) beside its words','ovRow.chart':'Chart|Water and numbers: the last 24 hours · tariff: today · appliances: the progress · vacuums: the rooms that wait longest, or the time left. In landscape and in the panel on a phone','ovRow.schedule':'Today\'s switching times|An entity with them in an attribute (periods_today of PRE Distribuce); without it the chart shows only what was and the next change','ovRow.overdue_days':'Clean at least every (days)|A room that waits longer turns orange','ovAppl.progress':'Progress|A sensor in %','ovRow.show':'Show|always · active: only while it has something to report','ovRow.name':'Title|Text or a template; an empty result hides the row','ovRow.text':'Second line|Text or a template',
  'ovRow.active_state':'Active state|The state that counts as active','ovRow.active_entity':'Heats now|A sensor that is on while the water heats','ovRow.ready':'Ready at|A sensor with the time the water is ready',
  'ovRow.low_ends':'Low tariff ends|A sensor with the time','ovRow.high_ends':'High tariff ends|A sensor with the time','ovRow.high_state':'State of the high tariff',
  'ovRow.below':'Report below (%)','ovRow.exclude':'Leave out|Entity ids','ovRow.entities':'Entities|Empty = found by the card','ovAppl.remaining':'Time left|A sensor with the time left or the finish time',
  // 8.10.0
  'ovRow.task':'A task|A card of its own above the other rows: something to do','ovRow.section':'Panel|The section with the dehumidifiers; empty = the first one',
  'ovPageDock.items':'Items|The dock as a list in this order, with a picture and a condition each. Replaces the lists of panels and sections','ovDockItem.section':'Opens a section','ovDockItem.lens':'Or a panel of the floor plan','ovDockItem.image':'Picture','ovDockItem.image_active':'Picture while it runs|May be animated; it is loaded when it is first needed',
  'ovDockItem.media':'Screens|phone: under 600 px on its shorter side · large: tablets and computers, held either way · portrait and landscape go by the shape. For another order or picture on a phone, list the item twice','ovDockItem.visible':'Show when|Empty = always','ovDockItem.active':'Runs when|Empty = found by the card: a dehumidifier or a tile is on, a room is heating','ovDockItem.attention':'Dot when|Empty = a dehumidifier has a task',
  'section.air':'Dehumidifiers|A wide panel with a card per room instead of tiles','airPanel.rooms':'Rooms','airPanel.start_above':'Starts above (%)|What your automation uses; the card only shows it','airPanel.stop_below':'Stops below (%)|What your automation uses','airPanel.window':'Window|While it is open nothing dries',
  'airPanel.quiet_from':'Quiet from|input_datetime','airPanel.quiet_to':'Quiet to|input_datetime','airPanel.hours':'Hours to choose from|For the button For a time','airRoom.entity':'Dehumidifier','airRoom.humidity':'Humidity|A sensor in the room; empty = the dehumidifier\'s own','airRoom.power':'Power|A measuring plug; shown beside the state','pcPanel.screens_title':'Heading of the switches|Empty = Screens','airRoom.image':'Picture','airRoom.image_active':'Picture while it dries',
  'airRoom.timer':'Timer|A timer helper for running for a time; the automation must leave the dehumidifier on while it runs. Empty = only the button Turn on','airRoom.quiet':'Quiet time|A switch: the quiet time applies to this room','airRoom.tank':'Tank full','airRoom.filter':'Clean the filter','airRoom.filter_note':'How to reset the filter light|The last step of the instructions','airRoom.defrost':'Defrosting','airRoom.fault':'Fault|A sensor; its attribute description says which',
  'ovPageDock.place':'Place|bottom: under the page · side: in the left column on a wide screen','ovPageDock.labels':'Names under the icons',language:'Language|The card\'s own words: cs or en; empty = Home Assistant\'s',
  'overviewTile.focus':'Focus|Which part of the photo the tile shows','overviewTile.hidden':'Hide the tile',
  'nav.position':'Position|Where the strip sits — the Studio moves it in the layout (Whole card → Layout)',
  'nav.live':'Live thumbnails|off · composite · full · custom','nav.wheel':'Mouse wheel switches rooms','nav.follow_button':'Follow button',
  'nav.status':'State of the home|One tile at the end of the strip: the main row of the overview\'s status and how many others have something to say; a tap opens all of them','navStatus.main':'Main row|tariff, heating, hot_water, appliances… or an entity of the overview\'s rows',
  'fpPage.strip':'Room strip|Off: the plan takes the whole card','floorplan.strip':'Room strip',
  'nav.dim_inactive':'Dim the other rooms','nav.cards_position':'Cards position|side or below','nav.mobile_height':'Height on a phone',
  // 8.11.0
  'airRoom.dry_mode':'Program that dries|Chosen when it is started for a time, or when the current one only cleans the air','airRoom.controls':'More controls|Speed, swing, sleep, lock… in the settings of the dehumidifier; its programs and the target are there by themselves','devControl.entity':'Entity|fan, select, number, switch or lock',
  'section.water':'Water|A wide panel for the water heater and the boiler instead of tiles','waterPanel.heater':'Water heater','waterPanel.boiler':'Boiler of the heating',
  'waterHeater.entity':'Water heater|water_heater','waterHeater.heating':'It heats|A binary sensor','waterHeater.ready':'Ready at|A sensor with the time','waterHeater.energy_today':'Energy today|kWh','waterHeater.errors':'Errors|Their number, or a binary sensor','waterHeater.image':'Picture','waterHeater.image_active':'Picture while it heats',
  'waterHeater.boost':'Heat now to (°)|Empty = no such button','waterHeater.rest':'Target when it stops (°)|Empty = the lowest one','waterHeater.until':'How long a target of yours lasts|tariff: an automation sets it again when the tariff changes; the panel says so','waterHeater.info':'More rows|A name and a value each, templates work','waterHeater.more':'Button for more|What it opens, for example another page',
  'waterInfo.name':'Name','waterInfo.value':'Value|A template; empty = the row is not shown','waterBoiler.active':'It heats|Empty = the heating\'s own boiler sensor','waterBoiler.power':'Power now','waterBoiler.energy_today':'Energy today|kWh','waterBoiler.energy':'Energy meter|A counter with long-term statistics: the picture of the hours','waterBoiler.image':'Picture','waterBoiler.image_active':'Picture while it heats',
  // 8.14.0
  'section.weather':'Weather|A wide panel with the forecast instead of tiles','section.wide':'Wide panel|The card of this section across the whole width',
  'weatherPanel.entity':'Weather|Empty = the first one there is','weatherPanel.days':'Days|How many of the coming ones','weatherPanel.text':'A text of yours|A template, for example a written forecast','weatherPanel.warning':'Warning|A template; shown on top while it returns something','weatherPanel.info':'More rows|A name and a value each, templates work','weatherPanel.more':'Button for more|What it opens',
  // 8.13.0
  // 8.16.0
  'section.charger':'Charger|A wide panel for a plug with a meter that things are charged from','cgPanel.switch':'Plug|Turned on and off in the panel','cgPanel.power':'Power','cgPanel.energy':'Energy counter|For the chart of the last 14 days','cgPanel.above':'Charges above (W)|Chargers take a little also with nothing on them','cgPanel.until':'Switched by|tariff: an automation turns it on and off by the tariff, and the panel says when','cgPanel.name':'Name','cgPanel.icon':'Icon','cgPanel.image':'Picture','cgPanel.image_active':'Picture while it charges','cgPanel.info':'More rows|A name and a value each, templates work','cgPanel.more':'Button for more|What it opens',
  'section.arrivals':'Arrivals|A wide panel for a door lock instead of tiles','arrPanel.log':'What the lock reports|An event, a lock or a sensor for each way of unlocking','arrPanel.count':'Unlocks in the list','arrPanel.days':'Days back|As long as the history in Home Assistant goes','arrPanel.lock':'Lock|Only when it reports whether it is locked','arrPanel.battery':'Battery','arrPanel.info':'More facts','arrPanel.more':'More button','arrLog.entity':'Entity','arrLog.how':'How','arrLog.who':'Names|The number of a card, a fingerprint or a code, and whose it is','section.computer':'Computer|A wide panel for a computer instead of tiles','pcPanel.name':'Name','pcPanel.icon':'Icon','pcPanel.image':'Picture, off','pcPanel.image_active':'Picture, on','pcPanel.power':'Power|A measuring plug; it says whether the computer runs','pcPanel.on_above':'Runs above (W)','pcPanel.energy':'Energy counter|For the chart of the last 14 days','pcPanel.turn_on':'Turns it on|A Wake-on-LAN button, a script or a switch','pcPanel.turn_off':'Shuts it down|A button of the agent in the computer, a script or a switch','pcPanel.since':'Started at|A sensor with the time of the last start','pcPanel.load':'Load|Sensors in %','pcPanel.screens':'Screens','pcPanel.disks':'Disks|Sensors of free space','pcPanel.buttons':'More buttons|Shown while it runs','pcPanel.info':'More rows|A name and a value each, templates work','pcPanel.more':'Button for more|What it opens',
  'pcScreen.entity':'Switch','pcScreen.name':'Name','pcScreen.power':'Power',
  'section.cleaning':'Cleaning|A wide panel with the rooms, the plan and the vacuums instead of tiles','cleanPanel.vacuums':'Vacuums|Empty = the vacuums of the floor plan','cleanPanel.more':'Button for the map|Empty = the vacuums\' dashboard of the floor plan',
  'cleanVacuum.entity':'Vacuum|An AnyVac map sensor or a vacuum','cleanVacuum.id':'Id|open-section can open it by this','cleanVacuum.name':'Name','cleanVacuum.image':'Picture','cleanVacuum.image_active':'Picture while it cleans','cleanVacuum.parts':'Parts that wear|Empty = found on the vacuum\'s device','cleanVacuum.info':'Rows beside the picture','cleanVacuum.controls':'More options|Volume, do not disturb…','cleanVacuum.more':'Button for more|What it opens',
  'cleanPart.entity':'Time left|A sensor','cleanPart.name':'Name','cleanPart.life':'Life (hours)','cleanPart.reset':'Button that starts it again',
  // 8.12.0
  'section.appliances':'Appliances|A wide panel with programs and a time line instead of tiles','applPanel.items':'Appliances','appliance.state':'State|The sensor with run, ready, finished…','appliance.active_state':'Running when|Empty = run, cooking, on…','appliance.power':'Power switch','appliance.door':'Door','appliance.remote':'Remote start allowed',
  'appliance.image':'Picture','appliance.image_active':'Picture while it runs','appliance.phase':'What it is doing|A sensor: washing, rinsing, drying…','appliance.image_dry':'Picture while it dries','appliance.image_open':'Picture with the door open','appliance.text':'A sentence more|Templates work','appliance.remaining':'Time left','appliance.progress':'Progress (%)','appliance.duration':'Length of the chosen program|Empty = the time left before the start','appliance.finish':'Finishes in|Used while a delayed start waits',
  'appliance.program':'Chosen program|A select','appliance.programs':'Programs','appliance.modes':'When to start|now, cheap, all, time','appliance.mode':'Remembered choice|An input_select with Now, Good value, All cheap','appliance.start':'Script that starts it|It gets minutes, at and mode','appliance.cancel':'Script that cancels the start','appliance.waiting':'Waits for its time|Empty = the state says delayedstart','appliance.planned':'Planned start|input_datetime',
  'appliance.autostart':'Closing the door starts it|An automation of yours does it by the chosen mode','appliance.info':'Rows beside the picture','appliance.controls':'More options|Temperature, spin speed…','appliance.more':'Button for more|What it opens',
  'applProgram.name':'Name','applProgram.option':'Option of the select','applProgram.length':'Length (min)|Empty = what the appliance says','applProgram.heat':'Heating done after (min)|From the start: this much has to be in the low tariff. Empty = the whole program','applProgram.note':'Where the length comes from','applProgram.action':'Choose it with|Instead of the select, for example a script with a temperature','applProgram.active':'Chosen when|When the option alone does not tell',
  // 7.8.0: cleaning
  'fpRoom.area':'Home Assistant area|Cleans this room without AnyVac (vacuum.clean_area); empty = the area of the same name',
  'fpRoom.anyvac_room':'AnyVac room|Set by the import from AnyVac',clean_mode:'Cleaning mode|What a hold on a room starts: vacuum, mop or both',
  clean_dashboard:'Vacuums dashboard|A button in the cleaning panel opens it, e.g. /dashboard-various/vacuum (AnyVac\'s card)',
},
cs:{
  // general
  id:'Id',name:'Název',title:'Název',subtitle:'Podnadpis',icon:'Ikona',type:'Typ',entity:'Entita',entity_id:'Entita',entities:'Entity',attribute:'Atribut|Místo stavu entity tento atribut',
  template:'Šablona|Jinja šablona Home Assistantu',text:'Text',prefix:'Před hodnotou',suffix:'Za hodnotou',unit:'Jednotka',decimals:'Desetinná místa',
  format:'Formát',unavailable_text:'Text, když není k dispozici',value:'Hodnota',state:'Stav',state_not:'Stav není',condition:'Podmínka',conditions:'Podmínky',
  and:'A zároveň',or:'Nebo',then:'Pak',else:'Jinak',operator:'Operátor',min:'Minimum',max:'Maximum',min_value:'Nejmenší hodnota',max_value:'Největší hodnota',
  min_input:'Nejmenší vstup',max_input:'Největší vstup',step:'Krok',range:'Rozsah',data:'Data',content:'Obsah',card:'Karta|Konfigurace karty Home Assistantu',
  cards:'Karty',items:'Položky',label:'Popisek',label_template:'Popisek šablonou',hidden:'Skrýt',source:'Zdroj',domain:'Doména',
  // position & size
  top:'Shora',left:'Zleva',bottom:'Zdola',right:'Zprava',width:'Šířka',height:'Výška',size:'Velikost',z_index:'Vrstva (z-index)|Vyšší je vpředu',
  position:'Umístění',at:'Poloha',x:'X',y:'Y',rotate:'Otočení',rotation:'Otočení',scale:'Měřítko',margin:'Okraj',padding:'Vnitřní okraj',gap:'Mezera',
  align:'Zarovnání',overflow:'Přetečení',row:'Řádek',col:'Sloupec',rows:'Řádky',columns:'Sloupce',min_height:'Nejmenší výška',max_height:'Největší výška',
  width_px:'Šířka (px)',height_px:'Výška (px)',
  // actions & visibility
  tap_action:'Ťuknutí',hold_action:'Podržení',double_tap_action:'Dvojité ťuknutí',hold_delay:'Prodleva podržení (ms)',action:'Akce',
  navigation_path:'Cesta',navigation_replace:'Nahradit v historii',url_path:'Adresa',new_tab:'Nová karta prohlížeče',service:'Služba',service_data:'Data služby',
  perform_action:'Akce',confirmation:'Potvrzení',
  visible:'Viditelné',visible_conditions:'Vidět, když|Ukáže se jen při splnění podmínek',visible_template:'Vidět podle šablony',fade:'Prolnutí',slide:'Vysunutí',
  group:'Skupina|Ukazuje se a skrývá se svou skupinou',groups:'Skupiny',grouping_code:'Kód skupiny',
  section:'Sekce|Prvek je zároveň dlaždicí v panelu té sekce',tile:'Dlaždice v sekci|Jak vypadá v panelu (název, stav, rychlá tlačítka)',
  nav_mini:'V miniatuře|Zda se ukáže v živé miniatuře místnosti',
  // look
  color:'Barva',background:'Pozadí',border_radius:'Zaoblení rohů',opacity:'Průhlednost',filter:'Filtr',blend:'Míchání|Jak se světlo mísí s fotkou',
  animation:'Animace',animation_color:'Barva animace',animation_speed:'Rychlost animace',transition:'Přechod',transition_duration:'Délka přechodu',
  color_gradient:'Barevný přechod|Barva podle hodnoty',font_size:'Velikost písma',font_weight:'Tloušťka písma',font_family:'Písmo',text_shadow:'Stín textu',
  style:'Styl',theme:'Motiv',theme_by:'Motiv podle',dark:'Tmavý',orientation:'Orientace',arc:'Oblouk',thickness:'Tloušťka',target:'Cíl|Hodnota nebo entita vyznačená ryskou',
  target_color:'Barva cíle',alert_conditions:'Upozornění, když',chip:'Jako čip|Kulaté skleněné pozadí',section_status:'Stav sekce|Ikona ukazuje, že v sekci něco běží',
  icon_color:'Barva ikony',icon_animation:'Animace ikony',shape:'Tvar',angle:'Úhel',intensity:'Síla',falloff:'Útlum|soft přirozený · tight malé jádro · wide slabé po celé místnosti',
  fallback_color:'Náhradní barva|Když světlo barvu nehlásí',min_brightness:'Nejmenší jas',anchor:'Ukotvení|corner = Shora/Zleva je levý horní roh',
  color_from:'Barva ze světla',transform:'Pohyb|Obrázek se posouvá, otáčí nebo točí podle entity',state_images:'Obrázky podle stavu',image:'Obrázek',
  image_ratio:'Poměr stran obrázku',overrides:'Přepsání',
  // zone / slider
  slider:'Posuvník|Zóna funguje jako posuvník (jas, poloha…)',direction:'Směr',live:'Naživo',invert:'Obrátit',
  // blind
  blind_type:'Druh rolety',slat_color:'Barva lamel',slat_count:'Počet lamel',slat_gap:'Mezera lamel',slat_width:'Šířka lamel',gap_color:'Barva mezer',
  film:'Film na plátně|Běží na něm film, dokud platí podmínka a plátno je dole','blindFilm.when':'Běží, když|Třeba když je projektor zapnutý','blindFilm.player':'Obrázek toho, co hraje|Přehrávač médií nebo obrázková entita. Když jich je víc, ukáže se ta, která právě hraje.','blindFilm.image':'Obrázek místo kresleného filmu|Může být animovaný','blindScreen.slat_color':'Barva plátna','blindScreen.gap_color':'Barva okrajů','blindFilm.light':'Světlo kolem plátna|Jak silně film osvětluje okolí; 0 světlo vypne',clip_path:'Viditelná část|CSS clip-path v % plátna, např. polygon(…): co na fotce stojí před plátnem, zůstane před ním',
  travel:'Doba jízdy (s)|Pro roletu nebo plátno bez hlášené polohy: jak dlouho jede z kraje na kraj. Obrázek pak jede stejně dlouho',
  top_offset:'Odsazení shora',shift_turns:'Otáčky natočení lamel',shift_start:'Začátek natočení',shift_snap:'Přichycení natočení',shift_legacy:'Staré natočení (před 6.1)',
  control:'Ovladač|Tlačítka, posuvník a předvolby vedle obrázku',placement:'Umístění',presets:'Předvolby',buttons:'Tlačítka',
  'blind.attribute':'Atribut|Výchozí je current_position',
  // vacuum, badge, element
  vacuums:'Vysavače',vacuum:'Vysavač',
  // room & photo
  area_match:'Oblast v Home Assistantu|Z ní bere průvodce zařízení místnosti',base_image:'Fotka|Adresa obrázku (/local/… pro soubory v config/www)',
  base_camera:'Živá kamera|Ukáže se místo fotky',camera_refresh:'Obnovení kamery (s)',base_image_conditions:'Fotka podle stavu|Jiný obrázek, dokud platí podmínka',
  weather_overlay:'Počasí na fotce|Déšť, sníh, mlha a blesky podle entity počasí',filter_conditions:'Filtry podle stavu|Ztmavení nebo zabarvení fotky, dokud platí podmínka',
  brightness_model:'Filtry podle jasu|Filtr sleduje senzor (třeba slunce nebo luxmetr)',filter_gradient:'Přechod filtrů',
  overlays:'Překryvné obrázky',zones:'Zóny',badges:'Odznaky',elements:'Vložené karty',icons:'Ikony',labels:'Popisky',gauges:'Ukazatele',
  vacuum_widgets:'Vysavače',glows:'Záře světel',blinds:'Rolety',light_controls:'Pilulky světel',cards_above:'Karty nad obrázkem',cards_below:'Karty pod obrázkem',
  above:'Nad',below:'Pod',
  hide:'Vynechat|portrait: na telefonu (na výšku) · landscape: na tabletu a PC (na šířku) · always: všude. Nebude v pruhu, na Přehledu ani při swipu; její obrázek může dál ukazovat řádek stavu',nav_hidden:'Skrýt z pruhu místností',weather_nav_mini:'Počasí v miniatuře',chips:'Čipy|Malé hodnoty na miniatuře místnosti (teplota, vlhkost…)',
  overview:'Stránka přehledu',overview_tile:'Dlaždice na přehledu',floorplan:'Půdorys',
  // card
  card_id:'Id karty|Podle něj Studio najde kartu v dashboardu a drží její historii',layout:'Rozvržení|Řádky, sloupce a oblasti; zvlášť na výšku a na šířku',
  aspect_ratio:'Poměr stran',lock_aspect:'Zamknout poměr stran|Obrázek drží tento poměr, i když se mění výška',image_fit:'Vyplnění obrázku|cover vyplní rámeček, contain ukáže celý obrázek',
  image_align:'Zarovnání obrázku',filter_transition:'Přechod filtrů|Jak rychle fotka mění filtr',rooms:'Místnosti',nav:'Pruh místností',sections:'Sekce',heating:'Topení',
  room_entity:'Senzor přítomnosti|Jeho stav je místnost, kde jsi; karta se tam přepne',room_state_entity:'Senzor stavu místnosti',
  default:'Výchozí',by_browser:'Podle zařízení (browser_mod)',by_user:'Podle uživatele',
  follow_mode:'Sledovat|always: karta se přepne do místnosti, kde jsi · overview: tvoje místnost je na Přehledu nahoře a velká, karta se nepřepíná · initial: jen při otevření · manual: nikdy',follow_wait:'Nová místnost musí vydržet (s)|Tak dlouho musíš v místnosti být, než se ukáže jako velká. Delší čas skryje přeskoky polohy; 0 = hned',follow_hold:'Pauza po ručním přepnutí (s)|Po přepnutí místnosti rukou karta tak dlouho nesleduje',
  follow_hold_ov:'Pauza po dotyku (s)|Po dotyku velká místnost tak dlouho zůstane, aby ti nic neuteklo pod prstem; 0 = bez pauzy',
  url_sync:'Místnost v adrese|#room=… v adrese, záložky a Zpět fungují',test_mode:'Režim úprav (starý)|Úpravy přímo na dashboardu; nahradilo je Studio',
  zoom:'Přiblížení prsty',parallax:'Paralaxa|Jemné naklonění podle ukazatele nebo zařízení',haptic:'Vibrace při ťuknutí',hold_feedback:'Kroužek podržení|Kroužek, který se při podržení plní',
  hold_color:'Barva kroužku podržení',grid_options:'Volby mřížky|Velikost v dashboardu se sekcemi',view_layout:'Rozvržení pohledu|Umístění v pohledu layout-card',card_mod:'card_mod',
  // layout
  threshold:'Práh',breakpoints:'Zlomy',auto_breakpoint:'Automatický zlom',mobile_breakpoint:'Zlom pro telefon',portrait:'Na výšku',landscape:'Na šířku',
  mobile:'Telefon',tablet:'Tablet',desktop:'Počítač',ultrawide:'Široký monitor',place:'Umístění oblastí',nav_cards:'Karty v pruhu',lights:'Pilulky světel',cover:'Ovladač rolet',
  // nav
  'nav.style':'Styl','nav.position':'Umístění|Kde lišta je — Studio ji přesune v rozvržení (Celá karta → Rozvržení)','nav.live':'Živé miniatury|off · composite · full · custom','nav.wheel':'Kolečko myši přepíná místnosti',
  'nav.status':'Stav domácnosti|Jedna dlaždice na konci pruhu: hlavní řádek stavu z Přehledu a kolik dalších má co říct; klepnutí otevře všechny','navStatus.main':'Hlavní řádek|tariff, heating, hot_water, appliances… nebo entita z řádků na Přehledu',
  'fpPage.strip':'Pruh místností|Vypnuto: půdorys zabere celou kartu','floorplan.strip':'Pruh místností',
  'nav.follow_button':'Tlačítko sledování','nav.dim_inactive':'Ztlumit ostatní místnosti','nav.cards_position':'Umístění karet|side vedle · below pod',
  'nav.mobile_height':'Výška na telefonu','nav.mini':'Miniatury',mini:'Miniatury',mobile_height:'Výška na telefonu',cards_position:'Umístění karet',
  wheel:'Kolečko myši',follow_button:'Tlačítko sledování',dim_inactive:'Ztlumit ostatní',width_ref:'Referenční šířka',templates:'Šablony',
  // sections & tiles
  placement_portrait:'Umístění na výšku',backdrop:'Ztmavit pozadí',badge:'Odznak s počtem|auto ukazuje, kolik toho běží',
  tiles:'Dlaždice',quick:'Rychlá tlačítka',progress:'Průběh',progress_always:'Průběh vždy',state_class:'Druh stavu',active_state:'Aktivní stav|Kdy dlaždice „běží“',
  // overview
  header:'Hlavička',grid:'Mřížka',dock:'Dok',signals:'Signály',pill:'Pilulka',media:'Orientace',focus:'Výřez|Kterou část fotky dlaždice ukazuje',show_name:'Ukázat název',
  chips_max:'Nejvíc čipů',info:'Informace',names:'Názvy',fill:'Vyplnit',presence:'Přítomnost',attention:'Pozornost',
  idle_return:'Návrat na Přehled (s)|Po tolika sekundách bez dotyku; prázdné = nikdy. Na výšku a na šířku může být jinak',idle_room:'Vracet se do jiné místnosti|Prázdné = stránka přehledu','sharedAction.do':'Akce','sharedAction.id':'Id|Po přejmenování se místa, která ji používají, upraví sama','sharedAction.name':'Název',actions:'Sdílené akce',
  'overview.weather':'Počasí|Kreslí ho sama karta','overview.status':'Stav domu','ovStatus.rows':'Řádky',status:'Stav domu',weather:'Počasí',
  'ovGrid.photo':'Fotky|crop: dlaždice je plná, okraje se oříznou · whole: je vidět celá fotka','ovGrid.labels':'Popisky|under: pod fotkou · over: na fotce. Na výšku a na šířku může být každé jinak',
  'ovGrid.chips_max':'Tlačítek na dlaždici|Prázdné = 3 na telefonu, 4 na šířku; když je tvoje místnost velká, tak 3 všude a ona sama ukáže všechna svoje (nejvýš 8)',
  'ovGrid.columns':'Sloupce|S celými fotkami: prázdné = tolik, aby byly fotky co největší',
  'ovWeather.forecast':'Dní předpovědi|0 je skryje','ovWeather.sky':'Pohyblivá obloha','ovWeather.humidity':'Venkovní vlhkost|Z počasí; nebo vlastní venkovní senzor',
  'ovRow.picture':'Obrázek z místnosti|Vedle textu řádku se ukáže obrázek téhle místnosti (třeba půdorys s topením)','ovRow.chart':'Graf|Voda a čísla: posledních 24 hodin · tarif: dnešek · spotřebiče: průběh programu · vysavače: místnosti, které čekají nejdéle, nebo zbývající čas. Na šířku a v panelu na telefonu','ovRow.schedule':'Dnešní časy přepnutí|Entita, která je má v atributu (periods_today z PRE Distribuce); bez ní graf ukáže jen to, co bylo, a příští změnu','ovRow.overdue_days':'Uklidit aspoň jednou za (dní)|Místnost, která čeká déle, zoranžoví','ovAppl.progress':'Průběh|Senzor v %','ovRow.show':'Ukázat|always: vždy · active: jen když je co hlásit','ovRow.name':'Titulek|Text nebo šablona; prázdný výsledek řádek skryje','ovRow.text':'Druhý řádek|Text nebo šablona',
  'ovRow.active_state':'Aktivní stav|Stav, který se počítá jako aktivní','ovRow.active_entity':'Právě ohřívá|Senzor, který je zapnutý, když se voda ohřívá','ovRow.ready':'Hotovo v|Senzor s časem, kdy bude voda ohřátá',
  'ovRow.low_ends':'Konec nízkého tarifu|Senzor s časem','ovRow.high_ends':'Konec vysokého tarifu|Senzor s časem','ovRow.high_state':'Stav vysokého tarifu',
  'ovRow.below':'Hlásit pod (%)','ovRow.exclude':'Vynechat|Id entit','ovRow.entities':'Entity|Prázdné = karta je najde sama','ovAppl.remaining':'Zbývající čas|Senzor se zbývajícím časem nebo s časem dokončení',
  // 8.10.0
  'ovRow.task':'Úkol|Vlastní karta nad ostatními řádky: něco je potřeba udělat','ovRow.section':'Panel|Sekce s vysoušeči; prázdné = první taková',
  'ovPageDock.items':'Položky|Dok jako seznam v tomhle pořadí, každá s obrázkem a podmínkou. Nahrazuje seznamy panelů a sekcí','ovDockItem.section':'Otevře sekci','ovDockItem.lens':'Nebo panel z půdorysu','ovDockItem.image':'Obrázek','ovDockItem.image_active':'Obrázek za běhu|Může být animovaný; načte se, až bude poprvé potřeba',
  'ovDockItem.media':'Obrazovky|phone: kratší strana pod 600 px · large: tablet a počítač, na výšku i na šířku · portrait a landscape podle tvaru. Jiné pořadí nebo obrázek na telefonu: položku zapiš dvakrát','ovDockItem.visible':'Ukázat, když|Prázdné = vždy','ovDockItem.active':'Běží, když|Prázdné = karta to pozná: vysoušeč nebo dlaždice běží, místnost topí','ovDockItem.attention':'Tečka, když|Prázdné = vysoušeč má úkol',
  'section.air':'Vysoušeče|Široký panel s kartou pro každou místnost místo dlaždic','airPanel.rooms':'Místnosti','airPanel.start_above':'Zapíná nad (%)|Podle tvé automatizace, karta to jen ukazuje','airPanel.stop_below':'Vypíná pod (%)|Podle tvé automatizace','airPanel.window':'Okno|Dokud je otevřené, nic nesuší',
  'airPanel.quiet_from':'Klid od|input_datetime','airPanel.quiet_to':'Klid do|input_datetime','airPanel.hours':'Hodiny na výběr|Pro tlačítko Na čas','airRoom.entity':'Vysoušeč','airRoom.humidity':'Vlhkost|Čidlo v místnosti; prázdné = čidlo vysoušeče','airRoom.power':'Spotřeba|Měřicí zásuvka; ukáže se vedle stavu','pcPanel.screens_title':'Nadpis přepínačů|Prázdné = Obrazovky','airRoom.image':'Obrázek','airRoom.image_active':'Obrázek při sušení',
  'airRoom.timer':'Časovač|Pomocník typu časovač pro běh na čas; dokud běží, automatizace musí nechat vysoušeč zapnutý. Prázdné = jen tlačítko Zapnout','airRoom.quiet':'Doba klidu|Vypínač: doba klidu platí pro tuhle místnost','airRoom.tank':'Plná nádržka','airRoom.filter':'Vyčistit filtr','airRoom.filter_note':'Jak zhasnout kontrolku filtru|Poslední krok návodu','airRoom.defrost':'Rozmrazování','airRoom.fault':'Porucha|Čidlo; atribut description řekne jaká',
  'ovPageDock.place':'Místo|bottom: pod stránkou · side: na široké obrazovce v levém sloupci','ovPageDock.labels':'Popisky pod ikonami',language:'Jazyk|Vlastní texty karty: cs nebo en; prázdné = podle Home Assistantu',
  'overviewTile.hidden':'Skrýt dlaždici','overviewTile.chips':'Tlačítka|Záleží na pořadí: první jsou na dlaždici vždy, ostatní jen když v místnosti jsi (sledování: overview)',
  // 8.11.0
  'airRoom.dry_mode':'Program, který suší|Zvolí se při spuštění na čas, nebo když ten nastavený jen čistí vzduch','airRoom.controls':'Další ovládání|Intenzita, rozvádění vzduchu, noční režim, zámek… v nastavení vysoušeče; programy a cílová vlhkost tam jsou samy','devControl.entity':'Entita|fan, select, number, switch nebo lock',
  'section.water':'Voda|Široký panel pro bojler a kotel místo dlaždic','waterPanel.heater':'Bojler','waterPanel.boiler':'Kotel topení',
  'waterHeater.entity':'Bojler|water_heater','waterHeater.heating':'Ohřívá|Binární senzor','waterHeater.ready':'Hotovo v|Senzor s časem','waterHeater.energy_today':'Spotřeba dnes|kWh','waterHeater.errors':'Chyby|Jejich počet nebo binární senzor','waterHeater.image':'Obrázek','waterHeater.image_active':'Obrázek při ohřevu',
  'waterHeater.boost':'Ohřát teď na (°)|Prázdné = bez tlačítka','waterHeater.rest':'Cíl po zastavení (°)|Prázdné = nejnižší možný','waterHeater.until':'Jak dlouho platí ruční cíl|tariff: při změně proudu ho zase nastaví automatizace; panel to řekne','waterHeater.info':'Další řádky|Vždy název a hodnota, fungují šablony','waterHeater.more':'Tlačítko pro víc|Co otevře, třeba jinou stránku',
  'waterInfo.name':'Název','waterInfo.value':'Hodnota|Šablona; prázdná = řádek se neukáže','waterBoiler.active':'Topí|Prázdné = senzor kotle z topení','waterBoiler.power':'Příkon teď','waterBoiler.energy_today':'Spotřeba dnes|kWh','waterBoiler.energy':'Elektroměr|Počítadlo s dlouhodobou statistikou: graf po hodinách','waterBoiler.image':'Obrázek','waterBoiler.image_active':'Obrázek při topení',
  // 8.14.0
  'section.weather':'Počasí|Široký panel s předpovědí místo dlaždic','section.wide':'Široký panel|Karta téhle sekce přes celou šířku',
  'weatherPanel.entity':'Počasí|Prázdné = první, které najde','weatherPanel.days':'Dny|Kolik dalších dní ukázat','weatherPanel.text':'Vlastní text|Šablona, třeba slovní předpověď','weatherPanel.warning':'Výstraha|Šablona; ukáže se nahoře, dokud něco vrací','weatherPanel.info':'Další řádky|Vždy název a hodnota, fungují šablony','weatherPanel.more':'Tlačítko pro víc|Co otevře',
  // 8.13.0
  // 8.16.0
  'section.charger':'Nabíječka|Široký panel pro měřicí zásuvku, ze které se nabíjí','cgPanel.switch':'Zásuvka|V panelu se zapíná a vypíná','cgPanel.power':'Příkon','cgPanel.energy':'Počítadlo energie|Pro graf posledních 14 dní','cgPanel.above':'Nabíjí nad (W)|Trochu bere nabíječka i naprázdno','cgPanel.until':'Spíná ji|tariff: zapíná a vypíná ji automatizace podle tarifu a panel říká kdy','cgPanel.name':'Název','cgPanel.icon':'Ikona','cgPanel.image':'Obrázek','cgPanel.image_active':'Obrázek při nabíjení','cgPanel.info':'Další řádky|Vždy název a hodnota, fungují šablony','cgPanel.more':'Tlačítko pro víc|Co otevře',
  'section.arrivals':'Příchody|Široký panel pro zámek dveří místo dlaždic','arrPanel.log':'Co zámek hlásí|Událost, zámek nebo čidlo pro každý způsob odemčení','arrPanel.count':'Odemčení v seznamu','arrPanel.days':'Dní zpátky|Nejvýš tak daleko, jak sahá historie v Home Assistantu','arrPanel.lock':'Zámek|Jen když hlásí, jestli je zamčený','arrPanel.battery':'Baterie','arrPanel.info':'Další údaje','arrPanel.more':'Tlačítko Více','arrLog.entity':'Entita','arrLog.how':'Jak','arrLog.who':'Jména|Číslo karty, otisku nebo kódu a čí je','section.computer':'Počítač|Široký panel pro počítač místo dlaždic','pcPanel.name':'Název','pcPanel.icon':'Ikona','pcPanel.image':'Obrázek, vypnutý','pcPanel.image_active':'Obrázek, běží','pcPanel.power':'Odběr|Měřicí zásuvka; pozná podle ní, jestli počítač běží','pcPanel.on_above':'Běží nad (W)','pcPanel.energy':'Počítadlo energie|Pro graf posledních 14 dní','pcPanel.turn_on':'Zapíná|Tlačítko Wake-on-LAN, skript nebo spínač','pcPanel.turn_off':'Vypíná|Tlačítko programu v počítači, skript nebo spínač','pcPanel.since':'Spuštěný od|Senzor s časem posledního startu','pcPanel.load':'Vytížení|Senzory v %','pcPanel.screens':'Obrazovky','pcPanel.disks':'Disky|Senzory volného místa','pcPanel.buttons':'Další tlačítka|Jen když běží','pcPanel.info':'Další řádky|Vždy název a hodnota, fungují šablony','pcPanel.more':'Tlačítko pro víc|Co otevře',
  'pcScreen.entity':'Spínač','pcScreen.name':'Název','pcScreen.power':'Odběr',
  'section.cleaning':'Úklid|Široký panel s místnostmi, plánem a vysavači místo dlaždic','cleanPanel.vacuums':'Vysavače|Prázdné = vysavače z půdorysu','cleanPanel.more':'Tlačítko pro mapu|Prázdné = stránka vysavačů z půdorysu',
  'cleanVacuum.entity':'Vysavač|Senzor mapy AnyVac nebo vacuum','cleanVacuum.id':'Id|Podle něj ho otevře open-section','cleanVacuum.name':'Název','cleanVacuum.image':'Obrázek','cleanVacuum.image_active':'Obrázek při úklidu','cleanVacuum.parts':'Díly, které se opotřebují|Prázdné = najdou se na zařízení vysavače','cleanVacuum.info':'Řádky vedle obrázku','cleanVacuum.controls':'Další volby|Hlasitost, noční klid…','cleanVacuum.more':'Tlačítko pro víc|Co otevře',
  'cleanPart.entity':'Zbývající čas|Senzor','cleanPart.name':'Název','cleanPart.life':'Životnost (hodiny)','cleanPart.reset':'Tlačítko, které počítání spustí znovu',
  // 8.12.0
  'section.appliances':'Spotřebiče|Široký panel s programy a časovou osou místo dlaždic','applPanel.items':'Spotřebiče','appliance.state':'Stav|Senzor s hodnotami run, ready, finished…','appliance.active_state':'Běží, když|Prázdné = run, cooking, on…','appliance.power':'Vypínač','appliance.door':'Dvířka','appliance.remote':'Povolený Remote Start',
  'appliance.image':'Obrázek','appliance.image_active':'Obrázek za běhu','appliance.phase':'Co právě dělá|Čidlo fáze: mytí, oplach, sušení…','appliance.image_dry':'Obrázek při sušení','appliance.image_open':'Obrázek s otevřenými dvířky','appliance.text':'Věta navíc|Fungují šablony','appliance.remaining':'Zbývající čas','appliance.progress':'Průběh (%)','appliance.duration':'Délka zvoleného programu|Prázdné = zbývající čas před startem','appliance.finish':'Skončí za|Použije se, když čeká odložený start',
  'appliance.program':'Zvolený program|Entita select','appliance.programs':'Programy','appliance.modes':'Kdy začít|now, cheap, all, time','appliance.mode':'Zapamatovaná volba|input_select s Hned, Výhodně, Celé levně','appliance.start':'Skript, který ho spustí|Dostane minutes, at a mode','appliance.cancel':'Skript, který start zruší','appliance.waiting':'Čeká na svůj čas|Prázdné = pozná se ze stavu delayedstart','appliance.planned':'Plánovaný start|input_datetime',
  'appliance.autostart':'Spustí se zavřením dvířek|Dělá to tvoje automatizace podle zvoleného režimu','appliance.info':'Řádky vedle obrázku','appliance.controls':'Další volby|Teplota, odstředění…','appliance.more':'Tlačítko pro víc|Co otevře',
  'applProgram.name':'Název','applProgram.option':'Volba v selectu','applProgram.length':'Délka (min)|Prázdné = co říká spotřebič','applProgram.heat':'Ohřev hotový za (min)|Od startu: tolik musí být v levném proudu. Prázdné = celý program','applProgram.note':'Odkud délka je','applProgram.action':'Zvolit pomocí|Místo selectu, třeba skript s teplotou','applProgram.active':'Zvolený, když|Když to samotná volba nepozná',
  // light pills
  'lightControls.all':'Žárovka pro celou místnost|Na začátku pruhu: klepnutí zapne / vypne, tah nastaví, podržení otevře nálady','lightControls.adaptive':'Adaptive Lighting|Jeho hlavní přepínač. Pruh pak označí, co je automatické, a umí světlo vrátit','lightControls.hold':'Podržení otevře','lightControls.warmth':'Nahoru / dolů mění teplotu bílé',
  'lightControls.presets':'Předvolby barev|Kelviny (2700) nebo barva (#ff8a5c). Prázdné = devět hotových','lightControls.moods':'Nálady|Prázdné = vestavěné. Vlastní se nejsnáz uloží přímo na kartě podržením žárovky',
  'lightAll.entity':'Skupina|Přepíná se najednou; prázdné = světla z pruhu','lightAll.name':'Název','lightAll.icon':'Ikona','lightMood.base':'Vestavěná nálada','lightMood.name':'Název','lightMood.lights':'Světla|light.x: {brightness: 40, kelvin: 2700} nebo {brightness: 40, color: "#ff8a5c"} nebo "off"',
  'lightControls.entities':'Světla','lightControls.style':'Styl','lightControls.lux_sensor':'Luxmetr|Barva pilulek sleduje světlo v místnosti',
  'lightControls.lux_max':'Luxů pro plné světlo','lightControls.color_low':'Barva ve tmě','lightControls.color_high':'Barva v plném světle','lightControls.bg_off':'Pozadí, když nesvítí',
  lux_sensor:'Luxmetr',lux_max:'Luxů pro plné světlo',color_low:'Barva ve tmě',color_high:'Barva v plném světle',bg_off:'Pozadí, když nesvítí',light:'Světlo',
  // heating
  'heating.quick':'Rychlé teploty|Tlačítka vedle cílové teploty (°C)','heating.step':'Krok (°C)|O kolik mění cíl − / +','heating.range':'Rozsah pravítka (°C)|Nejnižší a nejvyšší na pravítku',
  'heating.durations':'Jak dlouho|Tlačítka délky','heating.evening':'Večer v|„Do večera“ skončí tehdy','heating.morning':'Ráno v|„Do rána“ skončí tehdy',
  'heating.rooms':'Místnosti|Jedna na termostat; každá může mít vlastní rychlé teploty, krok a rozsah',
  'heating.central_mode':'Centrální režim|Select centrálního režimu VTherm — najde se sám; vypnuto ho skryje','heating.water_heater':'Ohřívač vody',
  'heating.boiler':'Kotel|Senzor centrálního kotle VTherm — najde se sám; vypnuto ho skryje','heating.tariff':'Tarif (HDO)|Vysoký / nízký tarif','hcTariff.blocks_heating':'Kotel ve vysokém tarifu nejede|Topení pak čeká na nízký tarif, i když termostaty zůstanou zapnuté; pauza je všude vidět a počítá se jako čas bez topení',
  'heating.heater_alert':'Hlídání kotle|Volaný, ale netopí: červený pruh na Přehledu, na plánu a v panelu topení',
  'heating.supply':'Hlavní přívod|Senzory v panelu domu, každý na řádku','heating.simple':'Rychlý režim (B)|never nikdy · phone na telefonu (pod 600 px) · always vždy',
  'heating.normal':'Obvyklá teplota (°C)|„Obvyklá“ v rychlém režimu','heating.guard':'Temperování (°C)|„Netopit, jen hlídat“',
  'heating.away':'Tlačítko „Odcházíme“|Protimrazová ochrana pro celý byt','heating.admin':'Administrace|Kontrola nastavení a záznam událostí pro adminy','heating.log':'Záznam událostí',
  'heating.failure_detection':'Detekce poruchy topení|Vypnuto = detekce ve VTherm je vědomě vypnutá; kontrola nastavení ji jen poznamená',
  evening:'Večer v',morning:'Ráno v',durations:'Jak dlouho',central_mode:'Centrální režim',water_heater:'Ohřívač vody',boiler:'Kotel',tariff:'Tarif (HDO)',
  supply:'Hlavní přívod',simple:'Rychlý režim',normal:'Obvyklá teplota (°C)',guard:'Temperování (°C)',away:'Tlačítko „Odcházíme“',admin:'Administrace',failure_detection:'Detekce poruchy topení',log:'Záznam událostí',
  high_state:'Stav vysokého tarifu','hcRoom.climate':'Termostat',climate:'Termostat',
  'heating.strategy':'Strategie topení|Je výstupní teplota kotle správně — verdikt je v administraci',
  'hcStrategy.flow':'Výstupní teplota|Helper, který nastavuješ ručně, nebo vlastní senzor kotle','hcStrategy.journal':'Deník|Místní kalendář: každá změna kotle',
  'hcStrategy.outdoor':'Venkovní teplota|Pro průměr u verdiktu; prázdné = co teď ukazuje VTherm','hcStrategy.blocked':'Topení nesmí běžet, když|Centrální režim VTherm je Stopped (najde se sám); vypnuto = počítá se celý den',
  'hcStrategy.rooms':'Místnosti|Role (hodnocená: rozhoduje o verdiktu · pasivní: jen se měří · vyřazená) a průtokoměr okruhu','hcStratRoom.role':'Role','hcStratRoom.flowmeter':'Průtokoměr (l/min)|Helper s tím, co ukazuje průtokoměr okruhu na rozdělovači',
  'hcStrategy.lower_below':'Snížit pod (%)|Úzké hrdlo topí méně povoleného času a všechny místnosti drží cíl','hcStrategy.ideal_to':'Ideál do (%)',
  'hcStrategy.raise_above':'Zvýšit nad (%)|…a úzké hrdlo je pod cílem','hcStrategy.tolerance':'Drží cíl v rozmezí (°C)|O kolik pod cílem se ještě počítá, že ho drží',
  'hcStrategy.settle_days':'Po změně čekat (dny)|Podlaha se ustálí a termostaty se přeučí','hcStrategy.step_lower':'Snížit o (°C)','hcStrategy.step_raise':'Zvýšit o (°C)',
  'hcStrategy.energy':'Energie kotle (kWh)|Senzor energie s dlouhodobými statistikami — energetický podpis v záložce Analýza','hcStrategy.forecast':'Předpověď počasí|Entita počasí — výhled mrazu',
  'hcStrategy.frost_delta':'Varovat před mrazem o (°C)|Chladnějším, než při jaké venkovní teplotě bylo nastavení ověřené','hcStrategy.signature_days':'Spolehlivý podpis po (dnech)',
  'hcBlocked.entity':'Entita','hcBlocked.state':'Stav, který topení zastaví',
  days:'Dní',cooking:'Vaření|Senzory, že se vaří (vysvětlí špičku)',overload:'Přetížení|Senzory přetížení přívodu',phases:'Fáze hlavního přívodu|Proudy tří fází',
  boiler_phases:'Fáze kotle|Proudy tří fází kotle',breaker:'Hlavní jistič (A)',boiler_amps:'Proud kotle (A)|Jeho plný výkon na fázi',
  // floor plan
  floor:'Podlaha',floor_color:'Barva podlahy',floors:'Podlahy',polygon:'Obrys',label_at:'Popisek v',anyvac:'AnyVac',
  temperature:'Teplota',humidity:'Vlhkost',temperature_range:'Rozsah teplot',show_state:'Ukázat stav',mirror:'Zrcadlit',outward:'Otevírá se ven',
  openings:'Dveře a okna',room:'Místnost',lens:'Čočka',lenses:'Čočky',pause_banner:'Pruh pauzy',vacuums_list:'Vysavače',trail:'Stopa',trail_mode:'Stopa',
  mop_color:'Barva mopu',mop_opacity:'Průhlednost mopu',cleaning:'Úklid',passes:'Průchody',manifold:'Rozdělovač',
  layers:'Vrstvy',origin:'Počátek',origin_px:'Počátek (px)',mm_per_px:'mm na pixel',fiducials:'Značky',projection:'Projekce',imported:'Načteno',
  frame:'Rámec',wall:'Zeď',quality:'Kvalita',strength:'Síla',flow:'Tok',loop:'Smyčka',trace:'Obkreslení',rms:'Odchylka',pitch:'Rozteč',
  attention_sections:'Sekce pro pozornost',view:'Pohled',map:'Mapa',from:'Od',to:'Do',spin:'Točení',axis:'Osa',reverse:'Opačně',
  min_duration:'Nejkratší otáčka',max_duration:'Nejdelší otáčka',perspective:'Perspektiva',effect:'Efekt',
  'fpRoom.area':'Oblast Home Assistantu|Uklidí místnost i bez AnyVac (vacuum.clean_area); prázdné = oblast stejného jména',
  'fpRoom.anyvac_room':'Místnost AnyVac|Nastaví import z AnyVac','clean_mode':'Režim úklidu|Co spustí podržení místnosti: vysát, vytřít nebo obojí',
  clean_dashboard:'Přehled vysavačů|Tlačítko v panelu úklidu ho otevře, např. /dashboard-various/vacuum (karta AnyVac)',
},
};
// ---- Styles (inside the studio's own shadow root; HA's theme variables inherit from <html>) ---
const ROC_STUDIO_CSS=`
:host(:focus){outline:none;}
.fpbar{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:12px;}.fpbar[hidden]{display:none;}.fpbar .seg button{padding:4px 8px;}.fprot{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 0 12px;font-size:12px;}.fprot[hidden]{display:none;}.fprot input[type=range]{width:180px;}.fprot .fprot-n{width:56px;}.fprot-p{opacity:.8;min-width:90px;}.fphint{font-size:12px;opacity:.75;max-width:420px;line-height:1.3;}.fphint.warn{color:#ffb35c;opacity:1;}.fpimp{display:grid;gap:8px;min-width:0;}.fpimp>*{min-width:0;}.fpimp-row{display:flex;align-items:center;gap:8px;}.fpimp-row>span{flex:0 0 130px;font-size:13px;}.fpimp-row .pf-in{flex:1 1 0;width:auto;min-width:0;}.fpimp-map{display:grid;gap:6px;max-height:34vh;overflow:auto;}.fpimp-opts{display:grid;gap:4px;font-size:13px;}.fpimp-opt{display:flex;gap:8px;align-items:center;}.fpimp-prev{min-height:40px;}
:host{all:initial;display:block;position:fixed;inset:0;font-family:var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif);font-size:14px;color:var(--primary-text-color,#e8eaed);
  --rs-bg:var(--primary-background-color,#111418);--rs-panel:var(--card-background-color,#1c1f24);--rs-sub:var(--secondary-background-color,#24282e);
  --rs-line:var(--divider-color,rgba(255,255,255,.12));--rs-acc:var(--primary-color,#03a9f4);
  --rs-c-nav:#4c9df0;--rs-c-ctl:#f0a43a;--rs-c-info:#2fb58f;--rs-c-mood:#a08cf2;--rs-c-heat:#ef6c4a;--rs-c-tech:#8a949e;--rs-txt2:var(--secondary-text-color,#9aa3ad);
  --rs-err:var(--error-color,#db4437);--rs-warn:var(--warning-color,#ffa600);--rs-ok:var(--success-color,#43a047);}
*{box-sizing:border-box;}
button{font:inherit;color:inherit;}
ha-icon{--mdc-icon-size:18px;display:inline-flex;}
.app{position:absolute;inset:0;display:grid;background:var(--rs-bg);
  grid-template-columns:230px minmax(0,1fr) minmax(380px,34%);grid-template-rows:auto minmax(0,1fr) auto;
  grid-template-areas:"bar bar bar" "outline canvas insp" "status status status";}
.bar{grid-area:bar;display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--rs-panel);border-bottom:1px solid var(--rs-line);flex-wrap:wrap;min-width:0;}
.brand{font-weight:600;white-space:nowrap;display:flex;align-items:baseline;gap:6px;margin-right:6px;}
.brand small{font-weight:400;font-size:11px;color:var(--rs-txt2);}
.sp{flex:1;}
.btn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:8px;border:1px solid var(--rs-line);background:none;cursor:pointer;white-space:nowrap;}
.btn:hover:not([disabled]){background:var(--rs-sub);}
.btn[disabled]{opacity:.38;cursor:default;}
.btn.icon{padding:0 7px;}
.btn.primary{background:var(--rs-acc);border-color:var(--rs-acc);color:#fff;font-weight:600;}
.btn.primary:hover:not([disabled]){filter:brightness(1.1);background:var(--rs-acc);}
.btn.danger{border-color:var(--rs-err);color:var(--rs-err);}
.btn:focus-visible,.seg button:focus-visible,select:focus-visible,.ol-item:focus-visible{outline:2px solid var(--rs-acc);outline-offset:1px;}
select.room{height:32px;border-radius:8px;border:1px solid var(--rs-line);background:var(--rs-panel);color:inherit;padding:0 8px;max-width:220px;}
.seg{display:inline-flex;border:1px solid var(--rs-line);border-radius:8px;overflow:hidden;}
.seg button{border:none;background:none;height:30px;padding:0 10px;cursor:pointer;white-space:nowrap;color:var(--rs-txt2);}
.seg button+button{border-left:1px solid var(--rs-line);}
.seg button[aria-pressed="true"]{background:var(--rs-sub);color:var(--rs-acc);font-weight:600;}
.narrow-only{display:none;}
.outline{grid-area:outline;overflow:auto;border-right:1px solid var(--rs-line);background:var(--rs-panel);padding:10px 8px;}
.ol-h{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--rs-txt2);margin:10px 6px 6px;}
.ol-h:first-child{margin-top:2px;}
.ol-item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:none;background:none;padding:6px 8px;border-radius:6px;cursor:pointer;color:inherit;}
.ol-item:hover{background:var(--rs-sub);}
.ol-item[aria-current="true"]{background:var(--rs-sub);color:var(--rs-acc);font-weight:600;}
.ol-item .n{margin-left:auto;font-size:12px;color:var(--rs-txt2);font-variant-numeric:tabular-nums;}
.ol-item .tag{font-size:10px;color:var(--rs-txt2);border:1px solid var(--rs-line);border-radius:4px;padding:0 4px;}
.ol-item.empty{opacity:.45;}
.ol-search{width:100%;height:30px;margin:0 0 6px;padding:0 8px;border-radius:6px;border:1px solid var(--rs-line);background:var(--rs-bg);color:inherit;font:inherit;font-size:13px;}
.ol-kind{font-weight:600;margin-top:4px;}
.ol-el{padding:4px 8px 4px 34px;font-size:13px;gap:6px;}
.ol-el .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ol-el .sub{margin-left:auto;font-size:11px;color:var(--rs-txt2);max-width:50%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ol-empty{font-size:12px;color:var(--rs-txt2);padding:6px 8px;}
.ol-row{display:flex;align-items:center;gap:2px;}
.ol-ra{display:flex;gap:2px;padding:0 0 4px 30px;}
.ol-row>.ol-item{flex:1;min-width:0;}
.ol-act{flex:none;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:none;background:none;border-radius:6px;cursor:pointer;color:var(--rs-txt2);}
.ol-act:hover{background:var(--rs-sub);color:var(--primary-text-color,#e8eaed);}
.ol-act.on{color:var(--rs-acc);}
.ol-act.danger:hover{color:var(--rs-err);}
.ol-act ha-icon{--mdc-icon-size:17px;}
.ol-kindrow.hid .ol-kind,.ol-el.hid{opacity:.45;}
.ol-paste{color:var(--rs-acc);}
.selbar .aligns button{height:26px;padding:0 6px;}
.selbar .aligns ha-icon{--mdc-icon-size:17px;}
.selbar .hint.warn{color:var(--rs-warn);font-weight:400;}
.cv-bar{min-height:36px;}
.wi{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--rs-line);background:var(--rs-panel);font-size:12px;}
.wi[hidden]{display:none;}
.wi-f{display:inline-flex;align-items:center;gap:6px;}.wi-l{color:var(--rs-txt2);}
.wi .seg button{height:28px;padding:0 9px;font-size:12px;}.wi select{height:30px;padding:0 6px;border-radius:8px;border:1px solid var(--rs-line);background:var(--rs-bg);color:var(--rs-txt);font:inherit;}
.wi-t.on{background:var(--rs-warn);border-color:var(--rs-warn);color:#1b1b1b;font-weight:600;}
.pf-day{grid-column:1/-1;border:1px solid var(--rs-line);border-radius:8px;padding:8px 10px;}
.pf-day-h{display:flex;gap:10px;align-items:flex-start;cursor:pointer;}.pf-day-h>span{display:flex;flex-direction:column;gap:2px;}.pf-day-h .pf-cb{margin:1px 0 0;flex:none;}
.pf-day-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;margin-top:10px;}
.pf-day-c{display:flex;flex-direction:column;gap:6px;min-width:0;}.pf-day-ch{display:flex;align-items:center;gap:6px;--mdc-icon-size:18px;}.pf-day-ch .pf-link{margin-left:auto;font-size:12px;padding:4px 0;}
.pf-day-c .pf-l{display:flex;}.pf-day-v{margin-left:auto;font-variant-numeric:tabular-nums;color:var(--rs-txt);}
.pf-rng{width:100%;height:24px;margin:0;accent-color:var(--rs-acc);}
.selbar{margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.selbar .chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:12px;background:var(--rs-sub);color:var(--primary-text-color,#e8eaed);}
.selbar .hint{color:var(--rs-acc);font-weight:600;}
.btn.sm{height:26px;padding:0 8px;font-size:12px;gap:4px;}
.btn.sm ha-icon{--mdc-icon-size:16px;}
.place{position:absolute;inset:0;z-index:30;cursor:crosshair;touch-action:none;}
.clip{position:absolute;inset:0;width:100%;height:100%;z-index:30;touch-action:none;cursor:crosshair;}
.clip .bx{fill:none;stroke:rgba(255,255,255,.55);stroke-width:1;stroke-dasharray:5 4;}.clip .pg{fill:rgba(3,169,244,.12);stroke:var(--rs-acc);stroke-width:2;}
.clip .vx{fill:#fff;stroke:var(--rs-acc);stroke-width:2.5;cursor:grab;}.clip .vx.on{fill:var(--rs-acc);stroke:#fff;}.clip .md{fill:var(--rs-acc);opacity:.85;cursor:copy;}.clip.q .pg{cursor:move;}.clip.q .md{cursor:move;stroke:#fff;stroke-width:1.5;opacity:1;}.clip .sp{fill:rgba(255,179,92,.14);stroke:var(--rs-warn,#ffb35c);stroke-width:2;stroke-dasharray:4 3;cursor:grab;}
.pf-tv-b{flex-direction:row!important;flex-wrap:wrap;gap:8px!important;}
.pf-range{display:flex;align-items:center;gap:10px;}.pf-range .pf-rng{flex:1;min-width:0;}.pf-range .pf-day-v{min-width:44px;text-align:right;margin:0;}
.pf-co,.pf-co-l,.pf-cv,.pf-cv-i{display:flex;flex-direction:column;gap:6px;min-width:0;}
.pf-co-r{display:flex;flex-direction:column;gap:4px;border:1px solid var(--rs-line);border-radius:8px;padding:8px;min-width:0;}
.pf-co-t{display:flex;gap:4px;align-items:flex-start;}.pf-co-t .pf-ent{flex:1;min-width:0;}
.pf-co-v{display:flex;gap:6px;flex-wrap:wrap;}.pf-co-v .pf-in{flex:1 1 96px;min-width:0;}.pf-co-v select.pf-in{flex:0 1 auto;width:auto;min-width:76px;}.pf-co-v [data-co="attr"]{flex:1 0 100%;}
.pf-co-f{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}.pf-co-now{margin-left:auto;font-size:12px;color:var(--rs-txt2);display:inline-flex;align-items:center;gap:6px;}
.pf-co-now[hidden]{display:none;}.pf-co-now::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor;}.pf-co-now.yes{color:var(--success-color,#43a047);}
.pf-cv-i{border-left:2px solid var(--rs-line);padding-left:8px;}.pf-cv-h{display:flex;align-items:center;justify-content:space-between;}.pf-cv-v{display:flex;align-items:center;gap:8px;}.pf-cv-v>:last-child{flex:1;min-width:0;}
.place-box{position:absolute;display:none;border:2px dashed var(--rs-acc);background:rgba(3,169,244,.12);pointer-events:none;}
.addgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px;}
.addbtn{height:40px;justify-content:flex-start;}
.canvas{grid-area:canvas;position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;}
.cv-bar{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12px;color:var(--rs-txt2);border-bottom:1px solid var(--rs-line);flex-wrap:wrap;}
.stage{position:relative;flex:1;min-height:0;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:16px;
  background:repeating-conic-gradient(rgba(127,127,127,.06) 0 25%,transparent 0 50%) 0 0/24px 24px;}
.fbox{position:relative;flex:none;}
.frame{position:absolute;left:0;top:0;transform-origin:0 0;overflow:auto;background:var(--rs-bg);box-shadow:0 0 0 1px var(--rs-line),0 10px 40px rgba(0,0,0,.45);border-radius:6px;}
.frame>room-overlay-card{display:block;height:100%;}
.cv-err{position:absolute;inset:16px;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:var(--rs-txt2);}
.insp{grid-area:insp;display:flex;flex-direction:column;overflow:hidden;border-left:1px solid var(--rs-line);background:var(--rs-panel);min-width:0;}
.ipane{flex:1;min-height:0;overflow:auto;}
.ipane[hidden]{display:none;}
.props{padding:10px 12px 28px;display:flex;flex-direction:column;gap:8px;}
.pf-head{display:flex;align-items:center;gap:8px;padding:2px;min-width:0;}
.pf-head>ha-icon{--mdc-icon-size:22px;color:var(--rs-acc);flex:none;}
.pf-title{font-weight:600;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pf-type{color:var(--rs-txt2);font-size:12px;white-space:nowrap;}
.pf-head .tag{font-size:10px;color:var(--rs-txt2);border:1px solid var(--rs-line);border-radius:4px;padding:0 4px;}
.pf-head .pf-open{margin-left:auto;flex:none;}
.pf-note{font-size:12px;color:var(--rs-txt2);line-height:1.45;padding:2px 4px;}
.pf-strat-fm{display:grid;grid-template-columns:minmax(0,1fr) 90px auto;gap:8px;align-items:center;padding:3px 0;}.pf-strat-fm label{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--rs-txt);}
.pf-sec{border:1px solid var(--rs-line);border-radius:10px;background:var(--rs-bg);}
.pf-sec>summary{cursor:pointer;padding:9px 12px;font-weight:600;display:flex;align-items:center;gap:8px;list-style:none;user-select:none;}
.pf-sec>summary::-webkit-details-marker{display:none;}
.pf-sec>summary::before{content:'';width:0;height:0;border:4px solid transparent;border-left:6px solid var(--rs-txt2);margin-right:-2px;transition:transform .15s;}
.pf-sec[open]>summary::before{transform:rotate(90deg) translateX(2px);}
.pf-sec>summary .n{margin-left:auto;font-size:11px;font-weight:400;color:var(--rs-txt2);}
.pf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;padding:4px 12px 12px;}
.pf-idrow{padding:0;}
.pf-field{display:flex;flex-direction:column;gap:4px;min-width:0;}
.pf-field.wide{grid-column:1/-1;}
.pf-l{font-size:12px;color:var(--rs-txt2);}
.pf-in{width:100%;height:32px;padding:0 8px;border-radius:6px;border:1px solid var(--rs-line);background:var(--rs-panel);color:inherit;font:inherit;font-size:13px;min-width:0;}
select.pf-in{padding:0 4px;}
textarea.pf-in{height:auto;padding:6px 8px;resize:vertical;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;}
.pf-in:focus{outline:2px solid var(--rs-acc);outline-offset:-1px;}
.pf-field.has-error>.pf-in,.pf-field.has-error .pf-ent .pf-in,.pf-field.has-error .pf-yaml .pf-in{border-color:var(--rs-err);}
.pf-cb{width:18px;height:18px;margin:6px 0;accent-color:var(--rs-acc);}
.pf-sub{font-size:11px;color:var(--rs-txt2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pf-sub:empty{display:none;}
.pf-sub.warn{color:var(--rs-warn);}
.pf-ent{display:flex;flex-direction:column;gap:3px;}
.pf-msg{font-size:11px;line-height:1.35;}
.pf-msg:empty{display:none;}
.pf-msg.error{color:var(--rs-err);}
.pf-msg.warn{color:var(--rs-warn);}
.pf-color,.pf-icon,.pf-url,.pf-prof{display:flex;gap:6px;align-items:center;}
.pf-color input[type=color]{width:36px;height:32px;padding:0 2px;border:1px solid var(--rs-line);border-radius:6px;background:none;flex:none;cursor:pointer;}
.pf-color input[type=color].unset{opacity:.3;}
.pf-icon .rs-pick,.pf-url .pf-in,.pf-prof>.pf-in,.pf-prof>.rs-pick,.pf-prof>.pf-ent{flex:1;}
.pf-icprev{--mdc-icon-size:22px;width:32px;height:32px;align-items:center;justify-content:center;border:1px solid var(--rs-line);border-radius:6px;flex:none;}
.pf-urlw{min-width:0;} .pf-upm{white-space:normal;margin-top:4px;} .pic-way{margin-top:14px;padding-top:12px;border-top:1px solid var(--rs-line);} .pic-way b{font-weight:500;}
.pf-thumb{width:48px;height:32px;flex:none;border-radius:6px;border:1px solid var(--rs-line);background:center/cover no-repeat var(--rs-sub);}
.pf-tag{font-size:11px;color:var(--rs-txt2);width:64px;flex:none;}
.pf-fw .pf-tag{width:150px;}
.pf-links{display:flex;gap:12px;flex-wrap:wrap;}
.pf-link{border:none;background:none;padding:0;color:var(--rs-acc);cursor:pointer;font-size:11px;text-align:left;}
.pf-link:hover{text-decoration:underline;}
.pf-nc{display:flex;flex-direction:column;gap:2px;margin-top:6px;padding:6px;border:1px solid var(--rs-line,rgba(127,127,127,.25));border-radius:8px;}
.pf-nc-h{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--rs-txt2);padding:0 2px 4px;--mdc-icon-size:15px;}
.pf-nc-row,.pf-nc-add{display:flex;align-items:center;gap:6px;width:100%;text-align:left;border:none;background:none;color:var(--rs-acc);cursor:pointer;font:inherit;font-size:12px;padding:4px 6px;border-radius:6px;}
.pf-nc-row:hover,.pf-nc-add:hover{background:var(--rs-hover,rgba(127,127,127,.12));}
.pf-nc-row .ty{font-family:ui-monospace,Menlo,Consolas,monospace;}
.pf-nc-row .nm{color:var(--primary-text-color,inherit);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pf-nc-row .ix,.pf-nc-row .no{color:var(--rs-txt2);font-size:11px;}
.pf-nc-row .br{font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--rs-txt2);border:1px solid var(--rs-line,rgba(127,127,127,.3));border-radius:4px;padding:0 4px;}
.pf-nc-row.off{color:var(--rs-txt2);}
.pf-nc-add{--mdc-icon-size:16px;}
.pf-act,.pf-yaml{display:flex;flex-direction:column;gap:6px;}
.pf-actbody{display:flex;flex-direction:column;gap:6px;padding-left:10px;border-left:2px solid var(--rs-line);}
.pf-actbody:empty{display:none;}
.pf-users{display:flex;flex-direction:column;gap:8px;}.pf-bm{order:6;margin-top:4px;}.pf-bm>summary{cursor:pointer;font-size:12px;color:var(--rs-txt2);padding:4px 0;}
.pf-sub2{display:flex;flex-direction:column;gap:3px;}
.rs-pick{position:relative;width:100%;min-width:0;}
.rs-list{display:none;position:absolute;left:0;right:0;top:calc(100% + 2px);z-index:20;max-height:260px;overflow:auto;background:var(--rs-panel);border:1px solid var(--rs-line);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.45);}
.rs-pick.open .rs-list{display:block;}
.rs-opt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 8px;padding:6px 10px;cursor:pointer;font-size:13px;}
.rs-opt.ic{display:flex;align-items:center;gap:8px;}
.rs-opt:hover,.rs-opt.act{background:var(--rs-sub);}
.rs-opt .o-main,.rs-opt .o-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.rs-opt .o-sub{grid-column:1;font-size:11px;color:var(--rs-txt2);}
.rs-opt .o-st{grid-column:2;grid-row:1/span 2;align-self:center;font-size:11px;color:var(--rs-txt2);max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.rs-opt.none{color:var(--rs-txt2);cursor:default;}
.ol-item .vd{width:7px;height:7px;border-radius:50%;flex:none;margin-left:4px;}
.ol-cardbox{margin-bottom:4px;}
.ol-card .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.ol-card .sub{margin-left:auto;font-size:11px;color:var(--rs-txt2);}
.ol-static{cursor:default;}.ol-static:hover{background:none;}
.pf-hbtns{margin-left:auto;display:inline-flex;gap:4px;flex:none;}
.pf-hbtns .btn{padding:0 6px;}
.pf-nest{border:1px solid var(--rs-line);border-radius:8px;background:var(--rs-panel);}
.pf-nest>summary{cursor:pointer;padding:6px 10px;display:flex;align-items:center;gap:8px;list-style:none;font-size:13px;min-height:32px;}
.pf-nest>summary::-webkit-details-marker{display:none;}
.pf-nest>summary::before{content:'';width:0;height:0;border:4px solid transparent;border-left:6px solid var(--rs-txt2);margin-right:-2px;transition:transform .15s;flex:none;}
.pf-nest[open]>summary::before{transform:rotate(90deg) translateX(2px);}
.pf-nest>summary .nl{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.pf-nest>summary .n{margin-left:auto;font-size:11px;color:var(--rs-txt2);}
.pf-subgrid{padding:6px 10px 10px;}
.pf-list,.pf-slist{display:flex;flex-direction:column;gap:6px;}
.pf-item>summary .pf-tools{margin-left:auto;display:inline-flex;gap:2px;}
.pf-ib{width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border:none;background:none;border-radius:6px;cursor:pointer;color:var(--rs-txt2);flex:none;}
.pf-ib:hover:not([disabled]){background:var(--rs-sub);color:var(--primary-text-color,#e8eaed);}
.pf-ib[disabled]{opacity:.3;cursor:default;}
.pf-ib ha-icon{--mdc-icon-size:16px;}
.pf-add{align-self:flex-start;display:inline-flex;align-items:center;gap:4px;border:1px dashed var(--rs-line);background:none;border-radius:6px;padding:4px 10px;cursor:pointer;color:var(--rs-acc);font-size:12px;}
.pf-add ha-icon{--mdc-icon-size:16px;}
.pf-srow{display:flex;gap:4px;align-items:center;}
.pf-after{gap:10px;font-size:13px;opacity:.9;}.pf-after>.pf-in{flex:0 0 90px;}
.pf-srow>.pf-in,.pf-srow>.pf-dl,.pf-srow>.pf-ent,.pf-srow>.pf-url,.pf-srow>.pf-urlw{flex:1;min-width:0;}
.pf-dl{width:100%;}
.pf-inh{font-size:12px;color:var(--rs-txt2);padding:6px 8px;border:1px dashed var(--rs-line);border-radius:6px;}
.pf-members{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:2px;}
.pf-members .pf-l{width:100%;}
.pf-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--rs-line);background:var(--rs-bg);border-radius:12px;padding:2px 8px;cursor:pointer;font-size:12px;color:inherit;}
.pf-chip:hover{border-color:var(--rs-acc);}
.pf-chip ha-icon{--mdc-icon-size:14px;}
details.has-err>summary::after,details.has-warn>summary::after{content:'';width:7px;height:7px;border-radius:50%;flex:none;order:9;}
details.has-err>summary::after{background:var(--rs-err);}
.panel.wiz{width:min(860px,100%);height:min(86vh,760px);max-height:none;}
.wiz-head{padding:14px 18px 6px;}
.wiz-head h2{display:flex;align-items:center;gap:8px;padding:0;margin:0 0 10px;font-size:17px;}
.wiz-head h2 ha-icon{--mdc-icon-size:22px;color:var(--rs-acc);}
.wiz-steps{display:flex;gap:6px;flex-wrap:wrap;}
.wiz-step{font-size:12px;padding:3px 10px;border-radius:12px;border:1px solid var(--rs-line);color:var(--rs-txt2);}
.wiz-step.cur{border-color:var(--rs-acc);color:var(--rs-acc);font-weight:600;}
.wiz-step.done{color:var(--primary-text-color,#e8eaed);}
.wiz-body{flex:1;min-height:0;overflow:auto;padding:8px 18px 12px;color:var(--rs-txt2);line-height:1.45;}
.wiz-body p{margin:6px 0 10px;}
.wiz-body h3{font-size:13px;margin:14px 0 6px;color:var(--primary-text-color,#e8eaed);}
.wiz-foot .sp{flex:1;}
.wiz-mode{margin:4px 0 8px;}
.wiz-tools{display:flex;gap:6px;margin-bottom:8px;}
.wiz-list{display:flex;flex-direction:column;gap:2px;margin-bottom:8px;}
.wiz-floor{font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin:10px 4px 4px;}
.wiz-row{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:8px;cursor:pointer;color:var(--primary-text-color,#e8eaed);}
.wiz-row:hover{background:var(--rs-sub);}
.wiz-row.has{opacity:.5;cursor:default;}
.wiz-row input[type=checkbox],.wiz-row input[type=radio]{width:18px;height:18px;accent-color:var(--rs-acc);flex:none;}
.wiz-row .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wiz-row .sub{margin-left:auto;font-size:12px;color:var(--rs-txt2);white-space:nowrap;}
.wiz-row .pf-in{flex:1;}
.wiz-th{width:44px;height:28px;}
.wiz-img{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--rs-line);}
.wiz-big{width:140px;height:88px;flex:none;}
.wiz-imgcol{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;}
.wiz-nmrow,.wiz-urlrow{display:flex;gap:6px;align-items:center;}
.wiz-nmrow ha-icon{color:var(--rs-acc);}
.wiz-urlrow .pf-in{flex:1;}
.wiz-recipes{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:4px;}
.wiz-recipe.off{opacity:.45;cursor:default;}
.wiz-sum{margin:4px 0 10px;padding-left:18px;color:var(--primary-text-color,#e8eaed);}
textarea.wiz-yaml{min-height:30vh;}
@media (max-width:700px){.wiz-big{width:96px;height:64px;}.panel.wiz{height:100%;}}
details.has-warn>summary::after{background:var(--rs-warn);}
.ol-el .vd{order:3;}
.vd.error{background:var(--rs-err);} .vd.warn{background:var(--rs-warn);}
.status{grid-area:status;display:flex;align-items:center;gap:14px;padding:6px 12px;font-size:12px;color:var(--rs-txt2);background:var(--rs-panel);border-top:1px solid var(--rs-line);flex-wrap:wrap;}
.status .vbtn{display:inline-flex;align-items:center;gap:6px;border:none;background:none;cursor:pointer;color:inherit;padding:2px 4px;border-radius:4px;}
.status .vbtn:hover{background:var(--rs-sub);}
.status .ok{color:var(--rs-ok);} .status .err{color:var(--rs-err);} .status .warn{color:var(--rs-warn);}
.status .dirty{color:var(--rs-warn);font-weight:600;}
.status .tgt{margin-left:auto;}
.layer{position:absolute;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);padding:16px;}
.panel{background:var(--rs-panel);border:1px solid var(--rs-line);border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);width:min(560px,100%);max-height:min(80vh,100%);display:flex;flex-direction:column;}
.panel h2{font-size:17px;margin:0;padding:16px 18px 6px;}
.panel .pb{padding:4px 18px 12px;overflow:auto;line-height:1.5;color:var(--rs-txt2);}
.panel .pf{display:flex;gap:8px;justify-content:flex-end;padding:12px 18px 16px;flex-wrap:wrap;}
.panel textarea{width:100%;min-height:42vh;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;background:var(--rs-bg);color:var(--primary-text-color,#e8eaed);border:1px solid var(--rs-line);border-radius:8px;padding:10px;resize:vertical;}
.vl{list-style:none;margin:0;padding:0;display:grid;gap:6px;}
.vl li{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:6px 8px;border-radius:6px;background:var(--rs-sub);}
.vl code{color:var(--primary-text-color,#e8eaed);word-break:break-all;}
.vl .lv{font-size:11px;font-weight:700;text-transform:uppercase;}
.vl .lv.error{color:var(--rs-err);} .vl .lv.warn{color:var(--rs-warn);}
.vl .m{grid-column:2;}
.cc-h{font-size:14px;font-weight:600;margin:16px 0 4px;} .cc-h:first-child{margin-top:0;} .cc-x{margin:0 0 8px;font-size:13px;color:var(--secondary-text-color,#9aa0a6);} .cc-x:empty{display:none;}
.vl.cc li{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 14px;} .cc-t{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline;min-width:0;} .cc-t b{font-weight:500;word-break:break-word;} .cc-t span,.cc-m{font-size:12.5px;color:var(--secondary-text-color,#9aa0a6);} .cc-p{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;}
.cc-code{text-align:left;word-break:break-all;} .cc-n{color:var(--secondary-text-color,#9aa0a6);}
.hl{list-style:none;margin:0;padding:0;display:grid;gap:6px;}
.hl li{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:6px;background:var(--rs-sub);}
.hl li span{flex:1;}
@media (max-width:1100px){
  .app{grid-template-columns:minmax(0,1fr) minmax(340px,44%);grid-template-areas:"bar bar" "canvas insp" "status status";}
  .outline{display:none;position:absolute;z-index:40;left:0;top:0;bottom:0;width:min(280px,80%);box-shadow:8px 0 30px rgba(0,0,0,.4);}
  .app.show-outline .outline{display:block;}
  .narrow-only.ol-t{display:inline-flex;}
}
@media (max-width:700px){
  .app{grid-template-columns:minmax(0,1fr);grid-template-areas:"bar" "canvas" "status";}
  .insp{position:absolute;z-index:40;left:0;right:0;bottom:0;height:72%;border-left:none;border-top:1px solid var(--rs-line);border-radius:14px 14px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.45);transform:translateY(105%);transition:transform .22s ease;}
  .app.show-insp .insp{transform:none;}
  .narrow-only.in-t{display:inline-flex;}
  .bar{gap:6px;padding:6px 8px;}
  .bar>*{flex:none;}
  .bar .lbl,.brand,.seg.frames{display:none;}   /* on a phone the real screen IS the frame */
  select.room{max-width:150px;}
}
@media (prefers-reduced-motion:reduce){.insp{transition:none;}}

.fn-nav{--fc:var(--rs-c-nav);}.fn-ctl{--fc:var(--rs-c-ctl);}.fn-info{--fc:var(--rs-c-info);}.fn-mood{--fc:var(--rs-c-mood);}.fn-heat{--fc:var(--rs-c-heat);}.fn-tech{--fc:var(--rs-c-tech);}
.ol-zone{margin-top:8px;}.ol-zone:first-child{margin-top:0;}.ol-zone:empty{display:none;}
.ol-h{display:flex;align-items:center;gap:6px;}.ol-h ha-icon{--mdc-icon-size:15px;opacity:.8;}
.ol-item[class*="fn-"]{position:relative;}
.ol-item[class*="fn-"]>ha-icon:first-child{color:var(--fc);}
.ol-item[class*="fn-"]::before{content:'';position:absolute;left:0;top:7px;bottom:7px;width:3px;border-radius:2px;background:var(--fc);opacity:.9;}
.ol-el[class*="fn-"]::before{left:18px;opacity:.35;top:5px;bottom:5px;width:2px;}
.ol-item[class*="fn-"][aria-current="true"]{background:color-mix(in srgb,var(--fc) 18%,transparent);color:inherit;}
.ol-item[class*="fn-"][aria-current="true"]::before{opacity:1;}
.ol-row.here>.ol-item{color:var(--fc);}
.props:not([class*="fn-"]){--fc:var(--rs-c-tech);}
.pf-crumb{display:flex;align-items:center;flex-wrap:wrap;gap:2px;font-size:11px;color:var(--rs-txt2);padding:0 2px;}
.pf-crumb ha-icon{--mdc-icon-size:14px;opacity:.7;}
.pf-crumb .last{color:var(--fc);font-weight:600;}
.pf-badge{width:36px;height:36px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;flex:none;background:color-mix(in srgb,var(--fc) 20%,transparent);}
.pf-badge ha-icon{--mdc-icon-size:21px;color:var(--fc);}
.pf-tt{display:flex;flex-direction:column;min-width:0;gap:1px;}
.pf-desc{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:12px;line-height:1.45;color:var(--rs-txt2);padding:0 2px;}
.pf-scope{display:inline-flex;align-items:center;gap:4px;font-size:11px;white-space:nowrap;border:1px solid var(--rs-line);border-radius:999px;padding:1px 8px 1px 6px;}
.pf-scope ha-icon{--mdc-icon-size:13px;}
.pf-scope.sc-room{color:var(--rs-c-nav);border-color:color-mix(in srgb,var(--rs-c-nav) 45%,transparent);}
.pf-scope.sc-all{color:var(--rs-c-ctl);border-color:color-mix(in srgb,var(--rs-c-ctl) 45%,transparent);}
.pf-sec>summary ha-icon{--mdc-icon-size:18px;color:var(--fc);flex:none;}
.pf-sec.rare{border-style:dashed;}
.pf-sec.rare>summary{font-weight:500;color:var(--rs-txt2);}
.pf-sec.rare>summary ha-icon{color:var(--rs-txt2);}
.pf-inh{display:flex;flex-direction:column;gap:8px;border:1px dashed color-mix(in srgb,var(--rs-c-ctl) 55%,transparent);border-radius:8px;padding:8px 10px;}
.pf-inh-b{display:flex;flex-wrap:wrap;gap:6px;}
.pf-hint{order:5;font-size:11px;line-height:1.35;color:var(--rs-txt2);}
.cv-region{position:absolute;z-index:5;box-sizing:border-box;border:1px dashed transparent;border-radius:4px;cursor:pointer;background:transparent;padding:0;}
.cv-region:hover{border-color:var(--fc);background:color-mix(in srgb,var(--fc) 10%,transparent);}
.cv-region span{position:absolute;top:2px;left:4px;font-size:11px;padding:1px 6px;border-radius:4px;background:var(--fc);color:#111;opacity:0;pointer-events:none;white-space:nowrap;}
.cv-region:hover span{opacity:1;}
`;
// ---- Save targets (V7_PLAN §5.4, D3; spike S3) ---------------------------------------------
// editor    — opened from HA's card editor: the result goes back through that editor's own
//             config-changed (official API, no admin rights or internals needed); HA saves.
// dashboard — opened from the card on the dashboard: saved with lovelace/config/save. The card
//             is located BY OBJECT IDENTITY (hui-card.config is the very object inside
//             lovelace.config), never by card_id, which is not unique in practice. Conflict check:
//             re-read the dashboard and refuse when that path no longer holds what was opened.
// yaml      — anything that cannot be saved (non-admin, YAML-mode or generated dashboard, card
//             not found): read-only, the YAML can be copied.
function rsResolveDashboard(card,hass){
  const raw=card&&card._rocRaw||null;
  const huiCard=card?rsFindUp(card,function(n){return n.tagName==='HUI-CARD'&&n.config&&typeof n.config==='object';}):null;
  const needle=(huiCard&&huiCard.config)||raw;
  let host=card?rsFindUp(card,function(n){return n!==card&&n.lovelace&&n.lovelace.config;}):null;
  if(!host)host=rsDeepFind(document.body,function(n){return n.tagName==='HUI-ROOT'&&n.lovelace&&n.lovelace.config;});
  const ll=host&&host.lovelace;
  if(!ll)return{kind:'yaml',reason:'r_notfound'};
  if(!hass||typeof hass.callWS!=='function')return{kind:'yaml',reason:'r_nows'};
  if(ll.mode==='yaml')return{kind:'yaml',reason:'r_yaml'};
  if((ll.rawConfig||ll.config).strategy)return{kind:'yaml',reason:'r_strategy'};
  let path=needle?rsPathOf(ll.config,needle):null;
  if(!path&&raw&&raw!==needle)path=rsPathOf(ll.config,raw);
  if(!path)return{kind:'yaml',reason:'r_notfound'};
  if(!(hass.user&&hass.user.is_admin))return{kind:'yaml',reason:'r_admin'};
  const v=path[0]==='views'?ll.config.views[path[1]]:null;
  return{
    kind:'dashboard',lovelace:ll,urlPath:ll.urlPath==null?null:ll.urlPath,path:path,
    orig:rsJ(rsAt(ll.config,path)),
    sib:rsSib(ll.config,path),
    dashName:ll.config.title||ll.urlPath||'Overview',
    where:(v?('view “'+(v.title||v.path||('#'+path[1]))+'”'):'')+' · '+path.join('/'),
  };
}
// The card is written where it was found when the studio opened (tgt.path). Before writing:
//  · the same card at the same place → save;
//  · that place holds something else, but exactly one card in the dashboard still matches what
//    was opened (a card was added or removed above it) → save there, no question;
//  · otherwise it was changed elsewhere → conflict. "Overwrite anyway" (force) then still only
//    writes over THIS card: the room card at the path when it has the same key (card_id / first
//    image), else the one room card with that key anywhere — never whatever card now sits at the
//    old position (7.0.0-beta.4: it used to replace that other card).
// how many entries the list holding the card has (a card added or removed next to it changes it)
function rsSib(root,path){const p=rsAt(root,path.slice(0,-1));return Array.isArray(p)?p.length:-1;}
async function rsSaveDashboard(tgt,hass,cfg,force,keyOf){
  const fresh=await hass.callWS({type:'lovelace/config',url_path:tgt.urlPath});
  let path=tgt.path;
  if(rsJ(rsAt(fresh,path))!==tgt.orig){
    const same=rsPathsWhere(fresh,function(o){return rsJ(o)===tgt.orig;});
    if(same.length===1)path=same[0];
    else if(!force){const e=new Error('conflict');e.conflict=true;throw e;}
    else{
      const isRc=function(o){return o&&o.type==='custom:room-overlay-card';};
      let want=null;try{want=keyOf?keyOf(JSON.parse(tgt.orig)):null;}catch(_){}
      const cur=rsAt(fresh,path);
      const byKey=want==null?[]:rsPathsWhere(fresh,function(o){return isRc(o)&&keyOf(o)===want;});
      // still ours at the old place: a room card with the same key, and nothing was added or removed
      // next to it (with a duplicate card_id the key alone cannot tell two cards apart)
      const here=isRc(cur)&&want!=null&&keyOf(cur)===want&&(rsSib(fresh,path)===tgt.sib||byKey.length===1);
      if(!here){
        if(byKey.length!==1){const e=new Error(byKey.length?'it moved and more than one room card matches — give this card a unique card_id':'this card is no longer on the dashboard');e.lost=true;throw e;}
        path=byKey[0];
      }
    }
  }
  const nc=JSON.parse(rsJ(fresh));
  const parent=rsAt(nc,path.slice(0,-1));
  if(!parent||typeof parent!=='object')throw new Error('card position '+path.join('/')+' no longer exists');
  parent[path[path.length-1]]=cfg;
  const ll=tgt.lovelace;
  // lovelace.saveConfig updates the open dashboard immediately (and rolls back on failure);
  // the plain WS call is the fallback when HA's frontend object is not available.
  if(ll&&typeof ll.saveConfig==='function')await ll.saveConfig(nc);
  else await hass.callWS({type:'lovelace/config/save',url_path:tgt.urlPath,config:nc});
  tgt.path=path;tgt.sib=rsSib(nc,path);
  tgt.orig=rsJ(cfg);
}

// "Restore previous version" (§5.4): the last 10 configs saved or applied from the studio, in
// this browser's localStorage — a convenience, not a backup.
function rsHistLoad(k){try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}}
function rsHistPush(k,cfg){
  try{
    const a=rsHistLoad(k);const j=rsJ(cfg);
    if(a.length&&a[0].cfg===j)return;
    a.unshift({t:Date.now(),cfg:j});
    localStorage.setItem(k,JSON.stringify(a.slice(0,10)));
  }catch(_){}
}
// ---- Element model (Phase 3, v6.42.0) ------------------------------------------------------
// One row per element type the studio can select, create, copy and delete.
//  key    config list            pre    the editor's item panel prefix (details data-panel="<pre>-<i>")
//  panel  the editor section      canvas the card can select / drag it on the canvas (Arrange mode)
//  draw   'box' = drag a rectangle, 'point' = click (a click on a box type gives the default size)
//  def    defaults for a new one — the same values the editor's own "+ Add" buttons use
//  idp    id prefix of a new one (also the editor's)
const RS_TYPES={
  zone:{key:'zones',pre:'z',panel:'zones',icon:'mdi:gesture-tap',canvas:true,draw:'box',idp:'zone_',def:{width:'10%',height:'10%'}},
  icon:{key:'icons',pre:'ico',panel:'icons',icon:'mdi:star-four-points-outline',canvas:true,draw:'point',idp:'icon_',def:{icon:'mdi:help',size:'24px'}},
  label:{key:'labels',pre:'lbl',panel:'labels',icon:'mdi:format-text',canvas:true,draw:'point',idp:'label_',def:{entity:''}},
  gauge:{key:'gauges',pre:'g',panel:'gauges',icon:'mdi:gauge',canvas:true,draw:'box',idp:'gauge_',def:{width:'2%',height:'20%',entity:'',min:0,max:100}},
  glow:{key:'glows',pre:'gw',panel:'glows',icon:'mdi:lightbulb-on-outline',canvas:true,draw:'point',idp:'glow_',centre:true,def:{entity:'',size:'25%',intensity:0.7}},
  blind:{key:'blinds',pre:'bl',panel:'blinds',icon:'mdi:blinds-horizontal',canvas:true,draw:'box',idp:'blind_',def:{width:'20%',height:'40%',entity:'',attribute:'current_position',min:100,max:0,blind_type:'roller'}},
  element:{key:'elements',pre:'el',panel:'elements',icon:'mdi:card-bulleted-outline',canvas:true,draw:'box',idp:'el_',def:{width:'30%',height:'20%',card:{type:'tile',entity:''}}},
  vacuum_widget:{key:'vacuum_widgets',pre:'vw',panel:'vacuum_widgets',icon:'mdi:robot-vacuum',canvas:true,draw:'point',idp:'vac_',def:{icon:'mdi:robot-vacuum',size:'44px',vacuums:[]}},
  badge:{key:'badges',pre:'b',panel:'badges',icon:'mdi:label-outline',canvas:false,idp:'badge_',def:{position:'bottom-left'}},
  overlay:{key:'overlays',pre:'ov',panel:'overlays',icon:'mdi:layers-outline',canvas:false,idp:'overlay_',def:{image:'',transition:'2s ease'}},
  group:{key:'groups',pre:'grp',panel:'groups',icon:'mdi:dock-window',canvas:false,idp:'group_',def:{visible:false}},
};
// Section recipes (v6.10.0, moved from the classic editor in 7.6.0): "+ Add section" and the
// wizard start from these. Electricity embeds a third-party card — offered only when it is there.
const RS_RECIPES={
  appliances:{title:'Appliances',icon:'mdi:washing-machine',placement:'sheet-right'},
  cleaning:{title:'Cleaning',icon:'mdi:robot-vacuum',placement:'sheet-right',source:'auto',domain:'vacuum'},
  media:{title:'Media',icon:'mdi:cast',placement:'sheet-right',source:'auto',domain:'media_player'},
  heating:{title:'Heating',icon:'mdi:radiator',placement:'sheet-right',source:'auto',domain:'climate'},
  covers:{title:'Covers',icon:'mdi:window-shutter',placement:'sheet-right',source:'auto',domain:'cover'},
  electricity:{title:'Electricity',icon:'mdi:flash',placement:'full',card:{type:'custom:electricity-panel-card'}},
  weather:{title:'Weather',icon:'mdi:weather-partly-cloudy',placement:'sheet-right'}
};
function rsRecipe(kind){
  if(kind==='electricity'&&!customElements.get('electricity-panel-card'))return null;
  const r=RS_RECIPES[kind];return r?JSON.parse(JSON.stringify(r)):null;
}
// "+ Add" entries that are one of the types above with its content filled in (8.1.0)
const RS_PRESETS={
  weather_window:{is:'element',after:'blind',key:'elements',icon:'mdi:weather-partly-cloudy',canvas:true,draw:'box',idp:'window_',def:{width:'20%',height:'35%',card:{type:'custom:room-weather-window'}}},
  tv_screen:{is:'element',after:'blind',key:'elements',icon:'mdi:television',canvas:true,draw:'box',idp:'tv_',def:{width:'16%',height:'16%',card:{type:'custom:room-tv-screen'}}}, // 8.21.0
  water_heater:{is:'element',after:'blind',key:'elements',icon:'mdi:water-boiler',canvas:true,draw:'box',idp:'boiler_',def:{width:'10%',height:'30%',card:{type:'custom:room-water-heater'}}}, // 8.28.0
  boiler:{is:'element',after:'blind',key:'elements',icon:'mdi:radiator',canvas:true,draw:'box',idp:'heating_',def:{width:'9%',height:'26%',card:{type:'custom:room-boiler'}}}, // 8.29.0
  washer:{is:'element',after:'blind',key:'elements',icon:'mdi:washing-machine',canvas:true,draw:'box',idp:'washer_',def:{width:'9%',height:'17%',card:{type:'custom:room-washer',drum:[46,46,36]}}}, // 8.31.0, and the four below
  glass_door:{is:'element',after:'blind',key:'elements',icon:'mdi:door',canvas:true,draw:'box',idp:'glass_',def:{width:'7%',height:'50%',card:{type:'custom:room-glass-door'}}},
  network:{is:'element',after:'blind',key:'elements',icon:'mdi:server-network',canvas:true,draw:'box',idp:'network_',def:{width:'7%',height:'6%',card:{type:'custom:room-network'}}},
  power_display:{is:'element',after:'blind',key:'elements',icon:'mdi:flash',canvas:true,draw:'box',idp:'power_',def:{width:'6%',height:'5%',card:{type:'custom:room-power'}}},
  door_lock:{is:'element',after:'blind',key:'elements',icon:'mdi:lock-smart',canvas:true,draw:'box',idp:'lock_',def:{width:'2%',height:'8%',card:{type:'custom:room-lock'}}},
  oven:{is:'element',after:'blind',key:'elements',icon:'mdi:stove',canvas:true,draw:'box',idp:'oven_',def:{width:'7%',height:'8.5%',card:{type:'custom:room-oven'}}}, // 8.32.0, and the three below
  dishwasher:{is:'element',after:'blind',key:'elements',icon:'mdi:dishwasher',canvas:true,draw:'box',idp:'dishwasher_',def:{width:'11%',height:'19%',card:{type:'custom:room-dishwasher'}}},
  cooking:{is:'element',after:'blind',key:'elements',icon:'mdi:pot-steam',canvas:true,draw:'box',idp:'cooking_',def:{width:'12%',height:'21%',card:{type:'custom:room-cooking',steam:[56,52,14]}}},
  robot_dock:{is:'element',after:'blind',key:'elements',icon:'mdi:robot-vacuum',canvas:true,draw:'box',idp:'robot_',def:{width:'10%',height:'3%',card:{type:'custom:room-robot-dock',dot:[50,30,1.3]}}},
  charger:{is:'element',after:'blind',key:'elements',icon:'mdi:lightning-bolt-circle',canvas:true,draw:'box',idp:'charger_',def:{width:'8%',height:'9.5%',card:{type:'custom:room-charger',ring:[24,70,13]}}}, // 8.33.0, and the one below
  dehumidifier:{is:'element',after:'blind',key:'elements',icon:'mdi:air-humidifier',canvas:true,draw:'box',idp:'dry_',def:{width:'4%',height:'10%',card:{type:'custom:room-dehumidifier',air:[50,1,76]}}},
  mirror:{is:'element',after:'blind',key:'elements',icon:'mdi:mirror',canvas:true,draw:'box',idp:'mirror_',def:{width:'6%',height:'60%',card:{type:'custom:room-mirror'}}}, // 8.34.0, and the six below
  rings:{is:'element',after:'blind',key:'elements',icon:'mdi:chart-donut',canvas:true,draw:'box',idp:'rings_',def:{width:'4%',height:'28%',card:{type:'custom:room-rings'}}},
  chair:{is:'element',after:'blind',key:'elements',icon:'mdi:seat-recline-extra',canvas:true,draw:'box',idp:'chair_',def:{width:'20%',height:'32%',card:{type:'custom:room-chair',knob:[51,71,4],head:[21,12,23],seat:[33,46,24],legs:[50,64,14]}}},
  caption:{is:'element',after:'blind',key:'elements',icon:'mdi:text-short',canvas:true,draw:'box',idp:'caption_',def:{width:'20%',height:'4%',card:{type:'custom:room-caption'}}},
  fog:{is:'element',after:'blind',key:'elements',icon:'mdi:mirror-rectangle',canvas:true,draw:'box',idp:'fog_',def:{width:'18%',height:'26%',card:{type:'custom:room-fog',number:[50,50,36]}}},
  shower:{is:'element',after:'blind',key:'elements',icon:'mdi:shower-head',canvas:true,draw:'box',idp:'shower_',def:{width:'22%',height:'90%',card:{type:'custom:room-shower',head:[50,10,46]}}},
  toothbrush:{is:'element',after:'blind',key:'elements',icon:'mdi:toothbrush-electric',canvas:true,draw:'box',idp:'brush_',def:{width:'6%',height:'11%',card:{type:'custom:room-toothbrush'}}},
  room_light:{is:'element',after:'blind',key:'elements',icon:'mdi:wall-sconce-flat-variant',canvas:true,draw:'box',idp:'light_',def:{width:'12%',height:'8%',card:{type:'custom:room-light'}}}, // 8.24.0
};
const RS_TYPE_ORDER=['zone','icon','label','gauge','glow','blind','element','vacuum_widget','badge','overlay','group'];
// 7.7.0: what an element does for the person at the wall → its colour in the studio. Controls are
// tapped (amber, the card's own active colour), information is read (teal), atmosphere sets the
// mood (violet); groups are structure (grey). The same colours mark the outline rows elsewhere:
// navigation blue, heating coral, the card's technical settings grey.
const RS_TYPE_FN={zone:'ctl',icon:'ctl',blind:'ctl',vacuum_widget:'ctl',label:'info',gauge:'info',badge:'info',element:'info',glow:'mood',overlay:'mood',group:'tech'};
const RS_PRE2TYPE={};Object.keys(RS_TYPES).forEach(function(t){RS_PRE2TYPE[RS_TYPES[t].pre]=t;});

// The room object a scope refers to (null = the top level / a single-room card).
function rsRoom(cfg,roomIdx,global){
  return(!global&&Array.isArray(cfg.rooms)&&cfg.rooms.length)?cfg.rooms[Math.max(0,Math.min(roomIdx,cfg.rooms.length-1))]:null;
}
// Where an element of this type lives for the scope: the room's own list, else the inherited
// top-level list (the card's _roomArr does the same since v6.42.0).
function rsOwner(cfg,roomIdx,global,key){
  const r=rsRoom(cfg,roomIdx,global);
  if(r&&Array.isArray(r[key]))return{list:r[key],inherited:false};
  if(Array.isArray(cfg[key]))return{list:cfg[key],inherited:!!r};
  return{list:null,inherited:false};
}
// The list a NEW element goes to: the room's own (a copy of the inherited one first, so nothing
// on screen disappears), or the top level in Global / a single-room card.
function rsListForNew(cfg,roomIdx,global,key){
  const r=rsRoom(cfg,roomIdx,global);
  const t=r||cfg;
  if(!Array.isArray(t[key]))t[key]=(r&&Array.isArray(cfg[key]))?JSON.parse(rsJ(cfg[key])):[];
  return t[key];
}
function rsUniqueId(list,prefix,want){
  const used=new Set((list||[]).map(function(x){return x&&x.id;}));
  if(want&&!used.has(want))return want;
  let base=want?String(want).replace(/_\d+$/,''):prefix.replace(/_$/,'');
  let n=(list||[]).length+1;
  while(used.has(base+'_'+n))n++;
  return base+'_'+n;
}
// shift a percentage position a little (duplicate / paste on top of the original)
function rsNudgePct(v,d){const m=/^(-?\d+(?:\.\d+)?)%$/.exec(String(v==null?'':v));return m?Math.max(0,Math.min(98,parseFloat(m[1])+d)).toFixed(1)+'%':v;}
function rsPct(n){return(Math.round(Math.max(0,Math.min(100,n))*10)/10).toFixed(1)+'%';}
// "%" positions as numbers; NaN for anything else (px, calc(), numbers without a unit…)
function rsPctNum(v){const m=/^\s*(-?\d+(?:\.\d+)?)%\s*$/.exec(String(v==null?'':v));return m?parseFloat(m[1]):NaN;}
// move a "%" position by d percent points (kept inside 0–100); false when it is not a "%" value
function rsShiftPct(item,key,d){
  const n=rsPctNum(item[key]);
  if(!isFinite(n))return false;
  item[key]=rsPct(n+d);
  return true;
}
// a copy of a room for duplicate / paste: unique id, "(copy)" name; area_match is dropped, so a
// presence sensor keeps following the original room
function rsRoomCopy(rooms,room,suffix){
  const r=JSON.parse(rsJ(room));
  const ids=new Set((rooms||[]).map(function(x){return x&&x.id;}));
  const base=String(r.id||'room').replace(/_\d+$/,'');
  let n=2,id=r.id||base;
  while(ids.has(id)){id=base+'_'+n;n++;}
  r.id=id;
  if(r.name)r.name=r.name+' '+suffix;
  delete r.area_match;
  return r;
}
// CSS selectors of each element type inside the card's .content (hide / lock layers)
const RS_LAYER_SEL={
  zone:['[data-z]'],icon:['[data-ico]'],label:['[data-lbl]'],gauge:['[data-gauge]:not([data-gauge^="__bl_"])'],
  blind:['[data-gauge^="__bl_"]'],element:['[data-el]'],glow:['[data-glow]','[data-glowedit]'],vacuum_widget:['[data-vw]'],
  overlay:['[data-ov]'],badge:['[data-b]'],
};

// ---- Conditions as a form (8.20.0) -----------------------------------------------------------------
// A condition used to be a YAML box everywhere: when an element shows, when the film runs, what an
// overlay's opacity depends on, an action with `condition`. Nearly all of them say "this entity is
// (not) X" once or twice, so that is a form now: an entity, a test, a value, and whether all of
// them or at least one must hold. Anything the form cannot say (and + or mixed, a key it does not
// know) stays YAML, untouched. What is not changed in the form is written back exactly as it was.
const RS_CO_KEYS=['entity','attribute','state','state_not','operator','value','above','below'];
const RS_CO_OPS=['is','not','>','>=','<','<=','between'];
function rsCoScalar(v){return v===null||['string','number','boolean'].indexOf(typeof v)>=0;}
// one test on one entity, nothing else in it
function rsCoSimple(o){
  if(!rsIsObj(o)||typeof o.entity!=='string'||!Object.keys(o).every(function(k){return RS_CO_KEYS.indexOf(k)>=0;}))return false;
  const kinds=[o.state!==undefined,o.state_not!==undefined,o.operator!==undefined||o.value!==undefined,o.above!==undefined||o.below!==undefined].filter(Boolean).length;
  const ok=function(v){return v===undefined||rsCoScalar(v)||(Array.isArray(v)&&v.length>0&&v.every(rsCoScalar));};
  return kinds<=1&&ok(o.state)&&ok(o.state_not)&&[o.value,o.above,o.below,o.attribute].every(function(v){return v===undefined||rsCoScalar(v);});
}
// a condition → {mode: 'all' | 'any', rows, shape: null | 'one' | 'list' | 'chain'}, null when the form cannot say it (pure)
function rsCoParse(v){
  if(v===undefined||v===null||(rsIsObj(v)&&!Object.keys(v).length))return{mode:'all',rows:[],shape:null};
  if(Array.isArray(v)){
    const rows=[];
    if(v.length===1){const p=rsCoParse(v[0]);return p&&p.rows.length?{mode:p.mode,rows:p.rows,shape:'list'}:null;}
    for(const x of v){const p=rsCoParse(x);if(!p||!p.rows.length||(p.rows.length>1&&p.mode!=='all'))return null;p.rows.forEach(function(r){rows.push(r);});}
    return{mode:'all',rows:rows,shape:'list'};
  }
  if(!rsIsObj(v))return null;
  const own=Object.assign({},v);delete own.and;delete own.or;
  if(!rsCoSimple(own)||(v.and!==undefined&&v.or!==undefined))return null;
  const k=v.and!==undefined?'and':(v.or!==undefined?'or':null);
  if(!k)return{mode:'all',rows:[own],shape:'one'};
  const mode=k==='and'?'all':'any',p=rsCoParse(v[k]);
  if(!p||!p.rows.length||(p.rows.length>1&&p.mode!==mode))return null;
  return{mode:mode,rows:[own].concat(p.rows),shape:'chain'};
}
// …and back (pure). listOk: the key takes a list of conditions
function rsCoBuild(mode,rows,shape,listOk){
  if(!rows.length)return undefined;
  if(rows.length===1)return shape==='list'?[rows[0]]:rows[0];
  if(mode==='all'&&(shape==='list'||(listOk&&shape!=='chain')))return rows.slice();
  const k=mode==='all'?'and':'or';
  return rows.slice(0,-1).reduceRight(function(acc,r){const n=Object.assign({},r);n[k]=acc;return n;},rows[rows.length-1]);
}
function rsCoOp(r){return r.state_not!==undefined?'not':(r.operator!==undefined||(r.value!==undefined&&r.state===undefined)?String(r.operator||''):(r.above!==undefined||r.below!==undefined?'between':'is'));}
function rsCoText(v){return v===undefined||v===null?'':(Array.isArray(v)?v.map(String).join(', '):String(v));}
// what was typed, in the kind the old value had: a list stays a list, a number a number
function rsCoVal(s,old){
  s=String(s).trim();
  const one=function(x,o){return typeof o==='number'&&x!==''&&isFinite(Number(x))?Number(x):(typeof o==='boolean'&&(x==='true'||x==='false')?x==='true':x);};
  if(Array.isArray(old)||(s.indexOf(',')>=0&&!(typeof old==='string'&&old.indexOf(',')>=0))){
    const l=s.split(',').map(function(x){return x.trim();}).filter(function(x){return x!=='';});
    const o0=Array.isArray(old)?old[0]:old;return l.map(function(x){return one(x,o0);});
  }
  return one(s,old);
}
// one line for a list row: "light.x = on"
function rsCoLine(ctx,v){
  const p=rsCoParse(v);if(!p||!p.rows.length)return'';
  const r=p.rows[0],op=rsCoOp(r),st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],nm=(st&&st.attributes&&st.attributes.friendly_name)||r.entity;
  const val=op==='is'?'= '+rsCoText(r.state):op==='not'?'≠ '+rsCoText(r.state_not):op==='between'?[r.above!==undefined?'> '+r.above:'',r.below!==undefined?'< '+r.below:''].filter(Boolean).join(' · '):op+' '+rsCoText(r.value);
  return nm+' '+val+(p.rows.length>1?' +'+(p.rows.length-1):'');
}
// values worth offering for an entity (or its attribute): what it is now, its options, on / off
function rsCoSuggest(ctx,r){
  const st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],a=(st&&st.attributes)||{},l=[];
  const add=function(x){if(x!==undefined&&x!==null&&typeof x!=='object'&&l.indexOf(String(x))<0)l.push(String(x));};
  if(r.attribute){add(a[r.attribute]);return l;}
  if(st)add(st.state);
  [].concat(Array.isArray(a.options)?a.options:[],Array.isArray(a.hvac_modes)?a.hvac_modes:[]).forEach(add);
  const d=String(r.entity||'').split('.')[0];
  if(['light','switch','binary_sensor','input_boolean','fan','media_player','humidifier','automation'].indexOf(d)>=0){add('on');add('off');}
  if(d==='media_player')['playing','paused','idle'].forEach(add);
  if(d==='cover')['open','closed','opening','closing'].forEach(add);
  if(d==='person'||d==='device_tracker')['home','not_home'].forEach(add);
  add('unavailable');
  return l;
}
// The form of one condition. o: {list: the key takes a list}. null: only YAML can say it.
function rsCondWidget(ctx,value,onChange,o){
  o=o||{};
  const p=rsCoParse(value);if(!p)return null;
  let mode=p.mode,rows=p.rows.map(function(r){return Object.assign({},r);}),cur=value;const shape=p.shape;
  if(!rows.length)rows.push({entity:'',state:'on'});
  const box=rsEl('div',{class:'pf-co'}),list=rsEl('div',{class:'pf-co-l'}),foot=rsEl('div',{class:'pf-co-f'}),now=rsEl('span',{class:'pf-co-now','aria-live':'polite'});
  now._rsLive=function(){ // does it hold right now, with the states Home Assistant reports
    const S=ctx.hass&&ctx.hass.states,ok=!!(S&&cur!==undefined&&ctx.I&&ctx.I.evalCond);
    now.hidden=!ok;if(!ok)return;
    const y=ctx.I.evalCond(cur,S);now.className='pf-co-now '+(y?'yes':'no');now.textContent=ctx.t(y?'co_yes':'co_no');
  };
  const commit=function(){cur=rsCoBuild(mode,rows.filter(function(r){return r.entity;}),shape,o.list);onChange(cur);now._rsLive();};
  const draw=function(){
    list.textContent='';foot.textContent='';
    if(rows.length>1){
      const m=rsEl('select',{class:'pf-in','data-co':'mode','aria-label':ctx.t('co_mode')});
      ['all','any'].forEach(function(k){m.appendChild(rsEl('option',{value:k,text:ctx.t('co_'+k)}));});m.value=mode;
      m.addEventListener('change',function(){mode=m.value;commit();});list.appendChild(m);
    }
    rows.forEach(function(r,i){
      const row=rsEl('div',{class:'pf-co-r','data-co-row':String(i)}),op=rsCoOp(r);
      const top=rsEl('div',{class:'pf-co-t'},[rsEntityInput(ctx,r.entity,null,function(v){r.entity=v||'';commit();draw();})]);
      if(rows.length>1||r.entity)top.appendChild(rsEl('button',{type:'button',class:'pf-ib','data-act':'co-del',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){rows.splice(i,1);commit();if(!rows.length)rows.push({entity:'',state:'on'});draw();}},[rsIcon('mdi:close')]));
      row.appendChild(top);
      const line=rsEl('div',{class:'pf-co-v'});
      const st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],an=st&&st.attributes?Object.keys(st.attributes).filter(function(k){return typeof st.attributes[k]!=='object'&&['friendly_name','icon','entity_picture','attribution','supported_features'].indexOf(k)<0;}):[];
      const dl=function(inp,l){if(!l.length)return;const d=rsEl('datalist',{id:'rs-co-'+Math.random().toString(36).slice(2)});l.forEach(function(x){d.appendChild(rsEl('option',{value:x}));});inp.setAttribute('list',d.id);line.appendChild(d);};
      if(r.attribute!==undefined||r._at){
        const at=rsEl('input',{type:'text',class:'pf-in','data-co':'attr',spellcheck:'false',placeholder:ctx.t('co_attr'),'aria-label':ctx.t('co_attr')});at.value=rsCoText(r.attribute);dl(at,an);
        at.addEventListener('change',function(){const v=at.value.trim();if(v)r.attribute=v;else delete r.attribute;delete r._at;commit();draw();});line.appendChild(at);
      }
      const sel=rsEl('select',{class:'pf-in','data-co':'op','aria-label':ctx.t('co_op')});
      RS_CO_OPS.concat(RS_CO_OPS.indexOf(op)<0?[op]:[]).forEach(function(k){sel.appendChild(rsEl('option',{value:k,text:k==='is'||k==='not'||k==='between'?ctx.t('co_'+k):k}));});sel.value=op;
      sel.addEventListener('change',function(){
        const k=sel.value,old=r.state!==undefined?r.state:(r.state_not!==undefined?r.state_not:(r.value!==undefined?r.value:(r.above!==undefined?r.above:r.below)));
        ['state','state_not','operator','value','above','below'].forEach(function(x){delete r[x];});
        const n=parseFloat(Array.isArray(old)?old[0]:old);
        if(k==='is')r.state=old===undefined?'':(typeof old==='number'?String(old):old);
        else if(k==='not')r.state_not=old===undefined?'':(typeof old==='number'?String(old):old);
        else if(k==='between')r.above=isFinite(n)?n:0;
        else{r.operator=k;r.value=isFinite(n)?n:0;}
        commit();draw();
      });
      line.appendChild(sel);
      const val=function(key,label,num){
        const inp=rsEl('input',{type:'text',class:'pf-in','data-co':key,spellcheck:'false','aria-label':label,placeholder:label,inputmode:num?'decimal':null});inp.value=rsCoText(r[key]);
        inp.addEventListener('change',function(){
          const s=inp.value.trim();if(s===rsCoText(r[key]))return;
          if(num){const n=Number(s.replace(',','.'));if(s==='')delete r[key];else if(isFinite(n))r[key]=n;else{inp.value=rsCoText(r[key]);return;}}
          else r[key]=rsCoVal(s,r[key]);
          commit();
        });
        line.appendChild(inp);return inp;
      };
      if(op==='between'){val('above',ctx.t('co_above'),true);val('below',ctx.t('co_below'),true);}
      else if(op==='is'||op==='not')dl(val(op==='is'?'state':'state_not',ctx.t('co_val'),false),rsCoSuggest(ctx,r));
      else val('value',ctx.t('co_num'),true);
      row.appendChild(line);
      if(r.entity&&r.attribute===undefined&&!r._at&&an.length)row.appendChild(rsEl('button',{type:'button',class:'pf-link','data-act':'co-attr',text:ctx.t('co_attr_add'),onclick:function(){Object.defineProperty(r,'_at',{value:true,configurable:true,enumerable:false});draw();const i2=list.querySelectorAll('[data-co-row]')[i];const f=i2&&i2.querySelector('[data-co="attr"]');if(f)f.focus();}}));
      list.appendChild(row);
    });
    if(rows.every(function(r){return r.entity;}))foot.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'co-add',onclick:function(){rows.push({entity:'',state:'on'});draw();const l=list.querySelectorAll('[data-co-row]'),f=l[l.length-1].querySelector('input');if(f)f.focus();}},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('co_add')})]));
    foot.appendChild(now);now._rsLive();
  };
  now.setAttribute('data-live','');
  draw();box.appendChild(list);box.appendChild(foot);
  return box;
}
// A value that depends on a condition (list:condVal): the first one that holds is used, the last
// one without a condition is what is left. null when an item holds more than that.
function rsCondValWidget(ctx,arr,onChange,o){
  if(!Array.isArray(arr)||!arr.every(function(x){return rsIsObj(x)&&Object.keys(x).every(function(k){return k==='condition'||k==='value';});}))return null;
  let cur=arr.slice();const box=rsEl('div',{class:'pf-cv'});
  const put=function(i,k,v){const n=cur.slice(),it=Object.assign({},n[i]);if(v===undefined)delete it[k];else it[k]=v;n[i]=it;cur=n;onChange(n);};
  const all=function(n){cur=n;onChange(n.length?n:undefined);ctx.rerender();};
  cur.forEach(function(it,i){
    const c='condition'in it,row=rsEl('div',{class:'pf-cv-i','data-cv':String(i)});
    row.appendChild(rsEl('div',{class:'pf-cv-h'},[rsEl('span',{class:'pf-l',text:ctx.t(c?(i?'cv_or_when':'cv_when'):'cv_else')}),
      rsEl('button',{type:'button',class:'pf-ib','data-act':'cv-del',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);all(n);}},[rsIcon('mdi:close')])]));
    if(c)row.appendChild(rsCondWidget(ctx,it.condition,function(v){put(i,'condition',v===undefined?{}:v);})||rsYamlWidget(ctx,it.condition,function(v){put(i,'condition',v===undefined?{}:v);},2));
    row.appendChild(rsEl('div',{class:'pf-cv-v'},[rsEl('span',{class:'pf-l',text:ctx.t('cv_value')}),rsSimpleWidget(ctx,o.simple||'str',it.value,function(v){put(i,'value',v===undefined?'':v);},{icon:o.icon})]));
    box.appendChild(row);
  });
  box.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'cv-add',onclick:function(){
    const n=cur.slice(),last=n.length&&!('condition'in n[n.length-1]);
    n.splice(last?n.length-1:n.length,0,{condition:{entity:'',state:'on'},value:o.simple==='num'?1:''});all(n);
  }},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('cv_add')})]));
  return box;
}
// ---- Properties panel (Phase 4a, v6.44.0, V7_PLAN §5.7) -------------------------------------
// The studio's own forms for the selected element (or the room), generated from the schema
// registry: every key the schema lists for that element type gets a field of the right kind.
// Our own small components only — no HA Lit elements inside the studio (the v6.15.x lesson):
// entity picker (name / area / domain search, live state), icon picker (Home Assistant's own MDI
// list), colour, length, action builder, and YAML for the structured keys.
// KEEP rule (D4): a change rewrites only its own key; keys the form does not show (or the schema
// does not know) stay byte for byte.
const RS_SCHEMA_OF={zone:'zone',icon:'icon',label:'label',gauge:'gauge',glow:'glow',blind:'blind',element:'element',
  vacuum_widget:'vacuumWidget',badge:'badge',overlay:'overlay',group:'group'};
const RS_POS_KEYS=['top','left','bottom','right','width','height','size','z_index'];
const RS_ACT_KEYS=['tap_action','double_tap_action','hold_action','hold_delay'];
const RS_VIS_KEYS=['group','visible','visible_conditions','visible_template','fade','slide','nav_mini','section','tile'];
const RS_PROF_KEYS=['portrait','landscape','mobile','tablet','desktop','ultrawide'];
// Entity domains listed first in the picker (any entity can still be chosen).
const RS_DOMAINS={blind:['cover'],glow:['light'],gauge:['sensor','number','input_number','cover','light','climate'],
  label:['sensor','binary_sensor','climate','weather','input_number'],icon:['light','switch','binary_sensor','cover','fan','lock','media_player','climate'],
  zone:['light','switch','cover','scene','script'],vacuum_widget:['vacuum']};
const RS_ACT_FALLBACK=[['','— not set —'],['custom','Custom (YAML)']];
function rsActTypes(ctx){
  const l=((ctx.I&&Array.isArray(ctx.I.actTypes)&&ctx.I.actTypes.length)?ctx.I.actTypes:RS_ACT_FALLBACK).slice();
  const ins=function(x){if(l.some(function(y){return y[0]===x[0];}))return;const i=l.findIndex(function(y){return y[0]==='none'||y[0]==='custom';});l.splice(i<0?l.length:i,0,x);};
  ins(['popup','Popup']); // 8.25.0
  ins(['browser-mod-popup','Popup (browser_mod)']); // 8.0.0: the card has always run it
  ins(['when',ctx.t('act_when')]); // 8.20.0: condition / then / else
  return l;
}

// the keys that make a section a panel for one part of the home (8.10.0 – 8.16.0)
const RS_SEC_PANELS=['appliances','water','air','cleaning','weather','computer','arrivals','charger'];
function rsSecKeys(sec){
  const has=function(k){return sec[k]!==undefined&&sec[k]!==null;},pan=RS_SEC_PANELS.filter(has),til=['tiles','source','domain'],crd=['card','wide'];
  return pan.length?pan:til.some(has)?til:has('card')?crd:RS_SEC_PANELS.concat(til,crd);
}
function rsLabel(k){const s=String(k).replace(/_/g,' ');return s.charAt(0).toUpperCase()+s.slice(1);}
// 7.7.0: a field's label and its one-line hint, in the studio's language ('schema.key' first, then
// the key; 'Label|hint'). A key without an entry keeps its name, written as words.
function rsFieldText(ctx,key,schema){
  const lang=ctx.lang||'en';
  const pick=function(tb){if(!tb)return null;const v=(schema&&tb[schema+'.'+key]!=null)?tb[schema+'.'+key]:tb[key];return v==null?null:String(v);};
  let v=pick(RS_FIELD_TXT[lang]);if(v==null&&lang!=='en')v=pick(RS_FIELD_TXT.en);
  if(v==null)return{l:(ctx.labels&&ctx.labels[key])||rsLabel(key),h:''};
  const i=v.indexOf('|');
  return i<0?{l:v,h:''}:{l:v.slice(0,i),h:v.slice(i+1)};
}
// 'enum:a|b|obj:x' → ['enum:a|b','obj:x'] (same rule as the schema registry)
function rsAlts(t){
  const parts=String(t).split('|'),out=[];
  for(const p of parts){
    const prev=out.length?out[out.length-1]:'';
    if(prev.indexOf('enum:')===0&&!/^(enum|obj|list|prof):/.test(p))out[out.length-1]+='|'+p;
    else out.push(p);
  }
  return out;
}
const RS_SIMPLE=['str','num','bool','len','url','entity','tmpl','color'];
function rsIsSimple(a){return RS_SIMPLE.indexOf(a)>=0||a.indexOf('enum:')===0;}
// the simple alternative of a union that fits the value now set (null → only YAML can show it)
function rsPickSimple(alts,v){
  const s=alts.filter(rsIsSimple);
  if(!s.length)return null;
  if(v===undefined||v===null)return s[0];
  const ty=typeof v;
  if(ty==='boolean')return s.indexOf('bool')>=0?'bool':null;
  if(ty==='number')return s.find(function(a){return a==='num'||a==='len';})||s.find(function(a){return a==='str';})||null;
  if(ty==='string'){
    const en=s.find(function(a){return a.indexOf('enum:')===0&&a.slice(5).split('|').indexOf(v)>=0;});
    if(en)return en;
    return s.find(function(a){return a!=='bool'&&a!=='num'&&a.indexOf('enum:')!==0;})||s.find(function(a){return a.indexOf('enum:')===0;})||null;
  }
  return null;
}

// ---- shared data: icon list (from Home Assistant itself), entity index ----------------------
let rsIconList=null,rsIconP=null;
function rsLoadIcons(){
  if(rsIconList)return Promise.resolve(rsIconList);
  if(rsIconP)return rsIconP;
  if(typeof fetch!=='function')return Promise.resolve(null);
  rsIconP=fetch('/static/mdi/iconList.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(l){rsIconList=(Array.isArray(l)?l:[]).map(function(x){return{n:'mdi:'+x.name,k:(x.keywords||[]).join(' ').toLowerCase()};});return rsIconList;})
    .catch(function(){rsIconP=null;return null;});
  return rsIconP;
}
function rsEntityIndex(hass){
  const st=(hass&&hass.states)||{},ents=(hass&&hass.entities)||{},devs=(hass&&hass.devices)||{},areas=(hass&&hass.areas)||{};
  return Object.keys(st).map(function(id){
    const s=st[id],a=s.attributes||{};
    const reg=ents[id]||{};
    const aid=reg.area_id||(reg.device_id&&devs[reg.device_id]&&devs[reg.device_id].area_id)||'';
    const area=aid&&areas[aid]?(areas[aid].name||''):'';
    return{id:id,dom:id.split('.')[0],name:a.friendly_name||'',area:area,state:s.state,unit:a.unit_of_measurement||''};
  });
}

// ---- field shell ------------------------------------------------------------------------------
function rsFieldBox(label,key,wide,msgs){
  const box=rsEl('div',{class:'pf-field'+(wide?' wide':''),'data-key':key});
  box.appendChild(rsEl('label',{class:'pf-l',text:label}));
  return box;
}
// pinned validation: the schema's findings for this key, under the field (refreshed in place)
function rsMsgs(box,msgs){
  Array.prototype.slice.call(box.children).forEach(function(c){if(c.classList.contains('v'))c.remove();});
  box.classList.toggle('has-error',(msgs||[]).some(function(m){return m.level==='error';}));
  (msgs||[]).forEach(function(m){box.appendChild(rsEl('div',{class:'pf-msg v '+m.level,text:m.msg}));});
}

// ---- pickers (dropdown list under an input, inside the studio's shadow root) ------------------
function rsPicker(input,getItems,onPick,render){
  const wrap=rsEl('div',{class:'rs-pick'});
  input.parentNode&&input.parentNode.replaceChild(wrap,input);
  wrap.appendChild(input);
  const list=rsEl('div',{class:'rs-list',role:'listbox'});
  wrap.appendChild(list);
  let items=[],act=-1;
  const close=function(){wrap.classList.remove('open');act=-1;};
  const paint=function(){
    list.innerHTML='';
    items.slice(0,60).forEach(function(it,i){
      const row=rsEl('div',{class:'rs-opt'+(i===act?' act':''),role:'option'});
      render(row,it);
      row.addEventListener('mousedown',function(e){e.preventDefault();onPick(it);close();});
      list.appendChild(row);
    });
    if(!items.length)list.appendChild(rsEl('div',{class:'rs-opt none',text:'—'}));
  };
  // on focus the whole list (the value already set is not a search); typing filters it
  const refresh=function(q){Promise.resolve(getItems(q)).then(function(r){items=r||[];act=-1;paint();});};
  input.addEventListener('focus',function(){wrap.classList.add('open');refresh('');});
  input.addEventListener('input',function(){wrap.classList.add('open');refresh(input.value);});
  input.addEventListener('blur',function(){setTimeout(close,120);});
  input.addEventListener('keydown',function(e){
    if(!wrap.classList.contains('open'))return;
    if(e.key==='ArrowDown'){e.preventDefault();act=Math.min(items.length-1,act+1);paint();}
    else if(e.key==='ArrowUp'){e.preventDefault();act=Math.max(0,act-1);paint();}
    else if(e.key==='Enter'&&act>=0&&items[act]){e.preventDefault();onPick(items[act]);close();}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
  });
  wrap._rsClose=close;
  return wrap;
}
// entity picker: search id / friendly name / area, preferred domains first, live state shown
function rsEntityInput(ctx,value,domains,onChange,ph){
  const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:ph||((domains&&domains[0]||'light')+'.living_room')});
  inp.value=value||'';
  const hint=rsEl('div',{class:'pf-sub'});
  const showHint=function(){
    const v=inp.value.trim();
    const st=v&&ctx.hass&&ctx.hass.states&&ctx.hass.states[v];
    hint.className='pf-sub'+(v&&!st?' warn':'');
    hint.textContent=!v?'':(st?((st.attributes&&st.attributes.friendly_name?st.attributes.friendly_name+' · ':'')+st.state+(st.attributes&&st.attributes.unit_of_measurement?' '+st.attributes.unit_of_measurement:'')):ctx.t('ent_missing'));
  };
  const box=rsEl('div',{class:'pf-ent'});box.appendChild(inp);
  rsPicker(inp,function(q){
    q=String(q||'').trim().toLowerCase();
    const idx=rsEntityIndex(ctx.hass);
    const pref=domains||[];
    return idx.filter(function(e){return!q||e.id.toLowerCase().indexOf(q)>=0||e.name.toLowerCase().indexOf(q)>=0||e.area.toLowerCase().indexOf(q)>=0;})
      .sort(function(a,b){const pa=pref.indexOf(a.dom)<0?99:pref.indexOf(a.dom),pb=pref.indexOf(b.dom)<0?99:pref.indexOf(b.dom);return pa-pb||a.id.localeCompare(b.id);});
  },function(e){inp.value=e.id;showHint();onChange(e.id);},function(row,e){
    row.appendChild(rsEl('span',{class:'o-main',text:e.name||e.id}));
    row.appendChild(rsEl('span',{class:'o-sub',text:e.id+(e.area?' · '+e.area:'')}));
    row.appendChild(rsEl('span',{class:'o-st',text:e.state+(e.unit?' '+e.unit:'')}));
  });
  inp.addEventListener('change',function(){showHint();onChange(inp.value.trim()||undefined);});
  box.appendChild(hint);showHint();
  return box;
}
function rsIconInput(ctx,value,onChange){
  const box=rsEl('div',{class:'pf-icon'});
  const prev=rsIcon(value||'mdi:help-circle-outline');prev.classList.add('pf-icprev');
  const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:'mdi:lightbulb'});
  inp.value=value||'';
  box.appendChild(prev);box.appendChild(inp);
  rsPicker(inp,function(q){
    q=String(q||'').trim().toLowerCase().replace(/^mdi:/,'');
    return rsLoadIcons().then(function(list){
      if(!list)return[];
      if(!q)return list.slice(0,60);
      const a=[],b=[];
      for(const x of list){if(x.n.indexOf(q)>=0)a.push(x);else if(x.k.indexOf(q)>=0)b.push(x);if(a.length>60)break;}
      return a.concat(b).slice(0,60);
    });
  },function(x){inp.value=x.n;prev.setAttribute('icon',x.n);onChange(x.n);},function(row,x){
    row.classList.add('ic');row.appendChild(rsIcon(x.n));row.appendChild(rsEl('span',{class:'o-main',text:x.n}));
  });
  inp.addEventListener('change',function(){const v=inp.value.trim();prev.setAttribute('icon',v||'mdi:help-circle-outline');onChange(v||undefined);});
  return box;
}

// ---- simple widgets ----------------------------------------------------------------------------
function rsSimpleWidget(ctx,a,value,onChange,o){
  o=o||{};
  if(a==='bool'){
    const cb=rsEl('input',{type:'checkbox',class:'pf-cb'});cb.checked=value===true;
    cb.addEventListener('change',function(){onChange(cb.checked?true:(o.dflt===true?false:undefined));});
    return cb;
  }
  if(a.indexOf('enum:')===0){
    const sel=rsEl('select',{class:'pf-in'});
    sel.appendChild(rsEl('option',{value:'',text:o.ph?'— '+o.ph+' —':(o.dflt!==undefined?'— '+ctx.t('dflt')+' ('+o.dflt+') —':'— '+ctx.t('not_set')+' —')}));
    a.slice(5).split('|').forEach(function(v){sel.appendChild(rsEl('option',{value:v,text:v===''?'(empty)':v}));});
    if(value!==undefined&&value!==null&&a.slice(5).split('|').indexOf(String(value))<0)sel.appendChild(rsEl('option',{value:String(value),text:String(value)+' ?'}));
    sel.value=value==null?'':String(value);
    sel.addEventListener('change',function(){onChange(sel.value===''?undefined:sel.value);});
    return sel;
  }
  if(a==='entity')return rsEntityInput(ctx,value,o.domains,onChange,o.ph);
  if(a==='color'){
    const box=rsEl('div',{class:'pf-color'});
    const sw=rsEl('input',{type:'color'});
    const tx=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:'#ffb35c / rgba(…) / var(--…)'});
    tx.value=value||'';
    if(/^#[0-9a-f]{6}$/i.test(value||''))sw.value=value;else sw.classList.add('unset'); // no colour set: not a black swatch
    sw.addEventListener('input',function(){sw.classList.remove('unset');tx.value=sw.value;});
    sw.addEventListener('change',function(){tx.value=sw.value;onChange(sw.value);});
    tx.addEventListener('change',function(){const v=tx.value.trim();const hex=/^#[0-9a-f]{6}$/i.test(v);if(hex)sw.value=v;sw.classList.toggle('unset',!hex);onChange(v||undefined);});
    box.appendChild(sw);box.appendChild(tx);
    return box;
  }
  if(a==='tmpl'){
    const ta=rsEl('textarea',{class:'pf-in mono',rows:'2',spellcheck:'false',placeholder:'{{ states(\'sensor.x\') }}'});ta.value=value==null?'':String(value);
    ta.addEventListener('change',function(){onChange(ta.value===''?undefined:ta.value);});
    return ta;
  }
  if(o.icon)return rsIconInput(ctx,value,onChange);
  const inp=rsEl('input',{type:a==='num'?'number':'text',class:'pf-in',spellcheck:'false'});
  if(a==='num')inp.step='any';
  if(a==='len')inp.placeholder='10% · 24px';
  if(a==='url')inp.placeholder='/local/…';
  if(o&&o.dflt!=null&&typeof o.dflt!=='object'&&!inp.placeholder)inp.placeholder=String(o.dflt)+' · '+ctx.t('dflt'); // 8.0.0-beta.3: an empty field shows the value it falls back to
  if(o.ph)inp.placeholder=o.ph; // the value a room inherits from the shared defaults
  inp.value=value==null?'':String(value);
  // suggestions grounded in the config or Home Assistant (section / group / room ids, areas…);
  // any other value can still be typed
  if(o.choices&&o.choices.length&&a!=='num'){
    const dl=rsEl('datalist',{id:'rs-dl-'+Math.random().toString(36).slice(2)});
    o.choices.forEach(function(c){dl.appendChild(rsEl('option',{value:c[0],label:c[1]!==c[0]?c[1]:null}));});
    inp.setAttribute('list',dl.id);
    const box=rsEl('div',{class:'pf-dl'});box.appendChild(inp);box.appendChild(dl);
    inp.addEventListener('change',function(){const v=inp.value.trim();if(v===''){onChange(undefined);return;}onChange(v);});
    return box;
  }
  inp.addEventListener('change',function(){
    const v=inp.value.trim();
    if(v===''){onChange(undefined);return;}
    onChange((a==='num'||typeof value==='number')&&isFinite(Number(v))?Number(v):v); // a number stays a number
  });
  if(a==='url'){
    const box=rsEl('div',{class:'pf-url'});box.appendChild(inp);
    const img=rsEl('div',{class:'pf-thumb'});
    const set=function(){img.style.backgroundImage=inp.value.trim()?'url("'+inp.value.trim().replace(/"/g,'%22')+'")':'';};
    inp.addEventListener('change',set);set();
    box.appendChild(img);
    if(ctx.hass&&typeof ctx.hass.fetchWithAuth==='function'){ // 8.17.0: a file straight from the form, made smaller on the way
      const msg=rsEl('div',{class:'pf-sub pf-upm',text:RS_PIC_NOTES[inp.value]||''});
      rsPicButton({t:ctx.t,hass:ctx.hass,I:ctx.I,msg:msg,bare:true,onUrl:function(u,r){
        RS_PIC_NOTES[u]=r.note;inp.value=u;set();onChange(u); // the form is drawn again after the change: the note goes with the address
      }}).forEach(function(x){box.appendChild(x);});
      return rsEl('div',{class:'pf-urlw'},[box,msg]);
    }
    return box;
  }
  return inp;
}
// YAML for structured values (lists, objects, conditions, cards…): committed only when it parses
function rsYamlWidget(ctx,value,onChange,rows){
  const box=rsEl('div',{class:'pf-yaml'});
  const ta=rsEl('textarea',{class:'pf-in mono',rows:String(rows||3),spellcheck:'false'});
  ta.value=value===undefined?'':ctx.I.yaml.s(value);
  const err=rsEl('div',{class:'pf-msg error'});
  ta.addEventListener('change',function(){
    const s=ta.value;
    if(!s.trim()){err.textContent='';onChange(undefined);return;}
    const r=ctx.I.yaml.pe(s);
    if(r.err){err.textContent=r.err;return;}
    err.textContent='';onChange(r.val);
  });
  box.appendChild(ta);box.appendChild(err);
  return box;
}

// ---- action builder (same types and keys as the editor's, ROC_ACT_TYPES) ----------------------
function rsActType(ctx,a){
  if(a===undefined||a===null||a==='')return'';
  if(typeof a!=='object'||Array.isArray(a))return'custom';
  if('condition'in a)return Object.keys(a).every(function(k){return k==='condition'||k==='then'||k==='else';})&&rsCoParse(a.condition)?'when':'custom'; // 8.20.0
  const t=a.action;
  if(t==='call-service')return(a.service||a.perform_action)?'perform-action':'custom';
  return rsActTypes(ctx).some(function(x){return x[0]===t;})?t:'custom';
}
function rsActionWidget(ctx,value,onChange,o){
  const box=rsEl('div',{class:'pf-act'});
  const t0=rsActType(ctx,value);
  const sel=rsEl('select',{class:'pf-in'});
  rsActTypes(ctx).forEach(function(x){sel.appendChild(rsEl('option',{value:x[0],text:x[1]}));});
  sel.value=t0;
  box.appendChild(sel);
  const body=rsEl('div',{class:'pf-actbody'});box.appendChild(body);
  let cur=value;
  const A=function(){return(cur&&typeof cur==='object'&&!Array.isArray(cur))?cur:{};};
  // KEEP: same type → start from the old object; another type → a new one (confirmation / haptic carried)
  const base=function(t){
    const a=A();
    if(rsActType(ctx,cur)===t)return JSON.parse(rsJ(a));
    const n={action:t};
    ['confirmation','haptic'].concat(/popup$/.test(t)&&/popup$/.test(String(a.action))?['title','size','content']:[]).forEach(function(k){if(a[k]!==undefined)n[k]=JSON.parse(rsJ(a[k]));}); // from one popup to the other with all it has
    return n;
  };
  const commit=function(v){cur=v;onChange(v);};
  const field=function(label,w){const f=rsEl('div',{class:'pf-sub2'});f.appendChild(rsEl('label',{class:'pf-l',text:label}));f.appendChild(w);body.appendChild(f);};
  const opts=function(list,val,cb){
    const s=rsEl('select',{class:'pf-in'});s.appendChild(rsEl('option',{value:'',text:'— '+ctx.t('choose')+' —'}));
    list.forEach(function(x){s.appendChild(rsEl('option',{value:x[0],text:x[1]}));});
    if(val&&!list.some(function(x){return x[0]===String(val);}))s.appendChild(rsEl('option',{value:String(val),text:val+' ?'}));
    s.value=val==null?'':String(val);s.addEventListener('change',function(){cb(s.value);});return s;
  };
  const set=function(t,k,v){const n=base(t);n.action=t;if(v===undefined||v==='')delete n[k];else n[k]=v;commit(n);};
  const draw=function(t){
    body.innerHTML='';let late=null;
    const a=A(),same=rsActType(ctx,cur)===t;
    if(t==='more-info'||t==='toggle')field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:(o&&o.entity)||'',null,function(v){set(t,'entity',v);}));
    else if(t==='lights'){field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:'',['light','switch'],function(v){set(t,'entity',v);}));const rw=rsSimpleWidget(ctx,'str',same?a.room:'',function(v){set(t,'room',v);},{choices:(ctx.choices&&ctx.choices('rooms'))||null});field(ctx.t('f_room'),rw);} // 7.4.0: a light, or a room's light controls
    else if(t==='heating'){field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:'',['climate'],function(v){set(t,'entity',v);})); // 7.2.0: the heating controller of this thermostat
      field(ctx.t('f_view'),opts([['controller',ctx.t('hv_controller')],['simple',ctx.t('hv_simple')],['check',ctx.t('hv_check')],['log',ctx.t('hv_log')]],same?a.view:'',function(v){set(t,'view',v);}));} // 7.5.0: what it opens
    else if(t==='navigate'){const i=rsSimpleWidget(ctx,'str',same?(a.navigation_path!==undefined?a.navigation_path:a.path):'',function(v){const n=base(t);delete n.path;if(v)n.navigation_path=v;else delete n.navigation_path;commit(n);});i.placeholder='/lovelace/0';field(ctx.t('f_path'),i);}
    else if(t==='url'){const i=rsSimpleWidget(ctx,'str',same?(a.url_path!==undefined?a.url_path:a.url):'',function(v){const n=base(t);delete n.url;if(v)n.url_path=v;else delete n.url_path;commit(n);});i.placeholder='https://…';field('URL',i);}
    else if(t==='perform-action'){
      const svc=rsSimpleWidget(ctx,'str',same?(a.perform_action!==undefined?a.perform_action:a.service):'',function(v){const n=base(t);delete n.service;if(n.service_data!==undefined&&n.data===undefined)n.data=n.service_data;delete n.service_data;if(v)n.perform_action=v;else delete n.perform_action;commit(n);});
      svc.placeholder='script.turn_on';
      const dl=rsEl('datalist',{id:'rs-svc-'+Math.random().toString(36).slice(2)});
      const sv=(ctx.hass&&ctx.hass.services)||{};Object.keys(sv).forEach(function(d){Object.keys(sv[d]).forEach(function(s){dl.appendChild(rsEl('option',{value:d+'.'+s}));});});
      svc.setAttribute('list',dl.id);body.appendChild(dl);
      field(ctx.t('f_service'),svc);
      const te=same&&a.target&&typeof a.target==='object'&&typeof a.target.entity_id==='string'?a.target.entity_id:'';
      field(ctx.t('f_target'),rsEntityInput(ctx,te,null,function(v){const n=base(t);const tg=(n.target&&typeof n.target==='object')?Object.assign({},n.target):{};if(v)tg.entity_id=v;else delete tg.entity_id;if(Object.keys(tg).length)n.target=tg;else delete n.target;commit(n);}));
      field(ctx.t('f_data'),rsYamlWidget(ctx,same?(a.data!==undefined?a.data:a.service_data):undefined,function(v){const n=base(t);delete n.service_data;if(v&&typeof v==='object')n.data=v;else delete n.data;commit(n);},2));
    }
    else if(t==='open-section')field(ctx.t('f_section'),opts(((ctx.work.sections)||[]).map(function(s){return[String(s.id||''),String(s.title||s.id||'')];}),same?a.section:'',function(v){set(t,'section',v);}));
    else if(t==='shared'){ // 8.5.0: one of the card's shared actions
      const L=Array.isArray(ctx.work.actions)?ctx.work.actions:[],cur1=same?a.id:'';
      field(ctx.t('f_shared'),opts(L.filter(rsIsObj).map(function(x){return[String(x.id),String(x.name||x.id)];}),cur1,function(v){set(t,'id',v);draw(t);}));
      const i=L.findIndex(function(x){return x&&String(x.id)===String(cur1);});
      if(!L.length)body.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('sh_none')}));
      if(i>=0&&ctx.goPath)body.appendChild(rsEl('div',{class:'pf-links'},[
        rsEl('button',{type:'button',class:'pf-link','data-act':'sh-edit',text:ctx.t('sh_edit',{n:rsActUses(ctx.work,cur1)}),onclick:function(){ctx.goPath('actions['+i+']');}}),
        rsEl('button',{type:'button',class:'pf-link','data-act':'sh-copy',text:ctx.t('sh_copy'),onclick:function(){commit(JSON.parse(rsJ(L[i].do||{action:'none'})));ctx.rerender();}})]));
    }
    else if(t==='switch-room')field(ctx.t('room'),opts(((ctx.work.rooms)||[]).map(function(r){return[String(r.id||''),String(r.name||r.id||'')];}),same?a.room:'',function(v){set(t,'room',v);}));
    else if(t==='toggle-group'||t==='show-group'||t==='hide-group'){
      const ids=[];[].concat(ctx.scope.groups||[],ctx.work.groups||[]).forEach(function(g){if(g&&g.id&&ids.indexOf(g.id)<0)ids.push(g.id);});
      field(ctx.t('f_group'),opts(ids.map(function(g){return[g,g];}),same?a.group:'',function(v){set(t,'group',v);}));
    }
    else if(t==='popup'||t==='browser-mod-popup'){ // 8.0.0: title, size and the content — a card, in its own editor
      const ti=rsSimpleWidget(ctx,'str',same?a.title:'',function(v){set(t,'title',v);});field(ctx.t('f_title'),ti);
      field(ctx.t('f_size'),opts((t==='popup'?RS_NC_OWN:RS_NC_SIZES).map(function(x){return[x,x];}),same?a.size:'',function(v){set(t,'size',v);}));
      const ct=same?a.content:undefined;
      const y=rsYamlWidget(ctx,ct,function(v){const n=base(t);if(v===undefined)delete n.content;else n.content=v;commit(n);ctx.rerender();},rsNcIsCard(ct)?10:3);
      if(rsNcIsCard(ct))late=rsNest(ctx,ctx.t('f_content')+' · YAML','y:'+((o&&o.rel)||'')+t,0,y);else field(ctx.t('f_content'),y); // 8.20.0: the cards themselves first
    }
    else if(t==='when'){ // 8.20.0: one action or another, by a condition
      const w=same?A():{condition:{entity:'',state:'on'},then:cur};
      const wset=function(k,v){const n=JSON.parse(rsJ(rsActType(ctx,cur)==='when'?A():w));if(v===undefined){if(k==='condition')n[k]={};else delete n[k];}else n[k]=v;commit(n);};
      field(ctx.t('cv_when'),rsCondWidget(ctx,w.condition,function(v){wset('condition',v);}));
      field(ctx.t('co_then'),rsActionWidget(ctx,w.then,function(v){wset('then',v);},{entity:o&&o.entity,shared:true}));
      field(ctx.t('cv_else'),rsActionWidget(ctx,w.else,function(v){wset('else',v);},{entity:o&&o.entity,shared:true}));
    }
    else if(t==='custom')field('YAML',rsYamlWidget(ctx,cur,function(v){commit(v);ctx.rerender();},3));
    // the cards of a popup anywhere in this action (then / else, perform-action browser_mod.popup…)
    const ncs=[];if(t!=='when')rsNcWalkAction(A(),[],ncs,null);
    const pop=(t==='popup'||t==='browser-mod-popup')&&same&&!rsNcIsCard(a.content)&&a.content===undefined;
    const ncb=rsNcBox(ctx,ncs,A(),function(v){commit(v);},pop?{add:function(n){const nn=base(t);nn.content=n;commit(nn);},addLabel:ctx.t('nc_choose')}:null);
    if(ncb)body.appendChild(ncb);
    if(late)body.appendChild(late);
    // 8.5.0: anything longer than a tap on one entity can be shared with other places
    if(ctx.shareAct&&same&&!(o&&o.shared)&&['popup','browser-mod-popup','perform-action','url','custom','when'].indexOf(t)>=0&&rsIsObj(cur)&&(cur.condition!==undefined||cur.action!==undefined))
      body.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'sh-share',title:ctx.t('sh_share_h'),text:ctx.t('sh_share'),onclick:function(){ctx.shareAct(cur);}})]));
  };
  sel.addEventListener('change',function(){
    const t=sel.value;
    if(t===''){commit(undefined);draw('');return;}
    if(t==='custom'){draw('custom');return;}
    if(t==='when'){const n={condition:{}};if(rsIsObj(cur)&&cur.action)n.then=JSON.parse(rsJ(cur));commit(n);draw(t);return;}
    const n=base(t);n.action=t;
    if((t==='more-info'||t==='toggle')&&!n.entity&&o&&o.entity)n.entity=o.entity;
    commit(n);draw(t);
  });
  draw(t0);
  return box;
}


// ---- nested objects and lists (Phase 4b, v6.45.0) -------------------------------------------------
// `obj:X` and `list:X` keys whose schema X the registry knows get a sub-form / a list editor, so
// sections and their tiles, the nav, light controls, the overview page, cover controls… are forms
// too. Schemas built on conditions stay YAML (a form would not be simpler). Depth is capped.
const RS_YAML_SCHEMAS=['cond','condVal','companion','ovSideCard'];
const RS_MAX_DEPTH=4;   // an empty object further down is not offered as a form
const RS_MAX_DEEP=9;    // 8.20.0: …but one that holds something is, and so is any list (an appliance's programs, a room's controls)
function rsFormSchema(name){const S=RocSchema.ROC_SCHEMA;return(name&&S[name]&&RS_YAML_SCHEMAS.indexOf(name)<0)?S[name]:null;}
// a shared value shown as a placeholder: the card's placeholder sketch by name, long values cut
function rsShort(ctx,v){
  const s=String(v);
  if(ctx.I&&ctx.I.isStubImg&&ctx.I.isStubImg(s))return ctx.t('stub_img');
  return s.length>48?s.slice(0,45)+'…':s;
}
function rsIsObj(v){return!!v&&typeof v==='object'&&!Array.isArray(v);}
function rsCount(v){return rsIsObj(v)?Object.keys(v).length:(Array.isArray(v)?v.length:0);}
// a short name for a list item: its title / name / id / entity…
function rsItemLabel(it,i,ctx){
  if(it==null||it==='')return'#'+(i+1);
  if(typeof it!=='object')return String(it);
  const v=it.title||it.name||it.id||it.entity||(it.daylight!==undefined&&ctx?ctx.t('day_t'):'')||(it.condition&&ctx?rsCoLine(ctx,it.condition):'')||(it.pill&&(it.pill.entity||it.pill.text))||(it.card&&it.card.type)||it.type||(it.position!=null?String(it.position)+' %':'')||(it.value!=null?String(it.value):'');
  return v?String(v):'#'+(i+1);
}
function rsNest(ctx,label,openKey,count,body,extra){
  const d=rsEl('details',{class:'pf-nest','data-nest':openKey});
  if(ctx.open.has(openKey))d.open=true;
  d.addEventListener('toggle',function(){if(d.open)ctx.open.add(openKey);else ctx.open.delete(openKey);});
  const sm=rsEl('summary',null,[rsEl('span',{class:'nl',text:label}),rsEl('span',{class:'n',text:count?String(count):''})]);
  (extra||[]).forEach(function(x){sm.appendChild(x);});
  d.appendChild(sm);d.appendChild(body);
  return d;
}
// the fields of one object of schema `name`; keys the schema does not know stay (YAML box)
function rsObjForm(ctx,name,obj,onChange,o){
  const sch=rsFormSchema(name);
  let cur=rsIsObj(obj)?obj:{};
  const grid=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined)delete n[k];else n[k]=v;cur=n;onChange(Object.keys(n).length?n:undefined);};
  const only=name==='ovRow'?RS_OVROW_KEYS[cur.type||'entity']:null; // 8.4.0: a status row shows what its kind reads
  Object.keys(sch.keys).forEach(function(k){
    const def=sch.keys[k];if(def.legacy&&cur[k]===undefined)return;
    if(only&&cur[k]===undefined&&only.concat(RS_OVROW_ALL).indexOf(k)<0)return;
    grid.appendChild(rsKeyField(ctx,k,def,cur[k],function(v){set(k,v);},{depth:o.depth,rel:o.rel+'.'+k,item:cur,schema:name}));
  });
  if(name==='blindFilm'&&ctx.tryOut)grid.insertBefore(rsEl('div',{class:'pf-field wide','data-key':'_film_try'},[rsEl('button',{type:'button',class:'btn sm','data-act':'film-try',onclick:function(){ctx.tryOut('film');}},[rsIcon('mdi:play'),rsEl('span',{text:ctx.t('film_try')})])]),grid.firstChild); // 8.20.0
  const other={};Object.keys(cur).forEach(function(k){if(!sch.keys[k]&&!(sch.hide&&sch.hide.indexOf(k)>=0))other[k]=cur[k];});
  if(Object.keys(other).length){
    const ob=rsFieldBox(ctx.t('other_keys'),'_other',true);
    ob.appendChild(rsYamlWidget(ctx,other,function(v){
      if(v===undefined)v={};if(!rsIsObj(v))return;
      const n=Object.assign({},cur);Object.keys(other).forEach(function(k){if(!(k in v))delete n[k];});Object.assign(n,v);cur=n;onChange(n);
    },2));
    grid.appendChild(ob);
  }
  return grid;
}
// a list of objects of schema `name`: one collapsible row per item, add / move / remove.
// A schema with `scalar` (light entities, nav chips…) keeps a plain string item a string.
function rsListWidget(ctx,name,arr,onChange,o){
  const sch=rsFormSchema(name);
  let cur=Array.isArray(arr)?arr:[];
  const box=rsEl('div',{class:'pf-list'});
  const sk=sch.scalar;
  const commit=function(n,rebuild){cur=n;onChange(n.length?n:undefined);if(rebuild)ctx.rerender();};
  cur.forEach(function(it,i){
    const rel=o.rel+'['+i+']';
    const scalar=sk&&(it==null||typeof it!=='object');
    const obj=scalar?(function(){const x={};if(it!=null&&it!=='')x[sk]=it;return x;})():it;
    const btn=function(icon,act,title,fn,dis){return rsEl('button',{type:'button',class:'pf-ib','data-act':act,title:title,'aria-label':title,disabled:dis?true:null,onclick:function(e){e.preventDefault();e.stopPropagation();fn();}},[rsIcon(icon)]);};
    const tools=rsEl('span',{class:'pf-tools'},[
      btn('mdi:arrow-up','up',ctx.t('move_up'),function(){const n=cur.slice();n.splice(i-1,0,n.splice(i,1)[0]);commit(n,true);},i===0),
      btn('mdi:arrow-down','down',ctx.t('move_down'),function(){const n=cur.slice();n.splice(i+1,0,n.splice(i,1)[0]);commit(n,true);},i===cur.length-1),
      btn('mdi:delete-outline','remove',ctx.t('remove'),function(){const n=cur.slice();n.splice(i,1);commit(n,true);}),
    ]);
    let body;
    if(!rsIsObj(obj)||o.depth>=RS_MAX_DEEP)body=rsYamlWidget(ctx,it,function(v){const n=cur.slice();n[i]=v;commit(n);},3);
    else body=rsObjForm(ctx,name,obj,function(v){
      let nv=v===undefined?{}:v;
      if(scalar&&Object.keys(nv).every(function(k){return k===sk;}))nv=nv[sk]!==undefined?nv[sk]:''; // still just the entity: stays a plain string
      const n=cur.slice();n[i]=nv;commit(n);
    },{depth:o.depth+1,rel:rel});
    const row=rsNest(ctx,name==='ovRow'&&!obj.name&&obj.type&&obj.type!=='entity'?ctx.t('ovr_'+obj.type):rsItemLabel(obj,i,ctx),'n:'+rel,0,body,[tools]);
    row.classList.add('pf-item');
    ctx.pin(row,rel,true);
    box.appendChild(row);
  });
  box.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'add-item',onclick:function(){
    const n=cur.slice();n.push(sk&&cur.every(function(x){return x==null||typeof x!=='object';})?'':{});
    const k='n:'+o.rel+'['+(n.length-1)+']';ctx.open.add(k);if(ctx.focusNest)ctx.focusNest(k);commit(n,true);
  }},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('add_item')})]));
  return box;
}
// 8.23.0: whose picture is on a screen: one entity, or several of which the one that plays is shown. One stays a plain value.
function rsPlayersInput(ctx,value,onChange){
  let cur=(Array.isArray(value)?value:[value]).filter(Boolean);
  const box=rsEl('div',{class:'pf-slist'}),dom=['media_player','image'];
  const commit=function(n,rebuild){cur=n;onChange(n.length>1?n:n[0]);if(rebuild)ctx.rerender();};
  cur.forEach(function(v,i){
    const w=rsEntityInput(ctx,v,dom,function(nv){const n=cur.slice();if(nv)n[i]=nv;else n.splice(i,1);commit(n,!nv);});
    box.appendChild(rsEl('div',{class:'pf-srow'},[w,rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);commit(n,true);}},[rsIcon('mdi:close')])]));
  });
  box.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',dom,function(nv){if(nv&&cur.indexOf(nv)<0)commit(cur.concat([nv]),true);},cur.length?ctx.t('player_more'):null)]));
  return box;
}
// a list of plain values (list:str / list:len): one input per value
function rsScalarList(ctx,a,arr,onChange,o){
  let cur=Array.isArray(arr)?arr.slice():[];
  const box=rsEl('div',{class:'pf-slist'});
  const commit=function(n,rebuild){cur=n;onChange(n.length?n:undefined);if(rebuild)ctx.rerender();};
  cur.forEach(function(v,i){
    const w=rsSimpleWidget(ctx,a,v,function(nv){const n=cur.slice();if(nv===undefined)n.splice(i,1);else n[i]=nv;commit(n,nv===undefined);},{choices:o.choices});
    box.appendChild(rsEl('div',{class:'pf-srow'},[w,rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);commit(n,true);}},[rsIcon('mdi:close')])]));
  });
  const add=rsSimpleWidget(ctx,a,undefined,function(nv){if(nv===undefined)return;commit(cur.concat([nv]),true);},{choices:o.choices,ph:ctx.t('add_value')});
  box.appendChild(rsEl('div',{class:'pf-srow add'},[add]));
  return box;
}

// ---- a slider (8.20.0): [min, max, step, unit, what the canvas shows while it moves] ----
const RS_RANGE={'blindFilm.light':[0,100,5,' %','filmLight'],'roomLight.radius':[0,50,1,' %','rlRadius'],'roomLight.glow':[0,100,5,' %','rlGlow'],'waterHeater.glow':[0,100,5,' %','whGlow'],'waterHeater.bow':[0,20,.5,' %','whBow'],'waterHeater.round':[0,100,5,' %','whRound']};
// 8.31.0: whose the numbers of cards, fingerprints and codes are: {number: name}
function rsWhoWidget(ctx,value,onChange){
  const box=rsEl('div',{class:'pf-slist'});let m=Object.keys(value||{}).map(function(k){return[k,String(value[k]==null?'':value[k])];});
  const put=function(re){const o={};m.forEach(function(r){if(r[0]!=='')o[r[0]]=r[1];});onChange(Object.keys(o).length?o:undefined);if(re)ctx.rerender();};
  const row=function(r,i){
    const a=rsEl('input',{type:'text',class:'pf-in','data-who':'n',style:'flex:0 0 84px;min-width:0;',placeholder:ctx.t('who_n'),'aria-label':ctx.t('who_n')}),b=rsEl('input',{type:'text',class:'pf-in','data-who':'name',style:'flex:1;min-width:0;',placeholder:ctx.t('who_name'),'aria-label':ctx.t('who_name')});a.value=r[0];b.value=r[1];
    const ch=function(){r[0]=a.value.trim();r[1]=b.value.trim();if(i<0){if(!r[0]||!r[1])return;m.push(r);put(true);}else put(false);};a.addEventListener('change',ch);b.addEventListener('change',ch);
    const l=[a,b];if(i>=0)l.push(rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){m.splice(i,1);put(true);}},[rsIcon('mdi:close')]));
    return rsEl('div',{class:'pf-srow'+(i<0?' add':'')},l);};
  m.forEach(function(r,i){box.appendChild(row(r,i));});box.appendChild(row(['',''],-1));return box;
}
function rsRangeWidget(ctx,d,value,dflt,onChange,label){
  const set=value!==undefined&&value!==null&&isFinite(Number(value)),v0=set?Number(value):dflt;
  const out=rsEl('span',{class:'pf-day-v'}),r=rsEl('input',{type:'range',class:'pf-rng',min:String(d[0]),max:String(d[1]),step:String(d[2]),'aria-label':label});r.value=String(v0);
  const back=rsEl('button',{type:'button',class:'pf-link','data-act':'range-default',text:ctx.t('dflt'),onclick:function(){r.value=String(dflt);show(false);onChange(undefined);}});
  const show=function(on){out.textContent=Math.round(+r.value)+d[3];back.hidden=!on;};
  show(set);
  r.addEventListener('input',function(){show(true);if(ctx.tryOut)ctx.tryOut(d[4],+r.value);});
  r.addEventListener('change',function(){onChange(+r.value);});
  return rsEl('div',{class:'pf-range'},[r,out,back]);
}
// which keys a kind of blind does not read (they stay in the form while they are set)
const RS_BLIND_OFF={roller:['slat_count','slat_gap','slat_width','gap_color','film'],venetian:['slat_count','film'],day_night:['slat_gap','slat_width','gap_color','film'],screen:['slat_count','slat_gap','slat_width']};
const RS_BLIND_SHIFT=['shift_turns','shift_start','shift_snap','shift_legacy'];
function rsBlindReads(item,k){
  const t=item.blind_type||'roller';
  return item[k]!==undefined||!((RS_BLIND_OFF[t]||[]).indexOf(k)>=0||(t!=='day_night'&&RS_BLIND_SHIFT.indexOf(k)>=0));
}

// ---- one field for a schema key ----------------------------------------------------------------
// prof:X → X, or {portrait, landscape} of X; unions pick the alternative that fits the value:
// a simple widget, a sub-form (obj:X), a list editor (list:X) — anything else is YAML.
// o: {depth, rel (path below the form's target, for pinned messages), item, inherit, schema}
function rsKeyField(ctx,key,def,value,onChange,o){
  o=o||{};const depth=o.depth||0,rel=o.rel||key;
  if(key==='card'&&o.lschema==='element'&&rsIsWx({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsWxField(ctx,value,onChange),rel,false); // 8.2.0
  if(key==='card'&&o.lschema==='element'&&rsIsTv({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsTvField(ctx,value,onChange),rel,false); // 8.21.0
  if(key==='card'&&o.lschema==='element'&&rsIsWh({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsWhField(ctx,value,onChange),rel,false); // 8.28.0
  if(key==='card'&&o.lschema==='element'&&rsIsBo({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsBoField(ctx,value,onChange),rel,false); // 8.29.0
  if(key==='card'&&o.lschema==='element'&&rsSee({card:value})&&RS_SEE_F[rsSee({card:value}).t]&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsSeeField(ctx,value,onChange),rel,false); // 8.31.0
  if(key==='card'&&o.lschema==='element'&&rsIsRl({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsRlField(ctx,value,onChange),rel,false); // 8.24.0
  const t=String(def.t);
  const isProf=t.indexOf('prof:')===0;
  const inner=isProf?t.slice(5):t;
  const alts=rsAlts(inner);
  const simple=rsPickSimple(alts,isProf&&rsIsObj(value)?(value.portrait!==undefined?value.portrait:value.landscape):value);
  const hasStruct=alts.some(function(a){return!rsIsSimple(a);});
  const objName=(alts.find(function(a){return a.indexOf('obj:')===0&&rsFormSchema(a.slice(4));})||'').slice(4);
  const listName=(alts.find(function(a){return a.indexOf('list:')===0&&rsFormSchema(a.slice(5));})||'').slice(5);
  const sList=alts.find(function(a){return a==='list:str'||a==='list:len';});
  const iconKey=key==='icon'&&simple==='str';
  const choices=ctx.choices?ctx.choices(key,o.schema):null;
  const inh=o.inherit;
  const kd=RS_KEY_DOMAINS[(o.schema||'')+'.'+key];
  const wo={dflt:def.d,domains:kd||(key==='base_camera'?['camera']:(key==='entity'||/entity$/.test(key)?ctx.domains:null)),icon:iconKey,choices:choices,
    ph:inh!==undefined&&inh!==null&&typeof inh!=='object'?ctx.t('shared_ph',{v:rsShort(ctx,inh)}):(RS_AUTO_ENT[(o.schema||'')+'.'+key]?rsAutoPh(ctx,(o.schema||'')+'.'+key):null)};
  const yamlMode=ctx.yamlKeys&&ctx.yamlKeys.has(rel);
  const canDeep=depth<RS_MAX_DEPTH||(depth<RS_MAX_DEEP&&(rsIsObj(value)||!!listName));
  const asObj=!yamlMode&&canDeep&&objName&&(rsIsObj(value)||(value===undefined&&!simple));
  const asList=!yamlMode&&canDeep&&!isProf&&listName&&(Array.isArray(value)||(value===undefined&&!simple));
  const asSList=!yamlMode&&!isProf&&sList&&!listName&&(value===undefined?!simple:(Array.isArray(value)&&value.every(function(x){return x==null||typeof x!=='object';})));
  const isAct=t==='action';
  const lt=rsFieldText(ctx,key,o.schema||o.lschema);
  const label=lt.l;
  const wide=isAct||asObj||asList||asSList||!simple||simple==='tmpl'||simple==='entity'||simple==='url'||iconKey||key==='clip_path'||!!RS_RANGE[(o.schema||'')+'.'+key]||(hasStruct&&(Array.isArray(value)||(rsIsObj(value)&&!isProf)));
  const box=rsFieldBox(label,key,wide);
  if(lt.h){box.appendChild(rsEl('div',{class:'pf-hint',text:lt.h}));}
  const links=rsEl('div',{class:'pf-links'});
  const link=function(txt,fn,act){links.appendChild(rsEl('button',{type:'button',class:'pf-link','data-act':act||null,text:txt,onclick:fn}));};
  const done=function(exact){if(links.childNodes.length)box.appendChild(links);ctx.pin(box,rel,exact);return box;};
  // a room that only inherits a structured value: say so, edit it in Global or copy it here
  if(value===undefined&&inh!==undefined&&inh!==null&&typeof inh==='object'){
    box.appendChild(rsEl('div',{class:'pf-inh'},[rsEl('span',{text:ctx.t('inh_shared')})]));
    link(ctx.t('inh_edit'),function(){ctx.goGlobal();},'inh-edit');
    link(ctx.t('inh_copy'),function(){onChange(JSON.parse(rsJ(inh)));ctx.open.add('n:'+rel);ctx.rerender();},'inh-copy');
    return done(false);
  }
  if(isAct){box.appendChild(rsActionWidget(ctx,value,onChange,{rel:rel,entity:o.item&&o.item.entity,shared:(o.schema||o.lschema)==='sharedAction'}));return done(false);}
  const perProf=isProf&&rsIsObj(value)&&(('portrait'in value)||('landscape'in value));
  if(perProf){
    ['portrait','landscape'].forEach(function(p){
      const row=rsEl('div',{class:'pf-prof'});row.appendChild(rsEl('span',{class:'pf-tag',text:p}));
      row.appendChild(simple?rsSimpleWidget(ctx,simple,value[p],function(v){const n=Object.assign({},value);if(v===undefined)delete n[p];else n[p]=v;value=n;onChange(Object.keys(n).length?n:undefined);},wo):rsYamlWidget(ctx,value[p],function(v){const n=Object.assign({},value);if(v===undefined)delete n[p];else n[p]=v;value=n;onChange(n);}));
      box.appendChild(row);
    });
    link(ctx.t('one_value'),function(){onChange(value.landscape!==undefined?value.landscape:value.portrait);ctx.rerender();});
    return done(false);
  }
  if(asObj){
    box.appendChild(rsNest(ctx,ctx.t('n_options',{n:rsCount(value)}),'n:'+rel,0,rsObjForm(ctx,objName,value,onChange,{depth:depth+1,rel:rel})));
    const sAlt=alts.find(rsIsSimple);
    if(sAlt)link(ctx.t('as_simple'),function(){onChange(sAlt==='bool'?true:undefined);ctx.rerender();},'as-simple');
    link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
    return done(true);
  }
  if(asList){
    box.appendChild(rsListWidget(ctx,listName,value,onChange,{depth:depth+1,rel:rel}));
    link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
    return done(true);
  }
  if(key==='who'&&o.schema==='arrLog'&&typeof value!=='string'&&!yamlMode){box.appendChild(rsWhoWidget(ctx,value,onChange));return done(false);} // 8.31.0
  if(key==='player'&&o.schema==='blindFilm'){box.appendChild(rsPlayersInput(ctx,value,onChange));return done(false);} // 8.23.0
  if(asSList){box.appendChild(rsScalarList(ctx,sList.slice(5),value,onChange,{choices:choices}));return done(false);}
  // 8.20.0: conditions, and values that depend on one, are forms (43-conditions.js)
  const cList=alts.indexOf('list:cond')>=0,cond=cList||alts.indexOf('cond')>=0,cVal=alts.indexOf('list:condVal')>=0&&Array.isArray(value),cSimple=alts.find(function(a){return rsIsSimple(a);});
  if(cond||cVal){
    const w=yamlMode?null:(cVal?rsCondValWidget(ctx,value,onChange,{simple:key==='opacity'?'num':cSimple,icon:key==='icon'}):rsCondWidget(ctx,value,onChange,{list:cList}));
    if(w){
      box.appendChild(w);
      if(cVal&&cSimple)link(ctx.t('as_simple'),function(){onChange(undefined);ctx.rerender();},'as-simple');
      link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
      return done(false);
    }
    if(yamlMode)link(ctx.t('as_form'),function(){ctx.yamlKeys.delete(rel);ctx.rerender();},'as-form');
    else if(cond)box.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('co_mixed')}));
  }
  const structured=!simple||(value!==undefined&&value!==null&&typeof value==='object');
  if(structured){
    box.appendChild(rsYamlWidget(ctx,value,onChange,Array.isArray(value)&&value.length>2?4:3));
    const ncb=rsNcField(ctx,t,value,onChange);if(ncb)box.appendChild(ncb); // 8.0.0: embedded cards → their own visual editor
    if(yamlMode&&(objName||listName)&&canDeep)link(ctx.t('as_form'),function(){ctx.yamlKeys.delete(rel);ctx.rerender();},'as-form');
    else if(alts.some(rsIsSimple)&&hasStruct)link(ctx.t('as_simple'),function(){onChange(undefined);ctx.rerender();},'as-simple');
    return done(false);
  }
  if(RS_RANGE[(o.schema||'')+'.'+key]){box.appendChild(rsRangeWidget(ctx,RS_RANGE[(o.schema||'')+'.'+key],value,def.d,onChange,label));return done(false);} // 8.20.0
  // a value that can grow into an object: show / hide "More options…" as soon as it is set / cleared
  const grows=objName&&canDeep&&(simple==='bool'||simple==='entity');
  box.appendChild(rsSimpleWidget(ctx,simple,value,grows?function(v){onChange(v);if((value===undefined||value===false)!==(v===undefined||v===false))ctx.rerender();}:onChange,wo));
  if(key==='clip_path'&&ctx.drawClip&&!Array.isArray(value))box.appendChild(rsEl('button',{type:'button',class:'btn sm','data-act':'clip-draw',onclick:function(){ctx.drawClip('clip');}},[rsIcon('mdi:vector-polygon'),rsEl('span',{text:ctx.t('clip_draw')})])); // 8.20.0
  if(isProf)link(ctx.t('per_profile'),function(){onChange({portrait:value,landscape:value});ctx.rerender();});
  if(alts.indexOf('list:condVal')>=0)link(ctx.t('as_conditions'),function(){onChange([{condition:{entity:'',state:'on'},value:value===undefined?'':value},{value:value===undefined?'':value}]);ctx.rerender();},'as-conditions');
  // a simple value that can grow into an object: `true` → {} (still on), an entity → {entity: …}
  if(objName&&canDeep&&value!==undefined){
    const ok=rsFormSchema(objName).keys;
    const grow=simple==='bool'&&value===true?{}:(simple==='entity'&&value?(ok.entity?{entity:value}:(ok.default?{default:value}:null)):null);
    if(grow)link(ctx.t('more_options'),function(){onChange(grow);ctx.open.add('n:'+rel);ctx.rerender();},'more-options');
  }
  return done(false);
}

// ---- the panel -----------------------------------------------------------------------------------
// target.kind: element | room | card (single-room card, Global, or "Card settings") | section | nav
// ctx: {t, I, hass, work, scope, item, path, findings, domains, labels, open:Set, yamlKeys:Set,
//       inherited, multi, shared (the top level a room falls back to), set(k,v), setRest(keys,obj),
//       rename(id), rerender(), goGlobal(), choices(key), select(type,id,roomIdx),
//       sectionAct(act)}
// root._rsRefresh(findings) re-pins the validation messages without rebuilding the form.
// Entity pickers that suggest only the domains a key can use (schema.key)
const RS_KEY_DOMAINS={'lightControls.adaptive':['switch'],'lightAll.entity':['light'],'ovWeather.entity':['weather'],'.weather_overlay':['weather'],'hcRoom.climate':['climate'],'hcStrategy.flow':['input_number','number','sensor'],'hcStrategy.journal':['calendar'],'hcStrategy.outdoor':['sensor'],'hcStrategy.energy':['sensor'],'hcStrategy.forecast':['weather'],'hcBlocked.entity':['select','binary_sensor','input_boolean','switch'],'hcStratRoom.climate':['climate'],'hcStratRoom.flowmeter':['input_number','number','sensor'],'heating.central_mode':['select'],'heating.water_heater':['water_heater'],'heating.boiler':['binary_sensor','switch'],'hcTariff.entity':['binary_sensor','switch','input_boolean','sensor'],'hcSupply.entity':['sensor'],'fpRoom.lights':['light','switch'],'fpLight.entity':['light','switch'],'fpRoom.climate':['climate'],'fpRoom.temperature':['sensor'],'fpRoom.humidity':['sensor'],'fpSource.anyvac':['sensor'],'fpRoom.media':['media_player'],'fpPage.presence':['sensor','person','device_tracker','input_select'],'floorplan.presence':['sensor','person','device_tracker','input_select'],'ovSignals.presence':['sensor','person','device_tracker','input_select'],'fpOpening.entity':['binary_sensor'],'fpOpening.cover':['cover'],'fpVacuum.entity':['sensor','vacuum']};
// Keys the card fills by itself when left empty (7.3.0): the placeholder names what it found
const RS_AUTO_ENT={
  'heating.central_mode':function(id,st,e){const o=st.attributes&&st.attributes.options;return e.platform==='versatile_thermostat'&&id.indexOf('select.')===0&&Array.isArray(o)&&o.indexOf('Auto')>=0&&o.indexOf('Stopped')>=0;},
  'heating.boiler':function(id,st,e){return e.platform==='versatile_thermostat'&&id.indexOf('binary_sensor.')===0&&(e.translation_key==='central_boiler_state'||/central_boiler/.test(id));}};
function rsAutoPh(ctx,k){
  const h=ctx.hass||{},E=h.entities||{},S=h.states||{},f=RS_AUTO_ENT[k];
  const id=Object.keys(E).find(function(x){return E[x]&&S[x]&&f(x,S[x],E[x]);});
  return id?ctx.t('auto_ph',{v:id}):ctx.t('auto_none');
}
// ---- 7.7.0: one place per thing ----------------------------------------------------------
// An element's keys in the same groups, in the same order, for every type: what drives it, how it
// looks, the control beside the image (blinds), where it is, what a tap does, when it shows, what
// it is linked to, and the rarely touched calibration. A key no list names is part of the look.
const RS_EL_SRC=['entity','attribute','template','text','prefix','suffix','unit','decimals','format','unavailable_text','min','max','target','vacuums','slider','card','image','state_images','conditions','label','label_template','section_status','grouping_code'];
const RS_EL_CTRL=['control'];
const RS_EL_CAL=['top_offset','shift_turns','shift_start','shift_snap','shift_legacy'];
const RS_EL_VIS=['group','visible','visible_conditions','visible_template','fade','slide'];
const RS_EL_LINK=['section','tile','nav_mini'];
// the room's (or the card's, Global's) own keys, split by where they are on the screen
const RS_ROOM_PARTS={
  main:[['main',['name','id','icon','area_match']],['photo',['base_image','base_camera','camera_refresh']]],
  image:[['image',['base_image_conditions','weather_overlay','filter_conditions','brightness_model']],['room_tap',['tap_action']]],
  cards:[['cards',['cards_above','cards_below']]],
  strip:[['strip',['hide','nav_hidden','nav_mini','weather_nav_mini','chips']]],
};
// the card's own settings, one row each in the outline
const RS_CARD_PARTS={
  layout:[['layout',['layout']],['frame',['aspect_ratio','lock_aspect','border_radius','image_fit','image_align']]],
  actions:[['shared_actions',['actions']]], // 8.5.0
  behaviour:[['presence',['room_entity','room_state_entity','follow_mode','follow_wait','follow_hold','url_sync']],['idle',['idle_return','idle_room']],['feedback',['haptic','hold_feedback','hold_color']],['image_fx',['zoom','parallax','filter_transition']]],
  ha:[['ha',['card_id','grid_options','view_layout','card_mod','test_mode']]],
};
// objects edited as a form of their own (one level up): where they live and how they are grouped
const RS_SUBS={
  nav:{owner:'card',key:'nav',schema:'nav',icon:'mdi:dots-horizontal-circle-outline',title:'nav_form',fn:'nav',groups:[
    ['main',['style','position','live','height','width','mobile_height','rows','cards_position']],['behaviour',['wheel','follow_button','dim_inactive']],
    ['nav_chips',['chips']],['nav_status',['status']],['nav_cards',['cards']],['nav_mini',['mini']]]},
  heating:{owner:'card',key:'heating',schema:'heating',icon:'mdi:radiator',title:'hc_form',fn:'heat',groups:[
    ['hc_rooms',['rooms']],['hc_quick',['quick','step','range','durations','evening','morning']],['hc_simple',['simple','normal','guard','away']],
    ['hc_house',['central_mode','water_heater','boiler','heater_alert','tariff','supply']],['hc_admin',['admin','failure_detection','log']],['hc_strategy',['strategy']]]},
  lights:{owner:'room',key:'light_controls',schema:'lightControls',icon:'mdi:tune-vertical',title:'lc_form',fn:'ctl',groups:[
    ['lc_lights',['entities']],['look',['style','columns','height','color_low','color_high','bg_off']],['lc_room',['all','adaptive']],['lc_ctl',['hold','warmth','presets','moods']],['lc_lux',['lux_sensor','lux_max']]]},
  // the overview page's own settings, one outline row per part (7.7.0)
  ovpage:{owner:'room',key:'overview',schema:'overview',icon:'mdi:view-dashboard-outline',title:'ov_page',fn:'nav',groups:[
    ['ov_grid',['grid']],['ov_status',['weather','status']],['ov_header',['header']],['ov_sides',['left','right']],['ov_dock',['dock','signals']],['ov_look',['background','transition','transition_duration','gap','padding']]]},
  tile:{owner:'room',key:'overview_tile',schema:'overviewTile',icon:'mdi:view-grid-outline',title:'tile_form',fn:'nav',groups:[
    ['main',['name','show_name','hidden','focus','chips']],['actions',['tap_action','hold_action','double_tap_action','hold_delay']]]},
};
// the overview page's parts in the outline
const RS_OV_ROW={ov_grid:{icon:'mdi:view-grid-outline',fn:'nav'},ov_status:{icon:'mdi:format-list-bulleted',fn:'info'},ov_header:{icon:'mdi:page-layout-header',fn:'info'},ov_sides:{icon:'mdi:page-layout-sidebar-left',fn:'info'},
  ov_dock:{icon:'mdi:dock-bottom',fn:'info'},ov_look:{icon:'mdi:palette-outline',fn:'mood'}};
// a room part / card part in the outline → its title, icon and colour
const RS_PART_ROW={
  image:{icon:'mdi:weather-partly-cloudy',fn:'mood',title:'p_image'},
  cards:{icon:'mdi:view-agenda-outline',fn:'info',title:'p_cards'},
  strip:{icon:'mdi:view-carousel-outline',fn:'nav',title:'p_strip'},
  layout:{icon:'mdi:view-quilt-outline',fn:'tech',title:'p_layout'},
  behaviour:{icon:'mdi:walk',fn:'tech',title:'p_behaviour'},
  actions:{icon:'mdi:share-variant-outline',fn:'ctl',title:'p_actions'}, // 8.5.0
  ha:{icon:'mdi:code-braces',fn:'tech',title:'p_ha'},
};
// group → icon in the inspector
const RS_GROUP_ICON={main:'mdi:information-outline',shows:'mdi:link-variant',look:'mdi:palette-outline',control:'mdi:tune-variant',position:'mdi:arrow-all',
  actions:'mdi:gesture-tap',visibility:'mdi:eye-outline',links:'mdi:connection',calib:'mdi:wrench-outline',advanced:'mdi:code-braces',photo:'mdi:image-outline',
  image:'mdi:weather-partly-cloudy',room_tap:'mdi:gesture-tap',cards:'mdi:view-agenda-outline',strip:'mdi:view-carousel-outline',overview:'mdi:view-dashboard-outline',
  layout:'mdi:view-quilt-outline',frame:'mdi:crop-landscape',presence:'mdi:walk',shared_actions:'mdi:share-variant-outline',idle:'mdi:timer-refresh-outline',feedback:'mdi:vibrate',image_fx:'mdi:image-filter-hdr',ha:'mdi:code-braces',
  behaviour:'mdi:cog-outline',nav_chips:'mdi:label-outline',nav_status:'mdi:home-heart',nav_cards:'mdi:card-bulleted-outline',nav_mini:'mdi:image-outline',
  ov_grid:'mdi:view-grid-outline',ov_status:'mdi:format-list-bulleted',ov_header:'mdi:page-layout-header',ov_sides:'mdi:page-layout-sidebar-left',ov_dock:'mdi:dock-bottom',ov_look:'mdi:palette-outline',
  hc_rooms:'mdi:door',hc_quick:'mdi:thermometer',hc_simple:'mdi:gesture-tap-button',hc_house:'mdi:home-thermometer-outline',hc_admin:'mdi:shield-account-outline',hc_strategy:'mdi:compass-outline',
  lc_lights:'mdi:lightbulb-outline',lc_room:'mdi:lightbulb-group-outline',lc_ctl:'mdi:gesture-tap-hold',lc_lux:'mdi:brightness-6',panel:'mdi:dock-window',content:'mdi:view-grid-outline',floorplan:'mdi:floor-plan',room_nav:'mdi:view-carousel-outline',
  fp_states:'mdi:link-variant',fp_shows:'mdi:palette-outline',fp_actions:'mdi:gesture-tap',fp_geom:'mdi:vector-square',fp_clean:'mdi:robot-vacuum'};
function rsElementGroups(order){
  const isIn=function(l){return function(k){return l.indexOf(k)>=0;};};
  const known=[].concat(RS_POS_KEYS,RS_ACT_KEYS,RS_VIS_KEYS,RS_PROF_KEYS,RS_EL_SRC,RS_EL_CTRL,RS_EL_CAL,['id']);
  return[
    ['shows',order.filter(isIn(RS_EL_SRC))],
    ['look',order.filter(function(k){return known.indexOf(k)<0;})],
    ['control',order.filter(isIn(RS_EL_CTRL))],
    ['position',order.filter(isIn(RS_POS_KEYS))],
    ['actions',order.filter(isIn(RS_ACT_KEYS))],
    ['visibility',order.filter(isIn(RS_EL_VIS))],
    ['links',order.filter(isIn(RS_EL_LINK))],
    ['calib',order.filter(isIn(RS_EL_CAL))],
  ];
}
// where a change lands: this room only, every room (Global / inherited), the whole card
function rsScope(ctx,target){
  const multi=Array.isArray(ctx.work.rooms)&&ctx.work.rooms.length>0;
  if(target.kind==='section'||target.kind==='nav'||target.kind==='heating'||(target.kind==='card'&&target.settings))return'card';
  if(target.kind==='ovpage')return'';
  if(!multi)return'';
  if(ctx.inherited||ctx.global)return'all';
  return'room';
}
function rsFormSpec(ctx,target){
  const S=RocSchema.ROC_SCHEMA;
  const item=ctx.item;
  const place=ctx.roomLabel||'';
  if(target.kind==='element'){
    const T=RS_TYPES[target.type];
    const keys=(S[RS_SCHEMA_OF[target.type]]||{keys:{}}).keys;
    const wx=target.type!=='element'?null:rsIsWx(item)?'weather_window':rsIsTv(item)?'tv_screen':rsIsRl(item)?'room_light':rsSee(item)?rsSee(item).t:null; // 8.2.0: the weather window by its own name
    return{keys:keys,title:String(item.id),icon:wx?RS_PRESETS[wx].icon:T.icon,type:ctx.t(wx?'t_'+wx:'t_'+target.type),idRow:true,rest:'element',fn:RS_TYPE_FN[target.type],
      crumb:[place,ctx.t('ol_onimg_s'),ctx.t('fn_'+RS_TYPE_FN[target.type])],desc:ctx.t(wx?'d_'+wx:'d_'+target.type),lschema:RS_SCHEMA_OF[target.type],
      groups:rsElementGroups(Object.keys(keys))};
  }
  if(target.kind==='room'&&item.floorplan&&!item.overview){
    // v6.47.0: a floor plan page — its own settings; the plan's rooms and doors are edited on the canvas
    return{keys:Object.assign({},S.room.keys,{floorplan:{t:'bool|obj:fpPage'}}),title:String(item.name||item.id||''),icon:'mdi:floor-plan',type:ctx.t('fp_page'),rest:'room',fn:'nav',
      crumb:[ctx.t('ol_pages')],desc:ctx.t('d_fppage'),groups:[['main',['id','name','icon']],['floorplan',['floorplan']],['room_nav',['hide','nav_hidden','base_image']]]};
  }
  if(target.kind==='fproom'){
    const lk=(ctx.work.rooms||[]).find(function(r){return r&&item.room!=null&&String(r.id)===String(item.room);});
    return{keys:S.fpRoom.keys,schema:'fpRoom',title:String(item.name||(lk&&((lk.overview_tile&&lk.overview_tile.name)||lk.name))||item.room||('#'+(target.idx+1))),icon:'mdi:vector-square',type:ctx.t('t_fproom'),rest:'object',fn:'nav',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['name','room','floor','floor_color']],['fp_states',['lights','climate','temperature','humidity','media']],['fp_clean',['area','anyvac_room']],['fp_actions',['tap_action','hold_action']],['fp_geom',['label_at','polygon']]]};
  }
  if(target.kind==='fpitem'){
    const lab=item.type==='label';
    return{keys:S.fpItem.keys,schema:'fpItem',title:String(item.name||item.text||item.entity||ctx.t(lab?'fp_label_n':'fp_marker_n',{n:target.idx+1})),icon:lab?'mdi:format-text':'mdi:map-marker',type:ctx.t(lab?'fp_label':'fp_marker'),rest:'object',fn:'info',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['type','entity','attribute','name','icon','text']],['fp_shows',['show_state','prefix','suffix','decimals','active_state','color','size']],['fp_actions',['tap_action','hold_action']],['fp_geom',['at']]]};
  }
  if(target.kind==='fpdoor'){
    const win=item.type==='window';
    return{keys:S.fpOpening.keys,schema:'fpOpening',title:ctx.t(win?'fp_window_n':'fp_door_n',{n:target.n||target.idx+1}),icon:win?'mdi:window-closed-variant':'mdi:door',type:ctx.t(win?'t_fpwindow':'t_fpdoor'),rest:'object',fn:'ctl',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['type','width','at']],['fp_shows',win?['entity','cover','blind_type','invert']:['entity','mirror','outward']],['fp_actions',['tap_action','hold_action']]]};
  }
  if(RS_SUBS[target.kind]){
    const D=RS_SUBS[target.kind];
    if(target.kind==='ovpage'){
      const g=D.groups.filter(function(x){return!target.part||x[0]===target.part;}),P=RS_OV_ROW[target.part]||{};
      return{keys:(S[D.schema]||{keys:{}}).keys,schema:D.schema,title:ctx.t(target.part?'g_'+target.part:D.title),icon:P.icon||D.icon,type:target.part?ctx.t('ov_page'):'',rest:target.part?null:'object',fn:P.fn||D.fn,
        crumb:[place,ctx.t('ol_onpage_s')],desc:ctx.t('d_'+(target.part||'ovpage')),groups:g};
    }
    return{keys:(S[D.schema]||{keys:{}}).keys,schema:D.schema,title:ctx.t(D.title),icon:D.icon,type:'',rest:'object',fn:D.fn,
      crumb:D.owner==='room'&&place?[place,ctx.t('ol_around_s')]:[ctx.t('ol_card')],desc:ctx.t('d_'+target.kind),
      groups:D.groups,inheritedFrom:ctx.subInherited||null};
  }
  if(target.kind==='room'){
    const part=target.part||'main';
    const groups=part==='main'?(item.overview?[['main',['name','id','icon']]]:RS_ROOM_PARTS.main):RS_ROOM_PARTS[part];
    const row=RS_PART_ROW[part];
    return{keys:S.room.keys,title:part==='main'?String(item.name||item.id||''):ctx.t(row.title),icon:part==='main'?(item.overview?'mdi:view-dashboard-outline':'mdi:door'):row.icon,
      type:part==='main'?ctx.t(item.overview?'ov_page':'room'):'',rest:part==='main'?'room':null,fn:part==='main'?'nav':row.fn,
      crumb:part==='main'?[ctx.t('ol_pages')]:[place,ctx.t(part==='image'?'ol_onimg_s':'ol_around_s')],desc:ctx.t(part==='main'?(item.overview?'d_ovpage':'d_room'):'d_p_'+part),groups:groups};
  }
  if(target.kind==='card'){
    const keys=Object.assign({},S.room.keys,S.card.keys);
    const multi=Array.isArray(ctx.work.rooms)&&ctx.work.rooms.length>0;
    const part=target.part||'main';
    if(RS_CARD_PARTS[part]){
      const row=RS_PART_ROW[part];
      let groups=RS_CARD_PARTS[part];
      if(part==='behaviour'&&!multi)groups=groups.filter(function(g){return g[0]!=='presence'&&g[0]!=='idle';});
      if(part==='ha'&&item.test_mode===undefined)groups=[['ha',['card_id','grid_options','view_layout','card_mod']]];
      return{keys:keys,title:ctx.t(row.title),icon:row.icon,type:'',rest:null,fn:row.fn,crumb:[ctx.t('ol_card')],desc:ctx.t('d_p_'+part),groups:groups};
    }
    if(part!=='main'){ // a room part on a single-room card or in Global
      const row=RS_PART_ROW[part];
      return{keys:keys,title:ctx.t(row.title),icon:row.icon,type:'',rest:null,fn:row.fn,crumb:[place,ctx.t(part==='image'?'ol_onimg_s':'ol_around_s')].filter(Boolean),desc:ctx.t('d_p_'+part),groups:RS_ROOM_PARTS[part]};
    }
    // nothing selected: the photo of a single-room card, or what every room gets (Global)
    return{keys:keys,title:ctx.t(ctx.global?'all_rooms':'card_form'),icon:ctx.global?'mdi:home-group':'mdi:image-outline',type:'',rest:null,fn:ctx.global?'tech':'nav',
      crumb:ctx.global?[ctx.t('ol_card')]:[],desc:ctx.t(ctx.global?'d_global':'d_card'),groups:[['photo',['base_image','base_camera','camera_refresh']]]};
  }
  if(target.kind==='section'){
    // 8.16.3: a panel for one part of the home, a card, or tiles; what it is already leaves the others out
    const con=rsSecKeys(item);
    return{keys:S.section.keys,lschema:'section',title:String(item.title||item.id),icon:item.icon&&/^mdi:/.test(item.icon)?item.icon:'mdi:view-dashboard-outline',type:ctx.t('t_section'),idRow:true,rest:'object',fn:'info',
      crumb:[ctx.t('ol_card'),ctx.t('p_sections')],desc:ctx.t('d_section'),groups:[
      ['main',['title','icon','subtitle']],['panel',['placement','placement_portrait','size','columns','badge','backdrop']],
      ['content',con],['visibility',['visible_template']]]};
  }
  return null;
}
// 8.7.2: whose position is whose — room_entity.by_user, a row for each Home Assistant user. Every device somebody is
// signed in on follows their sensor, so a laptop shows where their phone is. browser_mod's IDs come and go with the
// browser's storage; they are only for a device that differs from its user (by_browser wins over by_user), folded
// away until one is set. The list of users is for admins; anyone else gets themselves and the names already set.
let RS_USERS=null; // null: not asked · a promise · the names
function rsUsers(hass){
  if(RS_USERS)return RS_USERS;
  if(!hass||typeof hass.callWS!=='function'||!(hass.user&&hass.user.is_admin))return[];
  let p;try{p=Promise.resolve(hass.callWS({type:'config/auth/list'}));}catch(_){return[];}
  RS_USERS=p.then(function(l){RS_USERS=(Array.isArray(l)?l:[]).filter(function(u){return u&&u.name&&!u.system_generated&&u.is_active!==false;}).map(function(u){return String(u.name);});return RS_USERS;},function(){RS_USERS=null;return[];});
  return RS_USERS;
}
// room_entity with one entry of by_user / by_browser set or taken out; a lone default goes back to the plain entity
function rsPresenceSet(re,map,key,v){
  const n=re&&typeof re==='object'?JSON.parse(JSON.stringify(re)):(re?{default:re}:{});
  const m=n[map]=n[map]&&typeof n[map]==='object'?n[map]:{},lc=String(key).toLowerCase();
  const old=Object.keys(m).filter(function(k){return map==='by_user'?k.toLowerCase()===lc:k===key;});
  if(v)m[old[0]||key]=v;else old.forEach(function(k){delete m[k];});
  if(!Object.keys(m).length)delete n[map];
  const ks=Object.keys(n);
  return ks.length?(ks.length===1&&n.default?n.default:n):undefined;
}
// follow_wait / follow_hold (8.9.0): seconds for a phone and for landscape, always side by side — the two are rarely the same
function rsFollowSecs(ctx,key,item){
  const ov=item.follow_mode==='overview',tx=rsFieldText(ctx,ov&&key==='follow_hold'?'follow_hold_ov':key),box=rsFieldBox(tx.l,key,true),v=item[key];
  const cur=v&&typeof v==='object'?Object.assign({},v):(v===undefined||v===null||v===''?{}:{portrait:v,landscape:v});
  box.appendChild(rsEl('div',{class:'pf-hint',text:tx.h}));
  ['portrait','landscape'].forEach(function(p){
    const d={follow_mode:item.follow_mode},w=rsSimpleWidget(ctx,'num',cur[p],function(x){
      if(x===undefined)delete cur[p];else cur[p]=Math.max(0,Number(x)||0);
      ctx.set(key,Object.keys(cur).length?Object.assign({},cur):undefined);
    },{dflt:ctx.I.rocFollowMs(d,key.slice(7),p)/1000});
    w.min='0';w.setAttribute('aria-label',tx.l+' – '+ctx.t('fw_'+p));
    box.appendChild(rsEl('div',{class:'pf-prof pf-fw'},[rsEl('span',{class:'pf-tag',text:ctx.t('fw_'+p)}),w]));
  });
  return ctx.pin(box,key,false);
}
function rsPresenceMap(ctx,item){
  const DOM=['sensor','input_select','device_tracker','person'];let re=item.room_entity;const obj=re&&typeof re==='object'?re:{};
  const bu=obj.by_user&&typeof obj.by_user==='object'?obj.by_user:{},bb=obj.by_browser&&typeof obj.by_browser==='object'?obj.by_browser:{};
  const me=String((ctx.hass&&ctx.hass.user&&ctx.hass.user.name)||''),box=rsFieldBox(ctx.t('pu_title'),'_users',true),list=rsEl('div',{class:'pf-users'});
  // the form is built again after a change (the field above shows the same key); the cursor stays with its user
  const put=function(map,key,v){
    re=rsPresenceSet(re,map,key,v);ctx.set('room_entity',re,map+'.'+key);
    setTimeout(function(){
      if(!box.isConnected)return;
      const root=box.getRootNode(),a=root.activeElement,r=a&&box.contains(a)&&a.closest('[data-user]'),n=r&&r.getAttribute('data-user');
      ctx.rerender();
      const to=n&&Array.prototype.slice.call(root.querySelectorAll('.pf-users [data-user]')).find(function(x){return x.getAttribute('data-user')===n;}),inp=to&&to.querySelector('input');
      if(inp)inp.focus({preventScroll:true});
    },0);
  };
  const fill=function(names){
    const seen={},rows=[],known={};names.forEach(function(n){known[n.toLowerCase()]=1;});
    [me].concat(names,Object.keys(bu)).forEach(function(n){const l=n.toLowerCase();if(n&&!seen[l]){seen[l]=1;rows.push(n);}});
    list.textContent='';
    rows.forEach(function(n){
      const l=n.toLowerCase(),k=Object.keys(bu).find(function(x){return x.toLowerCase()===l;}),row=rsEl('div',{class:'pf-sub2','data-user':n});
      row.appendChild(rsEl('label',{class:'pf-l',text:n+(n===me?' · '+ctx.t('pu_you'):'')}));
      row.appendChild(rsEntityInput(ctx,k?bu[k]:'',DOM,function(v){put('by_user',n,v);},'sensor.phone_area'));
      if(names.length&&!known[l]&&n!==me)row.appendChild(rsEl('div',{class:'pf-sub warn',text:ctx.t('pu_gone')}));
      list.appendChild(row);
    });
  };
  const u=rsUsers(ctx.hass);
  fill(Array.isArray(u)?u:[]);
  if(!Array.isArray(u))u.then(function(l){if(!list.contains(list.getRootNode().activeElement))fill(l);});
  box.appendChild(list);
  box.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('pu_hint')}));
  // the exception: this very device
  const bm=typeof window!=='undefined'&&window.browser_mod,id=bm&&(bm.browserID||bm.browser_id),nb=Object.keys(bb).length;
  if(id||nb){
    const d=rsEl('details',{class:'pf-bm'});if(nb||ctx.open.has('n:_bm'))d.open=true;
    d.addEventListener('toggle',function(){if(d.open)ctx.open.add('n:_bm');else ctx.open.delete('n:_bm');});
    d.appendChild(rsEl('summary',{text:ctx.t('bm_sum')+(nb?' ('+nb+')':'')}));
    if(id){
      const f=rsFieldBox(ctx.t('bm_this',{id:id}),'_bm',true);
      f.appendChild(rsEntityInput(ctx,bb[id]||'',DOM,function(v){put('by_browser',id,v);}));
      d.appendChild(f);
    }
    d.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('bm_hint')}));
    box.appendChild(d);
  }
  return box;
}
// ---- 8.0.0-beta.2: the heating strategy sets itself up (HEATING_STRATEGY_PLAN.md, decision 16) ----
// One button finds or creates what the strategy needs — the journal calendar (local_calendar
// config flow) and the flow-temperature helper (input_number), both named in the user's language —
// sets the helper to the value given, writes the baseline into the journal and fills
// heating.strategy. An existing calendar / helper of that name, or one already in the config, is
// reused, so running it twice never makes duplicates. Admins only (Home Assistant refuses others).
const RS_ST_PFX='roc-heating:';
function rsStName(lang,k,room){const cs=lang==='cs';if(k==='fm')return room+(cs?' – průtok':' – flow');return k==='cal'?(cs?'Topení – deník':'Heating journal'):(cs?'Kotel – výstupní teplota':'Heater flow temperature');}
function rsStFind(h,dom,name){const S=(h&&h.states)||{};return Object.keys(S).find(function(id){return id.indexOf(dom+'.')===0&&S[id]&&S[id].attributes&&S[id].attributes.friendly_name===name;})||'';}
function rsStWait(ctx,fn,ms){const t0=Date.now();return new Promise(function(res){(function poll(){const v=fn(ctx.hass||{});if(v||Date.now()-t0>(ms||10000))res(v||'');else setTimeout(poll,250);})();});}
function rsStLocal(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
async function rsStCreate(ctx,item,opt){
  const h=ctx.hass,lang=ctx.lang,S=Object.assign({},item.strategy&&typeof item.strategy==='object'?item.strategy:{});
  const has=function(e){return!!(e&&ctx.hass&&ctx.hass.states&&ctx.hass.states[e]);};
  // 1. the journal: a local calendar
  let J=has(S.journal)?S.journal:rsStFind(h,'calendar',rsStName(lang,'cal')),newJ=false;
  if(!J){
    let r=await h.callApi('POST','config/config_entries/flow',{handler:'local_calendar',show_advanced_options:false});
    if(r&&r.type==='form')r=await h.callApi('POST','config/config_entries/flow/'+r.flow_id,{calendar_name:rsStName(lang,'cal')});
    if(!r||r.type!=='create_entry')throw new Error(ctx.t('st_err_cal'));
    J=await rsStWait(ctx,function(hh){return rsStFind(hh,'calendar',rsStName(lang,'cal'));});
    if(!J)throw new Error(ctx.t('st_err_cal'));
    newJ=true;
  }
  // 2. the flow temperature: a smart heater's entity, or a helper set by hand
  let F=opt.entity||'',newF=false;
  if(!F){
    F=has(S.flow)&&/^input_number\./.test(S.flow)?S.flow:rsStFind(h,'input_number',rsStName(lang,'flow'));
    if(!F){
      const it=await h.callWS({type:'input_number/create',name:rsStName(lang,'flow'),min:20,max:60,step:0.5,mode:'box',unit_of_measurement:'°C',icon:'mdi:thermometer-water'});
      F='input_number.'+(it&&it.id);newF=true;
      await rsStWait(ctx,function(hh){return hh.states&&hh.states[F]?F:'';});
    }
    if(isFinite(opt.flow))await h.callService('input_number','set_value',{entity_id:F,value:opt.flow});
  }
  // 3. the baseline: the first journal entry
  const fv=isFinite(opt.flow)?opt.flow:(F&&ctx.hass.states[F]?parseFloat(ctx.hass.states[F].state):NaN);
  if(isFinite(fv)&&(newJ||newF||S.flow!==F)){
    const t=Date.now();
    await h.callService('calendar','create_event',{entity_id:J,summary:ctx.t('st_j_base',{v:String(fv).replace('.',lang==='cs'?',':'.')}),
      description:RS_ST_PFX+JSON.stringify({v:1,type:'heater',flow:fv,baseline:true}),start_date_time:rsStLocal(t),end_date_time:rsStLocal(t+60000)});
  }
  // 4. 8.0.0-beta.3: a flowmeter helper per loop ticked (l/min), and its reading as the baseline
  const rooms=Array.isArray(S.rooms)?S.rooms.map(function(r){return r&&typeof r==='object'?Object.assign({},r):{climate:String(r)};}):[];
  for(const fm of (opt.flowmeters||[])){
    if(!fm.on||!fm.climate)continue;
    let ent=rooms.find(function(r){return r.climate===fm.climate;});
    if(!ent){ent={climate:fm.climate};rooms.push(ent);}
    let M=has(ent.flowmeter)?ent.flowmeter:rsStFind(ctx.hass,'input_number',rsStName(lang,'fm',fm.name)),newM=false;
    if(!M){
      const it=await h.callWS({type:'input_number/create',name:rsStName(lang,'fm',fm.name),min:0,max:20,step:0.1,mode:'box',unit_of_measurement:'l/min',icon:'mdi:waves-arrow-right'});
      M='input_number.'+(it&&it.id);newM=true;
      await rsStWait(ctx,function(hh){return hh.states&&hh.states[M]?M:'';});
    }
    ent.flowmeter=M;
    if(isFinite(fm.value)){
      await h.callService('input_number','set_value',{entity_id:M,value:fm.value});
      if(newM){const t=Date.now();await h.callService('calendar','create_event',{entity_id:J,summary:ctx.t('st_j_fm',{r:fm.name,v:String(fm.value).replace('.',lang==='cs'?',':'.')}),
        description:RS_ST_PFX+JSON.stringify({v:1,type:'manifold',room:fm.climate,flow_lmin:fm.value,baseline:true}),start_date_time:rsStLocal(t),end_date_time:rsStLocal(t+60000)});}
    }
  }
  S.journal=J;S.flow=F;
  if(opt.energy)S.energy=opt.energy;else if(opt.energy==='')delete S.energy;
  if(opt.forecast)S.forecast=opt.forecast;else if(opt.forecast==='')delete S.forecast;
  if(rooms.length)S.rooms=rooms;
  ctx.set('strategy',S);
}
// ---- the new overview (8.4.0) -------------------------------------------------------------------
const RS_OVROW_ALL=['type','name','text','icon','color','show','visible','tap_action','hold_action','double_tap_action','picture','task'];
const RS_OVROW_KEYS={entity:['entity','active_state','chart'],heating:[],hot_water:['chart','entity','active_entity','ready'],tariff:['chart','entity','high_state','low_ends','high_ends','schedule'],appliances:['chart','entities'],vacuums:['chart','overdue_days','entities'],dehumidifiers:['section'],battery:['below','entities','exclude'],updates:['exclude']};
// a card or a pill that only shows the weather — the page's own weather takes its place
function rsOvIsWx(x){const c=x&&(x.card||x),p=x&&x.pill;return!!((p&&/^weather\./.test(String(p.entity||'')))||(c&&typeof c.type==='string'&&/weather/.test(c.type)));}
// today's overview → the new one (pure): whole photos with the labels under them, the weather, the
// status rows Home Assistant has something for, launchers with names. What is not replaced stays.
function rsOvModern(work,hass,ov){
  const S=(hass&&hass.states)||{},ids=Object.keys(S),o=ov&&typeof ov==='object'?JSON.parse(rsJ(ov)):{};
  const find=function(re){return ids.filter(function(x){return re.test(x);}).sort();};
  const used=(rsJ(o).match(/weather\.[a-z0-9_]+/g)||[]).filter(function(x){return S[x];}),wx=used[0]||find(/^weather\./)[0];
  if(wx&&o.weather===undefined)o.weather={entity:wx};
  if(o.status===undefined){
    const rows=[],H=work&&work.heating&&typeof work.heating==='object'?work.heating:{},R=work&&Array.isArray(work.rooms)?work.rooms:[];
    const plan=R.some(function(r){return r&&r.floorplan&&typeof r.floorplan==='object'&&(r.floorplan.rooms||[]).some(function(q){return q&&q.climate;});});
    if((Array.isArray(H.rooms)&&H.rooms.length)||plan)rows.push('heating');
    if(typeof H.water_heater==='string'||(H.water_heater!==false&&find(/^water_heater\./).length===1))rows.push('hot_water');
    if(H.tariff)rows.push('tariff');
    // Home Connect and alike: <appliance>_operation_state with the time left beside it
    const ap=find(/^sensor\..+_operation_state$/).map(function(x){
      const b=x.replace(/_operation_state$/,''),e={entity:x,name:String((S[x].attributes&&S[x].attributes.friendly_name)||x).replace(/\s*operation[ _]state$/i,''),active_state:'run'},l=[b+'_remaining_program_time',b+'_program_finish_time'].find(function(q){return S[q];});
      if(l)e.remaining=l;return e;});
    if(ap.length)rows.push({type:'appliances',entities:ap});
    if(find(/^vacuum\./).length)rows.push('vacuums');
    if(ids.some(function(x){return S[x].attributes&&S[x].attributes.device_class==='battery';}))rows.push('battery');
    if(find(/^update\./).length)rows.push('updates');
    if(rows.length)o.status={rows:rows};
  }
  const g=Object.assign({},o.grid&&typeof o.grid==='object'?o.grid:{});
  ['columns','style','fill','min_height','aspect_ratio'].forEach(function(k){delete g[k];});
  g.photo='whole';if(g.labels===undefined)g.labels='under';o.grid=g;
  if(o.header&&typeof o.header==='object'&&Array.isArray(o.header.items)){
    o.header.items=o.header.items.filter(function(x){return!(x&&x.nav_cards)&&!rsOvIsWx(x);});
    if(!o.header.items.length)delete o.header;
  }
  ['left','right'].forEach(function(k){
    const d=o[k];if(!d||typeof d!=='object')return;
    if(Array.isArray(d.cards))d.cards=d.cards.filter(function(x){return!rsOvIsWx(x);});
    if(!d.cards||!d.cards.length)delete o[k];else if(k==='left')delete d.width;
  });
  if(o.dock&&typeof o.dock==='object'){
    const d=Object.assign({},o.dock,{place:'side',labels:true});
    if(Array.isArray(d.lenses)&&o.status&&(o.status.rows||[]).some(function(r){return r==='heating'||(r&&r.type==='heating');}))d.lenses=d.lenses.filter(function(l){return l!=='heating';}); // its row opens the same panel
    if(d.lenses&&!d.lenses.length)delete d.lenses;
    o.dock=d;
  }
  return o;
}
function rsOvSetup(ctx,item){
  if(item.grid&&item.grid.photo==='whole'&&(item.weather||item.status))return null;
  const box=rsEl('div',{class:'pf-field wide','data-key':'_ovnew'});
  box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('ovn_intro')}));
  box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn primary','data-act':'ov-new',onclick:function(){ctx.setRest(Object.keys(item),rsOvModern(ctx.work,ctx.hass,item));}},[rsIcon('mdi:auto-fix'),rsEl('span',{text:ctx.t('ovn_use')})])]));
  return box;
}
function rsStratSetup(ctx,item){
  const S=item.strategy&&typeof item.strategy==='object'?item.strategy:null,st=(ctx.hass&&ctx.hass.states)||{};
  const ok=!!(S&&S.journal&&st[S.journal]&&S.flow&&st[S.flow]);
  const box=rsEl('div',{class:'pf-field wide pf-strat','data-key':'_strategy'});
  if(ok){box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('st_ready',{j:S.journal,f:S.flow})}));
    box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn sm','data-act':'st-setup',onclick:function(){rsStratDialog(ctx,item);}},[rsIcon('mdi:waves-arrow-right'),rsEl('span',{text:ctx.t('st_more')})])]));
    return box;}
  box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t(S?'st_broken':'st_intro')}));
  box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn primary','data-act':'st-setup',onclick:function(){rsStratDialog(ctx,item);}},[rsIcon('mdi:auto-fix'),rsEl('span',{text:ctx.t(S?'st_repair':'st_use')})])]));
  return box;
}
function rsStratDialog(ctx,item){
  const S=item.strategy&&typeof item.strategy==='object'?item.strategy:{},st=(ctx.hass&&ctx.hass.states)||{};
  const inp=rsEl('input',{type:'number',class:'pf-in',step:'0.5',min:'20',max:'90',inputmode:'decimal','data-st':'flow'});
  if(S.flow&&st[S.flow]&&isFinite(parseFloat(st[S.flow].state)))inp.value=String(parseFloat(st[S.flow].state));
  let ent=S.flow&&!/^input_number\./.test(S.flow)?S.flow:'';
  const f1=rsFieldBox(ctx.t('st_flow_now'),'_flow',true);f1.appendChild(inp);
  const f2=rsFieldBox(ctx.t('st_flow_ent'),'_flow_ent',true);f2.appendChild(rsEntityInput(ctx,ent,['sensor','number','water_heater'],function(v){ent=v;}));
  // 8.0.0-beta.3: the loops with a flowmeter on the manifold — a helper each (l/min)
  const st2=(ctx.hass&&ctx.hass.states)||{},have={};(Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&r.climate&&r.flowmeter)have[r.climate]=r.flowmeter;});
  const hr=(Array.isArray(item.rooms)?item.rooms:[]).map(function(r){const c=r&&typeof r==='object'?r.climate:r;const st=st2[c];return c?{climate:String(c),name:(r&&r.name)||(st&&st.attributes&&st.attributes.friendly_name)||String(c)}:null;}).filter(Boolean);
  const fmRows=hr.map(function(r){
    const cb=rsEl('input',{type:'checkbox','data-st-fm':r.climate});if(have[r.climate])cb.checked=true;
    const v=rsEl('input',{type:'number',class:'pf-in',step:'0.1',min:'0',max:'20',inputmode:'decimal','data-st-fmv':r.climate,placeholder:'l/min'});
    if(have[r.climate]&&st2[have[r.climate]]&&isFinite(parseFloat(st2[have[r.climate]].state)))v.value=String(parseFloat(st2[have[r.climate]].state));
    v.addEventListener('input',function(){if(v.value!=='')cb.checked=true;});
    return{r:r,cb:cb,v:v,el:rsEl('div',{class:'pf-strat-fm'},[rsEl('label',null,[cb,rsEl('span',{text:r.name})]),v,rsEl('span',{class:'pf-sub',text:'l/min'})])};
  });
  const f3=hr.length?rsFieldBox(ctx.t('st_fm'),'_fm',true):null;
  if(f3){f3.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('st_fm_x')}));fmRows.forEach(function(x){f3.appendChild(x.el);});}
  // 8.0.0-beta.4: the analysis — the heater's energy (the signature) and a forecast (the frost outlook)
  let en=typeof S.energy==='string'?S.energy:'',fc=typeof S.forecast==='string'?S.forecast:'';
  const f4=rsFieldBox(ctx.t('st_energy'),'_energy',true);f4.appendChild(rsEntityInput(ctx,en,['sensor'],function(v){en=v;}));
  const f5=rsFieldBox(ctx.t('st_fc'),'_forecast',true);f5.appendChild(rsEntityInput(ctx,fc,['weather'],function(v){fc=v;}));
  const msg=rsEl('div',{class:'pf-note','data-st':'msg'});
  let close=null;
  close=ctx.panel(ctx.t('st_title'),[ctx.t('st_body'),f1,f2,ctx.t('st_body2'),f3,ctx.t('st_body3'),f4,f5,msg],[
    {label:ctx.t('st_create'),cls:'primary',keep:true,id:'st-create',fn:function(btn){
      const v=parseFloat(String(inp.value).replace(',','.'));
      if(!ent&&!isFinite(v)){msg.textContent=ctx.t('st_need');return;}
      btn.disabled=true;msg.textContent=ctx.t('st_working');
      const fms=fmRows.map(function(x){return{climate:x.r.climate,name:x.r.name,on:x.cb.checked,value:parseFloat(String(x.v.value).replace(',','.'))};});
      rsStCreate(ctx,item,{flow:v,entity:ent,flowmeters:fms,energy:en,forecast:fc}).then(function(){if(close)close();},function(e){btn.disabled=false;msg.textContent=ctx.t('st_failed',{e:String((e&&(e.message||(e.body&&e.body.message)))||e)});});
    }},
    {label:ctx.t('cancel'),id:'cancel'}]);
}
function rsBuildProps(ctx,target){
  const root=rsEl('div',{class:'props'});
  const spec=rsFormSpec(ctx,target);
  if(!spec){root.appendChild(rsEl('div',{class:'pf-empty',text:ctx.t('props_empty')}));return root;}
  const item=ctx.item,schemaKeys=spec.keys;
  const prefix=ctx.path||'';
  const rel=function(p){return prefix?p.slice(prefix.length+1):p;};
  const under=function(p){return!prefix||p===prefix||p.indexOf(prefix+'.')===0||p.indexOf(prefix+'[')===0;};
  let findings=(ctx.findings||[]).filter(function(f){return under(f.path);});
  // pinned validation: a leaf field shows its own findings and those below it; a sub-form or a
  // list row (exact) only its own — its fields show the rest
  const pinned=[];
  const msgsFor=function(r,exact){return findings.filter(function(f){const x=rel(f.path);return x===r||(!exact&&(x.indexOf(r+'.')===0||x.indexOf(r+'[')===0));});};
  ctx.pin=function(box,r,exact){const fn=function(){return msgsFor(r,exact);};pinned.push([box,fn]);rsMsgs(box,fn());return box;};
  // 7.7.0: where you are (the outline's path, in the colour of what the thing does), what it is
  // in one sentence, and how far a change reaches
  root.classList.add('fn-'+(spec.fn||'tech'));
  const crumb=(spec.crumb||[]).filter(Boolean);
  if(crumb.length){
    const cb=rsEl('div',{class:'pf-crumb'});
    crumb.forEach(function(c,i){if(i)cb.appendChild(rsIcon('mdi:chevron-right'));cb.appendChild(rsEl('span',{class:i===crumb.length-1?'last':null,text:c}));});
    root.appendChild(cb);
  }
  const head=rsEl('div',{class:'pf-head'},[rsEl('span',{class:'pf-badge'},[rsIcon(spec.icon)]),rsEl('span',{class:'pf-tt'},[rsEl('span',{class:'pf-title',text:spec.title}),rsEl('span',{class:'pf-type',text:spec.type||''})])]);
  if(ctx.inherited)head.appendChild(rsEl('span',{class:'tag',text:ctx.t('inherited')}));
  const hb=rsEl('span',{class:'pf-hbtns'});
  const hbtn=function(icon,act,title,fn,dis){hb.appendChild(rsEl('button',{type:'button',class:'btn sm','data-act':act,title:title,'aria-label':title,disabled:dis?true:null,onclick:fn},[rsIcon(icon)]));};
  if(target.kind==='section'){
    hbtn('mdi:arrow-up','sec-up',ctx.t('move_up'),function(){ctx.sectionAct('up');},target.idx===0);
    hbtn('mdi:arrow-down','sec-down',ctx.t('move_down'),function(){ctx.sectionAct('down');},target.idx>=((ctx.work.sections||[]).length-1));
    hbtn('mdi:delete-outline','sec-del',ctx.t('sec_del'),function(){ctx.sectionAct('delete');});
  }
  head.appendChild(hb);
  root.appendChild(head);
  const scope=rsScope(ctx,target);
  if(spec.desc||scope){
    const dl=rsEl('div',{class:'pf-desc'});
    if(spec.desc&&spec.desc.indexOf('d_')!==0)dl.appendChild(rsEl('span',{text:spec.desc}));
    if(scope)dl.appendChild(rsEl('span',{class:'pf-scope sc-'+scope,title:ctx.t('scope_'+scope+'_hint')},[rsIcon(scope==='room'?'mdi:door':(scope==='all'?'mdi:home-group':'mdi:card-outline')),rsEl('span',{text:ctx.t('scope_'+scope)})]));
    if(dl.childNodes.length)root.appendChild(dl);
  }
  // a room without its own light controls (or tile) shows the ones every room gets (7.7.0)
  if(spec.inheritedFrom){
    root.appendChild(rsEl('div',{class:'pf-note pf-inh'},[rsEl('span',{text:ctx.t('sub_inherited')}),
      rsEl('span',{class:'pf-inh-b'},[rsEl('button',{type:'button',class:'btn sm','data-act':'sub-own',onclick:function(){ctx.ownSub(target.kind);}},[rsIcon('mdi:door'),rsEl('span',{text:ctx.t('sub_own')})]),
      rsEl('button',{type:'button',class:'btn sm','data-act':'go-global',onclick:function(){ctx.goGlobal(target.kind);}},[rsIcon('mdi:home-group'),rsEl('span',{text:ctx.t('sub_edit_all')})])])]));
  }
  if(ctx.multi>1)root.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('props_multi',{n:ctx.multi,id:spec.title})}));
  // id: renaming keeps the selection (sections and groups take their references along)
  if(spec.idRow){
    const idBox=rsFieldBox('ID','id',false);
    const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false'});inp.value=String(item.id==null?'':item.id);
    inp.addEventListener('change',function(){const v=inp.value.trim();if(v&&v!==String(item.id))ctx.rename(v);else inp.value=String(item.id);});
    idBox.appendChild(inp);
    root.appendChild(rsEl('div',{class:'pf-grid pf-idrow'},[ctx.pin(idBox,'id',false)]));
  }
  // a section: the elements tagged into it, anywhere in the card
  if(target.kind==='section'&&ctx.members&&!RS_SEC_PANELS.concat('card').some(function(k){return item[k]!=null;})){
    const m=ctx.members(item.id);
    const mb=rsEl('div',{class:'pf-members'},[rsEl('span',{class:'pf-l',text:ctx.t('sec_members',{n:m.length})})]);
    m.forEach(function(x){mb.appendChild(rsEl('button',{type:'button',class:'pf-chip','data-member':x.type+':'+x.id,onclick:function(){ctx.select(x.type,x.id,x.room);}},[rsIcon(RS_TYPES[x.type].icon),rsEl('span',{text:x.id+(x.roomName?' · '+x.roomName:'')})]));});
    if(!m.length)mb.appendChild(rsEl('span',{class:'pf-sub',text:ctx.t('sec_members_none')}));
    root.appendChild(mb);
  }
  const shown=new Set(['id']);
  // 7.7.0: a form opens with its first group unfolded when none of its groups was open before
  const firstOpen=!spec.groups.some(function(g){return ctx.open.has(g[0]);});
  let opened=false;
  groups:
  for(const g of spec.groups){
    const keys=g[1].filter(function(k){return schemaKeys[k]&&!(schemaKeys[k].legacy&&item[k]===undefined)&&(target.type!=='blind'||rsBlindReads(item,k));});
    if(!keys.length)continue groups;
    if(keys.length===1)ctx.open.add('n:'+keys[0]); // 7.7.0: a group of one object opens it (no extra click)
    const sec=rsEl('details',{class:'pf-sec','data-sec':g[0]});
    if(ctx.open.has(g[0])||(firstOpen&&!opened))sec.open=true;
    opened=true;
    sec.addEventListener('toggle',function(){if(sec.open)ctx.open.add(g[0]);else ctx.open.delete(g[0]);});
    const nset=keys.filter(function(k){return item[k]!==undefined;}).length;
    if(g[0]==='calib')sec.classList.add('rare');
    sec.appendChild(rsEl('summary',null,[rsIcon(RS_GROUP_ICON[g[0]]||'mdi:folder-outline'),rsEl('span',{text:ctx.t('g_'+g[0])}),rsEl('span',{class:'n',text:nset?String(nset):''})]));
    const grid=rsEl('div',{class:'pf-grid'});
    if(g[0]==='hc_strategy'&&target.kind==='heating')grid.appendChild(rsStratSetup(ctx,item)); // 8.0.0-beta.2: one button sets it all up
    if(g[0]==='image')grid.appendChild(rsDaylightForm(ctx,item)); // 8.2.0
    if((g[0]==='ov_grid'||g[0]==='ov_status')&&target.kind==='ovpage'){const nb=rsOvSetup(ctx,item);if(nb)grid.appendChild(nb);} // 8.4.0
    keys.forEach(function(k){
      shown.add(k);
      if(target.kind==='card'&&(k==='follow_wait'||k==='follow_hold')){if(k==='follow_hold'||item.follow_mode==='overview'||item[k]!==undefined)grid.appendChild(rsFollowSecs(ctx,k,item));return;} // 8.9.0
      const inh=ctx.shared&&schemaKeys[k].room?ctx.shared[k]:undefined;
      grid.appendChild(rsKeyField(ctx,k,schemaKeys[k],item[k],function(v){ctx.set(k,v);if((k==='follow_mode'&&target.kind==='card')||k==='blind_type')setTimeout(ctx.rerender,0);},{depth:0,rel:k,item:item,inherit:item[k]===undefined?inh:undefined,schema:spec.schema,lschema:target.type==='blind'&&item.blind_type==='screen'?'blindScreen':spec.lschema}));
      if(k==='room_entity'&&target.kind==='card')grid.appendChild(rsPresenceMap(ctx,item));
    });
    sec.appendChild(grid);
    root.appendChild(sec);
  }
  // keys the form does not list: elements — profile overrides and unknown keys; rooms, sections,
  // the nav — keys the schema does not know. YAML, kept exactly as they are (KEEP)
  const rest={};
  if(spec.rest)Object.keys(item).forEach(function(k){
    if(shown.has(k))return;
    if(spec.rest==='element'||!schemaKeys[k])rest[k]=item[k];
  });
  const nrest=Object.keys(rest).length;
  if(spec.rest==='element'||nrest){
    const roomish=spec.rest!=='element';
    const adv=rsEl('details',{class:'pf-sec','data-sec':'advanced'});
    if(ctx.open.has('advanced'))adv.open=true;
    adv.addEventListener('toggle',function(){if(adv.open)ctx.open.add('advanced');else ctx.open.delete('advanced');});
    adv.classList.add('rare');
    adv.appendChild(rsEl('summary',null,[rsIcon('mdi:code-braces'),rsEl('span',{text:ctx.t(roomish?'g_room_more':'g_advanced')}),rsEl('span',{class:'n',text:nrest?String(nrest):''})]));
    const ab=rsEl('div',{class:'pf-grid'});
    const advBox=rsFieldBox(ctx.t(roomish?'adv_room_hint':'adv_hint'),'_rest',true);
    advBox.appendChild(rsYamlWidget(ctx,nrest?rest:undefined,function(v){if(v===undefined)v={};if(!rsIsObj(v))return;ctx.setRest(Object.keys(rest),v);},4));
    pinned.push([advBox,function(){return findings.filter(function(f){const r=rel(f.path).split(/[.[]/)[0];return Object.prototype.hasOwnProperty.call(rest,r);});}]);
    rsMsgs(advBox,pinned[pinned.length-1][1]());
    ab.appendChild(advBox);adv.appendChild(ab);
    root.appendChild(adv);
  }
  if(target.kind==='room'&&!target.part)root.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('room_more_hint')}));
  root._rsRefresh=function(all){
    findings=(all||[]).filter(function(f){return under(f.path);});
    pinned.forEach(function(p){rsMsgs(p[0],p[1]());});
    rsMarkNests(root);
  };
  return root;
}
// a collapsed section / sub-form / list row says when something inside it has a problem
function rsMarkNests(root){
  root.querySelectorAll('details.pf-nest,details.pf-sec').forEach(function(d){
    const e=!!d.querySelector('.pf-msg.v.error');
    d.classList.toggle('has-err',e);d.classList.toggle('has-warn',!e&&!!d.querySelector('.pf-msg.v.warn'));
  });
}

// ---- 8.0.1: the room strip's Position moves it in the layout ----------------------------------
// Since v4 the layout grid places the strip; `nav.position` alone only turned it (left / right =
// a column of thumbnails). So in the studio *bottom* changed nothing and *left* / *right* stood a
// tall column in the top row. Now a change of Position also moves the strip in every layout
// profile that has it: its own row or column (one nothing else shares) is taken out, a new one is
// added at that edge — a row spanning every column (top / bottom), or an `auto` column spanning
// every row (left / right). The other regions keep their places, renumbered; percent columns
// become `fr` when a column is added or removed, so the widths still add up.
function rsLn(v){const p=String(v==null?1:v).split('/');const s=parseInt(p[0],10)||1;return[s,p.length>1?(parseInt(p[1],10)||s+1):s+1];}
function rsLnStr(a,b){return b-a===1?a:(a+'/'+b);}
function rsNavMove(lp,pos){
  if(!lp||typeof lp!=='object'||!lp.place||!lp.place.nav||!Array.isArray(lp.rows)||!lp.rows.length)return false;
  const rows=lp.rows.slice();
  let cols=Array.isArray(lp.columns)&&lp.columns.length?lp.columns.slice():null;
  const nC=function(){return cols?cols.length:1;};
  const nav=lp.place.nav;
  const others=Object.keys(lp.place).filter(function(k){return k!=='nav'&&lp.place[k]&&typeof lp.place[k]==='object';});
  // a region placed without a row is left to the grid (auto): it is not renumbered

  const span=function(k,axis){const pl=lp.place[k];return rsLn(axis==='row'?pl.row:(pl.col!=null?pl.col:1));};
  const set=function(k,axis,a,b){if(axis==='row'&&lp.place[k].row==null)return;lp.place[k][axis]=rsLnStr(a,b);};
  const nr=rsLn(nav.row),nc=rsLn(nav.col!=null?nav.col:1);
  const shares=function(axis,i){return others.some(function(k){if(axis==='row'&&lp.place[k].row==null)return false;const s=span(k,axis);return s[0]<=i&&i<s[1];});};
  const frCols=function(){if(cols)cols=cols.map(function(v){return typeof v==='number'?v+'fr':(v==='100%'?'1fr':v);});};
  let size='auto';
  // take out the strip's own track
  if(nr[1]-nr[0]===1&&nc[0]===1&&nc[1]===nC()+1&&!shares('row',nr[0])&&rows.length>1){
    size=rows[nr[0]-1];rows.splice(nr[0]-1,1);
    others.forEach(function(k){const s=span(k,'row');let a=s[0],b=s[1];if(a>nr[0])a--;if(b>nr[0])b--;set(k,'row',a,b);});
  }else if(cols&&nc[1]-nc[0]===1&&nr[0]===1&&nr[1]===rows.length+1&&!shares('col',nc[0])&&cols.length>1){
    cols.splice(nc[0]-1,1);frCols();
    others.forEach(function(k){const s=span(k,'col');let a=s[0],b=s[1];if(a>nc[0])a--;if(b>nc[0])b--;set(k,'col',a,b);});
  }
  // percent rows (layouts the card generated from a v3 config) must still add up to 100 %: a row
  // taken out gives its share to the largest row, a new one takes 8 % from it
  const pct=rows.length&&rows.every(function(v){return typeof v==='number';});
  const big=function(){let m=0;rows.forEach(function(v,i){if(v>rows[m])m=i;});return m;};
  const n=Object.assign({},nav);
  if(pct&&typeof size==='number'&&(pos==='left'||pos==='right')){rows[big()]+=size;}
  if(pct&&(pos==='top'||pos==='bottom')&&typeof size!=='number'){const m=big();size=Math.min(8,Math.max(0,rows[m]-20));rows[m]-=size;}
  if(pos==='left'||pos==='right'){
    if(!cols)cols=['1fr'];frCols();
    if(pos==='left'){cols.unshift('auto');others.forEach(function(k){const s=span(k,'col');set(k,'col',s[0]+1,s[1]+1);});n.col=1;}
    else{cols.push('auto');n.col=cols.length;}
    n.row=rsLnStr(1,rows.length+1);
  }else{
    if(pos==='bottom'){rows.push(size);n.row=rows.length;}
    else{rows.unshift(size);others.forEach(function(k){const s=span(k,'row');set(k,'row',s[0]+1,s[1]+1);});n.row=1;}
    if(nC()>1)n.col=rsLnStr(1,nC()+1);else delete n.col;
  }
  lp.rows=rows;lp.place.nav=n;
  // back to one column: no columns, no `col: 1` left behind
  if(cols&&cols.length===1){delete lp.columns;Object.keys(lp.place).forEach(function(k){const pl=lp.place[k];if(pl&&typeof pl==='object'&&String(pl.col)==='1')delete pl.col;});}
  else if(cols)lp.columns=cols;
  return true;
}
function rsNavPlace(c,pos){
  const L=c&&c.layout;if(!L||typeof L!=='object')return; // no layout yet: the card generates one from the position
  ['portrait','landscape'].forEach(function(p){if(L[p])rsNavMove(L[p],pos||'top');});
}
// ---- Daylight and the weather window as forms (8.2.0) ------------------------------------------
// `filter_conditions` stays the one place the photo's filters live. This form edits its `daylight`
// entry (8.1.0) with sliders and leaves every other entry alone.
const RS_WX_TYPE='custom:room-weather-window';
function rsIsTv(it){return!!(it&&it.card&&it.card.type==='custom:room-tv-screen');} // 8.21.0
function rsIsWh(it){return!!(it&&it.card&&it.card.type==='custom:room-water-heater');} // 8.28.0: a water heater seen through
function rsIsBo(it){return!!(it&&it.card&&it.card.type==='custom:room-boiler');} // 8.29.0: the boiler of the heating
// 8.31.0: everything that is seen through or shines on the photo, by its card: what the studio calls it, and what of it lies in its box
const RS_SEE={'custom:room-water-heater':{t:'water_heater',spots:['dial','fan']},'custom:room-boiler':{t:'boiler'},'custom:room-washer':{t:'washer',spots:['drum'],display:[[22,82],[78,82],[78,95],[22,95]]},
  'custom:room-glass-door':{t:'glass_door'},'custom:room-network':{t:'network'},'custom:room-power':{t:'power_display'},'custom:room-lock':{t:'door_lock'},
  'custom:room-oven':{t:'oven',display:[[36,-58],[64,-58],[64,-36],[36,-36]]},'custom:room-dishwasher':{t:'dishwasher',display:[[14,122],[86,122],[87.5,138],[12.5,138]],dkey:'floor'},'custom:room-cooking':{t:'cooking',spots:['steam']},'custom:room-robot-dock':{t:'robot_dock',spots:['dot']},
  'custom:room-charger':{t:'charger',spots:['ring'],display:[[44,40],[98,40],[98,66],[44,66]]},'custom:room-dehumidifier':{t:'dehumidifier',spots:['air'],display:[[14,30],[86,30],[86,52],[14,52]]},
  'custom:room-mirror':{t:'mirror',display:[[6,8],[94,12],[94,52],[6,54]],dkey:'window',still:true},'custom:room-rings':{t:'rings'},'custom:room-chair':{t:'chair',spots:['knob','head','seat','legs']},'custom:room-caption':{t:'caption'},
  'custom:room-fog':{t:'fog',spots:['number']},'custom:room-shower':{t:'shower',spots:['head'],display:[[34,14],[44,14],[44,23],[34,23]]},'custom:room-toothbrush':{t:'toothbrush',spots:['cup']}}; // 8.32.0, 8.33.0, 8.34.0; `dkey`: where its four corners of a text are kept, `display` when it is not said
function rsSee(it){const c=it&&it.card&&it.card.type;return(typeof c==='string'&&RS_SEE[c])||null;}
function rsIsRl(it){return!!(it&&it.card&&it.card.type==='custom:room-light');} // 8.24.0: a lit surface
function rsIsWx(it){return!!(it&&it.card&&it.card.type===RS_WX_TYPE);}
// the sliders: function, range, step, value when the function is not there
const RS_FILTER_SL=[['brightness',0.1,3,0.05,1],['saturate',0,2,0.05,1],['sepia',0,1,0.05,0]];
// 'brightness(60%) blur(2px)' → [['brightness','60%'],['blur','2px']], in order
function rsFilterParse(s){const out=[];String(s==null?'':s).replace(/([a-z-]+)\(([^)]*)\)/gi,function(_,n,v){out.push([n.toLowerCase(),v.trim()]);return'';});return out;}
function rsFilterGet(s,name,dflt){
  const f=rsFilterParse(s).find(function(x){return x[0]===name;});if(!f)return dflt;
  const n=parseFloat(f[1]);return isNaN(n)?dflt:(/%$/.test(f[1])?n/100:n);
}
// one function changed; the others (contrast, hue-rotate…) and their order stay
function rsFilterSet(s,name,val,dflt){
  const l=rsFilterParse(s),i=l.findIndex(function(x){return x[0]===name;}),v=String(Math.round(val*100)/100);
  if(i>=0)l[i]=[name,v];else if(val!==dflt)l.push([name,v]);
  return l.map(function(x){return x[0]+'('+x[1]+')';}).join(' ')||'none';
}
// the plain two-step form of the same thing: the sun is up / everything else
function rsSunEntry(e){const c=e&&e.condition;return!!(c&&c.entity==='sun.sun'&&c.state==='above_horizon'&&c.and===undefined&&c.or===undefined);}
function rsDayOn(list,o){
  const l=(Array.isArray(list)?list:[]).filter(Boolean),night=l.find(function(e){return e.condition===undefined&&!e.daylight;}),day=l.find(rsSunEntry);
  const d={daylight:o.weather||''};if(o.cover)d.cover=o.cover;
  d.night=(night&&night.filter)||'brightness(0.5)';d.day=(day&&day.filter)||'brightness(1)';
  return l.filter(function(e){return e!==night&&e!==day;}).concat([d]);
}
function rsDayOff(list){
  const out=[];(Array.isArray(list)?list:[]).forEach(function(e){
    if(!e||e.daylight===undefined){out.push(e);return;}
    out.push({condition:{entity:'sun.sun',state:'above_horizon'},filter:e.day||e.filter||'none'},{filter:e.night||'brightness(0.5)'});
  });return out;
}
// where the first weather entity comes from: the room's window, its weather overlay, Home Assistant
function rsGuessWeather(ctx,item){
  const w=(item.elements||[]).find(rsIsWx),o=item.weather_overlay;
  return(w&&w.card.entity)||(typeof o==='string'?o:(o&&o.entity))||Object.keys((ctx.hass&&ctx.hass.states)||{}).filter(function(e){return e.indexOf('weather.')===0;}).sort()[0]||'';
}
function rsDaylightForm(ctx,item){
  const shared=item.filter_conditions===undefined&&ctx.shared?ctx.shared.filter_conditions:undefined;
  const list=item.filter_conditions!==undefined?item.filter_conditions:shared;
  const idx=Array.isArray(list)?list.findIndex(function(e){return e&&e.daylight!==undefined;}):-1,cur=idx>=0?list[idx]:null;
  const box=rsEl('div',{class:'pf-day wide','data-day':cur?'on':'off'});
  const save=function(l,part){ctx.set('filter_conditions',l&&l.length?l:undefined,part);ctx.rerender();};
  const change=function(k,v,part){const n=Object.assign({},cur);if(v===undefined||v==='')delete n[k];else n[k]=v;const l=list.slice();l[idx]=n;save(l,part||k);};
  const cb=rsEl('input',{type:'checkbox',class:'pf-cb','data-act':'daylight'});cb.checked=!!cur;
  cb.addEventListener('change',function(){
    if(!cb.checked){save(rsDayOff(list),'off');return;}
    const bl=(item.blinds||[]).find(function(b){return b&&/^cover\./.test(String(b.entity||''));});
    save(rsDayOn(list,{weather:rsGuessWeather(ctx,item),cover:bl&&bl.entity}),'on');
  });
  box.appendChild(rsEl('label',{class:'pf-day-h'},[cb,rsEl('span',null,[rsEl('b',{text:ctx.t('day_t')}),rsEl('span',{class:'pf-hint',text:ctx.t('day_h')})])]));
  if(!cur)return box;
  if(item.brightness_model||(ctx.shared&&ctx.shared.brightness_model&&item.brightness_model===undefined))box.appendChild(rsEl('div',{class:'pf-msg warn',text:ctx.t('day_bm')}));
  const g=rsEl('div',{class:'pf-day-g'});
  const f1=rsFieldBox(ctx.t('day_wx'),'_day_wx',true);f1.appendChild(rsEntityInput(ctx,cur.daylight,['weather'],function(v){change('daylight',v||'');}));g.appendChild(f1);
  const f2=rsFieldBox(ctx.t('day_cover'),'_day_cover',true);f2.appendChild(rsEntityInput(ctx,cur.cover,['cover'],function(v){change('cover',v);}));f2.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('day_cover_h')}));g.appendChild(f2);
  ['night','day'].forEach(function(k){
    let val=cur[k]!==undefined?cur[k]:(k==='day'?(cur.filter||'none'):'brightness(0.5)');
    const col=rsEl('div',{class:'pf-day-c','data-day-of':k});
    col.appendChild(rsEl('div',{class:'pf-day-ch'},[rsIcon(k==='night'?'mdi:weather-night':'mdi:weather-sunny'),rsEl('b',{text:ctx.t('day_'+k)}),
      rsEl('button',{type:'button',class:'pf-link','data-act':'show-'+k,text:ctx.t('day_show'),onclick:function(){ctx.whatIf(k);}})]));
    RS_FILTER_SL.forEach(function(s){
      const v0=rsFilterGet(val,s[0],s[4]),f=rsFieldBox(ctx.t('fl_'+s[0]),'_day_'+k+'_'+s[0],true),lb=f.firstChild;
      const out=rsEl('span',{class:'pf-day-v',text:Math.round(v0*100)+' %'});lb.appendChild(out);
      const r=rsEl('input',{type:'range',class:'pf-rng',min:String(s[1]),max:String(Math.max(s[2],v0)),step:String(s[3]),'aria-label':ctx.t('day_'+k)+' · '+ctx.t('fl_'+s[0])});r.value=String(v0);
      // the canvas shows the light being set, and follows the slider while it moves
      r.addEventListener('input',function(){ctx.whatIf(k);out.textContent=Math.round(+r.value*100)+' %';ctx.tryFilter(rsFilterSet(val,s[0],+r.value,s[4]));});
      r.addEventListener('change',function(){val=rsFilterSet(val,s[0],+r.value,s[4]);change(k,val,k+s[0]);});
      f.appendChild(r);col.appendChild(f);
    });
    g.appendChild(col);
  });
  box.appendChild(g);
  return box;
}
// the weather window's `card` as a field: one weather entity, and the way to the room's light
function rsWxField(ctx,card,onChange,item){
  const f=rsFieldBox(ctx.t('day_wx'),'card',true);
  f.appendChild(rsEntityInput(ctx,card.entity,['weather'],function(v){const n=Object.assign({},card);if(v)n.entity=v;else delete n.entity;onChange(n);},rsGuessWeather(ctx,{})));
  f.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('wx_h')}));
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'to-daylight',text:ctx.t('wx_day'),onclick:function(){ctx.openPart('image');}})]));
  return f;
}
function rsTvTimers(v){return[].concat(v===undefined||v===null?[]:v).map(function(q){return typeof q==='string'?{entity:q,after:0}:{entity:q&&q.entity,after:+(q&&q.after)||0};}).filter(function(q){return typeof q.entity==='string'&&q.entity;});}
// 8.21.0: a TV on the photo — `card` as a form: its corners, whose picture it shows, when it is on, its light
function rsTvField(ctx,card,onChange){
  let cur=card;
  const f=rsEl('div',{class:'pf-field wide pf-tv','data-key':'card'}),g=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined||v==='')delete n[k];else n[k]=v;cur=n;onChange(n);};
  const add=function(key,label,hint,w){const b=rsFieldBox(ctx.t(label),key,true);b.appendChild(w);if(hint)b.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t(hint)}));g.appendChild(b);};
  const btns=[];
  if(ctx.drawClip)btns.push(rsEl('button',{type:'button',class:'btn sm primary','data-act':'tv-corners',onclick:function(){ctx.drawClip();}},[rsIcon('mdi:vector-square'),rsEl('span',{text:ctx.t('tv_corners')})]));
  if(ctx.tryOut)btns.push(rsEl('button',{type:'button',class:'btn sm','data-act':'film-try',onclick:function(){ctx.tryOut('film');}},[rsIcon('mdi:play'),rsEl('span',{text:ctx.t('film_try')})]));
  g.appendChild(rsEl('div',{class:'pf-field wide pf-tv-b'},btns));
  add('player','tv_player','tv_player_h',rsPlayersInput(ctx,card.player,function(v){set('player',v);}));
  add('when','tv_when','tv_when_h',rsCondWidget(ctx,card.when,function(v){set('when',v);},{list:true})||rsYamlWidget(ctx,card.when,function(v){set('when',v);},3));
  add('image','tv_image',null,rsSimpleWidget(ctx,'url',card.image,function(v){set('image',v);}));
  // 8.33.0: the timers that turn it off, each with how long it then still waits
  {let l=rsTvTimers(card.off_timer);const box=rsEl('div',{class:'pf-slist'}),put=function(n,re){l=n;const o=n.map(function(x){return x.after>0?{entity:x.entity,after:x.after}:x.entity;});set('off_timer',o.length?(o.length===1?o[0]:o):undefined);if(re)ctx.rerender();};
    l.forEach(function(q,i){const a=rsEl('input',{class:'pf-in',type:'number',min:'0',step:'1',placeholder:'0','aria-label':ctx.t('tv_after')});if(q.after>0)a.value=String(q.after);a.addEventListener('change',function(){const n=l.slice();n[i]={entity:n[i].entity,after:+a.value||0};put(n);});
      box.appendChild(rsEl('div',{class:'pf-srow'},[rsEntityInput(ctx,q.entity,['timer'],function(v){const n=l.slice();if(v)n[i]={entity:v,after:n[i].after};else n.splice(i,1);put(n,!v);}),
        rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=l.slice();n.splice(i,1);put(n,true);}},[rsIcon('mdi:close')])]));
      box.appendChild(rsEl('label',{class:'pf-srow pf-after'},[rsEl('span',{text:ctx.t('tv_after')}),a]));});
    box.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',['timer'],function(v){if(v)put(l.concat([{entity:v,after:0}]),true);})]));
    if(l.length&&ctx.tryOut)box.appendChild(rsEl('div',{class:'pf-srow'},[rsEl('button',{type:'button',class:'btn sm','data-act':'off-try',onclick:function(){ctx.tryOut('off');}},[rsIcon('mdi:play'),rsEl('span',{text:ctx.t('tv_off_try')})])]));
    add('off_timer','tv_off','tv_off_h',box);}
  add('light','tv_light','tv_light_h',rsRangeWidget(ctx,RS_RANGE['blindFilm.light'],card.light,50,function(v){set('light',v);},ctx.t('tv_light')));
  f.appendChild(g);
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'as-yaml',text:ctx.t('as_yaml'),onclick:function(){ctx.yamlKeys.add('card');ctx.rerender();}})]));
  return f;
}
// 8.24.0: a lit surface on the photo — its corners, whose light it shows, how round it is, its glow
function rsRlField(ctx,card,onChange){
  let cur=card;
  const f=rsEl('div',{class:'pf-field wide pf-tv','data-key':'card'}),g=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined||v==='')delete n[k];else n[k]=v;cur=n;onChange(n);};
  const add=function(key,label,hint,w){const b=rsFieldBox(ctx.t(label),key,true);b.appendChild(w);if(hint)b.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t(hint)}));g.appendChild(b);};
  if(ctx.drawClip)g.appendChild(rsEl('div',{class:'pf-field wide pf-tv-b'},[rsEl('button',{type:'button',class:'btn sm primary','data-act':'tv-corners',onclick:function(){ctx.drawClip();}},[rsIcon('mdi:vector-square'),rsEl('span',{text:ctx.t('tv_corners')})])]));
  add('entity','rl_entity','rl_entity_h',Array.isArray(card.entity)?rsYamlWidget(ctx,card.entity,function(v){set('entity',v);},3):rsEntityInput(ctx,card.entity,['light','switch'],function(v){set('entity',v);}));
  const sh=rsEl('select',{class:'pf-in','aria-label':ctx.t('rl_shape'),onchange:function(){set('shape',sh.value||undefined);ctx.rerender();}});
  [['','rl_corners'],['ellipse','rl_round']].forEach(function(o){sh.appendChild(rsEl('option',{value:o[0],text:ctx.t(o[1])}));});sh.value=card.shape==='ellipse'?'ellipse':'';
  add('shape','rl_shape',null,sh);
  if(card.shape!=='ellipse')add('radius','rl_radius',null,rsRangeWidget(ctx,RS_RANGE['roomLight.radius'],card.radius,12,function(v){set('radius',v);},ctx.t('rl_radius')));
  add('glow','rl_glow','rl_glow_h',rsRangeWidget(ctx,RS_RANGE['roomLight.glow'],card.glow,30,function(v){set('glow',v);},ctx.t('rl_glow')));
  f.appendChild(g);
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'as-yaml',text:ctx.t('as_yaml'),onclick:function(){ctx.yamlKeys.add('card');ctx.rerender();}})]));
  return f;
}
// 8.28.0: a water heater on the photo — what it reads, what it is, and where the photo has a thermometer or room for a fan
function rsWhField(ctx,card,onChange){
  let cur=card;
  const f=rsEl('div',{class:'pf-field wide pf-tv','data-key':'card'}),g=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined||v===''||v===null)delete n[k];else n[k]=v;cur=n;onChange(n);};
  const add=function(key,label,hint,w){const b=rsFieldBox(ctx.t(label),key,true);b.appendChild(w);if(hint)b.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t(hint)}));g.appendChild(b);};
  const ent=function(key,dom){add(key,'wh_'+key,ctx.t('wh_'+key+'_h')!=='wh_'+key+'_h'?'wh_'+key+'_h':null,rsEntityInput(ctx,card[key],dom,function(v){set(key,v);}));};
  const num=function(key,def){const i=rsEl('input',{class:'pf-in',type:'number',step:'any',placeholder:String(def),'aria-label':ctx.t('wh_'+key)});if(card[key]!==undefined)i.value=String(card[key]);i.addEventListener('change',function(){set(key,i.value===''?undefined:+i.value);});add(key,'wh_'+key,null,i);};
  g.appendChild(rsSeeBtns(ctx,false));
  ent('entity',['water_heater','sensor']);num('low',38);num('full',55);ent('heating',['binary_sensor','switch']);
  const sel=rsEl('select',{class:'pf-in','aria-label':ctx.t('wh_heat_pump'),onchange:function(){set('heat_pump',sel.value?true:undefined);ctx.rerender();}});
  [['','wh_kind_rod'],['1','wh_kind_pump']].forEach(function(o){sel.appendChild(rsEl('option',{value:o[0],text:ctx.t(o[1])}));});sel.value=card.heat_pump===true?'1':'';add('heat_pump','wh_heat_pump',null,sel);
  if(card.heat_pump===true){ent('power',['sensor']);num('element_above',800);}
  ent('showers',['sensor','input_number']);num('showers_max',3);ent('ready',['sensor','input_datetime']);ent('hygiene',['binary_sensor']);ent('errors',['sensor','binary_sensor']);
  add('drawing','wh_drawing','wh_drawing_h',rsCondWidget(ctx,card.drawing,function(v){set('drawing',v);},{list:true})||rsYamlWidget(ctx,card.drawing,function(v){set('drawing',v);},3));
  [['bow',6],['round',50]].forEach(function(k){add(k[0],'wh_'+k[0],'wh_'+k[0]+'_h',rsRangeWidget(ctx,RS_RANGE['waterHeater.'+k[0]],card[k[0]],k[1],function(v){set(k[0],v);},ctx.t('wh_'+k[0])));});
  add('glow','rl_glow','rl_glow_h',rsRangeWidget(ctx,RS_RANGE['waterHeater.glow'],card.glow,50,function(v){set('glow',v);},ctx.t('rl_glow')));
  ['dial'].concat(card.heat_pump===true?['fan']:[]).forEach(function(k){
    const v=Array.isArray(card[k])?card[k]:null,b=rsEl('div',{class:'pf-wh-s'}),on=rsEl('select',{class:'pf-in','aria-label':ctx.t('wh_'+k),onchange:function(){set(k,on.value?(k==='dial'?[118,16,12]:[50,109,9]):undefined);ctx.rerender();}});
    [['','wh_none'],['1','wh_shown']].forEach(function(o){on.appendChild(rsEl('option',{value:o[0],text:ctx.t(o[1])}));});on.value=v?'1':'';b.appendChild(on);
    if(v)[['x',-60,160],['y',-40,140],['r',3,40]].forEach(function(a,i){b.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('wh_sp_'+a[0])}));b.appendChild(rsRangeWidget(ctx,[a[1],a[2],.5,' %','whSpot:'+k+':'+i],v[i],v[i],function(n){const q=(Array.isArray(cur[k])?cur[k]:v).slice();q[i]=n===undefined?v[i]:n;set(k,q);},ctx.t('wh_'+k)+', '+ctx.t('wh_sp_'+a[0])));});
    add(k,'wh_'+k,'wh_'+k+'_h',b);
  });
  f.appendChild(g);
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'as-yaml',text:ctx.t('as_yaml'),onclick:function(){ctx.yamlKeys.add('card');ctx.rerender();}})]));
  return f;
}
// 8.31.0: the forms of the rest of them, field by field: [key, kind, more]. Words: `se_<key>`, and `se_<key>_h` for a hint
const RS_SEE_F={
  washer:[['state','ent',['sensor','binary_sensor']],['phase','ent',['sensor','select']],['remaining','ent',['sensor']],['progress','ent',['sensor','number']],['planned','ent',['input_datetime','sensor']],['power','ent',['switch','binary_sensor']],['dryer','pick',[['','se_washes'],['1','se_dries']],true],['done','cond'],['glow','glow']],
  glass_door:[['room','room'],['style','pick',[['','se_st_door'],['1','se_st_blocks']],'blocks'],['lights','ents',['light','switch']],['columns','parts',2],['rows','parts',3],['bar','num',8],['tap','pick',[['','se_tap_go'],['1','se_tap_no']],false],['glow','glow']],
  oven:[['state','ent',['sensor','binary_sensor']],['temperature','ent',['sensor']],['target','ent',['number','sensor']],['remaining','ent',['sensor']],['progress','ent',['sensor','number']],['light','ent',['light','switch','binary_sensor']],['food','pick',[['','se_food_yes'],['1','se_food_no']],false],['glow','glow']],
  dishwasher:[['state','ent',['sensor','binary_sensor']],['phase','ent',['sensor','select']],['remaining','ent',['sensor']],['progress','ent',['sensor','number']],['planned','ent',['input_datetime','sensor']],['door','ent',['binary_sensor','sensor']],['image','url'],['image_dry','url'],['crop','rect','0, 0, 100, 100'],['window','rect','11, 15, 78, 78'],['done','cond'],['glow','glow']],
  cooking:[['when','cond'],['hold','num',120],['light','pick',[['','se_light_yes'],['1','se_light_no']],false],['glow','glow']],
  robot_dock:[['vacuum','ent',['vacuum']],['battery','ent',['sensor']],['status','ent',['sensor']],['error','ent',['sensor','binary_sensor']],['gap','pick',[['','se_gap_yes'],['1','se_gap_no']],false],['glow','glow']],
  charger:[['switch','ent',['switch','input_boolean']],['power','ent',['sensor']],['above','num',8],['waiting','pick',[['','se_wait_yes'],['1','se_wait_no']],false],['tilt','num',25],['glow','glow']],
  dehumidifier:[['entity','ent',['humidifier','switch','fan']],['humidity','ent',['sensor']],['tank','ent',['binary_sensor']],['defrost','ent',['binary_sensor']],['fault','ent',['binary_sensor','sensor']],['idle','pick',[['','se_idle_yes'],['1','se_idle_no']],false],['glow','glow']],
  mirror:[],
  rings:[['rings','rows',['sensor'],[['name','text'],['color','color'],['max','num',100]]],['names','pick',[['','se_names_yes'],['1','se_names_no']],false],['layout','pick2',[['','se_lay_auto'],['column','se_lay_col'],['row','se_lay_row']]],['when','cond'],['glow','glow']],
  chair:[['switch','ent',['switch','input_boolean']],['power','ent',['sensor']],['above','num',50],['color','color'],['glow','glow']],
  caption:[['entity','ent',['sensor','select','input_select','input_text','media_player','scene']],['attribute','text'],['names','map'],['hold','num',12],['when','cond'],['color','color'],['glow','glow']],
  fog:[['humidity','ent',['sensor']],['from','num',60],['to','num',82],['light','ents',['light','switch']],['number','pick',[['','se_number_yes'],['1','se_number_no']],false,[50,50,36]]],
  shower:[['humidity','ent',['sensor']],['when','cond'],['rise','num',8],['fall','num',4],['from','num',60],['to','num',82],['glow','glow']],
  toothbrush:[['brushes','rows',['sensor','binary_sensor'],[['name','text'],['color','color'],['pressure','ent',['sensor','binary_sensor']]]],['seconds','num',120],['sectors','num',4],['glow','glow']],
  network:[['online','ent',['binary_sensor','device_tracker']],['traffic','ents',['sensor']],['traffic_max','num',100],['problem','cond'],['columns','num',12],['rows','num',2],['glow','glow']],
  power_display:[['power','ent',['sensor']],['high','cond'],['overload','cond'],['glow','glow']],
  door_lock:[['unlocked','ents',['event','lock','sensor','binary_sensor']],['doorbell','ents',['event','binary_sensor']],['lock','ent',['lock']],['hold','num',60],['battery','ent',['sensor','binary_sensor']],['alarm','ents',['event','binary_sensor']],['problem','cond'],['glow','glow']]};
function rsSeeField(ctx,card,onChange){
  let cur=card;const T=RS_SEE[card.type],f=rsEl('div',{class:'pf-field wide pf-tv','data-key':'card'}),g=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined||v===''||v===null)delete n[k];else n[k]=v;cur=n;onChange(n);};
  const pick=function(l,v,fn,label){const s=rsEl('select',{class:'pf-in','aria-label':label,onchange:function(){fn(s.value);}});l.forEach(function(o){s.appendChild(rsEl('option',{value:o[0],text:o[1]}));});s.value=v;return s;};
  g.appendChild(rsSeeBtns(ctx,!!T.display,T.dkey,T.still));if(ctx.t('se_'+T.t+'_about')!=='se_'+T.t+'_about')g.appendChild(rsEl('div',{class:'pf-field wide pf-hint',text:ctx.t('se_'+T.t+'_about')}));
  RS_SEE_F[T.t].forEach(function(r){
    const key=r[0],kind=r[1],own='se_'+T.t+'_'+key,lk=kind==='glow'?'rl_glow':ctx.t(own)!==own?own:'se_'+key,hk=lk+(kind==='parts'?'_p':'_h'),label=ctx.t(lk),b=rsFieldBox(label,key,true);let w;
    if(kind==='ent')w=rsEntityInput(ctx,card[key],r[2],function(v){set(key,v);});
    else if(kind==='num'){w=rsEl('input',{class:'pf-in',type:'number',min:'0',step:'any',placeholder:String(r[2]),'aria-label':label});if(typeof card[key]==='number')w.value=String(card[key]);w.addEventListener('change',function(){set(key,w.value===''?undefined:+w.value);});}
    else if(kind==='glow')w=rsRangeWidget(ctx,RS_RANGE['waterHeater.glow'],card.glow,50,function(v){set('glow',v);},label);
    else if(kind==='cond')w=rsCondWidget(ctx,card[key],function(v){set(key,v);},{list:true})||rsYamlWidget(ctx,card[key],function(v){set(key,v);},3);
    else if(kind==='pick')w=pick(r[2].map(function(o){return[o[0],ctx.t(o[1])];}),card[key]===r[3]?'1':'',function(v){set(key,v?r[3]:r[4]);},label);
    else if(kind==='pick2')w=pick(r[2].map(function(o){return[o[0],ctx.t(o[1])];}),card[key]||'',function(v){set(key,v||undefined);},label);
    else if(kind==='text'||kind==='color'){w=rsSimpleWidget(ctx,kind==='text'?'str':'color',card[key],function(v){set(key,v);},{});}
    // 8.34.0: a list of things, each with an entity and a few more words about it; and short names for long texts
    else if(kind==='rows'){let l=[].concat(card[key]||[]).filter(Boolean).map(function(x){return typeof x==='string'?{entity:x}:x;});w=rsEl('div',{class:'pf-slist'});
      const put=function(n,re){l=n;set(key,n.length?n.map(function(x){return Object.keys(x).length===1?x.entity:x;}):undefined);if(re)ctx.rerender();};
      l.forEach(function(x,i){const ch=function(k,v){const n=l.slice();n[i]=Object.assign({},n[i]);if(v===undefined||v===''||v===null)delete n[i][k];else n[i][k]=v;put(n);};
        w.appendChild(rsEl('div',{class:'pf-srow'},[rsEntityInput(ctx,x.entity,r[2],function(v){if(v)ch('entity',v);else{const n=l.slice();n.splice(i,1);put(n,true);}}),
          rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=l.slice();n.splice(i,1);put(n,true);}},[rsIcon('mdi:close')])]));
        r[3].forEach(function(q){const t=ctx.t('se_r_'+q[0]);let e;if(q[1]==='ent')e=rsEntityInput(ctx,x[q[0]],q[2],function(v){ch(q[0],v);});else if(q[1]==='num'){e=rsEl('input',{class:'pf-in',type:'number',step:'any',placeholder:String(q[2]),'aria-label':t});if(typeof x[q[0]]==='number')e.value=String(x[q[0]]);e.addEventListener('change',function(){ch(q[0],e.value===''?undefined:+e.value);});}else e=rsSimpleWidget(ctx,q[1]==='text'?'str':'color',x[q[0]],function(v){ch(q[0],v);},{});
          w.appendChild(rsEl('div',{class:'pf-srow pf-sub','data-r':q[0]},[rsEl('span',{class:'pf-hint',style:'flex:0 0 34%',text:t}),e]));});});
      if(l.length<4)w.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',r[2],function(v){if(v)put(l.concat([{entity:v}]),true);})]));}
    else if(kind==='map'){let m=Object.keys(card[key]||{}).map(function(k){return[k,String(card[key][k])];});w=rsEl('div',{class:'pf-slist'});
      const put=function(n,re){m=n;const o={};n.forEach(function(x){if(x[0])o[x[0]]=x[1];});set(key,Object.keys(o).length?o:undefined);if(re)ctx.rerender();},inp=function(v,ph,fn){const e=rsEl('input',{class:'pf-in',type:'text',placeholder:ctx.t(ph),'aria-label':ctx.t(ph)});e.value=v;e.addEventListener('change',function(){fn(e.value.trim());});return e;};
      const s=card.entity&&ctx.hass&&ctx.hass.states&&ctx.hass.states[card.entity],now=s&&String(s.state)||'';
      m.forEach(function(x,i){w.appendChild(rsEl('div',{class:'pf-srow'},[inp(x[0],'se_map_from',function(v){const n=m.slice();if(v)n[i]=[v,n[i][1]];else n.splice(i,1);put(n,!v);}),inp(x[1],'se_map_to',function(v){const n=m.slice();n[i]=[n[i][0],v];put(n);}),
        rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=m.slice();n.splice(i,1);put(n,true);}},[rsIcon('mdi:close')])]));});
      w.appendChild(rsEl('div',{class:'pf-srow add'},[rsEl('button',{type:'button',class:'btn sm','data-act':'map-add',onclick:function(){const k=now&&!/^(off|unknown|unavailable)$/.test(now)&&!m.some(function(x){return x[0]===now;})?now:'…';put(m.concat([[k,'']]),true);}},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('se_map_add')})])]));}
    else if(kind==='room'){const l=(Array.isArray(ctx.work.rooms)?ctx.work.rooms:[]).filter(Boolean).map(function(x){return[String(x.id||x.name||''),String(x.name||x.id||'')];}).filter(function(x){return x[0];}),v=card.room==null?'':String(card.room);
      if(v&&!l.some(function(x){return x[0]===v;}))l.push([v,v]);w=pick([['',ctx.t('se_room_none')]].concat(l),v,function(x){set('room',x);},label);}
    // a number of equal parts, or how wide each of them is
    else if(kind==='parts'){const v=card[key];w=rsEl('input',{class:'pf-in',type:'text',inputmode:'numeric',placeholder:String(r[2]),'aria-label':label});w.value=v===undefined?'':Array.isArray(v)?v.join(', '):String(v);
      w.addEventListener('change',function(){const n=(w.value.match(/\d+(\.\d+)?/g)||[]).map(Number).filter(function(x){return x>0;});set(key,!n.length?undefined:n.length===1?Math.min(24,Math.max(1,Math.round(n[0]))):n.slice(0,24));});}
    else if(kind==='url')w=rsSimpleWidget(ctx,'url',card[key],function(v){set(key,v);},{});
    else if(kind==='rect'){const v=card[key];w=rsEl('input',{class:'pf-in',type:'text',placeholder:r[2],'aria-label':label});w.value=Array.isArray(v)?v.join(', '):'';w.addEventListener('change',function(){const n=(w.value.match(/-?\d+(\.\d+)?/g)||[]).map(Number);set(key,n.length===4&&n[2]>0&&n[3]>0?n:undefined);});}
    else{ // a list of entities
      let l=[].concat(card[key]||[]).filter(Boolean);w=rsEl('div',{class:'pf-slist'});const put=function(n){l=n;set(key,n.length?(n.length===1?n[0]:n):undefined);ctx.rerender();};
      l.forEach(function(e,i){w.appendChild(rsEl('div',{class:'pf-srow'},[rsEntityInput(ctx,e,r[2],function(v){const n=l.slice();if(v)n[i]=v;else n.splice(i,1);put(n);}),
        rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=l.slice();n.splice(i,1);put(n);}},[rsIcon('mdi:close')])]));});
      w.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',r[2],function(v){if(v)put(l.concat([v]));})]));}
    b.appendChild(w);if(ctx.t(hk)!==hk)b.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t(hk)}));g.appendChild(b);});
  f.appendChild(g);
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'as-yaml',text:ctx.t('as_yaml'),onclick:function(){ctx.yamlKeys.add('card');ctx.rerender();}})]));
  return f;
}
// what a new one most likely reads: the appliance or the lock a panel of this card already knows, else what the card itself would take
function rsGuessSee(self,c,type){
  const S=(self.hass&&self.hass.states)||{},L=Array.isArray(c.sections)?c.sections:[],o={};
  if(type==='washer'){
    const l=[].concat.apply([],L.map(function(s){return(s&&s.appliances&&s.appliances.items)||[];})),a=l.find(function(x){return x&&x.state&&/wash|prac|dryer|su.i.k/i.test([x.id,x.name,x.icon,x.state].join(' '))&&!/dish|myc|n.dob/i.test([x.id,x.name,x.icon,x.state].join(' '));});
    if(a){['state','active_state','remaining','progress','finish','planned','waiting','power'].forEach(function(k){if(a[k]!==undefined)o[k]=a[k];});
      const p=Object.keys(S).filter(function(i){const b=String(a.state).replace(/_(operation_state|machine_state|job_state|state|status)$/,'');return i.indexOf(b)===0&&/(process_phase|job_state|program_phase|phase)$/.test(i)&&i!==a.state;}).sort()[0];if(p)o.phase=p;return o;}}
  if(type==='door_lock'){const p=L.map(function(s){return s&&s.arrivals;}).find(Boolean);if(p){const l=(p.log||[]).map(function(x){return typeof x==='string'?{entity:x}:x;}).filter(function(x){return x&&x.entity;}),u=l.filter(function(x){return x.how!=='bell'&&x.how!=='alarm';}).map(function(x){return x.entity;}),b=l.find(function(x){return x.how==='bell';});
    if(u.length)o.unlocked=u.length>1?u:u[0];if(b)o.doorbell=b.entity;if(p.lock)o.lock=p.lock;return o;}}
  if(type==='fog'||type==='shower'){ // 8.34.0: the humidity of this room, as the card knows it; the light of the mirror is next to it
    const r=(c.rooms||[])[self.roomIdx]||c,h=(function f(x){let y='';if(x&&typeof x==='object')Object.keys(x).some(function(k){const v=x[k];if(typeof v==='string'&&/^sensor\./.test(v)&&S[v]&&(S[v].attributes||{}).device_class==='humidity')y=v;else if(v&&typeof v==='object')y=f(v);return!!y;});return y;})([r.nav_stats,r.labels,r.badges,r.elements,r.status,r.overview_tile]);
    if(h)o.humidity=h;if(type==='fog'){const l=((r.light_controls||{}).entities||[]).map(function(x){return x&&typeof x==='object'?x:{entity:x};}).find(function(x){return x.entity&&/mirror|zrcadl/i.test(x.entity+' '+(x.name||''));});if(l)o.light=l.entity;}
    if(h)return o;}
  if(type==='rings'){const p=L.map(function(s){return s&&s.computer;}).find(function(x){return x&&Array.isArray(x.load)&&x.load.length;});if(p){o.rings=p.load.slice(0,4).map(function(x){return typeof x==='string'?x:x&&x.name?{entity:x.entity,name:x.name}:x&&x.entity;}).filter(Boolean);return o;}}
  if(type==='charger'){const p=L.map(function(s){return s&&s.charger;}).find(Boolean);if(p){['switch','power','above'].forEach(function(k){if(p[k]!==undefined)o[k]=p[k];});return o;}}
  if(type==='dehumidifier'){ // 8.33.0: the one of this room, when the panel for the air has several
    const l=[].concat.apply([],L.map(function(s){return(s&&s.air&&s.air.rooms)||[];})).map(function(x){return typeof x==='string'?{entity:x}:x;}).filter(function(x){return x&&x.entity;}),r=(c.rooms||[])[self.roomIdx]||{},w=[r.id,r.name,r.overview_tile&&r.overview_tile.name].filter(Boolean).map(function(x){return String(x).toLowerCase().replace(/[\s-]+/g,'_');});
    const a=l.find(function(x){const t=[x.name,x.entity,x.humidity,x.power].join(' ').toLowerCase().replace(/[\s-]+/g,'_');return w.some(function(k){return t.indexOf(k)>=0;});})||l[0];
    if(a){['entity','humidity','tank','defrost','fault'].forEach(function(k){if(a[k]!==undefined)o[k]=a[k];});return o;}}
  if(type==='oven'||type==='dishwasher'){
    const re=type==='oven'?/oven|trouba|stove/i:/dish|myc|n.dob/i,l=[].concat.apply([],L.map(function(s){return(s&&s.appliances&&s.appliances.items)||[];})),a=l.find(function(x){return x&&x.state&&re.test([x.id,x.name,x.icon,x.state].join(' '));});
    if(a){const b=String(a.state).replace(/_(operation_state|machine_state|job_state|state|status)$/,''),f=function(x){return Object.keys(S).filter(function(i){return i.replace(/^[a-z_]+\./,'').indexOf(b.replace(/^[a-z_]+\./,''))===0&&x.test(i);}).sort()[0];};
      (type==='oven'?['state','active_state','remaining','progress','power']:['state','active_state','remaining','progress','planned','waiting','power','door','phase','image_dry']).forEach(function(k){if(a[k]!==undefined)o[k]=a[k];});
      if(type==='oven'){const t=f(/^sensor\..*(current|cavity)?_?temperature$/),g=f(/^(number|sensor)\..*(setpoint|target)/);if(t)o.temperature=t;if(g)o.target=g;}else if(!o.phase){const p=f(/^sensor\..*phase$/);if(p)o.phase=p;}
      return o;}}
  const E=customElements.get(RS_PRESETS[type].def.card.type.slice(7)),s=E&&E.getStubConfig?E.getStubConfig(self.hass||{}):{};Object.keys(s).forEach(function(k){if(s[k])o[k]=s[k];});
  return o;
}
// 8.29.0: the buttons both of them have: the corners of the glass, the display of a boiler, and how it looks while it heats
function rsSeeBtns(ctx,disp,dkey,still){
  const b=function(act,icon,text,fn,main){return rsEl('button',{type:'button',class:'btn sm'+(main?' primary':''),'data-act':act,onclick:fn},[rsIcon(icon),rsEl('span',{text:ctx.t(text)})]);},l=[];
  if(ctx.drawClip){l.push(b('tv-corners','mdi:cursor-move','see_fit',function(){ctx.drawClip();},true));if(disp)l.push(b('bo-display','mdi:monitor-small',dkey==='window'?'se_window_set':dkey?'se_floor_set':'bo_display',function(){ctx.drawClip('display');}));}
  if(ctx.tryOut&&!still)l.push(b('heat-try','mdi:play','wh_try',function(){ctx.tryOut('heat');}));
  return rsEl('div',{class:'pf-field wide pf-tv-b'},l);
}
// the boiler of the heating: what it takes and how much it can, where the heat goes, and what it waits for
function rsBoField(ctx,card,onChange){
  let cur=card;
  const f=rsEl('div',{class:'pf-field wide pf-tv','data-key':'card'}),g=rsEl('div',{class:'pf-grid pf-subgrid'}),L=function(k){return ctx.t('bo_'+k);};
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined||v===''||v===null)delete n[k];else n[k]=v;cur=n;onChange(n);};
  const add=function(key,w){const b=rsFieldBox(L(key),key,true);b.appendChild(w);if(L(key+'_h')!=='bo_'+key+'_h')b.appendChild(rsEl('div',{class:'pf-hint',text:L(key+'_h')}));g.appendChild(b);};
  const ent=function(key,dom){add(key,rsEntityInput(ctx,card[key],dom,function(v){set(key,v);}));};
  const num=function(key,def){const i=rsEl('input',{class:'pf-in',type:'number',min:'0',step:'any',placeholder:String(def),'aria-label':L(key)});if(card[key]!==undefined)i.value=String(card[key]);i.addEventListener('change',function(){set(key,i.value===''?undefined:+i.value);});add(key,i);};
  g.appendChild(rsSeeBtns(ctx,true));
  ent('power',['sensor']);num('max',6);num('steps',6);ent('heating',['binary_sensor','switch']);
  // the rooms: whose heat, and its sign
  let rooms=(Array.isArray(card.rooms)?card.rooms:[]).slice();const box=rsEl('div',{class:'pf-slist'}),dom=['climate','valve','switch','binary_sensor'];
  const put=function(n,re){rooms=n;set('rooms',n.length?n:undefined);if(re)ctx.rerender();};
  rooms.forEach(function(r,i){const ch=function(k,v){const n=rooms.slice();n[i]=Object.assign({},n[i]);if(v)n[i][k]=v;else delete n[i][k];put(n);};
    box.appendChild(rsEl('div',{class:'pf-srow'},[rsEntityInput(ctx,r&&r.entity,dom,function(v){if(v)ch('entity',v);else{const n=rooms.slice();n.splice(i,1);put(n,true);}}),
      rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=rooms.slice();n.splice(i,1);put(n,true);}},[rsIcon('mdi:close')])]));
    box.appendChild(rsEl('div',{class:'pf-srow'},[rsIconInput(ctx,r&&r.icon,function(v){ch('icon',v);})]));});
  box.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',dom,function(v){if(v)put(rooms.concat([{entity:v}]),true);})]));add('rooms',box);
  add('blocked',rsCondWidget(ctx,card.blocked,function(v){set('blocked',v);},{list:true})||rsYamlWidget(ctx,card.blocked,function(v){set('blocked',v);},3));
  ent('blocked_until',['sensor','input_datetime']);ent('temperature',['sensor']);ent('errors',['binary_sensor','sensor']);num('heat_above',300);if(card.pump===undefined)num('pump_above',20);ent('pump',['binary_sensor','switch']);
  const gl=rsFieldBox(ctx.t('rl_glow'),'glow',true);gl.appendChild(rsRangeWidget(ctx,RS_RANGE['waterHeater.glow'],card.glow,50,function(v){set('glow',v);},ctx.t('rl_glow')));g.appendChild(gl);
  f.appendChild(g);
  f.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'as-yaml',text:ctx.t('as_yaml'),onclick:function(){ctx.yamlKeys.add('card');ctx.rerender();}})]));
  return f;
}
// what a new boiler most likely reads: the one of the water panel, the thermostats of this card with the signs of their rooms, and
// the tariff that blocks it
function rsGuessBoiler(self,c){
  const S=(self.hass&&self.hass.states)||{},w=(Array.isArray(c.sections)?c.sections:[]).map(function(s){return s&&s.water&&s.water.boiler;}).find(function(b){return b&&(b.power||b.active);}),H=c.heating||{},o={};
  if(w){if(typeof w.power==='string')o.power=w.power;else o.heating=w.active;}
  else{const e=Object.keys(S).filter(function(i){return/^sensor\..*(boiler|kotel|kessel).*power$/.test(i);}).sort()[0];if(e)o.power=e;}
  const seen={},walk=function(x){if(!x||typeof x!=='object')return;Object.keys(x).forEach(function(k){const v=x[k];
    if(typeof v==='string'&&/^climate\.[a-z0-9_]+$/.test(v)&&S[v]){const ic=typeof x.icon==='string'?x.icon:'';if(!seen[v])seen[v]={entity:v};if(ic&&!seen[v].icon)seen[v].icon=ic;}else walk(v);});};
  walk(c);const l=Object.keys(seen).slice(0,4);if(l.length)o.rooms=l.map(function(k){return seen[k];});
  const t=H.tariff&&typeof H.tariff==='object'?H.tariff:null;if(t&&t.entity&&t.blocks_heating)o.blocked={entity:t.entity,state:t.high_state||'on'};
  return o;
}
// what a new water heater most likely reads: the one of the water panel with all it knows, else the first there is
function rsGuessHeater(self,c){
  const w=(Array.isArray(c.sections)?c.sections:[]).map(function(s){return s&&s.water&&s.water.heater;}).find(function(h){return h&&h.entity;}),S=(self.hass&&self.hass.states)||{},o={};
  if(w)['entity','heating','ready','errors'].forEach(function(k){if(typeof w[k]==='string')o[k]=w[k];});
  else{const e=Object.keys(S).filter(function(i){return i.indexOf('water_heater.')===0;}).sort()[0];if(e)o.entity=e;}
  return o;
}
// the light a new surface most likely shows: the bulb's group of the room's strip, else its only light
function rsGuessRoomLight(self,c){
  const r=(Array.isArray(c.rooms)&&!self.global&&c.rooms[self.roomIdx])||c,lc=r.light_controls||c.light_controls;if(!lc)return'';
  if(lc.all&&typeof lc.all==='object'&&lc.all.entity)return lc.all.entity;
  const l=(Array.isArray(lc.entities)?lc.entities:[]).map(function(e){return e&&typeof e==='object'?e.entity:e;}).filter(function(e){return/^light\./.test(String(e||''));});
  if(l.length<2)return l[0]||'';
  const S=(self.hass&&self.hass.states)||{}; // a group of exactly these lights, else the smallest that holds them all
  return Object.keys(S).filter(function(id){const m=/^light\./.test(id)&&S[id].attributes&&S[id].attributes.entity_id;return Array.isArray(m)&&l.every(function(x){return m.indexOf(x)>=0;});})
    .sort(function(a,b){return S[a].attributes.entity_id.length-S[b].attributes.entity_id.length;})[0]||'';
}
// ---- Embedded cards in their own editors (8.0.0) -------------------------------------------
// Every Lovelace card Room Card holds — an embedded card's `card`, a section's `content` / `card`,
// the room strip's and the rooms' card strips, the overview's side and header cards, the cards a
// stack holds, and the content of a browser_mod popup in any action (also inside `condition` /
// `then` / `else`, `perform-action: browser_mod.popup` and `fire-dom-event` browser_mod) — is
// listed under its field and opens in the card's OWN visual editor, the one Home Assistant shows
// for it on a dashboard, in a dialog above the studio with a live preview. A field with no card
// yet offers Home Assistant's card picker (with its search and the community cards).
//
// Why this does not repeat the v6.15.x failure (HA Lit elements inside our form):
//  · the editor lives in its own dialog, not in the studio's form: nothing of ours re-renders
//    under it while it is open, and nothing is committed before Apply (one change, one undo step);
//  · it is mounted in <home-assistant>'s shadow root. Current HA components (the entity picker,
//    the card picker) take states, registries and translations from Lit context that
//    <home-assistant> provides; under document.body, where the studio lives, they get no context
//    and render nothing (live spike, 2026-12-13). The dialog is modal, so it still stacks above
//    the studio in the top layer, and the studio's keyboard shortcuts never see its keys.
//  · editors get `lovelace` = the dashboard's CONFIG (LovelaceConfig, what HA's own element
//    editor passes): the card picker inside a stack editor reads its views and throws otherwise.
// The card class says how it is edited: getConfigElement() → its editor element
// (config-changed, then setConfig back, as HA's hui-card-element-editor does); getConfigForm() →
// a schema for <ha-form> (value-changed); neither → YAML in the dialog. The card picker
// (hui-card-picker) is not loaded until a stack editor is: loading one makes it available.
const RS_NC_LISTS=['companion','ovSideCard','ovHeaderItem'];   // lists whose items hold a card
const RS_NC_ADD=['companion','ovSideCard'];                     // …that the YAML field lets you add to
const RS_NC_WRAP=['media','height','width'];                    // our keys on an item that IS the card
const RS_NC_DEPTH=6;
// browser_mod popup sizes (its service's initial_style options); the card sends them as `size`
const RS_NC_SIZES=['normal','classic','wide','fullscreen'],RS_NC_OWN=['normal','wide','fullscreen']; // …and of our own popup (8.25.0)
function rsNcTag(type){type=String(type||'');return type.indexOf('custom:')===0?type.slice(7):'hui-'+type+'-card';}
function rsNcShort(type){return String(type||'').replace(/^custom:/,'');}
function rsNcIsCard(v){return rsIsObj(v)&&typeof v.type==='string'&&!!v.type.trim();}
// 'yes' the class has an editor, 'no' it is loaded and has none, 'maybe' not loaded yet
function rsNcCan(type){
  const c=customElements.get(rsNcTag(type));
  if(!c)return'maybe';
  return(typeof c.getConfigElement==='function'||typeof c.getConfigForm==='function')?'yes':'no';
}
// what tells two cards of one type apart in the list
function rsNcName(c){
  const v=c.name!=null?c.name:(c.title!=null?c.title:(typeof c.entity==='string'?c.entity:(c.heading!=null?c.heading:'')));
  return typeof v==='string'||typeof v==='number'?String(v):'';
}
// ---- where the cards are ------------------------------------------------------------------------
// slot: {cfg, path (inside the field's value), depth, n (1-based index in its list), own (our keys
// kept beside a card that is a list item itself), branch ('then' / 'else')}
function rsNcWalkCard(card,path,depth,out,n,own,branch){
  if(!rsNcIsCard(card)||depth>RS_NC_DEPTH)return;
  out.push({cfg:card,path:path,depth:depth,n:n,own:own||null,branch:branch||null});
  if(Array.isArray(card.cards))card.cards.forEach(function(c,i){rsNcWalkCard(c,path.concat(['cards',i]),depth+1,out,i+1,null,null);});
  if(rsNcIsCard(card.card))rsNcWalkCard(card.card,path.concat(['card']),depth+1,out,null,null,null); // conditional & co.
}
// a popup's content inside one action: [content, its path in the action] or null
function rsNcPopup(a){
  if(!rsIsObj(a))return null;
  if(a.action==='popup'||a.action==='browser-mod-popup')return[a.content,['content']];
  const svc=a.perform_action!==undefined?a.perform_action:a.service;
  if((a.action==='perform-action'||a.action==='call-service')&&svc==='browser_mod.popup'){
    const k=a.data!==undefined?'data':(a.service_data!==undefined?'service_data':'data');
    return rsIsObj(a[k])?[a[k].content,[k,'content']]:null;
  }
  if(a.action==='fire-dom-event'&&rsIsObj(a.browser_mod)){
    const b=a.browser_mod;
    if((b.service==='browser_mod.popup'||b.service==='popup')&&rsIsObj(b.data))return[b.data.content,['browser_mod','data','content']];
  }
  return null;
}
function rsNcWalkAction(a,path,out,branch,depth){
  depth=depth||0;
  if(!rsIsObj(a)||depth>RS_NC_DEPTH)return;
  if('condition'in a){
    rsNcWalkAction(a.then,path.concat(['then']),out,'then',depth+1);
    rsNcWalkAction(a.else,path.concat(['else']),out,'else',depth+1);
    return;
  }
  const p=rsNcPopup(a);
  if(p)rsNcWalkCard(p[0],path.concat(p[1]),0,out,null,null,branch);
}
// the cards a field's value holds, for a key of type t
function rsNcSlots(t,value){
  const out=[];
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  if(alts.indexOf('card')>=0)rsNcWalkCard(value,[],0,out,null,null,null);
  if(alts.indexOf('action')>=0)rsNcWalkAction(value,[],out,null);
  const ln=rsNcList(t);
  if(ln&&Array.isArray(value))value.forEach(function(it,i){
    if(rsIsObj(it)&&rsNcIsCard(it.card))rsNcWalkCard(it.card,[i,'card'],0,out,i+1,null,null);
    else if(rsNcIsCard(it)&&it.card===undefined){
      const own={},card={};Object.keys(it).forEach(function(k){if(RS_NC_WRAP.indexOf(k)>=0)own[k]=it[k];else card[k]=it[k];});
      rsNcWalkCard(card,[i],0,out,i+1,Object.keys(own).length?own:null,null);
    }
  });
  return out;
}
function rsNcList(t){
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  return(alts.find(function(a){return a.indexOf('list:')===0&&RS_NC_LISTS.indexOf(a.slice(5))>=0;})||'').slice(5);
}
// a copy of root with only `path` replaced (every other key, and the key order, stay)
function rsNcSet(root,path,val){
  if(!path.length)return val;
  const k=path[0];
  const c=Array.isArray(root)?root.slice():Object.assign({},root);
  c[k]=rsNcSet(root==null?undefined:root[k],path.slice(1),val);
  return c;
}
// `type` first, as people write cards (some editors hand the config back in another key order)
function rsNcTypeFirst(c){if(!rsIsObj(c)||Object.keys(c)[0]==='type'||c.type===undefined)return c;const o={type:c.type};Object.keys(c).forEach(function(k){if(k!=='type')o[k]=c[k];});return o;}
function rsNcPut(root,s,n){return rsNcSet(root,s.path,s.own?Object.assign({},n,s.own):n);}

// ---- the list under a field ---------------------------------------------------------------------
// o: {add: function(newCard) — a "+" row that opens the card picker, addLabel}
function rsNcBox(ctx,slots,root,onChange,o){
  o=o||{};
  if(!slots.length&&!o.add)return null;
  const box=rsEl('div',{class:'pf-nc'});
  if(slots.length)box.appendChild(rsEl('div',{class:'pf-nc-h'},[rsIcon('mdi:card-bulleted-settings-outline'),rsEl('span',{text:ctx.t('nc_cards')})]));
  slots.forEach(function(s){
    const can=rsNcCan(s.cfg.type),nm=rsNcName(s.cfg);
    const kids=[];
    if(s.branch)kids.push(rsEl('span',{class:'br',text:ctx.t(s.branch==='then'?'nc_then':'nc_else')}));
    kids.push(rsEl('span',{class:'ty',text:rsNcShort(s.cfg.type)}));
    if(nm)kids.push(rsEl('span',{class:'nm',text:nm}));
    if(s.n!=null)kids.push(rsEl('span',{class:'ix',text:'#'+s.n}));
    const pad='padding-left:'+(6+s.depth*16)+'px';
    if(can==='no')kids.push(rsEl('span',{class:'no',text:ctx.t('nc_no')}));
    box.appendChild(rsEl('button',{type:'button',class:'pf-nc-row'+(can==='no'?' off':''),'data-act':'native-card','data-nc-type':s.cfg.type,
      title:ctx.t(can==='no'?'nc_no_hint':'nc_edit_hint'),style:pad,onclick:function(){
        rsNcOpen(ctx,s.cfg,function(n){onChange(rsNcPut(root,s,n));ctx.rerender();});
      }},kids));
  });
  if(o.add)box.appendChild(rsEl('button',{type:'button',class:'pf-nc-add','data-act':'native-card-add',onclick:function(){
    rsNcOpen(ctx,null,function(n){o.add(n);ctx.rerender();});
  }},[rsIcon('mdi:plus'),rsEl('span',{text:o.addLabel||ctx.t('nc_add')})]));
  return box;
}
// the box for a schema field (rsKeyField's YAML branch): its cards, and "+" where one fits
function rsNcField(ctx,t,value,onChange){
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  const ln=rsNcList(t);
  let add=null,addLabel=null;
  if(alts.indexOf('card')>=0&&value===undefined){add=function(n){onChange(n);};addLabel=ctx.t('nc_choose');}
  else if(ln&&RS_NC_ADD.indexOf(ln)>=0&&(value===undefined||Array.isArray(value))){
    add=function(n){onChange((Array.isArray(value)?value:[]).concat([{card:n}]));};
  }
  return rsNcBox(ctx,rsNcSlots(t,value),value,onChange,{add:add,addLabel:addLabel});
}

// ---- Home Assistant's context for the studio (8.0.0) --------------------------------------------
// The studio is a <dialog> on document.body, outside <home-assistant>. Current HA components
// (the button card, the entity picker…) ask for states, translations and formatters with Lit's
// `context-request` event, which only <home-assistant> answers — on the studio's canvas they
// rendered nothing (8 button cards blank in the author's cockpit, "formatEntityName" errors).
// The bridge passes each request on to <home-assistant>, with the same callback and consumer, so
// subscriptions keep updating. Nothing else of the studio moves into HA's tree.
function rsCtxBridge(dlg){
  dlg.addEventListener('context-request',function(e){
    if(e.__rocBridged)return;
    const ha=document.querySelector('home-assistant');
    if(!ha||!ha.shadowRoot)return;
    let b=ha.shadowRoot.querySelector('[data-roc-ctx-bridge]');
    if(!b){b=document.createElement('span');b.setAttribute('data-roc-ctx-bridge','');b.hidden=true;ha.shadowRoot.appendChild(b);}
    e.stopPropagation();
    const ne=new Event('context-request',{bubbles:true,composed:true});
    ne.context=e.context;ne.callback=e.callback;ne.subscribe=e.subscribe;
    ne.contextTarget=e.contextTarget||(e.composedPath&&e.composedPath()[0])||e.target;ne.__rocBridged=true;
    b.dispatchEvent(ne);
  });
}

// ---- loading -------------------------------------------------------------------------------------
function rsNcWait(tag,ms){
  return Promise.race([customElements.whenDefined(tag).then(function(){return customElements.get(tag);}),
    new Promise(function(r){setTimeout(function(){r(customElements.get(tag)||null);},ms);})]);
}
// the class of a card type; a built-in card is lazy-loaded by asking HA's helpers for one
function rsNcLoad(type){
  const tag=rsNcTag(type);
  const c=customElements.get(tag);
  if(c)return Promise.resolve(c);
  if(String(type).indexOf('custom:')===0)return rsNcWait(tag,3000);
  const lh=window.loadCardHelpers;
  return(typeof lh==='function'?Promise.resolve(lh()).then(function(h){try{h.createCardElement({type:type});}catch(_){}}).catch(function(){}):Promise.resolve())
    .then(function(){return rsNcWait(tag,5000);});
}
// HA's card picker: defined once a stack card's editor has been loaded
function rsNcLoadPicker(){
  if(customElements.get('hui-card-picker'))return Promise.resolve(true);
  return rsNcLoad('vertical-stack').then(function(cls){
    if(!cls||typeof cls.getConfigElement!=='function')return false;
    return Promise.resolve(cls.getConfigElement()).then(function(){return rsNcWait('hui-card-picker',5000);}).then(function(c){return!!c;});
  }).catch(function(){return false;});
}
// the dashboard's config (LovelaceConfig) — what HA hands its card editors as `lovelace`
function rsNcLovelace(){
  try{const r=rsDeepFind(document.body,function(n){return n.tagName==='HUI-ROOT'&&n.lovelace;});return r&&r.lovelace?(r.lovelace.config||null):null;}catch(_){return null;}
}
const RS_NC_CSS=`
:host{all:initial;}
dialog{padding:0;border:none;border-radius:16px;width:min(1120px,96vw);max-width:96vw;height:min(880px,92vh);max-height:92vh;
  background:var(--card-background-color,var(--ha-card-background,#1c1c1c));color:var(--primary-text-color,#e1e1e1);
  box-shadow:0 14px 44px rgba(0,0,0,.55);font-family:var(--ha-font-family-body,Roboto,'Noto Sans',sans-serif);overflow:hidden;}
dialog[open]{display:flex;flex-direction:column;}
dialog::backdrop{background:rgba(0,0,0,.55);}
header{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 18px;border-bottom:1px solid var(--divider-color,rgba(255,255,255,.12));}
header ha-icon{color:var(--primary-color,#03a9f4);--mdc-icon-size:22px;}
header .t{font-size:16px;font-weight:500;}
header .ty{font-family:monospace;font-size:12px;opacity:.65;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
main{flex:1;min-height:0;display:flex;}
.ed{flex:1 1 62%;min-width:0;overflow:auto;padding:16px 18px;}
.pvw{flex:0 0 36%;min-width:0;overflow:auto;padding:14px 16px;border-left:1px solid var(--divider-color,rgba(255,255,255,.12));
  background:var(--primary-background-color,#111);}
.pvb.fill{height:clamp(240px,45vh,440px);}
.pvw .lbl{font-size:11px;text-transform:uppercase;letter-spacing:.06em;opacity:.6;margin-bottom:10px;}
.note{padding:20px 4px;opacity:.85;line-height:1.5;font-size:14px;}
.note.err{color:var(--error-color,#db4437);opacity:1;}
textarea{box-sizing:border-box;width:100%;min-height:60vh;resize:vertical;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  color:inherit;background:var(--secondary-background-color,rgba(127,127,127,.08));border:1px solid var(--divider-color,rgba(255,255,255,.2));
  border-radius:10px;padding:10px 12px;tab-size:2;}
.yerr{min-height:18px;font-size:12px;color:var(--error-color,#db4437);margin-top:6px;}
footer{display:flex;align-items:center;gap:10px;padding:12px 18px;border-top:1px solid var(--divider-color,rgba(255,255,255,.12));}
footer .msg{flex:1;font-size:12px;opacity:.75;}
footer .msg.dirty{opacity:1;color:var(--warning-color,#ffa600);}
button{font:inherit;font-size:14px;border-radius:10px;padding:8px 18px;cursor:pointer;color:inherit;
  border:1px solid var(--divider-color,rgba(255,255,255,.2));background:transparent;}
button.primary{background:var(--primary-color,#03a9f4);border-color:transparent;color:var(--text-primary-color,#fff);}
button.mode{padding:6px 12px;font-size:13px;}
button:disabled{opacity:.45;cursor:default;}
@media (max-width:820px){main{flex-direction:column;}.pvw{flex:0 0 auto;max-height:38%;border-left:none;border-top:1px solid var(--divider-color,rgba(255,255,255,.12));}}
`;
// ---- the dialog ----------------------------------------------------------------------------------
// cfg: the card to edit, or null — then Home Assistant's card picker comes first (a new card).
// Apply calls onSave(newCfg) once, only when there is something to write.
function rsNcOpen(ctx,cfg,onSave){
  const t=function(k,v){return ctx.t(k,v);};
  const Y=ctx.I&&ctx.I.yaml;
  const ha=document.querySelector('home-assistant');
  const getHass=function(){return(ha&&ha.hass)||ctx.hass;};
  const isNew=!rsNcIsCard(cfg);
  const orig=isNew?'':rsJ(cfg);
  let cur=isNew?null:JSON.parse(orig),closed=false,ed=null,form=null,pcard=null,lastHass=null,pvT=null,yT=null,mode='visual',gen=0,noVis=null;
  const timers=[];

  const host=rsEl('div',{'data-roc-native-card':''});
  const sr=host.attachShadow({mode:'open'});
  sr.appendChild(rsEl('style',{text:RS_NC_CSS}));
  const body=rsEl('div',{class:'ed'},[rsEl('div',{class:'note',text:t('nc_loading')})]);
  const pv=rsEl('div',{class:'pvb'});
  const tyEl=rsEl('span',{class:'ty',text:isNew?t('nc_new'):String(cfg.type)});
  const msg=rsEl('div',{class:'msg',text:t('nc_same')});
  const modeBtn=rsEl('button',{type:'button',class:'mode','data-act':'nc-mode',disabled:isNew,text:t('nc_yaml'),onclick:function(){setMode(mode==='yaml'?'visual':'yaml');}});
  const apply=rsEl('button',{type:'button',class:'primary','data-act':'nc-apply',disabled:true,text:t('nc_apply'),onclick:function(){
    if(!rsNcIsCard(cur)||apply.disabled)return;
    if(rsJ(cur)!==orig)onSave(rsNcTypeFirst(JSON.parse(rsJ(cur))));
    close();
  }});
  const dlg=rsEl('dialog',{'aria-label':t('nc_title')},[
    rsEl('header',null,[rsIcon('mdi:card-bulleted-settings-outline'),rsEl('span',{class:'t',text:t('nc_title')}),tyEl,modeBtn]),
    rsEl('main',null,[body,rsEl('div',{class:'pvw'},[rsEl('div',{class:'lbl',text:t('nc_preview')}),pv])]),
    rsEl('footer',null,[msg,rsEl('button',{type:'button','data-act':'nc-cancel',text:t('nc_cancel'),onclick:function(){close();}}),apply]),
  ]);
  sr.appendChild(dlg);
  // Escape also closes a picker's popup inside the editor: never drop unapplied changes on it
  dlg.addEventListener('cancel',function(e){e.preventDefault();if(!dirty())close();});
  dlg.addEventListener('close',function(){close();});
  (ha&&ha.shadowRoot?ha.shadowRoot:document.body).appendChild(host);
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');

  function dirty(){return cur!=null&&rsJ(cur)!==orig;}
  function close(){
    if(closed)return;closed=true;
    timers.forEach(clearInterval);clearTimeout(pvT);clearTimeout(yT);
    try{if(dlg.open)dlg.close();}catch(_){}
    host.remove();
  }
  function note(text,err){body.innerHTML='';body.appendChild(rsEl('div',{class:'note'+(err?' err':''),text:text}));}
  function drawPreview(){
    clearTimeout(pvT);
    if(!rsNcIsCard(cur)){pv.innerHTML='';pcard=null;return;}
    pvT=setTimeout(function(){
      const lh=window.loadCardHelpers;if(typeof lh!=='function'||closed)return;
      Promise.resolve(lh()).then(function(h){
        if(closed||!rsNcIsCard(cur))return;
        let el=null;try{el=h.createCardElement(JSON.parse(rsJ(cur)));}catch(e){return;}
        el.hass=getHass();el.style.display='block';
        pv.classList.remove('fill');pv.innerHTML='';pv.appendChild(el);pcard=el;
        // a card that fills its parent (an embedded card sized by its box, e.g. a weather window)
        // is 0 px tall in a free column: give it a box of its own
        setTimeout(function(){if(pcard===el&&!closed&&el.getBoundingClientRect().height<24){pv.classList.add('fill');el.style.height='100%';}},600);
      }).catch(function(){});
    },300);
  }
  function changed(n){
    cur=n;
    const d=dirty();
    apply.disabled=!(d&&rsNcIsCard(cur));
    msg.textContent=t(d?(isNew?'nc_new_ready':'nc_changed'):'nc_same');msg.className='msg'+(d?' dirty':'');
    tyEl.textContent=rsNcIsCard(cur)?String(cur.type):t('nc_new');
    modeBtn.disabled=!rsNcIsCard(cur)||cur.type===noVis;
    drawPreview();
  }
  // keep the editor's hass current, as HA does (a property set only when HA sends a new object)
  timers.push(setInterval(function(){
    const h=getHass();if(!h||h===lastHass)return;lastHass=h;
    [ed,form,pcard].forEach(function(x){if(x)try{x.hass=h;}catch(_){}});
  },1000));

  // YAML in the dialog: our own textarea (no HA YAML editor — the v6.15.x lesson); a valid card
  // with a type is taken at once, the visual editor is rebuilt from it when switching back
  function showYaml(text){
    mode='yaml';modeBtn.textContent=t('nc_visual');ed=null;form=null;
    const ta=rsEl('textarea',{spellcheck:'false','data-nc':'yaml'});
    ta.value=text!=null?text:(cur?Y.s(cur):'');
    const err=rsEl('div',{class:'yerr'});
    ta.addEventListener('input',function(){
      clearTimeout(yT);
      yT=setTimeout(function(){
        const r=Y.pe(ta.value);
        if(r.err){err.textContent=t('nc_yaml_err',{e:r.err});apply.disabled=true;return;}
        if(!rsNcIsCard(r.val)){err.textContent=t('nc_yaml_type');apply.disabled=true;return;}
        err.textContent='';changed(r.val);
      },250);
    });
    body.innerHTML='';body.appendChild(ta);body.appendChild(err);
  }
  function setMode(m){
    if(m==='yaml')showYaml();
    else{if(!rsNcIsCard(cur))return;mode='visual';modeBtn.textContent=t('nc_yaml');mountEditor();}
  }
  function mountEditor(){
    const my=++gen;ed=null;form=null;
    note(t('nc_loading'));
    const type=String(cur.type);
    rsNcLoad(type).then(function(cls){
      if(closed||my!==gen)return;
      if(!cls){yamlOnly(t('nc_missing',{type:rsNcShort(type)}),true);return;}
      if(typeof cls.getConfigElement==='function'){
        return Promise.resolve(cls.getConfigElement()).then(function(el){
          if(closed||my!==gen)return;
          if(!el){yamlOnly(t('nc_none',{type:rsNcShort(type)}));return;}
          lastHass=getHass();el.hass=lastHass;
          const ll=rsNcLovelace();if(ll)try{el.lovelace=ll;}catch(_){}
          try{el.setConfig(JSON.parse(rsJ(cur)));}catch(e){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);return;}
          ed=el;
          el.addEventListener('config-changed',function(e){
            e.stopPropagation();
            if(ed!==el)return;
            const c=e.detail&&e.detail.config;if(!rsIsObj(c))return;
            if(rsJ(c)===rsJ(cur))return; // the same config again (an editor echoing setConfig): no loop
            changed(JSON.parse(rsJ(c)));
            // the editor gets its new config back, as HA's own element editor does
            Promise.resolve().then(function(){if(ed===el&&!closed)try{el.setConfig(JSON.parse(rsJ(cur)));}catch(_){}});
          });
          body.innerHTML='';body.appendChild(el);
        });
      }
      if(typeof cls.getConfigForm==='function'&&customElements.get('ha-form')){
        return Promise.resolve(cls.getConfigForm()).then(function(fc){
          if(closed||my!==gen)return;
          if(!fc||!Array.isArray(fc.schema)){yamlOnly(t('nc_none',{type:rsNcShort(type)}));return;}
          if(typeof fc.assertConfig==='function')try{fc.assertConfig(cur);}catch(e){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);return;}
          const h=getHass();lastHass=h;
          const f=document.createElement('ha-form');
          f.hass=h;f.schema=fc.schema;f.data=cur;
          f.computeLabel=fc.computeLabel||function(s){const l=h&&h.localize&&h.localize('ui.panel.lovelace.editor.card.generic.'+s.name);return l||s.name;};
          if(fc.computeHelper)f.computeHelper=fc.computeHelper;
          f.addEventListener('value-changed',function(e){
            e.stopPropagation();
            const v=e.detail&&e.detail.value;if(!rsIsObj(v)||rsJ(v)===rsJ(cur))return;
            changed(JSON.parse(rsJ(v)));f.data=cur;
          });
          form=f;
          body.innerHTML='';body.appendChild(f);
        });
      }
      yamlOnly(t('nc_none',{type:rsNcShort(type)}));
    }).catch(function(e){if(!closed&&my===gen){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);}});
  }
  // a line above the YAML box (why the visual editor is not shown)
  function yamlOnly(text,err){noVis=String(cur.type);showYaml();note2(text,err);modeBtn.disabled=true;}
  function note2(text,err){body.insertBefore(rsEl('div',{class:'note'+(err?' err':''),text:text}),body.firstChild);}
  // a new card: Home Assistant's card picker first; "Manual" → YAML
  function pick(){
    note(t('nc_loading'));
    rsNcLoadPicker().then(function(ok){
      if(closed)return;
      if(!ok){showYaml('type: ');note2(t('nc_nopicker'));return;}
      const p=document.createElement('hui-card-picker');
      lastHass=getHass();p.hass=lastHass;
      const ll=rsNcLovelace();if(ll)try{p.lovelace=ll;}catch(_){}
      p.addEventListener('config-changed',function(e){
        e.stopPropagation();
        const c=e.detail&&e.detail.config;
        if(rsNcIsCard(c)){changed(JSON.parse(rsJ(c)));mode='visual';modeBtn.textContent=t('nc_yaml');mountEditor();}
        else{showYaml('type: ');} // Manual
      });
      form=p;
      body.innerHTML='';body.appendChild(p);
    });
  }
  if(isNew)pick();else{drawPreview();mountEditor();}
  return{close:close,dialog:dlg};
}
// ---- Shared actions and the content check (v8.5.0) ----------------------------------------------
// The schema says whether the config is written right; this says whether it still fits the home:
// entities that are gone, devices silent for days, zones that do nothing, pictures that are missing
// or heavy, targets too small for a finger, the same popup written several times.
const RS_CC_SVC=['service','perform_action','action','type','icon','image','base_image','url','url_path','navigation_path','path','id','name','title','card_id'];
const RS_CC_DOM=['alarm_control_panel','automation','binary_sensor','button','calendar','camera','climate','counter','cover','date','datetime','device_tracker','event','fan','group','humidifier','input_boolean','input_button','input_datetime','input_number','input_select','input_text','lawn_mower','light','lock','media_player','number','person','plant','remote','scene','schedule','script','select','sensor','siren','sun','switch','text','time','timer','todo','update','vacuum','valve','wake_word','water_heater','weather','zone'];
const RS_CC_ID=/^([a-z_]+)\.([a-z0-9_]*[a-z0-9])$/;
const RS_CC_DAY=86400000,RS_CC_BIG=700*1024,RS_CC_MIN=32;
function rsCcEntity(s){const m=RS_CC_ID.exec(s);return!!m&&RS_CC_DOM.indexOf(m[1])>=0;}
// every entity the config names: {id: [path, …]} (embedded cards and templates included) (pure)
function rsCcRefs(cfg){
  const out={},add=function(id,path){const l=out[id]=out[id]||[];if(l.indexOf(path)<0)l.push(path);};
  (function walk(o,path,key){
    if(typeof o==='string'){
      if(/\{\{|\{%/.test(o)){
        let m;const q=/['"]([a-z_]+\.[a-z0-9_]+)['"]/g,d=/\bstates\.([a-z_]+\.[a-z0-9_]+)/g;
        while((m=q.exec(o)))if(rsCcEntity(m[1]))add(m[1],path);
        while((m=d.exec(o)))if(rsCcEntity(m[1]))add(m[1],path);
      }else if(RS_CC_SVC.indexOf(key)<0)o.split(/\s*,\s*/).forEach(function(x){if(rsCcEntity(x))add(x,path);});
      return;
    }
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']',key);});return;}
    if(o&&typeof o==='object')Object.keys(o).forEach(function(k){walk(o[k],path?path+'.'+k:k,k);});
  })(cfg,'','');
  return out;
}
// every picture: {url: [path, …]} (pure)
function rsCcImages(cfg){
  const out={};
  (function walk(o,path){
    if(typeof o==='string'){if(/^(\/(?!\/)|https?:\/\/)[^\s{}]+\.(png|jpe?g|webp|avif|gif|svg)(\?[^\s]*)?$/i.test(o)||/^\/api\/image\/serve\/[^/\s]+\/original$/.test(o))(out[o]=out[o]||[]).push(path);return;}
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']');});return;}
    if(o&&typeof o==='object')Object.keys(o).forEach(function(k){walk(o[k],path?path+'.'+k:k);});
  })(cfg,'');
  return out;
}
// ---- shared actions (pure) ----------------------------------------------------------------------
const RS_CC_ACT=['tap_action','hold_action','double_tap_action','then','else','do'];
function rsActWalk(cfg,fn){ // the card's own actions (not those inside embedded cards: their cards run them)
  (function walk(o,path,inAct){
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']',false);});return;}
    if(!rsIsObj(o))return;
    Object.keys(o).forEach(function(k){
      if(k==='card'||k==='content'||k==='data'||k==='service_data'||k==='browser_mod')return;
      const p=path?path+'.'+k:k,v=o[k],act=rsIsObj(v)&&(RS_CC_ACT.indexOf(k)>=0&&(v.action!==undefined||v.condition!==undefined));
      if(act&&fn(o,k,v,p)===false)return;
      walk(v,p,act);
    });
  })(cfg,'',false);
}
function rsActName(a){
  if(!rsIsObj(a))return'';
  if('condition'in a)return rsActName(a.then)||rsActName(a.else);
  if(a.title)return String(a.title);
  const p=rsNcPopup(a);
  if(p){
    if(a.data&&a.data.title)return String(a.data.title);
    let nm='';(function w(o){if(nm||!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(w);return;}if(typeof o.name==='string'&&o.name&&!/\{/.test(o.name)&&o.type){nm=o.name;return;}w(o.cards);w(o.card);})(p[0]);
    if(nm)return nm;
  }
  return String(a.perform_action||a.service||a.navigation_path||a.entity||a.url_path||a.action||'');
}
function rsActSlug(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);}
// the action `act` becomes a shared one everywhere it is written the same → {cfg, id, n}
function rsShareAct(cfg,act,name){
  const c=JSON.parse(rsJ(cfg)),j=rsStable(act),l=Array.isArray(c.actions)?c.actions:(c.actions=[]);
  const have=l.find(function(x){return x&&rsStable(x.do)===j;}),nm=name||rsActName(act);
  const id=have?String(have.id):rsUniqueId(l,'action_',rsActSlug(nm)||null);
  let n=0;
  rsActWalk(c,function(o,k,v,p){
    if(/^actions\[\d+\]\.do$/.test(p))return true;
    if(rsStable(v)!==j)return true;
    o[k]={action:'shared',id:id};n++;return false;
  });
  if(!have)l.push({id:id,name:nm||id,do:JSON.parse(rsJ(act))});
  return{cfg:c,id:id,n:n};
}
// key order does not make two actions different
function rsStable(o){
  return JSON.stringify(o,function(k,v){if(!rsIsObj(v))return v;const s={};Object.keys(v).sort().forEach(function(x){s[x]=v[x];});return s;});
}
// the same longer action written more than once → [{act, paths, size}], the biggest saving first
function rsActDups(cfg){
  const by={};
  rsActWalk(cfg,function(o,k,v,p){
    if(/^actions\[\d+\]\.do$/.test(p))return true;
    const j=rsStable(v);if(j.length<200)return true;
    (by[j]=by[j]||{act:v,paths:[],size:j.length}).paths.push(p);return true;
  });
  const all=Object.keys(by).map(function(j){return by[j];}).filter(function(x){return x.paths.length>1;}).sort(function(a,b){return b.size-a.size;});
  // not the parts of one already listed
  return all.filter(function(x,i){return!all.slice(0,i).some(function(y){return x.paths.every(function(p){return y.paths.some(function(q){return p.indexOf(q+'.')===0;});});});})
    .sort(function(a,b){return b.size*(b.paths.length-1)-a.size*(a.paths.length-1);});
}
// how many places use a shared action
function rsActUses(cfg,id){let n=0;rsActWalk(cfg,function(o,k,v){if(v.action==='shared'&&String(v.id)===String(id))n++;return true;});return n;}
// a shared action got another id: its uses follow
function rsActRename(c,old,now){rsActWalk(c,function(o,k,v){if(v.action==='shared'&&String(v.id)===String(old))v.id=now;return true;});}

// ---- the check: what needs no measuring (pure) ---------------------------------------------------
// → [{cat, id | n, paths, days}]
function rsContentCheck(cfg,hass,now){
  const out=[],S=(hass&&hass.states)||{},E=(hass&&hass.entities)||{},refs=rsCcRefs(cfg);
  now=now||Date.now();
  if(Object.keys(S).length){
    // a device at rest often has a sensor or two unavailable (time left of a washer that stands):
    // only a device that is silent as a whole counts
    const byDev={};Object.keys(E).forEach(function(id){const d=E[id]&&E[id].device_id;if(d&&S[id])(byDev[d]=byDev[d]||[]).push(id);});
    const dead=function(id){return S[id].state==='unavailable';};
    const silent={};
    Object.keys(refs).sort().forEach(function(id){
      if(!S[id]){out.push({cat:'missing',id:id,paths:refs[id]});return;}
      if(!dead(id))return;
      const t=Date.parse(S[id].last_changed||''),d=E[id]&&E[id].device_id;
      if(!(now-t>RS_CC_DAY))return;
      if(d&&byDev[d]&&!byDev[d].every(dead))return;
      const k=d||id;
      if(silent[k]){silent[k].paths=silent[k].paths.concat(refs[id].filter(function(p){return silent[k].paths.indexOf(p)<0;}));silent[k].n++;silent[k].days=Math.max(silent[k].days,Math.floor((now-t)/RS_CC_DAY));return;}
      const dv=d&&hass.devices&&hass.devices[d];
      out.push(silent[k]={cat:'silent',id:id,name:(dv&&(dv.name_by_user||dv.name))||(S[id].attributes&&S[id].attributes.friendly_name)||id,paths:refs[id].slice(),days:Math.floor((now-t)/RS_CC_DAY),n:1});
    });
  }
  const idle=[],zones=function(o,p){(Array.isArray(o.zones)?o.zones:[]).forEach(function(z,i){
    if(!rsIsObj(z)||z.slider)return;
    if(!['tap_action','hold_action','double_tap_action'].some(function(k){return rsIsObj(z[k])&&z[k].action!=='none';}))idle.push({cat:'zone',id:String(z.id),paths:[p+'zones['+i+']']});
  });};
  zones(cfg,'');(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(function(r,i){if(rsIsObj(r))zones(r,'rooms['+i+'].');});
  rsActDups(cfg).forEach(function(d){out.push({cat:'dup',id:rsActName(d.act),act:d.act,paths:d.paths,size:d.size});});
  return out.concat(idle);
}
// pictures: the ones that are not there, the heavy ones (asks the server for the header only)
function rsContentImages(cfg,fetcher){
  const I=rsCcImages(cfg),urls=Object.keys(I).filter(function(u){return u[0]==='/'||u.indexOf(location.origin+'/')===0;}),out=[];
  let k=0;const f=fetcher||function(u){return fetch(u,{method:'HEAD'});};
  const next=function(){
    if(k>=urls.length)return Promise.resolve();
    const u=urls[k++];
    return Promise.resolve().then(function(){return f(u);}).then(function(r){
      const n=parseInt(r.headers&&r.headers.get('content-length'),10);
      if(r.status===404)out.push({cat:'noimg',id:u,paths:I[u]});
      else if(r.ok&&n>RS_CC_BIG)out.push({cat:'bigimg',id:u,paths:I[u],size:n});
    }).catch(function(){}).then(next);
  };
  return Promise.all([next(),next(),next(),next()]).then(function(){return out.sort(function(a,b){return a.cat<b.cat?1:(a.cat>b.cat?-1:(b.size||0)-(a.size||0));});});
}
// touch targets on a phone: the rooms laid out in a hidden frame, only what can be tapped
async function rsContentTouch(st){
  const cfg=st._canvasCfg(),out=[],T=[['zones','data-z','zone'],['icons','data-ico','icon'],['badges','data-b','badge']];
  delete cfg.test_mode;
  // the canvas may stand on a landscape frame: the height as a phone has it
  const lh=st.work.layout&&st.work.layout.height;if(cfg.layout){if(lh==='fill')cfg.layout.height='container';else if(lh)cfg.layout.height=lh;else delete cfg.layout.height;}
  const slim=function(o){['overlays','glows','elements','cards_above','cards_below','blinds','weather_overlay'].forEach(function(k){delete o[k];});};
  slim(cfg);(cfg.rooms||[]).forEach(function(r){if(rsIsObj(r))slim(r);});
  if(rsIsObj(cfg.nav))cfg.nav=Object.assign({},cfg.nav,{cards:[],live:false});
  const host=rsEl('div',{style:'position:fixed;left:-9999px;top:0;width:412px;height:800px;overflow:hidden;visibility:hidden;pointer-events:none;'});
  const card=document.createElement('room-overlay-card');card._rocVp={w:412,h:800};card.style.cssText='display:block;height:100%;';
  const R=Array.isArray(cfg.rooms)?cfg.rooms:[null];
  try{
    host.appendChild(card);st._app.appendChild(host);
    for(let i=0;i<R.length;i++){
      const r=R[i];if(r&&(r.overview||r.floorplan||r.nav_hidden))continue;
      if(!card._hass){card.setConfig(st.I.clone(cfg));card.hass=st._canvasHass()||{states:{},language:'en'};}
      if(card._roomIdx!==i){card._roomIdx=i;card._rendered=false;card._render();}
      // a photo without aspect_ratio has a height only once it is here
      for(let k=0;k<20;k++){await new Promise(function(ok){setTimeout(ok,60);});const x=card.shadowRoot&&card.shadowRoot.querySelector('.content');if(!x||x.getBoundingClientRect().height>0)break;}
      const sr=card.shadowRoot;if(!sr)continue;
      const owner=[[r,'rooms['+i+'].'],[cfg,'']];
      T.forEach(function(t){
        const w=owner.find(function(x){return x[0]&&Array.isArray(x[0][t[0]]);});if(!w)return;
        w[0][t[0]].forEach(function(it,n){
          if(!rsIsObj(it)||it.slider||!(it.tap_action||it.hold_action||it.double_tap_action))return;
          const el=[...sr.querySelectorAll('.content ['+t[1]+']')].find(function(x){return x.getAttribute(t[1])===String(it.id);});if(!el)return;
          const b=el.getBoundingClientRect(),m=Math.min(b.width,b.height);
          if(m>0&&m<RS_CC_MIN&&!out.some(function(x){return x.paths[0]===w[1]+t[0]+'['+n+']';}))out.push({cat:'small',id:String(it.id),paths:[w[1]+t[0]+'['+n+']'],w:Math.round(b.width),h:Math.round(b.height)});
        });
      });
    }
  }finally{host.remove();}
  return out;
}

// ---- where a path is in the studio ---------------------------------------------------------------
const RS_CC_PART={overview_tile:'tile',light_controls:'lights',cards_above:'cards',cards_below:'cards',chips:'strip',nav_mini:'strip',base_image_conditions:'image',weather_overlay:'image',filter_conditions:'image',brightness_model:'image',tap_action:'image'};
const RS_CC_OV={grid:'ov_grid',weather:'ov_status',status:'ov_status',header:'ov_header',left:'ov_sides',right:'ov_sides',dock:'ov_dock',signals:'ov_dock'};
function rsCcSplit(path){return String(path).replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean);}
// → {room, type+id | card+id, rel, label} (pure but for the names)
function rsCcPlace(st,path){
  const w=st.work,p=rsCcSplit(path),o={room:-1,rel:'',label:''};
  let base=w,i=0;
  if(p[0]==='rooms'){o.room=+p[1];base=(w.rooms||[])[o.room]||{};i=2;o.label=String(base.name||base.id||'');}
  const k=p[i],T=Object.keys(RS_TYPES).find(function(t){return RS_TYPES[t].key===k;});
  const rel=function(from){let s='';p.slice(from).forEach(function(x){s+=/^\d+$/.test(x)?'['+x+']':(s?'.':'')+x;});return s;};
  const add=function(x){if(x)o.label+=(o.label?' · ':'')+x;};
  if(k===undefined)return o;
  if(T&&p[i+1]!==undefined&&Array.isArray(base[k])&&base[k][+p[i+1]]){o.type=T;o.id=String(base[k][+p[i+1]].id);o.rel=rel(i+2);add(o.id);return o;}
  if(k==='sections'&&o.room<0&&(w.sections||[])[+p[i+1]]){const s=w.sections[+p[i+1]];o.card='section';o.id=String(s.id);o.rel=rel(i+2);add(String(s.title||s.id));return o;}
  if(k==='actions'&&o.room<0){const a=(w.actions||[])[+p[i+1]];o.card='actions';o.rel=rel(i);add(st.t('p_actions')+(a?': '+(a.name||a.id):''));return o;}
  if(k==='overview'){o.card='ovpage';o.id=RS_CC_OV[p[i+1]]||'ov_look';o.rel=rel(i+1);add(st.t('g_'+o.id));return o;}
  if(k==='floorplan'){o.fp=true;add(st.t('fp_page'));return o;}
  if(k==='nav'||k==='heating'){o.card=k;o.rel=rel(i+1);add(st.t(k==='nav'?'nav_form':'hc_form'));return o;}
  if(RS_CC_PART[k]){o.card=RS_CC_PART[k];o.rel=rel(k==='light_controls'||k==='overview_tile'?i+1:i);add(st.t(k==='overview_tile'?'tile_form':(k==='light_controls'?'lc_form':'p_'+o.card)));return o;}
  if(k==='idle_return'||k==='idle_room'||k==='room_entity'){o.card='behaviour';add(st.t('p_behaviour'));return o;}
  if(k==='layout'){o.card='layout';add(st.t('p_layout'));return o;}
  add(k);return o;
}
function rsCcGo(st,path){
  const o=rsCcPlace(st,path),multi=st._rooms().length>0;
  // the parts of the form on the way to the key stand open
  let r='';o.rel.replace(/\[\d+\]|[^.[\]]+/g,function(x){r+=x[0]==='['?x:(r?'.':'')+x;st._propsOpen.add('n:'+r);return'';});
  st.sel=null;st.multi=[];st.cardSel=null;
  if(multi)st._setRoom(o.room>=0?o.room:st.roomIdx,o.room<0&&!!o.type,'outline');
  if(o.type)st._select(o.type,o.id,'outline');
  else if(o.card)st.selectCard(o.card,o.id);
  st._syncProps(true);
}
// ---- the panel -----------------------------------------------------------------------------------
const RS_CC_CATS=['missing','silent','noimg','dup','zone','small','bigimg'];
function rsCcText(st,f){
  const kb=function(n){return n>=1048576?(n/1048576).toFixed(1).replace('.',(st.hass&&String(st.hass.language).slice(0,2)==='cs')?',':'.')+' MB':Math.round(n/1024)+' kB';};
  if(f.cat==='silent')return{t:f.name,s:st.t('cc_silent_x',{d:f.days,n:f.n})};
  if(f.cat==='dup')return{t:f.id,s:st.t('cc_dup_x',{n:f.paths.length,s:kb(f.size*(f.paths.length-1))})};
  if(f.cat==='small')return{t:f.id,s:f.w+' × '+f.h+' px'};
  if(f.cat==='bigimg')return{t:/^\/api\/image\//.test(f.id)?st.t('pic_store'):decodeURIComponent(f.id.split('/').pop()),s:kb(f.size)};
  if(f.cat==='noimg')return{t:f.id,s:''};
  return{t:f.id,s:''};
}
function rsCcList(st,box,list,close){
  const head=function(txt,hint){box.appendChild(rsEl('h3',{class:'cc-h',text:txt}));if(hint)box.appendChild(rsEl('p',{class:'cc-x',text:hint}));};
  RS_CC_CATS.forEach(function(cat){
    const L=list.filter(function(f){return f.cat===cat;});if(!L.length)return;
    head(st.t('cc_'+cat)+' ('+L.length+')',st.t('cc_'+cat+'_h'));
    const ul=rsEl('ul',{class:'vl cc','data-cc':cat});box.appendChild(ul);
    L.slice(0,60).forEach(function(f){
      const x=rsCcText(st,f),seen=[],row=rsEl('li',null,[rsEl('div',{class:'cc-t'},[rsEl('b',{text:x.t}),x.s?rsEl('span',{text:x.s}):null])]);
      const pl=rsEl('div',{class:'cc-p'});
      f.paths.forEach(function(p){const l=rsCcPlace(st,p).label||p;if(seen.indexOf(l)>=0)return;seen.push(l);
        if(seen.length<=4)pl.appendChild(rsEl('button',{type:'button',class:'pf-link','data-path':p,text:l,onclick:function(){close();rsCcGo(st,p);}}));});
      if(seen.length>4)pl.appendChild(rsEl('span',{class:'cc-m',text:'+'+(seen.length-4)}));
      if(cat==='dup')pl.appendChild(rsEl('button',{type:'button',class:'btn sm primary','data-act':'cc-share',onclick:function(){close();rsShareIn(st,f.act);}},[rsIcon('mdi:share-variant-outline'),rsEl('span',{text:st.t('cc_share')})]));
      if(cat==='bigimg')pl.appendChild(rsEl('button',{type:'button',class:'btn sm primary','data-act':'cc-shrink',onclick:function(){close();rsPicShrink(st,f);}},[rsIcon('mdi:image-size-select-large'),rsEl('span',{text:st.t('pic_go')})])); // 8.17.0
      row.appendChild(pl);ul.appendChild(row);
    });
    if(L.length>60)box.appendChild(rsEl('p',{class:'cc-x',text:'+'+(L.length-60)}));
  });
}
function rsShareIn(st,act,name){
  const r=rsShareAct(st.work,act,name);
  st._commit(r.cfg,'studio');
  const i=(st.work.actions||[]).findIndex(function(x){return x&&String(x.id)===r.id;});
  if(i>=0)rsCcGo(st,'actions['+i+']');
  return r;
}
function rsShowCheck(st){
  const f=st._findings||st._validate();
  let close=function(){};
  const cl=function(){close();},body=[];
  body.push(rsEl('h3',{class:'cc-h',text:st.t('cc_written')}));
  if(!f.length)body.push(rsEl('p',{class:'cc-x',text:st.t('valid_none')}));
  else{
    const ul=rsEl('ul',{class:'vl'});
    f.slice(0,200).forEach(function(x){ul.appendChild(rsEl('li',null,[rsEl('span',{class:'lv '+x.level,text:x.level}),
      rsEl('button',{type:'button',class:'pf-link cc-code','data-path':x.path||'',text:x.path||'(card)',onclick:function(){cl();rsCcGo(st,x.path||'');}}),rsEl('span',{class:'m',text:x.msg})]));});
    body.push(ul);
  }
  const box=rsEl('div',{class:'cc-box'}),wait=rsEl('p',{class:'cc-x','data-cc-wait':'',text:st.t('cc_wait')});
  body.push(box,wait);
  let list=rsContentCheck(st.work,st.hass);
  const draw=function(done){
    box.innerHTML='';rsCcList(st,box,list,cl);
    if(done){wait.textContent=list.length?'':st.t('cc_ok');wait.setAttribute('data-cc-done','');}
  };
  draw(false);
  close=st._panel(st.t('valid_title'),body,[{label:st.t('close'),id:'close'}]);
  const more=function(p){return Promise.resolve(p).then(function(x){list=list.concat(x||[]);if(box.isConnected)draw(false);},function(e){console.warn('[room-overlay-card] content check:',e);});};
  return Promise.all([more(rsContentImages(st.work)),more(rsContentTouch(st))]).then(function(){if(box.isConnected)draw(true);});
}

// ---- Pictures made smaller before they go to Home Assistant (v8.17.0) ---------------------------
// A phone photo has 4000 × 3000 points and 4 MB; a wall tablet shows half of that and has to unpack
// 48 MB of memory for it. So an uploaded picture is first scaled to at most RS_PIC_MAX points on its
// longer side. Home Assistant's picture store takes JPEG, PNG and GIF only, no WebP: a photo goes in
// as a JPEG, a picture with transparent places as a PNG. The much smaller WebP can be downloaded in
// the content check, for a folder like config/www.
const RS_PIC_MAX=2048,RS_PIC_PLAN=4096; // a floor plan is traced over at a large zoom, it keeps more
const RS_PIC_HA=['image/jpeg','image/png','image/gif'];
const RS_PIC_NOTES={}; // address → what became of the picture, for the form that shows it
function rsPicSize(n,cs){return n>=1048576?(n/1048576).toFixed(1).replace('.',cs?',':'.')+' MB':Math.max(1,Math.round(n/1024))+' kB';}
// the size to draw at: never larger than the picture is (pure)
function rsPicFit(w,h,max){const k=Math.min(1,max/Math.max(w,h));return[Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];}
// whether the original can go as it is: a kind the store takes, small enough, and the copy would save little (pure)
function rsPicKeep(type,scaled,from,to){return RS_PIC_HA.indexOf(type)>=0&&!scaled&&to>from*0.8;}
function rsPicName(name,type){return(String(name||'picture').replace(/\.[a-z0-9]{2,5}$/i,'')||'picture')+({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[type]||'');}
function rsPicBlob(cv,type,q){return new Promise(function(ok){try{cv.toBlob(function(b){ok(b&&b.type===type?b:null);},type,q);}catch(_){ok(null);}});}
async function rsPicLoad(blob){
  if(!/svg/.test(blob.type)&&typeof createImageBitmap==='function')try{return await createImageBitmap(blob);}catch(_){}
  const u=URL.createObjectURL(blob); // SVG, and browsers without the above
  try{const im=new Image();im.src=u;await(im.decode?im.decode():new Promise(function(ok,ko){im.onload=ok;im.onerror=ko;}));return im;}
  finally{setTimeout(function(){URL.revokeObjectURL(u);},1000);}
}
// → a canvas with the picture, scaled down by halves (one big step makes thin lines ragged), and whether it has transparent places
async function rsPicDraw(blob,max){
  const im=await rsPicLoad(blob),w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;
  if(!(w0>0&&h0>0))throw new Error('no size');
  const wh=rsPicFit(w0,h0,max);let cur=im,cw=w0,ch=h0,cv;
  do{
    cw=Math.max(wh[0],Math.ceil(cw/2));ch=Math.max(wh[1],Math.ceil(ch/2));
    cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
    const x=cv.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(cur,0,0,cw,ch);cur=cv;
  }while(cw>wh[0]||ch>wh[1]);
  if(im.close)im.close();
  let alpha=false;
  if(!/jpe?g/.test(blob.type)){const d=cv.getContext('2d').getImageData(0,0,cw,ch).data;for(let i=3;i<d.length;i+=4)if(d[i]<250){alpha=true;break;}}
  return{cv:cv,w:cw,h:ch,w0:w0,h0:h0,alpha:alpha};
}
// what is uploaded for a chosen file → {file, w, h, w0, h0, from, to, alpha, same}. The one it cannot read goes as it is.
async function rsPicPrepare(I,file,max){
  const same={file:file,from:file.size,to:file.size,same:true};
  try{
    if(file.type==='image/gif')return same;
    const head=new Uint8Array(await file.slice(0,65536).arrayBuffer());
    if(I&&I.animated&&I.animated(head)){same.moving=true;return same;} // a scaled copy would be one still frame
    const p=await rsPicDraw(file,max||RS_PIC_MAX),type=p.alpha?'image/png':'image/jpeg',b=await rsPicBlob(p.cv,type,0.86);
    if(!b||rsPicKeep(file.type,p.w<p.w0,file.size,b.size))return Object.assign(same,{w:p.w0,h:p.h0,w0:p.w0,h0:p.h0});
    return{file:new File([b],rsPicName(file.name,type),{type:type}),w:p.w,h:p.h,w0:p.w0,h0:p.h0,from:file.size,to:b.size,alpha:p.alpha,same:false};
  }catch(e){console.warn('[room-overlay-card] studio: picture not scaled',e);return same;}
}
// a chosen file → its address in Home Assistant, with a line about what became of it. `t`, `hass`, `I` from a form or the studio.
async function rsPicUpload(o,file,max){
  const cs=!!(o.hass&&/^cs/.test(String(o.hass.language||''))),r=await rsPicPrepare(o.I,file,max);
  if(RS_PIC_HA.indexOf(r.file.type)<0)throw new Error(o.t(r.moving?'pic_moving':'pic_kind'));
  const url=await rsUploadImage(o.hass,r.file);
  const v={a:rsPicSize(r.from,cs),b:rsPicSize(r.to,cs),w:r.w,h:r.h};
  return{url:url,res:r,note:r.same?'':o.t('pic_done',v)+(r.alpha&&r.to>RS_CC_BIG?' '+o.t('pic_alpha'):'')};
}
// the Upload button of a picture's address: o = {t, hass, I, max, msg (an element), bare (icon only), onUrl(url)}
function rsPicButton(o){
  const file=rsEl('input',{type:'file',accept:'image/*',style:'display:none'}),lbl=rsEl('span',{class:'lbl',text:o.t('wiz_upload')});
  const btn=rsEl('button',{class:'btn sm'+(o.bare?' icon':''),type:'button','data-act':o.act||'pic-upload',title:o.t('wiz_upload_hint'),'aria-label':o.t('wiz_upload'),onclick:function(){file.click();}},[rsIcon('mdi:upload'),o.bare?null:lbl]);
  file.addEventListener('change',function(){
    const f=file.files&&file.files[0];if(!f)return;
    file.value='';o.msg.textContent=o.t('wiz_uploading');btn.disabled=true;
    rsPicUpload(o,f,o.max).then(function(r){o.msg.textContent=r.note;o.onUrl(r.url,r);},function(e){o.msg.textContent=o.t('wiz_upload_err',{m:String(e&&e.message||e)});})
      .then(function(){btn.disabled=false;});
  });
  return[btn,file];
}
// ---- the content check: a heavy picture made smaller ----
// every place that shows it gets the new address (pure)
function rsPicSwap(cfg,from,to){
  return(function walk(o){
    if(typeof o==='string')return o===from?to:o;
    if(Array.isArray(o))return o.map(walk);
    if(o&&typeof o==='object'){const n={};Object.keys(o).forEach(function(k){n[k]=walk(o[k]);});return n;}
    return o;
  })(cfg);
}
function rsPicWebpUrl(u){return String(u).replace(/\?.*$/,'').replace(/\.[a-z0-9]+$/i,'')+'.webp';}
function rsPicShrink(st,f){
  const cs=/^cs/.test(String(st.hass&&st.hass.language||'')),t=function(k,v){return st.t(k,v);},name=decodeURIComponent(String(f.id).replace(/\?.*$/,'').split('/').pop());
  const box=rsEl('div',{class:'cc-box','data-pic':''}),msg=rsEl('p',{class:'cc-x','data-pic-msg':'',text:t('pic_working')});box.appendChild(msg);
  let close=function(){};
  const use=function(u){close();st._commit(rsPicSwap(st.work,f.id,u),'studio');};
  close=st._panel(t('pic_title',{n:name}),[box],[{label:t('close'),id:'close'}]);
  const btn=function(act,icon,text,fn,cls){const b=rsEl('button',{type:'button',class:'btn sm'+(cls||''),'data-act':act,onclick:function(){fn(b);}},[rsIcon(icon),rsEl('span',{text:text})]);return b;};
  return(async function(){
    const r=await fetch(f.id);if(!r.ok)throw new Error('HTTP '+r.status);
    const bl=await r.blob(),head=new Uint8Array(await bl.slice(0,65536).arrayBuffer());
    if(st.I.animated&&st.I.animated(head)){msg.textContent=t('pic_moving');return;}
    const p=await rsPicDraw(bl,RS_PIC_MAX),wp=await rsPicBlob(p.cv,'image/webp',0.86),ht=p.alpha?'image/png':'image/jpeg',hb=await rsPicBlob(p.cv,ht,0.86);
    msg.textContent=t('pic_was',{a:rsPicSize(bl.size,cs),w:p.w0,h:p.h0})+(p.w<p.w0?' '+t('pic_dim',{w:p.w,h:p.h}):'');
    const row=function(k,b,kids){box.appendChild(rsEl('div',{class:'pic-way','data-way':k},[rsEl('b',{text:t('pic_'+k)+': '+rsPicSize(b.size,cs)}),rsEl('p',{class:'cc-x',text:t('pic_'+k+'_h',{n:rsPicName(name,b.type)})}),rsEl('div',{class:'cc-p'},kids)]));};
    let any=false;
    if(wp&&wp.size<bl.size*0.9){
      any=true;const to=rsPicWebpUrl(f.id),note=rsEl('span',{class:'cc-m'}),kids=[btn('pic-dl','mdi:download',t('pic_dl'),function(){
        const a=rsEl('a',{href:URL.createObjectURL(wp),download:rsPicName(name,'image/webp')});st._app.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},30000);},' primary')];
      if(/^\/local\//.test(f.id)&&to!==String(f.id).replace(/\?.*$/,''))kids.push(btn('pic-there','mdi:check',t('pic_there'),function(){
        fetch(to,{method:'HEAD',cache:'no-store'}).then(function(x){if(x.ok)use(to);else note.textContent=t('pic_not',{u:to});},function(){note.textContent=t('pic_not',{u:to});});}));
      kids.push(note);row('webp',wp,kids);
    }
    if(hb&&hb.size<bl.size*0.9&&st.hass&&typeof st.hass.fetchWithAuth==='function'){
      any=true;const note=rsEl('span',{class:'cc-m'});
      row('ha',hb,[btn('pic-ha','mdi:upload',t('pic_ha_go'),function(b){b.disabled=true;note.textContent=t('wiz_uploading');
        rsUploadImage(st.hass,new File([hb],rsPicName(name,ht),{type:ht})).then(use,function(e){b.disabled=false;note.textContent=t('wiz_upload_err',{m:String(e&&e.message||e)});});}),note]);
    }
    if(!any)msg.textContent+=' '+t('pic_no');
  })().catch(function(e){msg.textContent=t('pic_err',{m:String(e&&e.message||e)});});
}
// ---- The studio -----------------------------------------------------------------------------
// Device frames for the canvas. The card chooses its layout profile from the frame's size (its
// _rocVp viewport override), so "Tablet portrait" shows the portrait profile on a landscape PC.
const RS_FRAMES={fit:null,landscape:{w:1280,h:800},portrait:{w:800,h:1280},phone:{w:390,h:844}};
// Room keys kept on the previewed room while the shared Global defaults are edited — the same
// list the editor's own preview uses (_previewCfg), so the canvas falls through to the defaults.
const RS_KEEP_VISUAL=['id','name','area_match','base_image','base_camera','camera_refresh','base_image_conditions'];

class RocStudio{
  static open(opts){
    if(RocStudio.current){RocStudio.current._dlg.focus();return Promise.resolve(RocStudio.current);}
    const s=new RocStudio(opts||{});
    RocStudio.current=s;
    try{s._init();}catch(e){RocStudio.current=null;try{s._teardown();}catch(_){}return Promise.reject(e);}
    return Promise.resolve(s);
  }

  constructor(opts){
    const C=customElements.get('room-overlay-card');
    this.C=C;this.I=C&&C._rocInternals;
    if(!this.I)throw new Error('Studio: room-overlay-card is not loaded');
    this.opts=opts;
    this.hass=opts.hass||(opts.editor&&opts.editor._hass)||(opts.card&&opts.card._hass)||null;
    // landscape screen → the tablet frame (the canvas column alone is often squarish and would
    // flip a desktop layout to portrait); portrait screen (phone) → the real screen size
    this.frame=(window.innerWidth||0)>=(window.innerHeight||0)?'landscape':'fit';this.mode='arrange';
    this.undoStack=[];this.redoStack=[];this.lastCommit=0;this.lastSrc='';
    this.roomIdx=0;this.global=false;
    this.sel=null;           // {type,id} — the selected element (canvas, outline and inspector agree)
    this.multi=[];           // further selected elements (Shift / Ctrl click) — v6.43.0
    this.hidden=new Set();   // element types hidden on the canvas (studio view only, never saved)
    this.locked=new Set();   // element types that cannot be selected or dragged on the canvas
    this.search='';          // outline filter
    this._placeType=null;    // element type being placed on the canvas (Add)
    this._layers=[];this._timers=[];
    this._propsOpen=new Set(['main','position','shows','photo']); // Properties sections kept open across selections
    this._olOpen=new Set(); // 7.7.0: element kinds unfolded in the outline
    this._propsSig='';this._propsKey='';this._propsSkip=false;
    this.cardSel=null;          // v6.45.0: Card settings / Navigation / a section, shown in Properties
    this._yamlKeys=new Set();   // sub-forms the user switched to YAML (by path)
  }
  t(k,v){return rocT((this.hass&&this.hass.language||'en').split('-')[0],k,v);}

  // ---------------------------------------------------------------- setup
  _init(){
    const o=this.opts,I=this.I;
    if(o.from==='editor'&&o.editor){
      const ed=o.editor;
      this.work=I.clone(ed._config);
      this.roomIdx=ed._editRoomIdx||0;this.global=!!ed._editGlobal;
      this.target={kind:'editor',editor:ed};
    }else if(o.card){
      this.work=I.clone(o.card._rocRaw||o.card._config);
      this.roomIdx=o.card._roomIdx||0;
      this.target=rsResolveDashboard(o.card,this.hass);
    }else if(o.config){
      this.work=I.clone(o.config);
      this.target={kind:'yaml',reason:o.reason||'r_notfound'};
    }else throw new Error('Studio: nothing to edit');
    if(!this.work||typeof this.work!=='object')throw new Error('Studio: the card has no config');
    // A v3 config (no `layout:`) is migrated once, in memory, exactly as the card and the editor
    // do on load; it is written back only together with a real edit (like the editor's banner).
    this.work=I.migrate(this.work);
    const n=this._rooms().length;
    if(n)this.roomIdx=Math.max(0,Math.min(this.roomIdx,n-1));else this.global=false;
    this.base=rsJ(this.work);        // what the target holds (last applied / saved)
    this.histKey='roc-studio-history:'+I.cfgKey(this.work);
    this._build();
  }

  _build(){
    const self=this;
    // Document-level styles for the dialog box itself (its contents live in a shadow root).
    if(!document.getElementById('roc-studio-doc-css')){
      const st=document.createElement('style');st.id='roc-studio-doc-css';
      st.textContent='dialog.roc-studio{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;}dialog.roc-studio::backdrop{background:rgba(0,0,0,.55);}';
      document.head.appendChild(st);
    }
    const dlg=document.createElement('dialog');
    dlg.className='roc-studio';dlg.setAttribute('aria-label',this.t('title'));
    const host=document.createElement('div');
    dlg.appendChild(host);
    const sr=host.attachShadow({mode:'open'});
    this._dlg=dlg;this._sr=sr;
    sr.innerHTML='<style>'+ROC_STUDIO_CSS+'</style>';
    const app=rsEl('div',{class:'app'});this._app=app;sr.appendChild(app);

    // toolbar
    const bar=rsEl('header',{class:'bar'});
    bar.appendChild(rsEl('span',{class:'brand'},[this.t('title'),rsEl('small',{text:'v'+ROC_STUDIO_VERSION})]));
    this._olToggle=rsEl('button',{class:'btn icon narrow-only ol-t',title:this.t('outline'),'aria-label':this.t('outline'),onclick:function(){app.classList.toggle('show-outline');}},[rsIcon('mdi:file-tree')]);
    bar.appendChild(this._olToggle);
    this._roomSel=rsEl('select',{class:'room','aria-label':this.t('room'),onchange:function(){const v=self._roomSel.value;self._setRoom(v==='global'?self.roomIdx:(parseInt(v,10)||0),v==='global','toolbar');}});
    bar.appendChild(this._roomSel);
    const fseg=rsEl('span',{class:'seg frames',role:'group','aria-label':this.t('frame_hint'),title:this.t('frame_hint')});
    this._frameBtns={};
    Object.keys(RS_FRAMES).forEach(function(k){
      const b=rsEl('button',{type:'button','aria-pressed':String(k===self.frame),onclick:function(){self._setFrame(k);}},[self.t('frame_'+k)]);
      self._frameBtns[k]=b;fseg.appendChild(b);
    });
    bar.appendChild(fseg);
    const mseg=rsEl('span',{class:'seg',role:'group'});
    this._modeBtns={};
    ['arrange','live'].forEach(function(k){
      const b=rsEl('button',{type:'button',title:self.t('mode_'+k+'_hint'),'aria-pressed':String(k===self.mode),onclick:function(){self._setMode(k);}},[self.t('mode_'+k)]);
      self._modeBtns[k]=b;mseg.appendChild(b);
    });
    bar.appendChild(mseg);
    this._addBtn=rsEl('button',{class:'btn',title:this.t('add_hint'),onclick:function(){self._showAdd();}},[rsIcon('mdi:plus'),rsEl('span',{class:'lbl',text:this.t('add')})]);
    bar.appendChild(this._addBtn);
    bar.appendChild(rsEl('button',{class:'btn','data-act':'wizard',title:this.t('wiz_hint'),onclick:function(){self.openWizard();}},[rsIcon('mdi:auto-fix'),rsEl('span',{class:'lbl',text:this.t('wiz_btn')})]));
    this._undoBtn=rsEl('button',{class:'btn icon',title:this.t('undo'),'aria-label':this.t('undo'),onclick:function(){self.undo();}},[rsIcon('mdi:undo')]);
    this._redoBtn=rsEl('button',{class:'btn icon',title:this.t('redo'),'aria-label':this.t('redo'),onclick:function(){self.redo();}},[rsIcon('mdi:redo')]);
    bar.appendChild(this._undoBtn);bar.appendChild(this._redoBtn);
    bar.appendChild(rsEl('span',{class:'sp'}));
    bar.appendChild(rsEl('button',{class:'btn',title:this.t('yaml'),onclick:function(){self._showYaml();}},[rsIcon('mdi:code-braces'),rsEl('span',{class:'lbl',text:this.t('yaml')})]));
    bar.appendChild(rsEl('button',{class:'btn',title:this.t('history'),onclick:function(){self._showHistory();}},[rsIcon('mdi:history'),rsEl('span',{class:'lbl',text:this.t('history')})]));
    this._inToggle=rsEl('button',{class:'btn icon narrow-only in-t',title:this.t('inspector'),'aria-label':this.t('inspector'),onclick:function(){app.classList.toggle('show-insp');}},[rsIcon('mdi:tune')]);
    bar.appendChild(this._inToggle);
    const tk=this.target.kind;
    this._saveBtn=rsEl('button',{class:'btn primary',title:tk==='editor'?this.t('apply_hint'):(tk==='dashboard'?this.t('save_hint'):''),onclick:function(){self.save();}},
      [rsIcon(tk==='yaml'?'mdi:content-copy':'mdi:content-save'),rsEl('span',{text:tk==='editor'?this.t('apply'):(tk==='dashboard'?this.t('save'):this.t('copy_yaml'))})]);
    bar.appendChild(this._saveBtn);
    bar.appendChild(rsEl('button',{class:'btn icon',title:this.t('close'),'aria-label':this.t('close'),onclick:function(){self.requestClose();}},[rsIcon('mdi:close')]));
    app.appendChild(bar);

    // outline
    this._outline=rsEl('nav',{class:'outline','aria-label':this.t('outline')});
    // 7.7.0: four places, top to bottom as on the screen — the pages, what is on the room's image,
    // what is around it, the whole card; the colour of a row says what the thing does
    this._olRooms=rsEl('div',{class:'ol-zone'});
    this._olImgH=rsEl('div',{class:'ol-zone'});
    this._olSearch=rsEl('input',{class:'ol-search',type:'search',placeholder:this.t('search_ph'),'aria-label':this.t('search_ph'),oninput:function(){self.search=self._olSearch.value;self._renderOutlineList();}});
    this._olList=rsEl('div');
    this._olAround=rsEl('div',{class:'ol-zone'});
    this._olCard=rsEl('div',{class:'ol-zone ol-cardbox'});
    this._outline.appendChild(this._olRooms);
    this._outline.appendChild(this._olImgH);
    this._outline.appendChild(this._olSearch);
    this._outline.appendChild(this._olList);
    this._outline.appendChild(this._olAround);
    this._outline.appendChild(this._olCard);
    app.appendChild(this._outline);

    // canvas
    const cv=rsEl('main',{class:'canvas'});
    this._cvInfo=rsEl('div',{class:'cv-bar'});
    this._cvSize=rsEl('span');
    this._selBar=rsEl('span',{class:'selbar'});
    this._wiBuild(); // 8.2.0: What if…
    this._cvInfo.appendChild(this._cvSize);this._cvInfo.appendChild(this._wiBtn);this._cvInfo.appendChild(this._selBar);
    this._stage=rsEl('div',{class:'stage'});
    this._fbox=rsEl('div',{class:'fbox'});
    this._frameEl=rsEl('div',{class:'frame'});
    this._fbox.appendChild(this._frameEl);this._stage.appendChild(this._fbox);
    cv.appendChild(this._cvInfo);cv.appendChild(this._wiBox);cv.appendChild(this._stage);
    app.appendChild(cv);

    // inspector: the Properties form (v6.44.0, §5.7) — since 7.6.0 the only one
    this._insp=rsEl('aside',{class:'insp','aria-label':this.t('inspector')});
    this._propsPane=rsEl('div',{class:'ipane props-pane'});
    // a field with typed, not yet committed text keeps the browser's own undo (see _onKey)
    this._propsPane.addEventListener('input',function(e){const t=e.composedPath?e.composedPath()[0]:e.target;if(t)t._rsDirty=true;},true);
    this._propsPane.addEventListener('change',function(e){const t=e.composedPath?e.composedPath()[0]:e.target;if(t)t._rsDirty=false;},true);
    this._insp.appendChild(this._propsPane);
    app.appendChild(this._insp);

    // status bar
    const stb=rsEl('footer',{class:'status'});
    this._vBtn=rsEl('button',{class:'vbtn',onclick:function(){self._showCheck();}});
    this._dirtyEl=rsEl('span');
    this._tgtEl=rsEl('span',{class:'tgt'});
    this._verEl=rsEl('span',{class:'warn'});
    stb.appendChild(this._vBtn);stb.appendChild(this._dirtyEl);stb.appendChild(this._verEl);stb.appendChild(this._tgtEl);
    app.appendChild(stb);
    if(this.I.version!==ROC_STUDIO_VERSION)this._verEl.textContent=this.t('ver_mismatch',{s:ROC_STUDIO_VERSION,c:this.I.version});

    this._mountCanvas();

    // keyboard: Escape is guarded on keydown in the CAPTURE phase (spike S1 — preventing the
    // dialog's `cancel` is ignored without fresh user activation); Ctrl+Z/Y/S are the studio's.
    dlg.addEventListener('keydown',function(e){self._onKey(e);},true);
    dlg.addEventListener('cancel',function(e){e.preventDefault();self.requestClose();});
    this._bu=function(e){if(self._dirty()){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',this._bu);

    rsCtxBridge(dlg); // 8.0.0: HA's Lit context for the cards on the canvas (47-native-card.js)
    document.body.appendChild(dlg);
    if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
    this.C._rocStudioOpen=true;

    if(window.ResizeObserver){this._ro=new ResizeObserver(function(){self._layoutFrame();});this._ro.observe(this._stage);}
    this._timers.push(setInterval(function(){self._pollHass();},250));
    this._renderChrome();
    this._layoutFrame();
    // v6.46.0: a fresh card (the picker's placeholder) starts in the wizard; so does "Start with the
    // wizard" in the editor (on a card that has content it adds rooms)
    if(this.opts.wizard||(this.I.isStubCfg&&this.I.isStubCfg(this.work)))try{this.openWizard();}catch(e){console.warn('[room-overlay-card] wizard:',e);}
  }

  _mountCanvas(){
    const self=this;
    const card=document.createElement('room-overlay-card');
    card._rocSink=function(nc){self._onCanvas(nc);};
    card._rocRoomSink=function(idx){self._onCanvasRoom(idx);};
    card._rocSelSink=function(type,id,o){self._onCanvasSel(type,id,o);};
    card._rocFpSink=function(v){self._fpOnView(v);}; // v6.47.0: the floor plan page's renderer
    card._rocVp={w:1280,h:800};
    if(this._rooms().length)card._roomIdx=this.roomIdx;
    // 7.7.0: in Arrange a click on what is around the image opens its settings (the room strip's
    // own thumbnails still switch the room)
    card.addEventListener('click',function(e){self._onRegionClick(e);},true);
    this._card=card;
    this._frameEl.appendChild(card);
    this._cvErr=null;
    this._pushCanvas(true);
    if(this.hass)card.hass=this._canvasHass();
    this._canvasRoom();
  }

  // ---------------------------------------------------------------- canvas
  _vp(){return this._card&&this._card._rocVp||{w:1280,h:800};}
  // The config the canvas card renders: the working config plus render-only overrides, never
  // written back (_restore undoes every one of them).
  _canvasCfg(){
    const I=this.I;
    const c=I.migrate(I.clone(this.work));
    c._roc_studio=true;
    delete c.url_sync;                       // the canvas must not drive the dashboard URL
    const rooms=Array.isArray(c.rooms)&&c.rooms.length>0;
    if(rooms&&c.follow_mode!=='overview')c.follow_mode='manual'; // no presence jumps while editing (overview: never jumps; the first room stands for yours)
    if(this.mode==='arrange')c.test_mode=true;
    const vp=this._vp();
    const prof=I.profile(c,vp.w,vp.h);
    c.layout=Object.assign({},c.layout);
    const h=c.layout.height||'viewport';
    // viewport/fill pin to the screen; in the studio the frame is the screen
    if(h==='fill'||(h==='viewport'&&prof==='landscape'))c.layout.height='container';
    if(rooms&&this.global){
      const r=c.rooms[this.roomIdx];
      if(r)Object.keys(r).forEach(function(k){if(RS_KEEP_VISUAL.indexOf(k)<0)delete r[k];});
    }
    return c;
  }
  _restore(nc){
    const I=this.I;
    const base=I.migrate(I.clone(this.work));
    const out=I.clone(nc);
    delete out._roc_studio;
    ['test_mode','url_sync','follow_mode'].forEach(function(k){if(base[k]!==undefined)out[k]=I.clone(base[k]);else delete out[k];});
    if(out.layout&&typeof out.layout==='object'){
      if(base.layout&&base.layout.height!==undefined)out.layout.height=I.clone(base.layout.height);else delete out.layout.height;
    }
    if(this.global&&Array.isArray(base.rooms)&&Array.isArray(out.rooms)&&base.rooms[this.roomIdx])out.rooms[this.roomIdx]=I.clone(base.rooms[this.roomIdx]);
    return out;
  }
  _pushCanvas(now){
    const self=this;
    clearTimeout(this._pcT);
    const go=function(){
      const card=self._card;if(!card)return;
      card._editGlobal=self.global;
      try{
        card.setConfig(self._canvasCfg());
        if(self._cvErr){self._cvErr.remove();self._cvErr=null;}
        card.style.display='';
        self._reselectCanvas();
      }catch(e){
        card.style.display='none';
        if(!self._cvErr){self._cvErr=rsEl('div',{class:'cv-err'});self._stage.appendChild(self._cvErr);}
        self._cvErr.textContent=self.t('canvas_err',{m:String(e&&e.message||e).replace(/^\[room-overlay-card\]\s*/,'')});
      }
    };
    if(now)go();else this._pcT=setTimeout(go,40);
  }
  _canvasRoom(){
    const card=this._card;
    if(!card||!this._rooms().length)return;
    if(card._roomIdx!==this.roomIdx){
      card._roomIdx=this.roomIdx;
      if(card._hass&&card._config){card._rendered=false;try{card._render();}catch(_){}}
      this._reselectCanvas();
    }
  }
  _setFrame(k){
    if(!(k in RS_FRAMES))return;
    this.frame=k;
    for(const f in this._frameBtns)this._frameBtns[f].setAttribute('aria-pressed',String(f===k));
    this._layoutFrame();
  }
  _setMode(k){
    this.mode=k;
    if(this.fp)this.fp.draft=null;
    for(const f in this._modeBtns)this._modeBtns[f].setAttribute('aria-pressed',String(f===k));
    this._pushCanvas(true);
  }
  _layoutFrame(){
    const st=this._stage,card=this._card;
    if(!st||!card)return;
    const aw=Math.max(0,st.clientWidth-32),ah=Math.max(0,st.clientHeight-32);
    let w,h,s;
    const F=RS_FRAMES[this.frame];
    if(!F){w=Math.max(320,Math.round(aw)||1280);h=Math.max(240,Math.round(ah)||800);s=1;}
    else{w=F.w;h=F.h;s=(aw>0&&ah>0)?Math.min(1,aw/w,ah/h):1;}
    this._fbox.style.width=Math.round(w*s)+'px';this._fbox.style.height=Math.round(h*s)+'px';
    const fe=this._frameEl;
    fe.style.width=w+'px';fe.style.height=h+'px';fe.style.transform=s<1?'scale('+s+')':'';
    const vp=card._rocVp;
    const changed=!vp||vp.w!==w||vp.h!==h;
    card._rocVp={w:w,h:h};
    this._scale=s;
    if(changed){
      this._pushCanvas(true); // the profile (and so the canvas height override) may change
      if(card._rendered)try{card._onWinResize();}catch(_){}
    }
    const prof=this.I.profile(this.work,w,h);
    this._cvSize.textContent=w+' × '+h+' · '+prof+(s<1?' · '+Math.round(s*100)+' %':'');
    if(this._placeLayer)this._placeLayer.style.display='';
    if(this._zoom)this._zoomFit(); // 8.22.0
  }
  _onCanvas(nc){
    // a drag / draw on the canvas (Arrange mode) — the card already shows it
    const out=this._restore(nc);
    // a selected element dragged while others are selected too: they all move by the same amount
    const mv=this._movedItem(this.work,out);
    if(mv&&this.multi.length&&this._isSel(mv.type,mv.id)){
      let n=0;
      const self=this;
      this._selSet().forEach(function(x){
        if(x.type===mv.type&&x.id===mv.id)return;
        const f=self._findItem(x.type,x.id,out);if(!f)return;
        if(rsShiftPct(f.item,'top',mv.dt))n++;
        if(rsShiftPct(f.item,'left',mv.dl))n++;
      });
      if(n){this._commit(out,'studio');return;}
    }
    this._commit(out,'canvas');
    // v6.44.0: dragging an element that was not selected selects it (its form follows the drag)
    if(mv&&!this._isSel(mv.type,mv.id))this._select(mv.type,mv.id,'drag');
  }
  // the one positioned element whose top/left differs between two configs (a canvas drag)
  _movedItem(a,b){
    const self=this;let hit=null,count=0;
    RS_TYPE_ORDER.forEach(function(type){
      const T=RS_TYPES[type];if(!T.canvas)return;
      const la=rsOwner(a,self.roomIdx,self.global,T.key).list||[],lb=rsOwner(b,self.roomIdx,self.global,T.key).list||[];
      lb.forEach(function(ib){
        if(!ib)return;
        const ia=la.find(function(x){return x&&String(x.id)===String(ib.id);});
        if(!ia||(ia.top===ib.top&&ia.left===ib.left))return;
        const dt=rsPctNum(ib.top)-rsPctNum(ia.top),dl=rsPctNum(ib.left)-rsPctNum(ia.left);
        count++;
        if(isFinite(dt)&&isFinite(dl))hit={type:type,id:String(ib.id),dt:dt,dl:dl};
      });
    });
    return count===1?hit:null;
  }
  _onCanvasRoom(idx){
    if(idx===this.roomIdx&&!this.global)return;
    this.sel=null;
    this._setRoom(idx,false,'canvas');
  }
  _onCanvasSel(type,id,o){
    if(!type){if(this.sel&&RS_TYPES[this.sel.type]&&RS_TYPES[this.sel.type].canvas){this.sel=null;this.multi=[];this._renderOutlineList();this._renderSelBar();}return;}
    if(o&&o.add)this._toggleSel(type,String(id),'canvas');
    else this._select(type,String(id),'canvas');
  }
  _reselectCanvas(){
    const card=this._card;
    this._applyLayerCss();
    if(!card||this.mode!=='arrange'||typeof card._rocSelect!=='function')return;
    const s=this.sel;
    try{card._rocSelect(s&&RS_TYPES[s.type]&&RS_TYPES[s.type].canvas?s.type:null,s?s.id:null);}catch(_){}
    if(typeof card._rocMark==='function')try{card._rocMark(this.multi.filter(function(x){return RS_TYPES[x.type]&&RS_TYPES[x.type].canvas;}));}catch(_){}
  }
  // hidden / locked layers: a stylesheet inside the canvas card (studio view only)
  // which outline row a click on the canvas around the image means (Arrange only)
  _onRegionClick(e){
    if(this.mode!=='arrange'||this._placeType)return;
    const path=e.composedPath?e.composedPath():[];
    // 8.0.2: an embedded card around the image or on the overview page opens in its own editor
    const cc=this._cardAt(path);
    if(cc){e.preventDefault();e.stopPropagation();this._openCanvasCard(cc);return;}
    const reg=path.find(function(n){return n&&n.classList&&n.classList.contains('roc-reg');});
    const r=reg&&reg.dataset?reg.dataset.reg:null;
    if(!r||r==='image')return;
    let kind=null,id=null;
    if(r==='nav'){if(path.some(function(n){return n&&n.classList&&(n.classList.contains('roc-thumb')||n.classList.contains('roc-navchip'));}))return;if(this._rooms().length)kind='nav';}
    else if(r==='lights')kind='lights';
    else if(r==='cards_above'||r==='cards_below')kind='cards';
    else if(r==='cover'){const cc=path.find(function(n){return n&&n.getAttribute&&n.getAttribute('data-cc')!=null;});if(cc){e.preventDefault();e.stopPropagation();this._select('blind',String(cc.getAttribute('data-cc')),'canvas');this._propsOpen.add('control');this._syncProps(true);return;}}
    if(!kind)return;
    e.preventDefault();e.stopPropagation();
    this.selectCard(kind,id);
  }
  // 8.0.2: which embedded card a click on the canvas hit — the room strip's cards, the cards
  // above / below the image, the overview page's header and side cards (also the strip's cards
  // its header shows): where its list is in the config, its schema and index, and its form
  _cardAt(path){
    const self=this,rooms=this._rooms(),ri=this.roomIdx;
    const r=!this.global&&rooms[ri]&&typeof rooms[ri]==='object'?rooms[ri]:null;
    const attr=function(a){const n=path.find(function(x){return x&&x.getAttribute&&x.getAttribute(a)!=null;});return n?n.getAttribute(a):null;};
    const navForm=function(){self.selectCard('nav');self._propsOpen.add('nav_cards');self._syncProps(true);};
    let v=attr('data-nav-card');
    if(v!=null)return{t:'list:companion',where:['nav','cards'],i:parseInt(v,10),form:navForm};
    for(const k of['above','below']){
      v=attr('data-'+k+'-card');
      if(v!=null){const key='cards_'+k;return{t:'list:companion',where:r&&r[key]!==undefined?['rooms',ri,key]:[key],i:parseInt(v,10),form:function(){self.selectCard('cards');}};}
    }
    v=attr('data-ovc-card');
    if(v!=null&&r&&r.overview&&typeof r.overview==='object'){
      let m=/^hd\d+_(\d+)$/.exec(v);
      if(m)return{t:'list:companion',where:['nav','cards'],i:parseInt(m[1],10),form:navForm};
      m=/^hd(\d+)$/.exec(v);
      if(m)return{t:'list:ovHeaderItem',where:['rooms',ri,'overview','header','items'],i:parseInt(m[1],10),form:function(){self.selectCard('ovpage','ov_header');}};
      m=/^(left|right)(\d+)$/.exec(v);
      if(m)return{t:'list:ovSideCard',where:['rooms',ri,'overview',m[1],'cards'],i:parseInt(m[2],10),form:function(){self.selectCard('ovpage','ov_sides');}};
    }
    return null;
  }
  // its form, and the card's own editor over it; Apply writes only that card (one undo step)
  _openCanvasCard(cc){
    const self=this;
    const s=rsNcSlots(cc.t,rsAt(this.work,cc.where)).filter(function(x){return x.depth===0&&x.path[0]===cc.i;})[0];
    cc.form();
    if(!s)return;
    rsNcOpen({t:function(k,v){return self.t(k,v);},I:this.I,get hass(){return self.hass;}},s.cfg,function(n){
      const c=JSON.parse(rsJ(self.work));
      let o=c;for(let k=0;k<cc.where.length-1;k++){o=o&&o[cc.where[k]];}
      if(!o||typeof o!=='object')return;
      const last=cc.where[cc.where.length-1];
      o[last]=rsNcPut(o[last],s,n);
      self._commit(c,'props','card:'+cc.where.join('.')+'['+cc.i+']');
      self._syncProps(true);
    });
  }
  _applyLayerCss(){
    const card=this._card;if(!card)return;
    let css='';
    // 7.7.0: what is around the image shows it can be clicked (Arrange)
    if(this.mode==='arrange'){
      const lab=function(k){return'"'+String(k).replace(/["\\]/g,'')+'"';};
      const R=[['nav','cv_strip','#4c9df0'],['lights','cv_lights','#f0a43a'],['cards_above','cv_cards','#2fb58f'],['cards_below','cv_cards','#2fb58f'],['cover','cv_blind','#f0a43a']];
      // 8.0.2: an embedded card says it opens in its own editor
      // …and a shield over it: a click must not reach the card itself (a ticker's tap navigates away)
      css+='[data-nav-card],[data-above-card],[data-below-card],[data-ovc-card]{position:relative;}'
        +'[data-nav-card]::before,[data-above-card]::before,[data-below-card]::before,[data-ovc-card]::before{content:"";position:absolute;inset:0;z-index:450;cursor:pointer;}'
        +'[data-nav-card]:hover,[data-above-card]:hover,[data-below-card]:hover,[data-ovc-card]:hover{outline:2px dashed #2fb58f!important;outline-offset:-2px;cursor:pointer;}'
        +'[data-nav-card]:hover::after,[data-above-card]:hover::after,[data-below-card]:hover::after,[data-ovc-card]:hover::after{content:'+lab(this.t('cv_card'))+';position:absolute;right:4px;top:2px;z-index:451;font:600 11px/1.6 sans-serif;padding:0 7px;border-radius:5px;background:#2fb58f;color:#111;pointer-events:none;}';
      css+=R.map(function(x){return'.roc-reg[data-reg="'+x[0]+'"]:hover{outline:2px dashed '+x[2]+'!important;outline-offset:-2px;cursor:pointer;}.roc-reg[data-reg="'+x[0]+'"]:hover::after{content:'+lab(this.t(x[1]))+';position:absolute;right:4px;top:2px;z-index:450;font:600 11px/1.6 sans-serif;padding:0 7px;border-radius:5px;background:'+x[2]+';color:#111;pointer-events:none;}';},this).join('');
    }
    this.hidden.forEach(function(t){const q=RS_LAYER_SEL[t];if(q)css+=q.map(function(x){return'.content '+x;}).join(',')+'{display:none!important;}';});
    this.locked.forEach(function(t){const q=RS_LAYER_SEL[t];if(q)css+=q.map(function(x){return'.content '+x+',.content '+x+' *';}).join(',')+'{pointer-events:none!important;}';});
    css+=this._markCss();
    if(this._zoom&&this._zoom.z>1)css+=this._zoomCss(); // 8.22.0
    if(this._cutS)css+='.content .roc-rh{display:none!important;}.content *{outline-color:transparent!important;}.content .zone,.tm-info,.tm-flip,.roc-regtag{visibility:hidden!important;}'; // 8.21.0: corners are being set: nothing else in the way
    card._rocExtraCss=css;
    const sr=card.shadowRoot;if(!sr)return;
    let st=sr.querySelector('style.roc-xcss');
    if(!css){if(st)st.remove();return;}
    if(!st){st=document.createElement('style');st.className='roc-xcss';const first=sr.querySelector('style');if(first&&first.nextSibling)sr.insertBefore(st,first.nextSibling);else sr.appendChild(st);}
    st.textContent=css;
  }
  toggleLayer(type,what){
    const set=what==='lock'?this.locked:this.hidden;
    if(set.has(type))set.delete(type);else set.add(type);
    // a hidden or locked element cannot stay selected on the canvas
    if(this.hidden.has(type)||this.locked.has(type)){
      if(this.sel&&this.sel.type===type)this.sel=this.multi.shift()||null;
      this.multi=this.multi.filter(function(x){return x.type!==type;});
    }
    this._reselectCanvas();this._renderOutlineList();this._renderSelBar();
  }

  // ---------------------------------------------------------------- selection (Phase 3)
  _findItem(type,id,cfg){
    const T=RS_TYPES[type];if(!T)return null;
    const o=rsOwner(cfg||this.work,this.roomIdx,this.global,T.key);
    if(!o.list)return null;
    const i=o.list.findIndex(function(x){return x&&String(x.id)===String(id);});
    return i<0?null:{list:o.list,idx:i,item:o.list[i],inherited:o.inherited};
  }
  _selSet(){return(this.sel?[this.sel]:[]).concat(this.multi);}
  _isSel(type,id){return this._selSet().some(function(x){return x.type===type&&x.id===String(id);});}
  // Shift / Ctrl / ⌘ click: add to the selection, or take an already selected element out of it
  _toggleSel(type,id,from){
    if(!RS_TYPES[type])return;
    id=String(id);
    if(!this.sel){this._select(type,id,from);return;}
    this.cardSel=null;
    if(this._isSel(type,id)){
      if(this.sel.type===type&&this.sel.id===id)this.sel=this.multi.shift()||null;
      else this.multi=this.multi.filter(function(x){return!(x.type===type&&x.id===id);});
    }else{
      this.multi.push(this.sel);
      this.sel={type:type,id:id};
    }
    this._reselectCanvas();
    if(this.sel&&from!=='inspector')this._revealItem(this.sel.type,this.sel.id);
    this._renderOutlineList();this._renderSelBar();
  }
  _select(type,id,from){
    if(!RS_TYPES[type])return;
    const f=this._findItem(type,id);
    this.multi=[];this.cardSel=null;
    this.sel={type:type,id:String(id)};
    // an element the room inherits lives in the shared (Global) list — edit it there
    if(f&&f.inherited&&!this.global&&from!=='inspector'&&from!=='drag')this._setRoom(this.roomIdx,true,'select');
    if(from!=='canvas')this._reselectCanvas();
    if(from!=='inspector')this._revealItem(type,id);
    this._renderOutlineList();this._renderSelBar();
  }
  deselect(){
    if(this.fp&&(this.fp.sel!=null||this.fp.door!=null)){this._fpSelect(null,null);return;}
    if(!this.sel&&!this.cardSel)return;
    this.sel=null;this.multi=[];this.cardSel=null;
    if(this._card&&typeof this._card._rocMark==='function')try{this._card._rocMark([]);}catch(_){}
    if(this._card&&typeof this._card._rocSelect==='function'&&this.mode==='arrange')try{this._card._rocSelect(null);}catch(_){}
    this._renderOutlineList();this._renderSelBar();
  }
  // show the selection in the inspector: the Properties form follows the selection by itself (_syncProps)
  _revealItem(type,id){
    if(this._narrow(700))this._app.classList.add('show-insp');this._app.classList.remove('show-outline');
  }
  // the same breakpoints as the studio CSS: ≤1100 px the outline slides over, ≤700 px the inspector
  _narrow(px){try{return!!(window.matchMedia&&window.matchMedia('(max-width:'+px+'px)').matches);}catch(_){return false;}}

  deleteSel(){
    const set=this._selSet();if(!set.length)return;
    const c=JSON.parse(rsJ(this.work));
    const self=this;let n=0;
    set.forEach(function(x){const f=self._findItem(x.type,x.id,c);if(f){f.list.splice(f.idx,1);n++;}});
    if(!n)return;
    this.sel=null;this.multi=[];
    this._commit(c,'studio');
  }
  duplicateSel(){
    const set=this._selSet();if(!set.length)return;
    const c=JSON.parse(rsJ(this.work));
    const self=this,made=[];
    set.forEach(function(x){
      const f=self._findItem(x.type,x.id,c);if(!f)return;
      const it=JSON.parse(rsJ(f.item));
      it.id=rsUniqueId(f.list,RS_TYPES[x.type].idp,it.id);
      if(it.top!=null)it.top=rsNudgePct(it.top,2);
      if(it.left!=null)it.left=rsNudgePct(it.left,2);
      f.list.splice(f.idx+1,0,it);
      made.push({type:x.type,id:String(it.id)});
    });
    if(!made.length)return;
    this._commit(c,'studio');
    this._selectMany(made);
  }
  // select a list of elements at once (the first one is the primary)
  _selectMany(list){
    if(!list.length)return;
    this._select(list[0].type,list[0].id,'studio');
    this.multi=list.slice(1);
    this._reselectCanvas();this._renderOutlineList();this._renderSelBar();
  }
  copySel(){
    const set=this._selSet();if(!set.length)return false;
    const self=this,items=[];
    set.forEach(function(x){const f=self._findItem(x.type,x.id);if(f)items.push({type:x.type,item:JSON.parse(rsJ(f.item))});});
    if(!items.length)return false;
    this._clip={items:items};
    try{localStorage.setItem('roc-studio-clip',rsJ(this._clip));}catch(_){}
    this._renderSelBar();
    return true;
  }
  // the clipboard: {items:[{type,item}]} (v6.43.0), or {room} — a v6.42.0 {type,item} still reads
  _clipboard(){
    let v=this._clip;
    if(!v)try{v=JSON.parse(localStorage.getItem('roc-studio-clip')||'null');}catch(_){v=null;}
    if(!v)return null;
    if(v.type&&v.item)v={items:[{type:v.type,item:v.item}]};
    if(v.room&&typeof v.room==='object')return v;
    if(Array.isArray(v.items)&&v.items.length&&v.items.every(function(x){return x&&RS_TYPES[x.type]&&x.item;}))return v;
    return null;
  }
  paste(){
    const clip=this._clipboard();if(!clip)return;
    if(clip.room){this.pasteRoom();return;}
    const c=JSON.parse(rsJ(this.work));
    const self=this,made=[];
    clip.items.forEach(function(x){
      const T=RS_TYPES[x.type];
      const list=rsListForNew(c,self.roomIdx,self.global,T.key);
      const it=JSON.parse(rsJ(x.item));
      it.id=rsUniqueId(list,T.idp,it.id);
      if(list.some(function(y){return y&&y.top===it.top&&y.left===it.left;})){it.top=rsNudgePct(it.top,2);it.left=rsNudgePct(it.left,2);}
      list.push(it);
      made.push({type:x.type,id:String(it.id)});
    });
    this._commit(c,'studio');
    this._selectMany(made);
  }

  selectAll(){
    const self=this,all=[];
    RS_TYPE_ORDER.forEach(function(type){
      const T=RS_TYPES[type];if(!T.canvas||self.hidden.has(type)||self.locked.has(type))return;
      (rsOwner(self.work,self.roomIdx,self.global,T.key).list||[]).forEach(function(it){if(it&&it.id!=null)all.push({type:type,id:String(it.id)});});
    });
    if(!all.length)return;
    this.cardSel=null;
    this.sel=all[0];this.multi=all.slice(1);
    this._reselectCanvas();this._renderOutlineList();this._renderSelBar();
  }
  // ---------------------------------------------------------------- align / distribute (3b)
  // Measured on the canvas (what you see), applied to top / left. Values that are not "%"
  // strings are left alone — the button reports how many were skipped.
  _boxes(){
    const card=this._card;
    if(!card||typeof card._rocBox!=='function')return[];
    return this._selSet().filter(function(x){return RS_TYPES[x.type]&&RS_TYPES[x.type].canvas;}).map(function(x){
      let b=null;try{b=card._rocBox(x.type,x.id);}catch(_){}
      return b?{x:x,b:b}:null;
    }).filter(Boolean);
  }
  align(edge){
    const bs=this._boxes();if(bs.length<2)return 0;
    const L=Math.min.apply(null,bs.map(function(o){return o.b.l;})),R=Math.max.apply(null,bs.map(function(o){return o.b.l+o.b.w;}));
    const T=Math.min.apply(null,bs.map(function(o){return o.b.t;})),B=Math.max.apply(null,bs.map(function(o){return o.b.t+o.b.h;}));
    const d=function(o){
      switch(edge){
        case'left':return{dl:L-o.b.l};case'right':return{dl:R-(o.b.l+o.b.w)};case'center':return{dl:(L+R)/2-(o.b.l+o.b.w/2)};
        case'top':return{dt:T-o.b.t};case'bottom':return{dt:B-(o.b.t+o.b.h)};case'middle':return{dt:(T+B)/2-(o.b.t+o.b.h/2)};
      }
      return{};
    };
    return this._shiftBoxes(bs.map(function(o){return Object.assign({x:o.x},d(o));}));
  }
  distribute(axis){
    const bs=this._boxes();if(bs.length<3)return 0;
    const h=axis!=='vertical';
    const pos=function(o){return h?o.b.l:o.b.t;},size=function(o){return h?o.b.w:o.b.h;};
    bs.sort(function(a,b){return pos(a)-pos(b);});
    const first=bs[0],last=bs[bs.length-1];
    const span=pos(last)+size(last)-pos(first);
    const sum=bs.reduce(function(a,o){return a+size(o);},0);
    const gap=(span-sum)/(bs.length-1);
    let cur=pos(first)+size(first)+gap;
    const moves=[];
    for(let i=1;i<bs.length-1;i++){const o=bs[i];const dd=cur-pos(o);moves.push(h?{x:o.x,dl:dd}:{x:o.x,dt:dd});cur+=size(o)+gap;}
    return this._shiftBoxes(moves);
  }
  _shiftBoxes(moves){
    const c=JSON.parse(rsJ(this.work));
    const self=this;let skipped=0,moved=0;
    moves.forEach(function(m){
      const f=self._findItem(m.x.type,m.x.id,c);if(!f)return;
      let ok=true;
      if(m.dt&&Math.abs(m.dt)>0.01)ok=rsShiftPct(f.item,'top',m.dt)&&ok;
      if(m.dl&&Math.abs(m.dl)>0.01)ok=rsShiftPct(f.item,'left',m.dl)&&ok;
      if(ok)moved++;else skipped++;
    });
    this._lastSkipped=skipped;
    this._commit(c,'studio');
    this._reselectCanvas();this._renderSelBar();
    return moved;
  }

  // ---------------------------------------------------------------- rooms (3b)
  duplicateRoom(idx){
    const c=JSON.parse(rsJ(this.work));
    if(!Array.isArray(c.rooms)||!c.rooms[idx])return;
    const r=rsRoomCopy(c.rooms,c.rooms[idx],this.t('copy_suffix'));
    c.rooms.splice(idx+1,0,r);
    this._commit(c,'studio');
    this._setRoom(idx+1,false,'outline');
  }
  copyRoom(idx){
    const r=this._rooms()[idx];if(!r)return;
    this._clip={room:JSON.parse(rsJ(r))};
    try{localStorage.setItem('roc-studio-clip',rsJ(this._clip));}catch(_){}
    this._renderChrome();
  }
  pasteRoom(){
    const clip=this._clipboard();if(!clip||!clip.room)return;
    const c=JSON.parse(rsJ(this.work));
    if(!Array.isArray(c.rooms)||!c.rooms.length)return; // a single-room card has no room list to add to
    const r=rsRoomCopy(c.rooms,clip.room,this.t('copy_suffix'));
    c.rooms.push(r);
    this._commit(c,'studio');
    this._setRoom(c.rooms.length-1,false,'outline');
  }
  // 7.6.0 (from the classic editor): an empty room — a single-room card first becomes a card with
  // rooms, its settings moving into the first one; an overview page; rooms in another order
  addRoom(){
    const c=JSON.parse(rsJ(this.work)),RK=this.I.ROOM_KEYS||[];
    if(!Array.isArray(c.rooms)||!c.rooms.length){
      const first={id:'room_1',name:this.t('room_n',{n:1})};
      RK.forEach(function(k){if(c[k]!==undefined){first[k]=c[k];delete c[k];}});
      c.rooms=[first];
    }
    let n=c.rooms.length+1,id='room_'+n;
    while(c.rooms.some(function(r){return r&&r.id===id;})){n++;id='room_'+n;}
    c.rooms.push({id:id,name:this.t('room_n',{n:n})});
    this.sel=null;this.multi=[];this.cardSel=null;
    this._commit(c,'studio');
    this._setRoom(c.rooms.length-1,false,'outline');
  }
  addOverview(){
    const c=JSON.parse(rsJ(this.work));
    if(!Array.isArray(c.rooms)||!c.rooms.length||c.rooms.some(function(r){return r&&r.overview;}))return;
    let id='overview',n=1;while(c.rooms.some(function(r){return r&&r.id===id;})){n++;id='overview_'+n;}
    c.rooms.unshift({id:id,name:this.t('ov_name'),icon:'mdi:view-dashboard',overview:Array.isArray(c.sections)&&c.sections.length?{dock:{}}:true});
    this.sel=null;this.multi=[];this.cardSel=null;
    this._commit(c,'studio');
    this._setRoom(0,false,'outline');
  }
  moveRoom(idx,d){
    const c=JSON.parse(rsJ(this.work));
    if(!Array.isArray(c.rooms)||!c.rooms[idx]||!c.rooms[idx+d])return;
    const r=c.rooms.splice(idx,1)[0];c.rooms.splice(idx+d,0,r);
    this._commit(c,'studio');
    this._setRoom(idx+d,false,'outline');
  }
  deleteRoom(idx){
    const rooms=this._rooms();if(rooms.length<2||!rooms[idx])return;
    const c=JSON.parse(rsJ(this.work));
    c.rooms.splice(idx,1);
    this.sel=null;this.multi=[];
    if(this.roomIdx>=idx&&this.roomIdx>0)this.roomIdx--;
    this._commit(c,'studio');
    this._setRoom(this.roomIdx,false,'outline');
  }

  // ---------------------------------------------------------------- add (draw-to-create, E3)
  _showAdd(){
    const self=this;
    const grid=rsEl('div',{class:'addgrid'});
    let close=null;
    const btn=function(type,T){grid.appendChild(rsEl('button',{class:'btn addbtn',type:'button','data-type':type,onclick:function(){if(close)close();self.add(type);}},
      [rsIcon(T.icon),rsEl('span',{text:self.t('t_'+type)})]));};
    RS_TYPE_ORDER.forEach(function(type){
      btn(type,RS_TYPES[type]);
      Object.keys(RS_PRESETS).forEach(function(p){if(RS_PRESETS[p].after===type)btn(p,RS_PRESETS[p]);});
    });
    close=this._panel(this.t('add_title'),[this.t(this._rooms().length&&!this.global?'add_body_room':'add_body'),grid],[{label:this.t('cancel'),id:'cancel'}]);
  }
  // canvas types: place by clicking / drawing on the image; the others are added straight away
  add(type){
    const T=RS_PRESETS[type]||RS_TYPES[type];if(!T)return;
    if(!T.canvas){this._create(type,null);return;}
    if(this.mode!=='arrange')this._setMode('arrange');
    this._startPlace(type);
  }
  _startPlace(type){
    const self=this;
    this._cancelPlace();
    this._placeType=type;
    const layer=rsEl('div',{class:'place'});
    const box=rsEl('div',{class:'place-box'});
    layer.appendChild(box);
    let sx=0,sy=0,down=false,pid=null;
    const sr=function(){return self._stage.getBoundingClientRect();};
    layer.addEventListener('pointerdown',function(e){
      if(e.button!==undefined&&e.button!==0)return;
      e.preventDefault();down=true;pid=e.pointerId;sx=e.clientX;sy=e.clientY;
      try{layer.setPointerCapture(pid);}catch(_){}
      box.style.display='none';
    });
    layer.addEventListener('pointermove',function(e){
      if(!down)return;
      const r=sr();
      box.style.display='block';
      box.style.left=(Math.min(sx,e.clientX)-r.left)+'px';box.style.top=(Math.min(sy,e.clientY)-r.top)+'px';
      box.style.width=Math.abs(e.clientX-sx)+'px';box.style.height=Math.abs(e.clientY-sy)+'px';
    });
    const up=function(e){
      if(!down)return;down=false;
      try{layer.releasePointerCapture(pid);}catch(_){}
      self._placeAt(sx,sy,e.clientX,e.clientY);
    };
    layer.addEventListener('pointerup',up);
    layer.addEventListener('pointercancel',function(){down=false;box.style.display='none';});
    this._stage.appendChild(layer);
    this._placeLayer=layer;
    this._renderSelBar();
  }
  _cancelPlace(){
    if(this._placeLayer){this._placeLayer.remove();this._placeLayer=null;}
    if(this._placeType){this._placeType=null;this._renderSelBar();}
  }
  // client coordinates of the press and the release → a new element on the image
  _placeAt(x0,y0,x1,y1){
    const type=this._placeType;
    const cont=this._card&&this._card.shadowRoot&&this._card.shadowRoot.querySelector('.content');
    this._cancelPlace();
    if(!type||!cont)return;
    const cr=cont.getBoundingClientRect();
    if(!(cr.width>0&&cr.height>0))return;
    const px=function(x){return(x-cr.left)/cr.width*100;},py=function(y){return(y-cr.top)/cr.height*100;};
    const dragged=Math.abs(x1-x0)+Math.abs(y1-y0)>8;
    const pos={};
    if((RS_PRESETS[type]||RS_TYPES[type]).draw==='box'&&dragged){
      const l=Math.max(0,Math.min(px(x0),px(x1))),t=Math.max(0,Math.min(py(y0),py(y1)));
      const w=Math.min(100-l,Math.abs(px(x1)-px(x0))),h=Math.min(100-t,Math.abs(py(y1)-py(y0)));
      pos.top=rsPct(t);pos.left=rsPct(l);
      if(w>=1)pos.width=rsPct(w);
      if(h>=1)pos.height=rsPct(h);
    }else{
      pos.top=rsPct(py(y1));pos.left=rsPct(px(x1));
      if(type==='weather_window')this._overBlind(pos,px(x1),py(y1));
    }
    this._create(type,pos);
  }
  // 8.1.0: a window that has a blind is where the blind is — a click on it takes over its box
  _overBlind(pos,x,y){
    const l=rsOwner(this.work,this.roomIdx,this.global,'blinds').list||[];
    const b=l.find(function(it){
      if(!it)return false;const t=rsPctNum(it.top),f=rsPctNum(it.left),w=rsPctNum(it.width),h=rsPctNum(it.height);
      return x>=f&&x<=f+w&&y>=t&&y<=t+h;
    });
    if(b)['top','left','width','height'].forEach(function(k){pos[k]=b[k];});
  }
  _create(type,pos){
    const P=RS_PRESETS[type],T=P||RS_TYPES[type];
    const c=JSON.parse(rsJ(this.work));
    const list=rsListForNew(c,this.roomIdx,this.global,T.key);
    const it={id:rsUniqueId(list,T.idp)};
    if(pos){it.top=pos.top;it.left=pos.left;}
    const def=JSON.parse(rsJ(T.def));
    for(const k in def)if(!(pos&&pos[k]!==undefined))it[k]=def[k];
    if(pos&&pos.width)it.width=pos.width;
    if(pos&&pos.height)it.height=pos.height;
    if(type==='weather_window'){const h=this.hass,w=Object.keys((h&&h.states)||{}).filter(function(e){return e.indexOf('weather.')===0;}).sort()[0];if(w)it.card.entity=w;}
    list.push(it);
    this._commit(c,'studio');
    this._select(P?P.is:type,it.id,'studio');
    if(type==='room_light'){const w=rsGuessRoomLight(this,c);if(w){const c2=JSON.parse(rsJ(this.work)),i2=rsListForNew(c2,this.roomIdx,this.global,T.key).find(function(x){return x&&x.id===it.id;});if(i2){i2.card.entity=w;this._commit(c2,'studio');}}}
    if(type==='water_heater'){const w=rsGuessHeater(this,c),c2=JSON.parse(rsJ(this.work)),i2=rsListForNew(c2,this.roomIdx,this.global,T.key).find(function(x){return x&&x.id===it.id;});if(i2&&w.entity){Object.assign(i2.card,w);this._commit(c2,'studio');}} // 8.28.0
    if(type==='boiler'){const w=rsGuessBoiler(this,c),c2=JSON.parse(rsJ(this.work)),i2=rsListForNew(c2,this.roomIdx,this.global,T.key).find(function(x){return x&&x.id===it.id;});if(i2&&Object.keys(w).length){Object.assign(i2.card,w);this._commit(c2,'studio');}} // 8.29.0
    if(RS_SEE_F[type]){const w=rsGuessSee(this,c,type),c2=JSON.parse(rsJ(this.work)),i2=rsListForNew(c2,this.roomIdx,this.global,T.key).find(function(x){return x&&x.id===it.id;});if(i2&&Object.keys(w).length){Object.assign(i2.card,w);this._commit(c2,'studio');}} // 8.31.0
    if(type==='tv_screen'||type==='room_light'||rsSee(it))this._clipStart(it.id,true); // 8.21.0: straight to its corners
    if(type==='weather_window')this._zoomStart(); // 8.22.0
  }
  // what lies under a tap zone, by its middle: the cards, gauges and blinds of the photo (8.30.0)
  _under(s){
    const card=this._card,self=this;if(!card||typeof card._rocBox!=='function')return[];
    const z=card._rocBox(s.type,s.id),out=[];if(!z)return out;
    ['element','gauge','blind'].forEach(function(t){(rsOwner(self.work,self.roomIdx,self.global,RS_TYPES[t].key).list||[]).forEach(function(x){if(!x||x.id==null)return;const p=card._rocBox(t,x.id);if(p&&p.w<90&&p.l+p.w/2>z.l&&p.l+p.w/2<z.l+z.w&&p.t+p.h/2>z.t&&p.t+p.h/2<z.t+z.h)out.push({type:t,id:String(x.id)});});});
    return out.slice(0,2);
  }
  _renderSelBar(){
    const self=this,b=this._selBar;if(!b)return;
    this._zoomKeep(); // 8.22.0
    this._keepFocus(function(){this._renderCardOutline();this._renderAroundOutline();});
    // the page row is current only while the page itself is what the inspector shows
    const self2=this,pageCur=!this.global&&!this.sel&&!this.cardSel;
    if(this._olRooms)this._olRooms.querySelectorAll('[data-room]').forEach(function(b){const here=!self2.global&&+b.getAttribute('data-room')===self2.roomIdx;b.setAttribute('aria-current',String(here&&pageCur));const r=b.parentNode;if(r&&r.classList){r.classList.toggle('here',here&&!pageCur);}});
    this._syncProps();
    b.innerHTML='';
    if(this._placeType){
      b.appendChild(rsEl('span',{class:'hint',text:this.t('place_hint',{t:this.t('t_'+this._placeType)})}));
      b.appendChild(rsEl('button',{class:'btn sm',type:'button',onclick:function(){self._cancelPlace();}},[this.t('cancel')]));
      return;
    }
    if(this._cutS){
      b.appendChild(rsEl('span',{class:'hint',text:this.t(this._cutS.hint)}));
      b.appendChild(rsEl('button',{class:'btn sm',type:'button','data-act':'clip-all',onclick:function(){self._clipAll();}},[this.t(this._cutS.key==='window'?'se_window_reset':this._cutS.key==='floor'?'se_nofloor':this._cutS.key==='display'?'bo_nodisp':this._cutS.quad?'tv_all':'clip_all')]));
      b.appendChild(rsEl('button',{class:'btn sm primary',type:'button','data-act':'clip-done',onclick:function(){self._clipEnd();}},[this.t('clip_done')]));
      return;
    }
    const s=this.sel;
    const n=this._selSet().length;
    if(s&&RS_TYPES[s.type]){
      b.appendChild(rsEl('span',{class:'chip'},[rsIcon(RS_TYPES[s.type].icon),rsEl('span',{text:n>1?this.t('n_selected',{n:n}):s.id})]));
      if(n>1){
        const al=rsEl('span',{class:'seg aligns'});
        [['left','mdi:align-horizontal-left'],['center','mdi:align-horizontal-center'],['right','mdi:align-horizontal-right'],['top','mdi:align-vertical-top'],['middle','mdi:align-vertical-center'],['bottom','mdi:align-vertical-bottom']].forEach(function(a){
          al.appendChild(rsEl('button',{type:'button','data-act':'al-'+a[0],title:self.t('al_'+a[0]),'aria-label':self.t('al_'+a[0]),onclick:function(){self.align(a[0]);}},[rsIcon(a[1])]));
        });
        if(n>2){
          al.appendChild(rsEl('button',{type:'button','data-act':'dist-h',title:self.t('dist_h'),'aria-label':self.t('dist_h'),onclick:function(){self.distribute('horizontal');}},[rsIcon('mdi:distribute-horizontal-center')]));
          al.appendChild(rsEl('button',{type:'button','data-act':'dist-v',title:self.t('dist_v'),'aria-label':self.t('dist_v'),onclick:function(){self.distribute('vertical');}},[rsIcon('mdi:distribute-vertical-center')]));
        }
        b.appendChild(al);
        if(this._lastSkipped)b.appendChild(rsEl('span',{class:'hint warn',text:this.t('al_skipped',{n:this._lastSkipped})}));
      }
      const f1=n===1?this._findItem(s.type,s.id):null;
      // 8.30.0: a tap zone lies over what it belongs to: one click to it. And a picture laid into the photo is set right from here
      if(f1&&s.type==='zone')this._under(s).forEach(function(u){b.appendChild(rsEl('button',{class:'btn sm',type:'button','data-act':'under',title:self.t('under_hint'),onclick:function(){self._select(u.type,u.id,'bar');}},[rsIcon('mdi:layers-outline'),rsEl('span',{class:'lbl',text:self.t('under',{n:u.id})})]));});
      if(f1&&s.type==='element'&&(rsIsTv(f1.item)||rsIsRl(f1.item)||rsSee(f1.item)))b.appendChild(rsEl('button',{class:'btn sm primary',type:'button','data-act':'fit',title:this.t('see_fit_h'),onclick:function(){self._clipStart(s.id,true);}},[rsIcon('mdi:cursor-move'),rsEl('span',{class:'lbl',text:this.t('see_fit')})]));
      if(n===1&&RS_TYPES[s.type].canvas)b.appendChild(rsEl('button',{class:'btn sm'+(this._zoom?' on':''),type:'button','data-act':'zoom','aria-pressed':String(!!this._zoom),title:this.t('zoom_hint'),onclick:function(){if(self._zoom){self._zoomEnd();self._renderSelBar();}else self._zoomStart();self._clipFocus();}},[rsIcon(this._zoom?'mdi:magnify-minus-outline':'mdi:magnify-plus-outline'),rsEl('span',{class:'lbl',text:this.t(this._zoom?'zoom_out':'zoom_in')})])); // 8.22.0
      b.appendChild(rsEl('button',{class:'btn sm',type:'button','data-act':'dup',title:this.t('dup_hint'),onclick:function(){self.duplicateSel();}},[rsIcon('mdi:content-duplicate'),rsEl('span',{class:'lbl',text:this.t('dup')})]));
      b.appendChild(rsEl('button',{class:'btn sm',type:'button','data-act':'copy',title:this.t('copy_hint'),onclick:function(){self.copySel();}},[rsIcon('mdi:content-copy'),rsEl('span',{class:'lbl',text:this.t('copy')})]));
      b.appendChild(rsEl('button',{class:'btn sm danger',type:'button','data-act':'del',title:this.t('del_hint'),onclick:function(){self.deleteSel();}},[rsIcon('mdi:delete-outline'),rsEl('span',{class:'lbl',text:this.t('del')})]));
    }
    if(this._clipboard())b.appendChild(rsEl('button',{class:'btn sm',type:'button','data-act':'paste',title:this.t('paste_hint'),onclick:function(){self.paste();}},[rsIcon('mdi:content-paste'),rsEl('span',{class:'lbl',text:this.t('paste')})]));
  }

  // ---------------------------------------------------------------- properties (4a)
  // What the Properties form edits: the selected element; else the room shown; else the card
  // itself (a single-room card, or Global = the defaults every room falls back to).
  _propsTarget(){
    const s=this.sel;
    if(s&&RS_TYPES[s.type]){const f=this._findItem(s.type,s.id);if(f)return{kind:'element',type:s.type,id:s.id,f:f};}
    const fpt=this._fpTarget();if(fpt)return fpt; // v6.47.0: a room or door on the floor plan
    const cs=this.cardSel,multi=this._rooms().length>0,inRoom=multi&&!this.global;
    if(cs){
      const k=cs.kind;
      if(k==='section'){const l=Array.isArray(this.work.sections)?this.work.sections:[];const i=l.findIndex(function(x){return x&&String(x.id)===String(cs.id);});if(i>=0)return{kind:'section',id:String(cs.id),idx:i};}
      // 7.7.0: one form per thing — the objects with a form of their own, the card's settings, the room's parts
      else if(k==='nav'){if(multi)return{kind:'nav'};}
      else if(k==='tile'){if(inRoom&&!this._curRoomSpecial())return{kind:'tile'};}
      else if(k==='heating'||k==='lights')return{kind:k};
      else if(k==='ovpage'){const r=this._rooms()[this.roomIdx];if(inRoom&&r&&r.overview)return{kind:'ovpage',part:cs.id||null};}
      else if(k==='card')return{kind:'card',part:'layout',settings:true}; // ≤ 7.6 "Card settings"
      else if(RS_CARD_PARTS[k])return{kind:'card',part:k,settings:true};
      else if(k==='strip'){if(inRoom)return{kind:'room',part:'strip'};}
      else if(RS_ROOM_PARTS[k])return inRoom?{kind:'room',part:k}:{kind:'card',part:k};
    }
    if(inRoom)return{kind:'room'};
    return{kind:'card'};
  }
  // 7.7.0: where an object with a form of its own lives in config `c` — the card (nav, heating),
  // the room, or (light controls a room does not have) the shared ones every room inherits
  _subOf(c,kind){
    const D=RS_SUBS[kind];if(!D)return{obj:null,path:'',inherited:false};
    const rooms=Array.isArray(c.rooms)?c.rooms:[];
    if(D.owner==='card'||!rooms.length||this.global)return{obj:c,path:D.key,inherited:false};
    const r=rooms[this.roomIdx];if(!r||typeof r!=='object')return{obj:null,path:'',inherited:false};
    if(kind==='lights'&&r[D.key]===undefined&&c[D.key]&&typeof c[D.key]==='object')return{obj:c,path:D.key,inherited:true};
    if(kind==='ovpage'&&!r.overview)return{obj:null,path:'',inherited:false};
    return{obj:r,path:'rooms['+this.roomIdx+'].'+D.key,inherited:false};
  }
  // a room's own copy of what it inherits (light controls), to change it for this room only
  ownSub(kind){
    const D=RS_SUBS[kind];if(!D||!this._rooms().length||this.global)return;
    const c=JSON.parse(rsJ(this.work)),r=c.rooms[this.roomIdx];if(!r||r[D.key]!==undefined||!c[D.key])return;
    r[D.key]=JSON.parse(rsJ(c[D.key]));
    this._commit(c,'props',kind+'.own');this._syncProps(true);
  }
  // the room (or Global) the outline and the inspector speak about
  _placeLabel(){
    const rooms=this._rooms();
    if(!rooms.length)return'';
    if(this.global)return this.t('all_rooms_s');
    const r=rooms[this.roomIdx];return r?String(r.name||r.id||''):'';
  }
  // the overview page and floor plan pages have no photo of their own
  _curRoomSpecial(){
    const r=this._rooms()[this.roomIdx];
    return!this.global&&!!(r&&(r.overview||r.floorplan));
  }
  // the validator's path of an element ("rooms[1].zones[0]", "icons[2]")
  _itemPath(type,id){
    const T=RS_TYPES[type],f=this._findItem(type,id);if(!T||!f)return null;
    const room=rsRoom(this.work,this.roomIdx,this.global);
    return(room&&!f.inherited?'rooms['+this.roomIdx+'].':'')+T.key+'['+f.idx+']';
  }
  _levelOf(prefix){
    let lv='';
    (this._findings||[]).forEach(function(f){
      const p=f.path||'';
      if(p===prefix||p.indexOf(prefix+'.')===0||p.indexOf(prefix+'[')===0){if(f.level==='error')lv='error';else if(!lv)lv='warn';}
    });
    return lv;
  }
  // pinned validation: a dot on outline rows that have findings, a red ring on the canvas
  _applyMarks(outlineOnly){
    const self=this;
    const dot=function(btn,lv){
      const old=btn.querySelector('.vd');if(old)old.remove();
      if(lv)btn.appendChild(rsEl('span',{class:'vd '+lv,title:self.t(lv==='error'?'mark_err':'mark_warn')}));
    };
    if(this._olList)this._olList.querySelectorAll('.ol-el[data-type]').forEach(function(b){const p=self._itemPath(b.getAttribute('data-type'),b.getAttribute('data-id'));dot(b,p?self._levelOf(p):'');});
    if(this._olRooms)this._olRooms.querySelectorAll('[data-room]').forEach(function(b){dot(b,self._levelOf('rooms['+b.getAttribute('data-room')+']'));});
    if(this._olCard)this._olCard.querySelectorAll('[data-vpath]').forEach(function(b){dot(b,self._levelOf(b.getAttribute('data-vpath')));});
    if(outlineOnly)return;
    if(this._propsPane){const r=this._propsPane.firstChild;if(r&&r._rsRefresh)r._rsRefresh(this._findings||[]);}
    this._applyLayerCss();
  }
  _markCss(){
    if(this.mode!=='arrange'||!this._findings||!this._findings.length)return'';
    const self=this,sels=[];
    const q=function(v){return'"'+String(v).replace(/["\\]/g,'\\$&')+'"';};
    const attr={zone:['data-z'],icon:['data-ico'],label:['data-lbl'],gauge:['data-gauge'],element:['data-el'],glow:['data-glow','data-glowedit'],vacuum_widget:['data-vw']};
    RS_TYPE_ORDER.forEach(function(type){
      const T=RS_TYPES[type];if(!T.canvas||self.hidden.has(type))return;
      (rsOwner(self.work,self.roomIdx,self.global,T.key).list||[]).forEach(function(it){
        if(!it||it.id==null)return;
        const p=self._itemPath(type,it.id);
        if(!p||self._levelOf(p)!=='error')return;
        if(type==='blind')sels.push('.content [data-gauge='+q('__bl_'+it.id)+']');
        else (attr[type]||[]).forEach(function(a){sels.push('.content ['+a+'='+q(it.id)+']');});
      });
    });
    return sels.length?sels.join(',')+'{box-shadow:0 0 0 2px var(--error-color,#db4437),0 0 12px 3px rgba(219,68,55,.55)!important;}':'';
  }
  // rebuild the form when what it shows changed — but not after its own commit (the cursor is in it)
  _syncProps(force){
    const pane=this._propsPane;if(!pane)return;
    const tg=this._propsTarget();
    const key=tg.kind+(tg.settings?'*':'')+(tg.part?'/'+tg.part:'')+':'+(tg.type||'')+':'+(tg.id||'')+'@'+(this.global?'g':this.roomIdx);
    let data;
    const top=function(w){const o={};Object.keys(w).forEach(function(k){if(k!=='rooms')o[k]=w[k];});return rsJ(o);};
    if(tg.kind==='element')data=rsJ(tg.f.item)+(tg.f.inherited?'i':'');
    else if(tg.kind==='room')data=rsJ(this._rooms()[this.roomIdx])+top(this.work);   // + the shared values it may inherit
    else if(tg.kind==='section')data=rsJ(this.work.sections[tg.idx])+'#'+tg.idx+'/'+this.work.sections.length+this._membersSig();
    else if(RS_SUBS[tg.kind])data=rsJ(this._subOf(this.work,tg.kind))+top(this.work);
    else if(tg.kind==='fproom'||tg.kind==='fpdoor'||tg.kind==='fpitem')data=rsJ(tg.item);
    else data=top(this.work);
    const sig=key+'|'+data+'|'+this._selSet().length;
    if(!force&&sig===this._propsSig)return;
    if(!force&&this._propsSkip&&key===this._propsKey){this._propsSig=sig;this._propsSkip=false;return;}
    this._propsSkip=false;
    const same=key===this._propsKey;
    const st=pane.scrollTop;
    // the same target rebuilt (undo, a canvas drag): the focus goes back to the same field
    let fk=null;
    const ae=this._sr&&this._sr.activeElement;
    if(same&&ae&&pane.contains(ae)&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&!ae.closest('.rs-pick')){const f=ae.closest('.pf-field');if(f)fk=f.getAttribute('data-key');}
    const fn=this._focusNest;this._focusNest=null;
    this._propsSig=sig;this._propsKey=key;
    pane.innerHTML='';
    const ctx=this._propsCtx(tg);
    pane.appendChild(rsBuildProps(ctx,tg));
    rsMarkNests(pane);
    pane.scrollTop=same?st:0;
    if(fn){ // a list item just added: its first field
      const d=[...pane.querySelectorAll('details[data-nest]')].find(function(x){return x.getAttribute('data-nest')===fn;});
      const el=d&&d.querySelector('input:not([type="checkbox"]):not([type="color"]),select,textarea');
      if(el){try{el.focus({preventScroll:true});d.scrollIntoView({block:'nearest'});}catch(_){}}
    }else if(fk){const f=pane.querySelector('.pf-field[data-key="'+fk+'"]');const el=f&&f.querySelector('input,select,textarea');if(el)try{el.focus({preventScroll:true});}catch(_){}}
  }
  // every element tagged into a section (`section: <id>`), in the shared lists and in each room
  _members(secId){
    const out=[],w=this.work,rooms=this._rooms();
    const scan=function(o,room,roomName){RS_TYPE_ORDER.forEach(function(type){(Array.isArray(o[RS_TYPES[type].key])?o[RS_TYPES[type].key]:[]).forEach(function(it){if(it&&it.id!=null&&String(it.section)===String(secId))out.push({type:type,id:String(it.id),room:room,roomName:roomName});});});};
    scan(w,-1,rooms.length?this.t('global'):'');
    rooms.forEach(function(r,i){if(r)scan(r,i,String(r.name||r.id||''));});
    return out;
  }
  _membersSig(){const self=this;return rsJ((this.work.sections||[]).map(function(s){return s&&self._members(s.id).length;}));}
  _propsCtx(tg){
    const self=this,I=this.I,w=this.work;
    const room=rsRoom(w,this.roomIdx,this.global);
    let item,path,inherited=false,sub=null;
    if(tg.kind==='element'){item=tg.f.item;inherited=tg.f.inherited;path=this._itemPath(tg.type,tg.id);}
    else if(tg.kind==='room'){item=this._rooms()[this.roomIdx];path='rooms['+this.roomIdx+']';}
    else if(tg.kind==='section'){item=w.sections[tg.idx];path='sections['+tg.idx+']';}
    else if(RS_SUBS[tg.kind]){const so=this._subOf(w,tg.kind);item=so.obj&&typeof so.obj[RS_SUBS[tg.kind].key]==='object'&&so.obj[RS_SUBS[tg.kind].key]?so.obj[RS_SUBS[tg.kind].key]:{};path=so.path;sub=so;inherited=so.inherited;}
    else if(tg.kind==='fproom'||tg.kind==='fpdoor'||tg.kind==='fpitem'){item=tg.item;path=tg.path;}
    else{item=w;path='';}
    const ids=function(list){const o=[];(list||[]).forEach(function(x){if(x&&x.id!=null&&o.indexOf(String(x.id))<0)o.push(String(x.id));});return o;};
    return{
      t:function(k,v){return self.t(k,v);},I:I,lang:(this.hass&&this.hass.language||'en').split('-')[0],
      get hass(){return self.hass;},
      work:w,scope:room||w,item:item,path:path,global:this.global,
      roomLabel:this._placeLabel(),subInherited:sub&&sub.inherited?true:null,
      shared:tg.kind==='room'?w:null,
      findings:this._findings||this._validate(),
      domains:tg.kind==='element'?(RS_DOMAINS[tg.type]||null):null,
      labels:{z_index:'Z-index',hold_delay:'Hold delay (ms)'},
      open:this._propsOpen,yamlKeys:this._yamlKeys,inherited:inherited,multi:this._selSet().length,
      // suggestions for plain text keys, grounded in the config or in Home Assistant
      choices:function(key,schema){ // → [[what is written, what is shown]]
        const pair=function(l){return l.map(function(x){return[x,x];});};
        if(key==='section'||(key==='sections'&&(schema==='ovDock'||schema==='ovPageDock')))return pair(ids(w.sections));
        if(key==='group')return pair(ids([].concat((room&&room.groups)||[],w.groups||[])));
        if(key==='lenses'&&(schema==='ovDock'||schema==='ovPageDock'))return[['heating','Heating'],['cleaning','Cleaning'],['lights','Lights']]; // 7.9.0: the floor plan's panels in the overview dock
        if(key==='lenses'&&(schema==='fpPage'||schema==='floorplan'))return[['overview','Overview'],['lights','Lights'],['heating','Heating'],['cleaning','Cleaning']]; // 7.3.0, 7.4.0
        if(key==='room'&&schema==='fpRoom')return rsFpPageRooms(w).map(function(x){return[String(x.r.id),String((x.r.overview_tile&&x.r.overview_tile.name)||x.r.name||x.r.id)];});
        if(key==='picture')return self._rooms().filter(function(r){return r&&r.base_image&&!r.overview;}).map(function(r){return[String(r.id),String(r.name||r.id)];}); // 8.7.0
        if(key==='idle_room')return pair(ids(self._rooms())); // 8.5.0
        if(key==='rooms'||key==='focus')return pair(ids(self._rooms()));
        if(key==='area'&&schema==='fpRoom'){const a=(self.hass&&self.hass.areas)||{};return Object.keys(a).map(function(k){return[k,String(a[k].name||k)];});} // 7.8.0: the room's area for vacuum.clean_area
        if(key==='area_match'){const a=(self.hass&&self.hass.areas)||{};return Object.keys(a).map(function(k){return[String(a[k].name||k),k];});}
        if(key==='domain'){const d=[];Object.keys((self.hass&&self.hass.states)||{}).forEach(function(e){const x=e.split('.')[0];if(d.indexOf(x)<0)d.push(x);});return pair(d.sort());}
        return null;
      },
      members:function(id){return self._members(id);},
      goPath:function(p){rsCcGo(self,p);},shareAct:function(a){return rsShareIn(self,a);}, // 8.5.0
      select:function(type,id,roomIdx){
        if(roomIdx>=0)self._setRoom(roomIdx,false,'outline');else if(self._rooms().length)self._setRoom(self.roomIdx,true,'outline');
        self._select(type,id,'outline');
      },
      goGlobal:function(keep){self.sel=null;self.multi=[];self.cardSel=keep?{kind:keep,id:null}:null;self._setRoom(self.roomIdx,true,'outline');},
      sectionAct:function(act){self._sectionAct(tg.id,act);},
      ownSub:function(kind){self.ownSub(kind);},
      // part: which control of a form that writes one key changed — its own undo step (8.2.0)
      set:function(k,v,part){self._propsSet(tg,function(it){if(v===undefined)delete it[k];else it[k]=v;},part?k+'#'+part:k);},
      setRest:function(keys,obj){
        self._propsSet(tg,function(it){keys.forEach(function(k){if(!(k in obj))delete it[k];});Object.keys(obj).forEach(function(k){it[k]=obj[k];});},'_rest');
        self._syncProps(true);
      },
      rename:function(nid){self._propsRename(tg,nid);},
      rerender:function(){self._syncProps(true);},
      panel:function(title,body,buttons){return self._panel(title,body,buttons);}, // 8.0.0-beta.2: the strategy's setup dialog
      focusNest:function(k){self._focusNest=k;},
      // 8.2.0: the daylight form — the canvas at night / by day with the lamps out, a filter tried on
      whatIf:function(k){self.setWhatIf(k==='night'?{sun:'night',light:'off'}:{sun:'day',weather:'sunny',blind:'open',light:'off'});},
      tryFilter:function(f){const c=self._card;if(c&&c._baseEl){c._baseEl.style.transition='none';c._baseEl.style.filter=f;if(c._rocCloth)c._rocCloth(f);}},
      // 8.20.0: the film on the canvas while its light is being set; drawing the visible part of a blind
      tryOut:function(k,v){self._tryOut(k,v);},
      drawClip:tg.kind==='element'&&(tg.type==='blind'||tg.type==='element')?function(k){self._clipStart(tg.id,tg.type!=='blind'&&k!=='clip',k==='clip'?undefined:k);}:null,
      openPart:function(k){self.selectCard(k);self._propsOpen.add('image');self._syncProps(true);},
    };
  }
  // one change from the form: a copy of the config, the target's own object changed in place
  // (every other key, and the key order, stay as they are — KEEP)
  _propsSet(tg,mut,key){
    const c=JSON.parse(rsJ(this.work));
    let it=null,subOwner=null;
    if(tg.kind==='element'){const f=this._findItem(tg.type,tg.id,c);it=f&&f.item;}
    else if(tg.kind==='room')it=Array.isArray(c.rooms)?c.rooms[this.roomIdx]:null;
    else if(tg.kind==='section')it=Array.isArray(c.sections)?c.sections[tg.idx]:null;
    else if(RS_SUBS[tg.kind]){
      const D=RS_SUBS[tg.kind],so=this._subOf(c,tg.kind);if(!so.obj)return;
      if(!so.obj[D.key]||typeof so.obj[D.key]!=='object'||Array.isArray(so.obj[D.key]))so.obj[D.key]={};
      it=so.obj[D.key];subOwner=so.obj;
    }
    else if(tg.kind==='fproom'||tg.kind==='fpdoor'||tg.kind==='fpitem')it=this._fpItem(c,tg);
    else it=c;
    if(!it||typeof it!=='object')return;
    const acts0=tg.kind==='card'&&key==='actions'&&Array.isArray(c.actions)?c.actions.map(function(x){return x&&x.id;}):null; // 8.5.0
    const oldRoomId=tg.kind==='room'&&it.id!=null&&it.id!==''?String(it.id):null;
    mut(it);
    if(tg.kind==='nav'&&key==='position')rsNavPlace(c,it.position); // 8.0.1: Position moves the strip in the layout
    if(acts0&&Array.isArray(c.actions)&&c.actions.length===acts0.length){ // a shared action renamed: its uses follow
      const d=c.actions.map(function(x,i){return x&&x.id!==acts0[i]?i:-1;}).filter(function(i){return i>=0;});
      if(d.length===1&&acts0[d[0]]&&c.actions[d[0]].id)rsActRename(c,acts0[d[0]],c.actions[d[0]].id);
    }
    const reRoom=oldRoomId!==null&&it.id!=null&&it.id!==''&&String(it.id)!==oldRoomId;
    if(reRoom)this._roomIdRefs(c,oldRoomId,it);
    if(subOwner&&!Object.keys(it).length){ // emptied: no `nav: {}` left behind (the overview page stays one)
      if(tg.kind==='ovpage')subOwner.overview=true;else delete subOwner[RS_SUBS[tg.kind].key];
    }
    this._commit(c,'props',(tg.kind==='element'?tg.type+':'+tg.id:tg.kind+':'+(tg.id||''))+'.'+key);
    if(reRoom)this._syncProps(true); // the form shows the id as it was kept (unique)
  }
  // A room's id changed (7.0.1): what points at the room by that id follows it — the overview's
  // grid list, the floor plan's room bindings and switch-room actions. Before, the room dropped
  // out of the overview and the plan lost its room without a word. The id stays unique.
  _roomIdRefs(c,old,room){
    const rooms=Array.isArray(c.rooms)?c.rooms:[];
    const id=rsUniqueId(rooms.filter(function(r){return r!==room;}),'room_',String(room.id));
    room.id=id;
    const lo=old.toLowerCase();
    const eq=function(v){return typeof v==='string'&&v.toLowerCase()===lo;};
    let refs=0;
    (function walk(o){
      if(!o||typeof o!=='object')return;
      if(Array.isArray(o)){o.forEach(walk);return;}
      if(o.action==='switch-room'&&eq(o.room)){o.room=id;refs++;}
      const g=o.overview&&typeof o.overview==='object'?o.overview.grid:null;
      if(g&&Array.isArray(g.rooms))g.rooms.forEach(function(x,i,a){if(eq(x)){a[i]=id;refs++;}});
      const sr=o.overview&&typeof o.overview==='object'&&o.overview.status;if(sr&&Array.isArray(sr.rows))sr.rows.forEach(function(x){if(x&&eq(x.picture)){x.picture=id;refs++;}});
      const fr=o.floorplan&&typeof o.floorplan==='object'?o.floorplan.rooms:null;
      if(Array.isArray(fr))fr.forEach(function(x){if(x&&eq(x.room)){x.room=id;refs++;}});
      Object.keys(o).forEach(function(k){if(k!=='card'&&k!=='content')walk(o[k]);}); // not into embedded cards
    })(c);
    this._lastRefs=refs;
  }
  // rename an element (or a section): unique id; the selection follows; sections and groups take
  // their references along (`section:` / `group:` keys, actions, the overview dock)
  _propsRename(tg,nid){
    const c=JSON.parse(rsJ(this.work));
    let old,id,refKey=null;
    if(tg.kind==='element'){
      const f=this._findItem(tg.type,tg.id,c);if(!f)return;
      old=String(f.item.id);
      id=rsUniqueId(f.list.filter(function(x,i){return i!==f.idx;}),RS_TYPES[tg.type].idp,nid);
      f.item.id=id;
      if(tg.type==='group')refKey='group';
      if(this.sel&&this.sel.type===tg.type&&this.sel.id===String(tg.id))this.sel={type:tg.type,id:String(id)};
    }else if(tg.kind==='section'){
      const l=c.sections;old=String(l[tg.idx].id);
      id=rsUniqueId(l.filter(function(x,i){return i!==tg.idx;}),'section_',nid);
      l[tg.idx].id=id;refKey='section';
      this.cardSel={kind:'section',id:String(id)};
    }else return;
    let refs=0;
    // Groups belong to a room: only that room's references follow (7.0.2 — another room's group of
    // the same name had its references rewritten too). A group in the shared defaults is every room's.
    let scope=c;
    if(refKey==='group'&&tg.kind==='element'){
      const f2=this._findItem(tg.type,id,c);
      const rm=f2&&Array.isArray(c.rooms)?c.rooms.find(function(r){return r&&r.groups===f2.list;}):null;
      if(rm)scope=rm;
    }
    if(refKey&&old!==String(id))(function walk(o,parentKey,isSectionList){
      if(!o||typeof o!=='object')return;
      if(Array.isArray(o)){
        // lists of section ids: the overview dock's `sections`, the floor plan's `attention_sections` (7.0.2)
        o.forEach(function(x,i){if(refKey==='section'&&(parentKey==='sections'||parentKey==='attention_sections')&&!isSectionList&&x===old){o[i]=id;refs++;}else walk(x,null,false);});
        return;
      }
      if(o[refKey]===old&&!(refKey==='group'&&o.id===id)){o[refKey]=id;refs++;}
      Object.keys(o).forEach(function(k){walk(o[k],k,o===c&&k==='sections');});
    })(scope,null,false);
    this._lastRefs=refs;
    this._commit(c,'props','id');
    this._syncProps(true);
  }
  // card-level things in the outline: Card settings, Navigation, Sections
  selectCard(kind,id){
    this.sel=null;this.multi=[];
    if(this._card&&typeof this._card._rocMark==='function')try{this._card._rocMark([]);}catch(_){}
    if(this._card&&typeof this._card._rocSelect==='function'&&this.mode==='arrange')try{this._card._rocSelect(null);}catch(_){}
    this.cardSel={kind:kind,id:id==null?null:String(id)};
    if(this._narrow(700))this._app.classList.add('show-insp');
    this._app.classList.remove('show-outline');
    this._renderChrome();
  }
  // 8.20.0: one shared action open, the others folded
  _goShared(i){
    const k='n:actions['+i+']',o=this._propsOpen;
    Array.from(o).forEach(function(x){if(x.indexOf('n:actions[')===0)o.delete(x);});
    rsCcGo(this,'actions['+i+']');
    const d=[...this._propsPane.querySelectorAll('details[data-nest]')].find(function(x){return x.getAttribute('data-nest')===k;});
    if(d&&d.scrollIntoView)d.scrollIntoView({block:'start'});
  }
  // the outline is rebuilt on a click: the focus goes to the same row in the new one, so the keys
  // (Escape) keep reaching the studio (7.7.0)
  _keepFocus(fn){
    const ae=this._sr&&this._sr.activeElement,ol=this._outline;
    let q=null;
    if(ae&&ol&&ol.contains(ae)){
      for(const a of ['data-card','data-room','data-act','data-kind','data-id'])if(ae.hasAttribute&&ae.hasAttribute(a)){q='['+a+'="'+String(ae.getAttribute(a)).replace(/["\\]/g,'\\$&')+'"]';break;}
    }
    fn.call(this);
    if(q&&ol&&!ol.contains(ae)){const n=ol.querySelector(q);if(n)try{n.focus({preventScroll:true});}catch(_){}}
  }
  addSection(kind){
    const c=JSON.parse(rsJ(this.work));
    if(!Array.isArray(c.sections))c.sections=[];
    let def=null;
    if(kind)def=rsRecipe(kind); // 7.6.0: the recipes live in the studio
    const id=rsUniqueId(c.sections,'section_',kind&&def?kind:null);
    c.sections.push(Object.assign({id:id},def||{title:this.t('t_section')}));
    this._commit(c,'studio');
    this.selectCard('section',id);
  }
  _sectionAct(id,act){
    const c=JSON.parse(rsJ(this.work));
    const l=Array.isArray(c.sections)?c.sections:[];
    const i=l.findIndex(function(x){return x&&String(x.id)===String(id);});if(i<0)return;
    if(act==='up'&&i>0)l.splice(i-1,0,l.splice(i,1)[0]);
    else if(act==='down'&&i<l.length-1)l.splice(i+1,0,l.splice(i,1)[0]);
    else if(act==='delete'){l.splice(i,1);if(!l.length)delete c.sections;this.cardSel=null;}
    else return;
    this._commit(c,'studio');
    this._syncProps(true);
  }
  // an outline row: icon and stripe in the colour of what the thing does (7.7.0)
  _olBtn(o){
    const b=rsEl('button',{class:'ol-item ol-card fn-'+(o.fn||'tech'),type:'button','data-card':o.card||null,'data-act':o.act||null,'data-vpath':o.vpath==null?null:o.vpath,
      'aria-current':String(!!o.cur),title:o.title||null,onclick:o.onclick},
      [rsIcon(o.icon),rsEl('span',{class:'nm',text:o.label}),o.inh?rsEl('span',{class:'tag',text:this.t('inherited')}):null,o.n?rsEl('span',{class:'n',text:String(o.n)}):null].concat(o.extra||[]));
    return b;
  }
  _olHead(box,icon,text){box.appendChild(rsEl('div',{class:'ol-h'},[rsIcon(icon),rsEl('span',{text:text})]));}
  // what is around the room's image: the light pills, the cards above / below, the room in the
  // strip and its tile on the overview page
  _renderAroundOutline(){
    const self=this,box=this._olAround;if(!box)return;
    box.innerHTML='';
    const rooms=this._rooms(),multi=rooms.length>0,cs=this.cardSel;
    if(this._curRoomSpecial()||this._fpIdx()>=0){box.style.display='none';return;}
    box.style.display='';
    this._olHead(box,'mdi:image-frame',this.t('ol_around_s'));
    const cur=function(k){return!!(cs&&!self.sel&&cs.kind===k);};
    const owner=rsRoom(this.work,this.roomIdx,this.global)||this.work;
    const lc=owner.light_controls||(multi&&!this.global?this.work.light_controls:null);
    const lcn=lc&&Array.isArray(lc.entities)?lc.entities.length:0;
    box.appendChild(this._olBtn({card:'lights',fn:'ctl',icon:'mdi:tune-vertical',label:this.t('lc_form'),n:lcn,inh:lcn&&!owner.light_controls,cur:cur('lights'),onclick:function(){self.selectCard('lights');}}));
    const nc=(Array.isArray(owner.cards_above)?owner.cards_above.length:0)+(Array.isArray(owner.cards_below)?owner.cards_below.length:0);
    box.appendChild(this._olBtn({card:'cards',fn:'info',icon:'mdi:view-agenda-outline',label:this.t('p_cards'),n:nc,cur:cur('cards'),onclick:function(){self.selectCard('cards');}}));
    if(multi&&!this.global){
      const r=rooms[this.roomIdx]||{};
      box.appendChild(this._olBtn({card:'strip',fn:'nav',icon:'mdi:view-carousel-outline',label:this.t('p_strip'),n:Array.isArray(r.chips)?r.chips.length:0,cur:cur('strip'),onclick:function(){self.selectCard('strip');}}));
      if(rooms.some(function(x){return x&&x.overview;}))box.appendChild(this._olBtn({card:'tile',fn:'nav',icon:'mdi:view-grid-outline',label:this.t('tile_form'),cur:cur('tile'),onclick:function(){self.selectCard('tile');}}));
    }
  }
  _renderCardOutline(){
    const self=this,box=this._olCard;if(!box)return;
    box.innerHTML='';
    const cs=this.cardSel,rooms=this._rooms();
    this._olHead(box,'mdi:card-outline',this.t('ol_card'));
    const cur=function(k,id){return!!(cs&&!self.sel&&cs.kind===k&&String(cs.id)===String(id==null?null:id));};
    const row=function(kind,id,icon,label,vpath,fn,extra){
      const b=self._olBtn({card:kind+(id!=null?':'+id:''),fn:fn,icon:icon,label:label,vpath:vpath,cur:cur(kind,id),extra:extra,onclick:function(){self.selectCard(kind,id);}});
      box.appendChild(b);return b;
    };
    if(rooms.length)row('nav',null,'mdi:view-carousel-outline',this.t('nav_form'),'nav','nav');
    const secs=Array.isArray(this.work.sections)?this.work.sections:[];
    const sh=rsEl('div',{class:'ol-row ol-kindrow'});
    sh.appendChild(rsEl('span',{class:'ol-item ol-kind ol-static fn-info'},[rsIcon('mdi:dock-right'),rsEl('span',{text:this.t('sections_h')}),rsEl('span',{class:'n',text:secs.length?String(secs.length):''})]));
    sh.appendChild(rsEl('button',{class:'ol-act',type:'button','data-act':'sec-add',title:this.t('sec_add'),'aria-label':this.t('sec_add'),onclick:function(){self._showAddSection();}},[rsIcon('mdi:plus')]));
    box.appendChild(sh);
    secs.forEach(function(sc,i){
      if(!sc)return;
      const n=self._members(sc.id).length;
      const b=row('section',String(sc.id),sc.icon&&/^mdi:/.test(sc.icon)?sc.icon:'mdi:view-dashboard-outline',String(sc.title||sc.id),'sections['+i+']','info',[n?rsEl('span',{class:'sub',title:self.t('sec_members',{n:n}),text:String(n)}):null]);
      b.classList.add('ol-el');
    });
    row('heating',null,'mdi:radiator',this.t('hc_form'),'heating','heat');
    {const na=Array.isArray(this.work.actions)?this.work.actions.length:0;const b=row('actions',null,'mdi:share-variant-outline',this.t('p_actions'),'actions','ctl');if(na)b.appendChild(rsEl('span',{class:'n',text:String(na)}));} // 8.5.0
    // 8.20.0: each shared action by its name — a remote is one click away
    (Array.isArray(this.work.actions)?this.work.actions:[]).forEach(function(a,i){
      if(!rsIsObj(a))return;
      const b=self._olBtn({card:'action:'+i,fn:'ctl',icon:'mdi:gesture-tap-button',label:String(a.name||a.id||'#'+(i+1)),vpath:'actions['+i+']',cur:false,onclick:function(){self._goShared(i);}});
      b.classList.add('ol-el');box.appendChild(b);
    });
    row('layout',null,'mdi:view-quilt-outline',this.t('p_layout'),'layout','tech');
    row('behaviour',null,'mdi:walk',this.t('p_behaviour'),null,'tech');
    if(rooms.length)box.appendChild(this._olBtn({act:'global',fn:'tech',icon:'mdi:home-group',label:this.t('all_rooms'),title:this.t('all_rooms_hint'),cur:this.global&&!this.sel&&!cs,
      onclick:function(){self.sel=null;self.multi=[];self.cardSel=null;self._setRoom(self.roomIdx,true,'outline');self._reselectCanvas();}}));
    row('ha',null,'mdi:code-braces',this.t('p_ha'),null,'tech');
    box.querySelectorAll('[data-vpath]').forEach(function(b){const lv=self._levelOf(b.getAttribute('data-vpath'));if(lv)b.appendChild(rsEl('span',{class:'vd '+lv,title:self.t(lv==='error'?'mark_err':'mark_warn')}));});
  }
  _showAddSection(){
    const self=this;
    const grid=rsEl('div',{class:'addgrid'});
    let close=null;
    // the section recipes (rsRecipe)
    const kinds=[['','mdi:plus',this.t('sec_blank')],['appliances','mdi:washing-machine','Appliances'],['cleaning','mdi:robot-vacuum','Cleaning'],['media','mdi:cast','Media'],
      ['heating','mdi:radiator','Heating'],['covers','mdi:window-shutter','Covers'],['electricity','mdi:flash','Electricity'],['weather','mdi:weather-partly-cloudy','Weather']];
    kinds.forEach(function(k){
      let ok=!k[0];
      if(k[0])ok=!!rsRecipe(k[0]);
      grid.appendChild(rsEl('button',{class:'btn addbtn',type:'button','data-recipe':k[0]||'blank',disabled:ok?null:true,title:ok?null:self.t('sec_needs'),onclick:function(){if(close)close();self.addSection(k[0]||null);}},[rsIcon(k[1]),rsEl('span',{text:k[2]})]));
    });
    close=this._panel(this.t('sec_add'),[this.t('sec_add_body'),grid],[{label:this.t('cancel'),id:'cancel'}]);
  }

  // ---------------------------------------------------------------- state
  _rooms(){return Array.isArray(this.work&&this.work.rooms)?this.work.rooms:[];}
  _dirty(){return rsJ(this.work)!==this.base;}
  _commit(c,src,key){
    const j=rsJ(c),cur=rsJ(this.work);
    if(j===cur)return;
    const now=Date.now();
    // a typing burst in one field fires every 150 ms — keep it as ONE undo step; the Properties
    // form commits on change, so only repeated changes of the same key within 800 ms merge
    const coalesce=now-this.lastCommit<800&&((src==='editor'&&this.lastSrc==='editor')||(src==='props'&&this.lastSrc==='props'&&key!=null&&key===this._lastKey));
    this._lastKey=key;
    if(!coalesce){this.undoStack.push(cur);if(this.undoStack.length>200)this.undoStack.shift();}
    this.redoStack=[];
    this.lastCommit=now;this.lastSrc=src;
    this.work=JSON.parse(j);
    this._afterChange(src);
  }
  undo(){
    if(!this.undoStack.length)return;
    this.redoStack.push(rsJ(this.work));
    this.work=JSON.parse(this.undoStack.pop());
    this.lastSrc='undo';this._afterChange('undo');
  }
  redo(){
    if(!this.redoStack.length)return;
    this.undoStack.push(rsJ(this.work));
    this.work=JSON.parse(this.redoStack.pop());
    this.lastSrc='redo';this._afterChange('redo');
  }
  _afterChange(src){
    const self0=this;
    this.multi=this.multi.filter(function(x){return!!self0._findItem(x.type,x.id);});
    if(this.sel&&!this._findItem(this.sel.type,this.sel.id))this.sel=this.multi.shift()||null;
    const n=this._rooms().length;
    if(n&&this.roomIdx>=n)this.roomIdx=n-1;
    if(!n)this.global=false;
    if(src==='canvas'){if(this._card)this._card._cfgJson=null;} // card already shows it; never skip its next setConfig
    else this._pushCanvas(src!=='editor');
    this._propsSkip=src==='props'; // the form already shows its own change — do not rebuild it under the cursor
    this._renderChrome();
  }
  _setRoom(idx,global,from){
    const n=this._rooms().length;
    if(!n)return;
    idx=Math.max(0,Math.min(idx|0,n-1));
    const gChanged=!!global!==this.global;
    this.roomIdx=idx;this.global=!!global;
    if(from!=='canvas'){
      if(gChanged)this._pushCanvas(true);
      this._canvasRoom();
    }
    this._renderChrome();
  }
  _pollHass(){
    let h=null;
    try{const ha=document.querySelector('home-assistant');h=ha&&ha.hass;}catch(_){}
    if(!h)h=(this.target.editor&&this.target.editor._hass)||(this.opts.card&&this.opts.card._hass)||null;
    if(h&&h!==this.hass)this.setHass(h);
  }
  setHass(h){
    this.hass=h;
    if(this._card)this._card.hass=this._canvasHass();
    if(this._propsPane)this._propsPane.querySelectorAll('[data-live]').forEach(function(x){if(x._rsLive)x._rsLive();}); // 8.20.0: does the condition hold now
  }

  // ---------------------------------------------------------------- chrome
  _renderChrome(){this._keepFocus(this._renderChrome0);}
  _renderChrome0(){
    const self=this,rooms=this._rooms();
    // room select
    const sel=this._roomSel;
    sel.style.display=rooms.length?'':'none';
    sel.innerHTML='';
    if(rooms.length){
      sel.appendChild(rsEl('option',{value:'global',text:'🌐 '+this.t('global')}));
      rooms.forEach(function(r,i){sel.appendChild(rsEl('option',{value:String(i),text:String(r.name||r.id||('room '+(i+1)))}));});
      sel.value=this.global?'global':String(this.roomIdx);
    }
    // outline: rooms
    const ol=this._olRooms;ol.innerHTML='';
    if(rooms.length){
      this._olHead(ol,'mdi:book-open-page-variant-outline',this.t('ol_pages'));
      const mk=function(label,icon,cur,fn){return rsEl('button',{class:'ol-item fn-nav',type:'button','aria-current':String(!!cur),onclick:fn},[rsIcon(icon),rsEl('span',{text:label})]);};
      rooms.forEach(function(r,i){
        const cur=!self.global&&i===self.roomIdx&&!self.sel&&!self.cardSel,here=!self.global&&i===self.roomIdx;
        const row=rsEl('div',{class:'ol-row'+(here?' cur':'')+(here&&!cur?' here':'')});
        const rb=mk(String(r.name||r.id||('room '+(i+1))),r.overview?'mdi:view-dashboard-outline':(r.floorplan?'mdi:floor-plan':'mdi:door'),cur,function(){self.sel=null;self.multi=[];self.cardSel=null;self._setRoom(i,false,'outline');self._app.classList.remove('show-outline');});
        rb.setAttribute('data-room',String(i));
        row.appendChild(rb);
        // 8.0.0: the actions on a line of their own under the name — beside it they wrapped the name
        const acts=rsEl('div',{class:'ol-ra'});
        if(here){
          if(i>0)acts.appendChild(rsEl('button',{class:'ol-act',type:'button','data-act':'room-up',title:self.t('room_up'),'aria-label':self.t('room_up'),onclick:function(){self.moveRoom(i,-1);}},[rsIcon('mdi:arrow-up')]));
          if(i<rooms.length-1)acts.appendChild(rsEl('button',{class:'ol-act',type:'button','data-act':'room-down',title:self.t('room_down'),'aria-label':self.t('room_down'),onclick:function(){self.moveRoom(i,1);}},[rsIcon('mdi:arrow-down')]));
          acts.appendChild(rsEl('button',{class:'ol-act',type:'button','data-act':'room-dup',title:self.t('room_dup'),'aria-label':self.t('room_dup'),onclick:function(){self.duplicateRoom(i);}},[rsIcon('mdi:content-duplicate')]));
          acts.appendChild(rsEl('button',{class:'ol-act',type:'button','data-act':'room-copy',title:self.t('room_copy'),'aria-label':self.t('room_copy'),onclick:function(){self.copyRoom(i);}},[rsIcon('mdi:content-copy')]));
          if(rooms.length>1)acts.appendChild(rsEl('button',{class:'ol-act danger',type:'button','data-act':'room-del',title:self.t('room_del'),'aria-label':self.t('room_del'),onclick:function(){self._panel(self.t('room_del_title',{r:String(r.name||r.id||'')}),[self.t('room_del_body')],[{label:self.t('room_del'),cls:'danger',id:'room-del-ok',fn:function(){self.deleteRoom(i);}},{label:self.t('cancel'),cls:'primary',id:'cancel'}]);}},[rsIcon('mdi:delete-outline')]));
        }
        ol.appendChild(row);
        if(acts.childNodes.length)ol.appendChild(acts);
      });
      const clip=this._clipboard();
      if(clip&&clip.room)ol.appendChild(rsEl('button',{class:'ol-item ol-paste',type:'button','data-act':'room-paste',onclick:function(){self.pasteRoom();}},[rsIcon('mdi:content-paste'),rsEl('span',{text:self.t('room_paste',{r:String(clip.room.name||clip.room.id||'')})})]));
      ol.appendChild(rsEl('button',{class:'ol-item ol-paste',type:'button','data-act':'add-room',title:self.t('room_add'),onclick:function(){self.addRoom();}},[rsIcon('mdi:plus'),rsEl('span',{text:self.t('room_add_btn')})]));
      if(!rooms.some(function(r){return r&&r.overview;}))ol.appendChild(rsEl('button',{class:'ol-item ol-paste',type:'button','data-act':'add-ov',title:self.t('ov_add'),onclick:function(){self.addOverview();}},[rsIcon('mdi:plus'),rsEl('span',{text:self.t('ov_add_btn')})]));
      ol.appendChild(rsEl('button',{class:'ol-item ol-paste',type:'button','data-act':'add-fp',title:self.t('fp_add'),onclick:function(){self.addFloorplan();}},[rsIcon('mdi:plus'),rsEl('span',{text:self.t('fp_add_btn')})]));
    }else{
      // a single-room card: rooms start here (7.6.0)
      this._olHead(ol,'mdi:book-open-page-variant-outline',this.t('ol_pages'));
      ol.appendChild(rsEl('button',{class:'ol-item fn-nav',type:'button','aria-current':String(!this.sel&&!this.cardSel),onclick:function(){self.sel=null;self.multi=[];self.cardSel=null;self._reselectCanvas();self._renderChrome();}},[rsIcon('mdi:door'),rsEl('span',{text:this.t('card_form')})]));
      ol.appendChild(rsEl('button',{class:'ol-item ol-paste',type:'button','data-act':'add-room',title:self.t('room_add_single'),onclick:function(){self.addRoom();}},[rsIcon('mdi:plus'),rsEl('span',{text:self.t('room_add_btn')})]));
    }
    this._renderImgHead();
    this._renderOutlineList();
    this._renderSelBar();
    this._fpChrome(); // v6.47.0: the floor plan tools (only on a floor plan page)
    this._addBtn.disabled=this._fpIdx()>=0; // a floor plan page has no elements to add — its toolbar draws rooms
    this._fpDraw();
    // undo / redo
    this._undoBtn.disabled=!this.undoStack.length;
    this._redoBtn.disabled=!this.redoStack.length;
    // status
    const dirty=this._dirty();
    this._dirtyEl.className=dirty?'dirty':'';
    this._dirtyEl.textContent=dirty?this.t('dirty'):(this._savedAt?this._savedAt:this.t('clean'));
    const tg=this.target;
    this._tgtEl.textContent=tg.kind==='editor'?this.t('tgt_editor'):(tg.kind==='dashboard'?this.t('tgt_dash',{d:tg.dashName,p:tg.where}):this.t('tgt_yaml',{r:this.t(tg.reason||'r_notfound')}));
    clearTimeout(this._vT);
    this._vT=setTimeout(function(){self._renderValidation();},120);
  }
  // the head of what is on the image: the room's name, and its weather and filter effects (7.7.0)
  _renderImgHead(){
    const self=this,box=this._olImgH;if(!box)return;
    box.innerHTML='';
    const fp=this._fpIdx()>=0,ov=!fp&&this._curRoomSpecial();
    const place=this._placeLabel(),cs0=this.cardSel;
    this._olSearch.style.display=ov?'none':'';this._olList.style.display=ov?'none':'';
    box.style.display='';
    if(ov){ // 7.7.0: the overview page's parts, one row each
      this._olHead(box,'mdi:view-dashboard-outline',this.t('ol_onpage',{r:place}));
      const ovo=(this._rooms()[this.roomIdx]||{}).overview;
      ['ov_grid','ov_status','ov_header','ov_sides','ov_dock','ov_look'].forEach(function(p){
        const P=RS_OV_ROW[p],keys=RS_SUBS.ovpage.groups.find(function(g){return g[0]===p;})[1];
        const n=ovo&&typeof ovo==='object'?keys.filter(function(k){return ovo[k]!==undefined;}).length:0;
        box.appendChild(self._olBtn({card:'ovpage:'+p,fn:P.fn,icon:P.icon,label:self.t('g_'+p),n:n,cur:!!(cs0&&!self.sel&&cs0.kind==='ovpage'&&cs0.id===p),onclick:function(){self.selectCard('ovpage',p);}}));
      });
      return;
    }
    this._olHead(box,fp?'mdi:floor-plan':'mdi:image-outline',fp?this.t('ol_onplan'):(place?this.t('ol_onimg',{r:place}):this.t('ol_onimg_s')));
    if(fp)return;
    const cs=this.cardSel,o=rsRoom(this.work,this.roomIdx,this.global)||this.work;
    const n=['base_image_conditions','weather_overlay','filter_conditions','brightness_model','tap_action'].filter(function(k){return o[k]!==undefined;}).length;
    box.appendChild(this._olBtn({card:'image',fn:'mood',icon:'mdi:weather-partly-cloudy',label:this.t('p_image'),n:n,cur:!!(cs&&!this.sel&&cs.kind==='image'),onclick:function(){self.selectCard('image');}}));
  }
  // outline: every element of the room (or Global) by type, filtered by the search box
  _renderOutlineList(){
    const self=this,box=this._olList;if(!box)return;
    box.innerHTML='';
    const q=String(this.search||'').trim().toLowerCase();
    const hit=function(type,it){
      if(!q)return true;
      const hay=[type,self.t('t_'+type),it.id,it.name,it.entity,it.icon,it.card&&it.card.entity,it.card&&it.card.type].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q)>=0;
    };
    if(this._fpIdx()>=0){this._fpOutline(box);this._applyMarks(true);return;} // v6.47.0: a floor plan page lists its rooms and doors
    let shown=0,total=0;
    RS_TYPE_ORDER.forEach(function(type){const o=rsOwner(self.work,self.roomIdx,self.global,RS_TYPES[type].key);total+=(o.list||[]).length;});
    // 7.7.0: a long list folds — each kind shows its elements when unfolded, searched or selected
    const fold=total>10&&!q;
    RS_TYPE_ORDER.forEach(function(type){
      const T=RS_TYPES[type];
      const o=rsOwner(self.work,self.roomIdx,self.global,T.key);
      const items=(o.list||[]).filter(function(it){return it&&typeof it==='object'&&hit(type,it);});
      if(!items.length)return;
      const open=!fold||self._olOpen.has(type)||self._selSet().some(function(x){return x.type===type;});
      shown+=items.length;
      const hid=self.hidden.has(type),lck=self.locked.has(type);
      const head=rsEl('div',{class:'ol-row ol-kindrow'+(hid?' hid':'')});
      head.appendChild(rsEl('button',{class:'ol-item ol-kind fn-'+RS_TYPE_FN[type],type:'button','data-kind':type,'aria-expanded':fold?String(open):null,onclick:function(){
          if(fold){if(open){self._olOpen.delete(type);if(self._selSet().some(function(x){return x.type===type;}))self.deselect();}else self._olOpen.add(type);self._renderOutlineList();return;}
          self._select(type,String(items[0].id),'outline'); // 7.6.0: the first of its kind
        }},
        [rsIcon(T.icon),rsEl('span',{text:self.t('k_'+T.key)}),o.inherited?rsEl('span',{class:'tag',text:self.t('inherited')}):null,rsEl('span',{class:'n',text:String(items.length)}),fold?rsIcon(open?'mdi:chevron-down':'mdi:chevron-right'):null]));
      if(T.canvas||type==='overlay'||type==='badge'){
        head.appendChild(rsEl('button',{class:'ol-act'+(hid?' on':''),type:'button','data-act':'hide-'+type,'aria-pressed':String(hid),title:self.t(hid?'layer_show':'layer_hide'),'aria-label':self.t(hid?'layer_show':'layer_hide'),onclick:function(){self.toggleLayer(type,'hide');}},[rsIcon(hid?'mdi:eye-off-outline':'mdi:eye-outline')]));
        if(T.canvas)head.appendChild(rsEl('button',{class:'ol-act'+(lck?' on':''),type:'button','data-act':'lock-'+type,'aria-pressed':String(lck),title:self.t(lck?'layer_unlock':'layer_lock'),'aria-label':self.t(lck?'layer_unlock':'layer_lock'),onclick:function(){self.toggleLayer(type,'lock');}},[rsIcon(lck?'mdi:lock-outline':'mdi:lock-open-variant-outline')]));
      }
      box.appendChild(head);
      if(!open){shown+=items.length;return;}
      items.forEach(function(it){
        const cur=self._isSel(type,it.id);
        const sub=rsIsWx(it)?self.t('t_weather_window'):rsIsTv(it)?self.t('t_tv_screen'):rsIsRl(it)?self.t('t_room_light'):rsSee(it)?self.t('t_'+rsSee(it).t):(it.entity||(it.card&&it.card.entity)||it.icon||'');
        box.appendChild(rsEl('button',{class:'ol-item ol-el fn-'+RS_TYPE_FN[type]+(hid?' hid':''),type:'button','data-type':type,'data-id':String(it.id),'aria-current':String(cur),onclick:function(e){if(e.shiftKey||e.ctrlKey||e.metaKey)self._toggleSel(type,String(it.id),'outline');else self._select(type,String(it.id),'outline');}},
          [rsEl('span',{class:'nm',text:String(it.id==null?'':it.id)}),sub?rsEl('span',{class:'sub',text:String(sub)}):null]));
      });
    });
    if(!shown)box.appendChild(rsEl('div',{class:'ol-empty',text:q?this.t('no_match'):this.t('no_elements')}));
    this._applyMarks(true);
  }
  _validate(){
    try{
      // + what the types cannot see (7.0.2): references that point at nothing, things without a place in the layout
      const lint=typeof RocSchema.rocLint==='function'?RocSchema.rocLint(this.work):[];
      return RocSchema.rocValidate(this.work).filter(function(x){return x.level!=='info';}).concat(lint);
    }catch(e){return[{path:'',level:'error',msg:String(e&&e.message||e)}];}
  }
  _renderValidation(){
    const f=this._validate();
    const e=f.filter(function(x){return x.level==='error';}).length,w=f.length-e;
    const b=this._vBtn;b.innerHTML='';
    if(!f.length){b.appendChild(rsEl('span',{class:'ok'},[rsIcon('mdi:check-circle-outline')]));b.appendChild(document.createTextNode(this.t('valid_ok')));}
    else{
      b.appendChild(rsEl('span',{class:e?'err':'warn'},[rsIcon('mdi:alert-circle-outline')]));
      const parts=[];if(e)parts.push(this.t('valid_err',{e:e}));if(w)parts.push(this.t('valid_warn',{w:w}));
      b.appendChild(document.createTextNode(parts.join(' · ')));
    }
    this._findings=f;
    this._applyMarks();
    // 8.5.0: what the content check would say, counted when the hands are off
    const self=this;clearTimeout(this._ccT);
    this._ccT=setTimeout(function(){
      if(!self._vBtn||!self._vBtn.isConnected)return;
      let n=0;try{n=rsContentCheck(self.work,self.hass).length;}catch(e){console.warn('[room-overlay-card] content check:',e);}
      const o=self._vBtn.querySelector('.cc-n');if(o)o.remove();
      if(n)self._vBtn.appendChild(rsEl('span',{class:'cc-n',text:' · '+self.t('cc_n',{n:n})}));
    },700);
  }


  // ---------------------------------------------------------------- keyboard
  _onKey(e){
    const path=e.composedPath?e.composedPath():[e.target];
    const tgt=path[0]||e.target;
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      // an open picker list closes first; a Properties field just gives up the focus (its change commits)
      const pk=this._sr&&this._sr.querySelector('.rs-pick.open');
      if(pk&&pk._rsClose){pk._rsClose();return;}
      if(this._propsPane&&tgt&&this._propsPane.contains(tgt)&&/^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName||'')){try{tgt.blur();}catch(_){}return;}
      if(this._layers.length){this._layers[this._layers.length-1]();return;}
      if(this._placeType){this._cancelPlace();return;}
      if(this._cutS){this._clipEnd();return;}
      if(this._zoom){this._zoomEnd();this._renderSelBar();return;}
      if(this._fpEsc())return;
      if(this.sel||this.cardSel){this.deselect();return;}
      // a slide-over panel (narrow screens only — the classes do nothing on a wide one)
      if((this._app.classList.contains('show-outline')&&this._narrow(1100))||(this._app.classList.contains('show-insp')&&this._narrow(700))){this._app.classList.remove('show-outline','show-insp');return;}
      const card=this._card;
      if(card&&card._sectionOpen&&typeof card._closeSection==='function'){card._closeSection();return;}
      this.requestClose();
      return;
    }
    const tag=(tgt&&tgt.tagName||'').toLowerCase();
    const inField=tag==='input'||tag==='textarea'||tag==='select'||!!(tgt&&tgt.isContentEditable);
    // Ctrl+Z / Y in a Properties field with nothing typed yet is the studio's undo (the browser's
    // own would only put back the text of another field, without committing it)
    if(inField&&(e.ctrlKey||e.metaKey)&&!e.altKey&&this._propsPane&&this._propsPane.contains(tgt)&&!tgt._rsDirty&&!this._layers.length){
      const kz=String(e.key||'').toLowerCase();
      if(kz==='z'||kz==='y'){e.preventDefault();e.stopPropagation();if(kz==='y'||e.shiftKey)this.redo();else this.undo();return;}
    }
    if(!inField&&!this._layers.length&&(e.key==='Delete'||e.key==='Backspace')&&!this.sel&&!e.ctrlKey&&!e.metaKey&&this._fpDel()){e.preventDefault();e.stopPropagation();return;}
    if(!inField&&!this._layers.length&&this._cutS&&(e.key==='Delete'||e.key==='Backspace'||e.key==='Enter')){e.preventDefault();e.stopPropagation();if(e.key==='Enter')this._clipEnd();else this._clipDel();return;} // 8.20.0
    if(!inField&&!this._layers.length&&e.key==='Enter'&&this._fpEnter()){e.preventDefault();e.stopPropagation();return;}
    if(!inField&&!this._layers.length&&(e.key==='Delete'||e.key==='Backspace')&&this.sel&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopPropagation();this.deleteSel();return;}
    if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
    const k=String(e.key||'').toLowerCase();
    if(k==='s'){e.preventDefault();e.stopPropagation();this.save();return;}
    if(inField||this._layers.length)return; // native undo / copy / paste inside fields
    if(k==='d'&&this.sel){e.preventDefault();e.stopPropagation();this.duplicateSel();return;}
    if(k==='a'){e.preventDefault();e.stopPropagation();this.selectAll();return;}
    if(k==='c'&&this.sel){e.preventDefault();e.stopPropagation();this.copySel();return;}
    if(k==='v'&&this._clipboard()){e.preventDefault();e.stopPropagation();this.paste();return;}
    if(k==='z'&&!e.shiftKey){e.preventDefault();e.stopPropagation();this.undo();}
    else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();e.stopPropagation();this.redo();}
  }

  // ---------------------------------------------------------------- panels
  _panel(title,body,buttons){
    const self=this;
    const layer=rsEl('div',{class:'layer'});
    const p=rsEl('div',{class:'panel',role:'dialog','aria-modal':'true','aria-label':title});
    p.appendChild(rsEl('h2',{text:title}));
    const pb=rsEl('div',{class:'pb'});
    (Array.isArray(body)?body:[body]).forEach(function(b){if(b!=null)pb.appendChild(typeof b==='string'?rsEl('p',{text:b}):b);});
    p.appendChild(pb);
    const pf=rsEl('div',{class:'pf'});
    const close=function(){
      const i=self._layers.indexOf(close);if(i>=0)self._layers.splice(i,1);layer.remove();
      // v6.47.0: the focus was on a button of the panel — keep it inside the studio (Esc, Ctrl+Z, Delete)
      try{if(!self._sr.activeElement){const h=self._sr.host;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}}catch(_){}
    };
    (buttons||[]).forEach(function(b){
      const el=rsEl('button',{class:'btn'+(b.cls?' '+b.cls:''),type:'button','data-act':b.id||null,onclick:function(){if(b.keep)b.fn&&b.fn(el);else{close();b.fn&&b.fn();}}},[b.label]);
      pf.appendChild(el);
    });
    p.appendChild(pf);
    layer.appendChild(p);
    layer.addEventListener('click',function(e){if(e.target===layer)close();});
    this._app.appendChild(layer);
    this._layers.push(close);
    const f=pf.querySelector('button.primary')||pf.querySelector('button');
    if(f)try{f.focus();}catch(_){}
    return close;
  }
  _yamlText(){return this.I.yaml.s(this.work);}
  _copy(text){
    try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(text).then(function(){return true;},function(){return false;});}catch(_){}
    return Promise.resolve(false);
  }
  _showYaml(){
    const self=this;
    const ta=rsEl('textarea',{readonly:true,spellcheck:'false'});ta.value=this._yamlText();
    this._panel(this.t('yaml_title'),[this.t('yaml_body'),ta],[
      {label:this.t('copy'),cls:'primary',keep:true,id:'copy',fn:function(btn){ta.focus();ta.select();try{document.execCommand('copy');}catch(_){}self._copy(ta.value);btn.textContent=self.t('copied');}},
      {label:this.t('close'),id:'close'},
    ]);
  }
  _showCheck(){return rsShowCheck(this);} // 8.5.0: how it is written and whether it still fits the home
  _showHistory(){
    const self=this;
    const h=rsHistLoad(this.histKey);
    let close=null;
    const body=[this.t('hist_body')];
    if(!h.length)body.push(this.t('hist_empty'));
    else{
      const ul=rsEl('ul',{class:'hl'});
      h.forEach(function(x){
        ul.appendChild(rsEl('li',null,[rsEl('span',{text:rsDate(x.t)}),rsEl('button',{class:'btn',type:'button',onclick:function(){try{self._commit(JSON.parse(x.cfg),'history');}catch(_){}if(close)close();}},[self.t('restore')])]));
      });
      body.push(ul);
    }
    close=this._panel(this.t('hist_title'),body,[{label:this.t('close'),id:'close'}]);
  }

  // ---------------------------------------------------------------- save / close
  save(opts){
    const self=this,tg=this.target;
    opts=opts||{};
    // A Properties field commits when it loses the focus: Ctrl+S while still typing used to save
    // without it and report "Saved" (7.0.2). Commit the field being edited first.
    try{
      const ae=this._sr&&this._sr.activeElement;
      if(ae&&this._propsPane&&this._propsPane.contains(ae)&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName||''))ae.dispatchEvent(new Event('change',{bubbles:true}));
    }catch(_){}
    if(tg.kind==='yaml'){this._showYaml();return Promise.resolve(false);}
    if(tg.kind==='editor'){
      if(this._dirty())this._applyToEditor();
      this.base=rsJ(this.work);
      rsHistPush(this.histKey,this.work);
      if(opts.keepOpen){this._savedAt=this.t('applied');this._renderChrome();}
      else this.close();
      return Promise.resolve(true);
    }
    // dashboard
    if(this._saving)return this._saving;
    const cfg=this.I.clone(this.work);
    const lbl=this._saveBtn.querySelector('span');
    this._saveBtn.disabled=true;if(lbl)lbl.textContent=this.t('saving');
    const done=function(){self._saveBtn.disabled=false;if(lbl)lbl.textContent=self.t('save');self._saving=null;};
    this._saving=rsSaveDashboard(tg,this.hass,cfg,!!opts.force,this.I.cfgKey).then(function(){
      done();
      self.base=rsJ(cfg);
      self._savedAt=self.t('saved_at',{t:rsTime(Date.now())});
      rsHistPush(self.histKey,cfg);
      self._renderChrome();
      if(opts.close)self.close();
      return true;
    },function(err){
      done();
      if(err&&err.conflict){
        self._panel(self.t('conflict_title'),[self.t('conflict_body')],[
          {label:self.t('overwrite'),cls:'danger',id:'overwrite',fn:function(){self.save({force:true,close:opts.close});}},
          {label:self.t('copy_yaml'),id:'yaml',fn:function(){self._showYaml();}},
          {label:self.t('cancel'),cls:'primary',id:'cancel'},
        ]);
      }else{
        self._panel(self.t('save_failed',{m:(err&&(err.message||err.code))||String(err)}),[],[
          {label:self.t('copy_yaml'),id:'yaml',fn:function(){self._showYaml();}},{label:self.t('close'),cls:'primary',id:'close'}]);
      }
      return false;
    });
    return this._saving;
  }
  _applyToEditor(){
    const ed=this.target.editor,I=this.I;
    ed._editRoomIdx=this.roomIdx;ed._editGlobal=this.global;
    ed._config=I.migrate(I.clone(this.work));
    ed._render();
    ed._fire(ed._config); // the editor's own config-changed → HA's dialog (and its history: the HA editor's Undo reverts the whole studio session)
  }
  requestClose(){
    const self=this;
    if(!this._dirty()){this.close();return;}
    if(this._layers.length)return;
    const tk=this.target.kind;
    const btns=[];
    if(tk==='editor')btns.push({label:this.t('apply'),cls:'primary',id:'apply',fn:function(){self.save();}});
    if(tk==='dashboard')btns.push({label:this.t('save'),cls:'primary',id:'save',fn:function(){self.save({close:true});}});
    btns.push({label:this.t('discard'),cls:'danger',id:'discard',fn:function(){self.close();}});
    btns.push({label:this.t('keep'),id:'keep'});
    this._panel(this.t('guard_title'),[this.t('guard_body')],btns);
  }
  close(){
    this._teardown();
    if(RocStudio.current===this)RocStudio.current=null;
  }
  _teardown(){
    if(this._cutS){clearInterval(this._cutS.iv);this._cutS=null;}
    this._timers.forEach(function(t){clearInterval(t);});this._timers=[];
    clearTimeout(this._pcT);clearTimeout(this._vT);
    if(this._ro)try{this._ro.disconnect();}catch(_){}
    if(this._bu)window.removeEventListener('beforeunload',this._bu);
    if(this.C)this.C._rocStudioOpen=false;
    const d=this._dlg;
    if(d){try{if(d.open&&typeof d.close==='function')d.close();}catch(_){}d.remove();}
    if(this._card){this._card._rocSink=null;this._card._rocRoomSink=null;this._card._rocSelSink=null;}
    this._card=null;
  }
}
// ---- New-card wizard (Phase 4c, v6.46.0, V7_PLAN §5.7) --------------------------------------
// Builds a card from what Home Assistant already knows: one room per area (name, icon, picture,
// aliases), the area's lights as light controls, its devices as icons to arrange later, the
// editor's section recipes, the nav and an optional overview page. Nothing is invented: every id,
// name, icon and picture comes from the area / entity registries or from the editor's own
// defaults. On an existing card the same wizard adds rooms for the areas it does not have yet.
//
// rsWizBuild(state, base, I, recipes) is pure (tested on its own): state is the wizard's answers,
// base the current config. The result replaces a fresh (placeholder) card, or extends an existing
// one — every key it does not touch stays as it was (KEEP).

const RS_WIZ_STEPS=['rooms','images','contents','nav','review'];
// slug for a room id — the same rule as the editor's "Create a room for each area"
function rsSlug(s){return String(s||'room').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'room';}
// the areas of Home Assistant, by floor (level), each with its usable entities
function rsWizAreas(hass){
  const areas=(hass&&hass.areas)||{},floors=(hass&&hass.floors)||{},ents=(hass&&hass.entities)||{},devs=(hass&&hass.devices)||{},st=(hass&&hass.states)||{};
  const byArea={};
  Object.keys(ents).forEach(function(eid){
    const e=ents[eid]||{};
    if(e.hidden||e.entity_category||!st[eid])return;   // diagnostics / config entities and hidden ones are not room devices
    const a=e.area_id||(e.device_id&&devs[e.device_id]&&devs[e.device_id].area_id);
    if(!a)return;
    (byArea[a]=byArea[a]||[]).push({id:eid,dom:eid.split('.')[0],name:(st[eid].attributes&&st[eid].attributes.friendly_name)||eid});
  });
  return Object.keys(areas).map(function(id){
    const a=areas[id]||{},f=a.floor_id&&floors[a.floor_id];
    return{area:id,name:String(a.name||id),icon:a.icon||null,picture:a.picture||null,aliases:Array.isArray(a.aliases)?a.aliases.filter(Boolean):[],
      floor:f?String(f.name||f.floor_id):'',level:f&&typeof f.level==='number'?f.level:(f?0:999),ents:(byArea[id]||[]).sort(function(x,y){return x.id.localeCompare(y.id);})};
  }).sort(function(x,y){return x.level-y.level||x.floor.localeCompare(y.floor)||x.name.localeCompare(y.name);});
}
// is this area already a room of the card (by id, name or area_match)?
function rsWizHasArea(cfg,a){
  const rooms=Array.isArray(cfg&&cfg.rooms)?cfg.rooms:[];
  const keys=[a.area,a.name].concat(a.aliases).map(function(x){return String(x).toLowerCase();});
  return rooms.some(function(r){
    if(!r)return false;
    const rk=[r.id,r.name].concat(Array.isArray(r.area_match)?r.area_match:(r.area_match?[r.area_match]:[])).filter(function(x){return x!=null;}).map(function(x){return String(x).toLowerCase();});
    return rk.some(function(x){return keys.indexOf(x)>=0;});
  });
}
function rsWizBuild(st,base,I,recipes){
  const fresh=!!st.fresh;
  const c=fresh?(function(){
    // a placeholder card: keep only what identifies it on the dashboard and its frame
    const o={};['type','card_id','grid_options','view_layout','card_mod','layout','aspect_ratio','border_radius'].forEach(function(k){if(base[k]!==undefined)o[k]=JSON.parse(rsJ(base[k]));});
    if(!o.type)o.type='custom:room-overlay-card';
    return o;
  })():JSON.parse(rsJ(base));
  const domIcon=(I&&I.domainIcon)||{};
  const stub=I&&I.stubImg;
  const iconDef=RS_TYPES.icon.def;
  // one room's own keys from an answer
  const roomBody=function(r,taken){
    const o={};
    if(r.image)o.base_image=r.image;
    if(r.camera)o.base_camera=r.camera;
    if(st.lights){
      const ls=(r.ents||[]).filter(function(e){return e.dom==='light';}).map(function(e){return e.id;});
      if(ls.length)o.light_controls={entities:ls};
    }
    if(st.icons){
      const icons=[];let col=0,row=0;
      (r.ents||[]).forEach(function(e){
        if(!domIcon[e.dom])return;   // the domains the card has an icon for (ROC_DOMAIN_ICON)
        const id=rsUniqueId(icons.concat(taken||[]),'icon_',e.id.replace(/[^A-Za-z0-9_-]/g,'_'));
        icons.push({id:id,entity:e.id,icon:domIcon[e.dom],top:rsPct(6+row*12),left:rsPct(6+col*12),size:iconDef.size});
        col++;if(col>=7){col=0;row++;}
      });
      if(icons.length)o.icons=icons;
    }
    return o;
  };
  const chosen=(st.rooms||[]).filter(function(r){return r.on!==false;});
  if(st.mode==='single'){
    const r=chosen[0]||{};
    const o=roomBody(r);
    if(!o.base_image&&!o.base_camera&&!c.base_image&&!c.base_camera&&stub)o.base_image=stub;
    Object.keys(o).forEach(function(k){c[k]=o[k];});
  }else{
    // an existing single-room card becomes the first room (same move as the editor's "convert")
    if(!Array.isArray(c.rooms)||!c.rooms.length){
      const had=(I&&I.ROOM_KEYS||[]).some(function(k){return c[k]!==undefined&&!(k==='base_image'&&I.isStubImg&&I.isStubImg(c[k]));});
      c.rooms=[];
      if(!fresh&&had){
        const first={id:'room_1',name:'Room 1'};
        (I.ROOM_KEYS||[]).forEach(function(k){if(c[k]!==undefined){first[k]=c[k];delete c[k];}});
        c.rooms.push(first);
      }
    }
    if(st.overview&&!c.rooms.some(function(r){return r&&r.overview;}))
      c.rooms.unshift({id:rsUniqueId(c.rooms,'overview','overview'),name:st.overviewName||'Overview',icon:'mdi:view-dashboard-outline',overview:true});
    chosen.forEach(function(r){
      const id=rsUniqueId(c.rooms,'room_',/^[a-z0-9_]+$/.test(r.area||'')?r.area:rsSlug(r.name));
      const room={id:id,name:String(r.name||id)};
      if(r.icon)room.icon=r.icon;
      if(r.aliases&&r.aliases.length)room.area_match=r.aliases.slice();
      Object.assign(room,roomBody(r));
      c.rooms.push(room);
    });
    // a room without a picture or camera falls back to the shared image: the placeholder sketch
    const bare=c.rooms.some(function(r){return r&&!r.overview&&!r.base_image&&!r.base_camera;});
    if(bare&&!c.base_image&&!c.base_camera&&stub)c.base_image=stub;
    if(fresh||!c.nav){
      const nav=Object.assign({},c.nav||{});
      if(st.navStyle)nav.style=st.navStyle;
      if(st.navPos)nav.position=st.navPos;
      if(Object.keys(nav).length)c.nav=nav;
    }
    if(st.roomEntity)c.room_entity=st.roomEntity;
  }
  (st.sections||[]).forEach(function(kind){
    const def=recipes&&recipes[kind];if(!def)return;
    if(!Array.isArray(c.sections))c.sections=[];
    c.sections.push(Object.assign({id:rsUniqueId(c.sections,'section_',kind)},JSON.parse(rsJ(def))));
  });
  return c;
}

// ---- the wizard UI ---------------------------------------------------------------------------
// recipes offered: the studio's list (rsRecipe); a recipe that
// auto-fills from a domain is offered only when Home Assistant has entities of that domain
const RS_WIZ_RECIPES=[['appliances','mdi:washing-machine','Appliances'],['cleaning','mdi:robot-vacuum','Cleaning'],['media','mdi:cast','Media'],['heating','mdi:radiator','Heating'],
  ['covers','mdi:window-shutter','Covers'],['electricity','mdi:flash','Electricity'],['weather','mdi:weather-partly-cloudy','Weather']];
function rsUploadImage(hass,file){
  if(!hass||typeof hass.fetchWithAuth!=='function')return Promise.reject(new Error('no upload'));
  const fd=new FormData();fd.append('file',file);
  // Home Assistant's own image store (what area pictures use); served without auth
  return hass.fetchWithAuth('/api/image/upload',{method:'POST',body:fd}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(j){if(!j||!j.id)throw new Error('no id');return'/api/image/serve/'+j.id+'/original';});
}
RocStudio.prototype._wizRecipes=function(){
  const out={};
  RS_WIZ_RECIPES.forEach(function(k){const d=rsRecipe(k[0]);if(d)out[k[0]]=d;});
  return out;
};
RocStudio.prototype.openWizard=function(opts){
  opts=opts||{};
  if(this._wiz)return;
  const self=this,I=this.I;
  const fresh=opts.fresh!=null?!!opts.fresh:!!(I.isStubCfg&&I.isStubCfg(this.work));
  const areas=rsWizAreas(this.hass);
  const recipes=this._wizRecipes();
  const doms=new Set(Object.keys((this.hass&&this.hass.states)||{}).map(function(e){return e.split('.')[0];}));
  const st={fresh:fresh,mode:'rooms',step:0,lights:true,icons:false,sections:[],navStyle:fresh?'thumbnails':null,navPos:fresh?'bottom':null,overview:false,roomEntity:null,
    rooms:areas.map(function(a){const has=!fresh&&rsWizHasArea(self.work,a);
      return{area:a.area,name:a.name,icon:a.icon,image:a.picture||'',camera:'',aliases:a.aliases,ents:a.ents,floor:a.floor,on:!has,has:has};})};
  if(!st.rooms.length)st.rooms.push({name:this.t('wiz_room_n',{n:1}),image:'',camera:'',ents:[],on:true,manual:true});
  this._wiz=st;
  const layer=rsEl('div',{class:'layer wiz-layer'});
  const p=rsEl('div',{class:'panel wiz',role:'dialog','aria-modal':'true','aria-label':this.t('wiz_title')});
  const head=rsEl('div',{class:'wiz-head'});
  const body=rsEl('div',{class:'wiz-body'});
  const foot=rsEl('div',{class:'pf wiz-foot'});
  p.appendChild(head);p.appendChild(body);p.appendChild(foot);layer.appendChild(p);
  const close=function(){const i=self._layers.indexOf(close);if(i>=0)self._layers.splice(i,1);layer.remove();self._wiz=null;};
  st.close=close;
  const steps=function(){return RS_WIZ_STEPS.filter(function(s){return!(s==='nav'&&(st.mode==='single'||!fresh));});};
  const btn=function(label,cls,act,fn,dis){return rsEl('button',{class:'btn'+(cls?' '+cls:''),type:'button','data-act':act,disabled:dis?true:null,onclick:fn},[label]);};
  const chosen=function(){return st.rooms.filter(function(r){return r.on;});};
  const render=function(){
    const ss=steps();if(st.step>=ss.length)st.step=ss.length-1;
    const step=ss[st.step];
    head.innerHTML='';
    head.appendChild(rsEl('h2',null,[rsIcon('mdi:auto-fix'),rsEl('span',{text:self.t(fresh?'wiz_title':'wiz_title_add')})]));
    const dots=rsEl('div',{class:'wiz-steps'});
    ss.forEach(function(s,i){dots.appendChild(rsEl('span',{class:'wiz-step'+(i===st.step?' cur':'')+(i<st.step?' done':''),'data-step':s,text:(i+1)+' '+self.t('wiz_s_'+s)}));});
    head.appendChild(dots);
    body.innerHTML='';
    self['_wiz_'+step](body,st,{areas:areas,recipes:recipes,doms:doms,fresh:fresh,render:render,chosen:chosen});
    foot.innerHTML='';
    foot.appendChild(btn(self.t('cancel'),'','wiz-cancel',close));
    foot.appendChild(rsEl('span',{class:'sp'}));
    if(st.step>0)foot.appendChild(btn(self.t('wiz_back'),'','wiz-back',function(){st.step--;render();}));
    const n=chosen().length;
    if(step==='review')foot.appendChild(btn(self.t(fresh?'wiz_create':'wiz_add'),'primary','wiz-create',function(){self._wizFinish(st,recipes);}));
    else foot.appendChild(btn(self.t('wiz_next'),'primary','wiz-next',function(){st.step++;render();},step==='rooms'&&!n&&!st.sections.length&&st.mode!=='single'&&fresh));
    st.render=render;
  };
  render();
  this._app.appendChild(layer);
  this._layers.push(close);
};
// step 1 — which rooms: one per area (by floor), or one room only
RocStudio.prototype._wiz_rooms=function(body,st,o){
  const self=this;
  if(o.fresh){
    const seg=rsEl('div',{class:'seg wiz-mode',role:'group'});
    [['rooms','wiz_mode_rooms'],['single','wiz_mode_single']].forEach(function(m){
      seg.appendChild(rsEl('button',{type:'button','data-mode':m[0],'aria-pressed':String(st.mode===m[0]),onclick:function(){st.mode=m[0];o.render();}},[self.t(m[1])]));
    });
    body.appendChild(seg);
  }
  if(st.mode==='single'){
    body.appendChild(rsEl('p',{text:this.t('wiz_single_body')}));
    const list=rsEl('div',{class:'wiz-list'});
    st.rooms.forEach(function(r,i){
      list.appendChild(rsEl('label',{class:'wiz-row'},[rsEl('input',{type:'radio',name:'wiz-single',checked:r.on&&st.rooms.findIndex(function(x){return x.on;})===i?true:null,onchange:function(){st.rooms.forEach(function(x,j){x.on=j===i;});}}),
        rsIcon(r.icon||'mdi:door'),rsEl('span',{class:'nm',text:r.name}),rsEl('span',{class:'sub',text:r.manual?'':self.t('wiz_n_dev',{n:r.ents.length})})]));
    });
    // radio semantics: exactly one room
    if(st.rooms.filter(function(x){return x.on;}).length!==1){st.rooms.forEach(function(x,j){x.on=j===0;});o.render();return;}
    body.appendChild(list);
    return;
  }
  body.appendChild(rsEl('p',{text:this.t(o.areas.length?(o.fresh?'wiz_rooms_body':'wiz_rooms_add_body'):'wiz_no_areas')}));
  const tools=rsEl('div',{class:'wiz-tools'},[
    rsEl('button',{class:'btn sm',type:'button','data-act':'wiz-all',onclick:function(){st.rooms.forEach(function(r){if(!r.has)r.on=true;});o.render();}},[this.t('wiz_all')]),
    rsEl('button',{class:'btn sm',type:'button','data-act':'wiz-none',onclick:function(){st.rooms.forEach(function(r){r.on=false;});o.render();}},[this.t('wiz_none')]),
  ]);
  body.appendChild(tools);
  const list=rsEl('div',{class:'wiz-list'});
  let floor=null;
  st.rooms.forEach(function(r){
    if(!r.manual&&r.floor!==floor){floor=r.floor;if(floor)list.appendChild(rsEl('div',{class:'wiz-floor',text:floor}));}
    const cb=rsEl('input',{type:'checkbox','data-area':r.area||'',disabled:r.has?true:null,onchange:function(){r.on=cb.checked;o.render();}});cb.checked=!!r.on;
    const row=rsEl('label',{class:'wiz-row'+(r.has?' has':'')},[cb,rsIcon(r.icon||'mdi:door')]);
    if(r.manual){
      const nm=rsEl('input',{type:'text',class:'pf-in','data-act':'wiz-manual-name',value:r.name,onchange:function(){r.name=nm.value.trim()||r.name;}});
      row.appendChild(nm);
    }else row.appendChild(rsEl('span',{class:'nm',text:r.name}));
    row.appendChild(rsEl('span',{class:'sub',text:r.has?self.t('wiz_has'):(r.manual?'':self.t('wiz_n_dev',{n:r.ents.length}))}));
    if(r.image)row.appendChild(rsEl('span',{class:'pf-thumb wiz-th',style:'background-image:url("'+String(r.image).replace(/"/g,'%22')+'")'}));
    list.appendChild(row);
  });
  body.appendChild(list);
  body.appendChild(rsEl('button',{class:'pf-add',type:'button','data-act':'wiz-add-room',onclick:function(){st.rooms.push({name:self.t('wiz_room_n',{n:st.rooms.filter(function(x){return x.manual;}).length+1}),image:'',camera:'',ents:[],on:true,manual:true});o.render();}},[rsIcon('mdi:plus'),rsEl('span',{text:this.t('wiz_add_room')})]));
};
// step 2 — a picture (or a camera) for each room
RocStudio.prototype._wiz_images=function(body,st,o){
  const self=this;
  body.appendChild(rsEl('p',{text:this.t('wiz_images_body')}));
  const canUp=!!(this.hass&&typeof this.hass.fetchWithAuth==='function');
  const ctx={t:function(k,v){return self.t(k,v);},get hass(){return self.hass;}};
  o.chosen().forEach(function(r){
    const row=rsEl('div',{class:'wiz-img','data-room':r.area||r.name});
    const th=rsEl('div',{class:'pf-thumb wiz-big'});
    const setTh=function(){th.style.backgroundImage=r.image?'url("'+String(r.image).replace(/"/g,'%22')+'")':'';th.classList.toggle('cam',!r.image&&!!r.camera);};
    setTh();
    const col=rsEl('div',{class:'wiz-imgcol'});
    const nm=rsEl('input',{type:'text',class:'pf-in','data-act':'wiz-name',value:r.name,onchange:function(){r.name=nm.value.trim()||r.name;}});
    col.appendChild(rsEl('div',{class:'wiz-nmrow'},[rsIcon(r.icon||'mdi:door'),nm]));
    const url=rsEl('input',{type:'text',class:'pf-in','data-act':'wiz-image',placeholder:'/local/'+(/^[a-z0-9_]+$/.test(r.area||'')?r.area:rsSlug(r.name))+'.webp',value:r.image||'',onchange:function(){r.image=url.value.trim();setTh();}});
    const line=rsEl('div',{class:'wiz-urlrow'},[url]);
    const msg=rsEl('span',{class:'pf-sub'});
    if(canUp){
      rsPicButton({t:function(k,v){return self.t(k,v);},hass:self.hass,I:self.I,msg:msg,act:'wiz-upload',onUrl:function(u){r.image=u;url.value=u;setTh();}}).forEach(function(x){line.appendChild(x);});
    }
    col.appendChild(line);
    const cam=rsEntityInput(ctx,r.camera,['camera'],function(v){r.camera=v||'';setTh();},self.t('wiz_camera_ph'));
    cam.classList.add('wiz-cam');
    col.appendChild(cam);
    col.appendChild(msg);
    row.appendChild(th);row.appendChild(col);
    body.appendChild(row);
  });
  body.appendChild(rsEl('p',{class:'pf-note',text:this.t('wiz_images_note')}));
};
// step 3 — what goes into the rooms and the card
RocStudio.prototype._wiz_contents=function(body,st,o){
  const self=this;
  const ch=o.chosen();
  const nL=ch.reduce(function(a,r){return a+r.ents.filter(function(e){return e.dom==='light';}).length;},0);
  const domIcon=this.I.domainIcon||{};
  const nD=ch.reduce(function(a,r){return a+r.ents.filter(function(e){return!!domIcon[e.dom];}).length;},0);
  const opt=function(key,label,sub,act){
    const cb=rsEl('input',{type:'checkbox','data-act':act,onchange:function(){st[key]=cb.checked;}});cb.checked=!!st[key];
    return rsEl('label',{class:'wiz-row wiz-opt'},[cb,rsEl('span',{class:'nm',text:label}),rsEl('span',{class:'sub',text:sub})]);
  };
  body.appendChild(rsEl('h3',{text:this.t('wiz_c_rooms')}));
  body.appendChild(opt('lights',this.t('wiz_lights'),this.t('wiz_found',{n:nL}),'wiz-lights'));
  body.appendChild(opt('icons',this.t('wiz_icons'),this.t('wiz_found',{n:nD}),'wiz-icons'));
  body.appendChild(rsEl('h3',{text:this.t('wiz_c_sections')}));
  body.appendChild(rsEl('p',{text:this.t('wiz_sections_body')}));
  const grid=rsEl('div',{class:'wiz-recipes'});
  RS_WIZ_RECIPES.forEach(function(k){
    const def=o.recipes[k[0]];
    const ok=!!def&&(!def.domain||o.doms.has(def.domain));
    const cb=rsEl('input',{type:'checkbox','data-recipe':k[0],disabled:ok?null:true,onchange:function(){
      st.sections=st.sections.filter(function(x){return x!==k[0];});if(cb.checked)st.sections.push(k[0]);
    }});cb.checked=ok&&st.sections.indexOf(k[0])>=0;
    grid.appendChild(rsEl('label',{class:'wiz-row wiz-recipe'+(ok?'':' off'),title:ok?null:self.t(def?'wiz_recipe_none':'sec_needs')},[cb,rsIcon(k[1]),rsEl('span',{class:'nm',text:k[2]})]));
  });
  body.appendChild(grid);
};
// step 4 — navigation, overview page, presence (a new multi-room card)
RocStudio.prototype._wiz_nav=function(body,st,o){
  const self=this,S=RocSchema.ROC_SCHEMA;
  const sel=function(key,enumT,act){
    const s=rsEl('select',{class:'pf-in','data-act':act,onchange:function(){st[key]=s.value||null;}});
    enumT.slice(5).split('|').forEach(function(v){s.appendChild(rsEl('option',{value:v,text:v}));});
    s.value=st[key]||'';return s;
  };
  body.appendChild(rsEl('p',{text:this.t('wiz_nav_body')}));
  const g=rsEl('div',{class:'pf-grid'});
  const f=function(label,w){const b=rsEl('div',{class:'pf-field'});b.appendChild(rsEl('label',{class:'pf-l',text:label}));b.appendChild(w);return b;};
  g.appendChild(f(this.t('wiz_nav_style'),sel('navStyle',S.nav.keys.style.t,'wiz-nav-style')));
  g.appendChild(f(this.t('wiz_nav_pos'),sel('navPos',S.nav.keys.position.t,'wiz-nav-pos')));
  body.appendChild(g);
  const ov=rsEl('input',{type:'checkbox','data-act':'wiz-overview',onchange:function(){st.overview=ov.checked;}});ov.checked=!!st.overview;
  body.appendChild(rsEl('label',{class:'wiz-row wiz-opt'},[ov,rsEl('span',{class:'nm',text:this.t('wiz_overview')}),rsEl('span',{class:'sub',text:this.t('wiz_overview_sub')})]));
  const ctx={t:function(k,v){return self.t(k,v);},get hass(){return self.hass;}};
  const pe=rsEntityInput(ctx,st.roomEntity,['sensor','input_select','select'],function(v){st.roomEntity=v||null;},'sensor.current_room');
  body.appendChild(f(this.t('wiz_presence'),pe));
  body.appendChild(rsEl('p',{class:'pf-note',text:this.t('wiz_presence_note')}));
};
// step 5 — what will be created, and the YAML
RocStudio.prototype._wiz_review=function(body,st,o){
  const c=rsWizBuild(st,this.work,this.I,o.recipes);
  st.preview=c;
  const ul=rsEl('ul',{class:'wiz-sum'});
  const li=function(t){ul.appendChild(rsEl('li',{text:t}));};
  const rooms=Array.isArray(c.rooms)?c.rooms:[];
  if(st.mode==='single')li(this.t('wiz_sum_single'));
  else li(this.t('wiz_sum_rooms',{n:rooms.length,names:rooms.map(function(r){return r.name||r.id;}).join(', ')}));
  const all=[c].concat(rooms);
  const nLc=all.filter(function(r){return r&&r.light_controls;}).length,nIc=all.reduce(function(a,r){return a+((r&&r.icons)||[]).length;},0);
  if(st.lights&&nLc)li(this.t('wiz_sum_lights',{n:nLc}));
  if(st.icons&&nIc)li(this.t('wiz_sum_icons',{n:nIc}));
  if(st.sections.length)li(this.t('wiz_sum_sections',{s:st.sections.join(', ')}));
  if(c.base_image&&this.I.isStubImg&&this.I.isStubImg(c.base_image))li(this.t('wiz_sum_stub'));
  body.appendChild(ul);
  const ta=rsEl('textarea',{readonly:true,spellcheck:'false',class:'wiz-yaml'});ta.value=this.I.yaml.s(c);
  body.appendChild(ta);
  body.appendChild(rsEl('p',{class:'pf-note',text:this.t(st.fresh?'wiz_review_note':'wiz_review_note_add')}));
};
RocStudio.prototype._wizFinish=function(st,recipes){
  const c=rsWizBuild(st,this.work,this.I,recipes);
  st.close();
  this.sel=null;this.multi=[];this.cardSel=null;
  this._commit(c,'wizard');
  const rooms=this._rooms();
  if(rooms.length){
    const i=rooms.findIndex(function(r){return r&&!r.overview;});
    this._setRoom(Math.max(0,i),false,'wizard');
  }
  this._syncProps(true);
};
// ---- Floor plan editing (v6.47.0, V7_PLAN §6.3) ------------------------------------------------
// When the room shown is a floor plan page, the canvas edits its geometry: select / move rooms,
// drag, add (edge midpoint) and delete corners, draw rooms as rectangles or polygons, place and
// slide doors along walls. Geometry comes from AnyVac (import), a drawing, or a traced image.
// Everything is plan metres in `floorplan.rooms[].polygon`; the renderer (room-overlay-card-
// floorplan.js) draws it and lends its projection, so editing works in every projection.
const RS_FP_TOOLS=[['select','mdi:cursor-default-outline'],['rect','mdi:vector-rectangle'],['poly','mdi:vector-polygon'],['door','mdi:door'],['window','mdi:window-closed-variant'],['marker','mdi:map-marker-plus'],['manifold','mdi:pipe-valve'],['pass','mdi:wall']];
const RS_FP_ACCENT='#03a9f4';
function rsFpR(v){return Math.round(v*100)/100;}
function rsFpNorm(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'');}
// AnyVac map sensors: schema_version ≥ 3 with a home frame and rooms (V7_PLAN §7a)
function rsFpSensors(hass){
  const S=(hass&&hass.states)||{};
  return Object.keys(S).filter(function(id){
    const a=S[id]&&S[id].attributes||{};
    return id.indexOf('sensor.')===0&&Number(a.schema_version)>=3&&a.home_frame&&typeof a.home_frame==='object'&&Array.isArray(a.rooms);
  }).sort();
}
// The Home Assistant area of a card room: its id, else an area_match entry (id, name or alias).
function rsFpArea(hass,room){
  const A=(hass&&hass.areas)||{};if(!room)return null;
  if(room.id!=null&&A[room.id])return A[room.id];
  const cands=[room.id,room.name].concat(Array.isArray(room.area_match)?room.area_match:(room.area_match?[room.area_match]:[])).map(rsFpNorm).filter(Boolean);
  for(const k in A){
    const a=A[k],names=[k,a.name].concat(a.aliases||[]).map(rsFpNorm);
    if(cands.some(function(c){return names.indexOf(c)>=0;}))return Object.assign({area_id:k},a);
  }
  return null;
}
function rsFpEntArea(hass,eid){
  const E=(hass&&hass.entities)||{},D=(hass&&hass.devices)||{};const e=E[eid];if(!e)return null;
  return e.area_id||(e.device_id&&D[e.device_id]&&D[e.device_id].area_id)||null;
}
// What a plan room shows, taken from the card room it is linked to: its light controls (the
// lights the user already picked), the area's heating thermostat (a climate that can `heat`),
// temperature / humidity sensors the card's nav chips already use for that room ({room}), else
// the area's own. Nothing is invented: every id comes from the config or from Home Assistant.
function rsFpEntities(hass,cAll,room){
  const S=(hass&&hass.states)||{},E=(hass&&hass.entities)||{},out={};
  const lc=room&&room.light_controls;
  const lcl=lc&&Array.isArray(lc.entities)?lc.entities:(Array.isArray(lc)?lc:[]);
  let lights=lcl.map(function(x){return typeof x==='string'?x:(x&&x.entity);}).filter(function(x){return x&&/^(light|switch)\./.test(x);});
  const area=rsFpArea(hass,room),aid=area&&(area.area_id||Object.keys(hass.areas||{}).find(function(k){return hass.areas[k]===area;}));
  const inArea=function(dom){
    if(!aid)return[];
    return Object.keys(S).filter(function(id){
      if(id.split('.')[0]!==dom)return false;
      const r=E[id];if(r&&(r.hidden||r.entity_category))return false;
      return rsFpEntArea(hass,id)===aid;
    });
  };
  if(!lights.length){
    const ls=inArea('light');const groups=ls.filter(function(id){const a=S[id].attributes||{};return Array.isArray(a.entity_id)&&a.entity_id.length>1;});
    lights=(groups.length?groups:ls).slice(0,4);
  }
  if(lights.length)out.lights=lights.length===1?lights[0]:lights;
  const clim=inArea('climate').filter(function(id){const m=(S[id].attributes||{}).hvac_modes;return Array.isArray(m)&&m.indexOf('heat')>=0;});
  if(clim.length)out.climate=clim[0];
  const dc=function(id){return S[id]&&(S[id].attributes||{}).device_class;};
  const chips=(cAll&&cAll.nav&&Array.isArray(cAll.nav.chips))?cAll.nav.chips:[];
  chips.forEach(function(ch){
    const t=ch&&typeof ch==='object'?ch.entity:ch;if(typeof t!=='string'||t.indexOf('{room}')<0||!room||room.id==null)return;
    const id=t.replace(/\{room\}/g,String(room.id));
    if(!S[id])return;
    if(dc(id)==='temperature'&&!out.temperature)out.temperature=id;
    if(dc(id)==='humidity'&&!out.humidity)out.humidity=id;
  });
  if(!out.temperature&&!(out.climate&&isFinite(Number((S[out.climate].attributes||{}).current_temperature)))){const t=inArea('sensor').filter(function(id){return dc(id)==='temperature';});if(t.length)out.temperature=t[0];}
  if(!out.humidity){const h=inArea('sensor').filter(function(id){return dc(id)==='humidity';});if(h.length)out.humidity=h[0];}
  // v6.48.0: media players — the ones the room's own config uses, else the area's
  const mp=[];
  JSON.stringify(room||{}).replace(/media_player\.[a-z0-9_]+/g,function(m){if(S[m]&&mp.indexOf(m)<0)mp.push(m);return m;});
  const media=(mp.length?mp:inArea('media_player')).slice(0,3);
  if(media.length)out.media=media.length===1?media[0]:media;
  return out;
}
// v6.49.0: a new window's sensor (device_class window) and blind (a cover), from the Home Assistant
// area of the plan room the wall belongs to — ones not used by another opening of the plan. Doors
// get nothing: appliance doors (dishwasher, oven, fridge, washer) are device_class door too and sit
// in the same areas, so a guess would usually be wrong. Nothing found → nothing set.
function rsFpOpeningGuess(hass,cAll,fp,ri,type){
  const S=(hass&&hass.states)||{},E=(hass&&hass.entities)||{},out={};
  const pr=fp&&Array.isArray(fp.rooms)?fp.rooms[ri]:null;if(!pr||type!=='window')return out;
  const cr=pr.room!=null?((cAll&&cAll.rooms)||[]).find(function(x){return x&&String(x.id)===String(pr.room);}):null;
  const area=rsFpArea(hass,cr||{name:pr.name});
  const aid=area&&(area.area_id||Object.keys((hass&&hass.areas)||{}).find(function(k){return hass.areas[k]===area;}));
  if(!aid)return out;
  const used=new Set();(fp.openings||[]).forEach(function(o){if(o&&o.entity)used.add(o.entity);if(o&&o.cover)used.add(o.cover);});
  const pick=function(dom,ok){
    return Object.keys(S).sort().find(function(id){
      if(id.split('.')[0]!==dom||used.has(id))return false;
      const r=E[id];if(r&&(r.hidden||r.entity_category))return false;
      return rsFpEntArea(hass,id)===aid&&ok((S[id].attributes||{}));
    });
  };
  const c=pick('binary_sensor',function(a){return a.device_class==='window';});
  if(c)out.entity=c;
  const cv=pick('cover',function(a){return!a.device_class||['blind','shade','shutter','curtain','awning'].indexOf(a.device_class)>=0;});
  if(cv)out.cover=cv;
  return out;
}
function rsFpPageRooms(cAll){return(Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[]).map(function(r,i){return{r:r,i:i};}).filter(function(x){return x.r&&!x.r.overview&&!x.r.floorplan;});}
// The card room an AnyVac room most likely is: its area (A5), else the names (id, name, the
// overview tile's name, area_match, the area's name and aliases), compared without case,
// accents and separators ("Living room" = living_room).
function rsFpAutoLink(hass,cAll,vr){
  const rooms=rsFpPageRooms(cAll);
  if(vr.area_id){const m=rooms.find(function(x){const a=rsFpArea(hass,x.r);return a&&(a.area_id===vr.area_id||x.r.id===vr.area_id);});if(m)return String(m.r.id);}
  const n=rsFpNorm(vr.name);if(!n)return'';
  const m=rooms.find(function(x){
    const r=x.r,a=rsFpArea(hass,r);
    const names=[r.id,r.name,r.overview_tile&&r.overview_tile.name].concat(Array.isArray(r.area_match)?r.area_match:(r.area_match?[r.area_match]:[])).concat(a?[a.name].concat(a.aliases||[]):[]);
    return names.some(function(v){return rsFpNorm(v)===n;});
  });
  return m&&m.r.id!=null?String(m.r.id):'';
}
// AnyVac → floorplan (pure; the import panel and the tests use it).
// st: the sensor's state object; o: {links: {home_room_id: card room id | '' (plan only) | null
// (skip)}, clean, doors, entities, today}; prev: the current floorplan block (re-import keeps
// every room's own settings and only replaces its polygon).
function rsFpImport(G,hass,cAll,sensorId,st,o,prev){
  o=o||{};prev=prev&&typeof prev==='object'?prev:{};
  const a=(st&&st.attributes)||{},hf=a.home_frame||{};
  const mmpp=(Number(hf.cell_mm)>0&&Number(hf.scale)>0)?Number(hf.cell_mm)/Number(hf.scale):12.5;
  const vrs=(a.rooms||[]).filter(function(r){return r&&typeof r==='object';});
  // origin: the top-left of everything, so the plan starts near 0,0
  let ox=Infinity,oy=Infinity;
  const ptsOf=function(r){
    const ol=G.poly(r.outline_home_px),b=r.bbox_home_px;
    const bb=b&&isFinite(b.x0)?[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]]:null;
    // an outline that covers under a quarter of its own bbox is a broken trace (AnyVac A1): bbox
    if(ol.length>=3&&(!bb||Math.abs(G.area(ol))>=0.25*Math.abs(G.area(bb))))return ol;
    return bb||[];
  };
  vrs.forEach(function(r){ptsOf(r).forEach(function(p){ox=Math.min(ox,p[0]);oy=Math.min(oy,p[1]);});});
  if(!isFinite(ox)){ox=0;oy=0;}
  const toM=function(p){return[rsFpR((p[0]-ox)*mmpp/1000),rsFpR((p[1]-oy)*mmpp/1000)];};
  const links=o.links||{};
  const prevRooms=Array.isArray(prev.rooms)?prev.rooms:[];
  const out=[];const used=new Set();
  vrs.forEach(function(vr){
    const key=String(vr.home_room_id||vr.segment_id||vr.name||'');
    const link=Object.prototype.hasOwnProperty.call(links,key)?links[key]:rsFpAutoLink(hass,cAll,vr);
    if(link===null)return; // skipped
    let poly=ptsOf(vr).map(toM);if(poly.length<3)return;
    if(o.clean!==false)poly=G.clean(poly);
    const old=prevRooms.findIndex(function(r,i){return r&&!used.has(i)&&String(r.anyvac_room||'')===key&&key;});
    let r;
    if(old>=0){used.add(old);r=JSON.parse(JSON.stringify(prevRooms[old]));r.polygon=poly;if(link&&!r.room)r.room=link;}
    else{
      r={};
      if(link)r.room=link;else r.name=String(vr.name||key);
      r.polygon=poly;
      r.floor=/kitch|kuch|bath|koupel|wc|toilet|hall|corrid|chodb|vchod|entr|foyer|predsin/i.test(rsFpNorm(vr.name)+' '+rsFpNorm(link))?'tile':'wood';
      r.anyvac_room=key;
      if(link&&o.entities!==false){
        const cr=(cAll.rooms||[]).find(function(x){return x&&String(x.id)===String(link);});
        Object.assign(r,rsFpEntities(hass,cAll,cr));
      }
    }
    out.push(r);
  });
  // rooms that were not imported from this map (drawn by hand, another vacuum) stay
  prevRooms.forEach(function(r,i){if(!used.has(i)&&!(r&&r.anyvac_room&&vrs.some(function(v){return String(v.home_room_id||v.segment_id||v.name)===String(r.anyvac_room);})))out.push(r);});
  const fp=JSON.parse(JSON.stringify(prev));
  fp.rooms=out;
  if(o.doors!==false){
    const paths=[].concat(a.path_dry_home_px||[],a.path_wet_home_px||[]).map(function(seg){return G.poly(seg).map(toM);});
    const old=(Array.isArray(prev.openings)?prev.openings:[]).filter(function(o){return o&&typeof o==='object';});
    fp.openings=rsFpMergeDoors(G,G.doors(out.map(function(r){return G.poly(r.polygon);}),paths),old);
    if(!fp.openings.length)delete fp.openings;
  }
  fp.source=Object.assign({},fp.source&&typeof fp.source==='object'?fp.source:{},{anyvac:sensorId,frame:String(hf.id||''),imported:o.today||new Date().toISOString().slice(0,10),origin_px:[ox,oy],mm_per_px:mmpp});
  if(!fp.theme)fp.theme='night';
  return fp;
}

// Proposed doors replace the old doors; windows stay; an old door within 0.6 m of a proposed one is
// kept instead (with its sensor, mirror / outward and width).
function rsFpMergeDoors(G,proposed,old){
  const oldDoors=old.filter(function(o){return o.type!=='window';}),used=new Set();
  const doors=proposed.map(function(d){
    let best=-1,bd=0.6;
    oldDoors.forEach(function(o,i){const at=G.poly([o.at])[0];if(!at||used.has(i))return;const dd=Math.hypot(at[0]-d.at[0],at[1]-d.at[1]);if(dd<bd){bd=dd;best=i;}});
    if(best>=0){used.add(best);return JSON.parse(JSON.stringify(oldDoors[best]));}
    return{type:'door',at:d.at,width:d.width};
  });
  return doors.concat(old.filter(function(o){return o.type==='window';}).map(function(o){return JSON.parse(JSON.stringify(o));}));
}
RocStudio.prototype._fpIdx=function(){
  if(this.global)return-1;
  const r=this._rooms()[this.roomIdx];
  return r&&r.floorplan&&!r.overview?this.roomIdx:-1;
};
RocStudio.prototype._fpState=function(){if(!this.fp)this.fp={tool:'select',sel:null,door:null,item:null,vtx:null,draft:null,room:-1};return this.fp;};
RocStudio.prototype._fpCfg=function(w){
  const i=this._fpIdx();if(i<0)return{};
  const r=(w||this.work).rooms[i];return r&&typeof r.floorplan==='object'?r.floorplan:{};
};
RocStudio.prototype._fpEdit=function(mut,src){
  const i=this._fpIdx();if(i<0)return false;
  const c=JSON.parse(rsJ(this.work));const r=c.rooms[i];
  if(!r.floorplan||typeof r.floorplan!=='object')r.floorplan={};
  if(mut(r.floorplan,c)===false)return false;
  this._commit(c,src||'studio');
  return true;
};
RocStudio.prototype._fpGeom=function(){
  const self=this;
  if(this.G)return Promise.resolve(this.G);
  const F=this.C&&this.C._rocFloorplan;if(F){this.G=F.geom;return Promise.resolve(this.G);}
  return this.I.loadFloorplan().then(function(F2){self.G=F2.geom;return self.G;});
};
// the canvas card mounted / re-rendered its plan
RocStudio.prototype._fpOnView=function(v){
  this._fpView=v;
  if(this.C&&this.C._rocFloorplan)this.G=this.C._rocFloorplan.geom;
  if(v.svg!==this._fpSvg){this._fpSvg=v.svg;this._fpBind(v.svg);}
  this._fpDraw();
  this._fpRotSync(); // the device frame (layout profile) may have changed
};
RocStudio.prototype._fpActive=function(){return this.mode==='arrange'&&this._fpIdx()>=0&&!!this._fpView&&!!this.G;};
// ---- selection, after config changes ----
RocStudio.prototype._fpSync=function(){
  const st=this._fpState(),i=this._fpIdx();
  if(i!==st.room){st.room=i;st.sel=null;st.door=null;st.item=null;st.vtx=null;st.draft=null;if(st.tool==='calib')st.tool='select';}
  const fp=this._fpCfg();
  if(st.sel!=null&&!(Array.isArray(fp.rooms)&&fp.rooms[st.sel]))st.sel=null;
  if(st.door!=null&&!(Array.isArray(fp.openings)&&fp.openings[st.door]))st.door=null;
  if(st.item!=null&&!(Array.isArray(fp.items)&&fp.items[st.item]))st.item=null;
  if(st.sel==null)st.vtx=null;
};
RocStudio.prototype._fpSelect=function(kind,idx){
  const st=this._fpState();
  st.sel=kind==='room'?idx:null;st.door=kind==='door'?idx:null;st.item=kind==='item'?idx:null;st.vtx=null;
  this.sel=null;this.multi=[];this.cardSel=null;
  this._renderOutlineList();this._syncProps(true);this._fpDraw();this._fpChrome();
};
// ---- the toolbar over the canvas ----
RocStudio.prototype._fpChrome=function(){
  const self=this;
  this._fpSync();
  const on=this._fpIdx()>=0;
  if(!this._fpBar){
    if(!on||!this._cvInfo)return;
    const bar=rsEl('span',{class:'fpbar',role:'toolbar','aria-label':this.t('fp_tools')});
    const seg=rsEl('span',{class:'seg'});this._fpToolBtns={};
    RS_FP_TOOLS.forEach(function(x){
      const b=rsEl('button',{type:'button','data-fptool':x[0],title:self.t('fp_tool_'+x[0]),'aria-label':self.t('fp_tool_'+x[0]),onclick:function(){self._fpTool(x[0]);}},[rsIcon(x[1])]);
      self._fpToolBtns[x[0]]=b;seg.appendChild(b);
    });
    bar.appendChild(seg);
    const act=function(icon,id,fn){const b=rsEl('button',{type:'button',class:'btn sm','data-act':id,title:self.t(id),'aria-label':self.t(id),onclick:fn},[rsIcon(icon),rsEl('span',{class:'lbl',text:self.t(id+'_l')})]);bar.appendChild(b);return b;};
    act('mdi:import','fp_import',function(){self._fpImport();});
    act('mdi:robot-vacuum','fp_vacs',function(){self._fpVacuums();});
    act('mdi:image','fp_bg',function(){self._fpBackground();});
    const rotB=act('mdi:rotate-right','fp_rot',function(){self._fpRotPop(!self._fpRotEl||self._fpRotEl.hidden);});
    rotB.setAttribute('aria-haspopup','true');this._fpRotBtn=rotB;
    act('mdi:flip-horizontal','fp_flip',function(){self._fpFlip();});
    act('mdi:image-outline','fp_trace',function(){self._fpTrace();});
    act('mdi:door-open','fp_doors',function(){self._fpAutoDoors();});
    this._fpDelBtn=act('mdi:delete-outline','fp_delete',function(){self._fpDel();});
    this._fpHint=rsEl('span',{class:'fphint'});bar.appendChild(this._fpHint);
    this._fpBar=bar;this._cvInfo.appendChild(bar);
  }
  this._fpBar.hidden=!on||this.mode!=='arrange';
  if(!on){if(this._fpRotEl)this._fpRotEl.hidden=true;return;}
  this._fpRotSync();
  const st=this._fpState();
  for(const k in this._fpToolBtns)this._fpToolBtns[k].setAttribute('aria-pressed',String(st.tool===k));
  this._fpDelBtn.disabled=st.sel==null&&st.door==null&&st.item==null;
  const fp=this._fpCfg();
  const miss=this._fpView&&this._fpView._hx&&this._fpView._hx.missing||[];
  this._fpHint.textContent=this.t('fp_hint_'+st.tool,{n:Array.isArray(fp.rooms)?fp.rooms.length:0})+(st.tool==='select'&&!(Array.isArray(fp.rooms)&&fp.rooms.length)?' '+this.t('fp_hint_empty'):'')
    +(miss.length&&(st.tool==='select'||st.tool==='pass'||st.tool==='manifold')?' '+this.t('fp_heat_missing',{rooms:miss.join(', ')}):'');
};
RocStudio.prototype._fpTool=function(k){
  const st=this._fpState();st.tool=k;st.draft=null;
  if(k!=='select'){st.vtx=null;}
  this._fpChrome();this._fpDraw();
};
// ---- the outline: the plan's rooms and doors ----
RocStudio.prototype._fpOutline=function(box){
  const self=this,fp=this._fpCfg(),st=this._fpState(),rooms=this._rooms();
  const head=rsEl('div',{class:'ol-row ol-kindrow'});
  head.appendChild(rsEl('button',{class:'ol-item ol-kind',type:'button','data-act':'fp-page',onclick:function(){self._fpSelect(null,null);}},[rsIcon('mdi:floor-plan'),rsEl('span',{text:this.t('fp_page')})]));
  box.appendChild(head);
  const prs=Array.isArray(fp.rooms)?fp.rooms:[];
  box.appendChild(rsEl('div',{class:'ol-row ol-kindrow'},[rsEl('span',{class:'ol-item ol-kind'},[rsIcon('mdi:vector-square'),rsEl('span',{text:this.t('fp_rooms')}),rsEl('span',{class:'n',text:String(prs.length)})])]));
  prs.forEach(function(r,i){
    if(!r||typeof r!=='object')return;
    const cr=r.room!=null?rooms.find(function(x){return x&&String(x.id)===String(r.room);}):null;
    const nm=r.name||(cr&&((cr.overview_tile&&cr.overview_tile.name)||cr.name))||r.room||('#'+(i+1));
    box.appendChild(rsEl('button',{class:'ol-item ol-el',type:'button','data-fproom':String(i),'aria-current':String(st.sel===i),onclick:function(){self._fpSelect('room',i);}},
      [rsEl('span',{class:'nm',text:String(nm)}),rsEl('span',{class:'sub',text:cr?String(cr.id):(r.room?self.t('fp_badlink',{r:String(r.room)}):self.t('fp_planonly'))})]));
  });
  const ops=Array.isArray(fp.openings)?fp.openings:[];
  if(ops.length){
    box.appendChild(rsEl('div',{class:'ol-row ol-kindrow'},[rsEl('span',{class:'ol-item ol-kind'},[rsIcon('mdi:door'),rsEl('span',{text:this.t('fp_openings_h')}),rsEl('span',{class:'n',text:String(ops.length)})])]));
    const cnt={door:0,window:0};
    ops.forEach(function(o,k){
      const win=o&&o.type==='window';cnt[win?'window':'door']++;
      box.appendChild(rsEl('button',{class:'ol-item ol-el',type:'button','data-fpdoor':String(k),'aria-current':String(st.door===k),onclick:function(){self._fpSelect('door',k);}},
        [rsEl('span',{class:'nm',text:self.t(win?'fp_window_n':'fp_door_n',{n:cnt[win?'window':'door']})}),rsEl('span',{class:'sub',text:Array.isArray(o&&o.at)?o.at.join(', ')+' m':''})]));
    });
  }
  const its=Array.isArray(fp.items)?fp.items:[];
  if(its.length){
    box.appendChild(rsEl('div',{class:'ol-row ol-kindrow'},[rsEl('span',{class:'ol-item ol-kind'},[rsIcon('mdi:map-marker'),rsEl('span',{text:this.t('fp_items_h')}),rsEl('span',{class:'n',text:String(its.length)})])]));
    its.forEach(function(it,k){
      if(!it||typeof it!=='object')return;
      const nm=it.name||it.text||it.entity||self.t(it.type==='label'?'fp_label_n':'fp_marker_n',{n:k+1});
      box.appendChild(rsEl('button',{class:'ol-item ol-el',type:'button','data-fpitem':String(k),'aria-current':String(st.item===k),onclick:function(){self._fpSelect('item',k);}},
        [rsEl('span',{class:'nm',text:String(nm)}),rsEl('span',{class:'sub',text:self.t(it.type==='label'?'fp_label':'fp_marker')})]));
    });
  }
  if(!prs.length)box.appendChild(rsEl('div',{class:'ol-empty',text:this.t('fp_ol_empty')}));
};
// ---- Properties: a plan room / a door ----
RocStudio.prototype._fpTarget=function(){
  const i=this._fpIdx();if(i<0)return null;
  this._fpSync();
  const st=this._fpState(),fp=this._fpCfg();
  if(st.sel!=null&&Array.isArray(fp.rooms)&&fp.rooms[st.sel])return{kind:'fproom',id:String(st.sel),idx:st.sel,item:fp.rooms[st.sel],path:'rooms['+i+'].floorplan.rooms['+st.sel+']'};
  if(st.door!=null&&Array.isArray(fp.openings)&&fp.openings[st.door]){
    const ty=fp.openings[st.door].type==='window'?'window':'door';
    const n=fp.openings.slice(0,st.door+1).filter(function(o){return o&&(o.type==='window'?'window':'door')===ty;}).length;
    return{kind:'fpdoor',id:String(st.door),idx:st.door,n:n,item:fp.openings[st.door],path:'rooms['+i+'].floorplan.openings['+st.door+']'};
  }
  if(st.item!=null&&Array.isArray(fp.items)&&fp.items[st.item])return{kind:'fpitem',id:String(st.item),idx:st.item,item:fp.items[st.item],path:'rooms['+i+'].floorplan.items['+st.item+']'};
  return null;
};
RocStudio.prototype._fpItem=function(c,tg){
  const i=this._fpIdx();const r=c.rooms&&c.rooms[i];const fp=r&&r.floorplan;if(!fp||typeof fp!=='object')return null;
  return tg.kind==='fproom'?(fp.rooms||[])[tg.idx]:(tg.kind==='fpitem'?(fp.items||[])[tg.idx]:(fp.openings||[])[tg.idx]);
};
// ---- drawing the edit overlay (in the plan's own SVG, screen px) ----
RocStudio.prototype._fpDraw=function(){
  const v=this._fpView;if(!v||!v.edit||!v.F)return;
  const g=v.edit;
  if(!this._fpActive()){g.innerHTML='';return;}
  const G=this.G,st=this._fpState(),fp=this._fpTmp||this._fpCfg();
  const P=function(p){const q=v.toLocal(p[0],p[1],0);return rsFpR(q[0])+','+rsFpR(q[1]);};
  let s='';
  (Array.isArray(fp.rooms)?fp.rooms:[]).forEach(function(r,i){
    const poly=G.poly(r&&r.polygon);if(poly.length<3)return;
    const sel=st.sel===i;
    s+='<polygon points="'+poly.map(P).join(' ')+'" fill="'+(sel?'rgba(3,169,244,.10)':'none')+'" stroke="'+(sel?RS_FP_ACCENT:'rgba(255,255,255,.55)')+'" stroke-width="'+(sel?2:1)+'"'+(sel?'':' stroke-dasharray="5 4"')+' pointer-events="none"/>';
  });
  (Array.isArray(fp.openings)?fp.openings:[]).forEach(function(o,k){
    const at=G.poly([o&&o.at])[0];if(!at)return;
    const q=v.toLocal(at[0],at[1],0),sel=st.door===k,win=o.type==='window';
    s+='<rect x="'+rsFpR(q[0]-(win?8:6))+'" y="'+rsFpR(q[1]-(win?4:6))+'" width="'+(win?16:12)+'" height="'+(win?8:12)+'" rx="'+(win?2:3)+'" fill="'+(sel?RS_FP_ACCENT:(win?'#bfe3ff':'#fff'))+'" stroke="#0b0e12" stroke-width="1.5" pointer-events="none"/>';
  });
  // the heating manifold and the passes through walls (7.1.0)
  const hh=fp.heating&&typeof fp.heating==='object'?fp.heating:null;
  if(hh){
    (Array.isArray(hh.passes)?hh.passes:[]).forEach(function(x){
      const at=G.poly([x&&typeof x==='object'&&!Array.isArray(x)?x.at:x])[0];if(!at)return;const q=v.toLocal(at[0],at[1],0);
      s+='<rect data-fp-pass x="'+rsFpR(q[0]-7)+'" y="'+rsFpR(q[1]-7)+'" width="14" height="14" rx="4" fill="rgba(255,122,92,.3)" stroke="#ff7a5c" stroke-width="2" pointer-events="none"/>';
    });
    const hm=G.poly([hh.manifold])[0];
    if(hm){const q=v.toLocal(hm[0],hm[1],0);s+='<circle data-fp-manifold cx="'+rsFpR(q[0])+'" cy="'+rsFpR(q[1])+'" r="11" fill="rgba(213,218,225,.2)" stroke="#d5dae1" stroke-width="2" pointer-events="none"/>';}
  }
  (Array.isArray(fp.items)?fp.items:[]).forEach(function(it,k){
    const at=G.poly([it&&it.at])[0];if(!at)return;
    const q=v.toLocal(at[0],at[1],0),sel=st.item===k;
    s+='<circle cx="'+rsFpR(q[0])+'" cy="'+rsFpR(q[1])+'" r="21" fill="'+(sel?'rgba(3,169,244,.18)':'none')+'" stroke="'+(sel?RS_FP_ACCENT:'rgba(255,255,255,.7)')+'" stroke-width="'+(sel?2:1)+'"'+(sel?'':' stroke-dasharray="4 3"')+' pointer-events="none"/>';
  });
  if(st.sel!=null&&fp.rooms&&fp.rooms[st.sel]){
    const poly=G.poly(fp.rooms[st.sel].polygon);
    poly.forEach(function(p,i){
      const n=poly[(i+1)%poly.length],m=v.toLocal((p[0]+n[0])/2,(p[1]+n[1])/2,0);
      s+='<circle cx="'+rsFpR(m[0])+'" cy="'+rsFpR(m[1])+'" r="3.5" fill="'+RS_FP_ACCENT+'" opacity=".75" pointer-events="none"/>';
    });
    poly.forEach(function(p,i){const q=v.toLocal(p[0],p[1],0);s+='<circle cx="'+rsFpR(q[0])+'" cy="'+rsFpR(q[1])+'" r="5.5" fill="'+(st.vtx===i?RS_FP_ACCENT:'#fff')+'" stroke="'+RS_FP_ACCENT+'" stroke-width="2" pointer-events="none"/>';});
    if(poly.length>=3){
      const b=G.bbox(poly),top=v.toLocal((b[0]+b[2])/2,b[1],0);
      s+='<text x="'+rsFpR(top[0])+'" y="'+rsFpR(top[1]-10)+'" text-anchor="middle" font-size="12" font-family="system-ui,sans-serif" fill="#fff" stroke="#0b0e12" stroke-width="3" paint-order="stroke" pointer-events="none">'
        +rsFpR(b[2]-b[0])+' × '+rsFpR(b[3]-b[1])+' m · '+rsFpR(Math.abs(G.area(poly)))+' m²</text>';
    }
  }
  const d=st.draft;
  if(d&&d.kind==='rect'&&d.a&&d.b){
    const pts=[[d.a[0],d.a[1]],[d.b[0],d.a[1]],[d.b[0],d.b[1]],[d.a[0],d.b[1]]];
    s+='<polygon points="'+pts.map(P).join(' ')+'" fill="rgba(3,169,244,.15)" stroke="'+RS_FP_ACCENT+'" stroke-width="2" pointer-events="none"/>';
  }
  if(d&&(d.kind==='poly'||d.kind==='calib')&&d.pts.length){
    const pts=d.pts.concat(d.hover?[d.hover]:[]);
    s+='<polyline points="'+pts.map(P).join(' ')+'" fill="none" stroke="'+(d.kind==='calib'?'#ffd166':RS_FP_ACCENT)+'" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"/>';
    d.pts.forEach(function(p,i){const q=v.toLocal(p[0],p[1],0);s+='<circle cx="'+rsFpR(q[0])+'" cy="'+rsFpR(q[1])+'" r="'+(i===0?7:4.5)+'" fill="'+(d.kind==='calib'?'#ffd166':RS_FP_ACCENT)+'" stroke="#fff" stroke-width="1.5" pointer-events="none"/>';});
  }
  g.innerHTML=s;
};
// ---- pointer input ----
RocStudio.prototype._fpBind=function(svg){
  const self=this;
  const on=function(){return self._fpActive()&&self._fpView&&self._fpView.svg===svg;};
  svg.addEventListener('pointerdown',function(e){
    if(!on()||e.button>0)return;e.stopPropagation();e.preventDefault();
    try{svg.setPointerCapture(e.pointerId);}catch(_){}
    // preventDefault keeps the focus where it was — often a Properties field the edit then
    // rebuilds, leaving it on <body>, outside the dialog that listens for Delete / Esc / Ctrl+Z
    try{
      const a2=self._sr.activeElement;if(a2&&/^(INPUT|SELECT|TEXTAREA)$/.test(a2.tagName))a2.blur(); // a field's change commits first
      const h=self._sr.host;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');
      if(self._sr.activeElement==null||self._sr.activeElement===a2)h.focus({preventScroll:true});
    }catch(_){}
    self._fpDown(e);
  });
  svg.addEventListener('pointermove',function(e){if(!on())return;self._fpMove(e);});
  svg.addEventListener('pointerup',function(e){if(!on())return;e.stopPropagation();self._fpUp(e);});
  svg.addEventListener('dblclick',function(e){if(!on())return;e.stopPropagation();e.preventDefault();const st=self._fpState();if(st.draft&&st.draft.kind==='poly')self._fpFinishPoly();});
  // a click must not reach the card (Arrange mode selects elements on click)
  svg.addEventListener('click',function(e){if(on())e.stopPropagation();});
};
RocStudio.prototype._fpAt=function(e){const v=this._fpView,lp=v.clientToLocal(e.clientX,e.clientY);return{lp:lp,p:v.toPlan(lp[0],lp[1])};};
// Snap: to the x / y of any corner within 10 px (walls line up), else to 5 cm. Alt = free.
RocStudio.prototype._fpSnap=function(p,e,ex){
  if(e&&e.altKey)return[rsFpR(p[0]),rsFpR(p[1])];
  const v=this._fpView,G=this.G,fp=this._fpTmp||this._fpCfg(),tol=10/(v.F.S||50);
  let x=p[0],y=p[1],bx=null,by=null,dx=tol,dy=tol;
  (fp.rooms||[]).forEach(function(r,ri){G.poly(r&&r.polygon).forEach(function(q,qi){
    if(ex&&ri===ex.room&&(ex.v==null||qi===ex.v))return;
    const ax=Math.abs(q[0]-x),ay=Math.abs(q[1]-y);
    if(ax<dx){dx=ax;bx=q[0];}if(ay<dy){dy=ay;by=q[1];}
  });});
  return[rsFpR(bx!=null?bx:Math.round(x/0.05)*0.05),rsFpR(by!=null?by:Math.round(y/0.05)*0.05)];
};
// the wall point nearest to p over every room: {at, d, room, edge}
RocStudio.prototype._fpWallAt=function(p,fp){
  const G=this.G;let best=null;
  (fp.rooms||[]).forEach(function(r,ri){
    const poly=G.poly(r&&r.polygon);
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;if(!l2)continue;
      let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l2;t=Math.max(0,Math.min(1,t));
      const q=[a[0]+t*dx,a[1]+t*dy],d=Math.hypot(p[0]-q[0],p[1]-q[1]);
      if(!best||d<best.d)best={at:[rsFpR(q[0]),rsFpR(q[1])],d:d,room:ri,edge:i};
    }
  });
  return best;
};
RocStudio.prototype._fpDown=function(e){
  const st=this._fpState(),v=this._fpView,G=this.G,fp=this._fpCfg(),a=this._fpAt(e);
  const near=function(p,px){const q=v.toLocal(p[0],p[1],0);return Math.hypot(q[0]-a.lp[0],q[1]-a.lp[1])<=px;};
  this._fpDrag=null;
  if(st.tool==='calib'){
    const d=st.draft&&st.draft.kind==='calib'?st.draft:(st.draft={kind:'calib',pts:[]});
    d.pts.push([rsFpR(a.p[0]),rsFpR(a.p[1])]);
    if(d.pts.length>=2)this._fpCalibAsk(d.pts[0],d.pts[1]);
    this._fpDraw();return;
  }
  if(st.tool==='rect'){st.draft={kind:'rect',a:this._fpSnap(a.p,e),b:this._fpSnap(a.p,e)};this._fpDrag={kind:'rect'};this._fpDraw();return;}
  if(st.tool==='poly'){
    const p=this._fpSnap(a.p,e);
    if(!st.draft||st.draft.kind!=='poly')st.draft={kind:'poly',pts:[p]};
    else if(st.draft.pts.length>=3&&near(st.draft.pts[0],10)){this._fpFinishPoly();return;}
    else st.draft.pts.push(p);
    this._fpDraw();return;
  }
  if(st.tool==='door'||st.tool==='window'){
    const w=this._fpWallAt(a.p,fp);
    if(!w||w.d>0.6){this._fpFlash('fp_door_nowall');return;}
    const self=this,type=st.tool;let k=-1;
    const op=Object.assign({type:type,at:w.at,width:type==='window'?1:0.8},rsFpOpeningGuess(this.hass,this.work,fp,w.room,type));
    this._fpEdit(function(f){if(!Array.isArray(f.openings))f.openings=[];f.openings.push(op);k=f.openings.length-1;});
    st.tool='select';self._fpSelect('door',k);return;
  }
  // 7.1.0 — floor heating: the manifold (inside a room; a click on it removes it) and the passes
  // (a click on a wall adds one, on a pass removes it; the tool stays on for the next wall)
  if(st.tool==='manifold'){
    const hm=fp.heating&&G.poly([fp.heating.manifold])[0];
    if(hm&&near(hm,16)){this._fpEdit(function(f){if(f.heating){delete f.heating.manifold;if(!Object.keys(f.heating).length)delete f.heating;}});st.tool='select';this._fpChrome();this._fpDraw();return;}
    const p=this._fpSnap(a.p,e);
    if(!(fp.rooms||[]).some(function(r){return G.inPoly(p[0],p[1],G.poly(r&&r.polygon));})){this._fpFlash('fp_manifold_out');return;}
    this._fpEdit(function(f){f.heating=Object.assign({},f.heating&&typeof f.heating==='object'?f.heating:{},{manifold:[rsFpR(p[0]),rsFpR(p[1])]});});
    st.tool='select';this._fpChrome();this._fpDraw();return;
  }
  if(st.tool==='pass'){
    const ps=fp.heating&&Array.isArray(fp.heating.passes)?fp.heating.passes:[];
    const hit=ps.findIndex(function(x){const at=G.poly([x&&typeof x==='object'&&!Array.isArray(x)?x.at:x])[0];return at&&near(at,14);});
    if(hit>=0){this._fpEdit(function(f){f.heating.passes.splice(hit,1);if(!f.heating.passes.length)delete f.heating.passes;});this._fpChrome();this._fpDraw();return;}
    const w=this._fpWallAt(a.p,fp);
    if(!w||w.d>0.6){this._fpFlash('fp_door_nowall');return;}
    this._fpEdit(function(f){f.heating=Object.assign({},f.heating&&typeof f.heating==='object'?f.heating:{});f.heating.passes=(Array.isArray(f.heating.passes)?f.heating.passes:[]).concat([{at:w.at}]);});
    this._fpChrome();this._fpDraw();return;
  }
  if(st.tool==='marker'){
    const p=this._fpSnap(a.p,e),self=this;let k=-1;
    this._fpEdit(function(f){if(!Array.isArray(f.items))f.items=[];f.items.push({type:'marker',at:p});k=f.items.length-1;});
    st.tool='select';self._fpSelect('item',k);return;
  }
  // select tool: markers first (they sit on top), then corners of the selected room, doors, rooms
  const its=Array.isArray(fp.items)?fp.items:[];
  for(let k=its.length-1;k>=0;k--){const at=G.poly([its[k]&&its[k].at])[0];if(at&&near(at,20)){if(st.item!==k)this._fpSelect('item',k);this._fpDrag={kind:'item',k:k,start:a.p,orig:at};return;}}
  // a room's label (v6.50.0): drag it anywhere (label_at); a click on it still selects the room
  if(v.M&&v.svg)for(let k=v.M.rooms.length-1;k>=0;k--){
    const el=v.svg.querySelector('[data-rfp-chip="'+k+'"]')||v.svg.querySelector('[data-rfp-name="'+k+'"]');if(!el)continue;
    const b=el.getBoundingClientRect();
    if(b.width>0&&e.clientX>=b.left-4&&e.clientX<=b.right+4&&e.clientY>=b.top-4&&e.clientY<=b.bottom+4){
      const ri=v.M.rooms[k].i;if(!(Array.isArray(fp.rooms)&&fp.rooms[ri]))break;
      if(st.sel!==ri)this._fpSelect('room',ri);
      this._fpDrag={kind:'label',i:ri,start:a.p,orig:v.M.rooms[k].lab.slice()};return;
    }
  }
  const rooms=Array.isArray(fp.rooms)?fp.rooms:[];
  if(st.sel!=null&&rooms[st.sel]){
    const poly=G.poly(rooms[st.sel].polygon);
    for(let i=0;i<poly.length;i++)if(near(poly[i],9)){st.vtx=i;this._fpDrag={kind:'vtx',i:i,start:a.p};this._fpDraw();this._fpChrome();return;}
    for(let i=0;i<poly.length;i++){
      const n=poly[(i+1)%poly.length],m=[(poly[i][0]+n[0])/2,(poly[i][1]+n[1])/2];
      if(near(m,8)){
        // a new corner in the middle of the edge, dragged right away
        const tmp=JSON.parse(rsJ(fp));tmp.rooms[st.sel].polygon=poly.map(function(q){return q.slice();});tmp.rooms[st.sel].polygon.splice(i+1,0,[rsFpR(m[0]),rsFpR(m[1])]);
        this._fpTmp=tmp;st.vtx=i+1;this._fpDrag={kind:'vtx',i:i+1,start:a.p,moved:true};this._fpPreview();return;
      }
    }
  }
  const ops=Array.isArray(fp.openings)?fp.openings:[];
  for(let k=ops.length-1;k>=0;k--){const at=G.poly([ops[k]&&ops[k].at])[0];if(at&&near(at,9)){this._fpSelect('door',k);this._fpDrag={kind:'door',k:k,start:a.p};return;}}
  for(let i=rooms.length-1;i>=0;i--){
    const poly=G.poly(rooms[i]&&rooms[i].polygon);
    if(poly.length>=3&&G.inPoly(a.p[0],a.p[1],poly)){
      if(st.sel!==i)this._fpSelect('room',i);else{st.vtx=null;this._fpDraw();}
      this._fpDrag={kind:'room',i:i,start:a.p,orig:poly};return;
    }
  }
  if(st.sel!=null||st.door!=null||st.item!=null)this._fpSelect(null,null);
};
RocStudio.prototype._fpMove=function(e){
  const st=this._fpState(),d=this._fpDrag,a=this._fpAt(e);
  if(!d){if(st.draft&&(st.draft.kind==='poly'||st.draft.kind==='calib')){st.draft.hover=st.draft.kind==='poly'?this._fpSnap(a.p,e):a.p;this._fpDraw();}return;}
  if(d.kind==='rect'){st.draft.b=this._fpSnap(a.p,e);this._fpDraw();return;}
  const base=this._fpTmp||this._fpCfg(),fp=JSON.parse(rsJ(this._fpCfg()));
  if(d.kind==='vtx'){
    const r=(this._fpTmp||fp).rooms[st.sel];if(!r)return;
    const tmp=JSON.parse(rsJ(base));
    tmp.rooms[st.sel].polygon=this.G.poly(r.polygon);
    tmp.rooms[st.sel].polygon[d.i]=this._fpSnap(a.p,e,{room:st.sel,v:d.i});
    this._fpTmp=tmp;d.moved=true;this._fpPreview();return;
  }
  if(d.kind==='room'){
    const dx=a.p[0]-d.start[0],dy=a.p[1]-d.start[1];
    if(!d.moved&&Math.hypot(dx,dy)*(this._fpView.F.S||50)<4)return;
    // snap the room's first corner, move every corner by the same amount
    const p0=this._fpSnap([d.orig[0][0]+dx,d.orig[0][1]+dy],e,{room:d.i});
    const sx=p0[0]-d.orig[0][0],sy=p0[1]-d.orig[0][1];
    fp.rooms[d.i].polygon=d.orig.map(function(q){return[rsFpR(q[0]+sx),rsFpR(q[1]+sy)];});
    this._fpTmp=fp;d.moved=true;this._fpPreview();return;
  }
  if(d.kind==='door'){
    const w=this._fpWallAt(a.p,fp);if(!w)return;
    fp.openings[d.k].at=w.at;this._fpTmp=fp;d.moved=true;this._fpPreview();
  }
  if(d.kind==='label'){
    const dx=a.p[0]-d.start[0],dy=a.p[1]-d.start[1];
    if(!d.moved&&Math.hypot(dx,dy)*(this._fpView.F.S||50)<4)return;
    const q=[d.orig[0]+dx,d.orig[1]+dy];
    fp.rooms[d.i].label_at=e&&e.altKey?[rsFpR(q[0]),rsFpR(q[1])]:[rsFpR(Math.round(q[0]/0.05)*0.05),rsFpR(Math.round(q[1]/0.05)*0.05)];
    this._fpTmp=fp;d.moved=true;this._fpPreview();return;
  }
  if(d.kind==='item'){
    const dx=a.p[0]-d.start[0],dy=a.p[1]-d.start[1];
    if(!d.moved&&Math.hypot(dx,dy)*(this._fpView.F.S||50)<4)return;
    if(!fp.items||!fp.items[d.k])return;
    fp.items[d.k].at=this._fpSnap([d.orig[0]+dx,d.orig[1]+dy],e);this._fpTmp=fp;d.moved=true;this._fpPreview();
  }
};
RocStudio.prototype._fpUp=function(e){
  const st=this._fpState(),d=this._fpDrag;this._fpDrag=null;
  if(!d)return;
  if(d.kind==='rect'){
    const a=st.draft&&st.draft.a,b=st.draft&&st.draft.b;st.draft=null;
    if(!a||!b||Math.abs(a[0]-b[0])<0.3||Math.abs(a[1]-b[1])<0.3){this._fpDraw();return;}
    const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
    this._fpAddRoom([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);return;
  }
  const tmp=this._fpTmp;this._fpTmp=null;
  if(tmp&&d.moved){
    this._fpEdit(function(f){f.rooms=tmp.rooms;if(tmp.openings)f.openings=tmp.openings;if(tmp.items)f.items=tmp.items;});
  }else this._fpDraw();
};
RocStudio.prototype._fpPreview=function(){
  const v=this._fpView;if(!v)return;
  try{v.setOptions({cfg:this._fpTmp||this._fpCfg()});}catch(_){}
};
RocStudio.prototype._fpAddRoom=function(poly){
  const st=this._fpState(),self=this;let k=-1;
  const n=(this._fpCfg().rooms||[]).length+1;
  this._fpEdit(function(f){if(!Array.isArray(f.rooms))f.rooms=[];f.rooms.push({name:self.t('fp_room_n',{n:n}),polygon:poly.map(function(p){return[rsFpR(p[0]),rsFpR(p[1])];}),floor:'wood'});k=f.rooms.length-1;});
  st.tool='select';st.draft=null;
  this._fpSelect('room',k);
};
RocStudio.prototype._fpFinishPoly=function(){
  const st=this._fpState(),d=st.draft;
  if(!d||d.kind!=='poly'||d.pts.length<3){st.draft=null;this._fpDraw();return;}
  const pts=d.pts.slice();st.draft=null;
  this._fpAddRoom(pts);
};
RocStudio.prototype._fpFlash=function(k){
  if(!this._fpHint)return;const h=this._fpHint,self=this;
  h.textContent=this.t(k);h.classList.add('warn');
  clearTimeout(this._fpFlashT);this._fpFlashT=setTimeout(function(){h.classList.remove('warn');self._fpChrome();},2500);
};
// Delete: the selected corner (a room keeps at least 3), else the door, else the room
RocStudio.prototype._fpDel=function(){
  if(this._fpIdx()<0)return false;
  const st=this._fpState(),fp=this._fpCfg(),G=this.G;
  if(st.sel!=null&&st.vtx!=null&&fp.rooms&&fp.rooms[st.sel]&&G&&G.poly(fp.rooms[st.sel].polygon).length>3){
    const i=st.sel,v=st.vtx;st.vtx=null;
    this._fpEdit(function(f){f.rooms[i].polygon=G.poly(f.rooms[i].polygon);f.rooms[i].polygon.splice(v,1);});
    this._fpDraw();return true;
  }
  if(st.item!=null&&fp.items&&fp.items[st.item]){
    const k=st.item;st.item=null;
    this._fpEdit(function(f){f.items.splice(k,1);if(!f.items.length)delete f.items;});
    this._fpSelect(null,null);return true;
  }
  if(st.door!=null&&fp.openings&&fp.openings[st.door]){
    const k=st.door;st.door=null;
    this._fpEdit(function(f){f.openings.splice(k,1);if(!f.openings.length)delete f.openings;});
    this._fpSelect(null,null);return true;
  }
  if(st.sel!=null&&fp.rooms&&fp.rooms[st.sel]){
    const i=st.sel;st.sel=null;
    this._fpEdit(function(f){f.rooms.splice(i,1);});
    this._fpSelect(null,null);return true;
  }
  return false;
};
RocStudio.prototype._fpEnter=function(){
  if(this._fpIdx()<0)return false;
  const st=this._fpState();
  if(st.draft&&st.draft.kind==='poly'){this._fpFinishPoly();return true;}
  return false;
};
RocStudio.prototype._fpEsc=function(){
  if(this._fpIdx()<0)return false;
  const st=this._fpState();
  if(st.draft){st.draft=null;if(st.tool==='calib')st.tool='select';this._fpDraw();this._fpChrome();return true;}
  if(st.tool!=='select'){this._fpTool('select');return true;}
  if(st.vtx!=null){st.vtx=null;this._fpDraw();return true;}
  if(st.sel!=null||st.door!=null||st.item!=null){this._fpSelect(null,null);return true;}
  return false;
};
// ---- add a floor plan page ----
RocStudio.prototype.addFloorplan=function(){
  const self=this;
  const c=JSON.parse(rsJ(this.work));
  if(!Array.isArray(c.rooms)||!c.rooms.length){this._panel(this.t('fp_add'),[this.t('fp_add_norooms')],[{label:this.t('ok'),cls:'primary',id:'cancel'}]);return;}
  let id='floorplan',n=1;while(c.rooms.some(function(r){return r&&r.id===id;})){n++;id='floorplan_'+n;}
  const at=c.rooms[0]&&c.rooms[0].overview?1:0;
  c.rooms.splice(at,0,{id:id,name:this.t('fp_page_name'),icon:'mdi:floor-plan',floorplan:{theme:'night'}});
  this.sel=null;this.multi=[];this.cardSel=null;this.fp=null;
  this._commit(c,'studio');
  this._setRoom(at,false,'outline');
  this._fpGeom().then(function(){if(rsFpSensors(self.hass).length)self._fpImport();},function(e){console.warn('[room-overlay-card] floorplan:',e);});
};
// ---- AnyVac import (V7_PLAN §6.3) ----
RocStudio.prototype._fpImport=function(){
  const self=this;
  if(this._fpIdx()<0)return;
  this._fpGeom().then(function(G){self._fpImportPanel(G);},function(e){self._panel(self.t('fp_import'),[String(e&&e.message||e)],[{label:self.t('ok'),cls:'primary',id:'cancel'}]);});
};
RocStudio.prototype._fpImportPanel=function(G){
  const self=this,hass=this.hass,S=(hass&&hass.states)||{};
  const ids=rsFpSensors(hass);
  if(!ids.length){this._panel(this.t('fp_import'),[this.t('fp_imp_none')],[{label:this.t('ok'),cls:'primary',id:'cancel'}]);return;}
  const fp0=this._fpCfg();
  const prefer=fp0.source&&fp0.source.anyvac&&ids.indexOf(fp0.source.anyvac)>=0?fp0.source.anyvac:
    (ids.find(function(id){const r=S[id].attributes.registration;return r&&r.status==='reference';})||ids[0]);
  const st={id:prefer,links:{},clean:true,doors:!(Array.isArray(fp0.openings)&&fp0.openings.length),entities:true};
  const body=rsEl('div',{class:'fpimp'});
  const sel=rsEl('select',{class:'pf-in','data-fp':'sensor',onchange:function(){st.id=sel.value;st.links={};draw();}});
  ids.forEach(function(id){sel.appendChild(rsEl('option',{value:id,text:(S[id].attributes.friendly_name||id)+' · '+id}));});
  sel.value=st.id;
  const info=rsEl('div',{class:'pf-sub'});
  const prev=rsEl('div',{class:'fpimp-prev'});
  const map=rsEl('div',{class:'fpimp-map'});
  const opt=function(k){const cb=rsEl('input',{type:'checkbox','data-fp':k});cb.checked=!!st[k];cb.addEventListener('change',function(){st[k]=cb.checked;draw();});return rsEl('label',{class:'fpimp-opt'},[cb,rsEl('span',{text:self.t('fp_imp_'+k)})]);};
  body.appendChild(rsEl('label',{class:'pf-l',text:this.t('fp_imp_sensor')}));body.appendChild(sel);body.appendChild(info);
  body.appendChild(prev);
  body.appendChild(rsEl('div',{class:'pf-l',text:this.t('fp_imp_links')}));body.appendChild(map);
  body.appendChild(rsEl('div',{class:'fpimp-opts'},[opt('clean'),opt('doors'),opt('entities')]));
  if(Array.isArray(fp0.rooms)&&fp0.rooms.length)body.appendChild(rsEl('div',{class:'pf-note',text:this.t('fp_imp_reimport')}));
  let ok=null;
  const build=function(){return rsFpImport(G,hass,self.work,st.id,S[st.id],{links:st.links,clean:st.clean,doors:st.doors,entities:st.entities},fp0);};
  const draw=function(){
    const a=S[st.id]&&S[st.id].attributes||{},reg=a.registration||{};
    const usable=!reg.status||reg.status==='reference'||reg.status==='aligned';
    info.textContent=self.t('fp_imp_info',{n:(a.rooms||[]).length,s:reg.status||'—',f:a.home_frame?(a.home_frame.width_px+' × '+a.home_frame.height_px+' px · '+(Number(a.home_frame.cell_mm)/Number(a.home_frame.scale||1))+' mm/px'):'—'})+(usable?'':' '+self.t('fp_imp_unaligned'));
    if(ok)ok.disabled=!usable;
    // links
    map.innerHTML='';
    const cardRooms=rsFpPageRooms(self.work);
    (a.rooms||[]).forEach(function(vr){
      const key=String(vr.home_room_id||vr.segment_id||vr.name||'');
      if(!(key in st.links))st.links[key]=rsFpAutoLink(hass,self.work,vr);
      const s2=rsEl('select',{class:'pf-in','data-fplink':key,onchange:function(){st.links[key]=s2.value==='__skip'?null:s2.value;draw();}});
      s2.appendChild(rsEl('option',{value:'',text:self.t('fp_planonly')}));
      cardRooms.forEach(function(x){s2.appendChild(rsEl('option',{value:String(x.r.id),text:String((x.r.overview_tile&&x.r.overview_tile.name)||x.r.name||x.r.id)+' ('+x.r.id+')'}));});
      s2.appendChild(rsEl('option',{value:'__skip',text:self.t('fp_imp_skip')}));
      s2.value=st.links[key]===null?'__skip':(st.links[key]||'');
      map.appendChild(rsEl('div',{class:'fpimp-row'},[rsEl('span',{text:String(vr.name||key)}),rsIcon('mdi:arrow-right'),s2]));
    });
    // preview: the cleaned rooms, top view
    let fp;try{fp=build();}catch(e){prev.textContent=String(e&&e.message||e);return;}
    const polys=(fp.rooms||[]).map(function(r){return G.poly(r.polygon);}).filter(function(p){return p.length>=3;});
    const all=[];polys.forEach(function(p){p.forEach(function(q){all.push(q);});});
    if(!all.length){prev.innerHTML='';return;}
    const F=G.fit(all,'top',0,520,200,12,0);
    let sv='<svg viewBox="0 0 520 200" width="100%" style="display:block;background:#0e1116;border-radius:8px">';
    (fp.rooms||[]).forEach(function(r,i){
      const p=G.poly(r.polygon);if(p.length<3)return;
      sv+='<polygon points="'+p.map(function(q){const s=G.P(F,q[0],q[1],0);return rsFpR(s[0])+','+rsFpR(s[1]);}).join(' ')+'" fill="rgba(3,169,244,.18)" stroke="#8ecbff" stroke-width="1.5"/>';
      const c=G.pole(p),s=G.P(F,c[0],c[1],0);
      sv+='<text x="'+rsFpR(s[0])+'" y="'+rsFpR(s[1]+4)+'" text-anchor="middle" font-size="11" font-family="system-ui" fill="#e8eaed">'+String(r.name||r.room||'').replace(/[<&]/g,'')+'</text>';
    });
    (fp.openings||[]).forEach(function(o){const s=G.P(F,o.at[0],o.at[1],0);sv+='<circle cx="'+rsFpR(s[0])+'" cy="'+rsFpR(s[1])+'" r="4" fill="#7ee0b5"/>';});
    prev.innerHTML=sv+'</svg>';
  };
  draw();
  this._panel(this.t('fp_import'),[body],[
    {label:this.t('fp_imp_go'),cls:'primary',id:'fp-import-ok',fn:function(){
      const fp=build();
      self._fpEdit(function(f){Object.keys(f).forEach(function(k){delete f[k];});Object.assign(f,fp);});
      self.fp=null;self._fpChrome();self._renderOutlineList();self._syncProps(true);
    }},
    {label:this.t('cancel'),id:'cancel'}]);
  ok=this._app.querySelector('[data-act="fp-import-ok"]');
  draw();
};
// ---- doors where rooms touch ----
RocStudio.prototype._fpAutoDoors=function(){
  const self=this;
  this._fpGeom().then(function(G){
    const fp=self._fpCfg(),S=(self.hass&&self.hass.states)||{};
    const polys=(fp.rooms||[]).map(function(r){return G.poly(r&&r.polygon);});
    let paths=[];
    const src=fp.source&&fp.source.anyvac&&S[fp.source.anyvac];
    if(src&&Array.isArray(fp.source.origin_px)&&Number(fp.source.mm_per_px)>0){
      const o=fp.source.origin_px,k=Number(fp.source.mm_per_px)/1000,a=src.attributes||{};
      paths=[].concat(a.path_dry_home_px||[],a.path_wet_home_px||[]).map(function(seg){return G.poly(seg).map(function(p){return[(p[0]-o[0])*k,(p[1]-o[1])*k];});});
    }
    const old=(Array.isArray(fp.openings)?fp.openings:[]).filter(function(o){return o&&typeof o==='object';});
    const next=rsFpMergeDoors(G,G.doors(polys,paths),old);
    const nDoors=old.filter(function(o){return o.type!=='window';}).length,mDoors=next.filter(function(o){return o.type!=='window';}).length;
    const go=function(){self._fpEdit(function(f){if(next.length)f.openings=next;else delete f.openings;});self._fpSelect(null,null);};
    if(nDoors)self._panel(self.t('fp_doors'),[self.t('fp_doors_replace',{n:nDoors,m:mDoors})],[{label:self.t('fp_doors_go'),cls:'primary',id:'fp-doors-ok',fn:go},{label:self.t('cancel'),id:'cancel'}]);
    else go();
  });
};
// ---- vacuums on the plan (v6.50.0) ----
// Every AnyVac map has a home frame. A map in the plan's own frame needs nothing; any other is
// aligned here by its rooms (G.vacFit: the plan rooms' anyvac_room keys, else the same names, give
// pairs of centroids; a rigid fit maps its home px → plan metres). The plan does the same by itself
// whenever a map's frame changes (7.4.0).
function rsFpVacuumFit(G,hass,fp,sensorId){
  // 7.4.0: fitted to the plan's own rooms (their anyvac_room keys, else their names), not to the
  // source map — the source map's frame can change too (AnyVac's shared home frame); the transform
  // remembers the frame it belongs to, and the plan refits by itself when that frame changes
  const S=(hass&&hass.states)||{},src=fp&&fp.source,T=S[sensorId]&&S[sensorId].attributes;
  if(!T)return{err:'nomap'};
  const hf=T.home_frame||{};
  if(src&&src.frame&&hf.id&&String(hf.id)===String(src.frame)&&Array.isArray(src.origin_px)&&Number(src.mm_per_px)>0)return{same:true};
  const plan=(Array.isArray(fp&&fp.rooms)?fp.rooms:[]).map(function(r,i){return r&&typeof r==='object'?{i:i,key:r.anyvac_room?String(r.anyvac_room):'',name:String(r.name||r.room||''),poly:G.poly(r.polygon)}:null;}).filter(function(x){return x&&x.poly.length>=3;});
  const kT=(Number(hf.cell_mm)>0&&Number(hf.scale)>0?Number(hf.cell_mm)/Number(hf.scale):12.5)/1000;
  const f=G.vacFit?G.vacFit(plan,T.rooms||[],kT):null;
  if(!f)return{err:'few',n:0};
  const tr={rotation:Math.round(f.r*180/Math.PI*100)/100,x:rsFpR(f.x),y:rsFpR(f.y),rooms:f.n,rms:rsFpR(f.rms)};
  if(hf.id)tr.frame=String(hf.id);
  return{transform:tr};
}
// quick turn / flip of the drawing (v6.50.0): rotate in 90° steps from what is shown now (auto
// included), mirror none → horizontal → vertical → both
RocStudio.prototype._fpTurn=function(){
  // per layout profile: the profile the canvas shows now gets the new angle, the other keeps its own
  const v=this._fpView,prof=(v&&v.o&&v.o.profile)==='portrait'?'portrait':'landscape',other=prof==='portrait'?'landscape':'portrait';
  const cur=v&&isFinite(v.rot)?v.rot:0;
  const next=((Math.round(cur/90)*90+90)%360+360)%360;
  this._fpEdit(function(f){
    const r=f.rotate,o=r&&typeof r==='object'&&!Array.isArray(r)?r:{portrait:r==null?'auto':r,landscape:r==null?'auto':r};
    const nr={};nr[prof]=next;nr[other]=o[other]!=null?o[other]:'auto';
    f.rotate=nr;
  });
  this._fpFlash(prof==='portrait'?'fp_rot_p':'fp_rot_l2');
};
// Free rotation (7.0.0-beta.4): a slider under the toolbar turns the plan by any angle for the
// layout profile the canvas shows (switch the device frame to set the other one). Dragging
// previews, letting go commits one undo step; ±90° and Auto sit next to it.
RocStudio.prototype._fpRotProf=function(){const v=this._fpView;return(v&&v.o&&v.o.profile)==='portrait'?'portrait':'landscape';};
RocStudio.prototype._fpRotSet=function(val,commit){
  const prof=this._fpRotProf(),other=prof==='portrait'?'landscape':'portrait';
  const upd=function(f){
    const r=f.rotate,o=r&&typeof r==='object'&&!Array.isArray(r)?r:{portrait:r==null?'auto':r,landscape:r==null?'auto':r};
    const nr={};nr[prof]=val;nr[other]=o[other]!=null?o[other]:'auto';
    if(nr.portrait==='auto'&&nr.landscape==='auto')delete f.rotate;else f.rotate=nr;
  };
  if(!commit){
    const tmp=JSON.parse(rsJ(this._fpCfg()));upd(tmp);this._fpTmp=tmp;this._fpPreview();this._fpTmp=null;return;
  }
  this._fpEdit(function(f){upd(f);},'props','fp-rotate');
};
RocStudio.prototype._fpRotPop=function(show){
  const self=this;
  if(!this._fpRotEl){
    const box=rsEl('span',{class:'fprot',role:'group','aria-label':this.t('fp_rot')});
    const lab=rsEl('span',{class:'fprot-p'});
    const rng=rsEl('input',{type:'range',min:'0',max:'359',step:'1','aria-label':this.t('fp_rot_angle')});
    const num=rsEl('input',{type:'number',min:'0',max:'359',step:'1',class:'fprot-n','aria-label':this.t('fp_rot_angle')});
    // near a multiple of 15° the slider snaps to it (0, 45, 90… are what people want most)
    const snap=function(v){v=((Math.round(+v)%360)+360)%360;const q=Math.round(v/15)*15;return(Math.abs(q-v)<=2?q:v)%360;};
    rng.addEventListener('input',function(){const v=snap(rng.value);num.value=v;self._fpRotSet(v,false);});
    rng.addEventListener('change',function(){self._fpRotSet(snap(rng.value),true);});
    num.addEventListener('change',function(){const v=snap(num.value||0);num.value=v;rng.value=v;self._fpRotSet(v,true);});
    const step=function(d){const cur=self._fpView&&isFinite(self._fpView.rot)?self._fpView.rot:0;self._fpRotSet(((Math.round(cur)+d)%360+360)%360,true);};
    box.appendChild(lab);box.appendChild(rng);box.appendChild(num);box.appendChild(rsEl('span',{text:'°'}));
    box.appendChild(rsEl('button',{type:'button',class:'btn sm',title:this.t('fp_rot_m90'),'aria-label':this.t('fp_rot_m90'),onclick:function(){step(-90);}},[rsIcon('mdi:rotate-left')]));
    box.appendChild(rsEl('button',{type:'button',class:'btn sm',title:this.t('fp_rot_p90'),'aria-label':this.t('fp_rot_p90'),onclick:function(){step(90);}},[rsIcon('mdi:rotate-right')]));
    box.appendChild(rsEl('button',{type:'button',class:'btn sm','data-act':'fp-rot-auto',title:this.t('fp_rot_auto_t'),onclick:function(){self._fpRotSet('auto',true);}},[this.t('fp_rot_auto')]));
    this._fpRotEl=box;this._fpRotLab=lab;this._fpRotRng=rng;this._fpRotNum=num;
    box.hidden=true;
    this._fpBar.parentNode.insertBefore(box,this._fpBar.nextSibling);
  }
  this._fpRotEl.hidden=!show;
  if(this._fpRotBtn)this._fpRotBtn.setAttribute('aria-expanded',String(!!show));
  this._fpRotSync();
};
RocStudio.prototype._fpRotSync=function(){
  if(!this._fpRotEl||this._fpRotEl.hidden)return;
  const prof=this._fpRotProf(),r=this._fpCfg().rotate;
  const own=r&&typeof r==='object'&&!Array.isArray(r)?r[prof]:r;
  const cur=this._fpView&&isFinite(this._fpView.rot)?Math.round(this._fpView.rot):0;
  this._fpRotLab.textContent=this.t(prof==='portrait'?'fp_rot_for_p':'fp_rot_for_l')+(own==null||own==='auto'?' · '+this.t('fp_rot_auto'):'');
  if(document.activeElement!==this._fpRotNum&&(!this._sr||this._sr.activeElement!==this._fpRotNum))this._fpRotNum.value=cur;
  this._fpRotRng.value=cur;
};
RocStudio.prototype._fpFlip=function(){
  const seq=['none','horizontal','vertical','both'],cur=this._fpCfg().mirror,i=seq.indexOf(cur);
  const next=seq[(i<0?0:i)+1>=seq.length?0:(i<0?0:i)+1];
  this._fpEdit(function(f){if(next==='none')delete f.mirror;else f.mirror=next;});
  this._fpFlash('fp_flip_'+next);
};
RocStudio.prototype._fpVacuums=function(){
  const self=this;
  this._fpGeom().then(function(G){
    const fp=self._fpCfg(),S=(self.hass&&self.hass.states)||{},ids=rsFpSensors(self.hass);
    const body=rsEl('div',{class:'fpimp'});
    body.appendChild(rsEl('p',{text:self.t('fp_vacs_body')}));
    if(!ids.length)body.appendChild(rsEl('p',{class:'pf-sub',text:self.t('fp_imp_none')}));
    const cur=Array.isArray(fp.vacuums)?fp.vacuums.map(function(x){return x&&typeof x==='object'?x.entity:x;}):null;
    const rows=[];
    ids.forEach(function(id){
      const f=rsFpVacuumFit(G,self.hass,fp,id),old=Array.isArray(fp.vacuums)?fp.vacuums.find(function(x){return x&&typeof x==='object'&&x.entity===id;}):null;
      const ok=!!(f.same||f.transform);
      const cb=rsEl('input',{type:'checkbox','data-fpvac':id});
      cb.checked=ok&&(cur?cur.indexOf(id)>=0:!!f.same);cb.disabled=!ok;
      const st=f.same?self.t('fp_vac_same'):(f.transform?self.t('fp_vac_fit',{n:f.transform.rooms,e:f.transform.rms}):self.t(f.err==='few'?'fp_vac_few':'fp_vac_nosrc'));
      const nm=String(((S[id]||{}).attributes||{}).friendly_name||id);
      // v6.51.0: its colours — the robot, its dry line and badge; the mop's band (empty = automatic)
      const col=function(k,title){
        const i=rsEl('input',{type:'color','data-fpvaccol':id+':'+k,title:self.t(title),'aria-label':self.t(title)+' — '+nm});
        const v=old&&typeof old[k]==='string'&&/^#[0-9a-f]{6}$/i.test(old[k])?old[k]:'';
        // 7.0.0-beta.3: unset → the colour the plan shows now (palette by list order, or the theme's)
        let shown='';try{const vc=self._fpView&&typeof self._fpView._vacColors==='function'?self._fpView._vacColors(id):null;shown=vc?(k==='color'?vc.robot:vc.wet):'';}catch(_){}
        i.value=v||(/^#[0-9a-f]{6}$/i.test(shown)?shown:(k==='color'?'#03a9f4':'#7dd3fc'));i._set=!!v;
        i.addEventListener('input',function(){i._set=true;});
        return i;
      };
      const cc=col('color','fp_vac_color'),mc=col('mop_color','fp_vac_mop');
      body.appendChild(rsEl('div',{class:'fpimp-row'},[rsEl('label',{class:'fpimp-opt'},[cb,rsEl('span',{text:nm}),rsEl('span',{class:'pf-sub',text:' — '+st})]),cc,mc]));
      rows.push({id:id,cb:cb,f:f,old:old,cc:cc,mc:mc});
    });
    // 7.8.0: vacuums without AnyVac — a vacuum entity cleans a room by its Home Assistant area
    // (vacuum.clean_area); one that has an AnyVac map is listed above as that map
    const E=(self.hass&&self.hass.entities)||{},D=(self.hass&&self.hass.devices)||{},duids={};
    ids.forEach(function(id){const a=S[id]&&S[id].attributes;if(a&&a.duid)duids[String(a.duid)]=1;});
    const hasAv=function(v){const d=E[v]&&D[E[v].device_id];return!!(d&&Array.isArray(d.identifiers)&&d.identifiers.some(function(p){return Array.isArray(p)&&duids[String(p[1])];}));};
    const plain=Object.keys(S).filter(function(v){return v.indexOf('vacuum.')===0&&(!hasAv(v)||(cur&&cur.indexOf(v)>=0));}).sort();
    if(plain.length)body.appendChild(rsEl('p',{class:'pf-sub',text:self.t('fp_vacs_plain')}));
    plain.forEach(function(id){
      const old=Array.isArray(fp.vacuums)?fp.vacuums.find(function(x){return x&&typeof x==='object'&&x.entity===id;}):null;
      const cb=rsEl('input',{type:'checkbox','data-fpvac':id});cb.checked=!!(cur&&cur.indexOf(id)>=0);
      const area=((Number(S[id]&&S[id].attributes&&S[id].attributes.supported_features)||0)&16384)!==0;
      const nm=String(((S[id]||{}).attributes||{}).friendly_name||id);
      const cc=rsEl('input',{type:'color','data-fpvaccol':id+':color',title:self.t('fp_vac_color'),'aria-label':self.t('fp_vac_color')+' — '+nm});
      const v=old&&typeof old.color==='string'&&/^#[0-9a-f]{6}$/i.test(old.color)?old.color:'';
      cc.value=v||'#03a9f4';cc._set=!!v;cc.addEventListener('input',function(){cc._set=true;});
      body.appendChild(rsEl('div',{class:'fpimp-row'},[rsEl('label',{class:'fpimp-opt'},[cb,rsEl('span',{text:nm}),rsEl('span',{class:'pf-sub',text:' — '+self.t(area?'fp_vac_area':'fp_vac_noarea')})]),cc]));
      rows.push({id:id,cb:cb,f:{same:true},old:old,cc:cc,mc:{_set:false},plain:true});
    });
    self._panel(self.t('fp_vacs'),[body],[
      {label:self.t('ok'),cls:'primary',id:'fp-vacs-ok',fn:function(){
        const list=rows.filter(function(r){return r.cb.checked;}).map(function(r){
          const e={entity:r.id};
          // a transform the author tuned by hand stays; a new one comes from the fit
          if(!r.f.same)e.transform=r.old&&r.old.transform?r.old.transform:r.f.transform;
          if(r.cc._set)e.color=r.cc.value;
          if(r.mc._set)e.mop_color=r.mc.value;
          if(!r.plain&&r.old&&r.old.mop_opacity!=null)e.mop_opacity=r.old.mop_opacity;
          return Object.keys(e).length===1?r.id:e;
        });
        self._fpEdit(function(f){f.vacuums=list;});
      }},
      {label:self.t('fp_vacs_auto'),id:'fp-vacs-auto',fn:function(){self._fpEdit(function(f){delete f.vacuums;});}},
      {label:self.t('cancel'),id:'cancel'}]);
  });
};
// ---- the photo background (v6.50.0, V7_PLAN D11) ----
function rsCallSvcResp(hass,domain,service,data){
  if(!hass||typeof hass.callWS!=='function')return Promise.reject(new Error('no connection'));
  return hass.callWS({type:'call_service',domain:domain,service:service,service_data:data,return_response:true}).then(function(r){return r&&r.response;});
}
// AnyVac's snapshot of the plan's home frame: its crop box in home px → the background's place
function rsFpSnapshotBg(fp,res){
  const src=fp&&fp.source;if(!res||!res.path||!res.crop||!src||!Array.isArray(src.origin_px))return null;
  const k=Number(src.mm_per_px)/1000,c=res.crop;
  const bg={image:String(res.path),x:rsFpR((c.x0-src.origin_px[0])*k),y:rsFpR((c.y0-src.origin_px[1])*k),scale:k,width_px:c.x1-c.x0,height_px:c.y1-c.y0,opacity:1};
  if(Array.isArray(res.fiducials)&&res.fiducials.length)bg.fiducials=res.fiducials;
  if(res.frame_id)bg.frame=String(res.frame_id);
  return bg;
}
// AnyVac's fiducial anchors ({home_px, floor_pct}) → the background's scale, rotation and place:
// a least-squares similarity from image pixels to plan metres
function rsFpAnchorFit(fp,anchors,w,h){
  const src=fp&&fp.source;if(!src||!Array.isArray(src.origin_px)||!(w>0&&h>0))return null;
  const k=Number(src.mm_per_px)/1000;
  const P=(anchors||[]).filter(function(a){return a&&a.home_px&&a.floor_pct;}).map(function(a){return{u:[a.floor_pct.x/100*w,a.floor_pct.y/100*h],p:[(a.home_px.x-src.origin_px[0])*k,(a.home_px.y-src.origin_px[1])*k]};});
  if(P.length<2)return null;
  const n=P.length,mu=[0,0],mp=[0,0];P.forEach(function(x){mu[0]+=x.u[0]/n;mu[1]+=x.u[1]/n;mp[0]+=x.p[0]/n;mp[1]+=x.p[1]/n;});
  let re=0,im=0,nn=0;
  P.forEach(function(x){const ux=x.u[0]-mu[0],uy=x.u[1]-mu[1],px=x.p[0]-mp[0],py=x.p[1]-mp[1];re+=ux*px+uy*py;im+=ux*py-uy*px;nn+=ux*ux+uy*uy;});
  if(!(nn>0))return null;
  const a=re/nn,b=im/nn,sc=Math.hypot(a,b);
  return{x:rsFpR(mp[0]-(a*mu[0]-b*mu[1])),y:rsFpR(mp[1]-(b*mu[0]+a*mu[1])),scale:sc,rotation:Math.round(Math.atan2(b,a)*180/Math.PI*100)/100,width_px:w,height_px:h};
}
RocStudio.prototype._fpBackground=function(){
  const self=this,fp=this._fpCfg(),bg=fp.background&&typeof fp.background==='object'?fp.background:{};
  const body=rsEl('div',{class:'fpimp'});
  const url=rsEl('input',{type:'text',class:'pf-in','data-fp':'bg-url',placeholder:'/local/plan-render.png'});url.value=bg.image||'';
  const msg=rsEl('div',{class:'pf-sub','data-fp':'bg-msg'});
  const up=rsPicButton({t:function(k,v){return self.t(k,v);},hass:self.hass,I:self.I,msg:msg,max:RS_PIC_PLAN,onUrl:function(u){url.value=u;}});
  const floors=rsEl('input',{type:'checkbox','data-fp':'bg-floors'});floors.checked=!!bg.floors;
  body.appendChild(rsEl('p',{text:this.t('fp_bg_body')}));
  body.appendChild(rsEl('div',{class:'fpimp-row'},[url].concat(up)));
  body.appendChild(rsEl('label',{class:'fpimp-opt'},[floors,rsEl('span',{text:this.t('fp_bg_floors')})]));
  body.appendChild(msg);
  const fail=function(e){msg.textContent=self.t('fp_bg_err',{m:String(e&&e.message||e)});};
  const load=function(u){return new Promise(function(ok,ko){const img=new Image();img.onload=function(){ok([img.naturalWidth||1000,img.naturalHeight||700]);};img.onerror=function(){ko(new Error(self.t('fp_trace_err')));};img.src=u;});};
  const src=fp.source&&fp.source.anyvac&&Array.isArray(fp.source.origin_px);
  // the image itself: a new picture of the same canvas keeps the place (an edited snapshot)
  const use=function(){
    const u=url.value.trim();if(!u){self._fpEdit(function(f){delete f.background;});return;}
    load(u).then(function(sz){
      self._fpEdit(function(f){
        const o=f.background&&typeof f.background==='object'?f.background:{};
        const b=Object.assign({opacity:1},o,{image:u});
        if(Number(o.scale)>0&&Number(o.width_px)>0){b.scale=Number(o.scale)*Number(o.width_px)/sz[0];}
        else{const G=self.G,all=[];(f.rooms||[]).forEach(function(r){(G?G.poly(r.polygon):[]).forEach(function(p){all.push(p);});});const bb=all.length&&G?G.bbox(all):[0,0,12,5];b.x=bb[0];b.y=bb[1];b.scale=Math.max(2,bb[2]-bb[0])/sz[0];}
        b.width_px=sz[0];b.height_px=sz[1];
        if(floors.checked)b.floors=true;else delete b.floors;
        f.background=b;
      });
    },fail);
  };
  const btns=[{label:this.t('fp_trace_go'),cls:'primary',id:'fp-bg-ok',fn:use}];
  if(src)btns.push({label:this.t('fp_bg_snap'),id:'fp-bg-snap',keep:true,fn:function(){
    msg.textContent=self.t('fp_bg_working');
    rsCallSvcResp(self.hass,'anyvac','snapshot_map_as_floorplan',{frame:'home',frame_id:fp.source.frame,fiducials:true,name:'room_card_plan'}).then(function(res){
      const b=rsFpSnapshotBg(fp,res);if(!b)throw new Error(self.t('fp_bg_bad'));
      self._fpEdit(function(f){f.background=Object.assign(b,floors.checked?{floors:true}:{});});
      url.value=b.image;msg.textContent=self.t('fp_bg_snapped');
    }).catch(fail);
  }});
  if(src&&Array.isArray(bg.fiducials)&&bg.fiducials.length)btns.push({label:this.t('fp_bg_fit'),id:'fp-bg-fit',keep:true,fn:function(){
    const u=url.value.trim();if(!u)return;
    msg.textContent=self.t('fp_bg_working');
    Promise.all([rsCallSvcResp(self.hass,'anyvac','detect_floorplan_fiducials',{path:u,fiducials:bg.fiducials}),load(u)]).then(function(r){
      const fit=rsFpAnchorFit(fp,r[0]&&r[0].home_anchors,r[1][0],r[1][1]);if(!fit)throw new Error(self.t('fp_bg_bad'));
      self._fpEdit(function(f){f.background=Object.assign({},f.background||{},fit,{image:u});});
      msg.textContent=self.t('fp_bg_fitted',{n:r[0].found});
    }).catch(fail);
  }});
  if(bg.image)btns.push({label:this.t('fp_trace_remove'),cls:'danger',id:'fp-bg-del',fn:function(){self._fpEdit(function(f){delete f.background;});}});
  btns.push({label:this.t('cancel'),id:'cancel'});
  this._panel(this.t('fp_bg'),[body],btns);
};
// ---- tracing over an image (a floor plan picture, a scan) ----
RocStudio.prototype._fpTrace=function(){
  const self=this,fp=this._fpCfg(),tr=fp.trace&&typeof fp.trace==='object'?fp.trace:{};
  const body=rsEl('div',{class:'fpimp'});
  const url=rsEl('input',{type:'text',class:'pf-in','data-fp':'trace-url',placeholder:'/local/floorplan.png'});url.value=tr.image||'';
  const msg=rsEl('div',{class:'pf-sub'});
  const up=rsPicButton({t:function(k,v){return self.t(k,v);},hass:self.hass,I:self.I,msg:msg,max:RS_PIC_PLAN,onUrl:function(u){url.value=u;}});
  body.appendChild(rsEl('p',{text:this.t('fp_trace_body')}));
  body.appendChild(rsEl('div',{class:'fpimp-row'},[url].concat(up)));body.appendChild(msg);
  const set=function(u){
    if(!u){self._fpEdit(function(f){delete f.trace;});return;}
    const img=new Image();
    img.onload=function(){
      const w=img.naturalWidth||1000,h=img.naturalHeight||700;
      const G=self.G,all=[];(fp.rooms||[]).forEach(function(r){(G?G.poly(r.polygon):[]).forEach(function(p){all.push(p);});});
      const span=all.length&&G?Math.max(2,G.bbox(all)[2]-G.bbox(all)[0]):12;
      self._fpEdit(function(f){f.trace=Object.assign({opacity:0.5,x:0,y:0},f.trace&&f.trace.image===u?f.trace:{},{image:u,width_px:w,height_px:h});if(!(Number(f.trace.scale)>0))f.trace.scale=rsFpR(span/w*1000)/1000;});
      self._fpTool('calib');self._fpFlash('fp_trace_calib');
    };
    img.onerror=function(){self._panel(self.t('fp_trace'),[self.t('fp_trace_err')],[{label:self.t('ok'),cls:'primary',id:'cancel'}]);};
    img.src=u;
  };
  const btns=[{label:this.t('fp_trace_go'),cls:'primary',id:'fp-trace-ok',fn:function(){set(url.value.trim());}}];
  if(tr.image)btns.push({label:this.t('fp_trace_calib_btn'),id:'fp-trace-calib',fn:function(){self._fpTool('calib');}},{label:this.t('fp_trace_remove'),cls:'danger',id:'fp-trace-del',fn:function(){set('');}});
  btns.push({label:this.t('cancel'),id:'cancel'});
  this._panel(this.t('fp_trace'),[body],btns);
};
// two points clicked on the traced image: their real distance sets the image's scale
RocStudio.prototype._fpCalibAsk=function(a,b){
  const self=this,st=this._fpState();
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const inp=rsEl('input',{type:'number',step:'0.01',min:'0.1',class:'pf-in','data-fp':'calib-m'});inp.value=String(rsFpR(d));
  const done=function(){st.draft=null;st.tool='select';self._fpChrome();self._fpDraw();};
  this._panel(this.t('fp_trace_calib_t'),[this.t('fp_trace_calib_q',{d:rsFpR(d)}),inp],[
    {label:this.t('ok'),cls:'primary',id:'fp-calib-ok',fn:function(){
      const real=parseFloat(inp.value);
      if(real>0&&d>0)self._fpEdit(function(f){if(f.trace){const k=real/d;f.trace.scale=Number(f.trace.scale)*k;f.trace.x=rsFpR((Number(f.trace.x)||0)*k);f.trace.y=rsFpR((Number(f.trace.y)||0)*k);}});
      done();
    }},{label:this.t('cancel'),id:'cancel',fn:done}]);
};
// ---- The visible part of a blind, drawn on the photo (8.20.0) ---------------------------------------
// `clip_path` cuts away what stands in front of a blind or a projection screen on the photo (a sofa,
// heads, a lamp). Here its corners are dragged on the canvas: a corner moves, a point in the middle
// of an edge becomes a new corner, Delete (or a double click) takes one out. Every drag is one
// change and one undo step; the key stays a plain CSS polygon in % of the blind.
const RS_CLIP_FULL=[[0,0],[100,0],[100,100],[0,100]];
function rsClipParse(s){
  const m=/^\s*polygon\(\s*(?:(?:nonzero|evenodd)\s*,)?([^()]*)\)\s*$/i.exec(String(s||''));if(!m)return null;
  const pts=m[1].split(',').map(function(p){const q=p.trim().split(/\s+/);return q.length===2&&q.every(function(x){return/^-?[\d.]+%$/.test(x)||/^0(px)?$/.test(x);})?q.map(parseFloat):null;});
  return pts.length>=3&&pts.every(Boolean)?pts:null;
}
function rsClipStr(pts){const r=function(v){return Math.round(v*10)/10+'%';};return'polygon('+pts.map(function(p){return r(p[0])+' '+r(p[1]);}).join(', ')+')';}
function rsClipIsFull(pts){return pts.length===4&&RS_CLIP_FULL.every(function(c){return pts.some(function(p){return Math.abs(p[0]-c[0])<.05&&Math.abs(p[1]-c[1])<.05;});});}
// 8.21.0: the same tool sets the four corners of a TV (`quad`): no more corners, no fewer, and they may lie anywhere on
// the photo. The element's box is then what the four corners take up.
// 8.29.0: and of the glass of a boiler; with key `display`, of the boiler's own display, in % of the box, which then stays as it is.
RocStudio.prototype._clipStart=function(id,quad,key){
  const self=this;this._cancelPlace();this._clipEnd();this._zoomEnd();
  if(this.mode!=='arrange')this._setMode('arrange');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','clip'+(quad?' q':''));svg.setAttribute('role','application');
  const q0=quad&&(this._findItem('element',id)||{}).item,rl=!!q0&&rsIsRl(q0),see=!!q0&&!!rsSee(q0),k0=quad?key==='display'?(rsSee(q0)&&rsSee(q0).dkey)||'display':'corners':null,hint=!quad?'clip_hint':k0==='window'?'se_window_hint':k0==='floor'?'se_floor_hint':k0==='display'?'bo_disp_hint':see?'bo_hint':rl?'rl_hint':'tv_hint';svg.setAttribute('aria-label',this.t(hint));
  this._cutS={id:String(id),type:quad||this.sel&&this.sel.type==='element'&&this.sel.id===String(id)?'element':'blind',rl:rl,quad:!!quad,key:k0,hint:hint,svg:svg,v:-1,tmp:null,drag:null,wi:this.wi?Object.assign({},this.wi):null};
  // it is only seen while it is down
  if(rl)this.setWhatIf({lit:'on'});else if(see)this.setWhatIf({heat:'on'});else if(quad)this.setWhatIf({film:'on'});
  else if(this._cutS.type==='element'){const e=(this._findItem('element',id)||{}).item;if(e&&rsSee(e))this.setWhatIf({heat:'on'});else if(e&&rsIsWx(e))this.setWhatIf({blind:'open'});} // 8.34.0: any element may be cut
  else if(!(this.wi&&this.wi.film))this.setWhatIf({blind:'closed'});
  this._stage.appendChild(svg);
  svg.addEventListener('pointerdown',function(e){
    if(e.button>0)return;e.preventDefault();e.stopPropagation();
    const C=self._cutS,b=self._clipBox();if(!C||!b)return;
    self._clipFocus();
    const pts=self._clipPts(),x=e.clientX-b.sx,y=e.clientY-b.sy,R=C.quad?60:e.pointerType==='touch'?22:13;
    if(C.quad){self._quadDown(e,b,pts,x,y);return;}
    // the nearest corner; between corners, the nearest middle of an edge
    const dist=function(p){return Math.hypot(b.x+p[0]/100*b.w-x,b.y+p[1]/100*b.h-y);},mid=function(p,k){const n=pts[(k+1)%pts.length];return[(p[0]+n[0])/2,(p[1]+n[1])/2];};
    const best=function(l){let m=-1,d=R;l.forEach(function(p,k){const q=dist(p);if(q<=d){d=q;m=k;}});return{k:m,d:d};};
    const c=best(pts),ms=pts.map(mid),m=best(ms);let i=c.k;
    if(m.k>=0&&(i<0||m.d<c.d-3)){i=m.k+1;pts.splice(i,0,ms[m.k]);}
    C.v=i;if(i>=0){C.tmp=pts;C.drag=e.pointerId;C.moved=false;try{svg.setPointerCapture(e.pointerId);}catch(_){}}
    self._clipDraw();
  });
  svg.addEventListener('pointermove',function(e){
    const C=self._cutS,b=self._clipBox();if(!C||C.drag!==e.pointerId||!b)return;
    if(C.grab){self._quadMove(e,b);return;}
    const L=self._clipLimits(b),q=function(v,i){return Math.max(L[i],Math.min(L[i+2],v));};
    C.tmp[C.v]=[q((e.clientX-b.sx-b.x)/b.w*100,0),q((e.clientY-b.sy-b.y)/b.h*100,1)];C.moved=true;self._clipDraw();
  });
  const up=function(e){
    const C=self._cutS;if(!C||C.drag!==e.pointerId)return;
    const pts=C.tmp,ok=C.moved&&e.type==='pointerup',G=C.grab;C.drag=null;C.tmp=null;C.grab=null;
    if(ok&&G&&G.spot)self._spotSet(G.spot,G.at);else if(ok)self._clipSet(pts,!!(G&&G.all));else self._clipDraw();
  };
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();self._clipDel();});
  // the canvas moves under it (a new config, another frame, a resized window)
  this._cutS.iv=setInterval(function(){
    const C=self._cutS;if(!C)return;
    if(!self.sel||self.sel.type!==C.type||self.sel.id!==C.id){self._clipEnd();return;}
    if(C.drag!=null)return;
    const s=C.svg.getBoundingClientRect();if(Math.abs(s.width-C.sw)>1||Math.abs(s.height-C.sh)>1)self._clipZoom();
    self._clipDraw();
  },150);
  this._applyLayerCss();this._renderSelBar();this._clipZoom();this._clipDraw();
};
// 8.30.0: four corners are more than four corners: inside them the whole picture is moved, an edge is moved by its middle, and the
// thermometer and the fan of a water heater by theirs. What is held: a corner (C.v), or C.grab {all | edge | spot}.
RocStudio.prototype._quadDown=function(e,b,pts,x,y){
  const C=this._cutS,N=e.pointerType==='touch'?26:15,px=function(p){return[b.x+p[0]/100*b.w,b.y+p[1]/100*b.h];},P=pts.map(px),D=function(p){return Math.hypot(p[0]-x,p[1]-y);};
  const near=function(l,r){let m=-1,d=r;l.forEach(function(p,k){const q=D(p);if(q<=d){d=q;m=k;}});return{k:m,d:d};};
  const c=near(P,N),m=near(P.map(function(p,k){const n=P[(k+1)%4];return[(p[0]+n[0])/2,(p[1]+n[1])/2];}),N),S=this._spots(pts),s=near(S.map(function(o){return px(o.at);}),N);
  const inside=P.every(function(p,i){const a=P[(i+1)%4];return(a[0]-p[0])*(y-p[1])-(a[1]-p[1])*(x-p[0])>0;});
  C.v=-1;C.grab=null;
  if(c.k>=0&&c.d<=m.d&&c.d<=s.d)C.v=c.k;else if(s.k>=0&&s.d<=m.d)C.grab={spot:S[s.k].k,at:S[s.k].at};else if(m.k>=0)C.grab={edge:m.k};else if(inside)C.grab={all:true};
  else C.v=near(P,60).k;
  if(C.v>=0||C.grab){C.tmp=pts;if(C.grab)Object.assign(C.grab,{x:x,y:y,p:pts.map(function(p){return p.slice();}),s:C.grab.at});C.drag=e.pointerId;C.moved=false;try{C.svg.setPointerCapture(e.pointerId);}catch(_){}}
  this._clipDraw();
};
RocStudio.prototype._quadMove=function(e,b){
  const C=this._cutS,G=C.grab,L=this._clipLimits(b);let dx=(e.clientX-b.sx-G.x)/b.w*100,dy=(e.clientY-b.sy-G.y)/b.h*100;
  const keep=function(l){dx=Math.max.apply(null,l.map(function(p){return L[0]-p[0];}).concat(Math.min.apply(null,l.map(function(p){return L[2]-p[0];}).concat(dx))));dy=Math.max.apply(null,l.map(function(p){return L[1]-p[1];}).concat(Math.min.apply(null,l.map(function(p){return L[3]-p[1];}).concat(dy))));};
  C.moved=true;
  if(G.spot){G.at=[G.s[0]+dx,G.s[1]+dy];this._clipDraw();return;}
  let l=[0,1,2,3];
  if(G.edge>=0){ // only across itself: the size changes, the slant stays
    l=[G.edge,(G.edge+1)%4];const p=G.p[l[0]],q=G.p[l[1]],nx=-(q[1]-p[1])*b.h,ny=(q[0]-p[0])*b.w,n=nx*nx+ny*ny||1,t=(dx*b.w*nx+dy*b.h*ny)/n;dx=t*nx/b.w;dy=t*ny/b.h;
  }
  keep(l.map(function(i){return G.p[i];}));
  C.tmp=G.p.map(function(p,i){return l.indexOf(i)<0?p.slice():[p[0]+dx,p[1]+dy];});this._clipDraw();
};
// the thermometer and the fan of a water heater, where they lie in % of the box
RocStudio.prototype._spots=function(pts){
  const C=this._cutS,f=C&&C.key==='corners'&&this._findItem(C.type,C.id),D=f&&rsSee(f.item),c=D&&D.spots?f.item.card:null,H=c&&rsQuadH(pts);if(!H)return[];
  return D.spots.filter(function(k){return Array.isArray(c[k])&&c[k].length===3;}).map(function(k){
    const s=c[k].map(Number),at=C.grab&&C.grab.spot===k&&C.tmp?C.grab.at:H.to(s[0]/100,s[1]/100);return{k:k,at:at,r:s[2]/100*(Math.hypot(pts[1][0]-pts[0][0],0)+Math.hypot(pts[2][0]-pts[3][0],0))/2};});
};
RocStudio.prototype._spotSet=function(k,at){
  const C=this._cutS,tg=this._propsTarget(),H=rsQuadH(this._clipPts());if(!H||tg.kind!=='element'||tg.type!=='element'||tg.id!==C.id)return;
  const p=H.back(at[0],at[1]).map(function(v){return Math.round(v*1000)/10;});
  this._propsSet(tg,function(it){it.card=Object.assign({},it.card);it.card[k]=[p[0],p[1],it.card[k][2]];},k+'#'+Date.now());this._syncProps(true);this._clipDraw();
};
// The canvas goes closer (8.21.0; for any element since 8.22.0): `b`, a box on the stage in screen px, ends in its middle
// and takes up at most kx of its width and ky of its height — 1 to 5 times closer. Returns how many times.
RocStudio.prototype._closer=function(b,kx,ky){
  const f=this._fbox,s=this._stage.getBoundingClientRect(),o=f.getBoundingClientRect();
  const z=Math.max(1,Math.min(5,s.width*kx/b.w,s.height*ky/b.h)),ox=o.left-s.left,oy=o.top-s.top;
  f.style.transformOrigin='0 0';
  f.style.transform='translate('+(s.width/2-ox-(b.x+b.w/2-ox)*z).toFixed(1)+'px,'+(s.height/2-oy-(b.y+b.h/2-oy)*z).toFixed(1)+'px) scale('+z.toFixed(3)+')';
  return z;
};
RocStudio.prototype._clipZoom=function(){
  const C=this._cutS;if(!C||!this._fbox)return;
  this._fbox.style.transform='';
  const b=this._clipBox(),s=C.svg.getBoundingClientRect();C.sw=s.width;C.sh=s.height;if(!b)return;
  this._closer(b,C.quad?.6:.86,C.quad?.6:.8);
};
// ---- closer to the selected element (8.22.0) ----
// It stays while the element is selected, also while it is moved and resized; the grid it snaps to gets finer with it.
RocStudio.prototype._zoomStart=function(){
  const s=this.sel;if(!s||this.multi.length||!RS_TYPES[s.type]||!RS_TYPES[s.type].canvas)return;
  if(this.mode!=='arrange')this._setMode('arrange');
  this._zoomEnd();
  const f=this._findItem(s.type,s.id);
  this._zoom={type:s.type,id:s.id,room:this.roomIdx,z:1,wi:this.wi?Object.assign({},this.wi):null,own:false};
  if(f&&rsIsWx(f.item)){this._zoom.own=true;this.setWhatIf({blind:'open',film:undefined});} // a window is seen only behind an open blind
  // an element that was hidden (a window behind a blind) is drawn with the card's next update
  const self=this,Z=this._zoom;let n=0;
  const go=function(){if(self._zoom!==Z||!self._card)return;if(self._zoomFit())return;if(++n<8)setTimeout(go,90);else{self._zoomEnd();self._renderSelBar();}};
  go();this._renderSelBar();
};
RocStudio.prototype._zoomFit=function(){
  const Z=this._zoom,card=this._card,ct=card&&card.shadowRoot&&card.shadowRoot.querySelector('.content');if(!Z||!ct||typeof card._rocBox!=='function')return false;
  this._fbox.style.transform='';
  const p=card._rocBox(Z.type,Z.id),c=ct.getBoundingClientRect(),s=this._stage.getBoundingClientRect();if(!p||!(p.w>0&&p.h>0))return false;
  Z.z=this._closer({x:c.left-s.left+p.l/100*c.width,y:c.top-s.top+p.t/100*c.height,w:p.w/100*c.width,h:p.h/100*c.height},.6,.6);
  card._rocZoom=Z.z;this._applyLayerCss();return true;
};
// from close up: handles of their own size, and only the element itself takes the pointer — what lies over it (a rolled up
// screen over a window) is out of the way
RocStudio.prototype._zoomCss=function(){
  const Z=this._zoom,k=(1/(Z.z*(this._scale||1))).toFixed(3),at={zone:'data-z',icon:'data-ico',label:'data-lbl',gauge:'data-gauge',blind:'data-gauge',element:'data-el',vacuum_widget:'data-vw'}[Z.type];
  const q=at?'.content ['+at+'="'+((Z.type==='blind'?'__bl_':'')+Z.id).replace(/["\\]/g,'\\$&')+'"]':'';
  return'.content .roc-rh{zoom:'+k+';}.content *{outline-width:calc(2px*'+k+')!important;}'+(q?'.content *{pointer-events:none!important;}'+q+','+q+' .roc-rh{pointer-events:auto!important;}':'');
};
RocStudio.prototype._zoomEnd=function(){
  const Z=this._zoom;if(!Z)return;this._zoom=null;
  this._fbox.style.transform='';if(this._card)this._card._rocZoom=1;
  if(Z.own){this.setWhatIf(null);if(Z.wi)this.setWhatIf(Z.wi);}
  this._applyLayerCss();
};
// another element, another room, several of them: back to the whole picture
RocStudio.prototype._zoomKeep=function(){
  const Z=this._zoom,s=this.sel;if(Z&&(!s||s.type!==Z.type||s.id!==Z.id||this.multi.length||this.roomIdx!==Z.room||this.mode!=='arrange'))this._zoomEnd();
};
RocStudio.prototype._clipEnd=function(){
  const C=this._cutS;if(!C)return;
  clearInterval(C.iv);C.svg.remove();this._cutS=null;if(this._fbox)this._fbox.style.transform='';
  this.setWhatIf(null);if(C.wi)this.setWhatIf(C.wi);
  this._applyLayerCss();this._renderSelBar();if(this._sr&&!this._sr.activeElement)this._clipFocus();
};
// the keys (Esc, Delete, Ctrl+Z) have to reach the studio: a button that was just pressed is drawn anew and loses them
RocStudio.prototype._clipFocus=function(){
  try{const a=this._sr.activeElement;if(a)a.blur();const h=this._sr.host;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}catch(_){}
};
// the blind's box on the stage, in screen px
RocStudio.prototype._clipBox=function(){
  const C=this._cutS,sr=this._card&&this._card.shadowRoot;if(!C||!sr)return null;
  const el=C.type==='element'?[...sr.querySelectorAll('.content>.elcont')].find(function(x){return x.getAttribute('data-el')===C.id;}):[...sr.querySelectorAll('[data-gauge]')].find(function(x){return x.getAttribute('data-gauge')==='__bl_'+C.id;});if(!el)return null;
  const r=el.getBoundingClientRect(),s=C.svg.getBoundingClientRect();
  return r.width>0&&r.height>0?{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,sx:s.left,sy:s.top}:null;
};
// how far a corner may go, in % of the box: to its edges, a TV's to the edges of the photo
RocStudio.prototype._clipLimits=function(b){
  const C=this._cutS,ct=C&&C.quad&&this._card.shadowRoot.querySelector('.content');if(!ct)return[0,0,100,100];
  const r=ct.getBoundingClientRect();return[(r.left-b.sx-b.x)/b.w*100,(r.top-b.sy-b.y)/b.h*100,(r.right-b.sx-b.x)/b.w*100,(r.bottom-b.sy-b.y)/b.h*100];
};
RocStudio.prototype._clipPts=function(){
  const C=this._cutS,f=C&&this._findItem(C.type,C.id);
  if(C&&C.quad&&!C.tmp){const q=f&&f.item.card&&f.item.card[C.key];return(Array.isArray(q)&&q.length===4&&q.every(function(p){return Array.isArray(p)&&p.length===2;})?q:C.key!=='corners'?(rsSee(f.item)&&rsSee(f.item).display)||[[25,108],[75,108],[75,128],[25,128]]:RS_CLIP_FULL).map(function(p){return p.map(Number);});}
  return(C&&C.tmp)||(rsClipParse(f&&f.item.clip_path)||RS_CLIP_FULL).map(function(p){return p.slice();});
};
// four corners → the element's box around them (in % of the photo) and the corners in it (pure)
function rsQuadBox(pts,b,ct){
  const p=pts.map(function(q){return[(b.x+q[0]/100*b.w-ct.x)/ct.w*100,(b.y+q[1]/100*b.h-ct.y)/ct.h*100];}),R=function(v,k){return Math.round(v*k)/k;};
  const xs=p.map(function(q){return q[0];}),ys=p.map(function(q){return q[1];}),l=Math.min.apply(null,xs),t=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-l,h=Math.max.apply(null,ys)-t;
  if(!(w>.5&&h>.5))return null;
  return{pos:{top:R(t,100)+'%',left:R(l,100)+'%',width:R(w,100)+'%',height:R(h,100)+'%'},corners:p.map(function(q){return[R((q[0]-l)/w*100,10),R((q[1]-t)/h*100,10)];})};
}
// points in % of a box, as they are in % of the box around pts (pure)
function rsQuadIn(d,pts){
  const X=pts.map(function(p){return p[0];}),Y=pts.map(function(p){return p[1];}),l=Math.min.apply(null,X),t=Math.min.apply(null,Y),w=Math.max.apply(null,X)-l,h=Math.max.apply(null,Y)-t;
  return w>0&&h>0?d.map(function(p){return[Math.round((p[0]-l)/w*1000)/10,Math.round((p[1]-t)/h*1000)/10];}):null;
}
// round without a fold: a TV seen from anywhere is a convex quadrangle (pure)
// where a point of the flat picture (0–1, 0–1) lies in the corners q, and back (pure, 8.30.0)
function rsQuadH(q){
  const x0=q[0][0],y0=q[0][1],x1=q[1][0],y1=q[1][1],x2=q[2][0],y2=q[2][1],x3=q[3][0],y3=q[3][1],ax=x1-x2,bx=x3-x2,sx=x0-x1+x2-x3,ay=y1-y2,by=y3-y2,sy=y0-y1+y2-y3,d=ax*by-bx*ay;if(!d)return null;
  const g=(sx*by-bx*sy)/d,k=(ax*sy-sx*ay)/d,a=x1-x0+g*x1,b=x3-x0+k*x3,c=x0,e=y1-y0+g*y1,f=y3-y0+k*y3,i=y0;
  return{to:function(u,v){const w=g*u+k*v+1;return[(a*u+b*v+c)/w,(e*u+f*v+i)/w];},
    back:function(x,y){const A=a-g*x,B=b-k*x,E=e-g*y,F=f-k*y,D=A*F-B*E;return[((x-c)*F-B*(y-i))/D,(A*(y-i)-(x-c)*E)/D];}};
}
// the thermometer and the fan of a water heater ([x, y, r] in % of the glass) when its corners go from q to p: they stay where they
// are on the photo. w, h: the box both are in, px (pure)
function rsQuadSpot(s,q,p,w,h){
  const A=rsQuadH(q),B=rsQuadH(p),L=function(c){const l=function(i,j){return Math.hypot((c[i][0]-c[j][0])*w,(c[i][1]-c[j][1])*h);};return(l(0,1)+l(3,2))/2;};if(!A||!B||!(L(p)>0))return s;
  const a=A.to(s[0]/100,s[1]/100),b=B.back(a[0],a[1]),R=function(v){return Math.round(v*10)/10;};return[R(b[0]*100),R(b[1]*100),R(Math.max(.5,s[2]*L(q)/L(p)))];
}
function rsQuadOk(q){return q.every(function(p,i){const a=q[(i+1)%4],b=q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>1;});}
RocStudio.prototype._quadSet=function(pts,all){
  const C=this._cutS,b=this._clipBox(),r=this._card.shadowRoot.querySelector('.content').getBoundingClientRect(),tg=this._propsTarget();
  const n=b&&rsQuadOk(pts)?rsQuadBox(pts,b,{x:r.left-b.sx,y:r.top-b.sy,w:r.width,h:r.height}):null;
  if(!n||tg.kind!=='element'||tg.type!=='element'||tg.id!==C.id){this._clipDraw();return;} // a fold: the corner goes back
  if(C.key==='display'||C.key==='floor'||C.key==='window'){const q=pts.map(function(p){return p.map(function(v){return Math.round(v*10)/10;});});this._propsSet(tg,function(it){it.card=Object.assign({},it.card,{[C.key]:q});},'display#'+Date.now());this._syncProps(true);this._clipDraw();return;}
  const q0=this._clipPts();
  const pr=this.I.profile(this.work,this._vp().w,this._vp().h);
  this._propsSet(tg,function(it){
    // a position of its own for this orientation is changed there
    const own=it[pr]&&['top','left','width','height'].some(function(k){return it[pr][k]!==undefined;}),o=own?it[pr]:it;
    Object.assign(o,n.pos);if(!own)delete it.bottom;
    it.card=Object.assign({},it.card);
    // the display, the thermometer and the fan stay where they are on the photo; only what is moved as a whole takes them along
    if(!all&&rsSee(it))(rsSee(it).spots||[]).forEach(function(k){if(Array.isArray(it.card[k])&&it.card[k].length===3)it.card[k]=rsQuadSpot(it.card[k].map(Number),q0,pts,b.w,b.h);});
    ['display','floor','window'].forEach(function(k){if(!all&&Array.isArray(it.card[k])){const d=rsQuadIn(it.card[k],pts);if(d)it.card[k]=d;}});
    if(rsClipIsFull(n.corners))delete it.card.corners;else it.card.corners=n.corners;
  },'corners#'+Date.now());
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipSet=function(pts,all){
  if(this._cutS.quad){this._quadSet(pts,all);return;}
  const ty=this._cutS.type,f=this._findItem(ty,this._cutS.id);if(!f)return;
  const tg=this._propsTarget(),v=rsClipIsFull(pts)?undefined:rsClipStr(pts);
  if(tg.kind!=='element'||tg.type!==ty)return;
  this._propsSet(tg,function(it){if(v===undefined)delete it.clip_path;else it.clip_path=v;},'clip_path#'+Date.now()); // each drag undoes by itself
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipDel=function(){
  const C=this._cutS;if(!C||C.v<0||C.quad)return;
  const pts=this._clipPts();if(pts.length<=3||C.v>=pts.length)return;
  pts.splice(C.v,1);C.v=-1;this._clipSet(pts);
};
RocStudio.prototype._clipAll=function(){
  if(this._cutS&&(this._cutS.key==='display'||this._cutS.key==='floor'||this._cutS.key==='window')){const kk=this._cutS.key,see=rsSee((this._findItem('element',this._cutS.id)||{}).item);const tg=this._propsTarget();this._clipEnd();this._propsSet(tg,function(it){it.card=Object.assign({},it.card);if(see&&see.display&&kk!=='window')it.card[kk]=false;else delete it.card[kk];},'display#'+Date.now());this._syncProps(true);return;}
  if(this._cutS){this._cutS.v=-1;this._clipSet(RS_CLIP_FULL.map(function(p){return p.slice();}));this._clipFocus();}};
// the TV: `card` as a form (45-props.js)
RocStudio.prototype._clipDraw=function(){
  const C=this._cutS;if(!C)return;
  const b=this._clipBox();if(!b){C.svg.innerHTML='';C.sig='';return;}
  const pts=this._clipPts(),r=function(v){return Math.round(v*10)/10;},P=pts.map(function(p){return[r(b.x+p[0]/100*b.w),r(b.y+p[1]/100*b.h)];});
  const S=C.quad?this._spots(pts):[];
  const sig=rsJ([P,C.v,S,r(b.x),r(b.y),r(b.w),r(b.h)]);if(sig===C.sig)return;C.sig=sig;
  let s=C.quad?'<polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>':'<rect x="'+r(b.x)+'" y="'+r(b.y)+'" width="'+r(b.w)+'" height="'+r(b.h)+'" class="bx"/><polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>';
  S.forEach(function(o){s+='<circle class="sp" data-sp="'+o.k+'" cx="'+r(b.x+o.at[0]/100*b.w)+'" cy="'+r(b.y+o.at[1]/100*b.h)+'" r="'+r(Math.max(8,o.r/100*b.w))+'"/>';});
  P.forEach(function(p,i){const n=P[(i+1)%P.length];if(Math.hypot(n[0]-p[0],n[1]-p[1])>34)s+='<circle class="md" cx="'+r((p[0]+n[0])/2)+'" cy="'+r((p[1]+n[1])/2)+'" r="4"/>';});
  P.forEach(function(p,i){s+='<circle class="vx'+(C.v===i?' on':'')+'" cx="'+p[0]+'" cy="'+p[1]+'" r="6.5"/>';});
  C.svg.innerHTML=s;
};
// ---- What if… (8.2.0): the canvas at night, in the rain, with the blinds down ---------------------
// Only the canvas card gets these states; the forms, the entity pickers and Home Assistant keep the
// real ones, and nothing of it is written into the config. Values Home Assistant computes itself
// (templates) and actions run in Live mode stay real.
const RS_WI={
  sun:[['night',-20],['dusk',1],['day',35]],
  weather:['sunny','partlycloudy','cloudy','fog','rainy','pouring','lightning-rainy','lightning','hail','snowy','snowy-rainy','windy'],
  blind:[['open',100],['half',50],['closed',0]],
  light:[['off','off'],['on','on']],
  film:[['on','on']],
  heat:[['on','on']], // 8.28.0: the water heaters heat, 8.29.0: the boilers too, 8.31.0: everything of RS_SEE works
  off:[['on','on']], // 8.33.0: a TV on its way to turning itself off
  lit:[['on','on']], // 8.24.0: the lit surfaces shine, for as long as their corners or glow are being set
};
// the entities of a config by domain, embedded cards included
function rsWiEntities(cfg){
  const out={cover:new Set(),light:new Set()};
  (rsJ(cfg).match(/"(cover|light)\.[a-z0-9_]+"/g)||[]).forEach(function(x){const id=x.slice(1,-1);out[id.split('.')[0]].add(id);});
  // a switch in the light strip is a lamp too
  const lamps=function(o){((o&&o.light_controls&&o.light_controls.entities)||[]).forEach(function(e){const id=e&&typeof e==='object'?e.entity:e;if(typeof id==='string')out.light.add(id);});};
  lamps(cfg);(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(lamps);
  return out;
}
function rsWiFilms(cfg){
  const out=[],l=function(o){((o&&o.blinds)||[]).forEach(function(b){if(b&&b.film&&typeof b.entity==='string')out.push(b);});};
  l(cfg);(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(l);return out;
}
// is there anything a film can run on: a screen, or a TV (8.21.0)
function rsWiFilm(cfg){return rsWiFilms(cfg).length>0||[cfg].concat(Array.isArray(cfg.rooms)?cfg.rooms:[]).some(function(o){return((o&&o.elements)||[]).some(rsIsTv);});}
// Home Assistant's state object with the assumed states in it; `wi`: {sun, weather, blind, light}
function rsWiHass(h,wi,cfg){
  if(!h||!h.states||!Object.keys(wi).length)return h;
  const s=Object.assign({},h.states),ent=rsWiEntities(cfg);
  const put=function(id,state,attr){const o=s[id];s[id]=Object.assign({entity_id:id},o,{state:state,attributes:Object.assign({},o&&o.attributes,attr)});};
  const val=function(k){return RS_WI[k].find(function(x){return x[0]===wi[k];})[1];};
  if(wi.sun!==undefined)put('sun.sun',val('sun')>0?'above_horizon':'below_horizon',{elevation:val('sun')});
  const night=(wi.sun!==undefined?val('sun'):parseFloat(s['sun.sun']&&s['sun.sun'].attributes&&s['sun.sun'].attributes.elevation))<-4;
  Object.keys(s).forEach(function(id){
    if(id.indexOf('weather.')!==0)return;
    if(wi.weather!==undefined)put(id,wi.weather==='sunny'&&night?'clear-night':wi.weather,{cloud_coverage:undefined});
    else if(night&&s[id].state==='sunny')put(id,'clear-night',{});
    else if(!night&&s[id].state==='clear-night')put(id,'sunny',{});
  });
  if(wi.blind!==undefined)ent.cover.forEach(function(id){put(id,val('blind')?'open':'closed',{current_position:val('blind')});});
  if(wi.light!==undefined)ent.light.forEach(function(id){
    const a=(s[id]&&s[id].attributes)||{};
    put(id,wi.light,wi.light==='on'&&id.indexOf('light.')===0?{brightness:a.brightness||255,color_temp_kelvin:a.color_temp_kelvin||(a.rgb_color?null:3000)}:{});
  });
  // 8.20.0: the film runs — every screen that has one is down, and has been for a while
  if(wi.film!==undefined)rsWiFilms(cfg).forEach(function(b){put(b.entity,'closed',{current_position:0});s[b.entity].last_changed=new Date(Date.now()-36e5).toISOString();});
  return Object.assign(Object.create(Object.getPrototypeOf(h)),h,{states:s},wi.film!==undefined?{_rocFilm:true}:null,wi.lit!==undefined?{_rocLit:true}:null,wi.heat!==undefined?{_rocHeat:true}:null,wi.off!==undefined?{_rocOff:rsWiHass.at=rsWiHass.at||Date.now()}:null);
}
RocStudio.prototype._canvasHass=function(){return this.wi?rsWiHass(this.hass,this.wi,this.work):this.hass;};
RocStudio.prototype._wiName=function(k,v){
  if(k!=='weather')return this.t('wi_'+k+'_'+v);
  const l=this.hass&&this.hass.localize&&this.hass.localize('component.weather.entity_component._.state.'+v);
  return l||v.replace(/-/g,' ');
};
// {sun:'night', …} is merged in; an undefined value goes back to the real state; null: all real
RocStudio.prototype.setWhatIf=function(p){
  const n=p===null?{}:Object.assign({},this.wi,p);
  Object.keys(n).forEach(function(k){if(n[k]===undefined)delete n[k];});
  if(rsJ(n)===rsJ(this.wi||{}))return;
  this.wi=Object.keys(n).length?n:null;
  if(this._card){this._card._rocFilmTry=!!(this.wi&&this.wi.film);if(this.hass)this._card.hass=this._canvasHass();}
  this._wiDraw();
};
// 8.20.0: a value tried on the canvas while its slider moves; nothing of it is written
RocStudio.prototype._tryOut=function(k,v){
  if(k==='off'){const on=this.wi&&this.wi.off;rsWiHass.at=0;this.setWhatIf({off:on?undefined:'on',film:on?undefined:'on'});return;} // 8.33.0
  if(k==='heat'){this.setWhatIf({heat:this.wi&&this.wi.heat?undefined:'on'});return;} // 8.28.0
  if(k&&k.indexOf('whSpot')===0){const q=this.sel,i=q&&this._findItem(q.type,q.id),e=i&&this._card&&this._card._cardEls[q.id],p=k.split(':'),a=i&&i.item.card[p[1]];if(e&&Array.isArray(a)){const b=a.slice();b[+p[2]]=v;e.setConfig(Object.assign({},i.item.card,{[p[1]]:b}));}return;}
  if(k==='whGlow'){const q=this.sel,i=q&&this._findItem(q.type,q.id),e=i&&this._card&&this._card._cardEls[q.id];if(e&&rsSee(i.item))e.setConfig(Object.assign({},i.item.card,{glow:v}));return;}
  if(k==='rlGlow'||k==='rlRadius'){ // 8.24.0: a lit surface, with the value of its slider
    const s=this.sel,f=s&&this._findItem(s.type,s.id),el=f&&this._card&&this._card._cardEls[s.id];this.setWhatIf({lit:'on'});
    if(el&&rsIsRl(f.item)){const c=Object.assign({},f.item.card);c[k==='rlGlow'?'glow':'radius']=v;el.setConfig(c);}
    return;
  }
  if(k==='film'&&this.wi&&this.wi.film){this.setWhatIf({film:undefined});return;} // the button again: back to what is real
  this.setWhatIf({film:'on',blind:undefined});
  if(k==='filmLight'&&this._card&&this._card.shadowRoot)[this._card.shadowRoot].concat([...this._card.shadowRoot.querySelectorAll('room-tv-screen')].map(function(x){return x.shadowRoot;})).flatMap(function(x){return x?[...x.querySelectorAll('.roc-film-s')]:[];}).forEach(function(x){x.style.setProperty('--fl',String(v/100));});
};
RocStudio.prototype._wiBuild=function(){
  const self=this;
  this._wiBtn=rsEl('button',{type:'button',class:'btn sm wi-t','data-act':'whatif','aria-expanded':'false',title:this.t('wi_hint'),onclick:function(){self._wiOpen=!self._wiOpen;self._wiDraw();}});
  this._wiBox=rsEl('div',{class:'wi',role:'group','aria-label':this.t('wi')});
  this._wiDraw();
};
RocStudio.prototype._wiDraw=function(){
  const self=this,b=this._wiBtn,box=this._wiBox;if(!b)return;
  const wi=this.wi||{},on=Object.keys(wi);
  b.innerHTML='';b.appendChild(rsIcon('mdi:theme-light-dark'));
  // what is assumed is always named, also while the row is folded: the canvas is not the real state
  b.appendChild(rsEl('span',{text:this.t('wi')+(on.length?': '+['sun','weather','blind','light','film','off','lit','heat'].filter(function(k){return wi[k]!==undefined;}).map(function(k){return self._wiName(k,wi[k]);}).join(', '):'')}));
  b.classList.toggle('on',on.length>0);b.setAttribute('aria-expanded',String(!!this._wiOpen));
  box.hidden=!this._wiOpen;
  const act=this._sr&&this._sr.activeElement,keep=act&&box.contains(act)?act.getAttribute('data-wi'):null;
  box.innerHTML='';if(!this._wiOpen)return;
  const seg=function(k){
    const s=rsEl('span',{class:'seg',role:'group','aria-label':self.t('wi_'+k)});
    [undefined].concat(RS_WI[k].map(function(x){return x[0];})).forEach(function(v){
      s.appendChild(rsEl('button',{type:'button','data-wi':k+':'+(v||'real'),'aria-pressed':String(wi[k]===v),onclick:function(){const p={};p[k]=v;self.setWhatIf(p);}},[v?self._wiName(k,v):self.t('wi_real')]));
    });
    return s;
  };
  const row=function(k,w){box.appendChild(rsEl('span',{class:'wi-f'},[rsEl('span',{class:'wi-l',text:self.t('wi_'+k)}),w]));};
  row('sun',seg('sun'));
  const sel=rsEl('select',{'data-wi':'weather','aria-label':this.t('wi_weather'),onchange:function(){self.setWhatIf({weather:sel.value||undefined});}});
  sel.appendChild(rsEl('option',{value:'',text:this.t('wi_real')}));
  RS_WI.weather.forEach(function(v){sel.appendChild(rsEl('option',{value:v,text:self._wiName('weather',v)}));});
  sel.value=wi.weather||'';row('weather',sel);
  row('blind',seg('blind'));row('light',seg('light'));if(wi.film||rsWiFilm(this.work))row('film',seg('film'));
  if(on.length)box.appendChild(rsEl('button',{type:'button',class:'btn sm','data-wi':'reset',onclick:function(){self.setWhatIf(null);}},[rsIcon('mdi:restore'),rsEl('span',{text:this.t('wi_reset')})]));
  if(keep){const f=box.querySelector('[data-wi="'+keep+'"]')||b;try{f.focus({preventScroll:true});}catch(_){}}
};
// ---- Registration ---------------------------------------------------------------------------
// The card's loader (rocLoadStudio) looks for RoomOverlayCard._rocStudio after the import. If
// this file is evaluated before the card (e.g. added as its own dashboard resource), it waits.
function rocStudioRegister(){
  const C=customElements.get('room-overlay-card');
  if(!C||!C._rocInternals){console.warn('[room-overlay-card] studio: room-overlay-card.js is too old or not loaded — the studio needs v'+ROC_STUDIO_VERSION);return;}
  C._rocStudio={version:ROC_STUDIO_VERSION,open:function(opts){return RocStudio.open(opts);},Studio:RocStudio,schema:RocSchema,
    wizBuild:rsWizBuild,wizAreas:rsWizAreas,wizUpload:rsUploadImage,pics:{fit:rsPicFit,keep:rsPicKeep,name:rsPicName,swap:rsPicSwap,webpUrl:rsPicWebpUrl,prepare:rsPicPrepare,images:rsCcImages}, // the wizard's pure parts, for the test tiers
    strings:ROC_STUDIO_STR, // 7.7.0: the test tiers check every English string has a Czech one
    fpImport:rsFpImport,fpEntities:rsFpEntities,fpAutoLink:rsFpAutoLink,fpSensors:rsFpSensors,fpOpeningGuess:rsFpOpeningGuess,fpMergeDoors:rsFpMergeDoors,
    fpVacuumFit:rsFpVacuumFit,fpSnapshotBg:rsFpSnapshotBg,fpAnchorFit:rsFpAnchorFit}; // v6.47.0 floor plan import (+ v6.49.0 openings)
}
if(customElements.get('room-overlay-card'))rocStudioRegister();
else customElements.whenDefined('room-overlay-card').then(rocStudioRegister);
})();
