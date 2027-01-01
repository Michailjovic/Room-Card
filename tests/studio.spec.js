// Studio shell in a real browser (v6.41.0, V7_PLAN §10 e2e row). jsdom (tests/studio.test.js)
// covers the logic; this covers what only a renderer can show: the lazy import from the card's
// own URL, the modal top layer, frame geometry, a real mouse drag on the canvas, the phone layout.
// Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http');
const fs=require('fs');
const path=require('path');
const ROOT=path.join(__dirname,'..');
const CARD=process.env.ROC_CARD||path.join(ROOT,'room-overlay-card.js');
const STUDIO=process.env.ROC_STUDIO||path.join(ROOT,'room-overlay-card-studio.js');
let server,base;
const requests=[];
test.beforeAll(async()=>{
  server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://x');requests.push(u.pathname+u.search);
    const map={'/':path.join(__dirname,'harness','studio-shell.html'),'/switch':path.join(__dirname,'harness','switch-shell.html'),'/room-overlay-card.js':CARD,'/room-overlay-card-studio.js':STUDIO};
    const f=map[u.pathname];
    if(!f||!fs.existsSync(f)){res.writeHead(404);res.end('nope');return;}
    res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript','Cache-Control':'no-store'});
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server&&server.close());
const ready=page=>page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
const studio=page=>page.waitForFunction(()=>{const C=customElements.get('room-overlay-card');const S=C&&C._rocStudio&&C._rocStudio.Studio.current;return !!(S&&S._card&&S._card._rendered);});
async function openFromCard(page){
  await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.tm-studio').click());
  await studio(page);
}

test('Studio button lazy-loads the studio from the card\'s URL and opens a modal above the page',async({page})=>{
  requests.length=0;
  await page.goto(base+'/');await ready(page);
  expect(requests.some(r=>r.startsWith('/room-overlay-card-studio.js'))).toBe(false);   // not loaded for viewing
  await openFromCard(page);
  const st=requests.find(r=>r.startsWith('/room-overlay-card-studio.js'));
  expect(st).toBe('/room-overlay-card-studio.js?hacstag=777&v='+require('../package.json').version);
  const r=await page.evaluate(()=>{
    const d=document.querySelector('dialog.roc-studio');
    const cx=innerWidth/2,cy=innerHeight/2;let t=document.elementFromPoint(cx,cy);while(t&&t.shadowRoot){const n=t.shadowRoot.elementFromPoint(cx,cy);if(!n||n===t)break;t=n;}
    let inDlg=false;for(let n=t;n;n=n.parentNode||n.host)if(n===d){inDlg=true;break;}
    const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;
    const fb=S._fbox.getBoundingClientRect(),wr=S._card.shadowRoot.querySelector('.wrap').getBoundingClientRect();
    return{modal:d.matches(':modal'),inDlg,fb:{w:fb.width,h:fb.height},wr:{w:wr.width,h:wr.height,l:wr.left-fb.left,t:wr.top-fb.top},kind:S.target.kind,
      insp:S._propsPane.querySelectorAll('input').length,vw:innerWidth,vh:innerHeight};
  });
  expect(r.modal).toBe(true);expect(r.inDlg).toBe(true);
  expect(r.kind).toBe('yaml');                       // no Lovelace around the harness card
  expect(r.insp).toBeGreaterThan(3);              // the Properties form (7.6.0: the only inspector)
  expect(r.wr.w).toBeGreaterThan(200);
  expect(r.wr.w).toBeLessThanOrEqual(r.fb.w+1);expect(r.wr.h).toBeLessThanOrEqual(r.fb.h+1);
});

test('device frames: portrait frame keeps its aspect, scales to fit and switches the profile',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const r=await page.evaluate(async()=>{
    const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;
    S._frameBtns.portrait.click();await new Promise(r=>setTimeout(r,300));
    const fb=S._fbox.getBoundingClientRect(),stg=S._stage.getBoundingClientRect();
    return{ratio:fb.width/fb.height,fits:fb.height<=stg.height+1&&fb.width<=stg.width+1,prof:S._card._profile,vp:S._card._rocVp,scale:S._scale};
  });
  expect(Math.abs(r.ratio-800/1280)).toBeLessThan(0.01);
  expect(r.fits).toBe(true);expect(r.prof).toBe('portrait');expect(r.vp).toEqual({w:800,h:1280});expect(r.scale).toBeLessThan(1);
});

test('a real mouse drag on the scaled canvas moves the zone in the studio config and the inspector',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(async()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;S._setFrame('landscape');await new Promise(r=>setTimeout(r,300));});
  const z=await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;const b=S._card.shadowRoot.querySelector('.zone').getBoundingClientRect();const c=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2,cw:c.width,ch:c.height};});
  await page.mouse.move(z.x,z.y);await page.mouse.down();
  for(let i=1;i<=10;i++)await page.mouse.move(z.x+z.cw*0.2*i/10,z.y+z.ch*0.1*i/10);
  await page.mouse.up();await page.waitForTimeout(200);
  const r=await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;
    const p=S._propsPane.querySelector('.pf-field[data-key="left"] input');const pl=p&&p.value;   // the Properties form follows the drag
    return{pl,top:parseFloat(S.work.rooms[0].zones[0].top),left:parseFloat(S.work.rooms[0].zones[0].left),w:S.work.rooms[0].zones[0].left,dirty:S._dirty(),studio:S.work._roc_studio,undo:S.undoStack.length};});
  expect(r.left).toBeGreaterThan(36);expect(r.left).toBeLessThan(44);   // +20 % of the width, scale-independent
  expect(r.top).toBeGreaterThan(26);expect(r.top).toBeLessThan(34);
  expect(r.dirty).toBe(true);expect(r.studio).toBeUndefined();expect(r.undo).toBe(1);
  expect(r.pl).toBe(r.w);
});

test('Escape guards unsaved changes; Escape closes the guard first; Discard closes',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;S._commit(Object.assign(JSON.parse(JSON.stringify(S.work)),{aspect_ratio:'4/3'}),'test');});
  await page.keyboard.press('Escape');
  const g=await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;return{open:!!document.querySelector('dialog.roc-studio[open]'),guard:!!S._sr.querySelector('.layer [data-act="discard"]')};});
  expect(g).toEqual({open:true,guard:true});
  await page.keyboard.press('Escape');               // Escape closes the guard first
  expect(await page.evaluate(()=>!!customElements.get('room-overlay-card')._rocStudio.Studio.current._sr.querySelector('.layer'))).toBe(false);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>customElements.get('room-overlay-card')._rocStudio.Studio.current._sr.querySelector('.layer [data-act="discard"]').click());
  expect(await page.evaluate(()=>!!document.querySelector('dialog.roc-studio'))).toBe(false);
});

test('editor path: Apply hands the edit to the HA editor and closes',async({page})=>{
  await page.goto(base+'/?editor=1');await ready(page);
  await page.waitForFunction(()=>window.__h.editor&&window.__h.editor.querySelector('#roc-studio'));
  await page.evaluate(()=>{window.__fired=[];window.__h.editor.addEventListener('config-changed',e=>window.__fired.push(e.detail.config));window.__h.editor.querySelector('#roc-studio').click();});
  await studio(page);
  // the room's Properties form (nothing selected); Playwright pierces the studio's shadow root
  const sel='dialog.roc-studio >> .pf-field[data-key="name"] input';
  await page.fill(sel,'Lounge');await page.press(sel,'Tab');
  await page.waitForTimeout(250);
  expect(await page.evaluate(()=>window.__fired.length)).toBe(0);
  await page.keyboard.press('Control+s');            // Ctrl+S = the primary action (Apply & close)
  await page.waitForFunction(()=>!document.querySelector('dialog.roc-studio'));
  const r=await page.evaluate(()=>({n:window.__fired.length,name:window.__fired[0]&&window.__fired[0].rooms[0].name,ed:window.__h.editor._config.rooms[0].name}));
  expect(r).toEqual({n:1,name:'Lounge',ed:'Lounge'});
});

test('phone: canvas full width, inspector is a bottom sheet behind a toggle',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const vis=()=>page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;const r=S._insp.getBoundingClientRect();const c=S._stage.getBoundingClientRect();return{inspTop:r.top,vh:innerHeight,stageW:c.width,vw:innerWidth};});
  const a=await vis();
  expect(a.inspTop).toBeGreaterThanOrEqual(a.vh-1);    // off screen
  expect(a.stageW).toBeGreaterThan(a.vw-2);
  await page.evaluate(()=>customElements.get('room-overlay-card')._rocStudio.Studio.current._inToggle.click());
  await page.waitForTimeout(400);
  const b=await vis();
  expect(b.inspTop).toBeLessThan(b.vh*0.5);
});

test('a missing studio file gives a clear message instead of failing silently',async({page})=>{
  await page.route('**/room-overlay-card-studio.js*',r=>r.fulfill({status:404,body:'x'}));
  await page.goto(base+'/');await ready(page);
  await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.tm-studio').click());
  await page.waitForFunction(()=>/not found/.test(window.__h.card.shadowRoot.querySelector('.tm-studio').textContent));
  expect(await page.evaluate(()=>!!document.querySelector('dialog.roc-studio'))).toBe(false);
});

// ---- Phase 3 (v6.42.0) -------------------------------------------------------------------------
const CUR='customElements.get("room-overlay-card")._rocStudio.Studio.current';
async function centreOf(page,sel){return page.evaluate(([C,sel])=>{const S=eval(C);const r=S._card.shadowRoot.querySelector(sel).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};},[CUR,sel]);}
async function contentRect(page){return page.evaluate(C=>{const S=eval(C);const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return{l:r.left,t:r.top,w:r.width,h:r.height};},CUR);}

