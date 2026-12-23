// Room switching by touchpad, wheel and finger (8.0.5) — the gestures, not only the switch.
// jsdom has neither momentum nor touch targets that vanish mid-gesture. Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const path=require('path');
const fs=require('fs');
const CARD=process.env.ROC_CARD||path.join(__dirname,'..','room-overlay-card.js');
test.use({viewport:{width:900,height:600},hasTouch:true});

async function open(page,extra){
  await page.route('http://roc.test/**',r=>r.request().url().endsWith('/card.js')
    ?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(CARD,'utf8')})
    :r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="d" style="width:900px;height:600px"></div>'}));
  await page.goto('http://roc.test/');
  await page.addScriptTag({url:'http://roc.test/card.js',type:'module'});
  await page.evaluate(async(extra)=>{
    await customElements.whenDefined('room-overlay-card');
    window.sleep=ms=>new Promise(r=>setTimeout(r,ms));window.made=0;
    customElements.define('x-emb',class extends HTMLElement{setConfig(){window.made++;}set hass(h){}});
    window.loadCardHelpers=async()=>({createCardElement(c){const e=document.createElement('x-emb');e.setConfig(c);return e;}});
    const svg='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"/>');
    const rooms=[0,1,2,3,4,5,6,7].map(i=>({id:'r'+i,name:'r'+i,base_image:svg,elements:i%2?[{id:'e',top:'5%',left:'5%',width:'20%',height:'20%',card:{type:'custom:x-emb',n:i}}]:[]}));
    const cfg=Object.assign({type:'custom:room-overlay-card',layout:{height:'container',landscape:{columns:[100],rows:['1fr'],place:{image:{row:1}}}},nav:{wheel:'horizontal'},rooms},extra||{});
    const c=window.C=document.createElement('room-overlay-card');c.style.cssText='display:block;height:600px';c.setConfig(cfg);
    c.hass={states:{},callService(){},language:'en',user:{name:'t'}};document.getElementById('d').appendChild(c);await sleep(400);
    // a touchpad swipe: a quick rise, then momentum that runs out, with noise
    let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    window.pad=async(starts,peak,tau)=>{const from=C._roomIdx,t0=performance.now(),end=starts[starts.length-1]+tau*6;
      while(performance.now()-t0<end){const t=performance.now()-t0;let d=0;
        for(const s of starts){const u=t-s;if(u>=0)d=Math.max(d,u<60?8+(peak-8)*u/60:peak*Math.exp(-(u-60)/tau));}
        d=Math.round(d*(1+.2*(rnd()*2-1)));if(d>=1)C.dispatchEvent(new WheelEvent('wheel',{deltaX:d,bubbles:true,composed:true,cancelable:true}));await sleep(8);}
      await sleep(500);return C._roomIdx-from;};
  },extra);
}
async function swipe(page,client,gap){
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:700,y:300}]});
  for(let i=1;i<=8;i++){await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:700-i*50,y:300}]});await page.waitForTimeout(8);}
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  if(gap)await page.waitForTimeout(gap);
}

test('touchpad: one swipe is one room, a new swipe inside the momentum is another',async({page})=>{
  await open(page);
  expect(await page.evaluate(()=>pad([0],60,200))).toBe(1);
  expect(await page.evaluate(()=>pad([0],150,420))).toBe(1);
  expect(await page.evaluate(()=>pad([0,500],90,280))).toBe(2);
  expect(await page.evaluate(()=>pad([0,450,900],100,260))).toBe(3);
});
test('wheel: a fast run of equal steps is one room, separate steps are one each',async({page})=>{
  await open(page);
  const n=await page.evaluate(async()=>{const o=[];for(const [k,gap] of [[12,60],[3,300]]){const from=C._roomIdx;for(let i=0;i<k;i++){C.dispatchEvent(new WheelEvent('wheel',{deltaX:100,bubbles:true,composed:true,cancelable:true}));await sleep(gap);}await sleep(500);o.push(C._roomIdx-from);}return o;});
  expect(n).toEqual([1,3]);
});
test('finger: quick swipes are all counted, however soon the next one starts',async({page,context})=>{
  await open(page);const client=await context.newCDPSession(page);
  for(const gap of [40,120,300]){
    await page.evaluate(async()=>{C._switchRoom(0,0,true);await sleep(600);});
    for(let i=0;i<3;i++)await swipe(page,client,gap);
    await page.waitForTimeout(600);
    expect(await page.evaluate(()=>C._roomIdx),'gap '+gap).toBe(3);
  }
});
test('finger: the neighbour shown during the swipe builds no embedded cards of its own',async({page,context})=>{
  await open(page);const client=await context.newCDPSession(page);
  expect(await page.evaluate(()=>made)).toBe(0);
  await swipe(page,client,700);
  expect(await page.evaluate(()=>[C._roomIdx,made])).toEqual([1,1]);
});
test('the old room starts its slide where it stood (image_fit: contain)',async({page})=>{
  await open(page,{image_fit:'contain',lock_aspect:'1/1'});
  const d=await page.evaluate(()=>{const sr=C.shadowRoot,a=sr.querySelector('.wrap > .content').getBoundingClientRect().left;C._switchRoom(1,1,true);
    const g=[...sr.querySelectorAll('.wrap > *')].find(e=>e.style.zIndex==='600');return [a,g.getBoundingClientRect().left];});
  expect(d[0]).toBeGreaterThan(50);expect(Math.abs(d[1]-d[0])).toBeLessThan(1);
});
test('an auto image row keeps its size when the card height is not in pixels',async({page})=>{
  await page.setViewportSize({width:390,height:800});
  for(const height of ['container','90vh','fill']){
    await open(page,{layout:{height,portrait:{columns:[100],rows:['auto','1fr'],place:{image:{row:1}}}},aspect_ratio:'16/9'});
    const h=await page.evaluate(async()=>{document.getElementById('d').style.cssText='width:390px;height:800px';C.style.height='800px';C._onWinResize&&C._onWinResize();await sleep(500);return C.shadowRoot.querySelector('.wrap').offsetHeight;});
    expect(h,height).toBeGreaterThan(200);
    await page.unroute('http://roc.test/**');
  }
});
