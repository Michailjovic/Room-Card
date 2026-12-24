// Floor plan page in a real browser (v6.47.0, V7_PLAN §10 e2e row). jsdom (tests/floorplan.test.js)
// covers geometry, themes, bindings and the import logic; this covers what only a renderer can show:
// the lazy import of room-overlay-card-floorplan.js from the card's own URL, real layout and SVG
// text measuring, pointer taps / holds on the plan, the zoom into a room and back, and editing the
// plan on the studio's canvas (select, drag a corner, draw, doors, delete, undo, the AnyVac import).
// Run: npm run test:e2e
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http');
const fs=require('fs');
const path=require('path');
const ROOT=path.join(__dirname,'..');
const CARD=process.env.ROC_CARD||path.join(ROOT,'room-overlay-card.js');
const STUDIO=process.env.ROC_STUDIO||path.join(ROOT,'room-overlay-card-studio.js');
const FLOOR=process.env.ROC_FLOORPLAN||path.join(ROOT,'room-overlay-card-floorplan.js');
const VER=require('../package.json').version;
let server,base;
const requests=[];
test.beforeAll(async()=>{
  server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://x');requests.push(u.pathname+u.search);
    const map={'/':path.join(__dirname,'harness','floorplan-shell.html'),'/floorplan-data.json':path.join(__dirname,'harness','floorplan-data.json'),
      '/room-overlay-card.js':CARD,'/room-overlay-card-studio.js':STUDIO,'/room-overlay-card-floorplan.js':FLOOR};
    const f=map[u.pathname];
    if(!f||!fs.existsSync(f)){res.writeHead(404);res.end('nope');return;}
    res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':(f.endsWith('.json')?'application/json':'text/javascript'),'Cache-Control':'no-store'});
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server&&server.close());
const plan=page=>page.waitForFunction(()=>{const c=window.__h&&window.__h.card;return!!(c&&c._fpInst&&c._fpInst.W>2&&c.shadowRoot.querySelector('[data-rfp-hit]'));});
// the client point of plan coordinates (metres) on the dashboard card
const ptCard=(page,x,y)=>page.evaluate(([x,y])=>{const v=window.__h.card._fpInst;const l=v.toLocal(x,y,0);const r=v.svg.getBoundingClientRect();return{x:r.left+l[0]*r.width/v.W,y:r.top+l[1]*r.height/v.H};},[x,y]);
const center=(page,k)=>page.evaluate(k=>{const v=window.__h.card._fpInst;const p=v.M.rooms[k].pole;const l=v.toLocal(p[0],p[1],0);const r=v.svg.getBoundingClientRect();return{x:r.left+l[0]*r.width/v.W,y:r.top+l[1]*r.height/v.H+30};},k);
const SG='customElements.get("room-overlay-card")._rocStudio.Studio.current';
async function openStudio(page){
  await page.evaluate(async v=>{await import('/room-overlay-card-studio.js?hacstag=777&v='+v);await customElements.get('room-overlay-card')._rocStudio.open({card:window.__h.card,hass:window.__h.hass});},VER);
  await page.waitForFunction(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;return!!(S&&S._fpView&&S.G&&S._fpView.W>2);});
}
const ptStudio=(page,x,y)=>page.evaluate(([x,y])=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;const v=S._fpView;const l=v.toLocal(x,y,0);const r=v.svg.getBoundingClientRect();return{x:r.left+l[0]*r.width/v.W,y:r.top+l[1]*r.height/v.H};},[x,y]);
const fpc=page=>page.evaluate(()=>JSON.parse(JSON.stringify(customElements.get('room-overlay-card')._rocStudio.Studio.current._fpCfg())));

test('the renderer is imported from the card\'s URL only when a floor plan page is shown',async({page})=>{
  requests.length=0;
  await page.goto(base+'/?start=living_room');
  await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  await page.waitForTimeout(200);
  expect(requests.some(r=>r.startsWith('/room-overlay-card-floorplan.js'))).toBe(false);
  await page.evaluate(()=>window.__h.card._switchRoom(0,-1,true));
  await plan(page);
  await page.waitForFunction(()=>!window.__h.card._ovAnim); // the old room's frozen layer (with its strip) is gone
  expect(requests.filter(r=>r.startsWith('/room-overlay-card-floorplan.js'))).toEqual(['/room-overlay-card-floorplan.js?hacstag=777&v='+VER]);
  const r=await page.evaluate(()=>{const c=window.__h.card,S=c.shadowRoot;return{nav:!!S.querySelector('.roc-nav'),hits:S.querySelectorAll('[data-rfp-hit]').length,
    svg:S.querySelector('svg.rfp-svg').getBoundingClientRect().width,ver:customElements.get('room-overlay-card')._rocFloorplan.version};});
  expect(r).toMatchObject({nav:true,hits:5,ver:VER});expect(r.svg).toBeGreaterThan(1100);
});

