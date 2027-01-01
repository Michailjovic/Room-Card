// The kitchen (8.32.0) in a real browser: the oven, the dishwasher with its picture, cooking, the robot, the small pictures of the
// rooms, and the names of the arrivals.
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
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-oven'));await page.evaluate(MK);};
const open=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(()=>{location.hash='room=kitchen';});await page.waitForTimeout(1200);};
const inE=(page,tag,f)=>page.evaluate(([tag,f])=>{const e=__demo.card.shadowRoot.querySelector('.content '+tag);return(new Function('e','return '+f))(e);},[tag,f]);
const put=(page,o)=>page.evaluate(o=>{for(const k in o)__demo.put(k,o[k]);__demo.push();},o);
test('the oven glows as it heats, and leaves the photo alone when it is off and cool',async({page})=>{
  await bare(page);const S=(o,t)=>({'s.o':[o],'s.t':[t,{unit_of_measurement:'°C'}],'n.t':[180]});await page.evaluate(([S])=>mk('room-oven',{state:'s.o',temperature:'s.t',target:'n.t'},S,'position:fixed;left:200px;top:160px;width:160px;height:100px'),[S('run',90)]);
  await page.waitForFunction(()=>E._T&&E._T.el>.98);const a=await page.evaluate(()=>px(.5,.07));expect(a[0]).toBeGreaterThan(a[2]*1.5);expect(await page.evaluate(()=>E.shadowRoot.querySelector('.d').textContent)).toBe('90°');
  const n=await page.evaluate(async()=>{let k=0,ms=0;const p=E._paint;E._paint=function(){const t=performance.now();p.call(this);ms+=performance.now()-t;k++;};await new Promise(r=>setTimeout(r,1200));delete E._paint;return[k/1.2,ms/k];});expect(n[0]).toBeGreaterThan(6);expect(n[0]).toBeLessThan(30);expect(n[1]).toBeLessThan(12);
  await page.evaluate(S=>hs(S),S('inactive',30));await page.waitForTimeout(400);expect(await page.evaluate(()=>[px(.5,.5)[3],getComputedStyle(E.shadowRoot.querySelector('.d')).display])).toEqual([0,'none']);expect(page._err).toEqual([]);
});
test('the dishwasher: a picture that is missing is drawn instead, the time lies on the floor',async({page})=>{
  await bare(page);await page.evaluate(()=>mk('room-dishwasher',{state:'s.o',phase:'s.p',remaining:'s.r',image:'/nothing.webp'},{'s.o':['run'],'s.p':['mainwash'],'s.r':[40,{unit_of_measurement:'min'}]},'position:fixed;left:200px;top:120px;width:180px;height:160px'));
  await page.waitForFunction(()=>E._T&&E._T.lit>.95&&!E._pic(E._o));await page.waitForTimeout(150);expect((await page.evaluate(()=>px(.5,.5)))[3]).toBeGreaterThan(150);const d=await page.evaluate(()=>{const r=E.shadowRoot.querySelector('.d').getBoundingClientRect();return[r.top,E.shadowRoot.querySelector('.d').textContent];});expect(d[0]).toBeGreaterThan(300);expect(d[1]).toMatch(/^until /);expect(page._err).toEqual([]);
});
test('on the photo: the picture of the dishwasher changes as it dries, and the robot leaves its place',async({page})=>{
  await open(page);const src=()=>inE(page,'room-dishwasher',"(e._pw&&e._pw.style.opacity==='1'&&e._pw.firstChild.getAttribute('src')||'')");expect(await src()).toContain('dishwasher-wash');
  await put(page,{'sensor.dishwasher_phase':'drying','vacuum.s8_maxv_ultra':'cleaning','sensor.hob_power':'900'});await page.waitForTimeout(400);expect(await src()).toContain('inside-dry');expect(await inE(page,'room-robot-dock','[e._o.st,e._o.away]')).toEqual(['away',true]);expect(await inE(page,'room-cooking','e._o.on')).toBe(true);
  await put(page,{'sensor.hob_power':'2'});await page.waitForTimeout(300);expect(await inE(page,'room-cooking','e._o.on')).toBe(true); // it goes on for a while
  await page.evaluate(()=>__demo.card._exec({action:'open-section',section:'appliances'},null));await page.waitForTimeout(500);expect(await page.evaluate(()=>[...__demo.card.shadowRoot.querySelectorAll('.roc-ap img')].map(i=>i.getAttribute('src')).join())).toContain('dishwasher-drying');expect(page._err).toEqual([]);
});
test('a lit door is seen in the strip of rooms too',async({page})=>{
  await open(page);const f=()=>page.evaluate(()=>{const o=[],w=r=>r.querySelectorAll('*').forEach(x=>{if(x.localName==='room-glass-door'&&x._cfg.room==='hall')o.push([x.offsetWidth>0,!!(x._o&&x._o.on)]);if(x.shadowRoot)w(x.shadowRoot);});w(__demo.card.shadowRoot);return o;});
  await put(page,{'light.panel_hall':'off'});await page.waitForTimeout(500);let r=await f();expect(r.length).toBeGreaterThan(1);expect(r.every(x=>!x[1])).toBe(true);await put(page,{'light.panel_hall':'on'});await page.waitForTimeout(700);r=await f();expect(r.every(x=>x[1])).toBe(true);expect(page._err).toEqual([]);
});
test('the names of the cards are set in the panel, and stay in the dashboard',async({page})=>{
  await open(page);await page.evaluate(()=>__demo.card._exec({action:'open-section',section:'arrivals'},null));const p=page.locator('room-overlay-card');await p.locator('[data-ap="names"]').click();const i=p.locator('.ar-n input');await expect(i).toHaveCount(3);await i.nth(1).fill('Aunt');await p.locator('[data-ap="names-ok"]').click();
  await expect(p.locator('.ar-n')).toHaveCount(0);await expect(p.locator('.ar-g')).toContainText('Aunt');expect(await page.evaluate(()=>__demo.card._config.sections.find(s=>s.id==='arrivals').arrivals.log[0].who)).toEqual({2:'Anna',3:'Aunt'});expect(page._err).toEqual([]);
});
test('the studio: the kitchen is added with what the panel knows, and the time is laid on the floor',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page);await page.evaluate(()=>document.getElementById('studio').click());await page.waitForSelector('.roc-studio .outline');await page.waitForTimeout(1200);
  const r=await page.evaluate(()=>{const S=window.ST=customElements.get('room-overlay-card')._rocStudio.Studio.current,o={};for(const t of['oven','dishwasher','cooking','robot_dock']){S._create(t,{top:'30%',left:'60%',width:'12%',height:'22%'});o[t]=S._findItem('element',S.sel.id).item.card;S._clipEnd();}return o;});
  expect(r.oven.state).toBe('sensor.bosch_oven_operation_state');expect(r.dishwasher.phase).toBe('sensor.dishwasher_phase');expect(r.robot_dock.vacuum).toMatch(/^vacuum\./);expect(r.cooking.steam.length).toBe(3);
  await page.evaluate(()=>{ST._select('element','dishwasher','x');});await page.waitForTimeout(400);await page.locator('[data-key="card"] [data-act="bo-display"]').click();await page.waitForTimeout(900);const q=await page.evaluate(()=>{const b=ST._clipBox(),p=ST._clipPts()[1];return[ST._cutS.key,b.sx+b.x+p[0]/100*b.w,b.sy+b.y+p[1]/100*b.h,p];});expect(q[0]).toBe('floor');
  await page.mouse.move(q[1],q[2]);await page.mouse.down();await page.mouse.move(q[1]-15,q[2]+8,{steps:4});await page.mouse.up();const f=await page.evaluate(()=>ST._findItem('element','dishwasher').item.card.floor);expect(f[1][0]).toBeLessThan(q[3][0]-1);expect(f[0]).toEqual([2,121]);
  await page.evaluate(()=>ST._clipAll());expect(await page.evaluate(()=>ST._findItem('element','dishwasher').item.card.floor)).toBe(false);expect(page._err).toEqual([]);
});
