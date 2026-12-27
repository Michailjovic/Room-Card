// The light strip, its panels and the lit surface (8.24.0) in a real browser, against a small Home Assistant whose Adaptive
// Lighting follows the rules of version 1.35: values sent to a light that is on take it over, off gives it back, and a light
// that comes on is adapted a moment later — unless it was taken over before.
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),IMG=path.join(ROOT,'demo/img/Rooms');
const SHELL=`<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0;background:#111}ha-icon{display:inline-block;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);background:currentColor;opacity:.7;border-radius:50%}</style><div id="host"></div>
<script type="module">await import('/room-overlay-card.js');
const st=(id,s,a)=>({entity_id:id,state:s,attributes:a||{},last_changed:new Date().toISOString(),last_updated:new Date().toISOString()});
const H=window.H={calls:[],S:{},auto:true,manual:{},lag:40};
const lamp=(id,on,o)=>st(id,on?'on':'off',Object.assign({friendly_name:id,supported_color_modes:['color_temp','hs'],min_color_temp_kelvin:2700,max_color_temp_kelvin:6500},on?{brightness:89,color_temp_kelvin:2900,color_mode:'color_temp',rgb_color:[255,180,107]}:{},o));
H.S={'light.a':lamp('light.a',true),'light.b':lamp('light.b',true),'light.c':lamp('light.c',false),'light.g':st('light.g','on',{entity_id:['light.a','light.b','light.c'],brightness:89,rgb_color:[255,180,107],color_temp_kelvin:2900}),
  'switch.m':st('switch.m','off',{friendly_name:'Mirror'}),'switch.al':st('switch.al','on',{manual_control:[],color_temp_kelvin:2900,brightness_pct:35}),'sensor.lux':st('sensor.lux','3',{})};
const push=()=>{H.S=Object.assign({},H.S);H.S['switch.al']=st('switch.al','on',{manual_control:Object.keys(H.manual).filter(k=>H.manual[k]),color_temp_kelvin:2900});
  const l=['light.a','light.b','light.c'].map(k=>H.S[k]).filter(x=>x.state==='on');H.S['light.g']=st('light.g',l.length?'on':'off',Object.assign({entity_id:['light.a','light.b','light.c']},l.length?{brightness:l.reduce((a,x)=>a+x.attributes.brightness,0)/l.length,rgb_color:l[0].attributes.rgb_color}:{}));
  H.hass=Object.assign({},H.hass,{states:H.S});H.card.hass=H.hass;};
const set=(id,s,a)=>{const o=H.S[id],k=Object.assign({},o.attributes);['brightness','color_temp_kelvin','color_mode','rgb_color'].forEach(x=>{if(s==='off')delete k[x];});H.S[id]=Object.assign({},o,{state:s,attributes:Object.assign(k,a)});};
const adapt=id=>{if(H.auto&&!H.manual[id]&&H.S[id].state==='on')set(id,'on',{brightness:89,color_temp_kelvin:2900,color_mode:'color_temp',rgb_color:[255,180,107]});};
H.hass={language:'en',locale:{language:'en'},user:{is_admin:true},themes:{},config:{},states:H.S,localize:()=>'',formatEntityState:x=>x.state==='on'?'On':x.state==='off'?'Off':x.state,
  callWS:async m=>{H.ws=(H.ws||[]).concat(m);if(m.type==='lovelace/config')return JSON.parse(JSON.stringify(H.dash));if(m.type==='lovelace/config/save'){H.dash=JSON.parse(JSON.stringify(m.config));return null;}return{};},
  callService:async(d,s,data)=>{H.calls.push([d,s,data]);const all=[].concat(data.lights||data.entity_id).flatMap(i=>i==='light.g'?['light.a','light.b','light.c']:[i]);
    if(d==='adaptive_lighting'){all.forEach(i=>{H.manual[i]=data.manual_control!==false;if(data.manual_control===false)adapt(i);});push();return;}
    await new Promise(r=>setTimeout(r,H.lag));
    all.forEach(i=>{const was=H.S[i].state,to=s==='toggle'?(was==='on'?'off':'on'):s==='turn_on'?'on':'off',v={};
      if(data.brightness_pct!=null)v.brightness=Math.round(data.brightness_pct*2.55);if(data.color_temp_kelvin){v.color_temp_kelvin=data.color_temp_kelvin;v.color_mode='color_temp';v.rgb_color=[255,200,150];}if(data.rgb_color){v.rgb_color=data.rgb_color;v.color_mode='hs';v.color_temp_kelvin=null;}
      if(to==='off'){set(i,'off',{});H.manual[i]=false;return;}
      if(was==='on'&&Object.keys(v).length)H.manual[i]=true;
      set(i,'on',Object.assign(was==='on'?{}:{brightness:200,color_temp_kelvin:4000,color_mode:'color_temp',rgb_color:[255,220,190]},v));if(was!=='on')setTimeout(()=>{adapt(i);push();},60);});
    push();}};
H.mount=async(lc,more)=>{const card={type:'custom:room-overlay-card',card_id:'t',url_sync:false,layout:{height:'fill',portrait:{rows:['auto','1fr'],place:{lights:{row:1},image:{row:2}}},landscape:{rows:['auto','1fr'],place:{lights:{row:1},image:{row:2}}}},
    rooms:[Object.assign({id:'r',name:'Room',base_image:'/Bedroom-svetlo-off.webp',light_controls:Object.assign({style:'native',height:44,adaptive:'switch.al',all:{entity:'light.g'},
      entities:[{entity:'light.a',name:'Left'},{entity:'light.b',name:'Middle'},{entity:'light.c',name:'Right'}]},lc)},more)]};
  H.dash={title:'x',views:[{cards:[{type:'markdown',content:'other'},JSON.parse(JSON.stringify(card))]}]};
  const c=H.card=document.createElement('room-overlay-card');c.setConfig(H.dash.views[0].cards[1]);c.hass=H.hass;document.getElementById('host').replaceChildren(c);await new Promise(r=>setTimeout(r,350));return c;};
window.ready=true;</script>`;
let server,base;
test.beforeAll(async()=>{
  server=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;
    if(u==='/'){r.writeHead(200,{'Content-Type':'text/html'});return r.end(SHELL);}
    const f=u==='/room-overlay-card.js'?path.join(ROOT,'room-overlay-card.js'):path.join(IMG,path.basename(u));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'image/webp'});fs.createReadStream(f).pipe(r);});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server&&server.close());