test('live state: lights glow, heating pipes, labels sized to their text',async({page})=>{
  await page.goto(base+'/');await plan(page);
  const r=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const o=k=>parseFloat(S.querySelector('[data-rfp-light="'+k+'"]').getAttribute('opacity'));
    const chip=S.querySelector('[data-rfp-chip="0"]'),name=S.querySelector('[data-rfp-name="0"]');
    return{living:o(0),bed:o(4),heat:S.querySelector('[data-rfp-hx="0"]').classList.contains('is-flow'),idle:S.querySelector('[data-rfp-hx="3"] .rfp-hc').style.opacity,
      chipW:parseFloat(chip.getAttribute('width')),textW:name.getComputedTextLength(),val:S.querySelector('[data-rfp-val="0"]').textContent};});
  expect(r.living).toBeGreaterThan(0.9);expect(r.bed).toBe(0);
  expect(r.heat).toBe(true);expect(r.idle).toBe('0.25'); // 7.1.0: the loops of the heating layer
  expect(r.chipW).toBeGreaterThan(r.textW);expect(r.chipW).toBeLessThan(r.textW+60);
  expect(r.val).toBe('23.1° · 53 %');
  await page.evaluate(()=>{const h=window.__h.hass,c=window.__h.card;const st=Object.assign({},h.states);st['light.bed']={state:'on',attributes:{brightness:255}};c.hass=Object.assign({},h,{states:st});});
  await page.waitForFunction(()=>parseFloat(window.__h.card.shadowRoot.querySelector('[data-rfp-light="4"]').getAttribute('opacity'))===1);
});

test('tap a room zooms into it; the nav thumbnail zooms back; hold toggles the lights',async({page})=>{
  await page.goto(base+'/');await plan(page);
  const c=await center(page,4);
  await page.mouse.click(c.x,c.y);
  await page.waitForTimeout(120);
  const mid=await page.evaluate(()=>{const c=window.__h.card;const img=c.shadowRoot.querySelector('.roc-reg[data-reg="image"]');return{idx:c._roomIdx,anim:!!c._ovAnim,tf:img.style.transform};});
  expect(mid.idx).toBe(5);expect(mid.anim).toBe(true);expect(mid.tf).toMatch(/scale/);
  await page.waitForTimeout(900);
  expect(await page.evaluate(()=>!window.__h.card._ovAnim&&!window.__h.card._fpActive)).toBe(true);
  await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.roc-thumb[data-thumb="0"]').click());
  await page.waitForTimeout(100);
  expect(await page.evaluate(()=>{const c=window.__h.card;return c._roomIdx===0&&c._fpActive&&!!c._ovAnim;})).toBe(true);
  await page.waitForTimeout(900);await plan(page);
  const h=await center(page,0);
  await page.mouse.move(h.x,h.y);await page.mouse.down();await page.waitForTimeout(700);await page.mouse.up();
  const calls=await page.evaluate(()=>window.__calls);
  expect(calls).toEqual([['homeassistant','toggle',{},{entity_id:'light.living'}]]);
  expect(await page.evaluate(()=>window.__h.card._roomIdx)).toBe(0);
});

