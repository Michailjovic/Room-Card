// The new overview (8.4.0) in a real browser: whole photos and the column beside them are laid out from
// measured sizes. Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const path=require('path');
const fs=require('fs');
const CARD=process.env.ROC_CARD||path.join(__dirname,'..','room-overlay-card.js');
const AR={a:[1824,862],b:[1720,914],c:[1720,914],d:[1824,862],e:[1928,816],f:[1280,720]};
async function open(page,w,h,ov,top){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(w)await page.setViewportSize({width:w,height:h});
  await page.route('http://roc.test/**',r=>{const u=r.request().url(),m=/\/([a-f])\.svg$/.exec(u);
    if(m)return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="'+AR[m[1]][0]+'" height="'+AR[m[1]][1]+'"><rect width="100%" height="100%" fill="#456"/></svg>'});
    return u.endsWith('/card.js')?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(CARD,'utf8')}):r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="d"></div>'});});
  await page.goto('http://roc.test/');
  await page.addScriptTag({url:'http://roc.test/card.js',type:'module'});
  await page.evaluate(async([ov,top])=>{
    await customElements.whenDefined('room-overlay-card');
    window.sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const st=(e,s,a)=>[e,{entity_id:e,state:s,attributes:a||{},last_changed:new Date(Date.now()-36e5).toISOString()}];
    window.S=Object.fromEntries([st('weather.home','rainy',{temperature:4,wind_speed:9,wind_speed_unit:'km/h'}),st('water_heater.w','eco',{current_temperature:48,temperature:53}),st('switch.hdo','on'),st('vacuum.a','docked'),st('sensor.wm','run'),
      st('climate.a','heat',{current_temperature:21,temperature:22,hvac_action:'heating'}),st('switch.kotel','on'),
      st('binary_sensor.boiler','on',{central_boiler_manager:{service_activate:{service_domain:'switch',service_name:'turn_on',entity_id:'switch.kotel',data:{}}}})]);
    window.H=()=>({language:'cs',user:{name:'t'},callService(){return Promise.resolve();},callWS(){return Promise.resolve({});},connection:{subscribeMessage(){return Promise.resolve(()=>{});}},states:Object.assign({},S)});
    const c=window.C=document.createElement('room-overlay-card');
    c.setConfig(Object.assign({type:'custom:room-overlay-card',aspect_ratio:'1720/914',image_fit:'contain',layout:{height:'fill'},
      heating:{boiler:'binary_sensor.boiler',rooms:[{climate:'climate.a',name:'A'}],tariff:{entity:'switch.hdo',high_state:'off'}},
      rooms:[{id:'ov',overview:Object.assign({transition:'zoom',transition_duration:200,weather:{entity:'weather.home'},status:{rows:['heating','hot_water','tariff',{type:'appliances',entities:[{entity:'sensor.wm',name:'Pračka'}]},'vacuums']},grid:{photo:'whole',live:'off'}},ov||{})}]
        .concat('abcdef'.split('').map(x=>({id:x,name:'Room '+x,base_image:'http://roc.test/'+x+'.svg',overview_tile:{chips:[{entity:'switch.hdo',icon:'mdi:lightbulb'}]}})))},top));
    c.hass=H();document.getElementById('d').appendChild(c);await sleep(700);
    window.geo=()=>{const q=x=>{const e=C.shadowRoot.querySelector(x);return e&&e.getBoundingClientRect();},g=q('[data-ov-grid]');
      return{tiles:[...C.shadowRoot.querySelectorAll('.roc-ovt')].map(t=>{const p=t.querySelector('.roc-ovt-ph').getBoundingClientRect(),r=t.getBoundingClientRect();return{x:r.left,y:r.top,r:r.right,b:r.bottom,ar:p.width/p.height};}),
        gb:g.bottom,gr:g.right,gl:g.left,over:C.shadowRoot.querySelector('[data-ov-grid]').scrollHeight-Math.ceil(g.height),rows:[...C.shadowRoot.querySelectorAll('.roc-ovs-r')].filter(r=>!r.hidden).length,al:!!q('[data-hg-ov]'),sideR:q('.roc-ov-left').right};};
  },[ov,top]);
  return errors;
}
const same=(g)=>'abcdef'.split('').forEach((k,i)=>{const w=AR[k][0]/AR[k][1];expect(Math.abs(g.tiles[i].ar-w)/w).toBeLessThan(0.012);});
for(const [name,w,h] of [['tablet',1280,744],['laptop',1366,640],['desktop',1920,1000]])
  test('whole photos on a '+name+': every photo keeps its shape, the page fits, the column takes the rest',async({page})=>{
    const err=await open(page,w,h),g=await page.evaluate(()=>geo());
    same(g);expect(g.over).toBeLessThanOrEqual(1);
    for(const t of g.tiles){expect(t.b).toBeLessThanOrEqual(g.gb+1);expect(t.r).toBeLessThanOrEqual(g.gr+1);expect(t.x).toBeGreaterThanOrEqual(g.sideR);}
    expect(g.tiles[0].y).toBeCloseTo(g.tiles[1].y,0);expect(new Set(g.tiles.map(t=>Math.round(t.y))).size).toBe(name==='laptop'?2:3); // a low screen: three a row show them bigger
    expect(err).toEqual([]);
  });
