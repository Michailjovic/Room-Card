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
