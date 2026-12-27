#!/usr/bin/env node
/* The pictures of the README and the guides, taken from the live demo (demo/):
 *   npm run shots                       all of them -> screenshots/*.webp
 *   npm run shots -- overview hero      only these
 * Needs Playwright's Chromium (npx playwright install chromium). The demo's clock is set to an evening
 * (SHOT_TIME changes it), SHOT_OUT is another folder to write to. Chromium also writes the WebP files —
 * the animated ones are put together here, frame by frame — so no image tool is needed. */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('@playwright/test');
const ROOT=path.resolve(__dirname,'..'),OUT=process.env.SHOT_OUT||path.join(ROOT,'screenshots');
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const LAND=[1467,762],PORT=[800,1280],PHONE=[412,892],STUDIO=[1440,900];

// ---- what can be done with the page
const wait=ms=>p=>p.waitForTimeout(ms);
const open=(id,item)=>p=>p.evaluate(([s,i])=>__demo.card._openSection(s,i),[id,item]);
const page=id=>p=>p.evaluate(r=>{const c=__demo.card;c._switchRoom(c._config.rooms.findIndex(x=>x.id===r));},id);
const act=a=>p=>p.evaluate(x=>__demo.card._execAct(x),a);
const lights=on=>p=>p.evaluate(o=>['1','2','3'].forEach(i=>__demo.callService('light',o?'turn_on':'turn_off',o?{brightness:200}:{},{entity_id:'light.panel_living_room_'+i})),on);
// a clean of the whole flat, 40 % done
const job=p=>p.evaluate(()=>{const d=__demo;d.cleanStep(d.HOME.plan(['Corridor','Kitchen','Living room','Bathroom','Bedroom'],'both'),0.4);d.push();});
const studio=room=>async p=>{await page(room||'living_room')(p);await p.evaluate(()=>document.getElementById('studio').click());await p.waitForSelector('dialog.roc-studio .outline, .roc-studio .outline');await p.waitForTimeout(1800);await p.evaluate(()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());};
// a tap with a ring that shows where, for the animated ones; `sel` is searched through the shadow roots
const spot=(p,x,y)=>p.evaluate(([a,b])=>{let r=document.getElementById('shot-tap');if(!r){r=document.createElement('div');r.id='shot-tap';r.popover='manual';document.body.appendChild(r);}
  (document.querySelector('dialog[open]')||document.body).appendChild(r);r.style.cssText='position:fixed;margin:0;padding:0;box-sizing:border-box;width:44px;height:44px;border:3px solid #fff;border-radius:50%;background:rgba(255,255,255,.28);pointer-events:none;overflow:visible;inset:auto;left:'+(a-22)+'px;top:'+(b-22)+'px';
  r.showPopover();clearTimeout(r._t);r._t=setTimeout(()=>r.hidePopover(),420);},[x,y]);
const at=async(p,sel,n)=>{const b=await p.locator(sel).nth(n||0).boundingBox();if(!b)throw new Error('nothing to tap: '+sel);return[b.x+b.width/2,b.y+b.height/2];};
const tap=(sel,n)=>async p=>{const[x,y]=await at(p,sel,n);await spot(p,x,y);await p.waitForTimeout(180);await p.mouse.click(x,y);};
const drag=(from,to)=>async p=>{const a=typeof from==='string'?await at(p,from):from;await p.mouse.move(a[0],a[1]);await p.mouse.down();for(let i=1;i<=14;i++){await p.mouse.move(a[0]+(to[0]-a[0])*i/14,a[1]+(to[1]-a[1])*i/14);await p.waitForTimeout(70);}await p.mouse.up();};
const hold=(sel,n)=>async p=>{const[x,y]=await at(p,sel,n);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(350);};
const theme=(t,turn)=>p=>p.evaluate(([n,r])=>{const c=JSON.parse(JSON.stringify(__demo.card._config)),f=c.rooms.find(x=>x.floorplan).floorplan;f.theme=n;f.rotate={landscape:r,portrait:0};f.layers=Object.assign({},f.layers,{cleaning:false,media:false});__demo.card.setConfig(c);__demo.push();},[t,turn]);

