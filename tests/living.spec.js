// The living room and the bathroom (8.34.0) in a real browser: what they draw on the photos of the demo, and their forms in the studio.
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
let srv,base;
test.beforeAll(async()=>{srv=http.createServer((q,r)=>{if(q.url==='/blank'){r.writeHead(200,{'content-type':'text/html'});r.end('<!doctype html><body style="background:#223"><script type="module" src="/room-overlay-card.js"></script>');return;}let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d);});});await new Promise(r=>srv.listen(0,r));base='http://localhost:'+srv.address().port;});
test.afterAll(()=>srv.close());
const MK=`window.mk=async(tag,c,S,css)=>{const e=document.createElement(tag);e.style.cssText=css||'position:fixed;left:200px;top:120px;width:120px;height:200px;z-index:9999';e.setConfig(c);
  window.hs=s=>{e.hass={language:'en',locale:{language:'en'},config:{},states:Object.fromEntries(Object.entries(s).map(([k,v])=>[k,{state:String(v[0]),attributes:v[1]||{}}]))};};hs(S);document.body.appendChild(e);window.E=e;await new Promise(r=>setTimeout(r,300));};
  window.px=(x,y)=>{const c=E._cv,b=E._b,g=c.getContext('2d'),r=2,D=g.getImageData(Math.round((b.x+x*b.w)*b.d)-r,Math.round((b.y+y*b.h)*b.d)-r,2*r+1,2*r+1).data,s=[0,0,0,0];for(let i=0;i<D.length;i+=4)for(let k=0;k<4;k++)s[k]+=D[i+k];return s.map(v=>Math.round(v/(D.length/4)));};`;
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-shower'));await page.evaluate(MK);};
const open=async(page,r)=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(r=>{location.hash='room='+r;},r);await page.waitForTimeout(1200);};
const inE=(page,tag,f)=>page.evaluate(([tag,f])=>{const e=__demo.card.shadowRoot.querySelector('.content '+tag);return(new Function('e','return '+f))(e);},[tag,f]);
const put=(page,o)=>page.evaluate(o=>{for(const k in o)__demo.put(k,o[k]);__demo.push();},o);

