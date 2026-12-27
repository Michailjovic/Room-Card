// Pictures made smaller before the upload, and the next room's pictures unpacked beforehand (8.17.0).
// Canvas, WebP and createImageBitmap exist only in a real browser.
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
let server,base,uploads=[];
const DOT=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
test.beforeAll(async()=>{
  server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://x');
    if(u.pathname==='/api/image/upload'){const b=[];req.on('data',d=>b.push(d));req.on('end',()=>{const t=Buffer.concat(b).toString('latin1');uploads.push({type:(/Content-Type: ([^\r\n]+)/.exec(t)||[])[1],name:(/filename="([^"]+)"/.exec(t)||[])[1],size:Buffer.concat(b).length});res.writeHead(200,{'content-type':'application/json'});res.end('{"id":"up'+uploads.length+'"}');});return;}
    if(u.pathname==='/local/big.png'||u.pathname==='/local/big.webp'){ // a heavy picture in the config; the WebP is "there" once the test says so
      if(u.pathname.endsWith('.webp')&&!server._webp){res.writeHead(404);res.end();return;}
      res.writeHead(200,{'content-type':'image/png','content-length':server._png.length});res.end(req.method==='HEAD'?undefined:server._png);return;}
    const map={'/':path.join(__dirname,'harness','studio-shell.html'),'/room-overlay-card.js':path.join(ROOT,'room-overlay-card.js'),'/room-overlay-card-studio.js':path.join(ROOT,'room-overlay-card-studio.js')};
    const f=map[u.pathname];if(!f){res.writeHead(404);res.end('nope');return;}
    res.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript','Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
  });
  server._png=DOT;await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server&&server.close());
// noise compresses badly, like a photo; `hole` leaves a transparent corner
const draw=`window.__pic=async(w,h,type,hole)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#246');g.addColorStop(1,'#fa7');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){x.fillStyle='hsl('+(i*37%360)+' 60% '+(20+i%60)+'%)';x.fillRect((i*7919)%w,(i*104729)%h,6+i%9,3+i%7);}if(hole)x.clearRect(0,0,w/3,h/3);
  const b=await new Promise(r=>c.toBlob(r,type,.95));return new File([b],'My photo.'+type.split('/')[1],{type});};`;
async function studio(page){
  await page.goto(base+'/');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);await page.evaluate(draw);
  await page.evaluate(()=>{window.__h.hass.fetchWithAuth=(u,o)=>fetch(u,o);});
  await page.evaluate(()=>window.__h.card.shadowRoot.querySelector('.tm-studio').click());
  await page.waitForFunction(()=>{const S=customElements.get('room-overlay-card')._rocStudio?.Studio.current;return !!(S&&S._card&&S._card._rendered);});
}

test('a chosen picture is scaled, and leaves as a kind Home Assistant takes',async({page})=>{
  await studio(page);
  const r=await page.evaluate(async()=>{
    const C=customElements.get('room-overlay-card'),P=C._rocStudio.pics,I=C._rocInternals,o={};
    const go=async(k,f,max)=>{const x=await P.prepare(I,f,max);o[k]={type:x.file.type,name:x.file.name,w:x.w,h:x.h,same:x.same,alpha:!!x.alpha,smaller:x.to<x.from};};
    await go('photo',await __pic(4000,3000,'image/jpeg'));
    await go('webp',await __pic(1600,756,'image/webp'));
    await go('webpHole',await __pic(1600,756,'image/webp',true));
    await go('small',await __pic(800,600,'image/jpeg'));
    await go('plan',await __pic(4000,3000,'image/jpeg'),4096);
    await go('broken',new File(['not a picture'],'x.png',{type:'image/png'}));
    await go('svg',new File(['<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="100" height="200" fill="red"/></svg>'],'plan.svg',{type:'image/svg+xml'}));
    return o;
  });
  expect(r.photo).toEqual({type:'image/jpeg',name:'My photo.jpg',w:2048,h:1536,same:false,alpha:false,smaller:true});
  expect([r.webp.type,r.webp.name,r.webp.w]).toEqual(['image/jpeg','My photo.jpg',1600]);   // HA refuses WebP
  expect([r.webpHole.type,r.webpHole.alpha]).toEqual(['image/png',true]);                    // …and a JPEG has no holes
  expect(r.small.w).toBe(800);
  expect(r.plan.w).toBe(4000);
  expect([r.broken.same,r.broken.type]).toEqual([true,'image/png']);
  expect([r.svg.type,r.svg.w]).toEqual(['image/png',300]);
});

test('the photo field has an Upload button; the address and what was saved show in the form',async({page})=>{
  await studio(page);uploads=[];
  await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;S.goRoom?S.goRoom():0;S.sel=null;S.cardSel=null;S._syncProps(true);});
  const btn=page.locator('dialog.roc-studio [data-act="pic-upload"]').first();await expect(btn).toBeVisible();
  const h=await page.evaluateHandle(async()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;const f=await __pic(3000,2000,'image/jpeg');const i=S._propsPane.querySelector('.pf-urlw input[type=file]');const d=new DataTransfer();d.items.add(f);i.files=d.files;i.dispatchEvent(new Event('change'));return i;});
  void h;
  await expect.poll(()=>page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;const r=S.work.rooms?S.work.rooms[S.roomIdx]:S.work;return S.global||!r?S.work.base_image:(r.base_image||S.work.base_image);})).toBe('/api/image/serve/up1/original');
  expect(uploads[0].type).toBe('image/jpeg');expect(uploads[0].name).toBe('My photo.jpg');
  await expect(page.locator('dialog.roc-studio .pf-upm').first()).toContainText('2048 × 1365');
});

