// The card's own popup (8.25.0) in a real browser: what browser_mod did, without it. The remote in it is a small stand-in for
// universal-remote-card — a touchpad, a slider and a button that repeats while it is held.
'use strict';
const {test,expect}=require('@playwright/test');
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),IMG=path.join(ROOT,'demo/img/Rooms'),EXTRA=process.env.POPUP_REMOTE; // POPUP_REMOTE: the real card's file, for a check by hand
const SHELL=`<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0;background:#111;color:#eee}</style><script type="module">
class HA extends HTMLElement{constructor(){super();this.attachShadow({mode:'open'}).innerHTML='<div id="host" style="height:100vh"></div>';}}customElements.define('home-assistant',HA);document.body.appendChild(document.createElement('home-assistant'));
const root=document.querySelector('home-assistant').shadowRoot;
class Rem extends HTMLElement{setConfig(c){this.c=c;}set hass(h){this.h=h;if(!this.b){this.b=1;this.innerHTML='<div id="st" style="height:20px"></div><div id="pad" style="height:180px;background:#444;touch-action:none"></div><input id="sl" type="range" min="0" max="100" value="0" style="width:100%;height:40px;margin:0"><button id="hold" style="width:100%;height:50px;touch-action:none">+</button><button id="info" style="width:100%;height:50px">i</button>';
  const q=i=>this.querySelector('#'+i);let x=null,t;q('pad').onpointerdown=e=>{x=[e.clientX,e.clientY];q('pad').setPointerCapture(e.pointerId);};q('pad').onpointerup=e=>{const dx=e.clientX-x[0],dy=e.clientY-x[1];H.calls.push(['pad',Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up']);};
  q('sl').onchange=e=>H.calls.push(['seek',+e.target.value]);q('hold').onpointerdown=()=>{const f=()=>H.calls.push(['vol']);f();t=setInterval(f,80);};q('hold').onpointerup=q('hold').onpointercancel=()=>clearInterval(t);
  q('info').onclick=()=>this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:'media_player.tv'}}));}
  this.querySelector('#st').textContent=h.states['media_player.tv'].state;}}customElements.define('fake-remote',Rem);
class Stack extends HTMLElement{setConfig(c){this.k=c.cards.map(x=>{const e=document.createElement(x.type.startsWith('custom:')?x.type.slice(7):'fake-card');e.setConfig(x);this.appendChild(e);return e;});}set hass(h){this.k.forEach(e=>e.hass=h);}}customElements.define('fake-stack',Stack);
class Card extends HTMLElement{setConfig(c){this.c=c;}set hass(h){this.textContent=c2(this.c);}}const c2=c=>c.content||c.name||c.type;customElements.define('fake-card',Card);
window.loadCardHelpers=async()=>({createCardElement:c=>{const t=c.type==='vertical-stack'?'fake-stack':c.type.startsWith('custom:')?c.type.slice(7):'fake-card';const e=document.createElement(t);e.setConfig(c);return e;}});
// Home Assistant's dialogs: an entry in the history of their own, one step back when they close (dialogs/make-dialog-manager)
root.addEventListener('hass-more-info',e=>{H.more=(H.more||0)+1;history.replaceState({...history.state,opensDialog:true},'');history.pushState({dialog:'more'},'');const d=document.createElement('div');d.id='more';d.style.cssText='position:fixed;inset:20% 20%;z-index:8;background:#264';d.onclick=()=>{d.remove();history.back();};root.appendChild(d);});
window.addEventListener('popstate',e=>{if(e.state&&e.state.opensDialog){const d=root.getElementById('more');if(d)d.remove();}});
const H=window.H={calls:[],root};
H.hass={language:'en',locale:{language:'en'},user:{is_admin:true},themes:{},config:{},services:{light:{}},states:{'media_player.tv':{entity_id:'media_player.tv',state:'playing',attributes:{},last_changed:new Date().toISOString(),last_updated:new Date().toISOString()}},localize:()=>'',formatEntityState:x=>x.state,
  callWS:async()=>({}),callService:async(d,s,x)=>{H.calls.push([d,s,x]);}};
H.tv=s=>{H.hass={...H.hass,states:{...H.hass.states,'media_player.tv':{...H.hass.states['media_player.tv'],state:s}}};H.card.hass=H.hass;};
H.mount=async(act,more)=>{const c=H.card=document.createElement('room-overlay-card');c.setConfig({type:'custom:room-overlay-card',card_id:'t',actions:[{id:'tv',do:{action:'browser-mod-popup',title:'Living-room TV',size:'normal',content:{type:'vertical-stack',cards:[{type:'custom:fake-remote'}]}}}],
  rooms:[{id:'a',name:'A',base_image:'/Bedroom-svetlo-off.webp',zones:[Object.assign({id:'z',top:'10%',left:'10%',width:'30%',height:'30%',tap_action:act||{action:'shared',id:'tv'}},more)]},{id:'b',name:'B',base_image:'/Kitchen-svetlo-off.webp'}]});
  c.hass=H.hass;root.getElementById('host').replaceChildren(c);await new Promise(r=>setTimeout(r,350));};
H.pop=()=>{const e=[...root.querySelectorAll('.roc-popup')].filter(x=>!x.shadowRoot.querySelector('.out'));return e.length?e[e.length-1].shadowRoot:null;};
${EXTRA?"await import('/remote.js');":''}await import('/room-overlay-card.js');window.ready=true;</script>`;
let server,base;
test.beforeAll(async()=>{
  server=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;
    if(!/\.\w+$/.test(u)){r.writeHead(200,{'Content-Type':'text/html'});return r.end(SHELL);}
    const f=u==='/room-overlay-card.js'?path.join(ROOT,'room-overlay-card.js'):u==='/remote.js'&&EXTRA?EXTRA:path.join(IMG,path.basename(u));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'image/webp'});fs.createReadStream(f).pipe(r);});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server&&server.close());
