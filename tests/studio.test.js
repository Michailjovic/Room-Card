// Studio shell (v6.41.0, V7_PLAN.md §5.3–5.5, Phase 2) — jsdom tier.
//
// Loads the assembled card and the assembled studio into one jsdom window and checks:
//  1. the card ↔ studio handshake (internals handle, registration, the studio URL the loader
//     derives from the card's own <script src>, HACS cache tag kept);
//  2. editor-hosted path (a): the studio edits a COPY, the HA editor underneath stays untouched
//     until Apply, then gets exactly one config-changed; undo/redo; canvas drags come back with
//     every render-only override removed; editors underneath ignore canvas relays while open;
//     the unsaved-changes guard on Escape;
//  3. round-trip for every reference config: open → Apply without edits changes nothing, and the
//     hosted editor reads the config exactly like the editor does on its own;
//  4. dashboard path (b) on a fake Lovelace DOM: located by object identity despite a duplicate
//     card_id, only that card is replaced, a concurrent change is detected, non-admin and
//     YAML-mode dashboards fall back to copy-YAML;
//  5. canvas details: device frames drive the layout profile, Arrange/Live, test-mode buttons.
//
// Usage: node tests/studio.test.js [path/to/room-overlay-card.js] [path/to/room-overlay-card-studio.js]
'use strict';
const fs=require('fs');
const path=require('path');
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.error('jsdom is not installed — run: npm i -D jsdom');process.exit(1);}
const ROOT=path.join(__dirname,'..');
const cardFile=process.argv[2]||path.join(ROOT,'room-overlay-card.js');
const studioFile=process.argv[3]||path.join(ROOT,'room-overlay-card-studio.js');
const VERSION=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8')).version;