test('8.6.1: the strip stands still between a room and the plan, both ways; the plan under it does not jump',async({page})=>{
  await page.goto(base+'/?start=living_room');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  await page.evaluate(()=>window.__h.card._switchRoom(0,-1,true));await plan(page);await page.waitForFunction(()=>!window.__h.card._ovAnim);await page.waitForTimeout(100);
  const r=await page.evaluate(async()=>{
    const c=window.__h.card,S=c.shadowRoot,R=e=>{const b=e.getBoundingClientRect();return[b.left,b.top,b.width,b.height].map(Math.round).join();};
    const run=async idx=>{
      const out={navs:new Set(),dim:0,plan:new Set(),region:new Set()};c._switchRoom(idx,1,true);const t0=performance.now();
      while(performance.now()-t0<1100){
        await new Promise(q=>requestAnimationFrame(q));
        const live=S.querySelector('.roc-nav');out.navs.add(S.querySelectorAll('.roc-nav').length+':'+R(live));
        for(let e=live;e&&e!==S;e=e.parentNode)if(e.style&&(e.style.opacity==='0'||e.style.visibility==='hidden'))out.dim++;
        S.querySelectorAll('[data-fp-root]').forEach(e=>{if(!/scale\((?!1\))/.test(e.style.transform+(e.closest('[style*="scale"]')?'scale(.9)':'')))out.plan.add(R(e));});
      }
      return{navs:[...out.navs],dim:out.dim,plan:[...out.plan]};
    };
    return{open:await run(1),close:await run(0)};
  });
  for(const k of['open','close']){expect(r[k].navs).toHaveLength(1);expect(r[k].navs[0]).toMatch(/^1:/);expect(r[k].dim).toBe(0);expect(r[k].plan.length).toBeLessThanOrEqual(1);}
  expect(r.close.plan).toHaveLength(1);
});

test('every theme renders in the browser without errors',async({page})=>{
  const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await page.goto(base+'/');await plan(page);
  for(const th of ['night','clay','neon','blueprint','thermal','tiles','sketch']){
    const n=await page.evaluate(th=>{const c=window.__h.card;const cfg=JSON.parse(JSON.stringify(window.__h.cfg));cfg.rooms[0].floorplan.theme=th;c.setConfig(cfg);
      const S=c.shadowRoot;const b=S.querySelector('svg.rfp-svg').getBBox();return{hit:S.querySelectorAll(th==='tiles'?'[data-rfp-tile]':'[data-rfp-hit]').length,w:b.width,h:b.height};},th);
    expect(n.hit,th).toBe(5);expect(n.w,th).toBeGreaterThan(300);
  }
  expect(errs).toEqual([]);
});

test('studio: select, drag a corner, draw a room, place and delete a door, undo',async({page})=>{
  await page.goto(base+'/');await plan(page);await openStudio(page);
  const ol=await page.evaluate(SG=>{const S=eval(SG);return{rooms:S._olList.querySelectorAll('[data-fproom]').length,doors:S._olList.querySelectorAll('[data-fpdoor]').length,bar:!S._fpBar.hidden};},SG);
  expect(ol).toEqual({rooms:5,doors:4,bar:true});
  // select the living room on the canvas → its form
  let q=await ptStudio(page,2.5,3.5);await page.mouse.click(q.x,q.y);
  expect(await page.evaluate(SG=>{const S=eval(SG);return[S.fp.sel,S._propsTarget().kind,S._propsPane.querySelector('.pf-title').textContent];},SG)).toEqual([0,'fproom','Obývák']);
  // drag its top-left corner 0.5 m to the left
  const p0=(await fpc(page)).rooms[0].polygon[7];
  q=await ptStudio(page,p0[0],p0[1]);const q2=await ptStudio(page,p0[0]-0.5,p0[1]);
  await page.mouse.move(q.x,q.y);await page.mouse.down();await page.mouse.move(q2.x,q2.y,{steps:6});await page.mouse.up();
  expect((await fpc(page)).rooms[0].polygon[7]).toEqual([-0.5,0.4]);
  await page.keyboard.press('Control+z');
  expect((await fpc(page)).rooms[0].polygon[7]).toEqual([0,0.4]);
  // draw a rectangle (snaps to 5 cm and to other corners)
  await page.evaluate(SG=>eval(SG)._fpTool('rect'),SG);
  q=await ptStudio(page,1.02,5.03);const q3=await ptStudio(page,3.98,6.21);
  await page.mouse.move(q.x,q.y);await page.mouse.down();await page.mouse.move(q3.x,q3.y,{steps:6});await page.mouse.up();
  let f=await fpc(page);
  expect(f.rooms.length).toBe(6);expect(f.rooms[5].polygon).toEqual([[1,5.05],[4,5.05],[4,6.2],[1,6.2]]);
  expect(await page.evaluate(SG=>[eval(SG).fp.sel,eval(SG).fp.tool],SG)).toEqual([5,'select']);
  // a door on its top wall, then Delete removes it, Delete again the room
  await page.evaluate(SG=>eval(SG)._fpTool('door'),SG);
  q=await ptStudio(page,2.5,5.1);await page.mouse.click(q.x,q.y);
  f=await fpc(page);expect(f.openings.length).toBe(5);expect(f.openings[4]).toEqual({type:'door',at:[2.5,5.05],width:0.8});
  await page.keyboard.press('Delete');
  expect((await fpc(page)).openings.length).toBe(4);
  await page.evaluate(SG=>eval(SG)._fpSelect('room',5),SG);await page.keyboard.press('Delete');
  expect((await fpc(page)).rooms.length).toBe(5);
  // the canvas card shows the change (re-rendered from the config)
  expect(await page.evaluate(SG=>eval(SG)._card.shadowRoot.querySelectorAll('[data-rfp-hit]').length,SG)).toBe(5);
  // Escape: first leaves a tool, then clears the selection — the studio stays open
  await page.evaluate(SG=>eval(SG)._fpTool('poly'),SG);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(SG=>[eval(SG).fp.tool,!!document.querySelector('dialog.roc-studio')],SG)).toEqual(['select',true]);
});