// 8.8.4: with Windows at 125 % the browser rounds a border of 0.8 px to 1 or 2 — the column and every tile moved to and fro.
// Only a real scale does that; Playwright's deviceScaleFactor leaves the border at 1 px.
test('the page stands still with Windows at 125 %, whichever room is the big picture',async({playwright})=>{
  test.setTimeout(90000);
  const b=await playwright.chromium.launch({args:['--force-device-scale-factor=1.25','--window-size=1536,900']}),page=await(await b.newContext({viewport:null})).newPage();
  const rooms=[{id:'ov',overview:{weather:{entity:'weather.home'},grid:{photo:'whole',live:'full',labels:'under'},dock:{sections:[],place:'side'}}}].concat('abcde'.split('').map(x=>({id:x,name:'Room '+x,base_image:'http://roc.test/'+x+'.svg',overview_tile:{chips:[{entity:'switch.hdo',icon:'mdi:lightbulb'}]}})));
  await open(page,0,0,{},{layout:{height:'769px'},follow_mode:'overview',room_entity:'sensor.area',rooms});
  const r=await page.evaluate(async()=>{
    const d=document.getElementById('d'),out=[],lead=[],fr=()=>new Promise(r=>requestAnimationFrame(r));
    const pos=()=>[...C.shadowRoot.querySelectorAll('.roc-ovt,.roc-ov-left')].map(e=>{const q=e.getBoundingClientRect();return q.x.toFixed(2)+'/'+q.width.toFixed(2);}).join();
    for(const k of 'abcde'){
      S['sensor.area']={entity_id:'sensor.area',state:k,attributes:{}};C._hereT0=Date.now();C.hass=H();await sleep(600);lead.push(C._config.rooms[C._here].id);
      for(const w of [1480,1431,1377]){d.style.width=w+'px';for(let i=0;i<14;i++)await fr();const a=pos();let n=0;for(let i=0;i<5;i++){await fr();if(pos()!==a)n++;}if(n)out.push(k+w);}
    }
    return{out,lead:lead.join(''),b:parseFloat(getComputedStyle(C.shadowRoot.querySelector('.roc-ovt')).borderLeftWidth)};
  });
  await b.close();
  expect(r.b).toBeLessThan(1);expect(r.lead).toBe('abcde');expect(r.out).toEqual([]);
});
// 8.9.0: the room you are in shows all its buttons, the others the first three — nothing sticks out, on any screen
test('more buttons where you are: all of them fit, and one that was hidden works',async({page})=>{
  const chips=Array.from({length:8},(_,i)=>({entity:'switch.hdo',icon:'mdi:lightbulb',tap_action:{action:'perform-action',perform_action:'test.b'+i}}));
  for(const [w,h,all] of [[412,860,8],[360,740,8],[1280,744,8],[1480,769,8],[860,400,3]])for(const labels of ['under','over']){
    const rooms=[{id:'ov',overview:{weather:{entity:'weather.home'},grid:{photo:'whole',live:'off',labels}}}].concat('abcde'.split('').map(x=>({id:x,name:'Room '+x,base_image:'http://roc.test/'+x+'.svg',overview_tile:{chips}})));
    await open(page,w,h,{},{follow_mode:'overview',follow_wait:0,follow_hold:0,room_entity:'sensor.area',rooms});
    const r=await page.evaluate(async()=>{
      const out=[];
      for(const k of ['b','d']){
        S['sensor.area']={entity_id:'sensor.area',state:k,attributes:{}};C.hass=H();await sleep(700);
        const T=[...C.shadowRoot.querySelectorAll('.roc-ovt')],me=T.find(t=>C._config.rooms[+t.dataset.ovt].id===k);
        const see=t=>[...t.querySelectorAll('.roc-ovc')].filter(b=>b.offsetWidth),box=t=>t.getBoundingClientRect();
        const m=see(me),q=m.map(b=>box(b));
        out.push({here:C._config.rooms[C._here].id,n:m.length,rest:[...new Set(T.filter(t=>t!==me).map(t=>see(t).length))].join(),in:q.every(b=>b.left>=box(me).left&&b.right<=box(me).right+.5&&b.bottom<=box(me).bottom+.5),apart:q.every((b,i)=>!i||b.left>=q[i-1].right),min:Math.min(...q.map(b=>b.width))});
        const calls=[];const hs=H();hs.callService=(a,b)=>{calls.push(a+'.'+b);return Promise.resolve();};C.hass=hs;
        const l=m[m.length-1],c=box(l);l.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,composed:true,pointerId:1,clientX:c.x+9,clientY:c.y+9,button:0,isPrimary:true}));l.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,composed:true,pointerId:1,clientX:c.x+9,clientY:c.y+9,button:0,isPrimary:true}));l.click();await sleep(350);out[out.length-1].call=[...new Set(calls)].join();
      }
      return out;
    });
    const n=labels==='over'&&w===860?8:all;
    r.forEach((x,i)=>{const at=w+'x'+h+' '+labels+' '+JSON.stringify(x);expect(x.here,at).toBe('bd'[i]);expect(x.n,at).toBe(n);expect(x.rest,at).toBe('3');expect(x.in,at).toBe(true);expect(x.apart,at).toBe(true);expect(x.min,at).toBeGreaterThan(27);expect(x.call,at).toBe('test.b'+(n-1));});
  }
});
test('a phone: all six rooms without scrolling, resting rows give way; labels over the photo leave them their place',async({page})=>{
  await open(page,412,840);let g=await page.evaluate(()=>geo());
  same(g);expect(g.over).toBeLessThanOrEqual(1);expect(g.rows).toBeGreaterThanOrEqual(2);expect(g.rows).toBeLessThan(5);
  const act=await page.evaluate(()=>[...C.shadowRoot.querySelectorAll('.roc-ovs-r')].filter(r=>!r.hidden).map(r=>r.querySelector('b').textContent));
  expect(act).toContain('Pračka běží'); // what runs is never the one that goes
  await open(page,412,840,{grid:{photo:'whole',live:'off',labels:{portrait:'over',landscape:'under'}}});g=await page.evaluate(()=>geo());
  same(g);expect(g.rows).toBe(5);
});
test('a heater fault takes the weather\'s place and the rooms do not move',async({page})=>{
  await open(page,1280,744);
  const r=await page.evaluate(async()=>{const a=geo();S['switch.kotel']=Object.assign({},S['switch.kotel'],{state:'off'});C.hass=H();await sleep(400);const b=geo();S['switch.kotel']=Object.assign({},S['switch.kotel'],{state:'on'});C.hass=H();await sleep(400);return{a,b,c:geo()};});
  expect(r.a.al).toBe(false);expect(r.b.al).toBe(true);expect(r.c.al).toBe(false);
  expect(r.b.tiles).toEqual(r.a.tiles);
});
test('a tap on a tile zooms into the room and back',async({page})=>{
  const err=await open(page,1280,744);
  const r=await page.evaluate(async()=>{C.shadowRoot.querySelector('.roc-ovt[data-ovt="3"] .roc-ovt-ph').click();await sleep(700);const i=C._roomIdx;C._switchRoom(0,-1,true);await sleep(900);return[i,C._roomIdx,geo().tiles.length];});
  expect(r).toEqual([3,0,6]);expect(err).toEqual([]);
});

