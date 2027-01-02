// The bedroom (8.33.0) in a real browser: a TV before it turns itself off, the charger with its panel, the dehumidifier, and their forms.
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
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-charger'));await page.evaluate(MK);};
const open=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(()=>{location.hash='room=bedroom';});await page.waitForTimeout(1200);};
const inE=(page,tag,f)=>page.evaluate(([tag,f])=>{const e=__demo.card.shadowRoot.querySelector('.content '+tag);return(new Function('e','return '+f))(e);},[tag,f]);
const put=(page,o)=>page.evaluate(o=>{for(const k in o)__demo.put(k,o[k]);__demo.push();},o);
const L16='position:fixed;left:200px;top:120px;width:320px;height:180px';
test('the TV grows dark as its timer runs out, and is bright again when something plays',async({page})=>{
  await bare(page);await page.evaluate(css=>{window.T=(left,p,x)=>({'timer.a':left===null?['idle',x||{}]:['active',{duration:'0:05:00',finishes_at:new Date(Date.now()+left).toISOString()}],'media_player.tv':[p||'paused']});return mk('room-tv-screen',{when:{entity:'media_player.tv',state:['paused','playing']},off_timer:'timer.a'},T(15e4),css);},L16);
  const q=()=>page.evaluate(()=>{const o=E._off,s=getComputedStyle(o);return{on:o.classList.contains('on'),op:+s.opacity,dk:+o.style.getPropertyValue('--dk'),p:+o.style.getPropertyValue('--p'),b:o.style.getPropertyValue('--b'),lit:E._scr._rocFilm.spill.style.opacity};});
  await page.waitForTimeout(1200);let r=await q();expect(r.on).toBe(true);expect(r.op).toBeGreaterThan(.9);expect(r.dk).toBeGreaterThan(.38);expect(r.dk).toBeLessThan(.44);expect(r.p).toBeLessThan(.5);expect(r.b).toBe('1');expect(+r.lit).toBeCloseTo(1-r.dk,1);
  const p0=r.p;await page.waitForTimeout(2200);r=await q();expect(r.p).toBeLessThan(p0); // it runs by itself, without a new state
  await page.evaluate(()=>hs(T(298e3)));r=await q();expect(r.b).toBe('0');expect(r.dk).toBeLessThan(.01); // only just paused
  await page.evaluate(()=>hs(T(null,'playing')));await page.waitForTimeout(1100);r=await q();expect(r.on).toBe(false);expect(r.op).toBe(0);expect(r.lit).toBe('');expect(page._err).toEqual([]);
});
test('the charger shines green while it charges, amber while its plug is off',async({page})=>{
  await bare(page);await page.evaluate(()=>mk('room-charger',{switch:'switch.c',power:'sensor.c',ring:[30,60,20]},{'switch.c':['on'],'sensor.c':['42',{unit_of_measurement:'W'}]},'position:fixed;left:200px;top:160px;width:160px;height:120px'));
  await page.waitForFunction(()=>E._T&&E._T.a>.98);let c=await page.evaluate(()=>px(.3,.6));expect(c[1]).toBeGreaterThan(c[0]*1.5);expect(await page.evaluate(()=>E.shadowRoot.querySelector('.d').textContent)).toBe('42 W');
  const n=await page.evaluate(async()=>{let k=0,ms=0;const p=E._paint;E._paint=function(){const t=performance.now();p.call(this);ms+=performance.now()-t;k++;};await new Promise(r=>setTimeout(r,1200));delete E._paint;return[k/1.2,ms/k];});expect(n[0]).toBeGreaterThan(6);expect(n[0]).toBeLessThan(30);expect(n[1]).toBeLessThan(12);
  await page.evaluate(()=>hs({'switch.c':['off'],'sensor.c':['0']}));await page.waitForFunction(()=>E._T.z>.98&&E._T.a<.01);c=await page.evaluate(()=>px(.5,.6));expect(c[0]).toBeGreaterThan(c[2]*1.3);expect(await page.evaluate(()=>getComputedStyle(E.shadowRoot.querySelector('.d')).display)).toBe('none');
  await page.evaluate(()=>hs({'switch.c':['on'],'sensor.c':['2']}));await page.waitForTimeout(400);expect((await page.evaluate(()=>px(.3,.6)))[3]).toBe(0);expect(page._err).toEqual([]);
});
test('on the photo: the dehumidifier says the humidity, red with a full tank',async({page})=>{
  await open(page);const txt=()=>inE(page,'room-dehumidifier',"e.shadowRoot.querySelector('.d').textContent");expect(await txt()).toMatch(/^\d+%$/);expect(await inE(page,'room-dehumidifier','e._o.st')).toBe('run');
  await put(page,{'binary_sensor.dry_bedroom_tank':'on'});await page.waitForTimeout(400);expect(await inE(page,'room-dehumidifier','e._o.st')).toBe('full');await page.waitForTimeout(4200);expect(await txt()).toMatch(/full|%/);
  await put(page,{'binary_sensor.dry_bedroom_tank':'off','humidifier.wdh_214us':'off'});await page.waitForTimeout(400);expect(await inE(page,'room-dehumidifier','e._o.st')).toBe('idle');expect(page._err).toEqual([]);
});
test('a tap on the charger opens its panel; the plug is turned off and on there',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page);await page.evaluate(()=>__demo.card._exec({action:'open-section',section:'charger'},null));const p=page.locator('room-overlay-card .roc-ws-cg');
  await expect(p.locator('[data-ap-h]')).toHaveText('Charging');await expect(p.locator('[data-ap-x]')).toContainText('kWh so far');await expect(p.locator('.cg-r b')).toHaveText('42 W');await expect(p.locator('.wp-pic svg')).toBeVisible();expect(await p.locator('.cg-o').count()).toBe(5);await expect(p.locator('.pq>div')).toHaveCount(14);
  const b=await p.locator('.wp-pic').boundingBox();await page.mouse.move(b.x+b.width*.97,b.y+b.height/2);await expect(p.locator('[data-wp-tip] b')).toHaveText(/^\d+ W$/);
  expect(await page.evaluate(()=>{const e=__demo.card.shadowRoot.querySelector('.roc-ws-cg');return[...e.querySelectorAll('.ap-b')].every(x=>x.scrollWidth<=x.clientWidth+1);})).toBe(true);
  await p.locator('[data-ap="plug"]').click();await expect(p.locator('[data-ap-h]')).toHaveText(/Turned off|Waiting for the low tariff/);expect(await page.evaluate(()=>__demo.card._hass.states['switch.shelly_plug_s_gen3_bedroom_charger'].state)).toBe('off');await expect(p.locator('[data-ap="plug"]')).toHaveText(/Turn on|Charge now/);
  await p.locator('[data-ap="plug"]').click();await expect(p.locator('[data-ap-h]')).toHaveText('Charging');expect(page._err).toEqual([]);
});
test('the panel of the charger fits a phone',async({page})=>{
  await page.setViewportSize({width:390,height:844});await open(page);await page.evaluate(()=>__demo.card._exec({action:'open-section',section:'charger'},null));const p=page.locator('room-overlay-card .roc-ws-cg');await expect(p.locator('.wp-pic svg')).toBeVisible();
  const r=await page.evaluate(()=>{const e=__demo.card.shadowRoot.querySelector('.roc-ws-cg'),s=e.querySelector('.wp-pic svg').getBoundingClientRect(),b=e.querySelector('.wp-pic').getBoundingClientRect();return[e.scrollWidth-e.clientWidth,b.width-s.width,s.height];});expect(r[0]).toBeLessThanOrEqual(1);expect(Math.abs(r[1])).toBeLessThan(3);expect(r[2]).toBeGreaterThan(150);expect(page._err).toEqual([]);
});
test('the studio: they are added with what the panels know, and the TV shows how it goes dark',async({page})=>{
  await page.setViewportSize({width:1400,height:900});await open(page);await page.evaluate(()=>document.getElementById('studio').click());await page.waitForSelector('.roc-studio .outline');await page.waitForTimeout(1200);
  const r=await page.evaluate(()=>{const S=window.ST=customElements.get('room-overlay-card')._rocStudio.Studio.current,o={};for(const t of['charger','dehumidifier','tv_screen']){S._create(t,{top:'30%',left:'60%',width:'12%',height:'22%'});o[t]=[S.sel.id,S._findItem('element',S.sel.id).item.card];S._clipEnd();}return o;});
  expect(r.charger[1]).toMatchObject({switch:'switch.shelly_plug_s_gen3_bedroom_charger',power:'sensor.plug_shelly_bedroom_charger_power'});expect(r.charger[1].ring.length).toBe(3);expect(r.dehumidifier[1].entity).toBe('humidifier.wdh_214us');expect(r.dehumidifier[1].tank).toBe('binary_sensor.dry_bedroom_tank');
  await page.evaluate(id=>{const S=ST,c=JSON.parse(JSON.stringify(S.work));for(const r of c.rooms)for(const e of r.elements||[])if(e.id===id)e.card.off_timer={entity:'timer.dry_bedroom',after:60};S._commit(c,'x');S._select('element',id,'x');},r.tv_screen[0]);await page.waitForTimeout(500);
  const f=page.locator('[data-key="card"]').first();await expect(f.locator('.pf-after input')).toHaveValue('60');await f.locator('.pf-after input').fill('90');await f.locator('.pf-after input').blur();expect(await page.evaluate(id=>ST._findItem('element',id).item.card.off_timer,r.tv_screen[0])).toEqual({entity:'timer.dry_bedroom',after:90});
  await page.locator('[data-act="off-try"]').click();await page.waitForTimeout(3500);expect(await page.evaluate(id=>{const e=ST._card._cardEls[id];return[e._off.classList.contains('on'),e._dk>.05];},r.tv_screen[0])).toEqual([true,true]);
  await page.locator('[data-act="off-try"]').click();await page.waitForTimeout(600);expect(await page.evaluate(id=>ST._card._cardEls[id]._off.classList.contains('on'),r.tv_screen[0])).toBe(false);expect(page._err).toEqual([]);
});