let fails=0;
function check(name,ok,extra){console.log((ok?'PASS ':'FAIL ')+name+(ok||extra==null?'':'\n     '+extra));if(!ok)fails++;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const dom=new JSDOM('<!doctype html><html><head></head><body></body></html>',{url:'https://ha.local/lovelace/0',pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;
w.requestIdleCallback=f=>setTimeout(f,0);
// jsdom has <dialog> but no modal behaviour — enough for the studio's DOM logic
const DP=w.HTMLDialogElement.prototype;
if(!DP.showModal)DP.showModal=function(){this.setAttribute('open','');};
if(!DP.close)DP.close=function(){this.removeAttribute('open');};
w.eval(fs.readFileSync(cardFile,'utf8')+'\n;window.__rocY=rocJsYaml;');
w.eval(fs.readFileSync(studioFile,'utf8'));
const d=w.document;
const C=w.customElements.get('room-overlay-card');
const J=o=>JSON.stringify(o);
const clone=o=>JSON.parse(J(o));
const hass={states:{'light.x':{state:'on',attributes:{}}},callService(){},language:'en',user:{name:'x',is_admin:true}};
const IMG='data:image/svg+xml;utf8,x';
const multi=()=>({type:'custom:room-overlay-card',card_id:'flat',test_mode:true,url_sync:'room',
  rooms:[{id:'a',name:'A',base_image:IMG+'a',zones:[{id:'z1',top:'10%',left:'10%',width:'20%',height:'20%'}]},{id:'b',name:'B',base_image:IMG+'b'}]});
const dialogs=()=>[...d.querySelectorAll('dialog.roc-studio')];
const layerBtn=(S,act)=>S._sr.querySelector('.layer [data-act="'+act+'"]');

(async()=>{
  // ---- 1. handshake ---------------------------------------------------------------------
  check('card exposes the internals handle',!!C._rocInternals&&C._rocInternals.version===VERSION);
  check('studio registered on the card class',!!C._rocStudio&&C._rocStudio.version===VERSION&&typeof C._rocStudio.open==='function');
  check('studio does not leak globals (schema stays private)',typeof w.rocValidate==='undefined'&&typeof w.ROC_SCHEMA==='undefined'&&typeof w.RocStudio==='undefined');
  const sc=d.createElement('script');sc.setAttribute('src','https://ha.local/hacsfiles/Room-Card/room-overlay-card.js?hacstag=12345');d.head.appendChild(sc);
  check('studio URL = card URL with the file swapped, HACS tag kept, version added',
    C._rocInternals.studioUrl()==='https://ha.local/hacsfiles/Room-Card/room-overlay-card-studio.js?hacstag=12345&v='+VERSION,C._rocInternals.studioUrl());
  sc.remove();

  // ---- 2. editor path (a): HA's card editor (7.6.0: a launcher) opens the studio ----------
  const E=d.createElement('room-overlay-card-editor');
  E.setConfig(multi());E.hass=hass;d.body.appendChild(E);await wait(20);
  const eFired=[];E.addEventListener('config-changed',e=>eFired.push(e.detail.config));
  check('HA editor shows the Studio button',!!E.querySelector('#roc-studio'));
  const before=J(E._config);
  const S=await C._rocStudio.open({from:'editor',editor:E,hass});
  await wait(80);
  const chg=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
  const roomName=()=>{S.deselect();S._syncProps(true);return S._propsPane.querySelector('.pf-field[data-key="name"] input');};
  check('studio is a <dialog> on <body>, open',dialogs().length===1&&dialogs()[0].parentNode===d.body&&dialogs()[0].hasAttribute('open'));
  check('studio marks itself open on the card class',C._rocStudioOpen===true);
  check('the inspector is the Properties form alone (7.6.0: no All settings tab, no hosted editor)',!S._ed&&!!S._propsPane&&!S._insp.querySelector('[role="tablist"]')&&!S._insp.querySelector('room-overlay-card-editor'));
  check('a second open returns the same studio',(await C._rocStudio.open({from:'editor',editor:E,hass}))===S&&dialogs().length===1);
  const cv=S._card;
  check('canvas renders the real card',!!cv&&cv._rendered===true&&!!cv.shadowRoot.querySelector('.wrap'));
  check('canvas config carries the render-only overrides',cv._config._roc_studio===true&&cv._config.test_mode===true&&cv._config.url_sync===undefined&&cv._config.follow_mode==='manual');
  check('canvas has no Save / profile-flip / Studio buttons',!cv.shadowRoot.querySelector('.tm-save')&&!cv.shadowRoot.querySelector('.tm-prof')&&!cv.shadowRoot.querySelector('.tm-studio'));
  // an edit through a Properties field
  chg(roomName(),'Kitchen');
  await wait(80);
  check('a Properties field edit lands in the studio copy',S.work.rooms[0].name==='Kitchen'&&S._dirty());
  check('HA editor underneath is untouched, nothing fired to HA',J(E._config)===before&&eFired.length===0);
  check('canvas follows the edit',cv._config.rooms[0].name==='Kitchen');
  check('status shows unsaved changes',S._dirtyEl.textContent===S.t('dirty'));
  S.undo();await wait(60);
  check('undo restores the config and the field',S.work.rooms[0].name==='A'&&roomName().value==='A'&&!S._dirty());
  S.redo();await wait(60);
  check('redo re-applies',S.work.rooms[0].name==='Kitchen'&&roomName().value==='Kitchen');
  // a drag on the canvas comes back through the sink, overrides stripped
  const nc=clone(cv._config);nc.rooms[0].zones[0].top='42%';
  cv._posOut(Object.assign({type:'custom:room-overlay-card'},nc));await wait(60);
  check('canvas drag lands in the studio copy',S.work.rooms[0].zones[0].top==='42%');
  check('render-only overrides never reach the config',S.work._roc_studio===undefined&&S.work.url_sync==='room'&&S.work.follow_mode===undefined&&S.work.test_mode===true&&S.work.layout&&S.work.layout.height!=='container',J({s:S.work._roc_studio,u:S.work.url_sync,f:S.work.follow_mode,h:S.work.layout&&S.work.layout.height}));
  check('one undo step per canvas drag',(S.undo(),S.work.rooms[0].zones[0].top==='10%')&&(S.redo(),S.work.rooms[0].zones[0].top==='42%'));
  // an editor underneath must ignore canvas relays while the studio is open
  w.dispatchEvent(new w.CustomEvent('roc-pos-update',{detail:{config:Object.assign(clone(E._config),{aspect_ratio:'1/1'})}}));
  check('editors underneath ignore roc-pos-update while the studio is open',J(E._config)===before&&eFired.length===0);
  // room sync: canvas nav → outline + inspector
  cv._rocRoomSink(1);
  check('canvas room switch moves the inspector and outline',S.roomIdx===1&&roomName().value==='B'&&S._roomSel.value==='1');
  S._setRoom(0,false,'toolbar');
  check('toolbar room switch moves inspector and canvas',roomName().value==='Kitchen'&&cv._roomIdx===0);
  // validation status
  S._commit(Object.assign(clone(S.work),{fooo:1}),'test');await wait(160);
  check('status bar reports schema findings',/warning/.test(S._vBtn.textContent),S._vBtn.textContent);
  S.undo();await wait(160);
  check('…and clears them',S._vBtn.textContent===S.t('valid_ok'),S._vBtn.textContent);
  // Escape guard (v6.44.0: the canvas drag above selected the zone — Escape would clear that first)
  S.deselect();
  S._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  check('Escape with unsaved changes opens the guard, studio stays open',!!layerBtn(S,'discard')&&dialogs().length===1);
  layerBtn(S,'keep').click();
  check('"Keep editing" closes only the guard',!S._sr.querySelector('.layer')&&dialogs().length===1);
  // Ctrl+Z on the studio (outside fields) = studio undo
  const top=S.undoStack.length;
  S._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true,cancelable:true}));
  check('Ctrl+Z undoes in the studio',S.undoStack.length===top-1);
  S._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'y',ctrlKey:true,bubbles:true,cancelable:true}));
  // Apply
  const want=J(S.work);
  await S.save();
  check('Apply hands the config back through ONE config-changed',eFired.length===1&&J(Object.assign({},eFired[0]))===J(Object.assign({type:'custom:room-overlay-card'},JSON.parse(want))),eFired.length);
  check('HA editor holds the applied config',E._config.rooms[0].name==='Kitchen');
  check('studio closed and cleaned up',dialogs().length===0&&C._rocStudioOpen===false);
  // Escape without changes closes straight away; guard → Discard drops the edit
  const S2=await C._rocStudio.open({from:'editor',editor:E,hass});
  S2._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  check('Escape without changes closes',dialogs().length===0);
  const S3=await C._rocStudio.open({from:'editor',editor:E,hass});
  S3._commit(Object.assign(clone(S3.work),{aspect_ratio:'1/1'}),'test');
  const n0=eFired.length,e0=J(E._config);
  S3.requestClose();layerBtn(S3,'discard').click();
  check('Discard closes without touching the HA editor',dialogs().length===0&&eFired.length===n0&&J(E._config)===e0);
  E.remove();

  // ---- 3. round-trip on every reference config --------------------------------------------
  const files=fs.readdirSync(path.join(ROOT,'tests','fixtures')).filter(f=>/\.ya?ml$/.test(f)).map(f=>'tests/fixtures/'+f).concat(['flat-multiroom.yaml']);
  const cards=[];
  for(const f of files){const p=path.join(ROOT,f);if(!fs.existsSync(p))continue;
    JSON.stringify(w.__rocY.load(fs.readFileSync(p,'utf8')),(k,v)=>{if(v&&typeof v==='object'&&String(v.type||'').includes('room-overlay-card'))cards.push([f,v]);return v;});}
  let rtBad=[],propsForms=0;
  for(const [f,cfg] of cards){
    const e=d.createElement('room-overlay-card-editor');e.setConfig(clone(cfg));e.hass=hass;d.body.appendChild(e);
    const fired=[];e.addEventListener('config-changed',x=>fired.push(x));
    const b=J(e._config);
    let s;try{s=await C._rocStudio.open({from:'editor',editor:e,hass});}catch(err){rtBad.push(f+': open '+err.message);e.remove();continue;}
    await wait(30);
    if(s._dirty())rtBad.push(f+': dirty right after open');
    // v6.44.0: the Properties form builds for every room and every element, and never writes on its own
    const nr=s._rooms().length;
    for(let ri=nr?-1:0;ri<Math.max(1,nr);ri++){
      if(nr)s._setRoom(Math.max(0,ri),ri<0,'toolbar');
      try{s._syncProps(true);if(!s._propsPane.querySelector('.pf-head'))rtBad.push(f+': no room/card form');}catch(err){rtBad.push(f+': room form '+err.message);}
      for(const b of [...s._olList.querySelectorAll('.ol-el[data-type]')]){
        try{s._select(b.dataset.type,b.dataset.id,'outline');s._syncProps(true);if(!s._propsPane.querySelector('.pf-field[data-key="_rest"]'))rtBad.push(f+': '+b.dataset.id+' form incomplete');}
        catch(err){rtBad.push(f+': '+b.dataset.type+' '+b.dataset.id+': '+err.message);}
        propsForms++;
      }
      s.deselect();
    }
    for(const cs of [['card'],['nav']].concat((s.work.sections||[]).map(x=>['section',x&&x.id]))){
      try{s.selectCard(cs[0],cs[1]);s._syncProps(true);propsForms++;if(!s._propsPane.querySelector('.pf-head'))rtBad.push(f+': no form for '+cs.join(':'));}catch(err){rtBad.push(f+': '+cs.join(':')+': '+err.message);}
    }
    s.deselect();
    if(s._dirty())rtBad.push(f+': browsing the Properties forms changed the config');
    await s.save();
    if(fired.length||J(e._config)!==b)rtBad.push(f+': apply without edits changed the config');
    if(dialogs().length)rtBad.push(f+': studio left open');
    e.remove();
  }
  check('round-trip: '+cards.length+' reference configs open → Apply unchanged; '+propsForms+' Properties forms build without writing',cards.length>=4&&propsForms>20&&!rtBad.length,rtBad.join('\n     '));

  // ---- 4. dashboard path (b) on a fake Lovelace DOM ----------------------------------------
  const CARD=extra=>Object.assign({type:'custom:room-overlay-card',card_id:'dup',base_image:IMG,test_mode:true},extra||{});
  let server={title:'Flat',views:[{title:'Home',path:'home',cards:[CARD({aspect_ratio:'16/9'}),CARD({aspect_ratio:'4/3'})]}]};
  const saves=[];
  function mkDash(mode,admin){
    const lc=JSON.parse(J(server));
    (function fr(o){if(o&&typeof o==='object'){Object.values(o).forEach(fr);Object.freeze(o);}})(lc);
    const root=d.createElement('hui-root');
    root.lovelace={config:lc,rawConfig:lc,urlPath:'flat',mode:mode||'storage',saveConfig:async c=>{saves.push(clone(c));server=clone(c);}};
    const view=d.createElement('hui-masonry-view');view.attachShadow({mode:'open'});root.appendChild(view);
    const hcs=[0,1].map(i=>{const hc=d.createElement('hui-card');hc.config=lc.views[0].cards[i];view.shadowRoot.appendChild(hc);
      const c=d.createElement('room-overlay-card');c.setConfig(hc.config);hc.appendChild(c);return c;});
    const h=Object.assign({},hass,{user:{name:'x',is_admin:admin!==false},callWS:async m=>{if(m.type==='lovelace/config'&&m.url_path==='flat')return clone(server);throw{code:'not_found'};}});
    hcs.forEach(c=>{c.hass=h;});
    d.body.appendChild(root);
    return{root,cards:hcs,h};
  }
  const D=mkDash();await wait(30);
  check('dashboard card in Edit mode shows the Studio button',!!D.cards[1].shadowRoot.querySelector('.tm-studio'));
  const T=await C._rocStudio.open({from:'dashboard',card:D.cards[1],hass:D.h});
  check('located by object identity despite a duplicate card_id',T.target.kind==='dashboard'&&J(T.target.path)===J(['views',0,'cards',1])&&T.target.urlPath==='flat',J(T.target.path));
  check('status names the save target',/Flat/.test(T._tgtEl.textContent)&&/views\/0\/cards\/1/.test(T._tgtEl.textContent),T._tgtEl.textContent);
  T._commit(Object.assign(clone(T.work),{aspect_ratio:'3/2'}),'test');
  check('save reports success',await T.save()===true);
  check('only that card was replaced',saves.length===1&&saves[0].views[0].cards[1].aspect_ratio==='3/2'&&saves[0].views[0].cards[0].aspect_ratio==='16/9');
  check('after a save the studio is clean and says so',!T._dirty()&&/Saved/.test(T._dirtyEl.textContent));
  check('the save is kept in the browser history (restore list)',JSON.parse(w.localStorage.getItem(T.histKey)||'[]').length===1);
  // a second tab changes the same card → the next save must refuse
  server.views[0].cards[1]=Object.assign({},server.views[0].cards[1],{aspect_ratio:'5/4'});
  T._commit(Object.assign(clone(T.work),{aspect_ratio:'9/9'}),'test');
  check('a concurrent change is detected (no save)',await T.save()===false&&saves.length===1&&!!layerBtn(T,'overwrite'));
  layerBtn(T,'overwrite').click();await wait(20);
  check('"Overwrite anyway" saves on request',saves.length===2&&saves[1].views[0].cards[1].aspect_ratio==='9/9');
  // 7.0.0-beta.4: a card added ABOVE it in another tab — the studio's card moved to cards[2]
  server.views[0].cards.unshift({type:'markdown',content:'new'});
  T._commit(Object.assign(clone(T.work),{aspect_ratio:'7/5'}),'test');
  check('beta.4: a card that moved (unchanged) is found and saved where it is now, no question',await T.save()===true&&saves.length===3&&saves[2].views[0].cards[2].aspect_ratio==='7/5'&&saves[2].views[0].cards[0].type==='markdown'&&saves[2].views[0].cards[1].aspect_ratio==='16/9');
  // moved AND changed elsewhere: "Overwrite anyway" must never replace whatever sits at the old place
  server.views[0].cards.unshift({type:'markdown',content:'another'});
  server.views[0].cards[3]=Object.assign({},server.views[0].cards[3],{aspect_ratio:'1/1'});
  T._commit(Object.assign(clone(T.work),{aspect_ratio:'8/5'}),'test');
  check('beta.4: moved + changed → conflict',await T.save()===false&&saves.length===3&&!!layerBtn(T,'overwrite'));
  layerBtn(T,'overwrite').click();await wait(20);
  check('beta.4: Overwrite with a duplicate card_id refuses instead of replacing another card',saves.length===3&&server.views[0].cards[2].aspect_ratio==='16/9'&&/more than one/.test(T._sr.textContent));
  [...T._sr.querySelectorAll('.layer')].forEach(l=>l.remove());T._layers.length=0;
  // restore from history
  T._showHistory();
  const rb=[...T._sr.querySelectorAll('.layer .hl button')];
  check('history lists the saved versions',rb.length===3,rb.length);
  rb[2].click();
  check('restore loads an older version as a normal (undoable) change',T.work.aspect_ratio==='3/2'&&T._dirty()&&T.undoStack.length>0);
  T.close();D.root.remove();
  server={title:'Flat',views:[{title:'Home',path:'home',cards:[CARD({aspect_ratio:'16/9'}),CARD({aspect_ratio:'4/3'})]}]}; // the beta.4 checks added cards above
  // non-admin / YAML mode / not found → copy-YAML
  const D2=mkDash('storage',false);
  const T2=await C._rocStudio.open({from:'dashboard',card:D2.cards[0],hass:D2.h});
  check('non-admin → read-only, copy YAML',T2.target.kind==='yaml'&&T2.target.reason==='r_admin');
  await T2.save();
  const ta=T2._sr.querySelector('.layer textarea');
  check('Copy YAML shows the card YAML',!!ta&&/card_id: dup/.test(ta.value));
  T2.close();D2.root.remove();
  const D3=mkDash('yaml');
  const T3=await C._rocStudio.open({from:'dashboard',card:D3.cards[0],hass:D3.h});
  check('YAML-mode dashboard → copy YAML',T3.target.kind==='yaml'&&T3.target.reason==='r_yaml');
  T3.close();D3.root.remove();
  const loose=d.createElement('room-overlay-card');loose.setConfig(CARD());loose.hass=hass;d.body.appendChild(loose);
  const T4=await C._rocStudio.open({from:'dashboard',card:loose,hass});
  check('card outside a dashboard → copy YAML',T4.target.kind==='yaml'&&T4.target.reason==='r_notfound');
  T4.close();loose.remove();

  // ---- 5. canvas details ------------------------------------------------------------------
  const E5=d.createElement('room-overlay-card-editor');E5.setConfig({type:'custom:room-overlay-card',base_image:IMG});E5.hass=hass;d.body.appendChild(E5);
  const S5=await C._rocStudio.open({from:'editor',editor:E5,hass});
  S5._setFrame('portrait');await wait(20);
  check('Tablet portrait frame → card renders the portrait profile',J(S5._card._rocVp)===J({w:800,h:1280})&&S5._card._profile==='portrait',S5._card._profile);
  S5._setFrame('landscape');await wait(20);
  check('Tablet frame → landscape profile, viewport height becomes the frame',S5._card._profile==='landscape'&&S5._card._config.layout.height==='container');
  S5._setFrame('phone');await wait(20);
  check('Phone frame → portrait profile, natural height kept',S5._card._profile==='portrait'&&(S5._card._config.layout.height||'viewport')==='viewport');
  check('Arrange mode puts the canvas in Edit mode',S5._card._config.test_mode===true);
  S5._setMode('live');
  check('Live mode renders the card as on the dashboard',S5._card._config.test_mode===undefined&&!S5._card.shadowRoot.querySelector('.tm-info'));
  S5._commit({type:'custom:room-overlay-card'},'test');await wait(80);
  check('a config the card cannot render shows a message instead of breaking',!!S5._sr.querySelector('.cv-err')&&S5._card.style.display==='none');
  S5.undo();await wait(80);
  check('…and recovers',!S5._sr.querySelector('.cv-err')&&S5._card.style.display==='');
  S5.close();E5.remove();
  const pv=d.createElement('room-overlay-card');pv.setConfig({type:'custom:room-overlay-card',base_image:IMG,test_mode:true,_roc_preview:true});pv.hass=hass;d.body.appendChild(pv);
  check('editor preview card has no Studio button',!pv.shadowRoot.querySelector('.tm-studio'));
  pv.remove();
  const plain=d.createElement('room-overlay-card');plain.setConfig({type:'custom:room-overlay-card',base_image:IMG});plain.hass=hass;d.body.appendChild(plain);
  check('a card outside Edit mode has no Studio button',!plain.shadowRoot.querySelector('.tm-studio'));
  plain.remove();

  // ---- 6. Phase 3 (v6.42.0): selection, outline, add / copy / delete, Edit mode retired ------
  const P3=()=>({type:'custom:room-overlay-card',card_id:'p3',
    labels:[{id:'l_shared',top:'80%',left:'10%',entity:'light.x'}],
    rooms:[{id:'a',name:'A',base_image:IMG+'a',zones:[{id:'z1',top:'10%',left:'10%',width:'20%',height:'20%'}],icons:[{id:'i1',icon:'mdi:lamp',top:'50%',left:'50%'}],
             blinds:[{id:'b1',top:'10%',left:'60%',width:'10%',height:'30%',entity:'cover.x'}]},
           {id:'b',name:'B',base_image:IMG+'b'}]});
  const E6=d.createElement('room-overlay-card-editor');E6.setConfig(P3());E6.hass=hass;d.body.appendChild(E6);
  const S6=await C._rocStudio.open({from:'editor',editor:E6,hass});await wait(40);
  const cv6=S6._card;
  const pTitle=()=>{S6._syncProps(true);const t=S6._propsPane.querySelector('.pf-head');return t?t.textContent:'';};
  const pId=()=>{S6._syncProps(true);const f=S6._propsPane.querySelector('.pf-field[data-key="id"] input');return f?f.value:'';};
  check('canvas card exposes programmatic selection',typeof cv6._rocSelect==='function');
  // canvas → studio → inspector
  const icoEl=cv6.shadowRoot.querySelector('[data-ico="i1"]');
  icoEl.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,composed:true}));
  check('a click on an element selects it in the studio',S6.sel&&S6.sel.type==='icon'&&S6.sel.id==='i1',J(S6.sel));
  check('…and opens its form in the inspector',pId()==='i1');
  check('…and marks it in the outline',[...S6._olList.querySelectorAll('[aria-current="true"]')].map(x=>x.dataset.id).join()==='i1');
  check('selection bar offers duplicate / copy / delete',!!S6._selBar.querySelector('[data-act="dup"]')&&!!S6._selBar.querySelector('[data-act="del"]'));
  // outline → canvas
  S6._olList.querySelector('[data-id="b1"]').click();
  check('outline click selects on the canvas (blinds included)',cv6._selectedTM&&cv6._selectedTM.type==='blind'&&cv6._selectedTM.id==='b1'&&pId()==='b1');
  // an element the room inherits is edited in Global
  cv6.shadowRoot.querySelector('[data-lbl="l_shared"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,composed:true}));
  check('an inherited element switches the studio to Global and opens it there',S6.global===true&&S6.sel.id==='l_shared'&&pId()==='l_shared');
  S6._setRoom(0,false,'toolbar');S6.deselect();
  // search
  S6._olSearch.value='cover';S6._olSearch.dispatchEvent(new w.Event('input'));
  check('outline search filters by entity / id / type',[...S6._olList.querySelectorAll('.ol-el')].map(x=>x.dataset.id).join()==='b1');
  S6._olSearch.value='';S6._olSearch.dispatchEvent(new w.Event('input'));
  // duplicate / delete / copy-paste across rooms (with undo)
  S6._select('zone','z1','test');S6.duplicateSel();
  const zs=S6.work.rooms[0].zones;
  check('duplicate: unique id, offset, selected',zs.length===2&&zs[1].id!=='z1'&&zs[1].top==='12.0%'&&S6.sel.id===zs[1].id,J(zs[1]));
  S6.deleteSel();
  check('delete removes it and clears the selection',S6.work.rooms[0].zones.length===1&&!S6.sel);
  S6.undo();
  check('…undo brings it back',S6.work.rooms[0].zones.length===2);
  S6.undo();
  S6._select('icon','i1','test');S6.copySel();S6._setRoom(1,false,'toolbar');S6.paste();
  check('copy + paste into another room',Array.isArray(S6.work.rooms[1].icons)&&S6.work.rooms[1].icons[0].id==='i1'&&S6.work.rooms[1].icons[0].icon==='mdi:lamp'&&S6.sel.id==='i1');
  S6.paste();
  check('pasting again gives a new id and a shifted position',S6.work.rooms[1].icons.length===2&&S6.work.rooms[1].icons[1].id!=='i1'&&S6.work.rooms[1].icons[1].top==='52.0%',J(S6.work.rooms[1].icons[1]));
  // keyboard
  const key=(k,o)=>S6._dlg.dispatchEvent(new w.KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{})));
  key('Delete');
  check('Del deletes the selected element',S6.work.rooms[1].icons.length===1&&!S6.sel);
  S6._select('icon','i1','test');key('d',{ctrlKey:true});
  check('Ctrl+D duplicates',S6.work.rooms[1].icons.length===2);
  key('Escape');
  check('Escape first clears the selection (studio stays open)',!S6.sel&&dialogs().length===1);
  // add: a canvas type is placed, a non-canvas type is created straight away
  S6._setRoom(0,false,'toolbar');
  S6._create('gauge',{top:'40.0%',left:'40.0%'});
  const gN=S6.work.rooms[0].gauges;
  check('a new gauge gets the editor\'s defaults, a unique id and the clicked position',gN&&gN.length===1&&gN[0].id==='gauge_1'&&gN[0].top==='40.0%'&&gN[0].width==='2%'&&gN[0].max===100,J(gN));
  check('…and is selected and opened in the inspector',S6.sel.type==='gauge'&&pId()==='gauge_1');
  S6._create('zone',{top:'5.0%',left:'5.0%',width:'30.0%',height:'15.0%'});
  check('a drawn box keeps its size',S6.work.rooms[0].zones.slice(-1)[0].width==='30.0%');
  S6.add('overlay');
  check('a type that is not on the image is added at once',S6.work.rooms[0].overlays&&S6.work.rooms[0].overlays[0].id==='overlay_1'&&S6.sel.type==='overlay');
  S6.add('icon');
  check('a canvas type waits for a click on the image',S6._placeType==='icon'&&!!S6._sr.querySelector('.place'));
  key('Escape');
  check('Escape cancels placing',!S6._placeType&&!S6._sr.querySelector('.place'));
  S6._setRoom(1,false,'toolbar');S6._create('label',{top:'20.0%',left:'20.0%'});
  const rB=S6.work.rooms[1];
  check('adding to a room that inherited a list copies the shared items first (nothing disappears)',rB.labels&&rB.labels.length===2&&rB.labels[0].id==='l_shared');
  S6.requestClose();if(layerBtn(S6,'discard'))layerBtn(S6,'discard').click();
  E6.remove();
  // card: a drag on an inherited element edits it in the shared list (used to hide them all)
  const ci=d.createElement('room-overlay-card');ci.setConfig(Object.assign(P3(),{test_mode:true}));ci.hass=hass;d.body.appendChild(ci);await wait(20);
  let relayed=null;ci._rocSink=c=>{relayed=c;};
  const arr=ci._roomArr(JSON.parse(J(ci._config)),'labels');
  check('_roomArr returns the shared list for an inherited element',arr.length===1&&arr[0].id==='l_shared');
  ci.remove();
  // dashboard edit mode → Studio button on the card; Edit mode toggle retired
  const dashRoot=d.createElement('hui-root');dashRoot.lovelace={config:{views:[]},mode:'storage'};d.body.appendChild(dashRoot);
  const cd=d.createElement('room-overlay-card');cd.setConfig({type:'custom:room-overlay-card',base_image:IMG});cd.hass=hass;dashRoot.appendChild(cd);await wait(10);
  check('no Studio button outside HA\'s edit mode',!cd.shadowRoot.querySelector('.roc-studio-chip'));
  cd.editMode=true;
  check('HA\'s edit mode shows a Studio button on a dashboard card',!!cd.shadowRoot.querySelector('.roc-studio-chip')&&cd.editMode===true);
  const looseCard=d.createElement('room-overlay-card');looseCard.setConfig({type:'custom:room-overlay-card',base_image:IMG});looseCard.hass=hass;d.body.appendChild(looseCard);await wait(10);looseCard.editMode=true;
  check('…but not on a card outside a dashboard (HA\'s editor preview is in edit mode too)',!looseCard.shadowRoot.querySelector('.roc-studio-chip'));
  looseCard.remove();
  cd.editMode=false;
  check('…and it goes away with it',!cd.shadowRoot.querySelector('.roc-studio-chip'));
  const nonAdmin=Object.assign({},hass,{user:{name:'v',is_admin:false}});cd.hass=nonAdmin;cd.editMode=true;
  check('no Studio button for a non-admin',!cd.shadowRoot.querySelector('.roc-studio-chip'));
  cd.remove();dashRoot.remove();
  const eNew=d.createElement('room-overlay-card-editor');eNew.setConfig({type:'custom:room-overlay-card',base_image:IMG});eNew.hass=hass;d.body.appendChild(eNew);
  const eOld=d.createElement('room-overlay-card-editor');eOld.setConfig({type:'custom:room-overlay-card',base_image:IMG,test_mode:true});eOld.hass=hass;d.body.appendChild(eOld);
  check('Edit mode toggle is gone for cards without it',!eNew.querySelector('#roc-l-tm'));
  check('…but stays on a card that has it on, so it can be switched off',!!eOld.querySelector('#roc-l-tm')&&eOld.querySelector('#roc-l-tm').checked);
  eNew.remove();eOld.remove();

  // ---- 7. Phase 3b (v6.43.0): multi-select, group move, layers, rooms; room-switch ghost --------
  const E7=d.createElement('room-overlay-card-editor');E7.setConfig(P3());E7.hass=hass;d.body.appendChild(E7);
  const S7=await C._rocStudio.open({from:'editor',editor:E7,hass});await wait(40);
  const cv7=S7._card;
  S7._select('zone','z1','test');
  cv7.shadowRoot.querySelector('[data-ico="i1"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,composed:true,shiftKey:true}));
  check('Shift-click on the canvas adds to the selection',J(S7._selSet())===J([{type:'icon',id:'i1'},{type:'zone',id:'z1'}]),J(S7._selSet()));
  check('…the others are marked on the canvas',cv7._rocMarked.length===1);
  check('…the selection bar counts them',/2 selected/.test(S7._selBar.textContent)&&!!S7._selBar.querySelector('[data-act="al-left"]')&&!S7._selBar.querySelector('[data-act="dist-h"]'));
  S7._olList.querySelector('[data-id="b1"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true,ctrlKey:true}));
  check('Ctrl-click in the outline adds too (3 → distribute offered)',S7._selSet().length===3&&!!S7._selBar.querySelector('[data-act="dist-h"]'));
  S7._toggleSel('icon','i1','test');
  check('toggling a selected element takes it out',S7._selSet().length===2&&!S7._isSel('icon','i1'));
  // group move: a canvas drag of one selected element moves the others by the same amount
  const nc7=JSON.parse(J(cv7._config));nc7.rooms[0].zones[0].top='15%';nc7.rooms[0].zones[0].left='12%';
  cv7._posOut(Object.assign({type:'custom:room-overlay-card'},nc7));await wait(40);
  const b7=S7.work.rooms[0].blinds[0];
  check('dragging one selected element moves the selection',b7.top==='15.0%'&&b7.left==='62.0%',J(b7));
  check('…as one undo step',(S7.undo(),S7.work.rooms[0].blinds[0].top==='10%'&&S7.work.rooms[0].zones[0].top==='10%'));
  S7.redo();
  // multi delete / duplicate / copy-paste
  S7.duplicateSel();
  check('duplicate copies the whole selection and selects the copies',S7.work.rooms[0].zones.length===2&&S7.work.rooms[0].blinds.length===2&&S7._selSet().length===2&&S7._selSet().every(x=>x.id!=='z1'&&x.id!=='b1'));
  S7.deleteSel();
  check('delete removes the whole selection',S7.work.rooms[0].zones.length===1&&S7.work.rooms[0].blinds.length===1&&!S7.sel);
  S7._selectMany([{type:'zone',id:'z1'},{type:'icon',id:'i1'}]);S7.copySel();
  check('the clipboard holds every selected element',J(JSON.parse(w.localStorage.getItem('roc-studio-clip')).items.map(x=>x.item.id))===J(['z1','i1']));
  S7._setRoom(1,false,'toolbar');S7.paste();
  check('paste puts them all into the room shown, selected',S7.work.rooms[1].zones.length===1&&S7.work.rooms[1].icons.length===1&&S7._selSet().length===2);
  w.localStorage.setItem('roc-studio-clip',J({type:'icon',item:{id:'old',icon:'mdi:lamp',top:'1%',left:'1%'}}));S7._clip=null;
  S7.paste();
  check('a v6.42.0 clipboard still pastes',S7.work.rooms[1].icons.some(x=>x.id==='old'));
  // select all skips hidden / locked layers
  S7._setRoom(0,false,'toolbar');S7.toggleLayer('icon','hide');S7.toggleLayer('zone','lock');
  const w7=J(S7.work);
  check('hide / lock live in the canvas stylesheet, not in the config',/\[data-ico\][^{]*\{display:none!important;\}/.test(cv7._rocExtraCss)&&/\[data-z\][^{]*\{pointer-events:none!important;\}/.test(cv7._rocExtraCss)&&J(S7.work)===w7);
  check('…a style element is in the card',!!cv7.shadowRoot.querySelector('style.roc-xcss'));
  S7.selectAll();
  check('Ctrl+A selects the visible, unlocked elements only (inherited ones included)',S7._selSet().map(x=>x.id).sort().join()==='b1,l_shared',J(S7._selSet()));
  S7.toggleLayer('icon','hide');S7.toggleLayer('zone','lock');
  check('…and showing / unlocking again removes their rules',!/display:none!important/.test(cv7._rocExtraCss)&&!/pointer-events:none!important/.test(cv7._rocExtraCss));
  // rooms
  S7.duplicateRoom(0);
  check('duplicate room: unique id, (copy) name, no area_match, selected',S7.work.rooms[1].id==='a_2'&&S7.work.rooms[1].name==='A (copy)'&&S7.roomIdx===1);
  S7.copyRoom(1);S7.pasteRoom();
  check('copy / paste room appends a copy',S7.work.rooms.length===4&&S7.work.rooms[3].id==='a_3');
  S7.deleteRoom(3);
  check('delete room',S7.work.rooms.length===3);
  S7.requestClose();if(layerBtn(S7,'discard'))layerBtn(S7,'discard').click();
  E7.remove();
  // room switch ghost: custom elements become plain boxes (no second construction)
  let constructed=0;
  w.customElements.define('probe-card',class extends w.HTMLElement{constructor(){super();constructed++;}});
  const src=d.createElement('div');src.innerHTML='<div class="elcont" style="left:5%"><probe-card class="x" style="top:1px"></probe-card></div><ha-icon icon="mdi:lamp"></ha-icon>';
  const before7=constructed;const gh=w.eval('rocGhostClone')(src);
  check('the room-switch ghost does not construct embedded cards again',constructed===before7&&!gh.querySelector('probe-card')&&gh.querySelector('.elcont > div.x').getAttribute('style')==='top:1px'&&!!gh.querySelector('ha-icon'));

  // ---- 8. Phase 4a (v6.44.0): the Properties form --------------------------------------------

  const hass8=Object.assign({},hass,{
    states:{'light.x':{state:'on',attributes:{friendly_name:'Lamp X'}},'cover.blind':{state:'open',attributes:{friendly_name:'Blind'}},'sensor.t':{state:'21.5',attributes:{friendly_name:'Temp',unit_of_measurement:'°C'}}},
    entities:{'sensor.t':{area_id:'kitchen'}},areas:{kitchen:{name:'Kitchen'}},devices:{},services:{script:{turn_on:{}},light:{toggle:{}}}});
  const P8=()=>({type:'custom:room-overlay-card',card_id:'p8',base_image:IMG,
    rooms:[{id:'a',name:'A',base_image:IMG+'a',zr_custom:1,
      zones:[{id:'z1',top:'10%',left:'10%',width:'20%',height:'20%',foo:{bar:1},portrait:{top:'5%'},tap_action:{action:'more-info',entity:'light.x',confirmation:{text:'Sure?'}}},{id:'zbad',top:'5x',left:'50%',width:'10%',height:'10%'}],
      icons:[{id:'i1',icon:'mdi:lamp',top:'50%',left:'50%',size:24,entity:'light.x'}]},
     {id:'b',name:'B',base_image:IMG+'b'}]});
  const E8=d.createElement('room-overlay-card-editor');E8.setConfig(P8());E8.hass=hass8;d.body.appendChild(E8);
  const S8=await C._rocStudio.open({from:'editor',editor:E8,hass:hass8});await wait(200);
  const pane=S8._propsPane,fld=k=>pane.querySelector('.pf-field[data-key="'+k+'"]');
  const inp=k=>fld(k)&&fld(k).querySelector('input,select,textarea');
  const change=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
  check('the inspector is the Properties form (7.6.0: no tabs)',!pane.hidden&&!S8._ed&&!S8._tabBtns);
  check('nothing selected in a room → the room form',/^A/.test(pane.querySelector('.pf-title').textContent)&&!!fld('name')&&!!fld('base_image')&&!!fld('area_match'));
  check('…the room\'s unknown keys are offered as YAML, its element lists are not',!!fld('_rest')&&/zr_custom/.test(fld('_rest').querySelector('textarea').value)&&!/zones/.test(fld('_rest').querySelector('textarea').value));
  change(inp('name'),'Alpha');
  check('a room field writes only its key',S8.work.rooms[0].name==='Alpha'&&S8.work.rooms[0].zr_custom===1&&S8._roomSel.options[1].text==='Alpha');
  S8.undo();
  S8._select('zone','z1','canvas');await wait(10);
  check('selecting an element shows its form (id, position, actions, YAML for the rest)',pane.querySelector('.pf-title').textContent==='z1'&&inp('id').value==='z1'&&inp('top').value==='10%'&&!!fld('tap_action')&&!!fld('_rest'));
  const restTxt=fld('_rest').querySelector('textarea').value;
  check('…profile overrides and unknown keys are in Advanced, untouched',/foo/.test(restTxt)&&/portrait/.test(restTxt)&&!/width/.test(restTxt));
  const form1=pane.firstChild,u0=S8.undoStack.length;
  change(inp('width'),'25%');
  check('a field change commits that key only (KEEP: other keys, key order)',S8.work.rooms[0].zones[0].width==='25%'&&J(Object.keys(S8.work.rooms[0].zones[0]))===J(Object.keys(P8().rooms[0].zones[0]))&&J(S8.work.rooms[0].zones[0].foo)===J({bar:1}));
  check('…the form is not rebuilt under the cursor',pane.firstChild===form1);
  check('…the canvas shows it',cv8w()==='25%');
  function cv8w(){const el=S8._card.shadowRoot.querySelector('[data-z="z1"]');return el&&el.style.width;}
  S8.lastCommit=Date.now(); // pretend the second change came at once
  change(inp('width'),'26%');
  check('two quick changes of the same key are one undo step',S8.undoStack.length===u0+1);
  S8.lastCommit=Date.now();change(inp('left'),'11%');
  check('…another key is a step of its own',S8.undoStack.length===u0+2);S8.undo();
  change(inp('height'),'');
  check('clearing a field removes the key',!('height' in S8.work.rooms[0].zones[0]));
  S8.undo();
  check('undo rebuilds the form with the restored value',inp('height').value==='20%'&&pane.firstChild!==form1);
  // canvas drag → the form follows
  const nc8=JSON.parse(J(S8._card._config));nc8.rooms[0].zones[0].top='30%';S8._card._posOut(Object.assign({type:'custom:room-overlay-card'},nc8));await wait(40);
  check('a canvas drag updates the position fields',inp('top').value==='30%');
  S8.deselect();
  const nc8b=S8._canvasCfg();nc8b.rooms[0].icons[0].left='55%';S8._card._posOut(Object.assign({type:'custom:room-overlay-card'},nc8b));await wait(40);
  check('dragging an element that was not selected selects it',S8.sel&&S8.sel.id==='i1'&&inp('left').value==='55%',J(S8.sel)+' '+(inp('left')&&inp('left').value)+' '+S8.work.rooms[0].icons[0].left);
  S8.undo();S8._select('zone','z1','outline');
  // action builder
  const act=fld('tap_action'),asel=act.querySelector('select');
  check('action builder reads the action (type, entity)',asel.value==='more-info'&&act.querySelector('.pf-actbody input').value==='light.x');
  asel.value='navigate';asel.dispatchEvent(new w.Event('change'));
  check('switching the type keeps confirmation, drops the old type\'s keys',J(S8.work.rooms[0].zones[0].tap_action)===J({action:'navigate',confirmation:{text:'Sure?'}}),J(S8.work.rooms[0].zones[0].tap_action));
  change(act.querySelector('.pf-actbody input'),'/lovelace/2');
  check('…and its own field writes navigation_path',S8.work.rooms[0].zones[0].tap_action.navigation_path==='/lovelace/2');
  const hsel=fld('hold_action').querySelector('select');hsel.value='perform-action';hsel.dispatchEvent(new w.Event('change'));
  const hb=fld('hold_action').querySelectorAll('.pf-actbody input');
  change(hb[0],'script.turn_on');
  check('perform-action: action name + services offered from hass',S8.work.rooms[0].zones[0].hold_action.perform_action==='script.turn_on'&&!!fld('hold_action').querySelector('datalist option[value="light.toggle"]'));
  const dta=fld('hold_action').querySelector('.pf-actbody textarea');change(dta,'brightness: 50');
  check('…data as YAML',J(S8.work.rooms[0].zones[0].hold_action.data)===J({brightness:50}));
  change(dta,'a: [');
  check('…invalid YAML is reported, not committed',J(S8.work.rooms[0].zones[0].hold_action.data)===J({brightness:50})&&!!fld('hold_action').querySelector('.pf-yaml .pf-msg.error').textContent);
  // the Advanced YAML: edit and keep
  S8._syncProps(true);
  const rt=fld('_rest').querySelector('textarea');
  change(rt,'foo:\n  bar: 2\nportrait:\n  top: 5%\nnew_key: x');
  const z8=S8.work.rooms[0].zones[0];
  check('Advanced YAML changes its keys in place and adds new ones last',z8.foo.bar===2&&z8.new_key==='x'&&Object.keys(z8).indexOf('foo')<Object.keys(z8).indexOf('portrait')&&Object.keys(z8).slice(-1)[0]==='new_key'&&z8.width==='26%');
  change(fld('_rest').querySelector('textarea'),'portrait:\n  top: 5%');
  check('…and removing a key there removes it',!('foo' in S8.work.rooms[0].zones[0])&&!('new_key' in S8.work.rooms[0].zones[0]));
  // rename keeps the selection
  change(inp('id'),'zone_main');
  check('renaming keeps the element selected (form, canvas, outline)',S8.sel.id==='zone_main'&&S8.work.rooms[0].zones[0].id==='zone_main'&&pane.querySelector('.pf-title').textContent==='zone_main'&&S8._card._selectedTM&&S8._card._selectedTM.id==='zone_main');
  change(inp('id'),'zbad');
  check('…a taken id gets a unique suffix',S8.sel.id!=='zbad'&&S8.work.rooms[0].zones[0].id===S8.sel.id&&S8.work.rooms[0].zones[1].id==='zbad');
  // pinned validation
  S8._select('zone','zbad','outline');S8._renderValidation();
  check('validation is pinned to the field',/expected len/.test((fld('top').querySelector('.pf-msg.v.error')||{}).textContent||'')&&fld('top').classList.contains('has-error'));
  check('…marked in the outline',!!S8._olList.querySelector('[data-id="zbad"] .vd.error')&&!S8._olList.querySelector('[data-id="i1"] .vd'));
  check('…ringed on the canvas (studio view only)',/\[data-z="zbad"\][^{]*\{box-shadow/.test(S8._card._rocExtraCss)&&J(S8.work).indexOf('box-shadow')<0);
  change(inp('top'),'5%');S8._renderValidation();
  check('…and gone once fixed',!fld('top').querySelector('.pf-msg.v')&&!S8._olList.querySelector('[data-id="zbad"] .vd')&&!/zbad/.test(S8._card._rocExtraCss||''));
  // entity picker
  S8._select('icon','i1','outline');await wait(10);
  const ein=inp('entity');
  check('entity field shows the live state',/Lamp X · on/.test(fld('entity').querySelector('.pf-sub').textContent));
  ein.dispatchEvent(new w.Event('focus'));await wait(10);
  const eopts=[...fld('entity').querySelectorAll('.rs-opt .o-sub')].map(x=>x.textContent);
  check('entity picker lists HA entities, the type\'s domains first, with areas',eopts[0].indexOf('light.x')===0&&eopts.some(x=>x==='sensor.t · Kitchen'),J(eopts));
  ein.value='kitch';ein.dispatchEvent(new w.Event('input'));await wait(10);
  const kopt=fld('entity').querySelector('.rs-opt');
  check('…searches by area / name',fld('entity').querySelectorAll('.rs-opt').length===1&&/sensor\.t/.test(kopt.textContent));
  check('Escape closes an open picker first (selection and studio stay)',(S8._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})),!fld('entity').querySelector('.rs-pick.open')&&S8.sel&&S8.sel.id==='i1'&&dialogs().length===1));
  ein.dispatchEvent(new w.Event('focus'));ein.value='kitch';ein.dispatchEvent(new w.Event('input'));await wait(10);
  fld('entity').querySelector('.rs-opt').dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true,cancelable:true}));
  check('…a pick writes the entity',S8.work.rooms[0].icons[0].entity==='sensor.t'&&/21\.5 °C/.test(fld('entity').querySelector('.pf-sub').textContent));
  change(ein,'light.nope');
  check('…an unknown entity is flagged',fld('entity').querySelector('.pf-sub').classList.contains('warn'));
  check('a number stays a number (len)',(change(inp('size'),'30'),S8.work.rooms[0].icons[0].size===30));
  // icon picker (Home Assistant's own MDI list)
  let fetched=0;w.fetch=u=>{fetched++;return Promise.resolve({ok:u==='/static/mdi/iconList.json',json:()=>Promise.resolve([{name:'lamp',keywords:['light']},{name:'lightbulb',keywords:[]},{name:'sofa',keywords:['couch']}])});};
  const iin=fld('icon').querySelector('.pf-icon input');
  iin.dispatchEvent(new w.Event('focus'));iin.value='couch';iin.dispatchEvent(new w.Event('input'));await wait(20);
  check('icon picker searches HA\'s icon list by name and keyword',fetched===1&&[...fld('icon').querySelectorAll('.rs-opt .o-main')].map(x=>x.textContent).join()==='mdi:sofa');
  fld('icon').querySelector('.rs-opt').dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true,cancelable:true}));
  check('…a pick writes the icon and the preview',S8.work.rooms[0].icons[0].icon==='mdi:sofa'&&fld('icon').querySelector('.pf-icprev').getAttribute('icon')==='mdi:sofa');
  iin.dispatchEvent(new w.Event('focus'));await wait(20);
  check('…the list is fetched once',fetched===1);
  // union fields: a colour that depends on a condition (8.20.0: a form), and back
  const cl=fld('color');
  check('a union key offers its simple widget and a switch to conditions',!!cl.querySelector('input[type="color"]')&&!!cl.querySelector('.pf-link'));
  cl.querySelector('.pf-link').click();
  check('…which writes a condition list and shows it as a form: when / value, otherwise / value',Array.isArray(S8.work.rooms[0].icons[0].color)&&!fld('color').querySelector('textarea')&&fld('color').querySelectorAll('[data-cv]').length===2&&fld('color').querySelectorAll('[data-cv] input[type="color"]').length===2);
  fld('color').querySelector('[data-act="as-simple"]').click();
  check('…and back to one value',S8.work.rooms[0].icons[0].color===undefined&&!!fld('color').querySelector('input[type="color"]'));
  // 8.20.0: conditions as a form
  {
    const vis=v=>{const c=clone(S8.work);if(v===undefined)delete c.rooms[0].icons[0].visible;else c.rooms[0].icons[0].visible=v;S8._commit(c,'test');S8._propsOpen.add('visibility');S8._syncProps(true);};
    const now=()=>S8.work.rooms[0].icons[0].visible,F=()=>fld('visible'),row=i=>F().querySelector('[data-co-row="'+i+'"]');
    const ch=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
    vis(undefined);
    check('conditions: an empty key shows one empty row, and writes nothing',!!row(0)&&!F().querySelector('textarea')&&now()===undefined);
    ch(row(0).querySelector('.pf-ent input'),'light.x');
    check('…an entity makes a condition',J(now())===J({entity:'light.x',state:'on'}),J(now()));
    check('…which says whether it holds now',F().querySelector('.pf-co-now').textContent==='Holds now');
    ch(row(0).querySelector('[data-co="op"]'),'not');ch(row(0).querySelector('[data-co="state_not"]'),'off, unavailable');
    check('…values with commas are a list',J(now())===J({entity:'light.x',state_not:['off','unavailable']}),J(now()));
    F().querySelector('[data-act="co-add"]').click();ch(row(1).querySelector('.pf-ent input'),'sensor.t');
    ch(row(1).querySelector('[data-co="op"]'),'>=');ch(row(1).querySelector('[data-co="value"]'),'13,5');
    check('…a second one: both must hold, a number is a number',J(now())===J([{entity:'light.x',state_not:['off','unavailable']},{entity:'sensor.t',operator:'>=',value:13.5}]),J(now()));
    ch(F().querySelector('[data-co="mode"]'),'any');
    check('…or at least one of them',J(now())===J({entity:'light.x',state_not:['off','unavailable'],or:{entity:'sensor.t',operator:'>=',value:13.5}}),J(now()));
    row(0).querySelector('[data-act="co-del"]').click();
    check('…a removed one is gone',J(now())===J({entity:'sensor.t',operator:'>=',value:13.5}),J(now()));
    ch(row(0).querySelector('[data-co="op"]'),'between');ch(row(0).querySelector('[data-co="below"]'),'20');
    check('…a range uses above / below',J(now())===J({entity:'sensor.t',above:13.5,below:20}),J(now()));
    const chain={entity:'light.x',state:'on',and:{entity:'light.y',state:'on',and:{entity:'light.z',attribute:'brightness',operator:'>',value:5}}};vis(chain);
    ch(row(2).querySelector('[data-co="value"]'),'6');const e2=clone(chain);e2.and.and.value=6;
    check('…a chain of `and` stays a chain',J(now())===J(e2)&&F().querySelectorAll('[data-co-row]').length===3,J(now()));
    vis([{entity:'light.x',state:'on'}]);ch(row(0).querySelector('[data-co="state"]'),'off');
    check('…a list of one stays a list',J(now())===J([{entity:'light.x',state:'off'}]),J(now()));
    [{entity:'light.x',state:'on',and:{entity:'light.y',state:'on',or:{entity:'light.z',state:'on'}}},{entity:'light.x',state:'on',foo:1}].forEach(v=>{vis(v);check('…what the form cannot say stays YAML: '+J(v).slice(0,60),!!F().querySelector('textarea')&&!row(0)&&J(now())===J(v));});
    vis(undefined);
  }
  // Escape in a field gives up the focus, it does not clear the selection
  const tin=inp('top');tin.focus();
  tin.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true,composed:true}));
  check('Escape in a Properties field keeps the selection',S8.sel&&S8.sel.id==='i1');
  // Delete / Backspace typed in a field never deletes the element
  const nIcons=S8.work.rooms[0].icons.length;
  tin.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Backspace',bubbles:true,cancelable:true,composed:true}));
  check('Backspace in a field does not delete the element',S8.work.rooms[0].icons.length===nIcons);
  // Global → the card form (shared defaults)
  S8.deselect();S8._setRoom(0,true,'toolbar');
  check('All rooms → the form of what every room gets',/All rooms/.test(pane.querySelector('.pf-title').textContent)&&inp('base_image').value===IMG&&!fld('name'));
  S8._setRoom(0,false,'toolbar');S8._select('icon','i1','outline');
  check('the element form has no "Open in All settings" link any more',!pane.querySelector('[data-act="open-all"]')&&pane.querySelector('.pf-title').textContent==='i1');
  // multi-selection: the form edits the primary element and says so
  S8._toggleSel('zone','zbad','test');
  check('multi-selection: the form edits the primary one and says so',/2 selected/.test(pane.textContent)&&pane.querySelector('.pf-title').textContent==='zbad');
  // single-room card → the card form
  S8.requestClose();if(layerBtn(S8,'discard'))layerBtn(S8,'discard').click();E8.remove();
  const E9=d.createElement('room-overlay-card-editor');E9.setConfig({type:'custom:room-overlay-card',base_image:IMG,badges:[{id:'b1',position:'top-left',label:'Hi'}]});E9.hass=hass8;d.body.appendChild(E9);
  const S9=await C._rocStudio.open({from:'editor',editor:E9,hass:hass8});await wait(40);
  check('single-room card, nothing selected → the card\'s photo',S9._propsPane.querySelector('.pf-title').textContent==='This card'&&!!S9._propsPane.querySelector('.pf-field[data-key="base_image"]'));
  S9._select('badge','b1','outline');
  const pos=S9._propsPane.querySelector('.pf-field[data-key="position"] select');
  check('an element off the canvas (badge) has a form too; enums are selects',!!pos&&pos.value==='top-left'&&[...pos.options].map(o=>o.value).join()===',top-left,top-right,bottom-left,bottom-right');
  pos.value='bottom-right';pos.dispatchEvent(new w.Event('change'));
  check('…and write their value',S9.work.badges[0].position==='bottom-right');
  S9.requestClose();if(layerBtn(S9,'discard'))layerBtn(S9,'discard').click();E9.remove();
  check('card internals expose the action types for the builder',Array.isArray(C._rocInternals.actTypes)&&C._rocInternals.actTypes.some(x=>x[0]==='perform-action'));

  // ---- 9. Phase 4b (v6.45.0): sub-forms, lists, card-level forms -------------------------------

  const P10=()=>({type:'custom:room-overlay-card',card_id:'p10',base_image:IMG,
    light_controls:{entities:['light.x'],columns:2},
    sections:[{id:'media',title:'Media',tiles:[{name:'TV',entity:'light.x'}]},{id:'heat',title:'Heat'}],
    groups:[{id:'grp',visible:false}],
    rooms:[{id:'a',name:'A',base_image:IMG+'a',
        zones:[{id:'z1',top:'10%',left:'10%',width:'20%',height:'20%',section:'media',group:'grp',tap_action:{action:'open-section',section:'media'}}],
        blinds:[{id:'b1',top:'10%',left:'60%',width:'10%',height:'30%',entity:'cover.blind'}]},
      {id:'b',name:'B',base_image:IMG+'b',overview:true,light_controls:{entities:['light.x',{entity:'light.x',name:'Lamp'}]}}],
    nav:{style:'tabs'}});
  const E10=d.createElement('room-overlay-card-editor');E10.setConfig(P10());E10.hass=hass8;d.body.appendChild(E10);
  const S10=await C._rocStudio.open({from:'editor',editor:E10,hass:hass8});await wait(100);
  const pn=S10._propsPane,f10=k=>pn.querySelector('.pf-field[data-key="'+k+'"]');
  const lc0=J(S10.work.light_controls);
  check('the outline\'s Whole card lists the strip, every section (with how many elements it holds), heating, layout, behaviour, All rooms and the dashboard keys',['nav','heating','layout','behaviour','ha'].every(k=>!!S10._olCard.querySelector('[data-card="'+k+'"]'))&&!!S10._olCard.querySelector('[data-act="global"]')&&[...S10._olCard.querySelectorAll('[data-card^="section:"]')].map(b=>b.dataset.card).join()==='section:media,section:heat'&&S10._olCard.querySelector('[data-card="section:media"] .sub').textContent==='1');
  // 7.7.0: the light pills are a form of their own (Around the image); a room without its own shows the shared ones
  S10.selectCard('lights');
  check('a room that inherits the shared light pills says so, and offers its own copy',!!pn.querySelector('.pf-inh')&&!!pn.querySelector('[data-act="sub-own"]')&&!!f10('entities'));
  pn.querySelector('[data-act="sub-own"]').click();
  check('…"own for this room" copies them into the room, All rooms untouched',J(S10.work.rooms[0].light_controls)===lc0&&J(S10.work.light_controls)===lc0&&!pn.querySelector('.pf-inh'));
  // light entities: a list; a plain entity string stays a string
  S10._setRoom(1,false,'toolbar');S10.selectCard('lights');S10._propsOpen.add('lc_lights');S10._propsOpen.add('look');S10._syncProps(true);
  const rows=()=>[...f10('entities').querySelectorAll('.pf-list > .pf-item')];
  check('light entities are a list (string and object items)',rows().length===2&&rows()[0].querySelector('summary .nl').textContent==='light.x'&&rows()[1].querySelector('summary .nl').textContent==='Lamp');
  const nm0=rows()[0].querySelector('.pf-field[data-key="name"] input');change(nm0,'Ceiling');
  check('naming a plain entity turns it into {entity, name}',J(S10.work.rooms[1].light_controls.entities[0])===J({entity:'light.x',name:'Ceiling'}));
  change(rows()[0].querySelector('.pf-field[data-key="name"] input'),'');
  check('…and back to a plain string when only the entity is left',S10.work.rooms[1].light_controls.entities[0]==='light.x');
  rows()[1].querySelector('[data-act="up"]').click();
  check('move up reorders the list',S10.work.rooms[1].light_controls.entities[0].name==='Lamp');
  f10('entities').querySelector('.pf-list > [data-act="add-item"]').click();
  check('Add appends an item (a plain value in a list of plain values… here mixed: an object) and opens it',S10.work.rooms[1].light_controls.entities.length===3&&rows().length===3&&rows()[2].open);
  rows()[2].querySelector('[data-act="remove"]').click();
  check('remove takes it out',S10.work.rooms[1].light_controls.entities.length===2);
  change(f10('columns').querySelector('input'),'3');
  check('a field of the pills writes inside their object only',S10.work.rooms[1].light_controls.columns===3&&J(S10.work.rooms[1].light_controls.entities)===J([{entity:'light.x',name:'Lamp'},'light.x']));
  // the overview page: its parts are forms of their own; `overview: true` grows into an object and back
  S10.selectCard('ovpage','ov_grid');
  check('the overview page\'s room tiles: a form of its own',pn.querySelector('.pf-title').textContent==='Room tiles'&&!!f10('grid'));
  f10('grid').querySelector('[data-act="as-yaml"]').click();
  check('a sub-form can be edited as YAML',!!f10('grid').querySelector('textarea')&&!!f10('grid').querySelector('[data-act="as-form"]'));
  f10('grid').querySelector('[data-act="as-form"]').click();
  check('…and back as a form',!!f10('grid').querySelector('.pf-nest'));
  change(f10('grid').querySelector('.pf-field[data-key="columns"] input'),'3');
  check('…a field there turns overview: true into an object',J(S10.work.rooms[1].overview)===J({grid:{columns:3}}));
  S10.undo();
  check('…and undo brings back overview: true',S10.work.rooms[1].overview===true);
  // pinned validation inside a sub-form
  S10.selectCard('lights');S10._propsOpen.add('look');
  const cbad=JSON.parse(J(S10.work));cbad.rooms[1].light_controls.columns='three';S10._commit(cbad,'test');S10._renderValidation();S10._syncProps(true);S10._renderValidation();
  const colF=f10('columns');
  check('a problem in a sub-form is pinned to its field, and its collapsed group is marked',/expected num/.test((colF.querySelector('.pf-msg.v')||{}).textContent||'')&&pn.querySelector('[data-sec="look"]').classList.contains('has-err'));
  S10.undo();
  // element: section / group suggestions, tile sub-form, cover control
  S10._setRoom(0,false,'toolbar');S10._select('zone','z1','outline');S10._propsOpen.add('visibility');S10._propsOpen.add('links');S10._syncProps(true);
  check('Section / Group fields suggest the ids in the card',[...f10('section').querySelectorAll('datalist option')].map(o=>o.value).join()==='media,heat'&&[...f10('group').querySelectorAll('datalist option')].map(o=>o.value).join()==='grp');
  const tileName=f10('tile').querySelector('.pf-field[data-key="name"] input');change(tileName,'Main light');
  check('an element\'s tile is a sub-form; a field creates the object',J(S10.work.rooms[0].zones[0].tile)===J({name:'Main light'}));
  S10._select('blind','b1','outline');S10._syncProps(true);
  const ctl=f10('control');ctl.querySelector('input[type="checkbox"]').click();
  check('cover control: the checkbox turns it on',S10.work.rooms[0].blinds[0].control===true);
  f10('control').querySelector('[data-act="more-options"]').click();
  change(f10('control').querySelector('.pf-field[data-key="name"] input'),'Blind');
  check('…More options gives its form',J(S10.work.rooms[0].blinds[0].control)===J({name:'Blind'}));
  const pl=f10('control').querySelector('.pf-field[data-key="presets"]');
  pl.querySelector('[data-act="add-item"]').click();
  change(f10('control').querySelector('.pf-field[data-key="presets"] .pf-field[data-key="position"] input'),'40');
  check('…with its presets as a list',J(S10.work.rooms[0].blinds[0].control.presets)===J([{position:40}]));
  // sections
  S10.selectCard('section','media');
  check('a section in the outline opens its form (no element selected)',!S10.sel&&pn.querySelector('.pf-title').textContent==='Media'&&S10._olCard.querySelector('[data-card="section:media"]').getAttribute('aria-current')==='true');
  check('…listing the elements tagged into it',[...pn.querySelectorAll('.pf-members [data-member]')].map(b=>b.dataset.member).join()==='zone:z1');
  S10._propsOpen.add('content');S10._syncProps(true);
  check('…and its tiles as a list',[...f10('tiles').querySelectorAll('.pf-item summary .nl')].map(x=>x.textContent).join()==='TV');
  change(pn.querySelector('.pf-idrow input'),'tv');
  const z10=S10.work.rooms[0].zones[0];
  check('renaming a section takes its references along (element tag, open-section action)',S10.work.sections[0].id==='tv'&&z10.section==='tv'&&z10.tap_action.section==='tv'&&S10.cardSel.id==='tv');
  pn.querySelector('[data-act="sec-down"]').click();
  check('sections reorder',S10.work.sections.map(x=>x.id).join()==='heat,tv'&&pn.querySelector('.pf-title').textContent==='Media');
  pn.querySelector('[data-act="sec-del"]').click();
  check('…and delete (Undo brings it back)',S10.work.sections.map(x=>x.id).join()==='heat'&&!S10.cardSel&&(S10.undo(),S10.work.sections.length===2));
  {const con=()=>['appliances','water','air','cleaning','weather','computer','tiles','source','domain','card','wide'].filter(k=>f10(k)).join(),sh=(id,fn)=>{fn&&fn(S10.work.sections.find(x=>x.id===id));S10.selectCard('section',id);S10._propsOpen.add('content');S10._syncProps(true);return con();};
    const keep=JSON.stringify(S10.work.sections);
    check('a section that is a panel shows only that panel, one of tiles its tiles, an empty one everything (8.16.3)',sh('heat',x=>{delete x.tiles;x.water={heater:{entity:'water_heater.w'}};})==='water'&&!pn.querySelector('.pf-members')&&sh('tv')==='tiles,source,domain'&&sh('heat',x=>{delete x.water;}).split(',').length===11,con());
    S10.work.sections=JSON.parse(keep);S10._syncProps(true);}
  S10._showAddSection();
  check('Add section offers the editor\'s recipes (one needing a missing card is disabled)',!!S10._sr.querySelector('.layer [data-recipe="media"]')&&S10._sr.querySelector('.layer [data-recipe="electricity"]').disabled);
  S10._sr.querySelector('.layer [data-recipe="heating"]').click();
  const ns=S10.work.sections.slice(-1)[0];
  check('…a recipe makes a section with the editor\'s defaults, selected',ns.id==='heating'&&ns.domain==='climate'&&ns.source==='auto'&&S10.cardSel.id==='heating');
  // group rename takes element refs
  S10._setRoom(0,true,'toolbar');S10._select('group','grp','outline');change(pn.querySelector('.pf-idrow input'),'grp2');
  check('renaming a group updates the elements in it',S10.work.groups[0].id==='grp2'&&S10.work.rooms[0].zones[0].group==='grp2');
  // nav and card settings
  S10.selectCard('nav');
  check('Room strip opens the nav form',pn.querySelector('.pf-title').textContent==='Room strip'&&f10('style').querySelector('select').value==='tabs');
  const nst=f10('style').querySelector('select');nst.value='';nst.dispatchEvent(new w.Event('change'));
  check('…clearing its last key removes `nav:` (no empty object left)',!('nav' in S10.work));
  S10.undo();
  S10.selectCard('layout');S10._propsOpen.add('frame');S10._syncProps(true);
  check('Layout: the layout and the image frame (aspect ratio…), nothing of the rooms',!!f10('layout')&&!!f10('aspect_ratio')&&!f10('base_image')&&!f10('follow_mode'));
  S10.selectCard('behaviour');S10._propsOpen.add('presence');S10._syncProps(true);
  check('Behaviour: following presence, feedback, image effects',!!f10('follow_mode')&&!!f10('room_entity')&&!!f10('haptic')&&!!f10('zoom')&&!f10('aspect_ratio'));
  {
    const f2=k=>pn.querySelector('.pf-field[data-key="'+k+'"]'),sel=v=>{const q=f2('follow_mode').querySelector('select');q.value=v;q.dispatchEvent(new w.Event('change'));},inp=k=>[...f2(k).querySelectorAll('input')],put=(i,v)=>{i.value=v;i.dispatchEvent(new w.Event('change'));};
    check('8.9.0: the pause after a switch by hand, for a phone and for landscape; no wait while the card itself switches',!f2('follow_wait')&&inp('follow_hold').length===2&&inp('follow_hold').every(i=>/^60 /.test(i.placeholder)),f2('follow_hold')&&f2('follow_hold').textContent);
    sel('overview');await wait(20);
    check('…with your room on the overview: how long a new one has to last, and the pause after a touch',!!f2('follow_wait')&&inp('follow_wait').map(i=>parseInt(i.placeholder,10)).join()==='5,10'&&inp('follow_hold').map(i=>parseInt(i.placeholder,10)).join()==='5,10'&&/touch/.test(f2('follow_hold').textContent));
    put(inp('follow_wait')[1],'20');const one=J(S10.work.follow_wait);put(inp('follow_wait')[0],'8');const two=J(S10.work.follow_wait);put(inp('follow_wait')[1],'');put(inp('follow_wait')[0],'');
    check('…each is written on its own, an empty one goes back to the default',one===J({landscape:20})&&two===J({landscape:20,portrait:8})&&S10.work.follow_wait===undefined,one+' '+two+' '+J(S10.work.follow_wait));
    S10.work.follow_hold=30;S10._syncProps(true);check('…one number for both shows in both',inp('follow_hold').map(i=>i.value).join()==='30,30');put(inp('follow_hold')[0],'0');
    check('…and 0 is a value',J(S10.work.follow_hold)===J({portrait:0,landscape:30}),J(S10.work.follow_hold));
    check('…the settings check has nothing to say',!S10._validate().some(x=>/follow_/.test(x.path||'')),J(S10._validate().filter(x=>/follow_/.test(x.path||''))));
  }
  const fm=f10('follow_mode').querySelector('select');fm.value='manual';fm.dispatchEvent(new w.Event('change'));
  check('…write to the top level',S10.work.follow_mode==='manual');
  S10.deselect();
  check('Escape / deselect leaves the card-level form for the room form',!S10.cardSel&&S10.global===true&&/All rooms/.test(pn.querySelector('.pf-title').textContent));
  // weather_overlay: an entity grows into {entity} (7.7.0: in "Weather & filters" on the image)
  S10._setRoom(0,false,'toolbar');S10.selectCard('image');S10._propsOpen.add('image');S10._syncProps(true);
  change(f10('weather_overlay').querySelector('input'),'weather.home');
  f10('weather_overlay').querySelector('[data-act="more-options"]').click();
  check('an entity value grows into {entity: …} with More options',J(S10.work.rooms[0].weather_overlay)===J({entity:'weather.home'}));
  S10.requestClose();if(layerBtn(S10,'discard'))layerBtn(S10,'discard').click();E10.remove();

  // ---- 10. Phase 4c (v6.46.0): the new-card wizard ---------------------------------------------
  const hass11=Object.assign({},hass,{
    areas:{living_room:{area_id:'living_room',name:'Living Room',icon:'mdi:sofa',picture:'/api/image/serve/pic1/original',aliases:['Lounge'],floor_id:'g'},
      kitchen:{area_id:'kitchen',name:'Kitchen',icon:'mdi:stove',picture:null,aliases:[],floor_id:'g'},attic:{area_id:'attic',name:'Attic',icon:null,picture:null,aliases:[],floor_id:null}},
    floors:{g:{floor_id:'g',name:'Ground',level:0}},
    devices:{dev1:{area_id:'kitchen'}},
    entities:{'light.lr':{entity_id:'light.lr',area_id:'living_room'},'light.k':{entity_id:'light.k',device_id:'dev1'},'media_player.tv':{entity_id:'media_player.tv',area_id:'living_room'},
      'sensor.diag':{entity_id:'sensor.diag',area_id:'living_room',entity_category:'diagnostic'},'switch.hid':{entity_id:'switch.hid',area_id:'living_room',hidden:true}},
    states:{'light.lr':{state:'on',attributes:{friendly_name:'Lamp'}},'light.k':{state:'off',attributes:{}},'media_player.tv':{state:'off',attributes:{}},'sensor.diag':{state:'1',attributes:{}},'switch.hid':{state:'off',attributes:{}},'sensor.room':{state:'Kitchen',attributes:{}}},
  });
  const SW=C._rocStudio;
  check('the wizard\'s pure parts are exposed for tests',typeof SW.wizBuild==='function'&&typeof SW.wizAreas==='function'&&typeof SW.wizUpload==='function');
  const ar=SW.wizAreas(hass11);
  check('areas come by floor, then name; a room\'s devices skip hidden and diagnostic entities',ar.map(a=>a.area).join()==='kitchen,living_room,attic'&&ar[1].ents.map(e=>e.id).join()==='light.lr,media_player.tv'&&ar[0].ents.map(e=>e.id).join()==='light.k',J(ar.map(a=>[a.area,a.ents.map(e=>e.id)])));
  check('the card exposes what the wizard needs (domain icons, placeholder image, fresh-card test)',C._rocInternals.domainIcon.light==='mdi:lightbulb'&&C._rocInternals.isStubCfg(Object.assign({type:'custom:room-overlay-card'},C.getStubConfig()))&&C._rocInternals.isStubImg(C._rocInternals.stubImg));
  // a fresh card (the picker's placeholder) opens straight in the wizard
  const stubCfg=Object.assign({type:'custom:room-overlay-card',card_id:'fresh1'},C.getStubConfig());
  const E11=d.createElement('room-overlay-card-editor');E11.setConfig(clone(stubCfg));E11.hass=hass11;d.body.appendChild(E11);
  check('the editor\'s first-run screen offers the wizard',!!E11.querySelector('#roc-wizard'));
  const S11=await C._rocStudio.open({from:'editor',editor:E11,hass:hass11});await wait(60);
  const wz=()=>S11._sr.querySelector('.panel.wiz');
  const wbtn=a=>S11._sr.querySelector('.panel.wiz [data-act="'+a+'"]');
  check('a fresh card opens in the wizard, five steps',!!S11._wiz&&!!wz()&&[...wz().querySelectorAll('.wiz-step')].map(x=>x.dataset.step).join()==='rooms,images,contents,nav,review');
  check('…every area offered and checked, by floor',[...wz().querySelectorAll('input[data-area]')].map(x=>x.dataset.area+':'+x.checked).join()==='kitchen:true,living_room:true,attic:true'&&wz().querySelector('.wiz-floor').textContent==='Ground');
  wbtn('wiz-next').click();
  check('pictures: the area\'s own picture is filled in',[...wz().querySelectorAll('[data-act="wiz-image"]')].map(x=>x.value).join('|')==='|/api/image/serve/pic1/original|');
  const lrImg=wz().querySelectorAll('[data-act="wiz-image"]')[0];lrImg.value='/local/kitchen.webp';lrImg.dispatchEvent(new w.Event('change'));
  wbtn('wiz-next').click();
  const rc=k=>wz().querySelector('input[data-recipe="'+k+'"]');
  check('contents: lights on by default; a recipe is offered only when HA has its devices; one needing a missing card is off',wz().querySelector('[data-act="wiz-lights"]').checked&&!rc('media').disabled&&rc('heating').disabled&&rc('electricity').disabled&&!rc('appliances').disabled);
  rc('media').checked=true;rc('media').dispatchEvent(new w.Event('change'));
  const icb=wz().querySelector('[data-act="wiz-icons"]');icb.checked=true;icb.dispatchEvent(new w.Event('change'));
  wbtn('wiz-next').click();
  check('navigation: the schema\'s nav styles, thumbnails by default',[...wz().querySelectorAll('[data-act="wiz-nav-style"] option')].map(o=>o.value).join()==='thumbnails,tabs,dots,none'&&wz().querySelector('[data-act="wiz-nav-style"]').value==='thumbnails');
  const ovc=wz().querySelector('[data-act="wiz-overview"]');ovc.checked=true;ovc.dispatchEvent(new w.Event('change'));
  const pres=wz().querySelector('.pf-ent input');pres.value='sensor.room';pres.dispatchEvent(new w.Event('change'));
  wbtn('wiz-next').click();
  check('review shows the result as YAML',/rooms:/.test(wz().querySelector('textarea.wiz-yaml').value)&&!!wbtn('wiz-create'));
  wbtn('wiz-create').click();
  const W=S11.work;
  check('Create: an overview page first, then one room per area',W.rooms.map(r=>r.id).join()==='overview,kitchen,living_room,attic'&&W.rooms[0].overview===true,J(W.rooms.map(r=>r.id)));
  const lr=W.rooms[2],kt=W.rooms[1];
  check('…names, icons, pictures and aliases from the areas',lr.name==='Living Room'&&lr.icon==='mdi:sofa'&&lr.base_image==='/api/image/serve/pic1/original'&&J(lr.area_match)===J(['Lounge'])&&kt.base_image==='/local/kitchen.webp'&&!('area_match' in kt));
  check('…each area\'s lights as light controls (also through its devices)',J(lr.light_controls)===J({entities:['light.lr']})&&J(kt.light_controls)===J({entities:['light.k']}));
  check('…its devices as icons in a grid, with the card\'s domain icons',J(lr.icons.map(i=>[i.entity,i.icon]))===J([['light.lr','mdi:lightbulb'],['media_player.tv','mdi:cast']])&&lr.icons[0].top==='6.0%'&&lr.icons[1].left==='18.0%');
  check('…a room without a picture falls back to the placeholder; nav, presence and the media section are set',W.base_image===C._rocInternals.stubImg&&!W.rooms[3].base_image&&J(W.nav)===J({style:'thumbnails',position:'bottom'})&&W.room_entity==='sensor.room'&&W.sections.length===1&&W.sections[0].id==='media'&&W.sections[0].domain==='media_player');
  check('…the card keeps its type and card_id; the placeholder\'s element lists are gone',W.type==='custom:room-overlay-card'&&W.card_id==='fresh1'&&!('zones' in W)&&!('test_mode' in W));
  check('…the wizard closes on the first room, and the result is valid',!S11._wiz&&!wz()&&S11.roomIdx===1&&!S11.global&&!RocErr(W));
  function RocErr(c){return C._rocStudio.schema.rocValidate(c).filter(x=>x.level==='error').length;}
  check('…and Undo brings the placeholder back',(S11.undo(),C._rocInternals.isStubCfg(S11.work)));
  S11.redo();
  // the same wizard on a card that has rooms: only the areas it lacks, nothing else touched
  S11.openWizard();
  check('on an existing card: four steps (no navigation), the areas it has are greyed out',[...wz().querySelectorAll('.wiz-step')].length===4&&[...wz().querySelectorAll('input[data-area]')].every(x=>x.disabled&&!x.checked));
  wz().querySelector('[data-act="wiz-cancel"]').click();
  check('Cancel leaves the card as it was',!S11._wiz&&S11.work.rooms.length===4);
  S11.requestClose();if(layerBtn(S11,'discard'))layerBtn(S11,'discard').click();E11.remove();
  // existing single-room card → becomes room_1, the new areas follow
  const base12={type:'custom:room-overlay-card',base_image:IMG,zones:[{id:'z',top:'1%',left:'1%',width:'5%',height:'5%'}],aspect_ratio:'4/3'};
  const st12={fresh:false,mode:'rooms',lights:true,icons:false,sections:[],rooms:ar.map(a=>({area:a.area,name:a.name,icon:a.icon,image:a.picture||'',camera:'',aliases:a.aliases,ents:a.ents,on:a.area==='kitchen'}))};
  const r12=SW.wizBuild(st12,base12,C._rocInternals,{});
  check('an existing single-room card becomes room 1, the chosen areas are added after it',r12.rooms.map(r=>r.id).join()==='room_1,kitchen'&&r12.rooms[0].base_image===IMG&&J(r12.rooms[0].zones)===J(base12.zones)&&r12.aspect_ratio==='4/3');
  check('…the shared image moved into room 1; the kitchen (no picture) falls back to the placeholder',r12.rooms[0].base_image===IMG&&r12.base_image===C._rocInternals.stubImg&&!('zones' in r12));
  check('…no nav is added unless the wizard sets one',!('nav' in r12));
  // single-room mode on a fresh card
  const st13={fresh:true,mode:'single',lights:true,icons:false,sections:[],rooms:ar.map(a=>({area:a.area,name:a.name,icon:a.icon,image:a.picture||'',camera:'',aliases:a.aliases,ents:a.ents,on:a.area==='living_room'}))};
  const r13=SW.wizBuild(st13,stubCfg,C._rocInternals,{});
  check('one room: the area\'s picture and lights go to the card itself, no rooms, no nav',r13.base_image==='/api/image/serve/pic1/original'&&J(r13.light_controls)===J({entities:['light.lr']})&&!r13.rooms&&!r13.nav&&r13.card_id==='fresh1');
  // upload to Home Assistant's image store
  let upCall=null;
  const upHass={fetchWithAuth:(u,o)=>{upCall={u,method:o.method,file:o.body.get('file')};return Promise.resolve({ok:true,json:()=>Promise.resolve({id:'abc123'})});}};
  const upUrl=await SW.wizUpload(upHass,new w.File(['x'],'room.png',{type:'image/png'}));
  check('upload posts the file to /api/image/upload and returns its served URL',upUrl==='/api/image/serve/abc123/original'&&upCall.u==='/api/image/upload'&&upCall.method==='POST'&&upCall.file&&upCall.file.name==='room.png');

  // ---- the launcher (v7.0; 7.6.0: the only editor HA shows — the classic tabs are gone) ----
  {
    const L1=d.createElement('room-overlay-card-editor');L1.setConfig(Object.assign(multi(),{sections:[{entity:'light.lr'}]}));L1.hass=hass;d.body.appendChild(L1);await wait(20);
    const lf=[];L1.addEventListener('config-changed',x=>lf.push(x.detail.config));
    check('launcher: the HA editor is the launcher, no tabs and no Classic editor button',!!L1.querySelector('.roc-launch')&&!L1.querySelector('[data-roctab]')&&!L1.querySelector('#roc-classic'));
    check('…Open Studio is the primary button on a configured card, the wizard is secondary',!!L1.querySelector('#roc-studio')&&!!L1.querySelector('#roc-wizard')&&L1.querySelector('.roc-launch button').id==='roc-studio');
    const sum1=(L1.querySelector('[data-roc-summary]')||{}).textContent||'';
    check('…the summary counts rooms and sections',sum1==='2 rooms · 1 section',sum1);
    check('…the legacy edit-mode switch shows only while test_mode is on',!!L1.querySelector('#roc-l-tm'));
    const hp=L1.querySelector('#roc-l-haptic');hp.checked=false;hp.dispatchEvent(new w.Event('change'));
    check('…unticking Haptic feedback fires config-changed with haptic: false',lf.length===1&&lf[0].haptic===false&&lf[0].rooms.length===2,J(lf));
    hp.checked=true;hp.dispatchEvent(new w.Event('change'));
    check('…ticking it again removes the key',lf.length===2&&!('haptic' in lf[1]));
    const tm=L1.querySelector('#roc-l-tm');tm.checked=false;tm.dispatchEvent(new w.Event('change'));
    check('…switching edit mode off drops test_mode and the switch goes away',lf.length===3&&!('test_mode' in lf[2])&&!L1.querySelector('#roc-l-tm'));
    L1.querySelector('#roc-studio').click();await wait(120);
    check('…Open Studio opens the studio for this editor',dialogs().length===1&&dialogs()[0].hasAttribute('open'));
    const SLi=await C._rocStudio.open({from:'editor',editor:L1,hass});await wait(60);
    SLi.requestClose();if(layerBtn(SLi,'discard'))layerBtn(SLi,'discard').click();await wait(40);
    check('…closing the studio leaves the launcher in place',!!L1.querySelector('.roc-launch')&&dialogs().length===0);
    const L3=d.createElement('room-overlay-card-editor');L3.setConfig({type:'custom:room-overlay-card',base_image:'/local/room.webp'});L3.hass=hass;d.body.appendChild(L3);await wait(20);
    check('a new, empty card: the wizard is the primary button and the summary says so',L3.querySelector('.roc-launch button').id==='roc-wizard'&&/nothing configured yet/.test(L3.querySelector('[data-roc-summary]').textContent));
    const L5=d.createElement('room-overlay-card-editor');L5.setConfig(Object.assign(multi(),{rooms:[{id:'o',overview:true},{id:'f',floorplan:{rooms:[]}},{id:'a',name:'A',base_image:IMG}]}));L5.hass=hass;d.body.appendChild(L5);await wait(20);
    const sum5=L5.querySelector('[data-roc-summary]').textContent;
    check('…the summary counts the overview and floor plan pages apart from the rooms',sum5==='1 room · overview page · 1 floor plan page',sum5);
    [L1,L3,L5].forEach(x=>x.remove());
  }

  // ---- 7.0.1: a room's id changed in the Room form — what points at the room follows ----------
  {const cfg={type:'custom:room-overlay-card',layout:{},rooms:[
      {id:'ov',overview:{grid:{rooms:['kitchen','hall']}}},
      {id:'plan',floorplan:{rooms:[{room:'kitchen',polygon:[[0,0],[3,0],[3,3],[0,3]]},{room:'hall',polygon:[[3,0],[5,0],[5,3],[3,3]]}]}},
      {id:'kitchen',name:'Kitchen',base_image:IMG+'k',elements:[{id:'e',top:'1%',left:'1%',width:'9%',height:'9%',card:{type:'custom:x-card',tap_action:{action:'switch-room',room:'kitchen'}}}]},
      {id:'hall',name:'Hall',base_image:IMG+'h',icons:[{id:'i',icon:'mdi:x',top:'1%',left:'1%',tap_action:{action:'switch-room',room:'Kitchen'},hold_action:{action:'switch-room',room:'hall'}}]}]};
    const S7=await C._rocStudio.open({config:clone(cfg),hass});
    S7._setRoom(2,false,'x');S7.sel=null;S7.cardSel=null;S7._renderChrome();await wait(60);
    const idInp=[...S7._propsPane.querySelectorAll('input')].find(i=>i.value==='kitchen');
    check('7.0.1: the Room form has the id field',!!idInp);
    if(idInp){idInp.value='kuchyn';idInp.dispatchEvent(new w.Event('change',{bubbles:true}));await wait(60);}
    const W7=S7.work;
    check('7.0.1: room id kitchen → kuchyn: the overview grid, the floor plan binding and switch-room follow',
      W7.rooms[2].id==='kuchyn'&&J(W7.rooms[0].overview.grid.rooms)==='["kuchyn","hall"]'&&W7.rooms[1].floorplan.rooms[0].room==='kuchyn'&&W7.rooms[3].icons[0].tap_action.room==='kuchyn',J([W7.rooms[0].overview.grid.rooms,W7.rooms[1].floorplan.rooms.map(r=>r.room),W7.rooms[3].icons[0].tap_action]));
    check('7.0.1: …other rooms\' references and embedded cards are left alone',W7.rooms[1].floorplan.rooms[1].room==='hall'&&W7.rooms[3].icons[0].hold_action.room==='hall'&&W7.rooms[2].elements[0].card.tap_action.room==='kitchen');
    S7.undo();
    check('7.0.1: …and it is one undo step',J(S7.work)===J(S7.I.migrate(clone(cfg))));
    S7._propsSet({kind:'room'},function(it){it.id='hall';},'id');
    check('7.0.1: a room id that is taken is made unique',S7.work.rooms[2].id!=='hall'&&/^hall_/.test(S7.work.rooms[2].id)&&S7.work.rooms[0].overview.grid.rooms[0]===S7.work.rooms[2].id,S7.work.rooms[2].id);
    S7.close();
  }

  // ---- 7.0.2: Ctrl+S with a field still being typed in; rename scopes; the config check's lint ----
  {const LY8={rows:['auto','1fr'],columns:['100%'],place:{nav:{row:1},image:{row:2}}};
    const cfg={type:'custom:room-overlay-card',layout:{landscape:LY8},sections:[{id:'s1',title:'S',tiles:[{entity:'switch.a',name:'A'}]}],rooms:[
      {id:'ov',overview:{dock:{sections:['s1']}}},
      {id:'plan',floorplan:{attention_sections:['s1'],rooms:[{room:'a',polygon:[[0,0],[3,0],[3,3],[0,3]]}]}},
      {id:'a',name:'A',base_image:IMG+'a',groups:[{id:'panel'}],icons:[{id:'i',icon:'mdi:x',top:'1%',left:'1%',group:'panel',tap_action:{action:'toggle-group',group:'panel'},hold_action:{action:'open-section',section:'s1'}}]},
      {id:'b',name:'B',base_image:IMG+'b',groups:[{id:'panel'}],icons:[{id:'j',icon:'mdi:y',top:'1%',left:'1%',group:'panel',tap_action:{action:'toggle-group',group:'panel'}}]}]};
    const S8=await C._rocStudio.open({config:clone(cfg),hass});
    S8._setRoom(2,false,'x');await wait(40);
    check('7.0.2: a clean config has no lint findings',S8._validate().length===0,J(S8._validate()));
    S8._propsRename({kind:'element',type:'group',id:'panel'},'panel_a');
    let W8=S8.work;
    check('7.0.2: renaming a group moves its own room\'s references',W8.rooms[2].groups[0].id==='panel_a'&&W8.rooms[2].icons[0].group==='panel_a'&&W8.rooms[2].icons[0].tap_action.group==='panel_a');
    check('7.0.2: …and leaves another room\'s group of the same name alone',W8.rooms[3].groups[0].id==='panel'&&W8.rooms[3].icons[0].group==='panel'&&W8.rooms[3].icons[0].tap_action.group==='panel');
    S8._propsRename({kind:'section',idx:0},'laundry');W8=S8.work;
    check('7.0.2: renaming a section also follows into the floor plan\'s attention_sections',W8.sections[0].id==='laundry'&&W8.rooms[0].overview.dock.sections[0]==='laundry'&&W8.rooms[1].floorplan.attention_sections[0]==='laundry'&&W8.rooms[2].icons[0].hold_action.section==='laundry',J([W8.rooms[0].overview.dock.sections,W8.rooms[1].floorplan.attention_sections]));
    // Ctrl+S while a Properties field holds text that was not committed yet
    S8._select('icon','i','outline');await wait(60);
    const f8=[...S8._propsPane.querySelectorAll('input')].find(x=>x.value==='mdi:x');
    check('7.0.2: the icon form shows its icon field',!!f8);
    if(f8){f8.focus();f8.value='mdi:typed';f8.dispatchEvent(new w.Event('input',{bubbles:true}));
      S8._dlg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'s',ctrlKey:true,bubbles:true,cancelable:true,composed:true}));await wait(60);
      check('7.0.2: Ctrl+S commits the field being typed in before it saves',S8.work.rooms[2].icons[0].icon==='mdi:typed'&&/mdi:typed/.test(S8._yamlText()));}
    S8.close();
    // lint: references that point at nothing, things without a region
    const LYi={rows:['1fr'],columns:['100%'],place:{image:{row:1}}};
    const bad={type:'custom:room-overlay-card',layout:{landscape:LYi,portrait:LYi},sections:[{id:'s1',title:'S'}],rooms:[
      {id:'ov',overview:{grid:{rooms:['a','gone']},dock:{sections:['nope']}}},
      {id:'a',base_image:IMG+'a',light_controls:{entities:['light.x']},icons:[{id:'i',icon:'mdi:x',top:'1%',left:'1%',section:'ghost',tap_action:{action:'switch-room',room:'nowhere'},hold_action:{action:'open-section',section:'s1'}}]},
      {id:'b',base_image:IMG+'b'}]};
    const S9=await C._rocStudio.open({config:clone(bad),hass});
    const F9=S9._validate().map(x=>x.path);
    check('7.0.2: the config check reports dangling room / section references and things without a layout region',
      ['rooms[1].icons[0].tap_action.room','rooms[1].icons[0].section','rooms[0].overview.grid.rooms[1]','rooms[0].overview.dock.sections[0]','layout'].every(p=>F9.includes(p))&&F9.filter(p=>p==='layout').length===2&&!F9.includes('rooms[1].icons[0].hold_action.section')&&!F9.includes('rooms[0].overview.grid.rooms[0]'),J(F9));
    S9.close();
  }

  // ---- 7.6.0: what only the classic editor had — rooms, the overview page, room order, the
  // layout and dashboard keys, this device's presence sensor, the section recipes ----------------
  {
    const one={type:'custom:room-overlay-card',base_image:IMG,aspect_ratio:'16/9',icons:[{id:'i1',icon:'mdi:x',top:'1%',left:'1%'}]};
    const S1=await C._rocStudio.open({config:clone(one),hass});await wait(40);
    const w0=J(S1.work); // as opened (the old layout keys already migrated in memory)
    const addBtn=S1._olRooms.querySelector('[data-act="add-room"]');
    check('7.6.0: a single-room card offers "+ Room" in the outline',!!addBtn&&!S1._olRooms.querySelector('[data-act="add-ov"]'));
    addBtn.click();await wait(40);
    const r=S1.work.rooms;
    check('…which turns it into a card with rooms: what it showed is room 1, the new one room 2',Array.isArray(r)&&r.length===2&&r[0].base_image===IMG&&Array.isArray(r[0].icons)&&r[0].icons[0].id==='i1'&&!S1.work.icons&&S1.work.aspect_ratio==='16/9'&&r[1].id==='room_2'&&S1.roomIdx===1,J(S1.work));
    S1._olRooms.querySelector('[data-act="add-room"]').click();await wait(20);
    check('…another "+ Room" adds room 3',S1.work.rooms.length===3&&S1.work.rooms[2].id==='room_3');
    S1._olRooms.querySelector('[data-act="add-ov"]').click();await wait(20);
    check('…"+ Overview page" puts one first, and is offered only once',S1.work.rooms[0].overview===true&&S1.roomIdx===0&&!S1._olRooms.querySelector('[data-act="add-ov"]'));
    S1.moveRoom(3,-1);await wait(20);
    check('…a room moves up and the studio follows it',S1.work.rooms.map(x=>x.id).join()==='overview,room_1,room_3,room_2'&&S1.roomIdx===2);
    S1._setRoom(2,false,'toolbar');await wait(20);
    check('…the outline row has ↑ and ↓ for it',!!S1._olRooms.querySelector('[data-act="room-up"]')&&!!S1._olRooms.querySelector('[data-act="room-down"]'));
    check('8.0.0: the room\'s actions sit on a line of their own under its name (the name no longer wraps)',!!S1._olRooms.querySelector('.ol-ra [data-act="room-up"]')&&!S1._olRooms.querySelector('.ol-row [data-act="room-up"]'));
    S1.undo();S1.undo();S1.undo();S1.undo();
    check('…all of it undoes',J(S1.work)===w0,J(S1.work).slice(0,300));
    S1.close();
    // Card settings: the layout group and the dashboard keys
    const S2=await C._rocStudio.open({config:Object.assign(multi(),{layout:{landscape:{rows:[100],place:{image:{row:1}}}},card_mod:{style:'x'}}),hass});await wait(40);
    const P=S2._propsPane,grp=k=>P.querySelector('.pf-field[data-key="'+k+'"]');
    S2.selectCard('layout');S2._propsOpen.add('frame');S2._syncProps(true);
    check('7.7.0: Layout has the layout (rows, regions per orientation) and the image frame',!!grp('layout')&&!!grp('lock_aspect'));
    S2.selectCard('ha');S2._syncProps(true);
    check('…Dashboard & advanced the dashboard keys',!!grp('card_mod')&&!!grp('card_id')&&!!grp('grid_options')&&!!grp('view_layout'));
    check('…the legacy Edit mode only while the card has it',!!grp('test_mode'));
    S2.close();
    // this device's presence sensor (browser_mod)
    w.browser_mod={browserID:'tablet-hall'};
    const S3=await C._rocStudio.open({config:Object.assign(multi(),{room_entity:'sensor.bermuda_a'}),hass});await wait(40);
    S3.selectCard('behaviour');S3._propsOpen.add('presence');S3._syncProps(true);
    const bm=S3._propsPane.querySelector('.pf-field[data-key="_bm"]');
    check('7.6.0: with browser_mod Behaviour says which presence sensor this device follows',!!bm&&/tablet-hall/.test(bm.textContent));
    const bmIn=bm&&bm.querySelector('input');
    if(bmIn){bmIn.value='sensor.bermuda_hall';bmIn.dispatchEvent(new w.Event('change',{bubbles:true}));}
    await wait(20);
    check('…mapping it writes room_entity.by_browser and keeps the default',J(S3.work.room_entity)===J({default:'sensor.bermuda_a',by_browser:{'tablet-hall':'sensor.bermuda_hall'}}),J(S3.work.room_entity));
    check('8.7.2: …an exception that is set is shown unfolded',!!S3._propsPane.querySelector('details.pf-bm[open]'));
    S3.close();delete w.browser_mod;
    // 8.8.0: a status row's chart, only where a row can have one
    {
      const S6=await C._rocStudio.open({config:{type:'custom:room-overlay-card',card_id:'ch',rooms:[{id:'o',name:'O',overview:{status:{rows:[{type:'tariff',entity:'switch.hdo'},'battery']}}},{id:'a',name:'A',base_image:IMG+'a'}]},hass});await wait(40);
      S6._setRoom(0,false,'outline');S6.selectCard('ovpage');S6._propsOpen.add('ov_status');S6._syncProps(true);await wait(20);
      const F=S6._propsPane,ks=i=>{const d=[...F.querySelectorAll('details[data-nest]')].filter(x=>/rows/.test(x.getAttribute('data-nest')))[i];return d?[...d.querySelectorAll('.pf-field[data-key]')].map(x=>x.getAttribute('data-key')):[];};
      const all=[...F.querySelectorAll('.pf-field[data-key]')].map(x=>x.getAttribute('data-key'));
      check('8.8.0: a tariff row offers its chart and today\'s switching times, a battery row does not',all.filter(k=>k==='chart').length===1&&all.includes('schedule')&&!all.includes('overdue_days'),all.join());
      S6.close();
    }
    // 8.7.2: whose position is whose — a row for each Home Assistant user
    {
      let asked=0;
      const h2=Object.assign({},hass,{user:{name:'Eva',is_admin:true},callWS(m){if(m.type!=='config/auth/list')return Promise.reject(new Error('x'));asked++;
        return Promise.resolve([{name:'Eva',is_active:true},{name:'Wall tablet',is_active:true},{name:'Supervisor',system_generated:true,is_active:true},{name:'Old',is_active:false}]);}});
      const S4=await C._rocStudio.open({config:Object.assign(multi(),{room_entity:{default:'sensor.eva_area',by_user:{'wall TABLET':'sensor.wall_area',Gone:'sensor.gone'}}}),hass:h2});await wait(40);
      S4.selectCard('behaviour');S4._propsOpen.add('presence');S4._syncProps(true);await wait(20);
      const rows=()=>[...S4._propsPane.querySelectorAll('.pf-field[data-key="_users"] [data-user]')],set=(n,v)=>{const i=rows().find(x=>x.dataset.user===n).querySelector('input');i.value=v;i.dispatchEvent(new w.Event('change',{bubbles:true}));};
      check('8.7.2: Behaviour lists the users: yourself first, no system or inactive ones, a name only the config knows last',rows().map(x=>x.dataset.user).join()==='Eva,Wall tablet,Gone'&&asked===1,rows().map(x=>x.dataset.user).join()+' '+asked);
      check('…a user is found whatever the case, an unknown one gets a warning',rows()[1].querySelector('input').value==='sensor.wall_area'&&!!rows()[2].querySelector('.warn')&&!rows()[1].querySelector(':scope > .warn'));
      check('…without browser_mod there is nothing about devices',!S4._propsPane.querySelector('details.pf-bm'));
      set('Eva','sensor.eva_area');await wait(20);set('Wall tablet','sensor.hall');await wait(20);set('Gone','');await wait(20);
      check('…it writes room_entity.by_user under the name already there',J(S4.work.room_entity)===J({default:'sensor.eva_area',by_user:{'wall TABLET':'sensor.hall',Eva:'sensor.eva_area'}}),J(S4.work.room_entity));
      set('Eva','');await wait(20);set('Wall tablet','');await wait(20);
      check('…with nobody left it is the plain entity again',S4.work.room_entity==='sensor.eva_area',J(S4.work.room_entity));
      S4.close();
      const S5=await C._rocStudio.open({config:multi(),hass});await wait(40);
      S5.selectCard('behaviour');S5._propsOpen.add('presence');S5._syncProps(true);
      check('…a user who may not list the others still gets a row',S5._propsPane.querySelectorAll('[data-user="x"]').length===1);
      S5.close();
    }
  }

  // ---- 7.7.0: one place per thing — the outline in four places, colours by function, the
  // inspector's path / description / reach, the element groups, a click around the image, Czech
  {
    const cfg=Object.assign(multi(),{light_controls:{entities:['light.x']},heating:{step:0.5},sections:[{id:'media',title:'Media'}],
      rooms:[{id:'ov',name:'Home',overview:true},
        {id:'a',name:'Bedroom',base_image:IMG+'a',zones:[{id:'z1',top:'10%',left:'10%',width:'20%',height:'20%'}],
          blinds:[{id:'bl',top:'10%',left:'60%',width:'10%',height:'30%',entity:'cover.blind',blind_type:'roller',top_offset:2,control:true}],
          labels:[{id:'t1',top:'5%',left:'5%',entity:'light.x',color:'red',font_size:'14px'}],glows:[{id:'g1',top:'50%',left:'50%',entity:'light.x'}]},
        {id:'b',name:'Kitchen',base_image:IMG+'b',light_controls:{entities:['light.x']}}]});
    const S=await C._rocStudio.open({config:clone(cfg),hass});await wait(60);
    S._setRoom(1,false,'outline');await wait(30);
    const heads=[...S._outline.querySelectorAll('.ol-h')].map(h=>h.textContent);
    check('7.7.0: the outline in four places: pages, on the image, around it, the whole card',heads.join('|')==='Pages|Bedroom · on the image|Around the image|Whole card',heads.join('|'));
    const row=sel=>S._outline.querySelector(sel);
    check('…colour by what a thing does: zones and blinds control, labels information, glows atmosphere',row('.ol-kind[data-kind="zone"]').classList.contains('fn-ctl')&&row('.ol-kind[data-kind="blind"]').classList.contains('fn-ctl')&&row('.ol-kind[data-kind="label"]').classList.contains('fn-info')&&row('.ol-kind[data-kind="glow"]').classList.contains('fn-mood'));
    check('…the pages are navigation, heating its own colour, the technical rows grey',row('[data-room="1"]').classList.contains('fn-nav')&&row('[data-card="heating"]').classList.contains('fn-heat')&&row('[data-card="layout"]').classList.contains('fn-tech'));
    check('…around the image: the light pills (inherited), the cards, the room in the strip, its tile on the overview',['lights','cards','strip','tile'].every(k=>!!S._olAround.querySelector('[data-card="'+k+'"]'))&&!!S._olAround.querySelector('[data-card="lights"] .tag'));
    // the inspector: path, colour, description, reach
    S._select('blind','bl','outline');await wait(20);
    const pn=S._propsPane,root=()=>pn.firstChild;
    check('…an element: the path to it, in the colour of what it does',[...pn.querySelectorAll('.pf-crumb span')].map(x=>x.textContent).join('>')==='Bedroom>On the image>Control'&&root().classList.contains('fn-ctl'));
    check('…one sentence what it is, and that a change is this room\'s only',/Draws a blind/.test(pn.querySelector('.pf-desc').textContent)&&!!pn.querySelector('.pf-scope.sc-room'));
    const secs=()=>[...pn.querySelectorAll('.pf-sec')].map(x=>x.dataset.sec);
    check('…its keys in the same groups as every element: what drives it, look, control, position, actions, visibility, links, calibration, YAML',secs().join()==='shows,look,control,position,actions,visibility,links,calib,advanced',secs().join());
    const inSec=(sec,k)=>!!pn.querySelector('.pf-sec[data-sec="'+sec+'"] .pf-field[data-key="'+k+'"]');
    check('…entity drives it, blind_type is look, control beside the image, top_offset calibration (rare, dashed)',inSec('shows','entity')&&inSec('look','blind_type')&&inSec('control','control')&&inSec('calib','top_offset')&&pn.querySelector('.pf-sec[data-sec="calib"]').classList.contains('rare'));
    S._select('label','t1','outline');await wait(20);
    check('…a label: the text and its value drive it, the colour and the font are its look',inSec('shows','entity')&&inSec('look','color')&&inSec('look','font_size')&&!inSec('shows','color'));
    check('…every group has its icon',[...pn.querySelectorAll('.pf-sec>summary')].every(x=>!!x.querySelector('ha-icon')));
    // room parts and card parts
    S.selectCard('image');await wait(10);
    check('Weather & filters: the photo by state, the weather, the filters, the tap on the photo',['base_image_conditions','weather_overlay','filter_conditions','tap_action'].every(k=>!!pn.querySelector('.pf-field[data-key="'+k+'"]'))&&!pn.querySelector('.pf-field[data-key="name"]'));
    S.selectCard('strip');S._propsOpen.add('strip');S._syncProps(true);
    check('In the room strip: hidden, the mini, the chips',!!pn.querySelector('.pf-field[data-key="nav_hidden"]')&&!!pn.querySelector('.pf-field[data-key="chips"]'));
    S.selectCard('tile');await wait(10);
    change(pn.querySelector('.pf-field[data-key="name"] input'),'Sleep');
    check('Tile on the overview: its own form, writes overview_tile of this room',J(S.work.rooms[1].overview_tile)===J({name:'Sleep'}));
    S.selectCard('heating');S._propsOpen.add('hc_quick');S._syncProps(true);
    check('Heating: its own row and form, grouped (rooms, quick setting, quick mode, house panel, administration, strategy)',secs().join()==='hc_rooms,hc_quick,hc_simple,hc_house,hc_admin,hc_strategy'&&!!pn.querySelector('.pf-scope.sc-card'),secs().join());
    change(pn.querySelector('.pf-field[data-key="step"] input'),'1');
    check('…writes inside heating:',S.work.heating.step===1);
    S.deselect();await wait(10);
    check('a room with nothing selected: its name, area and photo',!!pn.querySelector('.pf-field[data-key="name"]')&&!!pn.querySelector('.pf-field[data-key="base_image"]')&&!pn.querySelector('.pf-field[data-key="tap_action"]'));
    // the overview page lists its parts instead of an image
    S._setRoom(0,false,'outline');await wait(20);
    check('the overview page lists its parts (tiles, weather and home, header, side cards, dock, look); nothing on an image',[...S._olImgH.querySelectorAll('[data-card^="ovpage:"]')].length===6&&S._olList.style.display==='none'&&S._olAround.style.display==='none');
    // a click around the image opens its settings (Arrange)
    S._setRoom(1,false,'outline');S._setMode('arrange');await wait(40);
    const sr=S._card.shadowRoot,clickIn=el=>{el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,composed:true,cancelable:true}));};
    const lreg=sr.querySelector('.roc-reg[data-reg="lights"]');
    if(lreg){clickIn(lreg);await wait(10);}
    check('7.7.0: a click on the light pills on the canvas opens their settings',!!lreg&&S.cardSel&&S.cardSel.kind==='lights');
    const nreg=sr.querySelector('.roc-reg[data-reg="nav"]');
    if(nreg){clickIn(nreg);await wait(10);}
    check('…a click on the room strip (not on a room) opens the strip',!!nreg&&S.cardSel&&S.cardSel.kind==='nav');
    check('…what is around the image shows it can be clicked',/data-reg="lights"\]:hover/.test(S._card._rocExtraCss||''));
    // a long list folds
    const many=clone(cfg);many.rooms[1].zones=Array.from({length:12},(_,i)=>({id:'z'+i,top:'1%',left:'1%',width:'1%',height:'1%'}));
    S._commit(many,'test');S.deselect();await wait(20);
    check('a long element list folds by kind; a click unfolds it',!S._olList.querySelector('.ol-el[data-type="zone"]')&&(row('.ol-kind[data-kind="zone"]').click(),!!S._olList.querySelector('.ol-el[data-type="zone"]')));
    S.close();
    // Czech
    const hcs=Object.assign({},hass,{language:'cs'});
    const T=await C._rocStudio.open({config:clone(cfg),hass:hcs});await wait(40);
    T._setRoom(1,false,'outline');T._select('blind','bl','outline');await wait(20);
    const tp=T._propsPane;
    check('7.7.0: Czech: the outline, the groups and the fields',[...T._outline.querySelectorAll('.ol-h')].map(h=>h.textContent).join('|')==='Stránky|Bedroom · na obrázku|Kolem obrázku|Celá karta'&&tp.querySelector('.pf-sec[data-sec="shows"] summary').textContent.indexOf('Čím se řídí')>=0&&tp.querySelector('.pf-field[data-key="entity"] .pf-l').textContent==='Entita');
    check('…a field\'s hint under it',/current_position/.test((tp.querySelector('.pf-field[data-key="attribute"] .pf-hint')||{}).textContent||''));
    T.close();
    // the Czech table has every English string (a key missing there would show English)
    const en=C._rocStudio.strings&&C._rocStudio.strings.en,cs=C._rocStudio.strings&&C._rocStudio.strings.cs;
    const missing=en&&cs?Object.keys(en).filter(k=>!(k in cs)):['(strings not exposed)'];
    check('7.7.0: every studio string has a Czech one',!missing.length,missing.join());
  }

    // 8.0.0-beta.2: the heating strategy sets itself up — its own studio, a Home Assistant that records the calls
    {
      const sc=[],hs2={states:{'climate.bed':{state:'heat',attributes:{friendly_name:'Bed'}}},language:'en',user:{name:'x',is_admin:true},
        callApi(m,p,b){sc.push(['api',p,b]);if(p==='config/config_entries/flow')return Promise.resolve({type:'form',flow_id:'f1',step_id:'user'});
          hs2.states['calendar.heating_journal']={state:'off',attributes:{friendly_name:b&&b.calendar_name}};return Promise.resolve({type:'create_entry',result:{entry_id:'e1'}});},
        callWS(m){sc.push(['ws',m.type,m]);if(m.type==='input_number/create'){const id=m.unit_of_measurement==='l/min'?'bed_flow':'heater_flow_temperature';hs2.states['input_number.'+id]={state:'0',attributes:{friendly_name:m.name}};return Promise.resolve({id:id});}return Promise.reject({code:'not_found'});},
        callService(d,sv,data){sc.push([d,sv,data]);if(d==='input_number'&&sv==='set_value')hs2.states[data.entity_id].state=String(data.value);return Promise.resolve();}};
      const S5=await C._rocStudio.open({config:{type:'custom:room-overlay-card',base_image:IMG+'a',heating:{rooms:[{climate:'climate.bed'}]}},hass:hs2});await wait(60);
      S5._pollHass=()=>{};S5.setHass(hs2); // the editor of an earlier test is still in the page; keep this Home Assistant
      S5.selectCard('heating');S5._propsOpen.add('hc_strategy');S5._syncProps(true);await wait(10);
      const p5=S5._propsPane,stb=p5.querySelector('.pf-sec[data-sec="hc_strategy"] [data-act="st-setup"]');
      check('8.0.0: Heating › Strategy offers one button that sets the strategy up',!!stb&&/flow temperature right/.test(p5.querySelector('.pf-strat').textContent));
      const lb=p5.querySelector('.pf-field[data-key="lower_below"] input');
      check('8.0.0-beta.3: an empty number field shows the value it falls back to (60 · default)',!!lb&&lb.value===''&&lb.placeholder==='60 · default',lb&&lb.placeholder);
      stb.click();await wait(10);
      const lay=S5._app.querySelector('.layer:last-of-type');
      check('…it asks only for the flow temperature now (or the heater\'s own entity)',!!lay&&!!lay.querySelector('[data-st="flow"]')&&!!lay.querySelector('[data-act="st-create"]'));
      lay.querySelector('[data-st="flow"]').value='35';lay.querySelector('[data-act="st-create"]').click();await wait(400);
      const flowCall=sc.find(c=>c[0]==='api'&&c[1]==='config/config_entries/flow'),calStep=sc.find(c=>c[0]==='api'&&c[1]==='config/config_entries/flow/f1');
      const inCreate=sc.find(c=>c[1]==='input_number/create'),setV=sc.find(c=>c[0]==='input_number'&&c[1]==='set_value'),ev=sc.find(c=>c[0]==='calendar'&&c[1]==='create_event');
      check('…creates the journal calendar through Local Calendar\'s config flow, named in the user\'s language',!!flowCall&&flowCall[2].handler==='local_calendar'&&!!calStep&&calStep[2].calendar_name==='Heating journal');
      check('…creates the flow helper (20–60 °C, step 0.5, box) and sets it to 35',!!inCreate&&inCreate[2].min===20&&inCreate[2].max===60&&inCreate[2].step===0.5&&inCreate[2].mode==='box'&&!!setV&&setV[2].value===35&&setV[2].entity_id==='input_number.heater_flow_temperature');
      check('…writes the baseline into the journal',!!ev&&ev[2].entity_id==='calendar.heating_journal'&&ev[2].description==='roc-heating:{"v":1,"type":"heater","flow":35,"baseline":true}'&&/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(ev[2].start_date_time));
      check('…and fills heating.strategy; the dialog closes',J(S5.work.heating.strategy)===J({journal:'calendar.heating_journal',flow:'input_number.heater_flow_temperature'})&&!S5._app.querySelector('.layer [data-act="st-create"]'),J(S5.work.heating.strategy));
      S5._syncProps(true);await wait(10);
      check('…afterwards the section says it is set up, with a button for the flowmeters',/Set up: journal calendar\.heating_journal/.test(S5._propsPane.querySelector('.pf-strat').textContent)&&/Flowmeters/.test(S5._propsPane.querySelector('[data-act="st-setup"]').textContent));
      // 8.0.0-beta.3: flowmeters — a helper (l/min) per loop ticked, its reading as the baseline
      sc.length=0;S5._propsPane.querySelector('[data-act="st-setup"]').click();await wait(10);
      const lf=S5._app.querySelector('.layer:last-of-type');
      check('8.0.0-beta.3: the dialog lists the heating rooms with a flowmeter tick and a reading',!!lf.querySelector('[data-st-fm="climate.bed"]')&&!!lf.querySelector('[data-st-fmv="climate.bed"]')&&lf.querySelector('[data-st="flow"]').value==='35');
      const fv=lf.querySelector('[data-st-fmv="climate.bed"]');fv.value='1.6';fv.dispatchEvent(new w.Event('input',{bubbles:true}));
      check('…typing a reading ticks the loop',lf.querySelector('[data-st-fm="climate.bed"]').checked===true);
      lf.querySelector('[data-act="st-create"]').click();await wait(400);
      const fmc=sc.find(c=>c[1]==='input_number/create'),fms=sc.find(c=>c[0]==='input_number'&&c[2].entity_id==='input_number.bed_flow'),fme=sc.find(c=>c[0]==='calendar'&&/manifold/.test(c[2].description));
      check('…creates "Bed – flow" (l/min), sets 1.6, writes the manifold baseline; the heater and the journal are not created again',!!fmc&&fmc[2].name==='Bed – flow'&&fmc[2].unit_of_measurement==='l/min'&&!!fms&&fms[2].value===1.6
        &&!!fme&&fme[2].description==='roc-heating:{"v":1,"type":"manifold","room":"climate.bed","flow_lmin":1.6,"baseline":true}'&&!sc.some(c=>c[0]==='api')&&sc.filter(c=>c[1]==='input_number/create').length===1);
      check('…and the loop\'s flowmeter goes into heating.strategy.rooms',J(S5.work.heating.strategy.rooms)===J([{climate:'climate.bed',flowmeter:'input_number.bed_flow'}]),J(S5.work.heating.strategy.rooms));
      // run again on a card without the keys: what exists is found by name, nothing is created twice
      sc.length=0;S5._commit(Object.assign(clone(S5.work),{heating:{rooms:[{climate:'climate.bed'}]}}),'test');S5.selectCard('heating');S5._propsOpen.add('hc_strategy');S5._syncProps(true);await wait(10);
      S5._propsPane.querySelector('[data-act="st-setup"]').click();await wait(10);
      const lay2=S5._app.querySelector('.layer:last-of-type');lay2.querySelector('[data-st="flow"]').value='36';
      const ei=lay2.querySelector('[data-key="_energy"] input'),fi=lay2.querySelector('[data-key="_forecast"] input');
      check('8.0.0-beta.4: the dialog asks for the heater\'s energy and a forecast (for the Analysis tab)',!!ei&&!!fi);
      if(ei){ei.value='sensor.kotel';ei.dispatchEvent(new w.Event('change'));}if(fi){fi.value='weather.home';fi.dispatchEvent(new w.Event('change'));}
      lay2.querySelector('[data-act="st-create"]').click();await wait(400);
      check('…a second run reuses the calendar and the helper (no flow, no create) and only sets the value',!sc.some(c=>c[0]==='api'||c[1]==='input_number/create')&&sc.some(c=>c[0]==='input_number'&&c[2].value===36)
        &&S5.work.heating.strategy.journal==='calendar.heating_journal'&&S5.work.heating.strategy.flow==='input_number.heater_flow_temperature');
      check('…the energy sensor and the forecast go into heating.strategy',S5.work.heating.strategy.energy==='sensor.kotel'&&S5.work.heating.strategy.forecast==='weather.home',J(S5.work.heating.strategy));
      S5.close();
    }
  // ---- 8.0.0: every embedded card in its own visual editor -----------------------------------
  {
    // a fake <home-assistant> (the dialog is mounted in its shadow root, for HA's Lit context) and
    // a fake <hui-root> whose lovelace.config the editors get (LovelaceConfig, as HA passes it)
    const haEl=d.createElement('home-assistant');haEl.attachShadow({mode:'open'});haEl.hass=hass;d.body.appendChild(haEl);
    const llCfg={views:[{cards:[]}]};
    const hr=d.createElement('hui-root');hr.lovelace={config:llCfg,mode:'storage'};d.body.appendChild(hr);
    const edCfgs=[];let lastEd=null;
    class FakeTickEd extends w.HTMLElement{setConfig(c){edCfgs.push(clone(c));this._c=c;lastEd=this;}}
    w.customElements.define('fake-tick-card-editor',FakeTickEd);
    class FakeTick extends w.HTMLElement{static getConfigElement(){return d.createElement('fake-tick-card-editor');}setConfig(){}}
    w.customElements.define('fake-tick-card',FakeTick);
    class FakePlain extends w.HTMLElement{setConfig(){}}
    w.customElements.define('fake-plain-card',FakePlain);
    class FakeStackEd extends w.HTMLElement{setConfig(c){this._c=c;}}
    w.customElements.define('fake-stack-editor',FakeStackEd);
    class FakeStack extends w.HTMLElement{static getConfigElement(){return d.createElement('fake-stack-editor');}setConfig(){}}
    w.customElements.define('hui-vertical-stack-card',FakeStack);
    let picker=null;
    class FakePicker extends w.HTMLElement{connectedCallback(){picker=this;}}
    w.customElements.define('hui-card-picker',FakePicker);
    w.loadCardHelpers=()=>Promise.resolve({createCardElement:c=>{const e=d.createElement('div');e.dataset.preview=c.type;return e;}});
    const TICK={type:'custom:fake-tick-card',speed:1};
    const POP={condition:{entity:'light.x',state:'on'},then:{action:'browser-mod-popup',title:'TV',size:'normal',
      content:{type:'vertical-stack',cards:[{type:'custom:fake-tick-card',name:'Remote'},{type:'custom:fake-plain-card'},{type:'custom:fake-tick-card',name:'Timer'}]}},else:{action:'none'}};
    const NC=()=>({type:'custom:room-overlay-card',card_id:'nc',test_mode:true,
      nav:{style:'tabs',cards:[{card:clone(TICK),media:'landscape'},{type:'custom:fake-tick-card',speed:5,height:'40px'}]},
      rooms:[{id:'a',name:'A',base_image:IMG+'a',
        elements:[{id:'win',top:'10%',left:'10%',width:'20%',height:'20%',card:{type:'custom:fake-plain-card'}},
          {id:'win2',top:'40%',left:'10%',width:'20%',height:'20%',card:{type:'custom:fake-tick-card',speed:3}},
          {id:'stk',top:'40%',left:'40%',width:'20%',height:'20%',card:{type:'vertical-stack',cards:[{type:'custom:fake-tick-card',name:'A1'},{type:'custom:fake-plain-card'}]}},
          {id:'empty',top:'70%',left:'40%',width:'20%',height:'20%'}],
        zones:[{id:'tv',top:'1%',left:'1%',width:'9%',height:'9%',tap_action:clone(POP),hold_action:{action:'perform-action',perform_action:'browser_mod.popup',data:{title:'x',content:{type:'custom:fake-tick-card',speed:7}}}},
          {id:'zn',top:'20%',left:'1%',width:'9%',height:'9%'}]},{id:'b',name:'B',base_image:IMG+'b'}]});
    const E12=d.createElement('room-overlay-card-editor');E12.setConfig(NC());E12.hass=hass;d.body.appendChild(E12);
    const S12=await C._rocStudio.open({from:'editor',editor:E12,hass});await wait(80);
    let got=null;haEl.addEventListener('context-request',e=>{got=e;});
    const cb=()=>{};const ce=new w.Event('context-request',{bubbles:true,composed:true});ce.context='hass-x';ce.callback=cb;ce.subscribe=true;
    S12._card.dispatchEvent(ce);
    check('8.0.0: a Lit context request from a card on the studio\'s canvas reaches <home-assistant> (same context, callback, consumer)',!!got&&got.context==='hass-x'&&got.callback===cb&&got.subscribe===true&&got.contextTarget===S12._card);
    const pn=S12._propsPane,f=k=>pn.querySelector('.pf-field[data-key="'+k+'"]');
    const rows=k=>[...f(k).querySelectorAll('.pf-nc-row')];
    const hostNow=()=>haEl.shadowRoot.querySelector('[data-roc-native-card]');
    const dlgNow=()=>hostNow()&&hostNow().shadowRoot.querySelector('dialog');
    const btn=a=>dlgNow().querySelector('[data-act="'+a+'"]');
    const fire=(el,cfg)=>el.dispatchEvent(new w.CustomEvent('config-changed',{detail:{config:cfg},bubbles:true,composed:true}));
    S12.selectCard('nav');S12._propsOpen.add('nav_cards');S12._syncProps(true);
    check('8.0.0: the room strip\'s cards are listed under the field, each with its type and place',rows('cards').length===2&&rows('cards')[0].querySelector('.ty').textContent==='fake-tick-card'&&rows('cards')[1].querySelector('.ix').textContent==='#2',rows('cards').map(x=>x.textContent).join('|'));
    rows('cards')[0].click();await wait(30);
    check('…a click opens a dialog in <home-assistant>\'s shadow root (not on <body> with the studio), open',!!dlgNow()&&dlgNow().hasAttribute('open')&&!d.body.querySelector('[data-roc-native-card]'));
    const ed=lastEd;
    check('…with the card\'s own editor: hass, the dashboard\'s LovelaceConfig, only the card (not our media key)',!!ed&&ed.hass===hass&&ed.lovelace===llCfg&&J(edCfgs[0])===J(TICK),J(edCfgs));
    check('…Apply is disabled until something changes',btn('nc-apply').disabled===true);
    const w0=J(S12.work);
    fire(ed,{type:'custom:fake-tick-card',speed:2});await wait(10);
    check('…a change from the editor: Apply enabled, the editor gets the config back, the studio untouched',btn('nc-apply').disabled===false&&J(edCfgs[edCfgs.length-1])===J({type:'custom:fake-tick-card',speed:2})&&J(S12.work)===w0);
    const nEd=edCfgs.length;fire(ed,{type:'custom:fake-tick-card',speed:2});await wait(10);
    check('…the same config echoed back does not loop',edCfgs.length===nEd);
    dlgNow().dispatchEvent(new w.Event('cancel',{cancelable:true}));
    check('…Esc with unapplied changes keeps the dialog open',!!hostNow());
    await wait(350);
    check('…the preview shows the card as edited',!!hostNow().shadowRoot.querySelector('[data-preview="custom:fake-tick-card"]'));
    btn('nc-apply').click();
    check('…Apply writes only that card back (its media kept), closes the dialog',J(S12.work.nav.cards[0])===J({card:{type:'custom:fake-tick-card',speed:2},media:'landscape'})&&J(S12.work.nav.cards[1])===J(NC().nav.cards[1])&&!hostNow(),J(S12.work.nav.cards));
    S12.undo();
    check('…one undo step',J(S12.work.nav.cards)===J(NC().nav.cards));
    S12._syncProps(true);edCfgs.length=0;rows('cards')[1].click();await wait(30);
    check('…an item that is the card itself: the editor gets it without our height',J(edCfgs[0])===J({type:'custom:fake-tick-card',speed:5}));
    fire(lastEd,{type:'custom:fake-tick-card',speed:6});await wait(5);btn('nc-apply').click();
    check('…and gets it back after Apply',J(S12.work.nav.cards[1])===J({type:'custom:fake-tick-card',speed:6,height:'40px'}),J(S12.work.nav.cards[1]));
    S12._syncProps(true);rows('cards')[0].click();await wait(30);
    fire(lastEd,{type:'custom:fake-tick-card',speed:9});
    const w1=J(S12.work);btn('nc-cancel').click();
    check('…Cancel drops the changes and closes',J(S12.work)===w1&&!hostNow());
    rows('cards')[0].click();await wait(30);dlgNow().dispatchEvent(new w.Event('cancel',{cancelable:true}));
    check('…Esc with nothing changed closes',!hostNow());
    // YAML in the dialog, and back to the visual editor
    rows('cards')[0].click();await wait(30);
    btn('nc-mode').click();
    const ta=()=>dlgNow().querySelector('textarea[data-nc="yaml"]');
    check('…YAML switches the dialog to the card\'s YAML',!!ta()&&/speed: 1/.test(ta().value));
    ta().value='type: custom:fake-tick-card\nspeed: 11\n';ta().dispatchEvent(new w.Event('input'));await wait(300);
    check('…a valid edit is taken (Apply enabled)',btn('nc-apply').disabled===false);
    edCfgs.length=0;btn('nc-mode').click();await wait(30);
    check('…back to the visual editor: rebuilt from the YAML',J(edCfgs[0])===J({type:'custom:fake-tick-card',speed:11}));
    btn('nc-mode').click();ta().value='speed: 3';ta().dispatchEvent(new w.Event('input'));await wait(300);
    check('…YAML without a type is refused (Apply disabled, said why)',btn('nc-apply').disabled===true&&/type/.test(dlgNow().querySelector('.yerr').textContent));
    btn('nc-cancel').click();
    // + Add a card… → Home Assistant's card picker → the card's editor → Apply appends {card: …}
    S12._syncProps(true);
    f('cards').querySelector('[data-act="native-card-add"]').click();await wait(40);
    check('…"Add a card…" opens Home Assistant\'s card picker (given hass and the LovelaceConfig)',!!picker&&dlgNow().contains(picker)&&picker.hass===hass&&picker.lovelace===llCfg&&btn('nc-apply').disabled===true);
    fire(picker,{type:'custom:fake-tick-card',speed:0});await wait(40);
    check('…a picked card opens in its editor; Apply enabled at once (a new card)',!!lastEd&&J(lastEd._c)===J({type:'custom:fake-tick-card',speed:0})&&btn('nc-apply').disabled===false);
    btn('nc-apply').click();
    check('…and is appended to the list as {card: …}',S12.work.nav.cards.length===3&&J(S12.work.nav.cards[2])===J({card:{type:'custom:fake-tick-card',speed:0}}));
    S12.undo();S12._syncProps(true);
    f('cards').querySelector('[data-act="native-card-add"]').click();await wait(40);
    fire(picker,{type:''});await wait(10);
    check('…"Manual" in the picker → YAML to write the card',!!ta()&&btn('nc-apply').disabled===true);
    btn('nc-cancel').click();
    // elements: one card, a card without an editor, a stack and its cards, no card yet
    S12._select('element','win2','outline');S12._propsOpen.add('shows');S12._syncProps(true);
    check('an embedded card\'s `card` field lists it',!!f('card')&&rows('card').length===1&&rows('card')[0].querySelector('.ty').textContent==='fake-tick-card');
    S12._select('element','win','outline');S12._syncProps(true);
    check('…a loaded card without a visual editor is marked so, and opens as YAML in the dialog',rows('card')[0].classList.contains('off')&&/no visual editor/.test(rows('card')[0].textContent));
    rows('card')[0].click();await wait(40);
    check('…(the dialog says why and shows the YAML; no switch to a visual editor it does not have)',!!ta()&&/type: custom:fake-plain-card/.test(ta().value)&&/no visual editor/.test(dlgNow().querySelector('.note').textContent)&&btn('nc-mode').disabled===true);
    ta().value='type: custom:fake-plain-card\ncolor: red\n';ta().dispatchEvent(new w.Event('input'));await wait(300);btn('nc-apply').click();
    check('…and its YAML is written back from there',J(S12.work.rooms[0].elements[0].card)===J({type:'custom:fake-plain-card',color:'red'}));
    S12._select('element','stk','outline');S12._syncProps(true);
    const sr=rows('card');
    check('a stack lists itself and the cards it holds, indented',sr.length===3&&sr[0].querySelector('.ty').textContent==='vertical-stack'&&sr[1].querySelector('.nm').textContent==='A1'&&sr[2].querySelector('.ix').textContent==='#2'&&parseInt(sr[1].style.paddingLeft)>parseInt(sr[0].style.paddingLeft));
    sr[1].click();await wait(30);fire(lastEd,{type:'custom:fake-tick-card',name:'A2'});await wait(5);btn('nc-apply').click();
    check('…a card in the stack is written into its place, the stack and its other cards stay',J(S12.work.rooms[0].elements[2].card)===J({type:'vertical-stack',cards:[{type:'custom:fake-tick-card',name:'A2'},{type:'custom:fake-plain-card'}]}));
    S12._syncProps(true);rows('card')[0].click();await wait(40);
    check('…the stack itself opens in its own editor (the stack editor), given the LovelaceConfig',!!dlgNow().querySelector('fake-stack-editor')&&dlgNow().querySelector('fake-stack-editor').lovelace===llCfg);
    btn('nc-cancel').click();
    S12._select('element','empty','outline');S12._syncProps(true);
    const ch=f('card').querySelector('[data-act="native-card-add"]');
    check('a card field with no card offers "Choose a card…"',!!ch&&/Choose a card/.test(ch.textContent));
    ch.click();await wait(40);fire(picker,{type:'custom:fake-tick-card',speed:4});await wait(40);btn('nc-apply').click();
    check('…the picked and edited card becomes the element\'s card',J(S12.work.rooms[0].elements[3].card)===J({type:'custom:fake-tick-card',speed:4}));
    // actions: a popup inside condition / then / else, and perform-action browser_mod.popup
    S12._select('zone','tv','outline');S12._propsOpen.add('actions');S12._syncProps(true);
    const ar=rows('tap_action');
    check('a popup inside a conditional action: when / then / otherwise, its stack and cards listed under "then"',ar.length===4&&f('tap_action').querySelector('select').value==='when'&&!!f('tap_action').querySelector('.pf-co')&&ar[0].querySelector('.ty').textContent==='vertical-stack'&&ar[1].querySelector('.nm').textContent==='Remote'&&ar[3].querySelector('.nm').textContent==='Timer',ar.map(x=>x.textContent).join('|'));
    ar[3].click();await wait(30);
    check('…a card opens in its editor',J(lastEd._c)===J({type:'custom:fake-tick-card',name:'Timer'}));
    fire(lastEd,{type:'custom:fake-tick-card',name:'Timer',speed:2});await wait(5);btn('nc-apply').click();
    const exp=clone(POP);exp.then.content.cards[2]={type:'custom:fake-tick-card',name:'Timer',speed:2};
    check('…Apply changes only that card: condition, title, size, else and the other cards stay',J(S12.work.rooms[0].zones[0].tap_action)===J(exp),J(S12.work.rooms[0].zones[0].tap_action));
    S12._syncProps(true);rows('tap_action')[1].click();await wait(30);
    fire(lastEd,{name:'Remote',speed:1,type:'custom:fake-tick-card'});await wait(5);btn('nc-apply').click();
    check('…a card the editor hands back with `type` last is written with `type` first',Object.keys(S12.work.rooms[0].zones[0].tap_action.then.content.cards[0]).join()==='type,name,speed');
    S12.undo();S12._syncProps(true);
    check('perform-action browser_mod.popup: its data.content is listed too',rows('hold_action').length===1&&rows('hold_action')[0].querySelector('.ty').textContent==='fake-tick-card');
    rows('hold_action')[0].click();await wait(30);fire(lastEd,{type:'custom:fake-tick-card',speed:8});await wait(5);btn('nc-apply').click();
    check('…and written back into data.content (the service and title stay)',J(S12.work.rooms[0].zones[0].hold_action)===J({action:'perform-action',perform_action:'browser_mod.popup',data:{title:'x',content:{type:'custom:fake-tick-card',speed:8}}}));
    // a popup as an action type of its own: title, size, a card chosen in the picker
    S12._select('zone','zn','outline');S12._syncProps(true);
    const sel=f('tap_action').querySelector('select');
    check('the action builder offers "Popup (browser_mod)"',[...sel.options].some(o=>o.value==='browser-mod-popup'));
    sel.value='browser-mod-popup';sel.dispatchEvent(new w.Event('change'));
    check('…choosing it makes {action: browser-mod-popup} with title, size and content fields',J(S12.work.rooms[0].zones[1].tap_action)===J({action:'browser-mod-popup'})&&[...f('tap_action').querySelectorAll('.pf-sub2 .pf-l')].map(x=>x.textContent).join()==='Title,Size,Content (a card)');
    const tin=f('tap_action').querySelector('.pf-sub2 input');tin.value='Lights';tin.dispatchEvent(new w.Event('change'));
    S12._syncProps(true);
    f('tap_action').querySelector('[data-act="native-card-add"]').click();await wait(40);
    fire(picker,{type:'vertical-stack',cards:[]});await wait(40);btn('nc-apply').click();
    check('…"Choose a card…" puts the picked card in as the content',J(S12.work.rooms[0].zones[1].tap_action)===J({action:'browser-mod-popup',title:'Lights',content:{type:'vertical-stack',cards:[]}}),J(S12.work.rooms[0].zones[1].tap_action));
    // 8.25.0: the card's own popup; switching the type keeps all it has
    S12._syncProps(true);const sel2=f('tap_action').querySelector('select');check('8.25.0: the action builder offers "Popup"',[...sel2.options].some(o=>o.value==='popup'&&o.textContent==='Popup'));
    sel2.value='popup';sel2.dispatchEvent(new w.Event('change'));
    check('…from the popup of browser_mod to ours with its title and content',J(S12.work.rooms[0].zones[1].tap_action)===J({action:'popup',title:'Lights',content:{type:'vertical-stack',cards:[]}}),J(S12.work.rooms[0].zones[1].tap_action));
    check('…whose sizes are normal, wide and fullscreen',[...f('tap_action').querySelectorAll('.pf-sub2 select option')].map(o=>o.value).join()===',normal,wide,fullscreen');
    check('…and its cards are listed',rows('tap_action').length===1);
    S12.requestClose();if(layerBtn(S12,'discard'))layerBtn(S12,'discard').click();E12.remove();haEl.remove();hr.remove();delete w.loadCardHelpers;
  }
  // ---- 8.0.1: the room strip's Position moves it in the layout --------------------------------
  {
    const LAY={height:'fill',portrait:{rows:['auto','auto','auto','auto','1fr'],place:{nav:{row:1},image:{row:3},lights:{row:2},cover:{row:4}}},
      landscape:{rows:['auto','auto','1fr','auto','auto'],columns:['1fr','auto'],place:{nav:{row:1,col:'1/3'},image:{row:3},lights:{row:2,col:'1/3'},cover:{row:'3/6',col:2}}}};
    const NP=()=>({type:'custom:room-overlay-card',card_id:'np',test_mode:true,layout:clone(LAY),nav:{style:'thumbnails',height:'75px'},
      rooms:[{id:'a',name:'A',base_image:IMG+'a'},{id:'b',name:'B',base_image:IMG+'b'}]});
    const E13=d.createElement('room-overlay-card-editor');E13.setConfig(NP());E13.hass=hass;d.body.appendChild(E13);
    const S13=await C._rocStudio.open({from:'editor',editor:E13,hass});await wait(60);
    S13.selectCard('nav');S13._syncProps(true);
    const ps=()=>S13._propsPane.querySelector('.pf-field[data-key="position"] select');
    const pick=v=>{const s=ps();s.value=v;s.dispatchEvent(new w.Event('change'));};
    pick('bottom');
    const L=S13.work.layout;
    check('8.0.1: Position bottom moves the strip to a new last row in both profiles, the rest renumbered',S13.work.nav.position==='bottom'
      &&J(L.portrait)===J({rows:['auto','auto','auto','1fr','auto'],place:{nav:{row:5},image:{row:2},lights:{row:1},cover:{row:3}}})
      &&J(L.landscape)===J({rows:['auto','1fr','auto','auto','auto'],columns:['1fr','auto'],place:{nav:{row:5,col:'1/3'},image:{row:2},lights:{row:1,col:'1/3'},cover:{row:'2/5',col:2}}}),J(L));
    await wait(850);S13._syncProps(true);pick('left');
    const L2=S13.work.layout.landscape;
    check('…left: an auto column spanning every row, the other regions one column to the right',S13.work.nav.position==='left'&&J(L2.columns)===J(['auto','1fr','auto'])
      &&J(L2.place.nav)===J({row:'1/5',col:1})&&J(L2.place.lights)===J({row:1,col:'2/4'})&&J(L2.place.cover)===J({row:'2/5',col:3})&&J(L2.place.image)===J({row:2,col:2}),J(L2));
    await wait(850);S13._syncProps(true);pick('top');
    check('…back to top: the strip is in its first row again, the regions where they were',J(S13.work.layout.landscape.rows)===J(LAY.landscape.rows)&&J(S13.work.layout.landscape.place.nav)===J({row:1,col:'1/3'})&&J(S13.work.layout.portrait.rows)===J(LAY.portrait.rows)&&J(S13.work.layout.portrait.place.nav)===J({row:1})&&S13.work.layout.landscape.place.cover.row==='3/6');
    S13.undo();
    check('…each change is one undo step (position and layout together)',S13.work.nav.position==='left'&&J(S13.work.layout.landscape.place.nav)===J({row:'1/5',col:1}));
    const gen={type:'custom:room-overlay-card',card_id:'np2',test_mode:true,nav:{style:'tabs'},layout:{landscape:{columns:[100],rows:[8,7,85],place:{nav:{row:1},lights:{row:2},image:{row:3}}}},rooms:[{id:'a',name:'A',base_image:IMG+'a'},{id:'b',name:'B',base_image:IMG+'b'}]};
    S13._commit(gen,'test');S13.selectCard('nav');S13._syncProps(true);pick('right');
    check('…percent tracks still add up: the strip\'s 8 % row goes to the largest row, columns become fr',J(S13.work.layout.landscape)===J({columns:['100fr','auto'],rows:[7,93],place:{nav:{row:'1/3',col:2},lights:{row:1},image:{row:2}}}),J(S13.work.layout.landscape));
    S13.requestClose();if(layerBtn(S13,'discard'))layerBtn(S13,'discard').click();E13.remove();
  }
  // ---- 8.0.2: a click on an embedded card on the canvas opens its form and its own editor ---------
  {
    const haEl=d.createElement('home-assistant');haEl.attachShadow({mode:'open'});haEl.hass=hass;d.body.appendChild(haEl);
    let lastEd=null;
    class FakeTick2Ed extends w.HTMLElement{setConfig(c){this._c=c;lastEd=this;}}
    w.customElements.define('fake-tick2-card-editor',FakeTick2Ed);
    class FakeTick2 extends w.HTMLElement{static getConfigElement(){return d.createElement('fake-tick2-card-editor');}setConfig(){}}
    w.customElements.define('fake-tick2-card',FakeTick2);
    const TK={type:'custom:fake-tick2-card',speed:1};
    const CC=()=>({type:'custom:room-overlay-card',card_id:'cc',test_mode:true,
      nav:{style:'thumbnails',cards:[{card:clone(TK)}]},
      rooms:[{id:'ov',name:'Overview',overview:{header:{items:[{nav_cards:true},{card:{type:'custom:fake-tick2-card',speed:2},width:'200px'}]},left:{cards:[{card:{type:'custom:fake-tick2-card',speed:3},height:'300px'}]}}},
        {id:'a',name:'A',base_image:IMG+'a',cards_above:[{type:'custom:fake-tick2-card',speed:4,height:'50px'}]},{id:'b',name:'B',base_image:IMG+'b'}]});
    const E14=d.createElement('room-overlay-card-editor');E14.setConfig(CC());E14.hass=hass;d.body.appendChild(E14);
    const S14=await C._rocStudio.open({from:'editor',editor:E14,hass});await wait(80);
    S14._setRoom(0,false,'toolbar');await wait(80);
    const host=()=>haEl.shadowRoot.querySelector('[data-roc-native-card]');
    const dlg=()=>host()&&host().shadowRoot.querySelector('dialog');
    const fire=(el,cfg)=>el.dispatchEvent(new w.CustomEvent('config-changed',{detail:{config:cfg}}));
    const hit=sel=>{const el=S14._card.shadowRoot.querySelector(sel);if(el)el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,composed:true}));return el;};
    const t1=hit('[data-ovc-card="hd0_0"]');await wait(40);
    check('8.0.2: on the overview page a click on the strip\'s ticker in the header opens its own editor and the room strip\'s cards',!!t1&&!!dlg()&&J(lastEd&&lastEd._c)===J(TK)&&S14.cardSel&&S14.cardSel.kind==='nav'&&!!S14._propsPane.querySelector('.pf-field[data-key="cards"] .pf-nc-row'));
    fire(lastEd,{type:'custom:fake-tick2-card',speed:9});await wait(5);dlg().querySelector('[data-act="nc-apply"]').click();
    check('…Apply writes it into nav.cards',J(S14.work.nav.cards)===J([{card:{type:'custom:fake-tick2-card',speed:9}}]));
    S14._setRoom(0,false,'toolbar');await wait(60);
    hit('[data-ovc-card="hd1"]');await wait(40);
    check('…a header card: its own editor (without our width), the header\'s form',J(lastEd._c)===J({type:'custom:fake-tick2-card',speed:2})&&S14.cardSel.kind==='ovpage'&&S14.cardSel.id==='ov_header');
    fire(lastEd,{type:'custom:fake-tick2-card',speed:8});await wait(5);dlg().querySelector('[data-act="nc-apply"]').click();
    check('…written back into the header item, its width kept',J(S14.work.rooms[0].overview.header.items[1])===J({card:{type:'custom:fake-tick2-card',speed:8},width:'200px'}));
    S14._setRoom(0,false,'toolbar');await wait(60);
    hit('[data-ovc-card="left0"]');await wait(40);
    check('…a side card: its own editor, the side cards\' form',J(lastEd._c)===J({type:'custom:fake-tick2-card',speed:3})&&S14.cardSel.id==='ov_sides');
    dlg().querySelector('[data-act="nc-cancel"]').click();
    S14._setRoom(1,false,'toolbar');await wait(80);
    const t4=hit('[data-above-card="0"]');await wait(40);
    check('…in a room: a card above the image opens in its editor without our height, the cards form',!!t4&&J(lastEd._c)===J({type:'custom:fake-tick2-card',speed:4})&&S14.cardSel.kind==='cards');
    fire(lastEd,{type:'custom:fake-tick2-card',speed:5});await wait(5);dlg().querySelector('[data-act="nc-apply"]').click();
    check('…written back into the room\'s cards_above, its height kept',J(S14.work.rooms[1].cards_above)===J([{type:'custom:fake-tick2-card',speed:5,height:'50px'}]));
    S14._setRoom(1,false,'toolbar');await wait(80);
    hit('[data-nav-card="0"]');await wait(40);
    check('…and the strip\'s card in the room strip',!!dlg()&&J(lastEd._c)===J({type:'custom:fake-tick2-card',speed:9}));
    dlg().querySelector('[data-act="nc-cancel"]').click();
    S14.setMode&&S14.setMode('live');
    S14.requestClose();if(layerBtn(S14,'discard'))layerBtn(S14,'discard').click();E14.remove();haEl.remove();
  }
  // ---- 8.4.0: one button turns today's overview into the new one -----------------------------------
  {
    const haEl=d.createElement('home-assistant');d.body.appendChild(haEl);
    const h15=Object.assign({},hass,{states:{'weather.home':{state:'sunny',attributes:{}},'weather.other':{state:'sunny',attributes:{}},'water_heater.w':{state:'eco',attributes:{}},'vacuum.a':{state:'docked',attributes:{}},'sensor.b':{state:'5',attributes:{device_class:'battery'}},
      'sensor.wm_operation_state':{state:'run',attributes:{friendly_name:'Washer Operation state'}},'sensor.wm_remaining_program_time':{state:'1',attributes:{}},'climate.a':{state:'heat',attributes:{}},'switch.hdo':{state:'on',attributes:{}}}});
    const go=async(ov,more)=>{const E=d.createElement('room-overlay-card-editor');E.setConfig(Object.assign({type:'custom:room-overlay-card',rooms:[{id:'ov',overview:ov},{id:'a',base_image:'/a.png'},{id:'b',base_image:'/b.png'}]},more||{}));E.hass=h15;d.body.appendChild(E);
      const T=await C._rocStudio.open({from:'editor',editor:E,hass:h15});await wait(80);T._setRoom(0,false,'toolbar');T.selectCard('ovpage','ov_grid');await wait(20);return[T,E];};
    const old={transition:'fade',header:{items:[{nav_cards:true},{pill:{entity:'weather.other',attribute:'temperature'}},{pill:{entity:'sensor.b'}}]},left:{width:'20%',cards:[{card:{type:'custom:atmo-weather-card',weather_entity:'weather.other'}}]},
      grid:{columns:2,rooms:['b','a'],live:'full',style:'card'},dock:{lenses:['heating','cleaning'],sections:['s']}};
    const [T,E15]=await go(old,{heating:{rooms:[{climate:'climate.a'}],tariff:{entity:'switch.hdo'}},sections:[{id:'s',title:'S'}]});
    const nb=T._propsPane.querySelector('[data-act="ov-new"]');if(nb)nb.click();await wait(30);
    const n=T.work.rooms[0].overview;
    check('8.4.0: the button — the weather the page showed, rows for what the home has',!!nb&&n.weather&&n.weather.entity==='weather.other'&&J(n.status.rows)===J(['heating','hot_water','tariff',{type:'appliances',entities:[{entity:'sensor.wm_operation_state',name:'Washer',active_state:'run',remaining:'sensor.wm_remaining_program_time'}]},'vacuums','battery']));
    check('…whole photos in the same order; the weather card, its pill and the strip\'s cards leave, the rest stays',J(n.grid)===J({rooms:['b','a'],live:'full',photo:'whole',labels:'under'})&&J(n.header)===J({items:[{pill:{entity:'sensor.b'}}]})&&!n.left&&n.transition==='fade'&&J(n.dock)===J({lenses:['cleaning'],sections:['s'],place:'side',labels:true}));
    check('…the button is gone afterwards; no problem reported in the new page',!T._propsPane.querySelector('[data-act="ov-new"]')&&!T._validate().some(x=>/overview/.test(x.path||'')));
    T.selectCard('ovpage','ov_status');await wait(20);T._propsOpen.add('n:status');T._propsOpen.add('n:status.rows');T._propsOpen.add('n:status.rows[1]');T._syncProps(true);
    const it=[...T._propsPane.querySelectorAll('.pf-item')].map(x=>x.querySelector('.nl').textContent),r1=[...T._propsPane.querySelectorAll('.pf-item')][1],ks=r1?[...r1.querySelectorAll('.pf-field[data-key]')].map(x=>x.getAttribute('data-key')):[];
    check('…the rows are named in the form, and a row asks only for what its kind reads',it[0]==='Heating'&&it[1]==='Hot water'&&ks.includes('ready')&&!ks.includes('low_ends')&&!ks.includes('exclude'));
    // 8.7.0: a row's picture, a page left out of a profile, the new follow mode on the canvas
    check('8.7.0: a row can take the picture of a room that has one',ks.includes('picture')&&J(T._propsPane?[...r1.querySelectorAll('.pf-field[data-key="picture"] datalist option')].map(o=>o.value).filter(Boolean):0)===J(['a','b']),r1&&r1.querySelector('.pf-field[data-key="picture"]')&&r1.querySelector('.pf-field[data-key="picture"] datalist').outerHTML);
    {
T.selectCard('ovpage','ov_dock');await wait(20);T._propsOpen.add('n:dock');T._syncProps(true);
      const lo=[...T._propsPane.querySelectorAll('.pf-field[data-key="lenses"] datalist')].pop();check('…a suggestion writes the id, not the name shown (the dock\'s panels)',!!lo&&[...lo.querySelectorAll('option')].map(o=>o.value).join()==='heating,cleaning,lights',lo&&lo.outerHTML);
      T.selectCard('ovpage','ov_status');await wait(20);
      const c=JSON.parse(JSON.stringify(T.work));c.follow_mode='overview';c.rooms[0].overview.status.rows[0]={type:'heating',picture:'a'};
      const bad=JSON.parse(J(c));bad.rooms[0].overview.status.rows[1]={type:'hot_water',picture:'nope'};
      T._commit(c,'test');check('…follow_mode: overview stays on the canvas, any other mode is manual there',T._canvasCfg().follow_mode==='overview');
      const cc=JSON.parse(J(T.work));cc.rooms[1].id='kitchen';T._roomIdRefs(cc,'a',cc.rooms[1]);check('…a room\'s new id is followed by the picture',cc.rooms[0].overview.status.rows[0].picture==='kitchen');
      check('…a picture of a room that is there: no problem',!T._validate().some(x=>/picture/.test(x.path||'')));
      T._commit(bad,'test');check('…of one that is not: named by the settings check',T._validate().some(x=>/status\.rows\[1\]\.picture/.test(x.path||'')));
      T.undo();T.undo();T._setRoom(0,false,'toolbar');
    }
    T.undo();check('…undo brings the old page back',J(T.work.rooms[0].overview)===J(old));
    T.requestClose();if(layerBtn(T,'discard'))layerBtn(T,'discard').click();E15.remove();
    const [T2,E16]=await go(true);T2._propsPane.querySelector('[data-act="ov-new"]').click();await wait(20);
    check('…overview: true becomes the new page too',T2.work.rooms[0].overview.grid.photo==='whole'&&!T2.work.rooms[0].overview.header&&!T2.work.rooms[0].overview.dock);
    T2.requestClose();if(layerBtn(T2,'discard'))layerBtn(T2,'discard').click();E16.remove();haEl.remove();
  }
  // ---- 8.5.0: shared actions and the content check -----------------------------------------------
  {
    const haEl=d.createElement('home-assistant');d.body.appendChild(haEl);
    const old=new Date(Date.now()-3*864e5).toISOString();
    const h=Object.assign({},hass,{language:'en',states:{'light.a':{state:'on',attributes:{}},'sensor.dead1':{state:'unavailable',last_changed:old,attributes:{}},'sensor.dead2':{state:'unavailable',last_changed:old,attributes:{}},
      'sensor.wash_left':{state:'unavailable',last_changed:old,attributes:{}},'sensor.wash':{state:'ready',last_changed:old,attributes:{}},'sensor.new':{state:'unavailable',last_changed:new Date().toISOString(),attributes:{}}},
      entities:{'sensor.dead1':{device_id:'d1'},'sensor.dead2':{device_id:'d1'},'sensor.wash_left':{device_id:'w'},'sensor.wash':{device_id:'w'}},devices:{d1:{name:'Old sensor'}}});
    const pop={action:'browser-mod-popup',title:'Televize v ložnici',content:{type:'entities',entities:['light.a','light.gone'],title:'x'.repeat(200)}};
    const pop2={content:pop.content,title:pop.title,action:pop.action}; // the same, keys in another order
    const cfg={type:'custom:room-overlay-card',rooms:[
      {id:'a',name:'A',base_image:'/local/a.png',labels:[{id:'l1',template:"{{ states('sensor.gone_t') }} {{ states('sensor.x_' ~ 1) }}",top:'1%',left:'1%'},{id:'l2',entity:'sensor.dead1',top:'1%',left:'1%'},{id:'l3',entity:'sensor.dead2',top:'1%',left:'1%'},{id:'l4',entity:'sensor.wash_left',top:'1%',left:'1%'},{id:'l5',entity:'sensor.new',top:'1%',left:'1%'}],
        zones:[{id:'z1',top:'1%',left:'1%',width:'9%',height:'9%',tap_action:pop},{id:'z2',top:'1%',left:'1%',width:'9%',height:'9%'},{id:'z3',top:'1%',left:'1%',width:'9%',height:'9%',tap_action:{action:'perform-action',perform_action:'light.turn_on',target:{entity_id:'light.a'}}}]},
      {id:'b',name:'B',base_image:'/local/b.png',zones:[{id:'z9',top:'1%',left:'1%',width:'9%',height:'9%',tap_action:{condition:{entity:'light.a',state:'on'},then:pop2,else:{action:'none'}}}]}],
      sections:[{id:'s',title:'S',tiles:[{entity:'light.a',tap_action:pop2}]}]};
    const F0=w.fetch;w.fetch=(u,o)=>Promise.resolve({ok:!/b\.png/.test(u),status:/b\.png/.test(u)?404:200,headers:{get:()=>/a\.png/.test(u)?'2000000':null}});
    const E=d.createElement('room-overlay-card-editor');E.setConfig(clone(cfg));E.hass=h;d.body.appendChild(E);
    const T=await C._rocStudio.open({from:'editor',editor:E,hass:h});await wait(900);
    check('8.5.0: the footer counts the tips',/tips/.test(T._vBtn.textContent),T._vBtn.textContent);
    await T._showCheck();
    const Q=c=>[...T._sr.querySelectorAll('[data-cc="'+c+'"] li')].map(x=>x.querySelector('b').textContent),L=()=>T._sr.querySelector('.layer');
    check('check: entities that are gone — in a popup and a template too, a composed id is left alone',J(Q('missing'))===J(['light.gone','sensor.gone_t']),J(Q('missing')));
    check('…a device silent for days once, not a sensor of a device that is alive',J(Q('silent'))===J(['Old sensor'])&&/3 days/.test(T._sr.querySelector('[data-cc="silent"]').textContent));
    check('…a zone that does nothing; the picture that is missing and the heavy one',J(Q('zone'))===J(['z2'])&&J(Q('noimg'))===J(['/local/b.png'])&&J(Q('bigimg'))===J(['a.png']));
    check('…the same popup written three times is one tip, whatever the order of its keys',Q('dup').length===1&&/3×/.test(T._sr.querySelector('[data-cc="dup"]').textContent));
    T._sr.querySelector('[data-cc="zone"] [data-path]').click();await wait(20);
    check('…a click leads to the element',!L()&&T.sel&&T.sel.type==='zone'&&T.sel.id==='z2'&&T.roomIdx===0);
    await T._showCheck();T._sr.querySelector('[data-act="cc-share"]').click();await wait(30);
    const W=()=>T.work,ref=J({action:'shared',id:'televize_v_loznici'});
    check('share: one entry, a reference in every place, also inside a condition and a section tile',J(W().actions)===J([{id:'televize_v_loznici',name:'Televize v ložnici',do:pop}])&&J(W().rooms[0].zones[0].tap_action)===ref&&J(W().rooms[1].zones[0].tap_action.then)===ref&&J(W().sections[0].tiles[0].tap_action)===ref);
    check('…the studio shows it open, and nothing is reported about the references',T.cardSel.kind==='actions'&&!!T._propsPane.querySelector('.pf-item[open]')&&!T._validate().length,J(T._validate()));
    const idf=T._propsPane.querySelector('.pf-item .pf-field[data-key="id"] input');idf.value='tv';idf.dispatchEvent(new w.Event('change'));await wait(20);
    check('…another id: the places that use it follow',W().actions[0].id==='tv'&&W().rooms[0].zones[0].tap_action.id==='tv'&&W().rooms[1].zones[0].tap_action.then.id==='tv');
    T._setRoom(0,false,'outline');T._select('zone','z1','outline');await wait(20);
    const ed=T._propsPane.querySelector('[data-act="sh-edit"]');
    check('the action of an element: the shared one is chosen from a list, with a way to edit it',!!ed&&/3×/.test(ed.textContent));
    T._propsPane.querySelector('[data-act="sh-copy"]').click();await wait(20);
    check('…or put a copy here',J(W().rooms[0].zones[0].tap_action)===J(pop)&&W().actions.length===1);
    T._propsPane.querySelector('[data-act="sh-share"]').click();await wait(20);
    check('…and shared again: the entry that is there is used',W().actions.length===1&&W().rooms[0].zones[0].tap_action.id==='tv');
    const c2=clone(W());c2.actions=[];check('a reference to nothing is reported',(T.work=c2,T._validate().filter(x=>/no shared action/.test(x.msg)).length===3));
    if(L())T._layers.slice().forEach(f=>f());T.requestClose();if(layerBtn(T,'discard'))layerBtn(T,'discard').click();E.remove();haEl.remove();w.fetch=F0;
  }
  console.log(fails?('\n'+fails+' STUDIO TEST(S) FAILED'):'\nALL STUDIO TESTS PASSED');
  process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
