// The hall (8.31.0) in a real browser: the washing machine, the doors, the network, the lock, the arrivals, and their forms in the studio.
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
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-lock'));await page.evaluate(MK);};
const open=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(()=>{location.hash='room=hall';});await page.waitForTimeout(1200);};
const inE=(page,tag,f)=>page.evaluate(([tag,f])=>{const e=__demo.card.shadowRoot.querySelector('.content '+tag);return(new Function('e','return '+f))(e);},[tag,f]);
const W=(o,p)=>({'s.o':[o],'s.p':[p||'washing'],'s.r':[60,{unit_of_measurement:'min'}]}),WC={state:'s.o',phase:'s.p',remaining:'s.r'};
test('the laundry tumbles behind the glass, and a machine that is off leaves the photo alone',async({page})=>{
  await bare(page);await page.evaluate(([c,S])=>mk('room-washer',c,S,'position:fixed;left:200px;top:120px;width:160px;height:160px'),[WC,W('run')]);
  await page.waitForFunction(()=>E._T&&E._T.lit>.95);const a=await page.evaluate(()=>[px(.46,.6),E._T&&E._D.b.map(b=>b.x+b.y).join()]);await page.waitForTimeout(400);expect(a[0][3]).toBeGreaterThan(200);expect(await page.evaluate(()=>E._D.b.map(b=>b.x+b.y).join())).not.toBe(a[1]);
  expect(await page.evaluate(()=>E.shadowRoot.querySelector('.d').textContent)).toMatch(/until/);
  const n=await page.evaluate(async()=>{let k=0,ms=0;const p=E._paint;E._paint=function(){const t=performance.now();const r=p.call(this);ms+=performance.now()-t;k++;return r;};await new Promise(r=>setTimeout(r,1500));delete E._paint;return[k/1.5,ms/k];});expect(n[0]).toBeGreaterThan(8);expect(n[0]).toBeLessThan(40);expect(n[1]).toBeLessThan(12);
  await page.evaluate(S=>hs(S),W('ready'));await page.waitForTimeout(600);expect(await page.evaluate(()=>[getComputedStyle(E.shadowRoot.querySelector('.d')).display,E._cv&&getComputedStyle(E._cv).display!=='none'?px(.46,.6)[3]:0])).toEqual(['none',0]);expect(page._err).toEqual([]);
});
test('the network: green, and red without the internet; the number of the switchboard fits on it',async({page})=>{
  await bare(page);await page.evaluate(()=>mk('room-network',{online:'b.i',columns:4,rows:1},{'b.i':['on']},'position:fixed;left:200px;top:120px;width:160px;height:20px'));
  const sum=()=>page.evaluate(()=>{const c=E._cv,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let r=0,g=0;for(let i=0;i<d.length;i+=4){r+=d[i]*d[i+3];g+=d[i+1]*d[i+3];}return g/r;});
  expect(await sum()).toBeGreaterThan(1.4);await page.evaluate(()=>hs({'b.i':['off']}));await page.waitForTimeout(300);expect(await sum()).toBeLessThan(.7);expect(page._err).toEqual([]);
});
test('a door shines while the room behind it is lit, and a tap goes there',async({page})=>{
  await open(page);const s=()=>page.evaluate(()=>[...__demo.card.shadowRoot.querySelectorAll('.content room-glass-door')].map(e=>!!(e._o&&e._o.on)));
  await page.evaluate(()=>{const c=__demo.card._config.rooms.find(r=>r.id==='kitchen');window.L=c.light_controls.entities.map(e=>typeof e==='string'?e:e.entity).filter(x=>/^(light|switch)\./.test(x));L.forEach(x=>__demo.put(x,'off'));__demo.push();});await page.waitForTimeout(300);
  expect((await s())[0]).toBe(false);await page.evaluate(()=>{__demo.put(L[0],'on');__demo.push();});await page.waitForTimeout(300);expect((await s())[0]).toBe(true);
  const b=await page.evaluate(()=>{const r=__demo.card.shadowRoot.querySelector('.content room-glass-door').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];});await page.mouse.click(b[0],b[1]);
  await expect.poll(()=>page.evaluate(()=>location.hash)).toContain('kitchen');expect(page._err).toEqual([]);
});
test('the lock lights up when somebody comes, and the door opens the list of arrivals',async({page})=>{
  await open(page);expect(await inE(page,'room-lock','e._o.st')).toBe('lo');await page.evaluate(()=>{__demo.put('event.front_door_card',new Date().toISOString());__demo.push();});await page.waitForTimeout(300);expect(await inE(page,'room-lock','e._o.st')).toBe('open');
  const b=await page.evaluate(()=>{const r=__demo.card.shadowRoot.querySelector('.content room-lock').getBoundingClientRect();return[r.left-40,r.top];});await page.mouse.click(b[0],b[1]);
  const p=page.locator('room-overlay-card');await expect(p.locator('.ar-r').first()).toBeVisible();expect(await p.locator('.ar-r:not(.bell):not(.alarm)').count()).toBe(10);await expect(p.locator('.ar-l b')).toHaveText('Anna');await expect(p.locator('.ar-r.bell').first()).toContainText('Somebody rang');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(600);await expect(p.locator('.ar-r').first()).toBeVisible(); /* the panel stays open when the screen turns */ expect(await p.locator('.ar-g').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);expect(page._err).toEqual([]);
});
test('the studio: a washing machine fills itself in, its drum is dragged, a door is told where it leads',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page);await page.evaluate(()=>document.getElementById('studio').click());await page.waitForSelector('.roc-studio .outline');await page.waitForTimeout(1200);
  const r=await page.evaluate(()=>{const S=window.ST=customElements.get('room-overlay-card')._rocStudio.Studio.current;S._create('washer',{top:'30%',left:'60%',width:'12%',height:'22%'});return[S._findItem('element',S.sel.id).item.card,!!S._cutS];});
  expect(r[0].state).toBe('sensor.bosch_washerdryer_operation_state');expect(r[0].remaining).toBe('sensor.washer_time_left');expect(r[1]).toBe(true);await page.waitForTimeout(900);
  const c=await page.evaluate(()=>{const o=ST._spots(ST._clipPts())[0],b=ST._clipBox();return[o.k,b.sx+b.x+o.at[0]/100*b.w,b.sy+b.y+o.at[1]/100*b.h];});expect(c[0]).toBe('drum');
  await page.mouse.move(c[1],c[2]);await page.mouse.down();await page.mouse.move(c[1]+20,c[2]+12,{steps:4});await page.mouse.up();const d=await page.evaluate(()=>ST._findItem('element',ST.sel.id).item.card.drum);expect(d[0]).toBeGreaterThan(48);expect(d[1]).toBeGreaterThan(47);expect(d[2]).toBe(36);
  await page.evaluate(()=>{ST._clipEnd();ST._select('element','door_kitchen','x');});const f=page.locator('[data-key="card"]');await f.locator('[data-key="room"] select').selectOption('bathroom');await f.locator('[data-key="columns"] input').fill('1');await f.locator('[data-key="columns"] input').blur();await f.locator('[data-key="rows"] input').fill('30, 70');await f.locator('[data-key="rows"] input').blur();
  expect(await page.evaluate(()=>{const k=ST._findItem('element','door_kitchen').item.card;return[k.room,k.columns,k.rows];})).toEqual(['bathroom',1,[30,70]]);await page.locator('.outline >> text=/^Arrivals$/').first().click();await page.waitForTimeout(400);
  const who=page.locator('[data-who="n"]');for(let k=0;k<4&&!await who.first().isVisible().catch(()=>false);k++)await page.evaluate(()=>{const r=ST._sr;r.querySelectorAll('.props summary,.props [aria-expanded="false"]').forEach(x=>{const d=x.closest('details');if(d?!d.open:true)x.click();});}).then(()=>page.waitForTimeout(300));
  const row=page.locator('.pf-srow.add',{has:page.locator('[data-who="n"]')}).first();await row.locator('[data-who="n"]').fill('7');await row.locator('[data-who="name"]').fill('Uncle');await row.locator('[data-who="name"]').blur();
  expect(await page.evaluate(()=>ST.work.sections.find(s=>s.id==='arrivals').arrivals.log[0].who)).toEqual({2:'Anna',3:'Grandma',7:'Uncle'});expect(page._err).toEqual([]);
});