test('click on the canvas selects the element and opens it in the inspector; outline → canvas too',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const ic=await centreOf(page,'[data-ico="i1"]');
  await page.mouse.click(ic.x,ic.y);await page.waitForTimeout(500);
  const a=await page.evaluate(C=>{const S=eval(C);const f=S._propsPane.querySelector('.pf-field[data-key="id"] input');const r=f.getBoundingClientRect(),ir=S._insp.getBoundingClientRect();
    return{sel:S.sel,id:f.value,visible:r.top<ir.bottom&&r.bottom>ir.top,outline:[...S._olList.querySelectorAll('[aria-current="true"]')].map(x=>x.dataset.id)};},CUR);
  expect(a).toEqual({sel:{type:'icon',id:'i1'},id:'i1',visible:true,outline:['i1']});
  // a click on another element in the outline moves the selection on the canvas (7.6.0: the outline is the list)
  await page.click('dialog.roc-studio >> .ol-el[data-id="g1"]');await page.waitForTimeout(300);
  expect(await page.evaluate(C=>{const S=eval(C);return{sel:S.sel,cv:S._card._selectedTM&&S._card._selectedTM.id};},CUR)).toEqual({sel:{type:'gauge',id:'g1'},cv:'g1'});
});

test('Add → click places a new element where clicked; Add zone → drag draws its box',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const cr=await contentRect(page);
  await page.evaluate(C=>eval(C)._showAdd(),CUR);
  await page.click('dialog.roc-studio >> .addbtn[data-type="label"]');
  await page.mouse.click(cr.l+cr.w*0.25,cr.t+cr.h*0.45);await page.waitForTimeout(300);
  const a=await page.evaluate(C=>{const S=eval(C);const l=S.work.rooms[0].labels;return{sel:S.sel,l:l&&l.map(x=>[x.id,parseFloat(x.top),parseFloat(x.left)])};},CUR);
  expect(a.sel.type).toBe('label');expect(a.l.map(x=>x[0])).toContain(a.sel.id);
  const nl=a.l.find(x=>x[0]===a.sel.id);a.l[1]=nl;
  expect(Math.abs(a.l[1][1]-45)).toBeLessThan(0.6);expect(Math.abs(a.l[1][2]-25)).toBeLessThan(0.6);
  await page.evaluate(C=>eval(C).add('zone'),CUR);
  await page.mouse.move(cr.l+cr.w*0.6,cr.t+cr.h*0.5);await page.mouse.down();
  await page.mouse.move(cr.l+cr.w*0.75,cr.t+cr.h*0.7,{steps:6});await page.mouse.up();await page.waitForTimeout(300);
  const z=await page.evaluate(C=>{const S=eval(C);return S.work.rooms[0].zones.slice(-1)[0];},CUR);
  expect(Math.abs(parseFloat(z.width)-15)).toBeLessThan(0.6);expect(Math.abs(parseFloat(z.height)-20)).toBeLessThan(0.6);
  expect(await page.evaluate(C=>eval(C)._card._selectedTM.id,CUR)).toBe(z.id);
});

test('8.1.0: Add → Weather window: a click on a blind takes over its box; the entity is filled in',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{const S=eval(C);window.__h.hass.states['weather.home']={entity_id:'weather.home',state:'sunny',attributes:{}};
    const c=JSON.parse(JSON.stringify(S.work));c.rooms[0].blinds=[{id:'bl',top:'20%',left:'40%',width:'22%',height:'30%',entity:'cover.x'}];S._commit(c,'studio');},CUR);
  await page.waitForTimeout(400);
  const cr=await contentRect(page);
  await page.evaluate(C=>eval(C)._showAdd(),CUR);
  await page.click('dialog.roc-studio >> .addbtn[data-type="weather_window"]');
  await page.mouse.click(cr.l+cr.w*0.5,cr.t+cr.h*0.35);await page.waitForTimeout(400);
  const r=await page.evaluate(C=>{const S=eval(C),e=S.work.rooms[0].elements.slice(-1)[0];return{e,sel:S.sel,on:!!S._card.shadowRoot.querySelector('.content room-weather-window')};},CUR);
  expect(r.e.card).toEqual({type:'custom:room-weather-window',entity:'weather.home'});
  expect([r.e.top,r.e.left,r.e.width,r.e.height]).toEqual(['20%','40%','22%','30%']);
  expect(r.sel).toEqual({type:'element',id:r.e.id});expect(r.on).toBe(true);
  // the handles and the grip of an embedded card keep their size: they used to cover the whole card
  const hs=await page.evaluate(C=>[...eval(C)._card.shadowRoot.querySelectorAll('.elcont .roc-rh')].filter(h=>h.style.display!=='none').map(h=>[h.offsetWidth,h.offsetHeight]),CUR);
  expect(hs.length).toBeGreaterThan(4);for(const h of hs){expect(h[0]).toBeLessThanOrEqual(28);expect(h[1]).toBeLessThanOrEqual(12);}
});

const wiSetup=page=>page.evaluate(C=>{const S=eval(C),H=window.__h.hass;
  Object.assign(H.states,{'weather.home':{entity_id:'weather.home',state:'partlycloudy',attributes:{cloud_coverage:40}},'sun.sun':{entity_id:'sun.sun',state:'above_horizon',attributes:{elevation:30}}});
  const c=JSON.parse(JSON.stringify(S.work)),r=c.rooms[0];r.blinds=[{id:'bl',top:'20%',left:'40%',width:'22%',height:'30%',entity:'cover.x'}];
  r.elements=[{id:'win',top:'20%',left:'40%',width:'22%',height:'30%',card:{type:'custom:room-weather-window',entity:'weather.home'}}];
  r.filter_conditions=[{condition:{entity:'light.x',state:'on'},filter:'brightness(2.6)'},{condition:{entity:'sun.sun',state:'above_horizon'},filter:'brightness(1.7) contrast(1.1)'},{filter:'brightness(0.6) sepia(0.3)'}];
  S._commit(c,'studio');S.setHass(Object.assign({},H));},CUR);
const fcOf=page=>page.evaluate(C=>eval(C).work.rooms[0].filter_conditions,CUR);
const baseF=page=>page.evaluate(C=>eval(C)._card._baseEl.style.filter,CUR);

test('8.2.0: the daylight form takes over the sun filters, its sliders keep what they do not know, off writes them back',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);await wiSetup(page);await page.waitForTimeout(300);
  const before=await fcOf(page);
  await page.evaluate(C=>eval(C).selectCard('image'),CUR);
  await page.click('dialog.roc-studio >> [data-act="daylight"]');
  expect(await fcOf(page)).toEqual([before[0],{daylight:'weather.home',cover:'cover.x',night:'brightness(0.6) sepia(0.3)',day:'brightness(1.7) contrast(1.1)'}]);
  // a slider: the canvas goes to that light with the lamps out; one change, one undo step
  const sl=page.locator('dialog.roc-studio >> [data-day-of="day"] input[type="range"]').first();
  await sl.evaluate(e=>{e.value='2.2';e.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.waitForTimeout(100);
  expect((await fcOf(page))[1].day).toBe('brightness(1.7) contrast(1.1)');
  await sl.evaluate(e=>e.dispatchEvent(new Event('change',{bubbles:true})));await page.waitForTimeout(300);
  expect((await fcOf(page))[1].day).toBe('brightness(2.2) contrast(1.1)');
  expect(await baseF(page)).toMatch(/^brightness\(2\.2\) contrast\(1\.1\)/);
  await page.click('dialog.roc-studio >> [data-act="show-night"]');await page.waitForTimeout(200);
  expect(await baseF(page)).toMatch(/^brightness\(0\.6\)/);
  await page.evaluate(C=>eval(C).undo(),CUR);
  expect((await fcOf(page))[1].day).toBe('brightness(1.7) contrast(1.1)');
  await page.click('dialog.roc-studio >> [data-act="daylight"]');
  expect(await fcOf(page)).toEqual(before);
});
test('8.2.0: What if changes the canvas only — not the config, the forms or Home Assistant',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);await wiSetup(page);
  await page.evaluate(C=>{window.calls=0;window.__h.hass.callService=()=>{window.calls++;};},CUR);
  const work=await page.evaluate(C=>JSON.stringify(eval(C).work),CUR);
  const see=()=>page.evaluate(C=>{const S=eval(C),h=S._card._hass.states;return{sun:h['sun.sun'].state,wx:h['weather.home'].state,cc:h['weather.home'].attributes.cloud_coverage,pos:h['cover.x'].attributes.current_position,cov:h['cover.x'].state,light:h['light.x'].state,win:S._card._cardEls.win.hass.states['weather.home'].state};},CUR);
  const real=await see();
  await page.click('dialog.roc-studio >> [data-act="whatif"]');
  await page.click('dialog.roc-studio >> [data-wi="sun:night"]');await page.click('dialog.roc-studio >> [data-wi="blind:closed"]');await page.click('dialog.roc-studio >> [data-wi="light:off"]');
  await page.selectOption('dialog.roc-studio >> select[data-wi="weather"]','sunny');await page.waitForTimeout(150);
  expect(await see()).toEqual({sun:'below_horizon',wx:'clear-night',cc:undefined,pos:0,cov:'closed',light:'off',win:'clear-night'});
  expect(await baseF(page)).toBe('brightness(0.6) sepia(0.3)');
  await expect(page.locator('dialog.roc-studio >> [data-act="whatif"]')).toHaveText(/night.*closed.*off/);
  // it stays through a config change and a new state from Home Assistant
  await page.evaluate(C=>{const S=eval(C);S.setHass(Object.assign({},window.__h.hass));},CUR);
  expect((await see()).sun).toBe('below_horizon');
  expect(await page.evaluate(C=>[JSON.stringify(eval(C).work),eval(C).hass.states['sun.sun'].state,window.__h.hass.states['cover.x'].attributes.current_position,window.calls],CUR)).toEqual([work,'above_horizon',60,0]);
  await page.click('dialog.roc-studio >> [data-wi="reset"]');
  expect(await see()).toEqual(real);
});