test('the launchers with their names stay in one row, in even rows when they do not fit',async({page})=>{
  const secs=n=>['Spotřebiče','Média','Rolety','Technika','Úklid','Světla','Zahrada'].slice(0,n);
  const dock=(w,h,n,place)=>page.evaluate(async([w,h,n,place])=>{
    const c=JSON.parse(JSON.stringify(C._config));c.sections=n.map((t,i)=>({id:'s'+i,title:t,icon:'mdi:lightbulb',tiles:[{entity:'switch.hdo'}]}));
    c.rooms[0].overview.dock={place,labels:true};C.setConfig(c);C.hass=H();await sleep(500);
    const d=C.shadowRoot.querySelector('.roc-ov-dock.lab'),R=[...d.querySelectorAll('.ico')].map(x=>x.getBoundingClientRect()),b=d.getBoundingClientRect(),rows={};
    R.forEach(r=>{rows[Math.round(r.top)]=(rows[Math.round(r.top)]||0)+1;});
    return{w:Math.round(b.width),rows:Object.values(rows),out:R.some(r=>r.right>b.right+1||r.left<b.left-1),cut:[...d.querySelectorAll('.lb')].some(l=>l.scrollWidth>l.clientWidth),min:Math.min(...R.map(r=>r.width))};
  },[w,h,secs(n),place]);
  await open(page,1480,714); // three rooms a row: the column beside them is at its narrowest
  let r=await dock(1480,714,5,'side');
  expect(r.w).toBeLessThan(300);expect(r).toMatchObject({rows:[5],out:false,cut:false});expect(r.min).toBeGreaterThanOrEqual(44);
  r=await dock(1480,714,7,'side');expect(r).toMatchObject({rows:[4,3],out:false,cut:false});
  r=await dock(1480,714,7,'bottom');expect(r).toMatchObject({rows:[7],out:false,cut:false});
  // a window made narrower: the rows follow
  await page.setViewportSize({width:412,height:840});await page.waitForTimeout(600);
  r=await dock(412,840,5,'bottom');expect(r).toMatchObject({rows:[5],out:false,cut:false});
});

