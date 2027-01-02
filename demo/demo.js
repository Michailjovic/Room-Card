// Mock Home Assistant for the live demo: states, registries, services, WebSocket calls and a small
// more-info dialog. Enough for the card, the studio and the floor plan to run unchanged.
// HA's <ha-icon>: the Material Design Icons this card, its studio and the demo config use (mdi.json)
const MDI=await fetch('mdi.json').then(r=>r.json(),()=>({}));
if(!customElements.get('ha-icon'))customElements.define('ha-icon',class extends HTMLElement{
  static get observedAttributes(){return['icon'];}
  get icon(){return this._i;} set icon(v){this._i=v;this._r();}
  attributeChangedCallback(){this._i=this.getAttribute('icon');this._r();}
  connectedCallback(){if(!this.shadowRoot)this.attachShadow({mode:'open'});this._r();}
  _r(){if(!this.shadowRoot)return;const d=MDI[String(this._i||'').replace(/^mdi:/,'')];
    this.shadowRoot.innerHTML='<style>:host{display:inline-flex;align-items:center;justify-content:center;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);vertical-align:middle;fill:currentColor;flex:none}svg{width:100%;height:100%;display:block}</style>'+(d?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>':'');}});
const here=await fetch('./room-overlay-card.js',{method:'HEAD'}).then(r=>r.ok,()=>false);
const BASE=here?'./':'../'; // GitHub Pages: next to index.html; the repo: /demo/ under the root
await import(BASE+'room-overlay-card.js');
await customElements.whenDefined('room-overlay-card');
const C=customElements.get('room-overlay-card');
const HOME=await import('./home.js');
const [CFG,SCN]=await Promise.all([fetch('config.json').then(r=>r.json()),fetch('scenario.json').then(r=>r.json())]);

let states=SCN.states;
// 7.5.0: what Versatile Thermostat reports about its settings (for the settings check), with the
// times relative to now; the phase currents and the cooking sensor of the event log
{const N=Date.now(),iso=m=>new Date(N-m*60000).toISOString(),o=(id,a)=>{states[id]={...states[id],attributes:{...states[id].attributes,...a}};};
  const vt=(age,tpi,extra)=>Object.assign({configuration:{type:'over_switch',cycle_min:45,is_controlled_by_central_mode:true,is_used_by_central_boiler:true},
    preset_temperatures:{frost_temp:10,eco_temp:10,comfort_temp:10,boost_temp:10},is_safety_configured:true,safety_manager:{safety_state:'off',safety_delay_min:60,safety_default_on_percent:0.25},
    is_heating_failure_detection_configured:true,heating_failure_detection_manager:{heating_failure_state:'off',detection_delay_min:150},
    is_window_configured:true,window_manager:{window_state:'off'},power_manager:{device_power:1.2}},extra||{},
    {specific_states:Object.assign({},extra&&extra.ss,{hvac_off_reason:null,last_temperature_datetime:iso(age),ext_current_temperature:-1.1,unavailable_underlying_entities:[],messages:[],auto_tpi_state:'on',auto_tpi_learning:tpi})});
  o('climate.versatile_living_room',vt(1,{coeff_indoor_heat:0.79,coeff_outdoor_heat:0.013,total_cycles:44,last_learning_status:'ok',autolearn_enabled:true},{ss:{temperature_slope:0.4}}));
  o('climate.versatile_bedroom',vt(2,{coeff_indoor_heat:1.1,coeff_outdoor_heat:0.06,total_cycles:6,learning_start_date:iso(1440),last_learning_status:'power_out_of_range(100.0% vs Saturation 100.0%)',autolearn_enabled:true},
    {is_heating_failure_detection_configured:false,ss:{temperature_slope:0.6}}));
  o('climate.versatile_kitchen',vt(0,{coeff_indoor_heat:0.6,coeff_outdoor_heat:0.01,total_cycles:5,learning_start_date:iso(2880),last_learning_status:'ok',autolearn_enabled:true},{power_manager:{device_power:0.01},ss:{temperature_slope:0}}));
  [['l1',7.4],['l2',9.1],['l3',6.8]].forEach(([k,v])=>{states['sensor.main_phase_'+k]={entity_id:'sensor.main_phase_'+k,state:String(v),attributes:{friendly_name:'Main supply '+k.toUpperCase(),unit_of_measurement:'A',device_class:'current'}};});
  [['l1',4.2],['l2',4.3],['l3',4.1]].forEach(([k,v])=>{states['sensor.boiler_phase_'+k]={entity_id:'sensor.boiler_phase_'+k,state:String(v),attributes:{friendly_name:'Heater '+k.toUpperCase(),unit_of_measurement:'A',device_class:'current'}};});
  states['binary_sensor.kitchen_cooking']={entity_id:'binary_sensor.kitchen_cooking',state:'off',attributes:{friendly_name:'Kitchen cooking'}};
  states['binary_sensor.main_supply_overload']={entity_id:'binary_sensor.main_supply_overload',state:'off',attributes:{friendly_name:'Main supply overload'}};}
HOME.addHome(states); // 8.16: everything the wide panels show
states['sensor.my_room']={entity_id:'sensor.my_room',state:'Living room',attributes:{friendly_name:'Which room I am in'}};
// the logbook of the last days: what an automation running the central mode writes (7.5.0 demo)
function demoLogbook(){
  const N=Date.now()/1000,out=[],ctx=e=>({context_event_type:'automation_triggered',context_source:'state of '+e,context_entity_id:'automation.heating_central_mode',context_name:'Heating: central mode'});
  const day=86400,at=(d,h,m)=>{const t=new Date();t.setDate(t.getDate()-d);t.setHours(h,m,0,0);return t.getTime()/1000;};
  const pause=(t,cause,dur,why,kw,ph)=>{if(t>N)return;
    out.push({entity_id:cause,state:cause.startsWith('switch.hdo')?'off':'on',when:t-2},Object.assign({entity_id:'select.central_mode',state:'Stopped',when:t},ctx(cause)),
      Object.assign({entity_id:'select.central_mode',name:'Heating',message:why+' → paused · kitchen '+kw+' kW · L1 '+ph[0]+' A · L2 '+ph[1]+' A · L3 '+ph[2]+' A',when:t+0.01},ctx(cause)),
      {entity_id:'climate.versatile_living_room',state:'off',when:t+1},{entity_id:'climate.versatile_bedroom',state:'off',when:t+1});
    const e=t+dur*60;if(e>N)return;
    out.push({entity_id:cause,state:cause.startsWith('switch.hdo')?'on':'off',when:e-300},Object.assign({entity_id:'select.central_mode',state:'Heat only',when:e},ctx(cause)),
      Object.assign({entity_id:'select.central_mode',name:'Heating',message:'resumed · kitchen 0.1 kW',when:e+0.01},ctx(cause)),
      {entity_id:'climate.versatile_living_room',state:'heat',when:e+30},{entity_id:'climate.versatile_bedroom',state:'heat',when:e+30});};
  for(let d=6;d>=0;d--){
    pause(at(d,9,20),'switch.hdo',40,'tariff change',0,[4.3,0.9,6.1]);
    pause(at(d,13,0),'switch.hdo',40,'tariff change',0.2,[3.8,1.2,5.4]);
    pause(at(d,18,42),'binary_sensor.kitchen_cooking',25,'cooking started',2.4,[3.1,6.3,16.8]);
    if(d===1)pause(at(d,11,5),'binary_sensor.kitchen_cooking',69,'oven on',1.9,[2.8,15.2,3.4]);
  }
  const ov=at(1,20,51);if(ov<N)pause(ov,'binary_sensor.main_supply_overload',7,'supply overload',3.1,[4.0,5.1,24.1]);
  const nb=at(2,5,4);if(nb<N)out.push({entity_id:'climate.versatile_bedroom',state:'unavailable',when:nb},{entity_id:'climate.versatile_bedroom',state:'heat',when:nb+3600*6});
  return out.filter(e=>e.when<=N).sort((a,b)=>a.when-b.when);
}
// the phase currents during a pause: a short peak where the log says so
function demoPhases(m){
  const t0=Date.parse(m.start_time)/1000,t1=Date.parse(m.end_time||new Date().toISOString())/1000,lb=demoLogbook().filter(e=>e.message&&e.when>=t0&&e.when<=t1+1);
  const ph=lb.length?(/L1 ([\d.]+) A · L2 ([\d.]+) A · L3 ([\d.]+) A/.exec(lb[0].message)||[]).slice(1).map(Number):[3,4,5];
  const r={};(m.entity_ids||[]).forEach((id,i)=>{const v=ph[i]||3;r[id]=[{s:String(Math.round(v*0.6*10)/10),lu:t0},{s:String(v),lu:(t0+t1)/2},{s:String(Math.round(v*0.7*10)/10),lu:t1}];});
  return r;
}
// 7.9.1 demo: a thermostat's last 24 hours for the heating controller's chart — the floor warming
// towards the target, the heating power, and the pauses of the logbook (the heating off, the target kept)
function demoClimate(m){
  const N=Date.now()/1000,t0=Date.parse(m.start_time)/1000,lb=demoLogbook(),r={};
  (m.entity_ids||[]).forEach(id=>{const a=(states[id]||{}).attributes||{},tg=+a.temperature||22,rows=[];
    const offs=lb.filter(e=>e.entity_id===id&&e.when>=t0-86400).map(e=>[e.when,e.state]);
    let c=tg-0.9;
    for(let t=t0;t<=N;t+=900){
      const st=(offs.filter(o=>o[0]<=t).pop()||[0,'heat'])[1],off=st==='off';
      const pw=off?0:Math.max(0,Math.min(100,Math.round((tg-c)*55+18)));
      c+=off?-0.06:(pw/100)*0.16-0.05;c=Math.round(c*100)/100;
      rows.push({s:off?'off':'heat',lu:t,a:{current_temperature:c,temperature:off?10:tg,power_percent:pw,hvac_action:off?'off':(pw>0?'heating':'idle'),
        preset_mode:'none',requested_state:{hvac_mode:'heat',target_temperature:tg}}});
    }
    const k=(+a.current_temperature||c)-c;rows.forEach(x=>{x.a.current_temperature=Math.round((x.a.current_temperature+k)*100)/100;}); // ends where the thermostat is now
    rows.push({s:states[id].state,lu:N,a:Object.assign({},a)});
    r[id]=rows;});
  return r;
}
const $=id=>document.getElementById(id);
let toastT=0;
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true;},2200);}
const ids=(data,target)=>{const v=(target&&target.entity_id)||(data&&data.entity_id)||[];return(Array.isArray(v)?v:[v]).filter(Boolean);};
const ON=['on','playing','open','cleaning','heat','home'];
function put(id,state,attrs){const o=states[id]||{state:'unknown',attributes:{friendly_name:id}};
  states=Object.assign({},states,{[id]:{entity_id:id,state:state==null?o.state:String(state),attributes:Object.assign({},o.attributes,attrs||{}),last_changed:new Date().toISOString()}});}
function groups(){ // light groups follow their members
  for(const [id,o] of Object.entries(states)){const m=o.attributes&&o.attributes.entity_id;if(!Array.isArray(m)||!id.startsWith('light.'))continue;
    const on=m.filter(e=>states[e]&&states[e].state==='on');
    const b=on.length?Math.round(on.reduce((s,e)=>s+(states[e].attributes.brightness||255),0)/on.length):null;
    if(o.state!==(on.length?'on':'off')||o.attributes.brightness!==b)put(id,on.length?'on':'off',{brightness:b});}}
const moving={};
function moveCover(id,to){clearInterval(moving[id]);const from=+(states[id].attributes.current_position||0);if(from===to)return;
  const dir=to>from?1:-1;put(id,dir>0?'opening':'closing');push();
  moving[id]=setInterval(()=>{let p=+(states[id].attributes.current_position||0)+dir*4;if(dir>0?p>=to:p<=to){p=to;clearInterval(moving[id]);}
    put(id,p===to?(p>0?'open':'closed'):(dir>0?'opening':'closing'),{current_position:p});push();},90);}
function light(id,svc,d){const o=states[id];if(!o)return;const m=o.attributes.entity_id;
  if(Array.isArray(m)){const t=svc==='toggle'?(o.state==='on'?'turn_off':'turn_on'):svc;m.forEach(e=>light(e,t,d));return;}
  const want=svc==='toggle'?(o.state==='on'?'off':'on'):(svc==='turn_off'?'off':'on');
  const a={};if(want==='on'){a.brightness=d.brightness!=null?d.brightness:(d.brightness_pct!=null?Math.round(d.brightness_pct*2.55):(o.attributes.brightness||200));
    if(d.rgb_color)a.rgb_color=d.rgb_color;if(d.color_temp_kelvin)a.color_temp_kelvin=d.color_temp_kelvin;if(d.effect)a.effect=d.effect;
    if(d.rgb_color){a.color_mode='hs';a.color_temp_kelvin=null;a.effect=null;}else if(d.color_temp_kelvin){a.color_mode='color_temp';a.rgb_color=null;a.effect=null;}}else a.brightness=null;
  put(id,want,a);}
function chargerOff(now){return[[-22,-21.25],[-17,-16.5],[-12.5,-11.75],[-8,-7.5],[-4,-3.25]].map(p=>p.map(h=>now+h*36e5));}
function demoCharger(m){const now=Date.now(),out={},step=m.period==='5minute'?3e5:36e5,off=chargerOff(now),from=Math.ceil(Date.parse(m.start_time)/step)*step;
  const w=t=>{const h=(t-now)/36e5;if(off.some(p=>t>=p[0]&&t<p[1]))return 0;const d=new Date(t).getHours(),n=Math.sin(t/9e5)*2;if(h>-1.6)return 41+n*.5;if(h>-24)return h>-20&&h<-10?34+n:h>-9.2&&h<-6?62+n:2.7;return d<5||d>24-2*(1+new Date(t).getDate()%3)?36+n:2.7;};
  for(const id of m.statistic_ids){out[id]=[];for(let t=from;t<now;t+=step){let s=0,x=0;const k=step/3e5;for(let i=0;i<k;i++){const v=w(t+i*3e5);s+=v/k;x=Math.max(x,v);}out[id].push(/energy/.test(id)?{start:t,end:t+step,change:s*step/36e8}:{start:t,end:t+step,mean:s,max:x});}}
  return out;}
function callService(domain,service,data,target){data=data||{};const L=ids(data,target);
  switch(domain){
    case'light':L.forEach(id=>light(id,service,data));break;
    case'switch':case'input_boolean':case'fan':case'humidifier':case'homeassistant':
      L.forEach(id=>{const o=states[id];if(!o)return;if(id.startsWith('light.')){light(id,service,data);return;} // homeassistant.toggle on a light
        if(service==='set_humidity'){put(id,null,{humidity:data.humidity});return;}if(service==='set_mode'){put(id,null,{mode:data.mode});return;}
        if(service==='set_percentage'){put(id,data.percentage>0?'on':'off',{percentage:data.percentage});return;}
        put(id,service==='toggle'?(ON.includes(o.state)?'off':'on'):(service==='turn_off'?'off':'on'));});break;
    case'cover':L.forEach(id=>{if(!states[id])return;if(service==='stop_cover'){clearInterval(moving[id]);put(id,+states[id].attributes.current_position>0?'open':'closed');return;}
      moveCover(id,service==='open_cover'?100:service==='close_cover'?0:service==='toggle'?(+states[id].attributes.current_position>0?0:100):Math.round(+data.position||0));});break;
    case'media_player':L.forEach(id=>{const o=states[id];if(!o)return;const a=o.attributes,v=+(a.volume_level||0);
      // 7.9.1 demo: the remotes in the TV popups — source, volume, mute
      if(service==='select_source'){put(id,ON.includes(o.state)?null:'on',{source:data.source,app_name:data.source});
        const sn=id.replace('media_player.','sensor.')+'_tv_source_bedroom';if(states[sn])put(sn,data.source);return;}
      if(service==='volume_up'||service==='volume_down'){put(id,null,{volume_level:Math.round(Math.min(1,Math.max(0,v+(service==='volume_up'?0.02:-0.02)))*100)/100,is_volume_muted:false});return;}
      if(service==='volume_mute'){put(id,null,{is_volume_muted:typeof data.is_volume_muted==='boolean'?data.is_volume_muted:!a.is_volume_muted});return;}
      const s={turn_on:'on',turn_off:'off',media_play:'playing',media_pause:'paused',media_play_pause:o.state==='playing'?'paused':'playing',toggle:ON.includes(o.state)?'off':'playing'}[service];if(s)put(id,s);});break;
    case'climate':L.forEach(id=>{if(service==='set_hvac_mode')put(id,data.hvac_mode,{hvac_action:data.hvac_mode==='off'?'off':'heating'});if(service==='set_temperature')put(id,null,{temperature:data.temperature});
      if(service==='turn_off')put(id,'off',{hvac_action:'off'});if(service==='turn_on')put(id,'heat',{hvac_action:'heating'});});break;
    case'number':case'input_number':L.forEach(id=>{if(service==='set_value')put(id,data.value);});break;
    case'input_select':L.forEach(id=>{if(service==='select_option')put(id,data.option);});break;
    case'input_datetime':L.forEach(id=>put(id,data.time||data.datetime||(data.timestamp?new Date(data.timestamp*1000).toISOString():states[id].state)));break;
    case'lock':L.forEach(id=>put(id,service==='lock'?'locked':'unlocked'));break;
    case'timer':L.forEach(id=>{const s=typeof data.duration==='number'?data.duration:String(data.duration||'1:0:0').split(':').reduce((a,b)=>a*60+(+b),0);
      if(service==='start')put(id,'active',{duration:data.duration,finishes_at:new Date(Date.now()+s*1000).toISOString()});else put(id,'idle',{finishes_at:null});});break;
    case'water_heater':L.forEach(id=>{if(service!=='set_temperature')return;put(id,null,{temperature:data.temperature});
      put('binary_sensor.ariston_is_heating',data.temperature>states[id].attributes.current_temperature?'on':'off');});break;
    case'button':L.forEach(id=>{if(id==='button.pc_wake')setTimeout(()=>{HOME.computer(states=Object.assign({},states),true);push();},4000);
      else if(id==='button.pc_shutdown')setTimeout(()=>{HOME.computer(states=Object.assign({},states),false);push();},4000);
      else toast((states[id]&&states[id].attributes.friendly_name||id)+' — pressed');});break;
    // Versatile Thermostat (7.3.0 demo): the central mode stops / restores every thermostat; a timed preset holds the boost °C
    case'select':L.forEach(id=>{if(service!=='select_option')return;put(id,data.option);
      if(id==='select.central_mode')Object.keys(states).filter(k=>k.startsWith('climate.versatile_')).forEach(k=>{const a=states[k].attributes,stop=data.option==='Stopped';
        put(k,stop?'off':'heat',{hvac_action:stop?'off':(a.current_temperature<a.temperature?'heating':'idle'),power_percent:stop?0:(a.current_temperature<a.temperature?45:0),specific_states:Object.assign({},a.specific_states,{hvac_off_reason:stop?'hvac_off_central_mode':null})});});});break;
    case'versatile_thermostat':L.forEach(id=>{const n=states[id.replace('climate.','number.')+'_preset_boost_temp'];
      if(service==='set_timed_preset')put(id,null,{temperature:n?+n.state:states[id].attributes.temperature,timed_preset_manager:{is_active:true,end_time:new Date(Date.now()+(+data.duration_minutes||60)*60000).toISOString()}});
      if(service==='cancel_timed_preset')put(id,null,{timed_preset_manager:{is_active:false}});});break;
    // AnyVac (7.4.0 demo): the shared room selection and a short pretend clean
    case'anyvac':{const av=Object.keys(states).filter(k=>k.endsWith('_anyvac_map'));
      if(service==='plan')return Promise.resolve({response:{plan:HOME.plan(data.rooms,data.mode)}});
      if(service==='select_rooms'){const cur=(states[av[0]].attributes.selected_rooms||[]).slice();const rs=data.rooms||[];
        const nx=data.mode==='clear'?[]:data.mode==='set'?rs.slice():data.mode==='toggle'?cur.filter(r=>!rs.includes(r)).concat(rs.filter(r=>!cur.includes(r))):cur;
        av.forEach(id=>put(id,null,{selected_rooms:nx}));}
      else if(service==='clean'){const p=HOME.plan(data.rooms,data.mode);let f=0.02;clearInterval(moving.job);cleanStep(p,f);
        moving.job=setInterval(()=>{f+=0.02;cleanStep(p,f);push();},1200);}
      else if(service==='stop'||service==='cancel'){clearInterval(moving.job);cleanStep(null,1);}
      else toast('anyvac.'+service+' — not available in the demo');}break;
    case'vacuum':L.forEach(id=>{const st=id.replace('vacuum.','sensor.')+'_status';
      if(service==='start'){put(id,'cleaning');if(states[st])put(st,'cleaning');}
      else{put(id,'returning');if(states[st])put(st,'returning');setTimeout(()=>{put(id,'docked');if(states[st])put(st,'docked');push();},3000);}});break;
    case'script':if(L.includes('script.tv_power_toggle_s_wol')||service==='tv_power_toggle_s_wol'){callService('switch','toggle',{},{entity_id:'switch.01_tv'});
      callService('media_player',states['switch.01_tv'].state==='on'?'turn_on':'turn_off',{},{entity_id:'media_player.lg_webos_tv_oled83g58lw_beuyljp'});}
      // 8.16: the washer's and the dishwasher's scripts — a start now or later, and its cancelling
      else if(/^(washer|dishwasher)_(start|cancel)$/.test(service)){const w=service.split('_')[0],e=w==='washer'?'sensor.bosch_washerdryer_':'sensor.bosch_mycka_',go=service.endsWith('_start'),later=go&&+data.minutes>0;
        put(e+'operation_state',go?(later?'delayedstart':'run'):'ready');put('input_datetime.'+w+'_planned_start',later?data.at:states['input_datetime.'+w+'_planned_start'].state);
        put(e+'program_progress',0);put('sensor.'+w+'_time_left',go&&!later?120:'unavailable');}
      else toast('script.'+service+' — not run in the demo');break;
    default:toast(domain+'.'+service+' — not available in the demo');
  }
  groups();push();return Promise.resolve();
}
// one step of the pretend job: `f` of the plan is done (home.js); past the end everything is back in its dock
function cleanStep(p,f){const j=p&&f<1?HOME.job(p,f):null;if(!j)clearInterval(moving.job);
  HOME.MAPS.forEach((m,i)=>{const v='vacuum.'+HOME.VAC[i],x=j&&j.queues[v]&&j.queues[v].items.find(q=>q.state==='active');
    put(m,null,{job_progress:j,selected_rooms:[],in_cleaning:!!x,status_state:x?'segment_cleaning':'charging',vacuum_room_name:x?x.room:states[m].attributes.vacuum_room_name});
    put(v,x?'cleaning':'docked');put('sensor.'+HOME.VAC[i]+'_status',x?'segment_cleaning':'charging');});}
const host=$('lovelace');
async function callWS(m){
  if(m.type==='lovelace/config')return JSON.parse(JSON.stringify(host.lovelace.config));
  if(m.type==='lovelace/config/save'){await host.lovelace.saveConfig(m.config);return null;}
  if(m.type==='call_service'){await callService(m.domain,m.service,m.service_data,m.target);return{response:{}};}
  if(m.type==='logbook/get_events')return demoLogbook();
  if(m.type==='history/history_during_period'&&(m.entity_ids||[]).every(id=>/bedroom_charger$/.test(id)))return Promise.resolve({[m.entity_ids[0]]:chargerOff(Date.now()).flatMap(([a,b])=>[{s:'off',lu:a/1000},{s:'on',lu:b/1000}])});
  if(m.type==='history/history_during_period'&&(m.entity_ids||[]).every(id=>id.startsWith('sensor.main_phase_')))return demoPhases(m);
  if(m.type==='history/history_during_period'){const cl=(m.entity_ids||[]).filter(id=>id.startsWith('climate.')),o=(m.entity_ids||[]).filter(id=>!id.startsWith('climate.'));
    return Object.assign({},cl.length?demoClimate(Object.assign({},m,{entity_ids:cl})):{},HOME.history(Object.assign({},m,{entity_ids:o}),states));}
  // 8.33: the charger by the bed — what it took, and the hours of the high tariff its plug was off
  if(m.type==='recorder/statistics_during_period'&&(m.statistic_ids||[]).some(i=>/bedroom_charger/.test(i)))return Promise.resolve(demoCharger(m));
  if(m.type==='recorder/statistics_during_period')return HOME.statistics(m);
  throw new Error(m.type+' is not available in the demo');
}
// the templates the demo's config uses: only {{ states('…') }}; anything else renders empty
const TPL=new Set();
const render=t=>String(t||'').replace(/\{\{\s*states\('([\w.]+)'\)\s*\}\}/g,(x,id)=>states[id]?states[id].state:'').replace(/\{[{%][\s\S]*?[%}]\}/g,'');
const connection={sendMessagePromise:callWS,subscribeMessage:(cb,m)=>{
    if(m&&m.type==='render_template'){const o={cb,t:m.template,v:render(m.template)};TPL.add(o);cb({result:o.v});return Promise.resolve(()=>TPL.delete(o));}
    if(m&&m.type==='weather/subscribe_forecast')setTimeout(()=>cb({type:m.forecast_type,forecast:HOME.forecast(m.forecast_type)}),0);
    return Promise.resolve(()=>{});},
  subscribeEvents:()=>Promise.resolve(()=>{})};
const ENT=Object.assign({},SCN.entities,HOME.vacEntities(states));
function hass(){return{states,entities:ENT,areas:SCN.areas,devices:HOME.DEVICES,services:{},user:{id:'demo',name:'Demo',is_admin:true},
  language:'en',selectedLanguage:'en',locale:{language:'en',number_format:'language',time_format:'24',first_weekday:'monday'},
  themes:{darkMode:true,themes:{}},config:{unit_system:{temperature:'°C',length:'km'},time_zone:'Europe/Prague',location_name:'Demo'},
  callService,callWS,connection,hassUrl:p=>p,panelUrl:'demo'};}
const card=document.createElement('room-overlay-card');
const cfg=JSON.parse(JSON.stringify(CFG));
// the studio saves "to the dashboard": this is the dashboard (found by object identity, like HA's)
host.lovelace={config:{title:'Demo',views:[{title:'Home',path:'home',cards:[cfg]}]},mode:'storage',urlPath:'demo',
  saveConfig:async nc=>{host.lovelace.config=nc;card.setConfig(nc.views[0].cards[0]);card.hass=hass();toast('Saved — in this tab only');}};
card.setConfig(cfg);card.hass=hass();host.appendChild(card);
function push(){TPL.forEach(o=>{const v=render(o.t);if(v!==o.v){o.v=v;o.cb({result:v});}});const h=hass();card.hass=h;const S=C._rocStudio&&C._rocStudio.Studio&&C._rocStudio.Studio.current;if(S&&typeof S.setHass==='function')S.setHass(h);}
window.__demo={card,hass,callService,put,push,cleanStep,HOME,get states(){return states;}};
// every three minutes somebody picks the toothbrush up again
setInterval(()=>{put('sensor.toothbrush','charging');push();setTimeout(()=>{put('sensor.toothbrush','running');push();},1500);},18e4);

// The cards in the card's popups: a small remote for universal-remote-card and plain tiles for Home Assistant's own (neither
// is part of the demo). The remote's buttons run its own actions against the mock.
function runAct(t,ent){if(!t)return;
  if(t.action==='perform-action'||t.action==='call-service'){const[d,s]=String(t.perform_action||t.service||'').split('.');
    if(d==='script')callService('script',s,{},{entity_id:'script.'+s});else callService(d,s,Object.assign({},t.data||t.service_data||{}),t.target||{entity_id:ent});}
  else if(t.action==='toggle')callService('homeassistant','toggle',{},{entity_id:ent});
  else if(t.action!=='none')document.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:t.entity||ent}}));}