test('a heavy picture in the check: smaller, as a WebP to download or straight into Home Assistant',async({page})=>{
  await studio(page);uploads=[];
  server._png=Buffer.from(await page.evaluate(async()=>{const f=await __pic(2600,1500,'image/png');return new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(f);});}),'base64');
  expect(server._png.length).toBeGreaterThan(700*1024);server._webp=false;
  await page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;
    const c=JSON.parse(JSON.stringify(S.work));c.base_image='/local/big.png';(c.rooms||[]).slice(0,1).forEach(r=>{r.base_image='/local/big.png';});S._commit(c,'studio');});
  const dlg=page.locator('dialog.roc-studio');
  const open=async()=>{await dlg.locator('.vbtn').click();await dlg.locator('[data-act="cc-shrink"]').click();await expect(dlg.locator('[data-way="webp"]')).toBeVisible();};
  const at=()=>page.evaluate(()=>{const S=customElements.get('room-overlay-card')._rocStudio.Studio.current;return JSON.stringify(S.work).split('/local/big.png').length-1+'|'+S.work.base_image;});
  await open();
  await expect(dlg.locator('[data-pic-msg]')).toContainText('2600 × 1500');
  const [dl]=await Promise.all([page.waitForEvent('download'),dlg.locator('[data-act="pic-dl"]').click()]);
  expect(dl.suggestedFilename()).toBe('big.webp');
  await dlg.locator('[data-act="pic-there"]').click();
  await expect(dlg.locator('[data-way="webp"] .cc-m')).toContainText('/local/big.webp');          // not there yet: says so, changes nothing
  expect((await at()).split('|')[1]).toBe('/local/big.png');
  server._webp=true;await dlg.locator('[data-act="pic-there"]').click();
  await expect.poll(at).toBe('0|/local/big.webp');
  await page.evaluate(()=>customElements.get('room-overlay-card')._rocStudio.Studio.current.undo());
  expect((await at()).split('|')[1]).toBe('/local/big.png');
  await open();await dlg.locator('[data-act="pic-ha"]').click();
  await expect.poll(at).toBe('0|/api/image/serve/up1/original');
  expect(uploads[0].type).toBe('image/jpeg');
});