test('the state of the home in the strip: more of it where there is room, the free cell on a phone, the panel (8.6.0)',async({page})=>{
  const err=await open(page,1842,960);
  const go=(w,rows)=>page.evaluate(async rows=>{
    const c=JSON.parse(JSON.stringify(C._config));c.nav={status:true,height:'75px',rows:{portrait:2}};c.layout={height:'fill',portrait:{rows:['auto','1fr'],place:{nav:{row:1},image:{row:2}}},landscape:{rows:['auto','1fr'],place:{nav:{row:1},image:{row:2}}}};
    C.setConfig(c);C.hass=H();await sleep(200);if(C._roomIdx!==1)C._switchRoom(1,1,true);await sleep(900);
    const e=C.shadowRoot.querySelector('[data-nav-status]'),r=e.getBoundingClientRect(),n=C.shadowRoot.querySelector('.roc-nav').getBoundingClientRect(),th=[...C.shadowRoot.querySelectorAll('.roc-thumb')].map(t=>t.getBoundingClientRect());
    return{items:[...e.querySelectorAll('.it')].filter(x=>!x.hidden).length,n:e.querySelector('.n').textContent,title:e.querySelector('b').textContent,in:r.left>=n.left&&r.right<=n.right+1,free:!th.some(t=>t.left<r.right-1&&t.right>r.left+1&&t.top<r.bottom-1&&t.bottom>r.top+1),row:Math.round(r.top)===Math.round(th[th.length-1].top),sky:!!C.shadowRoot.querySelector('[data-nav-sky]')};
  },rows);
  let r=await go();expect(r).toMatchObject({items:3,n:'',title:'Levný proud',in:true,free:true,row:true,sky:true}); // the tariff, the heating, the washer
  await page.setViewportSize({width:1500,height:800});await page.waitForTimeout(500);
  r=await go();expect(r).toMatchObject({in:true,free:true,row:true});expect(r.items).toBeLessThan(3);expect(r.n).toBe('+'+(3-r.items));
  await page.setViewportSize({width:412,height:840});await page.waitForTimeout(500);
  r=await go();expect(r).toMatchObject({items:1,n:'+2',in:true,free:true,row:true}); // seven pages in two rows: the eighth cell
  const p=await page.evaluate(async()=>{C.shadowRoot.querySelector('[data-nav-status]').click();await sleep(500);const e=C.shadowRoot.querySelector('[data-section-panel="__status"]'),b=e.getBoundingClientRect();return{open:e.classList.contains('open'),w:b.width,rows:[...e.querySelectorAll('.roc-ovs-r')].filter(x=>!x.hidden).length};});
  expect(p).toEqual({open:true,w:412,rows:5});expect(err).toEqual([]);
});