const wait=(p,ms)=>p.waitForTimeout(ms);
async function open(page,act,more){page._err=[];page.on('pageerror',e=>page._err.push(e.message));await page.goto(base+'/start');await page.waitForFunction(()=>window.ready);await page.evaluate(()=>history.pushState({from:'/start'},'','/dash#room=a'));await page.evaluate(([a,m])=>H.mount(a,m),[act,more]);}
const zone=p=>p.evaluate(()=>{const r=H.card.shadowRoot.querySelector('[data-zone],[data-z]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});
const tapZone=async p=>{const z=await zone(p);await p.mouse.click(z.x,z.y);await wait(p,450);};
const isOpen=p=>p.evaluate(()=>!!H.pop()),calls=p=>p.evaluate(()=>H.calls.splice(0));
const at=(p,s)=>p.evaluate(s=>{const f=n=>{if(!n)return null;const e=n.querySelector(s);if(e)return e;for(const c of n.querySelectorAll('*'))if(c.shadowRoot){const x=f(c.shadowRoot);if(x)return x;}return null;};const r=f(H.pop()).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,t:r.top,w:r.width,h:r.height,b:r.bottom};},s);
const where=p=>p.evaluate(()=>location.pathname+location.hash);

test('browser-mod-popup without browser_mod: our popup, centred; closed by ×, beside it, Escape and back',async({page})=>{
  await page.setViewportSize({width:1200,height:800});await open(page);await tapZone(page);
  const p=await at(page,'.p');expect([Math.round(p.x),Math.round(p.y),p.w]).toEqual([600,400,580]);
  expect(await page.evaluate(()=>{const s=H.pop();return[s.querySelector('h2').textContent,s.querySelector('.p').getAttribute('role'),!!s.querySelector('fake-remote'),s.host.parentNode===H.root];})).toEqual(['Living-room TV','dialog',true,true]);
  expect(await calls(page)).toEqual([]);
  const x=await at(page,'header button');await page.mouse.click(x.x,x.y);await wait(page,300);expect(await isOpen(page)).toBe(false);expect(await where(page)).toBe('/dash#room=a');
  await tapZone(page);await page.mouse.click(30,400);await wait(page,300);expect(await isOpen(page)).toBe(false);
  await tapZone(page);await page.keyboard.press('Escape');await wait(page,300);expect(await isOpen(page)).toBe(false);
  await tapZone(page);await page.goBack();await wait(page,300);expect(await isOpen(page)).toBe(false);expect(await where(page)).toBe('/dash#room=a');
  // nothing of it is left in the history: one more step back leaves the dashboard
  await page.goBack();await wait(page,200);expect(await where(page)).toBe('/start');
  expect(await page.evaluate(()=>H.root.querySelectorAll('.roc-popup').length)).toBe(0);expect(page._err).toEqual([]);
});
test('with browser_mod installed browser-mod-popup is its popup, popup is ours',async({page})=>{
  await open(page,{action:'browser-mod-popup',title:'T',content:{type:'markdown',content:'x'}});await page.evaluate(()=>{H.hass={...H.hass,services:{browser_mod:{popup:{}}}};H.card.hass=H.hass;});
  await tapZone(page);expect(await isOpen(page)).toBe(false);expect((await calls(page)).map(c=>c.slice(0,2))).toEqual([['browser_mod','popup']]);
  await page.evaluate(()=>H.mount({action:'popup',title:'T',size:'wide',content:{type:'markdown',content:'Hello'}}));await tapZone(page);
  expect(await page.evaluate(()=>[H.pop().querySelector('.p').className,H.pop().querySelector('.b').textContent])).toEqual(['p wide','Hello']);expect(await calls(page)).toEqual([]);
});
test('the other ways to ask browser_mod for a popup, and an empty one',async({page})=>{
  await open(page,{action:'perform-action',perform_action:'browser_mod.popup',data:{title:'S',content:'Text only'}});await tapZone(page);expect(await page.evaluate(()=>H.pop().querySelector('.b').textContent)).toBe('Text only');
  await page.keyboard.press('Escape');await wait(page,300);
  await page.evaluate(()=>H.mount({action:'fire-dom-event',browser_mod:{service:'browser_mod.popup',data:{title:'F',size:'fullscreen'}}}));await tapZone(page);
  const p=await at(page,'.p'),v=page.viewportSize();expect([p.w,p.h]).toEqual([v.width,v.height]);expect(await page.evaluate(()=>H.pop().querySelector('.b').textContent)).toBe('This popup has no content.');
  expect(await calls(page)).toEqual([]);
});
test('it follows the states and stays open when the card is drawn anew, replaced or shows another room',async({page})=>{
  await open(page);await tapZone(page);const st=()=>page.evaluate(()=>H.pop().querySelector('#st').textContent);expect(await st()).toBe('playing');
  await page.evaluate(()=>H.tv('paused'));expect(await st()).toBe('paused');
  await page.evaluate(()=>H.card._render());expect(await isOpen(page)).toBe(true);
  await page.evaluate(()=>H.mount());await page.evaluate(()=>H.tv('idle'));expect(await st()).toBe('idle'); // a dashboard save
  await page.evaluate(()=>H.card._switchRoom(1,1,false));await wait(page,500);await page.evaluate(()=>H.tv('off'));expect(await st()).toBe('off');
  const room=await where(page);await page.goBack();await wait(page,300);expect(await isOpen(page)).toBe(false);expect(await where(page)).toBe(room); // back closes it and the room stays
  // gone to another page: closed
  await page.evaluate(()=>H.mount());await tapZone(page);await page.evaluate(()=>{history.pushState(null,'','/other');window.dispatchEvent(new Event('location-changed'));});await wait(page,300);expect(await isOpen(page)).toBe(false);expect(await where(page)).toBe('/other');
});
test('more-info opened from it lies above and closing that leaves the popup open',async({page})=>{
  await open(page);await tapZone(page);const i=await at(page,'#info');await page.mouse.click(i.x,i.y);await wait(page,100);
  const v=page.viewportSize();expect(await page.evaluate(([x,y])=>H.root.elementFromPoint(x,y).id,[v.width/2,v.height/2])).toBe('more');
  await page.goBack();await wait(page,200);expect(await page.evaluate(()=>!!H.root.getElementById('more'))).toBe(false);expect(await isOpen(page)).toBe(true);
  await page.mouse.click(i.x,i.y);await wait(page,100);await page.mouse.click(v.width/2,v.height/2);await wait(page,200);expect(await isOpen(page)).toBe(true);
  await page.goBack();await wait(page,300);expect(await isOpen(page)).toBe(false);expect(await where(page)).toBe('/dash#room=a');
});
test('mouse: a drag that ends beside the popup does not close it',async({page})=>{
  await open(page);await tapZone(page);const d=await at(page,'#pad');await page.mouse.move(d.x,d.y);await page.mouse.down();await page.mouse.move(10,d.y,{steps:5});await page.mouse.up();await wait(page,250);
  expect(await isOpen(page)).toBe(true);expect(await calls(page)).toEqual([['pad','left']]);
  const s=await at(page,'#sl');await page.mouse.move(s.l+8,s.y);await page.mouse.down();await page.mouse.move(s.l+s.w+80,s.y,{steps:6});await page.mouse.up();await wait(page,250);expect(await isOpen(page)).toBe(true);expect(await calls(page)).toEqual([['seek',100]]);
});
test.describe('a phone and a finger',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:393,height:851}});
  const touch=async page=>{const c=await page.context().newCDPSession(page);return(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});};
  test('from the bottom edge; opened by a hold; the remote works; a tap beside it or a pull closes it',async({page})=>{
    await open(page,{action:'none'},{hold_action:{action:'shared',id:'tv'}});const T=await touch(page),z=await zone(page);
    // opened by a hold: letting the finger go does not close it
    await T('touchStart',z.x,z.y);await wait(page,1100);await T('touchEnd');await wait(page,600);expect(await isOpen(page)).toBe(true);
    const p=await at(page,'.p');expect([p.l,p.w,Math.round(p.b)]).toEqual([0,393,851]);
    const swipe=async(a,dx,dy)=>{await T('touchStart',a.x,a.y);for(let k=1;k<=6;k++)await T('touchMove',a.x+dx*k/6,a.y+dy*k/6);await T('touchEnd');await wait(page,250);};
    const d=await at(page,'#pad');await swipe(d,90,0);await swipe(d,0,60);await swipe(d,0,-400);expect(await calls(page)).toEqual([['pad','right'],['pad','down'],['pad','up']]);expect(await isOpen(page)).toBe(true);
    const h=await at(page,'#hold');await T('touchStart',h.x,h.y);await wait(page,700);await T('touchEnd');await wait(page,100);const n=(await calls(page)).length;expect(n).toBeGreaterThan(4);await wait(page,300);expect((await calls(page)).length).toBe(0);
    const s=await at(page,'#sl');await swipe({x:s.l+10,y:s.y},s.w/2,0);const k=await calls(page);expect(k.length).toBe(1);expect(k[0][1]).toBeGreaterThan(30);
    // the header: a short pull comes back, a long one closes
    const hd=await at(page,'h2');await swipe(hd,0,40);expect(await isOpen(page)).toBe(true);await wait(page,200);expect(Math.round((await at(page,'.p')).b)).toBe(851);
    await swipe(hd,0,160);await wait(page,200);expect(await isOpen(page)).toBe(false);
    await T('touchStart',z.x,z.y);await wait(page,1100);await T('touchEnd');await wait(page,400);await page.touchscreen.tap(200,30);await wait(page,300);expect(await isOpen(page)).toBe(false);expect(page._err).toEqual([]);
  });
});
