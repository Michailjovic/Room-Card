// The weather window (8.1.0) in a real browser: textures, motion and what stops it need a renderer.
// Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const path=require('path');
const fs=require('fs');
const CARD=process.env.ROC_CARD||path.join(__dirname,'..','room-overlay-card.js');
test.use({viewport:{width:900,height:600},hasTouch:true});

async function open(page){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('http://roc.test/**',r=>r.request().url().endsWith('/card.js')
    ?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(CARD,'utf8')})
    :r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="d" style="width:900px;height:600px"></div>'}));
  await page.goto('http://roc.test/');
  await page.addScriptTag({url:'http://roc.test/card.js',type:'module'});
  await page.evaluate(async()=>{
    await customElements.whenDefined('room-weather-window');
    window.sleep=ms=>new Promise(r=>setTimeout(r,ms));
    window.H=(state,elev,o)=>({language:'en',user:{name:'t'},callService(){},states:Object.assign({
      'weather.home':{entity_id:'weather.home',state,attributes:Object.assign({cloud_coverage:o&&o.cc,wind_speed:12,wind_speed_unit:'km/h'})},
      'sun.sun':{entity_id:'sun.sun',state:elev>0?'above_horizon':'below_horizon',attributes:{elevation:elev}},
      'cover.b':{entity_id:'cover.b',state:(o&&o.pos)===0?'closed':'open',attributes:{current_position:o&&o.pos!==undefined?o.pos:100}},
      'light.l':{entity_id:'light.l',state:o&&o.light||'off',attributes:{}}})});
    window.anims=w=>w.shadowRoot.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity);
    window.win=async(state,elev)=>{const w=document.createElement('room-weather-window');w.setConfig({type:'custom:room-weather-window',entity:'weather.home'});w.style.cssText='width:300px;height:200px;aspect-ratio:auto';w.hass=H(state,elev);document.getElementById('d').appendChild(w);await sleep(900);return w;};
    const svg='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"/>');
    window.room=async()=>{
      const c=window.C=document.createElement('room-overlay-card');c.style.cssText='display:block;height:600px';
      c.setConfig({type:'custom:room-overlay-card',layout:{height:'container',landscape:{columns:[100],rows:['1fr'],place:{image:{row:1}}}},rooms:[
        {id:'a',base_image:svg,elements:[{id:'win',top:'20%',left:'40%',width:'30%',height:'40%',visible:{entity:'cover.b',state_not:'closed'},card:{type:'custom:room-weather-window',entity:'weather.home'}}],
          filter_conditions:[{condition:{entity:'light.l',state:'on'},filter:'brightness(2.6)'},{daylight:'weather.home',cover:'cover.b',night:'brightness(0.5) sepia(0.3)',day:'brightness(1.5)'}]},
        {id:'b',base_image:svg}]});
      c.hass=H('sunny',40,{cc:0});document.getElementById('d').appendChild(c);await sleep(1000);return c;};
    window.W=()=>C.shadowRoot.querySelector('room-weather-window');
    window.bri=()=>+/brightness\(([\d.]+)\)/.exec(C._baseEl.style.filter)[1];
  });
  return errors;
}