// the Studio's map: numbered frames over its parts
const map=async p=>p.evaluate(()=>{
  const root=document.querySelector('dialog.roc-studio');
  const find=s=>{const go=r=>{const e=r.querySelector(s);if(e)return e;for(const k of r.querySelectorAll('*'))if(k.shadowRoot){const f=go(k.shadowRoot);if(f)return f;}return null;};return go(root);};
  const app=find('.app');Object.assign(app.style,{marginTop:'42px',height:'900px'}); // a band above for the numbers
  const Q=s=>app.querySelector(s),box=e=>{const b=e.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom];},join=l=>l.filter(Boolean).map(box).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);
  const z=[...app.querySelectorAll('.ol-zone')],btn=[...app.querySelectorAll('header.bar .btn')].filter(b=>b.offsetWidth),i=btn.findIndex(b=>b.dataset.act==='wizard'),ol=box(Q('.outline')),seg=[...app.querySelectorAll('.bar .seg')];
  const cv=box(Q('main.canvas')),bar=box(Q('.cv-bar')),ins=Q('aside')||Q('.inspector'),ib=box(ins),group=ins.querySelector('details,.grp,.group,fieldset'),gy=group?box(group)[1]-8:ib[1]+160;
  const foot=Q('footer')||Q('.status'),zone=k=>{const a=box(z[k]),n=z[k+1]?box(z[k+1])[1]-8:ol[3];return[ol[0],a[1]-6,ol[2],Math.min(n,ol[3])];};
  const L=[box(Q('select.room')),box(seg[0]),box(seg[1]),join(btn.slice(i-1,i+3)),join(btn.slice(i+3)),zone(0),zone(1),zone(2),zone(3),[cv[0],bar[3],cv[2],cv[3]],[cv[0]+322,bar[1]+2,cv[2],bar[3]-2],[ib[0],ib[1],ib[2],gy],[ib[0],gy+4,ib[2],ib[3]],box(foot)];
  const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none';
  o.innerHTML='<u style="position:fixed;inset:0 0 auto;height:42px;background:#0e1013"></u>'+L.map((b,k)=>{const g=k<5?3:2,x=b[0]-g+(k>4?3:0),y=b[1]-g+(k>4?2:0),w=b[2]-b[0]+g*2-(k>4?6:0),h=b[3]-b[1]+g*2-(k>4?4:0),mid=k<5||k===13,nx=mid?x+w/2-13:k===9?x+8:k===10?x-30:x+w-34,ny=k<5?y-15:k===13?y-12:y+6;
    return'<i style="position:fixed;box-sizing:border-box;border:3px solid #ffc400;border-radius:9px;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"></i><b style="position:fixed;left:'+nx+'px;top:'+ny+'px;width:26px;height:26px;border-radius:50%;background:#ffc400;color:#111;font:700 16px/26px Roboto,sans-serif;text-align:center">'+(k+1)+'</b>';}).join('');
  root.appendChild(o);});