test('markers and people (v6.48.0): a marker taps its light; studio places, drags, deletes a marker',async({page})=>{
  await page.goto(base+'/?items=1');await plan(page);
  const it=page.locator('room-overlay-card [data-rfp-item="0"]');
  await expect(it).toBeVisible();
  await expect(page.locator('room-overlay-card [data-rfp-item="1"]')).toHaveText(/^\d+[.,]\d°$/);
  // the person token sits in the kitchen
  const inKitchen=await page.evaluate(()=>{const c=window.__h.card,v=c._fpInst;const t=c.shadowRoot.querySelector('[data-rfp-person="0"]');const b=t.getBoundingClientRect(),r=v.roomRect(3),x=b.left+b.width/2,y=b.top+b.height/2;return t.getAttribute('opacity')==='1'&&x>r.left&&x<r.left+r.width&&y>r.top&&y<r.top+r.height;});
  expect(inKitchen).toBe(true);
  await page.evaluate(()=>{window.__calls.length=0;});
  await it.click();
  expect(await page.evaluate(()=>window.__calls.map(c=>c[1]+':'+(c[2]&&c[2].entity_id)))).toEqual(['toggle:light.hall']);
  expect(await page.evaluate(()=>window.__h.card._roomIdx)).toBe(0);
  // studio: the marker tool places one, select drags it, Delete removes it, Ctrl+Z brings it back
  await openStudio(page);
  expect(await page.evaluate(SG=>eval(SG)._olList.querySelectorAll('[data-fpitem]').length,SG)).toBe(2);
  await page.evaluate(SG=>eval(SG)._fpTool('marker'),SG);
  // Alt = no snapping (corners line up within 10 px otherwise)
  await page.keyboard.down('Alt');
  let q=await ptStudio(page,3,3);await page.mouse.click(q.x,q.y);
  let f=await fpc(page);
  expect(f.items.length).toBe(3);expect(f.items[2].type).toBe('marker');
  expect(Math.abs(f.items[2].at[0]-3)<0.03&&Math.abs(f.items[2].at[1]-3)<0.03).toBe(true);
  expect(await page.evaluate(SG=>[eval(SG).fp.item,eval(SG)._propsTarget().kind],SG)).toEqual([2,'fpitem']);
  await page.waitForTimeout(400); // the Properties pane opened: the canvas may re-fit
  q=await ptStudio(page,3,3);const q2=await ptStudio(page,3.5,3);
  await page.mouse.move(q.x,q.y);await page.mouse.down();await page.mouse.move(q2.x,q2.y,{steps:6});await page.mouse.up();
  await page.keyboard.up('Alt');
  f=await fpc(page);
  expect(Math.abs(f.items[2].at[0]-3.5)<0.05&&Math.abs(f.items[2].at[1]-3)<0.05).toBe(true);
  await page.keyboard.press('Delete');
  expect((await fpc(page)).items.length).toBe(2);
  await page.keyboard.press('Control+z');
  expect((await fpc(page)).items.length).toBe(3);
});