test('snap guides: a dragged icon snaps its centre to another element\'s edge',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const cr=await contentRect(page);
  const z=await page.evaluate(C=>{const S=eval(C);const r=S._card.shadowRoot.querySelector('[data-z="z1"]').getBoundingClientRect();return{right:r.right};},CUR);
  const ic=await centreOf(page,'[data-ico="i1"]');
  // aim the icon's centre 0.3 % of the width right of the zone's right edge
  const tx=z.right+cr.w*0.003;
  await page.mouse.move(ic.x,ic.y);await page.mouse.down();
  await page.mouse.move((ic.x+tx)/2,ic.y-20,{steps:4});await page.mouse.move(tx,ic.y-40,{steps:4});
  const guide=await page.evaluate(C=>{const S=eval(C);const g=S._card._gdV;return g&&g.style.display;},CUR);
  await page.mouse.up();await page.waitForTimeout(200);
  const after=await centreOf(page,'[data-ico="i1"]');
  expect(guide).toBe('block');
  expect(Math.abs(after.x-z.right)/cr.w*100).toBeLessThan(0.15);
});

test('arrow keys typed in an inspector field do not move the selected element; embedded cards move by their grip',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const ic=await centreOf(page,'[data-ico="i1"]');
  await page.mouse.click(ic.x,ic.y);await page.waitForTimeout(300);
  const before=await page.evaluate(C=>eval(C).work.rooms[0].icons[0].top,CUR);
  await page.click('dialog.roc-studio >> .pf-field[data-key="id"] input');
  await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.waitForTimeout(400);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].icons[0].top,CUR)).toBe(before);
  // the embedded card: select, then drag the grip
  const el=await centreOf(page,'[data-el="e1"]');
  await page.mouse.click(el.x,el.y);await page.waitForTimeout(300);
  const g=await page.evaluate(C=>{const S=eval(C);const gr=S._card.shadowRoot.querySelector('[data-el="e1"] .roc-grip');const r=gr.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,shown:getComputedStyle(gr).display};},CUR);
  expect(g.shown).toBe('block');
  const cr=await contentRect(page);
  await page.mouse.move(g.x,g.y);await page.mouse.down();await page.mouse.move(g.x+cr.w*0.1,g.y,{steps:6});await page.mouse.up();await page.waitForTimeout(300);
  const left=await page.evaluate(C=>parseFloat(eval(C).work.rooms[0].elements[0].left),CUR);
  expect(left).toBeGreaterThan(13);expect(left).toBeLessThan(17);
});

// ---- Phase 3b (v6.43.0) ------------------------------------------------------------------------
test('Shift-click builds a multi-selection; dragging one moves them all; align and distribute',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(async C=>{const S=eval(C);S._setFrame('landscape');await new Promise(r=>setTimeout(r,300));},CUR);
  const z=await centreOf(page,'[data-z="z1"]'),i=await centreOf(page,'[data-ico="i1"]'),g=await centreOf(page,'[data-gauge="g1"]');
  await page.mouse.click(z.x,z.y);
  await page.keyboard.down('Shift');await page.mouse.click(i.x,i.y);await page.mouse.click(g.x,g.y);await page.keyboard.up('Shift');
  await page.waitForTimeout(200);
  const a=await page.evaluate(C=>{const S=eval(C);return{set:S._selSet().map(x=>x.id),chip:S._selBar.querySelector('.chip').textContent,aligns:!!S._selBar.querySelector('[data-act="al-left"]'),dist:!!S._selBar.querySelector('[data-act="dist-h"]'),
    marked:S._card._rocMarked.length};},CUR);
  expect(a.set.sort()).toEqual(['g1','i1','z1']);expect(a.chip).toBe('3 selected');expect(a.aligns&&a.dist).toBe(true);expect(a.marked).toBe(2);
  // drag the zone: the icon and the gauge follow by the same amount
  const before=await page.evaluate(C=>{const S=eval(C);const r=S.work.rooms[0];return{z:parseFloat(r.zones[0].left),i:parseFloat(r.icons[0].left),g:parseFloat(r.gauges[0].left)};},CUR);
  const cr=await contentRect(page);
  await page.mouse.move(z.x,z.y);await page.mouse.down();await page.mouse.move(z.x+cr.w*0.05,z.y,{steps:6});await page.mouse.up();await page.waitForTimeout(300);
  const after=await page.evaluate(C=>{const S=eval(C);const r=S.work.rooms[0];return{z:parseFloat(r.zones[0].left),i:parseFloat(r.icons[0].left),g:parseFloat(r.gauges[0].left),set:S._selSet().length};},CUR);
  const dz=after.z-before.z;
  expect(dz).toBeGreaterThan(3);
  expect(Math.abs((after.i-before.i)-dz)).toBeLessThan(0.11);expect(Math.abs((after.g-before.g)-dz)).toBeLessThan(0.11);
  expect(after.set).toBe(3);
  // align the top edges, measured on screen
  await page.evaluate(C=>{const S=eval(C);S._selBar.querySelector('[data-act="al-top"]').click();},CUR);await page.waitForTimeout(300);
  const tops=await page.evaluate(C=>{const S=eval(C);return['[data-z="z1"]','[data-ico="i1"]','[data-gauge="g1"]'].map(q=>S._card.shadowRoot.querySelector(q).getBoundingClientRect().top);},CUR);
  expect(Math.max(...tops)-Math.min(...tops)).toBeLessThan(cr.h*0.002+1);
  // distribute horizontally: equal gaps between the three boxes
  await page.evaluate(C=>{const S=eval(C);S._selBar.querySelector('[data-act="dist-h"]').click();},CUR);await page.waitForTimeout(300);
  const gaps=await page.evaluate(C=>{const S=eval(C);const b=['[data-z="z1"]','[data-ico="i1"]','[data-gauge="g1"]'].map(q=>S._card.shadowRoot.querySelector(q).getBoundingClientRect()).sort((p,q)=>p.left-q.left);return[b[1].left-b[0].right,b[2].left-b[1].right];},CUR);
  expect(Math.abs(gaps[0]-gaps[1])).toBeLessThan(cr.w*0.002+1);
  // one undo per operation
  const u=await page.evaluate(C=>eval(C).undoStack.length,CUR);
  await page.keyboard.press('Control+z');
  expect(await page.evaluate(C=>eval(C).undoStack.length,CUR)).toBe(u-1);
});

test('hide and lock a layer on the canvas; Ctrl+A skips them',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.click('dialog.roc-studio >> [data-act="hide-icon"]');
  const h=await page.evaluate(C=>{const S=eval(C);const e=S._card.shadowRoot.querySelector('[data-ico="i1"]');return{disp:getComputedStyle(e).display,cfg:S.work.rooms[0].icons.length,dirty:S._dirty()};},CUR);
  expect(h).toEqual({disp:'none',cfg:1,dirty:false});           // view only — nothing changes in the config
  await page.click('dialog.roc-studio >> [data-act="lock-zone"]');
  const z=await centreOf(page,'[data-z="z1"]');
  await page.mouse.click(z.x,z.y);await page.waitForTimeout(200);
  expect(await page.evaluate(C=>{const S=eval(C);return S.sel&&S.sel.id;},CUR)).not.toBe('z1');
  await page.evaluate(C=>eval(C)._dlg.focus(),CUR);
  await page.keyboard.press('Control+a');
  const all=await page.evaluate(C=>eval(C)._selSet().map(x=>x.type),CUR);
  expect(all).not.toContain('icon');expect(all).not.toContain('zone');expect(all).toContain('gauge');
  // survives a canvas re-render (room switch and back)
  await page.evaluate(C=>{const S=eval(C);S._setRoom(1,false,'toolbar');S._setRoom(0,false,'toolbar');},CUR);
  expect(await page.evaluate(C=>{const S=eval(C);return getComputedStyle(S._card.shadowRoot.querySelector('[data-ico="i1"]')).display;},CUR)).toBe('none');
});

test('duplicate, copy / paste and delete a room from the outline',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.click('dialog.roc-studio >> [data-act="room-dup"]');
  const a=await page.evaluate(C=>{const S=eval(C);return{rooms:S.work.rooms.map(r=>[r.id,r.name]),idx:S.roomIdx,zones:(S.work.rooms[1].zones||[]).length};},CUR);
  expect(a.rooms.map(r=>r[0])).toEqual(['a','a_2','b']);expect(a.rooms[1][1]).toBe('Living (copy)');expect(a.idx).toBe(1);expect(a.zones).toBe(1);
  await page.click('dialog.roc-studio >> [data-act="room-copy"]');
  await page.click('dialog.roc-studio >> [data-act="room-paste"]');
  expect(await page.evaluate(C=>eval(C).work.rooms.map(r=>r.id),CUR)).toEqual(['a','a_2','b','a_3']);
  await page.click('dialog.roc-studio >> [data-act="room-del"]');
  await page.click('dialog.roc-studio >> [data-act="room-del-ok"]');
  expect(await page.evaluate(C=>eval(C).work.rooms.map(r=>r.id),CUR)).toEqual(['a','a_2','b']);
});

