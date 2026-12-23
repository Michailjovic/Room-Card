#!/usr/bin/env node
/**
 * v4 layout engine render tests (jsdom): grid + regions, profile switching,
 * v3 auto-migration, cover dock/float, test-mode overlay, editor Layout tab.
 * Usage: node tests/render.test.js [path-to-card.js]  (requires: npm i -D jsdom)
 */
// v4 jsdom render sanity: grid, regions, profile switch, migration, cover dock
let JSDOM;
try{({JSDOM}=require('jsdom'));}
catch(_){console.log('jsdom not installed - skipping render tests (npm i -D jsdom)');process.exit(0);}
const fs=require('fs');
const path=require('path');
const code=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','room-overlay-card.js'),'utf8');
const dom=new JSDOM('<html><body></body></html>',{pretendToBeVisual:true,runScripts:'outside-only'});
const w=dom.window;
w.innerWidth=1920;w.innerHeight=1080;
w.requestIdleCallback=f=>setTimeout(f,0);
w.loadCardHelpers=undefined;
w.eval(code);
let fails=0;const t=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++;};

const mkCard=(cfg)=>{const el=w.document.createElement('room-overlay-card');el.setConfig(cfg);el.hass={states:{},callService(){},user:{name:'x'}};w.document.body.appendChild(el);return el;};

// --- v3 config auto-migrates and renders a grid ---
const v3cfg={base_image:'/local/x.webp',aspect_ratio:{mobile:'4/3',desktop:'16/9'},max_height:'70vh',cards_above:[{type:'markdown',content:'hi'}],blinds:[{id:'bl',entity:'cover.x',top:'10%',left:'10%',width:'10%',height:'20%',control:{placement:{portrait:'float',landscape:'dock'},presets:[{position:50,icon:'mdi:blinds'}]}}]};
const el=mkCard(v3cfg);
t('migrated layout present',!!el._config.layout&&!!el._config.layout.landscape);
t('profile landscape @1920x1080',el._profile==='landscape');
const grid=el.shadowRoot.querySelector('.roc-grid');
t('grid rendered',!!grid&&/display:grid/.test(grid.getAttribute('style')));
t('rows are %',/grid-template-rows:[^;]*%/.test(grid.getAttribute('style')));
const regs=[...el.shadowRoot.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg);
t('image region',regs.includes('image'));
t('cards_above region',regs.includes('cards_above'));
t('cover region (dock on landscape)',regs.includes('cover'));
t('dock controller visible',(function(){const cc=el.shadowRoot.querySelector('.roc-cc[data-cc-mode="dock"]');return!!cc&&!/display:none/.test(cc.getAttribute('style'));})());
t('no float popover on landscape',!el.shadowRoot.querySelector('.roc-cc[data-cc-mode="float"]'));
t('ha-card has height',/height:/.test(el.shadowRoot.querySelector('ha-card').getAttribute('style')));
t('wrap fills region (no padding-bottom)',!/padding-bottom/.test(el.shadowRoot.querySelector('style').textContent.match(/\.wrap\{[^}]*\}/)[0]));

// --- portrait switch ---
w.innerWidth=390;w.innerHeight=800;
el._rendered=false;el._render();
t('profile portrait @390x800',el._profile==='portrait');
t('float popover on portrait',!!el.shadowRoot.querySelector('.roc-cc[data-cc-mode="float"]'));
t('no cover region on portrait (float takes no grid space)',![...el.shadowRoot.querySelectorAll('.roc-reg')].some(r=>r.dataset.reg==='cover'&&r.innerHTML.trim()!==''&&r.querySelector('.roc-cc')));

// --- portrait, default viewport height → NATURAL (content) height, not a forced pin ---
t('portrait default height → ha-card auto (not forced pin)',/height:\s*auto\s*;/.test(el.shadowRoot.querySelector('ha-card').getAttribute('style')));
const elPortNat=(()=>{const c=mkCard({base_image:'/local/x.webp',aspect_ratio:'4/3',layout:{portrait:{rows:[100],place:{image:{row:1}}},landscape:{rows:[100],place:{image:{row:1}}}}});return c;})();
t('portrait natural height forces wrap aspect-ratio even for a plain % row (not literal auto)',/aspect-ratio:1.3333/.test(elPortNat.shadowRoot.querySelector('.wrap').getAttribute('style')||''));
const elPortContainer=mkCard({base_image:'/local/x.webp',layout:{height:'container',portrait:{rows:[100],place:{image:{row:1}}},landscape:{rows:[100],place:{image:{row:1}}}}});
t('portrait explicit layout.height:container is honoured (not overridden to natural)',/height:\s*100%\s*;/.test(elPortContainer.shadowRoot.querySelector('ha-card').getAttribute('style')));
t('_editBarHeight is a safe no-op with no edit-mode ancestor',el._editBarHeight()===0);

// --- v4 explicit layout: hidden region + span ---
w.innerWidth=1920;w.innerHeight=1080;
const el2=mkCard({base_image:'/local/x.webp',cards_above:[{type:'markdown',content:'hi'}],layout:{landscape:{columns:[85,15],rows:[10,90],place:{image:{row:2,col:1},nav:{row:1,col:'1/3'}}},portrait:{rows:[100],place:{image:{row:1}}}}});
const regs2=[...el2.shadowRoot.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg);
t('unplaced cards_above hidden',!regs2.includes('cards_above'));
t('image placed row2',/grid-row:2/.test(el2.shadowRoot.querySelector('[data-reg="image"]').getAttribute('style')));