const settle=(page,f)=>page.waitForFunction(f,null,{timeout:9000});
test('the living room: the mirror, the rings, the chair and the caption',async({page})=>{
  await open(page,'living_room');await page.waitForTimeout(1500);
  const r=await page.evaluate(()=>{const C=__demo.card._cardEls,m=C.wardrobe_mirror;return{in:!!m._in&&!!m._in._cardEls,win:!!(m._in&&m._in.shadowRoot.querySelector('room-weather-window')),bl:!!(m._in&&m._in.shadowRoot.querySelector('[data-gauge^="__bl_"]')),flip:/scale\(-1, ?1\)/.test(m._st.style.transform),rings:C.computer_load._o.l.map(x=>x.n+x.t),chair:C.massage_chair._o.st,cap:C.sound_mode.shadowRoot.querySelector('.d').textContent};});
  expect(r).toEqual({in:true,win:true,bl:true,flip:true,rings:['CPU38','GPU58','RAM66'],chair:'work',cap:'Dolby Atmos'});
  // the blind goes down in the mirror too
  await put(page,{});await page.evaluate(()=>{__demo.put('cover.roller_motor_living_room','closed',{current_position:0});__demo.push();});await page.waitForTimeout(600);
  expect(await page.evaluate(()=>{const f=e=>Object.entries(e._gaugeFills).find(x=>x[0].startsWith('__bl_'))[1].style.height;return[f(__demo.card),f(__demo.card._cardEls.wardrobe_mirror._in)];})).toEqual(['100%','100%']);
  // a long name stays on the table, its own short name is taken
  const fit=s=>page.evaluate(async s=>{__demo.put('sensor.receiver_sound_mode',s);__demo.push();await new Promise(r=>setTimeout(r,200));const d=__demo.card._cardEls.sound_mode.shadowRoot.querySelector('.d');return[d.textContent,d.scrollWidth<=d.clientWidth+1,d.scrollHeight<=d.clientHeight+2];},s);
  expect(await fit('DTS:X MA + Virtual:X with a name that never ends')).toEqual(['DTS:X MA + Virtual:X with a name that never ends'.replace('with a','witha'),true,true]);expect((await fit('Dolby Audio - DD +  Neural:X'))[0]).toBe('Dolby Neural:X');
  await put(page,{'switch.massage_chair':'off','sensor.pc_cpu':'unavailable','sensor.pc_gpu':'unavailable','sensor.pc_memory':'unavailable'});await page.waitForTimeout(300);
  expect(await page.evaluate(()=>{const C=__demo.card._cardEls;return[C.massage_chair._o.st,C.computer_load._o.na];})).toEqual(['off',true]);expect(page._err).toEqual([]);
});
test('the bathroom: a shower is found in the humidity, the mirror fogs up, somebody brushes',async({page})=>{
  await open(page,'bathroom');await page.waitForTimeout(1500);
  const q=()=>page.evaluate(()=>{const C=__demo.card._cardEls;return{run:C.shower._o.run,txt:C.shower.shadowRoot.querySelector('.d').textContent,fog:C.fogged_mirror._o.txt,brush:C.toothbrush._o.on,left:C.toothbrush._o.txt};});
  let r=await q();expect(r.run).toBe(true);expect(r.txt).toMatch(/^[45] min$/);expect(r.fog).toBe('91');expect(r.brush).toBe(true);expect(r.left).toMatch(/^1:[2-3]\d$/);
  const l=r.left;await page.waitForTimeout(2200);expect((await q()).left<l).toBe(true); // it runs by itself
  // the humidity falls: the shower is over, the fog goes slowly, then nothing is drawn
  await put(page,{'sensor.bathroom_humidity_fast':'84','sensor.toothbrush':'charging'});await page.waitForTimeout(300);r=await q();expect(r.run).toBe(false);await expect.poll(()=>page.evaluate(()=>getComputedStyle(__demo.card._cardEls.shower.shadowRoot.querySelector('.d')).display)).toBe('none');expect(r.fog).toBe('84');expect(r.brush).toBe(false);
  await put(page,{'sensor.bathroom_humidity_fast':'51'});await page.waitForTimeout(300);expect(await page.evaluate(()=>{const C=__demo.card._cardEls;return[C.shower._o.na,C.fogged_mirror._o.na];})).toEqual([true,true]);expect(page._err).toEqual([]);
});
test('the window into a light shaft: no sky, as much light as there is outside; cut to its panes',async({page})=>{
  await open(page,'bathroom');const L=e=>page.evaluate(async e=>{__demo.put('sun.sun',e>0?'above_horizon':'below_horizon',{elevation:e});__demo.push();await new Promise(r=>setTimeout(r,200));const w=__demo.card._cardEls.shaft_window,m=/rgb\((\d+), ?(\d+), ?(\d+)\)/.exec(w._sh.style.background);return+m[1];},e);
  const day=await L(35),night=await L(-30);expect(day).toBeGreaterThan(130);expect(night).toBeLessThan(40);
  expect(await page.evaluate(()=>{const c=__demo.card._contEls.shaft_window;return[c.style.clipPath.startsWith('polygon('),__demo.card._cardEls.shaft_window._sh.parentNode.querySelectorAll('.w').length];})).toEqual([true,2]);
  // and back to the sky
  expect(await page.evaluate(async()=>{const w=__demo.card._cardEls.shaft_window;w.setConfig({type:'custom:room-weather-window',entity:'weather.weather_google'});await new Promise(r=>setTimeout(r,500));return[!w._sh,w._win.el?w._win.el.childElementCount>0:w.shadowRoot.querySelector('.w').childElementCount>0];})).toEqual([true,true]);expect(page._err).toEqual([]);
});
test('how much they work: a picture is quick, and nothing is drawn when nothing goes on',async({page})=>{
  await open(page,'bathroom');await page.waitForTimeout(1200);
  const n=await page.evaluate(async()=>{const C=__demo.card._cardEls,o={};for(const k of['shower','fogged_mirror','toothbrush']){const e=C[k],p=e._paint;o[k]=[0,0];e._paint=function(){const t=performance.now();p.call(this);o[k][1]+=performance.now()-t;o[k][0]++;};}await new Promise(r=>setTimeout(r,1500));return o;});
  for(const k in n){expect(n[k][0]/1.5).toBeLessThan(32);expect(n[k][1]/Math.max(1,n[k][0])).toBeLessThan(12);}
});
test('the studio: all of them are added and have a form',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page,'bathroom');await page.evaluate(()=>document.getElementById('studio').click());await page.waitForSelector('.roc-studio .outline');await page.waitForTimeout(1200);
  const T=['mirror','rings','chair','caption','fog','shower','toothbrush'];
  const r=await page.evaluate(async T=>{const S=window.ST=customElements.get('room-overlay-card')._rocStudio.Studio.current,o={};for(const t of T){S._create(t,{top:'30%',left:'40%',width:'20%',height:'30%'});await new Promise(r=>setTimeout(r,250));o[t]=[S.sel.id,S._findItem('element',S.sel.id).item.card,[...S._sr.querySelectorAll('.pf-tv [data-key]')].map(x=>x.getAttribute('data-key')),[...S._sr.querySelectorAll('.pf-tv .pf-label,.pf-tv label')].map(x=>x.textContent).filter(x=>/^se_|^rl_/.test(x))];}return o;},T);
  for(const t of T)expect(r[t][3],t).toEqual([]);
  expect(r.rings[1].rings.map(x=>x.entity)).toEqual(['sensor.pc_cpu','sensor.pc_gpu','sensor.pc_memory']);expect(r.chair[1].switch).toBe('switch.massage_chair');expect(r.caption[1].entity).toBe('sensor.receiver_sound_mode');expect(r.fog[1].humidity).toMatch(/humidity/);expect(r.fog[1].light).toBe('switch.switch_bathroom_switch_2');expect(r.toothbrush[1].brushes[0]).toMatchObject({entity:'sensor.toothbrush',pressure:'sensor.toothbrush_pressure'});
  expect(r.shower[2]).toEqual(expect.arrayContaining(['humidity','when','rise','fall','from','to','glow']));
  const sel=id=>page.evaluate(id=>ST._select('element',id,'x'),id),card=id=>page.evaluate(id=>ST._findItem('element',id).item.card,id),f=page.locator('.pf-tv[data-key="card"]').first();
  // a second toothbrush, and whose the first one is
  await sel(r.toothbrush[0]);await f.locator('[data-r="name"] input').first().fill('Eva');await f.locator('[data-r="name"] input').first().blur();expect((await card(r.toothbrush[0])).brushes[0].name).toBe('Eva');
  // a short name for what the sensor says now
  await sel(r.caption[0]);await f.locator('[data-act="map-add"]').click();await f.locator('[data-key="names"] input').nth(1).fill('Atmos');await f.locator('[data-key="names"] input').nth(1).blur();expect((await card(r.caption[0])).names).toEqual({'Dolby Atmos':'Atmos'});
  // where the window is in the mirror: its own four corners, which go back to the default and never make the card fail
  await sel(r.mirror[0]);await page.locator('[data-act="bo-display"]').click();await page.waitForTimeout(600);expect(await page.evaluate(()=>[ST._cutS.key,ST._clipPts().length])).toEqual(['window',4]);
  await page.evaluate(()=>ST._clipSet([[-10,5],[100,8],[100,40],[-10,41]]));expect((await card(r.mirror[0])).window[0]).toEqual([-10,5]);await page.locator('[data-act="clip-all"]').click();await page.waitForTimeout(300);expect((await card(r.mirror[0])).window).toBe(undefined);
  expect(page._err).toEqual([]);
});
test('the studio: the visible part of any element is drawn on the photo',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page,'bathroom');await page.evaluate(()=>document.getElementById('studio').click());await page.waitForSelector('.roc-studio .outline');await page.waitForTimeout(1200);
  await page.evaluate(()=>{const S=window.ST=customElements.get('room-overlay-card')._rocStudio.Studio.current;S._select('element','fogged_mirror','x');S._clipStart('fogged_mirror',false);});await page.waitForTimeout(700);
  expect(await page.evaluate(()=>[ST._cutS.type,!!ST._clipBox(),ST._clipPts().length])).toEqual(['element',true,4]);
  await page.evaluate(()=>ST._clipSet([[0,0],[100,0],[100,60],[0,100]]));const it=()=>page.evaluate(()=>ST._findItem('element','fogged_mirror').item.clip_path);expect(await it()).toBe('polygon(0% 0%, 100% 0%, 100% 60%, 0% 100%)');
  await page.waitForTimeout(400);expect(await page.evaluate(()=>ST._card._contEls.fogged_mirror.style.clipPath)).toContain('60%');
  await page.locator('[data-act="clip-all"]').click();expect(await it()).toBe(undefined);expect(page._err).toEqual([]);
});