test('gauges and blinds can be clicked and resized on the canvas (they ignore the pointer outside Edit mode)',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const bl=await centreOf(page,'[data-gauge="__bl_b1"]');
  await page.mouse.click(bl.x,bl.y);await page.waitForTimeout(200);
  expect(await page.evaluate(C=>eval(C).sel,CUR)).toEqual({type:'blind',id:'b1'});
  const h=await page.evaluate(C=>{const S=eval(C);const hs=[...S._card.shadowRoot.querySelectorAll('[data-gauge="__bl_b1"] .roc-rh')].map(x=>x.getBoundingClientRect());const se=hs.reduce((a,b)=>b.right+b.bottom>a.right+a.bottom?b:a);return{x:se.left+se.width/2,y:se.top+se.height/2};},CUR);
  const cr=await contentRect(page);
  const w0=await page.evaluate(C=>parseFloat(eval(C).work.rooms[0].blinds[0].width),CUR);
  await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(h.x+cr.w*0.05,h.y+cr.h*0.05,{steps:5});await page.mouse.up();await page.waitForTimeout(300);
  const w1=await page.evaluate(C=>parseFloat(eval(C).work.rooms[0].blinds[0].width),CUR);
  expect(w1-w0).toBeGreaterThan(3);
});

// ---- room switch (v6.43.0 fix) -----------------------------------------------------------------
test('wheel room switch: the old room does not linger and the slide is never cut short (slow embedded cards)',async({page})=>{
  await page.goto(base+'/switch');
  await page.waitForFunction(()=>window.__card&&window.__card._rendered);await page.waitForTimeout(600);
  const r=await page.evaluate(async()=>{
    window.__heavy=150;const c=window.__card;const made0=window.__made;
    const out=[];let run=true;const t0=performance.now();
    (function f(){const cs=[...c.shadowRoot.querySelectorAll('.wrap > .content')];
      const g=cs.find(x=>x.style.zIndex==='600'),n=cs.find(x=>x.style.zIndex!=='600');
      const tx=e=>{if(!e)return null;const t=getComputedStyle(e).transform;return t==='none'?0:new DOMMatrix(t).m41;};
      out.push({t:performance.now()-t0,g:tx(g),n:tx(n)});if(run)requestAnimationFrame(f);})();
    const wr=c.shadowRoot.querySelector('.wrap').getBoundingClientRect();
    c.shadowRoot.querySelector('.wrap').dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true,composed:true,clientX:wr.left+50,clientY:wr.top+50}));
    await new Promise(r=>setTimeout(r,1000));run=false;
    return{out,room:c._roomIdx,made:window.__made-made0,w:wr.width};
  });
  expect(r.room).toBe(1);
  // embedded cards are built once for the new room — the ghost no longer builds a second copy
  expect(r.made).toBe(1);
  // the slide is already well under way at the first frame after the slow card blocked the page
  const firstMoved=r.out.find(x=>x.n!==null&&x.n<r.w*0.98);
  expect(firstMoved.t).toBeLessThan(280);
  // the ghost never disappears before the new room has arrived
  const cut=r.out.find(x=>x.g===null&&x.n!==null&&Math.abs(x.n)>1);
  expect(cut).toBeUndefined();
});

// ---- Phase 4a (v6.44.0): the Properties form -----------------------------------------------------
const PF='dialog.roc-studio >> .props';
test('Properties: a canvas click shows the element\'s form; a typed value moves it on the canvas; Tab keeps the form',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const ic=await centreOf(page,'[data-ico="i1"]');
  await page.mouse.click(ic.x,ic.y);await page.waitForTimeout(200);
  const a=await page.evaluate(C=>{const S=eval(C);return{title:S._propsPane.querySelector('.pf-title').textContent,shown:!S._propsPane.hidden};},CUR);
  expect(a).toEqual({title:'i1',shown:true});
  await page.evaluate(C=>{window.__form=eval(C)._propsPane.firstChild;},CUR);
  await page.fill(PF+' .pf-field[data-key="top"] input','30%');await page.keyboard.press('Tab');await page.waitForTimeout(300);
  const b=await page.evaluate(C=>{const S=eval(C);const ae=S._sr.activeElement;const f=ae&&ae.closest('.pf-field');
    return{top:S.work.rooms[0].icons[0].top,same:S._propsPane.firstChild===window.__form,focus:f&&f.dataset.key};},CUR);
  expect(b).toEqual({top:'30%',same:true,focus:'left'});
  const after=await centreOf(page,'[data-ico="i1"]'),cr=await contentRect(page);
  expect(after.y).toBeLessThan(ic.y-cr.h*0.2);                     // 60 % → 30 %: it moved up on the canvas
  await page.keyboard.press('Control+z');await page.waitForTimeout(200);
  // Ctrl+Z in a field with nothing typed = the studio's undo; the form follows, the focus stays put
  expect(await page.evaluate(C=>{const S=eval(C);const ae=S._sr.activeElement;return[S.work.rooms[0].icons[0].top,S._propsPane.querySelector('.pf-field[data-key="top"] input').value,ae&&ae.closest('.pf-field')&&ae.closest('.pf-field').dataset.key];},CUR)).toEqual(['60%','60%','left']);
});

test('entity picker: type to search, arrows + Enter pick; Escape closes the list, then leaves the field, then clears the selection',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>eval(C)._select('gauge','g1','outline'),CUR);
  const ent=PF+' .pf-field[data-key="entity"] input';
  await page.click(ent);await page.fill(ent,'cov');await page.waitForTimeout(100);
  const l=await page.evaluate(C=>{const S=eval(C);const list=S._propsPane.querySelector('.pf-field[data-key="entity"] .rs-list');const r=list.getBoundingClientRect(),ir=S._insp.getBoundingClientRect();
    return{shown:r.height>20,inside:r.left>=ir.left-1&&r.right<=ir.right+1,rows:[...list.querySelectorAll('.o-sub')].map(x=>x.textContent)};},CUR);
  expect(l).toEqual({shown:true,inside:true,rows:['cover.x']});
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].gauges[0].entity,CUR)).toBe('cover.x');
  await page.fill(ent,'la');await page.waitForTimeout(100);
  await page.keyboard.press('Escape');
  const e1=await page.evaluate(C=>{const S=eval(C);return{open:!!S._sr.querySelector('.rs-pick.open'),sel:S.sel&&S.sel.id,focus:!!(S._sr.activeElement&&S._sr.activeElement.closest('.pf-field'))};},CUR);
  expect(e1).toEqual({open:false,sel:'g1',focus:true});
  await page.keyboard.press('Escape');
  expect(await page.evaluate(C=>{const S=eval(C);return{sel:S.sel&&S.sel.id,focus:!!(S._sr.activeElement&&S._sr.activeElement.closest('.pf-field'))};},CUR)).toEqual({sel:'g1',focus:false});
  await page.keyboard.press('Escape');
  expect(await page.evaluate(C=>{const S=eval(C);return{sel:S.sel,dlg:!!document.querySelector('dialog.roc-studio')};},CUR)).toEqual({sel:null,dlg:true});
});

test('icon picker searches Home Assistant\'s own icon list; the action builder writes a valid action',async({page})=>{
  let hits=0;
  await page.route('**/static/mdi/iconList.json',r=>{hits++;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{name:'lamp',keywords:['light']},{name:'sofa',keywords:['couch']},{name:'sofa-outline',keywords:['couch']}])});});
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>eval(C)._select('icon','i1','outline'),CUR);
  await page.click(PF+' details[data-sec="look"] > summary'); // 7.7.0: the icon is the element's look
  const ii=PF+' .pf-field[data-key="icon"] input';
  await page.click(ii);await page.fill(ii,'couch');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>[...eval(C)._propsPane.querySelectorAll('.pf-field[data-key="icon"] .rs-opt .o-main')].map(x=>x.textContent),CUR)).toEqual(['mdi:sofa','mdi:sofa-outline']);
  await page.click(PF+' .pf-field[data-key="icon"] .rs-opt >> nth=1');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].icons[0].icon,CUR)).toBe('mdi:sofa-outline');
  expect(hits).toBe(1);
  await page.click(PF+' details[data-sec="actions"] > summary');
  await page.selectOption(PF+' .pf-field[data-key="tap_action"] select >> nth=0','toggle');
  const ent=PF+' .pf-field[data-key="tap_action"] .pf-actbody input';
  await page.fill(ent,'light.x');await page.keyboard.press('Tab');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].icons[0].tap_action,CUR)).toEqual({action:'toggle',entity:'light.x'});
});