test('8.7.0: a phone — your room above the others, the heating with its picture; everything fits and the tiles trade places',async({page})=>{
  await open(page,412,840);
  const r=await page.evaluate(async()=>{
    const c=JSON.parse(JSON.stringify(C._config));c.follow_mode='overview';c.room_entity='sensor.me';c.rooms[6].hide='portrait';
    c.rooms.slice(1).forEach(x=>{x.area_match=['Area '+x.id];});c.rooms[0].overview.status.rows[0]={type:'heating',picture:'f'};c.rooms[0].overview.grid=Object.assign({},c.rooms[0].overview.grid,{live:'full'});
    S['sensor.me']={entity_id:'sensor.me',state:'Area b',attributes:{},last_changed:new Date().toISOString()};C.setConfig(c);C.hass=H();await sleep(900);
    const Q=x=>C.shadowRoot.querySelector(x),box=x=>{const b=Q(x).getBoundingClientRect();return{x:b.left,y:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height};};
    const look=()=>({me:box('[data-ov-me]'),pair:box('.roc-ovpair'),heat:box('.roc-ovs-r.wp'),grid:box('[data-ov-grid]'),over:Q('[data-ov-grid]').scrollHeight-Q('[data-ov-grid]').clientHeight,who:Q('[data-ov-me] .roc-ovt').getAttribute('aria-label'),
      order:[...C.shadowRoot.querySelectorAll('[data-ov-grid] .roc-ovt')].map(e=>e.getAttribute('aria-label').slice(-1)).join(''),
      minis:[...C.shadowRoot.querySelectorAll('.roc-ovt-mini,[data-ovs-pic]')].map(h=>{const m=h.querySelector('room-overlay-card').getBoundingClientRect(),b=h.getBoundingClientRect();return m.width>=b.width-1.5&&m.height>=b.height-1.5&&m.left<=b.left+1.5&&m.top<=b.top+1.5;})});
    const a=look();S['sensor.me']=Object.assign({},S['sensor.me'],{state:'Area d'});C.hass=H();document.dispatchEvent(new Event('visibilitychange'));await sleep(700);
    const b=look();S['switch.kotel']=Object.assign({},S['switch.kotel'],{state:'off'});C.hass=H();await sleep(400);
    return{a,b,al:box('[data-hg-ov]'),p2:box('.roc-ovpair'),wx:box('[data-ov-wx]')};
  });
  for(const k of['a','b']){const g=r[k];expect(g.over).toBeLessThanOrEqual(1);expect(g.pair.b).toBeLessThan(g.heat.y);expect(g.heat.b).toBeLessThan(g.me.y);expect(g.me.b).toBeLessThan(g.grid.y);expect(g.heat.w).toBeCloseTo(g.me.w,0);expect(g.me.h).toBeGreaterThanOrEqual(104);expect(g.minis).toEqual([true,true,true,true,true,true]);}
  expect(r.al.w).toBeCloseTo(r.p2.w,0);expect(r.al.b).toBeLessThan(r.p2.y);expect(r.wx.h).toBeGreaterThan(50); // a heater fault takes the whole width, above the weather
  expect([r.a.who,r.a.order,r.b.who,r.b.order]).toEqual(['Room b','acde','Room d','abce']);
});

test('8.8.0: charts beside the words fit on a laptop, a tablet and in the panel on a phone; a low page gives the forecast its room first',async({page})=>{
  const err=await open(page,1478,822);
  const run=(w,h,panel)=>page.setViewportSize({width:w,height:h}).then(()=>page.evaluate(async panel=>{
    const c=JSON.parse(JSON.stringify(C._config));c.nav=panel?{status:true}:c.nav;const ov=c.rooms[0].overview,rm=c.rooms.find(r=>r.base_image);ov.weather=Object.assign({forecast:4},typeof ov.weather==='object'?ov.weather:{});
    ov.status.rows=[{type:'heating',picture:rm.id},{entity:'sensor.zz',chart:true},{type:'tariff',entity:'switch.hdo',schedule:'binary_sensor.zzs',chart:true},{type:'appliances',chart:true,entities:[{entity:'sensor.zw',name:'Pračka',active_state:'run',progress:'sensor.zp',remaining:'sensor.zr'}]}];
    const hs=()=>{const h=H(),cw=h.callWS;h.states=Object.assign({},h.states,{'sensor.zz':{entity_id:'sensor.zz',state:'52',attributes:{friendly_name:'Voda',unit_of_measurement:'°C'}},'binary_sensor.zzs':{entity_id:'binary_sensor.zzs',state:'on',attributes:{periods_today:[{tariff:'NT',start:'00:00',end:'11:00'},{tariff:'VT',start:'11:00',end:'12:00'},{tariff:'NT',start:'12:00',end:'00:00'}]}},
      'sensor.zw':{entity_id:'sensor.zw',state:'run',attributes:{}},'sensor.zp':{entity_id:'sensor.zp',state:'40',attributes:{}},'sensor.zr':{entity_id:'sensor.zr',state:'155',attributes:{unit_of_measurement:'min'},last_updated:new Date().toISOString()}});
      h.callWS=m=>m.type==='history/history_during_period'&&m.entity_ids.includes('sensor.zz')?Promise.resolve({'sensor.zz':[{s:'47',lu:Date.now()/1000-80000},{s:'53',lu:Date.now()/1000-30000}]}):(cw?cw(m):Promise.resolve({}));return h;};
    C.setConfig(c);C.hass=hs();await sleep(900);if(panel){C._openSection('__status');await sleep(700);}
    const root=C.shadowRoot.querySelector(panel?'[data-section-panel="__status"]':'[data-ov-st]'),L=[...root.querySelectorAll('.roc-ovs-r')].filter(e=>!e.hidden),wx=C.shadowRoot.querySelector('.roc-ov-left>.roc-ovx');
    return{rows:L.length,wx:wx&&wx.clientHeight,low:!!C.shadowRoot.querySelector('.roc-ovs.low'),pic:L[0].offsetHeight,mini:!!L[0].querySelector('.pic room-overlay-card'),L:L.map(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('.s').getBoundingClientRect(),q=e.querySelector('.ch'),k=q&&q.getBoundingClientRect(),b=e.querySelector('b');return{ch:!!q&&!q.hidden&&k.width>90,ok:!q||q.hidden||(s.right<=k.left+1&&k.right<=r.right),cut:b.scrollWidth>b.clientWidth+1};})};
  },panel));
  for(const a of [[1478,822],[1280,800],[390,800,true]]){
    const r=await run(...a);expect(r.rows).toBe(4);expect(r.mini).toBe(true);expect(r.pic).toBeGreaterThan(75);expect(r.low).toBe(false);
    expect(r.L.slice(1).map(x=>x.ch)).toEqual([true,true,true]);expect(r.L.every(x=>x.ok&&!x.cut)).toBe(true);
  }
  const l=await run(1478,430);expect(l.low).toBe(true);expect(l.pic).toBeLessThan(62);expect(err).toEqual([]);
});

