// The demo's home beyond scenario.json (8.16): the tariff, the weather's forecasts, hot water, dehumidifiers, appliances,
// the vacuums' plan and a computer — with times relative to now, so the page is never out of date.
const MIN=60000,HR=3600000,DAY=86400000;
const iso=m=>new Date(Date.now()+m*MIN).toISOString();
const pad=n=>String(n).padStart(2,'0');
const dt=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':00';};
const LOW=[['00:00','01:40'],['02:20','06:20'],['07:00','11:00'],['11:40','14:40'],['15:20','18:20'],['19:00','22:00'],['22:40','24:00']];
export const PERIODS=[];LOW.forEach((p,i)=>{PERIODS.push({tariff:'NT',start:p[0],end:p[1]==='24:00'?'00:00':p[1]});if(LOW[i+1])PERIODS.push({tariff:'VT',start:p[1],end:LOW[i+1][0]});});
const at=(hm,d)=>{const t=new Date();const[h,m]=hm.split(':').map(Number);t.setDate(t.getDate()+(d||0));t.setHours(h,m,0,0);return t.getTime();};
export function tariff(){
  const n=Date.now(),low=LOW.some(p=>n>=at(p[0])&&n<at(p[1]));
  const next=k=>{for(let d=0;d<2;d++)for(const p of LOW){const t=at(p[k],d);if(t>n&&!(k===1&&p[1]==='24:00')&&!(k===0&&p[0]==='00:00'))return new Date(t).toISOString();}return iso(60);};
  return{low,nextHigh:next(1),nextLow:next(0)};
}
const D='6iMFAFwSgbT2kz2rLcu9V0_',LAST={18:[-120,-60*96],20:[-60*27,-60*26],19:[-60*24*8,-60*24*8],16:[-60*26,-60*26],17:[-60*26,-60*25]};
export const VAC=['s6_kitchen','s7_maxv','s8_maxv_ultra'],MAPS=['sensor.kitchen_s6_kitchen_anyvac_map','sensor.s7_maxv_anyvac_map','sensor.kitchen_s8_maxv_ultra_anyvac_map'];
export function addHome(S){
  const st=(e,s,a,ago)=>{const o=S[e]||{};S[e]={entity_id:e,state:String(s),attributes:Object.assign({},o.attributes,a||{}),last_changed:iso(-(ago||20)),last_updated:iso(-(ago||20))};};
  const n=(name,x)=>Object.assign({friendly_name:name},x||{}),T=tariff();
  Object.values(S).forEach(o=>{if(!o.last_changed)o.last_changed=o.last_updated=iso(-35);});
  // weather and tariff
  st('weather.weather_google','cloudy',{friendly_name:'Weather',temperature:6.4,apparent_temperature:4,humidity:84,pressure:1021,pressure_unit:'hPa',wind_speed:9,wind_gust_speed:19,wind_speed_unit:'km/h',visibility:14,visibility_unit:'km',supported_features:3});
  st('switch.hdo',T.low?'on':'off');
  st('binary_sensor.low_tariff',T.low?'on':'off',n('Low tariff',{periods_today:PERIODS}));
  st('sensor.high_tariff_starts',T.nextHigh,n('High tariff starts',{device_class:'timestamp'}));st('sensor.low_tariff_starts',T.nextLow,n('Low tariff starts',{device_class:'timestamp'}));
  // the heating's relays and the hot water
  st('switch.heater_relay','on',n('Heater'),12);['living_room','bedroom','kitchen'].forEach((r,i)=>{st('switch.valve_'+r,i<2?'on':'off',n('Valve '+r.replace('_',' ')),14+i*9);
    st('climate.versatile_'+r,S['climate.versatile_'+r].state,{vtherm_over_switch:{underlying_entities:['switch.valve_'+r],is_inversed:false}});});
  st('binary_sensor.central_configuration_central_boiler','on',{central_boiler_manager:{is_ready:true,keep_alive_boiler_delay_sec:60,service_activate:'switch.heater_relay/switch.turn_on',service_deactivate:'switch.heater_relay/switch.turn_off'}});
  st('water_heater.bojler','eco',{friendly_name:'Water heater',current_temperature:48,temperature:53,min_temp:40,max_temp:65,target_temp_step:1,supported_features:1});
  st('sensor.water_ready_at',iso(70),n('Water ready at',{device_class:'timestamp'}));st('sensor.water_energy_today','2.4',n('Water energy today',{unit_of_measurement:'kWh'}));st('sensor.water_heater_power',204,n('Water heater power',{unit_of_measurement:'W'}));st('sensor.water_heater_showers',2,n('Showers'));
  st('sensor.heater_energy_today','18.6',n('Heater energy today',{unit_of_measurement:'kWh'}));st('sensor.heater_energy_total','11244',n('Heater energy',{unit_of_measurement:'kWh'}));
  // dehumidifiers
  const hu=(e,s,h,t,x)=>st(e,s,Object.assign({current_humidity:h,humidity:t,min_humidity:30,max_humidity:80,target_humidity_step:5,device_class:'dehumidifier'},x||{}),42);
  hu('humidifier.dehumidifier_pasapair','off',47,50,{available_modes:['normal','continuous','laundry','purify'],mode:'normal'});hu('humidifier.nwt_dehumidifier','off',58,50);hu('humidifier.wdh_214us','on',63,50);
  st('sensor.bathroom_shelly_h_t_gen_3_bathroom_humidity','58');st('sensor.bedroom_shelly_h_t_gen_3_bedroom_humidity','63');
  ['living_room','bathroom','bedroom'].forEach(r=>{st('timer.dry_'+r,'idle',n('Dry '+r.replace('_',' ')));st('switch.quiet_'+r,'on',n('Quiet time '+r.replace('_',' ')));
    ['tank','defrost','problem'].forEach(k=>st('binary_sensor.dry_'+r+'_'+k,'off',n(r+' '+k)));});
  [['living_room',2],['bathroom',2],['bedroom',214]].forEach(x=>st('sensor.dry_'+x[0]+'_power',x[1],n('Power '+x[0].replace('_',' '),{unit_of_measurement:'W',device_class:'power'})));
  st('binary_sensor.dry_bedroom_filter','on',n('Clean the filter'));st('binary_sensor.window_open','off',n('A window is open'));
  st('input_datetime.quiet_from','23:00:00',n('Quiet from'));st('input_datetime.quiet_to','08:00:00',n('Quiet to'));
  st('fan.dry_living_room','on',n('Speed',{percentage:50,percentage_step:50}));st('switch.dry_living_room_sleep','off',n('Sleep'));st('switch.dry_living_room_ionizer','off',n('Ionizer'));st('lock.dry_living_room_child_lock','unlocked',n('Child lock'));
  st('select.dry_bedroom_speed','low',n('Speed',{options:['low','high']}));st('switch.dry_bedroom_swing','on',n('Swing'));
  // appliances: the dishwasher runs, the washer waits for you to choose
  st('sensor.bosch_mycka_operation_state','run',{},68);st('sensor.bosch_mycka_program_progress','45',{unit_of_measurement:'%'});st('sensor.dishwasher_time_left','83',n('Time left',{unit_of_measurement:'min'}));
  st('sensor.bosch_washerdryer_operation_state','run',{},.8);st('sensor.bosch_washerdryer_program_progress','38',{unit_of_measurement:'%'});st('sensor.washer_time_left','78',n('Time left',{unit_of_measurement:'min'}));st('sensor.washer_phase','washing',n('Phase'));
  // 8.32.0: the kitchen: what the dishwasher and the oven do, and the hob
  st('sensor.dishwasher_phase','mainwash',n('Dishwasher phase'));st('sensor.oven_temperature','24',n('Oven temperature',{unit_of_measurement:'°C'}));st('number.oven_target','180',n('Oven target',{unit_of_measurement:'°C'}));st('sensor.oven_time_left','unavailable',n('Time left',{unit_of_measurement:'min'}));st('sensor.hob_power','3',n('Hob power',{unit_of_measurement:'W'}));
  // 8.31.0: the hall: the network, the whole home's power, the lock of the front door
  st('binary_sensor.internet','on',n('Internet'));st('sensor.internet_download','24',n('Download',{unit_of_measurement:'Mbit/s'}));st('sensor.home_power','1.24',n('Home power',{unit_of_measurement:'kW'}));
  st('event.front_door_card',new Date(Date.now()-52*6e4).toISOString(),n('Front door card',{event_type:'unlock_card',value:2}));st('event.front_door_fingerprint',new Date(Date.now()-5*HR).toISOString(),n('Front door fingerprint',{event_type:'unlock_fingerprint',value:1}));st('event.front_door_bell',new Date(Date.now()-26*HR).toISOString(),n('Doorbell',{event_type:'doorbell'}));
  st('lock.front_door','locked',n('Front door'));st('sensor.front_door_battery','78',n('Lock battery',{unit_of_measurement:'%'}));
  st('switch.washer_power','on',n('Washer'));st('binary_sensor.washer_remote_start','on',n('Remote start'));st('select.washer_program','cotton40',n('Program',{options:['cotton40','cotton60','synthetics','mix','delicate','drum']}));
  st('select.washer_spin','1400 rpm',n('Spin',{options:['800 rpm','1000 rpm','1200 rpm','1400 rpm']}));st('switch.washer_dosing','on',n('Dose the detergent'));st('input_datetime.washer_planned_start',dt(0),n('Planned start'));
  st('sensor.washer_cycles','14',n('Washes since the drum cleaning'));st('select.dishwasher_program','eco',n('Program',{options:['auto','eco','express','intensive']}));
  st('input_select.dishwasher_mode','All cheap',n('Dishwasher mode',{options:['Now','Good value','All cheap']}));st('input_boolean.dishwasher_waits','off',n('Dishwasher waits'));st('input_datetime.dishwasher_planned_start',dt(0),n('Planned start'));
  st('switch.dishwasher_half_load','off',n('Half load'));st('switch.dishwasher_extra_dry','on',n('Extra dry'));st('sensor.bosch_oven_operation_state','inactive',{},900);
  ['washer_start','washer_cancel','dishwasher_start','dishwasher_cancel'].forEach(k=>st('script.'+k,'off',n(k.replace('_',' '))));
  // the vacuums: docked, with the time since each room was cleaned; AnyVac's map sensors carry it
  const role=['dry','dry','wet'],bat=[100,99,87],left=[[263,163,113,2],[264,164,114,14.7],[297,183,147,12.8]];
  MAPS.forEach((e,i)=>{const a=S[e].attributes,v='vacuum.'+VAC[i];
    st(e,'1',{duid:'demo'+i,rooms:a.rooms.map(r=>{const l=LAST[String(r.home_room_id).split('_').pop()]||[-3000,-3000];return Object.assign({},r,{last_dry:iso(l[0]),last_wet:iso(l[1])});}),selected_rooms:[],in_cleaning:false,battery:bat[i],status_state:'charging',vacuum_error:null,
      role:role[i],role_effective:{dry:role[i]!=='wet',wet:role[i]==='wet'},dock_status:{features:i?{is_collectable:true,is_washable:i===2,is_dryable:i===2}:{},running:{}},battery_health:{health_pct:98-i},last_run:{finished_at:iso(-60*20-i*30),kind:role[i],rooms:['Bedroom','Kitchen']},
      presets:i===2?[{id:'a',label:'Wet +'},{id:'b',label:'Quick'}]:[{id:'a',label:'Full power'},{id:'b',label:'Quiet'}],preset_active:'a',job_progress:null});
    st(v,'docked',{battery_level:bat[i],supported_features:30524});st('sensor.'+VAC[i]+'_status','charging');
    ['main_brush','side_brush','filter','sensor'].forEach((k,j)=>st('sensor.'+VAC[i]+'_'+k+'_time_left',left[i][j],n(k.replace('_',' ')+' time left',{unit_of_measurement:'h'})));
    st('number.'+VAC[i]+'_volume','50',n('Volume',{min:0,max:100,step:10,unit_of_measurement:'%'}));st('switch.'+VAC[i]+'_do_not_disturb','on',n('Do not disturb'));});
  // the living room and the bathroom on the photo: a massage, a film's sound, a shower that began five minutes ago, a toothbrush in the hand
  st('switch.massage_chair','on',n('Massage chair'));st('sensor.massage_chair_power',68,n('Massage chair power',{unit_of_measurement:'W',device_class:'power'}));st('sensor.receiver_sound_mode','Dolby Atmos',n('Sound mode'));
  st('sensor.bathroom_humidity_fast',91,n('Humidity by the shower',{unit_of_measurement:'%',device_class:'humidity'}));st('sensor.toothbrush','running',n('Toothbrush'),.4);st('sensor.toothbrush_pressure','normal',n('Toothbrush pressure'));
  computer(S,true);
}
const T0=Date.now(),SHOWER=[[-110,50],[-60,49.5],[-20,49],[-5.2,49],[-4.6,58],[-4,72],[-3,84],[-2,89],[-.5,91]];
// the computer on or off: its agent answers only while it runs
export function computer(S,on){
  const st=(e,s,a)=>{const o=S[e]||{};S[e]={entity_id:e,state:String(s),attributes:Object.assign({},o.attributes,a||{}),last_changed:iso(0),last_updated:iso(0)};},P='sensor.pc_';
  const disk=(l,f,t)=>st(P+'disk_'+l,on?l.toUpperCase():'unavailable',{friendly_name:'Disk '+l.toUpperCase(),TotalSizeMB:t,AvailableSpaceMB:f,AvailableSpacePercentage:Math.round(f/t*100)});
  st(P+'power',on?213:3.5,{unit_of_measurement:'W',friendly_name:'PC'});st(P+'energy',421.5,{unit_of_measurement:'kWh'});st('button.pc_wake','unknown',{friendly_name:'Wake the PC'});
  ['button.pc_shutdown','button.pc_screens_off'].forEach(e=>st(e,on?'unknown':'unavailable'));st(P+'started',on?iso(-158):'unavailable');
  st(P+'cpu',on?38:'unavailable',{unit_of_measurement:'%'});st(P+'gpu',on?58:'unavailable',{unit_of_measurement:'%'});st(P+'memory',on?66:'unavailable',{unit_of_measurement:'%'});
  disk('c',801275,1999146);disk('d',58060,1000186);disk('e',353586,500106);
  st('switch.pc_screen','on',{friendly_name:'Main screen'});st(P+'screen_power',on?69.5:0,{unit_of_measurement:'W'});if(!S['switch.pc_screen_2'])st('switch.pc_screen_2','off',{friendly_name:'Second screen'});
}
export const DEVICES=Object.fromEntries(VAC.map((v,i)=>[v,{id:v,name:v,identifiers:[['roborock','demo'+i]]}]));
// the vacuums' devices, so the panel finds the parts that wear
export function vacEntities(S){
  const E={};Object.keys(S).forEach(e=>{const v=VAC.find(x=>e.split('.')[1].startsWith(x));if(v)E[e]={entity_id:e,device_id:v,platform:'roborock'};});
  VAC.forEach((v,i)=>{E[MAPS[i]]={entity_id:MAPS[i],device_id:v,platform:'anyvac'};});return E;
}
export function forecast(kind){
  const now=new Date();now.setMinutes(0,0,0);
  if(kind==='hourly')return Array.from({length:30},(_,i)=>{const t=new Date(now.getTime()+i*HR),h=t.getHours(),day=Math.max(0,Math.sin((h-7)/10*Math.PI))*(h>=7&&h<=17?1:0),rain=i>=6&&i<=9?[.3,1.1,.8,.2][i-6]:0;
    return{datetime:t.toISOString(),condition:rain?'rainy':h>=8&&h<=15&&i>12?'partlycloudy':'cloudy',temperature:Math.round((4.6+day*4.4-Math.max(0,3-i)*-.4)*10)/10,precipitation:rain,precipitation_probability:rain?70:10,wind_speed:9+i%5,wind_gust_speed:19+i%7};});
  const W=[['cloudy',8,4,2.4],['partlycloudy',9,4,0],['sunny',7,1,0],['cloudy',6,2,.6],['snowy',2,-3,4.2],['snowy',1,-5,1.8],['sunny',0,-7,0],['partlycloudy',3,-4,0]];
  return W.map((w,i)=>{const t=new Date(now);t.setHours(12);t.setDate(t.getDate()+i);return{datetime:t.toISOString(),condition:w[0],temperature:w[1],templow:w[2],precipitation:w[3],precipitation_probability:w[3]?60:5,wind_speed:12,wind_gust_speed:i===4?64:28};});
}
// what the recorder would say: the water of the last day, a wave for any other number
// who came in the last days: [hours ago, number of the card or the finger, what the lock said]
const DOOR={'event.front_door_card':[[.87,2,'unlock_card'],[24.4,2,'unlock_card'],[49.2,3,'unlock_card'],[73.1,2,'unlock_card'],[98.5,2,'unlock_card']],
  'event.front_door_fingerprint':[[5,1,'unlock_fingerprint'],[28.3,1,'unlock_fingerprint'],[53.6,1,'unlock_fingerprint'],[77.2,1,'unlock_fingerprint'],[122,1,'unlock_fingerprint']],'event.front_door_bell':[[26,true,'doorbell'],[75,true,'doorbell']]};