test('validation is pinned: the field says what is wrong and the element is ringed on the canvas',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{const S=eval(C);const c=JSON.parse(JSON.stringify(S.work));c.rooms[0].zones[0].width='wide';S._commit(c,'test');S._select('zone','z1','outline');},CUR);
  await page.waitForTimeout(400);
  const r=await page.evaluate(C=>{const S=eval(C);const f=S._propsPane.querySelector('.pf-field[data-key="width"]');const m=f.querySelector('.pf-msg.v');
    return{msg:m&&m.textContent,visible:!!m&&m.getBoundingClientRect().height>0,dot:!!S._olList.querySelector('[data-id="z1"] .vd.error'),ring:getComputedStyle(S._card.shadowRoot.querySelector('[data-z="z1"]')).boxShadow};},CUR);
  expect(r.msg).toMatch(/expected len/);expect(r.visible).toBe(true);expect(r.dot).toBe(true);
  expect(r.ring).toContain('rgb(219, 68, 55)');
  await page.fill(PF+' .pf-field[data-key="width"] input','25%');await page.keyboard.press('Tab');await page.waitForTimeout(400);
  const r2=await page.evaluate(C=>{const S=eval(C);return{msg:!!S._propsPane.querySelector('.pf-field[data-key="width"] .pf-msg.v'),ring:getComputedStyle(S._card.shadowRoot.querySelector('[data-z="z1"]')).boxShadow};},CUR);
  expect(r2.msg).toBe(false);expect(r2.ring).not.toContain('rgb(219, 68, 55)');
});


// ---- Phase 4b (v6.45.0): sections, lists, card-level forms ---------------------------------------
test('sections: add one from a recipe, give it a tile with the entity picker, tag a zone, rename it — the tag follows',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.click('dialog.roc-studio >> .ol-cardbox [data-act="sec-add"]');
  await page.click('dialog.roc-studio >> .layer [data-recipe="media"]');await page.waitForTimeout(200);
  const a=await page.evaluate(C=>{const S=eval(C);return{sec:S.work.sections,title:S._propsPane.querySelector('.pf-title').textContent,cur:S._olCard.querySelector('[aria-current="true"]').dataset.card};},CUR);
  expect(a.sec).toEqual([{id:'media',title:'Media',icon:'mdi:cast',placement:'sheet-right',source:'auto',domain:'media_player'}]);
  expect(a.title).toBe('Media');expect(a.cur).toBe('section:media');
  await page.click(PF+' details[data-sec="content"] > summary');
  await page.click(PF+' .pf-field[data-key="tiles"] [data-act="add-item"]');await page.waitForTimeout(150);
  // the new row opens with the cursor in its first field
  expect(await page.evaluate(C=>{const S=eval(C);const ae=S._sr.activeElement;const it=ae&&ae.closest('.pf-item');return it&&it.dataset.nest+'/'+ae.closest('.pf-field').dataset.key;},CUR)).toBe('n:tiles[0]/id');
  const ent=PF+' .pf-field[data-key="tiles"] .pf-item .pf-field[data-key="entity"] input';
  await page.click(ent);await page.keyboard.type('lamp');await page.waitForTimeout(100);
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await page.waitForTimeout(150);
  await page.fill(PF+' .pf-field[data-key="tiles"] .pf-item .pf-field[data-key="name"] input','Lamp');await page.keyboard.press('Tab');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.sections[0].tiles,CUR)).toEqual([{entity:'light.x',name:'Lamp'}]);
  // tag the zone: its Section field suggests the section ids
  const z=await centreOf(page,'[data-z="z1"]');await page.mouse.click(z.x,z.y);await page.waitForTimeout(200);
  await page.click(PF+' details[data-sec="links"] > summary'); // 7.7.0: Links
  const sf=PF+' .pf-field[data-key="section"] input';
  expect(await page.evaluate(C=>[...eval(C)._propsPane.querySelectorAll('.pf-field[data-key="section"] datalist option')].map(o=>o.value),CUR)).toEqual(['media']);
  await page.fill(sf,'media');await page.keyboard.press('Tab');await page.waitForTimeout(150);
  // back to the section: the zone is listed in it; renaming takes the tag along
  await page.click('dialog.roc-studio >> .ol-cardbox [data-card="section:media"]');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>[...eval(C)._propsPane.querySelectorAll('[data-member]')].map(b=>b.dataset.member),CUR)).toEqual(['zone:z1']);
  await page.fill(PF+' .pf-idrow input','tv');await page.keyboard.press('Tab');await page.waitForTimeout(200);
  expect(await page.evaluate(C=>{const S=eval(C);return[S.work.sections[0].id,S.work.rooms[0].zones[0].section,S._olCard.querySelector('[aria-current="true"]').dataset.card];},CUR)).toEqual(['tv','tv','section:tv']);
  // a member chip jumps to the element
  await page.click(PF+' [data-member="zone:z1"]');await page.waitForTimeout(200);
  expect(await page.evaluate(C=>{const S=eval(C);return{sel:S.sel,cv:S._card._selectedTM&&S._card._selectedTM.id};},CUR)).toEqual({sel:{type:'zone',id:'z1'},cv:'z1'});
});

test('light pills as a list: a plain entity stays a string until it gets a name; Room strip, Behaviour and the canvas regions open their forms',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{const S=eval(C);const c=JSON.parse(JSON.stringify(S.work));c.rooms[0].light_controls={entities:['light.x']};
    const pl={rows:['auto','1fr'],place:{lights:{row:1},image:{row:2}}};c.layout={height:'container',portrait:pl,landscape:pl};S._commit(c,'test');},CUR);
  // 7.7.0: the light pills are a row of their own under "Around the image"
  await page.click('dialog.roc-studio >> [data-card="lights"]');await page.waitForTimeout(200);
  const lc=PF+' .pf-field[data-key="entities"]';
  await page.click(lc+' .pf-item > summary');
  await page.fill(lc+' .pf-item .pf-field[data-key="name"] input','Ceiling');await page.keyboard.press('Tab');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].light_controls.entities,CUR)).toEqual([{entity:'light.x',name:'Ceiling'}]);
  await page.fill(lc+' .pf-item .pf-field[data-key="name"] input','');await page.keyboard.press('Tab');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.rooms[0].light_controls.entities,CUR)).toEqual(['light.x']);
  await page.click('dialog.roc-studio >> .ol-cardbox [data-card="nav"]');await page.waitForTimeout(150);
  await page.selectOption(PF+' .pf-field[data-key="style"] select','tabs');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.nav,CUR)).toEqual({style:'tabs'});
  await page.click('dialog.roc-studio >> .ol-cardbox [data-card="behaviour"]');await page.waitForTimeout(150);
  await page.selectOption(PF+' .pf-field[data-key="follow_mode"] select','manual');await page.waitForTimeout(150);
  expect(await page.evaluate(C=>eval(C).work.follow_mode,CUR)).toBe('manual');
  await page.focus('dialog.roc-studio >> .ol-cardbox [data-card="behaviour"]');
  await page.keyboard.press('Escape'); // Escape leaves the form (in a field it would only leave the field)
  expect(await page.evaluate(C=>{const S=eval(C);return{cs:S.cardSel,title:S._propsPane.querySelector('.pf-title').textContent};},CUR)).toEqual({cs:null,title:'Living'});
  // a real click on the light pills' row on the canvas opens their form
  await page.waitForTimeout(300);
  const lr=await page.evaluate(C=>{const S=eval(C);const r=S._card.shadowRoot.querySelector('.roc-reg[data-reg="lights"]');if(!r)return null;const b=r.getBoundingClientRect();return{x:b.left+b.width-6,y:b.top+b.height/2,h:b.height,mode:S.mode};},CUR);
  expect(lr).not.toBeNull();
  await page.mouse.click(lr.x,lr.y);await page.waitForTimeout(200);
  expect(await page.evaluate(C=>{const S=eval(C);return S.cardSel&&S.cardSel.kind;},CUR)).toBe('lights');
});

// ---- Phase 4c (v6.46.0): the new-card wizard ----------------------------------------------------
test('wizard on an existing card: only the areas it lacks, a picture uploaded to Home Assistant, rooms added',async({page})=>{
  let uploads=0;
  await page.route('**/api/image/upload',r=>{uploads++;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({id:'up1'})});});
  await page.goto(base+'/');await ready(page);
  await page.evaluate(()=>{const h=window.__h.hass;
    h.areas={kitchen:{area_id:'kitchen',name:'Kitchen',icon:'mdi:stove',picture:null,aliases:[],floor_id:null},bathroom:{area_id:'bathroom',name:'Bathroom',icon:'mdi:shower',picture:null,aliases:['Bath'],floor_id:null}};
    h.floors={};h.devices={};h.entities={'light.x':{entity_id:'light.x',area_id:'bathroom'}};
    h.fetchWithAuth=(u,o)=>fetch(u,o);});
  await openFromCard(page);
  await page.click('dialog.roc-studio >> [data-act="wizard"]');
  const W='dialog.roc-studio >> .panel.wiz';
  const a=await page.evaluate(C=>{const S=eval(C);const p=S._sr.querySelector('.panel.wiz');return{steps:[...p.querySelectorAll('.wiz-step')].map(x=>x.dataset.step),areas:[...p.querySelectorAll('input[data-area]')].map(x=>x.dataset.area+':'+x.checked+':'+x.disabled)};},CUR);
  expect(a).toEqual({steps:['rooms','images','contents','review'],areas:['bathroom:true:false','kitchen:false:true']});
  await page.click(W+' [data-act="wiz-next"]');
  await page.setInputFiles(W+' .wiz-img input[type="file"]',{name:'bath.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});
  await page.waitForFunction(C=>{const S=eval(C);const i=S._sr.querySelector('.panel.wiz [data-act="wiz-image"]');return i&&i.value==='/api/image/serve/up1/original';},CUR);
  expect(uploads).toBe(1);
  await page.click(W+' [data-act="wiz-next"]');
  await page.click(W+' [data-act="wiz-next"]');
  await page.click(W+' [data-act="wiz-create"]');await page.waitForTimeout(300);
  const r=await page.evaluate(C=>{const S=eval(C);return{ids:S.work.rooms.map(x=>x.id),bath:S.work.rooms[2],cur:S.roomIdx,open:!!S._sr.querySelector('.panel.wiz'),undo:S.undoStack.length};},CUR);
  expect(r.ids).toEqual(['a','b','bathroom']);
  expect(r.bath).toEqual({id:'bathroom',name:'Bathroom',icon:'mdi:shower',area_match:['Bath'],base_image:'/api/image/serve/up1/original',light_controls:{entities:['light.x']}});
  expect(r.open).toBe(false);expect(r.undo).toBe(1);
});