test('8.8.2: an animated picture goes on moving in a live tile, a still one gets its sharp copy',async({page})=>{
  await open(page,1280,800);
  const img=f=>fs.readFileSync(path.join(__dirname,'..','demo','img','Rooms',f));
  await page.route('http://roc.test/*.webp',r=>r.fulfill({contentType:'image/webp',body:img(r.request().url().includes('anim')?'overlay_drum_spin.webp':'podlahovka-bedroom.webp')}));
  const box=await page.evaluate(async()=>{
    const c=JSON.parse(JSON.stringify(C._config));c.rooms=c.rooms.slice(0,5);c.rooms[0].overview={grid:{photo:'whole',live:'full'}};
    c.rooms[1].overlays=[{id:'an',image:'http://roc.test/anim.webp',conditions:{opacity:[{value:1}]}},{id:'st',image:'http://roc.test/still.webp',conditions:{opacity:[{value:1}]}}];
    C.setConfig(c);C.hass=H();await sleep(2500);
    const m=C.shadowRoot.querySelector('[data-ovt-mini="1"] room-overlay-card').shadowRoot,bg=[...m.querySelectorAll('.layer')].map(e=>e.style.backgroundImage),r=C.shadowRoot.querySelector('[data-ovt-ph="1"]').getBoundingClientRect();
    return{bg,clip:{x:r.x,y:r.y,width:r.width,height:r.height}};
  });
  expect(box.bg.some(b=>b.includes('anim.webp'))).toBe(true);expect(box.bg.some(b=>b.includes('still.webp'))).toBe(false);
  const seen=new Set();for(let i=0;i<8&&seen.size<2;i++){seen.add((await page.screenshot({clip:box.clip})).toString('base64'));await page.waitForTimeout(120);}
  expect(seen.size).toBeGreaterThan(1);
});

