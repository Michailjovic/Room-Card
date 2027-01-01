// The boiler of the heating on the photo (8.29.0) in a real browser, and what it has in common with the water heater: the corners,
// shapes other than a standing glass, and a glow without an edge.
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
const bare=async page=>{page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/blank');await page.waitForFunction(()=>!!customElements.get('room-boiler'));await page.evaluate(MK);};
const C={power:'sensor.p',max:6,rooms:[{entity:'switch.a',icon:'mdi:bed'},{entity:'switch.b',icon:'mdi:sofa'}]},ST=(kw,a,b)=>({'sensor.p':[kw,{unit_of_measurement:'kW'}],'switch.a':[a?'on':'off'],'switch.b':[b?'on':'off']});
test('as many rods glow as it takes power, and the water gets warm',async({page})=>{
  await bare(page);await page.evaluate(([c,S])=>mk('room-boiler',c,S),[C,ST(3.04,1,0)]);
  const rod=i=>page.evaluate(i=>px(.07+.86/6*(i+.5),.44),i); // between the legs of a rod
  const a=await rod(1),b=await rod(4);expect(a[0]).toBeGreaterThan(b[0]+40);expect(a[0]).toBeGreaterThan(a[2]*1.5);
  await page.evaluate(S=>hs(S),ST(.006,0,0));await page.waitForTimeout(3500);const c=await rod(1);expect(c[0]).toBeLessThan(a[0]-80);expect(c[2]).toBeGreaterThan(c[0]*.9);
  expect(page._err).toEqual([]);
});
test('it moves while it runs, hardly while it stands, and not at all when nobody looks',async({page})=>{
  await bare(page);await page.evaluate(([c,S])=>mk('room-boiler',c,S),[C,ST(3,1,0)]);
  const n=ms=>page.evaluate(async ms=>{let k=0;const p=E._paint;E._paint=function(){k++;return p.call(this);};await new Promise(r=>setTimeout(r,ms));delete E._paint;return k;},ms);
  expect(await n(1000)).toBeGreaterThan(8);await page.evaluate(S=>{hs(S);E._T=null;E._paint();},ST(.005,0,0));await page.waitForTimeout(100);expect(await n(1000)).toBeLessThan(8);
  await page.evaluate(()=>{E.style.left='-900px';});await page.waitForTimeout(200);expect(await n(500)).toBe(0);expect(page._err).toEqual([]);
});
for(const tag of['room-boiler','room-water-heater'])test('the corners of '+tag+' are where they were set',async({page})=>{
  await bare(page);const Q=[[0,5],[100,0],[100,80],[0,100]];
  const r=await page.evaluate(async([tag,c,S,Q])=>{await mk(tag,Object.assign({},c,{corners:Q,display:[[20,110],[90,98],[90,124],[20,138]]}),S);
    const g=E._g,m=new DOMMatrix(getComputedStyle(g).transform),b=E._b,p=(x,y)=>{const q=m.transformPoint(new DOMPoint(x,y));return[q.x/q.w/120*100,q.y/q.w/200*100];},d=E.shadowRoot.querySelector('.d'),y=d&&d.getBoundingClientRect();
    return{q:[p(0,0),p(b.w,0),p(b.w,b.h),p(0,b.h)],d:y&&[(y.left-200)/1.2,(y.top-120)/2,(y.right-200)/1.2,(y.bottom-120)/2]};},[tag,tag==='room-boiler'?C:{entity:'w.b'},Object.assign(ST(3,1,0),{'w.b':['eco',{current_temperature:50}]}),Q]);
  r.q.forEach((p,i)=>{expect(Math.abs(p[0]-Q[i][0])).toBeLessThan(.3);expect(Math.abs(p[1]-Q[i][1])).toBeLessThan(.3);});
  if(tag==='room-boiler')[20,98,90,138].forEach((v,i)=>expect(Math.abs(r.d[i]-v)).toBeLessThan(1));
  expect(page._err).toEqual([]);
});
test('the glow is gone before the canvas ends, whatever the shape',async({page})=>{
  await bare(page);
  for(const css of['width:120px;height:200px','width:330px;height:140px','width:170px;height:170px','width:60px;height:300px'])for(const tag of['room-boiler','room-water-heater']){
    const m=await page.evaluate(async([tag,c,S,css])=>{if(window.E)E.remove();await mk(tag,c,S,'position:fixed;left:200px;top:120px;'+css);const v=E._cv,g=v.getContext('2d'),W=v.width,H=v.height;let m=0;[[0,0,W,1],[0,H-1,W,1],[0,0,1,H],[W-1,0,1,H]].forEach(a=>{const D=g.getImageData(...a).data;for(let i=3;i<D.length;i+=4)m=Math.max(m,D[i]);});return m;},
      [tag,tag==='room-boiler'?C:{entity:'w.b',glow:100},Object.assign(ST(6,1,1),{'w.b':['heating',{current_temperature:55}]}),css]);
    expect(m,tag+' '+css).toBeLessThan(3);
  }
  expect(page._err).toEqual([]);
});
test('what it says fits into the glass: a lying one, a square one, a 12-hour clock',async({page})=>{
  await bare(page);
  for(const css of['width:330px;height:140px','width:170px;height:170px','width:110px;height:190px','width:60px;height:300px']){
    const r=await page.evaluate(async([S,css])=>{if(window.E)E.remove();const P=CanvasRenderingContext2D.prototype,f=P.fillText,l=[];P.fillText=function(s,x,y){const m=this.getTransform(),w=this.measureText(s).width,a=this.textAlign==='center'?x-w/2:x,p=m.transformPoint(new DOMPoint(a,y)),q=m.transformPoint(new DOMPoint(a+w,y));l.push([s,p.x,p.y,q.x]);return f.apply(this,arguments);};
      await mk('room-water-heater',{entity:'w.b',ready:'sensor.r',showers:'sensor.s'},S,'position:fixed;left:200px;top:120px;'+css);P.fillText=f;const b=E._b;return l.slice(-3).map(t=>[t[0],(t[1]/b.d-b.x)/b.w,(t[2]/b.d-b.y)/b.h,(t[3]/b.d-b.x)/b.w]);},
      [{'w.b':['heating',{current_temperature:122,unit_of_measurement:'°F'}],'sensor.r':[new Date(Date.now()+36e5).toISOString()],'sensor.s':[3]},css]);
    expect(r.length).toBe(3);r.forEach(t=>{expect(t[1],css+t[0]).toBeGreaterThan(.02);expect(t[3],css+t[0]).toBeLessThan(.99);});expect(r[0][2]).toBeLessThan(.3);
  }
  expect(page._err).toEqual([]);
});
test('on the photo of the demo: the boiler heats the rooms that take heat',async({page})=>{
  page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/demo/');await page.waitForFunction(()=>window.__demo&&__demo.card&&__demo.card._rendered);await page.evaluate(()=>{location.hash='room=bathroom';});await page.waitForTimeout(1200);
  const r=await page.evaluate(()=>{const e=__demo.card.shadowRoot.querySelector('.content room-boiler'),c=e.closest('.elcont');return[e._o.st,e._o.num,[...e.shadowRoot.querySelectorAll('.r')].map(x=>x.className),getComputedStyle(c).pointerEvents,getComputedStyle(c).overflow];});
  expect(r).toEqual(['heat','3',['r flow','r flow','r'],'none','visible']);expect(page._err).toEqual([]);
});