test('screenshot: the Properties form (visual check, not an assertion)',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{const S=eval(C);const c=JSON.parse(JSON.stringify(S.work));c.rooms[0].gauges[0].height='tall';S._commit(c,'test');S._select('gauge','g1','outline');S._propsOpen.add('actions');S._syncProps(true);},CUR);
  await page.waitForTimeout(400);
  const ent=PF+' .pf-field[data-key="entity"] input';await page.click(ent);await page.fill(ent,'x');await page.waitForTimeout(150);
  if(process.env.ROC_SHOT)await page.screenshot({path:process.env.ROC_SHOT});
});

test('the content check measures touch targets on a phone and leads to the element (8.5.0)',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  const r=await page.evaluate(async()=>{
    const S=customElements.get('room-overlay-card')._rocStudio.Studio.current,c=JSON.parse(JSON.stringify(S.work)),o=(c.rooms||[]).find(r=>r&&r.base_image)||c;
    c.aspect_ratio='16/9';delete c.layout;
    o.zones=[{id:'tiny',top:'10%',left:'10%',width:'3%',height:'5%',tap_action:{action:'more-info',entity:'sun.sun'}},{id:'fine',top:'30%',left:'10%',width:'40%',height:'40%',tap_action:{action:'more-info',entity:'sun.sun'}}];
    S._commit(c,'studio');await new Promise(r=>setTimeout(r,300));
    await S._showCheck();
    const li=[...S._sr.querySelectorAll('[data-cc="small"] li')],names=li.map(x=>x.querySelector('b').textContent),px=li.map(x=>x.querySelector('.cc-t span').textContent);
    S._sr.querySelector('[data-cc="small"] [data-path]').click();
    return{names,px,sel:S.sel,left:S._app.querySelectorAll('room-overlay-card').length};
  });
  expect(r.names).toEqual(['tiny']);expect(r.px[0]).toMatch(/^1[0-9] × \d+ px$/);
  expect(r.sel.id).toBe('tiny');expect(r.left).toBe(1); // the hidden frame is gone
});

// 8.20.0: the film's light is a slider with the film on the canvas; the visible part is drawn on the photo
test('a projection screen: the light tried on the canvas, the visible part drawn by its corners',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(async C=>{
    const S=eval(C),c=JSON.parse(JSON.stringify(S.work));window.S=S;
    c.rooms[0].blinds=[{id:'pl',entity:'cover.pl',top:'20%',left:'30%',width:'30%',height:'40%',blind_type:'screen',film:{when:{entity:'media_player.p',state:'on'}}}];
    S._commit(c,'test');S._select('blind','pl','outline');S._propsOpen.add('look');S._propsOpen.add('n:film');S._syncProps(true);await new Promise(r=>setTimeout(r,300));
  },CUR);
  const look=()=>page.evaluate(()=>{const c=S._card.shadowRoot,x=c.querySelector('.roc-film-s');return{film:!!c.querySelector('.roc-film.on'),op:x&&x.style.getPropertyValue('--fl'),b:S._findItem('blind','pl').item,wi:S.wi,clip:!!S._cutS};});
  expect((await look()).film).toBe(false);                       // the projector is off
  await page.click(PF+' [data-act="film-try"]');await page.waitForTimeout(300);
  expect((await look()).film).toBe(true);expect((await look()).b.film.light).toBe(undefined);
  await page.evaluate(()=>{const r=S._propsPane.querySelector('.pf-range input');r.value='20';r.dispatchEvent(new Event('input'));});
  expect((await look()).op).toBe('0.2');expect((await look()).b.film.light).toBe(undefined); // tried, not written
  await page.evaluate(()=>S._propsPane.querySelector('.pf-range input').dispatchEvent(new Event('change')));await page.waitForTimeout(300);
  expect((await look()).b.film.light).toBe(20);
  expect(await page.evaluate(()=>getComputedStyle(S._card.shadowRoot.querySelector('.roc-film-s')).getPropertyValue('--fl'))).toBe('0.2');
  expect(await page.locator(PF+' .pf-field[data-key="slat_count"]').count()).toBe(0); // no slats on a screen
  // the corners
  await page.click(PF+' [data-act="clip-draw"]');await page.waitForTimeout(400);
  const pts=sel=>page.evaluate(s=>[...S._cutS.svg.querySelectorAll(s)].map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];}),sel);
  const drag=async(a,dx,dy)=>{await page.mouse.move(a[0],a[1]);await page.mouse.down();await page.mouse.move(a[0]+dx,a[1]+dy,{steps:4});await page.mouse.up();await page.waitForTimeout(350);};
  let v=await pts('.vx');expect(v.length).toBe(4);const h=v[2][1]-v[1][1];
  await drag(v[2],0,-h/2);
  expect((await look()).b.clip_path).toBe('polygon(0% 0%, 100% 0%, 100% 50%, 0% 100%)');
  await drag((await pts('.md'))[0],0,h/4);
  expect((await look()).b.clip_path).toBe('polygon(0% 0%, 50% 25%, 100% 0%, 100% 50%, 0% 100%)');
  await page.keyboard.press('Delete');await page.waitForTimeout(200);
  expect((await look()).b.clip_path).toBe('polygon(0% 0%, 100% 0%, 100% 50%, 0% 100%)');
  await page.keyboard.press('Control+z');await page.waitForTimeout(200);
  expect((await pts('.vx')).length).toBe(5);
  await page.locator('[data-act="clip-all"]').click();await page.waitForTimeout(200);
  expect((await look()).b.clip_path).toBe(undefined);
  await page.keyboard.press('Escape');await page.waitForTimeout(200);
  const e=await look();expect(e.clip).toBe(false);expect(e.wi).toEqual({film:'on'});
  expect(await page.evaluate(()=>S._fbox.style.transform)).toBe('');
});