const el=(n,draw)=>{if(!customElements.get(n))customElements.define(n,class extends HTMLElement{setConfig(c){this.c=c;}set hass(h){this.h=h;draw(this,this.c||{},h);}});};
el('hui-vertical-stack-card',(e,c,h)=>{if(!e.k){e.k=(c.cards||[]).map(x=>{const y=document.createElement(x.type.startsWith('custom:')?x.type.slice(7):'hui-'+x.type+'-card');if(y.setConfig)y.setConfig(x);y.style.display='block';e.appendChild(y);return y;});e.style.cssText+=';display:grid;gap:8px;';}
  e.k.forEach(y=>{y.hass=h;});});
el('hui-tile-card',(e,c,h)=>{const o=h.states[c.entity],on=o&&ON.includes(o.state);e.innerHTML='<style>.dt{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:#22262c;color:#e8eaed;font:500 14px/1.3 inherit;font-family:inherit;text-align:left;cursor:pointer}.dt small{display:block;color:#9aa3ad;font-weight:400}.dt.on ha-icon{color:#ffc107}</style><button class="dt'+(on?' on':'')+'"><ha-icon></ha-icon><span><b></b><small></small></span></button>';
  e.querySelector('ha-icon').icon=(o&&o.attributes.icon)||(on?'mdi:power-plug':'mdi:flash');e.querySelector('b').textContent=c.name||c.entity;e.querySelector('small').textContent=o?o.state+(o.attributes.unit_of_measurement?' '+o.attributes.unit_of_measurement:''):'—';
  e.firstElementChild.nextElementSibling.onclick=()=>runAct(c.tap_action||{action:'more-info'},c.entity);});