const SHOTS={
  overview:{size:LAND},
  'overview-tablet':{size:PORT},
  phone:{size:PHONE,scale:2},
  'phone-panel':{size:PHONE,scale:2,run:[open('appliances','washer')]},
  room:{size:LAND,run:[page('living_room')]},
  appliances:{size:LAND,run:[open('appliances','washer')]},
  water:{size:LAND,run:[open('water')]},
  air:{size:LAND,run:[open('air')]},
  cleaning:{size:LAND,run:[job,open('cleaning')]},
  weather:{size:LAND,run:[open('weather')]},
  computer:{size:LAND,run:[open('pc')]},
  sections:{size:LAND,run:[open('media')]},
  floorplan:{size:LAND,run:[page('floorplan')]},
  heating:{size:LAND,run:[page('floorplan'),wait(600),act({action:'heating',entity:'climate.versatile_living_room',view:'controller'})]},
  'light-control':{size:LAND,run:[page('bedroom'),wait(1500)],sheet:[2,1,726],steps:[[hold('[data-lcp="1"]'),wait(900)],[tap('[data-ls="close"]'),hold('[data-lca]'),tap('[data-ls="mood"]',2),wait(1200)]]},
  lights:{size:LAND,run:[page('living_room')],sheet:[2,1,726],steps:[[lights(false),wait(2400)],[lights(true),wait(2400)]]},
  'floorplan-themes':{size:[1467,880],clip:[0,90,1467,712],run:[page('floorplan')],sheet:[2,2,726],steps:[['night',270],['clay',270],['blueprint',270],['neon',270]].map(([t,r])=>[theme(t,r),page('floorplan'),wait(1500)])},
  studio:{size:STUDIO,scale:1,run:[studio(),tap('.ol-el[data-type="blind"]')]},
  'studio-map':{size:[1440,942],scale:1,run:[studio(),tap('.ol-el[data-type="blind"]'),wait(900),map]},
  'studio-lights':{size:STUDIO,scale:1,run:[studio(),tap('.ol-item[data-card="lights"]')]},
  'studio-cover':{size:STUDIO,scale:1,run:[studio(),tap('.ol-el[data-type="blind"]'),wait(500),p=>p.locator('summary:has-text("Control beside the image"), button:has-text("Control beside the image")').first().click()]},
  'studio-overview':{size:STUDIO,scale:1,run:[studio('overview'),tap('.ol-item[data-card="ovstatus"], .ol-item:has-text("Weather and the home")')]},
  // ---- animated
  hero:{size:LAND,width:1080,film:[wait(900),tap('.roc-ovc[data-ovchip="6:0"]'),wait(1700),tap('.roc-ovc[data-ovchip="6:0"]'),wait(1500),tap('.roc-ov-dock .ico',3),wait(2300),p=>p.keyboard.press('Escape'),wait(900),page('living_room'),wait(1700),lights(false),wait(1700),lights(true),wait(1400),p=>p.evaluate(()=>__demo.callService('cover','close_cover',{},{entity_id:'cover.roller_motor_living_room'})),wait(3400)]},
  'studio-frames':{size:STUDIO,width:960,run:[studio('overview')],film:[wait(900),tap('.seg.frames button',2),wait(1700),tap('.seg.frames button',3),wait(1700),tap('.seg.frames button',1),wait(1500)]},
  'studio-live':{size:STUDIO,width:960,run:[studio()],film:[wait(700),tap('.bar .seg:not(.frames) button',1),wait(1200),p=>lights(false)(p),wait(1900),p=>lights(true)(p),wait(2200)]},
  'studio-move':{size:STUDIO,width:960,run:[studio()],film:[wait(700),tap('.ol-el[data-type="zone"]',0),wait(900),drag([766,510],[590,470]),wait(1100),p=>p.keyboard.press('Control+z'),wait(1500)]},
  'studio-add':{size:STUDIO,width:960,run:[studio()],film:[wait(600),tap('header.bar .btn:has-text("Add")'),wait(1100),p=>p.getByRole('button',{name:'Zone',exact:true}).click(),wait(800),drag([500,492],[690,604]),wait(1700)]},
  'studio-floorplan':{size:STUDIO,width:960,run:[studio('floorplan')],film:[wait(600),tap('button[title^="Turn the plan"]'),wait(700),async p=>{const r=p.locator('.roc-studio input[type=range]').first(),b=await r.boundingBox(),y=b.y+b.height/2,X=v=>b.x+8+(b.width-16)*v;await p.mouse.move(X(.75),y);await p.mouse.down();for(let i=0;i<=26;i++){await p.mouse.move(X(.75-.5*Math.sin(i/26*Math.PI)),y);await p.waitForTimeout(110);}await p.mouse.up();},wait(1500)]},
};

