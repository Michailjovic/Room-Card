// Room switches in a real browser (8.0.4): whatever path leads to a page, it must look like a fresh
// render of it. The strip is kept, parked on the overview and the floor plan, and embedded cards are
// moved between renders — three mechanisms that own the same elements; 8.0.3 lost the strip's card
// on the way back from the overview with every other test green (tests/stale.test.js compares state
// changes, not switches).
// Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const path=require('path');
const fs=require('fs');
const CARD=process.env.ROC_CARD||path.join(__dirname,'..','room-overlay-card.js');

test('every path between pages ends in the same page as a fresh render',async({page})=>{
  test.setTimeout(180000);
  await page.route('http://roc.test/**',r=>r.request().url().endsWith('/card.js')
    ?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(CARD,'utf8')})
    :r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><div id="d" style="width:1200px;height:700px"></div>'}));
  await page.goto('http://roc.test/');
  await page.addScriptTag({url:'http://roc.test/card.js',type:'module'});
  const bad=await page.evaluate(async()=>{
    await customElements.whenDefined('room-overlay-card');
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    customElements.define('x-emb',class extends HTMLElement{setConfig(c){this.c=c;}set hass(h){this.textContent=this.c.n+' '+h.states['weather.x'].state;}});
    window.loadCardHelpers=async()=>({createCardElement(c){const e=document.createElement('x-emb');e.setConfig(c);return e;}});
    const svg='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"/>');
    const X=n=>({type:'custom:x-emb',n:n});
    const room=(id,own)=>({id:id,name:id,base_image:svg,cards_above:[X('shared')],elements:[{id:'e',top:'5%',left:'5%',width:'20%',height:'20%',card:X(own)}]});
    // the same configuration in the strip, in the overview's header and in a room, on purpose
    const cfg={type:'custom:room-overlay-card',layout:{height:'container',landscape:{columns:[100],rows:['15%','15%','70%'],place:{nav:{row:1},cards_above:{row:2},image:{row:3}}}},
      nav:{style:'thumbnails',cards:[X('ticker')]},sections:[{id:'s',title:'S',card:X('section')}],
      rooms:[{id:'ov',name:'ov',overview:{header:{items:[{nav_cards:true}]},left:[X('shared')]}},room('a','own-a'),room('b','own-b'),room('c','ticker')]};
    const hass=w=>({states:{'weather.x':{entity_id:'weather.x',state:w,attributes:{}}},callService(){},language:'en',user:{name:'t',is_admin:true}});
    const mount=async(i,w)=>{const c=document.createElement('room-overlay-card');c.style.cssText='display:block;height:700px';c.setConfig(JSON.parse(JSON.stringify(cfg)));c._roomIdx=i;c.hass=hass(w);
      document.getElementById('d').replaceChildren(c);await sleep(500);return c;};
    // where every embedded card is and what it shows
    const look=c=>[...c.shadowRoot.querySelectorAll('[data-nav-card],[data-above-card],[data-ovc-card],[data-section-card],[data-el]')]
      .map(h=>[...h.attributes].filter(a=>a.name.indexOf('data-')===0).map(a=>a.name+'='+a.value).join()+' → '+[...h.querySelectorAll('x-emb')].map(e=>e.textContent).join('+')).sort().join('\n');
    const N=cfg.rooms.length,fresh=[],out=[];
    for(let i=0;i<N;i++)fresh.push(look(await mount(i,'rainy')));
    for(let a=0;a<N;a++)for(let b=0;b<N;b++){
      if(a===b)continue;
      const c=await mount(a,'sunny');
      c._switchRoom(b,1,true);await sleep(1300); // the zoom is over and the kept strip has its states
      c.hass=hass('rainy');await sleep(50); // the state changes while room a is not on screen
      if(look(c)!==fresh[b])out.push(a+'>'+b+'\n'+look(c)+'\n  instead of\n'+fresh[b]);
      c._switchRoom(a,-1,true);await sleep(1300);
      if(look(c)!==fresh[a])out.push(a+'>'+b+'>'+a+'\n'+look(c)+'\n  instead of\n'+fresh[a]);
    }
    return{out:out,sample:fresh};
  });
  expect(bad.sample.join('\n')).toContain('ticker rainy'); // the comparison sees the cards at all
  expect(bad.out).toEqual([]);
});