test('once the page has settled, the pictures of the next rooms are unpacked, photos first',async({page})=>{
  server._png=DOT;
  await page.addInitScript(()=>{const d=HTMLImageElement.prototype.decode;window.__dec=[];HTMLImageElement.prototype.decode=function(){if(/\?/.test(this._rocUrl||''))window.__dec.push(this._rocUrl.split('?')[1]);return d.call(this);};});
  await page.goto(base+'/');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),P=n=>'/local/big.png?'+n,room=(id,x)=>Object.assign({id,name:id,base_image:P(id)},x);
    const c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:400px;height:300px';
    c.setConfig({type:'custom:room-overlay-card',card_id:'ahead',rooms:[room('r0'),room('r1',{overlays:[{id:'on',image:P('on')},{id:'off',image:P('off'),visible:{entity:'light.none',state:'on'}}]}),room('r2'),room('r3'),room('r4')]});
    c.hass=Object.assign({},window.__h.hass);document.body.appendChild(c);window.__dec.length=0;
    await wait(300);const early=window.__dec.length;await wait(1500);const first=window.__dec.slice();
    window.__dec.length=0;c._switchRoom(2,1,true);await wait(1800);return{early,first,then:window.__dec.slice()};
  });
  expect(r.early).toBe(0);
  expect(r.first).toEqual(['r1','r4','on']);        // one step either way; the overlay that is off is not needed
  expect(r.then).toEqual(['r3','r1','on']);
});

// 8.17.0: a projection screen — a cover that knows only up and down, drawn for as long as it travels
test('a screen without a position rolls down for its travel time, turns round where it is, and is found half way',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:600px;height:400px';
    const cov=(st,ago,f)=>({entity_id:'cover.s',state:st,last_changed:new Date(Date.now()-ago).toISOString(),attributes:{supported_features:f||3,current_position:st==='closed'?0:100}});
    const set=(st,ago,f)=>{c.hass=Object.assign({},window.__h.hass,{states:Object.assign({},window.__h.hass.states,{'cover.s':cov(st,ago,f)})});};
    const room=(id,x)=>Object.assign({id,name:id,aspect_ratio:'3/2',base_image:'/local/big.png?'+id},x);
    c.setConfig({type:'custom:room-overlay-card',card_id:'scr',aspect_ratio:'3/2',rooms:[room('r0',{blinds:[{id:'s',entity:'cover.s',attribute:'current_position',min:100,max:0,top:'10%',left:'20%',width:'50%',height:'60%',blind_type:'screen',travel:2,control:{buttons:['up','stop','down'],presets:[{position:50}]}}]}),room('r1')]});
    set('open',9e5);document.body.appendChild(c);await wait(400);
    const at=()=>{const g=c.shadowRoot.querySelector('[data-gauge="__bl_s"]');return Math.round(g.querySelector('.gfill').getBoundingClientRect().height/g.getBoundingClientRect().height*100);};
    const o={open:at()};
    set('closed',0);await wait(1000);o.half=at();set('closed',1000);await wait(100);o.again=at();
    set('open',0);await wait(300);o.turned=at();await wait(1500);o.up=at();
    set('closed',0);await wait(100);c._switchRoom(1,1,true);await wait(700);c._switchRoom(0,-1,true);await wait(200);o.found=at();await wait(1300);o.down=at();
    const cc=c.shadowRoot.querySelector('.roc-cc'),vis=()=>[...cc.querySelectorAll('button,.cc-rail')].filter(b=>b.style.display!=='none').map(b=>b.getAttribute('aria-label')||b.className).join();
    o.can=vis();set('open',9e5,15);await wait(300);o.all=vis();return o;
  });
  expect(r.open).toBe(0);expect(r.half).toBeGreaterThan(35);expect(r.half).toBeLessThan(65);
  expect(Math.abs(r.again-r.half)).toBeLessThan(20);            // the same run told again does not start over
  expect(r.turned).toBeLessThan(r.again);expect(r.turned).toBeGreaterThan(10);expect(r.up).toBe(0);
  expect(r.found).toBeGreaterThan(30);expect(r.found).toBeLessThan(75);expect(r.down).toBe(100);
  expect(r.can).toBe('Open,Close');expect(r.all).toBe('Open,cc-rail,Close,cc-preset,Stop');
});

