// A water heater on the photo (8.28.0) in a real browser: what the canvas shows, when it moves, and the studio's form.
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
let srv,base;
test.beforeAll(async()=>{srv=http.createServer((q,r)=>{if(q.url==='/blank'){r.writeHead(200,{'content-type':'text/html'});r.end('<!doctype html><body style="background:#223"><script type="module" src="/room-overlay-card.js"></script>');return;}let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d);});});await new Promise(r=>srv.listen(0,r));base='http://localhost:'+srv.address().port;});
test.afterAll(()=>srv.close());
const MK=`window.mk=async(c,S,css)=>{const e=document.createElement('room-water-heater');e.style.cssText=css||'position:fixed;left:200px;top:120px;width:120px;height:200px;z-index:9999';e.setConfig(Object.assign({entity:'water_heater.b',low:38,full:53,heating:'binary_sensor.h',heat_pump:true,power:'sensor.p',dial:[118,16,12],fan:[49,109,9]},c));
  window.hs=s=>{e.hass={language:'en',locale:{language:'en'},config:{},states:Object.fromEntries(Object.entries(s).map(([k,v])=>[k,{state:String(v[0]),attributes:v[1]||{}}]))};};hs(S);document.body.appendChild(e);window.E=e;await new Promise(r=>setTimeout(r,300));};
  window.px=(x,y)=>{const c=E._cv,g=c.getContext('2d'),w=E.offsetWidth,h=E.offsetHeight,d=c.width/(w*2.5);let s=[0,0,0,0];const r=3;const D=g.getImageData(Math.round((w*.75+x*w)*d)-r,Math.round((h*.34+y*h)*d)-r,2*r+1,2*r+1).data;for(let i=0;i<D.length;i+=4)for(let k=0;k<4;k++)s[k]+=D[i+k];return s.map(v=>Math.round(v/(D.length/4)));};`;
const ST=(T,on,p)=>({'water_heater.b':['eco',{current_temperature:T}],'binary_sensor.h':[on?'on':'off'],'sensor.p':[p||200,{unit_of_measurement:'W'}]});
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-water-heater'));await page.evaluate(MK);};
const open=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(MK);};
test('hot above, cold below, and the border moves with the temperature',async({page})=>{
  await bare(page);await page.evaluate(S=>mk({temperature:false},S),ST(45.5));
  const a=await page.evaluate(()=>[px(.12,.3),px(.12,.72)]);expect(a[0][0]).toBeGreaterThan(a[0][2]*1.4);expect(a[1][2]).toBeGreaterThan(a[1][0]*1.6); // orange, blue
  await page.evaluate(S=>{E._T=null;hs(S);},ST(53));const b=await page.evaluate(()=>px(.12,.72));expect(b[0]).toBeGreaterThan(b[2]*1.4);
  await page.evaluate(S=>{hs(S);},ST(39));await page.waitForTimeout(200);const c1=await page.evaluate(()=>E._T.f);expect(c1).toBeGreaterThan(.5);await page.waitForTimeout(3500);expect(await page.evaluate(()=>E._T.f)).toBeLessThan(.2); // it moves there, it does not jump
  expect(page._err).toEqual([]);
});
test('the heat pump and the rod are told apart',async({page})=>{
  await bare(page);await page.evaluate(S=>mk({temperature:false},S),ST(46,true,200));
  const rod=()=>page.evaluate(()=>px(.416,.72)),fan=()=>page.evaluate(()=>px(.49,1.09));
  const a=await rod(),f=await fan();expect(f[2]).toBeGreaterThan(150);
  await page.evaluate(S=>hs(S),ST(46,true,1500));await page.waitForTimeout(150);const b=await rod();expect(b[0]+b[1]).toBeGreaterThan(a[0]+a[1]+60);
  await page.evaluate(S=>hs(S),ST(46,false));await page.waitForTimeout(200);const g=await fan();expect(g[2]).toBeLessThan(f[2]-25);expect(page._err).toEqual([]);
});
test('it costs nothing when nobody looks, and stands still where it should',async({page,browser})=>{
  await bare(page);await page.evaluate(S=>mk({},S),ST(46,true,200));
  const n=ms=>page.evaluate(async ms=>{let k=0;const p=E._paint;E._paint=function(){k++;return p.call(this);};await new Promise(r=>setTimeout(r,ms));delete E._paint;return k;},ms);
  const on=await n(1000);expect(on).toBeGreaterThan(8);expect(on).toBeLessThan(30);
  await page.evaluate(S=>{hs(S);E._T=null;E._paint();},ST(50));await page.waitForTimeout(100);expect(await n(1000)).toBeLessThan(14);
  await page.evaluate(()=>{E.style.left='-900px';});await page.waitForTimeout(200);expect(await n(500)).toBe(0);
  await page.evaluate(()=>{E.style.left='200px';});await page.waitForTimeout(200);expect(await n(500)).toBeGreaterThan(1);
  await page.evaluate(()=>{E.style.width='30px';E.style.height='50px';});await page.waitForTimeout(200);expect(await n(500)).toBe(0);
  const cx=await browser.newContext({reducedMotion:'reduce'}),p2=await cx.newPage();await bare(p2);await p2.evaluate(S=>mk({},S),ST(46,true,200));
  expect(await p2.evaluate(async()=>{let k=0;const p=E._paint;E._paint=function(){k++;return p.call(this);};await new Promise(r=>setTimeout(r,500));return k;})).toBe(0);await cx.close();
});
test('on the photo: a tap on it belongs to the room, its light falls beside it',async({page})=>{
  await open(page);await page.evaluate(()=>{location.hash='room=bathroom';});await page.waitForTimeout(1200);
  const r=await page.evaluate(()=>{const s=__demo.card.shadowRoot,e=s.querySelector('.content room-water-heater'),c=e.closest('.elcont'),y=getComputedStyle(c);return[y.pointerEvents,y.overflow,e._o.num.length>0,e._cv.getBoundingClientRect().width>e.offsetWidth*2];});
  expect(r).toEqual(['none','visible',true,true]);expect(page._err).toEqual([]);
});