// 8.24.0: a lit surface — added over a lamp, lit while its corners are set, its glow followed by the slider, and the strip's form
test('a lit surface on the photo: added with its corners, seen while it is set, and the strip has its bulb in the form',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);S.add('room_light');},CUR);await page.waitForTimeout(200);
  const c=await page.evaluate(()=>{const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[r.x,r.y,r.width,r.height];}),P=(x,y)=>[c[0]+c[2]*x,c[1]+c[3]*y];
  await page.mouse.move(...P(.4,.1));await page.mouse.down();await page.mouse.move(...P(.6,.2),{steps:4});await page.mouse.up();await page.waitForTimeout(700);
  const it=()=>page.evaluate(()=>(S.work.rooms?S.work.rooms[S.roomIdx]:S.work).elements.slice(-1)[0]),see=()=>page.evaluate(()=>{const e=S._card.shadowRoot.querySelector('.content room-light').shadowRoot;return[+e.querySelector('.s').style.opacity,+e.querySelector('g').style.opacity];});
  expect((await it()).card.type).toBe('custom:room-light');expect(await page.evaluate(()=>[S._cutS.quad,S.wi.lit])).toEqual([true,'on']);expect((await see())[0]).toBeGreaterThan(.8);
  const v=await page.evaluate(()=>[...S._cutS.svg.querySelectorAll('.vx')].map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];}));
  await page.mouse.move(...v[2]);await page.mouse.down();await page.mouse.move(v[2][0]-40,v[2][1],{steps:3});await page.mouse.up();await page.waitForTimeout(300);
  const e1=await it();expect(e1.card.corners.length).toBe(4);expect(e1.card.corners[2][0]).toBeLessThan(97);expect(e1.card.corners[1][0]).toBe(100);
  await page.evaluate(()=>S._clipEnd());await page.waitForTimeout(600);
  const g=await page.evaluate(()=>{const r=S._sr.querySelector('.pf-field[data-key="glow"] input[type=range]');r.value='100';r.dispatchEvent(new Event('input',{bubbles:true}));return S.wi&&S.wi.lit;});expect(g).toBe('on');expect((await see())[1]).toBeGreaterThan(.6);
  await page.evaluate(()=>{const r=S._sr.querySelector('.pf-field[data-key="glow"] input[type=range]');r.dispatchEvent(new Event('change',{bubbles:true}));});expect((await it()).card.glow).toBe(100);
  await page.evaluate(()=>S.selectCard('lights'));await page.waitForTimeout(200);expect(await page.evaluate(()=>['all','adaptive','hold','warmth','presets','moods'].map(k=>!!S._sr.querySelector('[data-key="'+k+'"]')))).toEqual([true,true,true,true,true,true]);
});
// 8.28.0: a water heater — drawn over the boiler, filled in from the water panel, shown heating, its thermometer followed by the slider
test('a water heater on the photo: added with what the water panel knows, tried while it heats, and its form',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);S.work.sections=[{id:'water',title:'W',water:{heater:{entity:'water_heater.b',heating:'binary_sensor.h',ready:'sensor.r'}}}];S.add('water_heater');},CUR);await page.waitForTimeout(200);
  const c=await page.evaluate(()=>{const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[r.x,r.y,r.width,r.height];}),P=(x,y)=>[c[0]+c[2]*x,c[1]+c[3]*y];
  await page.mouse.move(...P(.3,.1));await page.mouse.down();await page.mouse.move(...P(.4,.4),{steps:4});await page.mouse.up();await page.waitForTimeout(700);
  const it=()=>page.evaluate(()=>(S.work.rooms?S.work.rooms[S.roomIdx]:S.work).elements.slice(-1)[0]),o=()=>page.evaluate(()=>S._card.shadowRoot.querySelector('.content room-water-heater')._o);
  expect((await it()).card).toEqual({type:'custom:room-water-heater',entity:'water_heater.b',heating:'binary_sensor.h',ready:'sensor.r'});
  expect(await page.evaluate(()=>[S._cutS.key,S.wi.heat])).toEqual(['corners','on']);await page.evaluate(()=>S._clipEnd()); // 8.30.0: it is fitted right away
  await page.evaluate(()=>S._sr.querySelector('[data-act="heat-try"]').click());await page.waitForTimeout(200);expect(await o()).toMatchObject({on:true,na:false,el:true,hp:false});
  const pick=(k,v)=>page.evaluate(([k,v])=>{const s=S._sr.querySelector('.pf-field[data-key="'+k+'"] select');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));},[k,v]);
  expect(await page.evaluate(()=>!!S._sr.querySelector('.pf-field[data-key="fan"]'))).toBe(false);await pick('heat_pump','1');await page.waitForTimeout(200);expect((await it()).card.heat_pump).toBe(true);expect((await o()).hp).toBe(true);
  await pick('dial','1');await page.waitForTimeout(200);expect((await it()).card.dial).toEqual([118,16,12]);
  const r=await page.evaluate(()=>{const r=S._sr.querySelector('.pf-field[data-key="dial"] input[type=range]');r.value='90';r.dispatchEvent(new Event('input',{bubbles:true}));const e=S._card.shadowRoot.querySelector('.content room-water-heater')._cfg.dial[0];r.dispatchEvent(new Event('change',{bubbles:true}));return e;});
  expect(r).toBe(90);expect((await it()).card.dial).toEqual([90,16,12]);expect(await page.evaluate(()=>S.wi)).toEqual({heat:'on'});
  await page.evaluate(()=>S._sr.querySelector('[data-act="heat-try"]').click());await page.waitForTimeout(150);expect(await page.evaluate(()=>S.wi)).toBe(null);
});
// 8.30.0: fitted on the photo — inside it is moved, an edge resizes it, a corner turns it; the fan stays on the photo unless it all moves
test('a water heater is moved, resized and turned on the photo, and found under its tap zone',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);const c=JSON.parse(JSON.stringify(S.work)),r=c.rooms?c.rooms[S.roomIdx]:c;r.elements=[{id:'wh',top:'20%',left:'30%',width:'12%',height:'40%',card:{type:'custom:room-water-heater',entity:'water_heater.b',heat_pump:true,fan:[50,110,8]}}];r.zones=[{id:'over',top:'10%',left:'25%',width:'25%',height:'60%',tap_action:{action:'none'}}];S._commit(c,'studio');},CUR);await page.waitForTimeout(600);
  const c=await page.evaluate(()=>{const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[r.x,r.y,r.width,r.height];}),P=(x,y)=>[c[0]+c[2]*x,c[1]+c[3]*y],sel=()=>page.evaluate(()=>S.sel&&S.sel.type+':'+S.sel.id);
  await page.mouse.click(...P(.36,.4));await page.waitForTimeout(300);expect(await sel()).toBe('zone:over');expect(await page.evaluate(()=>S._sr.querySelectorAll('[data-act="under"]').length)).toBe(1);
  await page.mouse.click(...P(.36,.4));await page.waitForTimeout(300);expect(await sel()).toBe('element:wh');await page.mouse.click(...P(.36,.4));await page.waitForTimeout(300);expect(await sel()).toBe('zone:over');
  await page.mouse.move(...P(.28,.15));await page.mouse.down();await page.mouse.move(...P(.3,.18),{steps:5});await page.mouse.up();await page.waitForTimeout(400);expect(await sel()).toBe('zone:over'); // a drag is not another click
  await page.evaluate(()=>S._sr.querySelector('[data-act="under"]').click());await page.waitForTimeout(300);expect(await sel()).toBe('element:wh');
  // its own handle is not under the zone
  const it=()=>page.evaluate(()=>(S.work.rooms?S.work.rooms[S.roomIdx]:S.work).elements[0]),n=v=>parseFloat(v);
  const h=await page.evaluate(()=>{const l=[...S._card.shadowRoot.querySelectorAll('[data-el="wh"] .roc-rh')].filter(x=>x.style.display==='block').map(x=>x.getBoundingClientRect()).sort((a,b)=>(b.x+b.y)-(a.x+a.y))[0];return[l.x+l.width/2,l.y+l.height/2];});
  await page.mouse.move(...h);await page.mouse.down();await page.mouse.move(h[0]+12,h[1]+10,{steps:4});await page.mouse.up();await page.waitForTimeout(500);expect(n((await it()).width)).toBeGreaterThan(12.5);expect(await sel()).toBe('element:wh');
  await page.evaluate(()=>S._sr.querySelector('[data-act="fit"]').click());await page.waitForTimeout(500);
  const g=()=>page.evaluate(()=>{const m=q=>[...S._cutS.svg.querySelectorAll(q)].map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];});return{v:m('.vx'),m:m('.md'),s:m('.sp')};});
  const drag=async(a,dx,dy)=>{await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(a[0]+dx,a[1]+dy,{steps:5});await page.mouse.up();await page.waitForTimeout(400);};
  const a=await it(),G=await g();expect(G.v.length).toBe(4);expect(G.m.length).toBe(4);expect(G.s.length).toBe(1);
  await drag([(G.v[0][0]+G.v[2][0])/2+20,(G.v[0][1]+G.v[2][1])/2+15],30,-20);const b=await it(); // as a whole
  expect(n(b.left)).toBeGreaterThan(n(a.left)+.5);expect(n(b.top)).toBeLessThan(n(a.top)-.5);expect(Math.abs(n(b.width)-n(a.width))).toBeLessThan(.06);expect(b.card.corners).toBe(undefined);expect(b.card.fan).toEqual(a.card.fan);
  const G2=await g();await drag(G2.m[1],40,25);const d=await it(),G3=await g(); // the right edge: wider, and nothing else; the fan where it was
  expect(n(d.width)).toBeGreaterThan(n(b.width)+.5);expect(d.height).toBe(b.height);expect(d.left).toBe(b.left);expect(d.card.corners).toBe(undefined);expect(d.card.fan[0]).toBeLessThan(49);expect(Math.hypot(G3.s[0][0]-G2.s[0][0],G3.s[0][1]-G2.s[0][1])).toBeLessThan(2.5);
  await drag(G3.v[1],-10,40);const e=await it(),G4=await g();expect(e.card.corners.length).toBe(4);expect(e.card.corners[1][1]).toBeGreaterThan(3);expect(Math.hypot(G4.s[0][0]-G3.s[0][0],G4.s[0][1]-G3.s[0][1])).toBeLessThan(2.5);
  await drag(G4.s[0],25,-30);const f=await it();expect(f.card.fan[0]).toBeGreaterThan(e.card.fan[0]+2);expect(f.card.fan[1]).toBeLessThan(e.card.fan[1]-2);expect(f.card.fan[2]).toBe(e.card.fan[2]);expect(f.card.corners).toEqual(e.card.corners);
  await page.evaluate(()=>S._clipEnd());await page.waitForTimeout(200);await page.evaluate(()=>{const r=S._sr.querySelector('.pf-field[data-key="round"] input[type=range]');r.value='0';r.dispatchEvent(new Event('change',{bubbles:true}));});expect((await it()).card.round).toBe(0);
});
// 8.29.0: a boiler — filled in, its door and its display set by their corners, the display staying where it is on the photo
test('a boiler on the photo: added with its rooms, its corners and its display',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);S.hass.states['climate.a']={entity_id:'climate.a',state:'heat',attributes:{hvac_action:'heating'}};S.work.sections=[{id:'water',title:'W',tap_action:{entity:'climate.a',icon:'mdi:bed'},water:{boiler:{power:'sensor.kw'}}}];S.work.heating={tariff:{entity:'switch.hdo',blocks_heating:true}};S.add('boiler');},CUR);await page.waitForTimeout(200);
  const c=await page.evaluate(()=>{const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[r.x,r.y,r.width,r.height];}),P=(x,y)=>[c[0]+c[2]*x,c[1]+c[3]*y];
  await page.mouse.move(...P(.3,.2));await page.mouse.down();await page.mouse.move(...P(.45,.5),{steps:4});await page.mouse.up();await page.waitForTimeout(700);
  const it=()=>page.evaluate(()=>(S.work.rooms?S.work.rooms[S.roomIdx]:S.work).elements.slice(-1)[0]);
  expect((await it()).card).toEqual({type:'custom:room-boiler',power:'sensor.kw',rooms:[{entity:'climate.a',icon:'mdi:bed'}],blocked:{entity:'switch.hdo',state:'on'}});
  expect(await page.evaluate(()=>[S._cutS.key,S._cutS.hint,S.wi.heat])).toEqual(['corners','bo_hint','on']);
  const vx=()=>page.evaluate(()=>[...S._cutS.svg.querySelectorAll('.vx')].map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];}));
  const drag=async(i,dx,dy)=>{const a=(await vx())[i];await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(a[0]+dx,a[1]+dy,{steps:4});await page.mouse.up();await page.waitForTimeout(350);};
  const B=()=>page.evaluate(()=>{const e=S._card.shadowRoot.querySelector('.content room-boiler').shadowRoot.querySelector('.d').getBoundingClientRect(),r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[(e.x-r.x)/r.width,(e.y-r.y)/r.height,e.width/r.width];});
  await page.evaluate(()=>S._clipEnd());await page.waitForTimeout(150);await page.evaluate(()=>S._sr.querySelector('[data-act="bo-display"]').click());await page.waitForTimeout(300);expect(await page.evaluate(()=>S._cutS.key)).toBe('display');
  await drag(1,20,-15);const d=(await it()).card;expect(d.display.length).toBe(4);expect(d.display[1][0]).toBeGreaterThan(75);expect(d.corners).toBe(undefined);
  await page.evaluate(()=>S._clipEnd());await page.waitForTimeout(200);const b0=await B();await page.evaluate(()=>S._sr.querySelector('[data-act="tv-corners"]').click());await page.waitForTimeout(300);await drag(2,-25,-40);
  const e=(await it()).card;expect(e.corners.length).toBe(4);await page.evaluate(()=>S._clipEnd());await page.waitForTimeout(300);const b1=await B();b0.forEach((v,i)=>expect(Math.abs(v-b1[i])).toBeLessThan(.004));
  await drag0(page);const g=(await it()).card;expect(g.display).toBe(undefined);
  await page.evaluate(()=>{const i=S._sr.querySelector('.pf-field[data-key="max"] input');i.value='9';i.dispatchEvent(new Event('change',{bubbles:true}));});expect((await it()).card.max).toBe(9);
});
const drag0=async page=>{await page.evaluate(()=>S._sr.querySelector('[data-act="bo-display"]').click());await page.waitForTimeout(300);await page.evaluate(()=>S._sr.querySelector('[data-act="clip-all"]').click());await page.waitForTimeout(300);};
// 8.21.0: a TV on the photo — added, its corners dragged, the element's box follows them; a fold is refused
test('a TV on the photo: added with its corners, and what it plays laid into them',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);S.add('tv_screen');},CUR);await page.waitForTimeout(200);
  const c=await page.evaluate(()=>{const r=S._card.shadowRoot.querySelector('.content').getBoundingClientRect();return[r.x,r.y,r.width,r.height];}),P=(x,y)=>[c[0]+c[2]*x,c[1]+c[3]*y];
  await page.mouse.move(...P(.2,.2));await page.mouse.down();await page.mouse.move(...P(.6,.6),{steps:4});await page.mouse.up();await page.waitForTimeout(500);
  const it=()=>page.evaluate(()=>(S.work.rooms?S.work.rooms[S.roomIdx]:S.work).elements.slice(-1)[0]);
  const e0=await it();expect(e0.card).toEqual({type:'custom:room-tv-screen'});
  expect(await page.evaluate(()=>[S._cutS.quad,S.wi.film,S._cutS.svg.querySelectorAll('.vx').length,S._cutS.svg.querySelectorAll('.md').length])).toEqual([true,'on',4,4]);
  const vx=()=>page.evaluate(()=>[...S._cutS.svg.querySelectorAll('.vx')].map(x=>{const r=x.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];}));
  const drag=async(i,dx,dy)=>{const a=(await vx())[i];await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(a[0]+dx,a[1]+dy,{steps:4});await page.mouse.up();await page.waitForTimeout(350);};
  let v=await vx();const w=v[1][0]-v[0][0],h=v[2][1]-v[1][1];
  await drag(1,0,h*.25);                                   // inside: the box stays
  let e=await it();expect(e.card.corners).toEqual([[0,0],[100,25],[100,100],[0,100]]);expect(e.width).toBe('40%');
  await drag(0,-w*.25,0);                                  // outside: the box grows with it
  e=await it();expect(parseFloat(e.left)).toBeCloseTo(10,0);expect(parseFloat(e.width)).toBeCloseTo(50,0);expect(e.card.corners[0]).toEqual([0,0]);expect(e.card.corners[3][0]).toBeCloseTo(20,0);
  const before=JSON.stringify(e);await drag(0,w*1.6,h*1.2);expect(JSON.stringify(await it())).toBe(before); // folded over: goes back
  // what is drawn lies in the corners
  const d=await page.evaluate(()=>{const t=S._card.shadowRoot.querySelector('.content room-tv-screen'),b=t.shadowRoot.querySelector('.scr').getBoundingClientRect(),o=t.getBoundingClientRect();return{film:!!t.shadowRoot.querySelector('.roc-film.on svg'),d:[b.left-o.left,b.top-o.top,b.right-o.right,b.bottom-o.bottom].map(Math.abs)};});
  expect(d.film).toBe(true);d.d.forEach(x=>expect(x).toBeLessThan(2));
  await page.click('[data-act="clip-all"]');await page.waitForTimeout(200);
  await page.keyboard.press('Escape');await page.waitForTimeout(200);expect(await page.evaluate(()=>[!!S._cutS,S.wi])).toEqual([false,null]);
  // its form
  expect(await page.locator(PF+' .pf-tv .pf-field[data-key]').count()).toBeGreaterThanOrEqual(4);
  await page.fill(PF+' .pf-tv .pf-field[data-key="player"] input','media_player.tv');await page.keyboard.press('Tab');await page.waitForTimeout(200);
  expect((await it()).card.player).toBe('media_player.tv');
  // 8.23.0: a second source makes a list, without it one plain value again
  const more=PF+' .pf-tv .pf-field[data-key="player"] .pf-srow.add input';
  await page.fill(more,'image.tv_app');await page.keyboard.press('Tab');await page.waitForTimeout(200);
  expect((await it()).card.player).toEqual(['media_player.tv','image.tv_app']);
  await page.locator(PF+' .pf-tv .pf-field[data-key="player"] [data-act="remove"]').first().click();await page.waitForTimeout(200);
  expect((await it()).card.player).toBe('image.tv_app');
});

