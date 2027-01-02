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