// 8.18.0: a film on the screen — only when it is down and the condition holds, never two shots at once, nothing left behind
test('a film runs on the screen when it is down, and leaves nothing behind',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:900px;height:600px';
    const st=(id,s,ago,a)=>({entity_id:id,state:s,last_changed:new Date(Date.now()-ago).toISOString(),attributes:a||{}});
    const set=(cv,ago,pr)=>{c.hass=Object.assign({},window.__h.hass,{states:Object.assign({},window.__h.hass.states,{'cover.s':st('cover.s',cv,ago,{supported_features:3,current_position:cv==='closed'?0:100}),'media_player.p':st('media_player.p',pr,ago)})});};
    const blind=x=>Object.assign({id:'s',entity:'cover.s',top:'10%',left:'20%',width:'50%',height:'60%',z_index:7,blind_type:'screen',travel:1,clip_path:'polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)',film:{when:[{entity:'media_player.p',state:'playing'}]}},x);
    const cfg=x=>({type:'custom:room-overlay-card',card_id:'film',aspect_ratio:'3/2',base_image:'/local/big.png?f',blinds:[blind(x)]});
    c.setConfig(cfg());set('open',9e5,'playing');document.body.appendChild(c);await wait(400);
    const S=c.shadowRoot,n=()=>S.querySelectorAll('.roc-film').length+'/'+S.querySelectorAll('.roc-film-s').length+'/'+S.querySelectorAll('.roc-film-p>svg').length;
    const o={up:n()};
    set('closed',0,'playing');await wait(500);o.moving=n();await wait(1100);o.down=n();
    const g=S.querySelector('[data-gauge="__bl_s"]'),f=S.querySelector('.roc-film'),k=f.querySelector('.roc-film-p>svg:last-child');
    o.opacity=getComputedStyle(f).opacity;await wait(700);o.shown=getComputedStyle(f).opacity;o.clip=getComputedStyle(g).clipPath;
    const m=()=>getComputedStyle(k).transform;const m0=m();await wait(400);o.moves=m0!==m();
    o.ids=new Set([...S.querySelectorAll('.roc-film-p [id]')].map(e=>e.id)).size===S.querySelectorAll('.roc-film-p [id]').length;
    set('closed',5e3,'idle');await wait(1200);o.idle=n();
    set('closed',9e5,'playing');await wait(100);o.again=n();set('open',0,'playing');await wait(1200);o.rolled=n();
    c.setConfig(cfg({film:{when:{entity:'media_player.p',state:'playing'},image:'/local/big.png?own'}}));set('closed',9e5,'playing');await wait(300);
    o.own=(S.querySelector('.roc-film-p img')||{getAttribute(){}}).getAttribute('src')+' '+S.querySelectorAll('.roc-film-p>svg').length;return o;
  });
  expect(r.up).toBe('0/0/0');expect(r.moving).toBe('0/0/0');expect(r.down).toMatch(/^1\/1\/[1-9]$/);
  expect(Number(r.shown)).toBeGreaterThan(.9);expect(r.clip).toContain('polygon');expect(r.moves).toBe(true);expect(r.ids).toBe(true);
  expect(r.idle).toBe('0/0/0');expect(r.again).toMatch(/^1\/1\/[1-9]$/);expect(r.rolled).toBe('0/0/0');expect(r.own).toBe('/local/big.png?own 0');
});