// --- empty placed regions are skipped (rooms share cells / auto rows collapse) ---
const el2b=mkCard({base_image:'/local/x.webp',layout:{landscape:{rows:['auto','1fr'],place:{lights:{row:1},cards_above:{row:1},image:{row:2}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('empty lights+cards_above regions skipped',[...el2b.shadowRoot.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg).join(',')==='image');
t('auto/1fr tracks pass through',/grid-template-rows:auto 1fr;/.test(el2b.shadowRoot.querySelector('.roc-grid').getAttribute('style')));

// --- dock orientation follows grid placement ---
const ccCfg={id:'bl',entity:'cover.x',top:'10%',left:'10%',width:'10%',height:'20%',control:{placement:'dock'}};
const elBottom=mkCard({base_image:'/local/x.webp',blinds:[JSON.parse(JSON.stringify(ccCfg))],layout:{landscape:{rows:['1fr','auto'],place:{image:{row:1},cover:{row:2}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('bottom dock is horizontal (cc-h)',(function(){const cc=elBottom.shadowRoot.querySelector('.roc-cc[data-cc-mode="dock"]');return!!cc&&cc.classList.contains('cc-h');})());
t('bottom dock wrapper stacks vertically',elBottom.shadowRoot.querySelector('.roc-ccdock').classList.contains('ccd-h'));
const elSide=mkCard({base_image:'/local/x.webp',blinds:[JSON.parse(JSON.stringify(ccCfg))],layout:{landscape:{columns:['1fr','auto'],rows:[100],place:{image:{row:1},cover:{row:1,col:2}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('side dock is vertical (no cc-h)',(function(){const cc=elSide.shadowRoot.querySelector('.roc-cc[data-cc-mode="dock"]');return!!cc&&!cc.classList.contains('cc-h');})());

// --- packed grid + intrinsic image row ---
const elPack=mkCard({base_image:'/local/x.webp',aspect_ratio:'16/9',layout:{landscape:{rows:['auto','auto'],place:{image:{row:1},cards_below:{row:2}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('grid align-content start',/align-content:start/.test(elPack.shadowRoot.querySelector('.roc-grid').getAttribute('style')));
t('auto image row → wrap aspect-ratio',/aspect-ratio:1.7778/.test(elPack.shadowRoot.querySelector('.wrap').getAttribute('style')||''));
const elFr=mkCard({base_image:'/local/x.webp',layout:{landscape:{rows:['auto','1fr'],place:{lights:{row:1},image:{row:2}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('1fr image row → no wrap aspect',!/aspect-ratio/.test(elFr.shadowRoot.querySelector('.wrap').getAttribute('style')||''));

// --- test mode: region tags + profile button ---
const el3=mkCard({base_image:'/local/x.webp',test_mode:true,layout:{landscape:{rows:[10,90],place:{image:{row:2},lights:{row:1}}},portrait:{rows:[100],place:{image:{row:1}}}}});
t('region tag rendered',!!el3.shadowRoot.querySelector('.roc-regtag'));
t('profile button rendered',!!el3.shadowRoot.querySelector('.tm-prof'));
t('tm-info shows profile',/profile: landscape/.test(el3.shadowRoot.querySelector('.tm-info').innerHTML));
el3.shadowRoot.querySelector('.tm-prof').click();
t('profile button flips to portrait',el3._profile==='portrait'&&/PORTRAIT/.test(el3.shadowRoot.querySelector('.tm-prof').innerHTML));

// --- ghost renders image-only ---
const g4=w.document.createElement('room-overlay-card');
const gcfg=JSON.parse(JSON.stringify(el._config));gcfg._roc_ghost=true;gcfg.test_mode=false;
g4.setConfig(gcfg);g4.hass={states:{},callService(){}};w.document.body.appendChild(g4);
const gregs=[...g4.shadowRoot.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg);
t('ghost = image region only',gregs.length===1&&gregs[0]==='image');
t('ghost ha-card 100%',/height:100%/.test(g4.shadowRoot.querySelector('ha-card').getAttribute('style')));

// --- 7.6.0: the editor HA shows is a launcher for the Studio (the classic editor is gone) ---
{
  const edL=w.document.createElement('room-overlay-card-editor');
  w.document.body.appendChild(edL);
  let outL=null;edL.addEventListener('config-changed',e=>{outL=e.detail.config;});
  edL.setConfig({type:'custom:room-overlay-card',base_image:'/local/x.webp',rooms:[{id:'living',name:'Living'},{id:'kitchen',name:'Kitchen'}]});
  edL.hass={states:{},user:{name:'x'}};
  t('launcher: Open Studio + Wizard, a summary, no classic tabs',!!edL.querySelector('#roc-studio')&&!!edL.querySelector('#roc-wizard')&&/2 rooms/.test(edL.querySelector('[data-roc-summary]').textContent)&&!edL.querySelector('[data-roctab]'));
  const _regCard=(w.customCards||[]).find(c=>c&&c.type==='room-overlay-card');
  const _verM=_regCard&&/\(v([0-9][^)]*)\)/.exec(_regCard.description||'');
  t('launcher: the version next to the title',!!_verM&&edL.textContent.indexOf('v'+_verM[1])>=0);
  t('launcher: haptic on by default, no Edit mode toggle on a card without it',edL.querySelector('#roc-l-haptic').checked&&!edL.querySelector('#roc-l-tm'));
  edL.querySelector('#roc-l-haptic').checked=false;edL.querySelector('#roc-l-haptic').dispatchEvent(new w.Event('change',{bubbles:true}));
  t('launcher: haptic off writes haptic:false',!!outL&&outL.haptic===false&&outL.type==='custom:room-overlay-card');
  // a card that still has the legacy Edit mode: the toggle switches it off for good
  edL.setConfig({type:'custom:room-overlay-card',card_id:'possync',base_image:'/local/x.webp',test_mode:true,rooms:[{id:'living'},{id:'kitchen'}]});
  t('launcher: legacy Edit mode shown checked',!!edL.querySelector('#roc-l-tm')&&edL.querySelector('#roc-l-tm').checked);
  // moves made on the dashboard card in Edit mode reach HA through the launcher, without the preview marker
  w.dispatchEvent(new w.CustomEvent('roc-pos-update',{detail:{config:{type:'custom:room-overlay-card',card_id:'possync',base_image:'/local/x.webp',test_mode:true,_roc_preview:true,rooms:[{id:'living',top:'1%'},{id:'kitchen'}]}}}));
  t('launcher: an Edit-mode move is relayed as config-changed, _roc_preview stripped',!!outL&&outL.rooms[0].top==='1%'&&outL._roc_preview===undefined);
  outL=null;
  w.dispatchEvent(new w.CustomEvent('roc-pos-update',{detail:{config:{type:'custom:room-overlay-card',card_id:'other',test_mode:true}}}));
  t('launcher: another card\'s move is ignored',outL===null);
  edL.querySelector('#roc-l-tm').checked=false;edL.querySelector('#roc-l-tm').dispatchEvent(new w.Event('change',{bubbles:true}));
  t('launcher: unchecking Edit mode deletes test_mode, the toggle is gone',!!outL&&outL.test_mode===undefined&&!edL.querySelector('#roc-l-tm'));
  const edE=w.document.createElement('room-overlay-card-editor');edE.setConfig({type:'custom:room-overlay-card',base_image:w.customElements.get('room-overlay-card').getStubConfig().base_image});
  t('launcher: an empty card offers the wizard first',/new card/.test(edE.textContent)&&edE.querySelector('#roc-wizard').style.background.indexOf('primary')>=0);
  edL.remove();
}

// --- editor preview (_roc_preview) root height: aspect-derived, not a guessed fixed px
// (was hardcoded 420px regardless of actual nav/lights/image content -> blank gap below) ---
{
  const prevCfg={type:'custom:room-overlay-card',_roc_preview:true,base_image:'/local/x.webp',aspect_ratio:'16/9',
    layout:{landscape:{rows:[15,85],place:{nav:{row:1},image:{row:2}}},portrait:{rows:[100],place:{image:{row:1}}}}};
  const cardPrev=mkCard(prevCfg);
  const haCardPrev=cardPrev.shadowRoot.querySelector('ha-card');
  t('editor preview ha-card height is auto, not a fixed guessed px',haCardPrev.style.height==='auto');
  const wrapPrev=cardPrev.shadowRoot.querySelector('.wrap');
  t('editor preview .wrap gets an aspect-ratio lock matching aspect_ratio',(wrapPrev.getAttribute('style')||'').indexOf('aspect-ratio:'+(16/9).toFixed(4))>=0);
}

// --- editor opens on the room the card was showing (in-memory store) ---
const _memCfg={type:'custom:room-overlay-card',card_id:'memcard',base_image:'/local/m.webp',layout:{},rooms:[{id:'living',name:'Living'},{id:'hall',name:'Hall'}]};
const cardM=w.document.createElement('room-overlay-card');
cardM._config=_memCfg;cardM._roomIdx=1;cardM._rememberRoom();
const edM=w.document.createElement('room-overlay-card-editor');
w.document.body.appendChild(edM);
edM.setConfig(_memCfg);
t('editor opens on the card-viewed room (in-memory, no url_sync)',edM._editRoomIdx===1);
// a fresh card rendering at room 0 (HA recreates cards entering edit) must NOT clobber
const cardC=w.document.createElement('room-overlay-card');
cardC.setConfig(_memCfg);
w.document.body.appendChild(cardC);
cardC.hass={states:{},user:{name:'x'}};
const edC=w.document.createElement('room-overlay-card-editor');
w.document.body.appendChild(edC);
edC.setConfig(_memCfg);
t('passive card render does not clobber remembered room',edC._editRoomIdx===1);
// --- url_sync hash fallback when the store has no entry ---
try{w.location.hash='#room=hall';}catch(_){}
const edH=w.document.createElement('room-overlay-card-editor');
w.document.body.appendChild(edH);
edH.setConfig({type:'custom:room-overlay-card',card_id:'hashcard',url_sync:true,layout:{},rooms:[{id:'living',name:'Living'},{id:'hall',name:'Hall'}]});
t('editor falls back to url_sync hash',edH._editRoomIdx===1);
edH._editRoomIdx=0;edH.setConfig({type:'custom:room-overlay-card',card_id:'hashcard',url_sync:true,layout:{},rooms:[{id:'living',name:'Living'},{id:'hall',name:'Hall'}]});
t('room picker choice survives later setConfig',edH._editRoomIdx===0);
// --- nothing to go on -> first room ---
try{w.location.hash='';}catch(_){}
const edN=w.document.createElement('room-overlay-card-editor');
w.document.body.appendChild(edN);
edN.setConfig({type:'custom:room-overlay-card',card_id:'nocard',layout:{},rooms:[{id:'living'},{id:'hall'}]});
t('no store + no url_sync -> editor stays on first room',edN._editRoomIdx===0);

// --- v4.6.0 root-height engine: scroll-container pin ---
const _rhCfg={type:'custom:room-overlay-card',aspect_ratio:'1720/914',lock_aspect:true,
  layout:{portrait:{rows:['auto','1fr'],place:{nav:{row:1},image:{row:2}}},landscape:{rows:['auto','1fr'],place:{nav:{row:1},image:{row:2}}}},
  rooms:[{id:'r1',base_image:'/a.png',badges:[{id:'vac',position:'bottom-left',icon:'mdi:x',label:[{value:'A'}]}]},
         {id:'r2',base_image:'/b.png',badges:[{id:'vac2',position:'bottom-left',icon:'mdi:x',label:[{value:'B'}]}]}]};
const cardRH=mkCard(_rhCfg);
t('scrollParent falls back to documentElement',cardRH._scrollParent()===w.document.documentElement);
// corner badges stay pinned to the visible .wrap (not the cover stage)
const _b1=cardRH.shadowRoot.querySelector('[data-b="vac"]');
t('corner badge pinned to .wrap',!!_b1&&_b1.parentElement.classList.contains('wrap'));
// a previously pinned px height survives the re-render a room switch causes
cardRH._rootHPx=777;
cardRH._switchRoom(1,1,true);
const _rhCard=cardRH.shadowRoot.querySelector('ha-card');
t('pinned root height survives room switch',_rhCard.getAttribute('style').indexOf('height:777px')>=0);
const _b2=cardRH.shadowRoot.querySelector('[data-b="vac2"]');
t('corner badge pinned to .wrap after switch',!!_b2&&_b2.parentElement.classList.contains('wrap'));
// _layoutRootHeight must not throw without layout boxes (jsdom rects are 0)
let _rhThrew=false;try{cardRH._layoutRootHeight();}catch(_){_rhThrew=true;}
t('layoutRootHeight safe without layout boxes',!_rhThrew);
// v4.6.1 budget-fit: present, safe without boxes, and skipped in natural portrait
t('layoutFitWrap exists',typeof cardRH._layoutFitWrap==='function');
let _fwThrew=false;try{cardRH._layoutFitWrap();}catch(_){_fwThrew=true;}
t('layoutFitWrap safe without layout boxes',!_fwThrew);
const _fwWrap=cardRH.shadowRoot.querySelector('.wrap');
const _fwProf=cardRH._profile;cardRH._profile='portrait';
const _fwH=_fwWrap.style.height;cardRH._layoutFitWrap();
t('layoutFitWrap no-op in natural portrait',_fwWrap.style.height===_fwH);
cardRH._profile=_fwProf;
// v4.6.4: observer wiring is a method (rewired on reconnect), edit transitions covered
t('wireLayoutObservers exists',typeof cardRH._wireLayoutObservers==='function');
t('location-changed listener installed',typeof cardRH._locHandler==='function');
let _rcThrew=false;
try{
  const _par=cardRH.parentNode;
  _par.removeChild(cardRH);   // HA-style move: disconnect…
  _par.appendChild(cardRH);   // …and reconnect — must rewire, not crash
}catch(_){_rcThrew=true;}
t('disconnect/reconnect cycle safe',!_rcThrew&&cardRH._rendered===true);
t('listener survives reconnect',typeof cardRH._locHandler==='function');

// --- nav.live:full Phase 0: _roc_mini shares the ghost's collapsed grid but
// NOT its 100%-stretch height — a mini renders at a fixed reference width
// with its OWN aspect-derived height (auto, via an aspect-ratio'd .wrap),
// never stretched to fit an externally-dictated box, or it'd distort when
// scaled (NAV_LIVE_FULL_PLAN.md §3/§6 — corrected mid-session, see project
// memory). This jsdom fixture has no ResizeObserver and no HUI-PANEL-VIEW
// ancestor, so _ro/_scRo/_bodyRo/_pvMo creation itself isn't observable here
// for ANY card (restricted or not) — that part is verified by code reading,
// same as other browser-API-gated paths in this suite. What IS observable
// and discriminating: the render-shape (grid/root-height/wrap aspect) and
// the plain window-event _locHandler wiring, no special browser API needed.
const _miniCfg={type:'custom:room-overlay-card',_roc_mini:true,base_image:'/local/x.webp'};
const cardMini=mkCard(_miniCfg);
t('mini gets auto root height (aspect-derived, not stretched)',/height:auto/.test(cardMini.shadowRoot.querySelector('ha-card').getAttribute('style')));
t('mini wrap gets an aspect-ratio lock',/aspect-ratio:/.test(cardMini.shadowRoot.querySelector('.wrap').getAttribute('style')||''));
const _miniRegs=[...cardMini.shadowRoot.querySelectorAll('.roc-reg')].map(r=>r.dataset.reg);
t('mini collapses to image-only grid',_miniRegs.length===1&&_miniRegs[0]==='image');
t('mini skips location-changed listener',!cardMini._locHandler);
// ghost (unaffected by the correction — still stretches to 100%, its real use case)
const cardGhostShape=mkCard({type:'custom:room-overlay-card',_roc_ghost:true,base_image:'/local/x.webp'});
t('ghost still gets 100% root height (fills its exact-fit swipe container)',/height:100%/.test(cardGhostShape.shadowRoot.querySelector('ha-card').getAttribute('style')));
// same restriction applies to the existing swipe-ghost/preview flags
const cardGhost=mkCard({type:'custom:room-overlay-card',_roc_ghost:true,_roc_preview:true,base_image:'/local/x.webp'});
t('ghost also skips location-changed listener',!cardGhost._locHandler);
// a normal (unrestricted) card is unaffected — still installs it (pre-existing
// assertion above, 'location-changed listener installed', covers this too)
t('normal card still installs location-changed listener',typeof cardRH._locHandler==='function');

// --- nav.live:full step 3: mount + scale wrapper (NAV_LIVE_FULL_PLAN.md §6) ---
const _navFullCfg={type:'custom:room-overlay-card',card_id:'navfull',
  nav:{style:'thumbnails',live:'full'},
  rooms:[{id:'r0',base_image:'/a.webp'},{id:'r1',base_image:'/b.webp'}]};
const cardNavFull=mkCard(_navFullCfg);
const _mini0=cardNavFull.shadowRoot.querySelector('[data-thumb-mini="0"] room-overlay-card');
const _mini1=cardNavFull.shadowRoot.querySelector('[data-thumb-mini="1"] room-overlay-card');
t('nav.live:full mounts one nested room-overlay-card per thumbnail',!!_mini0&&!!_mini1);
t('each mini is pinned to its OWN room index',_mini0._roomIdx===0&&_mini1._roomIdx===1);
t('mini instances tracked in _navMiniEls, keyed by room index',cardNavFull._navMiniEls[0].el===_mini0&&cardNavFull._navMiniEls[1].el===_mini1);
t('mini config is restricted (_roc_mini) and never shows its own nav',_mini0._config._roc_mini===true&&_mini0._config.nav.style==='none');
// hass forwarding reaches mounted minis (hass is a setter-only property —
// no getter — so compare against the internal _hass field, not cardNavFull.hass)
cardNavFull.hass={states:{},callService(){},user:{name:'x'}};
t('hass forwarding reaches mounted minis',_mini0._hass===cardNavFull._hass);
// nav.live:'composite' (existing, unaffected) never mounts mini instances
const cardComposite=mkCard({type:'custom:room-overlay-card',nav:{style:'thumbnails',live:'composite'},rooms:[{id:'r0',base_image:'/a.webp'},{id:'r1',base_image:'/b.webp'}]});
t('nav.live:composite does not mount mini instances (unaffected by this feature)',!cardComposite.shadowRoot.querySelector('[data-thumb-mini]'));

// --- nav.live:custom — shares full's mount mechanism, filters by nav_mini (plan §13) ---
const _navCustomCfg={type:'custom:room-overlay-card',card_id:'navcustom',
  nav:{style:'thumbnails',live:'custom'},
  gauges:[{id:'g1',entity:'sensor.g',nav_mini:true},{id:'g2',entity:'sensor.g2'}],
  rooms:[{id:'r0',base_image:'/a.webp'},{id:'r1',base_image:'/b.webp'}]};
const cardNavCustom=mkCard(_navCustomCfg);
const _miniC0=cardNavCustom.shadowRoot.querySelector('[data-thumb-mini="0"] room-overlay-card');
t('nav.live:custom mounts a mini too (same mechanism as full)',!!_miniC0);
t('nav.live:custom mini config is pre-filtered to only nav_mini:true elements',_miniC0._config.gauges.length===1&&_miniC0._config.gauges[0].id==='g1');

// --- bug: nav mini was mounted as "non-interactive" (see the mount comment in
// the main render path) but nothing actually enforced that for three element
// types whose interactivity is wired with an explicit pointer-events:auto
// override, which wins over the inherited pointer-events:none the
// [data-thumb-mini] host sets on everything else: an embedded elements[].card
// (its own live custom element, own DOM, own tap handling — room-overlay-card
// never controls it) plus a label/gauge with a tap_action (both flip
// pointer-events to 'auto' explicitly once they have an action). Reported by
// the user: an atmospheric-weather-card embedded via `elements:` could be
// tapped straight through the nav thumbnail, switching nothing and instead
// firing the embedded card's own interaction. ---
{
  const _navFullInteractiveCfg={type:'custom:room-overlay-card',card_id:'navfullint',
    nav:{style:'thumbnails',live:'full'},
    elements:[{id:'e1',top:'10%',left:'10%',width:'30%',height:'30%',card:{type:'markdown',content:'hi'}}],
    labels:[{id:'l1',top:'5%',left:'5%',tap_action:{action:'more-info'}}],
    gauges:[{id:'g1',entity:'sensor.g',top:'5%',left:'5%',width:'10%',height:'10%',tap_action:{action:'more-info'}}],
    rooms:[{id:'r0',base_image:'/a.webp'},{id:'r1',base_image:'/b.webp'}]};
  const cardNavFullInt=mkCard(_navFullInteractiveCfg);
  const _miniInt0=cardNavFullInt.shadowRoot.querySelector('[data-thumb-mini="0"] room-overlay-card');
  t('nav.live:full mini mounts the embedded elements[].card too (full = everything)',!!_miniInt0&&!!_miniInt0.shadowRoot.querySelector('.elcont'));
  const _miniElcont=_miniInt0.shadowRoot.querySelector('.elcont');
  t('bug #18: embedded elements[].card inside a nav mini is non-interactive (pointer-events:none wins over .elcont\'s CSS)',_miniElcont.style.pointerEvents==='none');
  const _miniLabel=_miniInt0.shadowRoot.querySelector('[data-lbl="l1"]');
  t('bug #18: a tap_action label inside a nav mini stays non-interactive (no pointer-events:auto override)',_miniLabel.style.pointerEvents!=='auto');
  const _miniGauge=_miniInt0.shadowRoot.querySelector('[data-gauge="g1"]');
  t('bug #18: a tap_action gauge inside a nav mini stays non-interactive (no pointer-events:auto override)',_miniGauge.style.pointerEvents!=='auto');
  // sanity: the exact same config on a normal (non-mini) card is unaffected —
  // this must stay fully interactive, or the fix above overreached.
  const cardNormalInt=mkCard({type:'custom:room-overlay-card',base_image:'/local/x.webp',
    elements:[{id:'e1',top:'10%',left:'10%',width:'30%',height:'30%',card:{type:'markdown',content:'hi'}}],
    labels:[{id:'l1',top:'5%',left:'5%',tap_action:{action:'more-info'}}],
    gauges:[{id:'g1',entity:'sensor.g',top:'5%',left:'5%',width:'10%',height:'10%',tap_action:{action:'more-info'}}]});
  t('sanity: a normal (non-mini) card keeps the embedded elcont interactive (fix is mini-scoped)',cardNormalInt.shadowRoot.querySelector('.elcont').style.pointerEvents!=='none');
  t('sanity: a normal (non-mini) card keeps a tap_action label interactive (fix is mini-scoped)',cardNormalInt.shadowRoot.querySelector('[data-lbl="l1"]').style.pointerEvents==='auto');
  t('sanity: a normal (non-mini) card keeps a tap_action gauge interactive (fix is mini-scoped)',cardNormalInt.shadowRoot.querySelector('[data-gauge="g1"]').style.pointerEvents==='auto');
}

// v5.0: coalesced pin entry + shared row-span helpers
t('requestPin exists',typeof cardRH._requestPin==='function');
let _rpThrew=false;try{cardRH._requestPin('test');cardRH._requestPin('test2');}catch(_){_rpThrew=true;}
t('requestPin coalesces without throwing',!_rpThrew&&cardRH._pinQueued===true);
t('rocRowStart parses spans',w.eval('rocRowStart("3/6")')===3&&w.eval('rocRowStart(2)')===2);
t('rocRowEnd parses spans',w.eval('rocRowEnd("3/6")')===6&&w.eval('rocRowEnd(2)')===3);

// --- top_offset fix: corrects the OPEN end of the visual fill, leaves CLOSED
// untouched, regardless of the blind's raw motor direction (min/max) — v5.9.7
// bug: was previously applied to the raw entity value pre-normalization, which
// broke the closed state for any inverted (min:100/max:0) blind ---
{
  const cfgTO={type:'custom:room-overlay-card',base_image:'/local/x.webp',
    blinds:[{id:'b1',entity:'cover.roleta',attribute:'current_position',min:100,max:0,top_offset:20,
      top:'10%',left:'10%',width:'20%',height:'40%',blind_type:'roller'}]};
  const cardTO=mkCard(cfgTO);
  const fillTO=cardTO.shadowRoot.querySelector('[data-gauge="__bl_b1"] .gfill');
  cardTO.hass={states:{'cover.roleta':{state:'open',attributes:{current_position:0}}},callService(){},user:{name:'x'}};
  cardTO._update(); // hass setter only schedules a rAF-batched update — force it synchronously for the test
  t('top_offset: fully closed (current_position:0, inverted min/max) stays 100% fill, unaffected',
    !!fillTO&&fillTO.style.height==='100%');
  cardTO.hass={states:{'cover.roleta':{state:'open',attributes:{current_position:100}}},callService(){},user:{name:'x'}};
  cardTO._update();
  t('top_offset: fully open (current_position:100) shows the residual coverage instead of 0%',
    !!fillTO&&fillTO.style.height==='20%');
  cardTO.hass={states:{'cover.roleta':{state:'open',attributes:{current_position:50}}},callService(){},user:{name:'x'}};
  cardTO._update();
  t('top_offset: midpoint interpolates between residual and fully-closed',
    !!fillTO&&fillTO.style.height==='60%');
}

// --- day_night phase calibration (v6.1.0). Pre-6.1.0 the stripe phase was driven
// by the top_offset-CORRECTED position, so an un-retracted reserve slid the whole
// phase curve sideways ("celkově posun"): with 17 pairs + top_offset 7.6 the fully
// OPEN residual already sat at 0.646 of a period instead of 0. The phase now comes
// from the raw travel, with shift_turns/shift_start/shift_snap to calibrate it.
// jsdom has no layout engine (offsetHeight is always 0), which would make the
// `if(_perDN>0)` guard skip the whole block — so offsetHeight is mocked on the
// gauge element itself BEFORE the .hass=/_update() cycle that reads it. And jsdom
// re-serializes assigned style strings, so background-position-y is compared
// numerically via parseFloat, never as a string. ---
{
  const mkDN=(extra)=>{
    const cfg={type:'custom:room-overlay-card',base_image:'/local/x.webp',
      blinds:[Object.assign({id:'dn',entity:'cover.zebra',attribute:'current_position',
        top:'0%',left:'0%',width:'50%',height:'50%',blind_type:'day_night',slat_count:17,
        top_offset:7.6},extra||{})]};
    const card=mkCard(cfg);
    const gEl=card.shadowRoot.querySelector('[data-gauge="__bl_dn"]');
    // 340 / 17 pairs = a 20px period, so every expectation below is a round number
    Object.defineProperty(gEl,'offsetHeight',{value:340,configurable:true});
    return {card,fill:gEl.querySelector('.gfill')};
  };
  const at=(o,pos)=>{o.card.hass={states:{'cover.zebra':{state:'open',attributes:{current_position:pos}}},
    callService(){},user:{name:'x'}};o.card._update();return parseFloat(o.fill.style.backgroundPositionY);};
  const frac=x=>x-Math.floor(x);

  const dnDef=mkDN();
  t('day_night: fully open has zero phase offset (the reserve no longer shifts it)',
    Math.abs(at(dnDef,0))<0.001);
  t('day_night: fully open still shows the top_offset residual coverage',
    dnDef.fill.style.height==='7.6%');
  t('day_night: fully closed lands on anti-phase = blackout',
    Math.abs(frac(Math.abs(at(dnDef,100))/20)-0.5)<0.001);
  t('day_night: default turns is slat_count/2 (unchanged sweep rate)',
    Math.abs(Math.abs(at(dnDef,100))-8.5*20)<0.001);
  t('day_night: phase is linear in the RAW position, not the corrected one',
    Math.abs(Math.abs(at(dnDef,50))-4.25*20)<0.001);

  const dnTurns=mkDN({shift_turns:3});
  t('day_night: measured shift_turns is snapped up to land on blackout when closed',
    Math.abs(Math.abs(at(dnTurns,100))-3.5*20)<0.001);
  const dnRaw=mkDN({shift_turns:3,shift_snap:false});
  t('day_night: shift_snap:false keeps the measured turns verbatim',
    Math.abs(Math.abs(at(dnRaw,100))-3*20)<0.001);

  const dnStart=mkDN({shift_turns:3,shift_start:0.25});
  t('day_night: shift_start sets the phase at fully open',
    Math.abs(Math.abs(at(dnStart,0))-0.25*20)<0.001);
  t('day_night: shift_start still ends on blackout when closed',
    Math.abs(frac(Math.abs(at(dnStart,100))/20)-0.5)<0.001);

  // legacy escape hatch must reproduce the pre-6.1.0 numbers exactly:
  // open  -> pct=0.076 -> 0.076*17*(20/2) = 12.92px   (the old sideways slide)
  // closed-> the hard pct>=1 snap to half a period = 10px
  const dnLeg=mkDN({shift_legacy:true});
  t('day_night: shift_legacy reproduces the pre-6.1.0 open-end offset',
    Math.abs(Math.abs(at(dnLeg,0))-12.92)<0.01);
  t('day_night: shift_legacy reproduces the pre-6.1.0 pct>=1 snap',
    Math.abs(Math.abs(at(dnLeg,100))-10)<0.001);

}

// --- fix: nav thumbnail wrapper filter must NOT apply when nav.live is full/custom — the real
// mounted mini instance already applies its own brightness_model/filter_conditions internally
// (same render code path as the main card); a CSS filter on the outer wrapper stacked ON TOP of
// that, double-exposing/double-dimming the thumbnail. Reported live: composite thumbnails looked
// correct, full/custom looked overexposed — v5.9.10 bug ---
{
  const _fcRooms=[{id:'r0',base_image:'/a.webp',filter_conditions:[{filter:'brightness(1.6)'}]},{id:'r1',base_image:'/b.webp'}];
  const cardFullFc=mkCard({type:'custom:room-overlay-card',nav:{style:'thumbnails',live:'full'},rooms:_fcRooms});
  cardFullFc.hass={states:{},callService(){},user:{name:'x'}};
  cardFullFc._update();
  t('nav.live:full — thumbnail wrapper stays filter-free (mini instance applies its own filter)',
    cardFullFc._navThumbEls[0].style.filter==='');
  const cardCustomFc=mkCard({type:'custom:room-overlay-card',nav:{style:'thumbnails',live:'custom'},rooms:_fcRooms});
  cardCustomFc.hass={states:{},callService(){},user:{name:'x'}};
  cardCustomFc._update();
  t('nav.live:custom — thumbnail wrapper also stays filter-free',
    cardCustomFc._navThumbEls[0].style.filter==='');
  const cardCompositeFc=mkCard({type:'custom:room-overlay-card',nav:{style:'thumbnails',live:'composite'},rooms:_fcRooms});
  cardCompositeFc.hass={states:{},callService(){},user:{name:'x'}};
  cardCompositeFc._update();
  t('nav.live:composite — unaffected, still applies filter_conditions to the wrapper (no mini instance to double up with)',
    cardCompositeFc._navThumbEls[0].style.filter==='brightness(1.6)');
  const cardOffFc=mkCard({type:'custom:room-overlay-card',nav:{style:'thumbnails'},rooms:_fcRooms});
  cardOffFc.hass={states:{},callService(){},user:{name:'x'}};
  cardOffFc._update();
  t('nav.live off (classic static thumbs) — also unaffected, filter_conditions still applies',
    cardOffFc._navThumbEls[0].style.filter==='brightness(1.6)');
}

// --- haptic on hold-registered (ROADMAP E7) — fires the MOMENT a hold
// threshold is reached, distinct from _exec()'s existing execute-time haptic
// ---
(async function(){
  const hapticCfg={type:'custom:room-overlay-card',base_image:'/local/x.webp',test_mode:false,
    zones:[{id:'hz',top:'10%',left:'10%',width:'10%',height:'10%',hold_delay:20,
      hold_action:{action:'toggle',entity:'light.x'}}]};
  const hapticCard=mkCard(hapticCfg);
  const seen=[];
  const onHaptic=(e)=>seen.push(e.detail);
  w.addEventListener('haptic',onHaptic);
  const zEl=hapticCard._zoneEls['hz'];
  zEl.dispatchEvent(new w.Event('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  w.removeEventListener('haptic',onHaptic);
  t('haptic fires on hold-registered (default on)',seen.includes('medium'));

  // opt-out: top-level haptic:false suppresses BOTH the hold-registered tick
  // and the existing execute-time haptic
  const hapticOffCfg=JSON.parse(JSON.stringify(hapticCfg));hapticOffCfg.haptic=false;
  const hapticCardOff=mkCard(hapticOffCfg);
  const seenOff=[];
  const onHapticOff=(e)=>seenOff.push(e.detail);
  w.addEventListener('haptic',onHapticOff);
  const zElOff=hapticCardOff._zoneEls['hz'];
  zElOff.dispatchEvent(new w.Event('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  w.removeEventListener('haptic',onHapticOff);
  t('haptic:false suppresses the hold-registered tick',!seenOff.includes('medium'));


// --- vacuum status widget: classification, aggregation, mini exclusion ---
const mkVW=(cfg,states)=>{
  const el=w.document.createElement('room-overlay-card');
  el.setConfig(cfg);
  el._hass={states:states||{},callService(){},user:{name:'x'}};
  w.document.body.appendChild(el);
  el._render();
  el._hass={states:states||{}};
  el._update();
  return el;
};
const vwCfg={base_image:'/local/x.webp',vacuum_widgets:[{id:'vac',top:'90%',left:'4%',
  tap_action:{action:'navigate',navigation_path:'/dashboard-various/vacuum'},
  vacuums:[{entity:'sensor.a_status'},{entity:'sensor.b_status'},{entity:'sensor.c_status'}]}]};

let elVW=mkVW(vwCfg,{'sensor.a_status':{state:'idle'},'sensor.b_status':{state:'charging'},'sensor.c_status':{state:'charging_complete'}});
let vwDiv=elVW.shadowRoot.querySelector('[data-vw="vac"]');
t('vacuum widget: all idle/charging -> vw-rest',!!vwDiv&&vwDiv.classList.contains('vw-rest'));
t('vacuum widget: count badge hidden at rest',elVW.shadowRoot.querySelector('[data-vwc="vac"]').style.display==='none');

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'cleaning'},'sensor.b_status':{state:'idle'},'sensor.c_status':{state:'idle'}});
t('vacuum widget: one vacuuming -> vw-dry',elVW.shadowRoot.querySelector('[data-vw="vac"]').classList.contains('vw-dry'));
t('vacuum widget: count hidden with only 1 active',elVW.shadowRoot.querySelector('[data-vwc="vac"]').style.display==='none');

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'cleaning'},'sensor.b_status':{state:'segment_mopping'},'sensor.c_status':{state:'idle'}});
vwDiv=elVW.shadowRoot.querySelector('[data-vw="vac"]');
t('vacuum widget: dry+wet on different robots at once -> vw-both',vwDiv.classList.contains('vw-both'));
const vwCount=elVW.shadowRoot.querySelector('[data-vwc="vac"]');
t('vacuum widget: count badge shows 2',vwCount.style.display==='inline-flex'&&vwCount.textContent==='2');

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'idle'},'sensor.b_status':{state:'clean_mop_mopping'},'sensor.c_status':{state:'idle'}});
t('vacuum widget: single combined vac+mop job -> vw-both',elVW.shadowRoot.querySelector('[data-vw="vac"]').classList.contains('vw-both'));

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'cleaning'},'sensor.b_status':{state:'error'},'sensor.c_status':{state:'idle'}});
t('vacuum widget: error overrides an otherwise-active fleet -> vw-error',elVW.shadowRoot.querySelector('[data-vw="vac"]').classList.contains('vw-error'));

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'idle'},'sensor.b_status':{state:'washing_the_mop'},'sensor.c_status':{state:'idle'}});
vwDiv=elVW.shadowRoot.querySelector('[data-vw="vac"]');
t('vacuum widget: dock mop-washing maintenance is generic active, NOT wet',vwDiv.classList.contains('vw-active')&&!vwDiv.classList.contains('vw-wet'));

elVW=mkVW(vwCfg,{'sensor.a_status':{state:'cleaning'}});
const vwTapEl=elVW.shadowRoot.querySelector('[data-vw="vac"]');
let _vwNavPath=null;
const _origPushState=w.history.pushState.bind(w.history);
w.history.pushState=(_s,_t,p)=>{_vwNavPath=p;};
vwTapEl.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
w.history.pushState=_origPushState;
t('vacuum widget: tap navigates via the standard navigate action',_vwNavPath==='/dashboard-various/vacuum');

const miniEl=w.document.createElement('room-overlay-card');
miniEl.setConfig(Object.assign({},vwCfg,{_roc_mini:true}));
miniEl._hass={states:{'sensor.a_status':{state:'cleaning'}},callService(){}};
w.document.body.appendChild(miniEl);
miniEl._render();
t('vacuum widget: absent from nav.live full/custom mini instances',!miniEl.shadowRoot.querySelector('[data-vw]'));

// --- vacuum widget default icon: a built-in svg pictogram instead of mdi:robot-vacuum,
// which read poorly at this widget's small on-screen size ---
{
  const vwDefIconSvg=elVW.shadowRoot.querySelector('[data-vw="vac"] svg[data-vwi="vac"]');
  t('vacuum widget: no custom icon -> renders the built-in svg glyph',!!vwDefIconSvg&&vwDefIconSvg.classList.contains('vw-icon'));
  t('vacuum widget: no custom icon -> no <ha-icon> element used',!elVW.shadowRoot.querySelector('[data-vw="vac"] ha-icon'));

  const vwCfgCustomIcon=JSON.parse(JSON.stringify(vwCfg));
  vwCfgCustomIcon.vacuum_widgets[0].icon='mdi:broom';
  const elVwCustomIcon=mkVW(vwCfgCustomIcon,{'sensor.a_status':{state:'cleaning'}});
  const vwCustomIconEl=elVwCustomIcon.shadowRoot.querySelector('[data-vw="vac"] ha-icon[data-vwi="vac"]');
  t('vacuum widget: an explicit icon: still renders via <ha-icon>, with the shared .vw-icon class for the state animations',
    !!vwCustomIconEl&&vwCustomIconEl.getAttribute('icon')==='mdi:broom'&&vwCustomIconEl.classList.contains('vw-icon'));
}

  // --- v6.6.0 light glow: render, state-driven strength/colour, editor round-trip ---
  {
    const gwCfg={type:'custom:room-overlay-card',base_image:'/local/x.webp',
      glows:[{id:'lamp',entity:'light.lamp',top:'40%',left:'30%',size:'20%',intensity:0.8},
             {id:'strip',entity:'light.strip',shape:'wash',angle:20,top:'10%',left:'10%',width:'40%',height:'15%',color:'#ff0000',animation:'flicker'}]};
    const gwCard=mkCard(gwCfg);
    const gEl=gwCard.shadowRoot.querySelector('[data-glow="lamp"]');
    const gFx=gwCard.shadowRoot.querySelector('[data-glowfx="lamp"]');
    t('glow layer rendered with its fx child',!!gEl&&!!gFx);
    t('glow blends with the photo (mix-blend-mode: screen by default)',/mix-blend-mode:\s*screen/.test(gEl.getAttribute('style')));
    t('glow defaults under the overlay PNGs (z-index 2)',/z-index:\s*2/.test(gEl.getAttribute('style')));
    t('glow top/left is the centre (translate -50%,-50%)',/translate\(-50%,\s*-50%\)/.test(gEl.getAttribute('style')));
    t('circle glow is round',/border-radius:\s*50%/.test(gFx.getAttribute('style')));
    t('glow never uses filter: blur() (blur over a blended layer is the v6.5.1 compositing trap)',
      !/filter:\s*blur/.test(gEl.getAttribute('style')||'')&&!/filter:\s*blur/.test(gFx.getAttribute('style')||''));
    t('glow starts hidden until a state says otherwise',parseFloat(gEl.style.opacity||'0')===0);
    const gwFx2=gwCard.shadowRoot.querySelector('[data-glowfx="strip"]');
    t('wash glow is not rounded and carries its animation',
      !/border-radius/.test(gwFx2.getAttribute('style'))&&/roc-gw-flicker/.test(gwFx2.getAttribute('style')));

    // strength follows brightness, colour follows the light
    // (set hass() defers _update through the idle callback, hence the awaits)
    const settle=()=>new Promise(r=>setTimeout(r,30));
    const gwHass=(st)=>{gwCard.hass={states:st,callService(){},user:{name:'x'}};return settle();};
    await gwHass({'light.lamp':{state:'on',attributes:{brightness:128,rgb_color:[10,20,30]}},
                  'light.strip':{state:'on',attributes:{rgb_color:[0,255,0]}}});
    t('opacity = intensity × brightness/255',Math.abs(parseFloat(gEl.style.opacity)-0.8*128/255)<0.005);
    // (jsdom re-serialises background-image with spaces after each comma)
    const rgbaIn=(el,r,g2,b)=>new RegExp('rgba\\('+r+',\\s*'+g2+',\\s*'+b+',').test(el.style.backgroundImage||'');
    t('gradient takes the colour from the light itself',rgbaIn(gFx,10,20,30));
    t('a fixed colour: wins over the light\'s own rgb_color',
      rgbaIn(gwFx2,255,0,0)&&!rgbaIn(gwFx2,0,255,0));
    await gwHass({'light.lamp':{state:'on',attributes:{brightness:255,rgb_color:[10,20,30]}}});
    t('full brightness reaches the configured intensity',Math.abs(parseFloat(gEl.style.opacity)-0.8)<0.005);
    await gwHass({'light.lamp':{state:'off',attributes:{}}});
    t('glow goes dark when the light is off',parseFloat(gEl.style.opacity)===0);
    await gwHass({'light.lamp':{state:'unavailable',attributes:{}}});
    t('an unavailable light does not light the room',parseFloat(gEl.style.opacity)===0);
    await gwHass({'light.lamp':{state:'on',attributes:{}}});
    t('a brightness-less light (switch) uses the full intensity',Math.abs(parseFloat(gEl.style.opacity)-0.8)<0.005);
    await gwHass({'light.lamp':{state:'on',attributes:{brightness:5}}});
    t('min_brightness is not set here, so a dim light still glows',parseFloat(gEl.style.opacity)>0);

    // edit mode keeps every glow visible/grabbable even with its light off
    const gwTm=mkCard(Object.assign({},gwCfg,{test_mode:true}));
    gwTm.hass={states:{'light.lamp':{state:'off',attributes:{}}},callService(){},user:{name:'x'}};
    await settle();
    const gTmEl=gwTm.shadowRoot.querySelector('[data-glow="lamp"]');
    t('edit mode keeps an off glow visible enough to see',parseFloat(gTmEl.style.opacity)>=0.25);
    // Editing affordances live in a sibling chrome box, never inside the glow:
    // handles parented to the glow would inherit its opacity and be blended.
    const gChrome=gwTm.shadowRoot.querySelector('[data-glowedit="lamp"]');
    t('edit mode renders a chrome box per glow',!!gChrome);
    t('the chrome box is not blended and carries no state opacity',
      !/mix-blend-mode/.test(gChrome.getAttribute('style'))&&!/opacity/.test(gChrome.getAttribute('style')));
    t('the chrome box sits exactly on the glow',
      gChrome.style.top===gTmEl.style.top&&gChrome.style.left===gTmEl.style.left&&gChrome.style.width===gTmEl.style.width);
    t('the chrome box is what you grab (outline + grab cursor)',
      /outline:/.test(gChrome.getAttribute('style'))&&gChrome.style.cursor==='grab');
    t('the chrome box carries a resize handle, hidden until the glow is selected',
      (function(){const h=gChrome.querySelector('.roc-rh');return!!h&&h.style.display==='none';})());
    t('the chrome box is labelled with the glow id',
      (function(){const tg=gChrome.querySelector('.glow-tag');return!!tg&&tg.textContent==='lamp';})());
    t('no chrome box outside edit mode',!gwCard.shadowRoot.querySelector('[data-glowedit="lamp"]'));
    t('a circle glow sets width only and derives height from aspect-ratio',
      gTmEl.style.width==='20%'&&!gTmEl.style.height&&/aspect-ratio:\s*1/.test(gTmEl.getAttribute('style')));

  }

  // --- v6.7.0 overlay transform engine: render, state/range/spin, editor ---
  {
    const tfCfg={type:'custom:room-overlay-card',base_image:'/local/x.webp',
      overlays:[
        {id:'door',image:'/local/door.png',
         transform:{entity:'binary_sensor.door',origin:'34% 62%',perspective:'900px',transition:'0.8s ease',
                    map:{'off':'rotateY(0deg)','on':'rotateY(-72deg)'}}},
        {id:'garage',image:'/local/garage.png',
         transform:{entity:'cover.garage',attribute:'current_position',
                    from:{value:0,transform:'translateY(0%)'},to:{value:100,transform:'translateY(-92%)'}}},
        {id:'fan',image:'/local/blades.png',
         transform:{entity:'fan.living',attribute:'percentage',spin:{min_duration:'0.35s',max_duration:'2.5s'}}}
      ]};
    const tfCard=mkCard(tfCfg);
    const dEl=tfCard.shadowRoot.querySelector('[data-ov="door"]');
    const gEl2=tfCard.shadowRoot.querySelector('[data-ov="garage"]');
    const fEl=tfCard.shadowRoot.querySelector('[data-ov="fan"]');
    t('transform-origin is baked into the layer markup (it is static config)',
      /transform-origin:\s*34% 62%/.test(dEl.getAttribute('style')));
    t('the layer transitions transform as well as opacity and filter',
      /transition:[^;]*transform 0\.8s ease/.test(dEl.getAttribute('style')));
    t('an overlay without a transform block gets no transform-origin',
      (function(){const plain=mkCard({base_image:'/local/x.webp',overlays:[{id:'p',image:'/local/p.png'}]});
        return!/transform-origin/.test(plain.shadowRoot.querySelector('[data-ov="p"]').getAttribute('style'));})());

    const settleTf=()=>new Promise(r=>setTimeout(r,30));
    const tfHass=(st)=>{tfCard.hass={states:st,callService(){},user:{name:'x'}};return settleTf();};
    await tfHass({'binary_sensor.door':{state:'off',attributes:{}},
                  'cover.garage':{state:'closed',attributes:{current_position:0}},
                  'fan.living':{state:'off',attributes:{percentage:0}}});
    t('closed door sits at its "off" transform',/rotateY\(0deg\)/.test(dEl.style.transform));
    t('the perspective is applied so rotateY reads as depth, not a squash',/perspective\(900px\)/.test(dEl.style.transform));
    t('closed garage sits at the "from" end',/translateY\(0%\)/.test(gEl2.style.transform));
    t('a stopped fan has no spin animation',fEl.style.animation==='none'||fEl.style.animation==='');

    await tfHass({'binary_sensor.door':{state:'on',attributes:{}},
                  'cover.garage':{state:'open',attributes:{current_position:50}},
                  'fan.living':{state:'on',attributes:{percentage:100}}});
    t('open door swings to its "on" transform',/rotateY\(-72deg\)/.test(dEl.style.transform));
    t('a half-open garage lands halfway between from and to',/translateY\(-46%\)/.test(gEl2.style.transform));
    t('a fan at 100 % spins at min_duration',/roc-tf-spin/.test(fEl.style.animation)&&/0\.35s/.test(fEl.style.animation));
    await tfHass({'fan.living':{state:'on',attributes:{percentage:25}}});
    t('a slower fan spins slower',
      (function(){const d=parseFloat(/([\d.]+)s/.exec(fEl.style.animation)[1]);return d>1.7&&d<2.3;})());

    // the transform block never steals an overlay's own pulse/blink animation
    const tfAnim=mkCard({base_image:'/local/x.webp',
      overlays:[{id:'d2',image:'/local/d.png',animation:'pulse',
        conditions:{opacity:[{condition:{entity:'light.x',state:'on'},value:1},{value:1}]},
        transform:{entity:'light.x',map:{'on':'scale(1.1)','off':'scale(1)'}}}]});
    tfAnim.hass={states:{'light.x':{state:'on',attributes:{}}},callService(){},user:{name:'x'}};
    await settleTf();
    const d2=tfAnim.shadowRoot.querySelector('[data-ov="d2"]');
    t('a map-mode transform leaves the overlay pulse animation running',
      /roc-pulse/.test(d2.style.animation)&&/scale\(1\.1\)/.test(d2.style.transform));

  }


// ============================================================================
// Cockpit sections & panels (v6.8.0) — COCKPIT_PLAN.md kap.7 "render (jsdom)"
// ============================================================================
{
  const secCfg={
    base_image:'/local/x.webp',
    sections:[
      {id:'appliances',title:'Spotřebiče',icon:'mdi:washing-machine'},
      {id:'media',title:'Media',placement:'full'},
      {id:'empty_sec',title:'Empty section'}
    ],
    zones:[{id:'washer',top:'10%',left:'10%',width:'10%',height:'10%',
      section:'appliances',
      tile:{name:'Pračka',entity:'sensor.washer_state',icon:'mdi:washing-machine',active_state:'run',
        tap_action:{action:'navigate',navigation_path:'/x/washer'}}}],
    icons:[
      {id:'ghost',icon:'mdi:help',top:'5%',left:'5%',
        section:'appliances',tile:{name:'Ghost',entity:'sensor.missing_thing'}},
      {id:'tv',icon:'mdi:television',top:'20%',left:'20%',
        section:'media',tile:{name:'TV'}},
      {id:'opener',icon:'mdi:apps',top:'50%',left:'50%',
        tap_action:{action:'open-section',section:'appliances'}}
    ]
  };
  const elSec=mkCard(secCfg);
  elSec.hass={states:{'sensor.washer_state':{state:'run'}},callService(){},user:{name:'x'}};

  t('one .roc-panel per declared section',elSec.shadowRoot.querySelectorAll('.roc-panel').length===3);
  t('no panel is open by default',!elSec.shadowRoot.querySelector('.roc-panel.open'));
  t('appliances panel collected both tagged elements (zone + icon)',
    elSec.shadowRoot.querySelectorAll('[data-section-panel="appliances"] .roc-tile').length===2);
  t('media panel got its own placement class',
    !!elSec.shadowRoot.querySelector('[data-section-panel="media"].pl-full'));
  t('default placement is sheet-right',
    !!elSec.shadowRoot.querySelector('[data-section-panel="appliances"].pl-sheet-right'));
  t('a section nothing was tagged into renders an explanatory empty state, not a blank panel',
    !!elSec.shadowRoot.querySelector('[data-section-panel="empty_sec"] .roc-panel-empty'));

  // Tapping a launcher icon (tap_action: open-section) opens the right panel —
  // the launcher itself is a plain, untagged icon; no new render primitive.
  elSec.shadowRoot.querySelector('[data-ico="opener"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('tapping an icon with action: open-section opens that panel',
    !!elSec.shadowRoot.querySelector('[data-section-panel="appliances"].open'));
  t('the backdrop is shown while a panel is open',
    !!elSec.shadowRoot.querySelector('.roc-panel-backdrop.open'));
  t('badge counts tiles whose state matches active_state (washer is "run")',
    elSec.shadowRoot.querySelector('[data-section-panel="appliances"] [data-section-badge]').textContent==='1');
  t('a tile whose entity is missing from hass renders unavailable, never blank',
    elSec.shadowRoot.querySelector('[data-section-panel="appliances"] [data-tile-idx="1"]').classList.contains('unavailable'));

  // One panel open at a time (D7): opening media closes appliances.
  elSec._openSection('media');
  t('opening a second section closes the first (one panel open at a time)',
    !elSec.shadowRoot.querySelector('[data-section-panel="appliances"].open')&&
    !!elSec.shadowRoot.querySelector('[data-section-panel="media"].open'));

  // Drill-through: a tile's own tap_action fires through the normal _exec path.
  elSec._openSection('appliances');
  let _secNavPath=null;
  const _origPushState2=w.history.pushState.bind(w.history);
  w.history.pushState=(_s,_ti,p)=>{_secNavPath=p;};
  elSec.shadowRoot.querySelector('[data-section-panel="appliances"] [data-tile-idx="0"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  w.history.pushState=_origPushState2;
  t('tapping a tile with tap_action drills through via the standard navigate action',_secNavPath==='/x/washer');

  // Escape and the backdrop both close the open panel.
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  t('Escape closes the open panel',!elSec.shadowRoot.querySelector('.roc-panel.open'));
  elSec._openSection('appliances');
  elSec.shadowRoot.querySelector('[data-section-backdrop]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('tapping the backdrop closes the open panel',!elSec.shadowRoot.querySelector('.roc-panel.open'));

  // Embedded `card:` source — degradation when the custom element never registered.
  const cardSecCfg={base_image:'/local/x.webp',sections:[{id:'elec',title:'Elec',card:{type:'custom:nonexistent-roc-card-xyz'}}]};
  const elCardSec=mkCard(cardSecCfg);
  elCardSec.hass={states:{},callService(){},user:{name:'x'}};
  t('an embedded card whose custom element is not registered renders a legible notice, not a blank panel',
    !!elCardSec.shadowRoot.querySelector('[data-section-panel="elec"] .roc-panel-notice'));

  // Closes on room switch (kap.7 test plan).
  const secRoomsCfg={
    base_image:'/local/x.webp',
    sections:[{id:'appliances',title:'Appl'}],
    rooms:[
      {id:'r1',name:'R1',base_image:'/a.webp',zones:[{id:'z1',top:'1%',left:'1%',width:'5%',height:'5%',section:'appliances'}]},
      {id:'r2',name:'R2',base_image:'/b.webp'}
    ]
  };
  const elRooms=mkCard(secRoomsCfg);
  elRooms.hass={states:{},callService(){},user:{name:'x'}};
  elRooms._openSection('appliances');
  t('panel collection works across rooms too',elRooms._sectionOpen==='appliances');
  elRooms._switchRoom(1,1,true);
  t('switching rooms closes the open section panel',elRooms._sectionOpen===null);

  // Regression (v6.10.1): a pointer drag starting inside an OPEN section sheet
  // (e.g. a card:-embedded tile card's own percentage slider) must never
  // engage the room-swipe gesture running on .wrap underneath it.
  {
    const elDrag=mkCard(secRoomsCfg);
    elDrag.hass={states:{},callService(){},user:{name:'x'}};
    elDrag._openSection('appliances');
    const wrapD=elDrag.shadowRoot.querySelector('.wrap');
    const panelTile=elDrag.shadowRoot.querySelector('[data-section-panel="appliances"] .roc-tile');
    t('panel has a tile to start the drag from',!!panelTile);
    const fire=(type,el,x)=>{const ev=new w.Event(type,{bubbles:true,composed:true});ev.pointerId=1;ev.clientX=x;ev.clientY=50;el.dispatchEvent(ev);};
    fire('pointerdown',panelTile,10);
    fire('pointermove',wrapD,80); // big horizontal move — would engage room-swipe on the canvas
    t('a drag starting inside an open section sheet never engages the room-swipe',!elDrag._roomDragActive);
    fire('pointerup',wrapD,80);

    // Sanity: the identical drag started on the room canvas itself still does.
    elDrag._closeSection();
    const baseLayer=elDrag.shadowRoot.querySelector('.wrap .content .layer.base');
    fire('pointerdown',baseLayer,10);
    fire('pointermove',wrapD,80);
    t('...while the same drag started on the room canvas still does (sanity check)',elDrag._roomDragActive===true);
    fire('pointerup',wrapD,80);
  }

}

// ============================================================================
// Cockpit image tiles (v6.9.0) — COCKPIT_PLAN.md kap.7 "icon vs image tile
// branch", tile.image + tile.overlays reusing the room's own overlay+
// transform engine, and the tile overlay editor (kap.5.2).
// ============================================================================
{
  const imgCfg={
    base_image:'/local/x.webp',
    sections:[{id:'appliances',title:'Appliances'}],
    zones:[
      {id:'washer',top:'1%',left:'1%',width:'10%',height:'10%',
        section:'appliances',
        tile:{name:'Washer',icon:'mdi:washing-machine',
          image:'/local/washer.webp',
          overlays:[
            {id:'drum',image:'/local/washer_drum.png',
              transform:{entity:'sensor.washer_state',spin:{min_duration:'1s',max_duration:'3s'}}},
            {id:'led',image:'/local/washer_led.png',conditions:{opacity:1}}
          ]}},
      {id:'fan',top:'20%',left:'1%',width:'10%',height:'10%',
        section:'appliances',
        tile:{name:'Fan',icon:'mdi:fan'}} // no tile.image -> stays icon mode
    ]
  };
  const elImg=mkCard(imgCfg);
  elImg.hass={states:{'sensor.washer_state':{state:'on'}},callService(){},user:{name:'x'}};
  elImg._openSection('appliances');

  const washerTile=elImg.shadowRoot.querySelector('[data-section-panel="appliances"] [data-tile-idx="0"]');
  const fanTile=elImg.shadowRoot.querySelector('[data-section-panel="appliances"] [data-tile-idx="1"]');
  t('an image tile renders its own stage, not the icon-wrap',
    !!washerTile.querySelector('.roc-tile-img-stage')&&!washerTile.querySelector('.roc-tile-icon-wrap'));
  t('a tile without tile.image stays in icon mode',
    !!fanTile.querySelector('.roc-tile-icon-wrap')&&!fanTile.querySelector('.roc-tile-img-stage'));
  t('the stage base layer carries the tile image url',
    /washer\.webp/.test(washerTile.querySelector('.roc-tile-img-base').style.backgroundImage));
  const ovEls=washerTile.querySelectorAll('.roc-tile-ov');
  t('each declared overlay renders its own layer, in declared order',ovEls.length===2);
  t('a spin transform overlay reuses tfResolve exactly like a room overlay (full speed on a plain "on" state)',
    ovEls[0].style.animation==='roc-tf-spin 1.00s linear infinite');
  t('an overlay with conditions.opacity reuses resolveVal exactly like a room overlay',
    ovEls[1].style.opacity==='1');

  // Degradation: an overlay with no image at all never throws, background stays unset.
  const bareOvCfg={base_image:'/local/x.webp',sections:[{id:'s',title:'S'}],
    zones:[{id:'z',top:'1%',left:'1%',width:'5%',height:'5%',section:'s',
      tile:{image:'/local/x.webp',overlays:[{id:'blank'}]}}]};
  const elBareOv=mkCard(bareOvCfg);
  elBareOv.hass={states:{},callService(){},user:{name:'x'}};
  elBareOv._openSection('s');
  t('an overlay with neither image nor conditions renders without throwing (opacity defaults to 1)',
    elBareOv.shadowRoot.querySelector('[data-section-panel="s"] .roc-tile-ov').style.opacity==='1');

  // ---- state_images: attribute-based matching (v6.11.4) --------------------
  // A media_player's current app often lives in an attribute (app_id), not
  // the entity's own state -- _ovImg's state_images now optionally matches an
  // `attribute` instead of falling back to plain `.state` equality.
  const attrCfg={base_image:'/local/x.webp',sections:[{id:'s',title:'S'}],
    zones:[{id:'z',top:'1%',left:'1%',width:'5%',height:'5%',section:'s',
      tile:{image:'/local/tv-off.webp',overlays:[{id:'content',state_images:[
        {entity:'media_player.tv',attribute:'app_id',state:'com.stremio.one',image:'/local/stremio.webp'},
        {entity:'media_player.tv',state:'playing',image:'/local/plain-state.webp'},
        {image:'/local/default.webp'}
      ]}]}}]};
  const elAttr=mkCard(attrCfg);
  elAttr.hass={states:{'media_player.tv':{state:'playing',attributes:{app_id:'com.stremio.one'}}},callService(){},user:{name:'x'}};
  elAttr._openSection('s');
  t('state_images with `attribute` set matches the attribute\'s value, not the entity state',
    /stremio\.webp/.test(elAttr.shadowRoot.querySelector('[data-section-panel="s"] .roc-tile-ov').style.backgroundImage));

  const elAttr2=mkCard(attrCfg);
  elAttr2.hass={states:{'media_player.tv':{state:'playing',attributes:{app_id:'org.smarttube.beta'}}},callService(){},user:{name:'x'}};
  elAttr2._openSection('s');
  t('an attribute entry that doesn\'t match falls through to the next state_images entry (plain state, unaffected by attribute)',
    /plain-state\.webp/.test(elAttr2.shadowRoot.querySelector('[data-section-panel="s"] .roc-tile-ov').style.backgroundImage));

  const elAttr3=mkCard(attrCfg);
  elAttr3.hass={states:{'media_player.tv':{state:'idle',attributes:{app_id:'com.google.android.apps.tv.launcherx'}}},callService(){},user:{name:'x'}};
  elAttr3._openSection('s');
  t('no state_images entry matching falls back to the entity-less default entry',
    /default\.webp/.test(elAttr3.shadowRoot.querySelector('[data-section-panel="s"] .roc-tile-ov').style.backgroundImage));

}

// ============================================================================
// Cockpit auto tiles & onboarding (v6.10.0) -- COCKPIT_PLAN.md kap.3.1/4
// (`source: auto` + `domain:`, resolution order collected->auto->card) and
// kap.5.3 (editor onboarding: recipes, the untagged-device scan, area
// bootstrap).
// ============================================================================
{
  const autoCfg={
    base_image:'/local/x.webp',
    sections:[
      {id:'heating',title:'Heating',icon:'mdi:radiator',source:'auto',domain:'climate'},
      {id:'elec',title:'Electricity',placement:'full',card:{type:'custom:electricity-panel-card'}}
    ],
    zones:[
      {id:'living',top:'1%',left:'1%',width:'5%',height:'5%',section:'heating',tile:{name:'Obývák',entity:'climate.tagged'}},
      {id:'meter',top:'2%',left:'2%',width:'5%',height:'5%',section:'elec',tile:{name:'Meter'}}
    ]
  };
  const elAuto=mkCard(autoCfg);
  elAuto.hass={states:{
    'climate.tagged':{state:'heat',attributes:{friendly_name:'Obývák'}},
    'climate.extra':{state:'off',attributes:{friendly_name:'Ložnice'}},
    'cover.other':{state:'closed',attributes:{friendly_name:'Roleta'}}
  },callService(){},user:{name:'x'}};
  // A richer hass than mkCard's own empty-states one only reaches the panel
  // skeleton on the next _render() (kap.4: built once per render, never per
  // state tick) -- same as the portrait-switch re-render earlier in this file.
  elAuto._rendered=false;elAuto._render();

  const heatTiles=elAuto.shadowRoot.querySelectorAll('[data-section-panel="heating"] .roc-tile');
  t('a source:auto section combines its collected tile with auto tiles from hass',heatTiles.length===2);
  t('collected tiles come first (resolution order, kap.4)',
    heatTiles[0].querySelector('.roc-tile-name').textContent==='Obývák'&&heatTiles[0].dataset.tileIdx==='0');
  t('an auto tile for a different-domain entity is not pulled in',
    ![...heatTiles].some(function(el){return el.textContent.indexOf('Roleta')>=0;}));
  t('the already-collected entity is not duplicated as an auto tile',
    [...heatTiles].filter(function(el){return el.querySelector('.roc-tile-name').textContent==='Obývák';}).length===1);

  elAuto._openSection('heating');
  const autoTileEl=elAuto.shadowRoot.querySelector('[data-section-panel="heating"] [data-tile-idx="1"]');
  t('the auto tile got its live state via the same _updateSectionTiles() path as a collected tile',
    !!autoTileEl&&autoTileEl.querySelector('[data-tile-state]').textContent==='off');

  const elecBody=elAuto.shadowRoot.querySelector('[data-section-panel="elec"] .roc-panel-body');
  const elecKids=[...elecBody.children].map(function(k){return k.className;});
  t('a card: section with collected tiles renders the tiles above the embedded card host (kap.4 resolution order)',
    elecKids.indexOf('roc-card-tile-host')>0&&elecKids[0].indexOf('roc-tile')>=0);

  // ---- Section-declared tiles (v6.11.0) -----------------------------------
  // A section can own tiles directly via `tiles:` -- pure dashboard content
  // (a TV summary, a projector remote) with no natural room hotspot, so no
  // room/zone/icon tag is needed at all. Combines with room-tagged collected
  // AND auto in the same resolution order (declared -> room-tagged -> auto).
  const declCfg={
    base_image:'/local/x.webp',
    sections:[{id:'media',title:'Media',source:'auto',domain:'media_player',tiles:[
      {name:'Ložnice',entity:'media_player.tv1',icon:'mdi:television',
        image:'/local/tv1.webp',image_ratio:'16/9',
        tap_action:{action:'navigate',navigation_path:'/x/tv1'}},
      {id:'projector',name:'Plátno',icon:'mdi:projector-screen',quick:[
        {name:'Up',icon:'mdi:arrow-up',service:'switch.turn_on',target:{entity_id:'switch.scr_up'}}
      ]}
    ]}],
    zones:[{id:'z1',top:'1%',left:'1%',width:'5%',height:'5%',section:'media',
      tile:{name:'Tablet',entity:'media_player.tv2'}}]
  };
  const elDecl=mkCard(declCfg);
  elDecl.hass={states:{
    'media_player.tv1':{state:'playing',attributes:{}},
    'media_player.tv2':{state:'off',attributes:{}},
    'media_player.tv3':{state:'idle',attributes:{friendly_name:'Chromecast'}}
  },callService(){},user:{name:'x'}};
  elDecl._rendered=false;elDecl._render();

  const mediaTiles=elDecl.shadowRoot.querySelectorAll('[data-section-panel="media"] .roc-tile');
  t('a section with no room/zone tag at all still renders its declared tiles',mediaTiles.length===4);
  t('declared tiles render first, then room-tagged collected, then auto (resolution order)',
    mediaTiles[0].querySelector('.roc-tile-name').textContent==='Ložnice'&&
    mediaTiles[1].querySelector('.roc-tile-name').textContent==='Plátno'&&
    mediaTiles[2].querySelector('.roc-tile-name').textContent==='Tablet'&&
    mediaTiles[3].querySelector('.roc-tile-name').textContent==='Chromecast');

  // Regression (v6.11.2): a widescreen source photo was cropped by the
  // hardcoded 4:3 stage aspect-ratio -- `tile.image_ratio` overrides it inline.
  const tv1Stage=mediaTiles[0].querySelector('.roc-tile-img-stage');
  t('tile.image_ratio sets an inline aspect-ratio override on the image stage',
    !!tv1Stage&&/aspect-ratio:\s*16\/9/.test(tv1Stage.getAttribute('style')||''));
  const scrStage=mediaTiles[1].querySelector('.roc-tile-img-stage');
  t('without image_ratio the stage gets no inline aspect-ratio (falls back to the 4/3 default in CSS)',
    !scrStage||!/aspect-ratio/.test(scrStage.getAttribute('style')||''));

  elDecl._openSection('media');
  let declNavPath=null;
  const _origPushState3=w.history.pushState.bind(w.history);
  w.history.pushState=(_s,_ti,p)=>{declNavPath=p;};
  elDecl.shadowRoot.querySelector('[data-section-panel="media"] [data-tile-idx="0"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  w.history.pushState=_origPushState3;
  t('a declared tile\'s own tap_action drills through exactly like a tagged element\'s',declNavPath==='/x/tv1');

  let declSvc=null;
  elDecl._hass.callService=(dom,svc,data,target)=>{declSvc={dom,svc,data,target};};
  elDecl.shadowRoot.querySelector('[data-section-panel="media"] [data-tile-idx="1"] [data-quick="0"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('a declared tile\'s quick button calls its service exactly like a tagged element\'s',
    !!declSvc&&declSvc.dom==='switch'&&declSvc.svc==='turn_on'&&declSvc.target.entity_id==='switch.scr_up');

  // Regression (v6.11.1): on an image tile, quick buttons sit BELOW the body
  // (v6.9.0's column layout for .roc-tile-img) -- a vertical stack of round
  // buttons there reads wrong, so they lay out in a row instead. Plain icon
  // tiles keep the vertical side-rail (unchanged, checked by its absence here).
  const declCss=elDecl.shadowRoot.querySelector('style').textContent;
  t('an image tile\'s quick buttons lay out in a row, not a column',
    /\.roc-tile-img \.roc-tile-quick\{[^}]*flex-direction:row/.test(declCss));
  t('a plain icon tile\'s quick buttons keep the vertical side-rail',
    /(?<!-img )\.roc-tile-quick\{[^}]*flex-direction:column/.test(declCss));

  // ---- Cockpit tiles: hold_action / double_tap_action (v6.12.0) ------------
  // Cockpit tiles only ever wired tap_action (a plain 'click' listener) --
  // hold_action and double_tap_action, long supported on zones/icons/labels/
  // gauges/vacuum_widgets via _addZoneListeners, were silently ignored on a
  // tile even if you wrote them into the Tile (YAML) box. Vacuum tiles need
  // exactly this: a short tap navigates, a long-press opens more-info.
  const holdTileCfg={base_image:'/local/x.webp',test_mode:false,
    sections:[{id:'vac',title:'Vac',tiles:[
      {name:'Vysavač',icon:'mdi:robot-vacuum',hold_delay:20,
        tap_action:{action:'navigate',navigation_path:'/x/vacuum'},
        hold_action:{action:'more-info',entity:'vacuum.s6'}},
      {id:'projector',name:'Plátno',icon:'mdi:projector-screen',hold_delay:20,
        hold_action:{action:'more-info',entity:'vacuum.s7'},
        quick:[{name:'Up',icon:'mdi:arrow-up',service:'switch.turn_on',target:{entity_id:'switch.scr_up'}}]}
    ]}]};
  const elHoldTile=mkCard(holdTileCfg);
  elHoldTile.hass={states:{},callService(){},user:{name:'x'}};
  elHoldTile._openSection('vac');

  const vacTileEl=elHoldTile.shadowRoot.querySelector('[data-section-panel="vac"] [data-tile-idx="0"]');
  t('a tile with hold_action (even without one) gets data-tappable for cursor/a11y',
    vacTileEl.hasAttribute('data-tappable'));

  let holdNavPath=null;
  const _origPushState4=w.history.pushState.bind(w.history);
  w.history.pushState=(_s,_ti,p)=>{holdNavPath=p;};
  vacTileEl.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  w.history.pushState=_origPushState4;
  t('a short tap on a tile with both tap_action and hold_action still runs tap_action',
    holdNavPath==='/x/vacuum');

  let holdMoreInfo=null;
  elHoldTile.addEventListener('hass-more-info',e=>{holdMoreInfo=e.detail.entityId;});
  vacTileEl.dispatchEvent(new w.Event('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  vacTileEl.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('holding a cockpit tile past hold_delay now runs hold_action (more-info) instead of tap_action',
    holdMoreInfo==='vacuum.s6');

  // A quick button must swallow mousedown/touchstart too, not just click --
  // otherwise pressing it would also start (and, on a slow tap, fire) the
  // tile's own hold_action underneath it.
  const projTileEl=elHoldTile.shadowRoot.querySelector('[data-section-panel="vac"] [data-tile-idx="1"]');
  const projQuickEl=projTileEl.querySelector('[data-quick="0"]');
  let projMoreInfo=null,projSvc=null;
  elHoldTile.addEventListener('hass-more-info',e=>{projMoreInfo=e.detail.entityId;});
  elHoldTile._hass.callService=(dom,svc,data,target)=>{projSvc={dom,svc,target};};
  projQuickEl.dispatchEvent(new w.Event('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  projQuickEl.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  t('pressing a quick button never leaks through to the tile\'s own hold_action',
    projMoreInfo===null&&!!projSvc&&projSvc.svc==='turn_on');

  // ---- Icon "chip" style (v6.12.1) -----------------------------------------
  // The cockpit's section-opener icons (and any other plain `icons:` entry)
  // rendered as flat, un-styled mdi glyphs with no visual affordance that
  // they're tappable buttons. `chip: true` reuses the exact same frosted-
  // glass circular look the built-in vacuum_widgets badge already has, so a
  // row of section openers can be made to match a vacuum_widgets badge
  // sitting elsewhere on the same card.
  const chipCfg={base_image:'/local/x.webp',
    icons:[
      {id:'plain',icon:'mdi:washing-machine',top:'8%',left:'8%'},
      {id:'chipped',icon:'mdi:cast',top:'8%',left:'20%',chip:true}
    ]};
  const elChip=mkCard(chipCfg);
  elChip.hass={states:{},callService(){},user:{name:'x'}};
  const plainIcoEl=elChip.shadowRoot.querySelector('[data-ico="plain"]');
  const chipIcoEl=elChip.shadowRoot.querySelector('[data-ico="chipped"]');
  t('an ordinary icon (no chip:) keeps the old flat look, no ico-chip class',
    !!plainIcoEl&&!plainIcoEl.classList.contains('ico-chip'));
  t('chip:true adds the ico-chip class that carries the frosted-glass CSS',
    !!chipIcoEl&&chipIcoEl.classList.contains('ico-chip'));
  const chipCss=elChip.shadowRoot.querySelector('style').textContent;
  t('the ico-chip CSS reuses the exact same visual recipe as a vacuum_widgets badge (inset:3px glass panel + backdrop blur)',
    /\.ico\.ico-chip::after\{[^}]*inset:3px[^}]*backdrop-filter:blur\(7px\)/.test(chipCss));

  // ---- Scroll-vs-tap on touch (v6.12.2) ------------------------------------
  // touchmove already cancelled the hold timer, but a finger that started a
  // page scroll on top of a tappable zone/icon/tile still fired its
  // tap_action on release — every scroll gesture starting on an element
  // accidentally "clicked" it. Fixed by tracking touch travel distance and
  // swallowing the tap once it passes a small jitter threshold.
  const scrollCfg={base_image:'/local/x.webp',test_mode:false,
    zones:[{id:'sz',top:'10%',left:'10%',width:'80%',height:'80%',
      tap_action:{action:'navigate',navigation_path:'/x/scrolled'}}]};
  const elScroll=mkCard(scrollCfg);
  elScroll.hass={states:{},callService(){},user:{name:'x'}};
  const szEl=elScroll._zoneEls['sz'];

  const touchTap=(startXY,moveXY)=>{
    let navPath=null;
    const orig=w.history.pushState.bind(w.history);
    w.history.pushState=(_s,_ti,p)=>{navPath=p;};
    const ts=new w.Event('touchstart',{bubbles:true});ts.touches=[{clientX:startXY[0],clientY:startXY[1]}];
    szEl.dispatchEvent(ts);
    if(moveXY){
      const tm=new w.Event('touchmove',{bubbles:true});tm.touches=[{clientX:moveXY[0],clientY:moveXY[1]}];
      szEl.dispatchEvent(tm);
    }
    const te=new w.Event('touchend',{bubbles:true,cancelable:true});
    szEl.dispatchEvent(te);
    w.history.pushState=orig;
    return navPath;
  };

  t('a plain tap (no movement) still fires tap_action',
    touchTap([50,50],null)==='/x/scrolled');
  t('tiny finger jitter (<~10px) still counts as a tap',
    touchTap([50,50],[54,52])==='/x/scrolled');
  t('a real drag (page scroll) starting on the element does NOT fire tap_action',
    touchTap([50,50],[50,140])===null);

  // ---- v6.15.2 patch: cockpit tiles are cross-room but change-detection was
  // active-room-only (bug #1) ------------------------------------------------
  const LY={portrait:{rows:[100],place:{image:{row:1}}},landscape:{rows:[100],place:{image:{row:1}}}};
  const stS=(state,attrs)=>({state,attributes:Object.assign({friendly_name:'n'},attrs||{})});
  const secLiveCfg={base_image:'/local/x.webp',layout:LY,
    sections:[{id:'appliances',title:'Appliances',source:'auto',domain:'climate'}],
    zones:[{id:'z',top:'10%',left:'10%',width:'10%',height:'10%',section:'appliances',
      tile:{name:'Washer',entity:'sensor.washer',progress:'sensor.washer_prog'}}]};
  const elSecLive=mkCard(secLiveCfg);
  elSecLive.hass={states:{'sensor.washer':stS('idle'),'sensor.washer_prog':stS('10'),'climate.hall':stS('heat')},callService(){},user:{name:'x'}};
  elSecLive._openSection('appliances');
  t('cross-room/auto/progress tile entities are in the change-detection set',
    elSecLive._relevantEntities.includes('sensor.washer')&&
    elSecLive._relevantEntities.includes('sensor.washer_prog'));
  elSecLive.hass={states:{'sensor.washer':stS('run'),'sensor.washer_prog':stS('75'),'climate.hall':stS('heat')},callService(){},user:{name:'x'}};
  await new Promise(r=>setTimeout(r,60));
  const tileStateEl=elSecLive.shadowRoot.querySelector('[data-tile-state]');
  const tileProgEl=elSecLive.shadowRoot.querySelector('[data-tile-progress]');
  t('a cross-room tile updates live once its entity changes (bug #1 if FAIL)',
    !!tileStateEl&&tileStateEl.textContent==='run');
  t('...and its progress bar updates too (bug #1 if FAIL)',
    !!tileProgEl&&tileProgEl.style.width==='75%');

  // ---- v6.15.2 patch: an open cockpit panel's own chrome (header/backdrop)
  // bubbled into the room's tap_action (bug #4) --------------------------------
  const panelCalls=[];
  const elPanelTap=mkCard({base_image:'/local/x.webp',layout:LY,tap_action:{action:'toggle',entity:'light.room'},
    sections:[{id:'app2',title:'App2'}],
    icons:[{id:'o2',icon:'mdi:x',top:'5%',left:'5%',tap_action:{action:'open-section',section:'app2'}}],
    zones:[{id:'z2',top:'10%',left:'10%',width:'10%',height:'10%',section:'app2',tile:{name:'W',entity:'sensor.w2'}}]});
  elPanelTap.hass={states:{'sensor.w2':stS('idle'),'light.room':stS('off')},callService(d,s,data){panelCalls.push([d,s,data]);},user:{name:'x'}};
  elPanelTap._openSection('app2');
  panelCalls.length=0;
  elPanelTap.shadowRoot.querySelector('.roc-panel-hd-txt').dispatchEvent(new w.MouseEvent('click',{bubbles:true,composed:true}));
  t('clicking an open panel\'s header does NOT fire the room tap_action (bug #4 if FAIL)',panelCalls.length===0);
  panelCalls.length=0;
  elPanelTap.shadowRoot.querySelector('[data-section-backdrop]').dispatchEvent(new w.MouseEvent('click',{bubbles:true,composed:true}));
  t('clicking the panel backdrop does NOT fire the room tap_action (bug #4 if FAIL)',panelCalls.length===0);

  // ---- v6.15.2 patch: an icon with only hold_action/double_tap_action was
  // never wired for gestures (bug #6) ------------------------------------------
  const elIcoHold=mkCard({base_image:'/local/x.webp',layout:LY,
    icons:[{id:'ih',icon:'mdi:x',top:'5%',left:'5%',hold_action:{action:'toggle',entity:'light.ih'}}]});
  elIcoHold.hass={states:{'light.ih':stS('off')},callService(){},user:{name:'x'}};
  const icoHoldEl=elIcoHold.shadowRoot.querySelector('[data-ico="ih"]');
  t('an icon with only hold_action gets a11y/tabindex (bug #6 if FAIL)',
    icoHoldEl.getAttribute('tabindex')==='0');
  icoHoldEl.dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,200));
  t('...and mousedown starts a hold ring (bug #6 if FAIL)',
    !!icoHoldEl.querySelector('.roc-hold'));

  // ---- v6.15.2 patch: hardcoded Czech copy in the empty-panel state (bug #11)
  const elEmptyPanel=mkCard({base_image:'/local/x.webp',layout:LY,sections:[{id:'empty2',title:'E2'}]});
  elEmptyPanel.hass={states:{},callService(){},user:{name:'x'}};
  const emptyTxt2=elEmptyPanel.shadowRoot.querySelector('.roc-panel-empty').textContent;
  t('empty-panel copy is English, not Czech (bug #11 if FAIL)',
    !/Zatím|přidej|místnosti/.test(emptyTxt2));

  // ---- v6.15.3 patch: bugs #5, #8, #10, #12, #13, #14, #16, #17 -------------

  // Bug #5: badges now go through _addZoneListeners like every other tappable
  // element — scroll-vs-tap, hold ring and keyboard all apply.
  const elBadgeHold=mkCard({base_image:'/local/x.webp',layout:LY,
    badges:[{id:'bh',icon:'mdi:x',label:'x',hold_action:{action:'toggle',entity:'light.bh'}}]});
  elBadgeHold.hass={states:{'light.bh':stS('off')},callService(){},user:{name:'x'}};
  const badgeHoldEl=elBadgeHold.shadowRoot.querySelector('[data-b="bh"]');
  t('a badge with only hold_action gets a11y/tabindex (bug #5 if FAIL)',
    badgeHoldEl.getAttribute('tabindex')==='0');
  badgeHoldEl.dispatchEvent(new w.MouseEvent('mousedown',{bubbles:true}));
  await new Promise(r=>setTimeout(r,200));
  t('...and mousedown starts a hold ring (bug #5 if FAIL)',
    !!badgeHoldEl.querySelector('.roc-hold'));
  const badgeScrollCalls=[];
  const elBadgeScroll=mkCard({base_image:'/local/x.webp',layout:LY,
    badges:[{id:'bs',icon:'mdi:x',label:'x',tap_action:{action:'toggle',entity:'light.bs'}}]});
  elBadgeScroll.hass={states:{'light.bs':stS('off')},callService(d,s,data){badgeScrollCalls.push([d,s,data]);},user:{name:'x'}};
  const badgeScrollEl=elBadgeScroll.shadowRoot.querySelector('[data-b="bs"]');
  const mkTouch2=(type,x,y)=>{const e=new w.Event(type,{bubbles:true,cancelable:true});e.touches=[{clientX:x,clientY:y}];e.changedTouches=e.touches;return e;};
  badgeScrollEl.dispatchEvent(mkTouch2('touchstart',10,10));
  badgeScrollEl.dispatchEvent(mkTouch2('touchmove',10,130));
  badgeScrollEl.dispatchEvent(mkTouch2('touchend',10,130));
  t('a finger scroll starting on a badge does NOT fire tap_action (bug #5 if FAIL)',
    badgeScrollCalls.length===0);

  // Bug #8: glows[].visible is now evaluated (previously only visible_template worked).
  const elGlowVis=mkCard({base_image:'/local/x.webp',layout:LY,
    glows:[{id:'gv',entity:'light.gv',top:'50%',left:'50%',size:'20%',visible:{entity:'binary_sensor.gvhome',state:'on'}}]});
  elGlowVis.hass={states:{'light.gv':stS('on',{brightness:255}),'binary_sensor.gvhome':stS('off')},callService(){},user:{name:'x'}};
  const glowVisEl=elGlowVis.shadowRoot.querySelector('[data-glow="gv"]');
  t('glow honours visible: (bug #8 if FAIL)',
    glowVisEl.style.display==='none'||glowVisEl.style.visibility==='hidden');

  // Bug #10: Escape / arrow-nudge key handlers used to be nulled (not just
  // detached) in disconnectedCallback, so they never came back after HA moves
  // the card between DOM parents (its edit-mode toggle does exactly this).
  const elMove=mkCard({base_image:'/local/x.webp',layout:LY,
    sections:[{id:'mv',title:'MV'}],zones:[{id:'zmv',top:'1%',left:'1%',width:'5%',height:'5%',section:'mv'}]});
  elMove.hass={states:{},callService(){},user:{name:'x'}};
  elMove._openSection('mv');
  const moveWrap=w.document.createElement('div');w.document.body.appendChild(moveWrap);moveWrap.appendChild(elMove); // simulates HA's edit-mode re-parent
  await new Promise(r=>setTimeout(r,10));
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await new Promise(r=>setTimeout(r,10));
  t('Escape still closes an open panel after the card is moved to a new DOM parent (bug #10 if FAIL)',
    elMove._sectionOpen===null);

  // Bug #17 (partial, testable slice): the test-mode Save overlay now dumps
  // real YAML via _yaml.s(), not JSON.stringify — no window.YAML in this harness.
  const elSaveOv=mkCard({base_image:'/local/x.webp',layout:LY,test_mode:true,
    icons:[{id:'sov',icon:'mdi:x',top:'5%',left:'5%'}]});
  elSaveOv.hass={states:{},callService(){},user:{name:'x'}};
  const saveBtn=elSaveOv.shadowRoot.querySelector('.tm-save');
  if(saveBtn)saveBtn.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  const ovTa=elSaveOv.shadowRoot.querySelector('.tm-cfg-ov textarea');
  const ovPre=elSaveOv.shadowRoot.querySelector('.tm-cfg-ov pre');
  const ovTxt=ovTa?(ovTa.value||''):(ovPre?(ovPre.textContent||''):'');
  t('test-mode Save overlay dumps YAML, not a JSON blob (bug #17 if FAIL)',
    !saveBtn||(!/^\{/.test(ovTxt.trim())&&/icons:/.test(ovTxt)));

}

  console.log(fails?('FAILURES: '+fails):'ALL RENDER TESTS PASSED');
  process.exit(fails?1:0);
})();