test('8.7.1: five rooms on a laptop fill the width — two big, three below; on a tablet the room you are in is the big one',async({page})=>{
  await open(page,1478,822);
  const run=async(me)=>page.evaluate(async me=>{
    const c=JSON.parse(JSON.stringify(C._config));c.rooms[6].hide='always';c.rooms[0].overview.status.rows=['heating'];delete c.rooms[0].overview.grid.columns;delete c.rooms[0].overview.grid.rooms;
    if(me){c.follow_mode='overview';c.room_entity=me;}C.setConfig(c);C.hass=H();await sleep(900);
    const G=C.shadowRoot.querySelector('[data-ov-grid]'),g=G.getBoundingClientRect(),T=[...G.querySelectorAll('.roc-ovt')].map(e=>{const b=e.getBoundingClientRect(),p=e.querySelector('.roc-ovt-ph').getBoundingClientRect(),i=e.querySelector('.roc-ovt-bar');return{n:e.getAttribute('aria-label').slice(-1),y:Math.round(b.top),l:b.left,r:b.right,b:b.bottom,ar:p.width/p.height,over:i.scrollWidth-i.clientWidth};});
    return{T,l:g.left,r:g.right,b:g.bottom};
  },me);
  const a=await run(null),rows=x=>{const o={};x.T.forEach(t=>{(o[t.y]=o[t.y]||[]).push(t);});return Object.keys(o).map(Number).sort((p,q)=>p-q).map(k=>o[k]);};
  const check=x=>rows(x).forEach(r=>{expect(r[0].l-x.l).toBeLessThan(4);expect(x.r-r[r.length-1].r).toBeLessThan(4);r.forEach(t=>{const w=AR[t.n][0]/AR[t.n][1];expect(Math.abs(t.ar-w)/w).toBeLessThan(.02);expect(t.over).toBeLessThanOrEqual(1);expect(t.b).toBeLessThanOrEqual(x.b+1);});});
  expect(rows(a).map(r=>r.map(t=>t.n).join(''))).toEqual(['ab','cde']);check(a);
  await page.setViewportSize({width:1280,height:800});
  const b=await run('d');expect(rows(b).map(r=>r.map(t=>t.n).join(''))).toEqual(['d','abce']);check(b);
});
// 8.10.0: the dock with pictures — the names used to be cut at the bottom edge while the tests without a layout passed
for(const [name,w,h] of [['laptop',1366,640],['phone',390,844]])
  test('the dock with pictures on a '+name+': one line, every name whole, a hidden item leaves no hole',async({page})=>{
    const err=await open(page,w,h,{dock:{place:'side',items:[{lens:'heating',image:'http://roc.test/a.svg'},{section:'x',image:'http://roc.test/a.svg',visible:{entity:'switch.hdo',state:'on'}},{section:'y',image:'http://roc.test/a.svg'}]}},
      {sections:[{id:'x',title:'Spotřebiče',tiles:[]},{id:'y',title:'Vzduch',air:{rooms:['humidifier.a']}}]});
    const look=()=>page.evaluate(()=>{const d=C.shadowRoot.querySelector('.roc-ov-dock.pics'),r=d.getBoundingClientRect();
      return[...d.querySelectorAll('.ico:not([hidden])')].map(e=>{const i=e.getBoundingClientRect(),l=e.querySelector('.lb').getBoundingClientRect(),m=e.querySelector('img').getBoundingClientRect();return{y:Math.round(i.top),w:Math.round(i.width),in:l.bottom<=i.bottom&&m.top>=i.top&&l.right<=i.right+.5&&(m.bottom<=l.top+1||m.right<=l.left+1),right:Math.round(r.right-i.right)};});});
    let g=await look();expect(g).toHaveLength(3);expect(new Set(g.map(x=>x.y)).size).toBe(1);expect(g.every(x=>x.in)).toBe(true);
    await page.evaluate(async()=>{S['switch.hdo']={...S['switch.hdo'],state:'off'};C.hass=H();await sleep(200);});
    g=await look();expect(g).toHaveLength(2);expect(g[1].right).toBeLessThan(12);expect(err).toEqual([]);
  });

// 8.17.0: an item for some screens — a tablet held upright has the phone's profile, so its size decides
test('dock items for a phone, for larger screens, or for one way of holding it',async({page})=>{
  const I=(section,media)=>({section,media,image:'http://roc.test/a.svg'});
  const err=await open(page,390,844,{dock:{items:[I('a'),I('b','large'),I('c','phone'),I('d','landscape'),Object.assign(I('b','phone'),{name:'B small'})]}},{sections:['a','b','c','d'].map(id=>({id,title:id.toUpperCase(),tiles:[]}))});
  const names=()=>page.evaluate(()=>[...C.shadowRoot.querySelectorAll('.roc-ov-dock .ico .lb')].map(e=>e.textContent).join());
  const at=async(w,h)=>{await page.setViewportSize({width:w,height:h});await page.waitForTimeout(500);return names();};
  expect(await names()).toBe('A,C,B small');
  expect(await at(800,1280)).toBe('A,B');expect(await at(1280,800)).toBe('A,B,D');expect(await at(390,844)).toBe('A,C,B small');
  // a tap still opens what the item says, whatever was left out before it
  await page.evaluate(()=>C.shadowRoot.querySelectorAll('.roc-ov-dock .ico')[2].click());await page.waitForTimeout(400);
  expect(await page.evaluate(()=>C._sectionOpen)).toBe('b');
  // a list with nothing for this screen is no dock, not the dock of all sections
  await page.evaluate(async()=>{C._closeSection();const c=JSON.parse(JSON.stringify(C._config));c.rooms.find(r=>r.overview).overview.dock.items.forEach(x=>{x.media='large';});C.setConfig(c);C.hass=H();await sleep(300);});
  expect(await page.evaluate(()=>!!C.shadowRoot.querySelector('.roc-ov-dock'))).toBe(false);expect(err).toEqual([]);
});