// 8.19.0: the picture of what the player plays is on the screen; without one the drawn film, and a gap between two videos does not flash
test('the screen shows the picture of what the player plays',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>window.__h&&window.__h.card._rendered===true);
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:900px;height:600px';
    const pic=(w,h,col)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.fillStyle=col;x.fillRect(0,0,w,h);return k.toDataURL('image/png');};
    const wide=pic(320,180,'#a33'),tall=pic(120,180,'#3a3'),st=(id,s,a)=>({entity_id:id,state:s,last_changed:new Date(Date.now()-9e5).toISOString(),attributes:a||{}});
    const set=(pr,a,tv)=>{c.hass=Object.assign({},window.__h.hass,{states:Object.assign({},window.__h.hass.states,{'cover.s':st('cover.s','closed',{supported_features:3,current_position:0}),'media_player.tv':st('media_player.tv',tv||'on'),'media_player.c':st('media_player.c',pr,a)})});};
    c.setConfig({type:'custom:room-overlay-card',card_id:'art',aspect_ratio:'3/2',base_image:'/local/big.png?f',blinds:[{id:'s',entity:'cover.s',top:'10%',left:'20%',width:'50%',height:'60%',blind_type:'screen',film:{when:{entity:'media_player.tv',state:'on'},player:'media_player.c'}}]});
    set('off');document.body.appendChild(c);await wait(500);
    const S=c.shadowRoot,n=()=>S.querySelectorAll('.roc-film-p>svg').length>0?'drawn':[...S.querySelectorAll('.roc-film-i')].map(e=>e.className+' '+(e.lastChild.src===wide?'wide':e.lastChild.src===tall?'tall':'?')).join('|')||'none';
    const o={first:n()};
    set('playing',{entity_picture:wide});await wait(1300);o.wide=n();o.light=S.querySelector('.roc-film-s').className;o.glow=getComputedStyle(S.querySelector('.roc-film-s')).opacity;o.fit=getComputedStyle(S.querySelector('.roc-film-i>img')).objectFit;
    const e0=S.querySelector('.roc-film-i');set('paused',{entity_picture:wide});await wait(100);o.same=S.querySelector('.roc-film-i')===e0;
    set('off');await wait(1500);o.gap=n();set('playing',{entity_picture:wide});await wait(200);o.back=S.querySelector('.roc-film-i')===e0;
    set('playing',{entity_picture:tall});await wait(1300);o.tall=n();o.tfit=getComputedStyle(S.querySelector('.roc-film-i').lastChild).objectFit;
    set('idle',{entity_picture:tall});await wait(6500);o.after=n();o.dark=S.querySelector('.roc-film-s').className;
    set('playing',{entity_picture:'/local/does-not-exist.png?404'});await wait(700);o.bad=n();
    set('playing',{entity_picture:wide},'off');await wait(1200);o.off=S.querySelectorAll('.roc-film,.roc-film-s').length;
    set('off');await wait(300);const pic0=S.querySelector('.roc-film-p');c.remove();await wait(9300);const old=pic0.firstElementChild;document.body.appendChild(c);await wait(300);
    o.returned=n();o.runs=S.querySelector('.roc-film-p').firstElementChild!==old;return o;
  });
  expect(r.first).toBe('drawn');expect(r.wide).toBe('roc-film-i on wide');expect(r.light).toContain('art');expect(Number(r.glow)).toBeCloseTo(.5,1);expect(r.fit).toBe('cover');expect(r.same).toBe(true);
  expect(r.gap).toBe('roc-film-i on wide');expect(r.back).toBe(true);expect(r.tall).toBe('roc-film-i tall on tall');expect(r.tfit).toBe('contain');
  expect(r.after).toBe('drawn');expect(r.dark).not.toContain('art');expect(r.bad).toBe('drawn');expect(r.off).toBe(0);expect(r.returned).toBe('drawn');expect(r.runs).toBe(true); // …and it goes on when the card comes back to the page
});
// 8.21.0: the cloth of the screen is lit like the photo: the wall around it, and the photo's filter; the film is not
test('the cloth of a projection screen takes the light of the room',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>customElements.get('room-overlay-card'));
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),wall=c=>{const k=document.createElement('canvas');k.width=300;k.height=200;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,300,200);return k.toDataURL();};
    const st=(on,film)=>({states:{'cover.s':{entity_id:'cover.s',state:'closed',last_changed:new Date(Date.now()-9e5).toISOString(),attributes:{current_position:0,supported_features:15}},'light.l':{entity_id:'light.l',state:on?'on':'off',attributes:{}},'media_player.p':{entity_id:'media_player.p',state:film?'on':'off',attributes:{}}},language:'en',callService(){}});
    const c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:600px';document.body.appendChild(c);const o={};
    const cfg=w=>({type:'custom:room-overlay-card',card_id:'cl',aspect_ratio:'3/2',base_image:wall(w),filter_transition:'0s',filter_conditions:[{condition:{entity:'light.l',state:'on'},filter:'brightness(1.5)'},{filter:'brightness(0.5)'}],
      blinds:[{id:'s',entity:'cover.s',top:'20%',left:'30%',width:'40%',height:'50%',blind_type:'screen',film:{when:{entity:'media_player.p',state:'on'}}}]});
    const el=()=>c.shadowRoot.querySelector('.roc-cloth'),k=()=>/rgb\((\d+), (\d+), (\d+)\)/.exec(el().style.background).slice(1).map(Number);
    c.setConfig(cfg('#142840'));c.hass=st(false);await wait(500);o.dark=k();o.night=el().style.filter;
    c.hass=st(true);await wait(100);o.lamp=el().style.filter;o.photo=c.shadowRoot.querySelector('.base').style.filter;
    c.hass=st(true,true);await wait(300);o.film=!!c.shadowRoot.querySelector('.roc-film.on');o.inside=el().contains(c.shadowRoot.querySelector('.roc-film'));
    c.setConfig(cfg('#e0e0e0'));c.hass=st(false);await wait(500);o.bright=k();c.remove();return o;
  });
  expect(r.dark[0]).toBeLessThan(80);expect(r.dark[2]).toBeGreaterThan(r.dark[0]);expect(r.bright).toEqual([255,255,255]);
  expect(r.night).toBe('brightness(0.5)');expect(r.lamp).toBe('brightness(1.5)');expect(r.photo).toBe(r.lamp);expect(r.film).toBe(true);expect(r.inside).toBe(false);
});
// 8.23.0: several sources: an image entity counts only with a time as its state and goes before a player, a new token is the same picture
test('a TV with several sources shows the one that plays',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>customElements.get('room-tv-screen'));
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),o={},U='/local/big.png?token=',at=s=>new Date(Date.UTC(2026,0,1,20,0,s)).toISOString();
    const st=x=>({states:Object.fromEntries(Object.entries(Object.assign({'media_player.y':['off',null,0],'image.a':['unknown',U+'a1',0],'image.b':['unknown',U+'b1',0],'media_player.tv':['on',null,0]},x)).map(([id,v])=>[id,{entity_id:id,state:v[0],last_changed:at(v[2]),attributes:v[1]?{entity_picture:v[1]}:{}}])),language:'en',callService(){}});
    const c=document.createElement('room-tv-screen');c.style.cssText='display:block;width:400px';c.setConfig({player:['media_player.y','image.a','image.b'],when:{entity:'media_player.tv',state:'on'}});document.body.appendChild(c);
    const pics=()=>[...c.shadowRoot.querySelectorAll('.roc-film-i')],see=()=>{const p=pics();return p.length?p[p.length-1].lastChild.getAttribute('src'):c.shadowRoot.querySelector('.roc-film.on svg')?'film':'off';};
    c.hass=st({});await wait(200);o.none=see();
    c.hass=st({'image.a':['T1',U+'a1',5]});await wait(1300);o.a=see();const e0=pics()[0];
    c.hass=st({'image.a':['T1',U+'a2',5]});await wait(400);o.token=pics().length===1&&pics()[0]===e0;
    c.hass=st({'image.a':['T2',U+'a2',9]});await wait(1300);o.next=see();
    c.hass=st({'image.a':['T2',U+'a2',9],'media_player.y':['paused','/local/big.png?yt',20]});await wait(1300);o.pause=see();
    c.hass=st({'media_player.y':['playing','/local/big.png?yt',20]});await wait(1300);o.last=see();
    c.hass=st({'image.b':['T3',U+'b1',30],'media_player.y':['off','/local/big.png?yt',31]});await wait(1300);o.b=see();
    c.hass=st({'media_player.tv':['off',null,40]});await wait(1200);o.off=see();c.remove();return o;
  });
  expect(r).toEqual({none:'film',a:'/local/big.png?token=a1&state=T1',token:true,next:'/local/big.png?token=a2&state=T2',pause:'/local/big.png?token=a2&state=T2',last:'/local/big.png?yt',b:'/local/big.png?token=b1&state=T3',off:'off'});
});
// 8.21.0: a TV: the picture of the player when it has one, the drawn film while the TV is on, nothing when it is off
test('a TV on the photo shows what it plays, or the film while it is on',async({page})=>{
  await page.goto(base+'/');await page.waitForFunction(()=>customElements.get('room-tv-screen'));
  const r=await page.evaluate(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),k=document.createElement('canvas');k.width=480;k.height=360;k.getContext('2d').fillRect(0,0,480,360);const pic=k.toDataURL(),o={};
    const st=(play,on,p)=>({states:{'media_player.y':{entity_id:'media_player.y',state:play,attributes:p?{entity_picture:p}:{}},'media_player.tv':{entity_id:'media_player.tv',state:on,attributes:{}}},language:'en',callService(){}});
    const c=document.createElement('room-overlay-card');c.style.cssText='display:block;width:600px';document.body.appendChild(c);
    const cfg=card=>({type:'custom:room-overlay-card',card_id:'tv',aspect_ratio:'3/2',base_image:'/local/big.png?f',elements:[{id:'tv',top:'20%',left:'20%',width:'30%',height:'30%',card:Object.assign({type:'custom:room-tv-screen',player:'media_player.y',corners:[[10,0],[100,20],[90,90],[0,100]]},card)}]});
    c.setConfig(cfg({when:{entity:'media_player.tv',state:'on'},light:20}));
    const R=()=>c.shadowRoot.querySelector('room-tv-screen').shadowRoot,see=()=>{const f=R().querySelector('.roc-film.on');return!f?'off':f.classList.contains('full')?'picture':f.querySelector('svg')?'film':'?';};
    c.hass=st('off','off');await wait(200);o.off=see();
    c.hass=st('idle','on');await wait(200);o.on=see();o.light=getComputedStyle(R().querySelector('.roc-film-s')).getPropertyValue('--fl');
    c.hass=st('playing','on',pic);await wait(1300);o.play=see();o.fit=getComputedStyle(R().querySelector('.roc-film-i img')).objectFit;
    c.hass=st('off','off');await wait(1100);o.end=see();o.left=R().querySelectorAll('.roc-film,.roc-film-s').length;
    c.hass=st('playing','off',pic);await wait(500);o.stale=see();o.m=R().querySelector('.scr').style.transform.slice(0,8);o.tap=getComputedStyle(c.shadowRoot.querySelector('.elcont')).pointerEvents;
    c.hass=st('off','off');await wait(1100);c.setConfig(cfg({}));c.hass=st('idle','off');await wait(300);o.own=see();
    try{document.createElement('room-tv-screen').setConfig({corners:[[0,0],[100,100],[100,0],[0,100]]});o.fold='ok';}catch(e){o.fold='refused';}
    c.remove();return o;
  });
  expect(r).toEqual({off:'off',on:'film',light:'0.2',play:'picture',fit:'cover',end:'off',left:0,stale:'picture',m:'matrix3d',tap:'none',own:'film',fold:'refused'});
});