el('universal-remote-card',(e,rc,hh)=>{const ent=rc.media_player_id,o=ent&&hh.states[ent],a=o?o.attributes:{},on=o&&ON.concat(['idle','paused']).includes(o.state);
  const ic=(i,l,k,extra)=>'<button class="rk'+(extra||'')+'" data-k="'+k+'" title="'+l+'" aria-label="'+l+'"><ha-icon icon="'+i+'"></ha-icon></button>';
  e.className='demo-remote';e.innerHTML='<style>.demo-remote{display:block;max-width:300px;margin:0 auto}.demo-remote button{background:#232830;color:#e8eaed;border:1px solid rgba(255,255,255,.14);border-radius:12px;cursor:pointer;font:600 13px inherit}.rs{color:#9aa3ad;font-size:12px;text-align:center;margin:0 0 10px}'
    +'.rr{display:flex;gap:8px;justify-content:center;margin:8px 0;flex-wrap:wrap}.rp{display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin:10px 0}.rk{width:52px;height:46px;padding:0;display:flex;align-items:center;justify-content:center;--mdc-icon-size:22px}.demo-remote .rk.ok{border-radius:50%;background:#2a4a8c}.demo-remote .rk.on{color:#4caf50}.demo-remote .rk.off{color:#f44336}'
    +'.demo-remote .rsrc{flex:1 1 80px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;--mdc-icon-size:22px;font-size:12px}.demo-remote .rsrc.cur{border-color:#03a9f4;background:#16324a}.rn{color:#9aa3ad;font-size:11px;text-align:center;margin-top:10px}</style>'
    +'<div class="rs">'+(o?(on?'On':'Off')+(a.source?' · '+a.source:'')+(a.volume_level!=null?' · volume '+Math.round(a.volume_level*100)+(a.is_volume_muted?' (muted)':''):''):'')+'</div>'
    +'<div class="rr">'+ic('mdi:arrow-left','Back','key')+ic('mdi:home','Home','key')+ic('mdi:menu','Menu','key')+ic('mdi:power','Power','power',on?' on':' off')+'</div>'
    +'<div class="rp"><span></span>'+ic('mdi:chevron-up','Up','key')+'<span></span>'+ic('mdi:chevron-left','Left','key')+ic('mdi:circle-small','OK','key',' ok')+ic('mdi:chevron-right','Right','key')+'<span></span>'+ic('mdi:chevron-down','Down','key')+'<span></span></div>'
    +'<div class="rr">'+ic('mdi:volume-medium','Volume −','volume_down')+ic('mdi:volume-mute','Mute','mute',a.is_volume_muted?' on':'')+ic('mdi:volume-high','Volume +','volume_up')+'</div>'
    +'<div class="rr">'+((rc.custom_actions||[]).filter(x=>x.tap_action&&/select_source$/.test(x.tap_action.perform_action||'')).map(x=>'<button class="rsrc'+(a.source===(x.tap_action.data||{}).source?' cur':'')+'" data-k="'+x.name+'"><ha-icon icon="'+(x.icon||'mdi:play-circle')+'"></ha-icon><span>'+(x.label||x.name)+'</span></button>').join(''))+'</div>'
    +'<div class="rn">Universal Remote Card in the card\'s own popup — drawn by the demo.</div>';
  e.onclick=ev=>{const b=ev.target.closest&&ev.target.closest('[data-k]'),k=b&&b.dataset.k;if(!k)return;
    if(k==='key'){toast(b.title+' — the remote\'s keys go to the TV, not in the demo');return;}
    const ca=(rc.custom_actions||[]).find(x=>x.name===k);if(ca)runAct(ca.tap_action,ent);else if(k==='power')callService('media_player','toggle',{},{entity_id:ent});else callService('media_player',k==='mute'?'volume_mute':k,{},{entity_id:ent});};});