// 8.22.0: closer to the selected element — moved exactly under what lies over it, the grid finer, Esc back to the whole picture
test('going closer to an element: it fills the canvas, moves by a finer grid, and Esc shows the whole picture again',async({page})=>{
  await page.goto(base+'/');await ready(page);await openFromCard(page);
  await page.evaluate(C=>{window.S=eval(C);const c=JSON.parse(JSON.stringify(S.work)),r=c.rooms[S.roomIdx];
    r.elements=[{id:'win',top:'20%',left:'40%',width:'20%',height:'30%',visible:{entity:'cover.b',state_not:'closed'},card:{type:'custom:room-weather-window',entity:'weather.home'}}];
    r.blinds=[{id:'bl',entity:'cover.b',top:'10%',left:'30%',width:'40%',height:'60%',z_index:8}];S._commit(c,'test');S._select('element','win','outline');},CUR);
  await page.waitForTimeout(300);await page.click('[data-act="zoom"]');await page.waitForTimeout(700);
  const st=()=>page.evaluate(()=>{const w=S._card.shadowRoot.querySelector('.elcont[data-el="win"]').getBoundingClientRect(),s=S._stage.getBoundingClientRect(),e=S._findItem('element','win').item;
    return{z:S._zoom&&S._zoom.z,wi:S.wi,share:Math.max(w.width/s.width,w.height/s.height),dx:Math.abs(w.x+w.width/2-s.x-s.width/2),dy:Math.abs(w.y+w.height/2-s.y-s.height/2),top:e.top,left:e.left,tf:S._fbox.style.transform,g:(()=>{const r=S._card.shadowRoot.querySelector('.elcont[data-el="win"] .roc-grip').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width];})()};});
  const a=await st();expect(a.z).toBeGreaterThan(1.4);expect(a.share).toBeCloseTo(.6,1);expect(a.dx).toBeLessThan(3);expect(a.dy).toBeLessThan(3);expect(a.wi).toEqual({blind:'open'});expect(a.g[2]).toBeCloseTo(28,0);
  const cw=await page.evaluate(()=>S._card.shadowRoot.querySelector('.content').getBoundingClientRect().width);
  await page.mouse.move(a.g[0],a.g[1]);await page.mouse.down();await page.mouse.move(a.g[0]+cw*.013,a.g[1],{steps:4});await page.mouse.up();await page.waitForTimeout(400);
  const b=await st();expect(Math.abs(parseFloat(b.left)-41.3)).toBeLessThan(.34);expect((parseFloat(b.left)*2)%1).not.toBe(0);expect(Math.abs(parseFloat(b.top)-20)).toBeLessThan(.34);expect(b.z).toBe(a.z); // through the blind that lies over it
  await page.keyboard.press('Escape');await page.waitForTimeout(200);
  const e=await page.evaluate(()=>[S._zoom,S.wi,S._fbox.style.transform,S.sel&&S.sel.id,S._card._rocZoom]);expect(e).toEqual([null,null,'','win',1]);
  await page.click('[data-act="zoom"]');await page.waitForTimeout(500);await page.evaluate(()=>S.deselect());expect(await page.evaluate(()=>[S._zoom,S._fbox.style.transform])).toEqual([null,'']);
});