test('doors and windows (v6.49.0): tap a window opens its blind; the studio places a window with the room\'s sensors',async({page})=>{
  await page.goto(base+'/?openings=1');await plan(page);
  // the open living room window, its blind 60 % down, the open door's panel
  const st=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const g=S.querySelector('[data-rfp-glass="4"]'),b=S.querySelector('[data-rfp-blind="4"]'),l=S.querySelector('[data-rfp-leaf="2"]');
    const bb=b.getBoundingClientRect(),gb=g.getBoundingClientRect();return{open:g.getAttribute('fill'),blind:bb.height>2&&bb.height<gb.height,leaf:!!l&&l.getBoundingClientRect().width>2};});
  expect(st).toEqual({open:'#5eead4',blind:true,leaf:true});
  await page.evaluate(()=>{window.__more.length=0;});
  const at=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const h=S.querySelector('[data-rfp-open="4"]');const r=h.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const e=S.elementFromPoint(x,y);return{x,y,top:e&&e.getAttribute('data-rfp-open')};});
  expect(at.top).toBe('4'); // nothing covers the window's target
  await page.mouse.click(at.x,at.y);
  expect(await page.evaluate(()=>[window.__more.slice(),window.__h.card._roomIdx])).toEqual([['cover.lr_blind'],0]);
  // studio: the window tool on the bedroom's top wall → the bedroom's unused contact and blind
  await openStudio(page);
  await page.evaluate(SG=>eval(SG)._fpTool('window'),SG);
  const q=await ptStudio(page,13.1,0.3);await page.mouse.click(q.x,q.y);
  const f=await fpc(page);
  const w=f.openings[f.openings.length-1];
  expect([w.type,w.width,w.at[1],w.entity,w.cover]).toEqual(['window',1,0.25,'binary_sensor.bed_window','cover.bed_blind2']);
  expect(await page.evaluate(SG=>[eval(SG)._propsTarget().kind,eval(SG)._propsPane.querySelector('.pf-title').textContent],SG)).toEqual(['fpdoor','Window 5']);
  await page.keyboard.press('Delete');
  expect((await fpc(page)).openings.length).toBe(f.openings.length-1);
});

test('v6.50.0: the clean button starts AnyVac; the studio aligns a vacuum from another frame',async({page})=>{
  await page.goto(base+'/?robot=1&clean=1');await plan(page);
  const st=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const t=S.querySelector('[data-rfp-clean="3"]');return t&&t.textContent;});
  expect(st).toMatch(/^vacuumed 5 h · mopped 2 d$/);
  page.on('dialog',d=>d.accept());
  await page.evaluate(()=>{window.__calls.length=0;window.confirm=()=>true;});
  const at=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const b=S.querySelector('[data-rfp-cleanbtn="3"]').getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2};});
  await page.mouse.click(at.x,at.y);
  // 7.0.0-beta.4: the card's own confirmation dialog (window.confirm is blocked in kiosks)
  expect(await page.evaluate(()=>window.__calls.length)).toBe(0);
  const ok=await page.evaluate(()=>{const S=window.__h.card.shadowRoot;const b=S.querySelector('.roc-confirm [data-yes]');if(!b)return null;const r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,t:S.querySelector('.roc-confirm [data-t]').textContent};});
  expect(ok&&ok.t).toMatch(/^Start cleaning .+\?$/);
  await page.mouse.click(ok.x,ok.y);
  expect(await page.evaluate(()=>window.__calls.map(c=>[c[0],c[1],JSON.stringify(c[2])]))).toEqual([['anyvac','clean','{"rooms":["Kitchen"],"mode":"dry"}']]);
  expect(await page.evaluate(()=>!!window.__h.card.shadowRoot.querySelector('.roc-confirm'))).toBe(false);
  // studio: Vacuums — the S8 (the plan's frame) on, the S7 (another frame) aligned by 5 rooms
  await openStudio(page);
  await page.evaluate(SG=>eval(SG)._fpVacuums(),SG);
  await page.waitForFunction(SG=>!!eval(SG)._app.querySelector('input[data-fpvac]'),SG);
  const rows=await page.evaluate(SG=>{const S=eval(SG);return[...S._app.querySelectorAll('input[data-fpvac]')].map(i=>[i.dataset.fpvac,i.checked,i.disabled,i.parentNode.textContent]);},SG);
  expect(rows.map(r=>r.slice(0,3))).toEqual([['sensor.kitchen_s8_anyvac_map',true,false],['sensor.s7_maxv_anyvac_map',false,false]]);
  expect(rows[1][3]).toMatch(/aligned by 5 rooms, ± 0(\.0\d)? m/); // 7.4.0: fitted to the plan's (cleaned) rooms, a few cm off
  await page.evaluate(SG=>{const S=eval(SG);const i=S._app.querySelector('input[data-fpvac="sensor.s7_maxv_anyvac_map"]');i.checked=true;S._app.querySelector('[data-act="fp-vacs-ok"]').click();},SG);
  // (the colours are set afterwards, below)
  const v=(await fpc(page)).vacuums;
  expect(v[0]).toBe('sensor.kitchen_s8_anyvac_map');
  // (−300, −452) px × 12.5 mm; since 7.4.0 fitted to the plan's (cleaned) rooms, so within a few cm / tenths of a degree, and it remembers the frame
  expect([v[1].entity,v[1].transform.rooms,v[1].transform.frame]).toEqual(['sensor.s7_maxv_anyvac_map',5,'other-frame']);
  expect(Math.abs(v[1].transform.rotation)).toBeLessThan(0.2);
  expect(Math.abs(v[1].transform.x+3.75)).toBeLessThan(0.06);
  expect(Math.abs(v[1].transform.y+5.65)).toBeLessThan(0.06);
  // the canvas card now draws both robots
  expect(await page.evaluate(SG=>eval(SG)._card.shadowRoot.querySelectorAll('[data-rfp-robot]').length,SG)).toBe(2);
  // v6.51.0: a colour per vacuum from the same panel
  await page.evaluate(SG=>eval(SG)._fpVacuums(),SG);
  await page.waitForFunction(SG=>!!eval(SG)._app.querySelector('input[data-fpvaccol]'),SG);
  await page.evaluate(SG=>{const S=eval(SG);const i=S._app.querySelector('input[data-fpvaccol="sensor.kitchen_s8_anyvac_map:color"]');i.value='#e11d48';i.dispatchEvent(new Event('input'));S._app.querySelector('[data-act="fp-vacs-ok"]').click();},SG);
  const v2=(await fpc(page)).vacuums;
  expect(v2[0]).toEqual({entity:'sensor.kitchen_s8_anyvac_map',color:'#e11d48'});
  expect(v2[1].transform.rooms).toBe(5);
  expect(await page.evaluate(SG=>eval(SG)._card.shadowRoot.querySelector('[data-rfp-rhead="0"] circle').getAttribute('stroke'),SG)).toBe('#e11d48');
});