test('a card that takes its width from the space around it fills the wide panel',async({page})=>{
  const err=await open(page,1280,744,{},{sections:[{id:'el',title:'El',wide:true,card:{type:'custom:cq-card'}}]});
  const w=await page.evaluate(async()=>{
    customElements.define('cq-card',class extends HTMLElement{setConfig(){this.attachShadow({mode:'open'}).innerHTML='<style>:host{display:block}div{container-type:inline-size;height:200px}</style><div></div>';}set hass(h){}});
    C._openSection('el');await sleep(600);const e=C.shadowRoot.querySelector('.roc-ws-card cq-card');return e?e.getBoundingClientRect().width:-1;});
  expect(w).toBeGreaterThan(1000);expect(err).toEqual([]);
});

// 8.16.1: a low page — the dock leaves the height to the rooms and lies over nothing
for(const [name,w,h,max] of [['a phone',360,696,56],['a narrow phone',300,640,72],['a phone on its side',792,304,72]])
  test('the dock with pictures on '+name+' is low, its names whole, nothing under it',async({page})=>{
    const pic='http://roc.test/a.svg',ids=['Topení','Voda','Vzduch','Spotřebiče'];
    const err=await open(page,w,h,{dock:{place:'side',items:ids.map(n=>({section:n,image:pic}))}},{sections:ids.map(n=>({id:n,title:n,tiles:[]}))});
    const g=await page.evaluate(()=>{const q=s=>C.shadowRoot.querySelector(s),d=q('.roc-ov-dock.pics'),r=d.getBoundingClientRect(),I=[...d.querySelectorAll('.ico')].map(e=>e.getBoundingClientRect());
      return{h:r.height,line:new Set(I.map(x=>Math.round(x.top))).size,in:I.every(x=>x.right<=r.right+.5&&x.height>=44),cut:[...d.querySelectorAll('.lb')].some(e=>e.scrollWidth>e.clientWidth+1),
        over:[...C.shadowRoot.querySelectorAll('.roc-ovs-r,.roc-ovx')].filter(e=>e.offsetHeight&&!d.contains(e)).some(e=>{const b=e.getBoundingClientRect();return b.left<r.right&&b.right>r.left&&b.bottom>r.top+1&&b.top<r.bottom-1;})};});
    expect(g.h).toBeLessThanOrEqual(max);expect(g.line).toBe(1);expect(g.in).toBe(true);expect(g.cut).toBe(false);expect(g.over).toBe(false);expect(err).toEqual([]);
  });

// 8.16.2: an upright tablet has height to spare — the dock's pictures take it, and the page is the same however it got to its size
test('an upright tablet: big pictures in the dock, nothing cut, the same after turning it there and back',async({page})=>{
  const pic='http://roc.test/a.svg',ids=['Topení','Voda','Vzduch','Spotřebiče'];
  const err=await open(page,800,1210,{dock:{place:'side',items:ids.map(n=>({section:n,image:pic}))}},{sections:ids.map(n=>({id:n,title:n,tiles:[]}))});
  const m=()=>page.evaluate(()=>{const q=s=>C.shadowRoot.querySelector(s),d=q('.roc-ov-dock.pics'),r=d.getBoundingClientRect(),T=[...C.shadowRoot.querySelectorAll('[data-ovt]')].map(e=>e.getBoundingClientRect());
    return{h:Math.round(r.height),im:Math.round(d.querySelector('.im').getBoundingClientRect().height),end:r.bottom<=innerHeight+.5,free:T.every(b=>b.bottom<=r.top+1),rows:[...C.shadowRoot.querySelectorAll('.roc-ovs-r')].filter(e=>e.offsetHeight).length,cut:[...d.querySelectorAll('.lb')].some(e=>e.scrollWidth>e.clientWidth+1)};});
  const a=await m();expect(a.h).toBeGreaterThanOrEqual(94);expect(a.h).toBeLessThanOrEqual(162);expect(a.im).toBeGreaterThanOrEqual(37);expect(a.end&&a.free&&!a.cut).toBe(true);
  await page.setViewportSize({width:1210,height:800});await page.waitForTimeout(500);await page.setViewportSize({width:800,height:1210});await page.waitForTimeout(700);
  expect(await m()).toEqual(a);expect(err).toEqual([]);
});
