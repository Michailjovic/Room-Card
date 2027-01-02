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