export function history(m,S){
  const n=Date.now(),t0=Date.parse(m.start_time)||n-DAY,r={};
  (m.entity_ids||[]).forEach(id=>{
    if(id==='water_heater.bojler'){const T=[50.4,50,49.4,49,47.7,46.2,45.1,47.9,50.3,52.5,52.8,52.3,51.6,51,50.2,49.6,48.4,45.2,42.1,41,40.4,40,42.6,45.4,48];r[id]=T.map((v,i)=>({s:'eco',a:{current_temperature:v,temperature:53},lu:(n-(24-i)*HR)/1000}));}
    else if(DOOR[id])r[id]=DOOR[id].slice().reverse().map(q=>({s:new Date(n-q[0]*HR).toISOString(),a:{event_type:q[2],value:q[1]},lu:(n-q[0]*HR)/1000}));
    else if(id==='binary_sensor.ariston_is_heating')r[id]=[[24,'off'],[18,'on'],[14,'off'],[2.8,'on']].map(q=>({s:q[1],lu:(n-q[0]*HR)/1000}));
    else if(id==='sensor.bathroom_humidity_fast')r[id]=SHOWER.map(q=>({s:String(q[1]),lu:(T0+q[0]*6e4)/1000}));
    else{const v=parseFloat(S[id]&&S[id].state);r[id]=isFinite(v)?Array.from({length:49},(_,i)=>({s:String(Math.round((v+Math.sin((i-48)/8)*v*.03)*10)/10),lu:(t0+(n-t0)*i/48)/1000})):S[id]?[{s:S[id].state,lu:t0/1000}]:[];}});
  return r;
}
export function statistics(m){
  const h=new Date();h.setMinutes(0,0,0);const r={},H=i=>h.getTime()-i*HR;
  (m.statistic_ids||[]).forEach(id=>{
    if(id==='sensor.heater_energy_total'){const K=[.8,2.6,3.1,1.8,1,.7,2.2,1.2,2.4,2.6,1.9,.6,1.7,1.5,1.2,1.1,1.3,.9,.8,.3,2.1,2.5,1.8,1.6];r[id]=K.map((v,i)=>({start:H(24-i),change:v}));}
    else if(id==='sensor.pc_energy'){const K=[1.9,.9,.1,.1,.7,.3,.5,.1,.1,1.4,.1,.8,.4,.5];r[id]=K.map((v,i)=>({start:H((13-i)*24),change:v}));}
    else if(id==='sensor.pc_power')r[id]=[{start:H(1),max:224}];
    else r[id]=[];});
  return r;
}
// AnyVac's plan: the S6 and the S7 vacuum, the S8 mops behind them
export function plan(rooms,mode){
  const L=(rooms||[]).map(String),dry={},wet={},q={},V=['vacuum.s6_kitchen','vacuum.s7_maxv','vacuum.s8_maxv_ultra'];let end=0;const t=[0,0],done={};
  if(mode!=='wet')L.forEach((r,i)=>{const k=i%2,len=/Living/.test(r)?31:/Bed/.test(r)?28:/Kitchen/.test(r)?15:5;(dry[V[k]]=dry[V[k]]||[]).push(r);(q[V[k]]=q[V[k]]||[]).push({room:r,rooms:[r],kind:'dry',start_min:t[k],finish_min:t[k]+len});t[k]+=len+.5;done[r]=t[k];end=Math.max(end,t[k]);});
  if(mode!=='dry'){let w=0;wet[V[2]]=L.slice();q[V[2]]=L.map(r=>{const len=/Living/.test(r)?48:/Bed/.test(r)?40:/Kitchen/.test(r)?26:7,s=Math.max(w,done[r]||0);w=s+len+4;end=Math.max(end,s+len);return{room:r,rooms:[r],kind:'wet',start_min:s,finish_min:s+len};});}
  return{dry,wet,queues:q,eta_min:Math.round(end)};
}
// the running job of a plan, as AnyVac reports it; `f` = how far it is (0…1)
export function job(p,f){
  const T=p.eta_min,now=T*f,queues={},rooms=[];let id=0;
  Object.keys(p.queues).forEach(v=>{queues[v]={items:p.queues[v].map(x=>{const s=x.finish_min<=now?'done':x.start_min<=now?'active':'queued',pct=s==='done'?100:s==='active'?Math.round((now-x.start_min)/(x.finish_min-x.start_min)*100):0;
    rooms.push({room:x.room,kind:x.kind,state:s,pct});return{id:String(++id),room:x.room,rooms:x.rooms,kind:x.kind,state:s,pct,est_min:x.finish_min-x.start_min,start_at:iso(x.start_min-now),finish_at:iso(x.finish_min-now)};})};});
  return{active:true,started_at:iso(-now),finish_at:iso(T-now),eta_min_left:Math.round(T-now),passes_total:rooms.length,passes_done:rooms.filter(r=>r.state==='done').length,warnings:[],rooms,queues};
}