async function open(page,lc,more){page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/');await page.waitForFunction(()=>window.ready);await page.evaluate(([l,m])=>H.mount(l,m).then(()=>null),[lc,more]);}
const calls=p=>p.evaluate(()=>H.calls.splice(0)),box=(p,i)=>p.evaluate(i=>{const r=H.card.shadowRoot.querySelector(i==='all'?'[data-lca]':'[data-lcp="'+i+'"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width};},i);
async function drag(p,i,dx,dy,steps){const b=await box(p,i);await p.mouse.move(b.x,b.y);await p.mouse.down();for(let k=1;k<=(steps||6);k++)await p.mouse.move(b.x+dx*k/(steps||6),b.y+dy*k/(steps||6));return b;}
const pill=(p,i)=>p.evaluate(i=>{const e=H.card.shadowRoot.querySelector('[data-lcp="'+i+'"]');return{val:e.querySelector('[data-lcp-val]').textContent.trim(),auto:!!e.querySelector('.roc-lcp-a'),w:e.querySelector('[data-lcp-fill]').style.width,ta:e.style.touchAction};},i);
const wait=(p,ms)=>p.waitForTimeout(ms);

test('tap, brightness and warmth of one light; what is automatic is marked and comes back with off and on',async({page})=>{
  await open(page);
  expect(await pill(page,0)).toMatchObject({val:'35 %',auto:true,ta:'none'});expect(await pill(page,2)).toMatchObject({val:'Off',auto:false,ta:'pan-y'}); // an unlit pill lets the page scroll
  // sideways: brightness only, from where it was
  const b=await drag(page,0,40,0);let hint=await page.evaluate(()=>{const h=H.card.shadowRoot.querySelector('.roc-ls-hint');return[h.classList.contains('on'),h.classList.contains('bare'),h.textContent];});
  const want=Math.round((89/255+40/b.w)*100);expect(hint[0]&&hint[1]).toBe(true);expect(hint[2]).toBe(want+' %');expect(await calls(page)).toEqual([]);
  await page.mouse.up();let c=await calls(page);expect(c).toEqual([['light','turn_on',{entity_id:'light.a',brightness_pct:want}]]);
  await wait(page,150);expect(await pill(page,0)).toMatchObject({val:want+' %',auto:false}); // taken over
  // up: colder, the brightness stays; the scale is shown
  await drag(page,0,4,-76);hint=await page.evaluate(()=>{const h=H.card.shadowRoot.querySelector('.roc-ls-hint');return[h.classList.contains('bare'),h.textContent];});expect(hint[0]).toBe(false);expect(hint[1]).toMatch(/4,200 K/);
  await page.mouse.up();c=await calls(page);expect(c).toEqual([['light','turn_on',{entity_id:'light.a',color_temp_kelvin:4200}]]); // 2900 + 50 px × 26
  // off and on: a bare toggle, and Adaptive Lighting has it again
  const p=await box(page,0);await page.mouse.click(p.x,p.y);await wait(page,150);await page.mouse.click(p.x,p.y);await wait(page,250);
  expect((await calls(page)).map(x=>[x[1],Object.keys(x[2]).length])).toEqual([['toggle',1],['toggle',1]]);expect(await pill(page,0)).toMatchObject({val:'35 %',auto:true});
  // up or down over an unlit light: nothing
  await drag(page,2,2,60);await page.mouse.up();expect(await calls(page)).toEqual([]);
  // a drag switches it on at that brightness and it stays: it is taken over first
  await drag(page,2,60,0);await page.mouse.up();await wait(page,400);c=await calls(page);
  expect(c.map(x=>x[1])).toEqual(['set_manual_control','turn_on']);expect(c[0][2]).toEqual({entity_id:'switch.al',lights:['light.c'],manual_control:'brightness'});expect((await pill(page,2)).val).toBe(c[1][2].brightness_pct+' %');
  // down to nothing: off
  await drag(page,2,-400,0,12);await page.mouse.up();await wait(page,150);expect((await calls(page)).pop()).toEqual(['homeassistant','turn_off',{entity_id:'light.c'}]);
  expect(page._err).toEqual([]);
});
test('while it is dragged for longer the lamp follows, at most twice a second, and nothing jumps back',async({page})=>{
  await open(page);const b=await drag(page,0,20,0);for(let i=0;i<13;i++){await wait(page,100);await page.mouse.move(b.x+20+i*4,b.y);}
  const n=(await calls(page)).length;expect(n).toBeGreaterThan(0);expect(n).toBeLessThan(4);
  const v=(await pill(page,0)).val;await page.mouse.up();const c=await calls(page);expect(c.length).toBe(1);expect(c[0][2].brightness_pct+' %').toBe(v);
  for(let i=0;i<4;i++){expect((await pill(page,0)).val).toBe(v);await wait(page,60);}
});
test('the bulb: the whole room on and off, all of them together, moods and as it was',async({page})=>{
  await open(page);let p=await box(page,'all');
  await drag(page,'all',50,0);await page.mouse.up();let c=await calls(page);expect(c.length).toBe(1);expect(c[0][2].entity_id).toEqual(['light.a','light.b']);expect(c[0][2].brightness_pct).toBeGreaterThan(40);await wait(page,150); // those that are lit, in one call; the unlit one stays off
 
  await page.mouse.click(p.x,p.y);await wait(page,150);expect(await calls(page)).toEqual([['homeassistant','turn_off',{entity_id:'light.g'}]]);
  await page.mouse.click(p.x,p.y);await wait(page,250);expect(await calls(page)).toEqual([['homeassistant','turn_on',{entity_id:'light.g'}]]);expect((await pill(page,2)).auto).toBe(true);
  // hold: the moods
  await page.mouse.move(p.x,p.y);await page.mouse.down();await wait(page,600);await page.mouse.up();
  const names=await page.evaluate(()=>[...H.card.shadowRoot.querySelectorAll('[data-ls="mood"]')].map(x=>x.textContent));expect(names).toEqual(['Full','Cosy','Film','Night','Colours']);expect(await calls(page)).toEqual([]);
  const press=k=>page.evaluate(k=>H.card.shadowRoot.querySelector(k).click(),k);
  await press('[data-ls="mood"][data-v="0"]');await wait(page,150);c=await calls(page);expect(c).toEqual([['light','turn_on',{entity_id:['light.a','light.b','light.c'],brightness_pct:100,color_temp_kelvin:6500}]]); // one call for all
  expect(await pill(page,1)).toMatchObject({val:'100 %',auto:false});
  await press('[data-ls="undo"]');await wait(page,200);c=await calls(page);expect(c).toEqual([['adaptive_lighting','set_manual_control',{entity_id:'switch.al',lights:['light.a','light.b','light.c'],manual_control:false}]]);expect(await pill(page,1)).toMatchObject({val:'35 %',auto:true});
  await press('[data-ls="mood"][data-v="3"]');await wait(page,200);expect((await pill(page,0)).val).toBe('Off');expect((await pill(page,1)).val).toBe('2 %');
  await press('[data-ls="auto"]');await wait(page,250);expect(await pill(page,0)).toMatchObject({val:'35 %',auto:true});expect(page._err).toEqual([]);
});
test('hold on a light: white, colour, presets, the same for the others; Escape and a tap beside close it',async({page})=>{
  await open(page);const p=await box(page,0);await page.mouse.move(p.x,p.y);await page.mouse.down();await wait(page,600);await page.mouse.up();expect(await calls(page)).toEqual([]);
  const at=s=>page.evaluate(s=>{const r=H.card.shadowRoot.querySelector(s).getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height};},s),press=k=>page.evaluate(k=>H.card.shadowRoot.querySelector(k).click(),k);
  let r=await at('[data-ls-pad]');await page.mouse.click(r.x+r.w*.8,r.y+r.h*.5);await wait(page,100);let c=await calls(page);expect(c.length).toBe(1);expect(c[0][2].brightness_pct).toBeGreaterThan(77);expect(Math.abs(c[0][2].color_temp_kelvin-4600)).toBeLessThan(80);
  await press('[data-ls="tab"][data-v="colour"]');r=await at('[data-ls-pad]');await page.mouse.click(r.x+r.w*.667,r.y+3);await wait(page,100);c=await calls(page);expect(Object.keys(c[0][2]).sort()).toEqual(['entity_id','rgb_color']);expect(c[0][2].rgb_color[2]).toBe(255); // blue, the brightness is left alone
  r=await at('[data-ls-br]');await page.mouse.click(r.x+r.w*.3,r.y+10);await wait(page,100);c=await calls(page);expect(c[0][2]).toEqual({entity_id:'light.a',brightness_pct:30});
  await press('[data-ls="others"]');await wait(page,150);c=await calls(page);expect(c.map(x=>x[1])).toEqual(['set_manual_control','turn_on']);expect(c[1][2].entity_id).toEqual(['light.b','light.c']);expect(c[1][2].brightness_pct).toBe(30);
  await press('[data-ls="pre"][data-v="1"]');await wait(page,100);c=await calls(page);expect(c[0][2]).toEqual({entity_id:'light.a',color_temp_kelvin:3000});
  await page.keyboard.press('Escape');expect(await page.evaluate(()=>!!H.card.shadowRoot.querySelector('.roc-ls'))).toBe(false);
  await page.evaluate(()=>rocX=H.card.shadowRoot.querySelector('[data-lcp="1"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true})));expect(await page.evaluate(()=>!!H.card.shadowRoot.querySelector('.roc-ls'))).toBe(true);
  await page.evaluate(()=>H.card.shadowRoot.querySelector('.roc-ls-bd').click());expect(await page.evaluate(()=>!!H.card.shadowRoot.querySelector('.roc-ls'))).toBe(false);expect(page._err).toEqual([]);
});
test('a mood and a colour of my own are saved into the dashboard, and only there where they belong',async({page})=>{
  await open(page);const press=k=>page.evaluate(k=>H.card.shadowRoot.querySelector(k).click(),k),hold=i=>page.evaluate(i=>H.card.shadowRoot.querySelector(i).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true})),i);
  const before=await page.evaluate(()=>JSON.parse(JSON.stringify(H.dash)));
  await hold('[data-lca]');await press('[data-ls="addmood"]');await page.evaluate(()=>{H.card.shadowRoot.querySelector('[data-ls-form] input').value='Reading';});await press('[data-ls="savemood"]');await wait(page,150);
  let d=await page.evaluate(()=>H.dash);const lc=d.views[0].cards[1].rooms[0].light_controls;
  expect(lc.moods).toEqual(['bright','cozy','film','night','colors',{name:'Reading',lights:{'light.a':{brightness:35,kelvin:2900},'light.b':{brightness:35,kelvin:2900},'light.c':'off'}}]);
  delete lc.moods;expect(d).toEqual(before);expect(await page.evaluate(()=>[...H.card.shadowRoot.querySelectorAll('[data-ls="mood"]')].pop().textContent)).toBe('Reading');
  // not an administrator: no saving, said plainly when it is tried all the same
  await page.evaluate(()=>{H.hass=Object.assign({},H.hass,{user:{is_admin:false}});H.card.hass=H.hass;});await press('[data-ls="close"]');await hold('[data-lca]');expect(await page.evaluate(()=>!!H.card.shadowRoot.querySelector('[data-ls="addmood"]'))).toBe(false);
  // changed elsewhere so that it cannot be told apart: nothing is written
  const e=await page.evaluate(async()=>{H.hass=Object.assign({},H.hass,{user:{is_admin:true}});H.card.hass=H.hass;H.dash.views[0].cards=[];H.ws=[];const R=H.card.shadowRoot;R.querySelector('[data-ls="close"]').click();R.querySelector('[data-lcp="0"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true}));R.querySelector('[data-ls="addpre"]').click();await new Promise(r=>setTimeout(r,80));return[R.querySelector('[data-ls-note]').textContent,H.ws.map(x=>x.type),R.querySelectorAll('[data-ls="pre"]').length];});
  expect(e[0]).toMatch(/not found/);expect(e[1]).toEqual(['lovelace/config']);expect(e[2]).toBe(9);expect(page._err).toEqual([]);
});
test('the lit surface: the colour of the light, off without it, and it follows the finger',async({page})=>{
  await open(page,{},{elements:[{id:'panel',top:'6.2%',left:'45.5%',width:'8.4%',height:'5.4%',card:{type:'custom:room-light',entity:'light.g',corners:[[0,0],[100,0],[92,100],[5,100]]}}]});
  const see=()=>page.evaluate(()=>{const s=H.card.shadowRoot.querySelector('room-light').shadowRoot;return{o:+s.querySelector('.s').style.opacity,g:+s.querySelector('g').style.opacity,c:s.querySelectorAll('stop')[1].style.stopColor,pe:getComputedStyle(H.card.shadowRoot.querySelector('[data-el="panel"]')).pointerEvents};});
  let a=await see();expect(a.o).toBeGreaterThan(.6);expect(a.g).toBeLessThan(.25);expect(a.c).toMatch(/^rgb\(255, 1/);expect(a.pe).toBe('none');
  await drag(page,0,-60,0);const b=await see();expect(b.o).toBeLessThan(a.o);await page.mouse.up(); // before Home Assistant heard of it
  await page.evaluate(()=>H.hass.callService('light','turn_off',{entity_id:'light.g'}));await wait(page,120);expect(await see()).toMatchObject({o:0,g:0});
  // a round lamp: inside its corners, touching all four sides of a straight box
  const rd=await page.evaluate(async()=>{const c=document.createElement('room-light');c.style.cssText='display:block;width:200px;height:100px';c.setConfig({entity:'light.a',shape:'ellipse'});document.body.appendChild(c);await new Promise(r=>setTimeout(r,60));const p=c.shadowRoot.querySelector('.s').getAttribute('points').split(' ').map(x=>x.split(',').map(Number)),X=p.map(q=>q[0]),Y=p.map(q=>q[1]);c.remove();return[p.length,Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y),p[6]];});
  expect(rd.slice(0,5)).toEqual([48,0,200,0,100]);expect(Math.abs(rd[5][0]-170.7)).toBeLessThan(.2);
  expect(await page.evaluate(()=>{try{document.createElement('room-light').setConfig({corners:[[0,0],[100,100],[100,0],[0,100]]});return'ok';}catch(e){return'refused';}})).toBe('refused');expect(page._err).toEqual([]);
});
test('with a finger: the drags are not taken for a scroll, and the panel stays open after the hold',async({browser})=>{
  const cx=await browser.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true}),page=await cx.newPage();await open(page);await page.evaluate(()=>{document.body.style.minHeight='2500px';});
  const c=await cx.newCDPSession(page),T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]}),go=async(i,dx,dy,hold)=>{const b=await box(page,i);await T('touchStart',b.x,b.y);if(hold)await wait(page,hold);
    if(dx||dy)for(let k=1;k<=10;k++){await T('touchMove',b.x+dx*k/10,b.y+dy*k/10);await wait(page,16);}await T('touchEnd');await wait(page,450);return calls(page);},sheet=()=>page.evaluate(()=>!!H.card.shadowRoot.querySelector('.roc-ls'));
  let r=await go(0,2,-76);expect(r).toEqual([['light','turn_on',{entity_id:'light.a',color_temp_kelvin:4200}]]);expect(await page.evaluate(()=>scrollY)).toBe(0);
  r=await go(1,60,70);expect(r[r.length-1][2].color_temp_kelvin).toBe(2700);expect(r[r.length-1][2].brightness_pct).toBeGreaterThan(50);
  expect(await go(1,0,0,650)).toEqual([]);expect(await sheet()).toBe(true);await page.touchscreen.tap(200,150);await wait(page,100);expect(await sheet()).toBe(false);
  expect(await go('all',0,0,650)).toEqual([]);expect(await sheet()).toBe(true);
  const m=await page.evaluate(()=>{const r=H.card.shadowRoot.querySelector('[data-ls="mood"]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];});await page.touchscreen.tap(...m);await wait(page,300);expect((await calls(page)).pop()[2].brightness_pct).toBe(100);
  expect(page._err).toEqual([]);await cx.close();
});
test('a room in the colour of its light: the empty screen and the blinds take it, the film does not',async({page})=>{
  await open(page,{},{glows:[{id:'g',entity:'light.a',top:'10%',left:'50%',width:'500%',height:'500%',shape:'ellipse',blend:'color',intensity:1}],
    blinds:[{id:'pl',entity:'cover.p',blind_type:'screen',top:'20%',left:'30%',width:'40%',height:'30%',film:{when:{entity:'switch.m',state:'on'}}},{id:'ro',entity:'cover.r',blind_type:'roller',slat_color:'rgba(200,200,200,0.9)',top:'60%',left:'10%',width:'20%',height:'20%'}]});
  const put=(rgb,b,film)=>page.evaluate(async([rgb,b,film])=>{const st=(id,s,a)=>H.S[id]={entity_id:id,state:s,attributes:a||{},last_changed:'2026-01-01T00:00:00Z',last_updated:'2026-01-01T00:00:00Z'};st('cover.p','closed',{current_position:0});st('cover.r','closed',{current_position:0});st('switch.m',film?'on':'off');
    st('light.a',b?'on':'off',b?{brightness:b,rgb_color:rgb,color_mode:'hs',supported_color_modes:['hs']}:{supported_color_modes:['hs']});H.S=Object.assign({},H.S);H.hass=Object.assign({},H.hass,{states:H.S});H.card.hass=H.hass;await new Promise(r=>setTimeout(r,400));
    const R=H.card.shadowRoot,t=R.querySelector('.roc-cloth-t'),f=R.querySelector('[data-gauge="__bl_ro"]').firstElementChild,l=t&&t.parentNode?[...t.parentNode.parentNode.querySelectorAll('.roc-cloth-t,.roc-film')].map(e=>e.className.split(' ')[0]):[];
    return{t:t?[t.style.backgroundColor,+t.style.opacity]:null,r:f.style.background||f.style.backgroundColor,l,c:H.card._tints};},[rgb,b,film]);
  let a=await put([40,90,255],255);expect(a.t[0]).toBe('rgb(40, 90, 255)');expect(a.t[1]).toBeGreaterThan(.7);const q=/rgba\((\d+), (\d+), (\d+), 0\.9\)/.exec(a.r).slice(1).map(Number);expect(q[2]).toBeGreaterThan(q[0]+30);expect(Math.abs(q[0]*.3+q[1]*.59+q[2]*.11-200)).toBeLessThan(3); // bluer, as light as before
  a=await put([40,90,255],60);expect(a.t[1]).toBeLessThan(.25);
  a=await put([40,90,255],255,true);expect(a.l).toEqual(['roc-cloth-t','roc-film']); // the film lies over the colour
  a=await put(null,0);expect(a.t[1]).toBe(0);expect(a.r).toMatch(/200, 200, 200/);expect(page._err).toEqual([]);
});
test('without the new keys: a strip as before, no bulb, no Adaptive Lighting; hold may stay more-info',async({page})=>{
  await open(page,{all:undefined,adaptive:undefined,hold:'more-info',warmth:false,entities:['light.a',{entity:'switch.m',name:'Mirror'}]});
  expect(await page.evaluate(()=>[!!H.card.shadowRoot.querySelector('[data-lca]'),getComputedStyle(H.card.shadowRoot.querySelector('[data-lcp="1"] .roc-lcp-ic')).display,!!H.card.shadowRoot.querySelector('.roc-lcp-a')])).toEqual([false,'flex',false]);
  await page.evaluate(()=>{H.mi=[];H.card.addEventListener('hass-more-info',e=>H.mi.push(e.detail.entityId));});
  const p=await box(page,0);await page.mouse.move(p.x,p.y);await page.mouse.down();await wait(page,600);await page.mouse.up();expect(await page.evaluate(()=>H.mi)).toEqual(['light.a']);
  await drag(page,0,2,-80);await page.mouse.up();expect(await calls(page)).toEqual([]);
  const m=await box(page,1);await page.mouse.click(m.x,m.y);await wait(page,100);expect((await calls(page)).map(x=>x[1])).toEqual(['toggle']);expect(page._err).toEqual([]);
});