test('7.8.0: without AnyVac a plain vacuum cleans the queued rooms by their Home Assistant area',async({page})=>{
  await page.goto(base+'/?plainvac=1');await plan(page);
  await page.evaluate(()=>window.__h.card._execAct({action:'fp-lens',lens:'cleaning'}));
  await page.waitForFunction(()=>window.__h.card._fpInst&&window.__h.card._fpInst.o.lens==='cleaning');
  // the kitchen's card room has area_match: Kitchen → the area kitchen; a tap queues it in the card
  const at=await page.evaluate(()=>{const v=window.__h.card._fpInst,r=v.M.rooms[3],l=v.toLocal(r.pole[0],r.pole[1],0),b=v.svg.getBoundingClientRect();return{x:b.left+l[0]*b.width/v.W,y:b.top+l[1]*b.height/v.H};});
  await page.evaluate(()=>{window.__calls.length=0;});
  await page.mouse.click(at.x,at.y);
  await page.waitForFunction(()=>(window.__h.card._cleanSel||[]).join()==='kitchen');
  expect(await page.evaluate(()=>window.__calls.length)).toBe(0);
  await page.evaluate(()=>window.__h.card._execAct({action:'fp-lens',lens:'cleaning'}));
  await page.waitForFunction(()=>!!window.__h.card.shadowRoot.querySelector('.roc-xp [data-xp="go"]'));
  expect(await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.roc-xp').textContent)).toMatch(/Robo/);
  await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.roc-xp [data-xp="go"]').click());
  expect(await page.evaluate(()=>window.__calls.map(c=>[c[0],c[1],JSON.stringify(c[2]),c[3]&&c[3].entity_id]))).toEqual([['vacuum','clean_area','{"cleaning_area_id":["kitchen"]}','vacuum.robo']]);
  // the studio lists the plain vacuum in the Vacuums panel
  await openStudio(page);
  await page.evaluate(SG=>eval(SG)._fpVacuums(),SG);
  await page.waitForFunction(SG=>!!eval(SG)._app.querySelector('input[data-fpvac="vacuum.robo"]'),SG);
  expect(await page.evaluate(SG=>{const i=eval(SG)._app.querySelector('input[data-fpvac="vacuum.robo"]');return[i.checked,i.parentNode.textContent];},SG)).toEqual([true,'Robo — cleans by area']);
});

test('7.0.0-beta.4: the plan turns freely — a slider per layout profile, previews while dragged, one undo step',async({page})=>{
  await page.goto(base+'/');await plan(page);await openStudio(page);
  // the toolbar's turn button opens the rotation row
  await page.evaluate(SG=>eval(SG)._fpRotBtn.click(),SG);
  expect(await page.evaluate(SG=>{const S=eval(SG);return!!S._fpRotEl&&!S._fpRotEl.hidden&&S._fpRotLab.textContent;},SG)).toMatch(/^Landscape/);
  const u0=await page.evaluate(SG=>eval(SG).undoStack.length,SG);
  // dragging previews without committing
  await page.evaluate(SG=>{const S=eval(SG),r=S._fpRotRng;r.value='37';r.dispatchEvent(new Event('input'));},SG);
  expect(await page.evaluate(SG=>[Math.round(eval(SG)._fpView.rot),eval(SG).undoStack.length],SG)).toEqual([37,u0]);
  expect((await fpc(page)).rotate).toBeUndefined();
  // letting go commits
  await page.evaluate(SG=>{const S=eval(SG),r=S._fpRotRng;r.value='37';r.dispatchEvent(new Event('change'));},SG);
  expect((await fpc(page)).rotate).toEqual({landscape:37,portrait:'auto'});
  expect(await page.evaluate(SG=>eval(SG).undoStack.length,SG)).toBe(u0+1);
  // near a multiple of 15° the slider snaps
  await page.evaluate(SG=>{const S=eval(SG),r=S._fpRotRng;r.value='44';r.dispatchEvent(new Event('change'));},SG);
  expect((await fpc(page)).rotate).toEqual({landscape:45,portrait:'auto'});
  // the plan is drawn at that angle, walls without errors
  expect(await page.evaluate(SG=>{const v=eval(SG)._fpView;return[Math.round(v.rot),/NaN/.test(v.svg.innerHTML)];},SG)).toEqual([45,false]);
  // the portrait frame edits portrait only
  await page.evaluate(SG=>eval(SG)._setFrame('portrait'),SG);
  await page.waitForFunction(SG=>eval(SG)._fpRotProf()==='portrait',SG);
  expect(await page.evaluate(SG=>eval(SG)._fpRotLab.textContent,SG)).toMatch(/^Portrait · Auto/);
  await page.evaluate(SG=>{const S=eval(SG),n=S._fpRotNum;n.value='120';n.dispatchEvent(new Event('change'));},SG);
  expect((await fpc(page)).rotate).toEqual({landscape:45,portrait:120});
  // Auto resets the profile shown, the other keeps its angle
  await page.evaluate(SG=>eval(SG)._fpRotEl.querySelector('[data-act="fp-rot-auto"]').click(),SG);
  expect((await fpc(page)).rotate).toEqual({landscape:45,portrait:'auto'});
});

test('v6.50.0: a room\'s label is dragged in the studio (label_at)',async({page})=>{
  await page.goto(base+'/');await plan(page);await openStudio(page);
  const b=await page.evaluate(SG=>{const v=eval(SG)._fpView;const r=v.svg.querySelector('[data-rfp-chip="0"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};},SG);
  const before=await page.evaluate(SG=>eval(SG)._fpView.M.rooms[0].lab.slice(),SG);
  await page.mouse.move(b.x,b.y);await page.mouse.down();await page.mouse.move(b.x+60,b.y+20,{steps:6});await page.mouse.up();
  const f=await fpc(page);
  expect(Array.isArray(f.rooms[0].label_at)).toBe(true);
  expect(f.rooms[0].label_at[0]).toBeGreaterThan(before[0]+0.3);
  expect(f.rooms[0].polygon).toEqual((await page.evaluate(()=>window.__h.cfg.rooms[0].floorplan.rooms[0].polygon))); // the room did not move
  expect(await page.evaluate(SG=>eval(SG).fp.sel,SG)).toBe(0);
  await page.keyboard.press('Control+z');
  expect((await fpc(page)).rooms[0].label_at).toBeUndefined();
  // the toolbar's turn and mirror buttons
  await page.evaluate(SG=>eval(SG)._fpTurn(),SG);
  expect((await fpc(page)).rotate).toEqual({landscape:90,portrait:'auto'});
  await page.evaluate(SG=>{const S=eval(SG);S._fpTurn();S._fpTurn();S._fpTurn();},SG);
  expect((await fpc(page)).rotate).toEqual({landscape:0,portrait:'auto'});
  const seq=[];for(let i=0;i<4;i++){await page.evaluate(SG=>eval(SG)._fpFlip(),SG);seq.push((await fpc(page)).mirror||'none');}
  expect(seq).toEqual(['horizontal','vertical','both','none']);
});

test('studio: import an empty floor plan from the AnyVac map',async({page})=>{
  await page.goto(base+'/?empty=1');
  await page.waitForFunction(()=>window.__h&&window.__h.card._fpInst);
  await page.evaluate(async v=>{await import('/room-overlay-card-studio.js?hacstag=777&v='+v);await customElements.get('room-overlay-card')._rocStudio.open({card:window.__h.card,hass:window.__h.hass});},VER);
  await page.waitForFunction(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;return!!(S&&S._fpView);});
  await page.evaluate(SG=>eval(SG)._fpImport(),SG);
  await page.waitForFunction(SG=>!!eval(SG)._app.querySelector('[data-fplink]'),SG);
  const links=await page.evaluate(SG=>[...eval(SG)._app.querySelectorAll('[data-fplink]')].map(s=>s.value),SG);
  expect(links).toEqual(['kitchen','bedroom','living_room','','bathroom']);
  await page.evaluate(SG=>{const s=eval(SG)._app.querySelector('[data-fplink$="_18"]');s.value='hall';s.dispatchEvent(new Event('change'));},SG);
  expect(await page.evaluate(SG=>eval(SG)._app.querySelectorAll('.fpimp-prev polygon').length,SG)).toBe(5);
  await page.evaluate(SG=>eval(SG)._app.querySelector('[data-act="fp-import-ok"]').click(),SG);
  const f=await fpc(page);
  expect(f.rooms.map(r=>r.room)).toEqual(['kitchen','bedroom','living_room','hall','bathroom']);
  expect(f.rooms.map(r=>r.polygon.length)).toEqual([10,10,8,4,4]);
  expect(f.rooms[2]).toMatchObject({lights:'light.living',climate:'climate.living',humidity:'sensor.living_room_h_humidity',floor:'wood'});
  expect(f.openings.length).toBe(4);
  expect(f.source).toMatchObject({anyvac:'sensor.kitchen_s8_anyvac_map',frame:'d4e8',origin_px:[800,752],mm_per_px:12.5});
  await page.waitForFunction(SG=>eval(SG)._card.shadowRoot.querySelectorAll('[data-rfp-hit]').length===5,SG);
  await page.keyboard.press('Control+z');
  expect((await fpc(page)).rooms).toBeUndefined();
});

test('studio: heating manifold and passes through walls (7.1.0)',async({page})=>{
  await page.goto(base+'/');await plan(page);await openStudio(page);
  // the manifold: a click inside a room places it, the tool goes back to select
  await page.evaluate(SG=>eval(SG)._fpTool('manifold'),SG);
  let q=await ptStudio(page,2.5,3.5);await page.mouse.click(q.x,q.y);
  let f=await fpc(page);
  const m=f.heating.manifold; // snapped like every placement (5 cm grid, nearby edges)
  expect(Math.hypot(m[0]-2.5,m[1]-3.5)).toBeLessThan(0.11);
  expect(await page.evaluate(SG=>eval(SG).fp.tool,SG)).toBe('select');
  // a pass: a click on a wall adds one (snapped onto the wall), the tool stays on
  const P=f.rooms[0].polygon,a=P[0],b=P[1],mid=[Math.round((a[0]+b[0])/2*100)/100,Math.round((a[1]+b[1])/2*100)/100];
  await page.evaluate(SG=>eval(SG)._fpTool('pass'),SG);
  q=await ptStudio(page,mid[0],mid[1]);await page.mouse.click(q.x,q.y);
  f=await fpc(page);
  expect(f.heating.passes).toEqual([{at:mid}]);
  expect(await page.evaluate(SG=>[eval(SG).fp.tool,eval(SG)._fpView.edit.querySelectorAll('[data-fp-pass]').length],SG)).toEqual(['pass',1]);
  // a click on the pass removes it; a click on the manifold with its tool removes it
  await page.mouse.click(q.x,q.y);
  expect((await fpc(page)).heating.passes).toBeUndefined();
  await page.evaluate(SG=>eval(SG)._fpTool('manifold'),SG);
  q=await ptStudio(page,m[0],m[1]);await page.mouse.click(q.x,q.y);
  expect((await fpc(page)).heating).toBeUndefined();
});