// ---- WebP: Chromium encodes the frames, this puts the changed rectangles into one animated file
const u24=n=>Buffer.from([n&255,n>>8&255,n>>16&255]),chunk=(id,d)=>{const h=Buffer.alloc(8);h.write(id,0);h.writeUInt32LE(d.length,4);return Buffer.concat([h,d,Buffer.alloc(d.length&1)]);};
function imageChunks(b){const out=[];for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),e=i+8+n+(n&1);if(/^(VP8 |VP8L|ALPH)$/.test(b.toString('latin1',i,i+4)))out.push(b.subarray(i,e));i=e;}return Buffer.concat(out);}
function animated(w,h,frames){
  const an=Buffer.alloc(6),body=[chunk('VP8X',Buffer.concat([Buffer.from([2,0,0,0]),u24(w-1),u24(h-1)])),chunk('ANIM',an)];
  frames.forEach(f=>body.push(chunk('ANMF',Buffer.concat([u24(f.x/2),u24(f.y/2),u24(f.w-1),u24(f.h-1),u24(f.ms),Buffer.from([2]),imageChunks(f.data)]))));
  const b=Buffer.concat(body),r=Buffer.alloc(12);r.write('RIFF',0);r.writeUInt32LE(b.length+4,4);r.write('WEBP',8);return Buffer.concat([r,b]);
}
// in a blank page: load a PNG, scale it, compare it with the one before, encode
const ENC=()=>{window.enc=async(png,W,q,diff)=>{const i=new Image();i.src='data:image/png;base64,'+png;await i.decode();const w=W||i.width,h=Math.round(i.height*w/i.width/2)*2,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{alpha:false,willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(i,0,0,w,h);
    const d=x.getImageData(0,0,w,h);let a=0,b=0,r=w,s=h;
    if(diff&&window.last){const u=new Uint32Array(d.data.buffer),v=new Uint32Array(window.last.data.buffer);let l=w,t=h,R=-1,B=-1;for(let y=0;y<h;y++)for(let k=0,o=y*w;k<w;k++)if(u[o+k]!==v[o+k]){if(k<l)l=k;if(k>R)R=k;if(y<t)t=y;if(y>B)B=y;}if(R<0)return null;a=l&~1;b=t&~1;r=R+1-a;s=B+1-b;}
    window.last=diff?d:null;const o=document.createElement('canvas');o.width=r;o.height=s;o.getContext('2d',{alpha:false}).drawImage(c,a,b,r,s,0,0,r,s);return{x:a,y:b,w:r,h:s,W:w,H:h,d:o.toDataURL('image/webp',q).split(',')[1]};};
  window.sheet=async(list,cols,W)=>{const im=[];for(const p of list){const i=new Image();i.src='data:image/png;base64,'+p;await i.decode();im.push(i);}const h=Math.round(im[0].height*W/im[0].width),g=8,c=document.createElement('canvas');c.width=cols*W+(cols-1)*g;const rows=Math.ceil(im.length/cols);c.height=rows*h+(rows-1)*g;const x=c.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';im.forEach((i,k)=>x.drawImage(i,(k%cols)*(W+g),Math.floor(k/cols)*(h+g),W,h));return c.toDataURL('image/webp',.88).split(',')[1];};};

(async()=>{
  const want=process.argv.slice(2),names=Object.keys(SHOTS).filter(n=>!want.length||want.includes(n));
  if(!names.length)throw new Error('unknown picture; there are: '+Object.keys(SHOTS).join(', '));
  const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404).end();return;}
    r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+srv.address().port+'/demo/',b=await chromium.launch(),lab=await(await b.newContext()).newPage();
  await lab.evaluate(ENC);fs.mkdirSync(OUT,{recursive:true});let bad=0;
  for(const n of names){
    const s=SHOTS[n],touch=s.size===PORT||s.size===PHONE,err=[];
    const ctx=await b.newContext({viewport:{width:s.size[0],height:s.size[1]},deviceScaleFactor:s.film?1:s.scale||1.5,hasTouch:touch,isMobile:touch,colorScheme:'dark',locale:'en-GB',timezoneId:'Europe/Prague'});
    const p=await ctx.newPage();p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))err.push(m.text());});
    let file;
    try{
      // only the date is moved: Playwright's own clock would replace performance too, which the card needs
      await p.addInitScript(t=>{const D=Date,off=t-D.now();window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off);}static now(){return D.now()+off;}};},Date.parse(process.env.SHOT_TIME||'2026-12-03T19:24:00+01:00'));
      await p.goto(url);await p.addStyleTag({content:'header{display:none!important}#stage{height:100%!important}html{font-family:Roboto,sans-serif!important}body,room-overlay-card{font-family:Roboto,"Segoe UI",sans-serif!important}'});
      await p.waitForFunction(()=>window.__demo&&__demo.card.shadowRoot);await p.waitForTimeout(2600);
      const go=async l=>{for(const f of l||[]){await f(p);if(!s.film)await p.waitForTimeout(500);}};
      await go(s.run);await p.waitForTimeout(s.run?1200:600);
      const png=async()=>(await p.screenshot(s.clip?{clip:{x:s.clip[0],y:s.clip[1],width:s.clip[2],height:s.clip[3]}}:{})).toString('base64');
      if(s.film){
        await lab.evaluate(()=>{window.last=null;});const raw=[];let on=true;
        let cut=null;const cam=(async()=>{while(on){const t=Date.now();raw.push({t,png:await png()});const d=90-(Date.now()-t);if(d>0)await new Promise(r=>setTimeout(r,d));}})().catch(e=>{cut=e;});
        try{await go(s.film);}finally{on=false;await cam;}if(cut)throw cut;const end=Date.now(),fr=[];let size=null;
        for(const f of raw){const e=await lab.evaluate(([a,w])=>enc(a,w,.72,true),[f.png,s.width]);if(!e)continue;size=size||[e.W,e.H];fr.push(Object.assign(e,{t:f.t,data:Buffer.from(e.d,'base64')}));}
        fr.forEach((f,i)=>{f.ms=Math.max(20,(fr[i+1]?fr[i+1].t:end+1200)-f.t);});file=animated(size[0],size[1],fr);
      }else if(s.sheet){const l=[];for(const st of s.steps){await go(st);l.push(await png());}file=Buffer.from(await lab.evaluate(([a,c,w])=>sheet(a,c,w),[l,s.sheet[0],s.sheet[2]]),'base64');}
      else file=Buffer.from((await lab.evaluate(a=>enc(a,0,.86),await png())).d,'base64');
      fs.writeFileSync(path.join(OUT,n+'.webp'),file);
    }catch(e){err.push(String(e.message||e).split('\n')[0]);}
    console.log(n.padEnd(18),(file?Math.round(file.length/1024)+' kB':'—').padStart(8),err.length?'  ERRORS: '+[...new Set(err)].join(' | ').slice(0,400):'');bad+=err.length;
    await ctx.close();
  }
  await b.close();srv.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