// more-info: a small dialog instead of HA's
const TOG=['light','switch','input_boolean','fan','humidifier','media_player','cover','climate','vacuum'];
document.addEventListener('hass-more-info',e=>{const id=e.detail&&e.detail.entityId,o=id&&states[id];if(!o)return;const d=id.split('.')[0];
  const at=Object.entries(o.attributes).filter(([k,v])=>!['friendly_name','entity_id','supported_features','supported_color_modes','hvac_modes'].includes(k)&&v!=null&&typeof v!=='object').slice(0,6).map(([k,v])=>k.replace(/_/g,' ')+': '+v).join('\n');
  const m=$('more');m.innerHTML='<div class="box" role="dialog" aria-modal="true"><h3></h3><div class="st"></div><div class="at"></div><div class="row">'+(TOG.includes(d)?'<button data-a="t">Toggle</button>':'')+'<button data-a="c">Close</button></div></div>';
  m.querySelector('h3').textContent=o.attributes.friendly_name||id;m.querySelector('.st').textContent=o.state;m.querySelector('.at').textContent=at;m.hidden=false;
  m.onclick=ev=>{const a=ev.target.dataset&&ev.target.dataset.a;if(ev.target===m||a==='c')m.hidden=true;if(a==='t'){
    const svc=d==='cover'?'toggle':d==='vacuum'?(o.state==='cleaning'?'return_to_base':'start'):d==='climate'?(o.state==='off'?'turn_on':'turn_off'):'toggle';
    callService(d==='climate'||d==='vacuum'||d==='cover'?d:d,svc,{},{entity_id:id});m.hidden=true;}};});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('more').hidden=true;});
$('dev').onclick=()=>{const p=document.body.classList.toggle('phone');$('dev').textContent=p?'Tablet':'Phone';};
$('studio').onclick=async()=>{const b=$('studio');b.disabled=true;
  try{if(!C._rocStudio)await import(BASE+'room-overlay-card-studio.js');await C._rocStudio.open({from:'dashboard',card,hass:hass()});}
  catch(e){toast('Studio: '+(e&&e.message||e));}finally{b.disabled=false;}};
if(new URLSearchParams(location.search).get('phone'))$('dev').click();