test('every condition of Home Assistant is drawn, and none of them moves anything but transform and opacity',async({page})=>{
  test.setTimeout(60000);
  const errors=await open(page);
  const r=await page.evaluate(async()=>{const o=[];
    for(const s of ['clear-night','cloudy','exceptional','fog','hail','lightning','lightning-rainy','partlycloudy','pouring','rainy','snowy','snowy-rainy','sunny','windy','windy-variant','unavailable']){
      const w=await win(s,s==='clear-night'?-20:20),L=w.shadowRoot.querySelector('.w').lastElementChild,bad=[...L.querySelectorAll('div')].some(d=>/undefined|NaN/.test(d.style.cssText.replace(/url\("data:[^)]*\)/g,''))||(d.style.filter||d.style.mixBlendMode));
      const props=new Set(anims(w).flatMap(a=>a.effect.getKeyframes()).flatMap(k=>Object.keys(k)).filter(k=>!['offset','computedOffset','easing','composite'].includes(k)));
      o.push([s,L.children.length>1,bad,[...props].filter(p=>p!=='transform'&&p!=='opacity').length]);w.remove();
    }return o;});
  for(const x of r)expect(x).toEqual([x[0],true,false,0]);
  expect(errors).toEqual([]);
});
test('a storm has bolts and flashes, a downpour has neither; no two flashes meet',async({page})=>{
  await open(page);
  const r=await page.evaluate(async()=>{const f=w=>anims(w).map(a=>a.effect.getKeyframes()).filter(k=>k[1]&&k[0].opacity==='0'&&k.length===7);
    const a=f(await win('lightning-rainy',20)),b=f(await win('pouring',20));
    const at=[...new Set(a.map(k=>k[1].offset))].sort((x,y)=>x-y);
    return{storm:a.length,rain:b.length,gap:Math.min(...at.slice(1).map((x,i)=>(x-at[i])*17000))};});
  expect(r.storm).toBe(7); // 3 bolts with their light, one flash behind the clouds
  expect(r.rain).toBe(0);
  expect(r.gap).toBeGreaterThan(2000);
});
test('the window costs nothing when nobody sees it: hidden, out of the document, replaced',async({page})=>{
  await open(page);
  const r=await page.evaluate(async()=>{const w=await win('rainy',20),st=()=>anims(w).map(a=>a.playState),o={};
    const all=anims(w);o.run=all.length>3&&all.every(a=>a.playState==='running');
    w.style.display='none';await sleep(100);o.hidden=all.every(a=>a.playState==='paused');
    w.style.display='';await sleep(100);o.back=st().length>3&&st().every(x=>x==='running');
    const d=w.parentNode;w.remove();await sleep(50);o.out=all.every(a=>a.playState==='paused');
    d.appendChild(w);await sleep(100);o.again=st().length>3&&st().every(x=>x==='running');
    w.hass=H('sunny',20);await sleep(2200);o.replaced=all.every(a=>a.playState==='idle')&&w.shadowRoot.querySelector('.w').children.length===1;
    return o;});
  expect(r).toEqual({run:true,hidden:true,back:true,out:true,again:true,replaced:true});
});
test('reduced motion: the sky is there, nothing moves',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await open(page);
  expect(await page.evaluate(async()=>{const w=await win('lightning-rainy',20);return[anims(w).length,w.shadowRoot.querySelector('.w').children.length];})).toEqual([0,1]);
});
test('a state change that does not touch the sky reads no layout and paints nothing',async({page})=>{
  await open(page);
  expect(await page.evaluate(async()=>{const w=await win('cloudy',20),L=w.shadowRoot.querySelector('.w').lastElementChild;let n=0;const g=w.getBoundingClientRect;w.getBoundingClientRect=function(){n++;return g.call(this);};
    for(let i=0;i<50;i++)w.hass=H('cloudy',20);await sleep(100);return[n,w.shadowRoot.querySelector('.w').lastElementChild===L];})).toEqual([0,true]);
});
test('in a room: placed like any element, hidden behind a closed blind, and a swipe or a tap on it is the room\'s',async({page,context})=>{
  const errors=await open(page);await page.evaluate(()=>room());
  const b=await page.evaluate(()=>{const c=C.shadowRoot.querySelector('.content').getBoundingClientRect(),r=W().getBoundingClientRect();return[(r.left-c.left)/c.width,(r.top-c.top)/c.height,r.width/c.width,r.height/c.height];});
  [.4,.2,.3,.4].forEach((v,i)=>expect(Math.abs(b[i]-v)).toBeLessThan(.005));
  await page.evaluate(async()=>{C.hass=H('sunny',40,{pos:0});await sleep(600);});
  expect(await page.evaluate(()=>[W().offsetWidth,anims(W()).filter(a=>a.playState==='running').length])).toEqual([0,0]);
  await page.evaluate(async()=>{C.hass=H('sunny',40);await sleep(600);});
  expect(await page.evaluate(()=>W().offsetWidth)).toBeGreaterThan(100);
  const c=await context.newCDPSession(page),T=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:240}]});
  await T('touchStart',560);for(let i=1;i<=8;i++){await T('touchMove',560-i*45);await page.waitForTimeout(8);}
  await T('touchEnd');await page.waitForTimeout(600);
  expect(await page.evaluate(()=>C._roomIdx)).toBe(1);
  expect(errors).toEqual([]);
});
test('daylight: the photo follows the sun, the clouds and the blind; a lamp still wins',async({page})=>{
  await open(page);await page.evaluate(()=>room());
  const at=(...a)=>page.evaluate(async a=>{C.hass=H(...a);await sleep(60);return bri();},a);
  expect(await at('sunny',40,{cc:0})).toBe(1.5);
  expect(await at('clear-night',-20,{})).toBe(.5);
  const dusk=await at('sunny',0,{cc:0}),grey=await at('cloudy',40,{cc:100}),half=await at('sunny',40,{cc:0,pos:50}),shut=await at('sunny',40,{cc:0,pos:0});
  expect(dusk).toBeGreaterThan(.55);expect(dusk).toBeLessThan(1.3);
  expect(grey).toBeGreaterThan(.8);expect(grey).toBeLessThan(1.3);
  expect(half).toBeLessThan(1.1);expect(shut).toBeLessThan(.6);
  expect(await at('sunny',40,{light:'on'})).toBe(2.6);
  // the attributes alone, with every state unchanged
  const a=await at('sunny',40,{cc:0,pos:100});expect(await at('sunny',40,{cc:0,pos:30})).toBeLessThan(a);
  expect(await at('sunny',12,{cc:90})).toBeLessThan(a);
});
